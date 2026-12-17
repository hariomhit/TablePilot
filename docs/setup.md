# TablePilot Setup and Operational Guide

## 1. System Requirements
- Node.js >= 20.x (Recommended: v20 LTS or v22+)
- npm >= 10.x
- Firebase CLI (`npm install -g firebase-tools`)
- Java Runtime Environment (JRE) for Firebase Local Emulator Suite

## 2. Environment Configuration
TablePilot supports three clearly separated execution modes:
1. **`demo` (Default)**: Uses labeled synthetic restaurant data. No real payments, SMS, or database writes.
2. **`emulator`**: Uses the local Firebase Emulator Suite on ports 9099 (Auth), 8080 (Firestore), 5001 (Functions), 9199 (Storage), and 4000 (Emulator UI).
3. **`connected`**: Connects to an explicitly provisioned live Firebase Project.

### Setting Up Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

For **Demo Mode**:
```env
NEXT_PUBLIC_APP_MODE=demo
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_BRAND_NAME="TablePilot"
NEXT_PUBLIC_BRAND_TAGLINE="Your restaurant. Effortlessly run."
```

For **Firebase Emulator Mode**:
```env
NEXT_PUBLIC_APP_MODE=emulator
NEXT_PUBLIC_FIREBASE_PROJECT_ID="tablepilot-emulator"
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"
NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST="127.0.0.1:9199"
```

## 3. Running Locally
```bash
# Install root dependencies
npm install

# Start Next.js development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the Foundation Preview workbench.

## 4. Running the Firebase Emulator Suite
```bash
# Start Firestore, Auth, Storage and Functions emulators
npm run emulators
```
Access the Firebase Emulator UI at [http://localhost:4000](http://localhost:4000).

## 5. Running Tests
```bash
# Run unit tests (Vitest)
npm test

# Run tests in watch mode
npm run test:watch
```

## 6. Security Principles
- **Admin SDK Isolation**: The Firebase Admin SDK is isolated in `src/lib/firebase/admin.ts` with explicit checks throwing errors if imported in browser client bundles.
- **Deny-by-Default Rules**: `firestore.rules` and `storage.rules` block all access unless explicitly scoped by tenant membership.
- **Integer Minor Units**: All financial calculations are executed strictly in integer paise via `src/lib/money/paise.ts`.
