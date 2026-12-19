# Califnco Pure — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`orders`, `dealerApplications`, `serviceTickets`, `notifications`, `automationPosts`, `users`) binds `userId` / `createdBy` / `uid` strictly to `request.auth.uid`.
2. **Email Verification Gate**: All mutating operations require `request.auth.token.email_verified == true`.
3. **Role Protection**: Users cannot self-assign `role: 'admin'`, `dealerStatus: 'approved'`, or alter `rewardCredits` during profile creation or updates.
4. **Wholesale Guard**: A `dealer` order can only be created by an approved dealer (`users/{uid}.dealerStatus == 'approved'`) or an admin.
5. **Immutable Anchors**: `createdAt`, owner UID fields, and document IDs are immutable after creation.
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
7. **PII Isolation**: User profiles, orders, applications, tickets, and notifications are readable only by their owner or a verified admin. Never blanket `isSignedIn()`.
8. **Query Enforcement**: Every `allow list` verifies `isAdmin()` or `resource.data.userId == request.auth.uid` (or `createdBy` for automation posts).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Promoted Admin**: `POST /users/u1` with `{ role: 'admin', dealerStatus: 'approved', rewardCredits: 9999 }` -> `PERMISSION_DENIED`.
2. **Spoofed Order Owner**: `POST /orders/o1` as `u1` with `{ userId: 'u2' }` -> `PERMISSION_DENIED`.
3. **Forged Dealer Order**: `POST /orders/o2` as unapproved customer `u1` with `{ orderRole: 'dealer' }` -> `PERMISSION_DENIED`.
4. **Pre-Confirmed Order**: `POST /orders/o3` as `u1` with `{ status: 'delivered' }` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field**: `POST /orders/o4` as `u1` with extra key `{ isVerified: true }` -> `PERMISSION_DENIED`.
6. **Unverified Admin Email Spoof**: Request with `email: 'pranavbondre07@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
7. **Self-Approved Dealer App**: `POST /dealerApplications/a1` as `u1` with `{ status: 'approved' }` -> `PERMISSION_DENIED`.
8. **Customer Status Jump**: `PATCH /orders/o1` as `u1` setting `{ status: 'confirmed' }` -> `PERMISSION_DENIED`.
9. **Terminal State Mutation**: `PATCH /orders/o1` as `u1` after `status == 'delivered'` -> `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: `POST /orders/invalid id with $ymbols!` or 200-char ID -> `PERMISSION_DENIED`.
11. **Backdated Timestamp**: `POST /serviceTickets/t1` with client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
12. **Blanket List Scraping**: `LIST /orders` by `u1` without `where('userId', '==', 'u1')` -> `PERMISSION_DENIED`.
