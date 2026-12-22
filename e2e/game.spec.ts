import { expect,test } from '@playwright/test';

test('launches an 11-a-side match and loads the Rapier WebAssembly physics engine',async({page})=>{
 const pageErrors:string[]=[];
 let rapierWasmStatus:number|undefined;
 page.on('pageerror',error=>pageErrors.push(error.message));
 page.on('response',response=>{
  if(response.url().includes('rapier_wasm3d_bg')&&response.url().endsWith('.wasm'))rapierWasmStatus=response.status();
 });

 await page.goto('/');
 await expect(page.locator('.title-screen')).toBeVisible();
 await expect(page.getByRole('button',{name:/PLAY NOW/})).toBeVisible();
 await page.getByRole('button',{name:/PLAY NOW/}).click();

 await expect(page.locator('.mode-screen')).toBeVisible();
 await page.locator('.mode-screen').getByRole('button',{name:/KICK OFF/}).click();
 await expect(page.locator('.pre-match')).toBeVisible();

 await page.locator('.pre-match').getByRole('button',{name:/KICK OFF/}).click();
 await expect(page.locator('.player-hud')).toBeVisible();
 await expect(page.locator('canvas').first()).toBeVisible();
 await expect.poll(()=>rapierWasmStatus,{timeout:45000}).toBe(200);
 expect(pageErrors).toEqual([]);
});

test('creates a career and opens the saved career hub',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:/PLAY NOW/}).click();
 await page.locator('.mode-screen').getByRole('button',{name:/CAREER MODE/}).click();
 await expect(page.locator('.career-new')).toBeVisible();
 await page.locator('.career-new').getByRole('button',{name:/CREATE CAREER/}).click();
 await expect(page.locator('.career-next')).toContainText('NEXT FIXTURE');
 await expect(page.locator('.career-primary')).toContainText('PLAY NEXT FIXTURE');
 await page.reload();
 await page.getByRole('button',{name:/PLAY NOW/}).click();
 await page.locator('.mode-screen').getByRole('button',{name:/CAREER MODE/}).click();
 await expect(page.locator('.career-next')).toContainText('NEXT FIXTURE');
 await page.locator('.career-footer').getByRole('button',{name:/NEW CAREER/}).click();
 await expect(page.locator('.career-new-panel')).toBeVisible();
 const clubSelect=page.locator('.career-new-panel select');
 await clubSelect.selectOption({index:1});
 const selectedClub=await clubSelect.inputValue();
 await page.locator('.career-new-panel').getByRole('button',{name:/CREATE NEW CAREER/}).click();
 await expect(page.locator('.career-header strong')).toHaveText(selectedClub.toUpperCase());
});

test('shows touch controls in a landscape phone-sized viewport',async({page})=>{
 await page.setViewportSize({width:852,height:393});
 await page.goto('/');
 await page.getByRole('button',{name:/PLAY NOW/}).click();
 await page.locator('.mode-screen').getByRole('button',{name:/KICK OFF/}).click();
 await page.locator('.pre-match').getByRole('button',{name:/KICK OFF/}).click();
 await expect(page.locator('.touch-controls')).toBeVisible();
 const viewport=await page.evaluate(()=>({width:window.innerWidth,height:window.innerHeight}));
 expect(viewport.width).toBeGreaterThan(viewport.height);
});
