# YALITRADE Security Specification

## 1. Data Invariants

1. **Identity & Ownership**: Every user profile (`users/{userId}`), private info doc (`users/{userId}/private/{docId}`), post (`posts/{postId}`), comment, like, follow, saved bookmark, and notification actor must match `request.auth.uid` and require `request.auth.token.email_verified == true`.
2. **PII Isolation**: Email addresses, online-status preference, ad personalization preference, language, and monetization enrollment live exclusively in `/users/{userId}/private/info`, readable and writable only by `userId == request.auth.uid`.
3. **Immutable Fields**: `id`, `authorId`, `ownerId`, `createdAt`, `postId`, `followerId`, `targetId`, `recipientId`, `actorId`, `conversationId`, `senderId`, and `verified` cannot be reassigned after creation.
4. **Master Gate**: Direct messages in `/conversations/{conversationId}/messages/{messageId}` require the requester to be inside the parent conversation's `participantIds`. Likes and comments require the parent post to exist.
5. **Bounded Types & Sizes**: Every document ID matches `^[a-zA-Z0-9_-]+$` (max 128 chars; conversation IDs max 260 chars). Every string and array enforces explicit `.size()` bounds. `tags` max 8; `participantIds` strictly 2 distinct UIDs.
6. **Temporal Integrity**: All `createdAt` fields on create and `updatedAt` fields on create/update must equal `request.time`.
7. **Scoped Queries**: `list` rules on private collections (`conversations`, `messages`, `notifications`, `savedPosts`, `follows`) enforce `resource.data` ownership predicates directly in Firestore rules.

## 2. The Dirty Dozen Adversarial Payloads

1. **Forged Verification Badge** (`users/{uid}` create): `{ verified: true, ... }` -> DENIED (`verified == false` required).
2. **Shadow Field Injection** (`users/{uid}` create): `{ ..., isAdmin: true }` -> DENIED (`hasOnly` rejects unknown key).
3. **Cross-User Private PII Read** (`users/{victim}/private/info` get by attacker) -> DENIED (`userId == request.auth.uid`).
4. **Unverified Email Write** (`posts/{id}` create with `email_verified: false`) -> DENIED (`isVerifiedUser()` gate).
5. **Spoofed Post Author** (`posts/{id}` create with `authorId: "victim"`) -> DENIED (`authorId == request.auth.uid`).
6. **Oversized Caption Attack** (`posts/{id}` create with 5000-char `caption`) -> DENIED (`caption.size() <= 1000`).
7. **Poisoned Document ID** (`posts/bad$id!...` create) -> DENIED (`isValidId(postId)`).
8. **Fake Timestamp** (`posts/{id}` create with client timestamp != `request.time`) -> DENIED (`createdAt == request.time`).
9. **Unbounded Tags Array** (`posts/{id}` create with 50 tags) -> DENIED (`tags.size() <= 8`).
10. **Self-Granted Likes Update** (`posts/{id}` update setting `likesCount: 99999` by non-owner) -> DENIED (counter delta strictly `+-1`).
11. **Eavesdropping Direct Messages** (`conversations/{c}/messages` list by non-participant) -> DENIED (parent `participantIds` Master Gate).
12. **Global Notification Scraping** (`notifications` list without `recipientId == request.auth.uid`) -> DENIED (`resource.data.recipientId == request.auth.uid`).
