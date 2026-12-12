import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  COMMAND_DEFINITION_ID,
  COMMAND_NAME,
  SKILL_DIR_PATH,
  SKILL_FILE_PATH,
  SKILL_NAME,
  apply,
  buildGrillCommandPrompt,
  createUserMessage,
  inject,
  loadBundledSkill,
  name,
  parseSkillMarkdown,
} from './index.js';

// Mirrors DSH's dsh-tool-skill gesture regex
const DSH_SKILL_GESTURE = /(^|\s)\/([a-z0-9]+(?:-[a-z0-9]+)*)(?=\s|$)/g;

// 1. Plugin exports & dependency declaration
assert.equal(name, 'dsh-grill-me');
assert.deepEqual(inject, ['skills', 'commands']);

// 2. Skill frontmatter parser & bundled SKILL.md
const skill = loadBundledSkill();
assert.equal(skill.name, SKILL_NAME);
assert.ok(skill.description.length > 20, 'skill description should be informative');
assert.ok(skill.whenToUse && skill.whenToUse.length > 10, 'skill whenToUse should be populated');
assert.ok(skill.content.includes('decision tree'), 'skill body should describe decision-tree interviewing');
assert.ok(skill.content.includes('ask_user_question'), 'skill body should reference DSH ask_user_question tool');
assert.equal(skill.path, SKILL_FILE_PATH);
assert.deepEqual(skill.resourceBase, { kind: 'directory', path: SKILL_DIR_PATH });

assert.throws(() => parseSkillMarkdown('no frontmatter'), /missing YAML frontmatter/);
assert.throws(() => parseSkillMarkdown('---\nname: grill-me\n---\nbody'), /missing a non-empty description/);
assert.throws(() => parseSkillMarkdown('---\nname: grill-me\ndescription: "hi"\n---\n   '), /body must not be empty/);

const quotedSkill = parseSkillMarkdown('---\nname: "grill-me"\ndescription: \'Interview "hard"\'\nwhen_to_use: "When asked"\n---\nBody line');
assert.equal(quotedSkill.description, 'Interview "hard"');
assert.equal(quotedSkill.whenToUse, 'When asked');
assert.equal(quotedSkill.content, 'Body line');

// 3. createUserMessage produces immutable message matching @deepseek-ai/dsh-llm shape
const msg = createUserMessage({
  content: [{ type: 'text', text: 'hello' }],
  source: { kind: 'user' },
});
assert.equal(msg.role, 'user');
assert.equal(typeof msg.id, 'string');
assert.ok(msg.id.length > 0);
assert.equal(Object.isFrozen(msg), true);
assert.equal(Object.isFrozen(msg.content), true);
assert.equal(Object.isFrozen(msg.content[0]), true);

