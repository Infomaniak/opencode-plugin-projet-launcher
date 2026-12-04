import type { Plugin } from "@opencode/plugin/gui"
import { existsSync, statSync } from "node:fs"
import { homedir } from "node:os"
import { isAppInstalled, resolveApps } from "../apps.ts"
import { checkInstalled, launchDirectory, listAppNames } from "../launch.ts"
import type { LauncherOptions } from "../options.ts"
import { LauncherIpc } from "./contract.ts"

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
      // The Ipc contract is "open a directory": refuse anything else.
      let directoryOk = false
      try {
        directoryOk = statSync(directory).isDirectory()
      } catch {
        // fall through to the error below
      }
      if (!directoryOk) return { ok: false, message: `Not a directory: ${directory}` }
      const missing = checkInstalled(app, homedir())
      if (missing) return missing
      return launchDirectory(app, directory)
    },
  })
}
