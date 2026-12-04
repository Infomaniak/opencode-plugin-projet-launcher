/**
 * macOS launch helpers shared by the GUI main process and the TUI. Uses only
 * Node built-ins available in both runtimes (Electron main, Bun).
 */
import { spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { homedir } from "node:os"
import { customCommandLine, isAppInstalled, type LauncherApp } from "./apps.ts"

export interface LaunchResult {
  readonly ok: boolean
  readonly message: string
}

const LAUNCH_TIMEOUT_MS = 10_000

/** Directory entry names, or undefined when the directory is unreadable. */
export function listAppNames(dir: string): readonly string[] | undefined {
  try {
    return readdirSync(dir)
  } catch {
    return undefined
  }
}

/** Error result when the app bundle is not installed, otherwise undefined. */
export function checkInstalled(app: LauncherApp, home = homedir()): LaunchResult | undefined {
  if (isAppInstalled(app, existsSync, home, listAppNames)) return undefined
  return { ok: false, message: `${app.name} is not installed on this Mac` }
}

/**
 * Open `directory` in the target app. `open` usually exits immediately after
 * handing the job to LaunchServices, so we wait for close (bounded by a
 * timeout) to surface "app not found" style errors.
 */
export function launchDirectory(app: LauncherApp, directory: string): Promise<LaunchResult> {
  // Guard before the Promise: a whitespace-only template would make zsh try to
  // execute the directory path, and a return inside the executor would never
  // settle the promise.
  if (app.command && !app.command.trim()) {
    return Promise.resolve({ ok: false, message: `Custom app "${app.name}" has an empty command` })
  }
  return new Promise((resolve) => {
    let command: string
    let args: string[]
    if (app.command) {
      command = "/bin/zsh"
      args = ["-c", customCommandLine(app, directory)]
    } else if (app.bundleName) {
      command = "open"
      // "--" so a directory named like a flag ("-R"…) is never parsed as one.
      args = ["-a", app.bundleName, "--", directory]
    } else {
      command = "open"
      args = ["--", directory]
    }

    let stderr = ""
    let settled = false
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] })

    const finish = (result: LaunchResult) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }

    const timer = setTimeout(() => {
      // shortcut: "still running after 10s" counts as success — right for
      // `open`, which forks and exits, but a custom command that fails later
      // reports success and its stderr is lost.
      finish({ ok: true, message: app.name })
    }, LAUNCH_TIMEOUT_MS)

    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    child.on("error", (error: NodeJS.ErrnoException) => {
      finish({ ok: false, message: error.message })
    })
    child.on("close", (code) => {
      if (code === 0) {
        finish({ ok: true, message: app.name })
        return
      }
      const detail = stderr.trim().split("\n")[0] ?? ""
      const reason =
        code === null ? `${command} was terminated` : `${command} exited with code ${code}`
      finish({
        ok: false,
        message: detail || reason,
      })
    })
  })
}
