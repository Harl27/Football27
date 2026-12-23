import { chromium } from 'playwright';

const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage']
});

try {
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/game.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start', { timeout: 30000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  const canvas = await page.locator('canvas').evaluate(el => ({
    width: el.width, height: el.height, cssWidth: el.clientWidth, cssHeight: el.clientHeight
  }));
  if (canvas.width < 1 || canvas.height < 1 || canvas.cssWidth < 1 || canvas.cssHeight < 1) {
    throw new Error('The 3D canvas did not receive a valid size.');
  }
  await page.locator('#start').click();
  await page.waitForTimeout(250);
  await page.keyboard.press('j');
  await page.waitForTimeout(250);
  const passToast = await page.locator('#toast').textContent();
  if (passToast !== 'PASS') throw new Error('Desktop kick-off pass failed: ' + passToast);
  await page.locator('#pause').click();
  if (!(await page.locator('#overlay').isVisible())) throw new Error('Pause overlay did not open.');
  await page.locator('#start').click();
  if (await page.locator('#overlay').isVisible()) throw new Error('Resume did not close the pause overlay.');

  const mobile = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:4173/game.html', { waitUntil: 'domcontentloaded' });
  await mobile.waitForSelector('#start', { timeout: 30000 });
  await mobile.waitForSelector('canvas', { timeout: 30000 });
  const controls = await mobile.locator('.controls').boundingBox();
  if (!controls || controls.x < -1 || controls.x + controls.width > 394) {
    throw new Error('Touch controls overflow the phone viewport: ' + JSON.stringify(controls));
  }
  await mobile.locator('#start').tap();
  await mobile.locator('[data-action="pass"]').tap();
  await mobile.waitForTimeout(250);
  const touchToast = await mobile.locator('#toast').textContent();
  if (touchToast !== 'PASS') throw new Error('Touch kick-off pass failed: ' + touchToast);

  if (errors.length) throw new Error('Browser runtime errors: ' + errors.join(' | '));
  console.log(JSON.stringify({ ok: true, desktopCanvas: canvas, desktopPass: passToast, touchControls: controls, touchPass: touchToast, pauseResume: true }));
} finally {
  await browser.close();
}
