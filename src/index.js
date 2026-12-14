const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin"
};

const PRODUCTION_HOST = "artist.nexaurenstory.com";
const PRODUCTION_ORIGIN = "https://" + PRODUCTION_HOST;
const INDEXABLE_PATHS = new Set([
  "/",
  "/tools/audio-converter/",
  "/tools/audio-to-midi/",
  "/tools/lyrics-studio/",
  "/tools/cover-maker/",
  "/tools/qr-code-generator/",
  "/tools/setlist-builder/",
  "/events/"
]);
const SITEMAP_PATHS = [
  "/",
  "/tools/audio-converter/",
  "/tools/audio-to-midi/",
  "/tools/lyrics-studio/",
  "/tools/cover-maker/",
  "/tools/qr-code-generator/",
  "/tools/setlist-builder/",
  "/events/"
];

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("x-frame-options", "SAMEORIGIN");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function robotsResponse(isProduction) {
  const body = isProduction
    ? "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " + PRODUCTION_ORIGIN + "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n";
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff"
    }
  });
}

function sitemapResponse(isProduction) {
  if (!isProduction) return new Response("Not found", { status: 404 });
  const urls = SITEMAP_PATHS.map((path) =>
    "<url><loc>" + PRODUCTION_ORIGIN + path + "</loc></url>"
  ).join("");
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>";
  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff"
    }
  });
}

