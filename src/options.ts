/**
 * User-facing plugin options, set in the `plugins` entry of opencode.json(c):
 *
 * ```jsonc
 * {
 *   "plugins": [
 *     {
 *       "package": "opencode-projet-launcher",
 *       "options": {
 *         "apps": ["vscode", "android-studio", "finder"],
 *         "customApps": [{ "id": "intellij", "name": "IntelliJ IDEA", "command": "open -a \"IntelliJ IDEA\"" }],
 *         "defaultApp": "vscode"
 *       }
 *     }
 *   ]
 * }
 * ```
 */
export interface CustomApp {
  /** Stable identifier used by `apps` ordering and stored "last used" state. */
  readonly id: string
  /** Display name shown in menus and commands. */
  readonly name: string
  /**
   * Shell command used to open the directory. If it contains `{dir}`, the
   * placeholder is replaced by the (shell-quoted) directory; otherwise the
   * directory is appended as the last argument.
   */
  readonly command: string
}

export interface LauncherOptions {
  /** Subset and order of the built-in app ids. Defaults to every built-in app. */
  readonly apps?: readonly string[]
  /** Extra apps opened through an arbitrary shell command. */
  readonly customApps?: readonly CustomApp[]
  /** App used by the titlebar pill before anything has been opened (`vscode` by default). */
  readonly defaultApp?: string
}
