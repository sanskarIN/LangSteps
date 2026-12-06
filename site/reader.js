/* Guided reader enhancement; existing curriculum owns hash navigation and progress. */
(() => {
  'use strict';
  const key = 'langsteps:study-theme';
  const root = document.documentElement;
  const select = document.querySelector('[data-ls-theme]');
  if (select) {
    select.value = root.dataset.lsTheme || 'system';
    select.addEventListener('change', () => {
      if (select.value === 'system') delete root.dataset.lsTheme;
      else root.dataset.lsTheme = select.value;
      try { localStorage.setItem(key, select.value); } catch { /* Storage is optional. */ }
    });
  }
  const lesson = document.getElementById('lesson-content');
  const outline = document.querySelector('[data-ls-outline]');
  if (!lesson || !outline) return;
  const refresh = () => {
    outline.replaceChildren();
    for (const heading of lesson.querySelectorAll('h3')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = heading.textContent;
      button.addEventListener('click', () => {
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start'});
      });
      outline.append(button);
    }
    const pre = lesson.querySelector('pre');
    if (pre && !pre.previousElementSibling?.classList.contains('ls-code-label')) {
      const label = document.createElement('p');
      label.className = 'ls-code-label';
      label.textContent = document.body.dataset.lsLanguage + ' · example';
      pre.before(label);
    }
  };
  refresh();
  new MutationObserver(records => {
    if (records.some(record => [...record.addedNodes].some(node => node.nodeType === 1 && node.matches('h2,h3,pre')))) refresh();
  }).observe(lesson, {childList:true});
})();
