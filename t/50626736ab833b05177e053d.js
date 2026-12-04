if(typeof shHomeKarte === 'function'){ const _hk = shHomeKarte; shHomeKarte = async function(){ const r = await _hk.apply(this, arguments);
  try{ const k = document.getElementById('shHome'), x = SH.hin; if(k && x && x.id && !k.querySelector('.sh-lesen')){ const akt = k.querySelector('.sh-akt');
      if(akt){ const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sh-lesen'; b.textContent = 'Doppelpass anschauen'; b.onclick = () => hvaAnschauen(x.id); akt.prepend(b);
        akt.querySelectorAll('#shHomeHeft, #shHomeAuf').forEach(e => e.classList.add('ghost')); } } }catch(e){}
  return r; }; }

(function(){var s=document.createElement('style');s.textContent="/* Doppelpass anschauen und Artikel hineinziehen (svm136.js) */\n.sh-lesen{font-weight:800;}\n.hva-gross{min-height:52px;font-size:16px;}\n.sh-akt .sh-lesen{flex:1 1 220px;}\n/* Leseansicht: ruhig, große Pfeile auch am Handy */\n.hv.lesen .hv-buehne{grid-template-columns:64px minmax(0,1fr) 64px;gap:10px;}\n.hv.lesen .hv-nav{width:64px;height:88px;font-size:44px;border-width:2px;}\n.hv.lesen .hv-seite[data-i]{cursor:default;}\n.hv.lesen .hv-ed{display:none;}\n.hv.lesen .hv-leiste .hv-ch{min-width:44px;height:48px;font-size:16px;}\n.hv.lesen .hv-wo{font-size:17px;font-weight:750;margin:14px 0 10px;}\n@media (max-width:560px){\n  .hv.lesen .hv-buehne{grid-template-columns:1fr 1fr;grid-template-areas:\"buch buch\" \"vor weiter\";gap:12px;}\n  .hv.lesen .hv-buehne .hv-buch{grid-area:buch;}\n  .hv.lesen .hv-buehne #hvVor{grid-area:vor;display:grid;width:auto;height:64px;}\n  .hv.lesen .hv-buehne #hvWeiter{grid-area:weiter;display:grid;width:auto;height:64px;}\n}\n/* Vollbild */\n#hvHaupt.voll{position:fixed;inset:0;z-index:56;margin:0;padding:12px 12px 16px;overflow:auto;background:var(--bg,#05070c);align-content:start;}\n#hvHaupt.voll .hv-buch{max-width:min(1200px,calc((100vh - 190px) * 1.414));}\n#hvHaupt.voll .hv-buch.einzel{max-width:min(640px,max(300px,calc((100vh - 190px) * .707)));}\n.hva-vollzu{display:none;justify-self:end;min-height:48px;min-width:120px;font-size:16px;}\n#hvHaupt.voll .hva-vollzu{display:inline-flex;align-items:center;justify-content:center;}\nhtml.hva-voll body{overflow:hidden;}\n/* Artikel hineinziehen */\n.hva-zone{margin:12px 0 0;padding:16px;border:2px dashed var(--line);border-radius:14px;text-align:center;font-size:16px;font-weight:650;color:var(--ink2);cursor:pointer;min-height:56px;display:grid;place-items:center;}\n.hva-zone:hover,.hva-zone:focus-visible{border-color:var(--brand);color:var(--ink);outline:none;}\n.hva-zone.hva-an{border-color:var(--brand);background:rgba(90,130,255,.12);color:var(--ink);}\n.hv-seite.hva-ziel{outline:4px solid var(--brand);outline-offset:3px;}\n#hvHaupt.hva-an{outline:3px dashed var(--brand);outline-offset:4px;border-radius:12px;}\n.hva-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0 0;padding:12px 14px;font-size:16px;}\n.hva-bar>span{flex:1 1 240px;}\n.hva-bar .btn{min-height:48px;}\n.hva-warn{color:#b45309;}\n@media (prefers-reduced-motion:reduce){ .hva-zone{transition:none;} }\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.178 · Reiter „Drops“ im Partner-Bereich
   Albert, 27.11.2026: Albert und Lukas sehen alle Vorbestellungen der Drops in der App, ohne ins Shop-Backoffice zu müssen,
   und wissen genau, was bestellt werden muss. Nach dem Ende kommt einmal eine Zusammenfassung (270_drops_reiter.sql).
   - Sehen darf, wer im Shop-Backoffice darf: Admin oder Recht „shop“ (geprüft auf dem Server über shop.pruefen).
   - Daten: app_drops() (Liste), shop_bo_vorbestellungen(slug) (Drop, Größen, Bestellungen), shop_bo_vorbestellung_status(id, status).
   - Adresse, Handy und E-Mail stehen nur in der Einzelansicht und in der CSV-Datei, nie in Liste, Mitteilung oder Konsole.
   ===================================================================== */
const DRP = { drops:null, slug:null, d:null, q:'', st:'alle', fehler:'', uhr:null, geladen:0 };
const DRP_ERW = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const DRP_ST = { neu:'Neu', bestaetigt:'Bestätigt', storniert:'Storniert' };
function drpDarf(){ return svRole() === 'admin' || (typeof svDarf === 'function' && svDarf('shop') === true); }
function drpEur(c){ return ((Number(c) || 0) / 100).toLocaleString('de-DE', { style:'currency', currency:'EUR' }); }
function drpKind(g){ return /^[0-9]+$/.test(String(g || '')); }
function drpGrName(g){ return drpKind(g) ? 'Kinder ' + g : String(g || ''); }
function drpZeit(t){ const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('de-DE', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) + ' Uhr'; }
function drpRest(ms){ if(ms <= 0) return ''; const m = Math.round(ms / 60000), t = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  return t ? `${t} Tag${t > 1 ? 'e' : ''} ${h} Std.` : h ? `${h} Std. ${mm} Min.` : `${mm} Min.`; }

/* Stand eines Drops: noch nicht offen, offen, vorbei */
function drpFortschritt(dr){ const a = new Date(dr.start_at).getTime(), e = new Date(dr.ende_at).getTime(), j = Date.now() + (DRP.versatz || 0); return e > a ? Math.max(0, Math.min(100, Math.round((j - a) / (e - a) * 100))) : 100; }
function drpStand(dr){ const jetzt = Date.now() + (DRP.versatz || 0), a = new Date(dr.start_at).getTime(), e = new Date(dr.ende_at).getTime();
  if(jetzt < a) return { k:'bald', t:'Startet ' + drpZeit(dr.start_at), rest:drpRest(a - jetzt) };
  if(jetzt < e) return { k:'offen', t:'Läuft', rest:drpRest(e - jetzt) };
  return { k:'vorbei', t:'Vorbei seit ' + drpZeit(dr.ende_at), rest:'' }; }

/* Größen zählen (ohne Stornierte), Erwachsene und Kinder getrennt, Umsatz nach Preis je Art */
function drpZaehlen(D){ const L = (D && D.liste) || [], dr = (D && D.drop) || {}, g = {};
  L.forEach(v => { if(v.status !== 'storniert') g[v.groesse] = (g[v.groesse] || 0) + 1; });
  const pk = Number(dr.preis_kinder_cent) || Number(dr.preis_cent) || 0, pe = Number(dr.preis_cent) || 0;
  const erw = DRP_ERW.filter(x => g[x]).map(x => [x, g[x]]).concat(Object.keys(g).filter(x => !drpKind(x) && !DRP_ERW.includes(x)).sort().map(x => [x, g[x]]));
  const kind = Object.keys(g).filter(drpKind).sort((a, b) => a - b).map(x => [x, g[x]]);
  const nE = erw.reduce((s, x) => s + x[1], 0), nK = kind.reduce((s, x) => s + x[1], 0);
  return { erw, kind, nE, nK, n:nE + nK, umsatz:nE * pe + nK * pk, uE:nE * pe, uK:nK * pk,
    personen:new Set(L.filter(v => v.status !== 'storniert').map(drpPersonKey)).size,
    auftraege:new Set(L.filter(v => v.status !== 'storniert').map(v => v.auftrag || v.id)).size,
    neu:L.filter(v => v.status === 'neu').length }; }

/* Text für den Lieferanten, ohne Namen */
function drpLieferText(D){ const Z = drpZaehlen(D), dr = D.drop || {};
  const z = [`${dr.titel || 'Drop'}: ${Z.n} Teile`];
  if(Z.erw.length) z.push('', `Erwachsene (${Z.nE}):`, ...Z.erw.map(([g, n]) => `${g}: ${n}`));
  if(Z.kind.length) z.push('', `Kinder (${Z.nK}):`, ...Z.kind.map(([g, n]) => `${g}: ${n}`));
  return z.join('\n'); }

/* Preis je Teil: Kindergrößen zum Kinderpreis, sonst Erwachsenenpreis */
function drpPreis(v, dr){ dr = dr || (DRP.d && DRP.d.drop) || {}; const pe = Number(dr.preis_cent) || 0; return drpKind(v.groesse) ? (Number(dr.preis_kinder_cent) || pe) : pe; }
/* Wer hat wie viel: alle Teile einer Person zusammen (gleiche E-Mail, sonst gleicher Name), neueste Person oben */
function drpPersonKey(v){ return String(v.email || '').trim().toLowerCase() || ('n:' + String(v.name || '').trim().toLowerCase()); }
function drpPersonen(L){ const m = new Map();
  (L || []).forEach(v => { const k = drpPersonKey(v); if(!m.has(k)) m.set(k, []); m.get(k).push(v); });
  const A = [...m.values()].map(t => t.sort((a, b) => (a.nr || 0) - (b.nr || 0)));
  A.sort((a, b) => String(b[b.length - 1].created_at).localeCompare(String(a[a.length - 1].created_at)));
  return A; }
/* Bestellungen nach Auftrag zusammenfassen: Teile einer gemeinsamen Bestellung stehen zusammen */
function drpAuftraege(L){ const m = new Map();
  (L || []).forEach(v => { const k = v.auftrag || v.id; if(!m.has(k)) m.set(k, []); m.get(k).push(v); });
  const A = [...m.values()].map(t => t.sort((a, b) => (a.nr || 0) - (b.nr || 0)));
  A.sort((a, b) => String(b[0].created_at).localeCompare(String(a[0].created_at)));
  return A; }
function drpPasst(t){ const q = DRP.q.trim().toLowerCase();
  if(DRP.st !== 'alle' && !t.some(v => v.status === DRP.st)) return false;
  if(!q) return true;
  return t.some(v => String(v.name || '').toLowerCase().includes(q) || String(v.nr) === q.replace(/^nr\.?\s*/, '') || String(v.ort || '').toLowerCase().includes(q)); }

async function drpLaden(neu){
  if(!DRP.drops || neu){ DRP.drops = await svtRpc('app_drops', {}); }
  if(!DRP.slug || !DRP.drops.some(x => x.slug === DRP.slug)){ const of = DRP.drops.find(x => drpStand(x).k === 'offen'); DRP.slug = (of || DRP.drops[0] || {}).slug || null; }
  if(DRP.drops[0] && DRP.drops[0].jetzt) DRP.versatz = new Date(DRP.drops[0].jetzt).getTime() - Date.now();
  DRP.d = DRP.slug ? await svtRpc('shop_bo_vorbestellungen', { p_slug:DRP.slug }) : null;
  DRP.geladen = Date.now(); }

async function drpRender(B){
  if(!drpDarf()){ B.innerHTML = '<div class="card"><div class="empty">Die Drops sehen Admins und wer den Shop betreut.</div></div>'; return; }
  if(!DRP.d) B.innerHTML = '<div class="card"><div class="empty">Lade Drops …</div></div>';
  try{ await drpLaden(!DRP.drops); DRP.fehler = ''; }catch(e){ DRP.fehler = (e && e.message) || String(e); }
  if(SPO.view !== 'drops' || !B.isConnected) return;
  drpZeichnen(B); drpUhr(B); }

function drpZeichnen(B){
  if(DRP.fehler){ B.innerHTML = `<div class="card"><div class="empty">⚠️ ${svEsc(DRP.fehler)}</div><div class="btnrow"><button type="button" class="btn ghost" id="drpNochmal">Noch einmal laden</button></div></div>`;
    B.querySelector('#drpNochmal').onclick = () => { DRP.drops = null; drpRender(B); }; return; }
  if(!DRP.d || !DRP.d.drop){ B.innerHTML = '<div class="card"><div class="empty">Noch kein Drop angelegt.</div></div>'; return; }
  const D = DRP.d, dr = D.drop, S = drpStand(dr), Z = drpZaehlen(D), A = drpPersonen(D.liste).filter(drpPasst);
  const tab = (titel, R, n) => R.length ? `<div class="drp-gr"><h4>${titel} <span>${n}</span></h4><table class="drp-tab"><tbody>${R.map(([g, k]) => `<tr><th>${svEsc(g)}</th><td><span class="drp-bar" style="--w:${Math.max(6, Math.round(k / Math.max(1, ...R.map(x => x[1])) * 100))}%"></span><b>${k}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>Summe</th><td><b>${n}</b></td></tr></tfoot></table></div>` : '';
  const zeile = t => { const v = t[0], st = t.every(x => x.status === 'storniert') ? 'storniert' : t.some(x => x.status === 'neu') ? 'neu' : 'bestaetigt',
      aktiv = t.filter(x => x.status !== 'storniert'), summe = aktiv.reduce((n, x) => n + drpPreis(x, dr), 0);
    return `<button type="button" class="drp-z drp-${st}" data-drpa="${svEsc(drpPersonKey(v))}"><span class="drp-z-k"><b>${svEsc(v.name)}</b><small>${aktiv.length} ${aktiv.length === 1 ? 'Teil' : 'Teile'} · Nr. ${t.map(x => x.nr).join(', ')} · ${svEsc(drpZeit(t[t.length - 1].created_at))}</small></span>
      <span class="drp-z-eur">${drpEur(summe)}</span>
      <span class="drp-z-t">${t.map(x => `<i class="${x.status === 'storniert' ? 'weg' : ''}">${svEsc(drpGrName(x.groesse))}</i>`).join('')}</span><span class="drp-st">${DRP_ST[st]}</span></button>`; };
  const wahl = (DRP.drops || []).length > 1 ? `<select id="drpWahl" aria-label="Drop wählen">${DRP.drops.map(x => `<option value="${svEsc(x.slug)}"${x.slug === DRP.slug ? ' selected' : ''}>${svEsc(x.titel)}</option>`).join('')}</select>` : '';
  B.innerHTML = `<div class="card drp">
    <div class="drp-kopf"><div><h3 class="trh drp-ti">${(typeof SVI === 'function' ? SVI('layers') : '')} ${svEsc(dr.titel)}</h3><p class="note"><span class="drp-lauf drp-${S.k}">${svEsc(S.t)}</span>${S.rest ? ` · noch <b id="drpRest">${svEsc(S.rest)}</b>${S.k === 'offen' ? ' bis Ende ' + svEsc(drpZeit(dr.ende_at)) : ''}` : ''}</p>${S.k === 'offen' ? `<div class="drp-zeit" role="progressbar" aria-label="Zeit des Drops" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${drpFortschritt(dr)}"><i id="drpZeitBalken" style="width:${drpFortschritt(dr)}%"></i></div>` : ''}</div>
      <div class="drp-kn">${wahl}<button type="button" class="btn ghost" id="drpNeu" title="Neu laden">${(typeof SVI === 'function' ? SVI('refresh') : '')} Neu laden</button></div></div>
    <div class="drp-k">
      <div class="drp-t"><span>Teile</span><b>${Z.n}</b><small>${Z.nE} Erwachsene · ${Z.nK} Kinder</small></div>
      <div class="drp-t"><span>Besteller</span><b>${Z.personen}</b><small>Ø ${drpEur(Z.personen ? Z.umsatz / Z.personen : 0)} je Person</small></div>
      <div class="drp-t drp-gut"><span>Einnahmen gesamt</span><b>${drpEur(Z.umsatz)}</b><small>${Z.nE} × ${drpEur(dr.preis_cent)} = ${drpEur(Z.uE)}${Z.nK ? `<br>${Z.nK} × ${drpEur(dr.preis_kinder_cent || dr.preis_cent)} = ${drpEur(Z.uK)}` : ''}</small></div>
      <div class="drp-t${Z.neu ? ' drp-warn' : ''}"><span>Noch nicht bestätigt</span><b>${Z.neu}</b><small>${Z.neu ? 'Teile im Stand „Neu“' : 'alles bestätigt'}</small></div>
    </div>
    <h4 class="drp-h">Was bestellen wir?</h4>
    ${Z.n ? `<div class="drp-grn">${tab('Erwachsene', Z.erw, Z.nE)}${tab('Kinder', Z.kind, Z.nK)}</div>
      <div class="btnrow"><button type="button" class="btn" id="drpKopie">${(typeof SVI === 'function' ? SVI('copy') : '')} Kopieren für den Lieferanten</button><button type="button" class="btn ghost" id="drpCsv">${typeof SVI === 'function' ? SVI('download') : '⬇'} CSV mit allen Bestellungen</button></div>`
      : '<p class="note">Noch keine Vorbestellung. Sobald jemand bestellt, steht es hier, und Albert und Lukas bekommen eine Mitteilung.</p>'}
    <h4 class="drp-h">Wer hat wie viel?</h4>
    <div class="drp-filter"><input type="search" id="drpQ" placeholder="Name, Ort oder Nummer" value="${svEsc(DRP.q)}" aria-label="Bestellungen durchsuchen">
      <div class="drp-chips" role="group" aria-label="Stand">${[['alle', 'Alle'], ['neu', 'Neu'], ['bestaetigt', 'Bestätigt'], ['storniert', 'Storniert']].map(([k, l]) => `<button type="button" class="chip${DRP.st === k ? ' on' : ''}" data-drpst="${k}" aria-pressed="${DRP.st === k}">${l}</button>`).join('')}</div></div>
    <div class="drp-liste">${A.length ? A.map(zeile).join('') : `<p class="note">${(D.liste || []).length ? 'Nichts gefunden.' : 'Noch keine Bestellungen.'}</p>`}</div>
  </div>`;
  const w = B.querySelector('#drpWahl'); if(w) w.onchange = () => { DRP.slug = w.value; DRP.d = null; drpRender(B); };
  B.querySelector('#drpNeu').onclick = () => { DRP.drops = null; drpRender(B); };
  const k = B.querySelector('#drpKopie'); if(k) k.onclick = () => drpKopieren(drpLieferText(D));
  const c = B.querySelector('#drpCsv'); if(c) c.onclick = () => drpCsv(D);
  const q = B.querySelector('#drpQ'); q.oninput = () => { DRP.q = q.value; const p = q.selectionStart; drpZeichnen(B); const n = B.querySelector('#drpQ'); n.focus(); try{ n.setSelectionRange(p, p); }catch(e){} };
  B.querySelectorAll('[data-drpst]').forEach(b => b.onclick = () => { DRP.st = b.dataset.drpst; drpZeichnen(B); });
  B.querySelectorAll('[data-drpa]').forEach(b => b.onclick = () => drpDetail(b.dataset.drpa, B)); }

/* Restzeit läuft mit, alle zwei Minuten kommen neue Bestellungen dazu (nie während ein Fenster offen ist oder jemand tippt) */
function drpUhr(B){ clearInterval(DRP.uhr);
  DRP.uhr = setInterval(() => {
    if(SPO.view !== 'drops' || !B.isConnected){ clearInterval(DRP.uhr); return; }
    const r = B.querySelector('#drpRest'); if(r && DRP.d && DRP.d.drop){ const S = drpStand(DRP.d.drop); if(S.rest) r.textContent = S.rest; const zb = B.querySelector('#drpZeitBalken'); if(zb){ const pz = drpFortschritt(DRP.d.drop); zb.style.width = pz + '%'; zb.parentElement.setAttribute('aria-valuenow', pz); } }
    if(Date.now() - DRP.geladen > 120000 && !document.hidden && !document.querySelector('#overlay.open') && document.activeElement?.id !== 'drpQ'){
      DRP.geladen = Date.now(); drpLaden(true).then(() => { if(SPO.view === 'drops' && B.isConnected && !document.querySelector('#overlay.open')) drpZeichnen(B); }).catch(() => {}); }
  }, 20000); }

async function drpKopieren(txt){
  try{ await navigator.clipboard.writeText(txt); kToast('✓ Kopiert'); }
  catch(e){ const M = svModal(`<div class="drp-sheet"><h2>Text für den Lieferanten</h2><p class="msub">Markieren und kopieren.</p><textarea readonly rows="12" class="drp-txt">${svEsc(txt)}</textarea></div>`);
    const t = M.querySelector('textarea'); t.focus(); t.select(); } }

function drpCsv(D){ const z = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
  const kopf = ['Nr.', 'Bestellung', 'Datum', 'Name', 'Straße', 'PLZ', 'Ort', 'Handy', 'E-Mail', 'Größe', 'Art', 'Preis', 'Stand'];
  const nr = new Map(); drpAuftraege(D.liste).slice().reverse().forEach((t, i) => nr.set(t[0].auftrag || t[0].id, i + 1));
  const L = (D.liste || []).slice().sort((a, b) => (a.nr || 0) - (b.nr || 0));
  const zeilen = L.map(v => [v.nr, nr.get(v.auftrag || v.id), drpZeit(v.created_at), v.name, v.strasse, v.plz, v.ort, v.handy, v.email, v.groesse, drpKind(v.groesse) ? 'Kinder' : 'Erwachsene', (drpPreis(v, D.drop) / 100).toFixed(2).replace('.', ','), DRP_ST[v.status] || v.status].map(z).join(';'));
  const txt = '﻿' + [kopf.map(z).join(';')].concat(zeilen).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type:'text/csv;charset=utf-8' }));
  a.download = 'drop-' + (D.drop.slug || 'vorbestellungen') + '-' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

/* Einzelansicht: Adresse und Kontakt nur hier; Stand je Teil ändern, Storno nur mit Rückfrage im Fenster */
function drpDetail(key, B){
  const t = (DRP.d.liste || []).filter(v => drpPersonKey(v) === key).sort((a, b) => (a.nr || 0) - (b.nr || 0)); if(!t.length) return;
  const v = t[0];
  const M = svModal(`<div class="drp-sheet"><h2>${svEsc(v.name)}</h2><p class="msub">${t.filter(x => x.status !== 'storniert').length} ${t.filter(x => x.status !== 'storniert').length === 1 ? 'Teil' : 'Teile'} · zusammen <b>${drpEur(t.filter(x => x.status !== 'storniert').reduce((n, x) => n + drpPreis(x), 0))}</b> · zuerst bestellt ${svEsc(drpZeit(v.created_at))}</p>
    <div class="drp-adr"><div>${svEsc(v.strasse)}<br>${svEsc(v.plz)} ${svEsc(v.ort)}</div>
      <div><a href="tel:${svEsc(String(v.handy || '').replace(/[^0-9+]/g, ''))}">${svEsc(v.handy)}</a><br><a href="mailto:${svEsc(v.email)}">${svEsc(v.email)}</a></div></div>
    <div class="drp-teile">${t.map((x, i) => `<div class="drp-teil" data-drpid="${svEsc(x.id)}"><div><b>${svEsc(drpGrName(x.groesse))}</b><small>${drpEur(drpPreis(x))} · Nr. ${x.nr}${t.length > 1 ? ` · Teil ${i + 1} von ${t.length}` : ''}</small></div>
      <div class="drp-chips">${['neu', 'bestaetigt', 'storniert'].map(s => `<button type="button" class="chip${x.status === s ? ' on' : ''}" data-drps="${s}" aria-pressed="${x.status === s}">${DRP_ST[s]}</button>`).join('')}</div></div>`).join('')}</div>
    ${t.length > 1 && t.some(x => x.status === 'neu') ? '<div class="btnrow"><button type="button" class="btn" id="drpAlleOk">Alle Teile bestätigen</button></div>' : ''}
    <p class="drp-frage" id="drpFrage" hidden></p></div>`);
  const setzen = async (ids, s) => { try{ for(const id of ids) await svtRpc('shop_bo_vorbestellung_status', { p_id:id, p_status:s });
      ids.forEach(id => { const x = DRP.d.liste.find(y => y.id === id); if(x) x.status = s; });
      kToast(s === 'storniert' ? '✓ Storniert' : '✓ Gespeichert'); closeOverlay(); drpZeichnen(B); }
    catch(e){ kToast('⚠️ ' + ((e && e.message) || e)); } };
  M.querySelectorAll('[data-drpid]').forEach(row => row.querySelectorAll('[data-drps]').forEach(b => b.onclick = () => {
    const id = row.dataset.drpid, s = b.dataset.drps, x = t.find(y => y.id === id); if(!x || x.status === s) return;
    if(s !== 'storniert') return setzen([id], s);
    const f = M.querySelector('#drpFrage'); f.hidden = false;
    f.innerHTML = `Teil ${svEsc(drpGrName(x.groesse))} (Nr. ${x.nr}) wirklich stornieren? Es zählt dann nicht mehr mit. <span class="btnrow"><button type="button" class="btn danger" id="drpJa">Ja, stornieren</button><button type="button" class="btn ghost" id="drpNein">Nein</button></span>`;
    f.querySelector('#drpJa').onclick = () => setzen([id], 'storniert'); f.querySelector('#drpNein').onclick = () => { f.hidden = true; }; }));
  const alle = M.querySelector('#drpAlleOk'); if(alle) alle.onclick = () => setzen(t.filter(x => x.status === 'neu').map(x => x.id), 'bestaetigt'); }

/* Reiter im Partner-Bereich (wie die Shop-Finanzen nur für Berechtigte), Gruppe „Übersicht“ */
if(typeof S120_GRUPPEN !== 'undefined'){ const g = S120_GRUPPEN.find(x => x[0] === 'start'); if(g && !g[2].includes('drops')) g[2].push('drops'); }
{ const _sr137 = spoRender; spoRender = async function(){ const r = await _sr137.apply(this, arguments);
  try{ const seg = document.querySelector('#panel-sponsoring .spo-seg');
    if(seg && drpDarf() && !seg.querySelector('[data-spov="drops"]')){ const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.spov = 'drops'; b.textContent = 'Drops';
      if(SPO.view === 'drops') b.classList.add('on');
      const nach = seg.querySelector('[data-spov="termine"]') || seg.querySelector('[data-spov="zentrale"]'); if(nach && nach.nextSibling) seg.insertBefore(b, nach.nextSibling); else seg.appendChild(b);
      b.onclick = () => { SPO.view = 'drops'; seg.querySelectorAll('[data-spov]').forEach(x => x.classList.toggle('on', x === b)); spoBody(); }; } }catch(e){ console.warn('Drops', e); }
  return r; }; }
{ const _sb137 = spoBody; spoBody = function(){ if(SPO.view === 'drops'){ const B = document.getElementById('spoB'); if(B) drpRender(B); try{ if(typeof s120Zeig === 'function') s120Zeig(); }catch(e){} return; } return _sb137.apply(this, arguments); }; }

/* Adresse #drops (aus der Mitteilung) öffnet den Reiter */
function drpAusAdresse(h){ if(!/^#?drops$/.test(String(h || ''))) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate');
    if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done') && typeof SVU !== 'undefined' && SVU && SVU.id){ if(drpDarf() && typeof n88Partner === 'function') n88Partner('drops'); }
    else if(Date.now() - t0 < 60000) setTimeout(los, 400); };
  los(); return true; }
if(typeof svZiel === 'function'){ const _z137 = svZiel; svZiel = function(h){ if(drpAusAdresse(h)) return Promise.resolve(true); return _z137.apply(this, arguments); }; }
window.addEventListener('hashchange', () => { if(location.hash === '#drops'){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} drpAusAdresse('drops'); } });

/* Mitteilungen zu Vorbestellungen und zum Drop-Ende: Knopf direkt zur Bestellübersicht statt „Adminbereich“ */
if(typeof svzInhalt === 'function'){ const _zi137 = svzInhalt; svzInhalt = async function(m){ const x = await _zi137.apply(this, arguments);
  const d = (m && m.data) || {};
  if((d.shop === 'vorbestellung' || d.shop === 'drop_abschluss') && drpDarf()) x.knopf = `<button class="btn" type="button" data-drpgo="1">${(typeof SVI === 'function' ? SVI('layers') : '')} Zur Bestellübersicht</button>`;
  return x; }; }
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-drpgo]'); if(!b) return;
  e.preventDefault(); try{ closeOverlay(); }catch(x){} setTimeout(() => { if(typeof n88Partner === 'function') n88Partner('drops'); else { SPO.view = 'drops'; goTab('sponsoring'); } }, 60); });

(function(){var s=document.createElement('style');s.textContent="/* Reiter „Drops“ (svm137.js) */\n.drp-kopf{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:flex-start;}\n.drp-kn{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}\n.drp-kn select{min-height:40px;border-radius:12px;padding:0 10px;}\n.drp-lauf{display:inline-block;padding:2px 9px;border-radius:999px;font-weight:700;font-size:12.5px;border:1px solid var(--line2);}\n.drp-lauf.drp-offen{background:rgba(34,197,94,.16);border-color:rgba(34,197,94,.5);}\n.drp-lauf.drp-bald{background:rgba(234,179,8,.14);border-color:rgba(234,179,8,.45);}\n.drp-lauf.drp-vorbei{background:rgba(148,163,196,.12);}\n.drp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0 6px;}\n.drp-t{padding:12px 14px;border-radius:16px;border:1px solid var(--line2);background:rgba(148,163,196,.06);min-width:0;}\n.drp-t span{display:block;font-size:12.5px;color:var(--ink3);}\n.drp-t b{display:block;font-size:24px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums;}\n.drp-t small{display:block;font-size:12px;color:var(--ink3);margin-top:3px;line-height:1.35;}\n.drp-t.drp-warn{border-color:rgba(234,179,8,.55);}\n.drp-h{margin:18px 0 8px;font-size:15px;}\n.drp-grn{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;}\n.drp-gr h4{margin:0 0 6px;font-size:13px;color:var(--ink3);font-weight:700;}\n.drp-gr h4 span{float:right;font-variant-numeric:tabular-nums;}\n.drp-tab{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;}\n.drp-tab th{text-align:left;width:64px;padding:5px 0;font-weight:700;}\n.drp-tab td{padding:5px 0;display:flex;align-items:center;gap:8px;}\n.drp-tab td b{min-width:28px;text-align:right;}\n.drp-bar{display:block;height:10px;border-radius:6px;background:var(--acc,#f59e0b);width:var(--w);max-width:calc(100% - 40px);}\n.drp-tab tfoot th,.drp-tab tfoot td{border-top:1px solid var(--line2);padding-top:7px;}\n.drp-tab tfoot td{justify-content:flex-end;}\n.drp-filter{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;}\n.drp-filter input{flex:1 1 200px;min-height:40px;border-radius:12px;padding:0 12px;}\n.drp-chips{display:flex;flex-wrap:wrap;gap:6px;}\n.drp-liste{display:flex;flex-direction:column;gap:6px;}\n.drp-z{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid var(--line2);background:rgba(148,163,196,.05);color:inherit;font:inherit;cursor:pointer;min-height:48px;}\n.drp-z:hover{background:rgba(148,163,196,.12);}\n.drp-z-k{flex:1 1 auto;min-width:0;}\n.drp-z-k b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.drp-z-k small{display:block;color:var(--ink3);font-size:12px;}\n.drp-z-t{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;}\n.drp-z-t i{font-style:normal;font-weight:700;font-size:12.5px;padding:2px 8px;border-radius:8px;border:1px solid var(--line2);}\n.drp-z-t i.weg{text-decoration:line-through;opacity:.55;}\n.drp-st{font-size:12px;color:var(--ink3);min-width:74px;text-align:right;}\n.drp-z.drp-neu .drp-st{color:#eab308;font-weight:700;}\n.drp-z.drp-storniert{opacity:.6;}\n.drp-sheet .drp-adr{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:8px 0 14px;padding:12px;border-radius:14px;border:1px solid var(--line2);line-height:1.5;word-break:break-word;}\n.drp-teile{display:flex;flex-direction:column;gap:8px;}\n.drp-teil{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line2);}\n.drp-teil small{display:block;color:var(--ink3);font-size:12px;}\n.drp-frage{margin-top:12px;padding:10px 12px;border-radius:12px;border:1px solid rgba(239,68,68,.5);background:rgba(239,68,68,.08);}\n.drp-frage .btnrow{margin-top:8px;}\n.drp-txt{width:100%;font:13px/1.45 ui-monospace,monospace;}\n@media (max-width:560px){ .drp-z{flex-wrap:wrap;} .drp-z-t{justify-content:flex-start;} .drp-st{min-width:0;} }\n.drp-teil .chip.on{background:rgba(59,130,246,.16);border-color:rgba(59,130,246,.65);font-weight:800;}\n.drp-z-eur{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:84px;text-align:right}\n.drp-t.drp-gut{border-color:rgba(34,197,94,.5)}\n.drp-t small br{display:block}\n@media (max-width:560px){ .drp-z-eur{order:3;min-width:0} }\n\n.drp-ti{display:flex;align-items:center;gap:8px;}.drp-ti svg{width:20px;height:20px;flex:none;}\n.drp-zeit{height:6px;border-radius:999px;background:rgba(148,163,196,.2);margin-top:8px;overflow:hidden;max-width:360px;}\n.drp-zeit i{display:block;height:100%;border-radius:999px;background:var(--acc,#f59e0b);transition:width .6s ease-out;}\n.drp .btn svg,.drp-kn .btn svg,[data-drpgo] svg{width:1.1em;height:1.1em;vertical-align:-.15em;margin-right:.35em;}\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.186 · Doppelpass: Fotos ohne Anschnitt, ziehen, Text weicht aus
   Albert, 03.12.2026: „Bilder niemals abschneiden.“ und „Fotos soll man ziehen können und Text dann dynamisch weichen.“
   - Ein Foto auf einer Textseite wird immer ganz gezeigt (Seitenverhältnis des Bildes, kein Zuschnitt mehr).
   - Es steht über beide Spalten (s = 0), in der linken (1) oder in der rechten Spalte (2), auf beliebiger Höhe (y in mm).
     Ohne Angabe: Querformat über beide Spalten, Hochformat und Quadrat in der rechten Spalte, jeweils oben.
   - Der Text läuft in zwei Spalten um das Foto herum: darüber und darunter, in der freien Spalte daneben.
   - In der Vorschau zieht man das Foto mit Maus oder Finger: links, Mitte, rechts, hoch und runter. Gespeichert wird mit der Seite
     in daten.bild = { s, y } (274_heft_foto_lage.sql erlaubt das Feld).
   Überschreibt hsTextTeil aus svm105.js. Alles andere (Kopf, Anzeigen, Fortsetzung, Druckdatei) bleibt, wie es ist.
   ===================================================================== */
const HSF = { li:15, re:109, sp:86, voll:180, luft:3.2, min:24 };
// Seitenverhältnis des Fotos (Breite durch Höhe). Solange das Bild lädt: 3 zu 2.
function hsfVerh(k){ const b = HS.B[k]; return b && b.w > 0 && b.h > 0 ? b.w / b.h : 1.5; }
function hsfBuHoehe(bu, w){ return bu ? 4 + 3.5 * Math.min(2, hsUmbruch(bu, 'i', 8, w).length) + 1 : 0; }
// Wo das Foto steht. y0: erste freie Höhe unter dem Kopf, unten: Ende des Textfelds.
function hsfLage(d, y0, unten){ const v = hsfVerh('f:' + d.foto), L = d.bild && typeof d.bild === 'object' ? d.bild : {};
  let s = L.s === 0 || L.s === 1 || L.s === 2 ? L.s : (v >= 1.25 ? 0 : 2);
  const feld = s === 0 ? HSF.voll : HSF.sp, x0 = s === 2 ? HSF.re : HSF.li, frei = unten - y0;
  let w = feld, h = w / v; const maxH = Math.max(HSF.min, Math.min(s === 0 ? 112 : 150, frei - hsfBuHoehe(d.bu, feld) - 10));
  if(h > maxH){ h = maxH; w = h * v; }
  const bu = hsfBuHoehe(d.bu, w); let y = typeof L.y === 'number' && isFinite(L.y) ? L.y : y0; y = Math.max(y0, Math.min(y, unten - h - bu));
  return { s, x:x0 + (feld - w) / 2, y, w, h, bu, x0, feld }; }
// Die Felder, in die der Text fließt: je Spalte der Teil über und der Teil unter dem Foto. tief: bis wohin die Spalten reichen.
function hsfFelder(F, y0, tief){ const out = [];
  [[HSF.li, 1], [HSF.re, 2]].forEach(([x, nr]) => { const drin = F && (F.s === 0 || F.s === nr);
    if(!drin){ if(tief > y0) out.push({ x, y:y0, w:HSF.sp, h:tief - y0 }); return; }
    const a = F.y - HSF.luft, b = F.y + F.h + F.bu + HSF.luft;
    if(a - y0 >= 4 && Math.min(a, tief) > y0) out.push({ x, y:y0, w:HSF.sp, h:Math.min(a, tief) - y0 });
    if(tief - b >= 4) out.push({ x, y:Math.max(b, y0), w:HSF.sp, h:tief - Math.max(b, y0) }); });
  return out; }
const HSF_STUMM = { t(){ return 0; } };
hsTextTeil = function(B, s, i, C, d, y, unten, opt){ opt = opt || {};
  if(!opt.ohneKopf) y = hsKopf(B, y, d) + 2;
  let F = null;
  if(d.foto){ F = hsfLage(d, y, unten); const k = 'f:' + d.foto;
    if(HS.B[k] && HS.B[k].url) B.b(k, F.x, F.y, F.w, F.h, { fit:'contain', zieh:1, feld:[F.x0, F.feld], lage:F.s });
    else { B.r(F.x, F.y, F.w, F.h, HS_C.flaeche); B.hin(F.x, F.y, F.w, F.h, HS.B[k] === 'x' ? 'Das Foto ließ sich nicht laden' : 'Foto wird geladen'); }
    if(d.bu) B.abs(d.bu, F.x, F.y + F.h + 4, F.w, 'i', 8, HS_C.grau, { max:2, lh:3.5 }); }
  const Z = opt.zeilen || hsTextZeilen(d.text, 86, 9.4), fotoEnde = F ? F.y + F.h + F.bu : y;
  if(!Z.length){ if(opt.ende) opt.ende.y = Math.max(y - 4, F ? fotoEnde : 0); return null; }
  if(unten - y < 12){ B.warn.push('Für den Text ist kein Platz mehr auf der Seite.'); return Z; }
  // Kurze Texte gleichmäßig auf beide Spalten: die kleinste Tiefe suchen, bei der alles passt.
  let tief = unten;
  if(!hsGiessen(HSF_STUMM, Z, hsfFelder(F, y, unten)).length){ let lo = y + 12, hi = unten;
    for(let n = 0; n < 12 && hi - lo > 1.2; n++){ const m = (lo + hi) / 2; if(hsGiessen(HSF_STUMM, Z, hsfFelder(F, y, m)).length) lo = m; else hi = m; }
    tief = Math.min(unten, hi + 1); }
  const rest = hsGiessen(B, Z, hsfFelder(F, y, tief)); if(opt.ende) opt.ende.y = Math.max(tief, F ? fotoEnde : 0);
  return rest.length ? rest : null; };

/* ---------- Ziehen in der Vorschau ---------- */
const HVZ = { zug:null, bild:null };
function hvzDarf(){ return typeof HV !== 'undefined' && HV.d && HV.d.planen && !HV.lesen && HV.ed != null && HV.entwurf && HV.entwurf.foto && (HV.d.heft || {}).status !== 'gedruckt'; }
function hvzOp(){ const P = (HV.P || [])[HV.ed]; return P ? (P.o || []).find(q => q && q.o === 'b' && q.zieh) || null : null; }
function hvzSeite(){ const B = shOrt(); return B ? B.querySelector('.hv-seite[data-i="' + HV.ed + '"]') : null; }
// Griff über dem Foto: nur auf der Seite, die gerade bearbeitet wird.
function hvzGriff(){ const B = shOrt(); if(!B) return; B.querySelectorAll('.hvz-griff').forEach(e => e.remove()); if(!hvzDarf()) return;
  const el = hvzSeite(), q = hvzOp(); if(!el || !q) return; const g = document.createElement('div'); g.className = 'hvz-griff' + (HVZ.zug ? ' zieht' : '');
  g.style.left = (q.x / HS.W * 100) + '%'; g.style.top = (q.y / HS.H * 100) + '%'; g.style.width = (q.w / HS.W * 100) + '%'; g.style.height = (q.h / HS.H * 100) + '%';
  g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', 'Foto verschieben. Mit den Pfeiltasten nach oben, unten, links oder rechts.');
  g.innerHTML = '<span>Foto ziehen</span>'; g.addEventListener('pointerdown', hvzStart); g.addEventListener('keydown', hvzTaste); g.addEventListener('click', e => e.stopPropagation()); el.appendChild(g); }
function hvzMm(e){ const el = hvzSeite(), svg = el && el.querySelector('svg'); if(!svg) return null; const r = svg.getBoundingClientRect(); if(!r.width) return null;
  return { x:(e.clientX - r.left) / r.width * HS.W, y:(e.clientY - r.top) / r.height * HS.H }; }
function hvzSetzen(s, y){ const d = HV.entwurf; d.bild = { s, y:Math.round(y * 10) / 10 }; hvSetzen(); const q = hvzOp(); if(q) d.bild.y = Math.round(q.y * 10) / 10;   // die Lage, die wirklich gilt
  const B = shOrt(); if(B){ hvBuch(B); if(typeof hvEdWarn === 'function') hvEdWarn(B); if(typeof hvHinweise === 'function') hvHinweise(B); hvzKnoepfe(B); } }
function hvzStart(e){ if(!hvzDarf() || (e.button != null && e.button > 0)) return; const q = hvzOp(), p = hvzMm(e); if(!q || !p) return; e.preventDefault(); e.stopPropagation();
  HVZ.zug = { dy:p.y - q.y, s:q.lage, neu:null, lief:false }; document.addEventListener('pointermove', hvzZug, { passive:false }); document.addEventListener('pointerup', hvzEnde); document.addEventListener('pointercancel', hvzEnde); }
function hvzZug(e){ const z = HVZ.zug; if(!z) return; e.preventDefault(); const p = hvzMm(e); if(!p) return;
  const s = p.x < 78 ? 1 : p.x > 132 ? 2 : 0; z.neu = { s, y:p.y - z.dy }; z.lief = true;
  if(z.warte) return; z.warte = requestAnimationFrame(() => { z.warte = 0; if(HVZ.zug && z.neu) hvzSetzen(z.neu.s, z.neu.y); }); }
function hvzEnde(){ const z = HVZ.zug; HVZ.zug = null; document.removeEventListener('pointermove', hvzZug); document.removeEventListener('pointerup', hvzEnde); document.removeEventListener('pointercancel', hvzEnde);
  if(z && z.warte) cancelAnimationFrame(z.warte); if(z && z.neu) hvzSetzen(z.neu.s, z.neu.y); else hvzGriff(); }
function hvzTaste(e){ if(!hvzDarf()) return; const q = hvzOp(); if(!q) return; const k = e.key; let s = q.lage, y = q.y;
  if(k === 'ArrowUp') y -= e.shiftKey ? 10 : 3; else if(k === 'ArrowDown') y += e.shiftKey ? 10 : 3; else if(k === 'ArrowLeft') s = s === 2 ? 0 : 1; else if(k === 'ArrowRight') s = s === 1 ? 0 : 2; else return;
  e.preventDefault(); hvzSetzen(s, y); const g = hvzSeite() && hvzSeite().querySelector('.hvz-griff'); if(g) g.focus(); }
// Knöpfe im Bearbeiten-Feld, für alle, die nicht ziehen wollen
function hvzKnoepfe(B){ const ed = B && B.querySelector('#hvEd'); if(!ed) return; const alt = ed.querySelector('#hvzReihe'); if(alt) alt.remove(); if(!hvzDarf()) return;
  const weg = ed.querySelector('#hvFotoWeg'), q = hvzOp(), s = q ? q.lage : null; if(!weg) return;
  const r = document.createElement('div'); r.id = 'hvzReihe'; r.className = 'hvz-reihe';
  r.innerHTML = '<span class="hvz-lab">Foto steht</span>' + [[1, 'links'], [0, 'über beide Spalten'], [2, 'rechts']].map(x => `<button type="button" class="btn ghost${s === x[0] ? ' on' : ''}" data-hvz-s="${x[0]}" aria-pressed="${s === x[0]}">${x[1]}</button>`).join('')
    + '<button type="button" class="btn ghost" id="hvzOben">ganz nach oben</button><p class="note">Du kannst das Foto auch in der Seite anfassen und ziehen. Der Text weicht aus. Das Foto wird nie abgeschnitten.</p>';
  (weg.closest('.sh-akt') || weg.parentNode).insertAdjacentElement('afterend', r);
  r.querySelectorAll('[data-hvz-s]').forEach(b => b.onclick = () => { const o = hvzOp(); hvzSetzen(+b.dataset.hvzS, o ? o.y : 0); });
  r.querySelector('#hvzOben').onclick = () => { const o = hvzOp(); hvzSetzen(o ? o.lage : 0, 0); }; }
if(typeof hvBuch === 'function'){ const _b = hvBuch; hvBuch = function(B){ const r = _b.apply(this, arguments); try{ hvzGriff(); }catch(e){} return r; }; }
if(typeof hvEditor === 'function'){ const _e = hvEditor; hvEditor = function(B){ const r = _e.apply(this, arguments); try{ hvzKnoepfe(B); hvzGriff(); }catch(e){} return r; }; }

(function(){var s=document.createElement('style');s.textContent="/* Doppelpass: Foto in der Vorschau anfassen und ziehen (svm138.js) */\n.hv-seite{position:relative}\n.hvz-griff{position:absolute;box-sizing:border-box;border:2px dashed rgba(229,112,41,.85);border-radius:3px;cursor:grab;touch-action:none;display:flex;align-items:flex-end;justify-content:center;z-index:3}\n.hvz-griff span{background:#e57029;color:#fff;font:600 11px/1 system-ui,sans-serif;padding:4px 8px;border-radius:999px;margin-bottom:6px;pointer-events:none;white-space:nowrap}\n.hvz-griff:hover,.hvz-griff:focus-visible{border-style:solid;outline:none;box-shadow:0 0 0 3px rgba(229,112,41,.25)}\n.hvz-griff.zieht{cursor:grabbing;border-style:solid}\n.hvz-reihe{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 4px}\n.hvz-reihe .hvz-lab{font-weight:600;margin-right:2px}\n.hvz-reihe .btn.on{background:#263d8f;color:#fff;border-color:#263d8f}\n.hvz-reihe .note{flex-basis:100%;margin:2px 0 0}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.183 · Ohne Spielerdaten: Gäste und Bereichsleitungen sehen kein Scouting mehr (275_rechte_gast_dicht.sql)
   Albert, 03.12.2026: „Jeder darf nur das sehen, was für ihn vorgesehen ist. Das ist ultra wichtig.“
   Anlass: Ein Gast mit einer Funktion im Bereich Finanzen sah auf der Startseite Startelf, Merkliste, Kandidaten und den Spielermarkt.
   Die Sperre sitzt in der Datenbank: Den Datenbestand bekommt nur noch, wer eine Sportrolle oder einen ganzen Sportbereich hat.
   Alle anderen starten mit leerem Bestand (boot.js, Version 'leer'), so wie Spieler und Helfer seit 0.99.23.
   Dieses Modul räumt für sie die Oberfläche auf, damit dort keine leeren Scouting-Karten und toten Wege stehen:
   - Startseite: kein Cockpit, keine Scouting-Listen, keine Schnellsuche, keine Scouting-Zentrale
   - „Für dich“: Termine, die eigenen Bereiche (Partner, Spieltagsstudio, Organisation, Kasse), Verein
   - Scouting, Kader und Kandidaten lassen sich nicht öffnen, auch nicht über einen alten Link
   Rechte vergibt dieses Modul keine. Wer den Bestand hat, merkt von alldem nichts.
   ===================================================================== */
function svOhneBestand(){ try{ return window.__SVBC_DSVER === 'leer'; }catch(e){ return false; } }
// Nur Gäste: Spieler und Helfer haben ihre eigene Startseite und ihr eigenes Menü (svm100.js)
function gd139Gast(){ try{ return svOhneBestand() && svRole() === 'viewer'; }catch(e){ return false; } }
const GD139_TABS = ['scouting', 'scout', 'db', 'blick', 'best', 'bedarf', 'kandidaten', 'radar', 'gems', 'eye', 'totw', 'jugend', 'cmp', 'kader', 'gespr', 'elf', 'ejugend', 'sxi', 'kaderplan'];
const GD139_WEG = ['svCockpit', 'sc2Home', 'trHome', 'kbHome'];

/* ---------- Was die Rolle Gast heute ist ---------- */
try{
  const info = { d:'Für Besucher und für alle, die einen Bereich außerhalb des Sports betreuen', yes:['Termine', 'Spielplan, Ergebnisse und Allzeit-Statistik', 'Bereiche, die die Leitung freigibt'], no:['Scouting, Kaderplanung, Bewertungen', 'Mannschaft, Kontaktdaten, Notizen'] };
  if(typeof SV_ROLE_INFO !== 'undefined' && SV_ROLE_INFO.viewer) Object.assign(SV_ROLE_INFO.viewer, info);
  if(typeof R80_ROLLE !== 'undefined' && R80_ROLLE.viewer) Object.assign(R80_ROLLE.viewer, { d:'Für Besucher und Bereiche außerhalb des Sports', yes:['Termine, Spielplan, Ergebnisse', 'Freigegebene Bereiche'], no:['Scouting, Kader, Bewertungen', 'Kontaktdaten und Notizen'] });
}catch(e){ console.warn('Rolle Gast', e); }

/* ---------- Startseite und Leiste ---------- */
try{
  if(gd139Gast()){
    // Eigene Bereiche nur, wenn die Leitung sie dieser Person ausdrücklich gegeben hat (svDarf === true); die Rechte kommen kurz nach dem Start
    HT_ROLLE.viewer = { h:'Für dich', get z(){ return ['kalender'].concat(['sponsoring', 'plakat', 'orga', 'kasse'].filter(k => { try{ return svDarf(k) === true; }catch(e){ return false; } }), ['verein']); } };
    SV_TABBAR.viewer = ['home', 'kalender', 'verein'];
  }
}catch(e){ console.warn('Startseite Gast', e); }

/* ---------- Wege zu Scouting und Kader ---------- */
{ const _ta139 = svTabAllowed; svTabAllowed = function(t){
    try{ if(gd139Gast() && (GD139_TABS.includes(t) || (typeof SVR_TAB !== 'undefined' && /^(scouting|kader)(:|$)/.test(SVR_TAB[t] || '')))) return false; }catch(e){}
    return _ta139.apply(this, arguments); }; }

/* ---------- Ordnung der Startseite (svm107) ---------- */
if(typeof hzPlan === 'function'){ const _hp139 = hzPlan; hzPlan = function(){ const P = _hp139.apply(this, arguments);
    try{ if(gd139Gast()) return Object.assign({}, P, { d:(P.d || []).filter(i => !GD139_WEG.includes(i)), a:(P.a || []).filter(i => !GD139_WEG.includes(i)),
        weg:[...new Set((P.weg || []).concat(GD139_WEG))], listen:false, scout:false }); }catch(e){}
    return P; }; }

/* ---------- Scouting-Listen und Schnellsuche (svm58) ---------- */
if(typeof htKlappe === 'function'){ const _hk139 = htKlappe; htKlappe = function(){
    if(!gd139Gast()) return _hk139.apply(this, arguments);
    const home = document.getElementById('panel-home'); if(!home) return;
    try{ HT_FEED.forEach(i => { const x = document.getElementById(i); if(!x) return; x.style.display = 'none'; const p = x.previousElementSibling; if(p && p.classList.contains('sechead')) p.style.display = 'none'; });
      const ck = document.getElementById('svCockpit'); if(ck) ck.style.display = 'none';
      [...home.children].forEach(x => { if(!x.id && (x.classList.contains('sechead') || x.classList.contains('frow'))) x.style.display = 'none'; });
      const alt = document.getElementById('htFeedBtn'); if(alt) alt.remove(); }catch(e){ console.warn('Startseite Gast', e); } }; }

/* =====================================================================
   Beta 0.99.184 · Bildarchiv und Heft-Layouts (276_bildarchiv_layouts.sql, Edge Function bild-ki)
   Albert, 03.12.2026: „Eine sehr gut sortierte Bild-Datenbank mit unseren Bildern, wo man easy Bilder löschen kann, wo beschrieben ist,
   wo man suchen kann, weil die richtigen Tags dabei sind. Da gibt es eine Bild-ID, und wenn ich im Spieltagsstudio die Bild-ID angebe,
   zieht er sich das Bild automatisch. Wichtig ist eine Minimalanzahl an Pixeln.“ Und: Die Layouts fürs Heft gehören in die App.
   - Seite „Bildarchiv“ (Reiter bildarchiv): der Bildpool des Studios (studio_medien) mit Bildnummer, Beschreibung, Personen, Trikot,
     Mannschaft, Motiv, Saison, Quelle. Suche über alles, Filter, Stufe aus den Pixeln (kleine Bilder werden angenommen und markiert).
   - Hochladen ins Archiv: bis 4000 Pixel an der langen Seite, damit es für eine ganze Seite und fürs Poster reicht. Dazu ein Vorschaubild.
   - „Vorschlag holen“: Die KI schlägt Beschreibung, Motiv und Schlagworte vor (kleine Kopie des Bildes, nie das Original). Namen von
     Personen trägt immer ein Mensch ein. Gespeichert wird erst mit „Speichern“.
   - Bilder ohne gespeicherte Maße (ältere Uploads) misst die Seite nach, sobald das Original geladen ist, wenn die Person bearbeiten darf.
   - Papierkorb: Löschen legt das Bild in den Papierkorb, von dort zurückholen oder endgültig löschen.
   - Spieltagsstudio: Feld „Bildnummer“ unter der Motivgalerie. Nummer eingeben, das Bild ist gewählt.
   - Ansicht „Heft-Layouts“: die Seitenmuster für das Stadionheft in DIN A5 aus der Datenbank (heft_layouts_laden).
   Rechte wie im Studio: sehen, wer im Studio liest; ändern und löschen, wer im Studio bearbeitet. Die Layouts sehen auch Partner-Team und Redaktion.
   ===================================================================== */
const BA = { darf:null, L:[], anzahl:0, gesamt:0, sicht:'bilder', papier:[], lay:null, laedt:false, zeigen:60,
  f:{ q:'', motiv:'', trikot:'', mannschaft:'', stufe:'', format:'', offen:false, alle:false } };
const BA_STUFE = { poster:'Poster', ganz:'Ganze Seite', halb:'Halbe Seite', klein:'Kleines Bild', zu_klein:'Zu klein für den Druck', unbekannt:'Maße fehlen' };
const BA_MOTIV = { aktion:'Spielszene', jubel:'Jubel', portraet:'Porträt', mannschaft:'Mannschaftsbild', platz:'Sportplatz', fans:'Zuschauer', feier:'Feier', historie:'Historie', sonst:'Sonstiges' };
const BA_TRIKOT = { heim:'Heimtrikot', auswaerts:'Auswärtstrikot', torwart:'Torwarttrikot', training:'Trainingskleidung', zivil:'Ohne Trikot' };
const BA_TEAM = { erste:'Erste', zweite:'Zweite', jugend:'Jugend', soma:'SOMA', verein:'Verein allgemein' };
const baE = v => svEsc(v == null ? '' : String(v));
const baZ = n => String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function baStufe(b, h){ b = +b; h = +h; if(!b || !h) return 'unbekannt'; const g = Math.max(b, h), k = Math.min(b, h);
  return g >= 2380 && k >= 1700 ? 'poster' : g >= 1700 && k >= 1210 ? 'ganz' : g >= 1210 && k >= 720 ? 'halb' : k >= 310 ? 'klein' : 'zu_klein'; }
// Was die Stufe heißt, mit dem Hinweis, was Hochrechnen aufs Doppelte bringt
function baStufeText(m){ const s = baStufe(m.breite, m.hoehe), hoch = baStufe(m.breite * 2, m.hoehe * 2);
  const T = { poster:'Reicht für alles, auch für das Poster in der Heftmitte.', ganz:'Reicht für eine ganze Seite im Heft.', halb:'Reicht für eine halbe Seite oder ein Bild im Text.',
    klein:'Reicht für ein kleines Bild im Raster.', zu_klein:'Im Druck nur sehr klein brauchbar.', unbekannt:'Die Maße sind nicht bekannt.' };
  return T[s] + (s !== 'poster' && s !== 'unbekannt' && hoch !== s ? ' Aufs Doppelte hochgerechnet: ' + BA_STUFE[hoch] + '.' : ''); }
const baKlein = pfad => /^assets\/archiv\//.test(pfad || '') ? pfad.replace(/\.[a-z0-9]+$/i, '') + '.klein.jpg' : null;
const baBildUrl = (pfad, gross) => { const k = !gross && baKlein(pfad); return (k && tkFotoUrl(k)) || tkFotoUrl(pfad) || ''; };

/* ---------- Rechte, Reiter ---------- */
const baKey = () => 'sv_ba_darf:' + ((typeof SVU !== 'undefined' && SVU.id) || '');
try{ BA.darf = JSON.parse(localStorage.getItem(baKey()) || 'null'); }catch(e){}
async function baDarfLaden(){ try{ const { data, error } = await SVB.sb.rpc('bildarchiv_darf'); if(error) throw error; const vor = JSON.stringify(BA.darf); BA.darf = data || {};
    try{ localStorage.setItem(baKey(), JSON.stringify(BA.darf)); }catch(e){} if(vor !== JSON.stringify(BA.darf)){ try{ sv4NavVis(); }catch(e){} } }catch(e){ BA.darf = BA.darf || {}; } return BA.darf; }
const baLesen = () => !!(BA.darf && BA.darf.lesen), baSchreiben = () => !!(BA.darf && BA.darf.bearbeiten), baLayDarf = () => !!(BA.darf && (BA.darf.layouts || BA.darf.lesen));
try{ SV_PAGES.bildarchiv = ['Bildarchiv', 'Fotos suchen, beschreiben und für Heft und Spieltag bereitlegen']; SV_TBL.bildarchiv = ['camera', 'Bilder']; }catch(e){}
// Menü: Kommunikation, hinter Studio und Spieltagsstudio. N77_GRP ist eine Kopie von S115_BEREICHE (svm115, svm119), darum beide.
const baHinter = L => { if(!L || L.includes('bildarchiv')) return; const i = Math.max(L.indexOf('studio'), L.indexOf('plakat')); L.splice(i < 0 ? L.length : i + 1, 0, 'bildarchiv'); };
try{ baHinter(N77_GRP.Kommunikation || N77_GRP.Werkzeuge); }catch(e){}
try{ const K = S115_BEREICHE.find(x => x[0] === 'Kommunikation'); if(K) baHinter(K[1]); }catch(e){}
{ const _ta140 = svTabAllowed; svTabAllowed = function(t){ return t === 'bildarchiv' ? (baLesen() || baLayDarf()) : _ta140.apply(this, arguments); }; }
{ const _gt140 = goTab; goTab = function(tab){ const war = svCurTab(), r = _gt140.apply(this, arguments);
    try{ if(svCurTab() === 'bildarchiv' && war !== 'bildarchiv'){ if(!baLesen() && baLayDarf()) BA.sicht = 'layouts'; baRender(); baDarfLaden().then(() => baFrisch()); } }catch(e){ console.warn('Bildarchiv', e); } return r; }; }
{ const _si140 = svInit; svInit = function(){ const r = _si140.apply(this, arguments); baDarfLaden().then(() => { if(location.hash === '#bildarchiv' && svTabAllowed('bildarchiv')) goTab('bildarchiv'); }); return r; }; }

/* ---------- Laden ---------- */
async function baLaden(){ if(!baLesen()) return; BA.laedt = true;
  const f = BA.f, p = { q:f.q, motiv:f.motiv, trikot:f.trikot, mannschaft:f.mannschaft, stufe:f.stufe, format:f.format, offen:f.offen ? '1' : '', art:f.alle ? 'alle' : 'foto', limit:400 };
  try{ const { data, error } = await SVB.sb.rpc('bildarchiv_suche', { p }); if(error) throw error; BA.L = (data && data.bilder) || []; BA.anzahl = (data && data.anzahl) || 0; BA.gesamt = (data && data.gesamt) || 0; BA.fehler = '';
    await baUrls(BA.L.slice(0, BA.zeigen)); }
  catch(e){ BA.L = []; BA.fehler = 'Das Archiv ließ sich nicht laden. Bitte später nochmal.'; console.warn('Bildarchiv', e); }
  BA.laedt = false; }
async function baUrls(L){ const P = []; L.forEach(m => { P.push(m.pfad); const k = baKlein(m.pfad); if(k) P.push(k); }); try{ await tkUrls(P); }catch(e){} }
async function baFrisch(){ if(svCurTab() !== 'bildarchiv') return; if(BA.sicht === 'bilder') await baLaden(); else if(BA.sicht === 'papier') await baPapierLaden(); else await baLayLaden(); if(svCurTab() === 'bildarchiv') baRender(); }
async function baPapierLaden(){ try{ const { data, error } = await SVB.sb.rpc('bildarchiv_papierkorb'); if(error) throw error; BA.papier = data || []; await tkUrls(BA.papier.map(m => m.pfad)); }catch(e){ BA.papier = []; } }
async function baLayLaden(){ if(BA.lay) return BA.lay; try{ const { data, error } = await SVB.sb.rpc('heft_layouts_laden'); if(error) throw error; BA.lay = data; }catch(e){ BA.lay = { fehler:true, layouts:[] }; } return BA.lay; }

/* ---------- Seite ---------- */
function baPanel(){ return document.getElementById('panel-bildarchiv'); }
const baOpt = (O, cur, leer) => `<option value="">${baE(leer)}</option>` + Object.keys(O).map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${baE(O[k])}</option>`).join('');
function baKachel(m){ const u = baBildUrl(m.pfad), s = m.stufe || baStufe(m.breite, m.hoehe);
  return `<button type="button" class="ba-k" data-ba="${baE(m.pfad)}" aria-label="Bild ${m.nr}: ${baE(m.name || 'ohne Namen')}, ${baE(BA_STUFE[s])}">
    <span class="ba-b">${u ? `<img src="${baE(u)}" alt="" loading="lazy" decoding="async">` : '<span class="ba-leer" aria-hidden="true">Bild</span>'}<span class="ba-nr">Bild ${m.nr}</span><span class="ba-st ba-st-${s}">${baE(BA_STUFE[s])}</span></span>
    <span class="ba-n">${baE(m.name || 'Ohne Namen')}${m.geprueft ? '' : '<i class="ba-neu" title="Noch nicht beschrieben">neu</i>'}</span></button>`; }
function baRender(){ const P = baPanel(); if(!P || svCurTab() !== 'bildarchiv') return;
  const tabs = [baLesen() ? ['bilder', 'Bilder'] : null, baLayDarf() ? ['layouts', 'Heft-Layouts'] : null, baSchreiben() ? ['papier', 'Papierkorb'] : null].filter(Boolean);
  if(!tabs.some(t => t[0] === BA.sicht)) BA.sicht = tabs.length ? tabs[0][0] : 'bilder';
  const kopf = `<div class="ba-kopf"><div class="ba-sichten" role="tablist" aria-label="Ansicht">${tabs.map(t => `<button type="button" role="tab" data-basicht="${t[0]}" aria-selected="${BA.sicht === t[0]}">${t[1]}</button>`).join('')}</div></div>`;
  let h = '';
  if(!tabs.length) h = '<div class="card"><p class="note">Das Bildarchiv ist für dich nicht freigeschaltet.</p></div>';
  else if(BA.sicht === 'bilder'){ const f = BA.f, L = BA.L.slice(0, BA.zeigen);
    h = `<div class="ba-leiste"><input class="search" id="baQ" type="search" placeholder="Suchen: Name, Beschreibung, Schlagwort, Person oder Bildnummer" value="${baE(f.q)}" aria-label="Im Bildarchiv suchen" enterkeyhint="search">
        <select id="baMotiv" aria-label="Motiv">${baOpt(BA_MOTIV, f.motiv, 'Alle Motive')}</select><select id="baTrikot" aria-label="Trikot">${baOpt(BA_TRIKOT, f.trikot, 'Alle Trikots')}</select>
        <select id="baTeam" aria-label="Mannschaft">${baOpt(BA_TEAM, f.mannschaft, 'Alle Mannschaften')}</select>
        <select id="baStufe" aria-label="Mindestgröße">${baOpt({ klein:'ab kleinem Bild', halb:'ab halber Seite', ganz:'ab ganzer Seite', poster:'nur Poster' }, f.stufe, 'Jede Größe')}</select>
        <select id="baFormat" aria-label="Format">${baOpt({ hoch:'Hochformat', quer:'Querformat', quadrat:'Quadrat' }, f.format, 'Jedes Format')}</select></div>
      <div class="ba-leiste ba-zwei"><label class="ba-haken"><input type="checkbox" id="baOffen"${f.offen ? ' checked' : ''}> Nur noch nicht beschriebene</label>
        <label class="ba-haken"><input type="checkbox" id="baAlle"${f.alle ? ' checked' : ''}> Auch Logos, Wappen und Elemente</label>
        <span class="ba-zahl" role="status">${BA.laedt ? 'Lädt …' : baZ(BA.anzahl) + (BA.anzahl === 1 ? ' Bild' : ' Bilder') + (BA.anzahl !== BA.gesamt ? ' von ' + baZ(BA.gesamt) : '')}</span>
        ${baSchreiben() ? `<label class="btn sm ba-hoch" role="button" tabindex="0"><span data-bahoch>Bilder hochladen</span><input type="file" id="baDatei" accept="image/*" multiple hidden></label>` : ''}</div>
      ${BA.fehler ? `<div class="card"><p class="note">${baE(BA.fehler)}</p></div>` : ''}
      ${L.length ? `<div class="ba-gitter">${L.map(baKachel).join('')}</div>` : (BA.laedt || BA.fehler ? '' : `<div class="card"><p class="note">${BA.gesamt ? 'Dazu gibt es kein Bild. Probier ein anderes Suchwort oder nimm einen Filter heraus.' : 'Das Archiv ist noch leer. Lade das erste Bild hoch.'}</p></div>`)}
      ${BA.L.length > BA.zeigen ? `<button type="button" class="btn ghost" id="baMehr">Weitere ${Math.min(60, BA.L.length - BA.zeigen)} zeigen</button>` : ''}`; }
  else if(BA.sicht === 'papier'){ h = BA.papier.length ? `<p class="note">Bilder im Papierkorb sieht niemand mehr in der Auswahl. Bereits gespeicherte Plakate behalten ihr Bild, bis es endgültig gelöscht wird.</p><div class="ba-gitter">${BA.papier.map(m => { const u = tkFotoUrl(m.pfad);
      return `<div class="ba-k ba-weg"><span class="ba-b">${u ? `<img src="${baE(u)}" alt="" loading="lazy">` : '<span class="ba-leer">Bild</span>'}<span class="ba-nr">Bild ${m.nr}</span></span><span class="ba-n">${baE(m.name || 'Ohne Namen')}</span>
        <span class="ba-akt"><button type="button" class="btn sm" data-bazur="${baE(m.pfad)}">Zurückholen</button><button type="button" class="btn sm ghost" data-baend="${baE(m.pfad)}">Endgültig löschen</button></span></div>`; }).join('')}</div>`
      : '<div class="card"><p class="note">Der Papierkorb ist leer.</p></div>'; }
  else h = baLayHtml();
  P.innerHTML = `<div class="ba-wrap">${kopf}${h}</div>`;
  P.querySelectorAll('[data-basicht]').forEach(b => b.onclick = () => { BA.sicht = b.dataset.basicht; baRender(); baFrisch(); });
  const q = P.querySelector('#baQ'); if(q){ let uhr = null; q.oninput = () => { clearTimeout(uhr); uhr = setTimeout(() => { BA.f.q = q.value; BA.zeigen = 60; baSuche(); }, 350); }; }
  [['#baMotiv', 'motiv'], ['#baTrikot', 'trikot'], ['#baTeam', 'mannschaft'], ['#baStufe', 'stufe'], ['#baFormat', 'format']].forEach(([s, k]) => { const e = P.querySelector(s); if(e) e.onchange = () => { BA.f[k] = e.value; BA.zeigen = 60; baSuche(); }; });
  [['#baOffen', 'offen'], ['#baAlle', 'alle']].forEach(([s, k]) => { const e = P.querySelector(s); if(e) e.onchange = () => { BA.f[k] = e.checked; BA.zeigen = 60; baSuche(); }; });
  P.querySelectorAll('[data-ba]').forEach(b => b.onclick = () => baDetail(b.dataset.ba));
  // Ältere Bilder ohne Maße: Kacheln ohne Vorschaubild zeigen das Original, daran wird gleich nachgemessen
  if(baSchreiben()) P.querySelectorAll('.ba-k[data-ba] img').forEach(im => { const m = BA.L.find(x => x.pfad === im.closest('[data-ba]').dataset.ba); if(m && !(m.breite && m.hoehe) && im.src === tkFotoUrl(m.pfad)) baNachmessen(m, im); });
  const mehr = P.querySelector('#baMehr'); if(mehr) mehr.onclick = async () => { BA.zeigen += 60; await baUrls(BA.L.slice(BA.zeigen - 60, BA.zeigen)); baRender(); };
  const dat = P.querySelector('#baDatei'); if(dat){ dat.onchange = () => baHochladen([...dat.files]); const l = dat.closest('label'); l.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); dat.click(); } }; }
  P.querySelectorAll('[data-bazur]').forEach(b => b.onclick = () => baPapierkorb(b.dataset.bazur, false));
  P.querySelectorAll('[data-baend]').forEach(b => b.onclick = () => { if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich endgültig löschen?'; b.classList.remove('ghost'); return; } baEndgueltig(b.dataset.baend); });
  P.querySelectorAll('[data-balay]').forEach(b => b.onclick = () => baLayGross(b.dataset.balay));
  P.querySelectorAll('[data-balayg]').forEach(b => b.onclick = () => { BA.layGruppe = b.dataset.balayg; baRender(); });
}
async function baSuche(){ const q = document.activeElement && document.activeElement.id === 'baQ', pos = q ? document.activeElement.selectionStart : null;
  await baLaden(); baRender(); if(q){ const e = document.getElementById('baQ'); if(e){ e.focus(); try{ e.setSelectionRange(pos, pos); }catch(x){} } } }

/* ---------- Einzelansicht ---------- */
const baListe = s => [...new Set(String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean))];
const baMassHtml = m => { const s = baStufe(m.breite, m.hoehe); return `<span class="ba-st ba-st-${s}" style="position:static">${baE(BA_STUFE[s])}</span> ${m.breite && m.hoehe ? baZ(m.breite) + ' × ' + baZ(m.hoehe) + ' Pixel. ' : ''}${baE(baStufeText(m))}`; };
// Ältere Bilder haben keine gespeicherten Maße: Wer bearbeiten darf, misst sie nach, sobald das Original geladen ist (Kachel oder Einzelansicht, nie am Vorschaubild)
function baNachmessen(m, im){ const mess = async () => { try{ if(!im.naturalWidth || !im.naturalHeight) return;
      const { error } = await SVB.sb.from('studio_medien').update({ breite:im.naturalWidth, hoehe:im.naturalHeight }).eq('pfad', m.pfad); if(error) return;
      m.breite = im.naturalWidth; m.hoehe = im.naturalHeight; m.stufe = baStufe(m.breite, m.hoehe); const n = document.getElementById('baMass'); if(n && n.dataset.pfad === m.pfad) n.innerHTML = baMassHtml(m);
      const k = [...document.querySelectorAll('#panel-bildarchiv .ba-k[data-ba]')].find(x => x.dataset.ba === m.pfad), st = k && k.querySelector('.ba-st'); if(st){ st.className = 'ba-st ba-st-' + m.stufe; st.textContent = BA_STUFE[m.stufe]; } }catch(e){} };
  if(im.complete && im.naturalWidth) mess(); else im.addEventListener('load', mess, { once:true }); }
