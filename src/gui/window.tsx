import { For, createSignal } from "solid-js"
import { Command, Slot, TitlebarItem, type IconName, type Plugin } from "@opencode/plugin/gui"
import { resolveApp, resolveApps, type LauncherApp } from "../apps.ts"
import type { LauncherOptions } from "../options.ts"
import { LauncherIpc } from "./contract.ts"
import type { definition } from "./definition.ts"

/**
 * Window setup: contributes the session-header menu button, the project-menu
 * submenu, the titlebar pill (last used app) and the command palette entries.
 */
export const setup: Plugin.Setup<typeof definition> = (ctx) => {
  const options = (ctx.options ?? {}) as LauncherOptions
  const apps = resolveApps(options)
  const launch = ctx.main(LauncherIpc)

  const [installedIds, setInstalledIds] = createSignal<readonly string[] | undefined>(undefined)
  void launch
    .installed()
    .then((result) => setInstalledIds(result.ids))
    .catch(() => setInstalledIds(undefined))

  const isInstalled = (app: LauncherApp): boolean => {
    const ids = installedIds()
    // Unknown yet (Ipc not answered): assume installed rather than graying everything.
    return ids === undefined || ids.includes(app.id)
  }

  /** Icon for an app: a declared brand icon for built-ins, none for custom apps. */
  const iconOf = (app: LauncherApp): IconName | undefined => {
    if (!app.icon) return undefined
    const icons: Record<string, IconName> = ctx.icons
    return icons[app.icon]
  }

  const openIn = async (directory: string, app: LauncherApp): Promise<void> => {
    const opening = ctx.toast.show({ variant: "loading", title: ctx.t("toast.opening", { name: app.name }) })
    try {
      const result = await launch.launch({ appId: app.id, directory })
      if (result.ok) {
        ctx.stores.last.set({ appId: app.id })
        ctx.toast.show({ variant: "success", title: ctx.t("toast.opened", { name: app.name }) })
      } else {
        ctx.toast.show({
          variant: "error",
          title: ctx.t("toast.failed", { name: app.name }),
          description: result.message,
        })
      }
    } catch (error) {
      // Ipc failure (main crash, broken channel): surface it instead of
      // leaving the loading toast and an unhandled rejection behind.
      ctx.toast.show({
        variant: "error",
        title: ctx.t("toast.failed", { name: app.name }),
        description: String(error),
      })
    } finally {
      opening.dismiss()
    }
  }

  const openApp = (app: LauncherApp) => {
    const directory = ctx.sessions.current()?.directory
    if (!directory) {
      ctx.toast.show({ variant: "error", title: ctx.t("toast.noDirectory") })
      return
    }
    void openIn(directory, app)
  }

  // Session header: one-click menu button listing every configured app.
  ctx.add(Slot, {
    at: "session.header",
    order: 10,
    render: (input) => (
      <ctx.ui.Menu
        label={ctx.t("menu.openIn")}
        trigger="icon"
        icon={ctx.icons.launcher}
        placement="bottom-start"
        items={apps.map((app) => ({
          label: app.name,
          icon: iconOf(app),
          disabled: !isInstalled(app),
          onSelect: () => void openIn(input.session.directory, app),
        }))}
      />
    ),
  })

  // Project menu: "Open in…" submenu beside the built-in rows.
  ctx.add(Slot, {
    at: "session.location.menu",
    order: 10,
    render: (input) => (
      <ctx.ui.MenuSub label={ctx.t("menu.openIn")} icon={ctx.icons.launcher}>
        <For each={apps}>
          {(app) => (
            <ctx.ui.MenuItem
              label={app.name}
              icon={iconOf(app)}
              disabled={!isInstalled(app)}
              onSelect={() => void openIn(input.session.directory, app)}
            />
          )}
        </For>
      </ctx.ui.MenuSub>
    ),
  })

  // Titlebar pill: relaunches the last used app (or the configured default).
  ctx.add(TitlebarItem, (): TitlebarItem => {
    const app = resolveApp(apps, ctx.stores.last.value.appId, options.defaultApp)
    return {
      id: "launch-last",
      label: app?.name ?? ctx.t("menu.openIn"),
      title: app ? ctx.t("titlebar.title", { name: app.name }) : ctx.t("menu.openIn"),
      icon: (app && iconOf(app)) || ctx.icons.launcher,
      run: () => {
        if (app) openApp(app)
      },
    }
  })

  const openPicker = () => {
    ctx.dialogs.open((dialog) => (
      <ctx.ui.Dialog title={ctx.t("picker.title")}>
        <div style={{ display: "flex", "flex-direction": "column", gap: "4px" }}>
          <For each={apps}>
            {(app) => (
              <ctx.ui.Button
                variant="ghost"
                icon={iconOf(app)}
                disabled={!isInstalled(app)}
                onClick={() => {
                  dialog.close()
                  openApp(app)
                }}
              >
                {app.name}
              </ctx.ui.Button>
            )}
          </For>
        </div>
      </ctx.ui.Dialog>
    ))
  }

  // Command palette: a picker plus one command per app (shortcuts editable in
  // Settings > Shortcuts).
  ctx.add(Command, (): Command => ({
    id: "open.pick",
    title: ctx.t("command.openIn"),
    group: ctx.t("command.group"),
    section: "session",
    bind: "mod+shift+o",
    keywords: "open editor ide vscode xcode android studio finder iterm warp launcher worktree",
    enabled: !!ctx.sessions.current(),
    run: () => openPicker(),
  }))

  for (const app of apps) {
    ctx.add(Command, (): Command => ({
      id: `open.${app.id}`,
      title: ctx.t("command.openApp", { name: app.name }),
      group: ctx.t("command.group"),
      section: "session",
      keywords: "open editor ide launcher worktree",
      enabled: !!ctx.sessions.current(),
      run: () => openApp(app),
    }))
  }
}
