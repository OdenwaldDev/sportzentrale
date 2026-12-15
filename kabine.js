/* Kabine (0.99.308, Albert 15.12.2026): Neuzugänge betreten die Kabine, ihr Trikot hängt mit Namen im Spind,
   sie geben Schritt für Schritt ihre Angaben ein. Abgeschickt wird über spielerstart.js (gleiche Felder, gleicher Weg
   zur Freigabe, Mitteilungen, automatische Anmeldung). Diese Datei steuert nur Bild, Szenen und Prüfung je Schritt.
   Größen bleiben im Gerät (svbc_kabine) und gehen nach der ersten Anmeldung über svm155 (onboarding_setzen) in die App. */
(function(){
'use strict';
const $ = id => document.getElementById(id), body = document.body;
const ruhig = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const MERK = 'svbc_kabine';
const GT = [['XS',83,86],['S',87,92],['M',93,100],['L',101,108],['XL',109,118],['2XL',119,130],['3XL',131,142],['4XL',143,154]];
const lesen = () => { try { return JSON.parse(localStorage.getItem(MERK)) || {}; } catch (e) { return {}; } };
const K = Object.assign({ trikot: '', anzug: '', team: '', neu: '' }, lesen());
// Bis zum Absenden ist der Merker nur ein Zwischenstand (ab: false). Erst beim Absenden kommen E-Mail und ab: true dazu;
// svm155 übernimmt die Größen nur dann und nur für das Konto mit genau dieser E-Mail (0.99.322).
const merken = ab => { try { const m = String(($('mail') && $('mail').value) || '').trim().toLowerCase();
  localStorage.setItem(MERK, JSON.stringify({ trikot: K.trikot, anzug: K.anzug, team: K.team, neu: K.neu, vorname: K.vorname || '', nachname: K.nachname || '',
    ab: ab === true, mail: ab === true ? m : '', seit: Date.now() })); } catch (e) {} };

const szenen = () => [...document.querySelectorAll('#antrag .kb-sz')];
let i = 0;
function film(an, id){ const v = $(id || 'kbFilm'); if (!v) return; try { if (an && !ruhig) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); } catch (e) {} }
function bg(name){ body.dataset.bg = name; film(name === 'bank'); film(name === 'holz', 'kbRaum'); }
function fortschritt(){
  const n = szenen().length - 1, f = $('kbFort'), s = $('kbSchritt');
  if (f) f.style.width = Math.round(Math.max(0, i) / n * 100) + '%';
  if (s) s.textContent = i > 0 ? i + '/' + n : '';
  const pb = document.querySelector('.kb-fort'); if (pb) pb.setAttribute('aria-valuenow', String(i));
}
function zeige(neu, rueck){
  const l = szenen(); if (!l[neu]) return;
  const alt = l[i];
  const rein = () => {
    l.forEach((x, j) => { x.hidden = j !== neu; x.classList.remove('raus', 'rueck'); });
    if (rueck) l[neu].classList.add('rueck');
    i = neu; fortschritt();
    const k = l[neu].dataset.k;
    body.dataset.spind = k === 'willkommen' ? 'aus' : 'an';
    bg(k === 'willkommen' ? 'bank' : 'holz');
    if (k === 'fertig') liste();
    if (k === 'anzug') { const g = document.querySelector('[data-gleich]'); if (g) { g.hidden = !K.trikot || !!K.anzug; g.textContent = 'Gleiche Größe wie beim Trikot (' + K.trikot + ')'; } }
    groesseZeigen(k);
    const f = l[neu].querySelector('input:not([type=hidden]):not([type=checkbox])');
    if (f && matchMedia('(min-width:900px)').matches) setTimeout(() => f.focus({ preventScroll: true }), 350);
    window.scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' });
  };
  if (alt && alt !== l[neu] && !alt.hidden && !ruhig) { alt.classList.add('raus'); setTimeout(rein, 300); } else rein();
}

/* ---------- Prüfung je Schritt (gleiche Regeln wie spielerstart.js) ---------- */
const meld = t => { const f = $('fehler'); if (f) f.textContent = t || ''; };
function falsch(id, t){ const el = $(id); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } meld(t); return false; }
function pruefen(k){
  ['name','mail','tel','geb','pass'].forEach(id => $(id) && $(id).removeAttribute('aria-invalid')); meld('');
  if (k === 'name') { const n = $('name').value.trim().replace(/\s+/g, ' '); $('name').value = n;
    if (n.length < 3 || !/\s/.test(n)) return falsch('name', 'Bitte gib Vor- und Nachname ein, zum Beispiel „Max Mustermann“.'); }
  if (k === 'team' && K.neu === '') { meld('Sag uns kurz, ob du neu bei uns bist.'); return false; }
  if (k === 'geb') { const g = $('geb').value; if (!g) return falsch('geb', 'Bitte wähle dein Geburtsdatum aus.');
    const grenze = new Date(); grenze.setFullYear(grenze.getFullYear() - 18);
    if (g > grenze.toISOString().slice(0, 10)) return falsch('geb', 'Für Jugendspieler richtet die Jugendleitung den Vereinszugang mit den Eltern ein. Melde dich bei deinem Trainer.'); }
  if (k === 'tel') { const t = $('tel').value.replace(/[^\d+ ()\/-]/g, ' ').replace(/\s+/g, ' ').trim(); $('tel').value = t;
    const ziffern = t.replace(/\D/g, '').length;
    if (ziffern > 0 && ziffern < 6) return falsch('tel', 'Die Nummer ist zu kurz. Bitte gib deine ganze Handynummer ein, zum Beispiel 0176 1234567.');
    if (!/^\+?[\d ()\/-]{6,25}$/.test(t)) return falsch('tel', 'Bitte gib deine Handynummer nur mit Ziffern ein, zum Beispiel 0176 1234567.'); }
  if (k === 'mail') { const m = $('mail').value.trim(); $('mail').value = m;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m)) return falsch('mail', 'Bitte prüfe deine E-Mail-Adresse. Sie braucht ein @ und eine Endung wie .de oder .com.'); }
  if (k === 'trikot' && !K.trikot) { meld('Bitte wähle deine Trikotgröße. Unsicher? Der Rechner darunter hilft.'); return false; }
  if (k === 'anzug' && !K.anzug) { meld('Bitte wähle die Größe für den Trainingsanzug.'); return false; }
  if (k === 'pass') { const p = $('pass').value;
    if (p.length < 10) return falsch('pass', 'Dein Passwort hat erst ' + p.length + ' Zeichen. Es braucht mindestens 10.');
    if (new TextEncoder().encode(p).length > 72) return falsch('pass', 'Dein Passwort ist zu lang. Bitte kürze es etwas.'); }
  return true;
}
function weiter(){ const k = szenen()[i] && szenen()[i].dataset.k; if (k && !pruefen(k)) return; zeige(i + 1); }

