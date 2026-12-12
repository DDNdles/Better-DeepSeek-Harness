import React, { Fragment, useId, type ReactNode } from 'react';
import { CARD_KINDS, cardKindOf, parseCard, type ParsedCard } from './cards.js';

const FENCE_SLOT = 'conversation.chat.markdown.fence';

interface FenceProps {
  lang: string;
  code: string;
  children?: ReactNode;
  t: (key: string) => string;
}

function inline(text: string) {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return <strong key={index}>{part.slice(2, -2)}</strong>;
  });
}

function OutputCard({ card, label }: { card: ParsedCard; label: string }) {
  const titleId = useId();
  const List = card.kind === 'suggest' ? 'ol' : 'ul';
  return (
    <aside className="dos-card" data-dos-card={card.kind} aria-labelledby={titleId}>
      <div className="dos-card-kicker" id={card.title ? undefined : titleId}>{label}</div>
      {card.title && <div className="dos-card-title" id={titleId}>{inline(card.title)}</div>}
      {card.fields.length > 0 && (
        <dl className="dos-card-fields">
          {card.fields.map(({ label: field, body }, index) => (
            <Fragment key={`${field}-${index}`}>
              <dt>{field}</dt>
              <dd>{inline(body)}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      {card.bullets.length > 0 && (
        <List className="dos-card-list">
          {card.bullets.map((item, index) => <li key={index}>{inline(item)}</li>)}
        </List>
      )}
    </aside>
  );
}

export function OutputCardFence({ lang, code, children, t }: FenceProps) {
  const kind = cardKindOf(lang);
  if (!kind) return children;
  const card = parseCard(kind, code);
  if (!card.title && !card.fields.some(({ body }) => body) && !card.bullets.length) return children;
  return <OutputCard card={card} label={t(`card.${kind}`)} />;
}

export function registerCardFences(ctx: any, locale: string) {
  for (const kind of CARD_KINDS) {
    ctx.slots.inject(FENCE_SLOT, () =>
      ctx.slots.register(
        { name: FENCE_SLOT, key: `dsh-${kind}`, id: `${locale}/fence/${kind}`, locale },
        OutputCardFence,
      ),
    );
  }
}
