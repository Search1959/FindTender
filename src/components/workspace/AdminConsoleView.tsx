import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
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
  onTendersChange: (next: TenderRecord[]) => void;
  onRefreshTenders: () => Promise<void>;
  onResetLocalWeights: (w: ScoringWeights) => void;
}

export function AdminConsoleView({
  tenders,
  systemSettings,
  onSystemSettingsChange,
  onTendersChange,
  onRefreshTenders,
  onResetLocalWeights,
}: AdminConsoleViewProps) {
  const {
    user,
    authReady,
    isGoogleAdmin,
    isCustomAdmin,
    isAdmin,
    adminToken,
    adminId,
    adminAuthSource,
    adminStatus,
    adminStatusLoading,
    dbConnected,
    authError,
    customAuthError,
    signIn,
    signOut,
    setupCustomAdmin,
    loginCustomAdmin,
    logoutCustomAdmin,
    updateCustomAdminCredentials,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>("database");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 2-input ID & Password login / first-run setup fields
  const [inputAdminId, setInputAdminId] = useState("");
  const [inputPassword, setInputPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);

  // Change credentials fields inside Admin console
  const [curPass, setCurPass] = useState("");
  const [nextAdminId, setNextAdminId] = useState("");
  const [nextPass, setNextPass] = useState("");
  const [credNotice, setCredNotice] = useState<string | null>(null);
  const [credError, setCredError] = useState<string | null>(null);

  // Settings draft
  const [draftSettings, setDraftSettings] = useState<SystemSettings>(systemSettings);

  // Admin data (merged from server API and/or Firestore)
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

  useEffect(() => {
    if (adminId) {
      setNextAdminId(adminId);
    }
  }, [adminId]);

  const loadAdminRecords = useCallback(async () => {
    if (!isAdmin) return;
    const nextInquiries: InquiryRecord[] = [];
    const nextLogs: AuditLogItem[] = [];
    const nextAdmins: AdminUserRecord[] = [];

    try {
      // Load Firestore records if signed in as verified Google Admin
      if (isGoogleAdmin) {
        const [inq, logs, adm] = await Promise.all([
          fetchInquiriesFromDb(),
          fetchAuditLogsFromDb(),
          fetchAdminsFromDb(),
        ]);
        nextInquiries.push(...inq);
        nextLogs.push(...logs);
        nextAdmins.push(...adm);
      }

      // Load Server API records if signed in via Admin ID & Password
      if (isCustomAdmin && adminToken) {
        const headers = { Authorization: `Bearer ${adminToken}` };
        const [inqRes, logsRes] = await Promise.all([
          fetch("/api/admin/inquiries", { headers }),
          fetch("/api/admin/audit-logs", { headers }),
        ]);
        if (inqRes.ok) {
          const data = await inqRes.json();
          const serverInq: InquiryRecord[] = Array.isArray(data.inquiries)
            ? data.inquiries.map((item: InquiryRecord) => ({
                ...item,
                status: item.status || "new",
              }))
            : [];
          for (const si of serverInq) {
            if (!nextInquiries.some((x) => x.id === si.id)) {
              nextInquiries.push(si);
            }
          }
        }
        if (logsRes.ok) {
          const data = await logsRes.json();
          if (Array.isArray(data.logs)) {
            nextLogs.push(...(data.logs as AuditLogItem[]));
          }
        }
      }

      setInquiries(nextInquiries);
      setAuditLogs(
        nextLogs.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""))
      );
      setAdminsList(nextAdmins);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load admin records.");
    }
  }, [isAdmin, isGoogleAdmin, isCustomAdmin, adminToken]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminRecords();
    }
  }, [authReady, isAdmin, loadAdminRecords]);

  const handleIdPassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setErrorMsg(null);
    const isSetup = adminStatus?.configured === false;
    const ok = isSetup
      ? await setupCustomAdmin(inputAdminId, inputPassword)
      : await loginCustomAdmin(inputAdminId, inputPassword);
    setLoginBusy(false);
    if (ok) {
      setInputPassword("");
      setNotice(
        isSetup
          ? "Your System Admin ID and password are saved on the server. You are now signed in."
          : "Signed in to System Admin Console."
      );
    }
  };

  const handleSignOutAll = async () => {
    if (isCustomAdmin) {
      await logoutCustomAdmin();
    }
    if (user) {
      await signOut();
    }
    setNotice(null);
    setErrorMsg(null);
  };

  const handleSeed = async () => {
    if (!user || !isGoogleAdmin) return;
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
    if (!isAdmin) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      if (isGoogleAdmin && user) {
        await saveSystemSettingsToDb(user, draftSettings);
      }
      if (isCustomAdmin && adminToken) {
        const res = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(draftSettings),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error || "Could not save settings to server.");
        }
      }
      onSystemSettingsChange(draftSettings);
      onResetLocalWeights(draftSettings.weights);
      await loadAdminRecords();
      setNotice(
        isGoogleAdmin
          ? "System settings and scoring weights saved to Firestore and active session."
          : "System settings and scoring weights saved via Admin API. Sign in with Google anytime to mirror to Firestore."
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddTender = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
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
        createdBy: user?.uid || adminId || "system_admin",
      };

      if (isGoogleAdmin && user) {
        await saveTenderToDb(user, record);
        await onRefreshTenders();
      } else {
        onTendersChange([record, ...tenders]);
      }

      if (isCustomAdmin && adminToken) {
        const res = await fetch("/api/admin/tenders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(record),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error || "Failed to save tender to server.");
        }
      }

      await loadAdminRecords();
      setShowAddTender(false);
      setNewRef("");
      setNewTitle("");
      setNewOrg("");
      setNewSummary("");
      setNotice(
        isGoogleAdmin
          ? "New expertise tender saved to Firestore."
          : "New expertise tender added via Admin API."
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save tender.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTender = async (t: TenderRecord) => {
    if (!isAdmin) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      if (isGoogleAdmin && user) {
        await deleteTenderFromDb(user, t.id, t.referenceNo);
        await onRefreshTenders();
      } else {
        onTendersChange(tenders.filter((x) => x.id !== t.id));
      }
      if (isCustomAdmin && adminToken) {
        await fetch(`/api/admin/tenders/${encodeURIComponent(t.id)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      }
      await loadAdminRecords();
      setNotice(`Deleted ${t.referenceNo}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete tender.");
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryRecord["status"]) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      if (isGoogleAdmin && user) {
        await updateInquiryStatusInDb(user, id, status);
      }
      if (isCustomAdmin && adminToken) {
        await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status }),
        });
      }
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      await loadAdminRecords();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update inquiry.");
    } finally {
      setBusy(false);
    }
  };

  const handleRotateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredNotice(null);
    setCredError(null);
    const res = await updateCustomAdminCredentials(curPass, nextAdminId, nextPass);
    if (res.ok) {
      setCurPass("");
      setNextPass("");
      setCredNotice("System Admin ID and password updated securely.");
      await loadAdminRecords();
    } else {
      setCredError(res.error || "Could not update credentials.");
    }
  };

  if (!authReady || adminStatusLoading) {
    return (
      <div className="bg-white border border-indigo-100 rounded-2xl p-12 text-center">
        <p className="text-sm text-[#475569]">Checking authentication session...</p>
      </div>
    );
  }

  /* ===== LOGIN / FIRST-RUN SETUP GATE (2 INPUT BOXES: ID & PASSWORD) ===== */
  if (!isAdmin) {
    const isSetupMode = adminStatus?.configured === false;
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="dark-mesh text-white rounded-3xl p-8 sm:p-9 shadow-xl shadow-indigo-950/25">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-5">
            {isSetupMode ? (
              <KeyRound className="w-7 h-7 text-emerald-300" />
            ) : (
              <Lock className="w-7 h-7 text-sky-300" />
            )}
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-center">
            {isSetupMode ? "Set Up System Admin" : "System Admin Login"}
          </h2>
          <p className="mt-2.5 text-sm text-white/80 leading-relaxed text-center">
            {isSetupMode
              ? "Choose your own Admin ID and password to lock and unlock the admin console."
              : "Enter your Admin ID and password to manage tenders, settings, and inquiries."}
          </p>

          <form onSubmit={handleIdPassSubmit} className="mt-6 space-y-4 text-left">
            <div>
              <label
                htmlFor="admin-id-input"
                className="block text-xs font-semibold text-sky-200 mb-1.5"
              >
                Admin ID
              </label>
              <input
                id="admin-id-input"
                type="text"
                required
                minLength={3}
                maxLength={64}
                autoComplete="username"
                value={inputAdminId}
                onChange={(e) => setInputAdminId(e.target.value)}
                placeholder={isSetupMode ? "Choose your Admin ID (e.g. deinrim_admin)" : "Enter Admin ID"}
                className="w-full px-4 py-3 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/45 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-400/30"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-semibold text-sky-200 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={isSetupMode ? 6 : 1}
                  maxLength={128}
                  autoComplete={isSetupMode ? "new-password" : "current-password"}
                  value={inputPassword}
                  onChange={(e) => setInputPassword(e.target.value)}
                  placeholder={isSetupMode ? "Create password (min 6 characters)" : "Enter Password"}
                  className="w-full pl-4 pr-11 py-3 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/45 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-400/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/65 hover:text-white cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full mt-2 py-3 px-4 text-sm font-bold text-[#1E1B4B] bg-white rounded-xl hover:bg-indigo-50 transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
            >
              {loginBusy
                ? isSetupMode
                  ? "Saving credentials..."
                  : "Signing in..."
                : isSetupMode
                  ? "Save ID & Password & Enter Console"
                  : "Sign In to Admin Console"}
            </button>
          </form>

          {customAuthError && (
            <p className="mt-3 text-xs text-rose-300 text-center" role="alert">
              {customAuthError}
            </p>
          )}

          {isSetupMode && (
            <p className="mt-4 text-[11px] text-white/65 text-center leading-relaxed">
              Tip: You can also set permanent <code>ADMIN_ID</code> and{" "}
              <code>ADMIN_PASSWORD</code> values in <strong>Settings &gt; Secrets</strong>.
            </p>
          )}

          <div className="mt-6 pt-5 border-t border-white/15">
            {user && !isGoogleAdmin ? (
              <div className="text-center space-y-2">
                <p className="text-xs text-amber-200">
                  Signed in with Google as <strong>{user.email}</strong> (non-admin account).
                </p>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-xs font-semibold text-white/80 hover:text-white underline cursor-pointer"
                >
                  Sign out of Google account
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signIn()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl transition-colors cursor-pointer"
              >
                <img src="/favicon.svg" alt="" className="w-4 h-4" />
                Or sign in with Google ({BOOTSTRAPPED_ADMIN_EMAIL})
              </button>
            )}
            {authError && (
              <p className="mt-2 text-xs text-rose-300 text-center" role="alert">
                {authError}
              </p>
            )}
          </div>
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
            System Admin Authenticated ·{" "}
            {isGoogleAdmin
              ? `Firestore ${dbConnected ? "Connected" : "Offline"}`
              : "ID & Password Session"}
            {adminAuthSource === "env" ? " · Secrets Locked" : ""}
          </p>
          <h2 className="text-xl font-extrabold mt-0.5">
            {isCustomAdmin && adminId ? adminId : user?.displayName || "System Admin"}
            {user?.email ? ` (${user.email})` : ""}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isGoogleAdmin ? (
            <button
              onClick={() => void handleSeed()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl disabled:opacity-60 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Seed Expertise DB
            </button>
          ) : (
            <button
              onClick={() => void signIn()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-600 text-white rounded-xl cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Connect Google for Firestore Sync
            </button>
          )}
          <button
            onClick={() => void handleSignOutAll()}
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
          { id: "admins", label: "Security & Audit Logs", icon: Users },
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
                Create New Expertise Tender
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
                  Save Tender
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
            {busy ? "Saving..." : isGoogleAdmin ? "Save Settings to Firestore" : "Save System Settings"}
          </button>
        </form>
      )}

      {/* INQUIRIES INBOX */}
      {tab === "inquiries" && (
        <div className="bg-white border border-indigo-100 rounded-2xl overflow-hidden">
          {inquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#64748B]">
              No onboarding inquiries submitted yet. Submit the form on the landing page to test live inbox delivery.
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

      {/* SECURITY / CREDENTIALS / ADMINS & AUDIT LOGS */}
      {tab === "admins" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            {isCustomAdmin && (
              <div className="bg-white border border-indigo-100 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                  Admin ID &amp; Password
                </h3>
                {adminAuthSource === "env" ? (
                  <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                    Your System Admin ID and password are managed via{" "}
                    <strong>Settings &gt; Secrets</strong> (<code>ADMIN_ID</code> and{" "}
                    <code>ADMIN_PASSWORD</code>). Update them there to rotate credentials.
                  </p>
                ) : (
                  <form onSubmit={handleRotateCredentials} className="mt-3 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={curPass}
                        onChange={(e) => setCurPass(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        New Admin ID
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={64}
                        value={nextAdminId}
                        onChange={(e) => setNextAdminId(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        maxLength={128}
                        value={nextPass}
                        onChange={(e) => setNextPass(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-indigo-200 rounded-lg"
                      />
                    </div>
                    {credNotice && <p className="text-xs text-emerald-700 font-medium">{credNotice}</p>}
                    {credError && <p className="text-xs text-rose-700 font-medium">{credError}</p>}
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-lg cursor-pointer"
                    >
                      Update ID &amp; Password
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="bg-white border border-indigo-100 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3">Registered Admins</h3>
              <div className="divide-y divide-slate-100 text-xs">
                {isCustomAdmin && adminId && (
                  <div className="py-2.5">
                    <p className="font-semibold text-[#0F172A]">{adminId}</p>
                    <p className="text-emerald-700 font-medium">
                      Active ID/Password Admin ({adminAuthSource})
                    </p>
                  </div>
                )}
                <div className="py-2.5">
                  <p className="font-semibold text-[#0F172A]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                  <p className="text-[#4F46E5] font-medium">Bootstrapped Firestore Super Admin</p>
                </div>
                {adminsList.map((a) => (
                  <div key={a.uid} className="py-2.5">
                    <p className="font-semibold text-[#0F172A]">{a.email}</p>
                    <p className="text-[#64748B] font-mono">{a.role} · {a.uid.slice(0, 12)}...</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-indigo-100 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3">System &amp; Firestore Audit Logs</h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#64748B]">No admin actions logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs max-h-[380px] overflow-y-auto workspace-scroll">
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
