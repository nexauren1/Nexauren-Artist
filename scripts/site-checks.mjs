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
  if (file === "public/tools/setlist-builder/index.html") assert.match(html, /href="\/styles\.css\?v=20261214-10"/, `${file}: updated stylesheet cache key missing`);
  else assert.match(html, /href="\/styles\.css\?v=20261214-9"/, `${file}: shared stylesheet cache key missing`);
  assert.match(html, /src="\/translations\.js\?v=20261214-4"/, `${file}: translation cache key missing`);
  assert.match(html, /src="\/app\.js\?v=20261214-3"/, `${file}: app script cache key missing`);
  if (html.includes("creator-translations.js")) assert.match(html, /creator-translations\.js\?v=20261214-4/, `${file}: creator translation cache key missing`);
  if (html.includes("creator-tools.js")) assert.match(html, /creator-tools\.js\?v=20261214-7/, `${file}: tool script cache key missing`);
  assert.match(html, /href="\/#creative-tools"[^>]*data-i18n="navTools"/, `${file}: Tools navigation should return to the tool collection`);
  assert.doesNotMatch(html, /href="\/tools\/audio-converter\/"[^>]*data-i18n="navTools"/, `${file}: Tools navigation must not point to one specific tool`);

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
assert.match(midiHtml, /audio-midi\.js\?v=20261214-9/, "MIDI code cache key missing");
assert.match(midiHtml, /styles\.css\?v=20261214-9/, "MIDI styles cache key missing");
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

const authJs = read("public/auth.js");
const lyricsJs = read("public/lyrics.js");
const firebaseConfig = read("public/firebase-config.js");
const creatorToolsCode = read("public/creator-tools.js");
const appJs = read("public/app.js");
const migration = read("migrations/0003_account_content_storage.sql");
const productionConfig = JSON.parse(read("wrangler.production.jsonc"));
const productionPreflight = read("scripts/prepare-production.mjs");
const devVarsExample = read(".dev.vars.example");

assert.ok(authJs.includes("firebasejs/13.4.0"), "Firebase SDK CDN version missing");
assert.ok(!lyricsJs.includes("localStorage.setItem("), "Lyrics must never be newly saved in local storage");
assert.ok(!creatorToolsCode.includes("localStorage.setItem("), "New events and setlists must never be written to local storage");
assert.ok(worker.includes('"image/jpeg"') && worker.includes('"image/png"') && worker.includes('"image/webp"'), "ImageKit upload must accept only JPEG, PNG and WebP");
assert.ok(worker.includes("file.size>10*1024*1024"), "ImageKit upload size limit missing");
assert.match(authJs, /indexedDBLocalPersistence/);
assert.match(authJs, /signInWithEmailAndPassword/);
assert.match(authJs, /GoogleAuthProvider/);
assert.match(firebaseConfig, /REPLACE_WITH_FIREBASE_WEB_API_KEY/);
assert.match(firebaseConfig, /REPLACE_WITH_FIREBASE_PROJECT_ID/);
assert.match(lyricsJs, /import "\.\/auth\.js"/);
assert.match(lyricsJs, /\/api\/lyrics/);
assert.match(lyricsJs, /method:"PUT"/);
assert.match(lyricsJs, /method:"DELETE"/);
assert.match(lyricsJs, /nexauren-artist-lyrics-v1/, "Legacy lyrics import support missing");
assert.doesNotMatch(appJs, /nexauren-artist-lyrics-v1/, "Old local lyrics editor must not be active in app.js");
assert.doesNotMatch(appJs, /\/api\/events\?limit/, "Home page must not request a public event listing");

assert.match(creatorToolsCode, /\/api\/events/);
assert.match(creatorToolsCode, /\/api\/setlist/);
assert.match(creatorToolsCode, /\/api\/media\/upload/);
assert.match(creatorToolsCode, /uploadImageFile/);
assert.match(creatorToolsCode, /nexauren-artist-managed-events-v1/);
assert.match(creatorToolsCode, /nexauren-artist-setlist-v1/);
assert.doesNotMatch(creatorToolsCode, /function localStore/, "Local persistence helper must be removed");

