// Original PackList suitcase + checkmark icon rendered via pure Node zlib PNG (zero dependencies).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax, pay = py - ay;
  const bax = bx - ax, bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function mixColor(bg, fg, alpha) {
  const a = clamp(alpha, 0, 1);
  return [
    Math.round(bg[0] * (1 - a) + fg[0] * a),
    Math.round(bg[1] * (1 - a) + fg[1] * a),
    Math.round(bg[2] * (1 - a) + fg[2] * a)
  ];
}

function renderIcon(size) {
  const bg = [0x2f, 0x5d, 0x4e]; // deep calm sage
  const fg = [0xf6, 0xf4, 0xef]; // warm paper off-white
  const accent = [0xc9, 0xdf, 0xd4]; // soft mist highlight
  const aa = 1.4 / size;
  const stroke = 0.052;
  const raw = Buffer.alloc((size * 3 + 1) * size);

  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    raw[row] = 0;
    const py = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) / size;
      let col = bg;

      // Suitcase body outline (rounded rectangle)
      const bodyDist = Math.abs(sdRoundedBox(px, py, 0.5, 0.555, 0.295, 0.225, 0.07)) - stroke * 0.5;
      const bodyCov = clamp(0.5 - bodyDist / aa, 0, 1);

      // Subtle inner horizontal band on suitcase
      const handleOuter = sdRoundedBox(px, py, 0.5, 0.285, 0.115, 0.068, 0.036);
      const handleDist = py < 0.34 ? Math.abs(handleOuter) - stroke * 0.45 : 1;
      const handleCov = clamp(0.5 - handleDist / aa, 0, 1);

      // Crisp checkmark centered inside suitcase
      const c1 = sdSegment(px, py, 0.39, 0.56, 0.47, 0.64) - stroke * 0.52;
      const c2 = sdSegment(px, py, 0.47, 0.64, 0.62, 0.475) - stroke * 0.52;
      const checkCov = clamp(0.5 - Math.min(c1, c2) / aa, 0, 1);

      // Tiny corner luggage feet
      const footL = sdRoundedBox(px, py, 0.33, 0.805, 0.025, 0.022, 0.01);
      const footR = sdRoundedBox(px, py, 0.67, 0.805, 0.025, 0.022, 0.01);
      const footCov = clamp(0.5 - Math.min(footL, footR) / aa, 0, 1);

      // Inner subtle card tint behind checkmark
      const fillDist = sdRoundedBox(px, py, 0.5, 0.555, 0.268, 0.198, 0.05);
      const fillCov = clamp(0.5 - fillDist / aa, 0, 1) * 0.09;

      if (fillCov > 0) col = mixColor(col, accent, fillCov);
      const outlineCov = Math.max(bodyCov, handleCov, footCov);
      if (outlineCov > 0) col = mixColor(col, fg, outlineCov);
      if (checkCov > 0) col = mixColor(col, fg, checkCov);

      const idx = row + 1 + x * 3;
      raw[idx] = col[0];
      raw[idx + 1] = col[1];
      raw[idx + 2] = col[2];
    }
  }

  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(size), number(size), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

mkdirSync('icons', { recursive: true });
for (const size of [180, 192, 512]) {
  writeFileSync('icons/app-' + size + '.png', renderIcon(size));
}
console.log('Generated PackList icons: 180, 192, 512');
