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
            <div className="eyebrow">B2B-каталог IT-оборудования и запчастей</div>
            <h1>AI-серверы, storage, сети и spare parts для поставок под заказ</h1>
            <p className="lead">
              Новый каталог на основе 2000 позиций: premium-оборудование от $50K,
              серверные запчасти, storage FRU, сетевые модули, кабели, блоки
              питания, UPS, лицензии и сервисные комплекты.
            </p>
            <div className="actions">
              <Link className="button primary" href="/catalog">
                Открыть каталог <ArrowRight size={18} aria-hidden="true" />
              </Link>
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
              <div className="metric"><strong>{stats.categoryCount}</strong><span>категорий</span></div>
              <div className="metric"><strong>{stats.brandCount}</strong><span>бренда</span></div>
              <div className="metric"><strong>{stats.categoryBrandCount}</strong><span>связок</span></div>
            </div>
            <div className="hero-panel-foot">
              <span>Premium-системы, комплектующие, FRU, power, storage, сети и сервисный запас</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Ключевые направления</h2>
          <div className="grid">
            {[
              ["NVIDIA и GPU", "DGX, HGX, B200/H200/H100, RTX PRO и AI-rack конфигурации", "/brand/nvidia", Database],
              ["Серверы и AI/HPC", "GPU-серверы, rack systems, modular infrastructure и mission-critical платформы", "/catalog/ai-gpu-server", Server],
              ["Storage и backup", "Enterprise storage, NAS, AI data platform, backup appliances и tape libraries", "/catalog/enterprise-storage", Zap],
              ["Запчасти и FRU", "SSD, DIMM, PSU, fans, rails, optics, NIC, лицензии и service kits", "/catalog/server-spare-parts", ShieldCheck],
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
