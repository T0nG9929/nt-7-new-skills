# NT 7 New Skills Microlearning Platform

Prototype สำหรับโครงการ NT Academy — Pilot / Demo Login / Dark UI

## 7 New Skills

รายการและชื่อทักษะยึดตามไฟล์ต้นฉบับ `ทักษะ-7-New-Skills-ของ-NT.txt`

1. Data Communication / Data Storytelling
2. Data Science / Data Analytics
3. Project Management
4. Cloud Computing
5. Generative AI (Gen AI)
6. UX/UI Design & Digital Marketing
7. Cybersecurity

## Features in this prototype

- Dark corporate learning dashboard (NT Yellow `#F6C400`, Navy)
- 7 Skill categories and skill detail pages
- Sample micro-lessons and knowledge-check quizzes
- XP rewards and level progress
- Missions, achievement badges and demo leaderboard
- Responsive layout for desktop, tablet and mobile
- Demo profile; no real employee data or authentication

> All learner metrics, XP, leaderboard names, missions and sample lesson content are demonstration data. They are not official NT training records.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a GitHub repository, e.g. `nt-7-new-skills`.
2. Upload/push the project source.
3. In repository settings, enable Pages with **GitHub Actions**.
4. Add `.github/workflows/deploy.yml` (provided in this project).
5. Push to `main`; GitHub Actions builds `dist` and publishes it.

For a repository named `nt-7-new-skills`, Vite's `base: './'` supports relative asset paths.

## Continue development with Codex

Suggested first tasks:

1. Review the project structure and run `npm install` / `npm run build`.
2. Separate feature modules and add unit tests.
3. Add Supabase Auth and PostgreSQL schema for users, lessons, quiz attempts, XP ledger, badges and progress.
4. Replace demo profile with approved NT identity / SSO integration after security review.
5. Build an admin content management interface.
6. Add learning analytics and exportable reports.

## Architecture note

This prototype is a frontend-only application. Demo progress is held in React state and resets on page refresh. GitHub Pages can host the static frontend, but it cannot provide secure login, a database, private media storage or server-side authorization. Those capabilities require a separately hosted backend (e.g. Supabase or an NT-approved platform).

Never put service-role keys, passwords, private employee information or confidential NT data in frontend code or a public GitHub repository.
