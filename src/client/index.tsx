import de from '../../locale/de.json' with { type: 'json' };
import en from '../../locale/en.json' with { type: 'json' };
import es from '../../locale/es.json' with { type: 'json' };
import fr from '../../locale/fr.json' with { type: 'json' };
import ja from '../../locale/ja.json' with { type: 'json' };
import pt from '../../locale/pt.json' with { type: 'json' };
import ru from '../../locale/ru.json' with { type: 'json' };
import zh from '../../locale/zh.json' with { type: 'json' };
import { observeCards } from './cards.js';
import { flattenDictionary } from './locale.js';
import { OutputStyleIcon } from './logo.js';
import { OutputStyleSettingsSection } from './settings.js';
import { OUTPUT_STYLE_CSS } from './styles.js';

export { RemoteCallError, rpc } from './rpc.js';
export { OutputStyleIcon } from './logo.js';

const NS = 'dsh-output-style';
const SECTION_ID = 'dsh-output-style';
export const inject = ['connection', 'locale', 'slots'];

export function apply(ctx: any) {
  ctx.effect(() =>
    ctx.locale.register(NS, {
      de: flattenDictionary(de),
      en: flattenDictionary(en),
      es: flattenDictionary(es),
      fr: flattenDictionary(fr),
      ja: flattenDictionary(ja),
      pt: flattenDictionary(pt),
      ru: flattenDictionary(ru),
      zh: flattenDictionary(zh),
    }),
  );
  const t = ctx.locale.bind(NS);

  ctx.effect(() => {
    const style = document.createElement('style');
    style.dataset.plugin = SECTION_ID;
    style.textContent = OUTPUT_STYLE_CSS;
    document.head.append(style);
    return () => style.remove();
  });

  // Upgrade dsh-insight / dsh-learn / dsh-suggest fenced blocks in every conversation into cards.
  ctx.effect(() => {
    const heading = (kind: string) => t(`card.${kind}`);
    const stops = new Map<Element, () => void>();
    const attach = () => {
      for (const el of document.querySelectorAll('[data-conversation-scroll]')) {
        if (!stops.has(el)) stops.set(el, observeCards(el as HTMLElement, heading));
      }
      for (const [el, stop] of stops) {
        if (!el.isConnected) {
          stop();
          stops.delete(el);
        }
      }
    };
    const bodyObserver = new MutationObserver(attach);
    bodyObserver.observe(document.body, { childList: true, subtree: true });
    attach();
    return () => {
      bodyObserver.disconnect();
      for (const stop of stops.values()) stop();
      stops.clear();
    };
  });

  ctx.effect(() =>
    ctx.slots.inject('settings.section', () =>
      ctx.slots.register(
        {
          name: 'settings.section',
          id: SECTION_ID,
          order: 24,
          label: () => t('settings.nav'),
          locale: NS,
          inject: () => ({ ctx, t }),
        },
        OutputStyleSettingsSection,
      ),
    ),
  );

  ctx.effect(() =>
    ctx.slots.inject('settings.section.icon', () =>
      ctx.slots.register({ name: 'settings.section.icon', id: SECTION_ID, locale: NS }, OutputStyleIcon),
    ),
  );
}
