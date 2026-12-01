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
}

const DETAIL = siteMedia("/detail-images/web");

/**
 * Stage views from the client's ADV 125 studio set (Dec 2026, public/detail-images/NAS-ADV125-*;
 * WebP copies in detail-images/web/adv125/). One colour per model for now. There is no rear shot in
 * the set: PRAPA uses the angled side cut-out (it shows the tail) and DETAJ the dark studio side shot
 * until the client sends real rear / detail / cockpit photos. ANASH stays the catalog photo.
 */
const adv125 = (colour: string): ModelDetails["views"] => ({
  PËRPARA: `${DETAIL}/adv125/${colour}-front-cutout.webp`,
  PRAPA: `${DETAIL}/adv125/${colour}-side-cutout.webp`,
  DETAJ: `${DETAIL}/adv125/${colour}-side-dark.webp`,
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

export function getModelDetails(slug: string): ModelDetails {
  return details[slug] ?? {};
}
