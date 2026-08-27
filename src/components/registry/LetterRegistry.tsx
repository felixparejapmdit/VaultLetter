import React, { useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Paperclip,
  CheckCircle2,
  Trash2,
  Eye,
  Download,
  Plus,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';
import {
  DocumentCategory,
  LetterRecord,
  LetterStatus,
  LetterType,
  UrgencyLevel,
} from '../../types/letter';

interface LetterRegistryProps {
  onOpenIngest: () => void;
}

export const LetterRegistry: React.FC<LetterRegistryProps> = ({ onOpenIngest }) => {
  const { filteredLetters, filters, setFilters, setSelectedLetter, deleteLetter } = useLetters();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const categories: Array<DocumentCategory | 'ALL'> = [
    'ALL',
    'Billing',
    'Endorsement',
    'Compliance',
    'Variation Order',
    'Subcontractor',
    'Site Inspection',
    'Memo',
    'Notice',
    'Request',
  ];

  const urgencies: Array<UrgencyLevel | 'ALL'> = ['ALL', 'Critical', 'High', 'Medium', 'Low'];
  const statuses: Array<LetterStatus | 'ALL'> = [
    'ALL',
    'Pending Action',
    'In Progress',
    'Completed',
    'Sent',
    'Draft',
  ];

  const handleExportSingle = (letter: LetterRecord) => {
    const text = `=====================================================
VAULTLETTER - LETTER EXPORT
=====================================================
REFERENCE:       ${letter.trackingNumber}
TYPE:            ${letter.type === 'OUTGOING' ? 'Sent (Outgoing)' : 'Received (Incoming)'}
CATEGORY:        ${letter.category}
URGENCY:         ${letter.urgency}
STATUS:          ${letter.status}
DATE:            ${letter.date}
DUE DATE:        ${letter.deadline || 'None'}
FROM:            ${letter.sender}
TO:              ${letter.recipient}

SUBJECT / TITLE:
${letter.title}

SUMMARY:
${letter.summary}

ACTION ITEMS:
${letter.actionItems.map((a, i) => `${i + 1}. [${a.completed ? 'X' : ' '}] ${a.title} (Due: ${a.dueDate || 'N/A'})`).join('\n')}

LETTER CONTENT:
${letter.content}

SUGGESTED RESPONSE:
${letter.suggestedReply || 'None'}
=====================================================
Exported from VaultLetter on ${new Date().toLocaleDateString()}
`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${letter.trackingNumber}_Export.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header & Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            All Letters & Correspondence
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Showing {filteredLetters.length} letters stored safely on this device.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* View Mode Toggle */}
          <div
            className="glass-panel"
            style={{
              display: 'flex',
              padding: '2px',
              borderRadius: '8px',
            }}
          >
            <button
              onClick={() => setViewMode('grid')}
              title="Cards View"
              style={{
                background: viewMode === 'grid' ? 'var(--glass-card-active)' : 'transparent',
                border: 'none',
                padding: '6px 10px',
                borderRadius: '6px',
                color: viewMode === 'grid' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              title="List View"
              style={{
                background: viewMode === 'table' ? 'var(--glass-card-active)' : 'transparent',
                border: 'none',
                padding: '6px 10px',
                borderRadius: '6px',
                color: viewMode === 'table' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <List size={15} />
            </button>
          </div>

          <button className="glass-button primary" onClick={onOpenIngest}>
            <Plus size={14} />
            <span>Add Letter</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="glass-card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {/* Search input */}
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            placeholder="Search letters, tracking numbers, or topics..."
            value={filters.searchQuery}
            onChange={(e) => setFilters((p) => ({ ...p, searchQuery: e.target.value }))}
            className="glass-input"
            style={{ paddingLeft: '32px', height: '34px', fontSize: '12px' }}
          />
        </div>

        {/* Type Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Type:</span>
          <select
            value={filters.type}
            onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value as LetterType | 'ALL' }))}
            className="glass-input"
            style={{ height: '34px', width: 'auto', padding: '0 8px', fontSize: '12px' }}
          >
            <option value="ALL">All Types</option>
            <option value="OUTGOING">Sent (WC)</option>
            <option value="INCOMING">Received (VEM)</option>
          </select>
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Category:</span>
          <select
            value={filters.category}
            onChange={(e) =>
              setFilters((p) => ({ ...p, category: e.target.value as DocumentCategory | 'ALL' }))
            }
            className="glass-input"
            style={{ height: '34px', width: 'auto', padding: '0 8px', fontSize: '12px' }}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        {/* Urgency Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Urgency:</span>
          <select
            value={filters.urgency}
            onChange={(e) =>
              setFilters((p) => ({ ...p, urgency: e.target.value as UrgencyLevel | 'ALL' }))
            }
            className="glass-input"
            style={{ height: '34px', width: 'auto', padding: '0 8px', fontSize: '12px' }}
          >
            {urgencies.map((u) => (
              <option key={u} value={u}>
                {u === 'ALL' ? 'All Urgencies' : u}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((p) => ({ ...p, status: e.target.value as LetterStatus | 'ALL' }))
            }
            className="glass-input"
            style={{ height: '34px', width: 'auto', padding: '0 8px', fontSize: '12px' }}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s === 'ALL' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
        </div>

        {/* Reset */}
        {(filters.searchQuery ||
          filters.type !== 'ALL' ||
          filters.category !== 'ALL' ||
          filters.urgency !== 'ALL' ||
          filters.status !== 'ALL') && (
          <button
            className="glass-button"
            onClick={() =>
              setFilters({
                searchQuery: '',
                type: 'ALL',
                category: 'ALL',
                urgency: 'ALL',
                status: 'ALL',
              })
            }
            style={{ height: '34px', fontSize: '11px', color: 'var(--accent-rose)' }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Letters List / Grid */}
      {filteredLetters.length === 0 ? (
        <div
          className="glass-card"
          style={{
            padding: '60px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Search size={40} color="var(--text-muted)" />
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>No matching letters found</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '400px' }}>
            Try searching with a different keyword, or add a new letter to your vault.
          </p>
          <button className="glass-button primary" onClick={onOpenIngest} style={{ marginTop: '8px' }}>
            <Plus size={14} />
            <span>Add First Letter</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '16px',
          }}
        >
          {filteredLetters.map((letter) => (
            <div
              key={letter.id}
              className="glass-card"
              style={{
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              {/* Card Top: Tracking Number & Type & Urgency */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={letter.type === 'OUTGOING' ? 'badge-wc' : 'badge-vem'}>
                      {letter.trackingNumber}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {letter.category}
                    </span>
                  </div>
                  <span className={`badge-urgency-${letter.urgency.toLowerCase()}`}>
                    {letter.urgency}
                  </span>
                </div>

                <h3
                  onClick={() => setSelectedLetter(letter)}
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: '1.4',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    marginBottom: '8px',
                  }}
                >
                  {letter.title}
                </h3>

                <p
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    marginBottom: '12px',
                  }}
                >
                  {letter.summary}
                </p>

                {/* Metadata details */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    background: 'rgba(0, 0, 0, 0.15)',
                    padding: '8px 10px',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Sender:</span>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {letter.sender}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Date:</span>
                    <span>{letter.date}</span>
                  </div>
                  {letter.deadline && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-amber)' }}>
                      <span>Due Date:</span>
                      <span style={{ fontWeight: 600 }}>{letter.deadline}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer: Action Items status & Actions */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid var(--glass-border)',
                  paddingTop: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  {letter.actionItems.length > 0 && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        color:
                          letter.actionItems.every((a) => a.completed)
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-amber)',
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 size={13} />
                      {letter.actionItems.filter((a) => a.completed).length}/
                      {letter.actionItems.length} Tasks
                    </span>
                  )}
                  {letter.hasAttachment && (
                    <span style={{ color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <Paperclip size={12} />
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    className="glass-button"
                    onClick={() => handleExportSingle(letter)}
                    title="Export Text"
                    style={{ padding: '4px 8px', height: '28px' }}
                  >
                    <Download size={13} />
                  </button>
                  <button
                    className="glass-button"
                    onClick={() => setSelectedLetter(letter)}
                    style={{ padding: '4px 10px', height: '28px', fontSize: '11px' }}
                  >
                    <Eye size={13} />
                    <span>View</span>
                  </button>
                  <button
                    className="glass-button"
                    onClick={() => {
                      if (confirm(`Delete letter ${letter.trackingNumber}?`)) {
                        deleteLetter(letter.id);
                      }
                    }}
                    title="Delete Letter"
                    style={{ padding: '4px 8px', height: '28px', color: 'var(--accent-rose)' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-card" style={{ overflowX: 'auto', borderRadius: '12px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--glass-border)',
                  background: 'rgba(0, 0, 0, 0.2)',
                  color: 'var(--text-muted)',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  textAlign: 'left',
                }}
              >
                <th style={{ padding: '12px 16px' }}>Letter Number</th>
                <th style={{ padding: '12px 16px' }}>Subject & Title</th>
                <th style={{ padding: '12px 16px' }}>Category</th>
                <th style={{ padding: '12px 16px' }}>Date / Due</th>
                <th style={{ padding: '12px 16px' }}>Urgency</th>
                <th style={{ padding: '12px 16px' }}>Tasks Done</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLetters.map((letter) => (
                <tr
                  key={letter.id}
                  style={{
                    borderBottom: '1px solid var(--glass-border)',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--glass-card-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                    <span className={letter.type === 'OUTGOING' ? 'badge-wc' : 'badge-vem'}>
                      {letter.trackingNumber}
                    </span>
                  </td>
                  <td
                    onClick={() => setSelectedLetter(letter)}
                    style={{ padding: '12px 16px', verticalAlign: 'middle', fontWeight: 600 }}
                  >
                    <div>{letter.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>
                      {letter.sender}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle', color: 'var(--text-secondary)' }}>
                    {letter.category}
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                    <div>{letter.date}</div>
                    {letter.deadline && (
                      <div style={{ fontSize: '11px', color: 'var(--accent-amber)', fontWeight: 600 }}>
                        Due: {letter.deadline}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                    <span className={`badge-urgency-${letter.urgency.toLowerCase()}`}>
                      {letter.urgency}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                    {letter.actionItems.length > 0 ? (
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>
                        {letter.actionItems.filter((a) => a.completed).length}/
                        {letter.actionItems.length}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>None</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        className="glass-button"
                        onClick={() => setSelectedLetter(letter)}
                        style={{ padding: '4px 8px', height: '28px', fontSize: '11px' }}
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        className="glass-button"
                        onClick={() => handleExportSingle(letter)}
                        style={{ padding: '4px 8px', height: '28px' }}
                      >
                        <Download size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
