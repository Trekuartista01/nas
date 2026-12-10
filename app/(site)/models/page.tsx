import type { Metadata } from "next";
import type { Model } from "@/data/models";
import { Suspense } from "react";
import ModelsPage from "@/components/pages/ModelsPage";
import { getModels } from "@/lib/data/catalog";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Models",
  description:
    "Every model at NAS: motorcycles and scooters. Filter by type, licence and price.",
  path: "/models",
});

// The static shell (all models) prerenders; ?category= (homepage cards) and ?search= / ?licence=
// (header search) stream in after.
// The catalog is cached (lib/data/catalog.ts), so it is part of the prerendered shell.
export default async function Page({ searchParams }: PageProps<"/models">) {
  const models = await getModels();
  return (
    <Suspense fallback={<ModelsPage models={models} />}>
      <ModelsWithQuery models={models} searchParams={searchParams} />
    </Suspense>
  );
}

async function ModelsWithQuery({ models, searchParams }: Pick<PageProps<"/models">, "searchParams"> & { models: Model[] }) {
  const { category: categoryParam, search, licence: licenceParam } = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const category = one(categoryParam);
  const query = one(search)?.slice(0, 80);
  const licence = one(licenceParam);
  // The key resets the filters when the header search links here while /models is already open.
  return (
    <ModelsPage
      key={`${category}|${query}|${licence}`}
      models={models}
      initialCategory={category}
      initialQuery={query}
      initialLicence={licence}
    />
  );
}
