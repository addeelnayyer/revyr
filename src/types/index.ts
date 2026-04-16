export type CallStatus = 'answered' | 'missed' | 'voicemail';
export type CallDirection = 'inbound' | 'outbound';

export interface Call {
  id: string;
  callerName: string;
  callerNumber: string;
  calleeName: string;
  calleeNumber: string;
  direction: CallDirection;
  status: CallStatus;
  duration: number; // seconds
  startedAt: string; // ISO date
  userId: string;
  deviceId: string;
  hasRecording: boolean;
}

export interface TranscriptSegment {
  speaker: string;
  text: string;
  startTime: number; // seconds
  endTime: number;
}

export interface CallDetail extends Call {
  endedAt: string;
  recordingUrl: string | null;
  transcript: TranscriptSegment[];
  notes: string;
  crmContactId: string | null;
  crmProvider: string | null;
}

export type UserRole = 'admin' | 'manager' | 'agent';
export type UserStatus = 'active' | 'inactive';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl: string | null;
  callCount: number;
  department: string;
}

export interface UserDetail extends User {
  phone: string;
  extension: string;
  recentCalls: Call[];
  assignedDevices: Device[];
  joinedAt: string;
  lastActiveAt: string;
  avgCallDuration: number;
  totalCallMinutes: number;
}

export type DeviceType = 'desk-phone' | 'softphone' | 'mobile';
export type DeviceStatus = 'online' | 'offline' | 'unregistered';

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  assignedUserId: string | null;
  assignedUserName: string | null;
  model: string;
  ipAddress: string | null;
  lastSeenAt: string | null;
}

export type CrmProvider = 'salesforce' | 'hubspot' | 'zoho';
export type CrmConnectionStatus = 'connected' | 'pending' | 'error' | 'disconnected';

export interface CrmStatus {
  provider: CrmProvider;
  displayName: string;
  status: CrmConnectionStatus;
  lastSyncAt: string | null;
  recordsSynced: number;
  errorMessage: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CallFilters {
  search?: string;
  status?: CallStatus;
  direction?: CallDirection;
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
