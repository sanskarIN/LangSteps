/* Filter real static entries; title matches outrank description matches. */
(() => {
  'use strict';
  const form = document.querySelector('[data-ls-filter]');
  const results = document.querySelector('[data-ls-results]');
  if (!form || !results) return;
  const query = form.querySelector('[data-ls-query]');
  const category = form.querySelector('[data-ls-category]');
  const status = document.querySelector('[data-ls-status]');
  const empty = document.querySelector('[data-ls-empty]');
  const items = [...results.querySelectorAll('[data-ls-item]')].map((node, order) => ({
    node, order, title: (node.querySelector('h2')?.textContent || '').toLowerCase(),
    body: (node.textContent + ' ' + (node.dataset.keywords || '')).toLowerCase()
  }));
  const update = () => {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const ranked = items.map(item => {
      const matches = (!category.value || item.node.dataset.category === category.value) &&
        terms.every(term => item.body.includes(term));
      item.node.hidden = !matches;
      return { ...item, matches, score: terms.reduce((n, term) => n + (item.title.includes(term) ? 5 : 0), 0) };
    }).sort((a,b) => Number(b.matches)-Number(a.matches) || b.score-a.score || a.order-b.order);
    const count = ranked.filter(item => item.matches).length;
    for (const item of ranked) results.append(item.node);
    status.textContent = count + ' of ' + items.length + ' results';
    empty.hidden = count !== 0;
  };
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('reset', () => queueMicrotask(update));
  update();
})();