function baDetail(pfad){ const m = BA.L.find(x => x.pfad === pfad); if(!m) return; const darf = baSchreiben(), s = m.stufe || baStufe(m.breite, m.hoehe), u = baBildUrl(m.pfad, true);
  const aus = darf ? '' : ' disabled';
  svModal(`<div class="ba-det"><div class="ba-det-bild">${u ? `<img src="${baE(u)}" alt="${baE(m.beschreibung || m.name || 'Bild ' + m.nr)}">` : ''}</div>
    <div class="ba-det-kopf"><h2 style="margin:0">Bild ${m.nr}</h2><button type="button" class="btn sm ghost" id="baKopie">Nummer kopieren</button></div>
    <p class="note" id="baMass" data-pfad="${baE(m.pfad)}" style="margin:0">${baMassHtml(m)}</p>
    <form id="baForm" class="ba-form">
      <label>Name<input id="baF_name" maxlength="120" value="${baE(m.name)}"${aus}></label>
      <label>Beschreibung<textarea id="baF_beschr" rows="3" maxlength="600" placeholder="Was ist zu sehen?"${aus}>${baE(m.beschreibung)}</textarea></label>
      <label>Personen auf dem Bild, mit Komma getrennt<input id="baF_pers" value="${baE((m.personen || []).join(', '))}" placeholder="Vorname Nachname, …" autocomplete="off"${aus}></label>
      <div class="ba-drei"><label>Motiv<select id="baF_motiv"${aus}>${baOpt(BA_MOTIV, m.motiv, 'offen')}</select></label><label>Trikot<select id="baF_trikot"${aus}>${baOpt(BA_TRIKOT, m.trikot, 'offen')}</select></label>
        <label>Mannschaft<select id="baF_team"${aus}>${baOpt(BA_TEAM, m.mannschaft, 'offen')}</select></label></div>
      <label>Schlagworte, mit Komma getrennt<input id="baF_tags" value="${baE((m.tags || []).join(', '))}" autocomplete="off"${aus}></label>
      <div class="ba-drei"><label>Saison<input id="baF_saison" value="${baE(m.saison)}" placeholder="2026/27" maxlength="7" inputmode="numeric"${aus}></label><label style="grid-column:span 2">Fotograf oder Quelle<input id="baF_quelle" value="${baE(m.quelle)}" maxlength="120"${aus}></label></div>
      ${darf ? `<label class="ba-haken"><input type="checkbox" id="baF_ok"${m.geprueft ? ' checked' : ''}> Beschreibung und Schlagworte sind geprüft</label>
      <p class="note" id="baKiHin" role="status" style="margin:0"></p>
      <div class="btnrow"><button type="submit" class="btn" id="baSpeichern">Speichern</button><button type="button" class="btn ghost" id="baKi">Vorschlag holen</button><button type="button" class="btn ghost" id="baWeg">In den Papierkorb</button></div>` : ''}
    </form></div>`);
  const M = document.getElementById('modal'), $ = i => M.querySelector('#' + i);
  $('baKopie').onclick = async () => { try{ await navigator.clipboard.writeText(String(m.nr)); kToast('✓ Bildnummer ' + m.nr + ' kopiert'); }catch(e){ kToast('Bildnummer: ' + m.nr); } };
  if(!darf) return;
  { const im = M.querySelector('.ba-det-bild img'); if(im && !(m.breite && m.hoehe) && im.src === tkFotoUrl(m.pfad)) baNachmessen(m, im); }
  let ki = null;
  $('baForm').onsubmit = async ev => { ev.preventDefault(); const sa = $('baF_saison').value.trim();
    if(sa && !/^\d{4}\/\d{2}$/.test(sa)){ $('baKiHin').textContent = 'Saison bitte so schreiben: 2026/27.'; $('baF_saison').focus(); return; }
    const neu = { name:$('baF_name').value.trim().slice(0, 120), beschreibung:$('baF_beschr').value.trim().slice(0, 600), personen:baListe($('baF_pers').value).map(x => x.slice(0, 80)).slice(0, 30),
      motiv:$('baF_motiv').value, trikot:$('baF_trikot').value, mannschaft:$('baF_team').value, tags:baListe($('baF_tags').value).map(x => x.toLowerCase().slice(0, 30)).slice(0, 30), saison:sa, quelle:$('baF_quelle').value.trim().slice(0, 120),
      geprueft_am:$('baF_ok').checked ? (m.geprueft ? undefined : new Date().toISOString()) : null };
    if(neu.geprueft_am === undefined) delete neu.geprueft_am; if(ki) neu.ki = ki;
    const b = $('baSpeichern'); b.disabled = true;
    const { error } = await SVB.sb.from('studio_medien').update(neu).eq('pfad', pfad); b.disabled = false;
    if(error){ $('baKiHin').textContent = /row-level|permission/i.test(error.message) ? 'Zum Speichern fehlt dir das Recht, im Studio zu bearbeiten.' : 'Speichern hat nicht geklappt: ' + error.message; return; }
    try{ if(typeof SB !== 'undefined') SB.bib = null; if(typeof ST !== 'undefined' && ST) ST.medien = null; }catch(e){}
    closeOverlay(); kToast('✓ Gespeichert'); await baLaden(); baRender(); };
  $('baKi').onclick = async () => { const b = $('baKi'), hin = $('baKiHin'); b.disabled = true; hin.textContent = 'Der Vorschlag wird geholt …';
    const r = await baVorschlag(m); b.disabled = false;
    if(!r.ok){ hin.textContent = r.error || 'Der Vorschlag ließ sich nicht holen.'; return; }
    if(r.beschreibung) $('baF_beschr').value = r.beschreibung; if(r.motiv) $('baF_motiv').value = r.motiv;
    const T = baListe($('baF_tags').value), dazu = (r.schlagworte || []).concat(r.trikotfarbe ? ['trikot ' + r.trikotfarbe] : [], r.kinder ? ['kinder'] : []).filter(t => !T.includes(t)); $('baF_tags').value = T.concat(dazu).join(', ');
    ki = { am:new Date().toISOString(), personen_zahl:r.personen_zahl || 0, kinder:!!r.kinder };
    hin.textContent = 'Vorschlag eingetragen. Bitte prüfen, Personen und Trikot selbst ergänzen, dann speichern.' + (r.kinder ? ' Auf dem Bild sind Kinder oder Jugendliche: Liegt die Einwilligung vor?' : '') + (r.hinweis ? ' Hinweis: ' + r.hinweis : ''); };
  $('baWeg').onclick = () => { const b = $('baWeg'); if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich in den Papierkorb?'; return; } closeOverlay(); baPapierkorb(pfad, true); };
}
// Kleine Kopie fürs Verschlagworten: höchstens 1024 Pixel an der langen Seite, als JPEG
function baKopie(url){ return new Promise(ok => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = () => ok(null);
  im.onload = () => { try{ const s = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82).split(',')[1] || null); }catch(e){ ok(null); } };
  im.src = url; }); }
