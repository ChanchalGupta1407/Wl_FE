import { chromium } from 'playwright';

/**
 * Controlled Navigation Script for Performance Auditing
 * This script visits all major public routes and can be extended for protected routes.
 */

const BASE_URL = 'http://localhost:5173'; // Update to your dev/staging URL

const PUBLIC_PATHS = [
  '/',
  '/about',
  '/contact-us',
  '/signin',
  '/register',
  '/subscription-plans',
  '/working-professional',
  '/entity',
  '/organisation',
  '/events',
  '/privacy-policy',
  '/terms-conditions'
];

const PROTECTED_PATHS = [
  '/admin/dashboard',
  '/admin/performance',
  '/admin/entities',
  '/admin/users-management',
  '/booking/dashboard',
  '/booking/my-bookings',
  '/entity-manager/profile'
];

async function runAudit() {
  console.log('🚀 Starting Performance Audit Navigation...');
  const browser = await chromium.launch({ headless: false }); // Set to true for CI
  const context = await browser.newContext();
  const page = await context.newPage();

  // Optional: Handle Login
  /*
  console.log('🔐 Logging in...');
  await page.goto(`${BASE_URL}/signin`);
  await page.fill('input[name="email"]', 'your-email@example.com');
  await page.fill('input[name="password"]', 'your-password');
  await page.click('button[type="submit"]');
  await page.waitForNavigation();
  */

  const allPaths = [...PUBLIC_PATHS]; // Add PROTECTED_PATHS here if logged in

  for (const path of allPaths) {
    const url = `${BASE_URL}${path}`;
    console.log(`📍 Visiting: ${url}`);
    
    try {
      // 1. Navigate and wait for network to settle
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      
      // 2. Wait for stable visual state
      await page.waitForTimeout(3000); 

      // 3. Trigger some interaction (scroll) for INP/CLS
      await page.evaluate(() => window.scrollBy(0, 500));
      await page.waitForTimeout(1000);
      await page.evaluate(() => window.scrollBy(0, -500));
      
      // 4. Give web-vitals enough time to capture LCP
      await page.waitForTimeout(2000);
      
      console.log(`✅ Finished: ${path}`);
    } catch (err) {
      console.error(`❌ Failed to navigate to ${path}:`, err.message);
    }
  }

  console.log('🏁 Audit complete. Navigating to about:blank to flush final metrics...');
  await page.goto('about:blank');
  await page.waitForTimeout(2000);
  
  await browser.close();
  console.log('✨ All metrics should now be sent to the backend.');
}

runAudit().catch(console.error);
