const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert=require('node:assert/strict'), fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true});
 try {
  const page=await browser.newPage();
  const ids=['1','2','3','4'].map(c=>c.repeat(32));
  await page.route('https://fixture.test/**',route=>route.fulfill({contentType:'text/html',body:'<html class="sakura-tea-browsing"><body>'+ids.map((id,i)=>'<article id="c'+i+'" class="card" data-type="'+(i>=2?'CollectionFolder':'Movie')+'" data-id="'+id+'">title</article>').join('')+'</body></html>'}));
  const base='src/Jellyfin.Plugin.SakuraTeaTest/Inject/';
  async function open(){
   await page.goto('https://fixture.test/');
   await page.evaluate(ids=>{window.ApiClient={getCurrentUserId:()=>window.viewer || 'one',serverId:()=> 'srv',getUrl:p=>p,ajax:async()=>({restricted:[ids[0]],libraryTiles:[ids[2]],allowed:[ids[1],ids[2],ids[3]]})}},ids);
   await page.addStyleTag({content:fs.readFileSync(base+'Theme/sakura-tea-controls.css','utf8')});
   await page.addScriptTag({content:fs.readFileSync(base+'Build/library-filter.js','utf8')});
   await page.locator('#sakuraLibraryToggle').waitFor();
  }
  await open();
  assert.equal(await page.locator('#sakuraLibraryToggle').textContent(),'18+');
  await page.locator('#sakuraLibraryToggle').click();
  await page.waitForFunction(()=>document.querySelector('#c0').dataset.sakuraLibrary==='hidden');
  assert.equal(await page.locator('#sakuraLibraryToggle').textContent(),'18+');
  assert.notEqual(await page.locator('#sakuraLibraryToggle').evaluate(el=>getComputedStyle(el).boxShadow),'none');
  assert.equal(await page.locator('#c0').isVisible(),false);
  assert.equal(await page.locator('#c1').isVisible(),true);
  assert.equal(await page.locator('#c2').isVisible(),false);
  assert.equal(await page.locator('#c3').isVisible(),true);
  await open();
  assert.equal(await page.locator('#sakuraLibraryToggle').textContent(),'18+');
  await page.waitForFunction(()=>document.querySelector('#c0').dataset.sakuraLibrary==='hidden');
  assert.equal(await page.locator('#sakuraLibraryToggle').textContent(),'18+');
  assert.notEqual(await page.locator('#sakuraLibraryToggle').evaluate(el=>getComputedStyle(el).boxShadow),'none');
  assert.equal(await page.locator('#c0').isVisible(),false);
  await page.locator('#sakuraLibraryToggle').click();
  assert.equal(await page.locator('#sakuraLibraryToggle').evaluate(el=>getComputedStyle(el).boxShadow),'none');
  assert.equal(await page.locator('#c0').isVisible(),true);
  assert.equal(await page.locator('#c2').isVisible(),true);
  await page.locator('#sakuraLibraryToggle').click();
  await page.evaluate(()=>{window.viewer='two';document.dispatchEvent(new Event('viewshow'))});
  await page.waitForFunction(()=>document.querySelector('#sakuraLibraryToggle').getAttribute('aria-pressed')==='false');
  console.log('Unrated restricted item, matching library tile, other titles and covers, restore, persistence and viewer isolation passed.');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});


