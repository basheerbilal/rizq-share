export enum UserRole {
  ADMIN = 'ADMIN',
  DONOR = 'DONOR',
  RECEIVER = 'RECEIVER',
  VOLUNTEER = 'VOLUNTEER',
  GUEST = 'GUEST'
}

export enum UserStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum FoodStatus {
  PENDING = 'PENDING',
  CLAIMED = 'CLAIMED',
  VOLUNTEER_ASSIGNED = 'VOLUNTEER_ASSIGNED',
  PICKUP_STARTED = 'PICKUP_STARTED',
  COLLECTED = 'COLLECTED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface FoodListing {
  id: string;
  donorId: string;
  donorName: string;
  donorPhone?: string;
  dishName: string;
  quantity: string;
  location: string;
  lastPickupTime: string;
  status: FoodStatus;
  otp?: string; // 4-digit pickup code
  qrToken?: string; // QR code token string
  claimedBy?: string;
  claimedByName?: string;
  claimedByPhone?: string;
  claimedByAddress?: string;
  volunteerId?: string;
  volunteerName?: string;
  volunteerPhone?: string;
  freshnessScore?: number; // 0-100% AI freshness rating
  cookedHoursAgo?: number;
  lat?: number;
  lng?: number;
  createdAt: number;
}

export interface UserPreferences {
  locations: string[];
  foodTypes: string[];
  emailNotifications: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  verified: boolean;
  status: UserStatus;
  email?: string;
  phone?: string;
  address?: string;
  password?: string;
  organizationType?: string;
  karmaPoints?: number;
  badge?: 'Bronze Hero' | 'Silver Shield' | 'Gold Guardian' | 'Platinum Rescue Legend';
  completedRescues?: number;
  preferences?: UserPreferences;
}

export interface Donation {
  id: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  amount: number;
  type: 'ZAKAT' | 'SADAQAH' | 'GENERAL';
  method: string;
  trxId: string;
  status: 'PENDING' | 'APPROVED';
  createdAt: number;
}
