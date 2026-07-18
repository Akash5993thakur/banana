export type UserRole = 'customer' | 'worker';

export type ServiceCategory =
  | 'electrician'
  | 'plumber'
  | 'carpenter'
  | 'painter'
  | 'cleaning'
  | 'appliance_repair'
  | 'other';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
  // Worker-only fields
  skills?: ServiceCategory[];
  isAvailable?: boolean;
}

export interface JobRequest {
  id: string;
  customerId: string;
  category: ServiceCategory;
  description: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  workerId?: string;
  createdAt: number;
  address?: string;
}