/* ---------- Spind: Name, Mannschaft, Größe ---------- */
function nameZeigen(schwing){
  const n = $('name').value.trim().split(/\s+/).filter(Boolean);
  K.vorname = n[0] || ''; K.nachname = n.length > 1 ? n[n.length - 1] : '';
  $('kbRname').textContent = (K.nachname || K.vorname || 'Dein Name').toUpperCase();
  $('kbTapeName').textContent = K.vorname || 'Neuzugang';
  const r = $('kbRname'); r.style.fontSize = ''; const max = (r.parentElement.clientWidth || 200) * .74;
  if (r.scrollWidth > max) r.style.fontSize = Math.max(11, parseFloat(getComputedStyle(r).fontSize) * max / r.scrollWidth) + 'px';
  if (schwing && !ruhig) { const t = $('kbTrikot'); t.classList.remove('schwing'); void t.offsetWidth; t.classList.add('schwing'); }
  clearTimeout(T3.warte); T3.warte = setTimeout(trikotMalen, 350);
}

/* ---------- Echtes Trikot aus dem 3D-Modell wie im Partnerflow (0.99.319) ----------
   Dasselbe Modell aus unseren Produktfotos wie im Trikot-Creator, von hinten, mit dem Namen des
   Spielers statt „SV/BSC MÖRLENBACH“ und ohne Rückennummer. Klappt WebGL nicht, bleibt das Foto. */
