// Cloudflare Worker with two jobs. It saves "Report a problem" messages in a D1 database, as serve.ps1 does on your computer.
// And while PRIVATE is "yes" in wrangler.jsonc, it shows the site only to people whose link had the right key.
// Once public, the map's own files are served without running this.

const KINDS = ["map", "dates", "sightings", "idea", "other"];
const MAX_BODY = 12000, MAX_MESSAGE = 2000;
const DAILY_LIMIT = 100; // new reports a day, so nobody can flood the database

const reply = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const text = (value, most) => (typeof value === "string" ? value.trim().slice(0, most) : "");

const HIDDEN = { "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "same-origin" };
const COOKIE = "__Host-preview";
const refuse = (status, message) => new Response(message, { status, headers: { ...HIDDEN, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

// The private preview. A link ending in ?key=... is remembered in a cookie for 90 days, so the key is only needed once.
async function preview(request, env, url) {
  const key = env.PREVIEW_KEY?.trim();
  if (!key || key.length < 20) return refuse(503, "This preview is not set up yet. Add a PREVIEW_KEY secret of 20 or more letters and numbers.");
  if (url.searchParams.get("key") === key) {
    url.searchParams.delete("key");
    return new Response(null, { status: 302, headers: { ...HIDDEN, Location: url.pathname.replace(/^\/+/, "/") + url.search, "Cache-Control": "no-store",
      "Set-Cookie": `${COOKIE}=${encodeURIComponent(key)}; Path=/; Max-Age=7776000; Secure; HttpOnly; SameSite=Lax` } });
  }
  const shown = (request.headers.get("Cookie") ?? "").split(/;\s*/).includes(`${COOKIE}=${encodeURIComponent(key)}`);
  if (!shown) return refuse(403, "This is a private preview. Please use the full link you were sent.");
  const response = url.pathname === "/api/report" ? await report(request, env, url) : await env.ASSETS.fetch(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(HIDDEN)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    return env.PRIVATE === "no" ? report(request, env, url) : preview(request, env, url);
  },
};

async function report(request, env, url) {
  if (url.pathname !== "/api/report") return env.ASSETS.fetch(request); // nothing there: public/404.html
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  if (request.headers.get("Origin") !== url.origin) return reply(403, { error: "wrong_site" });
  const size = Number(request.headers.get("Content-Length"));
  if (!(size > 0 && size <= MAX_BODY)) return reply(413, { error: "too_long" });

  let sent;
  try { sent = JSON.parse(await request.text()); } catch { return reply(400, { error: "not_json" }); }
  if (sent?.website) return reply(200, { ok: true }); // a hidden box only bots fill in: say yes, save nothing
  const message = text(sent?.message, MAX_MESSAGE);
  if (!message) return reply(400, { error: "empty" });
  const about = KINDS.includes(sent.about) ? sent.about : "other";

  try {
    const now = new Date().toISOString();
    await env.REPORTS.prepare("CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, sent TEXT NOT NULL, about TEXT NOT NULL, message TEXT NOT NULL, view TEXT, browser TEXT)").run();
    const today = await env.REPORTS.prepare("SELECT count(*) AS n FROM reports WHERE sent >= ?").bind(now.slice(0, 10)).first();
    if (today.n >= DAILY_LIMIT) return reply(429, { error: "busy" });
    await env.REPORTS.prepare("INSERT INTO reports (sent, about, message, view, browser) VALUES (?, ?, ?, ?, ?)")
      .bind(now, about, message, text(sent.view, 300), text(sent.browser, 300)).run();
    return reply(200, { ok: true });
  } catch (error) {
    console.error("Report not saved:", error.message);
    return reply(503, { error: "not_saved" });
  }
}
