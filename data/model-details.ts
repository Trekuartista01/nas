/**
 * Per-model content for the model detail page (design: Frame 27764). Like data/model-showcase.ts,
 * none of this is in Supabase yet: move it into Admin → Modelet once the client approves the page.
 *
 * Every field is optional. Anything missing shows a visible [PLACEHOLDER] in its place, so the
 * page keeps the design's shape until the client sends the real copy, photos and videos.
 */
import { siteMedia } from "@/lib/supabase/config";

import type { Copy } from "@/lib/i18n";

/** The stage tabs, in the design's order (keys are the Albanian names). */
export const MODEL_VIEWS = ["ANASH", "PËRPARA", "PRAPA", "DETAJ", "KOKPITI"] as const;
export type ModelView = (typeof MODEL_VIEWS)[number];
/** Tab labels in both languages. */
export const MODEL_VIEW_LABEL: Record<ModelView, Copy> = {
  ANASH: { sq: "ANASH", en: "SIDE" },
  PËRPARA: { sq: "PËRPARA", en: "FRONT" },
  PRAPA: { sq: "PRAPA", en: "BACK" },
  DETAJ: { sq: "DETAJ", en: "DETAIL" },
  KOKPITI: { sq: "KOKPITI", en: "COCKPIT" },
};

export interface ModelFeature {
  /** Caption at the bottom left of the strip, e.g. "TFT FULL COLOR LCD SCREEN PANEL" (a heading: English only). */
  title: string;
  image?: string;
  /** Short muted loop instead of the photo (no audio). */
  video?: string;
  /** A normal photo (not a ~4:1 strip): fills the whole panel on every screen size. */
  fill?: boolean;
  /** object-position for a `fill` photo, e.g. "50% 55%". */
  position?: string;
}

export interface ModelDetails {
  /** One line under the specs strip, e.g. "SPORT CAFÉ HERITAGE, STREET SCRAMBLER SPIRIT." */
  tagline?: Copy;
  /** A photo per stage tab. "ANASH" falls back to the model's catalog photo / cut-out. */
  views?: Partial<Record<ModelView, string>>;
  /** The large full-width block under the tagline: a muted loop (preferred) or a photo. */
  media?: { video?: string; poster?: string; image?: string };
  /** The full-width strips after SPECS (the design has three). */
  features?: ModelFeature[];
  /** Full-screen stage photos + 360° video. Missing = SHOWCASE_STAGE (the shared studio set). */
  stage?: ModelStage;
}

const DETAIL = siteMedia("/detail-images/web");

/**
 * Stage photo from the client's ADV 125 studio set (Dec 2026, public/detail-images/NAS-ADV125-*;
 * WebP copies in detail-images/web/adv125/), one colour per model for now. The stage shows only the
 * side cut-out (no background; client, Dec 2026), so there are no view tabs. The catalog card keeps
 * its garage photo (models.image). The set's front cut-outs and dark side shots are unused for now.
 */
const adv125 = (colour: string): ModelDetails["views"] => ({
  ANASH: `${DETAIL}/adv125/${colour}-side-cutout.webp`,
});

const details: Record<string, ModelDetails> = {
  "nas-max-x-125": { views: adv125("nardo-grey") },
  "nas-max-x-200": { views: adv125("matt-green") },
  "nas-sky-5-125": { views: adv125("matt-black") },
  "nas-modeli": { views: adv125("matt-red") },
  "nas-modeli-2": { views: adv125("white") },
};

/**
 * Detail panels shown on every model until it has its own features (Dec 2026: Unsplash close-ups
 * sent by the client, public/detail-images/web/detail-*.webp; they show other brands' bikes, e.g. a
 * Royal Enfield headlight and Öhlins brakes, so replace them per model with NAS shots). Captions are
 * placeholders until the client names the features. The earlier Zontes strips (keyless.webp, …) are unused.
 */
export const DEFAULT_FEATURES: ModelFeature[] = [
  { title: "[FEATURE · HEADLIGHT]", image: `${DETAIL}/detail-headlight.webp`, fill: true, position: "60% 42%" },
  { title: "[FEATURE · DASHBOARD]", image: `${DETAIL}/detail-dashboard.webp`, fill: true, position: "35% 50%" },
  { title: "[FEATURE · HANDLEBAR CONTROLS]", image: `${DETAIL}/detail-controls-top.webp`, fill: true, position: "50% 60%" },
  { title: "[FEATURE · BRAKES]", image: `${DETAIL}/detail-brakes.webp`, fill: true, position: "40% 50%" },
];

/** TEMP media block (above SPECS) on every model until it has its own photo or video. Same Zontes caveat. */
export const DEFAULT_MEDIA: NonNullable<ModelDetails["media"]> = { image: `${DETAIL}/showcase.webp` };

/**
 * TEMP photos for the three "You may also like" cards, in the design's order (Frame 27764), shown on
 * every model page until the models have their own lifestyle shots. They show other brands' bikes
 * (Unsplash; originals in public/detail-images).
 */
export const DEFAULT_RELATED_IMAGES = [`${DETAIL}/related-1.webp`, `${DETAIL}/related-2.webp`, `${DETAIL}/related-3.webp`];

/** One photo on the full-screen stage. `srcSet` lets the browser pick the 1600 or 3200 copy (2.4:1). */
export interface StageImage {
  src: string;
  srcSet?: string;
  /** What the photo shows, for the alt text, e.g. "front, three-quarter left". */
  alt: string;
}

/** A tab of the stage panel: one or more photos, stepped through with the arrows. */
export interface StageView {
  label: string;
  images: StageImage[];
}

/** The model page stage: photo tabs plus the 360° turntable video as the last tab. */
export interface ModelStage {
  views: StageView[];
  video?: { src: string; poster?: string };
}

const SHOW = siteMedia("/showcase-images/web");
const shot = (name: string, alt: string): StageImage => ({
  src: `${SHOW}/${name}-3200.webp`,
  srcSet: `${SHOW}/${name}-1600.webp 1600w, ${SHOW}/${name}-3200.webp 3200w`,
  alt,
});
const crop = (name: string, alt: string): StageImage => ({ src: `${SHOW}/${name}.webp`, alt });

/**
 * The client's studio turntable set (Dec 2026, public/showcase-images; web copies by
 * scripts/showcase-images.mjs). It shows ONE green scooter and is used on every model page until
 * each model has its own set: then give that model `stage` in `details` above.
 * DETAIL = crops of the same photos (the set has no close-ups yet).
 */
export const SHOWCASE_STAGE: ModelStage = {
  views: [
    { label: "SIDE", images: [shot("side-left", "left side"), shot("side-right", "right side")] },
    { label: "FRONT", images: [shot("front", "front"), shot("front-left", "front, three-quarter left"), shot("front-right", "front, three-quarter right")] },
    { label: "BACK", images: [shot("back", "back"), shot("back-left", "back, three-quarter left"), shot("back-right", "back, three-quarter right")] },
    {
      label: "DETAIL",
      images: [crop("detail-headlight", "headlights"), crop("detail-front-wheel", "front wheel and brake"), crop("detail-rear", "tail light and number plate")],
    },
  ],
  video: { src: siteMedia("/videos/showcase-360-wide.mp4"), poster: siteMedia("/videos/showcase-360-wide-poster.jpg") },
};

export function getModelStage(slug: string): ModelStage {
  return details[slug]?.stage ?? SHOWCASE_STAGE;
}

export function getModelDetails(slug: string): ModelDetails {
  return details[slug] ?? {};
}
