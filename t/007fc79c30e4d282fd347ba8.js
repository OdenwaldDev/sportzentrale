          return;
        }
        if(!passt(daten))throw Error('Antwort offen');
      }
      if(!aktuell()||fiJugend())return;
      daten=fiEigeneTermine(teilnahme,w);
      feedback.textContent=art==='athletik'&&daten[art].stand==='warteliste'?'':('Gespeichert. '+fiAntwortText(daten[art],art));
    }catch{
      if(aktuell()&&!fiJugend()){
        feedback.textContent='Antwort nicht bestätigt. Bitte prüfe deine Auswahl erneut.';
        if(leseFehler){
          // Bis zur Rücklese ist weder der alte Platz noch die neue Antwort sicher.
          daten={...daten,[art]:{...daten[art],dabei:null,slot:null,stand:'offen',fehlt:true,rang:null,verstanden:false}};
          const b=document.createElement('button');
          b.type='button';
          b.className='btn ghost';
          b.dataset.fiPruefen='';
          b.textContent='Antwort prüfen';
          b.onclick=()=>{if(b.isConnected&&pruefen===b)void senden(art,dabei,slot,fokus,true);};
          pruefen=b;
          beiNetz=()=>{
            if(!document.hidden&&navigator.onLine!==false&&aktuell()&&!fiJugend()&&pruefen===b&&b.isConnected&&!speichert)
              void senden(art,dabei,slot,fokus,true);
          };
          window.addEventListener('online',beiNetz);
          document.addEventListener('visibilitychange',beiNetz);
          feedback.after(b);
        }
      }
    }finally{
      speichert=false;
      if(aktuell()&&!fiJugend()){FI.am=0;zeichnen(fokus);pruefen?.focus();}
    }
  }
  box.onclick=ev=>{
    const apple=ev.target.closest('[data-fi-apple]');
    if(apple){
      if(apple.disabled||!aktuell()||fiJugend()||!fiKalender(daten.athletik))return;
      const panel=apple.closest('.fi-kalender'),status=panel.querySelector('[role=status]');
      apple.disabled=true;
      void (async()=>{
        try{
          const result=await fiAppleKalender().openCourse({start:Date.parse(daten.athletik.beginn)/1000});
          if(aktuell()&&apple.isConnected)status.textContent=result?.saved?'Im Kalender gespeichert.':'Dauer vorgeschlagen · 60 Min.';
        }catch(_){
          if(aktuell()&&apple.isConnected){
            status.textContent='Apple Kalender ist gerade nicht verfügbar.';
            panel.querySelector('details').open=true;
          }
        }finally{apple.disabled=false}
      })();
      return;
    }
    if(ev.target.closest('[data-fi-ics]')){
      const k=aktuell()&&fiKalender(daten.athletik);if(!k)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([k.ics],{type:'text/calendar;charset=utf-8'}));
      link.download='Fit-Inn-Athletik.ics';document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);return;
    }
    const s=ev.target.closest('[data-fi-slot]'); if(s&&!s.disabled)return senden('einweisung',!['selbst','nein'].includes(s.dataset.fiSlot),s.dataset.fiSlot,s.dataset.fiSlot);
    const b=ev.target.closest('[data-fi-wert]'); if(!b||b.disabled)return;
    const [art,i]=b.dataset.fiWert.split(':'); senden(art,i==='0',null,b.dataset.fiWert);
  };
  zeichnen();
  if(!pushAn)fiPushSchritt(pbox,()=>{if(aktuell()){pushAn=true;pbox.replaceChildren();zeichnen()}});
  M.querySelector('[data-fi-schluss]').onclick=()=>{closeOverlay();fiKarten(true);};
}
function fiUmfrageAnstossen(d){
  clearTimeout(fiWahlTimer);
  const t=d.teilnahme,w=fiEigeneTermine(t,d.terminwahl);
  if(!t||!fiOffeneAntworten(w))return;
  const owner=SVU?.id,key=[owner,t.id,d.versand_ok,w?.einweisung?.beginn,w?.athletik?.beginn].join(':'), ende=Date.now()+120000;
  function zeigen(){
    if(!owner||owner!==SVU?.id||owner!==FI.owner||fiJugend()||fiWahlGesehen.has(key)||FI.d!==d||document.visibilityState!=='visible'||!document.querySelector('#panel-home.active'))return;
    if(!document.querySelector('#gate.done')||document.querySelector('#overlay.open, #gw, #w94, .i1-blatt.auf')){
      if(Date.now()<ende)fiWahlTimer=setTimeout(zeigen,900);
      return;
    }
    fiWahlGesehen.add(key);fiUmfrage(d);
  }
  fiWahlTimer=setTimeout(zeigen,650);
}
function fiKarteSpieler(home, d){
  let k = document.getElementById('fiHome'); const t = d && d.teilnahme;
  const eigene=fiEigeneTermine(t,d?.terminwahl);
  const wahl=eigene&&Object.values(eigene).some(e=>e.offen)&&t&&['spieler','verein','aktiv'].includes(t.status);
  const zeigen = d && d.offen && d.darf && (wahl || !t || ['spieler', 'verein'].includes(t.status) || (t.status === 'aktiv' && (fiPlanDa() || Date.now() - new Date(t.fitinn_am || 0) < 21 * 864e5))
    || (['abgelehnt', 'zurueck'].includes(t.status) && Date.now() - new Date(t.spieler_am || 0) < 7 * 864e5));
  if(!zeigen){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiHome'; k.className = 'card fi-karte'; k.setAttribute('aria-label', 'Fit-Inn'); home.appendChild(k); }
  const st = t && fiTeilnahmeStand(t);
  const grp = t && !fiEingewiesen(t) && !d.wahl_im_verein && t.gruppe && fiTerminAn(d) && ['spieler', 'verein'].includes(t.status);
  const html = !t || ['zurueck'].includes(t.status)
    ? `<div class="fi-kopf"><span class="fi-tag">Gesundheitspartner</span><h3>Kostenlos im Fit-Inn trainieren</h3></div>
       <p>Geräte, Kurse und Getränke im Fit-Inn, den Beitrag zahlt der Verein. Hol dir deine Mitgliedschaft, einmal unterschreiben, fertig.</p>
       ${fiTerminAn(d) ? `<p class="fi-hl">Erster Termin: ${fiE(d.termin.kurz || '')}</p>` : ''}
       <div class="btnrow"><button type="button" class="btn" data-fi-an>Jetzt anmelden</button></div>`
    : `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${fiE(grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h3></div>
       ${grp ? `<p class="fi-hl">${fiE(d.termin.kurz || '')}</p>` : st[1] ? `<p>${fiE(st[1])}</p>` : ''}${t.status === 'abgelehnt' && t.grund ? `<p>${fiE(t.grund)}</p>` : ''}${t.status === 'abgelehnt' ? fiSperreHtml(d) : ''}
       ${t.status === 'aktiv' && fiPlanDa() ? fiPlanKurz() : fiSchritte(t.status,fiEingewiesen(t))}<div class="btnrow">${t.status === 'aktiv' && fiPlanDa() ? '<button type="button" class="btn" data-fi-plan>Trainingsplan</button>' : ''}<button type="button" class="btn${t.status === 'verein' && !fiEingewiesen(t) && !grp ? '' : ' ghost'}" data-fi-st>${t.status === 'verein' && !fiEingewiesen(t) && !grp ? 'Termin ausmachen' : 'Details'}</button></div>`;
  const fehlt=fiOffeneAntworten(eigene);
  const einweisung=eigene?.einweisung?.fehlt;
  const beginn=eigene?.[einweisung?'einweisung':'athletik']?.beginn;
  const letzter=(einweisung?'die Einweisung':'den Athletikkurs')+(beginn?' am '+new Date(beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'}):'');
  const aufforderung=fehlt===2?'Sag uns kurz, ob du zur Einweisung und zum Athletikkurs kommst.':fehlt===1?'Für '+letzter+' fehlt noch deine Antwort.':'';
  const kurs=fiEingewiesen(t)&&eigene?.athletik?.offen?eigene.athletik:null;
  const anzeige0=wahl?'<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>'+(kurs?'Dein Athletikkurs':fehlt?'Deine Termine fehlen noch':t.status==='spieler'?'Deine Termine stehen':'Dein Verein hat zugestimmt.')+'</h3></div><p>'+fiE(kurs?fiZeitAnzeige(kurs)+' · '+fiAntwortText(kurs,'athletik'):aufforderung || fiVersand(d))+'</p><div class="btnrow"><button class="btn" type="button" data-fi-termine>'+(fehlt?'Jetzt antworten':'Meine Termine')+'</button>'+(t.status==='aktiv'&&fiPlanDa()?'<button class="btn ghost" type="button" data-fi-plan>Trainingsplan</button>':'')+'<button class="btn ghost" type="button" data-fi-st>Mitgliedschaft</button></div>':html;
  /* 502: Ohne Einweisung läuft der Zugang nach drei Erinnerungen aus. Die Frist kommt vom Server (fitinn_einweisung_frist). */
  const frist=t&&t.status==='verein'&&!fiEingewiesen(t)&&FI.frist?new Date(FI.frist+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const anzeige=frist?anzeige0.replace('</div>','</div><p class="fi-achtung" role="alert"><b>Achtung:</b> Ohne Einweisung bis zum '+fiE(frist)+' wird deine Fit-Inn Mitgliedschaft widerrufen. Mach jetzt deinen Termin aus.</p>'):anzeige0;
  if(k.dataset.h !== anzeige){ k.dataset.h = anzeige; k.innerHTML = anzeige;
    const w=k.querySelector('[data-fi-termine]');if(w)w.onclick=async()=>{const owner=SVU?.id,aktuell=await fiLaden(true);if(!owner||owner!==SVU?.id||owner!==FI.owner||fiJugend()||!w.isConnected)return;if(aktuell?.terminwahl)fiUmfrage(aktuell);else fiStatus();};
    const a = k.querySelector('[data-fi-an]'); if(a) a.onclick = () => fiAnmelden();
    const s = k.querySelector('[data-fi-st]'); if(s) s.onclick = () => fiStatus();
    const pb = k.querySelector('[data-fi-plan]'); if(pb) pb.onclick = () => fiPlanBlatt(); }
  if(wahl)fiUmfrageAnstossen(d);
}
function fiSchritte(st,eingewiesen=false){
  const n = { spieler: 1, verein: eingewiesen?3:2, aktiv: 4 }[st]; if(!n) return '';
  return `<ol class="fi-weg" aria-label="Stand">${['Du', 'Verein', 'Einweisung', 'Los'].map((x, i) => `<li class="${i < n ? 'ok' : ''}">${x}</li>`).join('')}</ol>`;
}
function fiKarteLeit(home, d){
  let k = document.getElementById('fiLeit');
  if(!(d && d.unterzeichner && d.offen)){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiLeit'; k.className = 'card fi-karte fi-leit'; k.setAttribute('aria-label', 'Fit-Inn Anmeldungen'); home.appendChild(k); }
  const n = +d.offene_gegen || 0;
  const html = `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${n ? (n === 1 ? 'Eine Anmeldung wartet auf dich' : n + ' Anmeldungen warten auf dich') : 'Anmeldungen der Spieler'}</h3></div>
    <p>${n ? 'Bitte für die Fußballabteilung gegenzeichnen. Danach geht die Anmeldung von selbst an das Fit-Inn.' : 'Wer sich angemeldet hat, wer wartet und wer schon trainiert.'}</p>
    ${d.termin && d.termin_zahl != null ? `<p class="fi-hl">${fiE(d.termin.kurz || 'Gruppentermin')}: ${+d.termin_zahl} ${+d.termin_zahl === 1 ? 'Spieler' : 'Spieler'} gemeldet${d.termin.status === 'fix' ? ', Termin steht' : d.termin.status === 'abgesagt' ? ', abgesagt' : ''}</p>` : ''}
    <div class="btnrow"><button type="button" class="btn${n ? '' : ' ghost'}" data-fi-liste>${n ? 'Gegenzeichnen' : 'Übersicht'}</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; k.querySelector('[data-fi-liste]').onclick = () => fiListe(); }
  if(!n && !(FI.l && FI.l.length) && !(d.termin && +d.termin_zahl)) { k.remove(); }
}
async function fiKarten(neu){
  if(window.SVBC?.fitinnDirekt)return;
  const home = document.getElementById('panel-home'); if(!home) return;
  const owner=SVU?.id;
  const d = await fiLaden(neu); if(owner!==SVU?.id||d!==FI.d)return;
  if(!d || !d.ok){ ['fiHome', 'fiLeit'].forEach(i => { const x = document.getElementById(i); if(x) x.remove(); }); return; }
  if(typeof fwWiederStart==='function')fwWiederStart(owner,d);
  if(d.unterzeichner && !FI.l){
    let list=[];
    try{const {data}=await fiSb().rpc('fitinn_liste');list=data?.liste||[]}catch{}
    if(owner!==SVU?.id||d!==FI.d)return;
    FI.l=list;
  }
  if(d.teilnahme&&d.teilnahme.status==='verein'&&!fiEingewiesen(d.teilnahme)){
    if(FI.fristVon!==d){ let frist=null;
      try{const {data}=await fiSb().rpc('fitinn_einweisung_frist');frist=data||null;}catch{}
      if(owner!==SVU?.id||d!==FI.d||fiJugend())return;
      FI.fristVon=d;FI.frist=frist;
     }
  }else FI.frist=null;
  if(owner!==SVU?.id||d!==FI.d)return;
  fiKarteSpieler(home, d); fiKarteLeit(home, d);
  if(typeof hzOrdnen==='function')hzOrdnen();
}
function fiSicht(){ try{ for(const s of Object.keys(HZ_SICHT)){ const a = HZ_SICHT[s].a; if(Array.isArray(a)){ if(!a.includes('fiLeit')) a.unshift('fiLeit'); if(!a.includes('fiHome')) a.push('fiHome'); } } }catch(e){} }
fiSicht();
if(typeof renderHome === 'function'){ const _rh151 = renderHome; renderHome = function(){ const r = _rh151.apply(this, arguments); try{ fiKarten(false); }catch(e){} return r; }; }

/* ---------- Text der Vereinbarung (Bausteine wie 298) ---------- */
function fiText(box, text){
  const bl = (text && text.bloecke) || [];
  for(const b of bl){ const s = document.createElement('section'); s.className = 'fi-block'; const h = document.createElement('h4');
    if(b.nr){ const x = document.createElement('b'); x.textContent = b.nr + ' '; h.appendChild(x); } h.appendChild(document.createTextNode(b.titel || '')); s.appendChild(h);
    for(const a of (b.absaetze || [])){ const p = document.createElement('div'); p.className = 'fi-abs';
      if(a.n){ const n = document.createElement('span'); n.className = 'fi-n'; n.textContent = a.n; p.appendChild(n); }
      const w = document.createElement('div'); if(a.t != null){ const t = document.createElement('p'); t.textContent = (a.b ? a.b + ' ' : '') + a.t; w.appendChild(t); }
      if(a.liste){ const ul = document.createElement('ul'); for(const x of a.liste){ const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); } w.appendChild(ul); }
      p.appendChild(w); s.appendChild(p); }
    box.appendChild(s); }
}
/* ---------- Unterschriftsfeld ---------- */
function fiFeld(cv, wenn){
  const r = cv.getBoundingClientRect(), dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#0f1a44';
  const F = { leer: true, zieht: false, last: null };
  const p = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.onpointerdown = e => { F.zieht = true; F.last = p(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} cx.beginPath(); cx.arc(F.last.x, F.last.y, 1.2, 0, 7); cx.fillStyle = '#0f1a44'; cx.fill(); F.leer = false; wenn(); e.preventDefault(); };
  cv.onpointermove = e => { if(!F.zieht) return; const q = p(e); cx.beginPath(); cx.moveTo(F.last.x, F.last.y); cx.lineTo(q.x, q.y); cx.stroke(); F.last = q; e.preventDefault(); };
  cv.onpointerup = cv.onpointercancel = () => { F.zieht = false; };
  F.weg = () => { cx.clearRect(0, 0, cv.width, cv.height); F.leer = true; wenn(); };
  F.png = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0); return c.toDataURL('image/png'); };
  return F;
}
const fiFeldHtml = id => `<div class="fi-feld"><canvas id="${id}" aria-label="Feld für deine Unterschrift"></canvas><i></i><em>Hier mit dem Finger unterschreiben</em></div>`;

/* ---------- Spieler: anmelden in Schritten (0.99.228) ----------
   Albert, 09.12.2026: Vor dem Unterschreiben muss klar sein, was der Spieler bekommt (Basismitgliedschaft, Kurse, Getränke), was er mitbringt
   (Handtuch, Trinkflasche), welche Zusatzpakete es gibt (zahlt er selbst, dafür Bankverbindung) und ob er zum ersten Gruppentermin kommt. */
const fiIbanOk = v => { const x = String(v || '').replace(/\s/g, '').toUpperCase(); if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(x)) return false;
  const r = (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55)); let m = 0; for(const ch of r) m = (m * 10 + +ch) % 97; return m === 1; };
const fiBankHtml = (pre, titel) => `<div class="fi-bank" id="${pre}Bank"><h4>${fiE(titel || 'Bankverbindung für die Zusatzpakete')}</h4>
  <p class="note small">Zusatzpakete zahlst du selbst, das Fit-Inn bucht sie von deinem Konto ab. Die Bankverbindung sieht nur das Fit-Inn, nicht der Verein.</p>
  <label>Kontoinhaber<input id="${pre}Inh" maxlength="80" autocomplete="name"></label>
  <label>IBAN<input id="${pre}Iban" maxlength="42" autocomplete="off" inputmode="text" placeholder="DE00 0000 0000 0000 0000 00"></label>
  <label class="fi-hak"><input type="checkbox" id="${pre}BankZu"><span>Das Fit-Inn darf meine Zusatzpakete von diesem Konto abbuchen. Das Lastschriftmandat bekomme ich direkt vom Fit-Inn.</span></label></div>`;
const fiBankWert = (M, pre) => ({ inhaber: (M.querySelector('#' + pre + 'Inh').value || '').trim(), iban: (M.querySelector('#' + pre + 'Iban').value || '').trim(), zustimmung: M.querySelector('#' + pre + 'BankZu').checked });
const fiBankFehler = b => b.inhaber.length < 3 ? 'Bitte den Kontoinhaber eintragen.' : !fiIbanOk(b.iban) ? 'Die IBAN stimmt nicht. Bitte noch einmal prüfen.' : !b.zustimmung ? 'Bitte bestätige die Abbuchung durch das Fit-Inn.' : '';
function fiLeistHtml(d){
  const l = Array.isArray(d.leistungen) ? d.leistungen : [], m = Array.isArray(d.mitbringen) ? d.mitbringen : [];
  return `<ul class="fi-leist">${l.map(x => `<li>${fiE(x)}</li>`).join('')}</ul><p class="fi-zahlt">Das zahlt alles der Verein. Für dich kostenlos.</p>
    ${m.length ? `<div class="fi-mit"><b>Bring selbst mit</b><span>${fiE(m.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></div>` : ''}`;
}
/* ---------- Zusagen vor der Unterschrift (0.99.237, 304) ----------
   Albert, 10.12.2026: Vor der Unterschrift abhaken: Daten gehen ans Fit-Inn, regelmäßig hingehen (der Verein zahlt dafür), und wer die Sauna
   nicht gebucht hat, nutzt den Saunabereich auf keinen Fall (Tarif auf Vertrauensbasis, sonst ist die ganze Kooperation in Gefahr).
   Die Punkte und ihre Erklärungen kommen vom Server (fitinn_stand.zusagen), abgehakt wird je Punkt, geprüft wird auch am Server. */
const fiZusPunkte = (d, gebucht) => ((d && d.zusagen && d.zusagen.punkte) || []).filter(z => !z.nur_ohne || !(gebucht || []).includes(z.nur_ohne));
const fiZusHtml = (punkte, an) => `<div class="fi-zus">${punkte.map(z => `<div class="fi-zu">${z.titel ? `<div class="fi-zuk"><b>${fiE(z.titel)}</b><span class="fi-zust" aria-hidden="true"></span></div>` : ''}<label class="fi-hak"><input type="checkbox" data-fi-zu="${fiE(z.key)}"${an && an.has(z.key) ? ' checked' : ''}><span>${fiE(z.text)}</span></label>
  <details class="fi-info"><summary><i class="fi-i" aria-hidden="true">i</i><span>${fiE(z.frage || 'Mehr dazu')}</span></summary><div class="fi-infot">${(z.info || []).map(x => `<p>${fiE(x)}</p>`).join('')}</div></details></div>`).join('')}</div>`;
// Anschrift prüfen, bevor sie zum Server geht (Server verlangt „12345 Ort“). Jeder Wohnort ist erlaubt.
function fiAdresseFehler(str, plz, ort){
  if(String(str||'').trim().length < 4) return 'Bitte trag deine Straße und Hausnummer ein.';
  if(!/^\d{5}$/.test(String(plz||'').trim())) return 'Bitte trag deine Postleitzahl mit fünf Ziffern ein.';
  if(String(ort||'').trim().length < 2) return 'Bitte trag deinen Wohnort ein.';
  return '';
}
function fiKursHeute(d,now=Date.now()){
  const e=d?.terminwahl?.athletik,start=Date.parse(e?.beginn);
  return !!(d?.ok&&d.darf&&['verein','aktiv'].includes(d.teilnahme?.status)&&
    e?.stand==='platz'&&e.dabei===true&&['fix','geplant'].includes(e.status)&&
    Number.isFinite(start)&&d.offen!==false&&e.verstanden!==false&&now>=start-1800000&&now<start+7200000);
}
async function fiAnmelden(neuerAntrag=false,kurs=false){
  const kursOwner=typeof SVU!=='undefined'&&SVU?.id;
  const d = await fiLaden(true);
  if(!d?.ok||!kursOwner||kursOwner!==SVU?.id||fiJugend()||FI.d!==d)return;
  if(d.teilnahme?.status==='abgelehnt'&&!neuerAntrag)return fiAbsageLesen(d);
  if(d.teilnahme?.status==='abgelehnt'&&fiWiederAb(d))return svModal('<div class="fi-blatt"><p class="fi-auge">Fit-Inn</p><h2>Noch etwas Geduld</h2>'+fiSperreHtml(d)+'</div>');
  if(!d.offen) return svModal(`<h2>Fit-Inn</h2><p class="note">Die Anmeldung ist noch nicht offen. Du bekommst Bescheid, sobald es losgeht.</p>`);
  if(!d.darf) return svModal(`<h2>Fit-Inn</h2><p class="note">Teilnehmen können die Spieler der Ersten und Zweiten. Dein Konto ist keinem Spieler zugeordnet. Bitte melde dich bei der Abteilung.</p>`);
  if(d.teilnahme && ['spieler', 'verein', 'aktiv'].includes(d.teilnahme.status)){
    if(kurs&&fiKursHeute(d)&&typeof fwKursDirekt==='function'&&fwKursDirekt(kursOwner,d))return;
    if(kurs&&d.terminwahl?.athletik)return fiUmfrage(d,'Deine Termine');
    return fiStatus();
  }
  const v = d.vorschlag || {}, pk = Array.isArray(d.pakete) ? d.pakete : [], tm = !fiEingewiesen(d.teilnahme) && !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const zus = fiZusPunkte(d, []), zuOk = new Set();
  const schritte = ['leist'].concat(fiPushPflicht() ? ['push'] : [], pk.length ? ['pakete'] : [], tm ? ['termin'] : [], zus.length ? ['zusagen'] : [], ['unterschrift']);
  const NAMEN = { push: 'Mitteilungen', leist: 'Das bekommst du', pakete: 'Zusatzpakete', termin: 'Erster Termin', zusagen: 'Zusagen', unterschrift: 'Unterschreiben' };
  const M = fiDialog(`<div class="fi-blatt fi-onb"><header class="fi-studio"><p class="fi-auge">Fit-Inn</p><h2>Deine Anmeldung</h2></header>
    <div class="fi-stand"><small role="status"></small><progress max="${schritte.length}" value="1" aria-label="Anmeldefortschritt"></progress></div>
    <ol class="fi-pfad" aria-label="Schritte">${schritte.map((x, i) => `<li data-fi-pf="${i}">${fiE(NAMEN[x])}</li>`).join('')}</ol>
    <section class="fi-schritt" data-fi-s="leist"><h3>Das bekommst du</h3>${fiLeistHtml(d)}
      <div class="fi-ablauf"><b>So läuft es</b><ol><li>Du unterschreibst hier in der App.</li><li>Die Fußballabteilung zeichnet gegen.</li><li>${d.wahl_im_verein ? 'Du wählst deine Termine in der App' : 'Du machst deinen Termin zur Einweisung beim Fit-Inn aus'}${tm ? ' oder kommst zum Gruppentermin' : ''}.</li><li>Nach der Einweisung zeichnet das Fit-Inn gegen, dann geht es los.</li></ol></div></section>
    <section class="fi-schritt" data-fi-s="push" hidden><h3>Mitteilungen erlauben</h3><div id="fiPushA"></div></section>
    ${pk.length ? `<section class="fi-schritt" data-fi-s="pakete" hidden><h3>Zusatzpakete</h3><p class="note">Freiwillig und auf deine Kosten, direkt mit dem Fit-Inn. Kannst du auch später jederzeit in der App dazubuchen.</p>
      <div class="fi-pks">${pk.map(p => `<label class="fi-pk"><input type="checkbox" data-fi-pk="${fiE(p.key)}"><span><b>${fiE(p.titel)}</b><em>${fiE(p.preis || '')}</em><small>${fiE(p.text || '')}</small></span></label>`).join('')}</div>
      <div id="fiBankWrap" hidden>${fiBankHtml('fiA')}</div></section>` : ''}
    ${tm ? `<section class="fi-schritt" data-fi-s="termin" hidden><h3>Dein erster Termin</h3>
      <div class="fi-termin"><b>${fiE(tm.titel || 'Einweisung in der Gruppe')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}</div>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="1"><span><b>Ja, ich bin dabei</b><small>Einweisung zusammen mit den anderen, danach direkt der erste Kurs.</small></span></label>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="0"><span><b>Nein, ich mache selbst einen Termin aus</b><small>Telefon, Mail und eine fertige Nachricht bekommst du nach der Unterschrift vom Verein.</small></span></label>
      <p class="note small">${tm.status === 'fix' ? 'Der Termin steht.' : 'Der Gruppentermin findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</p></section>` : ''}
    ${zus.length ? `<section class="fi-schritt" data-fi-s="zusagen" hidden><h3>Deine Zusagen</h3>
      <p class="note">Der Verein zahlt dein Training. Dafür sind diese Punkte verbindlich. Bitte lies die Hinweise und hake jeden Punkt an, erst dann geht es zur Unterschrift.</p>
      <div id="fiZusBox"></div></section>` : ''}
    <section class="fi-schritt" data-fi-s="unterschrift" hidden><h3>Angaben und Unterschrift</h3>
      <details class="fi-doc"><summary>${fiE(d.titel || 'Teilnahmevereinbarung')} lesen</summary><div id="fiText" class="fi-text"></div></details>
      <div class="fi-form">
      <div class="fi-zwei"><label>Vorname<input id="fiVor" maxlength="60" autocomplete="given-name" value="${fiE(v.vorname || '')}"></label><label>Nachname<input id="fiNach" maxlength="60" autocomplete="family-name" value="${fiE(v.nachname || '')}"></label></div>
      <label>Geburtsdatum<input id="fiGeb" type="date" value="${fiE(v.geburtsdatum || '')}"></label>
      <label>Straße und Hausnummer<input id="fiStr" maxlength="100" autocomplete="street-address"></label>
      <div class="fi-plzort"><label>PLZ<input id="fiPlz" maxlength="5" inputmode="numeric" autocomplete="postal-code"></label><label>Wohnort<input id="fiWohnort" maxlength="70" autocomplete="address-level2" autocapitalize="words"></label></div>
      <div class="fi-zwei"><label>Handy<input id="fiMob" type="tel" maxlength="40" autocomplete="tel"></label><label>E-Mail<input id="fiMail" type="email" maxlength="120" autocomplete="email" value="${fiE(v.email || '')}"></label></div>
      <p class="note small">${v.mannschaft === 'f' ? 'Dabei als ' + fiE(v.funktion || 'Seniorenleitung') : 'Mannschaft: ' + (v.mannschaft === '2' ? '2. Mannschaft' : '1. Mannschaft')}. Deine Angaben gehen nur an die Fußballabteilung und an das Fit-Inn.</p>
      <div id="fiWahl" class="fi-wahlzeile"></div>
      <label>Ort der Unterschrift<input id="fiOrt" maxlength="80" value="Mörlenbach"></label>
      <label class="fi-hak"><input type="checkbox" id="fiZu"><span>Ich habe die Teilnahmevereinbarung gelesen und schließe sie so ab.</span></label>
      ${fiFeldHtml('fiC')}
      <div class="btnrow"><button type="button" class="btn ghost" id="fiWeg">Löschen</button><button type="button" class="btn" id="fiLos" disabled>Unterschreiben und anmelden</button></div></div></section>
    <p class="fi-msg" id="fiMsg" role="alert"></p>
    <div class="btnrow fi-nav"><button type="button" class="btn ghost" id="fiZur" hidden>Zurück</button><button type="button" class="btn" id="fiWeiter">Weiter</button></div></div>`);
  fiText(M.querySelector('#fiText'), d.text);
  let F = null, i = 0, pushOk = !fiPushPflicht(); const msg = t => { M.querySelector('#fiMsg').textContent = t || ''; };
  const gewaehlt = () => [...M.querySelectorAll('[data-fi-pk]:checked')].map(x => x.dataset.fiPk);
  const gruppe = () => { const r = M.querySelector('input[name=fiGr]:checked'); return r ? r.value === '1' : null; };
  const pruefen = () => { M.querySelector('#fiLos').disabled = !F || F.leer || !M.querySelector('#fiZu').checked; };
  M.querySelectorAll('[data-fi-pk]').forEach(x => x.onchange = () => { M.querySelector('#fiBankWrap').hidden = !gewaehlt().length; });
  const zusJetzt = () => fiZusPunkte(d, gewaehlt());
  const zusZeigen = () => { const box = M.querySelector('#fiZusBox'); if(!box) return; const pu = zusJetzt(); for(const k of [...zuOk]) if(!pu.some(z => z.key === k)) zuOk.delete(k);
    box.innerHTML = fiZusHtml(pu, zuOk); box.querySelectorAll('[data-fi-zu]').forEach(x => x.onchange = () => { x.checked ? zuOk.add(x.dataset.fiZu) : zuOk.delete(x.dataset.fiZu); msg(''); }); };
  const fehler = s => { if(s === 'push' && !pushOk) return 'Bitte erlaube zuerst die Mitteilungen.'; if(s === 'pakete' && gewaehlt().length) return fiBankFehler(fiBankWert(M, 'fiA')); if(s === 'termin' && gruppe() === null) return 'Bitte wähle, ob du beim Gruppentermin dabei bist.';
    if(s === 'zusagen' && zusJetzt().some(z => !zuOk.has(z.key))) return 'Bitte bestätige alle Punkte. Was dahinter steckt, steht jeweils unter dem Punkt.'; return ''; };
  const zeige = n => { i = n;
    M.querySelector('.fi-stand small').textContent='Schritt '+(i+1)+' von '+schritte.length;
    M.querySelector('.fi-stand progress').value=i+1;
    M.querySelector('.fi-studio').hidden=i!==0;
    M.querySelectorAll('[data-fi-s]').forEach(x => x.hidden = x.dataset.fiS !== schritte[i]);
    M.querySelectorAll('[data-fi-pf]').forEach(x => { const k = +x.dataset.fiPf; x.className = k < i ? 'ok' : k === i ? 'an' : ''; });
    M.querySelector('#fiZur').hidden = i === 0; M.querySelector('#fiWeiter').hidden = schritte[i] === 'unterschrift'; msg('');
    if(schritte[i] === 'zusagen') zusZeigen();
    if(schritte[i] === 'push'){ const pb = M.querySelector('#fiPushA'); if(pushOk){ pb.innerHTML = '<p class="fi-hl">Mitteilungen sind an.</p>'; }
      else fiPushSchritt(pb,()=>{pushOk=true;pb.innerHTML='<p class="fi-hl">Mitteilungen sind an.</p>';msg('');});
    }
    if(schritte[i] === 'unterschrift'){
      const w = gewaehlt().map(k => (pk.find(p => p.key === k) || {}).titel).filter(Boolean), g = gruppe();
      M.querySelector('#fiWahl').innerHTML = `<span>Zusatzpakete: <b>${fiE(w.length ? w.join(', ') + ' (zahlst du selbst)' : 'keine')}</b></span>${tm ? `<span>Gruppentermin: <b>${g ? 'dabei' : 'nein, eigener Termin'}</b></span>` : ''}${zus.length ? `<span>Zusagen: <b>${zusJetzt().length} bestätigt</b></span>` : ''}`;
      if(!F){ F = fiFeld(M.querySelector('#fiC'), pruefen); M.querySelector('#fiWeg').onclick = () => F.weg(); }
    }
    try{ M.scrollTop = 0; M.querySelector('.fi-pfad').scrollIntoView({ block: 'nearest' }); const pf = M.querySelector('.fi-pfad'), an = pf.querySelector('li.an'); if(an) pf.scrollLeft = Math.max(0, an.offsetLeft - pf.offsetLeft - (pf.clientWidth - an.offsetWidth) / 2); }catch(e){} };
  M.querySelector('#fiWeiter').onclick = () => { const f = fehler(schritte[i]); if(f) return msg(f); zeige(i + 1); };
  M.querySelector('#fiZur').onclick = () => zeige(Math.max(0, i - 1));
  M.querySelector('#fiZu').onchange = pruefen;
  window.fiZuSchritt = n => zeige(n);
  zeige(0);
  M.querySelector('#fiLos').onclick = async () => {
    const b = M.querySelector('#fiLos'), w = id => (M.querySelector(id).value || '').trim();
    const af = fiAdresseFehler(w('#fiStr'), w('#fiPlz'), w('#fiWohnort')); if(af) return msg(af);
    b.disabled = true; b.textContent = 'Wird gespeichert …'; msg('');
    const pks = gewaehlt();
    try{ const { error } = await fiSb().rpc('fitinn_anmelden', { p: { vorname: w('#fiVor'), nachname: w('#fiNach'), geburtsdatum: w('#fiGeb'), strasse: w('#fiStr'), plz_ort: (w('#fiPlz') + ' ' + w('#fiWohnort')).trim(),
        mobil: w('#fiMob'), email: w('#fiMail'), ort: w('#fiOrt'), gelesen: true, fassung: d.sha, unterschrift: F.png(), pakete: pks, bank: pks.length ? fiBankWert(M, 'fiA') : null, gruppe: gruppe() === true,
        zusagen: zusJetzt().filter(z => zuOk.has(z.key)).map(z => z.key), zusagen_fassung: (d.zusagen && d.zusagen.fassung) || null } });
      if(error) throw error;
      const neu = await fiLaden(true); const g = gruppe();
      if(neu?.terminwahl && Object.values(neu.terminwahl).some(e => e.offen)){ fiUmfrage(neu, 'Danke, du bist angemeldet'); fiKarten(true); return; }
      fiDialog(`<div class="fi-blatt fi-danke"><h2>Danke, du bist angemeldet</h2><p>Jetzt zeichnet die Fußballabteilung gegen. ${d.wahl_im_verein ? 'Danach wählst du in der App, ob du zur Gruppeneinweisung und zum Athletiktraining kommst.' : g && tm ? 'Du bist für den Gruppentermin eingetragen: ' + fiE(tm.kurz || '') + '.' : 'Danach findest du hier Telefon, Mail und eine fertige Nachricht, um deinen Termin zur Einweisung auszumachen.'}</p>${fiSchritte('spieler')}
        ${(d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}.</span></p>` : ''}</div>`);
      fiKarten(true);
    }catch(e){ msg((e && e.message) || 'Das hat nicht geklappt. Bitte versuch es noch einmal.'); b.textContent = 'Unterschreiben und anmelden'; pruefen(); }
  };
}

/* ---------- Kontakt zum Fit-Inn mit fertiger Nachricht ---------- */
function fiVorlage(d, t){
  const a = (t && t.angaben) || {}, vn = a.vorname || '', nm = [a.vorname, a.nachname].filter(Boolean).join(' ');
  const betreff = `Terminanfrage Einweisung: ${nm} (SV/BSC Mörlenbach)`;
  const text = `Hallo liebes Fit-Inn-Team,\n\nich bin ${nm} aus der ${a.mannschaft || 'Mannschaft'} des SV/BSC Mörlenbach. Ich habe mich über die Fußballabteilung für die Trainingsmitgliedschaft bei euch angemeldet, der Verein hat schon unterschrieben.\n\nIch würde gern einen Termin für meine Einweisung ausmachen. Am besten passt es mir:\n\n\nGeburtsdatum: ${fiTag(a.geburtsdatum)}\nHandy: ${a.mobil || ''}\n\nViele Grüße\n${vn}`;
  return { betreff, text };
}
function fiKontaktHtml(d, t){
  const mail = d.mail || '', tel = d.telefon || '', v = fiVorlage(d, t), e = encodeURIComponent;
  return `<div class="fi-kbox"><b>Termin zur Einweisung ausmachen</b>
    <div class="fi-kwege">${tel ? `<a class="btn" href="tel:${fiE(tel.replace(/[^\d+]/g, ''))}">Anrufen: ${fiE(tel)}</a>` : ''}
      ${mail ? `<a class="btn ghost" href="mailto:${fiE(mail)}?subject=${e(v.betreff)}&body=${e(v.text)}">Mail schreiben</a>
      <a class="btn ghost" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${e(mail)}&su=${e(v.betreff)}&body=${e(v.text)}">In Gmail öffnen</a>` : ''}</div>
    ${mail ? `<p class="note small">Mail an <span class="fi-kontakt">${fiE(mail)}</span>. Die Nachricht ist schon vorbereitet, trag nur noch ein, wann es dir passt.</p>` : ''}
    <details class="fi-vorlage"><summary>Nachricht ansehen und kopieren</summary><pre id="fiVorl">${fiE('Betreff: ' + v.betreff + '\n\n' + v.text)}</pre><button type="button" class="btn ghost" id="fiKopie">Text kopieren</button></details>
    ${d.kontakt ? `<p class="note small">${fiE(d.kontakt)}</p>` : ''}</div>`;
}
function fiKopieBinden(M){ const k = M.querySelector('#fiKopie'); if(!k) return; k.onclick = async () => { const txt = M.querySelector('#fiVorl').textContent;
  try{ await navigator.clipboard.writeText(txt); k.textContent = 'Kopiert'; }catch(e){ const r = document.createRange(); r.selectNodeContents(M.querySelector('#fiVorl')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); k.textContent = 'Markiert, jetzt kopieren'; } }; }
function fiPaketeHtml(d, t){
  const kat = Array.isArray(d.pakete) ? d.pakete : []; if(!kat.length) return '';
  const st = k => { const x = (t.pakete || []).filter(p => p.key === k).pop(); return x && x.status === 'gebucht'; };
  return `<div class="fi-pkbox"><b>Zusatzpakete</b><p class="note small">Zahlst du selbst direkt an das Fit-Inn. Jederzeit dazubuchen oder abbestellen, das Fit-Inn bekommt Bescheid.</p>
    ${kat.map(p => `<div class="fi-pkz"><span><b>${fiE(p.titel)}</b><small>${fiE(p.preis || '')}</small></span>${st(p.key)
      ? `<span class="fi-st fi-aktiv">gebucht</span><button type="button" class="btn ghost" data-fi-ab="${fiE(p.key)}">Abbestellen</button>`
      : `<button type="button" class="btn ghost" data-fi-dazu="${fiE(p.key)}">Dazubuchen</button>`}</div>`).join('')}
    ${t.bank ? `<p class="note small">Konto: ${fiE(t.bank_inhaber || '')} ${fiE(t.bank)}</p>` : ''}</div>`;
}
async function fiPaket(key, an){
  const d = await fiLaden(true), t = d && d.teilnahme; if(!t) return;
  const p = (d.pakete || []).find(x => x.key === key) || { titel: key };
  if(an && !t.bank){
    const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} dazubuchen</h2><p>${fiE(p.preis || '')}. ${fiE(p.text || '')}</p>${fiBankHtml('fiP')}
      <p class="fi-msg" id="fiPMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiPZur">Zurück</button><button type="button" class="btn" id="fiPGo">Verbindlich dazubuchen</button></div></div>`);
    M.querySelector('#fiPZur').onclick = () => fiStatus();
    M.querySelector('#fiPGo').onclick = async () => { const bk = fiBankWert(M, 'fiP'), f = fiBankFehler(bk); if(f) return M.querySelector('#fiPMsg').textContent = f;
      try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: true, p_bank: bk }); if(error) throw error; FI.am = 0; fiStatus(); }catch(e){ M.querySelector('#fiPMsg').textContent = (e && e.message) || 'Hat nicht geklappt'; } };
    return;
  }
  try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: !!an, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
  catch(e){ svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Hat nicht geklappt')}</p>`); }
}
/* Was der Spieler zugesagt hat (zum Nachlesen) */
function fiZusStandHtml(d, t){
  const pu = (t.bestaetigt && t.bestaetigt.punkte) || {}, gebucht = (t.pakete || []).filter(p => p.status === 'gebucht').map(p => p.key);
  const L = fiZusPunkte(d, gebucht).filter(z => pu[z.key]); if(!L.length) return '';
  return `<details class="fi-doc fi-zusst"><summary>Deine Zusagen</summary><ul>${L.map(z => `<li>${fiE(z.text)}<small>bestätigt am ${fiTag(pu[z.key].am)}</small></li>`).join('')}</ul></details>`;
}
/* Zusatzpaket abbestellen, an dem eine Zusage hängt (Sauna): erst zusagen, den Bereich nicht mehr zu nutzen, dann abbestellen. */
async function fiAbMitZusage(key){
  const d = await fiLaden(true), p = ((d && d.pakete) || []).find(x => x.key === key) || { titel: key }, pu = fiZusPunkte(d, []).filter(z => z.nur_ohne === key);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} abbestellen</h2><p>Das Fit-Inn bekommt Bescheid. Ab dann gilt für dich:</p>${fiZusHtml(pu)}
    <p class="fi-msg" id="fiXMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiXZur">Zurück</button><button type="button" class="btn" id="fiXGo">${fiE(p.titel)} abbestellen</button></div></div>`);
  M.querySelector('#fiXZur').onclick = () => fiStatus();
  M.querySelector('#fiXGo').onclick = async () => { const m = M.querySelector('#fiXMsg'), b = M.querySelector('#fiXGo');
    if(pu.some(z => !M.querySelector('[data-fi-zu="' + z.key + '"]').checked)) return m.textContent = 'Bitte bestätige den Punkt.';
    b.disabled = true;
    try{ const r = await fiSb().rpc('fitinn_bestaetigen', { p_punkte: pu.map(z => z.key), p_fassung: d.zusagen.fassung }); if(r.error) throw r.error;
      const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: false, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
    catch(e){ b.disabled = false; m.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}
async function fiStatus(){
  const owner=SVU?.id,d=await fiLaden(true);
  if(!owner||owner!==SVU?.id||fiJugend()||d!==FI.d)return;
  const t = d && d.teilnahme; if(!t) return fiAnmelden();
  if(t.status==='abgelehnt')return fiAbsageLesen(d);
  const st = fiTeilnahmeStand(t) || ['', ''], laeuft = ['spieler', 'verein', 'aktiv'].includes(t.status), tm = !fiEingewiesen(t) && !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const wahl=fiEigeneTermine(t,d.terminwahl), einweisung=wahl?.einweisung;
  const gruppenwahl=einweisung&&einweisung.status!=='abgesagt'&&einweisung.offen;
  const grp = t.gruppe && tm && ['spieler', 'verein'].includes(t.status);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn</p><h2>${fiE(gruppenwahl && t.status==='verein' ? 'Mitgliedschaft bestätigt' : grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h2>${st[1] && !gruppenwahl && !(grp && t.status === 'verein') ? `<p>${fiE(st[1])}</p>` : ''}${fiSchritte(t.status,fiEingewiesen(t))}
    ${grp ? `<div class="fi-termin"><b>${fiE(tm.titel || 'Gruppentermin')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}<small>${tm.status === 'fix' ? 'Der Termin steht.' : 'Findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</small>
      <button type="button" class="btn ghost" id="fiGrNein">Doch nicht, ich mache selbst einen Termin aus</button></div>`
      : tm && ['spieler', 'verein'].includes(t.status) ? `<div class="fi-termin leise"><span>Gruppentermin: ${fiE(tm.kurz || '')}</span><button type="button" class="btn ghost" id="fiGrJa">Ich komme doch zum Gruppentermin</button></div>` : ''}
    ${wahl ? '<p>'+fiE(fiVersand(d))+'</p><button class="btn" type="button" data-fi-termine>'+(einweisung?'Einweisung und Athletiktraining':'Athletiktraining')+'</button>' : ''}
    ${t.status === 'verein' && !fiEingewiesen(t) && !grp && (!gruppenwahl||einweisung.dabei===false) ? fiKontaktHtml(d, t) : ''}
    ${t.status === 'aktiv' ? `<p class="fi-hl">Einweisung am ${fiTag(t.einweisung_am || t.fitinn_am)}. Viel Spaß beim Training!</p>` : ''}
    ${laeuft && fiPlanDa() ? '<div class="btnrow"><button type="button" class="btn ghost" data-fi-plan>Trainingsplan ansehen</button></div>' : ''}
    ${laeuft && (d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></p>` : ''}
    ${laeuft ? fiPaketeHtml(d, t) : ''}${laeuft ? fiZusStandHtml(d, t) : ''}
    <dl class="fi-dl"><div><dt>Du</dt><dd>${fiTag(t.spieler_am)}</dd></div><div><dt>Verein</dt><dd>${t.verein_am ? fiE(t.verein_name || '') + ', ' + fiTag(t.verein_am) : 'offen'}</dd></div><div><dt>Fit-Inn</dt><dd>${t.fitinn_am ? fiTag(t.fitinn_am) : 'offen'}</dd></div></dl>
    ${t.status === 'aktiv' && d.mail ? `<p class="note small">Fragen ans Fit-Inn: ${fiE(d.telefon || '')} · <span class="fi-kontakt">${fiE(d.mail)}</span></p>` : ''}
    ${t.ende_zum ? `<p class="note">Endet zum ${fiTag(t.ende_zum)}.</p>` : ''}${t.grund && t.status !== 'beendet' ? `<p class="note">${fiE(t.grund)}</p>` : ''}
    ${t.status === 'spieler' ? `<div class="btnrow"><button type="button" class="btn ghost" id="fiZurueck">Anmeldung zurückziehen</button></div>` : ''}
    ${t.status === 'abgelehnt' && fiWiederAb(d) ? fiSperreHtml(d) : ['abgelehnt', 'zurueck', 'beendet'].includes(t.status) && d.offen && d.darf ? `<div class="btnrow"><button type="button" class="btn" id="fiNeu">Neu anmelden</button></div>` : ''}</div>`);
  fiKopieBinden(M);
  const termine=M.querySelector('[data-fi-termine]');if(termine)termine.onclick=()=>fiUmfrage(d);
  const planB=M.querySelector('[data-fi-plan]');if(planB)planB.onclick=()=>fiPlanBlatt();
  M.querySelectorAll('[data-fi-dazu]').forEach(b => b.onclick = () => fiPaket(b.dataset.fiDazu, true));
  M.querySelectorAll('[data-fi-ab]').forEach(b => b.onclick = () => { if(fiZusPunkte(d, []).some(z => z.nur_ohne === b.dataset.fiAb)) return fiAbMitZusage(b.dataset.fiAb);
    if(b.dataset.sicher){ fiPaket(b.dataset.fiAb, false); } else { b.dataset.sicher = '1'; b.textContent = 'Wirklich abbestellen?'; } });
  const grSet = async ja => { try{ const { error } = await fiSb().rpc('fitinn_gruppe', { p_ja: ja }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }catch(e){ svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Hat nicht geklappt')}</p>`); } };
  const gn = M.querySelector('#fiGrNein'); if(gn) gn.onclick = () => grSet(false);
  const gj = M.querySelector('#fiGrJa'); if(gj) gj.onclick = () => grSet(true);
  const z = M.querySelector('#fiZurueck'); if(z) z.onclick = async () => { z.disabled = true; try{ const { error } = await fiSb().rpc('fitinn_zurueckziehen'); if(error) throw error; closeOverlay(); fiKarten(true); }catch(e){ z.disabled = false; z.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
  const n = M.querySelector('#fiNeu'); if(n) n.onclick = () => fiAnmelden();
}

/* ---------- Trainingsplan und „Heute trainiert“ (0.99.333, 378_fitinn_trainingsplan.sql) ---------- */
const fiPlanDa = () => !!(FI.p && FI.p.darf && FI.p.plan);
const fiMal = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);
function fiPlanStand(p){
  const teile = [];
  teile.push(p.woche ? 'Diese Woche: ' + fiMal(p.woche, 'Einheit', 'Einheiten') : 'Diese Woche noch keine Einheit');
  if(p.serie > 1) teile.push(p.serie + ' Wochen in Folge');
  return teile.join(' · ');
}
function fiPlanKurz(){ const p = FI.p; return `<p class="fi-plan-t"><b>${fiE(p.plan.titel)}${p.plan.von ? ' von ' + fiE(p.plan.von) : ''}</b><span>${fiE(fiPlanStand(p))}</span></p>`; }
function fiPlanHtml(pl){
  return (pl.abschnitte || []).map(a => `<section class="fi-pa"><h3>${fiE(a.titel || '')}</h3>${a.text ? `<p>${fiE(a.text)}</p>` : ''}
    ${(a.punkte || []).length ? `<ul>${a.punkte.map(x => `<li>${fiE(x)}</li>`).join('')}</ul>` : ''}
    ${(a.paare || []).length ? `<ol class="fi-paare">${a.paare.map(x => `<li><span>${fiE(x[0])}</span>${x[1] ? `<i>im Wechsel mit</i><span>${fiE(x[1])}</span>` : ''}</li>`).join('')}</ol>` : ''}</section>`).join('');
}
// Ein Trainingslink, zwei getrennte Quellen. Keine Studio-Mitgliedschaft für Jugendkonten abrufen.
async function fiJugendTraining(owner){
  if(typeof jkIstKind!=='function'||!jkIstKind()||typeof jkLaden!=='function'||typeof JK==='undefined')return;
  const aktuell=()=>owner===SVU?.id&&!window.__svbcOut&&jkIstKind()&&!document.getElementById('fwHub');
  const d=await jkLaden();
  if(!aktuell()||JK.uid!==owner||JK.d!==d||!d?.ok||!['a','b'].includes(d.mannschaft?.id))return;
  const home=document.getElementById('panel-home');
  if(!home)return;
  if(!home.classList.contains('active')&&typeof goTab==='function')goTab('home');
  if(!aktuell()||JK.uid!==owner||JK.d!==d)return;
  const karte=()=>home.querySelector('#jkHome .jk-bewegung');
  const passt=box=>box?.jkTrainingFuer?.(owner,d.mannschaft.id);
  if(!passt(karte())&&typeof jkKarte==='function')jkKarte();
  const box=karte();
  if(!passt(box)||home.querySelector('[data-j696][open]'))return;
  if(box.open&&box.querySelector('.jk-lauf[open]:not([hidden])'))return;
  box.open=true;
  const ziel=box.querySelector('.jk-einstieg');
  ziel?.focus({preventScroll:true});ziel?.scrollIntoView({block:'start'});
}
async function fiPlanDirekt(){
  const owner=SVU?.id;
  if(!owner||document.getElementById('fwHub')||window.__svbcOut)return;
  if(fiJugend())return fiJugendTraining(owner);
  const d=await fiLaden(true);
  if(owner!==SVU?.id||owner!==FI.owner||FI.d!==d||document.getElementById('fwHub'))return;
  if(!d?.ok||!d.darf||d.teilnahme?.status!=='aktiv'||!fiPlanDa()){
    return svModal('<h2>Fit-Inn</h2><p>Kein Trainingsplan verfügbar. Prüfe deine Mitgliedschaft und die Verbindung.</p>');
  }
  if(typeof hzPartnerIntro==='function')hzPartnerIntro();
  if(typeof fwStart==='function'){
    const day=document.querySelector('#panel-home .hz-form');
    const mode=day?.trainingMode?.(owner);day?.clearDay?.();
    return fwStart(mode?{uid:owner,mode}:undefined,true);
  }
  return fiPlanBlatt();
}
async function fiPlanBlatt(){
  const owner=SVU?.id;
  if(!owner||fiJugend())return;
  if(FI.owner!==owner||!fiPlanDa())await fiLaden(true);
  if(SVU?.id!==owner||FI.owner!==owner)return;
  if(!fiPlanDa()) return svModal('<h2>Trainingsplan</h2><p class="note">Gerade ist kein Trainingsplan hinterlegt.</p>');
  const p = FI.p, pl = p.plan;
  const M = fiDialog(`<div class="fi-blatt fi-planb"><p class="fi-auge">Fit-Inn · Trainingsplan</p><h2>${fiE(pl.titel)}</h2>
    <p class="note">${pl.von ? 'Von ' + fiE(pl.von) : ''}${pl.am ? (pl.von ? ', ' : '') + 'Einheit vom ' + fiTag(pl.am) : ''}${pl.hinweis ? '. ' + fiE(pl.hinweis) : ''}</p>
    <div class="fi-zahl" id="fiPlanZ"><div><b>${p.woche}</b><span>diese Woche</span></div><div><b>${p.serie}</b><span>${p.serie === 1 ? 'Woche in Folge' : 'Wochen in Folge'}</span></div><div><b>${p.gesamt}</b><span>insgesamt</span></div></div>
    ${typeof fwStart==='function'?'<div class="btnrow"><button type="button" class="btn" id="fwEin">Training starten</button></div>':''}
    <div class="btnrow"><button type="button" class="btn${p.heute ? ' ghost' : ''}" id="fiHeute" aria-pressed="${!!p.heute}">${p.heute ? 'Heute eingetragen' : 'Heute trainiert'}</button>${!p.heute && !p.gestern ? '<button type="button" class="btn ghost" id="fiGestern">Gestern trainiert</button>' : ''}</div>
    ${p.team_woche ? `<p class="fi-hl">${fiE(fiMal(p.team_woche, 'Spieler hat', 'Spieler haben') + ' diese Woche schon eine Einheit eingetragen.')}</p>` : ''}<p class="fi-msg" id="fiPlanMsg" role="status" aria-live="polite"></p>
    ${fiPlanHtml(pl)}
    <p class="note small">Du trägst deine Einheiten selbst ein. Andere sehen nur, wie viele trainiert haben, keine Namen.</p></div>`);
  const setzen = async (an, gestern) => { try{ const { data, error } = await fiSb().rpc('fitinn_training_setzen', { p_an: an, p_gestern: !!gestern }); if(error) throw error;if(!current())return; FI.p = data; fiPlanBlatt(); const k = document.getElementById('fiHome'); if(k){ k.dataset.h = ''; } fiKarten(false); }
    catch(e){ const m = M.querySelector('#fiPlanMsg'); if(m) m.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
  const start=M.querySelector('#fwEin');
  const current=()=>M.isConnected&&!fiJugend()&&SVU?.id===owner&&FI.owner===owner&&FI.p===p;
  if(start)start.onclick=()=>{
    if(!current()||!start.isConnected||start.disabled||document.getElementById('fwHub'))return;
    start.disabled=true;
    if(typeof closeOverlay==='function')closeOverlay();
    return fiPlanDirekt();
  };
  const h = M.querySelector('#fiHeute');
  if(h&&start)h.classList.add('ghost');
  if(h)h.onclick=()=>current()&&h.isConnected&&setzen(!p.heute,false);
  const g = M.querySelector('#fiGestern'); if(g)g.onclick=()=>current()&&g.isConnected&&setzen(true,true);
}
window.fiPlanBlatt = fiPlanBlatt;

/* ---------- Verein: Übersicht, gegenzeichnen, ablehnen, abmelden ---------- */
const FI_ST_L = { spieler: 'wartet auf dich', verein: 'wartet auf Einweisung', aktiv: 'trainiert', beendet: 'beendet', abgelehnt: 'abgelehnt' };
function fiKursliste(e,L){
 const groups=[[],[],[],[]];
 const labels=['Unterschrift im Verein fehlt','Bestätigung des Fit-Inn fehlt','Status prüfen','Aktiv'];
 const wait=[],no=[];
 for(const x of e.liste){
  const name=fiE(x.name||'Ohne Namen');
  if(x.dabei===false){no.push(name);continue}
  if(x.dabei!==true||!Number.isInteger(x.rang)||x.rang<1){groups[2].push('<p>'+name+' · Platz offen</p>');continue}
  if(x.rang>e.plaetze){wait.push(name+' · Platz '+(x.rang-e.plaetze));continue}
  const entry=x.antrag&&L.find(z=>z.id===x.antrag);
  const index=entry&&entry.status===x.antrag_status?({spieler:0,verein:1,aktiv:3}[entry.status]??2):2;
  const time=x.verstanden===true?'Uhrzeit bestätigt':'Uhrzeit offen';
  const content='<b>'+name+'</b><small>'+time+'</small>'+
   (index===3&&e.status==='fix'&&!e.interesse&&Date.now()>=Date.parse(e.beginn)&&Date.now()<=Date.parse(e.beginn)+604800000?'<button type="button" data-kurspack="'+fiE(x.antrag)+'">Teilnahme bestätigen</button>':'');
  groups[index].push(entry&&index!==3?'<button type="button" data-fi-id="'+fiE(entry.id)+'">'+content+'<span>Antrag öffnen</span></button>':'<div>'+content+'</div>');
 }
 return '<section class="fi-kursliste">'+groups.map((rows,i)=>rows.length?'<h4>'+labels[i]+' · '+rows.length+'</h4>'+rows.join(''):'').join('')+
  (wait.length?'<h4>Warteliste</h4><p>'+wait.join('<br>')+'</p>':'')+
  (no.length?'<details><summary>Absagen · '+no.length+'</summary><p>'+no.join('<br>')+'</p></details>':'')+
  (!e.liste.length?'<p>Bisher hat niemand geantwortet.</p>':'')+'</section>';
}
function fiNachfrage(box,beginn,current){
 const button=box.querySelector('button'),status=box.querySelector('p'),cancel=box.querySelector('[data-abbruch]');
 let stand=null;
 const valid=()=>current()&&box.isConnected&&SVU?.role==='admin';
 function reset(){
  stand=null;cancel.hidden=true;button.textContent='Erinnerung prüfen';status.textContent='';
 }
 cancel.onclick=()=>{reset();button.focus()};
 button.onclick=async()=>{
  if(button.disabled||!valid())return;
  const sending=!!stand;
  button.disabled=true;cancel.hidden=true;
  status.textContent=sending?'Wird eingetragen …':'Offene Antworten werden geprüft …';
  try{
   const {data,error}=await fiSb().rpc('fitinn_nachfrage',{p_beginn:beginn,p_bestaetigung:stand});
   if(!valid())return;
   if(error||!Number.isInteger(data?.anzahl)||data.anzahl<0)throw error||Error('Bitte neu prüfen.');
   if(!data.anzahl||data.eingetragen===true){
    status.textContent=data.anzahl?'Erinnerung für '+data.anzahl+(data.anzahl===1?' Konto':' Konten')+' eingetragen.':'Keine weitere Erinnerung nötig.';
    button.hidden=true;stand=null;return;
   }
   if(sending||!data.stand||!data.text)throw Error('Bitte neu prüfen.');
   stand=data.stand;status.textContent=data.text;
   button.textContent='An '+data.anzahl+(data.anzahl===1?' Konto':' Konten')+' senden';cancel.hidden=false;
   // Kein versehentliches Bestätigen beim Doppeltippen auf die Vorschau.
   await new Promise(resolve=>setTimeout(resolve,900));
  }catch(e){
   if(!valid())return;
   reset();status.textContent=sending?'Versandstatus unklar oder Antworten geändert. Bitte neu prüfen.':e?.message||'Bitte später erneut prüfen.';
  }finally{if(valid())button.disabled=false}
 };
}
async function fiListe(){
  const owner=SVU?.id,job=FI.listenJob={};
  if(!owner||fiJugend())return;
  const current=()=>owner===SVU?.id&&!fiJugend()&&FI.listenJob===job;
  let r; try{ const { data, error } = await fiSb().rpc('fitinn_liste'); if(error) throw error; r = data; }catch(e){ return svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Kein Zugriff')}</p>`); }
  if(!current())return;
  FI.l = r.liste || [];
  const L = FI.l, n = s => L.filter(x => x.status === s).length;
  let listen,listenFehler;
  try{const antwort=await fiSb().rpc('fitinn_terminlisten');listen=antwort.data;listenFehler=antwort.error;}catch(e){listenFehler=e;}
  if(!current())return;
  const belegung=listen?Object.entries(fiBenannt).map(([art,name])=>{
    const e=listen[art];if(!e)return '';
    const platz=e.liste.filter(x=>x.dabei&&x.rang<=e.plaetze),warte=e.liste.filter(x=>x.dabei&&x.rang>e.plaetze);
    const abgesagt=e.status==='abgesagt';
    const stand=abgesagt?'Termin abgesagt':e.interesse?platz.length+' interessiert':platz.length+' von '+e.plaetze+' Plätzen zugesagt';
    const namen=art==='athletik'&&e.liste.every(x=>x.antrag)?fiKursliste(e,L):e.liste.map(x=>'<p>'+fiE(x.name)+' · '+(art==='einweisung'&&x.slot?fiSlotText(x.slot):!x.dabei?(art==='einweisung'?'Einzeltermin gewählt':'Teilnahme abgesagt'):x.rang>e.plaetze?'Warteliste '+(x.rang-e.plaetze):x.verstanden===false?'Zugesagt, Uhrzeit nicht bestätigt':'Verbindlich zugesagt')+(x.freigabe===false?' · Gegenzeichnung offen':'')+'</p>').join('');
    const proSlot=art==='einweisung'&&!e.interesse&&!e.einzelzeit?'<p class="note small">'+['18','19','20'].map(k=>FI_SLOT[k]+': '+e.liste.filter(x=>x.slot===k).length).join(' · ')+' · selbst: '+e.liste.filter(x=>x.slot==='selbst').length+'</p>':'';
    const berlin=d=>new Date(d).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'});
    const frage=art==='athletik'&&SVU.role==='admin'&&!abgesagt&&new Date(e.beginn)>new Date()&&berlin(e.beginn)===berlin(Date.now())&&platz.length<e.plaetze?
      '<section class="fi-nachfrage"><h4>Offene Antworten</h4><small>Einmal nachfragen, wenn die erste Einladung noch offen ist. Push nur bei aktivierten Mitteilungen.</small><p role="status"></p><button class="btn" type="button">Erinnerung prüfen</button> <button data-abbruch type="button" class="btn ghost" hidden>Abbrechen</button></section>':'';
    return '<details class="fi-termin"><summary>'+name+' · '+fiE(fiZeitAnzeige(e))+'<br>'+stand+(!abgesagt&&warte.length?' · Warteliste '+warte.length:'')+'</summary>'+
      (abgesagt?'<p>Für diesen Termin gibt es keine gültigen Plätze.</p>':proSlot+namen||'<p>Bisher hat niemand geantwortet.</p>')+
      frage+(new Date(e.beginn)>new Date()&&e.status!=='abgesagt'?'<div class="btnrow">'+(e.status==='fix'||e.interesse?'':'<button class="btn ghost" type="button" data-fi-einheit="'+art+':fix">Termin bestätigen</button>')+'<button class="btn ghost" type="button" data-fi-einheit="'+art+':abgesagt">Termin absagen</button></div>':'')+'</details>';
  }).join(''):'';
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Gesundheitspartner</p><h2>Anmeldungen der Spieler</h2>
    <div class="fi-zahlen"><div><b>${n('spieler')}</b><span>warten auf euch</span></div><div><b>${n('verein')}</b><span>warten auf Einweisung</span></div><div><b>${n('aktiv')}</b><span>trainieren</span></div></div>
    ${r.mail_fitinn ? '' : `<p class="fi-warn">Die Mail-Adresse des Fit-Inn fehlt noch. Gegenzeichnen geht trotzdem, die Mails an das Fit-Inn gehen raus, sobald die Adresse eingetragen ist.</p>`}
    ${r.termin?fiTerminLeit(r.termin,L):''}
    ${listenFehler?'<p role="alert">Die Terminlisten konnten nicht geladen werden.</p>':belegung}
    <p class="note small">Eingeladen: ${+r.eingeladen || 0} Spielerkonten. Wer sich nicht anmeldet, bekommt bis zu drei Erinnerungen.</p>
    ${L.length ? `<ul class="fi-liste">${L.map(x => `<li><button type="button" data-fi-id="${fiE(x.id)}"><span class="fi-av" aria-hidden="true">${fiE((x.name || '?').trim()[0] || '?')}</span>
      <span class="fi-tx"><b>${fiE(x.name)}</b><small>${fiE((x.angaben && x.angaben.mannschaft) || '')} · ${fiE(FI_ST_L[x.status] || x.status)}${r.termin && x.gruppe ? ' · Gruppentermin' : ''}${x.pakete ? ' · ' + x.pakete + ' Zusatzpaket' + (x.pakete > 1 ? 'e' : '') : ''}${x.mail_fehler ? ' · Mail nicht raus' : ''}</small></span>
      <span class="fi-st fi-${fiE(x.status)}">${fiE(FI_ST_L[x.status] || x.status)}</span></button></li>`).join('')}</ul>` : '<p class="note">Noch keine Anmeldungen.</p>'}</div>`);
  M.querySelectorAll('[data-kurspack]').forEach(b=>b.onclick=()=>{
    if(!current()||!b.isConnected||b.hidden||b.disabled)return;
    const actions=document.createElement('fieldset');
    actions.className='fi-kurs-pack';
    actions.innerHTML='<legend></legend><button type="button">Pack vergeben</button><button type="button">Abbrechen</button>';
    actions.firstChild.textContent=b.parentElement.querySelector('b').textContent+' war dabei?';
    const [give,cancel]=actions.querySelectorAll('button');
    b.hidden=true;b.after(actions);cancel.focus();
    const back=()=>{actions.remove();b.hidden=false;b.focus()};
    cancel.onclick=back;
    give.onclick=async()=>{
      if(!current()||!actions.isConnected||give.disabled)return;
      give.disabled=cancel.disabled=true;give.textContent='Wird geprüft …';let deadline;
      try{
        const r=await Promise.race([fiSb().rpc('fitinn_kurs_pack',{p_antrag:b.dataset.kurspack,p_beginn:listen.athletik.beginn}),new Promise((_,reject)=>{deadline=setTimeout(reject,9000)})]);
        if(r.error||typeof r.data!=='boolean')throw r.error;
        if(!current()||!actions.isConnected)return;
