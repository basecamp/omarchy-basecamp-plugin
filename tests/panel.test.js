const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const panel = fs.readFileSync(path.join(__dirname, "..", "Panel.qml"), "utf8")

test("account options expose unread counts as styled badges", () => {
  assert.match(panel, /label:\s*options\[i\]\.label,\s*badge:\s*count > 0 \? String\(count\) : ""/)
  assert.match(panel, /function accountUnreadCount\(accountId\)\s*{\s*return Model\.unreadCount\(service\.notifications, String\(accountId \|\| ""\)\)/)
  assert.match(panel, /PlainTextDropdown\s*{\s*id:\s*accountDropdown[\s\S]*?badgeColor:\s*root\.urgent/)
})

test("setup panel keeps the Basecamp branding header visible", () => {
  assert.match(panel, /Column\s*{\s*id:\s*fixedContent\s*Layout\.fillWidth/)
  const header = panel.slice(panel.indexOf("id: fixedContent"), panel.indexOf("PanelSeparator", panel.indexOf("id: fixedContent")))
  assert.match(header, /BasecampIcon\s*{/)
  assert.match(header, /text:\s*"Basecamp"/)
})

test("missing CLI state hides the header action", () => {
  assert.match(panel, /id:\s*refreshButton\s*visible:\s*!root\.missingCli/)
})

test("empty setup details stay out of the content area", () => {
  assert.match(panel, /visible:\s*root\.setupPlan\.title\s*!==\s*""/)
  assert.match(panel, /visible:\s*root\.setupPlan\.command\s*!==\s*""/)
})

test("initial refresh shows Loading… before the first completed fetch", () => {
  assert.match(panel, /if \(service\.refreshing && service\.lastUpdated instanceof Date && service\.lastUpdated\.getTime\(\) <= 0\) return "Loading…"/)
})

test("refresh button animates rotation while refreshing", () => {
  assert.match(panel, /RotationAnimation\s+on\s+rotation\s*\{[\s\S]*?running:\s*service\.refreshing/)
})

test("hovering the bar icon refreshes while left click only toggles", () => {
  const start = panel.indexOf("BarIconButton {")
  const end = panel.indexOf("\n  KeyboardPanel", start)
  const button = panel.slice(start, end)

  assert.match(button, /HoverHandler\s*\{\s*onHoveredChanged: if \(hovered\) service\.refresh\(\)\s*\}/)
  assert.match(button, /onPressed: function\(buttonCode\)\s*\{\s*if \(buttonCode === Qt\.LeftButton\) root\.toggle\(\)\s*\}/)
})

test("empty state message remains visible during refresh", () => {
  assert.match(panel, /visible:\s*!root\.needsSetup && root\.filteredNotifications\.length === 0 && service\.lastError === ""/)
})

test("bar icon uses the bar's effective foreground when there are no unread notifications", () => {
  const start = panel.indexOf("BarIconButton {")
  const end = panel.indexOf("\n  KeyboardPanel", start)
  const button = panel.slice(start, end)

  assert.match(button, /BasecampIcon\s*\{[\s\S]*?color:\s*service\.unreadCount > 0 \? root\.urgent : button\.foreground/)
  assert.match(panel, /id:\s*heroIcon[\s\S]*?color:\s*root\.foreground/)
})

test("monochrome SVG icons tint via an alpha-masked Rectangle", () => {
  for (const filename of ["BasecampIcon.qml", "RefreshIcon.qml"]) {
    const icon = fs.readFileSync(path.join(__dirname, "..", filename), "utf8")
    assert.doesNotMatch(icon, /\bcolorization\b/, `${filename} should not use MultiEffect colorization`)
    assert.match(icon, /Rectangle\s*\{[\s\S]*?anchors\.fill:\s*sourceImage[\s\S]*?color:\s*root\.color[\s\S]*?layer\.enabled:\s*true[\s\S]*?layer\.effect:\s*MultiEffect\s*\{[\s\S]*?maskEnabled:\s*true[\s\S]*?maskSource:\s*sourceImage[\s\S]*?maskThresholdMin:\s*0\.5[\s\S]*?maskSpreadAtMin:\s*1\.0/)
  }
})
