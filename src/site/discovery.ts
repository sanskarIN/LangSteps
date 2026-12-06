/** Rank and filter static, semantic search results without executing content. */
((): void => {
    const form = document.querySelector<HTMLFormElement>('[data-ls-filter]');
    const results = document.querySelector<HTMLElement>('[data-ls-results]');
    const query = form?.querySelector<HTMLInputElement>('[data-ls-query]');
    const category = form?.querySelector<HTMLSelectElement>('[data-ls-category]');
    const status = document.querySelector<HTMLElement>('[data-ls-status]');
    const empty = document.querySelector<HTMLElement>('[data-ls-empty]');
    if (!form || !results || !query || !category || !status || !empty)
        return;
    const items = Array.from(results.querySelectorAll<HTMLElement>('[data-ls-item]')).map((node, order) => ({
        node, order, title: (node.querySelector('h2')?.textContent || '').toLowerCase(),
        body: ((node.textContent || '') + ' ' + (node.dataset.keywords || '')).toLowerCase()
    }));
    const update = (): void => {
        const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
        const ranked = items.map(item => {
            const matches = (!category.value || item.node.dataset.category === category.value) &&
                terms.every(term => item.body.includes(term));
            item.node.hidden = !matches;
            return { ...item, matches, score: terms.reduce((n, term) => n + (item.title.includes(term) ? 5 : 0), 0) };
        }).sort((a, b) => Number(b.matches) - Number(a.matches) || b.score - a.score || a.order - b.order);
        const count = ranked.filter(item => item.matches).length;
        for (const item of ranked)
            results.append(item.node);
        status.textContent = count + ' of ' + items.length + ' results';
        empty.hidden = count !== 0;
    };
    const links = (): HTMLAnchorElement[] => Array.from(results.querySelectorAll<HTMLAnchorElement>('[data-ls-item]:not([hidden]) a'));
    query.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown')
            return;
        const first = links()[0];
        if (first) {
            event.preventDefault();
            first.focus();
        }
    });
    results.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Escape')
            return;
        const visible = links();
        const index = visible.findIndex(link => link === document.activeElement);
        if (index < 0)
            return;
        const next = event.key === 'ArrowDown' ? visible[index + 1] : event.key === 'ArrowUp' ? visible[index - 1] || query : query;
        if (next) {
            event.preventDefault();
            next.focus();
        }
    });
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('reset', () => queueMicrotask(update));
    update();
})();
