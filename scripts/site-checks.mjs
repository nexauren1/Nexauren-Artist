import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const pages = [
  ["public/index.html", "/"],
  ["public/events/index.html", "/events/"],
  ["public/tools/audio-converter/index.html", "/tools/audio-converter/"],
  ["public/tools/audio-to-midi/index.html", "/tools/audio-to-midi/"],
  ["public/tools/cover-maker/index.html", "/tools/cover-maker/"],
  ["public/tools/lyrics-studio/index.html", "/tools/lyrics-studio/"],
  ["public/tools/qr-code-generator/index.html", "/tools/qr-code-generator/"],
  ["public/tools/setlist-builder/index.html", "/tools/setlist-builder/"],
  ["public/tools/producer-toolkit/index.html", "/tools/producer-toolkit/"],
  ["public/tools/drum-pattern-studio/index.html", "/tools/drum-pattern-studio/"]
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
  assert.match(html, /<!doctype html>/i, file + ": missing doctype");
  assert.match(html, /<main\b[^>]*id="main-content"/i, file + ": missing main landmark");
  assert.match(html, /class="skip-link"/, file + ": missing keyboard skip link");
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, file + ": expected exactly one H1");
  assert.match(html, /<meta name="description" content="[^"]+"/i, file + ": missing description");
  assert.match(html, /<meta name="robots" content="index,follow"/i, file + ": public pages must be indexable");
  assert.match(html, /<link rel="canonical" href="https:\/\/artist\.nexaurenstory\.com\//i, file + ": missing production canonical");
  assert.match(html, /property="og:title"/i, file + ": missing Open Graph title");
  assert.match(html, /property="og:description"/i, file + ": missing Open Graph description");
  assert.match(html, /name="twitter:card"/i, file + ": missing Twitter card");
  assert.match(html, /application\/ld\+json/i, file + ": missing structured data");
  assert.match(html, /href="\/#creative-tools"[^>]*data-i18n="navTools"/, file + ": Tools navigation missing");

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicateIds)], [], file + ": duplicate IDs found");

  for (const [, src] of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) {
    if (/^https?:\/\//i.test(src)) continue;
    assert.ok(existsForPublicUrl(src), file + ": missing local script " + src);
  }
  for (const [, href] of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/gi)) {
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const cleanHref = href.split("#")[0];
    if (!cleanHref || cleanHref === "/") continue;
    assert.ok(existsForPublicUrl(cleanHref), file + ": missing local asset " + href);
  }
}

const home = pageContents.get("/");
const appJs = read("public/app.js");
assert.match(appJs, /Herramientas de producción/);
assert.match(appJs, /Ferramentas de produção/);
assert.match(appJs, /制作工具/);
assert.match(home, /href="\/tools\/producer-toolkit\/"/, "Home page must feature the Producer Toolkit");
assert.match(home, /Music Producer Toolkit/, "Home page must describe the new producer tools");
assert.match(home, /href="\\/tools\\/drum-pattern-studio\\/"/, "Home page must feature Drum Pattern Studio");

const midiHtml = pageContents.get("/tools/audio-to-midi/");
const midiJs = read("public/audio-midi.js");
assert.match(midiHtml, /midi-simple-tip/, "MIDI page must explain the easiest workflow");
for (const id of ["midi-output-bpm","midi-export-transpose","midi-export-velocity","midi-export-confidence","midi-export-quantize"]) {
  assert.ok(midiHtml.includes('id="' + id + '"'), "MIDI export option missing: " + id);
}
assert.match(midiHtml, /<details class="midi-advanced"/, "Advanced MIDI controls must stay optional");
assert.match(midiHtml, /id="midi-stems-files"/, "Hidden compatibility input required by the converter is missing");
assert.doesNotMatch(midiHtml, /moises\.ai|stemconsole\.ai|midi-stem-privacy/i, "The simple MIDI page must not send users to external stem services");
assert.match(midiHtml, /audio-midi\.js\?v=/, "MIDI script cache key missing");
assert.match(midiJs, /selectedStemFiles/, "MIDI processing path missing");
assert.match(midiJs, /const chunkSeconds = 60/, "Chunked model inference missing");
assert.match(midiJs, /buffer\.duration > 300/, "Five-minute safety limit missing");
assert.match(midiJs, /function detectPitch/, "Melody detection fallback missing");
assert.match(midiJs, /function makeMidi/, "MIDI writer missing");
assert.match(midiJs, /function getMidiExportNotes/, "MIDI export adjustments missing");
assert.match(midiJs, /midi_conversion_complete/, "MIDI completion analytics missing");

