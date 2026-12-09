/* 脆自動助手 前端 */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const I = {
  home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  radar: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/><circle cx="12" cy="12" r="1"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12Z"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
  chevDown: svg('<path d="m6 9 6 6 6-6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  trash: svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>'),
  play: svg('<path d="M6 4l14 8-14 8z"/>'),
  send: svg('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  refresh: svg('<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>'),
  video: svg('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>'),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
  wand: svg('<path d="m15 4 5 5L9 20H4v-5z"/><path d="M13 6l5 5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  heart: svg('<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.6Z"/>'),
  alert: svg('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
  list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  link: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  corner: svg('<path d="M15 10l5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>'),
  power: svg('<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>'),
  shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>'),
  grid: svg('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  activity: svg('<path d="M3 12h4l3-8 4 16 3-8h4"/>'),
  cpu: svg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>'),
  terminal: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>'),
  layers: svg('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
  gauge: svg('<path d="M4.9 19a9 9 0 1 1 14.2 0"/><path d="m12 13 4-5"/><circle cx="12" cy="13" r="1.3"/>'),
  queue: svg('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  ext: svg('<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),
  chev: svg('<path d="m9 6 6 6-6 6"/>'),
};
const SPIN = '<svg class="spin-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 3a9 9 0 1 1-9 9" /></svg>';
const BEACON = '<svg class="beacon" viewBox="0 0 22 22"><circle class="ring" cx="11" cy="11" r="3"/><circle class="ring r2" cx="11" cy="11" r="3"/><circle class="core" cx="11" cy="11" r="3.5"/></svg>';
const fmtN = n => { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(Math.round(n)); };

const S = {
  view: 'home', state: {}, accounts: [], logs: [], lastLog: 0,
  commentTab: 'sent', postTab: 'scheduled', histTab: 'sent', histSrc: 'all', images: [], editing: false,
};
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = t => (t || '').slice(5, 16);

async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let data = null;
  try { data = await r.json(); } catch { }
  if (!r.ok) throw new Error((data && data.detail) || `錯誤 ${r.status}`);
  return data;
}

function toast(msg, err = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.innerHTML = (err ? I.alert : I.check) + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), err ? 6000 : 3000);
}

async function busy(btn, fn) {
  btn && btn.classList.add('loading');
  try { return await fn(); }
  catch (e) { toast(e.message, true); }
  finally { btn && btn.classList.remove('loading'); }
}

function modal(html) {
  $('#modal').innerHTML = html;
  $('#modalBack').classList.add('show');
  S.editing = true;
}
/* 刪除前的二次確認視窗 */
function confirmDelete(title, msgHtml, onOk) {
  modal(`<h2>${title}</h2><div class="muted">${msgHtml}</div>
    <div class="row end" style="margin-top:18px"><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn danger" id="delOk">${I.trash}確定刪除</button></div>`);
  $('#delOk').onclick = e => busy(e.currentTarget, async () => { await onOk(); closeModal(); });
}
function closeModal() { $('#modalBack').classList.remove('show'); S.editing = false; }
$('#modalBack').addEventListener('mousedown', e => { if (e.target.id === 'modalBack') closeModal(); });

const accountOptions = (sel) => S.accounts.map(a => `<option value="${a.id}" ${a.id == sel ? 'selected' : ''}>${esc(a.name)}${a.username ? ' @' + esc(a.username) : ''}</option>`).join('');
const needAccount = () => S.accounts.length ? '' : `<div class="notice">${I.alert}<div>還沒有帳號。請先到「帳號」頁新增並登入 Threads。</div></div>`;
const emptyBox = (icon, title, sub) => `<div class="empty">${icon}<b>${title}</b>${sub || ''}</div>`;
/* 附件選擇器：縮圖 + 加入圖片（最多 max 張）+ 加入影片（1 部），直接改傳入的 list */
let uploading = 0;
const needUploaded = () => { if (uploading) throw new Error('檔案還在上傳，請稍候再按'); };
async function uploadFiles(files) {
  const out = [];
  uploading++;
  for (const f of files) {
    try {
      const r = await fetch('/api/upload?name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
      const d = await r.json().catch(() => null);
      if (!r.ok) throw new Error((d && d.detail) || `錯誤 ${r.status}`);
      out.push(d.path);
    } catch (e) { toast(`${f.name} 上傳失敗：${e.message}`, true); }
  }
  uploading--;
  return out;
}
const isVideo = p => /\.(mp4|mov|webm)$/i.test(p);
const thumb = (p, i) => `<div class="thumb">${isVideo(p) ? `<video src="/api/file?path=${encodeURIComponent(p)}" muted preload="metadata"></video><span class="vid">${I.play}</span>` : `<img src="/api/file?path=${encodeURIComponent(p)}">`}<button type="button" data-rm="${i}" title="移除">${I.x}</button></div>`;
function imagePicker(el, list, max = 5) {
  el._imgs = list;
  const draw = wait => {
    const nImg = list.filter(p => !isVideo(p)).length, nVid = list.length - nImg;
    const tile = (kind, n, m, icon, name, accept, multi) => n >= m ? '' : `<label class="add-thumb ${wait ? 'wait' : ''}" title="加入${name}">${icon}<span>${wait === kind ? '上傳中' : `${name} ${n}/${m}`}</span><input type="file" data-add="${kind}" accept="${accept}" ${multi} ${wait ? 'disabled' : ''} hidden></label>`;
    el.innerHTML = `<div class="thumbs">${list.map(thumb).join('')}
      ${tile('img', nImg, max, I.image, '圖片', 'image/jpeg,image/png,image/webp,image/avif', 'multiple')}${tile('vid', nVid, 1, I.video, '影片', '.mp4,.mov,.webm', '')}</div>`;
    el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { list.splice(+b.dataset.rm, 1); draw(wait); });
    el.querySelectorAll('[data-add]').forEach(inp => inp.onchange = async () => {
      const vid = inp.dataset.add === 'vid';
      const all = [...inp.files], files = all.slice(0, vid ? 1 : max - nImg);
      if (all.length > files.length) toast(`圖片最多 ${max} 張，多的已略過`, true);
      draw(inp.dataset.add);
      const added = await uploadFiles(files);
      const k = list.findIndex(isVideo);
      if (vid) { if (k < 0) list.push(...added); }
      else list.splice(k < 0 ? list.length : k, 0, ...added);  // 影片固定排最後
      draw();
      // 上傳途中畫面重畫過：更新新畫面上同一份清單
      document.querySelectorAll('[data-imgs],[data-pics],#cImgs,#tImgs').forEach(e => { if (e !== el && e._imgs === list) e._draw(); });
    });
  };
  el._draw = draw;
  draw();
  return () => { needUploaded(); return list.slice(); };
}
const mediaLabel = v => {
  const l = parseImgs(v), n = l.filter(isVideo).length;
  return [l.length - n ? `${l.length - n} 張圖` : '', n ? `${n} 部影片` : ''].filter(Boolean).join('、');
};
const parseImgs = v => { try { return JSON.parse(v || '[]'); } catch { return []; } };

/* 頻率提醒：不限制數值，只在超過建議值時提醒 */
const LIMITS = {
  post: { safe: 5, high: 15, unit: '篇／天', tip: '每天發太多篇，容易被判定為洗版而降低觸及或限制帳號' },
  comment: { safe: 6, high: 15, unit: '則／小時', tip: '留言太密集，容易被 Threads 判定為機器人而限制或停權' },
};
function limitWarnHtml(kind, value) {
  const L = LIMITS[kind], v = +value || 0;
  if (v <= L.safe) return '';
  const strong = v > L.high;
  return `<div class="notice ${strong ? '' : 'soft'}">${I.alert}<div>${strong ? '頻率非常高' : '超過建議值'}（建議 ${L.safe} ${L.unit}以內）：${L.tip}。${strong ? '請確認帳號能承受，建議先用小號測試。' : ''}</div></div>`;
}
function bindLimitWarn(input, box, kind) {
  const draw = () => { box.innerHTML = limitWarnHtml(kind, input.value); };
  input.addEventListener('input', draw); draw();
}
const hourOpts = (sel, from, to) => Array.from({ length: to - from + 1 }, (_, i) => i + from).map(h => `<option value="${h}" ${h == sel ? 'selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('');

/* ---------------- 頁面 ---------------- */
const VIEWS = {
  home: { title: '總覽', sub: '即時監控排程引擎、發文與留言的執行狀況', icon: I.grid, group: '監控' },
  autopost: { title: '自動發文', sub: 'AI 依主題寫文，每天在指定時段隨機發出', icon: I.spark, group: '自動化' },
  posts: { title: '手動排程', sub: '自己寫或請 AI 幫寫，排定時間發出', icon: I.cal, group: '自動化' },
  patrol: { title: '自動海巡', sub: '搜尋關鍵字，AI 寫留言後自動送出', icon: I.radar, group: '自動化' },
  history: { title: '發文紀錄', sub: '自動發文與手動排程的所有貼文與發佈結果', icon: I.list, group: '紀錄' },
  comments: { title: '留言紀錄', sub: '海巡產生的留言與送出結果', icon: I.chat, group: '紀錄' },
  accounts: { title: '帳號', sub: '每個帳號使用獨立的瀏覽器，登入一次就會記住', icon: I.users, group: '系統' },
  settings: { title: '設定', sub: 'AI 來源、用量、帳號定位與頻率限制', icon: I.gear, group: '系統' },
};

function renderNav() {
  const st = S.state;
  const badges = { comments: st.pending_comments || st.queued || 0, posts: st.pending_posts || st.scheduled || 0, history: st.pending_posts || 0 };
  let html = '', grp = '';
  for (const [k, v] of Object.entries(VIEWS)) {
    if (v.group !== grp) { grp = v.group; html += `<div class="nav-group">${grp}</div>`; }
    html += `<button class="nav-item ${S.view === k ? 'active' : ''}" data-go="${k}">${v.icon}<span>${v.title}</span>${badges[k] ? `<span class="badge">${badges[k]}</span>` : ''}</button>`;
  }
  $('#nav').innerHTML = html;
  const on = st.running;
  const t = $('#runToggle');
  t.className = 'run-toggle' + (on ? ' on' : '');
  t.innerHTML = `${BEACON}<span class="st"><span class="lbl">${on ? '運作中' : '已暫停'}</span><span class="sub">${on ? '點擊暫停' : '點擊啟動'}</span></span><span class="key">${I.power}</span>`;
  if (st.version) $('#ver').textContent = 'v' + st.version;
  $('#busy').innerHTML = st.busy ? `${SPIN}<span>${esc(st.busy)}</span>` : '';
  $('#busy').title = (st.activities || []).map(a => `${a.detail}${a.step ? '\n' + a.step : ''}`).join('\n\n');
  renderSys();
}

/* 頂部系統列：引擎、AI 來源、帳號數、時鐘 */
function renderSys() {
  const st = S.state;
  const logged = S.accounts.filter(a => a.logged_in).length;
  $('#sys').innerHTML = `
    <span class="chip"><span class="d ${st.running ? 'ok' : ''}"></span>引擎 <b>${st.running ? (st.busy ? '執行中' : '待命') : '暫停'}</b></span>
    <span class="chip hide-sm">${I.cpu}${st.ai_fallback_on && !st.ai_paused_until
      ? `<b>${esc(st.ai_fallback_on)} 訂閱登入</b><span class="d warn"></span>暫用中 · ${esc((st.ai_provider || '').replace(' 訂閱登入', ''))} 額度用完`
      : `<b>${esc(st.ai_provider || '未設定 AI')}</b>${st.ai_paused_until ? `<span class="d warn"></span>額度用完 · <b>${esc(st.ai_paused_until)}</b> 自動恢復` : ''}`}</span>
    <span class="chip hide-sm">${I.users}帳號 <b>${logged}/${st.accounts ?? 0}</b> 已登入</span>
    <span class="chip clock" id="clock">${clockText()}</span>`;
}
const pad2 = n => String(n).padStart(2, '0');
function clockText() { const d = new Date(); return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`; }
setInterval(() => { const c = $('#clock'); if (c) c.textContent = clockText(); }, 1000);

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (!g || e.target.closest('a, input, label')) return;
  // data-st="commentTab=failed"：跳頁時順便選好分頁
  if (g.dataset.st) { const [k, v] = g.dataset.st.split('='); S[k] = v; }
  go(g.dataset.go);
});
$('#runToggle').onclick = async () => { await api('POST', '/api/worker/toggle'); await refreshState(); };

async function go(v) {
  let sub = '';
  [v, sub = ''] = String(v || '').split('/');
  if (!VIEWS[v]) v = 'home';
  S.view = v;
  if (v === 'settings') S.setSec = SET_SECS.some(x => x[0] === sub) ? sub : '';
  const h = v + (v === 'settings' && S.setSec ? '/' + S.setSec : '');
  if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
  S.editing = false;
  $('#pageTitle').textContent = VIEWS[v].title;
  $('#pageSub').textContent = VIEWS[v].sub;
  $('#crumbCur').textContent = `${VIEWS[v].group} / ${VIEWS[v].title}`;
  $('#topActions').innerHTML = '';
  $('.main').scrollTop = 0;
  renderNav();
  await render();
}

async function render() {
  S.accounts = await api('GET', '/api/accounts');
  renderSys();
  await R[S.view]();
}

const R = {};

/* ---------------- 儀表板元件 ---------------- */
const ARROW_UP = svg('<path d="M12 19V5M5 12l7-7 7 7"/>');
const ARROW_DN = svg('<path d="M12 5v14M5 12l7 7 7-7"/>');
const sum = a => (a || []).reduce((x, y) => x + y, 0);
// 和昨天比：今天多就綠、少就灰
function delta(now, prev) {
  if (prev === undefined || prev === null) return '';
  const d = (now || 0) - prev;
  if (!d) return `<span class="delta flat">與昨日持平</span>`;
  return `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? ARROW_UP : ARROW_DN}${Math.abs(d)}<em>vs 昨日 ${prev}</em></span>`;
}
/* KPI 磚：o = { icon, k, v, s, tone, spark, delta, bar, go, filter, on } */
function kpi(o) {
  const tag = o.go || o.filter ? 'button' : 'div';
  const attr = o.go ? ` data-go="${o.go}"${o.st ? ` data-st="${o.st}"` : ''}` : o.filter ? ` data-kf="${o.filter}"` : '';
  return `<${tag} class="kpi ${o.tone || ''} ${o.on ? 'on' : ''} ${tag === 'button' ? 'click' : ''}"${attr}>
    <span class="kpi-k">${o.icon || ''}${o.k}</span>
    <span class="kpi-v num">${o.v ?? 0}</span>
    ${o.delta || ''}${o.s ? `<span class="kpi-s">${o.s}</span>` : ''}
    ${o.spark || ''}${o.bar !== undefined ? `<span class="kpi-bar"><i style="width:${Math.max(0, Math.min(100, o.bar))}%"></i></span>` : ''}
  </${tag}>`;
}
const kpiRow = items => `<div class="kpis">${items.map(kpi).join('')}</div>`;
// 小長條（7 天）
function minibars(vals, color) {
  if (!vals || !vals.length) return '';
  const max = Math.max(1, ...vals), W = 70, H = 22, bw = W / vals.length;
  return `<svg class="minibars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${vals.map((v, i) => {
    const h = Math.max(1.5, (H - 2) * v / max);
    return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1" fill="${color}" opacity="${i === vals.length - 1 ? 1 : .55}"><title>${v}</title></rect>`;
  }).join('')}</svg>`;
}
// 「3 分鐘前」
function ago(ts) {
  if (!ts) return '—';
  const sec = Math.round((Date.now() - new Date(ts.replace(' ', 'T')).getTime()) / 1000);
  if (isNaN(sec)) return '—';
  if (sec < 60) return '剛剛';
  if (sec < 3600) return `${Math.floor(sec / 60)} 分鐘前`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} 小時前`;
  return `${Math.floor(sec / 86400)} 天前`;
}
async function loadDash() { try { S.dash = await api('GET', '/api/dash'); } catch { } return S.dash || {}; }
// 頁面裡的 KPI 篩選磚
function bindKpiFilter(root, fn) { root.querySelectorAll('[data-kf]').forEach(b => b.onclick = () => fn(b.dataset.kf)); }

