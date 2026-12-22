// Swap the favicon between its black (light mode) and white (dark mode) variants.
function initFavicon() {
    const link = document.getElementById('site-favicon');
    if (!link) {
        return;
    }
    const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const applyFavicon = () => {
        link.href = darkScheme.matches ? link.dataset.dark : link.dataset.light;
    };
    applyFavicon();
    darkScheme.addEventListener('change', applyFavicon);
}

initFavicon();

// Syntax highlighting for .if code blocks.
//
// Shiki is vendored locally (see js/vendor/shiki.bundle.mjs, MIT) so the
// site works fully offline with no CDN dependency. If anything fails, the
// server-rendered (Chroma) code block is left untouched.
import { createHighlighterCore, createOnigurumaEngine, getWasmInstance, darkPlusTheme } from './vendor/shiki.bundle.mjs';

async function initHighlighting() {
    // Authors fence .if examples as unlabeled or text blocks, so every
    // .code block goes through the IF grammar, as before.
    const outputElements = document.querySelectorAll('.code');
    if (!outputElements.length) {
        return;
    }

    // Load the IF grammar shipped with the site (static/grammars/).
    const grammarUrl = new URL('../grammars/if.tmLanguage.json', import.meta.url);
    const response = await fetch(grammarUrl);
    if (!response.ok) {
        throw new Error(`Failed to load IF grammar: ${response.status}`);
    }
    const ifGrammar = await response.json();

    const highlighter = await createHighlighterCore({
        themes: [darkPlusTheme],
        langs: [ifGrammar],
        engine: await createOnigurumaEngine(getWasmInstance),
    });

    outputElements.forEach((outputElement) => {
        outputElement.innerHTML = highlighter.codeToHtml(outputElement.textContent.trim(), {
            lang: 'if',
            theme: 'dark-plus',
        });
    });
}

try {
    await initHighlighting();
} catch (error) {
    console.warn('IF syntax highlighting unavailable, showing plain code blocks.', error);
}
