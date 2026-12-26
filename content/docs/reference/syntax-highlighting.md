---
title: Syntax Highlighting
weight: 188
keywords:
  - syntax highlighting
  - highlighting
  - colors
  - editor support
  - vscode
  - visual studio code
  - zed
  - if-vscode
  - if-zed
  - textmate
  - tree-sitter
  - iftest
  - outline
  - brackets
  - indentation
---

# Syntax Highlighting (VS Code & Zed)

Writing a room should feel like writing a scene, not deciphering a wall of punctuation. Syntax highlighting gives every part of an `.if` file a clear visual role: story prose stays calm and readable, `#room` references stand out, `@objects` and `! commands` are easy to spot, and the `:` script lines read like code instead of scenery. The official **VS Code (`if-vscode`)** and **Zed (`if-zed`)** packages provide those colors out of the box for both `.if` games and `.iftest` story tests.

## What Gets Highlighted

Both packages understand the shape of an `.if` file, not just isolated symbols. A line of story text can mention `and` in a sentence without being mistaken for a Forth word, while the same word is highlighted inside a `:` or `?` script line. The leading sigil is colored together with what it introduces—`#hallway` is one highlighted room reference, `@key` is one object reference, and `! open` reads as one command.

| Part of a `.if` file | Examples | What the editor shows |
| :--- | :--- | :--- |
| **Comments** | `' Opening scene` | Comment color |
| **Story prose** | `You stand in a quiet hall.` | Plain text (only interpolated variables and tags are colored) |
| **Preformatted lines** | `\| [Library] -- [Hall]` | Marker plus interpolated variables |
| **Room references** | `#hallway`, `#_hidden`, `#room@obj` | Distinct room/reference color |
| **Object definitions & references** | `@ key, small brass < takeable`, `@key`, `@@sword` | Object names and `< parent` inheritance highlighted |
| **Commands** | `! hang <object$item>, up`, `@obj!take` | Command names, placeholders, commas, and optional words |
| **Custom words** | `^ heal &amount ...`, `~@wirt^on_ask`, `^^global_word` | Definitions, word references, and explicit calls |
| **Variables** | `$ gold 100`, `$gold`, `$$score`, `&tries`, `$_room` | Persistent, global, temporary, loop, and system variables |
| **Compound references** | `#kitchen$temperature`, `@drawer$status`, `#room@obj$var` | Room, object, and variable parts together |
| **Scripts & control flow** | `: goto #hallway`, `? player_has @key`, `~ = $status 2`, `%fruit "apple"` | Sigils, built-in words, custom words, strings, numbers, booleans, operators, and parentheses |
| **Placeholders** | `<number$amount:1..100>`, `<text$msg>`, `_` | Type, variable name, numeric range, and placeholder bounds |
| **Presentation tags** | `<# bold #>`, `<# /bold #>`, `<# image $portrait_path 100 150 #>` | Tag commands, variables, numbers, and hex colors |
| **Story test directives** | `TEST`, `INPUT`, `OUTPUT`, `EXPECT` | Recognized in `.iftest` files alongside normal `.if` syntax |

*(Plain prose is deliberately left alone: words like `and`, numbers, and `@key` only take on script colors where the engine actually treats them as code.)*

## VS Code Extension

The VS Code package uses a **TextMate grammar** (`syntaxes/if.tmLanguage.json`) for `.if` files and a companion `.iftest` grammar that adds `TEST`, `INPUT`, `OUTPUT`, and `EXPECT` on top of the regular language. It also adds language configuration for auto-indenting blocks and auto-closing quotes, brackets, and placeholders.

Syntax highlighting is built into the extension and works immediately—no language server is required. For live diagnostics, hover documentation, go-to-definition, and autocomplete, see [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}).

### Installing in VS Code

