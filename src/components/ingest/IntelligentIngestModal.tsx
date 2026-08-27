import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Shield,
  Plus,
  Trash2,
  ScanLine,
} from 'lucide-react';
import { useLetters } from '../../context/LetterContext';
import { extractTextFromDocument } from '../../services/ocrService';
import { globalWebLLMService } from '../../services/webLLMService';
import {
  DocumentCategory,
  ExtractedLetterMetadata,
  LetterType,
  UrgencyLevel,
} from '../../types/letter';

interface IntelligentIngestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IntelligentIngestModal: React.FC<IntelligentIngestModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { addLetter } = useLetters();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<'upload' | 'processing' | 'review'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('');

  // Editable extracted metadata form
  const [formData, setFormData] = useState<ExtractedLetterMetadata>({
    trackingNumber: 'WC24-050',
    type: 'OUTGOING',
    title: '',
    sender: 'Vanguard Civil Construction Ltd.',
    recipient: '',
    category: 'Request',
    date: new Date().toISOString().split('T')[0],
    deadline: '',
    urgency: 'Medium',
    summary: '',
    actionItems: [],
    suggestedReply: '',
    tags: [],
    rawText: '',
  });

  if (!isOpen) return null;

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      startIngestion(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      startIngestion(e.target.files[0]);
    }
  };

  const startIngestion = async (file: File) => {
    setSelectedFile(file);
    setStep('processing');
    setProgress(15);
    setStatusText('Reading file...');

    try {
      // 1. OCR Text Extraction
      const rawText = await extractTextFromDocument(file, (p, txt) => {
        setProgress(Math.round(15 + p * 0.45));
        setStatusText(txt);
      });

      // 2. AI Parsing
      setStatusText('Finding letter number, dates, and required tasks...');
      const metadata = await globalWebLLMService.parseDocument(rawText, (p, txt) => {
        setProgress(Math.round(60 + p * 0.4));
        setStatusText(txt);
      });

      setFormData(metadata);
      setStep('review');
    } catch (err) {
      console.error('Ingestion error:', err);
      alert('Could not auto-read file. You can enter details manually.');
      setStep('review');
    }
  };

  const handleAddActionItem = () => {
    setFormData((prev) => ({
      ...prev,
      actionItems: [...prev.actionItems, { title: 'New action task', dueDate: prev.deadline }],
    }));
  };

  const handleRemoveActionItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      actionItems: prev.actionItems.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateActionItem = (index: number, title: string) => {
    setFormData((prev) => {
      const updated = [...prev.actionItems];
      updated[index] = { ...updated[index], title };
      return { ...prev, actionItems: updated };
    });
  };

  const handleSaveToVault = async () => {
    if (!formData.title.trim()) {
      alert('Please enter a subject or title for the letter.');
      return;
    }

    try {
      await addLetter(
        {
          trackingNumber: formData.trackingNumber,
          type: formData.type,
          title: formData.title,
          sender: formData.sender,
          recipient: formData.recipient,
          category: formData.category,
          date: formData.date,
          deadline: formData.deadline || undefined,
          urgency: formData.urgency,
          status: 'Pending Action',
          summary: formData.summary,
          content: formData.rawText || formData.summary,
          actionItems: formData.actionItems.map((a, i) => ({
            id: `act-${Date.now()}-${i}`,
            title: a.title,
            dueDate: a.dueDate,
            completed: false,
          })),
          suggestedReply: formData.suggestedReply,
          tags: formData.tags,
          hasAttachment: !!selectedFile,
        },
        selectedFile || undefined
      );

      onClose();
      setStep('upload');
      setSelectedFile(null);
    } catch (err) {
      console.error('Save failed:', err);
      alert('Could not save letter. Please make sure the vault is unlocked.');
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
      onClick={onClose}
    >
      <div
        className="glass-card animate-slide-up"
        style={{
          width: '100%',
          maxWidth: step === 'review' ? '920px' : '560px',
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
            padding: '16px 20px',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ScanLine size={16} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700 }}>
                {step === 'upload' && 'Add or Scan a Letter'}
                {step === 'processing' && 'Reading Document...'}
                {step === 'review' && 'Review & Save Letter'}
              </h2>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Upload a document to automatically read and organize its details
              </span>
            </div>
          </div>

          <button
            className="glass-button"
            onClick={onClose}
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {step === 'upload' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed var(--glass-border-hover)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                background: 'rgba(10, 15, 26, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '14px',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg,.txt,.md,.docx"
                style={{ display: 'none' }}
              />

              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: 'rgba(6, 182, 212, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Upload size={28} color="var(--accent-cyan)" />
              </div>

              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
                  Drag & drop your PDF, photo, or scan here
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  or click here to select a file from your device
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <span className="badge-wc">Auto-detects Letter Number</span>
                <span className="badge-vem">Auto-extracts Deadlines</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '2px 8px' }}>
                  100% Private on Device
                </span>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div
              style={{
                padding: '40px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '16px',
                  background: 'rgba(6, 182, 212, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  animation: 'pulseGlow 1.8s infinite ease-in-out',
                }}
              >
                <Sparkles size={32} color="var(--accent-cyan)" />
              </div>

              <div style={{ width: '100%', maxWidth: '380px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    fontWeight: 600,
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ color: 'var(--text-primary)' }}>{statusText}</span>
                  <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                    {progress}%
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${progress}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #0284c7 0%, #06b6d4 100%)',
                      borderRadius: '999px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>

              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Extracting letter details, required tasks, and dates...
              </span>
            </div>
          )}

          {step === 'review' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)',
                gap: '24px',
              }}
            >
              {/* Left Column: Form Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      LETTER NUMBER
                    </label>
                    <input
                      type="text"
                      className="glass-input"
                      value={formData.trackingNumber}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, trackingNumber: e.target.value.toUpperCase() }))
                      }
                      style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      TYPE
                    </label>
                    <select
                      className="glass-input"
                      value={formData.type}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, type: e.target.value as LetterType }))
                      }
                    >
                      <option value="OUTGOING">Sent Letter (WC##-###)</option>
                      <option value="INCOMING">Received Letter (VEM##-#####)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    SUBJECT / TITLE
                  </label>
                  <input
                    type="text"
                    className="glass-input"
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Enter letter subject..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      FROM (SENDER)
                    </label>
                    <input
                      type="text"
                      className="glass-input"
                      value={formData.sender}
                      onChange={(e) => setFormData((p) => ({ ...p, sender: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      TO (RECIPIENT)
                    </label>
                    <input
                      type="text"
                      className="glass-input"
                      value={formData.recipient}
                      onChange={(e) => setFormData((p) => ({ ...p, recipient: e.target.value }))}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      CATEGORY
                    </label>
                    <select
                      className="glass-input"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, category: e.target.value as DocumentCategory }))
                      }
                    >
                      <option value="Billing">Billing</option>
                      <option value="Endorsement">Endorsement</option>
                      <option value="Compliance">Compliance</option>
                      <option value="Variation Order">Variation Order</option>
                      <option value="Subcontractor">Subcontractor</option>
                      <option value="Site Inspection">Site Inspection</option>
                      <option value="Memo">Memo</option>
                      <option value="Notice">Notice</option>
                      <option value="Request">Request</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      URGENCY
                    </label>
                    <select
                      className="glass-input"
                      value={formData.urgency}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, urgency: e.target.value as UrgencyLevel }))
                      }
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      DUE DATE
                    </label>
                    <input
                      type="date"
                      className="glass-input"
                      value={formData.deadline || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, deadline: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Action Items list */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px',
                    }}
                  >
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                      REQUIRED TASKS & ACTIONS
                    </label>
                    <button
                      className="glass-button"
                      onClick={handleAddActionItem}
                      style={{ fontSize: '10px', padding: '2px 8px' }}
                    >
                      <Plus size={11} /> Add Task
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {formData.actionItems.map((act, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="text"
                          className="glass-input"
                          value={act.title}
                          onChange={(e) => handleUpdateActionItem(i, e.target.value)}
                          style={{ fontSize: '12px', padding: '6px 10px' }}
                        />
                        <button
                          className="glass-button"
                          onClick={() => handleRemoveActionItem(i)}
                          style={{ padding: '6px', color: 'var(--accent-rose)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: OCR Text Preview & Summary */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    QUICK SUMMARY
                  </label>
                  <textarea
                    rows={3}
                    className="glass-input"
                    value={formData.summary}
                    onChange={(e) => setFormData((p) => ({ ...p, summary: e.target.value }))}
                    style={{ fontSize: '12px', resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    LETTER TEXT / OCR EXTRACT
                  </label>
                  <textarea
                    rows={7}
                    className="glass-input"
                    value={formData.rawText}
                    onChange={(e) => setFormData((p) => ({ ...p, rawText: e.target.value }))}
                    style={{
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      resize: 'vertical',
                      whiteSpace: 'pre-wrap',
                    }}
                  />
                </div>

                {selectedFile && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'rgba(6, 182, 212, 0.1)',
                      border: '1px solid rgba(6, 182, 212, 0.25)',
                      fontSize: '12px',
                    }}
                  >
                    <FileText size={15} color="var(--accent-cyan)" />
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {selectedFile.name}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                      {Math.round(selectedFile.size / 1024)} KB
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'review' && (
          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0, 0, 0, 0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <Shield size={14} color="var(--accent-emerald)" />
              <span>This letter will be safely encrypted on this device.</span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="glass-button" onClick={() => setStep('upload')}>
                Back to Upload
              </button>
              <button className="glass-button primary" onClick={handleSaveToVault}>
                <Shield size={14} />
                <span>Save & Protect Letter</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
