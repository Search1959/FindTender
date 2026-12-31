import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Search,
} from "lucide-react";
import {
  AVAILABLE_SKILLS,
  CATEGORY_COLORS,
  CUSTOMER_STATUSES,
  IT_CATEGORY_MATRIX,
  PRICING_PLANS,
  WB_DISTRICTS,
} from "../../data/blueprintData";
import {
  formatDeadlineShort,
  formatExactINR,
  formatINR,
  getDaysRemaining,
} from "../../lib/matchingEngine";
import type {
  CompanyProfile,
  CustomerTenderStatus,
  ITTenderCategory,
  MatchResult,
  NotificationLogItem,
  NotificationPrefs,
  SavedTenderMeta,
  TenderRecord,
  TenderSource,
} from "../../types/tender";
import { EligibilityLabel } from "./TenderDetailModal";

/* ===================== DASHBOARD VIEW ===================== */
export function DashboardView({
  tenders,
  matchesMap,
  savedMap,
  companyProfile,
  notificationLogs,
  onSelectTender,
  onNavigate,
}: {
  tenders: TenderRecord[];
  matchesMap: Record<string, MatchResult>;
  savedMap: Record<string, SavedTenderMeta>;
  companyProfile: CompanyProfile;
  notificationLogs: NotificationLogItem[];
  onSelectTender: (id: string) => void;
  onNavigate: (section: string) => void;
}) {
  const openTenders = tenders.filter((t) => t.officialStatus === "Open");
  const highMatches = openTenders.filter((t) => (matchesMap[t.id]?.totalScore ?? 0) >= 80);
  const totalPipelineINR = openTenders.reduce(
    (sum, t) => sum + (t.estimatedValueINR || 0),
    0
  );
  const savedCount = Object.keys(savedMap).length;

  const topOpportunities = [...openTenders]
    .sort((a, b) => (matchesMap[b.id]?.totalScore ?? 0) - (matchesMap[a.id]?.totalScore ?? 0))
    .slice(0, 5);

  // Expertise distribution chart data
  const categoryStats = IT_CATEGORY_MATRIX.map(({ category }) => {
    const items = openTenders.filter((t) => t.category === category);
    const value = items.reduce((s, t) => s + (t.estimatedValueINR || 0), 0);
    return {
      category,
      count: items.length,
      value,
      colors: CATEGORY_COLORS[category],
    };
  });
  const maxVal = Math.max(1, ...categoryStats.map((c) => c.value));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-indigo-100">
        <div>
          <p className="text-xs font-semibold text-[#4F46E5]">
            Expertise-Only Radar Active
          </p>
          <h2 className="text-2xl font-extrabold text-[#0F172A] mt-0.5">
            Dashboard Overview
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Matched to <strong className="text-[#1E1B4B]">{companyProfile.companyName}</strong>{" "}
            · {companyProfile.services.length} verified domains · {companyProfile.district}
          </p>
        </div>
        <button
          onClick={() => onNavigate("analyzer")}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white brand-gradient rounded-xl shadow-sm hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Analyse New Tender PDF
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Vibrant Jewel-Tone KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Open Expertise Tenders", value: openTenders.length, sub: "Strictly Deinrim domains", grad: "from-indigo-600 to-violet-600" },
          { label: "High-Relevance (80+)", value: highMatches.length, sub: "Strong skill & scope fit", grad: "from-emerald-500 to-teal-500" },
          { label: "Open Pipeline Value", value: formatINR(totalPipelineINR), sub: "Combined est. contract value", grad: "from-sky-500 to-blue-600" },
          { label: "Saved Bid Pipeline", value: savedCount, sub: "Active tracked bids", grad: "from-pink-500 to-rose-500" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-indigo-100 rounded-2xl p-5 relative overflow-hidden card-lift"
          >
            <div className={`h-1.5 w-full bg-gradient-to-r ${kpi.grad} absolute top-0 left-0`} />
            <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[#475569]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Top Matched Tenders */}
        <div className="xl:col-span-7 bg-white border border-indigo-100 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-indigo-100 flex items-center justify-between bg-[#F8FAFF]">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Top Matched Expertise Opportunities
            </h3>
            <button
              onClick={() => onNavigate("tenders")}
              className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              View all ({tenders.length})
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {topOpportunities.map((t) => {
              const m = matchesMap[t.id];
              const col = CATEGORY_COLORS[t.category] || CATEGORY_COLORS["Software & ERP"];
              const daysLeft = getDaysRemaining(t.submissionDeadline);
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTender(t.id)}
                  className="w-full text-left px-5 py-4 hover:bg-[#F5F7FF] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                      <span className="font-mono font-medium text-[#1E1B4B]">{t.referenceNo}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${col.text}`}>{t.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.district}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#0F172A] truncate">{t.title}</p>
                    <p className="mt-0.5 text-xs text-[#475569] tabular-nums">
                      Est. {formatINR(t.estimatedValueINR)} · Closes{" "}
                      {formatDeadlineShort(t.submissionDeadline)} ({daysLeft}d left)
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-base font-extrabold font-mono text-[#4F46E5] tabular-nums">
                      {m?.totalScore ?? 0}/100
                    </span>
                    <EligibilityLabel status={m?.hardEligibilityStatus ?? "Unknown"} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Expertise Pipeline Value Chart */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Pipeline Value by Expertise Domain
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5 mb-5">
              Zero non-expertise tenders included
            </p>
            <div className="space-y-4">
              {categoryStats.map((row) => (
                <div key={row.category}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[#0F172A]">
                      {row.category}{" "}
                      <span className="text-[#64748B] font-normal">({row.count})</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                      {formatINR(row.value)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.colors.bar}`}
                      style={{
                        width: row.value > 0 ? `${Math.max(8, (row.value / maxVal) * 100)}%` : "0%",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Recent Alerts</h3>
              <button
                onClick={() => onNavigate("notifications")}
                className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            <div className="space-y-3">
              {notificationLogs.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="text-xs pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex justify-between gap-2 text-[#64748B]">
                    <span className="font-semibold text-[#0F172A]">
                      {n.channel} · {n.eventType}
                    </span>
                    <span className="text-emerald-700 font-medium">{n.status}</span>
                  </div>
                  <p className="text-[#475569] mt-0.5 line-clamp-1">{n.tenderTitle}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== TENDER DISCOVERY VIEW ===================== */
export function TendersView({
  tenders,
  matchesMap,
  savedMap,
  sources,
  onSelectTender,
  onToggleSave,
}: {
  tenders: TenderRecord[];
  matchesMap: Record<string, MatchResult>;
  savedMap: Record<string, SavedTenderMeta>;
  sources: TenderSource[];
  onSelectTender: (id: string) => void;
  onToggleSave: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [districtFilter, setDistrictFilter] = useState<string>("All");
  const [sourceFilter, setSourceFilter] = useState<string>("All");
  const [minScore, setMinScore] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tenders
      .filter((t) => {
        if (categoryFilter !== "All" && t.category !== categoryFilter) return false;
        if (districtFilter !== "All" && t.district !== districtFilter) return false;
        if (sourceFilter !== "All" && t.sourceId !== sourceFilter) return false;
        if ((matchesMap[t.id]?.totalScore ?? 0) < minScore) return false;
        if (q) {
          const hay = `${t.title} ${t.referenceNo} ${t.organisation} ${t.expertiseFitReason} ${t.requiredSkills.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (matchesMap[b.id]?.totalScore ?? 0) - (matchesMap[a.id]?.totalScore ?? 0));
  }, [tenders, query, categoryFilter, districtFilter, sourceFilter, minScore, matchesMap]);

  const districts = Array.from(new Set(tenders.map((t) => t.district))).sort();

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-indigo-100">
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Expertise-Only Tender Discovery
        </h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Showing <strong>{filtered.length}</strong> of {tenders.length} curated tenders
          matching Deinrim Solutionss &amp; WebList Pro capabilities.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategoryFilter("All")}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
            categoryFilter === "All"
              ? "brand-gradient text-white border-transparent shadow-xs"
              : "bg-white text-[#475569] border-indigo-100 hover:border-[#4F46E5]"
          }`}
        >
          All Expertise ({tenders.length})
        </button>
        {IT_CATEGORY_MATRIX.map(({ category }) => {
          const active = categoryFilter === category;
          const col = CATEGORY_COLORS[category];
          return (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                active
                  ? "brand-gradient text-white border-transparent shadow-xs"
                  : `bg-white border-indigo-100 hover:border-indigo-300 ${col.text}`
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Search & Dropdowns */}
      <div className="bg-white border border-indigo-100 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Odoo, HIMS, LIMS, SEO, WebList, AI..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5F7FF] border border-indigo-200 rounded-xl focus:outline-none focus:border-[#4F46E5]"
          />
        </div>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F5F7FF] border border-indigo-200 rounded-xl"
        >
          <option value="All">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F5F7FF] border border-indigo-200 rounded-xl"
        >
          <option value="All">All Sources</option>
          {sources.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
          className="px-3 py-2 text-xs bg-[#F5F7FF] border border-indigo-200 rounded-xl"
        >
          <option value={0}>Score: All</option>
          <option value={80}>80+ High</option>
          <option value={60}>60+ Medium</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-indigo-100 rounded-2xl overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No matching tenders</p>
            <button
              onClick={() => {
                setQuery("");
                setCategoryFilter("All");
                setDistrictFilter("All");
                setSourceFilter("All");
                setMinScore(0);
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-[#4F46E5] border border-indigo-200 rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-[#F8FAFF] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 pl-5 pr-4">Tender &amp; Expertise Fit</th>
                  <th className="py-3 px-3 whitespace-nowrap">Est. Value</th>
                  <th className="py-3 px-3 whitespace-nowrap">Deadline</th>
                  <th className="py-3 px-3 whitespace-nowrap">Score</th>
                  <th className="py-3 px-3 whitespace-nowrap">Eligibility</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => {
                  const m = matchesMap[t.id];
                  const col = CATEGORY_COLORS[t.category] || CATEGORY_COLORS["Software & ERP"];
                  const isSaved = Boolean(savedMap[t.id]);
                  const daysLeft = getDaysRemaining(t.submissionDeadline);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => onSelectTender(t.id)}
                      className="hover:bg-[#F5F7FF] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pl-5 pr-4 max-w-md">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                          <span className="font-mono font-medium text-[#1E1B4B]">{t.referenceNo}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${col.text}`}>{t.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.district}</span>
                        </div>
                        <p className="mt-1 font-bold text-[#0F172A] line-clamp-1">{t.title}</p>
                        <p className="text-xs text-[#475569] line-clamp-1 mt-0.5">
                          Fit: {t.expertiseFitReason}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatINR(t.estimatedValueINR)}
                      </td>
                      <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap">
                        <div className="font-medium text-[#0F172A]">
                          {formatDeadlineShort(t.submissionDeadline)}
                        </div>
                        <div className={daysLeft <= 6 ? "text-rose-600 font-semibold" : "text-[#64748B]"}>
                          {daysLeft > 0 ? `${daysLeft}d left` : "Due"}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-mono text-sm font-extrabold text-[#4F46E5] tabular-nums">
                          {m?.totalScore ?? 0}
                        </span>
                        <span className="text-xs text-[#64748B] ml-1">/100</span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <EligibilityLabel status={m?.hardEligibilityStatus ?? "Unknown"} />
                      </td>
                      <td
                        className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => onToggleSave(t.id)}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            isSaved
                              ? "brand-gradient text-white border-transparent"
                              : "bg-white text-[#475569] border-indigo-200 hover:text-[#4F46E5]"
                          }`}
                          title={isSaved ? "Remove saved" : "Save tender"}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================== SAVED PIPELINE VIEW ===================== */
export function SavedPipelineView({
  tenders,
  savedMap,
  matchesMap,
  onSelectTender,
  onUpdateSaved,
  onToggleSave,
  onNavigate,
}: {
  tenders: TenderRecord[];
  savedMap: Record<string, SavedTenderMeta>;
  matchesMap: Record<string, MatchResult>;
  onSelectTender: (id: string) => void;
  onUpdateSaved: (id: string, patch: Partial<SavedTenderMeta>) => void;
  onToggleSave: (id: string) => void;
  onNavigate: (section: string) => void;
}) {
  const savedItems = Object.values(savedMap)
    .map((meta) => ({
      meta,
      tender: tenders.find((t) => t.id === meta.tenderId),
    }))
    .filter((x): x is { meta: SavedTenderMeta; tender: TenderRecord } => Boolean(x.tender));

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-indigo-100">
        <h2 className="text-2xl font-extrabold text-[#0F172A]">Saved Tenders &amp; Bid Pipeline</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Track internal workflow status separately from official portal status. Syncs to
          Firestore when signed in.
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="bg-white border border-indigo-100 rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">Your pipeline is empty</p>
          <button
            onClick={() => onNavigate("tenders")}
            className="mt-4 px-5 py-2.5 text-xs font-semibold text-white brand-gradient rounded-xl cursor-pointer"
          >
            Browse Expertise Tenders
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {savedItems.map(({ meta, tender }) => {
            const m = matchesMap[tender.id];
            const col = CATEGORY_COLORS[tender.category] || CATEGORY_COLORS["Software & ERP"];
            return (
              <div
                key={tender.id}
                className="bg-white border border-indigo-100 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 card-lift"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                    <span className="font-mono font-medium text-[#1E1B4B]">{tender.referenceNo}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${col.text}`}>{tender.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Score: {m?.totalScore ?? 0}/100</span>
                  </div>
                  <button
                    onClick={() => onSelectTender(tender.id)}
                    className="mt-1 text-left text-base font-bold text-[#0F172A] hover:text-[#4F46E5] cursor-pointer"
                  >
                    {tender.title}
                  </button>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Owner: {meta.owner || "Unassigned"} · Closes{" "}
                    {formatDeadlineShort(tender.submissionDeadline)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={meta.customerStatus}
                    onChange={(e) =>
                      onUpdateSaved(tender.id, {
                        customerStatus: e.target.value as CustomerTenderStatus,
                      })
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-[#F5F7FF] border border-indigo-200 rounded-xl"
                  >
                    {CUSTOMER_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => onSelectTender(tender.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#4F46E5] border border-indigo-200 rounded-xl hover:bg-indigo-50 cursor-pointer"
                  >
                    Checklist
                  </button>
                  <button
                    onClick={() => onToggleSave(tender.id)}
                    className="px-2.5 py-1.5 text-xs text-[#64748B] hover:text-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================== COMPANY PROFILE VIEW ===================== */
export function CompanyProfileView({
  profile,
  onChange,
  onSaveDb,
  canSaveDb,
}: {
  profile: CompanyProfile;
  onChange: (next: CompanyProfile) => void;
  onSaveDb: () => void;
  canSaveDb: boolean;
}) {
  const toggleService = (cat: ITTenderCategory) => {
    const next = profile.services.includes(cat)
      ? profile.services.filter((c) => c !== cat)
      : [...profile.services, cat];
    onChange({ ...profile, services: next });
  };

  const toggleSkill = (skill: string) => {
    const next = profile.skills.includes(skill)
      ? profile.skills.filter((s) => s !== skill)
      : [...profile.skills, skill];
    onChange({ ...profile, skills: next });
  };

  const toggleDistrict = (d: string) => {
    const next = profile.coverageDistricts.includes(d)
      ? profile.coverageDistricts.filter((x) => x !== d)
      : [...profile.coverageDistricts, d];
    onChange({ ...profile, coverageDistricts: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-indigo-100">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F172A]">
            Company Expertise Profile
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Pre-loaded from deinrimapp.in/weblist/ &amp; denrinsolutionss.com. Changes
            recalculate match scores immediately.
          </p>
        </div>
        {canSaveDb && (
          <button
            onClick={onSaveDb}
            className="px-4 py-2 text-xs font-semibold text-white brand-gradient rounded-xl cursor-pointer shrink-0"
          >
            Save Profile to Firestore
          </button>
        )}
      </div>

      <div className="bg-white border border-indigo-100 rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Company Name</label>
            <input
              type="text"
              value={profile.companyName}
              onChange={(e) => onChange({ ...profile, companyName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">GSTIN</label>
            <input
              type="text"
              value={profile.gstin}
              onChange={(e) => onChange({ ...profile, gstin: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-indigo-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">District</label>
            <select
              value={profile.district}
              onChange={(e) => onChange({ ...profile, district: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl bg-white"
            >
              {WB_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Experience Years</label>
            <input
              type="number"
              min={0}
              max={50}
              value={profile.experienceYears}
              onChange={(e) => onChange({ ...profile, experienceYears: Math.max(0, Number(e.target.value)) })}
              className="w-full px-3 py-2 text-sm tabular-nums border border-indigo-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Annual Turnover (INR)</label>
            <input
              type="number"
              min={0}
              step={500000}
              value={profile.turnoverValueINR ?? ""}
              onChange={(e) =>
                onChange({
                  ...profile,
                  turnoverValueINR: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-sm tabular-nums border border-indigo-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Max Target Tender (INR)</label>
            <input
              type="number"
              min={100000}
              step={500000}
              value={profile.preferredMaxValueINR}
              onChange={(e) => onChange({ ...profile, preferredMaxValueINR: Math.max(100000, Number(e.target.value)) })}
              className="w-full px-3 py-2 text-sm tabular-nums border border-indigo-200 rounded-xl"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-indigo-100">
          <p className="text-xs font-bold text-[#0F172A] mb-2.5">
            Active Expertise Categories ({profile.services.length}/6)
          </p>
          <div className="flex flex-wrap gap-2">
            {IT_CATEGORY_MATRIX.map(({ category }) => {
              const active = profile.services.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => toggleService(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? "brand-gradient text-white border-transparent"
                      : "bg-[#F5F7FF] text-[#334155] border-indigo-200"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-5 border-t border-indigo-100">
          <p className="text-xs font-bold text-[#0F172A] mb-2.5">
            Technical &amp; Domain Skills ({profile.skills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_SKILLS.map((skill) => {
              const active = profile.skills.includes(skill);
              return (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                      : "bg-white text-[#475569] border-indigo-100"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-5 border-t border-indigo-100">
          <p className="text-xs font-bold text-[#0F172A] mb-2.5">Coverage Districts</p>
          <div className="flex flex-wrap gap-1.5">
            {WB_DISTRICTS.map((d) => {
              const active = profile.coverageDistricts.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => toggleDistrict(d)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                      : "bg-white text-[#475569] border-indigo-100"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== NOTIFICATIONS VIEW ===================== */
export function NotificationsView({
  prefs,
  onChange,
  logs,
  sampleTender,
  sampleScore,
  onSaveDb,
  canSaveDb,
}: {
  prefs: NotificationPrefs;
  onChange: (next: NotificationPrefs) => void;
  logs: NotificationLogItem[];
  sampleTender: TenderRecord;
  sampleScore: number;
  onSaveDb: () => void;
  canSaveDb: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-indigo-100">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F172A]">WhatsApp &amp; Email Alerts</h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Approved Cloud API templates with explicit opt-in consent and quiet hours.
          </p>
        </div>
        {canSaveDb && (
          <button
            onClick={onSaveDb}
            className="px-4 py-2 text-xs font-semibold text-white brand-gradient rounded-xl cursor-pointer shrink-0"
          >
            Save Preferences to Firestore
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-indigo-100 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-start gap-2.5 p-3.5 border border-indigo-100 rounded-xl cursor-pointer bg-[#F8FAFF]">
              <input
                type="checkbox"
                checked={prefs.whatsappOptIn}
                onChange={(e) => onChange({ ...prefs, whatsappOptIn: e.target.checked })}
                className="mt-0.5 accent-[#4F46E5]"
              />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">WhatsApp Opt-in</p>
                <p className="text-xs text-[#64748B]">Instant high-relevance alerts</p>
              </div>
            </label>
            <label className="flex items-start gap-2.5 p-3.5 border border-indigo-100 rounded-xl cursor-pointer bg-[#F8FAFF]">
              <input
                type="checkbox"
                checked={prefs.emailEnabled}
                onChange={(e) => onChange({ ...prefs, emailEnabled: e.target.checked })}
                className="mt-0.5 accent-[#4F46E5]"
              />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">Email Digests</p>
                <p className="text-xs text-[#64748B]">Daily summaries &amp; corrigenda</p>
              </div>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="tel"
              value={prefs.whatsappNumber}
              onChange={(e) => onChange({ ...prefs, whatsappNumber: e.target.value })}
              className="px-3 py-2 text-sm border border-indigo-200 rounded-xl"
              placeholder="WhatsApp Number"
            />
            <input
              type="time"
              value={prefs.quietHoursStart}
              onChange={(e) => onChange({ ...prefs, quietHoursStart: e.target.value })}
              className="px-3 py-2 text-sm border border-indigo-200 rounded-xl"
            />
            <input
              type="time"
              value={prefs.quietHoursEnd}
              onChange={(e) => onChange({ ...prefs, quietHoursEnd: e.target.value })}
              className="px-3 py-2 text-sm border border-indigo-200 rounded-xl"
            />
          </div>
          <div className="divide-y divide-slate-100 pt-2">
            {(
              [
                ["highRelevance", "New high-relevance match (80+)"],
                ["standardMatch", "New standard match (60–79)"],
                ["deadline72h", "Deadline 72 hours away"],
                ["deadline24h", "Deadline 24 hours away"],
                ["corrigendum", "Corrigendum published"],
                ["cancellation", "Tender cancelled"],
              ] as Array<[keyof NotificationPrefs["triggers"], string]>
            ).map(([k, label]) => (
              <label key={k} className="py-2.5 flex items-center justify-between text-sm cursor-pointer">
                <span className="font-medium text-[#0F172A]">{label}</span>
                <input
                  type="checkbox"
                  checked={prefs.triggers[k]}
                  onChange={(e) =>
                    onChange({
                      ...prefs,
                      triggers: { ...prefs.triggers, [k]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-[#4F46E5]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 space-y-5">
          <div className="dark-mesh text-white rounded-2xl p-6">
            <p className="text-xs text-sky-300 font-semibold mb-3">
              Live WhatsApp Alert Preview
            </p>
            <div className="bg-white text-[#0F172A] rounded-xl p-4 text-xs leading-relaxed space-y-2">
              <p className="font-bold text-[#1E1B4B]">
                Deinrim Tender Alerts — Expertise Match
              </p>
              <p>
                <strong>Tender:</strong> {sampleTender.title}<br />
                <strong>Category:</strong> {sampleTender.category}<br />
                <strong>Location:</strong> {sampleTender.district}, WB<br />
                <strong>Est. Value:</strong> {formatINR(sampleTender.estimatedValueINR)}<br />
                <strong>Deadline:</strong> {formatDeadlineShort(sampleTender.submissionDeadline)}<br />
                <strong>Match Score:</strong> {sampleScore}/100
              </p>
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3">Recent Delivery Log</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <div key={l.id} className="py-2.5 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0F172A] truncate">{l.eventType}</p>
                    <p className="text-[#64748B] truncate">{l.tenderRef}</p>
                  </div>
                  <span className="text-emerald-700 font-medium shrink-0">{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== BILLING VIEW ===================== */
export function BillingView({
  activePlanId,
  onSelectPlan,
}: {
  activePlanId: "starter" | "professional" | "business";
  onSelectPlan: (id: "starter" | "professional" | "business") => void;
}) {
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-indigo-100">
        <h2 className="text-2xl font-extrabold text-[#0F172A]">Billing &amp; Hybrid Plans</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          One-time onboarding fee plus recurring monthly subscription.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = plan.id === activePlanId;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 flex flex-col card-lift ${
                isCurrent
                  ? "dark-mesh text-white shadow-lg"
                  : "bg-white border border-indigo-100 text-[#0F172A]"
              }`}
            >
              <div className="flex justify-between items-baseline">
                <h4 className="text-lg font-bold">{plan.name}</h4>
                {isCurrent && <span className="text-xs font-semibold text-sky-300">Active</span>}
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums">
                {formatExactINR(plan.monthlyFeeINR)}
                <span className="text-xs font-normal opacity-75">/mo</span>
              </p>
              <p className="text-xs opacity-75 mt-0.5 tabular-nums">
                + {formatExactINR(plan.onboardingFeeINR)} setup
              </p>
              <ul className="mt-4 space-y-2 text-xs flex-1 opacity-90">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onSelectPlan(plan.id)}
                className={`mt-5 w-full py-2.5 text-xs font-semibold rounded-xl cursor-pointer ${
                  isCurrent ? "bg-white text-[#1E1B4B]" : "brand-gradient text-white"
                }`}
              >
                {isCurrent ? "Current Plan" : `Preview ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
