# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS and JavaScript with no build step, served by a dependency-free Python HTTP server. Hash routing, browser `localStorage`, and a Service Worker provide navigation, account-scoped personal state and offline asset access. The server adds PBKDF2-hashed email OTPs, HttpOnly sessions, SMTP delivery in production, SQLite contribution records and private image uploads.

## Users

[Inferred from repository evidence and current brief]

- Primary users are Peking University students and campus diners deciding where to eat and what to order while walking, queuing or planning a meal.
- Mobile users need fast one-handed access to menus, prices, windows and supply times.
- Returning and socially motivated users want to save dishes, publish reviews, reply to peers, follow diners and organize casual meals.
- Desktop users compare several dishes, layouts and social options in parallel.

## Product Purpose

燕食乡 turns campus cafeteria information into a fast meal decision and a lightweight food community. Users should be able to choose a cafeteria, search or browse recommendations, verify price/location/time, save personal preferences, and exchange useful peer experience. Success means reaching a confident meal decision quickly while making social participation feel natural and rewarding.

## Positioning

Structured campus menu data is connected to real food photos, personal taste identity and social interactions around specific dishes and cafeterias. Social content is never detached from “what to eat”: reviews, comments, reactions, meal invitations and community rankings all lead back to dishes.

## Operating Context

- The site is primarily used on phones during short campus meal breaks and on desktop for broader comparison.
- Menu records cover 56 dishes across 8 populated cafeterias, with 10 cafeteria entries when the two pending locations are included.
- Existing product routes, hash navigation, local personal state and offline behavior are durable constraints.
- The repository includes a deployable single-service backend for campus email OTP, sessions and menu co-building. Social feed state remains browser-local in this iteration and must move to shared server data before claiming cross-device community behavior.

## Capabilities and Constraints

- Preserve existing routes for home, cafeteria lists, recommendations, search, dish detail, activity, community and profile.
- Preserve local persistence for favorites, reviews, posts, follows, reactions, comments, meal participation, notifications and profile data.
- Preserve offline opening and Service Worker caching.
- Allow unauthenticated browsing of menus, search, recommendations, dish details, public community posts and public comments.
- Require verified `10 digits@stu.pku.edu.cn` identity before social actions, personal data and menu contributions; redirect entry attempts to `#/auth` with a safe return path.
- Support both menu correction and new-dish completion with image upload, client-side compression, server persistence and pending-review status.
- Do not replace the supplied bird-in-bowl logo.
- Do not reintroduce repeated prototype/course disclaimers into the user-facing product copy.
- Existing source content and images are the factual basis; do not invent official campus geography, claims or partnerships.

## Brand Commitments

- Chinese product name: 燕食乡.
- Supplied brand asset: blue bird in a red floral bowl, stored at `燕食乡网站/assets/brand/logo-mascot.png`.
- Peking University context: 燕园、未名湖、博雅塔、1898、校园烟火与四季饮食生活.
- Voice: warm, specific, concise and campus-native; social features should feel playful without obscuring menu decisions.

## Evidence on Hand

- Menu, cafeteria, image and metadata source files in `第8小组-作业2/`.
- Site map, page design and navigation source files in `第8小组-作业3/`.
- Implemented product: `燕食乡网站/index.html`, `燕食乡网站/js/app.js`, `燕食乡网站/js/data.js`, `燕食乡网站/css/styles.css`.
- Source audit: `来源阅读清单.md` and `research/extracted/`.
- Brand asset: `燕食乡网站/assets/brand/logo-mascot.png`.
- Verification: `tools/site_qa.mjs`, `燕食乡网站/qa/qa-report.json`, `燕食乡网站/qa/content-validation.json`.
- Auth/contribution verification: `tools/auth_qa.py`, `tools/offline_qa.mjs`, `燕食乡网站/qa/auth-api-report.json`, `燕食乡网站/qa/offline-report.json`.

## Product Principles

1. Make the meal decision legible before asking for exploration.
2. Let social interaction grow from real dishes, cafeterias and meal occasions.
3. Make personal taste visible through lightweight identity, not form-heavy profiles.
4. Keep the experience lively, but preserve reliable routes, state and offline access.
5. Use campus-specific material and behavior instead of interchangeable food-app patterns.
6. Make identity boundaries visible and recoverable: public browsing stays open, protected actions explain why verification is needed, and private email data never appears in public content.

## Accessibility & Inclusion

- Target WCAG 2.1 AA text contrast.
- Preserve semantic headings, visible keyboard focus, labelled controls and skip navigation.
- Respect `prefers-reduced-motion`, including the entry animation and decorative loops.
- Design and verify at 1440px desktop and 390px mobile widths with no page-level horizontal overflow.
