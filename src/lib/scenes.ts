/** The full-screen sections of the site, in page order. About is always last. */
export const scenes = [
  { id: "home", label: "Home" },
  { id: "shows", label: "Shows" },
  { id: "music", label: "Music" },
  { id: "gallery", label: "Gallery" },
  { id: "hq", label: "HQ" },
  { id: "about", label: "About" },
] as const;

export type SceneId = (typeof scenes)[number]["id"];
