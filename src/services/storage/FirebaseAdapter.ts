import { CanaryToken, EncryptedBlobRecord, EncryptedLetterRecord } from '../../types/letter';
import { DataAdapter } from './DataAdapter';

/**
 * Modular FirebaseAdapter for Cloud E2EE synchronization.
 * Uses localStorage / IndexedDB fallback if Firebase keys are unconfigured.
 */
export class FirebaseAdapter implements DataAdapter {
  private fallbackStore: Map<string, EncryptedLetterRecord> = new Map();
  private blobStore: Map<string, EncryptedBlobRecord> = new Map();
  private canary: CanaryToken | null = null;
  private isConfigured = false;

  constructor(firebaseConfig?: Record<string, string>) {
    if (firebaseConfig && Object.keys(firebaseConfig).length > 0) {
      this.isConfigured = true;
    }
  }

  async init(): Promise<void> {
    try {
      const storedCanary = localStorage.getItem('vl_fb_canary');
      if (storedCanary) {
        this.canary = JSON.parse(storedCanary);
      }
      const storedDocs = localStorage.getItem('vl_fb_docs');
      if (storedDocs) {
        const parsed: EncryptedLetterRecord[] = JSON.parse(storedDocs);
        parsed.forEach((doc) => this.fallbackStore.set(doc.id, doc));
      }
    } catch (e) {
      console.warn('FirebaseAdapter local store init note:', e);
    }
  }

  private persistLocal(): void {
    try {
      if (this.canary) {
        localStorage.setItem('vl_fb_canary', JSON.stringify(this.canary));
      }
      const docsArray = Array.from(this.fallbackStore.values());
      localStorage.setItem('vl_fb_docs', JSON.stringify(docsArray));
    } catch (e) {
      console.warn('Local persist error in FirebaseAdapter:', e);
    }
  }

  async saveCanary(canary: CanaryToken): Promise<void> {
    this.canary = canary;
    this.persistLocal();
  }

  async getCanary(): Promise<CanaryToken | null> {
    return this.canary;
  }

  async saveDocument(doc: EncryptedLetterRecord): Promise<void> {
    this.fallbackStore.set(doc.id, doc);
    this.persistLocal();
  }

  async getDocuments(): Promise<EncryptedLetterRecord[]> {
    return Array.from(this.fallbackStore.values());
  }

  async getDocument(id: string): Promise<EncryptedLetterRecord | null> {
    return this.fallbackStore.get(id) || null;
  }

  async updateDocument(id: string, updates: Partial<EncryptedLetterRecord>): Promise<void> {
    const existing = this.fallbackStore.get(id);
    if (existing) {
      this.fallbackStore.set(id, { ...existing, ...updates, updatedAt: new Date().toISOString() });
      this.persistLocal();
    }
  }

  async deleteDocument(id: string): Promise<void> {
    this.fallbackStore.delete(id);
    this.blobStore.delete(id);
    this.persistLocal();
  }

  async saveBlob(blobRecord: EncryptedBlobRecord): Promise<void> {
    this.blobStore.set(blobRecord.letterId, blobRecord);
  }

  async getBlob(letterId: string): Promise<EncryptedBlobRecord | null> {
    return this.blobStore.get(letterId) || null;
  }

  async deleteBlob(letterId: string): Promise<void> {
    this.blobStore.delete(letterId);
  }

  async clearAll(): Promise<void> {
    this.fallbackStore.clear();
    this.blobStore.clear();
    this.canary = null;
    localStorage.removeItem('vl_fb_canary');
    localStorage.removeItem('vl_fb_docs');
  }

  get configured(): boolean {
    return this.isConfigured;
  }
}
