import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const STOREFRONT_TARGETS = [
  {
    id: 'icon',
    kind: 'icon-card',
    source: 'packages/bundle/icon.svg',
    output: 'assets/icon-180.png',
    width: 180,
    height: 180,
  },
  {
    id: 'preview-en',
    kind: 'svg',
    source: 'docs/preview.svg',
    output: 'assets/preview-en.png',
    width: 1280,
    height: 600,
  },
  {
    id: 'preview-zh',
    kind: 'svg',
    source: 'docs/preview.zh.svg',
    output: 'assets/preview-zh.png',
    width: 1280,
    height: 600,
  },
  {
    id: 'hero-en',
    kind: 'svg',
    source: '.github/assets/hero-en.svg',
    output: 'assets/hero-en.png',
    width: 2080,
    height: 680,
  },
];

export const SCREENSHOT_MANIFEST = [
  'assets/preview-en.png',
  'assets/preview-zh.png',
  'assets/hero-en.png',
];

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`Invalid PNG signature: ${filePath}`);
  }
  const ihdrType = buf.subarray(12, 16).toString('ascii');
  if (ihdrType !== 'IHDR') {
    throw new Error(`Missing PNG IHDR header: ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

export function buildIconCardSvg(iconSvgRaw, size = 180) {
  const inner = iconSvgRaw
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .trim();
  const scale = size / 36;
  return [
    `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">`,
    `  <defs>`,
    `    <linearGradient id="bdsh_card_bg" x1="0" y1="0" x2="${size}" y2="${size}" gradientUnits="userSpaceOnUse">`,
    `      <stop offset="0%" stop-color="#FFFFFF" />`,
    `      <stop offset="100%" stop-color="#EEF4FF" />`,
    `    </linearGradient>`,
    `  </defs>`,
    `  <rect width="${size}" height="${size}" fill="url(#bdsh_card_bg)" />`,
    `  <g transform="scale(${scale})">`,
    inner,
    `  </g>`,
    `</svg>`,
  ].join('\n');
}

function hasCommand(cmd, args = ['--version']) {
  const res = spawnSync(cmd, args, { stdio: 'ignore', shell: false });
  return !res.error && res.status === 0;
}

function findPythonWithPlaywright() {
  for (const py of process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python']) {
    const args = py === 'py' ? ['-3', '-c', 'import playwright.sync_api'] : ['-c', 'import playwright.sync_api'];
    const res = spawnSync(py, args, { stdio: 'ignore', shell: false });
    if (!res.error && res.status === 0) {
      return { cmd: py, prefixArgs: py === 'py' ? ['-3'] : [] };
    }
  }
  return null;
}

function renderWithRsvg(jobs) {
  for (const job of jobs) {
    fs.mkdirSync(path.dirname(job.outputPath), { recursive: true });
    execFileSync(
      'rsvg-convert',
      ['-w', String(job.width), '-h', String(job.height), '-o', job.outputPath, job.svgPath],
      { stdio: 'pipe' },
    );
  }
}

