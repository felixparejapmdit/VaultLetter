# VaultLetter

> **Local-First, Private Construction Letter Management & Tracking PWA**

VaultLetter is a modern Progressive Web App (PWA) designed for civil engineers, contractors, and project managers to manage, scan, organize, and track construction correspondence (`WC##-###` outgoing letters and `VEM##-#####` incoming endorsements).

---

## Key Features

- **Offline-First & Private**: Built on IndexedDB (Dexie) with AES-256 encryption. Your letters stay safely on your device.
- **Smart Letter Ingestion**: Drag and drop PDFs, scanned images, photos, or documents. Built-in OCR extracts letter tracking numbers, senders, recipients, categories, deadlines, and action items.
- **Tasks & Deadlines Calendar**: Interactive monthly calendar and agenda checklist with celebratory completion animations.
- **Fast Search**: Instant search (`⌘K`) across letter reference numbers, titles, summaries, and full letter content.
- **macOS Liquid Glass UI**: Sleek, glassmorphism interface with dark mode and responsive layout.
- **Secure Backup & Export**: One-click encrypted backup download (`.vaultletter`) and plain-text export.
- **PWA Ready**: Installable on desktop and mobile devices for offline field access.

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 5
- **Icons**: Lucide React
- **Storage**: IndexedDB (Dexie) + Web Crypto API (AES-GCM-256, PBKDF2)
- **Search**: MiniSearch (in-memory full-text search)
- **Styling**: Vanilla CSS (macOS Liquid Glass tokens)
- **Deployment**: Vercel ready (`vercel.json`)

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

---

## Deploy to Vercel

1. Push this repository to GitHub (`https://github.com/felixparejapmdit/VaultLetter`).
2. Go to [Vercel](https://vercel.com) and import the repository.
3. Vercel will automatically detect Vite (`npm run build`, output directory: `dist`).
4. The included `vercel.json` ensures all SPA routes and static assets resolve correctly.

---

## License

MIT
