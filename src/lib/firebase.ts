import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_SYSTEM_SETTINGS,
  INITIAL_TENDERS,
} from "../data/blueprintData";
import type {
  AdminUserRecord,
  AuditLogItem,
  CompanyProfile,
  InquiryRecord,
  NotificationPrefs,
  SavedTenderMeta,
  SystemSettings,
  TenderRecord,
} from "../types/tender";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity test per Firebase integration guidelines
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("offline")
    ) {
      console.error("Firestore client is offline. Check firebase-applet-config.json.");
      return false;
    }
    return true;
  }
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function isBootstrappedAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const u = result.user;
  if (u && u.emailVerified && u.email) {
    await upsertUserProfile(u);
  }
  return u;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isBootstrappedAdmin(user)) return true;
  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function upsertUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, "users", user.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        displayName: (user.displayName || "User").slice(0, 120),
        email: (user.email || "").slice(0, 180),
        photoURL: (user.photoURL || "").slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: user.uid,
        displayName: (user.displayName || "User").slice(0, 120),
        email: (user.email || "").slice(0, 180),
        photoURL: (user.photoURL || "").slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ==================== PUBLIC READS ==================== */
export async function fetchTendersFromDb(): Promise<TenderRecord[] | null> {
  const path = "tenders";
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        sourceId: String(data.sourceId || "wbtenders"),
        sourceName: String(data.sourceName || "West Bengal e-Tender"),
        referenceNo: String(data.referenceNo || ""),
        title: String(data.title || ""),
        department: String(data.department || ""),
        organisation: String(data.organisation || ""),
        category: data.category,
        district: String(data.district || "Kolkata"),
        locationDetail: String(data.locationDetail || ""),
        publishedAt: String(data.publishedAt || ""),
        preBidDate: data.preBidDate ?? null,
        submissionDeadline: String(data.submissionDeadline || ""),
        openingDate: data.openingDate ?? null,
        estimatedValueINR:
          typeof data.estimatedValueINR === "number" ? data.estimatedValueINR : null,
        emdINR: typeof data.emdINR === "number" ? data.emdINR : null,
        tenderFeeINR: typeof data.tenderFeeINR === "number" ? data.tenderFeeINR : null,
        officialUrl: String(data.officialUrl || "https://wbtenders.gov.in/"),
        officialStatus: data.officialStatus || "Open",
        summary: String(data.summary || ""),
        expertiseFitReason: String(data.expertiseFitReason || ""),
        scopeOfWork: Array.isArray(data.scopeOfWork) ? data.scopeOfWork : [],
        requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills : [],
        requiredCertifications: Array.isArray(data.requiredCertifications)
          ? data.requiredCertifications
          : [],
        minExperienceYears:
          typeof data.minExperienceYears === "number" ? data.minExperienceYears : null,
        minTurnoverINR:
          typeof data.minTurnoverINR === "number" ? data.minTurnoverINR : null,
        gstRequired: typeof data.gstRequired === "boolean" ? data.gstRequired : null,
        requiredDocuments: Array.isArray(data.requiredDocuments)
          ? data.requiredDocuments
          : [],
        riskFlags: Array.isArray(data.riskFlags) ? data.riskFlags : [],
        documents: [],
        events: [],
        evidence: [],
        lastVerifiedAt:
          data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
        createdBy: data.createdBy,
      } as TenderRecord;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSystemSettingsFromDb(): Promise<SystemSettings | null> {
  const path = "systemSettings/global";
  try {
    const snap = await getDoc(doc(db, "systemSettings", "global"));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      siteName: String(d.siteName || DEFAULT_SYSTEM_SETTINGS.siteName),
      tagline: String(d.tagline || DEFAULT_SYSTEM_SETTINGS.tagline),
      companyOwner: String(d.companyOwner || DEFAULT_SYSTEM_SETTINGS.companyOwner),
      contactEmail: String(d.contactEmail || DEFAULT_SYSTEM_SETTINGS.contactEmail),
      whatsappSender: String(d.whatsappSender || DEFAULT_SYSTEM_SETTINGS.whatsappSender),
      minAlertScore: Number(d.minAlertScore ?? 70),
      expertiseOnlyStrict: Boolean(d.expertiseOnlyStrict ?? true),
      weights: d.weights || DEFAULT_SYSTEM_SETTINGS.weights,
      updatedBy: d.updatedBy,
      updatedAt: d.updatedAt?.toDate?.()?.toISOString?.(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/* ==================== USER-SCOPED WRITES ==================== */
export async function loadCompanyProfileFromDb(
  uid: string
): Promise<CompanyProfile | null> {
  const path = `companyProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, "companyProfiles", uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      companyName: String(d.companyName || ""),
      contactName: String(d.contactName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      gstin: String(d.gstin || ""),
      udyam: String(d.udyam || ""),
      website: String(d.website || ""),
      district: String(d.district || "Kolkata"),
      coverageDistricts: Array.isArray(d.coverageDistricts) ? d.coverageDistricts : [],
      services: Array.isArray(d.services) ? d.services : [],
      skills: Array.isArray(d.skills) ? d.skills : [],
      certifications: Array.isArray(d.certifications) ? d.certifications : [],
      experienceYears: Number(d.experienceYears ?? 0),
      turnoverBand: String(d.turnoverBand || ""),
      turnoverValueINR:
        typeof d.turnoverValueINR === "number" ? d.turnoverValueINR : null,
      preferredMinValueINR: Number(d.preferredMinValueINR ?? 0),
      preferredMaxValueINR: Number(d.preferredMaxValueINR ?? 8500000),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCompanyProfileToDb(
  uid: string,
  profile: CompanyProfile
): Promise<void> {
  const path = `companyProfiles/${uid}`;
  try {
    await setDoc(doc(db, "companyProfiles", uid), {
      ownerId: uid,
      companyName: profile.companyName.slice(0, 160),
      contactName: profile.contactName.slice(0, 120),
      email: profile.email.slice(0, 180),
      phone: profile.phone.slice(0, 40),
      gstin: profile.gstin.slice(0, 30),
      udyam: profile.udyam.slice(0, 40),
      website: profile.website.slice(0, 240),
      district: profile.district.slice(0, 80),
      coverageDistricts: profile.coverageDistricts.slice(0, 20),
      services: profile.services.slice(0, 10),
      skills: profile.skills.slice(0, 40),
      certifications: profile.certifications.slice(0, 20),
      experienceYears: Number(profile.experienceYears) || 0,
      turnoverBand: profile.turnoverBand.slice(0, 60),
      turnoverValueINR:
        profile.turnoverValueINR === null ? null : Number(profile.turnoverValueINR),
      preferredMinValueINR: Number(profile.preferredMinValueINR) || 0,
      preferredMaxValueINR: Number(profile.preferredMaxValueINR) || 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadSavedTendersFromDb(
  uid: string
): Promise<Record<string, SavedTenderMeta>> {
  const path = "savedTenders";
  try {
    const q = query(
      collection(db, path),
      where("ownerId", "==", uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const map: Record<string, SavedTenderMeta> = {};
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      map[String(d.tenderId)] = {
        tenderId: String(d.tenderId),
        customerStatus: d.customerStatus,
        owner: String(d.owner || ""),
        notes: String(d.notes || ""),
        checklistDone: Array.isArray(d.checklistDone) ? d.checklistDone : [],
        updatedAt: d.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertSavedTenderToDb(
  uid: string,
  meta: SavedTenderMeta
): Promise<void> {
  const docId = sanitizeId(`${uid}_${meta.tenderId}`);
  const path = `savedTenders/${docId}`;
  try {
    await setDoc(doc(db, "savedTenders", docId), {
      ownerId: uid,
      tenderId: sanitizeId(meta.tenderId),
      customerStatus: meta.customerStatus,
      owner: (meta.owner || "").slice(0, 120),
      notes: (meta.notes || "").slice(0, 3000),
      checklistDone: (meta.checklistDone || []).slice(0, 30),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedTenderFromDb(
  uid: string,
  tenderId: string
): Promise<void> {
  const docId = sanitizeId(`${uid}_${tenderId}`);
  const path = `savedTenders/${docId}`;
  try {
    await deleteDoc(doc(db, "savedTenders", docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadNotificationPrefsFromDb(
  uid: string
): Promise<NotificationPrefs | null> {
  const path = `notificationPrefs/${uid}`;
  try {
    const snap = await getDoc(doc(db, "notificationPrefs", uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      whatsappOptIn: Boolean(d.whatsappOptIn),
      whatsappNumber: String(d.whatsappNumber || ""),
      emailEnabled: Boolean(d.emailEnabled),
      digestFrequency: d.digestFrequency || "Immediate",
      quietHoursStart: String(d.quietHoursStart || "21:30"),
      quietHoursEnd: String(d.quietHoursEnd || "08:00"),
      triggers: d.triggers,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveNotificationPrefsToDb(
  uid: string,
  prefs: NotificationPrefs
): Promise<void> {
  const path = `notificationPrefs/${uid}`;
  try {
    await setDoc(doc(db, "notificationPrefs", uid), {
      ownerId: uid,
      whatsappOptIn: Boolean(prefs.whatsappOptIn),
      whatsappNumber: prefs.whatsappNumber.slice(0, 40),
      emailEnabled: Boolean(prefs.emailEnabled),
      digestFrequency: prefs.digestFrequency,
      quietHoursStart: prefs.quietHoursStart.slice(0, 10),
      quietHoursEnd: prefs.quietHoursEnd.slice(0, 10),
      triggers: prefs.triggers,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ==================== PUBLIC INQUIRY SUBMISSION ==================== */
export async function submitInquiryToDb(payload: {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  district: string;
  selectedPlan: string;
  services: string[];
  message: string;
}): Promise<string> {
  const id = sanitizeId(`INQ-${Date.now().toString(36).toUpperCase()}`);
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, "inquiries", id), {
      companyName: payload.companyName.slice(0, 160),
      contactName: payload.contactName.slice(0, 120),
      email: payload.email.slice(0, 180),
      phone: payload.phone.slice(0, 40),
      district: payload.district.slice(0, 80),
      selectedPlan: payload.selectedPlan.slice(0, 40),
      services: payload.services.slice(0, 10),
      message: payload.message.slice(0, 1500),
      status: "new",
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* ==================== SYSTEM ADMIN OPERATIONS ==================== */
function tenderToFirestorePayload(t: TenderRecord, actorUid: string) {
  return {
    id: sanitizeId(t.id),
    sourceId: (t.sourceId || "wbtenders").slice(0, 64),
    sourceName: (t.sourceName || "West Bengal e-Tender").slice(0, 140),
    referenceNo: t.referenceNo.slice(0, 120),
    title: t.title.slice(0, 320),
    department: (t.department || "").slice(0, 160),
    organisation: t.organisation.slice(0, 200),
    category: t.category.slice(0, 80),
    district: t.district.slice(0, 80),
    locationDetail: (t.locationDetail || "").slice(0, 200),
    publishedAt: (t.publishedAt || "").slice(0, 40),
    preBidDate: t.preBidDate ? String(t.preBidDate).slice(0, 60) : null,
    submissionDeadline: t.submissionDeadline.slice(0, 60),
    openingDate: t.openingDate ? String(t.openingDate).slice(0, 60) : null,
    estimatedValueINR:
      t.estimatedValueINR === null ? null : Number(t.estimatedValueINR),
    emdINR: t.emdINR === null ? null : Number(t.emdINR),
    tenderFeeINR: t.tenderFeeINR === null ? null : Number(t.tenderFeeINR),
    officialUrl: (t.officialUrl || "https://wbtenders.gov.in/").slice(0, 500),
    officialStatus: t.officialStatus,
    summary: (t.summary || "").slice(0, 2000),
    expertiseFitReason: (t.expertiseFitReason || "").slice(0, 400),
    scopeOfWork: (t.scopeOfWork || []).slice(0, 20),
    requiredSkills: (t.requiredSkills || []).slice(0, 25),
    requiredCertifications: (t.requiredCertifications || []).slice(0, 15),
    minExperienceYears:
      t.minExperienceYears === null ? null : Number(t.minExperienceYears),
    minTurnoverINR: t.minTurnoverINR === null ? null : Number(t.minTurnoverINR),
    gstRequired: t.gstRequired === null ? null : Boolean(t.gstRequired),
    requiredDocuments: (t.requiredDocuments || []).slice(0, 25),
    riskFlags: (t.riskFlags || []).slice(0, 15),
    createdBy: sanitizeId(t.createdBy || actorUid),
    updatedAt: serverTimestamp(),
  };
}

export async function seedExpertiseDatabase(adminUser: User): Promise<void> {
  const batch = writeBatch(db);
  for (const t of INITIAL_TENDERS) {
    batch.set(
      doc(db, "tenders", sanitizeId(t.id)),
      tenderToFirestorePayload(t, adminUser.uid)
    );
  }
  batch.set(doc(db, "systemSettings", "global"), {
    siteName: DEFAULT_SYSTEM_SETTINGS.siteName,
    tagline: DEFAULT_SYSTEM_SETTINGS.tagline,
    companyOwner: DEFAULT_SYSTEM_SETTINGS.companyOwner,
    contactEmail: DEFAULT_SYSTEM_SETTINGS.contactEmail,
    whatsappSender: DEFAULT_SYSTEM_SETTINGS.whatsappSender,
    minAlertScore: DEFAULT_SYSTEM_SETTINGS.minAlertScore,
    expertiseOnlyStrict: DEFAULT_SYSTEM_SETTINGS.expertiseOnlyStrict,
    weights: DEFAULT_SYSTEM_SETTINGS.weights,
    updatedBy: adminUser.uid,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, "admins", adminUser.uid), {
    uid: adminUser.uid,
    email: (adminUser.email || BOOTSTRAPPED_ADMIN_EMAIL).slice(0, 180),
    displayName: (adminUser.displayName || "System Admin").slice(0, 120),
    role: "super_admin",
    createdAt: serverTimestamp(),
  });
  const logId = sanitizeId(`log-${Date.now()}`);
  batch.set(doc(db, "auditLogs", logId), {
    actorUid: adminUser.uid,
    actorEmail: (adminUser.email || "").slice(0, 180),
    action: "DB_SEEDED",
    entity: "tenders + systemSettings",
    detail: `Seeded ${INITIAL_TENDERS.length} Deinrim expertise tenders & default system settings.`,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "batch_seed");
  }
}

export async function saveTenderToDb(
  adminUser: User,
  tender: TenderRecord
): Promise<void> {
  const docId = sanitizeId(tender.id);
  const path = `tenders/${docId}`;
  try {
    await setDoc(
      doc(db, "tenders", docId),
      tenderToFirestorePayload({ ...tender, id: docId }, adminUser.uid)
    );
    await appendAuditLog(
      adminUser,
      "TENDER_SAVED",
      tender.referenceNo,
      `Saved expertise tender (${tender.category}): ${tender.title.slice(0, 120)}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTenderFromDb(
  adminUser: User,
  tenderId: string,
  refNo: string
): Promise<void> {
  const docId = sanitizeId(tenderId);
  const path = `tenders/${docId}`;
  try {
    await deleteDoc(doc(db, "tenders", docId));
    await appendAuditLog(
      adminUser,
      "TENDER_DELETED",
      refNo,
      `Removed tender ${docId} from live Firestore catalog.`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSystemSettingsToDb(
  adminUser: User,
  settings: SystemSettings
): Promise<void> {
  const path = "systemSettings/global";
  try {
    await setDoc(doc(db, "systemSettings", "global"), {
      siteName: settings.siteName.slice(0, 80),
      tagline: settings.tagline.slice(0, 160),
      companyOwner: settings.companyOwner.slice(0, 120),
      contactEmail: settings.contactEmail.slice(0, 180),
      whatsappSender: settings.whatsappSender.slice(0, 80),
      minAlertScore: Math.min(100, Math.max(0, Number(settings.minAlertScore) || 0)),
      expertiseOnlyStrict: Boolean(settings.expertiseOnlyStrict),
      weights: settings.weights,
      updatedBy: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
    await appendAuditLog(
      adminUser,
      "SETTINGS_UPDATED",
      "systemSettings/global",
      `Updated branding, alert threshold (${settings.minAlertScore}), and scoring weights.`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchInquiriesFromDb(): Promise<InquiryRecord[]> {
  const path = "inquiries";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        companyName: String(data.companyName || ""),
        contactName: String(data.contactName || ""),
        email: String(data.email || ""),
        phone: String(data.phone || ""),
        district: String(data.district || ""),
        selectedPlan: String(data.selectedPlan || ""),
        services: Array.isArray(data.services) ? data.services : [],
        message: String(data.message || ""),
        status: data.status || "new",
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || "",
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatusInDb(
  adminUser: User,
  inquiryId: string,
  status: InquiryRecord["status"]
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, "inquiries", inquiryId), { status });
    await appendAuditLog(
      adminUser,
      "INQUIRY_STATUS",
      inquiryId,
      `Marked inquiry status as ${status}.`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAuditLogsFromDb(): Promise<AuditLogItem[]> {
  const path = "auditLogs";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        timestamp:
          data.createdAt?.toDate?.()?.toISOString?.()?.replace("T", " ")?.slice(0, 19) ||
          "",
        actor: String(data.actorEmail || data.actorUid || "admin"),
        action: String(data.action || ""),
        entity: String(data.entity || ""),
        detail: String(data.detail || ""),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function appendAuditLog(
  adminUser: User,
  action: string,
  entity: string,
  detail: string
): Promise<void> {
  const logId = sanitizeId(`log-${Date.now().toString(36)}`);
  const path = `auditLogs/${logId}`;
  try {
    await setDoc(doc(db, "auditLogs", logId), {
      actorUid: adminUser.uid,
      actorEmail: (adminUser.email || "").slice(0, 180),
      action: action.slice(0, 80),
      entity: entity.slice(0, 160),
      detail: detail.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminsFromDb(): Promise<AdminUserRecord[]> {
  const path = "admins";
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        email: String(data.email || ""),
        displayName: String(data.displayName || ""),
        role: data.role || "admin",
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || "",
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
