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
