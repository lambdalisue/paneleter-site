import { archive, download } from "./release.ts";

/** The commands shown on the landing page and in the installation guide. */
export const homebrew = "brew install --cask lambdalisue/tap/paneleter";

export const upgrade = "brew upgrade --cask paneleter";

export const unpack = `curl -LO ${download}
ditto -x -k ${archive} ~/Applications
xattr -dr com.apple.quarantine ~/Applications/Paneleter.app`;

export const commandLine = `mkdir -p ~/.local/bin
ln -s ~/Applications/Paneleter.app/Contents/MacOS/paneleter ~/.local/bin/paneleter`;
