/** Lazy static concept search: source-backed, no backend and no unsafe HTML. */
((): void => {
    'use strict';
    interface ConceptEntry { course: string; id: string; title: string; href: string }
    interface ConceptIndex { schema: number; entries: ConceptEntry[] }
    const search = document.querySelector<HTMLInputElement>('[data-ls-query]');
    const globalCategory = document.querySelector<HTMLSelectElement>('[data-ls-category]');
    const course = document.querySelector<HTMLSelectElement>('[data-ls-concept-course]');
    const results = document.querySelector<HTMLElement>('[data-ls-concepts]');
    const count = document.querySelector<HTMLElement>('[data-ls-concept-count]');
    const more = document.querySelector<HTMLButtonElement>('[data-ls-concept-more]');
    const form = document.querySelector<HTMLFormElement>('[data-ls-filter]');
    if (!search || !globalCategory || !course || !results || !count || !more || !form)
        return;
    const allowed = new Set<string>(['HTML', 'CSS', 'JavaScript', 'React', 'Python', 'TypeScript', 'Rust']);
    let entries: ConceptEntry[] | null = null;
    let loading: Promise<void> | null = null;
    let failed = false;
    let limit = 40;
    let signature = '';
    function validate(value: unknown): ConceptEntry[] {
        const data = value as Partial<ConceptIndex> | null;
        if (!data || data.schema !== 1 || !Array.isArray(data.entries) || data.entries.length > 3000)
            throw new Error('Invalid concept index schema');
        if (!data.entries.every(item => typeof item === 'object' && item !== null &&
            allowed.has(item.course) && /^[a-z0-9_-]{1,100}$/.test(item.id) &&
            typeof item.title === 'string' && item.title.length > 0 && item.title.length <= 220))
            throw new Error('Invalid concept index entry');
        return data.entries;
    }
    function load(): void {
        if (loading || entries || failed)
            return;
        count!.textContent = 'Loading indexed concepts…';
        loading = fetch('site/concept-index.json')
            .then(response => {
                if (!response.ok)
                    throw new Error('Concept index unavailable');
                return response.json();
            })
            .then(value => {
                entries = validate(value);
                render();
            })
            .catch(() => {
                failed = true;
                count!.textContent = 'Concept search is currently unavailable. Guided lessons and other search results remain accessible.';
            })
            .finally(() => { loading = null; });
    }
    function render(): void {
        const query = search!.value.trim().toLocaleLowerCase();
        const courseName = course!.value;
        const terms = query.split(/\s+/).filter(Boolean);
        const wantsConcepts = (!globalCategory!.value) && (terms.length > 0 || Boolean(courseName));
        const nextSignature = query + '\n' + courseName + '\n' + globalCategory!.value;
        if (signature !== nextSignature) {
            signature = nextSignature;
            limit = 40;
        }
        if (!wantsConcepts) {
            results!.replaceChildren();
            more!.hidden = true;
            count!.textContent = 'Type a keyword or select a language to explore programming concepts.';
            return;
        }
        if (failed) {
            count!.textContent = 'Concept search is currently unavailable. Guided lessons and other search results remain accessible.';
            return;
        }
        if (!entries) {
            load();
            return;
        }
        const matching = entries.map((entry, order) => {
            const title = entry.title.toLocaleLowerCase();
            const full = (entry.title + ' ' + entry.course + ' ' + entry.id).toLocaleLowerCase();
            return { entry, order, title, full };
        }).filter(item => (!courseName || item.entry.course === courseName) &&
            terms.every(term => item.full.includes(term)));
        matching.sort((a, b) => {
            const score = (item: { title: string }) => (item.title === query ? 8 : item.title.startsWith(query) ? 5 : item.title.includes(query) ? 3 : 0);
            return score(b) - score(a) || a.order - b.order;
        });
        const visible = matching.slice(0, limit);
        const fragment = document.createDocumentFragment();
        for (const { entry } of visible) {
            const li = document.createElement('li');
            const tag = document.createElement('span');
            tag.className = 'ls-tag';
            tag.textContent = 'Concept · ' + entry.course;
            const heading = document.createElement('h3');
            const link = document.createElement('a');
            link.href = entry.course + '/index.html#' + encodeURIComponent(entry.id);
            link.textContent = entry.title;
            heading.append(link);
            li.append(tag, heading);
            fragment.append(li);
        }
        results!.replaceChildren(fragment);
        count!.textContent = matching.length + ' concept results' +
            (matching.length > limit ? ' · Showing first ' + visible.length : '');
        more!.hidden = matching.length <= limit;
    }
    search.addEventListener('input', render);
    globalCategory.addEventListener('change', render);
    course.addEventListener('change', render);
    form.addEventListener('reset', () => queueMicrotask(() => { course!.value = ''; render(); }));
    more.addEventListener('click', () => {
        limit += 40;
        render();
    });
    search.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown')
            return;
        const visibleStatic = document.querySelector<HTMLAnchorElement>('[data-ls-results] [data-ls-item]:not([hidden]) a');
        const first = results.querySelector<HTMLAnchorElement>('a');
        if (!visibleStatic && first) {
            event.preventDefault();
            first.focus();
        }
    });
    results.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Escape')
            return;
        const links = Array.from(results.querySelectorAll<HTMLAnchorElement>('a'));
        const i = links.indexOf(document.activeElement as HTMLAnchorElement);
        if (i < 0)
            return;
        const target = event.key === 'Escape' ? search :
            event.key === 'ArrowUp' ? (links[i - 1] || search) : links[i + 1];
        if (target) {
            event.preventDefault();
            target.focus();
        }
    });
    render();
})();
