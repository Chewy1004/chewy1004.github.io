{
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const STOPS = [['home', 'Café'], ['about', 'About me'], ['stop-hunt', 'Bug hunt'], ['stop-work', 'Sample work'], ['stop-experience', 'Experience'], ['stop-tools', 'Tools'], ['contact', 'Contact']], LAST = STOPS.length - 2;

/* ---------- page controls that work without 3D ---------- */
root.classList.add('js');
// The title: letters tumble in, kittens peek over some of them, Q has cat ears and a ladybug dots the i.
const COATS = { 1: ['#ffb05e', '#ec8436', '#ffe9cc'], 5: ['#b49ad4', '#8f74b8', '#efe6f8'], 13: ['#fff1dc', '#efcb9c', '#fffaf2'], 17: ['#b5bdc9', '#818b9c', '#eef1f5'] };
const letter = (c, i) => {
  const k = COATS[i], extra = k ? `<span class="pk"><svg viewBox="0 0 220 180"><use href="#head" width="220" height="180" style="--c:${k[0]};--c2:${k[1]};--c3:${k[2]}"/></svg></span>`
    : c === 'Q' ? '<svg class="ears" viewBox="0 0 60 22"><g><path d="M5 21L8 3q1-2 3 0l13 13z" fill="#f7a061" stroke="#5a3425" stroke-width="3" stroke-linejoin="round"/></g><g><path d="M55 21L52 3q-1-2-3 0L36 16z" fill="#f7a061" stroke="#5a3425" stroke-width="3" stroke-linejoin="round"/></g></svg>'
      : c === 'i' ? '<svg class="dotbug" viewBox="0 0 60 44"><use href="#bug" width="60" height="44"/></svg>' : '';
  return `<i style="--i:${i}">${c === 'i' ? '\u0131' : c}${extra}</i>`;
};
$('role').innerHTML = '<span class="sr">Software QA Engineer</span><span aria-hidden="true">' + [...'Software QA Engineer'].map((c, i) => c === ' ' ? ' ' : letter(c, i)).join('') + '</span>';
const stamp = (x, y, icon) => { if (calm) return; const e = document.createElement('div'); e.className = 'stamp'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = `<svg viewBox="0 0 32 32"><use href="#${icon}"/></svg>`; e.onanimationend = () => e.remove(); document.body.append(e); };
addEventListener('pointerdown', e => { if (!(e.target.closest && e.target.closest('input'))) stamp(e.clientX, e.clientY, 'bean'); });
const jelly = el => calm || el.animate([{ transform: 'none' }, { transform: 'scale(1.250,.7)' }, { transform: 'translateY(-.32em) rotate(-8deg) scale(.88,1.180)' }, { transform: 'scale(1.140,.86)' }, { transform: 'scale(.96,1.050)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
document.querySelectorAll('.r i').forEach(el => { el.onpointerenter = () => { jelly(el); const b = el.querySelector('.dotbug'); if (b && !calm) { b.classList.add('fly'); b.onanimationend = () => b.classList.remove('fly'); } }; });
const kits = [...document.querySelectorAll('.pk')]; let lastKit = -1;
kits.forEach(k => k.onpointerdown = e => { k.classList.remove('peek'); stamp(e.clientX, e.clientY - 26, 'heart'); });
if (calm) kits[1].classList.add('peek'); else setInterval(() => {
  if (document.hidden || cur !== 0 || tray || root.dataset.enter === 'wait') return;
  let n; do n = Math.floor(Math.random() * kits.length); while (n === lastKit); lastKit = n;
  kits[n].classList.add('peek'); jelly(kits[n].parentElement); setTimeout(() => kits[n].classList.remove('peek'), 2100);
}, 2500);
$('menu3').innerHTML = STOPS.slice(1).map(([id, n]) => `<a href="#${id}">${n}</a>`).join('');
$('pips').innerHTML = STOPS.map(([, n], i) => `<button data-i="${i}" aria-label="Go to ${n}"><i></i></button>`).join('');
const cards = STOPS.map(([id]) => document.querySelector('#' + id + ' .card'));
// Stop positions are measured once, not on every frame. On phones the address bar sliding
// in and out also fires resize; that changes nothing here, so it is ignored.
const phone = matchMedia('(pointer:coarse)').matches;
let stops = null, seenW = innerWidth, seenH = innerHeight;
const realResize = () => { if (phone && innerWidth === seenW && Math.abs(innerHeight - seenH) < 150) return false; seenW = innerWidth; seenH = innerHeight; return true; };
const stopY = i => (stops = stops || STOPS.map(([id]) => { const e = $(id); return e.offsetTop + e.offsetHeight / 2 - seenH / 2; }))[i];
addEventListener('resize', () => { if (realResize()) stops = null; }); new ResizeObserver(() => { stops = null; }).observe(document.body);
const go = i => scrollTo({ top: stopY(i), behavior: calm ? 'auto' : 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), d = e.target.closest('.pips [data-i]');
  if (a && 'open' in a.dataset) { e.preventDefault(); openTray(a.hash.slice(1)); }
  else if (a) { e.preventDefault(); menu(false); go(STOPS.findIndex(s => '#' + s[0] === a.getAttribute('href'))); }
  if (d) go(+d.dataset.i);
});
let toastT; const toast = m => { $('tip').textContent = m; $('tip').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('tip').classList.remove('on'), 2600); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('addr').textContent); toast('Address copied'); } catch { getSelection().selectAllChildren($('addr')); toast('Address selected, copy it from here'); } };
const scrollStop = () => {
  const y = scrollY; let i = 0; while (i < LAST && y > stopY(i + 1)) i++;
  const a = stopY(i), b = stopY(i + 1), f = clamp((y - a) / (b - a || 1)), g = clamp((f - .18) / .64);
  return i + g * g * (3 - 2 * g);
};
let cur = -1; const mark = p => {
  const n = Math.round(p); if (n === cur) return; cur = n;
  cards.forEach((c, i) => c && c.classList.toggle('on', i === n));
  document.querySelectorAll('.pips button').forEach((b, i) => b.classList.toggle('on', i === n));
  document.querySelectorAll('#menu3 a').forEach((b, i) => b.classList.toggle('on', i + 1 === n));
  document.body.classList.toggle('at0', n === 0);
};
let night = +(root.dataset.mode === 'dark'); const showNight = () => { $('mode').setAttribute('aria-pressed', !!night); $('mode').firstElementChild.firstElementChild.setAttribute('href', night ? '#sun' : '#moon'); }; showNight();
const menu = on => { $('menu3').classList.toggle('open', on); $('burger').setAttribute('aria-expanded', on); };
$('burger').onclick = () => menu(!$('menu3').classList.contains('open')); addEventListener('pointerdown', e => e.target.closest('nav') || menu(false));

