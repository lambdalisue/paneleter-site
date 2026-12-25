import sharp from "sharp";
import icon from "../assets/icon.svg?raw";

/** The app's icon filling the square, whose corners iOS rounds itself. */
export const GET = async () => {
  const square = icon
    .replace('viewBox="0 0 1024 1024"', 'viewBox="100 100 824 824"')
    .replace('rx="186"', 'rx="0"');
  const png = await sharp(Buffer.from(square)).resize(180, 180).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
