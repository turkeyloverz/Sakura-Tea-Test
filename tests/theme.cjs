const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
    const browser = await chromium.launch({executablePath: process.env.BROWSER_PATH, headless:true});
    try {
        const page = await browser.newPage({viewport:{width:360,height:780}});
        await page.setContent('<section class="page libraryPage"><input class="emby-input"><span class="secondaryText">Library</span></section><div class="MuiDialog-paper">Settings</div><section class="page videoOsdPage"></section>');
        const base = 'src/Jellyfin.Plugin.SakuraTeaTest/Inject/';
        await page.addStyleTag({content:fs.readFileSync(base+'Theme/sakura-tea-app.css','utf8')});
        await page.evaluate(()=>{location.hash='#/search';});
        await page.addScriptTag({content:fs.readFileSync(base+'Build/sakura-tea-runtime.js','utf8')});
        const color = selector => page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundColor);
        assert.equal(await color('.libraryPage'),'rgb(25, 20, 28)');
        assert.equal(await color('.MuiDialog-paper'),'rgb(43, 34, 46)');
        assert.equal(await color('.videoOsdPage'),'rgba(0, 0, 0, 0)');
        await page.evaluate(()=>document.documentElement.classList.add('sakura-tea-dark'));
        assert.equal(await color('.libraryPage'),'rgb(16, 14, 20)');
        await page.evaluate(()=>location.hash='#/video');
        await page.waitForFunction(()=>!document.documentElement.classList.contains('sakura-tea-browsing'));
        assert.equal(await color('.MuiDialog-paper'),'rgba(0, 0, 0, 0)');
        console.log('Browsing, personal dark mode, dialogs and playback checks passed.');
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
