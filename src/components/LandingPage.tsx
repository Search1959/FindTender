import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Database,
  FileSearch,
  Globe,
  Layers,
  Lock,
  Menu,
  Megaphone,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import {
  BLUEPRINT_PDF_URL,
  CATEGORY_COLORS,
  DEFAULT_WEIGHTS,
  DOC_ANALYSIS_IMAGE_URL,
  HERO_IMAGE_URL,
  INITIAL_SOURCES,
  IT_CATEGORY_MATRIX,
  PRICING_PLANS,
  ROADMAP_RELEASES,
  TECH_DISTRICT_IMAGE_URL,
  WB_DISTRICTS,
} from "../data/blueprintData";
import { formatExactINR } from "../lib/matchingEngine";
import { submitInquiryToDb } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import type { ITTenderCategory } from "../types/tender";
import { ResilientImage } from "./ResilientImage";

interface LandingPageProps {
  onOpenWorkspace: (initialSection?: string) => void;
}

const CATEGORY_ICONS: Record<ITTenderCategory, React.ComponentType<{ className?: string }>> = {
  "Software & ERP": Layers,
  "Healthcare Systems": Activity,
  "Websites & Portals": Globe,
  "Mobile applications": Smartphone,
  "Digital Marketing & SEO": Megaphone,
  "AI & Data Analytics": BarChart3,
};

const MATCH_WEIGHT_ROWS = [
  { signal: "Expertise category fit", weight: DEFAULT_WEIGHTS.serviceCategory, bar: "from-indigo-600 to-violet-600", example: "Healthcare HIMS/LIMS, Odoo ERP, WebList portals, SEO/Ads & AI" },
  { signal: "Technical skills match", weight: DEFAULT_WEIGHTS.technicalSkills, bar: "from-violet-600 to-fuchsia-600", example: "ABDM, Odoo, Laravel, React, Flutter, Google Ads, Python CV" },
  { signal: "Eligibility match", weight: DEFAULT_WEIGHTS.eligibility, bar: "from-emerald-500 to-teal-500", example: "Turnover, GST, ISO & MSME Udyam compared transparently" },
  { signal: "Location relevance", weight: DEFAULT_WEIGHTS.location, bar: "from-sky-500 to-blue-600", example: "Kolkata, Salt Lake, New Town & West Bengal coverage" },
  { signal: "Tender value preference", weight: DEFAULT_WEIGHTS.tenderValue, bar: "from-amber-500 to-orange-500", example: "Estimated contract value inside your target range" },
  { signal: "Experience relevance", weight: DEFAULT_WEIGHTS.experience, bar: "from-pink-500 to-rose-500", example: "Years in business and past shipped portfolios" },
];

