#!/usr/bin/env node
/**
 * Validates that each seed project works for someone who copies it:
 *
 *   1. copy the seed to a temp dir (no node_modules / build output, as a user would have it)
 *   2. `npm install` + `npm run build` must succeed
 *   3. the dev server and the production build are each started and opened in a headless browser
 *   4. the grid must render its data, side bar, row group panel and status bar with no console errors
 *      (apart from AG Grid's licence banner, since the seeds ship a placeholder key)
 *
 * Usage:
 *   node validate-seeds.mjs                 # every seed
 *   node validate-seeds.mjs vite-react      # only the named seeds
 *   PW_CHANNEL=chrome node validate-seeds.mjs   # use installed Chrome instead of Playwright's Chromium
 *   KEEP=1 node validate-seeds.mjs          # keep the temp copies for debugging
 */
import { spawn, spawnSync } from 'node:child_process';
import { cp, mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = join(root, 'enterprise', 'packages');

/**
 * How to run each seed. `dev` is the command a user runs for development (see the README),
 * `build` is the production build and `serve` says how its output is served.
 * Seeds not listed here are reported as a failure so a new seed can't be forgotten.
 */
const SEEDS = {
  'angular-cli': {
    dev: (port) => `npm start -- --port ${port}`,
    serve: { type: 'static', dir: 'dist/angular-cli/browser' },
  },
  'create-next-app': {
    dev: (port) => `npm run dev -- -p ${port}`,
    serve: { type: 'command', start: (port) => `npm start -- -p ${port}` },
  },
  'javascript-umd': { build: false, dev: null, serve: { type: 'static', dir: '.' } },
  'nuxt-vue3': {
    dev: (port) => `npm run dev -- --port ${port}`,
    serve: { type: 'command', start: (port) => `node .output/server/index.mjs`, env: (port) => ({ PORT: String(port) }) },
  },
  'vite-react': { dev: (port) => `npm run dev -- --port ${port} --strictPort`, serve: { type: 'static', dir: 'dist' } },
  'vite-typescript': { dev: (port) => `npm run dev -- --port ${port} --strictPort`, serve: { type: 'static', dir: 'dist' } },
  'vite-vue3': { dev: (port) => `npm run dev -- --port ${port} --strictPort`, serve: { type: 'static', dir: 'dist' } },
  'webpack5-javascript': { dev: (port) => `npm start -- --port ${port}`, serve: { type: 'static', dir: 'dist' } },
  'webpack5-typescript': { dev: (port) => `npm start -- --port ${port}`, serve: { type: 'static', dir: 'dist' } },
};

const COPY_EXCLUDES = new Set(['node_modules', 'dist', 'build', '.next', '_next', '.nuxt', '.output', '.angular', '.vite', 'package-lock.json']);
const log = (seed, msg) => console.log(`[${seed}] ${msg}`);

let nextPort = 4300;
const allocatePort = () => nextPort++;

// ---------------------------------------------------------------- helpers

function run(seed, cmd, cwd, label) {
  log(seed, `${label}: ${cmd}`);
  const res = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', env: { ...process.env, CI: '1', NO_COLOR: '1' } });
  if (res.status !== 0) {
    throw new Error(`${label} failed (exit ${res.status})\n${(res.stdout || '').slice(-2500)}\n${(res.stderr || '').slice(-2500)}`);
  }
}

/** Starts a long-running process in its own process group so the whole tree can be stopped. */
function startProcess(seed, cmd, cwd, env = {}) {
  log(seed, `start: ${cmd}`);
  const child = spawn(cmd, { cwd, shell: true, detached: true, env: { ...process.env, CI: '1', NO_COLOR: '1', ...env } });
  let output = '';
  child.stdout.on('data', (d) => (output += d));
  child.stderr.on('data', (d) => (output += d));
  return {
    output: () => output.slice(-2500),
    stop: () => {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch {
        /* already gone */
      }
    },
  };
}

async function waitForUrl(url, proc, timeoutMs = 180_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${url} did not respond within ${timeoutMs / 1000}s\n${proc?.output() ?? ''}`);
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.map': 'application/json' };

/** Minimal static file server (no dependencies). */
function serveStatic(dir, port) {
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = join(dir, path);
      if (!file.startsWith(dir)) throw new Error('outside root');
      if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ stop: () => server.close() })));
}

// ---------------------------------------------------------------- browser check

const LICENCE_NOISE = /\*{10,}|licen[sc]e/i;

async function checkGrid(browser, seed, url, label) {
  const page = await browser.newPage();
  const problems = [];
  page.on('console', (m) => {
    // browsers request /favicon.ico on their own; seeds don't ship one
    if (m.location().url.endsWith('/favicon.ico')) return;
    if ((m.type() === 'error' || m.type() === 'warning') && !LICENCE_NOISE.test(m.text())) {
      problems.push(`console.${m.type()}: ${m.text().slice(0, 300)}`);
    }
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`));

  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
    await page.waitForSelector('.ag-root-wrapper', { timeout: 30_000 });
    await page.waitForSelector('.ag-cell', { timeout: 30_000 });

    // (the selection checkbox column has no text, hence the filter(Boolean) on headers and cells)
    const headers = await page.$$eval('.ag-header .ag-header-cell-text', (els) => els.map((e) => e.textContent.trim()).filter(Boolean));
    const firstRow = await page.$$eval('.ag-row[row-index="0"] .ag-cell', (els) => els.map((e) => e.textContent.trim()).filter(Boolean));
    const status = await page.$eval('.ag-status-bar', (e) => e.textContent.replace(/\s+/g, ''));
    const height = await page.$eval('.ag-root-wrapper', (e) => e.getBoundingClientRect().height);
    // Enterprise features that only render when the enterprise modules are registered
    const hasSideBar = (await page.$('.ag-side-bar')) !== null;
    const hasGroupPanel = (await page.$('.ag-column-drop')) !== null;

    if (headers.join(',') !== 'Make,Model,Type,Fuel,Year,Price') problems.push(`unexpected headers: ${headers.join()}`);
    if (firstRow.join('|') !== 'Toyota|Celica|Sports|Petrol|2021|$35,000') problems.push(`unexpected first row: ${firstRow.join('|')}`);
    if (!status.includes('Rows:20')) problems.push(`status bar does not show 20 rows: "${status}"`);
    if (height < 300) problems.push(`grid has no usable height (${height}px)`);
    if (!hasSideBar) problems.push('side bar is missing (enterprise modules not registered?)');
    if (!hasGroupPanel) problems.push('row group panel is missing (enterprise modules not registered?)');
  } catch (e) {
    problems.push(`grid did not render: ${e.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }

  if (problems.length) throw new Error(`${label} (${url}) had problems:\n  - ${problems.join('\n  - ')}`);
  log(seed, `${label}: OK`);
}

// ---------------------------------------------------------------- per seed

async function validateSeed(browser, seed) {
  const cfg = SEEDS[seed];
  if (!cfg) throw new Error(`no validation config for "${seed}" - add it to SEEDS in validate-seeds.mjs`);

  const work = await mkdtemp(join(tmpdir(), `seed-${seed}-`));
  const dir = join(work, seed);
  const stops = [];
  try {
    await cp(join(packagesDir, seed), dir, { recursive: true, filter: (src) => !COPY_EXCLUDES.has(src.split('/').pop()) });

    run(seed, 'npm install --no-audit --no-fund', dir, 'install');

    // Development server, as the README tells users to run it
    if (cfg.dev) {
      const port = allocatePort();
      const proc = startProcess(seed, cfg.dev(port), dir);
      stops.push(proc.stop);
      const url = `http://localhost:${port}/`;
      await waitForUrl(url, proc);
      await checkGrid(browser, seed, url, 'dev server');
      proc.stop();
      await new Promise((r) => setTimeout(r, 1000));
    }

    // Production build
    if (cfg.build !== false) run(seed, 'npm run build', dir, 'build');
    const port = allocatePort();
    let url = `http://127.0.0.1:${port}/`;
    if (cfg.serve.type === 'static') {
      stops.push((await serveStatic(join(dir, cfg.serve.dir), port)).stop);
    } else {
      const proc = startProcess(seed, cfg.serve.start(port), dir, cfg.serve.env?.(port));
      stops.push(proc.stop);
      await waitForUrl(url, proc);
    }
    await checkGrid(browser, seed, url, 'production build');
  } finally {
    stops.forEach((s) => s());
    if (!process.env.KEEP) await rm(work, { recursive: true, force: true });
    else log(seed, `kept ${work}`);
  }
}

// ---------------------------------------------------------------- main

const onDisk = (await readdir(packagesDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const requested = process.argv.slice(2);
const seeds = requested.length ? requested : onDisk;
const unknown = requested.filter((s) => !onDisk.includes(s));
if (unknown.length) {
  console.error(`Unknown seed(s): ${unknown.join(', ')}\nAvailable: ${onDisk.join(', ')}`);
  process.exit(2);
}

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const results = [];
for (const seed of seeds) {
  const started = Date.now();
  try {
    await validateSeed(browser, seed);
    results.push({ seed, ok: true, secs: Math.round((Date.now() - started) / 1000) });
  } catch (e) {
    console.error(`\n[${seed}] FAILED\n${e.message}\n`);
    results.push({ seed, ok: false, secs: Math.round((Date.now() - started) / 1000) });
  }
}
await browser.close();

console.log('\nSummary');
for (const r of results) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.seed} (${r.secs}s)`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
