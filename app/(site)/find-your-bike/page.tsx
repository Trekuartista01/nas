import type { Metadata } from "next";
import BikeFinderPage from "@/components/pages/BikeFinderPage";
import { getModels } from "@/lib/data/catalog";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Find your bike",
  description: "Three questions: your licence, how you ride and your budget. Find the NAS motorcycle or scooter that fits you.",
  path: "/find-your-bike",
});

export default async function Page() {
  return <BikeFinderPage models={await getModels()} />;
}
