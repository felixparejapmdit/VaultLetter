import React, { useState } from 'react';
import { AuthCryptoProvider, useAuthCrypto } from './context/AuthCryptoContext';
import { LetterProvider, useLetters } from './context/LetterContext';
import { MacTitleBar } from './components/layout/MacTitleBar';
import { Sidebar } from './components/layout/Sidebar';
import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { LetterRegistry } from './components/registry/LetterRegistry';
import { ActionCalendarView } from './components/calendar/ActionCalendarView';
import { SettingsView } from './components/settings/SettingsView';
import { IntelligentIngestModal } from './components/ingest/IntelligentIngestModal';
import { LetterDetailModal } from './components/letters/LetterDetailModal';
import { VaultLockScreen } from './components/auth/VaultLockScreen';

const MainLayout: React.FC = () => {
  const { isUnlocked } = useAuthCrypto();
  const { activeTab } = useLetters();
  const [isIngestOpen, setIsIngestOpen] = useState(false);

  if (!isUnlocked) {
    return <VaultLockScreen />;
  }

  return (
    <div className="mac-window">
      {/* Top macOS Title Bar */}
      <MacTitleBar onOpenIngest={() => setIsIngestOpen(true)} />

      {/* Main Body Layout */}
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 52px)' }}>
        {/* Left Sidebar */}
        <Sidebar onOpenIngest={() => setIsIngestOpen(true)} />

        {/* Content Area */}
        <main style={{ flex: 1, overflowY: 'auto', maxHeight: 'calc(100vh - 52px)' }}>
          {activeTab === 'dashboard' && (
            <ExecutiveDashboard onOpenIngest={() => setIsIngestOpen(true)} />
          )}
          {activeTab === 'registry' && (
            <LetterRegistry onOpenIngest={() => setIsIngestOpen(true)} />
          )}
          {activeTab === 'calendar' && <ActionCalendarView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Ingest Modal */}
      <IntelligentIngestModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
      />

      {/* Letter Detail Modal */}
      <LetterDetailModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthCryptoProvider>
      <LetterProvider>
        <MainLayout />
      </LetterProvider>
    </AuthCryptoProvider>
  );
}
