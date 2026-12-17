"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, Suspense, type FocusEvent, type PointerEvent } from "react";
import { TbMenu2, TbX } from "react-icons/tb";
import ModelsMenu, { type NavModel } from "@/components/layout/ModelsMenu";
import Logo from "@/components/ui/Logo";
import { BlockButton } from "@/components/ui/Buttons";
import { useT } from "@/components/i18n/lang";

/**
 * Navigation as in the NAS designs (Nov 2026): logo, links in the middle, the offer CTA on the right.
 * Sticky. Over a full-screen hero (a section with `data-hero-under-nav`, pulled up under the bar) it starts transparent and
 * takes its solid background once half the screen height has been scrolled.
 * The search button that was here went with this design (components/layout/HeaderSearch.tsx is kept).
 */
const NAV = [
  { href: "/models", label: "MODELS" },
  { href: "/sport-line", label: "SPORT LINE" },
  { href: "/about", label: "THE BRAND" },
];

// The contact page was removed (Nov 2026): the header CTA goes to the lineup. English only (Dec 2026).
const CTA = { href: "/models", label: "See the models" };

/**
 * Desktop links with the current page underlined. The URL isn't known while prerendering pages
 * like /nas-world/[slug], so the shell shows the links without an underline and the
 * live version streams in (same as the admin sidebar).
 */
function NavLinks({ pathname, models, menuOpen, setMenuOpen }: NavLinksProps & { pathname: string }) {
  const isActive = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));

  // Closing waits a moment, so cutting the corner from MODELS down to a bike doesn't shut the menu.
  const closeTimer = useRef<number | undefined>(undefined);
  const openMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setMenuOpen(true);
  }, [setMenuOpen]);
  const closeMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setMenuOpen(false);
  }, [setMenuOpen]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const menuEvents = {
    // Mouse only: on a touch screen a tap on MODELS simply opens /models.
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === "mouse") openMenu();
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      window.clearTimeout(closeTimer.current);
      closeTimer.current = window.setTimeout(() => setMenuOpen(false), 200);
    },
    onFocus: (e: FocusEvent) => {
      if (e.target.matches(":focus-visible")) openMenu();
    },
    onBlur: (e: FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget)) closeMenu();
    },
  };

  return (
    <ul className="hidden flex-1 justify-center gap-9 text-[13px] font-normal tracking-[0.14em] lg:flex">
      {NAV.map((item) => {
        const hasMenu = item.href === "/models" && models.length > 0;
        return (
          <li key={item.href} {...(hasMenu ? menuEvents : {})}>
            {/* As tall as the bar, so the pointer never leaves the item on its way down to the menu. */}
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              aria-expanded={hasMenu ? menuOpen : undefined}
              aria-controls={hasMenu && menuOpen ? "models-menu" : undefined}
              onClick={closeMenu}
              className={`flex h-20 items-center transition-colors duration-300 hover:text-red ${isActive(item.href) || (hasMenu && menuOpen) ? "text-red" : "text-white"}`}
            >
              {item.label}
            </Link>
            {hasMenu && <AnimatePresence>{menuOpen && <ModelsMenu models={models} onNavigate={closeMenu} />}</AnimatePresence>}
          </li>
        );
      })}
    </ul>
  );
}

