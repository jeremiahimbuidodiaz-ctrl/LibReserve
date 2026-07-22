import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Calendar, Clock, BellRing, ChevronRight, 
  BookMarked, HelpCircle, ArrowUpRight, GraduationCap, Sparkles,
  X, ShieldCheck, FileText, AlertTriangle, Info, User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, DashboardStats } from '../types';

interface DashboardProps {
  user: User;
  onNavigate: (page: string) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function Dashboard({ user, onNavigate, addToast }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [isHandbookOpen, setIsHandbookOpen] = useState(false);
  const [activeHandbookTab, setActiveHandbookTab] = useState<'general' | 'borrowing' | 'penalties' | 'facilities'>('general');

  // Dynamic Date and Time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Dashboard Stats from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`/api/stats?user_id=${user.id}`, {
          headers: {
            'X-User-Id': user.id.toString()
          }
        });
        if (!response.ok) {
          throw new Error('Failed to load library data.');
        }
        const data = await response.json();
        setStats(data);
      } catch (err: any) {
        console.error(err);
        addToast('Failed to load real-time statistics from backend.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user.id]);

  // Formatted date and time strings
  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Custom greeting based on time of day
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const statCards = [
    {
      title: 'Available Books',
      value: stats?.books_available ?? 0,
      desc: 'In physical circulation',
      icon: <BookOpen className="w-6 h-6 text-[#0B2E59] dark:text-blue-300" />,
      bg: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
      action: () => onNavigate('search_books')
    },
    {
      title: 'Active Reservations',
      value: stats?.active_reservations ?? 0,
      desc: user.role === 'admin' ? 'Total pending pickup' : 'Your pending pickup',
      icon: <BookMarked className="w-6 h-6 text-[#1E5AA8]" />,
      bg: 'bg-[#DCEEFF] dark:bg-blue-950/30 border-[#1E5AA8]/20 dark:border-blue-900/40 text-[#0B2E59] dark:text-blue-100',
      action: () => onNavigate('my_reservations')
    },
    {
      title: 'Borrowed Items',
      value: stats?.borrowed_books ?? 0,
      desc: user.role === 'admin' ? 'Currently checked out' : 'Currently in your hands',
      icon: <GraduationCap className="w-6 h-6 text-[#1E5AA8]" />,
      bg: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
      action: () => onNavigate(user.role === 'admin' ? 'admin_panel' : 'borrow_history')
    },
    {
      title: 'Overdue Books',
      value: stats?.history_count ?? 0,
      desc: 'Completed transactions',
      icon: <Calendar className="w-6 h-6 text-[#1E5AA8]" />,
      bg: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
      action: () => onNavigate(user.role === 'admin' ? 'admin_panel' : 'borrow_history')
    }
  ];

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Top Banner Greeting */}
      <div className="bg-[#0B2E59] rounded-2xl p-6 md:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-5 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-white/10 text-[#DCEEFF] text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                UdD Library Hub
              </span>
              <span className="text-xs text-white/75 font-mono">ID: {user.student_number}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {getGreeting()}, {user.full_name}!
            </h1>
            <p className="text-[#DCEEFF]/90 text-sm mt-1 max-w-xl font-medium">
              {user.role === 'admin' 
                ? 'Welcome to the Librarian Administrative Panel. Monitor and manage students’ reservations, book circulation, and library inventory.'
                : 'Search our university catalog, reserve your academic reading materials, and monitor your borrow histories seamlessly.'}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 flex items-center gap-4 self-stretch md:self-auto justify-between md:justify-start">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#DCEEFF] animate-pulse" />
              <div>
                <p className="text-xs text-[#DCEEFF]/80 font-semibold tracking-wide uppercase">Local System Time</p>
                <p className="text-xl font-mono font-bold">{formattedTime}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Date Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 shadow-sm">
        <div className="flex items-center gap-2.5 text-slate-600 dark:text-gray-400">
          <Calendar className="w-4 h-4 text-[#1E5AA8]" />
          <span className="text-xs font-semibold uppercase tracking-wider">{formattedDate}</span>
        </div>
        <div className="text-xs font-mono text-gray-400">
          Academic Year 2026-2027 • First Semester
        </div>
      </div>

      {/* Loading Spinner */}
      {loading ? (
        <div className="h-60 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-mono text-gray-400">Synchronizing UdD Database...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
            {statCards.map((card, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={card.action}
                className={`p-5 rounded-2xl border shadow-sm cursor-pointer hover:shadow-md transition-all duration-200 flex flex-col justify-between group ${card.bg}`}
              >
                <div className="flex items-start justify-between">
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-black/5">
                    {card.icon}
                  </div>
                  <span className="text-xs text-[#1E5AA8] dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{card.title}</p>
                  <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1 font-mono">{card.value}</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-medium">{card.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Announcements & Quick Actions Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Announcements Panel */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-50 dark:border-slate-800/60">
                  <BellRing className="w-5 h-5 text-amber-500" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">University Announcements</h3>
                </div>
                <div className="space-y-4">
                  {stats?.announcements && stats.announcements.length > 0 ? (
                    stats.announcements.map((ann) => (
                      <div key={ann.id} className="p-4 bg-[#F5F7FA] dark:bg-slate-800/40 rounded-xl border border-gray-100 dark:border-slate-800/40 hover:border-blue-100 transition-colors">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-bold text-gray-900 dark:text-white">{ann.title}</h4>
                          <span className="text-[10px] font-bold text-[#1E5AA8] dark:text-blue-400 bg-[#DCEEFF] dark:bg-blue-950/50 px-2 py-0.5 rounded-full whitespace-nowrap">{ann.date}</span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">{ann.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 text-center py-6">No current library announcements.</p>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-50 dark:border-slate-800/60 text-center">
                <button
                  type="button"
                  onClick={() => setIsHandbookOpen(true)}
                  className="text-xs font-bold text-[#1E5AA8] dark:text-blue-400 hover:underline cursor-pointer flex items-center justify-center gap-1 mx-auto bg-transparent border-0 outline-none"
                  id="btn-open-handbook"
                >
                  Read complete handbook & policies <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Tips / Guide Box */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-50 dark:border-slate-800/60">
                  <HelpCircle className="w-5 h-5 text-sky-500" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Library Rules & Quick Tips</h3>
                </div>
                <ul className="space-y-3.5 text-xs text-gray-600 dark:text-gray-400 leading-relaxed list-disc list-inside">
                  <li>
                    <strong className="text-[#0B2E59] dark:text-blue-300">Overdue policy:</strong> Books must be returned within 5 calendar days. Overdue fines accumulate at <span className="font-bold text-rose-500 font-mono">₱5.00</span> per day overdue.
                  </li>
                  <li>
                    <strong className="text-[#0B2E59] dark:text-blue-300">Reservation limit:</strong> Students are permitted a maximum of 3 pending reservations concurrently.
                  </li>
                  <li>
                    <strong className="text-[#0B2E59] dark:text-blue-300">Pickup window:</strong> Books must be physically claimed from the circulation desk within 48 hours of approved status.
                  </li>
                  <li>
                    <strong className="text-[#0B2E59] dark:text-blue-300">Amnesty system:</strong> Keep an eye on announcements for penalty-waiving weeks during midterms and finals.
                  </li>
                </ul>
              </div>

              <div className="mt-6 bg-[#DCEEFF] dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-4 rounded-xl text-center">
                <h4 className="text-xs font-bold text-[#0B2E59] dark:text-blue-300 flex items-center justify-center gap-1">
                  Need Immediate Help?
                </h4>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                  Contact UdD Main Library Desk at <strong>cpe-library@cdd.edu.ph</strong> or locate Prof. Elena Roxas in Room 204.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Handbook & Policies Modal */}
      <AnimatePresence>
        {isHandbookOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]"
              id="handbook-modal"
            >
              {/* Header */}
              <div className="bg-[#0B2E59] text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="font-extrabold text-base tracking-tight">UdD Academic Library Handbook</h3>
                    <p className="text-[10px] text-blue-200/90 font-medium">Official Campus Policies & Guidelines • Rev. 2026</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHandbookOpen(false)}
                  className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                  id="btn-close-handbook-modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="bg-gray-50 dark:bg-slate-800/60 border-b border-gray-100 dark:border-slate-800 flex overflow-x-auto scrollbar-none">
                {[
                  { id: 'general', label: 'General Conduct', icon: <UserIcon className="w-3.5 h-3.5" /> },
                  { id: 'borrowing', label: 'Borrowing Rules', icon: <BookOpen className="w-3.5 h-3.5" /> },
                  { id: 'penalties', label: 'Fines & Penalties', icon: <Calendar className="w-3.5 h-3.5" /> },
                  { id: 'facilities', label: 'Study & Facilities', icon: <GraduationCap className="w-3.5 h-3.5" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveHandbookTab(tab.id as any)}
                    className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
                      activeHandbookTab === tab.id
                        ? 'border-[#1E5AA8] text-[#1E5AA8] dark:text-blue-400 bg-[#1E5AA8]/5'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto space-y-4 text-sm text-gray-600 dark:text-gray-300 flex-1 leading-relaxed">
                {activeHandbookTab === 'general' && (
                  <div className="space-y-4 animate-fadeIn">
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">1. General Entry & Library Conduct</h4>
                    <p>
                      Welcome to the Universidad de Dagupan Academic Library. Our services are tailored to empower student research, faculty teaching, and intellectual discovery.
                    </p>
                    <ul className="list-decimal list-inside space-y-2.5 pl-2">
                      <li>
                        <strong>Valid Library Card ID Required:</strong> Every Student, Faculty member, and Librarian must present their official validated campus ID upon tapping/entering the turnstile. Borrowing privileges are strictly non-transferable.
                      </li>
                      <li>
                        <strong>Dress Code & Decorum:</strong> Students must dress in accordance with the general university dress code. Formal academic deportment is required. Silence must be observed at all times across all library reading halls.
                      </li>
                      <li>
                        <strong>Personal Belongings:</strong> Large bags, umbrellas, and opaque containers must be deposited at the baggage counter. The library is not responsible for any lost personal property.
                      </li>
                      <li>
                        <strong>Food & Beverages:</strong> Only sealed bottled water is permitted inside the main reading halls. Snacks, hot meals, and open containers are strictly prohibited.
                      </li>
                    </ul>
                  </div>
                )}

                {activeHandbookTab === 'borrowing' && (
                  <div className="space-y-4 animate-fadeIn">
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">2. Material Loan & Borrowing Protocols</h4>
                    <p>
                      Our general collections are open to active students, faculty, and administrators with clear accounts.
                    </p>
                    <ul className="list-decimal list-inside space-y-2.5 pl-2">
                      <li>
                        <strong>General Circulation Books:</strong> Students may borrow up to three (3) active books simultaneously for a standard duration of five (5) calendar days.
                      </li>
                      <li>
                        <strong>Faculty Privileges:</strong> Validated Faculty members can borrow up to seven (7) academic books for a maximum of fourteen (14) days.
                      </li>
                      <li>
                        <strong>Reservation Expiry:</strong> When reserving materials online, you have exactly forty-eight (48) hours to pick them up from the circulation desk. Unclaimed reserves return to circulation automatically.
                      </li>
                      <li>
                        <strong>Reserve & Reference Materials:</strong> General reference books, journals, encyclopedias, and rare manuscripts cannot leave the library premises under any circumstances.
                      </li>
                    </ul>
                  </div>
                )}

                {activeHandbookTab === 'penalties' && (
                  <div className="space-y-4 animate-fadeIn">
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">3. Fines, Overdue Penalties & Damaged Goods</h4>
                    <p>
                      To ensure prompt material availability for the entire campus, academic loan timelines are strictly monitored.
                    </p>
                    <ul className="list-decimal list-inside space-y-2.5 pl-2">
                      <li>
                        <strong>Daily Overdue Fines:</strong> A fine of <strong className="text-rose-600 dark:text-rose-400 font-mono">₱5.00</strong> per day (excluding Sundays and official university holidays) will accrue automatically for each overdue item.
                      </li>
                      <li>
                        <strong>Account Blocking Hold:</strong> Any student with accumulated fines exceeding <strong className="text-rose-600 dark:text-rose-400 font-mono">₱50.00</strong> will have their reservation and borrowing privileges temporarily suspended until cleared.
                      </li>
                      <li>
                        <strong>Lost or Severely Damaged Materials:</strong> Lost books must be replaced with the exact same title/edition, or paid in full at current market valuation plus a processing charge of <strong className="font-mono text-gray-800 dark:text-gray-100">₱200.00</strong>.
                      </li>
                      <li>
                        <strong>Semestral Clearance Hold:</strong> Active library records must be fully settled before the end of each semester. Delinquent accounts will trigger a university academic hold, preventing grading access and enrollment.
                      </li>
                    </ul>
                  </div>
                )}

                {activeHandbookTab === 'facilities' && (
                  <div className="space-y-4 animate-fadeIn">
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">4. Facility Bookings & Digital Laboratory Access</h4>
                    <p>
                      Modern spaces are provided to stimulate cooperative group learning and private studies.
                    </p>
                    <ul className="list-decimal list-inside space-y-2.5 pl-2">
                      <li>
                        <strong>Discussion Rooms:</strong> Can be booked by groups of three (3) to eight (8) members for a maximum of two (2) hours per group. Bookings are made through the Chief Librarian Desk.
                      </li>
                      <li>
                        <strong>Internet & Digital Library Station:</strong> Terminal usage is allocated in one (1) hour slots. Students must log in with their active portal accounts. No gaming, social media streams, or unauthorized downloads.
                      </li>
                      <li>
                        <strong>Quiet Study Nooks:</strong> Located in the north wing. Strictly individual study spaces. Zero-noise tolerance is enforced.
                      </li>
                      <li>
                        <strong>Charging Ports:</strong> Free of charge. Please monitor your laptops and mobile devices continuously.
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-gray-50 dark:bg-slate-800/60 p-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 font-bold font-mono">Universidad de Dagupan Library Board</span>
                <button
                  type="button"
                  onClick={() => setIsHandbookOpen(false)}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#0B2E59] hover:bg-[#1E5AA8] rounded-xl transition-colors cursor-pointer shadow-sm"
                  id="btn-confirm-handbook-read"
                >
                  I Understand
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
