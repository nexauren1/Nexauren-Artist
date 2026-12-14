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
  const trimmedPath = pathname.replace(/\/+$/, "") || "/";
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
async function authenticateFirebaseUser(request,env) {
  const authorization=request.headers.get("Authorization")||"";
  const token=authorization.replace(/^Bearer\s+/i,"").trim();
  if(!token||token.length<100||token.length>8192) return {user:null,status:401,error:"sign_in_required"};
  if(!env.FIREBASE_WEB_API_KEY) return {user:null,status:503,error:"firebase_not_configured"};
  try {
    const response=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+encodeURIComponent(env.FIREBASE_WEB_API_KEY),{
      method:"POST",
      headers:{"content-type":"application/json",accept:"application/json"},
      body:JSON.stringify({idToken:token})
    });
    const data=await response.json();
    const user=Array.isArray(data.users)?data.users[0]:null;
    if(!response.ok||!user?.localId) return {user:null,status:401,error:"invalid_or_expired_session"};
    return {user:{
      uid:String(user.localId),
      email:String(user.email||""),
      displayName:String(user.displayName||""),
      photoUrl:String(user.photoUrl||"")
    }};
  } catch(error) {
    console.error("Firebase session verification failed:",error);
    return {user:null,status:503,error:"authentication_service_unavailable"};
  }
}

async function ensureArtistAccount(env,user) {
  const existing=await env.DB.prepare(
    "SELECT id,slug,display_name FROM artists WHERE firebase_uid=? LIMIT 1"
  ).bind(user.uid).first();
  if(existing) return existing;

  const name=(user.displayName||user.email.split("@")[0]||"Independent artist").trim().slice(0,80);
  const id="artist-"+crypto.randomUUID();
  const slug="artist-"+randomHex(6);
  await env.DB.prepare(
    "INSERT INTO artists (id,firebase_uid,slug,display_name,is_public) VALUES (?,?,?,?,1) ON CONFLICT(firebase_uid) DO NOTHING"
  ).bind(id,user.uid,slug,name).run();
  const created=await env.DB.prepare(
    "SELECT id,slug,display_name FROM artists WHERE firebase_uid=? LIMIT 1"
  ).bind(user.uid).first();
  if(!created) throw new Error("artist_account_unavailable");
  return created;
}

async function authenticatedArtist(request,env) {
  const result=await authenticateFirebaseUser(request,env);
  if(!result.user) return {response:json({error:result.error},result.status)};
  try {
    const artist=await ensureArtistAccount(env,result.user);
    return {user:result.user,artist};
  } catch(error) {
    console.error("Artist account initialization failed:",error);
    return {response:json({error:"artist_account_unavailable"},503)};
  }
}

function validateLyrics(body) {
  const title=String(body.title??"").trim().slice(0,100)||"Untitled draft";
  const content=String(body.content??"");
  const language=String(body.language||"en").toLowerCase();
  const allowedLanguages=new Set(["en","pt","es","zh","hi","ar","fr","bn","id","ur"]);
  if(content.length>50000) throw new Error("lyrics_too_long");
  if(!allowedLanguages.has(language)) throw new Error("invalid_lyrics_language");
  return {title,content,language};
}

function validateSetlist(body) {
  const title=String(body.title??"").trim().slice(0,100);
  if(!Array.isArray(body.songs)||body.songs.length>60) throw new Error("invalid_setlist");
  const songs=body.songs.map((song)=>{
    const name=String(song?.title??"").trim().slice(0,100);
    const duration=String(song?.duration??"0:00").trim();
    if(!/^\d{1,3}:[0-5]\d$/.test(duration)) throw new Error("invalid_setlist_duration");
    return {title:name,duration};
  });
  return {title,songs};
}

