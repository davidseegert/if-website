---
title: "Client Control Codes"
weight: 3
---

# Client Control Codes

The game engine uses special strings to control the behavior of the web client interface. These strings are sent in the output stream but should not be displayed to the player. Instead, the client software should interpret them to change its state.

{{< alert type="note" >}}
**Client-Side Implementation**: These codes are interpreted entirely by the client (the web interface). This means you can strictly define them however you want in your client implementation. The engine simply passes them through as text.
{{< /alert >}}

{{< alert type="note" >}}
**Hidden Output**: Any text enclosed in `[[` and `]]` is automatically hidden from the CLI output and the standard web text log, making it perfect for silent control signals.
{{< /alert >}}

{{< alert type="warning" >}}
**Formatting Requirement**: Control codes must be printed on their **own line** to be parsed correctly by the client. Do not surround them with other text on the same line.
{{< /alert >}}

## List of Codes

### `[[PASSWORD_MODE]]`

*   **Trigger**: Sent when the specific `ReadPassword` method is called in the engine (e.g., for MUD login).
*   **Purpose**: Indicates that the *next* user input should be masked (e.g., switching an input field `type` from `text` to `password`).
*   **Client Behavior**:
    1.  Detect this string in the output array.
    2.  Do NOT append it to the output log.
    3.  Change the input UI to mask characters.
    4.  (Optional) Reset to normal text mode after the user submits the next command.

---


### `[[SHOW_CANVAS]]`

*   **Trigger**: Can be triggered by scripts to display the graphical canvas.
*   **Purpose**: Switches the layout to show a canvas element (typically on the left side) along with the text window. Uses the default resolution of **1024x1024**.

### `[[SHOW_CANVAS <width> <height>]]`

*   **Purpose**: Same as `SHOW_CANVAS` but sets a custom resolution.
*   **Parameters**:
    *   `width`: The width of the canvas in pixels.
    *   `height`: The height of the canvas in pixels.
*   **Example**: `[[SHOW_CANVAS 800 600]]`

### `[[HIDE_CANVAS]]`

*   **Trigger**: Triggered by scripts when the graphical view is no longer needed.
*   **Purpose**: Hides the canvas element and returns the game to a full-width text layout.

### `[[CLEAR_CANVAS]]`

*   **Trigger**: Triggered by scripts to reset the canvas content.
*   **Purpose**: Clears the entire canvas to **transparent**.

### `[[CLEAR_CANVAS <color>]]`

*   **Purpose**: Clears the entire canvas and fills it with the specified color.
*   **Parameters**:
    *   `color`: A CSS color string (e.g., `red`, `#ff0000`, `rgba(0,0,0,0.5)`).
*   **Example**: `[[CLEAR_CANVAS #0a6ed2ff]]`

### `[[IMAGE <path> <x> <y>]]`

*   **Trigger**: Triggered by scripts to draw an image onto the canvas.
*   **Purpose**: Loads an image from the server and draws it onto the canvas at the specified coordinates.
*   **Parameters**:
    *   `path`: The path to the image file relative to the `server/` directory in the game data.
    *   `x` (optional): The X coordinate (defaults to 0).
    *   `y` (optional): The Y coordinate (defaults to 0).
*   **Example**: `[[IMAGE logo.png 50 50]]`

### `[[PLAY_MUSIC <path>]]`

*   **Trigger**: Triggered by scripts to start background music.
*   **Purpose**: Plays the specified audio file in a loop. Replaces any currently playing music.
*   **Parameters**:
    *   `path`: The path to the audio file relative to the `server/` directory.
*   **Example**: `[[PLAY_MUSIC music.mp3]]`

### `[[STOP_MUSIC]]`

*   **Trigger**: Triggered by scripts to stop background music.
*   **Purpose**: Stops the music currently being played.

### `[[PLAY_SOUND <path>]]`

*   **Trigger**: Triggered by scripts to play a sound effect.
*   **Purpose**: Plays a sound file once (non-looping).
*   **Parameters**:
    *   `path`: The path to the audio file relative to the `server/` directory.
*   **Example**: `[[PLAY_SOUND sound.mp3]]`

## Usage with Variables

You can use variables within your commands to dynamically control the canvas.

```text
! size <number$x> <number$y>
    [[ SHOW_CANVAS $x $y ]]
```

