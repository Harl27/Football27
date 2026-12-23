import { chromium } from 'playwright';

const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage']
});

try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('http://127.0.0.1:4173/game.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start', { timeout: 30000 });
  await page.waitForSelector('canvas', { timeout: 30000 });

  const canvas = await page.locator('canvas').evaluate(el => ({
    width: el.width,
    height: el.height,
    cssWidth: el.clientWidth,
    cssHeight: el.clientHeight
  }));
  if (canvas.width < 1 || canvas.height < 1 || canvas.cssWidth < 1 || canvas.cssHeight < 1) {
    throw new Error('The 3D canvas did not receive a valid size.');
  }

  await page.locator('#start').click();
  await page.waitForTimeout(250);
  await page.keyboard.press('j');
  await page.waitForTimeout(250);
  const passToast = await page.locator('#toast').textContent();
  if (passToast !== 'PASS') throw new Error('Kick-off pass did not trigger; toast was: ' + passToast);

  await page.locator('#pause').click();
  if (!(await page.locator('#overlay').isVisible())) throw new Error('Pause overlay did not open.');
  await page.locator('#start').click();
  if (await page.locator('#overlay').isVisible()) throw new Error('Resume did not close the pause overlay.');

  if (pageErrors.length) throw new Error('Browser runtime errors: ' + pageErrors.join(' | '));
  console.log(JSON.stringify({ ok: true, canvas, kickOffPass: passToast, pauseResume: true }));
} finally {
  await browser.close();
}
