import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHotkeys, starter } from "./hotkeys.ts";

test("a hotkey is spelled with its modifiers first, whatever their order in the file", () => {
  assert.deepEqual(parseHotkeys('[bindings]\n"mod-ctrl-h" = "move left"\n"mod-pageup" = "x"'), [
    { keys: ["Ctrl", "Alt", "H"], command: "move left" },
    { keys: ["Alt", "PageUp"], command: "x" },
  ]);
});

test("a modifier the table has no name for is an error", () => {
  assert.throws(() => parseHotkeys('[bindings]\n"hyper-h" = "focus left"'), /hyper-h/);
});

test("the released starter hotkeys can be shown", () => {
  assert.ok(starter().some(({ command }) => command === "toggle"));
});
