import { execFileSync } from "node:child_process";
import { clone, repository } from "./source.ts";

/** The site describes the latest release, so what it takes from Paneleter's
    repository is read at that release's tag, never from a branch. */
const git = (...args: string[]) =>
  execFileSync("git", ["-C", clone, ...args], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });

/** The newest `vX.Y.Z`; a tag with a suffix is a pre-release. */
export function latest(tags: string[]): string {
  const parts = (tag: string) => tag.slice(1).split(".").map(Number);
  const [newest] = tags
    .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag))
    .sort((a, b) => {
      const [x, y] = [parts(a), parts(b)];
      return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
    });
  if (!newest) throw new Error("no release tag found");
  return newest;
}

export const tag = latest(git("tag", "--list", "v*").split("\n"));
export const version = tag.slice(1);
export { repository };
export const archive = `paneleter-${version}-macos-arm64.zip`;
export const download = `${repository}/releases/download/${tag}/${archive}`;

/** The text of a file of Paneleter's repository, as released. */
export const released = (path: string) => git("show", `${tag}:${path}`);

/** The names in a directory of Paneleter's repository, as released. */
export const releasedNames = (directory: string) =>
  git("ls-tree", "--full-tree", "--name-only", `${tag}:${directory}`).split("\n").filter(Boolean);
