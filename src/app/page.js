import Link from "next/link";
import { ArrowRight, Database, Server, ShieldCheck, Zap } from "lucide-react";
import { categories, brands, featured, stats } from "@/lib/catalog";
import ProductGrid from "@/components/ProductGrid";

export default function HomePage() {
  const topCategories = categories.slice(0, 8);
  const topBrands = brands.slice(0, 10);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">B2B-каталог IT-оборудования под заказ</div>
            <h1>Серверы, NVIDIA GPU, UPS и комплектующие для поставок в РФ и РБ</h1>
            <p className="lead">Каталог на основе 5000 востребованных позиций: серверные платформы, ускорители, процессоры, сетевое оборудование, блоки питания, ИБП, spare parts и аксессуары.</p>
            <div className="actions">
              <Link className="button primary" href="/catalog">Открыть каталог <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link className="button" href="/request">Запросить поставку</Link>
            </div>
          </div>
          <div className="hero-panel">
            <div className="hero-panel-head">
              <span>Каталог поставок</span>
              <strong>RF / BY</strong>
            </div>
            <div className="metric-grid">
              <div className="metric"><strong>{stats.productCount}</strong><span>товаров</span></div>
              <div className="metric"><strong>{stats.categoryCount}</strong><span>категории</span></div>
              <div className="metric"><strong>{stats.brandCount}</strong><span>бренда</span></div>
              <div className="metric"><strong>{stats.categoryBrandCount}</strong><span>SEO-связок</span></div>
            </div>
            <div className="hero-panel-foot">
              <span>Серверы, GPU, питание, сети и сервисные компоненты</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Ключевые направления</h2>
          <div className="grid">
            {[
              ["NVIDIA и GPU", "Ускорители, DGX, серверы AI-инфраструктуры", "/brand/nvidia", Database],
              ["Серверное оборудование", "Rack, blade, compute, storage и платформы ЦОД", "/catalog/server-equipment-oem-nvidia-servers", Server],
              ["UPS и питание", "ИБП, блоки питания, PDU и энергетический резерв", "/catalog/power-equipment-rackmount-ups-1-10kva", Zap],
              ["Запчасти и FRU", "Модули, кабели, вентиляторы, rails, kits", "/catalog/spare-parts-and-accessories-dell-drive-backplanes", ShieldCheck],
            ].map(([title, text, href, Icon]) => (
              <Link className="card card-body" href={href} key={title}>
                <Icon size={24} aria-hidden="true" />
                <h3>{title}</h3>
                <p className="small muted">{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Популярные категории</h2>
          <div className="grid">
            {topCategories.map((category) => (
              <Link className="card card-body" href={`/catalog/${category.slug}`} key={category.slug}>
                <h3>{category.name}</h3>
                <p className="small muted">{category.count} позиций</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>NVIDIA и AI-инфраструктура</h2>
          <ProductGrid products={featured.nvidia.slice(0, 8)} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Бренды для закупок</h2>
          <div className="grid">
            {topBrands.map((brand) => (
              <Link className="card card-body" href={`/brand/${brand.slug}`} key={brand.slug}>
                <h3>{brand.name}</h3>
                <p className="small muted">{brand.count} позиций в каталоге</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
