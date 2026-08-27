import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import {
  DocumentCategory,
  EncryptedBlobRecord,
  EncryptedLetterRecord,
  LetterRecord,
  LetterStatus,
  LetterType,
  UrgencyLevel,
  ViewTab,
} from '../types/letter';
import { useAuthCrypto } from './AuthCryptoContext';
import { decryptBlob, decryptData, encryptBlob, encryptData } from '../services/crypto';
import { globalSearchService } from '../services/searchService';
import { INITIAL_MOCK_LETTERS } from '../services/mockData';

export interface LetterFilterState {
  searchQuery: string;
  type: LetterType | 'ALL';
  category: DocumentCategory | 'ALL';
  urgency: UrgencyLevel | 'ALL';
  status: LetterStatus | 'ALL';
}

interface LetterContextType {
  letters: LetterRecord[];
  filteredLetters: LetterRecord[];
  isLoading: boolean;
  selectedLetter: LetterRecord | null;
  activeTab: ViewTab;
  filters: LetterFilterState;
  setActiveTab: (tab: ViewTab) => void;
  setSelectedLetter: (letter: LetterRecord | null) => void;
  setFilters: React.Dispatch<React.SetStateAction<LetterFilterState>>;
  addLetter: (
    letter: Omit<LetterRecord, 'id' | 'createdAt' | 'updatedAt'>,
    file?: File
  ) => Promise<string>;
  updateLetter: (id: string, updates: Partial<LetterRecord>) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  toggleActionItem: (letterId: string, actionId: string) => Promise<void>;
  addActionItem: (letterId: string, title: string, dueDate?: string) => Promise<void>;
  getAttachmentBlob: (letterId: string) => Promise<Blob | null>;
  seedMockLetters: () => Promise<void>;
  exportEncryptedVault: () => Promise<string>;
  importEncryptedVault: (jsonString: string) => Promise<boolean>;
  metrics: {
    totalOutgoing: number;
    totalIncoming: number;
    pendingEndorsements: number;
    urgentCount: number;
    completedActionItems: number;
    pendingActionItems: number;
  };
}

const LetterContext = createContext<LetterContextType | undefined>(undefined);

