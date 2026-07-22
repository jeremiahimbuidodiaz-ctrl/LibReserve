from django.db import models
from werkzeug.security import generate_password_hash, check_password_hash

class User(models.Model):
    student_number = models.CharField(max_length=50, unique=True)
    full_name = models.CharField(max_length=100)
    email = models.CharField(max_length=100, unique=True)
    password = models.CharField(max_length=255)
    role = models.CharField(max_length=20, default='student') # student, admin

    class Meta:
        db_table = 'users'

    def set_password(self, password_text):
        self.password = generate_password_hash(password_text)

    def check_password(self, password_text):
        return check_password_hash(self.password, password_text)

    def to_dict(self):
        return {
            'id': self.id,
            'student_number': self.student_number,
            'full_name': self.full_name,
            'email': self.email,
            'role': self.role
        }

class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    isbn = models.CharField(max_length=50)
    publisher = models.CharField(max_length=150, null=True, blank=True)
    publication_year = models.IntegerField(null=True, blank=True)
    category = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    shelf_location = models.CharField(max_length=50, null=True, blank=True)
    total_copies = models.IntegerField(default=1)
    available_copies = models.IntegerField(default=1)

    class Meta:
        db_table = 'books'

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'author': self.author,
            'isbn': self.isbn,
            'publisher': self.publisher,
            'publication_year': self.publication_year,
            'category': self.category,
            'description': self.description,
            'shelf_location': self.shelf_location,
            'total_copies': self.total_copies,
            'available_copies': self.available_copies
        }

class Reservation(models.Model):
    reservation_number = models.CharField(max_length=50, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reservations')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='reservations')
    pickup_date = models.CharField(max_length=20)
    pickup_time = models.CharField(max_length=20)
    reservation_status = models.CharField(max_length=50, default='Pending') # Pending, Approved, Ready for Pickup, Borrowed, Returned, Cancelled
    reservation_date = models.CharField(max_length=20)

    class Meta:
        db_table = 'reservations'

    def to_dict(self):
        return {
            'id': self.id,
            'reservation_number': self.reservation_number,
            'user_id': self.user_id,
            'book_id': self.book_id,
            'pickup_date': self.pickup_date,
            'pickup_time': self.pickup_time,
            'reservation_status': self.reservation_status,
            'reservation_date': self.reservation_date,
            'student_number': self.user.student_number if self.user else None,
            'student_name': self.user.full_name if self.user else None,
            'book_title': self.book.title if self.book else None,
            'book_author': self.book.author if self.book else None,
            'isbn': self.book.isbn if self.book else None,
            'shelf_location': self.book.shelf_location if self.book else None,
        }

class BorrowHistory(models.Model):
    reservation = models.OneToOneField(Reservation, on_delete=models.CASCADE, related_name='borrow_history')
    borrow_date = models.CharField(max_length=20)
    return_date = models.CharField(max_length=20, null=True, blank=True)
    late_fee = models.FloatField(default=0.0)
    status = models.CharField(max_length=50, default='Borrowed') # Borrowed, Returned, Overdue

    class Meta:
        db_table = 'borrow_history'

    def to_dict(self):
        res = self.reservation
        return {
            'id': self.id,
            'reservation_id': self.reservation_id,
            'reservation_number': res.reservation_number if res else None,
            'book_id': res.book_id if res else None,
            'book_title': res.book.title if res and res.book else None,
            'book_author': res.book.author if res and res.book else None,
            'isbn': res.book.isbn if res and res.book else None,
            'student_number': res.user.student_number if res and res.user else None,
            'student_name': res.user.full_name if res and res.user else None,
            'borrow_date': self.borrow_date,
            'return_date': self.return_date,
            'late_fee': self.late_fee,
            'status': self.status
        }