function prepareProductionHtml(response, pathname) {
  const trimmedPath = pathname.replace(/\\/+$/, "") || "/";
  const normalizedPath = trimmedPath === "/" || /\\.[a-z0-9]+$/i.test(trimmedPath) ? trimmedPath : trimmedPath + "/";
  const indexable = INDEXABLE_PATHS.has(normalizedPath);
  return new HTMLRewriter()
    .on('meta[name="robots"]', {
      element(element) {
        element.setAttribute("content", indexable ? "index,follow" : "noindex,follow");
      }
    })
    .on('meta[property="og:image"]', {
      element(element) {
        element.setAttribute("content", PRODUCTION_ORIGIN + "/social-preview.svg");
      }
    })
    .on('meta[name="twitter:image"]', {
      element(element) {
        element.setAttribute("content", PRODUCTION_ORIGIN + "/social-preview.svg");
      }
    })
    .on(".test-ribbon", {
      element(element) {
        element.remove();
      }
    })
    .on(".footer-note", {
      text(text) {
        const next = text.text.replace(/\s*[·•]\s*TEST\b/g, " · 2026");
        if (next !== text.text) text.replace(next);
      }
    })
    .transform(response);
}
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extraHeaders } });
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));
}
function slugify(value) {
  return String(value || "artist-event").normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,54) || "artist-event";
}
function randomHex(byteCount = 32) {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte)=>byte.toString(16).padStart(2,"0")).join("");
}
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),(byte)=>byte.toString(16).padStart(2,"0")).join("");
}
function safeHttpsUrl(value,fieldName) {
  if(!value) return "";
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error(fieldName+"_invalid"); }
  if(parsed.protocol!=="https:") throw new Error(fieldName+"_must_use_https");
  return parsed.toString();
}
function validateEvent(body) {
  const text = (value,max,required=false)=>{
    const result=String(value??"").trim();
    if(required&&!result) throw new Error("required_field_missing");
    if(result.length>max) throw new Error("field_too_long");
    return result;
  };
  const title=text(body.title,100,true);
  const creatorName=text(body.creatorName,80,true);
  const description=text(body.description,1800);
  const venue=text(body.venue,120);
  const city=text(body.city,80);
  const country=text(body.country,80);
  const starts=new Date(body.startsAt);
  if(!body.startsAt||Number.isNaN(starts.getTime())) throw new Error("invalid_start_date");
  const ends=body.endsAt?new Date(body.endsAt):null;
  if(ends&&(Number.isNaN(ends.getTime())||ends<=starts)) throw new Error("invalid_end_date");
  return {
    title,creatorName,description,venue,city,country,
    startsAt:starts.toISOString(),endsAt:ends?ends.toISOString():null,
    ticketUrl:safeHttpsUrl(text(body.ticketUrl,500),"ticket_url"),
    coverUrl:safeHttpsUrl(text(body.coverUrl,800),"cover_url")
  };
}
async function checkEventCreateLimit(request,env) {
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  const fingerprint=await sha256("nexauren-artist-event:"+ip);
  const now=Date.now();
  const row=await env.DB.prepare("SELECT window_started_at,request_count FROM event_creation_limits WHERE fingerprint=? LIMIT 1")
    .bind(fingerprint).first();
  if(row&&now-row.window_started_at<3600000&&row.request_count>=3) return false;
  await env.DB.prepare(
    "INSERT INTO event_creation_limits (fingerprint,window_started_at,request_count) VALUES (?, ?, 1) "+
    "ON CONFLICT(fingerprint) DO UPDATE SET "+
    "window_started_at=CASE WHEN excluded.window_started_at-event_creation_limits.window_started_at>=3600000 THEN excluded.window_started_at ELSE event_creation_limits.window_started_at END, "+
    "request_count=CASE WHEN excluded.window_started_at-event_creation_limits.window_started_at>=3600000 THEN 1 ELSE event_creation_limits.request_count+1 END"
  ).bind(fingerprint,now).run();
  return true;
}
async function getPublicEvent(env,slug) {
  return env.DB.prepare(
    "SELECT e.id,e.slug,e.title,e.description,e.cover_url,e.venue,e.city,e.country,e.starts_at,e.ends_at,e.ticket_url,e.status,e.created_at,e.updated_at,a.display_name AS artist_name "+
    "FROM events e JOIN artists a ON a.id=e.artist_id WHERE e.slug=? AND e.status='published' AND a.is_public=1 LIMIT 1"
  ).bind(slug).first();
}
function renderEventPage(event,origin) {
  const title=escapeHtml(event.title);
  const artist=escapeHtml(event.artist_name);
  const description=escapeHtml(event.description||"An event shared by an independent artist on Nexauren Artist.");
  const place=[event.venue,event.city,event.country].filter(Boolean).map(escapeHtml).join(" · ");
  const start=new Date(event.starts_at);
  const date=Number.isNaN(start.getTime())?escapeHtml(event.starts_at):escapeHtml(start.toLocaleString("en",{dateStyle:"long",timeStyle:"short",timeZone:"UTC"})+" UTC");
  const canonical=origin+"/e/"+encodeURIComponent(event.slug);
  const shareImage=origin+"/social-preview.svg";
  const ticket=event.ticket_url?'<a class="event-button" href="'+escapeHtml(event.ticket_url)+'" target="_blank" rel="noopener noreferrer">Tickets / more information ↗</a>':"";
  const cover=event.cover_url
    ? '<div class="event-cover" style="background-image:linear-gradient(0deg,rgba(16,16,25,.25),rgba(16,16,25,.05)),url("' + escapeHtml(event.cover_url) + '")"></div>'
    : '<div class="event-cover event-cover-art"><span>NA</span><b>NEXAUREN<br>ARTIST</b></div>';
  const jsonLd=JSON.stringify({
    "@context":"https://schema.org","@type":"Event","name":event.title,
    "description":event.description||"","startDate":event.starts_at,"endDate":event.ends_at||undefined,
    "eventStatus":"https://schema.org/EventScheduled",
    "eventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode",
    "location":event.venue||event.city?{"@type":"Place","name":event.venue||event.city,"address":{"@type":"PostalAddress","addressLocality":event.city||undefined,"addressCountry":event.country||undefined}}:undefined,
    "organizer":{"@type":"Person","name":event.artist_name},"url":canonical,"image":event.cover_url||shareImage
  }).replace(/</g,"\\u003c");
  const html=[
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="theme-color" content="#101019"><meta name="robots" content="noindex,follow">',
    '<title>',title,' — shared event | Nexauren Artist</title><meta name="description" content="',description.slice(0,300),'">',
    '<link rel="canonical" href="',canonical,'"><meta property="og:type" content="event"><meta property="og:site_name" content="Nexauren Artist">',
    '<meta property="og:title" content="',title,' — ',artist,'"><meta property="og:description" content="',description.slice(0,300),'">',
    '<meta property="og:url" content="',canonical,'"><meta property="og:image" content="',escapeHtml(event.cover_url||shareImage),'">',
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="',title,' — ',artist,'">',
    '<meta name="twitter:description" content="',description.slice(0,300),'"><meta name="twitter:image" content="',escapeHtml(event.cover_url||shareImage),'">',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/styles.css">',
    '<script type="application/ld+json">',jsonLd,'</script></head><body class="shared-event-page">',
    '<header class="site-header"><a class="brand" href="/"><span class="brand-symbol">N</span><span class="brand-name"><b>NEXAUREN</b><small>ARTIST</small></span></a><span class="shared-label">EVENT SHARED BY AN ARTIST</span></header>',
    '<main class="shared-event-shell">',cover,'<section class="shared-event-content"><div class="eyebrow"><span class="eyebrow-line"></span>SHARED EVENT</div>',
    '<h1>',title,'</h1><p class="shared-by">By ',artist,'</p><p class="shared-description">',description,'</p>',
    '<div class="shared-event-facts"><div><span>DATE &amp; TIME</span><b>',date,'</b></div>',
    place?'<div><span>LOCATION</span><b>'+place+'</b></div>':"",
    '</div>',ticket,'<a class="back-to-artist" href="/">Nexauren Artist — Creative tools for independent artists ↗</a></section></main></body></html>'
  ].join("");
  return new Response(html,{headers:{
    "content-type":"text/html; charset=utf-8","cache-control":"public, max-age=60, s-maxage=300","x-content-type-options":"nosniff"
  }});
}
async function eventApi(request,env,url) {
  const path=url.pathname.replace(/\/+$/,"");
  const method=request.method.toUpperCase();
  if(path==="/api/events"&&method==="GET")
    return json({error:"public_event_listing_disabled",message:"Events are shared by their creators through direct links."},404);

  if(path==="/api/events"&&method==="POST") {
    let body;
    try {
      body=await request.json();
      const event=validateEvent(body);
      if(!(await checkEventCreateLimit(request,env)))
        return json({error:"rate_limit",message:"You can create up to 3 events per hour from this connection."},429);
      const id=crypto.randomUUID();
      const ownerToken=randomHex(32);
      const ownerHash=await sha256(ownerToken);
      const suffix=randomHex(5);
      const slug=slugify(event.title)+"-"+suffix;
      const artistId="artist-"+id;
      const artistSlug="artist-"+suffix;
      await env.DB.batch([
        env.DB.prepare("INSERT INTO artists (id,slug,display_name,is_public) VALUES (?,?,?,1)").bind(artistId,artistSlug,event.creatorName),
        env.DB.prepare("INSERT INTO events (id,artist_id,title,slug,description,cover_url,venue,city,country,starts_at,ends_at,ticket_url,status,owner_token_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'published',?)")
          .bind(id,artistId,event.title,slug,event.description,event.coverUrl,event.venue,event.city,event.country,event.startsAt,event.endsAt,event.ticketUrl,ownerHash)
      ]);
      return json({ok:true,event:{id,slug,title:event.title,artistName:event.creatorName,startsAt:event.startsAt},ownerToken,shareUrl:url.origin+"/e/"+slug},201);
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/_invalid|_must_use_https|required_field|field_too_long|date/.test(error.message)) return json({error:error.message},400);
      console.error("Event creation failed:",error);
      return json({error:"event_creation_failed"},503);
    }
  }

  const match=path.match(/^\/api\/events\/([a-z0-9-]+)$/i);
  if(!match) return json({error:"not_found"},404);
  const slug=match[1];
  if(method==="GET") {
    try {
      const event=await getPublicEvent(env,slug);
      return event?json({event},200,{"cache-control":"public, max-age=60, s-maxage=300"}):json({error:"event_not_found"},404);
    } catch(error) { console.error("Event lookup failed:",error); return json({error:"event_unavailable"},503); }
  }
  if(method==="PATCH"||method==="DELETE") {
    try {
      const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"").trim();
      if(!token||token.length<40) return json({error:"owner_key_required"},401);
      const ownerHash=await sha256(token);
      const owned=await env.DB.prepare("SELECT id,artist_id FROM events WHERE slug=? AND owner_token_hash=? LIMIT 1").bind(slug,ownerHash).first();
      if(!owned) return json({error:"owner_key_invalid"},403);
      if(method==="DELETE") {
        await env.DB.prepare("UPDATE events SET status='cancelled',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(owned.id).run();
        return json({ok:true,deleted:true});
      }
      const event=validateEvent(await request.json());
      await env.DB.batch([
        env.DB.prepare("UPDATE artists SET display_name=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(event.creatorName,owned.artist_id),
        env.DB.prepare("UPDATE events SET title=?,description=?,cover_url=?,venue=?,city=?,country=?,starts_at=?,ends_at=?,ticket_url=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?")
          .bind(event.title,event.description,event.coverUrl,event.venue,event.city,event.country,event.startsAt,event.endsAt,event.ticketUrl,owned.id)
      ]);
      return json({ok:true,updated:true,shareUrl:url.origin+"/e/"+slug});
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/_invalid|_must_use_https|required_field|field_too_long|date/.test(error.message)) return json({error:error.message},400);
      console.error("Event update failed:",error);
      return json({error:"event_update_failed"},503);
    }
  }
  return json({error:"method_not_allowed"},405,{allow:"GET, POST, PATCH, DELETE"});
}

