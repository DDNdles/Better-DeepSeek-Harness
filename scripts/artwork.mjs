import { mkdir, readFile, writeFile } from 'node:fs/promises';

const accents = ['#1F5FC9', '#5B95F0'];
const words = {
  zh: {
    subtitle: '为 DeepSeek Harness 指定规划模型和执行模型',
    description: '输入框开启 · 同回合交接 · 卡点重新规划',
    stats: [['02', '模型角色'], ['01', '原生会话'], ['02', '最多回退'], ['00', '额外代理层']],
    stages: [['只读规划', '独立模型与推理强度'], ['原地交接', '计划留在当前会话'], ['执行验证', '沿用 DSH 原生权限'], ['受阻回退', '读诊断，不盲重试']],
    settings: '模型编排', enable: '在此会话中启用', planner: '规划模型', executor: '执行模型', save: '保存模型组合',
    prompt: '分析项目结构，完成修改并运行测试。', phase: '规划 → 执行', orbit: '一条会话 · 两个模型',
    tune: '推理：高', standard: '推理：默认', next: '更改从下一个新回合开始生效',
  },
  en: {
    subtitle: 'Planner and executor models for DeepSeek Harness',
    description: 'Composer toggle · Same-turn hand-off · Bounded replanning',
    stats: [['02', 'MODEL ROLES'], ['01', 'NATIVE CHAT'], ['02', 'MAX HAND-BACKS'], ['00', 'EXTRA AGENTS']],
    stages: [['Read-only plan', 'Independent model and effort'], ['In-place hand-off', 'Plan stays in the current turn'], ['Execute & verify', 'Preserve native DSH permissions'], ['Bounded hand-back', 'Replan instead of retrying blindly']],
    settings: 'Orchestrator', enable: 'Enable in this conversation', planner: 'Planner', executor: 'Executor', save: 'Save model pair',
    prompt: 'Inspect the project, apply the change, and run tests.', phase: 'Plan → Execute', orbit: 'ONE CHAT · TWO MODELS',
    tune: 'Reasoning: high', standard: 'Reasoning: default', next: 'Changes take effect on the next new turn',
  },
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const svg = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">\n${body}\n</svg>\n`;
const rect = (x, y, width, height, rx, fill, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const text = (x, y, size, color, content, weight = 500, tracking = 0) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" letter-spacing="${tracking}" fill="${color}">${escape(content)}</text>`;
const line = (x1, y1, x2, y2, color, stroke = 1, dash = '') =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${stroke}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const dot = (cx, cy, r, fill, stroke = 'none', width = 1) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const font = `font-family="system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif"`;
const mark = (await readFile('icon.svg', 'utf8')).trim().split('\n').slice(1, -1).join('');
const icon = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 64})">${mark}</g>`;

function hero(copy, dark) {
  const [base, border, rings, paper, ink, mid, dim, accent] = dark
    ? ['#11161D', '#232A33', '#1B222B', '#18202B', '#ECEEF1', '#C9CDD3', '#929DAA', accents[1]]
    : ['#F7F6F2', '#E3E1DA', '#E8E6DE', '#FFFFFF', '#15181E', '#2B2F36', '#696E76', accents[0]];
  return svg(1040, 340, [
    rect(.5, .5, 1039, 339, 16, base, border),
    `<clipPath id="card">${rect(.5, .5, 1039, 339, 16, 'white')}</clipPath>`,
    `<g clip-path="url(#card)">${[64, 96, 128, 160, 192, 224, 256, 288, 320].map(radius => dot(1040, 340, radius, 'none', rings)).join('')}</g>`,
    `<g ${font}>`,
    rect(56, 50, 8, 8, 1, accent), text(77, 58, 11, dim, 'DEEPSEEK HARNESS  /  PLUGIN', 650, 2.2),
    rect(56, 82, 54, 54, 12, paper, border), icon(63, 89, 40),
    text(129, 126, 45, ink, 'dsh-orchestrator', 760, -1.9),
    text(56, 179, 21, mid, copy.subtitle, 650),
    text(56, 208, 14, dim, copy.description),
    ...copy.stats.map(([value, label], index) => {
      const x = 56 + index * 137;
      return `${index ? line(x - 16, 238, x - 16, 291, border) : ''}${text(x, 268, 28, ink, value, 750)}${text(x, 290, 10, dim, label, 650, 1)}`;
    }),
    dot(640, 54, 3.5, accent), text(659, 58, 10, dim, copy.orbit, 650, 1.4),
    line(640, 58, 640, 210, accent, 2), line(640, 210, 640, 267, dim, 1.2, '3 5'),
    ...copy.stages.map(([title, subtitle], index) => {
      const y = 105 + index * 54;
      return `${dot(640, y, 6, base, accent, 2)}${index === 1 ? dot(640, y, 2.3, accent) : ''}${text(661, y + 1, 17, ink, title, 700)}${text(661, y + 19, 12, dim, subtitle)}`;
    }),
    '</g>',
  ].join('\n'));
}

