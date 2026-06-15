import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal, MapPin, Check, 
  ShieldCheck, HeartOff, Sparkles, ArrowLeft, ChevronLeft, ChevronRight,
  Smile, Award, Hourglass, ThumbsUp
} from 'lucide-react';
import { Job } from '../types';
import { CATEGORY_LABELS } from '../data';

interface InstagramFeedProps {
  jobs: Job[];
  selectedJobId: string | null;
  onSelectJobId: (jobId: string | null) => void;
  onApplyJob: (jobId: string) => void;
  onClearFilter: () => void;
  workerLikes: Record<string, boolean>;
  onToggleLike: (jobId: string) => void;
}

export default function InstagramFeed({
  jobs,
  selectedJobId,
  onSelectJobId,
  onApplyJob,
  onClearFilter,
  workerLikes,
  onToggleLike
}: InstagramFeedProps) {
  const [localComments, setLocalComments] = useState<Record<string, { user: string; text: string }[]>>({
    'job-1': [
      { user: 'gildong_cafe', text: '여기 시급 진짜 바로 입금해 줍니다! 강추요!' },
      { user: 'hyeseong_99', text: '점장님 너무 유쾌하시고 마감 정리도 금방 끝나요 ㅎㅎ' }
    ],
    'job-2': [
      { user: 'suji_wang', text: '물건 박스 많지 않아서 한 시간 꿀알바였습니다' }
    ]
  });
  const [newCommentText, setNewCommentText] = useState('');
  const [showHeartPopup, setShowHeartPopup] = useState(false);

  // Active index management for single post view cycling
  const activeIndex = jobs.findIndex(j => j.id === selectedJobId);
  const currentJob = activeIndex !== -1 ? jobs[activeIndex] : (jobs[0] || null);

  if (!currentJob) {
    return (
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-10 text-center text-slate-500">
        <HeartOff className="w-8 h-8 text-slate-400 mx-auto mb-2 animate-bounce" />
        <div className="font-bold text-slate-705">등록된 일자리가 존재하지 않습니다.</div>
        <button
          onClick={onClearFilter}
          className="text-xs text-orange-600 border border-orange-100 bg-white hover:bg-orange-50 font-bold px-3 py-1.5 rounded-lg mt-3"
        >
          시간표로 돌아가기
        </button>
      </div>
    );
  }

  const categoryDetail = CATEGORY_LABELS[currentJob.category] || CATEGORY_LABELS.others;
  const isLiked = !!workerLikes[currentJob.id];
  const isApplied = currentJob.status === 'applied' || currentJob.status === 'accepted' || currentJob.status === 'working' || currentJob.status === 'completed';

  const handleNextPost = () => {
    if (jobs.length > 0) {
      const nextIdx = (activeIndex + 1) % jobs.length;
      onSelectJobId(jobs[nextIdx].id);
    }
  };

  const handlePrevPost = () => {
    if (jobs.length > 0) {
      const prevIdx = (activeIndex - 1 + jobs.length) % jobs.length;
      onSelectJobId(jobs[prevIdx].id);
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      onToggleLike(currentJob.id);
    }
    setShowHeartPopup(true);
    setTimeout(() => setShowHeartPopup(false), 800);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const commentList = localComments[currentJob.id] || [];
    setLocalComments({
      ...localComments,
      [currentJob.id]: [
        ...commentList,
        { user: 'worker_jihoon', text: newCommentText }
      ]
    });
    setNewCommentText('');
  };

  const commentsForCurrent = localComments[currentJob.id] || [];

  return (
    <div className="max-w-md mx-auto bg-gray-50 rounded-3xl border border-gray-200/80 shadow-xl overflow-hidden relative flex flex-col h-[780px]">
      
      {/* Top Header Navigation Bar styled as App bar */}
      <div className="bg-white border-b border-gray-150 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <button
          onClick={onClearFilter}
          className="flex items-center gap-1 text-xs font-black text-gray-700 hover:text-orange-600 transition-colors bg-gray-100 hover:bg-orange-50 px-2.5 py-1.5 rounded-xl border border-gray-200"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-orange-600" />
          <span>시간표 선택</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="font-serif italic font-black text-emerald-950 text-lg tracking-tight select-none">
            Instagram Feed
          </span>
          <span className="text-[9px] text-orange-600 font-extrabold tracking-widest uppercase">
            1초 즉시 매칭 직구
          </span>
        </div>

        {/* Swipe indicators index */}
        <div className="text-[10px] bg-slate-900 text-white font-mono font-black py-1 px-2 rounded-full border border-slate-800">
          {activeIndex + 1} / {jobs.length}
        </div>
      </div>

      {/* Main post scroll container */}
      <div className="flex-1 overflow-y-auto scrollbar-none pb-20">
        
        {/* Post Container */}
        <div className="bg-white">
          
          {/* Post Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src={currentJob.employerAvatar}
                  alt={currentJob.employerName}
                  className="w-10 h-10 rounded-full object-cover border border-gray-150 ring-2 ring-orange-100"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full border border-gray-200 shadow-xs">
                  <span className="text-[10px] leading-none block">
                    {currentJob.category === 'cafe' ? '☕' : currentJob.category === 'restaurant' ? '🥩' : currentJob.category === 'convenience' ? '🏪' : '✨'}
                  </span>
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-xs text-gray-900 leading-tight">
                    {currentJob.employerName}
                  </span>
                  <span className="text-[9px] text-[#ea580c] bg-orange-50 font-black px-1.5 py-0.2 rounded">
                    ★ {currentJob.employerRating}
                  </span>
                  <ShieldCheck className="w-3.5 h-3.5 text-green-600 fill-current" />
                </div>
                <div className="text-[10px] text-gray-400 font-bold flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-orange-500" />
                  <span>{currentJob.locationName.split('(')[0].trim()}</span>
                  <span>•</span>
                  <span className="text-orange-600 font-black">도보 {currentJob.distanceMinutes}분 ({currentJob.distanceMinutes * 80}m)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[9px] text-gray-400 font-black bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded">
                누적매칭 {currentJob.employerCompletedCount}회
              </span>
              <button className="text-gray-400 hover:text-gray-600">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Post Image with Double Tap action */}
          <div 
            className="relative w-full aspect-square bg-gray-900 overflow-hidden cursor-pointer select-none group"
            onDoubleClick={handleDoubleTap}
          >
            <img
              src={currentJob.imageUrl}
              alt={currentJob.title}
              className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500"
              referrerPolicy="no-referrer"
            />

            {/* Giant central heart popup on double-tap */}
            <AnimatePresence>
              {showHeartPopup && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: 1, scale: 1.2 }}
                  exit={{ opacity: 0, scale: 1.5 }}
                  transition={{ type: 'spring', damping: 15 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                >
                  <Heart className="w-20 h-20 text-red-500 fill-current drop-shadow-lg" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Float tags */}
            <div className="absolute top-3 left-3 bg-black/75 text-white text-[9px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md border border-white/10 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              즉시 매칭 • {currentJob.startTime}
            </div>

            <div className="absolute top-3 right-3 bg-orange-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg border border-orange-500">
              {currentJob.estimatedHours}시간 집중 단기
            </div>

            {/* Double Tap Instruction Overlay */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/40 text-white text-[9px] px-2.5 py-1 rounded-full backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Double-tap to like ❤
            </div>

            {/* Rich Wage Banner Footer Overlay (Instagram Style) */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 text-white flex justify-between items-end">
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-300 block">초단기 보증 시급 (Hourly)</span>
                <strong className="text-base font-black text-orange-400 font-sans">
                  {currentJob.hourlyWage.toLocaleString()}원
                </strong>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase font-bold text-gray-300 block">총 지급 보장액 (Guaranteed)</span>
                <strong className="text-xl font-black text-white font-sans">
                  {currentJob.totalWage.toLocaleString()}원
                </strong>
              </div>
            </div>
          </div>

          {/* Social Interaction Bar */}
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onToggleLike(currentJob.id)}
                className="transition-transform active:scale-125 focus:outline-none"
              >
                <Heart
                  className={`w-6 h-6 transition-colors ${
                    isLiked ? 'text-red-500 fill-current' : 'text-gray-800 hover:text-red-500'
                  }`}
                />
              </button>
              
              <button className="text-gray-800 hover:text-gray-650">
                <MessageCircle className="w-6 h-6" />
              </button>

              <button 
                onClick={() => {
                  alert('📤 공유 링크가 생성되었습니다. 역삼동 단기 대원 단톡방에 배포하세요!');
                }}
                className="text-gray-800 hover:text-gray-650"
              >
                <Send className="w-5.5 h-5.5" />
              </button>
            </div>

            <button 
              onClick={() => {
                alert('🔖 북마크에 추가되었습니다. 즐겨찾는 사장님으로 자동 동기화됩니다.');
              }}
              className="text-gray-800 hover:text-gray-905"
            >
              <Bookmark className="w-6 h-6" />
            </button>
          </div>

          {/* Like Counts Details Info */}
          <div className="px-4 pb-1">
            <p className="text-xs font-black text-gray-900 flex items-center gap-1">
              <Smile className="w-3.5 h-3.5 text-orange-500" />
              <span>crew_mado_925 및 {isLiked ? '43명' : '42명'}이 이 일자리 찜하기를 선택함</span>
            </p>
          </div>

          {/* Post Title & Description captions */}
          <div className="px-4 pb-3 space-y-2">
            <div>
              <h4 className="font-exrabold text-sm text-gray-950 mt-1 flex items-center gap-1.5 flex-wrap">
                <span className="bg-orange-600 text-white text-[10px] px-2 py-0.5 rounded font-black">
                  {categoryDetail.label}
                </span>
                <span>{currentJob.title}</span>
              </h4>
              
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                <span className="font-extrabold text-slate-900 mr-2">@{currentJob.employerName}</span>
                {currentJob.description}
              </p>

              {/* Hashtags */}
              <div className="flex flex-wrap gap-1 mt-2.5 text-[#ea580c] text-[10px] font-black">
                <span>#3hours</span>
                <span>#{categoryDetail.label}</span>
                <span>#초단기직구</span>
                <span>#역삼동일자리</span>
                <span>#1초정산인프라</span>
              </div>
            </div>

            {/* Requirements specific bullet cards */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 mt-2">
              <div className="flex items-center gap-1 rounded mb-2">
                <Award className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  대원 매칭 및 근무 우대조건 (Requirements)
                </span>
              </div>
              <div className="space-y-1.5">
                {currentJob.requirements.map((req, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 font-semibold">
                    <span className="w-4 h-4 bg-orange-100 text-orange-700 text-[9px] font-black rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{req}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Interactive Comments Area */}
            <div className="border-t border-gray-100 pt-3 mt-2">
              <span className="text-[10px] font-black text-slate-400 block mb-1">
                댓글 피드 정보 ({commentsForCurrent.length}개)
              </span>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {commentsForCurrent.map((comm, idx) => (
                  <div key={idx} className="text-xs flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-100/50">
                    <span className="font-extrabold text-gray-900 shrink-0">@{comm.user}</span>
                    <span className="text-gray-600">{comm.text}</span>
                  </div>
                ))}
              </div>

              {/* Add comment input */}
              <form onSubmit={handleAddComment} className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="댓글이나 문의를 입력하세요..."
                  className="flex-1 px-3 py-1.5 bg-gray-50 text-xs border border-gray-150 rounded-lg focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-gray-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  게시
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>

      {/* Floating Side Arrow buttons inside feed to change posts easily */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={handlePrevPost}
          className="w-10 h-10 bg-slate-900/80 hover:bg-slate-950 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          title="이전 초단기 공고"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={handleNextPost}
          className="w-10 h-10 bg-slate-900/80 hover:bg-slate-950 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          title="다음 초단기 공고"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Persistent Bottom High-Impact One-Tap Apply CTA */}
      <div className="absolute bottom-0 inset-x-0 bg-white/95 border-t border-gray-200 p-3 flex items-center justify-between z-30 backdrop-blur-md">
        {isApplied ? (
          <div className="flex gap-2 w-full">
            <div className="flex-1 bg-green-50 text-green-700 font-black rounded-2xl py-3 border border-green-200 text-xs text-center flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4 text-green-700 fill-current" /> 즉시지원완료 (승인 대기)
            </div>
            
            <button
              onClick={() => {
                // Return to parent's layout and visit chat tab
                onSelectJobId(null);
                alert('1초 안전 채팅방으로 바로 이동합니다. 사장님과 대화를 나눠보세요!');
                // We will navigate via event or callback
              }}
              className="bg-gray-950 text-white font-extrabold px-4 rounded-2xl text-xs flex items-center justify-center gap-1 hover:bg-orange-600 transition-colors"
            >
              채팅하기
            </button>
          </div>
        ) : (
          <button
            onClick={() => onApplyJob(currentJob.id)}
            className="w-full bg-gray-950 hover:bg-orange-600 text-white font-black py-3.5 rounded-2xl text-xs tracking-wider transition-all shadow-lg hover:scale-[1.01] active:translate-y-0.5 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            1초 즉시 매칭 지원하기 (One Tap Apply)
          </button>
        )}
      </div>

    </div>
  );
}
