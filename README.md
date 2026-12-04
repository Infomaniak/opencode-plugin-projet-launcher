# opencode-projet-launcher

[English](README.md) · [Français](README.fr.md)

An [OpenCode](https://opencode.ai) plugin that adds quick actions to open the
current session directory — your project **or an OpenCode worktree** — in a
native macOS app, from the **Desktop app** or the **TUI**.

- 🖱️ **Header button** — a menu in every session header: VS Code, Xcode,
  Android Studio, Finder, iTerm2, Warp (apps that are not installed are grayed
  out). Each entry carries the app's brand icon, as do the project-menu
  submenu, the picker and the titlebar pill.
- 📁 **Project menu** — an "Open in…" submenu in the project/location menu.
- ⌨️ **Command palette** — "Open directory in …" commands with a default
  `⌘⇧O` picker, shortcuts editable in *Settings > Shortcuts*.
- 💊 **Titlebar pill** — relaunches the last app you used.
- 🖥️ **TUI** — `leader+o` opens a picker; each app also gets a palette and
  slash command (`/open-in-vscode`, …).

macOS only. Works on any directory OpenCode has a session in, including
worktrees.

![Illustration: the OpenCode session directory opened in VS Code, Xcode, Android Studio, iTerm2, Warp or Finder](docs/img/hero.svg)

## Requirements

- [OpenCode](https://opencode.ai) **2.4+** (Desktop app for the GUI part,
  terminal for the TUI part).
- macOS (any recent version). Only the apps you have installed are enabled.

## Install

From the GitHub repository (no npm account needed):

```sh
opencode plugin add github:Infomaniak/opencode-plugin-projet-launcher#main
```

`#main` follows the main branch, so the plugin updates itself. Prefer a fixed
version? Drop `#main` and update manually with `opencode plugin update
github:Infomaniak/opencode-plugin-projet-launcher`.

The Desktop app reads its plugins from your global `opencode.json(c)`, so make
sure the plugin is listed there:

```jsonc
// ~/.config/opencode/opencode.jsonc
{
  "plugins": ["github:Infomaniak/opencode-plugin-projet-launcher#main"]
}
```

Then check **Settings > Extensions > Plugins** in the Desktop app: the plugin
should be listed with its switch on. In the TUI, `/reload` (or restarting
OpenCode) loads the TUI part.

## Options

Configure the plugin in the `plugins` entry of `opencode.json(c)`:

```jsonc
{
  "plugins": [
    {
      "package": "github:Infomaniak/opencode-plugin-projet-launcher#main",
      "options": {
        "apps": ["vscode", "android-studio", "finder"],
        "customApps": [
          {
            "id": "intellij",
            "name": "IntelliJ IDEA",
            "command": "open -a \"IntelliJ IDEA\""
          }
        ],
        "defaultApp": "vscode"
      }
    }
  ]
}
```

| Option | Type | Description |
|---|---|---|
| `apps` | `string[]` | Subset and order of the built-in apps: `vscode`, `xcode`, `android-studio`, `finder`, `iterm2`, `warp`. Defaults to all of them. |
| `customApps` | `{ id, name, command }[]` | Extra apps opened through an arbitrary shell command. If the command contains `{dir}`, the placeholder is replaced by the (shell-quoted) directory; otherwise the directory is appended as the last argument. |
| `defaultApp` | `string` | App id used by the titlebar pill before you opened anything (default: `vscode`). |

Custom commands run through `/bin/zsh -c`. A launch that is still running
after 10 seconds counts as opened; later output or failure is not reported.

## Usage

### Desktop app

- **Session header** — click the launcher icon: pick an app, the current
  session's directory (project or worktree) opens in it.
- **Project menu** — open the location/project menu in the session header and
  use the "Open in…" submenu.
- **Command palette** — `⌘K` / `⌘P`, then "Open directory in …". Each app has
  its own command; the picker is bound to `⌘⇧O` by default and every shortcut
  is editable in *Settings > Shortcuts*.
- **Titlebar pill** — one click reopens the directory in the last app you used.

### TUI

- `leader+o` — pick an app from the list (uninstalled apps are marked).
- Palette commands: "Open directory in VS Code", "Open directory in Xcode", …
- Slash commands: `/open-in`, `/open-in-vscode`, `/open-in-xcode`,
  `/open-in-android-studio`, `/open-in-finder`, `/open-in-iterm2`,
  `/open-in-warp` (alias: `/ouvrir-dans`).

## Troubleshooting

- Running `opencode plugin add …` prints a help text starting with
  `opencode plugin <module>`? That is the **OpenCode V1** CLI, typically
  installed through npm (`npm i -g opencode-ai` distributes the 1.x line).
  This plugin requires **OpenCode 2.4+**: uninstall the npm package
  (`npm uninstall -g opencode-ai`), install V2 with
  `curl -fsSL https://opencode.ai/install | bash`, then check
  `opencode --version` reports 2.x before retrying.
- The GUI plugin API is still **experimental** upstream. If a new OpenCode
  release breaks the Desktop UI, check this repository for an update, and
  reload via *Settings > Extensions > Plugins > Reload*.
- The plugin is loaded by the server: `opencode api get
  "/api/plugin?directory=<project>"` should list `projet-launcher` with
  `server`, `tui` and `gui` features. Server logs live in
  `~/.local/share/opencode/log/opencode.log`.
- An app stays grayed out even though it is installed? Detection looks at
  `/Applications/<Name>.app` and `~/Applications/<Name>.app`, plus
  version-suffixed copies for Xcode (`Xcode-27.2.0.app`, `Xcode-beta.app`, as
  left by the Xcodes.app version manager). For anything else, declare it as a
  `customApp`.

## Development

```sh
npm install
npm run build:dist    # build the GUI bundle (dist/gui-experimental.cjs)
npm run build:dist -- --watch
npm run check         # typecheck
```

The build script is deliberately named `build:dist`, not `build`: some OpenCode
builds trigger npm's git-dependency preparation for git-hosted packages that
declare a `build`/`prepare`/`install` script, and that step is broken in their
compiled binaries ([anomalyco/opencode#49704](https://github.com/anomalyco/opencode/issues/49704)).
`dist/` is committed, so installers never need to build anything.

Point your global config at the checkout to develop against your own machine:

```jsonc
{ "plugins": ["/absolute/path/to/opencode-projet-launcher"] }
```

Every `vite build` reloads the GUI part in open windows; `touch
.opencode`-style config changes and `opencode service restart` reload the
server and TUI parts.

Layout:

```
src/
├── index.ts        # server part: declares the plugin id
├── options.ts      # user-facing options types
├── apps.ts         # app catalog (no Node built-ins: GUI-window safe)
├── launch.ts       # macOS spawn helpers (main process / TUI)
├── tui.ts          # TUI part: keymap layer, picker, spawn
├── gui.tsx         # ./gui-experimental entry (window setup + main)
└── gui/
    ├── definition.ts  # os, stores, icons, i18n (en/fr)
    ├── contract.ts    # typed Ipc between window and main process
    ├── main.ts        # Electron main process: spawn + installed apps
    └── window.tsx     # header menu, project menu, pill, commands
```

## Publishing a release

`dist/` is committed on purpose: installs from GitHub receive the prebuilt GUI
bundle. To cut a release:

```sh
npm version <patch|minor|major>
git push --follow-tags
gh release create v<version> --title "v<version>" --generate-notes
```

## License

[Apache-2.0](LICENSE)

App names and logos are trademarks of their respective owners; the bundled
icons are used solely to identify the apps this plugin opens.
