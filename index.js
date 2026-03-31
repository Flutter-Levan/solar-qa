const fs = require("fs");
const path = require("path");
const http = require("http");

const PORT = process.env.PORT || 10000;
const BASE_PATH = path.resolve(__dirname);
const TOKEN_FILE = path.join(__dirname, ".token.json");
const log = (msg) => console.log(`[${new Date().toISOString()}] ${msg}`);

// =============================================
// OAuth Token (Claude Max) — persists to file
// =============================================

const CLIENT_ID = "9d1c250a-e61b-44d9-88ed-5944d1962f5e";
const TOKEN_URL = "https://platform.claude.com/v1/oauth/token";
const API_URL = "https://api.anthropic.com/v1/messages";

let refreshToken = null;
let accessToken = null;
let tokenExpiry = 0;

function loadSavedToken() {
  try {
    const data = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
    if (data.refreshToken) {
      refreshToken = data.refreshToken;
      log("Loaded saved refresh token from file");
      return true;
    }
  } catch {}
  return false;
}

function saveToken() {
  try {
    fs.writeFileSync(TOKEN_FILE, JSON.stringify({ refreshToken, savedAt: new Date().toISOString() }));
    log("Refresh token saved to file");
  } catch (e) { log("Failed to save token: " + e.message); }
}

async function getAccessToken() {
  // Try saved token first, then env var
  if (!refreshToken && !accessToken) {
    if (!loadSavedToken()) {
      const envToken = process.env.ANTHROPIC_OAUTH_TOKEN;
      if (!envToken) throw new Error("No token available");
      if (envToken.includes("sk-ant-ort")) {
        refreshToken = envToken;
      } else if (envToken.includes("sk-ant-oat")) {
        accessToken = envToken;
        tokenExpiry = Date.now() + 50 * 60 * 1000;
        return accessToken;
      }
    }
  }

  if (accessToken && Date.now() < tokenExpiry) return accessToken;
  if (!refreshToken) throw new Error("No refresh token");

  log("Refreshing OAuth token...");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "refresh_token", client_id: CLIENT_ID, refresh_token: refreshToken }),
  });
  if (!res.ok) throw new Error(`Refresh failed: ${res.status} ${await res.text()}`);

  const data = await res.json();
  refreshToken = data.refresh_token;
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in * 1000) - 5 * 60 * 1000;
  log(`Token refreshed, expires in ${Math.round((tokenExpiry - Date.now()) / 60000)}min`);

  // Persist new refresh token to file (survives restart)
  saveToken();
  return accessToken;
}

// Auto-refresh every 7 hours
setInterval(async () => {
  try { await getAccessToken(); } catch (e) { log("Auto-refresh failed: " + e.message); }
}, 7 * 60 * 60 * 1000);

// =============================================
// Knowledge Base
// =============================================

function loadFile(p) { try { return fs.readFileSync(p, "utf8"); } catch { return null; } }
function loadDir(dir, ext, max = 20000) {
  const r = [];
  if (!fs.existsSync(dir)) return r;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name[0] === "." || e.name[0] === "_") continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(ext)) {
        let c = loadFile(f);
        if (!c) continue;
        if (c.length > max) c = c.slice(0, max) + "\n...(truncated)";
        r.push({ p: path.relative(BASE_PATH, f), c });
      }
    }
  })(dir);
  return r;
}

function loadKnowledge() {
  log("Loading knowledge...");
  const ug = loadFile(path.join(BASE_PATH, "data/product-features.md"));
  const mk = loadDir(path.join(BASE_PATH, "data/mockups"), ".jsx", 15000);
  const docs = loadDir(path.join(BASE_PATH, "data/docs"), ".md", 10000);
  const vis = loadFile(path.join(BASE_PATH, "data/vision.md"));

  let ctx = "";
  if (vis) ctx += `\n=== VISION ===\n${vis}`;
  if (ug) ctx += `\n=== USER GUIDE ===\n${ug}`;
  if (mk.length) { ctx += `\n=== MOCKUPS ===\n`; for (const m of mk) ctx += `\n--- ${m.p} ---\n${m.c}\n`; }
  if (docs.length) { ctx += `\n=== DOCS ===\n`; for (const d of docs) ctx += `\n--- ${d.p} ---\n${d.c}\n`; }

  if (ctx.length > 500000) {
    log("Trimming...");
    ctx = "";
    if (vis) ctx += `\n=== VISION ===\n${vis}`;
    if (ug) ctx += `\n=== USER GUIDE ===\n${ug}`;
    if (mk.length) { ctx += `\n=== MOCKUPS ===\n`; for (const m of mk) { if (ctx.length > 500000) break; ctx += `\n--- ${m.p} ---\n${m.c}\n`; } }
    if (docs.length) { ctx += `\n=== DOCS (names) ===\n`; ctx += docs.map(d => d.p).join("\n"); }
  }
  log(`Knowledge: ${(ctx.length/1024).toFixed(0)}KB | Guide:${ug?"OK":"X"} | Mockups:${mk.length} | Docs:${docs.length}`);
  return ctx;
}

// =============================================
// Claude API
// =============================================

const SYS = `Ban la Solar — product expert cua Joy Subscriptions (Shopify subscription app, Avada, 4.9/5, 379+ reviews).
- Tra loi dua tren knowledge base. Viet → Viet, Eng → Eng.
- Ngan gon, chinh xac. Khong biet thi noi khong biet.
- Format: dung **bold**, *italic*, bullets. Docs: https://docs.avada.io/joy-subscriptions`;

