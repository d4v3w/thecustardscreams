/**
 * The custard between scenes, drawn by the GPU. The script moves a handful of
 * springs; one WebGL 2 fragment shader turns them into a single shape by smooth
 * union, so strands, drops and the lip melt together, and inks and shades it as
 * flat cel art. One canvas serves every scene. Nothing is drawn while no custard
 * is on screen, the tab is hidden or a modal dialog is open.
 */

const DRIPS = 10;
const DROPS = 12;
const COLUMNS = 33;

const vertex = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.);
}`;

// Lengths are CSS pixels. y runs down and is 0 at the seam (the scene's top).
const fragment = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uPx, uUp, uTime, uK;
uniform vec4 uDrip[${DRIPS}]; // x, length, half width, ball radius
uniform vec3 uBall[${DRIPS}]; // sway, squash across, squash along
uniform vec4 uDrop[${DROPS}]; // x, y, half width, half height
uniform float uCrest[${COLUMNS}];
out vec4 colour;

// Everything is worked out at three points at once, a pixel and its neighbours
// across and down, which gives the slope for the price of one pass.
vec3 join(vec3 a, vec3 b, float k) {
  vec3 h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}

float crest(float x) {
  float at = clamp(x / uSize.x, 0., .9999) * ${COLUMNS - 1}.;
  int i = int(at);
  float t = at - float(i);
  float a = uCrest[max(i - 1, 0)], b = uCrest[i], c = uCrest[i + 1];
  float d = uCrest[min(i + 2, ${COLUMNS - 1})];
  return b + .5 * t * (c - a + t * (2. * a - 5. * b + 4. * c - d + t * (3. * (b - c) + d - a)));
}

vec3 far(vec3 x, vec3 y) {
  return sqrt(x * x + y * y);
}

vec3 ball(vec3 x, vec3 y, vec2 r) {
  vec3 a = far(x / r.x, y / r.y);
  // Outside, near enough to the true distance even when it is squashed flat.
  vec3 outside = a * (a - 1.) / max(far(x / (r.x * r.x), y / (r.y * r.y)), 1e-4);
  return mix(outside, (a - 1.) * min(r.x, r.y), vec3(lessThan(a, vec3(1.))));
}

vec3 custard(vec2 p, float top) {
  vec3 x = p.x + vec3(0., .7, 0.), y = p.y + vec3(0., 0., .7);
  vec3 tops = vec3(top, crest(x.y), top);
  vec3 lip = (6. + 3. * sin(x * .03 / uK + uTime)) * uK;
  vec3 d = max(-tops - y, y - lip) * .85;
  for (int i = 0; i < ${DRIPS}; i++) {
    vec4 s = uDrip[i];
    if (abs(p.x - s.x) > s.w * 2. + 40. * uK) continue;
    vec3 b = uBall[i];
    vec3 t = clamp(y / max(s.y, 1.), 0., 1.);
    vec3 wide = s.z * mix(vec3(1.5), vec3(1.), smoothstep(0., .3, t)) * (1. - t * (1. - t));
    vec3 stem = far(x - s.x - b.x * t * t, y - s.y * t) - wide;
    d = join(d, join(stem, ball(x - s.x - b.x, y - s.y, s.w * b.yz), 14. * uK), 26. * uK);
  }
  for (int i = 0; i < ${DROPS}; i++) {
    vec4 s = uDrop[i];
    if (s.z < 1. || abs(p.x - s.x) > s.z + 20. * uK) continue;
    d = join(d, ball(x - s.x, y - s.y, s.zw), 12. * uK);
  }
  return d;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uPx - gl_FragCoord.y) / uPx;
  p.y -= uUp;
  float ink = 4.2 * uK, soft = .75 / uPx;
  float top = crest(p.x);
  vec3 three = custard(p, top);
  float d = three.x;
  if (d > ink * 2.) discard;

  vec3 c = vec3(.984, .749, .141);
  if (d > -40. * uK) {
    vec2 slope = three.yz - d;
    float steep = max(length(slope) / .7, .35);
    vec2 n = slope / max(length(slope), 1e-4);
    d /= steep;
    // Shade: a crescent on the side away from the light, up and to the left.
    float dark = 15. * uK * max(dot(n, vec2(.66, .75)) - .12, 0.);
    c = mix(c, vec3(.89, .545, .024), smoothstep(-soft, soft, dark + d));
    // Shine: a stroke a little way in, thinning out at both ends.
    float lit = 3.6 * uK * smoothstep(.72, 1., dot(n, vec2(-.9, -.43)));
    c = mix(c, vec3(1., .965, .835), smoothstep(-soft, soft, lit - abs(d + 9. * uK) - 2. * soft));
  }

  c = mix(c, vec3(.169, .051, 0.), smoothstep(-soft, soft, d));
  float a = 1. - smoothstep(-soft, soft, d - ink);
  colour = vec4(c * a, a);
}`;

