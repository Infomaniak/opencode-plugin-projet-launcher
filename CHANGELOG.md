# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.7] - 2026-12-04

### Fixed

- A custom app whose `command` is empty or whitespace-only now fails with a
  clear message. Previously the launch promise never settled: the TUI showed
  nothing at all and the Desktop left a stuck loading toast.
- Unknown ids in the `apps` option are trimmed and reported with a console
  warning instead of being dropped silently (a typo made an app vanish from
  every menu).

### Added

- Unit tests for shell quoting, custom command lines, installed-app
  detection, app resolution and the empty-command guard (`npm test`, run on
  Node's native TypeScript runner — no new dependencies).
- A GitHub Actions check that fails when the committed `dist/` bundle does
  not match `src/` (a stale bundle shipped twice before).
- The README documents that a custom command still running after 10 seconds
  counts as opened.

### Changed

- Warp is now listed in the package description.

## [0.1.6] - 2026-12-04

### Fixed

- `open` invocations now pass `--` before the directory, so a directory whose
  name starts with `-` (e.g. a worktree named `-R`) can no longer be parsed as
  a flag.
- Desktop: a failing IPC launch now shows an error toast instead of leaving a
  stuck loading toast and an unhandled promise rejection.
- Custom apps with an empty `command` now fail with a clear message instead of
  making the shell try to execute the directory path.
- The main process validates that the IPC target is an existing directory
  before launching.
- A child killed by a signal now reports "was terminated" instead of
  "exited with code null".

### Changed

- Dependency on `@opencode/plugin` pinned to `^2.4.4` instead of `latest`.

## [0.1.5] - 2026-12-04

### Fixed

- The GUI bundle committed with v0.1.3 was stale: it predated the Xcode
  versioned-bundle detection fix, so Desktop users installing from the
  v0.1.3/v0.1.4 tags still saw Xcode grayed out when `/Applications/Xcode.app`
  was a dangling symlink. TUI users were unaffected (their detection loads
  from `src/`). The rebuilt bundle ships with this release.

## [0.1.4] - 2026-12-04

### Fixed

- `opencode plugin add github:Infomaniak/opencode-plugin-projet-launcher#main`
  failed with `git dep preparation failed`: some OpenCode builds run npm's
  git-dependency preparation for git-hosted packages that declare a `build`
  script, and that step re-executes the compiled `opencode` binary with npm
  flags ([anomalyco/opencode#49704](https://github.com/anomalyco/opencode/issues/49704)).
  The build script is now named `build:dist` so no preparation is triggered;
  `dist/` is committed, so installers never build anything.

## [0.1.3] - 2026-12-04

### Fixed

- Xcode no longer stays grayed out when the plain `/Applications/Xcode.app`
  symlink dangles (e.g. after an Xcodes.app version update): version-suffixed
  copies such as `Xcode-27.2.0.app` or `Xcode-beta.app` are now detected.

## [0.1.2] - 2026-12-04

### Added

- [Warp](https://www.warp.dev) as a built-in app (brand icon, detection via
  `/Applications/Warp.app`, `/open-in-warp` slash command).

## [0.1.1] - 2026-12-04

### Added

- Brand icons for the built-in apps (VS Code, Xcode, Android Studio, iTerm2
  traces from simple-icons; Finder drawn by hand) shown in the session-header
  menu, the project-menu submenu, the picker dialog and the titlebar pill.
  Custom apps show no icon. The terminal UI is unchanged (no images there).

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

[0.1.7]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.7
[0.1.6]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.6
[0.1.5]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.5
[0.1.4]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.4
[0.1.3]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.3
[0.1.2]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.2
[0.1.1]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.1
[0.1.0]: https://github.com/Infomaniak/opencode-plugin-projet-launcher/releases/tag/v0.1.0
