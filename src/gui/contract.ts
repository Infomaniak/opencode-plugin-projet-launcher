import { Schema } from "effect"
import { Ipc } from "@opencode/plugin/gui"

/**
 * Typed bridge between the window setup and the Electron main process, which
 * owns the ability to spawn `open`/shell commands.
 */
export const LauncherIpc = Ipc.define({
  id: "projet-launcher.apps",
  methods: {
    /** Ids of the configured apps that are actually installed on this Mac. */
    installed: { output: Schema.Struct({ ids: Schema.Array(Schema.String) }) },
    launch: {
      input: Schema.Struct({ appId: Schema.String, directory: Schema.String }),
      output: Schema.Struct({ ok: Schema.Boolean, message: Schema.String }),
    },
  },
})
