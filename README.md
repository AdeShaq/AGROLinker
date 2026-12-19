# AgroLinker

**Connecting farmers with local helpers for short-term farm work.**

Farming runs on sudden, short jobs: a harvest that can't wait, a truck of maize that has to reach the market, a field that needs weeding this week. Finding a reliable pair of hands for a day is slow and depends on who you know. AgroLinker is a mobile-first web app where farmers post those jobs and nearby helpers pick them up.

Built for the **GOMYCODE × Africa's Talking hackathon** (Lagos, 2025), where it placed **4th of 15**.

**Live:** [agrolinker-ng.vercel.app](https://agrolinker-ng.vercel.app)

![AgroLinker on a phone: farmer dashboard, helper job feed, posting a request, and search](docs/screenshots/overview.webp)

## What it does

**For farmers**
- **Farmer dashboard:** browse available helpers with their skills, location and rating, and message them directly.
- **Post a help request:** task type, short description, LGA (location), reward type and budget in naira, plus tags like *Urgent* or *High paying*.

**For helpers**
- **"Hottest Gigs" feed:** jobs in your area with the pay, payment method (mobile money, airtime) and who posted it. Accept a job in one tap.
- **Availability toggle:** show farmers whether you're free to take work.

**For everyone**
- Email sign-up and sign-in, with onboarding and a farmer/helper role.
- Search across jobs, helpers and farmers, with filters.
- In-app messages.
- Profiles with ratings, job history, reviews, a wallet view, and notification, privacy and settings pages.
- A USSD prompt for people without data: a short code to dial, in line with the hackathon's focus on reaching every farmer.

| Farmer dashboard | Helper feed | Post a request |
| --- | --- | --- |
| ![Farmer dashboard](docs/screenshots/farmer-dashboard.webp) | ![Helper job feed](docs/screenshots/helper-dashboard.webp) | ![Post a help request](docs/screenshots/farmer-post.webp) |

| Search | Messages | Profile |
| --- | --- | --- |
| ![Search](docs/screenshots/farmer-search.webp) | ![Messages](docs/screenshots/farmer-chat.webp) | ![Profile and wallet](docs/screenshots/farmer-profile.webp) |

It works on desktop too:

![Farmer dashboard on desktop](docs/screenshots/desk-dashboard.webp)

## Status

A hackathon prototype. Sign-up, sign-in and profile photos work for real. The marketplace (helpers, jobs, messages, reviews and wallet) runs on sample data so the whole journey can be explored. AI-powered helper matching and USSD/SMS access are designed and planned for the next version.

## Built with

Next.js, React, TypeScript, Tailwind CSS and Firebase.

## Rights

© Shadrach Adejare ([XENODESIGNS](https://xenodesigns-portfolio.vercel.app)). All rights reserved.

This repository is shared so the work can be seen. It is not open source: the code, design and content may not be copied, modified, redistributed or deployed, in whole or in part, without written permission. For enquiries, email xenodesigns1@gmail.com.
