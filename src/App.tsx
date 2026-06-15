import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles, Coffee, Store, Package, Bed, GraduationCap,
  Heart, MapPin, Calendar, Clock, DollarSign, Send, Check, ShieldCheck,
  UserCheck, AlertCircle, RefreshCw, Star, MessageSquare, Plus, FileText,
  User, CheckCircle2, Map, Grid, Landmark, Briefcase, HelpCircle, ArrowRight
} from 'lucide-react';
import RoleSwitcher from './components/RoleSwitcher';
import MapView from './components/MapView';
import FeedView from './components/FeedView';
import CircularTimetable from './components/CircularTimetable';
import InstagramFeed from './components/InstagramFeed';
import { Job, JobCategory, ChatMessage, WorkerProfile, EmployerProfile } from './types';
import { INITIAL_JOBS, INITIAL_WORKER, INITIAL_EMPLOYER, CATEGORY_LABELS } from './data';

export default function App() {
  // --- Main Roles & Tabs state ---
  const [currentRole, setCurrentRole] = useState<'worker' | 'employer'>('worker');
  const [activeTab, setActiveTab] = useState<'explore' | 'my-jobs' | 'chat' | 'verify'>('explore');
  const [exploreMode, setExploreMode] = useState<'feed' | 'map'>('feed');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // --- Core Domain Store ---
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [workerProfile, setWorkerProfile] = useState<WorkerProfile>(INITIAL_WORKER);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile>(INITIAL_EMPLOYER);
  
  // --- Selection details Modal ---
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedTimetableJobId, setSelectedTimetableJobId] = useState<string | null>(null);
  const [workerLikes, setWorkerLikes] = useState<Record<string, boolean>>({
    'job-1': true
  });

  // --- Real-time Interactive Chat System state ---
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    'job-1': [
      { id: 'm1', sender: 'employer', text: '안녕하세요 이지훈 대원님! 오늘 저희 모퉁이 카페 14시 오실 때 보건증 지참 부탁드립니다.', timestamp: '오전 11:30', type: 'text' },
      { id: 'm2', sender: 'worker', text: '네 점장님! 보건증 챙겨서 시간 맞춰 도착하겠습니다.', timestamp: '오전 11:32', type: 'text' }
    ]
  });
  const [activeChatJobId, setActiveChatJobId] = useState<string>('job-1');
  const [inputText, setInputText] = useState('');

  // --- AI Job Generator state ---
  const [aiPrompt, setAiPrompt] = useState('오늘 역삼 고기집 홀 서빙 및 불판 마감 정리 2시간');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedJobPreview, setGeneratedJobPreview] = useState<Partial<Job> | null>(null);
  
  // --- Employer manual inputs for creation ---
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<JobCategory>('restaurant');
  const [customWage, setCustomWage] = useState(13000);
  const [customHours, setCustomHours] = useState(3);
  const [customStartTime, setCustomStartTime] = useState('오늘 저녁 18:00');
  const [customLocation, setCustomLocation] = useState('돈우가 고기집 (역삼역 도보 5분)');
  const [customDescription, setCustomDescription] = useState('');

  // --- Two-way Review System State ---
  const [showReviewModal, setShowReviewModal] = useState<Job | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // --- Auto reply chat logic to simulate true intelligence ---
  const triggerBossReply = (jobId: string, type: 'location' | 'checkin' | 'settlement' | 'general') => {
    const job = jobs.find(j => j.id === jobId) || INITIAL_JOBS[0];
    let replyText = '';
    let delay = 1200;

    if (type === 'location') {
      replyText = `📍 ${job.employerName}: 대원님의 실시간 위치를 받았습니다! 안전하게 오세요. 매장 앞에서 벨을 누르시면 제가 바로 문 열어드리겠습니다.`;
    } else if (type === 'checkin') {
      replyText = `⏰ ${job.employerName}: 정상 출근 등록 완료되었습니다! 준비된 전용 앞치마 및 가이드 가운을 입으시고 3시간 동안 잘 부탁드립니다. 화이팅!`;
    } else if (type === 'settlement') {
      replyText = `🎉 ${job.employerName}: 근무 수고 많으셨습니다! 정산 승인이 완료되어 총 급여 ₩${(job.totalWage).toLocaleString()}원이 대원님의 등록 계좌(${workerProfile.bankName} ${workerProfile.accountNumber})로 1초 이체되었습니다. 만족하셨다면 5점 평가를 부탁드립니다!`;
    } else {
      replyText = `💬 ${job.employerName}: 확인했습니다. 근무지와 준비물을 한 번 더 체크해주세요! 어떤 점이든 궁금하시면 편하게 질문 남겨주세요.`;
    }

    setTimeout(() => {
      const bossMsg: ChatMessage = {
        id: `m-boss-${Date.now()}`,
        sender: 'employer',
        text: replyText,
        timestamp: '방금 전',
        type: 'text'
      };
      setChatMessages(prev => ({
        ...prev,
        [jobId]: [...(prev[jobId] || []), bossMsg]
      }));
    }, delay);
  };

  // --- API Action to apply ---
  const handleApplyJob = (jobId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return { ...job, status: 'applied' };
      }
      return job;
    }));

    // Start a clean chat session
    const freshJob = jobs.find(j => j.id === jobId);
    if (freshJob && !chatMessages[jobId]) {
      setChatMessages(prev => ({
        ...prev,
        [jobId]: [
          {
            id: `sys-${Date.now()}`,
            sender: 'employer',
            text: `📢 알림: 3hours 초단기 일자리에 1초 만에 지원되었습니다! 사장님의 매칭 수락을 기다리는 중입니다.`,
            timestamp: '방금',
            type: 'system'
          },
          {
            id: `msg-${Date.now()}`,
            sender: 'employer',
            text: `안녕하세요 ${workerProfile.name} 대원님! 지원해주셔서 감사드립니다. 지원서에 등록된 평점(${workerProfile.rating}★)과 대원님의 출석률(${workerProfile.attendanceRate}%)이 매우 훌륭하여 매칭을 긍정 검토 중입니다.`,
            timestamp: '방금',
            type: 'text'
          }
        ]
      }));
    }

    setActiveChatJobId(jobId);
  };

  const handleToggleLike = (jobId: string) => {
    setWorkerLikes(prev => ({
      ...prev,
      [jobId]: !prev[jobId]
    }));
  };

  // --- Employers approving applicant ---
  const handleApproveApplicant = (jobId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return { ...job, status: 'accepted' };
      }
      return job;
    }));

    setChatMessages(prev => ({
      ...prev,
      [jobId]: [
        ...(prev[jobId] || []),
        {
          id: `sys-acc-${Date.now()}`,
          sender: 'employer',
          text: `🎉 매칭 매니저 알림: 사장님이 지원을 정식 [최종 승인] 하였습니다! 아래 버튼을 눌러 출근 및 위치를 조율하세요.`,
          timestamp: '방금',
          type: 'system'
        }
      ]
    }));

    setActiveChatJobId(jobId);
    setActiveTab('chat');
  };

  // --- Send chat message ---
  const handleSendChatMessage = (type: 'text' | 'location' | 'checkin' | 'settlement' = 'text') => {
    let text = inputText;
    if (type === 'location') {
      text = '📍 [실시간 위치 공유] 역삼역 3번출구로 향하는 중입니다.';
    } else if (type === 'checkin') {
      text = '⏰ [근무지 출근 완료] 매장 도착하여 근무 준비 태세를 완료했습니다.';
    } else if (type === 'settlement') {
      text = '💰 [정산 요청] 금시간 근무 완료! 등록 계좌로 정산 및 송금을 요청합니다.';
    }

    if (!text.trim() && type === 'text') return;

    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: currentRole === 'worker' ? 'worker' : 'employer',
      text: text,
      timestamp: '방금 전',
      type: type
    };

    setChatMessages(prev => ({
      ...prev,
      [activeChatJobId]: [...(prev[activeChatJobId] || []), newMsg]
    }));

    if (type === 'text') {
      setInputText('');
      // Trigger simple generic automated feedback
      if (currentRole === 'worker') {
        triggerBossReply(activeChatJobId, 'general');
      }
    } else {
      if (currentRole === 'worker') {
        triggerBossReply(activeChatJobId, type);
      }
    }
  };

  // --- Complete micro job ---
  const handleCompleteJob = (jobId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return { ...job, status: 'completed' };
      }
      return job;
    }));

    // Raise Review dialog
    const targetJob = jobs.find(j => j.id === jobId);
    if (targetJob) {
      setShowReviewModal(targetJob);
    }
  };

  // --- Review submitting ---
  const handleSubmitReview = () => {
    if (!showReviewModal) return;
    
    // Update Employer completed count & reputation in store dynamically
    if (currentRole === 'worker') {
      setJobs(prev => prev.map(j => {
        if (j.id === showReviewModal.id) {
          return { ...j, status: 'completed' };
        }
        return j;
      }));
    }

    // Reset feedback
    setShowReviewModal(null);
    setReviewText('');
    alert('양방향 근무 평가 및 평판이 안전하게 기록되었습니다! 신뢰 네트워크 형성에 기여해 주셔서 감사합니다.');
  };

  // --- Trigger AI Job Generation via Server API ---
  const handleGenerateAIJob = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setGeneratedJobPreview(null);

    try {
      const response = await fetch('/api/generate-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await response.json();
      if (data.job) {
        setGeneratedJobPreview(data.job);
        // Sync preview input states so sajagnim can instantly tweak
        setCustomTitle(data.job.title || '');
        setCustomCategory(data.job.category || 'others');
        setCustomWage(data.job.hourlyWage || 13000);
        setCustomHours(data.job.estimatedHours || 3);
        setCustomStartTime(data.job.startTime || '오늘 즉시');
        setCustomLocation('서울 강남구 역삼로 17길 (역삼역 도보 5분)');
        setCustomDescription(data.job.description || '');
      } else {
        alert('AI 생성 데이터에 오류가 발생했습니다. 아래 수동 입력 정보를 사용하세요.');
      }
    } catch (e) {
      console.error(e);
      // High fidelity client fallback
      const fallbackJob: Partial<Job> = {
        title: `🚨 긴급 피크타임 ${aiPrompt.split(' ')[0]} 구합니다`,
        category: 'restaurant',
        hourlyWage: 14500,
        estimatedHours: 2.5,
        startTime: '오늘 즉시출근',
        description: `사장님의 요청: "${aiPrompt}"을 바탕으로 생성된 2시간 반짝 꿀알바 공고 전격 공개! 단기 업무만 신속하게 해주실 스태프님 급구합니다.`,
        requirements: ['성실한 신념의 소지자', '편안한 단일 유니폼 제공', '보건증 우대']
      };
      setGeneratedJobPreview(fallbackJob);
      setCustomTitle(fallbackJob.title || '');
      setCustomCategory(fallbackJob.category || 'restaurant');
      setCustomWage(fallbackJob.hourlyWage || 14500);
      setCustomHours(fallbackJob.estimatedHours || 2.5);
      setCustomStartTime(fallbackJob.startTime || '오늘 즉시출근');
      setCustomLocation('돈우가 고기집 (역삼역 도보 5분)');
      setCustomDescription(fallbackJob.description || '');
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Add custom job to listing ---
  const handlePublishJob = () => {
    if (!customTitle) {
      alert('공고 제목을 등록해 주세요.');
      return;
    }

    const newJob: Job = {
      id: `user-job-${Date.now()}`,
      title: customTitle,
      employerName: employerProfile.name,
      employerAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
      category: customCategory,
      imageUrl: customCategory === 'cafe' ? 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600'
                : customCategory === 'convenience' ? 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600'
                : customCategory === 'logistics' ? 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600'
                : 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
      hourlyWage: Number(customWage),
      totalWage: Number(customWage) * Number(customHours),
      distanceMinutes: Math.floor(Math.random() * 8) + 2,
      description: customDescription || `${customCategory} 매장에서 3시간 긴급 지원해 주실 분을 구합니다.`,
      startTime: customStartTime,
      estimatedHours: Number(customHours),
      locationName: customLocation,
      latitude: Math.floor(Math.random() * 50) + 25,
      longitude: Math.floor(Math.random() * 50) + 25,
      status: 'open',
      employerRating: employerProfile.rating,
      employerCompletedCount: 1,
      requirements: ['성실한 태도', '시간 엄수 필수', '적극적 태도 환영']
    };

    setJobs(prev => [newJob, ...prev]);
    setGeneratedJobPreview(null);
    setAiPrompt('');
    alert('🎉 초단기 일자리가 등록되었습니다! 내 주변 대원(Worker)들에게 실시간 알림이 발송되고 있습니다.');
    setActiveTab('explore');
  };

  // Count active stats
  const workerAppliedCount = jobs.filter(j => j.status === 'applied' || j.status === 'accepted' || j.status === 'working').length;
  const employerPostCount = jobs.length;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex flex-col antialiased">
      {/* Top Interactive Switcher Header */}
      <RoleSwitcher
        currentRole={currentRole}
        onChangeRole={(role) => {
          setCurrentRole(role);
          // Set sensible starting point
          setActiveTab('explore');
        }}
        workerProfile={workerProfile}
        employerProfile={employerProfile}
      />

      {/* Main Container Wrapper */}
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 md:px-8 w-full flex-1 flex flex-col gap-6">
        
        {/* Navigation Tab Bar (Clean Minimalism style) */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-200 pb-4 gap-4">
          <div className="flex bg-gray-100 rounded-full p-1 border border-gray-200">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 ${
                activeTab === 'explore'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              {currentRole === 'worker' ? '주변 일자리 탐색' : '사장님 공고 관리'}
            </button>
            
            <button
              onClick={() => setActiveTab('my-jobs')}
              className={`px-5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 relative ${
                activeTab === 'my-jobs'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {currentRole === 'worker' ? '내 근무 현황' : '지원자 승인하기'}
              {currentRole === 'worker' && workerAppliedCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                  {workerAppliedCount}
                </span>
              )}
              {currentRole === 'employer' && jobs.some(j => j.status === 'applied') && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                  !
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`px-5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 relative ${
                activeTab === 'chat'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              초단기 1초 채팅
              <span className="absolute -top-1 -right-1 bg-green-500 w-2 h-2 rounded-full border-2 border-white animate-ping" />
            </button>

            <button
              onClick={() => setActiveTab('verify')}
              className={`px-5 py-2 rounded-full text-xs font-black transition-all flex items-center gap-1.5 ${
                activeTab === 'verify'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              에스크로 신뢰 인증
            </button>
          </div>

          {/* Quick info status line */}
          <div className="flex items-center gap-2.5">
            {currentRole === 'worker' ? (
              <div className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 rounded-lg p-2 text-xs">
                <Landmark className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-gray-500">실시간 연계계좌:</span>
                <strong className="text-gray-900 font-bold">{workerProfile.bankName} (인증됨)</strong>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 rounded-lg p-2 text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-orange-950">사업자 등록번호:</span>
                <strong className="text-orange-800">{employerProfile.businessNo}</strong>
              </div>
            )}
          </div>
        </div>

        {/* --- EXPLORE TAB --- */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            
            {/* WORKER VIEW EXPLORING */}
            {currentRole === 'worker' ? (
              <>
                {/* Banner / Category filtering bar */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-205 shadow-xs">
                  <div className="space-y-1">
                    <h2 className="text-lg font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-orange-600" />
                      내 근처 1~3시간 즉시출근 알바
                    </h2>
                    <p className="text-xs text-gray-500">
                      오늘 신청하고 퇴근 및 방과 후에 3시간 마감 정리하고 1초 정산 받으세요.
                    </p>
                  </div>

                  {/* Mode switcher (Feed vs Map) */}
                  <div className="flex bg-gray-100 rounded-lg p-0.5 border border-gray-200 shrink-0">
                    <button
                      onClick={() => setExploreMode('feed')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                        exploreMode === 'feed' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" /> 피드
                    </button>
                    <button
                      onClick={() => setExploreMode('map')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                        exploreMode === 'map' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      <Map className="w-3.5 h-3.5" /> 지도 레이더
                    </button>
                  </div>
                </div>

                {/* Horizontal scrollable category filters */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  <button
                    onClick={() => setActiveCategory('all')}
                    className={`px-4 py-2 rounded-full text-xs font-black border tracking-tight shrink-0 transition-all ${
                      activeCategory === 'all'
                        ? 'bg-orange-600 border-orange-600 text-white shadow-xs'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    전체 카테고리
                  </button>
                  {Object.entries(CATEGORY_LABELS).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => setActiveCategory(key)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border shrink-0 transition-all flex items-center gap-1 ${
                        activeCategory === key
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span>{value.label}</span>
                    </button>
                  ))}
                </div>

                {/* Dual Layout presentation */}
                {exploreMode === 'feed' ? (
                  <div>
                    {selectedTimetableJobId === null ? (
                      <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
                        {/* Circular timetable focused card */}
                        <div className="flex-1 bg-white border border-gray-200 rounded-3xl p-6 shadow-xs w-full flex flex-col items-center">
                          <div className="mb-4 text-center">
                            <span className="text-[10px] bg-orange-105 text-orange-700 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-orange-200">
                              ⏱ 일주(24H) 즉시출근 스케줄러 (Click to view Post)
                            </span>
                          </div>
                          
                          <CircularTimetable
                            jobs={jobs}
                            selectedJobId={selectedTimetableJobId}
                            onSelectJob={(job) => {
                              setSelectedTimetableJobId(job.id);
                            }}
                            currentHour={14.5}
                          />
                        </div>

                        {/* List of matching available posts as alternative index */}
                        <div className="w-full lg:w-96 space-y-4">
                          <div className="bg-white p-5 rounded-3xl border border-gray-190 shadow-sm">
                            <h3 className="font-extrabold text-sm text-gray-900 tracking-tight mb-1 flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-orange-600 animate-pulse" />
                              스케줄 가용 일자리 ({jobs.filter(j => activeCategory === 'all' || j.category === activeCategory).length}개)
                            </h3>
                            <p className="text-xs text-gray-400 mb-4">원하시는 타블렛 노드를 터치하여 인스타 앱뷰 포스트를 확인하세요.</p>

                            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                              {jobs
                                .filter(j => activeCategory === 'all' || j.category === activeCategory)
                                .map(j => (
                                  <button
                                    key={j.id}
                                    onClick={() => setSelectedTimetableJobId(j.id)}
                                    className="w-full flex items-center justify-between p-3 bg-gray-50 border border-gray-200 hover:border-orange-250 hover:bg-orange-50/35 rounded-2xl transition-all text-left group"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-lg select-none group-hover:scale-105 transition-transform shrink-0">
                                        {j.category === 'cafe' ? '☕' : j.category === 'restaurant' ? '🥩' : j.category === 'convenience' ? '🏪' : '📦'}
                                      </div>
                                      <div className="min-w-0">
                                        <h4 className="text-xs font-black text-gray-900 truncate group-hover:text-orange-600">{j.title}</h4>
                                        <p className="text-[10px] text-gray-400 mt-0.5 truncate">@{j.employerName} • {j.estimatedHours}시간</p>
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0 pr-1">
                                      <span className="text-[10px] font-black text-orange-600 block">{j.hourlyWage.toLocaleString()}원</span>
                                      <span className="text-[9px] text-gray-400 block mt-0.5 font-bold">도보 {j.distanceMinutes}분</span>
                                    </div>
                                  </button>
                                ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <InstagramFeed
                          jobs={jobs}
                          selectedJobId={selectedTimetableJobId}
                          onSelectJobId={(id) => setSelectedTimetableJobId(id)}
                          onApplyJob={(id) => {
                            handleApplyJob(id);
                            alert('🎉 1초 즉시 매칭 지원이 완료되었습니다! 1초 채팅방으로 즉시 이동합니다.');
                            setActiveTab('chat');
                          }}
                          onClearFilter={() => setSelectedTimetableJobId(null)}
                          workerLikes={workerLikes}
                          onToggleLike={handleToggleLike}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <MapView
                    jobs={jobs}
                    onSelectJob={(j) => setSelectedJob(j)}
                    onApplyJob={handleApplyJob}
                    activeCategory={activeCategory}
                  />
                )}
              </>
            ) : (
              // EMPLOYER VIEW REGISTERING NEW POSTS
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* AI & Manual generators column */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* AI Autopilot post generator */}
                  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-orange-100 text-orange-600 rounded-md flex items-center justify-center">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <h3 className="text-base font-extrabold text-gray-900 tracking-tight">AI 1초 공고 오토파일럿 수동/자동 생성기</h3>
                      </div>
                      <span className="text-[10px] uppercase font-black text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                        Gemini 3.5 Engine
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 leading-normal">
                      키워드만 적어보세요! AI가 남은 시작 시간, 시급 제안, 매장 분위기 소구, 준비물 요구 리스트를 즉각 구성합니다.
                    </p>

                    <div className="flex gap-2">
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="예: 오늘 메가커피 주말 마감 타임 설거지 및 컵 정리 3시간"
                        className="flex-1 min-h-[46px] p-2.5 bg-gray-50 border border-gray-200 text-xs rounded-xl focus:ring-1 focus:ring-orange-600 focus:bg-white resize-none text-gray-800"
                      />
                      <button
                        onClick={handleGenerateAIJob}
                        disabled={isGenerating}
                        className="bg-gray-900 hover:bg-orange-600 text-white font-extrabold px-5 rounded-xl text-xs transition-colors shrink-0 flex items-center justify-center gap-1.5"
                      >
                        {isGenerating ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            파싱 중...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            AI 자동 생성
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <span className="text-[10px] text-gray-400 font-medium">추천 키워드:</span>
                      {[
                        '오늘 고기집 주방 보조 2시간',
                        '내일 아침 편의점 물품 정리 3시간',
                        '카페 커피 배달 피크타임 2시간'
                      ].map(kw => (
                        <button
                          key={kw}
                          onClick={() => setAiPrompt(kw)}
                          className="text-[10px] bg-gray-100 hover:bg-gray-250 text-gray-600 font-bold px-2 py-0.5 rounded"
                        >
                          "{kw}"
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual / AI Draft Edit form */}
                  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                    <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                      <h4 className="font-extrabold text-sm text-gray-900 tracking-tight">게시 공고 세부 정보 조율</h4>
                      {generatedJobPreview && (
                        <span className="text-[10px] text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded">
                          ✓ AI 변환 데이터 반영됨 (수정 가능)
                        </span>
                      )}
                    </div>

                    <div className="space-y-3.5">
                      
                      {/* Form Row 1 */}
                      <div>
                        <label className="text-[11px] font-bold text-gray-600 mb-1 block">공고 제목 (핵심 요약)</label>
                        <input
                          type="text"
                          value={customTitle}
                          onChange={(e) => setCustomTitle(e.target.value)}
                          placeholder="예: ☕ 모퉁이 카페 피크타임 기물 세척 급구"
                          className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-gray-800 focus:ring-1 focus:ring-orange-600 font-bold"
                        />
                      </div>

                      {/* Group grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">업무 분야</label>
                          <select
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value as JobCategory)}
                            className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:bg-white font-bold"
                          >
                            <option value="cafe">☕ 카페</option>
                            <option value="restaurant">🥩 음식점</option>
                            <option value="convenience">🏪 편의점</option>
                            <option value="logistics">📦 물류센터</option>
                            <option value="lodging">🏨 숙박업</option>
                            <option value="academy">🏫 학원</option>
                            <option value="others">✨ 기타 단기</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">시간당 시급 (원)</label>
                          <input
                            type="number"
                            value={customWage}
                            onChange={(e) => setCustomWage(Number(e.target.value))}
                            className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-gray-900 focus:bg-white focus:ring-1 focus:ring-orange-600"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">근무 시간 (1~3시간)</label>
                          <input
                            type="number"
                            step="0.5"
                            min="1"
                            max="3"
                            value={customHours}
                            onChange={(e) => setCustomHours(Number(e.target.value))}
                            className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-gray-900 focus:bg-white focus:ring-1 focus:ring-orange-600"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">시작 시간 조양</label>
                          <input
                            type="text"
                            value={customStartTime}
                            onChange={(e) => setCustomStartTime(e.target.value)}
                            placeholder="오늘 즉시출근"
                            className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 focus:bg-white"
                          />
                        </div>
                      </div>

                      {/* Location & Details inputs */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">근무 매장 기하학 주소</label>
                          <input
                            type="text"
                            value={customLocation}
                            onChange={(e) => setCustomLocation(e.target.value)}
                            className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-gray-600 mb-1 block">총 지급 보상액 ({customHours}시간 기준)</label>
                          <div className="bg-orange-50 border border-orange-100 p-2.5 rounded-xl text-center">
                            <span className="text-[11px] text-orange-700 font-bold">1초 에스크로 보장액: </span>
                            <span className="text-sm font-black text-orange-600">
                              ₩{(customWage * customHours).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-gray-600 mb-1 block">구체적 근무 설명</label>
                        <textarea
                          value={customDescription}
                          onChange={(e) => setCustomDescription(e.target.value)}
                          placeholder="매장에서 맡아서 진행할 단순 세척, 테이블 래핑 정리 가이드를 간략히 적어주세요."
                          className="w-full min-h-[80px] text-xs p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white resize-none"
                        />
                      </div>

                      {/* Trigger publish */}
                      <div className="pt-2">
                        <button
                          onClick={handlePublishJob}
                          className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl text-sm shadow-md shadow-orange-600/10 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          실시간 채용망에 공고 최종 게시하기
                        </button>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Right specs column */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Employer reputation card */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs text-center space-y-4">
                    <img
                      src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150"
                      alt="Boss"
                      className="w-16 h-16 rounded-full object-cover mx-auto ring-4 ring-orange-100"
                    />
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-900">{employerProfile.name} 대표</h4>
                      <p className="text-[10px] text-orange-600 font-semibold mt-1">
                        {employerProfile.businessName} (인증 사장님)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-xl text-xs border border-gray-100">
                      <div>
                        <div className="text-[10px] text-gray-400 font-bold mb-0.5">시급 정산 지급 신뢰도</div>
                        <strong className="text-gray-800 font-extrabold">{employerProfile.paymentReliability}%</strong>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 font-bold mb-0.5">대원 평판 평점</div>
                        <strong className="text-orange-600 font-extrabold">{employerProfile.rating} ★</strong>
                      </div>
                    </div>

                    <div className="text-left space-y-2 text-xs">
                      <div className="flex items-center justify-between text-gray-500">
                        <span>보증 거래 등록 현황:</span>
                        <span className="font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                          에스크로 활성
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-gray-500">
                        <span>평균 응답 속도:</span>
                        <span className="font-extrabold text-gray-800">{employerProfile.responseSpeed}</span>
                      </div>
                    </div>
                  </div>

                  {/* Active Job count checker */}
                  <div className="bg-black text-white p-5 rounded-2xl shadow-lg relative overflow-hidden">
                    <div className="relative z-10 space-y-1">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-orange-400 animate-pulse">
                        3hours.kr Live Metrics
                      </span>
                      <h4 className="font-extrabold text-base">역삼 지역 대형 매칭 알림망</h4>
                      <p className="text-xs text-gray-400 leading-normal pt-2">
                        현재 역삼 사거리 인근 대기 중인 가용 크루 대원은 <strong className="text-white font-black">219명</strong>입니다. 공고 등록 시 카카오 알림톡 및 푸시 메시지가 자동으로 방사 발급됩니다.
                      </p>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

        {/* --- WORKER CONTEXTS & GIG WORK / APPLICANTS APPROVAL TAB --- */}
        {activeTab === 'my-jobs' && (
          <div className="space-y-6">
            
            {/* WORKER MY JOBS HISTORY */}
            {currentRole === 'worker' ? (
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
                <div className="border-b border-gray-100 pb-3 mb-5 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 tracking-tight">대원 신청 및 근무 타임라인</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      실시간 보증 에스크로를 걸고 진행하는 신뢰 초단기 근무 목록입니다.
                    </p>
                  </div>
                  <span className="text-xs font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                    총 {jobs.filter(j => j.status !== 'open').length}건
                  </span>
                </div>

                {jobs.filter(j => j.status !== 'open').length > 0 ? (
                  <div className="space-y-4">
                    {jobs.filter(j => j.status !== 'open').map(job => (
                      <div
                        key={job.id}
                        className="bg-gray-50 border border-gray-200 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-gray-300 transition-colors"
                      >
                        <div className="flex gap-4">
                          <img
                            src={job.imageUrl}
                            alt={job.title}
                            className="w-16 h-16 rounded-xl object-cover"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-gray-500">{job.employerName}</span>
                              <span className="text-[10px] text-amber-500 font-bold">★ {job.employerRating}</span>
                            </div>
                            
                            <h4 className="font-bold text-gray-900 text-sm mt-0.5">{job.title}</h4>
                            
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-400 mt-2">
                              <span className="flex items-center gap-0.5">
                                <Clock className="w-3.5 h-3.5" /> {job.estimatedHours}시간 ({job.startTime})
                              </span>
                              <span className="flex items-center gap-0.5">
                                <MapPin className="w-3.5 h-3.5" /> {job.locationName}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status elements */}
                        <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                          <div className="text-left md:text-right">
                            <div className="text-[10px] text-gray-400 uppercase font-bold">에스크로 정산액</div>
                            <div className="text-sm font-black text-orange-600">₩{job.totalWage.toLocaleString()}원</div>
                          </div>

                          <div className="flex items-center gap-2">
                            {job.status === 'applied' && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-gray-500 font-bold bg-gray-100 border border-gray-200 px-3 py-1 rounded-full animate-pulse">
                                  사장님의 최종 승인 대기 중
                                </span>
                                <button
                                  onClick={() => handleApproveApplicant(job.id)}
                                  className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-black px-3 py-1 rounded-full whitespace-nowrap"
                                >
                                  (테스트용) 즉시승인
                                </button>
                              </div>
                            )}

                            {job.status === 'accepted' && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-green-600 font-extrabold bg-green-50 border border-green-150 px-3 py-1 rounded-full">
                                  승인 완료 (오늘 근무)
                                </span>
                                <button
                                  onClick={() => {
                                    setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: 'working' } : j));
                                    setActiveChatJobId(job.id);
                                    setActiveTab('chat');
                                  }}
                                  className="bg-gray-900 hover:bg-orange-600 text-white text-xs font-black px-3 py-1 rounded-full"
                                >
                                  출근 체크하기
                                </button>
                              </div>
                            )}

                            {job.status === 'working' && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-orange-600 font-extrabold bg-orange-50 border border-orange-100 px-3 py-1 rounded-full animate-pulse">
                                  근무 중 (에스크로 보호)
                                </span>
                                <button
                                  onClick={() => handleCompleteJob(job.id)}
                                  className="bg-gray-900 hover:bg-green-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full"
                                >
                                  근무 종료 및 정산받기
                                </button>
                              </div>
                            )}

                            {job.status === 'completed' && (
                              <span className="text-xs text-blue-600 font-extrabold bg-blue-50 border border-blue-150 px-3 py-1.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 fill-current" /> 정산이적 송금완료
                              </span>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <Grid className="w-12 h-12 mx-auto text-gray-200 mb-3" />
                    <p className="text-sm font-bold">아직 신청했거나 최종 매칭된 초단기 일자리가 마련되지 않았습니다.</p>
                    <p className="text-xs text-gray-400 mt-1">주변 일자리 탐색 탭에서 맘에 드는 일자리를 선택하고 1초 지원해보세요.</p>
                  </div>
                )}
              </div>
            ) : (
              // EMPLOYER APPLICANT APPROVALS & GIG WORK TIMELINE
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
                <div className="border-b border-gray-100 pb-3 mb-5 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 tracking-tight">실시간 신규 지원 대원 (Worker List)</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      오늘 신청 후 대기 중인 예비 마스터 리스트입니다. 지원서의 대원 평판 점수와 출석 신용도를 확인하고 승인하세요.
                    </p>
                  </div>
                  <span className="text-xs font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                    대기 크루 1명 지원 중
                  </span>
                </div>

                <div className="space-y-4">
                  {jobs.filter(j => j.status === 'applied').map(job => (
                    <div
                      key={job.id}
                      className="border border-orange-200 p-5 rounded-2xl bg-orange-50/20 shadow-xs"
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        
                        {/* Left applicant profile details */}
                        <div className="flex gap-4 items-start">
                          <img
                            src={workerProfile.avatar}
                            alt="Applicant"
                            className="w-14 h-14 rounded-full object-cover ring-2 ring-orange-500/30"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-gray-900 text-sm">
                                {workerProfile.name} 대원
                              </span>
                              <span className="text-[10px] text-green-600 font-extrabold bg-green-50 border border-green-150 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                                {workerProfile.attendanceRate}% 출석률 보증
                              </span>
                            </div>

                            <div className="text-xs text-gray-500 mt-1 flex flex-col gap-1">
                              <div>대원 평판 평점: <strong className="text-orange-600 font-bold">{workerProfile.rating} / 5.0 ★</strong></div>
                              <div>신청한 긴급공고: <strong className="text-gray-800 underline font-semibold">{job.title}</strong></div>
                              <div>총 완료 실적: <strong className="text-gray-900">{workerProfile.completedCount}번의 초단기 완료</strong></div>
                            </div>
                          </div>
                        </div>

                        {/* Right quick approvals triggers */}
                        <div className="flex gap-2 w-full md:w-auto justify-end">
                          <button
                            onClick={() => {
                              setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: 'open' } : j));
                              alert('지원이 안전하게 취소 및 거절되었습니다.');
                            }}
                            className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
                          >
                            거절하기
                          </button>
                          
                          <button
                            onClick={() => handleApproveApplicant(job.id)}
                            className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl shadow-md shadow-orange-600/10 transition-colors whitespace-nowrap flex items-center gap-1"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            1초 즉시 매칭 승인
                          </button>
                        </div>

                      </div>
                    </div>
                  ))}

                  {/* Other active matches */}
                  {jobs.filter(j => j.status !== 'applied' && j.status !== 'open').map(job => (
                    <div
                      key={job.id}
                      className="bg-gray-50 border border-gray-205 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="flex gap-4">
                        <img
                          src={workerProfile.avatar}
                          alt="hired"
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-xs text-gray-400 font-bold">체결된 일자리 • {workerProfile.name}</div>
                          <h4 className="font-bold text-gray-900 text-sm mt-0.5">{job.title}</h4>
                          <span className="text-[10px] text-gray-400">급여: {job.totalWage.toLocaleString()}원 • 시간: {job.startTime} ({job.estimatedHours}h)</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {job.status === 'accepted' && (
                          <span className="text-xs text-green-600 font-extrabold bg-green-50 border border-green-150 px-3 py-1 rounded-full">
                            채용 승인 완료 (대원 대기 중)
                          </span>
                        )}
                        {job.status === 'working' && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-orange-600 font-extrabold bg-orange-50 border border-orange-100 px-3 py-1 rounded-full animate-pulse">
                              대원 근무 중
                            </span>
                            <button
                              onClick={() => handleCompleteJob(job.id)}
                              className="bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-full"
                            >
                              정산이체 최종승인
                            </button>
                          </div>
                        )}
                        {job.status === 'completed' && (
                          <span className="text-xs text-blue-600 font-extrabold bg-blue-50 border border-blue-150 px-3 py-1 rounded-full flex items-center gap-0.5">
                            <Check className="w-3.5 h-3.5" /> 송금정산 이체 완료
                          </span>
                        )}
                      </div>
                    </div>
                  ))}

                  {jobs.filter(j => j.status !== 'open').length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      <User className="w-12 h-12 mx-auto text-gray-200 mb-3" />
                      <p className="text-sm font-bold">현재 신청 및 승인 중인 대원이 존재하지 않습니다.</p>
                      <p className="text-xs text-gray-400 mt-1">대원들이 쉽게 매칭될 수 있도록 최첨단 AI 공고 생성기로 새 구인을 올려보세요!</p>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        )}

        {/* --- REAL-TIME INTUITIVE CHAT SYSTEM --- */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col md:flex-row shadow-sm h-[500px] md:h-[600px]">
            
            {/* Left sidebar chats channel selection */}
            <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50 flex flex-col">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
                <h3 className="font-extrabold text-sm text-gray-900 tracking-tight">활성 대화방 리스트</h3>
                <span className="text-[10px] text-orange-600 bg-orange-50 font-black px-2 py-0.5 rounded animate-pulse">
                  실시간
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {jobs.map(job => {
                  const hasHistory = chatMessages[job.id];
                  if (!hasHistory) return null;
                  const active = activeChatJobId === job.id;

                  return (
                    <button
                      key={job.id}
                      onClick={() => setActiveChatJobId(job.id)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-2.5 ${
                        active
                          ? 'bg-orange-600 text-white shadow-sm'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                    >
                      <img
                        src={currentRole === 'worker' ? job.employerAvatar : workerProfile.avatar}
                        alt="Channel Profile"
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <span className={`text-xs font-extrabold truncate ${active ? 'text-white' : 'text-gray-900'}`}>
                            {currentRole === 'worker' ? job.employerName : `${workerProfile.name.split(' ')[0]} 크루`}
                          </span>
                          <span className={`text-[9px] ${active ? 'text-orange-200' : 'text-gray-400'}`}>
                            {job.startTime.split(' ')[0]}
                          </span>
                        </div>
                        <p className={`text-xs truncate ${active ? 'text-orange-100' : 'text-gray-500'}`}>
                          {job.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right chat screen container */}
            <div className="flex-1 flex flex-col justify-between bg-white">
              
              {/* Header metrics */}
              {(() => {
                const job = jobs.find(j => j.id === activeChatJobId) || INITIAL_JOBS[0];
                return (
                  <>
                    <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <img
                          src={currentRole === 'worker' ? job.employerAvatar : workerProfile.avatar}
                          alt="Recipient"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-xs font-black text-gray-900 leading-none">
                            {currentRole === 'worker' ? `${job.employerName} (사장님)` : `${workerProfile.name} 대원`}
                          </div>
                          <div className="text-[10px] text-gray-400 mt-1">
                            {job.title}
                          </div>
                        </div>
                      </div>

                      {/* Reputational visual badge */}
                      <div className="text-right">
                        <span className="text-[10px] text-green-600 bg-green-50 px-2 py-1 rounded font-extrabold">
                          🛡️ 에스크로 안심보증 활성
                        </span>
                      </div>
                    </div>

                    {/* Messages Body stream */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/50">
                      {(chatMessages[activeChatJobId] || []).map((msg, idx) => {
                        const isSelf = (currentRole === 'worker' && msg.sender === 'worker') || 
                                       (currentRole === 'employer' && msg.sender === 'employer');
                        const isSystem = msg.type === 'system';

                        if (isSystem) {
                          return (
                            <div key={msg.id || idx} className="mx-auto max-w-md bg-orange-50 border border-orange-100 text-orange-950 p-3 rounded-xl text-center text-xs space-y-1 shadow-sm">
                              <p className="font-extrabold">{msg.text}</p>
                              <span className="text-[9px] text-orange-400 font-mono block mt-1">{msg.timestamp}</span>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={msg.id || idx}
                            className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className="max-w-xs md:max-w-md flex flex-col">
                              <div
                                className={`p-3 rounded-2xl text-xs leading-relaxed shadow-xs ${
                                  isSelf
                                    ? 'bg-gray-900 text-white rounded-tr-none'
                                    : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                                }`}
                              >
                                {msg.text}

                                {/* Contextual Rich embeds for types */}
                                {msg.type === 'location' && (
                                  <div className="mt-2 bg-gray-100 text-gray-800 p-2.5 rounded-xl border border-gray-205 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-orange-600 animate-bounce" />
                                    <div className="text-[10px] leading-tight">
                                      <p className="font-bold">대원의 실시간 통근망 공유</p>
                                      <p className="text-gray-400 mt-0.5">역삼역 사거리 3번출구 (도보 200m 전방)</p>
                                    </div>
                                  </div>
                                )}

                                {msg.type === 'checkin' && (
                                  <div className="mt-2 bg-orange-50 text-orange-950 p-2.5 rounded-xl border border-orange-100 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-orange-600" />
                                    <div className="text-[10px] leading-tight">
                                      <p className="font-bold">출근 타임스탬프 기록 완료</p>
                                      <p className="text-orange-700 mt-0.5">기록시간: {new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <span className={`text-[9px] text-gray-400 mt-1 ${isSelf ? 'text-right' : 'text-left'}`}>
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Helper Action Buttons for Simulation */}
                    {currentRole === 'worker' && (
                      <div className="px-4 py-2 bg-gray-100 border-t border-gray-150 flex items-center gap-2 overflow-x-auto">
                        <span className="text-[10px] text-gray-500 font-bold shrink-0 whitespace-nowrap">
                          통합 액션패널:
                        </span>
                        
                        <button
                          onClick={() => handleSendChatMessage('location')}
                          className="px-3 py-1 bg-white hover:bg-orange-50 border border-gray-250 text-gray-800 text-[10px] font-black rounded-lg transition-colors whitespace-nowrap flex items-center gap-1"
                        >
                          <MapPin className="w-3 h-3 text-orange-600" /> 위치 공유
                        </button>
                        
                        <button
                          onClick={() => {
                            setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: 'working' } : j));
                            handleSendChatMessage('checkin');
                          }}
                          className="px-3 py-1 bg-white hover:bg-orange-50 border border-gray-250 text-gray-800 text-[10px] font-black rounded-lg transition-colors whitespace-nowrap flex items-center gap-1"
                        >
                          <Check className="w-3" /> 출근 완료
                        </button>

                        <button
                          onClick={() => {
                            handleCompleteJob(job.id);
                            handleSendChatMessage('settlement');
                          }}
                          className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-black rounded-lg transition-colors whitespace-nowrap flex items-center gap-1"
                        >
                          <DollarSign className="w-3 h-3" /> 1초 정산 요청
                        </button>
                      </div>
                    )}

                    {/* Input footer action bar */}
                    <div className="p-3 border-t border-gray-200 bg-white flex gap-2">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendChatMessage();
                        }}
                        placeholder="이곳에 보완 조율 또는 질문을 적으세요..."
                        className="flex-1 p-2.5 bg-gray-50 border border-gray-200 text-xs rounded-xl focus:bg-white text-gray-800 focus:outline-none"
                      />
                      <button
                        onClick={() => handleSendChatMessage()}
                        className="bg-gray-950 hover:bg-orange-600 text-white px-4 rounded-xl transition-all flex items-center"
                      >
                        <Send className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </>
                );
              })()}

            </div>
          </div>
        )}

        {/* --- VERIFICATION ACCREDITATION TAB --- */}
        {activeTab === 'verify' && (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-4">
              <h2 className="text-lg font-extrabold text-gray-950 tracking-tight flex items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-orange-600" />
                3hours 에스크로 신뢰 인증 센터
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                노쇼 방지 및 근로 계약 보호를 위해 본인인증 및 정산용 연수계좌를 확인합니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Wallet/Accounts verification */}
              <div className="space-y-4">
                <h3 className="font-extrabold text-sm text-gray-900">1초 정산 전용 연동 계좌</h3>
                
                <div className="bg-gray-50 border border-gray-200 p-5 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-orange-600" />
                      <span className="text-xs text-gray-800 font-extrabold">{workerProfile.bankName}</span>
                    </div>
                    <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded font-black border border-green-150">
                      ✓ 인증완료
                    </span>
                  </div>

                  <p className="text-xs text-gray-500">
                    등록 계좌: <span className="font-bold text-gray-800">{workerProfile.accountNumber}</span> (이지훈 크루 본인명의)
                  </p>

                  <div className="pt-2 border-t border-gray-200/60 text-[10px] text-gray-400">
                    * 사장님이 지급 승인을 터치하면 타사 이체 수수료 없이 곧바로 해당 계좌로 초단기 급여가 지급됩니다.
                  </div>
                </div>

                {/* Identity checklist verification flags */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3.5 bg-gray-50/50 border border-gray-200 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-4.5 h-4.5 bg-green-50 rounded-full flex items-center justify-center text-green-600 font-black text-xs border border-green-150">✓</div>
                      <span className="text-xs text-gray-900 font-bold">휴대폰 본인 실명 인증</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-400">인증 일시: 2026.06.12</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-gray-50/50 border border-gray-200 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-4.5 h-4.5 bg-green-50 rounded-full flex items-center justify-center text-green-600 font-black text-xs border border-green-150">✓</div>
                      <span className="text-xs text-gray-900 font-bold">보건증 (식품위생검사) 라이선스</span>
                    </div>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded text-[10px]">
                      심사 적합성 통과
                    </span>
                  </div>
                </div>
              </div>

              {/* Secure terms description */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-900">3hours.kr 에스크로 보증 안내</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    본사 시스템에 보증 등록되어 있는 사업자 및 근로 대원 간에는 노쇼(No-Show) 발생 시 자동 공제 및 시급 안전 보장이 연동됩니다. 근무가 무단 이탈 될 시 평판 점수가 자동 차감 정지되며, 사장님이 급여 체불 시 보증 예치금에서 선금 수혈 이체가 대원에게 직행합니다.
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center gap-2 text-xs">
                  <span className="font-bold text-gray-700">에스크로 예치 보증 잔액: </span>
                  <span className="text-orange-600 font-black">₩150,000</span>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* --- FLOATING DETAILED MODAL DIALOG --- */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white width-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl relative border border-gray-250 flex flex-col max-h-[90vh]"
            >
              {/* Header Visual */}
              <div className="h-48 bg-slate-900 relative">
                <img
                  src={selectedJob.imageUrl}
                  alt={selectedJob.title}
                  className="w-full h-full object-cover opacity-85"
                />
                <button
                  onClick={() => setSelectedJob(null)}
                  className="absolute top-4 right-4 bg-black/70 hover:bg-black/90 text-white font-mono font-bold p-1 px-2.5 rounded-full text-xs"
                >
                  ✕
                </button>

                <div className="absolute bottom-4 left-4">
                  <span className="bg-orange-600 text-white text-[10px] font-black px-2.5 py-1 rounded uppercase tracking-wider">
                    {CATEGORY_LABELS[selectedJob.category]?.label || '기타'} • {selectedJob.estimatedHours}시간 근무
                  </span>
                </div>
              </div>

              {/* Scrollable details */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <img
                      src={selectedJob.employerAvatar}
                      alt={selectedJob.employerName}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    <span>{selectedJob.employerName}</span>
                    <span>•</span>
                    <span className="text-orange-600 font-bold">평점 {selectedJob.employerRating} ★</span>
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900 mt-1 tracking-tight">
                    {selectedJob.title}
                  </h3>
                </div>

                {/* Wage Block */}
                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-205 text-center">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">확정 지급 시급</span>
                    <strong className="text-sm font-mono font-black text-gray-900">
                      {selectedJob.hourlyWage.toLocaleString()}원
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">총 보장 정산액</span>
                    <strong className="text-base font-mono font-black text-orange-600">
                      {selectedJob.totalWage.toLocaleString()}원
                    </strong>
                  </div>
                </div>

                {/* Core descriptions */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-800">업무 개요 및 상세</h4>
                  <p className="text-xs text-gray-600 leading-relaxed bg-gray-50/50 p-3 rounded-lg border border-gray-200">
                    {selectedJob.description}
                  </p>
                </div>

                {/* Requirements list */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-800">지원 요건 및 준비 사항</h4>
                  <ul className="text-xs text-gray-500 space-y-1.5 pl-4 list-disc">
                    {(selectedJob.requirements || []).map((req, rIdx) => (
                      <li key={rIdx}>{req}</li>
                    ))}
                  </ul>
                </div>

                {/* Location details */}
                <div className="space-y-1 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-600" />
                    <span className="font-extrabold text-gray-800">{selectedJob.locationName}</span>
                  </div>
                  <div className="flex items-center gap-1 pl-4.5 text-[10px] text-gray-400">
                    현재 위치에서 도보 약 {selectedJob.distanceMinutes}분 소요
                  </div>
                </div>
              </div>

              {/* Action Foooter bar */}
              <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex gap-2 justify-end">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-all"
                >
                  닫기
                </button>

                {selectedJob.status === 'applied' || selectedJob.status === 'accepted' || selectedJob.status === 'working' || selectedJob.status === 'completed' ? (
                  <button
                    disabled
                    className="px-6 py-2 bg-gray-250 text-gray-400 text-xs font-black rounded-xl border border-gray-200"
                  >
                    ✓ 이미 지원 완료된 일자리입니다
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleApplyJob(selectedJob.id);
                      setSelectedJob(null);
                      alert('1초 즉시 매칭 지원이 완료되었습니다! 1초 채팅 탭에서 대화를 조율해보세요.');
                      setActiveTab('chat');
                    }}
                    className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl shadow-md shadow-orange-600/10 transition-all flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    1초 즉시 지원 및 사장님 채팅 열기
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- FLOATING REVIEW MODAL --- */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 relative border border-gray-200 flex flex-col gap-4"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                  <Star className="w-6 h-6 fill-current" />
                </div>
                <h3 className="font-extrabold text-base text-gray-900">초단기 근무 양방향 평판 평가</h3>
                <p className="text-xs text-gray-400">
                  {showReviewModal.employerName} 사장님과의 상호 평가 평점을 기록해 주세요.
                </p>
              </div>

              {/* Stars rating picker */}
              <div className="flex gap-2.5 items-center justify-center">
                {[1, 2, 3, 4, 5].map(st => (
                  <button
                    key={st}
                    onClick={() => setReviewRating(st)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        reviewRating >= st ? 'text-orange-500 fill-current' : 'text-gray-250'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 mb-1 block">솔직한 평가 후기</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="예: 시간 약속을 정확히 지켜주셨고, 급여를 친절하게 1초 정산 지원해 주셨습니다."
                  className="w-full text-xs p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white resize-none h-[80px]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowReviewModal(null)}
                  className="flex-1 py-2.5 bg-gray-105 hover:bg-gray-150 text-gray-600 text-xs font-bold rounded-xl border border-gray-200"
                >
                  스킵하기
                </button>
                <button
                  onClick={handleSubmitReview}
                  className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold rounded-xl"
                >
                  평가 등록하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Simple Footer Bar */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 text-center text-xs text-gray-400 space-y-1">
          <p className="font-extrabold text-gray-500">3hours.kr • 1~3시간 단위 실시간 초단기 일자리 매칭 네트워크</p>
          <p>© 2026 3HOURS. All rights reserved. 대한민국 서울 역삼동 안심 매칭 네트워크 가맹센터.</p>
        </div>
      </footer>

      {/* --- FLOATING ROLE SWITCHER BUTTON (BOTTOM RIGHT) --- */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            const nextRole = currentRole === 'worker' ? 'employer' : 'worker';
            setCurrentRole(nextRole);
            setActiveTab('explore');
            // reset post details view
            setSelectedTimetableJobId(null);
          }}
          className={`h-14 px-4.5 rounded-full flex items-center gap-2.5 shadow-2xl text-white font-black text-xs transition-colors duration-305 ${
            currentRole === 'worker'
              ? 'bg-gray-950 hover:bg-orange-600 ring-4 ring-orange-500/10'
              : 'bg-orange-600 hover:bg-orange-700 ring-4 ring-orange-650/10'
          }`}
          title={currentRole === 'worker' ? '사장님 모드로 전환' : '대원 모드로 전환'}
        >
          {currentRole === 'worker' ? (
            <>
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-base shrink-0 shadow-inner">
                👔
              </div>
              <div className="text-left pr-1.5">
                <span className="text-[8px] text-orange-400 block font-black leading-none uppercase tracking-wider">Switch to Boss</span>
                <span className="font-extrabold text-[11px] font-sans">사장님 모드</span>
              </div>
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-base shrink-0 shadow-inner">
                🏃‍♂️
              </div>
              <div className="text-left pr-1.5">
                <span className="text-[8px] text-orange-200 block font-black leading-none uppercase tracking-wider">Switch to Crew</span>
                <span className="font-extrabold text-[11px] font-sans">대원 모드 전환</span>
              </div>
            </>
          )}
        </motion.button>
        {/* Pulsing micro notification badge */}
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-600 border-2 border-white rounded-full animate-pulse" />
      </div>
    </div>
  );
}
