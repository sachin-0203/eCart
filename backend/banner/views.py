from django.db.models import Q
from django.utils import timezone

from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny

from .models import Banner
from .serializers import BannerSerializer

from authentication.permissions import IsAdminRole

from django.db.models import Q
from django.utils import timezone
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny

class BannerViewSet(ModelViewSet):

  serializer_class = BannerSerializer
  queryset = Banner.objects.all()

  def get_permissions(self):
    if self.action in ["list", "retrieve"]:
      return [AllowAny()]

    return [IsAdminRole()]

  def get_queryset(self):
    queryset = Banner.objects.all()

    # Admin can access all banners
    if (
      self.request.user.is_authenticated
      and self.request.user.role == "admin"
    ):
      return queryset

    # Public users see only currently valid banners
    now = timezone.now()

    queryset = queryset.filter(
      is_active=True
    ).filter(
      Q(start_date__isnull=True) |
      Q(start_date__lte=now)
    ).filter(
      Q(end_date__isnull=True) |
      Q(end_date__gte=now)
    )

    # category filtering
    category_slug = self.request.query_params.get("category")

    if category_slug:
      queryset = queryset.filter(
        category__slug=category_slug
      )
    else:
      queryset = queryset.filter(
        category__isnull=True
      )

    return queryset.order_by("display_order", "id")