assert.match(worker, /accounts:lookup/);
assert.match(worker, /FIREBASE_WEB_API_KEY/);
assert.match(worker, /\/api\/lyrics/);
assert.match(worker, /\/api\/setlist/);
assert.match(worker, /\/api\/media\/upload/);
assert.match(worker, /async function mediaListApi/);
assert.ok(worker.includes('if(path==="/api/media") return mediaListApi'), "Account media listing route missing");
assert.match(worker, /FROM media_assets WHERE artist_id/);
assert.match(worker, /upload\.imagekit\.io\/api\/v1\/files\/upload/);
assert.match(worker, /IMAGEKIT_PRIVATE_KEY/);
assert.doesNotMatch(worker, /\/api\/(audio|midi)(\/|["])/i, "Audio and MIDI upload endpoints must not exist");
assert.doesNotMatch(worker, /localStorage/, "Worker must not use browser storage");
assert.match(migration, /CREATE TABLE IF NOT EXISTS setlists/);
assert.match(migration, /CREATE TABLE IF NOT EXISTS media_assets/);
assert.match(migration, /imagekit_file_id/);
assert.equal(productionConfig.name, "artist");
assert.equal(productionConfig.routes[0].pattern, "artist.nexaurenstory.com");
assert.equal(productionConfig.d1_databases[0].database_name, "artist-db");
assert.match(productionConfig.d1_databases[0].database_id, /REPLACE_WITH_PRODUCTION_D1_DATABASE_ID/);
assert.match(productionPreflight, /FIREBASE_WEB_API_KEY/);
assert.match(productionPreflight, /IMAGEKIT_PRIVATE_KEY/);
assert.match(productionPreflight, /PRODUCTION_D1_DATABASE_ID/);
assert.match(devVarsExample, /FIREBASE_WEB_API_KEY/);
assert.match(devVarsExample, /IMAGEKIT_PRIVATE_KEY/);

const [lyricsPage,eventsPage,setlistPage,coverPage] = [
  pageContents.get("/tools/lyrics-studio/"),
  pageContents.get("/events/"),
  pageContents.get("/tools/setlist-builder/"),
  pageContents.get("/tools/cover-maker/")
];
assert.match(lyricsPage, /lyrics\.js\?v=20261214-2/);
assert.match(lyricsPage, /id="delete-lyrics"/);
assert.match(eventsPage, /auth\.js\?v=20261214-1/);
assert.match(eventsPage, /id="event-import-legacy"/);
assert.match(eventsPage, /type="file" accept="image\/jpeg,image\/png,image\/webp"/);
assert.match(setlistPage, /id="setlist-import-legacy"/);
assert.match(setlistPage, /setlistStorageNote/);
assert.match(setlistPage, /class="[^"]*setlist-workspace/);
assert.match(setlistPage, /id="setlist-count"/);
assert.match(setlistPage, /data-i18n="setlistCloudLabel"/);
assert.doesNotMatch(setlistPage, /class="tool-guide"/, "Setlist should use the focused workspace layout");
assert.match(coverPage, /id="cover-upload"/);
assert.match(coverPage, /id="cover-saved-assets"/);
assert.match(coverPage, /id="cover-saved-list"/);
assert.match(coverPage, /auth\.js\?v=20261214-1/);

const translations = read("public/translations.js");
const creatorTranslations = read("public/creator-translations.js");
assert.match(creatorTranslations, /coverSavedTitle:/);
assert.match(translations, /skipToContent:/);
assert.match(creatorTranslations, /guideAudioTitle:/);
assert.match(creatorTranslations, /guideMidiTitle:/);
assert.match(creatorTranslations, /setlistDurationInvalid:/);
assert.match(translations, /audioTooLong:/);
assert.match(translations, /audioTooLarge:/);

for (const file of ["public/manifest.webmanifest", "package.json"]) {
  JSON.parse(read(file));
}

const coverHtml = pageContents.get("/tools/cover-maker/");
assert.equal((coverHtml.match(/class="palette-choice"/g) || []).length, 5, "All five cover palettes should be available");
assert.equal((coverHtml.match(/data-i18n-aria-label="palette/g) || []).length, 5, "All cover palettes need translated accessible names");
const eventHtml = pageContents.get("/events/");
assert.match(eventHtml, /data-i18n-placeholder="eventCreatorPlaceholder"/);
assert.match(eventHtml, /data-i18n-placeholder="eventTitlePlaceholder"/);
assert.match(eventHtml, /data-i18n-placeholder="eventDescriptionPlaceholder"/);
const eventPageSource = read("src/index.js");
assert.match(eventPageSource, /event-cover-image/);
assert.doesNotMatch(eventPageSource, /background-image:.*event\.cover_url/, "Untrusted cover URLs must not be inserted into inline CSS");

const creatorTools = read("public/creator-tools.js");
assert.match(creatorTools, /preview\.addEventListener\("loadedmetadata"/, "Audio Converter must check duration before conversion");
assert.match(creatorTools, /file\.size>25\*1024\*1024/, "Audio Converter file size guard missing");
assert.match(creatorTools, /decoded\.duration>300/, "Audio Converter five-minute duration guard missing");
assert.match(lyricsJs, /saveTimer=setTimeout\(\(\)=>saveDraft\(\),1400\)/, "Lyrics autosave must go through the account API");
assert.doesNotMatch(creatorTools, /autoSaveTimer/, "Duplicate legacy local autosave must be removed");
const setlistCode = creatorTools;
assert.match(setlistCode, /text\.match\(\/\^\(\\d\{1,3\}\):\(\[0-5\]\\d\)\$\//, "Setlist must validate mm:ss durations");
assert.match(setlistCode, /duration\.type="text"/, "Setlist duration should use a controlled text field");
assert.match(setlistCode, /setlist-export.*setlistDurationInvalid/s, "Setlist export should reject invalid durations");
assert.match(setlistCode, /aria-invalid/, "Setlist duration errors must be exposed to assistive technology");
assert.match(setlistCode, /setlist-track-title/);
assert.match(setlistCode, /setlist-track-duration/);
assert.match(setlistCode, /setlist-row-number/);
assert.match(setlistCode, /setAttribute\("aria-label"/);
assert.match(setlistCode, /queueSave\(false\)/);

const workerModule = await import("data:text/javascript;base64," + Buffer.from(worker).toString("base64"));
const handler = workerModule.default;
const testRobotsResponse = await handler.fetch(new Request("https://artist-test.nexaurenstory.com/robots.txt"), {});
const testRobots = await testRobotsResponse.text();
assert.ok(testRobots.startsWith("User-agent: *\nDisallow: /"), "Test robots file must block indexing");
assert.ok(!testRobots.includes("Allow: /\n"), "Test robots file must not allow crawling");
const productionRobotsResponse = await handler.fetch(new Request("https://artist.nexaurenstory.com/robots.txt"), {});
const productionRobots = await productionRobotsResponse.text();
assert.ok(productionRobots.includes("Allow: /\n"), "Production robots file must allow public pages");
assert.ok(productionRobots.includes("Sitemap: https://artist.nexaurenstory.com/sitemap.xml"), "Production sitemap location missing");
for (const [method, path] of [
  ["GET", "/api/lyrics"],
  ["GET", "/api/events"],
  ["GET", "/api/setlist"],
  ["POST", "/api/media/upload"],
  ["GET", "/api/media?purpose=release-cover"]
]) {
  const response = await handler.fetch(new Request("https://artist-test.nexaurenstory.com" + path, { method }), {});
  assert.equal(response.status, 401, `${method} ${path} must require Firebase authentication`);
  const payload = await response.json();
  assert.equal(payload.error, "sign_in_required");
}
const testSitemapResponse = await handler.fetch(new Request("https://artist-test.nexaurenstory.com/sitemap.xml"), {});
assert.equal(testSitemapResponse.status, 404, "Test environment must not publish a sitemap");
const productionSitemapResponse = await handler.fetch(new Request("https://artist.nexaurenstory.com/sitemap.xml"), {});
const productionSitemap = await productionSitemapResponse.text();
assert.equal(productionSitemapResponse.status, 200);
assert.ok(productionSitemap.includes("<loc>https://artist.nexaurenstory.com/tools/audio-to-midi/</loc>"), "Audio to MIDI must be in the sitemap");
assert.doesNotMatch(productionSitemap, /community/, "Unfinished artist space must stay out of the production sitemap");
assert.equal(productionRobotsResponse.headers.get("x-content-type-options"), "nosniff");
assert.equal(productionSitemapResponse.headers.get("x-content-type-options"), "nosniff");

console.log(`Site quality checks passed for ${pages.length} pages, navigation, SEO policy, accessibility, tool guides, MIDI workflow and test Worker configuration.`);
