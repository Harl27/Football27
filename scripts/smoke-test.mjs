import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

await mkdir('artifacts', { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage']
});

try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    hasTouch: true
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('http://127.0.0.1:4173/game.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start', { timeout: 30000 });
  await page.waitForSelector('#game canvas', { timeout: 30000 });
  const canvas = await page.locator('#game canvas').evaluate(el => ({
    width: el.width, height: el.height, cssWidth: el.clientWidth, cssHeight: el.clientHeight
  }));
  if (canvas.width < 1 || canvas.height < 1 || canvas.cssWidth < 1 || canvas.cssHeight < 1) {
    throw new Error('The 3D canvas did not receive a valid size.');
  }

  const radar = await page.locator('#radar').evaluate(el => ({ visible: getComputedStyle(el).display !== 'none', width: el.width }));
  if (!radar.visible || radar.width < 100) throw new Error('The desktop match radar did not render.');

  await page.locator('#start').click();
  await page.waitForFunction(() => document.querySelector('#clock')?.textContent !== '00:00', { timeout: 5000 });
  await page.keyboard.press('j');
  await page.waitForFunction(() => ['PASS', 'BLUE FC CONTROLS THE BALL', 'BLUE FC IN POSSESSION'].includes(document.querySelector('#toast')?.textContent || ''), { timeout: 3000 });
  const passToast = await page.locator('#toast').textContent();
  if (!['PASS', 'BLUE FC CONTROLS THE BALL', 'BLUE FC IN POSSESSION'].includes(passToast)) throw new Error('Desktop kick-off pass failed: ' + passToast);
  await page.waitForFunction(() => /BLUE FC CONTROLS|BLUE FC IN POSSESSION/.test(document.querySelector('#toast')?.textContent || ''), { timeout: 6000 });
  await page.keyboard.down('k');
  await page.waitForFunction(() => document.querySelector('#toast')?.textContent === 'AIMING', { timeout: 2000 });
  await page.waitForTimeout(350);
  await page.keyboard.up('k');
  await page.waitForFunction(() => document.querySelector('#toast')?.textContent === 'SHOT!', { timeout: 2000 });
  await page.screenshot({ path: 'artifacts/desktop-match.png', fullPage: true });
  await page.keyboard.down('w');
  await page.keyboard.down('Shift');
  await page.waitForTimeout(700);
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  await page.keyboard.press('q');
  await page.keyboard.press('i');
  await page.keyboard.press('v');
  await page.waitForTimeout(1800);
  if (errors.length) throw new Error('Runtime error during movement, sprint or defensive controls: ' + errors.join(' | '));
  await page.locator('#pause').click();
  if (!(await page.locator('#overlay').isVisible())) throw new Error('Pause overlay did not open.');
  await page.keyboard.press('Escape');
  if (await page.locator('#overlay').isVisible()) throw new Error('Escape did not resume the match.');
  await page.locator('#pause').click();
  if (!(await page.locator('#overlay').isVisible())) throw new Error('Pause overlay did not reopen.');
  await page.locator('#start').click();
  if (await page.locator('#overlay').isVisible()) throw new Error('Resume button did not close the pause overlay.');

  await page.setViewportSize({ width: 393, height: 852 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start', { timeout: 30000 });
  await page.waitForSelector('#game canvas', { timeout: 30000 });
  const controls = await page.locator('.controls').evaluate(el => {
    const r = el.getBoundingClientRect();
    return { x: r.x, right: r.right, width: r.width, viewport: innerWidth };
  });
  if (controls.width <= 0 || controls.x < -1 || controls.right > controls.viewport + 1) throw new Error('Touch controls are outside the phone viewport: ' + JSON.stringify(controls));
  const mobileRadarHidden = await page.locator('#radar').evaluate(el => getComputedStyle(el).display === 'none');
  if (!mobileRadarHidden) throw new Error('The radar should hide on phones to preserve touch controls.');
  await page.locator('#start').tap();
  await page.locator('[data-action="pass"]').tap();
  await page.waitForFunction(() => ['PASS', 'BLUE FC CONTROLS THE BALL', 'BLUE FC IN POSSESSION'].includes(document.querySelector('#toast')?.textContent || ''), { timeout: 3000 });
  await page.screenshot({ path: 'artifacts/mobile-match.png', fullPage: true });
  const touchToast = await page.locator('#toast').textContent();
  if (!['PASS', 'BLUE FC CONTROLS THE BALL', 'BLUE FC IN POSSESSION'].includes(touchToast)) throw new Error('Touch kick-off pass failed: ' + touchToast);

  const localPage = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  localPage.on('pageerror', error => errors.push('local file: ' + error.message));
  localPage.on('console', message => { if (message.type() === 'error') errors.push('local console: ' + message.text()); });
  await localPage.goto(pathToFileURL(resolve('dist/game-local.html')).href, { waitUntil: 'commit', timeout: 10000 });
  await localPage.waitForSelector('#start', { timeout: 15000 });
  await localPage.waitForFunction(() => !!window.THREE, { timeout: 15000 }).catch(() => { throw new Error('Standalone build did not load Three.js: ' + errors.join(' | ')); });
  await localPage.waitForSelector('#game canvas', { timeout: 15000 }).catch(() => { throw new Error('Standalone build did not create its WebGL canvas: ' + errors.join(' | ')); });
  await localPage.locator('#start').click();
  await localPage.keyboard.press('j');
  await localPage.waitForFunction(() => ['PASS', 'BLUE FC CONTROLS THE BALL', 'BLUE FC IN POSSESSION'].includes(document.querySelector('#toast')?.textContent || ''), null, { timeout: 5000 });
  const localFilePlayable = true;
  await localPage.close();

  if (errors.length) throw new Error('Browser runtime errors: ' + errors.join(' | '));
  console.log(JSON.stringify({ ok: true, desktopCanvas: canvas, desktopRadar: radar, desktopPass: passToast, chargedShot: true, mobileControls: controls, touchPass: touchToast, pauseResume: true, localFilePlayable }));
} finally {
  await browser.close();
}
