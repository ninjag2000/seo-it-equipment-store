import CatalogClient from "@/components/CatalogClient";
import Breadcrumbs from "@/components/Breadcrumbs";
import { absoluteUrl, breadcrumbJsonLd, categories, itemListJsonLd, jsonLdScript, products, topProducts, brands } from "@/lib/catalog";

export const metadata = {
  title: "Каталог IT-оборудования под заказ",
  description: "5000 позиций: серверы, GPU, UPS, блоки питания, сетевое оборудование, spare parts и аксессуары для поставок в РФ/РБ.",
  alternates: { canonical: absoluteUrl("/catalog") },
};

export default async function CatalogPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams?.search;
  const initialQuery = Array.isArray(search) ? search[0] : search || "";
  const list = topProducts(products, 50);
  const breadcrumbItems = [{ name: "Главная", url: "/" }, { name: "Каталог", url: "/catalog" }];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(breadcrumbItems))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd(list))} />
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1 className="catalog-heading">
            <span>Каталог</span>{" "}
            <span className="nowrap">IT-оборудования</span>{" "}
            <span>под заказ</span>
          </h1>
          <p className="lead">Серверы, GPU, процессоры, сетевое оборудование, ИБП, блоки питания, комплектующие и сервисные запасные части. Цены уточняются по заявке.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <CatalogClient products={products} categories={categories} brands={brands} initialQuery={initialQuery} />
        </div>
      </section>
    </>
  );
}
