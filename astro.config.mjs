// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { writeReleased } from "./src/reference.ts";

const site = "https://paneleter.lambdalisue.com";

writeReleased();

export default defineConfig({
  site,
  // The default joins a word and a link that stand on two lines.
  compressHTML: true,
  integrations: [
    starlight({
      title: "Paneleter",
      description:
        "How to use Paneleter, a window manager for macOS that gives windows predictable places on each display.",
      logo: { src: "./src/assets/icon.svg", alt: "" },
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "meta", attrs: { property: "og:image", content: `${site}/social.png` } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/lambdalisue/paneleter" },
      ],
      editLink: { baseUrl: "https://github.com/lambdalisue/paneleter-site/edit/main/" },
      components: { Head: "./src/components/Head.astro" },
      customCss: ["./src/styles/fonts.css", "./src/styles/starlight.css"],
      sidebar: [
        {
          label: "Start here",
          items: [
            "docs",
            "docs/install",
            "docs/getting-started",
          ],
        },
        {
          label: "Guides",
          items: [
            "docs/windows",
            "docs/hotkeys",
            "docs/layouts",
            "docs/rules",
            "docs/snapshots",
            "docs/settings",
            "docs/troubleshooting",
          ],
        },
        { label: "Reference", collapsed: true, items: [{ autogenerate: { directory: "docs/reference" } }] },
        { label: "About", items: ["docs/concept", "docs/privacy"] },
      ],
    }),
  ],
});
