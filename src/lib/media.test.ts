/**
 * @jest-environment node
 */
import { GET } from "~/app/media.json/route";
import { media, mediaCaption, newestFirst, type MediaItem } from "./media";

const item = (id: string, date?: string): MediaItem => ({
  id,
  date,
  kind: "photo",
  src: "https://example.com/x.jpg",
  alt: id,
  title: id,
});

describe("media list", () => {
  it("sorts newest first with undated items last", () => {
    const sorted = newestFirst([
      item("old", "2025-05-31"),
      item("undated"),
      item("new", "2025-11-21"),
    ]);

    expect(sorted.map(({ id }) => id)).toEqual(["new", "old", "undated"]);
  });

  it("captions only what is known", () => {
    expect(mediaCaption(item("Logo"))).toBe("Logo");
    expect(
      mediaCaption({ ...item("Poster", "2025-05-31"), venue: "A venue" }),
    ).toBe("Poster, A venue, 31 May 2025");
  });

  it("has unique ids, alt text and images hosted on UploadThing", () => {
    expect(new Set(media.map(({ id }) => id)).size).toBe(media.length);
    for (const { src, alt } of media) {
      expect(new URL(src).hostname.endsWith(".ufs.sh")).toBe(true);
      expect(alt).not.toBe("");
    }
  });
});

describe("poster sizes", () => {
  it("are listed, so that the home page keeps their space", () => {
    for (const { kind, width, height } of media) {
      if (kind !== "poster") continue;
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
    }
  });
});

describe("/media.json", () => {
  it("serves the same list, newest first", async () => {
    const response = GET();

    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ items: newestFirst(media) });
  });
});
