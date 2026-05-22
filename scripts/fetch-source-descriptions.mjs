import fs from "node:fs";
import path from "node:path";
import products from "../src/data/products.json" with { type: "json" };

const OUT_FILE = path.join(process.cwd(), "src", "data", "sourceDescriptions.json");
const TIMEOUT_MS = 12000;
const CONCURRENCY = 8;

function clean(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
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

function decodeAttr(value) {
  return clean(value)
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x27;/gi, "'");
}

function metaContent(html, names) {
  const candidates = [];
  const metaRe = /<meta\b[^>]*>/gi;
  for (const match of html.matchAll(metaRe)) {
    const tag = match[0];
    const name = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1];
    if (name && content && names.includes(name)) candidates.push(decodeAttr(content));
  }
  return candidates;
}

function scriptJsonLdDescriptions(html) {
  const candidates = [];
  const scriptRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(scriptRe)) {
    const raw = clean(match[1]);
    if (!raw) continue;
    try {
      collectJsonLd(JSON.parse(raw), candidates);
    } catch {
      // Some sites ship invalid JSON-LD; meta tags will still cover many cases.
    }
  }
  return candidates;
}

function collectJsonLd(node, candidates) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLd(item, candidates);
    return;
  }
  if (typeof node !== "object") return;

  const type = Array.isArray(node["@type"]) ? node["@type"].join(" ") : String(node["@type"] || "");
  if (/Product|SoftwareApplication|IndividualProduct|Thing/i.test(type) && node.description) {
    candidates.push(clean(node.description));
  }
  if (node["@graph"]) collectJsonLd(node["@graph"], candidates);
  if (node.mainEntity) collectJsonLd(node.mainEntity, candidates);
  if (node.offers) collectJsonLd(node.offers, candidates);
}

function scoreDescription(text, product) {
  const value = clean(text);
  if (value.length < 40 || value.length > 700) return -100;
  if (/cookie|privacy|subscribe|javascript|enable cookies|access denied|captcha/i.test(value)) return -100;

  let score = Math.min(value.length, 220);
  const modelTokens = String(product.model || "")
    .toLowerCase()
    .split(/[^a-z0-9а-яё]+/i)
    .filter((token) => token.length >= 2);
  const lower = value.toLowerCase();
  const matchedModelTokens = modelTokens.filter((token) => lower.includes(token));
  if (!matchedModelTokens.length) return -100;
  for (const token of modelTokens) {
    if (lower.includes(token)) score += 40;
  }
  if (product.manufacturer && lower.includes(String(product.manufacturer).toLowerCase())) score += 60;
  if (product.category && lower.includes(String(product.category).split("/")[0].trim().toLowerCase())) score += 20;
  return score;
}

function pickDescription(html, product) {
  const candidates = [
    ...scriptJsonLdDescriptions(html),
    ...metaContent(html, ["og:description", "twitter:description", "description"]),
  ]
    .map(clean)
    .filter(Boolean);

  const unique = [...new Map(candidates.map((item) => [item.toLowerCase(), item])).values()];
  const best = unique
    .map((description) => ({ description, score: scoreDescription(description, product) }))
    .sort((a, b) => b.score - a.score)[0];
  return best && best.score >= 120 ? best.description : "";
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; catalog-description-enricher/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) return { ok: false, status: response.status, html: "" };
    if (!/html|text/i.test(contentType)) return { ok: false, status: response.status, html: "" };
    return { ok: true, status: response.status, html: await response.text() };
  } catch (error) {
    return { ok: false, status: 0, error: error?.name || "FetchError", html: "" };
  } finally {
    clearTimeout(timer);
  }
}

async function worker(queue, resultByUrl) {
  while (queue.length) {
    const product = queue.shift();
    const url = normalizeUrl(product.sourceUrl);
    const fetched = await fetchHtml(url);
    const description = fetched.ok ? pickDescription(fetched.html, product) : "";
    resultByUrl[url] = {
      url,
      status: fetched.status,
      ok: Boolean(fetched.ok && description),
      title: product.title,
      description,
      fetchedAt: new Date().toISOString(),
    };
    console.log(`${resultByUrl[url].ok ? "OK" : "MISS"} ${url}`);
  }
}

const firstProductByUrl = new Map();
for (const product of products) {
  const url = normalizeUrl(product.sourceUrl);
  if (url && !firstProductByUrl.has(url)) firstProductByUrl.set(url, product);
}

const queue = [...firstProductByUrl.values()];
const resultByUrl = {};
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue, resultByUrl)));

const descriptions = Object.values(resultByUrl);
fs.writeFileSync(OUT_FILE, JSON.stringify(descriptions, null, 2), "utf8");

console.log(
  JSON.stringify(
    {
      urls: descriptions.length,
      ok: descriptions.filter((item) => item.ok).length,
      missed: descriptions.filter((item) => !item.ok).length,
      outFile: OUT_FILE,
    },
    null,
    2,
  ),
);
