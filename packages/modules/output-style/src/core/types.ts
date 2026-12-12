export type OutputStyleId = 'default' | 'concise' | 'explanatory' | 'learning' | 'proactive' | 'suggest';

export const OUTPUT_STYLE_IDS: readonly OutputStyleId[] = [
  'default',
  'concise',
  'explanatory',
  'learning',
  'proactive',
  'suggest',
];

export interface OutputStyleSettings {
  /** Active style for new and running sessions. */
  style: OutputStyleId;
  /** Ask the model to emit `dsh-insight` / `dsh-learn` fenced cards (Explanatory, Learning). */
  cards: boolean;
  /** Also apply the style to subagent sessions (Claude Code does not by default). */
  applyToSubagents: boolean;
  /** Optional extra user instructions appended after the style body. */
  customAppendix: string;
}

export type OutputStyleSettingsPatch = Partial<OutputStyleSettings>;

export const DEFAULT_SETTINGS: OutputStyleSettings = {
  style: 'default',
  cards: true,
  applyToSubagents: false,
  customAppendix: '',
};

export const MAX_APPENDIX_CHARS = 4000;

/** Placed after all tool guidance, before the deployment persona suffix (10200). */
export const SECTION_NAME = 'output-style:dsh-output-style';
export const SECTION_ORDER_FALLBACK = 10150;
