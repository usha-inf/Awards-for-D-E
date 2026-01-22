export const CATEGORIES = [
  'Best Demand Generation Campaign',
  'Best Lifecycle Marketing Campaign',
  'Best Customer Marketing or Advocacy Program',
  'Best Marketing Ops or Automation Workflow',
  'Best Product-Led Growth Experiment or Motion',
  'Best Use of AI in Marketing/ Innovation awards',
  'Best B2B Marketing Leader (CMO of the Year)',
  'Best B2B Marketing Tech',
] as const;

export type Category = typeof CATEGORIES[number];

export interface NominationEntry {
  details: string;
  driveLink?: string;
}

export interface Nomination {
  email: string;
  timestamp: string;
  entries: {
    [key in Category]?: NominationEntry[];
  };
}

export interface Vote {
  email: string;
  timestamp: string;
  votes: {
    [key in Category]?: string;
  };
}

export interface AppSettings {
  phase: 'nominations' | 'voting' | 'closed';
  adminSetupComplete: boolean;
}
