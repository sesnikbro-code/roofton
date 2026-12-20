// מערכת הצעות המחיר. כל הנתונים (מחירון, הצעות, הגדרות) נשמרים רק בטלפון הזה, ב־localStorage. אין מחירים בקוד.
{
const KEY = 'roofton-office', CAT = 'roofton-office-cat', $ = i => document.getElementById(i), m = $('m');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = v => { const n = +String(v ?? '').replace(/[,\s₪]/g, ''); return n > 0 && isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const fmt = n => '₪' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), nis = n => `<bdi dir="ltr">${n < 0 ? '-' : ''}${fmt(Math.abs(n))}</bdi>`;
const today = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}`; };
const ST = { new: 'בקשה חדשה', sent: 'נשלחה', ok: 'אושרה', no: 'לא אושרה' }, EX = { feet: 'רגליות', drain: 'ניקוז', xdrain: 'ניקוז נוסף', beam: 'קושרת' }, EXT = { feet: '4 ס״מ', drain: 'מיקום לתיאום', xdrain: 'מיקום לתיאום', beam: 'חיזוק פנימי' };
const COL = [['צבע בסיס', '#c7bfb5'], ['גרפיט', '#44484d'], ['טורקיז', '#4f8797'], ['כתום', '#c4601c'], ['טרקוטה', '#b8694a'], ['סגול אפור', '#857a80']];
let D = null, I = {}, SH = {}, go = () => {};
try { D = JSON.parse(localStorage.getItem(KEY)); } catch {}
const fresh = () => ({ v: 1, set: { name: 'רופטון אדניות בע״מ', id: '517356655', phone: '052-6440846', valid: '21 ימי עסקים', terms: 'תנאי תשלום: 50% מקדמה ו־50% ביום האספקה.\nבהזמנה של 2,000 ש״ח ומטה, התשלום ביום האספקה.', vat: 18, next: 1001 }, L: [{ n: 'מחירון 1', p: {} }, { n: 'מחירון 2', p: {} }], q: [], bk: 0 });
// שני מחירונים מהירים. להצעה יש מחירון רק אחרי שלחצו על אחד הכפתורים
const P = q => D.L[q.l]?.p || {}, cnt = L => Object.keys(L.p).length;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { alert('הטלפון לא שמר את הנתונים. בדקו שיש מקום פנוי.'); } };

// ---------- הדגמים והתמונות נקראים ישר מהקטלוג, כך שאין רשימה כפולה לתחזק
async function catalog() {
  try {
    const t = await (await fetch('../index.html')).text(), doc = new DOMParser().parseFromString(t, 'text/html'), grab = n => JSON.parse(t.slice(t.indexOf(`const ${n}={"`) + `const ${n}=`.length).match(/^\{[\s\S]*?\}(?=;\s*\n)/)[0]), DEF = grab('DEF'), sh = {};
    I = Object.fromEntries(Object.entries(grab('I')).map(([k, v]) => [k, v.t]));
    doc.querySelectorAll('.g').forEach(g => { const s = g.querySelector('.shot'), c = g.querySelector('.c'); if (!s || !c) return; const b = [...c.children], fr = (c.getAttribute('style') || '').match(/[\d.]+fr/g)?.map(parseFloat) || [], f = fr.length === b.length ? fr : b.map(() => 1), sum = f.reduce((a, x) => a + x, 0); let at = 0; b.forEach((e, i) => { const w = f[i] / sum; sh[e.dataset.k] = { s: '../' + s.getAttribute('src'), x: 1 - at - w, w, bg: s.dataset.g ? DEF[s.dataset.g] : null }; at += w; }); });
    SH = sh; localStorage.setItem(CAT, JSON.stringify({ I, SH }));
  } catch (e) { try { ({ I, SH } = JSON.parse(localStorage.getItem(CAT))); } catch { throw e; } }
}
const custom = k => { const r = /^x-(\d{2,3})-(\d{2,3})-(\d{2,3})$/.exec(k); return r && r.slice(1).every(n => +n >= 10 && +n <= 300) ? `אדנית, אורך ${r[1]}, רוחב ${r[2]}, גובה ${r[3]}` : null; };
const title = k => I[k] || custom(k) || k, dims = k => { const g = w => +(title(k).match(new RegExp(w + ' (\\d+)')) || [])[1] || 0; return [g('אורך'), g('רוחב'), g('גובה')]; };
// מידה שקיימת בקטלוג מקבלת את הדגם שלה, אחרת מידה מיוחדת
const keyOf = (l, w, h) => Object.keys(I).find(k => !/stone|long7/.test(k) && dims(k).join() === [l, w, h].join()) || `x-${l}-${w}-${h}`;
const colorOf = t => { t = String(t || '').trim(); if (!t) return null; const r = /\b(\d{4})\b/.exec(t), f = r && RAL.find(x => x[0] === r[1]); if (f) return { n: `RAL ${f[0]} ${f[1]}`, h: f[3] }; const c = COL.find(x => x[0].replace('־', ' ') === t.replace('־', ' ')); return { n: t.slice(0, 60), h: c ? c[1] : '#c7bfb5' }; };
const cache = {}, img = u => cache[u] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[u]; ok(null); }; i.src = u; });
// ציור הפריט: חיתוך מתמונת הקטלוג בצבע שנבחר, או שרטוט למידה מיוחדת
async function pic(g, it, bx, by, bw, bh) {
  g.fillStyle = '#e4e3e0'; g.fillRect(bx, by, bw, bh); const s = SH[it.k], im = s && await img(s.s);
  if (im) { const sw = s.w * im.width, sh = Math.min(im.height, sw * 1.5), sc = Math.min(bw / sw, bh / sh), w = sw * sc, h = sh * sc, x = bx + (bw - w) / 2, y = by + (bh - h) / 2; if (s.bg) { g.fillStyle = it.c?.h || '#c7bfb5'; g.fillRect(x + 1, y + 1, w - 2, h - 2); } g.drawImage(im, s.x * im.width, im.height - sh, sw, sh, x, y, w, h); return; }
  const [l, w, hh] = dims(it.k); if (!l || !w) return; const k = Math.min(bw * .86 / (l + w * .5), bh * .86 / (hh + w * .32)), L = l * k, X0 = w * k * .5, E = w * k * .32, HH = hh * k, X = bx + (bw - L - X0) / 2, Y = by + (bh + HH + E) / 2, face = (p, a) => { g.beginPath(); p.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.fillStyle = it.c?.h || '#c7bfb5'; g.fill(); g.fillStyle = `rgba(0,0,0,${a})`; g.fill(); g.strokeStyle = '#2f373b99'; g.lineWidth = Math.max(1, bw / 130); g.lineJoin = 'round'; g.stroke(); };
  g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.ellipse(X + (L + X0) / 2 + k * 6, Y - E * .25, (L + X0) * .55, E * .75 + k * 4, 0, 0, 7); g.fill();
  face([[X, Y], [X + L, Y], [X + L, Y - HH], [X, Y - HH]], .03); face([[X + L, Y], [X + L + X0, Y - E], [X + L + X0, Y - E - HH], [X + L, Y - HH]], .22); const top = [[X, Y - HH], [X + L, Y - HH], [X + L + X0, Y - HH - E], [X + X0, Y - HH - E]], cx = X + (L + X0) / 2, cy = Y - HH - E / 2, fx = 1 - 7 / l, fy = 1 - 7 / w;
  g.beginPath(); top.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.fillStyle = it.c?.h || '#c7bfb5'; g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); g.stroke();
  g.beginPath(); top.forEach(([u, v], i) => { const a = cy + (v - cy) * fy, sk = (u - cx - (v < cy ? 1 : -1) * X0 / 2) * fx + (v < cy ? 1 : -1) * X0 / 2 * fy, b = cx + sk; i ? g.lineTo(b, a) : g.moveTo(b, a); }); g.closePath(); g.fillStyle = '#4a3a2c'; g.fill();
}

