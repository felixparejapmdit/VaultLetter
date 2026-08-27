import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { CanaryToken, UserRole } from '../types/letter';
import { createCanary, deriveKey, generateSalt, verifyCanary } from '../services/crypto';
import { DataAdapter } from '../services/storage/DataAdapter';
import { IndexedDBAdapter } from '../services/storage/IndexedDBAdapter';

interface AuthCryptoContextType {
  isUnlocked: boolean;
  hasInitializedVault: boolean;
  activeKey: CryptoKey | null;
  activeSalt: Uint8Array | null;
  userRole: UserRole;
  adapter: DataAdapter;
  setUserRole: (role: UserRole) => void;
  setupVault: (passphrase: string) => Promise<void>;
  unlockVault: (passphrase: string) => Promise<boolean>;
  lockVault: () => void;
  changePassphrase: (oldPass: string, newPass: string) => Promise<boolean>;
  canary: CanaryToken | null;
}

const AuthCryptoContext = createContext<AuthCryptoContextType | undefined>(undefined);

const defaultAdapter = new IndexedDBAdapter();

export const AuthCryptoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [hasInitializedVault, setHasInitializedVault] = useState<boolean>(false);
  const [activeKey, setActiveKey] = useState<CryptoKey | null>(null);
  const [activeSalt, setActiveSalt] = useState<Uint8Array | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('Admin');
  const [canary, setCanary] = useState<CanaryToken | null>(null);
  const [adapter] = useState<DataAdapter>(defaultAdapter);

  // Initialize storage adapter and check if vault is already set up
  useEffect(() => {
    async function checkInit() {
      try {
        await adapter.init();
        const storedCanary = await adapter.getCanary();
        if (storedCanary) {
          setCanary(storedCanary);
          setHasInitializedVault(true);
        } else {
          setHasInitializedVault(false);
        }
      } catch (err) {
        console.error('Error initializing storage adapter:', err);
      }
    }
    checkInit();
  }, [adapter]);

  // Setup vault with a new master passphrase
  const setupVault = useCallback(
    async (passphrase: string): Promise<void> => {
      const salt = generateSalt(16);
      const key = await deriveKey(passphrase, salt);
      const newCanary = await createCanary(key, salt);
      await adapter.saveCanary(newCanary);
      setCanary(newCanary);
      setActiveKey(key);
      setActiveSalt(salt);
      setIsUnlocked(true);
      setHasInitializedVault(true);
    },
    [adapter]
  );

  // Unlock existing vault
  const unlockVault = useCallback(
    async (passphrase: string): Promise<boolean> => {
      try {
        let currentCanary = canary;
        if (!currentCanary) {
          currentCanary = await adapter.getCanary();
        }
        if (!currentCanary) return false;

        // Decode salt from canary token
        const salt = new Uint8Array(
          window
            .atob(currentCanary.salt)
            .split('')
            .map((c) => c.charCodeAt(0))
        );

        const key = await deriveKey(passphrase, salt);
        const isValid = await verifyCanary(currentCanary, key);

        if (isValid) {
          setActiveKey(key);
          setActiveSalt(salt);
          setIsUnlocked(true);
          return true;
        }
        return false;
      } catch (err) {
        console.error('Unlock error:', err);
        return false;
      }
    },
    [adapter, canary]
  );

  // Lock the vault immediately
  const lockVault = useCallback(() => {
    setActiveKey(null);
    setActiveSalt(null);
    setIsUnlocked(false);
  }, []);

  // Change master passphrase and update canary
  const changePassphrase = useCallback(
    async (oldPass: string, newPass: string): Promise<boolean> => {
      const unlocked = await unlockVault(oldPass);
      if (!unlocked) return false;

      const newSalt = generateSalt(16);
      const newKey = await deriveKey(newPass, newSalt);
      const newCanary = await createCanary(newKey, newSalt);

      await adapter.saveCanary(newCanary);
      setCanary(newCanary);
      setActiveKey(newKey);
      setActiveSalt(newSalt);
      return true;
    },
    [adapter, unlockVault]
  );

  return (
    <AuthCryptoContext.Provider
      value={{
        isUnlocked,
        hasInitializedVault,
        activeKey,
        activeSalt,
        userRole,
        adapter,
        setUserRole,
        setupVault,
        unlockVault,
        lockVault,
        changePassphrase,
        canary,
      }}
    >
      {children}
    </AuthCryptoContext.Provider>
  );
};

export const useAuthCrypto = () => {
  const context = useContext(AuthCryptoContext);
  if (!context) {
    throw new Error('useAuthCrypto must be used within an AuthCryptoProvider');
  }
  return context;
};
