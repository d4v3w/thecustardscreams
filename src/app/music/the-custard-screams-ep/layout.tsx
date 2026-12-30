import type { ReactNode } from "react";
import { RecordSheet } from "~/components/site/RecordSheet";
import { EP_PATH, songs } from "~/lib/songs";

export default function RecordLayout({ children }: { children: ReactNode }) {
  return (
    <RecordSheet
      title="The Custard Screams EP"
      path={EP_PATH}
      // Not the lyrics: this is sent to the browser with every song.
      tracks={songs.map(({ slug, title }) => ({ slug, title }))}
    >
      {children}
    </RecordSheet>
  );
}
