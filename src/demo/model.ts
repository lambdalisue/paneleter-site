/** What the drawings on this site show, computed the way docs/spec/panels.md
    and docs/spec/layout-file.md describe it. */

export type Direction = "left" | "right" | "up" | "down";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  name: string;
  columns: number[];
  rows: number[];
  aliases: string[];
}

const SIX = ["insert", "home", "pageup", "delete", "end", "pagedown"];
const FOUR = ["insert", "pageup", "delete", "pagedown"];
const TWO_ROWS = [1, 1];

/** The built-in layouts by display family, the first of each being the one a
    display starts with. */
export const FAMILIES = {
  wide: [
    { name: "wide", columns: [1, 1, 1], rows: TWO_ROWS, aliases: SIX },
    { name: "wide-center", columns: [1, 2, 1], rows: TWO_ROWS, aliases: SIX },
  ],
  standard: [
    { name: "standard", columns: [1, 1], rows: TWO_ROWS, aliases: FOUR },
    { name: "standard-left", columns: [2, 1], rows: TWO_ROWS, aliases: FOUR },
    { name: "standard-right", columns: [1, 2], rows: TWO_ROWS, aliases: FOUR },
  ],
  portrait: [{ name: "portrait", columns: [1], rows: [1, 1, 1], aliases: [] }],
} satisfies Record<string, Layout[]>;

export type Family = keyof typeof FAMILIES;

export interface Screen {
  w: number;
  h: number;
  gap: { outer: number; inner: number };
  stack: { offset: number; depth: number };
}

function spans(length: number, { outer, inner }: Screen["gap"], weights: number[]) {
  const usable = length - 2 * outer - inner * (weights.length - 1);
  const sum = weights.reduce((a, b) => a + b, 0);
  let start = outer;
  return weights.map((weight) => {
    const span = { start, size: (usable * weight) / sum };
    start += span.size + inner;
    return span;
  });
}

/** Every panel's own area, by index: across the top row, then the next. */
export function baseAreas(layout: Layout, screen: Screen): Rect[] {
  const columns = spans(screen.w, screen.gap, layout.columns);
  const rows = spans(screen.h, screen.gap, layout.rows);
  return rows.flatMap((row) =>
    columns.map((column) => ({ x: column.start, y: row.start, w: column.size, h: row.size })),
  );
}

/** The area each occupied panel covers: its own and the empty ones below. */
export function effectiveAreas(layout: Layout, screen: Screen, occupied: Set<number>) {
  const areas = baseAreas(layout, screen);
  const width = layout.columns.length;
  return new Map(
    [...occupied].map((panel) => {
      let last = panel;
      while (last + width < areas.length && !occupied.has(last + width)) last += width;
      const { x, y, w } = areas[panel];
      return [panel, { x, y, w, h: areas[last].y + areas[last].h - y }];
    }),
  );
}

/** The frames of `count` windows sharing `area`, in placement order. */
export function cascade(area: Rect, count: number, { offset, depth }: Screen["stack"]): Rect[] {
  const last = Math.min(count, depth) - 1;
  return Array.from({ length: count }, (_, i) => {
    const shift = offset * Math.min(i, last);
    return {
      x: area.x + shift,
      y: area.y + shift,
      w: area.w - offset * last,
      h: area.h - offset * last,
    };
  });
}

/** `rect` turned so that `direction` points along a growing `start`. */
function toward({ x, y, w, h }: Rect, direction: Direction) {
  const horizontal = direction === "left" || direction === "right";
  const [at, size, across, span] = horizontal ? [x, w, y, h] : [y, h, x, w];
  const start = direction === "left" || direction === "up" ? -(at + size) : at;
  return { start, end: start + size, centre: start + size / 2, across, acrossEnd: across + span };
}

/** The candidate nearest to `from` that lies beside it in `direction`, or
    with `anywhere`, else the nearest one that way at all. */
function nearest(
  candidates: Map<number, Rect>,
  from: Rect,
  direction: Direction,
  anywhere: boolean,
): number | undefined {
  const origin = toward(from, direction);
  const middle = (t: typeof origin) => (t.across + t.acrossEnd) / 2;
  const ahead = [...candidates]
    .map(([panel, rect]) => ({ panel, t: toward(rect, direction) }))
    .filter(({ t }) => t.start >= origin.end)
    .map(({ panel, t }) => ({
      panel,
      shared: Math.min(t.acrossEnd, origin.acrossEnd) - Math.max(t.across, origin.across),
      gap: t.start - origin.end,
      far: Math.hypot(t.centre - origin.centre, middle(t) - middle(origin)),
      across: t.across,
    }));
  const beside = ahead
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => a.gap - b.gap || b.shared - a.shared || a.across - b.across);
  if (beside.length > 0) return beside[0].panel;
  return anywhere ? ahead.sort((a, b) => a.far - b.far || a.panel - b.panel)[0]?.panel : undefined;
}

export interface Window {
  id: string;
  /** The index of its panel. */
  panel: number;
}

