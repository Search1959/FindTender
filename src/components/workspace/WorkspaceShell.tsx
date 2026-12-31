import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  BookmarkCheck,
  Building2,
  CreditCard,
  FileSearch,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  X,
} from "lucide-react";
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_WEIGHTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_SOURCES,
  INITIAL_TENDERS,
} from "../../data/blueprintData";
import { computeMatch } from "../../lib/matchingEngine";
import type {
  AuditLogItem,
  CompanyProfile,
  MatchResult,
  NotificationPrefs,
  SavedTenderMeta,
  ScoringWeights,
  TenderSource,
} from "../../types/tender";
import { AIAnalyzerView } from "./AIAnalyzerView";
import { TenderDetailModal } from "./TenderDetailModal";
import {
  AdminView,
  BillingView,
  CompanyProfileView,
  DashboardView,
  NotificationsView,
  SavedPipelineView,
  TendersView,
} from "./WorkspaceViews";

const STORAGE_KEYS = {
  profile: "tf_company_profile_v1",
  saved: "tf_saved_tenders_v1",
  weights: "tf_scoring_weights_v1",
  prefs: "tf_notif_prefs_v1",
  plan: "tf_active_plan_v1",
};

const INITIAL_SAVED: Record<string, SavedTenderMeta> = {
  "tnd-wb-001": {
    tenderId: "tnd-wb-001",
    customerStatus: "Preparing Bid",
    owner: "Anirban Chatterjee",
    notes: "Pre-bid clarifications submitted for GRIPS API sandbox access.",
    checklistDone: ["Valid GST Registration & last 4 quarterly GSTR-3B returns"],
    updatedAt: "2026-12-27T16:12:00Z",
  },
  "tnd-wb-002": {
    tenderId: "tnd-wb-002",
    customerStatus: "Eligibility Check",
    owner: "Anirban Chatterjee",
    notes: "Confirming UDIN turnover certificate from CA before 03 Jan deadline.",
    checklistDone: [],
    updatedAt: "2026-12-30T11:20:00Z",
  },
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "tenders", label: "Tender Discovery", icon: Search },
  { id: "analyzer", label: "AI PDF Analyzer", icon: FileSearch },
  { id: "saved", label: "Saved Pipeline", icon: BookmarkCheck },
  { id: "profile", label: "Company Profile", icon: Building2 },
  { id: "notifications", label: "WhatsApp Alerts", icon: Bell },
  { id: "billing", label: "Billing & Plans", icon: CreditCard },
  { id: "admin", label: "Admin & Sources", icon: Settings },
];

