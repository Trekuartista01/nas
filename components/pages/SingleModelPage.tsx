import ModelFeatures from "@/components/catalog/ModelFeatures";
import { ModelIntro, ModelRelated } from "@/components/catalog/ModelStory";
import ProductDetail from "@/components/catalog/ProductDetail";
import ProductStage from "@/components/catalog/ProductStage";
import SpecsSection from "@/components/catalog/SpecsSection";
import JsonLd from "@/components/seo/JsonLd";
import { DEFAULT_FEATURES, DEFAULT_MEDIA, getModelDetails, getModelStage, MODEL_VIEW_LABEL } from "@/data/model-details";
import { getShowcase } from "@/data/model-showcase";
import { modelSpecs, modelSpecValue, TYPE_LABEL, type Model } from "@/data/models";
import { productSchema } from "@/lib/structured-data";

/** One-line description for search results, link previews and structured data. */
export function modelDescription(m: Model): string {
  return `${m.brand} ${m.name}: ${TYPE_LABEL[m.type].toLowerCase()}, ${m.cc} cc, ${m.licence} licence. At NAS.`;
}

/** Same type first, then the rest. */
function related(m: Model, all: Model[], count = 3): Model[] {
  const others = all.filter((x) => x.slug !== m.slug);
  return [...others.filter((x) => x.type === m.type), ...others.filter((x) => x.type !== m.type)].slice(0, count);
}

/**
 * /models/[slug] (design: Frame 27764, Nov 2026). Full-screen ProductStage (studio photos + 360° video, view panel on the left, Dec 2026), name + colours, the
 * specs strip with the price, the tagline and the big media block, SPECS, the feature strips and
 * "You may also like" with the homepage Range cards (ProductDetail + ModelStory + ModelFeatures). Per-model copy and media: data/model-details.ts;
 * cut-out and colours: data/model-showcase.ts. (The earlier ModelShowcase hero was removed with the financing, Nov 2026.)
 * `all`: every published model (related row), loaded on the server.
 */
export default function SingleModelPage({ model: m, all }: { model: Model; all: Model[] }) {
  const d = getModelDetails(m.slug);
  const show = getShowcase(m.slug);
  const side = d.views?.ANASH ?? show?.cutout ?? m.image;

  return (
    <>
      <JsonLd
        data={productSchema({
          name: `${m.brand} ${m.name}`,
          brand: m.brand,
          path: `/models/${m.slug}`,
          description: modelDescription(m),
          category: TYPE_LABEL[m.type],
          image: m.image,
          price: m.price,
        })}
      />
      <ProductDetail
        brand={m.brand}
        name={m.name}
        word={`${m.brand} ${m.name}`}
        views={[{ label: MODEL_VIEW_LABEL.ANASH, image: side }]}
        stage={<ProductStage title={`${m.brand} ${m.name}`} stage={getModelStage(m.slug)} isNew={m.isNew} />}
        colours={show?.colours}
        isNew={m.isNew}
        specs={[
          { value: String(m.cc), unit: "cc", label: { sq: "Motori", en: "Engine" } },
          { value: modelSpecValue(m.slug, "powerKw", "--"), unit: "kW", label: { sq: "Fuqia", en: "Power" } },
          { value: m.licence, label: { sq: "Patenta", en: "Licence" } },
          { value: modelSpecValue(m.slug, "weightKg", "--"), unit: "kg", label: { sq: "Pesha", en: "Weight" } },
        ]}
        price={m.price}
        related={[]}
        details={
          <>
            <ModelIntro name={`${m.brand} ${m.name}`} tagline={d.tagline} media={d.media ?? DEFAULT_MEDIA} />
            <SpecsSection groups={modelSpecs(m)} sheetUrl={`/models/${m.slug}/brochure.pdf`} />
            <ModelFeatures features={d.features ?? DEFAULT_FEATURES} />
          </>
        }
      />
      <ModelRelated models={related(m, all)} />
    </>
  );
}