async function baVorschlag(m){ try{ await tkUrls([m.pfad]); const u = tkFotoUrl(m.pfad); if(!u) return { ok:false, error:'Das Bild ließ sich nicht laden.' };
    const bild = await baKopie(u); if(!bild) return { ok:false, error:'Das Bild ließ sich nicht lesen.' };
    const { data, error } = await SVB.sb.functions.invoke('bild-ki', { body:{ pfad:m.pfad, bild, typ:'image/jpeg' } }); if(error) throw error;
    return data && typeof data === 'object' ? data : { ok:false }; }
  catch(e){ return { ok:false, error:'Der KI-Assistent ist gerade nicht erreichbar.' }; } }

/* ---------- Papierkorb ---------- */
async function baPapierkorb(pfad, rein){ const { data, error } = await SVB.sb.rpc('bild_papierkorb', { p_pfad:pfad, p_rein:rein });
  if(error || !data || !data.ok){ kToast('⚠️ ' + (error ? (/42501|Recht/.test(error.code + error.message) ? 'Dafür fehlt dir das Recht, im Studio zu bearbeiten.' : error.message) : 'Das Bild gibt es nicht mehr.')); return; }
  try{ if(typeof SB !== 'undefined') SB.bib = null; if(typeof ST !== 'undefined' && ST) ST.medien = null; }catch(e){}
  kToast(rein ? 'Bild ' + data.nr + ' liegt im Papierkorb' : '✓ Bild ' + data.nr + ' ist wieder im Archiv'); await baFrisch(); }
