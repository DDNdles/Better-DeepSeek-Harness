import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

it('loads the packed client into the native model menu and trigger label without a separate overlay', async () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  expect(manifest.dsh.client.inject).not.toContain('@deepseek-ai/dsh-client-ui-settings');
  expect(manifest.dsh.client.inject).toContain('@deepseek-ai/dsh-client-ui-model-selection');
  const require = createRequire(import.meta.url);
  const registrations = new Map();
  let registeredLocale: { ns: string; dict: Record<string, Record<string, string>> } | undefined;
  let apply: (ctx: unknown) => void = () => { throw new Error('Bundle did not register'); };
  const script = readFileSync('dist/client.js', 'utf8');
  expect(script).toContain('models/catalog');
  expect(script).not.toContain('session/modelCatalog');
  runInNewContext(script, {
    document: { createElement: () => ({ dataset: {} }), head: { append: () => undefined } },
    window: {
      __ModuleLoader__: {
        load: ({ id, factory }: { id: string; factory: (lookup: (id: string) => unknown) => { apply: typeof apply } }) => {
          expect(id).toBe('@ddnoodles/dsh-orchestrator');
          apply = factory(moduleName => moduleName === 'react' ? { ...React, useLayoutEffect: React.useEffect }
            : moduleName === '@deepseek-ai/dsh-client-ui-primitives'
            ? {
              MenuItemButton: ({ children, icon, disabled, onSelect }: any) =>
                React.createElement('button', { role: 'menuitem', disabled, onClick: onSelect }, icon, children),
              IconChevronRightOutlineRegular: () => React.createElement('svg'),
              Tag: ({ children, className }: any) => React.createElement('span', { className }, children),
            }
            : require(moduleName)).apply;
        },
      },
    },
  });
  apply({
    connection: {
      rpc: {
        call: async (_path: string, _method: string, body: any) => ({
          ok: true,
          value: { pair: null, enabled: body?.args?.payload?.sessionId === 'enabled-session', phase: null },
        }),
      },
    },
    effect: (fn: () => unknown) => fn(),
    locale: {
      bind: () => (key: string) => key,
      register: (ns: string, dict: Record<string, Record<string, string>>) => { registeredLocale = { ns, dict }; },
      resolveText: (text: unknown) => String(text ?? ''),
    },
    sessions: { subagentAddress: (id: string) => id === 'child' ? 'child' : undefined },
    slots: {
      inject: (_name: string, fn: () => unknown) => fn(),
      register: (config: { name: string }, Component: React.ComponentType<any>) => registrations.set(config.name, { config, Component }),
    },
  });
  expect([...registrations.keys()]).toEqual(['conversation.input.model.options', 'conversation.input.model.label']);
  const menu = registrations.get('conversation.input.model.options');
  const label = registrations.get('conversation.input.model.label');
  const render = ({ config, Component }: typeof menu, id: string, owner = {}) =>
    renderToStaticMarkup(React.createElement(Component, { ...config.inject(id), ...owner }));
  expect(render(menu, 'root', { locked: false })).toContain('role="menuitem"');
  expect(render(menu, 'root', { locked: true })).toContain('disabled=""');
  expect(render(menu, 'child')).toBe('');

  const sampleModel = { id: 'deepseek-v4.1-flash', name: 'deepseek-v4.1-flash · routing group' };
  expect(render(label, 'root', { model: sampleModel, placement: 'trigger', selected: true }))
    .toBe('deepseek-v4.1-flash · routing group');
  const injectedEnabled = label.config.inject('enabled-session');
  await injectedEnabled.store.refresh('enabled-session');
  expect(render(label, 'enabled-session', { model: sampleModel, placement: 'trigger', selected: true }))
    .toBe('<span class="dsho-trigger-label">Orchestrator</span>');
  expect(render(label, 'enabled-session', { model: sampleModel, placement: 'menu', selected: true }))
    .toBe('deepseek-v4.1-flash · routing group');
  expect(render(label, 'enabled-session', { model: sampleModel, placement: 'option', selected: true }))
    .toBe('deepseek-v4.1-flash · routing group');
  expect(render(label, 'child', { model: sampleModel, placement: 'trigger', selected: true }))
    .toBe('deepseek-v4.1-flash · routing group');

  expect(registeredLocale?.ns).toBe('dsh-orchestrator');
  for (const lang of ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']) {
    expect(registeredLocale?.dict[lang]?.['meta.title']).toBeTruthy();
    expect(registeredLocale?.dict[lang]?.['meta.description']).toBeTruthy();
    expect(registeredLocale?.dict[lang]?.['meta.detail']).toBeTruthy();
  }
  expect(registeredLocale?.dict.zh?.['meta.title']).toBe('模型编排');
  expect(registeredLocale?.dict.zh?.['meta.detail']).toBe('docs/DETAIL.zh.md');
});
