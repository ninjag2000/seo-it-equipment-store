"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Send } from "lucide-react";
import ProductImage from "./ProductImage";

const PAGE_SIZE = 30;

export default function CatalogClient({ products, categories, brands, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((product) => !category || product.categorySlug === category)
      .filter((product) => !brand || product.brandSlug === brand)
      .filter((product) => {
        if (!q) return true;
        return `${product.title} ${product.category} ${product.description} ${product.topPhrase}`.toLowerCase().includes(q);
      });
  }, [products, categories, brands, query, category, brand]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageStart = filtered.length ? (safePage - 1) * PAGE_SIZE : 0;
  const pageEnd = Math.min(pageStart + PAGE_SIZE, filtered.length);
  const pageItems = filtered.slice(pageStart, pageEnd);

  function resetPage(handler) {
    return (event) => {
      setPage(1);
      handler(event.target.value);
    };
  }

  return (
    <>
      <div className="toolbar">
        <label>
          <span className="small muted">Поиск</span>
          <input className="input" value={query} onChange={resetPage(setQuery)} placeholder="NVIDIA H100, UPS, PowerEdge..." />
        </label>
        <label>
          <span className="small muted">Категория</span>
          <select className="select" value={category} onChange={resetPage(setCategory)}>
            <option value="">Все категории</option>
            {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span className="small muted">Бренд</span>
          <select className="select" value={brand} onChange={resetPage(setBrand)}>
            <option value="">Все бренды</option>
            {brands.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
          </select>
        </label>
      </div>
      <div className="meta-row" style={{ marginBottom: 12 }}>
        <span className="pill neutral">{pageStart + 1}-{pageEnd} из {filtered.length}</span>
        <span className="small muted">Показано по {PAGE_SIZE} товаров на странице.</span>
      </div>
      <div className="table-wrap">
        <table className="catalog-table">
          <thead>
            <tr>
              <th className="thumb-cell"><Search size={16} aria-label="Фото" /></th>
              <th>Товар</th>
              <th>Категория</th>
              <th>Заявка</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((product) => (
              <tr key={product.slug}>
                <td><ProductImage className="thumb" src={product.photoUrl} alt={product.title} fallback="Фото" /></td>
                <td>
                  <strong><Link href={`/product/${product.slug}`}>{product.title}</Link></strong>
                  <div className="small muted">{product.description}</div>
                </td>
                <td>
                  <Link href={`/catalog/${product.categorySlug}`}>{product.category}</Link>
                  <div className="small muted"><Link href={`/brand/${product.brandSlug}`}>{product.manufacturer}</Link></div>
                </td>
                <td>
                  <Link className="button" href={`/request?product=${encodeURIComponent(product.title)}`}>
                    <Send size={16} aria-hidden="true" />
                    Запрос
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager catalog-pager">
        <button className="button pager-button" type="button" disabled={safePage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
          Назад
        </button>
        <span className="small muted">Страница {safePage} / {pageCount}</span>
        <button className="button pager-button" type="button" disabled={safePage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>
          Далее
        </button>
      </div>
    </>
  );
}
