import { media, newestFirst } from "~/lib/media";

// Written once at build time. The CORS header is set in next.config.js.
export const dynamic = "force-static";

export function GET() {
  // Other sites read this file. The picture sizes are for our own pages only.
  const items = newestFirst(media).map(
    ({ width: _width, height: _height, ...item }) => item,
  );
  return Response.json({ items });
}
