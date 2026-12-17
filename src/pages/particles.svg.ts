import { colors, radii, scatter } from '../lib/particles';

export function GET() {
  const paths = colors.map(() => '');
  for (const {x, y, level} of scatter(1000, 430)) {
    paths[level] += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h.01';
  }
  const dots = paths.map((path, i) =>
    `<path stroke="${colors[i]}" stroke-width="${radii[i] * 2}" d="${path}"/>`
  ).join('');
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 430" stroke-linecap="round">${dots}</svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } });
}