async function baEndgueltig(pfad){ try{ const P = [pfad], k = baKlein(pfad); if(k) P.push(k); const r = await SVB.sb.storage.from('studio').remove(P); if(r.error) throw r.error;
    const { error } = await SVB.sb.rpc('bild_endgueltig', { p_pfad:pfad }); if(error) throw error; kToast('Bild endgültig gelöscht'); }
  catch(e){ kToast('⚠️ Löschen hat nicht geklappt: ' + (e.message || e)); } await baFrisch(); }

/* ---------- Hochladen ---------- */
function baVorbereiten(file){ return new Promise(ok => { const u = URL.createObjectURL(file), im = new Image(); im.onerror = () => { URL.revokeObjectURL(u); ok(null); };
  im.onload = () => { const zeichne = (max, q) => new Promise(r => { const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * s)), h = Math.max(1, Math.round(im.naturalHeight * s));
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); c.toBlob(b => r(b ? { blob:b, w, h } : null), 'image/jpeg', q); });
    (async () => { const bleibt = Math.max(im.naturalWidth, im.naturalHeight) <= 4000 && /^image\/(jpeg|webp)$/.test(file.type) && file.size <= 8e6;
      const gross = bleibt ? { blob:file, w:im.naturalWidth, h:im.naturalHeight } : await zeichne(4000, .92), klein = await zeichne(480, .8); URL.revokeObjectURL(u);
      ok(gross && klein ? { gross, klein, ext:bleibt && file.type === 'image/webp' ? 'webp' : 'jpg' } : null); })(); };
  im.src = u; }); }
