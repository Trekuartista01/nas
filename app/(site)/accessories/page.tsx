import type { Metadata } from "next";
import { Suspense } from "react";
import AccessoriesPage from "@/components/pages/AccessoriesPage";
import type { Accessory } from "@/data/accessories";
import { getAccessories } from "@/lib/data/catalog";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Accessories",
  description:
    "Helmets, clothing, gloves, boots and parts for your bike at NAS. Filter by type, brand and price.",
  path: "/accessories",
});

// The static shell (all products) prerenders; ?category= from the homepage cards streams in after.
// The catalog is cached (lib/data/catalog.ts), so it is part of the prerendered shell.
export default async function Page({ searchParams }: PageProps<"/accessories">) {
  const accessories = await getAccessories();
  return (
    <Suspense fallback={<AccessoriesPage accessories={accessories} />}>
      <AccessoriesWithQuery accessories={accessories} searchParams={searchParams} />
    </Suspense>
  );
}

async function AccessoriesWithQuery({
  accessories,
  searchParams,
}: Pick<PageProps<"/accessories">, "searchParams"> & { accessories: Accessory[] }) {
  const { category } = await searchParams;
  return <AccessoriesPage accessories={accessories} initialCategory={typeof category === "string" ? category : undefined} />;
}
