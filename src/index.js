const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders }
  });
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  if (method !== "GET" && method !== "HEAD") {
    return json({ error: "method_not_allowed" }, 405, { allow: "GET, HEAD" });
  }

  if (path === "/api/health") {
    try {
      const result = await env.DB.prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('artists', 'artist_links', 'events', 'lyrics')"
      ).all();

      const found = new Set((result.results || []).map((row) => row.name));
      const required = ["artists", "artist_links", "events", "lyrics"];
      const missing = required.filter((name) => !found.has(name));

      if (missing.length) {
        return json({
          ok: false,
          database: "connected",
          schema: "pending_migrations",
          missing_tables: missing
        }, 503);
      }

      return json({
        ok: true,
        service: "nexauren-artist-test",
        database: "connected",
        schema: "ready"
      });
    } catch (error) {
      console.error("D1 health check failed:", error);
      return json({ ok: false, database: "unavailable" }, 503);
    }
  }

  if (path === "/api/events") {
    try {
      const rawLimit = Number(url.searchParams.get("limit") || 12);
      const limit = Number.isFinite(rawLimit)
        ? Math.min(Math.max(Math.trunc(rawLimit), 1), 30)
        : 12;

      const result = await env.DB.prepare(
        "SELECT e.id, e.title, e.slug, e.description, e.cover_url, e.venue, e.city, e.country, e.starts_at, e.ends_at, e.ticket_url, a.slug AS artist_slug, a.display_name AS artist_name FROM events e JOIN artists a ON a.id = e.artist_id WHERE e.status = 'published' AND a.is_public = 1 AND julianday(e.starts_at) >= julianday('now') ORDER BY julianday(e.starts_at) ASC LIMIT ?"
      ).bind(limit).all();

      return json({ events: result.results || [] }, 200, {
        "cache-control": "public, max-age=60, s-maxage=300"
      });
    } catch (error) {
      console.error("Events query failed:", error);
      return json({ error: "events_unavailable" }, 503);
    }
  }

  if (path.startsWith("/api/artists/")) {
    const slug = decodeURIComponent(path.slice("/api/artists/".length));

    if (!slug || slug.includes("/")) {
      return json({ error: "invalid_artist_slug" }, 400);
    }

    try {
      const artist = await env.DB.prepare(
        "SELECT id, slug, display_name, bio, avatar_url, cover_url, location, website_url FROM artists WHERE slug = ? AND is_public = 1 LIMIT 1"
      ).bind(slug).first();

      if (!artist) {
        return json({ error: "artist_not_found" }, 404);
      }

      const links = await env.DB.prepare(
        "SELECT label, url, sort_order FROM artist_links WHERE artist_id = ? ORDER BY sort_order ASC"
      ).bind(artist.id).all();

      return json({
        artist: {
          ...artist,
          links: links.results || []
        }
      }, 200, {
        "cache-control": "public, max-age=60, s-maxage=300"
      });
    } catch (error) {
      console.error("Artist profile query failed:", error);
      return json({ error: "artist_profile_unavailable" }, 503);
    }
  }

  return json({ error: "not_found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};
