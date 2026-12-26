# Paneleter's website

The landing page and the user documentation, published at [paneleter.lambdalisue.com](https://paneleter.lambdalisue.com). The program itself is in [lambdalisue/paneleter](https://github.com/lambdalisue/paneleter). Built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

## Development

Node.js 24 and Git are enough. Before each of `dev`, `test`, `check` and `build`, `npm run fetch` brings Paneleter's repository into `.paneleter.git`, so they need the network.

```sh
npm ci
npm run dev          # dev server
npm test             # the layout model, the hotkeys and the reference
npm run check        # types
npm run build
npm run check-links  # every internal link and #fragment of the build
npm run preview
```

`.github/workflows/site.yml` runs the same on a pull request, and deploys from `main`. It also runs every day, so that the site follows a new release of Paneleter; to not wait for that, run `gh workflow run site.yml` once the release has its package. The custom domain is set in the repository's Pages settings; a `CNAME` file has no effect with this kind of deployment.

## Where the text lives

The site describes the latest release of Paneleter, not its `main`. No text is kept both here and in Paneleter's `docs/`:

| On the site | Written in |
| --- | --- |
| Reference, Concept | Paneleter's `docs/spec/` and `docs/concept.md`, read at the latest release's tag by `src/reference.ts` when the site is built |
| Starter hotkeys | The file `paneleter config init` writes, read at the same tag by `src/hotkeys.ts` |
| Version and download commands | The tag, in `src/release.ts` and `src/install.ts` |
| Homebrew commands | `src/install.ts`; the cask itself is in [lambdalisue/homebrew-tap](https://github.com/lambdalisue/homebrew-tap) |
| Introduction, guides, landing page | Here, in the words of a user |

A guide says how to get something done and links to the reference for the complete rules; it does not repeat a table of settings. When a release changes what a guide describes, change the guide with or after that release.

## Design

- Orange is a window in its panel, blue the one with the focus, as in the app's icon and its default borders. Do not use them the other way round.
- The displays on the pages are not pictures: `src/demo/model.ts` computes them by the rules of Paneleter's `docs/spec/panels.md`, and `src/components/Screen.astro` draws them.
- Headings are set in Anybody, whose width can be varied like a column's; text in Hanken Grotesk and code in Martian Mono.
- The icon is Paneleter's `assets/macos/icon.svg`, taken from the latest release.

## Pictures

The settings window is pictured from the released app on a throwaway macOS VM with a screen of 1920x1440 pixels, in light and dark appearance, and cut with `node scripts/crop-settings.mjs <picture> <name>`. Never take one on a machine in use.

`public/social.png` is the top of the landing page at 1200x630 in light appearance, without the navigation and the buttons.

## Analytics

`src/components/Analytics.astro` holds the ID of the Google Tag Manager container, which the websites under lambdalisue.com share, and is part of every page. It writes nothing on the dev server. What it measures is described on the Privacy page.
