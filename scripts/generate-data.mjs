import fs from "node:fs";
import path from "node:path";
import xlsx from "xlsx";
import slugify from "slugify";

const ROOT = process.cwd();
const SOURCE_XLSX = path.resolve(
  ROOT,
  "..",
  "outputs",
  "it-equipment-catalog-5000-web-searched-embedded-photos",
  "research_it_equipment_catalog_5000_web_searched_embedded_photos_v3_quality_checked.xlsx",
);
const OUT_DIR = path.join(ROOT, "src", "data");
const SOURCE_DESCRIPTIONS_FILE = path.join(OUT_DIR, "sourceDescriptions.json");
const SOURCE_IMAGES_FILE = path.join(OUT_DIR, "sourceImages.json");
const SITE_URL = "https://it-equipment.example";

const PRODUCT_IMAGE_OVERRIDES = new Map([
  [
    "snapmaker|||snapmaker u1",
    {
      photoUrl: "/product-images/snapmaker-u1.webp",
      imageSource: "official_product_page: https://www.snapmaker.com/snapmaker-u1",
    },
  ],
  [
    "bambu lab|||a1 mini",
    {
      photoUrl: "https://store.bblcdn.eu/s8/default/1604d9e9669947d2a62d1deb5eef7bef/A1_mini.jpg",
      imageSource: "official_product_page: https://us.store.bambulab.com/products/a1-mini",
    },
  ],
  [
    "bambu lab|||a1 mini combo",
    {
      photoUrl: "https://store.bblcdn.eu/s8/default/95f49b1c8e3642c3a459ab701c2c760d/A1_mini_C.jpg",
      imageSource: "official_product_page: https://us.store.bambulab.com/products/a1-mini",
    },
  ],
  [
    "bambu lab|||bambu lab a1 combo",
    {
      photoUrl: "/product-images/bambu-a1-combo.jpg",
      imageSource: "official_product_page: https://us.store.bambulab.com/products/A1",
    },
  ],
  [
    "bambu lab|||a1 combo",
    {
      photoUrl: "/product-images/bambu-a1-combo.jpg",
      imageSource: "official_product_page: https://us.store.bambulab.com/products/A1",
    },
  ],
  [
    "creality|||k2 plus",
    {
      photoUrl: "https://cdn.shopify.com/s/files/1/0893/0603/8637/files/K2PLUS1600X1600px_1.webp?v=1753868297",
      imageSource: "official_product_page: https://store.creality.com/products/creality-k2-plus-3d-printer",
    },
  ],
  [
    "creality|||creality k2 plus combo",
    {
      photoUrl: "https://cdn.shopify.com/s/files/1/0893/0603/8637/files/1_6cbc69fd-a684-455d-9f07-0680fb7e3c44.png?v=1778139365",
      imageSource: "official_product_page: https://store.creality.com/products/creality-k2-plus-combo-3d-printer",
    },
  ],
  [
    "creality|||k2 plus combo",
    {
      photoUrl: "https://cdn.shopify.com/s/files/1/0893/0603/8637/files/1_6cbc69fd-a684-455d-9f07-0680fb7e3c44.png?v=1778139365",
      imageSource: "official_product_page: https://store.creality.com/products/creality-k2-plus-combo-3d-printer",
    },
  ],
  [
    "prusa research|||original prusa xl",
    {
      photoUrl: "/product-images/printer-photo-02.jpg",
      imageSource: "official_product_page: https://www.prusa3d.com/en/product/original-prusa-xl-assembled-single-toolhead-3d-printer/",
    },
  ],
  [
    "raise3d|||df2",
    {
      photoUrl: "/product-images/raise3d-df2.jpg",
      imageSource: "official_product_page: https://shop.raise3d.com/products/raise3d-df2-basic-package",
    },
  ],
  [
    "rigol|||dsa832e",
    {
      photoUrl: "/product-images/rigol-dsa832e.png",
      imageSource: "official_product_page: https://rigolna.com/products/spectrum-analyzers/dsa800/dsa832E/",
    },
  ],
  [
    "prusa research|||prusa core one+",
    {
      photoUrl: "/product-images/prusa-core-one.jpg",
      imageSource: "official_product_page: https://www.prusa3d.com/product/prusa-core-one/",
    },
  ],
  [
    "dell technologies|||poweredge xe9680l",
    {
      photoUrl: "/product-images/dell-poweredge-xe9680l.jpg",
      imageSource: "official_manual_front_view: https://www.dell.com/support/manuals/en-us/poweredge-xe9680l/pexe9680l_ism_pub/system-configurations-front-view-for-poweredge-xe9680l",
    },
  ],
  [
    "dell technologies|||poweredge r7725",
    {
      photoUrl: "/product-images/dell-poweredge-r7725.jpg",
      imageSource: "official_manual_front_view: https://www.dell.com/support/manuals/en-us/poweredge-r7725/per7725_ism/system-configurations-front-view-of-the-poweredge-r7725-system",
    },
  ],
]);

