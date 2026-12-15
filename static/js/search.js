const TOKEN_RE = /[\p{L}\p{N}_]+/gu;
const MAX_RESULTS = 8;

export function tokenize(text) {
    return String(text || '').toLowerCase().match(TOKEN_RE) || [];
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[char]);
}

function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildSearchIndex(rawDocs) {
    return (Array.isArray(rawDocs) ? rawDocs : []).map((raw, index) => {
        const title = String(raw.title || '');
        const description = String(raw.description || '');
        const content = String(raw.content || '').replace(/\s+/g, ' ').trim();
        const section = String(raw.section || '');
        const keywords = Array.isArray(raw.keywords) ? raw.keywords.join(' ') : String(raw.keywords || '');
        const headings = (Array.isArray(raw.headings) ? raw.headings : [])
            .filter((heading) => heading && heading.text)
            .map((heading) => ({
                id: String(heading.id || ''),
                text: String(heading.text || ''),
                level: Number(heading.level || 0),
            }));
        const headingText = headings.map((heading) => heading.text).join(' ');

        const terms = new Map();
        const addField = (value, weight) => {
            const counts = new Map();
            for (const token of tokenize(value)) {
                counts.set(token, (counts.get(token) || 0) + 1);
            }
            for (const [token, count] of counts) {
                const weighted = weight * (1 + Math.log(count));
                terms.set(token, (terms.get(token) || 0) + weighted);
            }
        };

        addField(title, 14);
        addField(headingText, 7);
        addField(keywords, 9);
        addField(description, 4);
        addField(section, 2);
        addField(content, 1);

        const haystack = [title, headingText, keywords, description, content]
            .join(' \n ')
            .toLowerCase();

        return {
            title,
            url: String(raw.url || '/'),
            section,
            description,
            keywords,
            content,
            headings,
            titleLower: title.toLowerCase(),
            haystack,
            terms,
        };
    });
}

function matchesQueryToken(doc, queryToken) {
    const exact = doc.terms.get(queryToken);
    if (exact !== undefined) {
        return exact;
    }

    if (queryToken.length < 2) {
        return 0;
    }

    let prefixScore = 0;
    for (const [term, weight] of doc.terms) {
        if (term.startsWith(queryToken)) {
            prefixScore += weight;
        }
    }
    return prefixScore > 0 ? Math.min(prefixScore * 0.45, 10) : 0;
}

function findHeadingAnchor(headings, queryTokens, rawQuery) {
    if (!headings.length) {
        return null;
    }

    for (const heading of headings) {
        if (heading.id && heading.text.toLowerCase().includes(rawQuery)) {
            return heading.id;
        }
    }

    if (queryTokens.length) {
        for (const heading of headings) {
            if (!heading.id) continue;
            const tokens = tokenize(heading.text);
            const matchesAll = queryTokens.every((queryToken) =>
                tokens.some((token) => token === queryToken || (queryToken.length >= 2 && token.startsWith(queryToken)))
            );
            if (matchesAll) {
                return heading.id;
            }
        }
    }

    return null;
}

export function searchDocs(docs, query, limit = MAX_RESULTS) {
    const rawQuery = String(query || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (rawQuery.length < 2) {
        return [];
    }

    const queryTokens = [...new Set(tokenize(rawQuery))];
    const results = [];

    for (const doc of docs) {
        let score = 0;
        let matched = true;

        if (queryTokens.length === 0) {
            if (!doc.haystack.includes(rawQuery)) {
                continue;
            }
            score = 10;
        } else {
            for (const queryToken of queryTokens) {
                const tokenScore = matchesQueryToken(doc, queryToken);
                if (tokenScore <= 0) {
                    matched = false;
                    break;
                }
                score += tokenScore;
            }
            if (!matched) {
                continue;
            }
        }

        if (doc.haystack.includes(rawQuery)) {
            score += 12;
            if (doc.titleLower.includes(rawQuery)) {
                score += 14;
            }
        }
        if (doc.titleLower === rawQuery) {
            score += 30;
        }

        const anchor = findHeadingAnchor(doc.headings, queryTokens, rawQuery);
        results.push({
            doc,
            score,
            url: anchor ? `${doc.url}#${anchor}` : doc.url,
        });
    }

    results.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
    return results.slice(0, limit);
}

export function highlightText(text, tokens) {
    const cleaned = [...new Set(tokens.filter(Boolean))].sort((a, b) => b.length - a.length);
    if (!cleaned.length) {
        return escapeHtml(text);
    }

    const pattern = new RegExp(cleaned.map(escapeRegExp).join('|'), 'gi');
    let output = '';
    let lastIndex = 0;

    for (const match of String(text).matchAll(pattern)) {
        output += escapeHtml(text.slice(lastIndex, match.index));
        output += `<mark>${escapeHtml(match[0])}</mark>`;
        lastIndex = match.index + match[0].length;
    }
    output += escapeHtml(text.slice(lastIndex));
    return output;
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) {
        return text;
    }

    let cut = text.slice(0, maxLength);
    const lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > maxLength * 0.6) {
        cut = cut.slice(0, lastSpace);
    }
    return `${cut.trimEnd()}…`;
}

