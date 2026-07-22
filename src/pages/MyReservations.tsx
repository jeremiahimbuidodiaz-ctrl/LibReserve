import React, { useState, useEffect } from 'react';
import { Bookmark, Calendar, Trash2, Printer, Eye, X, BookOpen, User, CreditCard, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Reservation, User as UserType } from '../types';

interface MyReservationsProps {
  user: UserType;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function MyReservations({ user, addToast }: MyReservationsProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Reservation | null>(null);
  const [cancellingReservation, setCancellingReservation] = useState<Reservation | null>(null);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/reservations?user_id=${user.id}`, {
        headers: {
          'X-User-Id': user.id.toString()
        }
      });
      if (!response.ok) {
        throw new Error('Failed to load reservations.');
      }
      const data = await response.json();
      setReservations(data);
    } catch (err: any) {
      addToast(err.message || 'Error pulling active reservations.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [user.id]);

  const confirmCancelReservation = async () => {
    if (!cancellingReservation) return;
    const res = cancellingReservation;
    setCancellingReservation(null);

    try {
      const response = await fetch(`/api/reservations/${res.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': user.id.toString(),
        },
        body: JSON.stringify({ status: 'Cancelled' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to cancel reservation.');
      }

      addToast('Reservation cancelled successfully.', 'success');
      fetchReservations();
    } catch (err: any) {
      addToast(err.message || 'Error processing cancellation.', 'error');
    }
  };

  const getStatusStyle = (status: Reservation['reservation_status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200';
      case 'Approved':
        return 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200';
      case 'Ready for Pickup':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 font-bold';
      case 'Borrowed':
        return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200';
      case 'Returned':
        return 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-slate-700';
      case 'Cancelled':
        return 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200';
      default:
        return 'bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-gray-200';
    }
  };

  const handlePrintReceipt = (res: Reservation) => {
    setSelectedTicket(res);
  };

