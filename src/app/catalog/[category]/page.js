import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductGrid from "@/components/ProductGrid";
import { absoluteUrl, breadcrumbJsonLd, categories, categoryBrandUrl, categoryBrands, categoryBreadcrumbItems, findCategory, itemListJsonLd, jsonLdScript, productsForCategory, topProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }) {
  const { category: categorySlug } = await params;
  const category = findCategory(categorySlug);
  if (!category) return {};
  return {
    title: category.title,
    description: category.description,
    alternates: { canonical: absoluteUrl(`/catalog/${category.slug}`) },
    openGraph: { title: category.title, description: category.description },
  };
}

export default async function CategoryPage({ params }) {
  const { category: categorySlug } = await params;
  const category = findCategory(categorySlug);
  if (!category) notFound();
  const products = productsForCategory(category.slug);
  const combos = categoryBrands.filter((item) => item.categorySlug === category.slug).slice(0, 12);
  const top = topProducts(products, 24);
  const breadcrumbItems = [
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/catalog" },
    ...categoryBreadcrumbItems(category.name, category.slug),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(breadcrumbItems))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd(top))} />
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1>{category.name}: купить под заказ</h1>
          <p className="lead">{category.intro}</p>
          <div className="meta-row"><span className="pill">{category.count} позиций</span></div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Производители в категории</h2>
          <div className="grid">
            {combos.map((item) => (
              <Link className="card card-body" href={categoryBrandUrl(item)} key={item.slug}>
                <h3>{item.brand}</h3>
                <p className="small muted">{item.count} позиций · {category.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Товары категории</h2>
          <ProductGrid products={top} />
        </div>
      </section>
    </>
  );
}
