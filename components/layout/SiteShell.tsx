import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import ScrollToTop from "@/components/layout/ScrollToTop";
import SiteCta from "@/components/layout/SiteCta";
import { getModelDetails } from "@/data/model-details";
import { getModels } from "@/lib/data/catalog";

/**
 * The public site's chrome: Header, Footer and ScrollToTop around the page.
 * Used by app/(site)/layout.tsx and by the root not-found page, so every public page has it
 * and the admin panel (app/admin) does not.
 */
export default async function SiteShell({ children }: { children: ReactNode }) {
  // The header's MODELS dropdown: the side cut-out where there is one, else the catalog photo.
  const navModels = (await getModels()).map((m) => {
    const cutout = getModelDetails(m.slug).views?.ANASH;
    return { slug: m.slug, name: m.name, image: cutout ?? m.image, cutout: Boolean(cutout) };
  });
  return (
    <>
      <Header models={navModels} />
      {/* Above the footer (z-2, solid) so the footer can slide out from underneath (FooterReveal). */}
      <main className="relative z-[2] overflow-x-clip bg-ink">
        {children}
        <SiteCta />
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}
