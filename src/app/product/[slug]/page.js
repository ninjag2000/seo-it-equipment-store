import { notFound } from "next/navigation";
import Link from "next/link";
import { Send } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductImage from "@/components/ProductImage";
import { absoluteUrl, breadcrumbJsonLd, categoryBreadcrumbItems, findProduct, jsonLdScript, productJsonLd, productUrl, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return {};
  const title = `${product.title}: купить под заказ`;
  const description = `${product.title} (${product.category}) для B2B-закупки. ${product.description || product.demand}`.slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(productUrl(product)) },
    openGraph: { title, description, images: [product.photoUrl] },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();
  const breadcrumbItems = [
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/catalog" },
    ...categoryBreadcrumbItems(product.category, product.categorySlug),
    { name: product.title, url: productUrl(product) },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(productJsonLd(product))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(breadcrumbItems))} />
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1>{product.title}</h1>
          <div className="meta-row"><span className="pill">{product.manufacturer}</span><span className="pill neutral">{product.priceLabel}</span></div>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <div className="detail-image">
            <ProductImage src={product.photoUrl} alt={product.title} />
          </div>
          <aside className="card card-body">
            <h2>Запрос поставки</h2>
            <p className="muted">Уточним доступность, срок, аналоги и условия поставки под вашу спецификацию.</p>
            <Link className="button primary" href={`/request?product=${encodeURIComponent(product.title)}`}>
              <Send size={16} aria-hidden="true" />
              Запросить цену
            </Link>
            <div className="spec-list">
              <div className="spec"><strong>Категория</strong><Link href={`/catalog/${product.categorySlug}`}>{product.category}</Link></div>
              <div className="spec"><strong>Бренд</strong><Link href={`/brand/${product.brandSlug}`}>{product.manufacturer}</Link></div>
            </div>
          </aside>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="product-info-stack">
            <div className="card card-body">
              <h3>Описание товара</h3>
              <p className="muted">{product.description}</p>
              {product.characteristics?.length ? (
                <ul className="feature-list">
                  {product.characteristics.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : null}
            </div>
            <div className="card card-body"><h3>Кто покупает</h3><p className="muted">{product.buyers}</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
