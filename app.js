// Cosmic Calendar: one clock, three views (wheel, spiral, linear) and a plan.
// One lap of the enneagram can cover a year, a week, a day or any number of days.
// Octaves repeat lap after lap, so you can move back and forward in time.
{
let imported = null;
try { imported = JSON.parse(localStorage.getItem('cosmic-calendar-data') || 'null'); } catch (e) { imported = null; }
const DATA = imported || window.OCT_LOCAL || window.OCT_SAMPLE;
const SOURCE = imported ? 'your loaded data' : window.OCT_LOCAL ? 'your local data file' : 'sample data';
const D = { ...window.OCT_FRAME, ...DATA };

let store = {};
try { store = JSON.parse(localStorage.getItem('cosmic-calendar') || '{}'); } catch (e) { store = {}; }
store.hop = store.hop || {};
// Hodgson's three-octave template: every octave gets off at 9, wherever it got on.
const offAt9 = (o) => Math.max(0, (9 - (o.k0 % 9)) / 3 - 1);
D.octaves.forEach((o) => { if (store.hop[o.id] === undefined) store.hop[o.id] = offAt9(o); });
store.notes = store.notes || {};
store.lens = store.lens || 'oct';
store.period = store.period || 'year';
store.custom = store.custom || 30;
const save = () => { try { localStorage.setItem('cosmic-calendar', JSON.stringify(store)); } catch (e) {} };

// ----- time -----
const DAY = 86400000;
const PERIODS = { year: 365, week: 7, day: 1 };
const P = () => PERIODS[store.period] || Math.max(0.25, +store.custom || 30); // lap length in days
const [by, bm, bd] = D.base.split('-').map(Number);
const B = Date.UTC(by, bm - 1, bd); // local clock, held as UTC
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const tOf = (s) => { const [d, hm] = s.split('T'); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = (hm || '0:0').split(':').map(Number); return (Date.UTC(y, m - 1, dd, h, mi) - B) / DAY; };
const pad = (n) => String(n).padStart(2, '0');
const isoOf = (t, withTime) => { const d = new Date(B + t * DAY); const s = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; return withTime ? `${s}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` : s; };
const fmt = (t, long = true) => {
  const d = new Date(B + Math.round(t * 1440) * 60000), hm = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  if (P() >= 60) return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + (long ? ' ' + String(d.getUTCFullYear()).slice(2) : '');
  if (P() >= 2) return `${WD[d.getUTCDay()]} ${d.getUTCDate()}${long ? ' ' + MON[d.getUTCMonth()] : ''} ${hm}`;
  return long ? `${WD[d.getUTCDay()]} ${hm}` : hm;
};
const now = new Date();
const tNowExact = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()) - B) / DAY;
const tToday = Math.round(tNowExact - (now.getHours() * 60 + now.getMinutes()) / 1440);
const tNow = () => P() >= 60 ? tToday : tNowExact;