function makeSnippet(doc, query, queryTokens) {
    const content = doc.content || doc.description || '';
    if (!content) {
        return escapeHtml(doc.description || '');
    }

    const lowerContent = content.toLowerCase();
    const rawQuery = String(query || '').trim().toLowerCase().replace(/\s+/g, ' ');
    let matchIndex = -1;

    if (rawQuery.length >= 2) {
        matchIndex = lowerContent.indexOf(rawQuery);
    }
    if (matchIndex === -1) {
        let bestIndex = Infinity;
        for (const token of queryTokens) {
            const index = lowerContent.indexOf(token);
            if (index !== -1 && index < bestIndex) {
                bestIndex = index;
                matchIndex = index;
            }
        }
    }

    const highlightTokens = queryTokens.length ? queryTokens : [rawQuery];

    if (matchIndex === -1) {
        return highlightText(truncateText(content, 190), highlightTokens);
    }

    const contextBefore = 70;
    const contextAfter = 130;
    let start = Math.max(0, matchIndex - contextBefore);
    let end = Math.min(content.length, matchIndex + rawQuery.length + contextAfter);

    if (start > 0) {
        const nextSpace = content.indexOf(' ', start);
        if (nextSpace !== -1 && nextSpace < matchIndex) {
            start = nextSpace + 1;
        }
    }
    if (end < content.length) {
        const previousSpace = content.lastIndexOf(' ', end);
        if (previousSpace > matchIndex) {
            end = previousSpace;
        }
    }

    const snippet = `${start > 0 ? '…' : ''}${content.slice(start, end).trim()}${end < content.length ? '…' : ''}`;
    return highlightText(snippet, highlightTokens);
}

