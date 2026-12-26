# ETERNA Firestore Security Specification

## Data Invariants
1. **Strict Ownership (PII Isolation)**: `users/{userId}` and `orders/{orderId}` contain private account and order records. Only `request.auth.uid == ownerId` (with verified email) can read, list, create, or manage them.
2. **Unpredictable Capability Token**: `gifts/{token}` uses a 32–128 character cryptographically random token as its document ID. Recipients may `get` a specific gift only by knowing the exact token; `allow list` is strictly enforced as `resource.data.ownerId == request.auth.uid`.
3. **Time & Revocation Gate on Private Content**: `gifts/{token}/content/payload` holds the dedication and full letter. Non-owners can `get` it only if the parent gift document has `status == 'active'`, `scheduledFor` (if set) is in the past, and `expiresAt` (if set) is in the future.
4. **Atomic Creation**: Creating `gifts/{token}/content/payload` requires `getAfter(/databases/$(database)/documents/gifts/$(token)).data.ownerId == request.auth.uid`.
5. **Immutable Order History & Demo Labeling**: Orders can only be created with `paymentMode == 'demo'` and `status == 'demo_completed'` and cannot be altered after creation.

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/gifts` (scraping all gifts).
2. Authenticated User B `list` on `/gifts` with `where('ownerId', '==', userA)`.
3. Authenticated User B `get` on `/users/{userA}` (PII leak).
4. Authenticated User A `create` on `/gifts/{shortToken}` with 8-char weak token (entropy violation).
5. Authenticated User A `create` on `/gifts/{token}` with `ownerId: userB` (identity spoofing).
6. Authenticated User A `create` on `/gifts/{token}` with shadow field `isAdmin: true`.
7. Authenticated User A `update` on `/gifts/{token}` modifying immutable `token` or `ownerId`.
8. Unauthenticated recipient `get` on `/gifts/{token}/content/payload` when parent gift `status == 'revoked'`.
9. Unauthenticated recipient `get` on `/gifts/{token}/content/payload` when parent gift `scheduledFor > request.time`.
10. Authenticated User A `create` on `/orders/{orderId}` with `paymentMode: 'live'` or `status: 'paid'`.
11. Authenticated User A `update` on `/orders/{orderId}` altering `amountCents` (immutable order ledger).
12. Unverified email user writing to `/users/{userId}` (`email_verified: false`).
