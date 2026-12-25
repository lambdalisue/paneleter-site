import { Display, type Direction, type Family } from "./model.ts";
import { hints, KEYS, layoutsOf, place, SCREENS } from "./view.ts";

type Verb = "focus" | "move" | "swap";

interface Shown {
  element: HTMLElement;
  display: Display;
  draw(): void;
}

function show(element: HTMLElement): Shown {
  const { screen, windows, focused } = element.dataset;
  const family = screen as Family;
  const display = new Display(
    SCREENS[family],
    layoutsOf(family),
    JSON.parse(windows ?? "[]"),
    focused,
  );
  const overlay = element.querySelector<HTMLElement>("[data-overlay]")!;
  const drawn = [...element.querySelectorAll<HTMLElement>("[data-window]")];

  const draw = () => {
    const frames = display.frames();
    for (const window of drawn) {
      const id = window.dataset.window!;
      window.style.cssText = `${place(frames.get(id)!)};z-index:${display.raised.indexOf(id)}`;
      window.classList.toggle("focused", id === display.focused);
    }
    hints(display).forEach(({ area, focused, lines }, i) => {
      const panel = overlay.children[i] as HTMLElement;
      panel.style.cssText = place(area);
      panel.classList.toggle("focused", focused);
      panel.querySelectorAll("dd").forEach((keys, line) => (keys.textContent = lines[line].keys));
    });
  };
  element.classList.add("live");
  return { element, display, draw };
}

export function start(root: HTMLElement) {
  const screens = [...root.querySelectorAll<HTMLElement>("[data-screen]")].map(show);
  const command = root.querySelector<HTMLElement>("[data-command]")!;
  const panels = root.querySelector<HTMLButtonElement>("[data-panels]")!;
  const current = () => screens.find(({ element }) => element.offsetParent !== null)!;

  const run = (words: string, act: (display: Display) => boolean) => {
    const shown = current();
    const changed = act(shown.display);
    shown.draw();
    command.textContent = `paneleter ${words}`;
    command.parentElement!.classList.toggle("still", !changed);
  };
  const go = (verb: Verb, direction: Direction) =>
    run(`${verb} ${direction}`, (display) =>
      verb === "focus"
        ? display.focusToward(direction)
        : verb === "move"
          ? display.move(direction)
          : display.swap(direction),
    );
  const number = (verb: Verb, panel: number) =>
    verb === "move"
      ? run(`place ${panel}`, (display) => display.place(panel - 1))
      : run(`${verb} panel ${panel}`, (display) =>
          verb === "focus" ? display.focusPanel(panel - 1) : display.swapPanel(panel - 1),
        );
  const next = () => run("layout next", (display) => display.nextLayout());

  let kept = false;
  const hold = (held: boolean) =>
    screens.forEach(({ element }) => element.classList.toggle("held", held || kept));
  panels.addEventListener("click", () => {
    kept = !kept;
    panels.setAttribute("aria-pressed", String(kept));
    hold(false);
  });

  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-go]"))
    button.addEventListener("click", () => {
      const verb = root.querySelector<HTMLInputElement>("[name=verb]:checked")!.value as Verb;
      go(verb, button.dataset.go as Direction);
    });
  root.querySelector("[data-next]")!.addEventListener("click", next);

  let visible = false;
  new IntersectionObserver(
    (entries) => {
      visible = entries.at(-1)!.isIntersecting;
      if (!visible) hold(false);
    },
    { threshold: 0.4 },
  ).observe(root);

  addEventListener("keydown", (event) => {
    if (!visible || !event.altKey || event.metaKey) return;
    hold(true);
    const verb = event.ctrlKey ? "move" : event.shiftKey ? "swap" : "focus";
    const key = /^(?:Key|Digit)(.)$/.exec(event.code)?.[1] ?? event.code;
    if (key in KEYS) go(verb, KEYS[key]);
    else if (/^[1-6]$/.test(key)) number(verb, Number(key));
    else if (verb === "move" && key === "Space") next();
    else if (verb === "focus" && key === "N")
      run("focus stack next", (display) => display.focusStack(1));
    else if (verb === "focus" && key === "P")
      run("focus stack previous", (display) => display.focusStack(-1));
    else return;
    event.preventDefault();
  });
  addEventListener("keyup", (event) => {
    if (event.key === "Alt") hold(false);
  });
  addEventListener("blur", () => hold(false));

  for (const shown of screens) drag(shown);

  function drag({ element, display, draw }: Shown) {
    element.addEventListener("pointerdown", (down) => {
      const window = (down.target as HTMLElement).closest<HTMLElement>("[data-window]");
      if (!window || down.button !== 0) return;
      const id = window.dataset.window!;
      display.focus(id);
      draw();
      if (down.pointerType === "touch") return;

      down.preventDefault();
      const [left, top] = [window.offsetLeft, window.offsetTop];
      const ending = new AbortController();
      const { signal } = ending;
      let target: number | undefined;
      let moved = false;
      const finish = () => {
        ending.abort();
        window.classList.remove("dragged");
        element.classList.remove("dragging");
        element.querySelector(".target")?.classList.remove("target");
        hold(false);
      };
      const drop = () => {
        finish();
        if (moved && target !== undefined) {
          const panel = target;
          run(`place ${panel + 1}`, () => display.place(panel, id));
        } else draw();
      };
      element.setPointerCapture(down.pointerId);
      element.addEventListener(
        "pointermove",
        (move) => {
          const [dx, dy] = [move.clientX - down.clientX, move.clientY - down.clientY];
          if (!moved && Math.hypot(dx, dy) < 4) return;
          moved = true;
          hold(true);
          element.classList.add("dragging");
          window.classList.add("dragged");
          window.style.left = `${left + dx}px`;
          window.style.top = `${top + dy}px`;
          const box = element.getBoundingClientRect();
          const scale = display.screen.w / box.width;
          target = display.panelAt(
            (move.clientX - box.left) * scale,
            (move.clientY - box.top) * scale,
          );
          [...element.querySelectorAll(".panel")].forEach((panel, i) =>
            panel.classList.toggle("target", i === target),
          );
        },
        { signal },
      );
      element.addEventListener("pointerup", drop, { signal });
      element.addEventListener(
        "pointercancel",
        () => {
          finish();
          draw();
        },
        { signal },
      );
    });
  }
}
