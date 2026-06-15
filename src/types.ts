export type JobCategory = 'cafe' | 'restaurant' | 'convenience' | 'logistics' | 'lodging' | 'academy' | 'others';

export interface Job {
  id: string;
  title: string;
  employerName: string;
  employerAvatar: string;
  category: JobCategory;
  imageUrl: string;
  hourlyWage: number;
  totalWage: number;
  distanceMinutes: number; // e.g. 7 (minutes walk)
  description: string;
  startTime: string; // e.g., "18:00" or "오늘 18:00"
  estimatedHours: number; // 1 to 3 hours
  locationName: string;
  latitude: number; // relative map coordinate, e.g. 37.5665 Y-axis relative offsets
  longitude: number; // relative map coordinate, e.g. 126.9780 X-axis relative offsets
  status: 'open' | 'applied' | 'accepted' | 'working' | 'completed';
  employerRating: number;
  employerCompletedCount: number;
  requirements: string[];
}

export interface WorkerProfile {
  name: string;
  avatar: string;
  phoneVerified: boolean;
  bankVerified: boolean;
  bankName: string;
  accountNumber: string;
  // Reputation Scores
  attendanceRate: number; // e.g. 100 (%)
  tardinessRate: number;  // e.g. 0 (%)
  completedCount: number; // e.g. 24
  rating: number;         // e.g. 4.9
}

export interface EmployerProfile {
  name: string;
  businessName: string;
  businessNo: string; // e.g. "120-00-12345"
  phoneVerified: boolean;
  businessVerified: boolean;
  // Reputation Scores
  paymentReliability: number; // e.g. 100 (%)
  rating: number;             // e.g. 4.8
  responseSpeed: string;      // e.g. "즉시 (3분 이내)"
}

export interface ChatMessage {
  id: string;
  sender: 'worker' | 'employer';
  text: string;
  timestamp: string; // "18:01"
  type: 'text' | 'location' | 'checkin' | 'checkout' | 'settlement' | 'system';
  metadata?: {
    latitude?: number;
    longitude?: number;
    locationName?: string;
    amount?: number;
    checkInTime?: string;
  };
}

export interface Chat {
  id: string;
  jobId: string;
  workerName: string;
  workerAvatar: string;
  employerName: string;
  employerAvatar: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
}
