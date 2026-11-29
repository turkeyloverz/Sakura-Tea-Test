(() => {
    const cache = new Map();
    let busy = false, timer = 0, scope = '';
    function schedule(delay = 100) { if (!timer) timer = setTimeout(scan, delay); }
    async function scan() {
        timer = 0;
        if (busy) return;
        const client = window.ApiClient, user = client?.getCurrentUserId?.();
        if (!user) return;
        const key = JSON.stringify([client.serverId?.(),user]);
        if (key !== scope) { scope = key; cache.clear(); }
        const ids = new Set();
        const cards = document.querySelectorAll(':is(#indexPage,.libraryPage,#similarCollapsible) .card[data-id]');
        for (const card of cards) {
            const id = card.dataset.id;
            const caption = card.querySelector('.cardText');
            if (!caption || !card.getClientRects().length) continue;
            let line = card.querySelector('.sakuraCardFacts');
            const value = cache.get(id);
            if (!value) line?.remove();
            if (value && !line) {
                line = document.createElement('div'); line.className = 'sakuraCardFacts';
                caption.after(line);
            }
            if (value && line.textContent !== value) line.textContent = value;
            if (!cache.has(id) && /^[a-f0-9-]{32,36}$/i.test(id) && ids.size < 32) ids.add(id);
        }
        if (!ids.size) return;
        busy = true;
        let delay = 0;
        try {
            const data = await client.getItems(user,{Ids:[...ids].join(','),Fields:'Genres'});
            for (const id of ids) cache.set(id,'');
            for (const m of data.Items || []) {
                const facts = [m.ProductionYear, m.CommunityRating && '★ '+m.CommunityRating,
                    m.RunTimeTicks && Math.round(m.RunTimeTicks/600000000)+' min'];
                cache.set(m.Id,facts.filter(Boolean).join(' · '));
            }
        } catch { delay=5000; }
        finally {busy=false;schedule(delay);}
    }
    new MutationObserver(()=>schedule()).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id']});
    window.addEventListener('hashchange',()=>schedule()); schedule();
})();
