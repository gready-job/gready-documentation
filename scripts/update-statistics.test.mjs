import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

const sourceRoot = resolve(import.meta.dirname, "..");
const publicBaseline = [{ changedOn: "2026-12-15", openCatalog: 42, vacancyUrls: 3, companyUrls: 5, otherUrls: 1 }];
const productBaseline = [{
  snapshotLabel: "2026-12-15 14:52 MSK",
  activeVacancies: 107_389,
  openCatalogVacancies: 66_548,
  primeVacancies: 40_841,
  companyLabels: 16_242,
  activeSourceLabels: 184,
}];

async function createFixture() {
  const temporaryDirectory = await mkdtemp(join(tmpdir(), "gready-public-statistics-"));
  const docsDirectory = join(temporaryDirectory, "docs");
  await cp(sourceRoot, docsDirectory, { recursive: true });
  await writeFile(
    join(docsDirectory, "history/public-catalog.json"),
    `${JSON.stringify(publicBaseline, null, 2)}\n`,
  );
  await writeFile(
    join(docsDirectory, "history/product-statistics.json"),
    `${JSON.stringify(productBaseline, null, 2)}\n`,
  );
  const scriptUrl = `${pathToFileURL(join(docsDirectory, "scripts/update-statistics.mjs")).href}?test=${Date.now()}-${Math.random()}`;
  const { updateStatistics } = await import(scriptUrl);
  return { temporaryDirectory, docsDirectory, updateStatistics };
}

function urlSet(count) {
  return `<urlset>${"<url></url>".repeat(count)}</urlset>`;
}

