import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

it('loads the packed client and renders the composer control in the native right slot', () => {
  const require = createRequire(import.meta.url);
  const registrations = new Map();
  let apply: (ctx: unknown) => void = () => { throw new Error('Bundle did not register'); };
  const script = readFileSync('dist/client.js', 'utf8');
  runInNewContext(script, {
    document: { createElement: () => ({ dataset: {} }), head: { append: () => undefined } },
    window: {
      __ModuleLoader__: {
        load: ({ id, factory }: { id: string; factory: (lookup: (id: string) => unknown) => { apply: typeof apply } }) => {
          expect(id).toBe('dsh-orchestrator');
          apply = factory(moduleName => moduleName === '@deepseek-ai/dsh-client-ui-primitives'
            ? { Button: ({ icon, variant: _variant, size: _size, ...props }: any) => React.createElement('button', props, icon) }
            : require(moduleName)).apply;
        },
      },
    },
  });
  apply({
    effect: (fn: () => unknown) => fn(),
    locale: { bind: () => (key: string) => key, register: () => undefined },
    sessions: { subagentAddress: (id: string) => id === 'child' ? 'child' : undefined },
    slots: {
      inject: (_name: string, fn: () => unknown) => fn(),
      register: (config: { name: string }, Component: React.ComponentType<any>) => registrations.set(config.name, { config, Component }),
    },
  });
  expect([...registrations.keys()]).toEqual(['conversation.input.right', 'settings.section', 'settings.section.icon']);
  const { config, Component } = registrations.get('conversation.input.right');
  const render = (id: string) => renderToStaticMarkup(React.createElement(Component, config.inject(id)));
  expect(render('root')).toContain('aria-haspopup="dialog"');
  expect(render('root')).toContain('<svg');
  expect(render('child')).toBe('');
});
