(function () {
    'use strict';

    var STORAGE_KEY = 'if-playground-project-v5';
    var OLD_STORAGE_KEY = 'if-playground-rooms-v1';

    var FIXED_FOLDERS = ['aliases', 'commands', 'config', 'ignore', 'objects', 'rooms', 'words'];

    var SAMPLE_FILES = {
        'config/game.if': [
            "' Game settings live in config/",
            '$ _title "IF Playground"',
            '$ _language "EN"',
            '$ _prompt "> "',
            '$ _start_room "#_main"',
            ''
        ].join('\n'),
        'config/messages.if': [
            "' Messages and control-code settings",
            '$ _message_unknown_command "No command recognized."',
            '$ _message_empty_input ""',
            '$ _message_inventory_empty "Inventory is empty."',
            '$ _message_inventory_header "Inventory:"',
            '$ _message_contents_empty "Nothing inside."',
            '$ _message_current_room "ROOM: $_room .. ."',
            '$ _message_mud_disabled "Command \'&_command .. .\' is disabled in MUD mode."',
            '$ _message_object_not_found "You don\'t see any &_object here."',
            '$ _message_cant_do_that "You can\'t do that with the &_object .. ."',
            '$ _message_missing_object "What do you want to &_command .. ?"',
            '$ _message_ambiguous "Which do you mean: &_objects .. ?"',
            '$ _choice_control_codes false',
            '$ _pre_control_codes false',
            ''
        ].join('\n'),
        'commands/core.if': [
            "' Core global commands",
            '! look',
            '    : look',
            '',
            '! inventory',
            '    : player_inventory_print',
            '',
            '! help',
            '    Try: look, inventory, help, or explore the commands and objects in your room.',
            '',
            '! reset',
            '    : reset',
            ''
        ].join('\n'),
        'commands/hello.if': [
            "' Extra commands can live in commands/",
            '! hello',
            '    Hello, adventurer! Try help or cheer.',
            '',
            '! cheer',
            '    : cheer',
            ''
        ].join('\n'),
        'aliases/core.if': [
            "' Core synonyms and shortcuts",
            'look',
            'l',
            '',
            'help',
            'h',
            '',
            'inventory',
            'i',
            'inv',
            'inventar',
            '',
            'reset',
            ''
        ].join('\n'),
        'aliases/extra.if': [
            "' Extra synonyms can live in aliases/",
            'hello',
            'hi',
            ''
        ].join('\n'),
        'ignore/filler.if': [
            "' Common filler words ignored while matching commands",
            'the',
            'a',
            'an',
            'at',
            'to',
            'in',
            'on',
            'with',
            'from',
            'into',
            ''
        ].join('\n'),
        'objects/furniture.if': [
            "' Reusable template object: inherit it with `@ desk < furniture`",
            '@ furniture',
            '    $ comfort "comfortable"',
            '',
            '    ! sit',
            '        You sit down. It feels $comfort .. .',
            ''
        ].join('\n'),
        'words/_load.if': [
            "' Lifecycle hooks live in words/ with a leading _ (e.g. ^ _load, ^ _before_input).",
            '^ _load',
            '    Tip: type "help" to see what you can do, or edit any file and watch it reload!',
            ''
        ].join('\n'),
        'words/cheer.if': [
            "' Reusable custom words can live in words/",
            '^ cheer',
            '    Hooray! You feel ready for adventure.',
            ''
        ].join('\n'),
        'rooms/_main.if': [
            'You wake in a small, dusty room.',
            'A heavy wooden desk sits in the corner, and a door leads north.',
            '',
            '@ desk < furniture',
            '    It is a heavy oak desk, stained with ancient ink.',
            '',
            '    ! examine',
            '    ! look',
            '        It is a heavy oak desk, stained with ancient ink.',
            '',
            '@ drawer',
            '    $ status "closed"',
            '    A small wooden drawer built into the desk.',
            '',
            '    ! examine',
            '    ! look',
            '        ? = $status "closed"',
            '            The drawer is closed.',
            '        ~',
            '            ? player_has @key',
            '                The drawer is empty.',
            '            ~',
            '                There is a small brass key inside the drawer.',
            '',
            '    ! open',
            '        ? = $status "open"',
            '            The drawer is already open.',
            '        ~',
            '            : set $status "open"',
            '            You pull the drawer open with a creak.',
            '',
            '    ! close',
            '        ? = $status "closed"',
            '            The drawer is already closed.',
            '        ~',
            '            : set $status "closed"',
            '            You push the drawer shut.',
            '',
            '? = @drawer$status "open"',
            '    @ key',
            '        A small brass key.',
            '',
            '        ! examine',
            '        ! look',
            '            A small brass key glints in the light.',
            '',
            '        ! take',
            '            ? not player_has @key',
            '                : player_take @key',
            '                You take the brass key.',
            '            ~',
            '                You already have the key.',
            '',
            '! north',
            '    ? player_has @key',
            '        : goto #hallway',
            '    ~',
            '        The door is locked. Maybe something in the desk will help.',
            ''
        ].join('\n'),
        'rooms/hallway.if': [
            'You step through the door into a long hallway.',
            'Moonlight spills through a tall window at the far end.',
            '',
            '! south',
            '    : goto #_main',
            ''
        ].join('\n')
    };

    function defaultFolders() {
        var folders = {};
        FIXED_FOLDERS.forEach(function (name) {
            folders[name] = true;
        });
        return folders;
    }

    function cloneSampleProject() {
        var files = {};
        Object.keys(SAMPLE_FILES).forEach(function (path) {
            files[path] = SAMPLE_FILES[path];
        });
        return { files: files, active: 'rooms/_main.if', folders: defaultFolders() };
    }

    function normalizeState(parsed) {
        if (!parsed || !parsed.files || typeof parsed.files !== 'object') {
            return null;
        }
        var files = {};
        Object.keys(parsed.files).forEach(function (path) {
            if (typeof path !== 'string' || !path || path.charAt(0) === '/' || path.indexOf('..') !== -1) {
                return;
            }
            files[path] = String(parsed.files[path]);
        });
        if (Object.keys(files).length === 0) {
            return null;
        }
        if (!Object.prototype.hasOwnProperty.call(files, 'rooms/_main.if')) {
            files['rooms/_main.if'] = SAMPLE_FILES['rooms/_main.if'];
        }
        var active = typeof parsed.active === 'string' && Object.prototype.hasOwnProperty.call(files, parsed.active)
            ? parsed.active
            : 'rooms/_main.if';
        var folders = defaultFolders();
        if (parsed.folders && typeof parsed.folders === 'object') {
            FIXED_FOLDERS.forEach(function (name) {
                if (typeof parsed.folders[name] === 'boolean') {
                    folders[name] = parsed.folders[name];
                }
            });
        }
        return { files: files, active: active, folders: folders };
    }

    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                var normalized = normalizeState(JSON.parse(raw));
                if (normalized) {
                    return normalized;
                }
            }
        } catch (e) { }

        // Migrate the earlier rooms-only playground state if present.
        try {
            var legacyRaw = window.localStorage.getItem(OLD_STORAGE_KEY);
            if (legacyRaw) {
                var legacy = JSON.parse(legacyRaw);
                if (legacy && legacy.rooms && typeof legacy.rooms === 'object') {
                    var project = cloneSampleProject();
                    var files = {};
                    Object.keys(project.files).forEach(function (path) {
                        if (path.indexOf('rooms/') !== 0) {
                            files[path] = project.files[path];
                        }
                    });
                    Object.keys(legacy.rooms).forEach(function (name) {
                        if (typeof name === 'string' && name) {
                            files['rooms/' + name + '.if'] = String(legacy.rooms[name]);
                        }
                    });
                    if (!Object.prototype.hasOwnProperty.call(files, 'rooms/_main.if')) {
                        files['rooms/_main.if'] = SAMPLE_FILES['rooms/_main.if'];
                    }
                    var legacyActive = legacy.active && Object.prototype.hasOwnProperty.call(files, 'rooms/' + legacy.active + '.if')
                        ? 'rooms/' + legacy.active + '.if'
                        : 'rooms/_main.if';
                    return { files: files, active: legacyActive, folders: defaultFolders() };
                }
            }
        } catch (e) { }

        return cloneSampleProject();
    }

    var state = loadState();
    var saveTimer = null;
    var runTimer = null;
    var ui = null;
    var wasmPromise = null;

    var fileTreeEl = document.getElementById('file-tree');
    var activeFileLabel = document.getElementById('active-file-label');
    var resetBtn = document.getElementById('reset-sample-btn');
    var editor = document.getElementById('code-editor');
    var lineNumbers = document.getElementById('line-numbers');
    var highlightLayer = document.getElementById('highlight-layer');
    var currentLineEl = document.getElementById('current-line');
    var statusEl = document.getElementById('editor-status');
    var outputEl = document.getElementById('output');
    var inputEl = document.getElementById('input');

    if (!fileTreeEl || !activeFileLabel || !editor || !lineNumbers || !highlightLayer || !currentLineEl || !statusEl || !outputEl || !inputEl) {
        return;
    }

    function syncHeaderHeight() {
        var header = document.getElementById('header');
        if (!header) {
            return;
        }
        document.documentElement.style.setProperty('--if-header-height', header.getBoundingClientRect().height + 'px');
    }

    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    if (window.ResizeObserver) {
        new ResizeObserver(syncHeaderHeight).observe(document.getElementById('header') || document.body);
    }

    function saveState() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { }
    }

    function saveStateDebounced() {
        if (saveTimer) {
            window.clearTimeout(saveTimer);
        }
        saveTimer = window.setTimeout(function () {
            saveTimer = null;
            saveState();
        }, 200);
    }

    function setStatus(text) {
        statusEl.textContent = text;
    }

    function updateStatus() {
        setStatus(state.active + ' — live preview updates automatically');
    }

    function updateActiveFileLabel() {
        activeFileLabel.textContent = state.active;
        activeFileLabel.title = state.active;
    }

    function updateLineNumbers() {
        var lines = editor.value.split('\n').length;
        var out = [];
        for (var i = 1; i <= lines; i++) {
            out.push(String(i));
        }
        lineNumbers.textContent = out.join('\n');
        lineNumbers.scrollTop = editor.scrollTop;
    }

    function escapeHtml(text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    var INLINE_TOKEN_RE = /("(?:[^"\\]|\\.)*"?)|(\[\[[^\]]*\]\])|(\$\$?[\w\u00C0-\uFFFF]+|&[\w\u00C0-\uFFFF]+)|(#[^\s]+)|(@[^\s<]+)|(~[\w\u00C0-\uFFFF]+)|(-?\b\d+(?:\.\d+)?\b)|(\.\.)/g;

    function highlightInline(text) {
        if (!text) {
            return '';
        }
        var out = '';
        var lastIndex = 0;
        var match;
        INLINE_TOKEN_RE.lastIndex = 0;
        while ((match = INLINE_TOKEN_RE.exec(text)) !== null) {
            if (match.index > lastIndex) {
                out += escapeHtml(text.slice(lastIndex, match.index));
            }
            var cls = '';
            if (match[1] !== undefined) {
                cls = 'tok-string';
            } else if (match[2] !== undefined) {
                cls = 'tok-tag';
            } else if (match[3] !== undefined) {
                cls = 'tok-var-ref';
            } else if (match[4] !== undefined) {
                cls = 'tok-room';
            } else if (match[5] !== undefined) {
                cls = 'tok-object-ref';
            } else if (match[6] !== undefined) {
                cls = 'tok-word';
            } else if (match[7] !== undefined) {
                cls = 'tok-number';
            } else if (match[8] !== undefined) {
                cls = 'tok-punct';
            }
            out += '<span class="' + cls + '">' + escapeHtml(match[0]) + '</span>';
            lastIndex = INLINE_TOKEN_RE.lastIndex;
        }
        if (lastIndex < text.length) {
            out += escapeHtml(text.slice(lastIndex));
        }
        return out;
    }

    function highlightLine(line) {
        var indentMatch = /^(\s*)/.exec(line);
        var indent = indentMatch ? indentMatch[1] : '';
        var rest = line.slice(indent.length);
        if (!rest) {
            return escapeHtml(indent);
        }
        if (rest.charAt(0) === "'") {
            return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
        }

        var first = rest.charAt(0);
        var prefixClass = '';
        var prefixLength = 1;
        if (first === '!' || first === '^') {
            prefixClass = 'tok-directive';
        } else if (first === '@') {
            prefixClass = 'tok-object';
        } else if (first === '?' || first === '~') {
            prefixClass = 'tok-control';
        } else if (first === '%') {
            prefixClass = 'tok-loop';
        } else if (first === '$' || first === '&') {
            prefixClass = 'tok-variable';
        } else if (first === ':') {
            prefixClass = 'tok-instruction';
        } else if (first === '.') {
            prefixClass = 'tok-punct';
            if (rest.charAt(1) === '.') {
                prefixLength = 2;
            }
        }

        if (!prefixClass) {
            return escapeHtml(indent) + highlightInline(rest);
        }

        var html = escapeHtml(indent) + '<span class="' + prefixClass + '">' + escapeHtml(rest.slice(0, prefixLength)) + '</span>';
        var tail = rest.slice(prefixLength);

        if (first === '!' || first === '@' || first === '^') {
            var nameMatch = /^([ \t]*)([\w\u00C0-\uFFFF]+)/.exec(tail);
            if (nameMatch) {
                html += escapeHtml(nameMatch[1]) + '<span class="tok-name">' + escapeHtml(nameMatch[2]) + '</span>';
                html += highlightInline(tail.slice(nameMatch[0].length));
            } else {
                html += highlightInline(tail);
            }
        } else if (first === '$' || first === '&') {
            var varMatch = /^([ \t]*)([\w\u00C0-\uFFFF]+)/.exec(tail);
            if (varMatch) {
                html += escapeHtml(varMatch[1]) + '<span class="tok-variable">' + escapeHtml(varMatch[2]) + '</span>';
                html += highlightInline(tail.slice(varMatch[0].length));
            } else {
                html += highlightInline(tail);
            }
        } else {
            html += highlightInline(tail);
        }
        return html;
    }

    function renderHighlight() {
        var lines = editor.value.split('\n');
        var html = [];
        for (var i = 0; i < lines.length; i++) {
            html.push(highlightLine(lines[i]));
        }
        var rendered = html.join('\n');
        if (rendered === '' || rendered.slice(-1) === '\n') {
            rendered += '\u200b';
        }
        highlightLayer.innerHTML = rendered;
        highlightLayer.scrollTop = editor.scrollTop;
        highlightLayer.scrollLeft = editor.scrollLeft;
    }

    function updateCurrentLine() {
        var pos = editor.selectionStart || 0;
        var lineIndex = editor.value.slice(0, pos).split('\n').length - 1;
        var cs = window.getComputedStyle(editor);
        var lineHeight = parseFloat(cs.lineHeight);
        if (isNaN(lineHeight)) {
            lineHeight = (parseFloat(cs.fontSize) || 14.4) * 1.55;
        }
        var paddingTop = parseFloat(cs.paddingTop) || 0;
        var top = paddingTop + lineIndex * lineHeight - editor.scrollTop;
        currentLineEl.style.top = top + 'px';
        currentLineEl.style.height = lineHeight + 'px';
        currentLineEl.style.display = 'block';
    }

    function syncEditorScroll() {
        lineNumbers.scrollTop = editor.scrollTop;
        highlightLayer.scrollTop = editor.scrollTop;
        highlightLayer.scrollLeft = editor.scrollLeft;
        updateCurrentLine();
    }

    function folderFilesSorted(folder) {
        var prefix = folder + '/';
        return Object.keys(state.files).filter(function (path) {
            return path.indexOf(prefix) === 0;
        }).sort(function (a, b) {
            var an = a.slice(prefix.length);
            var bn = b.slice(prefix.length);
            return an.localeCompare(bn, undefined, { sensitivity: 'base' });
        });
    }

    function createFileRow(path, displayName) {
        var row = document.createElement('div');
        row.className = 'file-entry' + (path === state.active ? ' active' : '');
        row.title = path;
        row.setAttribute('data-path', path);

        var openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'file-open';

        var icon = document.createElement('span');
        icon.className = 'file-icon';
        icon.setAttribute('aria-hidden', 'true');
        openBtn.appendChild(icon);

        var label = document.createElement('span');
        label.className = 'file-entry-name';
        label.textContent = displayName;
        openBtn.appendChild(label);

        openBtn.addEventListener('click', function () {
            switchFile(path);
        });
        row.appendChild(openBtn);

        if (path !== 'rooms/_main.if') {
            var deleteFootprint = document.createElement('button');
            deleteFootprint.type = 'button';
            deleteFootprint.className = 'file-delete';
            deleteFootprint.title = 'Delete ' + path;
            deleteFootprint.setAttribute('aria-label', 'Delete ' + path);
            deleteFootprint.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5h11"/><path d="M6 4.5V3h4v1.5"/><path d="M4 4.5l.6 8.5h6.8l.6-8.5"/><path d="M6.7 7v4M9.3 7v4"/></svg>';
            deleteFootprint.addEventListener('click', function (e) {
                e.stopPropagation();
                deleteFile(path);
            });
            row.appendChild(deleteFootprint);
        }

        return row;
    }

    function promptNewFile(folder) {
        var defaultName = folder === 'rooms' ? 'new_room' : 'new_file';
        var raw = window.prompt('New file in ' + folder + '/ (without .if):', defaultName);
        if (raw === null) {
            return;
        }
        var name = normalizeFileName(raw, folder);
        if (!name) {
            window.alert('Please enter a valid file name using letters, numbers, or underscores.');
            return;
        }
        var path = folder + '/' + name + '.if';
        if (Object.prototype.hasOwnProperty.call(state.files, path)) {
            window.alert('A file named "' + path + '" already exists.');
            return;
        }
        syncEditorToState();
        state.files[path] = newFileContent(folder, name);
        state.active = path;
        state.folders[folder] = true;
        loadActiveIntoEditor();
        renderTree();
        saveState();
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(0, 0);
        updateCurrentLine();
        scheduleRun();
    }

    function deleteFile(path) {
        if (path === 'rooms/_main.if' || !Object.prototype.hasOwnProperty.call(state.files, path)) {
            return;
        }
        if (!window.confirm('Delete "' + path + '"?')) {
            return;
        }
        syncEditorToState();
        delete state.files[path];
        if (state.active === path) {
            state.active = Object.prototype.hasOwnProperty.call(state.files, 'rooms/_main.if')
                ? 'rooms/_main.if'
                : (Object.keys(state.files)[0] || 'rooms/_main.if');
            loadActiveIntoEditor();
        }
        renderTree();
        saveState();
        if (document.activeElement === editor) {
            updateCurrentLine();
        }
        scheduleRun();
    }

    function renderTree() {
        fileTreeEl.innerHTML = '';

        FIXED_FOLDERS.slice().sort(function (a, b) {
            return a.localeCompare(b, undefined, { sensitivity: 'base' });
        }).forEach(function (folder) {
            var files = folderFilesSorted(folder);
            var isOpen = state.folders[folder] !== false;

            var section = document.createElement('div');
            section.className = 'file-folder';
            section.setAttribute('data-folder', folder);

            var header = document.createElement('div');
            header.className = 'folder-header';

            var toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.className = 'folder-toggle' + (isOpen ? '' : ' collapsed');
            toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            toggle.title = folder + '/';

            var caret = document.createElement('span');
            caret.className = 'folder-caret';
            caret.setAttribute('aria-hidden', 'true');
            caret.textContent = '▾';
            toggle.appendChild(caret);

            var name = document.createElement('span');
            name.className = 'folder-name';
            name.textContent = folder;
            toggle.appendChild(name);

            toggle.addEventListener('click', function () {
                state.folders[folder] = !isOpen;
                saveState();
                renderTree();
            });
            header.appendChild(toggle);

            var addFootprint = document.createElement('button');
            addFootprint.type = 'button';
            addFootprint.className = 'folder-add';
            addFootprint.title = 'New file in ' + folder + '/';
            addFootprint.setAttribute('aria-label', 'New file in ' + folder + '/');
            addFootprint.textContent = '+';
            addFootprint.addEventListener('click', function (e) {
                e.stopPropagation();
                promptNewFile(folder);
            });
            header.appendChild(addFootprint);
            section.appendChild(header);

            var list = document.createElement('div');
            list.className = 'folder-files';
            if (!isOpen) {
                list.style.display = 'none';
            }
            var prefix = folder + '/';
            files.forEach(function (path) {
                list.appendChild(createFileRow(path, path.slice(prefix.length)));
            });
            section.appendChild(list);
            fileTreeEl.appendChild(section);
        });
    }

    function syncEditorToState() {
        if (Object.prototype.hasOwnProperty.call(state.files, state.active)) {
            state.files[state.active] = editor.value;
        }
    }

    function loadActiveIntoEditor() {
        editor.value = state.files[state.active] || '';
        editor.scrollTop = 0;
        editor.scrollLeft = 0;
        updateLineNumbers();
        renderHighlight();
        updateCurrentLine();
        updateActiveFileLabel();
        updateStatus();
    }

    function switchFile(path) {
        if (path === state.active || !Object.prototype.hasOwnProperty.call(state.files, path)) {
            return;
        }
        syncEditorToState();
        state.active = path;
        loadActiveIntoEditor();
        renderTree();
        saveState();
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(0, 0);
        updateCurrentLine();
    }

    function normalizeFileName(raw, folder) {
        var name = String(raw == null ? '' : raw).trim();
        if (folder && name.toLowerCase().indexOf(folder.toLowerCase() + '/') === 0) {
            name = name.slice(folder.length + 1);
        }
        name = name.replace(/\.if$/i, '').trim();
        if (!name) {
            return '';
        }
        name = name.replace(/\s+/g, '_');
        if (/[\/\\]/.test(name) || name === '.' || name === '..' || name.charAt(0) === '.') {
            return '';
        }
        return name;
    }

    function newFileContent(folder, name) {
        var ident = name.replace(/[^\w\u00C0-\uFFFF]/g, '_') || 'new';
        var pretty = name.replace(/_/g, ' ');
        if (folder === 'rooms') {
            return 'You are in ' + pretty + '.\n';
        }
        if (folder === 'objects') {
            return '@ ' + ident + '\n    A ' + pretty + '.\n';
        }
        if (folder === 'commands') {
            return '! ' + ident + '\n    ' + pretty + ' command works.\n';
        }
        if (folder === 'aliases') {
            return "' Add alias groups here (separated by blank lines).\n";
        }
        if (folder === 'config') {
            return "' Configuration values here override other config files.\n";
        }
        if (folder === 'words') {
            return '^ ' + ident + '\n    ' + pretty + ' word executed.\n';
        }
        if (folder === 'ignore') {
            return "' Filler words to ignore (one per line).\n";
        }
        return '';
    }

    function clearTerminal() {
        outputEl.innerHTML = '';
        outputEl.scrollTop = 0;
        try {
            window.sessionStorage.removeItem('if_transcript');
            window.sessionStorage.removeItem('if_choices');
        } catch (e) { }
        if (ui && typeof ui.onClearChoices === 'function') {
            ui.onClearChoices();
        }
    }

    function focusWithoutScroll(el) {
        if (!el || typeof el.focus !== 'function') {
            return;
        }
        try {
            el.focus({ preventScroll: true });
        } catch (e) {
            el.focus();
        }
    }

    function collectFiles() {
        syncEditorToState();
        var files = {};
        Object.keys(state.files).forEach(function (path) {
            files[path] = state.files[path];
        });
        return files;
    }

    function runGame(focusTerminal) {
        if (!ui || typeof window.wasmPlaygroundRun !== 'function') {
            return;
        }
        if (runTimer) {
            window.clearTimeout(runTimer);
            runTimer = null;
        }
        var files = collectFiles();
        saveState();
        clearTerminal();
        window.wasmPlaygroundRun(files, ui.onOutput, ui.onChoices, ui.onClearChoices);
        updateStatus();
        if (focusTerminal) {
            focusWithoutScroll(inputEl);
        }
    }

    // Apply edited files to the running engine without restarting it or
    // clearing terminal output / game state. Changes take effect next turn.
    function applyFileUpdates() {
        if (!ui) {
            return;
        }
        if (runTimer) {
            window.clearTimeout(runTimer);
            runTimer = null;
        }
        var files = collectFiles();
        saveState();
        if (typeof window.wasmPlaygroundUpdateFiles === 'function') {
            var applied = window.wasmPlaygroundUpdateFiles(files);
            if (applied) {
                updateStatus();
                return;
            }
        }
        if (typeof window.wasmPlaygroundRun === 'function') {
            runGame(false);
        }
    }

    function scheduleRun() {
        if (runTimer) {
            window.clearTimeout(runTimer);
        }
        runTimer = window.setTimeout(function () {
            runTimer = null;
            applyFileUpdates();
        }, 300);
    }

    function resetSample() {
        if (!window.confirm('Reset all files to the starter example? Your current edits will be lost.')) {
            return;
        }
        state = cloneSampleProject();
        loadActiveIntoEditor();
        renderTree();
        saveState();
        applyFileUpdates();
    }

    function loadWasm() {
        if (wasmPromise) {
            return wasmPromise;
        }
        wasmPromise = new Promise(function (resolve, reject) {
            var url = window.IF_PLAYGROUND_WASM_URL || '/playground/if-playground.wasm';
            if (typeof Go !== 'function') {
                reject(new Error('wasm_exec.js did not load'));
                return;
            }
            var go = new Go();
            var instantiate;
            if (typeof WebAssembly.instantiateStreaming === 'function') {
                instantiate = WebAssembly.instantiateStreaming(fetch(url), go.importObject).catch(function () {
                    return fetch(url).then(function (res) {
                        if (!res.ok) {
                            throw new Error('HTTP ' + res.status);
                        }
                        return res.arrayBuffer();
                    }).then(function (buf) {
                        return WebAssembly.instantiate(buf, go.importObject);
                    });
                });
            } else {
                instantiate = fetch(url).then(function (res) {
                    if (!res.ok) {
                        throw new Error('HTTP ' + res.status);
                    }
                    return res.arrayBuffer();
                }).then(function (buf) {
                    return WebAssembly.instantiate(buf, go.importObject);
                });
            }
            instantiate.then(function (result) {
                go.run(result.instance);
                resolve();
            }, reject);
        });
        return wasmPromise;
    }

    var driver = {
        start: function (uiObj) {
            ui = uiObj;
            setStatus('Loading playground engine…');
            loadWasm().then(function () {
                ui.onReady();
                runGame(true);
            }, function (err) {
                setStatus('Failed to load playground engine');
                ui.onReady();
                ui.onOutput('Error loading WebAssembly: ' + err + '\n');
            });
        },
        sendInput: function (val) {
            if (typeof window.wasmSendInput === 'function') {
                window.wasmSendInput(val);
            }
        }
    };

    // Editor events
    editor.addEventListener('input', function () {
        syncEditorToState();
        updateLineNumbers();
        renderHighlight();
        updateCurrentLine();
        updateStatus();
        saveStateDebounced();
        scheduleRun();
    });

    editor.addEventListener('scroll', syncEditorScroll);
    editor.addEventListener('keyup', updateCurrentLine);
    editor.addEventListener('click', updateCurrentLine);
    editor.addEventListener('focus', updateCurrentLine);
    document.addEventListener('selectionchange', function () {
        if (document.activeElement === editor) {
            updateCurrentLine();
        }
    });

    editor.addEventListener('keydown', function (e) {
        if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            var start = editor.selectionStart;
            var end = editor.selectionEnd;
            if (typeof editor.setRangeText === 'function') {
                editor.setRangeText('    ', start, end, 'end');
            } else {
                editor.value = editor.value.slice(0, start) + '    ' + editor.value.slice(end);
                editor.selectionStart = editor.selectionEnd = start + 4;
            }
            editor.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            applyFileUpdates();
        }
    });

    resetBtn.addEventListener('click', resetSample);

    // Initial render
    if (!Object.prototype.hasOwnProperty.call(state.files, state.active)) {
        state.active = Object.prototype.hasOwnProperty.call(state.files, 'rooms/_main.if')
            ? 'rooms/_main.if'
            : (Object.keys(state.files)[0] || 'rooms/_main.if');
    }
    loadActiveIntoEditor();
    renderTree();

    try {
        window.sessionStorage.removeItem('if_transcript');
        window.sessionStorage.removeItem('if_choices');
    } catch (e) { }

    if (window.IFShell && typeof window.IFShell.mount === 'function') {
        window.IFShell.mount(driver);
    } else {
        setStatus('Playground shell failed to load');
    }
})();
