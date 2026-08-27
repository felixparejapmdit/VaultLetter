import MiniSearch from 'minisearch';
import { LetterRecord } from '../types/letter';

export interface SearchDoc {
  id: string;
  trackingNumber: string;
  type: string;
  title: string;
  sender: string;
  recipient: string;
  category: string;
  urgency: string;
  status: string;
  summary: string;
  content: string;
  actionItemsText: string;
  tagsText: string;
  date: string;
}

export class SearchService {
  private miniSearch: MiniSearch<SearchDoc>;

  constructor() {
    this.miniSearch = new MiniSearch<SearchDoc>({
      fields: [
        'trackingNumber',
        'title',
        'sender',
        'recipient',
        'category',
        'summary',
        'content',
        'actionItemsText',
        'tagsText',
      ],
      storeFields: ['id', 'trackingNumber', 'title', 'type', 'category', 'urgency', 'status'],
      searchOptions: {
        boost: {
          trackingNumber: 4,
          title: 2.5,
          summary: 1.8,
          actionItemsText: 1.5,
          tagsText: 1.2,
          content: 1,
        },
        prefix: true,
        fuzzy: 0.2,
      },
    });
  }

  private transform(letter: LetterRecord): SearchDoc {
    return {
      id: letter.id,
      trackingNumber: letter.trackingNumber,
      type: letter.type,
      title: letter.title,
      sender: letter.sender,
      recipient: letter.recipient,
      category: letter.category,
      urgency: letter.urgency,
      status: letter.status,
      summary: letter.summary,
      content: letter.content,
      actionItemsText: letter.actionItems.map((a) => a.title).join(' '),
      tagsText: letter.tags.join(' '),
      date: letter.date,
    };
  }

  indexLetters(letters: LetterRecord[]): void {
    this.miniSearch.removeAll();
    const docs = letters.map((l) => this.transform(l));
    if (docs.length > 0) {
      this.miniSearch.addAll(docs);
    }
  }

  addOrUpdate(letter: LetterRecord): void {
    const doc = this.transform(letter);
    if (this.miniSearch.has(letter.id)) {
      this.miniSearch.replace(doc);
    } else {
      this.miniSearch.add(doc);
    }
  }

  remove(id: string): void {
    if (this.miniSearch.has(id)) {
      this.miniSearch.discard(id);
    }
  }

  search(query: string): string[] {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const results = this.miniSearch.search(trimmed);
    return results.map((r) => r.id);
  }
}

export const globalSearchService = new SearchService();
