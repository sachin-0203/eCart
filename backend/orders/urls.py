from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import OrderViewSet, create_order, verify_payment

router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")


urlpatterns = [
    path("create-order/", create_order, name="create-order"),
    path("verify-payment/", verify_payment, name="verify-payment"),
] + router.urls