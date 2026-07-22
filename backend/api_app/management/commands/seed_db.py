import random
from datetime import datetime, timedelta
from django.core.management.base import BaseCommand
from django.db import connection
from api_app.models import User, Book, Reservation, BorrowHistory

class Command(BaseCommand):
    help = 'Seed the database with initial users, books, and sample reservations.'

    def handle(self, *args, **options):
        # Create SQL Views, Indexes, and Triggers for SQLite Viewers
        self.create_sql_views_and_triggers()

        # 1. Seed Users if empty
        if not User.objects.exists():
            student = User(
                student_number='23-0214-418',
                full_name='Juan dela Cruz',
                email='juan@cdd.edu.ph',
                role='student'
            )
            student.set_password('password123')
            student.save()

            student2 = User(
                student_number='24-0589-102',
                full_name='Maria Santos',
                email='maria@cdd.edu.ph',
                role='student'
            )
            student2.set_password('password123')
            student2.save()

            admin = User(
                student_number='admin',
                full_name='Prof. Elena Roxas',
                email='librarian@cdd.edu.ph',
                role='admin'
            )
            admin.set_password('admin123')
            admin.save()

            self.stdout.write(self.style.SUCCESS('Seeded Users.'))

        # 2. Seed Books if empty
        if not Book.objects.exists():
            sample_books = [
                {
                    'title': 'Introduction to Computer Engineering',
                    'author': 'Dr. Alan Turing',
                    'isbn': '978-0131103627',
                    'publisher': 'Prentice Hall',
                    'publication_year': 2021,
                    'category': 'Computer Engineering',
                    'description': 'A comprehensive overview of computer engineering principles, digital logic design, and processor architecture for engineering students.',
                    'shelf_location': 'Shelf C-12',
                    'total_copies': 5,
                    'available_copies': 4
                },
                {
                    'title': 'Software Development 2: Best Practices',
                    'author': 'Prof. Grace Hopper',
                    'isbn': '978-0201633610',
                    'publisher': 'Addison-Wesley',
                    'publication_year': 2023,
                    'category': 'Software Engineering',
                    'description': 'Advanced design patterns, software architecture styles, and practical methodologies for building robust and maintainable software systems.',
                    'shelf_location': 'Shelf S-04',
                    'total_copies': 3,
                    'available_copies': 2
                },
                {
                    'title': 'Modern Python Flask Web Development',
                    'author': 'Miguel Grinberg',
                    'isbn': '978-1491991732',
                    'publisher': "O'Reilly Media",
                    'publication_year': 2020,
                    'category': 'Web Development',
                    'description': 'Learn how to build complete full-stack web applications with Python Flask, Jinja2 templates, SQLAlchemy database integration, and custom APIs.',
                    'shelf_location': 'Shelf W-01',
                    'total_copies': 4,
                    'available_copies': 4
                },
                {
                    'title': 'The C Programming Language',
                    'author': 'Brian W. Kernighan, Dennis M. Ritchie',
                    'isbn': '978-0131103627',
                    'publisher': 'Prentice Hall',
                    'publication_year': 1988,
                    'category': 'Computer Engineering',
                    'description': 'The definitive guide to C programming, written by its creators. A must-read for low-level systems engineers.',
                    'shelf_location': 'Shelf C-03',
                    'total_copies': 10,
                    'available_copies': 10
                },
                {
                    'title': 'Database System Concepts',
                    'author': 'Abraham Silberschatz',
                    'isbn': '978-0073523323',
                    'publisher': 'McGraw-Hill',
                    'publication_year': 2019,
                    'category': 'Database Systems',
                    'description': 'An introduction to database design, relational databases, query processing, transaction management, and SQLite/PostgreSQL architecture.',
                    'shelf_location': 'Shelf D-08',
                    'total_copies': 4,
                    'available_copies': 3
                },
                {
                    'title': 'Data Structures and Algorithms in Python',
                    'author': 'Michael T. Goodrich',
                    'isbn': '978-1118290279',
                    'publisher': 'Wiley',
                    'publication_year': 2013,
                    'category': 'Computer Engineering',
                    'description': 'A comprehensive textbook covering sorting algorithms, data structures, trees, graphs, and search algorithms in modern Python.',
                    'shelf_location': 'Shelf C-15',
                    'total_copies': 6,
                    'available_copies': 6
                }
            ]

            for bk in sample_books:
                Book.objects.create(**bk)

            self.stdout.write(self.style.SUCCESS('Seeded Books.'))

        # 3. Seed Reservations if empty
        if not Reservation.objects.exists():
            student = User.objects.filter(student_number='23-0214-418').first()
            book1 = Book.objects.filter(title='Introduction to Computer Engineering').first()
            book2 = Book.objects.filter(title='Software Development 2: Best Practices').first()
            book3 = Book.objects.filter(title='Database System Concepts').first()

            if student and book1 and book2 and book3:
                res1 = Reservation.objects.create(
                    reservation_number='RES-10001',
                    user=student,
                    book=book1,
                    pickup_date=(datetime.now() + timedelta(days=2)).strftime('%Y-%m-%d'),
                    pickup_time='10:30',
                    reservation_status='Ready for Pickup',
                    reservation_date=datetime.now().strftime('%Y-%m-%d')
                )

                res2 = Reservation.objects.create(
                    reservation_number='RES-10002',
                    user=student,
                    book=book2,
                    pickup_date=(datetime.now() + timedelta(days=3)).strftime('%Y-%m-%d'),
                    pickup_time='14:00',
                    reservation_status='Pending',
                    reservation_date=datetime.now().strftime('%Y-%m-%d')
                )

                res3 = Reservation.objects.create(
                    reservation_number='RES-10003',
                    user=student,
                    book=book3,
                    pickup_date=(datetime.now() - timedelta(days=5)).strftime('%Y-%m-%d'),
                    pickup_time='09:00',
                    reservation_status='Borrowed',
                    reservation_date=(datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d')
                )

                BorrowHistory.objects.create(
                    reservation=res3,
                    borrow_date=(datetime.now() - timedelta(days=5)).strftime('%Y-%m-%d'),
                    status='Borrowed'
                )

                self.stdout.write(self.style.SUCCESS('Seeded Reservations and Borrow History.'))

    def create_sql_views_and_triggers(self):
        with connection.cursor() as cursor:
            # 1. SQL Views
            cursor.execute("""
                CREATE VIEW IF NOT EXISTS vw_active_reservations AS
                SELECT 
                    r.id AS reservation_id,
                    r.reservation_number,
                    u.student_number,
                    u.full_name AS student_name,
                    u.email AS student_email,
                    b.title AS book_title,
                    b.author AS book_author,
                    b.isbn,
                    b.shelf_location,
                    r.pickup_date,
                    r.pickup_time,
                    r.reservation_status,
                    r.reservation_date
                FROM reservations r
                JOIN users u ON r.user_id = u.id
                JOIN books b ON r.book_id = b.id;
            """)

            cursor.execute("""
                CREATE VIEW IF NOT EXISTS vw_borrower_ledger AS
                SELECT 
                    bh.id AS history_id,
                    r.reservation_number,
                    u.student_number,
                    u.full_name AS student_name,
                    b.title AS book_title,
                    b.author AS book_author,
                    bh.borrow_date,
                    bh.return_date,
                    bh.late_fee,
                    bh.status AS borrow_status
                FROM borrow_history bh
                JOIN reservations r ON bh.reservation_id = r.id
                JOIN users u ON r.user_id = u.id
                JOIN books b ON r.book_id = b.id;
            """)

            cursor.execute("""
                CREATE VIEW IF NOT EXISTS vw_book_inventory_summary AS
                SELECT 
                    category,
                    COUNT(id) AS total_titles,
                    SUM(total_copies) AS sum_total_copies,
                    SUM(available_copies) AS sum_available_copies,
                    (SUM(total_copies) - SUM(available_copies)) AS copies_borrowed
                FROM books
                GROUP BY category;
            """)

            # 2. SQL Indexes
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_users_student_number ON users(student_number);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_books_title_author ON books(title, author);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(reservation_status);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_borrow_history_status ON borrow_history(status);")

            # 3. SQL Triggers
            cursor.execute("""
                CREATE TRIGGER IF NOT EXISTS trg_restore_stock_on_cancel_or_return
                AFTER UPDATE OF reservation_status ON reservations
                FOR EACH ROW
                WHEN NEW.reservation_status IN ('Cancelled', 'Returned') AND OLD.reservation_status NOT IN ('Cancelled', 'Returned')
                BEGIN
                    UPDATE books 
                    SET available_copies = MIN(total_copies, available_copies + 1)
                    WHERE id = NEW.book_id;
                END;
            """)

        self.stdout.write(self.style.SUCCESS('Created SQL Views, Indexes, and Triggers for SQLite Viewer.'))

