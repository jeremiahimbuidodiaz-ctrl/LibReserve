import json
import random
from pathlib import Path
from datetime import datetime, timedelta
from django.http import JsonResponse, HttpResponse, FileResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q, Sum
from api_app.models import User, Book, Reservation, BorrowHistory

DIST_DIR = Path(__file__).resolve().parent.parent.parent / 'dist'

@csrf_exempt
def serve_spa(request, path=''):
    if path:
        file_path = DIST_DIR / path
        if file_path.exists() and file_path.is_file():
            return FileResponse(open(file_path, 'rb'))
            
    index_file = DIST_DIR / 'index.html'
    if index_file.exists():
        with open(index_file, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read(), content_type='text/html')
            
    return HttpResponse(
        "<h1>UdD Library Reservation System</h1>"
        "<p>Backend is running with Python Django! Run <code>npm run build</code> to compile the frontend interface.</p>",
        content_type='text/html'
    )


def get_request_user_id(request):
    user_id = request.session.get('user_id')
    if not user_id:
        user_id = request.headers.get('X-User-Id') or request.GET.get('user_id')
    return user_id

def parse_json_body(request):
    if not request.body:
        return {}
    try:
        return json.loads(request.body.decode('utf-8'))
    except Exception:
        return {}


# 1. Health Check
@csrf_exempt
def health(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    return JsonResponse({'status': 'ok', 'message': 'UdD Library Reservation API is running.'})


# 2. Authentication Views
@csrf_exempt
def login(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    data = parse_json_body(request)
    student_number = data.get('student_number')
    password = data.get('password')
    
    if not student_number or not password:
        return JsonResponse({'error': 'Please provide student ID and password.'}, status=400)
        
    user = User.objects.filter(Q(student_number=student_number) | Q(email=student_number)).first()
    if not user or not user.check_password(password):
        return JsonResponse({'error': 'Invalid Student/Librarian ID, Email or password.'}, status=401)
        
    request.session['user_id'] = user.id
    request.session['role'] = user.role
    
    return JsonResponse({
        'message': 'Login successful.',
        'user': user.to_dict()
    })

@csrf_exempt
def register(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    data = parse_json_body(request)
    student_number = data.get('student_number')
    full_name = data.get('full_name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'student')
    
    if not student_number or not full_name or not email or not password:
        return JsonResponse({'error': 'All fields are required.'}, status=400)

    if role == 'admin':
        verification_pin = data.get('verification_pin')
        if not verification_pin:
            return JsonResponse({'error': 'Librarian registration requires a Verification PIN.'}, status=400)
        if verification_pin.strip() != '0808':
            return JsonResponse({'error': 'Invalid Verification PIN. Enter the correct 4-digit PIN to verify your identity.'}, status=400)
    elif role != 'student':
        return JsonResponse({'error': f'Invalid registration role: {role}'}, status=400)
        
    if User.objects.filter(student_number=student_number).exists():
        return JsonResponse({'error': f'ID Number {student_number} is already registered.'}, status=400)
        
    if User.objects.filter(email=email).exists():
        return JsonResponse({'error': f'Email {email} is already registered.'}, status=400)
        
    new_user = User(
        student_number=student_number,
        full_name=full_name,
        email=email,
        role=role
    )
    new_user.set_password(password)
    
    try:
        new_user.save()
        return JsonResponse({
            'message': f'Registration successful for {role.capitalize()}. You can now login.',
            'user': new_user.to_dict()
        }, status=201)
    except Exception as e:
        return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)

@csrf_exempt
def register_librarian(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    if not user_id:
        return JsonResponse({'error': 'Unauthorized. Must be logged in.'}, status=401)
    current_user = User.objects.filter(id=user_id).first()
    if not current_user or current_user.role != 'admin':
        return JsonResponse({'error': 'Unauthorized. Only librarians can create other librarian accounts.'}, status=403)

    data = parse_json_body(request)
    student_number = data.get('student_number')
    full_name = data.get('full_name')
    email = data.get('email')
    password = data.get('password')
    
    if not student_number or not full_name or not email or not password:
        return JsonResponse({'error': 'All fields are required.'}, status=400)
        
    if User.objects.filter(student_number=student_number).exists():
        return JsonResponse({'error': f'Librarian/Student ID {student_number} is already registered.'}, status=400)
        
    if User.objects.filter(email=email).exists():
        return JsonResponse({'error': f'Email {email} is already registered.'}, status=400)
        
    new_user = User(
        student_number=student_number,
        full_name=full_name,
        email=email,
        role='admin'
    )
    new_user.set_password(password)
    
    try:
        new_user.save()
        return JsonResponse({
            'message': 'Librarian account created successfully.',
            'user': new_user.to_dict()
        }, status=201)
    except Exception as e:
        return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)

@csrf_exempt
def get_users(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    if not user_id:
        return JsonResponse({'error': 'Unauthorized. Must be logged in.'}, status=401)
    current_user = User.objects.filter(id=user_id).first()
    if not current_user or current_user.role != 'admin':
        return JsonResponse({'error': 'Admin privileges required.'}, status=403)
        
    users = User.objects.all()
    return JsonResponse([u.to_dict() for u in users], safe=False)

@csrf_exempt
def get_me(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    if not user_id:
        return JsonResponse({'error': 'Not authenticated.'}, status=401)
        
    user = User.objects.filter(id=user_id).first()
    if not user:
        return JsonResponse({'error': 'User not found.'}, status=404)
        
    return JsonResponse({'user': user.to_dict()})

@csrf_exempt
def logout(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    request.session.flush()
    return JsonResponse({'message': 'Logged out successfully.'})

@csrf_exempt
def delete_account(request):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    if not user_id:
        return JsonResponse({'error': 'Unauthorized. Must be logged in.'}, status=401)
    
    user = User.objects.filter(id=user_id).first()
    if not user:
        return JsonResponse({'error': 'User not found.'}, status=404)
        
    try:
        user.delete()
        request.session.flush()
        return JsonResponse({'message': 'Account deleted successfully.'})
    except Exception as e:
        return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)


# 3. Books Views
@csrf_exempt
def get_create_books(request):
    if request.method == 'GET':
        search = request.GET.get('search', '')
        category = request.GET.get('category', '')
        
        query = Book.objects.all()
        
        if search:
            query = query.filter(
                Q(title__icontains=search) | 
                Q(author__icontains=search) | 
                Q(isbn__icontains=search)
            )
        if category and category != 'All':
            query = query.filter(category=category)
            
        books = query
        return JsonResponse([book.to_dict() for book in books], safe=False)
        
    elif request.method == 'POST':
        user_id = request.headers.get('X-User-Id')
        if user_id:
            user = User.objects.filter(id=user_id).first()
            if not user or user.role != 'admin':
                return JsonResponse({'error': 'Admin privileges required.'}, status=403)
                
        data = parse_json_body(request)
        title = data.get('title')
        author = data.get('author')
        isbn = data.get('isbn')
        category = data.get('category')
        total_copies = int(data.get('total_copies', 1))
        
        if not title or not author or not isbn or not category:
            return JsonResponse({'error': 'Title, Author, ISBN and Category are required.'}, status=400)
            
        pub_year = int(data.get('publication_year')) if data.get('publication_year') else None
        
        new_book = Book(
            title=title,
            author=author,
            isbn=isbn,
            publisher=data.get('publisher'),
            publication_year=pub_year,
            category=category,
            description=data.get('description'),
            shelf_location=data.get('shelf_location'),
            total_copies=total_copies,
            available_copies=total_copies
        )
        
        try:
            new_book.save()
            return JsonResponse({
                'message': 'Book added successfully.',
                'book': new_book.to_dict()
            }, status=201)
        except Exception as e:
            return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)
    else:
        return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def book_detail(request, book_id):
    book = Book.objects.filter(id=book_id).first()
    if not book:
        return JsonResponse({'error': 'Book not found.'}, status=404)
        
    if request.method == 'GET':
        return JsonResponse(book.to_dict())
        
    elif request.method == 'PUT':
        user_id = request.headers.get('X-User-Id')
        if user_id:
            user = User.objects.filter(id=user_id).first()
            if not user or user.role != 'admin':
                return JsonResponse({'error': 'Admin privileges required.'}, status=403)
                
        data = parse_json_body(request)
        
        book.title = data.get('title', book.title)
        book.author = data.get('author', book.author)
        book.isbn = data.get('isbn', book.isbn)
        book.publisher = data.get('publisher', book.publisher)
        if 'publication_year' in data:
            book.publication_year = int(data['publication_year']) if data['publication_year'] else None
        book.category = data.get('category', book.category)
        book.description = data.get('description', book.description)
        book.shelf_location = data.get('shelf_location', book.shelf_location)
        
        if 'total_copies' in data:
            old_total = book.total_copies
            new_total = int(data['total_copies'])
            diff = new_total - old_total
            book.total_copies = new_total
            book.available_copies = max(0, book.available_copies + diff)
            
        try:
            book.save()
            return JsonResponse({
                'message': 'Book updated successfully.',
                'book': book.to_dict()
            })
        except Exception as e:
            return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)
            
    elif request.method == 'DELETE':
        user_id = request.headers.get('X-User-Id')
        if user_id:
            user = User.objects.filter(id=user_id).first()
            if not user or user.role != 'admin':
                return JsonResponse({'error': 'Admin privileges required.'}, status=403)
                
        try:
            book.delete()
            return JsonResponse({'message': 'Book deleted successfully.'})
        except Exception as e:
            return JsonResponse({'error': f'Database error: {str(e)}. (Note: Book may be referenced by reservations)'}, status=500)
    else:
        return JsonResponse({'error': 'Method not allowed'}, status=405)


# 4. Reservations Views
@csrf_exempt
def get_create_reservations(request):
    if request.method == 'GET':
        user_id = get_request_user_id(request)
        if not user_id:
            return JsonResponse({'error': 'User ID required.'}, status=400)
            
        user = User.objects.filter(id=user_id).first()
        if not user:
            return JsonResponse({'error': 'User not found.'}, status=404)
            
        if user.role == 'admin':
            reservations = Reservation.objects.all().order_by('-id')
        else:
            reservations = Reservation.objects.filter(user=user).order_by('-id')
            
        return JsonResponse([res.to_dict() for res in reservations], safe=False)
        
    elif request.method == 'POST':
        user_id = get_request_user_id(request)
        data = parse_json_body(request)
        
        book_id = data.get('book_id')
        pickup_date = data.get('pickup_date')
        pickup_time = data.get('pickup_time')
        
        if not user_id or not book_id or not pickup_date or not pickup_time:
            return JsonResponse({'error': 'User ID, Book ID, Pickup Date, and Pickup Time are required.'}, status=400)
            
        user = User.objects.filter(id=user_id).first()
        if not user:
            return JsonResponse({'error': 'Student not found.'}, status=404)
            
        book = Book.objects.filter(id=book_id).first()
        if not book:
            return JsonResponse({'error': 'Book not found.'}, status=404)
            
        if book.available_copies <= 0:
            return JsonResponse({'error': 'This book is currently out of stock / unavailable for reservation.'}, status=400)
            
        try:
            p_date = datetime.strptime(pickup_date, '%Y-%m-%d').date()
            if p_date < datetime.today().date():
                return JsonResponse({'error': 'Pickup date cannot be in the past.'}, status=400)
        except ValueError:
            return JsonResponse({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=400)
            
        existing_res = Reservation.objects.filter(
            user=user,
            book=book,
            reservation_status__in=['Pending', 'Approved', 'Ready for Pickup']
        ).first()
        
        if existing_res:
            return JsonResponse({'error': f'You already have an active reservation ({existing_res.reservation_number}) for this book.'}, status=400)
            
        res_num = f"RES-{random.randint(10000, 99999)}"
        while Reservation.objects.filter(reservation_number=res_num).exists():
            res_num = f"RES-{random.randint(10000, 99999)}"
            
        new_res = Reservation(
            reservation_number=res_num,
            user=user,
            book=book,
            pickup_date=pickup_date,
            pickup_time=pickup_time,
            reservation_status='Pending',
            reservation_date=datetime.now().strftime('%Y-%m-%d')
        )
        
        book.available_copies -= 1
        book.save()
        
        try:
            new_res.save()
            return JsonResponse({
                'message': 'Reservation created successfully! Waiting for librarian approval.',
                'reservation': new_res.to_dict()
            }, status=201)
        except Exception as e:
            book.available_copies += 1
            book.save()
            return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)
    else:
        return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_reservation_status(request, res_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = request.headers.get('X-User-Id')
    data = parse_json_body(request)
    new_status = data.get('status')
    
    if not user_id or not new_status:
        return JsonResponse({'error': 'User ID and new status are required.'}, status=400)
        
    res = Reservation.objects.filter(id=res_id).first()
    if not res:
        return JsonResponse({'error': 'Reservation not found.'}, status=404)
        
    user = User.objects.filter(id=user_id).first()
    if not user:
        return JsonResponse({'error': 'User not found.'}, status=404)
        
    old_status = res.reservation_status
    
    if user.role != 'admin' and new_status != 'Cancelled':
        return JsonResponse({'error': 'Only librarians can approve or modify reservation stages.'}, status=403)
        
    if new_status == 'Cancelled':
        res.reservation_status = 'Cancelled'
        if old_status in ['Pending', 'Approved', 'Ready for Pickup']:
            res.book.available_copies = min(res.book.total_copies, res.book.available_copies + 1)
            res.book.save()
            
    elif new_status == 'Approved':
        res.reservation_status = 'Approved'
        
    elif new_status == 'Ready for Pickup':
        res.reservation_status = 'Ready for Pickup'
        
    elif new_status == 'Borrowed':
        res.reservation_status = 'Borrowed'
        existing_history = BorrowHistory.objects.filter(reservation=res).first()
        if not existing_history:
            BorrowHistory.objects.create(
                reservation=res,
                borrow_date=datetime.now().strftime('%Y-%m-%d'),
                status='Borrowed'
            )
            
    elif new_status == 'Returned':
        res.reservation_status = 'Returned'
        bh = BorrowHistory.objects.filter(reservation=res).first()
        if bh:
            bh.return_date = datetime.now().strftime('%Y-%m-%d')
            bh.status = 'Returned'
            
            try:
                b_date = datetime.strptime(bh.borrow_date, '%Y-%m-%d').date()
                r_date = datetime.strptime(bh.return_date, '%Y-%m-%d').date()
                borrow_days = (r_date - b_date).days
                if borrow_days > 5:
                    bh.late_fee = (borrow_days - 5) * 5.0
            except Exception:
                pass
            bh.save()
                
        res.book.available_copies = min(res.book.total_copies, res.book.available_copies + 1)
        res.book.save()
        
    try:
        res.save()
        return JsonResponse({
            'message': f'Reservation status updated to {new_status}.',
            'reservation': res.to_dict()
        })
    except Exception as e:
        return JsonResponse({'error': f'Database error: {str(e)}'}, status=500)


# 5. Borrow History View
@csrf_exempt
def get_history(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    if not user_id:
        return JsonResponse({'error': 'User ID required.'}, status=400)
        
    user = User.objects.filter(id=user_id).first()
    if not user:
        return JsonResponse({'error': 'User not found.'}, status=404)
        
    query = BorrowHistory.objects.select_related('reservation')
    
    if user.role != 'admin':
        query = query.filter(reservation__user=user)
        
    history_records = query.order_by('-id')
    return JsonResponse([bh.to_dict() for bh in history_records], safe=False)


# 6. Dashboard Stats View
@csrf_exempt
def get_stats(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
        
    user_id = get_request_user_id(request)
    user = None
    if user_id:
        user = User.objects.filter(id=user_id).first()
        
    total_books = Book.objects.aggregate(total=Sum('total_copies'))['total'] or 0
    available_books = Book.objects.aggregate(total=Sum('available_copies'))['total'] or 0
    
    if user and user.role != 'admin':
        active_reservations = Reservation.objects.filter(
            user=user,
            reservation_status__in=['Pending', 'Approved', 'Ready for Pickup']
        ).count()
        borrowed_books = Reservation.objects.filter(user=user, reservation_status='Borrowed').count()
        history_count = BorrowHistory.objects.filter(reservation__user=user).count()
    else:
        active_reservations = Reservation.objects.filter(
            reservation_status__in=['Pending', 'Approved', 'Ready for Pickup']
        ).count()
        borrowed_books = Reservation.objects.filter(reservation_status='Borrowed').count()
        history_count = BorrowHistory.objects.count()
        
    return JsonResponse({
        'books_available': available_books,
        'total_books_registered': Book.objects.count(),
        'active_reservations': active_reservations,
        'borrowed_books': borrowed_books,
        'history_count': history_count,
        'announcements': get_sample_announcements()
    })

def get_sample_announcements():
    return [
        {
            'id': 1,
            'title': 'Library Extended Hours for Final Exams',
            'content': 'To help students prepare for upcoming finals, the UdD Main Library will extend its operating hours. We will be open from 7:00 AM to 9:00 PM starting Monday.',
            'date': 'July 10, 2026'
        },
        {
            'id': 2,
            'title': 'New Computer Engineering Textbooks Available',
            'content': 'We have added 15 new titles for CpE and Software Engineering. Visit shelf C-12 and C-15 or reserve them online now!',
            'date': 'July 05, 2026'
        },
        {
            'id': 3,
            'title': 'Overdue Books Penalty Amnesty Week',
            'content': 'Librarian Prof. Elena Roxas announces amnesty on late fees returned between July 15 and July 20. Clear your accounts!',
            'date': 'July 01, 2026'
        }
    ]