/* ---- 總覽 ---- */
R.home = async () => {
  const [autopost, tasks, settings] = await Promise.all([api('GET', '/api/autopost'), api('GET', '/api/tasks'), api('GET', '/api/settings')]);
  const steps = [
    [settings.ai_tested === '1', '設定 AI 寫手', 'Claude 或 ChatGPT，可用訂閱登入', 'settings'],
    [S.accounts.some(a => a.logged_in), '新增帳號並登入 Threads', '在專屬瀏覽器登入一次即可', 'accounts'],
    [autopost.some(a => a.enabled || (a.topics || '').trim()), '設定自動發文', '填主題、每天篇數、發文時段（設好後可隨時關閉）', 'autopost'],
    [tasks.length > 0, '建立海巡任務', '設定關鍵字，自動找文留言', 'patrol'],
  ];
  const done = steps.filter(s => s[0]).length;
  const showGuide = done < 4 && localStorage.getItem('hideGuide') !== '1';
  $('#view').innerHTML = `
  ${showGuide ? `<div class="card" style="margin-bottom:14px">
    <div class="card-h"><h3>${I.layers}開始使用</h3><div class="row"><span class="faint num">${done} / 4 完成</span>
      <button class="btn sm" onclick="localStorage.setItem('hideGuide','1');this.closest('.card').remove()" title="不需要的步驟可以略過">${I.x}不再顯示</button></div></div>
    <div class="progress"><i style="width:${done * 25}%"></i></div>
    <div class="grid g4">${steps.map((s, i) => `
      <div class="step ${s[0] ? 'done' : ''}">
        <div class="n">${s[0] ? I.check : i + 1}</div>
        <div class="body"><b>${s[1]}</b><span>${s[2]}</span></div>
        ${s[0] ? '' : `<button class="btn sm icon" data-go="${s[3]}" title="前往">${I.chev}</button>`}
      </div>`).join('')}</div></div>` : ''}
  <div id="kpis"></div>
  <div class="card flush" id="nowCard" style="margin-top:14px"></div>
  <div class="grid g12" style="margin-top:14px">
    <div class="card c8"><div class="card-h"><h3>${I.activity}活動趨勢</h3>
      <div class="row"><div class="legend"><span><i class="sw" style="background:var(--c-post)"></i>發文 <b id="lgP">0</b></span><span><i class="sw" style="background:var(--c-comment)"></i>留言 <b id="lgC">0</b></span></div>
      <div class="seg sm" id="rangeSeg">${[7, 14, 30].map(n => `<button data-v="${n}" class="${(S.range || 14) === n ? 'on' : ''}">${n} 天</button>`).join('')}</div></div></div>
      <div id="chart"></div></div>
    <div class="card c4"><div class="card-h"><h3>${I.layers}處理管線</h3><span class="faint">全部紀錄</span></div><div id="pipe"></div></div>
  </div>
  <div class="grid g12" style="margin-top:14px">
    <div class="card c7 flush"><div class="card-h"><h3>${I.users}帳號狀態</h3><button class="btn sm ghost" data-go="accounts">管理帳號${I.chev}</button></div><div id="accTable"></div></div>
    <div class="card c5"><div class="card-h"><h3>${I.clock}今天每小時</h3><span class="faint">發文與留言送出數</span></div><div id="hourly"></div></div>
  </div>
  <div class="card flush" style="margin-top:14px"><div class="card-h"><h3>${I.radar}海巡任務</h3><button class="btn sm ghost" data-go="patrol">管理任務${I.chev}</button></div><div id="taskTable"></div></div>
  <div class="grid g12" style="margin-top:14px">
    <div class="card c5" id="usageCard"></div>
    <div class="card c7"><div class="card-h"><h3>${I.terminal}執行紀錄</h3><span class="faint">最近 300 筆</span></div>
      <div class="term"><div class="term-h"><span class="dots"><i></i><i></i><i></i></span>worker.log<span class="live"><i></i>LIVE</span></div>
      <div class="logs" id="logs"></div></div></div>
  </div>`;
  $('#rangeSeg').querySelectorAll('button').forEach(b => b.onclick = async () => {
    S.range = +b.dataset.v;
    $('#rangeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    try { S.stats = await api('GET', `/api/stats?days=${S.range}`); } catch { }
    drawChart();
  });
  drawLogs();
  drawNow();
  drawKpis();
  await refreshHome();
};

async function refreshHome() {
  if (S.view !== 'home') return;
  try {
    const [stats, usage, dash, tasks] = await Promise.all([api('GET', `/api/stats?days=${S.range || 14}`), api('GET', '/api/ai/usage'),
      api('GET', '/api/dash'), api('GET', '/api/tasks')]);
    S.stats = stats; S.usage = usage; S.dash = dash; S.tasks = tasks;
  } catch { return; }
  if (S.view !== 'home') return;
  drawKpis(); drawChart(); drawPipe(); drawUsage($('#usageCard'), S.usage); drawHourly(); drawAccTable(); drawTaskTable();
}

/* ---- 今天每小時（堆疊長條） ---- */
function drawHourly() {
  const el = $('#hourly'); if (!el || !S.dash) return;
  const P = S.dash.hourly.posts, C = S.dash.hourly.comments, now = new Date().getHours();
  const max = Math.max(1, ...P.map((p, i) => p + C[i]));
  const W = 360, H = 150, pb = 18, bw = W / 24;
  const y = v => (H - pb) * v / max;
  let s = `<svg class="hbars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
  for (let h = 0; h < 24; h++) {
    const hc = y(C[h]), hp = y(P[h]), x = (h * bw + 1.5).toFixed(1), w = (bw - 3).toFixed(1);
    s += `<g class="${h === now ? 'cur' : h > now ? 'fut' : ''}"><title>${pad2(h)}:00　發文 ${P[h]}　留言 ${C[h]}</title>
      <rect x="${x}" y="0" width="${w}" height="${H - pb}" class="bg"/>
      <rect x="${x}" y="${(H - pb - hc).toFixed(1)}" width="${w}" height="${hc.toFixed(1)}" fill="var(--c-comment)"/>
      <rect x="${x}" y="${(H - pb - hc - hp).toFixed(1)}" width="${w}" height="${hp.toFixed(1)}" fill="var(--c-post)"/></g>`;
  }
  [0, 6, 12, 18, 23].forEach(h => { s += `<text x="${(h * bw + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${pad2(h)}</text>`; });
  el.innerHTML = s + '</svg>' + `<div class="row between faint" style="margin-top:8px"><span>今天發文 <b class="num" style="color:var(--c-post)">${sum(P)}</b>　留言 <b class="num" style="color:var(--c-comment)">${sum(C)}</b></span><span>最忙 ${pad2(P.map((p, i) => p + C[i]).indexOf(Math.max(...P.map((p, i) => p + C[i]))))}:00</span></div>`;
}

/* ---- 帳號狀態表 ---- */
function drawAccTable() {
  const el = $('#accTable'); if (!el || !S.dash) return;
  if (!S.accounts.length) { el.innerHTML = emptyBox(I.users, '還沒有帳號', '到「帳號」頁新增'); return; }
  const by = Object.fromEntries(S.dash.accounts.map(a => [a.id, a]));
  el.innerHTML = `<table class="dtable"><thead><tr><th>帳號</th><th>狀態</th><th class="r">今日發文</th><th class="r">今日留言</th><th>7 天</th><th class="r">佇列</th><th>最後動作</th></tr></thead><tbody>
    ${S.accounts.map(a => {
      const d = by[a.id] || { posts7: [], comments7: [], queued: 0, failed: 0 };
      const tot = (d.posts7 || []).map((p, i) => p + (d.comments7[i] || 0));
      return `<tr data-go="accounts"><td><div class="who"><span class="avatar xs">${esc((a.name || '?').slice(0, 1))}</span><div><b>${esc(a.name)}</b><span>${a.username ? '@' + esc(a.username) : '—'}</span></div></div></td>
        <td>${a.logged_in ? '<span class="pill ok">已登入</span>' : a.checked_at ? '<span class="pill err">未登入</span>' : '<span class="pill">未檢查</span>'}${d.failed ? ` <span class="pill err" title="發文＋留言失敗">${d.failed} 失敗</span>` : ''}</td>
        <td class="r num">${d.posts7[6] || 0}</td><td class="r num">${d.comments7[6] || 0}</td>
        <td>${minibars(tot, 'var(--accent)')}</td><td class="r num">${d.queued}</td><td class="faint">${ago(d.last_at)}</td></tr>`;
    }).join('')}</tbody></table>`;
}

/* ---- 海巡任務表 ---- */
function drawTaskTable() {
  const el = $('#taskTable'); if (!el || !S.dash) return;
  const tasks = S.tasks || [];
  if (!tasks.length) { el.innerHTML = emptyBox(I.radar, '還沒有海巡任務', '到「自動海巡」建立'); return; }
  const by = Object.fromEntries(S.dash.tasks.map(t => [t.id, t]));
  el.innerHTML = `<table class="dtable"><thead><tr><th>任務</th><th>帳號</th><th>狀態</th><th class="r">7 天送出</th><th>趨勢</th><th class="r">略過率</th><th class="r">佇列</th><th class="r">待審核</th><th>上次執行</th></tr></thead><tbody>
    ${tasks.map(t => {
      const d = by[t.id] || { sent7: [], found7: 0, skipped7: 0, queued: 0, pending: 0 };
      const rate = d.found7 ? Math.round(d.skipped7 / d.found7 * 100) : null;
      return `<tr data-go="patrol"><td><b>${esc(t.name)}</b><span class="sub">${t.keywords.split(/[,，\n]/).filter(s => s.trim()).length} 個關鍵字</span></td>
        <td>${esc(t.account_name || '已刪除')}</td>
        <td>${t.enabled ? '<span class="pill ok">執行中</span>' : '<span class="pill">已停用</span>'}${t.ai_judge === 0 ? ' <span class="pill plain">每篇都留</span>' : ''}</td>
        <td class="r num">${sum(d.sent7)}</td><td>${minibars(d.sent7, 'var(--c-comment)')}</td>
        <td class="r num ${rate >= 50 ? 'warn-t' : ''}">${rate === null ? '—' : rate + '%'}</td>
        <td class="r num">${d.queued}</td><td class="r num">${d.pending || '—'}</td><td class="faint">${ago(t.last_run)}</td></tr>`;
    }).join('')}</tbody></table>`;
}

/* ---- KPI ---- */
function spark(vals, color) {
  if (!vals || vals.length < 2) return '';
  const max = Math.max(1, ...vals), W = 96, H = 34;
  const pts = vals.map((v, i) => [i * W / (vals.length - 1), H - 3 - (H - 6) * v / max]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const id = 'g' + Math.random().toString(36).slice(2, 8);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}L${W},${H}L0,${H}Z" fill="url(#${id})"/><path class="l" d="${d}" stroke="${color}" vector-effect="non-scaling-stroke"/></svg>`;
}
function drawKpis() {
  const el = $('#kpis'); if (!el) return;
  const st = S.state, ser = ((S.stats && S.stats.series) || []).slice(-14), dash = S.dash || {};
  const y = dash.yesterday || {}, fail = dash.failed || {};
  const cap = Math.max(1, (st.hourly_limit || 0) * Math.max(1, st.accounts || 0));
  const qPct = Math.min(100, Math.round((st.queued || 0) / cap * 100));
  const pend = (st.pending_posts || 0) + (st.pending_comments || 0), nFail = (fail.posts || 0) + (fail.comments || 0);
  const html = kpiRow([
    { icon: I.send, k: '今日發文', v: st.posted_today, tone: 'blue', delta: delta(st.posted_today, y.posts), s: `${st.autopost || 0} 個帳號開啟自動發文`, spark: spark(ser.map(d => d.posts), 'var(--c-post)'), go: 'history', st: 'histTab=sent' },
    { icon: I.chat, k: '今日留言', v: st.commented_today, tone: 'green', delta: delta(st.commented_today, y.comments), s: `每帳號每小時上限 ${st.hourly_limit} 則`, spark: spark(ser.map(d => d.comments), 'var(--c-comment)'), go: 'comments', st: 'commentTab=sent' },
    { icon: I.queue, k: '留言佇列', v: st.queued, tone: 'accent', s: st.next_comment ? `下一則 ${esc(st.next_comment)}` : `${st.tasks || 0} 個海巡任務執行中`, bar: qPct, go: 'comments', st: 'commentTab=approved' },
    { icon: I.cal, k: '排程中貼文', v: st.scheduled, tone: 'blue', s: dash.posts_today_left !== undefined ? `今天還要發 ${dash.posts_today_left} 篇` : '到時間會自動發出', go: 'history', st: 'histTab=scheduled' },
    { icon: I.clock, k: '待審核', v: pend, tone: pend ? 'warn' : '', s: `貼文 ${st.pending_posts || 0}・留言 ${st.pending_comments || 0}`, ...(st.pending_comments || !st.pending_posts ? { go: 'comments', st: 'commentTab=pending' } : { go: 'history', st: 'histTab=pending' }) },
    { icon: I.alert, k: '失敗', v: nFail, tone: nFail ? 'err' : '', s: `貼文 ${fail.posts || 0}・留言 ${fail.comments || 0}`, ...(fail.comments || !fail.posts ? { go: 'comments', st: 'commentTab=failed' } : { go: 'history', st: 'histTab=failed' }) },
  ]);
  if (el._html !== html) { el.innerHTML = html; el._html = html; }
}

/* ---- 14 天折線圖 ---- */
function niceMax(v) {
  if (v <= 4) return 4;
  const raw = v / 4, p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw);
  return Math.ceil(step) * 4;
}
const CH_KEYS = [{ k: 'posts', label: '發文', color: 'var(--c-post)' }, { k: 'comments', label: '留言', color: 'var(--c-comment)' }];
function drawChart() {
  const el = $('#chart'); if (!el || !S.stats) return;
  const ser = S.stats.series, W = Math.max(320, el.clientWidth), H = 220, pl = 34, pr = 12, pt = 10, pb = 26;
  const max = niceMax(Math.max(0, ...ser.flatMap(d => CH_KEYS.map(c => d[c.k]))));
  const x = i => pl + i * (W - pl - pr) / Math.max(1, ser.length - 1);
  const y = v => pt + (H - pt - pb) * (1 - v / max);
  $('#lgP').textContent = ser.reduce((a, d) => a + d.posts, 0);
  $('#lgC').textContent = ser.reduce((a, d) => a + d.comments, 0);
  let s = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${CH_KEYS.map(c => `<linearGradient id="ga-${c.k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c.color}" stop-opacity=".22"/><stop offset="1" stop-color="${c.color}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
  for (let i = 0; i <= 4; i++) {
    const v = max * i / 4, yy = y(v).toFixed(1);
    s += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 8}" y="${+yy + 3}" text-anchor="end">${v}</text>`;
  }
  const every = Math.max(1, Math.ceil(ser.length / 8));
  ser.forEach((d, i) => { if ((ser.length - 1 - i) % every === 0) s += `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="${i === ser.length - 1 ? 'end' : 'middle'}">${d.date.slice(5).replace('-', '/')}</text>`; });
  s += `<line class="cur" id="chCur" x1="0" x2="0" y1="${pt}" y2="${H - pb}"/>`;
  for (const c of CH_KEYS) {
    const d = ser.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r[c.k]).toFixed(1)}`).join('');
    s += `<path class="ar" d="${d}L${x(ser.length - 1).toFixed(1)},${y(0)}L${pl},${y(0)}Z" fill="url(#ga-${c.k})"/>`;
    s += `<path class="ln" d="${d}" stroke="${c.color}" pathLength="1"/>`;
    s += ser.map((r, i) => `<circle class="pt" data-i="${i}" cx="${x(i).toFixed(1)}" cy="${y(r[c.k]).toFixed(1)}" r="3.5" fill="var(--panel)" stroke="${c.color}" stroke-width="2"/>`).join('');
  }
  s += `<rect class="hv" x="${pl}" y="0" width="${W - pl - pr}" height="${H - pb}"/></svg>`;
  el.innerHTML = s;
  const svgEl = el.querySelector('svg'), tip = $('#tip'), cur = $('#chCur');
  svgEl.onmousemove = e => {
    const r = svgEl.getBoundingClientRect();
    const i = Math.max(0, Math.min(ser.length - 1, Math.round((e.clientX - r.left - pl) / ((W - pl - pr) / Math.max(1, ser.length - 1)))));
    svgEl.querySelectorAll('.pt').forEach(p => p.style.opacity = +p.dataset.i === i ? 1 : 0);
    cur.setAttribute('x1', x(i)); cur.setAttribute('x2', x(i)); cur.style.opacity = 1;
    const d = ser[i];
    tip.innerHTML = `<div class="tt">${d.date}</div>${CH_KEYS.map(c => `<div class="tr"><span><i class="sw" style="background:${c.color}"></i>${c.label}</span><b>${d[c.k]}</b></div>`).join('')}`;
    tip.style.display = 'block';
    const tx = e.clientX + 14 + tip.offsetWidth > innerWidth ? e.clientX - tip.offsetWidth - 14 : e.clientX + 14;
    tip.style.left = tx + 'px'; tip.style.top = (e.clientY - 20) + 'px';
  };
  svgEl.onmouseleave = () => { tip.style.display = 'none'; cur.style.opacity = 0; svgEl.querySelectorAll('.pt').forEach(p => p.style.opacity = 0); };
}
let chartResize;
addEventListener('resize', () => { clearTimeout(chartResize); chartResize = setTimeout(drawChart, 150); });

/* ---- 處理管線 ---- */
function pipeBlock(title, parts) {
  const total = parts.reduce((a, p) => a + p[1], 0);
  return `<div><div class="pipe-h"><b>${title}</b><span class="num">${total} 筆</span></div>
    <div class="pipe-bar">${total ? parts.filter(p => p[1]).map(p => `<i style="flex-grow:${p[1]};background:${p[2]}" title="${p[0]} ${p[1]}"></i>`).join('') : ''}</div>
    <div class="pipe-rows">${parts.map(p => `<div><i class="sw" style="background:${p[2]}"></i>${p[0]}<b>${p[1]}</b></div>`).join('')}</div></div>`;
}
function drawPipe() {
  const el = $('#pipe'); if (!el || !S.stats) return;
  const c = S.stats.comments || {}, p = S.stats.posts || {};
  el.innerHTML = `<div class="pipe">
    ${pipeBlock('留言', [['已送出', c.sent || 0, 'var(--ok)'], ['待送出', (c.approved || 0) + (c.sending || 0), 'var(--info)'], ['待審核', c.pending || 0, 'var(--warn)'], ['失敗', c.failed || 0, 'var(--err)'], ['略過／取消', (c.skipped || 0) + (c.rejected || 0), 'var(--ink-4)']])}
    ${pipeBlock('貼文', [['已發佈', p.sent || 0, 'var(--ok)'], ['排程中', (p.scheduled || 0) + (p.sending || 0), 'var(--info)'], ['待審核', p.pending || 0, 'var(--warn)'], ['失敗', p.failed || 0, 'var(--err)']])}
  </div>`;
}

/* ---- AI 用量與額度 ---- */
const BILLING = {
  claude_api: ['https://console.anthropic.com/settings/billing', 'Anthropic 後台'],
  openai_api: ['https://platform.openai.com/settings/organization/billing/overview', 'OpenAI 後台'],
};
const NO_LIMITS = {
  claude_cli: '下一次呼叫 AI 後，這裡會顯示 Claude 訂閱的 5 小時與每週額度使用率。',
  codex_cli: '暫時查不到 Codex 額度，請確認 ChatGPT 已登入、Codex CLI 是最新版，稍後再重新整理。',
  claude_api: '下一次呼叫 AI 後會顯示每分鐘速率限制的剩餘量。',
  openai_api: '下一次呼叫 AI 後會顯示每分鐘速率限制的剩餘量。',
};
function resetIn(ts) {
  if (!ts) return '';
  const sec = Math.round(+ts - Date.now() / 1000);
  if (sec <= 0) return '已重置';
  return sec < 3600 ? `${Math.ceil(sec / 60)} 分後重置` : sec < 86400 ? `${Math.floor(sec / 3600)} 小時 ${Math.round(sec % 3600 / 60)} 分後重置` : `${Math.floor(sec / 86400)} 天 ${Math.round(sec % 86400 / 3600)} 小時後重置`;
}
function gauge(w) {
  const expired = w.resets_at && +w.resets_at < Date.now() / 1000;
  const used = expired ? 0 : Math.max(0, Math.min(100, +w.used || 0));
  const col = used >= 85 ? 'var(--err)' : used >= 60 ? 'var(--warn)' : 'var(--ok)';
  const C = 2 * Math.PI * 26;
  return `<div class="gauge">
    <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="6"/>
      <circle class="gv" cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"
        stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" style="--to:${(C * (1 - used / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/>
      <text x="32" y="36" text-anchor="middle">${Math.round(used)}%</text></svg>
    <div><b>${esc(w.label)}</b><span>已用 ${used.toFixed(used % 1 ? 1 : 0)}%，剩 ${(100 - used).toFixed(used % 1 ? 1 : 0)}%</span>
      <span class="faint">${esc(w.detail || resetIn(w.resets_at))}</span></div></div>`;
}
function drawUsage(el, u) {
  if (!el || !u) return;
  const lim = u.limits, bill = BILLING[u.provider];
  const ser = u.series || [], maxT = Math.max(1, ...ser.map(d => d.tokens));
  const isCost = u.provider.endsWith('_cli');
  const fb = u.fallback;
  el.innerHTML = `<div class="card-h"><h3>${I.gauge}AI 用量與額度</h3><span class="pill ${fb ? 'warn' : 'plain'}">${esc(u.provider_name)}${fb ? '（暫用）' : ''}</span></div>
    ${fb ? `<div class="notice warn" style="margin-bottom:10px">${I.info}<div>${esc(fb.main)} 額度用完，目前暫用 ${esc(fb.to)}${fb.until ? `，${esc(fb.main)} 預計 ${esc(fb.until)} 恢復後自動換回` : ''}。</div></div>` : ''}
    ${lim && lim.windows && lim.windows.length
      ? `<div class="gauges">${lim.windows.map(gauge).join('')}</div>
         <div class="faint" style="margin:8px 0 2px">資料來源：${esc(lim.source || '')}${lim.at ? `，更新於 ${esc(lim.at.slice(5, 16))}` : ''}</div>`
      : `<div class="notice info">${I.info}<div>${NO_LIMITS[u.provider] || ''}</div></div>`}
    <div class="ustats">
      <div><small>今日呼叫</small><b>${u.today.calls}</b>${u.today.errors ? `<em>${u.today.errors} 次失敗</em>` : ''}</div>
      <div><small>今日 token</small><b>${fmtN(u.today.inp + u.today.out)}</b><em>入 ${fmtN(u.today.inp)} / 出 ${fmtN(u.today.out)}</em></div>
      <div><small>本月 token</small><b>${fmtN(u.month.inp + u.month.out)}</b><em>${u.month.calls} 次呼叫</em></div>
      ${isCost ? `<div><small>本月等值費用</small><b>$${(+u.month.cost).toFixed(2)}</b><em>${u.provider === 'codex_cli' ? '依 API 牌價估算' : '僅供參考'}</em></div>` : ''}
    </div>
    <div class="ubars" title="最近 14 天每日 token">${ser.map(d => `<i style="height:${Math.max(2, d.tokens / maxT * 100)}%" title="${d.date}：${fmtN(d.tokens)} token，${d.calls} 次"></i>`).join('')}</div>
    <div class="row between faint" style="margin-top:4px"><span>${ser[0] ? ser[0].date.slice(5).replace('-', '/') : ''}</span><span>每日 token</span><span>今天</span></div>
    ${bill ? `<div class="faint" style="margin-top:12px">帳戶儲值餘額官方沒有開放金鑰查詢，請到 <a class="link" href="${bill[0]}" target="_blank">${bill[1]}${I.ext.replace('<svg', '<svg style="width:11px;height:11px"')}</a> 查看。</div>` : ''}`;
  requestAnimationFrame(() => el.querySelectorAll('.gv').forEach(c => c.style.strokeDashoffset = c.style.getPropertyValue('--to')));
}

/* ---- 總覽：目前狀態 + 接下來 ---- */
const dur = sec => sec < 60 ? `${sec} 秒` : sec < 3600 ? `${Math.floor(sec / 60)} 分 ${sec % 60} 秒` : `${Math.floor(sec / 3600)} 小時 ${Math.floor(sec % 3600 / 60)} 分`;
const until = sec => sec <= 30 ? '馬上' : sec < 3600 ? `${Math.round(sec / 60)} 分鐘後` : sec < 86400 ? `${Math.floor(sec / 3600)} 小時 ${Math.round(sec % 3600 / 60)} 分後` : '明天';
const KIND_PILL = { '自動發文': 'info', '發文': 'info', '海巡': 'warn', '留言': 'ok' };
const RADAR = c => `<svg class="radar" viewBox="0 0 100 100">
  <defs><linearGradient id="sweepG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity=".45"/></linearGradient></defs>
  <circle class="grid-l" cx="50" cy="50" r="46"/><circle class="grid-l" cx="50" cy="50" r="31"/><circle class="grid-l" cx="50" cy="50" r="16"/>
  <path class="grid-l" d="M50 4v92M4 50h92"/>
  <g class="sweep"><path d="M50 50 L50 4 A46 46 0 0 1 89.8 27 Z" fill="url(#sweepG)"/><path d="M50 50 L89.8 27" stroke="${c}" stroke-width="1.5"/></g>
  <circle class="blip" cx="68" cy="34" r="2.5" fill="${c}"/><circle class="blip b2" cx="30" cy="62" r="2" fill="${c}"/><circle class="blip b3" cx="62" cy="72" r="1.8" fill="${c}"/>
  <circle cx="50" cy="50" r="3" fill="${c}"/></svg>`;
function drawNow() {
  const el = $('#nowCard');
  if (!el) return;
  const st = S.state, acts = st.activities || [], a = acts[0] || {}, up = st.upcoming || [];
  S.nowBase = Date.now();
  const el_ = x => `<span class="now-time" data-el="${x.elapsed || 0}">已進行 ${dur(x.elapsed || 0)}</span>`;
  let mode, color, txt;
  if (!st.running) {
    mode = 'paused'; color = 'var(--ink-4)';
    txt = `<span class="label">引擎狀態</span><b>已暫停</b><span>自動工作都停下來了，按左下角「排程引擎」重新啟動</span>`;
  } else if (acts.length > 1) {
    mode = 'busy'; color = 'var(--accent)';
    txt = `<span class="label">正在執行 · ${acts.length} 個帳號同時（上限 ${st.max_parallel}）</span>
      ${acts.map(x => `<div class="now-multi"><b>${esc(x.label)}${el_(x)}</b><span>${esc(x.detail)}</span>
        ${x.step ? `<span class="now-step">${I.corner}${esc(x.step)}</span>` : ''}</div>`).join('')}`;
  } else if (a.label) {
    mode = 'busy'; color = 'var(--accent)';
    txt = `<span class="label">正在執行${st.run_mode === 'parallel' ? ` · 多帳號同時（上限 ${st.max_parallel}）` : ''}</span>
      <b>${esc(a.label)}${el_(a)}</b>
      <span>${esc(a.detail)}</span>
      ${a.step ? `<span class="now-step">${I.corner}${esc(a.step)}</span>` : ''}`;
  } else {
    const n = up[0];
    mode = 'idle'; color = 'var(--ok)';
    txt = `<span class="label">引擎狀態</span><b>待命中</b>
      <span>${n ? `下一件事 ${until(n.in)}（${n.at.slice(11, 16)}）：${esc(n.kind)} · ${esc(n.text)}` : '目前沒有排定的工作，到「自動發文」或「自動海巡」建立規則'}</span>`;
  }
  const next = up.length ? `<div class="tl">${up.map(u => `<div class="now-row"><span class="t">${u.at.slice(11, 16)}</span><span class="pill ${KIND_PILL[u.kind] || 'plain'}">${esc(u.kind)}</span><span class="m">${esc(u.text)}</span><span class="r">${until(u.in)}</span></div>`).join('')}</div>`
    : '<div class="faint" style="padding:6px 0">沒有排定的工作</div>';
  const main = el.querySelector('.now-main');
  if (main && main.dataset.mode === mode) {
    // 同一個狀態只換文字，雷達保持原樣，動畫才不會每 3 秒重來
    const t = el.querySelector('.now-txt'), n = el.querySelector('.now-list');
    if (t._html !== txt) { t.innerHTML = txt; t._html = txt; }
    if (n._html !== next) { n.innerHTML = next; n._html = next; }
    return;
  }
  el.innerHTML = `<div class="now-grid">
      <div class="now-main ${mode}" data-mode="${mode}">${RADAR(color)}<div class="now-txt">${txt}</div></div>
      <div class="now-next"><div class="now-sub"><span class="label">接下來</span><span class="faint">每 3 秒更新</span></div>
        <div class="now-list">${next}</div></div></div>`;
  el.querySelector('.now-txt')._html = txt;
  el.querySelector('.now-list')._html = next;
  // 換狀態時依目前時間接續旋轉角度，不從起點重轉
  const sw = el.querySelector('.radar .sweep'), period = mode === 'busy' ? 1.6 : 4;
  if (sw && mode !== 'paused') sw.style.animation = `spin ${period}s linear ${-(performance.now() / 1000 % period).toFixed(3)}s infinite`;
}
setInterval(() => {
  if (!S.nowBase) return;
  const add = Math.floor((Date.now() - S.nowBase) / 1000);
  document.querySelectorAll('#nowCard [data-el]').forEach(e => { e.textContent = '已進行 ' + dur(+e.dataset.el + add); });
}, 1000);

const LV = { info: 'INFO', ok: 'OK', warn: 'WARN', error: 'ERR' };
function drawLogs() {
  const el = $('#logs');
  if (!el) return;
  const stick = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  el.innerHTML = S.logs.length ? S.logs.map(l => `<div class="log ${l.level}"><span class="t">${l.ts.slice(11, 19)}</span><span class="lv">${LV[l.level] || 'INFO'}</span><span class="m">${esc(l.msg)}</span></div>`).join('')
    : emptyBox(I.terminal, '還沒有紀錄', '');
  if (stick) el.scrollTop = el.scrollHeight;
}

/* ---- 帳號 ---- */
R.accounts = async () => {
  $('#topActions').innerHTML = `<button class="btn accent" id="addAcc">${I.plus}新增帳號</button>`;
  $('#addAcc').onclick = () => accountModal();
  const dash = await loadDash();
  const by = Object.fromEntries((dash.accounts || []).map(a => [a.id, a]));
  const A = S.accounts, today = k => sum(A.map(a => ((by[a.id] || {})[k] || [])[6] || 0));
  $('#view').innerHTML = kpiRow([
    { icon: I.users, k: '帳號', v: A.length, s: '每個帳號一個獨立瀏覽器' },
    { icon: I.check, k: '已登入', v: A.filter(a => a.logged_in).length, tone: A.some(a => a.checked_at && !a.logged_in) ? 'warn' : 'green', s: A.some(a => a.checked_at && !a.logged_in) ? `${A.filter(a => a.checked_at && !a.logged_in).length} 個需要重新登入` : '全部可以使用', bar: A.length ? A.filter(a => a.logged_in).length / A.length * 100 : 0 },
    { icon: I.globe, k: '瀏覽器開啟中', v: A.filter(a => a.browser_open).length, s: '執行時請不要關閉或手動操作' },
    { icon: I.send, k: '今日發文', v: today('posts7'), tone: 'blue', s: '所有帳號合計' },
    { icon: I.chat, k: '今日留言', v: today('comments7'), tone: 'green', s: '所有帳號合計' },
  ]) + `
  <div class="notice info" style="margin:14px 0">${I.info}<div>
    新增帳號後按「開啟瀏覽器登入」，在跳出的 Chrome 視窗登入 Threads，登入完回來按「檢查登入」。之後自動發文、海巡都會用這個瀏覽器執行。</div></div>
  ${A.length ? `<div class="grid g3">${A.map(a => accCard(a, by[a.id])).join('')}</div>` :
      `<div class="card">${emptyBox(I.users, '還沒有帳號', '按右上角「新增帳號」開始')}</div>`}`;
  $('#view').querySelectorAll('[data-act]').forEach(b => b.onclick = () => accAction(b, b.dataset.act, +b.dataset.id));
};

function accCard(a, d) {
  d = d || { posts7: [0, 0, 0, 0, 0, 0, 0], comments7: [0, 0, 0, 0, 0, 0, 0], queued: 0, scheduled: 0, failed: 0, last_at: '' };
  const status = a.checked_at ? (a.logged_in ? '<span class="pill ok">已登入</span>' : '<span class="pill err">未登入</span>') : '<span class="pill">尚未檢查</span>';
  return `<div class="card acc ${a.checked_at && !a.logged_in ? 'bad' : ''}">
    <div class="acc-top">
      <div class="avatar">${esc((a.name || '?').slice(0, 1))}</div>
      <div style="flex:1;min-width:0">
        <div class="acc-name">${esc(a.name)}</div>
        <div class="acc-user">${a.username ? '@' + esc(a.username) : '尚未取得帳號名稱'}</div>
      </div>
      <button class="btn ghost icon sm" title="改名" data-act="rename" data-id="${a.id}">${I.edit}</button>
      <button class="btn ghost icon sm danger" title="刪除" data-act="del" data-id="${a.id}">${I.trash}</button>
    </div>
    <div class="row">${status}${a.browser_open ? '<span class="pill info">瀏覽器開啟中</span>' : ''}${d.failed ? `<span class="pill err">${d.failed} 筆失敗</span>` : ''}<span class="faint" style="margin-left:auto">最後動作 ${ago(d.last_at)}</span></div>
    <div class="acc-metrics">
      <div><small>今日發文</small><b class="num">${d.posts7[6]}</b>${minibars(d.posts7, 'var(--c-post)')}</div>
      <div><small>今日留言</small><b class="num">${d.comments7[6]}</b>${minibars(d.comments7, 'var(--c-comment)')}</div>
      <div><small>留言佇列</small><b class="num">${d.queued}</b><span class="faint">排程貼文 ${d.scheduled}</span></div>
    </div>
    <div class="row">
      <button class="btn sm primary" data-act="open" data-id="${a.id}">${I.globe}開啟瀏覽器登入</button>
      <button class="btn sm" data-act="check" data-id="${a.id}">${I.refresh}檢查登入</button>
    </div>
    ${a.browser_open ? `<button class="btn sm ghost" data-act="close" data-id="${a.id}">${I.power}關閉瀏覽器</button>` : ''}
  </div>`;
}

function accountModal(a) {
  modal(`<h2>${a ? '帳號改名' : '新增帳號'}</h2>
    <div class="stack">
      <div class="field"><label>顯示名稱</label><input class="input" id="accName" value="${esc(a?.name || '')}" placeholder="例如：洗車店主帳"></div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn accent" id="accSave">${I.check}儲存</button></div>
    </div>`);
  $('#accName').focus();
  $('#accSave').onclick = e => busy(e.currentTarget, async () => {
    const name = $('#accName').value.trim();
    if (a) await api('PUT', `/api/accounts/${a.id}`, { name });
    else await api('POST', '/api/accounts', { name });
    closeModal(); render();
  });
}

async function accAction(btn, act, id) {
  const a = S.accounts.find(x => x.id === id);
  if (act === 'rename') return accountModal(a);
  if (act === 'del') {
    return modal(`<h2>刪除帳號</h2><p class="muted">確定要刪除「${esc(a.name)}」？此帳號的海巡任務、自動發文規則與未發出的排程會一併刪除，瀏覽器登入資料保留。</p>
      <div class="row end" style="margin-top:18px"><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn danger" id="delOk">${I.trash}刪除</button></div>`),
      $('#delOk').onclick = e => busy(e.currentTarget, async () => { await api('DELETE', `/api/accounts/${id}`); closeModal(); render(); });
  }
  await busy(btn, async () => {
    if (act === 'open') { await api('POST', `/api/accounts/${id}/open`); toast('已開啟瀏覽器，登入完成後回來按「檢查登入」'); }
    if (act === 'close') await api('POST', `/api/accounts/${id}/close`);
    if (act === 'check') {
      const r = await api('POST', `/api/accounts/${id}/check`);
      r.logged ? toast('已登入' + (r.username ? ` @${r.username}` : '')) : toast('尚未登入，請在瀏覽器完成登入', true);
    }
    await render();
  });
}

/* ---- 內建風格範本（點一下帶入，可再自行修改） ----
   每個範本依序寫：身分角度 → 語氣 → 寫法 → 開頭與結尾 → 避免事項 → 格式 */
const P = lines => lines.join('\n');
const WRITE_PRESETS = [
  ['老闆親自經營', P([
    '以自己開店、親自經營的老闆身分，用第一人稱分享每天遇到的客人、工作日常與經營心得。',
    '語氣直白真誠，偶爾自嘲，讀起來像真人在經營帳號，而不是官方小編。',
    '內容要有具體細節：時間、對話、做了什麼、心裡怎麼想，讓人感覺是真實發生的事。',
    '開頭直接切進一個畫面或一句話，不鋪陳背景。',
    '不硬推銷、不放價格與優惠，最多在結尾輕輕帶一句和店裡相關的話。',
    '避免制式開頭、官腔、過度正能量與重複的經營觀點。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['專業知識分享', P([
    '以這個領域資深從業者的身分寫作，每篇只講清楚一個實用觀念。',
    '先點出大家最常見的誤解或錯誤做法，再用白話說明正確觀念與原因。',
    '口吻有自信、有專業底氣，但不說教、不賣弄術語；必要的專有名詞要順手解釋。',
    '舉一個實際遇過的案例或情境佐證，讓內容可信、可以馬上照做。',
    '開頭用一句反直覺或打破迷思的話吸引注意。',
    '結尾用一句簡短的重點提醒收尾，不寫總結段落。',
    '避免空泛建議、誇大效果或保證成效的說法，不推銷。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['幽默吐槽', P([
    '以觀察力敏銳、愛吐槽的普通人角度，分享日常裡荒謬又好笑的小事。',
    '語氣像在跟朋友抱怨，節奏明快，善用誇張比喻、反差與自嘲製造笑點。',
    '笑點要建立在具體情境上，讓人一看就有畫面、覺得「真的就是這樣」。',
    '開頭直接丟出讓人想看下去的荒謬情境。',
    '結尾用一句反轉或補刀收尾，不解釋笑點。',
    '不酸特定對象，不碰族群、外貌、政治等容易冒犯人的題材。',
    '避免老梗、網路流行語堆砌與刻意搞笑。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['溫暖療癒', P([
    '以溫柔、細膩的生活觀察者角度，分享日常裡讓人覺得被療癒的瞬間與小感悟。',
    '語氣柔和安靜，像寫給朋友的日記，句子短、節奏慢，適度留白。',
    '從一個很小的具體畫面寫起，例如一段對話、一個場景、一種天氣，再自然帶出感受。',
    '不刻意正能量、不灌雞湯、不說教，讓讀的人覺得被理解，而不是被鼓勵。',
    '結尾留下一句有餘韻的話，不下結論。',
    '避免過度華麗的詞藻、空泛的勵志句與重複的感悟。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['重點清單', P([
    '以懂行、擅長整理的人身分，把一個主題整理成好掃讀的重點清單。',
    '開頭一句點出讀者的痛點，或這份清單能解決什麼問題。',
    '接著列出 3～5 點具體做法，每點一行、一個重點，用「1.」「2.」編號。',
    '每一點都要具體可執行，寫出做法或判斷標準，不寫「多注意」「要小心」這類空話。',
    '語氣俐落、口語，像懂的朋友幫你整理好。',
    '結尾用一句簡短提醒收尾。',
    '避免內容重複、湊數的項目與過長的說明。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['故事敘事', P([
    '以第一人稱說一個真實感強的小故事，像真人分享親身經歷。',
    '從一個具體場景或一句對話直接開場，不交代冗長背景。',
    '情節要有起伏與轉折：發生了什麼、當下怎麼想、後來怎麼了。',
    '細節要可信，例如時間、地點、對方說的話、自己的反應，不寫成寓言或廣告。',
    '最後自然帶出一個小體悟，用一句話點到為止，不說教。',
    '避免制式開頭、戲劇化的誇張情節與空泛的人生道理。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['話題互動', P([
    '以真誠分享自身處境的角度，拋出一個讓人很想表態或分享經驗的話題。',
    '先用兩三句交代自己的情況或兩難，讓讀者有代入感。',
    '再給出兩到三個具體的選項或情境，讓人容易選邊、容易回答。',
    '語氣輕鬆自然，像在問身邊朋友的意見，不像問卷或行銷活動。',
    '問題要具體、好回答，一篇只問一件事。',
    '避免「你們覺得呢」這類空泛問句、抽獎式的互動話術與爭議性過高的題目。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['真實評測', P([
    '以真實消費者的角度，分享一個產品或服務的使用心得。',
    '具體交代使用情境：用了多久、在什麼情況下用、為什麼選它。',
    '優點和缺點都要講，各舉具體例子，口吻誠實中肯，像在幫朋友推薦或避雷。',
    '最後說清楚適合什麼樣的人、不適合什麼樣的人。',
    '不誇大，不用「必買」「神物」這類業配用語，不放購買連結與價格比較。',
    '避免制式開頭與空泛的形容詞。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['犀利觀點', P([
    '以有見解、敢講真話的角度，針對一個常見現象提出鮮明的個人觀點。',
    '開頭直接亮出立場，說出很多人心裡想但沒說出口的話。',
    '接著用具體的觀察、例子或邏輯支撐觀點，有理有據，不是單純發洩情緒。',
    '語氣犀利、篤定，但保持禮貌，對事不對人。',
    '結尾用一句有力的話收尾，不需要和稀泥或刻意平衡。',
    '避開政治、宗教、族群等高爭議話題，不做人身攻擊、不點名特定對象。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
  ['隨手碎念', P([
    '像隨手發的動態，用短短幾句分享當下的心情、觀察或一閃而過的念頭。',
    '語氣口語、隨性、有生活感，讓人覺得這個帳號像一個真實的朋友。',
    '內容要具體，例如剛發生的一件小事、一個畫面、一句聽到的話。',
    '不需要完整結論或道理，可以帶一點小幽默或小情緒。',
    '篇幅精簡，不鋪陳、不解釋。',
    '避免刻意營造的金句感、雞湯與重複的日常題材。',
    '不使用表情符號、Hashtag、文章標題及額外說明。',
    '使用繁體中文與台灣日常用語。',
  ])],
];
const PATROL_PRESETS = [
  ['真誠參與討論', P([
    '以一般網友的身分，真誠地參與貼文的討論。',
    '根據原文的內容與觀點，回應自己真實的想法，或分享一個相關的類似經驗。',
    '語氣自然親切，像真人看完貼文後有感而發，而不是套用固定模板。',
    '每則留言都必須與原文高度相關，提到貼文裡的具體細節。',
    '不推銷、不留連結、不提自己的店或品牌。',
    '避免制式開場、重複句型、空泛附和，以及表情符號、Hashtag。',
  ])],
  ['專業建議', P([
    '以這個領域資深從業者的角度，針對貼文提到的問題給出具體建議。',
    '先抓住對方真正的問題點，再給一個可以馬上做的做法或判斷方式，必要時簡短說明原因。',
    '口吻友善、有專業底氣，但不說教、不賣弄術語，也不否定對方原本的做法。',
    '只回答對方問的，不一次塞太多資訊。',
    '不主動推銷、不留連結、不叫對方私訊。',
    '避免制式開場、重複句型、空泛建議，以及表情符號、Hashtag。',
  ])],
  ['同理共鳴', P([
    '以懂得傾聽、有生活閱歷的朋友角度留言。',
    '先回應貼文作者的處境或心情，讓對方感覺被理解，再視情況分享一點類似的經驗或感受。',
    '語氣溫暖、細膩、真誠，像朋友在身邊說話。',
    '不刻意安慰、不說教、不批判、不強行給建議，以理解、認同或延伸感悟為主。',
    '每則留言都要針對原文的具體內容與情緒，而不是通用的安慰話。',
    '避免「抱抱」「加油」這類空泛用語、制式開場，以及表情符號、Hashtag。',
  ])],
  ['幽默接梗', P([
    '以反應快、有梗的網友角度，用輕鬆幽默的方式回應貼文。',
    '順著原文的內容接梗、延伸笑點或適度自嘲，讓作者和其他人會心一笑。',
    '笑點要跟原文直接相關，一看就知道是看完這篇才寫的。',
    '不酸人、不嘲笑作者，不拿外貌、族群等敏感題材開玩笑。',
    '貼文在談嚴肅或難過的事情時，改用正經、溫和的語氣回應。',
    '避免老梗、網路流行語堆砌，以及表情符號、Hashtag。',
  ])],
  ['經驗分享', P([
    '以過來人的身分，分享一個和貼文主題直接相關的親身經驗。',
    '經驗要具體：當時的情境、怎麼處理、結果如何，讓留言對作者有實際參考價值。',
    '語氣平實誠懇，像朋友提醒，不炫耀、不比較誰比較慘。',
    '經驗要能呼應原文的狀況，不岔題講自己的事。',
    '不推銷、不留連結、不提自己的店或品牌。',
    '避免制式開場、重複句型，以及表情符號、Hashtag。',
  ])],
  ['延伸提問', P([
    '以真心感興趣的讀者角度，針對貼文裡的具體細節延伸提問。',
    '問題要具體、好回答，讓作者會想回覆，也帶動更多人參與討論。',
    '提問前先用一句話回應原文或表達自己的看法，不要整則只有問句。',
    '一則留言只問一個問題，不連續追問、不像在審問。',
    '不問涉及隱私或敏感的問題，不帶推銷意圖。',
    '避免「然後呢」「真的假的」這類空泛問句，以及表情符號、Hashtag。',
  ])],
  ['具體肯定', P([
    '以欣賞這篇內容的讀者角度，具體指出貼文裡做得好或說得好的地方。',
    '說清楚是哪一點打動你、為什麼有共鳴，讓稱讚有內容、有溫度。',
    '語氣真誠自然，不浮誇、不吹捧，像真人看完的真心回饋。',
    '可以順帶分享一句這篇內容對自己的啟發。',
    '每則留言都要和原文內容高度相關，不用套話。',
    '避免「好棒」「推推」「說得太好了」這類空泛稱讚、重複句型，以及表情符號、Hashtag。',
  ])],
  ['補充資訊', P([
    '以懂行、熱心的網友角度，補充一個作者可能不知道的小知識或注意事項。',
    '內容要簡短、清楚、正確，直接和原文提到的情況有關。',
    '語氣謙虛友善，用「我自己是…」「之前遇過…」這類分享口吻，而不是糾正對方。',
    '不否定作者、不說教，不確定的資訊不要講。',
    '不推銷、不留連結、不叫對方私訊。',
    '避免制式開場、重複句型，以及表情符號、Hashtag。',
  ])],
  ['在地朋友', P([
    '以住在附近、熟悉在地生活的朋友身分回應。',
    '可以結合在地的生活經驗、常見狀況或實用小提醒，讓留言有在地感與參考價值。',
    '語氣親切隨和，像鄰居或同鄉在聊天。',
    '內容要回應原文的具體需求或情境，不岔題。',
    '不推銷或點名特定店家，不留連結。',
    '避免制式開場、重複句型，以及表情符號、Hashtag。',
  ])],
  ['品牌經營', P([
    '以品牌經營者的身分自然參與討論，先把貼文本身的問題或話題回應好。',
    '以提供價值為優先：給實用的看法、經驗或建議，讓人覺得這個帳號懂行、值得追蹤。',
    '只有在對方明確求推薦時，才可以輕輕提到自家服務，一句帶過，不留連結、不放價格、不叫對方私訊。',
    '語氣專業親切，像懂行的店家朋友，不像廣告文案。',
    '每則留言都要與原文高度相關，不套用固定話術。',
    '避免制式開場、重複句型、過度熱情的客服口吻，以及表情符號、Hashtag。',
  ])],
];

function presetChips(list, gen = '') {
  return `<div class="presets">${list.map(([name], i) => `<button type="button" class="preset" data-preset="${i}">${esc(name)}</button>`).join('')}${gen
    ? `<button type="button" class="preset gen" data-gen title="${esc(gen)}">${I.spark}<span>${esc(gen)}</span></button>` : ''}</div>`;
}

/* gen：{ kind: 'post' | 'comment', source: () => 主題或關鍵字, need: 沒填時的提示 } */
function bindPresets(root, list, box, gen) {
  const btns = [...root.querySelectorAll('[data-preset]')];
  const mark = () => btns.forEach(b => b.classList.toggle('on', box.value.trim() === list[+b.dataset.preset][1]));
  btns.forEach(b => b.onclick = () => {
    const [name, text] = list[+b.dataset.preset];
    box.focus(); box.select();
    // 用 insertText 取代，瀏覽器的復原（Ctrl+Z）還能拿回原本的內容
    if (!document.execCommand('insertText', false, text)) box.value = text;
    mark();
    toast(`已套用「${name}」，可以直接修改；按 Ctrl+Z 可復原`);
  });
  box.addEventListener('input', mark);
  mark();
  const g = root.querySelector('[data-gen]');
  if (g && gen) g.onclick = () => {
    const source = gen.source().trim();
    if (!source) return toast(gen.need, true);
    busy(g, async () => {
      g.disabled = true;
      try {
        const r = await api('POST', '/api/ai/persona', { kind: gen.kind, source });
        box.focus(); box.select();
        if (!document.execCommand('insertText', false, r.text)) box.value = r.text;
        mark();
        toast('已依內容產生，可以直接修改；按 Ctrl+Z 可復原');
      } finally { g.disabled = false; }
    });
  };
}

/* ---- 自動發文 ---- */
R.autopost = async () => {
  const [rules, dash] = await Promise.all([api('GET', '/api/autopost'), loadDash()]);
  const by = Object.fromEntries((dash.accounts || []).map(a => [a.id, a]));
  const on = rules.filter(r => r.enabled), goal = sum(on.map(r => r.per_day)), done = sum(rules.map(r => r.today));
  const nexts = on.map(r => r.next_at).filter(Boolean).sort();
  $('#view').innerHTML = needAccount() + kpiRow([
    { icon: I.spark, k: '開啟自動發文', v: `${on.length}<small>/${rules.length}</small>`, tone: on.length ? 'green' : '', s: on.length ? '個帳號每天自動發文' : '目前都沒有開啟' },
    { icon: I.send, k: '今日已發', v: `${done}<small>/${goal}</small>`, tone: 'blue', s: '開啟中帳號的每日目標合計', bar: goal ? done / goal * 100 : 0 },
    { icon: I.clock, k: '下一篇', v: nexts[0] ? nexts[0].slice(11, 16) : '—', s: nexts[0] ? short(nexts[0]) : '開啟後會自動安排時間' },
    { icon: I.list, k: '待審核', v: S.state.pending_posts || 0, tone: S.state.pending_posts ? 'warn' : '', s: '「審核後才發」產生的貼文', go: 'history', st: 'histTab=pending' },
  ]) + `<div class="stack" style="margin-top:14px">${rules.map(r => ruleCard(r, by[r.account_id])).join('')}</div>`;
  rules.forEach(r => {
    const root = $(`#rule-${r.account_id}`);
    root.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
      b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    });
    bindPresets(root, WRITE_PRESETS, root.querySelector('[name=persona]'),
      { kind: 'post', source: () => root.querySelector('[name=topics]').value, need: '請先填寫發文主題' });
    bindLimitWarn(root.querySelector('[name=per_day]'), root.querySelector('[data-warn]'), 'post');
    const getImgs = imagePicker(root.querySelector('[data-imgs]'), parseImgs(r.images));
    const sw = root.querySelector('[name=enabled]');
    sw.onchange = async () => {
      const on = sw.checked;
      try {
        await api('PATCH', `/api/autopost/${r.account_id}`, { enabled: on ? 1 : 0 });
        toast(on ? '已開啟自動發文' : '已關閉自動發文');
        root.querySelector('.card-h .faint').textContent = on ? '正在安排下一篇時間' : '未開啟';
        root.querySelector('.card-h .pill').classList.toggle('ok', on);
        refreshState();
      } catch (e) { sw.checked = !on; toast(e.message, true); }
    };
    root.querySelector('[data-save]').onclick = e => busy(e.currentTarget, async () => {
      const v = n => root.querySelector(`[name=${n}]`);
      await api('PUT', `/api/autopost/${r.account_id}`, {
        enabled: v('enabled').checked ? 1 : 0, topics: v('topics').value, tags: v('tags').value, persona: v('persona').value,
        per_day: Math.max(1, Math.round(+v('per_day').value) || 1), start_hour: +v('start_hour').value, end_hour: +v('end_hour').value,
        length: root.querySelector('.seg-len .on').dataset.v,
        review: +root.querySelector('.seg-rev .on').dataset.v,
        images: getImgs(),
      });
      toast('已儲存，系統會重新安排下一篇時間');
      R.autopost();
    });
    root.querySelector('[data-test]').onclick = e => busy(e.currentTarget, async () => {
      const topics = root.querySelector('[name=topics]').value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!topics.length) throw new Error('請先填主題');
      const res = await api('POST', '/api/ai/posts', {
        topic: topics[Math.floor(Math.random() * topics.length)], persona: root.querySelector('[name=persona]').value,
        count: 1, length: root.querySelector('.seg-len .on').dataset.v,
      });
      modal(`<h2>AI 試寫結果</h2><div class="quote">${esc(res.items[0] || '')}</div>
        <p class="faint">這只是預覽，不會發出。不滿意可以調整「寫作風格」再試。</p>
        <div class="row end"><button class="btn primary" onclick="closeModal()">好</button></div>`);
    });
  });
};

function ruleCard(r, d) {
  const next = r.enabled && r.next_at ? `下一篇預計 ${short(r.next_at)}` : '未開啟';
  const p7 = (d && d.posts7) || [];
  return `<div class="card" id="rule-${r.account_id}">
    <div class="card-h">
      <h3>${I.spark}${esc(r.account_name)}${r.username ? `<span class="faint">@${esc(r.username)}</span>` : ''}</h3>
      <div class="row">
        <span class="pill ${r.enabled ? 'ok' : ''}">今日已發 ${r.today} / ${r.per_day}</span>
        <span class="faint">${next}</span>
        <label class="switch" title="開啟自動發文"><input type="checkbox" name="enabled" ${r.enabled ? 'checked' : ''}><span></span></label>
      </div>
    </div>
    <div class="rule-stats">
      <div><small>今日進度</small><span class="kpi-bar"><i style="width:${Math.min(100, r.today / Math.max(1, r.per_day) * 100)}%"></i></span><b class="num">${r.today} / ${r.per_day}</b></div>
      <div><small>最近 7 天發文</small>${minibars(p7, 'var(--c-post)')}<b class="num">${sum(p7)}</b></div>
      <div><small>發文時段</small><b class="num">${pad2(r.start_hour)}:00 – ${pad2(r.end_hour)}:00</b></div>
    </div>
    <div class="grid g2">
      <div class="field"><label>發文主題</label>
        <textarea class="textarea" name="topics" rows="5" placeholder="一行一個，每次隨機挑一個寫&#10;例如：&#10;洗車常見迷思&#10;鍍膜值不值得&#10;客人愛車小故事">${esc(r.topics)}</textarea>
        <span class="hint">每次發文從這裡隨機挑一個主題，AI 會避開最近發過的內容</span>
        <label style="margin-top:14px">發到社群／主題（選填）</label>
        <textarea class="textarea" name="tags" rows="3" placeholder="一行一個，每篇隨機挑一個&#10;例如：&#10;洗車&#10;汽車美容">${esc(r.tags || '')}</textarea>
        <span class="hint">對應 Threads 撰寫視窗的「社群或主題」欄位，留空就不加；名稱要跟 Threads 上的一樣，找不到同名時會選最接近的建議</span></div>
      <div class="field"><label>寫作風格</label>
        ${presetChips(WRITE_PRESETS, '依主題生成')}
        <textarea class="textarea" name="persona" rows="9" placeholder="例如：台中洗車店老闆，講話直白幽默，偶爾自嘲，不推銷">${esc(r.persona)}</textarea>
        <span class="hint">點範本直接套用，或按「依主題生成」讓 AI 依上面的主題寫一份；口吻、身分、禁忌都可以再改</span></div>
    </div>
    <div class="field" style="margin-top:16px"><label>附加圖片／影片（圖片最多 5 張、影片 1 部，每篇自動貼文都會附上）</label><div data-imgs></div></div>
    <div class="row between" style="margin-top:16px;align-items:flex-end">
      <div class="row" style="gap:16px;align-items:flex-end">
        <div class="field"><label>每天發幾篇</label><input class="input" type="number" min="1" name="per_day" value="${r.per_day}" style="width:100px"></div>
        <div class="field"><label>發文時段</label>
          <div class="row" style="gap:6px"><select class="select" name="start_hour" style="width:104px">${hourOpts(r.start_hour, 0, 23)}</select>
          <span class="muted">到</span><select class="select" name="end_hour" style="width:104px">${hourOpts(r.end_hour, 1, 24)}</select></div></div>
        <div class="field"><label>篇幅</label>
          <div class="seg seg-len">${['短', '中', '長'].map(x => `<button data-v="${x}" class="${(r.length || '中') === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="field"><label>發文方式</label>
          <div class="seg seg-rev"><button data-v="0" class="${r.review ? '' : 'on'}">自動發出</button><button data-v="1" class="${r.review ? 'on' : ''}">審核後才發</button></div></div>
      </div>
      <div class="row">
        <button class="btn" data-test>${I.wand}試寫一篇</button>
        <button class="btn accent" data-save>${I.check}儲存</button>
      </div>
    </div>
    <div data-warn style="margin-top:12px"></div>
  </div>`;
}

/* ---- 手動排程 ---- */
R.posts = async () => {
  const [posts, dash] = await Promise.all([api('GET', '/api/posts'), loadDash()]);
  const groups = { pending: ['pending'], scheduled: ['scheduled', 'sending'], sent: ['sent'], failed: ['failed'] };
  const cnt = k => posts.filter(p => groups[k].includes(p.status)).length;
  const list = posts.filter(p => groups[S.postTab].includes(p.status));
  const keepText = $('#cText')?.value ?? '';
  const keepAcc = $('#cAcc')?.value;
  const keepTags = $('#cTags')?.value ?? (localStorage.getItem('postTags') || '');
  $('#view').innerHTML = needAccount() + kpiRow([
    { icon: I.cal, k: '排程中', v: cnt('scheduled'), tone: 'blue', s: dash.posts_today_left !== undefined ? `今天還要發 ${dash.posts_today_left} 篇` : '', filter: 'scheduled', on: S.postTab === 'scheduled' },
    { icon: I.clock, k: '待審核', v: cnt('pending'), tone: cnt('pending') ? 'warn' : '', s: '按核准才會發', filter: 'pending', on: S.postTab === 'pending' },
    { icon: I.check, k: '已發佈', v: cnt('sent'), tone: 'green', s: `今天 ${S.state.posted_today || 0} 篇`, filter: 'sent', on: S.postTab === 'sent' },
    { icon: I.alert, k: '失敗', v: cnt('failed'), tone: cnt('failed') ? 'err' : '', s: '可以重試或編輯', filter: 'failed', on: S.postTab === 'failed' },
  ]) + `
  <div class="split" style="margin-top:14px">
    <div class="card">
      <div class="card-h"><h3>${I.edit}寫一篇</h3><div class="row"><button class="btn sm" id="planDays" title="一次排好往後幾天的貼文">${I.cal}排多天</button><button class="btn sm" id="aiHelp">${I.wand}AI 幫我寫</button></div></div>
      <div class="stack">
        <div class="field"><label>發文帳號</label><select class="select" id="cAcc">${accountOptions(keepAcc)}</select></div>
        <div class="field"><label>內容</label><textarea class="textarea" id="cText" rows="8" placeholder="想說什麼？">${esc(keepText)}</textarea><div class="counter" id="cCount"></div></div>
        <div class="field"><label>發到社群／主題（選填）</label>
          <textarea class="textarea" id="cTags" rows="2" placeholder="一行一個，發文時隨機挑一個，例如：洗車">${esc(keepTags)}</textarea>
          <span class="hint">對應 Threads 的「社群或主題」，留空就不加</span></div>
        <div class="field"><label>圖片／影片</label>
          <div id="cImgs"></div>
          <span class="hint">圖片最多 10 張，影片 1 部（mp4／mov／webm）</span></div>
        <div class="field"><label>發文時間</label>
          <div class="row"><div class="seg" id="cWhen"><button data-v="now" class="on">立即</button><button data-v="at">指定時間</button></div>
          <input class="input" type="datetime-local" id="cAt" style="width:220px;display:none"></div></div>
        <button class="btn accent block" id="cAdd">${I.send}加入排程</button>
      </div>
    </div>
    <div class="card">
      <div class="card-h"><h3>${I.list}${{ pending: '待審核', scheduled: '排程中', sent: '已發佈', failed: '失敗' }[S.postTab]}<span class="faint num">${list.length} 篇</span></h3><span class="faint">點上方數字切換</span></div>
      <div class="list">${list.length ? list.map(postItem).join('') : emptyBox(I.cal, '這裡沒有貼文', '')}</div>
    </div>
  </div>`;
  bindKpiFilter($('#view'), k => { S.postTab = k; R.posts(); });
  imagePicker($('#cImgs'), S.images, 10);
  const count = () => { const n = $('#cText').value.length; $('#cCount').textContent = `${n} / 500`; $('#cCount').classList.toggle('over', n > 500); };
  $('#cText').oninput = count; count();
  $('#cWhen').querySelectorAll('button').forEach(b => b.onclick = () => {
    $('#cWhen').querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    $('#cAt').style.display = b.dataset.v === 'at' ? '' : 'none';
    if (b.dataset.v === 'at' && !$('#cAt').value) {
      const d = new Date(Date.now() + 3600e3 - new Date().getTimezoneOffset() * 60e3);
      $('#cAt').value = d.toISOString().slice(0, 16);
    }
  });
  $('#cAdd').onclick = e => busy(e.currentTarget, async () => {
    needUploaded();
    const text = $('#cText').value.trim();
    if (!text) throw new Error('請輸入內容');
    if (text.length > 500) throw new Error('Threads 單篇上限 500 字');
    if (!$('#cAcc').value) throw new Error('請先新增帳號');
    const at = $('#cWhen .on').dataset.v === 'at' ? $('#cAt').value : null;
    localStorage.setItem('postTags', $('#cTags').value);
    await api('POST', '/api/posts', { account_id: +$('#cAcc').value, tags: $('#cTags').value, items: [{ text, images: S.images, scheduled_at: at }] });
    S.images = []; $('#cText').value = '';
    toast(at ? '已加入排程' : '已加入，馬上發出'); S.postTab = 'scheduled'; R.posts();
  });
  $('#aiHelp').onclick = aiModal;
  $('#planDays').onclick = () => planModal(+$('#cAcc').value, $('#cTags').value);
  $('#view').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.postTab = b.dataset.tab; R.posts(); });
  $('#view').querySelectorAll('[data-pact]').forEach(b => b.onclick = () => postAction(b, b.dataset.pact, +b.dataset.id, posts));
};

/* ---- 發文紀錄 ---- */
R.history = async () => {
  const posts = await api('GET', '/api/posts');
  const groups = { pending: ['pending'], scheduled: ['scheduled', 'sending'], sent: ['sent'], failed: ['failed'] };
  const srcOk = p => S.histSrc === 'all' || (S.histSrc === 'auto' ? p.source === 'auto' : p.source !== 'auto');
  const mine = posts.filter(srcOk);
  const cnt = k => mine.filter(p => groups[k].includes(p.status)).length;
  const list = mine.filter(p => groups[S.histTab].includes(p.status));
  const HT = { sent: '已發佈', scheduled: '排程中', pending: '待審核', failed: '失敗' };
  $('#view').innerHTML = kpiRow([
    { icon: I.check, k: '已發佈', v: cnt('sent'), tone: 'green', s: `今天 ${S.state.posted_today || 0} 篇`, filter: 'sent', on: S.histTab === 'sent' },
    { icon: I.cal, k: '排程中', v: cnt('scheduled'), tone: 'blue', s: '到時間自動發出', filter: 'scheduled', on: S.histTab === 'scheduled' },
    { icon: I.clock, k: '待審核', v: cnt('pending'), tone: cnt('pending') ? 'warn' : '', s: '按核准才會發', filter: 'pending', on: S.histTab === 'pending' },
    { icon: I.alert, k: '失敗', v: cnt('failed'), tone: cnt('failed') ? 'err' : '', s: '可以重試', filter: 'failed', on: S.histTab === 'failed' },
  ]) + `<div class="card" style="margin-top:14px">
    <div class="card-h" style="flex-wrap:wrap">
      <h3>${I.list}${HT[S.histTab]}<span class="faint num">${list.length} 篇</span></h3>
      <div class="seg" id="hSrc">${[['all', '全部'], ['auto', 'AI 自動發文'], ['manual', '手動排程']].map(([k, l]) =>
        `<button data-v="${k}" class="${S.histSrc === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    </div>
    ${S.histTab === 'sent' && list.some(p => !p.url) ? `<div class="row between" style="margin:10px 0 4px"><span class="faint">有 ${list.filter(p => !p.url).length} 篇還沒有連結（較早發的貼文），可以到個人檔案頁比對內文補上</span><button class="btn sm" id="findUrls">${I.globe}補上連結</button></div>` : ''}
    ${S.histTab === 'pending' && list.length ? '<div class="faint" style="margin:10px 0 4px">這些貼文來自「審核後才發」的自動發文設定，按「核准發出」才會發</div>' : ''}
    <div class="list">${list.length ? list.map(postItem).join('') : emptyBox(I.list, '這裡沒有貼文', '')}</div></div>`;
  bindKpiFilter($('#view'), k => { S.histTab = k; R.history(); });
  if ($('#findUrls')) $('#findUrls').onclick = e => busy(e.currentTarget, async () => {
    toast('正在到個人檔案頁比對，需要一點時間…');
    const r = await api('POST', '/api/posts/find_urls');
    toast(r.missing ? `補上 ${r.found} 篇，另有 ${r.missing} 篇找不到（可能已刪除或太舊）` : `已補上 ${r.found} 篇連結`, !!r.missing && !r.found);
    R.history();
  });
  $('#hSrc').querySelectorAll('button').forEach(b => b.onclick = () => { S.histSrc = b.dataset.v; R.history(); });
  $('#view').querySelectorAll('[data-pact]').forEach(b => b.onclick = () => postAction(b, b.dataset.pact, +b.dataset.id, posts));
};

function postItem(p) {
  const imgs = JSON.parse(p.images || '[]');
  const st = { pending: '<span class="pill warn">待審核</span>', scheduled: '<span class="pill info">排程中</span>', sending: '<span class="pill warn">發送中</span>', sent: '<span class="pill ok">已發佈</span>', failed: '<span class="pill err">失敗</span>' }[p.status] || '';
  const when = p.status === 'sent' ? `發佈於 ${short(p.posted_at)}` : `預定 ${short(p.scheduled_at)}`;
  return `<div class="item"><div class="body">
      <div class="meta">${st}<span>${esc(p.account_name || '')}</span><span>${when}</span>${p.source === 'auto' ? '<span class="pill plain">AI 自動</span>' : ''}${p.tag ? `<span class="pill plain" title="發到的社群／主題">${esc(p.tag)}</span>` : ''}${imgs.length ? `<span>${mediaLabel(p.images)}</span>` : ''}${p.url ? `<a class="link" href="${esc(p.url)}" target="_blank">${I.globe.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"')} 在 Threads 查看</a>` : ''}</div>
      <div class="text clamp">${esc(p.text)}</div>
      ${p.error ? `<div class="err-text">${esc(p.error)}</div>` : ''}
    </div>
    <div class="acts">${p.status === 'sending' ? '' : `
      ${p.status !== 'sent' ? `<button class="btn sm" data-pact="now" data-id="${p.id}" title="立即發出">${I.send}${p.status === 'failed' ? '重試' : p.status === 'pending' ? '核准發出' : '立即發'}</button>` : ''}
      ${p.status !== 'sent' ? `<button class="btn sm icon" data-pact="edit" data-id="${p.id}" title="編輯">${I.edit}</button>` : ''}
      <button class="btn sm icon danger" data-pact="del" data-id="${p.id}" title="刪除">${I.trash}</button>`}
    </div></div>`;
}

async function postAction(btn, act, id, posts) {
  const p = posts.find(x => x.id === id);
  if (act === 'now') return busy(btn, async () => { await api('POST', `/api/posts/${id}/now`); toast('已排入，馬上發出'); R[S.view](); });
  if (act === 'del') {
    const note = p.status === 'sent'
      ? '<p style="margin-top:8px">只會刪除本機紀錄，<b>不會</b>刪除 Threads 上已發佈的貼文。</p>'
      : '<p style="margin-top:8px">刪除後這篇就不會發出。</p>';
    return confirmDelete('刪除貼文', `<p>確定要刪除這篇貼文？刪除後無法復原。</p>
      <div class="quote" style="margin-top:10px">${esc((p.text || '').slice(0, 160))}${(p.text || '').length > 160 ? '…' : ''}</div>${note}`,
      async () => { await api('DELETE', `/api/posts/${id}`); toast('已刪除'); R[S.view](); });
  }
  if (act === 'edit') {
    modal(`<h2>編輯貼文</h2><div class="stack">
      <div class="field"><label>帳號</label><select class="select" id="eAcc">${accountOptions(p.account_id)}</select></div>
      <div class="field"><label>內容</label><textarea class="textarea" id="eText" rows="8">${esc(p.text)}</textarea></div>
      <div class="field"><label>社群／主題（選填）</label><input class="input" id="eTag" value="${esc(p.tag || '')}" placeholder="留空就不加"></div>
      <div class="field"><label>發文時間</label><input class="input" type="datetime-local" id="eAt" value="${p.scheduled_at.slice(0, 16).replace(' ', 'T')}"></div>
      <div class="row end"><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn accent" id="eSave">${I.check}儲存</button></div></div>`);
    $('#eSave').onclick = e => busy(e.currentTarget, async () => {
      await api('PUT', `/api/posts/${id}`, { text: $('#eText').value, scheduled_at: $('#eAt').value, account_id: +$('#eAcc').value, tag: $('#eTag').value });
      closeModal(); R[S.view]();
    });
  }
}

/* 排多天：一次排好往後幾天的貼文。內容放 S.plan，關掉視窗再開還在 */
const localDate = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const WEEK = '日一二三四五六';
const atLabel = at => { const d = new Date(at); return isNaN(d) ? '' : `${d.getMonth() + 1}/${d.getDate()}（${WEEK[d.getDay()]}）${at.slice(11, 16)}`; };

function planSlots(start, days, times) {
  const list = [...new Set(times.split(/[,，、\s]+/).filter(Boolean).map(s => {
    const m = /^(\d{1,2})[:：](\d{2})$/.exec(s);
    if (!m || +m[1] > 23 || +m[2] > 59) throw new Error(`時間「${s}」格式不對，請寫成 09:00`);
    return `${pad2(m[1])}:${m[2]}`;
  }))].sort();
  if (!list.length) throw new Error('請填每天發文時間，例如 09:00, 20:00');
  const [y, mo, d] = start.split('-').map(Number);
  if (!y) throw new Error('請選開始日期');
  const out = [];
  for (let i = 0; i < days; i++) for (const t of list) {
    const at = `${localDate(new Date(y, mo - 1, d + i))}T${t}`;
    if (new Date(at) > new Date()) out.push(at);  // 今天已經過去的時間不排
  }
  if (!out.length) throw new Error('這些時間都已經過去了，請改開始日期或時間');
  return out;
}

function planModal(acc, tags) {
  const pl = S.plan = S.plan || { acc, tags, start: localDate(new Date(Date.now() + 864e5)), days: 3, times: '09:00, 20:00', topic: '', persona: '', length: '中', rows: [] };
  const has = r => r.text.trim() || r.images.length;
  if (!pl.rows.some(has)) { pl.rows = []; pl.acc = acc; pl.tags = tags; }
  if (pl.start < localDate(new Date())) pl.start = localDate(new Date(Date.now() + 864e5));
  modal(`<h2>排多天</h2><div class="stack" id="plRoot">
    <div class="field"><label>發文帳號</label><select class="select" id="plAcc">${accountOptions(pl.acc)}</select></div>
    <div class="grid g3">
      <div class="field"><label>從哪天開始</label><input class="input" type="date" id="plStart" value="${esc(pl.start)}" min="${localDate(new Date())}"></div>
      <div class="field"><label>連續幾天</label><input class="input" type="number" min="1" max="30" id="plDays" value="${pl.days}"></div>
      <div class="field"><label>每天發文時間</label><input class="input" id="plTimes" value="${esc(pl.times)}" placeholder="09:00, 20:00"></div>
    </div>
    <div class="faint">一個時間一篇，用逗號分隔；改了日期或時間，下面的時段會跟著更新，已寫的內容會保留</div>
    <div class="field"><label>每篇內容（自己輸入，留空的時段不會發）</label><div class="list" id="plRows"></div></div>
    <div class="field"><label>發到社群／主題（選填）</label><textarea class="textarea" id="plTags" rows="2" placeholder="一行一個，每篇隨機挑一個">${esc(pl.tags)}</textarea></div>
    <div class="field"><label>不想自己寫？讓 AI 填滿空白的時段（選填）</label><input class="input" id="plTopic" value="${esc(pl.topic)}" placeholder="主題，例如：冬天洗車要注意什麼">
      ${presetChips(WRITE_PRESETS, '依主題生成')}<textarea class="textarea" id="plPersona" rows="4" placeholder="風格（選填），點上面的範本直接套用，或自己寫">${esc(pl.persona)}</textarea></div>
    <div class="row between"><div class="seg" id="plLen">${['短', '中', '長'].map(v => `<button data-v="${v}" class="${pl.length === v ? 'on' : ''}">${v}</button>`).join('')}</div><button class="btn" id="plAi">${I.wand}AI 填滿空白</button></div>
    <div class="notice soft">${I.info}<div>時間到才會發，當時電腦與本程式要開著、排程引擎要運作中。程式沒開而錯過的貼文，下次啟動時會接連補發。</div></div>
    <div class="row end"><button class="btn ghost" onclick="closeModal()">關閉（保留內容）</button><button class="btn accent" id="plAdd">${I.send}全部加入排程</button></div>
  </div>`);
  const root = $('#plRoot');
  pl.acc = +$('#plAcc').value;  // 原本的帳號可能已刪除
  const bind = (id, k, num) => $(id).addEventListener('input', e => pl[k] = num ? +e.target.value : e.target.value);
  bind('#plAcc', 'acc', true); bind('#plStart', 'start'); bind('#plDays', 'days', true); bind('#plTimes', 'times');
  bind('#plTags', 'tags'); bind('#plTopic', 'topic'); bind('#plPersona', 'persona');
  bindPresets($('#modal'), WRITE_PRESETS, $('#plPersona'), { kind: 'post', source: () => pl.topic, need: '請先填寫主題' });
  $('#plPersona').addEventListener('change', e => pl.persona = e.target.value);
  $('#plLen').querySelectorAll('button').forEach(b => b.onclick = () => { $('#plLen').querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); pl.length = b.dataset.v; });

  const draw = () => {
    if (!root.isConnected) return;
    $('#plRows').innerHTML = pl.rows.map((r, i) => `<div class="item"><div class="body stack">
      <div class="row between"><div class="row"><span class="pill info" data-lab="${i}">${esc(atLabel(r.at))}</span><input class="input" type="datetime-local" data-at="${i}" value="${esc(r.at)}" style="width:215px"></div>
        <button class="btn sm icon danger" data-rmrow="${i}" title="移除這篇">${I.x}</button></div>
      <div><textarea class="textarea" rows="4" data-text="${i}" placeholder="這個時段要發什麼？留空就不排">${esc(r.text)}</textarea><div class="counter" data-cnt="${i}"></div></div>
      <div data-pics="${i}"></div></div></div>`).join('');
    pl.rows.forEach((r, i) => {
      const q = n => $(`[data-${n}="${i}"]`, root);
      const count = () => { q('cnt').textContent = `${r.text.trim().length} / 500`; q('cnt').classList.toggle('over', r.text.trim().length > 500); };
      q('text').oninput = e => { r.text = e.target.value; count(); }; count();
      q('at').oninput = e => { r.at = e.target.value; q('lab').textContent = atLabel(r.at); };
      imagePicker(q('pics'), r.images, 10);
      q('rmrow').onclick = () => { pl.rows.splice(i, 1); draw(); };
    });
    const n = pl.rows.filter(r => r.text.trim()).length;
    $('#plAdd').disabled = !pl.rows.length;
    $('#plAi').disabled = !pl.rows.length || n === pl.rows.length;
  };
  const build = () => busy(null, async () => {
    const slots = planSlots(pl.start, Math.min(30, Math.max(1, Math.round(pl.days) || 1)), pl.times);
    // 時間沒變的留在原位；時間不在新時段裡的，依序放進空的時段；放不下的保留原本時間
    const rows = slots.map(at => pl.rows.find(r => r.at === at) || { at, text: '', images: [] });
    const keep = [];
    pl.rows.filter(r => has(r) && !rows.includes(r)).sort((a, b) => a.at < b.at ? -1 : 1).forEach(r => {
      const k = rows.findIndex(x => !has(x));
      if (k < 0) return keep.push(r);
      r.at = rows[k].at; rows[k] = r;
    });
    pl.rows = rows.concat(keep);
    draw();
    if (keep.length) toast(`時段比已寫的內容少，多的 ${keep.length} 篇保留原本時間`);
  });
  $('#plAi').onclick = e => busy(e.currentTarget, async () => {
    if (!pl.topic.trim()) throw new Error('請先填寫主題');
    const todo = pl.rows.filter(r => !r.text.trim());
    const opt = { topic: pl.topic, persona: pl.persona, length: pl.length };
    const btn = $('#plAi'), label = btn.innerHTML;
    let filled = 0;
    btn.disabled = true;
    try {
      while (todo.length) {
        btn.innerHTML = `${I.wand}已寫 ${filled} / ${filled + todo.length} 篇`;
        const avoid = pl.rows.map(r => r.text.trim()).filter(Boolean).slice(-15);
        const res = await api('POST', '/api/ai/posts', { ...opt, count: Math.min(5, todo.length), avoid });
        if (!res.items.length) throw new Error('AI 沒有產生內容，請再試一次');
        for (const text of res.items) {
          const r = todo.shift();
          if (!r) break;
          if (!r.text.trim()) { r.text = text; filled++; }  // 等待期間自己寫了就不覆蓋
        }
        draw();
      }
      toast(`AI 已寫好 ${filled} 篇，確認後再按「全部加入排程」`);
    } finally { btn.innerHTML = label; btn.disabled = false; draw(); }
  });
  $('#plAdd').onclick = e => busy(e.currentTarget, async () => {
    needUploaded();
    if (!pl.acc) throw new Error('請先新增帳號');
    const items = pl.rows.filter(r => r.text.trim());
    if (!items.length) throw new Error('還沒有任何內容');
    for (const r of items) {
      if (!r.at) throw new Error('有貼文沒有選時間');
      if (new Date(r.at) <= new Date()) throw new Error(`${atLabel(r.at)} 已經過去，請改時間`);
      if (r.text.trim().length > 500) throw new Error(`${atLabel(r.at)} 超過 500 字`);
    }
    const noText = pl.rows.find(r => !r.text.trim() && r.images.length);
    if (noText) throw new Error(`${atLabel(noText.at)} 有附件但沒有內容`);
    await api('POST', '/api/posts', { account_id: pl.acc, tags: pl.tags, items: items.map(r => ({ text: r.text.trim(), images: r.images, scheduled_at: r.at })) });
    pl.rows = [];
    localStorage.setItem('postTags', pl.tags);
    toast(`已加入 ${items.length} 篇排程`);
    closeModal(); S.postTab = 'scheduled'; refreshState(); R.posts();
  });
  ['#plStart', '#plDays', '#plTimes'].forEach(id => $(id).addEventListener('change', build));
  draw();
  if (!pl.rows.length) build();
}

function aiModal() {
  modal(`<h2>AI 幫我寫</h2><div class="stack">
    <div class="field"><label>主題</label><input class="input" id="aTopic" placeholder="例如：冬天洗車要注意什麼"></div>
    <div class="field"><label>風格（選填）</label>${presetChips(WRITE_PRESETS, '依主題生成')}
      <textarea class="textarea" id="aPersona" rows="6" placeholder="點上面的範本直接套用，或自己寫，例如：幽默、像朋友聊天"></textarea></div>
    <div class="row"><div class="field"><label>篇數</label><select class="select" id="aCount" style="width:100px">${[1, 2, 3, 4, 5].map(n => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label>篇幅</label><div class="seg" id="aLen"><button data-v="短">短</button><button data-v="中" class="on">中</button><button data-v="長">長</button></div></div></div>
    <button class="btn accent" id="aGo">${I.wand}產生</button>
    <div id="aOut" class="stack"></div></div>`);
  bindPresets($('#modal'), WRITE_PRESETS, $('#aPersona'), { kind: 'post', source: () => $('#aTopic').value, need: '請先填寫主題' });
  $('#aLen').querySelectorAll('button').forEach(b => b.onclick = () => { $('#aLen').querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#aGo').onclick = e => busy(e.currentTarget, async () => {
    if (!$('#aTopic').value.trim()) throw new Error('請輸入主題');
    const r = await api('POST', '/api/ai/posts', { topic: $('#aTopic').value, persona: $('#aPersona').value, count: +$('#aCount').value, length: $('#aLen .on').dataset.v });
    $('#aOut').innerHTML = r.items.map((t, i) => `<div class="quote">${esc(t)}<div class="row end" style="margin-top:8px"><button class="btn sm" data-use="${i}">${I.check}用這篇</button></div></div>`).join('');
    $('#aOut').querySelectorAll('[data-use]').forEach(b => b.onclick = () => { $('#cText').value = r.items[+b.dataset.use]; $('#cText').oninput(); closeModal(); });
  });
}

/* ---- 自動海巡 ---- */
R.patrol = async () => {
  const [tasks, dash] = await Promise.all([api('GET', '/api/tasks'), loadDash()]);
  $('#topActions').innerHTML = `<button class="btn accent" id="addTask">${I.plus}新增海巡任務</button>`;
  $('#addTask').onclick = () => taskModal();
  const by = Object.fromEntries((dash.tasks || []).map(t => [t.id, t]));
  const st = S.state, rate = dash.found7 ? Math.round(dash.skipped7 / dash.found7 * 100) : null;
  $('#view').innerHTML = needAccount() + kpiRow([
    { icon: I.radar, k: '執行中任務', v: `${tasks.filter(t => t.enabled).length}<small>/${tasks.length}</small>`, tone: tasks.some(t => t.enabled) ? 'green' : '', s: '定時搜尋關鍵字找文' },
    { icon: I.chat, k: '今日留言', v: st.commented_today, tone: 'green', delta: delta(st.commented_today, (dash.yesterday || {}).comments), go: 'comments', st: 'commentTab=sent' },
    { icon: I.queue, k: '留言佇列', v: st.queued, tone: 'accent', s: `每帳號每小時最多 ${st.hourly_limit} 則`, go: 'comments', st: 'commentTab=approved' },
    { icon: I.clock, k: '待審核', v: st.pending_comments || 0, tone: st.pending_comments ? 'warn' : '', s: '「審核後才送出」的留言', go: 'comments', st: 'commentTab=pending' },
    { icon: I.x, k: '7 天略過率', v: rate === null ? '—' : rate + '%', tone: rate >= 50 ? 'warn' : '', s: `找到 ${dash.found7 || 0} 篇，略過 ${dash.skipped7 || 0} 篇`, go: 'comments', st: 'commentTab=skipped,rejected' },
  ]) + `
  <div class="notice info" style="margin:14px 0">${I.info}<div>海巡會定時搜尋關鍵字的新貼文，由 AI 判斷是否適合留言並寫好內容，排入送出佇列；佇列太多時會自動暫停海巡。</div></div>
  ${tasks.length ? `<div class="task-grid">${tasks.map(t => taskCard(t, by[t.id])).join('')}</div>` : `<div class="card">${emptyBox(I.radar, '還沒有海巡任務', '按右上角「新增海巡任務」，設定要追蹤的關鍵字')}</div>`}`;
  $('#view').querySelectorAll('[data-tact]').forEach(b => b.onclick = () => taskAction(b, b.dataset.tact, +b.dataset.id, tasks));
  bindFolds($('#view'));
  $('#view').querySelectorAll('[data-ton]').forEach(b => b.onchange = async () => { await api('PUT', `/api/tasks/${b.dataset.ton}`, { enabled: b.checked ? 1 : 0 }); R.patrol(); refreshState(); });
};

/* 長文字預設收合成幾行，超出時才出現「展開全文」 */
function bindFolds(root) {
  root.querySelectorAll('.fold').forEach(f => {
    const body = f.querySelector('.fold-body'), btn = f.querySelector('.fold-btn');
    if (body.scrollHeight <= body.clientHeight + 2) return;
    btn.hidden = false; f.classList.add('can');
    btn.onclick = () => {
      const open = f.classList.toggle('open');
      btn.querySelector('span').textContent = open ? '收合' : '展開全文';
    };
  });
}

function taskCard(t, d) {
  const kws = t.keywords.split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
  d = d || { sent7: [], found7: 0, skipped7: 0, queued: 0, pending: 0 };
  const rate = d.found7 ? Math.round(d.skipped7 / d.found7 * 100) : null;
  const meta = [`帳號 ${esc(t.account_name || '已刪除')}`, `每 ${t.interval_min} 分`, `每輪 ${t.max_per_run} 則`,
    t.recent ? '最近' : '最相關', t.min_likes ? `讚≥${t.min_likes}` : '', `篇幅 ${esc(t.length || '中')}`,
    mediaLabel(t.images) ? `附 ${mediaLabel(t.images)}` : ''].filter(Boolean).join(' · ');
  const tip = [t.persona ? '留言策略：\n' + t.persona : '', t.signature ? '固定結尾：' + t.signature : ''].filter(Boolean).join('\n\n');
  return `<div class="card task ${t.enabled ? '' : 'off'}">
    <div class="task-h">
      <h3>${I.radar}<span class="nm">${esc(t.name)}</span>${t.mode === 'review' ? '<span class="pill warn">審核後才送</span>' : '<span class="pill ok">自動送出</span>'}${t.ai_judge === 0 ? '<span class="pill plain" title="不讓 AI 判斷，每篇都留言">每篇都留</span>' : ''}${t.signature ? '<span class="pill plain" title="' + esc(t.signature) + '">固定結尾</span>' : ''}</h3>
      <label class="switch" title="啟用"><input type="checkbox" data-ton="${t.id}" ${t.enabled ? 'checked' : ''}><span></span></label>
    </div>
    <div class="task-meta" title="${esc(tip)}">${meta}</div>
    <div class="task-nums">
      <div><b class="num">${sum(d.sent7)}</b><small>7 天送出</small>${minibars(d.sent7, 'var(--c-comment)')}</div>
      <div><b class="num ${rate >= 50 ? 'warn-t' : ''}">${rate === null ? '—' : rate + '%'}</b><small>略過率</small></div>
      <div><b class="num">${d.queued}<span class="faint">/${d.pending}</span></b><small>佇列/待審</small></div>
    </div>
    <div class="kw">${kws.slice(0, 6).map(k => `<span>${esc(k)}</span>`).join('')}${kws.length > 6 ? `<span class="more" title="${esc(kws.slice(6).join('、'))}">+${kws.length - 6}</span>` : ''}</div>
    <div class="task-f">
      <span class="faint">上次 ${ago(t.last_run)}</span>
      <div class="row">
        <button class="btn sm icon ghost danger" data-tact="del" data-id="${t.id}" title="刪除">${I.trash}</button>
        <button class="btn sm icon" data-tact="edit" data-id="${t.id}" title="編輯（策略、固定結尾都在這裡）">${I.edit}</button>
        <button class="btn sm icon" data-tact="test" data-id="${t.id}" title="測試留言：照海巡的方式找文、寫留言，但不會送出">${I.wand}</button>
        <button class="btn sm primary" data-tact="run" data-id="${t.id}">${I.play}立即執行</button>
      </div>
    </div>
  </div>`;
}

function taskModal(t) {
  t = t || { account_id: S.accounts[0]?.id, name: '', keywords: '', recent: 1, persona: '', signature: '', length: '中', ai_judge: 1, mode: 'auto', interval_min: 60, max_per_run: 5, min_likes: 0, enabled: 1 };
  modal(`<h2>${t.id ? '編輯海巡任務' : '新增海巡任務'}</h2><div class="stack">
    <div class="grid g2">
      <div class="field"><label>任務名稱</label><input class="input" id="tName" value="${esc(t.name)}" placeholder="例如：洗車相關討論"></div>
      <div class="field"><label>使用帳號</label><select class="select" id="tAcc">${accountOptions(t.account_id)}</select></div>
    </div>
    <div class="field"><label>關鍵字</label><textarea class="textarea" id="tKw" rows="3" placeholder="用逗號或換行分隔，例如：洗車, 汽車美容, 鍍膜推薦">${esc(t.keywords)}</textarea></div>
    <div class="field"><label>留言策略</label>${presetChips(PATROL_PRESETS, '依關鍵字生成')}<textarea class="textarea" id="tPersona" rows="7" placeholder="例如：以洗車師傅的角度給實用建議，語氣親切，不主動推銷，不留連結">${esc(t.persona)}</textarea>
      <span class="hint">點範本直接套用，或按「依關鍵字生成」讓 AI 依關鍵字寫一份</span></div>
    <div class="field"><label>固定結尾（選填）</label><textarea class="textarea" id="tSig" rows="2" maxlength="200" placeholder="例如：想了解更多可以看我的置頂文">${esc(t.signature || '')}</textarea>
      <span class="hint">每則留言最後都會空一行再補上這段話，AI 寫的內容不會重複它。測試留言、待審核、留言紀錄都看得到加上後的樣子；改了之後，還沒送出的留言也會用新的結尾</span></div>
    <div class="field"><label>AI 判斷</label><div class="seg" id="tJudge"><button data-v="1" class="${t.ai_judge !== 0 ? 'on' : ''}">啟用</button><button data-v="0" class="${t.ai_judge === 0 ? 'on' : ''}">不啟用（每篇都留言）</button></div>
      <span class="hint">啟用：AI 先照留言策略判斷這篇適不適合留言，無關、宣傳、爭議性的貼文會略過。不啟用：搜到的貼文（扣掉讚數不足、內文太短）每篇都留言，策略裡的跳過規則不算數，只照它的語氣和寫法</span></div>
    <div class="field"><label>留言篇幅</label><div class="seg" id="tLen">${[['短', '短（20 字內）'], ['中', '中（40 字內）'], ['長', '長（60～120 字）'], ['依內容', '依貼文內容'], ['隨機', '隨機']].map(([v, l]) =>
      `<button data-v="${v}" class="${(t.length || '中') === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <span class="hint">短的像隨手回應；長的會分享經驗或看法。「依貼文內容」讓 AI 看貼文決定長短（提問、求推薦會回長一點）；「隨機」每則從短中長隨機挑</span></div>
    <div class="grid g3">
      <div class="field"><label>每幾分鐘執行</label><input class="input" type="number" min="10" id="tInt" value="${t.interval_min}"></div>
      <div class="field"><label>每輪最多留言</label><input class="input" type="number" min="1" max="30" id="tMax" value="${t.max_per_run}"></div>
      <div class="field"><label>最低讚數</label><input class="input" type="number" min="0" id="tLikes" value="${t.min_likes}"></div>
    </div>
    <div class="field"><label>留言附加圖片／影片（圖片最多 5 張、影片 1 部，每則留言都會附上）</label><div id="tImgs"></div>
      <span class="hint">同一組圖片或影片每則都附，太常出現可能被當成洗版，建議放 1～2 個就好；附影片的留言要等上傳，會比較久</span></div>
    <div class="field"><label>留言方式</label><div class="seg" id="tMode"><button data-v="auto" class="${t.mode !== 'review' ? 'on' : ''}">自動送出</button><button data-v="review" class="${t.mode === 'review' ? 'on' : ''}">審核後才送出</button></div>
      <span class="hint">選「審核後才送出」時，AI 寫好的留言會放在「留言紀錄 → 待審核」，你按核准才會送</span></div>
    <div class="field"><label>搜尋排序</label><div class="seg" id="tRecent"><button data-v="1" class="${t.recent ? 'on' : ''}">最近（新貼文）</button><button data-v="0" class="${t.recent ? '' : 'on'}">最相關（熱門）</button></div></div>
    <div class="row end"><button class="btn" id="tTest" title="用目前填的內容找文、寫留言，但不會送出" style="margin-right:auto">${I.wand}測試留言（不送出）</button><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn accent" id="tSave">${I.check}儲存</button></div>
  </div>`);
  bindPresets($('#modal'), PATROL_PRESETS, $('#tPersona'), { kind: 'comment', source: () => $('#tKw').value, need: '請先填寫關鍵字' });
  const getTaskImgs = imagePicker($('#tImgs'), parseImgs(t.images));
  ['#tRecent', '#tMode', '#tLen', '#tJudge'].forEach(sel => $(sel).querySelectorAll('button').forEach(b => b.onclick = () => { $(sel).querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); }));
  const form = () => {
    const d = {
      account_id: +$('#tAcc').value, name: $('#tName').value.trim() || '未命名任務', keywords: $('#tKw').value.trim(),
      persona: $('#tPersona').value.trim(), interval_min: Math.max(10, +$('#tInt').value || 60),
      max_per_run: Math.max(1, +$('#tMax').value || 5), min_likes: +$('#tLikes').value || 0,
      recent: +$('#tRecent .on').dataset.v, length: $('#tLen .on').dataset.v, ai_judge: +$('#tJudge .on').dataset.v, signature: $('#tSig').value.trim(), mode: $('#tMode .on').dataset.v, enabled: t.enabled ?? 1, images: getTaskImgs(),
    };
    if (!d.account_id) throw new Error('請先新增帳號');
    if (!d.keywords) throw new Error('請輸入關鍵字');
    return d;
  };
  $('#tTest').onclick = e => busy(e.currentTarget, async () => { const d = form(); patrolTestModal({ ...t, ...d, images: JSON.stringify(d.images) }); });
  $('#tSave').onclick = e => busy(e.currentTarget, async () => {
    const d = form();
    let id = t.id;
    if (id) await api('PUT', `/api/tasks/${id}`, d); else id = (await api('POST', '/api/tasks', d)).id;
    // 介面比背景程式新時（改了程式沒重開），新欄位會被舊版默默丟掉：存完核對一次
    const saved = (await api('GET', '/api/tasks')).find(x => x.id === id);
    if (saved && ((saved.signature ?? null) === null ? !!d.signature : (saved.signature || '') !== d.signature)) {
      throw new Error('固定結尾沒有存進去：背景程式還是舊版。請關掉程式重新開啟，再按一次儲存');
    }
    closeModal(); R.patrol(); refreshState();
  });
}

async function taskAction(btn, act, id, tasks) {
  const t = tasks.find(x => x.id === id);
  if (act === 'edit') return taskModal(t);
  if (act === 'test') return patrolTestModal(t);
  if (act === 'del') return confirmDelete('刪除海巡任務', `<p>確定要刪除「${esc(t.name)}」？刪除後無法復原，已產生的留言紀錄會保留。</p>`,
    async () => { await api('DELETE', `/api/tasks/${id}`); toast('已刪除'); R.patrol(); });
  if (act === 'run') return busy(btn, async () => { await api('POST', `/api/tasks/${id}/run`); toast('已排入，稍後開始執行，進度看「總覽」紀錄'); });
}

/* 固定結尾：空一行、淡色顯示，表示是程式自動加上的 */
function tailHtml(tail, draft = '') {
  tail = (tail || '').trim();
  if (!tail || (draft || '').trimEnd().endsWith(tail)) return '';
  return `<div class="tail-auto" title="任務設定的固定結尾，送出時自動加上">${esc(tail)}</div>`;
}

/* 海巡測試：找文、寫留言都跟正式海巡一樣，只看結果不送出 */
const TEST_REASON = { refuse: 'AI 重寫多次都不肯寫這篇（可能是敏感內容），正式海巡會略過', similar: '重寫多次仍和近期留言太像，正式海巡會略過', format: 'AI 沒有照格式輸出，正式海巡會略過' };
function testItem(r) {
  const why = [r.check ? 'AI 判斷：' + r.check : '', TEST_REASON[r.reason] || ''].filter(Boolean).join('　') || (r.draft ? '' : 'AI 判斷不適合留言');
  return `<div class="item"><div class="body">
    <div class="meta">${r.draft ? '<span class="pill ok">會留言</span>' : '<span class="pill warn">略過</span>'}<a class="link" href="${esc(r.url)}" target="_blank">@${esc(r.author)}</a>
      <span class="pill plain">${esc(r.keyword)}</span><span>${I.heart.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"')} ${r.likes}</span>${r.seen ? '<span class="pill plain" title="正式海巡不會再處理這篇">海巡看過</span>' : ''}</div>
    <div class="quote">${esc((r.text || '').slice(0, 260))}${(r.text || '').length > 260 ? '…' : ''}</div>
    ${r.draft ? `<div class="reply-line">${I.corner}<div class="text">${esc(r.draft)}${tailHtml(r.tail)}</div></div>` : ''}
    ${why ? `<div class="faint" style="margin-top:8px">${esc(why)}</div>` : ''}
  </div></div>`;
}

function patrolTestModal(t) {
  t = { ...t };
  modal(`<h2>測試留言：${esc(t.name)}</h2><div class="stack" id="ptRoot">
    <div class="notice info">${I.shield}<div>照這個任務的關鍵字實際去搜尋貼文、讓 AI 寫留言，<b>只顯示結果，不會送出</b>，也不會進佇列或影響正式海巡。每篇會用到一次以上的 AI 額度。${t.ai_judge === 0 ? '這個任務關閉了 AI 判斷，每篇都會寫留言。' : ''}</div></div>
    <div class="field"><label>留言策略（可以直接改了再測）</label><textarea class="textarea" id="ptPersona" rows="7">${esc(t.persona)}</textarea></div>
    <div class="field"><label>測試幾篇貼文</label><div class="seg" id="ptCount">${[3, 5, 10, 20].map(n => `<button data-v="${n}" class="${n === 5 ? 'on' : ''}">${n} 篇</button>`).join('')}</div></div>
    <div class="row end"><button class="btn ghost" onclick="closeModal()">關閉</button><button class="btn" id="ptBack">${I.edit}套用並回到編輯</button>${t.id ? `<button class="btn" id="ptSave">${I.check}儲存策略</button>` : ''}
      <button class="btn danger" id="ptStop" style="display:none">${I.x}停止</button><button class="btn accent" id="ptRun">${I.play}開始測試</button></div>
    <div class="faint" id="ptStep"></div>
    <div class="list" id="ptList"></div>
  </div>`);
  const root = $('#ptRoot'), box = $('#ptPersona');
  const alive = () => root.isConnected && $('#modalBack').classList.contains('show');
  let shownId = 0, shown = 0, timer = null;
  $('#ptCount').querySelectorAll('button').forEach(b => b.onclick = () => { $('#ptCount').querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); });

  const draw = j => {
    if (j.id !== shownId) { shownId = j.id; shown = 0; $('#ptList').innerHTML = ''; }
    j.results.slice(shown).forEach(r => $('#ptList').insertAdjacentHTML('beforeend', testItem(r)));
    shown = j.results.length;
    $('#ptRun').style.display = j.running ? 'none' : '';
    $('#ptStop').style.display = j.running ? '' : 'none';
    const st = j.stop && j.running ? '處理完手上這篇就停止' : j.step || '';
    $('#ptStep').innerHTML = `${j.running ? SPIN.replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px;margin-right:6px"') : ''}${esc(st)}${j.filtered ? `　讚數不足或內文太短未判斷 ${j.filtered} 篇` : ''}${!j.running && !j.results.length && !j.errors.length && !j.stop ? '　沒有找到可以測試的貼文' : ''}${j.errors.map(x => `<div class="err-text">${esc(x)}</div>`).join('')}`;
  };
  const poll = async () => {
    clearTimeout(timer);
    if (!alive()) return;
    let j = null;
    try { j = await api('GET', '/api/patrol/test'); } catch { }
    if (!alive()) return;
    if (j) draw(j);
    clearTimeout(timer);
    if (!j || j.running) timer = setTimeout(poll, 1500);
  };
  $('#ptRun').onclick = e => busy(e.currentTarget, async () => {
    await api('POST', '/api/patrol/test', {
      task_id: t.id || null, account_id: t.account_id, keywords: t.keywords, recent: t.recent, persona: box.value,
      length: t.length || '中', ai_judge: t.ai_judge === 0 ? 0 : 1, signature: t.signature || '', min_likes: t.min_likes, count: +$('#ptCount .on').dataset.v,
    });
    await poll();
  });
  $('#ptStop').onclick = e => busy(e.currentTarget, async () => { await api('POST', '/api/patrol/test/stop'); await poll(); });
  $('#ptBack').onclick = () => taskModal({ ...t, persona: box.value.trim() });
  if ($('#ptSave')) $('#ptSave').onclick = e => busy(e.currentTarget, async () => {
    t.persona = box.value.trim();
    await api('PUT', `/api/tasks/${t.id}`, { persona: t.persona });
    toast('已儲存留言策略，之後的海巡會照這份');
    if (S.view === 'patrol') R.patrol();
  });
  // 關掉視窗再打開，測試還在跑（或這個任務剛測完）就接著顯示
  api('GET', '/api/patrol/test').then(j => {
    if (alive() && j.id && !shownId && (j.running || (t.id && j.task_id === t.id))) { draw(j); if (j.running) poll(); }
  }).catch(() => { });
}

/* ---- 留言紀錄 ---- */
const CTABS = [['pending', '待審核'], ['approved', '待送出'], ['sent', '已送出'], ['failed', '失敗'], ['skipped,rejected', '略過／取消']];
R.comments = async () => {
  const [rows, stats] = await Promise.all([api('GET', `/api/comments?status=${S.commentTab}`), api('GET', '/api/stats?days=1').catch(() => ({}))]);
  const c = stats.comments || {}, st = S.state;
  const CT = Object.fromEntries(CTABS);
  $('#view').innerHTML = kpiRow([
    { icon: I.clock, k: '待審核', v: c.pending || 0, tone: c.pending ? 'warn' : '', s: '按核准才會送', filter: 'pending', on: S.commentTab === 'pending' },
    { icon: I.queue, k: '待送出', v: (c.approved || 0) + (c.sending || 0), tone: 'accent', s: st.next_comment ? `下一則 ${esc(st.next_comment)}` : '依每小時上限陸續送出', filter: 'approved', on: S.commentTab === 'approved' },
    { icon: I.check, k: '已送出', v: c.sent || 0, tone: 'green', s: `今天 ${st.commented_today || 0} 則`, filter: 'sent', on: S.commentTab === 'sent' },
    { icon: I.alert, k: '失敗', v: c.failed || 0, tone: c.failed ? 'err' : '', s: '可以重試或修改', filter: 'failed', on: S.commentTab === 'failed' },
    { icon: I.x, k: '略過／取消', v: (c.skipped || 0) + (c.rejected || 0), s: `AI 略過 ${c.skipped || 0}・取消 ${c.rejected || 0}`, filter: 'skipped,rejected', on: S.commentTab === 'skipped,rejected' },
  ]) + `<div class="card" style="margin-top:14px">
    <div class="card-h"><h3>${I.chat}${CT[S.commentTab] || ''}<span class="faint num">${rows.length >= 300 ? '最近 300' : rows.length} 則</span></h3><span class="faint">點上方數字切換</span></div>
    ${S.commentTab === 'pending' && rows.length ? `<div class="row between" style="margin:10px 0 4px"><span class="faint">這些留言來自「審核後才送出」的海巡任務，核准後會依每小時上限陸續送出</span><button class="btn sm accent" id="approveAll">${I.check}全部核准</button></div>` : ''}
    ${S.commentTab === 'approved' && rows.length ? `<div class="notice info" style="margin:10px 0 4px">${I.clock}<div>全自動送出，不用按任何東西。依每小時上限 ${S.state.hourly_limit} 則、每則間隔約 ${Math.round(60 / Math.max(1, S.state.hourly_limit))} 分鐘陸續送出${S.state.next_comment ? `，<b>下一則預計 ${esc(S.state.next_comment)} 送出</b>` : ''}。送出前都可以修改或取消。</div></div>` : ''}
    <div class="list">${rows.length ? rows.map(commentItem).join('') : emptyBox(I.chat, '這裡沒有留言', '')}</div></div>`;
  bindKpiFilter($('#view'), k => { S.commentTab = k; R.comments(); });
  if ($('#approveAll')) $('#approveAll').onclick = e => busy(e.currentTarget, async () => { await api('POST', '/api/comments/approve_all'); toast('已全部核准'); await refreshState(); R.comments(); });
  $('#view').querySelectorAll('[data-cact]').forEach(b => b.onclick = () => commentAction(b, b.dataset.cact, +b.dataset.id, rows));
};

function commentItem(c) {
  const canEdit = ['pending', 'approved', 'failed', 'skipped', 'rejected'].includes(c.status);
  const acts = {
    pending: `<button class="btn sm icon" data-cact="edit" data-id="${c.id}" title="修改">${I.edit}</button><button class="btn sm icon" data-cact="redraft" data-id="${c.id}" title="AI 重寫">${I.refresh}</button><button class="btn sm danger" data-cact="cancel" data-id="${c.id}">${I.x}拒絕</button><button class="btn sm accent" data-cact="retry" data-id="${c.id}">${I.check}核准</button>`,
    approved: `<button class="btn sm icon" data-cact="edit" data-id="${c.id}" title="修改">${I.edit}</button><button class="btn sm icon" data-cact="redraft" data-id="${c.id}" title="AI 重寫">${I.refresh}</button><button class="btn sm danger" data-cact="cancel" data-id="${c.id}">${I.x}取消</button>`,
    failed: `<button class="btn sm icon" data-cact="edit" data-id="${c.id}" title="修改">${I.edit}</button><button class="btn sm" data-cact="retry" data-id="${c.id}">${I.refresh}重試</button>`,
    skipped: `${!c.draft && !c.skip_reason ? `<button class="btn sm" data-cact="why" data-id="${c.id}" title="請 AI 重新判斷一次並記下原因，不會送出（會用到 AI 額度）">${I.wand}查看原因</button>` : ''}<button class="btn sm" data-cact="${c.draft ? 'retry' : 'redraft-send'}" data-id="${c.id}">${I.send}還是要留言</button>`,
    rejected: `<button class="btn sm" data-cact="retry" data-id="${c.id}">${I.send}恢復送出</button>`,
  }[c.status] || '';
  return `<div class="item"><div class="body">
    <div class="meta"><span>${esc(c.account_name || '')}</span><a class="link" href="${esc(c.post_url)}" target="_blank">@${esc(c.author)}</a>
      <span class="pill plain">${esc(c.keyword)}</span><span>${I.heart.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"')} ${c.likes}</span>
      <span>${c.status === 'sent' ? '送出於 ' + short(c.sent_at) : '找到於 ' + short(c.created_at)}</span>${parseImgs(c.images).length ? `<span class="pill plain">${I.image.replace('<svg', '<svg style="width:12px;height:12px"')} ${mediaLabel(c.images)}</span>` : ''}</div>
    <div class="quote">${esc((c.post_text || '').slice(0, 260))}${(c.post_text || '').length > 260 ? '…' : ''}</div>
    ${c.draft ? `<div class="reply-line">${I.corner}<div class="text"><span id="draft-${c.id}">${esc(c.draft)}</span>${tailHtml(c.status === 'sent' ? c.tail : c.task_tail, c.draft)}</div></div>` : (c.status === 'skipped' ? `<div class="faint" style="margin-top:8px">${c.skip_reason ? '略過原因：' + esc(c.skip_reason) : 'AI 判斷不適合留言（這筆是舊紀錄，當時沒有記下原因，可按「查看原因」重新判斷）'}</div>` : '')}
    ${c.status === 'rejected' ? '<div class="faint" style="margin-top:8px">你取消了這則留言</div>' : ''}
    ${c.error ? `<div class="err-text">${esc(c.error)}</div>` : ''}
  </div><div class="acts">${canEdit ? acts : ''}</div></div>`;
}

async function commentAction(btn, act, id, rows) {
  const c = rows.find(x => x.id === id);
  if (act === 'edit') {
    modal(`<h2>修改留言</h2><div class="quote" style="margin-bottom:14px">${esc((c.post_text || '').slice(0, 300))}</div>
      <div class="field"><label>留言內容</label><textarea class="textarea" id="dText" rows="4">${esc(c.draft)}</textarea></div>
      <div class="row end" style="margin-top:16px"><button class="btn ghost" onclick="closeModal()">取消</button><button class="btn accent" id="dSave">${I.check}儲存</button></div>`);
    $('#dSave').onclick = e => busy(e.currentTarget, async () => { await api('PUT', `/api/comments/${id}`, { draft: $('#dText').value }); closeModal(); R.comments(); });
    return;
  }
  await busy(btn, async () => {
    if (act === 'cancel') await api('POST', `/api/comments/${id}/cancel`);
    if (act === 'retry') await api('POST', `/api/comments/${id}/retry`, {});
    if (act === 'redraft') { const r = await api('POST', `/api/comments/${id}/redraft`); if (!r.draft) toast('AI 仍判斷不適合留言：' + r.reason, true); }
    if (act === 'why') { const r = await api('POST', `/api/comments/${id}/redraft`); toast(r.draft ? 'AI 這次判斷可以留言，已寫好草稿，按「還是要留言」就會送出' : '略過原因：' + r.reason); }
    if (act === 'redraft-send') {
      const r = await api('POST', `/api/comments/${id}/redraft`);
      if (!r.draft) throw new Error(`AI 仍判斷不適合留言（${r.reason}），可以改用「修改」自己寫`);
      await api('POST', `/api/comments/${id}/retry`, {});
    }
    await refreshState(); R.comments();
  });
}

/* ---- 設定 ---- */
const PROV = {
  claude_cli: { desc: '用你的 Claude Pro／Max 訂閱（透過本機 Claude Code），不另外計費', login: '登入 Claude', loginHint: '會開一個視窗並開啟官方登入網頁，用 Google 或 Email 登入你的 Claude 帳號', key: 'cli_model' },
  codex_cli: { desc: '用你的 ChatGPT Plus／Pro 訂閱（透過本機 Codex CLI），不另外計費', login: '登入 ChatGPT', loginHint: '會開一個視窗，選「Sign in with ChatGPT」登入', key: 'codex_model' },
  claude_api: { desc: '使用 Anthropic API Key，依用量計費', key: 'model' },
  openai_api: { desc: '使用 OpenAI API Key，依用量計費', key: 'openai_model' },
};
S.autoDetected = {};

async function detectModels(p, btn) {
  const out = $('#modelHint');
  if (out) out.textContent = p === 'claude_cli' ? '偵測中，會逐一試用各模型，約 20～60 秒…' : '偵測中…';
  await busy(btn, async () => {
    const r = await api('POST', '/api/ai/models', { provider: p });
    toast(`偵測到 ${r.models.length} 個可用模型`);
  });
  if (S.view === 'settings') R.settings();
}

// 設定分類：[代號, 名稱, 圖示, 說明]
const SET_SECS = [
  ['ai', 'AI 寫手', 'cpu', '選擇 AI 來源、登入、模型與測試'],
  ['usage', 'AI 用量', 'gauge', '額度使用率與每日用量'],
  ['brand', '帳號定位', 'user', '所有發文、留言共用的背景設定'],
  ['run', '執行與頻率', 'shield', '執行模式、同時帳號數、每小時留言上限、模擬人打字'],
  ['skip', '海巡跳過條件', 'radar', 'AI 判斷時預設不留言的貼文類型'],
];

R.settings = async () => {
  const s = await api('GET', '/api/settings');
  S.provider = S.provider || s.ai_provider;
  const p = S.provider, meta = PROV[p];
  const list = s.models[p] || [];
  const cur = s[meta.key] || '';
  const isCli = p.endsWith('_cli');
  // 模型清單（可點選，旁邊顯示 推薦／最強／最省 等標籤）
  let mlist = list.slice();
  if (isCli && !mlist.some(m => m.id === '')) mlist.unshift({ id: '', name: '預設模型', version: '', tags: [['預設', 'def']], desc: '按「偵測可用模型」可看到實際版本' });
  if (!isCli && cur && !mlist.some(m => m.id === cur)) mlist.unshift({ id: cur, name: cur, version: cur, tags: [], desc: '' });
  const modelRows = mlist.length ? mlist.map(m => {
    const v = m.version && !m.name.includes(m.version) ? m.version : '';
    return `<button type="button" class="model ${m.id === cur ? 'on' : ''}" data-model="${esc(m.id)}">
      <span class="radio"></span>
      <span class="model-main"><span class="model-name">${esc(m.name)}${v ? `<code>${esc(v)}</code>` : ''}</span>
        ${m.desc ? `<span class="model-desc">${esc(m.desc)}</span>` : ''}</span>
      <span class="model-tags">${(m.tags || []).map(([t, k]) => `<span class="tag ${k}">${esc(t)}</span>`).join('')}</span>
    </button>`;
  }).join('') : `<div class="faint" style="padding:14px">尚未偵測，請按「偵測可用模型」</div>`;
  const keyField = {
    claude_api: `<div class="field"><label>Claude API Key</label><input class="input" type="password" id="sKey" placeholder="${s.api_key_masked ? '已設定：' + esc(s.api_key_masked) + '（要更換才填）' : 'sk-ant-…'}"><span class="hint">到 console.anthropic.com 建立，只存在這台電腦</span></div>`,
    openai_api: `<div class="field"><label>OpenAI API Key</label><input class="input" type="password" id="sOKey" placeholder="${s.openai_key_masked ? '已設定：' + esc(s.openai_key_masked) + '（要更換才填）' : 'sk-…'}"><span class="hint">到 platform.openai.com 建立，只存在這台電腦</span></div>`,
  }[p] || '';
  const loginRow = meta.login ? `<div class="row"><button class="btn" data-login="${p}">${I.globe}${meta.login}</button><span class="faint">${meta.loginHint}</span></div>` : '';
  const sec = S.setSec || '';
  const live = p === s.ai_provider;
  const skipN = (s.comment_skip_rules || '').split('\n').filter(x => x.trim()).length;
  const sum = {
    ai: `${esc(s.providers[s.ai_provider] || '')} · ${s.ai_tested === '1' ? '已測試可用' : '尚未測試'}`,
    usage: '5 小時、每週額度與用量統計',
    brand: s.brand_persona ? esc(s.brand_persona.slice(0, 28)) + (s.brand_persona.length > 28 ? '…' : '') : '尚未設定',
    run: `${(s.run_mode || 'single') === 'parallel' ? `多帳號同時（最多 ${esc(s.max_parallel || '2')} 個）` : '依序執行'} · 每小時最多 ${esc(s.hourly_comment_limit)} 則留言`,
    skip: skipN ? `${skipN} 條條件` : '沒有預設條件',
  };
  if (!sec) {
    $('#crumbCur').textContent = '系統 / 設定';
    $('#view').innerHTML = `<div class="set-hub">${SET_SECS.map(([k, t, ic, d]) => `
      <button class="set-tile" data-go="settings/${k}">
        <span class="set-ic">${I[ic]}</span>
        <span class="set-txt"><b>${t}</b><span class="set-desc">${d}</span><span class="set-sum">${sum[k]}</span></span>
        <span class="set-go">${I.chev}</span>
      </button>`).join('')}</div>`;
    return;
  }
  const secT = SET_SECS.find(x => x[0] === sec);
  $('#crumbCur').textContent = `系統 / 設定 / ${secT[1]}`;
  const saveRow = ['ai', 'brand', 'run', 'skip'].includes(sec) ? `<div class="row end"><button class="btn accent" id="sSave">${I.check}儲存設定</button></div>` : '';
  $('#view').innerHTML = `<div class="set-bar"><button class="btn sm ghost" data-go="settings">${I.chev.replace('<svg', '<svg style="transform:rotate(180deg)"')}所有設定</button>
    <div class="set-tabs">${SET_SECS.map(([k, t, ic]) => `<button class="${k === sec ? 'on' : ''}" data-go="settings/${k}">${I[ic]}<span>${t}</span></button>`).join('')}</div></div>
  <div class="stack set-body" data-sec="${sec}">
    <div class="card" data-s="ai"><div class="card-h"><h3>${I.cpu}AI 寫手</h3>${s.ai_tested === '1' && p === s.ai_provider ? '<span class="pill ok">已測試可用</span>' : '<span class="pill warn">尚未測試</span>'}</div>
      <div class="prov">${Object.entries(s.providers).map(([k, name]) => `
        <button class="prov-item ${p === k ? 'on' : ''}" data-prov="${k}">
          <div class="prov-top"><span class="radio"></span><b>${name}</b><span class="prov-st" id="st-${k}"></span></div>
          <span class="prov-desc">${PROV[k].desc}</span>
        </button>`).join('')}</div>
      <div class="stack" style="margin-top:18px">
        ${loginRow}${keyField}
        <div class="field"><label>模型</label>
          <input type="hidden" id="sModelSel" value="${esc(cur)}">
          <div class="models">${modelRows}</div>
          <div class="row" style="margin-top:4px"><button class="btn sm" id="sDetect">${I.refresh}偵測可用模型</button>
          <span class="hint" id="modelHint">${list.length ? `已偵測到 ${list.length} 個可用模型` : (isCli ? '登入後會自動偵測，也可以手動按「偵測可用模型」' : '填好金鑰並儲存後，按「偵測可用模型」')}</span></div></div>
        <div class="row"><button class="btn primary" id="sTest">${I.play}測試 AI</button><span class="faint" id="testOut"></span></div>
        ${isCli ? `<div class="row"><label class="switch"><input type="checkbox" id="sFallback" ${s.ai_fallback !== '0' ? 'checked' : ''}><span></span></label>
          <div><b>額度用完自動改用${p === 'claude_cli' ? ' ChatGPT' : ' Claude'}</b><div class="hint">兩個訂閱都登入時，${p === 'claude_cli' ? 'Claude' : 'ChatGPT'} 的 5 小時或每週額度用完就先用另一個接手，重置後自動換回。另一個沒登入或也用完，就暫停 AI 寫文與海巡到重置時間</div></div></div>` : ''}
      </div>
    </div>
    <div data-s="usage">${live ? '<div class="card" id="usageCard"><div class="faint">讀取中…</div></div>' : `<div class="card"><div class="faint">目前選的 AI 來源是「${esc(s.providers[p] || '')}」，但正在使用的是「${esc(s.providers[s.ai_provider] || '')}」</div></div>`}</div>
      <div class="card" data-s="brand"><div class="card-h"><h3>${I.user}帳號定位</h3></div>
        <div class="field"><label>所有發文、留言共用的背景設定</label><textarea class="textarea" id="sBrand" rows="8" placeholder="例如：台中專業汽車美容店，主打鍍膜與內裝清潔，老闆親自經營">${esc(s.brand_persona)}</textarea>
        <span class="hint">帳號的定位、語氣與禁忌。AI 自動發文、幫我寫、海巡留言都會參考這份</span></div></div>
      <div class="card" data-s="run"><div class="card-h"><h3>${I.shield}執行與頻率</h3></div><div class="stack">
        <div class="field"><label>執行模式</label>
          <div class="seg" id="sMode">${[['single', '依序（一次一個帳號）'], ['parallel', '多帳號同時']].map(([k, l]) =>
            `<button data-v="${k}" class="${(s.run_mode || 'single') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="hint" id="sModeHint"></span></div>
        <div class="field" id="sParWrap"><label>最多同時操作幾個帳號</label><input class="input" type="number" min="1" id="sPar" value="${esc(s.max_parallel || '2')}" style="width:140px">
          <span class="hint">每個帳號一個 Chrome，同時越多越吃電腦資源，AI 呼叫也越集中。建議 2～3 個</span></div>
        <div class="field"><label>每個帳號每小時最多留言</label><input class="input" type="number" min="1" id="sHour" value="${esc(s.hourly_comment_limit)}" style="width:140px">
          <span class="hint">留言會平均分散在一小時內並加上隨機誤差。數量由你決定，新帳號建議 3～6 則</span></div>
        <div id="hourWarn"></div>
        <div class="row"><label class="switch"><input type="checkbox" id="sHuman" ${s.human_typing !== '0' ? 'checked' : ''}><span></span></label>
          <div><b>模擬人打字</b><div class="hint">開著時發文、留言會幾個字幾個字輸入，中間隨機停頓，比較像真人；關掉就整段直接貼上，速度快很多。改了馬上生效</div></div></div>
        <div class="faint">自動留言、自動發文有違反 Threads 使用條款的風險，由使用者自行承擔。</div>
      </div></div>
    <div class="card" data-s="skip"><div class="card-h"><h3>${I.radar}海巡 AI 預設跳過條件</h3><button class="btn sm ghost" id="sSkipReset">${I.refresh}還原預設</button></div>
      <div class="field"><label>AI 判斷時，貼文符合下面任何一條就不留言（一行一條）</label>
        <textarea class="textarea" id="sSkip" rows="6" placeholder="清空就沒有預設跳過條件，只照各任務的留言策略判斷">${esc(s.comment_skip_rules)}</textarea>
        <span class="hint">所有海巡任務共用。任務的留言策略有寫到的以策略為準，沒寫到的才套用這裡；任務的「AI 判斷」設成不啟用時，這些條件不會套用</span></div></div>
    ${saveRow}
  </div>`;
  // 每個分類只顯示自己的區塊；其他欄位仍留在頁面上，儲存時沿用原本的值
  $('#view').querySelectorAll('[data-s]').forEach(el => { el.hidden = el.dataset.s !== sec; });
  const collect = () => {
    const d = { ai_provider: p, brand_persona: $('#sBrand').value, hourly_comment_limit: Math.max(1, Math.round(+$('#sHour').value) || 6),
      run_mode: $('#sMode .on').dataset.v, max_parallel: Math.max(1, Math.round(+$('#sPar').value) || 2), comment_skip_rules: $('#sSkip').value.trim() };
    d[meta.key] = $('#sModelSel').value;
    if ($('#sKey')) d.api_key = $('#sKey').value;
    if ($('#sOKey')) d.openai_key = $('#sOKey').value;
    return d;
  };
  const modeUi = () => {
    const par = $('#sMode .on').dataset.v === 'parallel';
    $('#sParWrap').style.display = par ? '' : 'none';
    $('#sModeHint').textContent = par
      ? '每個帳號各自執行發文、留言、海巡，速度快；但同一台電腦、同一個網路同時操作多個帳號，較容易被 Threads 判定為同一人'
      : '所有帳號排隊輪流做，同一時間只操作一個瀏覽器，最穩定也最不容易被偵測。帳號多時動作可能比預定時間晚幾分鐘';
  };
  $('#sSkipReset').onclick = () => { $('#sSkip').value = s.comment_skip_rules_default; toast('已填回預設條件，按「儲存設定」才會生效'); };
  $('#sMode').querySelectorAll('button').forEach(b => b.onclick = () => {
    $('#sMode').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    modeUi();
  });
  modeUi();
  bindLimitWarn($('#sHour'), $('#hourWarn'), 'comment');
  $('#sHuman').onchange = async e => {
    await api('PUT', '/api/settings', { human_typing: e.target.checked ? '1' : '0' });
    s.human_typing = e.target.checked ? '1' : '0';
    toast(e.target.checked ? '已開啟模擬人打字' : '已關閉模擬人打字：之後整段直接貼上');
  };
  if ($('#sFallback')) $('#sFallback').onchange = async e => {
    await api('PUT', '/api/settings', { ai_fallback: e.target.checked ? '1' : '0' });
    s.ai_fallback = e.target.checked ? '1' : '0';
    toast(e.target.checked ? '已開啟：額度用完自動改用另一個訂閱' : '已關閉自動改用另一個訂閱');
  };
  if (live && sec === 'usage') api('GET', '/api/ai/usage').then(u => { if ($('#usageCard')) drawUsage($('#usageCard'), u); }).catch(() => { });
  $('#view').querySelectorAll('[data-model]').forEach(b => b.onclick = () => {
    $('#view').querySelectorAll('[data-model]').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); $('#sModelSel').value = b.dataset.model;
  });
  // 點選 AI 來源就立刻存，不用再按「儲存設定」
  $('#view').querySelectorAll('[data-prov]').forEach(b => b.onclick = async () => {
    S.provider = b.dataset.prov;
    if (S.provider !== s.ai_provider) {
      await api('PUT', '/api/settings', { ai_provider: S.provider });
      toast(`已改用 ${s.providers[S.provider]}`); refreshState();
    }
    R.settings();
  });
  $('#view').querySelectorAll('[data-login]').forEach(b => b.onclick = () => busy(b, async () => {
    const r = await api('POST', '/api/ai/login', { provider: b.dataset.login });
    S.autoDetected[b.dataset.login] = false;
    toast(r.mode === 'install'
      ? '已開啟安裝視窗，裝好會自動接著登入（用 Google 或 Email 都可以），完成後這頁會自動偵測可用模型'
      : '已開啟登入視窗，登入完成後這頁會自動偵測可用模型');
    pollLogin(b.dataset.login);
  }));
  $('#sDetect').onclick = async e => { if (!isCli) await api('PUT', '/api/settings', collect()); detectModels(p, e.currentTarget); };
  if ($('#sSave')) $('#sSave').onclick = e => busy(e.currentTarget, async () => { await api('PUT', '/api/settings', collect()); toast('已儲存'); refreshState(); R.settings(); });
  $('#sTest').onclick = e => busy(e.currentTarget, async () => {
    await api('PUT', '/api/settings', collect());
    $('#testOut').textContent = isCli ? '測試中，訂閱登入模式約需 10～30 秒…' : '測試中…';
    try { const r = await api('POST', '/api/ai/test'); toast('AI 回覆：' + r.reply); }
    finally { $('#testOut').textContent = ''; }
    R.settings();
  });
  api('GET', '/api/ai/status').then(st => {
    for (const [k, v] of Object.entries(st)) {
      const el = $('#st-' + k); if (!el) continue;
      el.innerHTML = !v.installed ? '<span class="pill err">未安裝</span>' : v.logged_in ? '<span class="pill ok">已登入</span>' : '<span class="pill warn">未登入</span>';
    }
    // 還沒安裝 → 登入按鈕改成「安裝並登入」，按下去會自動安裝再接著登入
    const lb = $('#view [data-login]');
    if (lb && st[p] && !st[p].installed) {
      lb.innerHTML = `${I.globe}安裝並登入 ${p === 'claude_cli' ? 'Claude' : 'ChatGPT'}`;
      lb.nextElementSibling.textContent = p === 'claude_cli'
        ? '會用官方安裝程式自動裝好 Claude Code（約 1～2 分鐘，不需要 Node.js），接著開網頁用 Google 或 Email 登入'
        : '會自動安裝 Codex CLI（沒有 Node.js 會一併裝好，約 2～5 分鐘），接著選「Sign in with ChatGPT」登入';
    }
    // 已登入但還沒偵測過模型 → 自動偵測一次
    const cur = st[p];
    if (cur && cur.logged_in && !list.length && !S.autoDetected[p] && S.view === 'settings') {
      S.autoDetected[p] = true;
      detectModels(p, $('#sDetect'));
    }
  }).catch(() => { });
};

let loginTimer = null;
function pollLogin(p) {
  clearInterval(loginTimer);
  let n = 0;
  loginTimer = setInterval(async () => {
    if (++n > 180) return clearInterval(loginTimer);  // 最多等 15 分鐘（含安裝時間）
    try {
      const st = await api('GET', '/api/ai/status');
      if (st[p] && st[p].logged_in) {
        clearInterval(loginTimer);
        toast('登入成功，開始偵測可用模型');
        S.provider = p;
        if (S.view === 'settings') { await R.settings(); }
        else detectModels(p);
      }
    } catch { }
  }, 5000);
}

/* ---------------- 輪詢 ---------------- */
async function refreshState() {
  try { S.state = await api('GET', '/api/state'); renderNav(); drawNow(); drawKpis(); } catch { }
}
async function refreshLogs() {
  try {
    const rows = await api('GET', `/api/logs${S.lastLog ? '?after=' + S.lastLog : ''}`);
    if (rows.length) {
      S.logs = S.logs.concat(rows).slice(-300);
      S.lastLog = rows[rows.length - 1].id;
      drawLogs();
      if (rows.some(r => r.level === 'ok' || r.level === 'error')) softRefresh();
    }
  } catch { }
}
function softRefresh() {
  // 使用者正在輸入或開著視窗時不重畫，避免打斷
  const a = document.activeElement;
  if (S.editing || (a && ['INPUT', 'TEXTAREA', 'SELECT'].includes(a.tagName))) return;
  if (['comments', 'posts', 'history', 'accounts'].includes(S.view)) R[S.view]();
}

(async () => {
  await refreshState();
  await refreshLogs();
  await go(location.hash.slice(1) || 'home');
  setInterval(refreshState, 3000);
  setInterval(refreshLogs, 3000);
  setInterval(refreshHome, 30000);
})();
