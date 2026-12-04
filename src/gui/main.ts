import type { Plugin } from "@opencode/plugin/gui"
import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { isAppInstalled, resolveApps } from "../apps"
import { checkInstalled, launchDirectory, listAppNames } from "../launch"
import type { LauncherOptions } from "../options"
import { LauncherIpc } from "./contract"

/**
 * Electron main process: spawns `open -a <app> <dir>` (or the custom shell
 * command) and reports which configured apps are installed.
 */
export const main: Plugin.MainSetup = (ctx) => {
  const options = (ctx.options ?? {}) as LauncherOptions
  const apps = resolveApps(options)

  ctx.provide(LauncherIpc, {
    installed() {
      return {
        ids: apps
          .filter((app) => isAppInstalled(app, existsSync, homedir(), listAppNames))
          .map((app) => app.id),
      }
    },
    async launch({ appId, directory }) {
      const app = apps.find((candidate) => candidate.id === appId)
      if (!app) return { ok: false, message: `Unknown app: ${appId}` }
      const missing = checkInstalled(app, homedir())
      if (missing) return missing
      return launchDirectory(app, directory)
    },
  })
}
