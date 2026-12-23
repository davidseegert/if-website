---
title: Testing (.iftest)
weight: 195
keywords:
  - testing
  - tests
  - test
  - iftest
  - automated tests
  - test runner
  - assertion
  - assert
  - failure report
  - ci
  - story tests
  - regression tests
---

# Testing Stories (`.iftest`)

Changing a puzzle in chapter four should not accidentally break the locked door in chapter one. Once a game grows beyond a couple of rooms, replaying every branch by hand after each edit gets slow and easy to skip. Automated **`.iftest` story tests** let you script short walkthroughs and edge cases (giving the player an item, typing a command, and checking the output and resulting variables), then run them all in seconds against fresh in-memory saves without touching real player files. That gives you a quick safety net whenever you revise prose or puzzles.

## Folder Layout & Running Tests

Every project can carry its own automated tests next to the game data,
in a `test` folder beside `data/` and `save/`:

```text
my_game/
├── data/     ← story files (-game)
├── save/     ← player saves (created by the engine)
└── test/     ← your .iftest files
    └── shop.iftest
```

Run all of them (recursively) with:

```bash
./if --test                  # uses -game data, tests in ../test
./if --test -game data       # explicit game folder
./if --test -game data --test-dir tests
./if --test -game data test/shop.iftest   # a single file (or folder)
```

Exit code is `0` when every test passes, `1` otherwise. Each test runs
on a fresh engine with an isolated in-memory save, so tests never touch
the player's real save files.

## Test file format

Test files use the `.iftest` extension. A file contains one or more
`TEST` blocks. Inside a block, indented lines form the scenario:

```if
TEST ada_bread_job
    : set $$gold 0
    : set $$job_stage 0
    : player_take @bread
    : goto #widow_light
    INPUT give bread to ada
    OUTPUT Tomas job done
    EXPECT = 1 $$job_stage
    EXPECT = 12 $$gold
    EXPECT not player_has @bread
```

| Line | Meaning |
| :--- | :--- |
| `TEST <name>` | Starts a test block (column 0). Everything indented belongs to it. |
| `: <script>`, `; <script>`, `$ …`, `& …` | **Arrange.** Executed directly by the interpreter before/between inputs. Use `goto`, `player_take`, `set`, … to reach the exact situation under test. Arrange output is discarded. |
| `% …` | Arrange loop. The `%` line plus its indented block is fed to the interpreter as one chunk. |
| `INPUT <text>` | Feed one player turn through the normal input pipeline (callbacks, room reload, command matching). If the turn blocks on a choice prompt (`>` menu), the next `INPUT` line provides the answer — by number, full label, or option text — exactly like the next stdin line in the CLI. Invalid answers re-prompt and consume the following `INPUT`. Only `OUTPUT`/`EXPECT` lines may sit between the triggering and answering `INPUT`. |
| `OUTPUT <text>` | Assert that the output since the previous `INPUT` contains `<text>`. Before the first `INPUT`, it checks the init/intro output (start-room text printed during engine initialization). Multiple `OUTPUT` lines check in order with a moving cursor. Bare `OUTPUT` (no text) collects the following deeper-indented lines as expected output, one check per line. |
| `EXPECT <condition>` | Assert a stack condition, evaluated exactly like a `?` line (right-to-left). On failure, the report shows the condition and the values of any `$variables` it mentions. |
| `? <condition>` / `~ <condition>` / `~` | Conditional gating at test level. Wrap any of the lines above — arrange, `INPUT`, `OUTPUT`, `EXPECT` — in `?`/`~` blocks at matching indentation; inactive branches are skipped. A new `?` starts a new chain. |

Keywords are case-insensitive; uppercase is the documented style.
Blank lines and `'` comments are ignored. Unlike `.if`, plain text is
**not** allowed at test level — only special lines are (game text appears
only as `OUTPUT` payload or inside `%` arrange blocks, where it is
consumed by its handler). Any other plain line fails the test; use `'`
for annotation.

## Failure reports

