from django.urls import path
from api_app import views

urlpatterns = [
    path('health', views.health),
    path('auth/login', views.login),
    path('auth/register', views.register),
    path('auth/register-librarian', views.register_librarian),
    path('users', views.get_users),
    path('auth/me', views.get_me),
    path('auth/logout', views.logout),
    path('auth/delete-account', views.delete_account),
    path('books', views.get_create_books),
    path('books/<int:book_id>', views.book_detail),
    path('reservations', views.get_create_reservations),
    path('reservations/<int:res_id>', views.update_reservation_status),
    path('history', views.get_history),
    path('stats', views.get_stats),
]
