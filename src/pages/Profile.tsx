import React from 'react';
import { User as UserIcon, GraduationCap, Mail, ShieldCheck, CalendarRange, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface ProfileProps {
  user: User;
}

export default function Profile({ user }: ProfileProps) {
  return (
    <div className="space-y-6" id="profile-view">
      {/* Page Title */}
      <div className="pb-4 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <UserIcon className="w-6 h-6 text-[#1E5AA8]" />
          {user.role === 'admin' ? 'Librarian Profile' : user.role === 'faculty' ? 'Faculty Profile' : 'Student Profile'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {user.role === 'admin' 
            ? 'Review your Chief Librarian administration credentials.' 
            : user.role === 'faculty' 
            ? 'Review your official faculty card details and library access permissions.'
            : 'Review your university student card details and library access permissions.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card left */}
        <div className="md:col-span-1 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-6 text-center shadow-sm">
          <div className="w-24 h-24 rounded-full bg-[#DCEEFF] dark:bg-blue-950/40 text-[#0B2E59] dark:text-blue-300 flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-900/30">
            <GraduationCap className="w-12 h-12" />
          </div>
          <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase leading-tight">{user.full_name}</h3>
          <p className="text-xs font-mono font-bold text-[#1E5AA8] dark:text-blue-400 mt-1">{user.student_number}</p>
          <span className="inline-block bg-[#DCEEFF] dark:bg-blue-950/50 text-[#0B2E59] dark:text-blue-300 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase border border-blue-200 dark:border-blue-900/40 mt-3 tracking-wider">
            {user.role === 'admin' ? 'Chief Librarian' : user.role === 'faculty' ? 'UdD Faculty Member' : 'UdD Student'}
          </span>
        </div>

        {/* Profile Details right */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white pb-2 border-b border-gray-50 dark:border-slate-800/60">
              {user.role === 'admin' ? 'Librarian Desk Card' : user.role === 'faculty' ? 'Academic Faculty Card' : 'Academic Registration Card'}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                  <UserIcon className="w-3.5 h-3.5" /> Full Name
                </label>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{user.full_name}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> {user.role === 'admin' ? 'Librarian ID' : user.role === 'faculty' ? 'Faculty Employee ID' : 'Student Card ID'}
                </label>
                <p className="text-sm font-mono font-bold text-[#1E5AA8] dark:text-blue-400">{user.student_number}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Registered Email
                </label>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{user.email}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Department Branch
                </label>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  {user.role === 'admin' ? 'UdD Library Administration' : user.role === 'faculty' ? 'UdD Academic Faculty' : 'School of Engineering'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#DCEEFF] dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6">
            <h4 className="text-sm font-bold text-[#0B2E59] dark:text-blue-300 flex items-center gap-1.5">
              <CalendarRange className="w-4 h-4" /> Academic Year Information
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
              This card is registered and validated for the <strong>First Semester of Academic Year 2026-2027</strong> at Universidad de Dagupan. 
              Always ensure to carry your physical UdD Student Card when entering the library and checking out reserved books at the circulation desks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
