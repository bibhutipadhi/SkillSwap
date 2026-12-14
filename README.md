# SkillSwap — Teach One Hour. Learn One Hour.

live demo: skillswap-n7b5d01e4-bibhutibhusanpadhi2-8214.vercel.app

SkillSwap is a peer-to-peer learning exchange for students. Members teach skills they know to earn credits after a session is completed, then use credits to learn from another member.

**Student:** Bibhuti · **Exam roll number:** 2601010013 · **Project:** SkillSwap

## Core modules
- **Dashboard:** Live credit, marketplace, active-session, and completed-session statistics; upcoming sessions; recent transactions; recommended skills; and quick actions.
- **Skill marketplace:** Search by skill or mentor, filter by category and level, sort by rating or credit cost, save offers, compare mentors, and book available slots.
- **Credit wallet:** Starting balance, earned and spent totals, transaction ledger, and credit activity.
- **My sessions:** Booking details, status, cancellation refunds, and verified post-completion reviews.
- **Mentor desk:** Publish skill offers, manage learner bookings, and complete eligible sessions to earn credits.

The interface uses a responsive light theme with a blue-and-white palette. Additional local demo surfaces include learner profiles, roadmaps, achievements, community posts, messages, calendar/session-room notes, notifications, and privacy/accessibility preferences.

## Demo members and data
The demo contains Aanya Sharma (`M-1001`), Rohan Das (`M-1002`), Meera Iyer (`M-1003`), Kabir Khan (`M-1004`), and Bibhuti (`M-1005`). Each starts with 10 credits. Use the top navigation selector to switch members.

App data is stored in this browser’s LocalStorage and survives refreshes. Booking, cancellation, completion, and credit changes use a shared transaction ledger. Use **Reset demo data** in the sidebar to restore the sample state.

This project does not connect to a backend. Data is not shared across browsers or devices. Demo messages are not delivered to other users; notifications are in-app only; the learning room is not a video call; and community reports are not sent to a moderation service. There is no authentication or server-side authorization.

## Technology
React 18, Vite, JavaScript, React Context, Lucide React, custom CSS, and browser LocalStorage.

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Build and preview
```bash
npm run build
npm run preview
```

## Deploy to Vercel
Import the project and choose the Vite preset. Use `npm run build` as the build command and `dist` as the output directory. No environment variables or backend are required. Deployment has not been performed from this workspace.
