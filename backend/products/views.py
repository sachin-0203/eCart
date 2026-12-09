from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from authentication.permissions import IsAdminRole

from .models import Product, ProductImage
from .serializers import ProductSerializer, ProductImageSerializer
from .pagination import ProductPagination

from category.models import Category


class ProductViewSet(ModelViewSet):
  queryset = Product.objects.select_related(
    "brand", "category"
  ).prefetch_related("images")

  serializer_class = ProductSerializer
  pagination_class = ProductPagination
  
  lookup_field = "pk"
  lookup_value_regex = "[^/.]+"

  def get_permissions(self):
    if self.action in ["list", "retrieve", "get_by_slug"]:
      return [AllowAny()]

    return [IsAdminRole()]

  def get_category_ids(self, category_slug):
    category = get_object_or_404(Category, slug=category_slug)

    category_ids = [category.id]
    parent_ids = [category.id]

    while parent_ids:
      child_ids = list(
        Category.objects.filter(
          parent_id__in=parent_ids
        ).values_list("id", flat=True)
      )

      category_ids.extend(child_ids)
      parent_ids = child_ids

    return category_ids

  def get_object(self):
    lookup = self.kwargs.get(
      self.lookup_url_kwarg or self.lookup_field
    )

    queryset = self.filter_queryset(self.get_queryset())

    if lookup.isdecimal():
      product = get_object_or_404(queryset, pk=lookup)
    else:
      product = get_object_or_404(queryset, slug=lookup)

    self.check_object_permissions(self.request, product)

    return product

  @action(
    detail=False,
    methods=["get"],
    url_path="slug/(?P<slug>[^/.]+)"
  )

  def get_by_slug(self, request, slug=None):
    product = get_object_or_404(
      Product.objects.select_related(
        "brand", "category"
      ).prefetch_related("images"),
      slug=slug
    )

    self.check_object_permissions(request, product)

    return Response(self.get_serializer(product).data)

  def get_queryset(self):
    queryset = super().get_queryset()
    params = self.request.query_params

    category = params.get("category")
    brand = params.get("brand")
    search = params.get("search", "").strip()
    department = params.get("department")
    featured = params.get("featured")
    slug = params.get("slug")

    # Category filtering (including descendants)
    if category:
      queryset = queryset.filter(
        category_id__in=self.get_category_ids(category)
      )

    # Brand filtering
    if brand:
      queryset = queryset.filter(
        brand__name__iexact=brand
      )

    # Department filtering
    if department:
      queryset = queryset.filter(
        product_type__iexact=department
      )

    # Featured filtering
    if featured is not None:
      queryset = queryset.filter(
        featured=featured.lower() == "true"
      )

    # Search filtering
    if search:
      search_terms = search.split()

      for term in search_terms:
        queryset = queryset.filter(
          Q(title__icontains=term)
          | Q(description__icontains=term)
          | Q(short_description__icontains=term)
          | Q(category__name__icontains=term)
          | Q(brand__name__icontains=term)
          | Q(product_type__icontains=term)
        )

    # Slug filtering
    if slug:
      queryset = queryset.filter(slug=slug)
      
    return queryset.distinct()

class ProductImageUploadView(generics.CreateAPIView):
  queryset = ProductImage.objects.all()
  serializer_class = ProductImageSerializer
  parser_classes = [MultiPartParser, FormParser]


class ProductImageViewSet(ModelViewSet):
  queryset = ProductImage.objects.select_related("product")
  serializer_class = ProductImageSerializer
  parser_classes = [MultiPartParser, FormParser]
