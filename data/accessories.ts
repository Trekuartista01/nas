/**
 * Local accessories catalog for Milestone 1. Shaped like the future Supabase `accessories` table.
 *
 * EVERYTHING here is placeholder until the client sends the real product list:
 * brands, product names, specs and colours are bracketed or "--", prices are DEMO,
 * and every product reuses its category photo from the homepage "Gear up" cards.
 */
import { siteMedia } from "@/lib/supabase/config";
import { isPlaceholder } from "@/data/business";
import { buildIndex, type SearchIndex } from "@/lib/search";

export type AccessoryCategory = "kaska" | "veshje" | "doreza-cizme" | "pjese";

export interface AccessorySpec {
  value: string;
  unit?: string;
  label: string;
}

export interface AccessoryColour {
  name: string;
  hex: string;
}

export interface Accessory {
  slug: string;
  brand: string;
  name: string;
  category: AccessoryCategory;
  price: number;
  isNew: boolean;
  image?: string;
  /** Transparent cut-out photo: shown whole (contain), no fade mask. */
  cutout?: boolean;
  /** Search synonym groups (data/synonyms.ts). Category and "new" groups are added automatically. */
  tags: string[];
  /** Short line under the name on the card (sizes, fit, …). */
  meta: string;
  specs: AccessorySpec[];
  colours: AccessoryColour[];
}

export const ACCESSORY_CATEGORY_LABEL: Record<AccessoryCategory, string> = {
  kaska: "Helmets",
  veshje: "Clothing",
  "doreza-cizme": "Gloves & boots",
  pjese: "Parts & accessories",
};

/** Big outlined word behind the product on the detail page (English, like the brand headlines). */
export const ACCESSORY_CATEGORY_WORD: Record<AccessoryCategory, string> = {
  kaska: "HELMET",
  veshje: "APPAREL",
  "doreza-cizme": "GEAR",
  pjese: "PARTS",
};

const photo: Record<AccessoryCategory, string> = {
  kaska: siteMedia("/images/nas-acc-helmets.jpg"),
  veshje: siteMedia("/images/nas-acc-apparel.jpg"),
  "doreza-cizme": siteMedia("/images/nas-acc-gloves-boots.jpg"),
  pjese: siteMedia("/images/nas-acc-parts.jpg"),
};

const specsFor: Record<AccessoryCategory, AccessorySpec[]> = {
  kaska: [
    { value: "--", unit: "g", label: "WEIGHT" },
    { value: "[ECE]", label: "CERTIFICATION" },
    { value: "[XS–XXL]", label: "SIZES" },
    { value: "--", label: "MATERIAL" },
  ],
  veshje: [
    { value: "--", label: "MATERIAL" },
    { value: "[CE]", label: "ARMOUR" },
    { value: "[S–3XL]", label: "SIZES" },
    { value: "--", label: "SEASON" },
  ],
  "doreza-cizme": [
    { value: "--", label: "MATERIAL" },
    { value: "[CE]", label: "CERTIFICATION" },
    { value: "[XX–XX]", label: "SIZES" },
    { value: "--", label: "SEASON" },
  ],
  pjese: [
    { value: "--", unit: "L", label: "VOLUME" },
    { value: "--", unit: "kg", label: "WEIGHT" },
    { value: "[MODELS]", label: "FITS" },
    { value: "--", label: "MATERIAL" },
  ],
};

// Demo colour options so the picker can be reviewed. Replace with real variants.
const DEMO_COLOURS: AccessoryColour[] = [
  { name: "Matt black", hex: "#0a0a0a" },
  { name: "Green", hex: "#0a9a12" },
  { name: "Red", hex: "#e10600" },
];

const CATEGORY_TAGS: Record<AccessoryCategory, string[]> = {
  kaska: ["accessory", "helmet"],
  veshje: ["accessory", "apparel"],
  "doreza-cizme": ["accessory", "apparel"],
  pjese: ["accessory", "parts"],
};