export function WorkspaceShell({
  initialSection = "dashboard",
  onBackToSite,
}: {
  initialSection?: string;
  onBackToSite: () => void;
}) {
  const [section, setSection] = useState(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTenderId, setSelectedTenderId] = useState<string | null>(null);

  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() =>
    loadJson(STORAGE_KEYS.profile, DEFAULT_COMPANY_PROFILE)
  );
  const [savedMap, setSavedMap] = useState<Record<string, SavedTenderMeta>>(() =>
    loadJson(STORAGE_KEYS.saved, INITIAL_SAVED)
  );
  const [weights, setWeights] = useState<ScoringWeights>(() =>
    loadJson(STORAGE_KEYS.weights, DEFAULT_WEIGHTS)
  );
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() =>
    loadJson(STORAGE_KEYS.prefs, INITIAL_NOTIFICATION_PREFS)
  );
  const [activePlanId, setActivePlanId] = useState<"starter" | "professional" | "business">(
    () => loadJson(STORAGE_KEYS.plan, "professional")
  );
  const [sources, setSources] = useState<TenderSource[]>(INITIAL_SOURCES);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(companyProfile));
  }, [companyProfile]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedMap));
  }, [savedMap]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.weights, JSON.stringify(weights));
  }, [weights]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(notifPrefs));
  }, [notifPrefs]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(activePlanId));
  }, [activePlanId]);

  // Dynamically compute match scores for all tenders whenever profile or weights change
  const matchesMap = useMemo(() => {
    const map: Record<string, MatchResult> = {};
    for (const tender of INITIAL_TENDERS) {
      map[tender.id] = computeMatch(tender, companyProfile, weights);
    }
    return map;
  }, [companyProfile, weights]);

  const handleToggleSave = (tenderId: string) => {
    setSavedMap((prev) => {
      if (prev[tenderId]) {
        const copy = { ...prev };
        delete copy[tenderId];
        return copy;
      }
      return {
        ...prev,
        [tenderId]: {
          tenderId,
          customerStatus: "Reviewing",
          owner: companyProfile.contactName,
          notes: "",
          checklistDone: [],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleUpdateSaved = (tenderId: string, patch: Partial<SavedTenderMeta>) => {
    setSavedMap((prev) => {
      const existing = prev[tenderId];
      if (!existing) return prev;
      return {
        ...prev,
        [tenderId]: { ...existing, ...patch, updatedAt: new Date().toISOString() },
      };
    });
  };

  const handleToggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
    setAuditLogs((prev) => [
      {
        id: `a-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "admin",
        action: "SOURCE_TOGGLED",
        entity: id,
        detail: `Connector active status updated for ${id}.`,
      },
      ...prev,
    ]);
  };

  const handleRunSync = (id: string) => {
    const src = sources.find((s) => s.id === id);
    if (!src) return;
    setSources((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              lastSyncedAt: new Date().toISOString(),
              updatedCount: s.updatedCount + 1,
            }
          : s
      )
    );
    setAuditLogs((prev) => [
      {
        id: `a-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "admin_manual_sync",
        action: "SYNC_TRIGGERED",
        entity: src.url.replace("https://", ""),
        detail: `Manual pilot sync completed for ${src.name}.`,
      },
      ...prev,
    ]);
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === section) ?? NAV_ITEMS[0];
  const selectedTender = selectedTenderId
    ? INITIAL_TENDERS.find((t) => t.id === selectedTenderId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0A172B]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-[252px] bg-[#0F223D] text-white flex flex-col transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <button
            onClick={onBackToSite}
            className="text-base font-bold tracking-tight text-white cursor-pointer"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Tender Finder
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-white/70 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto workspace-scroll">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
                {item.id === "saved" && Object.keys(savedMap).length > 0 && (
                  <span className="ml-auto text-xs font-mono opacity-80 tabular-nums">
                    {Object.keys(savedMap).length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-xs text-white/60">
            <p className="font-medium text-white truncate">
              {companyProfile.companyName}
            </p>
            <p className="truncate mt-0.5">{companyProfile.district}, WB</p>
          </div>
          <button
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white/80 hover:text-white border border-white/15 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#0F223D] hover:bg-[#F1F5F9] rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#64748B] truncate">
              <span>Workspace</span>
              <span className="mx-2 text-[#CBD5E1]">/</span>
              <span className="font-semibold text-[#0F223D]">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setSection("analyzer")}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-white bg-[#0F223D] rounded-lg hover:bg-[#173054] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI PDF Analyzer
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          {section === "dashboard" && (
            <DashboardView
              tenders={INITIAL_TENDERS}
              matchesMap={matchesMap}
              savedMap={savedMap}
              companyProfile={companyProfile}
              notificationLogs={INITIAL_NOTIFICATION_LOGS}
              onSelectTender={setSelectedTenderId}
              onNavigate={setSection}
            />
          )}
          {section === "tenders" && (
            <TendersView
              tenders={INITIAL_TENDERS}
              matchesMap={matchesMap}
              savedMap={savedMap}
              sources={sources}
              onSelectTender={setSelectedTenderId}
              onToggleSave={handleToggleSave}
            />
          )}
          {section === "analyzer" && (
            <AIAnalyzerView companyProfile={companyProfile} />
          )}
          {section === "saved" && (
            <SavedPipelineView
              tenders={INITIAL_TENDERS}
              savedMap={savedMap}
              matchesMap={matchesMap}
              onSelectTender={setSelectedTenderId}
              onUpdateSaved={handleUpdateSaved}
              onToggleSave={handleToggleSave}
              onNavigate={setSection}
            />
          )}
          {section === "profile" && (
            <CompanyProfileView
              profile={companyProfile}
              onChange={setCompanyProfile}
            />
          )}
          {section === "notifications" && (
            <NotificationsView
              prefs={notifPrefs}
              onChange={setNotifPrefs}
              logs={INITIAL_NOTIFICATION_LOGS}
              sampleTender={INITIAL_TENDERS[0]}
              sampleScore={matchesMap[INITIAL_TENDERS[0].id]?.totalScore ?? 0}
            />
          )}
          {section === "billing" && (
            <BillingView
              activePlanId={activePlanId}
              onSelectPlan={setActivePlanId}
            />
          )}
          {section === "admin" && (
            <AdminView
              sources={sources}
              onToggleSource={handleToggleSource}
              onRunSync={handleRunSync}
              weights={weights}
              onUpdateWeights={setWeights}
              auditLogs={auditLogs}
            />
          )}
        </main>
      </div>

      {/* Tender Detail Slide-over Modal */}
      {selectedTender && (
        <TenderDetailModal
          tender={selectedTender}
          match={matchesMap[selectedTender.id]}
          savedMeta={savedMap[selectedTender.id]}
          onClose={() => setSelectedTenderId(null)}
          onToggleSave={handleToggleSave}
          onUpdateSaved={handleUpdateSaved}
        />
      )}
    </div>
  );
}
