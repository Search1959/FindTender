import { useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { CUSTOMER_STATUSES } from "../../data/blueprintData";
import {
  formatDeadlineShort,
  formatExactINR,
  formatINR,
  getDaysRemaining,
} from "../../lib/matchingEngine";
import type {
  CustomerTenderStatus,
  EligibilityStatus,
  MatchResult,
  SavedTenderMeta,
  TenderRecord,
} from "../../types/tender";

type DetailTab =
  | "overview"
  | "scope"
  | "eligibility"
  | "documents"
  | "events"
  | "evidence"
  | "match"
  | "workflow";

interface TenderDetailModalProps {
  tender: TenderRecord;
  match: MatchResult;
  savedMeta?: SavedTenderMeta;
  onClose: () => void;
  onToggleSave: (tenderId: string) => void;
  onUpdateSaved: (tenderId: string, patch: Partial<SavedTenderMeta>) => void;
}

export function EligibilityLabel({ status }: { status: EligibilityStatus }) {
  if (status === "Meets") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Meets
      </span>
    );
  }
  if (status === "Does not meet") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        Does not meet
      </span>
    );
  }
  if (status === "Needs human verification") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Needs verification
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
      Unknown
    </span>
  );
}

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "scope", label: "Scope" },
  { id: "eligibility", label: "Eligibility" },
  { id: "documents", label: "Documents" },
  { id: "events", label: "Corrigenda" },
  { id: "evidence", label: "AI Evidence" },
  { id: "match", label: "Match Score" },
  { id: "workflow", label: "Checklist & Notes" },
];