const T3 = { v: null, laden: null, name: null, lauf: 0, warte: 0 };
const skript = src => new Promise((ok, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
function t3Buehne(){
  if (T3.v) return Promise.resolve(T3.v);
  if (!T3.laden) T3.laden = (async () => {
    if (!window.TRIKOT3D) await skript('trikot3d.js');
    try { await document.fonts.load('800 120px KbC'); } catch (e) {}
    const host = document.createElement('div'); host.setAttribute('aria-hidden', 'true'); host.inert = true;
    host.style.cssText = 'position:fixed;left:-3000px;top:0;width:720px;height:900px;pointer-events:none;opacity:0';
    document.body.appendChild(host);
    const v = TRIKOT3D.buehne(host, { three: 'vendor/three.min.js', kit: 'kit/', schrift: 'KbC', marken: false, rahmen: false });
    await v.bereit; T3.v = v; return v;
  })().catch(e => { T3.laden = null; throw e; });
  return T3.laden;
}
async function trikotMalen(){
  const name = (K.nachname || K.vorname || '').toUpperCase();
  if (T3.name === name) return; const lauf = ++T3.lauf;
  try {
    const v = await t3Buehne(); if (lauf !== T3.lauf) return;
    await v.setzen({ art: 'heim', grund: '#2f5fd0', akzent: '#ffffff', belegung: {}, rueckname: name || ' ', ohneNummer: true });
    v.detail(null, true); v.fokus('gesamt', true); v.drehen('hinten', true);
    const cv = await v.png({ breite: 720, hoehe: 900, ohneRahmen: true, grund: 'transparent' }); if (lauf !== T3.lauf) return;
    const t = $('kbTrikot'), img = t.querySelector('img'); img.src = zuschnitt(cv).toDataURL('image/png'); T3.name = name; t.classList.add('echt');
  } catch (e) { /* ohne WebGL bleibt das freigestellte Foto mit dem Namen darüber */ }
}
// Schneidet die durchsichtigen Ränder des gerenderten Trikots ab (0.99.322): vorher war das Trikot im Spind klein und der Name kaum lesbar.
function zuschnitt(cv){
  try {
    const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || (x1 - x0) < w * .2) return cv;
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(w - 1, x1 + 4); y1 = Math.min(h - 1, y1 + 4);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o;
  } catch (e) { return cv; }
}
function teamZeigen(){
  // Die Mannschaft wählt nie der Spieler, sondern die Leitung bei der Freigabe (Albert, 15.12.2026).
  const wert = K.neu === '1' ? 'Neuzugang' : K.neu === '0' ? 'Spielt schon hier' : '';
  $('kbTapeTeam').textContent = K.neu === '1' ? 'Neuzugang' : '';
  $('team').value = wert;
  document.querySelectorAll('[data-neu]').forEach(b => { const an = b.dataset.neu === K.neu; b.classList.toggle('an', an); b.setAttribute('aria-checked', String(an)); b.setAttribute('role', 'radio'); });
  const t = $('kbTape'); t.classList.remove('neu'); void t.offsetWidth; t.classList.add('neu');
}
function groesseZeigen(k){
  const g = k === 'anzug' ? K.anzug : K.trikot, tag = $('kbGroesse');
  tag.hidden = !g || (k !== 'trikot' && k !== 'anzug' && k !== 'fertig'); const gt = g === '2XL' ? 'XXL' : g; tag.textContent = k === 'anzug' ? 'Anzug ' + gt : gt;
  document.querySelectorAll('[data-gr]').forEach(b => { const an = K[b.dataset.gr] === b.dataset.wert; b.classList.toggle('an', an); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(an)); });
}
function rechnen(box){
  const zahl = (s, a, b) => { const n = parseFloat(String(s).replace(',', '.')); return n >= a && n <= b ? n : null; };
  const cm = zahl(box.querySelector('[data-r=cm]').value, 140, 215), kg = zahl(box.querySelector('[data-r=kg]').value, 40, 180);
  const erg = box.querySelector('.kb-rechner-erg');
  if (cm === null) { erg.textContent = 'Bitte deine Körpergröße in cm eintragen, zwischen 140 und 215.'; return; }
  if (kg === null) { erg.textContent = 'Bitte dein Gewicht in kg eintragen, zwischen 40 und 180.'; return; }
  const st = +((box.querySelector('[data-statur].an') || {}).dataset || { statur: 0 }).statur || 0;
  const brust = Math.round(60 + 0.52 * kg - 0.12 * (cm - 178) + st);
  let j = 0; while (j < GT.length - 1 && brust > GT[j][2] + 0.5) j++;
  j = Math.min(5, Math.max(1, j)); // bestellt wird S bis XXL (Albert, 15.12.2026)
  K.trikot = GT[j][0]; merken(); groesseZeigen('trikot');
  erg.replaceChildren(document.createTextNode('Geschätzter Brustumfang rund ' + brust + ' cm. Bei adidas ist das Größe '), Object.assign(document.createElement('b'), { textContent: GT[j][0] === '2XL' ? 'XXL' : GT[j][0] }),
    document.createTextNode('. Wir haben sie für dich gewählt.' + (cm > 189 ? ' Ab 1,90 m führt adidas Langgrößen, sag das gern deinem Trainer.' : '')));
}