async function handleApi(request,env) {
  const url=new URL(request.url);
  const path=url.pathname.replace(/\/+$/,"")||"/";
  const method=request.method.toUpperCase();
  if(method==="OPTIONS") return new Response(null,{status:204,headers:{allow:"GET, POST, PATCH, DELETE, HEAD, OPTIONS"}});
  if(path==="/api/health"&&(method==="GET"||method==="HEAD")) {
    try {
      const result=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('artists','artist_links','events','lyrics','event_creation_limits')").all();
      const found=new Set((result.results||[]).map(row=>row.name));
      const missing=["artists","artist_links","events","lyrics","event_creation_limits"].filter(name=>!found.has(name));
      const service = new URL(request.url).hostname === PRODUCTION_HOST ? "nexauren-artist" : "nexauren-artist-test";
      return missing.length?json({ok:false,database:"connected",schema:"pending_migrations",missing_tables:missing},503)
        :json({ok:true,service,database:"connected",schema:"ready",eventMode:"creator-share-only"});
    } catch(error) { console.error("D1 health check failed:",error); return json({ok:false,database:"unavailable"},503); }
  }
  if(path==="/api/events"||path.startsWith("/api/events/")) return eventApi(request,env,url);
  if(path.startsWith("/api/artists/")&&(method==="GET"||method==="HEAD")) {
    const slug=decodeURIComponent(path.slice("/api/artists/".length));
    if(!slug||slug.includes("/")) return json({error:"invalid_artist_slug"},400);
    try {
      const artist=await env.DB.prepare("SELECT id,slug,display_name,bio,avatar_url,cover_url,location,website_url FROM artists WHERE slug=? AND is_public=1 LIMIT 1").bind(slug).first();
      if(!artist) return json({error:"artist_not_found"},404);
      const links=await env.DB.prepare("SELECT label,url,sort_order FROM artist_links WHERE artist_id=? ORDER BY sort_order ASC").bind(artist.id).all();
      return json({artist:{...artist,links:links.results||[]}},200,{"cache-control":"public, max-age=60, s-maxage=300"});
    } catch(error) { console.error("Artist profile query failed:",error); return json({error:"artist_profile_unavailable"},503); }
  }
  return json({error:"not_found"},404);
}

