import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { released, releasedNames, repository, tag } from "./release.ts";

/** Specs that promise nothing to someone who only runs the app. */
const EXCLUDED = ["README.md", "signing-macos.md"];

const CONCEPT = "docs/concept.md";
const SPECS = "docs/spec";

export interface Source {
  /** Where the page lives in the repository. */
  path: string;
  text: string;
}

/** The address on this site of a file of the repository, when it has one. */
export function address(path: string, published: ReadonlySet<string>): string | undefined {
  if (!published.has(path)) return undefined;
  return path === CONCEPT ? "/docs/concept/" : `/docs/reference/${posix.basename(path, ".md")}/`;
}

/** A page of the documentation from a file of the repository: its heading
    becomes the title, and its links lead to this site or to the release. */
export function page({ path, text }: Source, published: ReadonlySet<string>): string {
  const heading = /^# (.+)\n+/.exec(text);
  if (!heading) throw new Error(`${path} does not start with a heading`);
  const body = text
    .slice(heading[0].length)
    .replace(/\]\((?!https?:|#)([^)#\s]+)(#[^)\s]*)?\)/g, (_, target: string, fragment = "") => {
      const file = posix.normalize(posix.join(posix.dirname(path), target));
      const link = address(file, published) ?? `${repository}/blob/${tag}/${file}`;
      return `](${link}${fragment})`;
    });
  const front = {
    title: heading[1],
    description: `${heading[1]}, as Paneleter ${tag.slice(1)} does it.`,
    editUrl: `${repository}/edit/main/${path}`,
  };
  const lines = Object.entries(front).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}`;
}

/** Where the app's icon is written for the pages that draw it. */
const ICON = new URL("./assets/icon.svg", import.meta.url);

/** Writes the concept, the specs and the icon of the latest release. They are
    not kept in Git: Paneleter's repository is where they are made. */
export function writeReleased() {
  writeFileSync(ICON, released("assets/macos/icon.svg"));
  const paths = [
    CONCEPT,
    ...releasedNames(SPECS)
      .filter((name) => name.endsWith(".md") && !EXCLUDED.includes(name))
      .map((name) => `${SPECS}/${name}`),
  ];
  const published = new Set(paths);
  const docs = fileURLToPath(new URL("./content/docs", import.meta.url));
  rmSync(`${docs}/docs/reference`, { recursive: true, force: true });
  mkdirSync(`${docs}/docs/reference`, { recursive: true });
  for (const path of paths) {
    const file = `${docs}${address(path, published)!.replace(/\/$/, ".md")}`;
    writeFileSync(file, page({ path, text: released(path) }, published));
  }
}
