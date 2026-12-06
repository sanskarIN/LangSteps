/** Lightweight, display-only syntax tokens for guided Go, SQL and C# examples. */
((): void => {
    type Kind = 'plain' | 'keyword' | 'number' | 'string' | 'comment';
    type Token = { kind: Kind; text: string };
    const sets: Record<string, Set<string>> = {
        Go: new Set('package import func var const type struct interface map chan go defer select range for if else switch case default return break continue fallthrough true false nil make new int int64 string bool error float64 byte rune'.split(' ')),
        SQL: new Set('select from where join inner left right full on as group by having order asc desc limit offset insert into values update set delete create alter drop table primary key foreign references unique not null default constraint index begin commit rollback with union all distinct case when then else end and or in is exists count sum avg min max int integer varchar text numeric boolean timestamp generated always identity returning explain analyze'.split(' ')),
        'C#': new Set('using namespace class record struct interface public private protected internal static async await void var int long string bool double decimal object new return if else switch case default for foreach while do try catch finally throw true false null readonly get set init yield in out ref params sealed abstract override virtual required'.split(' '))
    };
    function tokenize(source: string, language: string): Token[] {
        const words = sets[language];
        if (!Object.hasOwn(sets, language) || !words)
            return [{ kind: 'plain', text: source }];
        const tokens: Token[] = [];
        let i = 0;
        const push = (kind: Kind, end: number): void => {
            const value = source.slice(i, end);
            if (value) {
                const last = tokens[tokens.length - 1];
                if (last?.kind === kind)
                    last.text += value;
                else
                    tokens.push({ kind, text: value });
            }
            i = end;
        };
        while (i < source.length) {
            const start = source[i]!;
            const next = source[i + 1];
            if ((language === 'SQL' && start === '-' && next === '-') || (language !== 'SQL' && start === '/' && next === '/')) {
                const end = source.indexOf('\n', i + 2);
                push('comment', end < 0 ? source.length : end);
            }
            else if (start === '/' && next === '*') {
                const end = source.indexOf('*/', i + 2);
                push('comment', end < 0 ? source.length : end + 2);
            }
            else if (start === '"' || start === "'" || (language === 'Go' && start === '`')) {
                let end = i + 1;
                while (end < source.length) {
                    if (source[end] === '\\' && language !== 'SQL' && start !== '`') {
                        end = Math.min(source.length, end + 2);
                        continue;
                    }
                    if (source[end] === start) {
                        if (language === 'SQL' && source[end + 1] === start) {
                            end += 2;
                            continue;
                        }
                        end++;
                        break;
                    }
                    end++;
                }
                push('string', end);
            }
            else if (/[A-Za-z_]/.test(start)) {
                let end = i + 1;
                while (end < source.length && /[A-Za-z0-9_]/.test(source[end]!))
                    end++;
                const word = source.slice(i, end);
                push(words.has(language === 'SQL' ? word.toLowerCase() : word) ? 'keyword' : 'plain', end);
            }
            else if (/[0-9]/.test(start)) {
                const match = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|[0-9][0-9_]*(?:\.[0-9_]+)?(?:[eE][+-]?[0-9_]+)?)/.exec(source.slice(i));
                push('number', i + (match?.[0].length || 1));
            }
            else
                push('plain', i + 1);
        }
        return tokens;
    }
    function render(code: HTMLElement, language: string): void {
        if (code.dataset.lsHighlighted)
            return;
        const original = code.textContent || '';
        const fragment = document.createDocumentFragment();
        for (const token of tokenize(original, language)) {
            if (token.kind === 'plain')
                fragment.append(document.createTextNode(token.text));
            else {
                const span = document.createElement('span');
                span.className = 'ls-syntax-' + token.kind;
                span.textContent = token.text;
                fragment.append(span);
            }
        }
        code.replaceChildren(fragment);
        code.dataset.lsHighlighted = 'true';
    }
    (window as Window & { LangStepsSyntax?: { tokenize: typeof tokenize; render: typeof render } }).LangStepsSyntax = { tokenize, render };
    if (typeof document === 'undefined')
        return;
    const lesson = document.getElementById('lesson-content');
    if (!lesson)
        return;
    const refresh = (): void => {
        const language = document.body.dataset.lsLanguage || '';
        for (const code of lesson.querySelectorAll<HTMLElement>('pre code'))
            render(code, language);
    };
    refresh();
    new MutationObserver(refresh).observe(lesson, { childList: true });
})();