// 4. apply(ctx) registers exactly the grill-me skill and /grill-me slash command + cleans up
{
  const registeredSkills = [];
  const registeredCommands = [];
  const cleanups = [];
  let skillDisposed = 0;
  let commandDisposed = 0;

  const ctx = {
    effect(fn) {
      const dispose = fn();
      if (typeof dispose === 'function') cleanups.push(dispose);
    },
    skills: {
      register(def) {
        registeredSkills.push(def);
        return () => {
          skillDisposed += 1;
        };
      },
    },
    commands: {
      find() {
        return undefined;
      },
      register(def) {
        registeredCommands.push(def);
        return () => {
          commandDisposed += 1;
        };
      },
    },
    tools: {
      get(toolName) {
        return toolName === 'skill' ? { name: 'skill' } : undefined;
      },
    },
    logger: { warn() {} },
  };

  apply(ctx);

  assert.equal(registeredSkills.length, 1);
  assert.equal(registeredSkills[0].name, 'grill-me');
  assert.equal(registeredSkills[0].source, 'bundled');
  assert.deepEqual(registeredSkills[0].invocation, {
    modelInvocable: true,
    userInvocable: true,
  });
  assert.equal(registeredSkills[0].path, SKILL_FILE_PATH);
  assert.deepEqual(registeredSkills[0].resourceBase, { kind: 'directory', path: SKILL_DIR_PATH });

  assert.equal(registeredCommands.length, 1);
  const cmd = registeredCommands[0];
  assert.equal(cmd.definitionId, COMMAND_DEFINITION_ID);
  assert.equal(cmd.name, COMMAND_NAME);
  assert.equal(cmd.input.attachments, true);
  assert.ok(cmd.input.hint.length > 0);

  // 4a. Invoke /grill-me with topic and attachment
  const followups = [];
  const fakeAgent = {
    async followup(message) {
      followups.push(message);
    },
  };
  const imageBlock = { type: 'image', attachment: { id: 'img-1' } };
  const res1 = await cmd.handler({
    agent: fakeAgent,
    rawInput: '  Refactor auth middleware for OIDC  ',
    attachments: [imageBlock],
  });
  assert.deepEqual(res1, { kind: 'success' });
  assert.equal(followups.length, 1);
  assert.equal(followups[0].role, 'user');
  assert.deepEqual(followups[0].source, { kind: 'user' });
  assert.equal(followups[0].content.length, 2);
  assert.deepEqual(followups[0].content[0], imageBlock);
  const text1 = followups[0].content[1].text;
  assert.equal(text1, '/grill-me\n\nRefactor auth middleware for OIDC');
  const gestureMatches = [...text1.matchAll(DSH_SKILL_GESTURE)].map((m) => m[2]);
  assert.deepEqual(gestureMatches, ['grill-me'], 'followup text must trigger DSH skill gesture');
  assert.equal(text1.includes('<skill_content'), false, 'should not duplicate skill body when dsh-tool-skill is active');

  // 4b. Invoke bare /grill-me (empty input)
  const res2 = await cmd.handler({
    agent: fakeAgent,
    rawInput: '   ',
    attachments: [],
  });
  assert.deepEqual(res2, { kind: 'success' });
  assert.equal(followups.length, 2);
  const text2 = followups[1].content[0].text;
  assert.ok(text2.startsWith('/grill-me\n\n'));
  assert.deepEqual([...text2.matchAll(DSH_SKILL_GESTURE)].map((m) => m[2]), ['grill-me']);

  // 4c. Effect disposal cleans up both registrations
  for (const dispose of cleanups) dispose();
  assert.equal(skillDisposed, 1);
  assert.equal(commandDisposed, 1);
}

// 5. Minimal profile fallback when `skill` tool is unavailable
{
  const registeredCommands = [];
  const ctx = {
    effect(fn) {
      fn();
    },
    skills: { register() { return () => {}; } },
    commands: {
      find() { return undefined; },
      register(def) {
        registeredCommands.push(def);
        return () => {};
      },
    },
    get(serviceName) {
      if (serviceName === 'tools') {
        return { get: () => undefined };
      }
      return undefined;
    },
  };

  apply(ctx);
  const followups = [];
  await registeredCommands[0].handler({
    agent: { followup: async (m) => followups.push(m) },
    rawInput: 'Design sync engine',
  });
  const text = followups[0].content[0].text;
  assert.ok(text.includes('<skill_content name="grill-me">'), 'fallback should inline canonical skill block');
  assert.ok(text.includes(skill.content), 'fallback should carry full skill instructions');
}

// 6. Existing /grill-me command is preserved safely with warning
{
  const warnings = [];
  let commandRegistered = 0;
  let skillRegistered = 0;
  const ctx = {
    effect(fn) {
      fn();
    },
    skills: {
      register() {
        skillRegistered += 1;
        return () => {};
      },
    },
    commands: {
      find(_agent, cmdName) {
        return cmdName === 'grill-me' ? { name: 'grill-me' } : undefined;
      },
      register() {
        commandRegistered += 1;
        return () => {};
      },
    },
    logger: {
      warn(msg) {
        warnings.push(msg);
      },
    },
  };

  apply(ctx);
  assert.equal(skillRegistered, 1, 'skill still registers even when command exists');
  assert.equal(commandRegistered, 0, 'existing /grill-me command must not be overwritten');
  assert.equal(warnings.length, 1);
}

