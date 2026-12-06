const { test, expect } = require('@playwright/test');
test('directory filters and clears real course links', async ({page}) => {
  await page.goto('languages.html');
  await expect(page.locator('[data-ls-item]:visible')).toHaveCount(10);
  await page.locator('[data-ls-category]').selectOption('Data');
  await expect(page.locator('[data-ls-item]:visible')).toHaveCount(1);
  await expect(page.getByRole('link',{name:'Study SQL →'})).toBeVisible();
  await page.getByRole('button',{name:'Clear'}).click();
  await expect(page.locator('[data-ls-item]:visible')).toHaveCount(10);
});
test('search reaches guided lesson and theme persists', async ({page}) => {
  await page.goto('search.html');
  await page.locator('[data-ls-theme]').selectOption('dark');
  await page.locator('[data-ls-query]').fill('variables and constants');
  await page.getByRole('link',{name:'Variables and constants',exact:true}).click();
  await expect(page.locator('#lesson-content h2')).toHaveText('Variables and constants');
  await expect(page.locator('html')).toHaveAttribute('data-ls-theme','dark');
  await expect(page.locator('[data-ls-outline] button')).toHaveCount(3);
  await page.getByRole('button',{name:'Next lesson →'}).click();
  await expect(page.locator('[data-ls-outline] button')).toHaveCount(3);
});

test('keyboard search and local resume use genuine lesson fragments', async ({page}) => {
  await page.goto('search.html');
  const input = page.locator('[data-ls-query]');
  await input.fill('variables and constants');
  await input.press('ArrowDown');
  await expect(page.getByRole('link',{name:'Variables and constants',exact:true})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#lesson-content h2')).toHaveText('Variables and constants');
  await page.goto('languages.html');
  const resume = page.locator('[data-ls-resume]');
  await expect(resume).toBeVisible();
  await expect(resume.locator('a')).toHaveAttribute('href','Go/index.html#variables');
  await resume.getByRole('button',{name:'Clear recent lesson'}).click();
  await expect(resume).toBeHidden();
});

test('source-backed concept search navigates to a real legacy lesson', async ({page}) => {
  await page.goto('search.html');
  await page.locator('[data-ls-query]').fill('borrowing');
  const results = page.locator('[data-ls-concepts] li');
  await expect(results.first()).toBeVisible();
  await expect(page.locator('[data-ls-concept-count]')).toContainText('concept results');
  await page.locator('[data-ls-concept-course]').selectOption('Rust');
  await expect(results.first()).toContainText('Rust');
  await results.first().locator('a').click();
  await expect(page).toHaveURL(/\/Rust\/index\.html#rust-/);
});

test('mobile homepage navigation exposes expanded state and returns keyboard focus', async ({page}) => {
  await page.setViewportSize({width:390,height:820});
  await page.goto('index.html');
  const trigger=page.locator('#mobileMenuBtn');
  const mobile=page.locator('#mobileNav');
  await expect(trigger).toHaveAttribute('aria-expanded','false');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded','true');
  await expect(mobile).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mobile).toBeHidden();
  await expect(trigger).toBeFocused();
});
