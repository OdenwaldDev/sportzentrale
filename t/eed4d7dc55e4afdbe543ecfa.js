  const alt = { W:HS.W, H:HS.H }; try{ HS.W = HN.W; HS.H = HN.H; HNA.P = hnSetzen(); } finally{ HS.W = alt.W; HS.H = alt.H; }
  HNA.S = HN.C.S; HNA.i = 0; const H = hnHinweisListe('neu'), n = HNA.P.length, L = H.L;
  hnAZu(); HNA.zurueck = von;
  const O = document.createElement('div'); O.id = 'hnAns'; O.className = 'hn-ans'; O.setAttribute('role', 'dialog'); O.setAttribute('aria-modal', 'true'); O.setAttribute('aria-labelledby', 'hnAT');
  O.innerHTML = `<div class="hn-a-kopf"><div><h2 id="hnAT">Neues Design</h2><p>DIN A5 · ${n} Seiten · so liegt das Heft aufgeschlagen. Ein Tipp auf eine Seite öffnet sie im Plan.</p></div>
      <div class="hn-a-akt"><button type="button" class="btn" id="hnADruck">Druckdatei</button><button type="button" class="hn-a-x" id="hnAZu" aria-label="Schließen">✕</button></div></div>
    <div class="hn-a-buehne"><button type="button" class="hn-a-nav" id="hnAVor" aria-label="Zurückblättern">‹</button><div class="hn-a-buch" id="hnABuch"></div><button type="button" class="hn-a-nav" id="hnAWeiter" aria-label="Weiterblättern">›</button></div>
    <div class="hn-a-wo" id="hnAWo" aria-live="polite"></div>
    <div class="hn-a-leiste" role="group" aria-label="Seiten">${HNA.P.map((p, i) => `<button type="button" class="hn-a-ch${p.warn.length ? ' hin' : ''}${HNA.S[i] && HNA.S[i].selbst ? ' neu' : ''}" data-hna="${i}" aria-label="Zu Seite ${i + 1}">${i + 1}</button>`).join('')}</div>
    ${(H.info || []).length || L.length ? `<details class="hn-a-hinw"${L.length ? ' open' : ''}><summary>${L.length ? (L.length === 1 ? 'Ein Punkt ist offen' : L.length + ' Punkte sind offen') : 'Was das neue Design geändert hat'}</summary>${hnHinweisHtml(H)}</details>` : ''}`;
  document.body.appendChild(O); document.documentElement.classList.add('hn-a-offen');
  O.querySelector('#hnAZu').onclick = hnAZu; O.querySelector('#hnAVor').onclick = () => hnABlaettern(-1); O.querySelector('#hnAWeiter').onclick = () => hnABlaettern(1);
  O.querySelector('#hnADruck').onclick = () => { hnAZu(); if(!document.querySelector('#modal input[name=hnDes]')) hvDruckDialog(); const r = document.querySelector('#modal input[name=hnDes][value=neu]'); if(r){ r.checked = true; r.dispatchEvent(new Event('change')); } };
  O.querySelectorAll('[data-hna]').forEach(b => b.onclick = () => { HNA.i = +b.dataset.hna; hnAZeichnen(); });
  let px = null; const buch = O.querySelector('#hnABuch'); buch.addEventListener('pointerdown', e => { px = e.clientX; }); buch.addEventListener('pointerup', e => { if(px != null && Math.abs(e.clientX - px) > 50) hnABlaettern(e.clientX < px ? 1 : -1); px = null; });
  HNA.taste = e => { if(!document.getElementById('hnAns')) return; if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); hnAZu(); } else if(e.key === 'ArrowRight'){ e.preventDefault(); hnABlaettern(1); } else if(e.key === 'ArrowLeft'){ e.preventDefault(); hnABlaettern(-1); }
    else if(e.key === 'Tab'){ const f = [...O.querySelectorAll('button:not([disabled]), summary')].filter(x => x.offsetParent !== null); if(!f.length) return; const a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } } };
  document.addEventListener('keydown', HNA.taste, true);
  hnAZeichnen(); O.querySelector('#hnAZu').focus(); }
// Knopf „Neues Design ansehen“ im Kopf des Hefts, auch in der Leseansicht
if(typeof hvMalen === 'function'){ const _m = hvMalen; hvMalen = function(B){ const r = _m.apply(this, arguments);
  try{ if(HV.d && HV.d.seiten.length && !B.querySelector('#hnSichtB')){ const d = B.querySelector('#hvDruck'), akt = B.querySelector('.hv-kopf .sh-akt'), h = '<button type="button" class="btn ghost" id="hnSichtB">Neues Design ansehen</button>';
      if(d) d.insertAdjacentHTML('afterend', h); else if(akt) akt.insertAdjacentHTML('beforeend', h);
      const k = B.querySelector('#hnSichtB'); if(k) k.onclick = () => (typeof hvVerlassen === 'function' ? hvVerlassen() : Promise.resolve(true)).then(ok => { if(ok) hnAnsicht(); }); } }catch(e){}
  return r; }; }

