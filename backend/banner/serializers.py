from rest_framework import serializers
from category.models import Category

from .models import Banner


class BannerSerializer(serializers.ModelSerializer):

  category = serializers.SlugRelatedField(
    slug_field="name",
    queryset=Category.objects.filter(parent__isnull=True),
    allow_null=True,
    required=False,
  )

  class Meta:
    model = Banner
    fields = "__all__"
    read_only_fields = [
      "id",
      "created_at",
      "updated_at",
    ]