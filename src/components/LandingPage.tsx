import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  Menu,
  X,
} from "lucide-react";
import {
  BLUEPRINT_PDF_URL,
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
import type { ITTenderCategory } from "../types/tender";
import { ResilientImage } from "./ResilientImage";

interface LandingPageProps {
  onOpenWorkspace: (initialSection?: string) => void;
}

const MATCH_WEIGHT_ROWS = [
  {
    signal: "Service / category relevance",
    weight: DEFAULT_WEIGHTS.serviceCategory,
    example: "Software development tender matches software service profile",
  },
  {
    signal: "Technical skills match",
    weight: DEFAULT_WEIGHTS.technicalSkills,
    example: "Tender requires Laravel and MySQL; company lists those skills",
  },
  {
    signal: "Eligibility match",
    weight: DEFAULT_WEIGHTS.eligibility,
    example: "Turnover, GST, and certifications compared with verified profile",
  },
  {
    signal: "Location relevance",
    weight: DEFAULT_WEIGHTS.location,
    example: "Work district compared with registered and service coverage areas",
  },
  {
    signal: "Tender value preference",
    weight: DEFAULT_WEIGHTS.tenderValue,
    example: "Estimated value fits company's chosen contract range",
  },
  {
    signal: "Experience relevance",
    weight: DEFAULT_WEIGHTS.experience,
    example: "Years in business and similar project references",
  },
];

export function LandingPage({ onOpenWorkspace }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Onboarding inquiry form state
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Kolkata");
  const [selectedPlan, setSelectedPlan] = useState("Professional");
  const [selectedServices, setSelectedServices] = useState<ITTenderCategory[]>([
    "Software development",
    "Website services",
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
    const el = document.getElementById("onboarding");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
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
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          district,
          selectedPlan,
          services: selectedServices,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not submit your request. Please try again.");
      } else {
        setSubmittedRef(data.inquiry?.id || "REGISTERED");
        setCompanyName("");
        setContactName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setFormError("Network error while sending request. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Strictly 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#0F223D] whitespace-nowrap shrink-0"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Tender Finder
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
            <a
              href="#platform"
              className="hover:text-[#0F223D] transition-colors whitespace-nowrap shrink-0"
            >
              Platform
            </a>
            <a
              href="#sources"
              className="hover:text-[#0F223D] transition-colors whitespace-nowrap shrink-0"
            >
              Sources
            </a>
            <a
              href="#matching"
              className="hover:text-[#0F223D] transition-colors whitespace-nowrap shrink-0"
            >
              Matching
            </a>
            <a
              href="#pricing"
              className="hover:text-[#0F223D] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <a
              href="#roadmap"
              className="hover:text-[#0F223D] transition-colors whitespace-nowrap shrink-0"
            >
              Roadmap
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onOpenWorkspace("dashboard")}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Workspace
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#0F223D] rounded-lg hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E2E8F0] bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-[#334155]">
            <a href="#platform" onClick={() => setMobileMenuOpen(false)}>
              Platform
            </a>
            <a href="#sources" onClick={() => setMobileMenuOpen(false)}>
              Sources
            </a>
            <a href="#matching" onClick={() => setMobileMenuOpen(false)}>
              Matching
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <a href="#roadmap" onClick={() => setMobileMenuOpen(false)}>
              Roadmap
            </a>
            <a href="#onboarding" onClick={() => setMobileMenuOpen(false)}>
              Request Onboarding
            </a>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#2563EB] tracking-wide mb-4">
                  Deinrim Solutionss · West Bengal, India · IT & Software
                </p>
                <h1
                  className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] text-[#0F223D] max-w-xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Discover. Analyse. Match. Apply.
                </h1>
                <p className="mt-6 text-[16px] leading-[1.65] text-[#475569] max-w-[54ch]">
                  A multi-tenant tender intelligence platform for West Bengal IT and
                  software companies. Collect notices from approved portals, extract
                  eligibility criteria with page-level evidence, and manage every bid
                  deadline from one calm workspace.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => onOpenWorkspace("dashboard")}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Launch Interactive Workspace
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onOpenWorkspace("analyzer")}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0F223D] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try AI PDF Analyzer
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#64748B]">
                  <span>Hybrid onboarding + recurring SaaS</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={BLUEPRINT_PDF_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#0F223D] font-medium hover:text-[#2563EB] underline underline-offset-4"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Read Production Blueprint (21 pages)
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[320px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#0F223D]">
                  <ResilientImage
                    src={HERO_IMAGE_URL}
                    alt="Software engineering team reviewing West Bengal IT procurement tenders in a bright modern consultancy office"
                    fallbackTitle="Tender Finder Intelligence Workspace"
                  />
                </div>
              </div>
            </div>

            {/* Key Metric Summary Row (full-width below the hero split) */}
            <div className="mt-14 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="text-2xl lg:text-3xl font-bold text-[#0F223D] tabular-nums">
                  10
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Targeted IT & software tender categories
                </p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-bold text-[#0F223D] tabular-nums">
                  4 Portals
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  WB e-Tender, WB Portal, CPPP & GeM roadmap
                </p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-bold text-[#0F223D] tabular-nums">
                  6 Signals
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Weighted scoring kept separate from eligibility
                </p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-bold text-[#0F223D] tabular-nums">
                  12 Weeks
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Structured MVP build roadmap to launch
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Platform Capabilities — Asymmetric Bento Layout */}
        <section id="platform" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#2563EB] mb-2">Core Platform</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
              One calm pipeline from notice discovery to submission checklist
            </h2>
            <p className="mt-3 text-[#475569] leading-relaxed">
              Tender Finder replaces manual portal refreshing and ad-hoc PDF skimming
              with structured extraction, transparent eligibility flags, and timely alerts.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Large Primary Feature */}
            <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-[#64748B]">01 · AI Document Analysis</p>
                <h3 className="mt-2 text-2xl font-semibold text-[#0F223D]">
                  Structured PDF extraction anchored to exact page evidence
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] max-w-[60ch]">
                  Upload tender NIT or RFP documents (with OCR fallback for scanned
                  pages) and receive strict JSON output covering estimated value, EMD,
                  deadlines, technical stack, mandatory annexures, and risk flags. Missing
                  values stay explicitly marked as unknown—never guessed.
                </p>
                <button
                  onClick={() => onOpenWorkspace("analyzer")}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  Open live PDF Analyzer
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
              <div className="h-56 sm:h-64 rounded-lg overflow-hidden border border-[#E2E8F0]">
                <ResilientImage
                  src={DOC_ANALYSIS_IMAGE_URL}
                  alt="Neatly bound technical tender specification folders and laptop on a pale stone desk"
                  fallbackTitle="Document Analysis & Page Evidence"
                />
              </div>
            </div>

            {/* Right stacked capabilities */}
            <div className="flex flex-col gap-6">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-7 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">02 · Ingestion & Dedup</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#0F223D]">
                    Separate connectors, one clean canonical record
                  </h3>
                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
                    Every portal uses its own isolated adapter with health monitoring,
                    content checksums, and corrigendum history so deadline extensions
                    never overwrite prior records.
                  </p>
                </div>
                <p className="mt-4 pt-4 border-t border-[#F1F5F9] text-xs text-[#64748B] font-mono">
                  fetchNotices · fetchDetails · fetchUpdates
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-7 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">03 · Alert Automation</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#0F223D]">
                    WhatsApp Cloud API & email digests with consent
                  </h3>
                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">
                    Deliver approved template alerts for high-relevance matches, 72h/24h
                    deadlines, corrigenda, and cancellations with full quiet hours and
                    opt-out records.
                  </p>
                </div>
                <button
                  onClick={() => onOpenWorkspace("notifications")}
                  className="mt-4 pt-4 border-t border-[#F1F5F9] inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  Preview WhatsApp template
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Honest Positioning Note */}
          <div className="mt-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-sm text-[#334155] leading-relaxed max-w-4xl">
              <span className="font-semibold text-[#0F223D]">Positioning & responsibility:</span>{" "}
              Tender Finder is an opportunity intelligence and bid-tracking SaaS—not a
              government portal, bidding agent, or guarantee of contract wins. Official
              tender notices remain authoritative; customers submit bids directly on the
              relevant portal.
            </p>
            <button
              onClick={() => onOpenWorkspace("tenders")}
              className="text-sm font-semibold text-[#0F223D] hover:text-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Sample Tenders →
            </button>
          </div>
        </section>

        {/* Approved Procurement Sources & Regional Context */}
        <section id="sources" className="bg-white border-y border-[#E2E8F0] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#2563EB] mb-2">
                  Approved Sources & Strategy
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
                  Built around West Bengal procurement workflows
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  Connectors run only through permitted feeds, exports, public notice
                  pages, or authorised partner APIs. We never bypass CAPTCHAs, login
                  restrictions, or portal terms.
                </p>
                <div className="mt-7 h-56 rounded-xl overflow-hidden border border-[#E2E8F0]">
                  <ResilientImage
                    src={TECH_DISTRICT_IMAGE_URL}
                    alt="Contemporary glass commercial IT towers in morning daylight"
                    fallbackTitle="West Bengal IT & Software Sector"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 pr-4">Procurement Source</th>
                      <th className="py-3 px-4">Access Method</th>
                      <th className="py-3 pl-4">Phase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-sm">
                    {INITIAL_SOURCES.map((src) => (
                      <tr key={src.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-4 pr-4">
                          <div className="font-semibold text-[#0F223D]">{src.name}</div>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono text-[#2563EB] hover:underline mt-0.5"
                          >
                            {src.url.replace("https://", "")}
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        </td>
                        <td className="py-4 px-4 text-[#475569]">{src.accessMethod}</td>
                        <td className="py-4 pl-4 text-xs text-[#334155]">
                          {src.health === "Planned" ? "Phase 2" : "MVP"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
                  <h3 className="text-base font-semibold text-[#0F223D] mb-4">
                    10 IT & Software Tender Categories Covered
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    {IT_CATEGORY_MATRIX.map((item) => (
                      <div key={item.category} className="pb-3 border-b border-[#F1F5F9]">
                        <p className="text-sm font-semibold text-[#0F223D]">
                          {item.category}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {item.exampleOpportunity}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Weighted Matching Engine Breakdown */}
        <section id="matching" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#2563EB] mb-2">Matching Engine</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
                Explainable relevance scores separated from eligibility gates
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                A website development agency should not receive every hardware tender
                simply because it contains the word &ldquo;computer&rdquo;. Tender Finder
                computes a weighted score across six transparent signals—and displays hard
                eligibility failures separately.
              </p>

              <div className="mt-8 space-y-3 border-t border-[#E2E8F0] pt-6 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#0F223D]">80 – 100</span>
                  <span className="text-[#475569]">High relevance · Immediate alert</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#0F223D]">60 – 79</span>
                  <span className="text-[#475569]">Medium relevance · Daily digest</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#0F223D]">40 – 59</span>
                  <span className="text-[#475569]">Low relevance · Dashboard only</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#0F223D]">Below 40</span>
                  <span className="text-[#64748B]">Suppressed from standard alerts</span>
                </div>
              </div>

              <button
                onClick={() => onOpenWorkspace("profile")}
                className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] transition-colors cursor-pointer"
              >
                Test Matching With Your Profile
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
                <h3 className="text-base font-semibold text-[#0F223D]">
                  Initial Weighted Signal Distribution
                </h3>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  Total: 100%
                </span>
              </div>

              <div className="mt-5 space-y-5">
                {MATCH_WEIGHT_ROWS.map((row) => (
                  <div key={row.signal}>
                    <div className="flex items-baseline justify-between gap-4 mb-1.5">
                      <span className="text-sm font-medium text-[#0F223D]">
                        {row.signal}
                      </span>
                      <span className="text-sm font-mono font-semibold text-[#2563EB] tabular-nums">
                        {row.weight}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2563EB] rounded-full"
                        style={{ width: `${row.weight * 2.5}%`, maxWidth: "100%" }}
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
        <section id="pricing" className="bg-white border-y border-[#E2E8F0] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#2563EB] mb-2">
                Hybrid Pricing Model
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
                One-time onboarding plus predictable monthly intelligence
              </h2>
              <p className="mt-3 text-sm text-[#475569]">
                Suggested launch pricing excluding applicable GST. Razorpay signature
                verification activates paid subscriptions strictly server-side.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-xl p-8 border transition-colors ${
                    plan.recommended
                      ? "border-[#2563EB] bg-[#F8FAFC]"
                      : "border-[#E2E8F0] bg-white"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold text-[#0F223D]">{plan.name}</h3>
                    {plan.recommended && (
                      <span className="text-xs font-semibold text-[#2563EB]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#64748B]">{plan.audience}</p>

                  <div className="mt-6 pt-6 border-t border-[#E2E8F0]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-bold text-[#0F223D] tabular-nums">
                        {formatExactINR(plan.monthlyFeeINR)}
                      </span>
                      <span className="text-sm text-[#64748B]">/ month</span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569] tabular-nums">
                      + {formatExactINR(plan.onboardingFeeINR)} one-time onboarding
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm text-[#334155] flex-1">
                    {plan.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-1.5 text-xs text-[#475569]">
                    <div className="flex justify-between gap-2">
                      <dt>Users</dt>
                      <dd className="font-medium text-[#0F223D]">{plan.limits.users}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>AI Analyses</dt>
                      <dd className="font-medium text-[#0F223D]">
                        {plan.limits.aiAnalysesPerMonth}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Categories</dt>
                      <dd className="font-medium text-[#0F223D]">
                        {plan.limits.categories}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Alerts</dt>
                      <dd className="font-medium text-[#0F223D]">{plan.limits.alerts}</dd>
                    </div>
                  </dl>

                  <button
                    onClick={() => handlePlanSelect(plan.name)}
                    className={`mt-7 w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                      plan.recommended
                        ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                        : "bg-[#0F223D] text-white hover:bg-[#173054]"
                    }`}
                  >
                    Select {plan.name} Plan
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Release Roadmap */}
        <section id="roadmap" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#2563EB] mb-2">Delivery Plan</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
              Phased rollout from sellable MVP to pan-India expansion
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ROADMAP_RELEASES.map((rel) => (
              <div
                key={rel.phase}
                className="bg-white border border-[#E2E8F0] rounded-xl p-7 flex flex-col"
              >
                <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                  <span className="font-semibold text-[#2563EB]">{rel.phase}</span>
                  <span>{rel.status}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#0F223D]">{rel.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#475569] leading-relaxed">
                  {rel.items.map((item) => (
                    <li key={item} className="pb-2 border-b border-[#F1F5F9] last:border-b-0 last:pb-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Onboarding Inquiry / Lead Capture */}
        <section id="onboarding" className="bg-white border-t border-[#E2E8F0] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#2563EB] mb-2">
                  Company Onboarding
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[#0F223D]">
                  Request your West Bengal IT company setup
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  Share your company profile and target IT tender categories. Our team
                  configures your matching weights, service coverage districts, and
                  WhatsApp alert consent during onboarding.
                </p>
                <div className="mt-8 space-y-3 text-sm text-[#334155]">
                  <p>Product Owner: Deinrim Solutionss</p>
                  <p>Initial Market: West Bengal, India</p>
                  <p>Target Sector: IT & Software Services</p>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
                {submittedRef ? (
                  <div className="py-8 text-center">
                    <div className="w-11 h-11 mx-auto rounded-full bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center mb-4">
                      <Check className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-semibold text-[#0F223D]">
                      Onboarding request received
                    </h3>
                    <p className="mt-2 text-sm text-[#475569]">
                      Reference ID:{" "}
                      <span className="font-mono font-medium text-[#0F223D]">
                        {submittedRef}
                      </span>
                      . You can explore the interactive workspace right now while our team
                      reviews your profile.
                    </p>
                    <div className="mt-6 flex items-center justify-center gap-4">
                      <button
                        onClick={() => onOpenWorkspace("dashboard")}
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] cursor-pointer"
                      >
                        Open Workspace
                      </button>
                      <button
                        onClick={() => setSubmittedRef(null)}
                        className="text-sm font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Submit another request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="companyName"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          Company / Legal Name *
                        </label>
                        <input
                          id="companyName"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g. Bengal Stack Technologies"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contactName"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          Contact Person *
                        </label>
                        <input
                          id="contactName"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          Business Email *
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="bids@company.in"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          WhatsApp / Mobile Number
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98300 XXXXX"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="district"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          Primary District
                        </label>
                        <select
                          id="district"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        >
                          {WB_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="plan"
                          className="block text-xs font-medium text-[#334155] mb-1.5"
                        >
                          Preferred Plan
                        </label>
                        <select
                          id="plan"
                          value={selectedPlan}
                          onChange={(e) => setSelectedPlan(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                        >
                          {PRICING_PLANS.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name} ({formatExactINR(p.monthlyFeeINR)}/mo +{" "}
                              {formatExactINR(p.onboardingFeeINR)} setup)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#334155] mb-2">
                        Target IT Tender Categories
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {IT_CATEGORY_MATRIX.map(({ category }) => {
                          const active = selectedServices.includes(category);
                          return (
                            <button
                              type="button"
                              key={category}
                              onClick={() => toggleService(category)}
                              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                                active
                                  ? "bg-[#0F223D] text-white border-[#0F223D]"
                                  : "bg-white text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]"
                              }`}
                            >
                              {category}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-xs font-medium text-[#334155] mb-1.5"
                      >
                        Notes (optional)
                      </label>
                      <textarea
                        id="message"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Key technologies, preferred tender value range, or questions..."
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                      />
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-red-700" role="alert">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? "Submitting..." : "Request Onboarding"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0F223D] text-white/80 py-12">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p
                className="text-lg font-bold text-white tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Tender Finder
              </p>
              <p className="text-xs text-white/60 mt-1">
                Deinrim Solutionss · West Bengal, India · Discover. Analyse. Match. Apply.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/75">
              <button
                onClick={() => onOpenWorkspace("dashboard")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Workspace
              </button>
              <button
                onClick={() => onOpenWorkspace("analyzer")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                AI Analyzer
              </button>
              <a
                href={BLUEPRINT_PDF_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Blueprint PDF
              </a>
              <a href="#pricing" className="hover:text-white transition-colors">
                Pricing
              </a>
            </div>
          </div>
          <p className="pt-6 text-xs text-white/55 leading-relaxed max-w-4xl">
            Disclaimer: Tender Finder is an opportunity intelligence and management
            platform. Official government tender portals remain the authoritative source
            for notices, corrigenda, and submissions. Blueprint prepared 31 December 2026;
            sample tender notices shown inside the interactive workspace are illustrative
            records reflecting West Bengal IT & software procurement categories.
          </p>
        </div>
      </footer>
    </div>
  );
}