(function(){var s=document.createElement('style');s.textContent=".hn-wahl{display:grid;gap:8px;margin:12px 0 6px;}\n.hn-wahl label{display:flex;gap:12px;align-items:flex-start;min-height:48px;padding:11px 12px;border:1.5px solid var(--line,#d9dee8);border-radius:12px;cursor:pointer;background:var(--card,#fff);}\n.hn-wahl label:has(input:checked){border-color:var(--brand,#263d8f);background:color-mix(in srgb,var(--brand,#263d8f) 7%,var(--card,#fff));}\n.hn-wahl label:has(input:focus-visible){outline:2px solid var(--brand,#263d8f);outline-offset:2px;}\n.hn-wahl input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:var(--brand,#263d8f);}\n.hn-wahl b{display:block;font-size:14.5px;color:var(--ink);}\n.hn-wahl small{display:block;font-size:12.5px;color:var(--ink2);line-height:1.4;}\n.hn-wahl span{display:block;min-width:0;}\n.hn-sehen{margin:2px 0 6px;}\n.hn-info{color:var(--ink2);}\n/* Neues Design ansehen (0.99.196): eigenes Blatt über der App, über den Dialogen (.overlay hat 60) */\nhtml.hn-a-offen{overflow:hidden;}\n.hn-ans,.hn-ans *{box-sizing:border-box;}\n.hn-ans{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;gap:10px;overflow:auto;overscroll-behavior:contain;\n  padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));\n  background:var(--hn-a-grund,#0b1020);color:var(--hn-a-text,#eef1f7);}\n.hn-a-kopf{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;max-width:1180px;width:100%;margin:0 auto;}\n.hn-a-kopf h2{margin:0;font-size:22px;letter-spacing:-.02em;}\n.hn-a-kopf p{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:var(--hn-a-leise,#b9c2d6);max-width:60ch;}\n.hn-a-akt{display:flex;gap:8px;align-items:center;flex:none;}\n.hn-a-x{width:44px;height:44px;border:0;border-radius:12px;background:rgba(148,163,196,.16);color:inherit;font-size:18px;cursor:pointer;}\n.hn-a-x:focus-visible,.hn-a-nav:focus-visible,.hn-a-ch:focus-visible,.hn-a-blatt:focus-visible{outline:3px solid #5b9bff;outline-offset:2px;}\n.hn-a-buehne{display:flex;align-items:center;gap:8px;max-width:1180px;width:100%;margin:0 auto;}\n.hn-a-nav{flex:none;width:44px;height:64px;border:0;border-radius:12px;background:rgba(148,163,196,.14);color:inherit;font-size:28px;cursor:pointer;}\n.hn-a-nav:disabled{opacity:.3;cursor:default;}\n.hn-a-buch{flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr;max-width:min(1040px,calc((100dvh - 250px) * 1.41));margin:0 auto;touch-action:pan-y;}\n.hn-a-buch.einzel{grid-template-columns:1fr;max-width:min(520px,calc((100dvh - 230px) * .705));}\n.hn-a-seite{margin:0;min-width:0;display:flex;flex-direction:column;gap:6px;}\n.hn-a-seite.leer{visibility:hidden;}\n.hn-a-blatt{position:relative;display:block;width:100%;padding:0;border:0;background:#fff;aspect-ratio:148/210;cursor:pointer;overflow:hidden;}\n.hn-a-blatt:disabled{cursor:default;}\n.hn-a-blatt svg{display:block;width:100%;height:100%;}\n.hn-a-seite.li .hn-a-blatt::after,.hn-a-seite.re .hn-a-blatt::after{content:\"\";position:absolute;top:0;bottom:0;width:5%;pointer-events:none;}\n.hn-a-seite.li .hn-a-blatt::after{right:0;background:linear-gradient(to right,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hn-a-buch:not(.einzel) .hn-a-seite.re .hn-a-blatt::after{left:0;background:linear-gradient(to left,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hn-a-seite figcaption{font-size:12.5px;line-height:1.35;color:var(--hn-a-leise,#b9c2d6);}\n.hn-a-seite figcaption b{color:inherit;font-variant-numeric:tabular-nums;margin-right:4px;}\n.hn-a-was,.hn-a-hin{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11.5px;background:rgba(148,163,196,.18);}\n.hn-a-hin{background:rgba(229,112,41,.22);color:#ffc9a6;}\n.hn-a-wo{text-align:center;font-size:13px;color:var(--hn-a-leise,#b9c2d6);font-variant-numeric:tabular-nums;}\n.hn-a-leiste{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:1180px;margin:0 auto;}\n.hn-a-ch{min-width:36px;height:36px;padding:0 6px;border:1px solid rgba(148,163,196,.28);border-radius:9px;background:transparent;color:inherit;font-size:12.5px;font-variant-numeric:tabular-nums;cursor:pointer;}\n.hn-a-ch.neu{border-style:dashed;}\n.hn-a-ch.hin{border-color:#e57029;}\n.hn-a-ch.on{background:#263d8f;border-color:#263d8f;color:#fff;}\n.hn-a-hinw{max-width:760px;width:100%;margin:0 auto;padding:10px 14px;border-radius:12px;background:rgba(148,163,196,.1);font-size:13.5px;}\n.hn-a-hinw summary{cursor:pointer;font-weight:600;min-height:28px;}\n.hn-a-hinw .note,.hn-a-hinw li{color:var(--hn-a-text,#eef1f7);}\n@media (hover:hover) and (pointer:fine){.hn-a-ch:hover{border-color:#5b9bff;}.hn-a-nav:not(:disabled):hover{background:rgba(148,163,196,.24);}}\n@media (max-width:560px){.hn-a-kopf{flex-wrap:wrap;}.hn-a-nav{width:36px;height:52px;font-size:22px;}.hn-a-kopf h2{font-size:19px;}}\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.199 · Vorstand zeichnet per Link gegen (282_vorstand_gegenzeichnen.sql, gegenzeichnen.html)
   Albert, 04.12.2026: „Partner unterschreibt > Vertrag kommt automatisch zurück > geht an unseren Vorstand (per Mail) > kommt unterschrieben
   zurück > wird abgelegt > Meldung „Vertrag vollständig“.“ Zum Weg des Vorstands: „Beides“, also Link per Mail und weiter Papier (200).
   Diese Datei hängt sich an den Reiter „Verträge“ (svm123.js, vtZeigen): oben die Liste, wer für den Verein unterschreibt (pflegt der Admin),
   an jedem wartenden Vertrag der Stand der Links mit „An den Vorstand schicken“. Verschickt wird vom Server (partner-deck), nie aus dem Browser.
   ===================================================================== */
const G143 = { d:null, laden:null, liste:null, listeLaden:null };
const g143E = s => svEsc(s == null ? '' : String(s));
function g143Laden(neu){
  if(neu){ G143.laden = null; G143.listeLaden = null; }
  if(!G143.laden) G143.laden = svtRpc('partner_gegen_uebersicht').then(d => { G143.d = d; return d; }).catch(e => { G143.laden = null; throw e; });
  if(!G143.listeLaden) G143.listeLaden = svtRpc('partner_gegenzeichner_laden').then(d => { G143.liste = d; return d; }).catch(e => { G143.listeLaden = null; throw e; });
  return Promise.all([G143.laden, G143.listeLaden]);
}
function g143Uhr(iso){ if(!iso) return ''; const d = new Date(iso); return isNaN(+d) ? '' : d.toLocaleString('de-DE', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) + ' Uhr'; }

// Stand je Person: ✓ unterschrieben, geöffnet, Mail raus, Mail fehlgeschlagen
function g143LinkZeile(l){
  const st = l.erledigt_am ? `<b class="g143-ok">${SVI('check')} unterschrieben am ${g143E(g143Uhr(l.erledigt_am))}</b>`
    : !l.offen ? '<span class="vt-leer">Link gilt nicht mehr</span>'
    : l.geoeffnet_am ? `geöffnet am ${g143E(g143Uhr(l.geoeffnet_am))}`
    : l.mail_ok ? `Mail raus, noch nicht geöffnet`
    : l.mail_fehler ? `<b class="vt-warn">Mail ging nicht raus: ${g143E(l.mail_fehler)}</b>` : 'Mail wird verschickt';
  return `<li><span>${g143E(l.name)} <small>(${g143E(l.funktion)})</small></span><span>${st}</span></li>`;
}
function g143Box(v){
  const D = G143.d; if(!D || !VT.d) return '';
  const L = (D.vertraege || {})[v.id] || [], fertig = L.filter(l => l.erledigt_am).length, pflegen = !!VT.d.pflegen;
  const knopf = pflegen ? `<button type="button" class="btn ghost sm" data-g143senden="${g143E(v.id)}">${L.length ? 'Erneut an den Vorstand schicken' : 'An den Vorstand schicken'}</button>` : '';
  if(!L.length && !D.personen) return `<div class="g143-box"><b>Per Link an den Vorstand</b><p class="note">Sobald der Admin unter „Wer unterschreibt für den Verein“ Namen und Mail-Adressen einträgt, geht ein Vertrag nach der Unterschrift der Firma mit deiner Freigabe an den Vorstand. Bis dahin bleibt der Weg über Papier.</p></div>`;
  return `<div class="g143-box"><b>Per Link an den Vorstand</b>
    <p class="note">${L.length ? `${fertig} von ${D.noetig} Unterschriften da. ` : 'Noch nicht verschickt. '}Unterschreibt der Vorstand per Link, ist der Vertrag danach von selbst geschlossen, abgelegt und an die Firma geschickt.</p>
    ${L.length ? `<ul class="g143-l">${L.map(g143LinkZeile).join('')}</ul>` : ''}${knopf}</div>`;
}

// Liste der Personen, die für den Verein unterschreiben
function g143ListeHtml(){
  const G = G143.liste; if(!G) return '';
  const L = (G.liste || []).filter(x => x.aktiv);
  return `<div class="card g143-wer"><div class="vt-kopf"><div><h3 class="trh">Wer unterschreibt für den Verein</h3>
      <p class="note">${g143E(typeof vtRegelSatz === 'function' ? vtRegelSatz() : '')} Wer hier steht, bekommt einen Vertrag nach der Unterschrift der Firma und deiner Freigabe per Mail mit einem eigenen Link zum Gegenzeichnen.</p></div>
      ${G.pflegen ? `<button type="button" class="btn ghost" id="g143Bearb">${L.length ? 'Ändern' : 'Eintragen'}</button>` : ''}</div>
    ${L.length ? `<ul class="g143-l">${L.map(x => `<li><span>${g143E(x.name)} <small>(${g143E(x.funktion)})</small></span><span>${g143E(x.email)}${x.vorsitz ? ' · Vorsitz' : ''}</span></li>`).join('')}</ul>`
      : '<p class="vt-leer">Noch niemand eingetragen. Bis dahin geht nichts an den Vorstand, der Weg über Papier bleibt.</p>'}</div>`;
}
function g143Bearbeiten(fertig){
  const G = G143.liste || { liste:[] }, vor = (typeof vtVorstand === 'function' ? vtVorstand() : []);
  let L = (G.liste || []).filter(x => x.aktiv).map(x => Object.assign({}, x));
  if(!L.length) L = vor.map(x => ({ name:x.name, funktion:x.funktion, email:'', vorsitz:/vorsitz/i.test(x.funktion) }));
  if(!L.length) L = [{ name:'', funktion:'', email:'', vorsitz:false }];
  const zeile = (x, i) => `<div class="g143-z" data-i="${i}"><label>Name<input data-k="name" maxlength="80" value="${g143E(x.name)}" autocomplete="off"></label>
      <label>Funktion<input data-k="funktion" maxlength="80" value="${g143E(x.funktion)}" autocomplete="off"></label>
      <label class="g143-m">Mail-Adresse<input data-k="email" type="email" inputmode="email" maxlength="120" value="${g143E(x.email)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div class="g143-zf"><label class="svt-cb"><input type="checkbox" data-k="vorsitz"${x.vorsitz ? ' checked' : ''}><span>Vorsitz</span></label><button type="button" class="vt-link" data-weg="${i}">Entfernen</button></div></div>`;
  const M = svModal(`<div class="vt-sheet"><h2>Wer unterschreibt für den Verein</h2>
    <p class="msub">Laut Vereinsdaten: ${g143E(G.vorstand || 'kein Vorstand eingetragen')}. „Vorsitz“ heißt Erster oder stellvertretender Vorsitzender. Die Mail-Adressen nutzt die App nur für die Links zum Gegenzeichnen.</p>
    <div class="svt-form" id="g143Z"></div><button type="button" class="vt-link" id="g143Plus">Person hinzufügen</button>
    <p class="vt-hin" id="g143Msg"></p><div class="btnrow"><button type="button" class="btn" id="g143Ok">Speichern</button></div></div>`);
  const Z = M.querySelector('#g143Z');
  const lesen = () => Z.querySelectorAll('.g143-z').forEach(z => { const x = L[+z.dataset.i]; z.querySelectorAll('[data-k]').forEach(f => { x[f.dataset.k] = f.type === 'checkbox' ? f.checked : f.value; }); });
  const malen = () => { Z.innerHTML = L.map(zeile).join(''); Z.querySelectorAll('[data-weg]').forEach(b => b.onclick = () => { lesen(); L.splice(+b.dataset.weg, 1); malen(); }); };
  malen();
  M.querySelector('#g143Plus').onclick = () => { lesen(); if(L.length < 8){ L.push({ name:'', funktion:'', email:'', vorsitz:false }); malen(); } };
  const ok = M.querySelector('#g143Ok');
  ok.onclick = async () => { lesen(); ok.disabled = true; M.querySelector('#g143Msg').textContent = '';
    try{ G143.liste = await svtRpc('partner_gegenzeichner_setzen', { p: L.filter(x => String(x.name).trim() || String(x.email).trim()).map(x => ({ id:x.id || null, name:x.name, funktion:x.funktion, email:x.email, vorsitz:!!x.vorsitz, aktiv:true })) });
      closeOverlay(); kToast('✓ Gespeichert'); G143.laden = null; fertig(); }
    catch(e){ ok.disabled = false; M.querySelector('#g143Msg').textContent = String((e && e.message) || e); } };
}

// An vtZeigen hängen: nach dem Zeichnen die Liste oben und je wartendem Vertrag den Kasten einsetzen
(function(){
  if(typeof vtZeigen !== 'function' || window._g143) return; window._g143 = true;
  const alt = vtZeigen;
  vtZeigen = function(B){
    alt(B);
    if(!B || !VT.d) return;
    const einsetzen = () => {
      if(!B.isConnected || !B.querySelector('.vt')) return;
      const k = B.querySelector('.vt'), w = B.querySelector('.g143-wer'); if(w) w.remove();
      if(G143.liste){ k.insertAdjacentHTML('beforebegin', g143ListeHtml()); const e = B.querySelector('#g143Bearb'); if(e) e.onclick = () => g143Bearbeiten(() => g143Laden(true).then(einsetzen).catch(svtErr)); }
      B.querySelectorAll('article.vt-gegen[data-vt]').forEach(a => { const v = (VT.d.liste || []).find(x => x.id === a.dataset.vt); if(!v) return;
        const vor = a.querySelector('.g143-box'); if(vor) vor.remove();
        const h = g143Box(v); if(!h) return; const p = a.querySelector('.vt-papier'), f = a.querySelector('footer');
        (p || f).insertAdjacentHTML('beforebegin', h); });
      B.querySelectorAll('[data-g143senden]').forEach(b => b.onclick = async () => { b.disabled = true;
        try{ const r = await svtRpc('partner_gegen_senden', { p_vertrag: b.dataset.g143senden }); kToast(`✓ An ${r.n === 1 ? 'eine Person' : r.n + ' Personen'} aus dem Vorstand verschickt`); await g143Laden(true); einsetzen(); }
        catch(e){ b.disabled = false; svtErr(e); } });
    };
    if(G143.d && G143.liste) einsetzen();
    g143Laden(false).then(einsetzen).catch(() => {});
  };
  // Neu laden der Verträge lädt auch den Stand der Links neu
  if(typeof vtLaden === 'function'){ const vl = vtLaden; vtLaden = function(neu){ if(neu) g143Laden(true).catch(() => {}); return vl(neu); }; }
})();

(function(){var s=document.createElement('style');s.textContent="/* 0.99.199 · Vorstand zeichnet per Link gegen (svm143.js) */\n.g143-box{border:1px solid var(--line);border-radius:12px;padding:12px;display:grid;gap:8px;}\n.g143-box .note{margin:0;}\n.g143-l{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14px;}\n.g143-l li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;border-bottom:1px dashed var(--line);padding-bottom:6px;}\n.g143-l li:last-child{border-bottom:0;padding-bottom:0;}\n.g143-l small{color:var(--ink3);}\n.g143-ok{color:#1f8a4c;}\n.g143-ok svg{width:14px;height:14px;vertical-align:-2px;}\n.g143-wer{margin-bottom:12px;}\n.g143-wer .g143-l li span:last-child{color:var(--ink2);overflow-wrap:anywhere;}\n.g143-z{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;padding:10px 0;border-bottom:1px solid var(--line);}\n.g143-z .g143-m,.g143-z .g143-zf{grid-column:1/-1;}\n.g143-zf{display:flex;justify-content:space-between;align-items:center;gap:10px;}\n@media (max-width:520px){.g143-z{grid-template-columns:1fr;}}\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.200 · Vertragsweg: Freigabe, Rechnung senden oder planen, Zahlung gemeldet und erhalten (283_vertragsweg.sql)
   Albert, 04.12.2026: „Ich will das dann immer freigeben.“
   Seit 0.99.448 (423, Albert, 19.12.2026): Nach allen Unterschriften läuft es von selbst, die Mitteilung öffnet nur noch den Ablauf. Mitteilung „Partner hat unterschrieben“ mit „An den Vorstand“, danach
   „Vertrag vollständig“ mit „Rechnung senden“ oder „Rechnung planen“. Bezahlstatus rot (offen), orange (Partner meldet überwiesen
   oder Teilzahlung), grün (Zahlung erhalten). Dazu eine Übersicht aller laufenden Verträge mit drei Ampeln.
   Das Blatt „Ablauf“ öffnet sich über #vertragsweg=<Vertrag>, aus Mitteilungen und an jedem Vertrag im Reiter Verträge.
   Verschickt wird vom Server (partner-deck), nie aus dem Browser.
   ===================================================================== */
const VW = { liste:null, laden:null };
const vwE = s => svEsc(s == null ? '' : String(s));
const vwEur = n => (Number(n) || 0).toLocaleString('de-DE', { style:'currency', currency:'EUR' });
const vwTag = d => { if(!d) return ''; const x = new Date(String(d).length <= 10 ? d + 'T12:00:00' : d); return isNaN(+x) ? '' : x.toLocaleDateString('de-DE'); };
const vwUhr = d => { if(!d) return ''; const x = new Date(d); return isNaN(+x) ? '' : x.toLocaleString('de-DE', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit' }) + ' Uhr'; };
const vwHeute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const VW_AMPEL = { rot:'offen', orange:'gemeldet', gruen:'bezahlt', grau:'' };
const vwPunkt = (f, t) => `<span class="vw-p vw-${vwE(f)}"><i aria-hidden="true"></i>${vwE(t || '')}</span>`;

function vwSchritt(nr, titel, fertig, inhalt){
  return `<li class="vw-s${fertig ? ' ok' : ''}"><span class="vw-n" aria-hidden="true">${fertig ? SVI('check') : nr}</span><div><b>${vwE(titel)}</b>${inhalt}</div></li>`; }

function vwRechnungHtml(r, S){
  const ampel = r.ampel === 'gruen' ? 'bezahlt' : r.gemeldet_am ? 'Partner meldet: überwiesen' : (+r.eingang > 0 ? 'Teilzahlung ' + vwEur(r.eingang) : r.ueberfaellig ? 'überfällig' : 'offen');
  const stand = r.status === 'bezahlt' ? `Bezahlt am ${vwTag(r.bezahlt_am || r.eingang_am)}.`
    : r.von_hand ? `Von Hand verschickt, zahlbar bis ${vwTag(r.faellig)}. Geht nicht über die App raus.`
    : r.verschickt ? `Verschickt am ${vwTag(r.verschickt_am)}, zahlbar bis ${vwTag(r.faellig)}.`
    : r.geplant_fuer ? `Geplant: geht am ${vwTag(r.geplant_fuer)} von selbst per Mail raus.`
    : r.mail_fehler ? `Noch nicht verschickt (${vwE(r.mail_fehler)}).` : 'Liegt bereit, noch nicht verschickt.';
  const k = [];
  if(r.von_hand){ /* 0.99.239 (306): von Hand verschickt, geht nicht über die App raus */ }
  else if(r.status === 'offen' && !r.verschickt){
    k.push(`<button type="button" class="btn sm" data-vwsend="${vwE(r.id)}">${SVI('mail')} Rechnung senden</button>`);
    k.push(`<button type="button" class="btn ghost sm" data-vwplan="${vwE(r.id)}">${r.geplant_fuer ? 'Planung ändern' : 'Rechnung planen'}</button>`); }
  if(r.status === 'offen' && r.verschickt && !r.von_hand) k.push(`<button type="button" class="btn ghost sm" data-vwsend="${vwE(r.id)}">Erneut schicken</button>`);
  if(r.status === 'offen') k.push(`<button type="button" class="btn sm vw-ok-btn" data-vwgeld="${vwE(r.id)}">Zahlung erhalten</button>`);
  return `<div class="vw-r"><div class="vw-rk"><b>${vwE(r.nr)}</b><span>${vwEur(r.brutto)}</span>${vwPunkt(r.ampel, ampel)}</div>
    <p class="note">${stand}${r.gemeldet_notiz ? ' Notiz des Partners: „' + vwE(r.gemeldet_notiz) + '“' : ''}</p>${k.length ? `<div class="vw-kn">${k.join('')}</div>` : ''}</div>`; }

function vwBlattHtml(S){
  const P = S.partner || {}, V = S.vorstand || {}, R = S.rechnungen || [];
  const felder = (P.felder || []).filter(f => f.am);
  const p1 = vwSchritt(1, 'Partner hat unterschrieben', !!P.am,
    P.am ? `<p class="note">${vwE(P.name || '')}${P.name ? ', ' : ''}${vwUhr(P.am)}${P.link ? ', über den Link' : ''}.</p>${felder.length ? `<ul class="vw-f">${felder.map(f => `<li>${SVI('check')} ${vwE(f.titel || f.feld)} <small>${vwUhr(f.am)}</small></li>`).join('')}</ul>` : ''}`
         : '<p class="note">Noch nicht unterschrieben.</p>');
  const fertigV = S.status === 'aktiv';
  const links = (V.links || []);
  const zahl = Math.max(Number(!!V.erste?.am)+Number(!!V.zweite?.am),links.filter(l => l.erledigt_am).length), noetig = V.noetig || 2;
  let vInhalt = '';
  if(fertigV) vInhalt = `<p class="note">${V.gegen_art === 'papier' ? 'Auf Papier gegengezeichnet (Scan liegt bei den Verträgen).' : 'Über den Link unterschrieben'}${V.zweite ? ': ' + vwE([V.erste && V.erste.name, V.zweite.name].filter(Boolean).join(' und ')) + ', ' + vwUhr(V.zweite.am) : ''}.</p>`;
  else if(S.status === 'unterschrieben'){
    vInhalt = links.length ? `<p class="note">${zahl} von ${noetig} Unterschriften.</p><ul class="vw-f">${links.map(l => `<li>${l.erledigt_am ? SVI('check') : '<i class="vw-leer" aria-hidden="true"></i>'} ${vwE(l.name)} <small>${l.erledigt_am ? 'unterschrieben ' + vwUhr(l.erledigt_am) : !l.offen ? 'Link abgelaufen' : l.geoeffnet_am ? 'geöffnet' : l.mail_ok ? 'Mail raus' : 'Mail wird verschickt'}</small></li>`).join('')}</ul>`
      : `<p class="note">${V.freigabe_offen ? 'Wartet auf deine Freigabe.' : 'Noch nicht an den Vorstand geschickt.'}${V.personen ? '' : ' Unter „Wer unterschreibt für den Verein“ ist noch niemand eingetragen.'}</p>`;
    if(S.pflegen && P.am) vInhalt += `<div class="vw-kn"><button type="button" class="btn sm" data-vwvorstand="${vwE(S.id)}">${links.length ? 'Erneut an den Vorstand' : 'An den Vorstand'}</button></div>`; }
  else vInhalt = '<p class="note">Kommt nach der Unterschrift des Partners.</p>';
  const nachweise=[V.erste,V.zweite].map((g,i)=>g?.am?{...g,platz:i+1}:null).filter(Boolean);
  if(V.gegen_art!=='papier'&&nachweise.length){
    vInhalt+='<ol class="vw-f">'+nachweise.map((g,i)=>`<li title="${vwE(vwUhr(g.am))}">${g.platz===2&&!V.erste?.am?'Gegenzeichnung':'Vorstand '+g.platz} · ${vwE(g.name||'Name fehlt')} · ${vwE(vwUhr(g.am))}</li>`).join('')+'</ol>';
  }
  const p2 = vwSchritt(2, 'Vorstand', fertigV, vInhalt);
  const offenR = R.filter(r => r.status === 'offen');
  let rInhalt = R.map(r => vwRechnungHtml(r, S)).join('');
  if(!R.length) rInhalt = `<p class="note">${S.erste_rechnung_am ? (fertigV ? (S.erste_rechnung_am > vwHeute() ? 'Die erste Rechnung entsteht am ' + vwTag(S.erste_rechnung_am) + ' und geht dann von selbst per Mail raus. Du musst nichts tun.' : 'Die erste Rechnung entsteht im nächsten Lauf und geht von selbst per Mail raus.') : 'Laut Vertrag ist die erste Rechnung am ' + vwTag(S.erste_rechnung_am) + ' dran.') : 'Noch keine Rechnung.'}</p>`;
  if(fertigV && +S.netto_jahr > 0) rInhalt += `<label class="vw-auto"><input type="checkbox" id="vwAuto"${S.rechnung_auto ? ' checked' : ''}><span>Rechnungen dieses Vertrags am Rechnungstag von selbst schicken${S.rhythmus === 'jaehrlich' && S.saisons > 1 ? ' (auch die der Folgesaisons)' : ''}</span></label>`;
  const p3 = vwSchritt(3, 'Rechnung und Zahlung', R.length > 0 && !offenR.length, rInhalt);
  const lauf = S.ende ? `<p class="note vw-lz">Laufzeit bis ${vwTag(S.ende)}${S.verlaengerung === 'beendet' ? ', gekündigt' : S.auto_verlaengerung ? ', verlängert sich automatisch' : ''}.</p>` : '';
  return `<div class="vw-sheet"><h2>${vwE(S.firma)}</h2><p class="msub">${vwE(S.nr)} · ${vwEur(S.netto_gesamt)} netto</p>${lauf}<ol class="vw-w">${p1}${p2}${p3}</ol><p class="vt-hin" id="vwMsg" role="status"></p></div>`; }

function vwKonto(){
  const konto=spoKonto();
  if(VW.konto!==konto) Object.assign(VW,{konto,liste:null,laden:null,detail:null});
  return konto.uid && konto.voll ? konto : null;
}
async function vwOeffnen(id){
  const konto=vwKonto();
  if(!konto) return;
  const ticket=VW.detail={};
  const aktuell=()=>vwKonto()===konto && VW.detail===ticket;
  let S; try{
    [S]=await Promise.all([
      svtRpc('vertragsweg_stand', { p_vertrag:id }),
      typeof rsLaden==='function' && spoReiterErlaubt('rstrasse') ? rsLaden().catch(()=>null) : null
    ]);
  }catch(e){ if(aktuell()) svtErr(e); return; }
  if(!aktuell()) return;
  const M = svModal(vwBlattHtml(S)), msg = t => { const m = M.querySelector('#vwMsg'); if(m) m.textContent = t || ''; };
  const neu = async t => { if(!aktuell()) return; if(t) kToast(t); VW.laden = null; try{ if(typeof vtLaden === 'function') vtLaden(true); }catch(e){} closeOverlay(); setTimeout(() => aktuell() && vwOeffnen(id), 120); };
  const mit = (b, fn) => async () => { if(!aktuell() || b.disabled) return; b.disabled = true; msg(''); try{ await fn(); }catch(e){ if(!aktuell()) return; b.disabled = false; msg(String((e && e.message) || e)); } };
  M.querySelectorAll('[data-vwvorstand]').forEach(b => b.onclick = mit(b, async () => { const r = await svtRpc('partner_gegen_senden', { p_vertrag:b.dataset.vwvorstand }); neu(`✓ An ${r && r.n === 1 ? 'eine Person' : ((r && r.n) || 0) + ' Personen'} aus dem Vorstand geschickt`); }));
  M.querySelectorAll('[data-vwsend]').forEach(b => b.onclick = mit(b, async () => {
    const { data, error } = await SVB.sb.functions.invoke('partner-deck', { body:{ rechnung:b.dataset.vwsend } }); if(error) throw error;
    if(!data || !data.ok) throw new Error((data && data.fehler) || 'Die Rechnung ging nicht raus.'); neu('✓ Rechnung an ' + (data.an || 'den Partner') + ' verschickt'); }));
  M.querySelectorAll('[data-vwplan]').forEach(b => b.onclick = () => vwPlanen(S, (S.rechnungen || []).find(r => r.id === b.dataset.vwplan), neu, aktuell));
  M.querySelectorAll('[data-vwgeld]').forEach(b => b.onclick = () => vwGeld((S.rechnungen || []).find(r => r.id === b.dataset.vwgeld), neu, aktuell));
  const au = M.querySelector('#vwAuto'); if(au) au.onchange = async () => { if(!aktuell()) return; try{ await svtRpc('partner_rechnung_auto', { p_vertrag:S.id, p_an:au.checked }); if(aktuell()) kToast(au.checked ? '✓ Rechnungen gehen am Rechnungstag von selbst raus' : 'Rechnungen gehen wieder nur auf Tipp raus'); }catch(e){ if(!aktuell()) return; au.checked = !au.checked; svtErr(e); } };
  return M;
}

// Rechnung planen: Vorschlag ist der Rechnungstag laut Vertrag, sonst in 14 Tagen
function vwPlanen(S, r, fertig, aktuell){ if(!aktuell() || !r) return;
  const vor = r.geplant_fuer || (S.erste_rechnung_am && S.erste_rechnung_am > vwHeute() ? S.erste_rechnung_am : vwHeute());
  const M = svModal(`<div class="vw-sheet"><h2>Rechnung planen</h2><p class="msub">${vwE(r.nr)} über ${vwEur(r.brutto)} an ${vwE(S.firma)}</p>
    <label class="vw-feld">Geht von selbst per Mail raus am<input type="date" id="vwD" value="${vwE(vor)}" min="${vwHeute()}"></label>
    <p class="note">Am Tag des Versands bekommt die Rechnung dieses Datum und 14 Tage Zahlungsziel. Die Folgerechnungen des Vertrags gehen dann ebenfalls am Rechnungstag von selbst raus.</p>
    <p class="vt-hin" id="vwM2" role="status"></p><div class="btnrow">${r.geplant_fuer ? '<button type="button" class="btn ghost" id="vwWeg">Planung aufheben</button>' : ''}<button type="button" class="btn" id="vwOk">Planen</button></div></div>`);
  const go = async d => { if(!aktuell()) return; try{ await svtRpc('partner_rechnung_planen', { p_rechnung:r.id, p_datum:d }); fertig(d ? '✓ Geplant für den ' + vwTag(d) : 'Planung aufgehoben'); }catch(e){ if(aktuell()) M.querySelector('#vwM2').textContent = String((e && e.message) || e); } };
  M.querySelector('#vwOk').onclick = () => { const d = M.querySelector('#vwD').value; if(!d){ M.querySelector('#vwM2').textContent = 'Bitte ein Datum wählen.'; return; } go(d); };
  const w = M.querySelector('#vwWeg'); if(w) w.onclick = () => go(null); }

// Zahlung erhalten: voller Betrag ist vorgeschlagen, weniger gilt als Teilzahlung
function vwGeld(r, fertig, aktuell){ if(!aktuell() || !r) return; const rest = Math.round((+r.brutto - (+r.eingang || 0)) * 100) / 100;
  const M = svModal(`<div class="vw-sheet"><h2>Zahlung erhalten</h2><p class="msub">${vwE(r.nr)} über ${vwEur(r.brutto)}${+r.eingang > 0 ? ', schon eingegangen ' + vwEur(r.eingang) : ''}</p>
    <label class="vw-feld">Betrag auf dem Konto<input type="number" inputmode="decimal" step="0.01" min="0.01" id="vwB" value="${rest.toFixed(2)}"></label>
    <label class="vw-feld">Eingegangen am<input type="date" id="vwT" value="${vwHeute()}" max="${vwHeute()}"></label>
    <p class="vt-hin" id="vwM3" role="status"></p><div class="btnrow"><button type="button" class="btn vw-ok-btn" id="vwOk">Zahlung erhalten</button></div></div>`);
  M.querySelector('#vwOk').onclick = async () => { if(!aktuell()) return; const b = +String(M.querySelector('#vwB').value).replace(',', '.'), t = M.querySelector('#vwT').value;
    try{ const x = await svtRpc('partner_zahlung_erhalten', { p_rechnung:r.id, p_betrag:b, p_datum:t || null }); fertig(x && x.bezahlt ? '✓ Bezahlt' : '✓ Teilzahlung eingetragen, offen noch ' + vwEur(x && x.offen)); }
    catch(e){ M.querySelector('#vwM3').textContent = String((e && e.message) || e); } }; }

// Übersicht mit drei Ampeln über den Verträgen
function vwListeHtml(L){
  if(!L || !L.length) return '';
  return `<div class="card vw-liste"><h3 class="trh">Partner im Blick</h3><p class="note">Vertrag, Rechnung, Laufzeit. Ein Tipp öffnet den Ablauf.</p>
    <div class="vw-tab" role="list">${L.map(x => `<button type="button" class="vw-z" role="listitem" data-vwopen="${vwE(x.id)}"><b>${vwE(x.firma)}</b>
      ${vwPunkt(x.vertrag, x.vertrag_text)}${vwPunkt(x.rechnung, x.rechnung_text)}${vwPunkt(x.laufzeit, x.laufzeit_text)}</button>`).join('')}</div></div>`; }

(function(){
  if(typeof vtZeigen !== 'function' || window._vw144) return; window._vw144 = true;
  const alt = vtZeigen;
  vtZeigen = function(B){
    alt(B);
    const konto=vwKonto(), root=B?.querySelector('.vt');
    if(!konto || !root || !spoReiterErlaubt('vertraege')) return;
    const einsetzen = () => {
      if(!B.isConnected || B.querySelector('.vt')!==root || vwKonto()!==konto || !spoReiterErlaubt('vertraege')) return;
      const k = B.querySelector('.vt'), w = B.querySelector('.vw-liste'); if(w) w.remove();
      if(VW.liste && VW.liste.length) k.insertAdjacentHTML('beforebegin', vwListeHtml(VW.liste));
      B.querySelectorAll('article.vt-k[data-vt]').forEach(a => { if(a.querySelector('[data-vwopen]')) return;
        if(!(VW.liste || []).some(x => x.id === a.dataset.vt)) return;
        const f = a.querySelector('footer'); const h = `<button type="button" class="btn ghost sm vw-ab" data-vwopen="${vwE(a.dataset.vt)}">Ablauf</button>`;
        if(f) f.insertAdjacentHTML('afterbegin', h); else a.insertAdjacentHTML('beforeend', h); });
      B.querySelectorAll('[data-vwopen]').forEach(b => b.onclick = () => vwKonto()===konto && vwOeffnen(b.dataset.vwopen));
    };
    if(VW.liste){ einsetzen(); return; }
    if(!VW.laden){
      const req=svtRpc('vertragsweg_liste').then(d=>{
        if(vwKonto()===konto && VW.laden===req) VW.liste=d || [];
      }).catch(e=>{ if(VW.laden===req) VW.laden=null; throw e; });
      VW.laden=req;
    }
    const request=VW.laden;
    request.then(()=>{ if(VW.laden===request) einsetzen(); }).catch(()=>{});
  };
  if(typeof vtLaden === 'function'){ const vl = vtLaden; vtLaden = function(neu){ if(neu) VW.liste = VW.laden = null; return vl(neu); }; }
})();

/* ---------- Mitteilungen: „Ablauf öffnen“, und die Adresse #vertragsweg=<Vertrag> ---------- */
if(typeof svzInhalt === 'function'){ const _zi144 = svzInhalt; svzInhalt = async function(m){ const konto=vwKonto(), x = await _zi144.apply(this, arguments);
  if(!konto || konto!==vwKonto()) return x;
  try{ const d = (m && m.data) || {}; if(['vertrag_vollstaendig', 'zahlung_gemeldet', 'zahlung_ueberfaellig', 'vertrag_frei', 'vertragsweg'].includes(d.typ) && /^[0-9a-f-]{36}$/i.test(d.vertrag || ''))
    x.knopf = `<button class="btn" type="button" data-vwm="${vwE(d.vertrag)}">${d.typ === 'vertrag_vollstaendig' ? 'Ablauf ansehen' : d.typ === 'zahlung_gemeldet' ? 'Zahlung prüfen' : 'Ablauf öffnen'}</button>`; }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz144 = svMeldungZeigen; svMeldungZeigen = async function(){ const konto=vwKonto(), r = await _mz144.apply(this, arguments);
  if(!konto || konto!==vwKonto()) return r;
  try{ document.querySelectorAll('#modal [data-vwm]').forEach(b => b.onclick = () => { if(konto!==vwKonto()) return; const i = b.dataset.vwm; closeOverlay(); setTimeout(() => konto===vwKonto() && vwOeffnen(i), 80); }); }catch(e){} return r; }; }
function vwAusAdresse(h){ const m = /^#?vertragsweg=([0-9a-f-]{36})$/i.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate'); if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done')) vwOeffnen(m[1]); else if(Date.now() - t0 < 60000) setTimeout(los, 400); }; los(); return true; }
if(typeof svZiel === 'function'){ const _z144 = svZiel; svZiel = function(h){ if(vwAusAdresse(h)) return Promise.resolve(true); return _z144.apply(this, arguments); }; }
(function(){ let h = ''; try{ h = location.hash; }catch(e){}
  if(/^#vertragsweg=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} vwAusAdresse(h); } })();
window.addEventListener('hashchange', e => { let h = ''; try{ h = new URL(e.newURL).hash; }catch(x){ h = location.hash; }
  if(/^#vertragsweg=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} vwAusAdresse(h); } });

(function(){var s=document.createElement('style');s.textContent="/* 0.99.200 · Vertragsweg: Ablauf je Vertrag, Ampeln (svm144.js) */\n.vw-sheet h2{margin:0 0 2px;}\n.vw-lz{margin:6px 0 0;}\n.vw-w{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:14px;}\n.vw-s{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;}\n.vw-s>div{display:grid;gap:6px;min-width:0;}\n.vw-s .note{margin:0;}\n.vw-n{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--line);font-weight:800;font-size:14px;color:var(--ink2);}\n.vw-s.ok .vw-n{background:#1f8a4c;border-color:#1f8a4c;color:#fff;}\n.vw-n svg,.vw-f svg{width:14px;height:14px;}\n.vw-f{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:14px;}\n.vw-f li{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;}\n.vw-f li svg{color:#1f8a4c;}\n.vw-f small{color:var(--ink3);font-variant-numeric:tabular-nums;}\n.vw-leer{display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid var(--line);}\n.vw-r{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:grid;gap:6px;}\n.vw-rk{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;}\n.vw-rk span:not(.vw-p){font-variant-numeric:tabular-nums;color:var(--ink2);}\n.vw-kn{display:flex;flex-wrap:wrap;gap:8px;}\n.vw-ok-btn{background:#1f8a4c;border-color:#1f8a4c;color:#fff;}\n.vw-p{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--ink2);}\n.vw-p i{width:10px;height:10px;border-radius:50%;background:var(--ink3);flex:none;}\n.vw-rot i{background:#d64545;}\n.vw-orange i{background:#e8930c;}\n.vw-gruen i{background:#1f8a4c;}\n.vw-grau i{background:var(--line);}\n.vw-auto{display:flex;gap:10px;align-items:flex-start;font-size:14px;cursor:pointer;}\n.vw-auto input{width:20px;height:20px;margin:1px 0 0;flex:none;}\n.vw-feld{display:grid;gap:6px;font-size:14px;margin:12px 0 6px;}\n.vw-feld input{min-height:44px;font-size:16px;}\n.vw-liste{margin-bottom:12px;}\n.vw-tab{display:grid;gap:6px;margin-top:8px;}\n.vw-z{display:grid;grid-template-columns:minmax(120px,1.4fr) repeat(3,minmax(0,1fr));gap:4px 12px;align-items:center;text-align:left;width:100%;\n  background:none;border:0;border-bottom:1px solid var(--line);padding:8px 2px;color:inherit;font:inherit;cursor:pointer;}\n.vw-z:last-child{border-bottom:0;}\n.vw-z b{overflow-wrap:anywhere;}\n@media (max-width:640px){.vw-z{grid-template-columns:1fr 1fr;}.vw-z b{grid-column:1/-1;}}\n.vw-ab{margin-right:6px;}\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.202 · Rechnungsstraße: jede Rechnung gebaut, geprüft, verschickt, bezahlt (284_rechnungsstrasse.sql)
   Albert, 04.12.2026: „Da muss so eine kleine Produktionsstraße und ein Overview mit Agenten geben, dass das alles läuft.“
   Reiter „Rechnungen“ im Partner-Bereich (Gruppe Verwaltung, hinter Verträge). Oben der Stand der Straße mit „Jetzt prüfen“,
   darunter je Rechnung die Stationen und die sieben Prüfer. Ein Tipp öffnet die Rechnung mit allen Befunden, PDF und Girocode-Schalter.
   Gebaut und geprüft wird nur auf dem Server (partner-deck). Die App liest, schaltet den Girocode und stößt an.
   ===================================================================== */
const RS = { d:null, laden:null, standardFilter:'offen', filter:'offen' };
const rsE = s => svEsc(s == null ? '' : String(s));
const rsEur = n => (Number(n) || 0).toLocaleString('de-DE', { style:'currency', currency:'EUR' });
const rsTag = d => { if(!d) return ''; const x = new Date(String(d).length <= 10 ? d + 'T12:00:00' : d); return isNaN(+x) ? '' : x.toLocaleDateString('de-DE'); };
const rsZeit = d => { if(!d) return ''; const x = new Date(d), min = Math.round((Date.now() - x) / 60000);
  return isNaN(+x) ? '' : min < 1 ? 'gerade eben' : min < 60 ? `vor ${min} Min.` : min < 1440 ? `heute ${x.toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' })} Uhr` : x.toLocaleDateString('de-DE'); };
const RS_PRUEFER = [['angaben', 'Pflichtangaben'], ['summen', 'Beträge'], ['girocode', 'Girocode'], ['erechnung', 'E-Rechnung'], ['pdf', 'PDF'], ['texte', 'Texte'], ['versand', 'Versand']];
const RS_STUFE = { ok:'In Ordnung', hinweis:'Hinweis', fehler:'Fehler', aus:'Aus' };

// Stationen einer Rechnung: gebaut, geprüft, verschickt, bezahlt (mit „gemeldet“ dazwischen)
function rsStationen(r){
  const gebaut = !!r.gebaut_am, geprueft = gebaut && !!r.pruef_status;
  const st = [
    ['gebaut', gebaut?'Erstellt':'Noch kein PDF', gebaut ? 'ok' : 'leer'],
    ['geprueft', !geprueft?'Ungeprüft':r.pruef_status === 'fehler' ? 'Angehalten' : 'Geprüft', !geprueft ? 'leer' : r.pruef_status === 'fehler' ? 'fehler' : r.pruef_status === 'hinweis' ? 'hinweis' : 'ok'],
    ['raus', r.verschickt?'Verschickt':r.geplant_fuer?'Geplant':'Nicht versandt', r.verschickt ? 'ok' : r.geplant_fuer ? 'hinweis' : 'leer'],
    ['bezahlt', r.status === 'bezahlt' ? 'Bezahlt' : r.gemeldet_am ? 'Gemeldet' : +r.eingang > 0 ? 'Teilzahlung' : r.ueberfaellig?'Überfällig':'Offen', r.status === 'bezahlt' ? 'ok' : (r.gemeldet_am || +r.eingang > 0) ? 'hinweis' : r.ueberfaellig ? 'fehler' : 'leer']];
  return `<ol class="rs-st" aria-label="Stationen">${st.map(([k, t, f]) => `<li class="rs-${f}" data-rs-st="${k}"><i aria-hidden="true">${f === 'ok' ? SVI('check') : ''}</i><span>${rsE(t)}</span></li>`).join('')}</ol>`; }

function rsPrueferChips(r){
  const B = Array.isArray(r.pruefung) ? r.pruefung : [];
  return `<ul class="rs-pr" aria-label="Prüfer">${RS_PRUEFER.map(([k, t]) => { const b = B.find(x => x.pruefer === k); const f = b ? b.stufe : 'leer';
    return `<li class="rs-${f}" title="${rsE(t + ': ' + (b ? (RS_STUFE[f] || '') + '. ' + b.text : 'noch nicht geprüft'))}"><i aria-hidden="true"></i>${rsE(t)}</li>`; }).join('')}</ul>`; }

function rsKarte(r){
  const kurz = r.status === 'bezahlt' ? `Bezahlt am ${rsTag(r.bezahlt_am)}` : r.angehalten || r.pruef_status === 'fehler' ? 'Angehalten, bitte prüfen'
    : r.verschickt ? `Verschickt ${rsTag(r.verschickt_am)}, zahlbar bis ${rsTag(r.faellig)}` : r.geplant_fuer ? `Geht am ${rsTag(r.geplant_fuer)} raus` : !r.gebaut_am ? 'Erstellung ausstehend' : !r.pruef_status ? 'Prüfung ausstehend' : 'Bereit zum Versand';
  return `<button type="button" class="rs-k${r.pruef_status === 'fehler' && r.status === 'offen' ? ' rs-k-rot' : ''}" data-rs="${rsE(r.id)}" data-suchtext="${rsE([r.firma,r.nr].join(' '))}">
    <span class="rs-kopf"><b lang="de">${rsE(r.firma || 'Partner')}</b><span class="rs-betrag">${rsEur(r.brutto)}</span></span>
    <span class="rs-zeile"><span>${rsE(r.nr)}</span><span>${rsE(kurz)}</span>${r.e_rechnung ? '<span class="rs-tag">E-Rechnung</span>' : ''}${r.girocode && r.mit_girocode ? '<span class="rs-tag">Girocode</span>' : ''}</span>
    ${rsStationen(r)}${rsPrueferChips(r)}</button>`; }

function rsHtml(D){
  const L = D.rechnungen || [], offen = L.filter(r => r.status === 'offen');
  const n = { bereit: offen.filter(r => r.pruef_status === 'ok' || r.pruef_status === 'hinweis').length, fehler: offen.filter(r => r.pruef_status === 'fehler').length,
    warten: offen.filter(r => !r.pruef_status).length, raus: offen.filter(r => r.verschickt).length, bezahlt: L.filter(r => r.status === 'bezahlt').length,
    summe: offen.reduce((s, r) => s + (+r.brutto || 0) - (+r.eingang || 0), 0) };
  const l = D.lauf;
  const liste = RS.filter === 'offen' ? offen : RS.filter === 'fehler' ? offen.filter(r => r.pruef_status === 'fehler') : L;
  return `<div class="card rs"><div class="rs-band"><div><h3 class="trh">Rechnungsstraße</h3>
      <p class="note">${offen.length}&nbsp;offen · ${n.warten}&nbsp;ungeprüft</p></div>
      <button type="button" class="btn sm" id="rsLos">${SVI('refresh')} Jetzt prüfen</button></div>
    <p class="rs-lauf" id="rsLauf">${l && l.am ? `Letzter Lauf ${rsE(rsZeit(l.am))}${l.gebaut ? `, ${l.gebaut} gebaut` : ''}${l.gleich ? `, ${l.gleich} unverändert` : ''}${l.dauer_ms ? ` in ${(l.dauer_ms / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} s` : ''}.` : 'Noch keine Prüfung.'}</p>
    <div class="rs-zahlen">
      <div class="rs-z rs-ok"><b>${n.bereit}</b><span>geprüft</span></div>
      <div class="rs-z ${n.fehler ? 'rs-fehler' : ''}"><b>${n.fehler}</b><span>angehalten</span></div>
      <div class="rs-z"><b>${n.raus}</b><span>verschickt</span></div>
      <div class="rs-z"><b>${rsE(rsEur(n.summe))}</b><span>noch offen</span></div>
    </div>
    ${L.length ? '<input type="search" data-belegsuche aria-label="Firma oder Rechnungsnummer" placeholder="Firma oder Nummer">' : ''}
    <div class="rs-filter" role="group" aria-label="Rechnungsstatus">${[['offen', `Offen (${offen.length})`], ['fehler', `Angehalten (${n.fehler})`], ['alle', `Alle (${L.length})`]].filter(([k]) => k !== 'fehler' || n.fehler || RS.filter === k).map(([k, t]) =>
      `<button type="button" aria-pressed="${RS.filter === k}" class="chip${RS.filter === k ? ' on' : ''}" data-rsf="${k}">${rsE(t)}</button>`).join('')}</div>
    <div data-treffer role="status"></div>
    <div class="rs-liste">${liste.length ? liste.map(rsKarte).join('') : `<p class="empty">${RS.filter === 'fehler' ? 'Nichts angehalten. Alles in Ordnung.' : 'Keine offenen Rechnungen.'}</p>`}</div>
    <details class="rs-wie"><summary>So arbeitet die Straße</summary><ol>
      <li><b>Bauen:</b> Alle 20 Minuten, nach jeder Änderung an Rechnung, Vertrag oder Vereinsdaten und auf Tipp. Unverändertes wird nicht neu gebaut.</li>
      <li><b>Prüfen:</b> Pflichtangaben, Beträge, Girocode (wird aus dem fertigen Code zurückgelesen), E-Rechnung, PDF, Texte ohne Lücken, Versand.</li>
      <li><b>Anhalten:</b> Bei einem Fehler geht die Rechnung von selbst nie raus. Das Partner-Team bekommt eine Mitteilung.</li>
      <li><b>Verschicken und bezahlt:</b> wie bisher im Ablauf des Vertrags, mit „Wir haben überwiesen“ und „Zahlung erhalten“.</li></ol></details>
  </div>`; }

function rsLaden(neu){
  const uid=spoBelegKonto(RS);
  if(!uid)return Promise.resolve(null);
  if(!neu && RS.laden) return RS.laden;
  const request = svtRpc('rechnungsstrasse').then(data => {
    if(spoBelegKonto(RS)!==uid || RS.laden !== request) return null;
    if(!spoDarf('sponsoring')){ RS.laden = null; RS.d = null; return null; }
    RS.d = data || { rechnungen:[] };
    return RS.d;
  }).catch(error => {
    if(spoBelegKonto(RS)!==uid || RS.laden !== request) return null;
    RS.laden = null;
    throw error;
  });
  RS.laden = request;
  return request;
}

async function rsZeigen(B){
  if(!spoBelegKonto(RS)){ if(B)B.replaceChildren(); return; }
  if(!B || !spoDarf('sponsoring')) return;
  if(!RS.d){ B.innerHTML = '<div class="card"><div class="empty">Lade die Rechnungsstraße …</div></div>';
    try{ if(!await rsLaden())return; }catch(e){
      if(!B.isConnected || SPO.view!=='rstrasse')return;
      B.innerHTML = `<div class="card"><div class="empty">${rsE((e && e.message) || e)}</div><button type="button" class="btn">Erneut laden</button></div>`;
      B.querySelector('button').onclick=()=>rsZeigen(B); return; } }
  if(!B.isConnected || SPO.view!=='rstrasse' || !spoDarf('sponsoring')) return;
  const scope=RS.scope;
  const aktiv=b=>b.isConnected&&B.contains(b)&&SPO.view==='rstrasse'&&spoAktuell(scope)&&spoDarf('sponsoring');
  B.innerHTML = rsHtml(RS.d);
  spoBelegSuche(B,RS,'[data-rs]');
  B.querySelectorAll('[data-rsf]').forEach(b => b.onclick = () => { if(!aktiv(b))return; RS.filter = b.dataset.rsf; rsZeigen(B); B.querySelector('[data-rsf].on')?.focus({preventScroll:true}); });
  B.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => aktiv(b)&&rsOeffnen(b.dataset.rs,()=>aktiv(b)));
  const los = B.querySelector('#rsLos'); if(los) los.onclick = async () => { if(los.disabled||!aktiv(los)) return; los.disabled = true;
    try{ const x = await svtRpc('rechnungsstrasse_anstossen'); if(!aktiv(los))return; kToast(x && x.gerade ? 'Läuft gerade schon' : '✓ Die Straße prüft jetzt alle offenen Rechnungen');
      const lf = B.querySelector('#rsLauf'); if(lf) lf.textContent = 'Läuft …';
      setTimeout(async () => {
        if(!aktiv(los))return;
        if(await rsLaden(true).catch(() => null) && aktiv(los)) rsZeigen(B);
      }, 6000); }
    catch(e){ if(aktiv(los))svtErr(e); } finally{ setTimeout(() => { if(aktiv(los))los.disabled=false; },4000); } };
}

function rsBlatt(r){
  const B = Array.isArray(r.pruefung) ? r.pruefung : [];
  const eigen = r.girocode_eigen === true ? 'an' : r.girocode_eigen === false ? 'aus' : 'vertrag';
  return `<div class="rs-blatt"><h2>${rsE(r.firma || 'Partner')}</h2><p class="msub">${rsE(r.nr)} · ${rsEur(r.brutto)} · Vertrag ${rsE(r.vertrag_nr || '')}</p>
    ${rsStationen(r)}
    <h3 class="rs-h">Prüfer${r.gebaut_am ? ` <small>gebaut ${rsE(rsZeit(r.gebaut_am))}${r.dauer_ms ? `, ${(r.dauer_ms / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} s` : ''}</small>` : ''}</h3>
    ${B.length ? `<ul class="rs-bef">${B.map(b => `<li class="rs-${rsE(b.stufe)}"><i aria-hidden="true"></i><div><b>${rsE(b.titel)}</b> <span class="rs-stufe">${rsE(RS_STUFE[b.stufe] || '')}</span><p>${rsE(b.text)}</p></div></li>`).join('')}</ul>`
      : '<p class="note">Noch nicht durch die Straße gelaufen. „Neu bauen“ prüft sie sofort.</p>'}
    ${r.status === 'offen' ? `<fieldset class="rs-gc"><legend>Girocode auf dieser Rechnung</legend>
      ${[['vertrag', `Wie der Vertrag (${r.girocode_vertrag === false ? 'aus' : 'an'})`], ['an', 'An'], ['aus', 'Aus']].map(([k, t]) =>
        `<label><input type="radio" name="rsgc" value="${k}"${eigen === k ? ' checked' : ''}> ${rsE(t)}</label>`).join('')}</fieldset>
      <label class="rs-vgc"><input type="checkbox" id="rsVgc"${r.girocode_vertrag !== false ? ' checked' : ''}> Girocode auf allen Rechnungen dieses Vertrags</label>` : ''}
    <p class="vt-hin" id="rsMsg" role="status"></p>
    <div class="btnrow rs-kn">
      <button type="button" class="btn ghost" id="rsPdf"${r.gebaut_am ? '' : ' disabled'}>${SVI('file')} PDF ansehen</button>
      ${r.status === 'offen' ? `<button type="button" class="btn ghost" id="rsNeu">${SVI('refresh')} Neu bauen</button>` : ''}
      ${r.vertrag && spoKonto().voll ? `<button type="button" class="btn" id="rsAblauf">Ablauf öffnen</button>` : ''}</div></div>`; }

async function rsOeffnen(id,weiter=()=>true){
  if(!spoDarf('sponsoring')){ kToast('Für Rechnungen fehlt die Freigabe.'); return; }
  const konto=spoKonto(),aktuell=()=>spoAktuell(konto)&&spoDarf('sponsoring');
  if(!aktuell())return;
  let r;
  try{
    const data=await rsLaden();
    if(!data||!aktuell())return;
    r=(data.rechnungen||[]).find(x=>x.id===id);
    if(!r){
      const neu=await rsLaden(true);
      if(!neu||!aktuell())return;
      r=(neu.rechnungen||[]).find(x=>x.id===id);
    }
  }catch(e){if(aktuell())svtErr(e);return}
  if(!weiter())return;
  if(!r){ kToast('Rechnung nicht gefunden'); return; }
  const M=svModal(rsBlatt(r)),blatt=M.querySelector('.rs-blatt');
  const sichtbar=()=>aktuell()&&blatt.isConnected&&M.contains(blatt)&&!!M.closest('#overlay.open');
  const msg=t=>{if(sichtbar()){const m=blatt.querySelector('#rsMsg');if(m)m.textContent=t||''}};
  const auffrischen=async t=>{
    if(!sichtbar())return;
    if(t)kToast(t);
    try{if(!await rsLaden(true)||!sichtbar())return}
    catch(e){if(sichtbar())svtErr(e);return}
    const B=document.getElementById('spoB');
    if(B&&SPO.view==='rstrasse')rsZeigen(B);
    if(sichtbar())await rsOeffnen(id,sichtbar);
  };
  const neuBauen = async () => { const { data, error } = await SVB.sb.functions.invoke('partner-deck', { body:{ produktion:id } }); if(error) throw error; if(!data || !data.ok) throw new Error((data && data.error) || 'Bauen ging nicht'); };
  const pdf = M.querySelector('#rsPdf'); if(pdf) pdf.onclick = async () => { if(!sichtbar()||pdf.disabled)return; pdf.disabled = true; msg('');
    try{ const x = await svtRpc('rechnung_pdf', { p_rechnung:id }); if(!sichtbar())return; if(!x || !x.ok) throw new Error('Noch kein PDF abgelegt.');
      const bin = atob(x.pdf), u8 = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      spoDownload(new Blob([u8], { type:'application/pdf' }), x.name || (r.nr + '.pdf')); }
    catch(e){ msg(String((e && e.message) || e)); } finally{ pdf.disabled = false; } };
  const neu = M.querySelector('#rsNeu'); if(neu) neu.onclick = async () => { if(!sichtbar()||neu.disabled)return; neu.disabled = true; msg('Wird gebaut und geprüft …');
    try{ await neuBauen(); await auffrischen('✓ Neu gebaut und geprüft'); }catch(e){ msg(String((e && e.message) || e)); } finally{neu.disabled=false} };
  const ab = M.querySelector('#rsAblauf'); if(ab) ab.onclick = () => { if(!sichtbar())return;closeOverlay(); setTimeout(() => { if(aktuell()&&typeof vwOeffnen === 'function') vwOeffnen(r.vertrag); }, 80); };
  M.querySelectorAll('input[name="rsgc"]').forEach(x => x.onchange = async () => { if(!sichtbar())return;msg('');
    try{ await svtRpc('rechnung_girocode', { p_rechnung:id, p_an:x.value === 'vertrag' ? null : x.value === 'an' });
      if(!sichtbar())return;
      try{ await neuBauen(); }catch(e){msg('Girocode gespeichert. PDF konnte nicht neu erstellt werden.');return}
      auffrischen(x.value === 'aus' ? 'Girocode aus, Rechnung neu gebaut' : '✓ Girocode gespeichert, Rechnung neu gebaut'); }
    catch(e){ msg(String((e && e.message) || e)); } });
  const vg = M.querySelector('#rsVgc'); if(vg) vg.onchange = async () => { if(!sichtbar())return;msg('');
    try{ await svtRpc('vertrag_girocode', { p_vertrag:r.vertrag, p_an:vg.checked }); auffrischen(vg.checked ? '✓ Girocode für den Vertrag an' : 'Girocode für den Vertrag aus'); }
    catch(e){ vg.checked = !vg.checked; msg(String((e && e.message) || e)); } };
}

/* ---------- Reiter im Partner-Bereich ---------- */
if(typeof SPO_REITER !== 'undefined' && !SPO_REITER.some(r => r[0] === 'rstrasse')){ const i = SPO_REITER.findIndex(r => r[0] === 'vertraege');
  SPO_REITER.splice(i < 0 ? SPO_REITER.length : i + 1, 0, ['rstrasse', 'Rechnungsstraße']); }
if(typeof S120_GRUPPEN !== 'undefined'){ const g = S120_GRUPPEN.find(x => x[0] === 'verwaltung'); if(g && !g[2].includes('rstrasse')){ const i = g[2].indexOf('vertraege'); g[2].splice(i < 0 ? 0 : i + 1, 0, 'rstrasse'); } }
if(typeof spoBody === 'function'){ const _b145 = spoBody; spoBody = function(){ if(SPO.view === 'rstrasse'){ const B = document.getElementById('spoB'); if(B){ RS.d = null; RS.laden = null; RS.suche = ''; rsZeigen(B); } return; } return _b145.apply(this, arguments); }; }

/* ---------- Im Ablauf eines Vertrags: Stand der Straße an jeder Rechnung ---------- */
if(typeof vwRechnungHtml === 'function'){ const _vr = vwRechnungHtml; vwRechnungHtml = function(r, S){ let h = _vr.apply(this, arguments);
  try{ const x = ((RS.d && RS.d.rechnungen) || []).find(y => y.id === r.id); if(x && x.pruef_status){ const t = x.pruef_status === 'fehler' ? 'Rechnungsstraße: angehalten' : x.pruef_status === 'hinweis' ? 'Rechnungsstraße: geprüft, mit Hinweis' : 'Rechnungsstraße: geprüft';
    h = h.replace('<div class="vw-rk">', `<div class="vw-rk"><button type="button" class="rs-mini rs-${rsE(x.pruef_status)}" data-rsmini="${rsE(r.id)}"><i aria-hidden="true"></i>${rsE(t)}</button>`); } }catch(e){}
  return h; }; }
if(typeof vwOeffnen === 'function'){ const _vo = vwOeffnen; vwOeffnen = async function(id){
  const konto=vwKonto();
  if(!konto) return;
  const task=_vo.apply(this, arguments), ticket=VW.detail;
  const aktiv=()=>vwKonto()===konto && VW.detail===ticket;
  const x=await task;
  if(!aktiv() || !x) return;
  try{ document.querySelectorAll('#modal [data-rsmini]').forEach(b => b.onclick = () => { if(!aktiv()) return; const i = b.dataset.rsmini; closeOverlay(); setTimeout(() => aktiv() && rsOeffnen(i), 80); }); }catch(e){}
  // Senden angehalten: Befunde zeigen und „Trotzdem senden“ anbieten (nur aus der App, nie von selbst)
  try{ document.querySelectorAll('#modal [data-vwsend]').forEach(b => { b.onclick = async () => {
    if(!aktiv() || b.disabled) return; b.disabled = true; const m = document.querySelector('#modal #vwMsg');
    try{ const { data, error } = await SVB.sb.functions.invoke('partner-deck', { body:{ rechnung:b.dataset.vwsend } }); if(!aktiv() || !b.isConnected) return; if(error) throw error;
      if(data && data.angehalten){ b.disabled = false; if(m) m.innerHTML = `${rsE(data.fehler)} <button type="button" class="btn sm rs-trotzdem" data-rstrotz="${rsE(b.dataset.vwsend)}">Trotzdem senden</button>`;
        const t = document.querySelector('#modal [data-rstrotz]'); if(t) t.onclick = async () => { if(!aktiv() || t.disabled) return; t.disabled = true;
          try{ const r2 = await SVB.sb.functions.invoke('partner-deck', { body:{ rechnung:b.dataset.vwsend, trotzdem:true } }); if(!aktiv() || !t.isConnected) return; if(r2.error) throw r2.error;
            if(!r2.data || !r2.data.ok) throw new Error((r2.data && r2.data.fehler) || 'Die Rechnung ging nicht raus.'); kToast('✓ Rechnung an ' + (r2.data.an || 'den Partner') + ' verschickt'); RS.laden = null; closeOverlay(); setTimeout(() => aktiv() && vwOeffnen(id), 120); }
          catch(e){ if(!aktiv()) return; t.disabled = false; if(m) m.textContent = String((e && e.message) || e); } };
        return; }
      if(!data || !data.ok) throw new Error((data && data.fehler) || 'Die Rechnung ging nicht raus.');
      kToast('✓ Rechnung an ' + (data.an || 'den Partner') + ' verschickt'); RS.laden = null; closeOverlay(); setTimeout(() => aktiv() && vwOeffnen(id), 120); }
    catch(e){ if(!aktiv()) return; b.disabled = false; if(m) m.textContent = String((e && e.message) || e); } }; }); }catch(e){}
  return x; }; }

/* ---------- Mitteilung „Rechnung angehalten“ und die Adresse #rechnungen=<Rechnung> ---------- */
if(typeof svzInhalt === 'function'){ const _zi145 = svzInhalt; svzInhalt = async function(m){ const x = await _zi145.apply(this, arguments);
  try{ const d = (m && m.data) || {}; if(d.typ === 'rechnung_angehalten' && /^[0-9a-f-]{36}$/i.test(d.rechnung || '')) x.knopf = `<button class="btn" type="button" data-rsm="${rsE(d.rechnung)}">Rechnung ansehen</button>`; }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz145 = svMeldungZeigen; svMeldungZeigen = async function(){ const r = await _mz145.apply(this, arguments);
  try{ document.querySelectorAll('#modal [data-rsm]').forEach(b => b.onclick = () => { const i = b.dataset.rsm; closeOverlay(); setTimeout(() => rsOeffnen(i), 80); }); }catch(e){} return r; }; }
function rsAusAdresse(h){ const m = /^#?rechnungen=([0-9a-f-]{36})$/i.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate'); if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done')) rsOeffnen(m[1]); else if(Date.now() - t0 < 60000) setTimeout(los, 400); }; los(); return true; }
if(typeof svZiel === 'function'){ const _z145 = svZiel; svZiel = function(h){ if(rsAusAdresse(h)) return Promise.resolve(true); return _z145.apply(this, arguments); }; }
(function(){ let h = ''; try{ h = location.hash; }catch(e){} if(/^#rechnungen=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} rsAusAdresse(h); } })();
window.addEventListener('hashchange', e => { let h = ''; try{ h = new URL(e.newURL).hash; }catch(x){ h = location.hash; }
  if(/^#rechnungen=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} rsAusAdresse(h); } });

(function(){var s=document.createElement('style');s.textContent="/* 0.99.202 · Rechnungsstraße (svm145.js) */\n.rs{display:grid;gap:12px;}\n.rs-band{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px;}\n.rs-band .note{margin:4px 0 0;max-width:60ch;}\n.rs-lauf{margin:0;font-size:13px;color:var(--ink3);}\n.rs-zahlen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}\n.rs-z{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:grid;gap:2px;}\n.rs-z b{font-size:20px;font-variant-numeric:tabular-nums;line-height:1.15;overflow-wrap:anywhere;}\n.rs-z span{font-size:12px;color:var(--ink3);}\n.rs-z.rs-ok b{color:#1f8a4c;}\n.rs-z.rs-fehler{border-color:#d64545;}\n.rs-z.rs-fehler b{color:#d64545;}\n@media (max-width:560px){.rs-zahlen{grid-template-columns:repeat(2,minmax(0,1fr));}}\n.rs-filter{display:flex;flex-wrap:wrap;gap:6px;}\n.rs-liste{display:grid;gap:8px;}\n.rs-k{display:grid;gap:8px;width:100%;text-align:left;background:none;border:1px solid var(--line);border-radius:14px;padding:12px 14px;color:inherit;font:inherit;cursor:pointer;}\n.rs-k:active{transform:scale(.99);}\n.rs-k-rot{border-color:#d64545;box-shadow:inset 4px 0 0 #d64545;}\n.rs-kopf{display:flex;justify-content:space-between;gap:10px;align-items:baseline;}\n.rs-kopf b{min-width:0;max-width:100%;hyphens:auto;overflow-wrap:anywhere;text-wrap:pretty;}\n.rs-betrag{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;}\n.rs-zeile{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--ink2);}\n.rs-tag{font-size:11px;font-weight:700;letter-spacing:.04em;padding:1px 7px;border-radius:999px;border:1px solid var(--line);color:var(--ink2);}\n/* Stationen als Leiste: Punkt über dem Wort, Linie zwischen den Punkten (passt auch am schmalen Handy) */\n.rs-st{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}\n.rs-st li{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;color:var(--ink3);text-align:center;min-width:0;}\n.rs-st li span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.rs-st li i{position:relative;z-index:1;width:18px;height:18px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;background:var(--card,#26312e);}\n.rs-st li i svg{width:11px;height:11px;}\n.rs-st li:not(:last-child)::after{content:\"\";position:absolute;top:8px;left:calc(50% + 11px);right:calc(-50% + 11px);height:2px;background:var(--line);}\n.rs-st li.rs-ok{color:var(--ink);}\n.rs-st li.rs-ok i{background:#1f8a4c;border-color:#1f8a4c;color:#fff;}\n.rs-st li.rs-ok::after{background:#1f8a4c;}\n.rs-st li.rs-hinweis i{border-color:#e8930c;background:#e8930c;}\n.rs-st li.rs-fehler i{border-color:#d64545;background:#d64545;}\n.rs-st li.rs-fehler{color:#d64545;font-weight:700;}\n/* Prüfer als kleine Marken */\n.rs-pr{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px 10px;}\n.rs-pr li{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink3);}\n.rs-pr li i,.rs-bef li > i,.rs-mini i{width:9px;height:9px;border-radius:50%;background:var(--line);flex:none;}\n.rs-ok > i{background:#1f8a4c !important;}\n.rs-hinweis > i{background:#e8930c !important;}\n.rs-fehler > i{background:#d64545 !important;}\n.rs-aus > i{background:transparent !important;border:1.5px solid var(--ink3);}\n.rs-pr li.rs-fehler{color:#d64545;font-weight:700;}\n/* Blatt einer Rechnung */\n.rs-blatt{display:grid;gap:10px;}\n.rs-blatt h2{margin:0;}\n.rs-blatt .msub{margin:0;}\n.rs-h{margin:6px 0 0;font-size:15px;}\n.rs-h small{font-weight:400;color:var(--ink3);font-size:12px;}\n.rs-bef{list-style:none;margin:0;padding:0;display:grid;gap:8px;}\n.rs-bef li{display:grid;grid-template-columns:12px 1fr;gap:10px;align-items:start;border-bottom:1px solid var(--line);padding-bottom:8px;}\n.rs-bef li:last-child{border-bottom:0;}\n.rs-bef li > i{margin-top:5px;width:10px;height:10px;}\n.rs-bef p{margin:2px 0 0;font-size:13px;color:var(--ink2);overflow-wrap:anywhere;}\n.rs-stufe{font-size:12px;color:var(--ink3);}\n.rs-gc{border:1px solid var(--line);border-radius:12px;padding:8px 12px;display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;}\n.rs-gc legend{font-size:13px;color:var(--ink2);padding:0 4px;}\n.rs-gc label,.rs-vgc{display:inline-flex;align-items:center;gap:8px;font-size:14px;min-height:36px;cursor:pointer;}\n.rs-gc input,.rs-vgc input{width:20px;height:20px;margin:0;}\n.rs-kn{flex-wrap:wrap;}\n.rs-wie summary{cursor:pointer;font-size:13px;color:var(--ink2);}\n.rs-wie ol{margin:8px 0 0;padding-left:18px;display:grid;gap:4px;font-size:13px;color:var(--ink2);}\n/* Im Ablauf des Vertrags */\n.rs-mini{display:inline-flex;align-items:center;gap:6px;font-size:12px;background:none;border:1px solid var(--line);border-radius:999px;padding:3px 10px;color:var(--ink2);cursor:pointer;}\n.rs-mini.rs-fehler{border-color:#d64545;color:#d64545;}\n.rs-trotzdem{margin-left:6px;background:#d64545;border-color:#d64545;color:#fff;}\n@media (prefers-reduced-motion:reduce){.rs-k:active{transform:none;}}\n\n#spoB .rs,#spoB .rs-liste{grid-template-columns:minmax(0,1fr);gap:10px}\n#spoB .rs-kopf{flex-wrap:wrap;gap:4px 12px}\n#spoB .rs-betrag{white-space:normal}\n#spoB .rs-z.rs-ok b{color:#bbd9b4}\n#spoB .rs-z.rs-fehler b,#spoB .rs-st .rs-fehler{color:#ffb498}\n#spoB .rs-z{padding:9px}\n#spoB .rs-k{padding:12px}\n#spoB .rs-filter button{font-size:13px;font-weight:700;flex:1 1 auto}\n@media(max-width:480px){\n  #spoB .rs-z b{font-size:17px}\n  #spoB .rs-filter button{padding:6px 4px}\n  .rs-st{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n  .rs-st li{flex-direction:row;text-align:left;overflow-wrap:anywhere}\n  .rs-st li i{flex:none}\n  .rs-st li span{white-space:normal;overflow:visible}\n  .rs-st li:not(:last-child)::after{display:none}\n}\n";document.head.appendChild(s);})();
/* =====================================================================
   Sportzentrale 0.99.203 · Anschrift des Partners auf Rechnungen (285_anschrift.sql, partner-deck/impressum.ts)
   Albert, 04.12.2026: „Anschrift fehlt“ soll sich nicht stauen. Erst Vertrag und Firmenakte (geschieht von selbst auf dem Server),
   dann ein Vorschlag aus dem Impressum der Website. Den Vorschlag übernimmt erst jemand aus dem Partner-Team, vorher lässt er sich korrigieren.
   Im Blatt der Rechnung (svm145) steht dafür der Abschnitt „Anschrift“.
   ===================================================================== */
const AS_QUELLE = { vertrag:'Von selbst ergänzt aus dem Vertrag.', firmenakte:'Von selbst ergänzt aus der Firmenakte.', netz:'Aus dem Impressum, im Partner-Team bestätigt.' };
const asHost = u => { try{ return new URL(u).host.replace(/^www\./, ''); }catch(e){ return ''; } };

function asAbschnitt(r){
  if(!r || r.status !== 'offen') return '';
  const fehlt = !r.strasse || !r.ort, v = r.vorschlag, su = r.suche;
  if(!fehlt) return `<section class="as" aria-label="Anschrift"><h3 class="rs-h">Anschrift</h3>
    <p class="as-adr"><b>${rsE(r.firma || '')}</b><br>${rsE(r.strasse)}<br>${rsE(r.ort)}</p>
    ${r.anschrift_quelle && AS_QUELLE[r.anschrift_quelle] ? `<p class="as-q">${SVI('check')} ${rsE(AS_QUELLE[r.anschrift_quelle])}</p>` : ''}</section>`;
  if(r.verschickt) return '';
  if(v) return `<section class="as as-vor" aria-label="Anschrift"><h3 class="rs-h">Anschrift fehlt <small>Vorschlag aus dem Impressum</small></h3>
    <p class="note">In Vertrag und Firmenakte steht keine Anschrift. Im Impressum von ${rsE(asHost(v.quelle) || 'der Website')} steht diese. Bitte prüfen, bei Bedarf korrigieren und übernehmen.</p>
    <div class="as-felder">
      <label>Straße und Hausnummer<input id="asStr" autocomplete="off" value="${rsE(v.strasse || '')}"></label>
      <label>PLZ und Ort<input id="asOrt" autocomplete="off" inputmode="text" value="${rsE(v.ort || '')}"></label></div>
    ${v.auszug ? `<p class="as-auszug"><span>Steht so im Impressum:</span> ${rsE(v.auszug)}</p>` : ''}
    ${v.quelle ? `<p class="as-quelle"><a href="${rsE(v.quelle)}" target="_blank" rel="noopener noreferrer">${SVI('link')} Impressum öffnen</a></p>` : ''}
    <p class="as-wirkung">Übernehmen trägt die Anschrift in die Firmenakte ein und in alle offenen Rechnungen dieses Partners, die noch nicht verschickt sind. Danach baut die Straße neu.</p>
    <div class="btnrow"><button type="button" class="btn" id="asJa" data-as="${rsE(v.id)}">${SVI('check')} Übernehmen</button>
      <button type="button" class="btn ghost" id="asNein" data-as="${rsE(v.id)}">Verwerfen</button></div></section>`;
  return `<section class="as as-leer" aria-label="Anschrift"><h3 class="rs-h">Anschrift fehlt</h3>
    <p class="note">In Vertrag und Firmenakte steht keine Anschrift.${su && su.status === 'nichts' ? ` Letzte Suche im Netz ${rsE(rsZeit(su.gesucht_am))}: ${rsE(su.grund || 'nichts gefunden')}.` : ''}
      ${r.web ? '' : ' Ohne Website sucht die App über die Adresse der Mail.'}</p>
    <div class="btnrow"><button type="button" class="btn ghost" id="asSuchen">${SVI('search')} Im Impressum suchen</button></div></section>`;
}

if(typeof rsBlatt === 'function'){ const _rb146 = rsBlatt;
  rsBlatt = function(r){ const h = _rb146.apply(this, arguments), a = asAbschnitt(r); if(!a) return h;
    const i = h.indexOf('<h3 class="rs-h">Prüfer'); return i < 0 ? h + a : h.slice(0, i) + a + h.slice(i); }; }

if(typeof rsOeffnen === 'function'){ const _ro146 = rsOeffnen;
  rsOeffnen = async function(id){ await _ro146.apply(this, arguments);
    const M = document.getElementById('modal'); if(!M || !M.querySelector('.as')) return;
    const msg = t => { const m = M.querySelector('#rsMsg'); if(m) m.textContent = t || ''; };
    const neu = async t => { if(t) kToast(t); RS.laden = null; await rsLaden(true).catch(() => {}); closeOverlay();
      const B = document.getElementById('spoB'); if(B && typeof SPO !== 'undefined' && SPO.view === 'rstrasse') rsZeigen(B); setTimeout(() => rsOeffnen(id), 120); };
    const ja = M.querySelector('#asJa'), nein = M.querySelector('#asNein'), such = M.querySelector('#asSuchen');
    if(ja) ja.onclick = async () => { const st = (M.querySelector('#asStr').value || '').trim(), o = (M.querySelector('#asOrt').value || '').trim();
      if(!st || !/^\d{5}\s+\S/.test(o)){ msg('Bitte Straße mit Hausnummer und PLZ mit Ort angeben.'); return; }
      ja.disabled = true; if(nein) nein.disabled = true; msg('Wird übernommen …');
      try{ const x = await svtRpc('anschrift_vorschlag_entscheiden', { p_id:ja.dataset.as, p_uebernehmen:true, p_strasse:st, p_ort:o });
        try{ await SVB.sb.functions.invoke('partner-deck', { body:{ produktion:id } }); }catch(e){}
        neu(`✓ Anschrift übernommen${x && x.rechnungen > 1 ? `, ${x.rechnungen} Rechnungen neu gebaut` : ', Rechnung neu gebaut'}`); }
      catch(e){ ja.disabled = false; if(nein) nein.disabled = false; msg(String((e && e.message) || e)); } };
    if(nein) nein.onclick = async () => { nein.disabled = true; msg('');
      try{ await svtRpc('anschrift_vorschlag_entscheiden', { p_id:nein.dataset.as, p_uebernehmen:false }); neu('Vorschlag verworfen'); }
      catch(e){ nein.disabled = false; msg(String((e && e.message) || e)); } };
    if(such) such.onclick = async () => { such.disabled = true; msg('Liest das Impressum …');
      try{ const { data, error } = await SVB.sb.functions.invoke('partner-deck', { body:{ anschrift:id } }); if(error) throw error;
        if(!data || !data.ok) throw new Error((data && (data.fehler || data.error)) || 'Suche ging nicht');
        if(data.akte) return neu('✓ Anschrift aus der Firmenakte ergänzt, Rechnung neu gebaut');
        const v = data.vorschlag; if(v && v.status === 'offen') return neu('Vorschlag gefunden, bitte prüfen');
        such.disabled = false; msg((v && v.grund) ? v.grund + '. Bitte in der Firmenakte nachtragen.' : 'Nichts gefunden. Bitte in der Firmenakte nachtragen.'); }
      catch(e){ such.disabled = false; msg(String((e && e.message) || e)); } };
  }; }

/* Karte in der Übersicht: Vorschlag liegt bereit */
if(typeof rsKarte === 'function'){ const _rk146 = rsKarte;
  rsKarte = function(r){ const h = _rk146.apply(this, arguments); if(!r || !r.vorschlag || r.status !== 'offen' || r.verschickt) return h;
    const i = h.lastIndexOf('</button>'); return i < 0 ? h : h.slice(0, i) + `<span class="as-mini">${SVI('home')} Anschrift vorgeschlagen, bitte bestätigen</span>` + h.slice(i); }; }

(function(){var s=document.createElement('style');s.textContent="/* 0.99.203 · Anschrift des Partners im Blatt der Rechnung (svm146.js) */\n.as{display:grid;gap:8px;}\n.as .rs-h small{font-weight:600;color:var(--ink3);}\n.as-adr{margin:0;line-height:1.45;overflow-wrap:anywhere;}\n.as-q{margin:0;display:flex;align-items:center;gap:6px;font-size:13px;color:var(--ink3);}\n.as-q svg{width:14px;height:14px;color:#1f8a4c;flex:none;}\n.as-vor{border:1px solid #d9a13a;border-radius:14px;padding:12px 14px;box-shadow:inset 4px 0 0 #d9a13a;}\n.as-leer{border:1px solid var(--line);border-radius:14px;padding:12px 14px;}\n.as .note{margin:0;max-width:62ch;}\n.as-felder{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:8px;}\n.as-felder label{display:grid;gap:4px;font-size:12px;font-weight:600;color:var(--ink2);}\n.as-felder input{font-size:16px;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card,#26312e);color:inherit;width:100%;box-sizing:border-box;}\n@media (max-width:560px){.as-felder{grid-template-columns:1fr;}}\n.as-auszug{margin:0;font-size:13px;color:var(--ink2);background:var(--bg2, rgba(0,0,0,.035));border-radius:10px;padding:8px 10px;overflow-wrap:anywhere;}\n.as-auszug span{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ink3);margin-bottom:2px;}\n.as-quelle{margin:0;font-size:13px;}\n.as-quelle a{display:inline-flex;align-items:center;gap:6px;min-height:44px;}\n.as-quelle svg{width:14px;height:14px;}\n.as-wirkung{margin:0;font-size:12px;color:var(--ink3);max-width:62ch;}\n.as-mini{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#9a6a12;}\n.as-mini svg{width:13px;height:13px;}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.207 · Merchandise unter Kommunikation und Marketing
   Lukas, 07.12.2026: „Das Thema Drops ist bei Partner gelandet. Das gehört aber in Kommunikation und Marketing unter einen
   Bereich Merchandise.“ Dazu: Der Ordner heißt „Kommunikation und Marketing“, die Shop-Finanzen ziehen mit, Merchandise hat
   Unterreiter, damit später mehr dazukommen kann, die Rechte bleiben, wie sie sind.
   - Eigene Seite „Merchandise“ (Reiter merch) im Ordner Kommunikation und Marketing, hinter dem Bildarchiv.
   - Unterreiter: „Drops“ (svm137.js, Admin oder Recht „shop“) und „Shop-Finanzen“ (svm56.js, Admin, Vorstand oder Recht „shop“).
     Wer keinen davon sieht, sieht auch die Seite nicht.
   - Im Partner-Bereich gibt es beide Reiter nicht mehr. Steht SPO.view noch auf drops oder shopfin, öffnet sich Merchandise.
   - Adressen #drops (Mitteilung „Drop zu“) und #merch führen hierher, ebenso der Knopf „Zur Bestellübersicht“ in Mitteilungen.
   Neuer Unterreiter: in merSichten() eintragen, eigene Prüfung wie drpAn()/sfAn(), Zeichnen in merRender().
   ===================================================================== */
const MER = { sicht:null };
const MER_GRUPPE = 'Kommunikation und Marketing';
function merSichten(){ const t = [];
  try{ if(drpDarf()) t.push(['drops', 'Drops']); }catch(e){}
  try{ if(sfDarf()) t.push(['shopfin', 'Shop-Finanzen']); }catch(e){}
  return t; }
const merDarf = () => merSichten().length > 0;
try{ SV_PAGES.merch = ['Merchandise', 'Drops, Vorbestellungen und was der Shop einbringt']; SV_TBL.merch = ['shirt', 'Merch']; }catch(e){}
// Menü: hinter dem Bildarchiv. N77_GRP ist eine Kopie von S115_BEREICHE (svm115, svm119, svm140), darum beide.
const merHinter = L => { if(!L || L.includes('merch')) return; const i = Math.max(L.indexOf('studio'), L.indexOf('plakat'), L.indexOf('bildarchiv')); L.splice(i < 0 ? L.length : i + 1, 0, 'merch'); };
try{ merHinter(N77_GRP[MER_GRUPPE]); }catch(e){}
try{ const K = S115_BEREICHE.find(x => x[0] === MER_GRUPPE); if(K) merHinter(K[1]); }catch(e){}
{ const _ta147 = svTabAllowed; svTabAllowed = function(t){ return t === 'merch' ? merDarf() : _ta147.apply(this, arguments); }; }
{ const _gt147 = goTab; goTab = function(tab){ const r = _gt147.apply(this, arguments);
    try{ if(svCurTab() === 'merch') merRender(); }catch(e){ console.warn('Merchandise', e); } return r; }; }

function merPanel(){ return document.getElementById('panel-merch'); }
function merRender(){ const P = merPanel(); if(!P || svCurTab() !== 'merch') return;
  const tabs = merSichten();
  if(!tabs.length){ P.innerHTML = '<div class="card"><div class="empty">Merchandise sehen Admins, der Vorstand und wer den Shop betreut.</div></div>'; return; }
  if(!tabs.some(t => t[0] === MER.sicht)) MER.sicht = tabs[0][0];
  const einzel=tabs.length===1;
  P.innerHTML = `<header class="orgTitel" data-werk="merch"><small>${einzel?'Merchandise':'Kommunikation'}</small><h2>${einzel?svEsc(tabs[0][1]):'Merchandise'}</h2></header>
    <div class="mer-kopf"${einzel?' hidden':''}><div class="ba-sichten mer-sichten" role="tablist" aria-label="Merchandise">${tabs.map(([k,t])=>`<button type="button" role="tab" id="mer-${k}" aria-controls="merB" tabindex="${MER.sicht===k?0:-1}" data-mersicht="${k}" aria-selected="${MER.sicht===k}">${svEsc(t)}</button>`).join('')}</div></div>
    <div id="merB"${einzel?'':' role="tabpanel" aria-labelledby="mer-'+MER.sicht+'"'}></div>`;
  P.querySelectorAll('[data-mersicht]').forEach((b,i)=>{
    const waehlen=k=>{
      if(MER.sicht===k)return;
      MER.sicht=k;merRender();P.querySelector('[aria-selected=true]')?.focus({preventScroll:true});
    };
    b.onclick=()=>waehlen(b.dataset.mersicht);
    b.onkeydown=e=>{
      const index={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(index===undefined)return;
      e.preventDefault();waehlen(tabs[index][0]);
    };
  });
  const B = P.querySelector('#merB');
  if(MER.sicht === 'drops') drpRender(B); else if(MER.sicht === 'shopfin') sfRender(B); }
// Von überall: Merchandise mit einem Unterreiter öffnen
function merOeffnen(sicht){ if(sicht) MER.sicht = sicht; try{ if(typeof closeOverlay === 'function' && document.querySelector('#overlay.open')) closeOverlay(); }catch(e){}
  if(svCurTab() === 'merch') merRender(); else goTab('merch'); }

// Alte Wege in den Partner-Bereich (gespeicherte Ansicht, ältere Links) landen hier
{ const _sb147 = spoBody; spoBody = function(){ if(SPO.view === 'drops' || SPO.view === 'shopfin'){ const v = SPO.view; SPO.view = 'zentrale'; if(merSichten().some(t => t[0] === v)){ merOeffnen(v); return; } } return _sb147.apply(this, arguments); }; }

// Adresse #merch
function merAusAdresse(){ if(location.hash !== '#merch') return; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate');
    if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done') && typeof SVU !== 'undefined' && SVU && SVU.id){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} if(merDarf()) merOeffnen(); }
    else if(Date.now() - t0 < 60000) setTimeout(los, 400); };
  los(); }
window.addEventListener('hashchange', merAusAdresse);
{ const _si147 = svInit; svInit = function(){ const r = _si147.apply(this, arguments); merAusAdresse(); return r; }; }

(function(){var s=document.createElement('style');s.textContent="/* Merchandise (0.99.207): Unterreiter wie im Bildarchiv (.ba-sichten aus svm140.css) */\n.mer-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 14px;}\n#panel-merch .orgTitel[data-werk=merch]{--weg:url('partner/k-trikot-hinten.webp');min-height:120px}\n#panel-merch .orgTitel h2{font:800 clamp(32px,6vw,42px)/1.05 Heim,system-ui;letter-spacing:0}\n#panel-merch .mer-kopf[hidden]{display:none!important}\n#panel-merch .mer-sichten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-width:480px;width:100%;padding:0;background:none;border:0}\n#panel-merch .mer-sichten button,#panel-merch .drp-sprung button,#panel-merch #merB .chip{\n min-height:44px!important;padding:8px 10px!important;border-radius:14px!important;\n background:#2e3b37!important;color:#f1f5ef!important;border:0!important;\n font:650 14px/1.3 InterV,system-ui;white-space:normal;cursor:pointer\n}\n#panel-merch .mer-sichten button[aria-selected=true],#panel-merch #merB .chip.on,#panel-merch #merB :is(#dgaStart,#sfXlsx){\n background:#c7dfbb!important;color:#17241e!important\n}\n#panel-merch #merB>.card{background:#202829!important;color:#f1f5ef!important;box-shadow:none!important;border:none!important;border-radius:18px;padding:clamp(12px,3vw,20px);min-width:0;overflow-wrap:anywhere}\n#panel-merch #merB :is(.drp-k,.sf-k){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:8px}\n#panel-merch #merB :is(.drp-t,.sf-t){border:0;background:#2e3b37;padding:12px;border-radius:14px}\n#panel-merch #merB :is(.drp-t,.sf-t) b{font:800 clamp(22px,5vw,29px)/1.15 Heim,system-ui;font-variant-numeric:tabular-nums}\n#panel-merch #merB :is(.drp-t,.sf-t) :is(span,small){color:#bed0c4;line-height:1.35}\n#panel-merch #merB :is(.drp-gut,.sf-t.gut) b{color:#c7dfbb}\n#panel-merch #merB :is(.drp-warn,.sf-t.p) b{color:#ffbe87}\n#panel-merch #merB :is(.btn,input,select){min-height:44px!important;height:auto;max-width:100%;min-width:0;box-sizing:border-box}\n#panel-merch #merB :is(input,select){font:500 16px/1.25 InterV,system-ui;color-scheme:dark;background:#2e3b37;color:#f1f5ef}\n#panel-merch #merB .btn{white-space:normal;line-height:1.3}\n#panel-merch :is(button,input,select,[tabindex]):focus-visible{outline:3px solid #ffbe87;outline-offset:-3px}\n#panel-merch #merB :is(.trh,.drp-h){font:800 24px/1.12 Heim,system-ui;letter-spacing:0}\n@media(max-width:600px){\n #panel-merch #merB :is(.drp-k,.sf-k){grid-template-columns:repeat(2,minmax(0,1fr))}\n #panel-merch #merB .btnrow{display:flex;flex-wrap:wrap;gap:6px}\n #panel-merch #merB .btnrow>.btn{flex:1 1 150px}\n}\n#panel-merch .orgTitel[data-werk=merch]{\n background:linear-gradient(95deg,#14211f 5%,#14211fbe 48%,#14211f05 82%),var(--weg) right 6% top 12px/auto 168% no-repeat,linear-gradient(110deg,#182220,#34453e)!important\n}\n#panel-merch #merB .trh{font-size:24px!important;line-height:1.15!important}\n#panel-merch #merB .btn.ghost{background:#34453e!important;color:#f1f5ef!important}\n#panel-merch .mer-kopf[hidden]+#merB .sf-kopf h3{display:none}\n#panel-merch .mer-kopf[hidden]+#merB .sf-kopf .note{margin:0}\n@media(min-width:800px){\n #panel-merch .orgTitel[data-werk=merch]{background-position:center,right 12% top 12px,center!important}\n}\n\n/* Sechs Kennzahlen ohne einzelne Restkachel. */\n#panel-merch #merB .sf-k{grid-template-columns:repeat(2,minmax(0,1fr))}\n@media(min-width:740px){#panel-merch #merB .sf-k{grid-template-columns:repeat(3,minmax(0,1fr))}}\n#panel-merch #merB .sf-t b{overflow-wrap:anywhere}\n";document.head.appendChild(s);})();
/* 0.99.211 · Drop: Zahlung im Reiter Drops (287_drop_zahlung.sql, Funktion drop-zahlung)
   Albert, 01.12.2026: „Erst Bezahlung. Drop rum. Brauchen Geld vor Bestellung.“ Albert, 07.12.2026: Bestätigungsmails mit Bezahlung.
   Unter der Bestellübersicht: offen und bezahlt mit Summen, je Rechnung „Bezahlt eintragen“ (danach geht die Bestätigung mit der bezahlten
   Rechnung raus), Versand der Rechnungen und Erinnerungen. An echte Besteller geht erst etwas, wenn Albert den Drop freigegeben hat.
   Daten: app_drop_zahlungen(slug), app_drop_bezahlt(id, art, datum, cent, notiz), app_drop_senden(slug, art). Adressen und E-Mails nur im Blatt. */
const DRZ = { slug:null, d:null, fehler:'', filter:'offen', laedt:false, frage:null };
const DRZ_ST = { offen:'Offen', bezahlt:'Bezahlt', storniert:'Storniert' };
const DRZ_ART = { ueberweisung:'Überweisung', paypal:'PayPal', bar:'Bar' };
const DRZ_MAIL = { rechnung:'Rechnung', erinnerung1:'Erinnerung 1', erinnerung2:'Erinnerung 2', bezahlt:'Bestätigung' };
const drzEur = c => (Number(c || 0) / 100).toLocaleString('de-DE', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' €';
const drzTag = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; };
const drzZeit = s => { if(!s) return ''; const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('de-DE', { day:'2-digit', month:'2-digit' }) + ' ' + d.toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' }); };
const drzHeute = () => new Date().toLocaleDateString('sv-SE', { timeZone:'Europe/Berlin' });
const drzIc = n => (typeof SVI === 'function' ? SVI(n) : '');

async function drzLaden(slug){
  DRZ.laedt = true;
  try{ DRZ.d = await svtRpc('app_drop_zahlungen', { p_slug:slug }); DRZ.slug = slug; DRZ.fehler = ''; }
  catch(e){ DRZ.d = null; DRZ.slug = slug; DRZ.fehler = (e && e.message) || String(e); }
  finally{ DRZ.laedt = false; } }

/* Abschnitt unter der Bestellübersicht; ohne eingerichtete Zahlung erscheint nichts */
function drzAbschnitt(B){
  const box = B.querySelector('.drp'); if(!box || !DRP.slug) return;
  let el = box.querySelector('#drzBox'); if(!el){ el = document.createElement('section'); el.id = 'drzBox'; el.className = 'drz'; el.setAttribute('aria-label', 'Zahlung');
    const h = box.querySelector('.drp-h'); box.insertBefore(el, h || null); }
  if(DRZ.slug !== DRP.slug || (!DRZ.d && !DRZ.fehler)){
    el.innerHTML = '<p class="note">Lade Zahlung …</p>';
    if(!DRZ.laedt){ const s = DRP.slug; drzLaden(s).then(() => { if(DRP.slug === s && B.isConnected) drzAbschnitt(B); }); }
    return; }
  if(DRZ.fehler){ el.innerHTML = `<h4 class="drp-h">Zahlung</h4><p class="note">⚠️ ${svEsc(DRZ.fehler)}</p>`; return; }
  const D = DRZ.d, c = D.cfg; if(!c){ el.remove(); return; }
  const R = D.rechnungen || [], S = D.summe || {};
  const gesperrt = !c.freigabe && !c.test;
  const testAn = (c.einstellung && Array.isArray(c.einstellung.test_an)) ? c.einstellung.test_an : [];
  const ohneMail = R.filter(r => r.status === 'offen' && !(r.mails && r.mails.rechnung)).length;
  const offenMitMail = k => R.filter(r => r.status === 'offen' && r.mails && r.mails.rechnung && !r.mails[k]).length;
  const modus = c.freigabe ? '<span class="drz-modus drz-frei">Freigegeben</span> Mails gehen an alle Besteller.'
    : c.test ? `<span class="drz-modus drz-test">Testmodus</span> Mails gehen nur an ${testAn.map(svEsc).join(', ') || 'niemanden'}.`
    : '<span class="drz-modus drz-zu">Gesperrt</span> Der Versand an die Besteller ist noch nicht freigegeben. Das gibt Albert frei.';
  const L = R.filter(r => DRZ.filter === 'alle' || r.status === DRZ.filter);
  const zeile = r => { const m = r.mails || {}, f = Object.keys(m).filter(k => /_fehler$/.test(k));
    const marken = Object.keys(DRZ_MAIL).filter(k => m[k] && m[k].stand === 'ok').map(k => `<i title="${svEsc(DRZ_MAIL[k] + ' am ' + drzZeit(m[k].at))}">${svEsc(DRZ_MAIL[k])}</i>`).join('');
    return `<button type="button" class="drz-z drz-${r.status}" data-drzid="${svEsc(r.id)}">
      <span class="drz-z-k"><b>${svEsc(r.name)}</b><small>${svEsc(r.rechnungsnr)} · ${(r.teile || []).length} ${(r.teile || []).length === 1 ? 'Teil' : 'Teile'}${r.status === 'bezahlt' ? ' · ' + svEsc(DRZ_ART[r.zahlart] || '') + ' am ' + svEsc(drzTag(r.bezahlt_am)) : ''}</small>
        <span class="drz-marken">${marken || '<i class="leer">noch keine Mail</i>'}${f.length ? '<i class="fehl">Versand fehlgeschlagen</i>' : ''}</span></span>
      <span class="drz-z-eur">${drzEur(r.brutto_cent)}</span><span class="drz-st">${DRZ_ST[r.status] || svEsc(r.status)}</span></button>`; };
  const knopf = (art, text, n) => `<button type="button" class="btn${art === 'rechnung' ? '' : ' ghost'}" data-drzsend="${art}"${gesperrt || !n ? ' disabled' : ''}>${drzIc('mail')} ${text}${n ? ` <span class="drz-n">${n}</span>` : ''}</button>`;
  el.innerHTML = `<h4 class="drp-h">Zahlung</h4>
    <p class="note drz-modus-z">${modus}${c.frist ? ` Frist: <b>${svEsc(drzTag(c.frist))}</b>.` : ''}</p>
    <div class="drp-k">
      <div class="drp-t${S.n_offen ? ' drp-warn' : ''}"><span>Offen</span><b>${drzEur(S.offen)}</b><small>${S.n_offen || 0} ${S.n_offen === 1 ? 'Rechnung' : 'Rechnungen'}</small></div>
      <div class="drp-t drp-gut"><span>Bezahlt</span><b>${drzEur(S.bezahlt)}</b><small>${S.n_bezahlt || 0} ${S.n_bezahlt === 1 ? 'Rechnung' : 'Rechnungen'}</small></div>
    </div>
    <div class="btnrow drz-send">${knopf('rechnung', R.length ? 'Rechnungen verschicken' : 'Rechnungen erstellen und verschicken', R.length ? ohneMail : 1)}${knopf('erinnerung1', 'Erinnerung 1', offenMitMail('erinnerung1'))}${knopf('erinnerung2', 'Erinnerung 2', offenMitMail('erinnerung2'))}</div>
    <p class="drp-frage" id="drzFrage" hidden></p>
    ${R.length ? `<div class="drp-chips drz-filter" role="group" aria-label="Zahlung filtern">${[['offen', 'Offen'], ['bezahlt', 'Bezahlt'], ['alle', 'Alle']].map(([k, l]) => `<button type="button" class="chip${DRZ.filter === k ? ' on' : ''}" data-drzf="${k}" aria-pressed="${DRZ.filter === k}">${l}</button>`).join('')}</div>
      <div class="drp-liste drz-liste">${L.length ? L.map(zeile).join('') : '<p class="note">Keine Rechnung in diesem Stand.</p>'}</div>`
      : '<p class="note">Noch keine Rechnungen. Sie entstehen beim ersten Verschicken, eine je Bestellung.</p>'}`;
  el.querySelectorAll('[data-drzf]').forEach(b => b.onclick = () => { DRZ.filter = b.dataset.drzf; drzAbschnitt(B); });
  el.querySelectorAll('[data-drzid]').forEach(b => b.onclick = () => drzBlatt(b.dataset.drzid, B));
  el.querySelectorAll('[data-drzsend]').forEach(b => b.onclick = () => {
    const art = b.dataset.drzsend, n = art === 'rechnung' ? (R.length ? ohneMail : null) : offenMitMail(art), f = el.querySelector('#drzFrage');
    const wer = c.freigabe ? (n == null ? 'alle Besteller' : `${n} ${n === 1 ? 'Person' : 'Personen'}`) : 'die Testadresse';
    f.hidden = false; f.innerHTML = `${svEsc(DRZ_MAIL[art])} jetzt an ${wer} schicken? Jede Mail geht nur einmal raus. <span class="btnrow"><button type="button" class="btn" id="drzJa">Ja, schicken</button><button type="button" class="btn ghost" id="drzNein">Nein</button></span>`;
    f.querySelector('#drzNein').onclick = () => { f.hidden = true; };
    f.querySelector('#drzJa').onclick = async () => { f.querySelector('#drzJa').disabled = true;
      try{ await svtRpc('app_drop_senden', { p_slug:DRP.slug, p_art:art }); kToast('✓ Versand läuft, gleich steht er hier'); f.hidden = true;
        setTimeout(async () => { await drzLaden(DRP.slug); if(B.isConnected) drzAbschnitt(B); }, 6000); }
      catch(e){ f.innerHTML = '⚠️ ' + svEsc((e && e.message) || String(e)); } }; }); }

/* Blatt je Rechnung: Anschrift und E-Mail nur hier; Zahlung eintragen mit Zahlart, Datum und Betrag */
function drzBlatt(id, B){
  const r = ((DRZ.d && DRZ.d.rechnungen) || []).find(x => x.id === id); if(!r) return;
  const m = r.mails || {};
  const verlauf = Object.keys(DRZ_MAIL).filter(k => m[k]).map(k => `<li>${svEsc(DRZ_MAIL[k])}: ${m[k].stand === 'ok' ? 'verschickt ' + svEsc(drzZeit(m[k].at)) : 'wird gerade verschickt'}</li>`)
    .concat(Object.keys(m).filter(k => /_fehler$/.test(k)).map(k => `<li class="fehl">${svEsc(DRZ_MAIL[k.replace(/_fehler$/, '')] || k)}: fehlgeschlagen (${svEsc(m[k].fehler || '')})</li>`)).join('');
  const M = svModal(`<div class="drp-sheet drz-sheet"><h2>${svEsc(r.name)}</h2>
    <p class="msub">Rechnung <b>${svEsc(r.rechnungsnr)}</b> · ${drzEur(r.brutto_cent)} · <span class="drz-st drz-${r.status}">${DRZ_ST[r.status] || ''}</span></p>
    <div class="drp-adr"><div>${svEsc(r.strasse || '')}<br>${svEsc([r.plz, r.ort].filter(Boolean).join(' '))}</div><div><a href="mailto:${svEsc(r.email)}">${svEsc(r.email)}</a></div></div>
    <div class="drp-teile">${(r.teile || []).map(t => `<div class="drp-teil"><div><b>${svEsc(typeof drpGrName === 'function' ? drpGrName(t.groesse) : t.groesse)}</b><small>${drzEur(t.cent)} · Nr. ${t.nr}</small></div></div>`).join('')}</div>
    ${verlauf ? `<h4 class="drp-h">Mails</h4><ul class="drz-verlauf">${verlauf}</ul>` : ''}
    ${r.status === 'bezahlt' ? `<p class="note">Bezahlt per ${svEsc(DRZ_ART[r.zahlart] || '')} am ${svEsc(drzTag(r.bezahlt_am))}, eingegangen ${drzEur(r.eingang_cent)}${r.zahl_notiz ? ' · ' + svEsc(r.zahl_notiz) : ''}.</p>` : ''}
    ${r.status === 'offen' ? `<h4 class="drp-h">Zahlung eintragen</h4>
      <div class="drz-form">
        <label>Zahlart<select id="drzArt"><option value="ueberweisung">Überweisung</option><option value="paypal">PayPal</option><option value="bar">Bar</option></select></label>
        <label>Eingang am<input type="date" id="drzDatum" value="${drzHeute()}" max="${drzHeute()}"></label>
        <label>Betrag in €<input type="text" inputmode="decimal" id="drzBetrag" value="${(r.brutto_cent / 100).toFixed(2).replace('.', ',')}"></label>
        <label class="drz-notiz">Notiz (freiwillig)<input type="text" id="drzNotiz" maxlength="300" placeholder="z. B. Buchung vom Kontoauszug"></label>
      </div>
      <p class="note drz-hinweis">${(c => c && c.freigabe ? `Danach bekommt ${svEsc(r.name.split(/\s+/)[0] || 'die Person')} die Bestätigung mit der bezahlten Rechnung.`
        : c && c.test ? 'Im Testmodus geht die Bestätigung nur an die Testadresse.' : 'Solange der Drop gesperrt ist, geht keine Bestätigung raus.')(DRZ.d.cfg)}</p>
      <div class="btnrow"><button type="button" class="btn" id="drzBezahlt">${drzIc('check')} Bezahlt eintragen</button></div>
      <p class="drp-frage" id="drzFehler" hidden></p>` : ''}</div>`);
  const k = M.querySelector('#drzBezahlt'); if(!k) return;
  k.onclick = async () => {
    const roh = String(M.querySelector('#drzBetrag').value || '').trim().replace(/\./g, '').replace(',', '.'), cent = Math.round(Number(roh) * 100), fe = M.querySelector('#drzFehler');
    if(!roh || !isFinite(cent) || cent < r.brutto_cent){ fe.hidden = false; fe.textContent = `Der Betrag muss mindestens ${drzEur(r.brutto_cent)} sein.`; return; }
    k.disabled = true;
    try{ await svtRpc('app_drop_bezahlt', { p_id:r.id, p_art:M.querySelector('#drzArt').value, p_datum:M.querySelector('#drzDatum').value || null, p_cent:cent, p_notiz:M.querySelector('#drzNotiz').value || null });
      kToast('✓ Bezahlt eingetragen'); closeOverlay(); await drzLaden(DRP.slug); if(B.isConnected) drzAbschnitt(B);
      setTimeout(async () => { await drzLaden(DRP.slug); if(B.isConnected) drzAbschnitt(B); }, 6000); }
    catch(e){ k.disabled = false; fe.hidden = false; fe.textContent = '⚠️ ' + ((e && e.message) || String(e)); } }; }

/* An die Bestellübersicht hängen: nach jedem Zeichnen; „Neu laden“ und Drop-Wechsel laden auch die Zahlung neu */
if(typeof drpZeichnen === 'function'){
  const _z148 = drpZeichnen;
  drpZeichnen = function(B){ _z148.apply(this, arguments);
    try{ const n = B.querySelector('#drpNeu'); if(n){ const alt = n.onclick; n.onclick = () => { DRZ.d = null; DRZ.slug = null; if(alt) alt(); }; }
      drzAbschnitt(B); }catch(e){ console.warn('Drop-Zahlung', e); } }; }

(function(){var s=document.createElement('style');s.textContent="/* 0.99.211 · Drop: Zahlung im Reiter Drops (svm148.js) */\n.drz{display:block;}\n.drz-modus-z{margin:0 0 4px;max-width:70ch;}\n.drz-modus{display:inline-block;padding:2px 9px;border-radius:999px;font-weight:700;font-size:12.5px;border:1px solid var(--line2);margin-right:4px;}\n.drz-modus.drz-frei{background:rgba(34,197,94,.16);border-color:rgba(34,197,94,.5);}\n.drz-modus.drz-test{background:rgba(234,179,8,.14);border-color:rgba(234,179,8,.45);}\n.drz-modus.drz-zu{background:rgba(148,163,196,.12);}\n.drz-send{margin:4px 0 8px;}\n.drz-send .btn[disabled]{opacity:.5;cursor:not-allowed;}\n.drz-n{display:inline-block;min-width:20px;padding:0 6px;border-radius:999px;background:rgba(148,163,196,.22);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;}\n.drz-filter{margin:8px 0;}\n.drz-z{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid var(--line2);background:rgba(148,163,196,.05);color:inherit;font:inherit;cursor:pointer;min-height:48px;}\n.drz-z-k{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}\n.drz-z-k b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.drz-z-k small{color:var(--ink3);font-size:12.5px;}\n.drz-z-eur{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;}\n.drz-st{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--line2);white-space:nowrap;}\n.drz-bezahlt .drz-st,.drz-st.drz-bezahlt{background:rgba(34,197,94,.16);border-color:rgba(34,197,94,.5);}\n.drz-offen .drz-st,.drz-st.drz-offen{background:rgba(234,179,8,.14);border-color:rgba(234,179,8,.45);}\n.drz-storniert{opacity:.6;}\n.drz-marken{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px;}\n.drz-marken i{font-style:normal;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;background:rgba(148,163,196,.14);color:var(--ink2);}\n.drz-marken i.leer{background:none;padding:0;color:var(--ink3);font-weight:600;}\n.drz-marken i.fehl{background:rgba(239,68,68,.16);color:inherit;}\n.drz-verlauf{margin:0 0 8px;padding-left:18px;font-size:13.5px;line-height:1.5;}\n.drz-verlauf .fehl{color:#c2410c;}\n.drz-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;}\n.drz-form label{display:grid;gap:4px;font-size:12px;font-weight:600;color:var(--ink2);}\n.drz-form .drz-notiz{grid-column:1/-1;}\n.drz-form select,.drz-form input{font-size:16px;min-height:44px;padding:8px 10px;border:1px solid var(--line2);border-radius:10px;background:var(--card,#26312e);color:inherit;width:100%;box-sizing:border-box;}\n.drz-hinweis{margin:8px 0 0;max-width:62ch;}\n@media (max-width:560px){.drz-z{flex-wrap:wrap;}.drz-z-k{flex-basis:100%;}}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.219 · Jugendspieler in der App (295_jugend_konten.sql, eltern.html, admin-users Aktion jugend_einwilligung)
   Albert, 08.12.2026: „Jugendtrainer dürfen ihre Jungs einladen.“ Das Kind bekommt ein eigenes Konto, die Eltern
   unterschreiben vorher die Einwilligung, und wir legen sie für jedes Kind ab. Sichtbar ist nur die eigene Mannschaft.
   - Trainer: in der Akte eines Kindes (Teambereich, svm24) „In die App einladen“. Es entsteht ein Link für die Eltern
     (eltern.html), der 30 Tage gilt. Im Kader steht je Kind, wie weit es ist. Die abgelegte Einwilligung lässt sich ansehen
     und als Datei sichern.
   - Kind (Rolle Spieler mit profiles.jugend_spieler): Startseite und „Meine Mannschaft“ zeigen nur die Termine der eigenen
     Mannschaft für sechs Wochen, mit Zusage und Absage. Kalender, Spielerkonto und alles andere sind ausgeblendet.
   Ob ein Konto ein Kinderkonto ist, merkt sich das Gerät je Konto (sv_jkind:<id>), damit Tab-Leiste und Startseite gleich
   beim Start stimmen. Die Rechte prüft immer die Datenbank.
   ===================================================================== */
const JK = { d:null, am:0, laeuft:null, stand:{}, standAm:{} };
const jkE = v => svEsc(v == null ? '' : String(v));
const JK_GRUND = [['krank', 'krank'], ['verletzt', 'verletzt'], ['schule', 'Schule'], ['urlaub', 'Urlaub'], ['privat', 'privat'], ['ohne', 'ohne Grund']];
const JK_ART = { training:'Training', spiel:'Spiel', turnier:'Turnier', sonst:'Termin' };
function jkKey(){ try{ return 'sv_jkind:' + ((SVU && SVU.id) || ''); }catch(e){ return 'sv_jkind:'; } }
function jkIstKind(){ try{ return svRole() === 'spieler' && localStorage.getItem(jkKey()) === '1'; }catch(e){ return false; } }
function jkTag(d){ const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); if(!m) return String(d || '');
  const t = new Date(+m[1], +m[2] - 1, +m[3]), h = new Date(); h.setHours(0, 0, 0, 0); const diff = Math.round((t - h) / 864e5);
  return (diff === 0 ? 'Heute' : diff === 1 ? 'Morgen' : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][t.getDay()] + ', ' + m[3] + '.' + m[2] + '.'); }
function jkCss(){ if(document.getElementById('svm149css2')) return; const s = document.createElement('style'); s.id = 'svm149css2'; s.textContent = '#panel-meinteam.jk-an .mt-wrap{display:none}'; document.head.appendChild(s); }

/* ---------- Kinderkonto: Navigation und Startseite ---------- */
function jkAnwenden(){ if(!jkIstKind()) return;
  try{ HT_ROLLE.spieler = { h:'Für dich', z:['meinteam'] }; SV_TABBAR.spieler = ['home', 'meinteam']; }catch(e){}
  try{ HT_TEXT.meinteam = 'Termine, Zu- und Absagen'; SV_PAGES.meinteam = ['Mein Team', 'Termine der Mannschaft, Zu- und Absagen']; }catch(e){}
  try{ MT100_TABS.spieler = ['home', 'meinteam']; }catch(e){}
  try{ HZ_SICHT.jugendkind = { a:['jkHome', 'frKarte', 'svRemind'], b:[], c:[], d:[], e:[],
      weg:['sk96Karte', 'kalHome', 'szHome', 'spHome', 'sptHome', 'kbHome', 'svCockpit', 'trHome', 'sc2Home', 'e95Karte', 'prioHeute', 'shHome', 'ogHome', 'svrMeine', 'ablHeute', 'svHeute', 'appStore', 'o1karte'], listen:false }; }catch(e){} }
if(typeof hzSicht === 'function'){ const _hz149 = hzSicht; hzSicht = function(){ return jkIstKind() ? 'jugendkind' : _hz149.apply(this, arguments); }; }
jkAnwenden();

if(typeof SVB!=='undefined')SVB.sb?.auth?.onAuthStateChange?.((event,session)=>{
  const id=session?.user?.id;
  if(event==='SIGNED_OUT'||(id&&JK.standUid!==id)){JK.stand={};JK.standAm={};JK.standUid=null}
  if(event!=='SIGNED_OUT'&&(!id||!JK.uid||JK.uid===id))return;
  JK.uid=null;JK.d=null;JK.am=0;JK.laeuft=null;
  const home=document.getElementById('jkHome');
  home?.querySelector('.jk-bewegung')?.jkVerbergen?.();
  home?.remove();
});
async function jkLaden(neu){
  const uid=SVU?.id;
  if(!uid)return {ok:false,grund:'fehler'};
  if(JK.uid!==uid){JK.uid=uid;JK.d=null;JK.laeuft=null;document.getElementById('jkHome')?.remove()}
  if(JK.laeuft)return JK.laeuft;
  if(JK.d&&!neu&&Date.now()-JK.am<60000)return JK.d;
  const job=Promise.resolve().then(async()=>{
    let result;
    try{const r=await SVB.sb.rpc('jugend_mein_team');if(r.error)throw r.error;result=r.data||{ok:false}}
    catch{result={ok:false,grund:'fehler'}}
    if(JK.laeuft!==job||SVU?.id!==uid)return {ok:false,grund:'fehler'};
    JK.d=result;JK.am=Date.now();JK.laeuft=null;return result;
  });
  JK.laeuft=job;return job;
}

function jkTerminHtml(t, kurz){
  const was = (JK_ART[t.art] || 'Termin') + (t.gegner ? (t.heim === false ? ' bei ' : ' gegen ') + t.gegner : t.titel ? ': ' + t.titel : '');
  const st = t.abgesagt ? '<span class="jk-st weg">Fällt aus</span>' : t.antwort === 'ja' ? '<span class="jk-st ja">Du bist dabei</span>'
    : t.antwort === 'nein' ? `<span class="jk-st nein">Du hast abgesagt${t.grund && t.grund !== 'ohne' ? ', ' + jkE((JK_GRUND.find(g => g[0] === t.grund) || [, t.grund])[1]) : ''}</span>` : '<span class="jk-st offen">Noch offen</span>';
  return `<div class="jk-t" data-jkt="${jkE(t.id)}"><div class="jk-k"><b>${jkE(jkTag(t.datum))}${t.zeit ? ' · ' + jkE(String(t.zeit).slice(0, 5)) + ' Uhr' : ''}</b><span>${jkE(was)}</span>${t.ort && !kurz ? `<small>${jkE(t.ort)}</small>` : ''}${st}</div>
    ${t.abgesagt ? '' : `<div class="jk-b"><button type="button" class="jk-ja${t.antwort === 'ja' ? ' an' : ''}" data-jka="ja" aria-pressed="${t.antwort === 'ja'}">Dabei</button><button type="button" class="jk-nein${t.antwort === 'nein' ? ' an' : ''}" data-jka="nein" aria-pressed="${t.antwort === 'nein'}">Kann nicht</button></div>`}</div>`; }

function jkBinden(W){
  W.querySelectorAll('[data-jkt] [data-jka]').forEach(b => b.onclick = async () => { const z = b.closest('[data-jkt]'), id = z.dataset.jkt, a = b.dataset.jka;
    if(a === 'nein'){ jkGrund(z, id); return; } await jkAntwort(id, 'ja', null); }); }
function jkGrund(z, id){ if(z.querySelector('.jk-g')) return;
  z.insertAdjacentHTML('beforeend', `<div class="jk-g" role="group" aria-label="Warum kannst du nicht?"><span>Warum?</span>${JK_GRUND.map(g => `<button type="button" data-jkg="${g[0]}">${jkE(g[1])}</button>`).join('')}</div>`);
  z.querySelectorAll('[data-jkg]').forEach(b => b.onclick = () => jkAntwort(id, 'nein', b.dataset.jkg)); }
async function jkAntwort(id, a, g){
  try{ const { error } = await SVB.sb.rpc('jugend_antwort', { p_termin:id, p_antwort:a, p_grund:g }); if(error) throw error;
    const t = ((JK.d && JK.d.termine) || []).find(x => x.id === id); if(t){ t.antwort = a; t.grund = g; }
    kToast(a === 'ja' ? 'Zugesagt. Bis dann!' : 'Abgesagt. Dein Trainer sieht es.'); jkZeichnen(); }
  catch(e){ kToast(String((e && e.message) || e)); } }

function jkZeichnen(){ jkKarte(); if(typeof svCurTab === 'function' && svCurTab() === 'meinteam') jkSeite(); }
function jkKarte(){ if(!jkIstKind()) return; const home = document.getElementById('panel-home'); if(!home) return; const d = JK.d;
  let k = document.getElementById('jkHome');
  if(!k){ k = document.createElement('section'); k.id = 'jkHome'; k.className = 'card jk'; k.setAttribute('aria-label', 'Deine Termine'); }
  const hello = document.getElementById('svHello'), soll = (hello && hello.parentNode === home) ? hello.nextSibling : home.firstChild; if(soll !== k && k.parentNode !== home) home.insertBefore(k, soll);
  // Ein Terminabruf darf eine laufende oder pausierte Stoppuhr nicht ersetzen.
  if(k.querySelector('[data-j696][open]')&&d?.ok&&['a','b'].includes(d.mannschaft?.id)&&k.querySelector('[data-j696]').dataset.owner===SVU?.id)return;
  const bewegung=k.querySelector('.jk-bewegung[open]');
  if(bewegung?.jkLaufBehalten?.(d))return;
  if(!d){ k.innerHTML = '<h3>Deine Termine</h3><p class="note">Lädt …</p>'; return; }
  if(!d.ok){ k.innerHTML = `<h3>Deine Mannschaft</h3><p class="note">${d.grund === 'kein_team' ? 'Du stehst gerade in keinem Kader. Sag deinem Trainer Bescheid.' : 'Gerade lässt sich nichts laden. Bitte später nochmal.'}</p>`; return; }
  const teamTraining=['a','b'].includes(d.mannschaft?.id);
  const plan=[...(d.termine||[])];
  if(teamTraining)plan.sort((a,b)=>((a.datum||'9999')+' '+(a.zeit||'')).localeCompare((b.datum||'9999')+' '+(b.zeit||'')));
  const termine=plan.filter(t=>!t.abgesagt);
  const ausfall=teamTraining&&plan[0]?.abgesagt?plan[0]:null;
  const hinweis=ausfall?`<p class="jk-ausfall"><strong>Fällt aus</strong> ${jkE(JK_ART[ausfall.art]||'Termin')} · ${jkE(jkTag(ausfall.datum))}${ausfall.zeit?' · '+jkE(String(ausfall.zeit).slice(0,5))+' Uhr':''}</p>`:'';
  const T=termine.slice(0,teamTraining?1:3);
  const rest=termine.slice(T.length),offen=rest.filter(t=>!['ja','nein'].includes(t.antwort)).length;
  const titel=teamTraining?(T.length?'Nächster Termin':'Deine Termine'):'Hallo '+jkE(d.vorname)+', '+jkE(d.mannschaft && d.mannschaft.name);
  k.innerHTML=`${hinweis}<h3>${titel}</h3>${T.length ? `<div class="jk-l">${T.map(t => jkTerminHtml(t, true)).join('')}</div>` : '<p class="note">Gerade steht kein Termin an.</p>'}
    ${rest.length||plan.length>T.length ? `<button type="button" class="btn ${teamTraining?'':'sm'} ghost" id="jkAlle">Alle Termine${teamTraining&&offen?(offen===1?' · 1 Antwort offen':' · '+offen+' weitere offen'):''}</button>` : ''}`;
  if(['a','b'].includes(d.mannschaft?.id)&&jkIstKind()&&typeof P696!=='undefined'&&P696.freeBanner)k.prepend(P696.freeBanner(true));
  if(jkIstKind()&&window.svKontoAlbum){
   const owner=SVU.id,album=document.createElement('button');album.type='button';album.className='btn';album.textContent='Mörlini · Sammelalbum';
   album.onclick=()=>window.svKontoAlbum(()=>album.isConnected&&SVU?.id===owner&&jkIstKind()&&!window.__svbcOut);k.append(album);
  }
  jkWinter696(k,d);jkBewegung(k,d);
  if(['a','b'].includes(d.mannschaft?.id)&&jkIstKind()){
   const frei=k.querySelector('.fr696'),runde=k.querySelector('[data-j696]');
   if(frei&&runde){
    jkClubEinstieg(k,runde,frei,d.mannschaft.id);
   }
  }
  if(teamTraining&&typeof jkSportDialog==='function'&&typeof sportMerken==='function'){
   const owner=SVU.id,manage=document.createElement('button');
   manage.type='button';manage.className='btn ghost';manage.textContent='Uhr und GPS · Freigaben';
   manage.onclick=()=>{if(manage.isConnected)jkSportDialog(owner,true)};
   k.append(manage);
  }
  jkBinden(k); const al = k.querySelector('#jkAlle'); if(al) al.onclick = () => goTab('meinteam'); }
function jkClubEinstieg(k,runde,frei,id){
 const hub=document.createElement('section');
 hub.className='jr-club fr696-hub';
 hub.setAttribute('aria-label','696 Run Club');
 hub.innerHTML='<header><h3><i aria-hidden="true"></i>696 Run Club</h3></header>';
 k.prepend(hub);hub.append(runde,frei);
 runde.querySelector('summary strong').textContent='Laufchallenge';
 runde.querySelector('summary small').textContent=id==='a'?'A-JUGEND':'B-JUGEND';
 const kicker=frei.querySelector('small');if(kicker)kicker.textContent='JEDERZEIT';
 // Die Stoppuhr aktualisiert span und b auch nach der Rückkehr aus dem Lauf.
}
function jkWinter696(k,d){
 if(!['a','b'].includes(d.mannschaft?.id)||!jkIstKind()||Date.now()>=Date.parse('2027-01-24T23:00:00Z'))return;
 const uid=SVU.id,box=document.createElement('details');
 box.dataset.j696='';box.dataset.owner=uid;
 const club='project696/media/';
 box.innerHTML=`<summary class="fr696-winter"><small>${d.mannschaft.id==="a"?"A":"B"}-Jugend · Laufchallenge</small><strong>696 Run Club</strong><run-endspurt ende="2027-01-24T22:59:59.999Z"></run-endspurt></summary>
 <style>
 .jr-club{--track:#c5e2bc;max-width:680px;margin:12px auto 22px}
 .jr-club>header{margin:0;padding:0;border:0}
 .jr-club h3{display:flex;align-items:center;gap:14px;color:#f5f8f6;font:850 20px/1.1 InterV,system-ui;letter-spacing:-.055em;margin:0}
 .jr-club>button.fr696{width:100%;margin:0}
 .jr-club.fr696-hub>button.fr696 b{font-size:0}
 .jr-club.fr696-hub>button.fr696 b i{font:500 24px/1 system-ui}
 .jr-club.fr696-hub>button.fr696 span{display:block;color:white;max-width:calc(100% - 48px);font:500 13px/1.35 InterV,system-ui}
 .jr-club>button.fr696,.jr-club [data-j696]:not([open])>summary.fr696-winter{min-height:clamp(158px,25dvh,260px);padding:22px 18px;gap:7px;align-content:end;background-size:cover;background-repeat:no-repeat;border-radius:20px;box-shadow:inset 0 0 0 1px #ffffff17}
 .jr-club>button.fr696 strong,.jr-club [data-j696]>summary strong{font:800 clamp(32px,9vw,54px)/1.04 Heim,InterV,system-ui;letter-spacing:-.04em;max-width:calc(100% - 46px)}
 .jr-club [data-j696] summary.fr696-winter small{color:var(--track)}
 .jr-club [data-j696]:not([open])>summary.fr696-winter:after{content:'→';position:absolute;inset:auto 17px 20px auto;width:46px;height:46px;border:0;transform:none;margin:0;display:grid;place-items:center;border-radius:50%;font:500 24px/1 system-ui;color:#0c1416;background:var(--track)}
 @media(prefers-reduced-motion:no-preference){.jr-club>[data-j696],.jr-club>button.fr696{animation:fr696enter .24s ease-out backwards}.jr-club>button.fr696{animation-delay:60ms}}
 [data-j696] .jr-body button.jr-locker{display:flex;width:100%;align-items:center;justify-content:space-between;padding:18px;border:0;border-radius:16px;background:linear-gradient(90deg,#0b1414dd,#0b141421),url(project696/media/696-kabine.webp) center/cover;color:#fff;text-align:left;font:800 21px/1.2 Heim,system-ui;min-height:84px}
 .p696.jr-lock{position:fixed;inset:0;width:100vw;height:100dvh;max-height:none;max-width:none;padding:0;margin:0;border:0;border-radius:0;background:#171c1b;container-type:size;color:#fff}
 .p696.jr-lock>.rc-desk{display:grid;place-items:center;min-height:100%;box-sizing:border-box;padding-top:48px;background:#281f19 url(project696/media/696-desk.webp) center/cover}
 .p696.jr-lock .jr-lock-head{position:absolute;inset:env(safe-area-inset-top,0px) 0 auto;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:10px 18px;font:800 23px Heim,system-ui;text-shadow:0 2px 6px #000}
 .p696.jr-lock .jr-lock-head button{width:44px;height:44px;border-radius:50%;background:#10201fd9;border:1px solid #fff3;color:#fff;font-size:26px}
 .p696.jr-lock .rc-parcel img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform:translateX(var(--offset)) rotate(var(--angle))}
 .p696.jr-lock .rc-stack img{width:100%;height:100%;object-fit:contain}
 .p696.jr-lock .jr-values{position:absolute;inset:auto 5% 6%;max-height:58%;overflow:auto;background:#12201ff7;border:1px solid #fff3;border-radius:18px;padding:18px;font:600 16px/1.6 InterV,system-ui;z-index:4}
 .jr-values .jr-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:12px 0 18px}
 .jr-week span{display:grid;grid-template-rows:66px auto;gap:6px;align-items:end;text-align:center;font-size:12px;color:#c7d4d1}
 .jr-week i{background:linear-gradient(#ffce94,#e27e42);margin:auto auto 0;width:70%;border-radius:3px;min-height:2px}
 .jr-week i[data-empty]{background:#637371}
 .jr-values .jr-total{font:800 26px/1.2 InterV,system-ui;color:#ffca91}
 [data-j696] .jr-team button.jr-share{display:inline-flex;align-items:center;gap:10px;width:auto;padding:0 6px;margin:-5px 0 -9px -6px;background:none;color:white;border:0;font:650 15px InterV,system-ui}
 [data-j696] .jr-share:after{content:'⇄';color:#ffcb98;font-size:19px}
 .jr-values p{display:flex;justify-content:space-between;margin:6px 0}
 .jr-values button{min-height:44px;width:100%;border:0;border-radius:12px;background:#26312e;color:#d3edc6;font:750 15px InterV,system-ui}
 [data-j696]{display:block;margin:14px auto;max-width:680px;min-width:0;background:#131c1c;color:#f6faf8;border-radius:20px;overflow:hidden;font:500 15px/1.45 InterV,system-ui;letter-spacing:0;font-variant-numeric:tabular-nums}
 [data-j696] *{box-sizing:border-box}
 [data-j696] summary,[data-j696] button{cursor:pointer;min-height:44px;touch-action:manipulation}
 [data-j696]>summary.fr696-winter{position:relative;display:grid;gap:6px;border:0;list-style:none;padding:38px 16px 16px;background:linear-gradient(65deg,#091817ed,transparent 83%),url(project696/media/696-winter.webp) 81% 47%/cover}
 [data-j696]>summary::-webkit-details-marker{display:none}
 [data-j696]>summary:after{content:'';position:absolute;bottom:25px;right:20px;width:10px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-25px 3px 0 0}
 [data-j696][open]>summary:after{transform:rotate(225deg)}
 [data-j696]>summary strong{display:block;color:#fff;font:800 34px/1.12 Heim,system-ui}
 [data-j696]>summary small{font:800 11px/1.4 InterV,system-ui;text-transform:uppercase;letter-spacing:.085em;color:#ffbc83}
 [data-j696] .jr-body{padding:14px;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;overflow-wrap:break-word}
 [data-j696] .jr-body p,[data-j696] .jr-body h4{margin:0}
 [data-j696] .p696.jr-team-shell{display:contents}
 [data-j696] .jr-team-shell .p696sp-start{margin:0;padding:0}
 [data-j696] .jr-team .rc-team-total{white-space:nowrap}
 [data-j696] .jr-team .rc-goal-foot{margin:0}
 [data-j696] button,[data-j696] input{margin:0;border:0;border-radius:12px;background:#283532;color:#f4faf8;padding:11px 14px;font:650 15px/1.4 InterV,system-ui}
 [data-j696] .jr-input{display:flex;gap:8px;align-items:center;margin-top:6px}
 [data-j696] .jr-input input{width:0;min-width:0;flex:1;font-size:18px;height:48px}
 [data-j696] :is([data-jaktion=lauf],[data-jaktion=beitreten]){background:#c1dfb8;color:#121d1b;min-height:48px}
 [data-j696] .jr-body small:not(:empty){display:block;color:#c5d6d2;font-size:13px;margin-top:5px}
 [data-j696] .jr-team small:not(:empty){color:#ffc792;font-size:11px}
 [data-j696] .jr-stack{display:flex;overflow:auto;gap:12px;scroll-snap-type:x proximity;padding:3px 1px 9px}
 [data-j696] .jr-stack>*{position:relative;flex:0 0 119px;margin:0;scroll-snap-align:start;display:grid;justify-items:center;align-content:space-between;gap:6px;background:linear-gradient(140deg,#33433e,#151d1c);border-radius:11px;border:1px solid #53615b;padding:7px;text-align:center;font:650 13px/1.4 InterV,system-ui;color:#d3deda}
 [data-j696] .jr-stack button{background:radial-gradient(ellipse at 45% 45%,#344957,#131f25);border-color:#79929d;color:white}
 [data-j696] .jr-stack .rc-print{width:100%;align-self:center}
 [data-j696] .jr-stack img{display:block;width:100%;height:132px;object-fit:contain;filter:drop-shadow(0 5px 5px #0006)}
 [data-j696] .jr-body .jr-stack button[data-jaktion=pack]{display:flex;flex:0 0 min(100%,352px);align-items:center;justify-content:space-between;text-align:left;gap:12px;padding:8px 7%;border:0;border-radius:16px;background:linear-gradient(104deg,#13231dda,#101c19e6),url(project696/media/696-kabine.webp) center/cover;color:#cbe9be;font:700 14px/1.35 InterV,system-ui}
 [data-j696] .jr-stack button[data-jaktion=pack]:only-child{flex-basis:100%}
 [data-j696] .jr-stack button[data-jaktion=pack] img{order:2;width:32%;height:114px;transform:rotate(8deg);filter:drop-shadow(3px 6px 6px #0009)}
 [data-j696] .jr-stack button[data-jaktion=pack] b{display:block;color:white;font:800 28px/1.1 Heim,system-ui;margin:3px 0 10px}
 [data-j696] .jr-stack button[data-jaktion=pack] small{font:800 10px InterV,system-ui;letter-spacing:.1em;color:#ffbe83}
 [data-j696] .jr-stack figure:only-child{flex-basis:min(66%,220px);margin-inline:auto}
 [data-j696] .jr-body details:not(.jr-team) summary{display:flex;align-items:center;gap:8px;color:#c5d6d2}
 [data-j696] .jr-body details:not(.jr-team) summary:before{content:'☰'}
 [data-j696] .jr-body .jr-start{display:flex;width:100%;align-items:center;justify-content:center;gap:12px;min-height:54px;background:var(--track,#c5e2bc);color:#11211b;font:800 17px/1.2 InterV,system-ui;border-radius:16px}
 [data-j696] .jr-start svg{width:24px;height:24px}
 [data-j696] .jr-body details.jr-manual summary{font-size:14px;justify-content:center}
 [data-j696] .jr-body details.jr-manual summary:before{content:'+'}
 [data-j696] .jr-body details.jr-manual[open] summary:before{content:'−'}
 [data-j696] .jr-body details details summary:before{content:'+'}
 [data-j696] .jr-body details button{margin:4px 0}
 [data-j696] .jr-body details p{font-size:14px;margin-bottom:8px}
 [data-j696] [data-jaktion=austreten]{color:#ffb6a4}
 @media(prefers-reduced-motion:no-preference){
  [data-j696] .jr-fresh{animation:jr696lift .55s cubic-bezier(.16,.76,.35,1)}
  [data-j696] .jr-stack button:active{transform:scale(.97)}
  @keyframes jr696lift{from{transform:perspective(420px) rotateY(-62deg) scale(.8);filter:brightness(1.7)}to{transform:none;filter:none}}
 }
 </style><div class="jr-body" aria-live="polite"></div>`;
 k.prepend(box);
 const out=box.lastElementChild,valid=()=>box.isConnected&&SVU?.id===uid&&!window.__svbcOut&&jkIstKind()&&['a','b'].includes(d.mannschaft?.id);
 let busy=false,angebot=null,entwurf=null;
 const uebernommen=new Set();
 const btn=(a,t)=>'<button type="button" data-jaktion="'+a+'">'+t+'</button>';
 const km=m=>(m/1000).toLocaleString('de-DE',{maximumFractionDigits:3,useGrouping:false});
 const berlin=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
 function bereitstellen(){
  const feld=out.querySelector('input');
  if(!angebot||!feld||!valid()||!box.open||out.dataset.heute!==angebot.tag)return;
  const {tag,meter,key}=angebot;
  angebot=null;
  const status=out.querySelector('[role=status]'),alt=feld.value.trim().replace(',','.');
  if(uebernommen.has(key))return;
  const manual=feld.closest('.jr-manual');
  if(manual)manual.open=true;
  status.textContent='Free Run · '+km(meter)+' km';
  if(!alt){
   feld.value=km(meter);
   uebernommen.add(key);
   status.append(' · Bitte Tagesstrecke bestätigen.');
  }else{
   const basis=/^\d{1,2}(\.\d{1,3})?$/.test(alt)?Math.round(Number(alt)*1000):NaN;
   const gesamt=basis+meter;
   if(!(gesamt<=99999)){status.append(' · Tagesstrecke prüfen.');return;}
   const add=document.createElement('button');
   add.type='button';add.textContent='Auf '+km(gesamt)+' km ergänzen';
   add.style.cssText='display:block;margin-top:8px;min-height:44px;max-width:100%';
   add.onclick=()=>{
    if(!valid()||!box.open||busy||!add.isConnected||uebernommen.has(key)||tag!==berlin(Date.now())||feld.value.trim().replace(',','.')!==alt)return;
    feld.value=km(gesamt);
    uebernommen.add(key);
    status.textContent='Tagesstrecke prüfen und speichern.';
   };
   feld.oninput=()=>{status.textContent=''};
   status.append(add);
   return;
  }
  feld.focus({preventScroll:true});feld.scrollIntoView({block:'center'});
 }
 if(jkWinter696.uebergabe)document.removeEventListener('sv696:junior-result',jkWinter696.uebergabe);
 jkWinter696.uebergabe=e=>{
  const v=e.detail,at=new Date(v?.at),meter=Math.round(v?.meters);
  if(!valid()||v?.uid!==uid||!Number.isFinite(+at)||berlin(at)!==berlin(Date.now())||!Number.isFinite(v.meters)||meter<1||meter>99999)return;
  angebot={tag:berlin(at),meter,key:+at};
  if(!box.open)box.open=true;
  else if(!busy&&out.dataset.heute===angebot.tag&&out.querySelector('input'))bereitstellen();
  else if(!busy)void load();
  box.scrollIntoView({block:'start'});
 };
 document.addEventListener('sv696:junior-result',jkWinter696.uebergabe);
 function kabine(r,teile,motive,summe){
  if(!valid()||document.querySelector('.jr-lock[open]'))return;
  const room=document.createElement('dialog'),offen=teile.filter(t=>!t.pack),eigene=teile.filter(t=>t.pack).map(t=>motive[Number(r.motive?.[t.tag||'2026-12-25'])-1]).filter(Boolean);
  // Der eigene gewertete Tagesstand genügt auch vor dem Öffnen des Tagespacks.
  const neujahr=r.neujahr2027===true;
  if(neujahr)eigene.unshift('neujahr2027');
  const mini=n=>n==='neujahr2027'
    ?'<img src="https://svbsc.kaderwerk.pro/project696/media/696-null.webp?v=1134" alt="Fresh New Start · Neujahr 2027">'
    :window.sv696Druck?.(n)||bild(n);
  room.className='p696 jr-lock';room.setAttribute('aria-label','Meine Kabine');
  const bild=n=>'<img alt="" src="'+club+'696-'+n+'.webp">';
  room.innerHTML='<div class="jr-lock-head">Meine Kabine<button type="button" aria-label="Schließen">×</button></div><div class="rc-desk"><div class="rc-objects">'+
    '<button type="button" class="rc-book" aria-label="Mörlini öffnen">'+bild('moerlini')+'</button>'+
    '<button type="button" class="rc-watch" aria-label="Meine Laufwerte">'+bild('watch')+'<b>'+(summe/1000).toLocaleString('de-DE',{maximumFractionDigits:1})+'<small>KM</small></b></button>'+
    (offen.length?'<button type="button" class="rc-parcel" aria-label="Pack öffnen">'+offen.slice(0,4).reverse().map((_,i,a)=>'<img alt="" style="--offset:'+((i-a.length+1)*9)+'%;--angle:'+((i-a.length+1)*4)+'deg" src="'+club+'run-foil-weihnacht-silber.webp">').join('')+'</button>':'')+
    (eigene.length?'<button type="button" class="rc-stack" aria-label="'+(neujahr?'Meine Motive · Fresh New Start':'Meine Motive')+'">'+eigene.slice(0,6).reverse().map(n=>'<span class="rc-mini">'+mini(n)+'</span>').join('')+'</button>':'<span class="ml-rest" aria-label="Leere Kartenablage">Karten</span>')+
    '</div></div><div class="jr-values" hidden></div>';
  document.body.append(room);room.showModal();
  const active=()=>valid()&&room.open,guard=setInterval(()=>{if(!active())room.close()},500);
  room.onclose=()=>{clearInterval(guard);room.remove()};
  void window.svAlbumNeu?.(room.querySelector('.rc-book'),'run',active);
  const values=room.querySelector('.jr-values');
  room.oncancel=e=>{if(!values.hidden){e.preventDefault();values.hidden=true}};
  room.onclick=async e=>{
   const b=e.target.closest('button');if(!b||!active()||room.dataset.busy||b.closest('dialog')!==room||b.matches('.ml-wait'))return;
   if(values.contains(b)){values.hidden=true;return}
   if(!b.closest('.rc-objects')){room.close();return}
   room.dataset.busy='1';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await b.animate([{translate:'0 0'},{translate:'0 -14px',scale:1.09},{translate:'0 0'}],{duration:280,easing:'ease-out'}).finished.catch(()=>{});
   delete room.dataset.busy;
   if(!active())return;
   if(b.matches('.rc-watch')){
    const bis=Date.parse(r.heute+'T12:00:00Z');
    const tage=Array.from({length:7},(_,i)=>{
     const datum=new Date(bis-(6-i)*86400000),tag=datum.toISOString().slice(0,10);
     return {datum,m:r.tage.find(t=>t.tag===tag)?.meter||0};
    });
    const max=Math.max(1,...tage.map(t=>t.m));
    const graph=tage.map(({datum,m})=>'<span aria-label="'+datum.toLocaleDateString('de-DE',{timeZone:'UTC'})+' · '+km(m)+' km"><i '+(m?'':'data-empty')+' style="height:'+100*m/max+'%"></i>'+['So','Mo','Di','Mi','Do','Fr','Sa'][datum.getUTCDay()]+'</span>').join('');
    values.innerHTML='<small>Letzte 7 Tage</small><div class="jr-total">'+km(tage.reduce((n,t)=>n+t.m,0))+' km</div><div class="jr-week">'+graph+'</div><b>Meine Laufchallenge</b>'+r.tage.map(t=>'<p><span>'+jkE(t.tag.slice(8)+'.'+t.tag.slice(5,7)+'.')+'</span><strong>'+(t.meter/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km</strong></p>').join('')+(!r.tage.length?'<p>Noch kein Lauf</p>':'')+'<button type="button">Zurück</button>';
    values.hidden=false;values.querySelector('button').focus();
   }else if(b.matches('.rc-parcel')){
    room.close();out.querySelector('[data-jaktion="pack"]')?.click();
   }else if(window.sv696Vereinsbuch)void window.sv696Vereinsbuch(room,active,uid,null,b);
   else window.svKontoAlbum?.(active);
  };
 }
 function laufaktionen(host){
  const b=document.createElement('button'),hint=document.createElement('small');
  b.type='button';b.disabled=true;b.textContent='Laufaktionen';b.hidden=true;
  hint.setAttribute('aria-live','polite');
  host.append(b,hint);
  let current=null;
  async function sync(an=null){
   if(!valid()||!host.isConnected)return;
   b.disabled=true;
   try{
    const {data,error}=await SVB.sb.rpc('j696_spielmitteilungen',{an});
    if(!valid()||!host.isConnected)return;
    if(error||typeof data?.an!=='boolean')throw Error();
    if(!data.berechtigt){host.remove();return}
    current=data.an;
    b.hidden=false;b.setAttribute('role','switch');b.setAttribute('aria-checked',String(current));
    b.setAttribute('aria-label','Push für Laufaktionen');
    b.textContent='Laufaktionen · '+(current?'An':'Aus');
    hint.textContent=current?'Push für Sonderkarten.':'Per Push an Sonderkarten erinnern.';
   }catch{
    if(!valid()||!host.isConnected)return;
    current=null;b.hidden=false;b.removeAttribute('role');b.removeAttribute('aria-checked');b.removeAttribute('aria-label');
    b.textContent='Laufaktionen erneut laden';hint.textContent='Einstellung nicht bestätigt.';
   }finally{b.disabled=false}
  }
  b.onclick=()=>sync(current===null?null:!current);
  void sync();
 }
 async function load(a='stand',tag=null,meter=null){
  if(!valid()||busy)return;
  const offen=out.querySelector('.jr-team')?.open;
  const vorher=out.querySelector('#jr696-km');
  if(vorher)entwurf=vorher.value!==vorher.defaultValue
   ?{tag:out.dataset.heute,basis:vorher.defaultValue,wert:vorher.value}:null;
  busy=true;out.setAttribute('aria-busy','true');out.textContent='Wird geladen …';
  try{
   const {data:r,error}=a==='lauf'
    ?await SVB.sb.rpc('j696_tagesstand',{p_tag:tag,p_meter:meter,p_basis:vorher.defaultValue?Math.round(Number(vorher.defaultValue.replace(',','.'))*1000):null})
    :await SVB.sb.rpc('j696_winter',{p_aktion:a,p_tag:tag,p_meter:meter});
   if(!valid())return;
   if(error||!r)throw Error();
   if(a==='lauf'||r.status!=='dabei'||entwurf?.tag!==r.heute)entwurf=null;
   if(r.status==='gesperrt'&&d.mannschaft.id==='a'){out.textContent='Keine laufende Winterrunde für dein Konto.';return;}
   if(r.status==='gesperrt'){out.innerHTML='Für die Winterrunde fehlt die Freigabe deiner Eltern. Melde dich bei Benni.'+btn('stand','Erneut prüfen');return;}
   if(box.open&&['bereit','dabei'].includes(r.status))window.svPackIntro?.('jugendlauf',uid,()=>valid()&&box.open);
   if(r.status==='bereit'){out.innerHTML='<b>Zusammen 696 km</b><p>Dein Startpack wartet. Pro Lauftag sammelst du ein weiteres Motiv. Das Team sieht nur die Summe. Ohne GPS und Geldpreise.</p>'+btn('beitreten','Akzeptieren & mitlaufen');return;}
   if(r.status!=='dabei'){out.textContent='Die Teilnahme ist beendet.';return;}
   if(r.tage.some(t=>t.tag==='2027-01-01')){
    try{r.neujahr2027=(await SVB.sb.rpc('ml_konto')).data?.neujahr2027===true}catch{}
    if(!valid())return;
   }
   out.dataset.heute=r.heute;
   const heute=r.tage.find(t=>t.tag===r.heute),summe=r.tage.reduce((n,t)=>n+t.meter,0);
   const motive=['joker','doppelpack','elfmeter','doppelpass','videobeweis','vorlage','schienbeinschoner','blutgraetsche','abwerbung'];
   const teile=[{tag:null,pack:r.startpack},...r.tage].sort((x,y)=>Number(x.pack)-Number(y.pack));
   const karten=teile.filter(t=>!t.pack||(a==='pack'&&tag===t.tag)).map(t=>{
    const datum=t.tag?t.tag.slice(8)+'.'+t.tag.slice(5,7)+'.':'Start';
    const motiv=motive[Number(r.motive?.[t.tag||'2026-12-25'])-1];
    const neu=a==='pack'&&tag===t.tag;
    const bonus=neu&&t.tag==='2027-01-01'&&r.neujahr2027===true?'<figure class="jr-fresh"><img width="96" height="134" src="https://svbsc.kaderwerk.pro/project696/media/696-null.webp?v=1134" alt="Fresh New Start"><figcaption>Neujahr</figcaption></figure>':'';
    if(!t.pack)return '<button type="button" data-jaktion="pack" data-tag="'+(t.tag||'')+'" aria-label="Pack öffnen · '+datum+'"><img width="96" height="132" src="'+club+'run-foil-weihnacht-silber.webp" alt=""><span><small>696 RUN CLUB</small><b>'+(t.tag?'Tagespack':'Startpack')+'</b>'+(t.tag?datum+' · ':'')+'Öffnen →</span></button>';
    return bonus+'<figure class="'+(neu?'jr-fresh':'')+'">'+(motiv?window.sv696Druck?.(motiv)||'<img loading="lazy" width="96" height="132" src="'+club+'696-'+motiv+'.webp" alt="Bomber · '+motiv+'">':'<span>Im Mörlini ansehen</span>')+'<figcaption>'+datum+'</figcaption></figure>';
   }).join('');
   const team=(Math.floor(r.team/100)/10).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
   const stufe=r.team>=996000?2:r.team>=696000?1:0;
   const ziel=[696,996,1896][stufe],zielText=ziel.toLocaleString('de-DE');
   const titel=r.team>=1896000?'Gold erreicht ✓':['Mannschaftsziel','Bronze ✓ · Silberziel','Silber ✓ · Goldziel'][stufe];
   const rest=ziel*1000-r.team,stufenName=['Bronze','Silber','Gold'][stufe];
   const frei=box.closest('.jr-club')?.querySelector(':scope>button.fr696');
   const start=r.gestartet&&frei?'<button type="button" class="jr-start"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 2v10M6 5a9 9 0 1 0 12 0"/></svg>Lauf aufzeichnen</button>':'';
   out.innerHTML='<div class="p696 jr-team-shell"><div class="p696sp-start"><details class="jr-team rc-team-goal" data-mannschaftsziel data-stage="'+stufenName+'"'+(offen?' open':'')+'><summary><span class="rc-goal-top">'+titel+'</span><span class="rc-team-total"><b>'+team+'</b> von '+zielText+' km</span><progress aria-label="Mannschaftsziel" aria-valuetext="'+team+' von '+zielText+' Kilometern" max="'+ziel*1000+'" value="'+Math.min(r.team,ziel*1000)+'"></progress></summary>'+
    '<div class="rc-goal-detail"><div class="rc-goal-foot"><strong>'+(rest<=0?'Ziel erreicht!':'Noch '+(rest<1000?rest+' m':km(Math.ceil(rest/100)*100)+' km'))+'</strong>'+
    (r.team>0?'<button type="button" class="jr-share" aria-pressed="false" aria-label="Mein Anteil am Teamstand">Du · '+km(summe)+' km</button>':'<span>Du · '+km(summe)+' km</span>')+'</div></div></details></div></div>'+
    start+(start?'<details class="jr-manual"'+(entwurf||r.konflikt||a==='lauf'?' open':'')+'><summary>Strecke eintragen</summary>':'')+
    (r.gestartet?'<div><label for="jr696-km">Heute insgesamt in km</label><div class="jr-input"><input id="jr696-km" type="text" inputmode="decimal" value="'+(heute?km(heute.meter):'')+'" placeholder="3,5">'+btn('lauf',heute?'Ändern':'Speichern')+'</div><small role="status">'+(r.konflikt?'Stand geändert. Bitte prüfe die aktuelle Tagesstrecke.':a==='lauf'?'Tagesstrecke gespeichert.':'')+'</small></div>':'<p>Am 28.12. geht’s los.</p>')+(start?'</details>':'')+
    '<button type="button" class="jr-locker">Meine Kabine <span aria-hidden="true">↗</span></button>'+(karten?'<div class="jr-stack">'+karten+'</div>':'')+'<details><summary>Mehr</summary><div data-j-reminders></div>'+btn('stand','Aktualisieren')+(r.karte?btn('karte_aus','Meine Karte deaktivieren'):'')+'<details><summary>Teilnahme beenden</summary><p>Deine Strecken und Packs werden entfernt. Du kannst dieser Runde nicht erneut beitreten.</p>'+btn('austreten','Austreten und löschen')+'</details></details>';
   const reminders=out.querySelector('[data-j-reminders]');
   const more=reminders.closest('details');
   more.ontoggle=()=>{
    if(!more.open||!valid())return;
    more.ontoggle=null;
    laufaktionen(reminders);
   };
   if(start){
    const button=out.querySelector('.jr-start');
    button.onclick=()=>{
     if(valid()&&box.open&&!busy&&button.isConnected&&frei.isConnected&&frei.parentElement===box.parentElement)frei.click();
    };
   }
   const anteil=out.querySelector('.jr-share');
   if(anteil)anteil.onclick=()=>{
    if(!valid())return;
    const prozent=anteil.getAttribute('aria-pressed')!=='true';
    anteil.setAttribute('aria-pressed',String(prozent));
    anteil.textContent='Du · '+(prozent?(summe/r.team).toLocaleString('de-DE',{style:'percent',maximumFractionDigits:1}):km(summe)+' km');
    anteil.setAttribute('aria-label',anteil.textContent+' · Einheit wechseln');
   };
   out.querySelector('.jr-locker').onclick=()=>kabine(r,teile,motive,summe);
   if(a==='pack'&&tag&&r.bomber_unikat)window.sv696Packfund?.(r.bomber_unikat,()=>valid()&&box.open);
   const frisch=out.querySelector('.jr-fresh');if(frisch)frisch.parentElement.scrollLeft=frisch.offsetLeft-frisch.parentElement.offsetLeft;
   const feld=out.querySelector('#jr696-km');
   if(feld&&entwurf){
    const status=out.querySelector('[role=status]');
    if(feld.defaultValue===entwurf.basis){
     feld.value=entwurf.wert;
     status.textContent='Noch nicht gespeichert.';
    }else status.textContent='Tagesstrecke aktualisiert. Bitte prüfen.';
    entwurf=null;
   }
   bereitstellen();
  }catch{if(valid())out.innerHTML='Stand nicht verfügbar. Bitte prüfe ihn vor einer weiteren Eingabe.'+btn('stand','Stand laden');}
  finally{busy=false;out.removeAttribute('aria-busy');}
 }
 box.ontoggle=()=>{if(box.open)void load();};
 out.onclick=e=>{
  const b=e.target.closest('[data-jaktion]');if(!b||busy)return;
  const a=b.dataset.jaktion;
  if(a==='lauf'){
   const v=out.querySelector('input').value.trim().replace(',','.');
   if(!/^\d{1,2}(\.\d{1,3})?$/.test(v)||Number(v)<=0){out.querySelector('[role=status]').textContent='Bitte Kilometer eingeben, z. B. 3,5.';return;}
   return void load(a,out.dataset.heute,Math.round(Number(v)*1000));
  }
  void load(a,b.dataset.tag||null);
 };
}

// Jugendfreigaben sind kein Gerätezugriff. Hier werden nur zwei Schalter gelesen.
function jkSportBerechtigt(id){
 return !!id&&id===SVU?.id&&id===JK.uid&&JK.d?.ok===true&&jkIstKind()&&
   ['a','b'].includes(JK.d.mannschaft?.id)&&!window.__svbcOut&&
   (!window.__SVBC_USER?.id||window.__SVBC_USER.id===id);
}
function jkSportDialog(id,manuell=false){
 if(!jkSportBerechtigt(id)||typeof sportMerken!=='function'||!sportAktuell(id,true)||
    pushDialog?.el?.open||!i1Frei()||!document.getElementById('jkHome')?.isConnected)return false;
 const el=document.createElement('dialog');
 el.className='sv-push-week sv-sport-start jk-sport-start';
 el.setAttribute('aria-labelledby','jkSportTitel');
 el.innerHTML='<header><small></small><h2 id="jkSportTitel" tabindex="-1" autofocus></h2></header>'+
   '<section><p></p><div class="sport-status" role="status"></div><button type="button" class="sport-go"></button><button type="button" class="sport-skip"></button></section>';
 const [go,back]=el.querySelectorAll('button'),title=el.querySelector('h2'),status=el.querySelector('[role=status]');
 let rev=0,stand=null,step='intro',controller;
 const valid=()=>el.open&&el.isConnected&&sportAktuell(id,true);
 const close=done=>{
   if(valid()&&(done||!manuell))void sportMerken(id,done,true);
   el.close();
 };
 function show(key,label,heading,text,main,action,second,cancel){
   rev++;step=key;el.dataset.step=key;
   el.querySelector('.sport-devices')?.remove();delete el.dataset.watch;go.hidden=false;
   el.querySelector('small').textContent=label;title.textContent=heading;
   el.querySelector('p').textContent=text;status.textContent='';
   go.disabled=false;go.textContent=main;back.hidden=!cancel;back.textContent=second||'';
   go.onclick=()=>{if(valid()&&!go.disabled)action()};
   back.onclick=()=>{if(valid()&&cancel)cancel()};
   el.scrollTop=0;if(el.open)title.focus({preventScroll:true});
 }
 function display(key){
   const health=key==='health',next=health?()=>display('gps'):()=>close(true);
   const name=health?'Health':'GPS';
   show(key,(health?'01':'02')+' · Elternfreigabe',health?'Deine Uhr':'Deine Strecke',
    health?'Schlaf, Puls und Aktivenergie helfen dir, dein Training einzuschätzen.':'GPS misst beim Laufen deine Strecke und dein Tempo.',
    health?'Weiter':'Okay',next,stand[key]?'Freigabe widerrufen':null,stand[key]?()=>confirmKey(key,name):null);
   status.textContent=stand[key]?'Erlaubt.':'Keine Freigabe. Du kannst die App trotzdem nutzen.';
   if(!health||!stand.health||typeof hzUhrAnleitung!=='function'||typeof sportUhrListe!=='function')return;
   const os=window.Capacitor?.getPlatform?.();
   if(os!=='ios'&&os!=='android')return;
   const choose=document.createElement('button');
   choose.type='button';choose.className='sport-devices sport-change';choose.textContent='Uhr auswählen';
   function pick(){
     if(!valid()||go.disabled||!stand.health||document.hidden||paused)return;
     show('health','696 · Health','Welche Uhr?','Wähle die App deiner Uhr.','',()=>{},'Zurück',()=>display('health'));
     el.dataset.watch='pick';go.hidden=true;
     go.before(sportUhrListe(hzUhrAnleitung(os==='ios'),(_,label,info)=>{
       if(!valid()||go.disabled||!stand.health||document.hidden||paused)return;
       show('health','696 · Gerätehilfe',label,info,'Fertig',()=>display('health'),'Zurück',pick);
       el.dataset.watch='guide';
     }));
   }
   choose.onclick=pick;el.dataset.watch='connect';go.before(choose);
 }
 function confirmKey(key,name){
   show('finish',name,'Widerrufen?', 'Damit endet die Elternfreigabe für '+name+'. Die andere Auswahl bleibt bestehen.',
    'Zurück',()=>display(key),'Jetzt widerrufen',()=>request(key));
 }
 async function request(key,seite='health'){
   if(!valid()||go.disabled)return;
   if(el.dataset.watch)show('health','696 · Training','Deine Freigaben','','',()=>{},null,null);
   const ticket=++rev;
   controller?.abort();controller=new AbortController();
   const signal=controller.signal;
   const current=()=>valid()&&rev===ticket&&!signal.aborted;
   go.disabled=true;back.hidden=false;back.textContent='Schließen';back.onclick=()=>close(false);
   status.textContent=key?'Widerruf wird gesendet …':'Freigaben werden geprüft …';
   const controllerForRequest=controller,timer=setTimeout(()=>controllerForRequest.abort(),12000);
   try{
    const sb=SVB.sb;
    const run=async()=>{
      const session=(await sb.auth.getSession()).data?.session;
      if(!current()||session?.user?.id!==id||!session.access_token)throw Error();
      const query=sb.rpc(key?'jugend_sport_widerrufen':'jugend_sport_freigaben',key?{p_bereich:key}:{})
       .setHeader('Authorization','Bearer '+session.access_token);
      const {data,error}=await (query.abortSignal?query.abortSignal(signal):query);
      if(error||typeof data?.gps!=='boolean'||typeof data?.health!=='boolean'||(key&&data[key]))throw Error();
      return data;
    };
    const data=await Promise.race([run(),new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error()),{once:true}))]);
    if(!current())return;
    stand=data;display(key||seite);
    if(key)status.textContent='Freigabe widerrufen.';
   }catch{
    if(!valid()||ticket!==rev)return;
    show('intro','696 · Training','Deine Freigaben',key?'Widerruf nicht bestätigt. Bitte prüfe den aktuellen Stand.':'Der Status ist gerade nicht verfügbar.',
     'Erneut prüfen',()=>request(),'Schließen',()=>close(false));
   }finally{clearTimeout(timer);if(el.open&&!valid())el.close()}
 }
 show('intro','696 · Training','Uhr und GPS','Schau nach, was deine Eltern für dein Training erlaubt haben. Hier werden keine Messwerte gelesen.',
  'Freigaben ansehen',()=>request(),manuell?'Schließen':'Später einrichten',()=>close(false));
 el.oncancel=e=>{e.preventDefault();close(false)};
 document.body.append(el);
 try{el.showModal()}catch{el.remove();return false}
 const check=()=>{if(!valid())el.close()};
 const guard=setInterval(check,500);
 el.onclose=()=>{clearInterval(guard);controller?.abort();el.remove();if(pushDialog?.el===el)pushDialog=null};
 let paused=false;
 function pause(){paused=true}
 document.addEventListener('visibilitychange',hidden);
 function hidden(){if(document.hidden)pause()}
 window.addEventListener('sv-native-pause',pause);
 el.addEventListener('close',()=>{
  document.removeEventListener('visibilitychange',hidden);window.removeEventListener('sv-native-pause',pause);
 },{once:true});
 pushDialog={el,id,check:()=>{
  check();
  if(paused&&valid()&&stand&&(step==='health'||step==='gps'))void request(null,step);
  paused=false;
 }};
 if(manuell)void request();
 return true;
}

function jkSeite(){ const P = typeof mt100Panel === 'function' ? mt100Panel() : document.getElementById('panel-meinteam'); if(!P) return; jkCss(); const d = JK.d;
  let W = P.querySelector('.jk-wrap'); if(!W){ W = document.createElement('div'); W.className = 'jk-wrap'; P.appendChild(W); } P.classList.add('jk-an');
  if(!d){ W.innerHTML = '<div class="card">Lädt …</div>'; return; }
  if(!d.ok){ W.innerHTML = `<div class="card"><h3>Mein Team</h3><p class="note">${d.grund === 'kein_team' ? 'Du stehst gerade in keinem Kader. Sag deinem Trainer Bescheid.' : 'Gerade lässt sich nichts laden. Bitte später nochmal.'}</p></div>`; return; }
  const tr = (d.trainer || []).map(x => jkE(x.name) + (x.funktion === 'haupttrainer' ? ' (Trainer)' : x.funktion === 'co' ? ' (Co-Trainer)' : x.funktion === 'betreuer' ? ' (Betreuer)' : '')).join(', ');
  W.innerHTML = `<div class="card"><h3>${jkE(d.mannschaft && d.mannschaft.name)}</h3>${tr ? `<p class="note">Trainerteam: ${tr}</p>` : ''}</div>
    <div class="card"><h3>Termine der nächsten sechs Wochen</h3>${(d.termine || []).length ? `<div class="jk-l">${d.termine.map(t => jkTerminHtml(t, false)).join('')}</div>` : '<p class="note">Gerade steht kein Termin an.</p>'}
      <p class="note" style="margin-top:10px">Sag bitte rechtzeitig ab, wenn du nicht kannst. Deine Zu- und Absagen sieht nur dein Trainerteam.</p></div>`;
  jkBinden(W); }