async function baHochladen(files){ files = (files || []).filter(f => /^image\//.test(f.type || '')).slice(0, 20); if(!files.length) return;
  const t = document.querySelector('[data-bahoch]'); let gut = 0, letzter = null, fehler = '';
  for(let i = 0; i < files.length; i++){ const f = files[i]; if(t) t.textContent = 'Lädt hoch … ' + (i + 1) + ' von ' + files.length;
    try{ if(f.size > 40 * 1024 * 1024){ fehler = 'Ein Bild ist größer als 40 MB.'; continue; }
      const v = await baVorbereiten(f); if(!v){ fehler = 'Ein Bild ließ sich nicht lesen.'; continue; }
      const name = (f.name || 'Foto').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().slice(0, 80) || 'Foto', stamm = `assets/archiv/${sbSlug(name)}-${Date.now().toString(36)}${i}`, pfad = `${stamm}.${v.ext}`;
      const up = await SVB.sb.storage.from('studio').upload(pfad, v.gross.blob, { contentType:v.gross.blob.type || 'image/jpeg', upsert:false });
      if(up.error){ fehler = /row-level security|not authorized|unauthorized|403/i.test(String(up.error.message)) ? 'Zum Hochladen fehlt dir das Recht, im Studio zu bearbeiten.' : 'Hochladen hat nicht geklappt: ' + up.error.message; continue; }
      try{ await SVB.sb.storage.from('studio').upload(stamm + '.klein.jpg', v.klein.blob, { contentType:'image/jpeg', upsert:true }); }catch(e){}
      const ins = await SVB.sb.from('studio_medien').insert({ pfad, name, tags:['foto', 'archiv'], breite:v.gross.w, hoehe:v.gross.h, bytes:v.gross.blob.size });
      if(ins.error){ try{ await SVB.sb.storage.from('studio').remove([pfad, stamm + '.klein.jpg']); }catch(e){} fehler = 'Speichern hat nicht geklappt: ' + ins.error.message; continue; }
      gut++; letzter = pfad; }catch(e){ fehler = 'Hochladen hat nicht geklappt: ' + (e.message || e); } }
  try{ if(typeof SB !== 'undefined') SB.bib = null; if(typeof ST !== 'undefined' && ST) ST.medien = null; }catch(e){}
  kToast(gut ? '✓ ' + gut + (gut === 1 ? ' Bild' : ' Bilder') + ' im Archiv' + (fehler ? '. ' + fehler : '') : '⚠️ ' + (fehler || 'Es wurde nichts hochgeladen.'));
  BA.f.offen = false; await baLaden(); baRender(); if(gut === 1 && letzter) baDetail(letzter); }

/* ---------- Spieltagsstudio: Bild über die Nummer wählen ---------- */
async function baNummerHolen(wert){ const nr = parseInt(String(wert || '').replace(/[^0-9]/g, ''), 10); if(!nr) return { ok:false, text:'Bitte eine Bildnummer eingeben.' };
  try{ const { data, error } = await SVB.sb.rpc('bild_nach_nr', { p_nr:nr }); if(error) throw error; if(!data) return { ok:false, text:'Bild ' + nr + ' gibt es im Archiv nicht.' };
    await tkUrls([data.pfad]); return { ok:true, bild:data }; }catch(e){ return { ok:false, text:'Das Archiv ist gerade nicht erreichbar.' }; } }
if(typeof sgFotoGalerieHtml === 'function'){ const _gh140 = sgFotoGalerieHtml; sgFotoGalerieHtml = function(feld){ const h = _gh140.apply(this, arguments); if(!h) return h;
    const i = h.lastIndexOf('</div>'); if(i < 0) return h;
    return h.slice(0, i) + `<div class="sg-fotonr"><label>Bildnummer aus dem Bildarchiv<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" data-sgnr="${feld}" placeholder="z. B. 124" autocomplete="off"></label><button type="button" class="btn sm" data-sgnrgo="${feld}">Bild nehmen</button><span class="sg-fotohin" data-sgnrhin role="status"></span></div>` + h.slice(i); }; }
if(typeof sgFotoBinden === 'function'){ const _fb140 = sgFotoBinden; sgFotoBinden = function(h){ const r = _fb140.apply(this, arguments);
    try{ h.querySelectorAll('[data-sgnrgo]').forEach(b => { const feld = b.dataset.sgnrgo, p = b.closest('.sg-fotonr'), inp = p.querySelector('[data-sgnr]'), hin = p.querySelector('[data-sgnrhin]');
        const los = async () => { b.disabled = true; const x = await baNummerHolen(inp.value); b.disabled = false;
          if(!x.ok){ hin.textContent = x.text; return; }
          if(typeof sgFotoPfad === 'function' && !sgFotoPfad(x.bild.pfad)){ hin.textContent = 'Bild ' + x.bild.nr + ' ist kein Foto, das sich als Hintergrund eignet.'; return; }
          if((x.bild.tags || []).some(t => ['logo', 'wappen', 'qr', 'element', 'ticker'].includes(t))){ hin.textContent = 'Bild ' + x.bild.nr + ' ist ein Logo oder Element und eignet sich nicht als Hintergrund.'; return; }
          if(x.bild.breite && x.bild.hoehe && Math.min(x.bild.breite, x.bild.hoehe) < ((typeof SB !== 'undefined' && SB.klein) || 700)){ hin.textContent = 'Bild ' + x.bild.nr + ' ist für einen Hintergrund zu klein (' + baZ(x.bild.breite) + ' × ' + baZ(x.bild.hoehe) + ' Pixel).'; return; }
          try{ if(typeof SB !== 'undefined' && Array.isArray(SB.bib) && !SB.bib.some(m => m.pfad === x.bild.pfad)) SB.bib.unshift({ pfad:x.bild.pfad, name:x.bild.name, tags:x.bild.tags || [], breite:x.bild.breite, hoehe:x.bild.hoehe }); }catch(e){}
          if(typeof sgSetzen === 'function' && typeof sgBald === 'function'){ sgSetzen(feld, 'bib:' + x.bild.pfad); sgBald(true, true); kToast('✓ Bild ' + x.bild.nr + ' gewählt'); } };
        b.onclick = los; inp.onkeydown = ev => { if(ev.key === 'Enter'){ ev.preventDefault(); los(); } }; }); }catch(e){ console.warn('Bildnummer', e); }
    return r; }; }

/* ---------- Heft-Layouts: Seitenmuster für das Stadionheft in DIN A5 ---------- */
const BA_FARBE = { blau:'#263d8f', nacht:'#131d45', hell:'#00a3da', or:'#e57029', ink:'#15171c', grau:'#5b6170', lin:'#d3d8e3', flaeche:'#eef1f7', weiss:'#ffffff' };
const BA_SCHRIFT = { h:"800 1em 'Barlow Condensed','Arial Narrow',Arial,sans-serif", k:"600 1em 'Barlow Condensed','Arial Narrow',Arial,sans-serif", t:"400 1em Barlow,Arial,sans-serif", f:"600 1em Barlow,Arial,sans-serif", i:"italic 400 1em Barlow,Arial,sans-serif" };
const BA_FIGUR = '<svg viewBox="0 0 100 180" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="#131d45" opacity=".82"><circle cx="50" cy="24" r="15"/><path d="M22 76c0-18 12-30 28-30s28 12 28 30v42H22z"/><path d="M28 118h44l-3 62H55l-5-40-5 40H31z"/><path d="M22 70l-12 44 9 3 10-34zM78 70l12 44-9 3-10-34z"/></g></svg>';
function baSeite(l){ const B = 148 * (l.seiten || 1), cq = mm => (mm / B * 100).toFixed(3) + 'cqw', st = o => Object.keys(o).map(k => k + ':' + o[k]).join(';');
  const Z = (l.zonen || []).map(z => { const s = { left:(z.x / B * 100) + '%', top:(z.y / 210 * 100) + '%', width:(z.w / B * 100) + '%', height:(z.h / 210 * 100) + '%' };
    if(z.clip) s['clip-path'] = 'polygon(' + z.clip.split(',').map(p => p.trim().split(' ').map(v => v + '%').join(' ')).join(',') + ')';
    if(z.t === 'flaeche'){ s.background = BA_FARBE[z.farbe] || '#eef1f7'; return `<div class="ba-z" style="${st(s)}"></div>`; }
    if(z.t === 'foto') return `<div class="ba-z ba-foto ba-foto-${baE(z.ton)}" style="${st(s)}">${z.ton === 'frei' ? BA_FIGUR : ''}<span>${baE(z.label)}</span></div>`;
    if(z.t === 'logo') return `<div class="ba-z ba-logo" style="${st(s)}">${baE(z.n)}</div>`;
    if(z.t === 'anzeige') return `<div class="ba-z ba-anz" style="${st(s)}"><span>${baE(z.label)}</span></div>`;
    if(z.t === 'tabelle'){ s['font-size'] = cq(z.pt * .3528); const zh = cq(z.pt * .3528 * 2.05), cols = z.cols.map(c => c + 'fr').join(' ');
      return `<div class="ba-z ba-tab" style="${st(s)}">${z.rows.map((r, i) => `<div class="ba-tz${z.kopf && i === 0 ? ' kopf' : ''}${z.wir === i ? ' wir' : ''}" style="grid-template-columns:${cols};height:${zh}">${r.map((c, k) => `<span${k >= 2 && z.rows[0].length > 3 ? ' style="text-align:right"' : ''}>${baE(c)}</span>`).join('')}</div>`).join('')}</div>`; }
    if(z.t === 'text'){ s.font = BA_SCHRIFT[z.f] || BA_SCHRIFT.t; s['font-size'] = cq(z.pt * .3528); s['line-height'] = z.lh; s['--bac'] = BA_FARBE[z.c] || '#15171c'; s['text-align'] = z.al === 'r' ? 'right' : z.al === 'c' ? 'center' : 'left';
      if(z.caps) s['text-transform'] = 'uppercase'; if(z.ls) s['letter-spacing'] = z.ls + 'em'; if(z.rot){ s.transform = 'rotate(' + z.rot + 'deg)'; s['transform-origin'] = '0 50%'; }
      const abs = z.f === 't' && String(z.txt).includes('\n') && z.pt < 13;
      return `<div class="ba-z ba-txt" style="${st(s)}">${abs ? String(z.txt).split('\n').map(p => '<p>' + baE(p) + '</p>').join('') : baE(z.txt)}</div>`; }
    return ''; }).join('');
  return `<div class="ba-a5${l.seiten === 2 ? ' ba-doppel' : ''}" lang="de">${Z}</div>`; }
function baLayMarken(l){ const f = l.foto, m = [f ? (f.anzahl > 1 ? f.anzahl + ' Fotos' : 'Foto') + ' ab ' + baZ(f.mind[0]) + ' × ' + baZ(f.mind[1]) + ' px' : 'ohne Foto']; if(l.zeichen) m.push('Text bis ' + baZ(l.zeichen) + ' Zeichen'); if(l.seiten === 2) m.push('Doppelseite'); return m; }
function baLayHtml(){ const D = BA.lay; if(!D) return '<div class="card"><p class="note">Lädt …</p></div>';
  if(D.fehler || !(D.layouts || []).length) return '<div class="card"><p class="note">Die Layouts ließen sich nicht laden.</p></div>';
  const G = [...new Set(D.layouts.map(l => l.gruppe))], akt = BA.layGruppe && G.includes(BA.layGruppe) ? BA.layGruppe : '', R = D.regeln || {};
  const li = L => '<ul>' + (L || []).map(x => '<li>' + baE(x) + '</li>').join('') + '</ul>';
  return `<p class="note" style="max-width:70ch">Die Seitenmuster für das Stadionheft im Format DIN A5: Fließtext in 11,5 Punkt in einer Spalte, nichts kleiner als 9 Punkt. Die blauen Flächen stehen für Fotos, alle Texte sind Beispiele. Antippen zeigt Maße und Regeln.</p>
    <div class="ba-sichten ba-lg" role="group" aria-label="Gruppe">${[''].concat(G).map(g => `<button type="button" data-balayg="${baE(g)}" aria-pressed="${g === akt}">${g ? baE(g) : 'Alle'}</button>`).join('')}</div>
    <div class="ba-layg">${D.layouts.filter(l => !akt || l.gruppe === akt).map(l => `<button type="button" class="ba-lk${l.seiten === 2 ? ' ba-lk2' : ''}" data-balay="${baE(l.id)}" aria-label="${baE(l.name)} in groß ansehen">${baSeite(l)}
      <span class="ba-lt"><small>${baE(l.id)} · ${baE(l.gruppe)}</small><b>${baE(l.name)}</b><span>${baE(l.zweck)}</span><span class="ba-lm">${baLayMarken(l).map(x => `<i>${baE(x)}</i>`).join('')}</span></span></button>`).join('')}</div>
    <div class="ba-regeln"><div class="card"><h3>Lesbarkeit</h3>${li(R.lesbarkeit)}</div><div class="card"><h3>Fotos</h3>${li(R.fotos && R.fotos.regeln)}</div><div class="card"><h3>Logos der Partner</h3>${li(R.logos)}</div><div class="card"><h3>Papier und Druck</h3>${li(R.druck)}</div></div>`; }
function baLayGross(id){ const l = BA.lay && (BA.lay.layouts || []).find(x => x.id === id); if(!l) return; const f = l.foto, M = ((BA.lay.regeln || {}).muster) || [];
  svModal(`<div class="ba-lgross"><div class="ba-lgross-s">${baSeite(l)}</div><div><small class="ba-ldach">${baE(l.id)} · ${baE(l.gruppe)}</small><h2 style="margin:2px 0 8px">${baE(l.name)}</h2><p>${baE(l.zweck)}</p>
    <h3>Wann</h3><p>${baE(l.wann)}</p>
    <h3>Foto</h3><p>${f ? baE(f.art) + '. ' + f.mm[0] + ' × ' + f.mm[1] + ' mm, gut ab ' + baZ(f.gut[0]) + ' × ' + baZ(f.gut[1]) + ' Pixel, mindestens ' + baZ(f.mind[0]) + ' × ' + baZ(f.mind[1]) + ' Pixel.' : 'Keins nötig.'}</p>
    <h3>Text</h3><p>${l.zeichen ? 'Bis etwa ' + baZ(l.zeichen) + ' Zeichen Fließtext in 11,5 Punkt.' : 'Nur kurze Zeilen.'}</p>
    <h3>Darauf achten</h3><ul>${(l.hinweise || []).map(x => '<li>' + baE(x) + '</li>').join('')}</ul>
    <h3>Muster dahinter</h3><ul>${(l.muster || []).map(x => { const e = M.find(y => y[0] === x); return '<li><b>' + baE(x) + '</b>' + (e ? ': ' + baE(e[1]) : '') + '</li>'; }).join('')}</ul></div></div>`); }
// Schriften des Hefts für die Layout-Ansicht (dieselben Dateien wie in der Satzmaschine), erst wenn die Ansicht gebraucht wird
function baSchriften(){ if(document.getElementById('baFonts')) return; const s = document.createElement('style'); s.id = 'baFonts';
  s.textContent = [['Barlow Condensed', 800, 'heft-bc800'], ['Barlow Condensed', 600, 'heft-bc600'], ['Barlow', 400, 'heft-b400'], ['Barlow', 600, 'heft-b600']].map(x => `@font-face{font-family:'${x[0]}';font-weight:${x[1]};font-display:swap;src:url(fonts/${x[2]}.ttf) format('truetype')}`).join('')
    + "@font-face{font-family:'Barlow';font-style:italic;font-weight:400;font-display:swap;src:url(fonts/heft-b400i.ttf) format('truetype')}"; document.head.appendChild(s); }
{ const _lh140 = baLayHtml; baLayHtml = function(){ try{ baSchriften(); }catch(e){} return _lh140.apply(this, arguments); }; }

(function(){var s=document.createElement('style');s.textContent="/* Bildarchiv und Heft-Layouts (svm140.js). Feste Farben stehen als var(--x, #farbe), damit der helle Modus sie nicht umrechnet. */\n.ba-wrap{display:flex;flex-direction:column;gap:12px;min-width:0;}\n.ba-sichten{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:14px;border:1px solid var(--line2);background:rgba(148,163,196,.06);}\n.ba-sichten button{min-height:40px;padding:0 14px;border-radius:10px;border:0;background:none;color:var(--ink2);font:inherit;font-weight:600;cursor:pointer;}\n.ba-sichten button[aria-selected=\"true\"],.ba-sichten button[aria-pressed=\"true\"]{background:var(--brand,#263d8f);color:var(--baw,#fff);}\n.ba-sichten button:focus-visible,.ba-k:focus-visible,.ba-lk:focus-visible{outline:2px solid var(--acc,#f59e0b);outline-offset:2px;}\n.ba-leiste{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}\n.ba-leiste .search{flex:1 1 260px;min-width:0;min-height:44px;font-size:16px;}\n.ba-leiste select{min-height:44px;border-radius:12px;padding:0 10px;font-size:16px;max-width:100%;}\n.ba-zwei{gap:8px 16px;}\n.ba-haken{display:inline-flex;align-items:center;gap:8px;min-height:40px;font-size:14px;color:var(--ink2);cursor:pointer;}\n.ba-haken input{width:20px;height:20px;flex:none;}\n.ba-zahl{margin-left:auto;font-size:13.5px;color:var(--ink3);font-variant-numeric:tabular-nums;}\n.ba-hoch{cursor:pointer;}\n.ba-gitter{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;}\n.ba-k{position:relative;display:flex;flex-direction:column;padding:0;border-radius:14px;border:1px solid var(--line2);background:rgba(148,163,196,.06);color:inherit;font:inherit;text-align:left;cursor:pointer;overflow:hidden;min-width:0;}\ndiv.ba-k{cursor:default;}\n.ba-k:active{transform:scale(.985);}\n.ba-b{position:relative;display:block;aspect-ratio:4/3;background:rgba(148,163,196,.12);overflow:hidden;}\n.ba-b img{width:100%;height:100%;object-fit:cover;display:block;}\n.ba-leer{display:grid;place-items:center;height:100%;color:var(--ink3);font-size:13px;}\n.ba-nr,.ba-st{position:absolute;left:8px;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700;line-height:1.5;font-variant-numeric:tabular-nums;}\n.ba-nr{top:8px;background:var(--badunkel,rgba(14,21,53,.82));color:var(--baw,#fff);}\n.ba-st{bottom:8px;max-width:calc(100% - 16px);background:var(--bahellgrund,rgba(255,255,255,.92));color:var(--batinte,#15171c);}\n.ba-st-poster,.ba-st-ganz{background:var(--bagut,#15803d);color:var(--baw,#fff);}\n.ba-st-halb{background:var(--bablau,#263d8f);color:var(--baw,#fff);}\n.ba-st-zu_klein{background:var(--barot,#b91c1c);color:var(--baw,#fff);}\n.ba-st-unbekannt{background:var(--bagrau,#5b6170);color:var(--baw,#fff);}\n.ba-n{display:flex;align-items:center;gap:6px;padding:8px 10px;font-size:13.5px;line-height:1.3;min-height:40px;overflow-wrap:anywhere;}\n.ba-neu{font-style:normal;font-size:11px;font-weight:700;padding:1px 6px;border-radius:999px;border:1px solid var(--line2);color:var(--ink3);margin-left:auto;flex:none;}\n.ba-akt{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 10px;}\n.ba-det{display:flex;flex-direction:column;gap:12px;min-width:0;}\n.ba-det-bild{border-radius:12px;overflow:hidden;background:rgba(148,163,196,.12);display:grid;place-items:center;min-height:120px;}\n.ba-det-bild img{max-width:100%;max-height:46vh;object-fit:contain;display:block;}\n.ba-det-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}\n.ba-form{display:flex;flex-direction:column;gap:10px;}\n.ba-form label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--ink3);min-width:0;}\n.ba-form label.ba-haken{flex-direction:row;font-size:14px;color:var(--ink2);}\n.ba-form input:not([type=checkbox]),.ba-form textarea,.ba-form select{font-family:inherit;width:100%;min-height:44px;font-size:16px;border-radius:12px;padding:8px 10px;box-sizing:border-box;}\n.ba-form textarea{min-height:84px;resize:vertical;line-height:1.4;}\n.ba-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;}\n@media (max-width:560px){.ba-drei{grid-template-columns:1fr;}.ba-drei label{grid-column:auto !important;}.ba-zahl{margin-left:0;width:100%;}}\n.sg-fotonr{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px;margin-top:12px;}\n.sg-fotonr label{display:flex;flex-direction:column;gap:4px;font-size:13px;}\n.sg-fotonr input{min-height:44px;width:150px;font-size:16px;border-radius:12px;padding:0 10px;}\n.sg-fotonr .btn{min-height:44px;}\n.sg-fotonr .sg-fotohin{flex:1 1 100%;margin:0;min-height:1.45em;}\n/* Heft-Layouts */\n.ba-layg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;}\n.ba-lk{display:flex;flex-direction:column;gap:10px;padding:10px;border-radius:14px;border:1px solid var(--line2);background:rgba(148,163,196,.06);color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0;}\n.ba-lk2{grid-column:span 2;}\n@media (max-width:520px){.ba-lk2{grid-column:auto;}}\n.ba-lt{display:flex;flex-direction:column;gap:3px;font-size:13px;line-height:1.4;color:var(--ink2);}\n.ba-lt small,.ba-ldach{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);}\n.ba-lt b{font-size:15px;color:var(--ink);}\n.ba-lm{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;}\n.ba-lm i{font-style:normal;font-size:11.5px;padding:1px 7px;border-radius:999px;border:1px solid var(--line2);color:var(--ink3);font-variant-numeric:tabular-nums;}\n.ba-regeln{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;}\n.ba-regeln h3{margin:0 0 6px;font-size:15px;}\n.ba-regeln ul,.ba-lgross ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.5;}\n.ba-regeln li+li,.ba-lgross li+li{margin-top:4px;}\n.ba-lgross{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start;}\n.ba-lgross h3{margin:12px 0 4px;font-size:13px;color:var(--ink3);}\n.ba-lgross p{margin:0;font-size:14px;line-height:1.5;}\n@media (max-width:720px){.ba-lgross{grid-template-columns:1fr;}}\n.ba-a5{position:relative;width:100%;aspect-ratio:148/210;background:var(--bapapier,#fff);color:var(--batinte,#15171c);overflow:hidden;container-type:inline-size;border-radius:2px;box-shadow:0 1px 2px rgba(0,0,0,.18),0 8px 22px rgba(0,0,0,.16);}\n.ba-a5.ba-doppel{aspect-ratio:296/210;}\n.ba-a5.ba-doppel::after{content:\"\";position:absolute;left:50%;top:0;bottom:0;border-left:1px dashed var(--bafalz,rgba(255,255,255,.55));}\n.ba-z{position:absolute;overflow:hidden;box-sizing:border-box;}\n.ba-txt{white-space:pre-line;overflow:visible;hyphens:auto;-webkit-hyphens:auto;color:var(--bac,#15171c);}\n.ba-txt p{margin:0 0 .55em;}\n.ba-txt p:last-child{margin:0;}\n.ba-foto{display:grid;place-items:center;}\n.ba-foto span{position:relative;font:600 2.1cqw Barlow,Arial,sans-serif;color:var(--baw,#fff);background:var(--bafl,rgba(19,29,69,.62));padding:.5cqw 1.2cqw;border-radius:99px;max-width:86%;text-align:center;line-height:1.25;}\n.ba-doppel .ba-foto span{font-size:1.05cqw;}\n.ba-foto-farbe{background:radial-gradient(120% 90% at 78% 18%,var(--baf1,#6f8be0) 0,var(--baf2,#3550b5) 38%,var(--baf3,#1b2a6b) 100%);}\n.ba-foto-dunkel{background:radial-gradient(110% 80% at 30% 22%,var(--bad1,#4a63c4) 0,var(--bad2,#263d8f) 40%,var(--bad3,#0e1535) 100%);}\n.ba-foto-duo{background:linear-gradient(155deg,var(--bao1,#dfe6fb) 0,var(--bao2,#8ea2e6) 35%,var(--bad2,#263d8f) 78%,var(--bao4,#131d45) 100%);}\n.ba-foto-frei svg{position:absolute;inset:0;width:100%;height:100%;}\n.ba-foto-frei span{position:absolute;top:44%;}\n.ba-logo{background:var(--bapapier,#fff);border:1px solid var(--balin,#d3d8e3);border-radius:.8cqw;display:grid;place-items:center;font:600 2.6cqw 'Barlow Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:.14em;color:var(--balogo,#9aa1b3);text-transform:uppercase;}\n.ba-anz{background:repeating-linear-gradient(135deg,var(--baa1,#eef1f7) 0 2cqw,var(--baa2,#e3e8f2) 2cqw 4cqw);display:grid;place-items:center;}\n.ba-anz span{font:600 2.5cqw Barlow,Arial,sans-serif;color:var(--bagrau,#5b6170);background:var(--bapapier,#fff);padding:.8cqw 1.6cqw;border-radius:.6cqw;text-align:center;max-width:80%;line-height:1.3;}\n.ba-tab{display:grid;align-content:start;font-family:Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;overflow:visible;color:var(--batinte,#15171c);}\n.ba-tz{display:grid;align-items:center;padding:0 1.2cqw;}\n.ba-tz:nth-child(even){background:var(--baa1,#eef1f7);}\n.ba-tz.kopf{font-weight:600;color:var(--bagrau,#5b6170);background:none;border-bottom:.25cqw solid var(--bablau,#263d8f);}\n.ba-tz.wir{background:var(--bablau,#263d8f);color:var(--baw,#fff);font-weight:600;}\n.ba-tz span:first-child{font-weight:600;}\n@media (prefers-reduced-motion:reduce){.ba-k:active{transform:none;}}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.187 · Gegengeschäft in der Firmenakte (277_partner_gegengeschaeft.sql)
   Albert, 03.12.2026: Zahlt eine Firma ihr Paket mit einer eigenen Leistung statt mit Geld (Raum, Essen, Training), ist das ein
   Gegengeschäft. Der Vertrag bleibt derselbe: Verein und Firma schreiben je eine Rechnung, beide werden verrechnet. Tragfähig ist das
   nur, wenn die Leistung zum üblichen Preis bewertet ist und wirklich genutzt wird. Dieser Abschnitt ist der Nachweis dafür:
   was vereinbart ist, und wann der Verein welche Leistung genutzt hat.
   - Sehen und Termine eintragen: Partner-Team. Vereinbarung und Werte: nur mit dem Vertragsrecht (der Server entscheidet, D.werte).
   - Eine Spende gehört nie hierher. Verschickt wird nichts: Den Text der Vereinbarung kopiert man und schickt ihn selbst.
   Präfix gg, Zustand GG. Hängt sich wie svm109 an spoSponsor.
   ===================================================================== */
const GG = { d: null, id: null, form: null };
const ggE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ggEur = n => (+n || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const ggTag = d => { try{ return new Date(String(d).slice(0, 10) + 'T12:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }catch(e){ return String(d || ''); } };
const ggSaison = d => { const j = +String(d || '').slice(0, 4); return j ? j + '/' + String(j + 1).slice(2) : ''; };
const ggZahl = v => { const t = String(v == null ? '' : v).trim().replace(/\s|€/g, ''); if(!t) return 0; const n = +(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return isFinite(n) ? n : NaN; };

(function ggStil(){ if(document.getElementById('ggStil')) return; const s = document.createElement('style'); s.id = 'ggStil';
  s.textContent = `.gg-box{margin-top:18px;padding:14px;border-radius:14px;border:1px dashed var(--line2,rgba(120,130,160,.5));background:var(--surface2,rgba(148,163,196,.08))}
.gg-box h3{margin:0 0 2px;font-size:16px}.gg-nur{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:var(--ink2)}
.gg-g{margin-top:12px;padding-top:12px;border-top:1px solid var(--line2,rgba(120,130,160,.35))}.gg-g:first-of-type{border-top:0;padding-top:0}
.gg-k b{display:block;font-size:15px}.gg-k small{display:block;margin-top:2px;font-size:12.5px;color:var(--ink2)}
.gg-st{margin:8px 0 0;font-size:13.5px;font-variant-numeric:tabular-nums}.gg-st.offen{font-weight:700}
.gg-bar{height:6px;margin-top:6px;border-radius:3px;background:rgba(120,130,160,.25);overflow:hidden}.gg-bar i{display:block;height:100%;background:var(--accent,#e8741f)}
.gg-l{list-style:none;margin:8px 0 0;padding:0}.gg-l li{display:flex;gap:10px;align-items:baseline;padding:6px 0;border-top:1px solid rgba(120,130,160,.2);font-size:13.5px;font-variant-numeric:tabular-nums}
.gg-l li span:nth-child(2){flex:1;min-width:0}.gg-l .plan{opacity:.7}.gg-l button{min-width:44px;min-height:32px;border:0;background:none;color:inherit;text-decoration:underline;cursor:pointer;font-size:12.5px}
.gg-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;padding:12px;border-radius:10px;background:var(--surface,rgba(148,163,196,.12))}
.gg-f label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:600;color:var(--ink2)}.gg-f .breit{grid-column:1/-1}
.gg-f input,.gg-f select,.gg-f textarea{width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:8px;border:1px solid var(--line2,rgba(120,130,160,.5));background:var(--bg,#fff);color:inherit;font:inherit;font-size:16px}
.gg-f .gg-fe{grid-column:1/-1;margin:0;font-size:13px;color:#c0392b;min-height:1.2em}
@media (max-width:520px){.gg-f{grid-template-columns:1fr}}`;
  document.head.appendChild(s); })();

function ggRest(g){ return Math.max(0, Math.round(((+g.wert || 0) - (+g.genutzt || 0)) * 100) / 100); }
// Der Text der Vereinbarung zum Kopieren. Er nennt nur, was eingetragen ist, und nie eine Spende.
function ggText(x, g){ const V = (typeof window !== 'undefined' && window.VEREIN && window.VEREIN.name) || 'SV/BSC Mörlenbach', j = +String(g.saison).slice(0, 4);
  return ['Vereinbarung zum Gegengeschäft, Saison ' + ggSaison(g.saison), '',
    x.firma + ' und der ' + V + ', Abteilung Fußball, halten fest:', '',
    '1. ' + x.firma + ' erbringt für den Verein: ' + g.leistung + (g.umfang ? ' (' + g.umfang + ')' : '') + '.' + (g.wert != null ? ' Der Wert beträgt ' + ggEur(g.wert).replace(' ', ' ') + ' netto je Saison, zu den Preisen, die ' + x.firma + ' auch sonst berechnet.' : ''),
    '2. Der Verein erbringt dafür: ' + (g.fuer || 'die Leistungen aus dem Partnervertrag') + (g.fuer ? ', wie im Partnervertrag vereinbart.' : '.'),
    '3. Beide Seiten stellen sich über ihre Leistung eine Rechnung. Die Beträge werden miteinander verrechnet. Einen Unterschied überweist die Seite, die ihn schuldet, innerhalb von 14 Tagen.',
    '4. Nutzt der Verein bis zum 30.06.' + (j + 1) + ' nicht alle Leistungen, werden sie nachgeholt oder in Geld ausgeglichen.',
    '5. Eine Spende ist nicht Teil dieser Vereinbarung.'].join('\n'); }

function ggHtml(x){ const D = GG.d || { liste: [] }, w = D.werte === true, heute = String(D.heute || '').slice(0, 10);
  const saisons = [0, 1, -1].map(n => { const j = +String(D.saison || '').slice(0, 4) + n; return j + '-07-01'; });
  const eine = g => { const rest = w ? ggRest(g) : 0, ant = w && +g.wert > 0 ? Math.min(100, Math.round((+g.genutzt || 0) / +g.wert * 100)) : 0, n = (g.abrufe || []).filter(a => String(a.am).slice(0, 10) <= heute).length;
    return `<div class="gg-g" data-gg="${ggE(g.id)}"><div class="gg-k"><b>${ggE(g.leistung)}</b><small>${ggE(['Saison ' + ggSaison(g.saison), g.umfang, g.fuer ? 'für ' + g.fuer : ''].filter(Boolean).join(' · '))}</small></div>
      ${w ? `<p class="gg-st${rest > 0 ? ' offen' : ''}">Genutzt ${ggEur(g.genutzt)} von ${ggEur(g.wert)}${rest > 0 ? `, offen ${ggEur(rest)}` : ', vollständig genutzt'}</p><div class="gg-bar" aria-hidden="true"><i style="width:${ant}%"></i></div>` : `<p class="gg-st">${n} ${n === 1 ? 'Termin' : 'Termine'} genutzt</p>`}
      <p class="gg-st">Gegenrechnung der Firma: ${g.gegenrechnung ? 'erhalten am ' + ggE(ggTag(g.gegenrechnung)) : 'noch nicht erhalten'}</p>
      ${g.notiz ? `<p class="gg-st" style="white-space:pre-wrap">${ggE(g.notiz)}</p>` : ''}
      ${(g.abrufe || []).length ? `<ul class="gg-l">${g.abrufe.map(a => { const plan = String(a.am).slice(0, 10) > heute, darf = w || a.von === D.ich;
        return `<li class="${plan ? 'plan' : ''}"><span>${ggE(ggTag(a.am))}</span><span>${ggE(a.anlass)}${plan ? ' (geplant)' : ''}</span>${w ? `<span>${ggEur(a.wert)}</span>` : ''}${darf ? `<button type="button" data-ggaw="${ggE(a.id)}" aria-label="Termin vom ${ggE(ggTag(a.am))} entfernen">Entfernen</button>` : ''}</li>`; }).join('')}</ul>` : '<p class="note" style="margin:8px 0 0">Noch kein Termin eingetragen.</p>'}
      ${w && rest > 0 ? `<p class="gg-nur" style="margin-top:8px">Bis zum 30.06.${+String(g.saison).slice(0, 4) + 1} nachholen oder in Geld ausgleichen. Sonst wäre der Rest geschenkte Werbung.</p>` : ''}
      <div class="btnrow"><button class="btn sm" type="button" data-ggab="${ggE(g.id)}">Termin eintragen</button>${w ? `<button class="btn sm ghost" type="button" data-gged="${ggE(g.id)}">Ändern</button><button class="btn sm ghost" type="button" data-ggtx="${ggE(g.id)}">Text der Vereinbarung kopieren</button>` : ''}</div>
      ${GG.form && GG.form.art === 'abruf' && GG.form.g === g.id ? `<form class="gg-f" id="ggFa" onsubmit="return false"><label>Datum<input type="date" name="am" value="${ggE(heute)}" required></label>${w ? `<label>Wert netto<input type="text" inputmode="decimal" name="wert" placeholder="z. B. 150"></label>` : ''}
        <label class="breit">Anlass<input name="anlass" maxlength="160" placeholder="z. B. Abteilungsleitersitzung" required></label><p class="gg-fe" role="alert"></p>
        <div class="btnrow breit"><button class="btn sm" type="submit">Eintragen</button><button class="btn sm ghost" type="button" data-ggzu>Abbrechen</button></div></form>` : ''}
      ${GG.form && GG.form.art === 'gegen' && GG.form.g === g.id ? formG(g) : ''}</div>`; };
  const formG = g => `<form class="gg-f" id="ggFg" onsubmit="return false"><label class="breit">Was liefert die Firma?<input name="leistung" maxlength="300" value="${ggE(g ? g.leistung : '')}" placeholder="z. B. Vortragsraum für Sitzungen und Gesundheitsabende" required></label>
      <label>Umfang<input name="umfang" maxlength="120" value="${ggE(g && g.umfang || '')}" placeholder="z. B. 6 Termine zu je 150 €"></label>
      <label>Wert netto je Saison<input type="text" inputmode="decimal" name="wert" value="${g && g.wert != null ? ggE(String(g.wert).replace('.', ',')) : ''}" placeholder="z. B. 900" required></label>
      <label class="breit">Welche Leistung des Vereins wird damit bezahlt?<input name="fuer" maxlength="200" value="${ggE(g && g.fuer || '')}" placeholder="z. B. Club Partner und Zusatzbande"></label>
      <label>Saison<select name="saison">${saisons.map(s => `<option value="${s}"${g && String(g.saison).slice(0, 10) === s ? ' selected' : ''}>${ggSaison(s)}</option>`).join('')}</select></label>
      <label>Gegenrechnung erhalten am<input type="date" name="gegenrechnung" value="${ggE(g && g.gegenrechnung ? String(g.gegenrechnung).slice(0, 10) : '')}" max="${ggE(heute)}"></label>
      <label class="breit">Notiz<textarea name="notiz" rows="2" maxlength="600">${ggE(g && g.notiz || '')}</textarea></label>
      <p class="gg-nur breit" style="margin:0">Der Wert ist der Preis, den die Firma auch anderen berechnet. Eine Spende gehört nicht hierher.</p><p class="gg-fe" role="alert"></p>
      <div class="btnrow breit"><button class="btn sm" type="submit">Speichern</button><button class="btn sm ghost" type="button" data-ggzu>Abbrechen</button>${g && !(g.abrufe || []).length ? `<button class="btn sm ghost" type="button" data-ggweg="${ggE(g.id)}">Entfernen</button>` : ''}</div></form>`;
  return `<h3>Gegengeschäft</h3><p class="gg-nur">Für Firmen, die mit einer eigenen Leistung zahlen statt mit Geld. Der Vertrag bleibt derselbe: Verein und Firma schreiben je eine Rechnung, beide werden verrechnet. Hier steht der Nachweis, was vereinbart ist und wann wir es genutzt haben.</p>
    ${D.liste.length ? D.liste.map(eine).join('') : `<p class="note" style="margin:6px 0">Mit dieser Firma ist kein Gegengeschäft eingetragen.${w ? '' : ' Anlegen kann, wer Verträge abschließen darf.'}</p>`}
    ${w ? (GG.form && GG.form.art === 'gegen' && !GG.form.g ? formG(null) : `<div class="btnrow" style="margin-top:12px"><button class="btn sm ghost" type="button" id="ggNeu">Gegengeschäft anlegen</button></div>`) : ''}`; }

async function ggLaden(id){ GG.d = await svtRpc('partner_gegen_laden', { p_sponsor: id }); GG.id = id; return GG.d; }
function ggZeichnen(x, B){ B.innerHTML = ggHtml(x); const neu = () => ggZeichnen(x, B), fehler = (f, t) => { const e = f.querySelector('.gg-fe'); if(e) e.textContent = t || ''; };
  const laufe = async (f, fn) => { const b = f && f.querySelector('[type=submit]'); if(b){ if(b.disabled) return; b.disabled = true; } try{ await fn(); GG.form = null; await ggLaden(x.id); if(B.isConnected) neu(); }catch(e){ if(b) b.disabled = false; if(f) fehler(f, e.message || 'Das hat nicht geklappt.'); else if(typeof kToast === 'function') kToast(e.message || 'Das hat nicht geklappt.'); } };
  const n = B.querySelector('#ggNeu'); if(n) n.onclick = () => { GG.form = { art: 'gegen', g: null }; neu(); const i = B.querySelector('#ggFg [name=leistung]'); if(i) i.focus(); };
  B.querySelectorAll('[data-ggab]').forEach(b => b.onclick = () => { GG.form = { art: 'abruf', g: b.dataset.ggab }; neu(); const i = B.querySelector('#ggFa [name=anlass]'); if(i) i.focus(); });
  B.querySelectorAll('[data-gged]').forEach(b => b.onclick = () => { GG.form = { art: 'gegen', g: b.dataset.gged }; neu(); const i = B.querySelector('#ggFg [name=leistung]'); if(i) i.focus(); });
  B.querySelectorAll('[data-ggzu]').forEach(b => b.onclick = () => { GG.form = null; neu(); });
  B.querySelectorAll('[data-ggaw]').forEach(b => b.onclick = () => { if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich entfernen?'; return; } laufe(null, () => svtRpc('partner_gegen_abruf_weg', { p_id: b.dataset.ggaw })); });
  B.querySelectorAll('[data-ggweg]').forEach(b => b.onclick = () => { if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich entfernen?'; return; } laufe(null, () => svtRpc('partner_gegen_weg', { p_id: b.dataset.ggweg })); });
  B.querySelectorAll('[data-ggtx]').forEach(b => b.onclick = async () => { const g = (GG.d.liste || []).find(z => z.id === b.dataset.ggtx); if(!g) return; const t = ggText(x, g);
    try{ await navigator.clipboard.writeText(t); if(typeof kToast === 'function') kToast('✓ Text kopiert. Schick ihn der Firma selbst, zum Beispiel per Mail.'); }
    catch(e){ const ta = document.createElement('textarea'); ta.className = 'gg-kopie'; ta.readOnly = true; ta.value = t; ta.rows = 9; ta.style.cssText = 'width:100%;box-sizing:border-box;margin-top:10px;font:inherit;font-size:14px'; b.closest('.gg-g').appendChild(ta); ta.focus(); ta.select(); } });
  const fa = B.querySelector('#ggFa'); if(fa) fa.onsubmit = () => { const e = fa.elements, wert = e.wert ? ggZahl(e.wert.value) : 0; fehler(fa, '');
    if(!e.am.value) return fehler(fa, 'Bitte trag das Datum ein.'), false; if(e.anlass.value.trim().length < 2) return fehler(fa, 'Bitte trag den Anlass ein.'), false; if(!isFinite(wert) || wert < 0) return fehler(fa, 'Bitte prüf den Wert, zum Beispiel 150 oder 150,50.'), false;
    laufe(fa, () => svtRpc('partner_gegen_abruf', { p: { gegen: GG.form.g, am: e.am.value, anlass: e.anlass.value.trim(), wert } })); return false; };
  const fg = B.querySelector('#ggFg'); if(fg) fg.onsubmit = () => { const e = fg.elements, wert = ggZahl(e.wert.value); fehler(fg, '');
    if(e.leistung.value.trim().length < 3) return fehler(fg, 'Bitte trag ein, was die Firma liefert.'), false; if(!isFinite(wert) || wert < 0) return fehler(fg, 'Bitte prüf den Wert, zum Beispiel 900 oder 900,50.'), false;
    laufe(fg, () => svtRpc('partner_gegen_setzen', { p: { id: GG.form.g || null, sponsor: x.id, leistung: e.leistung.value.trim(), umfang: e.umfang.value.trim(), wert, fuer: e.fuer.value.trim(), saison: e.saison.value, gegenrechnung: e.gegenrechnung.value || null, notiz: e.notiz.value.trim() } })); return false; }; }
async function ggAkte(id){ const A = document.querySelector('#modal .spo-akte'); if(!A || typeof SPO === 'undefined') return; const x = SPO.S.find(s => s.id === id); if(!x) return;
  let B = A.querySelector('.gg-box'); if(!B){ B = document.createElement('section'); B.className = 'gg-box'; B.dataset.ggs = id; B.innerHTML = '<p class="note">Gegengeschäft lädt …</p>'; A.appendChild(B); }
  if(GG.id !== id) GG.form = null;
  try{ await ggLaden(id); }catch(e){ if(B.isConnected) B.innerHTML = '<p class="note">Das Gegengeschäft lässt sich gerade nicht laden.</p>'; return; }
  if(!B.isConnected) return; ggZeichnen(x, B); }
if(typeof spoSponsor === 'function'){ const _g = spoSponsor; spoSponsor = function(id){ const r = _g.apply(this, arguments); try{ ggAkte(id); }catch(e){} return r; }; }

/* =====================================================================
   Sportzentrale 0.99.194 · Doppelpass: Druckdatei im bisherigen und im neuen Design
   Albert, 04.12.2026 (nach der Rückmeldung der Redaktion): beide Fassungen zum Exportieren anbieten, die bisherige in bester Qualität
   und das neue Heft. Die Redaktion hatte eingewandt, dass sich das neue Format und zwei Spalten nicht vertragen.
   - Bisheriges Design: unverändert der Satz aus svm105.js (DIN A4, zwei Spalten).
   - Neues Design (Präfix hn): eigener Satz in DIN A5 nach den Regeln der Heft-Layouts (276): Rand innen 14, außen 11, oben 13, unten 15 mm,
     eine Schräge von 8 Grad, die nach rechts steigt. Gesetzt wird in A5, nicht in A4 und verkleinert.
     Fließtext läuft einspaltig über den Satzspiegel (in A5 wären zwei Spalten zu schmal). Die Ränder sind auf Doppelseiten gespiegelt:
     Rubrik und Seitenzahl stehen außen, der breitere Rand liegt am Bund. Fotos auf Textseiten werden nie angeschnitten.
   - Derselbe Inhalt, dieselben Daten, dieselben Hinweise: hnHeft(C) liefert wie hsHeft(C) je Seite { o, warn }, Vorschau und PDF zeichnen dieselben Bausteine.
   - A5 fasst je Seite etwa halb so viel Text wie A4. Passt ein Text nicht und steht dahinter keine leere Seite derselben Sorte, bekommt er in der Druckdatei
     von selbst eine Seite „Fortsetzung“. Fehlen nur wenige Zeilen, wird zuerst das Foto etwas kleiner, dann die Schrift (bis 9 Punkt). Der Plan des Hefts bleibt, wie er ist. Der Dialog nennt die neue Seitenzahl und was zur vollen Lage fehlt.
   - Der Dialog „Druckdatei“ fragt nach dem Design und nennt nach dem Schreiben die kleinste Bildauflösung im Heft.
   - Fotos werden beim Hochladen bis 4000 Pixel an der langen Seite behalten (vorher 2600), damit auch ganzseitige Bilder in A4 scharf drucken.
   Steht im Bündel hinter svm138.js. Die Vorschau zum Bearbeiten bleibt im bisherigen Design.
   ===================================================================== */
const HN = { W:148, H:210, S:Math.tan(8 * Math.PI / 180), OBEN:19, UNTEN:194, PT:9.6, C:null, P:null, zc:new Map(),
  // Stufen fürs Einpassen: [Anteil des Fotos an der freien Höhe, Schriftgröße]. Erst wird das Foto kleiner, dann die Schrift.
  STUFE:[[.46, 9.6], [.36, 9.6], [.28, 9.6], [.28, 9.3], [.26, 9]], KNAPP:16 };
function hnLv(C, s){ const v = C.eng && C.eng.get(s); return typeof v === 'number' ? v : 0; }
function hnZeilen(text, w, pt){ const k = pt + '|' + w + '|' + text; let Z = HN.zc.get(k); if(!Z){ Z = hsTextZeilen(text, w, pt); HN.zc.set(k, Z); } return Z.slice(); }
// Rechte Seite (ungerade Seitenzahl): Bund links. Linke Seite: Bund rechts.
function hnG(i){ const re = (i + 1) % 2 === 1; return re ? { re, x0:14, x1:137, w:123 } : { re, x0:11, x1:134, w:123 }; }
// Band in der Schräge des Hefts: links unten (x, y), Breite w, Höhe h; die Kanten steigen nach rechts
function hnBand(B, x, y, w, h, f, opt){ const d = w * HN.S; B.p([[x, y], [x + w, y - d], [x + w, y - d + h], [x, y + h]], f, opt); }
function hnRahmen(B, i, C, rubrik){ const G = hnG(i), nr = i + 1, aus = G.re ? G.x1 : G.x0, inn = G.re ? G.x0 : G.x1;
  const mx = G.re ? G.x1 - 8.4 : G.x0, slash = (x, f) => B.p([[x + 1.7, 6.4], [x + 4.8, 6.4], [x + 3.1, 11.6], [x, 11.6]], f);
  slash(mx, HS_C.blau); slash(mx + 3.7, HS_C.or);
  B.t(String(rubrik || '').toUpperCase(), G.re ? mx - 1.8 : mx + 10.2, 10.7, 'k', 8.6, HS_C.blau, { ls:.11, a:G.re ? 'r' : 'l' });
  B.t(('Doppelpass · ' + hsHeftMonat(C.heft)).toUpperCase(), inn, 10.7, 'k', 6.2, HS_C.grau, { ls:.14, a:G.re ? 'l' : 'r' });
  B.l(G.x0, 14, G.x1, 14, HS_C.lin, .22); B.l(G.x0, 197.6, G.x1, 197.6, HS_C.lin, .22);
  B.t(String(nr), aus, 203.8, 'h', 12, HS_C.blau, { a:G.re ? 'r' : 'l' });
  B.t('SV/BSC MÖRLENBACH', inn, 203.2, 'k', 6.2, HS_C.grau, { ls:.14, a:G.re ? 'l' : 'r' }); return G; }
// Überschrift mit Dachzeile und Vorspann. Gibt die nächste freie Höhe zurück.
function hnKopf(B, G, y, d, opt){ opt = opt || {}; const x = G.x0, w = G.w;
  if(d.dach){ B.t(String(d.dach).toUpperCase(), x, y + 2.6, 'k', 8, HS_C.or, { ls:.12 }); y += 5.8; }
  if(d.kopf){ const t = String(d.kopf).toUpperCase(); let pt = opt.pt || 23, L = hsUmbruch(t, 'h', pt, w, true);
    while((L.length > 3 || L.some(l => l.w > w)) && pt > 14){ pt -= 1.5; L = hsUmbruch(t, 'h', pt, w, true); }
    const lh = pt * HS_MM * 1.0; L.slice(0, 5).forEach((l, j) => B.t(l.t, x, y + pt * HS_MM * .78 + j * lh, 'h', pt, HS_C.ink)); y += L.length * lh + 2.6; }
  if(d.vorspann){ y = B.abs(d.vorspann, x, y + 3.2, w, 'f', 9.8, HS_C.ink, { lh:4.7, max:6 }) + .4; }
  return y; }
// Foto über die Satzbreite, nie angeschnitten: Das Feld bekommt das Seitenverhältnis des Bildes. Ist es zu hoch, wird es schmaler und steht mittig.
function hnFoto(B, G, k, y, maxH, bu){ const b = HS.B[k], v = b && b.w > 0 && b.h > 0 ? b.w / b.h : 1.5; let w = G.w, h = w / v;
  if(h > maxH){ h = maxH; w = h * v; } const x = G.x0 + (G.w - w) / 2;
  if(b && b.url) B.b(k, x, y, w, h, { fit:'cover' }); else { B.r(x, y, w, h, HS_C.flaeche); B.hin(x, y, w, h, b === 'x' ? 'Das Foto ließ sich nicht laden' : 'Foto wird geladen'); }
  if(bu){ const L = hsUmbruch(bu, 'i', 7.4, G.w).slice(0, 2); L.forEach((l, j) => B.t(l.t, G.x0, y + h + 3.6 + j * 3.3, 'i', 7.4, HS_C.grau)); return y + h + 3.6 + L.length * 3.3 + 1; }
  return y + h + 3.4; }
// Überschrift, Foto und einspaltiger Text zwischen zwei Höhen. Gibt die Zeilen zurück, die nicht mehr gepasst haben.
function hnTextTeil(B, G, d, y, unten, opt){ opt = opt || {}; const st = HN.STUFE[opt.lv || 0];
  if(!opt.ohneKopf) y = hnKopf(B, G, y, d) + 1.8;
  if(d.foto) y = hnFoto(B, G, 'f:' + d.foto, y, Math.max(opt.lv ? 26 : 34, (unten - y) * st[0]), d.bu) + 1.6;
  const Z = opt.zeilen || hnZeilen(d.text, G.w, st[1]);
  if(!Z.length){ if(opt.ende) opt.ende.y = y - 3; return null; }
  const h = unten - y; if(h < 10){ B.warn.push('Für den Text ist kein Platz mehr auf der Seite.'); return Z; }
  const ges = Z.reduce((a, z) => a + z.h + z.vor, 0), rest = hsGiessen(B, Z, [{ x:G.x0, y, w:G.w, h }]); if(opt.ende) opt.ende.y = y + Math.min(h, ges);
  return rest.length ? rest : null; }
function hnAnzeige(B, a, x, y, w, h, C){ return hsAnzeige(B, a, x, y, w, h, C); }

/* ---------- Die Seiten ---------- */
function hnTitel(B, s, i, C){ const d = s.daten || {}, h = C.heft, N = (C.auto.naechste || []), W = HN.W, S = HN.S;
  const heim = N.find(g => g.sub === 'A' && g.wh) || N.find(g => g.wh), vor = heim ? N.find(g => g !== heim && g.wh && g.d === heim.d) : null;
  B.r(-3, -3, W + 6, HN.H + 6, HS_C.nacht);
  const fk = d.foto ? 'f:' + d.foto : null, yo = x => 86 - (x + 3) * S, yu = x => 172 - (x + 3) * S, feld = [[-3, yo(-3)], [W + 3, yo(W + 3)], [W + 3, yu(W + 3)], [-3, yu(-3)]];
  if(fk && HS.B[fk] && HS.B[fk].url) B.b(fk, -3, yo(W + 3), W + 6, yu(-3) - yo(W + 3), { fit:'cover', clip:feld });
  else { B.p(feld, HS_C.blau);
    B.p([[70, yu(70)], [118, yo(118)], [140, yo(140)], [92, yu(92)]], HS_C.hell);
    B.p([[-3, yu(-3) - 22], [30, yo(30)], [40, yo(40)], [-3, yu(-3) - 6]], HS_C.weiss, { op:.1 });
    B.b('wappen', 33, 96, 82, 46.6, { fit:'contain' });
    if(fk) B.hin(14, 90, 120, 66, HS.B[fk] === 'x' ? 'Das Titelbild ließ sich nicht laden' : 'Titelbild wird geladen'); }
  if(fk && HS.B[fk] && HS.B[fk].url) B.b('wappen', 11, 9, 28, 15.9, { fit:'contain' });
  const mon = hsHeftMonat(h).toUpperCase(), mw = hsBreite(mon, 'h', 11, .06) + 9;
  B.p([[137 - mw + 2.2, 10], [137, 10], [137 - 2.2, 18.6], [137 - mw, 18.6]], HS_C.or); B.t(mon, 137 - mw / 2, 16, 'h', 11, HS_C.weiss, { ls:.06, a:'c' });
  let pt = 88; const wa = t => hsBreite(t, 'h', pt, -.01); while(pt > 44 && wa('DOPPEL') + wa('PASS') > 126) pt -= 1;
  const yb = 31 + pt * HS_MM * .74; B.t('DOPPEL', 11, yb, 'h', pt, HS_C.weiss, { ls:-.01 }); B.t('PASS', 11 + wa('DOPPEL'), yb, 'h', pt, HS_C.or, { ls:-.01 });
  B.t('DAS STADIONHEFT DES SV/BSC MÖRLENBACH', 11.4, yb + 7, 'k', 8.2, HS_C.hell, { ls:.2 });
  let y = 177;
  if(d.kopf){ B.t(String(d.dach || 'In diesem Heft').toUpperCase(), 11, y, 'k', 8.4, HS_C.hell, { ls:.16 }); y += 8.6;
    const L = hsUmbruch(String(d.kopf).toUpperCase(), 'h', 20, 126, true).slice(0, 2); L.forEach((l, j) => B.t(l.t, 11, y + j * 7.4, 'h', 20, HS_C.weiss)); y += L.length * 7.4 - 1.4; }
  else if(heim){ B.t(('Heimspiel · ' + hsTagLang(heim.d) + (heim.z ? ' · ' + heim.z + ' Uhr' : '')).toUpperCase(), 11, y, 'k', 8.4, HS_C.hell, { ls:.16 }); y += 8.6;
    B.tp((heim.heim + ' - ' + heim.gast).toUpperCase(), 11, y, 'h', 20, HS_C.weiss, 126); y += 6; }
  if(d.vorspann) B.abs(d.vorspann, 11, y, 126, 't', 8.8, HS_C.weiss, { max:2, lh:4.2 });
  else if(!d.kopf && vor) B.t('Vorspiel' + (vor.z ? ' um ' + vor.z + ' Uhr' : '') + ': ' + vor.heim + ' - ' + vor.gast, 11, y, 't', 8.8, HS_C.weiss, { op:.86 });
  B.l(11, 199.6, 137, 199.6, HS_C.weiss, .2); B.t('WESCHNITZTALSTADION', 11, 204, 'k', 6.4, HS_C.weiss, { ls:.18, op:.75 }); B.t('SV 1896 · BSC 1959', 137, 204, 'k', 6.4, HS_C.weiss, { ls:.18, a:'r', op:.75 }); }

function hnInhalt(B, s, i, C){ const d = s.daten || {}, G = hnRahmen(B, i, C, HS_RUBRIK.inhalt);
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || hsHeftMonat(C.heft), kopf:d.kopf || 'In diesem Heft', vorspann:d.vorspann }, { pt:30 }) + 3;
  const E = []; C.S.forEach((p, j) => { if(j === i || ['titel', 'anzeige', 'anzeigen', 'inhalt'].includes(p.typ) || (C.fort[j] != null)) return; const t = hsSeitenTitel(p, C.V[j]); if(t) E.push({ nr:j + 1, t, r:HS_RUBRIK[p.typ] || '' }); });
  const Zt = d.text ? hsTextZeilen(d.text, G.w - 10, 8.6) : [], th = Zt.length ? Math.min(52, Zt.reduce((a, z) => a + z.h + z.vor, 0) + 9) : 0, unten = HN.UNTEN - (th ? th + 4 : 0);
  // Viele Einträge: erst rücken die Zeilen enger, dann stehen sie in zwei Spalten. Die Rubrik fällt in der engen Fassung weg.
  const frei = unten - y, zwei = E.length * 5.6 > frei, je = zwei ? Math.ceil(E.length / 2) : E.length, zh = Math.max(4.6, Math.min(9.8, frei / Math.max(1, je))), eng = zh < 8.4, sw = zwei ? (G.w - 6) / 2 : G.w, y0 = y;
  let n = 0; E.forEach((e, k) => { const sp = zwei && k >= je ? 1 : 0, yy = y0 + (sp ? k - je : k) * zh, x = G.x0 + sp * (sw + 6); if(yy + zh > unten + .05) return;
    if(eng){ B.t(String(e.nr).padStart(2, '0'), x, yy + zh * .68, 'h', zh < 5.4 ? 9.5 : 11.5, HS_C.or); B.tp(e.t, x + 8.5, yy + zh * .66, 'f', zh < 5.4 ? 7.6 : 8.6, HS_C.ink, sw - 8.5); }
    else { B.t(String(e.nr).padStart(2, '0'), x, yy + 4.4, 'h', 15, HS_C.or); B.t(e.r.toUpperCase(), x + 11, yy + 1.2, 'k', 6.2, HS_C.grau, { ls:.14 }); B.tp(e.t, x + 11, yy + 5.2, 'f', 9.6, HS_C.ink, sw - 11); }
    B.l(x, yy + zh - (eng ? .9 : 2.4), x + sw, yy + zh - (eng ? .9 : 2.4), HS_C.lin, .2); n++; });
  y = y0 + Math.min(je, n) * zh;
  if(!E.length) B.hin(G.x0, y, G.w, 34, 'Das Verzeichnis füllt sich, sobald Seiten Überschriften haben');
  if(n < E.length) B.warn.push((E.length - n) + ' Einträge passen nicht mehr ins Verzeichnis.');
  if(th){ const yk = HN.UNTEN - th; B.r(G.x0, yk, G.w, th, HS_C.flaeche); const rest = hsGiessen(B, Zt, [{ x:G.x0 + 5, y:yk + 4.5, w:G.w - 10, h:th - 8 }]);
    if(rest.length) B.warn.push('Der Text ist zu lang: ' + rest.length + ' Zeilen passen nicht mehr.'); } }

// Kasten mit Wappen und Ergebnis, oben und unten in der Schräge angeschnitten
function hnSpielKopf(B, G, y, g, sub){ const I = hsSpielInfo(g), H = 40, m = G.x0 + G.w / 2; B.r(G.x0, y, G.w, H, HS_C.nacht);
  B.p([[G.x0, y + H], [G.x0, y + H - 26 * HN.S - 3], [G.x0 + 26, y + H]], HS_C.or); B.p([[G.x1, y], [G.x1, y + 26 * HN.S + 3], [G.x1 - 26, y]], HS_C.hell);
  B.t(((g.nr ? g.nr + '. Spiel · ' : '') + HS_LIGA[sub] + ' · ' + hsTagLang(g.d) + (g.z ? ' · ' + g.z + ' Uhr' : '')).toUpperCase(), m, y + 6.6, 'k', 6.6, HS_C.hell, { ls:.14, a:'c' });
  const team = (name, cx) => { const k = hsWappenKey(name); if(HS.B[k] && HS.B[k].url) B.b(k, cx - 10, y + 10, 20, 13.6, { fit:'contain' }); else B.t(String(name).replace(/[^A-Za-zÄÖÜ]/g, '').slice(0, 1).toUpperCase(), cx, y + 21.4, 'h', 22, HS_C.weiss, { a:'c', op:.35 });
    const L = hsUmbruch(String(name).toUpperCase(), 'h', 8.6, 40).slice(0, 2); L.forEach((l, j) => B.t(l.t, cx, y + 29.4 + j * 3.6, 'h', 8.6, HS_C.weiss, { a:'c', ls:.02 })); };
  team(g.heim, G.x0 + 23); team(g.gast, G.x1 - 23);
  B.t(I.erg, m, y + 25.4, 'h', 42, HS_C.weiss, { a:'c' });
  if(I.hz) B.t('HALBZEIT ' + I.hz, m, y + 32, 'k', 7, HS_C.hell, { ls:.14, a:'c' });
  return { y:y + H, I }; }

function hnBericht(B, s, i, C, v){ const d = s.daten || {}, g = v.g, G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]), x = G.x0, w = G.w;
  if(!g){ B.hin(x, HN.OBEN, w, 46, 'Das gewählte Spiel gibt es in den Daten nicht mehr'); B.warn.push('Das gewählte Spiel fehlt in den Daten.'); return null; }
  const K = hnSpielKopf(B, G, HN.OBEN - 1, g, v.sub), I = K.I, hatText = !!(d.text || d.kopf || d.vorspann || d.foto); let y = K.y + 5.4;
  if(hatText){
    if(I.tore.length){ B.t('TORE', x, y, 'k', 7, HS_C.or, { ls:.14 }); y = B.abs(hsToreZeile(I), x + 11, y, w - 11, 't', 7.8, HS_C.ink, { lh:3.7, max:4 }) + .3; }
    if(I.rot.length){ B.t('ROT', x, y, 'k', 7, HS_C.or, { ls:.14 }); y = B.abs(I.rot.join('  ·  '), x + 11, y, w - 11, 't', 7.8, HS_C.ink, { lh:3.7, max:2 }) + .3; }
    if(I.tore.length || I.rot.length){ y += .8; B.l(x, y, G.x1, y, HS_C.lin, .22); y += 4.2; } }
  else { B.t('SPIELVERLAUF', x, y + .8, 'k', 8, HS_C.or, { ls:.12 }); y += 5.6;
    if(!I.tore.length && !I.rot.length){ y = B.abs(g.th + g.tg === 0 ? 'Keine Tore.' : 'Zu diesem Spiel liegt kein Verlauf vor.', x, y + 2.6, w, 't', 8.8, HS_C.grau) + 1.6; }
    const zwei = I.tore.length > 9, je = zwei ? Math.ceil(I.tore.length / 2) : I.tore.length, y0 = y, ww = zwei ? (w - 5) / 2 : w;
    I.tore.forEach((t, k) => { const xx = zwei && k >= je ? x + ww + 5 : x, yy = y0 + (zwei && k >= je ? k - je : k) * 7.2;
      B.r(xx, yy, 10, 5.4, t.wir ? HS_C.blau : HS_C.flaeche); B.t(t.min.replace('.', '') + "'", xx + 5, yy + 3.9, 'k', 7.4, t.wir ? HS_C.weiss : HS_C.grau, { a:'c' });
      B.t(t.stand, xx + 13, yy + 4.2, 'h', 10.5, HS_C.ink); B.tp(t.n + (t.zus ? ' (' + t.zus + ')' : ''), xx + 24, yy + 4, t.wir ? 'f' : 't', 8.6, HS_C.ink, ww - 25); B.l(xx, yy + 6.3, xx + ww, yy + 6.3, HS_C.lin, .2); });
    y = y0 + je * 7.2 + 1.6;
    if(I.rot.length){ B.t('ROT', x, y + 2.8, 'k', 7, HS_C.or, { ls:.14 }); y = B.abs(I.rot.join('  ·  '), x + 11, y + 2.8, w - 11, 't', 7.8, HS_C.ink, { lh:3.7, max:2 }) + 1.6; } }
  const zeig = d.zeigen !== 'ohne' && I.elf.length, L = zeig ? I.elf.flatMap(t => hsUmbruch(t, 't', 7.4, w - 8)) : [], hh = zeig ? 8 + L.length * 3.4 : 0;
  const kasten = yk => { B.r(x, yk, w, hh, HS_C.flaeche); B.t((/m(ö|oe)rlenbach/i.test(g.heim) ? g.heim : g.gast).toUpperCase(), x + 4, yk + 4.8, 'k', 6.6, HS_C.blau, { ls:.14 }); L.forEach((l, j) => B.t(l.t, x + 4, yk + 8.8 + j * 3.4, 't', 7.4, HS_C.ink)); };
  if(!hatText){ if(zeig) kasten(y + 3); B.hin(x, y + (zeig ? hh + 8 : 3), w, 22, 'Zum Spiel fehlt noch der Text. Antippen und schreiben.'); B.warn.push('Zum Spiel fehlt noch der Text.'); return null; }
  const o = {}, rest = hnTextTeil(B, G, d, y, HN.UNTEN - (zeig ? hh + 4 : 0), { ohneKopf:!d.kopf && !d.vorspann, ende:o, lv:hnLv(C, s) });
  if(zeig) kasten(rest || o.y == null ? HN.UNTEN - hh : Math.min(HN.UNTEN - hh, o.y + 5));
  return rest; }

function hnTextSeite(B, s, i, C, v){ const d = s.daten || {}, a = s.a ? C.A[s.a] : null, G = hnRahmen(B, i, C, HS_RUBRIK[s.typ] || 'Verein');
  let unten = HN.UNTEN; if(a || (s.a && !a)){ unten = 113; B.l(G.x0, 117, G.x1, 117, HS_C.lin, .22); hnAnzeige(B, a, G.x0, 121, G.w, 73, C); }
  const fort = C.fort[i];
  if(fort != null){ B.t(('Fortsetzung von Seite ' + (fort.von + 1)).toUpperCase(), G.x0, HN.OBEN + 2.6, 'k', 7.2, HS_C.or, { ls:.14 });
    return hnTextTeil(B, G, {}, HN.OBEN + 6.4, unten, { ohneKopf:true, zeilen:fort.zeilen }); }
  if(!hsHatText(s) && !d.dach){ B.hin(G.x0, HN.OBEN, G.w, Math.min(90, unten - HN.OBEN), 'Diese Seite ist noch leer. Antippen und Überschrift, Text und Foto setzen.'); B.warn.push('Die Seite ist noch leer.'); return null; }
  return hnTextTeil(B, G, d, HN.OBEN, unten, { lv:hnLv(C, s) }); }

function hnSpielZeile(B, G, y, g){ const I = hsSpielInfo(g), wir = n => /m(ö|oe)rlenbach/i.test(n), m = G.x0 + G.w / 2;
  B.t(((g.nr ? g.nr + '. Spiel · ' : '') + hsTagKurz(g.d) + hsDat(g.d).getFullYear()).toUpperCase(), G.x0, y + 2.8, 'k', 6.4, HS_C.grau, { ls:.14 });
  B.tp(g.heim.toUpperCase(), m - 9.5, y + 9.2, 'h', 11.5, wir(g.heim) ? HS_C.blau : HS_C.ink, 50, { a:'r' }); B.tp(g.gast.toUpperCase(), m + 9.5, y + 9.2, 'h', 11.5, wir(g.gast) ? HS_C.blau : HS_C.ink, 50);
  B.r(m - 7.8, y + 4.2, 15.6, 6.6, HS_C.nacht); B.t(I.erg, m, y + 9.2, 'h', 11.5, HS_C.weiss, { a:'c' });
  let yy = y + 14.2; if(I.tore.length) yy = B.abs('Tore: ' + hsToreZeile(I), G.x0, yy, G.w, 't', 7.2, HS_C.grau, { lh:3.3, max:3, a:'c' });
  B.l(G.x0, yy + .4, G.x1, yy + .4, HS_C.lin, .2); return yy + 4.4; }
function hnErgebnisse(B, s, i, C, v){ const d = s.daten || {}, L = v.liste || (C.auto.spiele || {})[v.sub] || [], G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]);
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || HS_LIGA[v.sub], kopf:d.kopf || 'Die letzten Spiele', vorspann:d.vorspann }) + 3;
  if(!L.length){ B.hin(G.x0, y, G.w, 40, 'Seit dem letzten Heft gibt es noch keine Ergebnisse'); return null; }
  let n = 0; for(const g of L){ if(y > 172) break; y = hnSpielZeile(B, G, y, g); n++; }
  if(n < L.length) B.warn.push((L.length - n) + ' Spiele passen nicht mehr auf die Seite.');
  if(d.text && y < 172) return hnTextTeil(B, G, { text:d.text }, y + 1.6, HN.UNTEN, { ohneKopf:true }); return null; }
function hnTerminZeile(B, G, y, tag, titel, unter, opt){ const x = hsDat(tag), X = G.x0; opt = opt || {};
  B.r(X, y, 13, 11.4, opt.heim ? HS_C.blau : HS_C.flaeche); B.t(String(x.getDate()).padStart(2, '0'), X + 6.5, y + 6.7, 'h', 13.5, opt.heim ? HS_C.weiss : HS_C.blau, { a:'c' });
  B.t(HS_MON[x.getMonth()].slice(0, 3).toUpperCase(), X + 6.5, y + 9.9, 'k', 5.6, opt.heim ? HS_C.weiss : HS_C.grau, { ls:.14, a:'c' });
  B.tp(titel, X + 16.5, y + 5, 'f', 9.6, HS_C.ink, G.w - 16.5); B.tp(unter, X + 16.5, y + 9.2, 't', 7.6, HS_C.grau, G.w - 16.5); return y + 13.8; }
function hnVorschau(B, s, i, C, v){ const d = s.daten || {}, N = (C.auto.naechste || []).filter(g => g.sub === v.sub), G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]);
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || HS_LIGA[v.sub], kopf:d.kopf || 'Die nächsten Spiele', vorspann:d.vorspann }) + 3;
  if(!N.length) B.hin(G.x0, y, G.w, 32, 'Es sind noch keine weiteren Spiele angesetzt');
  N.slice(0, d.text ? 5 : 10).forEach(g => { y = hnTerminZeile(B, G, y, g.d, g.heim + ' - ' + g.gast, HS_TAG[hsDat(g.d).getDay()] + (g.z ? ', ' + g.z + ' Uhr' : '') + ' · ' + (g.wh ? 'Heimspiel im Weschnitztalstadion' : 'auswärts'), { heim:g.wh }); });
  if(d.text) return hnTextTeil(B, G, { text:d.text }, y + 2.4, HN.UNTEN, { ohneKopf:true }); return null; }

