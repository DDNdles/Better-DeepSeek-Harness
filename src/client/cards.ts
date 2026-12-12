export type CardKind = 'insight' | 'learn' | 'suggest';

export interface ParsedCard {
  kind: CardKind;
  title: string;
  fields: { label: string; body: string }[];
  bullets: string[];
}

export const CARD_KINDS = ['insight', 'learn', 'suggest'] as const satisfies readonly CardKind[];
const FIELD_RE = /^([a-zA-Z][\w\s&]{0,30}):\s*(.*)$/;

export function cardKindOf(lang: string): CardKind | undefined {
  return CARD_KINDS.find((kind) => lang === `dsh-${kind}`);
}

/** Parse the fenced body: `key: value` fields, `- bullet` lines, continuation lines join the previous entry. */
export function parseCard(kind: CardKind, text: string): ParsedCard {
  const card: ParsedCard = { kind, title: '', fields: [], bullets: [] };
  let last: { body: string } | null = null;
  let lastBullet = -1;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    const bullet = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (bullet) {
      card.bullets.push(bullet[1]);
      lastBullet = card.bullets.length - 1;
      last = null;
      continue;
    }
    const field = FIELD_RE.exec(line.trim());
    if (field) {
      const label = field[1].trim();
      if (label.toLowerCase() === 'title' && !card.title) {
        card.title = field[2];
        last = null;
      } else {
        const entry = { label, body: field[2] };
        card.fields.push(entry);
        last = entry;
      }
      lastBullet = -1;
      continue;
    }
    if (last) last.body = last.body ? `${last.body}\n${line.trim()}` : line.trim();
    else if (lastBullet >= 0) card.bullets[lastBullet] += ` ${line.trim()}`;
    else card.bullets.push(line.trim());
  }
  return card;
}
