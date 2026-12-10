import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import NotFoundPage from "@/components/pages/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist or has moved. See the NAS models.",
};

// Renders under the root layout only, so it brings the site chrome itself (same SiteShell as app/(site)).
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundPage />
    </SiteShell>
  );
}
