#!/usr/bin/env node
/**
 * Dev-only visual harness: screenshots the reference site and/or our local build
 * at the three breakpoints we design for, so layout parity can be checked
 * objectively instead of by description.
 *
 * Usage:
 *   node scripts/screenshot.mjs --url http://localhost:4321/id/ --name home
 *   REFERENCE_ORIGIN=https://your-reference.example \
 *     node scripts/screenshot.mjs --reference home=/id/ --name our-home
 *
 * Output: /tmp/khan-shots/<name>-<width>.png
 */
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = '/tmp/khan-shots';
const WIDTHS = [1440, 768, 390];
const HEIGHTS = { 1440: 3600, 768: 3200, 390: 2600 };
const REFERENCE_ORIGIN = process.env.REFERENCE_ORIGIN ?? '';

const args = process.argv.slice(2);
const getArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const target = getArg('url') ?? 'http://localhost:4321/id/';
const reference = getArg('reference');
const name = getArg('name') ?? 'page';

if (reference && !REFERENCE_ORIGIN) {
  console.error(
    '--reference needs REFERENCE_ORIGIN (e.g. REFERENCE_ORIGIN=https://your-reference.example)',
  );
  process.exit(1);
}

const CHROME =
  process.env.CHROME_PATH ??
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(Boolean);

function shoot(url, file, width) {
  const height = HEIGHTS[width] ?? 3000;

  return new Promise((resolve, reject) => {
    const child = spawn(
      CHROME,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        `--window-size=${width},${height}`,
        `--screenshot=${file}`,
        url,
      ],
      { stdio: 'ignore' },
    );

    child.on('error', reject);
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`chrome exited ${code}`))));
  });
}

await mkdir(OUT_DIR, { recursive: true });

const jobs = [];

if (reference) {
  const [refName, refPath = '/'] = reference.split('=');
  const url = `${REFERENCE_ORIGIN}${refPath}`;

  for (const width of WIDTHS) {
    jobs.push({
      url,
      file: path.join(OUT_DIR, `ref-${refName}-${width}.png`),
      width,
      label: `reference ${refPath} @${width}`,
    });
  }
}

for (const width of WIDTHS) {
  jobs.push({
    url: target,
    file: path.join(OUT_DIR, `${name}-${width}.png`),
    width,
    label: `${target} @${width}`,
  });
}

for (const job of jobs) {
  process.stdout.write(`• ${job.label} … `);
  await shoot(job.url, job.file, job.width);
  console.log(`→ ${job.file}`);
}

console.log(`\nScreenshots written to ${OUT_DIR}`);
