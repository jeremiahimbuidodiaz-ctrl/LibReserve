import React, { useState, useEffect } from 'react';
import { History, Search, Filter, CalendarDays, DollarSign, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { BorrowHistory as HistoryType, User } from '../types';

interface BorrowHistoryProps {
  user: User;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function BorrowHistory({ user, addToast }: BorrowHistoryProps) {
  const [history, setHistory] = useState<HistoryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/history?user_id=${user.id}`, {
        headers: {
          'X-User-Id': user.id.toString()
        }
      });
      if (!response.ok) {
        throw new Error('Failed to load borrow history.');
      }
      const data = await response.json();
      setHistory(data);
    } catch (err: any) {
      addToast(err.message || 'Error pulling borrow history from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user.id]);

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.book_title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.reservation_number?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6" id="borrow-history-view">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-[#1E5AA8]" />
            Borrowing History
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            View details of previously claimed books, return dates, and late fee dues.
          </p>
        </div>
      </div>

      {/* Control Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl p-4 shadow-sm" id="history-controls">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by book title or receipt code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] transition-all"
            id="history-search"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] transition-all cursor-pointer appearance-none"
            id="history-status-filter"
          >
            <option value="All">All Transactions</option>
            <option value="Borrowed">Currently Checked Out</option>
            <option value="Returned">Successfully Returned</option>
          </select>
        </div>
      </div>

      {/* History table or list */}
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredHistory.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden" id="history-table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0B2E59] text-white text-xs font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6">Reserved Book</th>
                  <th className="p-4">Receipt No.</th>
                  <th className="p-4">Date Claimed</th>
                  <th className="p-4">Date Returned</th>
                  <th className="p-4">Fine Overdue</th>
                  <th className="p-4 pr-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredHistory.map((item) => {
                  const hasFine = item.late_fee > 0;
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 text-xs text-gray-700 dark:text-gray-300">
                      <td className="p-4 pl-6 max-w-xs md:max-w-md">
                        <div className="font-bold text-gray-900 dark:text-white truncate" title={item.book_title}>{item.book_title}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Author: {item.book_author} • ISBN: {item.isbn}</div>
                      </td>
                      <td className="p-4 font-mono font-bold text-gray-500">{item.reservation_number || 'N/A'}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 font-medium text-gray-800 dark:text-gray-200">
                          <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
                          {item.borrow_date}
                        </div>
                      </td>
                      <td className="p-4 text-gray-600 dark:text-gray-400 font-medium">
                        {item.return_date ? (
                          <div className="flex items-center gap-1.5">
                            <CalendarDays className="w-3.5 h-3.5 text-emerald-500" />
                            {item.return_date}
                          </div>
                        ) : (
                          <span className="italic text-amber-600 dark:text-amber-400 font-bold">Checked Out</span>
                        )}
                      </td>
                      <td className="p-4">
                        {hasFine ? (
                          <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400 font-extrabold px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 rounded-md border border-rose-100 dark:border-rose-900/30 font-mono">
                            ₱{item.late_fee.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-gray-400 font-mono">₱0.00</span>
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === 'Returned'
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200'
                              : 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200'
                          }`}
                        >
                          {item.status}
                        </span>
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
          <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">No borrowing transactions recorded</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            This account does not have any physical book checkout operations registered in the library ledger yet.
          </p>
        </div>
      )}
    </div>
  );
}
