# Implementation Plan: VaultLetter PWA (Local-First, E2EE Letter Management & Tracker)

Build a local-first, Progressive Web App (PWA) tailored for construction and maintenance enterprises to manage outgoing correspondence (`WC##-###`) and incoming/endorsed letters (`VEM##-#####`). The application features client-side Zero-Knowledge End-to-End Encryption (E2EE), In-Browser OCR & WebLLM parsing, instant in-memory full-text search, and a macOS Liquid Glass theme.

---

## User Review Required

> [!IMPORTANT]
> **Key Architecture & Technology Choices:**
> 1. **WebLLM + Intelligent Fallback**: `@mlc-ai/web-llm` provides WebGPU-powered in-browser LLM inference (e.g. `SmolLM2-1.7B` / `Llama-3.2-1B`). For devices without WebGPU support or when offline/unloaded, an automatic **Construction NLP & Regex Heuristic Parser** extracts tracking numbers, dates, action items, categories, and urgency with 100% reliability.
> 2. **Storage Adapters**: Default is `IndexedDBAdapter` (via `dexie` for zero-setup, offline local storage). A fully typed `FirebaseAdapter` placeholder is included for Cloud E2EE synchronization.
> 3. **E2EE Passphrase**: Keys are derived using PBKDF2 (100k iterations, SHA-256) into AES-GCM-256. Passphrase remains in volatile memory / session storage with master backup export/import capabilities.

---

## Proposed System Architecture

```mermaid
flowchart TB
    subgraph UI ["macOS Liquid Glass UI (React + Tailwind CSS + Lucide)"]
        Nav["macOS Title Bar & Unified Sidebar"]
        Dash["Executive Dashboard"]
        Registry["Letter Registry (Grid & Table)"]
        Ingest["Intelligent Ingest Studio"]
        Calendar["Action Calendar & Agenda Tracker"]
        Settings["Role & Security Settings"]
        Detail["Document Viewer & Reply Studio"]
    end

    subgraph CoreEngine ["Local-First Core & In-Memory Services"]
        CryptoService["Web Crypto E2EE (AES-GCM-256 + PBKDF2)"]
        SearchIndex["MiniSearch (In-Memory Decrypted Full-Text Search)"]
        OCRWorker["Document Parser (PDF.js + Tesseract OCR Worker)"]
        LLMWorker["In-Browser WebLLM / Regex Heuristic Fallback"]
    end

    subgraph DataLayer ["Abstracted Storage Layer (DataAdapter)"]
        AdapterInterface["DataAdapter Interface"]
        IDBAdapter["IndexedDBAdapter (Dexie: Letters & Blobs)"]
        FBAdapter["FirebaseAdapter (Firestore + Storage E2EE Sync)"]
    end

    UI --> CoreEngine
    CoreEngine --> DataLayer
    AdapterInterface --> IDBAdapter
    AdapterInterface --> FBAdapter
```

---

## Proposed Changes

### 1. Project Initialization & Dependencies
- Scaffold Vite + React 18/19 + TypeScript.
- Install dependencies:
  - `dexie` (IndexedDB ORM)
  - `minisearch` (Client full-text search)
  - `tesseract.js` (Web worker OCR)
  - `@mlc-ai/web-llm` (WebGPU local LLM)
  - `pdfjs-dist` (Vector PDF rendering & text extraction)
  - `lucide-react` (macOS & system icons)
  - `date-fns` (Date calculations & calendar math)
  - `clsx`, `tailwind-merge` (Styling utilities)
  - `canvas-confetti` (UX celebrations on completing action items)
- Configure Tailwind CSS with glassmorphic tokens (`backdrop-blur`, custom border glows, traffic lights, dark/light theme).
- Configure PWA manifest (`manifest.json`) and service worker offline caching.

---

### 2. Cryptographic Security Engine (`src/services/crypto.ts`)
- `deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey>` using PBKDF2 with SHA-256 and 100,000 rounds.
- `generateSalt(): Uint8Array` & `generateIV(): Uint8Array`.
- `encryptData<T>(data: T, key: CryptoKey): Promise<{ cipherText: string; iv: string; salt: string }>` (AES-GCM-256).
- `decryptData<T>(encrypted: { cipherText: string; iv: string; salt: string }, key: CryptoKey): Promise<T>`.
- `encryptBlob(blob: Blob, key: CryptoKey): Promise<{ encryptedBlob: Blob; iv: string; salt: string }>`.
- `decryptBlob(encryptedBlob: Blob, iv: string, salt: string, key: CryptoKey, mimeType: string): Promise<Blob>`.
- Canary token validation: create and verify encrypted sentinel value to validate entered passphrase without iterating all records.

---

### 3. Data Layer & Storage Adapters (`src/services/storage/`)
- `src/types/letter.ts`: Comprehensive schema matching `LetterRecord`, `EncryptedLetterRecord`, `ActionItem`, `DocumentCategory`, `LetterUrgency`, `LetterStatus`.
- `src/services/storage/DataAdapter.ts`: Abstracted interface with methods:
  - `init(): Promise<void>`
  - `saveDocument(meta: EncryptedLetterRecord, fileBlob?: Blob): Promise<string>`
  - `getDocuments(): Promise<EncryptedLetterRecord[]>`
  - `getDocument(id: string): Promise<EncryptedLetterRecord | null>`
  - `updateDocument(id: string, updates: Partial<EncryptedLetterRecord>): Promise<void>`
  - `deleteDocument(id: string): Promise<void>`
  - `getFileBlob(id: string): Promise<Blob | null>`
  - `saveFileBlob(id: string, blob: Blob): Promise<void>`
  - `clearAll(): Promise<void>`
