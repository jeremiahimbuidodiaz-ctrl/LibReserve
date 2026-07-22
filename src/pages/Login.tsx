import React, { useState } from 'react';
import { LogIn, Key, User as UserIcon, BookOpen, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface LoginProps {
  key?: React.Key;
  onLoginSuccess: (user: User) => void;
  onNavigateToRegister: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function Login({ onLoginSuccess, onNavigateToRegister, addToast }: LoginProps) {
  const [loginMode, setLoginMode] = useState<'student' | 'librarian'>('student');
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNumber.trim()) {
      addToast(
        loginMode === 'student'
          ? 'Please enter your Student ID or Email.'
          : 'Please enter your Librarian ID or Official Email.',
        'error'
      );
      return;
    }
    if (!password) {
      addToast('Please enter your password.', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_number: studentNumber, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed.');
      }

      // Role restriction: "they are the only ones who can access the login of that"
      if (loginMode === 'librarian' && data.user.role !== 'admin') {
        // Log out immediately on server to keep session clean
        await fetch('/api/auth/logout', { method: 'POST' });
        throw new Error('Access Denied. Only registered Librarians are permitted.');
      }

      if (loginMode === 'student' && data.user.role === 'admin') {
        addToast('Librarian account detected. Redirecting to Librarian Admin Desk...', 'info');
      } else {
        addToast(data.message || 'Login successful!', 'success');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      addToast(err.message || 'Connection error. Is backend server running?', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    addToast('To reset your password, please visit the UdD ICT Center or contact the Chief Librarian.', 'info');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 px-4 transition-colors duration-200">
      <div className="absolute inset-0 bg-[radial-gradient(#1e5aa8_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.05] pointer-events-none"></div>
      
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.4 }}
         className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden"
         id="login-card"
      >
        {/* Banner with UdD Color Accent */}
        <div className="bg-[#0B2E59] px-6 py-8 text-center text-white relative">
          <div className="absolute top-4 right-4 text-[#DCEEFF] opacity-10">
            <BookOpen className="w-24 h-24" />
          </div>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm mb-4">
            <GraduationCap className="w-9 h-9 text-[#DCEEFF]" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Universidad de Dagupan</h2>
          <p className="text-[#DCEEFF] text-sm mt-1 font-medium tracking-wide">Library Reservation System</p>
        </div>

        {/* Portal Switch Tabs */}
        <div className="flex border-b border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setLoginMode('student')}
            className={`w-1/2 py-3.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMode === 'student'
                ? 'border-[#1E5AA8] text-[#1E5AA8] dark:text-blue-400 bg-blue-50/10'
                : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
            id="tab-student-login"
          >
            <GraduationCap className="w-4 h-4" />
            Student Desk
          </button>
          <button
            type="button"
            onClick={() => setLoginMode('librarian')}
            className={`w-1/2 py-3.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 border-b-2 flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMode === 'librarian'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/10'
                : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            }`}
            id="tab-librarian-login"
          >
            <LogIn className="w-4 h-4" />
            Librarian Desk
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div className="text-center mb-2">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {loginMode === 'student' ? 'Student Portal Log In' : 'Librarian Desk Log In'}
            </h3>
            {loginMode === 'librarian' && (
              <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-widest mt-1">
                ⚠️ Secure Authorized Personnel Entry Only
              </p>
            )}
          </div>

          <div className="space-y-4">
            {/* Student ID or Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5" htmlFor="studentNumber">
                <UserIcon className="w-4 h-4 text-gray-400" />
                {loginMode === 'student' ? 'Student ID or Email' : 'Librarian ID or Email'}
              </label>
              <div className="relative">
                <input
                  id="studentNumber"
                  type="text"
                  placeholder={
                    loginMode === 'student' 
                      ? "e.g., 23-0214-418 or student@cdd.edu.ph"
                      : "e.g., admin or librarian@cdd.edu.ph"
                  }
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5" htmlFor="password">
                  <Key className="w-4 h-4 text-gray-400" />
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-[#1E5AA8] dark:text-blue-400 hover:underline cursor-pointer"
                  id="btn-forgot-password"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  id="btn-toggle-password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Remember Me Toggle */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none" htmlFor="rememberMe">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-300 dark:border-slate-700 text-[#1E5AA8] focus:ring-[#1E5AA8] w-4 h-4"
              />
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Remember me on this device</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0B2E59] hover:bg-[#1E5AA8] text-white py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed"
            id="btn-login-submit"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Sign In
              </>
            )}
          </button>

          {/* Nav to Register */}
          <div className="text-center pt-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              No Account?{' '}
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="font-bold text-[#1E5AA8] hover:underline"
                id="btn-go-to-register"
              >
                Create an Account
              </button>
            </p>
          </div>
        </form>

        {/* Footer / Student Project Credit */}
        <div className="bg-gray-50 dark:bg-slate-900/60 border-t border-gray-100 dark:border-slate-800/60 px-8 py-4 text-center">
          <p className="text-[11px] font-mono text-gray-400">
            CPENG-SD2 • COMP-ENG-STUDENTS • UdD 2026
          </p>
        </div>
      </motion.div>
    </div>
  );
}