// Spacing of the nine intervals (9→1, 1→2 … 8→9), as weights. Even by default.
const W = (D.spacing && D.spacing.length === 9 ? D.spacing : [1, 1, 1, 1, 1, 1, 1, 1, 1]).map(Number);
const OFF = W.reduce((a, w) => (a.push(a[a.length - 1] + w), a), [0]).map((v, _, a) => v / a[a.length - 1]);
const kt = (k) => { const lap = Math.floor(k / 9), i = k - lap * 9, j = Math.floor(i); return (lap + OFF[j] + (i - j) * ((OFF[j + 1] ?? 1) - OFF[j])) * P(); };
const kAt = (t) => { const u = t / P(), lap = Math.floor(u), fr = u - lap; let j = 0; while (j < 8 && fr >= OFF[j + 1]) j++; return lap * 9 + j + (fr - OFF[j]) / (OFF[j + 1] - OFF[j]); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (v) => v.toFixed(1);
const pnum = (k) => (((k % 9) + 9) % 9) || 9;
const ptOf = (p) => D.points[p % 9];
const noteKey = (k) => (store.period === 'year' ? '' : (store.period === 'custom' ? 'c' + store.custom : store.period) + ':') + k;

let tView = tNow(); // the moment being looked at

// ----- laps: each octave enters at o.k0 + 9n and runs for 3, 6 or 9 points -----
const span = (o) => 3 * (store.hop[o.id] + 1);
// After a few laps an octave keeps running underneath, but only as faint background.
const faint = (o, n) => n - (o.firstLap ?? 0) >= (D.maxLaps ?? 3);
const lapsAt = (o, k) => { const out = []; for (let n = Math.max(o.firstLap ?? 0, Math.floor((k - o.k0 - span(o)) / 9)); o.k0 + 9 * n <= k; n++) { const e = o.k0 + 9 * n; if (k >= e && k <= e + span(o) && !faint(o, n)) out.push({ n, e, x: e + span(o) }); } return out; };
const lapsIn = (o, k0, k1) => { const out = []; for (let n = Math.max(o.firstLap ?? 0, Math.floor((k0 - o.k0 - span(o)) / 9)); o.k0 + 9 * n <= k1; n++) { const e = o.k0 + 9 * n; if (e + span(o) >= k0) out.push({ n, e, x: e + span(o), faint: faint(o, n) }); } return out; };
const lapName = (o, n) => store.period !== 'year' ? o.name : n === 0 ? o.name : `${o.name}, lap ${n + 1}`;
const anchors = (D.anchors || []).map((a) => ({ ...a, t: tOf(a.d), t1: a.end ? tOf(a.end) : null }));
const near = (k) => { const t = kt(k), r = P() * 0.055; return anchors.filter((a) => a.t1 !== null ? (t >= a.t - r && t <= a.t1 + r) : Math.abs(a.t - t) <= r); };
const win = () => { const kV = kAt(tView); const kS = 9 * Math.round(kV / 9) - 9; return { kV, kS, kE: kS + 18, tS: kt(kS), tE: kt(kS + 18) }; };
const kNextAt = (t) => Math.ceil(kAt(t) - 1e-6);
const nextKFor = (p, t) => { for (let k = kNextAt(t) - 1; k <= kNextAt(t) + 9; k++) if (pnum(k) === p && kt(k) >= t - P() * 0.055) return k; return null; };
const isNow = () => Math.abs(tView - tNow()) < P() / 2000;

// ---------- shared aside ----------
function aside(extra) {
  const kN = kNextAt(tView), kP = kN - 1;
  const lines = D.octaves.flatMap((o) => lapsAt(o, kN).map((l) => {
    const n = D.notes[kN - l.e];
    return `<p><span class="sw" style="background:${o.color}"></span>${esc(lapName(o, l.n))} reaches <b>${esc(n)}</b>: ${esc(D.noteInfo[n].q)}.</p>`;
  })).join('');
  const head = `<div class="now"><b>${isNow() ? 'Now' : 'Viewing'}, ${fmt(tView)}</b>
    <p>Between ${pnum(kP)} ${esc(ptOf(pnum(kP)).name)} (${fmt(kt(kP), false)}) and ${pnum(kN)} ${esc(ptOf(pnum(kN)).name)} (${fmt(kt(kN), false)}).</p>${lines || '<p>No octave is running at the next point.</p>'}</div>`;
  const octs = D.octaves.map((o) => {
    const opts = [3, 6, 9].map((d, j) => {
      const p = pnum(o.k0 + d), on = store.hop[o.id] === j;
      return `<button type="button" data-hop="${esc(o.id)}" data-j="${j}" aria-pressed="${on}" style="${on ? `background:${o.color};border-color:${o.color}` : ''}">${d === 9 ? `Full lap to ${p}` : `Off at ${p}`}</button>`;
    }).join('');
    return `<div class="oct"><b><span class="sw" style="background:${o.color}"></span>${esc(o.name)}</b>
      <small>${esc(o.role)} · enters at ${pnum(o.k0)}</small>
      <div class="hops">${opts}</div></div>`;
  }).join('');
  const all9 = D.octaves.every((o) => store.hop[o.id] === offAt9(o));
  const preset = `<button type="button" id="preset9" aria-pressed="${all9}" style="${all9 ? 'background:#d9c27a;border-color:#d9c27a' : ''}">Hodgson: all get off at 9</button>`;
  return head + (extra || '') + preset + octs + `<p class="note">Tap any point to jump to it in the plan.</p>`;
}

// ---------- wheel: the lap containing the viewed moment ----------
function wheel() {
  const C = 460, CY = 440, { kV } = win(), lap0 = 9 * Math.floor(kV / 9);
  const Pt = (k, r) => { const a = (-90 + k * 40) * Math.PI / 180; return [C + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const pt = (k, r) => Pt(k, r).map(f).join(',');
  let s = `<svg viewBox="0 0 920 880" role="img" aria-label="Enneagram wheel for the lap from ${fmt(kt(lap0))} to ${fmt(kt(lap0 + 9))}">`;
  s += `<circle cx="${C}" cy="${CY}" r="170" fill="none" stroke="#3a3850"/>`;
  s += `<polygon points="${[0, 3, 6].map((p) => pt(p, 170)).join(' ')}" fill="none" stroke="#d9c27a" stroke-width="1.5"/>`;
  s += `<polygon points="${[1, 4, 2, 8, 5, 7].map((p) => pt(p, 170)).join(' ')}" fill="none" stroke="#6d6990" stroke-width="1.2"/>`;
  s += `<text x="${C}" y="${CY + 30}" fill="#b0abc4" font-size="13" text-anchor="middle">${fmt(kt(lap0))} to ${fmt(kt(lap0 + 9))}</text>`;
  D.octaves.forEach((o, i) => {
    const r = 306 - 36 * i, l = lapsIn(o, kV, kV).find((x) => kV >= x.e && kV <= x.x) || lapsIn(o, kV, kV + 9)[0];
    if (!l) return;
    const op = l.faint ? '.12' : kV >= l.e && kV <= l.x ? '.9' : '.35';
    if (l.x - l.e >= 9) s += `<circle cx="${C}" cy="${CY}" r="${r}" fill="none" stroke="${o.color}" stroke-width="7" opacity="${op}"/>`;
    else { const [x0, y0] = Pt(l.e, r), [x1, y1] = Pt(l.x, r); s += `<path d="M${f(x0)},${f(y0)}A${r},${r} 0 ${(l.x - l.e) * 40 > 180 ? 1 : 0} 1 ${f(x1)},${f(y1)}" fill="none" stroke="${o.color}" stroke-width="7" stroke-linecap="round" opacity="${op}"/>`; }
    const [ex, ey] = Pt(l.x, r); s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="6" fill="${o.color}" stroke="#15141d" stroke-width="2"/>`;
    const [ix, iy] = Pt(l.e, r); s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="11" fill="#15141d" stroke="${o.color}" stroke-width="4"/>`;
  });
  const a = (-90 + kV * 40) * Math.PI / 180;
  s += `<line x1="${C}" y1="${CY}" x2="${f(C + 322 * Math.cos(a))}" y2="${f(CY + 322 * Math.sin(a))}" stroke="#ece8f4" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="${C}" cy="${CY}" r="4" fill="#ece8f4"/>`;
  s += `<text x="${f(C + 120 * Math.cos(a))}" y="${f(CY + 120 * Math.sin(a) + (Math.sin(a) > 0 ? -10 : 22))}" fill="#ece8f4" font-size="13" font-weight="600" text-anchor="middle" stroke="#15141d" stroke-width="4" paint-order="stroke">${isNow() ? 'Now' : fmt(tView, false)}</text>`;
  D.points.forEach((q, p) => {
    const [mx, my] = Pt(p, 340), [lx, ly] = Pt(p, 366), open = p % 3 === 0;
    const anchor = lx > C + 20 ? 'start' : lx < C - 20 ? 'end' : 'middle';
    let y1 = ly + 2, y2 = ly + 17;
    if (p === 0) { y1 = ly - 24; y2 = ly - 9; }
    if (p === 4 || p === 5) { y1 = ly + 14; y2 = ly + 29; }
    const x = anchor === 'middle' ? mx : lx, k = lap0 + (p === 0 ? 9 : p);
    s += `<g class="pt" data-k="${k}" tabindex="0" role="button" aria-label="Point ${q.p}, ${esc(q.name)}, ${fmt(kt(k))}">
      <circle class="nc" cx="${f(mx)}" cy="${f(my)}" r="16" fill="${open ? '#15141d' : '#2c2a3c'}" stroke="${open ? '#d9c27a' : '#2c2a3c'}" stroke-width="2"/>
      <text class="num" x="${f(mx)}" y="${f(my)}" fill="${open ? '#d9c27a' : '#ece8f4'}" font-size="14" dominant-baseline="central" font-weight="600" text-anchor="middle">${q.p}</text>
      <text class="nm" x="${f(x)}" y="${f(y1)}" fill="#ece8f4" font-size="14" font-weight="600" text-anchor="${anchor}">${esc(q.name)}</text>
      <text class="dt" x="${f(x)}" y="${f(y2)}" fill="#b0abc4" font-size="12.5" text-anchor="${anchor}">${fmt(kt(k))}</text></g>`;
  });
  return s + '</svg>';
}

// ---------- spiral: two laps around the viewed moment ----------
function spiral() {
  const { kS, kE, tS, tE } = win(), step = P() / 180;
  const C = 440, rad = (t) => 72 + (t - tS) / P() * 146, ang = (t) => (-90 + kAt(t) * 40) * Math.PI / 180;
  const at = (t, dr = 0) => { const r = rad(t) + dr, a = ang(t); return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const path = (t0, t1, dr = 0) => { t0 = Math.max(t0, tS); t1 = Math.min(t1, tE); if (t1 <= t0) return ''; let d = ''; for (let t = t0; t < t1; t += step) { const [x, y] = at(t, dr); d += (d ? 'L' : 'M') + f(x) + ',' + f(y); } const [x, y] = at(t1, dr); return d + (d ? 'L' : 'M') + f(x) + ',' + f(y); };
  const side = (x) => x > C + 15 ? 'start' : x < C - 15 ? 'end' : 'middle';
  const flip = (sd) => sd === 'start' ? 'end' : sd === 'end' ? 'start' : 'middle';
  const inWin = (t) => t >= tS && t <= tE;
  let s = `<svg viewBox="0 0 880 880" role="img" aria-label="Spiral of time from ${fmt(tS)} to ${fmt(tE)}, one lap per turn">`;
  D.points.forEach((q, p) => {
    const a = (-90 + p * 40) * Math.PI / 180, open = p % 3 === 0, col = open ? '#d9c27a' : '#8a86a8';
    s += `<line x1="${C}" y1="${C}" x2="${f(C + 372 * Math.cos(a))}" y2="${f(C + 372 * Math.sin(a))}" stroke="${col}" stroke-dasharray="${open ? '' : '2 6'}" opacity=".7"/>`;
    s += `<g class="pt" data-p="${q.p}" tabindex="0" role="button" aria-label="Point ${q.p}, ${esc(q.name)}"><circle cx="${f(C + 400 * Math.cos(a))}" cy="${f(C + 400 * Math.sin(a))}" r="16" class="nc" fill="#15141d" stroke="${col}"/><text class="num" x="${f(C + 400 * Math.cos(a))}" y="${f(C + 400 * Math.sin(a))}" dominant-baseline="central" fill="${col}" font-size="15" font-weight="600" text-anchor="middle">${q.p}</text></g>`;
  });
  s += `<path d="${path(tS, tE)}" fill="none" stroke="#3a3850" stroke-width="1.5"/>`;
  D.octaves.forEach((o, i) => {
    const dr = (i - 1) * 11;
    lapsIn(o, kS, kE).forEach((l) => {
      const t0 = kt(l.e), t1 = kt(l.x), d = path(t0, t1, dr);
      if (!d) return;
      if (l.faint) { s += `<path d="${d}" fill="none" stroke="${o.color}" stroke-width="2" opacity=".2"/>`; return; }
      s += `<path d="${d}" fill="none" stroke="${o.color}" stroke-width="6" stroke-linecap="round" opacity=".9"/>`;
      if (inWin(t1)) { const [ex, ey] = at(t1, dr); s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="6" fill="${o.color}" stroke="#15141d" stroke-width="2"/>`; }
      if (inWin(t0)) { const [ix, iy] = at(t0, dr); s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="9" fill="#15141d" stroke="${o.color}" stroke-width="3.5"/>`; }
    });
  });
  for (let k = kS; k <= kE; k++) {
    const t = kt(k), [x, y] = at(t), [lx, ly] = at(t, 18);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.5" fill="#ece8f4"/><text class="dt" x="${f(lx)}" y="${f(ly + 4)}" fill="#b0abc4" font-size="11" text-anchor="${side(lx)}" stroke="#15141d" stroke-width="3" paint-order="stroke">${fmt(t)}</text>`;
  }
  let ai = 0;
  anchors.forEach((a) => {
    if (a.t1 !== null) {
      const d = path(a.t, a.t1, 32); if (!d) return;
      const [lx, ly] = at(Math.min(Math.max((a.t + a.t1) / 2, tS), tE), 46);
      s += `<path d="${d}" fill="none" stroke="#d9c27a" stroke-width="2" stroke-dasharray="3 5"/><text x="${f(lx)}" y="${f(ly)}" fill="#d9c27a" font-size="12" text-anchor="${side(lx)}" stroke="#15141d" stroke-width="3" paint-order="stroke">${esc(a.label)}${a.est ? ' (est.)' : ''}</text>`;
      return;
    }
    if (!inWin(a.t)) return;
    const [x, y] = at(a.t), [lx, ly] = at(a.t, ai++ % 2 ? -44 : -26);
    s += `<rect x="${f(x - 4)}" y="${f(y - 4)}" width="8" height="8" fill="#ece8f4" transform="rotate(45 ${f(x)} ${f(y)})"/><text class="al" x="${f(lx)}" y="${f(ly + 4)}" fill="#ece8f4" font-size="12" font-weight="600" text-anchor="${flip(side(lx))}" stroke="#15141d" stroke-width="4" paint-order="stroke">${esc(a.label)}${a.est ? ' (est.)' : ''}</text>`;
  });
  if (inWin(tView)) { const [nx, ny] = at(tView); s += `<circle cx="${f(nx)}" cy="${f(ny)}" r="12" fill="none" stroke="#ece8f4" stroke-width="2"/>`; }
  return s + '</svg>';
}

// ---------- linear: octaves or three horizons ----------
function axis(tS, tE, X) {
  const out = [], d0 = new Date(B + tS * DAY), span = tE - tS;
  if (span >= 120) {
    for (let i = 0; i < 40; i++) { const y = d0.getUTCFullYear() + Math.floor((d0.getUTCMonth() + i) / 12), m = (d0.getUTCMonth() + i) % 12, t = (Date.UTC(y, m, 15) - B) / DAY; if (t > tE) break; if (t >= tS) out.push([t, m === 0 ? MON[m] + ' ' + y : MON[m], m === 0]); }
  } else if (span >= 4) {
    const every = Math.ceil(span / 24);
    for (let t = Math.ceil(tS); t <= tE; t += every) { const d = new Date(B + t * DAY); out.push([t + 0.5, `${WD[d.getUTCDay()]} ${d.getUTCDate()}`, d.getUTCDay() === 1]); }
  } else {
    const every = Math.max(1, Math.ceil(span * 24 / 24)) / 24;
    for (let t = Math.ceil(tS / every) * every; t <= tE; t += every) { const d = new Date(B + Math.round(t * 1440) * 60000); out.push([t, `${pad(d.getUTCHours())}:00`, d.getUTCHours() === 0]); }
  }
  return out.map(([t, lab, strong]) => `<text x="${f(X(t))}" y="548" fill="${strong ? '#ece8f4' : '#b0abc4'}" font-size="12" text-anchor="middle">${lab}</text>`).join('');
}
function linear() {
  const { kS, kE, tS, tE } = win(), Wd = 1360, X = (t) => 160 + (t - tS) * (Wd - 180) / (tE - tS);
  const inWin = (t) => t >= tS && t <= tE, cl = (t) => Math.min(Math.max(t, tS), tE);
  let s = `<svg viewBox="0 0 ${Wd} 600" role="img" aria-label="Timeline from ${fmt(tS)} to ${fmt(tE)}">`;
  anchors.filter((a) => a.t1 !== null && a.t1 >= tS && a.t <= tE).forEach((b) => {
    s += `<rect x="${f(X(cl(b.t)))}" y="44" width="${f(X(cl(b.t1)) - X(cl(b.t)))}" height="430" fill="#d9c27a" opacity=".08"/><text x="${f((X(cl(b.t)) + X(cl(b.t1))) / 2)}" y="468" fill="#d9c27a" font-size="12" text-anchor="middle" stroke="#15141d" stroke-width="4" paint-order="stroke">${esc(b.label)}${b.est ? ' (est.)' : ''}</text>`;
  });
  for (let k = kS; k <= kE; k++) {
    const x = f(X(kt(k))), p = pnum(k), open = p % 3 === 0, col = open ? '#d9c27a' : '#8a86a8';
    s += `<g class="col" data-k="${k}" tabindex="0" role="button" aria-label="Point ${p}, ${fmt(kt(k))}"><rect x="${f(X(kt(k)) - 18)}" y="8" width="36" height="490" fill="transparent"/>
      <line x1="${x}" y1="44" x2="${x}" y2="440" stroke="${col}" stroke-dasharray="${open ? '' : '2 5'}" opacity=".8"/>
      <text x="${x}" y="30" fill="${col}" font-size="15" font-weight="600" text-anchor="middle">${p}</text>
      <text x="${x}" y="496" fill="#b0abc4" font-size="11" text-anchor="middle" stroke="#15141d" stroke-width="3" paint-order="stroke">${fmt(kt(k), false)}</text></g>`;
  }
  s += axis(tS, tE, X) + `<line x1="160" y1="526" x2="${Wd - 10}" y2="526" stroke="#3a3850"/>`;
  if (store.lens === 'oct') {
    D.octaves.forEach((o, i) => {
      const y = 110 + i * 100;
      s += `<text x="0" y="${y - 4}" fill="${o.color}" font-size="15" font-weight="600">${esc(o.name)}</text><text x="0" y="${y + 14}" fill="#b0abc4" font-size="12">${esc(o.role.split(' · ')[0])} · in at ${pnum(o.k0)}</text>`;
      lapsIn(o, kS, kE).forEach((l) => {
        const t0 = kt(l.e), t1 = kt(l.x);
        if (t1 < tS || t0 > tE) return;
        if (l.faint) { s += `<line x1="${f(X(cl(t0)))}" y1="${y}" x2="${f(X(cl(t1)))}" y2="${y}" stroke="${o.color}" stroke-width="2" opacity=".25"/>`; return; }
        s += `<line x1="${f(X(cl(t0)))}" y1="${y}" x2="${f(X(cl(t1)))}" y2="${y}" stroke="${o.color}" stroke-width="12" stroke-linecap="round"/>`;
        for (let k = l.e + 1; k < l.x; k++) { if (k < kS || k > kE) continue; const n = D.notes[k - l.e], x = X(kt(k)); s += n === 'shock' ? `<line x1="${f(x)}" y1="${y - 15}" x2="${f(x)}" y2="${y + 15}" stroke="#ece8f4" stroke-width="2"/>` : `<text x="${f(x)}" y="${y - 14}" fill="#ece8f4" font-size="11.5" text-anchor="middle">${n}</text>`; }
        if (inWin(t1)) s += `<circle cx="${f(X(t1))}" cy="${y}" r="7" fill="${o.color}" stroke="#15141d" stroke-width="2"/>`;
        if (inWin(t0)) s += `<circle cx="${f(X(t0))}" cy="${y}" r="10" fill="#15141d" stroke="${o.color}" stroke-width="3.5"/>`;
      });
    });
  } else {
    // Three Horizons: each corner of the triangle as a wave. Shapes are illustrative.
    const yv = (v) => 420 - v * 330;
    D.octaves.forEach((o, i) => {
      lapsIn(o, kS, kE).forEach((l) => {
        const t0 = kt(l.e), t1 = kt(l.x), L = t1 - t0, pts = [];
        const v = (u) => i === 0 ? (u < 0.45 ? 0.92 : 0.92 * (0.5 + 0.5 * Math.cos(Math.PI * (u - 0.45) / 0.55))) : i === 1 ? 0.8 * Math.sin(Math.PI * u) : 0.9 / (1 + Math.exp(-(u - 0.5) * 9));
        for (let t = Math.max(t0, tS); t <= Math.min(t1, tE); t += L / 120) pts.push(f(X(t)) + ',' + f(yv(v((t - t0) / L))));
        if (pts.length < 2) return;
        s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${o.color}" stroke-width="${l.faint ? 2 : 5}" opacity="${l.faint ? '.2' : '1'}" stroke-linejoin="round"/>`;
        if (l.faint) return;
        const lu = i === 0 ? 0.2 : i === 1 ? 0.5 : 0.85, lt = t0 + lu * L;
        if (!inWin(lt)) return;
        s += `<text x="${f(X(lt))}" y="${f(yv(v(lu)) - 16)}" fill="${o.color}" font-size="15" font-weight="600" text-anchor="middle" stroke="#15141d" stroke-width="4" paint-order="stroke">${esc(o.horizon)} · ${esc(lapName(o, l.n))}</text>`;
        s += `<text x="${f(X(lt))}" y="${f(yv(v(lu)))}" fill="#ece8f4" font-size="12" text-anchor="middle" stroke="#15141d" stroke-width="4" paint-order="stroke">${esc(o.hz)}</text>`;
      });
    });
    s += `<text x="0" y="90" fill="#b0abc4" font-size="12">Prevalence</text><text x="0" y="420" fill="#b0abc4" font-size="12">Low</text>`;
  }
  anchors.filter((a) => a.t1 === null && inWin(a.t)).forEach((a, j) => {
    const x = X(a.t), y = 400;
    s += `<rect x="${f(x - 4.5)}" y="${y - 4.5}" width="9" height="9" fill="#ece8f4" transform="rotate(45 ${f(x)} ${y})"/><text x="${f(x)}" y="${j % 2 ? 440 : 424}" fill="#ece8f4" font-size="12" font-weight="600" text-anchor="middle" stroke="#15141d" stroke-width="5" paint-order="stroke">${esc(a.label)}${a.est ? ' (est.)' : ''}</text>`;
  });
  if (inWin(tView)) s += `<line x1="${f(X(tView))}" y1="40" x2="${f(X(tView))}" y2="520" stroke="#ece8f4" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${f(X(tView) + 6)}" y="54" fill="#ece8f4" font-size="12" font-weight="600">${isNow() ? 'Now' : fmt(tView, false)}</text>`;
  return s + '</svg>';
}

// ---------- plan ----------
function plan() {
  const all = !!store.allPlan, { kS, kE } = win(), kN = kNextAt(tView);
  const from = all ? kS : kN - 1;
  let cards = '';
  for (let k = from; k <= kE; k++) {
    const p = pnum(k), q = ptOf(p), t = kt(k), key = noteKey(k), n = store.notes[key] || {};
    const octs = D.octaves.flatMap((o) => lapsAt(o, k).map((l) => {
      const nt = D.notes[k - l.e], info = D.noteInfo[nt];
      const tag = k === l.e ? 'enters' : k === l.x ? 'completes' : '';
      return `<li><span class="sw" style="background:${o.color}"></span><b>${esc(lapName(o, l.n))}</b>: ${esc(nt)}${tag ? ' (' + tag + ')' : ''}. ${esc(info.q)}. <i style="color:var(--mute)">Feels like ${esc(info.s)}.</i></li>`;
    })).join('') || '<li style="color:var(--mute)">No octave is running here.</li>';
    const anc = near(k).map((a) => `${esc(a.label)} <i>${a.t1 !== null ? fmt(a.t, false) + ' to ' + fmt(a.t1, false) : fmt(a.t, false)}${a.est ? ', est.' : ''}</i>`).join(' · ');
    const id = 'n' + k;
    cards += `<article class="card${k === kN ? ' here' : ''}" id="k${k}">
      <div class="when"><b>${p} · ${esc(q.name)}</b><span>${fmt(t)}</span></div>
      ${q.threshold ? `<div class="th">${esc(q.threshold)}</div>` : ''}
      <ul>${octs}</ul>
      ${anc ? `<div class="anc">${anc}</div>` : ''}
      <label for="${id}i">Intention, or what I expect <small id="${id}is">${n.iAt !== undefined ? 'Written ' + n.iAt : ''}</small><textarea id="${id}i" data-key="${esc(key)}" data-f="i" placeholder="What I mean to bring to this point">${esc(n.i || '')}</textarea></label>
      <label for="${id}h">What happened <small id="${id}hs">${n.hAt !== undefined ? 'Written ' + n.hAt : ''}</small><textarea id="${id}h" data-key="${esc(key)}" data-f="h" placeholder="Fill in afterwards">${esc(n.h || '')}</textarea></label>
    </article>`;
  }
  return `<div class="bar"><h2>Plan, ${fmt(kt(from))} to ${fmt(kt(kE))}</h2>
    <div class="lens"><button type="button" id="allPlan" aria-pressed="${all}">${all ? 'From the viewed moment' : 'Show the lap before too'}</button><button type="button" id="copyNotes">Copy my notes</button></div></div>
    <p class="note" style="margin:-6px 0 16px">Each box keeps the date you first wrote in it, so an expectation written before a point can be checked fairly against what happened.</p>
    <div class="cards">${cards}</div>`;
}

// ---------- routing, time control and events ----------
const $ = (id) => document.getElementById(id);
const stage = $('stage'), asideEl = $('aside'), graph = $('graph'), planEl = $('plan');
const when = $('when'), periodSel = $('period'), customIn = $('custom');
const VIEWS = ['wheel', 'spiral', 'linear', 'plan'];
let view = 'wheel';

function render() {
  document.querySelectorAll('nav a').forEach((a) => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const withTime = P() < 14;
  when.type = withTime ? 'datetime-local' : 'date';
  when.value = isoOf(tView, withTime);
  periodSel.value = store.period; customIn.value = store.custom; customIn.parentElement.hidden = store.period !== 'custom';
  $('tNow').disabled = isNow();
  $('today').textContent = `One lap = ${store.period === 'custom' ? store.custom + ' days' : 'a ' + store.period} · first octave enters ${fmt(0)} · ${SOURCE}`;
  const isPlan = view === 'plan';
  graph.hidden = isPlan; planEl.hidden = !isPlan;
  if (isPlan) { planEl.innerHTML = plan(); return; }
  stage.className = 'stage ' + view;
  stage.innerHTML = view === 'wheel' ? wheel() : view === 'spiral' ? spiral() : linear();
  let extra = '';
  const gold = 'background:#d9c27a;border-color:#d9c27a';
  if (view === 'linear') extra = `<div class="lens"><button type="button" data-lens="oct" aria-pressed="${store.lens === 'oct'}" style="${store.lens === 'oct' ? gold : ''}">Octaves</button><button type="button" data-lens="h3" aria-pressed="${store.lens === 'h3'}" style="${store.lens === 'h3' ? gold : ''}">Three Horizons</button></div>` +
    (store.lens === 'h3' ? `<p class="note">Each corner of the triangle as a horizon: the octave entering at 9 is the established pattern (H1), at 3 the transition (H2), at 6 the emerging pattern (H3). The curve shapes are illustrative.</p>` : '');
  if (view === 'spiral') extra = `<p class="note">Time winds outward, one lap per turn; this shows two laps around the viewed moment. Each octave is a strand that gets on at 9, 3 or 6 and gets off at the next opening, the one after, or a full lap round.</p>`;
  if (view === 'wheel') extra = `<p class="note">One lap of the clock. Hollow markers are where each octave enters, dots where it leaves; a faded ring has already got off. Hodgson's triple process: B enters at the first hazard (3), C at the second (6).</p>`;
  asideEl.innerHTML = aside(extra);
}
function route() { const h = location.hash.slice(1); view = VIEWS.includes(h) ? h : 'wheel'; render(); }
function setView(t) { tView = t; render(); }
function goPlan(k) {
  if (k === null || k === undefined || isNaN(k)) return;
  if (k < kNextAt(tView) - 1) tView = kt(k);
  if (view === 'plan') render(); else location.hash = 'plan';
  setTimeout(() => { const el = $('k' + k); if (el) { el.scrollIntoView({ block: 'start' }); el.querySelector('textarea')?.focus({ preventScroll: true }); } }, 30);
}
document.addEventListener('click', (e) => {
  const tb = e.target.closest('[data-step]');
  if (tb) {
    const st = tb.dataset.step, kV = kAt(tView);
    if (st === 'p-') setView(kt(Math.ceil(kV - 1e-6) - 1)); else if (st === 'p+') setView(kt(Math.floor(kV + 1e-6) + 1));
    else if (st === 'l-') setView(tView - P()); else if (st === 'l+') setView(tView + P());
    return;
  }
  if (e.target.id === 'tNow') { setView(tNow()); return; }
  if (e.target.id === 'preset9') { D.octaves.forEach((o) => { store.hop[o.id] = offAt9(o); }); save(); render(); return; }
  const hop = e.target.closest('[data-hop]');
  if (hop) { store.hop[hop.dataset.hop] = +hop.dataset.j; save(); render(); return; }
  const lens = e.target.closest('[data-lens]');
  if (lens) { store.lens = lens.dataset.lens; save(); render(); return; }
  const pt = e.target.closest('.pt'); if (pt) { goPlan(pt.dataset.k !== undefined ? +pt.dataset.k : nextKFor(+pt.dataset.p, tView)); return; }
  const col = e.target.closest('.col'); if (col) { goPlan(+col.dataset.k); return; }
  if (e.target.id === 'allPlan') { store.allPlan = !store.allPlan; save(); render(); return; }
  if (e.target.id === 'copyNotes') {
    const txt = Object.keys(store.notes).map((key) => { const n = store.notes[key]; return `${key}\nExpected${n.iAt ? ' (written ' + n.iAt + ')' : ''}: ${n.i || ''}\nWhat happened${n.hAt ? ' (written ' + n.hAt + ')' : ''}: ${n.h || ''}`; }).join('\n\n');
    navigator.clipboard?.writeText(txt).then(() => { e.target.textContent = 'Copied'; }, () => { e.target.textContent = 'Copy failed'; });
  }
});
when.addEventListener('change', () => { if (when.value) setView(tOf(when.value)); });
periodSel.addEventListener('change', () => { store.period = periodSel.value; save(); tView = tNow(); render(); });
customIn.addEventListener('change', () => { const v = +customIn.value; if (v >= 0.25) { store.custom = v; save(); tView = tNow(); render(); } });
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.pt,.col')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', (e) => {
  const ta = e.target.closest('textarea[data-key]'); if (!ta) return;
  const key = ta.dataset.key, fld = ta.dataset.f; store.notes[key] = store.notes[key] || {}; const n = store.notes[key];
  n[fld] = ta.value;
  if (!n[fld + 'At'] && ta.value.trim()) { n[fld + 'At'] = isoOf(tNowExact, false); const st = $(ta.id + 's'); if (st) st.textContent = 'Written ' + n[fld + 'At']; }
  save();
});

const dataFile = $('dataFile');
dataFile?.addEventListener('change', async () => {
  const file = dataFile.files[0]; if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!d.base || !Array.isArray(d.octaves)) throw new Error('it needs "base" and "octaves"');
    localStorage.setItem('cosmic-calendar-data', JSON.stringify(d)); location.reload();
  } catch (e) { $('dataMsg').textContent = 'Could not load that file: ' + e.message; }
});
$('dataReset')?.addEventListener('click', () => { try { localStorage.removeItem('cosmic-calendar-data'); } catch (e) {} location.reload(); });
$('dataCopy')?.addEventListener('click', (e) => { navigator.clipboard?.writeText(JSON.stringify(DATA, null, 2)).then(() => { e.target.textContent = 'Copied'; }, () => { e.target.textContent = 'Copy failed'; }); });

addEventListener('hashchange', route);
route();
}
