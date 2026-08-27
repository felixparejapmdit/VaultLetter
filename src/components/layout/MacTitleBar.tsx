import React from 'react';
import {
  Shield,
  Lock,
  Search,
  Plus,
  Moon,
  Sun,
  Building2,
} from 'lucide-react';
import { useAuthCrypto } from '../../context/AuthCryptoContext';
import { useLetters } from '../../context/LetterContext';

interface MacTitleBarProps {
  onOpenIngest: () => void;
}

export const MacTitleBar: React.FC<MacTitleBarProps> = ({ onOpenIngest }) => {
  const { isUnlocked, lockVault, userRole, setUserRole } = useAuthCrypto();
  const { filters, setFilters } = useLetters();
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const toggleRole = () => {
    setUserRole(userRole === 'Admin' ? 'Staff' : 'Admin');
  };

  return (
    <header
      className="glass-panel"
      style={{
        height: '52px',
        padding: '0 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--glass-border)',
        zIndex: 40,
        gap: '12px',
      }}
    >
      {/* Left: macOS Traffic Lights & Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div
            className="mac-traffic-dot red"
            onClick={lockVault}
            title="Lock Vault"
          />
          <div
            className="mac-traffic-dot yellow"
            onClick={toggleTheme}
            title="Change Theme (Dark / Light)"
          />
          <div
            className="mac-traffic-dot green"
            onClick={onOpenIngest}
            title="Add New Letter"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-glow-cyan)',
              flexShrink: 0,
            }}
          >
            <Shield size={16} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: 800, fontSize: '15px', letterSpacing: '-0.02em' }}>
                VaultLetter
              </span>
              <span
                className="desktop-only"
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: 'rgba(6, 182, 212, 0.15)',
                  color: 'var(--accent-cyan)',
                  border: '1px solid rgba(6, 182, 212, 0.3)',
                }}
              >
                Private Vault
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div
        style={{
          flex: '1 1 280px',
          maxWidth: '360px',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <Search
          size={14}
          style={{
            position: 'absolute',
            left: '10px',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="Search letters..."
          value={filters.searchQuery}
          onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
          className="glass-input"
          style={{
            paddingLeft: '32px',
            paddingRight: '10px',
            height: '32px',
            fontSize: '12px',
          }}
        />
      </div>

      {/* Right: Role, Theme, New Letter Button & Lock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {/* Role Switcher */}
        <button
          className="glass-button desktop-only"
          onClick={toggleRole}
          title="Switch view between Admin and Staff"
          style={{ padding: '4px 10px', height: '32px', fontSize: '12px' }}
        >
          <Building2 size={13} color="var(--accent-cyan)" />
          <span>Role:</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{userRole}</span>
        </button>

        {/* Theme Button */}
        <button
          className="glass-button"
          onClick={toggleTheme}
          title="Switch Dark / Light mode"
          style={{ width: '32px', height: '32px', padding: 0 }}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Add Letter Action (Desktop) */}
        <button
          className="glass-button primary desktop-only"
          onClick={onOpenIngest}
          style={{ height: '32px', padding: '0 12px', fontSize: '12px' }}
        >
          <Plus size={14} />
          <span>New Letter</span>
        </button>

        {/* Lock Button */}
        <button
          className="glass-button"
          onClick={lockVault}
          title="Lock letters now"
          style={{
            height: '32px',
            padding: '0 10px',
            fontSize: '12px',
            borderColor: isUnlocked ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)',
          }}
        >
          <Lock size={13} color={isUnlocked ? 'var(--accent-emerald)' : 'var(--accent-rose)'} />
          <span className="desktop-only" style={{ color: isUnlocked ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {isUnlocked ? 'Unlocked' : 'Locked'}
          </span>
        </button>
      </div>
    </header>
  );
};
