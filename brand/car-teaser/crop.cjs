// Composites the car over a faint reflection of itself, trims, and writes the
// two WebP sizes the site serves.
//
// The reflection is the car-only pass (shadow off) flipped about the tyres'
// contact line, faded down from it and softened — a satin floor, not a
// mirror. A true planar reflection (the car mirrored in 3D) was tried and
// is not worth it at this camera height and this opacity.
const sharp = require("sharp");
const fs = require("fs");
const STRENGTH = 0.32; // opacity at the contact line
const FADE = 260; // px over which it fades out

(async () => {
  const car = await sharp("caronly.png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = car.info;
  // The contact line: the lowest row the car itself (not its shadow) reaches.
  let contact = 0;
  for (let y = H - 1; y >= 0 && !contact; y--)
    for (let x = 0; x < W; x += 2) if (car.data[(y * W + x) * 4 + 3] > 200) { contact = y; break; }
  const out = Buffer.alloc(W * H * 4);
  for (let y = contact; y < H; y++) {
    const src = 2 * contact - y;
    if (src < 0) break;
    const k = STRENGTH * Math.pow(Math.max(0, 1 - (y - contact) / FADE), 2);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, j = (src * W + x) * 4;
      out[i] = car.data[j]; out[i + 1] = car.data[j + 1]; out[i + 2] = car.data[j + 2];
      out[i + 3] = car.data[j + 3] * k;
    }
  }
  const reflection = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).blur(2.5).png().toBuffer();
  const full = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: reflection }, { input: "final.png" }]).png().toBuffer();

  const { info: t } = await sharp(full).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const pad = 24;
  const left = Math.max(0, -t.trimOffsetLeft - pad), top = Math.max(0, -t.trimOffsetTop - pad);
  const w = Math.min(W - left, t.width + pad * 2), h = Math.min(H - top, t.height + pad * 2);
  const crop = await sharp(full).extract({ left, top, width: w, height: h }).png().toBuffer();
  for (const [size, file] of [[2400, "car-teaser.webp"], [1200, "car-teaser-1200.webp"]])
    await sharp(crop).resize(size).webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(file);
  console.log({ contact, w, h, ratio: `${w} / ${h}`, contactInCrop: ((contact - top) / h).toFixed(3),
    big: fs.statSync("car-teaser.webp").size, small: fs.statSync("car-teaser-1200.webp").size });
  const bg = await sharp({ create: { width: w, height: h, channels: 4, background: "#0a0b10" } })
    .composite([{ input: crop }]).png().toBuffer();
  await sharp(bg).resize(1400).toFile("preview.png");
})();
