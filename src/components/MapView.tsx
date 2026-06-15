import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Compass, Check } from 'lucide-react';
import { Job } from '../types';
import { CATEGORY_LABELS } from '../data';

interface MapViewProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onApplyJob: (jobId: string) => void;
  activeCategory: string;
}

export default function MapView({ jobs, onSelectJob, onApplyJob, activeCategory }: MapViewProps) {
  const [radius, setRadius] = useState<number>(3); // 1km, 3km, 5km, 10km
  const [selectedPin, setSelectedPin] = useState<Job | null>(null);

  // Filter jobs by distance mapping
  const radiusToMinutesLimitValue: Record<number, number> = {
    1: 4,   // Under 4 mins walk
    3: 8,   // Under 8 mins walk
    5: 12,  // Under 12 mins walk
    10: 99  // Unlimited
  };

  const filteredJobs = jobs.filter(job => {
    // 1. Status must be open or applied (so we can view applied status on pin too)
    if (job.status !== 'open' && job.status !== 'applied') return false;
    
    // 2. Category filter
    if (activeCategory !== 'all' && job.category !== activeCategory) return false;

    // 3. Distance filter
    const maxMinutes = radiusToMinutesLimitValue[radius];
    return job.distanceMinutes <= maxMinutes;
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden relative flex flex-col md:flex-row h-[500px] md:h-[580px]">
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 p-5 flex flex-col justify-between z-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-orange-600 animate-spin" style={{ animationDuration: '8s' }} />
            <h3 className="font-extrabold text-gray-900 text-lg tracking-tight">주변 일자리 탐색</h3>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed mb-5">
            현재 위치 <span className="font-bold text-gray-700">서울 역삼 사거리</span> 주변 1~3시간 내외의 긴급 일자리입니다.
          </p>

          {/* Radius selector */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-4">
            <label className="text-xs font-bold text-gray-700 flex justify-between mb-2">
              <span>내 주변 반경 필터</span>
              <span className="text-orange-600 bg-orange-50 px-2 py-0.5 rounded text-[10px] font-mono font-black">{radius}km</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {[1, 3, 5, 10].map(r => (
                <button
                  key={r}
                  onClick={() => {
                    setRadius(r);
                    setSelectedPin(null);
                  }}
                  className={`text-xs font-bold py-1.5 rounded-lg border transition-all ${
                    radius === r
                      ? 'bg-orange-600 border-orange-600 text-white'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {r}km
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">
              * {radius === 1 ? '도보 5분 이내' : radius === 3 ? '도보 10분 이내' : radius === 5 ? '도보 15분 이내' : '반경 전체'} 알바 조회 중
            </p>
          </div>

          {/* Stats count */}
          <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 flex items-center justify-between">
            <div className="text-xs text-orange-850 font-medium">검색된 긴급 공고</div>
            <div className="text-sm font-black text-orange-600">{filteredJobs.length}건</div>
          </div>
        </div>

        <div className="hidden md:block text-[11px] text-gray-400 leading-normal">
          💡 지도의 마커를 클릭하면 일자리의 기하적 위치와 실시간 급여를 확인하고 1초 만에 지원할 수 있습니다!
        </div>
      </div>

      {/* Main Map Container */}
      <div className="flex-1 bg-gray-100 relative overflow-hidden flex items-center justify-center">
        {/* Mock Map Grid lines */}
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-gray-100" style={{ backgroundImage: "radial-gradient(#d1d5db 2px, transparent 2px)", backgroundSize: "32px 32px" }}>
        </div>

        {/* Central user location beacon */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <div className="relative flex items-center justify-center">
            {/* Pulsing rings */}
            <span className="absolute inline-flex h-12 w-12 rounded-full bg-orange-400 opacity-25 animate-ping" />
            <span className="absolute inline-flex h-20 w-20 rounded-full bg-orange-400 opacity-10 animate-ping" style={{ animationDelay: '0.5s' }} />
            <div className="w-5 h-5 bg-orange-600 rounded-full border-2 border-white shadow-md flex items-center justify-center" />
            <div className="absolute top-6 bg-gray-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm border border-gray-800 flex items-center gap-1">
              <Navigation className="w-2.5 h-2.5 fill-current text-orange-400 mr-0.5" /> 내 위치 (테헤란로)
            </div>
          </div>
        </div>

        {/* Dynamic Job Pins */}
        {filteredJobs.map(job => {
          const isSelected = selectedPin?.id === job.id;

          return (
            <button
              key={job.id}
              onClick={() => setSelectedPin(job)}
              style={{
                top: `${job.latitude}%`,
                left: `${job.longitude}%`
              }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 focus:outline-none z-20 group"
            >
              <div className="relative flex flex-col items-center">
                {/* Micro Price / Category badge above pin */}
                <div
                  className={`px-1.5 py-0.5 rounded-lg text-[9px] font-black transition-all shadow border ${
                    isSelected
                      ? 'bg-orange-600 border-orange-700 text-white scale-110 z-35'
                      : 'bg-white border-gray-300 text-gray-800 group-hover:scale-105'
                  }`}
                >
                  {job.status === 'applied' ? '지원됨' : `${(job.hourlyWage / 1000).toFixed(1)}k`}
                </div>

                {/* Pin pinpointer */}
                <div className="relative">
                  <MapPin
                    className={`w-7 h-7 filter drop-shadow-md transition-all ${
                      isSelected
                        ? 'text-orange-600 scale-125'
                        : job.status === 'applied'
                        ? 'text-green-500'
                        : 'text-gray-750'
                    }`}
                    style={{ fill: isSelected ? '#ea580c' : 'white' }}
                  />
                  {/* Miniature category visual badge */}
                  <div className="absolute inset-0 flex items-center justify-center pb-1">
                    <span className="text-[7px] font-bold text-gray-900 pointer-events-none">
                      {job.category === 'cafe' ? '☕' : job.category === 'restaurant' ? '🥩' : job.category === 'convenience' ? '🏪' : '📦'}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}

        {/* Interactive Floating Card Overlay */}
        <AnimatePresence>
          {selectedPin && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="absolute bottom-5 left-5 right-5 md:left-auto md:right-5 md:w-96 bg-white text-gray-900 rounded-2xl border border-gray-200 shadow-2xl p-5 z-30 flex flex-col gap-3"
            >
              {/* Card top */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="bg-orange-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                    3hours 크루 추천
                  </span>
                  <span className="text-gray-500 text-xs flex items-center gap-1">
                    🚩 {selectedPin.distanceMinutes}분 거리 ({selectedPin.distanceMinutes * 80}m)
                  </span>
                </div>
                <button
                  onClick={() => setSelectedPin(null)}
                  className="text-gray-400 hover:text-gray-900 font-mono text-sm leading-none p-1"
                >
                  ✕
                </button>
              </div>

              {/* Title & Shop Details */}
              <div>
                <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{selectedPin.title}</h4>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span>{selectedPin.employerName}</span>
                  <span>•</span>
                  <span className="text-orange-600 font-bold">평점 {selectedPin.employerRating} ★</span>
                </div>
              </div>

              {/* Salary info row */}
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-center">
                <div>
                  <div className="text-[10px] text-gray-400 uppercase font-bold">시간당 시급</div>
                  <div className="text-sm font-black text-orange-600">
                    {selectedPin.hourlyWage.toLocaleString()}원
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-400 uppercase font-bold">총 급여 ({selectedPin.estimatedHours}h)</div>
                  <div className="text-sm font-black text-gray-900">
                    {selectedPin.totalWage.toLocaleString()}원
                  </div>
                </div>
              </div>

              {/* Bottom operational tools */}
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={() => {
                    onSelectJob(selectedPin);
                  }}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl py-2.5 text-xs font-bold transition-all text-center border border-gray-200"
                >
                  세부 정보
                </button>

                {selectedPin.status === 'applied' ? (
                  <button
                    disabled
                    className="flex-1 bg-gray-100 text-gray-400 rounded-xl py-2.5 text-xs font-black border border-gray-200 flex items-center justify-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 text-green-500" /> 지원완료
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onApplyJob(selectedPin.id);
                      // Update pin status locally
                      setSelectedPin({
                        ...selectedPin,
                        status: 'applied'
                      });
                    }}
                    className="flex-1 bg-orange-600 hover:bg-orange-700 text-white rounded-xl py-2.5 text-xs font-black shadow-lg shadow-orange-600/10 transition-all text-center"
                  >
                    1초 즉시 지원
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
