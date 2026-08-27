import { CanaryToken, EncryptedBlobRecord, EncryptedLetterRecord } from '../../types/letter';

export interface DataAdapter {
  init(): Promise<void>;
  saveCanary(canary: CanaryToken): Promise<void>;
  getCanary(): Promise<CanaryToken | null>;
  saveDocument(doc: EncryptedLetterRecord): Promise<void>;
  getDocuments(): Promise<EncryptedLetterRecord[]>;
  getDocument(id: string): Promise<EncryptedLetterRecord | null>;
  updateDocument(id: string, updates: Partial<EncryptedLetterRecord>): Promise<void>;
  deleteDocument(id: string): Promise<void>;
  saveBlob(blobRecord: EncryptedBlobRecord): Promise<void>;
  getBlob(letterId: string): Promise<EncryptedBlobRecord | null>;
  deleteBlob(letterId: string): Promise<void>;
  clearAll(): Promise<void>;
}
