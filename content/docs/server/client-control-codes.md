---
title: "Client Control Codes"
weight: 3
---

# Client Control Codes

The game engine uses special strings to control the behavior of the web client interface. These strings are sent in the output stream but should not be displayed to the player. Instead, the client software should interpret them to change its state.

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

*More control codes may be added in future versions of the server protocol.*
