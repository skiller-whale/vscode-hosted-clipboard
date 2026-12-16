# Skiller Whale Hosted Clipboard

Makes copy and paste work in the terminal of a hosted environment's browser-based editor.

## Paste

VS Code's own terminal paste reads the clipboard in a way that makes Chrome ask for permission, once per hostname.
This extension unbinds it, so the browser pastes as it would into any text box, with no prompt.

| Learner's computer | Paste with |
| --- | --- |
| Mac | Cmd+V |
| Linux | Ctrl+Shift+V |
| Windows | Ctrl+Shift+V. Ctrl+V works too, but still prompts. |

Ctrl+V can't be fixed this way on Windows: without VS Code's binding, the terminal sends `^V` to the shell.
Right-click paste still prompts everywhere.

Native paste skips VS Code's multi-line paste warning, which only appears when the shell isn't in bracketed paste mode.

## Copy

Terminal programs like Claude Code copy with `wl-copy` when they can.
The extension puts a stand-in `wl-copy` on the `PATH` of new terminals and sets `WAYLAND_DISPLAY` so that programs use it.
The stand-in offers the text to every open editor window through sockets in `~/.hosted-clipboard/`, and the focused window copies it.

It only copies text, and there is no `wl-paste`.
Terminals opened before the extension is installed need reopening.

## Build

```bash
npx @vscode/vsce@3 package
```
