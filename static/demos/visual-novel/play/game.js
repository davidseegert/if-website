// Tokyo 2000 Visual Novel - Resilient Fullscreen & Session Controller
(function () {
    const GAME_ID = window.IF_GAME_ID || 'visual-novel';
    const GAME_PREFIX = 'if:' + GAME_ID + ':';
    const GN_STATE_KEY = GAME_PREFIX + 'session:gn_state';
    const GN_TEXT_KEY = GAME_PREFIX + 'session:gn_text';
    const bgPrev = document.getElementById('bg-prev');
    const bgCurr = document.getElementById('bg-curr');
    const charSprite = document.getElementById('char-sprite');
    const fxCanvas = document.getElementById('fx-canvas');
    const ctxFx = fxCanvas.getContext('2d');

    const dialogueText = document.getElementById('dialogue-text');
    const speakerBadge = document.getElementById('speaker-badge');
    const hudDay = document.getElementById('hud-day');
    const choicesOverlay = document.getElementById('choices-overlay');
    const flashOverlay = document.getElementById('flash-overlay');
    const btnRestart = document.getElementById('btn-restart');

    let state = {
        background: 'park',
        day: 'Monday',
        character: 'Rei',
        expression: 'surprise',
        speaker: 'Girl'
    };

    let lastRenderedBg = '';
    let lastRenderedDay = '';
    let lastRenderedExpr = '';

    let typewriterTimer = null;
    let currentChoicesJson = '';
    let isSubmitting = false;

    // Restore cached state from this game's sessionStorage namespace on reload
    try {
        const savedState = sessionStorage.getItem(GN_STATE_KEY);
        if (savedState) {
            state = Object.assign(state, JSON.parse(savedState));
        }
        const savedText = sessionStorage.getItem(GN_TEXT_KEY);
        if (savedText && savedText.trim().length > 0) {
            dialogueText.textContent = savedText;
        }
    } catch (e) { }

    function saveSession(text) {
        try {
            sessionStorage.setItem(GN_STATE_KEY, JSON.stringify(state));
            if (text) sessionStorage.setItem(GN_TEXT_KEY, text);
        } catch (e) { }
    }

    // ==========================================
    // FX CANVAS RESIZE & AMBIENT PARTICLES
    // ==========================================
    function resizeFx() {
        fxCanvas.width = window.innerWidth;
        fxCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeFx);
    resizeFx();

    const particles = [];
    const MAX_PARTICLES = 25;
    for (let i = 0; i < MAX_PARTICLES; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 8 + 5,
            speedX: Math.random() * 1.6 - 0.5,
            speedY: Math.random() * 1.4 + 0.6,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: Math.random() * 0.04 - 0.02,
            type: Math.random() > 0.4 ? 'petal' : 'sparkle'
        });
    }

    function animateParticles() {
        ctxFx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let p of particles) {
            p.x += p.speedX;
            p.y += p.speedY;
            p.rot += p.rotSpeed;

            if (p.y > fxCanvas.height + 20) {
                p.y = -20;
                p.x = Math.random() * fxCanvas.width;
            }
            if (p.x > fxCanvas.width + 20) p.x = -20;
            if (p.x < -20) p.x = fxCanvas.width + 20;

            ctxFx.save();
            ctxFx.translate(p.x, p.y);
            ctxFx.rotate(p.rot);

            if (p.type === 'petal') {
                ctxFx.fillStyle = 'rgba(251, 182, 206, 0.65)';
                ctxFx.beginPath();
                ctxFx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
                ctxFx.fill();
            } else {
                ctxFx.fillStyle = 'rgba(255, 255, 255, 0.75)';
                drawTinyStar(ctxFx, 0, 0, p.size * 0.7);
            }
            ctxFx.restore();
        }
        requestAnimationFrame(animateParticles);
    }
    requestAnimationFrame(animateParticles);

    function drawTinyStar(c, cx, cy, r) {
        c.beginPath();
        for (let i = 0; i < 4; i++) {
            c.lineTo(Math.cos(i * Math.PI / 2) * r + cx, Math.sin(i * Math.PI / 2) * r + cy);
            c.lineTo(Math.cos((i * Math.PI / 2) + Math.PI / 4) * (r * 0.3) + cx, Math.sin((i * Math.PI / 2) + Math.PI / 4) * (r * 0.3) + cy);
        }
        c.closePath();
        c.fill();
    }

    // ==========================================
    // PNG IMAGE & TRANSITION CONTROLLER
    // ==========================================
    function getBackgroundPath(bgType, day) {
        if (bgType === 'park' && day === 'sunset') {
            return 'images/bg_park_sunset.jxl';
        }
        const valid = ['park', 'shibuya', 'arcade', 'purikura', 'akiba', 'cafe', 'music'];
        const name = valid.includes(bgType) ? bgType : 'park';
        return `images/bg_${name}.jxl`;
    }

    function getSpritePath(expr) {
        const valid = ['surprise', 'smile', 'wink', 'serious'];
        const name = valid.includes(expr) ? expr : 'surprise';
        return `images/rei_${name}.jxl`;
    }

    function updateVisuals(newBg, newDay, newExpr) {
        const bgPath = getBackgroundPath(newBg, newDay);
        const spritePath = getSpritePath(newExpr);

        const bgChanged = (newBg !== lastRenderedBg || newDay !== lastRenderedDay);
        const exprChanged = (newExpr !== lastRenderedExpr);

        if (bgChanged) {
            flashOverlay.style.opacity = '0.35';
            setTimeout(() => { flashOverlay.style.opacity = '0'; }, 180);

            bgPrev.src = bgCurr.src;
            bgPrev.style.opacity = '1';

            bgCurr.src = bgPath;
            bgCurr.style.opacity = '0';

            setTimeout(() => {
                bgCurr.style.opacity = '1';
                bgPrev.style.opacity = '0';
            }, 50);

            lastRenderedBg = newBg;
            lastRenderedDay = newDay;
        }

        if (exprChanged) {
            charSprite.style.opacity = '0.6';
            charSprite.style.transform = 'translateX(-50%) scale(0.97)';
            setTimeout(() => {
                charSprite.src = spritePath;
                charSprite.style.opacity = '1';
                charSprite.style.transform = 'translateX(-50%) scale(1)';
            }, 100);
            lastRenderedExpr = newExpr;
        }

        hudDay.textContent = newDay === 'sunset' ? 'Sunset' : newDay;
    }

    // Parse metadata tags like [[SCENE park Monday Airi smile]]
    function parseMetaTags(rawText) {
        let clean = rawText;
        const sceneMatch = rawText.match(/\[\[SCENE\s+(\w+)\s+(\w+)\s+(\w+)\s+(\w+)\]\]/);
        if (sceneMatch) {
            state.background = sceneMatch[1];
            state.day = sceneMatch[2];
            state.character = sceneMatch[3];
            state.expression = sceneMatch[4];
            clean = clean.replace(sceneMatch[0], '').trim();
        }

        const speakerMatch = clean.match(/^\[(.*?)\]\s*(.*)$/m);
        if (speakerMatch) {
            state.speaker = speakerMatch[1];
            speakerBadge.textContent = state.speaker;
            clean = clean.replace(`[${speakerMatch[1]}]`, '').trim();
        } else {
            speakerBadge.textContent = state.speaker || 'Girl';
        }

        // Clean out choice lines so they don't print in dialogue text
        const lines = clean.split('\n');
        const dialogueLines = [];
        for (let line of lines) {
            const trimmed = line.trim();
            if (/^\d+\s+["'].*["']$/.test(trimmed) || /^\d+\s+\S+/.test(trimmed)) {
                continue;
            }
            if (/^(What|Where|Choose|Which|Strike|Select).*(\?|:)$/i.test(trimmed)) {
                continue;
            }
            if (trimmed.length > 0 && trimmed !== '>') {
                dialogueLines.push(trimmed);
            }
        }

        return dialogueLines.join('\n\n');
    }

    let pendingChoices = null;
    let isTyping = false;

    let directGame = null;

    function sendPlayerInput(val) {
        if (directGame) {
            directGame.sendInput(val);
        }
    }

    let outputBuffer = '';
    let flushTimer = null;

    function flushOutputBuffer() {
        flushTimer = null;
        const raw = outputBuffer;
        outputBuffer = '';
        if (!raw) return;
        const processed = parseMetaTags(raw);
        if (processed.trim().length > 0) {
            setDialogue(processed.trim());
        }
        updateVisuals(state.background, state.day, state.expression);
    }

    function handleOutputChunk(text) {
        if (!text) return;
        outputBuffer += text;
        if (flushTimer) clearTimeout(flushTimer);
        flushTimer = setTimeout(flushOutputBuffer, 30);
    }

    function handleChoicesUpdate(choices) {
        const list = choices || [];
        const choicesStr = JSON.stringify(list);
        if (choicesStr !== currentChoicesJson) {
            currentChoicesJson = choicesStr;
            pendingChoices = list;
            if (!isTyping) {
                renderChoices(list);
            }
        }
    }

    function handleClearChoices() {
        currentChoicesJson = '';
        pendingChoices = null;
        if (!isTyping) {
            renderChoices([]);
        }
    }

    function setDialogue(text) {
        if (typewriterTimer) clearInterval(typewriterTimer);
        dialogueText.textContent = '';
        choicesOverlay.classList.add('hidden');
        isTyping = true;

        let i = 0;
        const speed = 16;
        typewriterTimer = setInterval(() => {
            if (i < text.length) {
                dialogueText.textContent += text.charAt(i);
                i++;
                dialogueText.scrollTop = dialogueText.scrollHeight;
            } else {
                clearInterval(typewriterTimer);
                typewriterTimer = null;
                isTyping = false;
                // Reveal buttons once the dialogue has finished typing
                if (pendingChoices && pendingChoices.length > 0) {
                    renderChoices(pendingChoices);
                }
            }
        }, speed);
        saveSession(text);
    }

    // Allow user to click dialogue box to instantly complete typewriter text and show buttons
    dialogueText.parentElement.addEventListener('click', (e) => {
        // Ignore clicks on the Restart button
        if (e.target.closest('#hud-controls')) return;
        if (isTyping && typewriterTimer) {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
            isTyping = false;
            const savedText = sessionStorage.getItem(GN_TEXT_KEY);
            if (savedText) {
                dialogueText.textContent = savedText;
            }
            if (pendingChoices && pendingChoices.length > 0) {
                renderChoices(pendingChoices);
            }
        }
    });

    function renderChoices(options) {
        choicesOverlay.innerHTML = '';
        if (!options || options.length === 0) {
            choicesOverlay.classList.add('hidden');
            return;
        }

        // If dialogue text is still being typed, queue choices until typing completes
        if (isTyping) {
            choicesOverlay.classList.add('hidden');
            return;
        }

        options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'choice-btn';
            btn.style.animationDelay = `${idx * 0.05}s`;
            btn.textContent = opt.description || opt.text || opt.label;

            btn.onclick = async () => {
                if (isSubmitting) return;
                isSubmitting = true;
                choicesOverlay.classList.add('hidden');
                pendingChoices = null;

                try {
                    sendPlayerInput(opt.key || opt.text);
                } finally {
                    setTimeout(() => { isSubmitting = false; }, 300);
                }
            };

            choicesOverlay.appendChild(btn);
        });

        choicesOverlay.classList.remove('hidden');
    }

    function clearGameStorage(storage) {
        if (!storage) return;
        for (let i = storage.length - 1; i >= 0; i--) {
            const key = storage.key(i);
            if (key && key.indexOf(GAME_PREFIX) === 0) {
                storage.removeItem(key);
            }
        }
    }

    function clearSavedState() {
        // Clear only this game's id-scoped keys, never other demos' data.
        try { clearGameStorage(sessionStorage); } catch (e) { }
        try { clearGameStorage(localStorage); } catch (e) { }
    }

    function resetUiState() {
        if (typewriterTimer) {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
        }
        if (flushTimer) {
            clearTimeout(flushTimer);
            flushTimer = null;
        }
        outputBuffer = '';
        pendingChoices = null;
        currentChoicesJson = '';
        isTyping = false;
        isSubmitting = false;
        state = {
            background: 'park',
            day: 'Monday',
            character: 'Rei',
            expression: 'surprise',
            speaker: 'Girl'
        };
        lastRenderedBg = '';
        lastRenderedDay = '';
        lastRenderedExpr = '';
        speakerBadge.textContent = 'Girl';
        hudDay.textContent = 'Monday';
        dialogueText.textContent = 'Connecting to game engine...';
        choicesOverlay.innerHTML = '';
        choicesOverlay.classList.add('hidden');
        bgPrev.src = 'images/bg_park.jxl';
        bgCurr.src = 'images/bg_park.jxl';
        charSprite.src = 'images/rei_surprise.jxl';
        updateVisuals(state.background, state.day, state.expression);
    }

    // Restart button clears saved state and reloads the game
    btnRestart.onclick = async () => {
        clearSavedState();
        resetUiState();
        try { window.location.reload(); } catch (e) { }
    };

    updateVisuals(state.background, state.day, state.expression);

    function startDirectJs() {
        try {
            directGame = window.IFGame.create({
                onOutput: handleOutputChunk,
                onChoices: handleChoicesUpdate,
                onClearChoices: handleClearChoices,
                storage: {
                    save: function () { return true; },
                    load: function () { return null; }
                }
            });
            directGame.start();
        } catch (err) {
            setDialogue('Error starting game: ' + err);
        }
    }

    startDirectJs();
})();
