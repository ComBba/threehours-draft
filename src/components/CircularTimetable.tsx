import React, { useMemo } from 'react';
import { Job } from '../types';
import { Clock, HelpCircle, Sparkles } from 'lucide-react';
import { CATEGORY_LABELS } from '../data';

interface CircularTimetableProps {
  jobs: Job[];
  selectedJobId: string | null;
  onSelectJob: (job: Job) => void;
  currentHour: number; // e.g. 15.5 for 15:30
}

export default function CircularTimetable({
  jobs,
  selectedJobId,
  onSelectJob,
  currentHour = 14.5
}: CircularTimetableProps) {
  const size = 300;
  const center = size / 2;
  const radiusClock = 110;
  const radiusArc = 88;
  const radiusLabel = 130;

  // Helper to convert 24-hour decimal to Cartesian angles
  const hourToPolar = (hour: number, radius: number) => {
    // 24 hours maps to 360 degrees. 00:00 starts at top (-90 degrees)
    const angleInRadians = ((hour / 24) * 360 - 90) * (Math.PI / 180);
    return {
      x: center + radius * Math.cos(angleInRadians),
      y: center + radius * Math.sin(angleInRadians)
    };
  };

  // Helper to construct SVG arc path for a duration
  const getArcPath = (start: number, duration: number, r: number) => {
    const end = (start + duration) % 24;
    const startPt = hourToPolar(start, r);
    const endPt = hourToPolar(end, r);
    const largeArc = duration > 12 ? 1 : 0;
    
    return `M ${startPt.x} ${startPt.y} A ${r} ${r} 0 ${largeArc} 1 ${endPt.x} ${endPt.y}`;
  };

  // Extract starting hour from startTime string (e.g., "18:00" -> 18, "오늘 15:00" -> 15)
  const parsedJobs = useMemo(() => {
    return jobs.map(job => {
      let startH = 14; // Default fallback
      const timeMatch = job.startTime.match(/(\d{2}):(\d{2})/);
      if (timeMatch) {
        startH = parseInt(timeMatch[1], 10) + parseInt(timeMatch[2], 10) / 60;
      } else if (job.startTime.includes("즉시출근")) {
        startH = currentHour;
      }
      return {
        ...job,
        startH,
        endH: (startH + job.estimatedHours) % 24
      };
    });
  }, [jobs, currentHour]);

  // Generates 12 ticks/labels around the clock (every 2 hours)
  const hourLabels = useMemo(() => {
    const labels = [];
    for (let h = 0; h < 24; h += 2) {
      const pt = hourToPolar(h, radiusLabel);
      labels.push({ hour: h, ...pt });
    }
    return labels;
  }, []);

  // Generates tiny 24 tick lines
  const clockTicks = useMemo(() => {
    const ticks = [];
    for (let h = 0; h < 24; h++) {
      const outer = hourToPolar(h, radiusClock + 4);
      const inner = hourToPolar(h, radiusClock - 4);
      ticks.push({ h, outer, inner });
    }
    return ticks;
  }, []);

  return (
    <div id="circular-timetable-section" className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm text-center flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-2">
        <label className="text-[10px] tracking-wider text-gray-400 font-bold uppercase flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-orange-600 animate-pulse" /> 24H 실시간 시간표 (24H Circular Clock)
        </label>
        <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full text-[9px] text-[#ea580c] font-black">
          <span className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-ping" />
          실시간 긴급
        </div>
      </div>

      <p className="text-xs text-gray-500 leading-normal mb-5 max-w-xs mx-auto">
        오늘 하루 24시간 중 원하시는 시간 블록의 <strong>아이콘 노드</strong>를 누르시면 일자리를 즉시 필터하여 볼 수 있습니다.
      </p>

      {/* SVG Canvas dial representation */}
      <div className="relative w-[300px] h-[300px] flex items-center justify-center my-2 select-none">
        
        {/* Core background glowing element */}
        <div className="absolute w-[210px] h-[210px] rounded-full bg-orange-50/20 blur-xl pointer-events-none" />

        <svg width={size} height={size} className="overflow-visible">
          {/* Outer ring */}
          <circle
            cx={center}
            cy={center}
            r={radiusClock}
            fill="none"
            stroke="#f3f4f6"
            strokeWidth="2"
          />

          {/* Innermost separator ring */}
          <circle
            cx={center}
            cy={center}
            r={radiusArc - 10}
            fill="none"
            stroke="#f9fafb"
            strokeWidth="1"
          />

          {/* Clock Ticks */}
          {clockTicks.map(t => (
            <line
              key={t.h}
              x1={t.inner.x}
              y1={t.inner.y}
              x2={t.outer.x}
              y2={t.outer.y}
              stroke={t.h % 6 === 0 ? '#d1d5db' : '#f3f4f6'}
              strokeWidth={t.h % 6 === 0 ? '2' : '1'}
            />
          ))}

          {/* Hour Labels */}
          {hourLabels.map(lbl => (
            <text
              key={lbl.hour}
              x={lbl.x}
              y={lbl.y}
              fill="#9ca3af"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="bold"
              textAnchor="middle"
              alignmentBaseline="middle"
            >
              {String(lbl.hour).padStart(2, '0')}:00
            </text>
          ))}

          {/* Active Job Arcs plotted on the Circle */}
          {parsedJobs.map(job => {
            const isSelected = selectedJobId === job.id;
            const categoryDetail = CATEGORY_LABELS[job.category] || CATEGORY_LABELS.others;
            
            // Generate elegant colors based on category
            const strokeColor = job.status === 'applied' ? '#22c55e' : '#ea580c';
            const midHour = (job.startH + job.estimatedHours / 2) % 24;
            const pinPosition = hourToPolar(midHour, radiusArc);

            return (
              <g key={job.id} className="cursor-pointer group" onClick={() => onSelectJob(job)}>
                {/* Visual Glow underlay for the active sector */}
                <path
                  d={getArcPath(job.startH, job.estimatedHours, radiusArc)}
                  fill="none"
                  stroke={isSelected ? strokeColor : '#ea580c'}
                  strokeWidth={isSelected ? '14' : '8'}
                  strokeLinecap="round"
                  opacity={isSelected ? '0.35' : '0.1'}
                  className="transition-all duration-300"
                />

                {/* Base crisp arc */}
                <path
                  d={getArcPath(job.startH, job.estimatedHours, radiusArc)}
                  fill="none"
                  stroke={isSelected ? strokeColor : '#ea580c'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity={isSelected ? '0.9' : '0.6'}
                  className="transition-all duration-300 group-hover:opacity-100"
                />

                {/* Interactive Dot Node on Clock circumference */}
                <g filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.1))">
                  <circle
                    cx={pinPosition.x}
                    cy={pinPosition.y}
                    r={isSelected ? 16 : 13}
                    fill={isSelected ? '#111827' : '#ffffff'}
                    stroke={isSelected ? strokeColor : '#e5e7eb'}
                    strokeWidth={isSelected ? 3 : 2}
                    className="transition-all duration-300 group-hover:scale-110"
                  />
                  <text
                    x={pinPosition.x}
                    y={pinPosition.y}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    fontSize={isSelected ? "11" : "9"}
                    className="select-none pointer-events-none"
                  >
                    {job.category === 'cafe' ? '☕' : job.category === 'restaurant' ? '🥩' : job.category === 'convenience' ? '🏪' : job.category === 'logistics' ? '📦' : '✨'}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Simulated Live Current Time sweep hand */}
          <g>
            {(() => {
              const currentPt = hourToPolar(currentHour, radiusClock - 20);
              return (
                <>
                  {/* Glowing core hand */}
                  <line
                    x1={center}
                    y1={center}
                    x2={currentPt.x}
                    y2={currentPt.y}
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                    opacity="0.8"
                  />
                  <circle
                    cx={currentPt.x}
                    cy={currentPt.y}
                    r="4"
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </>
              );
            })()}
          </g>

          {/* Central hub sticker */}
          <circle
            cx={center}
            cy={center}
            r="16"
            fill="#ffffff"
            stroke="#f3f4f6"
            strokeWidth="3"
            filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.05))"
          />
          <text
            x={center}
            y={center}
            textAnchor="middle"
            alignmentBaseline="middle"
            fontSize="9"
            fontWeight="black"
            fill="#ea580c"
            className="font-mono"
          >
            3HR
          </text>
        </svg>

        {/* Floating current simulated clock label */}
        <div className="absolute top-[46%] left-1/2 transform -translate-x-1/2 bg-slate-900 border border-slate-800 text-white text-[10px] font-mono py-0.5 px-2 rounded-full font-black shadow-sm flex items-center gap-1 pointer-events-none">
          <span>{String(Math.floor(currentHour)).padStart(2, '0')}:{String(Math.round((currentHour % 1) * 60)).padStart(2, '0')} PM</span>
        </div>
      </div>

      {/* Mini Color Legend */}
      <div className="flex items-center justify-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-orange-600 rounded-full" />
          <span className="text-[10px] text-gray-500 font-bold">지원대기 일자리</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-green-500 rounded-full" />
          <span className="text-[10px] text-gray-500 font-bold">지원완료 일자리</span>
        </div>
      </div>
    </div>
  );
}
