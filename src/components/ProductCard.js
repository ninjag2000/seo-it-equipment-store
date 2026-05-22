import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { compactText, productUrl } from "@/lib/catalog";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }) {
  return (
    <article className="card product-card">
      <Link href={productUrl(product)} className="product-image" aria-label={product.title}>
        <ProductImage src={product.photoUrl} alt={product.title} />
      </Link>
      <div className="card-body">
        <div className="meta-row">
          <span className="pill">{product.manufacturer}</span>
        </div>
        <h3><Link href={productUrl(product)}>{product.title}</Link></h3>
        <p className="small muted">{compactText(product.description || product.demand, 140)}</p>
        <div className="meta-row">
          <span className="small muted">{product.category}</span>
        </div>
        <div className="actions" style={{ marginTop: "auto" }}>
          <Link className="button primary" href={`/request?product=${encodeURIComponent(product.title)}`}>
            <Send size={16} aria-hidden="true" />
            Запросить
          </Link>
          <Link className="button icon" href={productUrl(product)} aria-label={`Открыть ${product.title}`}>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
