"use client";

import { cubicBezier } from "framer-motion";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LineupReveal } from "@/components/catalog/LineupReveal";
import { setNavClear } from "@/components/motion/navClear";
import { useReducedMotionSafe } from "@/components/motion/useMotionScale";

interface ModelsShutterHeroProps {
  /** Sprayed on the door and the page h1 (a heading: English only). */
  title?: string;
  /** The lineup the door opens onto (the catalog filters + grid). */
  children: ReactNode;
  /** Slats on desktop / phones (< 768px). */
  slats?: number;
  mobileSlats?: number;
  /** How long the door takes to roll up, and how long it stays shut first (seconds). */
  duration?: number;
  delay?: number;
}

/* The housing at the top = the header bar (76px, 80px from 1024px) + a 30px drum (Tailwind classes below). */
/** How far a slat rises into the one above before that one starts moving (fraction of a slat). */
const OVERLAP = 0.4;
/** Bottom rail height, px. */
const RAIL = 26;
/** The door's ease (slow start, long settle) and how finely each slat's path is sampled into keyframes. */
const EASE = cubicBezier(0.6, 0, 0.25, 1);
const SAMPLES = 60;

/**
 * /models: a closed roller shutter with MODELS sprayed on it, over the lineup. When the page opens
 * the door rolls up by itself (`duration`, 1s, after a short `delay`): slat by slat, bottom first, each
 * slat riding up into the one above, then squashing to 0.85 into the drum, and uncovers the lineup
 * (filters + model grid) sitting in its normal place behind it. The door is a fixed overlay that
 * hides when it is up; the page scrolls normally the whole time.
 *
 * Smoothness (Dec 2026, it stuttered on phones): every slat's path is worked out once and handed to the
 * browser as a Web Animation (transform only), so the door runs on the compositor and a busy main thread
 * (hydration, image decodes, the lineup's own entrance) can't make it stutter. Phone and desktop doors
 * are both in the server HTML (one hidden by CSS), so the slat count never changes after load.
 * The lineup (LineupReveal) starts easing in as the door starts to lift, so it is in place by the time
 * the door uncovers it (it used to wait for half open and the door uncovered an empty page).
 * Plays on every visit, also when Next shows a kept-alive copy of the page again.
 * The header stays clear while the door is down (`setNavClear`, as on the Sport Line video).
 * Reduced motion: no door, just the lineup. The slats are aria-hidden; the real <h1> is visually hidden.
 */
export default function ModelsShutterHero({ title = "MODELS", children, slats = 16, mobileSlats = 10, duration = 1, delay = 0.15 }: ModelsShutterHeroProps) {
  const reduce = useReducedMotionSafe();
  const door = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);

  // Every visit starts with the door shut, before paint: Next can keep this page alive in the
  // background and show it again (e.g. "See all models" on the homepage), and effects re-run then.
  useLayoutEffect(() => {
    if (reduce || !door.current) return;
    door.current.style.visibility = "visible";
    // Replays the lineup entrance on a kept-alive revisit.
    setOpened(false);
    setNavClear("shutter", true);
    return () => setNavClear("shutter", false);
  }, [reduce]);

  // Roll up once, on arrival. Wait until the browser is idle after the page has rendered, then two
  // frames more, so the door starts on a quiet main thread.
  useEffect(() => {
    const el = door.current;
    if (reduce || !el) return;
    let anims: Animation[] = [];
    let raf = 0;
    const go = () => {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          const set = el.querySelector<HTMLElement>(window.matchMedia("(max-width: 767px)").matches ? "[data-door=phone]" : "[data-door=desk]");
          if (!set) return;
          anims = rollUp(set, duration * 1000, delay * 1000);
          setOpened(true);
          anims[0]?.finished.then(
            () => {
              el.style.visibility = "hidden";
              setNavClear("shutter", false);
            },
            () => {}, // cancelled (page left or shown again)
          );
        });
      });
    };
    // Safari has no requestIdleCallback: a short timeout stands in.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(go, { timeout: 400 }) : window.setTimeout(go, 150);
    return () => {
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.cancel());
    };
  }, [reduce, duration, delay]);

  return (
    <>
      <h1 className="sr-only">{title}</h1>
      <LineupReveal.Provider value={reduce ? null : opened}>{children}</LineupReveal.Provider>
      {!reduce && (
        <div ref={door} className="pointer-events-none fixed inset-0 z-40 motion-reduce:hidden">
          <Shutter title={title} count={mobileSlats} kind="phone" className="md:hidden" />
          <Shutter title={title} count={slats} kind="desk" className="max-md:hidden" />
        </div>
      )}
    </>
  );
}

