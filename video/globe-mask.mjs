// Which dots of the globe (globe.js) lie on land: one bit per point of the same Fibonacci lattice, as base64.
// Coastlines: Natural Earth 1:50m (public domain), through the world-atlas package.
//   npm i --no-save world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1 && node video/globe-mask.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(process.env.MASK_DEPS ? process.env.MASK_DEPS + '/' : import.meta.url);
const { feature } = require('topojson-client');
const { geoContains } = await import(require.resolve('d3-geo').replace(/dist.*$/, 'src/index.js'));
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);
// One polygon at a time, with a box around it, so the 50m map stays quick.
const polys = (land.features || [land]).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).map((c) => {
  const lon = c[0].map((p) => p[0]), lat = c[0].map((p) => p[1]);
  return { g: { type: 'Polygon', coordinates: c }, box: [Math.min(...lon), Math.max(...lon), Math.min(...lat), Math.max(...lat)] };
});
const COUNT = 20000, golden = Math.PI * (3 - Math.sqrt(5)), bits = new Uint8Array(COUNT / 8);
let n = 0;
for (let i = 0; i < COUNT; i++) {
  const y = 1 - (i / (COUNT - 1)) * 2, th = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  // globe.js puts longitude l at angle -l around the y axis: x = cos(lat)cos(l), z = -cos(lat)sin(l).
  let lon = (-th * 180) / Math.PI; lon = ((((lon + 180) % 360) + 360) % 360) - 180;
  if (lat < -58) continue; // without Antarctica, which is only a white rim at this tilt
  if (polys.some((p) => lon >= p.box[0] && lon <= p.box[1] && lat >= p.box[2] && lat <= p.box[3] && geoContains(p.g, [lon, lat]))) { bits[i >> 3] |= 1 << (i & 7); n++; }
}
console.error(n, 'of', COUNT, 'points on land');
console.log(Buffer.from(bits).toString('base64'));
