export interface User {
  id: number;
  student_number: string;
  full_name: string;
  email: string;
  role: 'student' | 'faculty' | 'admin';
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publisher?: string;
  publication_year?: number;
  category: string;
  description?: string;
  shelf_location?: string;
  total_copies: number;
  available_copies: number;
}

export interface Reservation {
  id: number;
  reservation_number: string;
  user_id: number;
  book_id: number;
  pickup_date: string;
  pickup_time: string;
  reservation_status: 'Pending' | 'Approved' | 'Ready for Pickup' | 'Borrowed' | 'Returned' | 'Cancelled';
  reservation_date: string;
  student_number?: string;
  student_name?: string;
  book_title?: string;
  book_author?: string;
  isbn?: string;
  shelf_location?: string;
}

export interface BorrowHistory {
  id: number;
  reservation_id: number;
  reservation_number?: string;
  book_id?: number;
  book_title?: string;
  book_author?: string;
  isbn?: string;
  student_number?: string;
  student_name?: string;
  borrow_date: string;
  return_date?: string;
  late_fee: number;
  status: 'Borrowed' | 'Returned' | 'Overdue';
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  date: string;
}

export interface DashboardStats {
  books_available: number;
  total_books_registered: number;
  active_reservations: number;
  borrowed_books: number;
  history_count: number;
  announcements: Announcement[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
