import React from 'react';
import { motion } from 'motion/react';
import { User, ShieldCheck, Sparkles, Star, Landmark } from 'lucide-react';
import { WorkerProfile, EmployerProfile } from '../types';

interface RoleSwitcherProps {
  currentRole: 'worker' | 'employer';
  onChangeRole: (role: 'worker' | 'employer') => void;
  workerProfile: WorkerProfile;
  employerProfile: EmployerProfile;
}

export default function RoleSwitcher({
  currentRole,
  onChangeRole,
  workerProfile,
  employerProfile
}: RoleSwitcherProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Brand Logo with Orange minimalist flair */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-md shadow-orange-600/10">
              <span className="text-white text-base font-black tracking-tighter">3H</span>
            </div>
            {/* Pulsing micro-dot */}
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white animate-ping" />
          </div>

          <div>
            <h1 className="text-base font-black tracking-tight text-gray-950 flex items-center gap-1">
              3hours.kr
              <span className="text-[9px] bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wide">
                즉시 매칭
              </span>
            </h1>
            <p className="text-[10px] text-gray-400 font-medium">1~3시간 초단기 신뢰 매칭 네트워크</p>
          </div>
        </div>

        {/* Active Role profile summary */}
        <div className="flex items-center gap-5 w-full sm:w-auto justify-end">
          
          <div className="flex items-center gap-2.5 pl-5">
            <div className="text-right">
              <div className="text-xs font-extrabold text-gray-900">
                {currentRole === 'worker' ? `${workerProfile.name} 대원` : `${employerProfile.name} 대표`}
              </div>
              <div className="flex items-center gap-1 justify-end mt-0.5">
                <span className="text-[9px] text-orange-600 font-black bg-orange-50 px-1 rounded flex items-center gap-0.5">
                  ★ {currentRole === 'worker' ? workerProfile.rating : employerProfile.rating}
                </span>
                <span className="text-[9px] text-gray-400 font-bold">
                  {currentRole === 'worker' ? `출석 ${workerProfile.attendanceRate}%` : `신용 ${employerProfile.paymentReliability}%`}
                </span>
              </div>
            </div>

            <img
              src={currentRole === 'worker' ? workerProfile.avatar : 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'}
              alt="Avatar Profile"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100"
              referrerPolicy="no-referrer"
            />
          </div>

        </div>

      </div>
    </header>
  );
}
