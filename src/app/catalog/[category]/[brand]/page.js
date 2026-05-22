import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductGrid from "@/components/ProductGrid";
import { absoluteUrl, breadcrumbJsonLd, categoryBrandUrl, categoryBrands, categoryBreadcrumbItems, findCategoryBrand, itemListJsonLd, jsonLdScript, productsForCategoryBrand, topProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return categoryBrands.map((item) => ({ category: item.categorySlug, brand: item.brandSlug }));
}

export async function generateMetadata({ params }) {
  const { category, brand } = await params;
  const item = findCategoryBrand(category, brand);
  if (!item) return {};
  return {
    title: `${item.brand} ${item.category}: купить под заказ`,
    description: item.description,
    alternates: { canonical: absoluteUrl(categoryBrandUrl(item)) },
    openGraph: { title: item.title, description: item.description },
  };
}

export default async function CategoryBrandPage({ params }) {
  const { category, brand } = await params;
  const item = findCategoryBrand(category, brand);
  if (!item) notFound();
  const products = productsForCategoryBrand(category, brand);
  const top = topProducts(products, 36);
  const breadcrumbItems = [
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/catalog" },
    ...categoryBreadcrumbItems(item.category, item.categorySlug),
    { name: item.brand, url: categoryBrandUrl(item) },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(breadcrumbItems))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd(top))} />
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1>{item.brand} {item.category}: поставка под заказ</h1>
          <p className="lead">{item.intro}</p>
          <div className="meta-row"><span className="pill">{item.count} позиций</span><span className="pill neutral">цена по запросу</span></div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ProductGrid products={top} />
        </div>
      </section>
    </>
  );
}
