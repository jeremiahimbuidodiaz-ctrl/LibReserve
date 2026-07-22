from django.contrib import admin
from django.urls import path, include, re_path
from api_app import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api_app.urls')),
    re_path(r'^(?P<path>.*)$', views.serve_spa),
]