function mockFetch({
  aggregateStatus = 404,
  aggregate = null,
  legacyTotal = 42,
  jobs = 3,
  companies = 5,
  other = 1,
  onSitemapRequest = async () => {},
}) {
  return async (input) => {
    const url = new URL(input);
    if (url.pathname.startsWith("/sitemaps/")) {
      await onSitemapRequest(url.pathname);
    }
    if (url.pathname === "/api/public-statistics") {
      if (aggregateStatus !== 200) return new Response("", { status: aggregateStatus });
      return new Response(JSON.stringify(aggregate), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.pathname === "/api/jobs") {
      return new Response(JSON.stringify({ total: legacyTotal, items: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.pathname === "/sitemap.xml") {
      return new Response([
        "<sitemapindex>",
        "<sitemap><loc>https://gready.io/sitemaps/jobs-test.xml</loc></sitemap>",
        "<sitemap><loc>https://gready.io/sitemaps/companies-test.xml</loc></sitemap>",
        "<sitemap><loc>https://gready.io/sitemaps/other-test.xml</loc></sitemap>",
        "</sitemapindex>",
      ].join(""), { status: 200 });
    }
    if (url.pathname === "/sitemaps/jobs-test.xml") return new Response(urlSet(jobs), { status: 200 });
    if (url.pathname === "/sitemaps/companies-test.xml") return new Response(urlSet(companies), { status: 200 });
    if (url.pathname === "/sitemaps/other-test.xml") return new Response(urlSet(other), { status: 200 });
    return new Response("not found", { status: 404 });
  };
}

async function withFetch(t, handler) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockFetch(handler);
  t.after(() => { globalThis.fetch = originalFetch; });
}

async function contents(docsDirectory, paths) {
  return Promise.all(paths.map((path) => readFile(join(docsDirectory, path), "utf8")));
}

test("unchanged fallback metrics do not write files", async (t) => {
  const fixture = await createFixture();
  t.after(() => rm(fixture.temporaryDirectory, { recursive: true, force: true }));
  await withFetch(t, {});
  const files = ["README.md", "STATISTICS.md", "llms.txt", "llms.en.txt", "history/public-catalog.json", "history/product-statistics.json"];
  const before = await contents(fixture.docsDirectory, files);

  await fixture.updateStatistics();

  assert.deepEqual(await contents(fixture.docsDirectory, files), before);
});

test("sitemap downloads use bounded parallel requests", async (t) => {
  const fixture = await createFixture();
  t.after(() => rm(fixture.temporaryDirectory, { recursive: true, force: true }));
  let activeRequests = 0;
  let maxConcurrentRequests = 0;
  let sitemapRequests = 0;
  await withFetch(t, {
    onSitemapRequest: async () => {
      activeRequests += 1;
      sitemapRequests += 1;
      maxConcurrentRequests = Math.max(maxConcurrentRequests, activeRequests);
      await new Promise((resolve) => setTimeout(resolve, 5));
      activeRequests -= 1;
    },
  });

  await fixture.updateStatistics();

  assert.equal(sitemapRequests, 3);
  assert.ok(maxConcurrentRequests > 1);
  assert.ok(maxConcurrentRequests <= 4);
});

test("new aggregate metrics update both language blocks and separate histories", async (t) => {
  const fixture = await createFixture();
  t.after(() => rm(fixture.temporaryDirectory, { recursive: true, force: true }));
  await withFetch(t, {
    aggregateStatus: 200,
    aggregate: {
      asOf: "2026-12-16T03:17:00.000Z",
      activeVacancies: 100,
      openCatalogVacancies: 60,
      primeVacancies: 40,
      companyLabels: 12,
      activeSourceLabels: 4,
    },
  });

  await fixture.updateStatistics();

  const readme = await readFile(join(fixture.docsDirectory, "README.md"), "utf8");
  const statistics = await readFile(join(fixture.docsDirectory, "STATISTICS.en.md"), "utf8");
  const russianLlms = await readFile(join(fixture.docsDirectory, "llms.txt"), "utf8");
  const englishLlms = await readFile(join(fixture.docsDirectory, "llms.en.txt"), "utf8");
  const publicHistory = JSON.parse(await readFile(join(fixture.docsDirectory, "history/public-catalog.json"), "utf8"));
  const productHistory = JSON.parse(await readFile(join(fixture.docsDirectory, "history/product-statistics.json"), "utf8"));
  assert.match(readme, /Активные вакансии всего: \*\*100\*\*/u);
  assert.match(readme, /Вакансии открытого каталога: \*\*60\*\*/u);
  assert.match(statistics, /Active vacancies, total: \*\*100\*\*/u);
  assert.match(russianLlms, /Активные вакансии всего: \*\*100\*\*/u);
  assert.match(russianLlms, /Прирост каталога с Праймом относительно открытого: \*\*66,7%\*\*/u);
  assert.match(russianLlms, /алиасы не объединяются/u);
  assert.match(englishLlms, /Active vacancies in total: \*\*100\*\*/u);
  assert.match(englishLlms, /Prime catalog increase over the open catalog: \*\*66\.7%\*\*/u);
  assert.match(englishLlms, /aliases are not merged/u);
  assert.equal(publicHistory.length, 2);
  assert.equal(productHistory.length, 2);
  assert.equal(productHistory.at(-1).activeSourceLabels, 4);
});

test("legacy fallback updates open metrics without changing the full Production snapshot", async (t) => {
  const fixture = await createFixture();
  t.after(() => rm(fixture.temporaryDirectory, { recursive: true, force: true }));
  await withFetch(t, { legacyTotal: 50 });
  const productBefore = await readFile(join(fixture.docsDirectory, "history/product-statistics.json"), "utf8");

  await fixture.updateStatistics();

  const readme = await readFile(join(fixture.docsDirectory, "README.md"), "utf8");
  const productAfter = await readFile(join(fixture.docsDirectory, "history/product-statistics.json"), "utf8");
  assert.match(readme, /Активные вакансии открытого каталога по публичному API: \*\*50\*\*/u);
  assert.deepEqual(productAfter, productBefore);
});

test("malformed aggregate counts fail without modifying published documentation", async (t) => {
  const fixture = await createFixture();
  t.after(() => rm(fixture.temporaryDirectory, { recursive: true, force: true }));
  await withFetch(t, { aggregateStatus: 200, aggregate: { activeVacancies: 999 } });
  const files = ["README.md", "STATISTICS.md", "llms.txt", "llms.en.txt", "history/public-catalog.json", "history/product-statistics.json"];
  const before = await contents(fixture.docsDirectory, files);

  await assert.rejects(fixture.updateStatistics(), /unexpected response shape/u);

  assert.deepEqual(await contents(fixture.docsDirectory, files), before);
});
