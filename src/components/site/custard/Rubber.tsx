import type { CSSProperties } from "react";

/**
 * The custard where the GPU cannot draw it: rubbery drips from CSS and SVG
 * alone, following the scroll. A drip is a stem that only
 * ever scales in length, so its outline keeps its weight, and a ball that
 * travels with the stem's end. Units are the 1200 of the lip's viewBox.
 */

/** [centre, half width, ball radius, length, delay, lets a drop go] */
const DRIPS = [
  [55, 15, 24, 150, 6, false],
  [158, 21, 36, 250, 0, true],
  [262, 13, 21, 80, 11, false],
  [350, 18, 31, 185, 4, false],
  [428, 13, 22, 95, 9, false],
  [512, 22, 38, 270, 0, true],
  [598, 13, 21, 70, 13, false],
  [676, 18, 32, 200, 5, false],
  [764, 15, 25, 120, 9, true],
  [860, 21, 36, 245, 2, false],
  [955, 13, 22, 90, 12, false],
  [1040, 19, 32, 205, 3, true],
  [1135, 15, 24, 125, 8, false],
] as const;

/**
 * A strand: wide at the lip, thin in the middle, wide again at the ball. Its
 * sides are close to upright, so stretching it hardly changes their weight.
 */
const strand = (w: number, inset = 0) => {
  const a = w - inset;
  const b = w * 0.62 - inset;
  return `M${-a} 0C${-b} 22 ${-b} 74 ${-a} 100H${a}C${b} 74 ${b} 22 ${a} 0Z`;
};
const strandShade = (w: number) => {
  const a = w - 2;
  const b = w * 0.62 - 2;
  return `M${a} 0C${b} 22 ${b} 74 ${a} 100H${a * 0.35}C${b * 0.3} 74 ${b * 0.5} 30 ${a} 0Z`;
};

const FOOT = 60; // where the lip hands over to a stem
const ARCH = 20; // the top of the arch between two stems

/** The lip's lower edge: arches, with a gap at each stem (a move or a line). */
const arches = (gap: "M" | "L") => {
  const ends = [...DRIPS.map(([x, w]) => [x - w, x + w] as const), [1240, 1240] as const];
  let from = -40;
  let path = `${gap}${from} ${FOOT}`;
  for (const [left, right] of ends) {
    const mid = (from + left) / 2;
    path += `C${from} ${ARCH + 8} ${from + 8} ${ARCH} ${mid} ${ARCH}S${left} ${ARCH + 8} ${left} ${FOOT}`;
    if (right < 1200) path += `${gap}${right} ${FOOT}`;
    from = right;
  }
  return path;
};

/** The upper edge, right to left: fat, uneven swells. */
const swells =
  "C1190 -8 1150 -40 1095 -34S1010 -6 960 -12S880 -56 800 -50S700 -8 640 -14S560 -44 500 -40S420 -4 360 -10S260 -54 190 -46S60 -4 -40 -16";

const start = "M1240 -10";
const body = `${start}${swells}L-40 ${FOOT}${arches("L")}Z`;
const shine =
  "M205 -30q-40 -4 -72 12M112 -10l-10 5M812 -34q-36 -4 -62 10M732 -14l-9 5M505 -24q-30 -2 -52 9M1100 -18q-30 -4 -54 8";

export function Rubber() {
  return (
    <div className="rub" aria-hidden="true">
      {DRIPS.map(([x, w, r, length, late, drop]) => (
        <div
          key={x}
          className="rub-drip"
          style={
            {
              "--x": x,
              "--w": w,
              "--r": r,
              "--length": length,
              "--late": `${late}%`,
              "--sit": Math.sqrt(r * r - w * w).toFixed(1),
              "--beat": `${-(x % 170) / 100}s`,
            } as CSSProperties
          }
        >
          <div className="rub-end">
            {drop && <i className="rub-drop" />}
            <i className="rub-ball" />
          </div>
          <svg
            className="rub-stem"
            viewBox={`${-w - 3} 0 ${2 * w + 6} 100`}
            preserveAspectRatio="none"
          >
            <path className="rub-ink" d={strand(w + 3)} />
            <path className="rub-body" d={strand(w + 3, 6)} />
            <path className="rub-shade" d={strandShade(w)} />
          </svg>
        </div>
      ))}
      <svg className="rub-lip" viewBox="0 -70 1200 140">
        <path className="rub-body" d={body} />
        <path className="rub-line" d={`${start}${swells}${arches("M")}`} />
        <path className="rub-shine" d={shine} />
      </svg>
    </div>
  );
}
