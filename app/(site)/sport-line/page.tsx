import type { Metadata } from "next";
import SportLinePage from "@/components/pages/SportLinePage";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Sport Line",
  description: "NAS Sport Line: the performance line. The red S marks every model built for a more aggressive ride.",
  path: "/sport-line",
});

export default function Page() {
  return <SportLinePage />;
}
