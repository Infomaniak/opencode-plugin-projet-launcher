import { Plugin } from "@opencode/plugin"

/**
 * Server part of the plugin. It only declares the plugin id (`projet-launcher`)
 * so the TUI and GUI parts load beside it. The actual launching happens in the
 * GUI main process (Desktop) or directly in the TUI process.
 */
export default Plugin.define({
  id: "projet-launcher",
  setup() {},
})
