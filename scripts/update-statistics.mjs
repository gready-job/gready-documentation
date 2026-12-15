#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const ORIGIN = "https://gready.io";
const TIMEOUT_MS = 15_000;
const BLOCK_START = "<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->";
const BLOCK_END = "<!-- END AUTO-UPDATED PUBLIC COUNTS -->";

async function fetchText(url) {
  if (url.protocol !== "https:" || url.origin !== ORIGIN) {
    throw new Error("Statistics request is outside the approved public Gready origin.");
  }
  const response = await fetch(url, {
    headers: { Accept: "application/json, application/xml, text/xml" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Public statistics request failed with HTTP ${response.status}.`);
  return response.text();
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

function sameMetrics(left, right) {
  return left &&
    left.openCatalog === right.openCatalog &&
    left.vacancyUrls === right.vacancyUrls &&
    left.companyUrls === right.companyUrls &&
    left.otherUrls === right.otherUrls;
}

function grouped(value, locale) {
  return new Intl.NumberFormat(locale).format(value).replace(/[\u00a0\u202f]/gu, " ");
}

function renderBlock(counts, date, locale) {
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

async function prepareBlockUpdate(filename, replacement) {
  const path = resolve(import.meta.dirname, "..", filename);
  const contents = await readFile(path, "utf8");
  const start = contents.indexOf(BLOCK_START);
  const end = contents.indexOf(BLOCK_END);
  if (start < 0 || end <= start || contents.indexOf(BLOCK_START, start + 1) >= 0) {
    throw new Error(`Statistics markers are missing or duplicated in ${filename}.`);
  }
  const updated = `${contents.slice(0, start)}${replacement}${contents.slice(end + BLOCK_END.length)}`;
  return { path, updated };
}

async function main() {
  const openCatalog = await fetchPublicCatalogTotal();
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
  for (const url of sitemapUrls) {
    const xml = await fetchSitemap(url.pathname);
    if (!xml.includes("<urlset")) {
      throw new Error("A child sitemap is not a URL set.");
    }
    const count = countUrlEntries(xml);
    if (url.pathname.startsWith("/sitemaps/jobs-")) counts.vacancyUrls += count;
    else if (url.pathname.startsWith("/sitemaps/companies-")) counts.companyUrls += count;
    else counts.otherUrls += count;
  }

  const historyPath = resolve(import.meta.dirname, "..", "history", "public-catalog.json");
  const history = JSON.parse(await readFile(historyPath, "utf8"));
  if (!Array.isArray(history) || history.some((entry) => !entry || typeof entry !== "object")) {
    throw new Error("The public statistics history has an invalid format.");
  }
  const previous = history.at(-1);
  if (sameMetrics(previous, counts)) {
    console.log("Public statistics are unchanged; no files were modified.");
    return;
  }

  const changedOn = new Date().toISOString().slice(0, 10);
  const snapshot = { changedOn, ...counts };
  const updates = await Promise.all([
    prepareBlockUpdate("README.md", renderBlock(counts, changedOn, "ru-RU")),
    prepareBlockUpdate("STATISTICS.md", renderBlock(counts, changedOn, "ru-RU")),
    prepareBlockUpdate("README.en.md", renderBlock(counts, changedOn, "en-US")),
    prepareBlockUpdate("STATISTICS.en.md", renderBlock(counts, changedOn, "en-US")),
  ]);
  history.push(snapshot);
  await writeFile(historyPath, `${JSON.stringify(history, null, 2)}\n`, "utf8");
  await Promise.all(updates.map(({ path, updated }) => writeFile(path, updated, "utf8")));

  console.log(
    `Public statistics changed on ${changedOn}: ${openCatalog} open vacancies, ` +
    `${counts.vacancyUrls} vacancy URLs, ${counts.companyUrls} company URLs, ${counts.otherUrls} other URLs.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Public statistics update failed.");
  process.exitCode = 1;
});
