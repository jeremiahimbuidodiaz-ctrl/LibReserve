from django.contrib import admin
from api_app.models import User, Book, Reservation, BorrowHistory

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'student_number', 'full_name', 'email', 'role')
    search_fields = ('student_number', 'full_name', 'email')
    list_filter = ('role',)

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'author', 'isbn', 'category', 'available_copies', 'total_copies')
    search_fields = ('title', 'author', 'isbn')
    list_filter = ('category',)

@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ('id', 'reservation_number', 'user', 'book', 'pickup_date', 'reservation_status')
    search_fields = ('reservation_number', 'user__full_name', 'book__title')
    list_filter = ('reservation_status',)

@admin.register(BorrowHistory)
class BorrowHistoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'reservation', 'borrow_date', 'return_date', 'late_fee', 'status')
    search_fields = ('reservation__reservation_number', 'reservation__user__full_name')
    list_filter = ('status',)
