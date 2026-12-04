/**
 * Shared app catalog and helpers. This module must stay free of Node
 * built-ins: it is also imported by the GUI window bundle, where Node is not
 * available. Only `launch.ts` (main process / TUI) touches the filesystem.
 */
import type { CustomApp, LauncherOptions } from "./options"

export interface LauncherApp {
  readonly id: string
  readonly name: string
  /** macOS app name for `open -a <bundleName>`. */
  readonly bundleName?: string
  /** Arbitrary shell command (custom apps), with an optional `{dir}` placeholder. */
  readonly command?: string
  /**
   * Name of a GUI icon declared by the plugin (see `src/gui/definition.ts`).
   * Undefined for custom apps: they have no known brand mark.
   */
  readonly icon?: string
}

export const BUILTIN_APPS: readonly LauncherApp[] = [
  { id: "vscode", name: "VS Code", bundleName: "Visual Studio Code", icon: "vscode" },
  { id: "xcode", name: "Xcode", bundleName: "Xcode", icon: "xcode" },
  {
    id: "android-studio",
    name: "Android Studio",
    bundleName: "Android Studio",
    icon: "android-studio",
  },
  { id: "iterm2", name: "iTerm2", bundleName: "iTerm", icon: "iterm2" },
  { id: "warp", name: "Warp", bundleName: "Warp", icon: "warp" },
  // Finder has no bundleName: it opens with plain `open <dir>` and is always
  // considered installed.
  { id: "finder", name: "Finder", icon: "finder" },
]

export const DEFAULT_APP_ID = "vscode"

function customToApp(custom: CustomApp): LauncherApp {
  return { id: custom.id, name: custom.name, command: custom.command }
}

/** Built-in apps (filtered/ordered by options) followed by custom apps. */
export function resolveApps(options: LauncherOptions | undefined): LauncherApp[] {
  const custom = (options?.customApps ?? []).map(customToApp)
  const requested = options?.apps
  if (!requested || requested.length === 0) return [...BUILTIN_APPS, ...custom]
  const builtins = requested
    .map((id) => BUILTIN_APPS.find((app) => app.id === id))
    .filter((app): app is LauncherApp => app !== undefined)
  return [...builtins, ...custom]
}

export function resolveApp(
  apps: readonly LauncherApp[],
  id: string | undefined,
  fallbackId: string | undefined,
): LauncherApp | undefined {
  return (
    apps.find((app) => app.id === id) ??
    apps.find((app) => app.id === fallbackId) ??
    apps.find((app) => app.id === DEFAULT_APP_ID) ??
    apps[0]
  )
}

/** Whether the app bundle exists on this machine. Custom apps are assumed installed. */
export function isAppInstalled(
  app: LauncherApp,
  exists: (path: string) => boolean,
  home: string,
): boolean {
  if (!app.bundleName) return true
  return [`/Applications/${app.bundleName}.app`, `${home}/Applications/${app.bundleName}.app`].some(exists)
}

export function shellQuote(value: string): string {
  return `'${value.replaceAll("'", `'\\''`)}'`
}

/** Shell command line for a custom app, with the directory interpolated. */
export function customCommandLine(app: LauncherApp, directory: string): string {
  const command = app.command ?? ""
  if (command.includes("{dir}")) return command.replaceAll("{dir}", shellQuote(directory))
  return `${command} ${shellQuote(directory)}`
}
