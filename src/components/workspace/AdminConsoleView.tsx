import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  CATEGORY_COLORS,
  DEFAULT_WEIGHTS,
  IT_CATEGORY_MATRIX,
  WB_DISTRICTS,
} from "../../data/blueprintData";
import { useAuth } from "../../contexts/AuthContext";
import {
  deleteTenderFromDb,
  fetchAdminsFromDb,
  fetchAuditLogsFromDb,
  fetchInquiriesFromDb,
  saveSystemSettingsToDb,
  saveTenderToDb,
  seedExpertiseDatabase,
  updateInquiryStatusInDb,
} from "../../lib/firebase";
import { formatINR } from "../../lib/matchingEngine";
import type {
  AdminUserRecord,
  AuditLogItem,
  ITTenderCategory,
  InquiryRecord,
  ScoringWeights,
  SystemSettings,
  TenderRecord,
} from "../../types/tender";

type AdminTab = "database" | "settings" | "inquiries" | "admins";

interface AdminConsoleViewProps {
  tenders: TenderRecord[];
  systemSettings: SystemSettings;
  onSystemSettingsChange: (next: SystemSettings) => void;
  onRefreshTenders: () => Promise<void>;
  onResetLocalWeights: (w: ScoringWeights) => void;
}

export function AdminConsoleView({
  tenders,
  systemSettings,
  onSystemSettingsChange,
  onRefreshTenders,
  onResetLocalWeights,
}: AdminConsoleViewProps) {
  const { user, isAdmin, authReady, dbConnected, authError, signIn, signOut } = useAuth();
  const [tab, setTab] = useState<AdminTab>("database");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Settings draft
  const [draftSettings, setDraftSettings] = useState<SystemSettings>(systemSettings);

  // Live Firestore admin data
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);

  // New tender form
  const [showAddTender, setShowAddTender] = useState(false);
  const [newRef, setNewRef] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newOrg, setNewOrg] = useState("");
  const [newCat, setNewCat] = useState<ITTenderCategory>("Software & ERP");
  const [newDistrict, setNewDistrict] = useState("Kolkata");
  const [newValue, setNewValue] = useState("3500000");
  const [newDeadline, setNewDeadline] = useState("2027-01-28");
  const [newUrl, setNewUrl] = useState("https://wbtenders.gov.in/");
  const [newSummary, setNewSummary] = useState("");

  useEffect(() => {
    setDraftSettings(systemSettings);
  }, [systemSettings]);

  const loadAdminRecords = async () => {
    if (!isAdmin) return;
    try {
      const [inq, logs, adm] = await Promise.all([
        fetchInquiriesFromDb(),
        fetchAuditLogsFromDb(),
        fetchAdminsFromDb(),
      ]);
      setInquiries(inq);
      setAuditLogs(logs);
      setAdminsList(adm);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load admin records.");
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminRecords();
    }
  }, [authReady, isAdmin]);

  const handleSeed = async () => {
    if (!user || !isAdmin) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      await seedExpertiseDatabase(user);
      await onRefreshTenders();
      await loadAdminRecords();
      setNotice("Seeded Deinrim expertise tenders, system settings, and super admin record to Firestore.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Database seed failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      await saveSystemSettingsToDb(user, draftSettings);
      onSystemSettingsChange(draftSettings);
      onResetLocalWeights(draftSettings.weights);
      await loadAdminRecords();
      setNotice("System settings and scoring weights saved to Firestore.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddTender = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    if (!newRef.trim() || !newTitle.trim() || !newOrg.trim()) {
      setErrorMsg("Reference number, title, and organisation are required.");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const record: TenderRecord = {
        id: `dnr-custom-${Date.now().toString(36)}`,
        sourceId: "wbtenders",
        sourceName: "Admin Curated",
        referenceNo: newRef.trim(),
        title: newTitle.trim(),
        department: newCat,
        organisation: newOrg.trim(),
        category: newCat,
        district: newDistrict,
        locationDetail: `${newDistrict}, West Bengal`,
        publishedAt: new Date().toISOString().slice(0, 10),
        preBidDate: null,
        submissionDeadline: `${newDeadline}T16:00:00+05:30`,
        openingDate: null,
        estimatedValueINR: Number(newValue) || null,
        emdINR: null,
        tenderFeeINR: null,
        officialUrl: newUrl.trim() || "https://wbtenders.gov.in/",
        officialStatus: "Open",
        summary: newSummary.trim() || `Admin-curated ${newCat} tender aligned with Deinrim Solutionss expertise.`,
        expertiseFitReason: `Added directly by System Admin under ${newCat}.`,
        scopeOfWork: [],
        requiredSkills: [],
        requiredCertifications: [],
        minExperienceYears: 2,
        minTurnoverINR: null,
        gstRequired: true,
        requiredDocuments: ["GST Registration", "Company Profile", "BOQ Financial Bid"],
        riskFlags: [],
        documents: [],
        events: [],
        evidence: [],
        lastVerifiedAt: new Date().toISOString(),
        createdBy: user.uid,
      };
      await saveTenderToDb(user, record);
      await onRefreshTenders();
      await loadAdminRecords();
      setShowAddTender(false);
      setNewRef("");
      setNewTitle("");
      setNewOrg("");
      setNewSummary("");
      setNotice("New expertise tender saved to Firestore.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save tender.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTender = async (t: TenderRecord) => {
    if (!user || !isAdmin) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      await deleteTenderFromDb(user, t.id, t.referenceNo);
      await onRefreshTenders();
      await loadAdminRecords();
      setNotice(`Deleted ${t.referenceNo} from Firestore.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete tender.");
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryRecord["status"]) => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      await updateInquiryStatusInDb(user, id, status);
      await loadAdminRecords();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update inquiry.");
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-white border border-indigo-100 rounded-2xl p-12 text-center">
        <p className="text-sm text-[#475569]">Checking authentication session...</p>
      </div>
    );
  }

  /* ===== LOGIN GATE ===== */
  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="dark-mesh text-white rounded-3xl p-8 sm:p-10 shadow-xl shadow-indigo-950/20 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-5">
            <Lock className="w-7 h-7 text-sky-300" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            System Admin Login
          </h2>
          <p className="mt-3 text-sm text-white/80 leading-relaxed">
            Sign in with Google to manage your Firestore database, seed or add
            expertise-only tenders, configure global system settings, and review
            onboarding inquiries.
          </p>
          <p className="mt-2 text-xs text-sky-200 font-mono">
            Primary admin: {BOOTSTRAPPED_ADMIN_EMAIL}
          </p>
          <button
            onClick={() => void signIn()}
            className="mt-7 inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-bold text-[#1E1B4B] bg-white rounded-xl hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <img src="/favicon.svg" alt="" className="w-5 h-5" />
            Sign in with Google
          </button>
          {authError && (
            <p className="mt-4 text-xs text-rose-300" role="alert">
              {authError}
            </p>
          )}
        </div>
      </div>
    );
  }

  /* ===== SIGNED IN BUT NOT ADMIN ===== */
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="bg-white border border-amber-200 rounded-2xl p-8 text-center shadow-sm">
          <ShieldCheck className="w-10 h-10 mx-auto text-amber-500 mb-3" />
          <h2 className="text-xl font-bold text-[#0F172A]">Admin Access Restricted</h2>
          <p className="mt-2 text-sm text-[#475569]">
            Signed in as <strong>{user.email}</strong>. Database writes and system
            settings require verified System Admin privileges ({BOOTSTRAPPED_ADMIN_EMAIL} or
            an authorized UID in <code>/admins</code>).
          </p>
          <button
            onClick={() => void signOut()}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F172A] border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out &amp; switch account
          </button>
        </div>
      </div>
    );
  }

  /* ===== FULL ADMIN CONSOLE ===== */
  return (
    <div className="space-y-6">
      <div className="dark-mesh text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-indigo-950/15">
        <div>
          <p className="text-xs font-semibold text-sky-300">
            System Admin Authenticated · Firestore {dbConnected ? "Connected" : "Offline"}
          </p>
          <h2 className="text-xl font-extrabold mt-0.5">
            {user.displayName || "System Admin"} ({user.email})
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => void handleSeed()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl disabled:opacity-60 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            Seed Expertise DB
          </button>
          <button
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800" role="alert">
          {errorMsg}
        </div>
      )}

      {/* Admin Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-indigo-100 pb-3">
        {[
          { id: "database", label: "Expertise Tenders DB", icon: Database },
          { id: "settings", label: "System Settings", icon: Settings },
          { id: "inquiries", label: `Inquiries (${inquiries.length})`, icon: Inbox },
          { id: "admins", label: "Admins & Audit Logs", icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                active
                  ? "brand-gradient text-white shadow-sm"
                  : "bg-white text-[#475569] border border-indigo-100 hover:text-[#4F46E5]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* DATABASE / TENDER CRUD */}
      {tab === "database" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#475569]">
              Managing <strong>{tenders.length}</strong> expertise-only tender records.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => void onRefreshTenders()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-indigo-200 rounded-xl hover:bg-indigo-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
              <button
                onClick={() => setShowAddTender((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#4F46E5] rounded-xl hover:bg-[#4338CA] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Expertise Tender
              </button>
            </div>
          </div>

          {showAddTender && (
            <form
              onSubmit={handleAddTender}
              className="bg-white border border-indigo-200 rounded-2xl p-6 space-y-4"
            >
              <h3 className="text-sm font-bold text-[#0F172A]">
                Create New Expertise Tender in Firestore
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  value={newRef}
                  onChange={(e) => setNewRef(e.target.value)}
                  placeholder="Reference No * (e.g. WB/ERP/2027/09)"
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                />
                <input
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  placeholder="Issuing Organisation *"
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                />
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as ITTenderCategory)}
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg bg-white"
                >
                  {IT_CATEGORY_MATRIX.map((c) => (
                    <option key={c.category} value={c.category}>{c.category}</option>
                  ))}
                </select>
              </div>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Tender Title *"
                className="w-full px-3 py-2 text-xs border border-indigo-200 rounded-lg"
              />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg bg-white"
                >
                  {WB_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Est. Value (INR)"
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                />
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                />
                <input
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="Official URL"
                  className="px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Brief tender scope summary..."
                className="w-full px-3 py-2 text-xs border border-indigo-200 rounded-lg"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] rounded-lg cursor-pointer"
                >
                  Save to Firestore
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddTender(false)}
                  className="px-4 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-indigo-100 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F7FF] border-b border-indigo-100 text-[#64748B] font-semibold">
                    <th className="py-3 pl-5 pr-3">Reference / Title</th>
                    <th className="py-3 px-3">Expertise Category</th>
                    <th className="py-3 px-3">Value</th>
                    <th className="py-3 pl-3 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tenders.map((t) => {
                    const col = CATEGORY_COLORS[t.category] || CATEGORY_COLORS["Software & ERP"];
                    return (
                      <tr key={t.id} className="hover:bg-[#F5F7FF]/60">
                        <td className="py-3 pl-5 pr-3">
                          <p className="font-mono text-[#4F46E5] font-medium">{t.referenceNo}</p>
                          <p className="font-semibold text-[#0F172A] line-clamp-1">{t.title}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`font-semibold ${col.text}`}>{t.category}</span>
                        </td>
                        <td className="py-3 px-3 tabular-nums font-medium text-[#0F172A]">
                          {formatINR(t.estimatedValueINR)}
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right">
                          <button
                            onClick={() => void handleDeleteTender(t)}
                            disabled={busy}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="Delete tender"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM SETTINGS */}
      {tab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-indigo-100 rounded-2xl p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Platform Name
              </label>
              <input
                value={draftSettings.siteName}
                onChange={(e) => setDraftSettings({ ...draftSettings, siteName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Company Owner
              </label>
              <input
                value={draftSettings.companyOwner}
                onChange={(e) => setDraftSettings({ ...draftSettings, companyOwner: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Admin Contact Email
              </label>
              <input
                type="email"
                value={draftSettings.contactEmail}
                onChange={(e) => setDraftSettings({ ...draftSettings, contactEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                WhatsApp Sender Label
              </label>
              <input
                value={draftSettings.whatsappSender}
                onChange={(e) => setDraftSettings({ ...draftSettings, whatsappSender: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Min Auto-Alert Score (0–100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={draftSettings.minAlertScore}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, minAlertScore: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm tabular-nums border border-indigo-200 rounded-xl"
              />
            </div>
            <label className="flex items-center gap-2.5 pt-5 text-sm font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.expertiseOnlyStrict}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, expertiseOnlyStrict: e.target.checked })
                }
                className="w-4 h-4 accent-[#4F46E5]"
              />
              Strict Expertise-Only Mode
            </label>
          </div>

          <div className="pt-5 border-t border-indigo-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Global Scoring Weight Calibration
              </h3>
              <button
                type="button"
                onClick={() => setDraftSettings({ ...draftSettings, weights: DEFAULT_WEIGHTS })}
                className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
              >
                Reset defaults
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  ["serviceCategory", "Expertise category fit"],
                  ["technicalSkills", "Technical skills match"],
                  ["eligibility", "Eligibility match"],
                  ["location", "Location relevance"],
                  ["tenderValue", "Tender value preference"],
                  ["experience", "Experience relevance"],
                ] as Array<[keyof ScoringWeights, string]>
              ).map(([k, label]) => (
                <div key={k}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#0F172A]">{label}</span>
                    <span className="font-mono font-bold text-[#4F46E5] tabular-nums">
                      {draftSettings.weights[k]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={draftSettings.weights[k]}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        weights: { ...draftSettings.weights, [k]: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 text-sm font-semibold text-white brand-gradient rounded-xl hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {busy ? "Saving..." : "Save System Settings to Firestore"}
          </button>
        </form>
      )}

      {/* INQUIRIES INBOX */}
      {tab === "inquiries" && (
        <div className="bg-white border border-indigo-100 rounded-2xl overflow-hidden">
          {inquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#64748B]">
              No onboarding inquiries submitted yet. Submit the form on the landing page to test live Firestore storage.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F7FF] border-b border-indigo-100 text-[#64748B] font-semibold">
                    <th className="py-3 pl-5 pr-3">Company / Contact</th>
                    <th className="py-3 px-3">Plan &amp; District</th>
                    <th className="py-3 px-3">Services</th>
                    <th className="py-3 pl-3 pr-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 pl-5 pr-3">
                        <p className="font-semibold text-[#0F172A]">{inq.companyName}</p>
                        <p className="text-[#64748B]">{inq.contactName} · {inq.email}</p>
                      </td>
                      <td className="py-3 px-3 text-[#334155]">
                        {inq.selectedPlan} · {inq.district}
                      </td>
                      <td className="py-3 px-3 text-[#475569]">
                        {inq.services.join(", ") || "—"}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            void handleInquiryStatus(inq.id, e.target.value as InquiryRecord["status"])
                          }
                          className="px-2.5 py-1.5 bg-[#F5F7FF] border border-indigo-200 rounded-lg font-medium"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="onboarded">Onboarded</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADMINS & AUDIT LOGS */}
      {tab === "admins" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-indigo-100 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3">Registered Admins</h3>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5">
                <p className="font-semibold text-[#0F172A]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                <p className="text-[#4F46E5] font-medium">Bootstrapped Super Admin</p>
              </div>
              {adminsList.map((a) => (
                <div key={a.uid} className="py-2.5">
                  <p className="font-semibold text-[#0F172A]">{a.email}</p>
                  <p className="text-[#64748B] font-mono">{a.role} · {a.uid.slice(0, 12)}...</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-indigo-100 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3">Firestore Audit Logs</h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#64748B]">No admin actions logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs max-h-[340px] overflow-y-auto workspace-scroll">
                {auditLogs.map((l) => (
                  <div key={l.id} className="py-2.5">
                    <div className="flex justify-between gap-2">
                      <span className="font-mono font-semibold text-[#4F46E5]">{l.action}</span>
                      <span className="font-mono text-[#64748B]">{l.timestamp}</span>
                    </div>
                    <p className="text-[#334155] mt-0.5">{l.detail}</p>
                    <p className="text-[#64748B]">{l.actor} · {l.entity}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
