/**
 * Database row shapes (supabase/migrations) and their mapping to the site's own types.
 * The mapping is the only place that knows column names, so the components keep using
 * the same Model / Brand types as the local catalog in data/*.ts.
 */
import type { Brand, HeroSlide } from "@/data/home";
import type { Licence, Model, VehicleType } from "@/data/models";
import { mediaUrl } from "@/lib/supabase/config";

export interface BrandRow {
  id: string;
  name: string;
  logo_path: string | null;
  sort: number;
  published: boolean;
}

export interface ModelRow {
  id: string;
  slug: string;
  brand: string;
  name: string;
  type: VehicleType;
  cc: number;
  licence: Licence;
  price: number;
  is_new: boolean;
  image_path: string | null;
  sort: number;
  published: boolean;
  updated_at: string;
}

export type PostKind = "event" | "lajme" | "model" | "keshilla";

export interface PostRow {
  id: string;
  slug: string;
  kind: PostKind;
  tag: string;
  title: string;
  excerpt: string;
  body: string;
  image_path: string | null;
  event_date: string | null;
  featured: boolean;
  published: boolean;
  published_at: string | null;
  updated_at: string;
}

export interface HeroVideoRow {
  id: 1;
  video_path: string;
  poster_path: string;
  duration: number | string; // numeric comes back as a string from PostgREST
}

export interface BannerSlideRow {
  id: string;
  start_seconds: number | string;
  label: string;
  sort: number;
}

export type LeadStatus = "new" | "contacted" | "closed";

export interface LeadRow {
  id: string;
  kind: "offer" | "testRide" | "service" | "finance" | "contact";
  name: string | null;
  email: string | null;
  phone: string | null;
  model_slug: string | null;
  data: Record<string, unknown>;
  status: LeadStatus;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface SubscriberRow {
  id: string;
  email: string;
  created_at: string;
  unsubscribed_at: string | null;
}

export interface AuditRow {
  id: number;
  actor: string | null;
  action: "INSERT" | "UPDATE" | "DELETE";
  entity: string;
  entity_id: string | null;
  details: { changed?: string[]; label?: string | null };
  created_at: string;
}

export const MODEL_COLUMNS = "id, slug, brand, name, type, cc, licence, price, is_new, image_path, sort, published, updated_at";
export const POST_COLUMNS = "id, slug, kind, tag, title, excerpt, body, image_path, event_date, featured, published, published_at, updated_at";

export function toModel(r: ModelRow): Model {
  return {
    slug: r.slug,
    brand: r.brand,
    name: r.name,
    type: r.type,
    cc: r.cc,
    licence: r.licence,
    price: r.price,
    isNew: r.is_new,
    image: mediaUrl(r.image_path),
  };
}

export function toBrand(r: BrandRow): Brand {
  return { name: r.name, logo: mediaUrl(r.logo_path) };
}

export function toSlide(r: BannerSlideRow): HeroSlide {
  return { start: Number(r.start_seconds), label: r.label };
}