/* ---------- the tray: full sections open over the café, on this page ---------- */
const FULL = [['hunt', 'Bug hunt'], ['work', 'Sample work'], ['experience', 'Experience'], ['tools', 'Tools']];
let tray = '', back = null, trayAt = 0; const behind = [document.querySelector('main'), document.querySelector('nav'), document.querySelector('.hud'), $('pips')];
const PART = { tests: 'work', api: 'work' }; // older links to these two still work
const toPart = (id, smooth) => $(id).scrollIntoView({ block: 'start', behavior: smooth && !calm ? 'smooth' : 'instant' });
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) toPart(b.dataset.to, true); };
function openTray(to) {
  const id = PART[to] || to;
  const n = FULL.findIndex(f => f[0] === id); if (n < 0) return;
  if (!tray) back = document.activeElement;
  if (location.hash !== '#' + to) history.pushState(null, '', '#' + id);
  tray = id; trayAt = performance.now(); FULL.forEach(([f]) => $(f).hidden = f !== id);
  $('tt').textContent = FULL[n][1]; $('nextup').textContent = id === 'hunt' ? 'See how I would test it' : FULL[n + 1] ? 'Next: ' + FULL[n + 1][1] : 'Next: Contact';
  $('nextup').onclick = () => { if (FULL[n + 1]) openTray(FULL[n + 1][0]); else { shut(); go(STOPS.length - 1); } };
  root.dataset.tray = ''; behind.forEach(e => e.inert = true); $('tb3').scrollTop = 0; $('tb3').focus({ preventScroll: true });
  scrollTo({ top: stopY(STOPS.findIndex(s => s[0] === 'stop-' + id)), behavior: 'instant' });
  if (to === 'api') toPart('api');
  showUp();
}
function hideTray() { if (!tray) return; tray = ''; delete root.dataset.tray; behind.forEach(e => e.inert = false); $('toast').classList.remove('show'); if (back && back.isConnected) back.focus({ preventScroll: true }); showUp(); }
function shut() { history.replaceState(null, '', '#tour'); hideTray(); }
const route = () => { const to = location.hash.slice(1), id = PART[to] || to; if (FULL.some(f => f[0] === id)) { if (tray !== id) openTray(to); } else hideTray(); };
const showUp = () => $('up').classList.toggle('show', tray ? $('tb3').scrollTop > 400 : scrollY > innerHeight * .5);
addEventListener('scroll', showUp, { passive: true }); $('tb3').addEventListener('scroll', showUp, { passive: true });
$('up').onclick = () => { if (tray) $('tb3').scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); else go(0); };
$('shut').onclick = shut; $('scrim').onclick = shut; addEventListener('popstate', route); addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (tray && !$('report').open) shut(); menu(false); });
$('mode').onclick = () => { night = 1 - night; root.dataset.mode = night ? 'dark' : 'light'; showNight(); try { localStorage.setItem('theme', root.dataset.mode); } catch { } };
$('close').onclick = () => $('win').close();
addEventListener('scroll', () => mark(scrollStop()), { passive: true }); mark(scrollStop()); route();