function item(
  slug: string,
  category: AccessoryCategory,
  name: string,
  meta: string,
  price: number,
  tags: string[],
  { isNew = false, colours = DEMO_COLOURS, brand = "[BRAND]", image = photo[category], cutout = false }: Partial<
    Pick<Accessory, "isNew" | "colours" | "brand" | "image" | "cutout">
  > = {},
): Accessory {
  return {
    slug,
    brand,
    name,
    category,
    price,
    isNew,
    meta,
    image,
    cutout,
    specs: specsFor[category],
    colours,
    tags: [...CATEGORY_TAGS[category], ...tags, ...(isNew ? ["new"] : [])],
  };
}

export const accessories: Accessory[] = [
  // From the approved detail-page design (ZONTES · HELMETA). Price is DEMO.
  item("zontes-helmeta", "kaska", "HELMET", "[XS–XXL]", 86, ["helmet-full-face", "brand-zontes"], {
    isNew: true,
    brand: "ZONTES",
    image: siteMedia("/images/nas-acc-zontes-helmeta.png"),
    cutout: true,
  }),
  item("kaske-full-face", "kaska", "FULL-FACE HELMET", "[XS–XXL]", 189, ["helmet-full-face"], { isNew: true }),
  item("kaske-modulare", "kaska", "MODULAR HELMET", "[XS–XXL]", 229, ["helmet-modular", "touring"]),
  item("kaske-open-face", "kaska", "OPEN-FACE HELMET", "[XS–XXL]", 119, ["helmet-open-face", "summer"]),
  item("xhakete-tekstili", "veshje", "TEXTILE JACKET", "[S–3XL]", 159, ["jacket", "textile", "touring"], { isNew: true }),
  item("xhakete-lekure", "veshje", "LEATHER JACKET", "[S–3XL]", 289, ["jacket", "leather"]),
  item("pantallona-moto", "veshje", "MOTO TROUSERS", "[S–3XL]", 139, ["trousers"]),
  item("doreza-vere", "doreza-cizme", "SUMMER GLOVES", "[S–XXL]", 39, ["gloves", "summer"]),
  item("doreza-dimri", "doreza-cizme", "WINTER GLOVES", "[S–XXL]", 59, ["gloves", "winter"]),
  item("cizme-touring", "doreza-cizme", "TOURING BOOTS", "[39–47]", 149, ["boots", "touring"]),
  item("top-case", "pjese", "TOP-CASE", "[XX] L", 129, ["luggage", "top-case"], { isNew: true, colours: [] }),
  item("cante-tanku", "pjese", "TANK BAG", "[XX] L", 69, ["luggage", "bag"], { colours: [] }),
  item("mbulese-motori", "pjese", "BIKE COVER", "[SIZE]", 35, ["cover"], { colours: [] }),
];

export function getAccessory(slug: string): Accessory | undefined {
  return accessories.find((a) => a.slug === slug);
}

/** One-line description used for search results, link previews and structured data. */
export function accessoryDescription(a: Accessory): string {
  const label = ACCESSORY_CATEGORY_LABEL[a.category];
  const name = isPlaceholder(a.brand) ? a.name : `${a.brand} ${a.name}`;
  return `${name} at NAS. ${label} for riders: see the colours, specs and price.`;
}

export function relatedAccessories(a: Accessory, all: Accessory[], count = 3): Accessory[] {
  const same = all.filter((x) => x.slug !== a.slug && x.category === a.category);
  const others = all.filter((x) => x.slug !== a.slug && x.category !== a.category);
  return [...same, ...others].slice(0, count);
}

/**
 * Search index: name/brand plus every synonym of the product's tags.
 * (Category label left out on purpose: "Gloves & boots" would make "dorëza" find boots.)
 */
export function accessorySearchIndex(a: Accessory): SearchIndex {
  return buildIndex([a.brand, a.name, a.meta], a.tags);
}
