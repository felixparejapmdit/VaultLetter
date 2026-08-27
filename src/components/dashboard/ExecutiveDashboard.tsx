import React from 'react';
import {
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ScanLine,
  Calendar,
  Sparkles,
  ShieldCheck,
  Building,
  ChevronRight,
  Download,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';

interface ExecutiveDashboardProps {
  onOpenIngest: () => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ onOpenIngest }) => {
  const {
    letters,
    metrics,
    setSelectedLetter,
    setActiveTab,
    seedMockLetters,
    exportEncryptedVault,
  } = useLetters();

  const urgentLetters = letters.filter(
    (l) => (l.urgency === 'Critical' || l.urgency === 'High') && l.status !== 'Completed'
  );

  const categoryCounts = letters.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] || 0) + 1;
    return acc;
  }, {});

  const totalActions = metrics.completedActionItems + metrics.pendingActionItems;
  const actionPercent = totalActions > 0 ? Math.round((metrics.completedActionItems / totalActions) * 100) : 0;

  const handleExportBackup = async () => {
    const json = await exportEncryptedVault();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VaultLetter_Backup_${new Date().toISOString().split('T')[0]}.vaultletter`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div
        className="glass-card"
        style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.12) 0%, rgba(99, 102, 241, 0.08) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Building size={18} color="var(--accent-cyan)" />
            <h1 style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Letter Dashboard
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Track sent and received letters, upcoming deadlines, and required actions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {letters.length === 0 && (
            <button
              className="glass-button"
              onClick={seedMockLetters}
              style={{ borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan)' }}
            >
              <Sparkles size={14} />
              <span>Load Sample Letters</span>
            </button>
          )}
          <button className="glass-button" onClick={handleExportBackup}>
            <Download size={14} />
            <span>Backup Letters</span>
          </button>
          <button className="glass-button primary" onClick={onOpenIngest}>
            <ScanLine size={14} />
            <span>Add / Scan Letter</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Outgoing WC */}
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Sent Letters
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(59, 130, 246, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowUpRight size={16} color="#60a5fa" />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {metrics.totalOutgoing}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Series: <span className="badge-wc" style={{ fontSize: '10px' }}>WC##-###</span>
          </div>
        </div>

        {/* Incoming VEM */}
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Received Letters
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowDownLeft size={16} color="#34d399" />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {metrics.totalIncoming}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Series: <span className="badge-vem" style={{ fontSize: '10px' }}>VEM##-#####</span>
          </div>
        </div>

        {/* Urgent Attention */}
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Needs Urgent Action
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(244, 63, 94, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={16} color="#f43f5e" />
            </div>
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: metrics.urgentCount > 0 ? 'var(--accent-rose)' : 'var(--text-primary)',
            }}
          >
            {metrics.urgentCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            High priority items
          </div>
        </div>

        {/* Action Item Progress */}
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Tasks Completed
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={16} color="#f59e0b" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
              {actionPercent}%
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              ({metrics.completedActionItems}/{totalActions} done)
            </span>
          </div>
          {/* Progress bar */}
          <div
            style={{
              width: '100%',
              height: '6px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '999px',
              marginTop: '10px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${actionPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f59e0b 0%, #10b981 100%)',
                borderRadius: '999px',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Urgent Action Items & Category Distribution */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
          gap: '24px',
        }}
      >
        {/* Urgent Action Feed */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={17} color="var(--accent-rose)" />
              <h2 style={{ fontSize: '15px', fontWeight: 700 }}>Letters Needing Urgent Attention</h2>
            </div>
            <button
              className="glass-button"
              onClick={() => setActiveTab('registry')}
              style={{ fontSize: '11px', padding: '4px 10px' }}
            >
              <span>View All</span>
              <ChevronRight size={13} />
            </button>
          </div>

          {urgentLetters.length === 0 ? (
            <div
              style={{
                padding: '36px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <ShieldCheck size={32} color="var(--accent-emerald)" />
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                No urgent letters right now!
              </span>
              <span style={{ fontSize: '12px' }}>
                All required actions and deadlines are currently up to date.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {urgentLetters.slice(0, 4).map((letter) => (
                <div
                  key={letter.id}
                  onClick={() => setSelectedLetter(letter)}
                  className="glass-card"
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    borderRadius: '10px',
                    background: 'rgba(15, 23, 42, 0.4)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={letter.type === 'OUTGOING' ? 'badge-wc' : 'badge-vem'}>
                      {letter.trackingNumber}
                    </span>
                    <div>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          maxWidth: '340px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {letter.title}
                      </div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginTop: '2px',
                        }}
                      >
                        <span>{letter.sender}</span>
                        {letter.deadline && (
                          <span style={{ color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <Clock size={11} /> Due: {letter.deadline}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      className={`badge-urgency-${letter.urgency.toLowerCase()}`}
                      style={{ fontSize: '10px' }}
                    >
                      {letter.urgency}
                    </span>
                    <ChevronRight size={15} color="var(--text-muted)" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Breakdown & Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Category Breakdown */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>
              Letters by Category
            </h2>
            {Object.keys(categoryCounts).length === 0 ? (
              <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                No letters recorded yet. Add your first letter to see categories here.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {Object.entries(categoryCounts).map(([cat, count]) => {
                  const pct = Math.round((count / (letters.length || 1)) * 100);
                  return (
                    <div key={cat}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          marginBottom: '4px',
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{cat}</span>
                        <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: '5px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '999px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background:
                              cat === 'Endorsement'
                                ? 'var(--accent-emerald)'
                                : cat === 'Compliance'
                                ? 'var(--accent-rose)'
                                : cat === 'Billing'
                                ? 'var(--accent-blue)'
                                : 'var(--accent-cyan)',
                            borderRadius: '999px',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>
              Quick Shortcuts
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                className="glass-button"
                onClick={() => setActiveTab('calendar')}
                style={{ padding: '12px', flexDirection: 'column', gap: '6px', height: 'auto' }}
              >
                <Calendar size={18} color="var(--accent-cyan)" />
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Tasks Calendar</span>
              </button>

              <button
                className="glass-button"
                onClick={() => setActiveTab('registry')}
                style={{ padding: '12px', flexDirection: 'column', gap: '6px', height: 'auto' }}
              >
                <FileText size={18} color="var(--accent-indigo)" />
                <span style={{ fontSize: '12px', fontWeight: 600 }}>All Letters</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