/* ---------- Abschluss: kurze Übersicht ---------- */
function liste(){
  const dl = $('kbListe'); dl.replaceChildren();
  const g = $('geb').value ? $('geb').value.split('-').reverse().join('.') : '';
  [['Name', $('name').value.trim()], ['Neu bei uns', K.neu === '1' ? 'Ja, Neuzugang' : K.neu === '0' ? 'Nein, spielt schon hier' : ''], ['Geburtstag', g], ['Handy', $('tel').value], ['E-Mail', $('mail').value.trim()], ['Trikot', K.trikot], ['Anzug', K.anzug]]
    .forEach(([a, b]) => { if (!b) return; const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; dl.append(dt, dd); });
}

/* ---------- Welche Ansicht zeigt spielerstart.js gerade? ---------- */
function ansichtLesen(){
  const sicht = ['warten','installation','antrag','zugang','vergessen','leitung'].find(id => $(id) && !$(id).hidden) || 'antrag';
  if (body.dataset.ansicht === 'tuer' && sicht === 'antrag') return;   // Tür bleibt zu, bis sie geöffnet wird
  body.dataset.ansicht = sicht;
  if (sicht === 'warten') { body.dataset.spind = 'an'; bg('holz'); nameAusMerk(); groesseZeigen('fertig'); const f = $('kbFort'); if (f) f.style.width = '100%'; $('kbSchritt').textContent = ''; }
  if (sicht === 'installation') { body.dataset.spind = 'aus'; bg('bank'); storeHinweis(); }
}
/* Ist die iPhone-App im App Store (app_test_stand().iosStore), führt die Kabine dorthin statt zum Home-Bildschirm (0.99.322). */
const STORE = 'https://apps.apple.com/de/app/id6833882593';
let storeGefragt = false;
async function storeHinweis(){
  if (storeGefragt) return; storeGefragt = true;
  try {
    const c = window.SPIELERSTART_CFG; if (!c || !c.url) return;
    const r = await fetch(c.url + '/rest/v1/rpc/app_test_stand', { method: 'POST', headers: { apikey: c.anon, Authorization: 'Bearer ' + c.anon, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000) });
    const d = r.ok ? await r.json() : null; if (!d || d.iosStore !== true) return;
    const sec = $('installation'), h = sec && sec.querySelector('h1'), p = sec && sec.querySelector('p:not([id])'); if (!h || !p) return;
    h.textContent = 'Hol dir zuerst unsere App';
    p.textContent = 'Lade die SV/BSC-App aus dem App Store. Öffne sie und tippe auf „Als Spieler anmelden“. Dort kommst du wieder in die Kabine, und die Freigabe erreicht dich direkt auf deinem iPhone.';
    if (!$('kbStore')) { const a = Object.assign(document.createElement('a'), { id: 'kbStore', className: 'knopf', href: STORE, target: '_blank', rel: 'noopener', textContent: 'Zum App Store' }); p.after(a); }
    sec.dataset.store = '1';
  } catch (e) { /* ohne Antwort bleibt der Weg über den Home-Bildschirm */ }
}
function nameAusMerk(){
  if (!$('name').value && (K.vorname || K.nachname)) $('name').value = [K.vorname, K.nachname].filter(Boolean).join(' ');
  nameZeigen(false); teamZeigen();
}