/**
 * Starts the door's Web Animations: each slat, the rail and the rail's glow follow the same eased lift,
 * sampled into SAMPLES linear keyframes (transforms + opacity only). Returns them (the first is the bottom slat).
 */
function rollUp(set: HTMLElement, duration: number, delay: number): Animation[] {
  const slats = Array.from(set.querySelectorAll<HTMLElement>("[data-slat]"));
  const count = slats.length;
  // Lift of the bottom slat in "slat heights": the bottom slat travels the whole curtain plus the
  // overlap build-up of every slat above it, plus one slat to clear into the drum.
  const travel = count + (count - 1) * OVERLAP + 1;
  const lifts = Array.from({ length: SAMPLES + 1 }, (_, k) => EASE(k / SAMPLES) * travel);
  const timing: KeyframeAnimationOptions = { duration, delay, easing: "linear", fill: "both" };

  const anims = slats.reverse().map((slat) => {
    const index = Number(slat.dataset.slat);
    const fromBottom = count - 1 - index;
    const frames = lifts.map((l) => {
      // Bottom first: this slat starts moving once the ones below have ridden OVERLAP into it.
      const own = Math.max(0, l - fromBottom * OVERLAP);
      // Squash to 0.85 over the last slat and a half before the drum, but only once this slat moves (eased
      // in over its first half slat): at rest every slat is full height, so the closed door has no gaps.
      const near = 0.85 + 0.15 * Math.min(Math.max((index - own) / 1.5, 0), 1);
      const scale = 1 - (1 - near) * Math.min(own / 0.5, 1);
      return { transform: `translateY(${(-own * 100).toFixed(3)}%) scaleY(${scale.toFixed(4)})` };
    });
    return slat.animate(frames, timing);
  });
  const rail = set.querySelector<HTMLElement>("[data-rail]");
  const glow = set.querySelector<HTMLElement>("[data-glow]");
  if (rail) anims.push(rail.animate(lifts.map((l) => ({ transform: `translateY(${(-l * 100).toFixed(3)}%)` })), timing));
  if (glow) anims.push(glow.animate(lifts.map((l) => ({ opacity: l < 0.6 ? (l / 0.6) * 0.7 : Math.min(1, 0.7 + ((l - 0.6) / 3.4) * 0.3) })), timing));
  return anims;
}

/* ───────────────────────── Shutter (front layer) ───────────────────────── */

function Shutter({ title, count, kind, className }: { title: string; count: number; kind: "phone" | "desk"; className: string }) {
  const filterId = `spray-${useId().replace(/:/g, "")}`;
  return (
    <div aria-hidden data-door={kind} className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg width="0" height="0" className="absolute">
        <defs>
          {/* Rough spray edge for the stencil paint. */}
          <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* The curtain area: below the housing. Slats are clipped at its top edge (into the drum). */}
      <div className="absolute inset-x-0 bottom-0 top-[calc(76px+30px)] overflow-hidden lg:top-[calc(80px+30px)]">
        {Array.from({ length: count }, (_, i) => (
          <Slat key={i} index={i} count={count} title={title} filterId={filterId} />
        ))}
        <Rail count={count} />
      </div>

      {/* Housing: header height + the drum. */}
      <div className="absolute inset-x-0 top-0 h-[calc(76px+30px)] bg-[linear-gradient(180deg,#050505,#161616_70%,#0b0b0b)] shadow-[0_6px_18px_rgba(0,0,0,.7)] lg:h-[calc(80px+30px)]">
        <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
        <div className="absolute inset-x-0 bottom-[6px] h-[3px] bg-black/60" />
      </div>
    </div>
  );
}