function hnTabelle(B, s, i, C){ const d = s.daten || {}, T = C.auto.tabelle || {}, subs = (d.welche && d.welche !== 'beide' ? [d.welche] : ['A', 'D2']).filter(k => (T[k] || []).length), G = hnRahmen(B, i, C, HS_RUBRIK.tabelle), X = G.x0;
  let y = HN.OBEN; if(!subs.length){ B.hin(X, y, G.w, 46, 'Es liegt noch keine Tabelle vor'); B.warn.push('Es liegt noch keine Tabelle vor.'); return; }
  const zeilen = subs.reduce((a, k) => a + T[k].length, 0), frei = HN.UNTEN - HN.OBEN - subs.length * 15 - (subs.length - 1) * 5 - (d.text ? 16 : 0), zh = Math.max(3.9, Math.min(6.4, frei / Math.max(1, zeilen))), pt = zh < 4.6 ? 7.2 : 8.2;
  const SP = [['SP', 78], ['S', 85], ['U', 91.5], ['N', 98], ['TORE', 109.5], ['DIFF', 116.5], ['PKT', 122]];
  subs.forEach((k, n) => { B.t(HS_LIGA[k].toUpperCase(), X, y + 6.6, 'h', 18, HS_C.ink); if(C.auto.tabelle_stand) B.t(('Stand ' + hsDatum(C.auto.tabelle_stand)).toUpperCase(), G.x1, y + 6.6, 'k', 6.2, HS_C.grau, { ls:.14, a:'r' });
    y += 11.4; B.t('PL', X + 3.6, y, 'k', 5.8, HS_C.grau, { ls:.12, a:'c' }); B.t('VEREIN', X + 8.4, y, 'k', 5.8, HS_C.grau, { ls:.12 }); SP.forEach(c => B.t(c[0], X + c[1], y, 'k', 5.8, HS_C.grau, { ls:.12, a:'r' })); y += 1.6;
    T[k].forEach((z, j) => { const wir = z.wir, c = wir ? HS_C.weiss : HS_C.ink; if(wir) B.r(X, y, G.w, zh, HS_C.blau); else if(j % 2 === 0) B.r(X, y, G.w, zh, HS_C.flaeche);
      const yb = y + zh * .72; B.t(String(z.pl), X + 3.6, yb, 'h', pt + .8, wir ? HS_C.weiss : HS_C.blau, { a:'c' }); B.tp(z.club, X + 8.4, yb, wir ? 'f' : 't', pt, c, 61);
      [z.sp, z.s, z.u, z.n, z.t + ':' + z.gt, (z.t - z.gt > 0 ? '+' : '') + (z.t - z.gt)].forEach((t, q) => B.t(String(t), X + SP[q][1], yb, 't', pt - .2, c, { a:'r' })); B.t(String(z.pkt), X + 122, yb, 'h', pt + .8, c, { a:'r' }); y += zh; });
    y += n < subs.length - 1 ? 7 : 3; });
  if(d.text) B.abs(d.text, X, y + 3.4, G.w, 't', 7.8, HS_C.grau, { lh:3.7, max:4 }); }

