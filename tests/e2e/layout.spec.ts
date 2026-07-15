import { test, expect, Page } from '@playwright/test';

/**
 * Task 17.1: Playwright layout smoke tests
 * 
 * Test at 375px, 768px, 1280px:
 * - Assert no horizontal overflow (document.body.scrollWidth === document.body.clientWidth)
 * - Assert no overlapping or clipped elements via screenshot comparison
 * 
 * Validates Requirements 10.1, 10.7
 */

const BREAKPOINTS = [
  { name: 'mobile-375', width: 375, height: 667 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
] as const;

async function checkNoHorizontalOverflow(page: Page) {
  const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
  const clientWidth = await page.evaluate(() => document.body.clientWidth);
  
  expect(scrollWidth).toBe(clientWidth);
}

test.describe('Layout Smoke Tests', () => {
  for (const breakpoint of BREAKPOINTS) {
    test.describe(`${breakpoint.name} (${breakpoint.width}x${breakpoint.height})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ 
          width: breakpoint.width, 
          height: breakpoint.height 
        });
        await page.goto('/');
        // Wait for page to be fully rendered
        await page.waitForLoadState('networkidle');
      });

      test('should have no horizontal overflow', async ({ page }) => {
        // Check on initial load
        await checkNoHorizontalOverflow(page);

        // Scroll through sections to check the entire page
        const sections = await page.locator('section').all();
        for (const section of sections) {
          await section.scrollIntoViewIfNeeded();
          await page.waitForTimeout(100); // Allow animations to settle
          await checkNoHorizontalOverflow(page);
        }
      });

      test('should render without overlapping or clipped elements', async ({ page }) => {
        // Take screenshot of the full page for visual regression
        // This captures overlapping/clipped elements that may not be caught by DOM checks
        const fullPage = await page.screenshot({ 
          fullPage: true,
          animations: 'disabled', // Disable animations for consistent screenshots
        });
        
        expect(fullPage).toMatchSnapshot(`layout-${breakpoint.name}-full-page.png`);
      });

      test('should render opening section without overflow', async ({ page }) => {
        const openingSection = page.locator('section').first();
        await expect(openingSection).toBeVisible();
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await openingSection.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-opening.png`);
      });

      test('should render nav section without overflow', async ({ page }) => {
        // Scroll past opening to trigger nav
        await page.evaluate(() => window.scrollBy(0, window.innerHeight + 100));
        await page.waitForTimeout(400); // Wait for nav fade-in
        
        const nav = page.locator('nav[aria-label="Main navigation"]');
        await expect(nav).toBeVisible();
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await nav.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-nav.png`);
      });

      test('should render process section without overflow', async ({ page }) => {
        const processSection = page.locator('section[data-testid="process-section"]');
        await processSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(100);
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await processSection.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-process.png`);
      });

      test('should render focus section without overflow', async ({ page }) => {
        const focusSection = page.locator('section#coming-soon');
        await focusSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(100);
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await focusSection.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-focus.png`);
      });

      test('should render people section without overflow', async ({ page }) => {
        const peopleSection = page.locator('section#people');
        await peopleSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(100);
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await peopleSection.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-people.png`);
      });

      test('should render lab notes section without overflow', async ({ page }) => {
        const labNotesSection = page.locator('section#lab-notes');
        await labNotesSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(100);
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await labNotesSection.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-lab-notes.png`);
      });

      test('should render philosophy/footer section without overflow', async ({ page }) => {
        const footer = page.locator('footer');
        await footer.scrollIntoViewIfNeeded();
        await page.waitForTimeout(100);
        
        await checkNoHorizontalOverflow(page);
        
        const screenshot = await footer.screenshot({
          animations: 'disabled',
        });
        expect(screenshot).toMatchSnapshot(`layout-${breakpoint.name}-footer.png`);
      });
    });
  }
});
