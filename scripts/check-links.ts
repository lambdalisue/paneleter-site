/** Checks that every link within the built site leads to a page that exists,
    and that its fragment names an id on that page. Run after a build. */
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dist = join(import.meta.dirname, "..", "dist");
const unescape = (text: string) => text.replaceAll("&amp;", "&").replaceAll("&#38;", "&");

const pages = new Map(
  globSync(join(dist, "**/*.html")).map((file) => {
    const html = readFileSync(file, "utf8");
    const values = (pattern: RegExp) => [...html.matchAll(pattern)].map((m) => unescape(m[1]));
    return [
      file,
      { ids: new Set(values(/\sid="([^"]*)"/g)), links: values(/<a\s[^>]*?href="([^"]*)"/g) },
    ] as const;
  }),
);
if (pages.size === 0) throw new Error("dist/ holds no page; build the site first");

const broken = new Set<string>();
for (const [file, { links }] of pages)
  for (const href of links) {
    if (/^[a-z]+:|^\/\//.test(href)) continue;
    const [path, fragment] = href.split("#");
    let target = path ? join(dist, decodeURIComponent(path)) : file;
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, "index.html");
    const from = `${relative(dist, file)}: ${href}`;
    if (!existsSync(target)) broken.add(`${from} (no page)`);
    else if (fragment && !pages.get(target)?.ids.has(decodeURIComponent(fragment)))
      broken.add(`${from} (no #${fragment})`);
  }

for (const line of [...broken].sort()) console.error(line);
console.log(`${pages.size} pages checked, ${broken.size} broken links`);
process.exit(broken.size ? 1 : 0);
