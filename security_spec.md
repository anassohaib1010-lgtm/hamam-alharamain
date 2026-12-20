# Security Specification — Hamam Al-Haramain Admin & Catalog

## 1. Data Invariants
1. Public catalog collections (`appConfig/main`, `trips`, `products`) are readable by all visitors so the customer app loads immediately without login.
2. Only verified admins (`request.auth.token.email == 'anassohaib1010@gmail.com' && request.auth.token.email_verified == true`, or a verified user with an `/admins/{uid}` document) may create, update, or delete catalog/config documents.
3. `/admins/{uid}` documents contain email PII and role grants; public reads are forbidden. Only the document owner (`request.auth.uid == uid`) or a verified admin may read `/admins/{uid}`, and only the bootstrapped super-admin may write or delete `/admins/{uid}`.
4. Every write enforces strict allowed keys (`hasAll`/`hasOnly` on create, `affectedKeys().hasOnly(...)` on update), string/array size limits, regex ID validation, immutable `createdAt`, and server timestamps (`request.time`).
5. No shadow fields, negative prices, unbounded `includes` arrays, or unverified-email spoofing are allowed.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. Unauthenticated write to `/appConfig/main` changing `whatsappNumber`.
2. Non-admin signed-in user attempting to create a fake trip in `/trips/hacked`.
3. Spoofed admin email with `email_verified: false` attempting to update `/appConfig/main`.
4. Shadow field attack: admin updating `/products/tasbih` with extra field `isVerified: true`.
5. Negative price attack: setting `priceIqd: -5000` on `/trips/t1`.
6. Unbounded array attack: setting `includes` array with 25 items on `/trips/t1`.
7. Non-string array item attack: setting `includes: [12345]` on `/trips/t1`.
8. Resource poisoning ID attack: writing `/trips/a*b$c` or 200-char ID.
9. Client-forged timestamp attack: creating `/products/p1` with `updatedAt` in the past instead of `request.time`.
10. Immutable field attack: modifying `createdAt` or `id` on an existing `/trips/t1`.
11. Self-promotion attack: signed-in user creating `/admins/{ownUid}` with `role: 'admin'`.
12. PII scraping attack: unauthenticated or non-admin user attempting to list `/admins`.
