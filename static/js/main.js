import { codeToHtml, createHighlighter } from 'https://esm.sh/shiki@3.0.0'

// Load the IF grammar from the tmLanguage.json file
const response = await fetch('/grammars/if.tmLanguage.json');
const ifGrammar = await response.json();

const highlighter = await createHighlighter({
    langs: [ifGrammar],
    themes: ['dark-plus']
});

const outputElements = document.querySelectorAll('.code');

outputElements.forEach((outputElement) => {
    outputElement.innerHTML = highlighter.codeToHtml(outputElement.textContent.trim(), {
        lang: 'if',
        theme: 'dark-plus',
    })
});