```text
FAIL test/jobs.iftest:5 ada_bread_job: TEST ada_bread_job (line 11): EXPECT failed: = 12 $$gold
  state: $$gold=7
1 passed, 1 failed
```

Line numbers always refer to the `.iftest` file. A test stops at its
first failure; remaining tests still run.

## Design decisions

The format and runner make the following deliberate choices:

- **Location:** tests live in a `test` folder next to `data/` (and `save/`),
  discovered recursively by extension (`.iftest`). The folder can be overridden
  with `--test-dir` or a positional file/folder argument. `data/` stays pure
  game content — test files are never compiled into the story.
- **Runner scope:** `--test` runs the Go engine (unified `if` binary).
  Multi-backend verification (Z-machine, Glulx, C, JS) remains the job of the
  engine repository's conformance suite (`testdata/conformance/`), which
  shares the same input/output idea.
- **Isolation:** every `TEST` runs on a fresh engine instance with an
  in-memory save storage. Player saves on disk are never touched, and tests
  cannot leak state into each other.
- **Arrange reuses the game language:** setup lines are ordinary `:`, `;`,
  `$`, and `&` script lines (plus `%` loop blocks fed to the interpreter
  whole) instead of invented `at`/`give`/`set` directives. Arrange output is
  discarded, so expectations always start clean.
- **Only words, no symbol shorthands:** `INPUT`/`OUTPUT` are the only forms.
  (`>`/`<` were briefly supported as shorthands and removed: `>` already means
  choice prompt in the game language, and one spelling per directive keeps
  test files unambiguous. Old shorthand lines now fail with a clear error
  instead of being silently ignored.) Keywords are case-insensitive;
  uppercase is the documented style because it visually separates test
  directives from game commands.
- **`OUTPUT` is ordered containment, not exact matching:** since the previous
  `INPUT`, the text must appear, in order, with a moving cursor. Exact
  transcripts break on prompts/room re-descriptions; containment checks the
  fact the author cares about. The block form checks each indented line in
  order the same way.
- **`EXPECT` reuses `?` condition syntax** (right-to-left stack expression
  evaluated on a fresh stack, must push a boolean) instead of inventing an
  assertion language. Failures report the condition text plus the current
  values of `$variables` it mentions.
- **Conditionals gate directives:** `?`/`~` at any level conditionally skip
  arrange, `INPUT`, `OUTPUT`, and `EXPECT` lines. A new `?` starts a new
  chain (matching the interpreter's chain semantics); `~` continues the
  current chain.
- **Failure model:** the first failure stops its test (with file and line),
  remaining tests still run. Parse problems (content outside a `TEST` block,
  `~` without `?`, unknown ALL-CAPS directives, plain text lines) are
  failures, not warnings.
- **Relative paths:** `-game data` resolves against the current project
  first (falling back to executable-relative), so `if --test -game data`
  from the project root always picks that project's data.
- **Exit codes:** `0` = all passed, `1` = any failure (including "no
  `.iftest` files found").

## Notes & limitations

- `OUTPUT` is a *contains* check, not exact transcript matching — prompts
  and room re-descriptions in the output don't make tests brittle.
  (The engine's own conformance suite in the repository, `testdata/conformance/`,
  uses the same inputs/outputs idea to verify compiled targets —
  Z-machine, Glulx, C, and JS — against the Go interpreter.)
- `EXPECT` conditions use the normal stack words (`player_has`, `=`, `>=`,
  `str_contains`, …) evaluated right-to-left on a fresh stack, like `?` lines,
  including own-stack `( ... )` expression blocks.
- Choice prompts (`>`) are answered by the next `INPUT` line, mirroring
  stdin in the CLI (including invalid-answer retries and nested menus).
  Between the `INPUT` that opens a menu and the answering `INPUT`, only
  `OUTPUT`/`EXPECT` lines may intervene — a `?`/`~` block, arrange line,
  or end of test in between aborts the menu (EOF), as an unanswered
  prompt does in the CLI at end of input.
- `--test` runs on the Go engine (the unified `if` binary). Use
  `--check` for static validation of the story itself.
