import { type Direction, type Display, FAMILIES, type Family, type Rect, type Screen } from "./model.ts";

/** Screens drawn small enough in points for gaps, borders and text to be seen
    at the size of a page. */
const gap = { outer: 20, inner: 16 };
const stack = { offset: 12, depth: 4 };
export const SCREENS: Record<Family, Screen> = {
  wide: { w: 1220, h: 520, gap, stack },
  standard: { w: 640, h: 400, gap: { outer: 14, inner: 12 }, stack },
  portrait: { w: 360, h: 600, gap: { outer: 14, inner: 12 }, stack },
};

export const layoutsOf = (family: Family) => FAMILIES[family];

/** Lengths are in points of the screen; `--pt` is what one measures here. */
export const place = ({ x, y, w, h }: Rect) => {
  const length = (value: number) => `calc(${value.toFixed(2)} * var(--pt))`;
  return `left:${length(x)};top:${length(y)};width:${length(w)};height:${length(h)}`;
};

export const KEYS: Record<string, Direction> = { H: "left", J: "down", K: "up", L: "right" };

const VERBS = [
  { name: "Focus", verb: "focus", held: "⌥" },
  { name: "Move", verb: "move", held: "⌃⌥" },
  { name: "Swap", verb: "swap", held: "⌥⇧" },
] as const;

export interface Hint {
  area: Rect;
  focused: boolean;
  title: string;
  lines: { name: string; keys: string }[];
}

/** What each panel shows while the activation key is held. */
export function hints(display: Display): Hint[] {
  const leads = Object.entries(KEYS).map(([key, direction]) => ({
    key,
    to: display.leads(direction),
  }));
  const inset = 6;
  return display.panels.map(({ x, y, w, h }, panel) => {
    const alias = display.layout.aliases[panel];
    return {
      area: { x: x + inset, y: y + inset, w: w - 2 * inset, h: h - 2 * inset },
      focused: display.window().panel === panel,
      title: alias ? `${panel + 1} · ${alias}` : `${panel + 1}`,
      lines: VERBS.map(({ name, verb, held }) => ({
        name,
        keys: [
          ...leads.filter(({ to }) => to[verb] === panel).map(({ key }) => held + key),
          `${held}${panel + 1}`,
        ].join("  "),
      })),
    };
  });
}