// 7. buildGrillCommandPrompt direct checks
assert.equal(buildGrillCommandPrompt('Build X'), '/grill-me\n\nBuild X');

// 8. Client module: native `/` command row face (icon, 8 locales, proxy unwrap, chaining, Chinese search, dispose)
{
  const clientCode = fs.readFileSync(new URL('./client.js', import.meta.url), 'utf8');
  let loadedClient = null;
  const fakeReact = {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children };
    },
  };
  const sandbox = {
    Object,
    Symbol,
    Array,
    Error,
    Promise,
    window: {
      __ModuleLoader__: {
        load(def) {
          loadedClient = def;
        },
      },
    },
  };
  vm.runInNewContext(clientCode, sandbox);
  assert.ok(loadedClient, 'client.js should register via window.__ModuleLoader__.load');
  assert.equal(loadedClient.id, '@ddnoodles/dsh-grill-me');

  const clientMod = loadedClient.factory((id) => {
    if (id === 'react') return fakeReact;
    throw new Error(`unexpected require(${id})`);
  });

  // 8a. Icon matches Lucide 14px / 1.75 stroke style
  const iconEl = clientMod.GrillMeCommandIcon({ size: 14 });
  assert.equal(iconEl.type, 'svg');
  assert.equal(iconEl.props.width, 14);
  assert.equal(iconEl.props.strokeWidth, 1.75);
  assert.equal(iconEl.props.stroke, 'currentColor');

  // 8b. Localized fuzzy matching
  assert.equal(clientMod.matchesCommandLabel('需求追问', '追问'), true);
  assert.equal(clientMod.matchesCommandLabel('需求追问', '需问'), true);
  assert.equal(clientMod.matchesCommandLabel('需求追问', '工作流'), false);

  // 8c. Wraps commandUi.candidates cleanly through Cordis proxy and chains with other plugins (e.g. dsh-workflow)
  const CORDIS_ORIGINAL = Symbol.for('cordis.original');
  class FakeCommandUi {
    directory = {
      resolve(_sessionId, cmdName) {
        if (cmdName === 'grill-me') {
          return {
            name: 'grill-me',
            description: 'Interview to clarify plans before coding',
            input: { hint: '[<plan, idea, or topic>]', attachments: true },
          };
        }
        return undefined;
      },
    };
    async candidates(_session, req) {
      if (req?.query === '追问') return [];
      return [
        { name: 'compact', label: '压缩', description: '压缩以上对话内容', section: '命令' },
        { name: 'grill-me', description: 'Interview to clarify plans before coding', hint: '[<plan, idea, or topic>]', section: '命令' },
        { name: 'workflow', label: '工作流', description: '设计并启动动态工作流', section: '命令' },
      ];
    }
  }
  const rawCommandUi = new FakeCommandUi();
  // Simulate another plugin (dsh-workflow) having wrapped candidates already
  const preExistingWrapper = async function (session, req) {
    const rows = await FakeCommandUi.prototype.candidates.call(this, session, req);
    return rows.map((r) => (r.name === 'workflow' ? { ...r, decoratedByWorkflow: true } : r));
  };
  rawCommandUi.candidates = preExistingWrapper;

  const proxiedCommandUi = new Proxy(rawCommandUi, {
    get(target, prop, receiver) {
      if (prop === CORDIS_ORIGINAL) return target;
      const val = Reflect.get(target, prop, receiver);
      return typeof val === 'function' ? val.bind(receiver) : val;
    },
  });

  const registeredClientLocales = {};
  const registeredSlots = [];
  const clientCleanups = [];
  const clientCtx = {
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') clientCleanups.push(cleanup);
    },
    locale: {
      register(_ns, dict) {
        Object.assign(registeredClientLocales, dict);
        return () => {};
      },
      bind() {
        return (key) => registeredClientLocales.zh?.[key] ?? key;
      },
    },
    inject(deps, cb) {
      if (deps.includes('commandUi')) {
        cb({
          commandUi: proxiedCommandUi,
          effect(fn) {
            const cleanup = fn();
            if (typeof cleanup === 'function') clientCleanups.push(cleanup);
          },
        });
      }
      if (deps.includes('slots')) {
        cb({
          slots: {
            inject(slotName, factory) {
              assert.equal(slotName, 'conversation.chat.commandview');
              factory();
            },
            register(meta, component) {
              registeredSlots.push({ meta, component });
              return () => {};
            },
          },
        });
      }
    },
  };

  clientMod.apply(clientCtx);

  const ALL_CLIENT_LOCALES = ['zh', 'en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'];
  assert.deepEqual(Object.keys(registeredClientLocales).sort(), [...ALL_CLIENT_LOCALES].sort());
  for (const loc of ALL_CLIENT_LOCALES) {
    assert.ok(registeredClientLocales[loc]['command.label'], `${loc} client command.label`);
    assert.ok(registeredClientLocales[loc]['command.description'], `${loc} client command.description`);
    assert.ok(registeredClientLocales[loc]['card.starting'], `${loc} client card.starting`);
    assert.ok(registeredClientLocales[loc]['card.started'], `${loc} client card.started`);
    assert.ok(registeredClientLocales[loc]['card.failed'], `${loc} client card.failed`);
  }

  // 8d. Dedicated command lifecycle card replaces generic "已完成" with "已开启追问"
  assert.equal(registeredSlots.length, 1);
  assert.equal(registeredSlots[0].meta.name, 'conversation.chat.commandview');
  assert.equal(registeredSlots[0].meta.key, 'grill-me');
  assert.equal(registeredSlots[0].meta.locale, 'dsh-grill-me');
  const zhT = (key) => registeredClientLocales.zh[key];
  const cardStarted = clientMod.GrillMeCommandCard({
    node: { name: 'grill-me', outcome: { kind: 'success' } },
    t: zhT,
  });
  assert.equal(cardStarted.props['data-state'], 'ok');
  assert.equal(cardStarted.children[1].children[0], '需求追问');
  assert.equal(cardStarted.children[3].children[0], '已开启追问');
  const cardRunning = clientMod.GrillMeCommandCard({
    node: { name: 'grill-me', outcome: null },
    t: zhT,
  });
  assert.equal(cardRunning.props['data-state'], 'running');
  assert.equal(cardRunning.children[3].children[0], '正在开启追问…');
  const cardError = clientMod.GrillMeCommandCard({
    node: { name: 'grill-me', outcome: { kind: 'error', text: 'boom' } },
    t: zhT,
  });
  assert.equal(cardError.props['data-state'], 'error');
  assert.equal(cardError.children[3].children[0], 'boom');

  // Empty query lists decorated grill-me AND preserves workflow wrapper
  const rows = await proxiedCommandUi.candidates({ sessionId: 's1' }, { query: '', position: 'leading' });
  const grillRow = rows.find((r) => r.name === 'grill-me');
  const workflowRow = rows.find((r) => r.name === 'workflow');
  assert.equal(grillRow.label, '需求追问');
  assert.equal(grillRow.description, '逐枝追问澄清需求与方案');
  assert.equal(grillRow.icon, clientMod.GrillMeCommandIcon);
  assert.equal(grillRow.section, '命令');
  assert.equal(workflowRow.decoratedByWorkflow, true, 'must chain cleanly with existing commandUi wrappers');

  // Localized Chinese query finds grill-me when base candidates did not match English name
  const zhRows = await proxiedCommandUi.candidates({ sessionId: 's1' }, { query: '追问', position: 'leading' });
  assert.equal(zhRows.length, 1);
  assert.equal(zhRows[0].name, 'grill-me');
  assert.equal(zhRows[0].label, '需求追问');

  // Disposal restores pre-existing wrapper cleanly
  for (const fn of clientCleanups) fn();
  assert.equal(rawCommandUi.candidates, preExistingWrapper);
}

