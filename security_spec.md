# GameZone Security Specification

## Data Invariants
1. A `UserProfile` document at `/users/{userId}` contains private PII (`email`) and may only be read, created, or updated by `request.auth.uid == userId`.
2. A `UserFavorite` document at `/users/{userId}/favorites/{gameId}` may only exist for allowlisted GameZone game IDs and may only be accessed by its owning `userId`.
3. A `PlayerScore` document at `/users/{userId}/scores/{gameId}` enforces integer bounds (`0 <= bestScore <= 1000000`, `1 <= plays <= 100000`) and may only be accessed by its owning `userId`.
4. A `GameReview` document at `/games/{gameId}/reviews/{reviewId}` requires `reviewId == request.auth.uid`, `authorId == request.auth.uid`, `email_verified == true`, a valid allowlisted `gameId`, integer `rating` in `[1, 5]`, and `comment` length in `[3, 600]`. It stores no PII (only `authorName`).
5. All `createdAt` / `updatedAt` timestamps must strictly equal `request.time`.
6. No shadow fields are permitted on any create or update operation.

## Dirty Dozen Payloads (Must All Be Denied)
1. **Cross-user PII Read**: User B reads `/users/userA`.
2. **Unverified Review Write**: Signed-in user with `email_verified: false` creates `/games/cyber-pulse/reviews/userA`.
3. **Author Spoofing**: User A creates `/games/cyber-pulse/reviews/userA` with `authorId: "userB"`.
4. **Multiple Review Spam**: User A creates `/games/cyber-pulse/reviews/fake-id-2`.
5. **Shadow Field Injection**: User A adds `isAdmin: true` to `/users/userA`.
6. **Fake Game ID**: User A creates review at `/games/unknown-game/reviews/userA`.
7. **Rating Out of Bounds**: Review with `rating: 99` or `rating: 4.5` (float).
8. **Comment Resource Exhaustion**: Review with 10,000-character comment.
9. **Client Timestamp Tampering**: Review with `createdAt` set to a forged past date.
10. **Immutable Field Mutation**: Updating `createdAt` or `authorId` on an existing review.
11. **Path ID Poisoning**: Favorite document with 1,500-character `gameId`.
12. **Score Overflow**: Updating `bestScore` to `999999999` or negative number.
