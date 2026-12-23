# किसान बजार Firestore Security Specification

## Data Invariants
1. Unauthenticated visitors have zero read/write access to any Firestore collection (plant check-up and guides remain completely local/offline).
2. `users/{uid}` stores no PII (`email` and `phone` live exclusively under `users/{uid}/private/info`, readable only by owner or verified admin).
3. Only the owner of a `listings/{id}` or `buyerRequests/{id}` document (or verified admin `birat663@gmail.com`) can update or remove it. Removed items cannot be restored by non-admins.
4. `chats/{chatId}` and `chats/{chatId}/messages/{messageId}` are readable strictly by the two participants (`participant1Id` or `participant2Id`). Not even admin can read private chat contents.
5. `chats/{chatId}/phoneShares/{ownerUid}` is readable by the partner ONLY when both `phoneConsent1 == true` AND `phoneConsent2 == true` on the parent chat document.
6. Only `birat663@gmail.com` with `email_verified == true` has admin access to read all reports, update report statuses, and remove/delete listings.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings enforce `.size()`, all creates enforce exact `hasAll` + `hasOnly` keys, and timestamps enforce `request.time`.

## Dirty Dozen Attack Payloads (must all be PERMISSION_DENIED)
1. Unauthenticated read of `/listings` or `/chats`.
2. Spoofed admin email with `email_verified: false` reading `/reports`.
3. Non-owner reading `/users/{otherUid}/private/info`.
4. Non-participant reading or listing `/chats/{chatId}/messages`.
5. Admin attempting to read `/chats/{chatId}/messages`.
6. Partner reading `/chats/{chatId}/phoneShares/{ownerUid}` while `phoneConsent1 == true` and `phoneConsent2 == false`.
7. User creating `/listings/{id}` with `ownerId` set to another user's UID.
8. Non-owner updating price or status of another farmer's listing.
9. Shadow update adding ghost field `isVerified: true` on `/listings/{id}` or `/users/{uid}`.
10. Participant creating a message with `senderId` spoofed as the partner.
11. User updating `/reports/{id}` to set `status: "dismissed"` (admin only).
12. Poisoned 2KB string ID on `/listings/{junk}` or oversized `photoDataUrl` (>150KB).
