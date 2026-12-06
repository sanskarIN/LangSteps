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

test('Rust course topics are keyboard operable without a mouse', async ({ page }) => {
  await page.goto('Rust/index.html#rust-1');
  const topic=page.locator('.topic-item[data-id="rust-2"]');
  await expect(topic).toHaveAttribute('role','button');
  await topic.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#rust-2$/);
  await expect(topic).toHaveClass(/active/);
});
test('JavaScript sidebar choices are real buttons with keyboard activation', async ({page}) => {
  await page.goto('JavaScript/index.html#js-variables');
  const topic=page.locator('#sbNav button.sb-item[data-id="js-closures"]');
  await topic.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#explanationPanel h2')).toContainText('Closures');
  await expect(page).toHaveURL(/#js-closures$/);
});
