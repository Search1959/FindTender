# Tender Finder Security Specification

## Data Invariants
1. All PII (`users`, `companyProfiles`, `notificationPrefs`, `inquiries`) is isolated to its document owner (`request.auth.uid`) or verified System Admin (`apex7tech@gmail.com` with `email_verified == true` or `/admins/{uid}` existence).
2. Curated tenders (`/tenders/{tenderId}`) and global platform settings (`/systemSettings/{settingId}`) may be read by clients, but ONLY verified System Admins may create, update, or delete them.
3. Users can NEVER assign themselves admin privileges in `/admins/{uid}` or modify RBAC fields.
4. Saved tender pipeline items (`/savedTenders/{savedId}`) strictly enforce `ownerId == request.auth.uid` on read, list, create, update, and delete.
5. Audit logs (`/auditLogs/{logId}`) are immutable after creation (no update/delete) and restricted to verified System Admins.
6. Every document write validates required/allowed keys, string sizes, bounded array lengths, valid document IDs (`^[a-zA-Z0-9_\-]+$`), and server timestamps (`request.time`).
7. Public onboarding inquiry submission (`/inquiries/{inquiryId}`) allows create only with strict key/size validation and `status == 'new'`; reading or modifying inquiries is strictly admin-only.

## Dirty Dozen Adversarial Payloads (all MUST return PERMISSION_DENIED)
1. Unauthenticated write to `/tenders/fake-1`
2. Non-admin verified user creating `/admins/{theirUid}` to self-escalate
3. Spoofed admin email claim with `email_verified: false` reading `/inquiries`
4. User A reading User B's `/users/{userB}` email PII
5. User A listing `/savedTenders` without scoping to `ownerId == auth.uid`
6. Shadow field injection (`isAdmin: true` or `extraGhost: 123`) on `/users/{uid}` create
7. Client-forged `createdAt` timestamp not equal to `request.time`
8. Poisoned 500-char document ID with invalid characters on `/tenders/bad$id!`
9. Unbounded `skills` array (> 40 items) on `/companyProfiles/{uid}`
10. Non-admin updating `/systemSettings/global` scoring weights
11. Inquiry creation with `status: 'onboarded'` instead of `'new'`
12. Deleting or updating an existing `/auditLogs/{logId}` entry
