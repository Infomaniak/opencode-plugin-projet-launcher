import { Plugin } from "@opencode/plugin/gui"
import { definition } from "./gui/definition"
import { main } from "./gui/main"
import { setup } from "./gui/window"

/**
 * ./gui-experimental entry: evaluated in both processes. Windows run `setup`,
 * the desktop app's main process runs `main`.
 */
export default Plugin.define({ ...definition, setup, main })
