import assert from "node:assert/strict";
import { test } from "node:test";
import { released } from "../release.ts";
import { baseAreas, cascade, Display, FAMILIES, type Layout, type Screen } from "./model.ts";

const screen: Screen = {
  w: 340,
  h: 220,
  gap: { outer: 20, inner: 10 },
  stack: { offset: 12, depth: 4 },
};
// Panels of `wide` here are 93.3 wide and 85 high.
const at = (display: Display, id: string) => display.window(id).panel;
const wide = (windows: [string, number][], focused?: string) =>
  new Display(
    screen,
    FAMILIES.wide,
    windows.map(([id, panel]) => ({ id, panel })),
    focused,
  );

test("the built-in layouts are those of the released specification", () => {
  const rows = released("docs/spec/display-policies.md").matchAll(
    /^\| `([\w-]+)`\s*\| \d+\s*\| \d+\s*\| `([\d:]+)`\s*\| `([\d:]+)`/gm,
  );
  const weights = (text: string) => text.split(":").map(Number);
  const promised = [...rows].map(([, name, columns, rows]) => ({
    name,
    columns: weights(columns),
    rows: weights(rows),
  }));
  const drawn = (Object.values(FAMILIES) as Layout[][])
    .flat()
    .map(({ name, columns, rows }) => ({ name, columns, rows }));
  assert.deepEqual(drawn, promised);
});

test("weights divide what the gaps leave, numbered along the top row first", () => {
  const layout = { name: "l", columns: [2, 1], rows: [1, 1], aliases: [] };
  assert.deepEqual(baseAreas(layout, screen), [
    { x: 20, y: 20, w: 193.33333333333334, h: 85 },
    { x: 223.33333333333334, y: 20, w: 96.66666666666667, h: 85 },
    { x: 20, y: 115, w: 193.33333333333334, h: 85 },
    { x: 223.33333333333334, y: 115, w: 96.66666666666667, h: 85 },
  ]);
});

test("a window covers the empty panel below it, and gives it back", () => {
  const display = wide([["a", 0], ["b", 1]], "b");
  assert.equal(display.frames().get("a")!.h, 180);
  display.move("left");
  display.move("down");
  assert.equal(at(display, "b"), 3);
  assert.equal(display.frames().get("a")!.h, 85);
});

test("windows in one panel cascade right and down, up to the depth", () => {
  const frames = cascade({ x: 0, y: 0, w: 100, h: 100 }, 5, { offset: 10, depth: 3 });
  assert.deepEqual(frames.map(({ x }) => x), [0, 10, 20, 20, 20]);
  assert.ok(frames.every(({ w, h }) => w === 80 && h === 80));
});

test("focus skips empty panels; movement does not", () => {
  const display = wide([["a", 0], ["b", 2]]);
  display.focusToward("right");
  assert.equal(display.focused, "b");
  display.move("left");
  assert.equal(at(display, "b"), 1);
});

test("focus toward an edge stays", () => {
  const display = wide([["a", 0], ["b", 2]]);
  assert.equal(display.focusToward("left"), false);
  assert.equal(display.focused, "a");
});

test("a swap exchanges the windows and keeps the focus", () => {
  const display = wide([["a", 0], ["b", 2]]);
  display.swap("right");
  assert.deepEqual([at(display, "a"), at(display, "b"), display.focused], [2, 0, "a"]);
});

test("a swap with no window that way moves", () => {
  const display = wide([["a", 0]]);
  display.swap("right");
  assert.equal(at(display, "a"), 1);
});

test("the stack cycles in placement order, whichever window is in front", () => {
  const display = wide([["a", 0], ["b", 0], ["c", 0]], "a");
  display.focusStack(1);
  assert.equal(display.focused, "b");
  display.focusStack(-1);
  display.focusStack(-1);
  assert.equal(display.focused, "c");
  assert.deepEqual(display.stack(0).map(({ id }) => id), ["a", "b", "c"]);
});

test("the next layout keeps windows where they were, and wraps back", () => {
  const display = wide([["a", 0], ["b", 4], ["c", 2]]);
  display.nextLayout();
  assert.equal(display.layout.name, "wide-center");
  assert.deepEqual(["a", "b", "c"].map((id) => at(display, id)), [0, 4, 2]);
  display.nextLayout();
  assert.equal(display.layout.name, "wide");
  assert.deepEqual(["a", "b", "c"].map((id) => at(display, id)), [0, 4, 2]);
});

test("a point in a gap is in no panel", () => {
  const display = wide([["a", 0]]);
  assert.equal(display.panelAt(30, 30), 0);
  assert.equal(display.panelAt(30, 110), undefined);
});

test("a panel named by its number is focused, swapped into, or taken when empty", () => {
  const display = wide([["a", 0], ["b", 2]]);
  assert.equal(display.focusPanel(1), false);
  assert.equal(display.focusPanel(2), true);
  assert.equal(display.focused, "b");
  display.swapPanel(0);
  assert.deepEqual([at(display, "a"), at(display, "b")], [2, 0]);
  display.swapPanel(4);
  assert.equal(at(display, "b"), 4);
});

test("a direction names the panels its hotkeys lead to", () => {
  const display = wide([["a", 0], ["b", 2]]);
  assert.deepEqual(display.leads("right"), { focus: 2, move: 1, swap: 2 });
  assert.deepEqual(display.leads("down"), { focus: undefined, move: 3, swap: 3 });
});
