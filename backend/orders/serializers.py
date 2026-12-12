from rest_framework import serializers

from .models import Order, OrderItems
from products.models import Product


class OrderCustomerSerializer(serializers.Serializer):
  id = serializers.IntegerField()
  email = serializers.EmailField()
  first_name = serializers.CharField()
  last_name = serializers.CharField()
  phone_number = serializers.CharField(allow_null=True, allow_blank=True)


class OrderProductSerializer(serializers.ModelSerializer):

  class Meta:
    model = Product
    fields = [
      "id",
      "title",
      "price",
    ]


class OrderItemSerializer(serializers.ModelSerializer):

  product = OrderProductSerializer(read_only=True)

  subtotal = serializers.ReadOnlyField()

  class Meta:
    model = OrderItems
    fields = [
      "id",
      "product",
      "quantity",
      "price",
      "subtotal",
    ]

class OrderSerializer(serializers.ModelSerializer):

  items = OrderItemSerializer(
    many=True,
    read_only=True
  )
  customer_details = OrderCustomerSerializer(source="customer", read_only=True)

  class Meta:
    model = Order
    fields = [
      "id",
      "items",
      "status",
      "created_at",
      "total_amount",
      "shipping_address",
      "customer",
      "customer_details",
    ]


class OrderStatusUpdateSerializer(serializers.ModelSerializer):

  class Meta:
    model = Order
    fields = ["status"]