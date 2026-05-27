import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- 1. Load Environment Variables (.env) manually ---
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

// --- 2. Load Crawler Configuration ---
const configPath = path.resolve(__dirname, 'crawler-config.json');
if (!fs.existsSync(configPath)) {
  console.error(`❌ Missing configuration file: ${configPath}`);
  process.exit(1);
}
const { ROUTE_MANIFEST, SAMPLE_DATA } = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// --- 3. Parse CLI Arguments ---
const args = process.argv.slice(2);
const isCI = args.includes('--ci');
const isHeadless = args.includes('--headless') || isCI;
const envArg = args.find(a => a.startsWith('--env='))?.split('=')[1];
const personasArg = args.find(a => a.startsWith('--personas='))?.split('=')[1];

const ENV_CONFIGS = {
  local: 'http://localhost:5173',
  dev: 'https://dev.workleisure.in',
  stage: 'https://stage.workleisure.in',
  prod: 'https://www.workleisure.in'
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});
const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// --- Core Functions ---

/**
 * Automates login for protected routes.
 */
async function authenticate(page, baseUrl) {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;
  
  if (!email || !password) {
    console.error('\n❌ Error: TEST_EMAIL and TEST_PASSWORD environment variables are required for automated login.');
    console.error('   Please provide them in your .env file or export them in your terminal.');
    process.exit(1);
  }

  console.log(`🔐 Automating login for ${email}...`);
  await page.goto(`${baseUrl}/signin`);
  await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
  
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await page.click('button[type="submit"], form button');
  
  try {
    // Wait for the login to process and redirect away from signin
    await page.waitForNavigation({ waitUntil: 'load', timeout: 20000 });
    console.log(`✅ Logged in successfully.`);
  } catch (err) {
    console.warn(`   ⚠️ Navigation timeout after login. Assuming successful if dashboard loads.`);
  }
}

/**
 * Navigates to a URL with retry logic.
 */
async function navigateWithRetry(page, url, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      const response = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      return response;
    } catch (err) {
      if (attempt <= maxRetries) {
        console.warn(`   ⚠️ Error navigating to ${url}. Retrying (${attempt}/${maxRetries})...`);
      } else {
        throw err;
      }
    }
  }
}

/**
 * Extracts basic performance metrics using the browser's Performance API.
 */
async function extractMetrics(page) {
  return await page.evaluate(() => {
    const navEntry = performance.getEntriesByType('navigation')[0];
    const paintEntries = performance.getEntriesByType('paint');
    const fcpEntry = paintEntries.find(p => p.name === 'first-contentful-paint');
    
    return {
      ttfb: navEntry ? Math.round(navEntry.responseStart - navEntry.requestStart) : null,
      loadTime: navEntry ? Math.round(navEntry.loadEventEnd - navEntry.startTime) : null,
      fcp: fcpEntry ? Math.round(fcpEntry.startTime) : null
    };
  });
}

// --- Main Execution ---

