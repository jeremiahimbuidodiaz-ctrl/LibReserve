from .database import db
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    student_number = db.Column(db.String(50), unique=True, nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='student') # student, admin
    
    # Relationships
    reservations = db.relationship('Reservation', backref='user', lazy=True, cascade='all, delete-orphan')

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

class Book(db.Model):
    __tablename__ = 'books'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    author = db.Column(db.String(150), nullable=False)
    isbn = db.Column(db.String(50), nullable=False)
    publisher = db.Column(db.String(150))
    publication_year = db.Column(db.Integer)
    category = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    shelf_location = db.Column(db.String(50))
    total_copies = db.Column(db.Integer, nullable=False, default=1)
    available_copies = db.Column(db.Integer, nullable=False, default=1)
    
    # Relationships
    reservations = db.relationship('Reservation', backref='book', lazy=True, cascade='all, delete-orphan')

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

class Reservation(db.Model):
    __tablename__ = 'reservations'
    
    id = db.Column(db.Integer, primary_key=True)
    reservation_number = db.Column(db.String(50), unique=True, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey('books.id', ondelete='CASCADE'), nullable=False)
    pickup_date = db.Column(db.String(20), nullable=False)
    pickup_time = db.Column(db.String(20), nullable=False)
    reservation_status = db.Column(db.String(50), nullable=False, default='Pending') # Pending, Approved, Ready for Pickup, Borrowed, Returned, Cancelled
    reservation_date = db.Column(db.String(20), nullable=False)
    
    # Relationships
    borrow_history = db.relationship('BorrowHistory', backref='reservation', uselist=False, cascade='all, delete-orphan')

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

class BorrowHistory(db.Model):
    __tablename__ = 'borrow_history'
    
    id = db.Column(db.Integer, primary_key=True)
    reservation_id = db.Column(db.Integer, db.ForeignKey('reservations.id', ondelete='CASCADE'), nullable=False)
    borrow_date = db.Column(db.String(20), nullable=False)
    return_date = db.Column(db.String(20), nullable=True)
    late_fee = db.Column(db.Float, nullable=False, default=0.0)
    status = db.Column(db.String(50), nullable=False, default='Borrowed') # Borrowed, Returned, Overdue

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
