"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { ModelStage } from "@/data/model-details";

interface ProductStageProps {
  /** "NAS MAX-X 125", for the alt text. */
  title: string;
  stage: ModelStage;
  isNew?: boolean;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
/** Drawn width of a 2.4:1 photo covering the stage: portrait = 4:3 box (0.75 × 2.4 = 1.8 × the width); landscape = the wider of the screen and 2.4 × the stage height. */
const SIZES = "(orientation: portrait) 180vw, max(100vw, calc((100vh - 76px) * 2.4))";

/**
 * Full-screen stage at the top of a model page (Dec 2026, panel design image 97): the client's studio
 * photos fill the screen under the header; the panel on the left switches the view (SIDE / FRONT /
 * BACK / DETAIL) and its last tab, 360°, plays the turntable video. A view with several photos gets
 * arrows and a counter at the bottom. Laid out by ORIENTATION, not width: landscape screens (desktops,
 * landscape tablets and phones) get the full-screen stage with the panel on the left; portrait screens
 * (phones, portrait tablets) a 4:3 stage with the tabs in a row under it, since filling a tall screen
 * would crop the bike at both ends.
 * Reduced motion: no crossfade, the video does not autoplay (controls instead).
 */
export default function ProductStage({ title, stage, isNew = false }: ProductStageProps) {
  const reduce = useReducedMotion();
  const tabs = [...stage.views.map((v) => v.label), ...(stage.video ? ["360°"] : [])];
  const [tab, setTab] = useState(0);
  const [shot, setShot] = useState(0);
  const isVideo = !!stage.video && tab === stage.views.length;
  const images = isVideo ? [] : stage.views[tab].images;
  const image = images[shot];

  const pick = (i: number) => {
    setTab(i);
    setShot(0);
  };
  const step = (by: number) => setShot((s) => (s + by + images.length) % images.length);

  // Warm the cache with every photo once the page has loaded, so switching tabs never waits.
  useEffect(() => {
    const warm = () =>
      stage.views.forEach((v) =>
        v.images.forEach((im) => {
          const img = new Image();
          img.sizes = SIZES;
          if (im.srcSet) img.srcset = im.srcSet;
          img.src = im.src;
        }),
      );
    if (document.readyState === "complete") {
      const id = window.setTimeout(warm, 300);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", warm, { once: true });
    return () => window.removeEventListener("load", warm);
  }, [stage]);

  const fade = reduce ? { duration: 0 } : { duration: 0.5, ease: EASE };

  return (
    <section aria-label={`${title}, photos`} className="relative bg-ink">
      <div className="relative w-full overflow-hidden bg-[#e9e9e9] portrait:aspect-[4/3] landscape:h-[calc(100svh-76px)] landscape:min-h-[260px] lg:landscape:h-[calc(100svh-80px)]">
        <AnimatePresence initial={false}>
          <motion.div
            key={isVideo ? "video" : image?.src}
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="absolute inset-0"
          >
            {/* Full bleed. The photos and the video are pre-widened to 2.4:1 (scripts/showcase-images.mjs),
                so filling the screen crops only added backdrop and the whole bike stays in view. */}
            {isVideo && stage.video ? (
              <video
                src={stage.video.src}
                poster={stage.video.poster}
                autoPlay={!reduce}
                controls={!!reduce}
                muted
                loop
                playsInline
                preload="auto"
                aria-label={`${title}, 360° view`}
                className="size-full object-cover"
              />
            ) : (
              image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image.src}
                  srcSet={image.srcSet}
                  sizes={SIZES}
                  alt={`${title}, ${image.alt}`}
                  fetchPriority={tab === 0 && shot === 0 ? "high" : undefined}
                  className="size-full object-cover"
                  draggable={false}
                />
              )
            )}
          </motion.div>
        </AnimatePresence>

        {/* View panel (design image 97): left, centred, on landscape screens. */}
        <div
          role="tablist"
          aria-label="Product views"
          className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2 landscape:flex md:left-6 md:gap-4 lg:left-14"
        >
          {tabs.map((label, i) => (
            <TabButton key={label} label={label} active={i === tab} onClick={() => pick(i)} />
          ))}
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 bg-ink/85 backdrop-blur-sm sm:bottom-4 md:bottom-8">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="grid size-9 place-items-center transition-colors hover:bg-red sm:size-11">
              <FiChevronLeft className="size-5" />
            </button>
            <span aria-live="polite" className="min-w-[56px] text-center text-[12px] sm:min-w-[64px] sm:text-[13px] tabular-nums tracking-[0.12em]">
              {String(shot + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="grid size-9 place-items-center transition-colors hover:bg-red sm:size-11">
              <FiChevronRight className="size-5" />
            </button>
          </div>
        )}

        {isNew && <span className="absolute right-4 top-4 z-10 bg-red px-3 py-1 text-[11px] font-semibold sm:right-6 lg:right-14 lg:top-8">NEW</span>}
      </div>

      {/* Portrait screens: the same tabs in a row under the stage. */}
      <div role="tablist" aria-label="Product views" className="container-moto flex flex-wrap gap-2 pt-4 landscape:hidden">
        {tabs.map((label, i) => (
          <TabButton key={label} label={label} active={i === tab} onClick={() => pick(i)} compact />
        ))}
      </div>
    </section>
  );
}

function TabButton({ label, active, onClick, compact = false }: { label: string; active: boolean; onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`border text-white uppercase transition-colors ${
        compact ? "min-h-11 flex-1 px-3 text-[13px]" : "h-9 w-24 text-[13px] md:h-[46px] md:w-[118px] md:text-[17px]"
      } ${active ? "border-red bg-red" : "border-[#5a5a5a] bg-ink/90 hover:border-white"}`}
    >
      {label}
    </button>
  );
}