function initSearch() {
    const root = document.getElementById('site-search');
    if (!root) {
        return;
    }

    const input = root.querySelector('#search-input');
    const panel = root.querySelector('#search-panel');
    const resultsElement = root.querySelector('#search-results');
    if (!input || !panel || !resultsElement) {
        return;
    }

    let docs = null;
    let indexPromise = null;
    let results = [];
    let activeIndex = -1;

    function loadIndex() {
        if (docs) {
            return Promise.resolve(docs);
        }
        if (!indexPromise) {
            indexPromise = fetch(root.dataset.indexUrl || '/search-index.json')
                .then((response) => {
                    if (!response.ok) {
                        throw new Error(`Search index request failed: ${response.status}`);
                    }
                    return response.json();
                })
                .then((data) => {
                    docs = buildSearchIndex(data);
                    return docs;
                })
                .catch((error) => {
                    indexPromise = null;
                    throw error;
                });
        }
        return indexPromise;
    }

    function openPanel() {
        panel.hidden = false;
        input.setAttribute('aria-expanded', 'true');
    }

    function closePanel() {
        panel.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
        results = [];
        activeIndex = -1;
    }

    function setActive(index) {
        activeIndex = index;
        const items = resultsElement.querySelectorAll('.search-result');
        items.forEach((item, itemIndex) => {
            const selected = itemIndex === index;
            item.classList.toggle('active', selected);
            item.setAttribute('aria-selected', selected ? 'true' : 'false');
        });

        if (index >= 0 && items[index]) {
            input.setAttribute('aria-activedescendant', items[index].id);
            items[index].scrollIntoView({ block: 'nearest' });
        } else {
            input.removeAttribute('aria-activedescendant');
        }
    }

    function renderMessage(message) {
        results = [];
        activeIndex = -1;
        input.removeAttribute('aria-activedescendant');
        resultsElement.innerHTML = `<div class="search-message" role="status">${escapeHtml(message)}</div>`;
        openPanel();
    }

    function renderResults(found, query) {
        results = found;
        activeIndex = -1;

        if (!found.length) {
            renderMessage(`No results for “${query}”`);
            return;
        }

        const queryTokens = [...new Set(tokenize(query))];
        resultsElement.innerHTML = found.map((item, index) => {
            const doc = item.doc;
            const snippet = makeSnippet(doc, query, queryTokens);
            const title = highlightText(doc.title, queryTokens);
            const section = doc.section
                ? `<span class="search-result-section">${escapeHtml(doc.section)}</span>`
                : '';
            return `<a class="search-result" id="search-result-${index}" role="option" aria-selected="false" href="${escapeHtml(item.url)}" data-index="${index}">
                <span class="search-result-header">
                    <span class="search-result-title">${title}</span>
                    ${section}
                </span>
                <span class="search-result-snippet">${snippet}</span>
            </a>`;
        }).join('');
        openPanel();
        setActive(0);
    }

    async function update(query) {
        const trimmed = query.trim();
        if (!trimmed) {
            closePanel();
            return;
        }
        if (trimmed.length < 2) {
            renderMessage('Type at least 2 characters to search.');
            return;
        }

        if (!docs) {
            renderMessage('Loading search index…');
            const currentQuery = query;
            try {
                await loadIndex();
            } catch (error) {
                if (input.value === currentQuery) {
                    renderMessage('Search is unavailable right now.');
                }
                return;
            }
            if (input.value !== currentQuery) {
                return;
            }
        }

        renderResults(searchDocs(docs, trimmed), trimmed);
    }

    input.addEventListener('input', () => {
        update(input.value);
    });

    input.addEventListener('focus', () => {
        if (input.value.trim().length >= 2) {
            update(input.value);
        }
    });

    input.addEventListener('keydown', (event) => {
        if (event.isComposing) {
            return;
        }

        if (event.key === 'ArrowDown') {
            if (panel.hidden) {
                if (input.value.trim().length >= 2) {
                    event.preventDefault();
                    update(input.value);
                }
                return;
            }
            if (!results.length) {
                return;
            }
            event.preventDefault();
            setActive((activeIndex + 1) % results.length);
        } else if (event.key === 'ArrowUp') {
            if (panel.hidden || !results.length) {
                return;
            }
            event.preventDefault();
            setActive((activeIndex - 1 + results.length) % results.length);
        } else if (event.key === 'Enter') {
            if (!panel.hidden && results.length) {
                event.preventDefault();
                const item = results[activeIndex] || results[0];
                window.location.href = item.url;
            }
        } else if (event.key === 'Escape') {
            if (!panel.hidden) {
                event.preventDefault();
                closePanel();
            } else {
                input.blur();
            }
        }
    });

    function highlightResultFromEvent(event) {
        const item = event.target instanceof Element ? event.target.closest('.search-result') : null;
        if (!item) {
            return;
        }
        const index = Number(item.dataset.index);
        if (Number.isInteger(index) && index !== activeIndex) {
            setActive(index);
        }
    }

    resultsElement.addEventListener('mouseover', highlightResultFromEvent);
    resultsElement.addEventListener('click', (event) => {
        const item = event.target instanceof Element ? event.target.closest('.search-result') : null;
        if (item && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            closePanel();
        }
    });

    root.addEventListener('focusout', (event) => {
        if (!root.contains(event.relatedTarget)) {
            closePanel();
        }
    });

    document.addEventListener('pointerdown', (event) => {
        if (!root.contains(event.target)) {
            closePanel();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.defaultPrevented || event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
            return;
        }
        const target = event.target;
        if (target instanceof Element) {
            const tag = target.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
                return;
            }
        }
        event.preventDefault();
        input.focus();
        input.select();
    });
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearch);
    } else {
        initSearch();
    }
}