export const LetterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isUnlocked, activeKey, activeSalt, adapter } = useAuthCrypto();
  const [letters, setLetters] = useState<LetterRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedLetter, setSelectedLetter] = useState<LetterRecord | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [filters, setFilters] = useState<LetterFilterState>({
    searchQuery: '',
    type: 'ALL',
    category: 'ALL',
    urgency: 'ALL',
    status: 'ALL',
  });

  // Load and decrypt all letters when vault is unlocked
  const loadDecryptedLetters = useCallback(async () => {
    if (!isUnlocked || !activeKey) {
      setLetters([]);
      return;
    }

    setIsLoading(true);
    try {
      const encryptedDocs = await adapter.getDocuments();
      const decryptedList: LetterRecord[] = [];

      for (const encDoc of encryptedDocs) {
        try {
          const letter = await decryptData<LetterRecord>(encDoc.encryptedPayload, activeKey);
          decryptedList.push(letter);
        } catch (decryptErr) {
          console.error(`Failed to decrypt letter ${encDoc.id}:`, decryptErr);
        }
      }

      // Sort by date descending
      decryptedList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setLetters(decryptedList);

      // Index in MiniSearch
      globalSearchService.indexLetters(decryptedList);
    } catch (err) {
      console.error('Error loading documents:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isUnlocked, activeKey, adapter]);

  useEffect(() => {
    loadDecryptedLetters();
  }, [loadDecryptedLetters]);

  // Add a new letter with optional attachment
  const addLetter = useCallback(
    async (
      letterData: Omit<LetterRecord, 'id' | 'createdAt' | 'updatedAt'>,
      file?: File
    ): Promise<string> => {
      if (!activeKey || !activeSalt) throw new Error('Vault is locked');

      const id = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      const now = new Date().toISOString();

      const newLetter: LetterRecord = {
        ...letterData,
        id,
        hasAttachment: !!file || letterData.hasAttachment,
        attachmentName: file ? file.name : letterData.attachmentName,
        attachmentType: file ? file.type : letterData.attachmentType,
        attachmentSize: file ? file.size : letterData.attachmentSize,
        createdAt: now,
        updatedAt: now,
      };

      // Encrypt document metadata + payload
      const encryptedPayload = await encryptData(newLetter, activeKey, activeSalt);
      const encryptedDoc: EncryptedLetterRecord = {
        id,
        trackingNumber: newLetter.trackingNumber,
        type: newLetter.type,
        encryptedPayload,
        createdAt: now,
        updatedAt: now,
      };

      await adapter.saveDocument(encryptedDoc);

      // Encrypt and store attachment blob if present
      if (file) {
        const { encryptedBlob, iv } = await encryptBlob(file, activeKey);
        const blobRecord: EncryptedBlobRecord = {
          id: `blob-${id}`,
          letterId: id,
          encryptedBlob,
          iv,
          mimeType: file.type || 'application/octet-stream',
          name: file.name,
          size: file.size,
          createdAt: now,
        };
        await adapter.saveBlob(blobRecord);
      }

      setLetters((prev) => {
        const updated = [newLetter, ...prev];
        globalSearchService.addOrUpdate(newLetter);
        return updated;
      });

      return id;
    },
    [activeKey, activeSalt, adapter]
  );

  // Update an existing letter
  const updateLetter = useCallback(
    async (id: string, updates: Partial<LetterRecord>): Promise<void> => {
      if (!activeKey || !activeSalt) throw new Error('Vault is locked');

      const target = letters.find((l) => l.id === id);
      if (!target) return;

      const now = new Date().toISOString();
      const updatedLetter: LetterRecord = {
        ...target,
        ...updates,
        updatedAt: now,
      };

      const encryptedPayload = await encryptData(updatedLetter, activeKey, activeSalt);
      const encryptedDoc: EncryptedLetterRecord = {
        id,
        trackingNumber: updatedLetter.trackingNumber,
        type: updatedLetter.type,
        encryptedPayload,
        createdAt: target.createdAt,
        updatedAt: now,
      };

      await adapter.saveDocument(encryptedDoc);

      setLetters((prev) => {
        const next = prev.map((l) => (l.id === id ? updatedLetter : l));
        globalSearchService.addOrUpdate(updatedLetter);
        return next;
      });

      if (selectedLetter?.id === id) {
        setSelectedLetter(updatedLetter);
      }
    },
    [activeKey, activeSalt, adapter, letters, selectedLetter]
  );

  // Delete a letter
  const deleteLetter = useCallback(
    async (id: string): Promise<void> => {
      await adapter.deleteDocument(id);
      globalSearchService.remove(id);
      setLetters((prev) => prev.filter((l) => l.id !== id));
      if (selectedLetter?.id === id) {
        setSelectedLetter(null);
      }
    },
    [adapter, selectedLetter]
  );

  // Toggle completion of an action item
  const toggleActionItem = useCallback(
    async (letterId: string, actionId: string): Promise<void> => {
      const letter = letters.find((l) => l.id === letterId);
      if (!letter) return;

      const updatedActions = letter.actionItems.map((act) => {
        if (act.id === actionId) {
          const nextCompleted = !act.completed;
          return {
            ...act,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return act;
      });

      // Auto update status if all items are completed
      const allDone = updatedActions.every((a) => a.completed);
      const newStatus: LetterStatus = allDone && updatedActions.length > 0 ? 'Completed' : letter.status;

      await updateLetter(letterId, {
        actionItems: updatedActions,
        status: newStatus,
      });
    },
    [letters, updateLetter]
  );

  // Add action item inline
  const addActionItem = useCallback(
    async (letterId: string, title: string, dueDate?: string): Promise<void> => {
      const letter = letters.find((l) => l.id === letterId);
      if (!letter) return;

      const newAction = {
        id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title,
        dueDate,
        completed: false,
      };

      await updateLetter(letterId, {
        actionItems: [...letter.actionItems, newAction],
      });
    },
    [letters, updateLetter]
  );

  // Retrieve decrypted attachment
  const getAttachmentBlob = useCallback(
    async (letterId: string): Promise<Blob | null> => {
      if (!activeKey) return null;
      const blobRec = await adapter.getBlob(letterId);
      if (!blobRec) return null;

      try {
        return await decryptBlob(blobRec.encryptedBlob, blobRec.iv, activeKey, blobRec.mimeType);
      } catch (err) {
        console.error('Failed to decrypt attachment:', err);
        return null;
      }
    },
    [activeKey, adapter]
  );

  // Seed sample construction letters
  const seedMockLetters = useCallback(async (): Promise<void> => {
    if (!activeKey || !activeSalt) throw new Error('Vault is locked');

    for (const mockLetter of INITIAL_MOCK_LETTERS) {
      const encryptedPayload = await encryptData(mockLetter, activeKey, activeSalt);
      const encDoc: EncryptedLetterRecord = {
        id: mockLetter.id,
        trackingNumber: mockLetter.trackingNumber,
        type: mockLetter.type,
        encryptedPayload,
        createdAt: mockLetter.createdAt,
        updatedAt: mockLetter.updatedAt,
      };
      await adapter.saveDocument(encDoc);
    }
    await loadDecryptedLetters();
  }, [activeKey, activeSalt, adapter, loadDecryptedLetters]);

  // Export encrypted vault bundle
  const exportEncryptedVault = useCallback(async (): Promise<string> => {
    const docs = await adapter.getDocuments();
    const canary = await adapter.getCanary();
    const bundle = {
      app: 'VaultLetter PWA',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      canary,
      documents: docs,
    };
    return JSON.stringify(bundle, null, 2);
  }, [adapter]);

  // Import encrypted vault bundle
  const importEncryptedVault = useCallback(
    async (jsonString: string): Promise<boolean> => {
      try {
        const bundle = JSON.parse(jsonString);
        if (!bundle.documents || !Array.isArray(bundle.documents)) {
          return false;
        }

        if (bundle.canary) {
          await adapter.saveCanary(bundle.canary);
        }

        for (const doc of bundle.documents) {
          await adapter.saveDocument(doc);
        }

        await loadDecryptedLetters();
        return true;
      } catch (e) {
        console.error('Import error:', e);
        return false;
      }
    },
    [adapter, loadDecryptedLetters]
  );

  // Filtered Letters Computation
  const filteredLetters = useMemo(() => {
    let result = [...letters];

    // MiniSearch Full-Text Filter
    if (filters.searchQuery.trim()) {
      const matchIds = globalSearchService.search(filters.searchQuery);
      result = result.filter((l) => matchIds.includes(l.id));
    }

    // Type filter
    if (filters.type !== 'ALL') {
      result = result.filter((l) => l.type === filters.type);
    }

    // Category filter
    if (filters.category !== 'ALL') {
      result = result.filter((l) => l.category === filters.category);
    }

    // Urgency filter
    if (filters.urgency !== 'ALL') {
      result = result.filter((l) => l.urgency === filters.urgency);
    }

    // Status filter
    if (filters.status !== 'ALL') {
      result = result.filter((l) => l.status === filters.status);
    }

    return result;
  }, [letters, filters]);

  // Metrics computation
  const metrics = useMemo(() => {
    let totalOutgoing = 0;
    let totalIncoming = 0;
    let pendingEndorsements = 0;
    let urgentCount = 0;
    let completedActionItems = 0;
    let pendingActionItems = 0;

    letters.forEach((l) => {
      if (l.type === 'OUTGOING') totalOutgoing++;
      if (l.type === 'INCOMING') totalIncoming++;
      if (l.category === 'Endorsement' && l.status !== 'Completed') pendingEndorsements++;
      if ((l.urgency === 'Critical' || l.urgency === 'High') && l.status !== 'Completed') {
        urgentCount++;
      }

      l.actionItems.forEach((act) => {
        if (act.completed) completedActionItems++;
        else pendingActionItems++;
      });
    });

    return {
      totalOutgoing,
      totalIncoming,
      pendingEndorsements,
      urgentCount,
      completedActionItems,
      pendingActionItems,
    };
  }, [letters]);

  return (
    <LetterContext.Provider
      value={{
        letters,
        filteredLetters,
        isLoading,
        selectedLetter,
        activeTab,
        filters,
        setActiveTab,
        setSelectedLetter,
        setFilters,
        addLetter,
        updateLetter,
        deleteLetter,
        toggleActionItem,
        addActionItem,
        getAttachmentBlob,
        seedMockLetters,
        exportEncryptedVault,
        importEncryptedVault,
        metrics,
      }}
    >
      {children}
    </LetterContext.Provider>
  );
};

export const useLetters = () => {
  const context = useContext(LetterContext);
  if (!context) {
    throw new Error('useLetters must be used within a LetterProvider');
  }
  return context;
};
