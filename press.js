// כפתור משלוח הקטלוג: שוקע ברגע הנגיעה, ורק כשעוזבים אותו נפתח הוואטסאפ. אם מחליקים את האצבע החוצה, לא קורה כלום
{
let el = null, t0 = 0, id = null;
const hit = e => e.target.closest?.('#inv,.iv'), drop = () => { el?.classList.remove('dn'); el = null; };
const inside = e => { const r = el.getBoundingClientRect(); return e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; };
const go = a => setTimeout(() => { a.classList.remove('dn'); setTimeout(() => window.open(a.href, '_blank', 'noopener'), 130); }, Math.max(0, 120 - (performance.now() - t0)));
addEventListener('pointerdown', e => { const a = hit(e); if (!a || e.button) return; el = a; id = e.pointerId; t0 = performance.now(); a.classList.add('dn'); });
addEventListener('pointermove', e => { if (el && e.pointerId === id) el.classList.toggle('dn', inside(e)); });
addEventListener('pointerup', e => { if (!el || e.pointerId !== id) return; const a = el, ok = inside(e); el = null; if (ok) go(a); else a.classList.remove('dn'); });
addEventListener('pointercancel', drop);
addEventListener('click', e => { const a = hit(e); if (!a) return; e.preventDefault(); if (!e.detail && !e.pointerType) window.open(a.href, '_blank', 'noopener'); });
for (const n of ['contextmenu', 'dragstart']) addEventListener(n, e => { if (hit(e)) e.preventDefault(); });
}