function validateEvent(body,env) {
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
  const coverValue=text(body.coverUrl,800);
  const coverUrl=coverValue?safeHttpsUrl(coverValue,"cover_url"):"";
  if(coverUrl) {
    const host=new URL(coverUrl).hostname.toLowerCase();
    const cdnHost=String(env.IMAGEKIT_CDN_HOST||"").toLowerCase();
    if(host!=="imagekit.io"&&!host.endsWith(".imagekit.io")&&(!cdnHost||host!==cdnHost))
      throw new Error("cover_url_must_use_imagekit");
  }
  return {
    title,creatorName,description,venue,city,country,
    startsAt:starts.toISOString(),endsAt:ends?ends.toISOString():null,
    ticketUrl:safeHttpsUrl(text(body.ticketUrl,500),"ticket_url"),
    coverUrl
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
    ? '<div class="event-cover"><img class="event-cover-image" src="' + escapeHtml(event.cover_url) + '" alt="Event cover" loading="eager"></div>'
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

  if(path==="/api/events/claim"&&method==="POST") {
    const account=await authenticatedArtist(request,env);
    if(account.response) return account.response;
    try {
      const body=await request.json();
      const slug=String(body.slug||"").trim();
      const ownerToken=String(body.ownerToken||"").trim();
      if(!/^[a-z0-9-]{3,100}$/i.test(slug)||ownerToken.length<40||ownerToken.length>256)
        return json({error:"invalid_legacy_event_claim"},400);
      const ownerHash=await sha256(ownerToken);
      const legacy=await env.DB.prepare(
        "SELECT id FROM events WHERE slug=? AND owner_token_hash=? LIMIT 1"
      ).bind(slug,ownerHash).first();
      if(!legacy) return json({error:"legacy_event_claim_not_found"},404);
      await env.DB.prepare(
        "UPDATE events SET artist_id=?,owner_token_hash=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND owner_token_hash=?"
      ).bind(account.artist.id,legacy.id,ownerHash).run();
      return json({ok:true,claimed:true});
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      console.error("Legacy event claim failed:",error);
      return json({error:"legacy_event_claim_failed"},503);
    }
  }

  if(path==="/api/events"&&method==="GET") {
    const account=await authenticatedArtist(request,env);
    if(account.response) return account.response;
    try {
      const result=await env.DB.prepare(
        "SELECT e.id,e.slug,e.title,e.description,e.cover_url,e.venue,e.city,e.country,e.starts_at,e.ends_at,e.ticket_url,e.status,e.created_at,e.updated_at,a.display_name AS creator_name "+
        "FROM events e JOIN artists a ON a.id=e.artist_id WHERE a.firebase_uid=? AND e.status!='cancelled' ORDER BY e.starts_at DESC LIMIT 100"
      ).bind(account.user.uid).all();
      const events=(result.results||[]).map((item)=>({...item,creatorName:item.creator_name,startsAt:item.starts_at,endsAt:item.ends_at,coverUrl:item.cover_url,ticketUrl:item.ticket_url}));
      return json({events});
    } catch(error) {
      console.error("Owned event list failed:",error);
      return json({error:"event_list_unavailable"},503);
    }
  }

  if(path==="/api/events"&&method==="POST") {
    const account=await authenticatedArtist(request,env);
    if(account.response) return account.response;
    try {
      const event=validateEvent(await request.json(),env);
      if(!(await checkEventCreateLimit(request,env)))
        return json({error:"rate_limit",message:"You can create up to 3 events per hour from this connection."},429);
      const id=crypto.randomUUID();
      const suffix=randomHex(5);
      const slug=slugify(event.title)+"-"+suffix;
      await env.DB.batch([
        env.DB.prepare("UPDATE artists SET display_name=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?")
          .bind(event.creatorName,account.artist.id),
        env.DB.prepare("INSERT INTO events (id,artist_id,title,slug,description,cover_url,venue,city,country,starts_at,ends_at,ticket_url,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'published')")
          .bind(id,account.artist.id,event.title,slug,event.description,event.coverUrl,event.venue,event.city,event.country,event.startsAt,event.endsAt,event.ticketUrl)
      ]);
      return json({ok:true,event:{id,slug,title:event.title,artistName:event.creatorName,startsAt:event.startsAt},shareUrl:url.origin+"/e/"+slug},201);
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/_invalid|_must_use_https|required_field|field_too_long|date|imagekit/.test(error.message)) return json({error:error.message},400);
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
    const account=await authenticatedArtist(request,env);
    if(account.response) return account.response;
    try {
      const owned=await env.DB.prepare(
        "SELECT e.id,e.artist_id FROM events e JOIN artists a ON a.id=e.artist_id WHERE e.slug=? AND a.firebase_uid=? LIMIT 1"
      ).bind(slug,account.user.uid).first();
      if(!owned) return json({error:"event_not_owned"},403);
      if(method==="DELETE") {
        await env.DB.prepare("UPDATE events SET status='cancelled',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(owned.id).run();
        return json({ok:true,deleted:true});
      }
      const event=validateEvent(await request.json(),env);
      await env.DB.batch([
        env.DB.prepare("UPDATE artists SET display_name=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(event.creatorName,owned.artist_id),
        env.DB.prepare("UPDATE events SET title=?,description=?,cover_url=?,venue=?,city=?,country=?,starts_at=?,ends_at=?,ticket_url=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?")
          .bind(event.title,event.description,event.coverUrl,event.venue,event.city,event.country,event.startsAt,event.endsAt,event.ticketUrl,owned.id)
      ]);
      return json({ok:true,updated:true,shareUrl:url.origin+"/e/"+slug});
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/_invalid|_must_use_https|required_field|field_too_long|date|imagekit/.test(error.message)) return json({error:error.message},400);
      console.error("Event update failed:",error);
      return json({error:"event_update_failed"},503);
    }
  }
  return json({error:"method_not_allowed"},405,{allow:"GET, POST, PATCH, DELETE"});
}

async function lyricsApi(request,env,url) {
  const method=request.method.toUpperCase();
  const account=await authenticatedArtist(request,env);
  if(account.response) return account.response;
  const path=url.pathname.replace(/\/+$/,"");
  if(path==="/api/lyrics"&&method==="GET") {
    try {
      const result=await env.DB.prepare(
        "SELECT id,title,content,language,is_favorite,created_at,updated_at FROM lyrics WHERE artist_id=? ORDER BY updated_at DESC LIMIT 100"
      ).bind(account.artist.id).all();
      return json({lyrics:result.results||[]});
    } catch(error) {
      console.error("Lyrics list failed:",error);
      return json({error:"lyrics_unavailable"},503);
    }
  }
  if(path==="/api/lyrics"&&method==="POST") {
    try {
      const data=validateLyrics(await request.json());
      const id=crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO lyrics (id,artist_id,title,content,language) VALUES (?,?,?,?,?)"
      ).bind(id,account.artist.id,data.title,data.content,data.language).run();
      const lyric=await env.DB.prepare(
        "SELECT id,title,content,language,is_favorite,created_at,updated_at FROM lyrics WHERE id=? AND artist_id=?"
      ).bind(id,account.artist.id).first();
      return json({ok:true,lyric},201);
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/lyrics_too_long|invalid_lyrics_language/.test(error.message)) return json({error:error.message},400);
      console.error("Lyrics create failed:",error);
      return json({error:"lyrics_save_failed"},503);
    }
  }
  const match=path.match(/^\/api\/lyrics\/([a-f0-9-]{36})$/i);
  if(!match) return json({error:"not_found"},404);
  const id=match[1];
  if(method==="PUT") {
    try {
      const data=validateLyrics(await request.json());
      const result=await env.DB.prepare(
        "UPDATE lyrics SET title=?,content=?,language=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND artist_id=?"
      ).bind(data.title,data.content,data.language,id,account.artist.id).run();
      if(!result.meta?.changes) return json({error:"lyric_not_found"},404);
      const lyric=await env.DB.prepare(
        "SELECT id,title,content,language,is_favorite,created_at,updated_at FROM lyrics WHERE id=? AND artist_id=?"
      ).bind(id,account.artist.id).first();
      return json({ok:true,lyric});
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/lyrics_too_long|invalid_lyrics_language/.test(error.message)) return json({error:error.message},400);
      console.error("Lyrics update failed:",error);
      return json({error:"lyrics_save_failed"},503);
    }
  }
  if(method==="DELETE") {
    try {
      const result=await env.DB.prepare("DELETE FROM lyrics WHERE id=? AND artist_id=?").bind(id,account.artist.id).run();
      if(!result.meta?.changes) return json({error:"lyric_not_found"},404);
      return json({ok:true,deleted:true});
    } catch(error) {
      console.error("Lyrics delete failed:",error);
      return json({error:"lyrics_delete_failed"},503);
    }
  }
  return json({error:"method_not_allowed"},405,{allow:"GET, POST, PUT, DELETE"});
}