export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    const isProduction = url.hostname === PRODUCTION_HOST;

    if (url.pathname === "/robots.txt" && (request.method === "GET" || request.method === "HEAD")) {
      return withSecurityHeaders(robotsResponse(isProduction));
    }
    if (url.pathname === "/sitemap.xml" && (request.method === "GET" || request.method === "HEAD")) {
      return withSecurityHeaders(sitemapResponse(isProduction));
    }

    if(url.pathname==="/api"||url.pathname.startsWith("/api/")) {
      return withSecurityHeaders(await handleApi(request,env));
    }

    const eventMatch=url.pathname.match(/^\/e\/([a-z0-9-]+)\/?$/i);
    if(eventMatch) {
      if(request.method!=="GET"&&request.method!=="HEAD") {
        return withSecurityHeaders(new Response("Method not allowed",{status:405,headers:{allow:"GET, HEAD"}}));
      }
      try {
        const event=await getPublicEvent(env,eventMatch[1]);
        const response = event
          ? renderEventPage(event,url.origin)
          : new Response("Event not found",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
        return withSecurityHeaders(response);
      } catch(error) {
        console.error("Shared event page failed:",error);
        return withSecurityHeaders(new Response("Event page temporarily unavailable",{status:503}));
      }
    }

    let response = await env.ASSETS.fetch(request);
    if (isProduction && response.headers.get("content-type")?.includes("text/html")) {
      response = prepareProductionHtml(response, url.pathname);
    }
    return withSecurityHeaders(response);
  }
};
