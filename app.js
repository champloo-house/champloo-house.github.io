/* Champloo House メンバーアプリ
   画面：#home（ランキング）/ #events（イベント一覧）/ #me（ログイン・マイページ）
         #edit（プロフィール編集）/ #u/<id>（人のプロフィール）
         #connect/<合言葉>（人のQR：つながる）/ #checkin/<ルマのID>/<合言葉>（会場のQR：参加スタンプ）/ #staff（スタッフ用QR）
   データは Supabase（ログインは Google だけ）。表の守りは supabase/schema.sql。 */

const SB_URL = "https://xpewdpdorqkhlkxhcpba.supabase.co";
const SB_KEY = "sb_publishable_UpCFtm7v-6EjwHawkQXkYA_mrovNf4h";   // 公開してよい鍵（守りは表の設定側）
const APP_URL = location.origin + location.pathname;
const sb = window.supabase ? supabase.createClient(SB_URL, SB_KEY, { auth:{ flowType:"pkce", detectSessionInUrl:true, persistSession:true, autoRefreshToken:true } }) : null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const WD = ["日","月","火","水","木","金","土"];
const STAMP_SLOTS = 20, REWARD_EVERY = 5;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------- アイコン ---------- */
const I = {
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M10.3 3.5h3.4l.5 2.4 1.6.9 2.3-.8 1.7 2.9-1.8 1.6v1.9l1.8 1.6-1.7 2.9-2.3-.8-1.6.9-.5 2.4h-3.4l-.5-2.4-1.6-.9-2.3.8L4.2 16l1.8-1.6v-1.9L4.2 8.9 5.9 6l2.3.8 1.6-.9z"/></svg>',
  camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3v10.5H4z"/><circle cx="12" cy="13.3" r="3.4"/></svg>',
  ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
  line:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2c-5.5 0-9.8 3.5-9.8 7.8 0 3.9 3.4 7.1 8.1 7.7.3.1.8.2.9.5.1.3.1.7 0 1l-.1.8c0 .3-.2 1 .9.5 1.1-.5 5.9-3.5 8-6 1.5-1.6 2.2-3.2 2.2-4.6C22.2 6.7 17.6 3.2 12 3.2Z"/><text x="12" y="13.1" text-anchor="middle" font-size="5.6" font-weight="800" font-family="Arial,Helvetica,sans-serif" fill="#F5EFE8" letter-spacing=".1">LINE</text></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  crown:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M3.5 9.5 9 14l5-8 5 8 5.5-4.5-2 12.5h-17z"/><rect x="5.5" y="22.5" width="17" height="2.5" rx="1"/></svg>',
  clock:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="M8 4.6V8l2.3 1.5" stroke-linecap="round"/></svg>',
  pin:'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.3a5 5 0 0 0-5 5c0 3.6 5 8.4 5 8.4s5-4.8 5-8.4a5 5 0 0 0-5-5Zm0 6.9a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Z"/></svg>',
  save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>',
  upload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6.5h14V13"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  gift:'<svg viewBox="0 0 52 52" fill="none" stroke="#2B1C14" stroke-width="2" stroke-linejoin="round"><rect x="8" y="22" width="36" height="24" rx="3" fill="#FCFAF7"/><rect x="5" y="15" width="42" height="8" rx="2" fill="#FCFAF7"/><path d="M22 15h8v31h-8z" fill="#F6C2A2"/><path d="M26 15c-4-7-12-9-13-4s7 5 13 4c6 1 14 1 13-4s-9-3-13 4Z" fill="#F6C2A2"/></svg>',
  google:'<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9Z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z"/></svg>',
};
document.querySelectorAll(".nav a").forEach(a => a.innerHTML = {home:I.home, events:I.cal, me:I.user}[a.dataset.tab]);
$("gear").innerHTML = I.gear;

/* ---------- データ（Supabase） ---------- */
const S = { booting:true, me:null, sum:null, visits:[], rank:null, rankAt:0, rankErr:false };
const PHOTO_OK = u => /^(https:\/\/xpewdpdorqkhlkxhcpba\.supabase\.co\/storage\/v1\/object\/public\/avatars\/[0-9a-f-]{36}\/\d{10,16}\.jpg|blob:https?:\/\/[\w.:-]+\/[0-9a-f-]{36}|https:\/\/lh3\.googleusercontent\.com\/[\w\/=-]+)$/i.test(u || "") && String(u).length <= 400;
const toUser = r => ({ id:r.id, name:r.name || "", ig:r.ig || "", tags:r.tags || [], photo:PHOTO_OK(r.photo_url) ? r.photo_url : "", showRank:r.show_rank !== false, visits:+r.visits || 0, connects:+r.connects || 0 });
const fail = (msg="通信できませんでした。電波のよい所で、もう一度お試しください") => toast(msg);

let authGen = 0;
async function loadMe(){
  if (!sb) { S.me = null; return; }
  const gen = authGen;
  const { data:{ session }, error:se } = await sb.auth.getSession();
  if (se) throw se;
  const uid = session && session.user && session.user.id;
  if (!uid) { S.me = null; S.sum = null; S.visits = []; return; }
  const [p, s, v] = await Promise.all([
    sb.from("profiles").select("id,name,ig,tags,photo_url,show_rank").eq("id", uid).maybeSingle(),
    sb.rpc("my_summary"),
    sb.from("visits").select("event_slug,created_at").eq("user_id", uid).order("created_at", { ascending:false }),
  ]);
  if (p.error || s.error || v.error) throw (p.error || s.error || v.error);
  if (gen !== authGen) return;
  S.me = toUser(p.data || { id:uid });
  S.sum = (s.data || [])[0] || { visits:0, connects:0, connect_token:"", is_staff:false };
  S.visits = v.data || [];
}
async function loadRank(){
  const { data, error } = await sb.rpc("ranking");
  S.rankAt = Date.now(); S.rankErr = !!error;
  if (!error) S.rank = (data || []).map(toUser);
}
const Store = {
  me: () => S.me,
  isMe: u => !!(S.me && u && u.id === S.me.id),
  visitCount: u => Store.isMe(u) && S.sum ? +S.sum.visits : (u.visits || 0),
  connectCount: u => Store.isMe(u) && S.sum ? +S.sum.connects : (u.connects || 0),
};

