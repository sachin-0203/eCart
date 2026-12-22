from django.db import models
from category.models import Category


class Banner(models.Model):
    eyebrow = models.CharField(max_length=100, blank=True)
    title = models.CharField(max_length=200)
    highlight = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)

    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="banners",
        limit_choices_to={"parent__isnull": True}
    )

    image = models.ImageField(
        upload_to="banners/",
        blank=True,
        null=True
    )
    image_alt = models.CharField(max_length=255, blank=True)

    action_text = models.CharField(max_length=100)
    target_url = models.CharField(max_length=500)

    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return self.title