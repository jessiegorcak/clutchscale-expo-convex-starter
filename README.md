# ClutchScale — Expo / React Native + Convex Starter

Production mobile starter for **iOS, Android and Web** built with **Expo SDK 58**, **Expo Router** and the **Convex** real-time backend, with **EAS Build / Submit / Update** profiles — pre-wired for **Master Brain V2** Client Builds health checks and Medic monitoring.

## What's Included
- **Expo Router** with native tabs (Home, Admin) and a matching web tab bar
- **Convex backend** (`convex/schema.ts`, `convex/leads.ts`, `convex/health.ts`): typed `leads` table with indexes, public `submitLead`, passcode-protected admin queries/mutations, stats and a health ping
- **On-device demo mode**: with no `EXPO_PUBLIC_CONVEX_URL`, leads are stored locally with AsyncStorage so the app runs immediately
- **Leads Form** (`src/components/leads-form.tsx`) with validation, project type and budget chips
- **Admin view** (Admin tab) with KPI cards, status filters, pipeline status changes and delete; protected by `ADMIN_PASSCODE` set on the Convex deployment
- **Master Brain Ops Endpoints** on the web/server build: `GET /api/health` (pings Convex) and `GET /api/stats`
- **EAS config** (`eas.json`): `development`, `preview` (internal APK) and `production` (auto-increment, store submission) profiles with update channels
- **GitHub Actions CI** (`.github/workflows/ci.yml`): `lint`, `typecheck`, config validation, web + iOS + Android exports and a health smoke test
- **ClutchScale branding**: obsidian dark theme, lime `#C8FF2E` / teal `#14F1C9` accents, ClutchScale app icon

## Quick Start
```bash
npm install
cp .env.example .env
npx convex dev            # creates the deployment and writes EXPO_PUBLIC_CONVEX_URL
npx convex env set ADMIN_PASSCODE "choose-a-strong-passcode"
npm start                 # scan the QR code with Expo Go, or press i / a / w
```

## EAS Builds
```bash
npm i -g eas-cli
eas login
eas init                  # writes extra.eas.projectId into app.json
eas build --profile development --platform ios
eas build --profile preview --platform android
eas build --profile production --platform all
eas submit --profile production --platform ios
eas update --channel production --message "Release"
```
Set `EXPO_PUBLIC_CONVEX_URL` for each EAS environment (`eas env:create`) and deploy Convex functions with `npx convex deploy` (needs `CONVEX_DEPLOY_KEY` in CI).

## Web build
```bash
npm run build             # exports to dist/ (client + server with API routes)
npx expo serve dist       # serves /api/health
```
The web build can be hosted on EAS Hosting (`eas deploy`) or any Node host.

## Environment
See `.env.example`. `ADMIN_PASSCODE` lives on the Convex deployment, never in the app bundle.
