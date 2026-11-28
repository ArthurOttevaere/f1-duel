# The car teaser render

`web/public/home/car-teaser.webp` (2400 px) and `car-teaser-1200.webp` are
rendered here, from a real 3D model, by three.js in headless WebKit — the
home hero shows the still, never the model (DESIGN §6.3).

**Source model.** "2027 Formula 1 Car" by Abu Saif (Sketchfab
`abuhossain844`), **CC BY 4.0** —
<https://sketchfab.com/3d-models/2027-formula-1-car-900b2d93db1b4fd7bfce436067e25287>.
Credited on `/contact` (title, author, source, licence, and that it was
changed). The FBX is 45 MB and 2.2 M triangles, so it is **not committed**:
download it from Sketchfab (needs an account) and point `CAR_MODEL` at it.

**What the rig changes.** Every material is replaced: glossy black clearcoat
for the bodywork, satin carbon, matte rubber for the tyres (the model's
"Powder Coat (Yellow)" — the whole tyre, not a stripe), dark metal for the
rims, the red LED left lit as the rain light. The model has no textures, so
there is no livery and no mark to hide. Light: a wall of red behind
(`rim`), a red light above (`rim2`), a soft white top light (`top`), a faint
red kick low in front (`kick`), and a soft-shadow sun onto a shadow-only floor
— the background is transparent. The `mirror=1` mode (the car mirrored in 3D)
was tried for the reflection and dropped: at this camera height and opacity
the flip is indistinguishable and far simpler. If the crop's aspect ratio
changes, update `RATIO` in `HeroReveal.tsx` and the pins' positions.

Two passes with identical framing — the car with its floor shadow, and the
car alone (`shadow=0`) for the reflection — then `crop.cjs` flips the car-only
pass about the tyres' contact line, fades it (32% → 0 over 260px), blurs it a
little, puts the car over it, trims and writes both WebP sizes. The site's
black is the floor; nothing else is drawn under the car.

```bash
npm install
P='"w":"2800","h":"1400","el":"11","kick":"0.35","rim":"4.5","rim2":"1.2","top":"1.6","fill":"1.06"'
CAR_MODEL=~/Downloads/source/333.fbx node render.mjs "{\"final\":{$P,\"shadow\":\"0.85\"},\"caronly\":{$P,\"shadow\":\"0\"}}"
node crop.cjs   # composites the reflection, trims, writes both WebP sizes
cp car-teaser.webp car-teaser-1200.webp ../../web/public/home/
```

Parameters (query string of `render.html`): `el` camera elevation in degrees
(11 — "a little from above"), `az` azimuth (0 = strict profile, nose left),
`fov`, `fill` (framing), `exp` exposure, `tm=aces` for ACES instead of
Neutral tone mapping (ACES turned the red reflections salmon), and the four
light intensities above.
