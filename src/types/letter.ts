export type LetterType = 'OUTGOING' | 'INCOMING';

export type DocumentCategory =
  | 'Request'
  | 'Billing'
  | 'Endorsement'
  | 'Notice'
  | 'Compliance'
  | 'Memo'
  | 'Site Inspection'
  | 'Subcontractor'
  | 'Variation Order';

export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type LetterStatus =
  | 'Draft'
  | 'Sent'
  | 'Pending Action'
  | 'In Progress'
  | 'Completed'
  | 'Archived';

export interface ActionItem {
  id: string;
  title: string;
  assignedTo?: string;
  dueDate?: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
}

export interface LetterRecord {
  id: string;
  trackingNumber: string; // e.g. WC24-041 or VEM24-00891
  type: LetterType;
  title: string;
  sender: string;
  recipient: string;
  category: DocumentCategory;
  date: string; // YYYY-MM-DD
  deadline?: string; // YYYY-MM-DD
  urgency: UrgencyLevel;
  status: LetterStatus;
  summary: string;
  content: string; // full OCR or typed content
  actionItems: ActionItem[];
  suggestedReply?: string;
  tags: string[];
  hasAttachment: boolean;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedPayload {
  cipherText: string;
  iv: string;
  salt: string;
}

export interface EncryptedLetterRecord {
  id: string;
  trackingNumber: string; // Stored in plain or indexed for query efficiency
  type: LetterType;
  encryptedPayload: EncryptedPayload;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedBlobRecord {
  id: string;
  letterId: string;
  encryptedBlob: Blob;
  iv: string;
  mimeType: string;
  name: string;
  size: number;
  createdAt: string;
}

export interface CanaryToken {
  cipherText: string;
  iv: string;
  salt: string;
}

export type UserRole = 'Admin' | 'Staff';
export type StorageMode = 'indexeddb' | 'firebase';
export type ViewTab = 'dashboard' | 'registry' | 'ingest' | 'calendar' | 'settings';

export interface ExtractedLetterMetadata {
  trackingNumber: string;
  type: LetterType;
  title: string;
  sender: string;
  recipient: string;
  category: DocumentCategory;
  date: string;
  deadline?: string;
  urgency: UrgencyLevel;
  summary: string;
  actionItems: Array<{ title: string; dueDate?: string }>;
  suggestedReply?: string;
  tags: string[];
  rawText: string;
}