/* ---------- Tür auf ---------- */
function tuerAuf(){
  if (body.classList.contains('tuer-auf')) return;
  body.classList.add('tuer-auf'); bg('bank');
  if (!ruhig) { body.classList.add('kb-flacker'); setTimeout(() => body.classList.remove('kb-flacker'), 1400); }
  try { if (navigator.vibrate) navigator.vibrate([12, 60, 8]); } catch (e) {}
  setTimeout(() => {
    body.classList.add('tuer-weg');
    const sicht = ['warten','installation'].find(id => $(id) && !$(id).hidden);
    if (sicht) { body.dataset.ansicht = 'tuer-offen'; ansichtLesen(); return; }
    body.dataset.ansicht = 'antrag'; zeige(0);
  }, ruhig ? 0 : 1250);
}

function start(){
  bg('nacht');
  // Schon abgeschickt oder wartend: ohne Tür direkt zum Spind
  let beleg = null; try { beleg = JSON.parse(localStorage.getItem('svbc_spielerstart_1')); } catch (e) {}
  if (beleg && beleg.abgesendet) { body.classList.add('tuer-auf', 'tuer-weg'); body.dataset.ansicht = 'warten'; }
  $('kbAuf').addEventListener('click', tuerAuf);
  document.addEventListener('click', ev => {
    const w = ev.target.closest('[data-weiter]'); if (w) { ev.preventDefault(); weiter(); return; }
    const z = ev.target.closest('[data-zurueck]'); if (z) { ev.preventDefault(); meld(''); zeige(Math.max(0, i - 1), true); return; }
    const n = ev.target.closest('[data-neu]'); if (n) { K.neu = n.dataset.neu; merken(); teamZeigen(); meld(''); return; }
    const g = ev.target.closest('[data-gr]'); if (g) { K[g.dataset.gr] = g.dataset.wert; merken(); groesseZeigen(g.dataset.gr); meld('');
      if (!ruhig) { const tr = $('kbTrikot'); tr.classList.remove('schwing'); void tr.offsetWidth; tr.classList.add('schwing'); } try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} return; }
    const gl = ev.target.closest('[data-gleich]'); if (gl) { K.anzug = K.trikot; merken(); groesseZeigen('anzug'); gl.hidden = true; return; }
    const st = ev.target.closest('[data-statur]'); if (st) { st.parentElement.querySelectorAll('[data-statur]').forEach(b => b.classList.toggle('an', b === st)); return; }
    const r = ev.target.closest('[data-rechnen]'); if (r) { rechnen(r.closest('.kb-rechner')); return; }
  });
  // Enter geht einen Schritt weiter statt abzuschicken; abgeschickt wird nur im letzten Schritt
  document.getElementById('formular').addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT' || ev.target.type === 'checkbox') return;
    const k = szenen()[i] && szenen()[i].dataset.k; if (k === 'fertig') return;
    ev.preventDefault(); weiter();
  }, true);
  document.getElementById('formular').addEventListener('submit', () => { merken(true); }, true);
  $('name').addEventListener('input', () => nameZeigen(false));
  $('name').addEventListener('change', () => { nameZeigen(true); merken(); });
  // Meldet spielerstart.js beim Absenden einen Fehler an einem Feld, springen wir zu dessen Schritt
  new MutationObserver(() => {
    const f = document.querySelector('#formular [aria-invalid=true]'); if (!f) return;
    const sz = f.closest('.kb-sz'); const j = szenen().indexOf(sz); if (j >= 0 && j !== i) zeige(j, true);
  }).observe($('formular'), { attributes: true, subtree: true, attributeFilter: ['aria-invalid'] });
  new MutationObserver(ansichtLesen).observe(document.querySelector('.kb-main'), { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  nameAusMerk(); groesseZeigen('');
  window.KABINE = { zeige: j => zeige(j), tuerAuf, K, get i(){ return i; } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