function world() {
  const T = THREE, INK = '#5a3425';
  const canvas = $('world'), R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = phone ? T.PCFShadowMap : T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .5, 120);
  const col = c => new T.Color(c).convertSRGBToLinear();
  scene.fog = new T.Fog(col('#ffe9cd'), 26, 62);
  const hemi = new T.HemisphereLight(col('#fffaf0'), col('#f0b98a'), .82), sun = new T.DirectionalLight(col('#fff0d6'), .62), lamp = new T.PointLight(col('#ffb45e'), 0, 14);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  lamp.position.set(0, 3.4, 1.6); scene.add(hemi, sun, sun.target, lamp);

  /* ---------- toon kit: many parts baked into one mesh plus one ink outline ---------- */
  const ramp = new T.DataTexture(new Uint8Array([165, 165, 215, 255]), 4, 1, T.LuminanceFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  const toon = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), inkMat = new T.MeshBasicMaterial({ color: col(INK), side: T.BackSide });
  const glow = new T.MeshBasicMaterial({ vertexColors: true });
  const kit = () => {
    const P = [], N = [], C = [], O = [];
    // Share identical corners between triangles: same picture, far fewer points to process.
    const shared = (g, n) => {
      const names = Object.keys(g.attributes), src = names.map(k => g.attributes[k].array), out = names.map(() => []), seen = new Map(), idx = new Uint32Array(n); let next = 0;
      for (let i = 0; i < n; i++) {
        let key = ''; for (const a of src) key += Math.round(a[i * 3] * 1e4) + ',' + Math.round(a[i * 3 + 1] * 1e4) + ',' + Math.round(a[i * 3 + 2] * 1e4) + ';';
        let at = seen.get(key); if (at === undefined) { seen.set(key, at = next++); src.forEach((a, j) => out[j].push(a[i * 3], a[i * 3 + 1], a[i * 3 + 2])); }
        idx[i] = at;
      }
      names.forEach((k, j) => g.setAttribute(k, new T.Float32BufferAttribute(out[j], 3))); g.setIndex(new T.BufferAttribute(next < 65536 ? new Uint16Array(idx) : idx, 1)); return g;
    };
    const k = {
      add(g, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = .045) {
        g = g.index ? g.toNonIndexed() : g;
        const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
        const nm = new T.Matrix3().getNormalMatrix(m), c = col(color), a = g.attributes.position, b = g.attributes.normal, pts = [], sum = {}, v = new T.Vector3();
        for (let i = 0; i < a.count; i++) {
          v.fromBufferAttribute(a, i).applyMatrix4(m); const n = new T.Vector3().fromBufferAttribute(b, i).applyMatrix3(nm).normalize();
          const key = v.x.toFixed(3) + v.y.toFixed(3) + v.z.toFixed(3); (sum[key] = sum[key] || new T.Vector3()).add(n); pts.push([v.x, v.y, v.z, key]);
          P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b);
        }
        if (o) { for (const q in sum) sum[q].normalize(); for (const [x, y, z, q] of pts) O.push(x + sum[q].x * o, y + sum[q].y * o, z + sum[q].z * o); }
        return k;
      },
      mesh(mat = toon) {
        const G = new T.Group(), g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); shared(g, P.length / 3);
        const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = mat === toon; G.add(m);
        if (O.length) { const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(O, 3)); shared(h, O.length / 3); G.add(new T.Mesh(h, inkMat)); }
        return G;
      }
    };
    return k;
  };
  const S = (r = 1, w = phone ? 18 : 22, h = phone ? 12 : 14) => new T.SphereGeometry(r, w, h), Y = (a, b, h, s = phone ? 28 : 36) => new T.CylinderGeometry(a, b, h, s), K = (r, h, s = 20) => new T.ConeGeometry(r, h, s);
  const O = (r, t, arc = Math.PI * 2, a = 12, b = 40) => new T.TorusGeometry(r, t, a, b, arc);
  const tube = (pts, r, n = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 8);
  const box = (w, h, d, r = .12) => {
    r = Math.min(r, w / 2 - .01, h / 2 - .01); const b = Math.min(r * .5, d * .3), x = w / 2 - b, y = h / 2 - b, q = Math.max(.01, r - b), s = new T.Shape();
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2 + b); return g;
  };
  const board = (w, h, pw, draw) => {
    const c = document.createElement('canvas'); c.width = pw; c.height = Math.round(pw * h / w); draw(c.getContext('2d'), c.width, c.height);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }));
  };

  /* ---------- characters ---------- */
  const cats = [], picks = [];
  const pick = (parent, r, pos, data) => { const m = new T.Mesh(S(r, 10, 8), new T.MeshBasicMaterial({ visible: false })); m.position.set(...pos); m.userData = data; parent.add(m); picks.push(m); return m; };
  function cat(c, c2, c3, lines) {
    const g = new T.Group(), body = kit(), head = kit(), eyes = kit(), tail = kit();
    body.add(S(.62), c, [0, .72, 0], [0, 0, 0], [1, 1.2, .88]).add(S(.42), c3, [0, .68, .27], [0, 0, 0], [.85, 1.15, .75], 0)
      .add(S(.2), c, [-.3, .12, .42], [0, 0, 0], [1, .7, 1.3]).add(S(.2), c, [.3, .12, .42], [0, 0, 0], [1, .7, 1.3]);
    head.add(S(.72, 30, 20), c, [0, 0, 0], [0, 0, 0], [1.14, .92, .95]);
    for (const s of [-1, 1]) {
      head.add(K(.3, .62), c, [s * .5, .62, 0], [0, 0, -s * .32], [1, 1, .7]).add(K(.17, .4), '#ffb3b0', [s * .49, .6, .13], [.12, 0, -s * .32], [1, 1, .5], 0)
        .add(S(.13), '#ffa79c', [s * .5, -.18, .49], [0, s * .6, 0], [1.1, .7, .45], 0)
        .add(tube([[0, -.17, .69], [s * .08, -.25, .68], [s * .17, -.19, .66]], .022, 10), INK, [0, 0, 0], [0, 0, 0], 1, 0);
      for (const w of [0, 1]) head.add(Y(.013, .013, .46, 6), INK, [s * .86, -.1 - w * .13, .3], [0, -s * .35, Math.PI / 2 + s * (w ? .16 : -.06)], 1, 0);
      eyes.add(S(.115), '#3b2019', [s * .29, .04, .615], [0, 0, 0], [.85, 1.1, .5], 0).add(S(.042), '#ffffff', [s * .29 + .035, .09, .672], [0, 0, 0], 1, 0);
    }
    for (const x of [-1, 0, 1]) head.add(S(.06), c2, [x * .17, .5 - Math.abs(x) * .04, .42], [-.7, 0, 0], [.8, 2.6 - Math.abs(x) * .6, .6], 0);
    head.add(S(.055), '#f2857c', [0, -.09, .69], [0, 0, 0], [1.3, .9, .7], 0);
    tail.add(tube([[0, 0, 0], [.35, .05, -.1], [.6, .4, -.1], [.5, .85, -.05], [.68, 1.08, 0]], .12), c).add(S(.13), c2, [.68, 1.08, 0]);
    const H = head.mesh(), E = eyes.mesh(), L = tail.mesh(); H.add(E); H.position.set(0, 1.78, .06); L.position.set(.3, .3, -.42);
    g.add(body.mesh(), H, L);
    const o = { g, H, E, L, lines, n: 0, j: 0, ph: cats.length * 1.7, y: 0 }; cats.push(o); pick(g, .95, [0, 1.5, .1], { cat: o }); return o;
  }
  const PURPLE = ['#b49ad4', '#8f74b8', '#efe6f8'], ORANGE = ['#ffb05e', '#ec8436', '#ffe9cc'], CREAM = ['#fff1dc', '#efcb9c', '#fffaf2'];
  function ladybug(s) {
    const k = kit(); k.add(S(.5), '#e0483d', [0, .16, 0], [0, 0, 0], [1, .8, 1.15]).add(S(.27), '#3b2019', [0, .16, .55]).add(box(.05, .1, 1.05, .02), '#3b2019', [0, .55, -.02], [0, 0, 0], 1, 0);
    for (const x of [-1, 1]) { for (const z of [-.25, .2]) k.add(S(.12, 10, 8), '#3b2019', [x * .26, .47 - Math.abs(z) * .2, z], [0, 0, 0], [1, .6, 1], 0); k.add(S(.08, 10, 8), '#ffffff', [x * .12, .24, .77], [0, 0, 0], 1, 0); k.add(tube([[x * .1, .35, .65], [x * .2, .6, .8], [x * .3, .66, .85]], .025, 8), '#3b2019', [0, 0, 0], [0, 0, 0], 1, 0); for (const z of [-.3, .05, .4]) k.add(S(.09, 8, 6), '#3b2019', [x * .5, -.12, z], [0, 0, 0], 1, 0); }
    const m = k.mesh(); m.scale.setScalar(s); return m;
  }
  const steams = [], puffGeo = S(1, 12, 8);
  const steam = (parent, p, size = .16, n = 4) => { for (let i = 0; i < n; i++) { const m = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); parent.add(m); steams.push({ m, p, size, o: i / n }); } };
  const cup = (k, p, s = 1, liquid = '#8a5636', c = '#fffdf8') => k.add(Y(.34 * s, .22 * s, .42 * s, 24), c, [p[0], p[1] + .27 * s, p[2]]).add(Y(.28 * s, .28 * s, .02, 24), liquid, [p[0], p[1] + .485 * s, p[2]], [0, 0, 0], 1, 0).add(O(.13 * s, .04 * s), c, [p[0] + .36 * s, p[1] + .28 * s, p[2]]).add(Y(.5 * s, .36 * s, .06 * s, 24), c, [p[0], p[1] + .03 * s, p[2]]);
  const plant = (k, p, s, pot = '#e79a6c') => { k.add(Y(.36 * s, .26 * s, .55 * s, 20), pot, [p[0], p[1] + .28 * s, p[2]]).add(Y(.42 * s, .42 * s, .14 * s, 20), pot, [p[0], p[1] + .55 * s, p[2]]); for (let i = 0; i < 6; i++) { const a = i * 1.05, t = i ? .55 : 0; k.add(S(.2 * s, 12, 10), i % 2 ? '#8fb676' : '#9ec283', [p[0] + Math.sin(a) * t * .55 * s, p[1] + (1.1 - t * .2) * s, p[2] + Math.cos(a) * t * .55 * s], [Math.cos(a) * t, 0, -Math.sin(a) * t], [1, 2.6, .45]); } };
  const strawberry = (k, p, s = 1) => k.add(S(.24 * s), '#ee5b55', [p[0], p[1] + .2 * s, p[2]], [0, 0, 0], [1, 1.15, 1]).add(K(.2 * s, .14 * s, 6), '#7fae62', [p[0], p[1] + .48 * s, p[2]], [Math.PI, 0, 0]);
  const drips = (k, r, c, n) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, h = .25 + .4 * Math.abs(Math.sin(i * 2.3)), x = Math.sin(a) * r, z = Math.cos(a) * r; k.add(Y(.22, .22, h, 12), c, [x, -.3 - h / 2, z], [0, 0, 0], 1, .04).add(S(.22, 12, 8), c, [x, -.3 - h, z], [0, 0, 0], 1, .04); } };

  /* ---------- dessert islands ---------- */
  const ANG = [90, 22, -14, -50, -130, -166, -202], HY = [0, -.8, .5, -.3, .9, -.6, -1.5], RING = 19, rad = d => d * Math.PI / 180;
  const isles = ANG.map((a, i) => { const g = new T.Group(), spin = new T.Group(); if (i) { g.position.set(Math.cos(rad(a)) * RING, HY[i], Math.sin(rad(a)) * RING); g.rotation.y = Math.PI / 2 - rad(a); } g.add(spin); scene.add(g); return { g, spin, v: 0, r: 0, y: g.position.y, pop: 0, tick() {} }; });

  { // 0: cake with the café on top
    const I = isles[0], k = kit(), r = 4.7;
    k.add(Y(r, r, .4, 56), '#fff3df', [0, -.2, 0]).add(Y(r - .12, r - .12, .75, 56), '#e9b67c', [0, -.75, 0]).add(Y(r - .02, r - .02, .24, 56), '#f58d86', [0, -1.22, 0]).add(Y(r - .12, r - .2, .8, 56), '#e9b67c', [0, -1.72, 0]).add(Y(r - .1, r - .1, .22, 56), '#fff3df', [0, -2.2, 0]).add(Y(r - .25, r - 1.3, .8, 56), '#c98a56', [0, -2.7, 0]);
    drips(k, r - .1, '#fff3df', 26);
    for (let i = 0; i < 7; i++) k.add(box(1.02, .1, 5, .04), i % 2 ? '#e3ab72' : '#d99c61', [(i - 3) * 1.04, .05, -.2], [0, 0, 0], 1, .02);
    for (const a of [.75, 1.15, -.75, -1.15, 2.5, -2.5]) strawberry(k, [Math.sin(a) * 4.25, 0, Math.cos(a) * 4.25], 1.25);
    k.add(box(7.3, 3.7, .25, .1), '#fff6e6', [0, 1.95, -2]);
    for (let i = 0; i < 6; i++) k.add(box(.5, 3.6, .05, .02), '#fbe3c4', [(i - 2.5) * 1.2, 1.95, -1.88], [0, 0, 0], 1, 0);
    k.add(S(.62), '#f7a9a0', [0, 1.5, -2.13], [0, 0, 0], [1.2, 1, .12]); for (const [x, y] of [[-.85, 2.1], [-.32, 2.55], [.32, 2.55], [.85, 2.1]]) k.add(S(.28), '#f7a9a0', [x, y, -2.13], [0, 0, 0], [.85, 1.1, .2]);
    for (const x of [-3.55, 3.55]) k.add(Y(.1, .1, 3.7, 12), '#c98a56', [x, 1.95, 1.7]);
    k.add(box(6.9, 1.05, 1, .1), '#e6b27d', [0, .62, 1.2]).add(box(7.3, .18, 1.3, .08), '#c98a56', [0, 1.2, 1.2]);
    for (let i = 0; i < 6; i++) k.add(box(.95, .7, .06, .06), '#d99c61', [(i - 2.5) * 1.12, .6, 1.71], [0, 0, 0], 1, .02);
    for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fff3df' : '#f7a061', x = (i - 4) * .87; k.add(box(.87, .12, 4.3, .03), c, [x, 3.95, .15], [.17, 0, 0], 1, .03).add(Y(.435, .435, .12, 24), c, [x, 3.56, 2.26], [Math.PI / 2, 0, 0], 1, .03); }
    k.add(box(1.5, .1, .5, .04), '#c98a56', [-2.6, 2.5, -1.7]).add(box(1.5, .1, .5, .04), '#c98a56', [2.6, 2.5, -1.7]); cup(k, [-2.9, 2.55, -1.65], .7); cup(k, [-2.2, 2.55, -1.65], .7, '#8a5636', '#f7a9a0'); plant(k, [2.3, 2.55, -1.7], .5, '#c7addb'); k.add(Y(.2, .2, .45, 16), '#dfb06b', [2.95, 2.78, -1.7]).add(Y(.22, .22, .1, 16), '#fffdf8', [2.95, 3.05, -1.7]);
    k.add(box(.85, .95, .7, .1), '#c4c7c9', [-2.95, 1.78, 1.05]).add(box(.95, .2, .8, .08), '#dfe1e2', [-2.95, 2.3, 1.05]).add(box(.55, .4, .1, .04), '#5f6568', [-2.95, 1.62, 1.4], [0, 0, 0], 1, 0).add(S(.06), '#f7a061', [-3.1, 2.05, 1.42], [0, 0, 0], 1, 0);
    cup(k, [2.75, 1.29, 1.35], .95); plant(k, [-3.95, 0, 2.3], 1.15); plant(k, [3.95, 0, 2.3], 1.15, '#d98a5b'); cup(k, [-.95, 1.29, 1.5], .6, '#8a5636', '#c7addb');
    k.add(box(1.25, .07, .8, .04), '#a9adb4', [0, 1.33, 1.3]).add(box(1.25, .85, .07, .08), '#c9ccd1', [0, 1.75, 1.68], [.18, 0, 0]);
    k.add(box(4.3, .95, .18, .3), '#c98a56', [0, 4.72, 1.2]).add(Y(.05, .05, .8, 8), INK, [-1.6, 4.1, 1.1], [0, 0, 0], 1, 0).add(Y(.05, .05, .8, 8), INK, [1.6, 4.1, 1.1], [0, 0, 0], 1, 0);
    I.spin.add(k.mesh()); steam(I.spin, [2.75, 1.85, 1.35]); steam(I.spin, [-.95, 1.65, 1.5], .1, 3);
    const sign = board(4, .8, 800, (c, w, h) => { c.fillStyle = '#fff6e8'; c.font = '400 92px Pacifico,cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Nine Lives Café', w / 2, h / 2 - 4); }); sign.position.set(0, 4.73, 1.32); I.spin.add(sign);
    const code = board(.6, .4, 240, (c) => { c.strokeStyle = '#fffdf8'; c.lineWidth = 22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(85, 40); c.lineTo(40, 80); c.lineTo(85, 120); c.moveTo(155, 40); c.lineTo(200, 80); c.lineTo(155, 120); c.stroke(); }); code.position.set(0, 1.76, 1.73); code.rotation.x = .18; I.spin.add(code);
    const A = cat(...PURPLE, ['Purr. Found one!', 'Zoom and enhance', 'That is not a feature']), B = cat(...ORANGE, ['npx meow test', 'It works on my mat', 'Shipping it... meow']), C = cat(...CREAM, ['Expected: treats', '5 failed, 11 purred', 'Please add steps']);
    A.g.position.set(-1.9, .3, .1); B.g.position.set(0, .3, .1); C.g.position.set(1.8, .3, .1); [A, B, C].forEach(c => { c.y = .3; c.g.scale.setScalar(1.12); I.spin.add(c.g); });
    const lens = kit(); lens.add(O(.36, .07), '#c98a56', [0, .62, 0]).add(Y(.07, .08, .6, 12), '#a8734f', [0, 0, 0]).add(S(.17), PURPLE[0], [0, -.05, .05]); const L = lens.mesh(), gl = new T.Mesh(new T.CircleGeometry(.34, 28), new T.MeshBasicMaterial({ color: '#dff3fa', transparent: true, opacity: .45 })); gl.position.y = .62; L.add(gl); L.position.set(-.5, 1.12, .95); L.rotation.z = .12; A.g.add(L); A.arm = L;
    const clip = kit(); clip.add(box(.85, 1.05, .08, .08), '#c98a56').add(box(.35, .16, .14, .05), '#c4c7c9', [0, .5, .03]).add(S(.17), CREAM[0], [-.42, -.1, .1]); const D = clip.mesh(), pg = board(.7, .85, 280, (c, w, h) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.lineWidth = 18; c.lineCap = 'round'; [['#4f9462', 70], ['#4f9462', 165], ['#e0483d', 260]].forEach(([s, y], i) => { c.strokeStyle = s; c.beginPath(); if (i < 2) { c.moveTo(35, y); c.lineTo(58, y + 22); c.lineTo(95, y - 24); } else { c.moveTo(42, y - 22); c.lineTo(88, y + 22); c.moveTo(88, y - 22); c.lineTo(42, y + 22); } c.stroke(); c.strokeStyle = '#dcc7b0'; c.beginPath(); c.moveTo(130, y); c.lineTo(240, y); c.stroke(); }); }); pg.position.z = .06; pg.position.y = -.04; D.add(pg); D.position.set(.55, 1.25, .95); D.rotation.set(-.1, -.1, -.1); C.g.add(D); C.arm = D;
  }
  { // 1: donut, giant magnifier
    const I = isles[2], k = kit();
    k.add(O(2.35, 1.05, 6.2832, 20, 56), '#e2a765', [0, -1.05, 0], [Math.PI / 2, 0, 0], [1, 1, .85]).add(O(2.35, 1.08, 6.2832, 20, 56), '#f7a9b0', [0, -.8, 0], [Math.PI / 2, 0, 0], [.99, .99, .72]);
    const sp = ['#fff6e8', '#b49ad4', '#ffd668', '#8fb676', '#f7a061']; for (let i = 0; i < 70; i++) { const a = i * 2.399, q = 2.35 + Math.sin(i * 5.1) * .62; k.add(Y(.05, .05, .26, 6), sp[i % 5], [Math.sin(a) * q, -.8 + Math.sqrt(1.17 - (q - 2.35) ** 2) * .72, Math.cos(a) * q], [Math.PI / 2, 0, i * 1.3], 1, .015); }
    I.spin.add(k.mesh());
    const m = kit(); m.add(O(1.3, .19, 6.2832, 14, 48), '#c98a56', [0, 1.75, 0]).add(Y(.17, .22, 1.9, 16), '#a8734f', [0, -.62, 0]).add(Y(.23, .23, .22, 16), '#ffd668', [0, .32, 0]); const M = m.mesh(), gl = new T.Mesh(new T.CircleGeometry(1.25, 40), new T.MeshBasicMaterial({ color: '#dff3fa', transparent: true, opacity: .38, side: T.DoubleSide })); gl.position.y = 1.75; M.add(gl); M.position.set(-.5, .7, -1.2); M.rotation.set(-.08, .15, .32); I.spin.add(M);
    const c = cat(...PURPLE, ['Rule 3 smells funny', 'Try going below zero', 'Sniff sniff... bug']); c.g.position.set(1.7, 0, 1.4); c.g.rotation.y = -.25; I.spin.add(c.g);
    I.tick = t => { M.rotation.z = .32 + Math.sin(t) * .07; };
  }
  { // 2: tiramisu: the test report, and an espresso machine for the API
    const I = isles[3], k = kit(), w = 6.5;
    k.add(box(w, .3, w, .1), '#7a4a33', [0, -.15, 0]).add(box(w - .1, .5, w - .1, .1), '#fff3df', [0, -.55, 0]).add(box(w - .2, .6, w - .2, .1), '#d99c61', [0, -1.1, 0]).add(box(w - .1, .45, w - .1, .1), '#fff3df', [0, -1.6, 0]).add(box(w - .3, .6, w - .3, .1), '#c98a56', [0, -2.1, 0]);
    for (let i = 0; i < 40; i++) k.add(S(.06, 6, 5), i % 3 ? '#5a3425' : '#9b6243', [Math.sin(i * 7.7) * 2.5, .02, Math.cos(i * 4.3) * 2.5], [0, 0, 0], 1, 0);
    k.add(box(3.1, 3.9, .28, .22), '#c98a56', [.55, 2.05, -.9], [-.1, 0, 0]).add(box(1.2, .5, .5, .14), '#c4c7c9', [.55, 3.98, -1.05], [-.1, 0, 0]);
    for (const [x, z] of [[-2.3, -2.1], [-2.35, 2.2], [-.2, 2.3]]) { k.add(S(.36), '#fff6e8', [x, .22, z], [0, 0, 0], [1, .7, 1]).add(K(.24, .4), '#fff6e8', [x, .58, z]); strawberry(k, [x, .62, z], .7); }
    I.spin.add(k.mesh());
    const paper = board(2.7, 3.3, 640, (c, W, H) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '600 54px Fredoka,sans-serif'; c.fillText('Test report', 50, 92); ['Upper limit', 'Lower limit', 'Valid promo code', 'Free delivery', 'Empty name', 'Keyboard only'].forEach((s, i) => { const y = 180 + i * 98, ok = i !== 1 && i !== 3; c.fillStyle = ok ? '#dcefdc' : '#fbd5cf'; c.beginPath(); c.arc(82, y - 14, 32, 0, 7); c.fill(); c.strokeStyle = ok ? '#4f9462' : '#e0483d'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); if (ok) { c.moveTo(66, y - 14); c.lineTo(78, y - 1); c.lineTo(99, y - 27); } else { c.moveTo(69, y - 27); c.lineTo(95, y - 1); c.moveTo(95, y - 27); c.lineTo(69, y - 1); } c.stroke(); c.fillStyle = INK; c.font = '700 40px Nunito,sans-serif'; c.fillText(s, 140, y); }); });
    paper.position.set(.55, 1.92, -.73); paper.rotation.x = -.1; I.spin.add(paper);
    const c = cat(...CREAM, ['Traceable to rule 3', 'Boundary values only', 'Green means nap']); c.g.position.set(2.25, 0, 1.5); c.g.rotation.y = -.35; I.spin.add(c.g);
    const G = new T.Group(), e = kit(), st = kit(); G.position.set(-1.95, .02, .55); G.scale.setScalar(.58); G.rotation.y = .16; I.spin.add(G);
    e.add(box(3.4, .4, 1.9, .14), '#8d9396', [0, .16, -.3]).add(box(3.4, 1.5, .8, .16), '#f7a061', [0, 1.1, -.85]).add(box(3.4, .9, 1.9, .2), '#fbb57d', [0, 2.25, -.3]).add(box(3.6, .16, 2, .06), '#dfe1e2', [0, 2.78, -.3]);
    for (const x of [-1, 1]) { e.add(Y(.2, .16, .3, 16), '#5f6568', [x, 1.68, .1]).add(Y(.05, .05, .7, 8), '#5a3425', [x, 1.75, .5], [Math.PI / 2, 0, 0]); st.add(Y(.06, .06, .75, 8), '#8a5636', [x, 1.15, .1], [0, 0, 0], 1, 0); }
    e.add(S(.09), '#ffd668', [1.42, 2.3, .67]).add(S(.09), '#8fb676', [1.18, 2.3, .67]); cup(e, [-1, .36, .1], .95); cup(e, [1, .36, .1], .95, '#8a5636', '#f7a9a0'); cup(e, [-1, 2.86, -.4], .7, '#8a5636', '#c7addb');
    const ST = st.mesh(); G.add(e.mesh(), ST); steam(G, [-1, .95, .1]); steam(G, [1, .95, .1]);
    const scr = board(2.2, .56, 520, (c, w, h) => { c.fillStyle = '#5a3425'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd668'; c.font = '700 56px ui-monospace,Consolas,monospace'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('POST /orders', w / 2, h / 2); }); scr.position.set(-.3, 2.27, .67); G.add(scr);
    const pc = kit(); pc.add(Y(.12, .12, 1.7, 6), '#ffd668').add(K(.12, .3, 6), '#fbe3c4', [0, -1, 0], [Math.PI, 0, 0]).add(Y(.12, .12, .2, 12), '#f58d86', [0, .95, 0]); const P = pc.mesh(); I.spin.add(P); I.tick = t => { ST.visible = Math.sin(t * 1.1) > -.35; P.position.set(2.5 + Math.sin(t * 2.2) * .12, 2.9 + Math.sin(t * 3) * .12, -.1); P.rotation.set(.4, 0, -.6 + Math.sin(t * 5) * .07); };
  }
  { // 4: pancake stacks, one per job
    const I = isles[4], k = kit();
    k.add(Y(3.5, 2.3, .35, 48), '#fffdf8', [0, -1.1, 0]).add(O(3.45, .1, 6.2832, 8, 48), '#f7a061', [0, -.93, 0], [Math.PI / 2, 0, 0], 1, .02);
    [[-1.75, .9, 1], [.05, -.5, 3], [1.9, .95, 5]].forEach(([x, z, n], s) => { for (let i = 0; i < n; i++) k.add(Y(1.12, 1.12, .3, 32), i % 2 ? '#eebd80' : '#e2a765', [x + Math.sin(i * 3 + s) * .07, -.77 + i * .34, z]); const y = -.6 + (n - 1) * .34; k.add(Y(.85, .9, .06, 28), '#b8692f', [x, y, z], [0, 0, 0], 1, .02); for (const a of [.3, 1.5, 5.4]) k.add(Y(.14, .14, .5, 10), '#b8692f', [x + Math.sin(a) * 1.13, y - .18, z + Math.cos(a) * 1.13], [0, 0, 0], 1, .02).add(S(.14, 10, 8), '#b8692f', [x + Math.sin(a) * 1.13, y - .43, z + Math.cos(a) * 1.13], [0, 0, 0], 1, .02); if (s < 2) k.add(box(.5, .22, .5, .06), '#ffd668', [x, y + .14, z], [0, .4, 0]); });
    k.add(Y(.05, .05, 2.4, 8), '#c98a56', [.05, 1.4, -1.1]); I.spin.add(k.mesh());
    const f = board(1.3, .75, 320, (c, w, h) => { c.fillStyle = '#f58d86'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w * .82, h / 2); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#fffdf8'; c.font = '600 72px Fredoka,sans-serif'; c.textBaseline = 'middle'; c.fillText('3 yrs', 45, h / 2 + 4); }); f.material.side = T.DoubleSide; f.position.set(.72, 2.2, -1.1); I.spin.add(f);
    const c = cat(...ORANGE, ['Climbing the stack', 'More syrup, more tests', 'Promoted to top cat']); c.y = .82; c.g.position.set(1.9, .82, .95); c.g.rotation.y = -.25; c.g.scale.setScalar(.95); I.spin.add(c.g); I.tick = t => { f.rotation.y = Math.sin(t * 2) * .22; };
  }
  { // 5: coffee cup with a floating cat
    const I = isles[6], k = kit(), W = '#fffdf8';
    k.add(Y(3.9, 2.6, .35, 52), W, [0, -2.7, 0]).add(Y(2.75, 1.7, 2.5, 48), W, [0, -1.35, 0]).add(O(2.75, .13, 6.2832, 10, 52), W, [0, -.1, 0], [Math.PI / 2, 0, 0]).add(Y(2.62, 2.62, .05, 48), '#a8734f', [0, -.12, 0], [0, 0, 0], 1, 0).add(O(.85, .22, 6.2832, 12, 32), W, [2.95, -1.2, 0]);
    k.add(O(2.05, .13, 6.2832, 8, 44), '#fbe3c4', [0, -.12, 0], [Math.PI / 2, 0, 0], [1, 1, .3], 0); for (const a of [0, 1, 2]) k.add(S(.3), '#f58d86', [Math.sin(a * .5 - .5) * 2.55, -1.2, Math.cos(a * .5 - .5) * 2.42], [0, a * .5 - .5, 0], [1, .9, .3], 0);
    I.spin.add(k.mesh()); steam(I.spin, [-1.2, .1, -.9], .34, 5); steam(I.spin, [1.2, .1, -1.1], .3, 5);
    const fl = new T.Group(), d = kit(); d.add(O(.95, .33, 6.2832, 16, 40), '#e2a765', [0, .05, 0], [Math.PI / 2, 0, 0]).add(O(.95, .34, 6.2832, 16, 40), '#f7a9b0', [0, .13, 0], [Math.PI / 2, 0, 0], [.99, .99, .8], .02); for (let i = 0; i < 22; i++) d.add(Y(.03, .03, .17, 6), ['#fff6e8', '#b49ad4', '#ffd668'][i % 3], [Math.sin(i * 2.4) * .95, .41, Math.cos(i * 2.4) * .95], [Math.PI / 2, 0, i], 1, 0); fl.add(d.mesh());
    const c = cat(...CREAM, ['Send mail. Send fish', 'Come on in, it is warm', 'Reply rate: 100% purr']); c.y = -.55; c.g.position.y = -.55; fl.add(c.g); I.spin.add(fl);
    const e = kit(); e.add(box(1.2, .8, .1, .06), '#fffdf8').add(tube([[-.52, .32, .07], [0, -.08, .07], [.52, .32, .07]], .03, 12), INK, [0, 0, 0], [0, 0, 0], 1, 0).add(S(.12), '#f58d86', [0, -.06, .09], [0, 0, 0], [1, 1, .4], 0); const E = e.mesh(); I.spin.add(E);
    I.tick = t => { fl.position.set(Math.sin(t * .6) * .35, Math.sin(t * 1.4) * .08, Math.cos(t * .5) * .3 + .3); fl.rotation.y = Math.sin(t * .4) * .3; fl.rotation.z = Math.sin(t * 1.1) * .05; const a = t * .6; E.position.set(Math.sin(a) * 2.7, 2.3 + Math.sin(t * 2) * .25, Math.cos(a) * 1.9); E.rotation.set(0, Math.sin(a) * .5, Math.sin(t * 2) * .15); };
  }
  { // about me: caramel pudding with a cat-ear photo frame
    const I = isles[1], k = kit(), F = new T.Group(), f = kit();
    k.add(Y(3.9, 2.7, .35, 52), '#fffdf8', [0, -2.35, 0]).add(O(3.85, .1, 6.2832, 8, 52), '#f7a061', [0, -2.18, 0], [Math.PI / 2, 0, 0], 1, .02).add(Y(2.75, 3.3, 2.1, 48), '#ffd98a', [0, -1.15, 0]).add(Y(2.72, 2.8, .3, 48), '#b8692f', [0, -.12, 0]);
    for (let i = 0; i < 13; i++) { const a = i * .4833, h = .35 + .5 * Math.abs(Math.sin(i * 1.9)); k.add(Y(.23, .23, h, 12), '#b8692f', [Math.sin(a) * 2.84, -.2 - h / 2, Math.cos(a) * 2.84], [0, 0, 0], 1, .03).add(S(.23, 12, 8), '#b8692f', [Math.sin(a) * 2.88, -.2 - h, Math.cos(a) * 2.88], [0, 0, 0], 1, .03); }
    strawberry(k, [-2.1, .02, 1.1], 1.1); strawberry(k, [-1.55, .02, 1.6], .85); for (const a of [2.4, 3.1, 3.9]) k.add(S(.3), '#fff6e8', [Math.sin(a) * 2.1, .2, Math.cos(a) * 2.1], [0, 0, 0], [1, .8, 1]);
    I.spin.add(k.mesh());
    f.add(Y(1.85, 1.85, .3, 56), '#f7a061', [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) f.add(K(.62, 1.25, 24), '#f7a061', [s * 1.18, 1.62, 0], [0, 0, -s * .5], [1, 1, .35]).add(K(.36, .8, 20), '#ffb3b0', [s * 1.17, 1.6, .12], [0, 0, -s * .5], [1, 1, .3], 0).add(S(.42), '#f7a061', [s * .95, -1.72, .25], [0, 0, 0], [1.1, .7, 1]);
    f.add(S(.3), '#ef8f86', [1.12, 1.18, .25]).add(S(.42), '#f6a99e', [.68, 1.3, .22], [0, 0, .3], [1.1, .75, .5]).add(S(.42), '#f6a99e', [1.55, 1.02, .22], [0, 0, -.9], [1.1, .75, .5]);
    F.add(f.mesh()); const tex = new T.TextureLoader().load('photo.jpg'); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const ph = new T.Mesh(new T.CircleGeometry(1.58, 64), new T.MeshBasicMaterial({ map: tex, fog: false })); ph.position.z = .17; F.add(ph);
    F.position.set(-.45, 2.05, -.5); F.rotation.x = -.12; I.spin.add(F);
    const c = cat('#c99a75', '#96694a', '#f6e4cd', ['That is my human', 'He finds bugs, I nap', 'Cum laude, purr laude']); c.g.position.set(1.85, .02, 1.15); c.y = .02; c.g.rotation.y = -.3; I.spin.add(c.g);
    I.tick = t => { F.rotation.z = Math.sin(t * 1.2) * .035; };
  }
  { // tools: waffle, chalkboard and floating tool tiles
    const I = isles[5], k = kit(), w = 5.8;
    k.add(box(w, .9, w, .2), '#e2a765', [0, -.62, 0]); for (let i = 0; i < 7; i++) { const x = (i - 3) * .9; k.add(box(.2, .22, w - .2, .06), '#eebd80', [x, -.12, 0], [0, 0, 0], 1, .02).add(box(w - .2, .22, .2, .06), '#eebd80', [0, -.12, x], [0, 0, 0], 1, .02); }
    k.add(S(1.25, 24, 14), '#fff3df', [-1.75, .1, 1.35], [0, 0, 0], [1, .55, 1]).add(S(.75, 20, 12), '#f7a9b0', [-1.75, .75, 1.35], [0, 0, 0], [1, .85, 1]); strawberry(k, [-1.75, 1.3, 1.35], .7);
    k.add(box(3.7, 2.7, .25, .14), '#cd9159', [0, 1.5, -1.1], [-.08, 0, 0]).add(box(.18, 1.6, .18, .05), '#a8734f', [-1.4, .6, -1.5], [.3, 0, 0]).add(box(.18, 1.6, .18, .05), '#a8734f', [1.4, .6, -1.5], [.3, 0, 0]); I.spin.add(k.mesh());
    const b = board(3.3, 2.3, 760, (c, W, H) => { c.fillStyle = '#4b4d46'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#ffd98a'; c.font = '400 74px Pacifico,cursive'; c.fillText('On the menu', W / 2, 118); c.fillStyle = '#fff6e8'; c.font = '600 54px Fredoka,sans-serif'; ['Manual testing', 'Automation', 'API and database'].forEach((s, i) => c.fillText(s, W / 2, 230 + i * 92)); }); b.position.set(0, 1.5, -.95); b.rotation.x = -.08; I.spin.add(b);
    const c = cat('#b5bdc9', '#818b9c', '#eef1f5', ['One Playwright, extra hot', 'SELECT * FROM fish', 'Moved to In Review']); c.g.position.set(1.75, -.02, 1.45); c.y = -.02; c.g.rotation.y = -.35; I.spin.add(c.g);
    const tiles = ['playwright', 'postman', 'typescript', 'jira', 'sql-server', 'github'].map(n => {
      const q = kit(); q.add(box(.86, .86, .22, .2), '#fff8ec'); const g = q.mesh(), cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = new T.CanvasTexture(cv); x.encoding = T.sRGBEncoding;
      const p = new T.Mesh(new T.PlaneGeometry(.58, .58), new T.MeshBasicMaterial({ map: x, transparent: true })); p.position.z = .13; g.add(p); I.spin.add(g);
      fetch(`icons/${n}.svg`).then(r => r.text()).then(s => { const im = new Image(); im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, 128, 128); x.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg width="128" height="128" ')); }).catch(() => { }); return g;
    });
    I.tick = t => tiles.forEach((g, i) => { const a = t * .35 + i * 1.0472; g.position.set(Math.sin(a) * 2.75, 3.35 + Math.sin(t * 1.6 + i) * .12, Math.cos(a) * 1.7 - .3); g.rotation.set(0, Math.sin(a) * .35, Math.sin(t + i) * .08); });
  }
  isles.forEach((I, i) => i && pick(I.g, 3.4, [0, .4, 0], { isle: i }));

  /* ---------- sky dressing ---------- */
  const wire = kit(), bulbs = kit(), bc = ['#ffd668', '#f58d86', '#b9dba0', '#d3bdf0'];
  for (let i = 1; i < isles.length; i++) { const e = isles[i].g.position, a = Math.atan2(e.x, e.z), A = new T.Vector3(Math.sin(a) * 4.5, 1.4, Math.cos(a) * 4.5), B = new T.Vector3(e.x - Math.sin(a) * 2.6, e.y + .4, e.z - Math.cos(a) * 2.6), pts = []; for (let j = 0; j <= 14; j++) { const f = j / 14, p = A.clone().lerp(B, f); p.y -= Math.sin(f * Math.PI) * 1.5; pts.push(p.toArray()); if (j % 14) bulbs.add(S(.15, 10, 8), bc[j % 4], [p.x, p.y - .2, p.z], [0, 0, 0], 1, 0); } wire.add(tube(pts, .035, 28), INK, [0, 0, 0], [0, 0, 0], 1, 0); }
  scene.add(wire.mesh(), bulbs.mesh(glow));
  const clouds = []; for (let i = 0; i < 16; i++) { const k = kit(); for (let j = 0; j < 5; j++) k.add(S(1, 14, 10), '#fffaf2', [(j - 2) * .95, Math.sin(j * 2 + i) * .2, Math.sin(j * 3) * .3], [0, 0, 0], [1, .5 + .4 * Math.sin((j + 1) * .52), .9], 0); const m = k.mesh(), a = i * .3927 + .2, r = i % 2 ? 33 : 11.5; m.children[0].castShadow = false; m.position.set(Math.cos(a) * r, i % 2 ? Math.sin(i * 3) * 8 + 2 : -5.5 + Math.sin(i * 2.1) * 1.4, Math.sin(a) * r); m.scale.setScalar(i % 2 ? 1.7 : 1); scene.add(m); clouds.push(m); }

  /* bean rain and confetti share one instanced mesh each */
  const NB = 130, beanM = new T.InstancedMesh(S(.15, 10, 8), new T.MeshToonMaterial({ gradientMap: ramp, color: col('#8a5636') }), NB), conM = new T.InstancedMesh(new T.BoxGeometry(.18, .3, .04), new T.MeshBasicMaterial({ color: '#ffffff' }), NB);
  const parts = Array.from({ length: NB }, (_, i) => ({ x: Math.sin(i * 12.9) * 7, y: 0, z: Math.cos(i * 7.7) * 5, v: 3 + (i * 37 % 10) * .35, o: (i * 61 % NB) / NB })); parts.forEach((_, i) => conM.setColorAt(i, col(bc[i % 4])));
  beanM.frustumCulled = conM.frustumCulled = false; beanM.visible = conM.visible = false; scene.add(beanM, conM);
  let rush = 0, rushOn = false, party = 0;
  const hold = on => { rushOn = on; $('rush').classList.toggle('go', on); if (on) cats.forEach((c, i) => c.j = c.j || .001 + -i * .0001); };
  $('rush').onpointerdown = () => hold(true); ['pointerup', 'pointercancel', 'blur'].forEach(e => addEventListener(e, () => hold(false)));
  addEventListener('keydown', e => { if (e.code === 'Space' && !tray && !$('win').open && (e.target === document.body || e.target === $('rush'))) { e.preventDefault(); hold(true); } }); addEventListener('keyup', e => e.code === 'Space' && hold(false));
  if (matchMedia('(pointer:coarse)').matches) $('rush').textContent = 'Hold for a coffee rush';

  /* ---------- ladybug catch ---------- */
  const spots = [[0, [3.1, 1.32, 1.75], .3], [2, [-1.9, .1, 1.3], .42], [3, [-.4, .02, -2.1], .42], [3, [-1.55, 1.66, .62], .3], [4, [.05, .42, .15], .3]];
  const bugs = spots.map(([i, p, s], n) => { const m = ladybug(s); m.position.set(...p); isles[i].spin.add(m); const b = { i, m, p, n, got: 0, t: 0 }; b.hit = pick(m, 1.5, [0, .2, 0], { bug: b }); return b; });
  const ICON = '<svg viewBox="0 0 24 22" aria-hidden="true"><circle cx="19" cy="11" r="4" fill="#3b2019"/><ellipse cx="11" cy="11" rx="9" ry="8" fill="#e0483d" stroke="#5a3425" stroke-width="1.500"/><path d="M2 11h16" stroke="#5a3425" stroke-width="1.500"/><circle cx="8" cy="7" r="1.600" fill="#3b2019"/><circle cx="13" cy="15" r="1.600" fill="#3b2019"/><circle cx="13" cy="7" r="1.600" fill="#3b2019"/></svg>';
  $('bugs').innerHTML = ICON.repeat(5);
  const count = () => { const n = bugs.filter(b => b.got).length;[...$('bugs').children].forEach((s, i) => s.classList.toggle('f', i < n)); $('bugs').setAttribute('aria-label', `Ladybugs caught: ${n} of 5. Press for a hint`); document.body.classList.toggle('playing', n > 0); return n; };
  const HINT = ['Look along the café counter', 'One is walking laps on the pink glaze', 'Drag the tiramisu around and look behind the clipboard', 'Check the top of the coffee machine, next to the test report', 'Look at the middle pancake stack'];
  const grab = b => { if (b.got) return; b.got = 1; b.t = 0; const n = count(); if (n === 5) { party = 5; toast('All five caught!'); setTimeout(() => $('win').showModal(), 1500); } else toast(`Bug caught! ${n} of 5`); };
  $('bugs').onclick = () => { const b = bugs.find(b => !b.got); if (b) { go(b.i); toast(HINT[b.n]); } else $('win').showModal(); };
  $('again').onclick = () => { bugs.forEach(b => { b.got = 0; b.m.visible = true; b.m.position.set(...b.p); b.m.rotation.set(0, 0, 0); }); count(); $('win').close(); go(0); };

  /* ---------- pointer: look, spin, tap ---------- */
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new T.Raycaster(), nd = new T.Vector2(); let drag = null, hot = null, talker = null, talkT = 0;
  const vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const aim = e => { nd.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(picks).filter(h => vis(h.object) && !(h.object.userData.isle === Math.round(prog))); return (h.find(h => h.object.userData.bug) || h[0] || {}).object; };
  addEventListener('pointermove', e => {
    ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1;
    const c = cards[cur]; if (c && e.pointerType === 'mouse') { c.style.setProperty('--ry', ptr.x * 7 + 'deg'); c.style.setProperty('--rx', -ptr.y * 6 + 'deg'); }
    if (drag) { const I = isles[drag.i], dx = e.clientX - drag.x; I.v = dx * .009; I.r += I.v; drag.x = e.clientX; drag.m += Math.abs(dx); } else if (e.target === canvas && e.pointerType === 'mouse') { hot = aim(e); canvas.style.cursor = !hot ? 'var(--grab)' : hot.userData.bug ? 'var(--lens)' : 'var(--tap)'; }
  });
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, m: 0, i: Math.round(prog) }; if (!hot) canvas.style.cursor = 'var(--fist)'; }); let moved = 0;['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { moved = drag ? drag.m : 0; if (drag) canvas.style.cursor = 'var(--grab)'; drag = null; }));
  canvas.addEventListener('click', e => {
    if (moved > 8) return; const o = aim(e), d = o && o.userData; if (!d) return;
    if (d.bug) grab(d.bug); else if (d.cat) { const c = d.cat; c.j = c.j || .001; $('say').textContent = c.lines[c.n++ % c.lines.length]; $('say').classList.add('on'); talker = c; talkT = 2.2; } else if (d.isle) go(d.isle);
  });

  /* ---------- camera and loop ---------- */
  let prog = scrollStop(), W, H, tall, nk = night, sharp = 1, shown = '';
  const size = () => {
    W = innerWidth; H = canvas.clientHeight || innerHeight; tall = W < 861;
    const pr = Math.min(devicePixelRatio, W < 860 ? 1.6 : 1.75) * sharp, now = W + 'x' + H + '@' + pr; if (now === shown) return; shown = now; // rebuilding the canvas is slow, so only when needed
    R.setPixelRatio(pr); R.setSize(W, H, false);
  };
  addEventListener('resize', size); size();
  const LIFT = [0, .95, .3, .7, .3, .8, 0], view = i => { const a = rad(ANG[i]), p = isles[i].g.position, near = i ? RING + 11.5 + LIFT[i] * 2.6 : tall ? 17.5 : 22.5 * clamp(860 / innerHeight, 1, 1.4); return { a, r: near, h: i ? isles[i].y + 3.8 + LIFT[i] * .75 : 4.6, t: new T.Vector3(p.x, isles[i].y + (i ? .7 + LIFT[i] * .75 : 1.25), p.z), sx: tall || !i ? 0 : (i % 2 ? .17 : -.17), sy: tall ? (i ? -.2 : .13) : i ? 0 : .275 }; };
  const fogDay = col('#ffe9cd'), fogNight = col('#6d4a68'), tgt = new T.Vector3(), q = new T.Vector3(), M4 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), SC = new T.Vector3();
  function frame(t, dt) {
    const want = scrollStop(); prog = calm ? want : lerp(prog, want, 1 - Math.exp(-dt * 7)); mark(want);
    ptr.sx = lerp(ptr.sx, ptr.x, 1 - Math.exp(-dt * 4)); ptr.sy = lerp(ptr.sy, ptr.y, 1 - Math.exp(-dt * 4));
    const i = Math.min(LAST, Math.floor(prog)), f = prog - i, A = view(i), B = view(i + 1), arc = Math.sin(f * Math.PI);
    const a = lerp(A.a, B.a, f) - (calm ? 0 : ptr.sx * .1), r = lerp(A.r, B.r, f) + arc * 3, h = lerp(A.h, B.h, f) + arc * 1.8 - (calm ? 0 : ptr.sy * .8);
    tgt.copy(A.t).lerp(B.t, f); cam.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
    const asp = W / H, far = tall ? clamp(.92 / asp, 1, 2.1) : clamp(1.5 / asp, 1, 1.4); cam.position.sub(tgt).multiplyScalar(far).add(tgt); cam.lookAt(tgt);
    cam.aspect = asp; cam.setViewOffset(W, H, -lerp(A.sx, B.sx, f) * W, -lerp(A.sy, B.sy, f) * H, W, H);
    nk = lerp(nk, night, 1 - Math.exp(-dt * 3)); hemi.intensity = lerp(.82, .4, nk); sun.intensity = lerp(.62, .22, nk); lamp.intensity = nk * 1.5; scene.fog.color.copy(fogDay).lerp(fogNight, nk); scene.fog.near = 26 * far; scene.fog.far = 62 * far;
    sun.target.position.copy(tgt); sun.position.copy(tgt).add(q.set(Math.cos(a + .7) * 9, 14, Math.sin(a + .7) * 9));
    rush = lerp(rush, rushOn ? 1 : 0, 1 - Math.exp(-dt * 4)); party = Math.max(0, party - dt);
    isles.forEach((I, n) => { if (!drag || drag.i !== n) { I.r += I.v; I.v *= Math.exp(-dt * 3); if (Math.abs(I.v) < .003) { const home = Math.round(I.r / 6.28318) * 6.28318; I.r = lerp(I.r, home, dt * .35); } } I.spin.rotation.y = I.r; const hov = hot && hot.userData.isle === n ? 1 : 0; I.pop = lerp(I.pop, hov, 1 - Math.exp(-dt * 10)); I.g.scale.setScalar(1 + I.pop * .09); I.g.position.y = I.y + (calm ? 0 : Math.sin(t * .9 + n * 1.3) * .14); I.tick(calm ? 1 : t * (1 + rush * .0)); });
    cats.forEach(c => { if (c.j) { c.j += dt * 1.7; if (c.j >= 1) c.j = rushOn ? .001 : 0; } const u = Math.max(0, c.j), up = Math.sin(u * Math.PI), sq = u ? 1 + Math.sin(u * Math.PI * 2) * .08 : 1 + (calm ? 0 : Math.sin(t * 2.4 + c.ph) * .014), s = c.s = c.s || c.g.scale.x; c.g.position.y = c.y + up * 1.1; c.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq)); c.H.rotation.y = ptr.sx * .55; c.H.rotation.x = ptr.sy * .28; c.H.rotation.z = calm ? 0 : Math.sin(t * 1.1 + c.ph) * .05; c.L.rotation.z = calm ? 0 : Math.sin(t * 2 + c.ph) * .22; c.E.scale.y = !calm && (t + c.ph * 1.9) % 4.2 < .13 ? .08 : 1; if (c.arm) c.arm.rotation.z = (c.arm.z0 = c.arm.z0 ?? c.arm.rotation.z) + (calm ? 0 : Math.sin(t * 1.7 + c.ph) * .08); });
    steams.forEach(s => { const u = (t * .32 + s.o) % 1; s.m.position.set(s.p[0] + Math.sin(u * 6 + s.o * 9) * s.size * .7, s.p[1] + u * s.size * 7, s.p[2]); s.m.scale.setScalar(s.size * (.45 + u)); s.m.material.opacity = calm ? 0 : Math.sin(u * Math.PI) * .55; });
    bugs.forEach(b => { if (b.got) { b.t += dt; b.m.position.y = b.p[1] + b.t * b.t * 9; b.m.rotation.y += dt * 14; if (b.t > 1.2) b.m.visible = false; } else if (!calm && b.n === 1) { const a = t * .4 - 1; b.m.position.set(Math.sin(a) * 2.35, .1 + Math.abs(Math.sin(t * 7)) * .05, Math.cos(a) * 2.35); b.m.rotation.y = a + Math.PI / 2; } else if (!calm) { b.m.rotation.y = Math.sin(t * .7 + b.n) * .9; b.m.rotation.z = Math.sin(t * 9) * .05; } });
    if (!calm) clouds.forEach((c, n) => { c.position.x += Math.sin(t * .15 + n) * dt * .15; });
    for (const [m, on] of [[beanM, rush > .03], [conM, party > 0]]) { m.visible = on && !calm; if (!m.visible) continue; const k = m === beanM ? rush : 1; parts.forEach((p, n) => { const u = (t * p.v * .13 + p.o) % 1; M4.compose(q.set(tgt.x + p.x, tgt.y + 7 - u * 12, tgt.z + p.z), Q.setFromEuler(EU.set(t * p.v + n, t * 2 + n, 0)), SC.setScalar(k * (m === beanM ? 1.15 : 1))); m.setMatrixAt(n, M4); }); m.instanceMatrix.needsUpdate = true; }
    R.render(scene, cam);
    if (talker) { talkT -= dt; talker.H.getWorldPosition(q); q.y += 1.05; q.project(cam); $('say').style.left = clamp((q.x + 1) / 2 * W, 90, W - 90) + 'px'; $('say').style.top = (1 - q.y) / 2 * H + 'px'; if (talkT < 0) { $('say').classList.remove('on'); talker = null; } }
  }
  // If frames run slow, lower the sharpness a step. If that does not help (Low Power Mode caps the speed), put it back.
  let took = [], last = 0, before = 0, settled = false; const STEPS = [1, .84, .7];
  const watch = now => {
    const d = now - last; last = now; if (settled || document.hidden || d > 250 || T0 < 2) return; took.push(d); if (took.length < 50) return;
    const mid = took.sort((a, b) => a - b)[25]; took = []; const s = STEPS.indexOf(sharp);
    if (before && mid > before * .88) { sharp = STEPS[s - 1]; settled = true; size(); return; }
    if (mid < 20 || s === STEPS.length - 1) { settled = mid < 20 && !before ? false : true; return; }
    before = mid; sharp = STEPS[s + 1]; size();
  };
  let odd = 0; const clock = new T.Clock(); let T0 = 0, manual = false;
  const loop = () => { if (manual) return; requestAnimationFrame(loop); const dt = Math.min(.05, clock.getDelta()); T0 += dt; if (tray && performance.now() - trayAt > 1300) { took = []; return; } watch(performance.now()); if (phone) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = ++odd % 2 === 1; } frame(T0, dt); };
  window.__cafe = { cam, step(t, n = 60) { manual = true; R.shadowMap.autoUpdate = true; for (let i = 0; i < n; i++) prog = scrollStop(); frame(t, .016); }, night() { nk = night; }, bugs, grab, isles, R, cats };
  loop();
}

(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('400 40px Pacifico'), document.fonts.load('600 40px Fredoka'), document.fonts.load('700 40px Nunito')]), new Promise(r => setTimeout(r, 2500))]); } catch { }
  try {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    world();
  } catch (e) { console.error(e); $('world').hidden = true; root.classList.add('no3d'); document.querySelector('.hud').hidden = true; toast('3D is off in this browser, but the page still works'); }
})();
}
