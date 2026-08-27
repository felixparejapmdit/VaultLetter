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
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--glass-border)',
        zIndex: 40,
      }}
    >
      {/* Left: macOS Traffic Lights & Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
          flex: '0 1 360px',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <Search
          size={15}
          style={{
            position: 'absolute',
            left: '12px',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="Search any letter, number, or topic..."
          value={filters.searchQuery}
          onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
          className="glass-input"
          style={{
            paddingLeft: '34px',
            paddingRight: '12px',
            height: '32px',
            fontSize: '12px',
          }}
        />
      </div>

      {/* Right: Role, Theme, New Letter Button & Lock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Role Switcher */}
        <button
          className="glass-button"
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

        {/* Add Letter Action */}
        <button
          className="glass-button primary"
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
          <span style={{ color: isUnlocked ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {isUnlocked ? 'Unlocked' : 'Locked'}
          </span>
        </button>
      </div>
    </header>
  );
};
