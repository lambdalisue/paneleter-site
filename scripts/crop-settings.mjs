/** Cuts the settings window out of a picture of a 1920x1440 guest screen, with
    its corners transparent: node scripts/crop-settings.mjs <picture> <name> */
import { join } from "node:path";
import sharp from "sharp";

const [picture, name] = process.argv.slice(2);
const [width, height] = [1920, 1260];
const corners = `<svg width="${width}" height="${height}"><rect width="100%" height="100%" rx="52"/></svg>`;
const window = await sharp(picture).extract({ left: 0, top: 60, width, height }).png().toBuffer();
await sharp(window)
  .composite([{ input: Buffer.from(corners), blend: "dest-in" }])
  .png({ compressionLevel: 9, palette: true })
  .toFile(join(import.meta.dirname, "../src/assets/screenshots", `${name}.png`));
