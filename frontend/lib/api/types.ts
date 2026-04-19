// Auth
export interface AuthResponse {
  accessToken: string;
  expiresInSeconds: number;
  refreshToken: string;
  refreshExpiresInSeconds: number;
}
export interface LoginRequest {
  identifier: string;
  password: string;
}
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  mobileNumber: string;
  otp: string;
  fullName: string;
  districtName?: string;
}

export interface UserProfile {
  sub: string;
  username: string;
  email: string;
  userType: string;
  fullName: string;
  residenceDistrictName: string;
}
export interface SendOtpRequest {
  mobileNumber: string;
}

// Geo
export interface Province { id: string; name: string; }
export interface District { id: string; provinceId: string; name: string; }
export interface DsDivision { id: string; districtId: string; name: string; }
export interface GnDivision { id: string; dsDivisionId: string; name: string; gnCode: string; }

// Departments
export interface Department { id: string; name: string; }
export interface StatutoryBoard { id: string; name: string; departmentId: string; }

// Complaints
export type TargetType = 'department' | 'statutory_board' | 'district' | 'official';

export type ComplaintStatus =
  | 'submitted' | 'under_review' | 'assigned' | 'awaiting_citizen_details'
  | 'action_taken' | 'resolved' | 'closed' | 'rejected';

export interface CreateComplaintRequest {
  categoryCode: string;
  descriptionText: string;
  targetType: TargetType;
  selectedDepartmentId?: string;
  selectedStatutoryBoardId?: string;
  incidentProvinceId: string;
  incidentDistrictId: string;
  incidentDsDivisionId: string;
  incidentGnDivisionId?: string;
  aiPriority?: string;
  aiSummary?: string;
}

export interface ComplaintDto {
  id: string;
  complaintCode: string;
  submittedByUserId: string;
  categoryCode: string;
  descriptionText: string;
  targetType: TargetType;
  selectedDepartmentId?: string;
  selectedStatutoryBoardId?: string;
  incidentProvinceId: string;
  incidentDistrictId: string;
  incidentDsDivisionId: string;
  incidentGnDivisionId?: string;
  status: ComplaintStatus;
  priority?: string;
  aiSummary?: string;
  createdAt: string;
  updatedAt: string;
}

// Timeline
export type TimelineEventType =
  | 'status_change'
  | 'authority_response'
  | 'authority_details_request'
  | 'citizen_details';

export interface ComplaintTimelineItem {
  type: TimelineEventType;
  createdAt: string;
  actorUserId?: string;
  message?: string;
  fromStatus?: string;
  toStatus?: string;
  assignedToUserId?: string;
}

export interface ComplaintTimelineResponse {
  complaint: ComplaintDto;
  timeline: ComplaintTimelineItem[];
}

// Attachments
export interface AttachmentDto {
  id: string;
  originalName: string;
  mimeType: string;
  fileSizeBytes: number;
  uploaderType: 'CITIZEN' | 'AUTHORITY';
  createdAt: string;
  downloadUrl: string;
}

// AI
export type AiLabel = 'AI GENERATED' | 'REAL';
export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface AiDetectionResult {
  label: AiLabel;
  ai_probability: number;
  risk_level: RiskLevel;
}

export interface GeminiAnalysis {
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  summary: string;
  routing_hint: string;
}
