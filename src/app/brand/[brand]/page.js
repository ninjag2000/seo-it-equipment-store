import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductGrid from "@/components/ProductGrid";
import { absoluteUrl, brandUrl, breadcrumbJsonLd, brands, categoryBrandUrl, categoryBrands, findBrand, itemListJsonLd, jsonLdScript, productsForBrand, topProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return brands.map((brand) => ({ brand: brand.slug }));
}

export async function generateMetadata({ params }) {
  const { brand: brandSlug } = await params;
  const brand = findBrand(brandSlug);
  if (!brand) return {};
  return {
    title: brand.title,
    description: brand.description,
    alternates: { canonical: absoluteUrl(brandUrl(brand)) },
    openGraph: { title: brand.title, description: brand.description },
  };
}

export default async function BrandPage({ params }) {
  const { brand: brandSlug } = await params;
  const brand = findBrand(brandSlug);
  if (!brand) notFound();
  const products = productsForBrand(brand.slug);
  const combos = categoryBrands.filter((item) => item.brandSlug === brand.slug).slice(0, 12);
  const top = topProducts(products, 24);
  const breadcrumbItems = [
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/catalog" },
    { name: brand.name, url: brandUrl(brand) },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(breadcrumbItems))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd(top))} />
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1>{brand.name}: каталог оборудования</h1>
          <p className="lead">{brand.intro}</p>
          <div className="meta-row"><span className="pill">{brand.count} позиций</span><span className="pill neutral">{brand.categories.length} категорий</span></div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Категории {brand.name}</h2>
          <div className="grid">
            {combos.map((item) => (
              <Link className="card card-body" href={categoryBrandUrl(item)} key={item.slug}>
                <h3>{item.category}</h3>
                <p className="small muted">{item.count} позиций</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Товары {brand.name}</h2>
          <ProductGrid products={top} />
        </div>
      </section>
    </>
  );
}
