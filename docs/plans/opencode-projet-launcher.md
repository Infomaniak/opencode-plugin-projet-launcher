# Plan: opencode-projet-launcher

OpenCode plugin (server + GUI + TUI) that adds quick actions to open the current
session directory (project or worktree) in VS Code, Xcode, Android Studio,
Finder and iTerm2. Public repo, MIT, installable by colleagues via GitHub.

## Steps

1. [x] Init repo (git, MIT, .gitignore) + scaffold package (package.json, tsconfig, vite.config, shared apps/options/launch modules)
2. [x] GUI part: definition (os, icons, stores, i18n), Ipc contract, main (spawn), window (header menu, project menu, titlebar pill, commands)
3. [x] TUI part: keymap layer (leader+o picker + per-app palette/slash commands, local spawn, toasts)
4. [x] Install deps, `vite build` + typecheck green (note: requires effect@4.x to match the SDK)
5. [x] Wire global config (`~/.config/opencode/opencode.jsonc`), service restart, verified: `/api/plugin` lists `projet-launcher` active with server+tui+gui features; Desktop watches the GUI bundle without errors
6. [x] Real-world checks: VS Code + Xcode installed, Android Studio + iTerm absent (menu will gray them out); `open -g -a "Visual Studio Code" <repo>` launched fine. Visual UI check left to the user (Desktop header button, palette ⌘K, TUI leader+o).
7. [x] Docs: README.md (EN) + README.fr.md, CHANGELOG.md
8. [x] Publish: GitHub repo created (public), pushed, tag v0.1.0 + GitHub Release
