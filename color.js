// בורר צבעים: גלגלת RAL וחיפוש לפי מספר או שם
{
const $ = i => document.getElementById(i), cp = $('cp'), ROW = 46;
let cb = null, start, chosen, undo, base, shown = null, list = RAL, at = -1, live = false, timer;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const obj = r => ({ n: `RAL ${r[0]} ${r[1]}`, h: r[3] });
const fill = () => { $('wh').innerHTML = list.length ? list.map((r, i) => `<div role="option" id="o${i}" data-i="${i}"><i style="background:${r[3]}"></i><b dir="ltr">RAL ${r[0]}</b><span>${esc(r[1])}</span></div>`).join('') : '<p>לא נמצא גוון כזה. בדקו את המספר.</p>'; at = -1; };
const mark = i => { $('wh').querySelector('.on')?.classList.remove('on'); at = i; const e = $('o' + i); if (e) { e.classList.add('on'); $('wh').setAttribute('aria-activedescendant', 'o' + i); } };
const view = h => { if (shown) $('cv2').querySelector('img').style.background = h; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), near = h => { const a = rgb(h); let b = 0, m = 1e9; RAL.forEach((r, i) => { const x = rgb(r[3]), d = x.reduce((s, v, j) => s + (v - a[j]) ** 2, 0); if (d < m) { m = d; b = i; } }); return b; };
const base0 = () => $('cr').setAttribute('aria-pressed', !RF.extra(chosen === undefined ? start : chosen));
const pick = c => { chosen = c; base0(); view(c.h); $('now').innerHTML = `<i style="background:${esc(c.h)}"></i>${esc(c.n.replace(/ \(#.*$/, ''))}`; cb?.(c); };
const go = (i, smooth) => $('wh').scrollTo({ top: i * ROW, behavior: smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto' });
$('wh').addEventListener('scroll', () => { const i = Math.max(0, Math.min(list.length - 1, Math.round($('wh').scrollTop / ROW))); if (i !== at && list.length) { mark(i); if (live) { clearTimeout(timer); timer = setTimeout(() => list[i] && pick(obj(list[i])), 70); } } });
for (const e of ['pointerdown', 'touchstart', 'wheel']) $('wh').addEventListener(e, () => live = true, { passive: true });
$('wh').addEventListener('click', e => { const o = e.target.closest('[data-i]'); if (!o) return; live = true; const i = +o.dataset.i; go(i, true); mark(i); pick(obj(list[i])); });
$('wh').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }[e.key]; if (d && list.length) { e.preventDefault(); live = true; const i = Math.max(0, Math.min(list.length - 1, at + d)); go(i); mark(i); pick(obj(list[i])); } });
$('rq').addEventListener('input', () => {
  const q = $('rq').value.toLowerCase().replace(/ral|ראל/g, ' ').replace(/['׳]/g, '׳').trim(), w = q.split(/\s+/).filter(Boolean); live = false;
  list = w.length ? RAL.filter(r => { const t = (r[0] + ' ' + r[1] + ' ' + r[2]).toLowerCase(); return w.every(x => t.includes(x)); }) : RAL;
  fill(); go(0); if (!w.length) find(); else if (list.length) mark(0); if (w.length && list.length === 1) pick(obj(list[0]));

});
// מניפת טמבור: רושמים מספר או שם. אין לנו את הגוון עצמו, לכן התמונה נשארת בצבע הבסיס
const TM = 'מניפת טמבור ', isT = c => !!c?.n?.startsWith(TM), tam = (on, v = '') => { $('tml').hidden = !on; $('p1').classList.toggle('tm', on); $('tmb').setAttribute('aria-expanded', on); $('tml').classList.remove('er'); $('tmi').value = v; };
$('tmb').onclick = () => { const on = $('tml').hidden; tam(on); if (on) $('tmi').focus(); else { if (isT(chosen)) pick({ ...RF.STD }); find(); } };
$('tmi').addEventListener('input', () => { const v = $('tmi').value.trim().replace(/\s+/g, ' '); $('tml').classList.remove('er'); $('tms').textContent = 'הגוון לא מוצג בתמונה. נכין לפי מה שרשמתם, בתוספת 10%.'; pick(v ? { n: TM + v, h: RF.STD.h } : { ...RF.STD }); });
$('tmi').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('cx').onclick(); } });
const find = () => { const h = chosen?.h || start?.h || base || '#373f43', n = (chosen || start)?.n || ''; let i = RAL.findIndex(r => n === obj(r).n); if (i < 0 && RAL.length) i = near(h); if (i >= 0) { go(i); mark(i); } };
// בחירה בלי לגעת בגוונים משאירה את הצבע הקודם, או את צבע הבסיס
$('cx').onclick = () => { if (!$('tml').hidden && !$('tmi').value.trim()) { $('tml').classList.add('er'); $('tms').textContent = 'רשמו את מספר הגוון, או לחצו שוב על "מניפת טמבור" כדי לבטל.'; $('tmi').focus(); return; } if (chosen === undefined) pick(start?.n ? start : { ...RF.STD }); cp.close(); };
const back = () => { undo?.(); cp.close(); };
$('cq').onclick = back; cp.addEventListener('cancel', e => { e.preventDefault(); back(); });
$('cr').onclick = () => { tam(false); pick({ ...RF.STD }); };
cp.addEventListener('click', e => { if (e.target === cp) cp.close(); });
let after; cp.addEventListener('close', () => { cb = null; after?.(); after = null; });
// cur: הצבע הנוכחי, fn: נקראת בכל שינוי, all: להציג אפשרות לכל הקטלוג
self.pickColor = (cur, fn, { all = false, done, undo: u, show } = {}) => {
  chosen = undefined; undo = u; shown = show || null; base = show?.h; cp.classList.toggle('full', !!show); $('cv2').hidden = !show;
  if (show) { const im = $('cv2').querySelector('img'); im.src = show.src; im.alt = show.alt; im.style.background = cur?.h || base; $('cv2').querySelector('figcaption').textContent = show.t; }
  cb = null; start = cur; $('ca').hidden = !all; $('cb').checked = false; list = RAL; $('rq').value = ''; fill(); $('now').innerHTML = cur?.n ? `<i style="background:${esc(cur.h)}"></i>${esc(cur.n.replace(/ \(#.*$/, ''))}` : `<i style="background:${RF.STD.h}"></i>${RF.STD.no}`; base0(); if (!RF.extra(cur)) view(RF.STD.h);
  tam(isT(cur), isT(cur) ? cur.n.slice(TM.length) : ''); $('tms').textContent = 'הגוון לא מוצג בתמונה. נכין לפי מה שרשמתם, בתוספת 10%.'; cp.showModal(); find(); cb = c => fn(c, $('cb').checked); after = done;
};
$('cb').addEventListener('change', () => { if (at >= 0 && $('cb').checked && $('now').querySelector('i')) cb?.(self.lastColor); });
}
