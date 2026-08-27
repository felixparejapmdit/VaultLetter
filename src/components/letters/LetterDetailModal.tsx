import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Shield,
  Paperclip,
  Download,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';
import { LetterStatus } from '../../types/letter';

export const LetterDetailModal: React.FC = () => {
  const {
    selectedLetter,
    setSelectedLetter,
    updateLetter,
    deleteLetter,
    toggleActionItem,
    addActionItem,
    getAttachmentBlob,
  } = useLetters();

  const [activeTab, setActiveTab] = useState<'content' | 'actions' | 'reply'>('content');
  const [newActionText, setNewActionText] = useState('');
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!selectedLetter) return null;

  const handleToggle = async (actionId: string, willComplete: boolean) => {
    if (willComplete) {
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#10b981', '#6366f1'],
      });
    }
    await toggleActionItem(selectedLetter.id, actionId);
  };

  const handleAddAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim()) return;
    await addActionItem(selectedLetter.id, newActionText.trim(), selectedLetter.deadline);
    setNewActionText('');
  };

  const handleStatusChange = async (newStatus: LetterStatus) => {
    await updateLetter(selectedLetter.id, { status: newStatus });
  };

  const handleDownloadAttachment = async () => {
    setIsDownloading(true);
    try {
      const blob = await getAttachmentBlob(selectedLetter.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = selectedLetter.attachmentName || `${selectedLetter.trackingNumber}_attachment`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        alert('Could not find attachment file.');
      }
    } catch (err) {
      console.error(err);
      alert('Error downloading attachment.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(selectedLetter.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyReply = () => {
    if (selectedLetter.suggestedReply) {
      navigator.clipboard.writeText(selectedLetter.suggestedReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(12px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => setSelectedLetter(null)}
    >
      <div
        className="glass-card animate-slide-up"
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-glass)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              className={selectedLetter.type === 'OUTGOING' ? 'badge-wc' : 'badge-vem'}
              style={{ fontSize: '13px', padding: '4px 10px' }}
            >
              {selectedLetter.trackingNumber}
            </span>
            <div>
              <h2
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  maxWidth: '520px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {selectedLetter.title}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                <span>{selectedLetter.category}</span>
                <span>•</span>
                <span>Date: {selectedLetter.date}</span>
                {selectedLetter.deadline && (
                  <>
                    <span>•</span>
                    <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>
                      Due: {selectedLetter.deadline}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              value={selectedLetter.status}
              onChange={(e) => handleStatusChange(e.target.value as LetterStatus)}
              className="glass-input"
              style={{
                height: '32px',
                fontSize: '12px',
                padding: '0 8px',
                width: 'auto',
                fontWeight: 600,
              }}
            >
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Pending Action">Needs Action</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>

            <button
              className="glass-button"
              onClick={() => setSelectedLetter(null)}
              style={{ width: '32px', height: '32px', padding: 0 }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs inside modal */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--glass-border)',
            padding: '0 24px',
            background: 'rgba(0, 0, 0, 0.15)',
          }}
        >
          <button
            onClick={() => setActiveTab('content')}
            style={{
              padding: '12px 16px',
              border: 'none',
              background: 'transparent',
              color: activeTab === 'content' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'content' ? '2px solid var(--accent-cyan)' : '2px solid transparent',
              fontWeight: activeTab === 'content' ? 700 : 500,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Letter Details
          </button>

          <button
            onClick={() => setActiveTab('actions')}
            style={{
              padding: '12px 16px',
              border: 'none',
              background: 'transparent',
              color: activeTab === 'actions' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'actions' ? '2px solid var(--accent-cyan)' : '2px solid transparent',
              fontWeight: activeTab === 'actions' ? 700 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>Tasks</span>
            <span
              style={{
                fontSize: '10px',
                padding: '1px 6px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.1)',
              }}
            >
              {selectedLetter.actionItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reply')}
            style={{
              padding: '12px 16px',
              border: 'none',
              background: 'transparent',
              color: activeTab === 'reply' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'reply' ? '2px solid var(--accent-cyan)' : '2px solid transparent',
              fontWeight: activeTab === 'reply' ? 700 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Sparkles size={14} color="var(--accent-cyan)" />
            <span>Reply Helper</span>
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Metadata Cards Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="glass-card" style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>SENDER (FROM)</div>
              <div style={{ fontSize: '12px', fontWeight: 600 }}>{selectedLetter.sender}</div>
            </div>

            <div className="glass-card" style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>RECIPIENT (TO)</div>
              <div style={{ fontSize: '12px', fontWeight: 600 }}>{selectedLetter.recipient}</div>
            </div>

            <div className="glass-card" style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>URGENCY</div>
              <span className={`badge-urgency-${selectedLetter.urgency.toLowerCase()}`}>
                {selectedLetter.urgency}
              </span>
            </div>
          </div>

          {activeTab === 'content' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Executive Summary */}
              <div
                className="glass-card"
                style={{
                  padding: '14px 18px',
                  background: 'rgba(6, 182, 212, 0.08)',
                  borderColor: 'rgba(6, 182, 212, 0.25)',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                  QUICK SUMMARY
                </div>
                <p style={{ fontSize: '13px', lineHeight: '1.5', color: 'var(--text-primary)' }}>
                  {selectedLetter.summary}
                </p>
              </div>

              {/* Full Text / OCR Content */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    LETTER CONTENT
                  </span>
                  <button
                    className="glass-button"
                    onClick={handleCopyContent}
                    style={{ fontSize: '11px', padding: '4px 10px', height: '28px' }}
                  >
                    {copied ? <Check size={13} color="var(--accent-emerald)" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy Text'}</span>
                  </button>
                </div>

                <div
                  className="glass-card"
                  style={{
                    padding: '16px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    lineHeight: '1.6',
                    whiteSpace: 'pre-wrap',
                    background: 'rgba(5, 8, 15, 0.6)',
                    maxHeight: '340px',
                    overflowY: 'auto',
                  }}
                >
                  {selectedLetter.content}
                </div>
              </div>

              {/* Attachment Download */}
              {selectedLetter.hasAttachment && (
                <div
                  className="glass-card"
                  style={{
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(10, 15, 26, 0.5)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Paperclip size={16} color="var(--accent-cyan)" />
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>
                        {selectedLetter.attachmentName || 'Attached_Document.pdf'}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {selectedLetter.attachmentSize ? `${Math.round(selectedLetter.attachmentSize / 1024)} KB` : 'Attached File'}
                      </div>
                    </div>
                  </div>

                  <button
                    className="glass-button primary"
                    onClick={handleDownloadAttachment}
                    disabled={isDownloading}
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    <Download size={13} />
                    <span>{isDownloading ? 'Opening...' : 'Download Attachment'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'actions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Add Action Input */}
              <form onSubmit={handleAddAction} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Add a task or follow-up item..."
                  className="glass-input"
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  style={{ fontSize: '13px' }}
                />
                <button type="submit" className="glass-button primary" style={{ flexShrink: 0 }}>
                  <Plus size={14} />
                  <span>Add Task</span>
                </button>
              </form>

              {/* Action items list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedLetter.actionItems.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No tasks added yet. Add one above!
                  </div>
                ) : (
                  selectedLetter.actionItems.map((act) => (
                    <div
                      key={act.id}
                      className="glass-card"
                      style={{
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: act.completed ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 23, 42, 0.4)',
                        borderColor: act.completed ? 'rgba(16, 185, 129, 0.3)' : 'var(--glass-border)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <button
                          onClick={() => handleToggle(act.id, !act.completed)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: act.completed ? 'var(--accent-emerald)' : 'var(--text-muted)',
                          }}
                        >
                          {act.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                        </button>

                        <span
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: act.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                            textDecoration: act.completed ? 'line-through' : 'none',
                          }}
                        >
                          {act.title}
                        </span>
                      </div>

                      {act.dueDate && (
                        <span style={{ fontSize: '11px', color: 'var(--accent-amber)', fontWeight: 600 }}>
                          Due: {act.dueDate}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'reply' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Suggested response template for this <strong>{selectedLetter.category}</strong> letter:
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="glass-button"
                    onClick={handleCopyReply}
                    style={{ fontSize: '11px', padding: '4px 10px' }}
                  >
                    {copied ? <Check size={13} color="var(--accent-emerald)" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy Response'}</span>
                  </button>
                </div>
              </div>

              <div
                className="glass-card"
                style={{
                  padding: '18px',
                  background: 'rgba(10, 15, 26, 0.6)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {selectedLetter.suggestedReply || (
                  <span style={{ color: 'var(--text-muted)' }}>
                    No automated reply drafted for this document.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(0, 0, 0, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <Shield size={13} color="var(--accent-emerald)" />
            <span>Saved and protected safely on this device.</span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="glass-button"
              onClick={() => {
                if (confirm(`Are you sure you want to delete letter ${selectedLetter.trackingNumber}?`)) {
                  deleteLetter(selectedLetter.id);
                }
              }}
              style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.3)' }}
            >
              <Trash2 size={13} />
              <span>Delete Letter</span>
            </button>
            <button className="glass-button" onClick={() => setSelectedLetter(null)}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
