    <label class="svt-cb sn-cb"><input type="checkbox" id="snBleibt" ${b ? 'checked' : ''}> <span>${team ? 'Auch künftige Trainer dieser Mannschaft sehen die Notiz' : 'Bleibt beim Spieler, auch für künftige Trainer'}</span></label>
    <div class="btnrow"><button type="button" class="btn sm" id="snOk">${n ? 'Änderung speichern' : 'Notiz speichern'}</button>${n ? '<button type="button" class="btn sm ghost" id="snAb">Abbrechen</button>' : ''}</div></div>`;
}
async function snZeichnen(B, m, sid, ed){
  if(!B) return; let d;
  try{ d = await svtRpc('notizen_laden', { p_m:m, p_spieler:sid || null }); }catch(e){ B.innerHTML = '<p class="note">Notizen konnten nicht geladen werden.</p>'; return; }
  if(!B.isConnected) return;
  const L = d.notizen || [], edN = ed ? L.find(x => x.id === ed && x.meine) : null;
  B.innerHTML = `<h4 class="svt-h4">Notizen${sid ? '' : ' zur Mannschaft'}</h4>
    ${d.schreiben || edN ? snFormHtml(m, !sid, edN) : ''}
    <div class="sn-liste">${L.map(n => snZeile(n, m)).join('') || `<p class="note">${d.schreiben ? 'Noch keine Notizen.' : 'Für dich sind hier keine Notizen freigegeben.'}</p>`}</div>
    <p class="note sn-recht">Spieler und Eltern sehen Notizen nie. Notizen ans Trainerteam lesen auch die Admins der Abteilung, „Nur ich“ bleibt bei dir. Bitte sachlich bleiben und nichts zur Gesundheit notieren.</p>`;
  const F = B.querySelector('.sn-form');
  if(F){ let s = edN ? edN.sicht : SN.sicht;
    F.querySelectorAll('[data-sn-s]').forEach(k => k.onclick = () => { s = k.dataset.snS; F.querySelectorAll('[data-sn-s]').forEach(x => { x.classList.toggle('on', x === k); x.setAttribute('aria-checked', x === k); });
      F.querySelector('#snHin').textContent = s === 'bereich' ? 'Sieht das Trainerteam und die ' + snLeitungT(m) + '.' : SN_SICHT[s][1]; });
    const ab = F.querySelector('#snAb'); if(ab) ab.onclick = () => snZeichnen(B, m, sid);
    F.querySelector('#snOk').onclick = async () => { const t = F.querySelector('#snText').value.trim(), bl = F.querySelector('#snBleibt').checked;
      if(!t){ kToast('Die Notiz ist leer.'); return; }
      try{ await svtRpc('notiz_setzen', { p:{ id:edN ? edN.id : null, mannschaft:m, spieler:sid || null, sicht:s, bleibt:bl, text:t } });
        if(!edN){ SN.sicht = s; SN.bleibt = bl; } kToast('Notiz gespeichert'); snZeichnen(B, m, sid); }catch(e){ kToast(String(e.message || e)); } }; }
  B.querySelectorAll('[data-sn-ed]').forEach(k => k.onclick = () => snZeichnen(B, m, sid, k.dataset.snEd));
  B.querySelectorAll('[data-sn-weg]').forEach(k => k.onclick = async () => { if(k.dataset.sicher !== '1'){ k.dataset.sicher = '1'; k.textContent = 'Wirklich löschen?'; return; }
    try{ await svtRpc('notiz_weg', { p_id:k.dataset.snWeg }); kToast('Notiz gelöscht'); snZeichnen(B, m, sid); }catch(e){ kToast(String(e.message || e)); } });
}
function snTeamBlatt(){ const m = SVT.team; if(!m) return;
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">Notizen zur Mannschaft</h2><div class="msub">${snE((() => { try{ return svtM(m).name; }catch(e){ return m; } })())}</div></div></div><div class="sn-box" id="snTeam"><p class="note">Lade Notizen …</p></div>`);
  snZeichnen(M.querySelector('#snTeam'), m, null);
}
// Akte des Spielers: Abschnitt Notizen unter der Akte
if(typeof svtSpielerModal === 'function'){ const _sm157 = svtSpielerModal; svtSpielerModal = async function(sid){ const p = _sm157.apply(this, arguments);
    try{ const M = document.getElementById('modal'), A = M && M.querySelector('#svtAkte');
      if(A && !M.querySelector('#snBox')){ A.insertAdjacentHTML('afterend', '<div class="sn-box" id="snBox"><p class="note">Lade Notizen …</p></div>'); snZeichnen(M.querySelector('#snBox'), SVT.team, sid); } }catch(e){}
    return p; }; }
// Kader: Knopf „Notizen zur Mannschaft“
if(typeof svtBody === 'function'){ const _sb157 = svtBody; svtBody = function(){ const r = _sb157.apply(this, arguments);
    Promise.resolve(r).then(() => { try{ const P = document.getElementById('panel-teams'); if(!P || P.querySelector('#snTeamB') || !SVT.team || (SVT.view && SVT.view !== 'kader')) return;
      const z = P.querySelector('#svtB') || P; z.insertAdjacentHTML('afterbegin', `<div class="sn-kopf"><button type="button" class="btn sm ghost" id="snTeamB">Notizen zur Mannschaft</button></div>`);
      P.querySelector('#snTeamB').onclick = snTeamBlatt; }catch(e){} });
    return r; }; }

(function(){var s=document.createElement('style');s.textContent="/* svm157: Notizen zu Spielern und Mannschaft */\n.sn-box{margin-top:18px}\n.sn-kopf{display:flex;justify-content:flex-end;margin:0 0 10px}\n.sn-form textarea{width:100%;box-sizing:border-box;min-height:84px}\n.sn-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}\n.sn-wahl button{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.18));background:transparent;color:inherit;font:inherit;cursor:pointer}\n.sn-wahl button.on{border-color:var(--acc,#ff8731);box-shadow:inset 0 0 0 1px var(--acc,#ff8731);font-weight:600}\n.sn-cb{display:flex;align-items:flex-start;gap:8px;margin:6px 0 10px}\n.sn-cb input{width:20px;height:20px;flex:0 0 20px;margin-top:2px}\n.sn-liste{display:grid;gap:8px;margin-top:12px}\n.sn-n{border:1px solid var(--line,rgba(255,255,255,.14));border-left-width:4px;border-radius:10px;padding:10px 12px}\n.sn-n.sn-ich{border-left-color:#8b93a7}\n.sn-n.sn-trainer{border-left-color:#2f8bef}\n.sn-n.sn-bereich{border-left-color:var(--acc,#ff8731)}\n.sn-n p{margin:0 0 8px;white-space:normal;overflow-wrap:anywhere}\n.sn-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px}\n.sn-tag{padding:2px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2))}\n.sn-tag.sn-bl{border-color:#2f8bef}\n.sn-von{opacity:.75;margin-right:auto}\n.sn-recht{margin-top:10px}\n";document.head.appendChild(s);})();
/* =====================================================================
   svm158 (0.99.334): Training im Fit-Inn Satz für Satz (379_fitinn_workout.sql). Präfix fw, FW.
   Albert, 16.12.2026: Übungen mit bewegter Grafik, Empfehlung, echte Wiederholungen und Gewicht, Pause, nächster Satz,
   Bestwerte, Punkte, Spitzen der Woche, Abwärmen bei hoher Belastung, Puls live.
   - Vollbild #fwHub (z-index 55, Dialoge der App liegen darüber). Einstieg: fwStart() aus dem Trainingsplan (svm151).
   - Empfehlungen sind feste Regeln (fwEmpfehlung), keine KI. Der Server speichert Sätze, Aufwärmen und Anstrengung.
   - Puls: nur mit Pulsgurt über Bluetooth im Browser (Android, Rechner). Er wird angezeigt und NICHT gespeichert oder verschickt.
   - Grafiken je Übung kommen als Dateien (fitness/<schlüssel>.webp und .mp4), Auftrag in docs/UEBERGABE_WORKOUT_CODEX.md. Ohne Datei steht nur der Tipp.
   ===================================================================== */
