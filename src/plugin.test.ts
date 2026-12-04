import { test } from "node:test"
import assert from "node:assert/strict"
import { BUILTIN_APPS, customCommandLine, isAppInstalled, resolveApps, shellQuote } from "./apps.ts"
import { launchDirectory } from "./launch.ts"

test("shellQuote wraps the value and escapes single quotes", () => {
  assert.equal(shellQuote("/a/b"), "'/a/b'")
  // A quote in the path cannot close the quoted argument (injection vector).
  assert.equal(shellQuote("it's"), "'it'\\''s'")
})

test("customCommandLine interpolates {dir} quoted, otherwise appends it", () => {
  assert.equal(customCommandLine({ id: "x", name: "X", command: "open -a X {dir}" }, "/a b"), "open -a X '/a b'")
  assert.equal(customCommandLine({ id: "x", name: "X", command: "open -a X" }, "/a b"), "open -a X '/a b'")
  // Hostile directory stays one quoted argument.
  assert.equal(
    customCommandLine({ id: "x", name: "X", command: "echo {dir}" }, "a'b"),
    "echo 'a'\\''b'",
  )
})

test("isAppInstalled: exact bundle, versioned fallback, anchored pattern", () => {
  const vscode = BUILTIN_APPS.find((app) => app.id === "vscode")!
  const xcode = BUILTIN_APPS.find((app) => app.id === "xcode")!
  const names = (dir: string) => (dir === "/Applications" ? ["Xcode-27.2.0.app", "Xcodes.app"] : undefined)
  // Exact bundle name in /Applications.
  assert.equal(isAppInstalled(vscode, (p) => p === "/Applications/Visual Studio Code.app", "/home", names), true)
  // No exact bundle: the anchored pattern matches the versioned copy…
  assert.equal(isAppInstalled(xcode, () => false, "/home", names), true)
  // …but "Xcodes.app" is a different app and must never match.
  assert.equal(isAppInstalled(xcode, () => false, "/home", () => ["Xcodes.app"]), false)
  // No bundleName (Finder, custom apps): always considered installed.
  assert.equal(isAppInstalled({ id: "finder", name: "Finder" }, () => false, "/home"), true)
})

test("resolveApps: defaults, trimmed subset, custom apps appended", () => {
  assert.deepEqual(
    resolveApps(undefined).map((app) => app.id),
    BUILTIN_APPS.map((app) => app.id),
  )
  // Ids are trimmed; unknown ids are warned about and dropped.
  assert.deepEqual(resolveApps({ apps: [" finder ", "vscode", "nope"] }).map((app) => app.id), ["finder", "vscode"])
  const withCustom = resolveApps({
    customApps: [{ id: "idea", name: "IntelliJ IDEA", command: "open -a 'IntelliJ IDEA'" }],
  })
  assert.equal(withCustom.at(-1)?.id, "idea")
})

test("launchDirectory settles with an error for a whitespace-only command", async () => {
  const result = await launchDirectory({ id: "x", name: "X", command: "   " }, "/tmp")
  assert.equal(result.ok, false)
  assert.match(result.message, /empty command/)
})
