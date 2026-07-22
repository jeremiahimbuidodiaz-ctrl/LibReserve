import React, { useState, useEffect } from 'react';
import { UserPlus, User as UserIcon, Mail, Key, ShieldCheck, GraduationCap, ArrowLeft, Sparkles, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface RegisterProps {
  key?: React.Key;
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function Register({ onRegisterSuccess, onNavigateToLogin, addToast }: RegisterProps) {
  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [studentNumber, setStudentNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationPin, setVerificationPin] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-generate a random ID depending on role
  const generateRandomID = (roleType: 'student' | 'admin') => {
    const reserved = ['23-0214-418', '24-0589-102'];
    let attempts = 0;
    while (attempts < 100) {
      let prefix = '';
      if (roleType === 'student') {
        prefix = Math.floor(20 + Math.random() * 7).toString(); // e.g. "20"-"26"
      } else {
        prefix = 'LIB';
      }
      const serial = Math.floor(1000 + Math.random() * 9000).toString().padStart(4, '0'); // e.g. "0214"
      const suffix = Math.floor(100 + Math.random() * 900).toString().padStart(3, '0'); // e.g. "418"
      const candidate = `${prefix}-${serial}-${suffix}`;
      if (!reserved.includes(candidate)) {
        return candidate;
      }
      attempts++;
    }
    return roleType === 'student' ? '25-1024-582' : 'LIB-1024-582';
  };

  useEffect(() => {
    setStudentNumber(generateRandomID(role));
  }, [role]);

  const handleGenerateClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setStudentNumber(generateRandomID(role));
    addToast(`New unique ${role === 'student' ? 'Student' : 'Librarian'} ID generated!`, 'info');
  };

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: '', color: '', barColor: 'bg-gray-200' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score, text: 'Weak', color: 'text-red-600 dark:text-red-400', barColor: 'bg-red-500', width: 'w-1/4' };
    if (score <= 3) return { score, text: 'Medium', color: 'text-yellow-600 dark:text-yellow-400', barColor: 'bg-yellow-500', width: 'w-2/4' };
    if (score === 4) return { score, text: 'Strong', color: 'text-green-600 dark:text-green-400', barColor: 'bg-green-500', width: 'w-3/4' };
    return { score, text: 'Very Secure', color: 'text-emerald-600 dark:text-emerald-400', barColor: 'bg-emerald-500', width: 'w-full' };
  };

  const strength = getPasswordStrength(password);

  const handleStudentNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (role === 'student') {
      let filtered = val.replace(/[^0-9-]/g, '');
      const clean = filtered.replace(/-/g, '');
      let formatted = clean;
      if (clean.length > 2) {
        formatted = clean.slice(0, 2) + '-' + clean.slice(2);
      }
      if (clean.length > 6) {
        formatted = clean.slice(0, 2) + '-' + clean.slice(2, 6) + '-' + clean.slice(6, 9);
      }
      if (formatted.length > 11) {
        formatted = formatted.slice(0, 11);
      }
      setStudentNumber(formatted);
    } else {
      setStudentNumber(val);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!studentNumber.trim() || !fullName.trim() || !email.trim() || !password) {
      addToast('All fields are required.', 'error');
      return;
    }

    if (role === 'student') {
      // Student ID format check (Universidad de Dagupan student ID style, e.g. 23-0214-418)
      const idRegex = /^\d{2}-\d{4}-\d{3}$/;
      if (!idRegex.test(studentNumber)) {
        addToast('Student ID must follow the format XX-XXXX-XXX (e.g., 23-0214-418).', 'error');
        return;
      }
    } else if (role === 'admin') {
      if (!verificationPin.trim()) {
        addToast('Verification PIN is required.', 'error');
        return;
      }
      if (verificationPin.trim() !== '0808') {
        addToast('Invalid Verification PIN. Please enter the correct PIN to proceed.', 'error');
        return;
      }
    }

    // Email check
    if (!email.includes('@cdd.edu.ph') && !email.includes('@udd.edu.ph') && !email.includes('@gmail.com') && !email.includes('@email.com')) {
      addToast('Please use your official email (@cdd.edu.ph or @udd.edu.ph).', 'error');
      return;
    }

    if (password.length < 6) {
      addToast('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_number: studentNumber,
          full_name: fullName,
          email: email,
          password: password,
          role: role,
          verification_pin: verificationPin,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      addToast(data.message || 'Account registered successfully! Please log in.', 'success');
      onRegisterSuccess();
    } catch (err: any) {
      addToast(err.message || 'Failed to connect to the server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 px-4 py-8 transition-colors duration-200">
      <div className="absolute inset-0 bg-[radial-gradient(#1e5aa8_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.05] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden"
        id="register-card"
      >
        {/* Registration Header Banner */}
        <div className="bg-[#0B2E59] px-6 py-6 text-center text-white relative">
          <button
            onClick={onNavigateToLogin}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-[#DCEEFF] p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            id="btn-back-to-login"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm mb-2">
            <GraduationCap className="w-7 h-7 text-[#DCEEFF]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">UdD Library Sign Up</h2>
          <p className="text-xs text-[#DCEEFF] mt-0.5 opacity-90">
            Create {role === 'student' ? 'a Student' : 'a Librarian'} Desk Account
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleRegister} className="p-8 space-y-4">
          <div className="text-center md:text-left mb-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize">
              {role === 'admin' ? 'Librarian' : 'Student'} Registration
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Please fill out all the fields below accurately</p>
          </div>

          {/* Account Type Selection Tabs */}
          <div className="bg-gray-100 dark:bg-slate-800/80 p-1 rounded-xl flex gap-1 mb-2">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                role === 'student'
                  ? 'bg-[#0B2E59] text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                role === 'admin'
                  ? 'bg-[#0B2E59] text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Librarian
            </button>
          </div>

          <div className="space-y-3">
            {/* ID Number Input */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 animate-fadeIn" htmlFor="regStudentNumber">
                  <ShieldCheck className="w-3.5 h-3.5 text-gray-400" />
                  {role === 'student' ? 'UdD Student ID' : 'UdD Librarian ID'}
                </label>
                <button
                  type="button"
                  onClick={handleGenerateClick}
                  className="text-xs font-bold text-[#1E5AA8] dark:text-blue-400 hover:underline flex items-center gap-1 focus:outline-none"
                >
                  <Sparkles className="w-3 h-3 text-[#1E5AA8] dark:text-blue-400 animate-pulse" />
                  Generate Random
                </button>
              </div>
              <div className="relative">
                <input
                  id="regStudentNumber"
                  type="text"
                  placeholder={
                    role === 'student' 
                      ? 'Format: XX-XXXX-XXX (e.g. 23-0214-418)' 
                      : 'Format: LIB-XXXX-XXX'
                  }
                  value={studentNumber}
                  onChange={handleStudentNumberChange}
                  className="w-full pl-3.5 pr-10 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white placeholder-gray-400 transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={handleGenerateClick}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1E5AA8] transition-colors"
                  title="Generate Random ID"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Librarian Verification PIN */}
            {role === 'admin' && (
              <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 p-3 rounded-xl space-y-1.5 animate-fadeIn">
                <label className="block text-xs font-extrabold text-amber-800 dark:text-amber-400 flex items-center gap-1" htmlFor="verificationPin">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  Librarian Verification PIN *
                </label>
                <input
                  id="verificationPin"
                  type="text"
                  maxLength={4}
                  placeholder="Enter 4-digit PIN"
                  value={verificationPin}
                  onChange={(e) => setVerificationPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-900/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm text-gray-900 dark:text-white placeholder-amber-300 font-mono tracking-widest text-center text-lg font-bold"
                />
                <p className="text-[10px] text-amber-600/95 dark:text-amber-400/90 leading-relaxed font-bold">
                  ⚠️ REQUIRED: Enter the official 4-digit PIN <code className="font-mono bg-amber-100 dark:bg-amber-950/40 px-1 py-0.5 rounded">0808</code> to verify librarian clearance.
                </p>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1" htmlFor="regFullName">
                <UserIcon className="w-3.5 h-3.5 text-gray-400" />
                Full Name
              </label>
              <input
                id="regFullName"
                type="text"
                placeholder="e.g. Juan dela Cruz"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1" htmlFor="regEmail">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                University Email Address
              </label>
              <input
                id="regEmail"
                type="email"
                placeholder="e.g. user@cdd.edu.ph or user@udd.edu.ph"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1" htmlFor="regPassword">
                <Key className="w-3.5 h-3.5 text-gray-400" />
                Password
              </label>
              <input
                id="regPassword"
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
              />
              {password && (
                <div className="mt-1.5 space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-gray-400">Password Security:</span>
                    <span className={`font-semibold ${strength.color}`}>{strength.text}</span>
                  </div>
                  <div className="h-1 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.barColor} ${strength.width} transition-all duration-300`} />
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1" htmlFor="regConfirmPassword">
                <Key className="w-3.5 h-3.5 text-gray-400" />
                Confirm Password
              </label>
              <input
                id="regConfirmPassword"
                type="password"
                placeholder="Retype password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E5AA8] text-sm text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0B2E59] hover:bg-[#1E5AA8] text-white py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed mt-4 text-sm"
            id="btn-register-submit"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Register Account
              </>
            )}
          </button>

          <div className="text-center pt-1">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="font-bold text-[#1E5AA8] hover:underline"
                id="btn-go-to-login"
              >
                Sign In Instead
              </button>
            </p>
          </div>
        </form>

        <div className="bg-gray-50 dark:bg-slate-900/60 border-t border-gray-100 dark:border-slate-800/60 px-8 py-3 text-center">
          <p className="text-[10px] font-mono text-gray-400">
            CPENG-SD2 • COMP-ENG-STUDENTS • UdD 2026
          </p>
        </div>
      </motion.div>
    </div>
  );
}
