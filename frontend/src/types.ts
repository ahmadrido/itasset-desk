export type Role = 'Admin' | 'Staff';
export type AssetCategory = 'Laptop' | 'Router' | 'Printer' | 'Monitor' | 'Server' | 'Other';
export type AssetStatus = 'Available' | 'InUse' | 'UnderMaintenance' | 'Retired';
export type AssetCondition = 'Good' | 'Fair' | 'Poor';
export type TicketPriority = 'Low' | 'Medium' | 'High';
export type TicketStatus = 'Open' | 'InProgress' | 'Resolved';

export interface AuthUser { id: number; fullName: string; email: string; role: Role }
export interface AuthResponse { token: string; expiresAt: string; user: AuthUser }

export interface Asset {
  id: number;
  code: string;
  name: string;
  category: AssetCategory;
  brand: string | null;
  location: string;
  status: AssetStatus;
  condition: AssetCondition;
  assignedTo: string | null;
  purchaseDate: string | null;
  notes: string | null;
  openTicketCount: number;
}

export interface AssetPayload {
  code: string;
  name: string;
  category: AssetCategory | '';
  brand: string | null;
  location: string;
  status: AssetStatus | '';
  condition: AssetCondition | '';
  assignedTo: string | null;
  purchaseDate: string | null;
  notes: string | null;
}

export interface Ticket {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  reportedById: number;
  reportedByName: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TicketPayload {
  assetId: number;
  title: string;
  description: string;
  priority: TicketPriority | '';
}

export const CATEGORIES: AssetCategory[] = ['Laptop', 'Router', 'Printer', 'Monitor', 'Server', 'Other'];
export const ASSET_STATUSES: AssetStatus[] = ['Available', 'InUse', 'UnderMaintenance', 'Retired'];
export const CONDITIONS: AssetCondition[] = ['Good', 'Fair', 'Poor'];
export const PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High'];
export const TICKET_STATUSES: TicketStatus[] = ['Open', 'InProgress', 'Resolved'];

export const LABELS = {
  category: { Laptop: 'Laptop', Router: 'Router', Printer: 'Printer', Monitor: 'Monitor', Server: 'Server', Other: 'Lainnya' } as Record<AssetCategory, string>,
  assetStatus: { Available: 'Tersedia', InUse: 'Dipakai', UnderMaintenance: 'Dalam perbaikan', Retired: 'Nonaktif' } as Record<AssetStatus, string>,
  condition: { Good: 'Baik', Fair: 'Cukup', Poor: 'Buruk' } as Record<AssetCondition, string>,
  priority: { Low: 'Rendah', Medium: 'Sedang', High: 'Tinggi' } as Record<TicketPriority, string>,
  ticketStatus: { Open: 'Open', InProgress: 'In Progress', Resolved: 'Resolved' } as Record<TicketStatus, string>,
};
