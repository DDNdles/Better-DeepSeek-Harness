export const PLUGIN_ID = 'dsh-style-memory';
export const RPC_SERVICE_NAME = 'dshStyleMemory';
export const SECTION_NAME = 'DSH_STYLE_MEMORY';
export const SECTION_ORDER_FALLBACK = 10120;

export const MAX_SUMMARY_BYTES = 8_000;
export const MAX_SAMPLE_CHARS = 6_000;
export const MAX_NOTE_CHARS = 400;
export const MAX_ROLLOUTS_RETAINED = 60;
export const MAX_PHASE2_ROLLOUTS = 24;

export type StyleMemoryMode = 'understand' | 'mirror';

export interface StyleMemorySettings {
  enabled: boolean;
  autoLearn: boolean;
  injectProfile: boolean;
  applyToSubagents: boolean;
  mode: StyleMemoryMode;
  minTurnsPerSession: number;
  maxUnusedDays: number;
  maxSummaryBytes: number;
}

export type StyleMemorySettingsPatch = Partial<StyleMemorySettings>;

export const DEFAULT_SETTINGS: StyleMemorySettings = {
  enabled: true,
  autoLearn: true,
  injectProfile: true,
  applyToSubagents: false,
  mode: 'understand',
  minTurnsPerSession: 1,
  maxUnusedDays: 45,
  maxSummaryBytes: MAX_SUMMARY_BYTES,
};

export interface PhrasingSignal {
  quote: string;
  context: string;
  defaultBehavior: string;
  scope: 'global' | 'task';
  confidence: 'explicit' | 'inferred';
}

export interface WritingSample {
  id: string;
  label: string;
  excerpt: string;
  traits: string[];
  source: 'conversation' | 'imported';
  createdAt: number;
}

export interface SessionTurnPair {
  turn: number;
  userText: string;
  assistantText?: string;
}

export interface RolloutRecord {
  sessionId: string;
  slug: string;
  cwd?: string;
  turnCount: number;
  updatedAt: number;
  extractedAt: number;
  usageCount: number;
  lastUsedAt?: number;
  communicationTraits: string[];
  phrasingSignals: PhrasingSignal[];
  writingSamples: WritingSample[];
  summaryMarkdown: string;
}

export type AdHocNoteAction = 'add' | 'correct' | 'forget';

export interface AdHocNote {
  id: string;
  action: AdHocNoteAction;
  quote?: string;
  text: string;
  createdAt: number;
}

export interface Phase1ExtractionResult {
  shouldSave: boolean;
  slug: string;
  communicationTraits: string[];
  phrasingSignals: PhrasingSignal[];
  writingSamples: Array<{ label: string; excerpt: string; traits: string[] }>;
  summaryMarkdown: string;
}

export interface StyleMemorySnapshot {
  settings: StyleMemorySettings;
  summaryMarkdown: string;
  handbookMarkdown: string;
  rollouts: RolloutRecord[];
  notes: AdHocNote[];
  lastConsolidatedAt: number | null;
  lastError: string | null;
  busy: boolean;
  stats: {
    rolloutCount: number;
    signalCount: number;
    sampleCount: number;
    noteCount: number;
    summaryBytes: number;
    totalLookups: number;
  };
}

export interface LookupHit {
  sessionId: string;
  slug: string;
  updatedAt: number;
  usageCount: number;
  matchedSignals: PhrasingSignal[];
  matchedTraits: string[];
  matchedSamples: WritingSample[];
  excerpt: string;
}