async function setlistApi(request,env) {
  const method=request.method.toUpperCase();
  const account=await authenticatedArtist(request,env);
  if(account.response) return account.response;
  if(method==="GET") {
    try {
      const setlist=await env.DB.prepare(
        "SELECT title,songs_json,created_at,updated_at FROM setlists WHERE artist_id=? LIMIT 1"
      ).bind(account.artist.id).first();
      let songs=[];
      try { songs=setlist?JSON.parse(setlist.songs_json||"[]"):[]; } catch {}
      return json({setlist:setlist?{title:setlist.title,songs,createdAt:setlist.created_at,updatedAt:setlist.updated_at}:null});
    } catch(error) {
      console.error("Setlist load failed:",error);
      return json({error:"setlist_unavailable"},503);
    }
  }
  if(method==="PUT") {
    try {
      const data=validateSetlist(await request.json());
      const id=crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO setlists (id,artist_id,title,songs_json) VALUES (?,?,?,?) "+
        "ON CONFLICT(artist_id) DO UPDATE SET title=excluded.title,songs_json=excluded.songs_json,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')"
      ).bind(id,account.artist.id,data.title,JSON.stringify(data.songs)).run();
      return json({ok:true,setlist:data});
    } catch(error) {
      if(error instanceof SyntaxError) return json({error:"invalid_json"},400);
      if(error instanceof Error&&/invalid_setlist/.test(error.message)) return json({error:error.message},400);
      console.error("Setlist save failed:",error);
      return json({error:"setlist_save_failed"},503);
    }
  }
  return json({error:"method_not_allowed"},405,{allow:"GET, PUT"});
}