const FW = { d:null, i:0, phase:'start', wdh:{}, kg:{}, t:null, puls:null, pulsMax:0, raf:0 };
const fwE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
const fwSb = () => (typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
const fwKg = v => v == null ? '' : String(Number(v)).replace('.', ',') + ' kg';
const fwRuhig = () => { try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };

/* ---------- Tipp je Übung und Platz für die Grafik ----------
   Albert, 16.12.2026: keine Strichfiguren. Die Grafik kommt als Datei (fitness/<schlüssel>.webp, dazu .mp4 als kurze Schleife),
   siehe docs/UEBERGABE_WORKOUT_CODEX.md. Solange es sie nicht gibt, bleibt der Platz zu und der Tipp steht allein. */
const FW_TIPP = {
  hexbar: 'Rücken gerade, Brust raus. Aus den Beinen hochdrücken, die Stange nah am Körper.',
  burpee_box: 'Brust zum Boden, aufspringen, mit beiden Füßen sauber auf dem Kasten landen. Runter steigen, nicht springen.',
  ausfallschritt: 'Großer Schritt, hinteres Knie knapp über dem Boden, Oberkörper aufrecht. Vorderes Knie bleibt über dem Fuß.',
  pogo: 'Kurze, schnelle Sprünge aus dem Fußgelenk. Knie fast gestreckt, so kurz wie möglich am Boden.',
  landmine_press: 'Tief in die Kniebeuge, dann in einer Bewegung hoch und die Stange nach vorn oben drücken.',
  landmine_rotation: 'Arme lang, Rumpf fest. Die Stange im Bogen von Hüfte zu Hüfte führen, die Füße drehen mit.',
  kb_rudern: 'Oberkörper nach vorn, Rücken gerade. Ellbogen eng am Körper nach hinten ziehen, kurz halten.',
  kb_swing: 'Die Kraft kommt aus der Hüfte, nicht aus den Armen. Hüfte explosiv strecken, Kugel bis auf Brusthöhe.',
  kabel_brust: 'Schrittstellung, Rumpf fest. Den Griff gerade nach vorn drücken und langsam zurückführen.',
  kabel_rotation: 'Arme gestreckt, die Drehung kommt aus dem Oberkörper. Hüfte bleibt ruhig, langsam zurück.',
  trx_klappmesser: 'Füße in den Schlaufen, Hände unter den Schultern. Hüfte hochziehen, Beine gestreckt, langsam zurück.'
};
function fwFigurStart(box, k){
  if(!box) return; box.hidden = true; const basis = 'fitness/' + k, bild = new Image();
  bild.onload = () => { if(!box.isConnected) return; box.hidden = false;
    if(fwRuhig()){ box.innerHTML = `<img src="${basis}.webp" alt="">`; return; }
    box.innerHTML = `<video muted loop playsinline autoplay poster="${basis}.webp" src="${basis}.mp4"></video>`;
    const v = box.querySelector('video'); v.onerror = () => { box.innerHTML = `<img src="${basis}.webp" alt="">`; }; };
  bild.src = basis + '.webp';
}

/* ---------- Reihenfolge und Empfehlung ---------- */
// Die beiden Übungen eines Paars im Wechsel: A1, B1, A2, B2.
function fwFolge(d){ const F = []; ((d.plan && d.plan.paare) || []).forEach((paar, pi) => { for(let s = 1; s <= d.plan.saetze; s++) paar.forEach(u => F.push({ u, satz:s, paar:pi })); }); return F; }
function fwOffen(d){ const F = fwFolge(d), n = {}; (d.saetze || []).forEach(s => { n[s.uebung] = (n[s.uebung] || 0) + 1; }); return F.findIndex(x => (n[x.u.k] || 0) < x.satz); }
// Feste Regel: Wer beim letzten Mal in jedem Satz die obere Zahl geschafft hat, nimmt mehr Gewicht (oder mehr Wiederholungen ohne Gewicht).
function fwEmpfehlung(d, u){
  const L = (d.letzte || {})[u.k] || [], von = d.plan.wdh_von, bis = d.plan.wdh_bis;
  if(!L.length) return { wdh:von, kg:null, text:u.kg ? `Erstes Mal: Nimm ein Gewicht, mit dem du ${von} saubere Wiederholungen schaffst.` : `Ziel: ${von} bis ${bis} saubere Wiederholungen.` };
  const kg = Math.max(...L.map(s => Number(s.kg) || 0)), minW = Math.min(...L.map(s => s.wdh)), maxW = Math.max(...L.map(s => s.wdh));
  if(!u.kg || !kg) return minW >= bis ? { wdh:minW + 2, kg:null, text:`Letztes Mal ${maxW}. Heute ${minW + 2}, du bist so weit.` } : { wdh:Math.min(bis, Math.max(von, minW + 1)), kg:null, text:`Letztes Mal ${minW === maxW ? minW : minW + ' bis ' + maxW}. Heute eine mehr.` };
  if(minW >= bis){ const plus = kg >= 40 ? 5 : 2.5; return { wdh:von, kg:kg + plus, text:`Letztes Mal ${fwKg(kg)} mit ${minW} Wiederholungen in jedem Satz. Heute ${fwKg(kg + plus)}.` }; }
  if(minW < von - 5) return { wdh:von, kg:Math.max(0, kg - (kg >= 40 ? 5 : 2.5)), text:`Letztes Mal nur ${minW} mit ${fwKg(kg)}. Geh etwas runter und mach ${von} saubere.` };
  return { wdh:Math.min(bis, minW + 1), kg, text:`Letztes Mal ${fwKg(kg)} mit ${minW === maxW ? minW : minW + ' bis ' + maxW}. Gleiches Gewicht, heute mehr Wiederholungen.` };
}

/* ---------- Puls über Bluetooth (nur Anzeige, nichts wird gespeichert) ---------- */
const fwPulsGeht = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
async function fwPulsVerbinden(){
  try{ const g = await navigator.bluetooth.requestDevice({ filters:[{ services:['heart_rate'] }] }); const s = await g.gatt.connect();
    const c = await (await s.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
    c.addEventListener('characteristicvaluechanged', e => { const v = e.target.value, w = (v.getUint8(0) & 1) ? v.getUint16(1, true) : v.getUint8(1); fwPulsSetzen(w); });
    g.addEventListener('gattserverdisconnected', () => fwPulsSetzen(null)); await c.startNotifications();
  }catch(e){ const m = document.querySelector('#fwHub .fw-pulsb'); if(m) m.textContent = 'Pulsgurt nicht gefunden'; }
}
function fwPulsSetzen(w){ FW.puls = w && w > 30 && w < 240 ? w : null; if(FW.puls) FW.pulsMax = Math.max(FW.pulsMax, FW.puls);
  document.querySelectorAll('#fwHub [data-fw-puls]').forEach(x => { x.hidden = !FW.puls; x.querySelector('b').textContent = FW.puls || ''; }); fwPauseHinweis(); }
const fwPulsHtml = () => `<span class="fw-puls" data-fw-puls ${FW.puls ? '' : 'hidden'}><i></i><b>${FW.puls || ''}</b> Puls</span>`;

/* ---------- Bildschirme ---------- */
function fwHub(){ let h = document.getElementById('fwHub'); if(!h){ h = document.createElement('div'); h.id = 'fwHub'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Training'); document.body.appendChild(h); } return h; }
function fwZu(){ clearInterval(FW.t); const h = document.getElementById('fwHub'); if(h) h.remove(); try{ if(typeof fiKarten === 'function'){ const k = document.getElementById('fiHome'); if(k) k.dataset.h = ''; fiKarten(true); } }catch(e){} }
async function fwLaden(){ const sb = fwSb(); if(!sb) return null; try{ const { data, error } = await sb.rpc('fitinn_workout'); if(error) throw error; FW.d = data; }catch(e){ FW.d = null; } return FW.d; }
const fwKopf = (titel, mitte) => `<header class="fw-kopf2"><button type="button" class="fw-x" data-fw-zu aria-label="Schließen">Schließen</button><span>${mitte || ''}</span>${fwPulsHtml()}</header>${titel ? `<p class="fw-auge">${fwE(titel)}</p>` : ''}`;
function fwBinden(h){ h.querySelectorAll('[data-fw-zu]').forEach(b => b.onclick = fwZu); }

async function fwStart(){
  const h = fwHub(); h.scrollTop=0; h.innerHTML = '<div class="fw-b"><p class="note">Lädt</p></div>';
  const d = await fwLaden();
  if(!d || !d.darf || !d.plan){ h.innerHTML = `<div class="fw-b">${fwKopf('Training')}<h2>Kein Plan hinterlegt</h2><p>Gerade ist kein Trainingsplan mit Übungen hinterlegt.</p></div>`; return fwBinden(h); }
  const F = fwFolge(d), i = fwOffen(d), getan = (d.saetze || []).length, n = {}; (d.saetze || []).forEach(s => { n[s.uebung] = (n[s.uebung] || 0) + 1; });
  h.innerHTML = `<div class="fw-b">${fwKopf('Fit-Inn · ' + d.plan.titel)}
    <h2>${getan ? (i < 0 ? 'Alle Sätze geschafft' : 'Weiter geht es') : 'Bereit?'}</h2>
    <p>${fwE(`${d.plan.saetze} Sätze je Übung, ${d.plan.wdh_von} bis ${d.plan.wdh_bis} Wiederholungen. Die beiden Übungen eines Paars im Wechsel, dazwischen kurz Pause.`)}</p>
    <ol class="fw-liste">${d.plan.paare.map(paar => `<li>${paar.map(u => `<span class="${(n[u.k] || 0) >= d.plan.saetze ? 'ok' : ''}"><b>${fwE(u.titel)}</b><em>${(n[u.k] || 0)} von ${d.plan.saetze}</em></span>`).join('')}</li>`).join('')}</ol>
    <div class="fw-unten">${i >= 0 ? `<button type="button" class="btn fw-haupt" id="fwLos">${getan ? 'Weiter trainieren' : 'Training starten'}</button>` : ''}
      ${getan ? `<button type="button" class="btn ${i < 0 ? 'fw-haupt' : 'ghost'}" id="fwEnde">Training abschließen</button>` : ''}</div>
    ${fwPulsGeht() && !FW.puls ? '<button type="button" class="btn ghost fw-pulsb">Pulsgurt verbinden</button><p class="note small">Der Puls wird nur angezeigt, nicht gespeichert.</p>' : ''}
    ${fwSpitzenHtml(d)}</div>`;
  fwBinden(h);
  const los = h.querySelector('#fwLos'); if(los) los.onclick = () => { if(d.liste == null && !getan) return fwListeFragen(); fwSatz(); };
  const en = h.querySelector('#fwEnde'); if(en) en.onclick = fwAbschluss;
  const pb = h.querySelector('.fw-pulsb'); if(pb) pb.onclick = fwPulsVerbinden;
}
function fwListeFragen(){
  const h = fwHub(); h.scrollTop=0; h.innerHTML = `<div class="fw-b">${fwKopf('Bevor es losgeht')}<h2>Spitzen der Woche</h2>
    <p>Jede Woche zeigt die App die beste Leistung je Übung und die meisten Punkte, mit Vornamen. Willst du dort auftauchen? Du kannst das jederzeit ändern.</p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-l="1">Ja, ich bin dabei</button><button type="button" class="btn ghost" data-fw-l="0">Nein, nur für mich</button></div></div>`;
  fwBinden(h); h.querySelectorAll('[data-fw-l]').forEach(b => b.onclick = async () => { try{ const { data } = await fwSb().rpc('fitinn_liste_setzen', { p_an: b.dataset.fwL === '1' }); if(data) FW.d = data; }catch(e){} fwSatz(); });
}
// Nur fachlich bestätigte Einträge kommen in dieses Verzeichnis.
// Das lokale Prüfwerkzeug setzt die Entwürfe ausschließlich im Testfenster ein.
const FW_HILFEN = Object.freeze({});
function fwHilfe(k){
  const entry=FW_HILFEN[k];
  if(!entry)return '';
  const [titel,geraet,muskeln,kurz,ablauf,achte,fehler,leicht,schwer]=entry;
  const list=(text,tag)=>'<'+tag+'>'+text.split(' / ').map(t=>'<li>'+fwE(t)+'</li>').join('')+'</'+tag+'>';
  return '<details class="fw-guide"><summary>So geht die Übung</summary><p>'+fwE(kurz)+'</p><p>'+fwE(geraet)+' · '+fwE(muskeln)+'</p>'+
    list(ablauf,'ol')+'<h3>Achte darauf</h3>'+list(achte,'ul')+'<h3>Häufige Fehler</h3>'+list(fehler,'ul')+
    '<p><b>Leichter</b> '+fwE(leicht)+'</p><p><b>Schwerer</b> '+fwE(schwer)+'</p></details>';
}
function fwSatz(){
  const d = FW.d, F = fwFolge(d), i = fwOffen(d); if(i < 0) return fwAbschluss();
  const x = F[i], u = x.u, E = fwEmpfehlung(d, u), heute = (d.saetze || []).filter(s => s.uebung === u.k);
  const alt=(d.letzte || {})[u.k] || [];
  const vor = heute[heute.length - 1] || alt[x.satz-1] || alt[alt.length-1];
  let wdh = vor ? vor.wdh : E.wdh, kg = vor ? Number(vor.kg) || 0 : (E.kg || 0);
  const h = fwHub();
  h.scrollTop=0;
  const wZiel=Math.max(1,Math.min(200,E.wdh)), kZiel=Math.max(0,Math.min(400,E.kg||0));
  const anders=vor&&(wdh!==wZiel||(u.kg&&kg!==kZiel));
  h.innerHTML = `<div class="fw-b fw-satzb">${fwKopf('', `Satz ${x.satz} von ${d.plan.saetze} · ${i + 1} von ${F.length}`)}
    <div class="fw-bahn"><i style="width:${Math.round(i / F.length * 100)}%"></i></div>
    <p class="fw-paar">Paar ${x.paar+1} von ${d.plan.paare.length}</p>
    <div class="fw-fig" aria-hidden="true" hidden></div>
    <h2>${fwE(u.titel)}</h2><p class="fw-tipp">${fwE(FW_TIPP[u.k] || '')}</p>
    ${fwHilfe(u.k)}
    <div class="fw-empf"><p>${fwE(E.text)}</p>${anders?`<button type="button" id="fwVorschlag">Vorschlag übernehmen · ${wZiel}${u.kg?' × '+fwKg(kZiel):' Wdh.'}</button>`:''}</div>
    <p class="fw-origin" id="fwOrigin">${vor?(heute.length?'Vorbelegt wie im vorigen Satz':'Vorbelegt wie beim letzten Training'):'Deine Werte'}</p>
    <div class="fw-ein">
      <div class="fw-zahl"><span>Wiederholungen</span><div><button type="button" data-fw-w="-1" aria-label="Eine weniger">−</button><b id="fwW">${wdh}</b><button type="button" data-fw-w="1" aria-label="Eine mehr">+</button></div></div>
      ${u.kg ? `<div class="fw-zahl"><span>Gewicht in kg</span><div><button type="button" data-fw-k="-2.5" aria-label="Weniger Gewicht">−</button><b id="fwK">${String(kg).replace('.', ',')}</b><button type="button" data-fw-k="2.5" aria-label="Mehr Gewicht">+</button></div></div>` : ''}
    </div>
    <p class="fi-msg" id="fwMsg" role="status" aria-live="polite"></p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwOk">Satz geschafft</button><button type="button" class="btn ghost" id="fwUeb">Zur Übersicht</button></div></div>`;
  fwBinden(h); fwFigurStart(h.querySelector('.fw-fig'), u.k);
  const source=h.querySelector('#fwOrigin');
  const apply=h.querySelector('#fwVorschlag');
  if(apply)apply.onclick=()=>{
    wdh=wZiel;kg=kZiel;
    h.querySelector('#fwW').textContent=wdh;
    if(u.kg)h.querySelector('#fwK').textContent=String(kg).replace('.',',');
    source.textContent='Vorschlag übernommen';
  };
  h.querySelector('.fw-ein').addEventListener('click',ev=>{if(ev.target.closest('button'))source.textContent='Deine Eingabe';});
  h.querySelectorAll('[data-fw-w]').forEach(b => b.onclick = () => { wdh = Math.max(1, Math.min(200, wdh + Number(b.dataset.fwW))); h.querySelector('#fwW').textContent = wdh; });
  h.querySelectorAll('[data-fw-k]').forEach(b => b.onclick = () => { kg = Math.max(0, Math.min(400, kg + Number(b.dataset.fwK))); h.querySelector('#fwK').textContent = String(kg).replace('.', ','); });
  h.querySelector('#fwUeb').onclick = fwStart;
  h.querySelector('#fwOk').onclick = async () => { const ok = h.querySelector('#fwOk'); ok.disabled = true;
    try{ const { data, error } = await fwSb().rpc('fitinn_satz_setzen', { p_uebung: u.k, p_wdh: wdh, p_kg: u.kg ? kg : null }); if(error) throw error; FW.d = data;
      const best = Number((d.best || {})[u.k] || 0), wert = (u.kg && kg > 0 ? kg : 1) * wdh; fwPause(best > 0 && wert > best ? u : null);
    }catch(e){ ok.disabled = false; h.querySelector('#fwMsg').textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}
function fwPauseHinweis(){ const m = document.querySelector('#fwHub #fwPh'); if(!m || !FW.puls) return; const rest = Number(m.dataset.rest || 0);
  m.textContent = rest <= 0 ? 'Wenn du mehr Zeit brauchst, verlängere die Pause.' : 'Atme ruhig weiter.'; }
function fwPause(rekord){
  const d = FW.d, i = fwOffen(d); if(i < 0) return fwAbschluss(rekord);
  const F = fwFolge(d), naechste = F[i], sek = d.plan.pause_s || 45; let rest = sek;
  const h = fwHub();
  h.innerHTML = `<div class="fw-b fw-pauseb">${fwKopf('Pause')}
    ${rekord ? `<p class="fw-rekord">Neuer Bestwert: ${fwE(rekord.titel)}</p>` : ''}
    <div class="fw-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="fw-r0"/><circle cx="60" cy="60" r="52" class="fw-r1" id="fwR" stroke-dasharray="327" stroke-dashoffset="0"/></svg><b id="fwSek">${rest}</b></div>
    <p class="fw-empf" id="fwPh" data-rest="${rest}">So lang wie nötig, so kurz wie möglich.</p>
    <p class="fw-naechst">Gleich: <b>${fwE(naechste.u.titel)}</b>, Satz ${naechste.satz}</p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwWeiter">Weiter</button><button type="button" class="btn ghost" id="fwMehr">Noch 20 Sekunden</button></div></div>`;
  fwBinden(h); h.scrollTop=0; clearInterval(FW.t);
  const zeig = () => { const s = h.querySelector('#fwSek'), r = h.querySelector('#fwR'), p = h.querySelector('#fwPh'); if(!s) return clearInterval(FW.t); s.textContent = Math.max(0, rest); r.setAttribute('stroke-dashoffset', String(327 * (1 - Math.min(sek, Math.max(0, rest)) / sek))); p.dataset.rest = rest; fwPauseHinweis(); };
  let end=Date.now()+sek*1000;
  const startTimer=()=>{clearInterval(FW.t);FW.t = setInterval(() => { rest=Math.max(0,Math.ceil((end-Date.now())/1000)); zeig(); if(rest <= 0){ clearInterval(FW.t); const w = h.querySelector('#fwWeiter'); if(w) w.classList.add('fw-jetzt'); try{ navigator.vibrate && navigator.vibrate(120); }catch(e){} } }, 1000); };startTimer();
  h.querySelector('#fwWeiter').onclick = () => { clearInterval(FW.t); fwSatz(); };
  h.querySelector('#fwMehr').onclick = () => { end=Math.max(Date.now(),end)+20000;rest=Math.ceil((end-Date.now())/1000);
    h.querySelector('#fwWeiter').classList.remove('fw-jetzt');zeig();startTimer(); };
}
function fwAbschluss(){
  const d = FW.d, h = fwHub(); clearInterval(FW.t); let rpe = (d.einheit && d.einheit.rpe) || 6, cardio = (d.einheit && d.einheit.cardio_min) != null ? d.einheit.cardio_min : 10;
  const wort = r => r <= 3 ? 'locker' : r <= 5 ? 'gut machbar' : r <= 7 ? 'anstrengend' : r <= 9 ? 'sehr hart' : 'alles gegeben';
  h.innerHTML = `<div class="fw-b">${fwKopf('Geschafft')}<h2>Wie war es?</h2>
    <div class="fw-zahl breit"><span>Aufwärmen und Cardio in Minuten</span><div><button type="button" data-fw-c="-5" aria-label="Weniger">−</button><b id="fwC">${cardio}</b><button type="button" data-fw-c="5" aria-label="Mehr">+</button></div></div>
    <label class="fw-rpe"><span>Wie hart war das Training? <b id="fwRt">${rpe} · ${wort(rpe)}</b></span><input type="range" id="fwRpe" min="1" max="10" step="1" value="${rpe}"></label>
    <p class="fi-msg" id="fwMsg" role="status" aria-live="polite"></p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwFertig">Training abschließen</button><button type="button" class="btn ghost" id="fwUeb">Zur Übersicht</button></div></div>`;
  fwBinden(h);
  h.querySelectorAll('[data-fw-c]').forEach(b => b.onclick = () => { cardio = Math.max(0, Math.min(120, cardio + Number(b.dataset.fwC))); h.querySelector('#fwC').textContent = cardio; });
  h.querySelector('#fwRpe').oninput = e => { rpe = Number(e.target.value); h.querySelector('#fwRt').textContent = rpe + ' · ' + wort(rpe); };
  h.querySelector('#fwUeb').onclick = fwStart;
  h.querySelector('#fwFertig').onclick = async () => { const b = h.querySelector('#fwFertig'); b.disabled = true;
    try{ const { data, error } = await fwSb().rpc('fitinn_einheit_fertig', { p_cardio: cardio, p_rpe: rpe }); if(error) throw error; FW.d = data; fwErgebnis(); }
    catch(e){ b.disabled = false; h.querySelector('#fwMsg').textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}
// Abwärmen: bei hoher eigener Anstrengung, vielen Sätzen oder hohem Puls gibt es fünf ruhige Minuten und die Mobilisation.
function fwAbwaermen(d){ const e = d.einheit || {}, n = (d.saetze || []).length; return (e.rpe || 0) >= 8 || n >= 20 || (FW.pulsMax || 0) >= 175; }
function fwErgebnis(){
  const d = FW.d, e = d.einheit || {}, h = fwHub(), n = (d.saetze || []).length, vol = (d.saetze || []).reduce((a, s) => a + (Number(s.kg) || 0) * s.wdh, 0);
  h.innerHTML = `<div class="fw-b fw-ergb">${fwKopf('Fit-Inn · Ergebnis')}
    <div class="fw-pkt"><b id="fwPkt">0</b><span>Punkte</span></div>
    <div class="fw-drei"><div><b>${n}</b><span>Sätze</span></div><div><b>${Math.round(vol).toLocaleString('de-DE')}</b><span>Kilo bewegt</span></div><div><b>${e.bestwerte || 0}</b><span>${e.bestwerte === 1 ? 'Bestwert' : 'Bestwerte'}</span></div></div>
    <p class="note small">5 Punkte je Satz, 1 je Minute Aufwärmen, 15 je neuem Bestwert, 10 für ein hartes Training. Diese Woche: ${d.woche_punkte} Punkte.</p>
    ${fwAbwaermen(d) ? `<div class="fw-cool"><b>Das war hart. Jetzt runterkommen.</b><p>Fünf Minuten locker ausradeln oder gehen, bis der Atem ruhig ist. Danach Hüftbeuger, Beinbeuger und Adduktoren in der Bewegung lockern. Trinken, und morgen eher locker.</p></div>` : ''}
    ${fwSpitzenHtml(d)}
    <div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-zu>Fertig</button></div></div>`;
  fwBinden(h);
  const z = h.querySelector('#fwPkt'), ziel = e.punkte || 0; if(fwRuhig()){ z.textContent = ziel; return; }
  const t0 = performance.now(); const lauf = t => { if(!z.isConnected) return; const u = Math.min(1, (t - t0) / 900); z.textContent = Math.round(ziel * (1 - Math.pow(1 - u, 3))); if(u < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf);
}
function fwSpitzenHtml(d){
  const S = d.spitzen || [], R = d.rang || []; if(!S.length && !R.length) return '';
  return `<section class="fw-spitzen"><h3>Spitzen der Woche</h3>
    ${R.length ? `<ol class="fw-rang">${R.map(r => `<li class="${r.ich ? 'ich' : ''}"><span>${fwE(r.ich ? 'Du' : r.name)}</span><b>${r.punkte}</b></li>`).join('')}</ol>` : ''}
    ${S.length ? `<ul class="fw-top">${S.map(s => `<li class="${s.ich ? 'ich' : ''}"><span>${fwE(s.titel)}</span><b>${s.kg ? fwKg(s.kg) + ' × ' : ''}${s.wdh}</b><em>${fwE(s.ich ? 'Du' : s.name)}</em></li>`).join('')}</ul>` : ''}
    <button type="button" class="fw-link" id="fwListe">${d.liste ? 'Mich nicht mehr in der Wochenliste zeigen' : 'Mich in der Wochenliste zeigen'}</button></section>`;
}
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('#fwHub #fwListe'); if(!b) return;
  try{ const { data } = await fwSb().rpc('fitinn_liste_setzen', { p_an: !FW.d.liste }); if(data){ FW.d = data; const alt = b.closest('.fw-spitzen'); if(alt){ alt.outerHTML = fwSpitzenHtml(data); } } }catch(err){} });
window.fwStart = fwStart;
// Einstieg im Trainingsplan (svm151): „Training starten“ wird der Hauptknopf, „Heute trainiert“ bleibt als zweiter Weg.
if(typeof fiPlanBlatt === 'function'){ const _fp158 = fiPlanBlatt; fiPlanBlatt = async function(){ const r = await _fp158.apply(this, arguments);
  try{ const z = document.querySelector('.fi-planb #fiPlanZ'); if(z && !document.getElementById('fwEin')){ const b = document.createElement('div'); b.className = 'btnrow'; b.innerHTML = '<button type="button" class="btn" id="fwEin">Training starten</button>'; z.after(b);
      const ht = document.querySelector('.fi-planb #fiHeute'); if(ht) ht.classList.add('ghost'); b.firstChild.onclick = () => { try{ closeOverlay(); }catch(e){} fwStart(); }; } }catch(e){}
  return r; }; window.fiPlanBlatt = fiPlanBlatt; }

(function(){var s=document.createElement('style');s.textContent="#fwHub{position:fixed;inset:0;z-index:55;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-b{max-width:520px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 28px);display:flex;flex-direction:column;gap:12px}\n#fwHub h2{margin:0;font-size:28px;line-height:1.1;color:var(--fw-fg,#f6f6f2)}#fwHub h3{margin:0 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub p{margin:0;line-height:1.45;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-kopf2{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:var(--fw-fg2,#c8d2e4);min-height:36px}\n#fwHub .fw-x{background:none;border:0;color:var(--fw-fg2,#c8d2e4);font:inherit;padding:8px 0;cursor:pointer}\n#fwHub .fw-auge{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub .fw-bahn{height:4px;border-radius:2px;background:var(--fw-li,rgba(255,255,255,.14));overflow:hidden}#fwHub .fw-bahn i{display:block;height:100%;background:var(--fw-or,#ff8731)}\n#fwHub .fw-fig{width:100%;aspect-ratio:4/3;max-height:34vh;border-radius:18px;overflow:hidden;background:var(--fw-fl,#0b1d3d)}#fwHub .fw-fig[hidden]{display:none}\n#fwHub .fw-fig img,#fwHub .fw-fig video{width:100%;height:100%;object-fit:cover;display:block}\n#fwHub .fw-tipp{font-size:15px}#fwHub .fw-empf{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-ein{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}\n#fwHub .fw-zahl{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:16px;padding:10px;min-width:0}\n#fwHub .fw-zahl span{display:block;font-size:12px;color:var(--fw-fg2,#c8d2e4);margin-bottom:6px}\n#fwHub .fw-zahl div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n#fwHub .fw-zahl b{font-size:30px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-zahl button{width:44px;height:44px;border-radius:50%;border:1px solid var(--fw-li2,rgba(255,255,255,.22));background:none;color:var(--fw-fg,#f6f6f2);font-size:24px;line-height:1;cursor:pointer}\n#fwHub .fw-zahl button:active{transform:scale(.94)}\n#fwHub .fw-unten{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:8px}\n#fwHub#fwHub .btn{width:100%;min-height:52px;font-size:17px;border-radius:14px;box-shadow:none!important}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-or,#ff8731)!important;color:var(--fw-auf,#041127)!important;border-color:transparent!important}\n#fwHub#fwHub .btn.ghost{background:transparent!important;color:var(--fw-fg,#f6f6f2)!important;border:1px solid var(--fw-li2,rgba(255,255,255,.22))!important}\n#fwHub .fw-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n#fwHub .fw-liste li{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}\n#fwHub .fw-liste span{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#fwHub .fw-liste b{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-liste em{font-style:normal;font-size:13px;color:var(--fw-fg2,#c8d2e4);white-space:nowrap}#fwHub .fw-liste span.ok em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-ring{position:relative;width:min(62vw,240px);aspect-ratio:1;margin:8px auto}\n#fwHub .fw-ring svg{width:100%;height:100%;transform:rotate(-90deg)}#fwHub .fw-ring circle{fill:none;stroke-width:8}\n#fwHub .fw-r0{stroke:var(--fw-li,rgba(255,255,255,.14))}#fwHub .fw-r1{stroke:var(--fw-or,#ff8731);stroke-linecap:round;transition:stroke-dashoffset 1s linear}\n#fwHub .fw-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-pauseb{text-align:center}#fwHub .fw-pauseb .fw-kopf2{text-align:left}\n#fwHub .fw-rekord{font-weight:700;color:var(--fw-or,#ff8731);font-size:18px}\n#fwHub .fw-puls{display:inline-flex;align-items:center;gap:6px;font-size:13px}#fwHub .fw-puls b{font-size:18px;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-puls i{width:8px;height:8px;border-radius:50%;background:#e5484d;animation:fwPuls 1s ease-in-out infinite}\n@keyframes fwPuls{50%{transform:scale(1.5);opacity:.6}}\n#fwHub .fw-rpe{display:flex;flex-direction:column;gap:10px}#fwHub .fw-rpe span{display:flex;justify-content:space-between;gap:10px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rpe b{color:var(--fw-fg,#f6f6f2)}#fwHub .fw-rpe input{width:100%;accent-color:#ff8731;height:36px}\n#fwHub .fw-pkt{text-align:center;padding:10px 0}#fwHub .fw-pkt b{display:block;font-size:88px;line-height:1;color:var(--fw-or,#ff8731);font-variant-numeric:tabular-nums}\n#fwHub .fw-pkt span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n#fwHub .fw-drei div{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 4px;text-align:center}\n#fwHub .fw-drei b{display:block;font-size:24px;color:var(--fw-fg,#f6f6f2)}#fwHub .fw-drei span{font-size:12px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-cool{border-left:3px solid var(--fw-bl,#2f8bef);padding:4px 0 4px 12px}#fwHub .fw-cool b{color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-spitzen{margin-top:8px}#fwHub .fw-rang,#fwHub .fw-top{list-style:none;margin:0 0 10px;padding:0}\n#fwHub .fw-rang li,#fwHub .fw-top li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--fw-li,rgba(255,255,255,.14));color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rang li span,#fwHub .fw-top li span{flex:1;min-width:0}#fwHub .fw-rang b,#fwHub .fw-top b{color:var(--fw-fg,#f6f6f2);white-space:nowrap}\n#fwHub .fw-top em{font-style:normal;font-size:13px;min-width:64px;text-align:right}#fwHub li.ich span,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-link{background:none;border:0;padding:6px 0;color:var(--fw-fg2,#c8d2e4);text-decoration:underline;font:inherit;font-size:13px;cursor:pointer}\n#fwHub .fw-jetzt{animation:fwJetzt 1.2s ease-in-out infinite}@keyframes fwJetzt{50%{transform:scale(1.03)}}\n@media (prefers-reduced-motion:reduce){#fwHub .fw-jetzt,#fwHub .fw-puls i{animation:none}#fwHub .fw-r1{transition:none}}\n#fwHub .fw-puls[hidden]{display:none}\n#fwHub{--fw-floor:#071323;--fw-mint:#93efca;background:var(--fw-floor);font-variant-numeric:tabular-nums}\n#fwHub .fw-b{padding-inline:clamp(16px,5vw,28px)}\n#fwHub h2{font:800 clamp(33px,8.5vw,46px)/1.02 Heim,system-ui;letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:balance}\n#fwHub .fw-kopf2{min-height:46px}\n#fwHub .fw-x,#fwHub .fw-link{min-height:44px}\n#fwHub .fw-bahn i{background:var(--fw-mint)}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-family:Heim,system-ui;font-weight:800;letter-spacing:-.015em}\n#fwHub .fw-r1{stroke:var(--fw-mint)}\n#fwHub .fw-rang li.ich,#fwHub .fw-top li.ich,#fwHub li.ich b,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-top li,#fwHub .fw-rang li{padding-block:12px;overflow-wrap:anywhere}\n#fwHub .fw-unten .btn{min-height:50px;border-radius:14px!important}\n#fwHub .fw-liste li{padding-block:13px}\n#fwHub .fw-empf{padding:0}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-rekord{animation:fwBest .4s ease-out both}@keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}\n\n#fwHub h2{font:650 clamp(25px,6.8vw,32px)/1.13 InterV,system-ui;letter-spacing:-.035em;text-wrap:balance}\n#fwHub .fw-paar,#fwHub .fw-origin{font-size:14px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-empf p{font-weight:500;color:var(--fw-fg,#f6f6f2);text-wrap:pretty}\n#fwHub #fwVorschlag,#fwHub .fw-guide summary{display:flex;align-items:center;min-height:44px;border:0;background:none;color:var(--fw-mint);cursor:pointer;padding:0;text-align:left;font:600 15px/1.35 InterV,system-ui}\n#fwHub .fw-guide summary::before{content:'+';font-size:20px;margin-right:10px}\n#fwHub .fw-guide[open] summary::before{content:'−'}\n#fwHub .fw-guide li{line-height:1.55;margin-bottom:6px}\n#fwHub .fw-guide p{margin:8px 0}\n#fwHub .fw-ein{grid-template-columns:1fr;gap:8px}\n#fwHub .fw-zahl{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n#fwHub .fw-zahl span{margin:0;font-size:14px}\n#fwHub .fw-zahl b{min-width:66px;font-weight:550;font-size:26px;text-align:center}\n#fwHub .fw-zahl button{width:48px;height:48px;background:var(--fw-btn,#223653);border:none;flex:none}\n#fwHub .fw-zahl,#fwHub .fw-liste li,#fwHub .fw-drei div{background:var(--fw-sheet,#12243b);border:0;border-radius:14px}\n#fwHub#fwHub .btn{box-shadow:none!important;border:none!important;min-height:46px}\n#fwHub#fwHub .btn.ghost{background:var(--fw-sheet,#12243b)!important}\n#fwHub .fw-b button,#fwHub .fw-b input{min-height:44px}\n#fwHub .fw-b input{font-size:16px}\n#fwHub .fw-b p,#fwHub .fw-b li{text-wrap:pretty}\n#fwHub .fw-b .fw-kopf2{font-size:14px}\n#fwHub .fw-b .fw-liste b{font-weight:550}\n#fwHub .fw-top li.ich em,#fwHub .fw-rang li.ich b{color:var(--fw-or,#ff8731)}\n#fwHub .fi-msg:empty{display:none}\n@media(max-width:365px){#fwHub .fw-zahl div{width:100%}}\n@media(prefers-reduced-motion:reduce){#fwHub *{animation:none!important;transition:none!important}}\n\n#fwHub#fwHub .fw-b .fw-unten button.btn{border:0!important;box-shadow:none!important;font-weight:600!important;font-size:16px!important;min-height:50px!important}\n#fwHub .fw-satzb .fw-empf p{font-weight:450!important}\n#fwHub .fw-b .fw-zahl button{box-shadow:none!important}\n#fwHub .fw-b .fw-tipp{font-size:16px}\n";document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent=".p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--mute:#b5bdbe;--orange:#d6ff41;--line:#353b40;color-scheme:dark;background:var(--ink);color:var(--paper);font:16px/1.45 InterV,system-ui,sans-serif;border:1px solid var(--line);border-radius:16px;padding:0 24px 32px;width:min(760px,94vw);max-width:100%;max-height:90dvh;overflow:auto;box-sizing:border-box}\n.p696 *, .p696-sheet *{box-sizing:border-box}\n.p696::backdrop,.p696-sheet::backdrop{background:rgb(2 8 20 / 78%)}\n.p696 header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:10px 0}\n.p696 header span,.p696-kicker,.p696-entry small,.p696-item small,.p696-medal small{font:700 13px/1.4 Barlow,system-ui,sans-serif;letter-spacing:.13em;color:#c6cfc6}\n.p696 nav{display:flex;gap:4px;overflow-x:auto;padding:8px 0;scrollbar-width:thin}\n.p696 nav button,.p696 header button,.p696-btn{min-height:44px;min-width:44px;padding:9px 14px;border:1px solid #4c545b;border-radius:8px;background:#191d22;color:#fff;font:650 15px/1.3 system-ui;cursor:pointer}\n.p696 nav button{border-color:transparent;background:transparent;white-space:nowrap;color:#b2babc}\n.p696 nav button[aria-current=page]{color:#fff;border-bottom:3px solid var(--orange);border-radius:0}\n.p696-btn.primary,.p696-entry .primary{background:#d6ff41;border-color:#d6ff41;color:#141a0c}\n.p696 :focus-visible,.p696-sheet :focus-visible{outline:3px solid #c4a4ff;outline-offset:3px}\n.p696-btn:disabled{opacity:.68}\n.p696 h2,.p696 h3,.p696-item h3,.p696-sheet h3,.p696-entry h3{margin:.25em 0 .45em;line-height:1.04;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.01em;color:inherit}\n.p696 h2{font-size:clamp(34px,8vw,66px)}.p696 h3,.p696-sheet h3{font-size:clamp(24px,5vw,36px)}.p696 p,.p696-sheet p{color:var(--mute);margin:.55em 0 .9em}\n.p696-hero{position:relative;isolation:isolate;overflow:hidden;padding:clamp(20px,5vw,44px);background:#0b1c34;border-radius:12px;border-left:5px solid var(--orange)}\n.p696-hero::before,.p696-entry::before{content:\"\";position:absolute;inset:0;z-index:-1;background:center 64%/cover url('project696/media/winterstart.webp');opacity:.24}\n.p696-hero.gold{border-color:#ddf787}.p696-total,.p696-instrument strong{font:400 clamp(70px,16vw,126px)/1 Anton,Impact,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums}.p696-total small{font:700 .23em/1 system-ui;color:var(--orange)}\n.p696 progress{appearance:none;display:block;width:100%;height:8px;border:0;background:#414b41;border-radius:4px;overflow:hidden;margin:12px 0}.p696 progress::-webkit-progress-bar{background:#414b41}.p696 progress::-webkit-progress-value{background:var(--orange);transition:width .5s ease}.p696 progress::-moz-progress-bar{background:var(--orange)}\n.p696-between,.p696-row,.p696-actions,.p696-entry{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.p696-between,.p696-entry{justify-content:space-between}.p696-actions{margin:12px 0}.p696-between span,.p696-stat span{font-size:14px;color:var(--mute)}\n.p696-stats,.p696-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:12px 0}.p696-stat{padding:10px 0;border-top:1px solid var(--line);display:grid}.p696-stat b{font:400 32px/1.3 Anton,Impact,sans-serif}\n.p696-block{border-top:1px solid var(--line);padding:18px 0;margin-top:8px}.p696-marks,.p696-heat{display:flex;flex-wrap:wrap;gap:5px}.p696-marks span,.p696-chip{display:inline-block;padding:6px 9px;border:1px solid var(--line);border-radius:4px;font-size:13px}.p696-marks .on{background:#395538;color:#fff}\n.p696-heat span{width:15px;height:15px;border:1px solid #4d5b70;border-radius:3px}.heat1{background:#3363a0}.heat2{background:#5e9be6}.heat3{background:#d6ff41}\n.p696 label,.p696-sheet label{display:grid;gap:5px;margin:10px 0;color:#e7eae3;font-size:15px}.p696 input:not([type=checkbox]),.p696 select,.p696-sheet select,.p696-sheet input{width:100%;min-height:44px;color:#fff;background:#171b20;border:1px solid #4c545b;padding:9px 12px;border-radius:6px;font:inherit}\n.p696 .p696-check{display:flex;align-items:center;gap:12px;min-height:44px}.p696-check input{width:21px;height:21px;accent-color:#d6ff41}\n.p696 .p696-btn,.p696-sheet .p696-btn{margin:2px}.p696 details{border-bottom:1px solid var(--line);padding:6px 0}.p696 summary{min-height:44px;padding:10px 0;cursor:pointer}.p696 #p696note:empty{display:none}.p696 #p696note:not(:empty){padding:12px;background:#273020;border-radius:6px}\n.p696-ranks{list-style:decimal inside;padding:0}.p696-ranks li{border-bottom:1px solid var(--line);padding:8px 0}.p696-avatar{width:38px;height:38px;display:inline-grid;place-items:center;vertical-align:middle;object-fit:cover;border-radius:50%;background:#373141;color:#fff;margin-right:8px;font-style:normal}.p696-ranks b{float:right}\n.p696-instrument{padding:22px;background:#191d22;border-left:4px solid var(--orange)}.p696 svg,.p696-sheet svg{max-width:100%}.p696-instrument svg,.p696-sheet svg{display:block;width:100%;max-height:150px}.p696-instrument path,.p696-sheet svg path{fill:none;stroke:#d6ff41;stroke-width:2}\n.p696-item,.p696-medal{position:relative;background:#192124;border:1px solid #3b4346;border-radius:10px;padding:14px;min-width:0}.p696-item h3,.p696-medal h4{font-size:19px;margin:7px 0}.p696-item p,.p696-medal p{font-size:14px}.p696-medal:not(.earned){background:#15191d}.p696-item.Gold,.p696-medal.earned{border-color:#b89a56}.p696-token{width:60px;height:54px;clip-path:polygon(50% 0,95% 22%,95% 75%,50% 100%,5% 75%,5% 22%);display:grid;place-items:center;color:#142031;background:#d39767;font:700 22px/1 system-ui}.Silber .p696-token{background:#c2d1df}.Gold .p696-token{background:#ecd38f}\n.p696-sheet{width:min(440px,94vw);padding:22px}.p696-reveal{display:grid;place-items:center;min-height:100px;border:1px solid #887199;color:#d9b8ed;font:bold 24px/1.2 system-ui}\n.p696-entry{position:relative;isolation:isolate;overflow:hidden;border-left:4px solid #d6ff41!important;background:#161c1d;color:white!important}.p696-entry h3{color:white;font-size:30px}\n@media(max-width:500px){.p696{width:100%;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:env(safe-area-inset-top) 16px max(26px,env(safe-area-inset-bottom));border:0;border-radius:0}.p696-sheet{max-height:82dvh}.p696-stats{grid-template-columns:1fr 1fr}.p696 nav{margin-right:-12px}.p696-total{font-size:72px}}\n@media(prefers-reduced-motion:no-preference){.p696-hero,.p696-item,.p696-medal.earned{animation:p696in .24s ease-out both}.p696-reveal{animation:p696reveal .42s ease-out}.p696 button:active{transform:translateY(1px)}@keyframes p696in{from{opacity:.55;transform:translateY(4px)}}@keyframes p696reveal{from{transform:scale(.94);opacity:.2}}}\n@media(prefers-reduced-motion:reduce){.p696 *,.p696-sheet *{animation:none!important;transition:none!important}}\n.p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--orange:#d6ff41;--line:#353b40;box-shadow:0 24px 100px rgb(1 5 15 / .5);overscroll-behavior:contain}\n.p696 header{background:var(--ink)}.p696 header button{font-size:23px}\n.p696 nav{position:sticky;top:0;z-index:2;background:var(--ink);border-bottom:1px solid var(--line);margin:0 0 16px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,rgba(8,21,39,.91),rgba(8,21,39,.34)),url('project696/media/winterstart.webp');opacity:1}\n.p696 h2{overflow-wrap:anywhere}.p696 .p696-hero h2,.p696 .p696-player h2{margin-bottom:10px}\n.p696-hero .p696-kicker,.p696-player .p696-kicker{color:#d8e5ce}\n.p696 .p696-stats,.p696-sheet .p696-stats{grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--field)}\n.p696-stat{padding:12px;border:0}.p696-stat span{font-size:13px}\n.p696-state{display:block;color:#d6ff93;font-weight:700}.p696-instrument{background:linear-gradient(118deg,#252d26,#191e20);border-radius:8px}\n.p696-instrument.ready{padding:clamp(16px,5vw,36px)}.p696-instrument.ready p{max-width:48ch}\n.p696 .p696-offline{padding:10px 12px;border:1px solid #977749;border-radius:6px;color:#ffe5bd;background:#2c241d}\n.p696-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.p696-filters label{min-width:0}\n.p696-ranks{list-style:none}.p696-ranks li{display:grid;grid-template-columns:1.75em 38px minmax(0,1fr) auto;gap:8px;align-items:center}.p696-ranks li>span{overflow-wrap:anywhere}.p696-position{color:#c4cbd7;font-variant-numeric:tabular-nums}.p696-ranks .p696-avatar{margin:0}\n.p696-player{background:linear-gradient(115deg,#112941,#172139 72%,#362c2c);border-left:5px solid var(--orange);border-radius:10px;padding:clamp(18px,4vw,36px)}.p696-player>b{color:#ddcaef}\n.p696-showcase,.p696-boxrun,.p696-archive li{display:flex;align-items:center;gap:12px}.p696-showcase{flex-wrap:wrap}.p696-show{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700}.p696-show .p696-emblem{width:38px;height:40px}\n.p696-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:10px 0}.p696-calendar>small{text-align:center;color:#bec5c2}\n.p696-day{min-height:44px;background:#191d22;border:1px solid #33393b;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;border-radius:4px}.p696-day b{font-size:13px;font-weight:500}.p696-day small{font-size:11px;overflow-wrap:anywhere}.p696-day.trained{background:#30432d;border-color:#7b9b66;color:white}\n.p696-splits{margin:10px 0 16px;width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.p696-splits caption{text-align:left;font-weight:bold}.p696-splits td,.p696-splits th{padding:6px 8px;text-align:right;border-bottom:1px solid var(--line)}.p696-splits th:first-child{text-align:left}\n.p696-items{grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr))}\n.p696-item,.p696-medal{background:linear-gradient(140deg,#252b2d,#1b1e23 75%);display:flex;align-items:flex-start;flex-direction:column;gap:4px}\n.p696-item .p696-item-actions{margin-top:auto}.p696-items p{margin:3px 0 7px}.p696-item h3,.p696-medal h4{margin:2px 0;font:700 19px/1.1 Barlow,system-ui,sans-serif;overflow-wrap:anywhere}\n.p696-emblem,.p696-sheet .p696-emblem{--metal:#dfa47c;--metal-light:#ffe2c9;--metal-dark:#72503b;display:block;width:68px;height:68px;flex-shrink:0;max-height:none;filter:drop-shadow(0 3px 2px rgb(0 0 0 / .2))}\n.p696-emblem.tone-Silber{--metal:#a7bbcc;--metal-light:#e4f6ff;--metal-dark:#4e6278}.p696-emblem.tone-Gold{--metal:#e4bb65;--metal-light:#fff2bf;--metal-dark:#816535}.p696-emblem.tone-Elite{--metal:#9baedc;--metal-light:#edeeff;--metal-dark:#4e5381}.p696-emblem.tone-Secret{--metal:#a4a7b3;--metal-light:#e6e9f2;--metal-dark:#555b69}\n.p696-emblem .rim,.p696-sheet .p696-emblem .rim{fill:var(--metal-dark);stroke:var(--metal-light);stroke-width:1.4}.p696-emblem .face,.p696-sheet .p696-emblem .face{fill:#292530;stroke:var(--metal);stroke-width:2}\n.p696-emblem .shine,.p696-sheet .p696-emblem .shine{fill:none;stroke:var(--metal-dark);stroke-width:1.3}.p696-emblem .symbol,.p696-sheet .p696-emblem .symbol{fill:none;stroke:var(--metal-light);stroke-linecap:round;stroke-linejoin:round;stroke-width:2.6}\n.p696-boxrun{padding:16px;border:1px solid #63536b;border-radius:10px;background:linear-gradient(100deg,#302a36,#202026)}.p696-boxrun>div{flex:1}\n.p696-reveal{padding:18px;border-radius:8px;gap:6px}.p696-sheet .p696-reveal .p696-emblem{width:92px;height:92px}\n.p696-archive{list-style:none;padding:0}.p696-archive li{padding:5px 0}.p696-archive .p696-emblem{width:38px;height:38px}.p696-mission h4{margin:10px 0 2px}\n.p696 fieldset{margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:6px}.p696-actions{align-items:stretch}\n.p696-sheet label:has(input[type=checkbox]){display:flex;align-items:center;gap:10px;min-height:44px}.p696-sheet input[type=checkbox]{width:21px;height:21px;min-height:0;flex-shrink:0}\n@media(max-width:500px){.p696 nav{margin-right:0}.p696 .p696-stats{grid-template-columns:1fr 1fr}.p696 .p696-total{font-size:clamp(54px,17vw,80px)}.p696-day{min-height:38px}.p696-calendar small{font-size:11px}.p696-sheet{padding:16px}.p696-hero{padding:18px}.p696-hero h2{font-size:clamp(32px,9vw,44px)}}\n@media(max-width:360px){.p696{padding-right:10px;padding-left:10px}.p696-filters{gap:0 6px}.p696-filters select{padding:6px}.p696-ranks li{gap:4px}}\n.p696 nav button{flex:0 0 auto}.p696 nav{scroll-padding-inline:6px}\n.p696-result{padding:16px;border:1px solid #6d8767;border-left:4px solid #9cc9bb;border-radius:8px;margin:12px 0;background:#142b36}\n.p696-events{list-style:none;padding:0}.p696-events li{display:grid;gap:3px;padding:10px 0;border-bottom:1px solid var(--line)}.p696-events li span{color:#b6bfc0;font-size:13px}\n.p696-equipped{display:grid;gap:8px}.p696-equipped article{display:flex;align-items:center;gap:12px;padding:12px;background:#252e29;border:1px solid #688578;border-left:4px solid #a2cfac;border-radius:8px}.p696-equipped .p696-emblem{width:50px;height:50px}\n.p696-ledger{display:grid;grid-template-columns:1fr auto;gap:4px 12px}.p696-ledger dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}\n.p696-reward{margin:14px 0;padding:16px;border:1px solid #4c545b;border-left:4px solid #8ba16f;border-radius:10px;background:linear-gradient(112deg,#252c29,#1c2021);overflow:hidden}.p696-reward small{font-weight:700;color:#c8d1c7;letter-spacing:.06em}.p696-reward h3{margin:.16em 0}.p696-reward.near{border-left-color:#dfa168}.p696-reward.unlocked{border-color:#bfa16b;background:linear-gradient(112deg,#353722,#202526 65%)}.p696-reward .p696-emblem{width:53px;height:53px}\n.p696-reward-picture{width:100%;height:auto;max-height:230px;object-fit:contain;background:#101b28;border-radius:6px;margin-bottom:12px}.p696-hall{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px;margin:12px 0}.p696-hall dt{color:#c2cac5}.p696-hall dd{margin:0;font-weight:650;overflow-wrap:anywhere}\n.p696-sheet textarea{width:100%;padding:10px;resize:vertical;min-height:78px;border:1px solid #4c545b;border-radius:6px;background:#171b20;color:white;font:inherit}\n@media(prefers-reduced-motion:no-preference){.p696-reward.unlocked .p696-emblem{animation:p696unlock .44s ease-out}@keyframes p696unlock{from{transform:scale(.82) rotate(-8deg);opacity:.5}to{transform:none;opacity:1}}}\n\n/* Die Leiste bleibt beim Blättern erreichbar, auch im Browserdialog der Vereins-App. */\ndialog.p696[open]{display:flex;flex-direction:column;width:min(790px,96vw);height:min(900px,92dvh);max-height:92dvh;padding:0;overflow:hidden}\n.p696>header{flex:none;padding:7px clamp(14px,4vw,30px);gap:8px;background:#0e1014}\n.p696 header .p696-brand{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;color:#f3f5ef;font:800 16px/1 InterV,system-ui,sans-serif;letter-spacing:-.055em}\n.p696-brand i{display:block;width:23px;height:17px;transform:skewX(-18deg);background:repeating-linear-gradient(90deg,#d6ff41 0 5px,transparent 5px 8px)}\n.p696-tools{display:flex;align-items:center;gap:4px}.p696 .p696-tools button{border:0;background:transparent;color:#bdc5c6;font:650 13px/1.1 InterV,system-ui,sans-serif;padding:7px;min-width:0}\n.p696 .p696-tools button[aria-current=page]{color:#d6ff41}.p696 .p696-tools .p696-close{min-width:44px;font:400 27px/1 system-ui}\n.p696-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:18px clamp(16px,4vw,32px) 25px}\n.p696-body form{margin:0}.p696 #p696note:not(:empty){flex:none;margin:0;padding:9px 18px;border-radius:0;color:#e5efdc;border-left:3px solid #d6ff41}\n.p696>nav{display:flex;flex:none;position:static;overflow:visible;margin:0;padding:4px 8px max(5px,env(safe-area-inset-bottom));border:0;border-top:1px solid var(--line);background:#13161a}\n.p696>nav button{flex:1;min-width:0;display:grid;justify-items:center;align-content:center;gap:3px;color:#aeb8bb;border:0;border-radius:4px;padding:4px 2px;min-height:51px;font:650 13px/1.2 InterV,system-ui,sans-serif}\n.p696>nav button[aria-current=page]{color:#d6ff41;border:0;background:#20261c;border-radius:6px}\n.p696 .p696-icon{display:inline-block;width:21px;height:21px;max-height:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}\n.p696>nav button[aria-current=page] svg{stroke-width:2.1}\n.p696 h2,.p696 h3,.p696-sheet h3{font-family:InterV,system-ui,sans-serif;font-weight:720;letter-spacing:-.05em}\n.p696 h2{font-size:clamp(34px,6.5vw,54px)}.p696 h3,.p696-sheet h3{font-size:clamp(21px,4vw,27px)}\n.p696 h4{font-family:InterV,system-ui,sans-serif}.p696-kicker,.p696-level small,.p696-gear small{text-transform:uppercase;letter-spacing:.1em;font-size:12px}\n.p696 .p696-btn,.p696-sheet .p696-btn{font-family:InterV,system-ui,sans-serif;font-weight:670}\n.p696-hero{display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(275px,37vh,390px);background:#181d21;border:1px solid #424b40;border-radius:12px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,#090e17c9,#0c101b14 82%),linear-gradient(0deg,#080d12ce,transparent 65%),url('project696/media/winterstart.webp');background-position:center,center,60% 19%}\n.p696 .p696-hero h2{margin:4px 0 14px;font-size:clamp(28px,5vw,44px);color:#fff}.p696-hero .p696-kicker{color:#ebf3e8}\n.p696 .p696-total{font-size:clamp(62px,13vw,106px);line-height:1;letter-spacing:-.045em;transform:skew(-4deg);transform-origin:left center;color:#f5f8ee}\n.p696 .p696-hero p,.p696 .p696-hero span{color:#e1e9e3}.p696-hero .p696-between{font-size:13px}.p696-entry h3{position:relative}\n.p696-entry::before{background-position:center,center,60% 25%}.p696 .p696-result{position:relative;isolation:isolate;border:1px solid #414a3e;border-radius:12px;margin:12px 0;padding:clamp(20px,4vw,32px);background:linear-gradient(90deg,#0d1218d9,#151d2033),url('project696/media/ziel.webp') 62% 40%/cover}\n.p696-result h3{font:400 clamp(44px,9vw,66px)/1 Anton,Impact,sans-serif!important;color:#fff}.p696 .p696-result p{color:#e2e8de}.p696-result .p696-kicker{color:#d6ff93}\n.p696-level{display:grid;grid-template-columns:58px minmax(0,1fr);align-items:center;gap:14px;border:1px solid #4d4358;border-radius:12px;background:linear-gradient(115deg,#302739,#191b21 80%);padding:17px;margin:16px 0}\n.p696-level>div>small{font-weight:700;color:#d9c3f1}.p696-level h3{margin:2px 0;font-size:23px}.p696-level span{font-size:14px;color:#cec4d7}\n.p696-level-number{clip-path:polygon(50% 0,95% 22%,95% 76%,50% 100%,5% 76%,5% 22%);display:grid;place-items:center;min-height:63px;background:linear-gradient(135deg,#edd7ff,#6d537f 53%,#bc9ccf);color:#19141e;font:400 31px/1 Anton,Impact,sans-serif}\n.p696 .p696-level progress,.p696 .p696-week-goal progress{height:5px;margin:8px 0;background:#423b4b}\n.p696 .p696-level progress::-webkit-progress-value,.p696 .p696-week-goal progress::-webkit-progress-value{background:#c4a4ff}.p696 .p696-level progress::-moz-progress-bar,.p696 .p696-week-goal progress::-moz-progress-bar{background:#c4a4ff}\n.p696-club-mission>div{margin:19px 0 9px}.p696-club-mission h3{margin:0}.p696-week-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:10px}\n.p696-week-goal,.p696-week-item,.p696-start-card{background:var(--field);border:1px solid #3c4248;border-radius:11px;padding:16px}.p696-week-goal.achieved{border-color:#687e50}\n.p696-week-goal .p696-between{gap:4px;align-items:baseline}.p696-week-goal .p696-between b{font-size:17px}.p696-week-goal small{color:#d1b3f2}.p696-week-goal p{font-size:14px;margin:7px 0}\n.p696-gear,.p696-week-item{display:flex;align-items:center;gap:12px}.p696-gear{margin:13px 0 8px}.p696-gear small,.p696-gear b{display:block}\n.p696-gear-art{display:grid;place-items:center;flex:none;width:42px;height:44px;color:var(--metal);border:1px solid var(--metal);background:#19191f;border-radius:10px}\n.p696-week-item{margin:8px 0;align-items:flex-start}.p696-week-item small{font-size:13px;color:var(--mute)}.p696-week-item h4{margin:3px 0;font-size:18px}.p696-week-item p{margin:4px 0 8px}\n.p696-week-goal .p696-btn,.p696-week-item .p696-btn{margin:2px 0;color:#eff4e7;background:transparent}.p696-week-item .p696-btn[aria-pressed=true]{border-color:#a1bb70;color:#deefa9}\n.p696-text-action{display:block;width:100%;margin:8px 0 -7px;padding:8px 0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;color:#dcc3f4;text-align:left;min-height:44px;font:650 14px/1.3 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-text-action[aria-pressed=true]{color:#d6ff41}\n.p696-week-chart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.p696-week-chart>div{height:81px;display:grid;grid-template-rows:20px 43px 18px;justify-items:center;align-items:end;line-height:1}\n.p696-week-chart b,.p696-week-chart span{font-size:12px}.p696-week-chart small{font-size:11px}.p696-week-chart i{display:block;width:min(25px,80%);background:var(--orange);border-radius:3px 3px 0 0}.p696-week-chart span{color:var(--mute)}\n.p696-source{display:flex;gap:4px;background:#1a1e23;border-radius:9px;padding:4px;margin:14px 0}\n.p696-source button{flex:1;min-width:0;min-height:44px;border:0;border-radius:7px;background:transparent;color:#c6cace;font:650 15px/1.2 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-source button[aria-pressed=true]{background:#394536;color:#f4ffde}.p696-start-card small{display:block;color:var(--mute);font-size:14px}\n.p696 #p696fix:not(:empty){margin:10px 0;color:#deefc2;font-weight:600}.p696-map-frame:not(:empty){overflow:hidden;margin:12px 0;border:1px solid #37453e;border-radius:8px}\n.p696 .p696-player{background:linear-gradient(110deg,#292631,#1b1e23);border-color:#ac8ac2}\n@media(max-width:600px){\n  dialog.p696[open]{width:100%;height:100dvh;max-height:100dvh;max-width:100%;border:0;border-radius:0;margin:0}\n  .p696>header{padding-top:max(5px,env(safe-area-inset-top))}.p696-body{scrollbar-gutter:auto}\n}\n@media(max-width:370px){.p696>header{padding-inline:10px}.p696 header .p696-brand{font-size:14px;gap:6px}.p696-brand i{width:17px}.p696 .p696-tools button{padding-inline:4px}.p696-week-chart small{display:none}}\n\n.p696-map-credit{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:0 6px;padding:0 8px;font:12px/1.35 system-ui}\n.p696-map-credit a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 4px;color:inherit;text-decoration:underline}\n\n/* Die Winterrunde auf der Spielerstartseite. */\n#p696entry{overflow:hidden;isolation:isolate;min-height:145px;box-sizing:border-box;padding:clamp(20px,4vw,36px);gap:16px 24px;color:#f8faf5;background:#101914 url('project696/media/winterstart.webp') center 55%/cover!important}\n#p696entry::before{background:#07110d;opacity:.72}\n#p696entry::after{content:\"\";position:absolute;left:0;bottom:0;width:38%;height:3px;background:#d6ff41;transform-origin:left}\n#p696entry small{color:#d6ff41;text-transform:uppercase}\n#p696entry h3{font-size:clamp(2rem,7vw,3rem);margin:.14em 0;overflow-wrap:anywhere}\n#p696entry p{margin:0;color:#e5e9e3}\n#p696entry button{min-height:48px;min-width:48px}\n#p696entry button:focus-visible{outline:3px solid white;outline-offset:4px}\n@media(prefers-reduced-motion:no-preference){#p696entry::after{animation:p696-einlauf .75s ease-out both}@keyframes p696-einlauf{from{transform:scaleX(0)}to{transform:scaleX(1)}}}\n/* Nachtblau am Start. Die freigeschaltete Etappe setzt den Farbakzent. */\n.p696[data-laufstufe],#p696entry[data-laufstufe]{--laufakzent:#79d9ff;--lauffeld:#0b253b;--orange:var(--laufakzent)}\n.p696[data-laufstufe=\"2\"],#p696entry[data-laufstufe=\"2\"]{--laufakzent:#ffae8b;--lauffeld:#342036}\n.p696[data-laufstufe=\"3\"],#p696entry[data-laufstufe=\"3\"]{--laufakzent:#ffdc81;--lauffeld:#193333}\n#p696entry[data-laufstufe]{border-left-color:var(--laufakzent)!important;box-shadow:inset 0 0 0 200vmax rgb(4 17 34 / .69)!important;cursor:pointer}\n#p696entry[data-laufstufe] h3{margin:.25rem 0 .45rem!important;font:750 clamp(22px,6.6vw,36px)/1.07 InterV,system-ui,sans-serif!important;letter-spacing:-.04em;color:#ffffff!important}\n#p696entry[data-laufstufe] .p696-teamzahl p{color:#f1f6fc!important;font:500 14px/1.35 InterV,system-ui,sans-serif!important}\n#p696entry[data-laufstufe] .p696-total{color:#fff!important;font:750 clamp(42px,11vw,70px)/1 InterV,system-ui,sans-serif!important;letter-spacing:-.05em}\n#p696entry[data-laufstufe] .p696-total small{font:650 .36em/1 InterV,system-ui,sans-serif;letter-spacing:normal}\n#p696entry .p696-entry-social:not(:empty){border-top:1px solid #6c8499;padding-top:12px;cursor:default}\n#p696entry[data-laufstufe]::before{display:none}\n#p696entry[data-laufstufe]::after,.p696[data-laufstufe] .p696-brand i{background:var(--laufakzent)}\n.p696[data-laufstufe] .p696-brand i{clip-path:polygon(15% 0,38% 0,23% 100%,0 100%,15% 0,50% 0,73% 0,58% 100%,35% 100%,50% 0,84% 0,100% 0,85% 100%,69% 100%,84% 0)}\n.p696[data-laufstufe] .p696-hero{background:var(--lauffeld);border-color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-hero::before{background:center 45%/cover url('project696/media/winterstart.webp');opacity:.29}\n#p696entry[data-laufstufe] small,.p696[data-laufstufe] .p696-total small,.p696[data-laufstufe] .p696-etappe{color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-btn.primary,#p696entry[data-laufstufe] .primary{color:#111922;background:var(--laufakzent);border-color:var(--laufakzent)}\n.p696-teamzahl{font-variant-numeric:tabular-nums}\n.p696-teamzahl .p696-etappe{display:block;font:700 13px/1.5 system-ui;letter-spacing:.08em;text-transform:uppercase}\n#p696entry .p696-entry-content{flex:1 1 16rem;min-width:0}\n#p696entry .p696-total{font-size:clamp(2.4rem,10vw,4.2rem);line-height:1.04}\n#p696entry .p696-total small{font-size:.35em;letter-spacing:normal;text-transform:none}\n#p696entry .p696-teamzahl>small:last-child,#p696entry .p696-teamzahl>small.p696-proz,.p696-frist{font-size:13px}\n.p696-teamzahl progress{display:block;appearance:none;width:100%;height:6px;border:0;border-radius:4px;overflow:hidden;margin:9px 0 4px;background:#42536a;accent-color:var(--laufakzent)}\n.p696-teamzahl progress::-webkit-progress-bar{background:#42536a}\n.p696-teamzahl progress::-webkit-progress-value{background:var(--laufakzent)}\n.p696-teamzahl progress::-moz-progress-bar{background:var(--laufakzent)}\n\n.p696-entry-social{flex-basis:100%;min-width:0}.p696-entry-social:empty{display:none}\n.p696[data-laufstufe]>nav button[aria-current=page]{background:var(--lauffeld);color:var(--laufakzent)}\n\n.p696 .p696-runshot{position:relative;display:grid;place-items:center;isolation:isolate;margin:.8rem 0 1rem;overflow:hidden;border-radius:.9rem;background:#111720}\n.p696 .p696-runshot img{display:block;width:100%;height:auto;max-height:34rem;object-fit:contain}\n.p696 .p696-runshot figcaption{position:absolute;inset:auto auto .65rem .65rem;max-width:calc(100% - 1.3rem);padding:.5rem .75rem;display:flex;align-items:baseline;gap:.65rem;flex-wrap:wrap;color:white;border-radius:.45rem;background:rgba(9,17,26,.88)}\n.p696 .p696-runshot figcaption b{font-size:clamp(1.65rem,6vw,2.4rem);line-height:1;letter-spacing:-.04em}\n.p696 .p696-runshot figcaption span{font-size:.875rem}\n.p696 .p696-fotofelder{margin:.8rem 0;border:0;padding:0;min-width:0}\n.p696 .p696-fotowahl{padding:.45rem 0}\n.p696 .p696-fotowahl input{max-width:100%;min-width:0}\n.p696 .p696-fotoaktionen{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;margin:.6rem 0}\n\n.p696-gem{color:inherit}.p696-gem h3{margin:0 0 8px}.p696-gem ul{list-style:none;padding:0;margin:0}\n.p696-gem li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}\n.p696-gem li small,.p696-best small,.p696-best span{display:block}.p696-gem small{font-size:.82rem}\n.p696-besten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr));gap:12px;margin:12px 0}\n.p696-best b{display:block;overflow-wrap:anywhere;font-weight:700}.p696-jubel{font-size:.85rem}\n.p696-gem [data-gem-info]:empty,.p696-gemadmin [data-gem-info]:empty{display:none}\n\n#p696entry .p696-entry-social{font-family:InterV,system-ui,sans-serif}\n#p696entry .p696-entry-social p,#p696entry .p696-entry-social li{color:#eef6fa!important}\n#p696entry .p696-entry-social h3{margin:0 0 .4rem!important;font-size:clamp(18px,4vw,24px)!important}\n#p696entry .p696-entry-social .p696-block{margin:0;padding:4px 0}\n\n#p696entry .p696-besten{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;font:500 14px/1.35 InterV,system-ui,sans-serif}\n#p696entry .p696-best small{font:600 12px/1.35 InterV,system-ui,sans-serif;text-transform:none;letter-spacing:0}\n#p696entry .p696-best b{margin:.25rem 0 .1rem}\n#p696entry .p696-best span{font-variant-numeric:tabular-nums;color:#e3edf6}\n@media(max-width:350px){#p696entry .p696-besten{grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr))}}\n\n.p696-setup{margin:0 0 14px}\n.p696-setup-list{list-style:none;padding:0;margin:6px 0 12px;counter-reset:schritt}\n.p696-setup-list li{display:flex;align-items:flex-start;gap:12px;padding:10px 0;counter-increment:schritt}\n.p696-setup-list li+li{border-top:1px solid var(--line)}\n.p696-setup-list li::before{content:counter(schritt);flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid var(--orange);color:var(--orange);font-weight:750}\n.p696-setup-list li>div{min-width:0}\n.p696-setup-list b small{display:inline;margin-left:4px;font-weight:400}\n.p696 .p696-setup-list p,.p696 .p696-displayhinweis{font-size:14px;line-height:1.4;margin:3px 0 7px}\n.p696-setup [role=status]:empty{display:none}\n.p696-setup .p696-setup-toggle{display:block;min-height:44px;padding:7px 0;background:none;color:var(--mute);border:0;text-decoration:underline;font:inherit;cursor:pointer}\n\n/* 0.99.293 Mannschaftsduell und Wochenserie */\n.p696-duell{margin:12px 0 2px}\n.p696-duell-kopf,.p696-duell-zahlen{display:flex;justify-content:space-between;gap:8px;font:600 13px/1.4 system-ui}\n.p696-duell-kopf b{font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.75}\n.p696-duell-balken{height:8px;border-radius:4px;background:#e8741f;overflow:hidden;margin:5px 0}\n.p696-duell-balken i{display:block;height:100%;background:var(--laufakzent,#2f8bef)}\n.p696-duell-zahlen{font-weight:500;opacity:.85}\n.p696-duell-vorn{display:block;margin-top:2px;font-size:13px}\n.p696-serie{margin-top:12px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.07)}\n.p696-serie b{font:700 15px/1.3 system-ui}\n.p696-serie .p696-schutz{margin-left:8px;font:600 12px/1 system-ui;padding:3px 7px;border-radius:999px;background:var(--laufakzent,#2f8bef);color:#fff}\n.p696-serie small{display:block;margin-top:4px;font-size:13px;opacity:.85}\n.p696-beleg{display:block;max-width:100%;height:auto;border-radius:10px;margin:10px 0;border:1px solid var(--line)}\n\n/* Spielerstart: Strecke und Ziel zuerst, Rangliste im eigenen Bereich. */\n#p696entry[data-laufstufe]{\n  padding:clamp(16px,3vw,26px);gap:14px 20px;border:0!important;border-radius:20px;\n  background:linear-gradient(100deg,#08172afc 0%,#091727ce 43%,#0b172b36 100%),linear-gradient(0deg,#071525 8%,transparent 80%),url('project696/media/winterstart.webp') center 28%/cover!important;\n  box-shadow:none!important;font-family:InterV,system-ui,sans-serif\n}\n#p696entry[data-laufstufe]::before,#p696entry[data-laufstufe]::after{display:none}\n#p696entry .p696-entry-content{position:relative;max-width:100%}\n#p696entry[data-laufstufe] .p696-entry-content>small{font:750 11px/1.5 InterV,system-ui,sans-serif;letter-spacing:.14em}\n#p696entry[data-laufstufe] .p696-entry-content h3{margin:4px 0 14px!important;font:400 clamp(26px,5vw,39px)/1.12 Anton,Impact,sans-serif!important;letter-spacing:.005em}\n#p696entry .p696-teamzahl .p696-etappe{float:right;margin-top:8px;padding:4px 9px;border-radius:20px;background:#071527db;font-size:11px}\n#p696entry[data-laufstufe] .p696-teamzahl .p696-total{letter-spacing:-.05em;font-size:clamp(36px,8vw,56px)!important;overflow-wrap:anywhere}\n#p696entry .p696-teamzahl progress{height:6px;max-width:100%;margin:12px 0 5px}\n#p696entry .p696-teamzahl .p696-proz{letter-spacing:0;font-size:13px}\n#p696entry[data-laufstufe]>.primary{border-radius:100px;font:750 15px InterV,system-ui,sans-serif;padding-inline:20px}\n#p696entry>.primary:after{content:\"→\";padding-left:12px}\n#p696entry .p696-entry-social{padding:0}\n#p696entry .p696-entry-social[aria-busy=true]:empty{display:block;min-height:110px;border-top:1px solid #ffffff36}\n#p696entry .p696-entry-social[aria-busy=true]:empty:before{content:\"Rangliste wird geladen …\";display:block;padding-top:16px;color:#d4dfeb;font-size:14px}\n#p696entry .p696-entry-social .p696-gem h3{font:650 15px/1.3 InterV,system-ui,sans-serif!important;letter-spacing:0}\n#p696entry .p696-entry-social .p696-gem>small{color:#bacbdc;font:500 12px/1.4 InterV,system-ui,sans-serif;text-transform:none;letter-spacing:0}\n#p696entry .p696-best{min-width:0}\n#p696entry .p696-best small{overflow-wrap:anywhere}\n@media(max-width:540px){#p696entry[data-laufstufe]>.primary{width:100%;display:flex;align-items:center;justify-content:space-between}}\n\n/* Auf schmalen Geräten bleiben die Navigationsziele lesbar. */\ndialog.p696 nav button{font-size:13px!important}\n";document.head.appendChild(s);})();
/* Eigene Messungen bleiben bis zur bestätigten Annahme im Gerätespeicher des Spielerkontos. */
const P696Engine = (() => {
  const rad = Math.PI / 180;
  function distance(a,b) {
    const h = Math.sin((b[1]-a[1])*rad/2)**2 + Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[2]-a[2])*rad/2)**2;
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  // Schneller als 7 m/s (25 km/h) zählt ein Abschnitt nicht: so schnell läuft niemand länger, das ist Rad oder Auto.
  function segment(a,b) {
    if (!a || a[4]!==b[4]) return null;
    const dt=b[0]-a[0], m=distance(a,b);
    return dt>=0.2 && dt<=45 && Math.max(a[3],b[3])<=45 && m/dt>=0.55 && m/dt<=7 ? {dt,m} : null;
  }
  function metrics(points) {
    let m=0,sec=0,last=null; const splits=[];
    points.forEach((p,i)=>{
      const s=segment(points[i-1],p); if(!s)return;
      last=s; const before=m; m+=s.m; sec+=s.dt;
      for(let k=Math.floor(before/1000)+1;k<=Math.floor(m/1000);k++) splits.push(Math.round(sec-(m-k*1000)/s.m*s.dt));
    });
    return {m,sec,splits,last};
  }
  let db;
  function open() {
    if(!db) db=new Promise((ok,no)=>{
      const req=indexedDB.open('svbsc-project696',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('session',{keyPath:'key'});
      req.onsuccess=()=>ok(req.result); req.onerror=()=>{db=null;no(new Error('Der Gerätespeicher ist nicht verfügbar.'));};
    });
    return db;
  }
  async function access(mode,task) {
    const conn=await open();
    return new Promise((ok,no)=>{
      const tr=conn.transaction('session',mode), req=task(tr.objectStore('session'));
      tr.oncomplete=()=>ok(req?.result); tr.onabort=tr.onerror=()=>no(new Error('Speichern auf diesem Gerät fehlgeschlagen.'));
    });
  }
  function list(owner) { return access('readonly',s=>s.getAll()).then(a=>a.filter(x=>x.owner===owner)); }
  function put(run) { return access('readwrite',s=>s.put(run)); }
  function remove(key){return access('readwrite',s=>s.delete(key));}
  function make(owner,c,source='gps') {
    const id=crypto.randomUUID();
    return {key:owner+'/'+id,owner,c,id,phase:'paused',part:0,data:{quelle:source,indoor:false,sport:'running',beginn:new Date().toISOString(),punkte:[]}};
  }
  function point(lat,lon,accuracy,time,part) {
    if(![lat,lon,accuracy,time].every(Number.isFinite)||accuracy<=0||Math.abs(lat)>90||Math.abs(lon)>180)return null;
    return [time/1000,lat,lon,accuracy,part];
  }
  function mapPath(points) {
    if(points.length<2)return '';
    const mid=points[Math.floor(points.length/2)][1]*rad;
    const xy=points.map(p=>[p[2]*Math.cos(mid),-p[1],p[4]]);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const [x,y] of xy){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    const scale=Math.min(280/Math.max(1e-8,maxX-minX),120/Math.max(1e-8,maxY-minY));
    return xy.map(([x,y,s],i)=>(!i||s!==xy[i-1][2]?'M':'L')+(150+(x-(maxX+minX)/2)*scale).toFixed(1)+' '+(70+(y-(maxY+minY)/2)*scale).toFixed(1)).join(' ');
  }
  // Fitness Machine Service 0x1826, Treadmill Data 0x2ACD. Keine Schreibcharakteristik.
  function ftms(v) {
    if(v.byteLength<2)return null;
    const flags=v.getUint16(0,true); let i=2,speed=null;
    if(!(flags&1)){if(i+2>v.byteLength)return null; speed=v.getUint16(i,true)/100;i+=2;}
    if(flags&2)i+=2;
    if(!(flags&4)||i+3>v.byteLength)return null;
    return {m:v.getUint8(i)+256*v.getUint8(i+1)+65536*v.getUint8(i+2),speed};
  }
  return {distance,segment,metrics,make,point,list,put,remove,mapPath,ftms};
})();

const P696Tracker = (() => {
  const E=P696Engine;
  let run=null, stopWatch=null, active=false, checking=false, writing=Promise.resolve(), syncWork=null;
  let syncAgain=false, pausing=null, limitTimer;
  // 0.99.296 (Wunsch aus der Mannschaft, 14.12.2026): Nach 15 Minuten ohne Bewegung endet der Lauf von selbst.
  // Gezählt wird bis zur letzten Bewegung, die Standzeit fällt weg. Bewegung heißt: mehr als 35 m
  // (oder die doppelte GPS-Ungenauigkeit) vom letzten Ankerpunkt entfernt.
  const STILL_S=900;
  let stillTimer, autoBusy=false, rewatch=null, hiddenAt=0;
  function moved(p){
    const a=run.anker;
    if(!a||E.distance(a,p)>Math.max(35,2*Math.max(a[3],p[3]))){run.anker=p;run.bewegt=p[0];}
  }
  const stillSeit=(t=Date.now()/1000)=>run?.bewegt?t-run.bewegt:0;
  async function autoStop(){
    const r=run;if(!r||autoBusy||r.phase==='queued')return;autoBusy=true;
    try{
      await pause('Seit 15 Minuten keine Bewegung. Dein Lauf wurde automatisch beendet.');
      if(run!==r)return;
      const cut=(r.bewegt||0)+5;
      r.data.punkte=r.data.punkte.filter(p=>p[0]<=cut);
      const m=E.metrics(r.data.punkte);r.preview=m.m;r.moving=m.sec;
      const info={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn,m:m.m,sec:m.sec};
      if(r.data.punkte.length<2||m.m<50){await discard();info.leer=true;}
      else await finish();
      window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));
    }finally{autoBusy=false;}
  }
  function stillPruefen(){if(active&&run&&stillSeit()>=STILL_S)void autoStop();}
  const limitNotice='Aufzeichnungszeit beendet. Du kannst die bisherige Strecke speichern.';
  function recordingLimit(row,challengeEnd){
    const seasonEnd=challengeEnd==null?(row.until??Infinity):new Date(challengeEnd).getTime();
    return Math.min(seasonEnd,Date.parse(row.data.beginn)+86400000);
  }
  let fixTimeout, watchStarted=0, signal='', lastFeedback=0, releaseLock, generation=0, hear=false, vibrate=false;
  const owner=()=>window.__svbcOut ? null : (window.__SVBC_USER?.id||window.SVBC?.user?.id);
  const memberships=new Map();
  const membershipKey=(uid,c)=>uid+'/'+c;
  const bridge=(name)=>window.Capacitor?.isPluginAvailable?.(name) ? window.Capacitor.Plugins[name] : null;
  const notify=()=>window.dispatchEvent(new Event('p696track'));
  async function rpc(name,args,uid=owner()){
    const sb=window.SVBC.sb;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==owner()||uid!==session?.user?.id||!session.access_token)
      throw new Error('Das Konto hat gewechselt. Öffne die Laufchallenge erneut.');
    // Use the very session we checked, including when another tab signs in during this request.
    const {data,error}=await sb.rpc(name,args).setHeader('Authorization','Bearer '+session.access_token);
    if(error)throw Object.assign(new Error(error.message),{code:error.code});
    if(uid!==owner())throw new Error('Das Konto hat gewechselt.');
    return data;
  }
  function gpsProblem(error){
    if(error?.code===1||error?.code==='NOT_AUTHORIZED'||error?.name==='NotAllowedError')return 'Standort gesperrt. Erlaube den genauen Standort in den App- oder Website-Einstellungen und versuche es erneut.';
    if(error?.code==='GPS_DISABLED')return 'GPS ist ausgeschaltet. Aktiviere den Standort am Handy und tippe auf „Fortsetzen“.';
    if(error?.code===3)return 'Noch kein GPS-Signal. Geh ins Freie und versuche es erneut.';
    return error?.code===2?'Der Standort ist gerade nicht verfügbar. Prüfe, ob GPS eingeschaltet ist.':error?.message||'Prüfe die Standortfreigabe und versuche es erneut.';
  }
  async function position(){
    if(!navigator.geolocation?.getCurrentPosition)throw new Error('Dieses Gerät stellt kein GPS bereit.');
    const fix=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,err=>no(new Error(gpsProblem(err))),
      {enableHighAccuracy:true,maximumAge:0,timeout:14000}));
    const {latitude,longitude,accuracy}=fix.coords;
    const age=Date.now()-fix.timestamp;
    if(!E.point(latitude,longitude,accuracy,fix.timestamp,0)||accuracy>45||age>15000||age< -5000)
      throw new Error('Noch kein aktueller, genauer Standort. Versuche es draußen erneut.');
    return {latitude,longitude,accuracy};
  }
  function save() {
    if(!run)return Promise.resolve();
    // IDB snapshots are serialized. A pause or stop cannot be overwritten by an older point.
    const copy=structuredClone(run);
    writing=writing.catch(()=>{}).then(()=>E.put(copy));return writing;
  }
  async function lock(user) {
    if(!navigator.locks)return;
