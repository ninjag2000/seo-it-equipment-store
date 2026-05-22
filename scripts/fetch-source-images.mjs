import fs from "node:fs";
import path from "node:path";
import products from "../src/data/products.json" with { type: "json" };

const OUT_FILE = path.join(process.cwd(), "src", "data", "sourceImages.json");
const TIMEOUT_MS = 14000;
const CONCURRENCY = 6;

function clean(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function normalizeUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.toString();
  } catch {
    return "";
  }
}

function absolutize(src, baseUrl) {
  try {
    return new URL(src, baseUrl).toString();
  } catch {
    return "";
  }
}

function imageUrl(value) {
  const url = clean(value)
    .replace(/\\+$/, "")
    .replace(/&amp;/gi, "&")
    .replace(/^\/\//, "https://");
  if (!/^https?:\/\//i.test(url)) return "";
  if (!/\.(?:jpg|jpeg|png|webp)(?:[?#]|$)/i.test(url)) return "";
  if (/favicon|logo|icon|sprite|placeholder|refund|secure-payment|customer-support|repair/i.test(url)) return "";
  return url;
}

function tokens(value) {
  return clean(value)
    .toLowerCase()
    .split(/[^a-z0-9а-яё]+/i)
    .filter((token) => token.length >= 2 && !["lab", "the", "and", "for", "with", "plus", "combo"].includes(token));
}

function metaImages(html, baseUrl) {
  const images = [];
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    const name = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (!name || !/image/.test(name)) continue;
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1];
    const url = imageUrl(absolutize(content, baseUrl));
    if (url) images.push({ url, context: tag, kind: "meta" });
  }
  return images;
}

function imgTagImages(html, baseUrl) {
  const images = [];
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const src = tag.match(/\b(?:src|data-src|data-original)=["']([^"']+)["']/i)?.[1];
    const srcset = tag.match(/\bsrcset=["']([^"']+)["']/i)?.[1];
    const candidates = [];
    if (src) candidates.push(src);
    if (srcset) {
      for (const part of srcset.split(/,\s*(?=(?:https?:)?\/\/|\/|[A-Za-z0-9._-]+\/)/)) {
        candidates.push(part.trim().split(/\s+/)[0]);
      }
    }
    for (const candidate of candidates) {
      const url = imageUrl(absolutize(candidate, baseUrl));
      if (url) images.push({ url, context: tag, kind: "img" });
    }
  }
  return images;
}

function rawImages(html, baseUrl) {
  const images = [];
  const re = /https?:\/\/[^"'<>\\\s]+(?:jpg|jpeg|png|webp)(?:[^"'<>\\\s]*)?/gi;
  for (const match of html.matchAll(re)) {
    const url = imageUrl(absolutize(match[0], baseUrl));
    if (url) images.push({ url, context: match[0], kind: "raw" });
  }
  return images;
}

function scoreImage(candidate, product) {
  const haystack = `${candidate.url} ${candidate.context}`.toLowerCase();
  let score = candidate.kind === "meta" ? 60 : candidate.kind === "img" ? 35 : 15;

  const modelTokens = tokens(product.model);
  const titleTokens = tokens(product.title);
  const manufacturerTokens = tokens(product.manufacturer);
  const matchedModelTokens = modelTokens.filter((token) => haystack.includes(token));
  const matchedTitleTokens = titleTokens.filter((token) => haystack.includes(token));

  for (const token of matchedModelTokens) score += 80;
  for (const token of manufacturerTokens) if (haystack.includes(token)) score += 35;
  if (matchedTitleTokens.length >= Math.min(2, titleTokens.length)) score += 80;
  if (/product|products|files|cdn|media|shopify|bblcdn|store/.test(haystack)) score += 20;
  if (/collection|banner|hero|logo|favicon|icon|accessor|filament|consumable|spool|plate|nozzle/.test(haystack)) score -= 80;
  if (/articulated|stegosaurus|christmas|santa|halloween|ghost|tortoise|sloth|fidget|creator|inspired|home-use|fashion|toy|bambu_studio|software|consumables|category_photos|voucher|gift-card/.test(haystack)) {
    score -= 180;
  }
  if (/\/assets\/header\/product_|compressed|\/content\/images\/product\//.test(haystack)) score += 70;
  if (/__op__resize|w_640|w_750|1600|ha$/i.test(candidate.url)) score += 10;

  if (!matchedModelTokens.length && candidate.kind !== "meta") score -= 120;
  return score;
}

function pickImage(html, product, baseUrl) {
  const candidates = [
    ...metaImages(html, baseUrl),
    ...imgTagImages(html, baseUrl),
    ...rawImages(html, baseUrl),
  ];
  const unique = [...new Map(candidates.map((item) => [item.url, item])).values()];
  const best = unique
    .map((candidate) => ({ ...candidate, score: scoreImage(candidate, product) }))
    .sort((a, b) => b.score - a.score)[0];
  return best && best.score >= 120 ? best : null;
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; catalog-image-enricher/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok && response.status !== 404) return { ok: false, status: response.status, html: "" };
    if (!/html|text/i.test(contentType)) return { ok: false, status: response.status, html: "" };
    return { ok: true, status: response.status, html: await response.text() };
  } catch (error) {
    return { ok: false, status: 0, error: error?.name || "FetchError", html: "" };
  } finally {
    clearTimeout(timer);
  }
}

async function worker(queue, resultBySlug) {
  while (queue.length) {
    const product = queue.shift();
    const pageUrl = normalizeUrl(product.sourceUrl);
    const fetched = await fetchHtml(pageUrl);
    const image = fetched.ok ? pickImage(fetched.html, product, pageUrl) : null;
    resultBySlug[product.slug] = {
      slug: product.slug,
      title: product.title,
      pageUrl,
      status: fetched.status,
      ok: Boolean(image?.url),
      photoUrl: image?.url || "",
      imageSource: image ? `source_page_${image.kind}: ${pageUrl}` : "",
      score: image?.score || 0,
      fetchedAt: new Date().toISOString(),
    };
    console.log(`${resultBySlug[product.slug].ok ? "OK" : "MISS"} ${product.slug} ${resultBySlug[product.slug].score}`);
  }
}

const queue = products.filter((product) => product.sourceUrl);
const resultBySlug = {};
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue, resultBySlug)));

const images = Object.values(resultBySlug);
fs.writeFileSync(OUT_FILE, JSON.stringify(images, null, 2), "utf8");
console.log(
  JSON.stringify(
    {
      products: images.length,
      ok: images.filter((item) => item.ok).length,
      missed: images.filter((item) => !item.ok).length,
      outFile: OUT_FILE,
    },
    null,
    2,
  ),
);
