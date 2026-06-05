import fs from "node:fs";
import path from "node:path";
import xlsx from "xlsx";
import slugify from "slugify";

const ROOT = process.cwd();
const SOURCE_XLSX = path.join(ROOT, "source-data", "premium_it_equipment_50k_plus.xlsx");
const OUT_DIR = path.join(ROOT, "src", "data");
const SITE_URL = "https://it-equipment.example";

const VENDORS = [
  "Pure Storage",
  "Dell Technologies",
  "APC Schneider",
  "Spectra Logic",
  "VAST Data",
  "Supermicro",
  "Schneider",
  "Palo Alto",
  "Check Point",
  "NetApp",
  "Lenovo",
  "NVIDIA",
  "Cisco",
  "Arista",
  "Juniper",
  "Oracle",
  "Vertiv",
  "Dell",
  "HPE",
  "IBM",
  "ASUS",
  "Gigabyte",
  "GIGABYTE",
  "Lambda",
  "Huawei",
  "Hitachi",
  "Infinidat",
  "Qumulo",
  "Nutanix",
  "Veritas",
  "Rubrik",
  "Cohesity",
  "Fortinet",
  "Imperva",
  "Trellix",
  "A10",
  "Nokia",
  "Ciena",
  "Infinera",
  "Keysight",
  "Spirent",
  "Raritan",
  "Opengear",
  "Avocent",
  "Eaton",
  "Stulz",
  "WEKA",
  "DDN",
];

const CATEGORY_IMAGES = [
  ["AI GPU Server", "/catalog-art/ai-gpu-server.svg"],
  ["AI Inference Server", "/catalog-art/ai-gpu-server.svg"],
  ["AI Cluster", "/catalog-art/ai-rack.svg"],
  ["AI Rack", "/catalog-art/ai-rack.svg"],
  ["HPC Cluster", "/catalog-art/ai-rack.svg"],
  ["Enterprise Storage", "/catalog-art/storage.svg"],
  ["All-Flash NAS", "/catalog-art/storage.svg"],
  ["AI Data Platform", "/catalog-art/storage.svg"],
  ["AI Storage", "/catalog-art/storage.svg"],
  ["Storage Spare Parts", "/catalog-art/storage-spare.svg"],
  ["Datacenter Networking", "/catalog-art/networking.svg"],
  ["Core Routing", "/catalog-art/networking.svg"],
  ["Optical Transport", "/catalog-art/networking.svg"],
  ["Network Test", "/catalog-art/networking.svg"],
  ["Networking Spare Parts", "/catalog-art/networking-spare.svg"],
  ["Security Appliance", "/catalog-art/security.svg"],
  ["Application Delivery", "/catalog-art/security.svg"],
  ["Backup Appliance", "/catalog-art/backup.svg"],
  ["Tape Library", "/catalog-art/backup.svg"],
  ["Power Infrastructure", "/catalog-art/power.svg"],
  ["Power Spare Parts", "/catalog-art/power.svg"],
  ["Cooling Infrastructure", "/catalog-art/cooling.svg"],
  ["Datacenter Infrastructure", "/catalog-art/datacenter.svg"],
  ["Blade / Modular", "/catalog-art/server-spare.svg"],
  ["Server Spare Parts", "/catalog-art/server-spare.svg"],
  ["Rack Accessories", "/catalog-art/server-spare.svg"],
  ["KVM / OOB", "/catalog-art/server-spare.svg"],
  ["Software Licenses", "/catalog-art/software.svg"],
  ["Database Appliance", "/catalog-art/datacenter.svg"],
  ["Mainframe / LinuxONE", "/catalog-art/datacenter.svg"],
  ["Mission-Critical Server", "/catalog-art/datacenter.svg"],
  ["HCI Platform", "/catalog-art/datacenter.svg"],
  ["AI Workstation", "/catalog-art/ai-gpu-server.svg"],
];

