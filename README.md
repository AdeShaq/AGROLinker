# AgroLinker

**Farm hands, by first light.** Post a farm job, and someone nearby takes it.

> **Redesigned in December 2026.** The whole interface and experience were redrawn from the ground up. The first design, from the 2025 hackathon, is kept below and on the branch [`v1-original-design`](https://github.com/AdeShaq/AGROLinker/tree/v1-original-design).

**Live:** [agrolinker-ng.vercel.app](https://agrolinker-ng.vercel.app). Choose "Look around first" to try it without an account.

![The farmer's home: their land from above, with each job pinned to its plot](docs/screenshots/v2/cover.webp)

Farming runs on sudden, short jobs: a harvest that can't wait, a truck of maize that has to reach the market, a field that needs weeding this week. Finding a reliable pair of hands for a day is slow and depends on who you know. AgroLinker is a mobile-first web app where farmers post those jobs and nearby helpers pick them up.

Built for the **GOMYCODE × Africa's Talking hackathon** (Lagos, 2025), where it placed **4th of 15**.

## The idea behind the redesign

Farm work is agreed before sunrise. So the app opens on the farmer's own land, seen from above at dawn. Each job is pinned to its plot. When a helper takes one, somebody starts walking those rows.

![The same field at 5:40, 6:15 and 7:00 am](docs/screenshots/v2/story.webp)

**For farmers**
- Your farm as home: open, taken and finished jobs, each on its plot.
- Post a job by picking a picture of the work, then set the pay in ₦500 steps. The pin fills in as you type and drops onto your land.
- See who is free today, and ask them in one tap.

![Farmer home, posting a job, and profile](docs/screenshots/v2/farmer.webp)

**For helpers**
- Work nearby on the map and in a list, with the pay up front.
- Slide to take a job, so nobody takes one by accident.
- One switch for "free to work". Off means farmers can't see you.

![Helper home, one job, and search](docs/screenshots/v2/helper.webp)

**For everyone**
- Search by crop, skill, name or place.
- Chats with suggested first messages, and a call button.
- Profiles with ratings, reviews, job history and a sample wallet.
- One light theme with large text, made to be read outdoors.
- Works by keyboard and screen reader, and respects reduced motion.

![Posting a job on a wide screen](docs/screenshots/v2/post-desktop.webp)

## What changed

| | First version (2025) | Redesign (December 2026) |
| --- | --- | --- |
| Opening | Four slides of text on dark photos | One field at three times of the morning, filling with people |
| Home | A dark dashboard of matching cards | Your land from above, with jobs pinned to it |
| Taking a job | An "Accept" button in a list | Open it, see the pay, slide to take it |
| Posting | Dropdowns and a plain form | Pictures of the work, and a pin that fills in as you type |
| Trying it | An account first | "Look around first", no account needed |
| Wide screens | The phone layout, stretched | Map and list side by side |

Fixed along the way: the opening and sign-in photos that never loaded on the live site, figures with no source (removed), pop-ups that interrupted the first visit, and buttons that did nothing.

## The first design, 2025

<details>
<summary>See the original screens</summary>

![Splash, welcome and sign-in, first version](docs/screenshots/v1/opening.webp)

![Farmer dashboard, helper feed, post and search, first version](docs/screenshots/v1/overview.webp)

| Farmer dashboard | Helper feed | Post a request |
| --- | --- | --- |
| ![Farmer dashboard, first version](docs/screenshots/v1/farmer-dashboard.webp) | ![Helper feed, first version](docs/screenshots/v1/helper-dashboard.webp) | ![Post a request, first version](docs/screenshots/v1/farmer-post.webp) |

| Search | Messages | Profile |
| --- | --- | --- |
| ![Search, first version](docs/screenshots/v1/farmer-search.webp) | ![Messages, first version](docs/screenshots/v1/farmer-chat.webp) | ![Profile, first version](docs/screenshots/v1/farmer-profile.webp) |

![Desktop, first version](docs/screenshots/v1/desk-dashboard.webp)

</details>

## Status

A working prototype. Sign-up, sign-in and profile photos are real. The marketplace (helpers, jobs, messages, reviews and wallet) runs on sample data so the whole journey can be explored. The redesign covers how it looks and feels. AI-powered helper matching, payments and USSD/SMS access come next.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Motion and Firebase. The slide-to-take control, the availability switch and the rolling pay figure are adapted from [React Bits](https://reactbits.dev) ([licence](src/components/reactbits/LICENSE.md)). The farm pictures are drawn in code by [`design/land/field.py`](design/land/field.py): ridges, crops and people, lit by a low sun.

See [CHANGELOG.md](CHANGELOG.md) for dated updates.

## Rights

© Shadrach Adejare ([XENODESIGNS](https://xenodesigns-portfolio.vercel.app)). All rights reserved.

This repository is shared so the work can be seen. It is not open source: the code, design and content may not be copied, modified, redistributed or deployed, in whole or in part, without written permission. For enquiries, email xenodesigns1@gmail.com.
