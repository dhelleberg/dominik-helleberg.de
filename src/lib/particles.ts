export const colors = ['#24538a', '#387cc7', '#519bf1', '#79bcff', '#c4e3ff'];
export const radii = [0.55, 0.75, 0.9, 1.15, 1.5];

export interface Point { x: number; y: number }

export function scatter(width: number, height: number) {
  // A fixed seed also gives the no-script illustration the same distribution.
  let seed = 127;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const count = Math.min(1400, Math.round(width * height / 350));
  return Array.from({length: count}, () => {
    const level = Math.floor(random() ** 2.4 * colors.length);
    const speed = 5 + random() * 10 + level * 2;
    const angle = 2 * Math.PI * random();
    return {
      x: random() * width, y: random() * height,
      driftX: speed * Math.cos(angle), driftY: speed * Math.sin(angle),
      dx: 0, dy: 0, vx: 0, vy: 0,
      spin: 1.02 + random() * 1.38, level,
    };
  });
}

type Particle = ReturnType<typeof scatter>[number];

export function advance(p: Particle, dt: number, width: number, height: number, pointer?: Point) {
  // Keep the underlying drift independent from the local gravitational deflection.
  p.x += p.driftX * dt;
  p.y += p.driftY * dt;
  if (p.x < 0 || p.x >= width || p.y < 0 || p.y >= height) {
    p.x = (p.x + width) % width;
    p.y = (p.y + height) % height;
    p.dx = p.dy = p.vx = p.vy = 0;
  }

  let pull = 0;
  if (pointer) {
    const x = pointer.x - p.x - p.dx;
    const y = pointer.y - p.y - p.dy;
    const r2 = x*x + y*y;
    const range = Math.min(245, width * 0.5, height * 0.65);
    if (r2 < range * range) {
      // Soften the force near the centre. Tangential motion keeps particles in orbit.
      pull = (1 - r2 / (range * range)) ** 2;
      const gravity = 24e6 * pull / (r2 + 6000) ** 1.5;
      const tangential = p.spin * Math.sqrt(gravity) * 2.6 * pull;
      p.vx += (x * gravity - y * tangential) * dt;
      p.vy += (y * gravity + x * tangential) * dt;
    }
  }

  // A damped spring releases the particles back into the drifting field.
  const spring = 16 - 12 * pull;
  const drag = Math.exp(-(7 - 4.4 * pull) * dt);
  p.vx = (p.vx - p.dx * spring * dt) * drag;
  p.vy = (p.vy - p.dy * spring * dt) * drag;
  p.dx += p.vx * dt;
  p.dy += p.vy * dt;
}
