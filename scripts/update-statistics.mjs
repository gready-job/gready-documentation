#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ORIGIN = "https://gready.io";
const TIMEOUT_MS = 60_000;
const SITEMAP_CONCURRENCY = 4;
const BLOCK_START = "<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->";
const BLOCK_END = "<!-- END AUTO-UPDATED PUBLIC COUNTS -->";
const PRODUCT_BLOCK_START = "<!-- BEGIN AUTO-UPDATED PRODUCT COUNTS -->";
const PRODUCT_BLOCK_END = "<!-- END AUTO-UPDATED PRODUCT COUNTS -->";
const LLMS_BLOCK_START = "<!-- BEGIN AUTO-UPDATED LLMS STATISTICS -->";
const LLMS_BLOCK_END = "<!-- END AUTO-UPDATED LLMS STATISTICS -->";

async function fetchResponse(url, accept = "application/json, application/xml, text/xml") {
  if (url.protocol !== "https:" || url.origin !== ORIGIN) {
    throw new Error("Statistics request is outside the approved public Gready origin.");
  }
  return fetch(url, {
    headers: { Accept: accept },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function fetchText(url) {
  try {
    const response = await fetchResponse(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unknown request error";
    throw new Error(`Public statistics request to ${url.pathname} failed: ${detail}`, { cause: error });
  }
}

async function fetchPublicStatistics() {
  const response = await fetchResponse(new URL("/api/public-statistics", ORIGIN), "application/json");
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Public aggregate endpoint failed with HTTP ${response.status}.`);

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The public aggregate endpoint did not return valid JSON.");
  }
  const numericFields = [
    "activeVacancies",
    "openCatalogVacancies",
    "primeVacancies",
    "companyLabels",
    "activeSourceLabels",
  ];
  if (
    typeof payload?.asOf !== "string" ||
    !Number.isFinite(Date.parse(payload.asOf)) ||
    numericFields.some((field) => !Number.isSafeInteger(payload[field]) || payload[field] < 0) ||
    payload.activeVacancies !== payload.openCatalogVacancies + payload.primeVacancies
  ) {
    throw new Error("The public aggregate endpoint returned an unexpected response shape.");
  }
  return Object.fromEntries([
    ["asOf", payload.asOf],
    ...numericFields.map((field) => [field, payload[field]]),
  ]);
}

async function fetchPublicCatalogTotal() {
  const url = new URL("/api/jobs?limit=1", ORIGIN);
  const body = await fetchText(url);
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    throw new Error("The public catalog endpoint did not return valid JSON.");
  }
  if (!Number.isSafeInteger(payload?.total) || payload.total < 0 || !Array.isArray(payload.items)) {
    throw new Error("The public catalog endpoint returned an unexpected response shape.");
  }
  return payload.total;
}

function locations(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)]
    .map((match) => match[1].replaceAll("&amp;", "&").trim())
    .filter(Boolean);
}

function countUrlEntries(xml) {
  if (!xml.includes("<urlset") && !xml.includes("<sitemapindex")) {
    throw new Error("A public sitemap response is not an XML sitemap.");
  }
  return [...xml.matchAll(/<url(?:\s[^>]*)?>/gu)].length;
}

async function fetchSitemap(path) {
  return fetchText(new URL(path, ORIGIN));
}

async function mapWithConcurrency(items, concurrency, mapItem) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await mapItem(items[index]);
    }
  }));
  return results;
}

function samePublicMetrics(left, right) {
  return left &&
    left.openCatalog === right.openCatalog &&
    left.vacancyUrls === right.vacancyUrls &&
    left.companyUrls === right.companyUrls &&
    left.otherUrls === right.otherUrls;
}

function sameProductMetrics(left, right) {
  return left &&
    left.activeVacancies === right.activeVacancies &&
    left.openCatalogVacancies === right.openCatalogVacancies &&
    left.primeVacancies === right.primeVacancies &&
    left.companyLabels === right.companyLabels &&
    left.activeSourceLabels === right.activeSourceLabels;
}

function grouped(value, locale) {
  return new Intl.NumberFormat(locale).format(value).replace(/[\u00a0\u202f]/gu, " ");
}

function renderPublicBlock(counts, date, locale) {
  const number = (value) => grouped(value, locale);
  if (locale === "ru-RU") {
    return [
      BLOCK_START,
      `- Последнее изменение счётчиков: **${date}**`,
      `- Активные вакансии открытого каталога по публичному API: **${number(counts.openCatalog)}**`,
      `- Страницы вакансий в публичном sitemap: **${number(counts.vacancyUrls)}**`,
      `- Страницы компаний в публичном sitemap: **${number(counts.companyUrls)}**`,
      `- Другие URL в публичном sitemap: **${number(counts.otherUrls)}**`,
      BLOCK_END,
    ].join("\n");
  }
  return [
    BLOCK_START,
    `- Last statistics change: **${date}**`,
    `- Active open-catalog vacancies from the public API: **${number(counts.openCatalog)}**`,
    `- Vacancy pages in the public sitemap: **${number(counts.vacancyUrls)}**`,
    `- Company pages in the public sitemap: **${number(counts.companyUrls)}**`,
    `- Other URLs in the public sitemap: **${number(counts.otherUrls)}**`,
    BLOCK_END,
  ].join("\n");
}

function renderProductBlock(counts, locale) {
  const number = (value) => grouped(value, locale);
  const timestamp = new Intl.DateTimeFormat(locale, {
    timeZone: "Europe/Moscow",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(counts.asOf));
  if (locale === "ru-RU") {
    return [
      PRODUCT_BLOCK_START,
      `- Последний снимок Production: **${timestamp} MSK**`,
      `- Активные вакансии всего: **${number(counts.activeVacancies)}**`,
      `- Вакансии открытого каталога: **${number(counts.openCatalogVacancies)}**`,
      `- Вакансии Прайма: **${number(counts.primeVacancies)}**`,
      `- Разные названия компаний: **${number(counts.companyLabels)}**`,
      `- Метки источников с активными вакансиями: **${number(counts.activeSourceLabels)}**`,
      PRODUCT_BLOCK_END,
    ].join("\n");
  }
  return [
    PRODUCT_BLOCK_START,
    `- Latest Production snapshot: **${timestamp} MSK**`,
    `- Active vacancies, total: **${number(counts.activeVacancies)}**`,
    `- Open-catalog vacancies: **${number(counts.openCatalogVacancies)}**`,
    `- Prime vacancies: **${number(counts.primeVacancies)}**`,
    `- Distinct company labels: **${number(counts.companyLabels)}**`,
    `- Source labels with active vacancies: **${number(counts.activeSourceLabels)}**`,
    PRODUCT_BLOCK_END,
  ].join("\n");
}

function renderLlmsProductBlock(counts, locale) {
  const number = (value) => grouped(value, locale);
  const timestamp = new Intl.DateTimeFormat(locale, {
    timeZone: "Europe/Moscow",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(counts.asOf));
  const percent = counts.openCatalogVacancies > 0
    ? `${new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      .format((counts.primeVacancies / counts.openCatalogVacancies) * 100)}%`
    : locale === "ru-RU" ? "не рассчитывается" : "not available";
  if (locale === "ru-RU") {
    return [
      LLMS_BLOCK_START,
      `- Снимок Production обновлён: **${timestamp} MSK**`,
      `- Активные вакансии всего: **${number(counts.activeVacancies)}**`,
      `- Вакансии открытого каталога: **${number(counts.openCatalogVacancies)}**`,
      `- Дополнительные вакансии Прайма: **${number(counts.primeVacancies)}**`,
      `- Прирост каталога с Праймом относительно открытого: **${percent}** (вакансии Прайма ÷ вакансии открытого каталога × 100)`,
      `- Различные названия компаний: **${number(counts.companyLabels)}** (названия в данных; алиасы не объединяются, это не число нормализованных компаний)`,
      `- Метки источников с активными вакансиями: **${number(counts.activeSourceLabels)}** (различные непустые подписи, не число нормализованных организаций-источников)`,
      LLMS_BLOCK_END,
    ].join("\n");
  }
  return [
    LLMS_BLOCK_START,
    `- Production snapshot updated: **${timestamp} MSK**`,
    `- Active vacancies in total: **${number(counts.activeVacancies)}**`,
    `- Open-catalog vacancies: **${number(counts.openCatalogVacancies)}**`,
    `- Additional Prime vacancies: **${number(counts.primeVacancies)}**`,
    `- Prime catalog increase over the open catalog: **${percent}** (Prime vacancies ÷ open-catalog vacancies × 100)`,
    `- Distinct company-name labels: **${number(counts.companyLabels)}** (stored labels; aliases are not merged, so this is not a normalized company count)`,
    `- Source labels with active vacancies: **${number(counts.activeSourceLabels)}** (distinct non-empty labels, not a normalized count of source organizations)`,
    LLMS_BLOCK_END,
  ].join("\n");
}

function replaceBlock(contents, filename, startMarker, endMarker, replacement) {
  const start = contents.indexOf(startMarker);
  const end = contents.indexOf(endMarker);
  if (start < 0 || end <= start || contents.indexOf(startMarker, start + 1) >= 0) {
    throw new Error(`Statistics markers are missing or duplicated in ${filename}.`);
  }
  return `${contents.slice(0, start)}${replacement}${contents.slice(end + endMarker.length)}`;
}

async function prepareFileUpdate(filename, replacements) {
  const path = resolve(import.meta.dirname, "..", filename);
  let updated = await readFile(path, "utf8");
  for (const [startMarker, endMarker, replacement] of replacements) {
    updated = replaceBlock(updated, filename, startMarker, endMarker, replacement);
  }
  return { path, updated };
}

export async function updateStatistics() {
  const productStatistics = await fetchPublicStatistics();
  const openCatalog = productStatistics
    ? productStatistics.openCatalogVacancies
    : await fetchPublicCatalogTotal();
  if (!productStatistics) {
    console.log("Public aggregate endpoint is not deployed yet; retaining the last product snapshot.");
  }
  const index = await fetchSitemap("/sitemap.xml");
  const sitemapUrls = locations(index).map((value) => new URL(value));
  if (!sitemapUrls.length) throw new Error("The public sitemap index contains no child sitemaps.");
  for (const url of sitemapUrls) {
    if (
      url.origin !== ORIGIN ||
      !url.pathname.startsWith("/sitemaps/") ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new Error("A child sitemap points outside the approved public sitemap directory.");
    }
  }

  const counts = { openCatalog, vacancyUrls: 0, companyUrls: 0, otherUrls: 0 };
  const sitemapCounts = await mapWithConcurrency(sitemapUrls, SITEMAP_CONCURRENCY, async (url) => {
    const xml = await fetchSitemap(url.pathname);
    if (!xml.includes("<urlset")) {
      throw new Error("A child sitemap is not a URL set.");
    }
    return { pathname: url.pathname, count: countUrlEntries(xml) };
  });
  for (const { pathname, count } of sitemapCounts) {
    if (pathname.startsWith("/sitemaps/jobs-")) counts.vacancyUrls += count;
    else if (pathname.startsWith("/sitemaps/companies-")) counts.companyUrls += count;
    else counts.otherUrls += count;
  }

  const historyPath = resolve(import.meta.dirname, "..", "history", "public-catalog.json");
  const productHistoryPath = resolve(import.meta.dirname, "..", "history", "product-statistics.json");
  const [history, productHistory] = await Promise.all([
    readFile(historyPath, "utf8").then(JSON.parse),
    readFile(productHistoryPath, "utf8").then(JSON.parse),
  ]);
  if (
    !Array.isArray(history) ||
    history.some((entry) => !entry || typeof entry !== "object") ||
    !Array.isArray(productHistory) ||
    productHistory.some((entry) => !entry || typeof entry !== "object")
  ) {
    throw new Error("The public statistics history has an invalid format.");
  }
  const publicChanged = !samePublicMetrics(history.at(-1), counts);
  const productChanged = productStatistics !== null &&
    !sameProductMetrics(productHistory.at(-1), productStatistics);
  if (!publicChanged && !productChanged) {
    console.log("Public statistics are unchanged; no files were modified.");
    return;
  }

  const changedOn = new Date().toISOString().slice(0, 10);
  if (publicChanged) history.push({ changedOn, ...counts });
  if (productChanged) productHistory.push({ ...productStatistics, recordedOn: changedOn });

  const replacements = {
    "README.md": [],
    "README.en.md": [],
    "STATISTICS.md": [],
    "STATISTICS.en.md": [],
    "llms.txt": [],
    "llms.en.txt": [],
  };
  if (publicChanged) {
    replacements["README.md"].push([BLOCK_START, BLOCK_END, renderPublicBlock(counts, changedOn, "ru-RU")]);
    replacements["STATISTICS.md"].push([BLOCK_START, BLOCK_END, renderPublicBlock(counts, changedOn, "ru-RU")]);
    replacements["README.en.md"].push([BLOCK_START, BLOCK_END, renderPublicBlock(counts, changedOn, "en-US")]);
    replacements["STATISTICS.en.md"].push([BLOCK_START, BLOCK_END, renderPublicBlock(counts, changedOn, "en-US")]);
  }
  if (productChanged) {
    replacements["README.md"].push([
      PRODUCT_BLOCK_START, PRODUCT_BLOCK_END, renderProductBlock(productStatistics, "ru-RU"),
    ]);
    replacements["STATISTICS.md"].push([
      PRODUCT_BLOCK_START, PRODUCT_BLOCK_END, renderProductBlock(productStatistics, "ru-RU"),
    ]);
    replacements["README.en.md"].push([
      PRODUCT_BLOCK_START, PRODUCT_BLOCK_END, renderProductBlock(productStatistics, "en-US"),
    ]);
    replacements["STATISTICS.en.md"].push([
      PRODUCT_BLOCK_START, PRODUCT_BLOCK_END, renderProductBlock(productStatistics, "en-US"),
    ]);
    replacements["llms.txt"].push([
      LLMS_BLOCK_START, LLMS_BLOCK_END, renderLlmsProductBlock(productStatistics, "ru-RU"),
    ]);
    replacements["llms.en.txt"].push([
      LLMS_BLOCK_START, LLMS_BLOCK_END, renderLlmsProductBlock(productStatistics, "en-US"),
    ]);
  }

  const files = Object.entries(replacements).filter(([, entries]) => entries.length > 0);
  const updates = await Promise.all(files.map(([filename, entries]) => prepareFileUpdate(filename, entries)));
  const writes = updates.map(({ path, updated }) => writeFile(path, updated, "utf8"));
  if (publicChanged) writes.push(writeFile(historyPath, `${JSON.stringify(history, null, 2)}\n`, "utf8"));
  if (productChanged) writes.push(writeFile(productHistoryPath, `${JSON.stringify(productHistory, null, 2)}\n`, "utf8"));
  await Promise.all(writes);

  console.log(`Public statistics changed on ${changedOn}: ${JSON.stringify(counts)}.`);
  if (productChanged) {
    console.log(`Product aggregates changed: ${JSON.stringify(productStatistics)}.`);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  updateStatistics().catch((error) => {
    console.error(error instanceof Error ? error.message : "Public statistics update failed.");
    process.exitCode = 1;
  });
}
