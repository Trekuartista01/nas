/** Homepage content blocks. Future admin data (BannerManager etc.). */
import { siteMedia } from "@/lib/supabase/config";
import type { CategoryCardItem } from "@/components/ui/CategoryCards";
import type { VehicleType } from "@/data/models";
import { slugify } from "@/lib/format";

export interface HeroSlide {
  start: number; // seconds into the hero video where this shot begins
  label: string;
}

/** Hero video (Nov 2026: hero-video.mp4, 10s; the old hero.mp4 is kept). Shot cut points: the old Banner only, the NAS hero ignores them. */
export const heroVideo = {
  src: siteMedia("/videos/hero-video.mp4"),
  poster: siteMedia("/videos/hero-poster.jpg"),
  duration: 10,
  slides: [
    { start: 0, label: "Scooter in the city" },
    { start: 2.875, label: "Adventure on the road" },
    { start: 5.0, label: "Sport in the mountains" },
    { start: 7.0, label: "ATV off-road" },
  ] satisfies HeroSlide[],
};

/** Find your vehicle card: a category card plus the model type it counts and its cut-out bike. */
export interface VehicleCategory extends CategoryCardItem {
  type: VehicleType;
  /** Giant outlined word behind the bike. */
  word: string;
  /** Transparent bike image. TEMP cut-outs made from the photos below; replace with studio cut-outs. */
  cutout?: string;
  /**
   * Scroll-section clip: the bike riding in from the right and ending on the left (16:9, no audio).
   * Scroll scrubs it, so encode all-keyframe (see VehicleScroll). Until it exists the cut-out slides.
   */
  video?: string;
  /** First frame of the video, shown while it loads. */
  poster?: string;
}

export const vehicleCategories: VehicleCategory[] = [
  {
    num: "01",
    title: "SPORT BIKES",
    count: "[XX] MODELE",
    description: "Naked, sport and touring — from 125cc up to [XXX]cc.",
    photoLabel: "[MOTORCYCLE PHOTO]",
    image: siteMedia("/images/nas-cat-nas-sport.jpg"),
    type: "sport",
    word: "SPORT",
    cutout: siteMedia("/images/nas-cat-nas-sport-cutout.webp"),
    href: "/models?category=sport",
  },
  {
    num: "02",
    title: "DIRT BIKES",
    count: "[XX] MODELE",
    description: "Enduro and motocross — for off-road, trails and tracks.",
    photoLabel: "[FOTO DIRT BIKE]",
    image: siteMedia("/images/nas-cat-nas-dirt.jpg"),
    type: "dirt",
    word: "DIRT",
    cutout: siteMedia("/images/nas-cat-nas-dirt-cutout.webp"),
    href: "/models?category=dirt",
  },
  {
    num: "03",
    title: "SCOOTERS",
    count: "[XX] MODELE",
    description: "For the city: 50cc without an A licence, maxi-scooters up to 350cc.",
    photoLabel: "[SCOOTER PHOTO]",
    image: siteMedia("/images/nas-model-nas-max-x-125.jpg"),
    href: "/models?category=scooters",
    type: "scooter",
    word: "SCOOTER",
    cutout: siteMedia("/images/nas-model-nas-max-x-125-cutout.webp"),
  },
  // ATVs removed from the catalog (Nov 2026).
];

export const accessoryCategories: CategoryCardItem[] = [
  {
    num: "01",
    title: "HELMETS",
    count: "[XX] PRODUKTE",
    description: "Full-face, modular and open-face — all certified.",
    photoLabel: "[HELMET PHOTO]",
    image: siteMedia("/images/nas-acc-helmets.jpg"),
    href: "/accessories?category=helmets",
  },
  {
    num: "02",
    title: "APPAREL",
    count: "[XX] PRODUKTE",
    description: "Jackets, trousers and suits with armour.",
    photoLabel: "[JACKET PHOTO]",
    image: siteMedia("/images/nas-acc-apparel.jpg"),
    href: "/accessories?category=clothing",
  },
  {
    num: "03",
    title: "GLOVES & BOOTS",
    count: "[XX] PRODUKTE",
    description: "Gloves and boots for summer, winter and off-road.",
    photoLabel: "[GLOVES PHOTO]",
    image: siteMedia("/images/nas-acc-gloves-boots.jpg"),
    href: "/accessories?category=gloves-boots",
  },
  {
    num: "04",
    title: "BIKE PARTS",
    count: "[XX] PRODUKTE",
    description: "Top cases, bags, locks, covers and genuine parts.",
    photoLabel: "[ACCESSORIES PHOTO]",
    image: siteMedia("/images/nas-acc-parts.jpg"),
    href: "/accessories?category=parts",
  },
];

/** NAS World tiles — photos from the dealer Instagram, titles still placeholders. */
export const worldTiles = {
  feature: { tag: "EVENT · [DATE]", title: "RIDE-OUT: PEJA → RUGOVA", text: "Join the community. Free registration.", image: siteMedia("/images/nas-world-ride-out.jpg") },
  small: [
    { tag: "NEWS", title: "Unboxing: QJMOTOR has arrived", image: siteMedia("/images/nas-world-qj-unboxing.jpg") },
    { tag: "NEW MODEL", title: "ZONTES 703 RR", image: siteMedia("/images/nas-world-new-model.jpg") },
    { tag: "TIPS", title: "[Get your bike ready for winter]", image: siteMedia("/images/nas-world-tips.jpg") },
  ],
};

export const tickerItems = [
  "FREE TEST RIDES",
  "FINANCING IN INSTALMENTS",
  "AUTHORISED SERVICE",
  "GENUINE PARTS",
  "PEJA, KOSOVO",
];

/** Address of a brand page: /brands/<slug>. Derived from the name (brands have no slug field). */
export const brandSlug = (name: string) => slugify(name);

export interface Brand {
  name: string;
  /** Optional logo in /public/images/brands/. Until it arrives, the name is set as a wordmark. */
  logo?: string;
}

/** Every brand NAS sells (from the current catalog). Confirm the full list with the client. */
export const brands: Brand[] = [
  { name: "NAS" },
  { name: "QJMOTOR" },
  { name: "ZONTES" },
  { name: "MRZ" },
  { name: "DAZZLE" },
];
