"use strict";
/** Shared reader preferences, outline and local resume. */
(() => {
    const key = 'langsteps:study-theme';
    const resumeKey = 'langsteps:study-resume:v1';
    const root = document.documentElement;
    const select = document.querySelector('[data-ls-theme]');
    if (select) {
        select.value = root.dataset.lsTheme || 'system';
        select.addEventListener('change', () => {
            if (select.value === 'system')
                delete root.dataset.lsTheme;
            else
                root.dataset.lsTheme = select.value;
            try {
                localStorage.setItem(key, select.value);
            }
            catch { /* Storage is optional. */ }
        });
    }
    const directories = ['Go', 'SQL', 'CSharp'];
    function validResume(value) {
        if (typeof value !== 'object' || value === null)
            return false;
        const entry = value;
        return typeof entry.directory === 'string' && directories.includes(entry.directory) &&
            typeof entry.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) &&
            typeof entry.title === 'string' && entry.title.length > 0 && entry.title.length <= 160;
    }
    const panel = document.querySelector('[data-ls-resume]');
    if (panel) {
        const link = panel.querySelector('a');
        const clear = panel.querySelector('button');
        try {
            const raw = JSON.parse(localStorage.getItem(resumeKey) || 'null');
            if (link && clear && validResume(raw)) {
                link.href = raw.directory + '/index.html#' + encodeURIComponent(raw.id);
                link.textContent = raw.title + ' →';
                panel.hidden = false;
                clear.addEventListener('click', () => {
                    try {
                        localStorage.removeItem(resumeKey);
                    }
                    catch { /* No other storage is changed. */ }
                    panel.hidden = true;
                    document.querySelector('#study-main, #ls-home-main')?.focus();
                });
            }
        }
        catch { /* Invalid or unavailable storage does not prevent learning. */ }
    }
    const lesson = document.getElementById('lesson-content');
    const outline = document.querySelector('[data-ls-outline]');
    if (!lesson || !outline)
        return;
    const refresh = () => {
        outline.replaceChildren();
        for (const heading of lesson.querySelectorAll('h3')) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = heading.textContent;
            button.addEventListener('click', () => {
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
                heading.scrollIntoView({ block: 'start' });
            });
            outline.append(button);
        }
        const pre = lesson.querySelector('pre');
        if (pre && !pre.previousElementSibling?.classList.contains('ls-code-label')) {
            const label = document.createElement('p');
            label.className = 'ls-code-label';
            label.textContent = (document.body.dataset.lsLanguage || 'Code') + ' · example';
            pre.before(label);
        }
        // Resolve the displayed lesson from the real course data, never from arbitrary URL text.
        const directory = window.location.pathname.split('/').filter(Boolean).reverse().find(part => directories.includes(part));
        const current = lesson.querySelector('h2')?.textContent;
        const course = window.LANGSTEPS_COURSE;
        const item = course?.lessons.find(value => value.title === current);
        const record = { directory, id: item?.id, title: item?.title };
        if (validResume(record)) {
            try {
                localStorage.setItem(resumeKey, JSON.stringify(record));
            }
            catch { /* Storage is optional. */ }
        }
    };
    refresh();
    new MutationObserver(records => {
        if (records.some(record => Array.from(record.addedNodes).some(node => node instanceof Element && node.matches('h2,h3,pre'))))
            refresh();
    }).observe(lesson, { childList: true });
})();
