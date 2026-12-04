# Plan: opencode-projet-launcher

OpenCode plugin (server + GUI + TUI) that adds quick actions to open the current
session directory (project or worktree) in VS Code, Xcode, Android Studio,
Finder and iTerm2. Public repo, MIT, installable by colleagues via GitHub.

## Steps

1. ⬜ Init repo (git, MIT, .gitignore) + scaffold package (package.json, tsconfig, vite.config, shared apps/options/launch modules)
2. ⬜ GUI part: definition (os, icons, stores, i18n), Ipc contract, main (spawn), window (header menu, project menu, titlebar pill, commands)
3. ⬜ TUI part: keymap layer (leader+o picker + per-app palette/slash commands, local spawn, toasts)
4. ⬜ Install deps, `vite build` + typecheck green
5. ⬜ Wire global config (`~/.config/opencode/opencode.jsonc`), service restart, verify plugin loads (logs / plugin list)
6. ⬜ Real-world test: Desktop (menu, palette, shortcuts, open apps from a worktree) + TUI
7. ⬜ Docs: README.md (EN) + README.fr.md, CHANGELOG.md
8. ⬜ Publish: create GitHub repo (public), push, tag v0.1.0 + GitHub Release