- `src/services/storage/IndexedDBAdapter.ts`: `Dexie` implementation storing encrypted metadata in `letters` table and binary chunks in `blobs` table.
- `src/services/storage/FirebaseAdapter.ts`: Modular Firestore & Cloud Storage adapter ready for cloud sync.
- `src/services/mockData.ts`: Built-in realistic sample letters (Subcontractor Progress Billings, Structural Engineer Endorsement, Site Inspection Compliance Notice, Environmental Memo) with valid `WC24-XXX` and `VEM24-XXXXX` tracking formats for instant zero-config testing.

---

### 4. Search & Document Ingestion Pipeline (`src/services/`)
- `src/services/searchService.ts`: `MiniSearch` instance holding decrypted records in memory, providing search with field boosting, prefix matching, and term highlights.
- `src/services/ocrService.ts`:
  - Vector PDF text extractor via `pdfjs-dist`.
  - Image / Scanned PDF OCR worker using `tesseract.js` with progress callback.
  - Plain text & docx reader.
- `src/services/webLLMService.ts`:
  - `@mlc-ai/web-llm` engine loader with model caching and memory management.
  - Structured prompt extractor requesting JSON schema:
    ```json
    {
      "category": "Request | Billing | Endorsement | Notice | Compliance | Memo",
      "summary": "Concise summary",
      "required_actions": ["Action 1", "Action 2"],
      "deadline": "YYYY-MM-DD or null",
      "urgency": "Low | Medium | High | Critical",
      "suggested_reply": "Brief recommendation for response"
    }
    ```
  - **Rule-Based Construction NLP Engine**: Instant offline fallback parser detecting tracking numbers (`WC\d{2}-\d{3}`, `VEM\d{2}-\d{5}`), deadlines, key construction action verbs, and urgency levels.

---

### 5. State Management & Hooks (`src/context/` & `src/hooks/`)
- `src/context/AuthCryptoContext.tsx`: Master passphrase lifecycle, lock/unlock state, derived `CryptoKey`, auto-lock timeout, role toggle (`Admin` vs `Staff`).
- `src/context/LetterContext.tsx`: Active storage adapter, list of decrypted letters, CRUD operations, sync status, search query & filters, miniSearch index synchronization.
- `src/hooks/useWebLLM.ts`: WebGPU support check, model download progress, inference runner, error handling.

---

### 6. User Interface & macOS Glass Components (`src/components/`)
- **Layout & Navigation**:
  - `src/components/layout/MacTitleBar.tsx`: Traffic lights (🔴 🟡 🟢), lock status indicator, organization title, active user role badge, quick search shortcut (`Cmd/Ctrl+K`).
  - `src/components/layout/Sidebar.tsx`: Unified translucent sidebar with views: Dashboard, Letter Registry, Ingest Studio, Action Calendar, Settings.
- **Views**:
  - `src/components/dashboard/ExecutiveDashboard.tsx`:
    - Summary metrics: Total Outgoing, Pending VEM Endorsements, Urgent Action Items, Overdue Deadlines.
    - Category distribution chart, monthly volume trend, urgent follow-ups list.
  - `src/components/registry/LetterRegistry.tsx`:
    - Table / Grid cards view toggle.
    - Full-text search with MiniSearch highlighting.
    - Multi-select filters (Type: WC vs VEM, Category, Urgency, Status, Date).
    - Quick actions: View, Mark Complete, Download Decrypted File, Export, Delete.
  - `src/components/ingest/IntelligentIngestModal.tsx`:
    - Drag & drop zone supporting PDF, DOCX, PNG, JPG.
    - Real-time OCR progress indicator.
    - AI parsing progress & JSON result inspector.
    - Interactive split-screen review form (Raw OCR Text vs Extracted Metadata) before encrypting & saving.
  - `src/components/calendar/ActionCalendarView.tsx`:
    - Month grid & Weekly agenda view.
    - Action item badges mapped directly to letter deadlines.
    - Interactive completion check with confetti animation and status update.
  - `src/components/letters/LetterDetailModal.tsx`:
    - Full letter inspector with embedded PDF / Image decrypted preview.
    - Action items checklist with inline editing.
    - AI Reply Generator / Response drafter for construction letters.
  - `src/components/settings/SettingsView.tsx`:
    - Master Passphrase configuration / change key.
    - Role Switcher (`Admin` vs `Staff`).
    - Storage Adapter switcher (`IndexedDB` vs `Firebase Sync`).
    - WebLLM Model manager (download, unload, test inference, clear cache).
    - Backup & Restore (Export encrypted JSON bundle / Import backup).
    - Reset / Seed sample data.

---

## Verification Plan

### Automated Build & Test
1. Execute `npm run build` to verify TypeScript compilation and bundle generation with zero errors.
2. Execute Vite preview or local server to test component rendering.

### End-to-End Verification in Browser
1. **Passphrase & E2EE Flow**:
   - Unlock with passphrase, create sample letters (`WC24-001` and `VEM24-00123`).
   - Inspect IndexedDB to ensure raw content and blobs are encrypted as cipher text in Dexie.
   - Lock and verify UI requires passphrase to decrypt records.
2. **Document Ingestion & OCR**:
   - Upload sample PDF / image document.
   - Test OCR text extraction and AI parsing / fallback parsing.
   - Verify extracted tracking number, summary, urgency, and action items populated in the review form.
3. **Registry & Search**:
   - Perform search using MiniSearch for keywords in decrypted letters.
   - Verify filter by Outgoing (`WC##-###`) vs Incoming (`VEM##-#####`).
4. **Calendar & Action Items**:
   - View actions on the calendar, click checkmark to complete an action item, verify letter status transitions from `Pending Action` to `Completed`.
5. **Backup & Restore**:
   - Export encrypted backup file, clear database, restore from backup, and verify all letters and decrypted contents restore flawlessly.