const PRODUCT_PHOTO_RULES = [
  {
    pattern: /dell.*(poweredge|integrated rack|xe9680|ai rack)|poweredge/i,
    photoUrl: "/product-images/dell-poweredge-xe9680l.jpg",
    imageSource: "local_official_manual_photo: Dell PowerEdge rack server front view",
  },
  {
    pattern: /dell.*(r7725|r770|r760|r660)/i,
    photoUrl: "/product-images/dell-poweredge-r7725.jpg",
    imageSource: "local_official_manual_photo: Dell PowerEdge R-series server",
  },
  {
    pattern: /nvidia.*dgx superpod|dgx superpod|dgx basepod/i,
    photoUrl: "https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs22/dgx-superpod/dgx-superpod-1-og.jpg",
    imageSource: "official_product_page: https://www.nvidia.com/en-us/data-center/dgx-superpod/",
  },
  {
    pattern: /nvidia.*dgx.*(gb300|b300|gb200|b200|h200)/i,
    photoUrl: "https://www.nvidia.com/content/nvidiaGDC/us/en_US/data-center/dgx-superpod/_jcr_content/root/responsivegrid/nv_container_604995544/nv_container_copy/nv_teaser_copy_copy__699690729.coreimg.jpeg/1771919507330/dgx-vera-rubin-nvl72-1.jpeg",
    imageSource: "official_product_page: https://www.nvidia.com/en-us/data-center/dgx-superpod/",
  },
  {
    pattern: /pure storage.*(flashblade|blade|flasharray|directflash|evergreen)|flashblade|flasharray/i,
    photoUrl: "https://www.everpuredata.com/content/dam/purestorage/2026/og/unstructured-data-storage-fb-og.jpg.imgw.720.720.jpg",
    imageSource: "official_product_page: https://www.everpuredata.com/products/unstructured-data-storage.html",
  },
  {
    pattern: /cisco.*(nexus|9364|9508|9808)|nexus/i,
    photoUrl: "https://www.cisco.com/c/dam/en/us/products/collateral/switches/nexus-9000-series-switches/nexus-9364c-h1-switch-ds.docx/_jcr_content/renditions/nexus-9364c-h1-switch-ds_0.png",
    imageSource: "official_datasheet_image: https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/nexus-9364c-h1-switch-ds.html",
  },
  {
    pattern: /lenovo.*(sd650|sd665|neptune|thinksystem)/i,
    photoUrl: "https://pubs.lenovo.com/sd650-i-v3/img/product_soc.png",
    imageSource: "official_docs_image: https://pubs.lenovo.com/sd650-i-v3/sd650v3_introduction",
  },
  {
    pattern: /ibm.*(linuxone|z16|z17|rockhopper|emperor)/i,
    photoUrl: "https://www.ibm.com/content/dam/worldwide-content/creative-assets/s-migr/ul/g/97/15/ibm-linuxone-4-sustainability-leadspace.png/_jcr_content/renditions/cq5dam.web.1280.1280.jpeg",
    imageSource: "official_product_page: https://www.ibm.com/products/linuxone-4",
  },
  {
    pattern: /oracle.*(exadata|x10m)/i,
    photoUrl: "https://www.oracle.com/a/ocom/img/rc59alt-exadata-db-on-exascale-infrastructure.png",
    imageSource: "official_product_page: https://www.oracle.com/engineered-systems/exadata/",
  },
  {
    pattern: /huawei.*(oceanstor|dorado)/i,
    photoUrl: "https://e.huawei.com/marketingcloud/pep/asset/2000000101/images/products/storage/all-flash-storage/dorado-8000-18000/dorado-8000-18000-list.png",
    imageSource: "official_product_family_page: https://e.huawei.com/en/products/storage/all-flash-storage/dorado-8000-18000",
  },
  {
    pattern: /hitachi.*(vsp|virtual storage platform)/i,
    photoUrl: "https://s7d9.scene7.com/is/image/hitachivantara/storageplatform-hero-rectangular:ogimage?fmt=webp",
    imageSource: "official_product_family_page: https://www.hitachivantara.com/en-us/products/storage-platforms/virtual-storage-platform-one",
  },
  {
    pattern: /juniper.*(ptx|router)/i,
    photoUrl: "https://www.juniper.net/content/dam/www/assets/images/us/en/products/routers/ptx-series/ptx10016/ptx10016-front.png",
    imageSource: "official_product_family_page: https://www.juniper.net/us/en/products/routers/ptx-series/ptx10016-packet-transport-router.html",
  },
];