const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ramp = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Starts the build; `built` says how it went, and waits if it is not done. */
function build(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}
const built = (gl: WebGL2RenderingContext, program: WebGLProgram) =>
  gl.getProgramParameter(program, gl.LINK_STATUS) === true;

type Drip = {
  x: number;
  length: number;
  half: number;
  ball: number;
  late: number;
  y: number;
  v: number;
  tall: number;
  sway: number;
  swayV: number;
  wait: number;
};
type Drop = { x: number; y: number; vx: number; vy: number; r: number; landed: number };

/**
 * Some browsers hand out a software renderer despite being asked not to. It
 * takes seconds a frame and holds the whole page up.
 */
const software = (gl: WebGL2RenderingContext) => {
  let name = String(gl.getParameter(gl.RENDERER));
  // Where that name is masked, this gives the real one.
  const info = name === "WebKit WebGL" && gl.getExtension("WEBGL_debug_renderer_info");
  if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  return /swiftshader|llvmpipe|softpipe|software/i.test(name);
};

/**
 * Starts the custard and returns the way to stop it. `fail` means the caller
 * must fall back: no WebGL 2 on a real GPU, a lost context, or a device that
 * cannot keep up even at the lowest resolution. The first of `ids` is the scene
 * the page opens on: nothing covers it, so its custard pours on the clock.
 */
