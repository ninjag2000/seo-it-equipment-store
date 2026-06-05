import products from "../src/data/products.json" with { type: "json" };
import categories from "../src/data/categories.json" with { type: "json" };
import brands from "../src/data/brands.json" with { type: "json" };
import categoryBrands from "../src/data/categoryBrands.json" with { type: "json" };

const problems = [];
if (products.length !== 2000) problems.push(`Expected 2000 products, got ${products.length}`);
if (!categories.length) problems.push("No categories generated");
if (!brands.length) problems.push("No brands generated");
if (!categoryBrands.length) problems.push("No category-brand pages generated");

const productSlugs = new Set(products.map((product) => product.slug));
if (productSlugs.size !== products.length) problems.push("Product slugs are not unique");

const missingPhoto = products.filter((product) => !product.photoUrl).length;
const categoryArtPhotos = products.filter((product) => /\/catalog-art\//.test(product.photoUrl || "")).length;
if (categoryArtPhotos > 0) problems.push(`${categoryArtPhotos} products still use category SVG art as product photos`);

const shortDescription = products.filter((product) => String(product.description || "").length < 220).length;
if (shortDescription > 0) problems.push(`${shortDescription} products have short description`);

const missingCharacteristics = products.filter((product) => !Array.isArray(product.characteristics) || product.characteristics.length < 6).length;
if (missingCharacteristics > 0) problems.push(`${missingCharacteristics} products do not have enough characteristics`);

const repeatedIntro = products.filter((product) => /По сути/i.test(product.description || "")).length;
if (repeatedIntro > 0) problems.push(`${repeatedIntro} products contain repeated intro phrase`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      products: products.length,
      categories: categories.length,
      brands: brands.length,
      categoryBrands: categoryBrands.length,
      missingPhoto,
      categoryArtPhotos,
      shortDescription,
      missingCharacteristics,
    },
    null,
    2,
  ),
);
