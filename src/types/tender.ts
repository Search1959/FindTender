export type ITTenderCategory =
  | "Software & ERP"
  | "Healthcare Systems"
  | "Websites & Portals"
  | "Mobile applications"
  | "Digital Marketing & SEO"
  | "AI & Data Analytics";

export type OfficialTenderStatus = "Open" | "Closed" | "Cancelled" | "Awarded";

export type CustomerTenderStatus =
  | "New"
  | "Reviewing"
  | "Interested"
  | "Not Relevant"
  | "Eligibility Check"
  | "Preparing Bid"
  | "Submitted"
  | "Won"
  | "Lost"
  | "Cancelled"
  | "Archived";

export type EligibilityStatus =
  | "Meets"
  | "Does not meet"
  | "Unknown"
  | "Needs human verification";

export interface SourcePageEvidence {
  field: string;
  page_reference: string;
  excerpt: string;
}

export interface TenderEvent {
  id: string;
  type: "Published" | "Corrigendum" | "Deadline Extended" | "Pre-Bid Update" | "Cancelled";
  date: string;
  summary: string;
  previousDeadline?: string;
  newDeadline?: string;
}

export interface TenderDocument {
  id: string;
  name: string;
  type: "NIT Notice" | "RFP / Scope" | "BOQ" | "Corrigendum" | "Annexure";
  pages: number;
  sizeKb: number;
  ocrUsed: boolean;
}

export interface TenderRecord {
  id: string;
  sourceId: string;
  sourceName: string;
  referenceNo: string;
  title: string;
  department: string;
  organisation: string;
  category: ITTenderCategory;
  district: string;
  locationDetail: string;
  publishedAt: string;
  preBidDate: string | null;
  submissionDeadline: string;
  openingDate: string | null;
  estimatedValueINR: number | null;
  emdINR: number | null;
  tenderFeeINR: number | null;
  officialUrl: string;
  officialStatus: OfficialTenderStatus;
  summary: string;
  expertiseFitReason: string;
  scopeOfWork: string[];
  requiredSkills: string[];
  requiredCertifications: string[];
  minExperienceYears: number | null;
  minTurnoverINR: number | null;
  gstRequired: boolean | null;
  requiredDocuments: string[];
  riskFlags: string[];
  documents: TenderDocument[];
  events: TenderEvent[];
  evidence: SourcePageEvidence[];
  lastVerifiedAt: string;
  createdBy?: string;
}

export interface CompanyProfile {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstin: string;
  udyam: string;
  website: string;
  district: string;
  coverageDistricts: string[];
  services: ITTenderCategory[];
  skills: string[];
  certifications: string[];
  experienceYears: number;
  turnoverBand: string;
  turnoverValueINR: number | null;
  preferredMinValueINR: number;
  preferredMaxValueINR: number;
}

export interface ScoringWeights {
  serviceCategory: number;
  technicalSkills: number;
  eligibility: number;
  location: number;
  tenderValue: number;
  experience: number;
}

export interface SystemSettings {
  siteName: string;
  tagline: string;
  companyOwner: string;
  contactEmail: string;
  whatsappSender: string;
  minAlertScore: number;
  expertiseOnlyStrict: boolean;
  weights: ScoringWeights;
  updatedBy?: string;
  updatedAt?: string;
}

export interface EligibilityCheckItem {
  criterion: string;
  required: string;
  companyValue: string;
  status: EligibilityStatus;
  reason: string;
}

export interface MatchResult {
  tenderId: string;
  totalScore: number;
  band: "High" | "Medium" | "Low" | "Below Threshold";
  breakdown: {
    serviceCategory: { score: number; maxWeight: number; reason: string };
    technicalSkills: { score: number; maxWeight: number; matched: string[]; missing: string[]; reason: string };
    eligibility: { score: number; maxWeight: number; reason: string };
    location: { score: number; maxWeight: number; reason: string };
    tenderValue: { score: number; maxWeight: number; reason: string };
    experience: { score: number; maxWeight: number; reason: string };
  };
  hardEligibilityStatus: EligibilityStatus;
  hardEligibilityFlags: string[];
  eligibilityChecks: EligibilityCheckItem[];
}

export interface SavedTenderMeta {
  tenderId: string;
  customerStatus: CustomerTenderStatus;
  owner: string;
  notes: string;
  checklistDone: string[];
  updatedAt: string;
}

export interface TenderSource {
  id: string;
  name: string;
  url: string;
  priority: string;
  accessMethod: string;
  connectorType: string;
  parserVersion: string;
  active: boolean;
  lastSyncedAt: string;
  nextSyncAt: string;
  importedCount: number;
  updatedCount: number;
  failedCount: number;
  duplicateRate: string;
  health: "Healthy" | "Degraded" | "Planned";
}

export interface PricingPlan {
  id: "starter" | "professional" | "business";
  name: string;
  audience: string;
  onboardingFeeINR: number;
  monthlyFeeINR: number;
  highlights: string[];
  limits: {
    users: string;
    categories: string;
    aiAnalysesPerMonth: string;
    alerts: string;
    savedTenders: string;
    storage: string;
  };
  recommended?: boolean;
}

export interface NotificationPrefs {
  whatsappOptIn: boolean;
  whatsappNumber: string;
  emailEnabled: boolean;
  digestFrequency: "Immediate" | "Daily Digest" | "Twice Daily";
  quietHoursStart: string;
  quietHoursEnd: string;
  triggers: {
    highRelevance: boolean;
    standardMatch: boolean;
    deadline72h: boolean;
    deadline24h: boolean;
    corrigendum: boolean;
    cancellation: boolean;
    deadlineExtended: boolean;
    subscriptionExpiry: boolean;
  };
}

export interface NotificationLogItem {
  id: string;
  channel: "WhatsApp" | "Email";
  eventType: string;
  tenderTitle: string;
  tenderRef: string;
  sentAt: string;
  status: "Delivered" | "Read" | "Sent" | "Failed";
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
}

export interface InquiryRecord {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  district: string;
  selectedPlan: string;
  services: string[];
  message: string;
  status: "new" | "contacted" | "onboarded" | "archived";
  createdAt: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: "super_admin" | "admin";
  createdAt: string;
}

export interface AIAnalysisResult {
  tender_title: string;
  reference_number: string;
  department: string;
  location: string;
  tender_value: string | null;
  emd: string | null;
  tender_fee: string | null;
  publication_date: string | null;
  pre_bid_date: string | null;
  submission_deadline: string | null;
  opening_date: string | null;
  summary: string;
  scope_of_work: string[];
  technical_requirements: string[];
  eligibility: {
    experience_years: string | null;
    turnover_requirement: string | null;
    gst_required: boolean | null;
    certifications: string[];
    other_conditions: string[];
  };
  required_documents: string[];
  mandatory_conditions: string[];
  risk_flags: string[];
  source_pages: SourcePageEvidence[];
  eligibility_check: Array<{
    criterion: string;
    status: EligibilityStatus;
    reason: string;
  }>;
  verification_status: "needs_review" | "verified_extract" | "incomplete_source";
}
