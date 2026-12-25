import assert from "node:assert/strict";
import { test } from "node:test";
import { page } from "./reference.ts";
import { latest, tag } from "./release.ts";

const published = new Set(["docs/concept.md", "docs/spec/panels.md", "docs/spec/cli.md"]);
const render = (text: string) => page({ path: "docs/spec/cli.md", text }, published);

test("the heading becomes the title and leaves the body", () => {
  const text = render("# Command line\n\nWords.\n");
  assert.match(text, /^---\ntitle: "Command line"\n/);
  assert.doesNotMatch(text, /# Command line/);
  assert.match(text, /\n\nWords\.\n$/);
});

test("a link to a published spec stays on the site, with its fragment", () => {
  assert.match(render("# T\n\n[a](panels.md#stacks)"), /\[a\]\(\/docs\/reference\/panels\/#stacks\)/);
  assert.match(render("# T\n\n[a](../concept.md)"), /\[a\]\(\/docs\/concept\/\)/);
});

test("a link to any other file leads to it in the release", () => {
  const url = `https://github.com/lambdalisue/paneleter/blob/${tag}/docs/spec/signing-macos.md`;
  assert.ok(render("# T\n\n[a](signing-macos.md)").includes(`[a](${url})`));
});

test("external links and links within the page are left alone", () => {
  assert.match(render("# T\n\n[a](https://x.test/y.md) [b](#z)"), /\[a\]\(https:\/\/x\.test\/y\.md\) \[b\]\(#z\)/);
});

test("the latest release is the highest number, not the last name, nor a pre-release", () => {
  assert.equal(latest(["v0.2.9", "v0.2.10", "v0.3.0-rc.1", "v0.1.20", ""]), "v0.2.10");
});
