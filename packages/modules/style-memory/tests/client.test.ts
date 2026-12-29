import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadBuiltClient() {
  const code = fs.readFileSync(path.join(ROOT, 'dist', 'client.js'), 'utf8');
  let registered: { id: string; factory: (req: (id: string) => any) => any } | undefined;

  const primitives = {
    Switch: (props: any) =>
      React.createElement('input', {
        type: 'checkbox',
        checked: props.checked,
        'aria-label': props.label,
        readOnly: true,
      }),
  };

  const sandbox: any = {
    window: {
      __ModuleLoader__: {
        load(entry: any) {
          registered = entry;
        },
      },
    },
    console,
    setTimeout,
    clearTimeout,
    AbortController,
  };
  vm.runInNewContext(code, sandbox, { filename: 'dist/client.js' });
  if (!registered) throw new Error('Client bundle did not register via __ModuleLoader__.load');

  const clientExports = registered.factory((id: string) => {
    if (id === 'react') return React;
    if (id === 'react/jsx-runtime') {
      const make = (type: any, props: any, key?: any) => {
        const { children, ...rest } = props ?? {};
        const finalProps = key !== undefined ? { ...rest, key } : rest;
        if (children === undefined) return React.createElement(type, finalProps);
        if (Array.isArray(children)) return React.createElement(type, finalProps, ...children);
        return React.createElement(type, finalProps, children);
      };
      return { Fragment: React.Fragment, jsx: make, jsxs: make };
    }
    if (id === '@deepseek-ai/dsh-client-ui-primitives') return primitives;
    throw new Error(`Unexpected require("${id}") in client bundle`);
  });

  return { id: registered.id, exports: clientExports };
}

describe('dsh-style-memory client bundle', () => {
  it('registers all 8 locales and a single Switch inside General Settings without a standalone settings page', () => {
    const { id, exports: client } = loadBuiltClient();
    expect(id).toBe('@ddnoodles/dsh-style-memory');

    const locales: Record<string, Record<string, string>> = {};
    const slots: Array<{ meta: any; component: any }> = [];

    const ctx: any = {
      connection: {
        rpc: {
          call: async () => ({ ok: true, value: { enabled: true } }),
        },
      },
      locale: {
        register(_ns: string, map: Record<string, Record<string, string>>) {
          Object.assign(locales, map);
          return () => {};
        },
        bind(_ns: string) {
          return (key: string) => locales.zh?.[key] ?? key;
        },
      },
      slots: {
        inject(_name: string, fn: () => void) {
          fn();
          return () => {};
        },
        register(meta: any, component: any) {
          slots.push({ meta, component });
          return () => {};
        },
      },
      effect(fn: () => any) {
        return fn();
      },
    };

    client.apply(ctx);

    expect(Object.keys(locales).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
    expect(locales.zh['meta.detail']).toBe('docs/DETAIL.zh.md');
    expect(locales.en['meta.detail']).toBe('docs/DETAIL.md');

    // Must NOT register a standalone settings page or sidebar icon
    expect(slots.find((s) => s.meta.name === 'settings.section')).toBeUndefined();
    expect(slots.find((s) => s.meta.name === 'settings.section.icon')).toBeUndefined();

    // Must register ONLY ONE row inside General Settings -> Interaction
    expect(slots).toHaveLength(1);
    const generalItem = slots[0]!;
    expect(generalItem.meta.name).toBe('settings.general.group.interaction.item');
    expect(generalItem.meta.id).toBe('dsh-style-memory');

    const props = generalItem.meta.inject();
    const html = renderToStaticMarkup(React.createElement(generalItem.component, props));
    expect(html).toContain('表达风格记忆');
    expect(html.match(/type="checkbox"/g)).toHaveLength(1);
  });
});