/* ---------- 共通の部品 ---------- */
function avatar(u, size=""){
  const cls = "av" + (size ? " " + size : "");
  if (u && PHOTO_OK(u.photo)) return `<span class="${cls}" style="background-image:url('${esc(u.photo)}')" aria-hidden="true"></span>`;
  const ch = (u && u.name ? [...u.name][0] : "?").toUpperCase();
  const hue = [...(u && u.id ? u.id : "x")].reduce((a,c) => a + c.charCodeAt(0), 0) % 4;
  const bg = ["#6B4A3A","#B8501A","#8C6A4F","#4F5D4A"][hue];
  return `<span class="${cls}" style="background-color:${bg}" aria-hidden="true">${esc(ch)}</span>`;
}
const tagsHTML = tags => tags && tags.length ? `<div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : "";
const loadingHTML = (msg="読みこみ中…") => `<p class="muted loading" style="text-align:center;margin-top:40px">${msg}</p>`;
let toastTimer;
function toast(msg){ const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600); }
function qrSVG(text){ if (!window.qrcode) return '<p class="muted">QRコードを作れませんでした。ページを読みこみ直してください。</p>'; const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize:6, margin:24, scalable:true }).replace("<svg ", '<svg shape-rendering="crispEdges" style="background:#fff" role="img" aria-label="QRコード" '); }

/* 下から出る画面 */
let onSheetClose = null, sheetFrom = null;
function openSheet(html, onClose, label){
  if ($("sheet").hidden) sheetFrom = document.activeElement;
  $("sheetBody").innerHTML = html; $("sheetBody").setAttribute("aria-label", label || "お知らせ");
  $("sheet").hidden = false; onSheetClose = onClose || null; document.body.style.overflow = "hidden";
  const b = $("sheetBody"); const f = b.querySelector(".btn.dark") || b.querySelector("[aria-selected=true]") || b.querySelector("button,a,input");
  if (f) f.focus({preventScroll:true}); }
function closeSheet(){ if ($("sheet").hidden) return; $("sheet").hidden = true; document.body.style.overflow = "";
  if (onSheetClose) { const f = onSheetClose; onSheetClose = null; f(); }
  if (sheetFrom && document.contains(sheetFrom)) sheetFrom.focus({preventScroll:true}); sheetFrom = null; }
document.addEventListener("keydown", e => {
  if (e.key !== "Tab" || $("sheet").hidden) return;
  const f = [...$("sheetBody").querySelectorAll("button,a[href],input,label.btn")].filter(x => !x.disabled && x.offsetParent);
  if (!f.length) return; const first = f[0], last = f[f.length-1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$("sheet").addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheet(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
const sheetHead = title => `<div class="sheet-head"><h2>${esc(title)}</h2><button class="icon-btn" type="button" data-close aria-label="閉じる">${I.close}</button></div>`;

/* ---------- イベント（一覧・状況） ---------- */
const STATUS = { open:"募集中", few:"残りわずか", full:"満員", closed:"受付終了", soon:"準備中" };
const GENRES = [["","All"],["run","Run"],["pickle","Pickle"],["other","Other"]];
const STATUS_URLS = ["https://raw.githubusercontent.com/champloo-house/champloo-house.github.io/main/status.json", "status.json"];
const nowJST = () => new Date(Date.now() + 9*3600e3).toISOString().slice(0,16).replace("T"," ");
const todayJST = () => nowJST().slice(0,10);
const startKey = e => e.date + e.time.padStart(5,"0");
const endKey = e => e.date + " " + (e.end || "23:59").padStart(5,"0");
const slugOf = e => (e.luma.match(/luma\.com\/([\w-]+)/) || [])[1] || "";
const upcoming = () => { const n = nowJST(); return EVENTS.filter(e => endKey(e) > n).sort((a,b) => startKey(a).localeCompare(startKey(b))); };
let live = null;
function statusOf(e){
  if (!e.luma) return "soon";
  if (STATUS[e.status]) return e.status;
  const s = live && live[slugOf(e)] && live[slugOf(e)].status;
  return STATUS[s] ? s : "";
}
const isOpen = e => !["full","closed","soon"].includes(statusOf(e));
function dateParts(e){ const [y,m,d] = e.date.split("-").map(Number); return { m, d, wd:WD[new Date(Date.UTC(y,m-1,d)).getUTCDay()] }; }
function eventCard(e, opt={}){
  const { m, d, wd } = dateParts(e);
  const st = opt.badge !== undefined ? opt.badge : statusOf(e);
  const label = opt.label || STATUS[st];
  const inner = `
    ${e.img && !opt.noImg ? `<div class="ph" style="background-image:url('${esc(e.img)}');background-position:${esc(e.pos||"center")}" aria-hidden="true"></div>` : ""}
    <div class="c-top">
      <span class="when"><span>${m}/${d} (${wd})</span><span>${I.clock}${esc(e.time)}${e.end ? "〜" + esc(e.end) : ""}</span></span>
      ${label ? `<span class="badge b-${st}">${label}</span>` : ""}
    </div>
    <h3 class="title">${esc(e.title)}</h3>
    <div class="place">${I.pin}<span>${esc(e.place)}${e.fee && !opt.noFee ? "・" + esc(e.fee) : ""}</span></div>
    ${e.desc && !opt.short ? `<p class="desc">${esc(e.desc)}</p>` : ""}${e.note && !opt.short ? `<p class="note">${esc(e.note)}</p>` : ""}`;
  return e.luma ? `<a class="card is-${st || "unknown"}" href="${esc(e.luma)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="card is-${st}">${inner}</div>`;
}

