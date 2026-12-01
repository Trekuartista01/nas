"use client";

import { motion, useScroll, useTransform, type Variant, type Variants } from "framer-motion";
import { useRef } from "react";
import T from "@/components/i18n/T";
import { useT } from "@/components/i18n/lang";
import { BlockButton } from "@/components/ui/Buttons";
import { MOTION } from "@/lib/motion";
import { siteMedia } from "@/lib/supabase/config";

const BIKE = siteMedia("/nas-images/web/sportline-pedestal.webp");
const BADGE = siteMedia("/nas-images/web/sportline-logo-closeup.webp");

/** The slanted frame (both photos and the red outline): the left edge leans 16% of the width. */
const SLANT = "polygon(16% 0, 100% 0, 84% 100%, 0 100%)";
const SLANT_SHUT = "polygon(16% 100%, 100% 100%, 84% 100%, 0 100%)";
const INSET = "polygon(14% 0, 100% 0, 86% 100%, 0 100%)";

const v = (hidden: Variant, shown: Variant): Variants => ({ hidden, shown });
const ease = MOTION.ease;

/**
 * Homepage Sport Line intro (design "Screenshot 2026-12-01 134510", Dec 2026; replaced the pinned
 * scroll intro SportLineIntro.tsx, kept unused). #sport, about one screen: kicker, "SPORT" white and
 * "LINE" outlined red with a red dot, the Sport Line idea text and "ZBULO SPORT LINE" (BlockButton, like the CTA) → /sport-line on
 * the left; on the right the pedestal shot in a slanted frame with a red outline offset behind it,
 * the red "S · 125 CC" tag and the Sport Line badge close-up overlapping its lower-left corner.
 * Intro (once, in view): kicker, the two words rise from their masks, text and button rise; the
 * frame wipes up from the bottom, the outline follows, the close-up slides in from the left, the tag
 * drops in. Scroll: the bike drifts inside its frame and the close-up moves a little faster.
 * The logo → video screen (SportLine.tsx) follows as its own pinned section.
 */