export function pour(
  ids: readonly string[],
  fail: () => void,
): (() => void) | undefined {
  const canvas = document.createElement("canvas");
  canvas.className = "tcs-glug";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl || software(gl)) {
    fail();
    return;
  }
  const program = build(gl);
  const parallel = gl.getExtension("KHR_parallel_shader_compile") as {
    COMPLETION_STATUS_KHR: number;
  } | null;
  const at = (name: string) => gl.getUniformLocation(program, name);
  let uniform: Record<
    "size" | "px" | "up" | "time" | "k" | "drip" | "ball" | "drop" | "crest",
    WebGLUniformLocation | null
  >;

  const sections = ids.flatMap((id) => document.getElementById(id) ?? []);
  const lastFirst = [...sections].reverse();
  const bar = document.querySelector<HTMLElement>(".tcs-nav");

  const drips: Drip[] = [];
  let drops: Drop[] = [];
  const crest = new Float32Array(COLUMNS);
  const crestV = new Float32Array(COLUMNS);
  const dripData = new Float32Array(DRIPS * 4);
  const ballData = new Float32Array(DRIPS * 3);
  const dropData = new Float32Array(DROPS * 4);

  let width = 0; // CSS pixels, as are the next four
  let height = 0;
  let up = 0;
  let screen = 0;
  let k = 1; // how much bigger than on a phone things are drawn
  const sharpest = Math.min(devicePixelRatio || 1, 2);
  let sharp = sharpest;
  let late = 0; // the middle frame time that last cost it some pixels
  let settled = false;
  let scene: HTMLElement | null = null;
  let lastTop = 0;
  let speed = 0; // px/s, positive while the scene is rising
  let clock = 0;
  let before = 0;
  let frame = 0;
  let spare = 0;
  let finger: { x: number; push: number } | null = null;
  let opening = 1; // how far the first scene's pour has run, 0 to 1
  const beats: number[] = [];

  const plan = () => {
    // Uneven on purpose, and the same on every visit.
    const wobble = (i: number) => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1;
    const count = clamp(Math.round(width / 74), 4, DRIPS);
    drips.length = 0;
    for (let i = 0; i < count; i++) {
      const a = wobble(i);
      const long = i % 2 ? 1 : 0.45;
      drips.push({
        x: ((i + 0.5 + (wobble(i + 20) - 0.5) * 0.45) / count) * width,
        length: screen * 0.2 * (long + a * 0.55),
        half: 6.5 * k * (0.75 + long * 0.35 + a * 0.2),
        ball: 14 * k * (0.7 + long * 0.35 + a * 0.25),
        late: wobble(i + 40) * 0.16,
        y: 0,
        v: 0,
        tall: 1,
        sway: 0,
        swayV: 0,
        wait: a,
      });
    }
  };

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    screen = innerHeight;
    up = -canvas.offsetTop;
    k = clamp(width / 390, 0.9, 1.7);
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform.size, width, height);
    gl.uniform1f(uniform.px, sharp);
    gl.uniform1f(uniform.k, k);
  };

  const enter = (next: HTMLElement, top: number) => {
    next.append(canvas);
    scene = next;
    lastTop = top;
    speed = 0;
    drops = [];
    crest.fill(0);
    crestV.fill(0);
    measure();
    plan();
  };

  const letGo = (x: number, y: number, vx: number, vy: number, r: number) => {
    if (drops.length < DROPS) drops.push({ x, y, vx, vy, r, landed: 0 });
  };

  /** One fixed step of the springs. `risen` is 0 to 1 as the scene arrives. */
  const step = (dt: number, risen: number, floor: number) => {
    clock += dt;
    const leaving = 1 - 0.9 * ramp(0.74, 1, risen);
    const pull = clamp(speed / 2600, -0.5, 0.9);

    drips.forEach((drip, i) => {
      const grown = ramp(0.02 + drip.late, 0.34 + drip.late, risen) * leaving;
      const breath = 1 + 0.05 * Math.sin(clock * 2.3 + i * 1.9);
      const goal = drip.length * grown * Math.max(0.15, breath + pull);
      drip.v += (105 * (goal - drip.y) - 6.2 * drip.v) * dt;
      drip.y = Math.max(0, drip.y + drip.v * dt);
      const tall = 1 + clamp(drip.v / 1500, -0.34, 0.5);
      drip.tall += (tall - drip.tall) * (1 - Math.exp(-22 * dt));
      const drift = Math.sin(clock * 1.6 + i * 1.3) * 3.5 * k;
      drip.swayV += (70 * (drift - drip.sway) - 4.5 * drip.swayV) * dt;
      if (finger) {
        const near = Math.exp(-(((drip.x - finger.x) / (70 * k)) ** 2));
        drip.swayV += finger.push * near;
        drip.v += Math.abs(finger.push) * near;
      }
      drip.sway += drip.swayV * dt;

      // Enough custard at the end: the ball lets go and the strand snaps back.
      drip.wait -= dt * grown * (1 + Math.abs(speed) / 500);
      if (drip.wait < 0 && drip.y > drip.length * 0.55) {
        drip.wait = 1.1 + ((i * 0.37 + clock) % 1) * 1.8;
        letGo(drip.x + drip.sway, drip.y + drip.ball * 0.7, drip.swayV * 0.3, 90 + Math.max(0, drip.v), drip.ball * 0.72);
        drip.v = -5.5 * drip.length;
      }
    });

    // The swells on top: a row of springs, each pulled along by its neighbours.
    const swell = 15 * k * ramp(0, 0.15, risen);
    for (let i = 0; i < COLUMNS; i++) {
      const x = ((i / (COLUMNS - 1)) * width) / k;
      const lumps =
        0.6 * Math.sin(x * 0.024 + clock * 1.3) + 0.4 * Math.sin(x * 0.043 - clock * 1.9 + 2);
      const goal = swell * (1 + lumps * 0.6 - pull * 0.5);
      const here = crest[i]!;
      const sides = (crest[i - 1] ?? here) + (crest[i + 1] ?? here) - 2 * here;
      crestV[i]! += (60 * (goal - here) + 260 * sides - 5 * crestV[i]!) * dt;
      if (finger) crestV[i]! += finger.push * 0.6 * Math.exp(-(((x * k - finger.x) / (60 * k)) ** 2));
    }
    for (let i = 0; i < COLUMNS; i++) crest[i]! += crestV[i]! * dt;
    if (finger) finger.push = 0;

    const splashes: Drop[] = [];
    drops = drops.filter((drop) => {
      if (drop.landed) {
        drop.landed += dt;
        drop.y = floor;
        return drop.landed < 0.42;
      }
      drop.vy += 2500 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      if (drop.vy > 0 && drop.y > floor) {
        if (drop.r < 6 * k) return false;
        // It hits the bottom bar: flat, held for a moment, with bits thrown up.
        drop.landed = dt;
        for (const side of [-1, 1]) {
          splashes.push({ x: drop.x + side * drop.r, y: floor - 4, vx: side * 130 * k, vy: -430 * k, r: 4.5 * k, landed: 0 });
        }
      }
      return true;
    });
    for (const drop of splashes) if (drops.length < DROPS) drops.push(drop);
  };

  const wipe = () => {
    gl.scissor(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  const draw = (top: number, view: number, lift: number) => {
    gl.uniform1f(uniform.up, up - lift);
    drips.forEach((drip, i) => {
      dripData.set([drip.x, drip.y, drip.half, drip.ball], i * 4);
      ballData.set([drip.sway, 1 / Math.sqrt(drip.tall), drip.tall], i * 3);
    });
    // Unused strands sit far off to the side, where the shader skips them.
    for (let i = drips.length; i < DRIPS; i++) dripData.set([-1e4, 0, 0, 0], i * 4);
    dropData.fill(0);
    drops.forEach((drop, i) => {
      let wide = drop.r;
      let tall = drop.r;
      if (drop.landed) {
        const t = drop.landed / 0.42;
        const left = 1 - ramp(0.45, 1, t);
        wide *= (1 + 1.3 * Math.min(1, t * 7)) * left;
        tall *= 0.42 * left;
      } else {
        const stretch = 1 + clamp(Math.abs(drop.vy) / 2600, 0, 0.7);
        wide /= Math.sqrt(stretch);
        tall *= stretch;
      }
      dropData.set([drop.x, drop.y, wide, tall], i * 4);
    });
    gl.uniform4fv(uniform.drip, dripData);
    gl.uniform3fv(uniform.ball, ballData);
    gl.uniform4fv(uniform.drop, dropData);
    gl.uniform1fv(uniform.crest, crest);
    gl.uniform1f(uniform.time, clock);
    // Shade only the part of the canvas that is on the screen.
    wipe();
    const from = clamp(up - top, 0, height);
    const to = clamp(up - top + view, 0, height);
    gl.scissor(0, Math.floor((height - to) * sharp), canvas.width, Math.ceil((to - from) * sharp));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /**
   * Fewer pixels while frames come late and fewer pixels help. If they do not,
   * the pixels were not the reason (a phone saving power draws 30 a second), so
   * go back to sharp, or to the CSS custard when frames are too slow to look at.
   */
  const keepUp = (gap: number) => {
    if (settled) return false;
    beats.push(gap);
    // Frames this far apart hold the page up: do not sit through a second look.
    if (beats.filter((beat) => beat > 100).length >= 4) {
      stop();
      fail();
      return true;
    }
    // About a second's worth, or fewer when each one takes an age.
    const spent = beats.reduce((sum, beat) => sum + beat, 0);
    if (beats.length < 45 && (spent < 1500 || beats.length < 5)) return false;
    const middle = [...beats].sort((a, b) => a - b)[beats.length >> 1]!;
    beats.length = 0;
    if (middle < 21) {
      late = 0;
      return false;
    }
    if (late && middle > late * 0.85) {
      if (middle > 42) {
        stop();
        fail();
        return true;
      }
      settled = true;
      sharp = sharpest;
      measure();
      return false;
    }
    late = middle;
    if (sharp > 1) {
      sharp = Math.max(1, sharp * 0.75);
      measure();
    }
    return false;
  };

  /** How far below the seam anything reaches: past that, there is no custard. */
  const reach = () =>
    Math.max(
      10 * k, // the lip
      ...drips.map((drip) => drip.y + drip.ball * drip.tall),
      ...drops.map((drop) => drop.y + drop.r * 2),
    );

  const rest = () => {
    before = 0;
    beats.length = 0;
  };

  const tick = (now: number) => {
    frame = 0;
    // A detail view or the cookie question is in front: hold still behind it.
    if (document.querySelector("dialog:modal")) {
      rest();
      wake();
      return;
    }
    const view = innerHeight;
    let top = 0;
    // The last one that has started to arrive.
    const next = lastFirst.find((section) => {
      top = section.getBoundingClientRect().top;
      return top < view - 1; // not a fraction of a pixel of the one below
    });
    if (!next) return rest(); // asleep until the next scroll
    if (next !== scene) enter(next, top);
    else if (top + reach() <= 0) return rest(); // scrolled past all of it
    const gap = before ? now - before : 16;
    before = now;
    if (keepUp(gap)) return;
    const dt = Math.min(gap / 1000, 0.05);
    speed += ((lastTop - top) / Math.max(dt, 0.004) - speed) * 0.3;
    lastTop = top;

    let risen = 1 - top / view;
    if (next === sections[0]) {
      opening = Math.min(1, opening + dt / 1.8);
      risen = Math.min(risen, opening);
    } else opening = 1;
    // A short landscape screen (a phone on its side, a small window) has no room
    // under the seam for both the custard and the heading, so the whole shape
    // leaves over the top as the scene lands.
    const lift = width > view && view <= 600 ? 48 * k * ramp(0.74, 1, risen) : 0;
    const floor = view - (bar?.offsetHeight ?? 0) - top + lift;
    // Whole steps only, so the bounce is the same at 60 and 120 frames a second.
    spare += dt;
    for (; spare >= 1 / 120; spare -= 1 / 120) step(1 / 120, risen, floor);
    // All of it, ink and melted edges too, is above the screen: wipe the last
    // frame and sleep until a scroll brings it back.
    if (top + reach() + 12 * k <= lift) {
      wipe();
      return rest();
    }
    draw(top, view, lift);
    wake();
  };

  function wake() {
    if (!document.hidden) frame ||= requestAnimationFrame(tick);
  }
  const hide = () => {
    if (!document.hidden) return wake();
    cancelAnimationFrame(frame);
    frame = 0;
    rest();
  };
  const resize = () => {
    // Sized in lvh, so the phone's address bar coming and going changes neither.
    if (!scene || (canvas.clientWidth === width && canvas.clientHeight === height)) return;
    measure();
    plan();
    wake();
  };
  const poke = (event: PointerEvent) => {
    finger ??= { x: 0, push: 0 };
    finger.x = event.clientX;
    // Not every browser reports movement for a touch.
    finger.push = clamp(finger.push + (event.movementX || 0) * 9, -160, 160);
  };
  const lost = () => {
    stop();
    fail();
  };

  addEventListener("resize", resize);
  addEventListener("pointermove", poke, { passive: true });
  canvas.addEventListener("webglcontextlost", lost);
  let waiting = setTimeout(ready);

  /**
   * The driver builds the shader in the background, and finishes the job on the
   * first draw. So draw one pixel now, while the page is still, and start only
   * when that is through: the first scroll never waits for it.
   */
  function ready() {
    if (!gl) return;
    if (parallel && gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === false) {
      waiting = setTimeout(ready, 50);
      return;
    }
    if (!built(gl, program)) {
      stop();
      fail();
      return;
    }
    gl.useProgram(program);
    gl.enable(gl.SCISSOR_TEST);
    uniform = {
      size: at("uSize"),
      px: at("uPx"),
      up: at("uUp"),
      time: at("uTime"),
      k: at("uK"),
      drip: at("uDrip"),
      ball: at("uBall"),
      drop: at("uDrop"),
      crest: at("uCrest"),
    };
    gl.scissor(0, 0, 1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const drawn = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const through = () => {
      if (drawn && gl.getSyncParameter(drawn, gl.SYNC_STATUS) === gl.UNSIGNALED) {
        waiting = setTimeout(through, 50);
        return;
      }
      gl.deleteSync(drawn);
      addEventListener("scroll", wake, { passive: true });
      document.addEventListener("visibilitychange", hide);
      // Pour over the first scene too, if the visit starts at the top of it.
      if (sections[0]?.getBoundingClientRect().top === 0) opening = 0;
      wake();
    };
    waiting = setTimeout(through, 50);
  }

  function stop() {
    clearTimeout(waiting);
    cancelAnimationFrame(frame);
    removeEventListener("scroll", wake);
    document.removeEventListener("visibilitychange", hide);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", poke);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return stop;
}
