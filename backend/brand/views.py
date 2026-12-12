from rest_framework import generics

from .serializers import BrandSerializer
from .models import Brand

from category.models import Category


class BrandCreateListAPI(generics.ListCreateAPIView):
  serializer_class = BrandSerializer

  def get_queryset(self):
    queryset = Brand.objects.all()

    if self.request.query_params.get("include_inactive") != "true":
      queryset = queryset.filter(is_active=True)

    category_slug = self.request.query_params.get("category")

    if category_slug:
      category = Category.objects.filter(
        slug=category_slug
      ).first()

      if not category:
        return queryset.none()

      category_ids = [category.id]
      children = list(category.subcategories.all())

      while children:
        category_ids.extend(child.id for child in children)

        next_children = []
        for child in children:
          next_children.extend(child.subcategories.all())

        children = next_children

      queryset = queryset.filter(
        products__category_id__in=category_ids
      ).distinct()

    return queryset


class BrandDetailView(generics.RetrieveUpdateDestroyAPIView):
  serializer_class = BrandSerializer
  queryset = Brand.objects.all()