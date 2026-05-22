import { absoluteUrl, brands, categories, categoryBrands, brandUrl, categoryUrl, categoryBrandUrl, productUrl, products } from "@/lib/catalog";

export default function sitemap() {
  const now = new Date();
  return [
    { url: absoluteUrl("/"), lastModified: now, priority: 1 },
    { url: absoluteUrl("/catalog"), lastModified: now, priority: 0.95 },
    { url: absoluteUrl("/request"), lastModified: now, priority: 0.5 },
    ...categories.map((category) => ({ url: absoluteUrl(categoryUrl(category)), lastModified: now, priority: 0.85 })),
    ...brands.map((brand) => ({ url: absoluteUrl(brandUrl(brand)), lastModified: now, priority: 0.8 })),
    ...categoryBrands.map((item) => ({ url: absoluteUrl(categoryBrandUrl(item)), lastModified: now, priority: 0.75 })),
    ...products.map((product) => ({ url: absoluteUrl(productUrl(product)), lastModified: now, priority: 0.55 })),
  ];
}
