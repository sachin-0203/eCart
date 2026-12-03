from rest_framework import generics
from .models import Category
from .serializers import CategoryDetailSerializer, CategorySerializer


class CategoryListCreateAPI(generics.ListCreateAPIView):
  serializer_class = CategorySerializer

  def get_queryset(self):
    queryset = Category.objects.all()
    if self.request.query_params.get("include_inactive") != "true":
      queryset = queryset.filter(is_active=True)
    return queryset


from django.shortcuts import get_object_or_404
from rest_framework.generics import RetrieveUpdateDestroyAPIView

class CategoryDetailAPI(RetrieveUpdateDestroyAPIView):
  queryset = Category.objects.all()
  serializer_class = CategorySerializer

  def get_object(self):
    queryset = self.filter_queryset(self.get_queryset())

    if "pk" in self.kwargs:
      obj = get_object_or_404(
        queryset,
        pk=self.kwargs["pk"],
      )
    else:
      obj = get_object_or_404(
        queryset,
        slug=self.kwargs["slug"],
      )

    self.check_object_permissions(self.request, obj)

    return obj