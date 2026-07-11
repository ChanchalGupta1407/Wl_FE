#!/usr/bin/env node

/**
 * ============================================================================
 * WORKLEISURE PERFORMANCE MASTER SCRIPT
 * ============================================================================
 *
 * Consolidates perf-crawler.js (route crawling) and perf-user-flows.js
 * (Lighthouse user flows) into a single unified script.
 *
 * MODES:
 *   --mode=crawl     Route-based crawling with basic metrics (TTFB, FCP, Load)
 *   --mode=flow      Lighthouse user flow testing with detailed reports
 *   --mode=full      Run both crawl + flow sequentially
 *
 * USAGE:
 *   node scripts/perf-master.js --mode=crawl --env=local
 *   node scripts/perf-master.js --mode=flow --env=dev --flows=wp_full_booking,public_browsing
 *   node scripts/perf-master.js --mode=full --env=stage --headless
 *   node scripts/perf-master.js --mode=crawl --env=prod --personas=Public --ci
 *
 * OPTIONS:
 *   --mode=<crawl|flow|full>     Execution mode (default: full)
 *   --env=<local|dev|stage|prod> Target environment (default: local)
 *   --flows=<flow1,flow2,...>    Comma-separated flow keys to run (default: all non-skipped)
 *   --personas=<p1,p2,...>       Comma-separated personas for crawl mode (default: all)
 *   --headless                   Run browser in headless mode
 *   --ci                         CI mode: headless + non-interactive
 *   --lighthouse-categories=<c>  Lighthouse categories (default: performance,best-practices)
 *   --config=<path>              Path to perf-flows.config.json (default: ./perf-flows.config.json)
 *   --out=<dir>                  Output directory for reports (default: ./scripts/)
 *
 * CONFIGURATION:
 *   Edit perf-flows.config.json to add/modify/skip flows, update selectors,
 *   and configure test data. All flows are fully customizable.
 *
 * ENVIRONMENT VARIABLES:
 *   TEST_EMAIL       Email for automated login (from .env or exported)
 *   TEST_PASSWORD    Password for automated login (from .env or exported)
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Load .env ──────────────────────────────────────────────────────────────────
try {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) process.env[key] = value;
      }
    });
  }
} catch (e) {
  // Ignore missing .env
}

// ─── Parse CLI Arguments ────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const getArg = (name) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
const hasFlag = (name) => args.includes(`--${name}`);

const MODE = getArg('mode') || 'full';
const ENV_KEY = getArg('env') || 'local';
const IS_CI = hasFlag('ci');
const IS_HEADLESS = hasFlag('headless') || IS_CI;
const FLOWS_FILTER = getArg('flows')?.split(',').map(f => f.trim()) || null;
const PERSONAS_FILTER = getArg('personas')?.split(',').map(p => p.trim()) || null;
const LH_CATEGORIES = getArg('lighthouse-categories')?.split(',') || ['performance', 'best-practices'];
const CONFIG_PATH = getArg('config') || path.resolve(__dirname, 'perf-flows.config.json');
const OUT_DIR = getArg('out') || __dirname;

// ─── Load Flow Configuration ────────────────────────────────────────────────────
if (!fs.existsSync(CONFIG_PATH)) {
  console.error(`❌ Missing flow configuration: ${CONFIG_PATH}`);
  console.error('   Run the script from the project root or specify --config=<path>');
  process.exit(1);
}

const CONFIG = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const BASE_URL = CONFIG.environments[ENV_KEY];

if (!BASE_URL) {
  console.error(`❌ Unknown environment: "${ENV_KEY}". Available: ${Object.keys(CONFIG.environments).join(', ')}`);
  process.exit(1);
}

// ─── Interactive Prompt Helper ──────────────────────────────────────────────────
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// ─── Utility: Inject Test Data into Strings ─────────────────────────────────────
function injectTestData(str) {
  if (!str) return str;
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) => CONFIG.testData[key] || `{{${key}}}`);
}

// ─── Timestamp for report filenames ─────────────────────────────────────────────
function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

// ─── Print Banner ───────────────────────────────────────────────────────────────
function printBanner() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║           🚀  WORKLEISURE PERFORMANCE MASTER  🚀            ║
╠══════════════════════════════════════════════════════════════╣
║  Mode:        ${MODE.toUpperCase().padEnd(44)}║
║  Environment: ${ENV_KEY.padEnd(10)} → ${BASE_URL.padEnd(32)}║
║  Headless:    ${(IS_HEADLESS ? 'ON' : 'OFF').padEnd(44)}║
║  CI Mode:     ${(IS_CI ? 'ON' : 'OFF').padEnd(44)}║
╚══════════════════════════════════════════════════════════════╝
`);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CORE: AUTHENTICATION
// ═══════════════════════════════════════════════════════════════════════════════

async function authenticate(page, options = {}) {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;
  const authConfig = CONFIG.authentication;

  if (!email || !password) {
    console.error('\n❌ TEST_EMAIL and TEST_PASSWORD are required for authenticated flows.');
    console.error('   Set them in .env or export in your terminal.');
    process.exit(1);
  }

  console.log(`🔐 Authenticating as ${email}...`);
  await page.goto(`${BASE_URL}${authConfig.loginUrl}`, { waitUntil: 'load', timeout: 20000 });
  await page.waitForSelector(authConfig.emailSelector, { timeout: 10000 });

  await page.fill(authConfig.emailSelector, email);
  await page.fill(authConfig.passwordSelector, password);
  await page.click(authConfig.submitSelector);

  try {
    await page.waitForNavigation({ waitUntil: 'load', timeout: authConfig.postLoginWaitMs || 15000 });
    console.log('   ✅ Login successful');
  } catch (err) {
    console.warn('   ⚠️  Navigation timeout after login — continuing (may already be on dashboard)');
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CORE: NAVIGATION WITH RETRY
// ═══════════════════════════════════════════════════════════════════════════════

async function navigateWithRetry(page, url, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    } catch (err) {
      if (attempt <= maxRetries) {
        console.warn(`   ⚠️  Retry ${attempt}/${maxRetries} for ${url}`);
      } else {
        throw err;
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CORE: EXTRACT PERFORMANCE METRICS
// ═══════════════════════════════════════════════════════════════════════════════

async function extractMetrics(page) {
  return await page.evaluate(() => {
    const navEntry = performance.getEntriesByType('navigation')[0];
    const paintEntries = performance.getEntriesByType('paint');
    const fcpEntry = paintEntries.find(p => p.name === 'first-contentful-paint');

    return {
      ttfb: navEntry ? Math.round(navEntry.responseStart - navEntry.requestStart) : null,
      loadTime: navEntry ? Math.round(navEntry.loadEventEnd - navEntry.startTime) : null,
      fcp: fcpEntry ? Math.round(fcpEntry.startTime) : null,
      domContentLoaded: navEntry ? Math.round(navEntry.domContentLoadedEventEnd - navEntry.startTime) : null,
      domInteractive: navEntry ? Math.round(navEntry.domInteractive - navEntry.startTime) : null,
      transferSize: navEntry ? navEntry.transferSize : null,
      resourceCount: performance.getEntriesByType('resource').length
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MODE 1: CRAWL — Route-based Performance Audit
// ═══════════════════════════════════════════════════════════════════════════════

async function runCrawlMode() {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📡  MODE: CRAWL — Route Performance Audit');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const { routeManifest, sampleData } = CONFIG.crawlerConfig;

  // Select personas
  let selectedPersonas = Object.keys(routeManifest);
  if (PERSONAS_FILTER) {
    selectedPersonas = PERSONAS_FILTER.filter(p => routeManifest[p]);
  } else if (!IS_CI) {
    console.log('🎭 Select Personas to Audit:');
    selectedPersonas.forEach((p, i) => console.log(`   ${i + 1}. ${p}`));
    const choice = await question('\nSelect personas (comma-separated numbers, or ENTER for ALL): ');
    if (choice.trim()) {
      selectedPersonas = choice.split(',').map(c => selectedPersonas[parseInt(c.trim()) - 1]).filter(Boolean);
    }
  }
  console.log(`   Selected: ${selectedPersonas.join(', ')}\n`);

  const browser = await chromium.launch({ headless: IS_HEADLESS });
  const allReports = [];

  for (const persona of selectedPersonas) {
    console.log(`\n┌─────────────────────────────────────────────────────────┐`);
    console.log(`│  🎬 CRAWLING: ${persona.toUpperCase().padEnd(42)}│`);
    console.log(`└─────────────────────────────────────────────────────────┘`);

    const context = await browser.newContext();
    const page = await context.newPage();
    const personaReport = { persona, results: [], startTime: Date.now() };

    // Auth for non-public personas
    if (persona !== 'Public') {
      if (IS_HEADLESS || IS_CI) {
        await authenticate(page);
      } else {
        await page.goto(BASE_URL);
        console.log(`🔐 LOGIN REQUIRED: Sign in as "${persona}" in the browser window.`);
        await question('   Press [ENTER] once you are logged in...');
      }
    }

    const paths = routeManifest[persona];
    if (!paths) continue;

    for (let pathStr of paths) {
      // Inject sample parameters
      Object.keys(sampleData).forEach(param => {
        pathStr = pathStr.replace(param, sampleData[param]);
      });

      const url = `${BASE_URL}${pathStr}`;
      console.log(`\n   📍 ${pathStr}`);

      try {
        const response = await navigateWithRetry(page, url, 2);

        if (response && response.status() >= 400) {
          console.warn(`      ⚠️  HTTP ${response.status()}`);
        }

        // Wait for Web Vitals to stabilize
        await page.waitForTimeout(4000);

        // Simulate interaction (scroll for INP / lazy load)
        await page.evaluate(() => window.scrollBy(0, 500));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollBy(0, -500));
        await page.waitForTimeout(1000);

        const metrics = await extractMetrics(page);

        personaReport.results.push({
          path: pathStr,
          url,
          status: response ? response.status() : 'Unknown',
          metrics
        });

        const ttfbFlag = metrics.ttfb > 800 ? '🔴' : metrics.ttfb > 400 ? '🟡' : '🟢';
        const fcpFlag = metrics.fcp > 2500 ? '🔴' : metrics.fcp > 1800 ? '🟡' : '🟢';
        const loadFlag = metrics.loadTime > 5000 ? '🔴' : metrics.loadTime > 3000 ? '🟡' : '🟢';

        console.log(`      ${ttfbFlag} TTFB: ${metrics.ttfb}ms  ${fcpFlag} FCP: ${metrics.fcp}ms  ${loadFlag} Load: ${metrics.loadTime}ms  📦 Resources: ${metrics.resourceCount}`);

      } catch (err) {
        console.warn(`      ❌ Failed: ${err.message}`);
        personaReport.results.push({ path: pathStr, error: err.message });
      }
    }

    personaReport.duration = Date.now() - personaReport.startTime;
    console.log(`\n   ✅ ${persona}: ${personaReport.results.length} routes in ${(personaReport.duration / 1000).toFixed(1)}s`);

    // Flush
    try {
      await page.goto('about:blank');
      await page.waitForTimeout(500);
    } catch (e) { /* ignore */ }

    allReports.push(personaReport);
    await context.close();
  }

  // Write crawl report
  const reportPath = path.resolve(OUT_DIR, `crawl-report_${ENV_KEY}_${timestamp()}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(allReports, null, 2), 'utf8');
  console.log(`\n📄 Crawl report saved: ${reportPath}`);

  // Print summary table
  printCrawlSummary(allReports);

  await browser.close();
  return allReports;
}

function printCrawlSummary(reports) {
  console.log('\n╔══════════════════════════════════════════════════════════════════════════════╗');
  console.log('║                          📊  CRAWL SUMMARY                                 ║');
  console.log('╠══════════════════════════════════════════════════════════════════════════════╣');

  for (const report of reports) {
    console.log(`║  🎭 ${report.persona.padEnd(71)}║`);
    console.log('╟──────────────────────────────────────────────────────────────────────────────╢');

    const successful = report.results.filter(r => !r.error);
    const failed = report.results.filter(r => r.error);

    if (successful.length > 0) {
      const avgTTFB = Math.round(successful.reduce((s, r) => s + (r.metrics?.ttfb || 0), 0) / successful.length);
      const avgFCP = Math.round(successful.reduce((s, r) => s + (r.metrics?.fcp || 0), 0) / successful.length);
      const avgLoad = Math.round(successful.reduce((s, r) => s + (r.metrics?.loadTime || 0), 0) / successful.length);
      const slowest = successful.sort((a, b) => (b.metrics?.loadTime || 0) - (a.metrics?.loadTime || 0))[0];

      console.log(`║    Routes: ${successful.length} passed, ${failed.length} failed`.padEnd(79) + '║');
      console.log(`║    Avg TTFB: ${avgTTFB}ms | Avg FCP: ${avgFCP}ms | Avg Load: ${avgLoad}ms`.padEnd(79) + '║');
      console.log(`║    Slowest: ${slowest.path} (${slowest.metrics?.loadTime}ms)`.padEnd(79) + '║');
    }
    console.log('╟──────────────────────────────────────────────────────────────────────────────╢');
  }
  console.log('╚══════════════════════════════════════════════════════════════════════════════╝');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MODE 2: FLOW — Lighthouse User Flow Testing
// ═══════════════════════════════════════════════════════════════════════════════

async function runFlowMode() {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔬  MODE: FLOW — Lighthouse User Flow Testing');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Dynamic imports for Lighthouse (optional dependency)
  let startFlow, puppeteer;
  try {
    const lh = await import('lighthouse');
    startFlow = lh.startFlow || lh.default?.startFlow;
    if (!startFlow) {
      const fraggle = await import('lighthouse/core/fraggle-rock/api.js');
      startFlow = fraggle.startFlow;
    }
    puppeteer = (await import('puppeteer-core')).default;
  } catch (err) {
    console.error('❌ Lighthouse or puppeteer-core not installed.');
    console.error('   Install: npm i -D lighthouse puppeteer-core');
    process.exit(1);
  }

  // Determine which flows to run
  const allFlows = CONFIG.flows;
  let selectedFlowKeys = Object.keys(allFlows).filter(k => !allFlows[k].skip);

  if (FLOWS_FILTER) {
    selectedFlowKeys = FLOWS_FILTER.filter(k => allFlows[k]);
    const invalid = FLOWS_FILTER.filter(k => !allFlows[k]);
    if (invalid.length) {
      console.warn(`⚠️  Unknown flows ignored: ${invalid.join(', ')}`);
    }
  } else if (!IS_CI) {
    console.log('🔄 Available User Flows:');
    const flowEntries = Object.entries(allFlows);
    flowEntries.forEach(([key, flow], i) => {
      const skipMark = flow.skip ? ' [SKIPPED]' : '';
      console.log(`   ${i + 1}. ${flow.name} (${key})${skipMark}`);
      console.log(`      ${flow.description}`);
    });
    const choice = await question('\nSelect flows (comma-separated numbers, or ENTER for all non-skipped): ');
    if (choice.trim()) {
      selectedFlowKeys = choice.split(',')
        .map(c => flowEntries[parseInt(c.trim()) - 1]?.[0])
        .filter(Boolean);
    }
  }

  console.log(`\n   Selected Flows: ${selectedFlowKeys.join(', ')}\n`);

  const PORT = 9222;
  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${PORT}`],
    headless: IS_HEADLESS
  });

  const flowReports = [];

  for (const flowKey of selectedFlowKeys) {
    const flowDef = allFlows[flowKey];
    console.log(`\n┌─────────────────────────────────────────────────────────┐`);
    console.log(`│  🎬 FLOW: ${flowDef.name.padEnd(46)}│`);
    console.log(`│  ${flowDef.description.slice(0, 55).padEnd(56)}│`);
    console.log(`└─────────────────────────────────────────────────────────┘`);

    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await context.newPage();

    // Connect Puppeteer for Lighthouse
    let pBrowser, pPage, flow;
    try {
      pBrowser = await puppeteer.connect({ browserURL: `http://localhost:${PORT}`, defaultViewport: null });
      const pages = await pBrowser.pages();
      pPage = pages[pages.length - 1];

      flow = await startFlow(pPage, {
        name: flowDef.name,
        configContext: {
          settingsOverrides: {
            port: PORT,
            formFactor: 'desktop',
            screenEmulation: { disabled: true },
            onlyCategories: LH_CATEGORIES,
          }
        }
      });
    } catch (err) {
      console.error(`   ❌ Failed to initialize Lighthouse for flow "${flowKey}": ${err.message}`);
      await context.close();
      continue;
    }

    // Authenticate if needed
    if (flowDef.requiresAuth) {
      if (IS_HEADLESS || IS_CI) {
        await authenticate(page);
      } else {
        await page.goto(BASE_URL);
        console.log(`   🔐 LOGIN REQUIRED: Sign in as "${flowDef.persona}" in the browser window.`);
        await question('      Press [ENTER] once logged in...');
      }
    }

    // Execute steps
    const stepResults = [];
    for (const step of flowDef.steps) {
      if (step.skip) {
        console.log(`   ⏭️  [${step.id}] SKIPPED — ${step.description || ''}`);
        stepResults.push({ id: step.id, status: 'skipped' });
        continue;
      }

      console.log(`   📍 [${step.id}] ${step.type.toUpperCase()} — ${step.description || step.stepName || ''}`);

      try {
        await executeFlowStep(page, flow, step);
        stepResults.push({ id: step.id, status: 'ok' });
      } catch (err) {
        if (step.optional) {
          console.log(`      ⚠️  Optional step failed: ${err.message}`);
          stepResults.push({ id: step.id, status: 'skipped', reason: err.message });
        } else {
          console.error(`      ❌ Step failed: ${err.message}`);
          stepResults.push({ id: step.id, status: 'failed', error: err.message });
        }
      }
    }

    // Generate Lighthouse HTML report
    try {
      const reportHtml = await flow.generateReport();
      const reportPath = path.resolve(OUT_DIR, `flow-${flowKey}_${ENV_KEY}_${timestamp()}.html`);
      fs.writeFileSync(reportPath, reportHtml);
      console.log(`\n   📄 Report: ${reportPath}`);
      flowReports.push({ flowKey, name: flowDef.name, reportPath, steps: stepResults });
    } catch (err) {
      console.error(`   ❌ Failed to generate report: ${err.message}`);
    }

    await context.close();
  }

  // Print flow summary
  printFlowSummary(flowReports);

  await browser.close();
  return flowReports;
}

