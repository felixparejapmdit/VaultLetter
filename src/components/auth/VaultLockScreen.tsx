import React, { useState } from 'react';
import { Shield, Lock, Key, Eye, EyeOff } from 'lucide-react';
import { useAuthCrypto } from '../../context/AuthCryptoContext';

export const VaultLockScreen: React.FC = () => {
  const { hasInitializedVault, unlockVault, setupVault } = useAuthCrypto();

  const [passphrase, setPassphrase] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUnlock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!passphrase.trim()) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const success = await unlockVault(passphrase);
      if (!success) {
        setError('Incorrect password. Please try again.');
      }
    } catch {
      setError('Could not unlock. Please check your password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) {
      setError('Please create a password.');
      return;
    }
    if (passphrase !== confirmPass) {
      setError('Passwords do not match. Please re-type them.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await setupVault(passphrase);
    } catch (err) {
      console.error(err);
      setError('Could not set up vault. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--bg-app)',
        backgroundImage: 'var(--bg-gradient)',
      }}
    >
      <div
        className="glass-card animate-slide-up"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '36px 32px',
          borderRadius: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          boxShadow: 'var(--shadow-glass)',
        }}
      >
        {/* App Logo & Shield */}
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow-cyan)',
            marginBottom: '20px',
          }}
        >
          <Shield size={34} color="#ffffff" />
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
          VaultLetter
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '24px' }}>
          {hasInitializedVault
            ? 'Your letters are locked and safe. Enter your password to view them.'
            : 'Welcome! Create a password to protect your letters on this device.'}
        </p>

        {/* Form */}
        <form
          onSubmit={hasInitializedVault ? handleUnlock : handleSetup}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={hasInitializedVault ? 'Enter your password' : 'Create a password'}
              className="glass-input"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              style={{
                paddingRight: '40px',
                height: '44px',
                fontSize: '14px',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {!hasInitializedVault && (
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Confirm your password"
              className="glass-input"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              style={{ height: '44px', fontSize: '14px' }}
            />
          )}

          {error && (
            <div
              style={{
                fontSize: '12px',
                color: 'var(--accent-rose)',
                fontWeight: 600,
                textAlign: 'left',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="glass-button primary"
            style={{ height: '44px', fontSize: '14px', marginTop: '6px' }}
          >
            <Lock size={15} />
            <span>
              {isSubmitting
                ? 'Unlocking...'
                : hasInitializedVault
                ? 'Unlock My Letters'
                : 'Create Password & Start'}
            </span>
          </button>
        </form>

        {/* Security footnote */}
        <div
          style={{
            marginTop: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          <Key size={12} color="var(--accent-cyan)" />
          <span>Protected safely on this device</span>
        </div>
      </div>
    </div>
  );
};