export function LandingPage({ onOpenWorkspace }: LandingPageProps) {
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Kolkata");
  const [selectedPlan, setSelectedPlan] = useState("Professional");
  const [selectedServices, setSelectedServices] = useState<ITTenderCategory[]>([
    "Software & ERP",
    "Healthcare Systems",
    "Websites & Portals",
  ]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const toggleService = (cat: ITTenderCategory) => {
    setSelectedServices((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handlePlanSelect = (planName: string) => {
    setSelectedPlan(planName);
    document.getElementById("onboarding")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      setFormError("Please complete company name, contact name, and business email.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid business email address.");
      return;
    }
    setSubmitting(true);
    try {
      const id = await submitInquiryToDb({
        companyName: companyName.trim(),
        contactName: contactName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        district,
        selectedPlan,
        services: selectedServices,
        message: message.trim(),
      });
      setSubmittedRef(id);
      setCompanyName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setFormError("Could not save inquiry to the database right now. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FF] text-[#0F172A]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#1E1B4B] whitespace-nowrap shrink-0"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg" />
            Tender Finder
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
            <a href="#expertise" className="hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0">
              Expertise
            </a>
            <a href="#platform" className="hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#matching" className="hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0">
              Matching
            </a>
            <a href="#pricing" className="hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <a href="#roadmap" className="hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0">
              Roadmap
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onOpenWorkspace(user ? "dashboard" : "admin")}
              className="px-4 py-2 text-sm font-semibold text-white brand-gradient rounded-xl shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAdmin ? "Admin Console" : "Open Workspace"}
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#1E1B4B] rounded-lg hover:bg-indigo-50"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-indigo-100 bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-[#334155]">
            <a href="#expertise" onClick={() => setMobileMenuOpen(false)}>Expertise</a>
            <a href="#platform" onClick={() => setMobileMenuOpen(false)}>Platform</a>
            <a href="#matching" onClick={() => setMobileMenuOpen(false)}>Matching</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <a href="#roadmap" onClick={() => setMobileMenuOpen(false)}>Roadmap</a>
            <a href="#onboarding" onClick={() => setMobileMenuOpen(false)}>Onboarding</a>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Vibrant Hero Section */}
        <section className="hero-mesh border-b border-indigo-100">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#4F46E5] tracking-wide mb-4">
                  Deinrim Solutionss · West Bengal · Expertise-Only Tender Radar
                </p>
                <h1
                  className="text-[clamp(2.35rem,4.3vw,3.75rem)] font-extrabold tracking-tight leading-[1.06] text-[#0F172A] max-w-xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Discover. Analyse.{" "}
                  <span className="brand-gradient-text">Match. Apply.</span>
                </h1>
                <p className="mt-6 text-[16px] leading-[1.68] text-[#334155] max-w-[54ch]">
                  Tailored exclusively to the services shipped across{" "}
                  <strong className="text-[#1E1B4B]">deinrimapp.in/weblist/</strong> and{" "}
                  <strong className="text-[#1E1B4B]">denrinsolutionss.com</strong> —
                  Odoo/SAP ERP, Bharat HIMS/LIMS healthcare software, web directories,
                  mobile apps, SEO &amp; performance ads, and AI video analytics. Zero
                  hardware or cabling noise.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    onClick={() => onOpenWorkspace("dashboard")}
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white brand-gradient rounded-xl shadow-md shadow-indigo-500/20 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Launch Tender Workspace
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onOpenWorkspace("admin")}
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#1E1B4B] bg-white border border-indigo-200 rounded-xl hover:bg-indigo-50/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-[#4F46E5]" />
                    System Admin Login
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#475569]">
                  <span>Firebase Firestore Database</span>
                  <span aria-hidden="true">·</span>
                  <span>Gemini AI PDF Extractor</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={BLUEPRINT_PDF_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#4F46E5] hover:underline"
                  >
                    Production Blueprint PDF
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[340px] lg:min-h-[430px] rounded-2xl overflow-hidden shadow-xl shadow-indigo-950/15 border border-white">
                  <ResilientImage
                    src={HERO_IMAGE_URL}
                    alt="Software and digital engineering team reviewing matched government tender opportunities"
                    fallbackTitle="Tender Finder by Deinrim Solutionss"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/50 to-transparent p-6 text-white">
                    <p className="text-xs text-sky-200 font-medium">
                      Live Expertise Filter Active
                    </p>
                    <p className="text-lg font-bold mt-0.5">
                      6 Verified Domains · 0 Unrelated Tenders
                    </p>
                    <p className="text-xs text-white/80 mt-1">
                      Hardware, LAN cabling, VAPT, physical scanning &amp; desktop AMC tenders removed automatically.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Colorful Metric Cards Row */}
            <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Core Expertise Domains", value: "6", sub: "Synced from your 2 sites", gradient: "from-indigo-600 to-violet-600" },
                { label: "Curated Pipeline Value", value: "₹4.29 Cr", sub: "Across 8 open RFPs", gradient: "from-emerald-500 to-teal-500" },
                { label: "Database & Auth", value: "Live", sub: "Firestore + Google Admin", gradient: "from-sky-500 to-blue-600" },
                { label: "AI PDF Evidence", value: "Gemini", sub: "Structured page citations", gradient: "from-pink-500 to-rose-500" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-indigo-100/90 p-5 card-lift overflow-hidden relative"
                >
                  <div className={`h-1 w-full bg-gradient-to-r ${stat.gradient} absolute top-0 left-0`} />
                  <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Verified Deinrim Expertise Section */}
        <section id="expertise" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#4F46E5] mb-2">
                Expertise-Only Filtering
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
                Only tenders matching what Deinrim Solutionss actually builds
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Scanned directly from <strong>deinrimapp.in/weblist/</strong> and{" "}
                <strong>denrinsolutionss.com</strong>. Unrelated categories like hardware
                supply, LAN cabling, CERT-In VAPT audits, physical scanning, and desktop
                AMC have been purged completely.
              </p>
            </div>
            <button
              onClick={() => onOpenWorkspace("tenders")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:text-[#7C3AED] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect curated tenders
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {IT_CATEGORY_MATRIX.map((item) => {
              const Icon = CATEGORY_ICONS[item.category];
              const col = CATEGORY_COLORS[item.category];
              return (
                <div
                  key={item.category}
                  className="bg-white rounded-2xl border border-indigo-100 p-6 card-lift flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${col.softBg} ${col.text}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A]">{item.category}</h3>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      {item.exampleOpportunity}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#64748B] truncate">{item.matchingSignals}</span>
                    <span className={`font-semibold shrink-0 ${col.text}`}>
                      Active
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Platform Capabilities — Vibrant Asymmetric Bento */}
        <section id="platform" className="bg-white border-y border-indigo-100 py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Feature 1: AI PDF Analyzer */}
              <div className="lg:col-span-2 bg-gradient-to-br from-[#F5F7FF] via-white to-[#ECFEFF] border border-indigo-100 rounded-2xl p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4F46E5] mb-3">
                    <FileSearch className="w-4 h-4" />
                    AI Document Analysis
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#0F172A]">
                    Drop any tender PDF for instant structured extraction
                  </h3>
                  <p className="mt-3 text-sm text-[#475569] leading-relaxed max-w-xl">
                    Extract NIT reference, EMD, tender value, deadlines, technical stack,
                    and eligibility flags with verbatim page-level citations. Missing
                    clauses stay explicitly marked as unknown—never guessed.
                  </p>
                  <button
                    onClick={() => onOpenWorkspace("analyzer")}
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#4F46E5] rounded-xl hover:bg-[#4338CA] transition-colors cursor-pointer"
                  >
                    Open Live AI PDF Analyzer
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="h-56 rounded-xl overflow-hidden border border-indigo-100">
                  <ResilientImage
                    src={DOC_ANALYSIS_IMAGE_URL}
                    alt="Clean editorial desk with technical RFP specification binders and aluminum laptop"
                    fallbackTitle="AI PDF Extraction & Evidence"
                  />
                </div>
              </div>

              {/* Feature 2 & 3 Stacked */}
              <div className="flex flex-col gap-6">
                <div className="dark-mesh text-white rounded-2xl p-7 flex-1 flex flex-col justify-between shadow-lg shadow-indigo-950/15">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 mb-3">
                      <Database className="w-4 h-4" />
                      Firebase Cloud Database
                    </div>
                    <h3 className="text-xl font-bold">
                      Protected System Admin Console &amp; Live Persistence
                    </h3>
                    <p className="mt-2.5 text-sm text-white/80 leading-relaxed">
                      Real Google Sign-In, hardened Firestore security rules, live tender
                      CRUD, dynamic scoring settings, onboarding inquiries inbox, and
                      immutable audit logs.
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenWorkspace("admin")}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-white cursor-pointer"
                  >
                    Open System Admin Login
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-3">
                      <ShieldCheck className="w-4 h-4" />
                      Hard Eligibility Separation
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A]">
                      Relevance never hides mandatory fail flags
                    </h3>
                    <p className="mt-2 text-sm text-[#334155] leading-relaxed">
                      Every opportunity surfaces Meets, Does not meet, Unknown, and Needs
                      verification independently from the 0–100 match score.
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenWorkspace("profile")}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    Tune Company Profile →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Weighted Matching Engine & Sources */}
        <section id="matching" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#7C3AED] mb-2">
                Sources &amp; Signal Model
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
                Transparent scoring over approved procurement portals
              </h2>
              <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                System admins can calibrate these 6 signal weights live from the Admin
                Settings console and persist them directly in Firestore.
              </p>

              <div className="mt-6 h-48 rounded-2xl overflow-hidden border border-indigo-100">
                <ResilientImage
                  src={TECH_DISTRICT_IMAGE_URL}
                  alt="Modern glass IT park skyline representing West Bengal technology hub"
                  fallbackTitle="West Bengal IT Hub"
                />
              </div>

              <div className="mt-5 divide-y divide-indigo-100 text-xs">
                {INITIAL_SOURCES.map((src) => (
                  <div key={src.id} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F172A]">{src.name}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[#4F46E5] hover:underline"
                    >
                      {src.url.replace("https://", "").split("/")[0]}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-indigo-100 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-indigo-100">
                <h3 className="text-base font-bold text-[#0F172A]">
                  6-Signal Weighted Relevance Model
                </h3>
                <span className="text-xs font-mono font-semibold text-[#4F46E5] tabular-nums">
                  100% Total
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {MATCH_WEIGHT_ROWS.map((row) => (
                  <div key={row.signal}>
                    <div className="flex items-baseline justify-between gap-4 mb-1.5">
                      <span className="text-sm font-semibold text-[#0F172A]">{row.signal}</span>
                      <span className="text-sm font-mono font-bold text-[#4F46E5] tabular-nums">
                        {row.weight}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-indigo-50 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${row.bar}`}
                        style={{ width: `${Math.min(100, row.weight * 2.8)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-[#64748B]">{row.example}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Hybrid Pricing Plans */}
        <section id="pricing" className="bg-white border-y border-indigo-100 py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#4F46E5] mb-2">
                Hybrid Pricing Model
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
                One-time setup plus predictable monthly intelligence
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                Excluding applicable GST. Choose a tier to submit an onboarding inquiry
                straight to the Firestore admin inbox.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl p-8 card-lift ${
                    plan.recommended
                      ? "dark-mesh text-white shadow-xl shadow-indigo-900/20"
                      : "bg-[#F8FAFF] border border-indigo-100 text-[#0F172A]"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    {plan.recommended && (
                      <span className="text-xs font-semibold text-sky-300">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className={`mt-1 text-xs ${plan.recommended ? "text-white/75" : "text-[#64748B]"}`}>
                    {plan.audience}
                  </p>

                  <div className={`mt-6 pt-6 border-t ${plan.recommended ? "border-white/15" : "border-indigo-100"}`}>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold tabular-nums">
                        {formatExactINR(plan.monthlyFeeINR)}
                      </span>
                      <span className={`text-sm ${plan.recommended ? "text-white/70" : "text-[#64748B]"}`}>
                        / mo
                      </span>
                    </div>
                    <p className={`mt-1 text-xs tabular-nums ${plan.recommended ? "text-sky-200" : "text-[#475569]"}`}>
                      + {formatExactINR(plan.onboardingFeeINR)} one-time onboarding
                    </p>
                  </div>

                  <ul className={`mt-6 space-y-2.5 text-sm flex-1 ${plan.recommended ? "text-white/90" : "text-[#334155]"}`}>
                    {plan.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.recommended ? "text-emerald-300" : "text-[#4F46E5]"}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePlanSelect(plan.name)}
                    className={`mt-7 w-full py-2.5 px-4 text-sm font-semibold rounded-xl transition-opacity cursor-pointer ${
                      plan.recommended
                        ? "bg-white text-[#1E1B4B] hover:bg-indigo-50"
                        : "brand-gradient text-white hover:opacity-95"
                    }`}
                  >
                    Select {plan.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Roadmap */}
        <section id="roadmap" className="max-w-[1200px] mx-auto px-6 py-20">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Delivery Roadmap
          </h2>
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ROADMAP_RELEASES.map((rel) => (
              <div
                key={rel.phase}
                className="bg-white border border-indigo-100 rounded-2xl overflow-hidden card-lift"
              >
                <div className={`h-2 w-full bg-gradient-to-r ${rel.color}`} />
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                    <span className="font-bold text-[#4F46E5]">{rel.phase}</span>
                    <span>{rel.status}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">{rel.title}</h3>
                  <ul className="mt-4 space-y-2 text-sm text-[#475569]">
                    {rel.items.map((item) => (
                      <li key={item} className="pb-2 border-b border-slate-100 last:border-b-0 last:pb-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Onboarding Inquiry Form (Saves directly to Firebase Firestore!) */}
        <section id="onboarding" className="bg-white border-t border-indigo-100 py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#4F46E5] mb-2">
                  Connected to Firestore
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
                  Request onboarding or partner setup
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  Submissions save directly to the protected Firestore database and appear
                  live inside your <strong>System Admin Inbox</strong>.
                </p>
                <div className="mt-6 space-y-2 text-sm text-[#334155]">
                  <p>Portfolio 1: deinrimapp.in/weblist/</p>
                  <p>Portfolio 2: denrinsolutionss.com</p>
                  <p>Market: West Bengal &amp; India</p>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#F5F7FF] border border-indigo-100 rounded-2xl p-6 sm:p-8">
                {submittedRef ? (
                  <div className="py-8 text-center">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                      <Check className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0F172A]">
                      Saved to database!
                    </h3>
                    <p className="mt-2 text-sm text-[#475569]">
                      Inquiry ID:{" "}
                      <span className="font-mono font-semibold text-[#4F46E5]">
                        {submittedRef}
                      </span>
                    </p>
                    <button
                      onClick={() => setSubmittedRef(null)}
                      className="mt-6 text-sm font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Company Name *"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
                      />
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Contact Person *"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Business Email *"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="WhatsApp / Mobile"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl"
                      >
                        {WB_DISTRICTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl"
                      >
                        {PRICING_PLANS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({formatExactINR(p.monthlyFeeINR)}/mo)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {IT_CATEGORY_MATRIX.map(({ category }) => {
                        const active = selectedServices.includes(category);
                        return (
                          <button
                            type="button"
                            key={category}
                            onClick={() => toggleService(category)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                                : "bg-white text-[#334155] border-indigo-200 hover:border-[#4F46E5]"
                            }`}
                          >
                            {category}
                          </button>
                        );
                      })}
                    </div>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Optional notes or target tender requirements..."
                      className="w-full px-3.5 py-2 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
                    />
                    {formError && (
                      <p className="text-xs font-medium text-rose-700" role="alert">
                        {formError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 text-sm font-semibold text-white brand-gradient rounded-xl hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? "Saving to Database..." : "Submit Onboarding Inquiry"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Vibrant Dark Footer */}
      <footer className="dark-mesh text-white/85 py-12">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/15">
            <div className="flex items-center gap-3">
              <img src="/favicon.svg" alt="" className="w-9 h-9 rounded-xl" />
              <div>
                <p className="text-lg font-extrabold text-white tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                  Tender Finder
                </p>
                <p className="text-xs text-sky-200">
                  Deinrim Solutionss · deinrimapp.in/weblist/ · denrinsolutionss.com
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <button onClick={() => onOpenWorkspace("dashboard")} className="hover:text-white cursor-pointer">
                Workspace
              </button>
              <button onClick={() => onOpenWorkspace("admin")} className="hover:text-white cursor-pointer">
                System Admin
              </button>
              <a href={BLUEPRINT_PDF_URL} target="_blank" rel="noreferrer" className="hover:text-white">
                Blueprint PDF
              </a>
            </div>
          </div>
          <p className="pt-6 text-xs text-white/60 leading-relaxed max-w-4xl">
            Tender Finder is an opportunity intelligence platform powered by Firebase
            Firestore &amp; Google Auth. Official procurement portals remain the
            authoritative source for notices and submissions.
          </p>
        </div>
      </footer>
    </div>
  );
}
