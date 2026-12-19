// =====================================================================
//  Union Member App — all screens
// =====================================================================
const C = window.APP_CONFIG;
const DEMO = !C.supabaseUrl || !C.supabaseAnonKey;
const { api } = await import(DEMO ? "./api-demo.js" : "./api-supabase.js");

// ---------- tiny safe-HTML templating ----------
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rend = v => v == null || v === false ? "" : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(rend).join("") : esc(v);
function html(strings, ...vals) { let o = ""; strings.forEach((s, i) => { o += s; if (i < vals.length) o += rend(vals[i]); }); return raw(o); }
// user text with line breaks only (safe inside a clickable card)
const plain = s => raw(esc(s || "").replace(/\n/g, "<br>"));
// user text → escaped, with line breaks and clickable links
const text = s => raw(esc(s || "").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\n/g, "<br>"));

// ---------- icons ----------
const I = {
  survey: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3M9 10h6M9 14h6M9 18h3"/></svg>`),
  logo: raw(`<img class="logo" src="icons/logo.png" alt="" width="64" height="64">`),
  home: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`),
  vote: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 12 2 2 4-4"/><path d="M5 7V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><rect x="3" y="7" width="18" height="14" rx="2"/></svg>`),
  board: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>`),
  community: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.6-.3 4.8 1.4 5.5 4.4"/></svg>`),
  more: raw(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`),
  lock: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`),
  shield: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/></svg>`),
  check: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`),
  back: raw(`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`),
  chev: raw(`<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>`),
  card: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M13 10h6M13 14h4"/></svg>`),
  doc: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>`),
  people: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>`),
  bell: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`),
  info: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`),
  gear: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`),
  user: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`),
  key: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2"/></svg>`),
  cal: raw(`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m9 15 2 2 4-4"/></svg>`),
  life: raw(`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="4"/><path d="m5.3 5.3 3.9 3.9M14.8 14.8l3.9 3.9M14.8 9.2l3.9-3.9M5.3 18.7l3.9-3.9"/></svg>`),
  reps: raw(`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7.5" r="3"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M2.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14 14.3c.8-.3 1.6-.4 2.5-.4 2.3 0 4.2 1.5 4.8 4.1"/></svg>`),
  phone: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>`),
  out: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>`),
  phone: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>`),
  chat: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>`),
  mail: raw(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`),
  qr: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/></svg>`),
  download: raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>`)
};

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmtDate = d => new Date(d).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const fmtDay = d => new Date(d).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
const fmtDate0 = d => { if (!d) return ""; const [y, m, day] = String(d).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }); };
const SEN_HINT = "Your union date from the seniority list (deputies and sergeants), or your hire date (dispatch).";
async function confirmSeniority(status) {
  if (status !== "differs") return true;
  return confirmBox("Please double-check your seniority date",
    "The date you entered doesn't match the union's seniority list. Check it, then tap Change it to fix it. If you're sure your date is right, tap Yes, it's correct. The board will be able to see that it differs from the list.",
    "Yes, it's correct", false, "Change it");
}
function ago(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + "m ago"; if (s < 86400) return Math.floor(s / 3600) + "h ago";
  if (s < 86400 * 7) return Math.floor(s / 86400) + "d ago"; return new Date(d).toLocaleDateString();
}
function until(d) {
  const s = (new Date(d) - Date.now()) / 1000; if (s <= 0) return "now";
  if (s < 3600) return Math.ceil(s / 60) + " min"; if (s < 86400) return Math.round(s / 3600) + " hours"; return Math.round(s / 86400) + " days";
}
function toast(msg, ms = 2800) { $$(".toast").forEach(x => x.remove()); const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function modal(content, mount) {
  const w = document.createElement("div"); w.className = "modal-wrap";
  w.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${rend(content)}</div>`;
  const close = () => w.remove();
  w.addEventListener("click", e => { if (e.target === w || e.target.closest("[data-close]")) close(); });
  document.body.appendChild(w); mount && mount(w.firstElementChild, close);
  const f = w.querySelector("input,textarea,select"); f && setTimeout(() => f.focus(), 50);
  return close;
}
function confirmBox(title, msg, ok = "Confirm", danger = false, cancel = "Cancel") {
  return new Promise(res => {
    modal(html`<h2>${title}</h2><p class="muted">${msg}</p><div class="btn-row" style="margin-top:16px"><button class="btn btn-ghost" data-close>${cancel}</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" id="ok">${ok}</button></div>`,
      (m, close) => { $("#ok", m).onclick = () => { close(); res(true); }; m.parentElement.addEventListener("click", e => { if (e.target === m.parentElement || e.target.closest("[data-close]")) res(false); }); });
  });
}
async function busy(btn, fn) {
  const label = btn.innerHTML; btn.disabled = true; btn.innerHTML = "Please wait…";
  try { return await fn(); } catch (e) { toast(e.message || "Something went wrong"); throw e; } finally { btn.disabled = false; btn.innerHTML = label; }
}
const roleLabel = r => ({ member: "Member", board: "Board", admin: "Admin" }[r] || r);
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const appUrl = () => location.origin + location.pathname;

// ---------- state ----------
const S = { session: null, me: null, names: new Map(), recovery: false, counts: { votes: 0, board: 0, mod: 0 } };
// An administrator can preview the app as a member or board member ("View app as").
// This only changes what the screens show; the server still enforces the real role.
const realAdmin = () => S.me?.role === "admin";
const viewAsKey = () => "viewAs:" + (S.me?.id || "");
// In preview, hide executive-board-only IA cases the way a trustee would see them
// (they still see a case they're the rep for or were asked to cover).
const previewHidesCase = (c, reqs = []) => !!(viewAs() && c?.exec_only && c.rep_id !== S.me?.id && !reqs.some(r => r.user_id === S.me?.id));
const viewAs = () => { const v = realAdmin() && !DEMO ? localStorage.getItem(viewAsKey()) : null; return v === "member" || v === "board" ? v : null; };
const effRole = () => viewAs() || S.me?.role;
const isBoard = () => ["board", "admin"].includes(effRole());
const isAdmin = () => effRole() === "admin";
// Executive board = President, Vice President, Secretary, Treasurer (by title). Hidden while previewing another role.
const EXEC_TITLES = ["president", "vice president", "secretary", "treasurer", "secretary treasurer"];
// Board titles, chosen by an administrator. The first four are the executive board; trustees are the other board members.
const BOARD_TITLES = ["President", "Vice President", "Secretary", "Treasurer", "Road Patrol Trustee", "Dispatch Trustee"];
const titleSelect = (id, cur, none = "No title") => html`<select id="${id}"><option value="">${none}</option>${BOARD_TITLES.map(t => html`<option ${t === cur ? "selected" : ""}>${t}</option>`)}${cur && !BOARD_TITLES.includes(cur) ? html`<option selected value="${cur}">${cur} (old title, pick a new one)</option>` : ""}</select>`;
const execTitle = t => EXEC_TITLES.includes(String(t || "").replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
// Account types an administrator picks: Member, Board, Executive board, Admin.
// Executive board = a board member holding President, Vice President, Secretary or Treasurer.
const EXEC_LIST = BOARD_TITLES.slice(0, 4), TRUSTEE_LIST = BOARD_TITLES.slice(4);
const TYPE_LABEL = { member: "Member", board: "Board", exec: "Executive board", admin: "Admin" };
const typeOf = m => m.role === "admin" ? "admin" : m.role === "board" ? (execTitle(m.title) ? "exec" : "board") : "member";
const typeLabel = m => TYPE_LABEL[typeOf(m)] + (m.role === "admin" && m.title ? " · " + m.title : "");
const typeTitles = t => t === "exec" ? EXEC_LIST : t === "board" ? TRUSTEE_LIST : t === "admin" ? BOARD_TITLES : [];
const isExec = () => isBoard() && !viewAs() && execTitle(S.me?.title);
// "Bob Smith" when Robert Smith prefers Bob. Same rule as public.display_name() in the database.
function dispName(p) {
  if (!p) return "";
  const full = (p.full_name || "").trim(), pref = (p.preferred_name || "").trim();
  if (!pref) return full;
  if (pref.includes(" ")) return pref;
  const i = full.indexOf(" ");
  return i > 0 ? pref + full.slice(i) : pref;
}
const firstName = p => ((p?.preferred_name || "").trim() || (p?.full_name || "").trim()).split(" ")[0];
// Profile photos: signed links are fetched once and kept in S.photos (path -> link).
const photoOf = (path, name, size = 52, cls = "") => path && S.photos?.[path]
  ? html`<img class="avatar ${cls}" src="${S.photos[path]}" alt="" style="width:${size}px;height:${size}px" loading="lazy">`
  : html`<div class="avatar avatar-i ${cls}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${(name || "?").split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase()}</div>`;
async function loadPhotos() {
  const paths = [S.me?.avatar_path, ...[...S.names.values()].map(n => n.avatar_path)].filter(p => p && !S.photos?.[p]);
  if (!paths.length) return;
  try { S.photos = { ...(S.photos || {}), ...(await api.avatar.urls(paths)) }; } catch {}
}
const nameOf = id => { const n = S.names.get(id); return n ? (n.display_name || dispName(n)) : (id === S.me?.id ? dispName(S.me) : "Former member"); };
let deferredInstall = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; });

// =====================================================================
//  SHELL
// =====================================================================
const app = document.getElementById("app");
document.title = C.appName;

async function boot() {
  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(reg => {
      // Look for a new release whenever the app is brought back to the screen.
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
    // A new release took over: reload, unless the person is in the middle of typing.
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return;
      const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.value;
      if (typing || $(".modal")) { toast("The app was updated. It will refresh the next time you open it."); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") location.reload(); }, { once: true }); }
      else location.reload();
    });
  }
  const linkErr = /error_code=otp_expired|error=access_denied/.test(location.hash);
  const voteId = new URLSearchParams(location.search).get("vote");
  const joinCode = (new URLSearchParams(location.search).get("join") || "").trim().toUpperCase();
  if (/^[A-Z0-9-]{6,20}$/.test(joinCode)) S.joinCode = joinCode;
  S.session = await api.init(async (event, session) => {
    if (event === "PASSWORD_RECOVERY") { S.recovery = true; }
    const was = !!S.session; S.session = session;
    if (!session) { S.me = null; localStorage.removeItem(HOME_CACHE); render(); return; }
    if (!was || event === "SIGNED_IN" || event === "USER_UPDATED") { await loadMe(); render(); }
  });
  // Show the last Home screen right away while fresh data loads.
  if (S.session && !DEMO && /^(#?\/?|#\/home)$/.test(location.hash) && !voteId) {
    try { const c = JSON.parse(localStorage.getItem(HOME_CACHE) || "null"); if (c && c.uid === S.session.user?.id && Date.now() - c.at < 30 * 864e5) app.innerHTML = c.html; } catch {}
  }
  if (S.session) await loadMe();
  if (S.joinCode && S.session) { S.joinCode = null; history.replaceState(null, "", location.pathname + location.hash); }
  // Arriving from an emailed voting link: open that vote.
  if (voteId && /^[0-9a-f-]{8,40}$/i.test(voteId)) history.replaceState(null, "", location.pathname + "#/votes/" + voteId);
  else if (linkErr) history.replaceState(null, "", location.pathname + "#/votes");
  addEventListener("hashchange", render);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") logOpen(); });
  render();
  if (linkErr) toast("That voting link has expired or was already used. Request a new one from the vote.", 6000);
}
// Security record of app use (time, device, IP). The server keeps at most one per 10 minutes per device.
function logOpen() {
  if (!S.me?.active) return;
  api.security.log("app_open", { app: isStandalone(), screen: `${screen.width}x${screen.height}`, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "" });
}

const HOME_CACHE = "homeCache";
function saveHomeCache() {
  if (DEMO || viewAs() || !S.session) return;
  try { localStorage.setItem(HOME_CACHE, JSON.stringify({ uid: S.session.user?.id, at: Date.now(), html: app.innerHTML })); } catch {}
}
async function loadMe() {
  try {
    S.me = await api.me();
    if (S.me?.active) {
      const [names, officer] = await Promise.all([api.directoryNames(), api.security.isOfficer().catch(() => false)]);
      names.forEach(n => S.names.set(n.id, n)); S.secOfficer = officer;
      await loadPhotos();
      resubscribePush();
      logOpen();
    }
  } catch (e) { console.error(e); S.me = null; }
}

async function refreshCounts() {
  try {
    const B = isBoard();
    const [polls, surveys, bargain, threads, bchat, mod] = await Promise.all([api.polls.list(), api.surveys.list().catch(() => []),
      B ? api.bargain.pendingCount().catch(() => 0) : 0, B ? api.threads.list().catch(() => []) : null,
      B ? api.boardChat.unread().catch(() => 0) : 0, isAdmin() ? api.posts.pending().catch(() => []) : null]);
    S.counts.votes = polls.filter(p => p.status === "open" && !p.my_receipt).length;
    S.counts.surveys = surveys.filter(x => surveyOpen(x) && !x.taken).length;
    S.counts.bargain = bargain;
    if (threads) S.counts.board = threads.filter(t => t.awaiting_board && t.status === "open").length;
    S.counts.bchat = bchat;
    const bc = $("#bchatPip"); if (bc) { bc.textContent = S.counts.bchat || ""; bc.hidden = !S.counts.bchat; }
    if (mod) S.counts.mod = mod.length;
    paintTabs();
  } catch {}
}

function setViewAs(role) {
  if (role && role !== "admin") localStorage.setItem(viewAsKey(), role); else localStorage.removeItem(viewAsKey());
  S.counts = { votes: 0, board: 0, mod: 0 }; location.hash = "#/home"; render();
  toast(role && role !== "admin" ? `Previewing as ${roleLabel(role)}` : "Back to your administrator view");
}
function previewBar() {
  const v = viewAs(); if (!v) return "";
  return html`<div class="demo-bar preview-bar"><b>PREVIEW</b> — you're seeing the app as a ${v === "board" ? "board member" : "member"}.
    <select id="pvRole" aria-label="Preview as"><option value="member" ${v === "member" ? "selected" : ""}>Member</option><option value="board" ${v === "board" ? "selected" : ""}>Board member</option></select>
    <button id="pvExit">Exit preview</button></div>`;
}
function viewAsDialog() {
  const v = viewAs() || "admin";
  modal(html`<h2>View the app as…</h2>
    <p class="small muted">See exactly which screens and buttons a member or board member gets. Your account doesn't change, and you can switch back any time from the bar at the top.</p>
    <div class="card list" style="margin:0">${[["member", "Member", "Votes, messages, documents, peer support, guides"], ["board", "Board member", "Adds the Board only section, Discipline, invites"], ["admin", "Administrator (you)", "Everything, including the Admin panel"]].map(([r, t, d]) => html`<button type="button" class="item" data-va="${r}"><div class="grow"><b>${t}</b><div class="small muted">${d}</div></div>${v === r ? html`<span class="badge b-open">Current</span>` : ""}</button>`)}</div>
    <p class="hint" style="margin-top:10px">Preview changes only what you see. Anything you actually do, like casting a ballot or sending a message, still counts as you.</p>
    <button class="btn btn-ghost btn-block" style="margin-top:10px" data-close>Cancel</button>`,
    (md, close) => $$("[data-va]", md).forEach(b => b.onclick = () => { close(); setViewAs(b.dataset.va); }));
}

function demoBar() {
  if (!DEMO) return "";
  return html`<div class="demo-bar"><b>DEMO MODE</b> — sample data only.
    ${S.session ? html`View as <select id="demoRole"><option value="member">Member</option><option value="board">Board member</option><option value="admin">Administrator</option></select>` : ""}
    <button id="demoReset">Reset demo</button></div>`;
}

const ROUTES = [
  [/^#?\/?$/, () => viewHome()], [/^#\/home$/, () => viewHome()],
  [/^#\/bargain$/, () => viewBargain()], [/^#\/bargain\/review$/, () => viewBargainReview()], [/^#\/surveys$/, () => viewSurveys()], [/^#\/surveys\/new$/, () => viewSurveyEdit()], [/^#\/surveys\/(.+)\/edit$/, m => viewSurveyEdit(m[1])], [/^#\/surveys\/(.+)\/results$/, m => viewSurveyResults(m[1])], [/^#\/surveys\/(.+)$/, m => viewSurvey(m[1])],
  [/^#\/votes$/, () => viewVotes()], [/^#\/votes\/new$/, () => viewNewPoll()], [/^#\/votes\/(.+)$/, m => viewPoll(m[1])],
  [/^#\/ask(\/.*)?$/, () => { location.replace("#/docs"); return { title: "", body: "" }; }], [/^#\/admin\/ask$/, () => viewAskSetup()],
  [/^#\/board$/, () => viewThreads()], [/^#\/board\/(.+)$/, m => viewThread(m[1])],
  [/^#\/community$/, () => viewCommunity()], [/^#\/community\/(.+)$/, m => viewPost(m[1])],
  [/^#\/more$/, () => viewMore()], [/^#\/card$/, () => viewCard()], [/^#\/docs$/, () => viewDocs()], [/^#\/directory$/, () => viewDirectory()],
  [/^#\/notifications$/, () => viewNotifications()], [/^#\/about$/, () => viewAbout()], [/^#\/profile$/, () => viewProfile()], [/^#\/install$/, () => viewInstall()],
  [/^#\/admin$/, () => viewAdmin()], [/^#\/admin\/members$/, () => viewAdminMembers()], [/^#\/admin\/alerts$/, () => viewAlerts()], [/^#\/admin\/roster$/, () => viewRoster()], [/^#\/setup$/, () => viewSetup()], [/^#\/bvotes$/, () => viewBoardVotes()], [/^#\/bvotes\/new$/, () => viewBoardVoteNew()], [/^#\/bvotes\/([\w-]+)$/, m => viewBoardVote(m[1])], [/^#\/decisions$/, () => viewDecisions()], [/^#\/admin\/invites$/, () => viewAdminInvites()],
  [/^#\/admin\/moderation$/, () => viewModeration()], [/^#\/admin\/audit$/, () => viewAudit()], [/^#\/admin\/push$/, () => viewPushSetup()],
  [/^#\/security$/, () => viewSecurity()], [/^#\/messages$/, () => viewMessages()], [/^#\/inbox$/, () => viewMessages()], [/^#\/inbox\/new$/, () => viewDmNew()], [/^#\/inbox\/([0-9a-z-]+)$/, m => viewDm(m[1])], [/^#\/boardchat$/, () => viewBoardChat()], [/^#\/boardchat\/new$/, () => viewBoardChat(true)], [/^#\/boardchat\/([0-9a-z-]+)$/, m => viewBoardTopic(m[1])],
  [/^#\/events$/, () => viewEvents()], [/^#\/guides$/, () => viewGuides()], [/^#\/guides\/([^/]+)$/, m => viewGuide(m[1])], [/^#\/library\/(CBA|HR|Bylaws|Seniority|KCSO)$/, m => viewLibrary(m[1])], [/^#\/library\/(CBA|HR|Bylaws|KCSO)\/g\/(.+)$/, m => viewLibGroup(m[1], decodeURIComponent(m[2]))], [/^#\/reps$/, () => viewReps()], [/^#\/admin\/requests$/, () => viewInviteRequests()],
  [/^#\/discipline$/, () => viewDiscipline()], [/^#\/discipline\/new$/, () => viewCaseForm(null)],
  [/^#\/discipline\/([^/]+)\/edit$/, m => viewCaseForm(m[1])], [/^#\/discipline\/([^/]+)$/, m => viewCase(m[1])]
];
const TAB_OF = h => h.startsWith("#/votes") ? "votes" : (h.startsWith("#/board") || h.startsWith("#/ask")) ? "ask" : h.startsWith("#/community") ? "community" : (h === "" || h === "#/" || h.startsWith("#/home")) ? "home" : "more";

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  $$(".modal-wrap").forEach(m => m.remove());
  if (!S.session || S.recovery) return renderAuth();
  if (!S.me || !S.me.active) return renderInactive();
  if (!S.me.birth_date && !viewAs()) return renderNeedDob();
  const h = location.hash || "#/home";
  const route = ROUTES.find(([re]) => re.test(h));
  const tab = TAB_OF(h);
  app.innerHTML = rend(html`${demoBar()}${previewBar()}<header class="topbar" id="top"></header><main id="view"><div class="spinner"></div></main>
    <nav class="tabbar" id="tabs" aria-label="Main">
      <a href="#/home" data-tab="home">${I.home}Home</a><a href="#/votes" data-tab="votes">${I.vote}Votes</a>
      ${isBoard() ? "" : html`<a href="#/board" data-tab="ask">${I.board}Ask</a>`}<a href="#/community" data-tab="community">${I.community}Message Board</a>
      <a href="#/more" data-tab="more">${I.more}More</a></nav>`);
  $$("#tabs a").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
  bindDemo(); paintTabs();
  let v;
  try { v = await (route ? route[1](h.match(route[0])) : viewHome()); }
  catch (e) { console.error(e); v = { title: "Error", back: true, body: html`<div class="err">${e.message || "Something went wrong."}</div>` }; }
  if (seq !== renderSeq) return;
  $("#top").innerHTML = rend(v.back
    ? html`<button class="back" id="backBtn" aria-label="Back">${I.back}</button><div class="grow"><div class="t1">${v.title}</div></div>`
    : html`${I.logo}<div class="grow"><div class="t1">${C.appName}</div><div class="t2">${C.unitName}</div></div>`);
  $("#backBtn")?.addEventListener("click", () => history.length > 1 ? history.back() : (location.hash = "#/home"));
  const main = $("#view"); main.innerHTML = rend(v.body); v.mount && v.mount(main);
  window.scrollTo(0, 0);
  if (/^#\/home$|^#?\/?$/.test(h)) saveHomeCache();
  refreshCounts();
}
function paintTabs() {
  const set = (tab, n) => { const a = $(`#tabs a[data-tab="${tab}"]`); if (!a) return; a.querySelector(".pip")?.remove(); if (n > 0) a.insertAdjacentHTML("beforeend", `<span class="pip">${n}</span>`); };
  set("votes", S.counts.votes); set("ask", S.counts.board); set("more", S.counts.mod);
}
function bindDemo() {
  $("#pvExit")?.addEventListener("click", () => setViewAs(null));
  const pv = $("#pvRole"); if (pv) pv.onchange = () => setViewAs(pv.value);
  if (!DEMO) return;
  const sel = $("#demoRole"); if (sel) { sel.value = api.demoRole(); sel.onchange = async () => { api.demoSwitch(sel.value); await loadMe(); S.counts = { votes: 0, board: 0, mod: 0 }; render(); }; }
  const r = $("#demoReset"); if (r) r.onclick = () => { api.demoReset(); location.hash = "#/home"; location.reload(); };
}

// =====================================================================
//  SIGN IN / JOIN
// =====================================================================
function renderAuth() {
  const recovering = S.recovery;
  app.innerHTML = rend(html`${demoBar()}<div class="auth">
    <div class="brand">${I.logo}<h1>${C.appName}</h1><p>${C.unitName}</p></div>
    <div class="panel" id="panel"></div>
    <div class="trust"><span>${I.lock} Members only</span><span>${I.shield} Secret ballot voting</span><span>${I.check} No ads, never sold</span></div>
  </div>`);
  bindDemo();
  const panel = $("#panel");
  if (recovering) return showReset(panel);
  if (S.joinCode) { const c = S.joinCode; S.joinCode = null; history.replaceState(null, "", location.pathname + location.hash); return acceptInvite(panel, c); }
  showSignIn(panel);
}
// Opened from an invite link or QR code: a "Join the FOPLC" welcome with one Confirm button.
// The invite code rides along in the link, so the member never has to type it.
async function acceptInvite(panel, code) {
  panel.innerHTML = rend(html`<div class="join-welcome">
    <div class="jw-badge">${I.shield}</div>
    <h2>Join the FOPLC</h2>
    <p class="muted">You've been invited to the ${C.appName}: union news, secret-ballot votes and a private line to the board.</p>
    <div id="msg"></div>
    <button class="btn btn-primary btn-block" id="jwOk" disabled>Checking your invite…</button>
    <p class="center small" style="margin-top:14px">Already a member? <a href="#" id="jwIn">Sign in</a></p>
  </div>`);
  $("#jwIn", panel).onclick = e => { e.preventDefault(); showSignIn(panel); };
  const ok = $("#jwOk", panel);
  try {
    const r = await api.checkInvite(code);
    if (r.valid) { ok.disabled = false; ok.textContent = "Confirm"; ok.onclick = () => showJoinDetails(panel, code, r); }
    else { ok.hidden = true; $("#msg").innerHTML = rend(html`<div class="err">This invite has already been used or is no longer valid. If you already joined, tap Sign in. Otherwise ask the board for a new invite.</div>`); }
  } catch (err) { ok.disabled = false; ok.textContent = "Try again"; ok.onclick = () => acceptInvite(panel, code); $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
}
function authTabs(on) {
  return html`<div class="tabs"><button data-t="in" class="${on === "in" ? "on" : ""}">Sign in</button><button data-t="join" class="${on === "join" ? "on" : ""}">Join with invite code</button></div>`;
}
function wireTabs(panel) { $$(".tabs button", panel).forEach(b => b.onclick = () => b.dataset.t === "in" ? showSignIn(panel) : showJoin(panel)); }

function showSignIn(panel) {
  panel.innerHTML = rend(html`${authTabs("in")}
    <form id="f"><label for="em">Email</label><input id="em" type="email" autocomplete="email" required>
    <label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required>
    <div id="msg"></div>
    <button class="btn btn-primary btn-block" style="margin-top:16px">Sign in</button></form>
    <p class="center small" style="margin-top:14px"><a href="#" id="forgot">Forgot password?</a></p>
    <p class="center small">No invite code? <a href="#" id="reqInv">Request an invite</a></p>
    ${DEMO ? html`<div class="note">Demo: type any email and password.</div>` : ""}
    ${C.supportEmail ? html`<p class="center small muted">Locked out? Email <a href="mailto:${C.supportEmail}">${C.supportEmail}</a></p>` : ""}`);
  wireTabs(panel);
  $("#f", panel).onsubmit = async e => {
    e.preventDefault(); const btn = e.submitter || $("button.btn", panel);
    try { await busy(btn, () => api.signIn($("#em").value, $("#pw").value)); } catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
  $("#forgot", panel).onclick = e => { e.preventDefault(); showForgot(panel); };
  $("#reqInv", panel).onclick = e => { e.preventDefault(); showRequest(panel); };
}
function showForgot(panel) {
  panel.innerHTML = rend(html`<h2>Reset your password</h2><p class="muted small">We'll email you a link to set a new password.</p>
    <form id="f"><label for="em">Email</label><input id="em" type="email" required><div id="msg"></div>
    <button class="btn btn-primary btn-block" style="margin-top:16px">Send reset link</button></form>
    <p class="center small" style="margin-top:14px"><a href="#" id="bk">Back to sign in</a></p>`);
  $("#bk", panel).onclick = e => { e.preventDefault(); showSignIn(panel); };
  $("#f", panel).onsubmit = async e => {
    e.preventDefault();
    try { await busy(e.submitter, () => api.resetPassword($("#em").value)); $("#msg").innerHTML = rend(html`<div class="ok">If that email has an account, a reset link is on its way. Check your inbox (and spam folder).</div>`); }
    catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
function showReset(panel) {
  panel.innerHTML = rend(html`<h2>Choose a new password</h2>
    <form id="f"><label for="p1">New password</label><input id="p1" type="password" minlength="8" autocomplete="new-password" required>
    <label for="p2">Confirm new password</label><input id="p2" type="password" minlength="8" autocomplete="new-password" required>
    <div id="msg"></div><button class="btn btn-primary btn-block" style="margin-top:16px">Save password</button></form>`);
  $("#f", panel).onsubmit = async e => {
    e.preventDefault();
    if ($("#p1").value !== $("#p2").value) return $("#msg").innerHTML = rend(html`<div class="err">Passwords don't match.</div>`);
    try { await busy(e.submitter, () => api.updatePassword($("#p1").value)); S.recovery = false; toast("Password updated"); location.hash = "#/home"; await loadMe(); render(); }
    catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
function showJoin(panel, prefill = "") {
  panel.innerHTML = rend(html`${authTabs("join")}
    <p class="small muted" style="margin-top:8px">The board gives each member a one-time invite code. It confirms you're a member.</p>
    <form id="f"><label for="code">Invite code</label>
    <input id="code" autocomplete="one-time-code" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX" value="${prefill}" required style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">
    <div id="msg"></div><button class="btn btn-primary btn-block" style="margin-top:16px">Continue</button></form>
    ${DEMO ? html`<div class="note">Demo: use code <b>DEMO-DEMO-DEMO</b></div>` : ""}`);
  wireTabs(panel);
  $("#f", panel).onsubmit = async e => {
    e.preventDefault(); const code = $("#code").value.trim().toUpperCase();
    try {
      const r = await busy(e.submitter, () => api.checkInvite(code));
      if (!r.valid) return $("#msg").innerHTML = rend(html`<div class="err">That code isn't valid or has already been used. Check for typos, or ask the board for a new one.</div>`);
      showJoinDetails(panel, code, r);
    } catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
function showJoinDetails(panel, code, inv) {
  panel.innerHTML = rend(html`<h2>Create your account</h2><div class="ok">${I.check} Invite code accepted</div>
    <form id="f">
      <fieldset class="su-group"><legend>About you</legend>
        <label for="nm">Legal name</label><input id="nm" autocomplete="name" value="${inv.full_name || ""}" ${inv.full_name ? "readonly" : ""} required placeholder="e.g. Robert Smith">
        <label for="pn">What do you like to be called? <span class="muted">(optional)</span></label><input id="pn" maxlength="60" autocomplete="nickname" placeholder="e.g. Bob">
        <div class="hint">Shown to other members in place of your legal first name.</div>
        <div class="su-dates">
          <div><label for="dob">Date of birth</label><input id="dob" type="date" required max="${dobMax()}" min="1920-01-01"></div>
          <div><label for="sd">Seniority date</label><input id="sd" type="date" required max="${new Date().toISOString().slice(0, 10)}"></div>
        </div>
        <div class="hint">Date of birth is private: only you and the union's administrators see it. ${SEN_HINT}</div>
        <label for="bd">Badge / employee # <span class="muted">(optional)</span></label><input id="bd" value="${inv.badge_number || ""}" ${inv.badge_number ? "readonly" : ""}>
      </fieldset>
      <fieldset class="su-group"><legend>Contact</legend>
        <label for="mph">Mobile phone</label><input id="mph" type="tel" autocomplete="tel" required pattern="[^0-9]*([0-9][^0-9]*){10,15}" title="Enter a 10-digit phone number" placeholder="616-555-0100">
        <div class="hint">Only the board can see your phone number.</div>
        <label for="em">Email</label><input id="em" type="email" autocomplete="email" required>
        <div class="hint">Use a personal email, not a work email.</div>
      </fieldset>
      <fieldset class="su-group"><legend>Password</legend>
        <label for="p1">Create password</label><input id="p1" type="password" minlength="8" autocomplete="new-password" required>
        <div class="hint">At least 8 characters.</div>
        <label for="p2">Confirm password</label><input id="p2" type="password" minlength="8" autocomplete="new-password" required>
      </fieldset>
      <label class="check"><input type="checkbox" id="ag" required> I am a member of ${C.shortName} and will keep union business in this app confidential.</label>
      <div id="msg"></div><button class="btn btn-primary btn-block" style="margin-top:8px">Create account</button>
    </form><p class="center small" style="margin-top:14px"><a href="#" id="bk">Use a different code</a></p>`);
  $("#bk", panel).onclick = e => { e.preventDefault(); showJoin(panel); };
  $("#f", panel).onsubmit = async e => {
    e.preventDefault();
    if ($("#p1").value !== $("#p2").value) return $("#msg").innerHTML = rend(html`<div class="err">Passwords don't match.</div>`);
    try {
      const sd = $("#sd").value;
      const st = await busy(e.submitter, () => api.checkSeniority(code, $("#nm").value.trim(), sd));
      if (!await confirmSeniority(st)) { $("#sd").focus(); return; }
      const r = await busy(e.submitter, () => api.signUp({ code, email: $("#em").value, password: $("#p1").value, full_name: $("#nm").value.trim(), preferred_name: $("#pn").value.trim(), phone: $("#mph").value.trim(), badge_number: $("#bd").value.trim(), seniority_date: sd, birth_date: $("#dob").value }));
      if (!r.needsConfirm) setTimeout(() => api.push.notify("new_member", null).catch(() => {}), 1500);
      if (r.needsConfirm) panel.innerHTML = rend(html`<h2>Check your email</h2><p>We sent a confirmation link to <b>${$("#em").value}</b>. Tap it to finish, then sign in.</p>`);
    } catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
// Date of birth: private (only the member and administrators see it). Used for the
// birthday message and the age-50 retirement rule.
const DOB_HINT = "Private: only you and the union's administrators can see it. Used for your birthday message from the union and your retirement countdown.";
const dobMax = () => { const d = new Date(); d.setFullYear(d.getFullYear() - 16); return d.toISOString().slice(0, 10); };
function renderNeedDob() {
  app.innerHTML = rend(html`${demoBar()}<div class="auth"><div class="brand">${I.logo}<h1>${C.appName}</h1></div>
    <div class="panel"><h2>One more thing</h2><p class="muted">Please add your date of birth to keep using the app.</p>
      <form id="f"><label for="dob">Date of birth</label><input id="dob" type="date" required max="${dobMax()}" min="1920-01-01">
      <div class="hint">${DOB_HINT}</div><div id="msg"></div>
      <button class="btn btn-primary btn-block" style="margin-top:14px">Save and continue</button></form>
      <p class="center small" style="margin-top:14px"><a href="#" id="so">Sign out</a></p></div></div>`);
  bindDemo();
  $("#so").onclick = e => { e.preventDefault(); api.signOut(); };
  $("#f").onsubmit = async e => {
    e.preventDefault();
    try { await busy(e.submitter, () => api.setBirthDate($("#dob").value)); await loadMe(); render(); }
    catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
const isMyBirthday = () => { const b = S.me?.birth_date; if (!b) return false; const t = new Date(), [, m, d] = b.split("-").map(Number);
  if (m === t.getMonth() + 1 && d === t.getDate()) return true;
  const leap = y => new Date(y, 1, 29).getMonth() === 1;
  return m === 2 && d === 29 && !leap(t.getFullYear()) && t.getMonth() === 1 && t.getDate() === 28; };
function renderInactive() {
  app.innerHTML = rend(html`<div class="auth"><div class="brand">${I.logo}<h1>${C.appName}</h1></div>
    <div class="panel"><h2>Access paused</h2><p class="muted">Your member access is currently inactive. If you think this is a mistake, please contact a board member${C.supportEmail ? html` at <a href="mailto:${C.supportEmail}">${C.supportEmail}</a>` : ""}.</p>
    <button class="btn btn-ghost btn-block" id="so">Sign out</button></div></div>`);
  $("#so").onclick = () => api.signOut();
}

// =====================================================================
//  HOME
// =====================================================================
// ---- Pop-up on opening the app when something new is waiting ----
let popupDone = false;
function startupPopup(d) {
  if (popupDone || viewAs() || !S.me) return; popupDone = true;
  const t = x => new Date(x || 0).getTime();
  // A reply counts until the member opens that conversation.
  const replies = d.B ? [] : d.threadsAll.filter(x => x.member_id === S.me.id && x.status === "open" && !x.awaiting_board && t(x.last_activity_at) > t(x.created_at) + 1000 && t(x.last_activity_at) > (+localStorage.getItem("thrSeen:" + x.id) || 0));
  const waiting = d.B ? d.threadsAll.filter(x => x.awaiting_board && x.status === "open") : [];
  const chat = d.B ? d.chatAll.filter(x => (x.audience !== "exec" || isExec()) && d.chatUnread(x)) : [];
  const votes = d.polls.filter(p => p.status === "open" && !p.my_receipt);
  const bv = d.B ? d.bvAll.filter(v => v.status === "open" && !d.bvMine.some(b => b.vote_id === v.id)) : [];
  const ia = d.B ? d.iaAsks : [];
  const inv = d.B ? d.reqs.filter(r => r.status === "pending") : [];
  const groups = [
    [d.dmNew, x => x.last_activity_at, n => d.B ? `${n} new direct message${n === 1 ? "" : "s"}` : `${n === 1 ? "A new message" : n + " new messages"} from the board`, "✉️", d.dmNew.length === 1 ? "#/inbox/" + d.dmNew[0].id : "#/messages"],
    [replies, x => x.last_activity_at, n => `The board replied to ${n === 1 ? "your message" : n + " of your messages"}`, "💬", replies.length === 1 ? "#/board/" + replies[0].id : "#/messages"],
    [waiting, x => x.last_activity_at, n => `${n} member message${n === 1 ? "" : "s"} waiting for a reply`, "📨", "#/messages"],
    [chat, x => x.last_activity_at, n => `New messages in Board chat (${n} topic${n === 1 ? "" : "s"})`, "💬", "#/boardchat"],
    [votes, x => x.opens_at || x.created_at, n => n === 1 ? `A vote is open: ${votes[0].title}` : `${n} votes are open`, "🗳️", "#/votes"],
    [bv, x => x.created_at, n => `${n} board vote${n === 1 ? "" : "s"} waiting on you`, "🗳️", "#/bvotes"],
    [ia, x => x.asked_at, n => `${n} IA interview${n === 1 ? "" : "s"} need${n === 1 ? "s" : ""} a Union Rep`, "🛡️", "#/discipline"],
    [inv, x => x.created_at, n => `${n} invite request${n === 1 ? "" : "s"} to review`, "🔑", "#/admin/requests"]
  ].filter(g => g[0].length);
  if (!groups.length) return;
  const first = groups[0], isMsg = /^#\/(board|boardchat|inbox|messages)/.test(first[4]);
  const done = () => {};
  modal(html`<div class="pop-alert"><div class="pop-bell">${I.bell}</div>
      <h2>${groups.length === 1 && isMsg ? "You have a new message" : "Waiting for you"}</h2>
      <div class="pop-list">${groups.map(g => html`<div class="pop-row"><span class="pop-ico">${g[3]}</span><span>${g[2](g[0].length)}</span></div>`)}</div>
      <button class="btn btn-primary btn-block" id="popGo">${isMsg ? "Go to messages" : first[4] === "#/votes" || first[4] === "#/bvotes" ? "Go to votes" : "Take me there"}</button>
      <button class="btn btn-ghost btn-block" id="popX" style="margin-top:8px">Close</button></div>`,
    (m, close) => {
      $("#popGo", m).onclick = () => { done(); close(); if (d.B && first[4] === "#/board") threadFilter = "waiting"; if (location.hash === first[4]) render(); else location.hash = first[4]; };
      $("#popX", m).onclick = () => { done(); close(); };
    });
}
// By-Law 13 §1: the membership meets the first Wednesday of February, with notice posted 2 weeks
// ahead (§3). From December 15 until that day, the four officers see a reminder on Home unless a
// membership event with "meeting" in its title is on the calendar between January 15 and February 28.
function annualMeetingDue(events) {
  if (!isExec()) return null;
  const now = new Date(), y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const wed = new Date(y, 1, 1 + ((3 - new Date(y, 1, 1).getDay() + 7) % 7));
  if (now < new Date(y - 1, 11, 15) || now > new Date(y, 1, wed.getDate(), 23, 59)) return null;
  const from = new Date(y, 0, 15), to = new Date(y, 2, 1);
  if (events.some(e => e.audience !== "board" && /meeting/i.test(e.title || "") && new Date(e.starts_at) >= from && new Date(e.starts_at) < to)) return null;
  return { wed, notice: new Date(y, 1, wed.getDate() - 14) };
}
async function viewHome() {
  // Everything Home needs is requested at the same time, so a slow cell signal costs one wait, not eight in a row.
  const B = isBoard(), none = () => [];
  const seenKey = "joinedSeen:" + S.me.id, seenAt = +localStorage.getItem(seenKey) || 0;
  const [anns, polls, events, threadsAll, reqs, pending, iaAsks, iaMine, iaSoon, cases, chatAll, members, bargainWaiting, bdaysAll, bvAll, bvMine, dmAll, pst] = await Promise.all([
    api.announcements.list(), api.polls.list(), api.events.list().then(l => l.filter(e => e.audience !== "board" || B)).catch(none),
    api.threads.list().catch(none), B ? api.inviteRequests.list().catch(none) : [], isAdmin() ? api.posts.pending().catch(none) : [],
    B ? api.discipline.myRequests().catch(none) : [], B ? api.discipline.myUncovered().catch(none) : [], B ? api.discipline.upcoming().catch(none) : [],
    B ? api.discipline.list().catch(none) : [], B ? api.boardChat.recent(20).catch(none) : [], isAdmin() ? api.admin.members().catch(none) : [],
    B ? api.bargain.pendingCount().catch(() => 0) : 0, B ? api.birthdaysToday().catch(none) : [],
    B ? api.bvotes.list().catch(none) : [], B ? api.bvotes.myBallots().catch(none) : [], api.dm.list().catch(none),
    viewAs() ? "on" : pushState().catch(() => "unsupported")]);
  const threads = B ? threadsAll : [];
  const dmNew = dmAll.filter(t => t.unread);
  const myIA = iaSoon.filter(c => c.rep_id === S.me.id && new Date(c.interview_at) >= new Date(Date.now() - 2 * 36e5));
  const openCases = cases.filter(c => c.status === "open" && !previewHidesCase(c)).length;
  const chat = chatAll.filter(t => t.audience !== "exec" || isExec()).slice(0, 3);
  const chatUnread = t => t.message_count > 0 && t.last_message_by !== S.me.id && (!t.read_at || t.last_activity_at > t.read_at);
  const chatNew = chat.filter(chatUnread).length;
  const joined = members.filter(m => m.id !== S.me.id && m.created_at && Date.now() - new Date(m.created_at) < 7 * 864e5 && new Date(m.created_at) > seenAt);
  const iaNobody = iaMine.filter(c => !(c.ia_rep_requests || []).some(r => r.response === "pending"));
  const nextEvent = events.find(e => new Date(e.ends_at || e.starts_at) >= new Date(Date.now() - 36e5));
  const needs = threads.filter(t => t.awaiting_board && t.status === "open");
  const reqWaiting = reqs.filter(r => r.status === "pending");
  const bdays = bdaysAll.filter(b => b.id !== S.me.id);
  const bvToVote = bvAll.filter(v => v.status === "open" && !bvMine.some(b => b.vote_id === v.id));
  const needCount = needs.length + reqWaiting.length + pending.length + iaAsks.length + iaNobody.length + bargainWaiting + bvToVote.length;
  const waiting = polls.filter(p => p.status === "open" && !p.my_receipt);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const showInstall = !isStandalone() && !localStorage.getItem("hideInstall");
  // Shown on Home every time until notifications are on for this phone (no "don't show again").
  const pushOff = ["off", "blocked", "install-first"].includes(pst);
  return {
    body: html`
      <h1 style="margin-top:4px">${greet}, ${firstName(S.me)}</h1>
      ${isMyBirthday() ? html`<div class="card bday-card"><div class="bday-emoji">🎂</div><div class="grow"><b>Happy birthday, ${firstName(S.me)}!</b><div class="small">Wishing you a great day from your ${C.shortName} brothers and sisters.</div></div></div>` : ""}
      ${showInstall ? html`<div class="card install"><div class="row"><div class="icon-bubble">${I.download}</div><div class="grow"><b>Add this app to your home screen</b><div class="small muted">One tap to open, and you'll get vote alerts.</div></div></div>
        <div class="btn-row" style="margin-top:12px"><a class="btn btn-sm btn-primary" href="#/install">Show me how</a><button class="btn btn-sm btn-ghost" id="hideInst">Not now</button></div></div>` : ""}
      ${isBoard() && !S.me.title ? html`<a class="card install tap" href="#/profile"><div class="row"><div class="icon-bubble">${I.user}</div><div class="grow"><b>Finish your Board directory listing</b><div class="small muted">Add your title, phone and contact info so members know how to reach you.</div></div></div></a>` : ""}
      ${pushOff ? html`<div class="card notif-off"><div class="row"><div class="icon-bubble">${I.bell}</div><div class="grow"><b>Notifications are off</b><div class="small muted">${pst === "install-first" ? "On iPhone, add the app to your home screen first, then turn them on." : pst === "blocked" ? "They're blocked in your phone settings. Tap to see how to allow them." : "You won't get an alert when a vote opens or the board replies."}</div></div></div>
        ${pst === "off" ? html`<button class="btn btn-primary btn-block" id="homePush" style="margin-top:10px">${I.bell} Turn on notifications</button>` : html`<a class="btn btn-primary btn-block" href="#/setup" style="margin-top:10px">Show me how</a>`}</div>` : ""}
      ${!B && dmNew.length ? html`<a class="card tap row dm-card" href="${dmNew.length === 1 ? "#/inbox/" + dmNew[0].id : "#/messages"}"><div class="icon-bubble">✉️</div><div class="grow"><b>${dmNew.length === 1 ? "New message from the board" : dmNew.length + " new messages from the board"}</b><div class="small muted">${dmNew.length === 1 ? dmNew[0].subject : "Tap to read them"}</div></div>${I.chev}</a>` : ""}
      ${waiting.map(p => html`<div class="card callout"><div class="small" style="opacity:.8">VOTE OPEN · closes in ${until(p.closes_at)}</div><h2 style="margin:6px 0 12px">${p.title}</h2><a class="btn btn-sm" href="#/votes/${p.id}">Cast your secret ballot</a></div>`)}
      ${isBoard() ? html`<section class="board-zone" aria-label="Board only">
        <div class="board-zone-head">${I.lock}<b>Board only</b><span class="grow">Visible to board members and administrators</span></div>
        ${(() => { const a = annualMeetingDue(events); return a ? html`<div class="card annual-due"><div class="row" style="gap:10px;align-items:flex-start"><span class="annual-ico">🗓️</span><div class="grow">
          <span class="badge b-exec">🔒 Executive board only</span>
          <div style="font-weight:800;margin-top:6px">The February membership meeting isn't scheduled yet</div>
          <div class="small" style="margin-top:4px">By-Law 13 requires a membership meeting on the first Wednesday of February: <b>${a.wed.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</b>. The notice has to be posted at each work location 2 weeks ahead, by <b>${a.notice.toLocaleDateString(undefined, { month: "long", day: "numeric" })}</b>.</div>
          <button class="btn btn-primary btn-sm" id="annualSched" style="margin-top:10px">Schedule it</button></div></div></div>` : ""; })()}
        ${bdays.length ? html`<div class="bz-bday">🎂 <span><b>Birthday${bdays.length > 1 ? "s" : ""} today:</b> ${bdays.map(b => b.name).join(", ")}</span></div>` : ""}
        ${chat.length ? html`<div class="bz-msgs">
          <div class="bz-msgs-head"><span class="row" style="gap:8px">${I.board}<b>Board chat</b>${S.counts.bchat ? html`<span class="badge b-rejected">${S.counts.bchat} new</span>` : ""}</span>
            <span class="row" style="gap:12px"><a href="#/boardchat/new" class="small">+ New topic</a><a href="#/boardchat" class="small">See all ›</a></span></div>
          ${chat.length ? chat.map(t => html`<a class="bz-msg ${chatUnread(t) ? "unread" : ""}" href="#/boardchat/${t.id}">
              <span class="dot"></span>
              <span class="grow"><b>${t.audience === "exec" ? html`<span class="badge b-exec exec-tag">🔒 Exec</span> ` : ""}${t.title}</b><span class="snip">${t.last ? (t.last.author_id === S.me.id ? "You" : firstName({ full_name: nameOf(t.last.author_id) })) + ": " + (t.last.poll_options ? "📊 " : "") + t.last.body.replace(/\s+/g, " ").slice(0, 90) : "No messages yet"}</span></span>
              <span class="when">${ago(t.last_activity_at)}</span></a>`)
            : ""}
        </div>` : ""}
        <div class="bz-stats">
          <a href="#bz-needs" data-jump class="${needCount ? "hot" : ""}"><b>${needCount}</b><span>Need response</span></a>
          <a href="#/discipline"><b>${openCases}</b><span>Open IA cases</span></a>
          <a href="${myIA.length ? "#/discipline/" + myIA[0].id : "#/discipline"}" class="${myIA.length ? "warm" : ""}"><b>${myIA.length}</b><span>${myIA.length ? "My IA · " + new Date(myIA[0].interview_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "My IAs"}</span></a>
          <a href="#/votes"><b>${polls.filter(p => p.status === "open").length}</b><span>Open votes</span></a>
        </div>
        ${needCount || joined.length ? html`<div class="card needs" id="bz-needs"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Needs a response</h2><span class="badge ${needCount ? "b-rejected" : "b-open"}">${needCount || "All clear"}</span></div>
        <div class="list needs-list">${iaAsks.map(r => html`<div class="item" style="flex-wrap:wrap"><div class="icon-bubble">${I.lock}</div><a class="grow" href="#/discipline/${r.case_id}" style="color:inherit;text-decoration:none"><b>IA needs a rep. Can you cover?</b><div class="small muted">${iaWhen(r.ia_cases?.interview_at)}${r.ia_cases?.nature ? " · " + r.ia_cases.nature : ""}</div></a>
            <div class="btn-row" style="width:100%;justify-content:flex-end"><button class="btn btn-sm btn-ghost" data-cant="${r.case_id}">Can't make it</button><button class="btn btn-sm btn-primary" data-can="${r.case_id}">${I.check} I can cover</button></div></div>`)}
          ${bvToVote.map(v => html`<a class="item" href="#/bvotes/${v.id}"><div class="icon-bubble">🗳️</div><div class="grow"><b>Your vote is needed${v.audience === "exec" ? html` ${execBadge("🔒 Executive board", "exec-tag")}` : ""}</b><div class="small muted">${v.title} · closes ${fmtDate(v.closes_at)}</div></div>${I.chev}</a>`)}
          ${iaNobody.map(c => html`<a class="item" href="#/discipline/${c.id}"><div class="icon-bubble">${I.lock}</div><div class="grow"><b>No one asked can cover an IA</b><div class="small muted">${iaWhen(c.interview_at)} · Tap to ask more board members</div></div>${I.chev}</a>`)}
          ${needs.length ? html`${needs.slice(0, 5).map(t => html`<a class="item" href="#/board/${t.id}"><div class="icon-bubble">${I.board}</div><div class="grow"><b>${nameOf(t.member_id)}</b><div class="small muted">${t.subject} · ${ago(t.last_activity_at)}</div></div>${I.chev}</a>`)}
          ${needs.length > 5 ? html`<a class="item" href="#/board"><div class="grow small">See all ${needs.length} messages</div>${I.chev}</a>` : ""}` : ""}
          ${bargainWaiting ? html`<a class="item" href="#/bargain/review"><div class="icon-bubble">🤝</div><div class="grow"><b>${bargainWaiting} bargaining suggestion${bargainWaiting === 1 ? "" : "s"} to review</b><div class="small muted">2027 Bargaining Priorities · approve before members see them</div></div>${I.chev}</a>` : ""}
        ${reqWaiting.length ? html`<a class="item" href="#/admin/requests"><div class="icon-bubble">${I.key}</div><div class="grow"><b>${reqWaiting.length} invite request${reqWaiting.length === 1 ? "" : "s"}</b><div class="small muted">Approve or decline</div></div>${I.chev}</a>` : ""}
        ${pending.length ? html`<a class="item" href="#/admin/moderation"><div class="icon-bubble">${I.community}</div><div class="grow"><b>${pending.length} post${pending.length === 1 ? "" : "s"} to approve</b></div>${I.chev}</a>` : ""}
        ${joined.length ? html`<div class="item"><a class="grow" href="#/admin/members" style="display:flex;gap:12px;align-items:center;color:inherit;text-decoration:none"><div class="icon-bubble">${I.people}</div><div class="grow"><b>${joined.length} new member${joined.length === 1 ? "" : "s"} joined this week</b><div class="small muted">${joined.slice(0, 3).map(m => m.full_name).join(", ")}${joined.length > 3 ? "…" : ""}</div></div></a><button type="button" class="btn btn-sm btn-ghost" id="joinedOk" aria-label="Dismiss new member notice">Dismiss</button></div>` : ""}</div>
        ${needCount ? "" : html`<p class="small muted" style="margin:6px 0 0">${I.check} No member messages or requests waiting.</p>`}</div>`
          : ""}
        ${myIA.length ? html`<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">My IA interviews</h2><span class="badge b-gold">${myIA.length}</span></div>
          <div class="list needs-list">${myIA.map(c => html`<a class="item" href="#/discipline/${c.id}"><div class="icon-bubble">${I.lock}</div><div class="grow"><b>${iaWhen(c.interview_at)}</b><div class="small muted">${c.member_name || "Member"}${c.nature ? " · " + c.nature : ""}${c.interview_location ? " · " + c.interview_location : ""}</div></div>${I.chev}</a>`)}</div></div>` : ""}
        <div class="tiles bz-tiles three">
          ${tileBtn("#/messages", I.board, "Messages", needs.length + dmNew.length)}
          ${tileBtn("#/boardchat", I.chat, "Board chat", S.counts.bchat || chatNew)}
          ${tileBtn("#/bvotes", I.vote, "Board votes", bvToVote.length)}
          ${tileBtn("#/discipline", I.lock, "Discipline")}
          ${tileBtn("#/admin/invites", I.key, "Invites & Requests", reqWaiting.length)}
          ${isAdmin() ? tileBtn("#/admin", I.gear, "Admin", pending.length) : ""}
        </div>
      </section>` : ""}
      <a class="card tap row bg-cta" href="#/bargain"><div class="bg-cta-ico">🤝</div><div class="grow"><b>2027 Bargaining Priorities</b><div class="small">Read members' suggestions and add your own</div></div>${I.chev}</a>
      ${S.counts.surveys ? html`<a class="card tap row" href="#/surveys" style="gap:10px">${I.survey}<div class="grow"><b>A survey is waiting for you</b><div class="small muted">Anonymous · a few minutes</div></div>${I.chev}</a>` : ""}
      <div class="section-title" style="margin-top:14px"><h2>Member services</h2></div>
      <div class="tiles">
        ${tileBtn("#/directory", I.people, "Board directory")}
        ${tileBtn("#/docs", I.doc, "Documents")}
        ${tileBtn("#/events", I.cal, "Events")}
        ${tileBtn("#/card", I.card, "Member card")}
        ${tileBtn("#/community", I.community, "Message Board")}
        ${isBoard() ? "" : tileBtn("#/messages", I.board, "Messages", dmNew.length)}
        ${tileBtn("#/reps", I.reps, "Peer Support")}
        ${tileBtn("#/votes", I.vote, "Votes", S.counts.votes || waiting.length)}
        ${tileBtn("#/guides", I.life, "What do I do now?")}
      </div>
      ${nextEvent ? html`<a class="card tap row" href="#/events" style="gap:12px"><div class="datebox"><b>${new Date(nextEvent.starts_at).getDate()}</b><span>${new Date(nextEvent.starts_at).toLocaleDateString(undefined, { month: "short" })}</span></div>
        <div class="grow"><div class="small muted">NEXT EVENT</div><b>${nextEvent.title}</b><div class="small muted">${eventWhen(nextEvent)}${nextEvent.location ? " · " + nextEvent.location : ""}</div></div>${I.chev}</a>` : ""}
      <div class="section-title"><h2>Announcements</h2>${isBoard() ? html`<button class="btn btn-sm btn-primary" id="newAnn">+ New</button>` : ""}</div>
      ${anns.length ? anns.map(a => html`
        <article class="card ${a.pinned ? "pinned" : ""}" data-ann="${a.id}">
          <div class="meta">${a.pinned ? html`<span class="badge b-gold">Pinned</span>` : ""}<span>${nameOf(a.author_id)}</span><span>·</span><span>${ago(a.created_at)}</span></div>
          <h2>${a.title}</h2><div class="body clamp">${text(a.body)}</div>
          ${isBoard() ? html`<div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-ghost" data-pin="${a.id}" data-v="${a.pinned ? "" : "1"}">${a.pinned ? "Unpin" : "Pin to top"}</button><button class="btn btn-sm btn-danger" data-del="${a.id}">Delete</button></div>` : ""}
        </article>`) : html`<div class="empty">No announcements yet.</div>`}`,
    mount(root) {
      startupPopup({ B, threadsAll, chatAll, chatUnread, polls, bvAll, bvMine, iaAsks, reqs, dmNew });
      $$('.bz-tiles a[href="#/board"]', root).forEach(a => a.addEventListener("click", () => { threadFilter = "waiting"; }));
      const as = $("#annualSched", root);
      if (as) as.onclick = () => { const a = annualMeetingDue([]); if (!a) return;
        eventForm({ audience: "all", title: "Annual Membership Meeting", starts_at: new Date(a.wed.getFullYear(), 1, a.wed.getDate(), 18, 0).toISOString(),
          details: "Annual membership meeting (By-Law 13). Agenda includes the Treasurer's report of the year's income and expenses (By-Law 14 §9)." }); };
      $$("[data-jump]", root).forEach(a => a.onclick = e => { e.preventDefault(); $("#bz-needs", root)?.scrollIntoView({ behavior: "smooth", block: "center" }); });
      $("#joinedOk", root)?.addEventListener("click", () => { localStorage.setItem(seenKey, Date.now()); toast("Dismissed"); render(); });
      $$("[data-can]", root).forEach(b => b.onclick = () => answerRep(b.dataset.can, true, b));
      $$("[data-cant]", root).forEach(b => b.onclick = () => answerRep(b.dataset.cant, false, b));
      $("#homePush", root)?.addEventListener("click", e => busy(e.currentTarget, async () => { await enablePush(); toast("Notifications turned on"); render(); }).catch(err => toast(err.message === "Permission was not granted." ? "Your phone didn't allow it. Tap Show me how for help." : err.message)));
      $("#hideInst", root)?.addEventListener("click", () => { localStorage.setItem("hideInstall", "1"); render(); });
      $$(".body.clamp", root).forEach(b => b.addEventListener("click", () => b.classList.toggle("clamp")));
      $("#newAnn", root)?.addEventListener("click", newAnnouncement);
      $$("[data-pin]", root).forEach(b => b.onclick = async () => { await api.announcements.setPinned(b.dataset.pin, !!b.dataset.v); render(); });
      $$("[data-del]", root).forEach(b => b.onclick = async () => { if (await confirmBox("Delete announcement?", "This removes it for everyone.", "Delete", true)) { await api.announcements.remove(b.dataset.del); render(); } });
    }
  };
}
function newAnnouncement(pre = {}) {
  modal(html`<h2>${pre.heading || "New announcement"}</h2><form id="f">
    <label for="t">Title</label><input id="t" maxlength="200" required value="${pre.title || ""}">
    <label for="b">Message</label><textarea id="b" required style="${pre.body ? "min-height:220px" : ""}">${pre.body || ""}</textarea>
    <label class="check"><input type="checkbox" id="pin"> Pin to top</label>
    ${C.vapidPublicKey ? html`<label class="check"><input type="checkbox" id="push" checked> Send a push notification to all members</label>` : ""}
    <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Post</button></div></form>`,
    (m, close) => $("#f", m).onsubmit = async e => {
      e.preventDefault();
      const a = await busy(e.submitter, () => api.announcements.create({ title: $("#t", m).value.trim(), body: $("#b", m).value.trim(), pinned: $("#pin", m).checked }));
      if ($("#push", m)?.checked) api.push.notify("announcement", a.id);
      close(); toast("Announcement posted"); render();
    });
}

// =====================================================================
//  VOTES
// =====================================================================
const statusBadge = s => html`<span class="badge b-${s}">${{ open: "Open", upcoming: "Upcoming", closed: "Closed" }[s]}</span>`;
// =====================================================================
//  SURVEYS (anonymous; one response per member)
// =====================================================================
const surveyOpen = x => x.status === "open" && (!x.closes_at || new Date(x.closes_at) > new Date());
const surveyState = x => x.status === "draft" ? "draft" : surveyOpen(x) ? "open" : "closed";
const surveyBadge = x => ({ draft: html`<span class="badge b-closed">Draft · board only</span>`, open: html`<span class="badge b-open">Open</span>`, closed: html`<span class="badge b-closed">Closed</span>` })[surveyState(x)];
const Q_TYPES = { rank: "Rank in order", single: "Pick one", multi: "Pick any that apply", scale: "Rating 1 to 5", text: "Written comment" };
const SCALE_WORDS = ["", "Very poor", "Poor", "OK", "Good", "Very good"];
const qid = () => "q" + Math.random().toString(36).slice(2, 8);
const BARGAIN_TEMPLATE = () => [
  { id: qid(), type: "rank", text: "Rank these bargaining priorities, most important first.", required: true, options: ["Wages", "Hours of work & overtime", "Seniority (shift bids, transfers)", "Leaves of absence", "Vacations", "Holidays", "Grievance procedure", "Layoff & recall"] },
  { id: qid(), type: "single", text: "If the contract could only improve one thing for you, what would it be?", required: true, options: ["Higher pay", "Overtime rules", "Seniority rights", "More vacation or holidays", "Leave rules", "Other contract language"] },
  { id: qid(), type: "scale", text: "How satisfied are you with the current overtime rules?", required: true },
  { id: qid(), type: "scale", text: "How satisfied are you with your current pay?", required: true },
  { id: qid(), type: "multi", text: "Which shift schedules would you support? (Pick any)", required: false, options: ["8-hour shifts", "10-hour shifts", "12-hour shifts", "Keep the current schedule"] },
  { id: qid(), type: "text", text: "Anything else the bargaining team should know?", required: false }
];

async function viewSurveys() {
  const list = await api.surveys.list();
  const card = x => html`<a class="card tap" href="#/surveys/${x.id}${isBoard() && surveyState(x) !== "draft" && x.taken ? "/results" : ""}">
      <div class="meta">${surveyBadge(x)}${x.taken ? html`<span class="badge b-open">${I.check} You answered</span>` : surveyOpen(x) ? html`<span class="badge b-rejected">Your answers needed</span>` : ""}</div>
      <h2>${x.title}</h2>
      <div class="small muted">${x.questions.length} question${x.questions.length === 1 ? "" : "s"}${surveyOpen(x) && x.closes_at ? " · closes " + fmtDate(x.closes_at) : ""}${surveyState(x) === "closed" && x.closed_at ? " · closed " + fmtDate(x.closed_at) : ""}</div></a>`;
  const grp = st => list.filter(x => surveyState(x) === st);
  const sec = (label, l) => l.length ? html`<div class="section-title"><h2>${label}</h2></div>${l.map(card)}` : "";
  return {
    title: "Surveys", back: true,
    body: html`
      <div class="secret-seal">${I.shield}<div><b>Anonymous.</b> The app records <i>that</i> you answered, so each member answers once, but your answers are stored with no name, badge or time. No one, including the board and admins, can see who said what.</div></div>
      ${isBoard() ? html`<a class="btn btn-primary btn-block" href="#/surveys/new">+ Create a survey</a>` : ""}
      ${list.length ? html`${sec("Open now", grp("open"))}${isBoard() ? sec("Drafts", grp("draft")) : ""}${sec("Past surveys", grp("closed"))}` : html`<div class="empty">No surveys yet. You'll be notified when one opens.</div>`}`
  };
}

function qInput(q) {
  const n = "a_" + q.id;
  if (q.type === "single" || q.type === "multi") return html`<div class="sv-opts">${q.options.map(o => html`<label class="check sv-opt"><input type="${q.type === "single" ? "radio" : "checkbox"}" name="${n}" value="${o}"> ${o}</label>`)}</div>`;
  if (q.type === "scale") return html`<div class="sv-scale">${[1, 2, 3, 4, 5].map(v => html`<label><input type="radio" name="${n}" value="${v}"><span><b>${v}</b><small>${SCALE_WORDS[v]}</small></span></label>`)}</div>`;
  if (q.type === "text") return html`<textarea name="${n}" maxlength="2000" placeholder="Type your answer (optional details help the board)"></textarea><div class="hint">Avoid details that could identify you if you want to stay anonymous.</div>`;
  return html`<div class="hint">Use the arrows to put them in order. #1 = most important.</div><ol class="sv-rank" data-rank="${q.id}">${q.options.map(o => html`<li data-v="${o}"><span class="sv-num"></span><span class="grow">${o}</span><button type="button" class="btn btn-sm btn-ghost" data-up aria-label="Move up">▲</button><button type="button" class="btn btn-sm btn-ghost" data-dn aria-label="Move down">▼</button></li>`)}</ol>`;
}
function readAnswer(root, q) {
  const n = "a_" + q.id;
  if (q.type === "single") return $(`input[name="${n}"]:checked`, root)?.value ?? null;
  if (q.type === "multi") { const v = $$(`input[name="${n}"]:checked`, root).map(i => i.value); return v.length ? v : null; }
  if (q.type === "scale") { const v = $(`input[name="${n}"]:checked`, root)?.value; return v ? Number(v) : null; }
  if (q.type === "text") return $(`textarea[name="${n}"]`, root).value.trim() || null;
  return $$(`[data-rank="${q.id}"] li`, root).map(li => li.dataset.v);
}

async function viewSurvey(id) {
  const x = await api.surveys.get(id);
  if (!x) return { title: "Survey", back: true, body: html`<div class="empty">This survey wasn't found.</div>` };
  const st = surveyState(x), c = x.counts || {};
  const boardBar = isBoard() ? html`<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap">
      ${st === "draft" ? html`<a class="btn btn-sm btn-ghost" href="#/surveys/${id}/edit">Edit</a><button class="btn btn-sm btn-primary" id="svOpen">Open to members</button><button class="btn btn-sm btn-danger" id="svDel">Delete draft</button>` : ""}
      ${st !== "draft" ? html`<a class="btn btn-sm btn-primary" href="#/surveys/${id}/results">See results (${c.answered || 0} of ${c.eligible || 0})</a>` : ""}
      ${st === "open" ? html`<button class="btn btn-sm btn-ghost" id="svClose">Close survey</button>` : ""}
      ${st !== "draft" && isAdmin() ? html`<button class="btn btn-sm btn-danger" id="svDel">Delete</button>` : ""}</div>
      ${st === "draft" ? html`<div class="small muted" style="margin-top:8px">Members can't see this until you open it. Questions are locked once it opens.</div>` : ""}</div>` : "";
  const qs = x.questions.map((q, i) => html`<div class="card sv-q" data-q="${q.id}"><div class="small muted">${i + 1} of ${x.questions.length} · ${Q_TYPES[q.type]}${q.required ? "" : " · optional"}</div><h3>${q.text}</h3>${qInput(q)}</div>`);
  const canTake = st === "open" && !x.taken;
  return {
    title: "Survey", back: true,
    body: html`${boardBar}
      <div class="card"><div class="meta">${surveyBadge(x)}</div><h2>${x.title}</h2>${x.intro ? html`<p class="pre">${x.intro}</p>` : ""}
        <div class="small muted">${x.questions.length} questions${x.closes_at ? " · closes " + fmtDate(x.closes_at) : ""}</div></div>
      <div class="secret-seal">${I.shield}<div><b>Anonymous.</b> Your answers are saved with no name or time attached. You can answer once and can't change answers after you submit.</div></div>
      ${x.taken ? html`<div class="card ok-card">${I.check} <b>Thanks, you answered this survey.</b><div class="small muted">Your answers were saved anonymously.</div></div>`
        : st === "closed" ? html`<div class="empty">This survey is closed.</div>`
        : st === "draft" ? html`<div class="section-title"><h2>Preview</h2></div>${qs}`
        : html`<form id="svf">${qs}<button class="btn btn-primary btn-block">Review & submit</button></form>`}`,
    mount(root) {
      $$("[data-rank]", root).forEach(ol => {
        const num = () => $$("li", ol).forEach((li, i) => $(".sv-num", li).textContent = (i + 1) + ".");
        num();
        ol.onclick = e => { const b = e.target.closest("button"); if (!b) return; const li = b.closest("li");
          if (b.hasAttribute("data-up") && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling);
          if (b.hasAttribute("data-dn") && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li);
          num(); };
      });
      $("#svOpen", root)?.addEventListener("click", async e => {
        if (!await confirmBox("Open this survey?", "All members will be able to answer it, and the questions can't be changed after this." + (C.vapidPublicKey ? " Members will get a phone notification." : ""), "Open survey")) return;
        await busy(e.target, () => api.surveys.setStatus(id, "open"));
        if (C.vapidPublicKey) api.push.notify("survey", id);
        toast("Survey opened"); render();
      });
      $("#svClose", root)?.addEventListener("click", async e => {
        if (!await confirmBox("Close this survey?", "No more answers will be accepted. A closed survey can't be reopened.", "Close survey", true)) return;
        await busy(e.target, () => api.surveys.setStatus(id, "closed")); toast("Survey closed"); render();
      });
      $("#svDel", root)?.addEventListener("click", async e => {
        if (!await confirmBox("Delete this survey?", st === "draft" ? "The draft will be removed." : "The survey and every anonymous answer will be permanently deleted.", "Delete", true)) return;
        await busy(e.target, () => api.surveys.remove(id)); toast("Survey deleted"); location.hash = "#/surveys";
      });
      $("#svf", root)?.addEventListener("submit", async e => {
        e.preventDefault();
        const answers = {};
        for (const q of x.questions) {
          const a = readAnswer(root, q);
          if (q.required && (a == null || (Array.isArray(a) && !a.length))) { $(`[data-q="${q.id}"]`, root).scrollIntoView({ behavior: "smooth", block: "center" }); return toast("Please answer: " + q.text); }
          if (a != null) answers[q.id] = a;
        }
        if (!await confirmBox("Submit your answers?", "Your answers are anonymous. You can't change them after submitting.", "Submit")) return;
        await busy(e.submitter, () => api.surveys.submit(id, answers));
        toast("Thanks! Your answers were saved."); refreshCounts(); render();
      });
    }
  };
}

async function viewSurveyEdit(id) {
  if (!isBoard()) return { title: "Survey", back: true, body: html`<div class="err">Board members only.</div>` };
  const x = id ? await api.surveys.get(id) : { title: "", intro: "", questions: [], closes_at: null, status: "draft" };
  if (!x) return { title: "Survey", back: true, body: html`<div class="empty">This survey wasn't found.</div>` };
  if (x.status !== "draft") return { title: "Survey", back: true, body: html`<div class="err">This survey is open or closed, so its questions are locked.</div>` };
  let qs = structuredClone(x.questions || []);
  const qCard = (q, i) => html`<div class="card sv-edit" data-i="${i}">
      <div class="row" style="gap:6px"><b class="grow">Question ${i + 1}</b>
        <button type="button" class="btn btn-sm btn-ghost" data-act="up" aria-label="Move up">▲</button><button type="button" class="btn btn-sm btn-ghost" data-act="dn" aria-label="Move down">▼</button><button type="button" class="btn btn-sm btn-danger" data-act="del">Remove</button></div>
      <label>Type</label><select data-f="type">${Object.entries(Q_TYPES).map(([k, v]) => html`<option value="${k}" ${k === q.type ? "selected" : ""}>${v}</option>`)}</select>
      <label>Question</label><textarea data-f="text" maxlength="500" style="min-height:60px">${q.text}</textarea>
      ${["rank", "single", "multi"].includes(q.type) ? html`<label>Choices <span class="muted">(one per line, 2 to 12)</span></label><textarea data-f="options" style="min-height:110px">${(q.options || []).join("\n")}</textarea>` : ""}
      <label class="check"><input type="checkbox" data-f="required" ${q.required ? "checked" : ""}> Answer required</label></div>`;
  return {
    title: id ? "Edit survey" : "New survey", back: true,
    body: html`<form id="sef">
      <div class="card"><label for="st">Survey title</label><input id="st" maxlength="200" required value="${x.title}" placeholder="2027 bargaining priorities">
        <label for="si">Introduction <span class="muted">(optional)</span></label><textarea id="si" placeholder="Why we're asking and how the results will be used">${x.intro || ""}</textarea>
        <label for="sc">Closes <span class="muted">(optional)</span></label><input id="sc" type="datetime-local" value="${x.closes_at ? localInput(new Date(x.closes_at)) : ""}">
        <div class="hint">Leave blank to close it yourself.</div></div>
      <div class="section-title"><h2>Questions</h2>${qs.length ? "" : html`<button type="button" class="btn btn-sm btn-ghost" id="tpl">Use bargaining template</button>`}</div>
      <div id="qlist"></div>
      <div class="btn-row"><select id="newType">${Object.entries(Q_TYPES).map(([k, v]) => html`<option value="${k}">${v}</option>`)}</select><button type="button" class="btn btn-ghost" id="addQ">+ Add question</button></div>
      <div class="note small">Saved as a <b>draft</b> only the board can see. Open it to members from the survey page. Answers are anonymous: no one can see who answered what.</div>
      <button class="btn btn-primary btn-block">Save draft</button></form>`,
    mount(root) {
      const list = $("#qlist", root);
      const sync = () => $$(".sv-edit", list).forEach(el => { const q = qs[+el.dataset.i];
        q.text = $('[data-f="text"]', el).value; q.required = $('[data-f="required"]', el).checked;
        const o = $('[data-f="options"]', el); if (o) q.options = o.value.split("\n").map(v => v.trim()).filter(Boolean); });
      const draw = () => { list.innerHTML = qs.map((q, i) => rend(qCard(q, i))).join(""); };
      draw();
      list.onclick = e => { const b = e.target.closest("[data-act]"); if (!b) return; sync(); const i = +b.closest(".sv-edit").dataset.i;
        if (b.dataset.act === "del") qs.splice(i, 1);
        if (b.dataset.act === "up" && i > 0) [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
        if (b.dataset.act === "dn" && i < qs.length - 1) [qs[i + 1], qs[i]] = [qs[i], qs[i + 1]];
        draw(); };
      list.onchange = e => { if (e.target.dataset.f !== "type") return; sync(); const q = qs[+e.target.closest(".sv-edit").dataset.i]; q.type = e.target.value;
        if (["rank", "single", "multi"].includes(q.type)) q.options ||= []; else delete q.options; draw(); };
      $("#addQ", root).onclick = () => { sync(); const t = $("#newType", root).value; qs.push({ id: qid(), type: t, text: "", required: t !== "text", ...(["rank", "single", "multi"].includes(t) ? { options: [] } : {}) }); draw(); list.lastElementChild?.scrollIntoView({ block: "center" }); };
      $("#tpl", root)?.addEventListener("click", e => { sync(); qs = qs.concat(BARGAIN_TEMPLATE()); e.target.remove(); draw(); if (!$("#st", root).value) $("#st", root).value = "Bargaining priorities survey"; });
      $("#sef", root).onsubmit = async e => {
        e.preventDefault(); sync();
        for (const [i, q] of qs.entries()) {
          if (!q.text.trim()) return toast(`Question ${i + 1} needs wording.`);
          if (q.options && (q.options.length < 2 || q.options.length > 12)) return toast(`Question ${i + 1} needs 2 to 12 choices.`);
          if (q.options && new Set(q.options).size !== q.options.length) return toast(`Question ${i + 1} has a duplicate choice.`);
          q.text = q.text.trim();
        }
        const cl = $("#sc", root).value;
        const newId = await busy(e.submitter, () => api.surveys.save({ id, title: $("#st", root).value.trim(), intro: $("#si", root).value.trim(), questions: qs, closes_at: cl ? new Date(cl).toISOString() : null }));
        toast("Draft saved"); location.hash = "#/surveys/" + newId;
      };
    }
  };
}

function surveySummary(x, rows) {
  return x.questions.map(q => {
    const ans = rows.map(r => r[q.id]).filter(a => a != null && a !== "");
    const n = ans.length;
    if (q.type === "rank") {
      const items = q.options.map(o => { const pos = ans.map(a => a.indexOf(o) + 1).filter(p => p > 0);
        return { o, avg: pos.length ? pos.reduce((a, b) => a + b, 0) / pos.length : 0, first: ans.filter(a => a[0] === o).length }; }).sort((a, b) => a.avg - b.avg);
      return { q, n, items };
    }
    if (q.type === "single" || q.type === "multi") {
      const items = q.options.map(o => ({ o, c: ans.filter(a => q.type === "single" ? a === o : a.includes(o)).length })).sort((a, b) => b.c - a.c);
      return { q, n, items };
    }
    if (q.type === "scale") {
      const dist = [1, 2, 3, 4, 5].map(v => ans.filter(a => a === v).length);
      return { q, n, dist, avg: n ? ans.reduce((a, b) => a + b, 0) / n : 0 };
    }
    const t = ans.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    return { q, n, texts: t };
  });
}
function surveyText(x, sum, c) {
  const pct = c.eligible ? Math.round(100 * c.answered / c.eligible) : 0;
  const parts = sum.filter(s => s.q.type !== "text").map((s, i) => {
    let body;
    if (s.q.type === "rank") body = s.items.map((it, k) => `${k + 1}. ${it.o} (average rank ${it.avg.toFixed(1)})`).join("\n");
    else if (s.q.type === "scale") body = `Average ${s.avg.toFixed(1)} out of 5 (${s.n} answers)`;
    else body = s.items.map(it => `• ${it.o}: ${it.c} (${s.n ? Math.round(100 * it.c / s.n) : 0}%)`).join("\n");
    return `${s.q.text}\n${body}`;
  });
  return `Results of "${x.title}". ${c.answered} of ${c.eligible} members answered (${pct}%). Answers were anonymous.\n\n${parts.join("\n\n")}\n\nThank you to everyone who took part.`;
}

async function viewSurveyResults(id) {
  if (!isBoard()) return { title: "Results", back: true, body: html`<div class="err">Results are for board members.</div>` };
  const [x, rows] = await Promise.all([api.surveys.get(id), api.surveys.responses(id)]);
  if (!x) return { title: "Results", back: true, body: html`<div class="empty">This survey wasn't found.</div>` };
  const c = x.counts || { answered: rows.length, eligible: 0 }, sum = surveySummary(x, rows);
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const block = (s, i) => {
    const head = html`<div class="small muted">${i + 1} · ${Q_TYPES[s.q.type]} · ${s.n} answer${s.n === 1 ? "" : "s"}</div><h3>${s.q.text}</h3>`;
    if (s.q.type === "rank") return html`<div class="card">${head}${s.items.map((it, k) => html`<div class="sv-res"><div class="row"><b class="grow">${k + 1}. ${it.o}</b><span class="small muted">avg rank ${s.n ? it.avg.toFixed(1) : "–"} · #1 for ${it.first}</span></div><div class="bar ${k === 0 && s.n ? "win" : ""}"><span style="width:${s.n ? Math.max(4, 100 * (s.q.options.length + 1 - it.avg) / s.q.options.length) : 0}%"></span></div></div>`)}</div>`;
    if (s.q.type === "scale") return html`<div class="card">${head}<div class="sv-avg"><b>${s.n ? s.avg.toFixed(1) : "–"}</b> <span class="muted">out of 5</span></div>${[5, 4, 3, 2, 1].map(v => html`<div class="sv-res"><div class="row"><span class="grow">${v} · ${SCALE_WORDS[v]}</span><span class="small muted">${s.dist[v - 1]} (${pct(s.dist[v - 1], s.n)}%)</span></div><div class="bar"><span style="width:${pct(s.dist[v - 1], s.n)}%"></span></div></div>`)}</div>`;
    if (s.q.type === "text") return html`<div class="card">${head}${s.texts.length ? s.texts.map(t => html`<div class="sv-quote pre">${t}</div>`) : html`<div class="muted small">No comments.</div>`}<div class="hint">Shown in random order. Comments are never included in posted summaries.</div></div>`;
    return html`<div class="card">${head}${s.items.map((it, k) => html`<div class="sv-res"><div class="row"><span class="grow">${it.o}</span><span class="small muted">${it.c} (${pct(it.c, s.n)}%)</span></div><div class="bar ${k === 0 && it.c ? "win" : ""}"><span style="width:${pct(it.c, s.n)}%"></span></div></div>`)}${s.q.type === "multi" ? html`<div class="hint">Members could pick more than one, so percentages add up to more than 100.</div>` : ""}</div>`;
  };
  return {
    title: "Survey results", back: true,
    body: html`<div class="card"><div class="meta">${surveyBadge(x)}<span class="badge b-closed">Board only</span></div><h2>${x.title}</h2>
        <div class="turnout"><span>${c.answered} of ${c.eligible} members answered</span><span>${pct(c.answered, c.eligible)}%</span></div>
        <div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-primary" id="svPost" ${rows.length ? "" : "disabled"}>Post results summary</button><button class="btn btn-sm btn-ghost" id="svCsv" ${rows.length ? "" : "disabled"}>${I.download} Spreadsheet</button><a class="btn btn-sm btn-ghost" href="#/surveys/${id}">Survey page</a></div></div>
      ${surveyState(x) === "open" ? html`<div class="note small">The survey is still open, so these numbers will change.</div>` : ""}
      ${rows.length ? sum.map(block) : html`<div class="empty">No answers yet.</div>`}`,
    mount(root) {
      $("#svPost", root)?.addEventListener("click", () => newAnnouncement({ heading: "Post survey results", title: "Survey results: " + x.title, body: surveyText(x, sum, c) }));
      $("#svCsv", root)?.addEventListener("click", () => {
        const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const head = x.questions.map(qq => q(qq.text)).join(",");
        const lines = rows.map(r => x.questions.map(qq => { const a = r[qq.id]; return q(Array.isArray(a) ? a.join(qq.type === "rank" ? " > " : "; ") : a); }).join(","));
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [head, ...lines].join("\r\n")], { type: "text/csv" }));
        a.download = (x.title.replace(/[^\w\- ]+/g, "").slice(0, 40) || "survey") + " - answers.csv"; a.click();
      });
    }
  };
}

// =====================================================================
//  2027 BARGAINING PRIORITIES: member suggestions, board approves
// =====================================================================
let bargainMineOpen = false, bargainSort = "agree", bargainTab = "pending";
function bargainCompose() {
  modal(html`<h2>Add a suggestion</h2>
    <div class="small muted">For the 2027 FOPLC contract. Only items in the FOPLC contract can be bargained (health insurance is set by the County). The board reviews every suggestion before it's posted. Other members never see your name; the board does.</div>
    <form id="bgf"><label for="bgb">Your suggestion</label><textarea id="bgb" required minlength="5" maxlength="1000" style="min-height:120px" placeholder="What should the bargaining team ask for, and why?"></textarea>
      <div class="hint">Leave out names or details that could identify you or others.</div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Submit for review</button></div></form>`, (m, close) => {
    $("#bgf", m).onsubmit = async e => {
      e.preventDefault();
      const body = $("#bgb", m).value.trim(); if (body.length < 5) return toast("Please write a little more.");
      await busy(e.submitter, () => api.bargain.submit(body));
      if (C.vapidPublicKey) api.push.notify("bargain", null);
      close(); toast("Thanks! The board will review it before it's posted."); render();
    };
  });
}

function bargainMeter(list, st) {
  if (!st) return "";
  const pct = st.members ? Math.round(100 * st.participants / st.members) : 0;
  const top = list.filter(x => x.agrees > 0).sort((a, b) => b.agrees - a.agrees || a.created_at.localeCompare(b.created_at)).slice(0, 5);
  const max = Math.max(1, ...top.map(x => x.agrees));
  return html`<div class="card bg-meter">
    <h2>What members are saying</h2>
    <div class="bg-tiles">
      <div><b>${st.posted}</b><span>suggestion${st.posted === 1 ? "" : "s"} posted</span></div>
      <div><b>${st.agrees}</b><span>"I agree" tap${st.agrees === 1 ? "" : "s"}</span></div>
      <div><b>${st.participants}</b><span>member${st.participants === 1 ? "" : "s"} taking part</span></div>
    </div>
    <div class="bg-gauge-lbl"><span>Member participation</span><b>${pct}%</b></div>
    <div class="bg-gauge" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Member participation ${pct} percent"><span style="width:${pct}%"></span></div>
    <div class="small muted">${st.participants} of ${st.members} members have suggested or agreed with something.</div>
    <h3 class="bg-top-h">Most supported so far</h3>
    ${top.length ? html`<ol class="bg-top">${top.map((x, i) => html`<li><a href="#bg-${x.id}" data-jumpto="${x.id}" title="${x.agrees} agree: ${x.body}">
        <span class="bg-rank">${i + 1}</span><span class="bg-top-body"><span class="bg-top-txt">${x.body}</span>
        <span class="bg-bar"><span style="width:${Math.max(3, 100 * x.agrees / max)}%"></span></span></span><b class="bg-n">${x.agrees}</b></a></li>`)}</ol>`
      : html`<div class="small muted">No "I agree" taps yet. Read the suggestions below and tap I agree on the ones you support.</div>`}
  </div>`;
}

async function viewBargain() {
  const [list, mine, pend, st] = await Promise.all([api.bargain.list(), api.bargain.mine().catch(() => []), isBoard() ? api.bargain.pendingCount().catch(() => 0) : 0, api.bargain.stats().catch(() => null)]);
  const shown = list.slice().sort((a, b) => bargainSort === "agree" ? (b.agrees - a.agrees) || b.created_at.localeCompare(a.created_at) : b.created_at.localeCompare(a.created_at));
  const stLabel = { pending: html`<span class="badge b-upcoming">Waiting for review</span>`, approved: html`<span class="badge b-open">Posted</span>`, rejected: html`<span class="badge b-closed">Not posted</span>` };
  return {
    title: "2027 Bargaining Priorities", back: true,
    body: html`
      <div class="card bg-hero"><h2>2027 Bargaining Priorities</h2>
        <p class="small">Tell the bargaining team what matters to you. Read what others suggested and tap <b>I agree</b> on the ones you support. The most-supported ideas rise to the top.</p>
        <button class="btn btn-primary btn-block" id="bgAdd">+ Add a suggestion</button>
        <div class="note small" style="margin-top:10px"><b>Only what's in the FOPLC contract can be bargained:</b> wages, hours and overtime, seniority, leaves, vacations, holidays and the other contract articles. <b>Health insurance is set by the County</b> and can't be bargained here.</div>
        <div class="small muted" style="margin-top:8px">${I.shield} Your name is never shown to other members. The board reviews each suggestion before it's posted.</div></div>
      ${isBoard() ? html`<a class="card tap row" href="#/bargain/review" style="gap:10px"><div class="grow"><b>Review suggestions</b><div class="small muted">Board only · approve before members see them</div></div>${pend ? html`<span class="pip badge b-rejected">${pend} waiting</span>` : ""}${I.chev}</a>` : ""}
      ${mine.length ? html`<details class="card" ${bargainMineOpen ? "open" : ""} id="bgMine"><summary><b>My suggestions (${mine.length})</b></summary>
        ${mine.some(x => x.status !== "pending") ? html`<div class="row" style="justify-content:flex-end;margin:6px 0"><button class="btn btn-sm btn-ghost" id="bgClearAll">Clear reviewed</button></div>` : ""}
        ${mine.map(x => html`<div class="bg-mine"><div class="meta">${stLabel[x.status]}</div><div class="pre">${x.body}</div>${x.status === "rejected" && x.review_note ? html`<div class="small muted">Board note: ${x.review_note}</div>` : ""}
          <div style="margin-top:6px">${x.status === "pending" ? html`<button class="btn btn-sm btn-ghost" data-withdraw="${x.id}">Withdraw</button>` : html`<button class="btn btn-sm btn-ghost" data-clear="${x.id}">Clear</button>`}</div></div>`)}
        <div class="hint">Clearing removes it from this list only. A posted suggestion stays posted for members.</div></details>` : ""}
${bargainMeter(list, st)}
      <div class="section-title"><h2>Suggestions (${list.length})</h2></div>
      <div class="seg" style="margin:8px 0"><button data-sort="agree" class="${bargainSort === "agree" ? "on" : ""}">Most agreed</button><button data-sort="new" class="${bargainSort === "new" ? "on" : ""}">Newest</button></div>
      ${shown.length ? shown.map(x => html`<div class="card bg-item" id="bg-${x.id}">${x.mine ? html`<div class="meta"><span class="badge b-open">Yours</span></div>` : ""}
          <div class="pre">${x.body}</div>
          <div class="row" style="margin-top:8px"><span class="small muted grow">${fmtDay(x.created_at)}</span><button class="btn btn-sm ${x.i_agree ? "btn-primary" : "btn-ghost"} bg-agree" data-agree="${x.id}" data-on="${x.i_agree ? 1 : 0}">👍 ${x.i_agree ? "You agree" : "I agree"} · <b>${x.agrees}</b></button></div></div>`)
        : html`<div class="empty">${list.length ? "No suggestions in this topic yet." : "No suggestions posted yet. Be the first to add one."}</div>`}`,
    mount(root) {
      $("#bgAdd", root).onclick = bargainCompose;
      $$("[data-jumpto]", root).forEach(l => l.onclick = e => { e.preventDefault(); const el = $("#bg-" + l.dataset.jumpto, root); if (!el) return; el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); });
      $("#bgMine", root)?.addEventListener("toggle", e => bargainMineOpen = e.target.open);
      $("#bgClearAll", root)?.addEventListener("click", async e => { const n = await busy(e.target, () => api.bargain.clearMine(null)); toast(n ? `Cleared ${n}` : "Nothing to clear"); render(); });
      $$("[data-clear]", root).forEach(b => b.onclick = async () => { await busy(b, () => api.bargain.clearMine(b.dataset.clear)); toast("Cleared from your list"); render(); });
      $$("[data-withdraw]", root).forEach(b => b.onclick = async () => { if (!await confirmBox("Withdraw this suggestion?", "It will be deleted before the board reviews it.", "Withdraw", true)) return; await busy(b, () => api.bargain.withdraw(b.dataset.withdraw)); toast("Withdrawn"); render(); });
      $$("[data-sort]", root).forEach(b => b.onclick = () => { bargainSort = b.dataset.sort; render(); });
      $$("[data-agree]", root).forEach(b => b.onclick = async () => {
        const on = b.dataset.on !== "1";
        const n = await busy(b, () => api.bargain.agree(b.dataset.agree, on));
        b.dataset.on = on ? 1 : 0; b.className = `btn btn-sm ${on ? "btn-primary" : "btn-ghost"} bg-agree`;
        b.innerHTML = `👍 ${on ? "You agree" : "I agree"} · <b>${n}</b>`;
      });
    }
  };
}

async function viewBargainReview() {
  if (!isBoard()) return { title: "Review suggestions", back: true, body: html`<div class="err">Board members only.</div>` };
  const all = await api.bargain.all();
  const by = st => all.filter(x => x.status === st);
  const tabs = [["pending", "Waiting"], ["approved", "Posted"], ["rejected", "Not posted"]];
  const list = by(bargainTab).sort((a, b) => bargainTab === "approved" ? b.agrees - a.agrees : b.created_at.localeCompare(a.created_at));
  return {
    title: "Review suggestions", back: true,
    body: html`
      <div class="note small">Members see posted suggestions <b>without names</b>. Only the board sees who sent each one. You can fix typos or remove identifying details with <b>Edit</b> before posting.</div>
      <div class="seg">${tabs.map(([k, l]) => html`<button data-tab="${k}" class="${bargainTab === k ? "on" : ""}">${l} (${by(k).length})</button>`)}</div>
      ${list.length ? list.map(x => html`<div class="card" data-id="${x.id}">
          <div class="meta">${x.status === "approved" ? html`<span class="badge b-open">👍 ${x.agrees}</span>` : ""}</div>
          <div class="pre">${x.body}</div>
          <div class="small muted" style="margin-top:6px">From ${x.author_id ? nameOf(x.author_id) : "a former member"} · ${fmtDate(x.created_at)}${x.reviewed_by ? ` · reviewed by ${nameOf(x.reviewed_by)}` : ""}</div>
          ${x.review_note ? html`<div class="small muted">Note to member: ${x.review_note}</div>` : ""}
          <div class="btn-row" style="margin-top:8px">
            ${x.status !== "approved" ? html`<button class="btn btn-sm btn-primary" data-act="approved">Approve & post</button>` : ""}
            ${x.status !== "rejected" ? html`<button class="btn btn-sm btn-ghost" data-act="rejected">${x.status === "approved" ? "Take down" : "Don't post"}</button>` : ""}
            <button class="btn btn-sm btn-ghost" data-act="edit">Edit</button>
            <button class="btn btn-sm btn-danger" data-act="del">Delete</button></div></div>`)
        : html`<div class="empty">${{ pending: "Nothing waiting for review.", approved: "No suggestions posted yet.", rejected: "None." }[bargainTab]}</div>`}`,
    mount(root) {
      $$("[data-tab]", root).forEach(b => b.onclick = () => { bargainTab = b.dataset.tab; render(); });
      $$("[data-act]", root).forEach(b => b.onclick = async () => {
        const id = b.closest("[data-id]").dataset.id, x = all.find(y => y.id === id), act = b.dataset.act;
        if (act === "approved") { await busy(b, () => api.bargain.review(id, { status: "approved", review_note: null })); toast("Posted for members"); return render(); }
        if (act === "rejected") return modal(html`<h2>${x.status === "approved" ? "Take down" : "Don't post"} this suggestion?</h2>
            <label for="rn">Note to the member <span class="muted">(optional, they'll see it)</span></label><input id="rn" maxlength="300" placeholder="e.g. Already covered by another suggestion">
            <div class="btn-row"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="rok">Confirm</button></div>`, (m, close) => {
            $("#rok", m).onclick = async e => { await busy(e.target, () => api.bargain.review(id, { status: "rejected", review_note: $("#rn", m).value.trim() || null })); close(); toast("Not posted"); render(); };
          });
        if (act === "edit") return modal(html`<h2>Edit suggestion</h2>
            <label for="eb">Wording</label><textarea id="eb" maxlength="1000" style="min-height:120px">${x.body}</textarea>
            <div class="btn-row"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="eok">Save</button></div>`, (m, close) => {
            $("#eok", m).onclick = async e => { const body = $("#eb", m).value.trim(); if (body.length < 5) return toast("Too short.");
              await busy(e.target, () => api.bargain.review(id, { body })); close(); toast("Saved"); render(); };
          });
        if (act === "del" && await confirmBox("Delete this suggestion?", "It and its 'I agree' count are permanently removed.", "Delete", true)) { await busy(b, () => api.bargain.remove(id)); toast("Deleted"); render(); }
      });
    }
  };
}

async function viewVotes() {
  const polls = await api.polls.list();
  const group = st => polls.filter(p => p.status === st);
  const card = p => html`<a class="card tap" href="#/votes/${p.id}">
      <div class="meta">${statusBadge(p.status)}${p.my_receipt ? html`<span class="badge b-open">${I.check} You voted</span>` : p.status === "open" ? html`<span class="badge b-rejected">Your vote needed</span>` : ""}</div>
      <h2>${p.title}</h2>
      <div class="small muted">${p.status === "open" ? `Closes ${fmtDate(p.closed_early_at || p.closes_at)} · in ${until(p.closes_at)}` : p.status === "upcoming" ? `Opens ${fmtDate(p.opens_at)}` : `Closed ${fmtDate(p.closed_early_at || p.closes_at)}`}</div>
      <div class="turnout"><span>${p.turnout} of ${p.eligible} members voted</span><span>${p.eligible ? Math.round(100 * p.turnout / p.eligible) : 0}% turnout</span></div></a>`;
  const sec = (label, list) => list.length ? html`<div class="section-title"><h2>${label}</h2></div>${list.map(card)}` : "";
  return {
    body: html`
      <div class="secret-seal">${I.shield}<div><b>Secret ballot.</b> The app records <i>that</i> you voted, never <i>how</i>. Results are hidden from everyone, including the board, until voting closes. <a href="#/about">How it works</a></div></div>
      ${isAdmin() ? html`<a class="btn btn-primary btn-block" href="#/votes/new">+ Create a new vote</a>` : ""}
      ${polls.length ? html`${sec("Open now", group("open"))}${sec("Coming up", group("upcoming"))}${sec("Past votes", group("closed"))}` : html`<div class="empty">No votes yet. You'll be notified when one opens.</div>`}`
  };
}

const maskEmail = e => { const [u, d] = String(e || "").split("@"); return d ? u.slice(0, 1) + "•••@" + d : "your email"; };
// Plain-text results for an announcement.
function resultsText(p) {
  const res = p.results || [];
  const total = res.reduce((a, b) => a + b, 0), max = Math.max(0, ...res);
  const lines = p.options.map((o, i) => { const n = res[i] || 0; return `${n === max && n > 0 ? "✓ " : "• "}${o}: ${n} vote${n === 1 ? "" : "s"} (${total ? Math.round(100 * n / total) : 0}%)`; });
  const tie = max > 0 && res.filter(n => n === max).length > 1;
  const lead = !total ? "No ballots were cast." : tie ? "The vote ended in a tie." : `"${p.options[res.indexOf(max)]}" received the most votes.`;
  const pct = p.eligible ? Math.round(100 * p.turnout / p.eligible) : 0;
  return `Voting on "${p.title}" has closed. ${lead}\n\n${lines.join("\n")}\n\nBallots cast: ${total}\nTurnout: ${p.turnout} of ${p.eligible} members (${pct}%)\nVoting closed ${fmtDate(p.closed_early_at || p.closes_at)}.\n\nFull results are in the app under Votes. Ballots are secret: no one can see how any member voted.`;
}
async function viewPoll(id) {
  const [polls, settings] = await Promise.all([api.polls.list(), api.ask.settings().catch(() => ({}))]);
  const needLink = settings.vote_email_link === true && !api.voteLink.fresh();
  const p = polls.find(x => x.id === id);
  if (!p) return { title: "Vote", back: true, body: html`<div class="empty">This vote wasn't found.</div>` };
  let body;
  const tl = html`<div class="small muted" style="margin:6px 0 12px">Opens ${fmtDate(p.opens_at)}<br>${p.closed_early_at ? `Closed early ${fmtDate(p.closed_early_at)}` : `Closes ${fmtDate(p.closes_at)}`}</div>`;
  const resTitle = "Vote results: " + p.title;
  const posted = p.status === "closed" && isBoard() && (await api.announcements.list().catch(() => [])).some(a => a.title === resTitle);
  if (p.status === "closed") {
    const total = (p.results || []).reduce((a, b) => a + b, 0);
    const max = Math.max(...(p.results || [0]));
    body = html`<div class="section-title"><h2>Final results</h2></div>
      <div class="card">${p.options.map((o, i) => { const n = p.results?.[i] || 0; const pct = total ? Math.round(100 * n / total) : 0;
        return html`<div class="result"><div class="lbl"><span>${o}${n === max && n > 0 ? " ✓" : ""}</span><span>${n} · ${pct}%</span></div><div class="bar ${n === max && n > 0 ? "win" : ""}"><span style="width:${pct}%"></span></div></div>`; })}
      <div class="turnout"><span>${total} ballots cast</span><span>${p.turnout} of ${p.eligible} members (${p.eligible ? Math.round(100 * p.turnout / p.eligible) : 0}%)</span></div></div>
      ${p.my_receipt ? html`<p class="small muted center">You voted · receipt <span class="receipt">${p.my_receipt}</span></p>` : ""}
      ${isBoard() ? (posted ? html`<p class="small muted center">${I.check} Results were posted to Announcements.</p>`
        : html`<button class="btn btn-gold btn-block" id="postRes" style="margin-top:10px">📣 Post results to Announcements</button>`) : ""}`;
  } else if (p.status === "upcoming") {
    body = html`<div class="card center"><p><b>Voting opens ${fmtDate(p.opens_at)}</b></p><p class="muted small">Choices: ${p.options.join(" · ")}</p></div>`;
  } else if (p.my_receipt) {
    body = html`<div class="card center"><div style="font-size:42px">🗳️</div><h2>Your ballot is in</h2><p class="muted">Your vote was counted. Nobody can see how you voted. Results appear here when voting closes ${fmtDate(p.closes_at)}.</p>
      <p class="small muted">Your receipt</p><div class="receipt">${p.my_receipt}</div></div>`;
  } else if (needLink) {
    body = html`<div class="card center" id="vl"><div style="font-size:42px">✉️</div><h2>Get your voting link</h2>
      <p class="muted">For security, you vote from a one-time link we email you. That proves it's really you, even if someone else knows your password.</p>
      <button class="btn btn-gold btn-block" id="sendLink">Email me my voting link</button>
      <p class="small muted" style="margin-top:10px">The link works for 30 minutes and only for you. Don't forward it.</p></div>`;
  } else {
    const until = api.voteLink.expiresAt();
    body = html`${settings.vote_email_link === true && until ? html`<p class="small muted center">${I.check} Voting link verified · works until ${until.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>` : ""}
      <form class="card" id="vf"><h3>Your choice</h3>
      ${p.options.map((o, i) => html`<label class="option"><input type="radio" name="opt" value="${i}" required> ${o}</label>`)}
      <div class="secret-seal">${I.lock}<div>Your choice is added to the count anonymously. Once you submit, it can't be changed.</div></div>
      <button class="btn btn-gold btn-block">Submit secret ballot</button></form>`;
  }
  return {
    title: "Vote", back: true,
    body: html`<div class="meta">${statusBadge(p.status)}</div><h1>${p.title}</h1>${tl}
      ${p.description ? html`<div class="card"><div class="body">${text(p.description)}</div></div>` : ""}
      ${body}
      ${p.status !== "closed" ? html`<div class="turnout"><span>${p.turnout} of ${p.eligible} members have voted</span><span>${p.eligible ? Math.round(100 * p.turnout / p.eligible) : 0}%</span></div>` : ""}
      ${isAdmin() ? html`<div class="section-title"><h2>Admin</h2></div><div class="btn-row">
        <button class="btn btn-sm btn-ghost" id="who">Who has voted</button>
        ${p.status !== "closed" ? html`<button class="btn btn-sm btn-ghost" id="closeP">Close voting now</button>` : ""}
        <button class="btn btn-sm btn-danger" id="delP">Delete vote</button></div>
        <p class="hint">The voter list shows names only. Choices are never stored with names.</p>` : ""}`,
    mount(root) {
      $("#postRes", root)?.addEventListener("click", () => newAnnouncement({ heading: "Post vote results", title: resTitle, body: resultsText(p) }));
      $$(".option input", root).forEach(r => r.onchange = () => $$(".option", root).forEach(o => o.classList.toggle("sel", o.contains(r) ? r.checked : false)));
      const vl = $("#vl", root);
      if (vl) {
        const send = async btn => {
          const email = await busy(btn, () => api.voteLink.request(p.id, appUrl() + "?vote=" + encodeURIComponent(p.id)));
          vl.innerHTML = rend(html`<div style="font-size:42px">📬</div><h2>Check your email</h2>
            <p>We sent your voting link to <b>${maskEmail(email)}</b>.</p>
            <p class="muted small">Open the email on this phone or computer and tap <b>Open my ballot</b>. The link works for 30 minutes. Can't find it? Check your spam or junk folder.</p>
            ${isIOS() && isStandalone() ? html`<p class="muted small">On iPhone the link opens in Safari. That's fine: vote there.</p>` : ""}
            ${DEMO ? html`<button class="btn btn-primary btn-block" id="demoOpen">Demo: open the emailed link</button>` : ""}
            <button class="btn btn-ghost btn-block" id="resend" disabled style="margin-top:8px">Send a new link (wait 60s)</button>`);
          const rb = $("#resend", vl); let n = 60;
          const tick = setInterval(() => { n--; if (!rb.isConnected) return clearInterval(tick); if (n <= 0) { clearInterval(tick); rb.disabled = false; rb.textContent = "Send a new link"; } else rb.textContent = `Send a new link (wait ${n}s)`; }, 1000);
          rb.onclick = () => send(rb).catch(() => {});
          $("#demoOpen", vl)?.addEventListener("click", () => { api.voteLink.demoOpen(); toast("Voting link opened"); render(); });
        };
        $("#sendLink", vl).onclick = e => send(e.currentTarget).catch(() => {});
      }
      const vf = $("#vf", root);
      if (vf) vf.onsubmit = async e => {
        e.preventDefault(); const sel = vf.querySelector("input:checked"); if (!sel) return;
        const choice = p.options[+sel.value];
        if (!await confirmBox("Submit your ballot?", `You are voting: “${choice}”. This can't be changed after you submit.`, "Submit ballot")) return;
        const r = await busy(e.submitter, () => api.polls.vote(p.id, +sel.value)).catch(err => { if (/voting link/.test(err.message)) render(); throw err; });
        toast("Ballot recorded · receipt " + r.receipt, 4000); render();
      };
      $("#who", root)?.addEventListener("click", async () => {
        const v = await api.polls.voters(p.id);
        modal(html`<h2>Members who voted (${v.length})</h2><p class="hint">This is a sign-in sheet. It does not show anyone's choice.</p>
          <table class="simple">${v.map(x => html`<tr><td>${x.full_name}</td><td class="muted">${x.badge_number || ""}</td></tr>`)}</table>
          <button class="btn btn-ghost btn-block" style="margin-top:12px" data-close>Close</button>`);
      });
      $("#closeP", root)?.addEventListener("click", async () => { if (await confirmBox("Close voting now?", "Members will no longer be able to vote, and results will be shown to everyone. This is recorded in the audit log.", "Close voting", true)) { await api.polls.close(p.id); render(); } });
      $("#delP", root)?.addEventListener("click", () => modal(html`<h2>Delete this vote?</h2>
          <p><b>${p.title}</b>${p.turnout ? html` · ${p.turnout} ballot${p.turnout === 1 ? "" : "s"} cast` : ""}</p>
          <p>The vote, its ballots and its voter list are removed for everyone. <b>It can't be undone.</b> Use this for test votes; a real vote should be closed, not deleted. The audit log keeps the title and final counts for the record.</p>
          <label for="dc">Type <b>DELETE</b> to confirm</label><input id="dc" autocomplete="off">
          <div class="btn-row" style="margin-top:12px"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger" id="dgo" disabled>Delete vote</button></div>`,
        (md, close) => { const go = $("#dgo", md); $("#dc", md).oninput = ev => go.disabled = ev.target.value.trim().toUpperCase() !== "DELETE";
          go.onclick = async () => { await busy(go, () => api.polls.remove(p.id)); close(); toast("Vote deleted"); location.hash = "#/votes"; }; }));
    }
  };
}

function localInput(d) { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 16); }
async function viewNewPoll() {
  if (!isAdmin()) return { title: "New vote", back: true, body: html`<div class="err">Only administrators can create votes.</div>` };
  const close = new Date(Date.now() + 7 * 864e5); close.setHours(17, 0, 0, 0);
  return {
    title: "New vote", back: true,
    body: html`<form id="f" class="card">
      <label for="t">Motion / question</label><input id="t" maxlength="300" required placeholder="Motion: Approve the 2027 budget">
      <label for="d">Details <span class="muted">(optional)</span></label><textarea id="d" placeholder="Background, who made the motion, where to find documents…"></textarea>
      <label>Choices</label>
      <div class="btn-row" style="margin-bottom:8px"><button type="button" class="btn btn-sm btn-ghost" data-preset="Yes|No|Abstain">Yes / No / Abstain</button><button type="button" class="btn btn-sm btn-ghost" data-preset="Yes|No">Yes / No</button><button type="button" class="btn btn-sm btn-ghost" data-preset="Approve|Reject">Approve / Reject</button></div>
      <textarea id="o" style="min-height:100px" required>Yes\nNo\nAbstain</textarea><div class="hint">One choice per line (2 to 10).</div>
      <label for="op">Voting opens</label><input id="op" type="datetime-local" value="${localInput(new Date())}" required>
      <label for="cl">Voting closes</label><input id="cl" type="datetime-local" value="${localInput(close)}" required>
      <div class="note small">Once published, the wording and choices <b>cannot be edited</b>. This protects the integrity of the vote. Double-check before publishing.</div>
      ${C.vapidPublicKey ? html`<label class="check"><input type="checkbox" id="push" checked> Notify all members when published</label>` : ""}
      <button class="btn btn-primary btn-block">Publish vote</button></form>`,
    mount(root) {
      $$("[data-preset]", root).forEach(b => b.onclick = () => $("#o", root).value = b.dataset.preset.split("|").join("\n"));
      $("#f", root).onsubmit = async e => {
        e.preventDefault();
        const options = $("#o", root).value.split("\n").map(s => s.trim()).filter(Boolean);
        if (options.length < 2 || options.length > 10) return toast("Please enter 2 to 10 choices.");
        const title = $("#t", root).value.trim();
        if (!await confirmBox("Publish this vote?", `“${title}” with choices: ${options.join(", ")}. It can't be edited after publishing.`, "Publish")) return;
        const id = await busy(e.submitter, () => api.polls.create({ title, description: $("#d", root).value.trim(), options,
          opens_at: new Date($("#op", root).value).toISOString(), closes_at: new Date($("#cl", root).value).toISOString() }));
        if ($("#push", root)?.checked) api.push.notify("poll", id);
        toast("Vote published"); location.hash = "#/votes/" + id;
      };
    }
  };
}

// =====================================================================
//  ASK THE BOARD
// =====================================================================
let threadFilter = "waiting";
// Board members a member can write to directly (joined, with an app account).
async function boardRecipients() {
  const list = await api.board.list().catch(() => []);
  return list.filter(b => b.profile_id && b.profile_id !== S.me.id && ["board", "admin"].includes(S.names.get(b.profile_id)?.role ?? "board"));
}
const execBadge = (txt = "🔒 Executive board only") => html`<span class="badge b-exec">${txt}</span>`;
function toLabel(t) {
  if (t.to_exec) return "To: executive board";
  if (!t.to_user) return "To: entire board";
  if (t.to_user === S.me.id) return "To: you";
  const n = S.names.get(t.to_user);
  return "To: " + (n?.full_name || nameOf(t.to_user)) + (n?.title ? " – " + n.title : "");
}
// ---- Board → member messages ----
const dmPeople = (t, max = 3) => {
  const ids = t.people || [];
  if (t.sender_id !== S.me.id) { const w = S.names.get(t.sender_id); return html`From <b>${nameOf(t.sender_id)}</b>${w?.title ? ` · ${w.title}` : ""}${t.mode === "group" ? ` · group of ${ids.length + 1}` : ""}`; }
  const names = ids.slice(0, max).map(nameOf).join(", ");
  return html`To ${names}${ids.length > max ? ` and ${ids.length - max} more` : ""}${t.mode === "group" ? " · group" : ""}`;
};
async function viewInbox() {
  const list = await api.dm.list();
  return {
    title: "Direct messages", back: true,
    body: html`${isBoard() ? html`<a class="btn btn-primary btn-block" href="#/inbox/new" style="margin-bottom:12px">${I.mail} Send a message to a Member</a>` : ""}
      ${list.length ? html`<div class="card list">${list.map(t => html`<a class="item" href="#/inbox/${t.id}">
          <div class="grow"><div style="font-weight:700">${t.unread ? html`<span class="dot-new"></span> ` : ""}${t.subject}</div>
          <div class="small muted">${dmPeople(t)} · ${ago(t.last_activity_at)}</div></div>
          ${t.unread ? html`<span class="badge b-gold">New</span>` : ""}${I.chev}</a>`)}</div>`
        : html`<div class="empty">${isBoard() ? "No direct messages yet." : "No messages from the board yet."}</div>`}`
  };
}
async function viewDm(id) {
  const t = await api.dm.get(id);
  if (!t) return { title: "Message", back: true, body: html`<div class="empty">Conversation not found.</div>` };
  api.dm.markRead(id).catch(() => {});
  const others = t.people.filter(p => p.user_id !== S.me.id).map(p => p.user_id);
  const iSent = t.sender_id === S.me.id;
  let lastDay = "";
  const bubble = m => {
    const mine = m.author_id === S.me.id, day = new Date(m.created_at).toDateString();
    const sep = day !== lastDay ? html`<div class="bc-day">${day === new Date().toDateString() ? "Today" : fmtDay(m.created_at)}</div>` : ""; lastDay = day;
    const who = S.names.get(m.author_id);
    return html`${sep}<div class="bc-msg ${mine ? "mine" : ""}">${mine ? "" : photoOf(who?.avatar_path, who?.full_name || nameOf(m.author_id), 32)}
      <div class="bc-bubble">${mine ? "" : html`<div class="bc-who">${nameOf(m.author_id)}${who?.title ? html` <span class="muted">· ${who.title}</span>` : ""}</div>`}
        <div class="body">${text(m.body)}</div>
        <div class="bc-meta">${new Date(m.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</div></div></div>`;
  };
  const who = t.mode === "group"
    ? html`<b>Group conversation.</b> Everyone listed sees every reply: ${[t.sender_id, ...others.filter(x => x !== t.sender_id)].map(nameOf).join(", ")}.`
    : iSent ? html`<b>Private.</b> Only you and ${nameOf(others[0])} can see this conversation.`
            : html`<b>Private.</b> Only you and ${nameOf(t.sender_id)} can see this. Your reply goes only to them.`;
  return {
    title: "Direct message", back: true,
    body: html`<h1 style="margin:0 0 6px;font-size:1.25rem">${t.subject}</h1>
      <div class="secret-seal" style="margin-bottom:10px">${I.lock}<div>${who}</div></div>
      <div class="bc-thread">${t.messages.map(bubble)}</div>
      <form class="card bc-compose" id="dmf"><textarea id="dmb" required maxlength="5000" rows="3" placeholder="${iSent ? "Write a reply…" : `Reply to ${firstName(S.names.get(t.sender_id) || {}) || "the board"}…`}"></textarea>
        <button class="btn btn-primary btn-block" style="margin-top:8px">Send</button></form>`,
    mount(root) {
      $$(".bc-msg", root).pop()?.scrollIntoView({ block: "end" });
      $("#dmf", root).onsubmit = async e => {
        e.preventDefault(); const body = $("#dmb", root).value.trim(); if (!body) return;
        const mid = await busy(e.submitter, () => api.dm.reply(id, body)); api.push.notify("dm_reply", mid); render();
      };
    }
  };
}
async function viewDmNew() {
  if (!isBoard()) return { title: "Send a message", back: true, body: html`<div class="empty">Board members only.</div>` };
  const people = await api.dm.recipients();
  const picked = new Set(dmPrefill.filter(id => people.some(m => m.id === id))); dmPrefill = [];
  const groups = [["all", "All members"], ["Road Patrol", "Road Patrol"], ["Dispatch", "Dispatch"], ["Sergeant", "Sergeants"]];
  return {
    title: "Send a message to a Member", back: true,
    body: html`<form id="dmn" class="card">
      <label for="dms">Subject</label><input id="dms" required maxlength="200" placeholder="e.g. Your grievance paperwork">
      <label for="dmt" style="margin-top:10px">Message</label><textarea id="dmt" required maxlength="5000" rows="5" placeholder="Write your message…"></textarea>
      <label style="margin-top:14px">To</label>
      <div class="dm-groups">${groups.map(([k, l]) => html`<button type="button" class="chip" data-g="${k}">+ ${l}</button>`)}<button type="button" class="chip" data-g="none">Clear</button></div>
      <input id="dmq" type="search" placeholder="Type a name to add someone" autocomplete="off" style="margin-top:8px">
      <div id="dmres" class="dm-res"></div>
      <div class="small" id="dmcount" style="margin-top:8px">No one picked yet.</div>
      <div id="dmchips" class="dm-chips"></div>
      <div id="dmmode" hidden style="margin-top:12px">
        <label>How should it be sent?</label>
        <label class="dm-mode"><input type="radio" name="dmm" value="private" checked><span><b>Private to each person</b><br><span class="small muted">Each person gets their own conversation with you. They don't see who else got it, and their reply comes only to you.</span></span></label>
        <label class="dm-mode"><input type="radio" name="dmm" value="group"><span><b>One group conversation</b><br><span class="small muted">Everyone picked is in one conversation and sees each other's names and replies, like a group text.</span></span></label>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:14px">Send</button>
      <div class="small muted" style="margin-top:8px">Members get a phone notification that says "New message from the board". The message itself doesn't show on their lock screen.</div>
    </form>`,
    mount(root) {
      const byId = new Map(people.map(m => [m.id, m]));
      const esc2 = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      const q = $("#dmq", root);
      const results = () => {
        const t = q.value.trim().toLowerCase(), box = $("#dmres", root);
        if (!t) { box.innerHTML = ""; return; }
        const hits = people.filter(m => (m.name + " " + m.full_name).toLowerCase().includes(t)).slice(0, 8);
        box.innerHTML = hits.length ? hits.map(m => `<div class="dm-hit"><span class="grow"><b>${esc2(m.name)}</b>${m.unit ? ` <span class="small muted">${esc2(m.unit)}</span>` : ""}</span>${picked.has(m.id)
          ? `<span class="small muted">Added ✓</span>` : `<button type="button" class="btn btn-sm btn-primary dm-add" data-add="${m.id}" aria-label="Add ${esc2(m.name)}">+</button>`}</div>`).join("")
          : `<div class="small muted" style="padding:8px 4px">No member matches "${esc2(q.value.trim())}".</div>`;
        $$("[data-add]", box).forEach(b => b.onclick = () => { picked.add(b.dataset.add); q.value = ""; results(); sync(); q.focus(); });
      };
      const sync = () => {
        const n = picked.size;
        $("#dmcount", root).textContent = n ? `${n} ${n === 1 ? "person" : "people"} added` : "No one picked yet.";
        const chips = [...picked].map(id => byId.get(id)).filter(Boolean);
        $("#dmchips", root).innerHTML = chips.length > 40
          ? `<span class="small muted">${chips.length} people. Tap Clear to start over.</span>`
          : chips.map(m => `<span class="dm-chip">${esc2(m.name)}<button type="button" data-rm="${m.id}" aria-label="Remove ${esc2(m.name)}">×</button></span>`).join("");
        $$("[data-rm]", root).forEach(b => b.onclick = () => { picked.delete(b.dataset.rm); sync(); results(); });
        $("#dmmode", root).hidden = n < 2;
      };
      q.oninput = results;
      q.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#dmres [data-add]", root)?.click(); } };
      $$("[data-g]", root).forEach(b => b.onclick = () => {
        const g = b.dataset.g;
        if (g === "none") picked.clear();
        else people.filter(m => g === "all" || m.unit === g).forEach(m => picked.add(m.id));
        sync(); results();
      });
      $("#dmn", root).onsubmit = async e => {
        e.preventDefault();
        const subject = $("#dms", root).value.trim(), body = $("#dmt", root).value.trim();
        if (!picked.size) return toast("Pick at least one member.");
        const mode = picked.size > 1 ? $("[name=dmm]:checked", root).value : "private";
        if (picked.size > 1 && !(await confirmBox(`Send to ${picked.size} people?`, mode === "group" ? "They'll all be in one conversation and see each other's replies." : "Each person gets their own private conversation with you.", "Send"))) return;
        const batch = await busy(e.submitter, () => api.dm.send(subject, body, [...picked], mode));
        api.push.notify("dm_new", batch); toast("Message sent"); location.hash = "#/inbox";
      };
      sync();
    }
  };
}
// ---- One Messages page: member questions to the board + direct messages ----
let msgFilter = "", msgQuery = "", msgHits = null;
let dmPrefill = [];
document.addEventListener("click", e => {
  const a = e.target.closest("[data-dmto]"); if (a) { dmPrefill = [a.dataset.dmto]; document.querySelectorAll(".modal-wrap").forEach(w => w.remove()); }
  const b = e.target.closest("[data-msgboard]"); if (b) { e.preventDefault(); newBoardMessage("", b.dataset.msgboard); }
});
// Message / Call / Text / Email buttons for a person.
const contactBtns = (p, msg) => html`<div class="contact-row">${msg || ""}
  ${p.phone ? html`<a class="btn btn-sm btn-ghost" href="tel:${String(p.phone).replace(/[^\d+]/g, "")}">${I.phone} Call</a><a class="btn btn-sm btn-ghost" href="sms:${String(p.phone).replace(/[^\d+]/g, "")}">💬 Text</a>` : ""}
  ${p.email ? html`<a class="btn btn-sm btn-ghost" href="mailto:${p.email}">${I.mail} Email</a>` : ""}</div>`;
async function viewMessages() {
  const B = isBoard();
  const [threads, dms] = await Promise.all([api.threads.list(), api.dm.list().catch(() => [])]);
  const seenAt = id => +localStorage.getItem("thrSeen:" + id) || 0;
  const items = [
    ...threads.map(t => {
      const needs = B && t.awaiting_board && t.status === "open" && t.member_id !== S.me.id;
      const replied = !B || t.member_id === S.me.id ? !t.awaiting_board && t.status === "open" && new Date(t.last_activity_at) > seenAt(t.id) && new Date(t.last_activity_at) - new Date(t.created_at) > 1000 : false;
      const to = t.to_exec ? execBadge("🔒 Executive board") : t.to_user ? html`<span class="msg-tag">To ${nameOf(t.to_user)}</span>` : html`<span class="msg-tag">📨 To the board</span>`;
      return { kind: "board", id: t.id, href: "#/board/" + t.id, subject: t.subject, at: t.last_activity_at, needs, unread: replied, closed: t.status === "closed",
        mine: t.member_id === S.me.id || t.to_user === S.me.id,
        tag: to, who: B && t.member_id !== S.me.id ? html`From <b>${nameOf(t.member_id)}</b>` : html`You wrote`, search: [t.subject, nameOf(t.member_id)].join(" ") };
    }),
    ...dms.map(t => ({ kind: "dm", id: t.id, href: "#/inbox/" + t.id, subject: t.subject, at: t.last_activity_at, needs: t.unread, unread: t.unread, closed: false,
      mine: true, tag: html`<span class="msg-tag dm">✉️ ${t.mode === "group" ? "Group" : "Direct"}</span>`, who: dmPeople(t),
      search: [t.subject, nameOf(t.sender_id), ...(t.people || []).map(nameOf)].join(" ") }))
  ].sort((a, b) => b.at.localeCompare(a.at));
  if (!msgFilter) msgFilter = B && items.some(x => x.needs) ? "needs" : "all";
  const filters = B ? [["needs", "Needs reply"], ["unread", "Unread"], ["all", "All"], ["mine", "Mine"]] : [["all", "All"], ["unread", "Unread"]];
  const count = k => items.filter(x => k === "needs" ? x.needs : k === "unread" ? x.unread : k === "mine" ? x.mine : true).length;
  const q = msgQuery.trim().toLowerCase();
  let list = items.filter(x => msgFilter === "needs" ? x.needs : msgFilter === "unread" ? x.unread : msgFilter === "mine" ? x.mine : true);
  if (q) list = items.filter(x => x.search.toLowerCase().includes(q) || (msgHits && (x.kind === "dm" ? msgHits.dm : msgHits.board).includes(x.id)));
  return {
    title: "Messages", back: true,
    body: html`<button class="btn btn-primary btn-block" id="newMsg">${I.mail} New message</button>
      <input id="mq" type="search" placeholder="Search old messages, subjects or names" value="${msgQuery}" style="margin-top:12px">
      ${q ? html`<div class="small muted" style="margin:6px 2px">${list.length} result${list.length === 1 ? "" : "s"} for "${msgQuery}"</div>`
          : html`<div class="seg" style="margin-top:10px">${filters.map(([k, l]) => html`<button data-mf="${k}" class="${msgFilter === k ? "on" : ""}">${l}${k !== "all" && count(k) ? ` (${count(k)})` : ""}</button>`)}</div>`}
      ${list.length ? html`<div class="card list">${list.map(x => html`<div class="item msg-item">
          <a class="grow" href="${x.href}" style="color:inherit;text-decoration:none"><div style="font-weight:700">${x.unread || x.needs ? html`<span class="dot-new"></span> ` : ""}${x.subject}</div>
          <div class="small muted">${x.tag} · ${x.who} · ${ago(x.at)}</div></a>
          ${x.needs && x.kind === "board" ? html`<button class="btn btn-sm btn-ghost" data-handled="${x.id}" title="No reply needed">✓ Handled</button>`
            : x.closed ? html`<span class="badge b-closed">Closed</span>` : x.unread ? html`<span class="badge b-gold">New</span>` : ""}</div>`)}</div>`
        : html`<div class="empty">${q ? "Nothing found." : msgFilter === "needs" ? "All caught up. Nothing needs a reply." : msgFilter === "unread" ? "No unread messages." : "No messages yet."}</div>`}
      ${B ? html`<p class="small muted center" style="margin-top:10px">📨 Questions to the board are shared with every board member. ✉️ Direct messages are seen only by the people in them.</p>` : ""}`,
    mount(root) {
      $$("[data-mf]", root).forEach(b => b.onclick = () => { msgFilter = b.dataset.mf; render(); });
      let tmr; const mq = $("#mq", root);
      mq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(async () => {
        msgQuery = mq.value; msgHits = msgQuery.trim().length >= 3 ? await api.searchMessages(msgQuery.trim()).catch(() => null) : null;
        await render(); const n = $("#mq"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 350); };
      $$("[data-handled]", root).forEach(b => b.onclick = async () => { await busy(b, () => api.markHandled(b.dataset.handled)); toast("Marked handled"); render(); });
      $("#newMsg", root).onclick = () => {
        if (!B) return newBoardMessage();
        modal(html`<h2>New message</h2><p class="muted">Who is it for?</p>
          <a class="card tap row" href="#/inbox/new" data-close style="gap:10px"><span style="font-size:1.4rem">✉️</span><div class="grow"><b>One or more members</b><div class="small muted">Private to each person, or a group conversation</div></div>${I.chev}</a>
          <a class="card tap row" href="#/boardchat/new" data-close style="gap:10px"><span style="font-size:1.4rem">💬</span><div class="grow"><b>The board</b><div class="small muted">Starts a Board chat topic</div></div>${I.chev}</a>
          <button class="btn btn-ghost btn-block" data-close>Cancel</button>`, () => {});
      };
    }
  };
}
async function viewThreads() {
  const all = await api.threads.list();
  let list = all;
  if (isBoard()) list = threadFilter === "waiting" ? all.filter(t => t.awaiting_board && t.status === "open") : threadFilter === "mine" ? all.filter(t => t.member_id === S.me.id) : threadFilter === "closed" ? all.filter(t => t.status === "closed") : all;
  return {
    body: html`
${isBoard() ? html`<h1 style="margin:4px 0 10px">Member messages</h1>` : html`<div class="card"><div class="row"><div class="icon-bubble">${I.lock}</div><div class="grow"><b>Private line to the board</b><div class="small muted">Ask a question or raise a concern. Send it to the whole board, the executive board, or one board member by name. Other members can't see your messages.</div></div></div>
      <button class="btn btn-primary btn-block" style="margin-top:12px" id="newT">+ New message to the board</button></div>
      <a class="card tap row" href="#/inbox" style="gap:10px"><span style="font-size:1.3rem">✉️</span><div class="grow"><b>Messages from the board</b><div class="small muted">Messages a board member sent you directly</div></div>${I.chev}</a>`}
      ${isBoard() ? html`<div class="seg">${[["waiting", "Needs reply"], ["all", "All"], ["mine", "My own"], ["closed", "Closed"]].map(([k, l]) => html`<button data-f="${k}" class="${threadFilter === k ? "on" : ""}">${l}</button>`)}</div>` : html`<div class="section-title"><h2>Your conversations</h2></div>`}
      ${list.length ? html`<div class="card list">${list.map(t => html`<a class="item" href="#/board/${t.id}">
          <div class="grow"><div style="font-weight:700">${t.subject}</div>
          <div class="small muted">${isBoard() ? html`${nameOf(t.member_id)} · ` : ""}${t.to_exec ? execBadge("🔒 Executive board") : toLabel(t)} · ${ago(t.last_activity_at)}</div></div>
          ${isBoard() && t.to_user === S.me.id ? html`<span class="badge b-gold">To you</span>` : ""}
          ${t.status === "closed" ? html`<span class="badge b-closed">Closed</span>` : t.awaiting_board ? html`<span class="badge b-pending">${isBoard() ? "Needs reply" : "Sent"}</span>` : html`<span class="badge b-open">${isBoard() ? "Answered" : "New reply"}</span>`}${I.chev}</a>`)}</div>`
        : html`<div class="empty">${isBoard() && threadFilter === "waiting" ? "All caught up. No messages waiting." : "No conversations yet."}</div>`}`,
    mount(root) {
      bindSeg(root);
      $$("[data-f]", root).forEach(b => b.onclick = () => { threadFilter = b.dataset.f; render(); });
      $("#newT", root)?.addEventListener("click", () => newBoardMessage());
    }
  };
}
async function viewThread(id) {
  const { thread: t, messages } = await api.threads.get(id);
  if (!t) return { title: "Message", back: true, body: html`<div class="empty">Conversation not found.</div>` };
  if (t.member_id === S.me.id) localStorage.setItem("thrSeen:" + t.id, String(Date.now()));
  const boardTag = sid => ["board", "admin"].includes(S.names.get(sid)?.role) ? html` <span class="badge b-gold" style="font-size:.6rem">${S.names.get(sid)?.title || "Board"}</span>` : "";
  return {
    title: t.subject, back: true,
    body: html`<div class="meta">${t.status === "closed" ? html`<span class="badge b-closed">Closed</span>` : html`<span class="badge b-open">Open</span>`}${isBoard() ? html`<span>Started by <b>${nameOf(t.member_id)}</b></span>` : ""}${t.to_exec ? execBadge() : html`<span>${I.lock} ${toLabel(t)}</span>`}</div>
      <div class="chat">${messages.map(m => html`<div class="bubble ${m.sender_id === S.me.id ? "mine" : ""}"><div class="who">${m.sender_id === S.me.id ? "You" : nameOf(m.sender_id)}${m.sender_id === S.me.id ? "" : boardTag(m.sender_id)}</div>${text(m.body)}<div class="when">${fmtDate(m.created_at)}</div></div>`)}</div>
      ${t.status === "open" ? html`<form class="composer" id="rf"><textarea id="rb" placeholder="Write a reply…" required></textarea><button class="btn btn-primary btn-sm" style="min-height:44px">Send</button></form>` : html`<p class="center muted small">This conversation is closed.</p>`}
      <div class="center" style="margin-top:14px">${isBoard() && t.awaiting_board && t.status === "open" && t.member_id !== S.me.id ? html`<button class="btn btn-sm btn-ghost" id="hd">✓ Handled, no reply needed</button> ` : ""}<button class="btn btn-sm btn-ghost" id="st">${t.status === "open" ? "Mark as resolved / close" : "Reopen conversation"}</button></div>`,
    mount(root) {
      const f = $("#rf", root);
      if (f) f.onsubmit = async e => {
        e.preventDefault(); await busy(e.submitter, () => api.threads.reply(id, $("#rb", root).value.trim()));
        api.push.notify(t.member_id === S.me.id ? "board_message" : "board_reply", id); render();
      };
      $("#st", root).onclick = async () => { await api.threads.setStatus(id, t.status === "open" ? "closed" : "open"); render(); };
      $("#hd", root)?.addEventListener("click", async e => { await busy(e.target, () => api.markHandled(id)); toast("Marked handled"); render(); });
    }
  };
}

// =====================================================================
//  COMMUNITY (moderated)
// =====================================================================
const postBadge = p => p.status === "pending" ? html`<span class="badge b-pending">Awaiting approval</span>` : p.status === "rejected" ? html`<span class="badge b-rejected">Not approved</span>` : "";
async function viewCommunity() {
  const posts = await api.posts.list();
  const top = posts.filter(p => !p.parent_id && (p.status === "approved" || p.author_id === S.me.id));
  const replies = id => posts.filter(p => p.parent_id === id && p.status === "approved").length;
  return {
    body: html`
      <div class="card"><div class="row"><div class="icon-bubble">${I.community}</div><div class="grow"><b>Message Board</b><div class="small muted">Share news and questions with all members. To keep things professional, an administrator reviews each post before it goes live.</div></div></div>
      <button class="btn btn-primary btn-block" style="margin-top:12px" id="newP">+ Write a post</button></div>
      ${isAdmin() && S.counts.mod ? html`<a class="card tap install" href="#/admin/moderation"><b>${S.counts.mod} post(s) waiting for your approval →</b></a>` : ""}
      ${top.length ? top.map(p => html`<a class="card tap" href="#/community/${p.id}">
          <div class="meta"><span>${nameOf(p.author_id)}</span><span>·</span><span>${ago(p.created_at)}</span>${postBadge(p)}</div>
          ${p.title ? html`<h2>${p.title}</h2>` : ""}<div class="body clamp">${plain(p.body)}</div>
          <div class="small muted" style="margin-top:8px">💬 ${replies(p.id)} ${replies(p.id) === 1 ? "reply" : "replies"}</div></a>`)
        : html`<div class="empty">No posts yet. Start the conversation!</div>`}`,
    mount(root) { $("#newP", root).onclick = () => composePost(); }
  };
}
function composePost(parent_id = null) {
  modal(html`<h2>${parent_id ? "Reply" : "New post"}</h2>
    ${isAdmin() ? "" : html`<div class="note small">Your ${parent_id ? "reply" : "post"} will appear after an administrator approves it. Keep it respectful. No confidential case information.</div>`}
    <form id="f">${parent_id ? "" : html`<label for="t">Title</label><input id="t" maxlength="200" required>`}
    <label for="b">Message</label><textarea id="b" required></textarea>
    <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Submit</button></div></form>`,
    (m, close) => $("#f", m).onsubmit = async e => {
      e.preventDefault();
      await busy(e.submitter, () => api.posts.create({ title: $("#t", m)?.value.trim(), body: $("#b", m).value.trim(), parent_id }));
      if (!isAdmin()) api.push.notify("moderation", null);
      close(); toast(isAdmin() ? "Posted" : "Submitted for approval"); render();
    });
}
async function viewPost(id) {
  const posts = await api.posts.list();
  const p = posts.find(x => x.id === id);
  if (!p) return { title: "Post", back: true, body: html`<div class="empty">Post not found.</div>` };
  const reps = posts.filter(x => x.parent_id === id && (x.status === "approved" || x.author_id === S.me.id)).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const del = x => (x.author_id === S.me.id || isAdmin()) ? html`<button class="btn btn-sm btn-ghost" data-del="${x.id}" style="margin-top:8px">Delete</button>` : "";
  return {
    title: "Message Board", back: true,
    body: html`<article class="card"><div class="meta"><span>${nameOf(p.author_id)}</span><span>·</span><span>${fmtDate(p.created_at)}</span>${postBadge(p)}</div>
        ${p.title ? html`<h1>${p.title}</h1>` : ""}<div class="body">${text(p.body)}</div>
        ${p.status === "rejected" && p.reject_reason ? html`<div class="err small">Reason: ${p.reject_reason}</div>` : ""}${del(p)}</article>
      <div class="section-title"><h2>Replies</h2></div>
      ${reps.map(r => html`<div class="card"><div class="meta"><span>${nameOf(r.author_id)}</span><span>·</span><span>${ago(r.created_at)}</span>${postBadge(r)}</div><div class="body">${text(r.body)}</div>${del(r)}</div>`)}
      ${p.status === "approved" ? html`<button class="btn btn-ghost btn-block" id="rep">Write a reply</button>` : ""}`,
    mount(root) {
      $("#rep", root)?.addEventListener("click", () => composePost(id));
      $$("[data-del]", root).forEach(b => b.onclick = async () => { if (await confirmBox("Delete this?", "It will be removed for everyone.", "Delete", true)) { await api.posts.remove(b.dataset.del); b.dataset.del === id ? location.hash = "#/community" : render(); } });
    }
  };
}

// =====================================================================
//  ASK THE CONTRACT (AI answers from CBA, HR Manual, KCSO policy, By-Laws, seniority lists)
// =====================================================================
const bindSeg = root => $$("[data-go]", root).forEach(b => b.onclick = () => location.hash = b.dataset.go);
const SRC_LABEL = { CBA: "Contract", HR: "County HR Manual", KCSO: "KCSO Policy", Bylaws: "Union By-Laws", Seniority: "Seniority list" };
const SOURCES = Object.keys(SRC_LABEL);
const docTotal = (c) => SOURCES.reduce((n, k) => n + (c[k] || 0), 0);
// Safe mini-Markdown for answers: escape first, then format.


let askLogQuery = "";
async function viewAskSetup() {
  if (!isAdmin()) return adminOnly("Documents");
  const [counts, settings] = await Promise.all([api.ask.counts(), api.ask.settings()]);
  const total = docTotal(counts);
  return {
    title: "Documents", back: true,
    body: html`<p class="muted" style="margin-top:0">Everything members see under <b>Documents</b> is managed here.</p>
      <div class="card"><h2>1. Uploaded files</h2>
        <p class="small muted">Meeting minutes, signed letters, forms and other PDFs. Members see them under Documents → Other files.</p>
        <a class="btn btn-primary btn-block" href="#/docs">Add or remove files</a></div>
      <div class="card"><h2>2. Contract, HR Manual, policy, By-Laws &amp; seniority</h2>
        <p class="small muted">The searchable text behind the readers and the free document search. Only reload it when one of these documents changes.</p>
        <table class="simple"><tr><td>FOPLC contract (CBA)</td><td><b>${counts.CBA || 0}</b> sections</td></tr><tr><td>Kent County HR Manual</td><td><b>${counts.HR || 0}</b> sections</td></tr><tr><td>KCSO Policy &amp; Procedure</td><td><b>${counts.KCSO || 0}</b> sections</td></tr><tr><td>Union By-Laws</td><td><b>${counts.Bylaws || 0}</b> sections</td></tr><tr><td>Seniority lists</td><td><b>${counts.Seniority || 0}</b> sections</td></tr></table>
        <label for="df">${total ? "Replace documents" : "Load documents"}: choose the <i>FOPLC-documents-for-Ask-the-Contract.json</i> file</label>
        <input id="df" type="file" accept=".json,application/json">
        <div class="hint">The text is stored privately in your database. Only signed-in members can read it. Loading again replaces everything.</div>
        <div id="lp"></div><button class="btn btn-primary btn-block" id="ld" style="margin-top:10px">Load documents</button></div>`,
    mount(root) {
      $("#ld", root).onclick = async e => {
        const btn = e.currentTarget;
        const file = $("#df", root).files[0]; if (!file) return toast("Choose the documents file first.");
        let rows;
        try { rows = JSON.parse(await file.text()).filter(r => SOURCES.includes(r.s) && r.x); } catch { return toast("That file couldn't be read. Make sure it's the .json documents file."); }
        if (!rows.length) return toast("No contract, HR, KCSO, By-Laws or seniority sections found in that file.");
        if (total && !await confirmBox("Replace the documents?", `This replaces all ${total} sections with ${rows.length} from the file.`, "Replace")) return;
        btn.disabled = true;
        try {
          for (let i = 0; i < rows.length; i += 150) {
            $("#lp", root).innerHTML = rend(html`<p class="small">Loading… ${Math.min(i + 150, rows.length)} of ${rows.length}</p>`);
            await api.ask.load(rows.slice(i, i + 150), i === 0);
          }
          toast("Documents loaded"); render();
        } catch (err) { btn.disabled = false; $("#lp", root).innerHTML = rend(html`<div class="err">${err.message}</div>`); }
      };
    }
  };
}

// =====================================================================
//  MORE + sub pages
// =====================================================================
function viewMore() {
  const item = (href, icon, label, extra = "") => html`<a class="item" href="${href}"><div class="icon-bubble">${icon}</div><div class="grow">${label}</div>${extra}${I.chev}</a>`;
  return {
    body: html`
      <a class="card row tap" href="#/profile" style="color:inherit;text-decoration:none">${photoOf(S.me.avatar_path, S.me.full_name, 52)}
        <div class="grow"><b>${dispName(S.me)}</b><div class="small muted">${S.me.title || roleLabel(effRole())}${S.me.badge_number ? ` · #${S.me.badge_number}` : ""}</div><div class="small" style="color:var(--gold)">${S.me.avatar_path ? "My profile" : "Add a profile photo"} ›</div></div></a>
      <div class="card list">
        ${item("#/bargain", I.survey, "2027 Bargaining Priorities")}
        ${item("#/decisions", I.vote, html`Board decisions<div class="small muted">What the board voted on between meetings</div>`)}
        ${item("#/about", I.shield, "How voting & privacy work")}
      </div>
      ${isBoard() ? html`<div class="card list">
        ${item("#/surveys", I.survey, html`Surveys<div class="small muted">Anonymous member surveys</div>`)}
        ${isAdmin() ? item("#/admin/alerts", I.bell, html`Not getting alerts<div class="small muted">Members without the app or notifications</div>`) : ""}
      </div>` : ""}
      ${realAdmin() && !DEMO ? html`<div class="card list">${item("#viewas", I.people, html`<b>View app as…</b><div class="small muted">${viewAs() ? "Previewing as " + roleLabel(viewAs()).toLowerCase() : "Preview what members and board members see"}</div>`)}</div>` : ""}
      ${S.secOfficer && !viewAs() ? html`<div class="card list">${item("#/security", I.lock, html`<b>Security monitor</b><div class="small muted">Only you can see this</div>`)}</div>` : ""}
      ${isAdmin() ? html`<div class="card list">${item("#/admin", I.gear, html`<b>Admin panel</b>`, S.counts.mod ? html`<span class="pip badge b-rejected">${S.counts.mod}</span>` : "")}</div>` : ""}
      <div class="card list">
        ${item("#/notifications", I.bell, "Notifications")}
        ${item("#/profile", I.user, "Edit my profile & password")}
        ${isStandalone() ? "" : item("#/install", I.download, "Install the app on your phone")}
        <button class="item" id="so"><div class="icon-bubble">${I.out}</div><div class="grow">Sign out</div></button>
      </div>
      <p class="center small muted">${C.appName} · ${DEMO ? "Demo" : "Secure connection"}</p>`,
    mount(root) { $$('a[href="#viewas"]', root).forEach(a => a.onclick = e => { e.preventDefault(); viewAsDialog(); });
      $("#so", root).onclick = async () => { await unsubscribePush(); await api.signOut(); location.hash = "#/home"; }; }
  };
}

function viewCard() {
  return {
    title: "Member card", back: true,
    body: html`<div class="idcard"><div class="row">${I.logo}<div><div style="font-weight:800">${C.shortName}</div><div class="small" style="opacity:.8">${C.unitName}</div></div></div>
      <div class="row" style="gap:14px;align-items:center;margin-top:12px">${photoOf(S.me.avatar_path, S.me.full_name, 76, "card-photo")}<div class="grow" style="min-width:0">
      <div class="name" style="margin-top:0">${S.me.full_name}</div>${S.me.preferred_name ? html`<div class="small" style="opacity:.85">Goes by ${S.me.preferred_name}</div>` : ""}<div style="opacity:.85">${S.me.title || roleLabel(S.me.role)}</div></div></div>
      <div class="grid"><div>Badge / ID<b>${S.me.badge_number || "—"}</b></div><div>Seniority date<b>${S.me.seniority_date ? fmtDate0(S.me.seniority_date) : html`<a href="#/profile" style="color:inherit">Add yours</a>`}</b></div></div>
      <div class="live"><span class="pulse"></span><span>Active member · <span id="clock"></span></span></div></div>
      <p class="hint center" style="margin-top:12px">The live clock shows this is the real app, not a screenshot.</p>
      <div class="card retire-card" id="retire"></div>`,
    mount(root) { const c = $("#clock", root); const tick = () => { if (!document.body.contains(c)) return clearInterval(t); c.textContent = new Date().toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }); }; const t = setInterval(tick, 1000); tick(); mountRetire(root); }
  };
}

// Countdown to retirement on the member card. Default: 25 years from the member's seniority
// date (CBA §12.6). A member can set their own planned date; it's saved only on their phone.
function retireTarget() {
  const own = localStorage.getItem("retireDate:" + S.me.id);
  const base = own || (S.me.seniority_date ? String(S.me.seniority_date).slice(0, 10) : "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(base)) return null;
  const [y, m, d] = base.split("-").map(Number);
  if (own) return { date: new Date(y, m - 1, d), own: true, iso: base };
  // CBA §12.6: 25 years of service; hired 2015 or later must also be 50, whichever comes later.
  let date = new Date(y + 25, m - 1, d), why = "25 years from your seniority date (CBA §12.6)", age = false;
  const b = S.me.birth_date && /^\d{4}-\d{2}-\d{2}$/.test(S.me.birth_date) ? S.me.birth_date.split("-").map(Number) : null;
  if (y >= 2015 && b) { const fifty = new Date(b[0] + 50, b[1] - 1, b[2]); if (fifty > date) { date = fifty; why = "when you turn 50, the later of 25 years of service and age 50 (CBA §12.6)"; } age = true; }
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return { date, own: false, iso, why, post2015: y >= 2015, age };
}
function mountRetire(root) {
  const box = $("#retire", root); if (!box) return;
  const t = retireTarget();
  if (!t) {
    box.innerHTML = rend(html`<div class="retire-head"><b>Countdown to retirement</b><button class="btn btn-sm btn-ghost" id="rtEdit">Set a date</button></div><p class="small muted" style="margin:6px 0 0">Add your seniority date in <a href="#/profile">My profile</a> to count down 25 years automatically, or set your own date.</p>`);
    $("#rtEdit", box).onclick = () => retireDateModal(root, null); return;
  }
  const label = t.date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  box.innerHTML = rend(html`<div class="retire-head"><b>Countdown to retirement</b><button class="btn btn-sm btn-ghost" id="rtEdit">Change date</button></div>
    <div class="retire-big" id="rtBig"></div>
    <div class="retire-clock" id="rtClock"></div>
    <div class="small muted" style="margin-top:8px">${t.own ? html`Your planned date: <b>${label}</b>` : html`<b>${label}</b>: ${t.why}`}</div>
    ${t.own ? "" : html`<div class="small muted" style="margin-top:4px">${t.post2015 && !t.age ? "Hired in 2015 or later? You also need to be age 50. Add your date of birth in My profile. " : ""}This is an estimate. Confirm your date with MERS or County HR.</div>`}`);
  const big = $("#rtBig", box), clk = $("#rtClock", box);
  const tick = () => {
    if (!document.body.contains(box)) return clearInterval(iv);
    const now = new Date();
    if (now >= t.date) { big.innerHTML = rend(html`<span class="retire-done">🎉 You've reached your date</span>`); clk.textContent = ""; return clearInterval(iv); }
    let y = t.date.getFullYear() - now.getFullYear(), mo = t.date.getMonth() - now.getMonth(), d = t.date.getDate() - now.getDate();
    if (d < 0) { mo--; d += new Date(t.date.getFullYear(), t.date.getMonth(), 0).getDate(); }
    if (mo < 0) { y--; mo += 12; }
    const unit = (n, w) => html`<div class="rt-u"><b>${n}</b><span>${w}${n === 1 ? "" : "s"}</span></div>`;
    big.innerHTML = rend(html`${unit(y, "year")}${unit(mo, "month")}${unit(d, "day")}`);
    const ms = t.date - now, days = Math.floor(ms / 864e5), hh = Math.floor(ms / 36e5) % 24, mm = Math.floor(ms / 6e4) % 60, ss = Math.floor(ms / 1e3) % 60;
    const p2 = n => String(n).padStart(2, "0");
    clk.textContent = `${days.toLocaleString()} days  ${p2(hh)}:${p2(mm)}:${p2(ss)}`;
  };
  const iv = setInterval(tick, 1000); tick();
  $("#rtEdit", box).onclick = () => retireDateModal(root, t);
}
function retireDateModal(root, t) {
  modal(html`<h2>Your retirement date</h2>
      <p class="small muted">Pick the day you plan to retire. It's saved only on this phone and no one else sees it.</p>
      <label for="rd">Retirement date</label><input id="rd" type="date" value="${t?.iso || ""}">
      <div class="row" style="gap:8px;margin-top:16px">${t?.own ? html`<button class="btn btn-ghost" id="rdReset">Use 25 years</button>` : ""}<span class="grow"></span><button class="btn btn-primary" id="rdSave">Save</button></div>`,
    (m, close) => {
      $("#rdSave", m).onclick = () => { const v = $("#rd", m).value; if (!v) return toast("Pick a date."); localStorage.setItem("retireDate:" + S.me.id, v); close(); mountRetire(root); };
      $("#rdReset", m)?.addEventListener("click", () => { localStorage.removeItem("retireDate:" + S.me.id); close(); mountRetire(root); });
    });
}

async function viewDocs() {
  const docs = await api.docs.list();
  const cats = [...new Set(docs.map(d => d.category))];
  return {
    title: "Documents", back: true,
    body: html`<div class="lib-search card"><label for="lq" style="margin:0 0 4px"><b>Search all documents</b></label>
        <div class="small muted" style="margin-bottom:8px">Free and instant. Finds the exact wording in the contract, HR Manual, By-Laws and KCSO policy.</div>
        <input id="lq" type="search" placeholder="e.g. overtime, sick time, IA interview" autocomplete="off" value="${sessionStorage.getItem("libq:all") || ""}"></div>
      <div id="lres"></div>
      <div id="lrest"><div class="section-title" style="margin-top:4px"><h2>Read a document</h2></div>
      <div class="card list">${LIB_ORDER.map(k => html`<a class="item" href="#/library/${k}"><div class="icon-bubble">${I.doc}</div><div class="grow"><b>${LIB_NAME[k]}</b>${k === "Seniority" && isBoard() ? html` <span class="badge b-gold">Board can edit</span>` : ""}<div class="small muted">${LIB_NOTE[k]}</div></div>${I.chev}</a>`)}</div>
      ${docs.length || isAdmin() ? html`<div class="section-title"><h2>Other files</h2></div>` : ""}
      ${isAdmin() ? html`<button class="btn btn-primary btn-block" id="add">+ Add document</button>` : ""}
      ${docs.length ? cats.map(c => html`<div class="section-title"><h2>${c}</h2></div><div class="card list">${docs.filter(d => d.category === c).map(d => html`
        <div class="item"><div class="icon-bubble">${I.doc}</div><button class="grow" data-open="${d.id}" style="all:unset;cursor:pointer;flex:1;font-weight:600">${d.title}</button>
        ${isAdmin() ? html`<button class="btn btn-sm btn-ghost" data-rm="${d.id}">Remove</button>` : I.chev}</div>`)}</div>`)
        : isAdmin() ? html`<p class="small muted" style="margin:8px 2px">Upload extra files here, such as meeting minutes or signed letters.</p>` : ""}</div>`,
    mount(root) {
      bindLibSearch(root, "all");
      $$("[data-open]", root).forEach(b => b.onclick = async () => {
        const d = docs.find(x => x.id === b.dataset.open);
        const w = window.open("", "_blank");
        try { const url = await api.docs.open(d); if (w) w.location = url; else location.href = url; } catch (e) { w && w.close(); toast(e.message); }
      });
      $$("[data-rm]", root).forEach(b => b.onclick = async () => { if (await confirmBox("Remove document?", "Members will no longer see it.", "Remove", true)) { await api.docs.remove(docs.find(x => x.id === b.dataset.rm)); render(); } });
      $("#add", root)?.addEventListener("click", () => modal(html`<h2>Add document</h2><form id="f">
          <label for="t">Title</label><input id="t" required placeholder="Collective Bargaining Agreement 2024–2027">
          <label for="c">Category</label><input id="c" list="cats" value="General"><datalist id="cats">${["Contract", "Bylaws", "Minutes", "Financial", "Forms", "General", ...cats].filter((v, i, a) => a.indexOf(v) === i).map(c => html`<option value="${c}">`)}</datalist>
          <label for="file">Upload a file (PDF, Word, image)</label><input id="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg">
          <label for="u">…or paste a link instead</label><input id="u" type="url" placeholder="https://">
          <div class="hint">Files are private to signed-in members.</div>
          <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Add</button></div></form>`,
        (m, close) => $("#f", m).onsubmit = async e => {
          e.preventDefault(); const file = $("#file", m).files[0]; const url = $("#u", m).value.trim();
          if (!file && !url) return toast("Choose a file or paste a link.");
          if (file && file.size > 45 * 1024 * 1024) return toast("That file is too large (max 45 MB).");
          await busy(e.submitter, () => api.docs.add({ title: $("#t", m).value.trim(), category: $("#c", m).value.trim(), file, url }));
          close(); toast("Document added"); render();
        }));
    }
  };
}

function boardInviteMessage(name, code) {
  const first = (name || "").trim().split(" ")[0] || "there";
  const subject = `Your ${C.appName} board member invite`;
  const body = `Hi ${first},\n\nYou've been added as a board member on the ${C.appName}, our union's member app.\n\n` +
    `1. Tap this link to accept: ${inviteLink(code)}\n2. Create your password.\n` +
    `   (If the link doesn't open, go to ${appUrl()}, tap "Join with invite code" and enter: ${code})\n` +
    `3. Your board title is already set. Go to More → My profile and add your phone, contact email and a short note for the Board directory.\n\n` +
    `Tip: add the app to your phone's home screen so you get vote alerts and member messages.\n\n` +
    `This code works once and is just for you.\n\n${S.me.full_name || ""}`;
  return { subject, body };
}
function emailInvite(i, email, phone) {
  const subject = `Your ${C.appName} invite`;
  const body = inviteMessage(i);
  const mail = to => `mailto:${encodeURIComponent(to || "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const sms = to => `sms:${String(to || "").replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(body)}`;
  modal(html`<h2>Send ${i.full_name ? i.full_name + "'s" : "this"} invite</h2>
      <p class="small muted">Their personal link (code <b>${i.code}</b>) works once${i.role === "board" ? " and gives board access" : ""}. They tap it to accept.</p>
      <label for="mp2">Mobile number</label><input id="mp2" type="tel" value="${phone || ""}" placeholder="616-555-0100">
      <a class="btn btn-primary btn-block" id="txt" style="margin-top:10px" href="${sms(phone)}">💬 Text the invite link</a>
      <label for="me2" style="margin-top:14px">Email</label><input id="me2" type="email" value="${email || ""}" placeholder="name@example.com">
      <a class="btn btn-ghost btn-block" id="mail" style="margin-top:10px" href="${mail(email)}">✉️ Email the invite link</a>
      <button class="btn btn-ghost btn-block" id="cp" style="margin-top:8px">Copy the invitation</button>
      <button class="btn btn-ghost btn-block" id="cpl" style="margin-top:8px">Copy just the link</button>
      <button class="btn btn-ghost btn-block" id="qrb" style="margin-top:8px">${I.qr} Show QR code</button>
      <p class="hint">Texting works from your phone. On a computer, use "Copy the invitation" and paste it into a text or email.</p>
      <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`,
    (m, close) => {
      const ip = $("#mp2", m), t = $("#txt", m), ie = $("#me2", m), a = $("#mail", m);
      ip.oninput = () => t.href = sms(ip.value.trim());
      ie.oninput = () => a.href = mail(ie.value.trim());
      t.onclick = e => { if (!ip.value.trim()) { e.preventDefault(); ip.focus(); return toast("Enter their mobile number first."); } toast("Your messages app should open with the invite ready. Press Send there."); };
      a.onclick = () => toast("Your email app should open with the message ready. Press Send there.");
      $("#cp", m).onclick = async () => { await navigator.clipboard.writeText(body); toast("Invitation copied"); };
      $("#cpl", m).onclick = async () => { await navigator.clipboard.writeText(inviteLink(i.code)); toast("Link copied"); };
      $("#qrb", m).onclick = () => { close(); showInviteQr(i, email, phone); };
    });
}
function sendBoardInvite(name, email, code) {
  const { subject, body } = boardInviteMessage(name, code);
  const mailto = `mailto:${encodeURIComponent(email || "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  modal(html`<h2>Send ${name}'s invite</h2>
      <p class="small muted">Their personal code is <b>${code}</b>. It works once and signs them up as a board member with their title already set. After joining, they fill in their own phone and contact info.</p>
      <a class="btn btn-primary btn-block" id="mail" href="${mailto}">✉️ Open email${email ? ` to ${email}` : ""}</a>
      <a class="btn btn-ghost btn-block" style="margin-top:8px" href="sms:?&body=${encodeURIComponent(body)}">💬 Text it instead</a>
      ${navigator.share ? html`<button class="btn btn-ghost btn-block" id="shr" style="margin-top:8px">Share another way (text message…)</button>` : ""}
      <button class="btn btn-ghost btn-block" id="cpy" style="margin-top:8px">Copy the message</button>
      <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`,
    m => {
      $("#shr", m)?.addEventListener("click", () => navigator.share({ title: subject, text: body }).catch(() => {}));
      $("#cpy", m).onclick = async () => { await navigator.clipboard.writeText(`${subject}\n\n${body}`); toast("Invite copied. Paste it into an email or text."); };
    });
}

const titleRank = t => { const i = BOARD_TITLES.findIndex(x => x.toLowerCase() === String(t || "").trim().toLowerCase()); return i < 0 ? BOARD_TITLES.length : i; };
async function viewDirectory() {
  const list = (await api.board.list()).sort((a, b) => (!!a.invite_code - !!b.invite_code) || (titleRank(a.title) - titleRank(b.title)) || ((a.sort_order ?? 100) - (b.sort_order ?? 100)) || String(a.name).localeCompare(String(b.name)));
  const groupOf = b => b.invite_code ? "Invited" : titleRank(b.title) < 4 ? "Executive board" : titleRank(b.title) < BOARD_TITLES.length ? "Trustees" : "Board";
  const mine = list.find(b => b.profile_id && b.profile_id === S.me.id);
  const edit = (e = {}) => modal(html`<h2>${e.id ? "Edit listing" : "Add a listing"}</h2>
      ${e.id ? "" : html`<p class="small muted">For someone who won't use the app. To give a board member their own login, use <b>Invite a board member</b> instead.</p>`}<form id="f">
      <label for="n">Name</label><input id="n" value="${e.name || ""}" required ${e.profile_id ? "disabled" : ""}><label for="t">Title</label>${e.profile_id ? html`<input id="t" value="${e.title || ""}" disabled><div class="hint">Set in Admin → Members & roles.</div>` : titleSelect("t", e.title)}
      <label for="em">Contact email</label><input id="em" type="email" value="${e.email || ""}"><label for="ph">Phone</label><input id="ph" type="tel" value="${e.phone || ""}">
      <label for="no">Note</label><input id="no" maxlength="300" value="${e.note || ""}" placeholder="e.g. Day shift, North Sub. Text first.">
      <label for="so">Order within the same title (1 = top)</label><input id="so" type="number" value="${e.sort_order ?? 100}">
      <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div></form>`,
    (m, close) => $("#f", m).onsubmit = async ev => { ev.preventDefault(); await busy(ev.submitter, () => api.board.save({ id: e.id, name: e.profile_id ? e.name : $("#n", m).value.trim(), title: $("#t", m).value.trim(), email: $("#em", m).value.trim(), phone: $("#ph", m).value.trim(), note: $("#no", m).value.trim(), sort_order: $("#so", m).value })); close(); render(); });
  const invite = () => modal(html`<h2>Invite a board member</h2>
      <p class="small muted">Enter their name and pick their title. The app makes them a personal invite code you can text or email. When they join, their title is already set; they fill in their own phone and contact info.</p>
      <form id="f"><label for="n">Name</label><input id="n" required maxlength="120" autocomplete="off" placeholder="First and last name">
      <label for="ti">Title</label><select id="ti"><option value="">No title yet</option>${BOARD_TITLES.map(t => html`<option>${t}</option>`)}</select>
      <label for="em">Email <span class="muted">(optional)</span></label><input id="em" type="email" autocomplete="off" placeholder="Leave blank to text the invite">
      <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Create invite</button></div></form>`,
    (m, close) => $("#f", m).onsubmit = async ev => {
      ev.preventDefault(); const name = $("#n", m).value.trim(), email = $("#em", m).value.trim(), title = $("#ti", m).value;
      const code = await busy(ev.submitter, () => api.board.invite(name, email, title)); close(); await render(); sendBoardInvite(name, email, code);
    });
  const initials = n => (n || "?").split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return {
    title: "Board directory", back: true,
    body: html`${isAdmin() ? html`<button class="btn btn-primary btn-block" id="inv">+ Invite a board member</button>
        <button class="btn btn-ghost btn-block btn-sm" id="add" style="margin-top:6px">Add a listing without an app account</button>` : ""}
      ${isBoard() && !mine ? html`<a class="card tap" href="#/profile"><b>Add yourself to the directory →</b><div class="small muted">Fill in your title, phone and contact info.</div></a>` : ""}
      ${isBoard() ? "" : html`<p class="small muted" style="margin:12px 2px">For private questions, use <a href="#/board">Message the board</a>. You can send it to the whole board or to one board member.</p>`}
      ${list.map((b, i) => html`${i === 0 || groupOf(list[i - 1]) !== groupOf(b) ? html`<div class="section-title dir-group" style="margin-top:14px"><h2>${groupOf(b)}</h2></div>` : ""}<div class="card"><div class="row">${photoOf(b.profile_id && S.names.get(b.profile_id)?.avatar_path, b.name, 48)}
        <div class="grow"><b>${b.name}</b>${b.invite_code ? html` <span class="badge b-pending">Invited</span>` : ""}
          <div class="small muted">${b.invite_code ? (b.title ? b.title + " · hasn't joined yet" : "Hasn't joined yet") : b.title || "Board member"}</div>
          ${b.note ? html`<div class="small" style="margin-top:4px">${b.note}</div>` : ""}</div>
</div>
        ${b.invite_code || b === mine ? "" : contactBtns(b, b.profile_id ? (isBoard()
          ? html`<a class="btn btn-sm btn-primary" href="#/inbox/new" data-dmto="${b.profile_id}">${I.mail} Message</a>`
          : html`<a class="btn btn-sm btn-primary" href="#" data-msgboard="${b.profile_id}">${I.mail} Message</a>`) : "")}
        ${b === mine ? html`<div class="btn-row" style="margin-top:10px"><a class="btn btn-sm btn-ghost" href="#/profile">Edit my listing</a></div>`
          : isAdmin() ? (b.invite_code
            ? html`<div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-ghost" data-resend="${b.id}">Resend invite</button><button class="btn btn-sm btn-danger" data-cancel="${b.id}">Cancel invite</button></div>`
            : html`<div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-ghost" data-ed="${b.id}">Edit</button>${b.profile_id ? "" : html`<button class="btn btn-sm btn-danger" data-rm="${b.id}">Remove</button>`}</div>`) : ""}</div>`)}
      ${list.length ? "" : html`<div class="empty">No board members listed yet.</div>`}
      ${isAdmin() ? html`<p class="small muted center">Board members with their own login are listed automatically. To take someone off the board, change their role in Admin → Members &amp; roles.</p>` : ""}`,
    mount(root) {
      $("#inv", root)?.addEventListener("click", invite);
      $("#add", root)?.addEventListener("click", () => edit());
      const row = el => list.find(x => x.id === el.dataset.ed || x.id === el.dataset.rm || x.id === el.dataset.resend || x.id === el.dataset.cancel);
      $$("[data-ed]", root).forEach(b => b.onclick = () => edit(row(b)));
      $$("[data-rm]", root).forEach(b => b.onclick = async () => { if (await confirmBox("Remove from directory?", "", "Remove", true)) { await api.board.remove(b.dataset.rm); render(); } });
      $$("[data-resend]", root).forEach(b => b.onclick = async () => { const r = row(b); sendBoardInvite(r.name, await api.board.inviteEmail(r.invite_code), r.invite_code); });
      $$("[data-cancel]", root).forEach(b => b.onclick = async () => {
        const r = row(b);
        if (!await confirmBox(`Cancel ${r.name}'s invite?`, "Their code will stop working and they'll be removed from the directory.", "Cancel invite", true)) return;
        await api.admin.revokeInvite(r.invite_code).catch(() => {}); await api.board.remove(r.id); toast("Invite canceled"); render();
      });
    }
  };
}

function viewAbout() {
  return {
    title: "Voting & privacy", back: true,
    body: html`<div class="card"><h2>${I.shield} How the secret ballot works</h2>
      <ol style="padding-left:20px;margin:0">
        <li>Only verified members (signed up with a one-time invite code) can vote.</li>
        <li>When you vote, the system does two separate things: it checks you off the voter list, and it adds +1 to your choice's count.</li>
        <li><b>Your name and your choice are never saved together.</b> No screen, report, or admin tool can show how a person voted, because that information doesn't exist.</li>
        <li>The system stops anyone from voting twice.</li>
        <li>Results are hidden from everyone, including the board and administrators, until voting closes. That prevents early influence.</li>
        <li>Once a vote is published, its wording and choices can't be edited. Votes with ballots can't be deleted. Every admin action is recorded in a permanent audit log.</li>
        <li>You get a receipt code to confirm your ballot was counted.</li>
        <li>To vote, you open a one-time link sent to the email on your account. That proves it's really you and not someone who learned your password. The link works for 30 minutes.</li>
      </ol></div>
      <div class="card"><h2>${I.lock} Your privacy</h2>
      <ul style="padding-left:20px;margin:0">
        <li>Only signed-in members can see anything in this app.</li>
        <li>Other members see only your name. Your email, phone, and badge number are visible only to board members.</li>
        <li>"Ask the Board" messages are visible only to you and the board.</li>
        <li>Message Board posts are reviewed by an administrator before other members see them.</li>
        <li>No ads. Your information is never sold or shared.</li>
        <li>To protect accounts, the app keeps a security record of sign-ins and app use: the time, the type of device, and the internet (IP) address. It's used only to spot someone using an account that isn't theirs, and it is deleted after about 13 months. It never includes how you voted.</li>
        <li>All data is sent over an encrypted (HTTPS) connection.</li>
      </ul></div>
      <p class="small muted">This app is meant for routine union business such as motions, bylaw votes, and surveys. Officer elections and contract ratification may have extra legal or constitutional requirements. The board may run those through an independent election service.</p>`
  };
}

function viewProfile() {
  return {
    title: "My profile", back: true,
    body: html`<div class="card"><h2 style="margin-top:0">Profile photo</h2>
        <div class="row" style="gap:16px;align-items:center">${photoOf(S.me.avatar_path, S.me.full_name, 88)}
          <div class="grow"><p class="small muted" style="margin:0 0 8px">Shown to other members on your member card, in messages and in the Board directory. Use a clear photo of your face.</p>
            <label class="btn btn-primary btn-sm" style="display:inline-flex;margin:0 6px 6px 0;cursor:pointer">${S.me.avatar_path ? "Change photo" : "Add a photo"}<input type="file" id="avf" accept="image/*" hidden></label>
            ${S.me.avatar_path ? html`<button type="button" class="btn btn-ghost btn-sm" id="avx">Remove</button>` : ""}</div></div></div>
      <form class="card" id="pf"><label for="n">Legal name</label><input id="n" value="${S.me.full_name}" required>
        <label for="pn">What do you like to be called? <span class="muted">(optional)</span></label><input id="pn" maxlength="60" value="${S.me.preferred_name || ""}" placeholder="e.g. Bob">
        <div class="hint">Other members will see you as <b id="pnv">${dispName(S.me)}</b>.</div>
        <label for="ph">Mobile phone <span class="muted">(visible to board only)</span></label><input id="ph" value="${S.me.phone || ""}" type="tel" autocomplete="tel" required pattern="[^0-9]*([0-9][^0-9]*){10,15}" title="Enter a 10-digit phone number" placeholder="616-555-0100">
        <label>Email</label><input value="${S.me.email || ""}" disabled><div class="hint">To change your email or badge number, contact an administrator.</div>
        <button class="btn btn-primary btn-block" style="margin-top:14px">Save</button></form>
      ${isBoard() ? html`<form class="card" id="lf"><h2>My Board directory listing</h2><p class="small muted">Members see this in the Board directory.</p><div id="lfx" class="small muted">Loading…</div></form>` : ""}
      <form class="card" id="sf"><h2>Seniority date</h2><p class="small muted">${SEN_HINT} It shows on your member card.</p>
        <input id="sdv" type="date" required value="${S.me.seniority_date || ""}" max="${new Date().toISOString().slice(0, 10)}">
        ${S.me.seniority_check === "differs" ? html`<p class="small" style="color:var(--amber)">This date differs from the seniority list. The board can see this.</p>` : ""}
        <button class="btn btn-ghost btn-block" style="margin-top:12px">Save seniority date</button></form>
      <form class="card" id="bf"><h2>Date of birth</h2><p class="small muted">${DOB_HINT}</p>
        <input id="dobv" type="date" required value="${S.me.birth_date || ""}" max="${dobMax()}" min="1920-01-01">
        <button class="btn btn-ghost btn-block" style="margin-top:12px">Save date of birth</button></form>
      <form class="card" id="pw"><h2>Change password</h2><label for="p1">New password</label><input id="p1" type="password" minlength="8" autocomplete="new-password" required>
        <button class="btn btn-ghost btn-block" style="margin-top:14px">Update password</button></form>`,
    mount(root) {
      $("#avf", root).onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 15e6) return toast("That photo is too large. Try a smaller one.");
        toast("Uploading photo…", 30000);
        try { const blob = await shrinkPhoto(f); await api.avatar.set(blob, S.me.avatar_path); await loadMe(); await loadPhotos(); toast("Photo saved"); render(); }
        catch (err) { toast(err.message || "Upload failed"); }
      };
      $("#avx", root)?.addEventListener("click", async () => {
        if (!await confirmBox("Remove your photo?", "Your initials will show instead.", "Remove", true)) return;
        await api.avatar.set(null, S.me.avatar_path); await loadMe(); toast("Photo removed"); render();
      });
      $("#pf", root).onsubmit = async e => { e.preventDefault(); await busy(e.submitter, () => api.updateMe({ full_name: $("#n", root).value.trim(), preferred_name: $("#pn", root).value.trim(), phone: $("#ph", root).value.trim() })); await loadMe(); toast("Saved"); };
      $("#sf", root).onsubmit = async e => {
        e.preventDefault(); const d = $("#sdv", root).value;
        const st = await busy(e.submitter, () => api.mySeniority(d, false));
        if (!await confirmSeniority(st)) return;
        await busy(e.submitter, () => api.mySeniority(d, true)); await loadMe(); toast("Seniority date saved"); render();
      };
      $("#bf", root).onsubmit = async e => { e.preventDefault(); try { await busy(e.submitter, () => api.setBirthDate($("#dobv", root).value)); await loadMe(); toast("Date of birth saved"); } catch (err) { toast(err.message); } };
      $("#pw", root).onsubmit = async e => { e.preventDefault(); await busy(e.submitter, () => api.updatePassword($("#p1", root).value)); $("#p1", root).value = ""; toast("Password updated"); };
      if (isBoard()) api.board.list().then(list => {
        const l = list.find(b => b.profile_id === S.me.id) || {}; const lf = $("#lf", root); if (!lf) return;
        $("#lfx", root).outerHTML = rend(html`<label>Title</label><div class="small" style="margin:2px 0 4px"><b>${S.me.title || "No title yet"}</b> <span class="muted">· set by an administrator</span></div>
          <label for="lp">Phone <span class="muted">(shown to members)</span></label><input id="lp" type="tel" maxlength="40" value="${l.phone || ""}">
          <label for="le">Contact email <span class="muted">(shown to members)</span></label><input id="le" type="email" maxlength="200" value="${l.email || ""}" placeholder="Can be different from your login email">
          <label for="ln">Short note</label><input id="ln" maxlength="300" value="${l.note || ""}" placeholder="e.g. Day shift, North Sub. Best reached by text.">
          <button class="btn btn-primary btn-block" style="margin-top:14px">Save listing</button>`);
        lf.onsubmit = async e => { e.preventDefault(); await busy(e.submitter, () => api.board.updateMine({ phone: $("#lp", root).value.trim(), email: $("#le", root).value.trim(), note: $("#ln", root).value.trim() })); await loadMe(); toast("Listing saved"); };
      }).catch(() => {});
    }
  };
}

function viewInstall() {
  const ios = isIOS();
  return {
    title: "Install the app", back: true,
    body: html`<div class="card"><p>Installing puts ${C.shortName} on your home screen like any other app. Nothing is downloaded from an app store, and it takes up almost no space.</p>
      ${deferredInstall ? html`<button class="btn btn-gold btn-block" id="inst">Install now</button>` : ""}</div>
      <div class="card"><h2>iPhone / iPad</h2><ol style="padding-left:20px;margin:0">
        <li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow ↑).</li>
        <li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Then open the app from your home screen and sign in.</li></ol>
        ${ios ? "" : ""}</div>
      <div class="card"><h2>Android</h2><ol style="padding-left:20px;margin:0">
        <li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu (top right).</li>
        <li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol></div>
      <div class="note small">After installing, open the app from your home screen and go to <b>More → Notifications</b> to get vote alerts.</div><div style="margin-top:12px">${videoList(false)}</div>`,
    mount(root) { wireVideos(root); $("#inst", root)?.addEventListener("click", async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); }); }
  };
}

// ---------- push notifications ----------
function b64ToBytes(s) { const p = "=".repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function pushState() {
  if (!C.vapidPublicKey) return "not-configured";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return isIOS() && !isStandalone() ? "install-first" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription();
  return sub ? "on" : "off";
}
async function resubscribePush() { try { if (!C.vapidPublicKey || !("serviceWorker" in navigator)) return; const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await api.push.saveSubscription(sub); } catch {} }
async function unsubscribePush() { try { const reg = await navigator.serviceWorker?.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) { await api.push.removeSubscription(sub.endpoint); await sub.unsubscribe(); } } catch {} }
async function enablePush() {
  const perm = await Notification.requestPermission(); if (perm !== "granted") throw new Error("Permission was not granted.");
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.vapidPublicKey) });
  await api.push.saveSubscription(sub);
}

// One-time "Get vote alerts" setup page. Opens by itself when a member isn't set up
// (not on the home screen, or notifications off), at most once every 14 days.
const setupKey = () => "setupSeen:" + (S.me?.id || "");
async function needsSetup() {
  if (DEMO && !localStorage.getItem("demoSetup")) return false;
  if (viewAs()) return false;
  const st = await pushState().catch(() => "unsupported");
  return !isStandalone() || st === "off" || st === "install-first";
}
async function maybeShowSetup() {
  const last = +localStorage.getItem(setupKey()) || 0;
  if (Date.now() - last < 14 * 864e5) return;
  if (!(await needsSetup())) return;
  localStorage.setItem(setupKey(), String(Date.now()));
  location.hash = "#/setup";
}
async function viewSetup() {
  const ios = isIOS(), installed = isStandalone(), st = await pushState().catch(() => "unsupported");
  const pushOn = st === "on", blocked = st === "blocked";
  const step = (n, done, title, body) => html`<div class="su-step ${done ? "done" : ""}"><div class="su-num">${done ? "✓" : n}</div><div class="grow"><b>${title}</b>${done ? html`<div class="small muted">Done</div>` : body}</div></div>`;
  return {
    title: "Get vote alerts", back: true,
    body: html`<div class="su-hero"><div class="su-bell">${I.bell}</div><h1>Don't miss a vote</h1>
        <p>Two quick steps so you get a notice on your phone when a vote opens, the board posts news, or someone answers your message.</p></div>
      ${step(1, installed, "Add the app to your home screen", ios ? html`<ol class="su-list">
          <li>Make sure this is open in <b>Safari</b>.</li>
          <li>Tap <b>Share</b> <span class="su-ico">⬆︎</span> at the bottom of the screen.</li>
          <li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
          <li>Close Safari and open the app from your home screen.</li></ol>`
        : html`${deferredInstall ? html`<button class="btn btn-gold btn-block" id="suInst" style="margin:8px 0">Install the app</button>` : ""}<ol class="su-list">
          <li>Tap the <b>⋮</b> menu at the top right of Chrome.</li>
          <li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li>
          <li>Open the app from your home screen.</li></ol>`)}
      ${step(2, pushOn, "Turn on notifications", blocked
          ? html`<p class="small">Notifications are blocked. Open your phone's <b>Settings → Notifications</b>, find this app${ios ? "" : " (or Chrome)"}, and allow them.</p>`
          : ios && !installed ? html`<p class="small muted">On iPhone this works after step 1. Open the app from your home screen and this page will offer the button.</p>`
          : st === "not-configured" || st === "unsupported" ? html`<p class="small muted">Not available on this browser. Use the app from your home screen.</p>`
          : html`<button class="btn btn-primary btn-block" id="suPush" style="margin-top:8px">Turn on notifications</button><p class="small muted" style="margin:6px 0 0">Tap <b>Allow</b> when your phone asks.</p>`)}
      ${installed && pushOn ? html`<div class="ok center" style="margin-top:14px">🎉 You're all set. You'll get vote alerts on this phone.</div>` : ""}
      <div class="btn-row" style="margin-top:16px"><a class="btn btn-ghost grow" href="#/home">${installed && pushOn ? "Go to Home" : "Remind me later"}</a></div>
      <p class="small muted center" style="margin-top:10px">You can come back any time from <b>More → Notifications</b>.</p>`,
    mount(root) {
      $("#suInst", root)?.addEventListener("click", async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); });
      $("#suPush", root)?.addEventListener("click", e => busy(e.currentTarget, async () => { await enablePush(); toast("Notifications turned on"); render(); }).catch(err => toast(err.message)));
    }
  };
}
async function viewNotifications() {
  const st = await pushState();
  const msg = {
    "not-configured": "Notifications haven't been set up by your administrator yet.",
    "install-first": "On iPhone, notifications only work after you add this app to your home screen. Install it first, then open it from your home screen and come back here.",
    unsupported: "This browser doesn't support notifications. Try installing the app to your home screen, or use Chrome or Safari.",
    blocked: "Notifications are blocked for this app. Turn them on in your phone's Settings → Notifications (or browser site settings), then come back.",
    on: "Notifications are ON for this device.", off: "Notifications are OFF for this device."
  }[st];
  return {
    title: "Notifications", back: true,
    body: html`<div class="card"><div class="row"><div class="icon-bubble">${I.bell}</div><div class="grow"><b>${msg}</b></div></div>
      <p class="small muted" style="margin-top:12px">You'll be notified when a vote opens, the board posts an announcement, or the board replies to your message.</p>
      ${st === "off" ? html`<button class="btn btn-primary btn-block" id="on">Turn on notifications</button>` : ""}
      ${st === "on" ? html`<button class="btn btn-ghost btn-block" id="off">Turn off on this device</button>` : ""}
      ${st === "install-first" ? html`<a class="btn btn-primary btn-block" href="#/install">How to install</a>` : ""}</div>`,
    mount(root) {
      $("#on", root)?.addEventListener("click", e => busy(e.currentTarget, async () => { await enablePush(); toast("Notifications turned on"); render(); }).catch(() => {}));
      $("#off", root)?.addEventListener("click", async () => { await unsubscribePush(); render(); });
    }
  };
}

// =====================================================================
//  HOME TILES, EVENTS, RESOURCES, REPS & PEER SUPPORT, INVITE REQUESTS
// =====================================================================
const tileBtn = (href, icon, label, n = 0) => html`<a class="tile" href="${href}"><span class="tile-icon">${icon}${n > 0 ? html`<span class="pip">${n}</span>` : ""}</span><span class="tile-label">${label}</span></a>`;
const dayKey = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const timeOf = d => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
function eventWhen(e) {
  const day = new Date(e.starts_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  if (e.all_day) return day + " · All day";
  return day + " · " + timeOf(e.starts_at) + (e.ends_at ? "–" + timeOf(e.ends_at) : "");
}
function downloadIcs(e) {
  const z = d => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc2 = v => String(v || "").replace(/[\;,]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const next = k => { const [y, m, d] = k.split("-").map(Number); return dayKey(new Date(y, m - 1, d + 1)); };
  const when = e.all_day ? [`DTSTART;VALUE=DATE:${dayKey(e.starts_at).replace(/-/g, "")}`, `DTEND;VALUE=DATE:${next(dayKey(e.starts_at)).replace(/-/g, "")}`]
    : [`DTSTART:${z(e.starts_at)}`, `DTEND:${z(e.ends_at || new Date(new Date(e.starts_at).getTime() + 36e5))}`];
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KCSO FOPLC//Member Hub//EN", "BEGIN:VEVENT", `UID:${e.id}@member-hub`, `DTSTAMP:${z(new Date())}`, ...when,
    `SUMMARY:${esc2(e.title)}`, e.location ? `LOCATION:${esc2(e.location)}` : "", e.details ? `DESCRIPTION:${esc2(e.details)}` : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = (e.title || "event").replace(/[^\w\- ]+/g, "").slice(0, 40) + ".ics"; a.click();
}
// Step 1 of adding an event: who is it for?
function eventAudience() {
  modal(html`<h2>Who is this event for?</h2><div class="small muted" style="margin-bottom:12px">Pick one. You can change it later with Edit.</div>
    <div class="aud-pick">
      <button class="aud-opt" data-aud="all"><span class="aud-ico">👥</span><span><b>Entire membership</b><span class="small muted">Every member sees it and can be notified</span></span></button>
      <button class="aud-opt" data-aud="board"><span class="aud-ico">🔒</span><span><b>Board only</b><span class="small muted">Only board members and admins see it</span></span></button>
    </div>
    <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button></div>`,
  (m, close) => $$("[data-aud]", m).forEach(b => b.onclick = () => { close(); eventForm({ audience: b.dataset.aud }); }));
}
function eventForm(e = {}) {
  const st = e.starts_at ? new Date(e.starts_at) : null, en = e.ends_at ? new Date(e.ends_at) : null;
  const hm = d => d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "";
  let aud = e.audience || "all";
  modal(html`<h2>${e.id ? "Edit event" : "Add an event"}</h2><form id="f">
    <label>Who is it for?</label><div class="seg" id="eaud"><button type="button" data-a="all" class="${aud === "all" ? "on" : ""}">👥 Entire membership</button><button type="button" data-a="board" class="${aud === "board" ? "on" : ""}">🔒 Board only</button></div>
    <label for="et">Title</label><input id="et" required maxlength="200" value="${e.title || ""}" placeholder="e.g. General membership meeting">
    <label for="ed">Date</label><input id="ed" type="date" required value="${st ? dayKey(st) : ""}">
    <label class="check"><input type="checkbox" id="ea" ${e.all_day ? "checked" : ""}> All day</label>
    <div class="row" id="times" style="gap:10px;${e.all_day ? "display:none" : ""}"><div class="grow"><label for="es">Starts</label><input id="es" type="time" value="${hm(st) || "18:00"}"></div>
      <div class="grow"><label for="ee">Ends <span class="muted">(optional)</span></label><input id="ee" type="time" value="${hm(en)}"></div></div>
    <label for="el">Location</label><input id="el" maxlength="200" value="${e.location || ""}" placeholder="e.g. Training room, Main">
    <label for="ex">Details</label><textarea id="ex" style="min-height:90px">${e.details || ""}</textarea>
    ${e.id ? "" : html`<label class="check"><input type="checkbox" id="en" checked> <span id="enl">Send a notification to ${aud === "board" ? "the board" : "members"}</span></label>`}
    <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div></form>`,
  (m, close) => {
    $("#ea", m).onchange = ev => $("#times", m).style.display = ev.target.checked ? "none" : "";
    $$("#eaud [data-a]", m).forEach(b => b.onclick = () => { aud = b.dataset.a; $$("#eaud [data-a]", m).forEach(x => x.classList.toggle("on", x === b)); const l = $("#enl", m); if (l) l.textContent = "Send a notification to " + (aud === "board" ? "the board" : "members"); });
    $("#f", m).onsubmit = async ev => {
      ev.preventDefault();
      const [y, mo, d] = $("#ed", m).value.split("-").map(Number), all = $("#ea", m).checked;
      const at = t => { const [h, mi] = t.split(":").map(Number); return new Date(y, mo - 1, d, h, mi).toISOString(); };
      const row = { id: e.id, title: $("#et", m).value.trim(), all_day: all, starts_at: all ? new Date(y, mo - 1, d, 12).toISOString() : at($("#es", m).value || "00:00"),
        ends_at: !all && $("#ee", m).value ? at($("#ee", m).value) : null, location: $("#el", m).value.trim() || null, details: $("#ex", m).value.trim() || null, audience: aud };
      if (row.ends_at && row.ends_at < row.starts_at) return toast("The end time is before the start time.");
      await busy(ev.submitter, () => api.events.save(row));
      if (!e.id && $("#en", m)?.checked) { const list = await api.events.list(); const made = list.filter(x => x.title === row.title && x.starts_at === row.starts_at).pop(); if (made) api.push.notify("event", made.id); }
      close(); toast(e.id ? "Event updated" : "Event added"); render();
    };
  });
}
let showPast = false;
async function viewEvents() {
  const all = (await api.events.list()).filter(e => e.audience !== "board" || isBoard());
  const ias = isBoard() ? await api.discipline.upcoming().catch(() => []) : [];
  const cut = Date.now() - 36e5;
  const upcoming = all.filter(e => new Date(e.ends_at || e.starts_at).getTime() >= cut);
  const past = all.filter(e => new Date(e.ends_at || e.starts_at).getTime() < cut).reverse().slice(0, 20);
  const card = e => html`<div class="card"><div class="row" style="gap:12px;align-items:flex-start"><div class="datebox"><b>${new Date(e.starts_at).getDate()}</b><span>${new Date(e.starts_at).toLocaleDateString(undefined, { month: "short" })}</span></div>
    <div class="grow">${e.audience === "board" ? html`<div class="meta"><span class="badge b-closed">${I.lock} Board only</span></div>` : ""}<b>${e.title}</b><div class="small muted">${eventWhen(e)}</div>${e.location ? html`<div class="small">📍 ${e.location}</div>` : ""}
    ${e.details ? html`<div class="body small" style="margin-top:6px">${text(e.details)}</div>` : ""}
    <div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-ghost" data-ics="${e.id}">${I.cal} Add to my calendar</button>
      ${isBoard() ? html`<button class="btn btn-sm btn-ghost" data-edit="${e.id}">Edit</button><button class="btn btn-sm btn-danger" data-del="${e.id}">Delete</button>` : ""}</div></div></div></div>`;
  const iaCard = c => html`<a class="card tap" href="#/discipline/${c.id}"><div class="row" style="gap:12px;align-items:flex-start"><div class="datebox"><b>${new Date(c.interview_at).getDate()}</b><span>${new Date(c.interview_at).toLocaleDateString(undefined, { month: "short" })}</span></div>
    <div class="grow"><div class="meta"><span class="badge b-closed">${I.lock} Board only</span><span class="badge ${c.rep_id || c.rep_name ? "b-open" : "b-rejected"}">${c.rep_name ? "Rep: " + c.rep_name : "Needs a rep"}</span></div>
    <b>IA interview: ${c.member_name}</b><div class="small muted">${iaWhen(c.interview_at)}${c.interview_location ? " · " + c.interview_location : ""}</div>${c.nature ? html`<div class="small">${c.nature}</div>` : ""}</div>${I.chev}</div></a>`;
  const items = [...upcoming.map(e => ({ at: e.starts_at, e })), ...ias.map(c => ({ at: c.interview_at, c }))].sort((a, b) => a.at.localeCompare(b.at));
  let lastMonth = "";
  return {
    title: "Events", back: true,
    body: html`${isBoard() ? html`<button class="btn btn-primary btn-block" id="addE">+ Add an event</button>` : ""}
      ${items.length ? items.map(it => { const mo = new Date(it.at).toLocaleDateString(undefined, { month: "long", year: "numeric" }); const head = mo !== lastMonth ? html`<div class="section-title"><h2>${mo}</h2></div>` : ""; lastMonth = mo; return html`${head}${it.e ? card(it.e) : iaCard(it.c)}`; })
        : html`<div class="empty">No upcoming events.${isBoard() ? " Tap Add an event to post one." : ""}</div>`}
      ${past.length ? html`<button class="btn btn-ghost btn-block btn-sm" id="past" style="margin-top:10px">${showPast ? "Hide" : "Show"} past events</button>${showPast ? past.map(card) : ""}` : ""}`,
    mount(root) {
      $("#addE", root)?.addEventListener("click", () => eventAudience());
      $("#past", root)?.addEventListener("click", () => { showPast = !showPast; render(); });
      $$("[data-ics]", root).forEach(b => b.onclick = () => downloadIcs(all.find(e => e.id === b.dataset.ics)));
      $$("[data-edit]", root).forEach(b => b.onclick = () => eventForm(all.find(e => e.id === b.dataset.edit)));
      $$("[data-del]", root).forEach(b => b.onclick = async () => { const e = all.find(x => x.id === b.dataset.del); if (await confirmBox("Delete this event?", e.title + " will be removed for everyone.", "Delete", true)) { await api.events.remove(e.id); render(); } });
    }
  };
}

const telHref = p => "tel:" + String(p || "").replace(/[^\d+]/g, "");
const smsHref = p => "sms:" + String(p || "").replace(/[^\d+]/g, "");
// ---------- WHAT DO I DO NOW? ----------
// Guide text uses a tiny format: "## Heading", "> Important", "1. Step", "- Bullet", "**bold**",
// and a "say this" card: "!!# Card heading" followed by "!! Statement" lines.
function guideHtml(src) {
  const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?!\w)/g, "$1<i>$2</i>")
    .replace(/\(((?:CBA|KCSO)[^)]*)\)/g, '<span class="cite">($1)</span>');
  const out = []; let list = null;
  const close = () => { if (list === "say") out.push(`</div>`); else if (list) out.push(`</${list}>`); list = null; };
  for (const rawLine of String(src || "").split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    let m;
    if (!line.trim()) { close(); continue; }
    if ((m = line.match(/^!!#\s*(.*)/))) { close(); out.push(`<div class="say-card"><div class="say-head">${inline(m[1])}</div>`); list = "say"; }
    else if ((m = line.match(/^!!\s+(.*)/))) { if (list !== "say") { close(); out.push(`<div class="say-card">`); list = "say"; } out.push(`<div class="say-line">${inline(m[1])}</div>`); }
    else if ((m = line.match(/^##\s+(.*)/))) { close(); out.push(`<h3>${inline(m[1])}</h3>`); }
    else if ((m = line.match(/^>\s?(.*)/))) { close(); out.push(`<div class="guide-callout">${inline(m[1])}</div>`); }
    else if ((m = line.match(/^\d+[.)]\s+(.*)/))) { if (list !== "ol") { close(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^(\s*)[-•]\s+(.*)/))) { if (list !== "ul") { close(); out.push("<ul>"); list = "ul"; } out.push(`<li${m[1].length ? ' class="sub"' : ""}>${inline(m[2])}</li>`); }
    else { close(); out.push(`<p>${inline(line)}</p>`); }
  }
  close();
  return raw(out.join(""));
}
// New message to the whole board or one board member. Used by Messages and by the guides.
async function newBoardMessage(subject = "", toId = "") {
  const people = await boardRecipients(); modal(html`<h2>Message the board</h2><form id="f">
          <label for="to">Send to</label><select id="to"><option value="">Entire board</option><option value="exec">Executive board (President, Vice President, Secretary, Treasurer)</option>${people.map(b => html`<option value="${b.profile_id}" ${b.profile_id === toId ? "selected" : ""}>${b.name}${b.title ? " – " + b.title : ""}</option>`)}</select>
          <p class="small muted" id="toHint" style="margin:6px 0 0">Every board member will see this.</p>
          <label for="s">Subject</label><input id="s" maxlength="200" required placeholder="e.g. Question about shift bid" value="${subject}">
          <label for="b">Message</label><textarea id="b" required></textarea>
          <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Send</button></div></form>`,
        (m, close) => {
          const to = $("#to", m); if (toId) setTimeout(() => to.onchange?.(), 0);
          to.onchange = () => { $("#toHint", m).classList.toggle("exec-note", to.value === "exec"); $("#toHint", m).textContent = to.value === "exec" ? "Only the President, Vice President, Secretary and Treasurer will see this." : to.value ? `Only ${to.selectedOptions[0].textContent.split(" – ")[0]} will see this.` : "Every board member will see this."; };
          $("#f", m).onsubmit = async e => {
            e.preventDefault();
            const id = await busy(e.submitter, () => api.threads.create($("#s", m).value.trim(), $("#b", m).value.trim(), to.value || null));
            api.push.notify("board_message", id); close(); toast(to.value === "exec" ? "Sent to the executive board" : to.value ? "Sent to " + to.selectedOptions[0].textContent.split(" – ")[0] : "Sent to the board"); location.hash = "#/board/" + id;
          };
        });
}
const canSeeGuide = g => g.audience === "exec" ? isExec() : g.audience !== "board" || isBoard();
// How-to videos, recorded from the app's demo mode (sample data only). Served with the app files.
function videoList(boardToo = true) {
  const v = (src, t, sub) => html`<button type="button" class="item vid-item" data-vid="${src}" data-vt="${t}"><div class="icon-bubble vid-ico">▶</div><div class="grow"><b>${t}</b><div class="small muted">${sub}</div></div></button>`;
  return html`<div class="card list">${v("videos/member-guide", "Watch: How to use the app", "3-minute video tour, with narration")}${boardToo && isBoard() ? v("videos/board-guide", "Watch: Board tools", "Board only · 2½-minute video, with narration") : ""}</div>`;
}
function wireVideos(root) {
  $$("[data-vid]", root).forEach(b => b.onclick = () => modal(html`<h2>${b.dataset.vt}</h2>
    <video class="guide-video" controls playsinline autoplay preload="metadata" poster="${b.dataset.vid}.jpg" src="${b.dataset.vid}.mp4"></video>
    <div class="small muted center" style="margin-top:6px">Shown with sample data.</div>
    <div class="btn-row" style="margin-top:10px"><button type="button" class="btn btn-ghost" data-close>Close</button></div>`, () => {}));
}
async function viewGuides() {
  const list = (await api.guides.list()).filter(canSeeGuide);
  return {
    title: "What do I do now?", back: true,
    body: html`${videoList()}${list.length ? html`<div class="card list">${list.map(g => html`<a class="item" href="#/guides/${g.id}"><div class="icon-bubble" style="font-size:20px">${g.icon || "📘"}</div><div class="grow"><b>${g.title}</b>${g.audience === "exec" ? html` <span class="badge b-exec exec-tag">🔒 Executive board only</span>` : g.audience === "board" ? html` <span class="badge b-closed">🔒 Board only</span>` : ""}</div>${I.chev}</a>`)}</div>`
        : html`<div class="empty">No guides yet.</div>`}
      ${isBoard() ? html`<button class="btn btn-primary btn-block" id="addG" style="margin-top:12px">+ Add a guide</button>` : ""}`,
    mount(root) { wireVideos(root); $("#addG", root)?.addEventListener("click", () => guideForm({})); }
  };
}
async function viewGuide(id) {
  const g = await api.guides.get(id);
  if (!g || !canSeeGuide(g)) return { title: "What do I do now?", back: true, body: html`<div class="empty">Guide not found.</div>` };
  return {
    title: g.title, back: true,
    body: html`${isBoard() ? "" : html`<button class="btn btn-gold btn-block ask-board-btn" id="askB">${I.board} Ask the board a question</button>`}
      <article class="card guide">${g.summary ? html`<p class="muted" style="margin-top:0">${g.summary}</p>` : ""}${guideHtml(g.body)}</article>
      <p class="small muted" style="margin:12px 2px">General information, not legal advice. Section numbers refer to our contract (CBA) and KCSO Policy & Procedure; read them under <a href="#/docs">Documents</a>. Last updated ${new Date(g.updated_at).toLocaleDateString()}.</p>
      ${isBoard() ? html`<div class="btn-row"><button class="btn btn-ghost" id="editG">Edit this guide</button>${isAdmin() ? html`<button class="btn btn-danger" id="delG">Delete</button>` : ""}</div>` : ""}`,
    mount(root) {
      $("#askB", root)?.addEventListener("click", () => newBoardMessage("Question about: " + g.title));
      $("#editG", root)?.addEventListener("click", () => guideForm(g));
      $("#delG", root)?.addEventListener("click", async () => {
        if (!await confirmBox("Delete this guide?", "Members will no longer see it.", "Delete", true)) return;
        await api.guides.remove(g.id); toast("Guide deleted"); location.hash = "#/guides";
      });
    }
  };
}
function guideForm(g) {
  modal(html`<h2>${g.id ? "Edit guide" : "Add a guide"}</h2><form id="gf">
      <div class="row" style="gap:10px"><div style="width:22%"><label for="gi">Icon</label><input id="gi" maxlength="4" value="${g.icon || ""}" placeholder="📘"></div>
        <div class="grow"><label for="gt">Title</label><input id="gt" required maxlength="200" value="${g.title || ""}" placeholder="e.g. I was in a crash"></div></div>
      <label for="gs">One-line summary</label><input id="gs" maxlength="300" value="${g.summary || ""}">
      <label for="gb">Guide text</label><textarea id="gb" style="min-height:300px;font-family:ui-monospace,Menlo,monospace;font-size:13px">${g.body || ""}</textarea>
      <p class="hint">Formatting: start a line with <b>##</b> for a heading, <b>&gt;</b> for an important box, <b>1.</b> for numbered steps, <b>-</b> for bullets. Put <b>**two stars**</b> around bold words. For a dark "say this" box, start with <b>!!#</b> and a heading, then <b>!!</b> before each line to say.</p>
      <label for="go">Order in the list (1 = top)</label><input id="go" type="number" min="1" value="${g.sort_order || 100}">
      <label for="gaud">Who can see this guide?</label><select id="gaud"><option value="all">Everyone</option><option value="board" ${g.audience === "board" ? "selected" : ""}>Board members only</option>${isExec() || g.audience === "exec" ? html`<option value="exec" ${g.audience === "exec" ? "selected" : ""}>Executive board only</option>` : ""}</select>
      <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div></form>`,
    (m, close) => $("#gf", m).onsubmit = async e => {
      e.preventDefault();
      const id = await busy(e.submitter, () => api.guides.save({ id: g.id, title: $("#gt", m).value.trim(), summary: $("#gs", m).value.trim(), icon: $("#gi", m).value.trim(), body: $("#gb", m).value, sort_order: $("#go", m).value, audience: $("#gaud", m).value }));
      close(); toast("Guide saved"); if (location.hash === "#/guides/" + id) render(); else location.hash = "#/guides/" + id;
    });
}

const LIB_ORDER = ["CBA", "HR", "Bylaws", "Seniority", "KCSO"];
const LIB_NAME = { CBA: "FOPLC contract (CBA)", HR: "Kent County HR Manual", Bylaws: "Union By-Laws", Seniority: "Seniority lists", KCSO: "KCSO Policy & Procedure" };
const LIB_NOTE = { CBA: "Our collective bargaining agreement", HR: "County personnel rules and benefits", Bylaws: "How the union runs: officers, elections, dues", Seniority: "Road Patrol, Sergeant and Dispatch", KCSO: "Sheriff's Office policy manual" };
const libCache = {};
// Turns the seniority-list text ("#: 1 | Name: Smith,John | Union Date: …") into rows, one list at a time.
function parseSeniority(sections) {
  const lists = new Map();
  for (const sec of sections) {
    const name = (sec.title || sec.citation).replace(/ seniority list/i, "").replace(/^Dispatch class seniority list: /i, "Dispatch: ").replace(/^Dispatch hire-date/i, "Dispatch (hire date)").replace(/^Dispatch class: /i, "Dispatch: ");
    const t = sec.title || sec.citation;
    const L = lists.get(name) || { name, title: t, kind: /^Road/i.test(t) ? "road" : /^Sergeant/i.test(t) ? "sgt" : /^Dispatch hire/i.test(t) ? "hire" : "class", note: "", rows: [] };
    for (const line of (sec.body || "").split("\n")) {
      if (line.startsWith("#: ")) {
        const parts = line.slice(3).split(" | ");
        const row = { rank: parts.shift().trim(), f: {} };
        for (const p of parts) { const i = p.indexOf(": "); if (i > 0) row.f[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 2).trim(); else row.f.name = p.trim(); }
        row.name = (row.f.name || "").replace(/,(?=\S)/, ", ");
        L.rows.push(row);
      } else if (line.trim() && !L.note && !line.toLowerCase().startsWith((sec.title || "").toLowerCase())) L.note = line.trim();
    }
    lists.set(name, L);
  }
  return [...lists.values()];
}
let senList = 0, senTitle = null;
async function viewSeniorityLists() {
  const lists = parseSeniority(libCache.SeniorityFull ||= await api.library.full("Seniority"));
  if (senTitle) { const i = lists.findIndex(l => l.title === senTitle); if (i >= 0) senList = i; }
  if (senList >= lists.length) senList = 0;
  const L = lists[senList]; senTitle = L?.title || null;
  // Earliest 25-year retirement (CBA §12.6): company date, or for Dispatch the hire date (looked up by name on the hire-date list).
  const hireByName = new Map();
  for (const l of lists) for (const r of l.rows) if (r.f["hire date"]) hireByName.set(r.name.toLowerCase(), r.f["hire date"]);
  const retire = r => {
    const d = r.f["company date"] || r.f["hire date"] || hireByName.get(r.name.toLowerCase());
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d || ""); if (!m) return null;
    const y = +m[3], post2015 = y >= 2015;
    return { year: y + 25, post2015 };
  };
  const DATES = [["promotion date", "Promotion"], ["union date", "Union date"], ["company date", "Company date"], ["hire date", "Hire date"], ["seniority date", "Seniority date"]];
  const row = r => { const ret = retire(r); return html`<div class="sen-row" data-rank="${r.rank}" data-q="${(r.name + " " + Object.values(r.f).join(" ") + (ret ? " retire " + ret.year : "")).toLowerCase()}"><div class="sen-rank">${r.rank}</div><div class="grow">
      <b>${r.name}</b>
      <div class="small">${DATES.filter(([k]) => r.f[k]).map(([k, l]) => html`<span class="sen-date">${l} <b>${r.f[k]}</b></span>`)}${ret ? (ret.year <= new Date().getFullYear() && !ret.post2015 ? html`<span class="sen-date sen-retire">Retire <b>eligible now</b> (${ret.year})</span>` : html`<span class="sen-date sen-retire">Retire <b>${ret.year}</b>${ret.post2015 ? " (and age 50)" : ""}</span>`) : ""}</div>
      ${["job title", "division", "area"].some(k => r.f[k]) || r.f.letter ? html`<div class="small muted">${[r.f["job title"], r.f.division, r.f.area, r.f.letter ? r.f.letter + " letter" : ""].filter(Boolean).join(" · ")}</div>` : ""}
    </div>${isBoard() ? html`<button class="btn btn-sm btn-danger sen-del" data-del="${r.rank}" aria-label="Remove ${r.name}">Remove</button>` : ""}</div>`; };
  return {
    title: "Seniority lists", back: true,
    body: lists.length ? html`<div class="card"><label for="sl">List</label><select id="sl">${lists.map((l, i) => html`<option value="${i}" ${i === senList ? "selected" : ""}>${l.name} (${l.rows.length})</option>`)}</select>
        <input id="sq" type="search" placeholder="Find a name…" autocomplete="off" style="margin-top:10px">
        ${L.note ? html`<p class="small muted" style="margin:8px 0 0">${L.note}</p>` : ""}
        <p class="small muted" style="margin:8px 0 0"><b>Retire</b> = the year they reach 25 years of service, counted from the ${L.rows.some(r => r.f["company date"]) ? "company" : "hire"} date (CBA §12.6). Hired 2015 or later also need to be age 50. Estimate only: leaves, breaks in service or purchased time can change it. The pension plan has the official date.</p></div>
      ${isBoard() ? html`<button class="btn btn-primary btn-block" id="senAdd" style="margin-bottom:12px">+ Add a person to this list</button>` : ""}
      <div class="card list" id="sr" style="padding:0">${L.rows.length ? L.rows.map(row) : html`<div class="empty">No one is on this list.</div>`}</div>
      <p class="small muted" style="margin:12px 2px">If an entry looks wrong, tell the board so the list can be corrected.</p>`
      : html`<div class="empty">The seniority lists haven't been loaded yet.</div>`,
    mount(root) {
      const sl = $("#sl", root); if (!sl) return;
      sl.onchange = () => { senList = +sl.value; senTitle = null; render(); };
      $("#sq", root).oninput = e => { const w = e.target.value.trim().toLowerCase(); $$(".sen-row", root).forEach(d => d.hidden = !!w && !d.dataset.q.includes(w)); };
      const done = msg => { delete libCache.SeniorityFull; toast(msg); render(); };
      $$("[data-del]", root).forEach(b => b.onclick = async () => {
        const r = L.rows.find(x => String(x.rank) === b.dataset.del);
        if (!await confirmBox(`Remove ${r.name}?`, `This takes ${r.name} (#${r.rank}) off the ${L.name} list. Everyone below moves up one spot. This can't be undone, but you can add them back.`, "Remove", true)) return;
        await busy(b, () => api.seniority.edit(L.title, "remove", +r.rank));
        done(`${r.name} removed from the ${L.name} list`);
      });
      $("#senAdd", root)?.addEventListener("click", () => senAddForm(L, done));
    }
  };
}
function senAddForm(L, done) {
  const n = L.rows.length, today = new Date().toISOString().slice(0, 10);
  const dt = (id, label, req = true) => html`<label for="${id}">${label}</label><input id="${id}" type="date" max="${today}" ${req ? "required" : ""}>`;
  const tx = (id, label, ph = "") => html`<label for="${id}">${label} <span class="muted">(optional)</span></label><input id="${id}" maxlength="80" placeholder="${ph}">`;
  modal(html`<h2>Add to the ${L.name} list</h2><form id="sa">
      <label for="snm">Name</label><input id="snm" required maxlength="120" placeholder="Last, First (e.g. Smith, Robert A.)" autocomplete="off">
      <label for="spos">Position on the list</label><input id="spos" type="number" min="1" max="${n + 1}" value="${n + 1}" required>
      <div class="hint">${n + 1} adds them at the bottom. A lower number puts them there and moves everyone from that spot down one.</div>
      ${L.kind === "sgt" ? dt("spd", "Promotion date") : ""}
      ${L.kind === "road" || L.kind === "sgt" ? html`${dt("scd", "Company date")}${dt("sud", "Union date")}` : ""}
      ${L.kind === "hire" ? dt("shd", "Hire date") : ""}
      ${L.kind === "class" ? dt("ssd", "Classification seniority date") : ""}
      ${L.kind === "road" || L.kind === "sgt" ? html`${tx("sjt", "Job title", L.kind === "sgt" ? "County Police Sergeant" : "County Patrol Officer")}${L.kind === "road" ? tx("sdv", "Division", "Road Patrol") : ""}${tx("sar", "Area", "Main")}${tx("slt", "Letter", "A")}` : ""}
      <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Add to list</button></div></form>`,
    (m, close) => $("#sa", m).onsubmit = async e => {
      e.preventDefault();
      const v = id => $("#" + id, m)?.value.trim() || null;
      const entry = { name: v("snm"), promotion_date: v("spd"), company_date: v("scd"), union_date: v("sud"), hire_date: v("shd"), seniority_date: v("ssd"), job_title: v("sjt"), division: v("sdv"), area: v("sar"), letter: v("slt") };
      if (!/,/.test(entry.name)) return toast("Enter the name as Last, First.");
      await busy(e.submitter, () => api.seniority.edit(L.title, "add", +v("spos") || n + 1, entry));
      close(); done(`${entry.name} added to the ${L.name} list`);
    });
}
// ---- Reading the union documents (free: plain search, no AI) -------------------------------
// Sections are grouped the way people think of the document: contract articles, HR manual
// sections, by-laws, and KCSO policies (grouped by chapter in the contents).
const ROMAN = { I: 1, V: 5, X: 10, L: 50 };
const romanNum = r => [...r].reduce((t, c, i, a) => ROMAN[c] < (ROMAN[a[i + 1]] || 0) ? t - ROMAN[c] : t + ROMAN[c], 0);
const noPart = c => c.replace(/\s*\(part \d+\/\d+\)/i, "").trim();
function libGroupOf(src, x) {
  const c = noPart(x.citation || ""), t = x.title || "";
  let m;
  if (src === "CBA" && (m = c.match(/Art\.\s*([IVXL]+)/))) { const name = (t.match(/\(([^)]+)\)\s*$/) || [])[1]; return { key: "Art. " + m[1], label: name ? name.replace(/Assocation/g, "Association").replace(/Layofff/g, "Layoff").replace(/ (And|Of|The|To|For|In)(?= )/g, w => w.toLowerCase()) : `Article ${romanNum(m[1])}`, sort: romanNum(m[1]) }; }
  if (src === "CBA" && /Appendix\s+B/i.test(c) && +((x.citation || "").match(/part (\d+)\//i) || [0, 1])[1] > 1) return { key: "LOU", label: "Letters of Understanding", sort: 990 };
  if (src === "CBA" && (m = c.match(/Appendix\s+(\w+)/i))) return { key: "Appendix " + m[1], label: { A: "Pay scales (Appendix A)", B: "Health insurance plans (Appendix B)" }[m[1].toUpperCase()] || `Appendix ${m[1]}`, sort: 900 + m[1].charCodeAt(0) };
  if (src === "HR" && (m = c.match(/§\s*(\d+|Intro)/i))) return { key: "§" + m[1], label: m[1].toLowerCase() === "intro" ? "Introduction" : `Section ${m[1]}`, sort: m[1].toLowerCase() === "intro" ? 0 : +m[1] };
  if (src === "KCSO" && (m = c.match(/Policy\s+(\d+)\.(\d+)\.(\d+)/))) return { key: `Policy ${m[1]}.${m[2]}.${m[3]}`, label: `${m[1]}.${m[2]}.${m[3]} ${t}`, chapter: +m[1], sort: +m[1] * 1e6 + +m[2] * 1e3 + +m[3] };
  if (src === "KCSO" && (m = c.match(/Policy\s+(\d+)\./))) return { key: `Policy ${m[1]}.`, label: `Chapter ${m[1]} · ${t}`, chapter: +m[1], sort: +m[1] * 1e6 + 999999 };
  return { key: c, label: t ? `${c.replace(/^(Bylaws|CBA|HR Manual|KCSO)\s+/, "")} · ${t}` : c, sort: null };
}
function libGroups(src, toc) {
  const map = new Map();
  toc.forEach((x, i) => { const g = libGroupOf(src, x); const e = map.get(g.key) || { ...g, sort: g.sort ?? i, ids: [], first: i }; e.ids.push(x.id); if (!map.has(g.key)) map.set(g.key, e); });
  const out = [...map.values()];
  if (src !== "Bylaws") out.sort((a, b) => a.sort - b.sort || a.first - b.first);
  if (src === "HR") out.forEach(g => { if (g.label.startsWith("Section ")) { const first = toc.find(x => x.id === g.ids[0]); g.label += first?.title ? " · " + first.title : ""; } });
  return out;
}
// The words someone searched for, so the reading page can highlight them.
let libTerms = "";
function highlight(h, terms) {
  const ws = (terms || "").toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !["the", "and", "for", "can", "how", "what", "does", "with", "are"].includes(w));
  if (!ws.length) return h;
  const re = new RegExp(`\\b(${ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})[a-z]*`, "gi");
  return raw(String(h.s ?? h).split(/(<[^>]+>)/).map(part => part.startsWith("<") ? part : part.replace(re, m => `<mark>${m}</mark>`)).join(""));
}
// PDF text breaks lines mid-sentence; join them back into paragraphs, keeping list items and headings.
function reflow(t) {
  const out = [];
  for (const line of String(t || "").replace(/\r/g, "").split("\n")) {
    const l = line.trim(), prev = out[out.length - 1];
    if (!l) { if (prev !== "") out.push(""); continue; }
    const newItem = /^(\(?[A-Za-z0-9]{1,3}[.)]|[•\-–*]|\d+(\.\d+)+:?)\s/.test(l);
    if (prev && !newItem && (!/[.:;!?]["')]?$/.test(prev) || /^[a-z(,]/.test(l))) out[out.length - 1] = prev + " " + l; else out.push(l);
  }
  return out.filter(Boolean).join("\n\n").trim();
}
const libSecTitle = (src, x) => { const c = noPart(x.citation || "").replace(/^(CBA|HR Manual|Bylaws|KCSO Policy)\s*/, "").replace(/^Art\.\s*[IVXL]+,\s*/, ""); const t = src === "CBA" ? (x.title || "").replace(/\s*\([^)]*\)\s*$/, "") : x.title || ""; return [c, t.length > 2 ? t : ""].filter(Boolean).join(" · "); };
async function libToc(src) { return libCache[src] ||= await api.library.toc(src); }
function libResults(rows, q) {
  if (!rows.length) return html`<div class="card small muted">No sections mention "${q}". Try a different or shorter word, like "overtime" instead of "overtime pay rules".</div>`;
  const bySrc = new Map(); rows.forEach(r => bySrc.set(r.source, [...(bySrc.get(r.source) || []), r]));
  return html`${[...bySrc].map(([src, rs]) => html`<div class="lib-hit-head">${LIB_NAME[src] || src} <span class="muted">· ${rs.length}</span></div>
    <div class="card list">${rs.map(r => html`<a class="item lib-hit" href="#/library/${src}/g/${encodeURIComponent(libGroupOf(src, r).key)}" data-terms="${q}"><div class="grow"><b>${libSecTitle(src, r)}</b>
      <div class="small muted lib-snip">${highlight(html`${(r.snippet || "").replace(/\s+/g, " ").slice(0, 200)}…`, q)}</div></div>${I.chev}</a>`)}</div>`)}`;
}
function bindLibSearch(root, source) {
  const q = $("#lq", root), out = $("#lres", root), rest = $("#lrest", root); if (!q) return;
  $$("[data-terms]", root).forEach(a => a.onclick = () => { libTerms = a.dataset.terms; });
  let t;
  const run = async () => {
    const v = q.value.trim(); libTerms = v; sessionStorage.setItem("libq:" + source, v);
    if (v.length < 2) { out.innerHTML = ""; if (rest) rest.hidden = false; return; }
    out.innerHTML = rend(html`<div class="small muted" style="margin:8px 2px">Searching…</div>`);
    const rows = await api.library.searchAll(v, source).catch(() => []);
    out.innerHTML = rend(libResults(rows, v)); if (rest) rest.hidden = true;
    $$("[data-terms]", out).forEach(a => a.onclick = () => { libTerms = a.dataset.terms; });
  };
  q.oninput = () => { clearTimeout(t); t = setTimeout(run, 350); };
  if (q.value) run();
}

async function viewLibrary(src) {
  if (src === "Seniority") return viewSeniorityLists();
  const toc = await libToc(src);
  const groups = libGroups(src, toc);
  const row = g => html`<a class="item" href="#/library/${src}/g/${encodeURIComponent(g.key)}"><div class="grow"><b>${g.label}</b>${g.ids.length > 1 ? html`<div class="small muted">${g.ids.length} sections</div>` : ""}</div>${I.chev}</a>`;
  const chapters = src === "KCSO" ? [...new Set(groups.map(g => g.chapter).filter(Boolean))] : [];
  return {
    title: LIB_NAME[src], back: true,
    body: html`<div class="lib-search card"><label for="lq" class="small muted" style="margin:0 0 6px">Search the ${LIB_NAME[src]}</label>
        <input id="lq" type="search" placeholder="e.g. overtime, sick time, vacation" autocomplete="off" value="${sessionStorage.getItem("libq:" + src) || ""}"></div>
      <div id="lres"></div>
      <div id="lrest">
        ${toc.length ? html`<div class="section-title"><h2>Contents</h2><span class="small muted">${groups.length} ${src === "CBA" ? "articles" : src === "KCSO" ? "policies" : src === "HR" ? "sections" : "items"}</span></div>
          ${src === "KCSO" ? chapters.map(ch => html`<details class="card lib-ch"><summary><b>Chapter ${ch}</b> <span class="muted small">· ${groups.filter(g => g.chapter === ch).length} policies</span></summary><div class="list">${groups.filter(g => g.chapter === ch).map(row)}</div></details>`)
            : html`<div class="card list">${groups.map(row)}</div>`}`
          : html`<div class="empty">This document hasn't been loaded yet.${isAdmin() ? html`<br><span class="small">Load it from Admin panel → Documents.</span>` : ""}</div>`}
      </div>
      <p class="small muted" style="margin:12px 2px">For reference only. If this differs from the signed original, the signed original controls.</p>`,
    mount(root) { bindLibSearch(root, src); }
  };
}

// Appendix A (wages) comes out of the PDF as a jumble of numbers. Rebuild it as tables:
// classification -> year -> step -> hourly / biweekly / annual.
const PAY_CLASSES = [["Emergency Communications Supervisor II", "Dispatch Supervisor II (ECS II)"], ["Emergency Communications Supervisor I", "Dispatch Supervisor I (ECS I)"],
  ["Emergency Communications Operator II", "Dispatch Operator II (ECO II)"], ["Emergency Communications Operator I", "Dispatch Operator I (ECO I)"],
  ["Patrol Sergeant", "Sergeant"], ["Sergeants", "Sergeant"], ["Patrol Officer", "Patrol Officer (Deputy)"]];
function parsePay(textAll) {
  const data = {}, notes = []; let cls = null, year = null, seenRow = false;
  for (const raw of String(textAll).split("\n")) {
    const l = raw.trim(); if (!l) continue;
    const c = PAY_CLASSES.find(([k]) => l === k || l.startsWith(k + " "));
    if (c) { cls = c[1]; year = null; continue; }
    if (/^20\d\d$/.test(l)) { year = l; continue; }
    const m = l.match(/^(Annual|Biweekly|Hourly)\b(.*)$/);
    if (m && cls && year) {
      const nums = [...m[2].matchAll(/\$\s*([\d,]+(?:\.\d+)?)/g)].map(x => x[1].replace(/,/g, ""));
      ((data[cls] ||= {})[year] ||= {})[m[1].toLowerCase()] = nums; seenRow = true; continue;
    }
    if (seenRow && l.length > 25 && /[a-z]/.test(l)) notes.push(l);
  }
  return { data, notes: reflow(notes.join("\n")) };
}
let payCls = "", payYear = "";
// Appendix B health plans: shown from the cleaned-up chart kept in the database (doc_extras).
let planPick = "", planTier = "single";
function plansView(d) {
  if (!d?.plans?.length) return null;
  if (!d.plans.some(p => p.id === planPick)) planPick = d.plans[0].id;
  const p = d.plans.find(x => x.id === planPick);
  const cell = v => v == null || v === "" ? html`<span class="muted">—</span>` : v;
  const rows = (p.rows || []).map(r => ({ ...r, in: r.tiers ? r.tiers[planTier]?.[0] : r.in, out: r.tiers ? r.tiers[planTier]?.[1] : r.out }));
  return html`<div class="pay">
    <div class="seg plan-pick">${d.plans.map(x => html`<button type="button" data-plan="${x.id}" class="${x.id === planPick ? "on" : ""}">${x.short}</button>`)}</div>
    <h2 style="margin:14px 0 2px">${p.name}</h2>
    ${p.blurb ? html`<p class="small muted" style="margin:0 0 8px">${p.blurb}</p>` : ""}
    <div class="seg plan-tier" style="margin-top:6px"><button type="button" data-tier="single" class="${planTier === "single" ? "on" : ""}">Just me</button><button type="button" data-tier="family" class="${planTier === "family" ? "on" : ""}">Two-person / family</button></div>
    ${(p.groups || []).map(gr => { const rs = rows.filter(r => r.group === gr), out = p.out && rs.some(r => r.out);
      return html`<div class="section-title" style="margin-top:14px"><h2 style="font-size:15px">${gr}</h2></div>
      <table class="pay-table plan-table"><thead><tr><th></th><th>${out ? "In network" : ""}</th>${out ? html`<th>Out of network</th>` : ""}</tr></thead>
      <tbody>${rs.map(r => html`<tr><th>${r.label}${r.note ? html`<div class="small muted" style="font-weight:400">${r.note}</div>` : ""}</th><td>${cell(r.in)}</td>${out ? html`<td>${cell(r.out)}</td>` : ""}</tr>`)}</tbody></table>`; })}
    ${p.out ? "" : html`<p class="small muted">This plan has no out-of-network coverage.</p>`}
    ${(d.notes || []).length ? html`<div class="card" style="margin-top:12px">${d.notes.map(n => html`<p class="small" style="margin:4px 0">${n}</p>`)}</div>` : ""}
  </div>`;
}
// Letters of Understanding: split into one card per letter, with a plain-language summary when the database has one.
function lousView(textAll, d) {
  const parts = String(textAll).replace(/^\s*LETTERS OF UNDERSTANDING\s*/i, "").split(/\n(?=\s*LETTER OF UNDERSTAND(?:ING)?\b)/).map(x => x.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const meta = d?.lous || [];
  return html`<div class="lou-list">${parts.map((t, i) => {
    const m = meta[i] || {}; const subj = (t.match(/Subject:\s*([^\n]+)/i) || [])[1];
    const body = t.replace(/^\s*LETTER OF UNDERSTAND(?:ING)?[^\n]*\n?/i, "").replace(/^\s*Subject:[^\n]*\n?/i, "");
    return html`<details class="card lou" ${i === 0 ? "" : ""}><summary><span class="lou-arrow">›</span><span class="grow"><b>${m.title || subj || "Letter of Understanding " + (i + 1)}</b>${m.status ? html`<br><span class="badge ${m.statusTone === "off" ? "b-rejected" : "b-gold"}" style="margin-top:6px">${m.status}</span>` : ""}</span></summary>
      ${m.summary ? html`<p class="lou-sum">${m.summary}</p>` : ""}
      ${m.table ? html`<table class="pay-table"><thead><tr>${m.table.head.map(h => html`<th>${h}</th>`)}</tr></thead><tbody>${m.table.rows.map(r => html`<tr>${r.map((c, j) => j ? html`<td>${c}</td>` : html`<th>${c}</th>`)}</tr>`)}</tbody></table>` : ""}
      <details class="pay-notes"><summary>Full text of this letter</summary><div class="lib-text">${text(reflow(body))}</div></details>
    </details>`; })}</div>`;
}
function payView(textAll) {
  const { data, notes } = parsePay(textAll);
  const classes = Object.keys(data); if (!classes.length) return null;
  if (!classes.includes(payCls)) payCls = classes[0];
  const years = Object.keys(data[payCls]).sort();
  const thisYear = String(new Date().getFullYear());
  if (!years.includes(payYear)) payYear = years.includes(thisYear) ? thisYear : years[years.length - 1];
  const row = data[payCls][payYear] || {};
  const n = Math.max(...["hourly", "biweekly", "annual"].map(k => (row[k] || []).length));
  const patrol = payCls.startsWith("Patrol");
  const step = i => n === 1 ? "Rate" : patrol && n === 8 ? "Step " + "ABCDEFGH"[i] : `Step ${i + 1}${i === 0 ? " (start)" : i === n - 1 ? " (top)" : ""}`;
  const money = (v, cents) => v == null ? "—" : "$" + Number(v).toLocaleString(undefined, { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  return html`<div class="pay">
    <label for="payC">Job</label><select id="payC">${classes.map(c => html`<option ${c === payCls ? "selected" : ""}>${c}</option>`)}</select>
    <div class="seg pay-years" style="margin-top:10px">${years.map(y => html`<button type="button" data-year="${y}" class="${y === payYear ? "on" : ""}">${y}</button>`)}</div>
    <table class="pay-table"><thead><tr><th>${n === 1 ? "" : "Step"}</th><th>Hourly</th><th>Every 2 weeks</th><th>Yearly</th></tr></thead>
      <tbody>${Array.from({ length: n }, (_, i) => html`<tr><th>${step(i)}</th><td><b>${money(row.hourly?.[i], true)}</b></td><td>${money(row.biweekly?.[i], true)}</td><td>${money(row.annual?.[i])}</td></tr>`)}</tbody></table>
    <p class="small muted">${n > 1 ? "You move up a step with time in the job. " : ""}Every 2 weeks = one biweekly paycheck, before taxes and deductions.${patrol ? " Patrol deputies reach Step H after 12.5 years of Kent County employment." : ""}</p>
    ${notes ? html`<details class="pay-notes"><summary>Contract notes under the pay tables</summary><div class="lib-text">${text(notes)}</div></details>` : ""}
  </div>`;
}
async function viewLibGroup(src, key) {
  const toc = await libToc(src);
  const groups = libGroups(src, toc);
  const i = groups.findIndex(g => g.key === key);
  if (i < 0) return { title: LIB_NAME[src], back: true, body: html`<div class="empty">That part of the document wasn't found.</div>` };
  const g = groups[i], prev = groups[i - 1], next = groups[i + 1];
  const secs = (await api.library.sections(g.ids)).sort((a, b) => g.ids.indexOf(a.id) - g.ids.indexOf(b.id));
  const terms = libTerms;
  const merged = []; secs.forEach(x => { const t = libSecTitle(src, x), last = merged[merged.length - 1];
    if (last && last.t === t) last.body += "\n" + x.body; else merged.push({ t, body: x.body, page: x.page }); });
  const allText = secs.map(x => x.body).join("\n");
  const extra = src === "CBA" && (key === "Appendix B" || key === "LOU") ? await api.library.extra("CBA " + key).catch(() => null) : null;
  const pay = src !== "CBA" ? null : key === "Appendix A" ? payView(allText) : key === "Appendix B" ? plansView(extra) : key === "LOU" ? lousView(allText, extra) : null;
  const payIntro = key === "Appendix A" ? "Pick a job and a year to see the pay for each step. Implements Section 13.1 of the contract."
    : key === "Appendix B" ? `Pick a plan to see what you pay.${extra?.effective ? " Effective " + extra.effective + "." : ""}` : "Agreements added to the contract. Tap one to see a plain-language summary and its full text.";
  const nav = (x, dir) => x ? html`<a class="btn btn-ghost lib-nav" href="#/library/${src}/g/${encodeURIComponent(x.key)}">${dir === "prev" ? "‹ " : ""}<span>${x.label}</span>${dir === "next" ? " ›" : ""}</a>` : html`<span></span>`;
  return {
    title: LIB_NAME[src], back: true,
    body: html`<div class="lib-read">
        <div class="small muted">${LIB_NAME[src]}</div>
        <h1>${g.label}</h1>
        ${terms ? html`<div class="lib-terms small">Highlighting <mark>${terms}</mark> · <button type="button" class="link small" id="clrT">clear</button></div>` : ""}
        ${pay ? html`<p class="small muted" style="margin-top:0">${payIntro}</p>${pay}
          <details class="pay-notes"><summary>Show the original text from the contract</summary>` : ""}
        ${merged.map(x => html`<section class="lib-sec">${!pay && (merged.length > 1 || x.t !== g.label) ? html`<h3>${x.t}</h3>` : ""}${x.page ? html`<div class="small muted">Page ${x.page}</div>` : ""}
          <div class="lib-text">${highlight(text(reflow(x.body.replace(/^\s*#+\s*/gm, ""))), terms)}</div></section>`)}
        ${pay ? html`</details>` : ""}
      </div>
      <div class="lib-navrow">${nav(prev, "prev")}${nav(next, "next")}</div>
      <a class="btn btn-ghost btn-block" href="#/library/${src}" style="margin-top:8px">All of the ${LIB_NAME[src]}</a>
      ${isBoard() ? "" : html`<div class="card" style="margin-top:12px"><div class="small muted">Not sure how this applies to you?</div><a class="btn btn-primary btn-block" href="#/board" style="margin-top:8px">💬 Ask the board</a></div>`}
      <p class="small muted" style="margin:12px 2px">For reference only. If this differs from the signed original, the signed original controls.</p>`,
    mount(root) {
      $("#clrT", root)?.addEventListener("click", () => { libTerms = ""; render(); });
      $("#payC", root)?.addEventListener("change", e => { payCls = e.target.value; render(); });
      $$("[data-year]", root).forEach(b => b.onclick = () => { payYear = b.dataset.year; render(); });
      $$("[data-plan]", root).forEach(b => b.onclick = () => { planPick = b.dataset.plan; render(); });
      $$("[data-tier]", root).forEach(b => b.onclick = () => { planTier = b.dataset.tier; render(); });
      $("mark", $(".lib-text", root) || root)?.scrollIntoView({ block: "center" });
    }
  };
}
async function shrinkPhoto(file) {
  const img = await new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error("That file isn't a photo the app can read.")); im.src = URL.createObjectURL(file); });
  const side = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = 360;
  c.getContext("2d").drawImage(img, (img.width - side) / 2, img.height > img.width ? 0 : (img.height - side) / 2, side, side, 0, 0, 360, 360);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85));
}
function repForm(r = {}) {
  modal(html`<h2>${r.id ? "Edit peer support member" : "Add a peer support member"}</h2><form id="f">
    <label for="pn">Name</label><input id="pn" required maxlength="200" value="${r.name || ""}">
    <label for="pj">Job title</label><input id="pj" maxlength="120" value="${r.title || ""}" placeholder="e.g. Corrections Deputy">
    <label for="pa">Assignment / shift</label><input id="pa" value="${r.area || ""}" placeholder="e.g. B Letter | Corrections">
    <label for="pp">Phone</label><input id="pp" type="tel" value="${r.phone || ""}">
    <label for="pe">Email</label><input id="pe" type="email" value="${r.email || ""}">
    <label for="pb">Get to know me</label><textarea id="pb" maxlength="1500" style="min-height:90px">${r.bio || ""}</textarea>
    <label for="pi">Outside of work</label><input id="pi" maxlength="300" value="${r.interests || ""}">
    <label for="pt">Short note <span class="muted">(shown on the list)</span></label><input id="pt" maxlength="300" value="${r.note || ""}" placeholder="e.g. Text first.">
    <label for="ph">Photo <span class="muted">(optional)</span></label><input id="ph" type="file" accept="image/*">
    ${r.photo_path ? html`<label class="check"><input type="checkbox" id="phx"> Remove current photo</label>` : ""}
    <label class="check"><input type="checkbox" id="pc" ${r.on_call ? "checked" : ""}> On call now</label>
    <label for="po">Order (1 = top)</label><input id="po" type="number" value="${r.sort_order ?? 100}">
    <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div></form>`,
  (m, close) => $("#f", m).onsubmit = async ev => {
    ev.preventDefault();
    await busy(ev.submitter, async () => {
      let photo_path = r.photo_path || null;
      const file = $("#ph", m).files[0];
      if (file || $("#phx", m)?.checked) { await api.reps.removePhoto(photo_path); photo_path = null; }
      if (file) photo_path = await api.reps.uploadPhoto(await shrinkPhoto(file));
      await api.reps.save({ id: r.id, name: $("#pn", m).value.trim(), role: "Peer support", title: $("#pj", m).value.trim() || null, area: $("#pa", m).value.trim() || null,
        phone: $("#pp", m).value.trim() || null, email: $("#pe", m).value.trim() || null, bio: $("#pb", m).value.trim() || null, interests: $("#pi", m).value.trim() || null,
        note: $("#pt", m).value.trim() || null, photo_path, on_call: $("#pc", m).checked, sort_order: +$("#po", m).value || 100 });
    });
    close(); toast("Saved"); render();
  });
}
const initialsOf = n => (n || "?").replace(/[“”"()]/g, "").split(" ").filter(w => /^[A-Za-z]/.test(w)).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const avatar = (r, urls, size = 52) => urls[r.photo_path] ? html`<img class="avatar" src="${urls[r.photo_path]}" alt="" style="width:${size}px;height:${size}px" loading="lazy">`
  : html`<div class="avatar avatar-i" style="width:${size}px;height:${size}px">${initialsOf(r.name)}</div>`;
function repContact(r) {
  return html`${r.phone ? html`<a class="btn btn-sm btn-primary" href="${telHref(r.phone)}">${I.phone} Call</a><a class="btn btn-sm btn-ghost" href="${smsHref(r.phone)}">Text</a>` : ""}${r.email ? html`<a class="btn btn-sm btn-ghost" href="mailto:${r.email}">Email</a>` : ""}`;
}
function repBio(r, urls) {
  modal(html`<div class="center"><div style="display:flex;justify-content:center">${avatar(r, urls, 132)}</div><h2 style="margin:10px 0 2px">${r.name}</h2>
      <div class="muted">${r.title || r.role}</div>${r.on_call ? html`<div style="margin-top:6px"><span class="badge b-open">On call</span></div>` : ""}</div>
    <table class="simple" style="margin-top:12px">
      ${r.area ? html`<tr><th>Assignment</th><td>${r.area}</td></tr>` : ""}
      ${r.phone ? html`<tr><th>Preferred contact</th><td><a href="${telHref(r.phone)}">${r.phone}</a></td></tr>` : ""}
      ${r.email ? html`<tr><th>Email</th><td><a href="mailto:${r.email}">${r.email}</a></td></tr>` : ""}</table>
    ${r.bio ? html`<h3 style="margin:16px 0 4px">Get to know me</h3><p class="body" style="margin:0">${text(r.bio)}</p>` : ""}
    ${r.interests ? html`<h3 style="margin:16px 0 4px">Outside of work</h3><p class="body" style="margin:0">${text(r.interests)}</p>` : ""}
    ${r.note ? html`<p class="small muted">${r.note}</p>` : ""}
    <div class="btn-row" style="margin-top:16px">${repContact(r)}</div>
    <button class="btn btn-ghost btn-block" data-close style="margin-top:10px">Close</button>`);
}
let repQuery = "";
async function viewReps() {
  const list = (await api.reps.list()).filter(r => /peer/i.test(r.role || ""));
  const urls = await api.reps.photoUrls(list.map(r => r.photo_path)).catch(() => ({}));
  const q = repQuery.trim().toLowerCase();
  const shown = list.filter(r => !q || [r.name, r.title, r.area].join(" ").toLowerCase().includes(q));
  return {
    title: "Peer Support", back: true,
    body: html`${isBoard() ? html`<button class="btn btn-primary btn-block" id="addP">+ Add a peer support member</button>` : ""}
      ${true ? html`<div class="card callout" style="padding:14px"><b>You don't have to carry it alone.</b><div class="small" style="margin-top:4px">Whether it's a difficult call, work stress or something outside of work, you can reach out to a peer. Choose someone you feel comfortable talking with. Peer support values privacy and confidentiality, within its limits. In a crisis, call or text <a href="tel:988" style="color:var(--gold)"><b>988</b></a>.</div></div>`
        : ""}
      ${list.length > 8 ? html`<input id="rq" type="search" placeholder="Search by name, job or assignment" value="${repQuery}" style="margin-bottom:10px">` : ""}
      ${shown.length ? html`<div class="card list">${shown.map(r => html`<div class="item" data-bio="${r.id}" style="flex-wrap:wrap">
          ${avatar(r, urls)}
          <div class="grow"><b>${r.name}</b> ${r.on_call ? html`<span class="badge b-open">On call</span>` : ""}
            <div class="small muted">${r.title || r.role}${r.area ? " · " + r.area : ""}</div>${r.note ? html`<div class="small">${r.note}</div>` : ""}</div>
          ${I.chev}
          ${isBoard() ? html`<div class="btn-row" style="width:100%;justify-content:flex-end"><button class="btn btn-sm btn-ghost" data-edit="${r.id}">Edit</button><button class="btn btn-sm btn-danger" data-del="${r.id}">Delete</button></div>` : ""}</div>`)}</div>`
        : html`<div class="empty">${list.length ? "No one matches that search." : "No peer support members listed yet."}</div>`}
      <p class="small muted center">${list.length} peer support member${list.length === 1 ? "" : "s"}${isBoard() ? " · Board members can add, edit or remove listings." : ""}</p>`,
    mount(root) {
      $("#addP", root)?.addEventListener("click", () => repForm());
      const rq = $("#rq", root);
      if (rq) rq.oninput = () => { repQuery = rq.value; clearTimeout(window._rqT); window._rqT = setTimeout(async () => { await render(); const n = $("#rq"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
      $$("[data-bio]", root).forEach(el => el.onclick = e => { if (e.target.closest("button,a")) return; repBio(list.find(r => String(r.id) === el.dataset.bio), urls); });
      $$("[data-edit]", root).forEach(b => b.onclick = () => repForm(list.find(r => String(r.id) === b.dataset.edit)));
      $$("[data-del]", root).forEach(b => b.onclick = async () => { const r = list.find(x => String(x.id) === b.dataset.del); if (await confirmBox("Remove this person?", r.name + " will be removed from the list.", "Remove", true)) { await api.reps.removePhoto(r.photo_path); await api.reps.remove(r.id); render(); } });
    }
  };
}

function showRequest(panel) {
  panel.innerHTML = rend(html`<h2 style="margin-top:0">Request an invite</h2>
    <p class="small muted">For KCSO FOPLC members who don't have an invite code yet. A board member reviews each request and emails you a code.</p>
    <form id="rf"><label for="rn">Full name</label><input id="rn" required maxlength="120" autocomplete="name">
    <label for="rb">Badge number</label><input id="rb" maxlength="30">
    <label for="re">Email</label><input id="re" type="email" required autocomplete="email">
    <label for="rp">Mobile phone</label><input id="rp" type="tel" autocomplete="tel" required pattern="[^0-9]*([0-9][^0-9]*){10,15}" title="Enter a 10-digit phone number" placeholder="616-555-0100">
    <label for="rt">Anything the board should know? <span class="muted">(optional)</span></label><input id="rt" maxlength="500" placeholder="e.g. Hired in October, road patrol">
    <div id="msg"></div>
    <button class="btn btn-primary btn-block" style="margin-top:16px">Send request</button></form>
    <p class="center small" style="margin-top:14px"><a href="#" id="backIn">Back to sign in</a></p>`);
  $("#backIn", panel).onclick = e => { e.preventDefault(); showSignIn(panel); };
  $("#rf", panel).onsubmit = async e => {
    e.preventDefault();
    try {
      await busy(e.submitter, () => api.inviteRequests.request({ name: $("#rn").value, badge: $("#rb").value, email: $("#re").value, phone: $("#rp").value, note: $("#rt").value }));
      panel.innerHTML = rend(html`<div class="center"><div style="font-size:42px">📨</div><h2>Request sent</h2><p class="muted">A board member will review it and email you an invite code. If you don't hear back in a few days, contact a board member.</p>
        <button class="btn btn-ghost btn-block" id="backIn">Back to sign in</button></div>`);
      $("#backIn", panel).onclick = () => showSignIn(panel);
    } catch (err) { $("#msg").innerHTML = rend(html`<div class="err">${err.message}</div>`); }
  };
}
function sendMemberInvite(r, code) {
  const i = { code, full_name: r.full_name };
  const mailto = `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(`Your ${C.appName} invite`)}&body=${encodeURIComponent(inviteMessage(i))}`;
  modal(html`<h2>Send ${r.full_name}'s invite</h2><p class="small muted">Their one-time code is <b>${code}</b>. Send it to the email they gave: ${r.email}</p>
    <a class="btn btn-primary btn-block" href="${mailto}">✉️ Open email to ${r.email}</a>
    <a class="btn btn-ghost btn-block" style="margin-top:8px" href="sms:?&body=${encodeURIComponent(inviteMessage(i))}">💬 Text it instead</a>
    ${navigator.share ? html`<button class="btn btn-ghost btn-block" id="shr" style="margin-top:8px">Share another way (text message…)</button>` : ""}
    <button class="btn btn-ghost btn-block" id="cpy" style="margin-top:8px">Copy invitation</button>
    <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`,
  m => {
    $("#shr", m)?.addEventListener("click", () => navigator.share({ text: inviteMessage(i) }).catch(() => {}));
    $("#cpy", m).onclick = async () => { await navigator.clipboard.writeText(inviteMessage(i)); toast("Copied"); };
  });
}
async function viewInviteRequests() {
  if (!isBoard()) return { title: "Invite requests", back: true, body: html`<div class="err">Board members only.</div>` };
  const list = await api.inviteRequests.list();
  const pend = list.filter(r => r.status === "pending"), done = list.filter(r => r.status !== "pending").slice(0, 30);
  return {
    title: "Invite requests", back: true,
    body: html`<p class="small muted">People who asked for an invite from the sign-in screen. Check they're a KCSO FOPLC member before approving. Approving creates a one-time member code and opens your email to send it.</p>
      ${pend.length ? pend.map(r => html`<div class="card"><b>${r.full_name}</b>${r.badge_number ? html` <span class="muted">#${r.badge_number}</span>` : ""}
        <div class="small muted">${r.email}${r.phone ? " · " + r.phone : ""} · ${ago(r.created_at)}</div>${r.note ? html`<div class="small" style="margin-top:4px">${r.note}</div>` : ""}
        <div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-danger" data-no="${r.id}">Decline</button><button class="btn btn-sm btn-primary" data-ok="${r.id}">${I.check} Approve & send code</button></div></div>`)
        : html`<div class="empty">${I.check} No requests waiting.</div>`}
      ${done.length ? html`<div class="section-title"><h2>Handled</h2></div><div class="card"><table class="simple">${done.map(r => html`<tr><td>${r.full_name}<div class="small muted">${r.email}</div></td><td class="small">${r.status === "approved" ? "Approved" : "Declined"}<div class="muted">${r.handled_at ? ago(r.handled_at) : ""}</div></td></tr>`)}</table></div>` : ""}`,
    mount(root) {
      $$("[data-ok]", root).forEach(b => b.onclick = async () => { const r = list.find(x => x.id === b.dataset.ok); const code = await busy(b, () => api.inviteRequests.handle(r.id, true)); await render(); sendMemberInvite(r, code); });
      $$("[data-no]", root).forEach(b => b.onclick = async () => { const r = list.find(x => x.id === b.dataset.no); if (!await confirmBox(`Decline ${r.full_name}'s request?`, "No email is sent. They can ask a board member directly.", "Decline", true)) return; await api.inviteRequests.handle(r.id, false); render(); });
    }
  };
}

// =====================================================================
//  DISCIPLINE (Internal Affairs cases; board members and admins only)
// =====================================================================
const boardOnlyView = title => ({ title, back: true, body: html`<div class="err">Board members only.</div>` });
const caseDate = d => { if (!d) return ""; const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); };
const CASE_FIELDS = { member_name: "Member", case_date: "Date", ia_number: "IA number", ia_administrator: "IA administrator", rep_name: "Union Rep", nature: "Nature",
  disposition: "Disposition", punishment: "Punishment", narrative: "Narrative", status: "Status", grievance_filed: "Grievance filed", grievance_number: "Grievance number", grievance_outcome: "Grievance outcome", interview_at: "Interview", interview_location: "Interview location", coverage: "Rep coverage" };
// ---------- IA rep coverage ----------
const iaWhen = d => d ? new Date(d).toLocaleString(undefined, { weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Date not set";
const toLocalInput = d => { if (!d) return ""; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
const boardPeople = () => [...S.names.values()].filter(n => ["board", "admin"].includes(n.role) && n.id !== S.me.id && n.active !== false).sort((a, b) => a.full_name.localeCompare(b.full_name));
const RESP = { pending: ["Waiting", "b-pending"], accepted: ["Covering", "b-open"], declined: ["Can't", "b-rejected"], closed: ["—", "b-closed"] };
async function askBoard(caseId, users) {
  const n = await api.discipline.requestRep(caseId, users);
  if (n) api.push.notify("ia_request", caseId);
  toast(n ? `Asked ${n} board member${n === 1 ? "" : "s"}. The first to accept becomes the rep.` : "Everyone on that list has already been asked.");
  return n;
}
async function answerRep(caseId, accept, btn) {
  const r = await busy(btn, () => api.discipline.respond(caseId, accept));
  if (r === "assigned") { api.push.notify("ia_covered", caseId); toast("Thanks. You're the rep for this IA."); }
  else if (r === "already_covered") toast("Someone already took this one. Thanks anyway.");
  else if (r === "nobody") { api.push.notify("ia_nobody", caseId); toast("Got it. The person who asked will be told no one can cover."); }
  else toast("Got it. Thanks for answering.");
  render();
}
function askModal(caseId, alreadyAsked = [], execOnly = false) {
  const people = boardPeople().filter(p => !alreadyAsked.includes(p.id));
  modal(html`<h2>Who should cover this IA?</h2>
    <p class="small muted">They get a notification with the date, time and nature (not the member's name). The first to tap <b>I can cover</b> becomes the rep.</p>
    <label class="check"><input type="radio" name="who" value="all" checked> ${execOnly ? "Ask the whole executive board" : "Ask the whole board"}</label>
    <label class="check"><input type="radio" name="who" value="some"> Ask specific board members</label>
    <div id="pick" style="display:none;margin-left:8px">${people.length ? people.map(p => html`<label class="check"><input type="checkbox" value="${p.id}"> ${p.full_name}</label>`) : html`<p class="small muted">Everyone on the board has already been asked.</p>`}</div>
    <div class="btn-row" style="margin-top:12px"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="askGo">Send request</button></div>`,
  (m, close) => {
    $$("[name=who]", m).forEach(r => r.onchange = () => $("#pick", m).style.display = $("[name=who]:checked", m).value === "some" ? "" : "none");
    $("#askGo", m).onclick = async ev => {
      const some = $("[name=who]:checked", m).value === "some";
      const users = some ? $$("#pick input:checked", m).map(x => x.value) : null;
      if (some && !users.length) return toast("Pick at least one board member.");
      await busy(ev.target, () => askBoard(caseId, users)); close(); render();
    };
  });
}
function coveragePanel(c, reqs) {
  if (c.rep_id) return "";
  const mine = reqs.find(r => r.user_id === S.me.id);
  const pending = reqs.filter(r => r.response === "pending").length;
  const canAsk = isAdmin() || c.coverage_requested_by === S.me.id || c.created_by === S.me.id;
  return html`<div class="card needs"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Rep coverage</h2>
      <span class="badge ${reqs.length ? (pending ? "b-pending" : "b-rejected") : "b-closed"}">${reqs.length ? (pending ? "Waiting for answers" : "No one available") : "No rep yet"}</span></div>
    ${c.interview_at ? html`<p class="small" style="margin:6px 0 0">Interview: <b>${iaWhen(c.interview_at)}</b>${c.interview_location ? " · " + c.interview_location : ""}</p>` : ""}
    ${mine?.response === "pending" || mine?.response === "declined" ? html`<div class="btn-row" style="margin-top:10px"><button class="btn btn-primary" id="canCover">${I.check} I can cover</button>${mine.response === "pending" ? html`<button class="btn btn-ghost" id="cantCover">Can't make it</button>` : ""}</div>` : ""}
    ${reqs.length ? html`<table class="simple" style="margin-top:10px">${reqs.map(r => html`<tr><td>${nameOf(r.user_id)}</td><td style="text-align:right"><span class="badge ${RESP[r.response][1]}">${RESP[r.response][0]}</span></td></tr>`)}</table>` : ""}
    ${canAsk ? html`<div class="btn-row" style="margin-top:10px"><button class="btn btn-ghost btn-sm" id="askMore">${reqs.length ? "Ask more board members" : "Ask board members to cover"}</button></div>` : ""}</div>`;
}
const canEditCase = c => isAdmin() || (isBoard() && (c.rep_id === S.me.id || (!c.rep_id && c.created_by === S.me.id)));
const confidential = html`<div class="secret-seal">${I.lock}<div><b>Confidential.</b> Only board members and administrators can see these records. Don't share them outside the board.</div></div>`;
let discFilter = "open", discQuery = "";

async function viewDiscipline() {
  if (!isBoard()) return boardOnlyView("Discipline");
  const all = (await api.discipline.list()).filter(c => !previewHidesCase(c));
  const q = discQuery.toLowerCase();
  const list = all.filter(c => (discFilter === "all" || c.status === discFilter) && (!q || [c.member_name, c.ia_number, c.nature, c.disposition, c.punishment, c.rep_name, c.ia_administrator].join(" ").toLowerCase().includes(q)));
  const count = k => all.filter(c => k === "all" || c.status === k).length;
  return {
    title: "Discipline", back: true,
    body: html`${confidential}
      <div class="btn-row"><a class="btn btn-primary" href="#/discipline/new">+ New IA case</a><button class="btn btn-ghost" id="csv">${I.download} Spreadsheet</button></div>
      <input type="search" id="dq" placeholder="Search name, IA #, nature, rep…" value="${discQuery}" style="margin:12px 0 8px">
      <div class="seg">${[["open", "Open"], ["closed", "Closed"], ["all", "All"]].map(([k, l]) => html`<button data-f="${k}" class="${discFilter === k ? "on" : ""}">${l} (${count(k)})</button>`)}</div>
      ${list.length ? list.map(c => html`<a class="card" href="#/discipline/${c.id}" style="display:block;color:inherit;text-decoration:none">
          <div class="meta"><span class="badge ${c.status === "open" ? "b-open" : "b-closed"}">${c.status === "open" ? "Open" : "Closed"}</span>${c.exec_only ? html`<span class="badge b-exec">🔒 Exec only</span>` : ""}${c.grievance_filed ? html`<span class="badge b-gold">Grievance</span>` : ""}${!c.rep_id && c.coverage === "requested" ? html`<span class="badge b-rejected">Needs a rep</span>` : ""}<span>${caseDate(c.case_date)}</span></div>
          <h3 style="margin:6px 0 2px">${c.member_name}</h3>${c.interview_at && new Date(c.interview_at) > new Date() ? html`<div class="small">Interview ${iaWhen(c.interview_at)}</div>` : ""}
          <div class="small">${c.ia_number ? html`<b>${c.ia_number}</b> · ` : ""}${c.nature || "No nature entered"}</div>
          <div class="small muted">Rep: ${c.rep_name || "—"}${c.punishment ? " · " + c.punishment : ""}</div></a>`)
        : html`<div class="empty">${all.length ? "No cases match." : "No IA cases yet. Tap New IA case to add the first one."}</div>`}`,
    mount(root) {
      $$("[data-f]", root).forEach(b => b.onclick = () => { discFilter = b.dataset.f; render(); });
      const dq = $("#dq", root); dq.oninput = () => { discQuery = dq.value; clearTimeout(dq._t); dq._t = setTimeout(() => render().then(() => { const n = $("#dq"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }), 350); };
      $("#csv", root).onclick = () => {
        const cols = ["member_name", "case_date", "ia_number", "ia_administrator", "rep_name", "nature", "disposition", "punishment", "narrative", "status", "grievance_filed", "grievance_number", "grievance_outcome"];
        const qv = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const csv = [cols.map(k => qv(CASE_FIELDS[k])).join(","), ...list.map(c => cols.map(k => qv(k === "grievance_filed" ? (c[k] ? "Yes" : "No") : c[k])).join(","))].join("\r\n");
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "ia-cases.csv"; a.click();
        toast("Downloaded. Keep this file private.");
      };
    }
  };
}

async function viewCaseForm(id) {
  if (!isBoard()) return boardOnlyView("IA case");
  const c0 = id ? (await api.discipline.get(id)).case : null;
  const c = id ? (previewHidesCase(c0) ? null : c0) : { status: "open", rep_id: null, grievance_filed: false, case_date: dayKey(new Date()) };
  if (!c) return { title: "IA case", back: true, body: html`<div class="empty">This case wasn't found.</div>` };
  if (id && !canEditCase(c)) return { title: "Edit IA case", back: true, body: html`<div class="err">Only the assigned Union Rep or an administrator can edit this case.</div>` };
  const reps = [...S.names.values()].filter(n => ["board", "admin"].includes(n.role)).sort((a, b) => a.full_name.localeCompare(b.full_name));
  if (!reps.some(r => r.id === S.me.id)) reps.unshift({ id: S.me.id, full_name: S.me.full_name });
  const other = c.rep_id && !reps.some(r => r.id === c.rep_id) ? false : !c.rep_id && c.rep_name;
  if (!id) c.rep_id = S.me.id;
  const askSel = !c.rep_id && !c.rep_name;
  const members = [...S.names.values()].sort((a, b) => a.full_name.localeCompare(b.full_name));
  return {
    title: id ? "Edit IA case" : "New IA case", back: true,
    body: html`${confidential}<form class="card" id="cf">
      <label for="cm">Member's name</label><input id="cm" list="cml" required maxlength="200" value="${c.member_name || ""}" autocomplete="off">
      <datalist id="cml">${members.map(m => html`<option value="${m.full_name}">`)}</datalist>
      <div class="row" style="gap:10px"><div class="grow"><label for="cd">Date</label><input id="cd" type="date" value="${c.case_date || ""}"></div>
        <div class="grow"><label for="ci">IA number</label><input id="ci" value="${c.ia_number || ""}" placeholder="e.g. IA-26-014"></div></div>
      <div class="row" style="gap:10px"><div class="grow"><label for="civ">Interview date & time</label><input id="civ" type="datetime-local" value="${toLocalInput(c.interview_at)}"></div></div>
      <label for="cil">Interview location</label><input id="cil" value="${c.interview_location || ""}" placeholder="e.g. IA office, Main">
      <label for="ca">IA administrator</label><input id="ca" value="${c.ia_administrator || ""}" placeholder="e.g. Lt. Smith">
      <label for="cr">Union Rep (board member)</label><select id="cr"><option value="__ask" ${askSel ? "selected" : ""}>Ask board members to cover…</option>${reps.map(r => html`<option value="${r.id}" ${c.rep_id === r.id ? "selected" : ""}>${r.id === S.me.id ? r.full_name + " (me)" : r.full_name}</option>`)}
        <option value="" ${other ? "selected" : ""}>Someone else (type name)</option></select>
      <input id="crn" placeholder="Rep's name" value="${other ? c.rep_name : ""}" style="${other ? "" : "display:none"}">
      <div id="askBox" class="card" style="${askSel && c.coverage !== "requested" ? "" : "display:none"};margin-top:8px;background:var(--bg)">
        <b class="small">Who should be asked? Pick one or more.</b>
        <label class="check" style="font-weight:700"><input type="checkbox" id="call"> <span id="callLbl">${c.exec_only ? "Entire executive board" : "Entire board"}</span></label>
        <div id="cpick" style="margin-left:8px">${boardPeople().map(p => html`<label class="check"><input type="checkbox" value="${p.id}"> ${p.full_name}${p.title ? " – " + p.title : ""}</label>`)}</div>
        ${boardPeople().length ? "" : html`<p class="small muted">No other board members have joined the app yet.</p>`}
        <p class="hint" style="margin:4px 0 0">Leave everyone unchecked to save the case without asking anyone yet. Board members get a notification with the date, time and nature, not the member's name. The first to accept becomes the rep.</p></div>
      <p class="hint">The Union Rep and administrators can edit this case later. Until a rep is assigned, you can too.</p>
      <label for="cn">Nature of complaint</label><input id="cn" value="${c.nature || ""}" placeholder="e.g. Use of force, tardiness, vehicle damage">
      <label for="cd2">Disposition</label><input id="cd2" value="${c.disposition || ""}" placeholder="e.g. Responsible, Not responsible, Unfounded, Exonerated">
      <label for="cp">Punishment</label><input id="cp" value="${c.punishment || ""}" placeholder="e.g. Written reprimand, 1-day suspension (blank if pending)">
      <label for="cx">Narrative: what happened</label><textarea id="cx" style="min-height:200px">${c.narrative || ""}</textarea>
      ${isExec() ? html`<label class="check" style="font-weight:700"><input type="checkbox" id="cexec" ${c.exec_only ? "checked" : ""}> 🔒 Executive board only</label>
      <p class="hint exec-note" style="margin:0 0 6px">Only the President, Vice President, Secretary and Treasurer can see this case, plus the rep and anyone asked to cover it. Other board members won't see it anywhere in the app.</p>` : ""}
      <label for="cs">Status</label><select id="cs"><option value="open" ${c.status === "open" ? "selected" : ""}>Open</option><option value="closed" ${c.status === "closed" ? "selected" : ""}>Closed</option></select>
      <label class="check"><input type="checkbox" id="cg" ${c.grievance_filed ? "checked" : ""}> Grievance / appeal filed</label>
      <div id="gbox" style="${c.grievance_filed ? "" : "display:none"}"><label for="cgn">Grievance number</label><input id="cgn" value="${c.grievance_number || ""}">
        <label for="cgo">Grievance outcome</label><textarea id="cgo" style="min-height:80px">${c.grievance_outcome || ""}</textarea></div>
      <div class="btn-row" style="margin-top:14px"><a class="btn btn-ghost" href="${id ? "#/discipline/" + id : "#/discipline"}">Cancel</a><button class="btn btn-primary">${id ? "Save changes" : "Save case"}</button></div></form>`,
    mount(root) {
      const cr = $("#cr", root), crn = $("#crn", root);
      const askBox = $("#askBox", root);
      cr.onchange = () => { crn.style.display = cr.value ? "none" : ""; if (!cr.value) crn.focus(); askBox.style.display = cr.value === "__ask" && c.coverage !== "requested" ? "" : "none"; };
      const picks = $$("#cpick input", root), all = $("#call", root);
      $("#cexec", root)?.addEventListener("change", e => { $("#callLbl", root).textContent = e.target.checked ? "Entire executive board" : "Entire board"; });
      all.onchange = () => picks.forEach(x => x.checked = all.checked);
      picks.forEach(x => x.onchange = () => { all.checked = picks.length > 0 && picks.every(y => y.checked); });
      $("#cg", root).onchange = e => $("#gbox", root).style.display = e.target.checked ? "" : "none";
      $("#cf", root).onsubmit = async e => {
        e.preventDefault();
        const name = $("#cm", root).value.trim();
        const match = members.find(m => m.full_name.toLowerCase() === name.toLowerCase());
        const g = $("#cg", root).checked;
        const f = { member_name: name, member_id: match?.id || null, case_date: $("#cd", root).value || null, ia_number: $("#ci", root).value.trim() || null,
          ia_administrator: $("#ca", root).value.trim() || null, rep_id: cr.value && cr.value !== "__ask" ? cr.value : null, rep_name: cr.value ? null : (crn.value.trim() || null),
          interview_at: $("#civ", root).value ? new Date($("#civ", root).value).toISOString() : null, interview_location: $("#cil", root).value.trim() || null,
          nature: $("#cn", root).value.trim() || null, disposition: $("#cd2", root).value.trim() || null, punishment: $("#cp", root).value.trim() || null, narrative: $("#cx", root).value.trim() || null,
          status: $("#cs", root).value, grievance_filed: g, grievance_number: g ? $("#cgn", root).value.trim() || null : null, grievance_outcome: g ? $("#cgo", root).value.trim() || null : null };
        if (isExec()) f.exec_only = $("#cexec", root).checked;
        const asking = cr.value === "__ask" && askBox.style.display !== "none";
        const chosen = asking ? picks.filter(x => x.checked).map(x => x.value) : [];
        const who = !chosen.length ? "none" : chosen.length === picks.length ? "all" : "some";
        const users = who === "some" ? chosen : null;
        const newId = await busy(e.submitter, () => api.discipline.save(id, f));
        if (who !== "none") { try { await askBoard(newId, users); } catch (err) { toast(err.message); } }
        else toast(id ? "Changes saved" : "Case saved");
        location.hash = "#/discipline/" + newId;
      };
    }
  };
}

const histText = h => h.action === "created" ? "Created the case" : h.action === "note_added" ? "Added a note" : h.action === "file_added" ? `Attached ${h.changes?.name || "a file"}`
  : h.action === "file_removed" ? `Removed ${h.changes?.name || "a file"}` : h.action === "deleted" ? "Deleted the case"
  : h.action === "rep_requested" ? (h.changes?.whole_board ? `Asked the whole board to cover (${h.changes?.asked ?? 0} asked)` : `Asked ${h.changes?.asked ?? 0} board member${h.changes?.asked === 1 ? "" : "s"} to cover`) : "Edited " + Object.keys(h.changes || {}).map(k => CASE_FIELDS[k] || k).join(", ");
const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round((n || 0) / 1024)) + " KB";

async function viewCase(id) {
  if (!isBoard()) return boardOnlyView("IA case");
  const d = await api.discipline.get(id);
  const c = previewHidesCase(d.case, d.requests || []) ? null : d.case;
  if (!c) return { title: "IA case", back: true, body: html`<div class="empty">This case wasn't found. It may have been deleted.</div>` };
  const can = canEditCase(c);
  const row = (k, v) => v ? html`<tr><td class="muted small" style="width:38%">${CASE_FIELDS[k]}</td><td>${v}</td></tr>` : "";
  return {
    title: c.ia_number || "IA case", back: true,
    body: html`${confidential}
      <div class="meta"><span class="badge ${c.status === "open" ? "b-open" : "b-closed"}">${c.status === "open" ? "Open" : "Closed"}</span>${c.exec_only ? html`<span class="badge b-exec">🔒 Executive board only</span>` : ""}${c.grievance_filed ? html`<span class="badge b-gold">Grievance filed</span>` : ""}</div>
      <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><h1 style="margin:0">${c.member_name}</h1>${can ? html`<a class="btn btn-sm btn-primary" href="#/discipline/${c.id}/edit" style="flex:none">${I.edit || "✏️"} Edit</a>` : ""}</div>
      ${coveragePanel(c, d.requests || [])}
      <div class="card"><table class="simple">${row("case_date", caseDate(c.case_date))}${row("interview_at", c.interview_at ? iaWhen(c.interview_at) : "")}${row("interview_location", c.interview_location)}${row("ia_number", c.ia_number)}${row("ia_administrator", c.ia_administrator)}${row("rep_name", c.rep_name)}${row("nature", c.nature)}${row("disposition", c.disposition)}${row("punishment", c.punishment || (c.status === "open" ? "Pending" : ""))}</table></div>
      <div class="section-title"><h2>Narrative</h2></div><div class="card"><div class="body">${c.narrative ? text(c.narrative) : html`<span class="muted">None written yet.</span>`}</div></div>
      ${c.grievance_filed ? html`<div class="section-title"><h2>Grievance / appeal</h2></div><div class="card"><table class="simple">${row("grievance_number", c.grievance_number)}${row("grievance_outcome", c.grievance_outcome || "Pending")}</table></div>` : ""}
      ${can ? html`<a class="btn btn-primary btn-block" href="#/discipline/${c.id}/edit">Edit case details</a>` : html`<p class="hint center">Only ${c.rep_name || "the assigned rep"} or an administrator can change this case.</p>`}
      <div class="section-title"><h2>Notes</h2><span class="small muted">${d.notes.length}</span></div>
      ${d.notes.map(n => html`<div class="card"><div class="meta"><b>${nameOf(n.author_id)}</b><span>·</span><span>${fmtDate(n.created_at)}</span></div><div class="body">${text(n.body)}</div></div>`)}
      ${can ? html`<form class="card" id="nf"><label for="nt">Add a dated note</label><textarea id="nt" required placeholder="e.g. Attended interview with the member. Next: meeting with the Undersheriff on Jan 8."></textarea>
        <button class="btn btn-primary btn-block" style="margin-top:8px">Add note</button></form>` : d.notes.length ? "" : html`<div class="empty small">No notes.</div>`}
      <div class="section-title"><h2>Files</h2><span class="small muted">${d.files.length}</span></div>
      ${d.files.length ? html`<div class="card list">${d.files.map(f => html`<div class="item"><div class="icon-bubble">${I.doc}</div><div class="grow"><b>${f.name}</b><div class="small muted">${kb(f.size)} · ${nameOf(f.uploaded_by)} · ${ago(f.created_at)}</div></div>
          <button class="btn btn-sm btn-ghost" data-open="${f.id}">Open</button>${can ? html` <button class="btn btn-sm btn-danger" data-rm="${f.id}">Remove</button>` : ""}</div>`)}</div>` : html`<div class="empty small">No files attached.</div>`}
      ${can ? html`<label class="btn btn-ghost btn-block" style="margin-top:8px">${I.download} Attach a file (up to 50 MB)<input type="file" id="cfile" multiple hidden></label>
        <p class="hint">IA notices, letters, PDFs, photos or recordings. Files are stored privately; only board members can open them.</p>` : ""}
      <details class="card" style="margin-top:16px"><summary><b>History</b> <span class="small muted">(${d.history.length} changes)</span></summary>
        <table class="simple" style="margin-top:8px">${d.history.map(h => html`<tr><td class="small nowrap">${fmtDate(h.at)}</td><td class="small"><b>${nameOf(h.actor_id)}</b>: ${histText(h)}
          ${h.action === "edited" ? html`<div class="muted">${Object.entries(h.changes || {}).filter(([k]) => k !== "narrative").map(([k, [o, n]]) => `${CASE_FIELDS[k] || k}: "${o ?? ""}" → "${n ?? ""}"`).join(" · ")}${h.changes?.narrative ? " · Narrative rewritten" : ""}</div>` : ""}</td></tr>`)}</table></details>
      ${isAdmin() ? html`<button class="btn btn-danger btn-block" id="cdel" style="margin-top:16px">Delete this case</button>` : ""}`,
    mount(root) {
      $("#canCover", root)?.addEventListener("click", e => answerRep(c.id, true, e.currentTarget));
      $("#cantCover", root)?.addEventListener("click", e => answerRep(c.id, false, e.currentTarget));
      $("#askMore", root)?.addEventListener("click", () => askModal(c.id, (d.requests || []).map(r => r.user_id), !!c.exec_only));
      $("#nf", root)?.addEventListener("submit", async e => { e.preventDefault(); await busy(e.submitter, () => api.discipline.addNote(c.id, $("#nt", root).value.trim())); toast("Note added"); render(); });
      $$("[data-open]", root).forEach(b => b.onclick = async () => { const f = d.files.find(x => String(x.id) === b.dataset.open); const url = await busy(b, () => api.discipline.fileUrl(f)); window.open(url, "_blank", "noopener"); });
      $$("[data-rm]", root).forEach(b => b.onclick = async () => { const f = d.files.find(x => String(x.id) === b.dataset.rm); if (!await confirmBox("Remove this file?", f.name + " will be deleted. The case history records that it was removed.", "Remove", true)) return; await api.discipline.removeFile(f); toast("File removed"); render(); });
      $("#cfile", root)?.addEventListener("change", async e => {
        const files = [...e.target.files]; if (!files.length) return;
        const big = files.find(f => f.size > 50 * 1048576); if (big) return toast(`${big.name} is over 50 MB.`);
        toast(`Uploading ${files.length} file${files.length === 1 ? "" : "s"}…`, 60000);
        try { for (const f of files) await api.discipline.upload(c.id, f); toast("Attached"); } catch (err) { toast(err.message || "Upload failed"); }
        render();
      });
      $("#cdel", root)?.addEventListener("click", () => modal(html`<h2>Delete this IA case?</h2>
          <p>${c.member_name}${c.ia_number ? " · " + c.ia_number : ""}. The case, its notes and its files are removed. <b>It can't be undone.</b> A copy of the case details stays in the case history for the record.</p>
          <label for="dc">Type <b>DELETE</b> to confirm</label><input id="dc" autocomplete="off">
          <div class="btn-row" style="margin-top:12px"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger" id="dgo" disabled>Delete case</button></div>`,
        (md, close) => { const go = $("#dgo", md); $("#dc", md).oninput = ev => go.disabled = ev.target.value.trim().toUpperCase() !== "DELETE";
          go.onclick = async () => { await busy(go, () => api.discipline.remove(c.id, d.files)); close(); toast("Case deleted"); location.hash = "#/discipline"; }; }));
    }
  };
}

// =====================================================================
//  SECURITY MONITOR (only accounts in security_officers; enforced by the server)
// =====================================================================
function device(ua) {
  ua = ua || "";
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? (ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\sBuild|\))/)?.[1]?.trim() || "Android") : /Windows/.test(ua) ? "Windows PC" : /CrOS/.test(ua) ? "Chromebook" : /Macintosh/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : ua ? "Other device" : "Unknown device";
  const br = /Edg/.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /FxiOS|Firefox/.test(ua) ? "Firefox" : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  const generic = /iPhone|iPad|Windows|Chromebook|Mac|Linux|device/.test(os) ? os : /^(K|Android)$/.test(os) ? "Android phone" : `Android phone (${os})`;
  return { label: br ? `${generic}, ${br}` : generic, mobile: /iPhone|iPad|Android/.test(ua) };
}
const kindLabel = k => ({ sign_in: "Signed in", sign_out: "Signed out", app_open: "Used the app", account_created: "Account created", password_changed: "Changed password",
  password_reset_requested: "Asked for password reset", account_deleted: "Account deleted", signed_out_by_board: "Signed out everywhere (by the board)", vote_link_requested: "Asked for a voting link", signed_out_by_officer: "Signed out everywhere (by you)" }[k] || k);
const methodLabel = m => ({ password: "password", otp: "email link", magiclink: "email link", recovery: "password-reset link" }[m] || m || "");

function secAnalyze(d) {
  const now = new Date(d.now).getTime(), day = 864e5;
  const byUser = new Map(d.members.map(m => [m.id, { ...m, devices: new Map(), ips: new Map(), sessions: [], events: [], last: null }]));
  const touch = (u, at, ip, ua) => {
    const x = byUser.get(u); if (!x) return;
    if (!x.last || at > x.last) x.last = at;
    if (ua) { const k = device(ua).label; const v = x.devices.get(k) || { label: k, first: at, last: at, ips: new Set() }; if (at < v.first) v.first = at; if (at > v.last) v.last = at; if (ip) v.ips.add(ip); x.devices.set(k, v); }
    if (ip) { const v = x.ips.get(ip) || { ip, first: at, last: at }; if (at < v.first) v.first = at; if (at > v.last) v.last = at; x.ips.set(ip, v); }
  };
  d.events.forEach(e => { const x = byUser.get(e.user_id); if (x) x.events.push(e); if (e.ip || e.ua) touch(e.user_id, e.at, e.ip, e.ua); });
  d.sessions.forEach(s => { const x = byUser.get(s.user_id); if (x) x.sessions.push(s); touch(s.user_id, s.last_active || s.started, s.ip, s.ua); });
  const users = [...byUser.values()];
  const recent = (at, days) => at && now - new Date(at).getTime() < days * day;
  const online = users.filter(u => recent(u.last, 15 / 1440)).sort((a, b) => b.last.localeCompare(a.last));
  const alerts = [];
  users.forEach(u => {
    const devs = [...u.devices.values()];
    devs.filter(v => recent(v.first, 7) && devs.some(o => o !== v && o.first < v.first)).forEach(v =>
      alerts.push({ u, level: "warn", text: `New device: ${v.label}`, sub: `First seen ${ago(v.first)}${v.ips.size ? " from " + [...v.ips].join(", ") : ""}` }));
    const d30 = devs.filter(v => recent(v.last, 30)); if (d30.length > 3) alerts.push({ u, level: "warn", text: `${d30.length} different devices in 30 days`, sub: d30.map(v => v.label).join(" · ") });
    const ip30 = [...u.ips.values()].filter(v => recent(v.last, 30)); if (ip30.length > 6) alerts.push({ u, level: "info", text: `${ip30.length} internet addresses in 30 days`, sub: "Often normal for phones on cellular data. Worth a look if combined with a new device." });
    if (!u.active && u.sessions.length) alerts.push({ u, level: "warn", text: "Disabled account still has open sessions", sub: "Use Sign out everywhere." });
    const pw = u.events.find(e => e.kind === "password_changed" && recent(e.at, 7)); if (pw) alerts.push({ u, level: "info", text: "Password changed", sub: ago(pw.at) });
  });
  const ipUsers = new Map();
  users.forEach(u => u.ips.forEach(v => { if (recent(v.last, 30)) ipUsers.set(v.ip, [...(ipUsers.get(v.ip) || []), u]); }));
  ipUsers.forEach((us, ip) => { if (us.length > 1) alerts.push({ u: null, level: "info", text: `${us.length} members used the same internet address ${ip}`, sub: us.map(x => x.name).join(", ") + ". Normal on shared Wi-Fi (station, home); otherwise check." }); });
  alerts.sort((a, b) => (a.level === "warn" ? 0 : 1) - (b.level === "warn" ? 0 : 1));
  return { users, online, alerts, byUser };
}

// ---- Board chat: topics only board members and admins can see -----------------------------
let bcTab = "board";
async function viewBoardChat(startNew) {
  if (!isBoard()) return { title: "Board chat", back: true, body: html`<div class="empty">Board members only.</div>` };
  const all = (await api.boardChat.topics()).filter(t => t.audience !== "exec" || isExec());
  const unread = t => t.message_count > 0 && t.last_message_by !== S.me.id && (!t.read_at || t.last_activity_at > t.read_at);
  const exec = isExec(), tab = exec && bcTab === "exec" ? "exec" : "board";
  const topics = all.filter(t => (t.audience === "exec" ? "exec" : "board") === tab);
  const newIn = a => all.filter(t => (t.audience === "exec" ? "exec" : "board") === a && unread(t)).length;
  return {
    title: "Board chat", back: true,
    body: html`${exec ? html`<div class="seg bc-tabs"><button type="button" data-bctab="board" class="${tab === "board" ? "on" : ""}">Whole board${newIn("board") ? html` <span class="pip">${newIn("board")}</span>` : ""}</button><button type="button" data-bctab="exec" class="${tab === "exec" ? "on" : ""}">Executive board${newIn("exec") ? html` <span class="pip">${newIn("exec")}</span>` : ""}</button></div>` : ""}
      ${tab === "exec" ? html`<div class="secret-seal exec">${I.lock}<div><b>Executive board only.</b> Only the President, Vice President, Secretary and Treasurer can see these topics.</div></div>`
        : html`<div class="secret-seal">${I.lock}<div><b>Board members and administrators only.</b> Everything here is visible to the whole board.</div></div>`}
      <button class="btn btn-primary btn-block" id="newT" style="margin:12px 0">+ Start a new ${tab === "exec" ? "executive board " : ""}topic</button>
      ${topics.length ? html`<div class="card list">${topics.map(t => html`<a class="item bc-topic ${unread(t) ? "unread" : ""}" href="#/boardchat/${t.id}">
          <div class="grow"><b>${t.title}</b>${t.audience === "exec" ? html` ${execBadge("🔒 Exec")}` : ""}${t.muted ? html` <span class="badge b-closed">Muted</span>` : ""}
            <div class="small muted">${t.message_count} message${t.message_count === 1 ? "" : "s"} · ${t.last_message_by ? nameOf(t.last_message_by) + " · " : ""}${ago(t.last_activity_at)}</div></div>
          ${unread(t) ? html`<span class="badge b-rejected">New</span>` : ""}${I.chev}</a>`)}</div>`
        : html`<div class="empty">${tab === "exec" ? "No executive board topics yet." : "No topics yet. Start one for anything the board needs to discuss, like a meeting agenda or a member issue."}</div>`}`,
    mount(root) {
      if (startNew) setTimeout(() => { history.replaceState(null, "", "#/boardchat"); $("#newT", root)?.click(); }, 0);
      $$("[data-bctab]", root).forEach(b => b.onclick = () => { bcTab = b.dataset.bctab; render(); });
      $("#newT", root).onclick = () => modal(html`<h2>Start a new topic</h2><form id="f">
          ${exec ? html`<label>Who can see it</label><div class="seg" id="aud"><button type="button" data-aud="board" class="${tab === "board" ? "on" : ""}">Whole board</button><button type="button" data-aud="exec" class="aud-exec ${tab === "exec" ? "on" : ""}">🔒 Executive board only</button></div>` : ""}
          <label>Send a</label>${kindSeg()}
          <label for="tt">Topic</label><input id="tt" required maxlength="200" placeholder="e.g. January meeting agenda">
          <label for="tb" id="tbl">First message</label><textarea id="tb" required maxlength="5000" placeholder="What does the board need to know or decide?"></textarea>
          ${pollFields()}
          <div class="hint ${tab === "exec" ? "exec-note" : ""}" id="audHint">${tab === "exec" ? "Only the executive board can see this, and they get a notification." : "The whole board can see this and gets a notification."}</div>
          <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Post</button></div></form>`,
        (m, close) => { let aud = tab;
          const readPoll = wirePoll(m, $(".kind-seg", m), $(".poll-box", m), on => {
            $("#tbl", m).textContent = on ? "Poll question" : "First message"; $("#tb", m).placeholder = on ? "e.g. Which date works for the January meeting?" : "What does the board need to know or decide?"; });
          $$("[data-aud]", m).forEach(b => b.onclick = () => { aud = b.dataset.aud; $$("[data-aud]", m).forEach(x => x.classList.toggle("on", x === b));
            $("#audHint", m).classList.toggle("exec-note", aud === "exec"); $("#audHint", m).textContent = aud === "exec" ? "Only the executive board can see this, and they get a notification." : "The whole board can see this and gets a notification."; });
          $("#f", m).onsubmit = async e => {
          e.preventDefault(); const poll = readPoll(); if (poll === false) return;
          const r = await busy(e.submitter, () => api.boardChat.create($("#tt", m).value.trim(), $("#tb", m).value.trim(), exec ? aud : "board", poll));
          api.push.notify("board_chat", r.post); close(); location.hash = "#/boardchat/" + r.topic;
        }; });
    }
  };
}

const pollFields = () => html`<div class="poll-box" style="display:none">
    <div class="poll-opts">${[1, 2].map(n => html`<input class="poll-opt" maxlength="200" placeholder="Choice ${n}">`)}</div>
    <button type="button" class="link poll-add">+ Add a choice</button>
    <label class="check"><input type="checkbox" class="poll-multi"> Allow more than one choice</label>
    <label class="small">Closes (optional)</label><input type="datetime-local" class="poll-end">
    <p class="hint" style="margin:4px 0 0">Everyone who can see this topic can see who picked what. You can close the poll any time.</p></div>`;
const kindSeg = () => html`<div class="seg kind-seg"><button type="button" data-kind="msg" class="on">💬 Message</button><button type="button" data-kind="poll">📊 Poll</button></div>`;
function wirePoll(scope, seg, box, onToggle) {
  $$("[data-kind]", seg).forEach(b => b.onclick = () => { const on = b.dataset.kind === "poll"; $$("[data-kind]", seg).forEach(x => x.classList.toggle("on", x === b));
    box.style.display = on ? "" : "none"; onToggle?.(on); });
  $(".poll-add", box).onclick = () => { const n = $$(".poll-opt", box).length; if (n >= 6) return toast("Up to 6 choices.");
    $(".poll-opts", box).insertAdjacentHTML("beforeend", `<input class="poll-opt" maxlength="200" placeholder="Choice ${n + 1}">`); };
  // Returns null for no poll, false if the poll isn't filled in right, or the poll.
  return () => {
    if (box.style.display === "none") return null;
    const options = $$(".poll-opt", box).map(x => x.value.trim()).filter(Boolean);
    if (options.length < 2) { toast("Add at least 2 choices."); return false; }
    const end = $(".poll-end", box).value; if (end && new Date(end) <= new Date()) { toast("Pick a closing time in the future."); return false; }
    return { options, multi: $(".poll-multi", box).checked, closes_at: end ? new Date(end).toISOString() : null };
  };
}
function pollCard(p) {
  const votes = p.votes || [], closed = !!p.poll_closed_at || (p.poll_closes_at && new Date(p.poll_closes_at) <= new Date());
  const voters = new Set(votes.map(v => v.user_id)).size, mine = votes.filter(v => v.user_id === S.me.id).map(v => v.choice);
  const canClose = !closed && (p.author_id === S.me.id || isAdmin());
  return html`<div class="poll-card"><div class="poll-q">📊 ${p.body}</div>
    <div class="small muted">${p.poll_multi ? "Pick one or more" : "Pick one"}${closed ? " · Closed" : p.poll_closes_at ? ` · Closes ${fmtDay(p.poll_closes_at)} ${new Date(p.poll_closes_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : ""}</div>
    ${p.poll_options.map((o, i) => {
      const who = votes.filter(v => v.choice === i).map(v => nameOf(v.user_id)), pct = voters ? Math.round(who.length / voters * 100) : 0, me = mine.includes(i);
      return html`<button type="button" class="poll-opt-row ${me ? "on" : ""}" ${closed ? "disabled" : ""} data-vote="${p.id}" data-c="${i}">
        <span class="poll-bar" style="width:${pct}%"></span>
        <span class="poll-row"><span>${me ? "✓ " : ""}${o}</span><b>${who.length}</b></span>
        ${who.length ? html`<span class="poll-who">${who.join(", ")}</span>` : ""}</button>`; })}
    <div class="small muted" style="margin-top:4px">${voters} ${voters === 1 ? "person has" : "people have"} answered${!closed && mine.length ? " · Tap your choice again to change it" : ""}${canClose ? html` · <button type="button" class="link" data-pclose="${p.id}">Close poll</button>` : ""}</div></div>`;
}
async function viewBoardTopic(id) {
  if (!isBoard()) return { title: "Board chat", back: true, body: html`<div class="empty">Board members only.</div>` };
  const t = await api.boardChat.topic(id);
  if (!t || (t.audience === "exec" && !isExec())) return { title: "Board chat", back: true, body: html`<div class="empty">${t ? "This topic is for the executive board only." : "This topic was deleted."}</div>` };
  api.boardChat.markRead(id).then(refreshCounts).catch(() => {});
  const canDelTopic = isAdmin() || t.created_by === S.me.id;
  let lastDay = "";
  const bubble = p => {
    const mine = p.author_id === S.me.id, day = new Date(p.created_at).toDateString();
    const sep = day !== lastDay ? html`<div class="bc-day">${day === new Date().toDateString() ? "Today" : fmtDay(p.created_at)}</div>` : ""; lastDay = day;
    const who = S.names.get(p.author_id);
    return html`${sep}<div class="bc-msg ${mine ? "mine" : ""}">${mine ? "" : photoOf(who?.avatar_path, who?.full_name || nameOf(p.author_id), 32)}
      <div class="bc-bubble">${mine ? "" : html`<div class="bc-who">${nameOf(p.author_id)}${who?.title ? html` <span class="muted">· ${who.title}</span>` : ""}</div>`}
        ${p.poll_options ? pollCard(p) : html`<div class="body">${text(p.body)}</div>`}
        <div class="bc-meta">${new Date(p.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}${mine || isAdmin() ? html` · <button type="button" class="link bc-del" data-del="${p.id}">Delete</button>` : ""}</div></div></div>`;
  };
  return {
    title: "Board chat", back: true,
    body: html`<div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><h1 style="margin:0;font-size:1.25rem">${t.title}</h1>
        <button type="button" class="btn btn-sm btn-ghost" id="mute" style="flex:none">${t.muted ? "🔔 Unmute" : "🔕 Mute"}</button></div>
      ${t.audience === "exec" ? html`<div class="secret-seal exec" style="margin-top:8px">${I.lock}<div><b>Executive board only.</b> President, Vice President, Secretary and Treasurer.</div></div>` : ""}
      <div class="small muted" style="margin:4px 0 10px">Started by ${nameOf(t.created_by)} · ${fmtDay(t.created_at)}${t.muted ? " · You won't get notifications for this topic" : ""}</div>
      <div class="bc-thread" id="bcThread">${t.posts.map(bubble)}</div>
      <form class="card bc-compose" id="bcf">${kindSeg()}<textarea id="bcb" required maxlength="5000" placeholder="${t.audience === "exec" ? "Write a reply to the executive board…" : "Write a reply to the board…"}" rows="3"></textarea>
        ${pollFields()}
        <button class="btn btn-primary btn-block" style="margin-top:8px">Send</button></form>
      ${canDelTopic ? html`<button type="button" class="btn btn-ghost btn-block btn-sm" id="delT" style="margin-top:6px">Delete this topic</button>` : ""}`,
    mount(root) {
      const last = $$(".bc-msg", root).pop(); last?.scrollIntoView({ block: "end" });
      const bcb = $("#bcb", root);
      const readPoll = wirePoll(root, $(".bc-compose .kind-seg", root), $(".bc-compose .poll-box", root), on => {
        bcb.placeholder = on ? "Poll question, e.g. Which date works for the January meeting?" : "Write a reply…"; bcb.focus(); });
      $("#bcf", root).onsubmit = async e => {
        e.preventDefault(); const body = bcb.value.trim(); if (!body) return;
        const poll = readPoll(); if (poll === false) return;
        const pid = await busy(e.submitter, () => api.boardChat.post(id, body, poll)); api.push.notify("board_chat", pid); render();
      };
      $$("[data-vote]", root).forEach(b => b.onclick = async () => {
        const p = t.posts.find(x => x.id === b.dataset.vote), c = +b.dataset.c;
        const mine = (p.votes || []).filter(v => v.user_id === S.me.id).map(v => v.choice);
        const next = p.poll_multi ? (mine.includes(c) ? mine.filter(x => x !== c) : [...mine, c]) : (mine.includes(c) ? [] : [c]);
        try { await api.boardChat.vote(p.id, next); render(); } catch (err) { toast(err.message); }
      });
      $$("[data-pclose]", root).forEach(b => b.onclick = async () => {
        if (!await confirmBox("Close this poll?", "No one can change their answer after it's closed.", "Close poll")) return;
        await api.boardChat.closePoll(b.dataset.pclose); render(); });
      $("#mute", root).onclick = async () => { await api.boardChat.setMuted(id, !t.muted); toast(t.muted ? "Notifications on for this topic" : "Muted. You won't get notifications for this topic."); render(); };
      $$("[data-del]", root).forEach(b => b.onclick = async () => { if (!await confirmBox("Delete this message?", "It's removed for the whole board.", "Delete", true)) return; await api.boardChat.removePost(b.dataset.del); render(); });
      $("#delT", root)?.addEventListener("click", async () => { if (!await confirmBox("Delete this topic?", "The topic and all its messages are removed for the whole board.", "Delete", true)) return; await api.boardChat.removeTopic(id); toast("Topic deleted"); location.hash = "#/boardchat"; });
      // Check for new messages every 20 seconds while this topic is open.
      const here = location.hash, sig = x => x.posts.length + ":" + x.posts.reduce((a, p) => a + (p.votes || []).length + (p.poll_closed_at ? 1000 : 0), 0), n = sig(t);
      const tick = setInterval(async () => {
        if (location.hash !== here || !document.body.contains(root)) return clearInterval(tick);
        if ($("#bcb", root)?.value) return;
        const x = await api.boardChat.topic(id).catch(() => null);
        if (x && sig(x) !== n) { clearInterval(tick); render(); }
      }, 20000);
    }
  };
}

let secQuery = "", secTab = "overview", secDays = 30, secSort = "last", secType = "", secUser = "", secAct = "", secShowOpens = false;
function secCsv(rows, who) {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["Date,Time,Member,Event,Method,Device,Internet address", ...rows.map(e => { const d = new Date(e.at);
    return [d.toLocaleDateString(), d.toLocaleTimeString(), who(e.user_id, e), kindLabel(e.kind), methodLabel(e.detail?.method), e.ua ? device(e.ua).label : "", e.ip || ""].map(q).join(","); })].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `security-activity-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
}
// ---- Monthly backup to Google Drive (security officer only) ----
function backupScript(key) {
  return `// KCSO FOPLC Member Hub: monthly backup to Google Drive.
// Keep this script private. The backup key below opens the union's records.
const URL = ${JSON.stringify(C.supabaseUrl + "/rest/v1/rpc/backup_export")};
const ANON = ${JSON.stringify(C.supabaseAnonKey)};
const KEY = ${JSON.stringify(key)};
const FOLDER = "FOPLC Member Hub backups";
const ORDER = ["Members", "IA cases", "IA notes", "IA history", "Board votes", "Board ballots", "Member votes"];

// Run this once. It backs up now, then on the 1st of every month.
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("runBackup").timeBased().onMonthDay(1).atHour(6).create();
  runBackup();
}

function runBackup() {
  const res = UrlFetchApp.fetch(URL, { method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { apikey: ANON, Authorization: "Bearer " + ANON }, payload: JSON.stringify({ p_key: KEY }) });
  if (res.getResponseCode() !== 200) throw new Error("Backup failed: " + res.getContentText());
  const data = JSON.parse(res.getContentText());
  const it = DriveApp.getFoldersByName(FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  const ss = SpreadsheetApp.create("Member Hub backup " + Utilities.formatDate(new Date(), "America/Detroit", "yyyy-MM-dd"));
  DriveApp.getFileById(ss.getId()).moveTo(folder);
  ORDER.forEach((name, i) => {
    const rows = data[name] || [];
    const sh = i === 0 ? ss.getSheets()[0].setName(name) : ss.insertSheet(name);
    const head = rows.length ? Object.keys(rows[0]) : ["(none)"];
    const cell = v => v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : typeof v === "string" ? v.slice(0, 49000) : v;
    const values = [head].concat(rows.map(r => head.map(h => cell(r[h]))));
    sh.getRange(1, 1, values.length, head.length).setValues(values);
    sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight("bold");
  });
}
`;
}
async function mountBackupCard(box) {
  if (!box) return;
  let st; try { st = await api.backup.status(); } catch (e) { box.innerHTML = rend(html`<h2>Monthly Google Drive backup</h2><div class="err">${e.message}</div>`); return; }
  box.innerHTML = rend(html`<h2>Monthly Google Drive backup</h2>
    ${st.on ? html`<p class="small"><span class="badge b-open">On</span> Set up ${fmtDay(st.created_at)}. ${st.last_used_at ? html`Last backup <b>${fmtDate(st.last_used_at)}</b> (${st.last_rows} rows).` : html`<b>No backup has run yet.</b> Open the script in Google and run <b>setup</b>.`}</p>`
      : html`<p class="small">On the 1st of each month, a new spreadsheet with members, IA cases (including executive-only, with notes and history), board votes with ballots, and member vote totals is saved to a private folder in your Google Drive. Dates of birth and secret-ballot choices are never included.</p>`}
    <button type="button" class="btn ${st.on ? "btn-ghost" : "btn-primary"} btn-block" id="bkSetup">${st.on ? "Set up again (new key)" : "Set up the backup"}</button>
    ${st.on ? html`<button type="button" class="btn btn-ghost btn-block" id="bkOff" style="margin-top:8px">Turn off backup</button>` : ""}`);
  $("#bkSetup", box).onclick = async () => {
    if (st.on && !await confirmBox("Make a new backup key?", "The script already in your Google Drive will stop working. You'll paste the new script in its place.", "Make a new key")) return;
    let key; try { key = await api.backup.newKey(); } catch (e) { return toast(e.message); }
    const code = backupScript(key);
    modal(html`<h2>Set up the monthly backup</h2>
      <p class="small">Do this on a computer, signed in to <b>the union's Google account</b> (not your personal one). A private or incognito window makes that easy. It takes about 5 minutes, once.</p>
      <ol class="small" style="padding-left:18px;line-height:1.5">
        <li>Tap <b>Copy the script</b> below.</li>
        <li>Go to <b>script.google.com</b> and click <b>New project</b>.</li>
        <li>Clear out the sample code, paste, and click the <b>Save</b> icon. Name the project "Member Hub backup".</li>
        <li>In the function menu at the top, pick <b>setup</b>, then click <b>Run</b>.</li>
        <li>Google asks for permission: click <b>Review permissions</b>, choose the union's account, then <b>Advanced → Go to Member Hub backup</b> and <b>Allow</b>. Google shows this warning for any script you write yourself.</li>
        <li>Check Google Drive for the folder <b>FOPLC Member Hub backups</b> with today's backup in it.</li>
      </ol>
      <p class="hint">After that it runs by itself on the 1st of every month at about 6 AM. If a backup ever fails, Google emails the union's account. <b>Keep the script private:</b> anyone with it can download the backup. This key is shown only now.</p>
      <textarea readonly rows="6" style="width:100%;font-family:monospace;font-size:11px" id="bkCode">${code}</textarea>
      <button class="btn btn-primary btn-block" id="bkCopy" style="margin-top:8px">Copy the script</button>
      <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`,
      (m) => { $("#bkCopy", m).onclick = async () => { try { await navigator.clipboard.writeText(code); toast("Script copied"); } catch { $("#bkCode", m).select(); toast("Select all and copy"); } }; });
    mountBackupCard(box);
  };
  $("#bkOff", box)?.addEventListener("click", async () => {
    if (!await confirmBox("Turn off the monthly backup?", "The script in your Google Drive will stop working. Backups already saved in Drive stay there; remove them in Drive if you no longer need them.", "Turn off", true)) return;
    try { await api.backup.turnOff(); toast("Backup turned off"); mountBackupCard(box); } catch (e) { toast(e.message); }
  });
}
async function viewSecurity() {
  if (!S.secOfficer || viewAs()) return { title: "Not found", back: true, body: html`<div class="empty">This page isn't available.</div>` };
  const d = await api.security.data(secDays);
  const A = secAnalyze(d);
  const who = (id, e) => A.byUser.get(id)?.name || e?.detail?.name || "Deleted account";
  const since = Date.now() - secDays * 864e5;
  const inRange = e => new Date(e.at).getTime() >= since;
  const signIns = d.events.filter(e => e.kind === "sign_in" && inRange(e));
  const today = d.events.filter(e => e.kind === "sign_in" && new Date(e.at).toDateString() === new Date().toDateString());
  const allDevices = A.users.flatMap(u => [...u.devices.values()].map(v => ({ ...v, u })));
  const warn = A.alerts.filter(a => a.level === "warn").length;

  const stat = (n, label, tab, cls = "") => html`<button type="button" class="${cls}" data-tab="${tab}"><b>${n}</b><span>${label}</span></button>`;
  const tabs = [["overview", "Overview"], ["members", "Members"], ["activity", "Activity"], ["devices", "Devices"]];

  // ----- Overview
  const overview = html`
    <div class="section-title"><h2>Alerts</h2><span class="small muted">${A.alerts.length}</span></div>
    ${A.alerts.length ? html`<div class="card list">${A.alerts.map(a => html`<button class="item" ${a.u ? raw(`data-u="${esc(a.u.id)}"`) : ""}><div class="icon-bubble">${a.level === "warn" ? "⚠️" : "ℹ️"}</div><div class="grow">${a.u ? html`<b>${a.u.name}</b>: ` : ""}${a.text}<div class="small muted">${a.sub}</div></div>${a.u ? I.chev : ""}</button>`)}</div>`
      : html`<div class="bz-clear">${I.check} <b>Nothing unusual.</b></div>`}
    <div class="section-title"><h2>Online now</h2><span class="small muted">active in the last 15 minutes</span></div>
    ${A.online.length ? html`<div class="card list">${A.online.map(u => { const dv = [...u.devices.values()].sort((a, b) => b.last.localeCompare(a.last))[0];
        return html`<button class="item" data-u="${u.id}"><div class="grow"><b>${u.name}</b><div class="small muted">${dv ? dv.label : ""} · ${ago(u.last)}</div></div>${I.chev}</button>`; })}</div>`
      : html`<div class="card small muted">No one right now.</div>`}
    <div class="section-title"><h2>Latest sign-ins</h2><button type="button" class="link small" data-tab="activity">See all activity →</button></div>
    ${signIns.length ? html`<div class="card list">${signIns.slice(0, 8).map(e => html`<button class="item" data-u="${e.user_id || ""}"><div class="grow"><b>${who(e.user_id, e)}</b><div class="small muted">${fmtDate(e.at)}${e.ua ? " · " + device(e.ua).label : ""}${e.ip ? " · " + e.ip : ""}</div></div>${I.chev}</button>`)}</div>`
      : html`<div class="card small muted">No sign-ins in this period.</div>`}`;

  // ----- Members
  const flags = u => {
    const f = [], devs = [...u.devices.values()];
    if (devs.some(v => Date.now() - new Date(v.first) < 7 * 864e5 && devs.some(o => o !== v && o.first < v.first))) f.push(["New device", "b-pending"]);
    if ([...u.ips.values()].filter(v => Date.now() - new Date(v.last) < 30 * 864e5).length > 6) f.push(["Many IPs", "b-pending"]);
    if (!u.last) f.push(["Not seen", "b-closed"]);
    if (!u.active) f.push(["Disabled", "b-rejected"]);
    return f;
  };
  const sorters = { last: (a, b) => (b.last || "").localeCompare(a.last || ""), devices: (a, b) => b.devices.size - a.devices.size || a.name.localeCompare(b.name),
    ips: (a, b) => b.ips.size - a.ips.size || a.name.localeCompare(b.name), name: (a, b) => a.name.localeCompare(b.name),
    flagged: (a, b) => flags(b).length - flags(a).length || (b.last || "").localeCompare(a.last || "") };
  const members = [...A.users].sort(sorters[secSort] || sorters.last);
  const membersTab = html`
    <div class="sec-tools"><input type="search" id="sq" placeholder="Search name, email, badge" value="${secQuery}">
      <select id="ssort" aria-label="Sort members">${[["last", "Last seen"], ["flagged", "Flagged first"], ["devices", "Most devices"], ["ips", "Most internet addresses"], ["name", "Name A–Z"]].map(([v, l]) => html`<option value="${v}" ${secSort === v ? "selected" : ""}>Sort: ${l}</option>`)}</select></div>
    <div class="card list" id="slist">${members.map(u => html`<button class="item" data-u="${u.id}" data-q="${[u.name, u.email, u.badge].join(" ").toLowerCase()}"><div class="grow"><b>${u.name}</b> ${flags(u).map(([t, c]) => html`<span class="badge ${c}">${t}</span> `)}
        <div class="small muted">${u.last ? "Last seen " + ago(u.last) : "Not seen in " + secDays + " days"} · ${u.devices.size} device${u.devices.size === 1 ? "" : "s"} · ${u.ips.size} IP${u.ips.size === 1 ? "" : "s"} · ${u.sessions.length} open session${u.sessions.length === 1 ? "" : "s"}</div></div>${I.chev}</button>`)}</div>`;

  // ----- Activity
  const kinds = [...new Set(d.events.map(e => e.kind))].filter(k => k !== "app_open").sort((a, b) => kindLabel(a).localeCompare(kindLabel(b)));
  const aq = secAct.toLowerCase();
  const acts = d.events.filter(e => inRange(e) && (secShowOpens || e.kind !== "app_open" || secType === "app_open") && (!secType || e.kind === secType) && (!secUser || e.user_id === secUser)
    && (!aq || [who(e.user_id, e), e.ip, e.ua ? device(e.ua).label : "", kindLabel(e.kind)].join(" ").toLowerCase().includes(aq)));
  const byDay = []; acts.slice(0, 400).forEach(e => { const k = new Date(e.at).toDateString(); const g = byDay[byDay.length - 1]; if (g && g.k === k) g.rows.push(e); else byDay.push({ k, at: e.at, rows: [e] }); });
  const dayLabel = at => { const x = new Date(at), t = new Date(); const y = new Date(t); y.setDate(t.getDate() - 1);
    return x.toDateString() === t.toDateString() ? "Today" : x.toDateString() === y.toDateString() ? "Yesterday" : x.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }); };
  const activityTab = html`
    <div class="sec-tools">
      <select id="stype" aria-label="Event type"><option value="">All events</option>${kinds.map(k => html`<option value="${k}" ${secType === k ? "selected" : ""}>${kindLabel(k)}</option>`)}<option value="app_open" ${secType === "app_open" ? "selected" : ""}>Used the app</option></select>
      <select id="suser" aria-label="Member"><option value="">All members</option>${[...A.users].sort((a, b) => a.name.localeCompare(b.name)).map(u => html`<option value="${u.id}" ${secUser === u.id ? "selected" : ""}>${u.name}</option>`)}</select>
      <input type="search" id="sact" placeholder="Search IP, device or name" value="${secAct}">
    </div>
    <div class="row" style="justify-content:space-between;margin:4px 2px 8px;gap:8px;flex-wrap:wrap">
      <label class="check small" style="margin:0"><input type="checkbox" id="sopen" ${secShowOpens ? "checked" : ""}> Include "Used the app"</label>
      <span class="small muted">${acts.length} event${acts.length === 1 ? "" : "s"}${acts.length > 400 ? " · showing newest 400" : ""}</span>
      <button type="button" class="btn btn-sm btn-ghost" id="scsv" ${acts.length ? "" : "disabled"}>${I.download || ""} Spreadsheet</button>
    </div>
    ${byDay.length ? byDay.map(g => html`<div class="sec-day">${dayLabel(g.at)} <span class="muted">· ${g.rows.length}</span></div>
      <div class="card list">${g.rows.map(e => html`<button class="item" data-u="${e.user_id || ""}"><div class="sec-time">${new Date(e.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</div>
        <div class="grow"><b>${who(e.user_id, e)}</b> <span class="sec-kind k-${e.kind}">${kindLabel(e.kind)}</span>${e.detail?.method ? html` <span class="small muted">by ${methodLabel(e.detail.method)}</span>` : ""}
          <div class="small muted">${e.ua ? device(e.ua).label : ""}${e.detail?.app === true ? " (app)" : ""}${e.ip ? " · " + e.ip : ""}</div></div></button>`)}</div>`)
      : html`<div class="card small muted">No activity matches these filters.</div>`}`;

  // ----- Devices
  const devicesTab = html`
    <p class="small muted" style="margin:0 2px 8px">Every device used in the last ${secDays} days, newest first. A device is a browser on a phone or computer.</p>
    <div class="card list">${allDevices.sort((a, b) => b.last.localeCompare(a.last)).map(v => html`<button class="item" data-u="${v.u.id}"><div class="grow"><b>${v.label}</b> · ${v.u.name}
      ${Date.now() - new Date(v.first) < 7 * 864e5 ? html` <span class="badge b-pending">New this week</span>` : ""}
      <div class="small muted">Last used ${ago(v.last)} · first seen ${fmtDay(v.first)}${v.ips.size ? " · " + [...v.ips].slice(0, 3).join(", ") + (v.ips.size > 3 ? ` +${v.ips.size - 3}` : "") : ""}</div></div>${I.chev}</button>`)}</div>`;

  return {
    title: "Security monitor", back: true,
    body: html`<div class="secret-seal">${I.lock}<div><b>Only you can see this page.</b> Sign-ins, devices and internet (IP) addresses. It never shows how anyone voted.</div></div>
      <div class="sec-range"><span class="small muted">Showing</span><select id="sdays" aria-label="Time period">${[[1, "Today"], [7, "Last 7 days"], [30, "Last 30 days"], [90, "Last 90 days"], [365, "Last 12 months"]].map(([v, l]) => html`<option value="${v}" ${secDays === v ? "selected" : ""}>${l}</option>`)}</select></div>
      <div class="bz-stats sec-stats">
        ${stat(A.online.length, "Online now", "overview", A.online.length ? "warm" : "")}
        ${stat(today.length, "Sign-ins today", "activity")}
        ${stat(A.alerts.length, "Alerts", "overview", warn ? "hot" : "")}
        ${stat(allDevices.length, "Devices", "devices")}
      </div>
      <div class="seg sec-tabs" role="tablist">${tabs.map(([k, l]) => html`<button type="button" role="tab" data-tab="${k}" class="${secTab === k ? "on" : ""}" aria-selected="${secTab === k}">${l}</button>`)}</div>
      <div id="spane">${secTab === "members" ? membersTab : secTab === "activity" ? activityTab : secTab === "devices" ? devicesTab : overview}</div>
      <p class="small muted" style="margin-top:14px">Internet addresses identify a connection, not an exact place. Records are deleted after about 13 months.</p>
      <div class="card" style="margin-top:16px" id="bkCard"><h2>Monthly Google Drive backup</h2><div class="small muted">Loading…</div></div>
      <div class="card danger-card" style="margin-top:16px"><h2>Reset all logs</h2>
        <p class="small">For clearing test activity before the app goes live. Permanently deletes the <b>audit log</b>, this <b>security monitor history</b> and every <b>IA case history</b>. No copy is kept. Members, votes, messages and IA cases themselves are not touched.</p>
        <button type="button" class="btn btn-danger btn-block" id="resetLogs">Reset all logs…</button></div>`,
    mount(root) {
      $$("[data-tab]", root).forEach(b => b.onclick = e => { e.stopPropagation(); secTab = b.dataset.tab; render(); });
      mountBackupCard($("#bkCard", root));
      $("#resetLogs", root).onclick = () => modal(html`<h2>Reset all logs?</h2>
          <p>This permanently deletes:</p><ul class="small"><li>the audit log</li><li>sign-in, device and IP history in the Security monitor</li><li>the change history on every IA case</li></ul>
          <p><b>No copy is kept and it can't be undone.</b> Members, votes, messages, board chat and IA cases are not touched.</p>
          <label for="dc">Type <b>RESET</b> to confirm</label><input id="dc" autocomplete="off">
          <div class="btn-row" style="margin-top:12px"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger" id="dgo" disabled>Reset all logs</button></div>`,
        (md, close) => { const go = $("#dgo", md); $("#dc", md).oninput = ev => go.disabled = ev.target.value.trim().toUpperCase() !== "RESET";
          go.onclick = async () => { const r = await busy(go, () => api.security.resetLogs($("#dc", md).value.trim().toUpperCase())); close();
            toast(`Logs cleared: ${r.audit} audit, ${r.security} security, ${r.ia_history} IA history entries.`, 5000); render(); }; });
      $("#sdays", root).onchange = e => { secDays = +e.target.value; render(); };
      const sq = $("#sq", root); if (sq) { const filt = () => { const q = secQuery.toLowerCase(); $$("#slist [data-u]", root).forEach(b => b.style.display = b.dataset.q.includes(q) ? "" : "none"); }; sq.oninput = e => { secQuery = e.target.value; filt(); }; filt(); }
      $("#ssort", root)?.addEventListener("change", e => { secSort = e.target.value; render(); });
      $("#stype", root)?.addEventListener("change", e => { secType = e.target.value; render(); });
      $("#suser", root)?.addEventListener("change", e => { secUser = e.target.value; render(); });
      $("#sopen", root)?.addEventListener("change", e => { secShowOpens = e.target.checked; render(); });
      const sa = $("#sact", root); if (sa) sa.oninput = () => { clearTimeout(sa._t); sa._t = setTimeout(() => { secAct = sa.value; render().then(() => { const n = $("#sact"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 400); };
      $("#scsv", root)?.addEventListener("click", () => secCsv(acts, who));
      root.addEventListener("click", e => { const b = e.target.closest("[data-u]"); if (b && b.dataset.u && A.byUser.get(b.dataset.u)) secMember(A.byUser.get(b.dataset.u)); });
    }
  };
}

function secMember(u) {
  if (!u) return;
  const devs = [...u.devices.values()].sort((a, b) => b.last.localeCompare(a.last));
  const ips = [...u.ips.values()].sort((a, b) => b.last.localeCompare(a.last));
  modal(html`<h2>${u.name}</h2>
    <p class="small muted">${roleLabel(u.role)}${u.badge ? " · #" + u.badge : ""} · ${u.email || ""}<br>Joined ${fmtDate(u.joined)}${u.last_sign_in ? " · Last sign-in " + fmtDate(u.last_sign_in) : ""}</p>
    <h3>Open sessions (${u.sessions.length})</h3>
    ${u.sessions.length ? html`<table class="simple">${u.sessions.map(s => html`<tr><td>${device(s.ua).label}<div class="small muted">${s.ip || ""}${s.method ? " · by " + methodLabel(s.method) : ""}</div></td><td class="small muted">Started ${ago(s.started)}<br>Active ${ago(s.last_active)}</td></tr>`)}</table>` : html`<p class="small muted">None.</p>`}
    <h3>Devices (90 days)</h3>
    ${devs.length ? html`<table class="simple">${devs.map(v => html`<tr><td>${v.label}<div class="small muted">${[...v.ips].slice(0, 4).join(", ")}${v.ips.size > 4 ? " …" : ""}</div></td><td class="small muted">First ${ago(v.first)}<br>Last ${ago(v.last)}</td></tr>`)}</table>` : html`<p class="small muted">None recorded.</p>`}
    <h3>Internet addresses (${ips.length})</h3>
    <p class="small">${ips.map(v => v.ip).join(", ") || "None recorded."}</p>
    <h3>Activity</h3>
    <div style="max-height:220px;overflow:auto"><table class="simple">${u.events.slice(0, 100).map(e => html`<tr><td class="small nowrap">${fmtDate(e.at)}</td><td class="small">${kindLabel(e.kind)}${e.detail?.method ? " · " + methodLabel(e.detail.method) : ""}<div class="muted">${e.ua ? device(e.ua).label : ""} ${e.ip || ""}</div></td></tr>`)}</table></div>
    <div class="btn-row" style="margin-top:14px"><button class="btn btn-ghost" data-close>Close</button>
      ${u.id !== S.me.id ? html`<button class="btn btn-danger" id="so">Sign out everywhere</button>` : ""}</div>
    <p class="hint">Signing out ends every session on every device. They must sign in again with their password. A device that was already open can keep working for up to an hour. If you suspect someone else has their password, also disable the account in Admin → Members & roles, or ask them to reset their password.</p>`,
    (m, close) => $("#so", m)?.addEventListener("click", async e => {
      if (!await confirmBox(`Sign ${u.name} out everywhere?`, "Every device they're signed in on will be signed out. This is recorded in the security log.", "Sign out everywhere", true)) return;
      const n = await api.security.signOut(u.id); close(); toast(`Signed out of ${n} session${n === 1 ? "" : "s"}`); render();
    }));
}

// =====================================================================
//  ADMIN
// =====================================================================
const adminOnly = title => ({ title, back: true, body: html`<div class="err">Administrators only.</div>` });
async function viewAdmin() {
  if (!isAdmin()) return adminOnly("Admin");
  const [members, pending, invites, settings] = await Promise.all([api.admin.members(), api.posts.pending(), api.admin.invites(), api.ask.settings().catch(() => ({}))]);
  const tile = (href, icon, label, sub) => html`<a class="item" href="${href}"><div class="icon-bubble">${icon}</div><div class="grow"><b>${label}</b><div class="small muted">${sub}</div></div>${I.chev}</a>`;
  return {
    title: "Admin panel", back: true,
    body: html`<div class="card list">
        ${tile("#/admin/moderation", I.community, "Approve posts", pending.length ? `${pending.length} waiting for review` : "Nothing waiting")}
        ${tile("#/admin/invites", I.key, "Invite a member", `${invites.filter(i => !i.used_by && !i.revoked).length} unused · ${invites.filter(i => i.used_by).length} used`)}
        ${tile("#/admin/roster", I.people, "Not joined yet", "Union members who haven't joined the app")}
        ${tile("#/admin/members", I.people, "Members & roles", `${members.filter(m => m.active).length} active members`)}
        ${tile("#/votes/new", I.vote, "Create a vote", "Motions, bylaw changes, surveys")}
        ${tile("#/directory", I.user, "Board directory", "Who's on the board and how to reach them")}
        ${tile("#/admin/ask", I.doc, "Documents", "Upload files and load the contract, HR, policy, By-Laws & seniority")}
        ${tile("#/admin/audit", I.shield, "Audit log", "Record of admin actions")}
        ${tile("#/admin/push", I.bell, "Notifications setup", C.vapidPublicKey ? "Configured" : "Not set up yet")}
      </div>
      <div class="card"><label class="row" style="gap:12px;align-items:flex-start;margin:0"><input type="checkbox" id="vel" ${settings.vote_email_link === true ? "checked" : ""} style="width:auto;margin-top:4px">
        <div class="grow"><b>Require an emailed link to vote</b><div class="small muted">Members get a one-time link by email and vote within 30 minutes. Turn on only after email setup (guide Step 8) is done. Turn off for everyone at once if email has an outage during a vote.</div></div></label></div>
      <p class="small muted">Announcements are posted from the Home tab. Board-member messages are in the Ask Board tab.</p>`,
    mount(root) {
      $("#vel", root).onchange = async e => {
        const on = e.target.checked;
        if (!await confirmBox(on ? "Require emailed voting links?" : "Turn off emailed voting links?", on ? "Members will need to open a link sent to their email before they can vote. Make sure email setup (Step 8) is finished first." : "Members will be able to vote right after signing in, without an emailed link.", on ? "Turn on" : "Turn off", !on)) { e.target.checked = !on; return; }
        try { await api.ask.setSetting("vote_email_link", on); toast(on ? "Emailed voting links are on" : "Emailed voting links are off"); } catch (err) { e.target.checked = !on; toast(err.message); }
      };
    }
  };
}

async function viewModeration() {
  if (!isAdmin()) return adminOnly("Approve posts");
  const pending = await api.posts.pending();
  const all = await api.posts.list();
  return {
    title: "Approve posts", back: true,
    body: html`<p class="small muted">Approve posts that are respectful and appropriate for all members. If you reject a post, the author can see your reason.</p>
      ${pending.length ? pending.map(p => { const parent = p.parent_id && all.find(x => x.id === p.parent_id);
        return html`<div class="card"><div class="meta"><b>${nameOf(p.author_id)}</b><span>·</span><span>${ago(p.created_at)}</span>${parent ? html`<span class="badge b-closed">Reply to “${parent.title || "post"}”</span>` : ""}</div>
          ${p.title ? html`<h2>${p.title}</h2>` : ""}<div class="body">${text(p.body)}</div>
          <div class="btn-row" style="margin-top:12px"><button class="btn btn-sm btn-danger" data-rej="${p.id}">Reject</button><button class="btn btn-sm btn-primary" data-ok="${p.id}">${I.check} Approve</button></div></div>`; })
        : html`<div class="empty">${I.check} All caught up. No posts waiting.</div>`}`,
    mount(root) {
      $$("[data-ok]", root).forEach(b => b.onclick = async () => { await busy(b, () => api.posts.moderate(b.dataset.ok, true)); toast("Approved"); render(); });
      $$("[data-rej]", root).forEach(b => b.onclick = () => modal(html`<h2>Reject post</h2><form id="f"><label for="r">Reason (shown to the author)</label><textarea id="r" style="min-height:80px" placeholder="e.g. Please send this to the board privately instead."></textarea>
          <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger">Reject</button></div></form>`,
        (m, close) => $("#f", m).onsubmit = async e => { e.preventDefault(); await busy(e.submitter, () => api.posts.moderate(b.dataset.rej, false, $("#r", m).value.trim())); close(); render(); }));
    }
  };
}

// =====================================================================
//  BOARD VOTES: the board votes on a question between meetings
// =====================================================================
const BV_REASON = { majority: "a majority of the board agreed", "everyone voted": "everyone voted", deadline: "the deadline passed", "closed early": "closed early by its creator or an admin" };
const bvTally = v => v.options.map((o, i) => ({ o, i, who: (v.ballots || []).filter(b => b.choice === i) }));
let bvTab = "open";
async function viewBoardVotes() {
  if (!isBoard()) return { title: "Board votes", back: true, body: html`<div class="err">Board members only.</div>` };
  const [all, mine] = await Promise.all([api.bvotes.list(), api.bvotes.myBallots()]);
  const open = all.filter(v => v.status === "open"), closed = all.filter(v => v.status === "closed");
  const list = bvTab === "open" ? open : closed;
  return {
    title: "Board votes", back: true,
    body: html`<a class="btn btn-primary btn-block" href="#/bvotes/new">+ New vote</a>
      <div class="seg" style="margin:12px 0 10px"><button class="${bvTab === "open" ? "on" : ""}" data-t="open">Open (${open.length})</button><button class="${bvTab === "closed" ? "on" : ""}" data-t="closed">Record (${closed.length})</button></div>
      ${bvTab === "closed" && closed.length ? html`<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn btn-sm btn-ghost" id="bvCsv">${I.download} Spreadsheet</button></div>` : ""}
      ${list.length ? html`<div class="card list">${list.map(v => { const voted = mine.find(b => b.vote_id === v.id); return html`<a class="item" href="#/bvotes/${v.id}"><div class="icon-bubble">🗳️</div><div class="grow">
          <b>${v.title}</b>${v.audience === "exec" ? html` ${execBadge("🔒 Executive board", "exec-tag")}` : ""}
          <div class="small muted">${v.status === "open" ? html`${voted ? "✓ You voted" : html`<b style="color:var(--danger,#b42318)">Your vote needed</b>`} · closes ${fmtDate(v.closes_at)}` : html`<b>${v.result}</b> · ${fmtDay(v.closed_at)}${v.shared_at ? " · shared with members" : ""}`}</div></div>${I.chev}</a>`; })}</div>`
        : html`<div class="empty">${bvTab === "open" ? "No open board votes." : "No closed board votes yet."}</div>`}
      <p class="small muted" style="margin-top:10px">Board votes are recorded: everyone on the board sees how each member voted. A vote closes as soon as one choice has more than half of the board, when everyone has voted, or at its deadline.</p>`,
    mount(root) {
      $$("[data-t]", root).forEach(b => b.onclick = () => { bvTab = b.dataset.t; render(); });
      $("#bvCsv", root)?.addEventListener("click", async () => {
        const rows = [["Question", "Details", "Who voted", "Started", "Started by", "Closed", "Result", "Why it closed", "Votes", "How each member voted", "Shared with members"]];
        for (const v0 of closed) {
          const v = await api.bvotes.get(v0.id); if (!v) continue;
          const t = bvTally(v);
          rows.push([v.title, v.description, v.audience === "exec" ? "Executive board" : "Whole board", fmtDay(v.created_at), nameOf(v.created_by), fmtDay(v.closed_at), v.result, BV_REASON[v.close_reason] || v.close_reason || "",
            t.map(x => `${x.o}: ${x.who.length}`).join("; "), t.flatMap(x => x.who.map(b => `${nameOf(b.user_id)}: ${x.o}`)).join("; "), v.shared_at ? fmtDay(v.shared_at) : "No"]);
        }
        const q = x => `"${String(x ?? "").replace(/"/g, '""')}"`; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" })); a.download = "board-votes.csv"; a.click();
      });
    }
  };
}
function viewBoardVoteNew() {
  if (!isBoard()) return { title: "Board vote", back: true, body: html`<div class="err">Board members only.</div>` };
  const d = new Date(Date.now() + 7 * 864e5); d.setMinutes(0, 0, 0);
  return {
    title: "New board vote", back: true,
    body: html`<form class="card" id="f">
      <label for="bt">Question</label><input id="bt" required maxlength="200" placeholder="e.g. Fund the Christmas party, up to $500">
      <label for="bd">Description</label><textarea id="bd" rows="5" maxlength="4000" placeholder="Who asked, what it's for, the cost, and anything the board should know before voting."></textarea>
      <label>Choices</label><div id="opts"></div>
      <button type="button" class="btn btn-sm btn-ghost" id="addOpt" style="margin-top:6px">+ Add a choice</button>
      <div class="hint">"Abstain" never counts toward a majority.</div>
      ${isExec() ? html`<label>Who votes?</label><div class="seg" id="aud"><button type="button" class="on" data-a="board">👥 Whole board</button><button type="button" class="aud-exec" data-a="exec">🔒 Executive board only</button></div>` : ""}
      <label for="bc">Deadline</label><input id="bc" type="datetime-local" required value="${localInput(d.toISOString())}">
      <div class="hint">It closes sooner if one choice gets more than half of the board, or everyone votes.</div>
      <div id="msg"></div>
      <button class="btn btn-primary btn-block" style="margin-top:14px">Send to the board</button></form>`,
    mount(root) {
      let aud = "board", opts = ["Yes", "No", "Abstain"];
      const draw = () => { $("#opts", root).innerHTML = rend(html`${opts.map((o, i) => html`<div class="row bv-opt" style="gap:6px;margin-top:6px"><input data-o="${i}" value="${o}" maxlength="120" placeholder="Choice ${i + 1}">${opts.length > 2 ? html`<button type="button" class="btn btn-sm btn-ghost" data-x="${i}" aria-label="Remove">✕</button>` : ""}</div>`)}`);
        $$("[data-o]", root).forEach(x => x.oninput = () => { opts[+x.dataset.o] = x.value; });
        $$("[data-x]", root).forEach(x => x.onclick = () => { opts.splice(+x.dataset.x, 1); draw(); });
        $("#addOpt", root).hidden = opts.length >= 6; };
      draw();
      $("#addOpt", root).onclick = () => { opts.push(""); draw(); $$("[data-o]", root).at(-1).focus(); };
      $$("#aud button", root).forEach(b => b.onclick = () => { aud = b.dataset.a; $$("#aud button", root).forEach(x => x.classList.toggle("on", x === b));  });
      $("#f", root).onsubmit = async e => {
        e.preventDefault();
        try {
          const id = await busy(e.submitter, () => api.bvotes.create({ title: $("#bt", root).value, description: $("#bd", root).value, options: opts.map(o => o.trim()).filter(Boolean), audience: aud, closes_at: new Date($("#bc", root).value).toISOString() }));
          api.push.notify("board_vote", id).catch(() => {});
          toast("Sent to the board"); location.hash = "#/bvotes/" + id;
        } catch (err) { $("#msg", root).innerHTML = rend(html`<div class="err">${err.message}</div>`); }
      };
    }
  };
}
async function viewBoardVote(id) {
  if (!isBoard()) return { title: "Board vote", back: true, body: html`<div class="err">Board members only.</div>` };
  await api.bvotes.list().catch(() => []);   // closes it first if its deadline passed
  const v = await api.bvotes.get(id);
  if (!v) return { title: "Board vote", back: true, body: html`<div class="empty">This vote wasn't found.</div>` };
  const t = bvTally(v), mine = (v.ballots || []).find(b => b.user_id === S.me.id), total = (v.ballots || []).length;
  const open = v.status === "open", canClose = open && (v.created_by === S.me.id || isAdmin());
  return {
    title: "Board vote", back: true,
    body: html`<div class="card">
        ${v.audience === "exec" ? html`<div style="margin-bottom:6px">${execBadge("🔒 Executive board only", "exec-tag")}</div>` : ""}
        <h2 style="margin-top:0">${v.title}</h2>
        ${v.description ? html`<p style="white-space:pre-wrap">${v.description}</p>` : ""}
        <p class="small muted" style="margin:0">Started by ${nameOf(v.created_by)} · ${fmtDate(v.created_at)}<br>${open ? html`Closes ${fmtDate(v.closes_at)}, or sooner if one choice gets a majority` : html`Closed ${fmtDate(v.closed_at)}: ${BV_REASON[v.close_reason] || v.close_reason}`}</p></div>
      ${open ? "" : html`<div class="card bv-result"><div class="small muted">RESULT</div><div class="bv-result-big">${v.result}</div><div class="small muted">${t.map(x => `${x.who.length} ${x.o}`).join(" · ")}${v.eligible ? ` · ${v.eligible} on the board` : ""}</div></div>`}
      <div class="card"><h2 style="margin-top:0">${open ? "Your vote" : "How the board voted"}</h2>
        ${t.map(x => html`<div class="bv-row ${mine?.choice === x.i ? "mine" : ""}">
          ${open ? html`<button class="btn ${mine?.choice === x.i ? "btn-primary" : "btn-ghost"} bv-pick" data-c="${x.i}">${mine?.choice === x.i ? "✓ " : ""}${x.o}</button>` : html`<b class="bv-lbl">${x.o}</b>`}
          <div class="bv-bar"><span style="width:${total ? Math.round(x.who.length / total * 100) : 0}%"></span></div><b class="bv-n">${x.who.length}</b>
          ${x.who.length ? html`<div class="bv-names small muted">${x.who.map(b => nameOf(b.user_id)).join(", ")}</div>` : ""}</div>`)}
        ${open ? html`<p class="small muted" style="margin:8px 0 0">${mine ? "You can change your vote until it closes." : "Tap a choice to vote."} Recorded vote: the board sees how each member voted.</p>` : ""}</div>
      ${canClose ? html`<button class="btn btn-ghost btn-block" id="bvClose">Close this vote now</button>` : ""}
      ${!open ? html`<div class="card"><h2 style="margin-top:0">Members</h2>
        ${v.shared_at ? html`<p class="small">${I.check} Shared with members on ${fmtDay(v.shared_at)}. They see the question, result and totals under <b>More → Board decisions</b>, never who voted how.</p>
          <div class="btn-row"><button class="btn btn-sm btn-ghost" id="bvAnn">Also post an announcement</button><button class="btn btn-sm btn-ghost" id="bvUnshare">Stop sharing</button></div>`
        : html`<p class="small muted">Share the result so members can see what the board decided between meetings. They see the question, result and totals, not who voted how.</p><button class="btn btn-primary btn-block" id="bvShare">Share with members</button>`}</div>` : ""}`,
    mount(root) {
      $$("[data-c]", root).forEach(b => b.onclick = () => busy(b, async () => {
        const closed = await api.bvotes.cast(id, +b.dataset.c);
        if (closed) { api.push.notify("board_vote_result", id).catch(() => {}); toast("Vote recorded. That decided it, so the vote is closed."); } else toast("Vote recorded");
        render();
      }).catch(err => toast(err.message)));
      $("#bvClose", root)?.addEventListener("click", async () => {
        if (!await confirmBox("Close this vote now?", "The choice with the most votes wins (Abstain doesn't count). A tie decides nothing.", "Close vote")) return;
        await api.bvotes.close(id); api.push.notify("board_vote_result", id).catch(() => {}); render();
      });
      $("#bvShare", root)?.addEventListener("click", async e => { await busy(e.currentTarget, () => api.bvotes.share(id, true)); toast("Shared with members"); render(); });
      $("#bvUnshare", root)?.addEventListener("click", async () => { if (await confirmBox("Stop sharing?", "Members will no longer see this decision.", "Stop sharing", true)) { await api.bvotes.share(id, false); render(); } });
      $("#bvAnn", root)?.addEventListener("click", () => newAnnouncement({ heading: "Post the board's decision", title: `Board decision: ${v.title}`,
        body: `Between meetings, the board voted on: ${v.title}.\n\nResult: ${v.result} (${t.filter(x => x.who.length).map(x => `${x.who.length} ${x.o}`).join(", ")}).${v.description ? "\n\n" + v.description : ""}` }));
    }
  };
}
async function viewDecisions() {
  const list = await api.bvotes.decisions();
  return {
    title: "Board decisions", back: true,
    body: html`<p class="small muted" style="margin:0 2px 10px">Questions the board voted on between membership meetings, with the result and vote totals.</p>
      ${list.length ? list.map(v => html`<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><b>${v.title}</b><span class="badge b-gold">${v.result}</span></div>
        ${v.description ? html`<p class="small" style="white-space:pre-wrap;margin:8px 0">${v.description}</p>` : ""}
        <div class="small muted">${fmtDay(v.closed_at)} · ${v.options.map((o, i) => `${v.counts[i]} ${o}`).join(" · ")}${v.audience === "exec" ? " · Executive board" : ""}</div></div>`)
        : html`<div class="empty">No board decisions have been shared yet.</div>`}`
  };
}

// Admins only: members who won't get vote alerts, with a ready-to-send setup text.
let alertsAll = false;
const alertProblem = m => !m.notifications || !m.installed || !m.last_open || Date.now() - new Date(m.last_open) > 30 * 864e5;
const alertText = m => `Hi ${(m.name || "").split(" ")[0]}, it's the ${C.shortName} board. So you don't miss votes and union news, please set up the member app: open ${appUrl()} on your phone. iPhone: tap Share, then Add to Home Screen, then open it from your home screen. Android: tap the ⋮ menu, then Install app or Add to Home screen. Then open the app and allow notifications when it asks (or tap More, then Notifications).`;
// Text a member from your own phone or the union's Google Voice number. Nothing is sent by the app.
const nudgeText = m => `Hi ${(m.name || "").split(" ")[0]}, it's the ${C.shortName} board. You have something waiting in the member app (a vote, a reply or union news). Open it here: ${appUrl()}`;
function textMember(m) {
  const num = String(m.phone || "").replace(/[^\d+]/g, "");
  modal(html`<h2>Text ${m.name}</h2><div class="small muted">${m.phone}</div>
    <div class="seg" style="margin:12px 0"><button class="on" data-k="nudge">Check the app</button><button data-k="setup">Setup steps</button></div>
    <textarea id="tmsg" rows="6" style="width:100%"></textarea>
    <a class="btn btn-primary btn-block" id="tsms" style="margin-top:12px">📱 Open in my Messages app</a>
    <div class="small muted" style="margin:16px 0 6px"><b>Using the union's Google Voice number?</b> Copy both, then paste them into a new text in Google Voice.</div>
    <div class="btn-row"><button class="btn btn-ghost grow" id="tcm">Copy message</button><button class="btn btn-ghost grow" id="tcn">Copy number</button></div>
    <a class="btn btn-ghost btn-block" href="https://voice.google.com/u/0/messages" target="_blank" rel="noopener" style="margin-top:8px">Open Google Voice</a>
    <button class="btn btn-ghost btn-block" id="tx" style="margin-top:8px">Close</button>`, (w, close) => {
    const ta = $("#tmsg", w), sms = $("#tsms", w);
    const sync = () => { sms.href = `sms:${num}?&body=${encodeURIComponent(ta.value)}`; };
    const pick = k => { $$("[data-k]", w).forEach(x => x.classList.toggle("on", x.dataset.k === k)); ta.value = k === "setup" ? alertText(m) : nudgeText(m); sync(); };
    $$("[data-k]", w).forEach(x => x.onclick = () => pick(x.dataset.k));
    ta.oninput = sync; pick("nudge");
    const copy = async (t, what) => { try { await navigator.clipboard.writeText(t); toast(what + " copied"); } catch { toast("Couldn't copy. Press and hold to copy instead."); } };
    $("#tcm", w).onclick = () => copy(ta.value, "Message");
    $("#tcn", w).onclick = () => copy(num, "Number");
    $("#tx", w).onclick = close;
  });
}
// ---- Member roster: who hasn't joined the app yet (administrators only) ----
let rosterFilter = "not", rosterQuery = "";
function sendRosterInvite(r, code) {
  const first = (r.full_name || "").split(" ")[0] || "there";
  const subject = `Your invite to the ${C.appName}`;
  const body = `Hi ${first},\n\nThe ${C.shortName} board has a new member app for votes, union news and messages with the board.\n\nTap this link to join: ${inviteLink(code)}\n\nIf the link doesn't open, go to ${appUrl()}, tap "Join with invite code" and enter: ${code}\n\nThe code is just for you and works once.`;
  const num = String(r.phone || "").replace(/[^\d+]/g, "");
  modal(html`<h2>Invite ${r.full_name}</h2>
    <p class="small muted">Personal code <b>${code}</b>. It works once and signs them up as a member.</p>
    ${r.email ? html`<a class="btn btn-primary btn-block" href="mailto:${r.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">${I.mail} Email ${r.email}</a>` : ""}
    <a class="btn ${r.email ? "btn-ghost" : "btn-primary"} btn-block" style="margin-top:8px" href="sms:${num}?&body=${encodeURIComponent(body)}">💬 Text it${r.phone ? ` to ${r.phone}` : ""}</a>
    <div class="btn-row" style="margin-top:8px"><button class="btn btn-ghost grow" id="rcm">Copy message</button>${r.email ? html`<button class="btn btn-ghost grow" id="rce">Copy email</button>` : ""}</div>
    <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`, m => {
    const copy = async (t, w) => { try { await navigator.clipboard.writeText(t); toast(w + " copied"); } catch { toast("Couldn't copy."); } };
    $("#rcm", m).onclick = () => copy(`${subject}\n\n${body}`, "Message");
    $("#rce", m)?.addEventListener("click", () => copy(r.email, "Email"));
  });
}
async function viewRoster() {
  if (!isAdmin()) return { title: "Not joined yet", back: true, body: html`<div class="err">Administrators only.</div>` };
  const all = await api.roster.list();
  const joined = all.filter(r => r.joined_id).length;
  const q = rosterQuery.trim().toLowerCase();
  const list = all.filter(r => (rosterFilter === "all" || (rosterFilter === "not" ? !r.joined_id : r.joined_id))
    && (!q || [r.full_name, r.email, r.unit].join(" ").toLowerCase().includes(q)));
  const pct = all.length ? Math.round(joined / all.length * 100) : 0;
  return {
    title: "Not joined yet", back: true,
    body: html`<div class="card"><div class="row" style="justify-content:space-between"><b>${joined} of ${all.length} members have joined</b><span class="muted">${pct}%</span></div>
        <div class="meter" style="margin-top:8px"><span style="width:${pct}%"></span></div>
        <p class="small muted" style="margin:8px 0 0">From the union's member list. Only administrators can see this page. Tap <b>Invite</b> to send someone their personal invite by email or text.</p></div>
      <input id="rq" type="search" placeholder="Search name, email or Dispatch" value="${rosterQuery}">
      <div class="seg" style="margin-top:10px">${[["not", `Not joined (${all.length - joined})`], ["joined", `Joined (${joined})`], ["all", "All"]].map(([k, l]) => html`<button data-rf="${k}" class="${rosterFilter === k ? "on" : ""}">${l}</button>`)}</div>
      ${list.length ? html`<div class="card list">${list.map(r => html`<div class="item">
          <div class="grow"><b>${r.full_name}</b>${r.unit ? html` <span class="badge">${r.unit}</span>` : ""}
            <div class="small muted">${r.email || "No email"}${r.joined_id ? html` · <span class="ok-text">✓ Joined ${fmtDay(r.joined_at)}</span>` : r.invited_at ? ` · Invited ${ago(r.invited_at)}` : ""}</div></div>
          ${r.joined_id ? "" : html`<button class="btn btn-sm ${r.invited_at ? "btn-ghost" : "btn-primary"}" data-rinv="${r.id}">${r.invited_at ? "Resend" : "Invite"}</button>`}</div>`)}</div>`
        : html`<div class="empty">${rosterFilter === "not" && !q ? "Everyone on the list has joined. 🎉" : "No one matches."}</div>`}`,
    mount(root) {
      $$("[data-rf]", root).forEach(b => b.onclick = () => { rosterFilter = b.dataset.rf; render(); });
      let t; $("#rq", root).oninput = e => { clearTimeout(t); t = setTimeout(async () => { rosterQuery = e.target.value; await render(); const n = $("#rq"); n?.focus(); n?.setSelectionRange(n.value.length, n.value.length); }, 300); };
      $$("[data-rinv]", root).forEach(b => b.onclick = async () => {
        const r = all.find(x => String(x.id) === b.dataset.rinv);
        const code = await busy(b, () => api.roster.invite(r.id)); sendRosterInvite(r, code);
        b.textContent = "Resend"; b.classList.replace("btn-primary", "btn-ghost");
      });
    }
  };
}
async function viewAlerts() {
  if (!isAdmin()) return { title: "Not getting alerts", back: true, body: html`<div class="err">Administrators only.</div>` };
  const all = await api.alertStatus();
  const bad = all.filter(alertProblem), shown = alertsAll ? all : bad;
  const yes = (ok, label) => html`<span class="al-chip ${ok ? "ok" : "no"}">${ok ? "✓" : "✕"} ${label}</span>`;
  const opened = m => !m.last_open ? "Never opened the app" : "Last opened " + ago(m.last_open) + (Date.now() - new Date(m.last_open) > 30 * 864e5 ? " (over 30 days)" : "");
  return {
    title: "Not getting alerts", back: true,
    body: html`<div class="al-sum card"><div><b>${all.filter(m => m.notifications).length}</b><span>notifications on</span></div><div><b>${all.filter(m => m.installed).length}</b><span>app on home screen</span></div><div><b class="${bad.length ? "warn" : ""}">${bad.length}</b><span>may miss alerts</span></div></div>
      <p class="small muted" style="margin:4px 2px 10px">A member is listed if notifications are off, the app isn't on their home screen, or they haven't opened it in 30 days. Tap <b>Send a text</b> to send them a ready-made text from your phone or the union's Google Voice number.</p>
      <div class="seg" style="margin-bottom:10px"><button class="${alertsAll ? "" : "on"}" data-al="0">Needs setup (${bad.length})</button><button class="${alertsAll ? "on" : ""}" data-al="1">Everyone (${all.length})</button></div>
      ${shown.length ? html`<div class="card list">${shown.map(m => html`<div class="item al-row"><div class="grow"><b>${m.name}</b>${m.title ? html` <span class="muted small">· ${m.title}</span>` : ""}
          <div class="al-chips">${yes(m.notifications, "Notifications")}${yes(m.installed, "On home screen")}</div>
          <div class="small muted">${opened(m)}</div></div>
          ${alertProblem(m) && m.phone && m.id !== S.me.id ? html`<button class="btn btn-sm btn-primary" data-txt="${m.id}">💬 Send a text</button>` : ""}</div>`)}</div>`
        : html`<div class="empty">🎉 Everyone is set up to get alerts.</div>`}
      <p class="small muted center" style="margin-top:10px">"On home screen" is based on how they last opened the app. Notifications turned off in phone settings show up after the next alert fails to arrive.</p>`,
    mount(root) {
      $$("[data-al]", root).forEach(b => b.onclick = () => { alertsAll = b.dataset.al === "1"; render(); });
      $$("[data-txt]", root).forEach(b => b.onclick = () => textMember(all.find(x => x.id === b.dataset.txt)));
    }
  };
}

let memberQuery = "";
async function viewAdminMembers() {
  if (!isBoard()) return { title: "Members", back: true, body: html`<div class="err">Board members only.</div>` };
  const [members, invites] = await Promise.all([api.admin.members(), api.admin.invites().catch(() => [])]);
  const q = memberQuery.toLowerCase();
  const list = members.filter(m => !q || [m.full_name, m.preferred_name, m.email, m.badge_number, m.title].join(" ").toLowerCase().includes(q));
  const pending = invites.filter(i => !i.used_by && !i.revoked && (!i.expires_at || new Date(i.expires_at) > new Date()) && i.full_name
    && (!q || [i.full_name, i.badge_number, i.email].join(" ").toLowerCase().includes(q)));
  return {
    title: isAdmin() ? "Members & roles" : "Members", back: true,
    body: html`<input id="q" type="search" placeholder="Search name, email, badge…" value="${memberQuery}">
      <div class="btn-row" style="margin-top:10px"><a class="btn btn-primary" href="#/admin/invites">${I.key} Invite a member</a><a class="btn btn-ghost" href="#/admin/requests">Invite requests</a>${isAdmin() ? html`<a class="btn btn-ghost" href="#/admin/alerts">🔕 Not getting alerts</a><a class="btn btn-ghost" href="#/admin/roster">📋 Not joined yet</a>` : ""}</div>
      <p class="small muted" style="margin:10px 2px"><b>Member</b>: reads, votes and posts. <b>Board</b>: trustees; board tools, IA cases and Board chat. <b>Executive board</b>: President, Vice President, Secretary and Treasurer; also sees executive-only IA cases and messages. <b>Admin</b>: everything, including votes, invites and approvals. An admin who holds a board seat also gets that seat's access.</p>
      <div class="card list">${list.map(m => html`<button class="item" data-id="${m.id}"><div class="grow"><b>${m.full_name}</b>${m.preferred_name ? html` <span class="muted">(${m.preferred_name})</span>` : ""}
        <div class="small muted"><b class="type-${typeOf(m)}">${typeLabel(m)}</b>${m.title && m.role !== "admin" ? " · " + m.title : ""} · ${m.email || ""}${m.badge_number ? " · #" + m.badge_number : ""}</div>${m.seniority_check === "differs" ? html`<span class="badge b-pending">Seniority date differs from list</span>` : ""}</div><div class="badge-stack"><span class="badge ${m.active ? "b-open" : "b-rejected"}">${m.active ? "Active" : "Disabled"}</span><span class="badge ${m.role === "member" ? "b-closed" : "b-gold"}">${roleLabel(m.role)}</span></div></button>`)}
        ${pending.map(i => html`<a class="item" href="#/admin/invites"><div class="grow"><b>${i.full_name}</b><div class="small muted">Invited ${fmtDay(i.created_at)}, hasn't joined yet${i.badge_number ? " · #" + i.badge_number : ""}</div></div><div class="badge-stack"><span class="badge b-pending">Pending</span><span class="badge ${i.role === "member" ? "b-closed" : "b-gold"}">${roleLabel(i.role)}</span></div></a>`)}</div>
      <p class="small muted center">${members.filter(m => m.active).length} active · ${pending.length} pending · ${members.filter(m => !m.active).length} disabled</p>`,
    mount(root) {
      const q = $("#q", root); q.oninput = () => { memberQuery = q.value; clearTimeout(q._t); q._t = setTimeout(() => render().then(() => { const n = $("#q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }), 350); };
      $$("[data-id]", root).forEach(b => b.onclick = () => {
        const m = members.find(x => x.id === b.dataset.id);
        if (isAdmin()) api.birthDateOf(m.id).then(d => { const el = $("#mdob"); if (el) el.textContent = d ? fmtDate0(d) : "not entered"; }).catch(() => {});
        modal(html`<h2>${m.full_name}</h2>${m.preferred_name ? html`<p class="small" style="margin:-6px 0 6px">Goes by <b>${m.preferred_name}</b></p>` : ""}${m.id !== S.me.id && m.active ? contactBtns(m, html`<a class="btn btn-sm btn-primary" href="#/inbox/new" data-dmto="${m.id}">${I.mail} Message</a>`) : ""}<p class="small muted">${m.email || ""}${m.phone ? " · " + m.phone : ""}${m.badge_number ? " · #" + m.badge_number : ""}<br>Joined ${fmtDay(m.created_at)}<br>Seniority date: <b>${m.seniority_date ? fmtDate0(m.seniority_date) : "not entered"}</b>${isAdmin() ? html`<br>Date of birth: <b id="mdob">…</b> <span class="muted">(admins only)</span>` : ""}${m.seniority_check === "matched" ? html` <span class="badge b-open">Matches ${m.seniority_list_name || "list"}</span>` : m.seniority_check === "differs" ? html` <span class="badge b-pending">${m.seniority_list_name || "List"} says ${fmtDate0(m.seniority_list_date)}</span>` : m.seniority_date ? html` <span class="badge b-closed">Not found on lists</span>` : ""}</p>
          ${isAdmin() ? html`<form id="f"><label for="mpn">What they like to be called <span class="muted">(optional)</span></label><input id="mpn" maxlength="60" value="${m.preferred_name || ""}" placeholder="e.g. Bob">
          <label for="r">Account type</label><select id="r">${["member", "board", "exec", "admin"].map(t => html`<option value="${t}" ${typeOf(m) === t ? "selected" : ""}>${TYPE_LABEL[t]}</option>`)}</select>
          <div id="tw"><label for="t">Title</label><select id="t"></select></div>
          <div class="hint" id="th"></div>
          <label class="check"><input type="checkbox" id="a" ${m.active ? "checked" : ""}> Active member (can sign in and vote)</label>
          <div class="hint">Unchecking this blocks access right away and signs them out of every device, for example if someone leaves the unit. Their past votes still count. You can turn them back on later.</div>
          <div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary">Save</button></div></form>` : ""}
          ${m.id !== S.me.id && (isAdmin() || m.role === "member") ? html`<div class="section-title" style="margin-top:18px"><h2>Account actions</h2></div>
            <div class="card list" style="margin:0">
              ${m.email ? html`<button type="button" class="item" id="mrs"><div class="icon-bubble">${I.key}</div><div class="grow"><b>Send password reset email</b><div class="small muted">They get a link to set a new password</div></div></button>` : ""}
              <button type="button" class="item" id="mso"><div class="icon-bubble">${I.out}</div><div class="grow"><b>Sign out everywhere</b><div class="small muted">Ends their sessions on every device</div></div></button>
              <button type="button" class="item" id="mdel"><div class="icon-bubble">⚠️</div><div class="grow"><b style="color:var(--danger,#b42318)">Delete member</b><div class="small muted">Permanently remove this account</div></div></button>
            </div>` : m.id !== S.me.id ? html`<p class="hint" style="margin-top:12px">Only an administrator can change board members and administrators.</p>` : ""}
          ${isAdmin() ? html`<div class="section-title" style="margin-top:18px"><h2>Record</h2><span class="small muted">Admins only</span></div><div id="mrec"><div class="small muted">Loading…</div></div>` : ""}
          ${isAdmin() ? "" : html`<button class="btn btn-ghost btn-block" style="margin-top:12px" data-close>Close</button>`}`,
          (md, close) => {
          const fillTitles = () => {
            const r = $("#r", md); if (!r) return; const t = r.value, list = typeTitles(t), sel = $("#t", md), keep = sel.value || m.title || "";
            $("#tw", md).hidden = t === "member";
            sel.innerHTML = rend(html`${t === "exec" ? html`<option value="">Pick a title</option>` : html`<option value="">${t === "admin" ? "No board seat" : "No title yet"}</option>`}${list.map(x => html`<option ${x === keep ? "selected" : ""}>${x}</option>`)}`);
            $("#th", md).textContent = { member: "Members have no board title.", board: "Trustees on the board.", exec: "Executive board titles. Required.", admin: "Optional. An admin with a board seat also gets that seat's access; President, Vice President, Secretary or Treasurer gives executive access." }[t];
          };
          $("#r", md)?.addEventListener("change", () => { $("#t", md).value = ""; fillTitles(); }); fillTitles();
          if (isAdmin()) memberRecord(m, $("#mrec", md), close);
          $("#mso", md)?.addEventListener("click", async () => {
            if (!await confirmBox(`Sign ${m.full_name} out everywhere?`, "Every device they're signed in on will be signed out. They can sign in again with their password. A device that was already open can keep working for up to an hour; uncheck Active member to block them completely.", "Sign out everywhere", true)) return;
            const n = await api.admin.signOutMember(m.id); close(); toast(`Signed out of ${n} session${n === 1 ? "" : "s"}`);
          });
          $("#mrs", md)?.addEventListener("click", async () => {
            if (!await confirmBox(`Send ${m.full_name} a password reset email?`, `A link to set a new password goes to ${m.email}. It works for 30 minutes. Their current password keeps working until they change it.`, "Send email")) return;
            try { await api.admin.sendReset(m.email); close(); toast("Password reset email sent"); } catch (e) { toast(e.message); }
          });
          $("#mdel", md)?.addEventListener("click", () => { close(); deleteMemberDialog(m); });
          if ($("#f", md)) $("#f", md).onsubmit = async e => { e.preventDefault(); if ($("#r", md).value === "exec" && !$("#t", md).value) return toast("Pick an executive board title."); const pn = $("#mpn", md).value.trim(); await busy(e.submitter, async () => { if (pn !== (m.preferred_name || "").trim()) await api.admin.setPreferredName(m.id, pn); return api.admin.updateMember(m.id, $("#r", md).value === "exec" ? "board" : $("#r", md).value, $("#a", md).checked, $("#r", md).value === "member" ? "" : $("#t", md).value.trim()); }); close(); toast("Saved"); (await api.directoryNames()).forEach(n => S.names.set(n.id, n)); render(); };
          });
      });
    }
  };
}

// Admin-only record on a member's popup: vote participation and IA history.
async function memberRecord(m, box, close) {
  let r;
  try { r = await api.admin.record(m.id); } catch (e) { box.innerHTML = html`<div class="err">${e.message}</div>`.toString(); return; }
  const done = r.votes.filter(v => !v.open), voted = done.filter(v => v.voted).length;
  const pct = done.length ? Math.round(100 * voted / done.length) : 0;
  const caseLine = c => html`${c.case_date ? fmtDate0(c.case_date) : "No date"}${c.ia_number ? " · " + c.ia_number : ""}${c.nature ? " · " + c.nature : ""}`;
  box.innerHTML = html`
    <div class="card" style="margin:0 0 10px">
      <h3 style="margin:0 0 4px">Votes</h3>
      ${done.length ? html`<p style="margin:0"><b>Voted in ${voted} of ${done.length}</b> vote${done.length === 1 ? "" : "s"} held since they joined (${pct}%).</p>`
        : html`<p class="small muted" style="margin:0">No votes have closed since they joined${r.joined ? " on " + fmtDay(r.joined) : ""}.</p>`}
      ${r.votes.length ? html`<details style="margin-top:6px"><summary class="small">Show each vote</summary><div class="small" style="margin-top:6px">${r.votes.map(v => html`<div style="padding:3px 0">${v.voted ? "✓ Voted" : v.open ? "… Open, hasn't voted yet" : "✗ Didn't vote"} · ${v.title} <span class="muted">(${v.open ? "closes" : "closed"} ${fmtDay(v.closes_at)})</span></div>`)}</div></details>` : ""}
      <p class="hint" style="margin:6px 0 0">Shows only whether they voted. How anyone voted is never stored with their name.</p>
    </div>
    <div class="card" style="margin:0">
      <h3 style="margin:0 0 4px">IA cases (discipline)</h3>
      ${r.cases.length ? html`<p style="margin:0 0 6px"><b>${r.cases.length} IA case${r.cases.length === 1 ? "" : "s"}</b> on record · ${r.cases.filter(c => c.status === "open").length} open</p>
        <div class="list">${r.cases.map(c => html`<div class="item"><a class="grow" href="#/discipline/${c.id}" data-go><b>${caseLine(c)}</b><div class="small muted">${c.punishment ? "Outcome: " + c.punishment : c.status === "open" ? "Open" : "No outcome recorded"}</div></a><button type="button" class="btn btn-sm btn-ghost" data-unlink="${c.id}">Unlink</button></div>`)}</div>`
        : html`<p class="small muted" style="margin:0 0 6px">No IA cases linked to this member.</p>`}
      ${r.suggestions.length ? html`<div class="callout-soft" style="margin-top:8px"><b class="small">Possible matches by name</b><p class="small muted" style="margin:2px 0 6px">From cases entered by name. Confirm the ones that are this member.</p>
        ${r.suggestions.map(c => html`<div class="item" style="padding:6px 0"><div class="grow small"><b>${c.member_name}</b> · ${caseLine(c)}</div><button type="button" class="btn btn-sm btn-primary" data-link="${c.id}">Confirm</button></div>`)}</div>` : ""}
      ${r.unlinked.length ? html`<label for="lk" style="margin-top:10px">Link another case by hand</label>
        <div class="btn-row" style="margin:0"><select id="lk" style="flex:1"><option value="">Choose a case…</option>${r.unlinked.map(c => html`<option value="${c.id}">${c.member_name} · ${c.case_date ? fmtDate0(c.case_date) : "No date"}${c.ia_number ? " · " + c.ia_number : ""}</option>`)}</select><button type="button" class="btn btn-sm btn-ghost" id="lkgo">Link</button></div>` : ""}
    </div>`.toString();
  const again = () => memberRecord(m, box, close);
  $$("[data-go]", box).forEach(a => a.addEventListener("click", () => close()));
  $$("[data-link]", box).forEach(b => b.onclick = async () => { await busy(b, () => api.admin.linkCase(b.dataset.link, m.id)); toast("Case linked"); again(); });
  $$("[data-unlink]", box).forEach(b => b.onclick = async () => { if (!await confirmBox("Unlink this case?", `It stays in Discipline but is no longer counted for ${m.full_name}.`, "Unlink")) return; await busy(b, () => api.admin.linkCase(b.dataset.unlink, null)); toast("Case unlinked"); again(); });
  $("#lkgo", box)?.addEventListener("click", async e => { const v = $("#lk", box).value; if (!v) return toast("Choose a case first"); await busy(e.currentTarget, () => api.admin.linkCase(v, m.id)); toast("Case linked"); again(); });
}

function deleteMemberDialog(m) {
  modal(html`<h2>Delete ${m.full_name}?</h2>
    <p>This permanently removes their account: login, profile, private messages to the board, and Message Board posts. <b>It can't be undone.</b></p>
    <p class="small muted">Ballots they already cast stay counted, and the voter list will show "Former member". Their email is freed, so you can invite them again later with a new code. If they might come back, uncheck <b>Active member</b> instead.</p>
    <label for="dc">Type <b>DELETE</b> to confirm</label><input id="dc" autocomplete="off" autocapitalize="characters">
    <div class="btn-row" style="margin-top:12px"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-danger" id="dgo" disabled>Delete member</button></div>`,
    (md, close) => {
      const go = $("#dgo", md);
      $("#dc", md).oninput = e => go.disabled = e.target.value.trim().toUpperCase() !== "DELETE";
      go.onclick = async () => { await busy(go, () => api.admin.deleteMember(m.id)); close(); S.names.delete(m.id); toast(`${m.full_name} was deleted`); render(); };
    });
}

let inviteFilter = "unused", inviteMode = "link";
const inviteLink = code => appUrl() + "?join=" + encodeURIComponent(code);
// QR code of a personal invite link: they point their phone camera at it and tap to join.
function qrMatrix(text) { const q = qrcode(0, "M"); q.addData(text); q.make(); return q; }
function qrSvg(text) {
  const q = qrMatrix(text), n = q.getModuleCount(), m = 4; let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}
function qrPng(i) {
  const q = qrMatrix(inviteLink(i.code)), n = q.getModuleCount(), cell = 12, m = 4, size = (n + 2 * m) * cell, pad = 40;
  const cv = document.createElement("canvas"); cv.width = size + pad * 2; cv.height = size + pad * 2 + 120;
  const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(pad + (c + m) * cell, pad + (r + m) * cell, cell, cell);
  x.textAlign = "center"; x.fillStyle = "#0b2545"; x.font = "bold 30px system-ui, sans-serif";
  x.fillText(i.full_name ? `${i.full_name}: scan to join` : "Scan to join", cv.width / 2, size + pad + 50);
  x.font = "22px system-ui, sans-serif"; x.fillStyle = "#444"; x.fillText(`${C.appName} · code ${i.code} · works once`, cv.width / 2, size + pad + 90);
  return cv;
}
// The QR code library is only downloaded the first time someone makes a QR code.
let qrLoading = null;
function loadQr() {
  if (window.qrcode) return Promise.resolve();
  return qrLoading ||= new Promise((ok, fail) => { const t = document.createElement("script"); t.src = "vendor/qrcode.js"; t.onload = ok; t.onerror = () => { qrLoading = null; fail(); }; document.head.appendChild(t); });
}
async function showInviteQr(...args) {
  try { await loadQr(); } catch { return toast("Couldn't load the QR code. Check your connection and try again."); }
  drawInviteQr(...args);
}
function drawInviteQr(i, email, phone) {
  modal(html`<h2>Scan to join</h2>
      <p class="small muted">${i.full_name ? html`<b>${i.full_name}</b> can point` : "They can point"} their phone camera at this code and tap the link. It opens "Create your account" with their invite already accepted. Works once.</p>
      <div class="qr-box">${raw(qrSvg(inviteLink(i.code)))}</div>
      <p class="center small muted" style="margin:6px 0 12px">Code <b>${i.code}</b></p>
      <button class="btn btn-primary btn-block" id="qrd">${I.download} Save QR image</button>
      <button class="btn btn-ghost btn-block" id="qrs" style="margin-top:8px">Share QR image</button>
      <button class="btn btn-ghost btn-block" id="qrback" style="margin-top:8px">Back to text / email</button>
      <button class="btn btn-ghost btn-block" data-close style="margin-top:8px">Done</button>`,
    (m, close) => {
      const file = () => new Promise(r => qrPng(i).toBlob(b => r(new File([b], `invite-${(i.full_name || i.code).replace(/[^\w-]+/g, "-")}.png`, { type: "image/png" }))));
      $("#qrd", m).onclick = async () => { const f = await file(); const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); toast("QR image saved"); };
      const sh = $("#qrs", m);
      if (!navigator.canShare) sh.remove();
      else sh.onclick = async () => { const f = await file(); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: inviteMessage(i) }); } catch {} } else toast("This device can't share images. Use Save QR image."); };
      $("#qrback", m).onclick = () => { close(); emailInvite(i, email, phone); };
    });
}
function inviteMessage(i) {
  return `You're invited to the ${C.appName}${i.full_name ? `, ${i.full_name.split(" ")[0]}` : ""}.\n\nTap this link to accept and create your account:\n${inviteLink(i.code)}\n\nIf the link doesn't open, go to ${appUrl()}, tap "Join with invite code" and enter: ${i.code}\n\nThis invite works once and is just for you.`;
}
async function viewAdminInvites() {
  if (!isBoard()) return { title: "Invite codes", back: true, body: html`<div class="err">Board members only.</div>` };
  const [invites, reqs] = await Promise.all([api.admin.invites(), api.inviteRequests.list().catch(() => [])]);
  const reqWait = reqs.filter(r => r.status === "pending").length;
  const list = invites.filter(i => inviteFilter === "unused" ? !i.used_by && !i.revoked : inviteFilter === "used" ? i.used_by : i.revoked);
  return {
    title: "Invites & Requests", back: true,
    body: html`<a class="card tap row" href="#/admin/requests" style="gap:12px;text-decoration:none;color:inherit${reqWait ? ";border-color:var(--red)" : ""}"><div class="icon-bubble">${I.people}</div><div class="grow"><b>Invite requests</b><div class="small muted">${reqWait ? reqWait + " waiting for approval" : "None waiting. People who ask to join show up here."}</div></div>${reqWait ? html`<span class="badge b-rejected">${reqWait}</span>` : ""}${I.chev}</a>
      <div class="seg invite-mode"><button data-mode="link" class="${inviteMode === "link" ? "on" : ""}">💬 Send invite link</button><button data-mode="manual" class="${inviteMode === "manual" ? "on" : ""}">✍️ Add manually</button></div>
      <div class="card" ${inviteMode === "link" ? "" : "hidden"}><h2>Send an invite link</h2>
      <p class="small muted">Enter their name and mobile number. You get a text (or email) ready to send with their personal link. They tap it to accept and create their account, no code to type.</p>
      <form id="one"><label for="on">Name</label><input id="on" required maxlength="120" autocomplete="off" placeholder="Jane Smith">
      <div class="row" style="gap:10px"><div style="width:34%"><label for="ob">Badge #</label><input id="ob" maxlength="20" autocomplete="off"></div>
        <div class="grow"><label for="op">Mobile number</label><input id="op" type="tel" autocomplete="off" placeholder="616-555-0100"></div></div>
      <label for="oe">Email (optional)</label><input id="oe" type="email" autocomplete="off" placeholder="jane@example.com">
      ${isAdmin() ? html`<label class="check"><input type="checkbox" id="obrd"> Board member (give board access)</label>` : ""}
      <button class="btn btn-primary btn-block" style="margin-top:8px">Create & send link</button></form></div>
      <div class="card" ${inviteMode === "manual" ? "" : "hidden"}><h2>Add members manually</h2>
      <p class="small muted">For several people at once, or to hand out codes on paper. Each code works <b>once</b>. Codes tied to a name fill in that member's name automatically. Use <b>Send</b> next to a code below to text its link later.</p>
      <form id="f"><label for="ppl">Members (one per line: <i>Name, Badge #</i>)</label>
      <textarea id="ppl" placeholder="Jane Smith, 1234\nJohn Doe, 5678"></textarea>
      <label for="n">…or this many blank codes</label><input id="n" type="number" min="0" max="1000" value="0">
      <label for="d">Expire after (days, optional)</label><input id="d" type="number" min="1" placeholder="Never">
      ${isAdmin() ? html`<label class="check"><input type="checkbox" id="brd"> These are board members (give board access)</label>` : html`<p class="hint">These codes join as regular members. An administrator invites board members.</p>`}
      <button class="btn btn-primary btn-block" style="margin-top:8px">Create codes</button></form></div>
      <div id="made"></div>
      <div class="seg">${[["unused", "Unused"], ["used", "Used"], ["revoked", "Revoked"]].map(([k, l]) => html`<button data-f="${k}" class="${inviteFilter === k ? "on" : ""}">${l} (${invites.filter(i => k === "unused" ? !i.used_by && !i.revoked : k === "used" ? i.used_by : i.revoked).length})</button>`)}</div>
      ${list.length ? html`<div class="card"><table class="simple">${list.map(i => html`<tr><td><code class="code">${i.code}</code><div class="small muted">${i.full_name || "Unassigned"}${i.badge_number ? " · #" + i.badge_number : ""}${i.role !== "member" ? " · " + roleLabel(i.role) : ""}${i.used_at ? " · used " + ago(i.used_at) : ""}</div></td>
          <td style="text-align:right;white-space:nowrap">${inviteFilter === "unused" ? html`<button class="btn btn-sm btn-ghost" data-mail="${i.code}">Send</button> <button class="btn btn-sm btn-danger" data-rev="${i.code}">Revoke</button>` : ""}</td></tr>`)}</table>
          ${inviteFilter === "unused" ? html`<button class="btn btn-ghost btn-block" id="csv" style="margin-top:12px">${I.download} Download unused codes (spreadsheet)</button>` : ""}</div>` : html`<div class="empty">None.</div>`}`,
    mount(root) {
      $$("[data-f]", root).forEach(b => b.onclick = () => { inviteFilter = b.dataset.f; render(); });
      $$("[data-mode]", root).forEach(b => b.onclick = () => { inviteMode = b.dataset.mode; render(); });
      const share = async i => {
        const msg = inviteMessage(i);
        if (navigator.share) { try { await navigator.share({ text: msg }); return; } catch {} }
        await navigator.clipboard.writeText(msg); toast("Invitation copied. Paste it into a text or email.");
      };
      $$("[data-share]", root).forEach(b => b.onclick = () => share(invites.find(i => i.code === b.dataset.share)));
      $$("[data-mail]", root).forEach(b => b.onclick = () => emailInvite(invites.find(i => i.code === b.dataset.mail), "", ""));
      $("#one", root).onsubmit = async e => {
        e.preventDefault();
        const role = $("#obrd", root)?.checked ? "board" : "member";
        const person = { full_name: $("#on", root).value.trim(), badge_number: $("#ob", root).value.trim() || null, role };
        const email = $("#oe", root).value.trim(), phone = $("#op", root).value.trim();
        if (!email && !phone) return toast("Enter a mobile number or an email.");
        const [made] = await busy(e.submitter, () => api.admin.createInvites({ count: 0, people: [person] }));
        inviteFilter = "unused"; await render();
        emailInvite(made, email, phone);
      };
      $$("[data-rev]", root).forEach(b => b.onclick = async () => { if (await confirmBox("Revoke this code?", "It will no longer work for signing up.", "Revoke", true)) { await api.admin.revokeInvite(b.dataset.rev); render(); } });
      $("#csv", root)?.addEventListener("click", () => downloadCsv(list));
      $("#f", root).onsubmit = async e => {
        e.preventDefault();
        const role = $("#brd", root)?.checked ? "board" : "member";
        const people = $("#ppl", root).value.split("\n").map(l => l.trim()).filter(Boolean).map(l => { const [full_name, badge_number] = l.split(/[,\t]/).map(s => s?.trim()); return { full_name, badge_number, role }; });
        const count = +$("#n", root).value || 0;
        if (!people.length && !count) return toast("Enter names or a number of codes.");
        const made = await busy(e.submitter, () => api.admin.createInvites({ count, people, days: +$("#d", root).value || null }));
        inviteFilter = "unused"; await render();
        $("#made").innerHTML = rend(html`<div class="card ok"><b>${made.length} code(s) created.</b>
          <div class="btn-row" style="margin-top:10px"><button class="btn btn-sm btn-primary" id="copyAll">Copy all invitations</button><button class="btn btn-sm btn-ghost" id="csvNew">${I.download} Spreadsheet</button></div></div>`);
        $("#copyAll").onclick = async () => { await navigator.clipboard.writeText(made.map(inviteMessage).join("\n\n———\n\n")); toast("Copied"); };
        $("#csvNew").onclick = () => downloadCsv(made);
      };
    }
  };
}
function downloadCsv(rows) {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["Name,Badge,Code,Role,App link,Invitation message", ...rows.map(i => [i.full_name, i.badge_number, i.code, i.role, appUrl(), inviteMessage(i)].map(q).join(","))].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "invite-codes.csv"; a.click();
}

async function viewAudit() {
  if (!isAdmin()) return adminOnly("Audit log");
  const rows = await api.admin.audit();
  const desc = r => { const d = r.details || {}; return Object.entries(d).filter(([, v]) => v != null && v !== "").map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join(" · "); };
  return {
    title: "Audit log", back: true,
    body: html`<p class="small muted">A record of admin actions. Entries can't be edited. Only the security officer can clear the whole log, from the Security monitor.</p>
      <div class="card list">${rows.map(r => html`<div class="item" style="display:block"><div class="row"><b class="grow">${r.action.replace(".", " → ")}</b><span class="small muted">${fmtDate(r.at)}</span></div>
        <div class="small muted">by ${nameOf(r.actor_id)}${desc(r) ? " · " + desc(r) : ""}</div></div>`)}</div>`
  };
}

async function viewPushSetup() {
  if (!isAdmin()) return adminOnly("Notifications setup");
  return {
    title: "Notifications setup", back: true,
    body: html`<div class="card"><h2>Status: ${C.vapidPublicKey ? "configured ✓" : "not set up"}</h2>
      <p class="small">Push notifications need a one-time key pair. The SETUP GUIDE (Step 7) walks you through it. Press the button below to create your keys. They're created on this device and never sent anywhere.</p>
      <button class="btn btn-primary btn-block" id="gen">Generate notification keys</button><div id="keys"></div></div>`,
    mount(root) {
      $("#gen", root).onclick = async () => {
        const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
        const pub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
        const b64u = b => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
        $("#keys", root).innerHTML = rend(html`
          <label>1. PUBLIC key: paste into <b>js/config.js</b> as <i>vapidPublicKey</i></label><textarea readonly style="min-height:70px;font-family:monospace">${b64u(pub)}</textarea>
          <label>2. PRIVATE key: paste into Supabase → Edge Functions → Secrets as <i>VAPID_PRIVATE_KEY</i></label><textarea readonly style="min-height:50px;font-family:monospace">${jwk.d}</textarea>
          <label>3. Also add a Supabase secret named <i>VAPID_PUBLIC_KEY</i> with the PUBLIC key above.</label>
          <div class="err small">Keep the private key secret. Don't post it anywhere else. If you lose it, just generate a new pair. Members will need to turn notifications on again.</div>`);
        $$("textarea[readonly]", root).forEach(t => t.onclick = () => t.select());
      };
    }
  };
}

boot();