async function imageUploadApi(request,env) {
  if(request.method!=="POST") return json({error:"method_not_allowed"},405,{allow:"POST"});
  const account=await authenticatedArtist(request,env);
  if(account.response) return account.response;
  if(!env.IMAGEKIT_PRIVATE_KEY) return json({error:"imagekit_not_configured"},503);
  try {
    const form=await request.formData();
    const file=form.get("file");
    const purpose=String(form.get("purpose")||"");
    const allowedPurposes=new Set(["event-cover","release-cover","artist-avatar","artist-cover"]);
    if(!allowedPurposes.has(purpose)) return json({error:"invalid_image_purpose"},400);
    if(!file||typeof file.arrayBuffer!=="function"||!Number.isFinite(file.size)) return json({error:"image_required"},400);
    if(file.size<1||file.size>10*1024*1024) return json({error:"image_size_limit"},413);
    const mime=String(file.type||"").toLowerCase();
    const extensionByMime={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
    if(!extensionByMime[mime]) return json({error:"unsupported_image_type"},415);
    const header=new Uint8Array(await file.slice(0,12).arrayBuffer());
    const isJpeg=mime==="image/jpeg"&&header[0]===0xff&&header[1]===0xd8&&header[2]===0xff;
    const isPng=mime==="image/png"&&header[0]===0x89&&header[1]===0x50&&header[2]===0x4e&&header[3]===0x47&&header[4]===0x0d&&header[5]===0x0a&&header[6]===0x1a&&header[7]===0x0a;
    const isWebp=mime==="image/webp"&&String.fromCharCode(...header.slice(0,4))==="RIFF"&&String.fromCharCode(...header.slice(8,12))==="WEBP";
    if(!isJpeg&&!isPng&&!isWebp) return json({error:"image_content_type_mismatch"},415);

    const rawName=String(form.get("fileName")||file.name||"image").replace(/\.[^.]+$/,"");
    const baseName=rawName.normalize("NFKD").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"image";
    const fileName=baseName+"-"+randomHex(5)+"."+extensionByMime[mime];
    const imageForm=new FormData();
    imageForm.set("file",file,fileName);
    imageForm.set("fileName",fileName);
    imageForm.set("folder","/nexauren-artist/"+account.user.uid+"/"+purpose);
    imageForm.set("useUniqueFileName","true");
    imageForm.set("overwriteFile","false");

    const upload=await fetch("https://upload.imagekit.io/api/v1/files/upload",{
      method:"POST",
      headers:{Authorization:"Basic "+btoa(env.IMAGEKIT_PRIVATE_KEY+":")},
      body:imageForm
    });
    const uploaded=await upload.json();
    if(!upload.ok||!uploaded.fileId||!uploaded.url) {
      console.error("ImageKit upload failed:",uploaded.message||upload.status);
      return json({error:"imagekit_upload_failed"},502);
    }
    const assetId=crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO media_assets (id,artist_id,imagekit_file_id,file_name,file_path,url,mime_type,size_bytes,width,height,purpose) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(assetId,account.artist.id,uploaded.fileId,uploaded.name||fileName,uploaded.filePath||"",uploaded.url,mime,file.size,Number(uploaded.width)||null,Number(uploaded.height)||null,purpose).run();
    return json({ok:true,asset:{id:assetId,fileId:uploaded.fileId,name:uploaded.name||fileName,url:uploaded.url,width:uploaded.width||null,height:uploaded.height||null,size:file.size,mimeType:mime}});
  } catch(error) {
    console.error("Image upload failed:",error);
    return json({error:"image_upload_failed"},503);
  }
}

async function mediaListApi(request,env,url) {
  if(request.method!=="GET") return json({error:"method_not_allowed"},405,{allow:"GET"});
  const account=await authenticatedArtist(request,env);
  if(account.response) return account.response;
  const requested=String(url.searchParams.get("purpose")||"").trim();
  const allowed=new Set(["event-cover","release-cover","artist-avatar","artist-cover"]);
  if(requested&&!allowed.has(requested)) return json({error:"invalid_image_purpose"},400);
  try {
    const result=requested
      ? await env.DB.prepare(
          "SELECT id,file_name,file_path,url,mime_type,size_bytes,width,height,purpose,created_at FROM media_assets WHERE artist_id=? AND purpose=? ORDER BY created_at DESC LIMIT 100"
        ).bind(account.artist.id,requested).all()
      : await env.DB.prepare(
          "SELECT id,file_name,file_path,url,mime_type,size_bytes,width,height,purpose,created_at FROM media_assets WHERE artist_id=? ORDER BY created_at DESC LIMIT 100"
        ).bind(account.artist.id).all();
    return json({assets:result.results||[]});
  } catch(error) {
    console.error("Media asset list failed:",error);
    return json({error:"media_list_unavailable"},503);
  }
}

async function handleApi(request,env) {
  const url=new URL(request.url);
  const path=url.pathname.replace(/\/+$/,"")||"/";
  const method=request.method.toUpperCase();
  if(method==="OPTIONS") return new Response(null,{status:204,headers:{allow:"GET, POST, PATCH, DELETE, HEAD, OPTIONS"}});
  if(path==="/api/health"&&(method==="GET"||method==="HEAD")) {
    try {
      const result=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('artists','artist_links','events','lyrics','event_creation_limits','setlists','media_assets')").all();
      const found=new Set((result.results||[]).map(row=>row.name));
      const missing=["artists","artist_links","events","lyrics","event_creation_limits","setlists","media_assets"].filter(name=>!found.has(name));
      const service = new URL(request.url).hostname === PRODUCTION_HOST ? "nexauren-artist" : "nexauren-artist-test";
      return missing.length?json({ok:false,database:"connected",schema:"pending_migrations",missing_tables:missing},503)
        :json({ok:true,service,database:"connected",schema:"ready",eventMode:"creator-share-only"});
    } catch(error) { console.error("D1 health check failed:",error); return json({ok:false,database:"unavailable"},503); }
  }
  if(path==="/api/events"||path.startsWith("/api/events/")) return eventApi(request,env,url);
  if(path==="/api/lyrics"||path.startsWith("/api/lyrics/")) return lyricsApi(request,env,url);
  if(path==="/api/setlist") return setlistApi(request,env);
  if(path==="/api/media/upload") return imageUploadApi(request,env);
  if(path==="/api/media") return mediaListApi(request,env,url);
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
