/**
 * Web copies of the client's studio turntable set (Dec 2026, public/showcase-images/DSC000xx.JPG,
 * 3936 x 2624, a green NAS scooter on a white cyclorama) for the model page stage
 * (components/catalog/ProductStage.tsx, data in data/model-details.ts → SHOWCASE_STAGE):
 *   public/showcase-images/DSC000xx.JPG -> showcase-images/web/<view>-{1600,3200}.webp
 *
 * The stage is full screen (object-cover). A 3:2 photo on a wide screen is cropped top and bottom, which
 * looked too zoomed in (client, Dec 14 2026), so each photo is first WIDENED to 2.4:1: the plain backdrop
 * is continued sideways from the photo's edge column (median-filtered so thin lines like the turntable
 * cable don't streak), and the photo's own edges fade into it. On screens up to 2.4:1 the whole bike
 * then shows with no visible crop.
 *
 * The 360° video gets the same treatment, zoomed out more (the bike fills more of its frame): the dark
 * band at the top is trimmed, the clip is shrunk to 1612 x 790 on a 2592 x 1080 (2.4:1) canvas, sitting on
 * the bottom edge, and the backdrop around it is the clip's own left/right edge strips stretched and blurred
 * (not the whole frame: that smeared the bike into it); the clip's left, right and top edges fade in:
 *   ffmpeg -i public/showcase-images/hf_*.mp4 -an -filter_complex "[0]crop=1920:940:0:140,split=3[a][b][c];
 *     [a]crop=24:ih:4:0,scale=1296:1080,boxblur=40:3[l];[b]crop=24:ih:iw-28:0,scale=1296:1080,boxblur=40:3[r];
 *     [l][r]hstack,boxblur=80:2[bg];[c]scale=1612:790,format=yuva420p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':
 *     a='255*min(1\,min(min(X\,W-1-X)\,Y)/160)'[fg];[bg][fg]overlay=490:290,format=yuv420p"
 *     -c:v libx264 -crf 24 -preset slow -movflags +faststart public/videos/showcase-360-wide.mp4
 *   ffmpeg -i public/videos/showcase-360-wide.mp4 -frames:v 1 -vf scale=1600:-2 public/videos/showcase-360-wide-poster.jpg
 * Then upload with `node scripts/upload-media.mjs`.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "public/showcase-images";
const OUT = `${SRC}/web`;
/** Target width:height after widening. */
const RATIO = 2.4;
/** Width (px, full size) of the fade from the photo into the added backdrop. */
const FEATHER = 260;

/** Source file → view name (the order the turntable was shot in). */
const FILES = {
  DSC00061: "back",
  DSC00062: "back-left",
  DSC00063: "side-left",
  DSC00064: "front-left",
  DSC00065: "front",
  DSC00066: "front-right",
  DSC00067: "side-right",
  DSC00068: "back-right",
};

/** One side of added backdrop: a column near the edge, cleaned of thin lines, stretched to `width`. */
async function sideFill(photo, x, width, height) {
  const column = await sharp(photo).extract({ left: x, top: 0, width: 1, height }).resize({ width: 41, height, fit: "fill" }).median(31).toBuffer();
  return sharp(column).resize({ width, height, fit: "fill" }).blur(6).png().toBuffer();
}

async function widen(file) {
  const photo = await sharp(file).rotate().toBuffer();
  const { width: W, height: H } = await sharp(photo).metadata();
  const add = Math.round((H * RATIO - W) / 2);

  // Alpha mask that fades the photo's left and right edges.
  const mask = Buffer.alloc(W * H);
  for (let x = 0; x < W; x++) {
    const a = Math.round(255 * Math.min(1, Math.min(x, W - 1 - x) / FEATHER));
    for (let y = 0; y < H; y++) mask[y * W + x] = a;
  }
  const faded = await sharp(photo).joinChannel(mask, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();

  return sharp({ create: { width: W + 2 * add, height: H, channels: 3, background: "#e6e6e6" } })
    .composite([
      { input: await sideFill(photo, 6, add + FEATHER, H), left: 0, top: 0 },
      { input: await sideFill(photo, W - 7, add + FEATHER, H), left: add + W - FEATHER, top: 0 },
      { input: faded, left: add, top: 0 },
    ])
    .png()
    .toBuffer();
}

await mkdir(OUT, { recursive: true });
for (const [file, view] of Object.entries(FILES)) {
  const wide = await widen(`${SRC}/${file}.JPG`);
  for (const width of [1600, 3200]) {
    await sharp(wide).resize({ width }).webp({ quality: width > 2000 ? 72 : 78 }).toFile(`${OUT}/${view}-${width}.webp`);
  }
  console.log(view);
}

/**
 * The set has no close-ups, so the DETAIL tab shows 16:9 crops cut from the full-size originals
 * (sharp enough full screen up to ~1600px wide). Replace with real detail shots when they arrive.
 */
const DETAILS = {
  "detail-headlight": { file: "DSC00065", left: 1168, top: 960, width: 1600, height: 900 },
  "detail-front-wheel": { file: "DSC00063", left: 282, top: 1387, width: 1600, height: 900 },
  "detail-rear": { file: "DSC00061", left: 1168, top: 1124, width: 1600, height: 900 },
};
for (const [name, { file, ...crop }] of Object.entries(DETAILS)) {
  await sharp(`${SRC}/${file}.JPG`).rotate().extract(crop).webp({ quality: 80 }).toFile(`${OUT}/${name}.webp`);
  console.log(name);
}
