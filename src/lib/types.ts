export const USER_ROLES = ["admin", "donor", "volunteer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const DONATION_STATUSES = [
  "pending",
  "in-progress",
  "done",
  "canceled",
] as const;
export type DonationStatus = (typeof DONATION_STATUSES)[number];

export interface LifelineUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  phone?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  address?: string;
  isBlocked?: boolean;
  isDonorPublic?: boolean;
}

export interface DonationRequest {
  id?: string;
  _id?: string;
  recipientName?: string;
  bloodGroup?: string;
  hospital?: string;
  district?: string;
  upazila?: string;
  donationDate?: string;
  details?: string;
  description?: string;
  assignedVolunteerId?: string | null;
  status?: DonationStatus;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export function isDonationStatus(value: unknown): value is DonationStatus {
  return DONATION_STATUSES.some((status) => status === value);
}

export interface Donor {
  id?: string;
  _id?: string;
  name?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  availability?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalDonationRequests: number;
  pendingDonationRequests: number;
  totalFunding: number | null;
}

export interface ManagedUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  isBlocked?: boolean;
  status?: string;
  createdAt?: string | Date;
}

export function parseUserRole(value: unknown): UserRole | undefined {
  return USER_ROLES.find((role) => role === value);
}
