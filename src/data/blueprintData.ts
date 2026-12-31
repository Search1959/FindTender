import type {
  AuditLogItem,
  CompanyProfile,
  CustomerTenderStatus,
  ITTenderCategory,
  NotificationLogItem,
  NotificationPrefs,
  PricingPlan,
  ScoringWeights,
  SystemSettings,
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

export const BOOTSTRAPPED_ADMIN_EMAIL = "apex7tech@gmail.com";

export const CATEGORY_COLORS: Record<
  ITTenderCategory,
  { accent: string; softBg: string; text: string; bar: string }
> = {
  "Software & ERP": {
    accent: "#4F46E5",
    softBg: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
    bar: "bg-indigo-600",
  },
  "Healthcare Systems": {
    accent: "#10B981",
    softBg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    bar: "bg-emerald-500",
  },
  "Websites & Portals": {
    accent: "#0EA5E9",
    softBg: "bg-sky-50 border-sky-200",
    text: "text-sky-700",
    bar: "bg-sky-500",
  },
  "Mobile applications": {
    accent: "#7C3AED",
    softBg: "bg-violet-50 border-violet-200",
    text: "text-violet-700",
    bar: "bg-violet-600",
  },
  "Digital Marketing & SEO": {
    accent: "#F59E0B",
    softBg: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    bar: "bg-amber-500",
  },
  "AI & Data Analytics": {
    accent: "#EC4899",
    softBg: "bg-pink-50 border-pink-200",
    text: "text-pink-700",
    bar: "bg-pink-500",
  },
};

/**
 * Verified exclusively from scanning deinrimapp.in/weblist/ and denrinsolutionss.com.
 * Non-expertise categories (IT hardware, LAN networking, VAPT, physical scanning, desktop AMC)
 * have been intentionally removed.
 */
export const IT_CATEGORY_MATRIX: Array<{
  category: ITTenderCategory;
  exampleOpportunity: string;
  matchingSignals: string;
  sourceProof: string;
}> = [
  {
    category: "Software & ERP",
    exampleOpportunity: "Custom web apps, Odoo ERP, SAP S/4HANA & supply-chain MIS",
    matchingSignals: "Odoo, SAP, ERP, PHP/Laravel, React, REST APIs, database workflows",
    sourceProof: "denrinsolutionss.com · deinrim.com",
  },
  {
    category: "Healthcare Systems",
    exampleOpportunity: "Hospital (HIMS), Clinic (CIMS), Lab (LIMS) & ABDM/ABHA platforms",
    matchingSignals: "ABDM, ABHA, NABL LIMS, HIMS, DPDP Act 2023, patient records",
    sourceProof: "deinrimapp.in (Deinrim Health)",
  },
  {
    category: "Websites & Portals",
    exampleOpportunity: "Responsive websites, automated web directories, citizen & patient portals",
    matchingSignals: "WebList metadata engines, GIGW/WCAG, CMS, full-stack web delivery",
    sourceProof: "deinrimapp.in/weblist/",
  },
  {
    category: "Mobile applications",
    exampleOpportunity: "Android/iOS mHealth, PHR, appointment & low-bandwidth field apps",
    matchingSignals: "Flutter, React Native, PHR apps, offline sync, API integration",
    sourceProof: "deinrimapp.in · denrinsolutionss.com",
  },
  {
    category: "Digital Marketing & SEO",
    exampleOpportunity: "Technical SEO, Google Ads, Meta Ads, Bing Ads & analytics tracking",
    matchingSignals: "ROAS/CPL campaigns, SEO audits, GA4/conversion tracking, outreach",
    sourceProof: "denrinsolutionss.com",
  },
  {
    category: "AI & Data Analytics",
    exampleOpportunity: "Computer vision / CCTV video analytics, data modernization & BI dashboards",
    matchingSignals: "Python, AI video analytics, OCR/metadata extraction, dashboards",
    sourceProof: "denrinsolutionss.com · deinrimapp.in/weblist/",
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
];

export const AVAILABLE_SKILLS = [
  "Odoo ERP",
  "SAP S/4HANA",
  "Bharat HIMS / CIMS",
  "LIMS / NABL Workflows",
  "ABDM / ABHA Integration",
  "DPDP Act 2023 Compliance",
  "Web Directory / Scraper Engines",
  "PHP",
  "Laravel",
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "PostgreSQL",
  "MySQL",
  "REST APIs",
  "WCAG / GIGW 3.0",
  "Android",
  "iOS",
  "Flutter",
  "React Native",
  "Technical SEO",
  "Google Ads",
  "Meta Ads",
  "Bing / Microsoft Ads",
  "GA4 & Conversion Tracking",
  "Computer Vision / CCTV AI",
  "BI Dashboards & Data Migration",
  "OCR & Metadata Extraction",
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

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  siteName: "Tender Finder",
  tagline: "Discover. Analyse. Match. Apply.",
  companyOwner: "Deinrim Solutionss",
  contactEmail: BOOTSTRAPPED_ADMIN_EMAIL,
  whatsappSender: "Deinrim Tender Alerts",
  minAlertScore: 70,
  expertiseOnlyStrict: true,
  weights: DEFAULT_WEIGHTS,
};

export const INITIAL_SOURCES: TenderSource[] = [
  {
    id: "wbtenders",
    name: "West Bengal e-Tender (legacy)",
    url: "https://wbtenders.gov.in/",
    priority: "MVP — Monitor existing notices & transition info",
    accessMethod: "Approved Public Notice Feed",
    connectorType: "wb_etender_legacy",
    parserVersion: "v1.4.2",
    active: true,
    lastSyncedAt: "2026-12-31T08:45:00Z",
    nextSyncAt: "2026-12-31T10:45:00Z",
    importedCount: 62,
    updatedCount: 9,
    failedCount: 0,
    duplicateRate: "1.1%",
    health: "Healthy",
  },
  {
    id: "tenders_wb",
    name: "West Bengal Tender Portal",
    url: "https://tenders.wb.gov.in/",
    priority: "MVP — Department portals, health & software RFPs",
    accessMethod: "Permitted Portal Export",
    connectorType: "wb_portal_v2",
    parserVersion: "v1.2.0",
    active: true,
    lastSyncedAt: "2026-12-31T09:00:00Z",
    nextSyncAt: "2026-12-31T11:00:00Z",
    importedCount: 44,
    updatedCount: 6,
    failedCount: 0,
    duplicateRate: "0.7%",
    health: "Healthy",
  },
  {
    id: "cppp",
    name: "Central Public Procurement Portal",
    url: "https://eprocure.gov.in/eprocure/app",
    priority: "MVP — ABDM, Odoo/SAP, Digital Marketing & AI tenders",
    accessMethod: "Published XML / Notice Index",
    connectorType: "cppp_adapter",
    parserVersion: "v1.0.8",
    active: true,
    lastSyncedAt: "2026-12-31T07:30:00Z",
    nextSyncAt: "2026-12-31T11:30:00Z",
    importedCount: 38,
    updatedCount: 4,
    failedCount: 1,
    duplicateRate: "1.8%",
    health: "Healthy",
  },
  {
    id: "gem",
    name: "Government e-Marketplace (GeM)",
    url: "https://gem.gov.in/",
    priority: "Phase 2 — Authorised API for software & marketing bids",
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
    audience: "For boutique agencies & solo specialists",
    onboardingFeeINR: 4999,
    monthlyFeeINR: 999,
    highlights: [
      "One expertise-locked company profile",
      "West Bengal tender discovery & search",
      "Basic relevance matching & dashboard",
      "Daily email digest with deadline reminders",
    ],
    limits: {
      users: "1 user",
      categories: "3 expertise categories",
      aiAnalysesPerMonth: "10 PDF analyses / mo",
      alerts: "Daily email digest",
      savedTenders: "25 active tenders",
      storage: "1 GB private storage",
    },
  },
  {
    id: "professional",
    name: "Professional",
    audience: "For software, health-tech & digital agencies",
    onboardingFeeINR: 9999,
    monthlyFeeINR: 1999,
    recommended: true,
    highlights: [
      "AI tender summaries with page-level evidence",
      "Personalised weighted matching & eligibility flags",
      "WhatsApp Cloud API alerts & reminders",
      "Corrigendum & deadline extension tracking",
    ],
    limits: {
      users: "3 team users",
      categories: "All 6 expertise categories",
      aiAnalysesPerMonth: "50 PDF analyses / mo",
      alerts: "WhatsApp + Email instant",
      savedTenders: "150 active tenders",
      storage: "10 GB private storage",
    },
  },
  {
    id: "business",
    name: "Business",
    audience: "For enterprise ERP, AI & multi-branch bid teams",
    onboardingFeeINR: 19999,
    monthlyFeeINR: 3999,
    highlights: [
      "Multiple users with internal owner assignment",
      "High AI document analysis allowance & OCR",
      "Full bid workflow pipeline, checklists & exports",
      "System admin console & priority support",
    ],
    limits: {
      users: "10 team users",
      categories: "All 6 expertise categories",
      aiAnalysesPerMonth: "200 PDF analyses / mo",
      alerts: "Multi-number WhatsApp + Email",
      savedTenders: "Unlimited saved tenders",
      storage: "50 GB private storage",
    },
  },
];

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "Deinrim Solutionss",
  contactName: "System Admin",
  email: BOOTSTRAPPED_ADMIN_EMAIL,
  phone: "+91 98300 41208",
  gstin: "19AABCD4821F1Z5",
  udyam: "UDYAM-WB-14-0048219",
  website: "https://denrinsolutionss.com",
  district: "Kolkata",
  coverageDistricts: [
    "Kolkata",
    "North 24 Parganas",
    "South 24 Parganas",
    "Howrah",
    "Hooghly",
    "Paschim Bardhaman",
    "Darjeeling",
  ],
  services: [
    "Software & ERP",
    "Healthcare Systems",
    "Websites & Portals",
    "Mobile applications",
    "Digital Marketing & SEO",
    "AI & Data Analytics",
  ],
  skills: [
    "Odoo ERP",
    "SAP S/4HANA",
    "Bharat HIMS / CIMS",
    "LIMS / NABL Workflows",
    "ABDM / ABHA Integration",
    "DPDP Act 2023 Compliance",
    "Web Directory / Scraper Engines",
    "PHP",
    "Laravel",
    "React",
    "TypeScript",
    "Python",
    "PostgreSQL",
    "MySQL",
    "REST APIs",
    "Flutter",
    "Technical SEO",
    "Google Ads",
    "Meta Ads",
    "Bing / Microsoft Ads",
    "GA4 & Conversion Tracking",
    "Computer Vision / CCTV AI",
    "BI Dashboards & Data Migration",
    "OCR & Metadata Extraction",
  ],
  certifications: ["ISO 9001:2015", "MSME Udyam"],
  experienceYears: 6,
  turnoverBand: "₹1 Cr – ₹3 Cr",
  turnoverValueINR: 22000000,
  preferredMinValueINR: 500000,
  preferredMaxValueINR: 8500000,
};

/**
 * Curated West Bengal & Central India tenders STRICTLY matching Deinrim Solutionss
 * & Deinrim WebList Pro's verified expertise (scanned from deinrimapp.in/weblist/ & denrinsolutionss.com).
 * Zero hardware, cabling, VAPT, physical scanning, or desktop AMC clutter.
 */
export const INITIAL_TENDERS: TenderRecord[] = [
  {
    id: "dnr-hc-001",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "WBHF/ABDM/HIMS/2026-27/108",
    title: "ABDM-Compliant Hospital & Clinic Information Management System (HIMS/CIMS) Rollout",
    department: "Health & Family Welfare",
    organisation: "West Bengal Health Systems Development Corp.",
    category: "Healthcare Systems",
    district: "Kolkata",
    locationDetail: "Swasthya Bhawan, Salt Lake Sector V, Kolkata",
    publishedAt: "2026-12-20",
    preBidDate: "2027-01-04",
    submissionDeadline: "2027-01-16T16:00:00+05:30",
    openingDate: "2027-01-18T12:00:00+05:30",
    estimatedValueINR: 7200000,
    emdINR: 144000,
    tenderFeeINR: 5000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Deployment and customization of digital HIMS/CIMS software across 14 sub-divisional hospitals and polyclinics with ABHA health ID creation, outpatient appointment booking, pharmacy inventory, and DPDP Act 2023 privacy safeguards.",
    expertiseFitReason:
      "Direct match to Bharat HIMS, Bharat CIMS, ABDM/ABHA workflows, and DPDP Act 2023 expertise on deinrimapp.in.",
    scopeOfWork: [
      "OPD/IPD registration, digital prescriptions, billing, and ABHA card integration",
      "Clinic & doctor scheduling portal optimised for low-bandwidth district networks",
      "Role-based access logs and DPDP Act 2023 consent auditing",
      "Staff onboarding and 24-month software support",
    ],
    requiredSkills: [
      "Bharat HIMS / CIMS",
      "ABDM / ABHA Integration",
      "DPDP Act 2023 Compliance",
      "React",
      "REST APIs",
      "PostgreSQL",
    ],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 4,
    minTurnoverINR: 18000000,
    gstRequired: true,
    requiredDocuments: [
      "GST Registration, PAN & audited financials (last 3 FYs)",
      "Demo architecture note covering ABDM M1/M2/M3 sandbox readiness",
      "Work orders for healthcare or enterprise web software projects",
      "Signed BOQ and EMD payment confirmation",
    ],
    riskFlags: [
      "ABDM sandbox milestone verification required prior to Phase-2 billing",
    ],
    documents: [
      { id: "d1", name: "NIT_108_WB_HIMS_ABDM.pdf", type: "NIT Notice", pages: 16, sizeKb: 920, ocrUsed: false },
      { id: "d2", name: "Functional_Spec_HIMS_CIMS.pdf", type: "RFP / Scope", pages: 54, sizeKb: 2840, ocrUsed: false },
    ],
    events: [
      { id: "e1", type: "Published", date: "2026-12-20", summary: "Open NIT published for ABDM-compliant HIMS/CIMS." },
      {
        id: "e2",
        type: "Deadline Extended",
        date: "2026-12-28",
        summary: "Extended by 4 days following pre-bid clarifications on ABDM consent manager APIs.",
        previousDeadline: "2027-01-12T16:00:00+05:30",
        newDeadline: "2027-01-16T16:00:00+05:30",
      },
    ],
    evidence: [
      {
        field: "Estimated Value",
        page_reference: "NIT PDF, Page 2",
        excerpt: "Estimated contract value: Rs. 72,00,000/- exclusive of GST.",
      },
      {
        field: "Compliance",
        page_reference: "RFP PDF, Page 19 (Clause 6.2)",
        excerpt: "Platform must comply with ABDM guidelines and DPDP Act 2023 consent standards.",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:10:00Z",
  },
  {
    id: "dnr-hc-002",
    sourceId: "tenders_wb",
    sourceName: "West Bengal Tender Portal",
    referenceNo: "NABL/WB/LIMS/2026/074",
    title: "Laboratory Information Management System (LIMS) for 11 State Diagnostic Centres",
    department: "Health & Public Diagnostics",
    organisation: "State Public Health Laboratory Directorate",
    category: "Healthcare Systems",
    district: "North 24 Parganas",
    locationDetail: "New Town / Barasat Regional Hub",
    publishedAt: "2026-12-22",
    preBidDate: "2027-01-02",
    submissionDeadline: "2027-01-06T15:00:00+05:30",
    openingDate: "2027-01-08T11:30:00+05:30",
    estimatedValueINR: 4400000,
    emdINR: 88000,
    tenderFeeINR: 2500,
    officialUrl: "https://tenders.wb.gov.in/",
    officialStatus: "Open",
    summary:
      "Web-based NABL-aligned LIMS software for sample barcoding, reagent batch tracking, pathologist sign-off workflows, QR-enabled digital PDF reports, and patient SMS/WhatsApp delivery.",
    expertiseFitReason:
      "Direct fit with Bharat LIMS (NABL diagnostic lab workflows) featured on deinrimapp.in.",
    scopeOfWork: [
      "Sample accessioning, analyzer status tracking, QC logs, and digital pathologist approval",
      "QR-code patient report portal optimised for mobile browsers",
      "Automated reagent expiry alerts and billing reconciliation",
    ],
    requiredSkills: [
      "LIMS / NABL Workflows",
      "PHP",
      "Laravel",
      "MySQL",
      "REST APIs",
    ],
    requiredCertifications: ["MSME Udyam"],
    minExperienceYears: 3,
    minTurnoverINR: 10000000,
    gstRequired: true,
    requiredDocuments: [
      "MSME Udyam / GST Certificate",
      "Past diagnostic lab or web software completion certificates",
      "Financial bid template (BOQ)",
    ],
    riskFlags: [
      "Closing within 6 days — prepare technical bid deck immediately",
    ],
    documents: [
      { id: "d21", name: "LIMS_074_NIT_NABL.pdf", type: "NIT Notice", pages: 12, sizeKb: 680, ocrUsed: false },
    ],
    events: [
      { id: "e21", type: "Published", date: "2026-12-22", summary: "LIMS software tender published." },
    ],
    evidence: [
      {
        field: "Estimated Value",
        page_reference: "NIT PDF, Page 1",
        excerpt: "Estimated Cost put to tender: Rs. 44.00 Lakh (INR Forty-Four Lakh).",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:00:00Z",
  },
  {
    id: "dnr-erp-003",
    sourceId: "cppp",
    sourceName: "Central Public Procurement Portal",
    referenceNo: "WBIDC/ODOO/ERP/2026/053",
    title: "Odoo ERP Implementation for Procurement, Warehouse, MRP & Finance Operations",
    department: "Industry, Commerce & Enterprises",
    organisation: "West Bengal Industrial Supplies Corp. Ltd.",
    category: "Software & ERP",
    district: "Kolkata",
    locationDetail: "Park Street / Camac Street, Kolkata",
    publishedAt: "2026-12-19",
    preBidDate: "2027-01-03",
    submissionDeadline: "2027-01-19T17:00:00+05:30",
    openingDate: "2027-01-21T11:00:00+05:30",
    estimatedValueINR: 5800000,
    emdINR: 116000,
    tenderFeeINR: 3000,
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    officialStatus: "Open",
    summary:
      "End-to-end Odoo ERP customization, legacy Tally/Excel migration, vendor procurement workflows, warehouse/inventory tracking, manufacturing (MRP) modules, and GST-compliant financial reporting.",
    expertiseFitReason:
      "Exact match with Deinrim Solutionss' Odoo ERP, supply chain, procurement & finance transformation practice.",
    scopeOfWork: [
      "Odoo module deployment: Purchase, Inventory, Warehouse, MRP, Accounting & HR",
      "Clean migration of 5 years of legacy SKU and ledger data",
      "Role-based executive MIS dashboards & GST e-invoicing integration",
    ],
    requiredSkills: [
      "Odoo ERP",
      "Python",
      "PostgreSQL",
      "BI Dashboards & Data Migration",
      "REST APIs",
    ],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 4,
    minTurnoverINR: 15000000,
    gstRequired: true,
    requiredDocuments: [
      "Audited balance sheets & UDIN turnover certificate",
      "Case studies or completion letters for 2 ERP implementations",
      "Key consultant CVs (Odoo Functional Lead & Technical Architect)",
    ],
    riskFlags: [
      "Legacy ledger migration carries strict zero-variance UAT sign-off clause",
    ],
    documents: [
      { id: "d31", name: "WBIDC_Odoo_ERP_RFP.pdf", type: "RFP / Scope", pages: 41, sizeKb: 2150, ocrUsed: false },
    ],
    events: [
      { id: "e31", type: "Published", date: "2026-12-19", summary: "ERP implementation tender posted on CPPP." },
    ],
    evidence: [
      {
        field: "Scope",
        page_reference: "RFP PDF, Page 8",
        excerpt: "Bidder shall deliver end-to-end Odoo ERP covering Procurement, Warehouse, MRP and Financial Accounting.",
      },
    ],
    lastVerifiedAt: "2026-12-31T07:30:00Z",
  },
  {
    id: "dnr-web-004",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "WBMSME/DIR/WEB/2026-27/119",
    title: "Automated Business & Startup Web Directory Portal with Metadata, SEO & Stack Scanner",
    department: "MSME & Textiles",
    organisation: "Directorate of MSME & Startup Bengal",
    category: "Websites & Portals",
    district: "North 24 Parganas",
    locationDetail: "Salt Lake Sector V, Kolkata",
    publishedAt: "2026-12-23",
    preBidDate: null,
    submissionDeadline: "2027-01-14T15:30:00+05:30",
    openingDate: "2027-01-16T11:30:00+05:30",
    estimatedValueINR: 2650000,
    emdINR: 53000,
    tenderFeeINR: 1500,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Build a searchable public directory of West Bengal MSME websites with automated screenshot capture, metadata extraction, technology detection, SEO health scoring, and human moderation dashboard.",
    expertiseFitReason:
      "Virtually identical to DEINRIM WebList Pro (deinrimapp.in/weblist/) — automated directory, screenshots, metadata & SEO signal extractor.",
    scopeOfWork: [
      "Automated URL crawler capturing responsive preview thumbnails and metadata",
      "SEO signal checks, contact extractor, and moderation queue",
      "Public searchable directory with category filters and analytics",
    ],
    requiredSkills: [
      "Web Directory / Scraper Engines",
      "React",
      "TypeScript",
      "Node.js",
      "Technical SEO",
      "OCR & Metadata Extraction",
    ],
    requiredCertifications: ["MSME Udyam"],
    minExperienceYears: 2,
    minTurnoverINR: 5000000,
    gstRequired: true,
    requiredDocuments: [
      "Live link or portfolio demonstration of a directory/web portal",
      "GST registration & non-blacklisting declaration",
    ],
    riskFlags: [
      "Crawler must strictly respect robots.txt and rate-limiting policies",
    ],
    documents: [
      { id: "d41", name: "MSME_Directory_Portal_119.pdf", type: "NIT Notice", pages: 18, sizeKb: 890, ocrUsed: false },
    ],
    events: [
      { id: "e41", type: "Published", date: "2026-12-23", summary: "New web directory tender published." },
    ],
    evidence: [
      {
        field: "Core Capability",
        page_reference: "NIT PDF, Page 6",
        excerpt: "Directory must automatically fetch metadata, screenshots, and SEO health indicators for submitted MSME portals.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "dnr-mob-005",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "DHS/WB/PHR/MOB/2026/042",
    title: "Citizen PHR Mobile App (Android/iOS) for Health Records, Appointments & Reminders",
    department: "Health & Family Welfare",
    organisation: "National Health Mission — West Bengal Cell",
    category: "Mobile applications",
    district: "Kolkata",
    locationDetail: "Salt Lake Sector III, Kolkata",
    publishedAt: "2026-12-21",
    preBidDate: "2027-01-05",
    submissionDeadline: "2027-01-21T16:30:00+05:30",
    openingDate: "2027-01-23T11:30:00+05:30",
    estimatedValueINR: 3400000,
    emdINR: 68000,
    tenderFeeINR: 2000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Patient-facing mobile app enabling citizens to store digital health records, link ABHA IDs, book clinic appointments, set medicine reminders, and check PMJAY eligibility in English and Bengali.",
    expertiseFitReason:
      "Matches Deinrim Health's PHR App & mHealth mobile ecosystem on deinrimapp.in.",
    scopeOfWork: [
      "Flutter / React Native app for Android 11+ & iOS 16+ with offline caching",
      "Medicine reminder notifications, doctor appointment slots & ABHA linking",
      "PMJAY eligibility lookup API integration & DPDP privacy controls",
    ],
    requiredSkills: [
      "Flutter",
      "React Native",
      "Android",
      "iOS",
      "ABDM / ABHA Integration",
      "REST APIs",
    ],
    requiredCertifications: [],
    minExperienceYears: 3,
    minTurnoverINR: 8000000,
    gstRequired: true,
    requiredDocuments: [
      "Play Store / App Store live links for 2 shipped apps",
      "PAN, GST & Udyam certificates",
    ],
    riskFlags: [
      "Bilingual Bengali/English localisation required before UAT",
    ],
    documents: [
      { id: "d51", name: "WB_PHR_App_RFP_042.pdf", type: "RFP / Scope", pages: 32, sizeKb: 1520, ocrUsed: false },
    ],
    events: [
      { id: "e51", type: "Published", date: "2026-12-21", summary: "Open mHealth mobile application tender published." },
    ],
    evidence: [
      {
        field: "Estimated Value",
        page_reference: "RFP PDF, Page 3",
        excerpt: "Estimated contract value: Rs. 34,00,000/- including Play Store/App Store deployment.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
  {
    id: "dnr-dm-006",
    sourceId: "tenders_wb",
    sourceName: "West Bengal Tender Portal",
    referenceNo: "WBTDCL/DM/SEO/2026/091",
    title: "Performance Marketing (Google/Meta/Bing Ads), Technical SEO & GA4 Analytics Retainer",
    department: "Tourism Department",
    organisation: "West Bengal Tourism Development Corporation Ltd.",
    category: "Digital Marketing & SEO",
    district: "Kolkata",
    locationDetail: "Hemanta Basu Sarani, Kolkata",
    publishedAt: "2026-12-24",
    preBidDate: "2027-01-03",
    submissionDeadline: "2027-01-05T14:00:00+05:30",
    openingDate: "2027-01-06T12:00:00+05:30",
    estimatedValueINR: 2400000,
    emdINR: 48000,
    tenderFeeINR: 1000,
    officialUrl: "https://tenders.wb.gov.in/",
    officialStatus: "Open",
    summary:
      "12-month digital growth agency mandate managing paid search/social campaigns on Google Ads, Meta Ads, and Microsoft/Bing Ads alongside technical SEO audits and GA4 booking conversion attribution.",
    expertiseFitReason:
      "Direct match with denrinsolutionss.com core performance marketing expertise: Google Ads, Meta Ads, Bing Ads, SEO & CPL/ROAS analytics.",
    scopeOfWork: [
      "Full-funnel Google Search/Display, Meta (FB/IG), and Bing/Microsoft Ads optimisation",
      "Technical & on-page SEO for state tourism properties & booking pages",
      "Monthly GA4 / Looker Studio dashboards tracking CPL, ROAS & bookings",
    ],
    requiredSkills: [
      "Google Ads",
      "Meta Ads",
      "Bing / Microsoft Ads",
      "Technical SEO",
      "GA4 & Conversion Tracking",
    ],
    requiredCertifications: ["MSME Udyam"],
    minExperienceYears: 3,
    minTurnoverINR: 5000000,
    gstRequired: true,
    requiredDocuments: [
      "Ad spend case studies demonstrating CPL/ROAS improvements",
      "GST registration & agency team credentials",
    ],
    riskFlags: [
      "Urgent: Closing in 5 days — ad spend excluded from agency retainer fee",
    ],
    documents: [
      { id: "d61", name: "WBTDCL_DigitalMarketing_091.pdf", type: "NIT Notice", pages: 15, sizeKb: 710, ocrUsed: false },
    ],
    events: [
      { id: "e61", type: "Published", date: "2026-12-24", summary: "Digital marketing & SEO retainer published." },
    ],
    evidence: [
      {
        field: "Channels",
        page_reference: "NIT PDF, Page 4",
        excerpt: "Scope includes Google Ads, Meta Ads, Bing/Microsoft Ads management, technical SEO and conversion tracking.",
      },
    ],
    lastVerifiedAt: "2026-12-31T09:00:00Z",
  },
  {
    id: "dnr-ai-007",
    sourceId: "cppp",
    sourceName: "Central Public Procurement Portal",
    referenceNo: "NKDA/AI/CCTV/2026/028",
    title: "AI Video Analytics & Real-Time Operational Dashboard Over Existing CCTV Feeds",
    department: "Urban Smart Infrastructure",
    organisation: "New Town Kolkata Development Authority (NKDA)",
    category: "AI & Data Analytics",
    district: "North 24 Parganas",
    locationDetail: "New Town Action Area I, Kolkata",
    publishedAt: "2026-12-22",
    preBidDate: "2027-01-06",
    submissionDeadline: "2027-01-24T15:00:00+05:30",
    openingDate: "2027-01-27T11:00:00+05:30",
    estimatedValueINR: 6200000,
    emdINR: 124000,
    tenderFeeINR: 3500,
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    officialStatus: "Open",
    summary:
      "Software-only AI computer vision layer extracting crowd density, perimeter alerts, traffic bottlenecks, and real-time operational insights directly from NKDA's existing RTSP CCTV infrastructure.",
    expertiseFitReason:
      "Matches Deinrim Solutionss' AI & Video Analytics over existing CCTV/IoT feeds plus custom analytics dashboards.",
    scopeOfWork: [
      "Software inference pipeline over 80 existing RTSP camera streams (zero new cameras)",
      "Real-time command dashboard with WhatsApp/email incident escalation",
      "Historical analytics warehouse for peak-hour traffic and civic planning",
    ],
    requiredSkills: [
      "Computer Vision / CCTV AI",
      "Python",
      "BI Dashboards & Data Migration",
      "REST APIs",
      "React",
    ],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 4,
    minTurnoverINR: 15000000,
    gstRequired: true,
    requiredDocuments: [
      "Computer vision architecture proposal & latency benchmarks",
      "Proof of prior AI/analytics or enterprise software deployments",
    ],
    riskFlags: [
      "Minimum 92% detection accuracy benchmark required during 14-day pilot",
    ],
    documents: [
      { id: "d71", name: "NKDA_AI_VideoAnalytics_028.pdf", type: "RFP / Scope", pages: 38, sizeKb: 1940, ocrUsed: false },
    ],
    events: [
      { id: "e71", type: "Published", date: "2026-12-22", summary: "Software-only AI video analytics RFP posted." },
    ],
    evidence: [
      {
        field: "Hardware Exclusion",
        page_reference: "RFP PDF, Page 5",
        excerpt: "No camera hardware supply is part of this tender; analytics software must ingest existing RTSP CCTV streams.",
      },
    ],
    lastVerifiedAt: "2026-12-31T07:30:00Z",
  },
  {
    id: "dnr-erp-008",
    sourceId: "wbtenders",
    sourceName: "West Bengal e-Tender (legacy)",
    referenceNo: "WBSEDCL/SAP/DATA/2026/167",
    title: "SAP S/4HANA Data Modernization, Analytics Dashboard & Staff Augmentation",
    department: "Power & Enterprise IT",
    organisation: "State Energy Utilities Analytics Cell",
    category: "Software & ERP",
    district: "Hooghly",
    locationDetail: "Bidyut Bhawan / Hooghly Regional Office",
    publishedAt: "2026-12-17",
    preBidDate: null,
    submissionDeadline: "2027-01-13T16:00:00+05:30",
    openingDate: "2027-01-15T11:30:00+05:30",
    estimatedValueINR: 8100000,
    emdINR: 162000,
    tenderFeeINR: 5000,
    officialUrl: "https://wbtenders.gov.in/",
    officialStatus: "Open",
    summary:
      "Legacy siloed ERP data migration into SAP S/4HANA analytics models, accompanied by custom BI reporting dashboards and 2 pre-vetted SAP/QA specialists for 12 months.",
    expertiseFitReason:
      "Matches Deinrim Solutionss' SAP S/4HANA modernization, data analytics dashboards & IT staff augmentation.",
    scopeOfWork: [
      "ETL modernization from siloed SQL/CSV exports to SAP S/4HANA analytics views",
      "Executive procurement & operations dashboards",
      "Dedicated SAP consultant + QA automation engineer augmentation",
    ],
    requiredSkills: [
      "SAP S/4HANA",
      "BI Dashboards & Data Migration",
      "Python",
      "PostgreSQL",
      "REST APIs",
    ],
    requiredCertifications: ["ISO 9001:2015"],
    minExperienceYears: 5,
    minTurnoverINR: 20000000,
    gstRequired: true,
    requiredDocuments: [
      "Audited financials & consultant CV dossier",
      "SAP / data modernization project references",
    ],
    riskFlags: [
      "Requires named SAP specialist availability within 15 days of PO",
    ],
    documents: [
      { id: "d81", name: "SAP_Modernization_167.pdf", type: "RFP / Scope", pages: 29, sizeKb: 1410, ocrUsed: false },
    ],
    events: [
      { id: "e81", type: "Published", date: "2026-12-17", summary: "SAP modernization & analytics RFP published." },
    ],
    evidence: [
      {
        field: "Turnover Criteria",
        page_reference: "RFP PDF, Page 10",
        excerpt: "Average annual turnover must be at least Rs. 2.00 Crore over preceding three financial years.",
      },
    ],
    lastVerifiedAt: "2026-12-31T08:45:00Z",
  },
];

export const SAMPLE_TENDER_TEXTS = [
  {
    label: "WB ABDM Hospital HIMS Portal (WBHF/ABDM/2027/12)",
    text: `NOTICE INVITING e-TENDER
Organisation: State Digital Health Mission, West Bengal
Tender Reference No: WBHF/ABDM/2027/12
Location: Kolkata, West Bengal

Page 1 — Summary
Work: Design, Development & Deployment of ABDM-Compliant HIMS/LIMS Web Portal and Citizen PHR Mobile App (English & Bengali).
Estimated Value: Rs. 48,00,000/- (excluding GST)
EMD: Rs. 96,000/-
Tender Fee: Rs. 2,500/-
Submission Deadline: 20 January 2027 up to 05:00 PM IST

Page 5 — Scope
1. OPD/IPD hospital management & NABL lab workflow modules.
2. ABHA ID verification & DPDP Act 2023 consent audit logging.
3. Responsive patient portal and Android/iOS PHR app.

Page 10 — Eligibility
- Valid GST, PAN, and MSME Udyam / Incorporation certificate.
- Minimum 3 years experience in healthcare/enterprise software development.
- Average annual turnover >= Rs. 1.25 Crore over last 3 FYs.
- ISO 9001:2015 certification required.`,
  },
  {
    label: "Tourism Google/Meta Ads & SEO (WBTDCL/DM/2027/05)",
    text: `e-TENDER NOTICE
Organisation: West Bengal Tourism Promotion Board
Ref: WBTDCL/DM/2027/05
Location: Kolkata, West Bengal

Page 1 — Scope & Financials
Annual retainer for Google Ads, Meta Ads (Facebook/Instagram), Microsoft/Bing Ads management, technical SEO audits, and GA4 conversion analytics.
Estimated Agency Retainer: Rs. 18,00,000/-
EMD: Rs. 36,000/-
Closing Date: 11 January 2027, 03:00 PM IST.

Page 4 — Qualification
- Minimum 3 years in performance marketing & SEO campaigns.
- Demonstrate measurable CPL reduction / ROAS improvement case studies.
- Turnover requirement: Rs. 50 Lakh average last 3 FYs. GST mandatory.`,
  },
];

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

export const INITIAL_NOTIFICATION_LOGS: NotificationLogItem[] = [
  {
    id: "n1",
    channel: "WhatsApp",
    eventType: "High-relevance match",
    tenderTitle: "ABDM-Compliant HIMS/CIMS Rollout",
    tenderRef: "WBHF/ABDM/HIMS/2026-27/108",
    sentAt: "2026-12-31 09:12 IST",
    status: "Read",
  },
  {
    id: "n2",
    channel: "WhatsApp",
    eventType: "Deadline 5 days away",
    tenderTitle: "Performance Marketing (Google/Meta/Bing Ads) & SEO",
    tenderRef: "WBTDCL/DM/SEO/2026/091",
    sentAt: "2026-12-31 08:30 IST",
    status: "Read",
  },
  {
    id: "n3",
    channel: "Email",
    eventType: "New expertise match",
    tenderTitle: "Automated Business & Startup Web Directory Portal",
    tenderRef: "WBMSME/DIR/WEB/2026-27/119",
    sentAt: "2026-12-23 14:20 IST",
    status: "Delivered",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "a1",
    timestamp: "2026-12-31 10:12:00",
    actor: "expertise_filter",
    action: "NON_EXPERTISE_PURGED",
    entity: "catalog",
    detail: "Removed hardware, LAN cabling, VAPT, physical scanning & desktop AMC tenders. Retained 6 core Deinrim domains.",
  },
  {
    id: "a2",
    timestamp: "2026-12-31 09:10:04",
    actor: "source_sync_worker",
    action: "SYNC_COMPLETED",
    entity: "wbtenders.gov.in",
    detail: "Synced curated health-tech, ERP, web directory & mobile tenders.",
  },
  {
    id: "a3",
    timestamp: "2026-12-28 16:12:41",
    actor: BOOTSTRAPPED_ADMIN_EMAIL,
    action: "DEADLINE_UPDATED",
    entity: "WBHF/ABDM/HIMS/2026-27/108",
    detail: "Corrigendum I recorded: extended deadline to 16 Jan 2027.",
  },
];

export const ROADMAP_RELEASES = [
  {
    phase: "Release 1",
    title: "Live Database & Admin MVP",
    status: "Live Now",
    color: "from-indigo-600 to-violet-600",
    items: [
      "Firebase Firestore database & Google Admin Sign-In",
      "Strict expertise-only filtering matched to Deinrim & WebList Pro",
      "AI PDF summary & structured extraction with page-level evidence",
      "Weighted 6-signal matching with separate hard eligibility gates",
      "System Admin console for tender CRUD, settings & onboarding inbox",
    ],
  },
  {
    phase: "Release 2",
    title: "Automated Portal Connectors",
    status: "Next Phase",
    color: "from-sky-500 to-cyan-500",
    items: [
      "Scheduled West Bengal e-Tender & CPPP notice sync workers",
      "Automated corrigendum, extension & cancellation alerts",
      "WhatsApp Cloud API webhook delivery tracking & templates",
      "Exportable bid readiness dossiers & team owner assignments",
    ],
  },
  {
    phase: "Release 3",
    title: "Pan-India SaaS Expansion",
    status: "Roadmap",
    color: "from-emerald-500 to-teal-500",
    items: [
      "Authorised GeM API connector for software & marketing RFPs",
      "Multi-tenant Razorpay subscription billing & automated invoicing",
      "Private enterprise RFP feeds & API webhooks",
    ],
  },
];
