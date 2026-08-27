import React from 'react';
import {
  LayoutDashboard,
  FileText,
  ScanLine,
  CalendarCheck,
  Settings,
  Database,
  ArrowUpRight,
  ArrowDownLeft,
  AlertTriangle,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';
import { ViewTab } from '../../types/letter';

interface SidebarProps {
  onOpenIngest: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenIngest }) => {
  const { activeTab, setActiveTab, letters, metrics } = useLetters();

  const navItems: Array<{
    id: ViewTab;
    label: string;
    icon: React.ComponentType<{ size?: number; color?: string; className?: string }>;
    badge?: number;
    badgeColor?: string;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'registry',
      label: 'All Letters',
      icon: FileText,
      badge: letters.length,
      badgeColor: 'var(--accent-cyan)',
    },
    {
      id: 'ingest',
      label: 'Add / Scan Letter',
      icon: ScanLine,
    },
    {
      id: 'calendar',
      label: 'Tasks & Dates',
      icon: CalendarCheck,
      badge: metrics.pendingActionItems,
      badgeColor: metrics.pendingActionItems > 0 ? 'var(--accent-amber)' : undefined,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
    },
  ];

  return (
    <aside
      className="glass-panel desktop-sidebar"
      style={{
        width: '240px',
        borderRight: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 12px',
        flexShrink: 0,
      }}
    >
      {/* Navigation Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            padding: '4px 10px 8px 10px',
            letterSpacing: '0.05em',
          }}
        >
          Menu
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'ingest') {
                  onOpenIngest();
                } else {
                  setActiveTab(item.id);
                }
              }}
              className="glass-button"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '9px 12px',
                background: isActive ? 'var(--glass-card-active)' : 'transparent',
                borderColor: isActive ? 'var(--accent-cyan)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500,
                borderRadius: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon
                  size={16}
                  color={isActive ? 'var(--accent-cyan)' : 'var(--text-muted)'}
                />
                <span style={{ fontSize: '13px' }}>{item.label}</span>
              </div>

              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    background: item.badgeColor ? `${item.badgeColor}22` : 'rgba(255,255,255,0.1)',
                    color: item.badgeColor || 'var(--text-secondary)',
                    border: `1px solid ${item.badgeColor ? `${item.badgeColor}44` : 'rgba(255,255,255,0.2)'}`,
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Summary Card */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div
          className="glass-card"
          style={{
            padding: '12px',
            borderRadius: '12px',
            background: 'rgba(10, 15, 26, 0.4)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
              SUMMARY
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: 'var(--accent-emerald)',
                }}
              />
              <span style={{ fontSize: '10px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                Protected
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                <ArrowUpRight size={13} color="var(--accent-blue)" />
                <span>Sent Letters (WC)</span>
              </div>
              <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {metrics.totalOutgoing}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                <ArrowDownLeft size={13} color="var(--accent-emerald)" />
                <span>Received (VEM)</span>
              </div>
              <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {metrics.totalIncoming}
              </span>
            </div>

            {metrics.urgentCount > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-rose)' }}>
                  <AlertTriangle size={13} />
                  <span>Needs Attention</span>
                </div>
                <span
                  style={{
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--accent-rose)',
                  }}
                >
                  {metrics.urgentCount}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Local Storage Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 8px',
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          <Database size={12} color="var(--accent-cyan)" />
          <span>Saved safely on this device</span>
        </div>
      </div>
    </aside>
  );
};
