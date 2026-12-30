/** The songs of the EP, in the order of the record. Lyrics are the band's own words. */
export interface Song {
  slug: string;
  title: string;
  /** Bandcamp track number, for the player. */
  track: string;
  about: string;
  lyrics: string;
}

export const EP_PATH = "/music/the-custard-screams-ep";

export const songs: readonly Song[] = [
  {
    slug: "royal-flush",
    title: "Royal Flush",
    track: "593440947",
    about:
      "\"Royal Flush\" is a protest song about the monarchy. It turns on bowing " +
      "and pledging loyalty to a king and queen, and argues that public money " +
      "ends up with the royals: the NHS funds them, they pay not a lick of tax, " +
      "and soldiers pay rent to their landlord, the commander in chief. It " +
      "points to empty prisons and \"37 mill for all those empty places\", and " +
      "ends by saying it's time to say enough and stop the profiting from what " +
      "is ours.",
    lyrics:
      "Bow the head and drop the knee Proclaim your deepest loyalty Give it all " +
      "to king and queen The NHS funds the royalty Not a lick of taxes paid You " +
      "fund their estate Every time you state You feel the need to regurgitate " +
      "Empty prisons, M.O.D Join the army, pay rent to the Landlord, commander " +
      "in chief Train to defend costs a monthly fee Not a lick of taxes paid " +
      "You fund their estate Every time you state You feel the need to throw a " +
      "grenade I can see their happy faces 37 mill for all those empty places " +
      "Who would hate this Its time to say enough Stop profiting from all our " +
      "fuckin stuff These times are tough it’s a royal flush Its time to say " +
      "enough Stop profiting from all our fuckin stuff These times are tough " +
      "it’s a royal flush",
  },
  {
    slug: "would-you",
    title: "Would You",
    track: "1319783194",
    about:
      "\"Would You\" is a powerful track that questions commitment and challenges " +
      "the listener to consider what they would do in difficult circumstances.",
    lyrics:
      "Loosen your grip on my chest Would you Give me peace and finally rest " +
      "Would you Let me live, let me live again Would you Break the bars off of " +
      "my cell Would you Could you Let me breathe Would you Finally close those " +
      "watching eyes Would you Remove that legacy disguise Would you Don't make " +
      "me, don't make me regret Would you Believe that I don't want to forget " +
      "Would you Could you Set me free Would you Panicking Falling down It's " +
      "gripping It's gripping and I can't breathe I'm condemning myself I'm " +
      "condemning myself Breathe, breathe I'm condemning myself I'm the warden " +
      "of my own cell Breathe Would you Could you Would you Could you Would you " +
      "Let me breathe Would you",
  },
  {
    slug: "tomorrow",
    title: "Tomorrow",
    track: "2403260668",
    about:
      "\"Tomorrow\" is a song that delves into themes of anxiety and the struggle " +
      "to maintain control over one's life. It reflects on the internal battles " +
      "faced when trying to prevent negative emotions from affecting the " +
      "future.",
    lyrics:
      "It's a little too late to wonder why Unsaid conversations live in my " +
      "mind Endless loop of words I couldn't say It's a little too late to save " +
      "today So I say oh no Won't infect tomorrow Constant feelings I have that " +
      "I despise Can't form words for what's inside I become what I don't " +
      "recognise Can't save today but I will try To say oh no Won't infect " +
      "tomorrow I say oh no Won't infect tomorrow Wish I could take control of " +
      "my life Isolate all the bad shit I have inside This anxiety makes me " +
      "Feel like I'm going crazy So I say oh no Don't infect tomorrow You won't " +
      "Infect tomorrow I won't reject tomorrow",
  },
];
