import type {
  AuditLogItem,
  CompanyProfile,
  CustomerTenderStatus,
  ITTenderCategory,
  NotificationLogItem,
  NotificationPrefs,
  PricingPlan,
  ScoringWeights,
  TenderRecord,
  TenderSource,
} from "../types/tender";

export const BLUEPRINT_PDF_URL =
  "/assets/aistudio/Tender_Finder_Complete_Production_Blueprint_ede8a2c9.pdf";

export const HERO_IMAGE_URL =
  "/src/assets/images/hero_tender_workspace_1798738797727.jpg";
export const TECH_DISTRICT_IMAGE_URL =
  "/src/assets/images/wb_tech_district_1798738797058.jpg";
export const DOC_ANALYSIS_IMAGE_URL =
  "/src/assets/images/document_analysis_desk_1798738797717.jpg";

export const IT_CATEGORY_MATRIX: Array<{
  category: ITTenderCategory;
  exampleOpportunity: string;
  matchingSignals: string;
}> = [
  {
    category: "Software development",
    exampleOpportunity: "Custom application, ERP, MIS or portal development",
    matchingSignals: "Languages, frameworks, project type, integration skills",
  },
  {
    category: "Website services",
    exampleOpportunity: "Website design, redesign, hosting and maintenance",
    matchingSignals: "CMS, frontend/backend, accessibility, AMC capability",
  },
  {
    category: "Mobile applications",
    exampleOpportunity: "Android/iOS application development",
    matchingSignals: "Native or cross-platform skills, API integration",
  },
  {
    category: "IT support / AMC",
    exampleOpportunity: "Helpdesk, onsite support, maintenance",
    matchingSignals: "Support locations, staffing, response times",
  },
  {
    category: "Networking",
    exampleOpportunity: "LAN, Wi-Fi, firewall and infrastructure",
    matchingSignals: "Networking certifications, hardware capability",
  },
  {
    category: "Cloud services",
    exampleOpportunity: "Hosting, migration, backup and managed cloud",
    matchingSignals: "Cloud platforms, security, uptime capability",
  },
  {
    category: "Cybersecurity",
    exampleOpportunity: "Security audit, VAPT and protection services",
    matchingSignals: "Certifications, qualified personnel, scope",
  },
  {
    category: "Digitisation",
    exampleOpportunity: "Scanning, data entry and records digitisation",
    matchingSignals: "OCR, document workflow, manpower",
  },
  {
    category: "IT hardware",
    exampleOpportunity: "Computer, server and peripheral supply",
    matchingSignals: "OEM authorisation, supply chain, product catalogue",
  },
  {
    category: "IT consultancy",
    exampleOpportunity: "Architecture, implementation and advisory",
    matchingSignals: "Relevant projects, professional experience",
  },
];

export const WB_DISTRICTS = [
  "Kolkata",
  "North 24 Parganas",
  "South 24 Parganas",
  "Howrah",
  "Hooghly",
  "Paschim Bardhaman",
  "Purba Bardhaman",
  "Darjeeling",
  "Nadia",
  "Murshidabad",
  "Malda",
  "Jalpaiguri",
  "Paschim Medinipur",
  "Purba Medinipur",
];

export const AVAILABLE_SKILLS = [
  "PHP",
  "Laravel",
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "Java",
  ".NET",
  "MySQL",
  "PostgreSQL",
  "WordPress",
  "Android",
  "iOS",
  "Flutter",
  "React Native",
  "AWS",
  "Azure",
  "NIC Cloud / MeghRaj",
  "Linux Administration",
  "WCAG / GIGW 3.0",
  "REST APIs",
  "VAPT",
  "OWASP",
  "ISO 27001",
  "OCR Pipeline",
  "Document Management",
  "Cisco / FortiGate",
  "LAN / Structured Cabling",
  "OEM Supply",
  "Enterprise Architecture",
  "GIS / Mapping",
  "Helpdesk SLA",
];

export const CUSTOMER_STATUSES: CustomerTenderStatus[] = [
  "New",
  "Reviewing",
  "Interested",
  "Not Relevant",
  "Eligibility Check",
  "Preparing Bid",
  "Submitted",
  "Won",
  "Lost",
  "Cancelled",
  "Archived",
];

export const DEFAULT_WEIGHTS: ScoringWeights = {
  serviceCategory: 30,
  technicalSkills: 25,
  eligibility: 20,
  location: 10,
  tenderValue: 10,
  experience: 5,
};

