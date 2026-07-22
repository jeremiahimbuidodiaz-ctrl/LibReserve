import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Layers, BookOpen, UserCheck, CalendarCheck, 
  Trash2, Edit, Plus, Search, Filter, BookOpenCheck, Check, 
  ArrowRight, X, Sparkles, Receipt, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, Reservation, User } from '../types';

interface AdminPanelProps {
  user: User;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function AdminPanel({ user, addToast }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'reservations' | 'books' | 'students'>('reservations');
  const [books, setBooks] = useState<Book[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Custom confirmation modal states
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [updatingReservation, setUpdatingReservation] = useState<{ res: Reservation; nextStatus: Reservation['reservation_status'] } | null>(null);

  // Form states for Book Add/Edit
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookPublisher, setBookPublisher] = useState('');
  const [bookYear, setBookYear] = useState('');
  const [bookCategory, setBookCategory] = useState('Computer Engineering');
  const [bookShelf, setBookShelf] = useState('');
  const [bookCopies, setBookCopies] = useState('5');
  const [bookDesc, setBookDesc] = useState('');

  // Searches/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const categories = [
    'Computer Engineering',
    'Software Engineering',
    'Web Development',
    'Database Systems',
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Books
      const booksRes = await fetch('/api/books');
      const booksData = await booksRes.json();
      setBooks(booksData);

      // 2. Fetch Reservations
      const resRes = await fetch(`/api/reservations?user_id=${user.id}`, {
        headers: { 'X-User-Id': user.id.toString() }
      });
      const resData = await resRes.json();
      setReservations(resData);

      // 3. Fetch Student directory from dynamic python/sql user endpoint
      const usersRes = await fetch('/api/users', {
        headers: { 'X-User-Id': user.id.toString() }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setStudents(usersData);
      } else {
        setStudents([
          { id: 1, student_number: '23-0214-418', full_name: 'Juan dela Cruz', email: 'juan@cdd.edu.ph', role: 'student' },
          { id: 2, student_number: '24-0589-102', full_name: 'Maria Santos', email: 'maria@cdd.edu.ph', role: 'student' },
        ]);
      }

    } catch (err: any) {
      addToast('Error synchronizing database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const handleOpenAddBook = () => {
    setEditingBook(null);
    setBookTitle('');
    setBookAuthor('');
    setBookIsbn('');
    setBookPublisher('');
    setBookYear('');
    setBookCategory('Computer Engineering');
    setBookShelf('');
    setBookCopies('5');
    setBookDesc('');
    setIsBookModalOpen(true);
  };

  const handleOpenEditBook = (book: Book) => {
    setEditingBook(book);
    setBookTitle(book.title);
    setBookAuthor(book.author);
    setBookIsbn(book.isbn);
    setBookPublisher(book.publisher || '');
    setBookYear(book.publication_year ? book.publication_year.toString() : '');
    setBookCategory(book.category);
    setBookShelf(book.shelf_location || '');
    setBookCopies(book.total_copies.toString());
    setBookDesc(book.description || '');
    setIsBookModalOpen(true);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim() || !bookIsbn.trim() || !bookCategory) {
      addToast('Title, Author, ISBN, and Category are required.', 'error');
      return;
    }

    const payload = {
      title: bookTitle,
      author: bookAuthor,
      isbn: bookIsbn,
      publisher: bookPublisher,
      publication_year: bookYear ? parseInt(bookYear) : null,
      category: bookCategory,
      shelf_location: bookShelf,
      total_copies: parseInt(bookCopies),
      description: bookDesc
    };

    try {
      let response;
      if (editingBook) {
        // Edit Book API
        response = await fetch(`/api/books/${editingBook.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': user.id.toString()
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create Book API
        response = await fetch('/api/books', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': user.id.toString()
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save book.');
      }

      addToast(editingBook ? 'Book details updated successfully!' : 'New book added to library inventory!', 'success');
      setIsBookModalOpen(false);
      fetchData();
    } catch (err: any) {
      addToast(err.message || 'Error communicating with database.', 'error');
    }
  };

  const confirmDeleteBook = async () => {
    if (!deletingBook) return;
    const bookId = deletingBook.id;
    setDeletingBook(null);

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': user.id.toString() }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete book.');
      }

      addToast('Book removed from library system.', 'success');
      fetchData();
    } catch (err: any) {
      addToast(err.message || 'Error deleting book record.', 'error');
    }
  };

  const confirmUpdateReservationStatus = async () => {
    if (!updatingReservation) return;
    const { res, nextStatus } = updatingReservation;
    setUpdatingReservation(null);

    try {
      const response = await fetch(`/api/reservations/${res.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': user.id.toString()
        },
        body: JSON.stringify({ status: nextStatus })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update reservation status.');
      }

      addToast(`Reservation status updated to ${nextStatus}.`, 'success');
      fetchData();
    } catch (err: any) {
      addToast(err.message || 'Failed to process operation.', 'error');
    }
  };

  // Filter computations
  const filteredReservations = reservations.filter((res) => {
    const matchesSearch = res.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.student_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          res.book_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          res.reservation_number?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || res.reservation_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredBooks = books.filter((bk) => {
    return bk.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           bk.author.toLowerCase().includes(searchQuery.toLowerCase()) || 
           bk.isbn.includes(searchQuery);
  });

  const filteredStudents = students.filter((student) => {
    if (student.role !== 'student') return false;
    
    return student.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
           student.student_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           student.email?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStatusBadge = (status: Reservation['reservation_status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 border border-amber-200';
      case 'Approved':
        return 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 border border-blue-200';
      case 'Ready for Pickup':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 border border-emerald-200 font-bold';
      case 'Borrowed':
        return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 border border-indigo-200';
      case 'Returned':
        return 'bg-gray-100 text-gray-500 border border-gray-200';
      case 'Cancelled':
        return 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 border border-rose-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6" id="admin-panel-view">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-[#1E5AA8]" />
            Librarian Administrative Desk
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Circulation control desk: manage reservation logs, update shelf inventory, and oversee student records.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="p-2.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300 shadow-sm"
          id="btn-sync-database"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Synchronize Sync
        </button>
      </div>

      {/* Admin Tab Switching */}
      <div className="flex gap-2 p-1.5 bg-gray-50 dark:bg-slate-900/60 rounded-xl border border-gray-100 dark:border-slate-800 max-w-md">
        <button
          onClick={() => { setActiveTab('reservations'); setSearchQuery(''); setStatusFilter('All'); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'reservations' 
              ? 'bg-[#0B2E59] text-white shadow-sm' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
          id="tab-reservations"
        >
          Circulation Tickets
        </button>
        <button
          onClick={() => { setActiveTab('books'); setSearchQuery(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'books' 
              ? 'bg-[#0B2E59] text-white shadow-sm' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
          id="tab-books"
        >
          Shelf Catalog
        </button>
        <button
          onClick={() => { setActiveTab('students'); setSearchQuery(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === 'students' 
              ? 'bg-[#0B2E59] text-white shadow-sm' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
          id="tab-students"
        >
          Student Ledger
        </button>
      </div>

      {/* SEARCH AND CONTROL BAR */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-4 rounded-xl shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={
              activeTab === 'reservations' 
                ? "Search student ID, name, book title, or ticket number..." 
                : activeTab === 'books' 
                ? "Search title, author, or ISBN in shelf..."
                : "Search user database by name, ID or role..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
            id="admin-search-input"
          />
        </div>

        {activeTab === 'reservations' && (
          <div className="relative min-w-[160px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-8 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] cursor-pointer"
              id="admin-status-filter"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Ready for Pickup">Ready for Pickup</option>
              <option value="Borrowed">Borrowed</option>
              <option value="Returned">Returned</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        )}

        {activeTab === 'books' && (
          <button
            onClick={handleOpenAddBook}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition-all inline-flex items-center gap-1 cursor-pointer"
            id="admin-btn-add-book"
          >
            <Plus className="w-4 h-4" />
            Register New Book
          </button>
        )}
      </div>

      {/* CORE ADMIN DATA VIEWS */}
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* 1. RESERVATIONS CIRCULATION VIEW */}
          {activeTab === 'reservations' && (
            <motion.div
              key="reservations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
              id="admin-reservations-container"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0B2E59] text-white text-xs font-bold uppercase tracking-wider">
                      <th className="p-4 pl-6">Ticket No.</th>
                      <th className="p-4">Borrower Student</th>
                      <th className="p-4">Requested Book</th>
                      <th className="p-4">Schedule</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 pr-6 text-right">Circulation Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {filteredReservations.length > 0 ? (
                      filteredReservations.map((res) => (
                        <tr key={res.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/10 text-xs text-gray-700 dark:text-gray-300">
                          <td className="p-4 pl-6 font-mono font-bold text-[#1E5AA8] dark:text-blue-400">{res.reservation_number}</td>
                          <td className="p-4">
                            <div className="font-bold text-gray-900 dark:text-white uppercase">{res.student_name}</div>
                            <div className="text-[10px] text-gray-400 font-mono mt-0.5">{res.student_number}</div>
                          </td>
                          <td className="p-4 max-w-xs">
                            <div className="font-bold text-gray-900 dark:text-white truncate" title={res.book_title}>{res.book_title}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">Shelf: {res.shelf_location || 'Circulation Desk'} • ISBN: {res.isbn}</div>
                          </td>
                          <td className="p-4 font-semibold text-gray-800 dark:text-gray-200">
                            <div>{res.pickup_date}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">Slot: {res.pickup_time}</div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(res.reservation_status)}`}>
                              {res.reservation_status}
                            </span>
                          </td>
                          <td className="p-4 pr-6 text-right space-x-1 whitespace-nowrap">
                            {/* Pendig -> Approve */}
                            {res.reservation_status === 'Pending' && (
                              <button
                                onClick={() => setUpdatingReservation({ res, nextStatus: 'Approved' })}
                                className="px-2 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-0.5"
                                id={`action-approve-${res.id}`}
                              >
                                Approve
                              </button>
                            )}

                            {/* Approved -> Ready for Pickup */}
                            {res.reservation_status === 'Approved' && (
                              <button
                                onClick={() => setUpdatingReservation({ res, nextStatus: 'Ready for Pickup' })}
                                className="px-2 py-1.5 bg-[#E8F5E9] hover:bg-emerald-100 border border-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-0.5"
                                id={`action-ready-${res.id}`}
                              >
                                Mark Ready
                              </button>
                            )}

                            {/* Ready for Pickup -> Borrowed */}
                            {res.reservation_status === 'Ready for Pickup' && (
                              <button
                                onClick={() => setUpdatingReservation({ res, nextStatus: 'Borrowed' })}
                                className="px-2 py-1.5 bg-[#E8EAF6] hover:bg-indigo-100 border border-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-0.5"
                                id={`action-borrow-${res.id}`}
                              >
                                <ArrowRight className="w-3 h-3" /> Disburse Book
                              </button>
                            )}

                            {/* Borrowed -> Returned */}
                            {res.reservation_status === 'Borrowed' && (
                              <button
                                onClick={() => setUpdatingReservation({ res, nextStatus: 'Returned' })}
                                className="px-2 py-1.5 bg-[#FFF3E0] hover:bg-amber-100 border border-amber-100 text-amber-700 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-0.5"
                                id={`action-return-${res.id}`}
                              >
                                <BookOpenCheck className="w-3 h-3" /> Process Return
                              </button>
                            )}

                            {/* Cancel / Reject Option */}
                            {['Pending', 'Approved', 'Ready for Pickup'].includes(res.reservation_status) && (
                              <button
                                onClick={() => setUpdatingReservation({ res, nextStatus: 'Cancelled' })}
                                className="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-0.5"
                                id={`action-cancel-${res.id}`}
                              >
                                Reject
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-gray-400">No student reservations found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* 2. INVENTORY CATALOG VIEW */}
          {activeTab === 'books' && (
            <motion.div
              key="books"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
              id="admin-inventory-container"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0B2E59] text-white text-xs font-bold uppercase tracking-wider">
                      <th className="p-4 pl-6">Shelf Title</th>
                      <th className="p-4">ISBN</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Shelf Area</th>
                      <th className="p-4">Quantity Available</th>
                      <th className="p-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {filteredBooks.length > 0 ? (
                      filteredBooks.map((book) => (
                        <tr key={book.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/10 text-xs text-gray-700 dark:text-gray-300">
                          <td className="p-4 pl-6">
                            <div className="font-bold text-gray-900 dark:text-white">{book.title}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">Author: {book.author} • Pub: {book.publisher || 'N/A'}</div>
                          </td>
                          <td className="p-4 font-mono font-medium text-gray-500">{book.isbn}</td>
                          <td className="p-4">
                            <span className="bg-gray-50 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-slate-800 font-bold">
                              {book.category}
                            </span>
                          </td>
                          <td className="p-4 font-semibold text-gray-800 dark:text-gray-200">{book.shelf_location || 'Circulation Desk'}</td>
                          <td className="p-4">
                            <span className={`font-mono font-extrabold ${book.available_copies > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                              {book.available_copies}
                            </span>{' '}
                            / <span className="font-mono text-gray-400">{book.total_copies}</span>
                          </td>
                          <td className="p-4 pr-6 text-right space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => handleOpenEditBook(book)}
                              className="p-1.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[#0B2E59] dark:text-blue-300 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer inline-flex items-center gap-0.5"
                              title="Edit book information"
                              id={`admin-btn-edit-${book.id}`}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingBook(book)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-0.5"
                              title="Delete book record"
                              id={`admin-btn-delete-${book.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-gray-400">No books found in shelf database matching search.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* 3. STUDENT/FACULTY DIRECTORY LEDGER */}
          {activeTab === 'students' && (
            <motion.div
              key="students"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
              id="admin-students-container"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0B2E59] text-white text-xs font-bold uppercase tracking-wider">
                      <th className="p-4 pl-6">ID Number</th>
                      <th className="p-4">Full Register Name</th>
                      <th className="p-4">Account Email</th>
                      <th className="p-4">Assigned Role</th>
                      <th className="p-4 pr-6 text-right">System Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <tr key={student.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/10 text-xs text-gray-700 dark:text-gray-300">
                          <td className="p-4 pl-6 font-mono font-bold text-[#1E5AA8] dark:text-blue-400">{student.student_number}</td>
                          <td className="p-4 font-bold text-gray-900 dark:text-white uppercase">{student.full_name}</td>
                          <td className="p-4 font-medium text-gray-500">{student.email}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border ${
                              student.role === 'admin'
                                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400'
                                : 'bg-[#DCEEFF] text-[#0B2E59] border-blue-200'
                            }`}>
                              {student.role === 'admin' ? 'librarian' : 'student'}
                            </span>
                          </td>
                          <td className="p-4 pr-6 text-right">
                            <span className="text-xs font-bold text-emerald-600 flex items-center justify-end gap-1">
                              <UserCheck className="w-4 h-4" />
                              Active Registered
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-gray-400">No registered users match search.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* ADD/EDIT BOOK MODAL */}
      <AnimatePresence>
        {isBookModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden"
              id="book-form-modal"
            >
              {/* Modal Header */}
              <div className="bg-[#0B2E59] text-white p-5 relative">
                <button
                  onClick={() => setIsBookModalOpen(false)}
                  className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-lg bg-white/10 hover:bg-white/20"
                  id="book-form-close"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  <h3 className="text-base font-bold">{editingBook ? 'Edit Book Register' : 'Register New Book Item'}</h3>
                </div>
                <p className="text-[11px] text-[#DCEEFF]">Fill up metadata catalog card for shelving</p>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSaveBook} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Book Title */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookTitle">Book Title *</label>
                    <input
                      id="bookTitle"
                      type="text"
                      placeholder="e.g. Introduction to Computer Engineering"
                      value={bookTitle}
                      onChange={(e) => setBookTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                      required
                    />
                  </div>

                  {/* Author */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookAuthor">Author *</label>
                    <input
                      id="bookAuthor"
                      type="text"
                      placeholder="e.g. Dr. Alan Turing"
                      value={bookAuthor}
                      onChange={(e) => setBookAuthor(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                      required
                    />
                  </div>

                  {/* ISBN */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookIsbn">ISBN Code *</label>
                    <input
                      id="bookIsbn"
                      type="text"
                      placeholder="e.g. 978-0131103627"
                      value={bookIsbn}
                      onChange={(e) => setBookIsbn(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                      required
                    />
                  </div>

                  {/* Publisher */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookPublisher">Publisher</label>
                    <input
                      id="bookPublisher"
                      type="text"
                      placeholder="e.g. Prentice Hall"
                      value={bookPublisher}
                      onChange={(e) => setBookPublisher(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                    />
                  </div>

                  {/* Year */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookYear">Publication Year</label>
                    <input
                      id="bookYear"
                      type="number"
                      placeholder="e.g. 2023"
                      value={bookYear}
                      onChange={(e) => setBookYear(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookCategory">Shelf Category *</label>
                    <select
                      id="bookCategory"
                      value={bookCategory}
                      onChange={(e) => setBookCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] cursor-pointer"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Shelf Location */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookShelf">Shelf Location Area</label>
                    <input
                      id="bookShelf"
                      type="text"
                      placeholder="e.g. Shelf C-12"
                      value={bookShelf}
                      onChange={(e) => setBookShelf(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                    />
                  </div>

                  {/* Total Copies */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookCopies">Total Copy Stock *</label>
                    <input
                      id="bookCopies"
                      type="number"
                      min="1"
                      placeholder="e.g. 5"
                      value={bookCopies}
                      onChange={(e) => setBookCopies(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                      required
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" htmlFor="bookDesc">Book Synopsis / Abstract</label>
                  <textarea
                    id="bookDesc"
                    rows={3}
                    placeholder="Provide a brief description or synopsis of the academic volume..."
                    value={bookDesc}
                    onChange={(e) => setBookDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8]"
                  ></textarea>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-gray-50 dark:border-slate-800/60 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsBookModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                    id="book-form-cancel"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0B2E59] hover:bg-[#1E5AA8] text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
                    id="book-form-submit"
                  >
                    {editingBook ? 'Save Changes' : 'Register Book'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Custom Delete Book Confirmation Modal */}
        {deletingBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
              id="delete-book-confirm-card"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-6 h-6 animate-pulse" />
                <h3 className="text-lg font-extrabold uppercase tracking-wide">Delete Book Record?</h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Are you sure you want to delete <strong className="text-gray-900 dark:text-white">{deletingBook.title}</strong> by <strong className="text-gray-900 dark:text-white">{deletingBook.author}</strong>? This will purge its shelving entry and historic checkout logs.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setDeletingBook(null)}
                  className="w-full py-2.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  id="btn-delete-book-dismiss"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteBook}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                  id="btn-delete-book-confirm"
                >
                  Yes, Delete Book
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Custom Update Reservation Status Confirmation Modal */}
        {updatingReservation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
              id="update-status-confirm-card"
            >
              <div className="flex items-center gap-3 text-[#1E5AA8] dark:text-blue-400">
                <CalendarCheck className="w-6 h-6 animate-pulse" />
                <h3 className="text-lg font-extrabold uppercase tracking-wide">Update Ticket Status?</h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Are you sure you want to transition Reservation <code className="bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[#1E5AA8] dark:text-blue-400 font-bold">{updatingReservation.res.reservation_number}</code> to status <strong className="text-[#1E5AA8] dark:text-blue-400 font-bold">"{updatingReservation.nextStatus}"</strong>?
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setUpdatingReservation(null)}
                  className="w-full py-2.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  id="btn-update-status-dismiss"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmUpdateReservationStatus}
                  className="w-full py-2.5 bg-[#0B2E59] hover:bg-[#1E5AA8] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                  id="btn-update-status-confirm"
                >
                  Confirm Transition
                </button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
}