function hnTermine(B, s, i, C){ const d = s.daten || {}, weg = new Set(d.weg || []), G = hnRahmen(B, i, C, HS_RUBRIK.termine);
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || 'Was ansteht', kopf:d.kopf || 'Termine', vorspann:d.vorspann }) + 3;
  const L = (C.auto.naechste || []).filter(g => g.wh).slice(0, 6).map(g => ({ d:g.d, t:g.heim + ' - ' + g.gast, u:HS_TAG[hsDat(g.d).getDay()] + (g.z ? ', ' + g.z + ' Uhr' : '') + ' · ' + HS_LIGA[g.sub] + ' · Weschnitztalstadion', heim:true }))
    .concat((C.auto.termine || []).filter(e => !weg.has(e.id)).map(e => ({ d:e.d, t:e.titel, u:[HS_TAG[hsDat(e.d).getDay()] + (e.z ? ', ' + e.z + (e.zb ? ' bis ' + e.zb : '') + ' Uhr' : ''), e.ende && e.ende !== e.d ? 'bis ' + hsTagKurz(e.ende) : '', e.ort].filter(Boolean).join(' · ') })))
    .concat((d.extra || []).filter(e => e && hsDat(e.d) && e.t).map(e => ({ d:e.d, t:e.t, u:e.u || HS_TAG[hsDat(e.d).getDay()] })))
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  if(!L.length){ B.hin(G.x0, y, G.w, 40, 'Für die nächsten Wochen steht noch nichts im Kalender'); return; }
  let n = 0; for(const e of L){ if(y > 181) break; y = hnTerminZeile(B, G, y, e.d, e.t, e.u, { heim:e.heim }); n++; }
  if(n < L.length) B.warn.push((L.length - n) + ' Termine passen nicht mehr auf die Seite.'); }

