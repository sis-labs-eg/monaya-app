// Dependency-free PNG icon generator: pink rounded square with a white heart + star.
import zlib from 'node:zlib';
import fs from 'node:fs';

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let o = 0;
  for (let y = 0; y < size; y++) {
    raw[o++] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y, size);
      raw[o++] = r; raw[o++] = g; raw[o++] = b; raw[o++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const pink = hex('#ff7eb3');
const deep = hex('#e0447d');
const light = hex('#ffd0e2');
const white = [255, 255, 255];

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// heart: (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0
function inHeart(x, y) {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

function star(x, y) {
  // five-point star: angle based radius
  const ang = Math.atan2(y, x) + Math.PI / 2;
  const r = Math.hypot(x, y);
  const k = Math.abs(((ang * 5) / (Math.PI * 2)) % 1 - 0.5) * 2; // 0..1
  return r < 0.32 + 0.24 * k;
}

function make(size) {
  const S = 3; // supersample
  return png(size, (px, py) => {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < S; sy++) {
      for (let sx = 0; sx < S; sx++) {
        const x = (px + (sx + 0.5) / S) / size;
        const y = (py + (sy + 0.5) / S) / size;
        // rounded square mask
        const rad = 0.22;
        const dx = Math.max(0, Math.abs(x - 0.5) - (0.5 - rad));
        const dy = Math.max(0, Math.abs(y - 0.5) - (0.5 - rad));
        const outside = Math.hypot(dx, dy) - rad;
        if (outside > 0) continue;
        let col = mix(pink, deep, (x + y) / 2);
        // soft white halo
        const hx = (x - 0.5) / 0.42;
        const hy = (0.53 - y) / 0.42;
        if (inHeart(hx, hy)) {
          col = white;
        } else {
          const sx0 = (x - 0.5) / 0.16;
          const sy0 = (y - 0.2) / 0.16;
          if (star(sx0, sy0)) col = light;
        }
        r += col[0]; g += col[1]; b += col[2]; a += 255;
      }
    }
    const n = S * S;
    const cov = a / 255;
    if (cov === 0) return [0, 0, 0, 0];
    return [Math.round(r / cov), Math.round(g / cov), Math.round(b / cov), Math.round((a / n))];
  });
}

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/icon-512.png', make(512));
fs.writeFileSync('public/icon-192.png', make(192));
console.log('icons written');
