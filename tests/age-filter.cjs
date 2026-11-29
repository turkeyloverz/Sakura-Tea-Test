const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert=require('node:assert/strict'), fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true});
 try {
  const page=await browser.newPage();
  const ids=['1','2','3'].map(c=>c.repeat(32));
  await page.route('https://fixture.test/**',route=>route.fulfill({contentType:'text/html',body:'<html class="sakura-tea-browsing"><body>'+ids.map((id,i)=>'<article id="c'+i+'" class="card" data-type="'+(i===2?'CollectionFolder':'Movie')+'" data-id="'+id+'">title</article>').join('')+'</body></html>'}));
  const base='src/Jellyfin.Plugin.SakuraTeaTest/Inject/';
  async function open(){
   await page.goto('https://fixture.test/');
   await page.evaluate(adult=>{window.ApiClient={getCurrentUserId:()=>window.viewer || 'one',serverId:()=> 'srv',getUrl:p=>p,ajax:async()=>({adult:[adult]})}},ids[0]);
   await page.addStyleTag({content:fs.readFileSync(base+'Theme/sakura-tea-controls.css','utf8')});
   await page.addScriptTag({content:fs.readFileSync(base+'Build/age-filter.js','utf8')});
   await page.locator('#sakuraAgeToggle').waitFor();
  }
  await open();
  await page.locator('#sakuraAgeToggle').click();
  await page.waitForFunction(()=>document.querySelector('#c0').dataset.sakuraAge==='adult');
  assert.equal(await page.locator('#c0').isVisible(),false);
  assert.equal(await page.locator('#c1').isVisible(),true);
  assert.equal(await page.locator('#c2').isVisible(),true);
  await open();
  await page.waitForFunction(()=>document.querySelector('#c0').dataset.sakuraAge==='adult');
  assert.equal(await page.locator('#c0').isVisible(),false);
  await page.locator('#sakuraAgeToggle').click();
  assert.equal(await page.locator('#c0').isVisible(),true);
  await page.locator('#sakuraAgeToggle').click();
  await page.evaluate(()=>{window.viewer='two';document.dispatchEvent(new Event('viewshow'))});
  await page.waitForFunction(()=>document.querySelector('#sakuraAgeToggle').getAttribute('aria-pressed')==='false');
  console.log('Adult hiding, safe cards, library cover, restore, persistence and viewer isolation passed.');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