function renderWithPythonPlaywright(pyInfo, jobs) {
  const script = `
import json, sys, pathlib
from playwright.sync_api import sync_playwright

jobs = json.loads(sys.stdin.read())
with sync_playwright() as p:
    browser = p.chromium.launch()
    for job in jobs:
        svg_text = pathlib.Path(job["svgPath"]).read_text(encoding="utf-8")
        out_path = pathlib.Path(job["outputPath"])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        w = int(job["width"])
        h = int(job["height"])
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
        html, body {{ margin: 0; padding: 0; width: {w}px; height: {h}px; overflow: hidden; background: transparent; }}
        svg {{ display: block; width: {w}px; height: {h}px; }}
        </style></head><body>{svg_text}</body></html>"""
        page.set_content(html, wait_until="load")
        page.screenshot(path=str(out_path), clip={"x": 0, "y": 0, "width": w, "height": h})
        page.close()
    browser.close()
`;
  const res = spawnSync(pyInfo.cmd, [...pyInfo.prefixArgs, '-c', script], {
    input: JSON.stringify(jobs),
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  if (res.status !== 0) {
    throw new Error(`Playwright render failed (exit ${res.status}): ${res.stderr || res.stdout}`);
  }
}

function parseArgs(argv) {
  let checkOnly = false;
  let optional = false;
  let backend = 'auto';
  for (const arg of argv) {
    if (arg === '--check') checkOnly = true;
    else if (arg === '--optional') optional = true;
    else if (arg.startsWith('--backend=')) backend = arg.slice('--backend='.length);
    else throw new Error(`Unknown option: ${arg}`);
  }
  return { checkOnly, optional, backend };
}

function verifyOutputs(rootDir) {
  for (const target of STOREFRONT_TARGETS) {
    const outPath = path.join(rootDir, target.output);
    if (!fs.existsSync(outPath)) {
      throw new Error(`Missing storefront asset: ${target.output}`);
    }
    const { width, height } = readPngDimensions(outPath);
    if (width !== target.width || height !== target.height) {
      throw new Error(
        `Unexpected dimensions for ${target.output}: got ${width}x${height}, expected ${target.width}x${target.height}`,
      );
    }
  }
  const manifestPath = path.join(rootDir, 'screenshots.json');
  const expectedManifest = `${JSON.stringify(SCREENSHOT_MANIFEST, null, 2)}\n`;
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Missing screenshots.json');
  }
  const actual = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (JSON.stringify(actual) !== JSON.stringify(SCREENSHOT_MANIFEST)) {
    throw new Error(`screenshots.json drifted from expected manifest (${expectedManifest.trim()})`);
  }
}

function main() {
  const { checkOnly, optional, backend } = parseArgs(process.argv.slice(2));
  if (checkOnly) {
    verifyOutputs(ROOT);
    console.log('[render-storefront-assets] Verified all storefront PNGs and screenshots.json.');
    return;
  }

  let selected = backend;
  let pyInfo = null;
  if (selected === 'auto') {
    if (hasCommand('rsvg-convert')) {
      selected = 'rsvg';
    } else {
      pyInfo = findPythonWithPlaywright();
      if (pyInfo) selected = 'playwright';
    }
  } else if (selected === 'playwright') {
    pyInfo = findPythonWithPlaywright();
    if (!pyInfo) selected = 'none';
  } else if (selected === 'rsvg' && !hasCommand('rsvg-convert')) {
    selected = 'none';
  }

  if (selected !== 'rsvg' && selected !== 'playwright') {
    const msg =
      '[render-storefront-assets] Neither rsvg-convert nor Python Playwright is available; cannot re-render PNGs.';
    if (optional) {
      console.warn(`${msg} (--optional set; skipping)`);
      return;
    }
    console.error(msg);
    process.exit(1);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bdsh-storefront-'));
  try {
    const jobs = STOREFRONT_TARGETS.map((target) => {
      const sourcePath = path.join(ROOT, target.source);
      if (!fs.existsSync(sourcePath)) {
        throw new Error(`Missing source SVG: ${target.source}`);
      }
      let svgPath = sourcePath;
      if (target.kind === 'icon-card') {
        const cardSvg = buildIconCardSvg(fs.readFileSync(sourcePath, 'utf8'), target.width);
        svgPath = path.join(tmpDir, 'icon-card.svg');
        fs.writeFileSync(svgPath, cardSvg, 'utf8');
      }
      return {
        id: target.id,
        svgPath,
        outputPath: path.join(ROOT, target.output),
        width: target.width,
        height: target.height,
      };
    });

    if (selected === 'rsvg') {
      renderWithRsvg(jobs);
    } else {
      renderWithPythonPlaywright(pyInfo, jobs);
    }

    fs.writeFileSync(
      path.join(ROOT, 'screenshots.json'),
      `${JSON.stringify(SCREENSHOT_MANIFEST, null, 2)}\n`,
      'utf8',
    );
    verifyOutputs(ROOT);
    console.log(`[render-storefront-assets] Rendered ${jobs.length} PNGs via ${selected}.`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