Download `interactive-fiction-syntax.vsix` from the [if-vscode latest release](https://github.com/davidseegert/if-vscode/releases/latest), then install it from VS Code with **Extensions: Install from VSIX...**, or from a terminal:

```bash
code --install-extension interactive-fiction-syntax.vsix
```

To build and install from source (requires Node/npm; no Go toolchain is needed for highlighting):

```bash
cd if-vscode
./update.sh
```

Open any `.if` or `.iftest` file and the highlighting, bracket matching, and indentation rules activate automatically.

## Zed Extension

The Zed package uses a **Tree-sitter grammar** (`tree-sitter-if`) with highlight, bracket, indent, and outline queries. Tree-sitter understands line-oriented constructs structurally, so it handles the language's indentation-shaped blocks cleanly and recognizes non-ASCII identifiers such as German umlauts alongside English names.

In addition to colors, the Zed extension provides:

* **Document outline (`Cmd-Shift-O` / `Ctrl-Shift-O`)**: Lists `@` objects, `!` commands, `^` custom words, `$`/`&` variable declarations, and `TEST` definitions.
* **Bracket matching**: Matches quotes, parentheses, and `<# ... #>` presentation tags.
* **Indentation rules**: Indents object bodies, commands, conditionals, loops, choices, and test blocks as you type.
* **Story test support**: Recognizes `TEST`, `INPUT`, `OUTPUT`, and `EXPECT` in `.iftest` files.

### Installing in Zed

Clone the [if-zed repository](https://github.com/davidseegert/if-zed) somewhere on your machine, then in Zed:

1. Open the Command Palette (`Cmd-Shift-P` or `Ctrl-Shift-P`).
2. Run **`zed: install dev extension`**.
3. Select the `if-zed` directory.
4. Open any `.if` or `.iftest` file.

### Updating the Zed Grammar

If you are contributing to the Tree-sitter grammar itself, regenerate the parser (ABI 14) and run the grammar tests after editing `tree-sitter-if/grammar.js`:

```bash
cd if-zed/tree-sitter-if
npx tree-sitter-cli generate --abi=14
npx tree-sitter-cli test
```

Update the `rev` in `extension.toml` when the generated parser changes.

## How the Packages Fit Together

| | **VS Code (`if-vscode`)** | **Zed (`if-zed`)** |
| :--- | :--- | :--- |
| **Highlighting engine** | TextMate grammar | Tree-sitter grammar |
| **`.if` files** | Yes | Yes |
| **`.iftest` story tests** | Yes (`TEST`, `INPUT`, `OUTPUT`, `EXPECT`) | Yes (`TEST`, `INPUT`, `OUTPUT`, `EXPECT`) |
| **Document outline** | Objects, commands, variables, choices | Objects, commands, custom words, variables, tests |
| **Brackets & indentation** | Quotes, brackets, block auto-indent | Quotes, brackets, `<# ... #>` tags, block indentation |
| **Language server features** | `if-lsp` / `if-lang --lsp` (separate install) | `if-lsp` / `if-lang --lsp` (separate install) |

Both packages are part of the if-lang ecosystem and track the same language syntax. When a new prefix, placeholder, or authoring construct is added to `.if`, both grammars are updated together and the website's code blocks and playground editor use matching highlighting rules.

## Tips

* **Highlighting looks plain?** Make sure the file ends in `.if` or `.iftest` and that your editor is using a theme with distinct token colors (most built-in light and dark themes do).
* **Colors differ between editors?** Each editor maps the semantic scopes onto its own theme colors—so the hue can change with your theme while the meaning stays the same.
* **Want live error checking?** Syntax highlighting only colors the text; for stack-underflow warnings, missing-room diagnostics, quick fixes, and autocomplete in VS Code or Zed, install `if-lsp` or `if-lang` as described in [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}).
* **Building from source?** The VS Code grammar lives in `if-vscode/syntaxes/`, the website mirror in `if-website/static/grammars/`, and the Zed grammar in `if-zed/tree-sitter-if/`.

## See Also

* **[Installation]({{< ref "docs/reference/installation.md" >}})**: Set up the `if` engine and editor tooling.
* **[Basic Syntax]({{< ref "docs/reference/basic-syntax.md" >}})**: Learn what each prefix and symbol means.
* **[VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}})**: Add diagnostics, hover docs, go-to-definition, and autocomplete.
* **[Testing Stories (`.iftest`)]({{< ref "docs/reference/tests.md" >}})**: Write automated story tests with the directives highlighted by both extensions.
