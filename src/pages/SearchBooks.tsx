import React, { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, Layers, Eye, Calendar, BookMarked, HelpCircle, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { Book, User } from '../types';
import BookDetailsModal from '../components/BookDetailsModal';
import ReserveModal from '../components/ReserveModal';

interface SearchBooksProps {
  user: User;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function SearchBooks({ user, addToast }: SearchBooksProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);
  const [selectedBookForReserve, setSelectedBookForReserve] = useState<Book | null>(null);

  // Categories list
  const categories = [
    'All',
    'Computer Engineering',
    'Software Engineering',
    'Web Development',
    'Database Systems',
  ];

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/books?search=${encodeURIComponent(search)}&category=${encodeURIComponent(selectedCategory)}`);
      if (!response.ok) {
        throw new Error('Could not retrieve catalog books.');
      }
      const data = await response.json();
      setBooks(data);
    } catch (err: any) {
      addToast(err.message || 'Error fetching library catalog.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [search, selectedCategory]);

  const handleOpenDetails = (book: Book) => {
    setSelectedBookForDetails(book);
  };

  const handleOpenReserve = (book: Book) => {
    setSelectedBookForReserve(book);
  };

  return (
    <div className="space-y-6" id="search-books-view">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#1E5AA8]" />
            UdD Book Catalog
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Search, filter academic publications, and book offline reservation tickets.
          </p>
        </div>
        <div className="text-xs font-semibold text-gray-400 font-mono">
          Items Loaded: <span className="text-gray-900 dark:text-white font-bold">{books.length}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl p-4 shadow-sm" id="catalog-controls">
        {/* Search Field */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by book title, author, or ISBN number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] transition-all"
            id="catalog-search"
          />
        </div>

        {/* Category Selector */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] transition-all cursor-pointer appearance-none"
            id="catalog-category-filter"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Book Catalog Grid */}
      {loading ? (
        <div className="h-60 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-mono text-gray-400">Loading catalog publications...</p>
          </div>
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" id="book-catalog-grid">
          {books.map((book) => {
            const isAvailable = book.available_copies > 0;
            return (
              <motion.div
                key={book.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-blue-100/60 dark:hover:border-slate-800 transition-all flex flex-col justify-between"
                id={`book-card-${book.id}`}
              >
                <div>
                  {/* Category and Status Badge */}
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <span className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                      {book.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isAvailable
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50'
                          : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200/50'
                      }`}
                    >
                      {isAvailable ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Book cover simulation (beautiful university graphic layout) */}
                  <div className="mb-4 h-32 rounded-xl bg-gradient-to-br from-[#0B2E59] to-[#1E5AA8] text-white p-3.5 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-2 right-2 text-white/5">
                      <BookOpen className="w-20 h-20" />
                    </div>
                    <div className="z-10 flex flex-col justify-between h-full">
                      <p className="text-[10px] font-mono tracking-widest text-[#DCEEFF]/80">UdD LIBRARY CATALOG</p>
                      <h4 className="text-sm font-extrabold tracking-tight line-clamp-2 pr-6 leading-tight">{book.title}</h4>
                      <p className="text-[10px] text-[#DCEEFF] italic">by {book.author}</p>
                    </div>
                  </div>

                  {/* Book Metadata */}
                  <div className="space-y-1.5 mb-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
                      <Layers className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-semibold text-gray-700 dark:text-gray-300">ISBN:</span> {book.isbn}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-semibold text-gray-700 dark:text-gray-300">Shelf:</span> {book.shelf_location || 'Circulation Desk'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
                      <BookMarked className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-semibold text-gray-700 dark:text-gray-300">In Stock:</span> {book.available_copies} / {book.total_copies} available
                    </p>
                  </div>
                </div>

                {/* Book Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-50 dark:border-slate-800/60">
                  <button
                    onClick={() => handleOpenDetails(book)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-slate-700 transition-colors cursor-pointer"
                    id={`btn-details-${book.id}`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                  <button
                    onClick={() => handleOpenReserve(book)}
                    disabled={!isAvailable || user.role === 'admin'}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer ${
                      !isAvailable
                        ? 'bg-gray-300 dark:bg-slate-800 text-gray-400 dark:text-gray-500 cursor-not-allowed border border-transparent'
                        : user.role === 'admin'
                        ? 'bg-amber-100 border border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400 cursor-not-allowed'
                        : 'bg-[#0B2E59] hover:bg-[#1E5AA8] shadow-sm hover:shadow'
                    }`}
                    id={`btn-reserve-${book.id}`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {user.role === 'admin' ? 'Librarian' : 'Reserve'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-12 text-center shadow-sm">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">No books found matching criteria</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, selecting 'All' categories, or check if there are spelling typos.
          </p>
        </div>
      )}

      {/* Book Details Modal */}
      <BookDetailsModal
        book={selectedBookForDetails}
        isOpen={selectedBookForDetails !== null}
        onClose={() => setSelectedBookForDetails(null)}
        onReserveClick={(bk) => {
          setSelectedBookForDetails(null);
          handleOpenReserve(bk);
        }}
      />

      {/* Book Reservation Modal */}
      <ReserveModal
        book={selectedBookForReserve}
        user={user}
        isOpen={selectedBookForReserve !== null}
        onClose={() => setSelectedBookForReserve(null)}
        onReservationSuccess={fetchBooks}
        addToast={addToast}
      />
    </div>
  );
}
