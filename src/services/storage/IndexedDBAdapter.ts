import Dexie, { Table } from 'dexie';
import { CanaryToken, EncryptedBlobRecord, EncryptedLetterRecord } from '../../types/letter';
import { DataAdapter } from './DataAdapter';

interface MetaRecord {
  key: string;
  value: unknown;
}

class VaultLetterDatabase extends Dexie {
  letters!: Table<EncryptedLetterRecord, string>;
  blobs!: Table<EncryptedBlobRecord, string>;
  meta!: Table<MetaRecord, string>;

  constructor() {
    super('VaultLetterDatabase');
    this.version(1).stores({
      letters: '&id, trackingNumber, type, createdAt, updatedAt',
      blobs: '&id, letterId, createdAt',
      meta: '&key',
    });
  }
}

export class IndexedDBAdapter implements DataAdapter {
  private db: VaultLetterDatabase;

  constructor() {
    this.db = new VaultLetterDatabase();
  }

  async init(): Promise<void> {
    if (!this.db.isOpen()) {
      await this.db.open();
    }
  }

  async saveCanary(canary: CanaryToken): Promise<void> {
    await this.db.meta.put({ key: 'canary', value: canary });
  }

  async getCanary(): Promise<CanaryToken | null> {
    const rec = await this.db.meta.get('canary');
    return (rec?.value as CanaryToken) || null;
  }

  async saveDocument(doc: EncryptedLetterRecord): Promise<void> {
    await this.db.letters.put(doc);
  }

  async getDocuments(): Promise<EncryptedLetterRecord[]> {
    return this.db.letters.toArray();
  }

  async getDocument(id: string): Promise<EncryptedLetterRecord | null> {
    const doc = await this.db.letters.get(id);
    return doc || null;
  }

  async updateDocument(id: string, updates: Partial<EncryptedLetterRecord>): Promise<void> {
    await this.db.letters.update(id, updates);
  }

  async deleteDocument(id: string): Promise<void> {
    await this.db.letters.delete(id);
    await this.deleteBlob(id);
  }

  async saveBlob(blobRecord: EncryptedBlobRecord): Promise<void> {
    await this.db.blobs.put(blobRecord);
  }

  async getBlob(letterId: string): Promise<EncryptedBlobRecord | null> {
    const blobRec = await this.db.blobs.where('letterId').equals(letterId).first();
    return blobRec || null;
  }

  async deleteBlob(letterId: string): Promise<void> {
    const blobs = await this.db.blobs.where('letterId').equals(letterId).toArray();
    for (const b of blobs) {
      await this.db.blobs.delete(b.id);
    }
  }

  async clearAll(): Promise<void> {
    await this.db.letters.clear();
    await this.db.blobs.clear();
    await this.db.meta.clear();
  }
}
