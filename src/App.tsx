import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, LayoutDashboard, Search, Bookmark, History, 
  User as UserIcon, Settings as SettingsIcon, LogOut, ShieldAlert,
  Menu, X, Sun, Moon, Sparkles, BookMarked
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, ToastMessage } from './types';
import Toast from './components/Toast';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SearchBooks from './pages/SearchBooks';
import MyReservations from './pages/MyReservations';
import BorrowHistory from './pages/BorrowHistory';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [authenticating, setAuthenticating] = useState<boolean>(true);

  // Load user session on boot
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.warn("Backend auth session check offline.");
      } finally {
        setAuthenticating(false);
      }
    };
    checkSession();
  }, []);

  // Sync dark mode class with body element
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const addToast = (text: string, type: 'success' | 'error' | 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLogout = async () => {
    if (!window.confirm("Are you sure you want to sign out from the Library Portal?")) {
      return;
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.warn("Failed session clear.");
    }
    setUser(null);
    setCurrentPage('dashboard');
    addToast('Successfully signed out from your library account.', 'info');
  };

  // Nav Links
  const getNavLinks = () => {
    const links = [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'search_books', label: 'Search Books', icon: <Search className="w-4 h-4" /> },
      { id: 'my_reservations', label: 'My Reservations', icon: <Bookmark className="w-4 h-4" /> },
      { id: 'borrow_history', label: 'Borrowing History', icon: <History className="w-4 h-4" /> },
      { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
      { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-4 h-4" /> },
    ];

    // Append admin panel only if librarian admin role
    if (user && user.role === 'admin') {
      links.splice(4, 0, { id: 'admin_panel', label: 'Admin Desk', icon: <ShieldAlert className="w-4 h-4 text-amber-400" /> });
    }

    return links;
  };

  // Switch Render page based on state
  const renderCurrentPage = () => {
    if (!user) return null;
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard user={user} onNavigate={setCurrentPage} addToast={addToast} />;
      case 'search_books':
        return <SearchBooks user={user} addToast={addToast} />;
      case 'my_reservations':
        return <MyReservations user={user} addToast={addToast} />;
      case 'borrow_history':
        return <BorrowHistory user={user} addToast={addToast} />;
      case 'admin_panel':
        return user.role === 'admin' ? <AdminPanel user={user} addToast={addToast} /> : <Dashboard user={user} onNavigate={setCurrentPage} addToast={addToast} />;
      case 'profile':
        return <Profile user={user} />;
      case 'settings':
        return (
          <Settings 
            darkMode={darkMode} 
            onToggleDarkMode={() => setDarkMode(!darkMode)} 
            addToast={addToast} 
            onAccountDeleted={() => {
              setUser(null);
              setCurrentPage('dashboard');
            }}
          />
        );
      default:
        return <Dashboard user={user} onNavigate={setCurrentPage} addToast={addToast} />;
    }
  };

  if (authenticating) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-10 h-10 border-4 border-[#1E5AA8] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-gray-400">Loading UdD Portal Credentials...</p>
        </div>
      </div>
    );
  }

  // Not logged in: Show auth screen
  if (!user) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <AnimatePresence mode="wait">
          {isRegistering ? (
            <Register 
              key="register"
              onRegisterSuccess={() => setIsRegistering(false)} 
              onNavigateToLogin={() => setIsRegistering(false)} 
              addToast={addToast} 
            />
          ) : (
            <Login 
              key="login"
              onLoginSuccess={(usr) => {
                setUser(usr);
                // Default redirect based on role
                if (usr.role === 'admin') {
                  setCurrentPage('admin_panel');
                } else {
                  setCurrentPage('dashboard');
                }
              }} 
              onNavigateToRegister={() => setIsRegistering(true)} 
              addToast={addToast} 
            />
          )}
        </AnimatePresence>

        {/* Floating Toasts container */}
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm">
          <AnimatePresence>
            {toasts.map((toast) => (
              <Toast key={toast.id} message={toast} onClose={removeToast} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Logged In: Master Dashboard Frame Layout
  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-gray-100 flex flex-col md:flex-row transition-colors duration-200 ${darkMode ? 'dark' : ''}`}>
      
      {/* 1. SIDEBAR PANEL (Desktop Layout) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0B2E59] text-white flex-shrink-0 relative overflow-hidden shadow-xl border-r border-[#1E5AA8]/20 z-20">
        {/* Decorative backdrop patterns */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-5 pointer-events-none"></div>
        
        {/* Sidebar Brand Header */}
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl border border-white/10 shadow-inner">
            <GraduationCap className="w-6 h-6 text-[#DCEEFF]" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-wide leading-tight uppercase">UdD Library</h1>
            <p className="text-[10px] text-[#DCEEFF]/70 font-mono tracking-widest uppercase">Reservation Desk</p>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {getNavLinks().map((link) => (
            <button
              key={link.id}
              onClick={() => setCurrentPage(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentPage === link.id
                  ? 'bg-white/15 text-white shadow-md border-l-4 border-[#DCEEFF]'
                  : 'text-[#DCEEFF]/80 hover:text-white hover:bg-white/5'
              }`}
              id={`nav-${link.id}`}
            >
              {link.icon}
              {link.label}
            </button>
          ))}
        </nav>

        {/* Sidebar User Profile Info & Logout */}
        <div className="p-4 border-t border-white/10 bg-black/15 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1E5AA8] flex items-center justify-center font-bold text-[#DCEEFF] border border-[#DCEEFF]/10">
              {user.full_name.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-extrabold truncate uppercase">{user.full_name}</p>
              <p className="text-[10px] text-[#DCEEFF]/75 font-mono truncate">{user.student_number}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-white/10 hover:bg-rose-600/30 hover:text-rose-200 border border-white/10 hover:border-rose-500/30 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            id="nav-logout"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* 2. MOBILE HEADER & NAVIGATION DRAWER */}
      <header className="md:hidden bg-[#0B2E59] text-white p-4 flex justify-between items-center z-30 shadow-md">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#DCEEFF]" />
          <h1 className="text-sm font-extrabold tracking-wider uppercase">UdD Library Hub</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-1.5 bg-white/10 rounded-lg text-[#DCEEFF]"
            id="mobile-btn-toggle-theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#DCEEFF]" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 bg-white/10 rounded-lg text-white"
            id="mobile-menu-hamburger"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer menu list */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0C356A] text-white border-b border-white/10 z-20 overflow-hidden"
            id="mobile-nav-drawer"
          >
            <div className="p-4 space-y-1">
              {getNavLinks().map((link) => (
                <button
                  key={link.id}
                  onClick={() => { setCurrentPage(link.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold ${
                    currentPage === link.id
                      ? 'bg-white/15 text-white'
                      : 'text-[#DCEEFF]/80 hover:text-white'
                  }`}
                  id={`mobile-nav-${link.id}`}
                >
                  {link.icon}
                  {link.label}
                </button>
              ))}
              <div className="h-[1px] bg-white/10 my-2"></div>
              <div className="flex justify-between items-center p-2 text-xs font-bold text-[#DCEEFF]">
                <span>Logged in: {user.student_number}</span>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="px-2.5 py-1 bg-rose-600/30 border border-rose-500/30 text-rose-200 rounded-lg flex items-center gap-1.5"
                  id="mobile-nav-logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CORE MAIN CONTENT FRAME WORKSPACE */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="pb-16 md:pb-0"
          >
            {renderCurrentPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Toasts container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm">
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast key={toast.id} message={toast} onClose={removeToast} />
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
