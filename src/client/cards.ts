export type CardKind = 'insight' | 'learn' | 'suggest';

export interface ParsedCard {
  kind: CardKind;
  title: string;
  fields: { label: string; body: string }[];
  bullets: string[];
}

const KINDS: CardKind[] = ['insight', 'learn', 'suggest'];
const FIELD_RE = /^([a-zA-Z][\w\s&]{0,30}):\s*(.*)$/;

export function cardKindOf(className: string): CardKind | undefined {
  for (const kind of KINDS) {
    if (new RegExp(`(?:^|\\s)(?:language-|lang-)?dsh-${kind}(?:\\s|$)`).test(className)) return kind;
  }
  return undefined;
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
        last = { body: field[2] };
        card.fields.push({ label, body: field[2] });
        last = card.fields[card.fields.length - 1];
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

function inline(text: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const code = document.createElement('code');
      code.textContent = part.slice(1, -1);
      frag.append(code);
    } else if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      frag.append(strong);
    } else {
      frag.append(document.createTextNode(part));
    }
  }
  return frag;
}

const ICONS: Record<CardKind, string> = {
  insight:
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6z"/></svg>',
  learn:
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 5l6-3 6 3-6 3z"/><path d="M4.5 6.3V10c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8V6.3"/></svg>',
  suggest:
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h10M3 8h7M3 12h4"/><path d="M11 10.5l1.5 1.5L15 9.5"/></svg>',
};

export function renderCard(card: ParsedCard, heading: string): HTMLElement {
  const root = document.createElement('section');
  root.className = `dos-card dos-card--${card.kind}`;
  root.dataset.dosCard = card.kind;
  const head = document.createElement('header');
  head.className = 'dos-card-head';
  const icon = document.createElement('span');
  icon.className = 'dos-card-icon';
  icon.innerHTML = ICONS[card.kind];
  const label = document.createElement('span');
  label.className = 'dos-card-kind';
  label.textContent = heading;
  head.append(icon, label);
  if (card.title) {
    const title = document.createElement('span');
    title.className = 'dos-card-title';
    title.append(inline(card.title));
    head.append(title);
  }
  root.append(head);
  const body = document.createElement('div');
  body.className = 'dos-card-body';
  for (const field of card.fields) {
    const row = document.createElement('div');
    row.className = 'dos-card-field';
    const key = document.createElement('div');
    key.className = 'dos-card-field-label';
    key.textContent = field.label;
    const value = document.createElement('div');
    value.className = 'dos-card-field-body';
    field.body.split('\n').forEach((line, i) => {
      if (i) value.append(document.createElement('br'));
      value.append(inline(line));
    });
    row.append(key, value);
    body.append(row);
  }
  if (card.bullets.length) {
    const list = document.createElement(card.kind === 'suggest' ? 'ol' : 'ul');
    list.className = 'dos-card-list';
    for (const item of card.bullets) {
      const li = document.createElement('li');
      li.append(inline(item));
      list.append(li);
    }
    body.append(list);
  }
  root.append(body);
  return root;
}

/**
 * Replace finished `dsh-*` fenced blocks inside `root` with cards. The original <pre> is hidden,
 * not removed, so the host renderer keeps ownership and unmount restores it.
 */
export function observeCards(root: HTMLElement, heading: (kind: CardKind) => string): () => void {
  const upgrade = () => {
    for (const code of root.querySelectorAll<HTMLElement>('pre code[class*="dsh-"]')) {
      const kind = cardKindOf(code.className);
      const pre = code.closest('pre') as HTMLElement | null;
      if (!kind || !pre) continue;
      const host = (pre.parentElement?.closest('[data-code-block], .code-block') as HTMLElement | null) ?? pre;
      const text = code.textContent ?? '';
      if (host.dataset.dosText === text) continue;
      host.dataset.dosText = text;
      const prev = host.previousElementSibling;
      if (prev instanceof HTMLElement && prev.dataset.dosCard) prev.remove();
      host.before(renderCard(parseCard(kind, text), heading(kind)));
      host.classList.add('dos-hidden-source');
    }
  };
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      upgrade();
    });
  };
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  upgrade();
  return () => {
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    root.querySelectorAll('[data-dos-card]').forEach((el) => el.remove());
    root.querySelectorAll<HTMLElement>('.dos-hidden-source').forEach((el) => {
      el.classList.remove('dos-hidden-source');
      delete el.dataset.dosText;
    });
  };
}
