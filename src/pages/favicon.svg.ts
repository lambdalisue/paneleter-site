import icon from "../assets/icon.svg?raw";

/** The app's icon, cropped to its tile: macOS wants the margin, a tab does not. */
export const GET = () =>
  new Response(icon.replace('viewBox="0 0 1024 1024"', 'viewBox="100 100 824 824"'), {
    headers: { "Content-Type": "image/svg+xml" },
  });
