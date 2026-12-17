"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MOTION } from "@/lib/motion";

/** What the header needs of a model (SiteShell sends only this to every page). */
export interface NavModel {
  slug: string;
  name: string;
  image?: string;
  /** Transparent cut-out (shown whole) or the catalog photo (fallback, cropped). */
  cutout: boolean;
}

/**
 * Dropdown under MODELS in the header (desktop, Dec 2026): every public model as just the bike and its name,
 * linking to its page. Full width, opened by NavLinks on hover or keyboard focus.
 */
export default function ModelsMenu({ models, onNavigate }: { models: NavModel[]; onNavigate: () => void }) {
  return (
    <motion.div
      id="models-menu"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: MOTION.micro, ease: MOTION.ease }}
      className="absolute inset-x-0 top-full max-h-[calc(100svh-80px)] overflow-y-auto overscroll-contain border-b border-line-3 bg-ink"
    >
      <ul className="container-moto grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-x-4 gap-y-8 py-8">
        {models.map((m) => (
          <li key={m.slug} className="mx-auto w-full max-w-[340px]">
            <Link
              href={`/models/${m.slug}`}
              onClick={onNavigate}
              className="group flex flex-col items-center gap-4 text-center text-white transition-colors duration-300 hover:text-red focus-visible:text-red"
            >
              <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden">
                {m.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.image}
                    alt=""
                    decoding="async"
                    draggable={false}
                    className={`size-full transition-transform duration-500 ease-nas group-hover:scale-[1.05] group-focus-visible:scale-[1.05] ${m.cutout ? "object-contain p-3" : "object-cover"}`}
                  />
                )}
              </span>
              <span className="text-[15px] font-bold uppercase tracking-[0.02em]">{m.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
