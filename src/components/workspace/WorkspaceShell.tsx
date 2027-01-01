import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  BookmarkCheck,
  Building2,
  CreditCard,
  FileSearch,
  LayoutDashboard,
  Lock,
  LogIn,
  Menu,
  Search,
  X,
} from "lucide-react";
import {
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_SYSTEM_SETTINGS,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_SOURCES,
  INITIAL_TENDERS,
} from "../../data/blueprintData";
import { useAuth } from "../../contexts/AuthContext";
import {
  fetchSystemSettingsFromDb,
  fetchTendersFromDb,
  loadCompanyProfileFromDb,
  loadNotificationPrefsFromDb,
  loadSavedTendersFromDb,
  removeSavedTenderFromDb,
  saveCompanyProfileToDb,
  saveNotificationPrefsToDb,
  upsertSavedTenderToDb,
} from "../../lib/firebase";
import { computeMatch } from "../../lib/matchingEngine";
import type {
  CompanyProfile,
  MatchResult,
  NotificationPrefs,
  SavedTenderMeta,
  ScoringWeights,
  SystemSettings,
  TenderRecord,
} from "../../types/tender";
import { AdminConsoleView } from "./AdminConsoleView";
import { AIAnalyzerView } from "./AIAnalyzerView";
import { TenderDetailModal } from "./TenderDetailModal";
import {
  BillingView,
  CompanyProfileView,
  DashboardView,
  NotificationsView,
  SavedPipelineView,
  TendersView,
} from "./WorkspaceViews";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "tenders", label: "Expertise Tenders", icon: Search },
  { id: "analyzer", label: "AI PDF Analyzer", icon: FileSearch },
  { id: "saved", label: "Saved Pipeline", icon: BookmarkCheck },
  { id: "profile", label: "Company Profile", icon: Building2 },
  { id: "notifications", label: "WhatsApp Alerts", icon: Bell },
  { id: "billing", label: "Billing & Plans", icon: CreditCard },
  { id: "admin", label: "System Admin", icon: Lock },
];

