import { resolve } from "node:path";

export const repository = "https://github.com/lambdalisue/paneleter";

/** Where `npm run fetch` keeps Paneleter's repository. Not relative to this
    module, which the build bundles into another directory. */
export const clone = resolve(".paneleter.git");
