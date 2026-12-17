// Orthographic projection shared by the canvas and the static SVG.
export const colors = ['#1a3965', '#245393', '#3074c8', '#499bff', '#79c0ff', '#bce6ff'];
export const radii = [0.65, 0.75, 0.88, 1, 1.15, 1.38];
const { sin, cos, PI } = Math;
const tilt = -0.39;
const pitch = 0.34;
const radius = 115;

// Seeded positions keep the rings and dust stable across frames and reloads.
let seed = 127;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
const rings = Array.from({length: 1450}, () => {
  const band = random();
  const r = band < 0.65 ? 152 + random() * 18 : band < 0.93 ? 179 + random() * 9 : 202;
  return {r, phase: 2 * PI * random(), height: (random() - 0.5) * 4, light: random()};
});
const dust = Array.from({length: 240}, () => ({
  phase: 2 * PI * random(), r: 121 + random() * 81, light: random(),
}));

type Dot = (x: number, y: number, level: number) => void;

export function project(time: number, dot: Dot) {
  function plot(x: number, y: number, brightness: number) {
    dot(225 + x * cos(tilt) - y * sin(tilt), 170 + x * sin(tilt) + y * cos(tilt),
      Math.max(0, Math.min(5, Math.floor(brightness))));
  }

  for (const {phase, r, light} of dust) {
    const a = phase + time * 0.013;
    const x = r * cos(a), y = r * sin(a) * 0.75;
    if (x*x + y*y > radius*radius) plot(x, y, light ** 3 * 4);
  }

  // Latitude bands undulate as the sphere rotates. Only the front is visible.
  for (let row = 1; row < 59; row++) {
    const latitude = PI * row / 59;
    const count = Math.round(134 * sin(latitude));
    for (let i = 0; i < count; i++) {
      const a = 2 * PI * i / count + time * 0.105 + row * 0.021;
      const b = latitude + 0.105 * sin(latitude) * sin(3*a + 4*latitude + time*0.22);
      const y = cos(b), z = sin(b) * sin(a);
      const depth = z * cos(pitch) - y * sin(pitch);
      if (depth < 0) continue;
      const x = sin(b) * cos(a);
      const height = y * cos(pitch) + z * sin(pitch);
      const light = 2.45 - 1.55 * height - 1.1*x + 1.25*cos(8*b + 2*a) + (1-depth)**4;
      plot(x * radius, height * radius, light);
    }
  }

  for (const {r, phase, height, light} of rings) {
    const a = phase + time * 0.19 * (170 / r) ** 1.5;
    const x = r * cos(a), y = r * sin(a) * sin(pitch) + height;
    if (sin(a) < 0 && x*x + y*y < radius*radius) continue;
    plot(x, y, 1.3 + light * 3.8 + sin(a));
  }
}
