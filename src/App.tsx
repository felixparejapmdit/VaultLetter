import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Plus,
  CalendarCheck,
  Settings,
} from 'lucide-react';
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
  const { activeTab, setActiveTab } = useLetters();
  const [isIngestOpen, setIsIngestOpen] = useState(false);

  if (!isUnlocked) {
    return <VaultLockScreen />;
  }

  return (
    <div className="mac-window">
      {/* Top macOS Title Bar */}
      <MacTitleBar onOpenIngest={() => setIsIngestOpen(true)} />

      {/* Main Body Layout */}
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 52px)', position: 'relative' }}>
        {/* Left Sidebar (Desktop) */}
        <Sidebar onOpenIngest={() => setIsIngestOpen(true)} />

        {/* Content Area */}
        <main
          className="main-content-scroll"
          style={{
            flex: 1,
            overflowY: 'auto',
            maxHeight: 'calc(100vh - 52px)',
            width: '100%',
          }}
        >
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

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav className="mobile-bottom-nav">
        <button
          className={`mobile-bottom-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>

        <button
          className={`mobile-bottom-item ${activeTab === 'registry' ? 'active' : ''}`}
          onClick={() => setActiveTab('registry')}
        >
          <FileText size={20} />
          <span>Letters</span>
        </button>

        <button
          className="mobile-bottom-item primary-action"
          onClick={() => setIsIngestOpen(true)}
          title="Add New Letter"
        >
          <Plus size={24} />
        </button>

        <button
          className={`mobile-bottom-item ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <CalendarCheck size={20} />
          <span>Tasks</span>
        </button>

        <button
          className={`mobile-bottom-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </nav>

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
