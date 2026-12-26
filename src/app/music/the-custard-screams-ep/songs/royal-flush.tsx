export function Song({ songNavigation }: { songNavigation?: React.ReactNode }) {
  return (
    <>
      <h1 className="text-xl font-bold text-amber-400">Song: Royal Flush</h1>
      
      {songNavigation}

      <p>
        Royal Flush song breakdown and lyrics, taken from the debut self-titled
        EP by The Custard Screams.
      </p>

      <blockquote className="my-4 border-l-4 border-amber-400 pl-4 italic">
        <p>
          "Royal Flush" is a protest song about the monarchy. It turns on bowing
          and pledging loyalty to a king and queen, and argues that public money
          ends up with the royals: the NHS funds them, they pay not a lick of
          tax, and soldiers pay rent to their landlord, the commander in chief.
          It points to empty prisons and "37 mill for all those empty places",
          and ends by saying it's time to say enough and stop the profiting from
          what is ours.
        </p>
      </blockquote>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-bold text-amber-400">Lyrics</h2>
        <pre className="rounded-lg bg-gray-100 p-4 whitespace-pre-wrap text-black">
          Bow the head and drop the knee Proclaim your deepest loyalty Give it
          all to king and queen The NHS funds the royalty Not a lick of taxes
          paid You fund their estate Every time you state You feel the need to
          regurgitate Empty prisons, M.O.D Join the army, pay rent to the
          Landlord, commander in chief Train to defend costs a monthly fee Not a
          lick of taxes paid You fund their estate Every time you state You feel
          the need to throw a grenade I can see their happy faces 37 mill for
          all those empty places Who would hate this Its time to say enough Stop
          profiting from all our fuckin stuff These times are tough it’s a royal
          flush Its time to say enough Stop profiting from all our fuckin stuff
          These times are tough it’s a royal flush
        </pre>
      </section>
    </>
  );
}