function hnTraining(B, s, i, C){ const d = Object.keys(s.daten || {}).length ? s.daten : ((C.auto.vorlage || {}).training || {}), Z = (d.zeilen || []).filter(z => z && z.m), G = hnRahmen(B, i, C, HS_RUBRIK.training), X0 = G.x0;
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || 'Komm vorbei', kopf:d.kopf || 'Trainingszeiten', vorspann:d.vorspann }) + 4;
  if(!Z.length){ B.hin(X0, y, G.w, 46, 'Die Trainingszeiten sind noch nicht eingetragen'); B.warn.push('Die Trainingszeiten fehlen.'); return; }
  const X = [0, 31, 70, 95], Wd = [29, 37, 23, 28]; ['MANNSCHAFT', 'ZEITEN', 'ORT', 'TRAINER'].forEach((t, k) => B.t(t, X0 + X[k] + (k ? 0 : 2), y, 'k', 5.8, HS_C.grau, { ls:.12 })); y += 1.8;
  const pt = Z.length > 16 ? 6.8 : 7.6, lh = pt * HS_MM * 1.28; let n = 0;
  for(const z of Z){ const L = [z.m, z.z, z.o, z.t].map((t, k) => hsUmbruch(String(t || '').replace(/\s*\n\s*/g, ' · '), k ? 't' : 'f', pt, Wd[k] - (k ? 0 : 2))), hh = Math.max(1, ...L.map(l => l.length)) * lh + 2.6;
    if(y + hh > HN.UNTEN){ B.warn.push((Z.length - n) + ' Zeilen der Trainingszeiten passen nicht mehr auf die Seite.'); break; }
    if(n % 2 === 0) B.r(X0, y, G.w, hh, HS_C.flaeche); L.forEach((l, k) => l.forEach((q, j) => B.t(q.t, X0 + X[k] + (k ? 0 : 2), y + 1.1 + lh * .8 + j * lh, k ? 't' : 'f', pt, k ? HS_C.ink : HS_C.blau))); y += hh; n++; }
  if(d.text && y < 180) B.abs(d.text, X0, y + 5.4, G.w, 't', 7.8, HS_C.grau, { lh:3.7, max:4 }); }

function hnImpressum(B, s, i, C){ const d = Object.keys(s.daten || {}).length ? s.daten : ((C.auto.vorlage || {}).impressum || {}), G = hnRahmen(B, i, C, HS_RUBRIK.impressum), X = G.x0;
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || 'Doppelpass', kopf:d.kopf || 'Impressum' }) + 3;
  const P = Object.values(C.A).map(a => shpKurz(a.firma)).sort((a, b) => a.localeCompare(b, 'de')), ptP = P.length > 30 ? 6.8 : 7.6, lhP = ptP * HS_MM * 1.42, je = Math.ceil(P.length / 2), hP = P.length ? 12 + je * lhP + 3 : 0;
  const unten = 170 - (hP ? hP + 5 : 0);
  if(d.text){ const rest = hsGiessen(B, hsTextZeilen(d.text, G.w, 8.6), [{ x:X, y, w:G.w, h:unten - y }]); if(rest.length) B.warn.push('Der Text ist zu lang: ' + rest.length + ' Zeilen passen nicht mehr.'); }
  else { B.hin(X, y, G.w, 44, 'Der Text fürs Impressum fehlt noch'); B.warn.push('Der Text fürs Impressum fehlt.'); }
  if(P.length){ const yk = 170 - hP; B.r(X, yk, G.w, hP, HS_C.flaeche); B.t('UNSERE PARTNER IN DIESEM HEFT', X + 4.5, yk + 6.4, 'k', 6.8, HS_C.blau, { ls:.14 });
    P.forEach((n, j) => B.tp(n, X + 4.5 + (j >= je ? (G.w - 9) / 2 + 3 : 0), yk + 12 + (j >= je ? j - je : j) * lhP, 't', ptP, HS_C.ink, (G.w - 9) / 2 - 2)); }
  B.b('wappen', X, 174, 36, 20.5, { fit:'contain' }); B.abs('Der SV/BSC dankt allen Partnern. Wer sie bei der nächsten Entscheidung berücksichtigt, hilft dem Verein.', X + 41, 181.5, G.w - 41, 'i', 8, HS_C.grau, { lh:3.9, max:3 }); }

function hnAnzeigenSeite(B, s, i, C){ const a = s.a ? C.A[s.a] : null, b = s.b ? C.A[s.b] : null;
  if(s.typ === 'anzeige'){ if(!a){ B.hin(8, 8, 132, 194, 'Für diese Seite ist noch keine Anzeige gewählt'); B.warn.push('Für die Seite ist noch keine Anzeige gewählt.'); } else hnAnzeige(B, a, 7, 7, 134, 196, C); return; }
  hnAnzeige(B, a, 8, 9, 132, 91, C); B.l(22, 105, 126, 105, HS_C.lin, .22); hnAnzeige(B, b, 8, 110, 132, 91, C);
  if(!a && !b) B.warn.push('Auf der Seite steht noch keine Anzeige.'); }

/* ---------- Das ganze Heft im neuen Design: derselbe Ablauf wie hsHeft, nur mit den Seiten für A5 ---------- */
// Ein Durchlauf über alle Seiten. voll: Seiten, deren Text nicht passt und hinter denen keine leere Seite derselben Sorte steht.
function hnLauf(C){ let belegt = new Set(), out = [], voll = [];
  for(let runde = 0; runde < 4; runde++){ C.V = hsVerteilen(C.S, C.auto, belegt); C.fort = {}; out = []; voll = []; const neu = new Set();
    C.S.forEach((s, i) => { const B = hsBlatt(), v = C.V[i]; let rest = null;
      try{
        if(s.typ === 'titel') hnTitel(B, s, i, C); else if(s.typ === 'inhalt') hnInhalt(B, s, i, C); else if(s.typ === 'tabelle') hnTabelle(B, s, i, C); else if(s.typ === 'termine') hnTermine(B, s, i, C);
        else if(s.typ === 'training') hnTraining(B, s, i, C); else if(s.typ === 'impressum') hnImpressum(B, s, i, C); else if(s.typ === 'anzeige' || s.typ === 'anzeigen') hnAnzeigenSeite(B, s, i, C);
        else if(C.fort[i] != null) rest = hnTextSeite(B, s, i, C, v);
        else if(v && v.art === 'bericht') rest = hnBericht(B, s, i, C, v); else if(v && v.art === 'ergebnisse') rest = hnErgebnisse(B, s, i, C, v); else if(v && v.art === 'vorschau') rest = hnVorschau(B, s, i, C, v);
        else rest = hnTextSeite(B, s, i, C, v);
      }catch(e){ B.o.length = 0; B.hin(11, 20, 123, 46, 'Diese Seite ließ sich nicht setzen'); B.warn.push('Die Seite ließ sich nicht setzen: ' + (e && e.message || e)); }
      if(rest && rest.length){ const n = C.S[i + 1];
        if(n && n.typ === s.typ && !hsHatText(n) && !(n.daten || {}).art){ C.fort[i + 1] = { von:C.fort[i] != null ? C.fort[i].von : i, zeilen:rest }; neu.add(i + 1); }
        else { voll.push({ i, n:rest.length, fort:C.fort[i] != null }); B.warn.push('Der Text ist zu lang: ' + rest.length + ' Zeilen passen nicht mehr.'); } }
      out.push({ o:B.o, warn:B.warn }); });
    if(neu.size === belegt.size && [...neu].every(x => belegt.has(x))) break; belegt = neu; }
  return { out, voll }; }
// A5 fasst je Seite etwa halb so viel Text wie A4. Damit kein Satz verloren geht, bekommt ein Text, der nicht passt, von selbst eine Seite „Fortsetzung“ dahinter.
// Fehlen nur wenige Zeilen (HN.KNAPP), wird der Beitrag zuerst eingepasst: das Foto etwas kleiner, dann die Schrift (HN.STUFE). So entstehen keine fast leeren Seiten.
// C.plus nennt danach, wie viele Seiten dazugekommen sind. Der Plan des Hefts wird dabei nicht geändert.
function hnHeft(C){ C.auto = C.auto || {}; C.eng = new Map(); HN.zc.clear(); let S = C.S.slice(), R = null, plus = 0;
  for(let lauf = 0; lauf < 80; lauf++){ C.S = S; R = hnLauf(C); if(!R.voll.length || plus >= 40) break;
    R.voll.slice().reverse().forEach(v => { const s = S[v.i], lv = C.eng.get(s);
      if(!v.fort && lv !== 'x' && (lv || 0) < HN.STUFE.length - 1 && v.n <= HN.KNAPP) C.eng.set(s, (lv || 0) + 1);
      else { if(!v.fort) C.eng.set(s, 'x'); S.splice(v.i + 1, 0, { typ:s.typ, daten:{}, selbst:true }); plus++; } }); }
  C.plus = plus; C.eingepasst = [...C.eng.values()].filter(v => typeof v === 'number' && v > 0).length; return R.out; }

/* ---------- Design wählen, Bildauflösung, Dialog ---------- */
// Setzt das Heft im gewünschten Design und ruft fn(Seiten) auf. Danach steht alles wieder im bisherigen Design (Vorschau zum Bearbeiten).
async function hnMitDesign(design, fn){ const alt = { W:HS.W, H:HS.H };
  try{ let P; if(design === 'neu'){ HS.W = HN.W; HS.H = HN.H; P = hnSetzen(); } else P = hvSetzen();
    return await fn(P); }
  finally{ HS.W = alt.W; HS.H = alt.H; } }
function hnSetzen(){ const A = {}; (HV.d.anzeigen || []).forEach(a => { A[a.id] = a; }); HN.C = { heft:HV.d.heft, S:hvSeiten(), A, auto:HV.auto }; HN.P = hnHeft(HN.C); return HN.P; }
// Was vor dem Druck noch offen ist, je Design. Das bisherige Design nimmt die Liste der Vorschau.
function hnHinweisListe(design){ if(design !== 'neu') return { n:HV.d.seiten.length, plus:0, L:hvHinweisListe() };
  const P = hnSetzen(), n = P.length, plus = HN.C.plus || 0, L = [];
  if(plus) L.push({ i:null, t:`Im neuen Design hat das Heft ${n} Seiten statt ${n - plus}. A5 fasst je Seite weniger Text, lange Texte laufen deshalb auf ${plus === 1 ? 'einer eigenen Seite' : plus + ' eigenen Seiten'} weiter.` });
  P.forEach((p, i) => p.warn.forEach(w => L.push({ i, t:w })));
  if(n % 4) L.push({ i:null, t:`Das Heft hat ${n} Seiten. Zur vollen Lage ${(4 - n % 4) === 1 ? 'fehlt 1 Seite' : 'fehlen ' + (4 - n % 4) + ' Seiten'}.` });