/** One display: its layouts, and its windows in placement order. */
export class Display {
  readonly screen: Screen;
  readonly layouts: Layout[];
  windows: Window[];
  current = 0;
  focused: string;
  /** Window ids from the back to the front. */
  raised: string[];
  /** Where windows were in a layout left behind, until one is moved by hand. */
  #remembered = new Map<string, Map<string, number>>();

  constructor(screen: Screen, layouts: Layout[], windows: Window[], focused = windows[0].id) {
    this.screen = screen;
    this.layouts = layouts;
    this.windows = windows;
    this.focused = focused;
    this.raised = windows.map(({ id }) => id).filter((id) => id !== focused);
    this.raised.push(focused);
  }

  get layout() {
    return this.layouts[this.current];
  }

  get panels() {
    return baseAreas(this.layout, this.screen);
  }

  get #areas() {
    const occupied = new Set(this.windows.map(({ panel }) => panel));
    return effectiveAreas(this.layout, this.screen, occupied);
  }

  window(id = this.focused): Window {
    return this.windows.find((window) => window.id === id)!;
  }

  stack(panel: number) {
    return this.windows.filter((window) => window.panel === panel);
  }

  frames(): Map<string, Rect> {
    const frames = new Map<string, Rect>();
    for (const [panel, area] of this.#areas) {
      const stack = this.stack(panel);
      const rects = cascade(area, stack.length, this.screen.stack);
      stack.forEach(({ id }, i) => frames.set(id, rects[i]));
    }
    return frames;
  }

  focus(id: string) {
    this.focused = id;
    this.raised = [...this.raised.filter((other) => other !== id), id];
    return true;
  }

  #front(panel: number) {
    return this.raised.findLast((id) => this.window(id).panel === panel);
  }

  /** The occupied panel `focus <direction>` leads to. */
  #neighbour(direction: Direction) {
    const areas = this.#areas;
    return nearest(areas, areas.get(this.window().panel)!, direction, true);
  }

  /** The panel `move <direction>` leads to. */
  #beside(direction: Direction) {
    const panels = this.panels;
    return nearest(new Map(panels.entries()), panels[this.window().panel], direction, false);
  }

  /** The panel each command leads to that way from the focused window. */
  leads(direction: Direction): Record<"focus" | "move" | "swap", number | undefined> {
    const focus = this.#neighbour(direction);
    const move = this.#beside(direction);
    return { focus, move, swap: focus ?? move };
  }

  focusPanel(panel: number) {
    const id = this.#front(panel);
    return id !== undefined && this.focus(id);
  }

  focusToward(direction: Direction) {
    const panel = this.#neighbour(direction);
    return panel !== undefined && this.focusPanel(panel);
  }

  focusStack(step: 1 | -1) {
    const stack = this.stack(this.window().panel);
    if (stack.length < 2) return false;
    const at = stack.findIndex(({ id }) => id === this.focused);
    return this.focus(stack[(at + step + stack.length) % stack.length].id);
  }

  /** Puts a window at the end of a panel's stack and gives it the focus. */
  place(panel: number, id = this.focused) {
    if (panel >= this.panels.length) return false;
    this.#remembered.clear();
    this.windows = [...this.windows.filter((window) => window.id !== id), { id, panel }];
    return this.focus(id);
  }

  move(direction: Direction) {
    const panel = this.#beside(direction);
    return panel !== undefined && this.place(panel);
  }

  /** Exchanges the focused window with the front one of a panel; an empty
      panel takes it. */
  swapPanel(panel: number) {
    if (panel === this.window().panel) return false;
    const other = this.#front(panel);
    if (other === undefined) return this.place(panel);
    this.#remembered.clear();
    const id = this.focused;
    const partner = new Map([
      [id, other],
      [other, id],
    ]);
    this.windows = this.windows.map((window) => ({
      ...window,
      id: partner.get(window.id) ?? window.id,
    }));
    return this.focus(id);
  }

  swap(direction: Direction) {
    const panel = this.leads(direction).swap;
    return panel !== undefined && this.swapPanel(panel);
  }

  nextLayout() {
    if (this.layouts.length < 2) return false;
    const old = this.panels;
    this.#remembered.set(
      this.layout.name,
      new Map(this.windows.map(({ id, panel }) => [id, panel])),
    );
    this.current = (this.current + 1) % this.layouts.length;
    const known = this.#remembered.get(this.layout.name);
    const overlap = (a: Rect, b: Rect) =>
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
      Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const target = (panel: number) => {
      const shares = this.panels.map((candidate) => overlap(old[panel], candidate));
      return shares.indexOf(Math.max(...shares));
    };
    this.windows = this.windows.map(({ id, panel }) => ({
      id,
      panel: known?.get(id) ?? target(panel),
    }));
    return true;
  }

  /** The panel whose own area holds a point, if one does. */
  panelAt(x: number, y: number): number | undefined {
    const panel = this.panels.findIndex(
      (area) => x >= area.x && x < area.x + area.w && y >= area.y && y < area.y + area.h,
    );
    return panel < 0 ? undefined : panel;
  }
}
