import { Plugin } from "@opencode/plugin/gui"
import { definition } from "./gui/definition.ts"
import { main } from "./gui/main.ts"
import { setup } from "./gui/window.tsx"

/**
 * ./gui-experimental entry: evaluated in both processes. Windows run `setup`,
 * the desktop app's main process runs `main`.
 */
export default Plugin.define({ ...definition, setup, main })
