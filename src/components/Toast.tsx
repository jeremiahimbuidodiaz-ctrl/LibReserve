import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { ToastMessage } from '../types';

interface ToastProps {
  key?: React.Key;
  message: ToastMessage;
  onClose: (id: string) => void;
}

export default function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(message.id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-sky-500" />,
  };

  const bgColors = {
    success: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30 text-emerald-800 dark:text-emerald-300',
    error: 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/30 text-rose-800 dark:text-rose-300',
    info: 'bg-sky-50 dark:bg-sky-950/20 border-sky-200 dark:border-sky-800/30 text-sky-800 dark:text-sky-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`flex items-center gap-3 p-4 border rounded-xl shadow-lg max-w-sm ${bgColors[message.type]}`}
      id={`toast-${message.id}`}
    >
      <div className="flex-shrink-0">{icons[message.type]}</div>
      <p className="text-sm font-medium pr-2">{message.text}</p>
      <button
        onClick={() => onClose(message.id)}
        className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        id={`toast-close-${message.id}`}
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