  const triggerPrintWindow = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="my-reservations-view">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-[#1E5AA8]" />
            Active Reservations
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Track, review approval status, and print claim tickets for book pickup requests.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : reservations.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden" id="reservations-table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0B2E59] text-white text-xs font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">Receipt No.</th>
                  <th className="p-4">Reserved Book</th>
                  <th className="p-4">Pickup Schedule</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Reserved On</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {reservations.map((res) => {
                  const isCancellable = ['Pending', 'Approved', 'Ready for Pickup'].includes(res.reservation_status);
                  return (
                    <tr key={res.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 text-xs text-gray-700 dark:text-gray-300">
                      <td className="p-4 pl-6 font-mono font-bold text-[#1E5AA8] dark:text-blue-400">
                        {res.reservation_number}
                      </td>
                      <td className="p-4 max-w-xs md:max-w-md">
                        <div className="font-bold text-gray-900 dark:text-white truncate" title={res.book_title}>{res.book_title}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Author: {res.book_author} • ISBN: {res.isbn}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 font-semibold text-gray-800 dark:text-gray-200">
                          <Calendar className="w-3.5 h-3.5 text-[#1E5AA8]" />
                          {res.pickup_date}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Time Slot: {res.pickup_time}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusStyle(res.reservation_status)}`}>
                          {res.reservation_status}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400 font-medium">
                        {res.reservation_date}
                      </td>
                      <td className="p-4 pr-6 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handlePrintReceipt(res)}
                          className="p-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[#0B2E59] dark:text-blue-300 rounded-lg hover:bg-[#DCEEFF] hover:border-blue-200 transition-colors cursor-pointer inline-flex items-center gap-1 font-bold"
                          title="Print Reservation Receipt"
                          id={`btn-print-${res.id}`}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[10px]">Receipt</span>
                        </button>
                        {isCancellable && (
                          <button
                            onClick={() => setCancellingReservation(res)}
                            className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 font-bold"
                            title="Cancel Reservation"
                            id={`btn-cancel-${res.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline text-[10px]">Cancel</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-12 text-center shadow-sm">
          <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">No active reservations</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            You don't have any pending or approved reservations right now. Head over to the Book Catalog to make your first booking!
          </p>
        </div>
      )}

      {/* Printable Receipt Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm print:bg-white print:p-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white text-gray-900 w-full max-w-md rounded-2xl border border-gray-200 shadow-2xl overflow-hidden print:shadow-none print:border-none print:w-full"
              id="ticket-receipt-card"
            >
              {/* Receipt Header */}
              <div className="bg-[#0B2E59] text-white p-5 text-center relative print:bg-white print:text-black print:border-b print:border-dashed print:border-gray-300">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded bg-white/10 hover:bg-white/20 transition-colors print:hidden"
                  id="receipt-modal-close"
                >
                  <X className="w-4 h-4" />
                </button>
                <GraduationCap className="w-8 h-8 text-[#DCEEFF] mx-auto mb-1.5 print:text-[#0B2E59]" />
                <h3 className="text-base font-extrabold uppercase tracking-wide">Universidad de Dagupan</h3>
                <p className="text-xs text-[#DCEEFF] mt-0.5 print:text-gray-500 font-medium">LIBRARY RESERVATION TICKET</p>
              </div>

              {/* Receipt Body (Designed to look like a real physical store receipt/ticket) */}
              <div className="p-6 space-y-4 font-mono text-xs">
                {/* Barcode representation */}
                <div className="text-center space-y-1 py-1.5 border-b border-dashed border-gray-200">
                  <div className="h-8 bg-[repeating-linear-gradient(90deg,#000,#000_2px,transparent_2px,transparent_6px)] max-w-[200px] mx-auto"></div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{selectedTicket.reservation_number}</p>
                </div>

                <div className="space-y-3.5">
                  {/* Student Details */}
                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">STUDENT</span>
                    <span className="col-span-2 text-right font-extrabold text-gray-800 uppercase">{user.full_name}</span>
                  </div>

                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">STUDENT ID</span>
                    <span className="col-span-2 text-right font-bold text-gray-800">{user.student_number}</span>
                  </div>

                  {/* Book Details */}
                  <div className="border-b border-dashed border-gray-100 pb-2.5 space-y-1">
                    <span className="text-gray-400 font-bold uppercase block">BOOK RESERVED</span>
                    <span className="font-extrabold text-gray-800 text-xs block leading-tight">{selectedTicket.book_title}</span>
                    <span className="text-[10px] text-gray-500 block">by {selectedTicket.book_author} • ISBN: {selectedTicket.isbn}</span>
                  </div>

                  {/* Pickup Details */}
                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">PICKUP DATE</span>
                    <span className="col-span-2 text-right font-bold text-gray-800">{selectedTicket.pickup_date}</span>
                  </div>

                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">TIME SLOT</span>
                    <span className="col-span-2 text-right font-bold text-gray-800">{selectedTicket.pickup_time}</span>
                  </div>

                  {/* Shelf details */}
                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">SHELF LOC</span>
                    <span className="col-span-2 text-right font-bold text-[#1E5AA8]">{selectedTicket.shelf_location || 'Circulation Desk'}</span>
                  </div>

                  {/* Status */}
                  <div className="grid grid-cols-3 border-b border-dashed border-gray-100 pb-2.5">
                    <span className="text-gray-400 font-bold uppercase">TICKET STATUS</span>
                    <span className="col-span-2 text-right font-extrabold text-emerald-600 uppercase">{selectedTicket.reservation_status}</span>
                  </div>

                  <div className="grid grid-cols-3 pb-1">
                    <span className="text-gray-400 font-bold uppercase">BOOKED ON</span>
                    <span className="col-span-2 text-right text-gray-500 font-bold">{selectedTicket.reservation_date}</span>
                  </div>
                </div>

                {/* Footnote */}
                <div className="border-t border-dashed border-gray-200 pt-4 text-center text-[10px] text-gray-400 space-y-1 leading-relaxed">
                  <p className="font-bold">NOTICE TO RESERVER:</p>
                  <p>Please present this physical or digital ticket to the circulation counter inside the UdD Main Library to claim your reserved books.</p>
                  <p className="font-bold text-rose-500 mt-1 uppercase">Valid for 48 Hours upon Approval</p>
                </div>
              </div>

              {/* Receipt Footer Controls */}
              <div className="bg-gray-50 border-t border-gray-100 p-4 flex gap-3 print:hidden">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="w-full py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                  id="receipt-btn-cancel"
                >
                  Close Window
                </button>
                <button
                  onClick={triggerPrintWindow}
                  className="w-full py-2.5 bg-[#0B2E59] hover:bg-[#1E5AA8] text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  id="receipt-btn-print"
                >
                  <Printer className="w-4 h-4" />
                  Print Ticket
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Custom Cancel Confirmation Modal */}
        {cancellingReservation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
              id="cancel-confirm-card"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-6 h-6 animate-pulse" />
                <h3 className="text-lg font-extrabold uppercase tracking-wide">Cancel Reservation?</h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Are you sure you want to cancel your reservation for <strong className="text-gray-900 dark:text-white">{cancellingReservation.book_title}</strong> (<code className="bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-rose-500 font-bold">{cancellingReservation.reservation_number}</code>)?
              </p>
              <p className="text-[10px] text-gray-400 italic">
                This action cannot be undone and will restore the book's copy availability for other students.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setCancellingReservation(null)}
                  className="w-full py-2.5 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  id="btn-cancel-modal-dismiss"
                >
                  Keep Reservation
                </button>
                <button
                  onClick={confirmCancelReservation}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                  id="btn-cancel-modal-confirm"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
