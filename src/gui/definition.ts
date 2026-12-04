import { Schema } from "effect"
import { Plugin, Store } from "@opencode/plugin/gui"
import launcher from "./icons/launcher.svg?raw"
import vscode from "./icons/vscode.svg?raw"
import xcode from "./icons/xcode.svg?raw"
import androidStudio from "./icons/android-studio.svg?raw"
import iterm2 from "./icons/iterm2.svg?raw"
import warp from "./icons/warp.svg?raw"
import finder from "./icons/finder.svg?raw"

/**
 * GUI declarations (no setups here): macOS only, one global store for the
 * last opened app, the plugin and app icons, and the English/French copy.
 */
export const definition = Plugin.define({
  os: ["macos"],
  stores: {
    last: Store.global(Schema.Struct({ appId: Schema.String }), { appId: "vscode" }),
  },
  icons: {
    launcher,
    vscode,
    xcode,
    "android-studio": androidStudio,
    iterm2,
    warp,
    finder,
  },
  i18n: {
    en: {
      "plugin.title": "Project Launcher",
      "menu.openIn": "Open in…",
      "command.group": "Project Launcher",
      "command.openIn": "Open directory in…",
      "command.openApp": "Open directory in {{name}}",
      "picker.title": "Open in…",
      "toast.opening": "Opening in {{name}}…",
      "toast.opened": "Opened in {{name}}",
      "toast.failed": "Failed to open {{name}}",
      "toast.noDirectory": "The current session has no directory",
      "titlebar.title": "Open the current directory again ({{name}})",
    },
    fr: {
      "plugin.title": "Project Launcher",
      "menu.openIn": "Ouvrir dans…",
      "command.group": "Project Launcher",
      "command.openIn": "Ouvrir le dossier dans…",
      "command.openApp": "Ouvrir le dossier dans {{name}}",
      "picker.title": "Ouvrir dans…",
      "toast.opening": "Ouverture dans {{name}}…",
      "toast.opened": "Ouvert dans {{name}}",
      "toast.failed": "Impossible d'ouvrir {{name}}",
      "toast.noDirectory": "La session courante n'a pas de dossier",
      "titlebar.title": "Réouvrir le dossier courant ({{name}})",
    },
  },
})
