/** Facts, links and pictures of the band that more than one place needs. */
export const LOGO = {
  src: "https://xnrw2k7p6j.ufs.sh/f/kor843t3OqX1P1BEX2etUewJhN0Aqrcjg6Poimx8d2OY9G3Z",
  width: 500,
  height: 500,
};

/** Still on the magazine's server. Move it to the media host and change it here. */
export const BAND_PHOTO = {
  src: "https://punkrockmag.com/wp-content/uploads/2025/12/custard-screams-band.jpg",
  width: 1200,
  height: 628,
};

export const VIDEO = {
  id: "OzE7EgHfAx8",
  title: "The Custard Screams - Would You [Official Performance Video]",
  still: {
    src: "https://i.ytimg.com/vi/OzE7EgHfAx8/maxresdefault.jpg",
    width: 1280,
    height: 720,
  },
};

export const services = [
  ["Spotify", "https://open.spotify.com/artist/3PBO0gwS9iij6jj9hF8UJY"],
  [
    "Apple Music",
    "https://music.apple.com/gb/artist/the-custard-screams/1849364288",
  ],
  ["YouTube", "https://www.youtube.com/@TheCustardScreams"],
  [
    "Amazon Music",
    "https://music.amazon.com/artists/B0FYF69G9J/the-custard-screams",
  ],
  ["Bandcamp", "https://thecustardscreams.bandcamp.com/"],
] as const;

export const profiles = [
  ["Instagram", "https://instagram.thecustardscreams.com/"],
  ["Facebook", "https://www.facebook.com/profile.php?id=61572629866193"],
  ["TikTok", "https://tiktok.thecustardscreams.com/"],
] as const;

export const members = [
  ["Ali", "Vocals, Guitar"],
  ["Dave", "Drums"],
  ["Neil", "Bass, Backing Vocals"],
  ["Steve", "Guitar"],
] as const;

/** The band's 8-bit fire station, a separate app on its own subdomain. */
export const HQ_URL = "https://hq.thecustardscreams.com";