/* ---------- 画面：ホーム（About・今日のイベント・ランキング） ---------- */
const homeState = { tab:"total" };
let rankLoading = false;
function rankRows(){
  const key = homeState.tab;
  const score = u => key === "visit" ? Store.visitCount(u) : key === "connect" ? Store.connectCount(u) : Store.visitCount(u) + Store.connectCount(u);
  const list = (S.rank || []).map(u => ({ u, s:score(u) })).sort((a,b) => b.s - a.s);
  let prev = null, rank = 0;
  return list.map((x,i) => { if (x.s !== prev) { rank = i + 1; prev = x.s; } return { ...x, rank }; });
}
function viewHome(){
  const today = EVENTS.filter(e => e.date === todayJST()).sort((a,b) => startKey(a).localeCompare(startKey(b)));
  const rows = rankRows(), me = Store.me();
  const unit = { total:"pt", visit:"回", connect:"人" }[homeState.tab];
  return `
  <section class="about">
    <div class="about-head"><h2 class="sec">About</h2>
      <div class="social">
        <a href="https://www.instagram.com/champloo_house/" target="_blank" rel="noopener" aria-label="Instagram（@champloo_house）">${I.ig}</a>
        <a href="https://line.me/ti/g/nZDrueS-Gb" target="_blank" rel="noopener" aria-label="LINEグループ">${I.line}</a>
      </div></div>
    <p>Champloo House（チャンプルーハウス）は、東京でランやピックルボールをいっしょに楽しむコミュニティです。はじめての方も、おひとりでの参加も大歓迎です。</p>
    <a class="pill-link" href="https://line.me/ti/g/nZDrueS-Gb" target="_blank" rel="noopener">LINEグループでお知らせを受けとる${I.arrow}</a>
  </section>

  <h2 class="sec">Today Event</h2>
  ${today.length ? `<div class="list">${today.map(e => eventCard(e, { short:true })).join("")}</div>` : `<p class="muted">本日開催予定のイベントはありません</p>`}

  <h2 class="sec">Ranking</h2>
  <div class="tabs" role="tablist" aria-label="ランキングの種類">
    ${[["total","Total"],["visit","Visit"],["connect","Connect"]].map(([k,l]) => `<button type="button" role="tab" data-rt="${k}" aria-selected="${homeState.tab===k}">${l}</button>`).join("")}
  </div>
  <div class="rank-list">
    ${S.rank === null ? (S.rankErr ? `<p class="empty">ランキングを読みこめませんでした。</p>` : loadingHTML())
      : rows.length ? rows.map(({u,s,rank}) => `
      <a class="rank${me && u.id===me.id ? " me-row" : ""}" href="#u/${esc(u.id)}">
        ${rank <= 3 ? `<span class="no crown c${rank}" aria-label="${rank}位">${I.crown}</span>` : `<span class="no" aria-label="${rank}位">${rank}</span>`}
        ${avatar(u)}
        <div class="who"><div class="name">${esc(u.name)}</div>${tagsHTML(u.tags)}</div>
        <div class="num">${s}<small>${unit}</small></div>
      </a>`).join("") : `<p class="empty">まだランキングに出ている人はいません。<br>マイページからプロフィールを登録すると、ここにのります。</p>`}
  </div>
  <p class="muted" style="margin-top:10px;font-size:12px">Total は「参加回数＋つながった人数」の合計です。</p>`;
}
function bindHome(){
  document.querySelectorAll("[data-rt]").forEach(b => b.addEventListener("click", () => { homeState.tab = b.dataset.rt; render(); document.querySelector(`[data-rt="${homeState.tab}"]`).focus(); }));
  if (sb && !rankLoading && Date.now() - S.rankAt > 30000) {
    rankLoading = true;
    loadRank().catch(() => { S.rankErr = true; S.rankAt = Date.now(); }).finally(() => { rankLoading = false; if (route().name === "home" && $("sheet").hidden) render(); });
  }
}

