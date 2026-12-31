import Link from "next/link";
import type { CSSProperties } from "react";
import { CookieSettingsLink } from "~/components/cookie/CookieSettingsLink";
import Socials from "~/components/Socials";
import { BAND_PHOTO, LOGO, members, profiles, VIDEO } from "~/lib/band";
import { latest } from "~/lib/latest";
import { media, newestFirst, pictureOf } from "~/lib/media";
import { formatDate } from "~/lib/press";
import { EP_PATH, songs } from "~/lib/songs";
import { BottomBar } from "./BottomBar";
import { Custard } from "./custard/Custard";
import { NextGig } from "./NextGig";
import { Row } from "./Row";
import { Scene } from "./Scene";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

const pictures = newestFirst(media);
const posters = pictures.filter((item) => item.kind === "poster");

/**
 * The whole site as one page. The root layout renders it, so it stays mounted
 * while the pages (the detail views) come and go over it: each is a dialog with
 * its own address and its own chunk of code.
 */
export function Site() {
  return (
    <div className="tcs">
      <main>
        <Scene
          id="home"
          title={
            <>
              The <br />
              Custard <br />
              Screams
            </>
          }
          far={
            <div className="tcs-slats">
              {["bass", "vocals", "guitar", "drums"].map((part) => (
                <div key={part} data-part={part}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...BAND_PHOTO} alt="" fetchPriority="high" />
                </div>
              ))}
            </div>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="tcs-logo"
            {...LOGO}
            alt="The band's logo: a skull dripping with custard"
          />
          <p className="tcs-lead tcs-rise" style={order(0)}>
            London based Post Hardcore Punk Rock Band
          </p>
          <div className="tcs-actions tcs-rise" style={order(1)}>
            <Link className="tcs-button" href="/music/video" scroll={false} data-opens>
              Watch “Would You”
            </Link>
            <Link
              className="tcs-button"
              data-quiet
              href="/press"
              scroll={false}
              data-opens
            >
              Read the review
            </Link>
          </div>
          <div className="tcs-rise tcs-socials" style={order(2)}>
            <Socials type="all" />
          </div>
        </Scene>

        <Latest />

        <Scene
          id="shows"
          title="Live shows"
          far={
            // eslint-disable-next-line @next/next/no-img-element
            <img
              {...(posters[0] && pictureOf(posters[0]))}
              alt=""
              loading="lazy"
            />
          }
        >
          <div className="tcs-rise" style={order(0)}>
            <NextGig />
          </div>
          <div className="tcs-actions tcs-rise" style={order(1)}>
            <Link className="tcs-button" href="/live-shows" scroll={false} data-opens>
              All dates
            </Link>
          </div>
          <h3 className="tcs-rise" style={order(2)}>
            Previous shows
          </h3>
          <div className="tcs-rise" style={order(3)}>
            <Row label="Previous shows">
              {posters.map((poster) => (
                <li key={poster.id}>
                  <Link
                    className="tcs-stub"
                    href={`/gallery/${poster.id}`}
                    scroll={false}
                    data-opens
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...pictureOf(poster)} alt="" loading="lazy" />
                    <span>
                      <strong>{poster.venue}</strong>
                      {poster.place}
                      <time dateTime={poster.date}>
                        {poster.date && formatDate(poster.date)}
                      </time>
                    </span>
                  </Link>
                </li>
              ))}
            </Row>
          </div>
        </Scene>

        <Scene
          id="music"
          title="Music"
          far={
            // eslint-disable-next-line @next/next/no-img-element
            <img {...VIDEO.still} alt="" loading="lazy" />
          }
        >
          <p className="tcs-lead tcs-rise" style={order(0)}>
            The Custard Screams EP. Three songs, out now.
          </p>
          <div className="tcs-rise" style={order(1)}>
            <Row label="Songs and video" className="tcs-covers">
              <li>
                <Link className="tcs-film" href="/music/video" scroll={false} data-opens>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...VIDEO.still} alt="" loading="lazy" />
                  <span>
                    <small>Video</small>
                    Would You
                  </span>
                </Link>
              </li>
              {songs.map((song, i) => (
                <li key={song.slug}>
                  <Link
                    className="tcs-cover"
                    data-song={song.slug}
                    href={`${EP_PATH}/${song.slug}`}
                    scroll={false}
                    data-opens
                  >
                    <small>
                      Track {i + 1}
                    </small>
                    {song.title}
                  </Link>
                </li>
              ))}
            </Row>
          </div>
          <div className="tcs-actions tcs-rise" style={order(2)}>
            <Link className="tcs-button" href="/music/the-custard-screams-ep" scroll={false} data-opens>
              Stream it
            </Link>
            <Socials type="streaming" />
          </div>
        </Scene>

        <Scene
          id="gallery"
          title="Gallery"
          far={
            // eslint-disable-next-line @next/next/no-img-element
            <img
              {...(posters[1] && pictureOf(posters[1]))}
              alt=""
              loading="lazy"
            />
          }
        >
          <div className="tcs-rise" style={order(1)}>
            <Row label="Posters and artwork" className="tcs-wall">
              {pictures.map((picture) => (
                <li key={picture.id}>
                  <Link
                    href={`/gallery/${picture.id}`}
                    scroll={false}
                    data-opens
                    data-kind={picture.kind}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      {...pictureOf(picture)}
                      alt={picture.alt}
                      loading="lazy"
                    />
                  </Link>
                </li>
              ))}
            </Row>
          </div>
        </Scene>

        <About />
      </main>

      <Custard />
      <BottomBar />
    </div>
  );
}

