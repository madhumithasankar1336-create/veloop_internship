# Security Specification — VELOOP Rewards Firestore Rules

## 1. Data Invariants
1. **Identity Isolation**: Every document under `/users/{userId}` and its subcollections (`private`, `activities`) belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId` and `data.uid == request.auth.uid`.
2. **PII Isolation**: User email addresses and referral metadata reside exclusively in `/users/{userId}/private/info` and are never readable or listable by any other user.
3. **Immutable Ownership & Creation Time**: `uid` and `createdAt` can never be modified after document creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Schema & Bounds**: Unknown ("ghost") fields are rejected via `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update; all strings, numbers, and arrays are strictly bounded.
5. **Relational Integrity (Master Gate)**: Subcollection documents (`private`, `activities`) require the parent `/users/{userId}` document to exist and belong to `request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/user_1` with `auth == null`.
2. **Cross-User Read (PII Leak)**: `GET /users/user_1/private/info` signed in as `user_2`.
3. **Collection Scrape (`list` on users)**: `LIST /users` signed in as `user_1`.
4. **Identity Spoofing on Create**: `CREATE /users/user_1` with `{ uid: "user_2", ... }` signed in as `user_1`.
5. **Unverified Email Write**: `CREATE /users/user_1` with `email_verified: false`.
6. **Ghost / Shadow Field Injection**: `CREATE /users/user_1` including `{ isAdmin: true }` or `{ role: "admin" }`.
7. **ID Poisoning (1.5KB Document ID)**: `CREATE /users/user_1/activities/<1500 chars>` with oversized ID or non-alphanumeric chars.
8. **Client Timestamp Spoofing**: `CREATE /users/user_1` with client-supplied `createdAt` != `request.time`.
9. **Immutable Field Mutation**: `UPDATE /users/user_1` changing `uid` or `createdAt`.
10. **Value Poisoning (Out-of-bounds / Wrong Type)**: `UPDATE /users/user_1` setting `currentXP: -500` or `displayName: <200 chars>`.
11. **Orphan Subcollection Write**: `CREATE /users/user_1/activities/act_1` when parent `/users/user_1` does not exist.
12. **Activity Query Without UID Match**: `LIST /users/user_1/activities` signed in as `user_2`.
