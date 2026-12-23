(function () {
    'use strict';

    var STORAGE_KEY = 'if-playground-project-v7';
    var OLD_STORAGE_KEY = 'if-playground-rooms-v1';

    // The escape-room game built step by step in the official tutorial,
    // arranged into the playground's fixed folder layout.
    var OFFICIAL_TUTORIAL_FILES = {
        'config/game.if': [
            '$ _id "tutorial"',
            '$ _title "Tutorial"',
            '$ _language "EN"',
            '$ _prompt "> "',
            '$ _describe_room_objects true',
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

    // Empty Project: nothing in it — no files and no folders.
    var EMPTY_PROJECT_FILES = {};

    // Scaffold Project: the files created by `if --new` (if-lang/pkg/scaffold/template).
    var SCAFFOLD_PROJECT_FILES = {
        'aliases.if': [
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
        'commands.if': [
            "' Global commands",
            '! look',
            '\t: look',
            '',
            '! inventory',
            '\t: player_inventory_print',
            '',
            '! reset',
            '\t: reset',
            ''
        ].join('\n'),
        'config.if': [
            '$ _title "New Adventure"',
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
            '$ _describe_room_objects true',
            '$ _describe_dropped_objects true',
            '$ _start_room "#_main"',
            ''
        ].join('\n'),
        'rooms/_main.if': [
            'Welcome to your new adventure!',
            'This is the starting room.',
            ''
        ].join('\n'),
        'variables.if': [
            "' Default global variables",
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
            '$ _describe_room_objects false',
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
        'empty-project': {
            label: 'Empty Project',
            files: EMPTY_PROJECT_FILES,
            active: null
        },
        'scaffold-project': {
            label: 'Scaffold Project',
            files: SCAFFOLD_PROJECT_FILES,
            active: 'rooms/_main.if'
        },
        'cloak-of-darkness': {
            label: 'Cloak of Darkness',
            files: CLOAK_OF_DARKNESS_FILES,
            active: 'rooms/_main.if'
        },
        tutorial: {
            label: 'Official Tutorial',
            files: OFFICIAL_TUTORIAL_FILES,
            active: 'rooms/_main.if'
        }
    };

    var DEFAULT_DEMO = 'scaffold-project';
    var STORAGE_VERSION = 3;

    function hasOwn(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    }

    function cleanStoredPath(raw) {
        if (typeof raw !== 'string') {
            return '';
        }
        var value = raw.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
        if (!value) {
            return '';
        }
        var parts = value.split('/');
        for (var i = 0; i < parts.length; i++) {
            if (!parts[i] || parts[i] === '.' || parts[i] === '..') {
                return '';
            }
        }
        return parts.join('/');
    }

    function addFolderPath(folders, folderPath, open, forceOpen) {
        var clean = cleanStoredPath(folderPath);
        if (!clean) {
            return;
        }
        var parts = clean.split('/');
        var current = '';
        for (var i = 0; i < parts.length; i++) {
            current = current ? current + '/' + parts[i] : parts[i];
            if (!hasOwn(folders, current)) {
                folders[current] = open !== false;
            } else if (forceOpen) {
                folders[current] = open !== false;
            }
        }
    }

    function addParentFolders(folders, filePath, open, forceOpen) {
        var parts = filePath.split('/');
        if (parts.length <= 1) {
            return;
        }
        parts.pop();
        addFolderPath(folders, parts.join('/'), open, forceOpen);
    }

    function foldersForFiles(files) {
        var folders = {};
        Object.keys(files).forEach(function (path) {
            addParentFolders(folders, path, true, false);
        });
        return folders;
    }

    function firstFile(files) {
        if (hasOwn(files, 'rooms/_main.if')) {
            return 'rooms/_main.if';
        }
        var keys = Object.keys(files).sort(function (a, b) {
            return a.localeCompare(b, undefined, { sensitivity: 'base' });
        });
        return keys.length ? keys[0] : null;
    }

    function cloneDemoProject(demoId) {
        var id = hasOwn(DEMOS, demoId) ? demoId : DEFAULT_DEMO;
        var demo = DEMOS[id];
        var files = {};
        Object.keys(demo.files).forEach(function (path) {
            files[path] = demo.files[path];
        });
        var active = demo.active && hasOwn(files, demo.active) ? demo.active : firstFile(files);
        return {
            version: STORAGE_VERSION,
            files: files,
            active: active,
            folders: foldersForFiles(files),
            demo: id
        };
    }

    function migratePlaygroundConfig(files, demo) {
        var configPath = '';
        if (hasOwn(files, 'config.if')) {
            configPath = 'config.if';
        } else if (hasOwn(files, 'config/game.if')) {
            configPath = 'config/game.if';
        }
        if (!configPath) {
            return;
        }
        var content = files[configPath];
        var isStarter = demo === 'scaffold-project' || demo === 'tutorial' ||
            content.indexOf('$ _title "New Adventure"') !== -1 ||
            content.indexOf('$ _id "tutorial"') !== -1;
        if (!isStarter) {
            return;
        }
        if (/\$ _describe_room_objects\s+false\b/.test(content)) {
            content = content.replace(/\$ _describe_room_objects\s+false\b/, '$ _describe_room_objects true');
        } else if (!/\$ _describe_room_objects\b/.test(content)) {
            if (content.indexOf('$ _start_room') !== -1) {
                content = content.replace('$ _start_room', '$ _describe_room_objects true\n$ _start_room');
            } else {
                content = content.replace(/\s*$/, '\n$ _describe_room_objects true\n');
            }
        }
        files[configPath] = content;
    }

    function normalizeState(parsed) {
        if (!parsed || !parsed.files || typeof parsed.files !== 'object') {
            return null;
        }
        var files = {};
        Object.keys(parsed.files).forEach(function (rawPath) {
            var path = cleanStoredPath(rawPath);
            if (!path) {
                return;
            }
            files[path] = String(parsed.files[rawPath]);
        });
        var demo = hasOwn(DEMOS, parsed.demo) ? parsed.demo : DEFAULT_DEMO;
        var active = typeof parsed.active === 'string' && hasOwn(files, parsed.active)
            ? parsed.active
            : firstFile(files);
        var folders = {};
        // Version 2 introduced per-project folder state; later versions keep it.
        var hasFolderState = typeof parsed.version === 'number' && parsed.version >= 2;
        if (hasFolderState && parsed.folders && typeof parsed.folders === 'object') {
            Object.keys(parsed.folders).forEach(function (rawFolder) {
                var folder = cleanStoredPath(rawFolder);
                if (!folder) {
                    return;
                }
                // Ensure ancestors exist too, keeping their stored state when present.
                var parts = folder.split('/');
                var current = '';
                for (var i = 0; i < parts.length; i++) {
                    current = current ? current + '/' + parts[i] : parts[i];
                    if (current === folder) {
                        folders[current] = parsed.folders[rawFolder] !== false;
                    } else if (!hasOwn(folders, current)) {
                        folders[current] = true;
                    }
                }
            });
        }
        var derived = foldersForFiles(files);
        Object.keys(derived).forEach(function (folder) {
            if (!hasOwn(folders, folder)) {
                folders[folder] = true;
            }
        });
        // Version 1 saved projects listed all fixed folders; only keep ones that are needed.
        Object.keys(folders).forEach(function (folder) {
            if (!hasFolderState && !hasOwn(derived, folder)) {
                delete folders[folder];
            }
        });
        if (!hasFolderState && parsed.folders && typeof parsed.folders === 'object') {
            Object.keys(folders).forEach(function (folder) {
                if (typeof parsed.folders[folder] === 'boolean') {
                    folders[folder] = parsed.folders[folder];
                }
            });
        }
        if (typeof parsed.version !== 'number' || parsed.version < STORAGE_VERSION) {
            migratePlaygroundConfig(files, demo);
        }
        return {
            version: STORAGE_VERSION,
            files: files,
            active: active,
            folders: folders,
            demo: demo
        };
    }

    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                var normalized = normalizeState(parsed);
                if (normalized) {
                    if (parsed && parsed.version !== normalized.version) {
                        try {
                            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
                        } catch (e) { }
                    }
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
                    var project = cloneDemoProject('scaffold-project');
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
                    if (!hasOwn(files, 'rooms/_main.if')) {
                        files['rooms/_main.if'] = SCAFFOLD_PROJECT_FILES['rooms/_main.if'];
                    }
                    var legacyActive = legacy.active && hasOwn(files, 'rooms/' + legacy.active + '.if')
                        ? 'rooms/' + legacy.active + '.if'
                        : 'rooms/_main.if';
                    return normalizeState({
                        version: STORAGE_VERSION,
                        files: files,
                        active: legacyActive,
                        folders: foldersForFiles(files),
                        demo: 'scaffold-project'
                    });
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

    var workspaceEl = document.getElementById('playground-workspace');
    var fileTreeEl = document.getElementById('file-tree');
    var activeFileLabel = document.getElementById('active-file-label');
    var demoSelect = document.getElementById('demo-select');
    var resetBtn = document.getElementById('reset-sample-btn');
    var newFileBtn = document.getElementById('new-file-btn');
    var newFolderBtn = document.getElementById('new-folder-btn');
    var itemMenuEl = document.getElementById('item-menu');
    var fileSidebarEl = document.querySelector('.file-sidebar');
    var viewStateBtn = document.getElementById('view-state-btn');
    var gameStateModal = document.getElementById('game-state-modal');
    var gameStateBody = document.getElementById('game-state-body');
    var gameStateCloseBtn = document.getElementById('game-state-close-btn');
    var gameStateRefreshBtn = document.getElementById('game-state-refresh-btn');
    var fullscreenBtn = document.getElementById('fullscreen-btn');
    var fullscreenLabel = document.getElementById('fullscreen-btn-label');
    var sidebarSplitter = document.getElementById('sidebar-splitter');
    var editorSplitter = document.getElementById('editor-splitter');
    var editor = document.getElementById('code-editor');
    var lineNumbers = document.getElementById('line-numbers');
    var highlightLayer = document.getElementById('highlight-layer');
    var currentLineEl = document.getElementById('current-line');
    var statusEl = document.getElementById('editor-status');
    var outputEl = document.getElementById('output');
    var inputEl = document.getElementById('input');
    var terminalReloadBtn = document.getElementById('terminal-reload-btn');

    if (!fileTreeEl || !activeFileLabel || !editor || !lineNumbers || !highlightLayer || !currentLineEl || !statusEl || !outputEl || !inputEl) {
        return;
    }

    function syncHeaderHeight() {
        var header = document.getElementById('header');
        if (!header) {
            return;
        }
        var hidden = document.body.classList.contains('playground-is-fullscreen');
        document.documentElement.style.setProperty('--if-header-height', (hidden ? 0 : header.getBoundingClientRect().height) + 'px');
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

    function hasActiveFile() {
        return typeof state.active === 'string' && hasOwn(state.files, state.active);
    }

    function updateStatus() {
        if (hasActiveFile()) {
            setStatus(state.active + ' — live preview updates automatically');
        } else {
            setStatus('No file selected — create a file in the Explorer');
        }
    }

    function updateActiveFileLabel() {
        var label = hasActiveFile() ? state.active : 'No file selected';
        activeFileLabel.textContent = label;
        activeFileLabel.title = label;
    }

    function syncLineNumberHeights() {
        var highlightLines = highlightLayer.children;
        var numberLines = lineNumbers.children;
        for (var i = 0; i < numberLines.length; i++) {
            var lineEl = highlightLines[i];
            var height = lineEl ? lineEl.getBoundingClientRect().height : 0;
            numberLines[i].style.height = height + 'px';
        }
    }

    function updateLineNumbers() {
        if (!hasActiveFile()) {
            lineNumbers.innerHTML = '';
            return;
        }
        var lines = editor.value.split('\n').length;
        var out = [];
        for (var i = 1; i <= lines; i++) {
            out.push('<div class="line-number">' + i + '</div>');
        }
        lineNumbers.innerHTML = out.join('');
        syncLineNumberHeights();
        lineNumbers.scrollTop = editor.scrollTop;
    }

    // Reserve the textarea's vertical scrollbar width in the highlight layer
    // so wrapped lines break at exactly the same point as in the textarea.
    function syncEditorContentWidth() {
        var scrollbarWidth = Math.max(0, editor.offsetWidth - editor.clientWidth);
        highlightLayer.style.paddingRight = 'calc(1rem + ' + scrollbarWidth + 'px)';
    }

    function escapeHtml(text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    var GAME_CONTROL_WORDS = 'goto|look|stack_clear|break|ai|continue|return|call|word_of|reset|save|load|quit';
    var BUILTIN_WORDS = 'print|stack|stack_size|dup|drop|swap|over|mod|min|max|floor|abs|time_ms|pick|str_concat|str_contains|str_len|str_lower|str_upper|str_trim|str_starts_with|str_ends_with|str_split|to_number|set|get|exists|unset|player_take|player_drop|player_use|player_has|player_inventory_print|player_inventory|ambiguous_objects|object_move|object_parent|object_inside|object_count|object_children_print|object_children|objects_here|object_moved|object_describe|room_name|object_name|current_room_name|current_object_name|object_hide|object_show|not|and|or|and_all|or_all|and_n|or_n|random|mud_say|mud_emote|mud_give|mud_online|mud_whisper|mud_login|mud_create_user|mud_logout|mud_change_password|mud_delete_user|mud_change_username';
    var GAME_CONTROL_RE = new RegExp('\\b(?:' + GAME_CONTROL_WORDS + ')\\b');
    var BUILTIN_RE = new RegExp('\\b(?:' + BUILTIN_WORDS + ')\\b');

    function wrapSpan(cls, text) {
        return '<span class="' + cls + '">' + escapeHtml(text) + '</span>';
    }

    function compileTokenRules(rules) {
        var parts = [];
        for (var i = 0; i < rules.length; i++) {
            parts.push('(' + rules[i].re.source + ')');
        }
        var combined = new RegExp(parts.join('|'), 'g');
        return function (text) {
            if (!text) {
                return '';
            }
            var out = '';
            var lastIndex = 0;
            var match;
            combined.lastIndex = 0;
            while ((match = combined.exec(text)) !== null) {
                if (match.index > lastIndex) {
                    out += escapeHtml(text.slice(lastIndex, match.index));
                }
                for (var i = 0; i < rules.length; i++) {
                    if (match[i + 1] !== undefined) {
                        out += rules[i].render(match[0]);
                        break;
                    }
                }
                lastIndex = combined.lastIndex;
                if (match[0].length === 0) {
                    combined.lastIndex++;
                }
            }
            if (lastIndex < text.length) {
                out += escapeHtml(text.slice(lastIndex));
            }
            return out;
        };
    }

    function renderTag(text) {
        var match = /^(<#)([\s\S]*?)(#>)$/.exec(text);
        if (!match) {
            return escapeHtml(text);
        }
        var inner = match[2];
        var tokenRe = /(#[0-9a-fA-F]{3,8}\b)|(\$_[A-Za-z0-9_\u00C0-\uFFFF]+|\$\$?[A-Za-z0-9_\u00C0-\uFFFF]+|&[A-Za-z0-9_\u00C0-\uFFFF]+|#_hidden)/g;
        var out = wrapSpan('tok-punct', match[1]) + '<span class="tok-tag">';
        var lastIndex = 0;
        var tokenMatch;
        tokenRe.lastIndex = 0;
        while ((tokenMatch = tokenRe.exec(inner)) !== null) {
            if (tokenMatch.index > lastIndex) {
                out += escapeHtml(inner.slice(lastIndex, tokenMatch.index));
            }
            var cls = tokenMatch[1] !== undefined ? 'tok-number' : 'tok-var-ref';
            out += wrapSpan(cls, tokenMatch[0]);
            lastIndex = tokenRe.lastIndex;
        }
        if (lastIndex < inner.length) {
            out += escapeHtml(inner.slice(lastIndex));
        }
        out += '</span>' + wrapSpan('tok-punct', match[3]);
        return out;
    }

    function renderPlaceholder(text) {
        var match = /^<([A-Za-z]+)(?:(\$\$|\$|&)([A-Za-z0-9_\u00C0-\uFFFF]+))?(:[^\s>]+)?>$/.exec(text);
        if (!match) {
            return escapeHtml(text);
        }
        var out = wrapSpan('tok-punct', '<') + wrapSpan('tok-type', match[1]);
        if (match[2]) {
            out += wrapSpan('tok-var-ref', match[2] + match[3]);
        }
        if (match[4]) {
            out += wrapSpan('tok-number', match[4]);
        }
        out += wrapSpan('tok-punct', '>');
        return out;
    }

    function renderWordRef(text) {
        return wrapSpan('tok-word', text);
    }

    function renderExplicitWordCall(text) {
        return wrapSpan('tok-word', text);
    }

    function renderObjectRef(text) {
        return wrapSpan('tok-object-ref', text);
    }

    function renderRoomRef(text) {
        return wrapSpan('tok-room', text);
    }

    function renderVariableRef(text) {
        return wrapSpan('tok-var-ref', text);
    }

    function renderRoomObjectRef(text) {
        var at = text.indexOf('@');
        if (at <= 0) {
            return renderRoomRef(text);
        }
        return renderRoomRef(text.slice(0, at)) + renderObjectRef(text.slice(at));
    }

    function renderObjectCommandRef(text) {
        var match = /^(@@?)([A-Za-z0-9_\u00C0-\uFFFF]+)(!)([A-Za-z0-9_\u00C0-\uFFFF]+)$/.exec(text);
        if (!match) {
            return escapeHtml(text);
        }
        return wrapSpan('tok-object-ref', match[1] + match[2]) +
            wrapSpan('tok-word', match[3] + match[4]);
    }

    function renderCompoundVariableRef(text) {
        var dollar = text.indexOf('$');
        if (dollar <= 0) {
            return renderVariableRef(text);
        }
        var prefix = text.slice(0, dollar);
        var out = '';
        if (prefix.charAt(0) === '#') {
            var at = prefix.indexOf('@');
            if (at > 0) {
                out += renderRoomRef(prefix.slice(0, at)) + renderObjectRef(prefix.slice(at));
            } else {
                out += renderRoomRef(prefix);
            }
        } else {
            out += renderObjectRef(prefix);
        }
        return out + renderVariableRef(text.slice(dollar));
    }

    var TYPED_PLACEHOLDER_RE = /<(?:text|word|number|float|password|object|integer|int|string|boolean|bool|room)(?:\$\$|\$|&)[A-Za-z0-9_\u00C0-\uFFFF]+(?::[^\s>]+)?>/;
    var ANONYMOUS_PLACEHOLDER_RE = /<(?:text|word|number|float|password|object|integer|int|string|boolean|bool|room)>/;

    var EXPRESSION_RULES = [
        { re: /"(?:[^"\\]|\\.)*"?/, render: function (t) { return wrapSpan('tok-string', t); } },
        { re: /<#[\s\S]*?#>/, render: renderTag },
        { re: TYPED_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: ANONYMOUS_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: /~[A-Za-z0-9_@#^$\u00C0-\uFFFF]+/, render: renderWordRef },
        { re: /\^\^?[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderExplicitWordCall },
        { re: /@@?[A-Za-z0-9_\u00C0-\uFFFF]+![A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderObjectCommandRef },
        { re: /@@?[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderObjectRef },
        { re: /#[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderRoomRef },
        { re: /(?:\$\$|\$|&)[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderVariableRef },
        { re: /-?\b\d+(?:\.\d+)?\b/, render: function (t) { return wrapSpan('tok-number', t); } },
        { re: /\b(?:true|false|ERROR)\b/, render: function (t) { return wrapSpan('tok-constant', t); } },
        { re: GAME_CONTROL_RE, render: function (t) { return wrapSpan('tok-keyword', t); } },
        { re: BUILTIN_RE, render: function (t) { return wrapSpan('tok-builtin', t); } },
        { re: /[!=<>+\-*/]+/, render: function (t) { return wrapSpan('tok-operator', t); } },
        { re: /\.\.\.?/, render: function (t) { return wrapSpan('tok-punct', t); } },
        { re: /[,()]/, render: function (t) { return wrapSpan('tok-punct', t); } },
        { re: /[A-Za-z0-9_\u00C0-\uFFFF]+/, render: function (t) { return wrapSpan('tok-word', t); } }
    ];

    var PROSE_VAR_RULES = [
        { re: /<#[\s\S]*?#>/, render: renderTag },
        { re: /#[A-Za-z0-9_\u00C0-\uFFFF]+@@?[A-Za-z0-9_\u00C0-\uFFFF]+\$[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderCompoundVariableRef },
        { re: /#[A-Za-z0-9_\u00C0-\uFFFF]+\$[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderCompoundVariableRef },
        { re: /@@?[A-Za-z0-9_\u00C0-\uFFFF]+\$[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderCompoundVariableRef },
        { re: /(?:\$\$|\$|&)[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderVariableRef }
    ];

    var PROSE_RULES = PROSE_VAR_RULES.concat([
        { re: /\.\.\.|\.\./, render: function (t) { return wrapSpan('tok-punct', t); } },
        { re: /\\n/, render: function (t) { return wrapSpan('tok-string', t); } }
    ]);

    var PROMPT_RULES = [
        { re: TYPED_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: ANONYMOUS_PLACEHOLDER_RE, render: renderPlaceholder }
    ].concat(PROSE_RULES);

    var COMMAND_HEADER_RULES = [
        { re: TYPED_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: ANONYMOUS_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: /#[A-Za-z0-9_\u00C0-\uFFFF]+@@?[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderRoomObjectRef },
        { re: /@@?[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderObjectRef },
        { re: /#[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderRoomRef },
        { re: /,/, render: function (t) { return wrapSpan('tok-punct', t); } },
        {
            re: /[A-Za-z0-9_\u00C0-\uFFFF]+/,
            render: function (t) {
                return wrapSpan(t === '_' ? 'tok-type' : 'tok-name', t);
            }
        }
    ];

    var WORD_HEADER_RULES = [
        { re: TYPED_PLACEHOLDER_RE, render: renderPlaceholder },
        { re: /&[A-Za-z0-9_\u00C0-\uFFFF]+/, render: renderVariableRef },
        { re: /\.\.\./, render: function (t) { return wrapSpan('tok-punct', t); } }
    ];

    var highlightExpression = compileTokenRules(EXPRESSION_RULES);
    var highlightProse = compileTokenRules(PROSE_RULES);
    var highlightPreformatted = compileTokenRules(PROSE_VAR_RULES);
    var highlightChoicePrompt = compileTokenRules(PROMPT_RULES);
    var highlightCommandHeader = compileTokenRules(COMMAND_HEADER_RULES);
    var highlightWordHeaderRest = compileTokenRules(WORD_HEADER_RULES);

    function highlightWordHeader(tail) {
        var match = /^([ \t]*)([A-Za-z0-9_\u00C0-\uFFFF]+)/.exec(tail);
        if (!match) {
            return escapeHtml(tail);
        }
        return escapeHtml(match[1]) + wrapSpan('tok-name', match[2]) +
            highlightWordHeaderRest(tail.slice(match[0].length));
    }

    function highlightWords(text, cls) {
        var re = /[A-Za-z0-9_\u00C0-\uFFFF]+/g;
        var out = '';
        var lastIndex = 0;
        var match;
        while ((match = re.exec(text)) !== null) {
            if (match.index > lastIndex) {
                out += escapeHtml(text.slice(lastIndex, match.index));
            }
            out += wrapSpan(cls, match[0]);
            lastIndex = re.lastIndex;
        }
        if (lastIndex < text.length) {
            out += escapeHtml(text.slice(lastIndex));
        }
        return out;
    }

    function highlightObjectHeader(tail) {
        var match = /^([ \t]*)([A-Za-z0-9_\u00C0-\uFFFF]+)/.exec(tail);
        if (!match) {
            return highlightProse(tail);
        }
        var out = escapeHtml(match[1]) + wrapSpan('tok-name', match[2]);
        var rest = tail.slice(match[0].length);
        var lt = rest.indexOf('<');
        var beforeParent = lt >= 0 ? rest.slice(0, lt) : rest;
        var parentPart = lt >= 0 ? rest.slice(lt) : '';
        var comma = beforeParent.indexOf(',');
        if (comma >= 0) {
            out += escapeHtml(beforeParent.slice(0, comma));
            out += wrapSpan('tok-punct', ',');
            out += highlightWords(beforeParent.slice(comma + 1), 'tok-word');
        } else {
            out += escapeHtml(beforeParent);
        }
        if (parentPart) {
            var pm = /^([ \t]*)(<)([ \t]*)([A-Za-z0-9_\u00C0-\uFFFF]+)([\s\S]*)$/.exec(parentPart);
            if (pm) {
                out += escapeHtml(pm[1]) + wrapSpan('tok-type', pm[2]) + escapeHtml(pm[3]) +
                    wrapSpan('tok-type', pm[4]) + highlightWords(pm[5], 'tok-word');
            } else {
                out += escapeHtml(parentPart);
            }
        }
        return out;
    }

    function highlightLine(line) {
        var indentMatch = /^([ \t]*)/.exec(line);
        var indent = indentMatch ? indentMatch[1] : '';
        var rest = line.slice(indent.length);
        if (!rest) {
            return escapeHtml(indent);
        }
        if (/^'[ \t]/.test(rest)) {
            return wrapSpan('tok-comment', line);
        }

        var first = rest.charAt(0);
        var second = rest.charAt(1);
        var html = escapeHtml(indent);

        if (first === '|') {
            return html + wrapSpan('tok-punct', '|') + highlightPreformatted(rest.slice(1));
        }

        var declMatch = /^(\$|&)([ \t]+)([A-Za-z0-9_\u00C0-\uFFFF]+)(?=[ \t]+\S)/.exec(rest);
        if (declMatch) {
            return html + wrapSpan('tok-variable', declMatch[1]) + escapeHtml(declMatch[2]) +
                wrapSpan('tok-variable', declMatch[3]) +
                highlightExpression(rest.slice(declMatch[0].length));
        }

        if (first === '$' || first === '&') {
            return html + highlightProse(rest);
        }

        if (first === '@' && (second === ' ' || second === '\t')) {
            return html + wrapSpan('tok-name', '@') + highlightObjectHeader(rest.slice(1));
        }

        if (first === '!' && (second === ' ' || second === '\t')) {
            return html + wrapSpan('tok-name', '!') + highlightCommandHeader(rest.slice(1));
        }

        if (first === '^' && (second === ' ' || second === '\t')) {
            return html + wrapSpan('tok-name', '^') + highlightWordHeader(rest.slice(1));
        }

        if (first === ':') {
            return html + wrapSpan('tok-instruction', ':') + highlightExpression(rest.slice(1));
        }

        if (first === ';') {
            return html + wrapSpan('tok-instruction', ';') + highlightExpression(rest.slice(1));
        }

        if (first === '?') {
            return html + wrapSpan('tok-control', '?') + highlightExpression(rest.slice(1));
        }

        if (first === '~') {
            return html + wrapSpan('tok-control', '~') + highlightExpression(rest.slice(1));
        }

        if (first === '%') {
            var loopMatch = /^%([A-Za-z0-9_\u00C0-\uFFFF]+)(?=[ \t]|$)/.exec(rest);
            if (loopMatch) {
                return html + wrapSpan('tok-loop', '%') + wrapSpan('tok-variable', loopMatch[1]) +
                    highlightExpression(rest.slice(loopMatch[0].length));
            }
            return html + wrapSpan('tok-loop', '%') + highlightExpression(rest.slice(1));
        }

        if (first === '>') {
            return html + wrapSpan('tok-control', '>') + highlightChoicePrompt(rest.slice(1));
        }

        return html + highlightProse(rest);
    }

    function renderHighlight() {
        var lines = editor.value.split('\n');
        var html = [];
        for (var i = 0; i < lines.length; i++) {
            var highlighted = highlightLine(lines[i]);
            html.push('<div class="hl-line">' + (highlighted || '\u200b') + '</div>');
        }
        highlightLayer.innerHTML = html.join('');
        highlightLayer.scrollTop = editor.scrollTop;
        highlightLayer.scrollLeft = editor.scrollLeft;
        syncEditorContentWidth();
    }

    function updateCurrentLine() {
        if (!hasActiveFile()) {
            currentLineEl.style.display = 'none';
            return;
        }
        var pos = editor.selectionStart || 0;
        var lineIndex = editor.value.slice(0, pos).split('\n').length - 1;
        var lineEl = highlightLayer.children[lineIndex];
        if (!lineEl) {
            currentLineEl.style.display = 'none';
            return;
        }
        var editorRect = editor.getBoundingClientRect();
        var lineRect = lineEl.getBoundingClientRect();
        currentLineEl.style.top = (lineRect.top - editorRect.top) + 'px';
        currentLineEl.style.height = lineRect.height + 'px';
        currentLineEl.style.display = 'block';
    }

    function syncEditorScroll() {
        lineNumbers.scrollTop = editor.scrollTop;
        highlightLayer.scrollTop = editor.scrollTop;
        highlightLayer.scrollLeft = editor.scrollLeft;
        updateCurrentLine();
    }

    function compareTreeNames(a, b) {
        return a.localeCompare(b, undefined, { sensitivity: 'base' });
    }

    var activeMenuTrigger = null;
    var activeMenuKind = null;
    var activeMenuPath = null;

    function createKebabIcon() {
        return '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><circle cx="8" cy="3.25" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="8" cy="12.75" r="1.25"/></svg>';
    }

    function closeItemMenu(restoreFocus) {
        if (!itemMenuEl || itemMenuEl.hidden) {
            return;
        }
        itemMenuEl.hidden = true;
        itemMenuEl.innerHTML = '';
        if (activeMenuTrigger && activeMenuTrigger.setAttribute) {
            activeMenuTrigger.setAttribute('aria-expanded', 'false');
        }
        var trigger = activeMenuTrigger;
        activeMenuTrigger = null;
        activeMenuKind = null;
        activeMenuPath = null;
        if (restoreFocus && trigger && typeof trigger.focus === 'function') {
            try {
                trigger.focus({ preventScroll: true });
            } catch (e) {
                trigger.focus();
            }
        }
    }

    function addContextMenuItem(label, action, danger) {
        var item = document.createElement('button');
        item.type = 'button';
        item.className = 'context-menu-item' + (danger ? ' context-menu-item--danger' : '');
        item.setAttribute('role', 'menuitem');
        item.textContent = label;
        item.addEventListener('click', function (e) {
            e.stopPropagation();
            closeItemMenu(false);
            action();
        });
        itemMenuEl.appendChild(item);
        return item;
    }

    function addContextMenuSeparator() {
        var sep = document.createElement('div');
        sep.className = 'context-menu-separator';
        sep.setAttribute('role', 'separator');
        itemMenuEl.appendChild(sep);
    }

    function populateItemMenu(kind, path) {
        itemMenuEl.innerHTML = '';
        if (kind === 'file') {
            addContextMenuItem('Open', function () {
                if (hasOwn(state.files, path)) {
                    switchFile(path);
                }
            });
            addContextMenuSeparator();
            addContextMenuItem('Rename / Move…', function () {
                promptRenameFile(path);
            });
            addContextMenuItem('Delete', function () {
                deleteFile(path);
            }, true);
        } else if (kind === 'folder') {
            addContextMenuItem('New File…', function () {
                promptNewFile(path);
            });
            addContextMenuItem('New Folder…', function () {
                promptNewFolder(path);
            });
            addContextMenuSeparator();
            addContextMenuItem('Rename / Move…', function () {
                promptRenameFolder(path);
            });
            addContextMenuItem('Delete', function () {
                deleteFolder(path);
            }, true);
        } else {
            addContextMenuItem('New File…', function () {
                promptNewFile('');
            });
            addContextMenuItem('New Folder…', function () {
                promptNewFolder('');
            });
        }
    }

    function openItemMenu(kind, path, x, y, options) {
        if (!itemMenuEl) {
            return;
        }
        options = options || {};
        closeItemMenu(false);
        populateItemMenu(kind, path);
        itemMenuEl.hidden = false;
        itemMenuEl.style.left = '0px';
        itemMenuEl.style.top = '0px';
        var rect = itemMenuEl.getBoundingClientRect();
        var pad = 8;
        var left = options.anchorRect ? options.anchorRect.right - rect.width : x;
        var top = options.anchorRect ? options.anchorRect.bottom + 4 : y;
        left = Math.max(pad, Math.min(left, window.innerWidth - rect.width - pad));
        top = Math.max(pad, Math.min(top, window.innerHeight - rect.height - pad));
        itemMenuEl.style.left = Math.round(left) + 'px';
        itemMenuEl.style.top = Math.round(top) + 'px';
        activeMenuTrigger = options.trigger || null;
        activeMenuKind = kind;
        activeMenuPath = path;
        if (activeMenuTrigger && activeMenuTrigger.setAttribute) {
            activeMenuTrigger.setAttribute('aria-expanded', 'true');
        }
        var first = itemMenuEl.querySelector('.context-menu-item');
        if (first && typeof first.focus === 'function') {
            try {
                first.focus({ preventScroll: true });
            } catch (e) {
                first.focus();
            }
        }
    }

    function openItemMenuFromContextEvent(kind, path, e, trigger, fallbackEl) {
        e.preventDefault();
        e.stopPropagation();
        var x = e.clientX;
        var y = e.clientY;
        if (!x && !y && fallbackEl) {
            var rect = fallbackEl.getBoundingClientRect();
            x = rect.left + 8;
            y = rect.bottom;
        }
        openItemMenu(kind, path, x, y, { trigger: trigger || null });
    }

    function createItemMenuButton(kind, path, displayName) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'item-menu-btn';
        btn.title = 'Actions for ' + displayName;
        btn.setAttribute('aria-label', 'Actions for ' + displayName);
        btn.setAttribute('aria-haspopup', 'menu');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = createKebabIcon();
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (itemMenuEl && !itemMenuEl.hidden && activeMenuTrigger === btn) {
                closeItemMenu(false);
                return;
            }
            var rect = btn.getBoundingClientRect();
            openItemMenu(kind, path, rect.right, rect.bottom + 4, { trigger: btn, anchorRect: rect });
        });
        return btn;
    }

    function createFileRow(path, displayName, depth) {
        var row = document.createElement('div');
        row.className = 'file-entry' + (path === state.active ? ' active' : '');
        row.title = path;
        row.setAttribute('data-path', path);

        var openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'file-open';
        openBtn.style.paddingLeft = (0.55 + depth * 0.9) + 'rem';

        var icon = document.createElement('span');
        icon.className = 'tree-icon tree-icon--file';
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

        var menuBtn = createItemMenuButton('file', path, path);
        row.appendChild(menuBtn);

        row.addEventListener('contextmenu', function (e) {
            openItemMenuFromContextEvent('file', path, e, menuBtn);
        });

        return row;
    }

    function createFolderSection(folderPath, depth, folderPaths) {
        var isOpen = state.folders[folderPath] !== false;
        var prefix = folderPath + '/';
        var childFolders = folderPaths.filter(function (candidate) {
            return candidate.indexOf(prefix) === 0 && candidate.slice(prefix.length).indexOf('/') === -1;
        }).sort(compareTreeNames);
        var childFiles = Object.keys(state.files).filter(function (path) {
            return path.indexOf(prefix) === 0 && path.slice(prefix.length).indexOf('/') === -1;
        }).sort(compareTreeNames);

        var section = document.createElement('div');
        section.className = 'file-folder';
        section.setAttribute('data-folder', folderPath);

        var header = document.createElement('div');
        header.className = 'folder-header';

        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'folder-toggle' + (isOpen ? '' : ' collapsed');
        toggle.style.paddingLeft = (0.55 + depth * 0.9) + 'rem';
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        toggle.title = folderPath + '/';

        var caret = document.createElement('span');
        caret.className = 'folder-caret';
        caret.setAttribute('aria-hidden', 'true');
        caret.textContent = '▾';
        toggle.appendChild(caret);

        var icon = document.createElement('span');
        icon.className = 'tree-icon tree-icon--folder';
        icon.setAttribute('aria-hidden', 'true');
        toggle.appendChild(icon);

        var name = document.createElement('span');
        name.className = 'folder-name';
        name.textContent = folderPath.slice(folderPath.lastIndexOf('/') + 1);
        toggle.appendChild(name);

        toggle.addEventListener('click', function () {
            state.folders[folderPath] = !isOpen;
            saveState();
            renderTree();
        });
        header.appendChild(toggle);

        var menuBtn = createItemMenuButton('folder', folderPath, folderPath + '/');
        header.appendChild(menuBtn);
        header.addEventListener('contextmenu', function (e) {
            openItemMenuFromContextEvent('folder', folderPath, e, menuBtn);
        });
        section.appendChild(header);

        var list = document.createElement('div');
        list.className = 'folder-files';
        if (!isOpen) {
            list.style.display = 'none';
        }
        childFolders.forEach(function (childFolder) {
            list.appendChild(createFolderSection(childFolder, depth + 1, folderPaths));
        });
        childFiles.forEach(function (path) {
            list.appendChild(createFileRow(path, path.slice(prefix.length), depth + 1));
        });
        section.appendChild(list);
        return section;
    }

    function promptNewFile(folder) {
        var baseFolder = folder || '';
        var defaultName = baseFolder === 'rooms' ? 'new_room.if' : 'new_file.if';
        var message = baseFolder
            ? 'New file in ' + baseFolder + '/ (e.g. ' + defaultName + ' or subfolder/' + defaultName + '):'
            : 'New file (e.g. newfolder/test.if):';
        var raw = window.prompt(message, defaultName);
        if (raw === null) {
            return;
        }
        var normalized = normalizeFilePath(raw, baseFolder);
        if (!normalized) {
            window.alert('Please enter a valid file path using letters, numbers, underscores, hyphens, or folders separated by /.');
            return;
        }
        var path = normalized + '.if';
        if (hasOwn(state.files, path)) {
            window.alert('A file named "' + path + '" already exists.');
            return;
        }
        var parts = path.split('/');
        parts.pop();
        var parentFolder = parts.join('/');
        if (parentFolder) {
            var folderParts = parentFolder.split('/');
            var current = '';
            for (var i = 0; i < folderParts.length; i++) {
                current = current ? current + '/' + folderParts[i] : folderParts[i];
                if (hasOwn(state.files, current)) {
                    window.alert('Cannot create folder "' + current + '": a file with that name already exists.');
                    return;
                }
            }
            addFolderPath(state.folders, parentFolder, true, true);
        }
        syncEditorToState();
        state.files[path] = '';
        state.active = path;
        loadActiveIntoEditor();
        renderTree();
        saveState();
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(0, 0);
        updateCurrentLine();
        scheduleRun();
    }

    function promptNewFolder(folder) {
        var baseFolder = folder || '';
        var message = baseFolder ? 'New folder name in ' + baseFolder + '/:' : 'New folder name:';
        var raw = window.prompt(message, 'new_folder');
        if (raw === null) {
            return;
        }
        var folderPath = normalizeFolderPath(raw, baseFolder);
        if (!folderPath) {
            window.alert('Please enter a valid folder path using letters, numbers, underscores, hyphens, or nested folders separated by /.');
            return;
        }
        if (hasOwn(state.folders, folderPath)) {
            window.alert('A folder named "' + folderPath + '/" already exists.');
            return;
        }
        var folderParts = folderPath.split('/');
        var current = '';
        for (var i = 0; i < folderParts.length; i++) {
            current = current ? current + '/' + folderParts[i] : folderParts[i];
            if (hasOwn(state.files, current)) {
                window.alert('A file named "' + current + '" already exists.');
                return;
            }
        }
        addFolderPath(state.folders, folderPath, true, true);
        renderTree();
        saveState();
    }

    function promptRenameFile(oldPath) {
        if (!hasOwn(state.files, oldPath)) {
            return;
        }
        var raw = window.prompt('Rename or move file:', oldPath);
        if (raw === null) {
            return;
        }
        var normalized = normalizeFilePath(raw, '');
        if (!normalized) {
            window.alert('Please enter a valid file path using letters, numbers, underscores, hyphens, or folders separated by /.');
            return;
        }
        var newPath = normalized + '.if';
        if (newPath === oldPath) {
            return;
        }
        if (hasOwn(state.files, newPath)) {
            window.alert('A file named "' + newPath + '" already exists.');
            return;
        }
        var parts = newPath.split('/');
        parts.pop();
        var parentFolder = parts.join('/');
        if (parentFolder) {
            var folderParts = parentFolder.split('/');
            var current = '';
            for (var i = 0; i < folderParts.length; i++) {
                current = current ? current + '/' + folderParts[i] : folderParts[i];
                if (hasOwn(state.files, current)) {
                    window.alert('Cannot create folder "' + current + '": a file with that name already exists.');
                    return;
                }
            }
        }
        syncEditorToState();
        state.files[newPath] = state.files[oldPath];
        delete state.files[oldPath];
        if (parentFolder) {
            addFolderPath(state.folders, parentFolder, true, true);
        }
        var activeChanged = state.active === oldPath;
        if (activeChanged) {
            state.active = newPath;
            loadActiveIntoEditor();
        }
        renderTree();
        saveState();
        scheduleRun();
    }

    function promptRenameFolder(oldFolder) {
        if (!hasOwn(state.folders, oldFolder)) {
            return;
        }
        var raw = window.prompt('Rename or move folder:', oldFolder);
        if (raw === null) {
            return;
        }
        var newFolder = normalizeFolderPath(raw, '');
        if (!newFolder) {
            window.alert('Please enter a valid folder path using letters, numbers, underscores, hyphens, or nested folders separated by /.');
            return;
        }
        if (newFolder === oldFolder) {
            return;
        }
        var oldPrefix = oldFolder + '/';
        var newPrefix = newFolder + '/';
        if (newFolder.indexOf(oldPrefix) === 0) {
            window.alert('A folder cannot be moved inside itself.');
            return;
        }
        if (hasOwn(state.folders, newFolder)) {
            window.alert('A folder named "' + newFolder + '/" already exists.');
            return;
        }
        var folderParts = newFolder.split('/');
        var current = '';
        for (var i = 0; i < folderParts.length; i++) {
            current = current ? current + '/' + folderParts[i] : folderParts[i];
            if (hasOwn(state.files, current)) {
                window.alert('A file named "' + current + '" already exists.');
                return;
            }
        }
        var affectedFolders = {};
        var affectedFiles = {};
        Object.keys(state.folders).forEach(function (folder) {
            if (folder === oldFolder || folder.indexOf(oldPrefix) === 0) {
                affectedFolders[folder] = true;
            }
        });
        Object.keys(state.files).forEach(function (file) {
            if (file.indexOf(oldPrefix) === 0) {
                affectedFiles[file] = true;
            }
        });
        var folderCollision = null;
        Object.keys(affectedFolders).some(function (folder) {
            var target = folder === oldFolder ? newFolder : newPrefix + folder.slice(oldPrefix.length);
            if (hasOwn(state.folders, target) && !affectedFolders[target]) {
                folderCollision = target;
                return true;
            }
            return false;
        });
        if (folderCollision) {
            window.alert('A folder named "' + folderCollision + '/" already exists.');
            return;
        }
        var fileCollision = null;
        Object.keys(affectedFiles).some(function (file) {
            var target = newPrefix + file.slice(oldPrefix.length);
            if (hasOwn(state.files, target) && !affectedFiles[target]) {
                fileCollision = target;
                return true;
            }
            return false;
        });
        if (fileCollision) {
            window.alert('A file named "' + fileCollision + '" already exists.');
            return;
        }
        syncEditorToState();
        var newFiles = {};
        Object.keys(state.files).forEach(function (file) {
            var target = affectedFiles[file] ? newPrefix + file.slice(oldPrefix.length) : file;
            newFiles[target] = state.files[file];
        });
        var newFolders = {};
        Object.keys(state.folders).forEach(function (folder) {
            var target;
            if (folder === oldFolder) {
                target = newFolder;
            } else if (folder.indexOf(oldPrefix) === 0) {
                target = newPrefix + folder.slice(oldPrefix.length);
            } else {
                target = folder;
            }
            newFolders[target] = state.folders[folder];
        });
        var newFolderParts = newFolder.split('/');
        newFolderParts.pop();
        if (newFolderParts.length) {
            addFolderPath(newFolders, newFolderParts.join('/'), true, true);
        }
        if (!hasOwn(newFolders, newFolder)) {
            newFolders[newFolder] = true;
        }
        state.files = newFiles;
        state.folders = newFolders;
        var activeChanged = state.active && hasOwn(affectedFiles, state.active);
        if (activeChanged) {
            state.active = newPrefix + state.active.slice(oldPrefix.length);
            loadActiveIntoEditor();
        }
        renderTree();
        saveState();
        scheduleRun();
    }

    function deleteFile(path) {
        if (!hasOwn(state.files, path)) {
            return;
        }
        if (!window.confirm('Delete "' + path + '"?')) {
            return;
        }
        syncEditorToState();
        delete state.files[path];
        if (state.active === path) {
            state.active = firstFile(state.files);
            loadActiveIntoEditor();
        }
        renderTree();
        saveState();
        if (document.activeElement === editor) {
            updateCurrentLine();
        }
        scheduleRun();
    }

    function deleteFolder(folderPath) {
        var prefix = folderPath + '/';
        var affectedFiles = Object.keys(state.files).filter(function (path) {
            return path.indexOf(prefix) === 0;
        });
        var affectedFolders = Object.keys(state.folders).filter(function (folder) {
            return folder === folderPath || folder.indexOf(prefix) === 0;
        });
        if (!affectedFolders.length && !affectedFiles.length) {
            return;
        }
        var message = affectedFiles.length
            ? 'Delete folder "' + folderPath + '/" and its ' + affectedFiles.length + ' file(s)?'
            : 'Delete folder "' + folderPath + '/"?';
        if (!window.confirm(message)) {
            return;
        }
        syncEditorToState();
        affectedFiles.forEach(function (path) {
            delete state.files[path];
        });
        affectedFolders.forEach(function (folder) {
            delete state.folders[folder];
        });
        if (state.active && !hasOwn(state.files, state.active)) {
            state.active = firstFile(state.files);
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

        var folderPaths = Object.keys(state.folders).filter(function (folder) {
            return !!cleanStoredPath(folder);
        }).sort(compareTreeNames);
        var rootFolders = folderPaths.filter(function (folder) {
            return folder.indexOf('/') === -1;
        });
        var rootFiles = Object.keys(state.files).filter(function (path) {
            return path.indexOf('/') === -1;
        }).sort(compareTreeNames);

        if (!rootFolders.length && !rootFiles.length) {
            var empty = document.createElement('div');
            empty.className = 'tree-empty';
            empty.textContent = 'No files yet. Use the buttons above to add a file or folder.';
            fileTreeEl.appendChild(empty);
            return;
        }

        rootFolders.forEach(function (folder) {
            fileTreeEl.appendChild(createFolderSection(folder, 0, folderPaths));
        });
        rootFiles.forEach(function (path) {
            fileTreeEl.appendChild(createFileRow(path, path, 0));
        });
    }

    function syncEditorToState() {
        if (hasActiveFile()) {
            state.files[state.active] = editor.value;
        }
    }

    function loadActiveIntoEditor() {
        var active = hasActiveFile();
        editor.readOnly = !active;
        editor.classList.toggle('no-file', !active);
        editor.placeholder = active ? '' : 'No file selected — create a file in the Explorer.';
        editor.value = active ? state.files[state.active] : '';
        editor.scrollTop = 0;
        editor.scrollLeft = 0;
        renderHighlight();
        updateLineNumbers();
        syncEditorScroll();
        updateCurrentLine();
        updateActiveFileLabel();
        updateStatus();
    }

    function switchFile(path) {
        if (path === state.active || !hasOwn(state.files, path)) {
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

    function normalizePathInput(raw, baseFolder, stripExtension) {
        var value = String(raw == null ? '' : raw).trim().replace(/\\/g, '/');
        if (!value) {
            return '';
        }
        value = value.replace(/^\/+|\/+$/g, '');
        if (!value) {
            return '';
        }
        var base = baseFolder ? String(baseFolder).replace(/^\/+|\/+$/g, '') : '';
        if (base) {
            if (value.toLowerCase() === base.toLowerCase()) {
                return '';
            }
            if (value.toLowerCase().indexOf(base.toLowerCase() + '/') === 0) {
                value = value.slice(base.length + 1);
            }
            value = base + '/' + value;
        }
        if (stripExtension) {
            value = value.replace(/\.if$/i, '');
        }
        var parts = value.split('/');
        var out = [];
        for (var i = 0; i < parts.length; i++) {
            var part = parts[i].trim().replace(/\s+/g, '_');
            if (!part || part === '.' || part === '..' || part.charAt(0) === '.') {
                return '';
            }
            out.push(part);
        }
        return out.join('/');
    }

    function normalizeFilePath(raw, baseFolder) {
        return normalizePathInput(raw, baseFolder, true);
    }

    function normalizeFolderPath(raw, baseFolder) {
        return normalizePathInput(raw, baseFolder, false);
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

    var emptyEngineActive = false;

    function showEmptyProjectState() {
        clearTerminal();
        if (typeof window.wasmPlaygroundRun === 'function') {
            var noop = function () { };
            // Replace any running game session with an inert empty one so a later
            // file addition starts cleanly.
            window.wasmPlaygroundRun({}, noop, noop, noop);
        }
        emptyEngineActive = true;
        updateStatus();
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
        if (Object.keys(files).length === 0) {
            showEmptyProjectState();
            return;
        }
        clearTerminal();
        emptyEngineActive = false;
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
        if (Object.keys(files).length === 0) {
            if (!emptyEngineActive) {
                showEmptyProjectState();
            } else {
                updateStatus();
            }
            return;
        }
        if (emptyEngineActive) {
            runGame(false);
            return;
        }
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

    function restartGame() {
        if (!ui) {
            return;
        }
        runGame(true);
        if (terminalReloadBtn) {
            terminalReloadBtn.classList.remove('is-spinning');
            // Restart the CSS animation even on rapid repeated clicks.
            void terminalReloadBtn.offsetWidth;
            terminalReloadBtn.classList.add('is-spinning');
        }
    }

    // ---- Game state viewer ----

    var focusBeforeGameState = null;
    var selectedStateFilePath = null;
    var editingStateValue = null;

    function stateFileDisplayPath(filePath) {
        var clean = String(filePath || '').replace(/^\/+/, '');
        if (clean.indexOf('save/data/') === 0) {
            clean = 'save/' + clean.slice('save/data/'.length);
        }
        return clean || String(filePath || '');
    }

    function stateFileDisplayParts(filePath) {
        var display = stateFileDisplayPath(filePath);
        var slash = display.lastIndexOf('/');
        if (slash === -1) {
            return { display: display, folder: '', name: display };
        }
        return {
            display: display,
            folder: display.slice(0, slash),
            name: display.slice(slash + 1)
        };
    }

    function parseStateVariables(content) {
        var variables = [];
        String(content || '').split(/\r?\n/).forEach(function (line) {
            if (!line || line.charAt(0) === "'") {
                return;
            }
            var match = /^(\S+)[ \t]+(.*)$/.exec(line);
            if (!match) {
                return;
            }
            variables.push({ key: match[1], value: match[2].trim() });
        });
        variables.sort(function (a, b) {
            return a.key.localeCompare(b.key);
        });
        return variables;
    }

    function focusEditingStateInput() {
        if (!gameStateBody) {
            return;
        }
        var input = gameStateBody.querySelector('.game-state-value-input');
        if (input) {
            try {
                input.focus({ preventScroll: true });
            } catch (e) {
                input.focus();
            }
            if (typeof input.select === 'function') {
                input.select();
            }
        }
    }

    function startStateValueEdit(filePath, key) {
        editingStateValue = { path: filePath, key: key };
        renderGameState(true);
    }

    function cancelStateValueEdit() {
        editingStateValue = null;
        renderGameState(false);
    }

    function commitStateValueEdit(filePath, key, value) {
        if (typeof window.wasmPlaygroundSetStateValue !== 'function') {
            window.alert('Editing game state is not available. Reload the page and try again.');
            return;
        }
        var ok = false;
        try {
            ok = window.wasmPlaygroundSetStateValue(filePath, key, value) === true;
        } catch (e) {
            ok = false;
        }
        if (!ok) {
            window.alert('Could not update this value.');
            return;
        }
        editingStateValue = null;
        renderGameState(false);
    }

    function appendStateTable(container, file) {
        var variables = parseStateVariables(file.content);
        if (!variables.length) {
            var empty = document.createElement('p');
            empty.className = 'game-state-empty';
            empty.textContent = 'No variables stored.';
            container.appendChild(empty);
            return;
        }
        var table = document.createElement('table');
        table.className = 'game-state-table';
        var thead = document.createElement('thead');
        var headRow = document.createElement('tr');
        ['Variable', 'Value', 'Actions'].forEach(function (label, index) {
            var th = document.createElement('th');
            th.scope = 'col';
            th.textContent = label;
            if (index === 2) {
                th.className = 'state-actions';
            }
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        var tbody = document.createElement('tbody');
        variables.forEach(function (entry) {
            var isEditing = editingStateValue &&
                editingStateValue.path === file.path &&
                editingStateValue.key === entry.key;
            var row = document.createElement('tr');
            var keyCell = document.createElement('td');
            keyCell.className = 'state-key';
            keyCell.textContent = entry.key;
            row.appendChild(keyCell);

            var valueCell = document.createElement('td');
            valueCell.className = 'state-value';
            if (isEditing) {
                var input = document.createElement('input');
                input.type = 'text';
                input.className = 'game-state-value-input';
                input.value = entry.value;
                input.setAttribute('aria-label', 'Value for ' + entry.key);
                input.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        commitStateValueEdit(file.path, entry.key, input.value);
                    } else if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        cancelStateValueEdit();
                    }
                });
                valueCell.appendChild(input);
            } else {
                valueCell.textContent = entry.value;
            }
            row.appendChild(valueCell);

            var actionCell = document.createElement('td');
            actionCell.className = 'state-actions';
            var actionGroup = document.createElement('div');
            actionGroup.className = 'state-action-group';
            if (isEditing) {
                var saveBtn = document.createElement('button');
                saveBtn.type = 'button';
                saveBtn.className = 'game-state-save-btn';
                saveBtn.textContent = 'Save';
                saveBtn.addEventListener('click', function () {
                    var currentInput = actionGroup.parentNode && row.querySelector('.game-state-value-input');
                    var value = currentInput ? currentInput.value : entry.value;
                    commitStateValueEdit(file.path, entry.key, value);
                });
                var cancelBtn = document.createElement('button');
                cancelBtn.type = 'button';
                cancelBtn.className = 'game-state-cancel-btn';
                cancelBtn.textContent = 'Cancel';
                cancelBtn.addEventListener('click', cancelStateValueEdit);
                actionGroup.appendChild(saveBtn);
                actionGroup.appendChild(cancelBtn);
            } else {
                var editBtn = document.createElement('button');
                editBtn.type = 'button';
                editBtn.className = 'game-state-edit-btn';
                editBtn.textContent = 'Edit';
                editBtn.title = 'Edit ' + entry.key;
                editBtn.setAttribute('aria-label', 'Edit value for ' + entry.key);
                editBtn.addEventListener('click', function () {
                    startStateValueEdit(file.path, entry.key);
                });
                actionGroup.appendChild(editBtn);
            }
            actionCell.appendChild(actionGroup);
            row.appendChild(actionCell);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    function renderGameState(focusEditInput) {
        if (!gameStateBody) {
            return;
        }
        gameStateBody.innerHTML = '';

        if (typeof window.wasmPlaygroundGetState !== 'function') {
            var unavailableWrap = document.createElement('div');
            unavailableWrap.className = 'game-state-content';
            var unavailable = document.createElement('p');
            unavailable.className = 'game-state-empty';
            unavailable.textContent = 'Game state is not available yet. Reload the page and try again.';
            unavailableWrap.appendChild(unavailable);
            gameStateBody.appendChild(unavailableWrap);
            return;
        }
        var snapshot = null;
        try {
            snapshot = window.wasmPlaygroundGetState();
        } catch (e) {
            snapshot = null;
        }
        if (!snapshot || typeof snapshot !== 'object') {
            var failedWrap = document.createElement('div');
            failedWrap.className = 'game-state-content';
            var failed = document.createElement('p');
            failed.className = 'game-state-empty';
            failed.textContent = 'Could not read the game state.';
            failedWrap.appendChild(failed);
            gameStateBody.appendChild(failedWrap);
            return;
        }

        var rawFiles = snapshot.files;
        var files = [];
        if (rawFiles && typeof rawFiles.length === 'number') {
            for (var i = 0; i < rawFiles.length; i++) {
                if (rawFiles[i]) {
                    files.push(rawFiles[i]);
                }
            }
        }
        var currentPath = snapshot.currentPath || '';
        var currentFile = null;
        files.forEach(function (file) {
            if (file && (file.isCurrent || (currentPath && file.path === currentPath))) {
                currentFile = file;
            }
        });
        var selectedFile = null;
        files.forEach(function (file) {
            if (file && file.path === selectedStateFilePath) {
                selectedFile = file;
            }
        });
        if (!selectedFile) {
            selectedFile = currentFile || files[0] || null;
            selectedStateFilePath = selectedFile ? selectedFile.path : null;
        }
        if (editingStateValue && editingStateValue.path !== selectedStateFilePath) {
            editingStateValue = null;
        }

        var sidebar = document.createElement('div');
        sidebar.className = 'game-state-sidebar';
        var sidebarTitle = document.createElement('div');
        sidebarTitle.className = 'game-state-sidebar-title';
        sidebarTitle.textContent = 'Save files';
        sidebar.appendChild(sidebarTitle);

        if (!files.length) {
            var noSidebarFiles = document.createElement('p');
            noSidebarFiles.className = 'game-state-empty';
            noSidebarFiles.textContent = 'No state files yet.';
            sidebar.appendChild(noSidebarFiles);
        } else {
            var groups = {};
            var groupOrder = [];
            files.forEach(function (file) {
                var parts = stateFileDisplayParts(file.path);
                if (!hasOwn(groups, parts.folder)) {
                    groups[parts.folder] = [];
                    groupOrder.push(parts.folder);
                }
                groups[parts.folder].push({ file: file, name: parts.name });
            });
            groupOrder.sort(function (a, b) {
                return a.localeCompare(b, undefined, { sensitivity: 'base' });
            });
            groupOrder.forEach(function (folder) {
                if (folder) {
                    var folderRow = document.createElement('div');
                    folderRow.className = 'game-state-folder-row';
                    var caret = document.createElement('span');
                    caret.className = 'folder-caret';
                    caret.setAttribute('aria-hidden', 'true');
                    caret.textContent = '▾';
                    folderRow.appendChild(caret);
                    var folderIcon = document.createElement('span');
                    folderIcon.className = 'tree-icon tree-icon--folder';
                    folderIcon.setAttribute('aria-hidden', 'true');
                    folderRow.appendChild(folderIcon);
                    var folderName = document.createElement('span');
                    folderName.textContent = folder + '/';
                    folderRow.appendChild(folderName);
                    sidebar.appendChild(folderRow);
                }
                var entries = groups[folder].slice().sort(function (a, b) {
                    var ac = a.file.isCurrent ? 0 : 1;
                    var bc = b.file.isCurrent ? 0 : 1;
                    if (ac !== bc) {
                        return ac - bc;
                    }
                    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
                });
                entries.forEach(function (entry) {
                    var btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'game-state-file-btn' + (entry.file.path === selectedStateFilePath ? ' active' : '');
                    btn.setAttribute('role', 'tab');
                    btn.setAttribute('aria-selected', entry.file.path === selectedStateFilePath ? 'true' : 'false');
                    btn.title = entry.file.path;
                    var fileIcon = document.createElement('span');
                    fileIcon.className = 'tree-icon tree-icon--file';
                    fileIcon.setAttribute('aria-hidden', 'true');
                    btn.appendChild(fileIcon);
                    var fileName = document.createElement('span');
                    fileName.className = 'game-state-file-name';
                    fileName.textContent = entry.name;
                    btn.appendChild(fileName);
                    btn.addEventListener('click', function () {
                        selectedStateFilePath = entry.file.path;
                        editingStateValue = null;
                        renderGameState(false);
                    });
                    sidebar.appendChild(btn);
                });
            });
        }
        gameStateBody.appendChild(sidebar);

        var content = document.createElement('div');
        content.className = 'game-state-content';
        if (!selectedFile) {
            var noState = document.createElement('p');
            noState.className = 'game-state-empty';
            noState.textContent = 'No current game state has been stored yet. Play a turn or save the game.';
            content.appendChild(noState);
        } else {
            var header = document.createElement('div');
            header.className = 'game-state-selected-header';
            var pathLabel = document.createElement('span');
            pathLabel.className = 'game-state-selected-path';
            pathLabel.textContent = stateFileDisplayPath(selectedFile.path);
            header.appendChild(pathLabel);
            if (selectedFile.isCurrent) {
                var badge = document.createElement('span');
                badge.className = 'game-state-current-badge';
                badge.textContent = 'Current';
                header.appendChild(badge);
            }
            content.appendChild(header);
            appendStateTable(content, selectedFile);
        }
        gameStateBody.appendChild(content);
        if (focusEditInput) {
            focusEditingStateInput();
        }
    }

    function openGameStateModal() {
        if (!gameStateModal) {
            return;
        }
        closeItemMenu(false);
        focusBeforeGameState = document.activeElement;
        selectedStateFilePath = null;
        editingStateValue = null;
        renderGameState(false);
        gameStateModal.hidden = false;
        document.body.classList.add('game-state-open');
        focusWithoutScroll(gameStateCloseBtn || gameStateModal);
    }

    function closeGameStateModal() {
        if (!gameStateModal || gameStateModal.hidden) {
            return;
        }
        gameStateModal.hidden = true;
        editingStateValue = null;
        document.body.classList.remove('game-state-open');
        var target = focusBeforeGameState || viewStateBtn;
        focusBeforeGameState = null;
        focusWithoutScroll(target);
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
            // Flush any pending editor update before the turn runs, otherwise a
            // command submitted during the debounce window would reach the old
            // file snapshot (e.g. a newly added object would appear missing).
            if (runTimer) {
                window.clearTimeout(runTimer);
                runTimer = null;
                applyFileUpdates();
            }
            if (typeof window.wasmSendInput === 'function') {
                window.wasmSendInput(val);
            }
        }
    };

    // ---- Resizable panels ----

    var LAYOUT_STORAGE_KEY = 'if-playground-layout-v1';
    var SPLITTER_SIZE = 5;
    var MIN_SIDEBAR_WIDTH = 140;
    var MIN_EDITOR_WIDTH = 160;
    var MIN_TERMINAL_WIDTH = 180;
    var DEFAULT_SIDEBAR_WIDTH = 210;
    var layout = loadLayoutState();

    function loadLayoutState() {
        try {
            var raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                if (parsed && typeof parsed.sidebarWidth === 'number' && typeof parsed.editorWidth === 'number') {
                    return { sidebarWidth: parsed.sidebarWidth, editorWidth: parsed.editorWidth };
                }
            }
        } catch (e) { }
        return { sidebarWidth: null, editorWidth: null };
    }

    function saveLayoutState() {
        if (typeof layout.sidebarWidth !== 'number' || typeof layout.editorWidth !== 'number') {
            return;
        }
        try {
            window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({
                sidebarWidth: Math.round(layout.sidebarWidth),
                editorWidth: Math.round(layout.editorWidth)
            }));
        } catch (e) { }
    }

    function isStackedLayout() {
        if (typeof window.matchMedia === 'function') {
            return window.matchMedia('(max-width: 900px)').matches;
        }
        return window.innerWidth <= 900;
    }

    function layoutMinimums(total) {
        var minSidebar = MIN_SIDEBAR_WIDTH;
        var minEditor = MIN_EDITOR_WIDTH;
        var minTerminal = MIN_TERMINAL_WIDTH;
        var needed = minSidebar + minEditor + minTerminal;
        if (total > 0 && total < needed) {
            var scale = total / needed;
            minSidebar *= scale;
            minEditor *= scale;
            minTerminal *= scale;
        }
        return { sidebar: minSidebar, editor: minEditor, terminal: minTerminal };
    }

    function fitLayoutWidths() {
        if (!workspaceEl) {
            return;
        }
        var total = workspaceEl.clientWidth - SPLITTER_SIZE * 2;
        if (total <= 0) {
            return;
        }
        var mins = layoutMinimums(total);
        if (typeof layout.sidebarWidth !== 'number' || isNaN(layout.sidebarWidth) || layout.sidebarWidth <= 0) {
            layout.sidebarWidth = Math.min(DEFAULT_SIDEBAR_WIDTH, Math.max(mins.sidebar, total / 4));
        }
        if (typeof layout.editorWidth !== 'number' || isNaN(layout.editorWidth) || layout.editorWidth <= 0) {
            layout.editorWidth = Math.max(mins.editor, (total - layout.sidebarWidth) / 2);
        }
        layout.sidebarWidth = Math.max(mins.sidebar, Math.min(layout.sidebarWidth, total - mins.editor - mins.terminal));
        layout.editorWidth = Math.max(mins.editor, Math.min(layout.editorWidth, total - layout.sidebarWidth - mins.terminal));
        if (layout.sidebarWidth + layout.editorWidth + mins.terminal > total) {
            layout.editorWidth = Math.max(mins.editor, total - layout.sidebarWidth - mins.terminal);
        }
        if (layout.sidebarWidth + layout.editorWidth + mins.terminal > total) {
            layout.sidebarWidth = Math.max(mins.sidebar, total - layout.editorWidth - mins.terminal);
        }
        layout.sidebarWidth = Math.round(layout.sidebarWidth);
        layout.editorWidth = Math.round(layout.editorWidth);
    }

    function updateSplitterAria() {
        if (!workspaceEl) {
            return;
        }
        var total = workspaceEl.clientWidth - SPLITTER_SIZE * 2;
        if (total <= 0) {
            return;
        }
        var mins = layoutMinimums(total);
        if (sidebarSplitter) {
            sidebarSplitter.setAttribute('aria-valuemin', String(Math.round(mins.sidebar)));
            sidebarSplitter.setAttribute('aria-valuemax', String(Math.round(Math.max(mins.sidebar, total - mins.editor - mins.terminal))));
            sidebarSplitter.setAttribute('aria-valuenow', String(Math.round(layout.sidebarWidth)));
        }
        if (editorSplitter) {
            editorSplitter.setAttribute('aria-valuemin', String(Math.round(mins.editor)));
            editorSplitter.setAttribute('aria-valuemax', String(Math.round(Math.max(mins.editor, total - layout.sidebarWidth - mins.terminal))));
            editorSplitter.setAttribute('aria-valuenow', String(Math.round(layout.editorWidth)));
        }
    }

    function applyLayoutWidths() {
        if (!workspaceEl) {
            return;
        }
        if (!isStackedLayout()) {
            workspaceEl.style.setProperty('--playground-sidebar-width', layout.sidebarWidth + 'px');
            workspaceEl.style.setProperty('--playground-editor-width', layout.editorWidth + 'px');
        }
        updateSplitterAria();
    }

    function syncPlaygroundLayout() {
        fitLayoutWidths();
        applyLayoutWidths();
    }

    function resizePanelsFrom(which, startSidebar, startEditor, delta) {
        if (!workspaceEl || isStackedLayout()) {
            return;
        }
        var total = workspaceEl.clientWidth - SPLITTER_SIZE * 2;
        if (total <= 0) {
            return;
        }
        var mins = layoutMinimums(total);
        if (which === 'sidebar') {
            var terminal = total - startSidebar - startEditor;
            var maxSidebar = total - terminal - mins.editor;
            var newSidebar = Math.max(mins.sidebar, Math.min(startSidebar + delta, maxSidebar));
            var newEditor = startSidebar + startEditor - newSidebar;
            if (newEditor < mins.editor) {
                newEditor = mins.editor;
                newSidebar = Math.max(mins.sidebar, startSidebar + startEditor - newEditor);
            }
            layout.sidebarWidth = newSidebar;
            layout.editorWidth = newEditor;
        } else {
            var maxEditor = total - startSidebar - mins.terminal;
            layout.sidebarWidth = startSidebar;
            layout.editorWidth = Math.max(mins.editor, Math.min(startEditor + delta, maxEditor));
        }
        applyLayoutWidths();
    }

    function resetLayout() {
        if (!workspaceEl) {
            return;
        }
        var total = workspaceEl.clientWidth - SPLITTER_SIZE * 2;
        var mins = layoutMinimums(total);
        layout.sidebarWidth = Math.min(DEFAULT_SIDEBAR_WIDTH, Math.max(mins.sidebar, total / 4));
        layout.editorWidth = Math.max(mins.editor, (total - layout.sidebarWidth) / 2);
        fitLayoutWidths();
        applyLayoutWidths();
        saveLayoutState();
    }

    function setupSplitter(splitter, which) {
        if (!splitter) {
            return;
        }
        splitter.addEventListener('pointerdown', function (e) {
            if (isStackedLayout() || (typeof e.button === 'number' && e.button !== 0)) {
                return;
            }
            e.preventDefault();
            fitLayoutWidths();
            var startX = e.clientX;
            var startSidebar = layout.sidebarWidth;
            var startEditor = layout.editorWidth;
            var pointerId = e.pointerId;
            workspaceEl.classList.add('is-resizing');
            splitter.classList.add('dragging');
            document.body.classList.add('is-resizing');
            try {
                splitter.setPointerCapture(pointerId);
            } catch (err) { }

            function onMove(ev) {
                if (ev.pointerId !== pointerId) {
                    return;
                }
                resizePanelsFrom(which, startSidebar, startEditor, ev.clientX - startX);
            }
            function onEnd(ev) {
                if (ev.pointerId !== undefined && ev.pointerId !== pointerId) {
                    return;
                }
                document.removeEventListener('pointermove', onMove);
                document.removeEventListener('pointerup', onEnd);
                document.removeEventListener('pointercancel', onEnd);
                workspaceEl.classList.remove('is-resizing');
                splitter.classList.remove('dragging');
                document.body.classList.remove('is-resizing');
                try {
                    splitter.releasePointerCapture(pointerId);
                } catch (err) { }
                saveLayoutState();
            }
            document.addEventListener('pointermove', onMove);
            document.addEventListener('pointerup', onEnd);
            document.addEventListener('pointercancel', onEnd);
        });

        splitter.addEventListener('dblclick', function () {
            resetLayout();
        });

        splitter.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                return;
            }
            if (isStackedLayout()) {
                return;
            }
            e.preventDefault();
            fitLayoutWidths();
            var step = e.shiftKey ? 48 : 16;
            var delta = e.key === 'ArrowRight' ? step : -step;
            resizePanelsFrom(which, layout.sidebarWidth, layout.editorWidth, delta);
            saveLayoutState();
        });
    }

    // ---- Fullscreen mode ----

    function isFullscreenMode() {
        return document.body.classList.contains('playground-is-fullscreen');
    }

    function updateFullscreenButton() {
        var active = isFullscreenMode();
        if (fullscreenBtn) {
            fullscreenBtn.classList.toggle('is-active', active);
            fullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
            fullscreenBtn.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
            fullscreenBtn.title = active ? 'Exit fullscreen' : 'Fullscreen';
        }
        if (fullscreenLabel) {
            fullscreenLabel.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
        }
    }

    function refreshAfterFullscreenChange() {
        syncHeaderHeight();
        updateFullscreenButton();
        if (typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(syncPlaygroundLayout);
        } else {
            syncPlaygroundLayout();
        }
    }

    function setFullscreenMode(enabled) {
        if (enabled === isFullscreenMode()) {
            return;
        }
        document.body.classList.toggle('playground-is-fullscreen', enabled);
        if (enabled) {
            var root = document.documentElement;
            if (root.requestFullscreen && !document.fullscreenElement) {
                try {
                    var request = root.requestFullscreen();
                    if (request && typeof request.catch === 'function') {
                        request.catch(function () { });
                    }
                } catch (e) { }
            }
        } else if (document.fullscreenElement && document.exitFullscreen) {
            try {
                var exit = document.exitFullscreen();
                if (exit && typeof exit.catch === 'function') {
                    exit.catch(function () { });
                }
            } catch (e) { }
        }
        refreshAfterFullscreenChange();
    }

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function () {
            setFullscreenMode(!isFullscreenMode());
        });
    }

    document.addEventListener('fullscreenchange', function () {
        if (!document.fullscreenElement && isFullscreenMode()) {
            document.body.classList.remove('playground-is-fullscreen');
            refreshAfterFullscreenChange();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isFullscreenMode() && !document.fullscreenElement) {
            setFullscreenMode(false);
        }
    });

    // Editor events
    editor.addEventListener('input', function () {
        if (!hasActiveFile()) {
            return;
        }
        syncEditorToState();
        renderHighlight();
        updateLineNumbers();
        updateCurrentLine();
        updateStatus();
        saveStateDebounced();
        scheduleRun();
    });

    editor.addEventListener('scroll', syncEditorScroll);
    editor.addEventListener('keyup', updateCurrentLine);
    editor.addEventListener('click', updateCurrentLine);
    editor.addEventListener('focus', updateCurrentLine);
    if (window.ResizeObserver) {
        new ResizeObserver(function () {
            syncEditorContentWidth();
            syncLineNumberHeights();
            syncEditorScroll();
        }).observe(editor);
    }
    document.addEventListener('selectionchange', function () {
        if (document.activeElement === editor) {
            updateCurrentLine();
        }
    });

    editor.addEventListener('keydown', function (e) {
        if (!hasActiveFile()) {
            return;
        }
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
    if (terminalReloadBtn) {
        terminalReloadBtn.addEventListener('click', restartGame);
        terminalReloadBtn.addEventListener('animationend', function () {
            terminalReloadBtn.classList.remove('is-spinning');
        });
    }
    if (viewStateBtn) {
        viewStateBtn.addEventListener('click', openGameStateModal);
    }
    if (gameStateCloseBtn) {
        gameStateCloseBtn.addEventListener('click', closeGameStateModal);
    }
    if (gameStateRefreshBtn) {
        gameStateRefreshBtn.addEventListener('click', function () {
            renderGameState(false);
        });
    }
    if (gameStateModal) {
        gameStateModal.addEventListener('click', function (e) {
            if (e.target === gameStateModal) {
                closeGameStateModal();
            }
        });
    }
    document.addEventListener('keydown', function (e) {
        if (!gameStateModal || gameStateModal.hidden) {
            return;
        }
        if (e.key === 'Escape') {
            if (e.target && e.target.classList && e.target.classList.contains('game-state-value-input')) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            closeGameStateModal();
        } else if (e.key === 'Tab') {
            var focusables = Array.prototype.slice.call(gameStateModal.querySelectorAll('button, summary, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
                return !el.disabled && el.offsetParent !== null;
            });
            if (!focusables.length) {
                return;
            }
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            var active = document.activeElement;
            if (e.shiftKey) {
                if (active === first || !gameStateModal.contains(active)) {
                    e.preventDefault();
                    last.focus();
                }
            } else if (active === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }, true);
    if (demoSelect) {
        demoSelect.addEventListener('change', switchDemo);
    }
    if (newFileBtn) {
        newFileBtn.addEventListener('click', function () {
            promptNewFile('');
        });
    }
    if (newFolderBtn) {
        newFolderBtn.addEventListener('click', function () {
            promptNewFolder('');
        });
    }
    if (fileTreeEl) {
        fileTreeEl.addEventListener('contextmenu', function (e) {
            if (e.defaultPrevented) {
                return;
            }
            e.preventDefault();
            var target = e.target;
            var folderSection = target && target.closest ? target.closest('.file-folder') : null;
            if (folderSection) {
                openItemMenu('folder', folderSection.getAttribute('data-folder'), e.clientX, e.clientY, {});
            } else {
                openItemMenu('root', null, e.clientX, e.clientY, {});
            }
        });
    }
    document.addEventListener('pointerdown', function (e) {
        if (!itemMenuEl || itemMenuEl.hidden) {
            return;
        }
        if (itemMenuEl.contains(e.target)) {
            return;
        }
        if (e.target && e.target.closest && e.target.closest('.item-menu-btn')) {
            return;
        }
        closeItemMenu(false);
    });
    document.addEventListener('keydown', function (e) {
        if (!itemMenuEl || itemMenuEl.hidden) {
            return;
        }
        var items = Array.prototype.slice.call(itemMenuEl.querySelectorAll('.context-menu-item'));
        var currentIndex = items.indexOf(document.activeElement);
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeItemMenu(true);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            if (items.length) {
                var next = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
                items[next].focus();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            if (items.length) {
                var prev = currentIndex === -1 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
                items[prev].focus();
            }
        } else if (e.key === 'Home') {
            e.preventDefault();
            e.stopPropagation();
            if (items.length) {
                items[0].focus();
            }
        } else if (e.key === 'End') {
            e.preventDefault();
            e.stopPropagation();
            if (items.length) {
                items[items.length - 1].focus();
            }
        } else if (e.key === 'Tab') {
            closeItemMenu(false);
        }
    }, true);
    window.addEventListener('scroll', function () {
        closeItemMenu(false);
    }, true);
    window.addEventListener('blur', function () {
        closeItemMenu(false);
    });
    setupSplitter(sidebarSplitter, 'sidebar');
    setupSplitter(editorSplitter, 'editor');
    window.addEventListener('resize', syncPlaygroundLayout);
    if (window.ResizeObserver && workspaceEl) {
        new ResizeObserver(syncPlaygroundLayout).observe(workspaceEl);
    }

    // Initial render
    populateDemoSelect();
    if (!hasActiveFile()) {
        state.active = firstFile(state.files);
    }
    loadActiveIntoEditor();
    renderTree();
    fitLayoutWidths();
    applyLayoutWidths();
    updateFullscreenButton();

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
