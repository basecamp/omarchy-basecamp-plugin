const test = require("node:test")
const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const path = require("node:path")

const manifest = JSON.parse(readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"))

test("manifest mounts a process-wide service so every bar shares one notification store", () => {
  assert.deepEqual(manifest.kinds, ["service", "bar-widget"])
  assert.equal(manifest.entryPoints.service, "Service.qml")
  assert.equal(manifest.entryPoints.barWidget, "Panel.qml")
})

test("manifest exposes openAction setting defaulting to app", () => {
  assert.equal(manifest.barWidget.defaults.openAction, "app")
  const entry = manifest.barWidget.schema.find((item) => item.key === "openAction")
  assert.ok(entry)
  assert.equal(entry.type, "enum")
  assert.deepEqual(entry.options, ["app", "browser"])
  assert.equal(entry.defaultValue, "app")
})
