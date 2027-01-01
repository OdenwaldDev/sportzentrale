        b.textContent=r.data?'Pack vergeben':'Bereits vergeben';b.disabled=true;back();
      }catch{
        if(!current()||!actions.isConnected)return;
        give.disabled=cancel.disabled=false;give.textContent='Erneut versuchen';
        actions.firstChild.textContent='Bestätigung offen. Bitte Termin und Teilnahme prüfen.';
      }finally{clearTimeout(deadline)}
    };
  });
  M.querySelectorAll('[data-fi-id]').forEach(b => b.onclick = () => current()&&b.isConnected&&fiGegen(b.dataset.fiId));
  const nachfrage=M.querySelector('.fi-nachfrage');
  if(nachfrage)fiNachfrage(nachfrage,listen.athletik.beginn,current);
  M.querySelectorAll('[data-fi-einheit]').forEach(b=>b.onclick=async()=>{
    const [art,status]=b.dataset.fiEinheit.split(':');
    if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Bestätigen und die gemeldeten Spieler benachrichtigen';return;}
    b.disabled=true;
    try{const {error}=await fiSb().rpc('fitinn_einheit_status',{p_art:art,p_status:status});if(error)throw error;await fiListe();}
    catch(e){b.disabled=false;b.textContent=e.message||'Erneut versuchen';}
  });
  M.querySelectorAll('[data-fi-tm]').forEach(b => b.onclick = async () => { if(!b.dataset.sicher){ b.dataset.sicher = '1'; b.textContent = b.dataset.fiTm === 'fix' ? 'Wirklich? Alle gemeldeten Spieler bekommen Bescheid' : 'Wirklich absagen? Alle gemeldeten Spieler bekommen Bescheid'; return; }
    b.disabled = true; try{ const { data, error } = await fiSb().rpc('fitinn_termin_setzen', { p_status: b.dataset.fiTm }); if(error) throw error; FI.am = 0; await fiListe(); fiKarten(true);
      const h = document.getElementById('fiTmMsg'); if(h) h.textContent = (data && data.benachrichtigt != null) ? data.benachrichtigt + ' Spieler benachrichtigt.' : ''; }
    catch(e){ b.disabled = false; b.textContent = (e && e.message) || 'Hat nicht geklappt'; } });
}
function fiTerminLeit(tm, L){
  const da = L.filter(x => x.gruppe && ['spieler', 'verein', 'aktiv'].includes(x.status));
  return `<div class="fi-termin"><b>${fiE(tm.titel || 'Gruppentermin')}</b><span>${fiE(tm.kurz || '')}</span>
    <span class="fi-hl">${da.length} ${da.length === 1 ? 'Spieler gemeldet' : 'Spieler gemeldet'}${tm.status === 'fix' ? ', Termin steht' : tm.status === 'abgesagt' ? ', abgesagt' : ''}</span>
    ${da.length ? `<small>${fiE(da.map(x => x.name).join(', '))}</small>` : ''}
    ${tm.status !== 'abgesagt' ? `<div class="btnrow">${tm.status !== 'fix' ? `<button type="button" class="btn" data-fi-tm="fix">Termin steht, Spieler benachrichtigen</button>` : ''}<button type="button" class="btn ghost" data-fi-tm="abgesagt">Termin absagen</button></div>` : ''}
    <small id="fiTmMsg" role="status"></small></div>`;
}
let fiAnfrage=null;
async function fiGegen(id,meld){
  if(!fiAnfrage||fiAnfrage.id!==id){
    const anfrage={id};
    anfrage.laden=fiGegenLaden(id,meld).finally(()=>{if(fiAnfrage===anfrage)fiAnfrage=null;});
    fiAnfrage=anfrage;
  }
  const ok=await fiAnfrage.laden;
  if(ok!==false&&meld)void fiSb().rpc('meldungen_gelesen',{p_ids:[meld]}).then(()=>{},()=>{});
  return ok;
}
async function fiGegenLaden(id,meld){
  const owner=SVU?.id;
  if(!owner||fiJugend())return false;
  const M0=fiDialog('<div class="fi-blatt"><h2>Fit-Inn</h2><p data-fi-laden role="status">Teilnahme wird geöffnet …</p></div>');
  const status=M0.querySelector('[data-fi-laden]'), abbruch=new AbortController(), uhr=setTimeout(()=>abbruch.abort(),10000);
  let x;
  try{
    if(!navigator.onLine)throw new Error('offline');
    const {data,error}=await fiSb().rpc('fitinn_teilnahme',{p_id:id}).abortSignal(abbruch.signal);
    if(error)throw error;
    if(!data?.id)throw new Error('unbekannt');
    x=data;
  }catch(e){
    if(owner!==SVU?.id||fiJugend()||!status.isConnected)return false;
    const text=e?.code==='42501'?'Du hast keine Berechtigung für diese Teilnahme.':
      e?.message==='Diese Anmeldung gibt es nicht.'?'Diese Teilnahme ist nicht mehr verfügbar.':
      !navigator.onLine?'Du bist offline. Stelle eine Verbindung her und versuche es erneut.':'Die Teilnahme konnte nicht geladen werden. Prüfe deine Verbindung.';
    const box=svModal('<h2>Fit-Inn</h2><p role="alert">'+fiE(text)+'</p><button class="btn" type="button" data-fi-neu>Erneut versuchen</button>');
    box.querySelector('[data-fi-neu]').onclick=()=>fiGegen(id,meld);return false;
  }finally{clearTimeout(uhr);}
  if(owner!==SVU?.id||fiJugend()||!status.isConnected||M0.closest('#overlay')&&!M0.closest('#overlay').classList.contains('open'))return false;
  const a = x.angaben || {}, offen = x.status === 'spieler', laeuft = ['verein', 'aktiv'].includes(x.status);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Teilnahmevereinbarung</p><h2>${fiE(x.name)}</h2>
    ${offen ? '<div class="btnrow"><button type="button" class="btn ghost" id="fiAb">Antrag ablehnen</button></div>' : x.status==='abgelehnt' ? '<button type="button" class="btn ghost" id="fiAb">Nachricht und Versand ansehen</button>' : ''}
    ${fiTerminstandLeitung(x)}
    <dl class="fi-dl"><div><dt>Mannschaft</dt><dd>${fiE(a.mannschaft || '')}</dd></div><div><dt>Geboren</dt><dd>${fiTag(a.geburtsdatum)}</dd></div>
      <div><dt>Anschrift</dt><dd>${fiE([a.strasse, a.plz_ort].filter(Boolean).join(', '))}</dd></div><div><dt>Kontakt</dt><dd>${fiE([a.mobil, a.email].filter(Boolean).join(' · '))}</dd></div>
      <div><dt>Spieler</dt><dd>unterschrieben am ${fiTag(x.spieler_am)}</dd></div><div><dt>Verein</dt><dd>${x.verein_am ? fiE(x.verein_name || '') + ', ' + fiTag(x.verein_am) : 'offen'}</dd></div>
      <div><dt>Fit-Inn</dt><dd>${x.fitinn_am ? fiE(x.fitinn_name || '') + ', ' + fiTag(x.fitinn_am) : 'offen'}</dd></div>
      ${!x.terminwahl?.einweisung ? '<div><dt>Erster Termin</dt><dd>'+(x.gruppe?'Gruppentermin':'Individuelle Einweisung')+'</dd></div>':''}
      ${x.einweisung_am ? '<div><dt>Einweisung erfolgt</dt><dd>'+fiTag(x.einweisung_am)+'</dd></div>':''}
      <div><dt>Zusatzpakete</dt><dd>${fiE((x.pakete || []).filter(p => p.status === 'gebucht').map(p => p.titel).join(', ') || 'keine')}</dd></div></dl>
    <div class="fi-sigs"><figure><img alt="Unterschrift Spieler" src="${fiE(x.spieler_sig || '')}"><figcaption>Spieler</figcaption></figure>${x.verein_sig ? `<figure><img alt="Unterschrift Verein" src="${fiE(x.verein_sig)}"><figcaption>Verein</figcaption></figure>` : ''}</div>
    <details class="fi-doc"><summary>Text der Vereinbarung (Fassung ${fiE(x.fassung)})</summary><div id="fiText2" class="fi-text"></div></details>
    ${offen ? `<div class="fi-form">${x.zugangsproblem
      ? `<h3>Vereinszugang prüfen</h3><p role="status">${fiE(x.zugangsproblem)}</p>`
      : `<h3>Für die Fußballabteilung gegenzeichnen</h3><p>Der Vereinszugang ist freigegeben. ${x.kader_pausiert ? 'Im Kader ist eine Spielpause eingetragen. Kläre vor der Unterschrift mit dem Trainer, ob die Teilnahme passt.' : 'Wenn du Rücksprache halten möchtest, lass den Antrag offen.'}</p><p class="note small">Du unterschreibst als ${fiE(x.ich || '')} (benannte Person nach § 2 Abs. 3 der Kooperationsvereinbarung).</p>
      <label>Ort<input id="fiOrt2" maxlength="80" value="Mörlenbach"></label>${fiFeldHtml('fiC2')}
      <div class="btnrow"><button type="button" class="btn ghost" id="fiWeg2">Löschen</button><button type="button" class="btn" id="fiGo" disabled>Gegenzeichnen</button></div>`}
      <p class="fi-msg" id="fiMsg2" role="alert"></p>
      </div>` : ''}
    ${laeuft ? `<details class="fi-nein"><summary>Zum Monatsende abmelden</summary><label>Grund (bleibt intern)<input id="fiGrund2" maxlength="300"></label><div class="btnrow"><button type="button" class="btn ghost" id="fiEnde">Abmelden</button></div><p class="note small">${x.status === 'aktiv' ? 'Das Fit-Inn bekommt eine Mail.' : ''}</p></details>` : ''}
    <div class="btnrow"><button type="button" class="btn ghost" id="fiZurL">Zur Übersicht</button></div></div>`);
  const view=M.querySelector('.fi-blatt');
  const current=()=>view.isConnected&&owner===SVU?.id&&!fiJugend();
  fiText(M.querySelector('#fiText2'), x.text);
  M.querySelector('#fiZurL').onclick = () => fiListe();
  if(offen && !x.zugangsproblem){
    let F; const pr = () => { M.querySelector('#fiGo').disabled = !F || F.leer; };
    F = fiFeld(M.querySelector('#fiC2'), pr); M.querySelector('#fiWeg2').onclick = () => F.weg();
    M.querySelector('#fiGo').onclick = async () => { if(!current())return; const b = M.querySelector('#fiGo'); b.disabled = true; b.textContent = 'Wird gespeichert …';
      try{ const { data, error } = await fiSb().rpc('fitinn_gegenzeichnen', { p_id: id, p: { unterschrift: F.png(), ort: (M.querySelector('#fiOrt2').value || '').trim() } }); if(error) throw error;
        if(!current())return;
        if(data?.schon){ await fiGegen(id); return; }
        FI.am = 0; fiDialog(`<div class="fi-blatt fi-danke"><h2>Gegengezeichnet</h2><p>${data && data.mail_fitinn === false ? 'Die Anmeldung geht an das Fit-Inn, sobald dessen Mail-Adresse eingetragen ist.' : 'Der Verein hat die Anmeldung bestätigt. Ob die Anmeldedaten verschickt wurden, sieht der Spieler in der App.'} ${fiE(x.name)} bekommt Bescheid.</p>
          <div class="btnrow"><button type="button" class="btn ghost" id="fiWeiter">Zur Übersicht</button></div></div>`);
        document.getElementById('fiWeiter').onclick = () => fiListe(); fiKarten(true);
      }catch(e){
        if(!current())return;
        if(e?.code === 'P0251'){ await fiGegen(id); return; }
        M.querySelector('#fiMsg2').textContent = e?.message || 'Das hat nicht geklappt.'; b.textContent = 'Gegenzeichnen'; pr();
      } };
  }
  const absage=M.querySelector('#fiAb');
  if(absage)absage.onclick=()=>fiAbsageOeffnen(x);
  const en = M.querySelector('#fiEnde'); if(en) en.onclick = async () => { en.disabled = true;
    try{ const { error } = await fiSb().rpc('fitinn_beenden', { p_id: id, p_grund: (M.querySelector('#fiGrund2').value || '').trim() }); if(error) throw error; fiListe(); }catch(e){ en.disabled = false; en.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}

/* ---------- Adressen und Mitteilungen ---------- */
if(!window.SVBC?.fitinnDirekt){
  let zuletzt='',offenSeit=0;
  async function fiAbend(){
    const owner=SVU?.id;
    if(!owner)return;
    const m=svModal('<h2>Fit-Inn heute</h2><p data-abend-liste role="status">Lädt …</p>');
    const l=m.querySelector('[data-abend-liste]');
    const tag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
    const heute=tag();
    let beendet=false;
    const schliessen=()=>{
      beendet=true;l.textContent='Bitte erneut öffnen.';
      clearInterval(timer);document.removeEventListener('visibilitychange',schliessen);
    };
    const timer=setInterval(()=>{if(!l.isConnected||owner!==SVU?.id||heute!==tag())schliessen()},500);
    document.addEventListener('visibilitychange',schliessen);
    try{
      const {data}=await fiSb().rpc('fw_abend_heute');
      if(beendet||SVU?.id!==owner||!l.isConnected)return;
      l.textContent=data?.tag===tag()?(data.namen.join(' · ')||'Heute hat noch niemand einen Abschluss geteilt.'):'Übersicht nicht verfügbar.';
    }catch{if(!beendet)l.textContent='Übersicht nicht verfügbar.'}
  }
  function fiAusAdresse(h){
    const treff=/^#?fitinn-treff(?:=([a-f0-9-]{36}))?$/i.exec(h);
    if(treff){setTimeout(()=>void fwTreffpunkt(treff[1]),0);return true}
    if(/^#?fitinn-abend$/i.test(h)){void fiAbend();return true}
    if(/^#?fitinn-plan$/i.test(h)){void fiPlanDirekt();return true}
    if(/^#?fitinn-kurs$/i.test(h)){void fiAnmelden(false,true);return true}
    const m=/^#?fitinn(?:=([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}))?$/i.exec(String(h||''));if(!m)return false;
    const ziel=m[1]||'eigen';if(ziel===zuletzt&&Date.now()-offenSeit<500)return true;
    zuletzt=ziel;offenSeit=Date.now();if(m[1])void fiGegen(m[1]);else void fiAnmelden();return true;
  }
  if(typeof svZiel==='function'){
    const weiter=svZiel;
    let letzteWahl;
    svZiel=async function(){
      const wahl=letzteWahl={};
      UPD.pushLaedt=(UPD.pushLaedt||0)+1;
      if(typeof I1!=='undefined')I1.pushRevision=(I1.pushRevision||0)+1;
      // Eine bewusst geöffnete Nachricht hat Vorrang vor dem optionalen Einstieg.
      if(typeof pushDialog!=='undefined'&&pushDialog?.el?.open)pushDialog.el.close();
      if(typeof FR!=='undefined'&&!/^#?frage=/.test(String(arguments[0])))FR.ziel=null;
      const clear=typeof svzTicket==='function'?svzTicket(arguments[0]):null;
      if(clear&&typeof SVZ!=='undefined')wahl.verwerfen=SVZ.ticket?.verwerfen;
      try{
        const result=await oeffnen.call(this,wahl,...arguments);
        if(result!==false)clear?.();
        return result;
      }finally{UPD.pushLaedt--;}
    };
    async function oeffnen(wahl,h,...args){
      // Ein späteres Ergebnis darf weder eine neue Auswahl noch das andere Konto überdecken.
      const konto=typeof SVU!=='undefined'&&SVU?.id;
      const vorher=typeof SVZ!=='undefined'&&SVZ.wahl;
      const aktuell=()=>wahl===letzteWahl&&!window.__svbcOut&&
        (typeof SVZ==='undefined'||vorher===SVZ.wahl)&&
        (!konto||(konto===SVU?.id&&(!window.__SVBC_USER?.id||konto===window.__SVBC_USER.id)));
      if(fiAusAdresse(h))return true;
      const m=/^#?meldung=(\d{1,20})$/.exec(String(h||''));
      if(m&&window.SVBC.fitMeldungsziel){
        try{
          const id=await window.SVBC.fitMeldungsziel(m[1],true);
          if(!aktuell()){wahl.verwerfen?.();return false;}
          if(id?.startsWith('#fitinn-treff')&&typeof fwTreffpunkt==='function'){
            await fwTreffpunkt(id.split('=')[1],m[1]);
            return true;
          }
          if(id){await fiGegen(id,m[1]);return true;}
        }catch(e){
          if(!aktuell()){wahl.verwerfen?.();return false;}
          const box=svModal('<h2>Mitteilung</h2><p role="alert">'+(e?.message==='meldung-fehlt'?'Diese Mitteilung ist für dein Konto nicht verfügbar.':'Die Mitteilung konnte nicht geladen werden. Prüfe deine Verbindung.')+'</p><button class="btn" type="button" data-fi-neu>Erneut versuchen</button>');
          box.querySelector('[data-fi-neu]').onclick=()=>svZiel(h);return true;
        }
      }
      return weiter.call(this,h,...args);
    }
  }
  window.addEventListener('hashchange',e=>{const h=new URL(e.newURL).hash;if(fiAusAdresse(h))history.replaceState(history.state,'',location.pathname+location.search);});
  navigator.serviceWorker?.addEventListener('message',e=>{const ziel=e.data?.svbcZiel;if(typeof ziel==='string'&&fiAusAdresse(ziel.replace(/^.*#/,'')))void svzMerkzettel();});
  if(/^#fitinn/.test(location.hash))fiAusAdresse(location.hash);
}
if(typeof svzInhalt === 'function'){ const _zi151 = svzInhalt; svzInhalt = async function(m){ const x = await _zi151.apply(this, arguments);
  try{ const d = (m && m.data) || {}; if(d.typ === 'fitinn'){ const ziel = d.schritt === 'treff' ? 'treff'+(/^[a-f0-9-]{36}$/i.test(d.runde)?'='+d.runde:'') : d.schritt === 'kurs' ? 'kurs' : d.schritt === 'plan' ? 'plan' : d.schritt === 'verein' || d.schritt === 'fertig' ? d.teilnahme : '';
    x.knopf = `<button class="btn" type="button" data-fim="${fiE(ziel || '')}">${d.schritt === 'treff' ? 'Social Pump öffnen' : d.schritt === 'kurs' ? 'Zum Athletiktraining' : d.schritt === 'plan' ? 'Trainingsplan öffnen' : d.schritt === 'verein' ? 'Gegenzeichnen' : d.schritt === 'einladung' ? 'Jetzt anmelden' : d.schritt === 'spieler_info' ? 'Meine Termine' : 'Ansehen'}</button>`; } }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz151 = svMeldungZeigen; svMeldungZeigen = async function(){ const r = await _mz151.apply(this, arguments);
  try{ document.querySelectorAll('#modal [data-fim]').forEach(b => b.onclick = () => { const i = b.dataset.fim; closeOverlay(); setTimeout(() => i?.startsWith('treff') ? fwTreffpunkt(i.split('=')[1]) : i==='kurs' ? fiAnmelden(false,true) : i==='plan' ? fiPlanDirekt() : i ? fiGegen(i) : fiAnmelden(), 80); }); }catch(e){} return r; }; }

(function(){var s=document.createElement('style');s.textContent="/* Beta 0.99.223 · Fit-Inn (svm151.js) */\n.fi-karte .fi-kopf{display:flex;flex-direction:column;gap:2px;margin-bottom:6px}\n.fi-karte h3{margin:0;font-size:18px;line-height:1.2}\n.fi-karte p{margin:4px 0 8px;line-height:1.45}\n.fi-tag{display:inline-block;align-self:flex-start;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#e8741f}\n.fi-kontakt{font-weight:600;user-select:all;-webkit-user-select:all}\n.fi-weg{list-style:none;display:flex;gap:6px;margin:6px 0 10px;padding:0;counter-reset:fw}\n.fi-weg li{flex:1;text-align:center;font-size:12px;font-weight:600;padding:6px 4px;border-radius:8px;background:rgba(127,140,180,.14);color:inherit;opacity:.7}\n.fi-weg li.ok{background:rgba(31,138,76,.18);opacity:1}\n.fi-weg li.ok::before{content:'✓ '}\n.fi-blatt{display:flex;flex-direction:column;gap:10px;max-width:640px}\n.fi-blatt h2{margin:0}\n.fi-auge{margin:0;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e8741f}\n.fi-so{margin:0;padding-left:1.3em;display:grid;gap:2px}\n.fi-doc{border:1px solid rgba(127,140,180,.3);border-radius:10px;padding:8px 12px}\n.fi-doc summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}\n.fi-text{max-height:46vh;overflow:auto;padding:4px 2px 8px;font-size:14px;line-height:1.5}\n.fi-block{margin-top:12px}\n.fi-block h4{margin:0 0 4px;font-size:14px;text-transform:uppercase;letter-spacing:.03em}\n.fi-block h4 b{color:#e8741f}\n.fi-abs{display:grid;grid-template-columns:2.2em 1fr;gap:4px;margin:0 0 6px}\n.fi-abs>div{min-width:0}\n.fi-abs p{margin:0}\n.fi-abs ul{margin:2px 0 0;padding-left:1.2em}\n.fi-n{opacity:.65;font-variant-numeric:tabular-nums}\n.fi-form{display:grid;gap:10px}\n.fi-form h3{margin:6px 0 0}\n.fi-form label{display:grid;gap:4px;font-weight:600;font-size:14px}\n.fi-form input:not([type=checkbox]){width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:10px;border:1px solid rgba(127,140,180,.45);background:transparent;color:inherit;box-sizing:border-box}\n.fi-zwei{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.fi-hak{display:flex !important;grid-template-columns:none;gap:10px;align-items:flex-start;font-weight:500 !important;cursor:pointer}\n.fi-hak input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:#e8741f}\n.fi-feld{position:relative;background:#fff;border-radius:12px;touch-action:none;height:180px;border:1px solid rgba(127,140,180,.45)} /* design-ausnahme: Unterschriftsfeld */\n.fi-feld canvas{width:100%;height:100%;display:block;border-radius:12px}\n.fi-feld i{position:absolute;left:16px;right:16px;bottom:42px;border-bottom:1.5px solid #9aa6c4;pointer-events:none}\n.fi-feld em{position:absolute;left:16px;bottom:14px;font-style:normal;font-size:13px;color:#5d6889;pointer-events:none}\n.fi-msg{margin:0;min-height:1.3em;color:#d9483b;font-weight:600}\n.fi-warn{margin:0;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.14);font-size:14px}\n.fi-dl{margin:0;display:grid;gap:6px}\n.fi-dl div{display:grid;grid-template-columns:minmax(90px,30%) 1fr;gap:8px}\n.fi-dl dt{opacity:.7;font-size:14px}\n.fi-dl dd{margin:0;overflow-wrap:anywhere}\n.fi-sigs{display:flex;gap:10px;flex-wrap:wrap}\n.fi-sigs figure{margin:0;background:#fff;border-radius:10px;padding:6px;border:1px solid rgba(127,140,180,.3)} /* design-ausnahme: Unterschriftsfeld */\n.fi-sigs img{display:block;max-width:220px;max-height:80px}\n.fi-sigs figcaption{font-size:12px;color:#5d6889;text-align:center}\n.fi-nein summary{cursor:pointer;font-size:14px;opacity:.8;min-height:32px;display:flex;align-items:center}\n.fi-nein{display:grid;gap:8px}\n.fi-zahlen{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.fi-zahlen div{border-radius:10px;padding:10px;background:rgba(127,140,180,.12);display:grid;gap:2px}\n.fi-zahlen b{font-size:22px;font-variant-numeric:tabular-nums}\n.fi-zahlen span{font-size:12px;opacity:.75}\n.fi-liste{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.fi-liste button{width:100%;display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;border:1px solid rgba(127,140,180,.3);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:52px}\n.fi-av{width:32px;height:32px;border-radius:16px;display:grid;place-items:center;background:rgba(232,116,31,.2);font-weight:700;flex:none}\n.fi-tx{flex:1;min-width:0;display:grid}\n.fi-tx small{opacity:.7}\n.fi-st{font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;background:rgba(127,140,180,.18);white-space:nowrap}\n.fi-st.fi-spieler{background:rgba(232,116,31,.22)}\n.fi-st.fi-aktiv{background:rgba(31,138,76,.22)}\n.fi-danke h2{color:#1f8a4c}\n@media (max-width:520px){.fi-zwei{grid-template-columns:1fr}}\n/* 0.99.228 · Anmeldung in Schritten, Kontakt zum Fit-Inn, Zusatzpakete, Gruppentermin */\n.fi-hl{font-weight:600;color:#e8741f}\n.fi-pfad{list-style:none;margin:0;padding:0;display:flex;gap:6px;overflow-x:auto}\n.fi-pfad li{flex:1 0 auto;font-size:12px;font-weight:600;padding:6px 10px;border-radius:99px;background:rgba(127,140,180,.14);opacity:.65;white-space:nowrap}\n.fi-pfad li.an{background:#e8741f;color:#fff;opacity:1}\n.fi-pfad li.ok{background:rgba(31,138,76,.2);opacity:1}\n.fi-pfad li.ok::before{content:'✓ '}\n.fi-schritt{display:flex;flex-direction:column;gap:10px}\n.fi-schritt[hidden],.fi-blatt [hidden]{display:none !important}\n.fi-schritt h3{margin:4px 0 0}\n.fi-leist{list-style:none;margin:0;padding:0;display:grid;gap:8px}\n.fi-leist li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:rgba(31,138,76,.1);font-weight:600}\n.fi-leist li::before{content:'✓';color:#1f8a4c;font-weight:800}\n.fi-zahlt{margin:0;font-weight:600}\n.fi-mit{margin:0;display:grid;gap:2px;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.12);border-left:4px solid #e8741f}\n.fi-mit b{font-size:13px;text-transform:uppercase;letter-spacing:.06em}\n.fi-ablauf{display:grid;gap:4px;font-size:14px}\n.fi-ablauf ol{margin:0;padding-left:1.3em;display:grid;gap:2px}\n.fi-pks{display:grid;gap:8px}\n.fi-pk,.fi-wahl{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:12px;border:1.5px solid rgba(127,140,180,.35);cursor:pointer;min-height:48px}\n.fi-pk input,.fi-wahl input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:#e8741f}\n.fi-pk span,.fi-wahl span{display:grid;gap:2px;min-width:0}\n.fi-pk em{font-style:normal;font-weight:700;color:#e8741f}\n.fi-pk small,.fi-wahl small{opacity:.75;font-size:13px}\n.fi-pk:has(input:checked),.fi-wahl:has(input:checked){border-color:#e8741f;background:rgba(232,116,31,.08)}\n.fi-bank{display:grid;gap:8px;padding:12px;border-radius:12px;background:rgba(127,140,180,.1)}\n.fi-bank h4{margin:0;font-size:15px}\n.fi-bank label{display:grid;gap:4px;font-weight:600;font-size:14px}\n.fi-bank input:not([type=checkbox]){width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:10px;border:1px solid rgba(127,140,180,.45);background:transparent;color:inherit;box-sizing:border-box}\n.fi-termin{display:grid;gap:4px;padding:12px;border-radius:12px;background:rgba(20,27,71,.08);border-left:4px solid #141b47}\n.fi-termin span{font-weight:600}\n.fi-termin small{opacity:.8;font-size:13px}\n.fi-termin.leise{border-left-color:rgba(127,140,180,.5)}\n.fi-wahlzeile{display:grid;gap:2px;font-size:14px}\n.fi-nav{justify-content:space-between}\n.fi-nav #fiWeiter{margin-left:auto}\n.fi-kbox{display:grid;gap:8px;padding:12px;border-radius:12px;border:1.5px solid #e8741f}\n.fi-kwege{display:flex;flex-wrap:wrap;gap:8px}\n.fi-kwege .btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-height:44px}\n.fi-vorlage summary{cursor:pointer;font-size:14px;min-height:32px;display:flex;align-items:center}\n.fi-vorlage pre{white-space:pre-wrap;font:inherit;font-size:13px;background:rgba(127,140,180,.1);padding:10px;border-radius:8px;margin:6px 0;user-select:text}\n.fi-pkbox{display:grid;gap:6px}\n.fi-pkz{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(127,140,180,.25)}\n.fi-pkz>span:first-child{flex:1;display:grid;min-width:120px}\n.fi-pkz small{opacity:.75}\n/* 0.99.237: Zusagen vor der Unterschrift, Erklärung zum Aufklappen */\n.fi-zus{display:grid;gap:12px}\n.fi-zu{display:grid;gap:4px;padding:12px;border-radius:12px;border:1.5px solid rgba(127,140,180,.35)}\n.fi-zu:has(input:checked){border-color:#1f8a4c;background:rgba(31,138,76,.12)}\n.fi-zu .fi-hak input{accent-color:#1f8a4c}\n.fi-zuk{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.fi-zuk b{font-size:13px;text-transform:uppercase;letter-spacing:.06em}\n.fi-zust{font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:rgba(232,116,31,.16);color:#e8741f;white-space:nowrap}\n.fi-zust::before{content:'Pflicht'}\n.fi-zu:has(input:checked) .fi-zust{background:#1f8a4c;color:#fff}\n.fi-zu:has(input:checked) .fi-zust::before{content:'Bestätigt'}\n.fi-zu .fi-hak{min-height:44px}\n.fi-info summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:14px;font-weight:600;color:#e8741f}\n.fi-info summary::-webkit-details-marker{display:none}\n.fi-info summary:focus-visible{outline:2px solid #e8741f;outline-offset:2px;border-radius:8px}\n.fi-i{width:22px;height:22px;flex:none;border-radius:50%;border:1.5px solid currentColor;display:inline-grid;place-items:center;font-size:13px;font-weight:700;font-style:normal;line-height:1}\n.fi-infot{display:grid;gap:8px;padding:2px 0 4px 30px;font-size:14px;line-height:1.45}\n.fi-infot p{margin:0}\n.fi-zusst ul{margin:8px 0 4px;padding-left:18px;display:grid;gap:8px;font-size:14px}\n.fi-zusst small{display:block;opacity:.7}\n\n[data-fi-wahl] button,.fi-blatt details.fi-termin summary,.fi-blatt [data-fi-einheit]{min-height:44px}\n\n.fi-absage textarea{box-sizing:border-box;width:100%;min-height:12rem;padding:.75rem;font:inherit;line-height:1.5;resize:vertical}\n.fi-absage button,.fi-absage summary{min-height:44px}\n.fi-absage summary{cursor:pointer;line-height:1.5;padding:.65rem 0}\n.fi-absage details{margin:1rem 0;overflow-wrap:anywhere}\n.fi-absage [role=alert]:empty{display:none}\n.fi-absage .fi-brieftext{white-space:pre-line;overflow-wrap:anywhere;line-height:1.55}\n.fi-absage-inhalt{display:flex;flex-direction:column;gap:10px;min-width:0}\n@media (max-width:760px),(max-height:520px) and (pointer:coarse){\n  #overlay:has(.fi-absage),#gate.fit-direkt:has(.fi-absage-aktionen){\n    top:var(--fi-oben,0px);bottom:auto;height:var(--fi-sichtbar,100dvh);box-sizing:border-box;\n    padding: max(8px,env(safe-area-inset-top)) 10px max(52px,calc(env(safe-area-inset-bottom) + 10px))!important;\n    overflow:hidden\n  }\n  #gate.fit-direkt:has(.fi-absage-aktionen) .g-side{display:flex;padding:0;min-height:0;overflow:hidden}\n  #gcard:has(.fi-absage-aktionen){display:flex;flex-direction:column;max-height:100%;margin:0 auto}\n  #gate.fit-direkt .fi-inhalt:has(.fi-absage-aktionen){display:flex;flex-direction:column;min-height:0;margin-top:8px}\n  #overlay .modal:has(.fi-absage){box-sizing:border-box;max-height:100%;overflow:auto;overscroll-behavior:contain}\n  #overlay .modal:has(.fi-absage-aktionen){display:flex;flex-direction:column;overflow:hidden}\n  .fi-form.fi-absage,.fi-absage-inhalt{min-height:0}\n  .fi-absage-inhalt{overflow:auto;overscroll-behavior:contain;padding-right:3px;scroll-padding-block:12px}\n  .fi-absage-inhalt>*{flex-shrink:0}\n  .fi-absage-aktionen{flex:none;display:flex;flex-wrap:wrap;gap:6px;margin:0}\n  .fi-absage-aktionen button{flex:1 1 9rem;min-height:46px;white-space:normal}\n  .fi-absage [role=alert]{margin:0;max-height:4.5em;overflow:auto}\n}\n/* 0.99.295: Mitteilungen als Pflicht, Stundenslots, Kurs bestätigen */\n.fi-push{border:2px solid #e8741f;border-radius:14px;padding:14px 16px;margin:12px 0;background:rgba(232,116,31,.08)}\n.fi-push b{display:block;font-size:1.05em;margin-bottom:4px}\n.fi-push p{margin:6px 0}\n.fi-slots{flex-wrap:wrap}\n.fi-slots .btn{flex:1 1 40%;min-width:0}\n.fi-termin.fi-achtung{border-color:#e8741f;box-shadow:0 0 0 2px rgba(232,116,31,.35)}\n\n.fi-plzort{display:grid;grid-template-columns:7.5em 1fr;gap:10px}\n.fi-plzort label{min-width:0}\n.fi-plzort input{min-width:0;width:100%;box-sizing:border-box}\n\n/* 0.99.328: Kurs. „Ich bin dabei“ ist immer der Hauptknopf. Die Absage bleibt leise, gewählt nur mit Rahmen und Haken. */\n.fi-termin .btn.fi-an::before{content:\"\";display:inline-block;width:.42em;height:.78em;margin:0 .55em .12em 0;border:solid currentColor;border-width:0 .16em .16em 0;transform:rotate(45deg)}\n.fi-termin .btn.fi-nein.fi-an{box-shadow:inset 0 0 0 2px currentColor;font-weight:700}\n\n/* Trainingsplan (0.99.333) */\n.fi-plan-t{display:flex;flex-direction:column;gap:2px}.fi-plan-t span{opacity:.8;font-size:14px}\n.fi-planb .fi-zahl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}\n.fi-planb .fi-zahl div{border:1px solid var(--line,rgba(127,127,127,.3));border-radius:12px;padding:10px 6px;text-align:center}\n.fi-planb .fi-zahl b{display:block;font-size:26px;line-height:1.1}.fi-planb .fi-zahl span{font-size:12px;opacity:.75}\n.fi-pa{margin-top:16px}.fi-pa h3{margin:0 0 4px;font-size:16px}.fi-pa p{margin:0 0 6px;line-height:1.45}\n.fi-pa ul{margin:0;padding-left:20px;line-height:1.6}\n.fi-paare{list-style:none;margin:8px 0 0;padding:0;counter-reset:fp;display:flex;flex-direction:column;gap:8px}\n.fi-paare li{counter-increment:fp;border:1px solid var(--line,rgba(127,127,127,.3));border-radius:12px;padding:10px 12px 10px 40px;position:relative;display:flex;flex-direction:column;gap:2px}\n.fi-paare li::before{content:counter(fp);position:absolute;left:12px;top:10px;font-weight:700;color:#e8741f}\n.fi-paare span{font-weight:600}.fi-paare i{font-style:normal;font-size:12px;opacity:.7}\n\n.fi-onb{--fi-ton:#c5dfbc;--fi-tusch:#14382b;--fi-feld:rgba(132,161,146,.15);width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere}\n\n.fi-onb .fi-studio{padding:42px 38% 18px 16px;border-radius:20px;background:linear-gradient(90deg,#0b1417db,transparent 90%),url('./fitness/studio.webp') 66% center/cover}\n.fi-onb .fi-studio :is(h2,.fi-auge){color:#fff;text-align:left;margin:0;text-transform:none;letter-spacing:normal}\n.fi-onb .fi-studio h2{font:650 clamp(22px,6.6vw,32px)/1.1 InterV,system-ui;letter-spacing:-.04em;margin-top:6px}\n.fi-onb .fi-pfad,.fi-onb [hidden]{display:none!important}\n.fi-onb .fi-stand{display:flex;align-items:center;gap:14px;margin:12px 0;font-variant-numeric:tabular-nums}\n.fi-onb .fi-stand progress{flex:1;min-width:0;height:6px;accent-color:var(--fi-ton)}\n.fi-onb .fi-schritt :is(input:not([type=checkbox],[type=radio]),select,textarea){background:var(--fi-feld);font-size:16px;border:0;border-radius:12px;padding:12px;width:100%;box-sizing:border-box;min-width:0;min-height:46px}\n.fi-onb :is(label,.fi-zwei>*,.fi-plzort>*){min-width:0}\n.fi-onb .btnrow .btn{min-height:48px;box-shadow:none;border:0;border-radius:15px;white-space:normal}\n.fi-onb .btnrow .btn:not(.ghost){background:var(--fi-ton)!important;color:var(--fi-tusch)!important;box-shadow:none!important}\n.fi-onb .fi-nav .btn{flex:1}\n.fi-onb .fi-ablauf{background:var(--fi-feld);border:0;border-radius:16px;padding:16px}\n@media(max-width:420px){.fi-onb .fi-zwei{display:grid;grid-template-columns:1fr}}\n\n.fi-onb .btnrow button.btn:disabled{opacity:.48!important}\n.fi-onb .fi-stand progress::-webkit-progress-value{background:var(--fi-ton)}\n.fi-onb .fi-stand progress::-webkit-progress-bar{background:var(--fi-feld);border-radius:8px;overflow:hidden}\n.fi-onb .fi-schritt .note{color:inherit;opacity:.8}\n\nhtml #modal:has(.fi-onb,[data-fi-wahl]){background:#1b2221!important;color:#f1f5ef!important;color-scheme:dark}\nhtml #modal :is(.fi-onb,[data-fi-wahl]) :is(h2,h3,label,input,select,textarea,.note,.btn.ghost){color:#f1f5ef!important}\nhtml #modal :is(.fi-onb,[data-fi-wahl]) .btn.ghost{color:#f1f5ef!important;background:#34453e!important}\n\n#modal [data-fi-wahl] .fi-termin{background:#26312e;color:#f1f5ef;border:0;border-radius:18px;padding:16px;box-shadow:none;min-width:0}\n#modal [data-fi-wahl] .fi-termin :is(legend,small,span){color:inherit}\n#modal [data-fi-wahl] .fi-termin .btn:not(.ghost){background:#c7dfbb!important;color:#17241e!important;border:0;box-shadow:none}\n#modal [data-fi-wahl] .fi-vergangen summary{padding:14px 0;color:#bed0c4;cursor:pointer}\n#modal [data-fi-wahl] .fi-vergangen p{color:#bed0c4}\n\n#modal [data-fi-wahl] .fi-auge,#modal [data-fi-wahl] .fi-termin small{color:#c7dfbb!important}\n#modal [data-fi-wahl] .fi-mit{background:#26312e;border:0;color:#f1f5ef}\n#modal [data-fi-wahl] .btn{box-shadow:none!important;border:0!important;filter:none!important}\n\n.fi-blatt .fi-kursliste{background:#1b2221;color:#f5f7f3;border-radius:16px;padding:14px;min-width:0;text-align:left}\n.fi-blatt .fi-kursliste h4{color:#c5e0bb;font:600 14px/1.4 InterV,system-ui;margin:18px 0 6px}\n.fi-blatt .fi-kursliste h4:first-child{margin-top:0}\n.fi-blatt .fi-kursliste :is(button,div){display:grid;grid-template-columns:1fr auto;width:100%;text-align:left;gap:3px 8px;padding:9px 0;background:none;color:inherit;border:0;min-height:48px;overflow-wrap:anywhere;font:500 15px/1.35 InterV,system-ui}\n.fi-blatt .fi-kursliste small{grid-column:1;color:#d0d9d4}\n.fi-blatt .fi-kursliste button span{grid-area:1/2/3/3;align-self:center;max-width:76px;color:#c5e0bb;font-size:13px}\n.fi-blatt .fi-kursliste summary{display:flex;align-items:center;min-height:44px;cursor:pointer}\n\n.fi-kalender{margin-top:16px;display:grid;gap:8px}.fi-kalender .btnrow{flex-wrap:wrap}.fi-kalender .btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}\n\n.fi-blatt .fi-nachfrage{background:#1d2726;color:#edf4ef;border-radius:16px;padding:16px;margin-block:16px;font:450 15px/1.45 InterV,system-ui}\n.fi-blatt .fi-nachfrage h4{margin:0 0 6px;color:#c5e0bb}\n.fi-blatt .fi-nachfrage small{color:#cedeD7;font-size:14px;line-height:1.45}\n.fi-blatt .fi-nachfrage button{min-height:46px;background:#c5e0bb;color:#14251c;border:0;border-radius:12px;padding:10px 14px;font:600 15px/1.3 system-ui;cursor:pointer}\n.fi-blatt .fi-nachfrage button[hidden]{display:none}\n.fi-blatt .fi-nachfrage button[data-abbruch]{background:transparent;color:#edf4ef}\n\n/* 502: Hinweis auf die Frist ohne Einweisung */\n.fi-karte .fi-achtung{margin:6px 0 10px;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.14);border:1px solid rgba(232,116,31,.55);color:inherit;line-height:1.45}\n.fi-karte .fi-achtung b{color:#e8741f}\n\n/* Fit-Inn · derselbe Plan im Profil und im Studio */\n.fi-blatt.fi-planb>h2,.fi-blatt.fi-planb .fi-pa:has(.fi-paare)>h3{display:flex;align-items:end;box-sizing:border-box;min-height:132px;padding:18px;border-radius:18px;color:#f1f5ef;font:800 clamp(30px,7vw,44px)/1.08 Heim,Impact,sans-serif;overflow-wrap:anywhere;background:linear-gradient(72deg,#0d1819f5,transparent),url('partner/fitinn-kabine.webp') 65% center/cover}\n.fi-blatt.fi-planb .fi-pa:has(.fi-paare)>h3{background-image:linear-gradient(72deg,#0d1819eb,#0d181933),url('partner/fitinn-treff.webp');min-height:90px;font-size:26px}\n.fi-blatt.fi-planb .fi-zahl{gap:6px;grid-template-columns:repeat(3,minmax(0,1fr))}\n.fi-blatt.fi-planb .fi-zahl div{background:#24302e;border:0;min-width:0;overflow-wrap:anywhere}\n.fi-blatt.fi-planb .fi-zahl b{font:800 32px Heim,Impact;color:#c7dfbb;font-variant-numeric:tabular-nums}\n.fi-blatt.fi-planb .fi-paare li{padding:14px 14px 14px 54px;gap:6px;background:#24302e;border:0;line-height:1.35;overflow-wrap:anywhere}\n.fi-blatt.fi-planb .fi-paare li:before{content:counter(fp,decimal-leading-zero);font:800 24px Heim,Impact;color:#c7dfbb;top:13px}\n.fi-blatt.fi-planb #fwEin{width:100%;min-height:52px;background:#c7dfbb;color:#17241e;border-radius:26px;font:700 16px InterV,system-ui}\n\n.fi-blatt .fi-kursliste [data-kurspack][hidden]{display:none}\n.fi-blatt .fi-kursliste [data-kurspack],.fi-blatt .fi-kursliste .fi-kurs-pack button{display:block;text-align:center;border-radius:12px;background:#c5e0bb;color:#14251d;font-weight:650;grid-column:1/-1;overflow-wrap:normal}\n.fi-blatt .fi-kursliste [data-kurspack]:disabled,.fi-blatt .fi-kursliste .fi-kurs-pack button+button{background:#293532;color:#e4eee6}\n.fi-blatt .fi-kurs-pack{grid-column:1/-1;border:0;min-width:0;margin:6px 0;padding:0;display:grid;gap:6px}\n.fi-blatt .fi-kurs-pack legend{padding:0 0 8px;line-height:1.4}\n/* 601: Vier Wochen Pause nach einer Absage. Ruhiger Hinweis in Vereinsblau, kein Knopf. */\n.fi-sperre{margin:8px 0 6px;padding:10px 12px;border-radius:10px;background:rgba(36,131,205,.14);border:1px solid rgba(36,131,205,.5);color:inherit;line-height:1.45}\n.fi-sperre b{white-space:nowrap}\n\n/* Gemeinsame Trainingsfläche. Der Jugend-Einstieg bleibt ein natives Details-Element. */\n#panel-home :is(.hz-studio[data-aktion=plan],#jkHome .jk-bewegung>summary.jk-einstieg){\n --fi-hoehe:clamp(182px,25vw,304px);min-height:var(--fi-hoehe);scroll-margin-top:96px\n}\n#panel-home #jkHome .jk-bewegung>summary.jk-einstieg{\n --hz-ink:#c5e0bb;isolation:isolate;overflow:hidden;gap:4px;justify-content:center;\n border:0;border-left:var(--hz-banner-edge,4px) solid var(--hz-ink);box-shadow:none;\n padding:16px var(--hz-banner-pad,16px);background:#16191a\n}\n#panel-home #jkHome .jk-einstieg::before{\n content:'';position:absolute;inset:0 0 0 auto;z-index:-1;pointer-events:none;width:min(100%,calc(var(--fi-hoehe)*2.4));\n background:linear-gradient(90deg,#16191a,#080f11a3 42%,transparent 84%),url(\"fitness/studio.webp\") right center/cover\n}\n#panel-home #jkHome .jk-einstieg>small{font:750 12px/1.35 InterV,system-ui;letter-spacing:.13em}\n#panel-home #jkHome .jk-einstieg>strong{font:400 clamp(23px,6.4vw,36px)/1.14 Anton,Impact,system-ui;letter-spacing:.005em;margin:0;max-width:76%;text-wrap:balance;overflow-wrap:normal}\n#panel-home #jkHome .jk-einstieg>b{\n display:flex;align-items:center;justify-content:space-between;box-sizing:border-box;width:min(var(--hz-entry-width,192px),100%);\n min-height:46px;padding:6px var(--hz-entry-pad,14px);border-radius:11px;color:#12181b;background:var(--hz-ink);\n font:700 var(--hz-entry-text,14px)/1.2 InterV,system-ui;margin-top:10px\n}\n#panel-home #jkHome .jk-einstieg>b::after{content:'→';padding-left:6px;font:600 19px/1 system-ui}\n#panel-home #jkHome .jk-bewegung[open]>.jk-einstieg>b{display:none}\n#panel-home #jkHome .jk-bewegung[open]>.jk-einstieg{min-height:108px}\n#panel-home #jkHome .jk-bewegung:not([open])>.jk-einstieg::after{display:none}\n#panel-home #jkHome .jk-einstieg:focus-visible{outline-offset:-4px}\n@media(prefers-reduced-motion:no-preference){\n #panel-home .hz-studio[data-aktion=plan]>i img,#panel-home #jkHome .jk-einstieg::before{transition:transform .28s ease-out}\n #panel-home .hz-studio[data-aktion=plan]:active>i img,#panel-home #jkHome .jk-einstieg:active::before{transform:scale(1.035)}\n}\n\n#jkHome .jk-bewegung button.jk-pump-bank{display:flex;align-items:center;gap:13px;width:100%;margin:13px 0;padding:8px 13px;border:0;border-radius:13px;color:#f5f6ef;text-align:left;background:linear-gradient(95deg,#121817eb,#171e1dde 46%,#171e1d88),url('project696/media/696-studio.webp') center 62%/cover;font:800 21px/1.1 Heim,system-ui}\n#jkHome .jk-pump-bank img{display:block;width:44px;height:55px;object-fit:contain;transform:rotate(-6deg)}\n#jkHome .jk-pump-bank small{display:block;margin-bottom:3px;color:#ffbc83;font:750 11px/1.3 InterV,system-ui;letter-spacing:.08em}\n#jkHome .jk-pump-bank span:last-child{margin-inline-start:auto}\n\n/* Kursplatz und Warteliste haben unterschiedliche Zustände. */\n#modal [data-fi-wahl] .fi-termin[data-fi-kurs]{padding:13px 13px 21px;margin-top:13px;position:relative}\n#modal [data-fi-wahl] [data-fi-kurs]>legend{float:left;width:100%;padding:0;margin:0 0 8px;font-size:1rem;font-weight:700}\n#modal [data-fi-wahl] [data-fi-kurs]>span{display:block;clear:both;font-variant-numeric:tabular-nums}\n#modal [data-fi-wahl] [data-fi-kurs]>.btnrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.5rem),1fr));gap:8px;margin-top:13px}\n#modal [data-fi-wahl] [data-fi-kurs]>.btnrow>.btn{width:100%;min-height:44px;padding:8px;white-space:normal;text-wrap:balance}\n#modal [data-fi-wahl] .fi-termin[data-fi-kurs=warteliste]>small{color:#ffcb8d!important;font-weight:700}\n#modal [data-fi-wahl] .fi-warteplatz{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}\n#modal [data-fi-wahl] .fi-warteplatz strong{color:#ffcb8d;font-size:1rem;font-variant-numeric:tabular-nums}\n#modal [data-fi-wahl] .fi-warteplatz .btn{min-height:44px;padding:8px 13px}\n#modal [data-fi-wahl] :is([data-fi-feedback],[data-fi-fehlt],[data-fi-pushbox]):empty{margin:0;padding:0;min-height:0}\n#modal [data-fi-wahl] [data-fi-vorab][hidden]{display:none!important}\n#modal [data-fi-wahl] .fi-mit{padding:0 0 0 13px;border-left:3px solid #799486;border-radius:0;background:transparent}\n";document.head.appendChild(s);})();
/* =====================================================================
   SVBSC 0.99.232 · Geburtstag nachtragen (303_geburtstag.sql)
   Albert, 09.12.2026: „Die Anmeldung bitte mit Geburtsdatum ab jetzt machen, dass wir auch wissen, wie alt die Spieler sind.“
   Neue Anmeldungen fragen das Datum (boot.js, test.html). Wer schon ein Konto hat und von dem wir kein Datum kennen
   (weder aus der Anmeldung noch aus der Liste der Geburtstage noch aus dem eigenen Kader), bekommt einmal die Karte
   #gebHome auf der Startseite. „Später“ blendet sie für diese Sitzung aus. Kinderkonten fragt der Server nie.
   ===================================================================== */
const GEB = { d: null, laed: false, spaeter: false };
const gebSb = () => (typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
function gebMaxTag(){ const d = new Date(); d.setFullYear(d.getFullYear() - 6); return d.toISOString().slice(0, 10); }
async function gebLaden(neu){
  const sb = gebSb(); if(!sb) return null;
  if(GEB.d && !neu) return GEB.d;
  if(GEB.laed) return GEB.d; GEB.laed = true;
  try{ const { data, error } = await sb.rpc('mein_geburtstag'); if(!error) GEB.d = data || null; }catch(e){}
  GEB.laed = false; return GEB.d;
}
function gebKarte(home, d){
  let k = document.getElementById('gebHome');
  try{ GEB.spaeter = GEB.spaeter || sessionStorage.getItem('sv_geb_spaeter') === '1'; }catch(e){}
  if(!d || !d.ok || !d.fragen || GEB.spaeter){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'gebHome'; k.className = 'card geb-karte'; k.setAttribute('aria-label', 'Geburtstag'); home.appendChild(k); }
  if(k.dataset.an === '1') return;
  k.dataset.an = '1';
  k.innerHTML = `<div class="geb-kopf"><h3>Wann hast du Geburtstag?</h3></div>
    <p>Trag dein Geburtsdatum einmal ein, damit wir dir gratulieren können. Das Datum sieht nur die Abteilungsleitung.</p>
    <label class="geb-feld">Geburtsdatum<input type="date" id="gebIn" autocomplete="bday" min="1920-01-01" max="${gebMaxTag()}"></label>
    <p class="geb-msg" id="gebMsg" role="alert"></p>
    <div class="btnrow"><button type="button" class="btn" id="gebSpeichern">Speichern</button><button type="button" class="btn ghost" id="gebSpaeter">Später</button></div>`;
  k.querySelector('#gebSpaeter').onclick = () => { GEB.spaeter = true; try{ sessionStorage.setItem('sv_geb_spaeter', '1'); }catch(e){} k.remove(); };
  k.querySelector('#gebSpeichern').onclick = async () => {
    const v = k.querySelector('#gebIn').value, m = k.querySelector('#gebMsg'), b = k.querySelector('#gebSpeichern');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '1920-01-01' || v > gebMaxTag()){ m.textContent = 'Bitte ein gültiges Geburtsdatum eintragen.'; return; }
    b.disabled = true; m.textContent = '';
    try{
      const { error } = await gebSb().rpc('mein_geburtstag_setzen', { p_geb: v }); if(error) throw error;
      GEB.d = Object.assign({}, GEB.d, { geb: v, fragen: false });
      k.innerHTML = `<div class="geb-kopf"><h3>Danke!</h3></div><p>Dein Geburtstag ist eingetragen.</p>`;
      setTimeout(() => { const x = document.getElementById('gebHome'); if(x) x.remove(); }, 2500);
    }catch(e){ b.disabled = false; m.textContent = (e && e.message) || 'Das hat nicht geklappt. Bitte gleich noch einmal versuchen.'; }
  };
}
async function gebKarten(neu){
  const home = document.getElementById('panel-home'); if(!home) return;
  const d = await gebLaden(neu); gebKarte(home, d);
}
function gebSicht(){ try{ for(const s of Object.keys(HZ_SICHT)){ const a = HZ_SICHT[s].a; if(Array.isArray(a) && !a.includes('gebHome')) a.push('gebHome'); } }catch(e){} }
gebSicht();
if(typeof renderHome === 'function'){ const _rh152 = renderHome; renderHome = function(){ const r = _rh152.apply(this, arguments); try{ gebKarten(false); }catch(e){} return r; }; }

(function(){var s=document.createElement('style');s.textContent=".geb-karte .geb-kopf{margin-bottom:6px}\n.geb-karte h3{margin:0;font-size:18px;line-height:1.2}\n.geb-karte p{margin:4px 0 8px;line-height:1.45}\n.geb-feld{display:flex;flex-direction:column;gap:4px;font-size:14px;margin:6px 0 4px}\n.geb-feld input{font-size:16px;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#2a3550);background:var(--bg2,#111a2c);color:inherit;max-width:240px}\n.geb-msg{min-height:1.2em;color:#e5484d;font-size:14px;margin:2px 0 6px}\n.geb-karte .btnrow{display:flex;gap:8px;flex-wrap:wrap}\n";document.head.appendChild(s);})();
(function(){var s=document.createElement('style');s.textContent=".bd-buehne{position:relative}.bd-bearbeiten{position:absolute;right:14px;bottom:14px;min-height:44px;padding:10px 16px;border:1px solid #d8deeb;border-radius:12px;background:#fff;color:#1d2760;font:600 15px Barlow,system-ui,sans-serif;box-shadow:0 3px 14px #101e3630;cursor:pointer}.bd-bearbeiten:focus-visible,.bd-partner-dialog button:focus-visible{outline:3px solid #e8741f;outline-offset:3px}.bd-kundenfreigabe{display:flex;gap:10px;align-items:center;min-height:44px;margin-top:16px;font-size:15px;line-height:1.4}.bd-kundenfreigabe input{width:22px;height:22px;accent-color:#1d2760}.bd-projekt-hinweis{font-size:13px;line-height:1.45;color:#596173;margin:12px 0}.bd-partner-dialog{position:fixed;inset:0;z-index:2147483300;background:#101b35b3;display:grid;place-items:center;padding:16px}.bd-partner-dialog>section{display:flex;flex-direction:column;width:min(1500px,100%);height:calc(100vh - 32px);height:calc(100dvh - 32px);max-height:1100px;overflow:hidden;background:#f5f6f9;border:1px solid #dbe1ee;border-radius:20px;box-shadow:0 24px 90px #050c2660}.bd-partner-dialog header{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 20px;background:#fff;border-bottom:1px solid #e0e4ed}.bd-partner-dialog small{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#62708c}.bd-partner-dialog h2{font:700 22px Barlow,system-ui,sans-serif;margin:3px 0;color:#1d2760}.bd-partner-dialog header button{width:44px;height:44px;border:0;border-radius:12px;background:#edf0f7;color:#1d2760;font-size:28px;cursor:pointer}.bd-partner-dialog [data-bd-status]{margin:0;padding:10px 20px;font:500 14px/1.4 Barlow,system-ui,sans-serif;color:#6b3b20;background:#fff4e6}.bd-partner-dialog [data-bd-status]:empty{display:none}.bd-partner-dialog iframe{flex:1;min-height:0;width:100%;border:0;background:#f5f6f9}.bd-partner-dialog [hidden],.bd-kundenfreigabe[hidden],.bd-bearbeiten[hidden]{display:none!important}@media(max-width:600px){.bd-partner-dialog{padding:0}.bd-partner-dialog>section{height:100vh;height:100dvh;max-height:none;border:0;border-radius:0}.bd-partner-dialog header{padding:10px 14px}.bd-bearbeiten{bottom:10px;right:10px}}\n.bd-creator-vorschau{position:relative;aspect-ratio:16/10;min-height:220px;overflow:hidden;border:1px solid #dbe1ee;border-radius:14px;background:#e9eef4}.bd-creator-vorschau canvas{display:block;position:absolute;inset:0;width:100%;height:100%}.bd-creator-projekt [hidden]{display:none!important}\n\n.bd-creator-hat-projekt .pz-tc-links>:not(.bd-creator-projekt),.bd-creator-hat-projekt .pz-tc-rechts>section:not(:first-child),.bd-creator-hat-projekt .pz-bc-felder,.bd-creator-hat-projekt .pz-bc-schalter{display:none}.bd-creator-hat-projekt .bd-creator-projekt{margin-top:0}\n.bd-motive{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.bd-motive[hidden]{display:none}.bd-motive button{min-height:44px;padding:10px 14px;border:1px solid #9caac0;border-radius:8px;background:#fff;color:#1d2760;font:600 15px/1.2 Barlow,system-ui,sans-serif;cursor:pointer}.bd-motive button[aria-pressed=\"true\"]{border-color:#1d2760;box-shadow:inset 0 -3px #e8741f}.bd-motive button:focus-visible{outline:3px solid #e8741f;outline-offset:3px}.bd-motive button:disabled{opacity:.65;cursor:wait}\n\n.bd-bb-farben button::before{content:\"\";display:inline-block;width:.75em;height:.75em;margin-inline-end:.5em;border-radius:50%;background:#e8741f;box-shadow:inset 0 0 0 1px #0002}\n.bd-bb-farben [data-bb-farbe=\"rosa\"]::before{background:#ca0f86}\n.bd-bb-farben [aria-disabled=\"true\"]{cursor:wait}\n";document.head.appendChild(s);})();
/* Personal presentation links, functional snapshots and voluntary later-use statistics.
   No third-party analytics, coordinates, device IDs, automatic mail or guessed probability. */
(function(root){
  'use strict';
  const FIELDS=['firma','anrede','ansprech','email','adresse','strasse','plz','ort','ustid','web','telefon'];
  const SCENES=['start','worum','verb','antrieb','buehne','groesse','platz','extras','bon','ja'];
  const ACTIONS=['sicht','weiter','zurueck','auswahl','preis','3d','angebot','vertrag','info','scroll'];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const str=(v,n=200)=>String(v==null?'':v).replace(/[\u0000-\u001f]/g,' ').slice(0,n);
  const tokenOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{20,128}$/.test(s);