export const INITIAL_SOURCES: TenderSource[] = [
  {
    id: "wbtenders",
    name: "West Bengal e-Tender (legacy)",
    url: "https://wbtenders.gov.in/",
    priority: "MVP — Monitor existing notices and transition info",
    accessMethod: "Approved Public Notice Feed",
    connectorType: "wb_etender_legacy",
    parserVersion: "v1.4.2",
    active: true,
    lastSyncedAt: "2026-12-31T08:45:00Z",
    nextSyncAt: "2026-12-31T10:45:00Z",
    importedCount: 142,
    updatedCount: 18,
    failedCount: 1,
    duplicateRate: "1.4%",
    health: "Healthy",
  },
  {
    id: "tenders_wb",
    name: "West Bengal Tender Portal",
    url: "https://tenders.wb.gov.in/",
    priority: "MVP — Check current department coverage and notices",
    accessMethod: "Permitted Portal Export",
    connectorType: "wb_portal_v2",
    parserVersion: "v1.2.0",
    active: true,
    lastSyncedAt: "2026-12-31T09:00:00Z",
    nextSyncAt: "2026-12-31T11:00:00Z",
    importedCount: 98,
    updatedCount: 11,
    failedCount: 0,
    duplicateRate: "0.8%",
    health: "Healthy",
  },
  {
    id: "cppp",
    name: "Central Public Procurement Portal",
    url: "https://eprocure.gov.in/eprocure/app",
    priority: "MVP / Early Expansion — Central govt & participating orgs",
    accessMethod: "Published XML / Notice Index",
    connectorType: "cppp_adapter",
    parserVersion: "v1.0.8",
    active: true,
    lastSyncedAt: "2026-12-31T07:30:00Z",
    nextSyncAt: "2026-12-31T11:30:00Z",
    importedCount: 64,
    updatedCount: 5,
    failedCount: 3,
    duplicateRate: "2.1%",
    health: "Degraded",
  },
  {
    id: "gem",
    name: "Government e-Marketplace (GeM)",
    url: "https://gem.gov.in/",
    priority: "Phase 2 — Investigate authorised access & IT services",
    accessMethod: "Authorised Partner API (Pending)",
    connectorType: "gem_partner",
    parserVersion: "Planned",
    active: false,
    lastSyncedAt: "—",
    nextSyncAt: "Pending approval",
    importedCount: 0,
    updatedCount: 0,
    failedCount: 0,
    duplicateRate: "—",
    health: "Planned",
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    audience: "For solo IT consultants & boutique agencies",
    onboardingFeeINR: 4999,
    monthlyFeeINR: 999,
    highlights: [
      "One company profile & service coverage setup",
      "West Bengal IT tender discovery & search",
      "Basic relevance matching & dashboard",
      "Daily email digest with deadline reminders",
    ],
    limits: {
      users: "1 user",
      categories: "3 service categories",
      aiAnalysesPerMonth: "10 PDF analyses / mo",
      alerts: "Daily email digest",
      savedTenders: "25 active tenders",
      storage: "1 GB private storage",
    },
  },
  {
    id: "professional",
    name: "Professional",
    audience: "For active software & web agencies bidding monthly",
    onboardingFeeINR: 9999,
    monthlyFeeINR: 1999,
    recommended: true,
    highlights: [
      "AI tender summaries with source-page evidence",
      "Personalised weighted matching & eligibility checklist",
      "Immediate WhatsApp Cloud API alerts & reminders",
      "Corrigendum & deadline extension tracking",
    ],
    limits: {
      users: "3 team users",
      categories: "7 service categories",
      aiAnalysesPerMonth: "50 PDF analyses / mo",
      alerts: "WhatsApp + Email instant",
      savedTenders: "150 active tenders",
      storage: "10 GB private storage",
    },
  },
  {
    id: "business",
    name: "Business",
    audience: "For established IT firms with dedicated bid teams",
    onboardingFeeINR: 19999,
    monthlyFeeINR: 3999,
    highlights: [
      "Multiple users with internal owner assignment",
      "Higher AI document analysis allowance & OCR",
      "Full bid workflow pipeline, checklists & exports",
      "Priority onboarding & source calibration support",
    ],
    limits: {
      users: "10 team users",
      categories: "All 10 IT categories",
      aiAnalysesPerMonth: "200 PDF analyses / mo",
      alerts: "Multi-number WhatsApp + Email",
      savedTenders: "Unlimited saved tenders",
      storage: "50 GB private storage",
    },
  },
];

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "Bengal Stack Technologies Pvt. Ltd.",
  contactName: "Anirban Chatterjee",
  email: "bids@bengalstack.example.in",
  phone: "+91 98300 41208",
  gstin: "19AABCB4821F1Z5",
  udyam: "UDYAM-WB-14-0048219",
  website: "https://bengalstack.example.in",
  district: "North 24 Parganas",
  coverageDistricts: ["Kolkata", "North 24 Parganas", "Howrah", "Hooghly", "Nadia", "Paschim Bardhaman"],
  services: [
    "Software development",
    "Website services",
    "Mobile applications",
    "Cloud services",
    "IT support / AMC",
  ],
  skills: [
    "PHP",
    "Laravel",
    "React",
    "TypeScript",
    "MySQL",
    "PostgreSQL",
    "REST APIs",
    "WCAG / GIGW 3.0",
    "Flutter",
    "AWS",
    "Linux Administration",
  ],
  certifications: ["ISO 9001:2015", "MSME Udyam"],
  experienceYears: 6,
  turnoverBand: "₹1 Cr – ₹3 Cr",
  turnoverValueINR: 22000000,
  preferredMinValueINR: 500000,
  preferredMaxValueINR: 8000000,
};

export const INITIAL_NOTIFICATION_PREFS: NotificationPrefs = {
  whatsappOptIn: true,
  whatsappNumber: "+91 98300 41208",
  emailEnabled: true,
  digestFrequency: "Immediate",
  quietHoursStart: "21:30",
  quietHoursEnd: "08:00",
  triggers: {
    highRelevance: true,
    standardMatch: true,
    deadline72h: true,
    deadline24h: true,
    corrigendum: true,
    cancellation: true,
    deadlineExtended: true,
    subscriptionExpiry: true,
  },
};

