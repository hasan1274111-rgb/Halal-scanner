# Halal Scanner — Firestore Security Specification

## 1. Access Control Invariants
- **Global Default Deny**: Any path not explicitly matched is denied for all reads and writes (`match /{document=**} { allow read, write: if false; }`).
- **Verified Identity**: All authenticated reads and writes require `request.auth != null && request.auth.token.email_verified == true`.
- **Strict Tenant / Owner Isolation (PII Protection)**: Every document lives under `/users/{userId}` or its subcollections (`favorites`, `lists`, `scanHistory`, `savedDuas`, `reports`, `suggestions`). Only the authenticated owner (`request.auth.uid == userId`) can `get`, `list`, `create`, `update`, or `delete` documents under their own `/users/{userId}` subtree. No cross-user read or list is permitted anywhere.
- **Query Bounding**: All `list` operations require `request.query.limit != null && request.query.limit <= 100` to prevent unbounded collection scans.
- **No Unauthenticated Writes or Reads**: Unauthenticated users operate strictly via browser `localStorage` and cannot read or mutate Firestore.

## 2. Schema & Integrity Invariants
- **Strict Field Whitelisting**: Every entity validates `hasOnly([...])` and `hasAll([...])` on both `create` and `update`.
- **Immutable Ownership & Timestamps**: `ownerId` must equal `userId` and `request.auth.uid` on create and remain immutable on update. Server timestamps (`createdAt`, `updatedAt`, `scannedAt`, `savedAt`) must match `request.time` on creation/update; `createdAt` is immutable on update.
- **Bounded Strings & Lists**: All strings have explicit min/max length caps; `HalalList.productIds` is a list of at most 50 entries; `hijriAdjustment` is an integer bounded in `[-2, 2]`.
- **Safe Document IDs**: All document path IDs (`userId`, `productId`, `listId`, `scanId`, `duaId`, `reportId`, `suggestionId`) are validated against `^[a-zA-Z0-9_-]{1,128}$`.
- **Locked Status Transitions**: Users creating reports (`status == 'Pending Review'`) or suggestions (`status == 'Submitted'`) cannot forge admin-reviewed states or mutate them after creation.

## 3. Dirty Dozen Attack Scenarios Checked
1. Unauthenticated read/write to `/users/alice` or `/users/alice/lists/l1` → **DENY**.
2. Unverified email token (`email_verified == false`) attempting read/write → **DENY**.
3. Horizontal privilege escalation: User Bob reading or writing `/users/alice/favorites/p1` → **DENY**.
4. Mass assignment: injecting extra field `isAdmin: true` into `/users/alice` or `/users/alice/lists/l1` → **DENY** (`hasOnly`).
5. Ownership spoofing: creating `/users/alice/lists/l1` with `ownerId: 'bob'` → **DENY**.
6. Ownership transfer on update: updating `/users/alice/lists/l1` to change `ownerId` → **DENY**.
7. Timestamp forgery: setting `createdAt` to a past timestamp instead of `request.time` → **DENY**.
8. `createdAt` tampering on update of `/users/alice` or `/users/alice/lists/l1` → **DENY**.
9. Oversized payload DoS: `name` > 80 chars, `ingredientsText` > 1500 chars, or `productIds.size() > 50` → **DENY**.
10. Status forgery: submitting a report with `status: 'Reviewed'` or suggestion with `status: 'Under Review'` → **DENY**.
11. Unbounded list query without `limit <= 100` → **DENY**.
12. Unknown collection access (`/admin/config`, `/public/dump`) → **DENY**.
