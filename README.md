# Kaytlee POS — Web

Next.js 14 web client for **Kaytlee café POS**. It uses the same Firebase project, Firestore data, and branding as the Flutter app in `../Katlyee` (logo, dark gold theme, staff ordering, admin analytics).

## Setup

1. **Firebase Web app**  
   In [Firebase Console](https://console.firebase.google.com/) → project **kaytlee** → add a **Web** app if you do not have one. Copy the config values.

2. **Environment**  
   ```bash
   cp .env.local.example .env.local
   ```
   Fill in `NEXT_PUBLIC_FIREBASE_*` (especially `APP_ID` and `API_KEY`).

3. **Install & run**  
   ```bash
   npm install
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Auth**  
   Use the same staff/admin accounts as the mobile app (e.g. from `Katlyee/scripts/seed_firestore.mjs`). Enable **Email/Password** in Firebase Authentication.

5. **Firestore rules**  
   Deploy the rules from `../Katlyee/firestore.rules` to every database the app uses.

## Features (parity with mobile)

| Role  | Features |
|-------|----------|
| Staff | Menu by category, civilian/military pricing, cart, checkout, receipt |
| Admin | Sales analytics (today / week / month), orders list, menu editor, operating costs, staff provisioning |
| Both  | Operating costs, sign out, password reset |

## Project structure

- `src/lib/` — Firebase, Firestore service, menu seed, analytics
- `src/components/` — UI matching the Flutter theme
- `public/logo.png` — copied from the mobile app

The Flutter project under `Katlyee/` is unchanged.
