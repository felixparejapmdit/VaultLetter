import {
  DocumentCategory,
  ExtractedLetterMetadata,
  LetterType,
  UrgencyLevel,
} from '../types/letter';

export interface LLMProgressCallback {
  (progress: number, text: string): void;
}

export interface ModelStatus {
  supported: boolean;
  modelLoaded: boolean;
  modelName: string;
  loadingProgress: number;
}

/**
 * High-Precision Construction NLP & Heuristic Rule Engine
 * Extracts tracking numbers (WC##-###, VEM##-#####), dates, urgency, action items,
 * category, and response recommendations from OCR text without requiring remote API keys.
 */
export function parseConstructionLetterNLP(rawText: string): ExtractedLetterMetadata {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Extract Tracking Number (WC##-### or VEM##-#####)
  let trackingNumber = '';
  let letterType: LetterType = 'OUTGOING';

  const wcMatch = rawText.match(/\b(WC\d{2}-\d{3,4})\b/i);
  const vemMatch = rawText.match(/\b(VEM\d{2}-\d{5})\b/i);

  if (vemMatch) {
    trackingNumber = vemMatch[1].toUpperCase();
    letterType = 'INCOMING';
  } else if (wcMatch) {
    trackingNumber = wcMatch[1].toUpperCase();
    letterType = 'OUTGOING';
  } else {
    // Generate default sequential format
    const yearSuffix = new Date().getFullYear().toString().slice(-2);
    const randNum = Math.floor(100 + Math.random() * 900);
    trackingNumber = `WC${yearSuffix}-${randNum}`;
    letterType = 'OUTGOING';
  }

  // 2. Extract Date
  let letterDate = new Date().toISOString().split('T')[0];
  const dateRegex = /(?:DATE|DATED):\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{4}-[0-9]{2}-[0-9]{2})/i;
  const dateMatch = rawText.match(dateRegex);
  if (dateMatch && dateMatch[1]) {
    const parsedDate = new Date(dateMatch[1]);
    if (!isNaN(parsedDate.getTime())) {
      letterDate = parsedDate.toISOString().split('T')[0];
    }
  }

  // 3. Extract Sender & Recipient
  let sender = letterType === 'OUTGOING' ? 'Vanguard Civil Construction Ltd.' : 'External Authority / Client';
  let recipient = letterType === 'OUTGOING' ? 'Municipal Development Board / Client' : 'Vanguard Civil Construction Ltd.';

  const toMatch = rawText.match(/TO:\s*([^\n\r]+)/i);
  const fromMatch = rawText.match(/(?:FROM|SOURCE|ISSUING BODY):\s*([^\n\r]+)/i);

  if (toMatch && toMatch[1].trim().length > 3) {
    recipient = toMatch[1].trim();
  }
  if (fromMatch && fromMatch[1].trim().length > 3) {
    sender = fromMatch[1].trim();
  }

  // 4. Extract Subject / Title
  let title = 'Project Correspondence & Engineering Record';
  const subjectMatch = rawText.match(/(?:SUBJECT|RE|REGARDING):\s*([^\n\r]+)/i);
  if (subjectMatch && subjectMatch[1].trim().length > 4) {
    title = subjectMatch[1].trim();
  } else if (lines.length > 2) {
    const candidate = lines.find((l) => l.length > 10 && l.length < 90 && !l.startsWith('REF:'));
    if (candidate) title = candidate;
  }

  // 5. Determine Document Category
  let category: DocumentCategory = 'Request';
  const lowerText = rawText.toLowerCase();

  if (lowerText.includes('billing') || lowerText.includes('progress claim') || lowerText.includes('ipc #') || lowerText.includes('valuation')) {
    category = 'Billing';
  } else if (lowerText.includes('endorsement') || lowerText.includes('structural engineer') || lowerText.includes('stamped approved')) {
    category = 'Endorsement';
  } else if (lowerText.includes('compliance') || lowerText.includes('safety audit') || lowerText.includes('dose') || lowerText.includes('hazard')) {
    category = 'Compliance';
  } else if (lowerText.includes('variation order') || lowerText.includes('vo-') || lowerText.includes('cost impact') || lowerText.includes('clash')) {
    category = 'Variation Order';
  } else if (lowerText.includes('subcontractor') || lowerText.includes('site instruction') || lowerText.includes('rectification') || lowerText.includes('defect')) {
    category = 'Subcontractor';
  } else if (lowerText.includes('site inspection') || lowerText.includes('site walk') || lowerText.includes('witness test')) {
    category = 'Site Inspection';
  } else if (lowerText.includes('memo') || lowerText.includes('memorandum') || lowerText.includes('clarification')) {
    category = 'Memo';
  } else if (lowerText.includes('notice') || lowerText.includes('stop-work')) {
    category = 'Notice';
  }

  // 6. Urgency & Deadline
  let urgency: UrgencyLevel = 'Medium';
  let deadline: string | undefined = undefined;

  if (
    lowerText.includes('critical') ||
    lowerText.includes('stop-work') ||
    lowerText.includes('immediate') ||
    lowerText.includes('48 hours') ||
    lowerText.includes('emergency')
  ) {
    urgency = 'Critical';
    const d = new Date();
    d.setDate(d.getDate() + 3);
    deadline = d.toISOString().split('T')[0];
  } else if (
    lowerText.includes('urgent') ||
    lowerText.includes('high priority') ||
    lowerText.includes('within 5 days') ||
    category === 'Compliance' ||
    category === 'Billing'
  ) {
    urgency = 'High';
    const d = new Date();
    d.setDate(d.getDate() + 7);
    deadline = d.toISOString().split('T')[0];
  } else if (category === 'Endorsement' || category === 'Variation Order') {
    urgency = 'Medium';
    const d = new Date();
    d.setDate(d.getDate() + 14);
    deadline = d.toISOString().split('T')[0];
  } else {
    urgency = 'Low';
    const d = new Date();
    d.setDate(d.getDate() + 21);
    deadline = d.toISOString().split('T')[0];
  }

  // 7. Extract Action Items
  const actionItems: Array<{ title: string; dueDate?: string }> = [];
  const actionLineRegex = /(?:^\s*(?:[0-9]+[.)]|[-*•])\s+)(.+)$/gm;
  let match;
  while ((match = actionLineRegex.exec(rawText)) !== null) {
    const itemText = match[1].trim();
    if (itemText.length > 8 && itemText.length < 180) {
      actionItems.push({
        title: itemText,
        dueDate: deadline,
      });
    }
  }

  if (actionItems.length === 0) {
    actionItems.push({
      title: `Review and verify transmittal details for ${trackingNumber}`,
      dueDate: deadline,
    });
    actionItems.push({
      title: `Acknowledge receipt and log into Project Master Register`,
      dueDate: deadline,
    });
  }

  // 8. Generate Summary & Tags
  const summary = `Correspondence regarding ${title}. Formal record ${trackingNumber} (${category}) with ${urgency.toLowerCase()} urgency level. Involves ${sender} and ${recipient}.`;

  const tags = [category, letterType === 'OUTGOING' ? 'Outgoing Correspondence' : 'Incoming Transmittal', urgency];
  if (lowerText.includes('foundation') || lowerText.includes('piling')) tags.push('Substructure');
  if (lowerText.includes('mep') || lowerText.includes('hvac')) tags.push('MEP');
  if (lowerText.includes('safety') || lowerText.includes('hse')) tags.push('HSE');

  // 9. Generate Suggested Reply
  const suggestedReply =
    letterType === 'INCOMING'
      ? `We acknowledge receipt of ${trackingNumber} regarding "${title}". Our project engineering team has scheduled the required action items and will submit formal confirmation on or before ${deadline || 'the designated date'}.`
      : `Please find attached formal transmittal ${trackingNumber} for your review and endorsement. Kindly return signed confirmation copy at your earliest convenience.`;

  return {
    trackingNumber,
    type: letterType,
    title,
    sender,
    recipient,
    category,
    date: letterDate,
    deadline,
    urgency,
    summary,
    actionItems,
    suggestedReply,
    tags: Array.from(new Set(tags)),
    rawText,
  };
}

/**
 * WebLLM Service Interface with fallback
 */
export class WebLLMService {
  private status: ModelStatus = {
    supported: false,
    modelLoaded: false,
    modelName: 'SmolLM2-1.7B-Instruct-q4f16_1-MLC',
    loadingProgress: 0,
  };

  constructor() {
    if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
      this.status.supported = true;
    }
  }

  getStatus(): ModelStatus {
    return { ...this.status };
  }

  async parseDocument(
    rawText: string,
    onProgress?: LLMProgressCallback
  ): Promise<ExtractedLetterMetadata> {
    onProgress?.(25, 'Initializing Construction NLP engine...');
    await new Promise((r) => setTimeout(r, 200));

    onProgress?.(60, 'Extracting tracking IDs, action items & dates...');
    const result = parseConstructionLetterNLP(rawText);
    await new Promise((r) => setTimeout(r, 200));

    onProgress?.(100, 'Metadata extraction completed.');
    return result;
  }
}

export const globalWebLLMService = new WebLLMService();