// 9. Official plugin manifest, patch, icon, 8 locales, detail docs, previews, and README assets
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
assert.equal(pkg.name, '@ddnoodles/dsh-grill-me');
assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
assert.equal(pkg.icon, './icon.svg');
assert.equal(pkg.exports['.'], './index.js');
assert.equal(pkg.exports['./client'], './client.js');
assert.equal(pkg.exports['./icon'], './icon.svg');
assert.equal(pkg.exports['./locale/*.json'], './locale/*.json');
assert.equal(pkg.exports['./skills/grill-me/SKILL.md'], './skills/grill-me/SKILL.md');
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-commands'), 'injects ui-commands');
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'), 'injects client-locale');
assert.equal(pkg.dependencies, undefined, 'plugin must remain zero-dependency');

const patchYml = fs.readFileSync(new URL('./cordis.patch.yml', import.meta.url), 'utf8');
assert.ok(patchYml.includes('id: dsh-grill-me'));
assert.ok(patchYml.includes("name: '@ddnoodles/dsh-grill-me'"));

const iconSvg = fs.readFileSync(new URL('./icon.svg', import.meta.url), 'utf8');
assert.ok(iconSvg.includes('viewBox="0 0 64 64"'), 'icon.svg follows crisp 64x64 minimalist style');