/** A short strip, not a scene: it has no place in the bar. */
function Latest() {
  return (
    <section className="tcs-latest" aria-labelledby="latest-title">
      <h2 id="latest-title">Latest</h2>
      <Row label="Latest">
        {latest.map((item) => (
          <li key={item.href}>
            <Link
              className="tcs-stub"
              href={item.href}
              scroll={false}
              data-opens
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...item.image} alt="" loading="lazy" />
              <span>
                <strong>{item.title}</strong>
                {item.text}
              </span>
            </Link>
          </li>
        ))}
      </Row>
    </section>
  );
}

/** The last scene is as long as its text, so it scrolls instead of being pinned. */
function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="tcs-scene">
      <div className="tcs-front">
        <h2 id="about-title" className="tcs-title">
          About
        </h2>
        <p className="tcs-lead tcs-rise">
          The Custard Screams formed in Sept 2024 in London, England. It was
          originally a band to jam out riffs that didn't fit in our other bands.
          The riffage developed and the writing increased so the band decided to
          record a few demos and before they knew it they had their first EP
          complete.
        </p>
        <h3>Band members</h3>
        <ul className="tcs-members">
          {members.map(([name, part]) => (
            <li key={name}>
              <strong>{name}</strong> {part}
            </li>
          ))}
        </ul>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="tcs-photo"
          {...BAND_PHOTO}
          alt="The Custard Screams playing live: bass, vocals and guitar on the left, guitar in the middle, drums on the right"
          loading="lazy"
        />
        <dl className="tcs-facts">
          <dt>Genres</dt>
          <dd>Grunge, Heavy Rock, Punk Rock, Rock</dd>
          <dt>Hometown</dt>
          <dd>London, United Kingdom</dd>
        </dl>
        <ul className="tcs-actions">
          {profiles.map(([name, href]) => (
            <li key={name}>
              <a
                className="tcs-button"
                data-quiet
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
        <footer>
          <p>
            We use cookies to analyze site traffic and improve your experience.{" "}
          </p>
          <p>
            <Link href="/privacy-policy" scroll={false} data-opens>
              Privacy Policy
            </Link>{" "}
            <CookieSettingsLink />
          </p>
          <p>Copyright © {new Date().getFullYear()} The Custard Screams</p>
        </footer>
      </div>
    </section>
  );
}
