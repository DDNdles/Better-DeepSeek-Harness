import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { DSHO_WEB, DSHO_SMOKE_TRACE, DSHO_BROWSER = 'playwright-core', DSHO_VIS } = process.env;
assert(DSHO_WEB && DSHO_SMOKE_TRACE, 'Supply the isolated DSH URL and fixture trace path.');
const url = new URL(DSHO_WEB);
assert.equal(url.hostname, '127.0.0.1', 'This test operates on a loopback DSH fixture only.');
const { chromium } = require(DSHO_BROWSER);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 820 }, locale: 'zh-CN' });
const screenshot = async name => {
  if (!DSHO_VIS) return;
  await mkdir(DSHO_VIS, { recursive: true });
  await page.screenshot({ path: join(DSHO_VIS, name), animations: 'disabled' });
};
try {
  await page.goto(url.href);
  await page.getByRole('button', { name: '继续', exact: true }).click();
  const trigger = page.getByRole('button', { name: /选择模型，当前 fixture-base/ });
  const menu = page.getByRole('menu', { name: '模型与推理等级' });
  const entry = menu.getByRole('menuitem', { name: /模型编排/ });
  const settings = menu.getByRole('group', { name: '模型编排', exact: true });
  const planner = menu.getByRole('group', { name: '规划模型', exact: true });
  assert.equal(await page.getByRole('button', { name: /模型编排/ }).count(), 0);
  await trigger.click();
  await menu.getByRole('menuitem', { name: /^模型 fixture-base/ }).waitFor();
  await menu.getByRole('menuitem', { name: /^推理等级/ }).waitFor();
  await menu.getByRole('menuitem', { name: '模型编排 已关闭', exact: true }).waitFor();
  await screenshot('native-model-menu.png');
  await entry.click();
  await settings.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await menu.getByRole('menuitem', { name: /^模型 fixture-base/ }).waitFor({ state: 'hidden' });
  await menu.getByRole('switch', { name: '启用智能体团队协作' }).waitFor({ state: 'hidden' });
  const initialPlanner = settings.getByRole('menuitem', { name: /^规划模型 选择模型/ });
  await initialPlanner.waitFor();
  await settings.getByRole('menuitem', { name: '返回', exact: true }).waitFor();
  assert.equal(await settings.getByText('请先保存两个模型，再启用编排。', { exact: true }).count(), 0);
  assert.equal(await settings.getByRole('switch', { name: '在此会话中启用' }).isDisabled(), true);
  const typography = element => {
    const { fontSize, lineHeight } = getComputedStyle(element);
    return { fontSize, lineHeight };
  };
  assert.deepEqual(await settings.getByText('在此会话中启用', { exact: true }).evaluate(typography),
    await initialPlanner.evaluate(typography));
  await screenshot('native-empty-orchestration-menu.png');
  await initialPlanner.click();
  const search = planner.getByRole('searchbox', { name: '搜索模型' });
  await search.fill('不存在');
  await planner.getByText('没有匹配的模型。').waitFor();
  await search.fill('planner');
  const filteredOptions = planner.getByRole('group', { name: 'dsho-fixture' }).getByRole('menuitem');
  await filteredOptions.getByText('fixture-planner', { exact: true }).waitFor();
  assert.equal(await filteredOptions.count(), 1);
  await screenshot('native-planner-picker.png');
  await search.press('Enter');
  await settings.getByRole('menuitem', { name: /^执行模型 选择模型/ }).click();
  const longName = 'fixture-executor-with-an-extraordinarily-long-display-name · routing group';
  await menu.getByRole('menuitem', { name: longName, exact: true }).click();
  await settings.getByRole('menuitem', { name: /^规划模型 · 推理强度/ }).click();
  await menu.getByRole('menuitem', { name: 'High', exact: true }).click();
  await settings.getByRole('menuitem', { name: /^执行模型 · 推理强度/ }).click();
  await menu.getByRole('menuitem', { name: 'Low', exact: true }).click();
  await settings.getByRole('menuitem', { name: '保存模型组合', exact: true }).click();
  await settings.getByText('已保存模型组合。').waitFor();
  await settings.getByRole('switch', { name: '在此会话中启用' }).click();
  await settings.getByRole('switch', { name: '在此会话中启用', checked: true }).waitFor();
  const checkLayout = async narrow => {
    const bounds = await settings.evaluate(pane => {
      const row = pane.querySelector('[data-dsho-row="model-executor"]');
      const range = document.createRange();
      range.selectNodeContents(row.querySelector('.dsho-menu-status'));
      const lines = Array.from(range.getClientRects());
      range.selectNodeContents(row.querySelector('.dsho-value-label'));
      const labelLines = range.getClientRects().length;
      const surface = pane.closest('[data-menu-material]');
      const card = surface.getBoundingClientRect();
      return {
        paneWidth: pane.clientWidth, paneScrollWidth: pane.scrollWidth, menuWidth: surface.clientWidth,
        menuScrollWidth: surface.scrollWidth, lineCount: lines.length, fitsViewport: card.left >= 0 && card.right <= innerWidth,
        fitsCard: lines.every(line => line.left >= card.left && line.right <= card.right), labelLines,
      };
    });
    assert(bounds.paneScrollWidth <= bounds.paneWidth && bounds.menuScrollWidth <= bounds.menuWidth, JSON.stringify(bounds));
    assert(bounds.fitsViewport && bounds.fitsCard, JSON.stringify(bounds));
    assert.equal(bounds.labelLines, 1, JSON.stringify(bounds));
    if (narrow) assert(bounds.lineCount > 1, JSON.stringify(bounds));
    else assert.equal(bounds.lineCount, 1, JSON.stringify(bounds));
  };
  await checkLayout(false);
  await screenshot('native-model-pair.png');
  await page.setViewportSize({ width: 430, height: 740 });
  await checkLayout(true);
  await screenshot('native-model-pair-narrow.png');
  await page.setViewportSize({ width: 1280, height: 820 });
  await settings.getByRole('menuitem', { name: '返回', exact: true }).click();
  assert(await entry.evaluate(button => button === document.activeElement));
  await entry.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(button => button === document.activeElement), true);

  const send = async text => {
    await page.locator('[data-composer-input][contenteditable="true"]').fill(text);
    await page.getByRole('button', { name: '发送消息', exact: true }).click();
  };
  await send('Run the local orchestration smoke test.');
  await page.getByText('ORCHESTRATOR_SMOKE_COMPLETE', { exact: true }).waitFor();
  await page.getByRole('button', { name: /选择模型，当前 fixture-base/ }).waitFor();
  await screenshot('native-handoff.png');

  const rows = async () => (await readFile(DSHO_SMOKE_TRACE, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
  const isOrchestrated = row => row.tools.includes('orchestrator_handoff') || row.tools.includes('orchestrator_replan');
  const routed = (await rows()).filter(isOrchestrated);
  const session = routed.at(-1)?.session;
  const steps = routed.filter(row => row.session === session);
  assert.deepEqual(steps.map(row => [row.model, row.effort]), [
    ['fixture-planner', 'high'], ['fixture-executor', 'low'],
    ['fixture-planner', 'high'], ['fixture-executor', 'low'],
  ]);
  for (const step of steps) {
    if (step.model === 'fixture-planner') {
      assert.deepEqual(step.tools.toSorted(), ['glob', 'grep', 'orchestrator_handoff', 'read']);
    } else assert(step.tools.includes('write'));
  }

  await trigger.click();
  await menu.getByRole('menuitem', { name: '模型编排 已开启', exact: true }).waitFor();
  await entry.focus();
  await entry.press('Enter');
  await settings.getByRole('menuitem', { name: /^规划模型 fixture-planner/ }).click();
  const currentPlanner = planner.getByRole('menuitem', { name: 'fixture-planner', exact: true });
  assert.equal(await currentPlanner.getAttribute('aria-current'), 'page');
  await currentPlanner.press('Escape');
  await settings.getByRole('switch', { name: '在此会话中启用', checked: true }).click();
  await settings.getByRole('switch', { name: '在此会话中启用', checked: false }).waitFor();
  await settings.getByRole('menuitem', { name: '返回', exact: true }).press('Escape');
  await entry.press('Escape');
  await send('Verify normal model routing after disabling orchestration.');
  await page.getByRole('button', { name: '发送消息', exact: true }).waitFor();
  const latest = (await rows()).filter(row => row.session === session && row.tools.length).at(-1);
  assert.equal(latest?.model, 'fixture-base');
  assert(!isOrchestrated(latest));
  console.log('Native Web smoke passed: routing, independent effort, permissions, hand-back, restore and opt-out.');
} catch (error) {
  await screenshot('native-failure.png');
  console.error((await page.locator('body').innerText()).slice(-5000));
  throw error;
} finally {
  await browser.close();
}