// ---------- קליטת בקשה מהקישור שבוואטסאפ
const SIDE = { '': 'קדמי', S: 'ימני', B: 'אחורי', W: 'שמאלי' }, POS = { R: 'ימין', M: 'אמצע', L: 'שמאל' }, PT = /^[SBW]?[RLM]$/, sd = d => d.slice(0, -1);
const shape = k => { const t = title(k); if (/קוטר/.test(t)) return 'cyl'; const [l, w] = dims(k); return l && l !== w ? 'rect' : 'sq'; };
const spot = (k, p, many) => { const s = shape(k); if (s === 'cyl') return 'צד ' + SIDE[sd(p)]; if (!many && s === 'rect' && 'S'.includes(sd(p))) return (sd(p) ? 'פאה קטנה, ' : 'פאה גדולה, ') + POS[p.slice(-1)]; if (!many && s === 'sq' && !sd(p)) return POS[p.slice(-1)]; return `צד ${SIDE[sd(p)]}, ${POS[p.slice(-1)]}`; };
const unpack = t => { const s = atob(t.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); };
const blank = o => ({ n: D.set.next++, d: today(), c: '', a: '', s: 'new', note: '', items: [], ship: '', inst: '', disc: '', val: D.set.valid, txt: D.set.terms, vat: D.set.vat, cp: CP, ...o });
const priced = (i, pl) => { if (i.p === undefined && pl[i.k] !== undefined) i.p = pl[i.k]; i.xp ||= {}; for (const e in i.x) if (i.xp[e] === undefined && pl[e] !== undefined) i.xp[e] = pl[e]; return i; };
function fromHash(h) {
  const r = /#b=([\w-]+)/.exec(h); if (!r) return null; const old = D.q.find(q => q.src === r[1]); if (old) return { q: old };
  const o = unpack(r[1]); if (!Array.isArray(o.i)) throw 0;
  const items = o.i.slice(0, 80).filter(x => Array.isArray(x) && (I[x[0]] || custom(String(x[0])))).map(([k, n, c, f, d, nc, ex]) => {
    const x = {}, pts = [...new Set([d, ...(Array.isArray(ex) ? ex : [])].filter(p => typeof p === 'string' && PT.test(p)))].slice(0, 12), many = pts.length > 1, bw = nc === 'b' ? ', שחור' : ', לבן';
    if (f === 1) x.feet = [1, EXT.feet]; if (pts.length) x.drain = [1, spot(k, pts[0], many) + bw]; if (many) x.xdrain = [pts.length - 1, pts.slice(1).map(p => spot(k, p, true)).join('; ')];
    return ({ k, q: Math.max(1, Math.min(9999, Math.round(+n) || 1)), c: !c ? null : Array.isArray(c) ? { n: String(c[0]).slice(0, 60), h: /^#[0-9a-f]{6}$/i.test(c[1]) ? c[1] : '#c7bfb5' } : colorOf(String(c)), x, xp: {} });
  });
  if (!items.length) throw 0;
  const q = blank({ src: r[1], c: String(o.n || '').slice(0, 80), a: String(o.p || '').slice(0, 120), note: String(o.t || '').slice(0, 300), rd: String(o.d || '').slice(0, 10), items }); D.q.unshift(q); save(); return { q, fresh: 1 };
}
// ---------- קליטת הודעה חופשית, כמו "6 אדניות 150×60×60 כולל רגליים ונקז, 2380 שח ליחידה"
function fromText(t) {
  const items = []; let cur = null, ship = '', place = '', on = '';
  for (const raw of t.split(/\n/)) {
    const l = raw.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069*]/g, '').trim(); if (!l) continue;
    if (/סה|סך|אינם כוללים|לא כולל מע|כולל מע/.test(l)) { on = ''; continue; }
    const r = /^(?:(\d{1,4})\s+)?\D*?(\d{2,3})\s*[×xXхХ*\/]\s*(\d{2,3})\s*[×xXхХ*\/]\s*(\d{2,3})(.*)$/.exec(l), pr = /([\d,]+(?:\.\d+)?)\s*(?:ש["״'׳]?ח|₪|שקל)/.exec(r ? r[5] : l);
    const extra = s => { if (!cur) return; if (/קושרת/.test(s)) cur.x.beam = [1, EXT.beam]; if (/רגל/.test(s)) cur.x.feet = [1, EXT.feet]; if (/נקז|ניקוז/.test(s)) cur.x.drain = [1, EXT.drain]; if (/כולל/.test(s)) cur.inc = 1; };
    if (r) { cur = { k: keyOf(+r[2], +r[3], +r[4]), q: +r[1] || 1, c: null, x: {}, xp: {} }; items.push(cur); on = 'i'; extra(r[5]); } else if (/הובלה|משלוח/.test(l)) { on = 's'; place = (/(?:הובלה|משלוח)\s+ל([^\d]+)/.exec(l) || [])[1]?.trim() || ''; } else if (on === 'i') extra(l);
    if (pr) { const v = num(pr[1]); if (on === 's') { ship = String(v); on = ''; } else if (on === 'i' && cur) { if (/ליח/.test(l)) cur.p = String(v); else if (cur.p === undefined) cur.p = String(Math.round(v / cur.q * 100) / 100); } }
  }
  if (!items.length) return null;
  for (const i of items) { if (i.inc) for (const e in i.x) i.xp[e] = 0; delete i.inc; }
  const q = blank({ items, ship, a: place }); D.q.unshift(q); save(); return q;
}

// ---------- חישוב
const incl = i => Object.keys(i.x).filter(e => i.xp[e] === 0);
// צבע הבסיס הוא הגוון הטבעי, ללא RAL. כל צבע אחר מוסיף 10% למחיר האדנית. הצעות שנשלחו לפני הכלל לא משתנות
const CP = 10, tint = i => !!i.c && !['צבע בסיס', 'אוף־וייט', 'אוף וייט'].includes(i.c.n), on = i => (tint(i) || i.fc) && !i.nc, cp = (q, i) => on(i) && num(i.p) && (q.cp ?? (q.s === 'new' ? CP : 0)) ? Math.round(num(i.p) * (q.cp ?? CP)) / 100 : 0;
const lines = q => [...q.items.flatMap(i => { const inc = incl(i), p = num(i.p); return [{ i, t: title(i.k), s: [i.k[0] === 'x' && 'ייצור במידה מיוחדת', i.fc ? 'צבע: לפי מניפת טמבור' : i.c ? (tint(i) ? 'צבע: ' + i.c.n : 'צבע: בסיס') : q.src && 'צבע: בסיס', i.x.drain && i.xp.drain === 0 && i.x.drain[1] !== EXT.drain && 'ניקוז: ' + i.x.drain[1], inc.length && 'כולל ' + inc.map(e => EX[e] + (i.x[e][0] > 1 ? ` (${i.x[e][0]})` : '')).join(', ')].filter(Boolean).join('. '), q: i.q, p }, ...(cp(q, i) ? [{ sub: 1, t: `תוספת צבע ${q.cp ?? CP}%`, s: tint(i) ? i.c.n : 'גוון ממניפת טמבור', q: i.q, p: cp(q, i) }] : []), ...Object.keys(i.x).filter(e => num(i.xp[e])).map(e => ({ sub: 1, t: EX[e], s: i.x[e][1], q: i.q * i.x[e][0], p: num(i.xp[e]) }))]; }), ...[['הובלה', q.ship], ['התקנה', q.inst]].filter(x => num(x[1])).map(([t, p]) => ({ t, s: '', q: 1, p: num(p) }))];
const r2 = n => Math.round(n * 100) / 100, calc = q => { const b = r2(lines(q).reduce((a, l) => a + l.q * l.p, 0)), d = Math.min(b, num(q.disc)), n = r2(b - d), v = r2(n * q.vat / 100); return { b, d, n, v, t: r2(n + v) }; };
const bad = v => v === undefined || v === '' || (v !== 0 && !num(v)), open = q => q.items.reduce((a, i) => a + bad(i.p) + Object.keys(i.x).filter(e => bad(i.xp[e])).length, 0);

// ---------- מסכים
const scr = (v, h) => { document.querySelectorAll('#nv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('nv').hidden = !D; m.onclick = m.oninput = m.onchange = null; m.innerHTML = h; };
const thumbs = q => m.querySelectorAll('canvas[data-t]').forEach(c => { c.width = c.height = 168; pic(c.getContext('2d'), q.items[c.dataset.t], 0, 0, 168, 168); });
const totals = q => { const c = calc(q); return `<div><span>סה״כ לפני מע״מ</span>${nis(c.b)}</div>${c.d ? `<div><span>הנחה</span>${nis(-c.d)}</div>` : ''}<div><span>מע״מ ${q.vat}%</span>${nis(c.v)}</div><div class="x"><span>לתשלום</span>${nis(c.t)}</div>`; };
function start() {
  scr('', `<h1>מערכת הצעות המחיר של רופטון</h1><p>המערכת מיועדת לטלפון של מי שמכין את ההצעות. אחרי ההפעלה, כל לחיצה על קישור של בקשה בוואטסאפ תיכנס ישר לכאן.</p><div class="a"><button class="b p" id="on">הפעלה בטלפון הזה</button></div><p class="so">המחירים, ההצעות ופרטי הלקוחות נשמרים רק בטלפון הזה ולא באינטרנט. יש גיבוי במסך ההגדרות.</p><div class="a"><button class="b" id="rs">שחזור מגיבוי</button></div><p id="ms" class="m" role="status"></p>`);
  $('on').onclick = () => { D = fresh(); save(); navigator.storage?.persist?.(); boot(); }; $('rs').onclick = () => $('bf').click();
}
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'היום' : d === 1 ? 'אתמול' : `לפני ${d} ימים`; };
// הודעה ללקוח: דף ההזמנה וקטלוג ה־PDF בלבד, בלי שום קישור למערכת
const SITE = 'https://sesnikbro-code.github.io/roofton/', INVITE = `שלום, הנה הקטלוג של רופטון אדניות.\n\nלבחירת אדניות וצבעים ולשליחת בקשה להצעת מחיר:\n${SITE}\n\nהקטלוג ב־PDF:\n${SITE}catalog.pdf`;
function home(msg) {
  const old = (D.q.length || D.L.some(cnt)) && Date.now() - (D.bk || D.q.at(-1)?.ts || Date.now()) > 7 * 864e5;
  scr('home', `${msg ? `<p class="wr">${msg}</p>` : ''}${old ? '<p class="wr">עבר יותר משבוע בלי גיבוי. <button id="bk">גיבוי עכשיו</button></p>' : ''}<div class="top"><a class="iv" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(INVITE)}"><i><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10.5 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/></svg></i><span>משלוח קטלוג<br>ללקוח בוואטסאפ</span></a><button class="b" id="nq">הצעה חדשה</button><button class="b" id="ps">הדבקת הודעה</button></div><div id="pb" class="c" hidden><label>הודעה מהוואטסאפ, עם קישור או עם מידות ומחירים<textarea id="pt" rows="6"></textarea></label><div class="a"><button class="b p" id="pg">להכניס לתבנית</button></div><p id="pm" class="m" role="status"></p></div>${D.q.length > 6 ? '<label>חיפוש<input id="sr" type="search" placeholder="שם, כתובת או מספר"></label>' : ''}<div id="ql" style="margin-top:12px"></div>`);
  const draw = () => { const f = ($('sr')?.value || '').trim(), L = D.q.filter(q => !f || [q.c, q.a, q.n].join(' ').includes(f)); $('ql').innerHTML = L.map(q => `<button class="q" data-n="${q.n}"><b>${esc(q.c) || 'בלי שם'}</b><span class="s ${q.s}">${ST[q.s]}${q.s === 'sent' && q.st ? ' ' + ago(q.st) : ''}</span><small>הצעה ${q.n}, ${q.d}<br>${esc(q.a)}</small><b>${open(q) || !q.items.length ? (q.items.length === 1 ? "פריט אחד" : `${q.items.length} פריטים`) : nis(calc(q).t)}</b></button>`).join('') || `<p class="so">${f ? 'לא נמצאה הצעה כזו.' : 'עוד אין הצעות. לחצו על קישור של בקשה בוואטסאפ, והיא תופיע כאן.'}</p>`; }; draw();
  if ($('sr')) $('sr').oninput = draw; if ($('bk')) $('bk').onclick = backup;
  $('nq').onclick = () => { const q = blank({ ts: Date.now() }); D.q.unshift(q); save(); edit(q); }; $('ps').onclick = () => { $('pb').hidden = !$('pb').hidden; if (!$('pb').hidden) $('pt').focus(); };
  $('pg').onclick = () => { const t = $('pt').value; try { const h = fromHash(t); if (h) return edit(h.q, h.fresh); } catch { $('pm').textContent = 'הקישור לא שלם. העתיקו את כל ההודעה.'; return; } const q = fromText(t); if (q) edit(q, 2); else $('pm').textContent = 'לא מצאתי מידות בהודעה. צריך מידה כמו 150×60×60.'; };
  m.onclick = e => { const b = e.target.closest('.q'); if (b) edit(D.q.find(q => q.n === +b.dataset.n)); };
}
// שורת מחיר: אדנית, רגליות, ניקוז או קושרת. בלי מחיר במחירון, שואלים אם בחינם או במחיר
function row(i, n, e, wait) {
  const v = e ? i.xp[e] : i.p, id = n + '-' + (e || 'p'), ask = v === undefined, free = v === 0, d = `data-n="${n}" data-e="${e}"`;
  return `<div class="rw ${ask && !wait ? 'ask' : ''}"><div class="rt"><b>${e ? EX[e] : 'האדנית'}</b>${e ? `<small>${esc(i.x[e][1])}${i.x[e][0] > 1 ? `, ${i.x[e][0]} לכל אדנית` : ''}</small>` : ''}</div>${ask && !wait ? `<p>${e ? `לא נקבע מחיר ל${EX[e]}` : 'אין מחיר במחירון למידה הזו'}. בחינם או במחיר?</p>` : ''}<div class="ch" role="group" aria-label="${e ? EX[e] : 'האדנית'}"><button data-a="free" ${d} aria-pressed="${free}">בחינם</button><button data-a="paid" ${d} aria-pressed="${!ask && !free}">במחיר</button></div>${ask || free ? '' : `<div class="pr"><label>מחיר ליחידה<input id="i${id}" ${d} inputmode="decimal" value="${esc(v)}"></label><span id="c${id}"></span><output id="o${id}"></output></div>`}<div class="src" id="s${id}"></div>${e ? `<button class="rm" data-a="del" ${d}>הסרה</button>` : ''}</div>`;
}
let undo = null, more = -1;
function edit(q, how) {
  if (undo && undo.q !== q) undo = null;
  const pl = P(q), wait = q.l === undefined && D.L.some(cnt); q.items.forEach(i => priced(i, pl)); save();
  const E = Object.keys(EX);
  scr('', `${how === 1 ? '<p class="nw">בקשה חדשה נכנסה מהוואטסאפ. לחצו על מחירון כדי למלא את כל המחירים, או כתבו אותם בעצמכם.</p>' : how === 2 ? '<p class="nw">ההודעה נכנסה לתבנית. עברו על הפריטים ובדקו שהכול נקלט נכון.</p>' : ''}<h1>הצעה ${q.n}</h1><div class="c f"><label class="w">שם הלקוח<input data-q="c" value="${esc(q.c)}"></label><label class="w">כתובת<input data-q="a" value="${esc(q.a)}"></label><label>תאריך<input data-q="d" value="${esc(q.d)}"></label><label>סטטוס<select data-q="s">${Object.entries(ST).map(([k, t]) => `<option value="${k}" ${k === q.s ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${q.note ? `<p class="w" style="margin:0"><b>הערת הלקוח:</b> ${esc(q.note)}</p>` : ''}</div><h2>מילוי מחירים בלחיצה</h2><div class="pls">${D.L.map((L, j) => `<button class="b ${q.l === j ? 'p' : ''}" data-l="${j}" aria-pressed="${q.l === j}" ${cnt(L) ? '' : 'disabled'}>${esc(L.n)}<small>${cnt(L) ? q.l === j ? 'נבחר' : `${cnt(L)} מחירים` : 'עוד ריק'}</small></button>`).join('')}</div>${undo && undo.q === q ? `<p class="nw">המחירים מולאו לפי ${esc(D.L[q.l].n)}. <button class="lk" id="ud">ביטול</button></p>` : D.L.some(cnt) ? '' : '<p class="so">ממלאים מחירים פעם אחת במסך המחירון, ומשם כל הצעה מתמלאת בלחיצה.</p>'}<h2>מחירים לפני מע״מ</h2>${q.items.map((i, n) => `<div class="c"><div class="it"><canvas data-t="${n}"></canvas><div><b>${esc(title(i.k))}</b><small>${i.k[0] === 'x' ? 'מידה מיוחדת. ' : ''}${i.fc ? 'צבע: לפי מניפת טמבור' : i.c ? (tint(i) ? 'צבע: ' + esc(i.c.n) : 'צבע: בסיס') : q.src ? 'צבע: בסיס' : 'צבע: לא צוין'}</small><div class="qt"><label for="q${n}">כמות</label><input id="q${n}" data-k="${n}" inputmode="numeric" value="${i.q}"><button class="lk" data-a="rem" data-n="${n}">מחיקה</button></div></div></div>${row(i, n, '', wait)}${on(i) ? `<div class="rw"><div class="rt"><b>תוספת צבע</b><small>${q.cp ?? CP}% ממחיר האדנית</small></div><div class="src" id="cp${n}"></div><button class="rm" data-a="nc" data-n="${n}" data-e="">הסרה</button></div>` : ''}${E.filter(e => i.x[e]).map(e => row(i, n, e, wait)).join('')}${more === n ? `<div class="no mo">${E.filter(e => !i.x[e] && (e !== 'xdrain' || i.x.drain)).map(e => `<button class="lk" data-a="add" data-n="${n}" data-e="${e}">${EX[e]}</button>`).join('')}${!on(i) ? `<button class="lk" data-a="nc" data-n="${n}" data-e="">תוספת צבע</button>` : ''}</div>` : !on(i) || E.some(e => !i.x[e]) ? `<div class="no"><button class="lk" data-a="more" data-n="${n}">+ תוספת</button></div>` : ''}</div>`).join('')}
<div class="a"><button class="b" id="ad">הוספת אדנית</button></div><div class="c" id="af" hidden><div class="f"><label class="w">דגם מהקטלוג<select id="ak"><option value="">מידה מיוחדת</option>${Object.entries(I).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select></label></div><div class="f3" id="ax" style="margin-top:12px"><label>אורך<input id="al" inputmode="numeric"></label><label>רוחב<input id="aw" inputmode="numeric"></label><label>גובה<input id="ah" inputmode="numeric"></label></div><div class="f" style="margin-top:12px"><label>צבע או מספר RAL<input id="ac" list="cl" placeholder="לא חובה"></label><label>כמות<input id="aq" inputmode="numeric" value="1"></label></div><div class="a"><button class="b p" id="ay">הוספה להצעה</button></div><p id="am" class="m" role="status"></p></div>
<h2>תוספות והנחה</h2><div class="c f"><label>הובלה<input data-q="ship" inputmode="decimal" value="${esc(q.ship)}" placeholder="ללא"></label><label>התקנה<input data-q="inst" inputmode="decimal" value="${esc(q.inst)}" placeholder="ללא"></label><label>הנחה בשקלים<input data-q="disc" inputmode="decimal" value="${esc(q.disc)}" placeholder="ללא"></label><label>תוקף ההצעה<input data-q="val" value="${esc(q.val)}"></label><label class="w">הערות ותנאי תשלום בהצעה<textarea data-q="txt" rows="3">${esc(q.txt)}</textarea></label></div><div class="c t" id="tt"></div><p id="lf" class="m" role="status"></p><div class="a"><button class="b p" id="go">הצגת ההצעה ללקוח</button>${q.src ? '<button class="b" id="cu">הבקשה כמו שהלקוח רואה</button>' : ''}</div><div class="a"><button class="b r" id="dl">מחיקת ההצעה</button></div>`);
  thumbs(q);
  const get = (i, e) => e ? i.xp[e] : i.p, put = (i, e, v) => { if (e) i.xp[e] = v; else if (v === undefined) delete i.p; else i.p = v; }, again = f => { save(); const y = scrollY; edit(q); scrollTo(0, y); if (f && $(f)) { $(f).focus(); $(f).select(); } };
  const up = () => {
    q.items.forEach((i, n) => { if ($('cp' + n)) $('cp' + n).innerHTML = cp(q, i) ? `<span>${nis(cp(q, i))} ליחידה</span><span>× ${i.q}</span><b>${nis(r2(cp(q, i) * i.q))}</b>` : num(i.p) || i.p === 0 ? '<span>ללא תוספת</span>' : '<span>יחושב לבד אחרי שייקבע מחיר לאדנית</span>'; });
    q.items.forEach((i, n) => ['', ...Object.keys(i.x)].forEach(e => {
      const v = get(i, e), id = n + '-' + (e || 'p'), k = e || i.k, c = e ? i.q * i.x[e][0] : i.q, b = (a, t) => `<button data-a="${a}" data-n="${n}" data-e="${e}">${t}</button>`, v0 = pl[k];
      if ($('o' + id)) { $('o' + id).innerHTML = nis(num(v) * c); $('c' + id).textContent = '× ' + c; }
      $('s' + id).innerHTML = v === undefined ? '' : bad(v) ? '<span class="m">כתבו מחיר</span>' : q.l === undefined ? D.L.map((L, j) => v === 0 ? '' : L.p[k] === num(v) ? '' : b('save' + j, `לזכור ב${esc(L.n)}`)).join('') : v0 === undefined ? b('save' + q.l, `לזכור ב${esc(D.L[q.l].n)}`) : num(v) === v0 ? `<span>לפי ${esc(D.L[q.l].n)}</span>` : `<span>${esc(D.L[q.l].n)}: ${v0 ? nis(v0) : 'בחינם'}</span>${b('back', 'חזרה למחירון')}${b('save' + q.l, 'עדכון המחירון')}`;
    }));
    const o = open(q); $('tt').innerHTML = totals(q); $('go').disabled = o > 0 || !q.items.length; $('lf').textContent = !q.items.length ? 'עוד אין פריטים בהצעה.' : o ? (o === 1 ? 'נשאר דבר אחד בלי מחיר' : `נשארו ${o} דברים בלי מחיר`) + '. אי אפשר לשלוח עד שמחליטים.' : '';
  };
  let arm = 0;
  m.onclick = x => {
    const l = x.target.closest('[data-l]'); if (l) { const j = +l.dataset.l, N = D.L[j].p; undo = { q, l: q.l, s: JSON.stringify(q.items) }; q.items.forEach(i => ['', ...Object.keys(i.x)].forEach(e => { const k = e || i.k, v = get(i, e); if (N[k] !== undefined) put(i, e, N[k]); else if (pl[k] !== undefined && v !== undefined && num(v) === pl[k]) put(i, e, undefined); })); q.l = j; return again(); }
    if (x.target.id === 'ud') { q.items = JSON.parse(undo.s); q.l = undo.l; undo = null; return again(); }
    const b = x.target.closest('[data-a]'); if (!b) return; undo = null; const { a, n, e } = b.dataset, i = q.items[n], k = e || i.k;
    if (a === 'more') { more = +n; const y = scrollY; edit(q); more = -1; return scrollTo(0, y); }
    if (a === 'nc') { if (tint(i)) i.nc = i.nc ? 0 : 1; else i.fc = i.fc ? 0 : 1; return again(); }
    if (a === 'free') put(i, e, 0); else if (a === 'paid') { put(i, e, num(get(i, e)) ? get(i, e) : pl[k] ? pl[k] : ''); return again('i' + n + '-' + (e || 'p')); } else if (a.startsWith('save')) D.L[a[4]].p[k] = num(get(i, e)); else if (a === 'back') put(i, e, pl[k]);
    else if (a === 'add') { i.x[e] = [1, EXT[e]]; if (pl[e] !== undefined) i.xp[e] = pl[e]; } else if (a === 'del') { delete i.x[e]; delete i.xp[e]; if (e === 'drain') { delete i.x.xdrain; delete i.xp.xdrain; } } else if (a === 'rem') { if (b.textContent !== 'למחוק?') { b.textContent = 'למחוק?'; return; } q.items.splice(n, 1); }
    again();
  };
  m.oninput = x => { const t = x.target, d = t.dataset; if (d.q) q[d.q] = t.value; else if (d.k !== undefined) q.items[d.k].q = Math.max(1, Math.min(9999, Math.round(num(t.value)) || 1)); else if (d.n !== undefined) put(q.items[d.n], d.e, t.value.trim()); else return; if (d.q === 's' && t.value === 'sent' && !q.st) q.st = Date.now(); save(); up(); };
  $('ad').onclick = () => { $('af').hidden = !$('af').hidden; }; $('ak').onchange = () => { $('ax').hidden = !!$('ak').value; };
  $('ay').onclick = () => { const v = ['al', 'aw', 'ah'].map(i => Math.round(num($(i).value))), k = $('ak').value || (v.every(n => n >= 10 && n <= 300) ? keyOf(...v) : ''); if (!k) { $('am').textContent = 'כתבו אורך, רוחב וגובה בס״מ, בין 10 ל־300.'; return; } q.items.push(({ k, q: Math.max(1, Math.round(num($('aq').value)) || 1), c: colorOf($('ac').value), x: {}, xp: {} })); again(); };
  $('go').onclick = () => view(q); if ($('cu')) $('cu').onclick = () => { location.href = '../?c#b=' + q.src; };
  $('dl').onclick = () => { if (!arm) { arm = 1; $('dl').textContent = 'ללחוץ שוב כדי למחוק לתמיד'; return; } D.q.splice(D.q.indexOf(q), 1); save(); home(); };
  up(); if (how) scrollTo(0, 0);
}

// ---------- הדף ללקוח: מצויר על קנבס, ולכן ה־PDF זהה למה שרואים
async function pages(q) {
  await Promise.all(['400', '500', '700'].map(w => document.fonts.load(w + ' 30px Heebo', 'אב12'))).catch(() => {});
  const W = 1240, H = 1754, M = 84, INK = '#2f373b', SOFT = '#5d666a', ACT = '#5f6d24', out = [], S = D.set, logo = await img('../img/logo-512.png'); let g, y;
  const font = (s, w = 400) => { g.font = `${w} ${s}px Heebo,Arial,sans-serif`; }, text = (t, x, yy, s, col = INK, w = 400) => { font(s, w); g.fillStyle = col; g.direction = 'rtl'; g.textAlign = 'right'; g.fillText(t, x, yy); }, left = (t, x, yy, s, col = INK, w = 400) => { font(s, w); g.fillStyle = col; g.direction = 'ltr'; g.textAlign = 'left'; g.fillText(t, x, yy); }, lrtl = (t, x, yy, s, col) => { font(s); g.fillStyle = col; g.direction = 'rtl'; g.textAlign = 'left'; g.fillText(t, x, yy); }, rule = (yy, col = '#dcdfd9', h = 2) => { g.fillStyle = col; g.fillRect(M, yy, W - 2 * M, h); };
  const wrap = (t, s, max, w = 400) => { font(s, w); const L = []; for (const par of String(t).split('\n')) { let l = ''; for (const a of par.split(/\s+/)) { const n = (l + ' ' + a).trim(); if (g.measureText(n).width > max && l) { L.push(l); l = a; } else l = n; } L.push(l); } return L; };
  const XI = W - M, XT = W - M - 160, XQ = 470, XP = 290, TW = XT - XQ - 70, head = () => { text('פריט', XT, y + 30, 25, SOFT); for (const [t, x] of [['כמות', XQ], ['מחיר', XP], ['סה״כ', M]]) lrtl(t, x, y + 30, 25, SOFT); y += 46; rule(y, INK, 3); y += 3; };
  const page = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); out.push(c); if (out.length > 1) { text(`הצעת מחיר ${q.n}, המשך`, XI, 96, 30, SOFT); y = 120; } }, room = h => { if (y + h > H - 126) { page(); return true; } };
  page(); text(`הצעת מחיר ${q.n}`, XI, 128, 64, INK, 700); text(q.d, XI, 178, 30, SOFT); if (logo) g.drawImage(logo, M, 36, 190, 190); g.fillStyle = ACT; g.fillRect(0, 244, W, 8);
  text('לכבוד', XI, 306, 28, SOFT); text(q.c, XI, 348, 36, INK, 700); text(q.a, XI, 390, 30); if (q.val) lrtl('תוקף ההצעה: ' + q.val, M, 306, 28, INK); y = 420; head();
  // אדנית והתוספות שלה נשארות יחד באותו עמוד, אם יש להן מקום בעמוד אחד
  const LS = lines(q).map(l => { const T = wrap(l.t, 30, TW, l.sub ? 400 : 500), N = l.s ? wrap(l.s, 25, TW) : []; return { l, T, N, h: Math.max(l.i ? 116 : 0, T.length * 37 + N.length * 31 + 22) }; });
  for (const [n, { l, T, N, h }] of LS.entries()) {
    let all = h + 2; if (!l.sub) for (let k = n + 1; LS[k]?.l.sub; k++) all += LS[k].h + 2; if (all > H - 400) all = h;
    if (room(l.sub ? h : all)) head();
    if (l.i) await pic(g, l.i, XI - 132, y + (h - 98) / 2, 132, 98); let yy = y + (h - T.length * 37 - N.length * 31) / 2 + 28; const mid = y + h / 2 + 10;
    for (const t of T) { text(t, XT, yy, l.sub ? 28 : 30, INK, l.sub ? 400 : 500); yy += 37; } for (const t of N) { text(t, XT, yy - 3, 25, SOFT); yy += 31; }
    left(String(l.q), XQ, mid, 30); if (l.p) { left(fmt(l.p), XP, mid, 30); left(fmt(r2(l.p * l.q)), M, mid, 30, INK, 500); } else lrtl('ללא חיוב', XP - 60, mid, 28, SOFT); y += h; rule(y); y += 2;
  }
  const c = calc(q), R = [['סה״כ לפני מע״מ', c.b], ...(c.d ? [['הנחה', -c.d], ['אחרי הנחה', c.n]] : []), [`מע״מ ${q.vat}%`, c.v]], BW = 520; room(R.length * 46 + 108); y += 24;
  for (const [t, v] of R) { text(t, M + BW - 20, y + 30, 29); left((v < 0 ? '-' : '') + fmt(Math.abs(v)), M + 20, y + 30, 29); y += 46; }
  g.fillStyle = ACT; g.fillRect(M, y + 4, BW, 76); text('לתשלום', M + BW - 20, y + 54, 36, '#fff', 700); left(fmt(c.t), M + 20, y + 54, 36, '#fff', 700); y += 110;
  if (q.txt.trim()) { const L = wrap(q.txt.trim(), 27, W - 2 * M); room(Math.min(L.length, 20) * 40 + 50); y += 20; text('הערות', XI, y + 20, 28, INK, 500); y += 30; for (const t of L) { if (room(44)) y += 20; text(t, XI, y + 30, 27); y += 40; } }
  out.forEach((cv, i) => { g = cv.getContext('2d'); rule(H - 112); text([S.name, S.id && `ח.פ ${S.id}`, 'התמונות להמחשה'].filter(Boolean).join(', '), XI, H - 66, 26, SOFT); left(S.phone, M, H - 66, 26, SOFT); if (out.length > 1) { font(26); g.fillStyle = SOFT; g.direction = 'ltr'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(`עמוד ${i + 1} מתוך ${out.length}`, W / 2, H - 28); } });
  return out;
}
async function toPdf(cs) {
  const enc = new TextEncoder(), parts = [], off = []; let len = 0; const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; }, obj = (n, s) => { off[n] = len; put(`${n} 0 obj\n${s}\nendobj\n`); };
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (let i = 0; i < cs.length; i++) { const n = 3 + i * 3, j = new Uint8Array(await (await new Promise(ok => cs[i].toBlob(ok, 'image/jpeg', .92))).arrayBuffer()), s = 'q 595 0 0 842 0 0 cm /I Do Q'; obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`); obj(n + 1, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); off[n + 2] = len; put(`${n + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${cs[i].width}/Height ${cs[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); put(j); put('\nendstream\nendobj\n'); }
  const x = len, c = off.length; put(`xref\n0 ${c}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${c}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
}
const down = f => { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
async function view(q) {
  scr('', '<div id="pv" style="margin-top:14px"><p class="so">מכין את הדף</p></div><div class="a"><button class="b p" id="sd" disabled>שליחה ללקוח כ־PDF</button><button class="b" id="dn" disabled>שמירה בטלפון</button><button class="b" id="bk">חזרה למחירים</button></div><p id="ms" role="status"></p>'); scrollTo(0, 0); $('bk').onclick = () => edit(q);
  const box = $('pv'), cs = await pages(q), f = new File([await toPdf(cs)], `הצעת מחיר ${q.n} ${q.c}`.replace(/[\\/:*?"<>|]/g, ' ').trim().slice(0, 70) + '.pdf', { type: 'application/pdf' }); if (!box.isConnected) return;
  box.replaceChildren(...cs.map((c, i) => { const e = new Image(); e.src = c.toDataURL('image/jpeg', .88); e.width = c.width; e.height = c.height; e.alt = `הצעת מחיר ${q.n}, עמוד ${i + 1}`; return e; })); $('sd').disabled = $('dn').disabled = false;
  const sent = t => { q.s = q.s === 'ok' ? 'ok' : 'sent'; q.st = Date.now(); save(); $('ms').textContent = t; };
  $('dn').onclick = () => { down(f); $('ms').textContent = 'הקובץ נשמר בהורדות.'; };
  $('sd').onclick = async () => { if (!navigator.canShare?.({ files: [f] })) { down(f); $('ms').textContent = 'הדפדפן הזה לא שולח קבצים ישירות. הקובץ נשמר בהורדות, ומשם אפשר לצרף אותו בוואטסאפ.'; return; } try { await navigator.share({ files: [f] }); sent('ההצעה סומנה כנשלחה.'); } catch (e) { if (e.name !== 'AbortError') { down(f); $('ms').textContent = 'השליחה לא נפתחה. הקובץ נשמר בהורדות.'; } } };
}
let cur = 0;
function list() {
  const L = D.L[cur], pl = L.p, O = D.L[1 - cur];
  const ln = (k, t) => `<div class="l"><span>${esc(t)}</span><input inputmode="decimal" aria-label="מחיר ${esc(t)}" data-k="${k}" value="${pl[k] || ''}" placeholder="${pl[k] === 0 ? 'בחינם' : 'לא נקבע'}"><button data-f="${k}" aria-pressed="${pl[k] === 0}">בחינם</button></div>`, X = Object.keys(pl).filter(k => custom(k)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  scr('list', `<h1>מחירונים לפני מע״מ</h1><div class="pls">${D.L.map((x, j) => `<button class="b ${j === cur ? 'p' : ''}" data-w="${j}" aria-pressed="${j === cur}">${esc(x.n)}<small>${cnt(x) ? cnt(x) + ' מחירים' : 'עוד ריק'}</small></button>`).join('')}</div><div class="c"><label>השם שיופיע על הכפתור<input id="ln" maxlength="20" value="${esc(L.n)}"></label>${!cnt(L) && cnt(O) ? `<div class="f" style="margin-top:12px;align-items:end"><label>שינוי באחוזים<input id="pc" inputmode="text" value="0" dir="ltr"></label><button class="b" id="cp">העתקה מ${esc(O.n)}</button></div><p class="so" style="margin:8px 0 0">למשל ‎-10 יעתיק את כל המחירים בהנחה של 10%.</p>` : ''}</div><p class="so">מה שנשאר "לא נקבע", המערכת תשאל עליו בכל הצעה.</p><p class="nw">המחירים כאן הם לצבע הבסיס, ללא RAL. לכל צבע אחר המערכת מוסיפה לבד ${CP}% למחיר האדנית.</p><h2>תוספות, לכל אחת</h2><div class="c">${Object.entries(EX).map(x => ln(...x)).join('')}</div>${X.length ? `<h2>מידות מיוחדות שתומחרו</h2><div class="c">${X.map(k => ln(k, title(k))).join('')}</div>` : ''}<h2>אדניות מהקטלוג</h2><div class="c">${Object.entries(I).map(x => ln(...x)).join('')}</div>`);
  m.onclick = e => { const w = e.target.closest('[data-w]'); if (w) { cur = +w.dataset.w; return list(); } if (e.target.id === 'cp') { const r = 1 + (parseFloat($('pc').value.replace(/[^\d.-]/g, '')) || 0) / 100; if (r > 0) { for (const k in O.p) pl[k] = Math.round(O.p[k] * r); save(); list(); } return; } const k = e.target.dataset.f; if (!k) return; if (pl[k] === 0) delete pl[k]; else pl[k] = 0; save(); const y = scrollY; list(); scrollTo(0, y); };
  m.oninput = e => { if (e.target.id === 'ln') { L.n = e.target.value.trim() || `מחירון ${cur + 1}`; m.querySelector(`[data-w="${cur}"]`).firstChild.textContent = L.n; save(); return; } const k = e.target.dataset.k; if (!k) return; const v = num(e.target.value); if (v) pl[k] = v; else delete pl[k]; save(); m.querySelector(`[data-f="${k}"]`).setAttribute('aria-pressed', false); };
}
async function backup() {
  D.bk = Date.now(); const f = new File([JSON.stringify(D)], `גיבוי הצעות רופטון ${today()}.json`, { type: 'application/json' }), t = new File([f], f.name.replace('.json', '.txt'), { type: 'text/plain' });
  try { if (navigator.canShare?.({ files: [t] })) await navigator.share({ files: [t] }); else down(f); save(); return true; } catch (e) { if (e.name === 'AbortError') return false; down(f); save(); return true; }
}
$('bf').accept = '.json,.txt'; $('bf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const say = t => { if ($('ms')) $('ms').textContent = t; }; try { const o = JSON.parse(await f.text()); if (o.v !== 1 || !Array.isArray(o.q) || !o.set || !Array.isArray(o.L) || o.L.length !== 2) throw 0; D = { ...fresh(), ...o, set: { ...fresh().set, ...o.set } }; save(); await boot(`הגיבוי שוחזר: ${D.q.length} הצעות, ${D.L.reduce((a, L) => a + cnt(L), 0)} מחירים.`); } catch { say('הקובץ הזה אינו גיבוי של המערכת.'); } };
function conf() {
  const S = D.set, F = [['name', 'שם העסק', 'w'], ['id', 'ח.פ או עוסק מורשה'], ['phone', 'טלפון'], ['valid', 'תוקף ההצעה'], ['vat', 'מע״מ באחוזים'], ['next', 'מספר ההצעה הבאה', 'w']];
  scr('conf', `<h1>הגדרות</h1><div class="c f">${F.map(([k, t, c]) => `<label class="${c || ''}">${t}<input data-s="${k}" value="${esc(S[k])}" ${/vat|next/.test(k) ? 'inputmode="decimal"' : ''}></label>`).join('')}<label class="w">הערות ותנאי תשלום קבועים<textarea data-s="terms" rows="4" placeholder="יופיעו בכל הצעה חדשה">${esc(S.terms)}</textarea></label></div><p class="so">השינויים נשמרים לבד. תוקף, מע״מ ותנאים חלים על הצעות חדשות.</p><h2>גיבוי</h2><div class="c"><p>${D.bk ? `גיבוי אחרון: ${ago(D.bk)}.` : 'עוד לא נעשה גיבוי.'} שמרו את הקובץ מחוץ לטלפון, למשל בשליחה לעצמכם בוואטסאפ.</p><div class="a"><button class="b p" id="bk">יצירת גיבוי</button><button class="b" id="rs">שחזור מגיבוי</button></div><p class="so">שחזור מחליף את כל מה שיש עכשיו במערכת.</p><p id="ms" role="status"></p></div>`);
  m.oninput = e => { const k = e.target.dataset.s; if (!k) return; let v = e.target.value; if (k === 'vat') { v = +v.replace(',', '.'); if (!(v >= 0 && v <= 50) || e.target.value.trim() === '') return; } if (k === 'next') { v = Math.round(num(v)); if (!v || D.q.some(q => q.n >= v)) { $('ms').textContent = 'מספר ההצעה הבאה צריך להיות גבוה מכל המספרים שכבר קיימים.'; return; } $('ms').textContent = ''; } S[k] = v; save(); };
  $('bk').onclick = async () => { if (await backup()) conf(); }; $('rs').onclick = () => $('bf').click();
}
async function boot(msg) {
  if (!D) return start();
  try { await catalog(); } catch { scr('', '<p class="wr">אין חיבור לאינטרנט. בפעם הראשונה צריך חיבור כדי לטעון את הדגמים.</p>'); return; }
  $('cl').innerHTML = [...COL.map(c => c[0]), ...RAL.map(r => `RAL ${r[0]} ${r[1]}`)].map(t => `<option value="${esc(t)}">`).join(''); take(msg);
}
function take(msg) { if (!D) return; const h = location.hash; if (h === '#list') { history.replaceState(null, '', location.pathname); return list(); } if (h.startsWith('#b=')) { history.replaceState(null, '', location.pathname); try { const r = fromHash(h); return edit(r.q, r.fresh); } catch { return home('הקישור לא שלם. בקשו מהלקוח לשלוח את הבקשה שוב.'); } } home(msg); }
$('nv').onclick = e => ({ home: () => home(), list, conf })[e.target.dataset.v]?.(scrollTo(0, 0)); addEventListener('hashchange', () => { if (/^#(b=|list$)/.test(location.hash)) take(); }); boot();
}
