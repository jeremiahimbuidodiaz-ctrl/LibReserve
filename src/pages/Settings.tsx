import React, { useState } from 'react';
import { Settings as SettingsIcon, Sun, Moon, Info, GraduationCap, ShieldAlert, Trash2, AlertTriangle } from 'lucide-react';

interface SettingsProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  onAccountDeleted: () => void;
}

export default function Settings({ darkMode, onToggleDarkMode, addToast, onAccountDeleted }: SettingsProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleToggleTheme = () => {
    onToggleDarkMode();
    addToast(`Switched to ${!darkMode ? 'Dark Mode' : 'Light Mode'}`, 'success');
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      addToast('Please type "DELETE" exactly to confirm.', 'error');
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch('/api/auth/delete-account', {
        method: 'DELETE',
      });

      if (response.ok) {
        addToast('Your account was successfully deleted. Sorry to see you go!', 'success');
        setIsConfirmOpen(false);
        setDeleteConfirmText('');
        onAccountDeleted();
      } else {
        const errData = await response.json();
        addToast(errData.error || 'Failed to delete account.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred. Please check your connection and try again.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6" id="settings-view">
      {/* Page Title */}
      <div className="pb-4 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-[#1E5AA8]" />
          System Settings
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Customize system preferences, toggle visual modes, and view portal specifications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Toggle Theme Panel */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white pb-2 border-b border-gray-50 dark:border-slate-800/60">
            Interface Preferences
          </h4>

          <div className="flex items-center justify-between p-4 bg-[#F5F7FA] dark:bg-slate-800/40 rounded-xl border border-gray-100 dark:border-slate-800/50">
            <div className="space-y-0.5">
              <h5 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wide">Dynamic Visual Theme</h5>
              <p className="text-[11px] text-gray-400">Toggle between Light mode and Dark mode layouts.</p>
            </div>
            <button
              onClick={handleToggleTheme}
              className="p-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[#1E5AA8] hover:text-[#0B2E59] rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2 text-xs font-bold"
              id="btn-toggle-theme"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Academic Project Credits Panel */}
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-50 dark:border-slate-800/60">
              <Info className="w-5 h-5 text-[#1E5AA8]" />
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">Project Information</h4>
            </div>

            <div className="space-y-3 text-xs text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#1E5AA8] flex-shrink-0" />
                <p>
                  <strong>Course:</strong> Software Development 2 (SD2)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SettingsIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <p>
                  <strong>Degree:</strong> School of Engineering
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <p>
                  <strong>Institution:</strong> Universidad de Dagupan
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-50 dark:border-slate-800/60 text-center">
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
              CPENG-SD2 • TERM PROJECT • 2026
            </p>
          </div>
        </div>

        {/* Danger Zone / Account Deletion Panel */}
        <div className="md:col-span-3 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-rose-100 dark:border-rose-900/20">
            <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h4 className="text-sm font-extrabold text-rose-800 dark:text-rose-400 uppercase tracking-wide">
              Danger Zone
            </h4>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900/50 rounded-xl border border-rose-200/60 dark:border-rose-900/30">
            <div className="space-y-1">
              <h5 className="text-xs font-extrabold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                Permanently Delete Account
              </h5>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl">
                Deletes your user profile, active reservations, and borrow history. This action is irreversible and will fully erase your identity from the database.
              </p>
            </div>
            <button
              onClick={() => setIsConfirmOpen(true)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-center"
              id="btn-trigger-delete-account"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden p-6 space-y-6">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-3 bg-rose-100 dark:bg-rose-950/40 rounded-2xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white leading-tight">Delete your Account?</h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono mt-1">Irreversible Action</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Are you absolutely sure you want to delete your library portal account? 
              This will permanently remove your ID profile, clear all active reservations, and erase your historical logs.
            </p>

            <div className="space-y-2 bg-rose-50/50 dark:bg-rose-950/10 p-3.5 border border-rose-100 dark:border-rose-900/20 rounded-xl">
              <p className="text-[11px] font-extrabold text-rose-800 dark:text-rose-400 uppercase tracking-wide">
                Type <span className="text-rose-600 font-black">DELETE</span> to confirm:
              </p>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm text-gray-900 dark:text-white font-black tracking-widest text-center"
              />
            </div>

            <div className="flex items-center gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsConfirmOpen(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer text-white shadow-sm transition-all ${
                  deleteConfirmText === 'DELETE' && !isDeleting
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-rose-400 dark:bg-rose-950/40 opacity-50 cursor-not-allowed'
                }`}
              >
                {isDeleting ? 'Deleting...' : 'Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
