# Nexauren Artist

Creative tools and a music community for independent artists.

## Current development stage

The first implementation is being built on the \`develop\` branch and deployed to the test environment only.

- Test site: https://artist-test.nexaurenstory.com
- Test D1 database: \`artist-test-db\`
- Production branch \`main\` and production database are intentionally untouched.

## Initial features

- Lyrics Studio: edit, save drafts in this browser, copy and export text.
- Audio Converter: decode supported audio formats in the browser and export PCM WAV.
- Artist and event API: read-only endpoints backed by D1.
- Audio-to-MIDI, cover creation and QR generation are planned as separate tool modules.

Audio and lyrics drafts are not uploaded by the initial tools. Lyrics drafts are saved in the current browser's local storage until account-based cloud saving is implemented.

## Stack

- Cloudflare Workers and static assets
- Cloudflare D1
- HTML, CSS and JavaScript
- Wrangler for local development and database migrations

## Local development

Install dependencies and run:

    npm install
    npm run dev

## Test database migrations

The GitHub Actions workflow applies migrations only to \`artist-test-db\` from the \`develop\` branch. It uses the repository secrets \`CLOUDFLARE_API_TOKEN\` and \`CLOUDFLARE_ACCOUNT_ID\`.

To list pending migrations locally:

    npm run db:migrations:list:test

To apply them manually:

    npm run db:migrate:test

Do not change the test workflow to target the production database.
