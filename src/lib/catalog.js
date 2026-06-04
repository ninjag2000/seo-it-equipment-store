import products from "@/data/products.json";
import categories from "@/data/categories.json";
import brands from "@/data/brands.json";
import categoryBrands from "@/data/categoryBrands.json";
import featured from "@/data/featured.json";
import stats from "@/data/stats.json";

export const SITE = {
  name: "IT Supply RF/BY",
  url: process.env.NEXT_PUBLIC_SITE_URL || stats.siteUrl || "https://it-equipment.example",
  email: "sales@example.com",
  telegram: "https://t.me/example_supply",
};

export { products, categories, brands, categoryBrands, featured, stats };

export function absoluteUrl(path = "") {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function productUrl(product) {
  return `/product/${product.slug}`;
}

export function categoryUrl(category) {
  return `/catalog/${category.slug}`;
}

export function brandUrl(brand) {
  return `/brand/${brand.slug}`;
}

export function categoryBrandUrl(item) {
  return `/catalog/${item.categorySlug}/${item.brandSlug}`;
}

export function categoryBreadcrumbItems(categoryName, categorySlug) {
  const parts = String(categoryName || "").split("/").map((part) => part.trim()).filter(Boolean);
  if (parts.length <= 1) return [{ name: categoryName, url: `/catalog/${categorySlug}` }];

  return parts.map((part, index) => ({
    name: part,
    url: index === parts.length - 1
      ? `/catalog/${categorySlug}`
      : `/catalog?search=${encodeURIComponent(parts.slice(0, index + 1).join(" / "))}`,
  }));
}

export function findProduct(slug) {
  return products.find((product) => product.slug === slug);
}

export function findCategory(slug) {
  return categories.find((category) => category.slug === slug);
}

export function findBrand(slug) {
  return brands.find((brand) => brand.slug === slug);
}

export function findCategoryBrand(categorySlug, brandSlug) {
  return categoryBrands.find((item) => item.categorySlug === categorySlug && item.brandSlug === brandSlug);
}

export function productsForCategory(slug) {
  return products.filter((product) => product.categorySlug === slug);
}

export function productsForBrand(slug) {
  return products.filter((product) => product.brandSlug === slug);
}

export function productsForCategoryBrand(categorySlug, brandSlug) {
  return products.filter((product) => product.categorySlug === categorySlug && product.brandSlug === brandSlug);
}

export function topProducts(list, limit = 24) {
  return [...list].sort((a, b) => a.rank - b.rank).slice(0, limit);
}

export function compactText(text, max = 150) {
  const value = String(text || "");
  return value.length > max ? `${value.slice(0, max - 1).trim()}...` : value;
}

export function jsonLdScript(data) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function itemListJsonLd(items, baseUrl = "") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.slice(0, 50).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`${baseUrl || productUrl(product)}`),
      name: product.title,
    })),
  };
}

export function productJsonLd(product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.photoUrl,
    description: product.description,
    brand: { "@type": "Brand", name: product.manufacturer },
    category: product.category,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/PreOrder",
      priceCurrency: "USD",
      price: String(product.priceUsd || 0),
      url: absoluteUrl(productUrl(product)),
    },
  };
}
