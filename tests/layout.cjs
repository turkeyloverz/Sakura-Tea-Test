const {chromium} = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true});
 try {
 for (const width of [360,768,1920]) {
  const page = await browser.newPage({viewport:{width,height:900}});
  await page.setContent('<main id="itemDetailPage"><div class="detailPageWrapperContainer"><div class="detailPagePrimaryContainer" style="height:420px"><button>Play</button></div><div class="detailPageSecondaryContainer"></div></div></main>');
  await page.evaluate(()=>{location.hash='#/details?id=series';window.ApiClient={getCurrentUserId:()=> 'viewer',serverId:()=> 'srv',getItem:async()=>({Type:'Series',Id:'series'}),getUrl:(p)=>p,ajax:async({url})=>({Items:url.endsWith('Seasons')?[{Id:'s',Name:'Season 1'}]:[{Id:'ep',IndexNumber:1,Name:'Long Episode Title '.repeat(10)}]})}});
  const base='src/Jellyfin.Plugin.SakuraTeaTest/Inject/';
  await page.addStyleTag({content:fs.readFileSync(base+'Theme/sakura-tea-details.css','utf8')});
  await page.addScriptTag({content:fs.readFileSync(base+'Build/episodes.js','utf8')});
  await page.locator('.episodeResults a').waitFor();
  assert.ok(await page.evaluate(()=>document.querySelector('.sakuraEpisodeBrowser').getBoundingClientRect().top >= document.querySelector('.detailPagePrimaryContainer').getBoundingClientRect().bottom));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole('button',{name:'List view'}).click();
  await page.getByRole('searchbox').fill('no match');
  assert.equal(await page.locator('.episodeResults a').count(),0);
  await page.close();
 }
 console.log('Episode controls and geometry passed at 360, 768 and 1920 pixels.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
