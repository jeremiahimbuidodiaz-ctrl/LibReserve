import React from 'react';
import { X, BookOpen, MapPin, Tag, ShieldAlert, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { Book } from '../types';

interface BookDetailsModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onReserveClick: (book: Book) => void;
}

export default function BookDetailsModal({ book, isOpen, onClose, onReserveClick }: BookDetailsModalProps) {
  if (!isOpen || !book) return null;

  const isAvailable = book.available_copies > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-gray-100 dark:border-slate-800"
        id="book-details-modal"
      >
        {/* Modal Header Banner */}
        <div className="bg-[#0B2E59] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/15 hover:bg-white/25 text-white p-2 rounded-xl transition-colors cursor-pointer"
            id="modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-[#DCEEFF] text-[#0B2E59] text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {book.category}
            </span>
            <span className="text-xs text-white/70 font-mono">ISBN: {book.isbn}</span>
          </div>
          <h3 className="text-xl md:text-2xl font-bold tracking-tight pr-8">{book.title}</h3>
          <p className="text-[#DCEEFF] text-sm mt-1">by <strong className="font-semibold">{book.author}</strong></p>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Main Book Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Publisher and Year */}
            <div className="p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800/50 rounded-xl space-y-2">
              <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wide">Publishing Details</p>
              <div className="space-y-1">
                <p className="text-xs text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Publisher:</span> {book.publisher || 'Not Specified'}
                </p>
                <p className="text-xs text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <span className="font-semibold">Year:</span> {book.publication_year || 'N/A'}
                </p>
              </div>
            </div>

            {/* Location & Availability */}
            <div className="p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800/50 rounded-xl space-y-2">
              <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wide">Inventory Details</p>
              <div className="space-y-1">
                <p className="text-xs text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1E5AA8]" />
                  <span className="font-semibold">Shelf:</span> {book.shelf_location || 'Circulation Desk'}
                </p>
                <p className="text-xs text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="font-semibold">Available:</span> {book.available_copies} / {book.total_copies} copies
                </p>
              </div>
            </div>
          </div>

          {/* Book Description */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-gray-400" />
              Synopsis / Description
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed p-4 bg-gray-50 dark:bg-slate-800/30 rounded-xl border border-gray-100 dark:border-slate-800/20 italic">
              {book.description || 'No detailed abstract or synopsis is currently available for this catalog item.'}
            </p>
          </div>

          {/* Quick Policy Reminder */}
          <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-900/30 rounded-xl">
            <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] text-amber-800 dark:text-amber-300 space-y-0.5">
              <p className="font-bold uppercase tracking-wide">UdD Reservation Policy</p>
              <p>Approved reservations will hold the book for exactly <strong>48 hours</strong>. Overdue returns accumulate a fine of <strong>₱5.00/day</strong>. Maximum borrow duration is <strong>5 days</strong>.</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 dark:bg-slate-800/60 border-t border-gray-100 dark:border-slate-800/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-800 dark:text-gray-400 rounded-xl transition-colors cursor-pointer"
            id="modal-cancel-btn"
          >
            Close Window
          </button>
          
          <button
            onClick={() => onReserveClick(book)}
            disabled={!isAvailable}
            className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
              isAvailable 
                ? 'bg-[#0B2E59] hover:bg-[#1E5AA8] hover:shadow-lg' 
                : 'bg-gray-400 cursor-not-allowed shadow-none'
            }`}
            id="modal-reserve-btn"
          >
            <Calendar className="w-4 h-4" />
            {isAvailable ? 'Reserve Book' : 'Out of Stock'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
