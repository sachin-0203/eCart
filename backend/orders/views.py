import hashlib
import hmac
import os
import uuid
from decimal import Decimal

from django.db import transaction
from rest_framework.permissions import IsAuthenticated

import requests
from requests.auth import HTTPBasicAuth
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.viewsets import ReadOnlyModelViewSet

from products.models import Product
from .models import Order, OrderItems
from .serializers import OrderSerializer, OrderStatusUpdateSerializer


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_order(request):
    amount = request.data.get("amount")
    currency = request.data.get("currency", "INR")

    if isinstance(amount, bool) or not isinstance(amount, int) or amount < 100:
        return Response(
            {"detail": "Amount must be an integer of at least 100 paise."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(currency, str) or not currency.strip():
        return Response(
            {"detail": "Currency must be a non-empty string."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    

    key_id = os.getenv("RAZORPAY_KEY_ID")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET")

    if not key_id or not key_secret:
        return Response(
            {"detail": "Razorpay credentials are not configured."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    try:
        razorpay_response = requests.post(
            "https://api.razorpay.com/v1/orders",
            json={
                "amount": amount,
                "currency": currency.strip().upper(),
                "receipt": uuid.uuid4().hex,
            },
            auth=HTTPBasicAuth(key_id, key_secret),
            timeout=10,
        )
    except requests.RequestException:
        return Response(
            {"detail": "Unable to create a Razorpay order."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if razorpay_response.status_code == status.HTTP_401_UNAUTHORIZED:
        return Response(
            {"detail": "Razorpay rejected the configured credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    if not razorpay_response.ok:
        return Response(
            {"detail": "Unable to create a Razorpay order."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    try:
        order = razorpay_response.json()
    except ValueError:
        return Response(
            {"detail": "Razorpay returned an invalid order response."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    order_id = order.get("id") if isinstance(order, dict) else None
    if not order_id:
        return Response(
            {"detail": "Razorpay returned an invalid order response."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return Response(
        {
            "order_id": order_id,
            "amount": order.get("amount", amount),
            "currency": order.get("currency", currency.strip().upper()),
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def verify_payment(request):
    order_id = request.data.get("razorpay_order_id")
    payment_id = request.data.get("razorpay_payment_id")
    received_signature = request.data.get("razorpay_signature")
    items = request.data.get("items")
    shipping_address = request.data.get("shipping_address")

    if not all(
        isinstance(value, str) and value
        for value in (order_id, payment_id, received_signature)
    ):
        return Response(
            {"detail": "Order ID, payment ID, and signature are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    key_secret = os.getenv("RAZORPAY_KEY_SECRET")
    if not key_secret:
        return Response(
            {"detail": "Razorpay credentials are not configured."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    message = f"{order_id}|{payment_id}".encode("utf-8")
    expected_signature = hmac.new(
        key_secret.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, received_signature):
        return Response(
            {"detail": "Payment signature verification failed."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(items, list) or not items or not isinstance(shipping_address, dict):
        return Response(
            {"detail": "Order items and a shipping address are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    quantities = {}
    for item in items:
        if not isinstance(item, dict):
            return Response(
                {"detail": "Each order item must include a product and quantity."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        product_id = item.get("product_id")
        quantity = item.get("quantity")
        if (
            isinstance(product_id, bool)
            or not isinstance(product_id, int)
            or product_id < 1
            or isinstance(quantity, bool)
            or not isinstance(quantity, int)
            or quantity < 1
            or product_id in quantities
        ):
            return Response(
                {"detail": "Order items contain an invalid product or quantity."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        quantities[product_id] = quantity

    products = Product.objects.in_bulk(quantities)
    if len(products) != len(quantities):
        return Response(
            {"detail": "One or more products in this order are unavailable."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    total = sum(
        (
            Decimal(products[product_id].price) * quantity
            for product_id, quantity in quantities.items()
        ),
        Decimal("0.00"),
    )
    expected_amount = int(total * 100)

    key_id = os.getenv("RAZORPAY_KEY_ID")
    if not key_id or not key_secret:
        return Response(
            {"detail": "Razorpay credentials are not configured."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    try:
        razorpay_response = requests.get(
            f"https://api.razorpay.com/v1/orders/{order_id}",
            auth=HTTPBasicAuth(key_id, key_secret),
            timeout=10,
        )
    except requests.RequestException:
        return Response(
            {"detail": "Unable to confirm the Razorpay order amount."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    if not razorpay_response.ok:
        return Response(
            {"detail": "Unable to confirm the Razorpay order amount."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    try:
        razorpay_order = razorpay_response.json()
    except ValueError:
        return Response(
            {"detail": "Razorpay returned an invalid order response."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    if (
        not isinstance(razorpay_order, dict)
        or razorpay_order.get("amount") != expected_amount
        or razorpay_order.get("currency") != "INR"
    ):
        return Response(
            {"detail": "The verified payment does not match the order total."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        existing_order = Order.objects.filter(
            customer=request.user,
            razorpay_order_id=order_id,
        ).first()
        if existing_order:
            if existing_order.razorpay_payment_id != payment_id:
                return Response(
                    {"detail": "This payment order has already been used."},
                    status=status.HTTP_409_CONFLICT,
                )
            order = existing_order
        else:
            order = Order.objects.create(
                customer=request.user,
                status="confirmed",
                total_amount=total,
                razorpay_order_id=order_id,
                razorpay_payment_id=payment_id,
                shipping_address=shipping_address,
            )
            order.items.bulk_create(
                [
                    OrderItems(
                        order=order,
                        product=products[product_id],
                        quantity=quantity,
                        price=products[product_id].price,
                    )
                    for product_id, quantity in quantities.items()
                ]
            )

    return Response({"verified": True, "order_id": order.id})


class OrderViewSet(ReadOnlyModelViewSet):
  queryset = Order.objects.select_related("customer").prefetch_related("items__product").order_by(
    "-created_at",
    "-pk",
  )
  serializer_class = OrderSerializer
  permission_classes = [IsAuthenticated]

  def get_queryset(self):
    orders = super().get_queryset()
    if self.request.user.role == "admin":
      return orders
    return orders.filter(customer=self.request.user)

  def partial_update(self, request, *args, **kwargs):
    if request.user.role != "admin":
      raise PermissionDenied("Only administrators can update order status.")

    order = self.get_object()
    serializer = OrderStatusUpdateSerializer(
      order,
      data=request.data,
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(OrderSerializer(order).data)