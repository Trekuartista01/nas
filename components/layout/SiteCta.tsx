"use client";

import { motion, type Variant, type Variants } from "framer-motion";
import T from "@/components/i18n/T";
import { useT } from "@/components/i18n/lang";
import { BlockButton } from "@/components/ui/Buttons";
import { MOTION } from "@/lib/motion";
import { siteMedia } from "@/lib/supabase/config";

const WIDTHS = [768, 1280, 1920];
const srcset = () =>
  WIDTHS.map(
    (w) => `${siteMedia(`/nas-images/web/cta-front-${w}.webp`)} ${w}w`,
  ).join(", ");

/**
 * The shield is two nested layers, as in the design: a wider, fainter outer one and a brighter
 * inner one. Both points land on the badge's top apex, which sits right of the badge's centre: in the
 * photo it is at 52.1% / 35.0%, against the 50.5% / 43.2% the photo is centred on (TIP_X / TIP; the
 * photo is max(100vw, 204.5svh) wide and max(56.25vw, 115svh) tall).
 * `shut` is the same five points folded
 * up against the top edge (zero height), for the unfold.
 */
const TIP_X = "calc(50% + max(100vw, 204.5svh) * 0.016)";
const TIP = "calc(50% - max(56.25vw, 115svh) * 0.082)";
const TIP_SHUT = "calc(0% - max(56.25vw, 115svh) * 0)";

const SHIELDS = [
  {
    open: `polygon(9% 0, 91% 0, 80% 24%, ${TIP_X} ${TIP}, 20% 24%)`,
    shut: `polygon(9% 0, 91% 0, 91% 0, ${TIP_X} ${TIP_SHUT}, 9% 0)`,
    className: "bg-gradient-to-b from-white/[0.13] to-white/[0.05]",
    delay: 0,
  },
  {
    open: `polygon(20% 0, 80.5% 0, 70% 17%, ${TIP_X} ${TIP}, 30.5% 17%)`,
    shut: `polygon(20% 0, 80.5% 0, 80.5% 0, ${TIP_X} ${TIP_SHUT}, 20% 0)`,
    className: "bg-gradient-to-b from-white/[0.24] to-white/[0.1]",
    delay: 0.18,
  },
];

/* Intro timeline (seconds after the section is 35% in view). */
const T_ON = 0; // bike switches on
const T_SHIELD = 0.55;
const T_KICKER = 0.75;
const T_WORDS = 0.95;
const T_ACTIONS = 1.45;

const v = (hidden: Variant, shown: Variant): Variants => ({ hidden, shown });

/** Headline words; the full stops are coloured separately ("LEAD" chrome + white stop, the rest red). */
const WORDS: { text: string; stop?: string; className: string }[] = [
  { text: "LEAD", stop: "text-white", className: "chrome-text" },
  { text: "DON’T", className: "text-red" },
  { text: "FOLLOW", stop: "text-red", className: "text-red" },
];

/**
 * "LEAD. DON'T FOLLOW." closing CTA (design image 95, Dec 2026; first version image 94), on every
 * public page right above the footer (rendered by SiteShell at the end of <main>). Black-and-white
 * front shot of the scooter (public/nas-images/nas-cta-background.png → web/cta-front-*.webp) with a
 * lighter shield shape from the top edge; kicker, headline ("LEAD" chrome with a white stop, "DON'T
 *  FOLLOW." red) above the lion badge and the red BlockButton "Eksploro modelet" → /modelet below it.
 * The photo is sized and placed so the badge sits at the exact centre of the section on every screen
 * (width max(100vw, 204.5svh), shifted by the badge position 50.5% / 43.2%), and the text rows sit
 * either side of a spacer as tall as the badge.
 * No top padding or shade, so it sits flush under the section above; the bottom fades to pure black,
 * the footer's colour, so the two read as one. Replaces DealerCta on the homepage (kept unused).
 *
 * Intro (once, 35% in view): the bike "switches on" (dark → a headlight flicker → lit, slow zoom
 * out), the shield unfolds down from the top edge, the kicker closes its letter-spacing, the three
 * headline words rise from a mask one after another, then the button rises.
 * Reduced motion (MotionConfig "user"): no movement, fades only.
 */
