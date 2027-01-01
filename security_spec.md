# AquaPulse IWS Security Specification

## 1. Data Invariants
1. All user profiles (`/users/{userId}`) contain PII (email, phone) and are readable/writable strictly by their owning user (`request.auth.uid == userId`) or a verified admin (`minajtadvi7@gmail.com` with `email_verified == true`).
2. Users cannot self-assign or escalate `role` to `super_admin` on profile creation or update unless they are a verified admin.
3. Operational records (`zones`, `sensors`, `alerts`, `technicians`, `tasks`, `activityLogs`, `settings`) carry an immutable `ownerId` matching `request.auth.uid`. All `allow list` rules explicitly enforce `resource.data.ownerId == request.auth.uid || isAdmin()`.
4. All document IDs are validated via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
5. All string fields enforce explicit `.size()` boundaries matching `firebase-blueprint.json`.
6. Every `allow create` validates required and allowed keys via `hasAll` and `hasOnly`. Every `allow update` calls `isValid[Entity]()` and restricts mutated keys with `affectedKeys().hasOnly(...)`.
7. Resolved alerts and completed maintenance tasks are terminally locked against non-admin updates.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/u1` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/otherUid` -> `PERMISSION_DENIED`
3. Self-assigning `role: "super_admin"` on `/users/{uid}` create -> `PERMISSION_DENIED`
4. Shadow field injection (`isVerified: true`) on `/sensors/s1` create -> `PERMISSION_DENIED`
5. Spoofed `ownerId` on `/zones/z1` create -> `PERMISSION_DENIED`
6. Oversized `id` (>128 chars) on `/alerts/{badId}` create -> `PERMISSION_DENIED`
7. Modifying immutable `ownerId` on `/tasks/t1` update -> `PERMISSION_DENIED`
8. Non-admin updating an alert after `status == "resolved"` -> `PERMISSION_DENIED`
9. Spoofed admin email with `email_verified: false` -> `PERMISSION_DENIED`
10. Unscoped list query on `/alerts` without matching `ownerId` -> `PERMISSION_DENIED`
11. Invalid `type` enum value on `/sensors/s1` update -> `PERMISSION_DENIED`
12. Deleting `/settings/default` as a non-admin -> `PERMISSION_DENIED`
