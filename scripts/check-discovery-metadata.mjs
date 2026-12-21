import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPngDimensions } from './render-storefront-assets.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REQUIRED_KEYWORDS = ['dsh-plugin', 'deepseek-harness'];

export function validateDiscoveryMetadata(rootDir = ROOT) {
  const errors = [];
  const warnings = [];
  const bundlePkgPath = path.join(rootDir, 'packages', 'bundle', 'package.json');

  if (!fs.existsSync(bundlePkgPath)) {
    errors.push('Missing packages/bundle/package.json');
    return { ok: false, errors, warnings };
  }

  const pkg = JSON.parse(fs.readFileSync(bundlePkgPath, 'utf8'));
  const keywords = Array.isArray(pkg.keywords) ? pkg.keywords : [];
  for (const kw of REQUIRED_KEYWORDS) {
    if (!keywords.includes(kw)) {
      errors.push(`packages/bundle/package.json missing required keyword "${kw}"`);
    }
  }

  const repoUrl = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url || '';
  if (!/github\.com\/DDNdles\/Better-DeepSeek-Harness(?:\.git)?$/i.test(repoUrl)) {
    errors.push(`packages/bundle/package.json repository.url does not point to DDNdles/Better-DeepSeek-Harness (got "${repoUrl}")`);
  }

  if (typeof pkg.description !== 'string' || pkg.description.trim().length < 15) {
    errors.push('packages/bundle/package.json description must be at least 15 characters');
  }

  if (typeof pkg.license !== 'string' || !pkg.license.trim()) {
    errors.push('packages/bundle/package.json missing license');
  }

  const iconPath = path.join(rootDir, 'assets', 'icon-180.png');
  if (!fs.existsSync(iconPath)) {
    errors.push('Missing storefront card icon assets/icon-180.png');
  } else {
    try {
      const { width, height } = readPngDimensions(iconPath);
      if (width !== 180 || height !== 180) {
        errors.push(`assets/icon-180.png must be 180x180 (got ${width}x${height})`);
      }
    } catch (err) {
      errors.push(`assets/icon-180.png invalid: ${err.message}`);
    }
  }

  const screenshotsPath = path.join(rootDir, 'screenshots.json');
  if (!fs.existsSync(screenshotsPath)) {
    errors.push('Missing screenshots.json');
  } else {
    try {
      const list = JSON.parse(fs.readFileSync(screenshotsPath, 'utf8'));
      if (!Array.isArray(list) || list.length === 0) {
        errors.push('screenshots.json must be a non-empty JSON array of image paths');
      } else {
        for (const rel of list) {
          if (typeof rel !== 'string' || !rel.endsWith('.png')) {
            errors.push(`screenshots.json entry must be a .png path (got ${JSON.stringify(rel)})`);
            continue;
          }
          const abs = path.join(rootDir, rel);
          if (!fs.existsSync(abs)) {
            errors.push(`screenshots.json references missing file: ${rel}`);
            continue;
          }
          const { width, height } = readPngDimensions(abs);
          if (width < 640 || height < 300) {
            warnings.push(`Screenshot ${rel} is smaller than recommended 640x300 (${width}x${height})`);
          }
        }
      }
    } catch (err) {
      errors.push(`screenshots.json invalid JSON: ${err.message}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    packageName: pkg.name,
    version: pkg.version,
    keywords,
  };
}

function main() {
  const json = process.argv.includes('--json');
  const result = validateDiscoveryMetadata(ROOT);
  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    for (const w of result.warnings) console.warn(`[discovery] WARN: ${w}`);
    for (const e of result.errors) console.error(`[discovery] ERROR: ${e}`);
    if (result.ok) {
      console.log(
        `[discovery] OK (${result.packageName}@${result.version}, ${result.keywords.length} keywords, icon-180.png + screenshots.json valid)`,
      );
    }
  }
  if (!result.ok) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
