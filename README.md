# Nexauren Artist

A browser-based creative toolkit for independent musicians, with account-owned lyrics, setlists and events.

## Storage and privacy rules

| Data | Where it is stored |
|---|---|
| Lyrics and drafts | Cloudflare D1, linked to the signed-in Firebase account |
| Events and event ownership | Cloudflare D1, linked to the signed-in Firebase account |
| Setlists and song order | Cloudflare D1, linked to the signed-in Firebase account |
| Uploaded artwork and event covers | ImageKit Media Library; D1 stores only the ImageKit file ID, URL and image metadata |
| Audio selected for conversion | Processed in the browser only; never uploaded to Nexauren |
| Audio selected for MIDI transcription | Processed in the browser only; never uploaded to Nexauren |
| MIDI output | Generated and downloaded in the browser only; never uploaded to Nexauren |
| QR codes and temporary cover previews | Generated locally in the browser |

Legacy lyrics, events and setlists created by earlier versions can be imported from this device into the signed-in account. Legacy local data is removed after a successful import. New lyrics, events and setlists are not saved to local storage.

Event pages are unlisted: anyone with the direct event URL can view the shared event. Event editing and cancellation are only available to the authenticated owner. A public event directory remains disabled.

The MIDI page links to third-party stem-separation services. Those services receive audio uploaded directly by the user to their own platforms; Nexauren does not receive or store those audio files.

## Development and production environments

- Test site: https://artist-test.nexaurenstory.com
- Test Worker: `artist-test`
- Test branch: `develop`
- Test D1 database: `artist-test-db`
- Production site: https://artist.nexaurenstory.com
- Production Worker: `artist`
- Production branch: `main`
- Production D1 database name: `artist-db` (create this database separately and supply its database ID)

The test site is deliberately marked `noindex` and uses the test D1 binding. Production has a separate Wrangler config template and a manual deployment workflow. Production cannot be published until the Firebase, ImageKit, Cloudflare and production D1 settings are supplied.

## Tools

| Tool | Capability | Processing |
|---|---|---|
| Audio Converter | Trim, fade, normalise and export PCM WAV | Local browser processing |
| Audio to MIDI | Transcribe a clean instrument recording or separate stems; export multi-track MIDI | Local browser processing; AI model downloads on first use |
| Lyrics Studio | Write, save, edit, delete, copy and export lyric drafts | D1 |
| Cover Maker | Create 1080 × 1080 release artwork, export PNG, optionally save to ImageKit | Browser canvas; explicit ImageKit upload |
| QR Code Generator | Create and export PNG/SVG QR codes | Local browser processing |
| Setlist Builder | Arrange songs, validate durations and export a running order | D1 |
| Event sharing | Create, edit, cancel and share unlisted event pages | D1; optional cover upload to ImageKit |

The Artist Space / community profile area is still under development and remains excluded from the production sitemap.

## Firebase setup

1. Create/register the Nexauren Artist Web App in the Firebase project.
2. Enable Google and Email/Password in Firebase Authentication.
3. Add `artist-test.nexaurenstory.com` and `artist.nexaurenstory.com` to the Firebase Authentication authorised domains.
4. Replace the four placeholders in `public/firebase-config.js`: `apiKey`, `authDomain`, `projectId` and `appId`.
5. Store the same Firebase Web API key as the Cloudflare Worker secret `FIREBASE_WEB_API_KEY`.

5. Store the same Firebase Web API key as the Cloudflare Worker secret `FIREBASE_WEB_API_KEY`.

Set the account sign-in settings in both environments:

```sh
npx wrangler secret put FIREBASE_WEB_API_KEY --config wrangler.jsonc
npx wrangler secret put IMAGEKIT_PRIVATE_KEY --config wrangler.jsonc
```

Run those commands once per Worker environment. For local development, put the values in `.dev.vars`. Firebase's authorised-domain list must include both site hostnames, and the Firebase Web API key must allow the Identity Toolkit API used to verify ID tokens.

The Firebase Web API key is a public client identifier used by Firebase. The private ImageKit API key is not public and must never be placed in `public/firebase-config.js`, HTML, JavaScript or Git.

## ImageKit setup

1. Create or select an ImageKit account and note the private API key and delivery hostname.
2. Set `IMAGEKIT_PRIVATE_KEY` as a Cloudflare Worker secret. It is used only by the Worker to proxy authenticated uploads.
3. The default delivery hostname check is `ik.imagekit.io`. Change `IMAGEKIT_CDN_HOST` in the appropriate Wrangler config if the account uses a custom delivery domain.
4. The Worker accepts JPEG, PNG and WebP images up to 10 MB. It validates the file signature before forwarding it to ImageKit.
5. D1 records image references and dimensions only; the image bytes live in ImageKit.

## Local development

Install dependencies and run:

```sh
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Replace the two values in your local `.dev.vars` file. It is ignored by Git. The browser app settings still need to be filled in `public/firebase-config.js`.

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

## Production database and deployment

1. Create a separate Cloudflare D1 database named exactly `artist-db` and copy its database ID.
2. In GitHub, create/use the `production` Actions environment and add these environment secrets:
   - `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit and D1 Edit permissions)
   - `CLOUDFLARE_ACCOUNT_ID`
   - `PRODUCTION_D1_DATABASE_ID`
   - `FIREBASE_WEB_API_KEY`
   - `IMAGEKIT_PRIVATE_KEY`
3. Complete `public/firebase-config.js` with the Firebase Web App's `apiKey`, `authDomain`, `projectId` and `appId`.
4. Merge the tested code to `main`.
5. In GitHub Actions, run **Publish Artist production** manually from `main`. The workflow checks all prerequisites, applies production D1 migrations, sets the Worker secrets and deploys `wrangler.production.jsonc`.

The workflow is intentionally manual. It will stop before migration or deployment if any credential or the production D1 database ID is missing. It does not reuse the test database.

## Automated checks

- Audio-to-MIDI tests validate the browser processing engine and multi-track MIDI file structure.
- Site release checks validate page assets, SEO rules, navigation, account content routes, no-local-storage rules for new account data, ImageKit restrictions and separate test/production Worker configurations.
- D1 migration CI targets only the test database.
