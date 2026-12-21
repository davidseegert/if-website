(function () {
    'use strict';

    var STORAGE_KEY = 'if-playground-project-v7';
    var OLD_STORAGE_KEY = 'if-playground-rooms-v1';

    var FIXED_FOLDERS = ['aliases', 'commands', 'config', 'ignore', 'objects', 'rooms', 'words'];

    // The escape-room game built step by step in the official tutorial,
    // arranged into the playground's fixed folder layout.
    var OFFICIAL_TUTORIAL_FILES = {
        'config/game.if': [
            '$ _id "tutorial"',
            '$ _title "Tutorial"',
            '$ _language "EN"',
            '$ _prompt "> "',
            '$ _start_room "#_main"',
            '',
            "' Messages for common situations",
            '$ _message_unknown_command "No command recognized."',
            '$ _message_empty_input ""',
            '$ _message_inventory_empty "Inventory is empty."',
            '$ _message_inventory_header "Inventory:"',
            "$ _message_object_not_found \"You don't see any &_object here.\"",
            "$ _message_cant_do_that \"You can't do that with the &_object .. .\"",
            '$ _message_missing_object "What do you want to &_command .. ?"',
            '$ _message_ambiguous "Which do you mean: &_objects .. ?"',
            ''
        ].join('\n'),
        'commands/commands.if': [
            "' Global commands",
            '! look',
            '    : look',
            '',
            '! inventory',
            '    : player_inventory_print',
            ''
        ].join('\n'),
        'aliases/aliases.if': [
            "' Word shortcuts",
            'look',
            'l',
            '',
            'examine',
            'x',
            '',
            'inventory',
            'i',
            'inv',
            '',
            'north',
            'n',
            '',
            'east',
            'e',
            '',
            'south',
            's',
            '',
            'west',
            'w',
            '',
            'up',
            'u',
            '',
            'down',
            'd',
            ''
        ].join('\n'),
        'rooms/_main.if': [
            'You wake up in a strange house. The front door is locked.',
            'The only way out is to find the brass key and escape. .. \\n',
            ': goto #hallway',
        ].join('\n'),
        'rooms/hallway.if': [
            'You are in a hallway. A sturdy door blocks the way north. A doorway to the east leads to a small study.',
            '',
            '! east',
            '    : goto #study',
            '',
            '@ door',
            '    A sturdy wooden door with a brass keyhole.',
            '',
            '    ! examine',
            '    ! look',
            '        A sturdy wooden door blocks the way north. There is a brass keyhole near the handle.',
            '',
            '    ! open',
            '    ! unlock',
            '        ? player_has @key',
            '            You slide the brass key into the lock and turn it. The door creaks open! .. \\n',
            '            : goto #end',
            '        ~',
            '            You try the handle, but the door is locked. You need a key.',
        ].join('\n'),
        'rooms/study.if': [
            'You are in a small study. In the corner stands a heavy oak desk.',
            '',
            '! west',
            '    : goto #hallway',
            '',
            '@ desk',
            '    It is a heavy oak desk, stained with ancient ink. A small wooden drawer is set into the front of the desk.',
            '',
            '    ! examine',
            '    ! look',
            '        It is a heavy oak desk, stained with ancient ink. A small wooden drawer is set into the front of the desk.',
            '',
            '@ drawer',
            '    $ _location @desk',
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
        ].join('\n'),
        'rooms/end.if': [
            'You step out into the sunlight. You escaped the locked house! .. \\n',
            'THE END',
            ': quit',
            ''
        ].join('\n')
    };

    // A blank project scaffold with the default commands and an empty room.
    var EMPTY_PROJECT_FILES = {
        'config/game.if': [
            '$ _title "New Adventure"',
            '$ _id "empty-project"',
            '$ _language "EN"',
            '$ _prompt "> "',
            '',
            "' Messages: the engine is silent for any _message_* key left unset.",
            "' Values are normal .if text (use &temp values such as &_command,",
            "' &_object or &_objects, and $ system variables such as $_room),",
            "' or a word reference like ~on_ambiguous naming a ^ on_ambiguous",
            "' word in words.if / words/*.if.",
            '$ _message_unknown_command "No command recognized."',
            '$ _message_empty_input ""',
            '$ _message_inventory_empty "Inventory is empty."',
            '$ _message_inventory_header "Inventory:"',
            '$ _message_contents_empty "Nothing inside."',
            '$ _message_current_room "ROOM: $_room .. ."',
            "$ _message_mud_disabled \"Command '&_command .. .' is disabled in MUD mode.\"",
            "$ _message_object_not_found \"You don't see any &_object here.\"",
            "$ _message_cant_do_that \"You can't do that with the &_object .. .\"",
            '$ _message_missing_object "What do you want to &_command .. ?"',
            '$ _message_ambiguous "Which do you mean: &_objects .. ?"',
            '$ _tags true',
            '$ _start_room "#_main"',
            ''
        ].join('\n'),
        'commands/commands.if': [
            "' Global commands",
            '! look',
            '    : look',
            '',
            '! inventory',
            '    : player_inventory_print',
            '',
            '! reset',
            '    : reset',
            ''
        ].join('\n'),
        'aliases/aliases.if': [
            "' Synonyms and shortcuts",
            'h',
            'help',
            '',
            'l',
            'look',
            '',
            '_inventory',
            'inventory',
            'inventar',
            'i',
            'inv',
            '',
            '_reset',
            'reset',
            ''
        ].join('\n'),
        'rooms/_main.if': [
            'Welcome to your new adventure!',
            'This is the starting room.',
            ''
        ].join('\n')
    };

    // Roger Firth's canonical Cloak of Darkness demo, arranged into the
    // playground's fixed folder layout.
    var CLOAK_OF_DARKNESS_FILES = {
        'config/game.if': [
            '$ _id "cloak-of-darkness"',
            '$ _title "Cloak of Darkness"',
            '$ _start_room "#_main"',
            '$ _language "EN"',
            '$ _prompt "> "',
            '$ _message_unknown_command ~on_unknown',
            '$ _message_empty_input ""',
            '$ _message_inventory_empty "You are carrying nothing."',
            '$ _message_inventory_header "You are carrying:"',
            '$ _message_contents_empty "Nothing else inside."',
            '$ _message_current_room "ROOM: $_room_name .. ."',
            ''
        ].join('\n'),
        'config/variables.if': [
            '$ disturb 0',
            '$ cloak_initialized 0',
            ''
        ].join('\n'),
        'commands/commands.if': [
            "' Global commands for Cloak of Darkness.",
            '',
            '! look',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    : look',
            '',
            '! inventory',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? player_has @cloak',
            '        You are wearing a black velvet cloak.',
            '    ~',
            '        You are carrying nothing.',
            '',
            '! examine <object$item>',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? = $item @cloak',
            '        : describe_cloak',
            '    ~ = $item @hook',
            '        : describe_hook',
            '    ~ = $item @message',
            '        : read_message',
            '    ~',
            '        You see nothing special about that.',
            '',
            '! take <object$item>',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? = $item @cloak',
            '        ? player_has @cloak',
            '            You are already wearing the black velvet cloak.',
            '        ~',
            '            : player_take @cloak',
            '            You take the black velvet cloak.',
            '    ~ = $item @hook',
            '        The small brass hook is fixed to the wall.',
            '    ~ = $item @message',
            "        The message is scratched into the sawdust; you can't carry it.",
            '    ~',
            "        You can't take that.",
            '',
            '! drop <object$item>',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? = $item @cloak',
            '        ? not player_has @cloak',
            '            You are not carrying the cloak.',
            '        ~ = $_room "#cloakroom"',
            '            : player_drop @cloak',
            '            You drop the black velvet cloak on the cloakroom floor.',
            '        ~',
            "            This isn't the best place to leave a smart cloak lying around.",
            '    ~',
            "        You can't drop that.",
            '',
            '! wear <object$item>',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? = $item @cloak',
            '        ? player_has @cloak',
            '            You are already wearing the black velvet cloak.',
            '        ~',
            '            You are not carrying the cloak.',
            '    ~',
            "        You can't wear that.",
            '',
            '! remove <object$item>',
            '    ? in_dark_bar',
            '        : dark_warning',
            '        : return',
            '    ? = $item @cloak',
            '        ? not player_has @cloak',
            '            You are not wearing the cloak.',
            '        ~ = $_room "#cloakroom"',
            '            : player_drop @cloak',
            '            You take off the black velvet cloak and lay it on the cloakroom floor.',
            '        ~',
            "            This isn't the best place to leave a smart cloak lying around.",
            '    ~',
            "        You can't remove that.",
            '',
            '! help',
            "    Cloak of Darkness - Roger Firth's canonical Interactive Fiction demo.",
            '    \\n',
            '    Try LOOK, EXAMINE <thing>, INVENTORY, TAKE, DROP, HANG CLOAK ON HOOK,',
            '    PUT CLOAK ON HOOK, WEAR, REMOVE, NORTH, SOUTH, EAST, WEST, SAVE,',
            '    LOAD <slot>, RESET, QUIT.',
            '    \\n',
            '    Objective: hang up your cloak, then find what the bar is hiding.',
            '',
            '! save <word$slot>',
            '    : save $slot',
            '    Game saved to slot: $slot',
            '',
            '! save',
            '    : save',
            '    Game saved.',
            '',
            '! load <word$slot>',
            '    : load $slot',
            '',
            '! reset',
            '    : reset',
            '',
            '! quit',
            '    : quit',
            ''
        ].join('\n'),
        'aliases/aliases.if': [
            "' Object phrases",
            'cloak',
            'velvet cloak',
            'black velvet cloak',
            'black cloak',
            '',
            'hook',
            'brass hook',
            'small brass hook',
            '',
            'message',
            'scrawled message',
            '',
            "' Verbs",
            'look',
            'l',
            '',
            'examine',
            'x',
            'ex',
            'inspect',
            'read',
            'look at',
            '',
            'take',
            'get',
            'grab',
            'pick up',
            '',
            'drop',
            'discard',
            'release',
            '',
            'inventory',
            'i',
            'inv',
            '',
            'wear',
            'don',
            '',
            'remove',
            'doff',
            '',
            "' Hang verbs",
            'hang',
            'put',
            '',
            "' Directions",
            'north',
            'n',
            '',
            'south',
            's',
            '',
            'east',
            'e',
            '',
            'west',
            'w',
            '',
            "' System",
            'quit',
            'q',
            ''
        ].join('\n'),
        'objects/cloak.if': [
            '@ cloak',
            '    $ _name "black velvet cloak"',
            '    : describe_cloak',
            ''
        ].join('\n'),
        'words/helpers.if': [
            '^ in_dark_bar',
            '    ; and = $_room "#bar" player_has @cloak',
            '',
            '^ dark_warning',
            '    : set $disturb + $disturb 1',
            '    In the dark? You could easily disturb something!',
            '',
            '^ on_unknown',
            '    ? in_dark_bar',
            '        : dark_warning',
            '    ~',
            "        You can't do that here.",
            '',
            '^ describe_cloak',
            '    A handsome cloak, of velvet trimmed with satin, and slightly ..',
            '    splattered with raindrops. Its blackness is so deep that it ..',
            '    almost seems to suck light from the room.',
            '',
            '^ describe_hook',
            '    ? object_inside @cloak @hook',
            "        It's just a small brass hook, with a cloak hanging on it.",
            '    ~',
            "        It's just a small brass hook, screwed to the wall.",
            '',
            '^ read_message',
            '    ? < $disturb 2',
            '        The message, neatly marked in the sawdust, reads...',
            '        You have won',
            '    ~',
            '        The message has been carelessly trampled, making it difficult to read.',
            '        You can just distinguish the words...',
            '        You have lost',
            '    : quit',
            ''
        ].join('\n'),
        'words/_load.if': [
            '^ _load',
            '    ? = $cloak_initialized 0',
            '        : player_take @cloak',
            '        : set $cloak_initialized 1',
            ''
        ].join('\n'),
        'rooms/_main.if': [
            "Hurrying through the rainswept November night, you're glad to see ..",
            "the bright lights of the Opera House. It's surprising that there ..",
            "aren't more people about but, hey, what do you expect in a cheap ..",
            'demo game...?',
            '\\n',
            ': goto #foyer',
            ''
        ].join('\n'),
        'rooms/foyer.if': [
            '$ _name "Foyer of the Opera House"',
            'You are standing in a spacious hall, splendidly decorated in red and gold, ..',
            'with glittering chandeliers overhead. The entrance from the street is to ..',
            'the north, and there are doorways south and west.',
            '',
            '! north',
            "    You've only just arrived, and besides, the weather outside seems ..",
            '    to be getting worse.',
            '',
            '! south',
            '    : goto #bar',
            '',
            '! west',
            '    : goto #cloakroom',
            ''
        ].join('\n'),
        'rooms/cloakroom.if': [
            '$ _name "Cloakroom"',
            'The walls of this small room were clearly once lined with hooks, ..',
            'though now only one remains. The exit is a door to the east.',
            '',
            '! east',
            '    : goto #foyer',
            '',
            '@ hook',
            '@ peg',
            '    $ _name "small brass hook"',
            '    : describe_hook',
            '',
            '! hang @cloak on @hook, up',
            '! hang @cloak, up',
            '    ? not player_has @cloak',
            '        The cloak is not in your hands.',
            '    ~',
            '        : object_move @cloak @hook',
            '        You hang the black velvet cloak on the small brass hook.',
            '',
            '! hang @cloak on _, up',
            '    You can only hang the cloak on the small brass hook.',
            '',
            '! hang <object> on _, up',
            '    You can only hang the velvet cloak on the hook.',
            '',
            '! hang <object>, up',
            '    You can only hang the velvet cloak on the hook.',
            ''
        ].join('\n'),
        'rooms/bar.if': [
            '$ _name "Foyer Bar"',
            '? player_has @cloak',
            "    It is pitch dark, and you can't see a thing.",
            '~',
            "    The bar, much rougher than you'd have guessed after the opulence ..",
            '    of the foyer to the north, is completely empty. There seems to be ..',
            '    some sort of message scrawled in the sawdust on the floor.',
            '',
            '! north',
            '    : goto #foyer',
            '',
            '! south',
            '! east',
            '! west',
            '! up',
            '! down',
            '    ? player_has @cloak',
            '        : set $disturb + $disturb 2',
            "        Blundering around in the dark isn't a good idea!",
            '    ~',
            "        You can't go that way.",
            '',
            '@ message',
            '@ sawdust',
            '@ floor',
            '    $ _name "scrawled message"',
            '    : read_message',
            ''
        ].join('\n')
    };

    var DEMOS = {
        'cloak-of-darkness': {
            label: 'Cloak of Darkness',
            files: CLOAK_OF_DARKNESS_FILES,
            active: 'rooms/_main.if'
        },
        tutorial: {
            label: 'Official Tutorial',
            files: OFFICIAL_TUTORIAL_FILES,
            active: 'rooms/_main.if'
        },
        'empty-project': {
            label: 'Empty Project',
            files: EMPTY_PROJECT_FILES,
            active: 'rooms/_main.if'
        }
    };

    var DEFAULT_DEMO = 'cloak-of-darkness';

    function defaultFolders() {
        var folders = {};
        FIXED_FOLDERS.forEach(function (name) {
            folders[name] = true;
        });
        return folders;
    }

    function cloneDemoProject(demoId) {
        var id = Object.prototype.hasOwnProperty.call(DEMOS, demoId) ? demoId : DEFAULT_DEMO;
        var demo = DEMOS[id];
        var files = {};
        Object.keys(demo.files).forEach(function (path) {
            files[path] = demo.files[path];
        });
        return { files: files, active: demo.active, folders: defaultFolders(), demo: id };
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
        var demo = Object.prototype.hasOwnProperty.call(DEMOS, parsed.demo) ? parsed.demo : DEFAULT_DEMO;
        if (!Object.prototype.hasOwnProperty.call(files, 'rooms/_main.if')) {
            files['rooms/_main.if'] = DEMOS[demo].files['rooms/_main.if'];
        }
        var active = typeof parsed.active === 'string' && Object.prototype.hasOwnProperty.call(files, parsed.active)
            ? parsed.active
            : (DEMOS[demo].active || 'rooms/_main.if');
        var folders = defaultFolders();
        if (parsed.folders && typeof parsed.folders === 'object') {
            FIXED_FOLDERS.forEach(function (name) {
                if (typeof parsed.folders[name] === 'boolean') {
                    folders[name] = parsed.folders[name];
                }
            });
        }
        return { files: files, active: active, folders: folders, demo: demo };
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
                    var project = cloneDemoProject('empty-project');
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
                        files['rooms/_main.if'] = cloneDemoProject('empty-project').files['rooms/_main.if'];
                    }
                    var legacyActive = legacy.active && Object.prototype.hasOwnProperty.call(files, 'rooms/' + legacy.active + '.if')
                        ? 'rooms/' + legacy.active + '.if'
                        : 'rooms/_main.if';
                    return { files: files, active: legacyActive, folders: defaultFolders(), demo: 'empty-project' };
                }
            }
        } catch (e) { }

        return cloneDemoProject(DEFAULT_DEMO);
    }

    var state = loadState();
    var saveTimer = null;
    var runTimer = null;
    var ui = null;
    var wasmPromise = null;

    var fileTreeEl = document.getElementById('file-tree');
    var activeFileLabel = document.getElementById('active-file-label');
    var demoSelect = document.getElementById('demo-select');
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

    var INLINE_TOKEN_RE = /("(?:[^"\\]|\\.)*"?)|(<#[\s\S]*?#>)|(<(?:text|word|number|float|password|object|integer|int|string|boolean|bool|room)(?:\$\$|\$|&)[\w\u00C0-\uFFFF]+(?::[^\s>]+)?>)|(\$\$?[\w\u00C0-\uFFFF]+|&[\w\u00C0-\uFFFF]+)|(#[A-Za-z0-9_\u00C0-\uFFFF]+)|(@@?[A-Za-z0-9_\u00C0-\uFFFF]+)|(~[A-Za-z0-9_\u00C0-\uFFFF^@#$]+|\^\^?[A-Za-z0-9_\u00C0-\uFFFF]+|![A-Za-z0-9_\u00C0-\uFFFF]+)|(-?\b\d+(?:\.\d+)?\b)|(\.\.\.?|\\n)/gi;

    function renderTag(text) {
        var match = /^(<#)([\s\S]*?)(#>)$/.exec(text);
        if (!match) {
            return escapeHtml(text);
        }
        var inner = match[2];
        var tokenRe = /(#[0-9a-fA-F]{3,8}\b)|(\$_[A-Za-z0-9_\u00C0-\uFFFF]+|\$\$?[A-Za-z0-9_\u00C0-\uFFFF]+|&[A-Za-z0-9_\u00C0-\uFFFF]+|#_hidden)/g;
        var out = '<span class="tok-punct">' + escapeHtml(match[1]) + '</span><span class="tok-tag">';
        var lastIndex = 0;
        var tokenMatch;
        tokenRe.lastIndex = 0;
        while ((tokenMatch = tokenRe.exec(inner)) !== null) {
            if (tokenMatch.index > lastIndex) {
                out += escapeHtml(inner.slice(lastIndex, tokenMatch.index));
            }
            var cls = tokenMatch[1] !== undefined ? 'tok-number' : 'tok-var-ref';
            out += '<span class="' + cls + '">' + escapeHtml(tokenMatch[0]) + '</span>';
            lastIndex = tokenRe.lastIndex;
        }
        if (lastIndex < inner.length) {
            out += escapeHtml(inner.slice(lastIndex));
        }
        out += '</span><span class="tok-punct">' + escapeHtml(match[3]) + '</span>';
        return out;
    }

    function renderPlaceholder(text) {
        var match = /^<([A-Za-z]+)(\$\$|\$|&)([A-Za-z0-9_\u00C0-\uFFFF]+)(:[^\s>]+)?>$/.exec(text);
        if (!match) {
            return escapeHtml(text);
        }
        var out = '<span class="tok-punct">&lt;</span><span class="tok-type">' + escapeHtml(match[1]) + '</span><span class="tok-punct">' + escapeHtml(match[2]) + '</span><span class="tok-var-ref">' + escapeHtml(match[3]) + '</span>';
        if (match[4]) {
            out += '<span class="tok-number">' + escapeHtml(match[4]) + '</span>';
        }
        out += '<span class="tok-punct">&gt;</span>';
        return out;
    }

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
            if (match[1] !== undefined) {
                out += '<span class="tok-string">' + escapeHtml(match[0]) + '</span>';
            } else if (match[2] !== undefined) {
                out += renderTag(match[2]);
            } else if (match[3] !== undefined) {
                out += renderPlaceholder(match[3]);
            } else {
                var cls = '';
                if (match[4] !== undefined) {
                    cls = 'tok-var-ref';
                } else if (match[5] !== undefined) {
                    cls = 'tok-room';
                } else if (match[6] !== undefined) {
                    cls = 'tok-object-ref';
                } else if (match[7] !== undefined) {
                    cls = 'tok-word';
                } else if (match[8] !== undefined) {
                    cls = 'tok-number';
                } else if (match[9] !== undefined) {
                    cls = match[9] === '\\n' ? 'tok-string' : 'tok-punct';
                }
                out += '<span class="' + cls + '">' + escapeHtml(match[0]) + '</span>';
            }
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
        var second = rest.charAt(1);
        if ((first === '~' || first === '^' || first === '!') && second && second !== ' ' && second !== '\t') {
            return escapeHtml(indent) + highlightInline(rest);
        }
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
            if (first === '$' && second === '$') {
                prefixLength = 2;
            }
        } else if (first === ':' || first === ';') {
            prefixClass = 'tok-instruction';
        } else if (first === '>') {
            prefixClass = 'tok-control';
        } else if (first === '|') {
            prefixClass = 'tok-punct';
        } else if (first === '.') {
            prefixClass = 'tok-punct';
            if (second === '.') {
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
        } else if (first === '%') {
            var loopMatch = /^([\w\u00C0-\uFFFF]+)/.exec(tail);
            if (loopMatch) {
                html += '<span class="tok-variable">' + escapeHtml(loopMatch[1]) + '</span>';
                html += highlightInline(tail.slice(loopMatch[0].length));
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

    function populateDemoSelect() {
        if (!demoSelect) {
            return;
        }
        demoSelect.innerHTML = '';
        Object.keys(DEMOS).forEach(function (id) {
            var option = document.createElement('option');
            option.value = id;
            option.textContent = DEMOS[id].label;
            demoSelect.appendChild(option);
        });
        demoSelect.value = state.demo;
    }

    function loadDemo(demoId) {
        state = cloneDemoProject(demoId);
        loadActiveIntoEditor();
        renderTree();
        saveState();
        if (demoSelect) {
            demoSelect.value = state.demo;
        }
        if (ui) {
            runGame(true);
        } else {
            applyFileUpdates();
        }
    }

    function resetSample() {
        var label = DEMOS[state.demo].label;
        if (!window.confirm('Reset all files to "' + label + '"? Your current edits will be lost.')) {
            return;
        }
        loadDemo(state.demo);
    }

    function switchDemo() {
        if (!demoSelect) {
            return;
        }
        var demoId = demoSelect.value;
        if (!Object.prototype.hasOwnProperty.call(DEMOS, demoId) || demoId === state.demo) {
            return;
        }
        if (!window.confirm('Load the "' + DEMOS[demoId].label + '" demo? Your current edits will be lost.')) {
            demoSelect.value = state.demo;
            return;
        }
        loadDemo(demoId);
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
    if (demoSelect) {
        demoSelect.addEventListener('change', switchDemo);
    }

    // Initial render
    populateDemoSelect();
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
