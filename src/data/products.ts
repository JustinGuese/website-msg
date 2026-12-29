/** Products built by Montclair's principals, sold under Montclair names, not their original ones. */
export interface Product {
  name: string;
  tagline: string;
  body: string;
  /** Short strings drawn as floating 3D layers above the card. */
  layers: string[];
}

export const products: Product[] = [
  {
    name: 'Montclair Dispatch',
    tagline: 'Paperwork as a REST call',
    body: 'Letters, faxes and compliant invoices sent from code. Built for software teams and AI agents.',
    layers: ['Letter', 'Fax', 'Invoice'],
  },
  {
    name: 'Montclair Recall',
    tagline: 'Ask your files and mail',
    body: 'A SaaS application that answers questions across a user’s own documents and email.',
    layers: ['Which contract ends first?', 'Searching 3 files', 'Answer with sources'],
  },
  {
    name: 'Montclair Daybook',
    tagline: 'An AI companion for daily reflection',
    body: 'Journaling and mood tracking that turns entries into patterns a person can act on.',
    layers: ['Today’s entry', 'Mood trend', 'Weekly insight'],
  },
];
