// Animated demo for the "AI Native" homepage section.
//
// Shows a natural-language player input, the commands available this turn,
// the probability an LLM or decision model assigns to each option (including
// <no match>), the chosen command, and the engine's output. Purely cosmetic:
// no network, no deps. Server-rendered markup already contains the first
// example, so the demo is still readable without JavaScript or with reduced
// motion enabled.

const examples = [
    {
        natural: 'grab the glowing lantern',
        model: 'Decision model',
        catalog: [
            { text: '!look', pct: 4 },
            { text: '!inventory', pct: 2 },
            { text: '@lamp!take', pct: 89 },
            { text: '@merchant!talk', pct: 3 },
            { text: '!north', pct: 1 },
            { text: '<no match>', pct: 1 },
        ],
        match: 2,
        command: '@lamp!take',
        output: 'Taken. The lantern glows softly in your hand.',
    },
    {
        natural: 'offer the merchant 3 apples for 50 gold',
        model: 'LLM',
        catalog: [
            { text: '!look', pct: 2 },
            { text: '!inventory', pct: 1 },
            { text: '@lamp!take', pct: 1 },
            { text: '@merchant!talk', pct: 6 },
            { text: '@merchant!sell <count> <item> for <price>', pct: 86 },
            { text: '<no match>', pct: 4 },
        ],
        match: 4,
        command: '@merchant!sell 3 apple for 50',
        output: 'The merchant counts out 50 gold coins and takes your apples.',
    },
    {
        natural: 'what am I carrying?',
        model: 'Decision model',
        catalog: [
            { text: '!look', pct: 4 },
            { text: '!inventory', pct: 92 },
            { text: '@lamp!take', pct: 1 },
            { text: '@merchant!talk', pct: 1 },
            { text: '@merchant!sell <count> <item> for <price>', pct: 1 },
            { text: '<no match>', pct: 1 },
        ],
        match: 1,
        command: '!inventory',
        output: 'You are carrying: a glowing lantern, 3 red apples.',
    },
];

const TYPING_DELAY = 52;

function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function initDemo(root) {
    const screen = root.querySelector('.ai-demo-screen');
    const typedEl = root.querySelector('[data-ai-typed]');
    const modelRow = root.querySelector('[data-ai-model-row]');
    const modelEl = root.querySelector('[data-ai-model]');
    const catalogEl = root.querySelector('[data-ai-catalog]');
    const commandRow = root.querySelector('[data-ai-command-row]');
    const commandEl = root.querySelector('[data-ai-command]');
    const outputEl = root.querySelector('[data-ai-output]');

    if (!screen || !typedEl || !catalogEl) {
        return;
    }

    let runId = 0;
    let running = false;
    let visible = true;
    let exampleIndex = 0;

    function cancelled(id) {
        return id !== runId || !running;
    }

    function reset() {
        typedEl.textContent = '';
        modelRow.classList.remove('is-visible');
        catalogEl.classList.remove('is-visible');
        commandRow.classList.remove('is-visible');
        outputEl.classList.remove('is-visible');
        root.classList.remove('is-leaving');
        commandEl.textContent = '';
        outputEl.textContent = '';
        catalogEl.replaceChildren();
    }

    function renderCatalog(example) {
        const fragment = document.createDocumentFragment();
        example.catalog.forEach((entry, index) => {
            const chip = document.createElement('span');
            chip.className = 'ai-demo-chip';
            const option = document.createElement('span');
            option.className = 'ai-demo-option';
            option.textContent = entry.text;
            const pct = document.createElement('span');
            pct.className = 'ai-demo-pct';
            pct.textContent = `${entry.pct}%`;
            chip.append(option, pct);
            if (index === example.match) {
                chip.dataset.match = 'true';
            }
            fragment.appendChild(chip);
        });
        catalogEl.replaceChildren(fragment);
    }

    async function play(example, id) {
        reset();
        renderCatalog(example);
        modelEl.textContent = example.model;

        // Type the natural-language input.
        for (const character of example.natural) {
            if (cancelled(id)) return false;
            typedEl.textContent += character;
            await sleep(TYPING_DELAY);
        }
        if (cancelled(id)) return false;
        await sleep(550);
        if (cancelled(id)) return false;

        // Stage 1: only the available commands for this turn.
        catalogEl.classList.add('is-visible');
        await sleep(1500);
        if (cancelled(id)) return false;

        // Stage 2: the model rates every option, including <no match>.
        modelRow.classList.add('is-visible');
        await sleep(650);
        if (cancelled(id)) return false;

        const chips = Array.from(catalogEl.querySelectorAll('.ai-demo-chip'));
        for (const chip of chips) {
            if (cancelled(id)) return false;
            chip.classList.add('has-rating');
            await sleep(170);
        }
        await sleep(1700);
        if (cancelled(id)) return false;

        // Stage 3: the winning option is picked and logged in as a command.
        chips.forEach((chip) => {
            if (chip.dataset.match === 'true') {
                chip.classList.add('is-selected');
            } else {
                chip.classList.add('is-dimmed');
            }
        });
        await sleep(850);
        if (cancelled(id)) return false;

        commandEl.textContent = example.command;
        commandRow.classList.add('is-visible');
        await sleep(1700);
        if (cancelled(id)) return false;

        // Stage 4: the game answers.
        outputEl.textContent = example.output;
        outputEl.classList.add('is-visible');
        await sleep(4200);
        if (cancelled(id)) return false;

        root.classList.add('is-leaving');
        await sleep(380);
        if (cancelled(id)) return false;
        return true;
    }

    async function loop() {
        if (!running) return;
        const id = runId;
        while (running && id === runId) {
            const example = examples[exampleIndex % examples.length];
            exampleIndex += 1;
            const finished = await play(example, id);
            if (!finished) return;
            await sleep(320);
            root.classList.remove('is-leaving');
        }
    }

    function start() {
        if (running || !visible) return;
        running = true;
        runId += 1;
        loop();
    }

    function stop() {
        running = false;
        runId += 1;
        root.classList.remove('is-leaving');
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible) {
                start();
            } else {
                stop();
            }
        }, { threshold: 0.15 });
        observer.observe(root);
    } else {
        start();
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else if (visible) {
            start();
        }
    });
}

const root = document.querySelector('[data-ai-demo]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (root && !reduceMotion.matches) {
    initDemo(root);
}
