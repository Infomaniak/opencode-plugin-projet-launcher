import { Plugin } from "@opencode/plugin/tui"
import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { isAppInstalled, resolveApp, resolveApps, type LauncherApp } from "./apps.ts"
import { checkInstalled, launchDirectory } from "./launch.ts"
import type { LauncherOptions } from "./options.ts"

const NO_DIRECTORY = "No directory for this session"

/**
 * TUI part: palette/slash commands and a `leader+o` picker that open the
 * current directory in a native app. Runs locally, so it also works when the
 * TUI is connected to a remote server.
 */
export default Plugin.define({
  id: "projet-launcher.cli",
  setup(context) {
    const options = (context.options ?? {}) as LauncherOptions
    const apps = resolveApps(options)

    const toast = (message: string, variant: "success" | "error") =>
      context.ui.toast.show({ message, variant })

    const launch = async (app: LauncherApp) => {
      const directory = context.location?.directory
      if (!directory) {
        toast(NO_DIRECTORY, "error")
        return
      }
      const missing = checkInstalled(app, homedir())
      if (missing) {
        toast(missing.message, "error")
        return
      }
      const result = await launchDirectory(app, directory)
      toast(result.ok ? `Opened in ${app.name}` : result.message, result.ok ? "success" : "error")
    }

    const pick = async () => {
      const directory = context.location?.directory
      if (!directory) {
        toast(NO_DIRECTORY, "error")
        return
      }
      const selected = await context.ui.dialog.select({
        title: "Open in…",
        current: options.defaultApp ?? apps[0]?.id ?? "",
        options: apps.map((app) => ({
          title: app.name,
          value: app.id,
          disabled: !isAppInstalled(app, existsSync, homedir()),
        })),
      })
      if (!selected) return
      const app = resolveApp(apps, selected, options.defaultApp)
      if (app) await launch(app)
    }

    context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: "projet.launcher.menu",
          title: "Open directory in…",
          group: "Project Launcher",
          bind: "leader+o",
          palette: true,
          suggested: true,
          slash: { name: "open-in", aliases: ["ouvrir-dans"] },
          run: () => void pick(),
        },
        ...apps.map((app) => ({
          id: `projet.launcher.${app.id}`,
          title: `Open directory in ${app.name}`,
          group: "Project Launcher",
          palette: true as const,
          slash: { name: `open-in-${app.id}` },
          run: () => void launch(app),
        })),
      ],
      bindings: ["projet.launcher.menu", ...apps.map((app) => `projet.launcher.${app.id}`)],
    }))
  },
})
