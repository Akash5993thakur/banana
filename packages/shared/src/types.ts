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
  basePrice: number;
  durationMinutes: number;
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
  basePrice: number;
  pincode: string;
  addressLine: string;
  scheduledAt: number;
  status: BookingStatus;
  declinedWorkerIds: string[];
  createdAt: number;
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