interface NavLinksProps {
  models: NavModel[];
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

function LiveNavLinks(props: NavLinksProps) {
  return <NavLinks pathname={usePathname()} {...props} />;
}

/** Closes the mobile menu once the new page is in place, so the old page never shows for a moment in between. */
function CloseOnNavigate({ close }: { close: () => void }) {
  const pathname = usePathname();
  useEffect(() => close(), [pathname, close]);
  return null;
}

export default function Header({ models }: { models: NavModel[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  // Desktop dropdown under MODELS. Lives here because the bar turns solid while it is open.
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = { models, menuOpen, setMenuOpen };
  const closeMobile = useCallback(() => setOpen(false), []);
  // A link to another page: CloseOnNavigate closes the menu when that page is in. A link to this page: close now.
  const onMobileLink = (href: string) => {
    if (window.location.pathname === href) closeMobile();
  };
  // Past half a screen: solid background (only visible as a change over a hero, see HeroUnderNav).
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight * 0.5);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Desktop dropdown: close with Escape, or when the window shrinks to the mobile bar.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onNarrow = () => !mq.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onNarrow);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onNarrow);
    };
  }, [menuOpen]);

  // Full-screen mobile menu: lock the page behind it, close with Escape or when the screen grows to desktop.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    // Pause the videos playing behind the menu (hero, Sport Line). Nobody sees them, it saves battery, and on iOS Safari
    // a playing video's layer can be repainted over the menu for a frame. Only the ones we paused are resumed.
    const paused = Array.from(document.querySelectorAll<HTMLVideoElement>("main video")).filter((v) => !v.paused);
    paused.forEach((v) => v.pause());
    return () => {
      html.style.overflow = prev;
      paused.forEach((v) => void v.play().catch(() => {}));
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      {/* Also transparent while a full-screen pinned video sets `data-nav-clear` on <html> (Sport Line), unless the menu is open. */}
      <header
        data-solid={solid || open || menuOpen}
        data-open={open || menuOpen}
        className="sticky top-0 z-50 border-b border-line-3 bg-[rgba(12,12,12,.85)] backdrop-blur-md transition-[background-color,border-color] duration-500 ease-nas max-lg:duration-[250ms] data-[open=true]:bg-ink data-[open=true]:backdrop-blur-none [html:has([data-hero-under-nav])_&]:data-[solid=false]:border-transparent [html:has([data-hero-under-nav])_&]:data-[solid=false]:bg-transparent [html:has([data-hero-under-nav])_&]:data-[solid=false]:backdrop-blur-none [html[data-nav-clear]_&]:data-[open=false]:border-transparent [html[data-nav-clear]_&]:data-[open=false]:bg-transparent [html[data-nav-clear]_&]:data-[open=false]:backdrop-blur-none"
      >
        <nav className="container-moto flex h-[76px] items-center gap-6 lg:h-20" aria-label={t("Navigimi kryesor", "Main navigation")}>
          <Logo />

          <Suspense fallback={<NavLinks pathname="" {...menu} />}>
            <LiveNavLinks {...menu} />
          </Suspense>

          <div className="ml-auto flex items-center gap-3 lg:ml-0">
              <span className="hidden sm:block">
              <BlockButton href={CTA.href} marks={false}>
                {CTA.label}
              </BlockButton>
            </span>
            <button
              type="button"
              className="flex size-11 items-center justify-center lg:hidden"
              aria-label={open ? t("Mbyll menunë", "Close menu") : t("Hap menunë", "Open menu")}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "close" : "menu"}
                  className="flex"
                  initial={{ opacity: 0, rotate: open ? -90 : 90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: open ? 90 : -90 }}
                  transition={{ duration: 0.15 }}
                >
                  {open ? <TbX size={24} aria-hidden /> : <TbMenu2 size={24} aria-hidden />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </header>
      <Suspense fallback={null}>
        <CloseOnNavigate close={closeMobile} />
      </Suspense>
      {/* Mobile menu: covers the whole screen, also behind the bar (z-50, above it). As tall as the screen with the browser's
          toolbars hidden (lvh), and its content is laid out on the small height (svh), so nothing shows below it or jumps
          when they slide in or out. A fixed sibling of the header on its own layer, NOT a child: inside the
          blurred header, iOS Safari dropped it for a frame whenever the header's layer was repainted (Dec 2026). */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 top-0 z-40 h-lvh transform-gpu bg-ink will-change-[opacity] lg:hidden"
          >
            <div className="h-dvh overflow-y-auto overscroll-contain pt-[76px]">
            {/* Links and CTA centred on the screen, both ways. */}
            <div className="container-moto flex min-h-[calc(100svh-76px)] flex-col items-center justify-center gap-12 py-10 text-center">
              <ul className="flex flex-col items-center gap-2">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.05 + i * 0.05,
                      ease: [0.2, 0.8, 0.2, 1],
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => onMobileLink(item.href)}
                      className="block px-4 py-4 text-[28px] font-bold uppercase leading-none tracking-[0.02em] hover:text-red"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <BlockButton href={CTA.href} marks={false} onClick={() => onMobileLink(CTA.href)}>
                {CTA.label}
              </BlockButton>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
