import { parse } from "smol-toml";
import { released } from "./release.ts";

export interface Hotkey {
  keys: string[];
  command: string;
}

const MODIFIERS = ["ctrl", "mod", "shift"];
const NAMES: Record<string, string> = {
  ctrl: "Ctrl",
  mod: "Alt",
  shift: "Shift",
  left: "←",
  right: "→",
  up: "↑",
  down: "↓",
  return: "Return",
  space: "Space",
  insert: "Insert",
  delete: "Delete",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
};

export function parseHotkeys(toml: string): Hotkey[] {
  const { bindings } = parse(toml) as { bindings: Record<string, string> };
  return Object.entries(bindings).map(([hotkey, command]) => {
    const parts = hotkey.split("-");
    const key = parts.pop()!;
    const held = MODIFIERS.filter((modifier) => parts.includes(modifier));
    if (held.length !== parts.length) throw new Error(`cannot show the hotkey ${hotkey}`);
    return { keys: [...held, key].map((name) => NAMES[name] ?? name.toUpperCase()), command };
  });
}

/** What `paneleter config init` of the latest release binds. */
export const starter = () => parseHotkeys(released("crates/cli/src/settings/hotkeys.toml"));