export function WorkspaceShell({
  initialSection = "dashboard",
  onBackToSite,
}: {
  initialSection?: string;
  onBackToSite: () => void;
}) {
  const { user, authReady, isAdmin, isCustomAdmin, adminId, signIn } = useAuth();
  const [section, setSection] = useState(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTenderId, setSelectedTenderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [tenders, setTenders] = useState<TenderRecord[]>(INITIAL_TENDERS);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(DEFAULT_SYSTEM_SETTINGS);
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_SYSTEM_SETTINGS.weights);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [savedMap, setSavedMap] = useState<Record<string, SavedTenderMeta>>({});
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(INITIAL_NOTIFICATION_PREFS);
  const [activePlanId, setActivePlanId] = useState<"starter" | "professional" | "business">("professional");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const refreshTendersAndSettings = async () => {
    try {
      const [dbTenders, dbSettings] = await Promise.all([
        fetchTendersFromDb(),
        fetchSystemSettingsFromDb(),
      ]);
      if (dbTenders && dbTenders.length > 0) {
        setTenders(dbTenders);
      } else {
        setTenders(INITIAL_TENDERS);
      }
      if (dbSettings) {
        setSystemSettings(dbSettings);
        setWeights(dbSettings.weights);
      }
    } catch {
      // Retain curated fallback if database is not yet seeded
    }
  };

  // Public catalog + settings hydration on mount
  useEffect(() => {
    void refreshTendersAndSettings();
  }, []);

  // User-scoped Firestore hydration once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const loadUserData = async () => {
      try {
        const [profile, saved, prefs] = await Promise.all([
          loadCompanyProfileFromDb(user.uid),
          loadSavedTendersFromDb(user.uid),
          loadNotificationPrefsFromDb(user.uid),
        ]);
        if (profile) setCompanyProfile(profile);
        setSavedMap(saved);
        if (prefs) setNotifPrefs(prefs);
      } catch {
        // Keep current session data cleanly
      }
    };
    void loadUserData();
  }, [authReady, user]);

  const matchesMap = useMemo(() => {
    const map: Record<string, MatchResult> = {};
    for (const tender of tenders) {
      map[tender.id] = computeMatch(tender, companyProfile, weights);
    }
    return map;
  }, [tenders, companyProfile, weights]);

  const handleToggleSave = (tenderId: string) => {
    const existing = savedMap[tenderId];
    if (existing) {
      const copy = { ...savedMap };
      delete copy[tenderId];
      setSavedMap(copy);
      if (user && user.emailVerified) {
        void removeSavedTenderFromDb(user.uid, tenderId);
      }
    } else {
      const meta: SavedTenderMeta = {
        tenderId,
        customerStatus: "Reviewing",
        owner: user?.displayName || companyProfile.contactName,
        notes: "",
        checklistDone: [],
        updatedAt: new Date().toISOString(),
      };
      setSavedMap((prev) => ({ ...prev, [tenderId]: meta }));
      if (user && user.emailVerified) {
        void upsertSavedTenderToDb(user.uid, meta);
      }
    }
  };

  const handleUpdateSaved = (tenderId: string, patch: Partial<SavedTenderMeta>) => {
    const existing = savedMap[tenderId];
    if (!existing) return;
    const next: SavedTenderMeta = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setSavedMap((prev) => ({ ...prev, [tenderId]: next }));
    if (user && user.emailVerified) {
      void upsertSavedTenderToDb(user.uid, next);
    }
  };

  const handleSaveProfileDb = async () => {
    if (!user) return;
    await saveCompanyProfileToDb(user.uid, companyProfile);
    showToast("Company profile saved to Firestore.");
  };

  const handleSavePrefsDb = async () => {
    if (!user) return;
    await saveNotificationPrefsToDb(user.uid, notifPrefs);
    showToast("Notification preferences saved to Firestore.");
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === section) ?? NAV_ITEMS[0];
  const selectedTender = selectedTenderId
    ? tenders.find((t) => t.id === selectedTenderId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#F5F7FF] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Vibrant Dark Indigo Gradient Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-[258px] dark-mesh text-white flex flex-col transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <button
            onClick={onBackToSite}
            className="flex items-center gap-2.5 text-base font-extrabold tracking-tight text-white cursor-pointer"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg" />
            {systemSettings.siteName}
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-white/75 hover:text-white"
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#1E1B4B] shadow-md font-semibold"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? "text-[#4F46E5]" : ""}`}
                  strokeWidth={1.9}
                />
                <span className="truncate">{item.label}</span>
                {item.id === "saved" && Object.keys(savedMap).length > 0 && (
                  <span className={`ml-auto text-xs font-mono tabular-nums ${active ? "text-[#4F46E5]" : "text-sky-300"}`}>
                    {Object.keys(savedMap).length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {user || isCustomAdmin ? (
            <div className="bg-white/10 rounded-xl p-3 text-xs">
              <p className="font-semibold text-white truncate">
                {isCustomAdmin && adminId ? adminId : user?.displayName || user?.email}
              </p>
              <p className="text-sky-200 mt-0.5">
                {isAdmin ? "System Admin · Active" : "Signed in · Synced"}
              </p>
            </div>
          ) : (
            <button
              onClick={() => void signIn()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#1E1B4B] bg-white rounded-xl hover:bg-indigo-50 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-[#4F46E5]" />
              Sign in with Google
            </button>
          )}
          <button
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white/80 hover:text-white border border-white/15 rounded-xl hover:bg-white/5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-indigo-100 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#1E1B4B] hover:bg-indigo-50 rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#64748B] truncate">
              <span>{systemSettings.companyOwner}</span>
              <span className="mx-2 text-indigo-200">/</span>
              <span className="font-bold text-[#1E1B4B]">{currentNav.label}</span>
            </div>
          </div>

          <button
            onClick={() => setSection(section === "admin" ? "analyzer" : "admin")}
            className="px-3.5 py-2 text-xs font-semibold text-white brand-gradient rounded-xl shadow-xs hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {section === "admin" ? "AI PDF Analyzer" : isAdmin ? "Admin Settings" : "Admin Login"}
          </button>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-[#1E1B4B] text-white text-xs font-semibold rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          {section === "dashboard" && (
            <DashboardView
              tenders={tenders}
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
              tenders={tenders}
              matchesMap={matchesMap}
              savedMap={savedMap}
              sources={INITIAL_SOURCES}
              onSelectTender={setSelectedTenderId}
              onToggleSave={handleToggleSave}
            />
          )}
          {section === "analyzer" && (
            <AIAnalyzerView companyProfile={companyProfile} />
          )}
          {section === "saved" && (
            <SavedPipelineView
              tenders={tenders}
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
              onSaveDb={() => void handleSaveProfileDb()}
              canSaveDb={Boolean(user)}
            />
          )}
          {section === "notifications" && (
            <NotificationsView
              prefs={notifPrefs}
              onChange={setNotifPrefs}
              logs={INITIAL_NOTIFICATION_LOGS}
              sampleTender={tenders[0] || INITIAL_TENDERS[0]}
              sampleScore={matchesMap[(tenders[0] || INITIAL_TENDERS[0]).id]?.totalScore ?? 0}
              onSaveDb={() => void handleSavePrefsDb()}
              canSaveDb={Boolean(user)}
            />
          )}
          {section === "billing" && (
            <BillingView
              activePlanId={activePlanId}
              onSelectPlan={setActivePlanId}
            />
          )}
          {section === "admin" && (
            <AdminConsoleView
              tenders={tenders}
              systemSettings={systemSettings}
              onSystemSettingsChange={setSystemSettings}
              onTendersChange={setTenders}
              onRefreshTenders={refreshTendersAndSettings}
              onResetLocalWeights={setWeights}
            />
          )}
        </main>
      </div>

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
