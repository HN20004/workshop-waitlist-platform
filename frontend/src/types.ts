export interface WorkshopStatus {
  id: number;
  title: string;
  capacity: number;
  confirmed_count: number;
  waitlist_count: number;
  is_full: boolean;
}

export interface RegisterRequest {
  full_name: string;
  phone: string;
}

export type RegistrationStatus = 'CONFIRMED' | 'WAITLIST' | 'CANCELLED';

export interface RegistrationResponse {
  id: number;
  full_name: string;
  phone: string;
  status: RegistrationStatus;
  cancellation_token: string;
  waitlist_position: number | null;
  created_at: string;
}

  export interface LocalRegistration {
    token: string;
    fullName: string;
    phone: string;
    status: RegistrationStatus;
    createdAt: string;
    waitlistPosition?: number | null;
  }
