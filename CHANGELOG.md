# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-04

### Added

- Desktop app (macOS):
  - "Open in…" menu button in every session header (VS Code, Xcode,
    Android Studio, Finder, iTerm2; uninstalled apps are grayed out).
  - "Open in…" submenu in the project/location menu.
  - Command palette entries per app plus a `⌘⇧O` picker; shortcuts editable in
    Settings > Shortcuts.
  - Titlebar pill that relaunches the last used app.
- TUI:
  - `leader+o` picker and per-app palette/slash commands
    (`/open-in`, `/open-in-vscode`, …).
- Options: `apps` (subset + order), `customApps` (arbitrary shell commands),
  `defaultApp`.
- English and French copy; worktree-aware (uses the current session's
  directory).

[0.1.0]: https://github.com/baillyjamy/opencode-projet-launcher/releases/tag/v0.1.0