function preview(copy) {
  const blue = '#3A7BE0';
  const ink = '#16243A';
  const muted = '#596C84';
  const border = '#E4EAF6';
  return svg(640, 300, [
    rect(0, 0, 640, 300, 14, '#F5F6FC'),
    `<g ${font}>`,
    rect(18, 18, 126, 264, 12, '#FFF', border),
    dot(36, 36, 7, blue), text(48, 40, 10.5, ink, 'DSH', 700),
    rect(28, 55, 106, 22, 6, '#F8FAFC'), rect(38, 63, 53, 6, 3, '#CBD5E1'),
    rect(28, 83, 106, 22, 6, '#F8FAFC'), rect(38, 91, 44, 6, 3, '#CBD5E1'),
    rect(26, 113, 110, 28, 8, '#EFF6FF', '#C6DAFC'),
    icon(34, 120, 14), text(54, 131, 10, accents[0], copy.settings, 650),
    ...[69, 94, 72].map((width, index) => rect(28, 154 + index * 14, width, 5, 2.5, '#E8EDF5')),
    rect(156, 18, 466, 264, 12, '#FFF', '#D5DFF8'),
    rect(174, 33, 148, 29, 8, '#F1F5FD'), text(185, 51, 10.5, muted, 'DeepSeek Harness', 650),
    rect(174, 78, 198, 37, 9, '#F6F8FE'), text(183, 100, 8.5, ink, copy.prompt),
    rect(174, 129, 110, 22, 8, '#EBF3FF'), text(184, 143.5, 10, accents[0], copy.phase, 650),
    ...[139, 111, 85].map((width, index) => rect(175, 165 + index * 10, width, 3, 1.5, '#E1E8F2')),
    rect(174, 216, 198, 47, 10, '#FFF', '#DCE5F5'),
    rect(183, 226, 88, 4, 2, '#DAE3F2'),
    rect(302, 236, 26, 20, 6, '#E8F2FF', '#BDD6FF'), icon(307, 238, 16),
    rect(335, 235, 27, 22, 7, blue), `<path d="M348.5 251v-10m-4 4 4-4 4 4" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M327 246h29q22 0 22-19v-28" stroke="${blue}" stroke-width="1.2" stroke-dasharray="3 3"/>`,
    rect(391, 39, 214, 221, 12, '#EAF0FC'),
    rect(388, 34, 214, 221, 12, '#FFF', '#CCDCF8'),
    icon(402, 47, 18), text(425, 61, 13.5, ink, copy.settings, 750),
    line(401, 73, 588, 73, border),
    text(402, 94, 10.2, ink, copy.enable, 650),
    rect(557, 82, 29, 16, 8, blue), dot(577, 90, 5.5, '#FFF'),
    text(402, 112, 8.1, muted, copy.next),
    rect(401, 122, 89, 77, 8, '#F8FAFF', border), rect(499, 122, 89, 77, 8, '#F8FAFF', border),
    text(409, 143, 10, ink, copy.planner, 720), text(507, 143, 10, ink, copy.executor, 720),
    rect(408, 152, 75, 20, 5, '#FFF', '#DCE5F5'), rect(506, 152, 75, 20, 5, '#FFF', '#DCE5F5'),
    text(414, 166, 8.4, ink, 'Model A'), text(512, 166, 8.4, ink, 'Model B'),
    `<path d="m472 161 3 3 3-3m92 0 3 3 3-3" stroke="${muted}" stroke-linejoin="round"/>`,
    text(409, 187, 7.4, muted, copy.tune), text(507, 187, 7.4, muted, copy.standard),
    rect(401, 213, 96, 24, 7, blue), text(411, 229, 9.2, '#FFF', copy.save, 650),
    '</g>',
  ].join('\n'));
}

function route(active) {
  const labels = ['ARCHITECTURE', 'QUICK START', 'COMPOSER', 'BEHAVIOR', 'DEVELOPMENT'];
  const points = [96, 306, 516, 726, 936];
  return svg(960, 60, [
    `<g ${font}>`, text(0, 48, 26, '#3A7BE0', String(active + 1).padStart(2, '0'), 760),
    ...points.slice(1).map((point, index) =>
      line(points[index] + 11, 38, point - 10, '#8B949E', 1.2, '3 5')),
    ...points.map((point, index) => dot(point, 38, active === index ? 8.5 : 4.5, 'none',
      active === index ? '#3A7BE0' : '#8B949E', active === index ? 2 : 1.5)),
    dot(points[active], 38, 4, '#3A7BE0'),
    line(points[active] - 38, 38, points[active] - 11, 38, '#3A7BE0', 2),
    `<g text-anchor="${active === 4 ? 'end' : 'middle'}">${text(points[active], 14, 10, '#3A7BE0', labels[active], 750, 1)}</g>`,
    '</g>',
  ].join('\n'));
}

await mkdir('.github/assets', { recursive: true });
await mkdir('docs', { recursive: true });
for (const [language, copy] of Object.entries(words)) {
  for (const dark of [false, true]) {
    await writeFile(`.github/assets/hero${language === 'en' ? '-en' : ''}${dark ? '-dark' : ''}.svg`, hero(copy, dark));
  }
  await writeFile(`docs/preview${language === 'zh' ? '.zh' : ''}.svg`, preview(copy));
}
for (let index = 0; index < 5; index++) {
  await writeFile(`.github/assets/route-0${index + 1}.svg`, route(index));
}