export default function SportLineFeature() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bikeY = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const insetY = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <motion.section
      ref={ref}
      id="sport"
      aria-labelledby="sport-title"
      className="relative scroll-mt-20 overflow-hidden bg-ink"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="container-moto flex min-h-svh flex-col pb-[clamp(56px,4.2vw,72px)] pt-[clamp(56px,6vw,120px)]">
        <motion.p
          data-anim
          className="text-[clamp(11px,0.85vw,13px)] font-bold uppercase tracking-[0.3em] text-white"
          variants={v({ opacity: 0, x: -24 }, { opacity: 1, x: 0, transition: { duration: MOTION.text, ease } })}
        >
          <T sq="NAS — Linja e performancës" en="NAS — The performance line" />
        </motion.p>

        <div className="grid flex-1 items-center gap-14 pt-12 lg:grid-cols-[1.3fr_1fr] lg:gap-10 lg:pt-6">
          {/* ───── Text ───── */}
          <div>
            <h2 id="sport-title" aria-label="Sport Line" className="headline text-[clamp(64px,11.6vw,250px)] leading-[0.86]">
              <span className="-mb-[0.05em] block overflow-hidden pb-[0.05em]">
                <motion.span
                  data-anim
                  className="block text-white"
                  variants={v({ y: "105%" }, { y: "0%", transition: { duration: MOTION.image, ease, delay: 0.1 } })}
                >
                  SPORT
                </motion.span>
              </span>
              <span className="-mb-[0.05em] block overflow-hidden pb-[0.05em]">
                <motion.span
                  data-anim
                  className="flex items-end gap-[0.1em]"
                  variants={v({ y: "105%" }, { y: "0%", transition: { duration: MOTION.image, ease, delay: 0.22 } })}
                >
                  <span className="text-transparent [-webkit-text-stroke:2px_var(--color-red)]">LINE</span>
                  <motion.span
                    aria-hidden
                    className="mb-[0.06em] block size-[0.24em] rounded-full bg-red"
                    variants={v({ scale: 0 }, { scale: 1, transition: { type: "spring", stiffness: 320, damping: 14, delay: 1 } })}
                  />
                </motion.span>
              </span>
            </h2>

            <motion.p
              data-anim
              className="mt-[clamp(32px,3.6vw,56px)] max-w-[580px] text-[clamp(16px,1.25vw,19px)] leading-[1.62] text-[#C9C9C9]"
              variants={v({ opacity: 0, y: MOTION.rise }, { opacity: 1, y: 0, transition: { duration: MOTION.text, ease, delay: 0.45 } })}
            >
              <T
                sq="Identiteti i Sport Line merr frymë nga gjithçka rreth udhëtimit: hekuri për forcë dhe inxhinieri, drita për fokus dhe shpejtësi, betoni për rrugën dhe karakterin e papërpunuar të ngasjes. Së bashku shprehin jo thjesht një motor, por "
                en="The Sport Line identity is drawn from everything around the ride: iron for strength and engineering, light for focus and speed, concrete for the street and the raw character of riding. Together they express not just a motorcycle, but "
              />
              <strong className="font-bold text-white">
                <T sq="ndjesinë e kontrollit në lëvizje." en="the feeling of control in motion." />
              </strong>
            </motion.p>

            <motion.div
              data-anim
              className="mt-[clamp(32px,3.4vw,48px)]"
              variants={v({ opacity: 0, y: MOTION.rise }, { opacity: 1, y: 0, transition: { duration: MOTION.text, ease, delay: 0.6 } })}
            >
              <BlockButton href="/sport-line">
                <T sq="ZBULO SPORT LINE" en="DISCOVER SPORT LINE" />
              </BlockButton>
            </motion.div>
          </div>

          {/* ───── Slanted photo frame ───── */}
          <div className="relative mx-auto w-full max-w-[560px] lg:mr-[3%]">
            {/* Red outline, offset down-right behind the photo; draws in after the photo. */}
            <motion.div
              aria-hidden
              data-anim
              className="absolute inset-0 translate-x-[5.5%] translate-y-[4.5%]"
              variants={v(
                { clipPath: "inset(0 0 100% 0)" },
                { clipPath: "inset(-2% -2% -2% -2%)", transition: { duration: 1.2, ease: MOTION.wipe, delay: 0.7 } },
              )}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                <polygon points="16,0 100,0 84,100 0,100" fill="none" stroke="var(--color-red)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
              </svg>
            </motion.div>

            {/* The pedestal shot. */}
            <motion.div
              data-anim
              className="relative aspect-[527/638] overflow-hidden bg-black"
              variants={v(
                { clipPath: SLANT_SHUT },
                { clipPath: SLANT, transition: { duration: MOTION.wipeDuration, ease: MOTION.wipe, delay: 0.2 } },
              )}
            >
              <motion.img
                src={BIKE}
                alt={t(
                  "Skuteri NAS ADV 125 Sport Line, i kuq dhe i zi, mbi një piedestal në studio të errët",
                  "The NAS ADV 125 Sport Line scooter in red and black on a pedestal in a dark studio",
                )}
                loading="lazy"
                decoding="async"
                style={{ y: bikeY }}
                className="absolute inset-0 h-[110%] w-full -translate-y-[5%] scale-[1.22] object-cover object-[44%_52%]"
              />
            </motion.div>

            {/* S · 125 CC tag. TODO(client): confirm the wording (from the design). */}
            <motion.span
              data-anim
              className="absolute right-[10%] top-[4%] bg-red px-3.5 py-2 text-[clamp(10px,0.8vw,12px)] font-extrabold uppercase italic tracking-[0.12em] text-white"
              variants={v({ opacity: 0, y: -14 }, { opacity: 1, y: 0, transition: { duration: 0.6, ease, delay: 1.2 } })}
            >
              S · 125 cc
            </motion.span>

            {/* Sport Line badge close-up over the lower-left corner. */}
            <motion.div style={{ y: insetY }} className="absolute bottom-[7%] left-[-5%] w-[46%] lg:left-[-8%]">
              <motion.div
                data-anim
                className="aspect-[260/263] overflow-hidden bg-black shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
                style={{ clipPath: INSET }}
                variants={v(
                  { opacity: 0, x: -60 },
                  { opacity: 1, x: 0, transition: { duration: MOTION.image, ease, delay: 0.85 } },
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL (siteMedia) */}
                <img
                  src={BADGE}
                  alt={t("Shenja Sport Line mbi bishtin e zi të skuterit", "The Sport Line badge on the scooter's black tail")}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[38%_55%]"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
