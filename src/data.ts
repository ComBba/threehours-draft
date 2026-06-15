import { Job, WorkerProfile, EmployerProfile } from "./types";

export const CATEGORY_LABELS: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  cafe: { label: "카페", icon: "Coffee", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  restaurant: { label: "음식점", icon: "Utensils", color: "text-rose-600", bg: "bg-rose-50 border-rose-200" },
  convenience: { label: "편의점", icon: "Store", color: "text-purple-600", bg: "bg-purple-50 border-purple-200" },
  logistics: { label: "물류창고", icon: "Package", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
  lodging: { label: "숙박업", icon: "Bed", color: "text-cyan-600", bg: "bg-cyan-50 border-cyan-200" },
  academy: { label: "학원", icon: "GraduationCap", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
  others: { label: "기타", icon: "Sparkles", color: "text-slate-600", bg: "bg-slate-50 border-slate-200" }
};

export const INITIAL_JOBS: Job[] = [
  {
    id: "job-1",
    title: "☕ 모퉁이 카페 긴급 설거지 & 컵 세척",
    employerName: "김은경 사장님",
    employerAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    category: "cafe",
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    hourlyWage: 14000,
    totalWage: 42000,
    distanceMinutes: 4,
    description: "커피숍 피크타임 주말 반짝 밀린 식기세척기 정리 및 유리잔 전용 기계 세척을 서포트해 줄 크루를 모십니다. 손이 빠르고 시간 잘 지키시는 분 환영해요!",
    startTime: "오늘 14:00",
    estimatedHours: 3,
    locationName: "메가커피 테헤란로점 (역삼역 도보 3분)",
    latitude: 45, // percentage coordinates for visual grid
    longitude: 32,
    status: "open",
    employerRating: 4.8,
    employerCompletedCount: 38,
    requirements: ["보건증 소지 필수", "단정한 앞치마 및 운동화 준비", "유사 카페 근무 경험 우대"]
  },
  {
    id: "job-2",
    title: "🥩 돈우가 고기집 피크타임 불판 정리 & 서빙",
    employerName: "박동구 대표",
    employerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    category: "restaurant",
    imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600",
    hourlyWage: 15500,
    totalWage: 31000,
    distanceMinutes: 8,
    description: "단 선착순 1명! 저녁 단체 불판 정리가 급격히 밀려 2시간 동안 불판 나르기 및 빈 테이블 래핑(정리) 보조해 주실 분 구합니다! 고기 굽는 일은 없고 간단 잔돈 정리와 테이블 정리가 주 업무입니다.",
    startTime: "오늘 18:30",
    estimatedHours: 2,
    locationName: "돈우가 역삼본점 (역삼로 사거리 코너)",
    latitude: 68,
    longitude: 55,
    status: "open",
    employerRating: 4.9,
    employerCompletedCount: 92,
    requirements: ["체력 좋고 활발하신 분", "안전장갑 제공해 드립니다", "즉시 출근 요망"]
  },
  {
    id: "job-3",
    title: "🏪 GS25 편의점 야간 2시간 진열 보조",
    employerName: "최영민 점장",
    employerAvatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150",
    category: "convenience",
    imageUrl: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600",
    hourlyWage: 12000,
    totalWage: 24000,
    distanceMinutes: 3,
    description: "야간 배송 트럭 입고 타임(23:00~01:00) 2시간 동안 삼각김밥, 음료 전면 진열 및 분리수거 비우기를 함께 진행할 헬퍼를 구합니다. 계산은 제가 직접 하니 진열만 지원해주시면 됩니다.",
    startTime: "오늘 23:00",
    estimatedHours: 2,
    locationName: "GS25 역삼하이츠점 (르네상스 호텔 뒤편)",
    latitude: 25,
    longitude: 72,
    status: "open",
    employerRating: 4.7,
    employerCompletedCount: 15,
    requirements: ["성실하고 꼼꼼하신 분", "무거운 음료 박스 일부 적치 가능자", "편안한 복장 필수"]
  },
  {
    id: "job-4",
    title: "📦 CJ대한통운 소형 택배 송장 부착 & 분류",
    employerName: "이철우 소장",
    employerAvatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150",
    category: "logistics",
    imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600",
    hourlyWage: 16000,
    totalWage: 48000,
    distanceMinutes: 12,
    description: "반짝 3시간 근무! 소형 의류 패키지 박스에 주소라벨 스티커를 부착하고, 권역별 플라스틱 바구니에 담아주기만 하는 아주 단순하고 쾌적한 실내 창고 알바입니다. 초보자도 5분 배우면 바로 수행합니다.",
    startTime: "오늘 15:00",
    estimatedHours: 3,
    locationName: "역삼1동 제3소분매장 B공간",
    latitude: 75,
    longitude: 20,
    status: "open",
    employerRating: 4.6,
    employerCompletedCount: 124,
    requirements: ["라벨 기계를 세심히 보실 분", "가벼운 택배 위주 (허리 부담 無)", "운동화 착용 요망"]
  },
  {
    id: "job-5",
    title: "🏨 오즈 부티크 호텔 객실 정리 침대 정리 피트 헬퍼",
    employerName: "강민우 지배인",
    employerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    category: "lodging",
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600",
    hourlyWage: 15000,
    totalWage: 45000,
    distanceMinutes: 15,
    description: "퇴실 피크 시간대에 객실 린넨 수거 및 이불커버 씌우기 보조해주실 분 구합니다. 전문 클리너 이모님과 2인 1조로 움직이기 때문에 무서워할 거 전혀 없습니다. 단순 보조 역할입니다.",
    startTime: "오늘 12:00",
    estimatedHours: 3,
    locationName: "오즈 호텔 역삼점 (서초동 경계 부근)",
    latitude: 35,
    longitude: 85,
    status: "open",
    employerRating: 4.9,
    employerCompletedCount: 52,
    requirements: ["신속함 및 센스 우대", "깔끔하고 주인의식 있는 분 고대", "경험자 완전 우대"]
  }
];

export const INITIAL_WORKER: WorkerProfile = {
  name: "이지훈 (크루)",
  avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
  phoneVerified: true,
  bankVerified: true,
  bankName: "카카오뱅크",
  accountNumber: "3333-01-234559",
  attendanceRate: 100,
  tardinessRate: 0,
  completedCount: 18,
  rating: 4.95
};

export const INITIAL_EMPLOYER: EmployerProfile = {
  name: "김민혁 (사장님)",
  businessName: "카페 테라 역삼점",
  businessNo: "211-12-89472",
  phoneVerified: true,
  businessVerified: true,
  paymentReliability: 100,
  rating: 4.88,
  responseSpeed: "3분 이내 (즉시 응답)"
};
