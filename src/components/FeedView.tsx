import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, MapPin, Calendar, ArrowUpDown, ShieldCheck } from 'lucide-react';
import { Job } from '../types';
import { CATEGORY_LABELS } from '../data';

interface FeedViewProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onApplyJob: (jobId: string) => void;
  activeCategory: string;
  onChangeCategory: (category: string) => void;
}

type SortType = 'distance' | 'wage' | 'time';

export default function FeedView({
  jobs,
  onSelectJob,
  onApplyJob,
  activeCategory,
  onChangeCategory
}: FeedViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState<SortType>('distance');

  // Filter jobs based on category and search query
  const filteredJobs = jobs.filter(job => {
    // 1. Category
    if (activeCategory !== 'all' && job.category !== activeCategory) return false;
    
    // 2. Search query matches title, employer name, or description
    const q = searchQuery.toLowerCase();
    const matchesQuery = 
      job.title.toLowerCase().includes(q) ||
      job.employerName.toLowerCase().includes(q) ||
      job.locationName.toLowerCase().includes(q) ||
      job.description.toLowerCase().includes(q);

    return matchesQuery;
  });

  // Sort jobs based on type
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortType === 'distance') {
      return a.distanceMinutes - b.distanceMinutes; // closest first
    } else if (sortType === 'wage') {
      return b.hourlyWage - a.hourlyWage; // highest first
    } else if (sortType === 'time') {
      // simpler sort by hours
      return b.estimatedHours - a.estimatedHours;
    }
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* Search & Sort Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="동네 이름이나 카페, 설거지 알바 등 검색..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white text-gray-800 placeholder-gray-400 transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 font-bold text-xs"
            >
              지우기
            </button>
          )}
        </div>

        {/* Sort triggers */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <span className="text-xs text-gray-400 font-bold whitespace-nowrap mr-1 flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> 정렬:
          </span>
          
          {(
            [
              { id: 'distance', label: '가까운순 (도보)' },
              { id: 'wage', label: '고수익순 (시급)' },
              { id: 'time', label: '근무시간순' }
            ] as const
          ).map(opt => (
            <button
              key={opt.id}
              onClick={() => setSortType(opt.id)}
              className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition-all whitespace-nowrap ${
                sortType === opt.id
                  ? 'bg-orange-600 border-orange-600 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Instagram-Style Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedJobs.length > 0 ? (
          sortedJobs.map((job, index) => {
            const categoryDetail = CATEGORY_LABELS[job.category] || CATEGORY_LABELS.others;
            const hasApplied = job.status === 'applied' || job.status === 'accepted' || job.status === 'working' || job.status === 'completed';

            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all duration-300 relative"
              >
                {/* Visual Cover Header */}
                <div className="h-44 w-full overflow-hidden relative bg-gray-100">
                  <img
                    src={job.imageUrl}
                    alt={job.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out opacity-90"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Category Pill Overlays */}
                  <div className="absolute top-3 left-3 flex gap-1.5 items-center">
                    <span className="bg-orange-600 text-white border border-transparent backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1">
                      {categoryDetail.label}
                    </span>
                    <span className="bg-gray-950/85 text-white border border-transparent backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold">
                      🏃‍♂️ {job.distanceMinutes}분
                    </span>
                  </div>

                  {/* Immediate Hour Banner */}
                  <div className="absolute bottom-3 right-3 bg-black text-white text-[10px] font-black px-2.5 py-1 rounded-md shadow-md flex items-center gap-1 uppercase">
                    ⏰ {job.estimatedHours}시간 초단기 알바
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Boss profile line */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={job.employerAvatar}
                          alt={job.employerName}
                          className="w-5 h-5 rounded-full object-cover border border-gray-200"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-xs text-gray-500 font-bold truncate max-w-[130px]">
                          {job.employerName}
                        </span>
                        <span className="text-[10px] text-orange-600 font-black flex items-center gap-0.5">
                          ⭐ {job.employerRating}
                        </span>
                      </div>
                      
                      {/* Safety verified badge */}
                      <div className="text-[9px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-green-100">
                        <ShieldCheck className="w-3 h-3 text-green-500 fill-current" /> 보증완료
                      </div>
                    </div>

                    {/* Job Title */}
                    <h4
                      onClick={() => onSelectJob(job)}
                      className="font-bold text-gray-900 leading-snug group-hover:text-orange-600 transition-colors cursor-pointer text-base line-clamp-2"
                    >
                      {job.title}
                    </h4>

                    {/* Core details mapping */}
                    <div className="mt-3.5 space-y-1.5 text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 whitespace-nowrap" />
                        <span className="truncate">{job.locationName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>시작 시간: <strong className="text-gray-700">{job.startTime}</strong></span>
                      </div>
                    </div>

                    {/* Description excerpt */}
                    <p className="text-xs text-gray-400 leading-relaxed mt-3 line-clamp-2 italic">
                      "{job.description}"
                    </p>
                  </div>

                  {/* Pricing / CTA section at card bottom */}
                  <div className="mt-5 border-t border-gray-100 pt-4">
                    {/* Pricing grid */}
                    <div className="flex items-center justify-between mb-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      <div>
                        <div className="text-[9px] text-gray-400 font-bold uppercase tracking-tight">지급 시급</div>
                        <div className="text-[13px] font-black text-gray-500">{job.hourlyWage.toLocaleString()}원</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] text-gray-400 font-bold uppercase tracking-tight">총 보장급여</div>
                        <div className="text-base font-black text-orange-600">{job.totalWage.toLocaleString()}원</div>
                      </div>
                    </div>

                    {/* Active dynamic button */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => onSelectJob(job)}
                        className="flex-1 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 rounded-xl py-2.5 text-xs font-bold transition-all text-center"
                      >
                        상세 정보
                      </button>

                      {hasApplied ? (
                        <button
                          disabled
                          className="flex-[2] bg-gray-50 text-gray-400 rounded-xl py-2.5 text-xs font-black border border-gray-200 flex items-center justify-center gap-1.5"
                        >
                          ✓ 지원완료
                        </button>
                      ) : (
                        <button
                          onClick={() => onApplyJob(job.id)}
                          className="flex-[2] bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl py-2.5 text-xs shadow-md shadow-orange-600/10 transition-all hover:scale-[1.01] active:translate-y-0.5"
                        >
                          1초 즉시 지원
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-full bg-gray-50 border border-gray-250 rounded-2xl p-12 text-center text-gray-500">
            <Search className="w-10 h-10 text-gray-400 mx-auto mb-3 animate-bounce" />
            <div className="font-bold text-gray-700 font-sans">해당 필터에 매칭되는 초단기 검색 결과가 없습니다.</div>
            <div className="text-xs text-gray-400 mt-1">질의를 변경하거나 검색 반경을 더 넓혀 다른 일자리를 탐색하세요.</div>
          </div>
        )}
      </div>
    </div>
  );
}