export const INITIAL_TENDERS: TenderRecord[] = [
  {
    id: "tnd-wb-001",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "NIT/WBUDMA/IT/2026-27/114",
    title: "Design, Development & 3-Year AMC of Municipal Grievance & Trade License Web Portal",
    department: "Urban Development & Municipal Affairs",
    organisation: "State Urban Development Agency (SUDA), West Bengal",
    category: "Website services",
    district: "North 24 Parganas",
    locationDetail: "Salt Lake Sector III, Bidhannagar, Kolkata",
    publishedAt: "2026-12-18",
    preBidDate: "2027-01-03",
    submissionDeadline: "2027-01-14T16:00:00+05:30",
    openingDate: "2027-01-16T12:00:00+05:30",
    estimatedValueINR: 4200000,
    emdINR: 84000,
    tenderFeeINR: 2500,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "End-to-end redesign and rebuild of the unified municipal citizen grievance and trade license renewal portal covering 28 urban local bodies. Requires GIGW 3.0 accessibility compliance, role-based officer workflows, SMS/payment gateway integration, and 3 years of post-launch AMC.",
    scopeOfWork: [
      "Responsive bilingual (English & Bengali) citizen portal complying with GIGW 3.0 & WCAG 2.1 AA",
      "REST API integration with West Bengal e-District, GRIPS payment gateway, and SMS notification server",
      "Officer dashboard with SLA escalation tracking and exportable MIS reports",
      "36-month Annual Maintenance Contract with 99.5% uptime SLA and onsite support desk in Salt Lake",
    ],
    requiredSkills: ["PHP", "Laravel", "MySQL", "React", "WCAG / GIGW 3.0", "REST APIs", "Linux Administration"],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 5,
    minTurnoverINR: 15000000,
    gstRequired: true,
    requiredDocuments: [
      "Valid GST Registration & last 4 quarterly GSTR-3B returns",
      "Company PAN & audited balance sheets (FY 2023–24, 2024–25, 2025–26)",
      "Work order + completion certificate for at least 2 government/PSU web portals ≥ ₹15 Lakh",
      "CERT-In security audit commitment declaration (Annexure IV)",
      "Signed BOQ financial bid sheet & EMD payment receipt",
    ],
    riskFlags: [
      "Mandatory third-party CERT-In empanelled security audit before go-live (cost borne by bidder)",
      "Onsite helpdesk resource required in Bidhannagar during business hours",
    ],
    documents: [
      { id: "d1", name: "NIT_114_SUDA_Portal.pdf", type: "NIT Notice", pages: 14, sizeKb: 840, ocrUsed: false },
      { id: "d2", name: "RFP_Scope_GIGW_Annexures.pdf", type: "RFP / Scope", pages: 48, sizeKb: 2450, ocrUsed: false },
      { id: "d3", name: "BOQ_TradeLicense_2026.xls", type: "BOQ", pages: 3, sizeKb: 192, ocrUsed: false },
      { id: "d4", name: "Corrigendum_I_Deadline_Ext.pdf", type: "Corrigendum", pages: 2, sizeKb: 215, ocrUsed: true },
    ],
    events: [
      {
        id: "e1",
        type: "Published",
        date: "2026-12-18",
        summary: "Initial NIT published on West Bengal e-Tender portal.",
      },
      {
        id: "e2",
        type: "Deadline Extended",
        date: "2026-12-27",
        summary: "Corrigendum I extended bid submission deadline by 5 days following bidder requests on GRIPS specs.",
        previousDeadline: "2027-01-09T16:00:00+05:30",
        newDeadline: "2027-01-14T16:00:00+05:30",
      },
    ],
    evidence: [
      {
        field: "Estimated Value",
        page_reference: "NIT PDF, Page 2",
        excerpt: "Estimated value of work put to tender: Rs. 42,00,000/- (exclusive of applicable GST).",
      },
      {
        field: "Turnover Requirement",
        page_reference: "RFP PDF, Page 11 (Clause 4.3)",
        excerpt: "Average annual financial turnover during the last 3 financial years should be at least Rs. 1.50 Crore.",
      },
      {
        field: "Experience Criteria",
        page_reference: "RFP PDF, Page 12 (Clause 4.5)",
        excerpt: "Minimum 5 years operational experience in software/web portal development for govt or PSU entities.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "tnd-wb-002",
    sourceId: "tenders_wb",
    sourceName: "West Bengal Tender Portal",
    referenceNo: "WBEIDC/SOFT/2026/089",
    title: "Custom ERP & Laboratory Inventory Management Software for State Agriculture Testing Labs",
    department: "Agriculture & Allied Services",
    organisation: "West Bengal Electronics Industry Dev. Corp. (Webel)",
    category: "Software development",
    district: "Kolkata",
    locationDetail: "Salt Lake / Dalhousie Central Office, Kolkata",
    publishedAt: "2026-12-22",
    preBidDate: "2026-12-30",
    submissionDeadline: "2027-01-03T15:00:00+05:30",
    openingDate: "2027-01-05T11:30:00+05:30",
    estimatedValueINR: 6500000,
    emdINR: 130000,
    tenderFeeINR: 5000,
    officialUrl: "https://tenders.wb.gov.in/",
    officialStatus: "Open",
    summary:
      "Development and cloud deployment of a unified ERP covering soil sample intake, lab calibration schedules, reagent inventory, barcode tracking, and farmer test certificate delivery across 19 district laboratories.",
    scopeOfWork: [
      "Web-based ERP modules for sample intake, lab workflow, reagent stock, and billing reconciliation",
      "QR-code enabled digital soil test reports with bilingual Bengali/English PDF generation",
      "API sync with central Krishi portal and SMS gateway",
      "User training workshops at Kolkata, Burdwan, and Siliguri hubs",
    ],
    requiredSkills: ["Laravel", "PostgreSQL", "React", "TypeScript", "REST APIs", "AWS"],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 4,
    minTurnoverINR: 20000000,
    gstRequired: true,
    requiredDocuments: [
      "Audited Turnover Certificate with UDIN for last 3 financial years",
      "Completion certificates for custom ERP/MIS deployments",
      "Non-blacklisting self-declaration on Rs. 100 non-judicial stamp paper",
      "Team CVs (Solution Architect, Lead Backend, QA Lead)",
    ],
    riskFlags: [
      "Short deadline: closing within 72 hours — rapid internal approval needed",
      "2-month phased UAT milestone with 0.5% weekly liquidated damages clause",
    ],
    documents: [
      { id: "d21", name: "WBEIDC_089_NIT_ERP.pdf", type: "NIT Notice", pages: 18, sizeKb: 1120, ocrUsed: false },
      { id: "d22", name: "Functional_Spec_Labs.pdf", type: "RFP / Scope", pages: 62, sizeKb: 3180, ocrUsed: false },
    ],
    events: [
      {
        id: "e21",
        type: "Published",
        date: "2026-12-22",
        summary: "Tender published under Software Development category.",
      },
      {
        id: "e22",
        type: "Pre-Bid Update",
        date: "2026-12-30",
        summary: "Pre-bid minutes clarified barcode printer models supplied separately by district labs.",
      },
    ],
    evidence: [
      {
        field: "Submission Deadline",
        page_reference: "NIT PDF, Page 3",
        excerpt: "Online bid submission ends on 03 January 2027 at 03:00 PM IST.",
      },
      {
        field: "Estimated Value",
        page_reference: "NIT PDF, Page 1",
        excerpt: "Estimated Contract Value: Rs. 65.00 Lakh (INR Sixty-Five Lakh only).",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:00:00Z",
  },
  {
    id: "tnd-wb-003",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "DHS/WB/MOB/2026-27/42",
    title: "Android & iOS Field Inspection Mobile App for Rural Health Sub-Centres",
    department: "Health & Family Welfare",
    organisation: "Department of Health & Family Welfare, Govt. of WB",
    category: "Mobile applications",
    district: "Kolkata",
    locationDetail: "Swasthya Bhawan, Sector V, Salt Lake",
    publishedAt: "2026-12-19",
    preBidDate: "2027-01-04",
    submissionDeadline: "2027-01-19T17:00:00+05:30",
    openingDate: "2027-01-21T11:00:00+05:30",
    estimatedValueINR: 2800000,
    emdINR: 56000,
    tenderFeeINR: 1500,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Offline-first mobile application for district health officers to record inspection checklists, geo-tagged photos, cold-chain temperature logs, and instant escalations with background sync.",
    scopeOfWork: [
      "Cross-platform Flutter/React Native app for Android 11+ and iOS 16+ with offline SQLite sync",
      "Geo-fenced attendance and timestamped photo evidence capture",
      "Web admin dashboard with district heatmap and PDF inspection export",
      "Play Store & App Store deployment plus 24 months bug-fix support",
    ],
    requiredSkills: ["Flutter", "React Native", "REST APIs", "MySQL", "GIS / Mapping"],
    requiredCertifications: [],
    minExperienceYears: 3,
    minTurnoverINR: 8000000,
    gstRequired: true,
    requiredDocuments: [
      "Published app store links for at least 2 live production mobile apps",
      "PAN, GST, Udyam/Certificate of Incorporation",
      "Financial bid template (BOQ)",
    ],
    riskFlags: [
      "Source-code handover and IP transfer to Government of West Bengal mandatory on completion",
    ],
    documents: [
      { id: "d31", name: "Swasthya_MobileApp_RFP.pdf", type: "RFP / Scope", pages: 36, sizeKb: 1640, ocrUsed: false },
    ],
    events: [
      { id: "e31", type: "Published", date: "2026-12-19", summary: "Open e-Tender published for mobile app development." },
    ],
    evidence: [
      {
        field: "Offline Sync",
        page_reference: "RFP PDF, Page 14 (Section 3.2)",
        excerpt: "Application must retain up to 7 days of encrypted inspection records locally without cellular connectivity.",
      },
      {
        field: "Turnover",
        page_reference: "RFP PDF, Page 7",
        excerpt: "Minimum annual turnover of Rs. 80 Lakh in any two of the last three financial years.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "tnd-wb-004",
    sourceId: "cppp",
    sourceName: "Central Public Procurement Portal",
    referenceNo: "CSIR-IICB/SEC/VAPT/2026/19",
    title: "Annual Cybersecurity Audit, Web/API VAPT & SOC Readiness Assessment",
    department: "Scientific Research & Autonomous Bodies",
    organisation: "Central Research Institute, Jadavpur, Kolkata",
    category: "Cybersecurity",
    district: "Kolkata",
    locationDetail: "Jadavpur, South Kolkata",
    publishedAt: "2026-12-15",
    preBidDate: null,
    submissionDeadline: "2027-01-08T14:00:00+05:30",
    openingDate: "2027-01-09T14:30:00+05:30",
    estimatedValueINR: 1850000,
    emdINR: 37000,
    tenderFeeINR: null,
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    officialStatus: "Open",
    summary:
      "Comprehensive vulnerability assessment and penetration testing of 12 public-facing web portals, 4 REST APIs, and internal campus firewall configuration, plus re-testing and safe-to-host certification.",
    scopeOfWork: [
      "Black-box and grey-box VAPT against OWASP Top 10 and API Security Top 10",
      "Network perimeter audit and remediation validation re-test",
      "Issuance of formal Safe-to-Host certificates valid for 12 months",
    ],
    requiredSkills: ["VAPT", "OWASP", "ISO 27001", "Linux Administration"],
    requiredCertifications: ["CERT-In Empanelled", "ISO 27001"],
    minExperienceYears: 5,
    minTurnoverINR: 10000000,
    gstRequired: true,
    requiredDocuments: [
      "Valid CERT-In empanelment certificate (mandatory hard condition)",
      "CEH / OSCP certified auditor roster",
      "3 past VAPT engagement completion certificates",
    ],
    riskFlags: [
      "Hard eligibility gate: Bidder MUST be currently empanelled by CERT-In",
      "Tender document fee not stated on notice summary — confirm inside annexure",
    ],
    documents: [
      { id: "d41", name: "IICB_VAPT_Tender_2026.pdf", type: "NIT Notice", pages: 22, sizeKb: 960, ocrUsed: false },
    ],
    events: [
      { id: "e41", type: "Published", date: "2026-12-15", summary: "Published via CPPP eProcure portal." },
    ],
    evidence: [
      {
        field: "CERT-In Requirement",
        page_reference: "NIT PDF, Page 5 (Clause 2.1)",
        excerpt: "Only CERT-In empanelled information security auditing organisations are eligible to participate.",
      },
    ],
    lastVerifiedAt: "2026-12-31T07:30:00Z",
  },
  {
    id: "tnd-wb-005",
    sourceId: "tenders_wb",
    sourceName: "West Bengal Tender Portal",
    referenceNo: "HMC/IT/AMC/2026-27/077",
    title: "Comprehensive IT Helpdesk, Desktop & Server AMC across 5 Borough Offices",
    department: "Municipal Administration",
    organisation: "Howrah Municipal Corporation",
    category: "IT support / AMC",
    district: "Howrah",
    locationDetail: "Mahatma Gandhi Road, Howrah",
    publishedAt: "2026-12-20",
    preBidDate: "2027-01-02",
    submissionDeadline: "2027-01-11T16:30:00+05:30",
    openingDate: "2027-01-13T12:00:00+05:30",
    estimatedValueINR: 1650000,
    emdINR: 33000,
    tenderFeeINR: 1000,
    officialUrl: "https://tenders.wb.gov.in/",
    officialStatus: "Open",
    summary:
      "Annual maintenance contract covering 190 desktops, 4 departmental Linux/Windows servers, 32 networked printers, and a 3-person L1/L2 onsite support desk across Howrah HQ and borough offices.",
    scopeOfWork: [
      "Deploy 3 full-time onsite IT technicians with 4-hour critical response SLA",
      "Quarterly preventive maintenance, OS patching, antivirus renewal, and backup verification",
      "Ticket logging dashboard with monthly SLA compliance reports",
    ],
    requiredSkills: ["Helpdesk SLA", "Linux Administration", "LAN / Structured Cabling"],
    requiredCertifications: ["MSME Udyam"],
    minExperienceYears: 3,
    minTurnoverINR: 5000000,
    gstRequired: true,
    requiredDocuments: [
      "ESIC & EPFO registration certificates for deployed manpower",
      "GST registration & previous year IT AMC work orders",
      "Spare-parts availability undertaking",
    ],
    riskFlags: [
      "Requires ESIC/EPFO compliance verification for onsite support staff",
    ],
    documents: [
      { id: "d51", name: "HMC_AMC_077_Terms.pdf", type: "NIT Notice", pages: 16, sizeKb: 720, ocrUsed: true },
    ],
    events: [
      { id: "e51", type: "Published", date: "2026-12-20", summary: "AMC tender published for FY 2026-27." },
    ],
    evidence: [
      {
        field: "Response SLA",
        page_reference: "NIT PDF, Page 9 (OCR extracted)",
        excerpt: "Resolution time for critical server downtime shall not exceed 4 business hours; penalty Rs. 500/hr thereafter.",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:00:00Z",
  },
  {
    id: "tnd-wb-006",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "WBTDCL/CLD/2026/203",
    title: "Managed Cloud Hosting, Migration & Automated Backup for Tourism Booking Suite",
    department: "Tourism Department",
    organisation: "West Bengal Tourism Development Corporation Ltd.",
    category: "Cloud services",
    district: "North 24 Parganas",
    locationDetail: "New Town Action Area II, Kolkata",
    publishedAt: "2026-12-24",
    preBidDate: "2027-01-06",
    submissionDeadline: "2027-01-22T15:00:00+05:30",
    openingDate: "2027-01-25T11:00:00+05:30",
    estimatedValueINR: 5400000,
    emdINR: 108000,
    tenderFeeINR: 3000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Migration of existing tourism property booking platform and MySQL databases to MeitY-empanelled Indian cloud regions, including WAF, CDN, daily offsite encrypted backups, and 24x7 managed monitoring for 24 months.",
    scopeOfWork: [
      "Zero-downtime migration from legacy VPS to auto-scaling MeitY-empanelled cloud",
      "Configure WAF, DDoS protection, SSL automation, and cross-region disaster recovery",
      "Monthly cost optimisation review and 24x7 incident response",
    ],
    requiredSkills: ["AWS", "Azure", "NIC Cloud / MeghRaj", "Linux Administration", "MySQL"],
    requiredCertifications: ["ISO 9001:2015", "ISO 27001"],
    minExperienceYears: 4,
    minTurnoverINR: 20000000,
    gstRequired: true,
    requiredDocuments: [
      "Proof of MeitY-empanelled cloud partnership or reseller authorisation",
      "Architecture migration diagram & DR RTO/RPO SLA commitment",
      "Audited financials & GST compliance proof",
    ],
    riskFlags: [
      "Data residency strictly within India regions only (MeitY-empanelled CSP mandatory)",
    ],
    documents: [
      { id: "d61", name: "WBTDCL_Cloud_RFP_203.pdf", type: "RFP / Scope", pages: 44, sizeKb: 1980, ocrUsed: false },
    ],
    events: [
      { id: "e61", type: "Published", date: "2026-12-24", summary: "Cloud migration & managed hosting RFP published." },
    ],
    evidence: [
      {
        field: "Cloud Residency",
        page_reference: "RFP PDF, Page 17",
        excerpt: "All citizen booking records and backups must reside solely within MeitY-empanelled Tier-3 data centres located in India.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "tnd-wb-007",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "DM/SILI/DIG/2026/051",
    title: "Scanning, OCR Indexing & Archival Digitisation of 18 Lakh Land Registry Pages",
    department: "Land & Land Reforms",
    organisation: "District Collectorate, Darjeeling (Siliguri Sub-Division)",
    category: "Digitisation",
    district: "Darjeeling",
    locationDetail: "Siliguri & Matigara Record Rooms",
    publishedAt: "2026-12-10",
    preBidDate: null,
    submissionDeadline: "2027-01-05T14:00:00+05:30",
    openingDate: "2027-01-07T11:00:00+05:30",
    estimatedValueINR: 3600000,
    emdINR: 72000,
    tenderFeeINR: 2000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Onsite high-speed planetary scanning of fragile bound land records, image deskewing, metadata tagging in Bengali/English, OCR layer indexing, and bulk ingestion into the district DMS.",
    scopeOfWork: [
      "300 DPI colour/grayscale scanning of ~18,00,000 archival pages onsite",
      "Dual-pass metadata entry (plot no, mouza, year, owner) with 99.5% QC accuracy",
      "PDF/A searchable output with checksum manifest on dual RAID backup drives",
    ],
    requiredSkills: ["OCR Pipeline", "Document Management", "MySQL"],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 4,
    minTurnoverINR: 12000000,
    gstRequired: true,
    requiredDocuments: [
      "Past digitisation work orders totalling ≥ 10 lakh pages",
      "List of owned high-speed overhead/book scanners",
    ],
    riskFlags: [
      "Physical fragile documents cannot leave district record room premises",
    ],
    documents: [
      { id: "d71", name: "Siliguri_LandRecords_NIT.pdf", type: "NIT Notice", pages: 12, sizeKb: 640, ocrUsed: true },
    ],
    events: [
      { id: "e71", type: "Published", date: "2026-12-10", summary: "Digitisation tender published for Siliguri record room." },
    ],
    evidence: [
      {
        field: "Accuracy Target",
        page_reference: "NIT PDF, Page 6",
        excerpt: "Data entry metadata accuracy shall not fall below 99.5% on random 5% supervisory sampling.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "tnd-wb-008",
    sourceId: "tenders_wb",
    sourceName: "West Bengal Tender Portal",
    referenceNo: "DGP/IT/NET/2026/098",
    title: "Structured LAN Cabling, Wi-Fi 6 & Firewall Deployment for Durgapur Polytechnic Campus",
    department: "Technical Education & Training",
    organisation: "Durgapur Institute & Polytechnic Directorate",
    category: "Networking",
    district: "Paschim Bardhaman",
    locationDetail: "City Centre, Durgapur",
    publishedAt: "2026-12-16",
    preBidDate: "2026-12-28",
    submissionDeadline: "2027-01-12T17:00:00+05:30",
    openingDate: "2027-01-14T11:30:00+05:30",
    estimatedValueINR: 4850000,
    emdINR: 97000,
    tenderFeeINR: 2500,
    officialUrl: "https://tenders.wb.gov.in/",
    officialStatus: "Open",
    summary:
      "Turnkey supply, laying, termination, and commissioning of Cat6A fibre backbone, 48 managed Wi-Fi 6 access points, dual-HA NGFW firewall appliance, and 3 years comprehensive onsite warranty.",
    scopeOfWork: [
      "Supply & install 12-core single-mode OFC across 4 academic blocks",
      "Deploy 48 enterprise Wi-Fi 6 APs with central controller & captive portal",
      "Configure redundant firewall appliances with VLAN segmentation",
    ],
    requiredSkills: ["Cisco / FortiGate", "LAN / Structured Cabling"],
    requiredCertifications: ["OEM Authorisation"],
    minExperienceYears: 5,
    minTurnoverINR: 25000000,
    gstRequired: true,
    requiredDocuments: [
      "Manufacturer Authorisation Form (MAF) specific to this tender reference",
      "Experience certificates for campus Wi-Fi/OFC projects",
    ],
    riskFlags: [
      "Tender-specific Manufacturer Authorisation Form (MAF) required from OEM before deadline",
    ],
    documents: [
      { id: "d81", name: "DGP_Campus_Net_098.pdf", type: "RFP / Scope", pages: 28, sizeKb: 1480, ocrUsed: false },
    ],
    events: [
      { id: "e81", type: "Published", date: "2026-12-16", summary: "Turnkey networking NIT published." },
    ],
    evidence: [
      {
        field: "Turnover Criteria",
        page_reference: "RFP PDF, Page 8",
        excerpt: "Average annual turnover of Rs. 2.50 Crore during preceding three financial years.",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:00:00Z",
  },
  {
    id: "tnd-wb-009",
    sourceId: "cppp",
    sourceName: "Central Public Procurement Portal",
    referenceNo: "WB/EDU/HW/2026/312",
    title: "Supply, Installation & Warranty of 120 Desktop Workstations and 8 Rack Servers",
    department: "Higher Education",
    organisation: "State University Examination Cell, Hooghly",
    category: "IT hardware",
    district: "Hooghly",
    locationDetail: "Chinsurah, Hooghly",
    publishedAt: "2026-12-21",
    preBidDate: null,
    submissionDeadline: "2027-01-16T15:00:00+05:30",
    openingDate: "2027-01-18T11:00:00+05:30",
    estimatedValueINR: 11200000,
    emdINR: 224000,
    tenderFeeINR: 5000,
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    officialStatus: "Open",
    summary:
      "Bulk procurement of 120 commercial desktop systems (Core i7, 16GB RAM, 512GB NVMe SSD) and 8 dual-socket rack servers with 3-year next-business-day onsite OEM warranty.",
    scopeOfWork: [
      "Supply and bench-testing of 120 desktops and 8 rack servers",
      "Rack mounting, BIOS configuration, and basic OS imaging",
      "3-year onsite comprehensive OEM warranty",
    ],
    requiredSkills: ["OEM Supply", "LAN / Structured Cabling"],
    requiredCertifications: ["OEM Authorisation", "ISO 9001:2015"],
    minExperienceYears: 5,
    minTurnoverINR: 50000000,
    gstRequired: true,
    requiredDocuments: [
      "Valid OEM MAF & service centre list in West Bengal",
      "Minimum Rs. 5 Crore turnover proof",
    ],
    riskFlags: [
      "High turnover requirement (₹5 Cr) — software-only agencies should skip this hardware tender",
      "Estimated value exceeds typical agency range",
    ],
    documents: [
      { id: "d91", name: "University_HW_312.pdf", type: "NIT Notice", pages: 20, sizeKb: 920, ocrUsed: false },
    ],
    events: [
      { id: "e91", type: "Published", date: "2026-12-21", summary: "Hardware supply tender published on CPPP." },
    ],
    evidence: [
      {
        field: "Turnover Requirement",
        page_reference: "NIT PDF, Page 4",
        excerpt: "Minimum average annual turnover of Rs. 5.00 Crore in IT hardware supply over last 3 FYs.",
      },
    ],
    lastVerifiedAt: "2026-12-31T07:30:00Z",
  },
  {
    id: "tnd-wb-010",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "WBMSME/CON/2026/018",
    title: "IT Architecture Advisory & Digital Transformation Roadmap for MSME Cluster Portal",
    department: "Micro, Small & Medium Enterprises",
    organisation: "Directorate of MSME & Textiles, West Bengal",
    category: "IT consultancy",
    district: "Kolkata",
    locationDetail: "Shilpa Sadan, Camac Street, Kolkata",
    publishedAt: "2026-12-08",
    preBidDate: "2026-12-18",
    submissionDeadline: "2027-01-02T16:00:00+05:30",
    openingDate: null,
    estimatedValueINR: 2200000,
    emdINR: 44000,
    tenderFeeINR: 1000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Cancelled",
    summary:
      "Advisory engagement to produce enterprise architecture blueprints, RFP technical specifications, and vendor evaluation criteria for upgrading the state MSME cluster subsidy portal.",
    scopeOfWork: [
      "As-is systems assessment across 6 regional directorates",
      "Target microservices architecture, API governance, and data security guidelines",
      "Draft technical RFP & cost benchmark document",
    ],
    requiredSkills: ["Enterprise Architecture", "REST APIs", "AWS"],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 6,
    minTurnoverINR: 15000000,
    gstRequired: true,
    requiredDocuments: ["Team CV portfolio", "Past consulting deliverables"],
    riskFlags: ["Tender CANCELLED by issuing authority on 29 Dec 2026 due to revised scope"],
    documents: [
      { id: "d101", name: "MSME_Cancellation_Notice_018.pdf", type: "Corrigendum", pages: 1, sizeKb: 145, ocrUsed: false },
    ],
    events: [
      { id: "e101", type: "Published", date: "2026-12-08", summary: "Consultancy RFP published." },
      {
        id: "e102",
        type: "Cancelled",
        date: "2026-12-29",
        summary: "Cancelled by Directorate of MSME due to administrative revision. Fresh NIT expected Q1 2027.",
      },
    ],
    evidence: [
      {
        field: "Official Status",
        page_reference: "Cancellation Notice, Page 1",
        excerpt: "NIT WBMSME/CON/2026/018 stands cancelled due to revision in functional scope. EMD if paid shall be refunded.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
];

export const SAMPLE_TENDER_TEXTS = [
  {
    label: "WB Municipal Portal Redesign (NIT/KMC/IT/2027/04)",
    text: `NOTICE INVITING e-TENDER
Organisation: Kolkata Municipal e-Governance Cell
Tender Reference No: NIT/KMC/IT/2027/04
Location: Kolkata, West Bengal

Page 1 — Tender Summary
Name of Work: Design, Development, Cloud Deployment & 2-Year AMC of Citizens Water Tax & Birth Certificate Portal (English & Bengali).
Estimated Value put to Tender: Rs. 34,50,000/- (excluding GST)
Earnest Money Deposit (EMD): Rs. 69,000/- via online GRIPS portal
Tender Fee: Rs. 2,000/- (non-refundable)
Publication Date: 28 December 2026
Pre-bid Meeting: 06 January 2027 at 02:30 PM
Last Date of Bid Submission: 18 January 2027 up to 05:00 PM IST
Technical Bid Opening: 20 January 2027 at 11:30 AM IST

Page 4 — Scope of Work
1. Redesign responsive citizen portal compliant with GIGW 3.0 and WCAG 2.1 Level AA.
2. Build admin workflows using Laravel/PHP or Node.js with PostgreSQL/MySQL database.
3. Integrate West Bengal GRIPS payment gateway and SMS OTP alerts.
4. Provide 24 months post-go-live AMC with 99.5% uptime SLA.

Page 9 — Eligibility Criteria
- Bidder must have valid GST registration, PAN, and Certificate of Incorporation in India.
- Minimum 4 years of operational experience in web portal or e-governance software development.
- Average annual financial turnover during the last 3 financial years shall not be less than Rs. 1.25 Crore.
- Must hold valid ISO 9001:2015 certification.
- Submit at least 2 completion certificates of govt/PSU web applications each valued at Rs. 10 Lakh or above.

Page 14 — Mandatory Documents & Special Clauses
- Annexure I: Signed Technical Bid Undertaking & Non-Blacklisting Affidavit.
- Annexure II: Audited Balance Sheets (FY 2023-24 to 2025-26) with CA UDIN.
- Mandatory CERT-In empanelled security audit certificate prior to production launch (cost borne by contractor).
- Liquidated damages at 0.5% per week of delay up to a maximum of 10%.`,
  },
  {
    label: "Siliguri Hospital LAN & AMC (Short Notice)",
    text: `e-TENDER NOTICE (SHORT NOTICE)
Issuing Authority: Office of the Medical Superintendent, North Bengal District Hospital
Ref: NBH/IT/LAN/2026-27/88
District: Darjeeling (Siliguri), West Bengal

Section 1 (Page 1): Work & Financials
Supply, installation and testing of structured Cat6A cabling (240 nodes), 18 managed PoE switches, and 1-year onsite warranty.
Estimated Cost: Not stated in summary notice (refer BOQ).
EMD: Rs. 45,000/-
Bid Submission Deadline: 06 January 2027, 03:00 PM IST.

Section 2 (Page 3): Qualification
- Minimum 3 years experience in campus networking projects.
- GST registration and valid OEM Manufacturer Authorisation Form (MAF) mandatory.
- Turnover requirement: Rs. 75 Lakh average over last 3 years.
- Note: Bidder must visit site before quoting; no claim for cabling distance mismatch accepted later.`,
  },
];

export const INITIAL_NOTIFICATION_LOGS: NotificationLogItem[] = [
  {
    id: "n1",
    channel: "WhatsApp",
    eventType: "Deadline 72h away",
    tenderTitle: "Custom ERP & Laboratory Inventory Management Software",
    tenderRef: "WBEIDC/SOFT/2026/089",
    sentAt: "2026-12-31 08:30 IST",
    status: "Read",
  },
  {
    id: "n2",
    channel: "WhatsApp",
    eventType: "Deadline extended",
    tenderTitle: "Municipal Grievance & Trade License Web Portal",
    tenderRef: "NIT/WBUDMA/IT/2026-27/114",
    sentAt: "2026-12-27 16:14 IST",
    status: "Read",
  },
  {
    id: "n3",
    channel: "Email",
    eventType: "Cancellation notice",
    tenderTitle: "IT Architecture Advisory & Digital Transformation Roadmap",
    tenderRef: "WBMSME/CON/2026/018",
    sentAt: "2026-12-29 18:02 IST",
    status: "Delivered",
  },
  {
    id: "n4",
    channel: "WhatsApp",
    eventType: "New high-relevance tender",
    tenderTitle: "Android & iOS Field Inspection Mobile App",
    tenderRef: "DHS/WB/MOB/2026-27/42",
    sentAt: "2026-12-19 11:20 IST",
    status: "Read",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "a1",
    timestamp: "2026-12-31 09:00:14",
    actor: "source_sync_worker",
    action: "SYNC_COMPLETED",
    entity: "tenders.wb.gov.in",
    detail: "Imported 98 notices, updated 11 records, duplicate rate 0.8%.",
  },
  {
    id: "a2",
    timestamp: "2026-12-31 08:45:09",
    actor: "source_sync_worker",
    action: "SYNC_COMPLETED",
    entity: "wbtenders.gov.in",
    detail: "Imported 142 notices, updated 18 records, 1 PDF queued for OCR.",
  },
  {
    id: "a3",
    timestamp: "2026-12-29 17:58:22",
    actor: "corrigendum_monitor",
    action: "STATUS_CHANGED",
    entity: "WBMSME/CON/2026/018",
    detail: "Official status transitioned Open → Cancelled. Alert dispatched to matched tenants.",
  },
  {
    id: "a4",
    timestamp: "2026-12-27 16:12:41",
    actor: "anirban@bengalstack.example.in",
    action: "WORKFLOW_UPDATED",
    entity: "NIT/WBUDMA/IT/2026-27/114",
    detail: "Customer status changed Reviewing → Preparing Bid.",
  },
];

export const ROADMAP_RELEASES = [
  {
    phase: "Release 1",
    title: "Sellable MVP (Weeks 1–12)",
    status: "Core Scope",
    items: [
      "Company registration, tenant-isolated profiles & 10 IT service categories",
      "Validated West Bengal e-Tender & WB portal connectors with sync health logs",
      "Tender search, multi-facet filters, official portal links & document storage",
      "AI PDF summary & structured requirement extraction with page evidence",
      "Weighted matching engine with separate hard eligibility flags",
      "WhatsApp Cloud API & email alerts with opt-in consent and quiet hours",
      "Hybrid onboarding + recurring Razorpay subscription billing & admin panel",
    ],
  },
  {
    phase: "Release 2",
    title: "Advanced Automation",
    status: "Next Phase",
    items: [
      "Automated corrigendum, deadline extension & cancellation monitoring",
      "Advanced eligibility evidence locker and bid document checklist",
      "Team assignment, internal notes & full tender submission pipeline",
      "Matching model calibration trained on human-reviewed WB tender outcomes",
      "Customer engagement analytics and exportable CSV / PDF reports",
    ],
  },
  {
    phase: "Release 3",
    title: "Pan-India Expansion",
    status: "Future",
    items: [
      "Additional Indian state procurement sources & authorised GeM integration",
      "Private enterprise RFP opportunities via verified partner feeds",
      "Expansion beyond IT & Software to adjacent engineering sectors",
      "Enterprise REST API and multi-branch organisation support",
    ],
  },
];
