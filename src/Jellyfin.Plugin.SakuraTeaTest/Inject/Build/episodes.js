(() => {
    'use strict';

    function createEpisodeBrowser (wrapper, item, client) {
        const seriesId = item.Type === 'Series' ? item.Id : item.SeriesId;
        if (!seriesId) return;
        const panel = document.createElement('section');
        panel.className = 'sakuraEpisodeBrowser';
        panel.innerHTML = '<h2>Browse episodes</h2><div class="episodeTools"><select aria-label="Season"></select><input type="search" aria-label="Search episodes" placeholder="Search this season"><button type="button">Reverse order</button><button type="button">List view</button></div><p role="status"></p><div class="episodeResults"></div>';
        const season = panel.querySelector('select'), search = panel.querySelector('input');
        const [sort, layout] = panel.querySelectorAll('button');
        const results = panel.querySelector('.episodeResults'), status = panel.querySelector('[role=status]');
        const userId = client.getCurrentUserId();
        let episodes = [], descending = false, list = false, version = 0;
        const get = (path, options) => client.ajax({type:'GET', dataType:'json', url:client.getUrl(path, {userId, ...options})});
        function draw() {
            const query = search.value.trim().toLowerCase();
            const matches = episodes.filter(ep => (ep.IndexNumber + ' ' + ep.Name).toLowerCase().includes(query));
            if (descending) matches.reverse();
            const fragment = document.createDocumentFragment();
            for (const ep of matches) {
                const link = document.createElement('a');
                link.dataset.episodeId = ep.Id;
                link.href = '#/details?' + new URLSearchParams({id:ep.Id, serverId:client.serverId()});
                link.textContent = [ep.IndexNumber, ep.Name].filter(v => v != null).join(' · ');
                fragment.appendChild(link);
            }
            results.replaceChildren(fragment);
            status.textContent = matches.length + ' of ' + episodes.length + ' episodes';
        }
        async function loadSeason() {
            const request = ++version;
            episodes = []; results.replaceChildren(); status.textContent = 'Loading episodes…';
            try {
                const response = await get('Shows/' + seriesId + '/Episodes', {seasonId:season.value});
                if (request !== version || !panel.isConnected) return;
                episodes = response.Items || [];
                draw();
            } catch {
                if (request === version) status.textContent = 'Episodes could not be loaded. Use the Jellyfin episode list below.';
            }
        }
        season.onchange = loadSeason; search.oninput = draw;
        sort.onclick = () => { descending = !descending; sort.setAttribute('aria-pressed', String(descending)); draw(); };
        layout.onclick = () => { list = !list; results.classList.toggle('asList', list); layout.textContent = list ? 'Grid view' : 'List view'; };
        const secondary = wrapper.querySelector('.detailPageSecondaryContainer');
        (secondary || wrapper).appendChild(panel);
        get('Shows/' + seriesId + '/Seasons', {}).then(response => {
            if (!panel.isConnected) return;
            for (const s of response.Items || []) season.add(new Option(s.Name, s.Id));
            if (!season.length) {panel.remove(); return;}
            const selected = item.Type === 'Season' ? item.Id : item.SeasonId;
            if ([...season.options].some(o => o.value === selected)) season.value = selected;
            loadSeason();
        }).catch(() => { status.textContent = 'Could not load seasons.'; });
        return panel;
    };
    let key = '', host = null, panel = null, timer = 0, revision = 0;
    async function reconcile() {
        timer = 0;
        const client = window.ApiClient;
        const user = client?.getCurrentUserId?.();
        const hash = location.hash;
        const id = hash.startsWith('#/details?') && new URLSearchParams(hash.split('?')[1]).get('id');
        const wrapper = [...document.querySelectorAll('#itemDetailPage .detailPageWrapperContainer')].find(el => el.getClientRects().length);
        const next = JSON.stringify([user, client?.serverId?.(), hash]);
        if (next === key && host === wrapper) return;
        key = next; host = wrapper;
        const request = ++revision;
        panel?.remove(); panel = null;
        if (!user || !id || !wrapper) return;
        try {
            const item = await client.getItem(user, id);
            if (request === revision && location.hash === hash && wrapper.isConnected && !wrapper.parentElement.querySelector('.sakuraEpisodeBrowser'))
                panel = createEpisodeBrowser(wrapper, item, client);
        } catch { if (request === revision) key = ''; }
    }
    function schedule() { if (!timer) timer = setTimeout(reconcile, 80); }
    new MutationObserver(schedule).observe(document.documentElement, {subtree:true, childList:true});
    window.addEventListener('hashchange', schedule);
    document.addEventListener('viewshow', schedule);
    schedule();
})();


