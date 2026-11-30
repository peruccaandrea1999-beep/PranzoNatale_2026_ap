# Security Specification — Pranzo del 6 dicembre (2026)

## 1. Data Invariants
1. **Verified Identity Required**: Every read and write requires `request.auth != null && request.auth.token.email_verified == true`.
2. **Scoped Event Listing**: Every document in `dishes`, `polls`, and `guests` MUST include `eventId == 'natale-2026'`, and all `allow list` rules explicitly enforce `resource.data.eventId == 'natale-2026'`.
3. **Zero PII Exposure**: Shared collections (`dishes`, `polls`, `guests`) never store `email`, `phone`, or `address`.
4. **Immutable Authorship & Temporal Integrity**: `createdBy`, `uid`, `eventId`, and `createdAt` cannot be modified after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
5. **Action-Based Updates & Self-Scoped Interactions**:
   - Dishes: toggling bringers only modifies `bringers[request.auth.uid]`; toggling reactions only modifies `reactions[request.auth.uid]` with `'up' | 'down'`; notes updates only touch `['notes', 'updatedAt']`; editing dish details requires creator or admin.
   - Polls: voting is blocked when `closed == true` and only modifies `votes[request.auth.uid]` with a valid option index; closing a poll is terminal (cannot reopen unless admin).
   - Guests: users can only create/update their own `guests/{uid}` RSVP card.
6. **Path & Volumetric Bounds**: All single-document IDs match `^[a-zA-Z0-9_\-]+$` (1..128 chars), every string has explicit `.size()` bounds, and all maps/lists have hard caps.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Reading `dishes` or writing a dish without `request.auth`.
2. **Unverified Email Spoofing**: Authenticated token with `email == 'peruccaandrea1999@gmail.com'` and `email_verified: false`.
3. **Shadow Field Injection on Dish Create**: Creating a dish with extra ghost field `isAdmin: true`.
4. **Identity Spoofing on Dish Create**: Creating a dish with `createdBy: 'other-user-uid'`.
5. **Fake Client Timestamp**: Creating a dish with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
6. **Hijacking Another User's Bringer Slot**: Updating `bringers['other-uid']` as a non-admin user.
7. **Invalid Reaction Value Poisoning**: Setting `reactions[myUid]` to a 500-char string or boolean.
8. **Voting on a Closed Poll (Terminal State Bypass)**: Updating `votes[myUid]` when `existing().closed == true`.
9. **Out-of-Bounds Poll Vote**: Voting option index `99` on a 3-option poll.
10. **Editing Another Guest's RSVP**: Updating `guests/other-uid` as a regular user.
11. **Oversized Document ID Poisoning**: Creating `dishes/` with a 200-char ID or invalid characters (`../hack`).
12. **Blanket Unscoped List Scraping**: Listing `dishes` without `where('eventId', '==', 'natale-2026')`.
