import React, { useState } from 'react';
import { X, Calendar, Clock, BookmarkCheck, BookOpen, User, CalendarDays } from 'lucide-react';
import { motion } from 'motion/react';
import { Book, User as UserType } from '../types';

interface ReserveModalProps {
  book: Book | null;
  user: UserType;
  isOpen: boolean;
  onClose: () => void;
  onReservationSuccess: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function ReserveModal({ book, user, isOpen, onClose, onReservationSuccess, addToast }: ReserveModalProps) {
  if (!isOpen || !book) return null;

  // Set default pickup date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [pickupDate, setPickupDate] = useState(tomorrowStr);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [loading, setLoading] = useState(false);

  const timeSlots = [
    { value: '08:30', label: '08:30 AM (Morning Session)' },
    { value: '10:00', label: '10:00 AM (Morning Session)' },
    { value: '11:30', label: '11:30 AM (Mid-day Session)' },
    { value: '01:30', label: '01:30 PM (Afternoon Session)' },
    { value: '03:00', label: '03:00 PM (Afternoon Session)' },
    { value: '04:30', label: '04:30 PM (Evening Session)' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!pickupDate) {
      addToast('Please select a pickup date.', 'error');
      return;
    }

    // Validate pickup date is not in the past
    const selectedDate = new Date(pickupDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      addToast('Pickup date cannot be in the past.', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': user.id.toString(),
        },
        body: JSON.stringify({
          book_id: book.id,
          pickup_date: pickupDate,
          pickup_time: pickupTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to complete reservation.');
      }

      addToast(data.message || 'Book reserved successfully!', 'success');
      onReservationSuccess();
      onClose();
    } catch (err: any) {
      addToast(err.message || 'Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-gray-100 dark:border-slate-800"
        id="reservation-booking-modal"
      >
        {/* Header */}
        <div className="bg-[#0B2E59] text-white p-5 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-1.5 rounded-lg transition-colors cursor-pointer"
            id="res-modal-close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <BookmarkCheck className="w-5 h-5 text-[#DCEEFF]" />
            <h3 className="text-lg font-bold">Book Reservation Module</h3>
          </div>
          <p className="text-xs text-[#DCEEFF]/80">Universidad de Dagupan Library Services</p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Selected Book Summary Box */}
          <div className="p-4 bg-[#F5F7FA] dark:bg-slate-800/40 rounded-xl border border-gray-100 dark:border-slate-800/50 flex gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#DCEEFF] dark:bg-blue-950/40 flex items-center justify-center text-[#0B2E59] dark:text-blue-300 flex-shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Book Selected</p>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 line-clamp-1">{book.title}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">by {book.author}</p>
            </div>
          </div>

          {/* User ID and Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Student Name
              </label>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{user.full_name}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5" /> ID Number
              </label>
              <p className="text-xs font-mono font-semibold text-[#1E5AA8] dark:text-blue-400">{user.student_number}</p>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-gray-50 dark:border-slate-800/60">
            {/* Pickup Date Input */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1" htmlFor="pickupDate">
                <Calendar className="w-4 h-4 text-[#1E5AA8]" />
                Select Pickup Date
              </label>
              <input
                id="pickupDate"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white transition-colors"
                required
              />
              <p className="text-[10px] text-gray-400 mt-1">Note: Pickup must be scheduled for today or later.</p>
            </div>

            {/* Pickup Time Dropdown */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1" htmlFor="pickupTime">
                <Clock className="w-4 h-4 text-emerald-500" />
                Select Library Pickup Session
              </label>
              <select
                id="pickupTime"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white transition-colors cursor-pointer"
                required
              >
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-50 dark:border-slate-800/60 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-800 dark:text-gray-400 rounded-xl transition-colors cursor-pointer"
              id="res-modal-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[#0B2E59] hover:bg-[#1E5AA8] text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:bg-gray-400"
              id="res-modal-submit"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  Confirm Reservation
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