function clean(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function slugBase(value) {
  return slugify(clean(value), { lower: true, strict: true, locale: "en" }) || "item";
}

function uniqueSlug(base, seen) {
  let slug = base;
  let index = 2;
  while (seen.has(slug)) {
    slug = `${base}-${index}`;
    index += 1;
  }
  seen.add(slug);
  return slug;
}

function parseVendor(title) {
  const normalized = clean(title);
  const vendor = VENDORS.find((item) => normalized.toLowerCase().startsWith(item.toLowerCase()));
  if (!vendor) return { manufacturer: normalized.split(" ")[0] || "Enterprise", model: normalized };
  return {
    manufacturer: vendor === "GIGABYTE" ? "Gigabyte" : vendor,
    model: clean(normalized.slice(vendor.length)) || normalized,
  };
}

function imageForCategory(category) {
  const match = CATEGORY_IMAGES.find(([name]) => clean(category).toLowerCase().includes(name.toLowerCase()));
  return match?.[1] || "/catalog-art/datacenter.svg";
}

function photoForProduct(source) {
  const haystack = [
    source.title,
    source.manufacturer,
    source.model,
    source.category,
    source.type,
    source.platform,
    source.characteristics,
    source.partNumber,
  ].map(clean).join(" ");
  const match = PRODUCT_PHOTO_RULES.find((rule) => rule.pattern.test(haystack));
  if (match) return { photoUrl: match.photoUrl, imageSource: match.imageSource };
  return { photoUrl: "", imageSource: "photo_pending:no_exact_product_or_family_photo" };
}

function priceLabel(price) {
  const value = Number(price || 0);
  if (!value) return "Цена по запросу";
  if (value >= 1000000) {
    const millions = value / 1000000;
    return `Ориентир $${Number.isInteger(millions) ? millions.toFixed(0) : millions.toFixed(2).replace(/0$/, "")}M`;
  }
  if (value >= 10000) return `Ориентир $${Math.round(value / 1000)}K`;
  return `Ориентир $${Math.round(value).toLocaleString("en-US")}`;
}

function categoryDescription(category) {
  const value = clean(category);
  if (/spare|parts|accessories/i.test(value)) return "запчасти, FRU и расходные позиции для сервисного резерва";
  if (/storage|nas|backup|tape/i.test(value)) return "системы хранения, резервного копирования и защиты данных";
  if (/network|routing|optical/i.test(value)) return "сетевое оборудование, оптика, кабели и fabric-компоненты";
  if (/security|application delivery/i.test(value)) return "security appliances, ADC и инфраструктура защиты периметра";
  if (/power|cooling|datacenter/i.test(value)) return "инженерная инфраструктура ЦОД, питание, охлаждение и стойки";
  if (/AI|GPU|HPC|rack|cluster/i.test(value)) return "AI/HPC-инфраструктура, GPU-серверы и комплексные rack-конфигурации";
  return "корпоративное IT-оборудование и комплектующие для закупок под заказ";
}

function makeDescription(row) {
  const price = Number(row.priceUsd || 0);
  const pricePart = price ? ` Ориентировочная цена для планирования закупки: ${priceLabel(price).replace("Ориентир ", "")}; финальное КП зависит от конфигурации, поддержки, лицензий и логистики.` : "";
  const platform = row.platform ? ` Совместимость/платформа: ${row.platform}.` : "";
  const specs = [row.type, row.characteristics, row.storage, row.nic, row.formFactor].filter(Boolean).join("; ");
  return `${row.title} — ${categoryDescription(row.category)}. Позиция относится к категории «${row.category}» и подходит для B2B-поставок в РФ/РБ, сервисного резерва, модернизации инфраструктуры и проектных закупок.${platform} Ключевые параметры: ${specs || "конфигурация уточняется под проект"}. Назначение: ${row.purpose || "подбор под инфраструктурную задачу"}. Состояние/поставка: ${row.condition || "по запросу"}, поддержка: ${row.support || "уточняется"}.${pricePart}`;
}

function makeCharacteristics(row) {
  return [
    `Категория: ${row.category}`,
    `Производитель: ${row.manufacturer}`,
    `Модель/позиция: ${row.model}`,
    `Тип: ${row.type || "оборудование или комплектующая"}`,
    `Совместимость: ${row.platform || "уточняется под проект"}`,
    `Характеристики: ${row.characteristics || "конфигурация уточняется"}`,
    `Назначение: ${row.purpose || "закупка, сервисный резерв или модернизация"}`,
    `Интерфейс / part number: ${row.partNumber || "по спецификации"}`,
    `Форм-фактор: ${row.formFactor || "по конфигурации"}`,
    `Состояние: ${row.condition || "по запросу"}`,
    `Support: ${row.support || "уточняется"}`,
    `Цена: ${priceLabel(row.priceUsd)}`,
  ];
}

function makeProductFromPremium(row, index, seenSlugs) {
  const title = clean(row["Вендор / Модель"]);
  const { manufacturer, model } = parseVendor(title);
  const category = clean(row["Категория"]) || "Premium Equipment";
  const source = {
    id: String(index + 1),
    rank: index + 1,
    title,
    manufacturer,
    model,
    category,
    type: clean(row["GPU"]) || "Premium Equipment",
    platform: clean(row["CPU"]),
    characteristics: clean(row["RAM"]),
    storage: clean(row["Storage"]),
    nic: clean(row["NIC"]),
    purpose: "AI/HPC, enterprise infrastructure, datacenter procurement",
    partNumber: clean(row["NIC"]),
    condition: "Estimate",
    formFactor: clean(row["Форм-фактор"]),
    support: clean(row["Support"]),
    priceUsd: Number(row["Цена USD"] || 0),
    note: clean(row["Примечание / источник"]),
  };
  return buildProduct(source, seenSlugs);
}

function makeProductFromSpare(row, index, seenSlugs) {
  const title = clean(row["Вендор / Модель"]);
  const { manufacturer, model } = parseVendor(title);
  const source = {
    id: String(index + 1),
    rank: index + 1,
    title,
    manufacturer,
    model,
    category: clean(row["Категория"]) || "Products & Spare Parts",
    type: clean(row["Тип"]),
    platform: clean(row["Совместимость / платформа"]),
    characteristics: clean(row["Характеристики"]),
    storage: "",
    nic: clean(row["Интерфейс / part number"]),
    purpose: clean(row["Назначение"]),
    partNumber: clean(row["Интерфейс / part number"]),
    condition: clean(row["Состояние"]),
    formFactor: clean(row["Форм-фактор"]),
    support: clean(row["Support"]),
    priceUsd: Number(row["Цена USD"] || 0),
    note: clean(row["Примечание"]),
  };
  return buildProduct(source, seenSlugs);
}

function buildProduct(source, seenSlugs) {
  const categorySlug = slugBase(source.category);
  const brandSlug = slugBase(source.manufacturer);
  const slug = uniqueSlug(slugBase(`${source.manufacturer}-${source.model}`), seenSlugs);
  const topPhrase = `${source.manufacturer} ${source.model}`.toLowerCase();
  const photo = photoForProduct(source);
  const product = {
    id: source.id,
    rank: source.rank,
    slug,
    category: source.category,
    categorySlug,
    manufacturer: source.manufacturer,
    brandSlug,
    model: source.model,
    title: source.title,
    description: makeDescription(source),
    sourceDescription: source.note,
    characteristics: makeCharacteristics(source),
    buyers: "B2B-закупки, системные интеграторы, ЦОД, корпоративные ИТ-команды, сервисные инженеры и проектные поставки.",
    demand: `${source.title} востребован для инфраструктурных проектов, сервисного резерва, модернизации и замены критичных компонентов.`,
    deficit: "Поставка зависит от конфигурации, региональной доступности, лицензий, сроков производства и логистики.",
    popularity: Number(source.priceUsd) >= 50000 ? "High" : "Medium",
    liquidity: /spare|parts|cable|ssd|psu|fan|rails|optics/i.test(source.category) ? "Medium" : "High",
    globalExact30d: Math.max(0, Math.round(Number(source.priceUsd || 0) / 1000)),
    belarusBroad30d: Math.max(0, Math.round(Number(source.priceUsd || 0) / 10000)),
    topPhrase,
    topPhraseCount: Math.max(1, Math.round(Number(source.priceUsd || 0) / 100)),
    searchSignals: `Оценочная цена: ${priceLabel(source.priceUsd)} | Категория: ${source.category}`,
    sourceUrl: "",
    verifiedDate: "2026-06-05",
    photoUrl: photo.photoUrl,
    imageSource: photo.imageSource,
    priceLabel: priceLabel(source.priceUsd),
    priceUsd: Number(source.priceUsd || 0),
  };
  return product;
}

function aggregate(list, key, makeItem) {
  const map = new Map();
  for (const product of list) {
    const value = product[key];
    const slug = product[`${key}Slug`];
    if (!map.has(slug)) map.set(slug, []);
    map.get(slug).push(product);
  }
  return [...map.entries()]
    .map(([slug, items]) => makeItem(slug, items))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

if (!fs.existsSync(SOURCE_XLSX)) {
  throw new Error(`Source workbook not found: ${SOURCE_XLSX}`);
}

const workbook = xlsx.readFile(SOURCE_XLSX, { cellDates: false });
const premiumRows = xlsx.utils.sheet_to_json(workbook.Sheets["Premium $50K+"], { defval: "", range: 3 }).filter((row) => clean(row["Вендор / Модель"]));
const spareRows = xlsx.utils.sheet_to_json(workbook.Sheets["Products & Spare Parts"], { defval: "", range: 3 }).filter((row) => clean(row["Вендор / Модель"]));
const seenSlugs = new Set();
const products = [
  ...premiumRows.map((row, index) => makeProductFromPremium(row, index, seenSlugs)),
  ...spareRows.map((row, index) => makeProductFromSpare(row, premiumRows.length + index, seenSlugs)),
];

const categories = aggregate(products, "category", (slug, items) => {
  const name = items[0].category;
  const topProducts = items.slice(0, 36).map((item) => item.slug);
  return {
    name,
    slug,
    title: `${name}: купить IT-оборудование под заказ`,
    description: `${name}: ${items.length} позиций для B2B-закупок, поставок, сервиса и инфраструктурных проектов.`,
    intro: `${name}: ${categoryDescription(name)}. В разделе ${items.length} позиций из нового каталога с ориентировочными ценами, характеристиками и подбором под заявку.`,
    count: items.length,
    topProducts,
    highDemandCount: items.filter((item) => item.popularity === "High").length,
    brands: [...new Set(items.map((item) => item.manufacturer))].sort(),
    categories: [name],
    kind: "category",
  };
});

const brands = aggregate(products, "brand", (slug, items) => {
  const name = items[0].manufacturer;
  const topProducts = items.slice(0, 36).map((item) => item.slug);
  return {
    name,
    slug,
    title: `${name}: каталог оборудования и комплектующих`,
    description: `${name}: ${items.length} позиций из нового каталога для серверов, сетей, storage, power, spare parts и проектных поставок.`,
    intro: `${name}: оборудование, запчасти и комплектующие для B2B-закупок, модернизации инфраструктуры и сервисного резерва. В каталоге ${items.length} позиций.`,
    count: items.length,
    topProducts,
    highDemandCount: items.filter((item) => item.popularity === "High").length,
    brands: [name],
    categories: [...new Set(items.map((item) => item.category))].sort(),
    kind: "brand",
  };
});

const categoryBrands = [];
for (const category of categories) {
  for (const brandName of category.brands) {
    const items = products.filter((product) => product.category === category.name && product.manufacturer === brandName);
    if (!items.length) continue;
    const brandSlug = slugBase(brandName);
    categoryBrands.push({
      category: category.name,
      categorySlug: category.slug,
      brand: brandName,
      brandSlug,
      slug: `${category.slug}/${brandSlug}`,
      title: `${brandName} в категории ${category.name}`,
      description: `${brandName} ${category.name}: ${items.length} позиций для закупки под заказ.`,
      intro: `${brandName} ${category.name}: позиции из нового каталога для B2B-поставок, проектных закупок и сервисного резерва.`,
      count: items.length,
      topProducts: items.slice(0, 36).map((item) => item.slug),
      highDemandCount: items.filter((item) => item.popularity === "High").length,
      brands: [brandName],
      categories: [category.name],
      kind: "categoryBrand",
    });
  }
}
categoryBrands.sort((a, b) => b.count - a.count || a.category.localeCompare(b.category) || a.brand.localeCompare(b.brand));

const featured = {
  nvidia: products.filter((item) => /nvidia|h100|h200|b200|rtx|gpu/i.test(`${item.title} ${item.description}`)).slice(0, 24),
  servers: products.filter((item) => /server|cluster|rack|hpc|ai/i.test(item.category)).slice(0, 24),
  power: products.filter((item) => /power|ups|cooling|pdu/i.test(item.category)).slice(0, 24),
  spares: products.filter((item) => /spare|parts|accessories|license/i.test(item.category)).slice(0, 24),
};

const stats = {
  productCount: products.length,
  categoryCount: categories.length,
  brandCount: brands.length,
  categoryBrandCount: categoryBrands.length,
  siteUrl: SITE_URL,
  sourceWorkbook: "source-data/premium_it_equipment_50k_plus.xlsx",
  generatedAt: "2026-06-05",
};

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const [name, data] of Object.entries({ products, categories, brands, categoryBrands, featured, stats })) {
  fs.writeFileSync(path.join(OUT_DIR, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}

console.log(JSON.stringify(stats, null, 2));