// ─── Execute a Single Flow Step ─────────────────────────────────────────────────

async function executeFlowStep(page, flow, step) {
  const url = step.url ? `${BASE_URL}${injectTestData(step.url)}` : null;
  const selector = step.selector ? injectTestData(step.selector) : null;

  switch (step.type) {

    // ── NAVIGATE ──────────────────────────────────────────────────────
    case 'navigate': {
      if (step.lighthouseMode === 'navigation' && flow) {
        await flow.navigate(url, { stepName: step.stepName || step.id });
      } else if (step.lighthouseMode === 'timespan' && flow) {
        await flow.startTimespan({ stepName: step.stepName || step.id });
        await page.goto(url, { waitUntil: 'load', timeout: 30000 });
        if (step.waitAfterMs) await page.waitForTimeout(step.waitAfterMs);
        await flow.endTimespan();
      } else {
        await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      }
      if (step.waitAfterMs && step.lighthouseMode !== 'timespan') {
        await page.waitForTimeout(step.waitAfterMs);
      }
      break;
    }

    // ── CLICK ─────────────────────────────────────────────────────────
    case 'click': {
      const doClick = async () => {
        // Try multiple selectors separated by comma
        const selectors = selector.split(',').map(s => s.trim());
        let clicked = false;

        for (const sel of selectors) {
          try {
            const el = page.locator(sel).first();
            if (await el.isVisible({ timeout: 3000 })) {
              if (step.lighthouseMode === 'timespan' && flow) {
                await flow.startTimespan({ stepName: step.stepName || step.id });
              }
              await el.click({ timeout: 5000 });
              clicked = true;
              if (step.waitAfterMs) await page.waitForTimeout(step.waitAfterMs);
              if (step.lighthouseMode === 'timespan' && flow) {
                await flow.endTimespan();
              }
              break;
            }
          } catch (e) {
            continue;
          }
        }

        if (!clicked) {
          throw new Error(`No visible element found for: ${selector}`);
        }
      };
      await doClick();
      break;
    }

    // ── FILL ──────────────────────────────────────────────────────────
    case 'fill': {
      await page.waitForSelector(selector, { timeout: 5000 });
      await page.fill(selector, injectTestData(step.value));
      if (step.waitAfterMs) await page.waitForTimeout(step.waitAfterMs);
      break;
    }

    // ── AUTH ──────────────────────────────────────────────────────────
    case 'auth': {
      if (step.lighthouseMode === 'timespan' && flow) {
        await flow.startTimespan({ stepName: step.stepName || step.id });
      }
      await authenticate(page);
      if (step.lighthouseMode === 'timespan' && flow) {
        await flow.endTimespan();
      }
      break;
    }

    // ── SNAPSHOT ──────────────────────────────────────────────────────
    case 'snapshot': {
      if (flow) {
        await flow.snapshot({ stepName: step.stepName || step.id });
      }
      break;
    }

    // ── SCROLL ────────────────────────────────────────────────────────
    case 'scroll': {
      const distance = step.distance || 500;
      if (step.lighthouseMode === 'timespan' && flow) {
        await flow.startTimespan({ stepName: step.stepName || step.id });
      }
      await page.evaluate((d) => window.scrollBy(0, d), distance);
      await page.waitForTimeout(1000);
      await page.evaluate((d) => window.scrollBy(0, -d), distance);
      await page.waitForTimeout(1000);
      if (step.lighthouseMode === 'timespan' && flow) {
        await flow.endTimespan();
      }
      break;
    }

    // ── WAIT ──────────────────────────────────────────────────────────
    case 'wait': {
      if (step.selector) {
        await page.waitForSelector(selector, { timeout: step.timeout || 10000 });
      } else {
        await page.waitForTimeout(step.waitAfterMs || 2000);
      }
      break;
    }

    // ── SCRIPT (Custom JS) ──────────────────────────────────────────
    case 'script': {
      const code = injectTestData(step.code);
      // Execute the code with `page` in scope
      const fn = new Function('page', 'flow', 'config', `return (async () => { ${code} })();`);
      await fn(page, flow, CONFIG);
      break;
    }

    default:
      console.warn(`      ⚠️  Unknown step type: "${step.type}"`);
  }
}

