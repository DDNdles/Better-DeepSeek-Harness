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
  const dialog = page.getByRole('dialog', { name: '模型编排' });
  assert.equal(await page.getByRole('button', { name: /模型编排/ }).count(), 0);
  await trigger.click();
  await menu.getByRole('menuitem', { name: /^模型 fixture-base/ }).waitFor();
  await menu.getByRole('menuitem', { name: /^推理等级/ }).waitFor();
  await menu.getByRole('menuitem', { name: '模型编排 已关闭', exact: true }).waitFor();
  await screenshot('native-model-menu.png');
  await entry.click();
  await menu.waitFor({ state: 'hidden' });
  await dialog.getByLabel('规划模型', { exact: true }).selectOption({ label: 'fixture-planner' });
  await dialog.getByLabel('执行模型', { exact: true }).selectOption({ label: 'fixture-executor' });
  await dialog.getByLabel('规划模型 · 推理强度', { exact: true }).selectOption('high');
  await dialog.getByLabel('执行模型 · 推理强度', { exact: true }).selectOption('low');
  await dialog.getByRole('button', { name: '保存模型组合', exact: true }).click();
  await dialog.getByText('已保存模型组合。').waitFor();
  await dialog.getByRole('switch', { name: '在此会话中启用' }).click();
  await dialog.getByRole('switch', { name: '在此会话中启用', checked: true }).waitFor();
  await screenshot('native-model-pair.png');
  await dialog.getByRole('button', { name: '关闭', exact: true }).click();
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
  await menu.waitFor({ state: 'hidden' });
  await dialog.getByRole('switch', { name: '在此会话中启用', checked: true }).click();
  await dialog.getByRole('switch', { name: '在此会话中启用', checked: false }).waitFor();
  await dialog.getByRole('button', { name: '关闭', exact: true }).click();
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
