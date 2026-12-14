# Nexauren Artist

A browser-based creative toolkit for independent musicians, with local-first tools and a simple event-sharing service.

## Current development and release environments

- Test site: https://artist-test.nexaurenstory.com
- Test branch: `develop`
- Test D1 database: `artist-test-db`
- Production domain: https://artist.nexaurenstory.com
- Production branch: `main` (kept untouched during this development cycle)

The test site is deliberately marked `noindex`. The Worker has production-only rules for `robots.txt`, `sitemap.xml`, canonical pages, social preview URLs and removal of test-environment labels. Do not merge or deploy the production Worker until its separate D1 database binding and deployment settings are configured.

## Tools

| Tool | What it does | Where data is processed |
|---|---|---|
| Audio Converter | Trims supported audio, adds optional fades, adjusts channel mode and exports PCM WAV. | In the browser |
| Audio to MIDI | Transcribes a clean instrument recording or up to four separated audio tracks and exports a multi-track MIDI file. | In the browser; the Spotify model downloads on first use |
| Lyrics Studio | Writes, saves, copies, prints and exports lyrics. | Drafts stay in this browser's local storage |
| Cover Maker | Creates 1080 × 1080 release artwork and exports PNG. | In the browser |
| QR Code Generator | Creates QR codes and exports PNG/SVG. | In the browser |
| Setlist Builder | Arranges songs, checks `minutes:seconds` durations and exports a running order. | This browser's local storage |
| Event sharing | Publishes an unlisted event page with a direct link and device-local management key. | Event details are stored in D1 |

The Artist Space / community profile area is still under development and is excluded from the production sitemap until it is ready.

## Audio to MIDI workflow

Spotify Basic Pitch works best with one instrument at a time. For complete songs, users can first split their music using an external browser service:

- Moises Web: https://studio.moises.ai/
- StemConsole: https://stemconsole.ai/stem-splitter/

These are third-party services. The audio is uploaded to their servers for separation; only submit music the user owns or has permission to process. The resulting vocal, bass, guitar, piano or other pitched tracks can then be selected together in Audio to MIDI. Drum tracks are skipped when their filenames clearly identify them as percussion.

The current browser model is not a guarantee of perfect transcription for a full mixed song. Real-world quality still requires testing with separate stems and representative recordings.

## Event sharing and privacy

Events are unlisted, not password-private: anyone who has the direct link can view the event. The event-management token is stored locally in the creator's browser. Clearing site data or changing devices can remove edit/cancel access. Public event directory listing remains disabled.

## Technology

- Cloudflare Workers and static assets
- Cloudflare D1
- HTML, CSS and JavaScript
- Spotify Basic Pitch in the browser
- Wrangler for local development and D1 migrations

## Local development

Install dependencies and run:

```sh
npm install
npm run dev
```

## Test database migrations

The GitHub Actions workflow applies migrations only to `artist-test-db` from the `develop` branch. It uses the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

List pending migrations:

```sh
npm run db:migrations:list:test
```

Apply test migrations:

```sh
npm run db:migrate:test
```

Never point the test workflow at the production database.

## Automated checks

- Audio-to-MIDI checks cover JavaScript syntax, model delivery, stem workflow controls and multi-track MIDI file structure.
- Site release checks cover all nine pages, unique IDs, local scripts/assets, canonical and test robots metadata, accessible skip links, tool instructions, external stem-service disclosures, and Worker routing.

A passing CI run verifies code structure and integration checks. It does not replace browser testing on real mobile devices, real audio transcription checks, or confirming the separate production D1/Worker configuration.