/**
 * Slat `index` (0 = top). The curtain is `count` slats tall; the rail sits on the bottom slat.
 * The 2px black shadow under each slat covers the hairline seams fractional heights leave.
 */
function Slat({ index, count, title, filterId }: { index: number; count: number; title: string; filterId: string }) {
  const h = `calc((100% - ${RAIL}px) / ${count})`;
  return (
    <div
      data-slat={index}
      style={{ top: `calc(${h} * ${index})`, height: h, zIndex: index }}
      className="absolute inset-x-0 origin-top overflow-hidden border-b border-black bg-[linear-gradient(180deg,#2e2e2e_0%,#1d1d1d_38%,#141414_62%,#232323_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.09),0_2px_0_#000] will-change-transform"
    >
      {/* Brushed metal + grain. */}
      <div className="absolute inset-0 opacity-[.07] [background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22240%22%20height=%22240%22%3E%3Cfilter%20id=%22b%22%3E%3CfeTurbulence%20type=%22fractalNoise%22%20baseFrequency=%220.004%200.9%22%20numOctaves=%222%22/%3E%3C/filter%3E%3Crect%20width=%22100%25%22%20height=%22100%25%22%20filter=%22url(%23b)%22/%3E%3C/svg%3E')]" />
      {/* Ridge: a darker groove a third of the way down. */}
      <div className="absolute inset-x-0 top-[34%] h-px bg-black/50" />
      {/* This slat's slice of the paint: the paint layer is the full curtain, shifted up by this slat's offset. */}
      <div
        className="absolute inset-x-0"
        style={{
          top: `calc(-100% * ${index})`,
          height: `calc(100% * ${count})`,
        }}
      >
        <Paint title={title} filterId={filterId} />
      </div>
    </div>
  );
}

/** The sprayed stencil: MODELET across the middle, the red tag and stripe at the bottom left. */
function Paint({ title, filterId }: { title: string; filterId: string }) {
  const word = "text-[clamp(72px,17vw,300px)] font-extrabold italic uppercase leading-none tracking-[-0.02em]";
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 top-[46%] flex -translate-y-1/2 justify-center">
        {/* Overspray halo. */}
        <span className={`${word} absolute text-[#ECE8E1] opacity-10 blur-[6px]`}>
          {title}
        </span>
        <span className={`${word} relative text-[#ECE8E1]`} style={{ filter: `url(#${filterId})` }}>
          {title}
        </span>
      </div>
      <div className="absolute bottom-[7%] left-[4vw] flex items-center gap-4" style={{ filter: `url(#${filterId})` }}>
        <span className="h-5 w-16 bg-red [clip-path:polygon(22%_0,100%_0,78%_100%,0_100%)]" />
        <span className="text-[clamp(12px,1.1vw,16px)] font-extrabold uppercase tracking-[0.22em] text-red">NAS — SHOWROOM</span>
      </div>
    </div>
  );
}

/** Thick bottom rail with a centre handle; rides with the bottom slat. A warm glow hangs under it once it lifts. */
function Rail({ count }: { count: number }) {
  return (
    <div
      data-rail
      style={{ height: `calc((100% - ${RAIL}px) / ${count})`, zIndex: count + 1 }}
      className="absolute inset-x-0 bottom-0 will-change-transform"
    >
      {/* The rail is the bottom RAIL px of this box (same height as a slat so it moves in step). */}
      <div className="absolute inset-x-0 bottom-0 h-[26px] border-t border-white/15 bg-[linear-gradient(180deg,#3a3a3a,#1a1a1a_60%,#0d0d0d)]">
        <div className="absolute left-1/2 top-1/2 h-2.5 w-24 -translate-x-1/2 -translate-y-1/2 rounded-[2px] border border-black/70 bg-[linear-gradient(180deg,#4a4a4a,#222)]" />
      </div>
      <div data-glow className="absolute inset-x-[8%] top-full h-28 bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(255,170,80,.2),transparent_70%)] opacity-0" />
    </div>
  );
}