export default function SiteCta() {
  const t = useT();
  return (
    <motion.section
      aria-labelledby="site-cta-title"
      className="relative isolate overflow-hidden bg-black"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.35 }}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-10"
        variants={v(
          { scale: 1.14, filter: "brightness(0.15)" },
          {
            scale: 1,
            filter: [
              "brightness(0.15)",
              "brightness(0.7)",
              "brightness(0.25)",
              "brightness(1.15)",
              "brightness(1)",
            ],
            transition: {
              scale: { duration: 2.6, ease: MOTION.ease, delay: T_ON },
              filter: {
                duration: 1.3,
                times: [0, 0.18, 0.3, 0.62, 1],
                ease: "easeOut",
                delay: T_ON + 0.1,
              },
            },
          },
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- responsive srcset from Supabase Storage (siteMedia) */}
        <img
          src={siteMedia("/nas-images/web/cta-front-1280.webp")}
          srcSet={srcset()}
          sizes="100vw"
          alt={t(
            "Pamje nga përpara e skuterit NAS me luanin në mes të dritave",
            "Front view of a NAS scooter with the lion badge between its lights",
          )}
          loading="lazy"
          decoding="async"
          className="absolute left-1/2 top-1/2 h-auto w-[max(100vw,204.5svh)] max-w-none -translate-x-[50.5%] -translate-y-[43.2%] grayscale"
        />
      </motion.div>

      {/* Two-layer shield from the top edge, unfolding down (outer first, inner a beat later). */}
      {SHIELDS.map((sh) => (
        <motion.div
          key={sh.open}
          aria-hidden
          className={`absolute inset-0 -z-10 ${sh.className}`}
          variants={v(
            { clipPath: sh.shut },
            {
              clipPath: sh.open,
              transition: { duration: 1.1, ease: MOTION.wipe, delay: T_SHIELD + sh.delay },
            },
          )}
        />
      ))}
      {/* Bottom: fades to pure black, the footer's colour, so the CTA runs straight into it. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-gradient-to-b from-transparent via-black/70 to-black"
      />

      {/* Three rows around the lion: kicker + headline end just above it, the button starts just below it.
          The middle row is the badge's height (16.9% of the photo's height), nothing more, so the text sits right on top of it. */}
      <div className="container-moto grid min-h-svh grid-rows-[1fr_auto_1fr] justify-items-center text-center">
        <div className="flex flex-col items-center self-end">
          <motion.p
            data-anim
            className="text-[clamp(10px,0.7vw,12px)] font-medium uppercase tracking-[0.16em] text-white/75"
            variants={v(
              { opacity: 0, letterSpacing: "0.6em" },
              {
                opacity: 1,
                letterSpacing: "0.16em",
                transition: {
                  duration: 1.2,
                  ease: MOTION.ease,
                  delay: T_KICKER,
                },
              },
            )}
          >
            Motorcycle — Born in England
          </motion.p>

          <h2
            id="site-cta-title"
            className="headline mt-[clamp(22px,2.6vw,40px)] text-[clamp(40px,5.6vw,104px)] leading-[0.95]"
          >
            {WORDS.map((w, i) => (
              <span key={w.text}>
                <span className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span
                    data-anim
                    className="inline-block"
                    variants={v(
                      { y: "110%" },
                      {
                        y: "0%",
                        transition: {
                          duration: 0.9,
                          ease: MOTION.ease,
                          delay: T_WORDS + i * MOTION.lineStagger,
                        },
                      },
                    )}
                  >
                    <span className={w.className}>{w.text}</span>
                    {w.stop && <span className={w.stop}>.</span>}
                  </motion.span>
                </span>
                {i < WORDS.length - 1 && " "}
              </span>
            ))}
          </h2>
        </div>

        <div aria-hidden className="h-[calc(max(56.25vw,115svh)*0.17)]" />

        <motion.div
          data-anim
          className="self-start"
          variants={v(
            { opacity: 0, y: MOTION.rise },
            {
              opacity: 1,
              y: 0,
              transition: {
                duration: MOTION.text,
                ease: MOTION.ease,
                delay: T_ACTIONS,
              },
            },
          )}
        >
          <BlockButton href="/modelet">
            <T sq="Eksploro modelet" en="Explore the models" />
          </BlockButton>
        </motion.div>
      </div>
    </motion.section>
  );
}
