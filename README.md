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
- Email sign-up and sign-in (Firebase Authentication), with onboarding and a farmer/helper role.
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

This is a **hackathon prototype**.

- Sign-up, sign-in and profile photos are real (Firebase Authentication and Storage).
- Helpers, jobs, messages, reviews and wallet figures use **sample data** (`src/lib/data.ts`), so the marketplace can be explored end to end without a backend.
- **AI matching** is designed but not yet wired into a screen: a Genkit flow (`src/ai/flows/improve-matching.ts`) that uses Gemini to suggest the best helpers for a request from its task type, location and description, and explains why.
- The USSD code and SMS alerts in `docs/blueprint.md` are planned (Africa's Talking), not live.

## Built with

- [Next.js 15](https://nextjs.org) (App Router) and React, TypeScript
- Tailwind CSS with [shadcn/ui](https://ui.shadcn.com) components (Radix UI), lucide icons
- Firebase Authentication and Storage
- [Genkit](https://firebase.google.com/docs/genkit) with Google Gemini, for the matching flow
- React Hook Form and Zod for forms
- Deployed on Vercel

## Run it locally

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env    # then fill in your Firebase web app config and a Gemini API key
npm run dev             # http://localhost:9002
```

`.env` holds:

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Your Firebase web app config (Project settings → Your apps). Safe to expose in the browser. |
| `GEMINI_API_KEY` | A Google AI Studio key for the matching flow. **Secret: never commit it.** |

To sign in on a deployed copy, add its domain under Firebase Console → Authentication → Settings → Authorized domains.

Other scripts: `npm run build`, `npm start`, `npm run typecheck`, `npm run genkit:dev` (Genkit developer UI for the AI flow).

## Project structure

```
src/
  app/            routes: onboarding, login, and the signed-in app (dashboard, post, search, chat, profile)
  components/     UI components (shadcn/ui based)
  context/        UserContext: auth state and the current user
  ai/             Genkit setup and the helper-matching flow
  lib/            Firebase client, sample data, types, helpers
docs/blueprint.md the original product blueprint
functions/        Firebase Cloud Functions (scaffold)
```

## Author

Built by **Shadrach Adejare** ([XENODESIGNS](https://xenodesigns-portfolio.vercel.app), [GitHub](https://github.com/AdeShaq)).
