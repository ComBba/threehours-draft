import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Send, MapPin, CheckSquare, Coins, ArrowRight, Star, Heart, Check, Trash } from 'lucide-react';
import { Job, ChatMessage, WorkerProfile, EmployerProfile } from '../types';

interface ActiveChatViewProps {
  activeJob: Job;
  workerProfile: WorkerProfile;
  employerProfile: EmployerProfile;
  messages: ChatMessage[];
  onSendMessage: (text: string, type?: ChatMessage['type'], metadata?: ChatMessage['metadata']) => void;
  onClearMessages: () => void;
  onSettleJob: () => void;
  userRole: 'worker' | 'employer';
}

export default function ActiveChatView({
  activeJob,
  workerProfile,
  employerProfile,
  messages,
  onSendMessage,
  onClearMessages,
  onSettleJob,
  userRole
}: ActiveChatViewProps) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim(), 'text');
    setInputText('');
  };

  // Actions
  const sendLocation = () => {
    onSendMessage(
      `📍 현재 위치 공유: ${activeJob.locationName.split('(')[0].trim()} 부근`,
      'location',
      { locationName: activeJob.locationName.split('(')[0].trim(), latitude: activeJob.latitude, longitude: jobLocationOffset() }
    );
  };

  const checkIn = () => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    onSendMessage(
      `⏰ 출근 인증 마커: 현 시각 [${timeStr}] 정상 원탭 출근 확인되었습니다.`,
      'checkin',
      { checkInTime: timeStr }
    );
  };

  const requestSettlement = () => {
    onSendMessage(
      `✨ 퇴근 및 급여 정산 승인 요청: ${activeJob.estimatedHours}시간 근무를 성실하게 마무리하였습니다.`,
      'settlement',
      { amount: activeJob.totalWage }
    );
  };

  const jobLocationOffset = () => {
    return activeJob.longitude;
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col h-[520px] overflow-hidden">
      
      {/* Mini Job Info header line */}
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={activeJob.imageUrl}
            alt={activeJob.title}
            className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="text-left min-w-0">
            <h4 className="font-extrabold text-xs text-orange-400 truncate tracking-tight">{activeJob.title}</h4>
            <div className="text-[10px] text-gray-300 truncate">
              {activeJob.employerName} • 시급 {activeJob.hourlyWage.toLocaleString()}원
            </div>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-[9px] font-black bg-orange-600 px-2 py-0.5 rounded-full text-white">
            실시간 연동중
          </span>
          <button
            onClick={onClearMessages}
            title="대화 초기화"
            className="text-gray-400 hover:text-white p-1"
          >
            <Trash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3 scrollbar-none">
        
        {/* Verification banner spacer */}
        <div className="bg-orange-50/70 border border-orange-100/50 p-2.5 rounded-xl text-[11px] text-orange-950 text-center leading-normal">
          🔒 <strong>3hours 스마트 채용 안전보증계좌</strong> 작동 중.<br/>
          근무 시작 전 안전하게 보장 급여가 본 전산망에 안심 에스크로 예치되었습니다.
        </div>

        {messages.map((m) => {
          const isMe = userRole === 'worker' ? m.sender === 'worker' : m.sender === 'employer';
          
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              {/* Sender Name label */}
              <span className="text-[9px] text-gray-400 font-bold mb-0.5 px-1 uppercase tracking-wider">
                {m.sender === 'worker' ? '이 크루(대원)' : '사장님(점주)'}
              </span>

              {/* Message Bubble styling */}
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-xs leading-normal font-medium shadow-sm ${
                  m.type === 'checkin'
                    ? 'bg-blue-600 text-white font-bold border border-blue-700'
                    : m.type === 'location'
                    ? 'bg-emerald-600 text-white font-bold border border-emerald-700'
                    : m.type === 'settlement'
                    ? 'bg-[#ea580c] text-white font-black border border-orange-700'
                    : isMe
                    ? 'bg-gray-900 text-white rounded-tr-none'
                    : 'bg-white text-gray-800 border border-gray-150 rounded-tl-none'
                }`}
              >
                {/* Special rendering for Settlement approval button inside boss view */}
                {m.type === 'settlement' && userRole === 'employer' && activeJob.status !== 'completed' ? (
                  <div className="space-y-2">
                    <p>{m.text}</p>
                    <div className="bg-black/20 p-2 rounded-lg border border-white/10 text-center">
                      <p className="text-[10px] text-orange-200">이지훈 크루의 정산 신청액</p>
                      <strong className="text-sm font-black tracking-tight block">
                        {m.metadata?.amount?.toLocaleString()}원 즉시 송금
                      </strong>
                    </div>
                    <button
                      onClick={onSettleJob}
                      className="w-full bg-white hover:bg-gray-100 text-slate-900 font-extrabold py-1.5 px-3 rounded-lg text-[11px] transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Coins className="w-3.5 h-3.5 text-orange-600 fill-current" />
                      송장 승인 및 즉시 이체하기
                    </button>
                  </div>
                ) : (
                  <p className="whitespace-pre-line">{m.text}</p>
                )}

                {/* Amount tag */}
                {m.type === 'settlement' && activeJob.status === 'completed' && (
                  <div className="mt-1.5 pt-1.5 border-t border-white/25 text-[10px] text-orange-200 flex justify-between items-center font-bold">
                    <span>이체 성공 완료</span>
                    <span>✓ 계좌 실시간 즉석 타결</span>
                  </div>
                )}
              </div>

              {/* Timestamp text */}
              <span className="text-[9px] text-gray-400 mt-1 px-1">
                {m.timestamp}
              </span>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Interactive Micro Action Shortcut Bar for Workers */}
      <AnimatePresence>
        {userRole === 'worker' && activeJob.status !== 'completed' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-3 py-2 bg-white border-t border-gray-150 grid grid-cols-3 gap-1.5 z-10"
          >
            <button
              onClick={sendLocation}
              className="px-1 py-1.5 bg-gray-50 hover:bg-emerald-50 text-emerald-800 border border-gray-200 hover:border-emerald-250 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
            >
              <MapPin className="w-4 h-4 text-emerald-600" />
              즉시 위치 공유
            </button>

            <button
              onClick={checkIn}
              className="px-1 py-1.5 bg-gray-50 hover:bg-blue-50 text-blue-800 border border-gray-200 hover:border-blue-250 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
            >
              <CheckSquare className="w-4 h-4 text-blue-600" />
              출근 디지털 QR
            </button>

            <button
              onClick={requestSettlement}
              className="px-1 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-900 border border-orange-200 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
            >
              <Coins className="w-4 h-4 text-[#ea580c] fill-current animate-pulse" />
              급여 즉시 정산
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message input bar */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-white border-t border-gray-150 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            userRole === 'worker'
              ? "사장님과 대화를 나눠보세요..."
              : "크루에게 메시지를 작성하세요..."
          }
          className="flex-1 bg-gray-50 border border-gray-200 text-xs px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-550 text-gray-800 font-medium"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="bg-gray-900 hover:bg-orange-600 text-white p-2 rounded-xl transition-colors shrink-0 disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5 fill-current" />
        </button>
      </form>
    </div>
  );
}
