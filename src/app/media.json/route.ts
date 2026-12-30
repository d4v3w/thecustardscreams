import { media, newestFirst } from "~/lib/media";

// Written once at build time. The CORS header is set in next.config.js.
export const dynamic = "force-static";

export function GET() {
  return Response.json({ items: newestFirst(media) });
}
