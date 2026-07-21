export type UserRole = 'customer' | 'worker';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
  // Worker-only fields
  skills?: string[]; // Category ids
  servicePincodes?: string[];
  isAvailable?: boolean;
  avgRating?: number;
  totalJobs?: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  durationLabel: string; // e.g. "30–45 min" — display string
  price: number;
}

export interface Address {
  id: string;
  customerId: string;
  label: string; // "Home", "Work"
  addressLine: string;
  pincode: string;
  isDefault?: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  isActive: boolean;
}

export type BookingStatus =
  | 'requested' // created, no worker assigned yet
  | 'matched' // worker assigned, awaiting their accept/decline
  | 'accepted' // worker accepted
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Booking {
  id: string;
  customerId: string;
  workerId: string | null;
  categoryId: string;
  categoryName: string;
  serviceId: string;
  serviceName: string;
  price: number;
  pincode: string;
  addressLine: string;
  scheduledAt: number;
  status: BookingStatus;
  declinedWorkerIds: string[];
  createdAt: number;
  completedAt?: number;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  workerId: string;
  rating: number;
  comment: string;
  createdAt: number;
}
