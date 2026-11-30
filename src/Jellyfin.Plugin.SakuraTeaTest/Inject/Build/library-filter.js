(() => {
    'use strict';
    if (window.SakuraLibraryFilter) return;
    const root = document.documentElement;
    const selector = '.card[data-id], .listItem[data-id], [data-parentid].verticalSection, .episodeResults a[data-episode-id]';
    const decisions = new Map(), preferences = new Map();
    let identity = '', enabled = false, timer = 0, busy = false, retryAt = 0;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '18+';
    button.id = 'sakuraLibraryToggle';
    button.setAttribute('aria-label', 'Hide Not Safe library');
    function paint() {
        root.classList.toggle('sakura-hide-library', enabled);
        button.setAttribute('aria-pressed', String(enabled));
        button.title = enabled ? 'Show the Not Safe library' : 'Hide the Not Safe library';

    }
    function schedule(delay = 0) {
        if (!timer) timer = setTimeout(scan, delay);
    }
    function setEnabled(value) {
        enabled = value;
        paint();
        window.dispatchEvent(new Event('sakura-tea:settings-changed'));
        schedule();
    }
    button.onclick = () => {
        if (!identity) return;
        preferences.set(identity, !enabled);
        try { localStorage.setItem(identity, enabled ? '0' : '1'); } catch {}
        setEnabled(!enabled);
    };
    window.addEventListener('storage', e => {
        if (identity && (e.key === identity || e.key === null)) {
            preferences.set(identity, e.newValue === '1');
            setEnabled(e.newValue === '1');
        }
    });
    async function scan() {
        timer = 0;
        const client = window.ApiClient, user = client?.getCurrentUserId?.();
        const key = user ? 'sakura-test:hide-library:'+JSON.stringify([client.serverId?.() || client.getUrl(''),user]) : '';
        if (key !== identity) {
            identity = key; decisions.clear(); retryAt = 0;
            document.querySelectorAll('[data-sakura-library]').forEach(el => el.removeAttribute('data-sakura-library'));
            let saved = preferences.get(key) || false;
            try { saved = key && (localStorage.getItem(key) ?? localStorage.getItem(key.replace(':hide-library:', ':hide18:'))) === '1'; } catch {}
            enabled = Boolean(saved); paint();
        }
        if (!user) { button.remove(); return; }
        if (!button.isConnected) { paint(); document.body.appendChild(button); }
        if (!enabled) return;
        for (const link of document.querySelectorAll('.skinHeader :is(a,button), header :is(a,button), .mainDrawer a')) {
            const label = (link.getAttribute('aria-label') || link.querySelector('.emby-button-foreground')?.textContent || link.textContent || '').trim();
            link.toggleAttribute('data-sakura-library-shortcut', /^not safe$/i.test(label));
        }
        const ids = new Set();
        for (const el of document.querySelectorAll(selector)) {
            const id = el.dataset.episodeId || el.dataset.id || el.dataset.parentid;
            if (!/^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(id)) { el.dataset.sakuraLibrary = 'show'; continue; }
            const decision = decisions.get(id);
            if (decision) el.dataset.sakuraLibrary = decision;
            else if (ids.size < 32) ids.add(id);
        }
        if (!ids.size || busy) return;
        if (Date.now() < retryAt) { schedule(retryAt - Date.now()); return; }
        busy = true;
        try {
            const result = await client.ajax({type:'GET',dataType:'json',url:client.getUrl('SakuraTeaTest/HomeArtwork',{ids:[...ids].join(',')})});
            const restricted = result.restricted ?? result.Restricted;
            const tiles = result.libraryTiles ?? result.LibraryTiles;
            if (!Array.isArray(restricted) || !Array.isArray(tiles)) throw new Error('Missing library membership');
            if (identity === key) {
                const hidden = new Set([...restricted,...tiles]);
                for (const id of ids) decisions.set(id,hidden.has(id) ? 'hidden' : 'show');
            }
        } catch { retryAt = Date.now()+5000; }
        finally {busy=false; schedule();}
    }
    window.SakuraLibraryFilter = {get enabled(){return enabled;}};
    new MutationObserver(records => {
        for (const record of records) if (record.type === 'attributes') record.target.removeAttribute('data-sakura-library');
        schedule(16);
    }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id','data-episode-id','data-parentid']});
    window.addEventListener('pageshow',()=>schedule());
    document.addEventListener('viewshow',()=>schedule());
    schedule();
})();