function clean(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function displayCategory(value) {
  return clean(value).replace(/^Catalog Expansion\s*\/\s*/i, "");
}

function slugBase(value) {
  const slug = slugify(clean(value), { lower: true, strict: true, locale: "en" });
  return slug || "item";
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

function readSourceDescriptions() {
  if (!fs.existsSync(SOURCE_DESCRIPTIONS_FILE)) return new Map();
  const rows = JSON.parse(fs.readFileSync(SOURCE_DESCRIPTIONS_FILE, "utf8"));
  return new Map(rows.filter((item) => item.ok && item.description).map((item) => [item.url, clean(item.description)]));
}

function readSourceImages() {
  if (!fs.existsSync(SOURCE_IMAGES_FILE)) return new Map();
  const rows = JSON.parse(fs.readFileSync(SOURCE_IMAGES_FILE, "utf8"));
  return new Map(rows.filter((item) => item.ok && item.photoUrl).map((item) => [item.slug, item]));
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

function productImageOverride(manufacturer, model) {
  return PRODUCT_IMAGE_OVERRIDES.get(`${clean(manufacturer).toLowerCase()}|||${clean(model).toLowerCase()}`);
}

function seoIntroForCategory(name, count) {
  return `${name}: каталог востребованного IT-оборудования для поставок в РФ и РБ. В разделе ${count} позиций с фокусом на доступность, дефицит, спрос и быстрый подбор под закупочную заявку.`;
}

function seoIntroForBrand(name, count) {
  return `${name}: оборудование и комплектующие для B2B-закупок, серверной инфраструктуры, инженерных задач и сервисного запаса. В каталоге ${count} позиций с фото, описаниями и сигналами спроса.`;
}

function trimSentence(value) {
  const text = clean(value).replace(/\.+$/, "");
  return text ? `${text}.` : "";
}

function lowerFirst(text) {
  const value = clean(text);
  if (/^Bambu\b/.test(value)) return value;
  if (!value || /^(?:[A-ZА-ЯЁ0-9]{2,}|Wi-?Fi|PoE|SFP|QSFP|NVMe)/.test(value)) return value;
  return `${value.charAt(0).toLowerCase()}${value.slice(1)}`;
}

function variantIndex(value, count) {
  return [...clean(value)].reduce((sum, char) => sum + char.charCodeAt(0), 0) % count;
}

function translateText(value) {
  let text = clean(value);
  const replacements = [
    [/Desktop FDM 3D printer or related flagship fabrication platform/gi, "настольный FDM/FFF 3D-принтер"],
    [/Consumer or prosumer FDM 3D printer, laser machine, or related fabrication platform/gi, "потребительский или prosumer FDM/FFF 3D-принтер"],
    [/Resin or FDM 3D printer in the desktop fabrication segment/gi, "настольный 3D-принтер для мастерской или прототипирования"],
    [/desktop 3D printer or adjacent production accessory/gi, "настольный 3D-принтер или аксессуар для печати"],
    [/enclosed high-speed FDM 3D printer for technical materials/gi, "закрытый высокоскоростной FDM/FFF 3D-принтер для инженерных материалов"],
    [/multi-function 3D printer or digital fabrication platform/gi, "многофункциональная платформа для 3D-печати и цифрового производства"],
    [/laser, hybrid fabrication, or maker-oriented production machine/gi, "лазерный, гибридный или мастерской станок для цифрового производства"],
    [/3D scanner or scanning-oriented digitization hardware/gi, "3D-сканер или оборудование для оцифровки объектов"],
    [/portable power station or modular backup power system/gi, "портативная электростанция или модульная система резервного питания"],
    [/portable power station or expandable energy platform/gi, "портативная электростанция или расширяемая энергетическая система"],
    [/portable power station or ecosystem battery hardware/gi, "портативная электростанция или батарейный модуль экосистемы"],
    [/portable power station aimed at backup, mobile work and mixed home\/outdoor use/gi, "портативная электростанция для резервного питания, мобильной работы и домашних или выездных сценариев"],
    [/compact portable power station with UPS-oriented positioning/gi, "компактная портативная электростанция с функциями ИБП"],
    [/portable power station in the 2kWh class for backup, RV and mobile energy use/gi, "портативная электростанция класса 2 кВт⋅ч для резервного питания, автодомов и мобильной работы"],
    [/2048Wh portable power station with 3000W output for backup and field work/gi, "портативная электростанция 2048 Вт⋅ч с выходной мощностью 3000 Вт для резервного питания и выездной работы"],
    [/UPS or backup power infrastructure hardware/gi, "ИБП или оборудование резервного питания"],
    [/line-interactive UPS/gi, "линейно-интерактивный ИБП"],
    [/rack-mount NAS 10 Gbps/gi, "стоечное NAS-хранилище с подключением 10 Гбит/с"],
    [/network gateway \/ controller \/ NVR/gi, "сетевой шлюз, контроллер и видеорегистратор"],
    [/gateway, access point, switching, or ecosystem infrastructure hardware/gi, "сетевой шлюз, точка доступа, коммутатор или инфраструктурное устройство экосистемы"],
    [/Make multi-color 3D prints easy with U1/gi, "U1 упрощает многоцветную 3D-печать"],
    [/SnapSwap™? swaps in 5 seconds/gi, "SnapSwap переключает инструмент за 5 секунд"],
    [/5X speed/gi, "до 5 раз быстрее"],
    [/5X less waste/gi, "до 5 раз меньше отходов"],
    [/with Snapmaker Orca & app control/gi, "с управлением через Snapmaker Orca и приложение"],
    [/Buy on Snapmaker Store/gi, "доступен в магазине Snapmaker"],
    [/Fully automated/gi, "полностью автоматизированный"],
    [/Bambu Lab A1 with AMS lite/gi, "Bambu Lab A1 с AMS lite"],
    [/shines as the best 3D printer for beginners/gi, "ориентирован на новичков в 3D-печати"],
    [/making multi-color 3d printing and multi-filament 3d printing accessible to EVERYONE/gi, "делает многоцветную и многофиламентную печать доступнее"],
    [/Bambu Lab P1S is a fully enclosed 3D printer/gi, "Bambu Lab P1S — закрытый 3D-принтер"],
    [/with fans and carbon filters/gi, "с вентиляторами и угольными фильтрами"],
    [/for advanced filaments and odor reduction/gi, "для инженерных филаментов и снижения запахов"],
    [/Perfect for printing ABS and other high-temp filaments/gi, "подходит для ABS и других высокотемпературных филаментов"],
    [/bench test and measurement instrument/gi, "настольный измерительный прибор для лаборатории или сервиса"],
    [/portable electrical test, thermal, or industrial diagnostics instrument/gi, "портативный прибор для электрических измерений, тепловизионной или промышленной диагностики"],
    [/multi-material/gi, "многоматериальной"],
    [/multi-color/gi, "многоцветной"],
    [/bed-slinger/gi, "3D-принтер с подвижным столом"],
    [/makerspaces/gi, "мастерские коллективного доступа"],
    [/print farms/gi, "фермы 3D-печати"],
    [/prototyping teams/gi, "команды прототипирования"],
    [/engineering teams/gi, "инженерные команды"],
    [/small engineering shops/gi, "небольшие инженерные мастерские"],
    [/technical hobbyists/gi, "технические энтузиасты"],
    [/miniature makers/gi, "создатели миниатюр"],
    [/home workshops/gi, "домашние мастерские"],
    [/advanced home users/gi, "продвинутые домашние пользователи"],
    [/small manufacturing environments/gi, "небольшие производственные участки"],
    [/small production sites/gi, "малые производства"],
    [/workshops/gi, "мастерские"],
    [/schools/gi, "учебные лаборатории"],
    [/makers/gi, "мейкеры"],
    [/jewelry and dental-adjacent users/gi, "ювелирные и зуботехнические мастерские"],
    [/hobby studios/gi, "хобби-студии"],
    [/Electronics R&D/gi, "лаборатории разработки электроники"],
    [/repair labs/gi, "ремонтные лаборатории"],
    [/embedded developers/gi, "разработчики встраиваемых систем"],
    [/RF teams/gi, "радиочастотные команды"],
    [/universities/gi, "университетские лаборатории"],
    [/Server rooms/gi, "серверные комнаты"],
    [/network closets/gi, "сетевые шкафы"],
    [/office IT/gi, "офисная ИТ-инфраструктура"],
    [/retail/gi, "розничные точки"],
    [/small industrial infrastructure/gi, "малая промышленная инфраструктура"],
    [/Server builders/gi, "сборщики серверов"],
    [/AI infrastructure teams/gi, "команды AI-инфраструктуры"],
    [/storage admins/gi, "администраторы систем хранения"],
    [/cloud providers/gi, "облачные провайдеры"],
    [/enterprise integrators/gi, "корпоративные интеграторы"],
    [/integrators/gi, "интеграторы"],
    [/datacenters/gi, "центры обработки данных"],
    [/enterprise procurement/gi, "корпоративные закупки"],
    [/Network admins/gi, "сетевые администраторы"],
    [/AI cluster teams/gi, "команды AI-кластеров"],
    [/telecom/gi, "операторы связи"],
    [/storage fabric teams/gi, "команды SAN и storage fabric"],
    [/datacenter ops/gi, "эксплуатация ЦОД"],
    [/SMB IT/gi, "ИТ малого и среднего бизнеса"],
    [/office networks/gi, "офисные сети"],
    [/hospitality/gi, "гостиницы и коммерческие объекты"],
    [/surveillance projects/gi, "проекты видеонаблюдения"],
    [/prosumer installs/gi, "полупрофессиональные инсталляции"],
    [/storage fabric/gi, "сетевая фабрика хранения"],
    [/production engineering/gi, "производственный инжиниринг"],
    [/support-heavy/gi, "с повышенными требованиями к поддержкам"],
    [/dual-extrusion/gi, "с двумя экструдерами"],
    [/creative studios/gi, "креативные студии"],
    [/compact prototyping teams/gi, "небольшие команды прототипирования"],
    [/modern SMB networks/gi, "современные сети малого и среднего бизнеса"],
    [/Small businesses/gi, "малый бизнес"],
    [/sign shops/gi, "вывесочные мастерские"],
    [/custom gift workshops/gi, "мастерские персонализированных подарков"],
    [/studios/gi, "студии"],
    [/fabrication hobbyists/gi, "энтузиасты цифрового производства"],
    [/SMB storage/gi, "хранилища для малого и среднего бизнеса"],
    [/on-prem file sharing/gi, "локальный файловый обмен"],
    [/test benches/gi, "испытательные стенды"],
    [/product teams/gi, "продуктовые команды"],
    [/production support/gi, "производственная поддержка"],
    [/Backup-focused households/gi, "дома с акцентом на резервное питание"],
    [/RV and van users/gi, "пользователи автодомов и фургонов"],
    [/RV users/gi, "пользователи автодомов"],
    [/van users/gi, "пользователи фургонов"],
    [/mobile teams/gi, "мобильные команды"],
    [/Production crews/gi, "съёмочные и производственные группы"],
    [/advanced home backup users/gi, "продвинутые пользователи домашнего резервного питания"],
    [/field work/gi, "выездная работа"],
    [/Home backup users/gi, "пользователи домашнего резервного питания"],
    [/Home backup buyers/gi, "покупатели систем домашнего резервного питания"],
    [/outdoor users/gi, "пользователи для выездных и outdoor-задач"],
    [/workshop continuity setups/gi, "сценарии непрерывной работы мастерских"],
    [/event crews/gi, "ивент-команды"],
    [/remote work setups/gi, "удалённые рабочие места"],
    [/Home office users/gi, "пользователи домашних офисов"],
    [/NAS owners/gi, "владельцы NAS"],
    [/networking setups/gi, "сетевые узлы"],
    [/light backup scenarios/gi, "лёгкие сценарии резервного питания"],
    [/field teams/gi, "выездные команды"],
    [/mobile workshops/gi, "мобильные мастерские"],
    [/higher-end backup buyers/gi, "покупатели старших систем резервного питания"],
    [/creators/gi, "создатели контента и изделий"],
    [/reverse engineering users/gi, "пользователи reverse engineering"],
    [/server DRAM, MRDIMM, CXL memory, enterprise NVMe SSD, high-capacity HDD, or storage-class component/gi, "серверная память, корпоративный NVMe SSD, HDD большой ёмкости или компонент системы хранения"],
    [/spare part, accessory, FRU\/CRU, field-replaceable module, cable, kit, or datacenter maintenance component/gi, "запасная часть, FRU/CRU-модуль, кабель, комплект или компонент обслуживания ЦОД"],
    [/turnkey AI supercomputing cluster architecture for large enterprise and cloud deployments/gi, "готовая архитектура AI-суперкластера для крупных предприятий и облачных развёртываний"],
    [/enterprise storage system or storage appliance for block, file, object, AI data, or high-availability workloads/gi, "корпоративная система хранения для блочных, файловых, объектных, AI-нагрузок и отказоустойчивых сценариев"],
    [/HCI appliance, certified host, virtualized infrastructure node, vGPU-ready server, or platform-tied hardware bundle/gi, "HCI-узел, сертифицированный хост, сервер для виртуализированной инфраструктуры или комплект под конкретную платформу"],
    [/essential spare part or field-replaceable component for datacenter IT equipment/gi, "важная запасная часть или заменяемый компонент для оборудования ЦОД"],
    [/barcode printer, scanner, RFID accessory, consumable, or field-replaceable part/gi, "принтер штрихкодов, сканер, RFID-аксессуар, расходный материал или заменяемая деталь"],
    [/AI labs/gi, "AI-лаборатории"],
    [/enterprise AI teams/gi, "корпоративные AI-команды"],
    [/rendering farms/gi, "рендер-фермы"],
    [/render farms/gi, "рендер-фермы"],
    [/high-density datacenter operators/gi, "операторы плотных ЦОД"],
    [/GPU cloud operators/gi, "операторы GPU-облаков"],
    [/Enterprise IT/gi, "корпоративные ИТ-команды"],
    [/virtualization teams/gi, "команды виртуализации"],
    [/private-cloud teams/gi, "команды частных облаков"],
    [/VDI admins/gi, "администраторы VDI"],
    [/MSPs/gi, "сервис-провайдеры"],
    [/platform integrators/gi, "платформенные интеграторы"],
    [/datacenter operators/gi, "операторы ЦОД"],
    [/GPU cloud providers/gi, "операторы GPU-облаков"],
    [/server repair teams/gi, "команды ремонта серверов"],
    [/refurbishers/gi, "восстановители оборудования"],
    [/Facilities teams/gi, "службы эксплуатации"],
    [/colo operators/gi, "операторы colocation"],
    [/telecom rooms/gi, "телеком-помещения"],
    [/AI rack builders/gi, "сборщики AI-стоек"],
    [/branch IT/gi, "ИТ-команды филиалов"],
    [/industrial teams/gi, "промышленные команды"],
    [/security teams/gi, "службы безопасности"],
    [/SMB infrastructure buyers/gi, "покупатели инфраструктуры для малого и среднего бизнеса"],
    [/technical materials/gi, "инженерных материалов"],
    [/power station/gi, "электростанция"],
    [/backup-сценарии/gi, "сценарии резервного питания"],
    [/backup/gi, "резервное питание"],
    [/desktop/gi, "настольный"],
    [/prosumer/gi, "полупрофессиональный"],
    [/flagship/gi, "флагманский"],
    [/accessory/gi, "аксессуар"],
    [/\band\b/gi, "и"],
  ];

  for (const [pattern, replacement] of replacements) {
    text = text.replace(pattern, replacement);
  }
  return clean(text)
    .replace(/\s+for\s+/gi, " для ")
    .replace(/\s+with\s+/gi, " с ")
    .replace(/для до /gi, "до ")
    .replace(/подходит для ABS/gi, "Подходит для ABS")
    .replace(/доступнее!/gi, "доступнее")
    .replace(/\bBuy on [^.]+\.?/gi, "")
    .replace(/доступен в магазине [^.]+\.?/gi, "")
    .replace(/пользователи с повышенными требованиями к поддержкам и многоматериальной сценариев/gi, "пользователи сложных и многоматериальных сценариев")
    .replace(/enterprise интеграторы/gi, "корпоративные интеграторы")
    .replace(/platform интеграторы/gi, "платформенные интеграторы")
    .replace(/GPU облачные провайдеры/gi, "операторы GPU-облаков")
    .replace(/cloud teams/gi, "облачные команды")
    .replace(/AI platform teams/gi, "команды AI-платформ")
    .replace(/резервное питание admins/gi, "администраторы резервного копирования")
    .replace(/banks/gi, "банки")
    .replace(/операторы связи rooms/gi, "телеком-помещения")
    .replace(/high-density команды ремонта серверов/gi, "команды ремонта плотных серверных конфигураций")
    .replace(/SnapSwap переключает инструмент за 5 секунд до 5 раз быстрее и до 5 раз меньше отходов/gi, "SnapSwap переключает инструмент за 5 секунд, ускоряет смену до 5 раз и снижает отходы до 5 раз")
    .replace(/bambu Lab/gi, "Bambu Lab")
    .replace(/Домашний резервное питание/gi, "домашнее резервное питание")
    .replace(/,\s*и\s+/g, " и ")
    .replace(/\s+\./g, ".")
    .replace(/\.+$/, "");
}

function hasTooMuchEnglish(value) {
  const allowed = new Set([
    "abs",
    "ai",
    "ams",
    "corexy",
    "dgx",
    "fdm",
    "fff",
    "gpu",
    "hdd",
    "ibm",
    "nas",
    "nvme",
    "oem",
    "orcа",
    "orca",
    "poe",
    "pos",
    "raid",
    "sfp",
    "ssd",
    "ups",
    "usb",
    "wifi",
  ]);
  const words = clean(value).match(/\b[A-Za-z]{3,}\b/g) || [];
  const noisy = words.filter((word) => !allowed.has(word.toLowerCase()));
  return noisy.length > 3 || /\b(view|explore|designed|installation|maintenance|service|discover|including|featuring|effortlessly|recharge|lifespan)\b/i.test(value);
}

function categoryLabel(category, model = "") {
  const value = clean(category);
  const modelText = clean(model).toLowerCase();
  if (/switch/.test(modelText)) return "Сетевое оборудование / коммутаторы";
  if (/access point|u7|u6|ap\b/.test(modelText)) return "Сетевое оборудование / Wi-Fi";
  if (/dream machine|gateway|router/.test(modelText)) return "Сетевое оборудование / шлюзы";
  const labels = [
    [/3D Printing \/ Additive/i, "3D-печать / FDM и аддитивное производство"],
    [/3D Printing \/ Resin/i, "3D-печать / фотополимерная печать"],
    [/Bench Electronics/i, "Лабораторные измерительные приборы"],
    [/Portable Test Tools/i, "Портативные измерительные приборы"],
    [/Portable Power/i, "Портативное питание"],
    [/Networking \/ Wi-Fi/i, "Сетевое оборудование / Wi-Fi"],
    [/Networking \/ Switching/i, "Сетевое оборудование / коммутаторы"],
    [/Networking \/ Gateway/i, "Сетевое оборудование / шлюзы"],
    [/Power Backup|UPS/i, "Резервное питание / ИБП"],
    [/Storage \/ NAS/i, "Хранение данных / NAS"],
    [/Server Equipment \/ GPU Servers/i, "Серверное оборудование / GPU-серверы"],
    [/Server Equipment \/ AI Accelerators/i, "Серверное оборудование / AI-ускорители"],
    [/Server Equipment \/ Server CPUs/i, "Серверное оборудование / процессоры"],
    [/Server Equipment \/ Memory/i, "Серверное оборудование / память"],
    [/Server Equipment \/ Networking/i, "Серверное оборудование / сеть"],
    [/Server Equipment \/ Storage/i, "Серверное оборудование / хранение данных"],
    [/Server Equipment/i, "Серверное оборудование"],
    [/Spare Parts|Accessories/i, "Запасные части и аксессуары"],
    [/IT Equipment/i, "Корпоративное ИТ-оборудование"],
  ];
  const found = labels.find(([pattern]) => pattern.test(value));
  return found ? found[1] : value.replace(/\s*\/\s*/g, " / ");
}

function categoryProfile(category, baseDescription, model) {
  const source = `${category} ${baseDescription} ${model}`.toLowerCase();

  if (/3d scanning|3d scanner|scanning-oriented/.test(source)) {
    return {
      className: "3D-сканер",
      purpose: "оцифровка объектов, обратное проектирование, контроль формы и подготовка моделей для производства",
      format: "ручной или настольный сканер в зависимости от комплектации",
    };
  }

  if (/digital fabrication|laser|engraver|cutter|hybrid fabrication/.test(source) && !/3d printing|3d-принтер|fdm|fff|additive|filament|corexy/.test(source)) {
    return {
      className: "станок для цифрового производства",
      purpose: "лазерная резка, гравировка, изготовление макетов, сувенирной продукции и малых партий",
      format: "настольная или мастерская производственная система",
    };
  }

  if (/bench electronics|portable test tools|test and measurement|oscilloscope|multimeter|thermal|diagnostics|soldering|rework/.test(source)) {
    return {
      className: /soldering|rework/.test(source) ? "оборудование для пайки и ремонта электроники" : "измерительный прибор для лаборатории или выездной диагностики",
      purpose: "измерения, отладка электроники, сервисный ремонт, диагностика и контроль параметров оборудования",
      format: /portable|handheld|thermal|fluke/.test(source) ? "портативный прибор" : "настольный лабораторный прибор",
    };
  }

  if (/hci|vsan|azure stack|ready ?node|primeflex|vxrail|flexpod|virtualized infrastructure/.test(source)) {
    return {
      className: "HCI-узел или платформа виртуализированной инфраструктуры",
      purpose: "виртуализация, частное облако, VDI, программно-определяемое хранение и консолидация серверных нагрузок",
      format: "сертифицированный серверный узел, appliance или платформенный комплект",
    };
  }

  if (/sls/.test(source)) {
    return {
      className: "SLS 3D-принтер",
      purpose: "печать прочных функциональных пластиковых деталей, прототипов и малых серий без поддержек",
      format: "профессиональная система порошковой 3D-печати",
    };
  }

  if (/3d printing|3d-принтер|fdm|resin|additive|filament|corexy|sla|msla/.test(source)) {
    return {
      className: /resin|sla|msla/.test(source) ? "3D-принтер для фотополимерной печати" : "FDM/FFF 3D-принтер",
      purpose: "печать прототипов, макетов, функциональных деталей и малых серий",
      format: /desktop|настоль|consumer|prosumer|maker|a1|ender|k1|p1s|u1/.test(source) ? "настольный или prosumer-класс" : "производственный или инженерный класс",
    };
  }

  if (/gpu|accelerator|nvidia|h100|h200|b200|rtx|tesla|a100/.test(source)) {
    return {
      className: "GPU-ускоритель или графический модуль",
      purpose: "ускорение AI/ML, визуализации, расчётов, VDI или графических рабочих нагрузок",
      format: "серверная, рабочая станция или OEM-комплектация",
    };
  }

  if (/hci|vsan|azure stack|ready ?node|primeflex|vxrail|flexpod|virtualized infrastructure/.test(source)) {
    return {
      className: "HCI-узел или платформа виртуализированной инфраструктуры",
      purpose: "виртуализация, частное облако, VDI, программно-определяемое хранение и консолидация серверных нагрузок",
      format: "сертифицированный серверный узел, appliance или платформенный комплект",
    };
  }

  if (/spare|fru|cru|kit|rail|cable|fan|heatsink|backplane|accessory|module|tray|sensor/.test(source)) {
    return {
      className: "запасная часть, модуль или аксессуар",
      purpose: "ремонт, обслуживание, расширение или восстановление совместимой инфраструктуры",
      format: "FRU/OEM-комплект или совместимый сервисный компонент",
    };
  }

  if (/ups|pdu|power|psu|battery|inverter|бп|ибп|питани/.test(source)) {
    return {
      className: /ups|ибп/.test(source) ? "источник бесперебойного питания" : "оборудование электропитания",
      purpose: "резервирование питания, защита оборудования и поддержка непрерывной работы инфраструктуры",
      format: /rack|стоеч/.test(source) ? "стоечное исполнение" : "настольное, напольное или модульное исполнение",
    };
  }

  if (/storage|nas|san|ssd|hdd|nvme|disk|drive|raid|backup/.test(source)) {
    return {
      className: /nas/.test(source) ? "сетевое хранилище NAS" : "накопитель или система хранения данных",
      purpose: "хранение файлов, резервное копирование, видеонаблюдение, виртуализация или быстрый доступ к данным",
      format: /nvme|ssd/.test(source) ? "твердотельное или NVMe-хранилище" : "дисковое или сетевое хранилище",
    };
  }

  if (/memory|ram|dimm|rdimm|lrdimm|ddr/.test(source)) {
    return {
      className: "модуль оперативной памяти",
      purpose: "расширение памяти серверов, рабочих станций и инфраструктурных систем",
      format: "DIMM/RDIMM/LRDIMM-класс в зависимости от совместимости платформы",
    };
  }

  if (/cpu|processor|xeon|epyc|core i|ryzen/.test(source)) {
    return {
      className: "процессор для серверов или рабочих станций",
      purpose: "вычислительные нагрузки, виртуализация, базы данных и обновление существующих платформ",
      format: "OEM, tray или серверная совместимая комплектация",
    };
  }

  if (/server|poweredge|proliant|thinksystem|rack|blade|compute/.test(source)) {
    return {
      className: "серверная платформа или серверный узел",
      purpose: "виртуализация, корпоративные сервисы, базы данных, хранение и вычислительные нагрузки",
      format: /rack|1u|2u|4u/.test(source) ? "стоечное исполнение" : "серверное исполнение",
    };
  }

  if (/switch|router|firewall|network|ethernet|sfp|qsfp|transceiver|\bnic\b|wifi|wi-fi|unifi/.test(source)) {
    const className = /switch/.test(source)
      ? "сетевой коммутатор"
      : /access point|wifi|wi-fi|u7|u6/.test(source)
        ? "точка доступа Wi-Fi или беспроводное сетевое устройство"
        : /router|gateway|dream machine/.test(source)
          ? "сетевой шлюз или маршрутизатор"
          : "сетевое оборудование или сетевой модуль";
    return {
      className,
      purpose: "подключение, маршрутизация, коммутация, защита или расширение пропускной способности сети",
      format: /sfp|qsfp|transceiver/.test(source) ? "оптический модуль или трансивер" : "инфраструктурное сетевое устройство",
    };
  }

  if (/spare|fru|cru|kit|rail|cable|fan|heatsink|backplane|accessory|module/.test(source)) {
    return {
      className: "запасная часть, модуль или аксессуар",
      purpose: "ремонт, обслуживание, расширение или восстановление совместимой инфраструктуры",
      format: "FRU/OEM-комплект или совместимый сервисный компонент",
    };
  }

  return {
    className: "ИТ-оборудование для проектных или сервисных закупок",
    purpose: "оснащение, ремонт, расширение или поддержка рабочей инфраструктуры",
    format: "комплектация зависит от ревизии, партии и совместимости с текущей системой",
  };
}

function normalizeBaseDescription(baseDescription, profile) {
  const text = translateText(baseDescription);
  const generic = /or related|flagship fabrication platform|consumer or prosumer|desktop fabrication segment/i.test(text);
  if (!text || generic) return profile.className;
  return text;
}

function detailedProductDescription({ title, category, manufacturer, model, baseDescription, buyers, sourceDescription }) {
  const profile = categoryProfile(category, baseDescription, model);
  const translatedSourceDescription = sourceDescription ? translateText(sourceDescription) : "";
  const objectDescription = translatedSourceDescription && !hasTooMuchEnglish(translatedSourceDescription)
    ? translatedSourceDescription
    : normalizeBaseDescription(baseDescription, profile);
  const translatedBuyers = translateText(buyers);
  const audience = translatedBuyers ? `Подходит для: ${translatedBuyers}.` : `Подходит для задач, где важны совместимость, ресурс и предсказуемая комплектация.`;
  const variants = [
    [
      trimSentence(`${title} — ${lowerFirst(objectDescription)}`),
      trimSentence(`Оборудование применяют для задач: ${profile.purpose}`),
      audience,
    ],
    [
      trimSentence(`${title} относится к классу «${profile.className}»`),
      trimSentence(`Это ${lowerFirst(objectDescription)}; основное назначение — ${profile.purpose}`),
      audience,
    ],
    [
      trimSentence(`${title} — модель ${manufacturer} для направления «${categoryLabel(category, model)}»`),
      trimSentence(`Основное назначение: ${profile.purpose}`),
      trimSentence(`Тип оборудования: ${lowerFirst(objectDescription)}`),
      audience,
    ],
  ];

  return variants[variantIndex(title, variants.length)].join(" ");
}

function variedCatalogDescription({ title, category, manufacturer, model, baseDescription, buyers, sourceDescription, index }) {
  const profile = categoryProfile(category, baseDescription, model);
  const translatedSourceDescription = sourceDescription ? translateText(sourceDescription) : "";
  const objectDescription = translatedSourceDescription && !hasTooMuchEnglish(translatedSourceDescription)
    ? translatedSourceDescription
    : normalizeBaseDescription(baseDescription, profile);
  const translatedBuyers = translateText(buyers);
  const audience = translatedBuyers || "инженерные команды, сервисные службы и проектные закупки";
  const categoryName = categoryLabel(category, model);
  const productKind = lowerFirst(objectDescription);
  const purpose = profile.purpose;
  const format = lowerFirst(profile.format);
  const className = lowerFirst(profile.className);

  const variants = [
    [
      trimSentence(`${title} — ${productKind}`),
      trimSentence(`Его берут для задач: ${purpose}`),
      trimSentence(`Типовые пользователи: ${audience}`),
    ],
    [
      trimSentence(`${manufacturer} ${model} закрывает направление «${categoryName}»`),
      trimSentence(`По классу это ${className}, рассчитанный на ${purpose}`),
      trimSentence(`В закупке обычно проверяют комплектацию, ревизию и сроки поставки`),
    ],
    [
      trimSentence(`Для задач вроде «${purpose}» подходит ${title}`),
      trimSentence(`Форм-фактор и исполнение: ${format}`),
      trimSentence(`Основные покупатели: ${audience}`),
    ],
    [
      trimSentence(`${title} используют там, где нужен ${className}`),
      trimSentence(`Модель относится к категории «${categoryName}» и применяется в сценариях: ${purpose}`),
      trimSentence(`Перед заказом стоит уточнить доступность, конфигурацию и совместимость`),
    ],
    [
      trimSentence(`${model} от ${manufacturer} — позиция для B2B-закупки в сегменте «${categoryName}»`),
      trimSentence(`Это ${productKind}`),
      trimSentence(`Основной сценарий: ${purpose}; аудитория: ${audience}`),
    ],
    [
      trimSentence(`Если нужен ${className}, в подборку попадает ${title}`),
      trimSentence(`Оборудование используют для задач: ${purpose}`),
      trimSentence(`Исполнение: ${format}`),
    ],
  ];

  const description = variants[index % variants.length].join(" ");
  if (description.length < 230) {
    return `${description} Для закупки важно сверить ревизию, комплект поставки и доступные аналоги.`;
  }
  return description;
}

function productCharacteristics({ category, manufacturer, model, baseDescription, buyers }) {
  const profile = categoryProfile(category, baseDescription, model);
  const translatedBuyers = translateText(buyers);
  const characteristics = [
    `Класс: ${profile.className}`,
    `Производитель: ${manufacturer}`,
    `Модель: ${model}`,
    `Категория: ${categoryLabel(category, model)}`,
    `Формат: ${profile.format}`,
    `Назначение: ${profile.purpose}`,
  ];
  if (translatedBuyers) characteristics.push(`Типовые пользователи: ${translatedBuyers}`);
  return characteristics;
}

const sourceDescriptions = readSourceDescriptions();
const sourceImages = readSourceImages();

function rowToProduct(row, index, slug) {
  const category = displayCategory(row["Category Cluster"]);
  const manufacturer = clean(row["Manufacturer Company"]);
  const model = clean(row["Model"]);
  const baseDescription = clean(row["What It Is"]);
  const buyers = clean(row["Who Buys in RF/BY"]);
  const title = `${manufacturer} ${model}`.replace(/\s+/g, " ").trim();
  const sourceUrl = clean(row["Source URL"]);
  const sourceDescription = sourceDescriptions.get(normalizeUrl(sourceUrl)) || "";
  const imageOverride = productImageOverride(manufacturer, model);
  const sourceImage = sourceImages.get(slug);
  return {
    id: String(row.Rank || index + 1),
    rank: Number(row.Rank || index + 1),
    slug,
    category,
    categorySlug: slugBase(category),
    manufacturer,
    brandSlug: slugBase(manufacturer),
    model,
    title,
    description: variedCatalogDescription({ title, category, manufacturer, model, baseDescription, buyers, sourceDescription, index }),
    sourceDescription,
    characteristics: productCharacteristics({ category, manufacturer, model, baseDescription, buyers }),
    buyers,
    demand: clean(row["Why Demand"]),
    deficit: clean(row["Why Deficit"]),
    popularity: clean(row["Popularity Tier"]) || "Medium",
    liquidity: clean(row.Liquidity) || "Medium",
    globalExact30d: Number(row["Global Exact 30d"] || 0),
    belarusBroad30d: Number(row["Belarus Broad 30d"] || 0),
    topPhrase: clean(row["Top Phrase"]),
    topPhraseCount: Number(row["Top Phrase Count"] || 0),
    searchSignals: clean(row["Search Signal Summary"]),
    sourceUrl,
    verifiedDate: clean(row["Verified Date"]),
    photoUrl: imageOverride?.photoUrl || sourceImage?.photoUrl || clean(row["Direct Image URL"]),
    imageSource: imageOverride?.imageSource || sourceImage?.imageSource || clean(row["Image Source"]),
    priceLabel: "Цена по запросу",
  };
}

function sortProducts(a, b) {
  return a.rank - b.rank;
}

function summarize(list, kind) {
  const sorted = [...list].sort(sortProducts);
  const top = sorted.slice(0, 36);
  return {
    count: list.length,
    topProducts: top.map((product) => product.slug),
    highDemandCount: list.filter((product) => product.popularity.toLowerCase() === "high").length,
    brands: [...new Set(list.map((product) => product.manufacturer))].sort(),
    categories: [...new Set(list.map((product) => product.category))].sort(),
    kind,
  };
}

if (!fs.existsSync(SOURCE_XLSX)) {
  throw new Error(`Source workbook not found: ${SOURCE_XLSX}`);
}

const workbook = xlsx.readFile(SOURCE_XLSX, { cellDates: false });
const sheet = workbook.Sheets["Broader Market"];
const rows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

const productSlugs = new Set();
const categorySlugMap = new Map();
const brandSlugMap = new Map();
const products = rows.slice(0, 5000).map((row, index) => {
  const category = displayCategory(row["Category Cluster"]);
  const manufacturer = clean(row["Manufacturer Company"]);
  const model = clean(row.Model);
  const productSlug = uniqueSlug(slugBase(`${manufacturer} ${model}`), productSlugs);
  const product = rowToProduct(row, index, productSlug);
  if (!categorySlugMap.has(category)) categorySlugMap.set(category, uniqueSlug(slugBase(category), new Set(categorySlugMap.values())));
  if (!brandSlugMap.has(manufacturer)) brandSlugMap.set(manufacturer, uniqueSlug(slugBase(manufacturer), new Set(brandSlugMap.values())));
  product.categorySlug = categorySlugMap.get(category);
  product.brandSlug = brandSlugMap.get(manufacturer);
  return product;
});

const byCategory = new Map();
const byBrand = new Map();
const byCombo = new Map();
for (const product of products) {
  if (!byCategory.has(product.category)) byCategory.set(product.category, []);
  byCategory.get(product.category).push(product);
  if (!byBrand.has(product.manufacturer)) byBrand.set(product.manufacturer, []);
  byBrand.get(product.manufacturer).push(product);
  const comboKey = `${product.category}|||${product.manufacturer}`;
  if (!byCombo.has(comboKey)) byCombo.set(comboKey, []);
  byCombo.get(comboKey).push(product);
}

const categories = [...byCategory.entries()]
  .map(([name, list]) => ({
    name,
    slug: categorySlugMap.get(name),
    title: `${name}: купить IT-оборудование под заказ`,
    description: `${name}: ${list.length} позиций для B2B-закупок, поставок в РФ/РБ и подбора дефицитного оборудования.`,
    intro: seoIntroForCategory(name, list.length),
    ...summarize(list, "category"),
  }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const brands = [...byBrand.entries()]
  .map(([name, list]) => ({
    name,
    slug: brandSlugMap.get(name),
    title: `${name}: каталог оборудования и комплектующих`,
    description: `${name}: ${list.length} позиций для серверов, сетей, ИБП, GPU, запчастей и инженерной инфраструктуры.`,
    intro: seoIntroForBrand(name, list.length),
    ...summarize(list, "brand"),
  }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const categoryBrands = [...byCombo.entries()]
  .map(([key, list]) => {
    const [category, brand] = key.split("|||");
    return {
      category,
      categorySlug: categorySlugMap.get(category),
      brand,
      brandSlug: brandSlugMap.get(brand),
      slug: `${categorySlugMap.get(category)}/${brandSlugMap.get(brand)}`,
      title: `${brand} в категории ${category}`,
      description: `${brand} ${category}: ${list.length} позиций для закупки под заказ, с фото и описанием спроса.`,
      intro: `${brand} ${category}: подбор востребованных позиций для B2B-поставок, сервисного резерва и инфраструктурных проектов.`,
      ...summarize(list, "categoryBrand"),
    };
  })
  .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));

function hasFeaturedImage(product) {
  return Boolean(product.photoUrl && !/featured-news|performance|mlperf|linkedin|lifestyle|bulkshoot/i.test(`${product.photoUrl} ${product.imageSource}`));
}

function isNvidiaFeatured(product) {
  const source = `${product.category} ${product.manufacturer} ${product.model} ${product.description}`.toLowerCase();
  if (/^nvidia$/i.test(product.manufacturer)) return true;
  if (/gpu servers|oem nvidia servers|ai rack|accelerator/.test(source)) return true;
  return /\b(nvidia|gpu|blackwell|h100|h200|b200|gb200|gb300|a100|rtx|tesla)\b/i.test(source);
}

const featured = {
  nvidia: products.filter((p) => hasFeaturedImage(p) && isNvidiaFeatured(p)).slice(0, 24),
  servers: products.filter((p) => hasFeaturedImage(p) && /server|rack|blade|compute|xeon|epyc|poweredge|proliant|thinksystem/i.test(`${p.category} ${p.model} ${p.description}`)).slice(0, 24),
  power: products.filter((p) => hasFeaturedImage(p) && /ups|power|psu|supply|блок|питани/i.test(`${p.category} ${p.model} ${p.description}`)).slice(0, 24),
  spares: products.filter((p) => hasFeaturedImage(p) && /spare|fru|cru|kit|cable|fan|module|accessory|запас/i.test(`${p.category} ${p.model} ${p.description}`)).slice(0, 24),
};

const stats = {
  siteUrl: SITE_URL,
  productCount: products.length,
  categoryCount: categories.length,
  brandCount: brands.length,
  categoryBrandCount: categoryBrands.length,
  updatedAt: new Date().toISOString(),
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "products.json"), JSON.stringify(products, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_DIR, "categories.json"), JSON.stringify(categories, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_DIR, "brands.json"), JSON.stringify(brands, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_DIR, "categoryBrands.json"), JSON.stringify(categoryBrands, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_DIR, "featured.json"), JSON.stringify(featured, null, 2), "utf8");
fs.writeFileSync(path.join(OUT_DIR, "stats.json"), JSON.stringify(stats, null, 2), "utf8");

console.log(JSON.stringify(stats, null, 2));
