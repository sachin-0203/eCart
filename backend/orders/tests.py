import hashlib
import hmac
import os
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from brand.models import Brand
from category.models import Category
from products.models import Product
from .models import Order


class RazorpayPaymentTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="customer",
            email="customer@example.com",
            password="password",
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        brand = Brand.objects.create(name="Test Brand")
        category = Category.objects.create(name="Test Category")
        self.product = Product.objects.create(
            slug="test-product",
            title="Test Product",
            brand=brand,
            category=category,
            price="5.00",
            short_description="Test product",
            description="Test product description",
        )
        self.shipping_address = {
            "full_name": "Test Customer",
            "address_line": "1 Test Street",
            "city": "Test City",
            "state": "Test State",
            "postal_code": "123456",
        }

    def payment_payload(self, order_id="order_test123", payment_id="pay_test123"):
        signature = hmac.new(
            b"test_secret",
            f"{order_id}|{payment_id}".encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        return {
            "razorpay_order_id": order_id,
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature,
            "items": [{"product_id": self.product.id, "quantity": 1}],
            "shipping_address": self.shipping_address,
        }

    @patch("orders.views.requests.post")
    def test_create_order_returns_razorpay_order(self, post):
        post.return_value.status_code = 200
        post.return_value.ok = True
        post.return_value.json.return_value = {
            "id": "order_test123",
            "amount": 500,
            "currency": "INR",
        }

        with patch.dict(
            os.environ,
            {
                "RAZORPAY_KEY_ID": "test_key",
                "RAZORPAY_KEY_SECRET": "test_secret",
            },
        ):
            response = self.client.post(
                "/api/create-order/",
                {"amount": 500, "currency": "INR"},
                content_type="application/json",
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"order_id": "order_test123", "amount": 500, "currency": "INR"},
        )

    @patch("orders.views.requests.post")
    def test_create_order_rejects_amount_below_minimum(self, post):
        response = self.client.post(
            "/api/create-order/",
            {"amount": 99},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        post.assert_not_called()

    @patch("orders.views.requests.get")
    def test_verify_payment_creates_customer_order(self, get_order):
        get_order.return_value.ok = True
        get_order.return_value.json.return_value = {
            "amount": 500,
            "currency": "INR",
        }

        with patch.dict(
            os.environ,
            {
                "RAZORPAY_KEY_ID": "test_key",
                "RAZORPAY_KEY_SECRET": "test_secret",
            },
        ):
            response = self.client.post(
                "/api/verify-payment/",
                self.payment_payload(),
                content_type="application/json",
            )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["verified"])
        order = Order.objects.get(pk=response.json()["order_id"])
        self.assertEqual(order.customer, self.user)
        self.assertEqual(order.total_amount, 5)
        self.assertEqual(order.status, "confirmed")
        self.assertEqual(order.items.get().product, self.product)
        self.assertEqual(order.shipping_address, self.shipping_address)

    @patch("orders.views.requests.get")
    def test_verify_payment_rejects_mismatched_total(self, get_order):
        get_order.return_value.ok = True
        get_order.return_value.json.return_value = {
            "amount": 400,
            "currency": "INR",
        }

        with patch.dict(
            os.environ,
            {
                "RAZORPAY_KEY_ID": "test_key",
                "RAZORPAY_KEY_SECRET": "test_secret",
            },
        ):
            response = self.client.post(
                "/api/verify-payment/",
                self.payment_payload(),
                content_type="application/json",
            )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    @patch("orders.views.requests.get")
    def test_verify_payment_is_idempotent_for_same_payment(self, get_order):
        get_order.return_value.ok = True
        get_order.return_value.json.return_value = {
            "amount": 500,
            "currency": "INR",
        }

        with patch.dict(
            os.environ,
            {
                "RAZORPAY_KEY_ID": "test_key",
                "RAZORPAY_KEY_SECRET": "test_secret",
            },
        ):
            first_response = self.client.post(
                "/api/verify-payment/",
                self.payment_payload(),
                content_type="application/json",
            )
            second_response = self.client.post(
                "/api/verify-payment/",
                self.payment_payload(),
                content_type="application/json",
            )

        self.assertEqual(first_response.status_code, 200)
        self.assertEqual(second_response.status_code, 200)
        self.assertEqual(first_response.json()["order_id"], second_response.json()["order_id"])
        self.assertEqual(Order.objects.count(), 1)

    def test_verify_payment_rejects_invalid_signature(self):
        payload = self.payment_payload()
        payload["razorpay_signature"] = "invalid"

        with patch.dict(
            os.environ,
            {
                "RAZORPAY_KEY_ID": "test_key",
                "RAZORPAY_KEY_SECRET": "test_secret",
            },
        ):
            response = self.client.post(
                "/api/verify-payment/",
                payload,
                content_type="application/json",
            )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_verify_payment_rejects_missing_order_data(self):
        with patch.dict(os.environ, {"RAZORPAY_KEY_SECRET": "test_secret"}):
            response = self.client.post(
                "/api/verify-payment/",
                {"razorpay_order_id": "order_test123"},
                content_type="application/json",
            )

        self.assertEqual(response.status_code, 400)

    def test_customers_only_see_their_own_orders(self):
        own_order = Order.objects.create(customer=self.user, total_amount="5.00")
        other_user = get_user_model().objects.create_user(
            username="another-customer",
            email="another@example.com",
            password="password",
        )
        Order.objects.create(customer=other_user, total_amount="9.00")

        response = self.client.get("/api/orders/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()["results"]], [own_order.id])

    def test_order_response_includes_customer_details(self):
        order = Order.objects.create(customer=self.user, total_amount="5.00")

        response = self.client.get(f"/api/orders/{order.id}/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["customer_details"],
            {
                "id": self.user.id,
                "email": self.user.email,
                "first_name": self.user.first_name,
                "last_name": self.user.last_name,
                "phone_number": self.user.phone_number,
            },
        )

    def test_admin_can_update_order_status(self):
        order = Order.objects.create(customer=self.user, total_amount="5.00")
        admin = get_user_model().objects.create_user(
            username="admin",
            email="admin@example.com",
            password="password",
            role="admin",
        )
        self.client.force_authenticate(user=admin)

        response = self.client.patch(
            f"/api/orders/{order.id}/",
            {"status": "shipped"},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "shipped")
        order.refresh_from_db()
        self.assertEqual(order.status, "shipped")

    def test_customer_cannot_update_order_status(self):
        order = Order.objects.create(customer=self.user, total_amount="5.00")

        response = self.client.patch(
            f"/api/orders/{order.id}/",
            {"status": "shipped"},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 403)
        order.refresh_from_db()
        self.assertEqual(order.status, "pending")

    def test_admin_cannot_set_an_unknown_order_status(self):
        order = Order.objects.create(customer=self.user, total_amount="5.00")
        admin = get_user_model().objects.create_user(
            username="admin",
            email="admin@example.com",
            password="password",
            role="admin",
        )
        self.client.force_authenticate(user=admin)

        response = self.client.patch(
            f"/api/orders/{order.id}/",
            {"status": "in_transit"},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        order.refresh_from_db()
        self.assertEqual(order.status, "pending")
