import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const pages = [
  ["public/index.html", "/"],
  ["public/community/index.html", "/community/"],
  ["public/events/index.html", "/events/"],
  ["public/tools/audio-converter/index.html", "/tools/audio-converter/"],
  ["public/tools/audio-to-midi/index.html", "/tools/audio-to-midi/"],
  ["public/tools/cover-maker/index.html", "/tools/cover-maker/"],
  ["public/tools/lyrics-studio/index.html", "/tools/lyrics-studio/"],
  ["public/tools/qr-code-generator/index.html", "/tools/qr-code-generator/"],
  ["public/tools/setlist-builder/index.html", "/tools/setlist-builder/"]
];

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}
function existsForPublicUrl(value) {
  const pathname = new URL(value, "https://artist-test.nexaurenstory.com").pathname;
  if (pathname === "/") return fs.existsSync(path.join(root, "public/index.html"));
  const target = path.join(root, "public", pathname.replace(/^\/+/, ""));
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (!path.extname(target)) return fs.existsSync(path.join(target, "index.html"));
  return false;
}

const pageContents = new Map();
for (const [file, route] of pages) {
  const html = read(file);
  pageContents.set(route, html);
  assert.match(html, /<!doctype html>/i, `${file}: HTML doctype missing`);
  assert.match(html, /<main\b[^>]*id="main-content"/i, `${file}: main landmark or skip target missing`);
  assert.match(html, /class="skip-link"/, `${file}: keyboard skip link missing`);
  assert.match(html, /<h1\b/i, `${file}: H1 missing`);
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, `${file}: expected exactly one H1`);
  assert.match(html, /<meta name="description" content="[^"]+"/i, `${file}: meta description missing`);
  assert.match(html, /<meta name="robots" content="noindex,follow"/i, `${file}: test build must remain noindex`);
  assert.match(html, /<link rel="canonical" href="https:\/\/artist\.nexaurenstory\.com\//i, `${file}: production canonical missing`);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicateIds)], [], `${file}: duplicate IDs found`);

  for (const [, src] of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) {
    if (/^https?:\/\//i.test(src)) continue;
    assert.ok(existsForPublicUrl(src), `${file}: local script not found: ${src}`);
  }
  for (const [, href] of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/gi)) {
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const cleanHref = href.split("#")[0];
    if (!cleanHref || cleanHref === "/") continue;
    assert.ok(existsForPublicUrl(cleanHref), `${file}: local linked asset not found: ${href}`);
  }
}

for (const route of [
  "/tools/audio-converter/",
  "/tools/lyrics-studio/",
  "/tools/cover-maker/",
  "/tools/qr-code-generator/",
  "/tools/setlist-builder/",
  "/events/"
]) {
  assert.match(pageContents.get(route), /class="tool-guide"/, `${route}: simple quick-start guide missing`);
}

const midiHtml = pageContents.get("/tools/audio-to-midi/");
const midiJs = read("public/audio-midi.js");
assert.match(midiHtml, /studio\.moises\.ai/, "Moises browser option missing");
assert.match(midiHtml, /stemconsole\.ai\/stem-splitter/, "StemConsole browser option missing");
assert.match(midiHtml, /midi-stem-privacy/, "External upload privacy warning missing");
assert.match(midiHtml, /<details class="midi-advanced"/, "Advanced MIDI controls should be optional");
assert.doesNotMatch(midiHtml + midiJs, /bandlab\.com/i, "Unavailable BandLab browser option should not appear");
assert.match(midiJs, /selectedStemFiles/, "Separated-track input logic missing");
assert.match(midiJs, /const chunkSeconds = 60/, "Chunked model inference missing");
assert.match(midiJs, /buffer\.duration > 300/, "Five-minute safety limit missing");
assert.match(midiJs, /stemPrivacy:/, "External processing warning translation missing");

const worker = read("src/index.js");
assert.match(worker, /PRODUCTION_HOST = "artist\.nexaurenstory\.com"/);
assert.match(worker, /function robotsResponse\(isProduction\)/);
assert.match(worker, /function sitemapResponse\(isProduction\)/);
assert.match(worker, /function prepareProductionHtml/);
assert.match(worker, /indexable \? "index,follow" : "noindex,follow"/);
assert.match(worker, /PRODUCTION_ORIGIN \+ "\/social-preview\.svg"/);
assert.match(worker, /withSecurityHeaders/);
assert.doesNotMatch(worker, /artist-test-db/, "Worker source must not hard-code a test DB name");

const wrangler = JSON.parse(read("wrangler.jsonc"));
assert.equal(wrangler.name, "artist-test");
assert.equal(wrangler.routes[0].pattern, "artist-test.nexaurenstory.com");
for (const requiredPath of ["/", "/tools/*", "/events/*", "/robots.txt", "/sitemap.xml", "/api/*", "/e/*"]) {
  assert.ok(wrangler.assets.run_worker_first.includes(requiredPath), `Worker must run first for ${requiredPath}`);
}
assert.equal(wrangler.d1_databases[0].database_name, "artist-test-db");

const translations = read("public/translations.js");
const creatorTranslations = read("public/creator-translations.js");
assert.match(translations, /skipToContent:/);
assert.match(creatorTranslations, /guideAudioTitle:/);
assert.match(creatorTranslations, /guideMidiTitle:/);
assert.match(creatorTranslations, /setlistDurationInvalid:/);

for (const file of ["public/manifest.webmanifest", "package.json"]) {
  JSON.parse(read(file));
}

const setlistCode = read("public/creator-tools.js");
assert.match(setlistCode, /text\.match\(\/\^\(\\d\{1,3\}\):\(\[0-5\]\\d\)\$\//, "Setlist must validate mm:ss durations");
assert.match(setlistCode, /aria-invalid/, "Setlist duration errors must be exposed to assistive technology");
assert.match(setlistCode, /Move song up/);
assert.match(setlistCode, /Move song down/);

console.log(`Site quality checks passed for ${pages.length} pages, navigation, SEO policy, accessibility, tool guides, MIDI workflow and test Worker configuration.`);