/* ---------- 画面：イベント一覧 ---------- */
const evState = { genre:"", openOnly:false };
function viewEvents(){
  return `
  <p class="ev-lead">はじめての方・おひとりでの参加も大歓迎です</p>
  <div class="filters">
    <div class="chips" id="chips" role="group" aria-label="ジャンルで絞り込む">${GENRES.map(([k,l]) => `<button type="button" class="chip" data-g="${k}" aria-pressed="${evState.genre===k}">${l}</button>`).join("")}</div>
    <label class="check"><input type="checkbox" id="openOnly" ${evState.openOnly ? "checked" : ""}><span></span>募集中</label>
  </div>
  <p class="bar"><span class="count" id="count" role="status"></span></p>
  <div class="list" id="evlist"></div>
  <div class="foot"><p>新しいイベントは、LINEグループでいちばん早くお知らせします。</p>
    <a class="btn line foot-line" href="https://line.me/ti/g/nZDrueS-Gb" target="_blank" rel="noopener">LINEグループに参加する</a>
    <p class="copy">© Champloo House</p></div>`;
}
let lastEv = "";
function renderEvents(){
  if (!$("evlist")) return;
  const all = upcoming();
  const list = all.filter(e => (!evState.genre || e.genre === evState.genre) && (!evState.openOnly || isOpen(e)));
  document.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === evState.genre));
  $("count").innerHTML = `${evState.openOnly ? "募集中" : "これから"}のイベント <b>${list.length}</b>件`;
  const g = GENRES.find(x => x[0] === evState.genre)[1];
  const html = list.length ? list.map(e => eventCard(e)).join("") : `<p class="empty">${!all.length ? "いま予定しているイベントはありません。"
    : evState.genre ? `${esc(g)}は、いま${evState.openOnly ? "募集中の回" : "予定している回"}がありません。` : "いま募集中のイベントはありません。"}<br>決まったらLINEグループでお知らせします。</p>`;
  if (html !== lastEv) { $("evlist").innerHTML = html; lastEv = html; }
  const c = $("chips"); c.classList.toggle("more", c.scrollLeft + c.clientWidth < c.scrollWidth - 4);
}
function bindEvents(){
  lastEv = "";
  $("chips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; evState.genre = b.dataset.g; renderEvents(); });
  $("chips").addEventListener("scroll", renderEvents, { passive:true });
  $("openOnly").addEventListener("change", e => { evState.openOnly = e.target.checked; renderEvents(); });
  renderEvents();
}

/* ---------- 画面：ログイン（Google だけ） ---------- */
const IN_APP = /Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
function viewLogin(){
  return `<section class="login">${IN_APP ? `<p class="demo-note" style="margin-bottom:14px">LINE・Instagram の中で開いていると、Googleでログインできません。右上（または右下）のメニューから「Safariで開く」「ブラウザで開く」を選んでください。</p>` : ""}
    <h1>Mix it up<br>with us.</h1>
    <div class="rule"></div>
    <p class="lead">Champloo House で、いろんな人とつながりませんか？</p>
    <button class="btn dark google-btn" type="button" id="google">${I.google}Googleでログイン</button>
    <p class="terms">ログインすると、下の内容に同意したものとみなします<br><a class="tlink" href="terms.html">利用規約</a><a class="tlink" href="privacy.html">プライバシーポリシー</a></p>
  </section>`;
}
function bindLogin(){
  $("google").addEventListener("click", async () => {
    if (!sb) return fail("ページを読みこみ直してください");
    $("google").disabled = true;
    const { error } = await sb.auth.signInWithOAuth({ provider:"google", options:{ redirectTo:APP_URL, queryParams:{ prompt:"select_account" } } });
    if (error) { $("google").disabled = false; fail("ログインを始められませんでした。もう一度お試しください"); }
  });
}
function afterLogin(){
  const p = sessionStorage.getItem("pending"); sessionStorage.removeItem("pending");
  go(p || "#me");
}

/* ---------- 画面：マイページ ---------- */
const meState = { tab:"stamp" };
function stampsHTML(n){
  const left = REWARD_EVERY - (n % REWARD_EVERY);
  const got = n > 0 && n % REWARD_EVERY === 0;
  const shown = n === 0 ? 0 : ((n - 1) % STAMP_SLOTS) + 1;   // 20個をこえたら2枚目のカードに
  const sheet = Math.floor(Math.max(n - 1, 0) / STAMP_SLOTS) + 1;
  let h = `<div class="gift">${I.gift}<div><b>${got ? "特典がもらえます。スタッフに見せてください" : `次の特典まであと${left}スタンプ`}</b><span>現在のスタンプ数：${n}個${sheet > 1 ? `（${sheet}枚目のカード）` : ""}</span></div></div><div class="stamp-card"><div class="stamps">`;
  for (let i = 1; i <= STAMP_SLOTS; i++) {
    const on = i <= shown, reward = i % REWARD_EVERY === 0;
    h += `<div class="st${on ? " on" : ""}${reward && !on ? " reward" : ""}" aria-label="${i}個目${on ? "：スタンプ済み" : ""}${reward ? "（特典）" : ""}">${on ? '<img src="img/champloo-house-c.png" alt="">' : i}</div>`;
  }
  return h + `</div><p class="stamp-note">イベントの会場でQRを読みこむと、1回参加ごとにスタンプが1つたまります。</p></div>`;
}
function pastHTML(){
  if (!S.visits.length) return `<p class="empty">まだ参加したイベントはありません。<br>会場のQRを読みこむと、ここに残ります。</p>`;
  return `<div class="past">${S.visits.map(v => { const e = EVENTS.find(x => slugOf(x) === v.event_slug); if (e) return eventCard(e, { badge:"done", label:"参加済み", noImg:true, short:true, noFee:true });
    const d = new Date(v.created_at); return `<div class="card is-done"><div class="c-top"><span class="when"><span>${d.getMonth()+1}/${d.getDate()} (${WD[d.getDay()]})</span></span><span class="badge b-done">参加済み</span></div><h3 class="title">Champloo House のイベント</h3></div>`; }).join("")}</div>`;
}
function profileTop(u, self){
  return `<div class="me-head">
    ${avatar(u, "lg")}
    <h1>${esc(u.name)}</h1>
    ${u.ig ? `<a class="ig" href="https://www.instagram.com/${encodeURIComponent(u.ig)}/" target="_blank" rel="noopener">${I.ig}@${esc(u.ig)}</a>` : ""}
    ${!self && u.tags && u.tags.length ? `<div class="tags" style="justify-content:center;margin-top:8px">${u.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
    <div class="stats"><div><b>${Store.visitCount(u)}</b><span>Visit</span></div><div><b>${Store.connectCount(u)}</b><span>Connect</span></div></div>
  </div>`;
}
function viewMe(){
  if (S.booting) return loadingHTML();
  const u = Store.me();
  if (!u) return viewLogin();
  if (!u.name) { go("#edit"); return null; }
  return `${profileTop(u, true)}
  <div class="me-btns"><a class="btn line" href="#edit">プロフィール編集</a><button class="btn line" type="button" id="share">プロフィールシェア</button></div>
  <div class="tabs me-tabs" role="tablist">
    <button type="button" role="tab" data-mt="stamp" aria-selected="${meState.tab==="stamp"}">スタンプカード</button>
    <button type="button" role="tab" data-mt="past" aria-selected="${meState.tab==="past"}">参加イベント</button>
  </div>
  <div id="meTab">${meState.tab === "stamp" ? stampsHTML(S.visits.length) : pastHTML()}</div>
  <button class="fab" type="button" id="fab" aria-label="QRコード（読みとる・見せる）">${I.camera}</button>`;
}
function bindMe(){
  if (S.booting) return;
  if (!Store.me()) return bindLogin();
  document.querySelectorAll("[data-mt]").forEach(b => b.addEventListener("click", () => { meState.tab = b.dataset.mt; render(); document.querySelector(`[data-mt="${meState.tab}"]`).focus(); }));
  $("share").addEventListener("click", openShare);
  $("fab").addEventListener("click", () => openQR("scan"));
}
/* プロフィールをシェア：その人のページへの QR（人ごとにちがう） */
const QR_INK = "#285616";
const profileURL = u => APP_URL + "#u/" + u.id;
function qrModules(text){ const q = qrcode(0, "M"); q.addData(text); q.make(); return q; }
function openShare(){
  const u = Store.me(); if (!u) return;
  let svg = '<p class="muted">QRコードを作れませんでした。ページを読みこみ直してください。</p>';
  if (window.qrcode) svg = qrSVG(profileURL(u)).replace(/fill="black"/g, `fill="${QR_INK}"`).replace(/fill="#000000"/g, `fill="${QR_INK}"`);
  openSheet(`<div class="grab" aria-hidden="true"></div>
    <div class="share-card"><div class="share-qr">${svg}</div>
      <p class="share-name">${esc(u.name)}</p>
      <img class="share-logo" src="img/champloo-house-wordmark.png" alt="Champloo House"></div>
    <div class="share-acts">
      <button type="button" id="saveQR"><span class="ic">${I.save}</span>画像を保存</button>
      <button type="button" id="shareLink"><span class="ic">${I.upload}</span>リンクをシェア</button>
    </div>
    <button class="btn line" type="button" data-close>閉じる</button>`, null, "プロフィールをシェア");
  $("saveQR").addEventListener("click", saveShareImage);
  $("shareLink").addEventListener("click", shareProfile);
}
function loadImg(src){ return new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; }); }
function rrect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath(); }
async function saveShareImage(){
  const u = Store.me(), btn = $("saveQR"); if (!u || !window.qrcode || btn.disabled) return;
  btn.disabled = true;
  try {
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#F5EFE8"; ctx.fillRect(0, 0, W, H);
    const q = qrModules(profileURL(u)), n = q.getModuleCount(), box = 640, bx = (W-box)/2, by = 250;
    ctx.fillStyle = "#fff"; rrect(ctx, bx, by, box, box, 48); ctx.fill();
    const pad = 56, cell = (box - pad*2) / n; ctx.fillStyle = QR_INK;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) ctx.fillRect(Math.floor(bx+pad+k*cell), Math.floor(by+pad+r*cell), Math.ceil(cell), Math.ceil(cell));
    ctx.fillStyle = "#2B1C14"; ctx.textAlign = "center"; ctx.font = '700 48px Mulish,"Zen Kaku Gothic New",sans-serif';
    ctx.fillText(u.name, W/2, by + box + 110);
    const logo = await loadImg("img/champloo-house-wordmark.png"), lw = 460, lh = lw * logo.height / logo.width;
    ctx.drawImage(logo, (W-lw)/2, by + box + 170, lw, lh);
    const blob = await new Promise(ok => c.toBlob(ok, "image/png"));
    const file = new File([blob], "champloo-house-qr.png", { type:"image/png" });
    if (navigator.canShare && navigator.canShare({ files:[file] })) { try { await navigator.share({ files:[file] }); } catch(_) {} return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("画像を保存しました");
  } catch(_) { toast("画像を作れませんでした"); }
  finally { if ($("saveQR")) $("saveQR").disabled = false; }
}
async function shareProfile(){
  const u = Store.me(); if (!u) return; const url = profileURL(u);
  if (navigator.share) { try { await navigator.share({ title:`${u.name}｜Champloo House`, url }); } catch(_) {} return; }
  try { await navigator.clipboard.writeText(url); toast("プロフィールのリンクをコピーしました"); } catch(_) { prompt("このリンクをコピーしてください", url); }
}
function openSettings(){
  const staff = S.sum && S.sum.is_staff;
  openSheet(`${sheetHead("設定")}
    <div class="menu-list">
      ${staff ? `<a href="#staff" data-close>スタッフ用：会場のチェックインQR</a>` : ""}
      <a href="terms.html">利用規約</a>
      <a href="privacy.html">プライバシーポリシー</a>
      <button type="button" id="logout">ログアウト</button>
      <button type="button" class="danger" id="leave">退会する（データを全部消す）</button>
    </div>`, null, "設定");
  $("logout").addEventListener("click", async () => { await sb.auth.signOut(); clearMe(); closeSheet(); go("#me"); toast("ログアウトしました"); });
  $("leave").addEventListener("click", async () => {
    if (!confirm("プロフィール・スタンプ・つながりを全部消して退会します。元には戻せません。よろしいですか？")) return;
    const lb = $("leave"); lb.disabled = true;
    const uid = S.me.id;
    const { data:files } = await sb.storage.from("avatars").list(uid);
    if (files && files.length) await sb.storage.from("avatars").remove(files.map(f => `${uid}/${f.name}`));
    const { error } = await sb.rpc("delete_me");
    if (error) { lb.disabled = false; return fail("退会できませんでした。もう一度お試しください"); }
    await sb.auth.signOut(); clearMe(); closeSheet(); go("#home"); toast("退会しました。ご利用ありがとうございました");
  });
}
function clearMe(){ authGen++; S.me = null; S.sum = null; S.visits = []; S.rankAt = 0; }
$("gear").addEventListener("click", openSettings);

/* ---------- 画面：プロフィール編集 ---------- */
let draft = null;
function viewEdit(){
  if (S.booting) return loadingHTML();
  const u = Store.me(); if (!u) { go("#me"); return null; }
  draft = draft && draft.id === u.id ? draft : { id:u.id, name:u.name, ig:u.ig, tags:[...u.tags], photo:u.photo, blob:null, showRank:u.showRank };
  const first = !u.name;
  return `<div class="edit-bar">${first ? '<button type="button" id="edLogout">ログアウト</button>' : '<button type="button" id="cancel">キャンセル</button>'}<h1>${first ? "プロフィール登録" : "プロフィール編集"}</h1><button type="button" id="saveBtn">保存</button></div>
  <label class="av-edit" aria-label="写真を変える">${avatar({ ...draft, name:draft.name || "?" }, "lg")}<input type="file" accept="image/*" id="photo"></label>
  <div class="field"><label for="nick"><span>ニックネーム</span><span id="nickCount">${[...draft.name].length}/8</span></label>
    <input class="input" id="nick" maxlength="8" value="${esc(draft.name)}" placeholder="みんなに表示される名前" autocomplete="nickname"><p class="err" id="nickErr" hidden>ニックネームを入れてください。</p></div>
  <div class="field"><label for="ig">Instagram ID</label>
    <div class="ig-input"><span>@</span><input class="input" id="ig" value="${esc(draft.ig)}" placeholder="your_instagram_id" autocapitalize="off" autocomplete="off" spellcheck="false"></div>
    <p class="err" id="igErr" hidden>英数字・「.」「_」だけで30文字までにしてください。</p></div>
  <div class="field"><label for="tagIn">あなたを表すタグ（最大5つ）</label>
    <div class="tag-box" id="tagBox"></div></div>
  <label class="check big"><input type="checkbox" id="showRank" ${draft.showRank ? "checked" : ""}><span></span>ランキングに表示</label>
  <p class="muted" style="font-size:12px;margin-top:8px">ニックネーム・写真・タグ・Instagram ID・参加回数・つながった人数は、このアプリを開いただれでも見られます。</p>`;
}
function renderTags(){
  const full = draft.tags.length >= 5;
  $("tagBox").innerHTML = draft.tags.map((t,i) => `<span class="tchip">${esc(t)}<button type="button" data-rm="${i}" aria-label="${esc(t)}を消す">×</button></span>`).join("")
    + `<input id="tagIn" enterkeyhint="done" placeholder="${full ? "5つまでです" : "Enterでタグを追加"}" ${full ? "disabled" : ""}>`;
  const inp = $("tagIn");
  inp.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.isComposing) return;   // 日本語の変換を確定するときの Enter は無視
    e.preventDefault();
    const v = inp.value.replace(/^#+/, "").trim().slice(0, 12);
    if (v && !draft.tags.includes(v) && draft.tags.length < 5) { draft.tags.push(v); renderTags(); $("tagIn").focus(); } else inp.value = "";
  });
}
function bindEdit(){
  if (S.booting || !Store.me()) return;
  renderTags();
  $("tagBox").addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (!b) return; draft.tags.splice(+b.dataset.rm, 1); renderTags(); $("tagIn").focus(); });
  $("nick").addEventListener("input", e => { draft.name = e.target.value; $("nickCount").textContent = `${[...draft.name].length}/8`; if (draft.name.trim()) $("nickErr").hidden = true; });
  $("ig").addEventListener("input", e => { const v = e.target.value.replace(/^@+/, "").replace(/\s/g, ""); if (v !== e.target.value) e.target.value = v; draft.ig = v; $("igErr").hidden = true; });
  $("showRank").addEventListener("change", e => draft.showRank = e.target.checked);
  $("photo").addEventListener("change", async e => {
    const f = e.target.files[0]; if (!f) return;
    const d = draft, blob = await resizeImage(f, 400);
    if (!blob) { toast("この写真は使えませんでした。別の写真を選んでください"); return; }
    if (draft !== d || !document.querySelector(".av-edit")) return;   // 処理中に画面を移ったとき
    draft.blob = blob; draft.photo = URL.createObjectURL(blob);
    document.querySelector(".av-edit .av").outerHTML = avatar({ id:draft.id, photo:draft.photo }, "lg");
  });
  if ($("cancel")) $("cancel").addEventListener("click", () => { draft = null; go("#me"); });
  if ($("edLogout")) $("edLogout").addEventListener("click", async () => { await sb.auth.signOut(); clearMe(); draft = null; sessionStorage.removeItem("pending"); go("#me"); });
  $("saveBtn").addEventListener("click", saveProfile);
}
async function saveProfile(){
  const name = draft.name.trim();
  $("nickErr").hidden = !!name; if (!name) { $("nick").focus(); return; }
  if (draft.ig && !/^[A-Za-z0-9._]{1,30}$/.test(draft.ig)) { $("igErr").hidden = false; $("ig").focus(); return; }
  const btn = $("saveBtn"); btn.disabled = true; btn.textContent = "保存中";
  const uid = S.me.id, wasNew = !S.me.name, old = S.me.photo;
  const patch = { name, ig:draft.ig || null, tags:draft.tags, show_rank:draft.showRank };
  try {
    if (draft.blob) {
      const path = `${uid}/${Date.now()}.jpg`;
      const up = await sb.storage.from("avatars").upload(path, draft.blob, { contentType:"image/jpeg", cacheControl:"31536000" });
      if (up.error) throw up.error;
      patch.photo_url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await sb.from("profiles").update(patch).eq("id", uid);
    if (error) throw error;
    if (patch.photo_url && old) { const i = old.indexOf("/avatars/"); if (i > 0) sb.storage.from("avatars").remove([decodeURIComponent(old.slice(i + 9))]); }
    await loadMe(); S.rankAt = 0; draft = null; toast("保存しました");
    if (wasNew) afterLogin(); else go("#me");
  } catch(_) {
    if ($("saveBtn")) { btn.disabled = false; btn.textContent = "保存"; }
    fail("保存できませんでした。もう一度お試しください");
  }
}
function resizeImage(file, max){
  return new Promise(res => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = max;
      c.getContext("2d").drawImage(img, (img.width - s)/2, (img.height - s)/2, s, s, 0, 0, max, max);
      URL.revokeObjectURL(url); c.toBlob(b => res(b), "image/jpeg", .85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); res(null); };
    img.src = url;
  });
}

/* ---------- 人のプロフィール ---------- */
function viewUser(){ return `<div id="uview">${loadingHTML()}</div>`; }
async function bindUser(id){
  const notFound = `<p class="empty" style="margin-top:20px">このメンバーは見つかりませんでした。</p>`;
  if (!UUID.test(id || "")) { $("uview").innerHTML = notFound; return; }
  const { data, error } = await sb.rpc("get_profile", { uid:id });
  if (route().name !== "u" || route().arg !== id || !$("uview")) return;
  if (error) { $("uview").innerHTML = `<p class="empty" style="margin-top:20px">読みこめませんでした。もう一度お試しください。</p>`; return; }
  const r = (data || [])[0]; if (!r) { $("uview").innerHTML = notFound; return; }
  const u = toUser(r), me = Store.me();
  $("uview").innerHTML = `${profileTop(u, false)}
    <div style="margin-top:28px">${me && me.id === u.id ? `<a class="btn line" href="#me">マイページへ</a>`
      : r.linked ? `<p class="muted" style="text-align:center">つながっています</p>`
      : `<p class="muted" style="text-align:center">会場で相手のQRを読みこむと、つながれます。</p>`}</div>`;
}

/* ---------- QR：読みとる・見せる ---------- */
let stream = null, scanTimer = null, camRun = 0;
function stopCam(){ camRun++; clearInterval(scanTimer); scanTimer = null; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
function openQR(mode){
  const u = Store.me();
  openSheet(`${sheetHead("QRコード")}
    <div class="seg" role="tablist"><button type="button" role="tab" data-q="scan" aria-selected="${mode==="scan"}">読みとる</button><button type="button" role="tab" data-q="show" aria-selected="${mode==="show"}">マイQR</button></div>
    <div id="qrPane"></div>`, stopCam, "QRコード");
  document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => { stopCam(); openQR(b.dataset.q); }));
  const pane = $("qrPane");
  if (mode === "show") {
    const tok = S.sum && S.sum.connect_token;
    pane.innerHTML = `<div class="qr-box"><div class="who">${avatar(u)}${esc(u.name)}</div><div class="qr">${tok ? qrSVG(APP_URL + "#connect/" + tok) : '<p class="muted">QRを作れませんでした。</p>'}</div>
      <p>このQRを相手に読みとってもらうと、つながれます。</p></div>`;
    return;
  }
  pane.innerHTML = `<div class="scan"><video id="cam" playsinline muted></video><div class="frame"></div><p class="msg" id="camMsg">相手のQR、または会場のQRを枠に入れてください</p></div>
    <div class="scan-alt"><label class="btn line">写真から読みこむ<input type="file" accept="image/*" id="qrFile"></label></div>`;
  $("qrFile").addEventListener("change", async e => {
    const f = e.target.files[0]; if (!f) return;
    let img; try { img = await createImageBitmap(f); } catch(_) { toast("この写真は読みこめませんでした"); return; }
    const c = document.createElement("canvas");
    const k = Math.min(1, 1200 / Math.max(img.width, img.height)); c.width = img.width * k; c.height = img.height * k;
    const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, c.width, c.height);
    const r = window.jsQR && jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    if (r) handleQR(r.data); else toast("QRコードが見つかりませんでした");
  });
  startCam();
}
async function startCam(){
  const v = $("cam"), msg = $("camMsg");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = "この端末ではカメラが使えません。「写真から読みこむ」を使ってください"; return; }
  stopCam(); const run = camRun;   // 古いカメラの要求が、新しいものを上書きしないように
  let s;
  try {
    s = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:"environment" }, audio:false });
    if (run !== camRun || $("sheet").hidden || $("cam") !== v) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s; v.srcObject = s; await v.play();
  } catch(_) { if (s) s.getTracks().forEach(t => t.stop()); if (run === camRun) msg.textContent = "カメラを使えませんでした。カメラの許可を確かめるか、「写真から読みこむ」を使ってください"; return; }
  const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently:true });
  scanTimer = setInterval(() => {
    if (!v.videoWidth || !window.jsQR) return;
    const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const r = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts:"dontInvert" });
    if (r && r.data) { stopCam(); handleQR(r.data); }
  }, 250);
}
const QR_HASH = /^#(connect\/[\w-]{8,64}|checkin\/[\w-]{1,40}\/[\w-]{8,64})$/;
function handleQR(text){
  // このアプリ（同じ場所）の QR だけを受けつける
  let h = null;
  try { const u = new URL(String(text)); if (u.origin === location.origin && QR_HASH.test(u.hash)) h = u.hash; } catch(_) {}
  if (!h) { toast("Champloo House のQRではないようです"); if ($("cam")) setTimeout(startCam, 1200); return; }
  closeSheet();
  location.hash = h;
}

/* QRで開いたときは、ログインしていなければ先にログインしてもらう */
function needLogin(hash, msg){
  if (Store.me() && Store.me().name) return false;
  sessionStorage.setItem("pending", hash); toast(Store.me() ? msg.replace("ログインして", "プロフィールを登録して") : msg);
  go(Store.me() ? "#edit" : "#me"); return true;
}
/* つながる（相手のQRを読んだとき・QRのリンクを開いたとき） */
async function doConnect(token){
  if (needLogin("#connect/" + token, "つながるには、先にログインしてください")) return;
  go("#me");
  const { data, error } = await sb.rpc("connect_with", { token });
  const r = (data || [])[0];
  if (error || !r) return fail();
  if (r.status === "self") return toast("自分のQRです。相手に読みとってもらってください");
  if (r.status === "notfound") return toast("このQRのメンバーは見つかりませんでした");
  if (r.status !== "new" && r.status !== "already") return fail();
  const isNew = r.status === "new";
  try { await loadMe(); } catch(_) {}
  S.rankAt = 0; if (route().name === "me") render();
  if (route().name !== "me") return;   // 待つ間にほかの画面へ移ったとき
  const other = { id:r.other_id, name:r.other_name, photo:r.other_photo };
  openSheet(`${sheetHead("")}<div class="done-box"><div class="avs">${avatar(Store.me(), "md")}${avatar(other, "md")}</div>
    <h3>${isNew ? `${esc(other.name)}さんと<br>つながりました` : `${esc(other.name)}さんとは<br>もうつながっています`}</h3>
    <p>${isNew ? "Connect が1つ増えました。" : "同じ人とは1回だけ数えます。"}</p>
    <a class="btn dark" href="#u/${esc(other.id)}" data-close>${esc(other.name)}さんのプロフィールを見る</a></div>`, null, "つながりました");
}
/* 参加スタンプ（会場のQRを読んだとき） */
async function doCheckin(slug, code){
  if (needLogin(`#checkin/${slug}/${code}`, "スタンプをもらうには、先にログインしてください")) return;
  meState.tab = "stamp"; go("#me");
  const { data, error } = await sb.rpc("check_in", { slug, code });
  const r = (data || [])[0];
  if (error || !r) return fail();
  if (r.status === "invalid") return toast("このQRは使えません。期限が切れているか、ちがうQRです");
  if (r.status !== "new" && r.status !== "already") return fail();
  const isNew = r.status === "new", n = +r.stamps;
  try { await loadMe(); } catch(_) {}
  S.rankAt = 0; if (route().name === "me") render();
  if (route().name !== "me") return;
  const e = EVENTS.find(x => slugOf(x) === slug);
  openSheet(`${sheetHead("")}<div class="done-box">
    <h3>${isNew ? "参加スタンプを<br>1つもらいました" : "このイベントのスタンプは<br>もうもらっています"}</h3>
    <p>${e ? `${esc(e.title)}（${dateParts(e).m}/${dateParts(e).d}）` : ""}${isNew ? `・いま${n}個` : ""}</p>
    ${isNew && n % REWARD_EVERY === 0 ? `<p style="color:var(--orange-d);font-weight:700;margin-top:10px">特典がもらえます。スタッフに画面を見せてください。</p>` : ""}
    <button class="btn dark" type="button" data-close>スタンプカードを見る</button></div>`, null, "参加スタンプ");
}

/* ---------- スタッフ用：会場に出すチェックインQR ---------- */
function viewStaff(){
  if (S.booting) return loadingHTML();
  if (!(S.sum && S.sum.is_staff)) return `<p class="empty" style="margin-top:20px">スタッフだけが見られるページです。</p>`;
  const list = upcoming().filter(e => slugOf(e));
  return `<section class="staff"><h2 class="sec">Check-in QR</h2>
    <p class="muted">会場で参加者に見せるQRです。参加者はマイページのカメラで読みこむと、スタンプが1つたまります。QRは1分ごとに新しくなります。</p>
    <div class="list" style="margin-top:16px">${list.map(e => `<div class="card"><div class="title" style="margin-top:0">${esc(e.title)}</div><p class="muted">${dateParts(e).m}/${dateParts(e).d} (${dateParts(e).wd}) ${esc(e.time)}</p>
      <div class="qr" data-slot="${esc(slugOf(e))}"><button class="btn line" type="button" data-mk="${esc(slugOf(e))}">このイベントのQRを出す</button></div></div>`).join("")}</div></section>`;
}
// QRは1分ごとに新しくなり、それぞれ3分だけ使える（写真で送られても、すぐ使えなくなる）
let staffTimer = null;
function bindStaff(){
  clearInterval(staffTimer); staffTimer = null;
  document.querySelectorAll("[data-mk]").forEach(b => b.addEventListener("click", async () => {
    const slug = b.dataset.mk, box = b.parentElement; b.disabled = true;
    const draw = async () => {
      if (!document.contains(box)) return;
      const { data, error } = await sb.rpc("create_checkin_code", { slug, minutes:3 });
      const r = (data || [])[0];
      if (error || !r) { box.innerHTML = '<p class="muted" style="text-align:center">QRを出せませんでした。電波を確かめてください。</p>'; return; }
      if (document.contains(box)) box.innerHTML = qrSVG(`${APP_URL}#checkin/${slug}/${r.code}`) + '<p class="muted" style="text-align:center">QRは1分ごとに新しくなります。この画面を開いたまま見せてください。</p>';
    };
    await draw();
    if (!staffTimer) staffTimer = setInterval(() => {
      if (route().name !== "staff") { clearInterval(staffTimer); staffTimer = null; return; }
      document.querySelectorAll(".qr[data-slot]").forEach(x => x.dispatchEvent(new Event("redraw")));
    }, 60000);
    box.addEventListener("redraw", draw);
  }));
}

/* ---------- 画面の切りかえ ---------- */
// 履歴を増やさずに画面を変える（QRで開いた #connect などを「戻る」で二重に動かさないため）
function go(hash){ history.replaceState(null, "", hash); lastName = route().name; scrollTo(0,0); render(); }
function route(){
  const h = location.hash.slice(1) || "home";
  const [name, arg, arg2] = h.split("/");
  return { name, arg, arg2 };
}
function render(){
  closeSheet();
  const { name, arg, arg2 } = route();
  if (name === "connect" || name === "checkin") {
    if (S.booting) { $("view").innerHTML = loadingHTML(); return; }   // ログイン状態がわかってから動かす
    return name === "connect" ? doConnect(arg) : doCheckin(arg, arg2);
  }
  const views = { home:[viewHome, bindHome], events:[viewEvents, bindEvents], me:[viewMe, bindMe], edit:[viewEdit, bindEdit], u:[viewUser, () => bindUser(arg)], staff:[viewStaff, bindStaff] };
  if (!S.booting && !["me","edit"].includes(name)) sessionStorage.removeItem("pending");   // ログインせずにほかへ移ったら、QRの続きは取り消す
  const [view, bind] = Object.hasOwn(views, name) ? views[name] : views.home;
  const html = view();
  if (html === null) return;   // view の中で別の画面へ移ったとき
  $("view").innerHTML = html;
  if (bind) bind();
  const tab = name === "events" ? "events" : (name === "me" || name === "edit") ? "me" : name === "home" ? "home" : "";
  document.querySelectorAll(".nav a").forEach(a => a.dataset.tab === tab ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
  const bare = name === "edit";
  $("nav").hidden = bare; document.querySelector(".top-bar").hidden = bare; $("app").classList.toggle("bare", bare);
  $("gear").hidden = !(name === "me" && Store.me() && Store.me().name);
}
let lastName = null;
addEventListener("hashchange", () => { const n = route().name; if (n !== lastName) scrollTo(0,0); lastName = n; render(); });
document.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => { if (location.hash === a.getAttribute("href")) scrollTo({ top:0, behavior:"smooth" }); }));
document.addEventListener("visibilitychange", () => { if (!document.hidden && route().name === "events") renderEvents(); });

/* ---------- はじめに ---------- */
// LINE の中で開いたときは、ふつうのブラウザで開き直す（Google ログインのため）
if (/Line\//.test(navigator.userAgent) && !/openExternalBrowser=1/.test(location.search)) location.replace(APP_URL + "?openExternalBrowser=1" + location.hash);
lastName = route().name;
render();
(async () => {
  const q = new URLSearchParams(location.search);
  const fromAuth = q.has("code") || q.has("error");
  try { await loadMe(); } catch(_) { fail("読みこめませんでした。ページを読みこみ直してください"); }
  if (fromAuth) history.replaceState(null, "", APP_URL + (location.hash || "#me"));
  if (q.has("error") || (fromAuth && !S.me)) toast("ログインできませんでした。もう一度お試しください");
  S.booting = false;
  if (sb) sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT" && S.me) { clearMe(); render(); } });
  if (q.has("error")) sessionStorage.removeItem("pending");
  if (fromAuth && S.me) { lastName = null; if (!S.me.name) return go("#edit"); if (sessionStorage.getItem("pending")) return afterLogin(); return go("#me"); }
  lastName = route().name; render();
})();
// ルマの最新の状況を読んで、表示を更新する（読めないときはバッジを出さない）
(async () => {
  for (const u of STATUS_URLS) {
    try { const r = await fetch(u, { cache:"no-store" }); if (r.ok) { live = (await r.json()).events || {}; if (["events","home"].includes(route().name) && $("sheet").hidden) render(); return; } } catch(_) {}
  }
})();