const drumHtml = pageContents.get("/tools/drum-pattern-studio/");
const drumJs = read("public/drum-pattern-studio.js");
assert.match(drumHtml, /id="drum-grid"/, "Drum Pattern Studio grid is missing");
assert.match(drumHtml, /id="drum-play"/, "Drum Pattern Studio playback controls are missing");
assert.match(drumHtml, /id="drum-export-midi"/, "Drum Pattern Studio MIDI export is missing");
assert.match(drumJs, /new AudioCtx\(\)/, "Drum playback must use the browser audio engine");
assert.match(drumJs, /function makeMidi/ , "Drum Pattern Studio MIDI writer is missing");
assert.match(drumJs, /localStorage\.setItem/, "Drum patterns should save locally");
assert.match(drumJs, /0x99/, "MIDI drums should use the General MIDI percussion channel");
assert.doesNotMatch(drumJs, /fetch\(|XMLHttpRequest|\/api\//, "Drum Pattern Studio must not upload audio or call a server");

const producerHtml = pageContents.get("/tools/producer-toolkit/");
const producerJs = read("public/producer-toolkit.js");
for (const id of ["tap-button", "delay-bpm", "size-hours", "size-minutes", "size-seconds", "size-format", "size-rate", "size-depth", "size-channels", "size-bitrate", "size-flac-ratio", "size-copy", "key-root", "key-scale", "progression-pattern", "pitch-semitones", "gain-db", "meter-file", "structure-add"]) {
  assert.ok(producerHtml.includes('id="' + id + '"'), "Producer Toolkit control missing: " + id);
}
assert.match(producerJs, /60000\/bpm/, "Delay calculator formula missing");
assert.match(producerJs, /Math\.pow\(2,s\/12\)/, "Pitch transposition formula missing");
assert.match(producerJs, /Math\.pow\(10,db\/20\)/, "Gain converter formula missing");
assert.match(producerJs, /decodeAudioData/, "Local audio analysis missing");
assert.match(producerJs, /size-flac-ratio/, "FLAC size estimate missing");
assert.match(producerJs, /audio_size_estimate/, "Audio size analytics event missing");
assert.match(producerJs, /Crest factor/, "Audio analysis must include crest factor");
assert.match(producerJs, /createObjectURL|navigator\.clipboard/, "Expected local export/copy features missing");
assert.doesNotMatch(producerJs, /fetch\(|XMLHttpRequest|\/api\//, "Producer tools must not call a server");

const eventHtml = pageContents.get("/events/");
const eventJs = read("public/event-planner.js");
assert.match(eventHtml, /id="event-form"/);
assert.match(eventHtml, /id="event-start"/);
assert.match(eventHtml, /id="event-download"/);
assert.doesNotMatch(eventHtml, /type="file"|event-cover|artist profile/i, "Event planner must not store images or show artist profiles");
assert.match(eventJs, /BEGIN:VCALENDAR/);
assert.match(eventJs, /text\/calendar/);
assert.doesNotMatch(eventJs, /fetch\(|localStorage|\/api\//, "Event planner should run without remote storage");

const lyricsJs = read("public/lyrics.js");
assert.match(lyricsJs, /localStorage\.setItem/);
assert.match(lyricsJs, /nexauren-artist-lyrics-v1/);
assert.match(lyricsJs, /saveTimer=setTimeout/);
assert.match(lyricsJs, /downloadText/);
assert.doesNotMatch(lyricsJs, /\/api\/lyrics|NEXAUREN_AUTH/, "Lyrics drafts must work without account setup");

const creatorTools = read("public/creator-tools.js");
assert.match(creatorTools, /nexauren-artist-setlist-local-v2/);
assert.match(creatorTools, /localStorage\.setItem/);
assert.match(creatorTools, /setlist-export/);
assert.doesNotMatch(creatorTools, /\/api\/|ImageKit|IMAGEKIT|D1|cover-upload|cover-saved-assets/, "Creator tools must not expose image or cloud-storage code");

const coverHtml = pageContents.get("/tools/cover-maker/");
assert.match(coverHtml, /id="cover-image"/, "Cover Maker should accept a local source image");
assert.match(coverHtml, /id="cover-export"/, "Cover Maker should export the final PNG");
assert.doesNotMatch(coverHtml, /cover-upload|cover-saved-assets|cover-saved-list|api\/media/i, "Cover Maker must not save images online");
assert.match(coverHtml, /application\/ld\+json/);

const qrHtml = pageContents.get("/tools/qr-code-generator/");
assert.doesNotMatch(qrHtml, /artist profiles/i, "QR tool should not promote profiles");
assert.match(qrHtml, /application\/ld\+json/);
const setlistHtml = pageContents.get("/tools/setlist-builder/");
assert.match(setlistHtml, /setlistStorageNote/);
assert.match(setlistHtml, /id="setlist-count"/);
assert.match(setlistHtml, /application\/ld\+json/);

const analyticsJs = read("public/analytics.js");
const firebaseConfig = read("public/firebase-config.js");
assert.match(analyticsJs, /firebase-analytics\.js/);
assert.match(analyticsJs, /isSupported/);
assert.match(analyticsJs, /tool_open/);
assert.doesNotMatch(analyticsJs, /firebase-auth|GoogleAuthProvider|signInWith|createUserWithEmailAndPassword/);
assert.match(firebaseConfig, /paper-plane-6b350/);
assert.match(firebaseConfig, /G-R5WJ6VT5L4/);
assert.doesNotMatch(firebaseConfig, /authDomain|storageBucket|messagingSenderId|REPLACE_WITH/);
for (const [, html] of pageContents) {
  assert.match(html, /analytics\.js\?v=20261216-1/, "Every public page must load optional analytics");
  assert.doesNotMatch(html, /auth\.js|firebase-auth|nexauren-account-button|account-dialog/i, "Public pages must not expose sign-in UI");
  assert.match(html, /social-preview\.png/, "Social previews must use the production PNG asset");
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.equal((html.match(/name="twitter:card"/g) || []).length, 1, "Each page must declare one Twitter card type");
  assert.match(html, /rel="icon" type="image\/svg\+xml" href="\/favicon\.svg/);
  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /manifest\.webmanifest/);
}
const previewBytes = fs.readFileSync(path.join(root, "public/social-preview.png"));
assert.equal(previewBytes[0], 0x89, "Social preview must be a PNG");
assert.equal(previewBytes[1], 0x50, "Social preview must be a PNG");
assert.ok(previewBytes.length > 10000, "Social preview image should not be an empty placeholder");
const favicon = read("public/favicon.svg");
assert.match(favicon, /Nexauren Artist/);
assert.match(favicon, /linearGradient/);
const creatorTranslations = read("public/creator-translations.js");
assert.doesNotMatch(creatorTranslations, /setlistSave:"Save to your account"|setlistSave:"Guardar na tua conta"|saved to your Nexauren account in D1|guardado na tua conta Nexauren, no D1/i);
assert.match(creatorTranslations, /setlistSave:"Save on this device"/);
assert.match(creatorTranslations, /setlistSave:"Guardar neste dispositivo"/);
const worker = read("src/index.js");
assert.match(worker, /PRODUCTION_HOST = "artist\.nexaurenstory\.com"/);
assert.match(worker, /function robotsResponse\(isProduction\)/);
assert.match(worker, /function sitemapResponse\(isProduction\)/);
assert.match(worker, /function prepareProductionHtml/);
assert.match(worker, /indexable \? "index,follow" : "noindex,follow"/);
assert.match(worker, /PRODUCTION_ORIGIN \+ "\/social-preview\.png"/);
assert.match(worker, /image_storage_disabled/);
assert.match(worker, /account_storage_unavailable/);
assert.match(worker, /url\.pathname === "\/community"/);
assert.doesNotMatch(worker, /IMAGEKIT|media_assets|avatar_url|cover_url|artist_links|imageUploadApi|api\/artists\//i, "Worker must not retain profile or image-storage features");
assert.doesNotMatch(worker, /artist-test-db/, "Worker source must not hard-code a test DB name");

const testConfig = JSON.parse(read("wrangler.jsonc"));
assert.equal(testConfig.name, "artist-test");
assert.equal(testConfig.routes[0].pattern, "artist-test.nexaurenstory.com");
assert.equal(testConfig.d1_databases[0].database_name, "artist-test-db");

const productionConfig = JSON.parse(read("wrangler.production.jsonc"));
assert.equal(productionConfig.name, "artist");
assert.equal(productionConfig.routes[0].pattern, "artist.nexaurenstory.com");
assert.equal(productionConfig.observability.enabled, true);
assert.equal(productionConfig.d1_databases, undefined, "Production static tools must not require an unconfigured account database");
assert.equal(productionConfig.vars, undefined, "Retired image service settings must not be published");

const preflight = read("scripts/prepare-production.mjs");
assert.match(preflight, /CLOUDFLARE_API_TOKEN/);
assert.match(preflight, /CLOUDFLARE_ACCOUNT_ID/);
assert.doesNotMatch(preflight, /PRODUCTION_D1_DATABASE_ID|FIREBASE_WEB_API_KEY|IMAGEKIT/, "Production release should not require optional account or image services");

const deployWorkflow = read(".github/workflows/production-deploy.yml");
assert.match(deployWorkflow, /wrangler deploy --config wrangler\.production\.jsonc/);
assert.doesNotMatch(deployWorkflow, /D1|FIREBASE_WEB_API_KEY|IMAGEKIT/, "Production publish should only need the release credentials");

const migration = read("migrations/0004_remove_profile_and_image_storage.sql");
assert.match(migration, /DROP TABLE IF EXISTS artist_links/);
assert.match(migration, /DROP TABLE IF EXISTS media_assets/);
assert.match(migration, /ALTER TABLE artists DROP COLUMN avatar_url/);
assert.match(migration, /ALTER TABLE events DROP COLUMN cover_url/);

const translations = read("public/translations.js");
assert.match(translations, /Free QR Code Generator for Music Links/);
assert.match(translations, /Free Audio to MIDI Converter/);
assert.match(translations, /Free Music Event Planner/);

for (const file of ["public/manifest.webmanifest", "package.json", "wrangler.jsonc", "wrangler.production.jsonc"]) {
  JSON.parse(read(file));
}

const workerModule = await import("data:text/javascript;base64," + Buffer.from(worker).toString("base64"));
const handler = workerModule.default;

const testRobotsResponse = await handler.fetch(new Request("https://artist-test.nexaurenstory.com/robots.txt"), {});
const testRobots = await testRobotsResponse.text();
assert.ok(testRobots.startsWith("User-agent: *\nDisallow: /"), "Test robots must block indexing");

const productionRobotsResponse = await handler.fetch(new Request("https://artist.nexaurenstory.com/robots.txt"), {});
const productionRobots = await productionRobotsResponse.text();
assert.ok(productionRobots.includes("Allow: /\n"), "Production robots must allow indexing");
assert.ok(productionRobots.includes("Sitemap: https://artist.nexaurenstory.com/sitemap.xml"));

const testSitemap = await handler.fetch(new Request("https://artist-test.nexaurenstory.com/sitemap.xml"), {});
assert.equal(testSitemap.status, 404, "Test environment must not publish a sitemap");
const productionSitemapResponse = await handler.fetch(new Request("https://artist.nexaurenstory.com/sitemap.xml"), {});
const productionSitemap = await productionSitemapResponse.text();
assert.equal(productionSitemapResponse.status, 200);
assert.match(productionSitemap, /\/tools\/producer-toolkit\//);
assert.match(productionSitemap, /\/events\//);
assert.doesNotMatch(productionSitemap, /community|artist-profile/i);

const communityRedirect = await handler.fetch(new Request("https://artist.nexaurenstory.com/community/"), {});
assert.equal(communityRedirect.status, 301);
assert.equal(communityRedirect.headers.get("location"), "https://artist.nexaurenstory.com/tools/producer-toolkit/");

const health = await handler.fetch(new Request("https://artist.nexaurenstory.com/api/health"), {});
assert.equal(health.status, 200);
assert.equal((await health.json()).tools, "ready");

const media = await handler.fetch(new Request("https://artist.nexaurenstory.com/api/media/upload", { method: "POST" }), {});
assert.equal(media.status, 410, "Image storage endpoints must be permanently disabled");
assert.equal((await media.json()).error, "image_storage_disabled");

const accountApi = await handler.fetch(new Request("https://artist.nexaurenstory.com/api/lyrics"), {});
assert.equal(accountApi.status, 503, "Account APIs should fail safely until an account database is configured");

for (const response of [testRobotsResponse, productionRobotsResponse, testSitemap, productionSitemapResponse, health, media, accountApi]) {
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
}

console.log("Site checks passed for " + pages.length + " pages, SEO, account-free local tools, social assets and production routing.");