const ALL_LOCALES = ['zh', 'en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'];
for (const loc of ALL_LOCALES) {
  const dict = JSON.parse(fs.readFileSync(new URL(`./locale/${loc}.json`, import.meta.url), 'utf8'));
  assert.ok(dict.meta?.title, `${loc} meta.title present`);
  assert.ok(dict.meta?.description, `${loc} meta.description present`);
  assert.ok(dict.meta?.detail, `${loc} meta.detail present`);
  assert.ok(fs.existsSync(new URL(`./${dict.meta.detail}`, import.meta.url)), `${loc} detail doc exists`);
  if (loc !== 'zh') {
    assert.ok(
      fs.existsSync(new URL(`./.github/i18n/README.${loc}.md`, import.meta.url)),
      `README.${loc}.md exists`,
    );
  }
}

for (const asset of [
  'docs/preview.zh.svg',
  'docs/preview.svg',
  '.github/assets/hero.svg',
  '.github/assets/hero-dark.svg',
  '.github/assets/hero-en.svg',
  '.github/assets/hero-en-dark.svg',
  '.github/assets/logo-dsh.png',
  '.github/assets/route-01.svg',
  '.github/assets/route-02.svg',
  '.github/assets/route-03.svg',
  '.github/assets/route-04.svg',
  '.github/assets/route-05.svg',
  'README.md',
  'LICENSE',
]) {
  assert.ok(fs.existsSync(path.join(path.dirname(SKILL_DIR_PATH), '..', asset)), `${asset} exists`);
}

for (const readmePath of [
  './README.md',
  './.github/i18n/README.en.md',
  './.github/i18n/README.ja.md',
  './.github/i18n/README.de.md',
  './.github/i18n/README.es.md',
  './.github/i18n/README.fr.md',
  './.github/i18n/README.pt.md',
  './.github/i18n/README.ru.md',
]) {
  const md = fs.readFileSync(new URL(readmePath, import.meta.url), 'utf8');
  for (const r of ['route-01.svg', 'route-02.svg', 'route-03.svg', 'route-04.svg', 'route-05.svg']) {
    assert.ok(md.includes(r), `${readmePath} includes ${r}`);
  }
  assert.ok(md.includes('<details>'), `${readmePath} includes collapsible details block`);
}

console.log('dsh-grill-me: all tests passed');
