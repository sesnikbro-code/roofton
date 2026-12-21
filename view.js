// תצוגת תלת מימד. הצורה נבנית מהמידות שבשם הפריט, אין צורך בקובצי דגם.
{
const $ = i => document.getElementById(i), d3 = $('d3');
const COL = [['צבע בסיס', '#c7bfb5'], ['גרפיט', '#44484d'], ['טורקיז', '#4f8797'], ['כתום', '#c4601c'], ['טרקוטה', '#b8694a'], ['סגול אפור', '#857a80']];
let sp = null, rim, footM, partM, holeM, T, D, scene, cam, ren, ctl, body, mat, soilM, green, stoneTex, loadP, key, group = [], cur = null, sheet = false, plants = true, open = false, spin = true;
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
const load = () => loadP ||= (async () => {
  await script('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
  await script('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js');
  T = THREE; D = new T.Vector3(); setup();
})();
// מגרעת בתחתית קיימת רק ב־50×50×50 וב־70×70×60
const STEP = ['sq3-0', 'sq4-0'];
// שפה עליונה רחבה וגוף שמצטמצם כלפי מטה, רק ב־100×45×35 וב־150×45×35
const LIP = ['long5-0', 'long6-1'], LH = .052, LO = .07;
const spec = k => {
  const t = RF.I[k].t, n = w => +(t.match(new RegExp(w + ' (\\d+)')) || [])[1] / 100;
  if (t.includes('קוטר')) return { kind: 'cyl', l: n('קוטר'), w: n('קוטר'), h: n('גובה'), b: 1 };
  if (t.includes('פתח')) return { kind: 'trap', l: n('עליון'), w: n('עליון'), h: n('גובה'), b: n('תחתון') / n('עליון') };
  return { kind: t.includes('סדרה טרפזית') ? 'trough' : 'box', l: n('אורך'), w: n('רוחב'), h: n('גובה'), b: 1, stone: t.includes('גימור אבן'), step: STEP.includes(k), lip: LIP.includes(k) };
};
function speckle() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#f1f1f1'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${.3 + Math.random() * .6})`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, .5 + Math.random() * 1.3, 0, 7); g.fill(); }
  for (let i = 0; i < 110; i++) { g.fillStyle = 'rgba(60,55,50,.55)'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, .5 + Math.random() * .7, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2.2, 2.2); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
}
const lin = c => new T.Color(c).convertSRGBToLinear();
function setup() {
  ren = new T.WebGLRenderer({ canvas: $('cv'), antialias: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.localClippingEnabled = true; rim = new T.Plane(new T.Vector3(0, 1, 0), 0);
  scene = new T.Scene(); scene.background = new T.Color('#e4e3e0'); cam = new T.PerspectiveCamera(32, 1, .05, 30);
  scene.add(new T.HemisphereLight('#ffffff', '#c9c4ba', .92));
  const s = new T.DirectionalLight('#fff3e2', 1.05); s.position.set(-1.1, 3.4, 1.9); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.radius = 5; s.shadow.bias = -.0006; s.shadow.normalBias = .01; Object.assign(s.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 8 }); scene.add(s);
  const f = new T.Mesh(new T.PlaneGeometry(20, 20), new T.ShadowMaterial({ opacity: .2 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  partM = new T.MeshStandardMaterial({ color: lin('#f3f3f1'), roughness: .5 }); footM = new T.MeshStandardMaterial({ roughness: .72 }); holeM = new T.MeshStandardMaterial({ roughness: .9 }); mat = new T.MeshStandardMaterial({ map: speckle(), roughness: .72 }); soilM = new T.MeshStandardMaterial({ color: lin('#4a372a'), roughness: 1 });
  for (const n in PLANTS) new T.TextureLoader().load(PLANTS[n].s, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; leafM[n] = { mat: new T.MeshStandardMaterial({ map: t, alphaTest: .42, side: T.DoubleSide, roughness: .9, clippingPlanes: [rim], clipShadows: true }), depth: new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .42, clippingPlanes: [rim] }) }; if (open) build(); });
  ctl = new T.OrbitControls(cam, ren.domElement); ctl.enableDamping = true; ctl.enablePan = false; ctl.maxPolarAngle = 1.53; ctl.minPolarAngle = .55; ctl.addEventListener('start', () => spin = false);
  new T.TextureLoader().load('img/stone.jpg', t => { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(1.3, 2.2); t.encoding = T.sRGBEncoding; stoneTex = t; if (open) build(); }, undefined, () => {});
}
// רשת משולשים: טבעות חתך מלמטה למעלה ואז פנימה
function shell(s) {
  const cyl = s.kind === 'cyl', N = cyl ? 72 : 4, t = s.l < .45 ? .02 : .025, bl = s.lip ? s.l - LO - .07 : s.kind === 'trough' ? s.l - .04 : s.l * s.b, bw = s.lip ? s.w - LO - .05 : s.kind === 'trough' ? s.w - .05 : s.w * s.b;
  const ring = (l, w, y) => Array.from({ length: N }, (_, i) => cyl ? [l / 2 * Math.cos(i / N * 6.28319), y, -l / 2 * Math.sin(i / N * 6.28319)] : [[-l / 2, y, w / 2], [l / 2, y, w / 2], [l / 2, y, -w / 2], [-l / 2, y, -w / 2]][i]);
  const in1 = .04, R = [...(s.step ? [ring(bl - .03, bw - .03, 0), ring(bl - .03, bw - .03, .018), ring(bl, bw, .018)] : [ring(bl, bw, 0)]), ...(s.lip ? [ring(s.l - LO, s.w - LO, s.h - LH), ring(s.l, s.w, s.h - LH)] : []), ring(s.l, s.w, s.h), ring(s.l - 2 * t, s.w - 2 * t, s.h), ring(bl - 2 * t, bw - 2 * t, in1)];
  const P = [], U = [], Q = [], inner = R.length - 2, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let v = 0;
  for (let r = 0; r < R.length - 1; r++) {
    const step = Math.max(.0001, dist(R[r][0], R[r + 1][0])); let u = 0;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, a = R[r][i], b = R[r][j], c = R[r + 1][j], d = R[r + 1][i], w = dist(a, b), w2 = dist(d, c), off = cyl ? 0 : (w - w2) / 2, uu = cyl ? u : u;
      P.push(...a, ...b, ...c, ...a, ...c, ...d); U.push(uu, v, uu + w, v, uu + off + w2, v + step, uu, v, uu + off + w2, v + step, uu + off, v + step);
      if (cyl) { const sg = r >= inner ? -1 : 1, flat = R[r][0][1] === R[r + 1][0][1]; for (const p of [a, b, c, a, c, d]) { const m = Math.hypot(p[0], p[2]); Q.push(...(flat ? [0, r === inner - 1 ? 1 : -1, 0] : [sg * p[0] / m, 0, sg * p[2] / m])); } }
      u += w;
    }
    v += step;
  }
  const L = R[R.length - 1]; for (let i = 1; i < N - 1; i++) { P.push(...L[0], ...L[i], ...L[i + 1]); for (const p of [L[0], L[i], L[i + 1]]) { U.push(p[0], p[2]); if (cyl) Q.push(0, 1, 0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (cyl) g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); else g.computeVertexNormals();
  return { g, t, bl, bw };
}
// צמחייה: תמונות צמחים אמיתיות על מישורים מוצלבים, כדי שייראו מלאות מכל כיוון
const leafM = {};
function clump(name, x, y, size, turn) {
  const p = PLANTS[name], m = leafM[name], G = new T.Group(); if (!m) return G;
  for (let i = 0; i < 3; i++) {
    const g = new T.PlaneGeometry(p.w * size, p.h * size); g.translate(p.c * size * (i % 2 ? -1 : 1), p.h * size / 2 - .004, 0);
    const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0);
    const o = new T.Mesh(g, m.mat); o.customDepthMaterial = m.depth; o.userData.leaf = 1; o.castShadow = true; o.rotation.y = turn + i * Math.PI / 3; if (i % 2) o.scale.x = -1; G.add(o);
  }
  G.position.set(x, y, 0); return G;
}
function dim(a, b, off, text) {
  const G = new T.Group(), A = new T.Vector3(...a).add(new T.Vector3(...off)), B = new T.Vector3(...b).add(new T.Vector3(...off)), o = new T.Vector3(...off).multiplyScalar(.45), lm = new T.LineBasicMaterial({ color: '#2f373b' });
  for (const p of [[A, B], [A.clone().sub(o), A.clone().add(o)], [B.clone().sub(o), B.clone().add(o)]]) G.add(new T.Line(new T.BufferGeometry().setFromPoints(p), lm));
  const c = document.createElement('canvas'); c.width = 160; c.height = 80; const x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.moveTo(30, 8); x.arcTo(150, 8, 150, 72, 20); x.arcTo(150, 72, 10, 72, 20); x.arcTo(10, 72, 10, 8, 20); x.arcTo(10, 8, 150, 8, 20); x.fill(); x.fillStyle = '#2f373b'; x.font = '500 46px Heebo,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 80, 42);
  const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, sizeAttenuation: false })); s.scale.set(.07, .035, 1); s.position.copy(A).lerp(B, .5).add(o); s.renderOrder = 9; G.add(s); return G;
}
const FOOT = .04, TURN = { S: Math.PI / 2, B: Math.PI, W: -Math.PI / 2 };
let mu = null; // חלון "עוד ניקוזים": הצד הנבחר ומאיפה נפתח
// רגליות בגובה 4 ס״מ, ארבע בפינות
function feet(s, bl, bw) {
  const G = new T.Group(), g = new T.CylinderGeometry(.026, .025, FOOT, 32), r = s.kind === 'cyl' ? bl / 2 * .66 : 0;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const o = new T.Mesh(g, footM); o.position.set(a * (r || bl / 2 - .05), -FOOT / 2, b * (r || bw / 2 - .05)); o.castShadow = true; G.add(o); }
  return G;
}
// מחבר ניקוז בתחתית הדופן. ימין ושמאל לפי מי שעומד מול הפאה
function drain(s, bl, bw, d, black) {
  const y = .048, q = s.lip ? y / (s.h - LH) : y / s.h, e = s.lip ? LO : 0, small = d[0] === 'S' || d[0] === 'W', L = bl + (s.l - e - bl) * q, W = bw + (s.w - e - bw) * q, span = small ? W : L, out = (small ? L : W) / 2, x = s.kind === 'cyl' || d.endsWith('M') ? 0 : (d.endsWith('R') ? 1 : -1) * (span / 2 - Math.min(.1, span * .28)), G = new T.Group(), I = new T.Group();
  partM.color.copy(lin(black ? '#1d1e20' : '#f3f3f1')); holeM.color.copy(lin(black ? '#050506' : '#8d8e91'));
  const add = (g, z, m = partM) => { const o = new T.Mesh(g, m); o.position.z = z; o.castShadow = m === partM; o.receiveShadow = true; I.add(o); };
  const disc = (r1, r2, h) => new T.CylinderGeometry(r1, r2, h, 48).rotateX(Math.PI / 2);
  // רוזטה עגולה דקה, ועליה גוף מרובע עם פינות מעוגלות וחור עגול
  add(disc(.0212, .0212, .006), .001); add(disc(.0195, .0212, .0012), .0046);
  const a = .0142, c = .003, sh = new T.Shape(); sh.moveTo(-a + c, -a); sh.lineTo(a - c, -a); sh.quadraticCurveTo(a, -a, a, -a + c); sh.lineTo(a, a - c); sh.quadraticCurveTo(a, a, a - c, a); sh.lineTo(-a + c, a); sh.quadraticCurveTo(-a, a, -a, a - c); sh.lineTo(-a, -a + c); sh.quadraticCurveTo(-a, -a, -a + c, -a);
  sh.holes.push(new T.Path().absarc(0, 0, .0105, 0, Math.PI * 2, true)); add(new T.ExtrudeGeometry(sh, { depth: .0125, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 3, curveSegments: 32 }), .005);
  add(new T.CircleGeometry(.0112, 40), .0062, holeM);
  I.position.set(x, y, out); G.add(I); G.rotation.y = TURN[d.slice(0, -1)] || 0; return G;
}
const drop = o => o.traverse(m => { m.geometry?.dispose(); if (m.isSprite) { m.material.map.dispose(); m.material.dispose(); } });
function build() {
  if (body) { scene.remove(body); drop(body); } body = new T.Group(); 
  $('lipn').hidden = !LIP.includes(key); const s = spec(key), { g, t, bl, bw } = shell(s); mat.map = s.stone && stoneTex ? stoneTex : (mat.user ||= mat.map); mat.color.set(cur.h); mat.color.convertSRGBToLinear(); mat.needsUpdate = true;
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; body.add(m);
  const x = RF.ext(key), dr = RF.fix(key, x.d); if (x.f) { footM.color.copy(mat.color); body.add(feet(s, bl, bw)); body.position.y = FOOT; }
  rim.constant = -(s.h + (x.f ? FOOT : 0) - .001); // עלים לא יורדים מתחת לשפה, אחרת הם חוצים את הדופן
  for (const p of RF.pts(key, x.d, x.e)) body.add(drain(s, bl, bw, p, x.n === 'b'));
  if (plants) {
    const y = s.h - .016, q = y / s.h, sl = bl + (s.l - bl) * q - 2 * t + .004, sw = bw + (s.w - bw) * q - 2 * t + .004, so = new T.Mesh(s.kind === 'cyl' ? new T.CircleGeometry(sl / 2, 60) : new T.PlaneGeometry(sl, sw), soilM); so.rotation.x = -Math.PI / 2; so.position.y = y; so.receiveShadow = true; body.add(so);
    const pl = key[0] === 'x' ? ['bushA', 'olive', 'fern', 'succ', 'bushB'] : PLAN3[key.split('-')[0]]?.[group.indexOf(key)] || ['bushA'], wide = s.l > s.w * 1.35, z = wide ? Math.min(s.w * 1.45, .52) : sl * .97, c = wide ? Math.max(2, Math.round(s.l / (z * .78))) : 1;
    for (let i = 0; i < c; i++) body.add(clump(pl[i % pl.length], wide ? (i - (c - 1) / 2) * (sl - z * .8) / (c - 1) : 0, y, z * (wide && pl[i % pl.length] === 'olive' ? 1.15 : 1), i * .7 + .2));
  }
  const cm = v => String(Math.round(v * 100)), k = .05;
  if (s.kind === 'cyl') body.add(dim([-s.l / 2, 0, s.l / 2], [s.l / 2, 0, s.l / 2], [0, 0, k], cm(s.l)), dim([-s.l / 2, 0, 0], [-s.l / 2, s.h, 0], [-k, 0, 0], cm(s.h)));
  else { body.add(s.kind === 'trap' ? dim([-s.l / 2, s.h, s.w / 2], [s.l / 2, s.h, s.w / 2], [0, 0, k], cm(s.l)) : dim([-s.l / 2, 0, s.w / 2], [s.l / 2, 0, s.w / 2], [0, 0, k], cm(s.l)), dim([-s.l / 2, 0, s.w / 2], [-s.l / 2, s.h, s.w / 2], [-k, 0, 0], cm(s.h))); body.add(s.kind === 'trap' ? dim([-bl / 2, 0, bw / 2], [bl / 2, 0, bw / 2], [0, 0, k], cm(bl)) : dim([s.l / 2, 0, s.w / 2], [s.l / 2, 0, -s.w / 2], [k, 0, 0], cm(s.w))); }
  scene.add(body); ren.shadowMap.needsUpdate = true; ctl.target.y = s.h * .5;
  $('v-t').textContent = RF.I[key].t; $('v-s').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === key)); label(); $('v-s').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('v-c').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', cur.n === COL[i][0])); $('v-n').textContent = (!cur.n ? RF.STD.no + '.' : RF.extra(cur) ? `גוון: ${cur.n}, תוספת 10% למחיר האדנית.` : 'צבע בסיס, ללא RAL ובלי תוספת.') + ' במסכים שונים הגוון נראה מעט אחרת.'; $('v-p').setAttribute('aria-pressed', plants);
  const sh = RF.shape(key); $('v-f').setAttribute('aria-pressed', !!x.f); $('v-d').setAttribute('aria-pressed', !!dr); $('v-e').hidden = !dr; $('v-r').hidden = sh === 'cyl'; $('v-k').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === (x.n || 'w'))); $('v-b').hidden = sh !== 'rect';
  const many = RF.multi(key, x.d, x.e), np = RF.pts(key, x.d, x.e).length; if (many) $('v-b').hidden = $('v-r').hidden = true;
  $('v-g').innerHTML = np > 1 ? `${np} ניקוזים, עריכה<small>נוספים בתוספת תשלום</small>` : many ? 'עריכת ניקוזים' : '+ עוד ניקוזים<small>בתוספת תשלום</small>'; if (mu) panel();
  $('v-n').classList.toggle('hint', !!dr && sh !== 'cyl');
  if (dr) { $('v-b').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === (dr[0] === 'S' ? 'S' : ''))); $('v-r').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === dr.slice(-1))); if (sh !== 'cyl' && !many) $('v-n').textContent = (cur.n ? '' : RF.STD.no + '. ') + 'ימין ושמאל הם כשעומדים מול הפאה עם הניקוז.'; }
}
const label = () => $('v-a').textContent = 'בחירת כמות';
// מרחק המצלמה לפי גודל הדגם
const reach = L => { const r = Math.max(...L.map(s => Math.hypot(s.l, s.w, s.h * 1.5) / 2)), asp = $('cv').clientWidth / $('cv').clientHeight; return r / Math.sin(.28) / Math.min(1, asp) * 1.16; };
function frame() {
  if (!open) return; requestAnimationFrame(frame);
  const c = $('cv'), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.floor(w * ren.getPixelRatio()) || c.height !== Math.floor(h * ren.getPixelRatio())) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  if (sheet) cam.setViewOffset(w, h, 0, h * .18, w, h); else if (cam.view?.enabled) cam.clearViewOffset(); body?.traverse(o => { if (o.userData.leaf) { o.getWorldDirection(D); o.visible = Math.abs(D.x * cam.position.x + D.z * cam.position.z) > .3 * Math.hypot(cam.position.x, cam.position.z); } }); ctl.autoRotate = spin; ctl.autoRotateSpeed = 1.1; ctl.update(); ren.render(scene, cam);
}
async function show(k, only) {
  mu = only ? { side: RF.pts(k, RF.ext(k).d)[0]?.slice(0, -1) || '', list: true } : null; d3.classList.toggle('mu', !!mu); sp = k === 'x' ? Z : null; $('v-z').hidden = !sp; d3.classList.toggle('cu', !!sp); const box = sp ? { children: [] } : document.querySelector(`.c button[data-k="${k}"]`)?.parentNode || { children: [] }; group = sp ? ['x'] : [...box.children].map(b => b.dataset.k); if (!group.length) group = [k]; key = k; cur = sp ? sp.c || { n: '', h: RF.DEF.x } : RF.cur(k); if (sp) size();
  $('v-s').innerHTML = [...box.children].map(b => `<button data-v="${b.dataset.k}">${[...b.querySelectorAll('span')].map(x => `<span>${x.textContent}</span>`).join('')}</button>`).join('');
  $('v-w').hidden = false; $('v-w').textContent = 'טוען את המודל'; $('v-t').textContent = RF.I[k].t; d3.showModal(); document.body.style.overflow = 'hidden';
  try { await load(); } catch (e) { loadP = null; $('v-w').textContent = 'התצוגה לא נטענה. בדקו את החיבור ונסו שוב.'; return; }
  if (!d3.open) return; $('v-w').hidden = true; spin = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dd = reach(group.map(spec)) * (sp ? .86 : 1); ctl.minDistance = dd * .35; ctl.maxDistance = dd * 1.6; ctl.target.set(0, .2, 0); cam.position.set(dd * .42, dd * .36, dd * .83); if (mu) turn(); build(); if (!open) { open = true; frame(); }
}
RF.show = k => show(k); RF.more = k => show(k, true);
const turn = () => { spin = false; const r = Math.hypot(cam.position.x, cam.position.z), a = (TURN[mu.side] || 0) + .34; cam.position.x = r * Math.sin(a); cam.position.z = r * Math.cos(a); };
const ORD = ['', 'S', 'B', 'W'];
function panel() {
  const x = RF.ext(key), P = RF.pts(key, x.d, x.e), cyl = RF.shape(key) === 'cyl', n = P.length;
  $('v-t').textContent = 'מיקום הניקוזים. ' + RF.I[key].t; $('q-t').textContent = cyl ? 'איפה לשים ניקוז? אפשר לסמן כמה' : 'באיזה צד?'; $('q-s').classList.toggle('qc', cyl); $('q-l').hidden = $('q-p').hidden = cyl; $('q-p').style.display = cyl ? 'none' : '';
  $('q-s').innerHTML = ORD.map(s => { const c = P.filter(p => p.slice(0, -1) === s).length; return `<button data-s="${s}" aria-pressed="${cyl ? !!c : s === mu.side}">${RF.SIDE[s]}${cyl ? '' : `<span>${c || 'בלי'}</span>`}</button>`; }).join('');
  $('q-l').textContent = `ניקוזים בצד ה${RF.SIDE[mu.side]}, אפשר לסמן כמה`; $('q-p').innerHTML = Object.entries(RF.POS).map(([p, t]) => `<button data-p="${p}" aria-pressed="${P.includes(mu.side + p)}">${t}</button>`).join('');
  $('q-k').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === (x.n || 'w'))); $('q-a').textContent = n > 1 ? `סיום, ${n} ניקוזים` : n ? 'סיום, ניקוז אחד' : 'סיום, בלי ניקוז';
}
const flip = p => { const x = RF.ext(key), P = RF.pts(key, x.d, x.e), L = (P.includes(p) ? P.filter(q => q !== p) : [...P, p]).sort((a, b) => ORD.indexOf(a.slice(0, -1)) - ORD.indexOf(b.slice(0, -1)) || 'RML'.indexOf(a.slice(-1)) - 'RML'.indexOf(b.slice(-1))); RF.setExt(key, { d: L[0] || '', e: L.slice(1) }); build(); };
$('v-g').onclick = () => { if (!T) return; mu = { side: RF.fix(key, RF.ext(key).d).slice(0, -1), list: false }; d3.classList.add('mu'); turn(); build(); $('q-s').querySelector('[aria-pressed=true]')?.focus(); };
$('q-s').onclick = e => { const b = e.target.closest('button'); if (!b || !T) return; mu.side = b.dataset.s; turn(); if (RF.shape(key) === 'cyl') flip(mu.side + 'M'); else build(); $('q-s').querySelector(`[data-s="${mu.side}"]`).focus(); };
$('q-p').onclick = e => { const b = e.target.closest('button'); if (!b || !T) return; const p = b.dataset.p; flip(mu.side + p); $('q-p').querySelector(`[data-p="${p}"]`).focus(); };
$('q-k').onclick = e => { const b = e.target.closest('button'); if (b && T) { RF.setExt(key, { n: b.dataset.n }); build(); } };
$('q-a').onclick = () => { if (mu.list) return d3.close(); mu = null; d3.classList.remove('mu'); build(); };
d3.addEventListener('close', () => { open = false; document.body.style.overflow = ''; });
$('v-x').onclick = () => d3.close();
$('v-s').onclick = e => { const b = e.target.closest('button'); if (b && T) { const x = RF.ext(key); key = b.dataset.v; if (!Object.keys(RF.ext(key)).length && Object.keys(x).length) RF.setExt(key, x); build(); } };
$('v-f').onclick = () => { if (T) { RF.setExt(key, { f: RF.ext(key).f ? 0 : 1 }); build(); } };
// מסובב את המצלמה כך שהניקוז ייראה
const put = d => { RF.setExt(key, { d, e: [] }); if (d) { spin = false; const f = RF.fix(key, d), small = f[0] === 'S', r = Math.hypot(cam.position.x, cam.position.z), a = (small ? Math.PI / 2 : 0) + (RF.shape(key) === 'cyl' ? 0 : f.endsWith('M') ? .3 : f.endsWith('R') ? .42 : -.42); cam.position.x = r * Math.sin(a); cam.position.z = r * Math.cos(a); } build(); };
$('v-d').onclick = () => { if (T) put(RF.ext(key).d ? '' : 'R'); };
$('v-b').onclick = e => { const b = e.target.closest('button'); if (b && T) put(b.dataset.b + RF.ext(key).d.slice(-1)); };
$('v-k').onclick = e => { const b = e.target.closest('button'); if (b && T) { RF.setExt(key, { n: b.dataset.n }); build(); } };
$('v-r').onclick = e => { const b = e.target.closest('button'); if (b && T) put((RF.ext(key).d[0] === 'S' ? 'S' : '') + b.dataset.r); };
$('v-c').innerHTML = COL.map((c, i) => `<button data-i="${i}" aria-label="${c[0]}" title="${c[0]}" style="background:${c[1]}"></button>`).join('');
$('v-c').onclick = e => { const b = e.target.closest('button'); if (b && T) { use({ n: COL[b.dataset.i][0], h: COL[b.dataset.i][1] }); } };
const use = c => { if (sp) { sp.c = c; cur = c || { n: '', h: RF.DEF.x }; } else { RF.paint(key, c); cur = c || RF.cur(key); } build(); };
// מידה מיוחדת. כאן משנים את הגבולות: מינימום ומקסימום בס״מ
const LIM = { l: [30, 240], w: [15, 100], h: [15, 90] }, Z = { l: 160, w: 40, h: 50, q: false, c: null };
const size = () => {
  const m = Z.q ? LIM.w[1] : LIM.l[1]; Z.l = Math.max(LIM.l[0], Math.min(m, Z.l)); if (Z.q) Z.w = Z.l; const mw = Math.min(LIM.w[1], Z.l); Z.w = Math.max(LIM.w[0], Math.min(mw, Z.w));
  for (const [i, a, b] of [['l', LIM.l[0], m], ['w', LIM.w[0], mw], ['h', ...LIM.h]]) for (const e of [$('z' + i), $('z' + i + 'n')]) { e.min = a; e.max = b; if (e !== document.activeElement || e.type === 'range') e.value = Z[i]; }
  $('zww').hidden = Z.q; $('zlt').textContent = Z.q ? 'צלע' : 'אורך'; $('zs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.q === '1') === Z.q));
  RF.I.x = { t: `אדנית במידה מיוחדת, אורך ${Z.l}, רוחב ${Z.w}, גובה ${Z.h}` };
};
let zf = 0;
const resize = () => { size(); if (!zf) zf = requestAnimationFrame(() => { zf = 0; if (!T || !open) return; const dd = reach([spec('x')]) * .86, v = cam.position.clone().sub(ctl.target).setLength(dd); build(); cam.position.copy(ctl.target).add(v); ctl.minDistance = dd * .35; ctl.maxDistance = dd * 1.6; }); };
for (const i of ['l', 'w', 'h']) {
  $('z' + i).addEventListener('input', e => { Z[i] = +e.target.value; resize(); });
  $('z' + i + 'n').addEventListener('input', e => { const v = Math.round(+e.target.value); if (v >= +e.target.min && v <= +e.target.max) { Z[i] = v; resize(); } });
  $('z' + i + 'n').addEventListener('change', e => { const v = Math.round(+e.target.value); if (v) Z[i] = Math.max(+e.target.min, Math.min(+e.target.max, v)); e.target.value = Z[i]; resize(); e.target.value = Z[i]; });
  $('z' + i + 'n').addEventListener('focus', e => e.target.select());
}
$('zs').onclick = e => { const b = e.target.closest('button'); if (b && Z.q !== (b.dataset.q === '1')) { Z.q = !Z.q; if (Z.q) { Z.rl = Z.l; Z.l = Z.w; } else Z.l = Math.max(Z.rl || 160, Z.l); resize(); } };
$('spb').onclick = () => show('x');
RF.size = (l, w, h) => { Object.assign(Z, { l, w, h, q: l === w }); show('x'); };
$('v-m').onclick = () => { if (!T) return; sheet = true; const c0 = cur, u = RF.snap(); pickColor(cur, c => use(c), { done: () => sheet = false, undo: () => { u(); cur = c0; build(); } }); };
$('v-p').onclick = () => { plants = !plants; if (T) build(); };
$('v-a').onclick = () => { if (!sp) return RF.add(key, cur); const k = `x-${Z.l}-${Z.w}-${Z.h}`; RF.custom(k); RF.setExt(k, RF.ext('x')); RF.add(k, cur); };
document.querySelectorAll('[data-3d]').forEach(b => b.onclick = () => { const a = [...b.closest('.g').querySelectorAll('.c button')]; show((a.find(x => x.getAttribute('aria-pressed') === 'true') || a[0]).dataset.k); });
}