export function TenderDetailModal({
  tender,
  match,
  savedMeta,
  onClose,
  onToggleSave,
  onUpdateSaved,
}: TenderDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const isSaved = Boolean(savedMeta);
  const daysLeft = getDaysRemaining(tender.submissionDeadline);

  const toggleChecklistItem = (docLabel: string) => {
    if (!savedMeta) {
      onToggleSave(tender.id);
      return;
    }
    const existing = savedMeta.checklistDone || [];
    const next = existing.includes(docLabel)
      ? existing.filter((x) => x !== docLabel)
      : [...existing, docLabel];
    onUpdateSaved(tender.id, { checklistDone: next });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A172B]/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={tender.title}
      >
        {/* Top Header */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
              <span className="font-mono font-medium text-[#0F223D]">
                {tender.referenceNo}
              </span>
              <span aria-hidden="true">·</span>
              <span>{tender.category}</span>
              <span aria-hidden="true">·</span>
              <span>{tender.district}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  tender.officialStatus === "Cancelled"
                    ? "text-red-700"
                    : tender.officialStatus === "Open"
                      ? "text-emerald-700"
                      : "text-slate-700"
                }`}
              >
                Official: {tender.officialStatus}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-[#0F223D] leading-snug">
              {tender.title}
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              {tender.organisation} · {tender.department}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onToggleSave(tender.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? "brand-gradient text-white border-transparent shadow-sm"
                  : "bg-white text-[#1E1B4B] border-[#CBD5E1] hover:bg-[#EEF2FF]"
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  Save Tender
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#64748B] hover:text-[#0F223D] hover:bg-[#F1F5F9] rounded-lg cursor-pointer"
              aria-label="Close detail view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Summary Metrics Bar (Relevance Score separated from Hard Eligibility) */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-[#64748B]">Estimated Value</p>
            <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
              {formatINR(tender.estimatedValueINR)}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">Submission Deadline</p>
            <p className="mt-0.5 text-sm font-semibold text-[#0F223D] tabular-nums">
              {formatDeadlineShort(tender.submissionDeadline)}
              {tender.officialStatus === "Open" && (
                <span
                  className={`ml-1.5 text-xs font-medium ${
                    daysLeft <= 3 ? "text-red-700" : "text-[#64748B]"
                  }`}
                >
                  ({daysLeft > 0 ? `${daysLeft}d` : "Due"})
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">Relevance Score</p>
            <p className="mt-0.5 text-sm font-semibold text-[#2563EB] tabular-nums">
              {match.totalScore}/100 · {match.band}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">Hard Eligibility</p>
            <div className="mt-0.5">
              <EligibilityLabel status={match.hardEligibilityStatus} />
            </div>
          </div>
        </div>

        {/* 8-Tab Navigation */}
        <div className="px-6 border-b border-[#E2E8F0] flex items-center gap-1 overflow-x-auto workspace-scroll">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? "border-[#4F46E5] text-[#1E1B4B]"
                  : "border-transparent text-[#64748B] hover:text-[#1E1B4B]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto workspace-scroll p-6 space-y-6">
          {tab === "overview" && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-[#0F223D] mb-2">
                  Executive Summary
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">{tender.summary}</p>
              </div>

              {tender.riskFlags.length > 0 && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 mb-2">
                    <ShieldAlert className="w-4 h-4" />
                    Risk Flags & Key Alerts
                  </h4>
                  <ul className="space-y-1.5 text-xs text-amber-900/90">
                    {tender.riskFlags.map((flag) => (
                      <li key={flag}>• {flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#E2E8F0]">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Source Portal</dt>
                    <dd className="font-medium text-[#0F223D] text-right">
                      {tender.sourceName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Location</dt>
                    <dd className="font-medium text-[#0F223D] text-right">
                      {tender.locationDetail}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">EMD Amount</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {formatExactINR(tender.emdINR)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Tender Fee</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {formatExactINR(tender.tenderFeeINR)}
                    </dd>
                  </div>
                </dl>

                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Published Date</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {tender.publishedAt}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Pre-Bid Meeting</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {tender.preBidDate || "Not stated"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Bid Opening</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {tender.openingDate
                        ? formatDeadlineShort(tender.openingDate)
                        : "Not stated"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Last Verified</dt>
                    <dd className="font-medium text-[#0F223D] tabular-nums">
                      {tender.lastVerifiedAt.slice(0, 10)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#64748B]">
                  Always verify final dates, BOQ and corrigenda on the official portal
                  before bidding.
                </p>
                <a
                  href={tender.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white brand-gradient rounded-lg hover:opacity-95 shadow-sm whitespace-nowrap shrink-0"
                >
                  Open Official Portal Notice
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </>
          )}

          {tab === "scope" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-[#0F223D] mb-3">
                  Scope of Work & Deliverables
                </h3>
                <ul className="space-y-3 text-sm text-[#334155]">
                  {tender.scopeOfWork.map((item, idx) => (
                    <li
                      key={item}
                      className="flex gap-3 pb-3 border-b border-[#F1F5F9] last:border-b-0"
                    >
                      <span className="font-mono text-xs text-[#64748B] pt-0.5 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0]">
                <h3 className="text-sm font-semibold text-[#0F223D] mb-2">
                  Required Technical Skills
                </h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-[#334155]">
                  {tender.requiredSkills.map((skill, idx) => {
                    const matched = match.breakdown.technicalSkills.matched.includes(skill);
                    return (
                      <span key={skill} className="inline-flex items-center gap-1">
                        {idx > 0 && (
                          <span className="text-[#CBD5E1] mr-2" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span
                          className={
                            matched
                              ? "font-semibold text-emerald-700"
                              : "text-[#475569]"
                          }
                        >
                          {skill}
                          {matched ? " (Matched)" : ""}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "eligibility" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F223D]">
                    Company Eligibility Comparison
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Evaluated independently from the relevance score. Unknown values
                    never pass automatically.
                  </p>
                </div>
                <EligibilityLabel status={match.hardEligibilityStatus} />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-2.5 pr-4">Criterion</th>
                      <th className="py-2.5 px-3">Required</th>
                      <th className="py-2.5 px-3">Your Profile</th>
                      <th className="py-2.5 pl-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {match.eligibilityChecks.map((check) => (
                      <tr key={check.criterion}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#0F223D]">{check.criterion}</p>
                          <p className="text-xs text-[#64748B] mt-0.5">{check.reason}</p>
                        </td>
                        <td className="py-3 px-3 text-xs text-[#334155] tabular-nums whitespace-nowrap">
                          {check.required}
                        </td>
                        <td className="py-3 px-3 text-xs text-[#334155] tabular-nums whitespace-nowrap">
                          {check.companyValue}
                        </td>
                        <td className="py-3 pl-3 whitespace-nowrap">
                          <EligibilityLabel status={check.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "documents" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#0F223D]">
                Official Tender Attachments
              </h3>
              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg">
                {tender.documents.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-[#64748B] text-center">
                    No document attachments recorded yet. Refer to the official portal notice link in the Overview tab.
                  </p>
                ) : (
                  tender.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5F7FF]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-[#4F46E5] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1E1B4B] truncate">
                            {doc.name}
                          </p>
                          <p className="text-xs text-[#64748B] tabular-nums">
                            {doc.type} · {doc.pages} pages · {doc.sizeKb} KB
                            {doc.ocrUsed ? " · OCR applied" : ""}
                          </p>
                        </div>
                      </div>
                      <a
                        href={tender.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-[#4F46E5] hover:underline whitespace-nowrap shrink-0"
                      >
                        Source Portal
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "events" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#0F223D]">
                Corrigenda & Event History (Non-destructive)
              </h3>
              <div className="space-y-3">
                {tender.events.length === 0 ? (
                  <div className="p-6 border border-[#E2E8F0] rounded-lg bg-[#F5F7FF] text-center text-sm text-[#64748B]">
                    No corrigenda or status changes logged for this tender yet.
                  </div>
                ) : (
                  tender.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            ev.type === "Cancelled"
                              ? "text-red-700"
                              : ev.type === "Deadline Extended"
                                ? "text-amber-700"
                                : "text-[#1E1B4B]"
                          }`}
                        >
                          {ev.type}
                        </span>
                        <span className="font-mono text-[#64748B] tabular-nums">
                          {ev.date}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#334155]">{ev.summary}</p>
                      {ev.previousDeadline && ev.newDeadline && (
                        <p className="mt-2 text-xs text-[#475569] font-mono tabular-nums">
                          Prior deadline: {formatDeadlineShort(ev.previousDeadline)} → New:{" "}
                          {formatDeadlineShort(ev.newDeadline)}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "evidence" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0F223D]">
                  AI Extraction Evidence & Source-Page Citations
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Every material requirement retains its document reference and verbatim
                  excerpt so reviewers can verify against the original notice.
                </p>
              </div>
              <div className="space-y-3">
                {tender.evidence.length === 0 ? (
                  <div className="p-6 border border-[#E2E8F0] rounded-lg bg-[#F5F7FF] text-center text-sm text-[#64748B]">
                    No page-level AI evidence excerpts attached yet. Run the AI PDF Analyzer on the official tender PDF to extract citations.
                  </div>
                ) : (
                  tender.evidence.map((item) => (
                    <div
                      key={`${item.field}-${item.page_reference}`}
                      className="p-4 bg-white border border-[#E2E8F0] rounded-lg"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1E1B4B]">
                          {item.field}
                        </span>
                        <span className="text-xs font-mono text-[#4F46E5]">
                          {item.page_reference}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#334155] italic">
                        &ldquo;{item.excerpt}&rdquo;
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "match" && (
            <div className="space-y-5">
              <div className="flex items-baseline justify-between pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F223D]">
                    Weighted Score Breakdown
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Algorithm recomputes immediately whenever company profile or admin
                    weights change.
                  </p>
                </div>
                <span className="text-2xl font-bold text-[#2563EB] tabular-nums">
                  {match.totalScore}/100
                </span>
              </div>

              <div className="space-y-4">
                {[
                  { label: "Service / category relevance", data: match.breakdown.serviceCategory },
                  { label: "Technical skills match", data: match.breakdown.technicalSkills },
                  { label: "Eligibility match", data: match.breakdown.eligibility },
                  { label: "Location relevance", data: match.breakdown.location },
                  { label: "Tender value preference", data: match.breakdown.tenderValue },
                  { label: "Experience relevance", data: match.breakdown.experience },
                ].map(({ label, data }) => {
                  const pct = data.maxWeight > 0 ? (data.score / data.maxWeight) * 100 : 0;
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-[#0F223D]">{label}</span>
                        <span className="font-mono text-[#334155] tabular-nums">
                          {data.score} / {data.maxWeight}
                        </span>
                      </div>
                      <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2563EB] rounded-full"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">{data.reason}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "workflow" && (
            <div className="space-y-6">
              {!isSaved ? (
                <div className="p-6 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] text-center">
                  <p className="text-sm text-[#334155] mb-3">
                    Save this tender to track internal workflow status, assign an owner,
                    check off mandatory annexures, and add bid notes.
                  </p>
                  <button
                    onClick={() => onToggleSave(tender.id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] cursor-pointer"
                  >
                    Save to Bid Pipeline
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#334155] mb-1.5">
                        Customer Workflow Status (separate from Official)
                      </label>
                      <select
                        value={savedMeta!.customerStatus}
                        onChange={(e) =>
                          onUpdateSaved(tender.id, {
                            customerStatus: e.target.value as CustomerTenderStatus,
                          })
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#2563EB]"
                      >
                        {CUSTOMER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#334155] mb-1.5">
                        Assigned Internal Owner
                      </label>
                      <input
                        type="text"
                        value={savedMeta!.owner}
                        onChange={(e) =>
                          onUpdateSaved(tender.id, { owner: e.target.value })
                        }
                        placeholder="e.g. Anirban Chatterjee"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-[#0F223D] mb-2">
                      Required Submission Documents Checklist
                    </h4>
                    <div className="space-y-2">
                      {tender.requiredDocuments.map((doc) => {
                        const checked = (savedMeta!.checklistDone || []).includes(doc);
                        return (
                          <label
                            key={doc}
                            className="flex items-start gap-2.5 p-2.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer text-sm text-[#334155]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleChecklistItem(doc)}
                              className="mt-0.5 rounded border-[#CBD5E1] text-[#2563EB]"
                            />
                            <span className={checked ? "line-through text-[#94A3B8]" : ""}>
                              {doc}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">
                      Internal Bid Notes & Follow-ups
                    </label>
                    <textarea
                      rows={3}
                      value={savedMeta!.notes}
                      onChange={(e) =>
                        onUpdateSaved(tender.id, { notes: e.target.value })
                      }
                      placeholder="Record pre-bid clarifications, EMD challan status, partner quote reminders..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