async function runAudit() {
  console.log('--- 🚀 Advanced Performance Audit Crawler v3 ---');
  
  // 1. Select Environment
  let envKey = envArg || 'local';
  if (!envArg && !isCI) {
    console.log('\n📡 Step 1: Select Environment');
    Object.keys(ENV_CONFIGS).forEach((env, i) => console.log(`   ${i + 1}. ${env.padEnd(8)} -> ${ENV_CONFIGS[env]}`));
    const envChoice = await question('\nSelect environment (number or name, or press ENTER for local): ');
    if (envChoice && !isNaN(envChoice) && Object.keys(ENV_CONFIGS)[parseInt(envChoice) - 1]) {
      envKey = Object.keys(ENV_CONFIGS)[parseInt(envChoice) - 1];
    } else if (envChoice && ENV_CONFIGS[envChoice]) {
      envKey = envChoice;
    }
  }
  const baseUrl = ENV_CONFIGS[envKey];
  console.log(`   Selected Environment: ${envKey} (${baseUrl})`);

  // 2. Select Personas
  let selectedPersonas = Object.keys(ROUTE_MANIFEST);
  if (personasArg) {
    selectedPersonas = personasArg.split(',').filter(p => ROUTE_MANIFEST[p]);
  } else if (!isCI) {
    console.log('\n🎭 Step 2: Select Personas to Audit');
    const personas = Object.keys(ROUTE_MANIFEST);
    personas.forEach((p, i) => console.log(`   ${i + 1}. ${p}`));
    const personaChoices = await question('\nSelect personas (comma separated numbers, e.g. 1,2) or press ENTER for ALL: ');
    if (personaChoices.trim()) {
      selectedPersonas = personaChoices.split(',').map(c => personas[parseInt(c.trim()) - 1]).filter(Boolean);
    }
  }
  console.log(`   Selected Personas: ${selectedPersonas.join(', ')}`);

  // 3. Automated Configuration details
  console.log(`\n⚙️  Step 3: Configuration`);
  console.log(`   Headless Mode: ${isHeadless ? 'ON' : 'OFF'}`);
  console.log(`   CI Mode: ${isCI ? 'ON' : 'OFF'}`);

  const browser = await chromium.launch({ headless: isHeadless });
  const allReports = [];

  for (const persona of selectedPersonas) {
    console.log(`\n---------------------------------------------------------`);
    console.log(`🎬 AUDITING PERSONA: ${persona.toUpperCase()}`);
    console.log(`---------------------------------------------------------`);
    
    const context = await browser.newContext();
    const page = await context.newPage();
    const personaReport = { persona, results: [] };

    // Authenticate if not Public
    if (persona !== 'Public') {
      if (isHeadless || isCI) {
        await authenticate(page, baseUrl);
      } else {
        await page.goto(baseUrl);
        console.log(`🔐 LOGIN REQUIRED: Please sign in as a ${persona} in the browser window.`);
        await question('   Press [ENTER] once you have successfully logged in and are at the dashboard...');
      }
    }

    const paths = ROUTE_MANIFEST[persona];
    if (!paths) continue;

    for (let pathStr of paths) {
      // Inject parameters
      Object.keys(SAMPLE_DATA).forEach(param => {
        pathStr = pathStr.replace(param, SAMPLE_DATA[param]);
      });

      const url = `${baseUrl}${pathStr}`;
      console.log(`📍 Crawling: ${url}`);

      try {
        const response = await navigateWithRetry(page, url, 2);
        
        if (response && response.status() >= 400) {
          console.warn(`   ⚠️ Received status ${response.status()} for ${pathStr}`);
        }

        // Wait for Web Vitals to stabilize (especially LCP)
        await page.waitForTimeout(4000);

        // Simulate interaction for INP (Interaction to Next Paint)
        await page.evaluate(() => window.scrollBy(0, 500));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollBy(0, -500));
        await page.waitForTimeout(1000);
        
        // Extract metrics
        const metrics = await extractMetrics(page);
        
        personaReport.results.push({
          path: pathStr,
          url,
          status: response ? response.status() : 'Unknown',
          metrics
        });
        
        console.log(`   📊 TTFB: ${metrics.ttfb}ms | FCP: ${metrics.fcp}ms | Load: ${metrics.loadTime}ms`);
        
      } catch (err) {
        console.warn(`   ❌ Failed to crawl ${pathStr} after retries: ${err.message}`);
        personaReport.results.push({ path: pathStr, error: err.message });
      }
    }

    console.log(`✅ Completed audit for ${persona}.`);
    
    // Flush metrics
    try {
      await page.goto('about:blank');
      await page.waitForTimeout(1000);
    } catch (e) {
      // ignore flush errors
    }
    
    allReports.push(personaReport);
    await context.close();
  }

  // Write report to file
  const reportPath = path.resolve(__dirname, 'audit-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(allReports, null, 2), 'utf8');
  console.log(`\n📄 Local audit report saved to: ${reportPath}`);

  console.log('\n✨ ALL AUDITS COMPLETE. CLEANING UP.');
  await browser.close();
  rl.close();
}

runAudit().catch(err => {
  console.error('\n💥 FATAL CRAWLER ERROR:', err);
  process.exit(1);
});