async function ask(question, knowledge, history = []) {
  const token = await getAccessToken();
  const msgs = [];
  for (const m of history) msgs.push({ role: m.role, content: m.content });
  msgs.push({ role: "user", content: `=== KNOWLEDGE ===\n${knowledge}\n\n=== QUESTION ===\n${question}` });

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": token, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: "claude-sonnet-4-6-20250514", max_tokens: 2048, system: SYS, messages: msgs }),
  });
  if (!res.ok) throw new Error(`Claude ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).content[0].text;
}

// =============================================
// Web Server
// =============================================

const HTML = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Solar Q&A</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0f0f1a;color:#e0e0e0;height:100vh;display:flex;flex-direction:column}.header{background:linear-gradient(135deg,#06038D,#00BCE1);padding:16px 24px;display:flex;align-items:center;gap:12px}.header h1{font-size:20px;color:#fff}.header span{font-size:13px;color:rgba(255,255,255,.7)}.chat{flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:16px}.msg{max-width:720px;padding:14px 18px;border-radius:12px;line-height:1.6;font-size:15px;white-space:pre-wrap;word-wrap:break-word}.msg.user{background:#1a1a2e;align-self:flex-end;border:1px solid #2a2a4a}.msg.bot{background:#16213e;align-self:flex-start;border:1px solid #1a3a5c}.msg.bot strong{color:#00BCE1}.typing{color:#00BCE1;font-style:italic;padding:14px 18px}.input-area{padding:16px 24px;background:#1a1a2e;border-top:1px solid #2a2a4a;display:flex;gap:12px}.input-area textarea{flex:1;background:#0f0f1a;border:1px solid #2a2a4a;border-radius:8px;padding:12px 16px;color:#e0e0e0;font-size:15px;font-family:inherit;resize:none;outline:none;min-height:48px;max-height:120px}.input-area textarea:focus{border-color:#00BCE1}.input-area button{background:linear-gradient(135deg,#06038D,#00BCE1);border:none;border-radius:8px;padding:0 24px;color:#fff;font-size:15px;font-weight:600;cursor:pointer}.input-area button:disabled{opacity:.5;cursor:not-allowed}.welcome{text-align:center;padding:60px 24px;color:#888}.welcome h2{font-size:24px;color:#00BCE1;margin-bottom:8px}</style></head>
<body><div class="header"><h1>Solar</h1><span>Joy Subscriptions — Product Q&A (Claude Sonnet)</span></div>
<div class="chat" id="chat"><div class="welcome"><h2>Solar Q&A</h2><p>Hoi bat cu dieu gi ve Joy Subscriptions</p></div></div>
<div class="input-area"><textarea id="input" placeholder="Nhap cau hoi..." rows="1"></textarea><button id="send" onclick="go()">Gui</button></div>
<script>const c=document.getElementById('chat'),i=document.getElementById('input'),b=document.getElementById('send'),h=[];
i.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();go()}};
function msg(t,r){const w=c.querySelector('.welcome');if(w)w.remove();const d=document.createElement('div');d.className='msg '+r;d.textContent=t;c.appendChild(d);c.scrollTop=c.scrollHeight}
async function go(){const t=i.value.trim();if(!t)return;i.value='';b.disabled=true;msg(t,'user');const typ=document.createElement('div');typ.className='typing';typ.textContent='Solar dang suy nghi...';c.appendChild(typ);c.scrollTop=c.scrollHeight;try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:t,history:h})});const d=await r.json();typ.remove();if(d.error){msg('Loi: '+d.error,'bot')}else{msg(d.answer,'bot');h.push({role:'user',content:t},{role:'assistant',content:d.answer})}}catch(e){typ.remove();msg('Loi ket noi.','bot')}b.disabled=false;i.focus()}</script></body></html>`;

function body(req) { return new Promise((ok, no) => { let b = ""; req.on("data", c => b += c); req.on("end", () => { try { ok(JSON.parse(b)) } catch { no(new Error("Bad JSON")) } }); }); }

async function main() {
  const kb = loadKnowledge();

  try { await getAccessToken(); log("Token ready"); }
  catch (e) { log("Token warning: " + e.message); }

  http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) { res.writeHead(200, {"Content-Type":"text/html;charset=utf-8"}); return res.end(HTML); }
    if (req.method === "GET" && req.url === "/health") { res.writeHead(200); return res.end('{"status":"ok"}'); }
    if (req.method === "POST" && req.url === "/api/chat") {
      try {
        const { question, history } = await body(req);
        if (!question) { res.writeHead(400); return res.end('{"error":"No question"}'); }
        log("Q: " + question.slice(0, 80));
        const a = await ask(question, kb, history || []);
        log("A: " + a.length + " chars");
        res.writeHead(200, {"Content-Type":"application/json"});
        return res.end(JSON.stringify({ answer: a }));
      } catch (e) {
        log("ERR: " + e.message);
        res.writeHead(500, {"Content-Type":"application/json"});
        return res.end(JSON.stringify({ error: e.message }));
      }
    }
    res.writeHead(404); res.end("Not found");
  }).listen(PORT, () => log(`Solar QA running on :${PORT}`));
}

main().catch(e => { console.error("Fatal:", e); process.exit(1); });