// ─── Print Flow Summary ─────────────────────────────────────────────────────────

function printFlowSummary(flowReports) {
  console.log('\n╔══════════════════════════════════════════════════════════════════════════════╗');
  console.log('║                        🔬  FLOW SUMMARY                                    ║');
  console.log('╠══════════════════════════════════════════════════════════════════════════════╣');

  for (const report of flowReports) {
    const passed = report.steps.filter(s => s.status === 'ok').length;
    const skipped = report.steps.filter(s => s.status === 'skipped').length;
    const failed = report.steps.filter(s => s.status === 'failed').length;

    const statusIcon = failed > 0 ? '❌' : '✅';
    console.log(`║  ${statusIcon} ${report.name}`.padEnd(79) + '║');
    console.log(`║     Steps: ${passed} passed, ${skipped} skipped, ${failed} failed`.padEnd(79) + '║');
    console.log(`║     Report: ${path.basename(report.reportPath)}`.padEnd(79) + '║');
    console.log('╟──────────────────────────────────────────────────────────────────────────────╢');
  }
  console.log('╚══════════════════════════════════════════════════════════════════════════════╝');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN EXECUTION
// ═══════════════════════════════════════════════════════════════════════════════

async function main() {
  printBanner();

  const startTime = Date.now();

  try {
    switch (MODE) {
      case 'crawl':
        await runCrawlMode();
        break;

      case 'flow':
        await runFlowMode();
        break;

      case 'full':
        console.log('═══ Running FULL mode: Crawl + Flow ═══\n');
        await runCrawlMode();
        await runFlowMode();
        break;

      default:
        console.error(`❌ Unknown mode: "${MODE}". Use --mode=crawl, --mode=flow, or --mode=full`);
        process.exit(1);
    }
  } catch (err) {
    console.error('\n💥 FATAL ERROR:', err);
    process.exit(1);
  } finally {
    rl.close();
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n✨ ALL DONE in ${elapsed}s. Reports saved to: ${OUT_DIR}`);
}

main().catch(err => {
  console.error('\n💥 FATAL:', err);
  process.exit(1);
});
