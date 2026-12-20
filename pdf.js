// דף הבקשה כ־PDF: מצויר על קנבס (כך העברית תמיד נכונה) ונארז לקובץ PDF בדפדפן
{
const $ = i => document.getElementById(i), W = 1240, H = 1754, M = 90, INK = '#2f373b', SOFT = '#69716f', ACT = '#616d2d';
let file = null, run = 0;
const img = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const hex = h => /^#[0-9a-f]{6}$/i.test(h) ? h : '#c7bfb5';
const color = c => { if (!c) return null; if (Array.isArray(c)) return { n: String(c[0]).slice(0, 60), h: hex(c[1]) }; const r = RAL.find(x => x[0] === String(c)); return r ? { n: `RAL ${r[0]} ${r[1]}`, h: r[3] } : { n: 'RAL ' + String(c).slice(0, 8), h: '#c7bfb5' }; };
const unpack = t => { const s = atob(t.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); };
// לשתי המידות עם השפה הרחבה יש תמונה נפרדת וסימון, כדי שהלקוח לא יפספס
const RIM = { 'long5-0': 'img/rim5.webp', 'long6-1': 'img/rim6.webp' }, RIMT = 'שפה עליונה רחבה, שונה משאר האדניות';
// גוזר מתמונת הסדרה רק את הגודל שנבחר, לפי עמודות הכפתורים שמתחתיה
async function photo(k, col) {
  if (RIM[k]) { const im = await img(RIM[k]); if (im) return { im, x: 0, w: im.width, bg: col?.h || RF.DEF.x }; }
  const b = document.querySelector(`.c button[data-k="${k}"]`), g = b?.closest('.g'), sh = g?.querySelector('.shot'); if (!sh) return null;
  const im = await img(sh.getAttribute('src')); if (!im) return null;
  const all = [...b.parentNode.children], fr = (b.parentNode.getAttribute('style').match(/[\d.]+fr/g) || []).map(parseFloat), f = fr.length === all.length ? fr : all.map(() => 1), sum = f.reduce((a, x) => a + x, 0), i = all.indexOf(b), before = f.slice(0, i).reduce((a, x) => a + x, 0) / sum, w = f[i] / sum;
  return { im, x: (1 - before - w) * im.width, w: w * im.width, bg: sh.dataset.g ? col?.h || RF.STD.h : null };
}
async function pages(o) {
  await Promise.all(['400 30px Heebo', '500 30px Heebo'].map(f => document.fonts.load(f, 'אב12'))).catch(() => {});
  const logo = await img('img/logo.webp'), items = o.i.filter(x => RF.I[x[0]] || RF.custom(String(x[0]))).slice(0, 80), out = [], total = items.reduce((a, x) => a + (+x[1] || 0), 0);
  let c, g, y;
  const text = (t, x, yy, size, col = INK, weight = 400, max) => { g.font = `${weight} ${size}px Heebo,Arial,sans-serif`; g.fillStyle = col; let s = String(t); if (max && g.measureText(s).width > max) { while (s && g.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; } g.fillText(s, x, yy); return g.measureText(s).width; };
  const rule = (yy, col = '#dcdfd9') => { g.fillStyle = col; g.fillRect(M, yy, W - 2 * M, 2); };
  const page = () => {
    c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; out.push(c);
    if (out.length > 1) { text('בקשה להצעת מחיר, המשך', W - M, 110, 30, SOFT); rule(140); y = 142; return; }
    if (logo) { const h = 210, w = h * logo.width / logo.height; g.drawImage(logo, M, 60, w, h); }
    text('בקשה להצעת מחיר', W - M, 150, 60, INK, 500); text('תאריך: ' + String(o.d || '').slice(0, 10), W - M, 205, 30, SOFT);
    y = 300; for (const [t, v] of [['שם', o.n], ['כתובת', o.p]]) if (v) { text(`${t}: ${v}`, W - M, y + 34, 34, INK, 400, W - 2 * M); y += 50; }
    y += 24; rule(y, ACT); y += 2;
  };
  const PT = /^[SBW]?[RLM]$/, more = a => Array.isArray(a) ? a.slice(0, 12).filter(p => PT.test(p)) : [];
  const wrap = (t, size, max) => { g.font = `400 ${size}px Heebo,Arial,sans-serif`; const L = ['']; for (const w of t.split(' ')) { const q = (L[L.length - 1] + ' ' + w).trim(); if (g.measureText(q).width > max && L[L.length - 1]) L.push(w); else L[L.length - 1] = q; } return L; };
  page();
  for (const [k, q, cc, f, d, nc, ex] of items) {
    const col = color(cc), t = RF.I[k].t, p = t.split(', '), name = p.filter(x => !/\d/.test(x)).join(', '), size = p.filter(x => /\d/.test(x)).join(', ') + ' ס״מ', rows = [];
    if (f === 0 || f === 1) rows.push('רגליות: ' + (f ? '4 ס״מ' : 'בלי')); if (typeof d === 'string') rows.push('ניקוז: ' + RF.where(k, PT.test(d) ? d : '', nc, more(ex)));
    const joined = rows.join('   |   '), space = W - 2 * M - 284, det = !rows.length ? [] : (g.font = '400 28px Heebo,Arial,sans-serif', g.measureText(joined).width <= space) ? [joined] : rows.flatMap(r => wrap(r, 28, space)); if (RIM[k]) det.unshift(RIMT); const h = 218 + Math.max(0, det.length - 1) * 40; if (y + h > H - 190) page();
    const ph = await photo(k, col), bw = 250, bh = 170, bx = W - M - bw, by = y + 24;
    if (ph) { const s = Math.min(bw / ph.w, bh / ph.im.height), w = ph.w * s, hh = ph.im.height * s, dx = bx + (bw - w) / 2, dy = by + (bh - hh) / 2; if (ph.bg) { g.fillStyle = ph.bg; g.fillRect(dx + 1, dy + 1, w - 2, hh - 2); } g.drawImage(ph.im, ph.x, 0, ph.w, ph.im.height, dx, dy, w, hh); }
    else if (k[0] === 'x') { // מידה מיוחדת: שרטוט ביחס הנכון
      const [l, w, hh] = k.split('-').slice(1).map(Number), s = Math.min((bw - 10) / (l + w * .5), (bh - 10) / (hh + w * .32)), L = l * s, D = w * s * .5, E = w * s * .32, HH = hh * s, X = bx + (bw - L - D) / 2, Y = by + (bh + HH + E) / 2, face = (p, shade) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = col?.h || RF.DEF.x; g.fill(); g.fillStyle = `rgba(0,0,0,${shade})`; g.fill(); g.strokeStyle = '#2f373b'; g.lineWidth = 2; g.stroke(); };
      face([[X, Y], [X + L, Y], [X + L, Y - HH], [X, Y - HH]], 0); face([[X + L, Y], [X + L + D, Y - E], [X + L + D, Y - E - HH], [X + L, Y - HH]], .22); face([[X, Y - HH], [X + L, Y - HH], [X + L + D, Y - HH - E], [X + D, Y - HH - E]], .45);
    }
    const x = bx - 34, mw = x - M - 170; text(name, x, y + 58, 34, INK, 500, mw); text(size, x, y + 100, 30, INK, 400, mw);
    if (col) { g.beginPath(); g.arc(x - 15, y + 132, 15, 0, 7); g.fillStyle = col.h; g.fill(); g.strokeStyle = '#2f373b55'; g.lineWidth = 1.5; g.stroke(); text(col.n + (RF.extra(col) ? ' (תוספת 10%)' : ' (בלי תוספת)'), x - 42, y + 142, 28, INK, 400, mw - 42); } else text(RF.STD.no, x, y + 142, 28, INK, 400, mw);
    det.forEach((l, i) => { if (l === RIMT) { g.font = '500 25px Heebo,Arial,sans-serif'; const w = g.measureText(l).width; g.fillStyle = '#f3d79a'; g.beginPath(); g.roundRect ? g.roundRect(x - w - 24, y + 155, w + 24, 38, 9) : g.rect(x - w - 24, y + 155, w + 24, 38); g.fill(); text(l, x - 12, y + 183, 25, INK, 500); } else text(l, x, y + 184 + i * 40 + (RIM[k] ? 4 : 0), 28); });
    g.textAlign = 'center'; text(q, M + 70, y + 88, 52, ACT, 500); text('יחידות', M + 70, y + 124, 24, SOFT); g.textAlign = 'right';
    y += h; rule(y); y += 2;
  }
  text(`סה״כ יחידות: ${total}`, W - M, y + 66, 38, INK, 500);
  // הערות הלקוח, עד 200 תווים
  const memo = (yy, size, fresh) => {
    const t = String(o.t || '').slice(0, 200).trim(); if (!t) return;
    g.font = `400 ${size}px Heebo,Arial,sans-serif`; const lines = [], max = W - 2 * M;
    for (const par of t.split(/\n/)) { let l = ''; for (let w of par.split(/\s+/)) { while (g.measureText(w).width > max) { let n = w.length; while (g.measureText(w.slice(0, n)).width > max) n--; if (l) lines.push(l); l = ''; lines.push(w.slice(0, n)); w = w.slice(n); } const q = (l + ' ' + w).trim(); if (g.measureText(q).width > max) { lines.push(l); l = w; } else l = q; } if (l) lines.push(l); }
    if (yy + (lines.length + 1) * size * 1.5 > H - 150) { fresh(); yy = y + 50; }
    text('הערות', W - M, yy, size + 2, INK, 500); for (const l of lines) text(l, W - M, yy += size * 1.5, size);
  };
  memo(y + 136, 30, page);
  // דף רשימה: שורות טקסט בלבד, בלי תמונות
  const plain = () => { c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.direction = 'rtl'; g.textAlign = 'right'; out.push(c); y = 120; };
  plain(); text(['רשימת פריטים', o.n, o.p, String(o.d || '').slice(0, 10)].filter(Boolean).join(', '), W - M, y, 32, INK, 500, W - 2 * M); y += 70;
  items.forEach(([k, q, cc, f, d, nc, ex], n) => {
    const col = color(cc), parts = [RF.I[k].t + ' ס״מ', ...(RIM[k] ? [RIMT] : []), RF.extra(col) ? `צבע ${col.n}, תוספת 10%` : col ? 'צבע בסיס' : RF.STD.no];
    if (f === 0 || f === 1) parts.push(f ? 'רגליות 4 ס״מ' : 'בלי רגליות'); if (typeof d === 'string') parts.push(PT.test(d) ? 'ניקוז ' + RF.where(k, d, nc, more(ex)) : 'בלי ניקוז'); parts.push('כמות: ' + q);
    g.font = '400 29px Heebo,Arial,sans-serif'; const lines = ['']; for (const w of parts.join(', ').split(' ')) { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (g.measureText(t).width > W - 2 * M - 60) lines.push(w); else lines[lines.length - 1] = t; }
    if (y + lines.length * 42 > H - 190) plain();
    text(n + 1 + '.', W - M, y, 29); for (const l of lines) { text(l, W - M - 60, y, 29); y += 42; } y += 20;
  });
  if (y > H - 170) plain(); text(`סה״כ יחידות: ${total}`, W - M, y + 14, 32, INK, 500); memo(y + 84, 29, plain);
  out.forEach((cv, i) => { g = cv.getContext('2d'); rule(H - 120); text('רופטון אדניות בע״מ', W - M, H - 72, 26, SOFT); g.textAlign = 'left'; g.direction = 'ltr'; text('052-6440846', M, H - 72, 26, SOFT); g.textAlign = 'center'; if (out.length > 1) text(`${i + 1} / ${out.length}`, W / 2, H - 72, 26, SOFT); });
  return out;
}
async function toPdf(cs) {
  const enc = new TextEncoder(), parts = [], off = []; let len = 0;
  const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; }, obj = (n, s) => { off[n] = len; put(`${n} 0 obj\n${s}\nendobj\n`); };
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (let i = 0; i < cs.length; i++) {
    const n = 3 + i * 3, j = new Uint8Array(await (await new Promise(ok => cs[i].toBlob(ok, 'image/jpeg', .9))).arrayBuffer()), s = 'q 595 0 0 842 0 0 cm /I Do Q';
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`); obj(n + 1, `<</Length ${s.length}>>\nstream\n${s}\nendstream`);
    off[n + 2] = len; put(`${n + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); put(j); put('\nendstream\nendobj\n');
  }
  const x = len, c = off.length; put(`xref\n0 ${c}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${c}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
async function show(o) {
  const me = ++run; file = null; $('ps').disabled = true; $('pg').innerHTML = '<p>מכין את הדף</p>'; if (!$('pd').open) $('pd').showModal(); document.body.style.overflow = 'hidden';
  try {
    const cs = await pages(o), b = await toPdf(cs); if (me !== run) return;
    file = new File([b], `בקשה ${[o.n, o.d].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60)}.pdf`, { type: 'application/pdf' });
    $('pg').replaceChildren(...cs.map((c, i) => { const m = new Image(); m.src = c.toDataURL('image/jpeg', .85); m.width = W; m.height = H; m.alt = `עמוד ${i + 1} של הבקשה`; return m; })); $('ps').disabled = false;
  } catch (e) { console.error(e); if (me === run) $('pg').innerHTML = '<p>הדף לא נטען. רעננו ונסו שוב.</p>'; }
}
$('ps').onclick = () => { if (!file) return; const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
$('px').onclick = () => $('pd').close();
$('pd').addEventListener('close', () => { run++; document.body.style.overflow = ''; if (location.hash.startsWith('#b=')) history.replaceState(null, '', location.pathname); });
RF.pdf = show; RF.relink();
const fromLink = () => { const m = /^#b=([\w-]+)$/.exec(location.hash); if (!m) return; try { const o = unpack(m[1]); if (!Array.isArray(o.i)) throw 0; show(o); } catch { $('pg').innerHTML = '<p>הקישור לא שלם. בקשו שישלחו אותו שוב.</p>'; $('ps').disabled = true; $('pd').showModal(); } };
addEventListener('hashchange', fromLink); fromLink();
}
