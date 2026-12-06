const { test, expect } = require('@playwright/test');
for (const [course, id, title] of [
  ['JavaScript','js-variables','Variables'],
  ['React','jsx_intro','Introduction to JSX'],
  ['Rust','rust-1','Variables']
]) {
  test(course+' opens direct concept fragments', async ({ page }) => {
    await page.goto(course+'/index.html#'+id);
    await expect(page.locator('body')).toContainText(title);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#'+id);
  });
}
