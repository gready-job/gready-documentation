#!/usr/bin/env node

import { access, readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? "_site");
const errors = [];
const pages = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (extname(entry.name).toLowerCase() === ".html") pages.push(path);
  }
}

function decodeEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function attributes(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
      .map((match) => [match[1].toLowerCase(), decodeEntities(match[2] ?? match[3] ?? match[4] ?? "")]),
  );
}

function pageLabel(path) {
  return path.slice(root.length + 1);
}

function expectedPages() {
  return [
    "index.html",
    "about/index.html",
    "features/index.html",
    "ai-recruiter/index.html",
    "pricing/index.html",
    "job-sources/index.html",
    "statistics/index.html",
    "comparison/index.html",
    "use-cases/index.html",
    "faq/index.html",
    "changelog/index.html",
    "en/index.html",
    "en/about/index.html",
    "en/features/index.html",
    "en/ai-recruiter/index.html",
    "en/pricing/index.html",
    "en/job-sources/index.html",
    "en/statistics/index.html",
    "en/comparison/index.html",
    "en/use-cases/index.html",
    "en/faq/index.html",
    "en/changelog/index.html",
    "404.html",
    "en/404.html",
  ];
}

function localTarget(href, currentFile) {
  const withoutHash = href.split("#")[0].split("?")[0];
  if (!withoutHash) return null;
  const decoded = decodeURIComponent(withoutHash);
  let target;
  if (decoded.startsWith("/")) {
    target = join(root, decoded.replace(/^\/+/, ""));
  } else {
    target = join(dirname(currentFile), decoded);
  }
  target = resolve(normalize(target));
  if (target !== root && !target.startsWith(`${root}${sep}`)) return null;
  return target.endsWith(sep) || !extname(target) ? join(target, "index.html") : target;
}

await walk(root);
if (!pages.length) throw new Error(`No HTML pages found in ${root}`);

const titles = new Map();
for (const file of pages) {
  const html = await readFile(file, "utf8");
  const name = pageLabel(file);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1];
  const lang = html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1];
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];

  if (!title) errors.push(`${name}: missing title`);
  else if (titles.has(title)) errors.push(`${name}: duplicate title also used by ${titles.get(title)}`);
  else titles.set(title, name);
  if (!description?.trim()) errors.push(`${name}: missing meta description`);
  if (!lang) errors.push(`${name}: missing html lang`);
  const relativePage = pageLabel(file).replace(/(?:^|\/)index\.html$/, "");
  const canonicalPath = relativePage ? `${relativePage}${relativePage.includes(".") ? "" : "/"}` : "";
  const expectedCanonical = `https://docs.gready.io/${canonicalPath}`;
  if (!canonical || canonical !== expectedCanonical) errors.push(`${name}: canonical must reference this page (${expectedCanonical})`);
  if (/<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) errors.push(`${name}: page is marked noindex`);
  if (!/<meta\s+property=["']og:title["']/i.test(html)) errors.push(`${name}: missing Open Graph title`);
  const structuredBlocks = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  if (!structuredBlocks.length) errors.push(`${name}: missing structured data`);
  else if (!structuredBlocks.some((block) => {
    try { return JSON.stringify(JSON.parse(block[1])).includes('\"@id\":\"https://gready.io/#organization\"'); }
    catch { return false; }
  })) errors.push(`${name}: missing shared Gready Organization @id`);
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] ?? "";
  if (!footer.includes('https://github.com/gready-job/gready-documentation')) errors.push(`${name}: missing GitHub source link`);
  if (!/<link\s+rel=["']alternate["'][^>]*hreflang=/i.test(html)) errors.push(`${name}: missing language alternate`);

  for (const imageTag of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = attributes(imageTag[0]);
    if (!Object.hasOwn(attrs, "alt")) errors.push(`${name}: image without alt attribute`);
    if (attrs.src) {
      const target = localTarget(attrs.src, file);
      if (target && !target.startsWith("https://") && !target.startsWith("http://")) {
        try { await access(target); } catch { errors.push(`${name}: missing image ${attrs.src}`); }
      }
    }
  }

  for (const linkTag of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attributes(linkTag[0]).href;
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    if (/^(?:https?:)?\/\//i.test(href)) continue;
    const target = localTarget(href, file);
    if (!target) continue;
    try { await access(target); } catch { errors.push(`${name}: broken local link ${href}`); }
    if (/\.md(?:$|[?#])/i.test(href)) errors.push(`${name}: Markdown link was not converted to an HTML route: ${href}`);
  }
}

for (const required of expectedPages()) {
  try { await access(join(root, required)); } catch { errors.push(`missing required page ${required}`); }
}

for (const required of ["CNAME", "robots.txt", "sitemap.xml", "llms.txt", "llms.en.txt", "assets/docs.css", "assets/docs.js"]) {
  try { await access(join(root, required)); } catch { errors.push(`missing required public file ${required}`); }
}

if (errors.length) {
  console.error(`Documentation site check failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Checked ${pages.length} HTML pages, metadata, image alt text, internal links, and required public files.`);
}
