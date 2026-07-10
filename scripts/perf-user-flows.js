import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as lighthouse from 'lighthouse';

import puppeteer from 'puppeteer-core';

// Ensure the startFlow API exists on the import. If the default export is used, fallback to it.
const startFlow = lighthouse.startFlow || lighthouse.default?.startFlow || (await import('lighthouse/core/fraggle-rock/api.js')).startFlow;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Load Environment Variables ---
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
  // Ignore
}

const args = process.argv.slice(2);
const isHeadless = args.includes('--headless');
const envArg = args.find(a => a.startsWith('--env='))?.split('=')[1] || 'local';

const ENV_CONFIGS = {
  local: 'http://localhost:5173',
  dev: 'https://dev.workleisure.in',
  stage: 'https://stage.workleisure.in',
  prod: 'https://www.workleisure.in' // Make sure you don't use test keys here in actual flows
};

const baseUrl = ENV_CONFIGS[envArg];

async function runFlow() {
  console.log(`\n--- 🚀 Lighthouse E2E User Flow Tester ---`);
  console.log(`🌐 Target: ${envArg} (${baseUrl})`);
  console.log(`⚙️  Headless: ${isHeadless ? 'ON' : 'OFF'}\n`);

  // We need a remote debugging port for Lighthouse to connect to Playwright
  const PORT = 9222;

  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${PORT}`],
    headless: isHeadless
  });

  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Connect Puppeteer to the Playwright browser session so Lighthouse works natively
  const pBrowser = await puppeteer.connect({ browserURL: `http://localhost:${PORT}`, defaultViewport: null });
  
  // Find the Puppeteer page equivalent of the Playwright page
  const pages = await pBrowser.pages();
  const pPage = pages[pages.length - 1];

  // Initialize the flow using the Puppeteer page object
  const flow = await startFlow(pPage, {
    name: 'End-to-End User Booking Flow',
    configContext: {
      settingsOverrides: {
        port: PORT,
        formFactor: 'desktop',
        screenEmulation: { disabled: true },
        // Using standard categories, but disable SEO/Accessibility if you only care about performance to speed up execution
        onlyCategories: ['performance', 'best-practices'],
      }
    }
  });

  try {
    // --- STEP 1: INITIAL LOAD ---
    console.log('📍 [Step 1/5] Initial Load (Homepage)');
    await flow.navigate(baseUrl, { stepName: 'Homepage Load' });

    // Handle potential overlays/modals that block interaction (like the "Exclusive gift vouchers" modal)
    try {
      const closeBtn = page.locator('button:has-text("Close"), text="Close"').first();
      // wait a bit for any delayed popups
      await page.waitForTimeout(2000); 
      if (await closeBtn.isVisible()) {
        console.log('   👉 Closing promotional overlay');
        await closeBtn.click();
        await page.waitForTimeout(1000); // Wait for modal to disappear
      }
    } catch (e) {
      // Ignore if no modal appears
    }

    // --- STEP 2: LOGIN ---
    // Assuming a test user exists
    const email = process.env.TEST_EMAIL;
    const password = process.env.TEST_PASSWORD;

    if (email && password) {
      console.log('📍 [Step 2/5] Authentication Flow');
      await flow.startTimespan({ stepName: 'Login Interaction' });
      await page.goto(`${baseUrl}/signin`);
      
      try {
        await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
        await page.fill('input[type="email"], input[name="email"]', email);
        await page.fill('input[type="password"], input[name="password"]', password);
        await page.click('button[type="submit"], form button');
        // Wait for dashboard to load after login
        await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
        console.log('   ✅ Login submitted');
      } catch (err) {
        console.log('   ⚠️ Could not complete login via selectors. Check if already logged in or if selectors changed.');
      }
      await flow.endTimespan();
    } else {
      console.log('⚠️ [Step 2/5] SKIPPED: No TEST_EMAIL/TEST_PASSWORD found in .env');
    }

    // --- STEP 3: NAVIGATE TO PROFILE/BOOKINGS ---
    console.log('📍 [Step 3/5] Navigating to Bookings View');
    // Using timespan for SPA navigation instead of full page load, assuming it's a React App
    await flow.startTimespan({ stepName: 'Navigate to Bookings' });
    try {
      // Try finding a 'Bookings' link or button
      const bookingsLink = await page.$('a:has-text("Bookings"), a[href*="booking"], button:has-text("Bookings")');
      if (bookingsLink) {
        await bookingsLink.click();
      } else {
        // Fallback to direct navigation if it's not a SPA click
        await page.goto(`${baseUrl}/bookings`);
      }
      await page.waitForTimeout(2000); // Wait for API calls to settle
    } catch (e) {
      console.log('   ⚠️ Error navigating to bookings:', e.message);
    }
    await flow.endTimespan();

    // --- STEP 4: OPEN BOOKING MODAL (STAGE 1 & 2) ---
    console.log('📍 [Step 4/5] Open Booking Modal Interaction');
    await flow.startTimespan({ stepName: 'Open Booking Modal' });
    try {
      // Look for a button that initiates a booking. 
      // Replace with exact data-testid or class if known: await page.click('[data-testid="new-booking-btn"]')
      const bookButton = await page.$('button:has-text("Book"), button:has-text("New Booking")');
      if (bookButton) {
        await bookButton.click();
        await page.waitForTimeout(1500); // wait for modal animation
      } else {
        console.log('   ⚠️ Could not find "Book" button. Please update the selector in perf-user-flows.js.');
      }
    } catch (e) {
      console.log('   ⚠️ Error opening booking modal:', e.message);
    }
    await flow.endTimespan();

    // --- STEP 5: SNAPSHOT OF PAYMENT STATE ---
    console.log('📍 [Step 5/5] Snapshot of Modal/Checkout State');
    await flow.snapshot({ stepName: 'Booking Modal Open' });

    // Note for Devs:
    // To test Razorpay test flows, you would add another flow.startTimespan() here,
    // fill in the dummy card details in the Razorpay iframe, and submit.
    // e.g., await page.frameLocator('.razorpay-checkout-frame').locator('#card_number').fill('4111 1111 1111 1111');

  } catch (error) {
    console.error('💥 Flow encountered an error, attempting to generate report anyway...', error);
  }

  // Generate Report
  console.log('\n📄 Generating Lighthouse Report...');
  const reportHtml = await flow.generateReport();
  
  const reportPath = path.resolve(__dirname, 'user-flow-report.html');
  fs.writeFileSync(reportPath, reportHtml);
  console.log(`✅ SUCCESS! User Flow Report saved to: ${reportPath}`);
  console.log(`   Open this file in your browser to view the detailed performance metrics.`);

  await browser.close();
}

runFlow().catch(err => {
  console.error('\n💥 FATAL SCRIPT ERROR:', err);
  process.exit(1);
});
