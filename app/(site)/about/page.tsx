import type { Metadata } from "next";
import BrandPage from "@/components/pages/BrandPage";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "The Brand",
  description: "NAS: a modern motorcycle brand with a British identity, built for trust, character and performance.",
  path: "/about",
});

export default function Page() {
  return <BrandPage />;
}
