(() => {
    'use strict';
    if (window.SakuraAgeFilter) return;
    const root = document.documentElement;
    const selector = '.card[data-id], .episodeResults a[data-episode-id]';
    const ratings = new Map(), preferences = new Map();
    let identity = '', enabled = false, timer = 0, busy = false, retryAt = 0;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'sakuraAgeToggle';
    button.setAttribute('aria-label', 'Hide 18+');
    function paint() {
        root.classList.toggle('sakura-hide-adult', enabled);
        button.setAttribute('aria-pressed', String(enabled));
        const label = 'Hide 18+ · ' + (enabled ? 'On' : 'Off');
        if (button.textContent !== label) button.textContent = label;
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
        const key = user ? 'sakura-test:hide18:'+JSON.stringify([client.serverId?.() || client.getUrl(''),user]) : '';
        if (key !== identity) {
            identity = key; ratings.clear(); retryAt = 0;
            document.querySelectorAll('[data-sakura-age]').forEach(el => el.removeAttribute('data-sakura-age'));
            let saved = preferences.get(key) || false;
            try { saved = key && localStorage.getItem(key) === '1'; } catch {}
            enabled = Boolean(saved); paint();
        }
        if (!user) { button.remove(); return; }
        if (!button.isConnected) { paint(); document.body.appendChild(button); }
        if (!enabled) return;
        const ids = new Set();
        for (const el of document.querySelectorAll(selector)) {
            const id = el.dataset.episodeId || el.dataset.id;
            if (!/^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(id)) { el.dataset.sakuraAge = 'show'; continue; }
            const decision = ratings.get(id);
            if (decision) el.dataset.sakuraAge = decision;
            else if (ids.size < 32) ids.add(id);
        }
        if (!ids.size || busy) return;
        if (Date.now() < retryAt) { schedule(retryAt - Date.now()); return; }
        busy = true;
        try {
            const result = await client.ajax({type:'GET',dataType:'json',url:client.getUrl('SakuraTeaTest/HomeArtwork',{ids:[...ids].join(',')})});
            const adult = result.adult ?? result.Adult;
            if (!Array.isArray(adult)) throw new Error('Missing age classifications');
            if (identity === key) {
                const hidden = new Set(adult);
                for (const id of ids) ratings.set(id,hidden.has(id) ? 'adult' : 'show');
            }
        } catch { retryAt = Date.now()+5000; }
        finally {busy=false; schedule();}
    }
    window.SakuraAgeFilter = {get enabled(){return enabled;}};
    new MutationObserver(records => {
        for (const record of records) if (record.type === 'attributes') record.target.removeAttribute('data-sakura-age');
        schedule(16);
    }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id','data-episode-id']});
    window.addEventListener('pageshow',()=>schedule());
    document.addEventListener('viewshow',()=>schedule());
    schedule();
})();
