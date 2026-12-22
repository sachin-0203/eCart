from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("products.urls")),
    path("api/", include("leads.urls")),
    path("api/", include("cart.urls")),
    path("api/", include("orders.urls")),
    path("api/auth/", include("authentication.urls")),
    path("api/", include("brand.urls")),
    path("api/", include("category.urls")),
    path("api/banner/", include("banner.urls")),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    ) 