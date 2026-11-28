import { webkit } from "playwright-core";
import fs from "node:fs";
import sharp from "sharp";
import { serve } from "./server.mjs";
const shots = JSON.parse(process.argv[2]);
const s = await serve();
const b = await webkit.launch();
for (const [name, params] of Object.entries(shots)) {
  const w = +(params.w || 2400), h = +(params.h || 1000);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", e => console.log("err:", e.message));
  await p.goto("http://localhost:4789/render.html?" + new URLSearchParams(params));
  await p.waitForFunction(() => window.__ready || window.__err, null, { timeout: 240000 });
  const err = await p.evaluate(() => window.__err);
  if (err) { console.log(name, err); continue; }
  const d = await p.evaluate(() => window.__png);
  console.log(name, "floorY", await p.evaluate(() => window.__floorY));
  fs.writeFileSync(`${name}.png`, Buffer.from(d.split(",")[1], "base64"));
  // preview over the site's ground
  const flat = await sharp({ create: { width: w, height: h, channels: 4, background: "#16080c" } })
    .composite([{ input: `${name}.png` }]).png().toBuffer();
  await sharp(flat).resize(1200).png().toFile(`${name}-preview.png`);
  console.log("ok", name);
  await p.close();
}
await b.close(); s.close();
