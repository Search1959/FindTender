import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  AVAILABLE_SKILLS,
  CUSTOMER_STATUSES,
  DEFAULT_WEIGHTS,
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
  AuditLogItem,
  CompanyProfile,
  CustomerTenderStatus,
  ITTenderCategory,
  MatchResult,
  NotificationLogItem,
  NotificationPrefs,
  SavedTenderMeta,
  ScoringWeights,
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
  const closingSoon = openTenders
    .filter((t) => {
      const d = getDaysRemaining(t.submissionDeadline);
      return d > 0 && d <= 7;
    })
    .sort(
      (a, b) =>
        new Date(a.submissionDeadline).getTime() - new Date(b.submissionDeadline).getTime()
    );
  const savedCount = Object.keys(savedMap).length;

  const topOpportunities = [...openTenders]
    .sort((a, b) => (matchesMap[b.id]?.totalScore ?? 0) - (matchesMap[a.id]?.totalScore ?? 0))
    .slice(0, 5);

  const recentEvents = tenders
    .flatMap((t) =>
      t.events
        .filter((e) => e.type !== "Published")
        .map((e) => ({ ...e, tenderId: t.id, tenderTitle: t.title, ref: t.referenceNo }))
    )
    .sort((a, b) => (b.date > a.date ? 1 : -1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-xl font-bold text-[#0F223D]">Dashboard Overview</h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Matched against{" "}
            <span className="font-medium text-[#0F223D]">{companyProfile.companyName}</span>{" "}
            · {companyProfile.services.length} active IT categories ·{" "}
            {companyProfile.district}
          </p>
        </div>
        <button
          onClick={() => onNavigate("analyzer")}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Analyse New Tender PDF
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Open Opportunities", value: openTenders.length, sub: "Illustrative WB catalog" },
          { label: "High-Relevance (80+)", value: highMatches.length, sub: "Eligible for instant alerts" },
          { label: "Closing Within 7 Days", value: closingSoon.length, sub: "Priority review queue" },
          { label: "Saved Bid Pipeline", value: savedCount, sub: "Tracked internal statuses" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5"
          >
            <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#0F223D] tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Top Company Matches */}
        <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F223D]">
              Top Matched Open Tenders
            </h3>
            <button
              onClick={() => onNavigate("tenders")}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              View all ({tenders.length})
            </button>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {topOpportunities.map((t) => {
              const m = matchesMap[t.id];
              const daysLeft = getDaysRemaining(t.submissionDeadline);
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTender(t.id)}
                  className="w-full text-left px-5 py-4 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                      <span className="font-mono text-[#0F223D]">{t.referenceNo}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.district}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#0F223D] truncate">
                      {t.title}
                    </p>
                    <p className="mt-1 text-xs text-[#475569] tabular-nums">
                      Est. {formatINR(t.estimatedValueINR)} · Closes{" "}
                      {formatDeadlineShort(t.submissionDeadline)} ({daysLeft}d left)
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-sm font-bold font-mono text-[#2563EB] tabular-nums">
                      {m?.totalScore ?? 0}/100
                    </span>
                    <EligibilityLabel
                      status={m?.hardEligibilityStatus ?? "Unknown"}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Deadlines, Corrigenda, Recent Alerts */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#0F223D] mb-3">
              Recent Corrigenda & Status Changes
            </h3>
            {recentEvents.length === 0 ? (
              <p className="text-xs text-[#64748B]">No recent updates recorded.</p>
            ) : (
              <div className="space-y-3">
                {recentEvents.map((ev) => (
                  <button
                    key={ev.id}
                    onClick={() => onSelectTender(ev.tenderId)}
                    className="w-full text-left pb-3 border-b border-[#F1F5F9] last:border-b-0 last:pb-0 cursor-pointer hover:opacity-80"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          ev.type === "Cancelled" ? "text-red-700" : "text-amber-700"
                        }`}
                      >
                        {ev.type}
                      </span>
                      <span className="font-mono text-[#64748B] tabular-nums">
                        {ev.date}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#0F223D] line-clamp-1">
                      {ev.tenderTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B] line-clamp-2">
                      {ev.summary}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#0F223D]">Recent Alerts</h3>
              <button
                onClick={() => onNavigate("notifications")}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                Preferences
              </button>
            </div>
            <div className="space-y-3">
              {notificationLogs.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="text-xs pb-2.5 border-b border-[#F1F5F9] last:border-b-0 last:pb-0"
                >
                  <div className="flex justify-between gap-2 text-[#64748B]">
                    <span className="font-medium text-[#0F223D]">
                      {n.channel} · {n.eventType}
                    </span>
                    <span>{n.status}</span>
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
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [minScore, setMinScore] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tenders
      .filter((t) => {
        if (categoryFilter !== "All" && t.category !== categoryFilter) return false;
        if (districtFilter !== "All" && t.district !== districtFilter) return false;
        if (sourceFilter !== "All" && t.sourceId !== sourceFilter) return false;
        if (statusFilter !== "All" && t.officialStatus !== statusFilter) return false;
        if ((matchesMap[t.id]?.totalScore ?? 0) < minScore) return false;
        if (q) {
          const hay = `${t.title} ${t.referenceNo} ${t.organisation} ${t.department} ${t.requiredSkills.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (matchesMap[b.id]?.totalScore ?? 0) - (matchesMap[a.id]?.totalScore ?? 0));
  }, [tenders, query, categoryFilter, districtFilter, sourceFilter, statusFilter, minScore, matchesMap]);

  const districts = Array.from(new Set(tenders.map((t) => t.district))).sort();

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">Tender Discovery & Search</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Showing {filtered.length} of {tenders.length} illustrative West Bengal IT tender
          notices. Relevance score and hard eligibility are displayed separately.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword, NIT ref, org, skill..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
        >
          <option value="All">All IT Categories</option>
          {IT_CATEGORY_MATRIX.map((c) => (
            <option key={c.category} value={c.category}>
              {c.category}
            </option>
          ))}
        </select>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
        >
          <option value="All">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
        >
          <option value="All">All Sources</option>
          {sources.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 px-2.5 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
          >
            <option value="All">Any Status</option>
            <option value="Open">Open</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="flex-1 px-2.5 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
          >
            <option value={0}>Score: All</option>
            <option value={80}>80+ High</option>
            <option value={60}>60+ Med</option>
            <option value={40}>40+ Low</option>
          </select>
        </div>
      </div>

      {/* Dense Data Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-semibold text-[#0F223D]">
              No matching tenders found
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Try clearing filters or lowering the minimum relevance score.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setCategoryFilter("All");
                setDistrictFilter("All");
                setSourceFilter("All");
                setStatusFilter("All");
                setMinScore(0);
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#2563EB] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 pl-5 pr-4">Tender / Organisation</th>
                  <th className="py-3 px-3 whitespace-nowrap">Est. Value</th>
                  <th className="py-3 px-3 whitespace-nowrap">Deadline</th>
                  <th className="py-3 px-3 whitespace-nowrap">Match Score</th>
                  <th className="py-3 px-3 whitespace-nowrap">Hard Eligibility</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((t) => {
                  const m = matchesMap[t.id];
                  const isSaved = Boolean(savedMap[t.id]);
                  const daysLeft = getDaysRemaining(t.submissionDeadline);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => onSelectTender(t.id)}
                      className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pl-5 pr-4 max-w-md">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                          <span className="font-mono text-[#0F223D]">{t.referenceNo}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.district}</span>
                          {t.officialStatus === "Cancelled" && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-red-700">Cancelled</span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 font-semibold text-[#0F223D] line-clamp-1">
                          {t.title}
                        </p>
                        <p className="text-xs text-[#64748B] truncate">{t.organisation}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-medium text-[#0F223D] tabular-nums whitespace-nowrap">
                        {formatINR(t.estimatedValueINR)}
                      </td>
                      <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap">
                        <div className="font-medium text-[#0F223D]">
                          {formatDeadlineShort(t.submissionDeadline)}
                        </div>
                        {t.officialStatus === "Open" && (
                          <div
                            className={
                              daysLeft <= 3 ? "text-red-700 font-medium" : "text-[#64748B]"
                            }
                          >
                            {daysLeft > 0 ? `${daysLeft}d left` : "Due today"}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                          {m?.totalScore ?? 0}
                        </span>
                        <span className="text-xs text-[#64748B] ml-1">/ 100 · {m?.band}</span>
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
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            isSaved
                              ? "bg-[#0F223D] text-white border-[#0F223D]"
                              : "bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F223D]"
                          }`}
                          title={isSaved ? "Remove from saved" : "Save tender"}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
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
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">Saved Tenders & Bid Pipeline</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Customer workflow statuses are stored strictly separately from official portal
          statuses so bid prep never obscures cancellations or extensions.
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-12 text-center">
          <p className="text-sm font-semibold text-[#0F223D]">
            Your bid pipeline is empty
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            Save relevant tenders from Tender Discovery to assign owners, check off
            annexures, and track status.
          </p>
          <button
            onClick={() => onNavigate("tenders")}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] cursor-pointer"
          >
            Browse Tenders
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {savedItems.map(({ meta, tender }) => {
            const m = matchesMap[tender.id];
            const doneCount = meta.checklistDone?.length ?? 0;
            const totalDocs = tender.requiredDocuments.length;
            return (
              <div
                key={tender.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                    <span className="font-mono text-[#0F223D]">{tender.referenceNo}</span>
                    <span aria-hidden="true">·</span>
                    <span>Official: {tender.officialStatus}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Score: {m?.totalScore ?? 0}/100
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Checklist: {doneCount}/{totalDocs}
                    </span>
                  </div>
                  <button
                    onClick={() => onSelectTender(tender.id)}
                    className="mt-1 text-left text-base font-semibold text-[#0F223D] hover:text-[#2563EB] cursor-pointer"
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
                    className="px-3 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    {CUSTOMER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onSelectTender(tender.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#0F223D] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Open Checklist
                  </button>
                  <button
                    onClick={() => onToggleSave(tender.id)}
                    className="px-2.5 py-1.5 text-xs text-[#64748B] hover:text-red-700 cursor-pointer"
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

/* ===================== COMPANY PROFILE & MATCHER VIEW ===================== */
export function CompanyProfileView({
  profile,
  onChange,
}: {
  profile: CompanyProfile;
  onChange: (next: CompanyProfile) => void;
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
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">
          Company Profile & Live Matching Calibration
        </h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Every change below immediately recalculates tender relevance scores and hard
          eligibility flags across the workspace.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={profile.companyName}
              onChange={(e) => onChange({ ...profile, companyName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              GSTIN (clear to test Unknown state)
            </label>
            <input
              type="text"
              value={profile.gstin}
              onChange={(e) => onChange({ ...profile, gstin: e.target.value })}
              placeholder="e.g. 19AABCB4821F1Z5"
              className="w-full px-3 py-2 text-sm font-mono border border-[#CBD5E1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Registered District
            </label>
            <select
              value={profile.district}
              onChange={(e) => onChange({ ...profile, district: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-lg bg-white"
            >
              {WB_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={profile.experienceYears}
              onChange={(e) =>
                onChange({ ...profile, experienceYears: Math.max(0, Number(e.target.value)) })
              }
              className="w-full px-3 py-2 text-sm tabular-nums border border-[#CBD5E1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Annual Turnover (INR, blank = Unknown)
            </label>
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
              placeholder="Leave blank to test Unknown"
              className="w-full px-3 py-2 text-sm tabular-nums border border-[#CBD5E1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Preferred Tender Value Max (INR)
            </label>
            <input
              type="number"
              min={100000}
              step={500000}
              value={profile.preferredMaxValueINR}
              onChange={(e) =>
                onChange({
                  ...profile,
                  preferredMaxValueINR: Math.max(100000, Number(e.target.value)),
                })
              }
              className="w-full px-3 py-2 text-sm tabular-nums border border-[#CBD5E1] rounded-lg"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-[#E2E8F0]">
          <p className="text-xs font-semibold text-[#0F223D] mb-2.5">
            Active IT Service Categories ({profile.services.length}/10)
          </p>
          <div className="flex flex-wrap gap-2">
            {IT_CATEGORY_MATRIX.map(({ category }) => {
              const active = profile.services.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => toggleService(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0F223D] text-white border-[#0F223D]"
                      : "bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#94A3B8]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-5 border-t border-[#E2E8F0]">
          <p className="text-xs font-semibold text-[#0F223D] mb-2.5">
            Technical Skills & Capabilities ({profile.skills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_SKILLS.map((skill) => {
              const active = profile.skills.includes(skill);
              return (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-white text-[#475569] border-[#CBD5E1] hover:border-[#94A3B8]"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-5 border-t border-[#E2E8F0]">
          <p className="text-xs font-semibold text-[#0F223D] mb-2.5">
            Service Coverage Districts
          </p>
          <div className="flex flex-wrap gap-1.5">
            {WB_DISTRICTS.map((d) => {
              const active = profile.coverageDistricts.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => toggleDistrict(d)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0F223D] text-white border-[#0F223D]"
                      : "bg-white text-[#475569] border-[#CBD5E1] hover:border-[#94A3B8]"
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

/* ===================== NOTIFICATIONS & WHATSAPP PREVIEW ===================== */
export function NotificationsView({
  prefs,
  onChange,
  logs,
  sampleTender,
  sampleScore,
}: {
  prefs: NotificationPrefs;
  onChange: (next: NotificationPrefs) => void;
  logs: NotificationLogItem[];
  sampleTender: TenderRecord;
  sampleScore: number;
}) {
  const triggerItems: Array<{ key: keyof NotificationPrefs["triggers"]; label: string; action: string }> = [
    { key: "highRelevance", label: "New high-relevance tender (80+)", action: "Immediate approved template alert" },
    { key: "standardMatch", label: "New standard match (60–79)", action: "Daily or selected digest" },
    { key: "deadline72h", label: "Deadline 72 hours away", action: "Reminder if not archived" },
    { key: "deadline24h", label: "Deadline 24 hours away", action: "Urgent reminder" },
    { key: "corrigendum", label: "Corrigendum published", action: "Notify matched or saved customers" },
    { key: "cancellation", label: "Tender cancellation", action: "Notify affected customers" },
    { key: "deadlineExtended", label: "Deadline extended", action: "Notify & recalculate schedule" },
    { key: "subscriptionExpiry", label: "Subscription expiry", action: "Renewal reminder" },
  ];

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">
          WhatsApp & Email Notification Automation
        </h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Uses approved Meta WhatsApp Cloud API templates with explicit opt-in consent,
          quiet hours, and opt-out controls.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-start gap-2.5 p-3.5 border border-[#E2E8F0] rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.whatsappOptIn}
                onChange={(e) => onChange({ ...prefs, whatsappOptIn: e.target.checked })}
                className="mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F223D]">WhatsApp Opt-in</p>
                <p className="text-xs text-[#64748B]">
                  Consent recorded for approved tender templates
                </p>
              </div>
            </label>
            <label className="flex items-start gap-2.5 p-3.5 border border-[#E2E8F0] rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.emailEnabled}
                onChange={(e) => onChange({ ...prefs, emailEnabled: e.target.checked })}
                className="mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F223D]">Email Alerts</p>
                <p className="text-xs text-[#64748B]">
                  Daily digests & corrigendum notices
                </p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={prefs.whatsappNumber}
                onChange={(e) => onChange({ ...prefs, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Quiet Hours Start
              </label>
              <input
                type="time"
                value={prefs.quietHoursStart}
                onChange={(e) => onChange({ ...prefs, quietHoursStart: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Quiet Hours End
              </label>
              <input
                type="time"
                value={prefs.quietHoursEnd}
                onChange={(e) => onChange({ ...prefs, quietHoursEnd: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-lg"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-xs font-semibold text-[#0F223D] mb-3">
              Event Triggers
            </h3>
            <div className="divide-y divide-[#F1F5F9]">
              {triggerItems.map((item) => (
                <label
                  key={item.key}
                  className="py-2.5 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F223D]">{item.label}</p>
                    <p className="text-xs text-[#64748B]">{item.action}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.triggers[item.key]}
                    onChange={(e) =>
                      onChange({
                        ...prefs,
                        triggers: { ...prefs.triggers, [item.key]: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded border-[#CBD5E1]"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Appendix C WhatsApp Template Preview */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-[#0F223D] text-white rounded-xl p-6">
            <p className="text-xs text-white/60 mb-3">
              Approved WhatsApp Template Preview (Appendix C)
            </p>
            <div className="bg-white text-[#0F172A] rounded-lg p-4 text-xs leading-relaxed space-y-2 shadow-sm">
              <p className="font-bold text-[#0F223D]">
                Tender Finder Alerts — New IT Tender Opportunity
              </p>
              <p>
                <span className="font-semibold">Tender:</span> {sampleTender.title}
                <br />
                <span className="font-semibold">Organisation:</span>{" "}
                {sampleTender.organisation}
                <br />
                <span className="font-semibold">Location:</span> {sampleTender.district},
                West Bengal
                <br />
                <span className="font-semibold">Estimated value:</span>{" "}
                {formatINR(sampleTender.estimatedValueINR)}
                <br />
                <span className="font-semibold">Closing date:</span>{" "}
                {formatDeadlineShort(sampleTender.submissionDeadline)}
                <br />
                <span className="font-semibold">Relevance score:</span> {sampleScore}/100
              </p>
              <p className="text-[#475569]">
                Review the AI summary and original tender documents in your Tender Finder
                dashboard. Confirm all eligibility conditions on the official procurement
                portal before submitting a bid.
              </p>
              <p className="text-[#2563EB] font-medium">
                Manage alerts: Secure preference link
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#0F223D] mb-3">
              Delivery History
            </h3>
            <div className="divide-y divide-[#F1F5F9] text-xs">
              {logs.map((l) => (
                <div key={l.id} className="py-2.5 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F223D] truncate">{l.eventType}</p>
                    <p className="text-[#64748B] truncate">{l.tenderRef}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[#334155] font-medium">{l.status}</p>
                    <p className="text-[#64748B]">{l.channel}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== BILLING & PLANS VIEW ===================== */
export function BillingView({
  activePlanId,
  onSelectPlan,
}: {
  activePlanId: "starter" | "professional" | "business";
  onSelectPlan: (id: "starter" | "professional" | "business") => void;
}) {
  const current = PRICING_PLANS.find((p) => p.id === activePlanId) || PRICING_PLANS[1];
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">Billing & Subscriptions</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Hybrid model combining one-time onboarding with recurring subscription. Paid
          plans activate strictly after server-side Razorpay webhook verification.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#2563EB]">Active Plan Preview</p>
          <h3 className="mt-1 text-xl font-bold text-[#0F223D]">
            {current.name} — {formatExactINR(current.monthlyFeeINR)}/month
          </h3>
          <p className="text-xs text-[#64748B] mt-1">
            Onboarding fee: {formatExactINR(current.onboardingFeeINR)} · Limits:{" "}
            {current.limits.users} · {current.limits.aiAnalysesPerMonth} ·{" "}
            {current.limits.storage}
          </p>
        </div>
        <div className="text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-4 py-3 tabular-nums">
          <p>AI Analyses used: <strong className="text-[#0F223D]">14</strong> / month</p>
          <p className="mt-1">Active categories: <strong className="text-[#0F223D]">5</strong></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = plan.id === activePlanId;
          return (
            <div
              key={plan.id}
              className={`bg-white border rounded-xl p-6 flex flex-col ${
                isCurrent ? "border-[#2563EB]" : "border-[#E2E8F0]"
              }`}
            >
              <div className="flex justify-between items-baseline">
                <h4 className="text-lg font-bold text-[#0F223D]">{plan.name}</h4>
                {isCurrent && (
                  <span className="text-xs font-semibold text-[#2563EB]">Current</span>
                )}
              </div>
              <p className="mt-3 text-2xl font-bold text-[#0F223D] tabular-nums">
                {formatExactINR(plan.monthlyFeeINR)}
                <span className="text-xs font-normal text-[#64748B]">/mo</span>
              </p>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                + {formatExactINR(plan.onboardingFeeINR)} setup
              </p>
              <ul className="mt-4 space-y-2 text-xs text-[#334155] flex-1">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onSelectPlan(plan.id)}
                className={`mt-5 w-full py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                  isCurrent
                    ? "bg-[#F1F5F9] text-[#0F223D]"
                    : "bg-[#0F223D] text-white hover:bg-[#173054]"
                }`}
              >
                {isCurrent ? "Selected Plan" : `Switch Preview to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== ADMIN & SOURCE HEALTH VIEW ===================== */
export function AdminView({
  sources,
  onToggleSource,
  onRunSync,
  weights,
  onUpdateWeights,
  auditLogs,
}: {
  sources: TenderSource[];
  onToggleSource: (id: string) => void;
  onRunSync: (id: string) => void;
  weights: ScoringWeights;
  onUpdateWeights: (next: ScoringWeights) => void;
  auditLogs: AuditLogItem[];
}) {
  const totalWeight =
    weights.serviceCategory +
    weights.technicalSkills +
    weights.eligibility +
    weights.location +
    weights.tenderValue +
    weights.experience;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h2 className="text-xl font-bold text-[#0F223D]">Admin & Source Health Controls</h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Manage approved portal connectors, calibrate matching signal weights, and review
          audit logs.
        </p>
      </div>

      {/* Source Health Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0]">
          <h3 className="text-sm font-semibold text-[#0F223D]">
            Procurement Source Connectors
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] font-semibold">
                <th className="py-3 pl-5 pr-3">Source</th>
                <th className="py-3 px-3">Parser</th>
                <th className="py-3 px-3">Imported</th>
                <th className="py-3 px-3">Duplicate Rate</th>
                <th className="py-3 px-3">Health</th>
                <th className="py-3 pl-3 pr-5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {sources.map((src) => (
                <tr key={src.id}>
                  <td className="py-3.5 pl-5 pr-3">
                    <p className="font-semibold text-[#0F223D] text-sm">{src.name}</p>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#2563EB] hover:underline"
                    >
                      {src.url.replace("https://", "")}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[#475569]">
                    {src.parserVersion}
                  </td>
                  <td className="py-3.5 px-3 tabular-nums text-[#0F223D]">
                    {src.importedCount} (+{src.updatedCount} upd)
                  </td>
                  <td className="py-3.5 px-3 tabular-nums text-[#475569]">
                    {src.duplicateRate}
                  </td>
                  <td className="py-3.5 px-3 font-medium">
                    <span
                      className={
                        src.health === "Healthy"
                          ? "text-emerald-700"
                          : src.health === "Degraded"
                            ? "text-amber-700"
                            : "text-[#64748B]"
                      }
                    >
                      {src.active ? src.health : "Paused"}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => onRunSync(src.id)}
                        disabled={!src.active}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 font-medium border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Sync
                      </button>
                      <button
                        onClick={() => onToggleSource(src.id)}
                        className={`px-2.5 py-1.5 font-semibold rounded-lg cursor-pointer ${
                          src.active
                            ? "bg-[#0F223D] text-white"
                            : "bg-[#F1F5F9] text-[#334155]"
                        }`}
                      >
                        {src.active ? "Active" : "Enable"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Weight Calibration */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#0F223D]">
                Matching Engine Weight Calibration
              </h3>
              <p className="text-xs text-[#64748B]">
                Weights normalize automatically. Sum: {totalWeight}%
              </p>
            </div>
            <button
              onClick={() => onUpdateWeights(DEFAULT_WEIGHTS)}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Reset defaults
            </button>
          </div>
          {(
            [
              ["serviceCategory", "Service / category relevance"],
              ["technicalSkills", "Technical skills match"],
              ["eligibility", "Eligibility match"],
              ["location", "Location relevance"],
              ["tenderValue", "Tender value preference"],
              ["experience", "Experience relevance"],
            ] as Array<[keyof ScoringWeights, string]>
          ).map(([key, label]) => (
            <div key={key}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-[#0F223D]">{label}</span>
                <span className="font-mono font-semibold text-[#2563EB] tabular-nums">
                  {weights[key]}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={weights[key]}
                onChange={(e) =>
                  onUpdateWeights({ ...weights, [key]: Number(e.target.value) })
                }
                className="w-full accent-[#2563EB]"
              />
            </div>
          ))}
        </div>

        {/* Audit Logs */}
        <div className="xl:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h3 className="text-sm font-semibold text-[#0F223D] mb-4">Audit Logs</h3>
          <div className="divide-y divide-[#F1F5F9] text-xs max-h-[340px] overflow-y-auto workspace-scroll">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-mono font-semibold text-[#0F223D]">
                    {log.action}
                  </span>
                  <span className="font-mono text-[#64748B] tabular-nums">
                    {log.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-[#334155]">{log.detail}</p>
                <p className="mt-0.5 text-[#64748B]">
                  {log.actor} · {log.entity}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
