---
title: "Client Control Codes"
weight: 22
description: "Control your web interface, canvas graphics, music, and sound effects using script signals."
---

# Client Control Codes

The Interactive Fiction engine uses special strings to control the behavior of the web client interface dynamically. These strings are transmitted inside the normal text output stream, but are enclosed in `[[` and `]]` to be easily identified and filtered out by your client code.

---

## 1. Rules and Syntax
*   **Hidden Output**: Any text wrapped in `[[ ... ]]` is hidden automatically from standard CLI outputs, preserving pure text logs.
*   **Format**: Control codes **must** be printed on their own line. Do not mix them with other story text on the same line.
*   **Client Interpretation**: The engine simply passes these strings directly into the output queue. It is entirely up to your client-side JavaScript to parse them and perform the corresponding action.

---

## 2. Core Protocol Signals

### System Controls
*   `[[PASSWORD_MODE]]`
    - **Trigger**: Fired when the engine prompts for secure password entry (e.g. `ReadPassword` is called).
    - **Purpose**: Signals the client to change the input field's type attribute from `text` to `password` to conceal input characters.
*   `[[CHOICE_START]]`
    - **Purpose**: Signals the start of a multiple-choice option list block.
*   `[[CHOICE_END]]`
    - **Purpose**: Signals the end of the choice option list, instructing web clients to parse option lines and render interactive UI buttons.
*   `[[CHOICE_CLEAR]]`
    - **Purpose**: Instructs web clients to remove active choice buttons after an option selection has been submitted.

### Graphical Canvas Layouts
*   `[[SHOW_CANVAS]]`
    - **Purpose**: Reveals the graphical split-screen panel in the client. Uses the default resolution of **1024x1024** pixels.
*   `[[SHOW_CANVAS <width> <height>]]`
    - **Purpose**: Reveals the canvas with a custom resolution.
    - **Example**: `[[SHOW_CANVAS 800 600]]`
*   `[[HIDE_CANVAS]]`
    - **Purpose**: Hides the graphics panel, returning the player to a full-width text terminal view.
*   `[[CLEAR_CANVAS]]`
    - **Purpose**: Wipes all content from the canvas (sets it back to transparent).
*   `[[CLEAR_CANVAS <color>]]`
    - **Purpose**: Clears the canvas and fills it completely with a background color.
    - **Example**: `[[CLEAR_CANVAS #111111]]` or `[[CLEAR_CANVAS black]]`

### Image Drawing
*   `[[IMAGE <path> <x> <y>]]`
    - **Purpose**: Draws an image onto the canvas at coordinates `(x, y)`.
    - **Parameters**:
        - `path`: The path to the image file relative to your game's custom `server/` asset directory.
        - `x` (optional): The horizontal offset (default: 0).
        - `y` (optional): The vertical offset (default: 0).
    - **Example**: `[[IMAGE room1.png 0 0]]`

### Media Soundboards
*   `[[PLAY_MUSIC <path>]]`
    - **Purpose**: Plays the specified audio file in a loop. Replaces any music currently playing.
    - **Example**: `[[PLAY_MUSIC ambience.mp3]]`
*   `[[STOP_MUSIC]]`
    - **Purpose**: Stops background music currently looping.
*   `[[PLAY_SOUND <path>]]`
    - **Purpose**: Plays a sound effect once (non-looping).
    - **Example**: `[[PLAY_SOUND chime.wav]]`

---

## 3. Usage inside Scripts
You can trigger these control codes in your `.if` room scripts by using standard print instructions:

```text
#cave_entrance
You enter a dark cavern.
[[PLAY_MUSIC music/creepy.mp3]]
[[SHOW_CANVAS 1024 768]]
[[CLEAR_CANVAS #0b0b0bff]]
[[IMAGE backgrounds/cave.png 0 0]]
```

Or make them dynamic using variables:
```text
! show_portrait <string$name>
    [[ IMAGE portraits/$name.png 100 150 ]]
```
