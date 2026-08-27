import React, { useState } from 'react';
import {
  Shield,
  Key,
  Database,
  Download,
  Upload,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useAuthCrypto } from '../../context/AuthCryptoContext';
import { useLetters } from '../../context/LetterContext';

export const SettingsView: React.FC = () => {
  const { changePassphrase } = useAuthCrypto();
  const { seedMockLetters, exportEncryptedVault, importEncryptedVault } = useLetters();

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passStatus, setPassStatus] = useState<{ msg: string; success: boolean } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPass || !newPass) {
      setPassStatus({ msg: 'Please enter both current and new passwords.', success: false });
      return;
    }
    if (newPass !== confirmPass) {
      setPassStatus({ msg: 'New password confirmation does not match.', success: false });
      return;
    }

    try {
      const ok = await changePassphrase(oldPass, newPass);
      if (ok) {
        setPassStatus({ msg: 'Password changed successfully!', success: true });
        setOldPass('');
        setNewPass('');
        setConfirmPass('');
      } else {
        setPassStatus({ msg: 'Incorrect current password.', success: false });
      }
    } catch {
      setPassStatus({ msg: 'Failed to update password.', success: false });
    }
  };

  const handleExport = async () => {
    const json = await exportEncryptedVault();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VaultLetter_Backup_${new Date().toISOString().split('T')[0]}.vaultletter`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = await importEncryptedVault(content);
        if (ok) {
          alert('Backup successfully restored into your vault!');
        } else {
          alert('Invalid backup file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Settings & Security
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Manage your vault password, create backups, and check your security status.
        </p>
      </div>

      {/* Cryptographic Posture Card */}
      <div
        className="glass-card"
        style={{
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(16, 185, 129, 0.08) 100%)',
          borderColor: 'rgba(6, 182, 212, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <Shield size={20} color="var(--accent-cyan)" />
          <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Vault Protection Status</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            fontSize: '12px',
          }}
        >
          <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>ENCRYPTION</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>AES-256 (Bank-grade)</div>
          </div>

          <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>PASSWORD SECURITY</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>PBKDF2 (100,000 Rounds)</div>
          </div>

          <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>DATA STORAGE</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>Stored locally on device</div>
          </div>

          <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>SECURITY STATUS</div>
            <div style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>Active & Protected</div>
          </div>
        </div>
      </div>

      {/* Change Passphrase Form */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Key size={18} color="var(--accent-amber)" />
          <h2 style={{ fontSize: '15px', fontWeight: 700 }}>Change Vault Password</h2>
        </div>

        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
              CURRENT PASSWORD
            </label>
            <input
              type="password"
              className="glass-input"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              placeholder="Enter current password..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                NEW PASSWORD
              </label>
              <input
                type="password"
                className="glass-input"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Enter new password..."
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                CONFIRM NEW PASSWORD
              </label>
              <input
                type="password"
                className="glass-input"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm new password..."
              />
            </div>
          </div>

          {passStatus && (
            <div
              style={{
                fontSize: '12px',
                color: passStatus.success ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                fontWeight: 600,
              }}
            >
              {passStatus.msg}
            </div>
          )}

          <div>
            <button type="submit" className="glass-button primary" style={{ width: 'auto' }}>
              <Lock size={14} />
              <span>Update Password</span>
            </button>
          </div>
        </form>
      </div>

      {/* Backup & Sample Data */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Database size={18} color="var(--accent-indigo)" />
          <h2 style={{ fontSize: '15px', fontWeight: 700 }}>Backups & Sample Letters</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          {/* Export Bundle */}
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '2px' }}>
                Download Backup
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Save a secure backup copy of all your letters to your computer.
              </div>
            </div>
            <button className="glass-button" onClick={handleExport}>
              <Download size={14} />
              <span>Download Backup</span>
            </button>
          </div>

          {/* Import Bundle */}
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '2px' }}>
                Restore Backup
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Restore letters from a previously saved backup file.
              </div>
            </div>
            <label className="glass-button" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>Choose Backup File</span>
              <input type="file" accept=".json,.vaultletter" onChange={handleImportFile} style={{ display: 'none' }} />
            </label>
          </div>

          {/* Seed Mock Letters */}
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '2px' }}>
                Sample Letters
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Load 6 sample construction letters to test out all features.
              </div>
            </div>
            <button className="glass-button" onClick={seedMockLetters}>
              <Sparkles size={14} />
              <span>Load Sample Letters</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
