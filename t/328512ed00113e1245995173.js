    const sensor=h.querySelector('.fw-gurt');
    if(sensor)sensor.hidden=true;
    try{ const { data, error } = await fwSb().rpc('fitinn_abschluss', { p_einheit:d.einheit.id,p_saetze:d.saetze,p_cardio:cardio,p_rpe:rpe });
      if(!b.isConnected||FW.owner!==SVU?.id||FW.d!==d)return;
      if(['P0409','P0410'].includes(error?.code)){
        const finished=error.code==='P0409';
        h.innerHTML='<div class="fw-b">'+fwKopf('Fit-Inn')+
          '<h2 tabindex="-1">'+(finished?'Schon abgeschlossen':'Stand hat sich geändert')+'</h2>'+
          '<p role="status">'+(finished?'Dein Ergebnis liegt schon vor. Deine Angaben aus dieser Ansicht wurden nicht übernommen.':'Die Sätze haben sich geändert oder ein neuer Trainingstag hat begonnen. Du hast mit diesem Versuch nichts abgeschlossen.')+'</p>'+
          '<div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwUeb">Aktuellen Stand laden</button></div></div>';
        fwBinden(h);
        h.querySelector('#fwUeb').onclick=fwStart;
        h.scrollTop=0;
        h.querySelector('h2').focus();
        return;
      }
      if(error||data?.darf!==true||data.einheit?.fertig!==true||!d.einheit?.id||
         data.einheit.id!==d.einheit.id||!Array.isArray(data.saetze)||!data.plan)throw Error();
      FW.d = data; fwErgebnis(); }
    catch(e){ if(!b.isConnected||FW.owner!==SVU?.id)return;b.disabled = false;
      if(sensor)sensor.hidden=['rest','stop'].includes(FW.modus);
      h.querySelector('#fwMsg').textContent='Abschluss nicht bestätigt. Prüfe deine Einheit in der Übersicht.'; } };
}
// Abwärmen: bei hoher eigener Anstrengung, vielen Sätzen gibt es fünf ruhige Minuten und die Mobilisation.
function fwAbwaermen(d){
  if(!['plan','easy'].includes(FW.modus))return false;
  const e = d.einheit || {}, n = (d.saetze || []).length; return (e.rpe || 0) >= 8 || n >= 20; }
async function fwAbendWahl(box,e){
  if(!box||!e.id||!e.fertig||!FW.owner)return;
  const owner=FW.owner;
  const aktuell=()=>box.isConnected&&owner===FW.owner&&SVU?.id===owner&&FW.d?.einheit?.id===e.id;
  const wahl=async an=>{
    if(!aktuell())return;
    const btn=box.querySelector('[data-abend]');
    if(btn)btn.disabled=true;
    try{
      const {data,error}=await fwSb().rpc('fw_abend_wahl',{p_einheit:e.id,p_an:an});
      if(!aktuell())return;
      if(error)throw error;
      if(!data){btn?.closest('section')?.remove();return}
      const section=btn?.closest('section')||document.createElement('section');
      section.innerHTML='<p>Albert kann bis Mitternacht deinen Namen und den heutigen Trainingstag sehen, wenn du beides teilst. Deine Messwerte bleiben privat.</p><button class="btn ghost" type="button" data-abend></button><p role="status"></p>';
      const b=section.querySelector('button');
      b.textContent=data.geteilt?'Freigabe zurücknehmen':'Nur heute mit Albert teilen';
      b.onclick=()=>wahl(!data.geteilt);
      if(!btn)box.append(section);
    }catch{
      if(btn&&aktuell()){btn.disabled=false;btn.nextElementSibling.textContent='Status unklar. Bitte erneut versuchen.'}
    }
  };
  await wahl(null);
}
function fwErgebnis(){
 if(FW.d?.einheit?.fertig)fwPaarablage(FW.d);
  fwPauseLokal('end',FW.d);
  FW.restzeit=null;
  FW.letzter=null;FW.schwer=null;FW.pausenwahl=null;
  fwTrennen();
  fwHub().scrollTop=0;
  const d = FW.d, e = d.einheit || {}, h = fwHub(), n = (d.saetze || []).length, vol = (d.saetze || []).reduce((a, s) => a + (Number(s.kg) || 0) * s.wdh, 0);
  h.innerHTML = `<div class="fw-b fw-ergb">${fwKopf('Fit-Inn · Ergebnis')}
    <section class="fw-heute" aria-label="Dein Training">
    <h2>Training abgeschlossen</h2>
    ${fwOffen(d)>=0?'<p class="fw-teilbilanz">Heute kürzer · '+n+' Sätze erfasst. Du musst nichts nachholen.</p>':''}
    <div class="fw-pkt"><b id="fwPkt">0</b><span>Trainingspunkte</span></div>
    <div class="fw-drei"><div><b>${n}</b><span>Sätze</span></div><div><b>${vol.toLocaleString('de-DE')}</b><span>kg bewegt</span></div><div class="${e.bestwerte ? 'fw-best' : ''}"><b>${e.bestwerte || 0}</b><span>${e.bestwerte === 1 ? 'Bestwert' : 'Bestwerte'}</span></div></div>
    ${fwBilanz(d)}
    </section>
    ${e.rpe?`<p>Deine Einschätzung · ${Number(e.rpe)} von 10</p>`:''}
    ${FW.wahl?.art==='coach'?'<details class="fw-optionen"></details>':''}
    ${fwSatzvergleich(d)}
    <div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-zu>Fertig</button></div>
    ${fwAbwaermen(d) ? `<div class="fw-cool"><b>${e.rpe >= 8 ? 'Du hast die Einheit als anstrengend bewertet.' : 'Zum Ausklang'}</b><p>Fünf Minuten locker ausradeln oder gehen, bis der Atem ruhig ist. Danach Hüftbeuger, Beinbeuger und Adduktoren in der Bewegung lockern. Wie fühlst du dich danach?</p></div>` : ''}
    ${fwWoche(d)}
    <p class="note small">${Number.isFinite(d.woche_punkte)?'Diese Woche hast du '+d.woche_punkte+' Punkte gesammelt.':''}</p>
    <details class="fw-punktinfo"><summary>So zählen deine Punkte</summary><p>Jeder Satz bringt 5 Punkte, bis zu 24 Sätze. Dazu kommen je ein Punkt pro Cardio-Minute bis 30 Minuten und 15 Punkte für jeden neuen Bestwert.</p></details>
    ${fwRueckblick(d.verlauf)}
    ${fwSpitzenHtml(d)}
    </div>`;
  fwBinden(h);fwSatzUhrwert(h,true);
  fwVerlaufEinrichten(h,d);
  fwVorlieben(h);
  if(!FW.demo)void fwAbendWahl(h.querySelector('.fw-ergb'),e);
  const awards=h.querySelector('.fw-recap .fw-emblems');
  if(awards){
   awards.setAttribute('aria-label','Deine Auszeichnungen');
   awards.setAttribute('role','group');
   const rules=awards.nextElementSibling;
   awards.previousElementSibling?.remove();
   h.querySelector('.fw-heute').after(awards,rules);
   h.querySelector('.fw-recap summary').textContent='Deine letzten 28 Tage';
  }
  const review=h.querySelector('.fw-optionen');
  if(review){
    review.querySelector('summary').textContent='Begleitung anpassen';
    fwKurzfeedback(review,fwOffen(d)<0);
  }
  if(!FW.demo){
   const slot=document.createElement('div'),owner=FW.owner;
   const today=h.querySelector('.fw-heute');
   const planned=fwFolge(d);
   const covered=planned.filter(x=>d.saetze.filter(s=>s.uebung===x.u.k).length>=x.satz).length;
   today.after(slot);
   today.insertAdjacentHTML('afterend',fwEinsatz(d,planned.length,covered));
   fwLast(slot,()=>FW.owner===owner&&owner===SVU?.id&&FW.d===d&&!window.__svbcOut,null,e.rpe);
   fwAktivenergie(h);
  }
  if(FW.demo){h.querySelectorAll('.fw-pkt,.fw-punktinfo,#fwEnergie,.fw-drei>div:last-child').forEach(el=>el.remove());return}
  const z = h.querySelector('#fwPkt'), ziel = e.punkte || 0; if(fwRuhig()){ z.textContent = ziel; return; }
  const t0 = performance.now(); const lauf = t => { if(!z.isConnected) return; const u = Math.min(1, (t - t0) / 900); z.textContent = Math.round(ziel * (1 - Math.pow(1 - u, 3))); if(u < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf);
}
// Nur in dieser laufenden Ansicht, ohne Speicherzugriff und ohne Messwerte.
let fwEnergieFenster=null,fwEnergieTimer;
function fwEnergieVergessen(){
 clearTimeout(fwEnergieTimer);fwEnergieFenster=null;
}
function fwAktivenergie(h){
  const uid=FW.owner;
  if(!uid||uid!==SVU?.id)return;
  const energy=h.querySelector('#fwEnergie'),api=window.Capacitor?.Plugins?.SVSteps;
  const unit=FW.d?.einheit?.fertig?FW.d.einheit.id:null;
  const today=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const day=today(Date.now());
  if(fwEnergieFenster&&(fwEnergieFenster.uid!==uid||fwEnergieFenster.unit!==unit||fwEnergieFenster.day!==day||FW.wahl?.art!=='coach'))fwEnergieVergessen();
  const saved=fwEnergieFenster;
  const start=saved?.start??FW.beginn,end=saved?.end??FW.energieEnde;
  if(FW.wahl?.art==='coach'&&energy&&api?.fitnessWeek&&Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>0&&end<=Date.now()&&end>start&&end-start<=14400000){
    const clock=ms=>new Date(ms).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    const from=clock(start),to=clock(end);
    const prior=saved?.prior??(FW.vorMessung||0);
    const note=prior===1?'Der erste Satz fehlt in dieser Schätzung.':prior?'Die ersten '+prior+' Sätze fehlen in dieser Schätzung.':'';
    if(note)energy.textContent='Nur ab Wiedereinstieg. '+note;
    const button=document.createElement('button');button.type='button';button.className='btn ghost';
    button.textContent=(prior?'Aktivenergie ab Wiedereinstieg':'Aktivenergie')+' von '+from+' bis '+to+' lokal abrufen';
    energy.before(button);
    let remember=null;
    if(unit&&today(start)===day&&today(end)===day){
     const label=document.createElement('label');
     remember=document.createElement('input');remember.type='checkbox';remember.checked=!!saved;
     label.className='fw-energy-choice';
     label.append(remember,'Zeitraum für später merken. Nur heute in dieser Sitzung.');
     energy.after(label);
     remember.onchange=()=>{
      if(!energy.isConnected||uid!==FW.owner||uid!==SVU?.id||FW.d?.einheit?.id!==unit||FW.wahl?.art!=='coach'||today(Date.now())!==day)return;
      fwEnergieVergessen();
      if(remember.checked){
       fwEnergieFenster={uid,unit,day,start,end,prior};
       let lo=Date.now(),hi=lo+26*3600000;
       while(hi-lo>1){
        const mid=Math.floor((lo+hi)/2);
        if(today(mid)===day)lo=mid;else hi=mid;
       }
       fwEnergieTimer=setTimeout(()=>{
        fwEnergieVergessen();
        if(energy.isConnected){energy.fwAusblenden();label.remove();button.remove();energy.textContent='Zeitraum abgelaufen.'}
       },Math.max(0,hi-Date.now()));
      }else if(saved){
       energy.fwAusblenden();label.remove();button.remove();energy.textContent='Zeitraum vergessen.';
      }
     };
    }
    const label=button.textContent,empty=energy.textContent;
    let seq=0,shown=false,expiry,retry,task=null;
    function cancelRetry(){
      clearTimeout(task);task=null;retry?.remove();retry=null;
    }
    function offerRetry(id){
      if(!valid(id))return;
      retry=document.createElement('button');
      retry.type='button';retry.className='btn ghost';retry.dataset.energieRetry='';
      const text='In 30 Sekunden erneut prüfen';
      retry.textContent=text;energy.after(retry);
      retry.onclick=()=>{
        if(!valid(id)||!retry?.isConnected)return;
        if(task!==null){clearTimeout(task);task=null;retry.textContent=text;return}
        retry.textContent='Nachprüfung abbrechen';
        const due=Date.now()+30000;
        const timer=setTimeout(()=>{
          if(timer!==task)return;
          const ready=valid(id)&&retry?.isConnected&&!retry.closest('[hidden],[inert],[aria-hidden="true"]')&&retry.getClientRects().length&&Math.abs(Date.now()-due)<5000;
          cancelRetry();
          if(ready)readEnergy(true);
        },30000);
        task=timer;
      };
    }
    const valid=id=>id===seq&&day===today(Date.now())&&(!unit||FW.d?.einheit?.id===unit)&&(!saved||fwEnergieFenster===saved)&&energy.isConnected&&button.isConnected&&uid===FW.owner&&uid===SVU?.id&&FW.wahl?.art==='coach'&&!window.__svbcOut&&!document.hidden;
    energy.setAttribute('role','status');
    energy.fwAusblenden=()=>{
      cancelRetry();clearTimeout(expiry);seq++;shown=false;button.disabled=false;button.textContent=label;energy.textContent=empty;
    };
    button.onclick=()=>readEnergy(false);
    async function readEnergy(automatic){
      if(!valid(seq)||button.disabled)return;
      if(shown){energy.fwAusblenden();return}
      cancelRetry();const id=++seq;
      button.disabled=true;energy.textContent='Aktivenergie wird abgerufen …';
      const timeout=setTimeout(()=>{
        if(seq!==id)return;
        const show=valid(id);
        energy.fwAusblenden();
        if(show)energy.textContent='Keine Antwort. Versuche es nach der Synchronisierung erneut.';
      },15000);
      try{
        const r=await fwGeraeteLesen(uid,()=>valid(id),()=>api.fitnessWeek({account:uid,metric:'energy',fromMs:String(start),toMs:String(end)}));
        if(!valid(id))return;
        if((r?.kcal!=null||r?.fromMs!=null||r?.toMs!=null)&&(r.fromMs!==String(start)||r.toMs!==String(end))){
          energy.textContent='Trainingszeit nicht bestätigt. Messwert verworfen. Synchronisiere deine Uhr und versuche es erneut.';return;
        }
        shown=Number.isFinite(r?.kcal)&&r.kcal>0;
        if(shown)expiry=setTimeout(()=>{if(seq===id)energy.fwAusblenden()},60000);
        if(shown)button.textContent='Aktivenergie ausblenden';
        energy.textContent=shown?(prior?'Ab Wiedereinstieg etwa ':'Etwa ')+Math.round(r.kcal)+' kcal bis zum letzten erfassten Satz, inklusive Pausen. Schätzung des Geräts für diesen Zeitraum.'+(note?' '+note:''):'Keine Daten für diesen Zeitraum. Eventuell synchronisiert deine Uhr später.';
        if(!shown&&!automatic){energy.textContent+=' Lass das Ergebnis für die Nachprüfung geöffnet.';offerRetry(id)}
      }catch(err){if(valid(id))energy.textContent=err?.code==='HEALTH_ACCOUNT'?'Die Gesundheitsdaten auf diesem Handy sind für dieses Konto gesperrt.':'Kein Zugriff auf die Aktivenergie.'}
      finally{clearTimeout(timeout);if(seq===id){if(valid(id))button.disabled=false;else energy.fwAusblenden()}}
    };
  }
}
function fwSpitzenHtml(d){
 if(FW.demo)return "";
  const S = d.spitzen || [], R = d.rang || []; if(!S.length && !R.length && !d.liste) return '';
  return `<section class="fw-spitzen"><h3>Spitzen der Woche</h3><p>Teamwertung ab Montag. 10 Punkte je abgeschlossenem Trainingstag, höchstens 30. Mit deiner Freigabe sieht dein Team deinen gekürzten Namen und deine Spitzenwerte mit Wiederholungen und Trainingsgewicht. Puls und Anstrengung bleiben privat.</p>
    ${R.length ? `<ol class="fw-rang">${R.map(r => `<li class="${r.ich ? 'ich' : ''}"><span>${fwE(r.ich ? 'Du' : r.name)}</span><b>${r.punkte}</b></li>`).join('')}</ol>` : ''}
    ${S.length ? `<ul class="fw-top">${S.map(s => `<li class="${s.ich ? 'ich' : ''}"><span>${fwE(s.titel)}</span><b>${s.kg ? fwKg(s.kg) + ' × ' : ''}${s.wdh}</b><em>${fwE(s.ich ? 'Du' : s.name)}</em></li>`).join('')}</ul>` : ''}
    <button type="button" class="fw-link" id="fwListe">${d.liste ? 'Mich nicht mehr in der Wochenliste zeigen' : 'Mich in der Wochenliste zeigen'}</button></section>`;
}
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('#fwHub #fwListe'); if(!b) return;
  await fwListenwahl(b,!FW.d.liste,false); });
window.fwStart = fwStart;
function fwDisplayAus(){
 FW.displayStop?.();FW.displayStop=null;
}
function fwDisplayAn(t,clock,running=()=>FW.zeit===t&&t.aktiv){
 fwDisplayAus();
 if(!navigator.wakeLock?.request)return;
 const owner=FW.owner;
 let generation=0,lock=null;
 const release=()=>{generation++;lock?.release().catch(()=>{});lock=null};
 const refresh=async()=>{
  release();
  const id=generation;
  const valid=()=>id===generation&&running()&&clock.isConnected&&owner===FW.owner&&owner===SVU?.id&&!document.hidden;
  if(!valid())return;
  try{
   const next=await navigator.wakeLock.request('screen');
   if(valid())lock=next;else await next.release();
  }catch{} // The device may decline while saving power.
 };
 document.addEventListener('visibilitychange',refresh);
 FW.displayStop=()=>{document.removeEventListener('visibilitychange',refresh);release()};
 refresh();
}
function fwZeitEnde(){fwDisplayAus();clearInterval(FW.takt);FW.zeit=null}
function fwDauer(n){return Math.floor(n/60).toString().padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function fwSatzKurve(t){
 const end=t.ende,start=t.startMs??end-t.sekunden*1000;
 const points=(t.messung||[]).filter(p=>p.time>=start&&p.time<=end);
 // Bei verstellter Geräteuhr keine zeitliche Zuordnung oder Pausenauswertung.
 function invalidTime(){
  t.luecke=true;t.abschluss=null;
  return '<details class="fw-satzkurve"><summary>Puls im letzten Satz</summary><p>Zeitverlauf unvollständig. '+(t.gekuerzt?'Zu viele Messwerte. ':'Die Zeitstempel passen nicht zum Satz. ')+'Kein verlässlicher Verlauf.</p></details>';
 }
 if(t.anzahl&&(Math.abs(end-start-t.sekunden*1000)>510||points.length!==t.anzahl))return invalidTime();
 if(!points.length){if(t.anzahl)t.luecke=true;return ''}
 if(points[0].time-start>3000||end-points.at(-1).time>3000)t.luecke=true;
 if(points.length<2||points.every(p=>p.time===points[0].time)){t.luecke=true;return ''}
 const gaps=[];
 let longest=null;
 function gapBand(a,b){
  const x=Math.max(0,a-start),w=b-start-x;
  if(w>0&&(!longest||w>longest.width))longest={x,width:w};
  if(w>0)gaps.push({x,w});
 }
 if(points[0].time-start>3000)gapBand(start,points[0].time);
 if(end-points.at(-1).time>3000)gapBand(points.at(-1).time,end);
 const values=points.map(p=>p.bpm),lo=t.tief??Math.min(...values),hi=t.spitze??Math.max(...values);
 let spanMs=0,zeitfehler=false;
 const blocks=[];
 points.forEach((p,i)=>{
  const prev=points[i-1],cut=!prev||p.cut||p.time-prev.time>3000||p.time<prev.time;
  if(i&&cut){t.luecke=true;gapBand(prev.time,p.time)}
  if(prev&&p.time<prev.time)zeitfehler=true;
  if(!cut)spanMs+=p.time-Math.max(start,prev.time);
  if(cut)blocks.push({first:p,peak:p,last:p});
  const block=blocks.at(-1);
  block.last=p;
  if(p.bpm>block.peak.bpm)block.peak=p;
 });
 if(zeitfehler)return invalidTime();
 const stamp=ms=>(ms/1000).toLocaleString('de-DE',{maximumFractionDigits:1});
 const gapInfo=longest&&longest.width>=1000?'<p>'+(gaps.length>1?'Längste Lücke':'Lücke')+' von Sekunde '+stamp(longest.x)+' bis '+stamp(longest.x+longest.width)+'.</p>':'';
 const reading=(title,p)=>'<div><span>'+title+' · '+stamp(Math.max(0,p.time-start))+' s</span><b>'+p.bpm+' bpm</b></div>';
 const segments=blocks.slice(0,6).map(({first,peak,last},i)=>
  '<section data-pulsblock>'+(blocks.length>1?'<small>Messabschnitt '+(i+1)+'</small>':'')+
  reading(first===last?'Einzelwert':'Erster Wert',first)+
  (peak!==first&&peak!==last?reading('Höchster Wert',peak):'')+
  (last!==first?reading('Letzter Wert',last):'')+'</section>').join('');
 return `<details class="fw-satzkurve"><summary>Puls im letzten Satz</summary>
 <p>${lo} bis ${hi} bpm · ${t.anzahl} Messwerte</p>
 ${segments}${blocks.length>6?'<p>Die ersten 6 von '+blocks.length+' Messabschnitten.</p>':''}
  ${t.luecke?'<p>Messlücke. Zusammenhängende Messabschnitte umfassen '+stamp(Math.max(0,spanMs))+' von '+stamp(end-start)+' Sekunden.</p>'+gapInfo:''}</details>`;
}
function fwMesswert(){
 const l=FW.letzter;
 return l?.sekunden?'Satzzeit '+fwDauer(l.sekunden)+(l.anzahl===1?' · Einzelwert '+l.puls+' bpm · Kein Verlauf':l.puls?l.luecke?' · Messlücke · '+l.anzahl+' Einzelmessungen':' · Puls Ø '+l.puls+' · Spitze '+l.max+' bpm':' · Kein Pulssignal'):'';
}
function fwPausensignal(before,rest,end){
 if(before<=rest||document.hidden||Date.now()-end>=900||!(rest===10||rest<=5))return;
 fwPausenton(rest);
 if(rest===10||rest===0)try{navigator.vibrate?.(rest?55:120)}catch{}
}
function fwVorPause(t,ok){
 const owner=FW.owner,end=t.ende+fwPausenplan(FW.d).sek*1000;
 const line=document.createElement('div'),label=document.createElement('span'),time=document.createElement('b');
 line.id='fwVorPause';time.setAttribute('role','timer');line.append(label,time);ok.before(line);
 let last=null;
 const tick=()=>{
  if(FW.zeit!==t||!line.isConnected||owner!==SVU?.id||owner!==FW.owner){
   if(FW.zeit===t){clearInterval(FW.takt);fwDisplayAus()}
   return;
  }
  const left=Math.max(0,Math.ceil((end-Date.now())/1000));
  if(left===last)return;
  if(last!==null)fwPausensignal(last,left,end);
  last=left;
  label.textContent=left?'Pause läuft':'Pausenzeit vorbei';
  time.textContent=left?left+' Sek.':'';
  if(!left){clearInterval(FW.takt);fwDisplayAus()}
 };
 line.fwAktualisieren=tick;
 fwDisplayAn(t,line,()=>FW.zeit===t&&end>Date.now());
 FW.takt=setInterval(tick,200);tick();
}
function fwUhr(h,mehr,validate){
 fwZeitEnde();
 const b=h.querySelector('#fwMessen'),ok=h.querySelector('#fwOk'),out=h.querySelector('#fwZeit'),msg=h.querySelector('#fwMessinfo');
 const tick=()=>{
  const t=FW.zeit;
  if(!t?.aktiv||!b.isConnected||SVU?.id!==FW.owner){fwZeitEnde();return}
  out.textContent=fwDauer(Math.floor((performance.now()-t.start)/1000));
 };
 b.onclick=()=>{
  if(FW.owner!==SVU?.id||!b.isConnected)return;
  const screen=b.closest('.fw-satzb');
  screen.querySelector('.fw-tausch')?.remove();
  if(FW.zeit?.aktiv){
   fwDisplayAus();screen.classList.remove('fw-live');
   screen.querySelector('.fw-ansatz')?.remove();
   const t=FW.zeit;
   clearInterval(FW.takt);t.aktiv=false;t.ende=Date.now();
   t.sekunden=Math.round((performance.now()-t.start)/1000);
   if(t.sekunden<1||t.sekunden>3600){fwZeitEnde();msg.textContent='Zeit außerhalb des Messbereichs. Starte neu oder erfasse ohne Zeit.'}
   else{
    t.abschluss=fwEndpuls(t);
    t.diagramm=fwSatzKurve(t);
    t.messung=[];
    out.textContent=fwDauer(t.sekunden);
    screen.classList.add('fw-bestaetigen');
    const history=screen.querySelector('.fw-historie');if(history)history.open=false;
    if(mehr)fwVorPause(t,ok);
    msg.textContent=(t.anzahl===1?'Nur ein Messwert ('+t.summe+' bpm). Kein Verlauf. ':t.anzahl?t.luecke?'Messlücke. '+t.anzahl+' Einzelmessungen. ':'Puls Ø '+Math.round(t.summe/t.anzahl)+' bpm. ':(FW.gurt?'Kein Pulssignal. ':''))+'Prüfe deine Werte vor dem Speichern.';
   }
   ok.disabled=false;h.querySelector('#fwUeb').disabled=false;ok.textContent='Satz speichern';b.textContent='Neu starten';
   requestAnimationFrame(()=>{if(ok.isConnected&&!FW.zeit?.aktiv)ok.scrollIntoView({block:'nearest'})});return;
  }
  const bad=validate?.()||screen.querySelector('.fw-ein input[aria-invalid=true]');
  if(bad){bad.focus();return}
  screen.querySelector('.fw-entwurf')?.remove();
  clearInterval(FW.takt);screen.querySelector('#fwVorPause')?.remove();
  const target=document.createElement('p'),kg=screen.querySelector('#fwK');
  target.className='fw-ansatz';
  target.textContent='Geplant · '+screen.querySelector('#fwW').value+' Wdh.'+(kg?.value?' · '+kg.value+' kg':'');
  screen.querySelector('h2').after(target);
  screen.classList.remove('fw-bestaetigen');screen.classList.add('fw-live');h.scrollTop=0;
  FW.zeit={aktiv:true,startMs:Date.now(),start:performance.now(),tag:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}),id:crypto.randomUUID(),summe:0,anzahl:0,spitze:0};
  b.textContent='Zeit stoppen';ok.disabled=true;h.querySelector('#fwUeb').disabled=true;msg.textContent=mehr?'Mit dem Zeitstopp beginnt die Pause.':'Letzter Satz. Danach kannst du abschließen.';
  fwDisplayAn(FW.zeit,out);tick();FW.takt=setInterval(tick,250);
 };
}
function fwGleicheLast(days,weighted){
 const last=days[0]?.saetze;
 if(!last?.length||days.length<2)return '';
 const known=s=>Number.isInteger(s.wdh)&&s.wdh>0&&(!weighted||(typeof s.kg==='number'&&Number.isFinite(s.kg)&&s.kg>=0));
 if(!last.every(known))return '';
 const other=days.slice(1).find(day=>day.saetze?.length===last.length&&day.saetze.every((s,i)=>
  known(s)&&(!weighted||s.kg===last[i].kg)));
 if(!other)return 'Kein früherer Tag mit gleicher Satzzahl'+(weighted?' und gleichen Gewichten':'')+' in diesem Verlauf.';
 const total=sets=>sets.reduce((n,s)=>n+s.wdh,0);
 const a=total(last),b=total(other.saetze),diff=a-b;
 const when=other.tag.split('-').reverse().join('.');
 return 'Zuletzt '+a+' Wdh. · Am '+when+' waren es '+b+'. '+(diff?Math.abs(diff)+(Math.abs(diff)===1?' Wiederholung ':' Wiederholungen ')+(diff>0?'mehr':'weniger'):'Gleiche Wiederholungszahl')+' bei gleicher Satzzahl'+(weighted?' und gleichen Gewichten':'')+'.';
}
function fwVerlaufEinrichten(h,d,current){
 const anchor=current?h.querySelector('.fw-unten'):h.querySelector('.fw-optionen')||h.querySelector('.fw-vergleich');
 const list=current?[current]:(d.plan?.paare||[]).flat(),uid=FW.owner;
 if(!anchor||!list.length||!uid)return;
 const box=document.createElement('details');
 box.className='fw-historie';
 box.innerHTML='<summary>Meine Übungen im Verlauf</summary><label>Übung auswählen<select></select></label><p role="status"></p><div></div>';
 const select=box.querySelector('select'),status=box.querySelector('p'),out=box.querySelector('div');
 if(current){
  box.querySelector('summary').textContent='Bisherige Sätze dieser Übung';
  box.querySelector('label').remove();
 }
 const comparison=document.createElement('p');comparison.className='fw-lastvergleich';comparison.hidden=true;
 out.before(comparison);
 for(const u of list)select.add(new Option(u.titel,u.k));
 anchor.after(box);
 let seq=0;
 const read=async()=>{
  const id=++seq,u=list[select.selectedIndex];
  const valid=()=>id===seq&&box.open&&box.isConnected&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut;
  out.replaceChildren();status.textContent='';comparison.hidden=true;comparison.textContent='';
  if(!valid()||!u)return;
  status.textContent='Deine Einheiten werden geladen …';
  try{
   const {data,error}=await fwSb().rpc('fitinn_uebungsverlauf',{p_uebung:u.k});
   if(!valid())return;
   if(error||!Array.isArray(data))throw Error();
   status.textContent=data.length?'Bis zu acht abgeschlossene Trainingstage, neueste zuerst.':'Noch keine abgeschlossene Einheit mit dieser Übung.';
   comparison.textContent=fwGleicheLast(data,u.kg);comparison.hidden=!comparison.textContent;
   const max=Math.max(1,...data.map(day=>day.saetze.reduce((n,s)=>n+s.wdh,0)));
   for(const day of data){
    const row=document.createElement('details'),head=document.createElement('summary');
    const count=day.saetze.reduce((n,s)=>n+s.wdh,0);
    head.innerHTML='<span>'+fwE(day.tag.split('-').reverse().join('.'))+'</span><b>'+Number(count)+' Wdh.</b><i aria-hidden="true"></i>';
    const weights=day.saetze.map(s=>s.kg);
    const unit=day.saetze.length===1?' Satz':' Sätze';
    const meta=document.createElement('small');
    let load='';
    if(u.kg){
     if(weights.some(w=>w==null))load=' · Gewicht offen';
     else{
      const low=Math.min(...weights),high=Math.max(...weights);
      load=' · '+(low===high?fwKg(low):low.toLocaleString('de-DE')+' bis '+fwKg(high));
     }
    }
    meta.textContent=day.saetze.length+unit+load;
    head.querySelector('span').append(meta);
    head.querySelector('i').style.width=100*count/max+'%';
    row.append(head);
    for(const s of day.saetze){
     const line=document.createElement('p');
     line.textContent='Satz '+s.nr+' · '+s.wdh+' Wdh.'+(u.kg?' · '+(s.kg==null?'Gewicht offen':fwKg(s.kg)):'')+(s.dauer_s?' · '+fwDauer(s.dauer_s)+' Min.':'');
     row.append(line);
    }
    row.open=!out.childElementCount;out.append(row);
   }
  }catch{if(valid())status.textContent='Verlauf nicht erreichbar. Zum erneuten Laden schließen und öffnen.'}
 };
 box.ontoggle=read;select.onchange=read;
}
function fwSatzvergleich(d){
 const sets=d.saetze||[];
 if(!sets.length)return '';
 const exercises=new Map((d.plan?.paare||[]).flat().map(u=>[u.k,u]));
 for(const s of sets)if(!exercises.has(s.uebung))exercises.set(s.uebung,{k:s.uebung,titel:'Weitere Übung',kg:s.kg!=null});
 const format=(s,u)=>{
  if(!s)return '<span>Kein Eintrag</span>';
  const weight=u.kg?(s.kg==null?' · Gewicht offen':' × '+Number(s.kg).toLocaleString('de-DE')+' kg'):' Wdh.';
  const time=Number.isInteger(s.dauer_s)&&s.dauer_s>0?fwDauer(s.dauer_s)+' Min.':'Ohne Zeit';
  return Number(s.wdh)+weight+'<small>'+time+'</small>';
 };
 const delta=(prev,now,u)=>{
  if(!prev||!now||![prev,now].every(s=>Number.isInteger(s.wdh)&&s.wdh>0))return '';
  if(u.kg&&![prev,now].every(s=>Number.isFinite(s.kg)&&s.kg>=0))return '';
  const count=now.wdh-prev.wdh,kg=u.kg?now.kg-prev.kg:0;
  if(count&&kg)return '';
  const diff=count||kg;
  if(!diff)return '';
  return '<small class="fw-satzdelta">'+Math.abs(diff).toLocaleString('de-DE')+(count?' Wdh.':' kg')+(diff>0?' mehr':' weniger')+'</small>';
 };
 let matched=0,change=0;
 function numbered(rows){
  const map=new Map();
  const legacy=rows.every(s=>s.nr===undefined);
  rows.forEach((s,i)=>{
   const nr=legacy?i+1:s.nr;
   if(Number.isSafeInteger(nr)&&nr>0)map.set(nr,map.has(nr)?null:s);
  });
  return map;
 }
 const tables=[...exercises.values()].map(u=>{
  const today=sets.filter(s=>s.uebung===u.k).sort((a,b)=>a.nr-b.nr);
  const last=d.letzte?.[u.k]||[];
  const name=fwE(u.titel);
  if(!today.length)return '<p>'+name+' · Heute kein Eintrag</p>';
  const now=numbered(today),before=numbered(last);
  const rows=[...new Set([...now.keys(),...before.keys()])].sort((a,b)=>a-b).map(nr=>{
   const s=now.get(nr),prior=before.get(nr);
   if([s,prior].every(x=>Number.isSafeInteger(x?.wdh)&&x.wdh>0)&&
      (!u.kg||(Number.isFinite(s.kg)&&s.kg>=0&&s.kg===prior.kg))){
    matched++;change+=s.wdh-prior.wdh;
   }
   return '<tr><th scope="row">'+nr+'</th><td>'+format(prior,u)+'</td><td>'+format(s,u)+delta(prior,s,u)+'</td></tr>';
  });
  // Nur vollständig gepaarte Sätze. Fehlendes Gewicht ist kein Nullwert.
  let volume='';
  const complete=u.kg&&now.size===today.length&&before.size===last.length&&now.size===before.size&&
   [...now].every(([nr,s])=>[s,before.get(nr)].every(x=>Number.isSafeInteger(x?.wdh)&&x.wdh>0&&x.wdh<=200&&Number.isFinite(x.kg)&&x.kg>0&&x.kg<=400));
  if(complete){
   const sum=list=>list.reduce((v,s)=>v+s.wdh*s.kg,0).toLocaleString('de-DE',{maximumFractionDigits:2});
   volume='<small class="fw-volumen">Bewegtes Gewicht · Wiederholungen × kg je Satz<br>Zuletzt '+sum(last)+' kg · Heute '+sum(today)+' kg</small>';
  }
  const day=last[0]?.tag;
  const dated=typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&
   new Date(day).toISOString().slice(0,10)===day&&last.every(x=>x.tag===day);
  const stamp=dated?'<small class="fw-volumen">Vergleich vom '+day.split('-').reverse().join('.')+
   (last.some(x=>x.fertig===false)?' · Einheit damals nicht abgeschlossen':'')+'</small>':'';
  return '<table><caption>'+name+stamp+volume+'</caption><thead><tr><th scope="col">Satz</th><th scope="col">Zuletzt</th><th scope="col">Heute</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
 });
 const result=change===0?'Gleich viele Wiederholungen':Math.abs(change)+(Math.abs(change)===1?' Wiederholung':' Wiederholungen')+(change>0?' mehr':' weniger');
 const brief=matched?'<p class="fw-direktvergleich"><b>'+result+'</b><small>'+matched+' von '+sets.length+' Sätzen vergleichbar · zuletzt je Übung</small></p>':'';
 return brief+'<details class="fw-vergleich"><summary>Deine Sätze im Vergleich</summary><p>Wir vergleichen dieselbe Übung und Satznummer. Bei Gewichten zählen für die Bilanz nur Sätze mit gleicher Last. Der letzte Trainingstag kann je Übung unterschiedlich sein.</p>'+tables.join('')+'</details>';
}
function fwEinsatz(d,planned,done){
 const e=d.einheit,v=d.verlauf,items=[];
 if(FW.demo||!e?.fertig||!planned||done<1)return '';
 const rate=done/planned;
 const add=(name,why)=>items.push('<div><strong>'+name+'</strong><span>'+why+'</span></div>');
 if(Number.isInteger(v?.wochen_best)&&v.wochen_best>=2)
  add(v.wochen_best>=8?'Dauerbrenner':'Konstant',v.wochen_best+' Wochen in Folge mit abgeschlossener Einheit · persönliche Bestserie');
 if(Number.isInteger(e.bestwerte)&&e.bestwerte>0)add('Persönlicher Rekord',e.bestwerte===1?'Ein neuer Übungsbestwert':e.bestwerte+' neue Übungsbestwerte');
 if(FW.modus==='plan'&&rate>=.9){
  add(rate===1?'Plan erfüllt · A+':'Starke Einheit · A',done+' von '+planned+' geplanten Sätzen');
  if(Number.isInteger(e.rpe)&&e.rpe>=7&&e.rpe<=10)add('Durchgezogen','Mindestens 90 % des Plans geschafft und die Einheit selbst als anstrengend bewertet.');
 }
 if(!items.length)return '';
 return '<section class="fw-einsatz" aria-label="Deine Erfolge"><h3>Deine Erfolge</h3>'+items.join('')+'</section>';
}
function fwBilanz(d){
 const seq=fwFolge(d),sets=d.saetze||[],timed=sets.filter(s=>s.dauer_s>0);
 const total=timed.reduce((n,s)=>n+Number(s.dauer_s),0);
 const duration=n=>[Math.floor(n/3600)?Math.floor(n/3600)+' Std.':'',Math.floor(n/60)%60?Math.floor(n/60)%60+' Min.':'',n%60?n%60+' Sek.':''].filter(Boolean).join(' ');
 const cardio=Number(d.einheit?.cardio_min);
 const timeInfo=sets.length||cardio>0?'<section class="fw-zeiten" aria-label="Zeit im Training">'+
  '<div><span>Satzzeit</span><strong>'+(timed.length?duration(total):'Nicht gemessen')+'</strong></div>'+
  (sets.length?'<p>'+(sets.length===1?(timed.length?'Satz gestoppt':'Satz ohne Zeit'):timed.length+' von '+sets.length+' Sätzen gestoppt')+(timed.length?' · ohne Pausen':'')+'</p>':'')+
  (cardio>0?'<div><span>Cardio</span><strong>'+duration(cardio*60)+'</strong></div>':'')+'</section>':'';
 const done=seq.filter(x=>sets.filter(s=>s.uebung===x.u.k).length>=x.satz).length;
 const rate=seq.length?done/seq.length:0;
 const grade=rate===1?'A+':rate>=.9?'A':rate>=.8?'B':rate>=.7?'C':rate>=.6?'D':rate>=.5?'E':'F';
 const score=!seq.length||!['plan','easy','rest','stop'].includes(FW.modus)?'':
   FW.modus!=='plan'?'<p>Heute angepasst · ohne Note</p>':
   '<details class="fw-note"><summary>Planabdeckung'+(rate===1?' · A+':' ansehen')+'</summary><p>Deine Planabdeckung liegt bei '+Math.round(rate*100)+' % ('+grade+'). Nur der Anteil protokollierter Plansätze zählt. A+ für alle, A ab 90 %, B ab 80 %, C ab 70 %, D ab 60 %, E ab 50 %, sonst F. Das ist keine Bewertung deiner Fitness oder deines Einsatzes. Lass nötige Pausen zu.</p></details>';
 const marks=seq.map(x=>'<i'+(sets.filter(s=>s.uebung===x.u.k).length>=x.satz?' class="voll"':'')+'></i>').join('');
 return (seq.length?'<div class="fw-planstrich" aria-hidden="true">'+marks+'</div>':'')+'<p>'+done+' von '+seq.length+' Plansätzen · '+sets.reduce((n,s)=>n+s.wdh,0)+' Wiederholungen</p>'+score+
 timeInfo+
 '<p id="fwEnergie">Kalorien für diese Einheit sind ohne passende Trainingsaufzeichnung unbekannt.</p>';
}

function fwTreffDatei(tag,zeit,now=Date.now()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(tag)||!/^([01]\d|2[0-3]):(00|30)$/.test(zeit)||!Number.isFinite(now))return null;
 const berlin=ms=>new Date(ms).toLocaleString('sv-SE',{timeZone:'Europe/Berlin',hourCycle:'h23'});
 if(berlin(now).slice(0,10)!==tag)return null;
 // At the autumn overlap PostgreSQL uses standard time.
 const stamp=tag+'T'+zeit+':00';
 const start=['+01:00','+02:00'].map(offset=>Date.parse(stamp+offset))
  .find(ms=>Number.isFinite(ms)&&berlin(ms).replace(' ','T')===stamp);
 if(!start||start<=now)return null;
 const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const minuten=start-now>3600000?60:start-now>900000?15:0,alarm=minuten>0;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SVBSC//Training//DE','BEGIN:VEVENT',
  'UID:treff-'+utc(start)+'@sv-moerlenbach.de','DTSTAMP:'+utc(now),'DTSTART:'+utc(start),
  'CLASS:PRIVATE','SUMMARY:Training im Fit-Inn'];
 if(alarm)lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Training im Fit-Inn',minuten===60?'TRIGGER:-PT1H':'TRIGGER:-PT15M','END:VALARM');
 lines.push('END:VEVENT','END:VCALENDAR','');
 return {alarm,minuten,text:lines.join('\r\n')};
}
function fwTreff(slot){
 const box=document.createElement('details');box.className='fw-treff';
 box.innerHTML='<summary>Heute zusammen ins Studio</summary><div></div>';slot.append(box);
 const out=box.querySelector('div'),id=FW.owner;
 let seq=0;
 const valid=n=>n===seq&&box.isConnected&&box.open&&id===SVU?.id;
 const show=async choice=>{
  const n=++seq;out.textContent='Wird geladen …';
  try{
   const r=await fwSb().rpc('fw_treff',{p_wahl:choice});
   if(!valid(n))return;
   if(r.error||!Array.isArray(r.data?.zeiten))throw Error();
   const {meine,zeiten,tag}=r.data;
   const time=t=>typeof t==='string'&&/^([01]\d|2[0-3]):(00|30)$/.test(t);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(tag)||(meine!=null&&!time(meine)))throw Error();
   const slots=zeiten.filter(x=>time(x?.zeit)&&Number.isSafeInteger(x.anzahl)&&x.anzahl>=3);
   const change=t=>{if(valid(n)&&FW.owner===id&&(time(t)||t==='weg'))show(tag+'T'+t)};
   out.innerHTML='<p>Heute in Mörlenbach · '+tag.split('-').reverse().join('.')+'</p>'+
    '<p>Deine Zeit wird auf dem Server gespeichert. Das Team sieht ab drei Zusagen die Anzahl ohne Namen. Bis zum Termin kannst du deine Zusage zurücknehmen.</p>'+
    (meine?'<div class="fw-zusage"><strong>Du bist um '+meine+' Uhr dabei.</strong><button type="button" data-weg>Zurücknehmen</button></div>':'')+
    (slots.length?slots.map(x=>'<div class="fw-slot"><p>'+x.anzahl+' Personen planen heute '+x.zeit+' Uhr.</p>'+
     (x.zeit===meine?'':'<button type="button" data-treff="'+x.zeit+'">'+(meine?'Wechseln auf ':'Dabei um ')+x.zeit+' Uhr</button>')+'</div>').join(''):'<p>Noch keine gemeinsame Uhrzeit sichtbar.</p>')+
    '<form><label>Volle oder halbe Stunde<input required type="time" step="1800" /></label><button type="submit">'+(meine?'Meine Zeit ändern':'Meine Zeit eintragen')+'</button></form>';
   if(meine){
    out.querySelector('[data-weg]').onclick=()=>change('weg');
    const card=out.querySelector('.fw-zusage');
    const calendar=document.createElement('button'),note=document.createElement('small');
    calendar.type='button';calendar.textContent='Kalenderdatei speichern';calendar.dataset.termin='';
    note.setAttribute('role','status');
    note.textContent='Beim Import kann dein Kalender den Termin synchronisieren. Änderungen und Absagen musst du dort selbst übernehmen.';
    card.append(calendar,note);
    calendar.onclick=()=>{
     if(!valid(n)||FW.owner!==id||!calendar.isConnected)return;
     const event=fwTreffDatei(tag,meine);
     if(!event){note.textContent='Zeit abgelaufen oder Datum abweichend. Lade die Treffzeiten neu.';return}
     const url=URL.createObjectURL(new Blob([event.text],{type:'text/calendar;charset=utf-8'}));
     const link=document.createElement('a');link.download='Training-'+tag+'.ics';link.href=url;
     document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
     note.textContent='Öffne die Datei und bestätige den Termin im Kalender. '+(event.alarm?'Erinnerung '+(event.minuten===60?'1 Stunde':'15 Minuten')+' vorher, sofern dein Kalender sie übernimmt.':'Höchstens 15 Minuten bis zum Start. Kein Alarm enthalten.')+' Änderungen dort selbst übernehmen.';
    };
   }
   out.querySelectorAll('[data-treff]').forEach(b=>b.onclick=()=>change(b.dataset.treff));
   out.querySelector('form').onsubmit=e=>{e.preventDefault();change(out.querySelector('input').value)};
  }catch{if(valid(n)){
   out.innerHTML='<p role="status">Die Zeit konnte nicht bestätigt werden. Prüfe Datum, Uhrzeit und Verbindung.</p><button type="button">Treffzeiten neu laden</button>';
   out.querySelector('button').onclick=()=>{if(valid(n))show(null)};
  }}
 };
 box.ontoggle=()=>{seq++;out.replaceChildren();if(box.open)show(null)};
}

function fwWahl(id){
 if(FW.demo)return FW.wahl;
 const key='fitinn-option-v1:'+id;
 try{
  const w=JSON.parse(localStorage.getItem(key)||'null');
  if(w?.woche&&fwWochenwert(w)===null){delete w.woche;fwMerken(id,w)}
  return w;
 }catch{return null}
}
function fwMerken(id,data){
 if(FW.demo)return false;
 if(!id||SVU?.id!==id)return false;
 try{
  const k='fitinn-option-v1:'+id;
  if(data)localStorage.setItem(k,JSON.stringify(data));
  else {localStorage.removeItem(k);return localStorage.getItem(k)===null}
  return true;
 }catch{return false}
}
// Lokales Online-Lernen: Beta-Bernoulli je Hinweisart, begrenztes Gedächtnis.
// Prioritäten für Beschwerden, Erholung und Kalender sind nie trainierbar.
function fwCoachKarten(d){
 const mode=FW.modus,days=d.verlauf?.tage;
 const calendar=svTageslage(d,'senior','fit','offen','frei');
 const cards=[];
 const add=(id,title,text)=>cards.push({id,title,text});
 if(mode==='stop')return [{title:'Heute pausieren',text:'Bei Beschwerden das Training aussetzen und fachlich abklären lassen.'}];
 if(calendar.pause||mode==='rest')return [{title:'Erholung',text:calendar.pause?calendar.text:'Dein Trainingsstand bleibt erhalten. Du musst heute nichts nachholen.'}];
 if(calendar.planOffen||!Array.isArray(d.termine)||d.termineVeraltet)return [{title:'Teamtermine prüfen',text:'Gleiche deinen Plan mit dem Team ab. Bis dahin gibt es keine Steigerungsvorschläge.'}];
 const steps=fwFolge(d),next=steps[fwOffen(d)];
 if(!next)return [{title:'Zum Abschluss',text:'Alle geplanten Sätze sind eingetragen. Wie anstrengend war die Einheit für dich?'}];
 const {u,satz}=next,rec=fwEmpfehlung(d,u,satz);
 const grund=fwLockerGrund(d);
 if([15,30,45,60].includes(FW.wahl?.zeitMin)){
  const s=fwPaarzeit(d,fwPausenplan(d).sek);
  if(s)add('zeit',FW.wahl.zeitMin+' Minuten eingeplant',s+' Die Zeit kannst du unter „Wie viel Zeit brauche ich?“ ändern.');
 }
 const easy=mode==='easy'||!!grund||rec.locker;
 const prefix=grund?grund+' ':'';
 if(easy)add('locker','Locker bleiben',prefix+'Lass heute Reserven. Wenn die Bewegung unsauber wird, beende den Satz.');
 const prev=rec.ref;
 const origin=satz>1?'Voriger Satz':'Beim letzten Training';
 add('satz',u.titel+' · Satz '+satz,prev?origin+' · '+prev.wdh+' Wiederholungen'+(u.kg?' mit '+fwKg(prev.kg):'')+'. '+(easy&&!rec.neuWaehlen?'Du musst diesen Wert heute nicht erreichen.':rec.text):rec.text);
 const pause=fwPausenplan(d);
 add('pause','Pause nach dem Satz',pause.sek+' Sekunden sind eingestellt. '+(pause.sek>pause.plan?'Deine Pause ist länger als im Plan. ':'')+'Du kannst die Uhr verlängern. Starte erst, wenn du bereit bist.');
 if(Array.isArray(days)&&days.length===7)add('woche','Deine Woche',days.filter(Boolean).length+' von 7 Tagen mit Trainingseintrag. '+calendar.info+' Auch freie Tage gehören zum Plan.');
 const score=id=>{
  const [yes,no]=fwCoachStand(id);
  return (yes+1)/(yes+no+2);
 };
 return cards.sort((a,b)=>a.id==='locker'?-1:b.id==='locker'?1:score(b.id)-score(a.id));
}
function fwCoachStand(id){
 const pair=FW.wahl?.coachLernen?.[id];
 return Array.isArray(pair)&&pair.length===2&&pair.every(v=>Number.isFinite(v)&&v>=0&&v<=20)?pair:[0,0];
}
function fwCoachPanel(footer,d){
 const uid=FW.owner;
 if(!uid||FW.wahl?.art!=='coach'||d.einheit?.fertig||d.plan.aktiv===false)return;
 const box=document.createElement('details');box.className='fw-optionen fw-coach';
 box.innerHTML='<summary>Mein Coach</summary><div aria-live="polite"></div><small>Die Auswahl lernt aus deinen Klicks auf diesem Gerät. Nur Bewertungen pro Thema werden gespeichert. Keine Diagnose.</small><button type="button" class="fw-link" data-reset>Bewertungen löschen</button>';
 footer.after(box);
 const body=box.querySelector('div'),reset=box.querySelector('[data-reset]');
 const valid=()=>box.open&&box.isConnected&&uid===SVU?.id&&uid===FW.owner&&FW.d===d&&FW.wahl?.art==='coach';
 const save=stats=>{
  const w={...FW.wahl};if(stats)w.coachLernen=stats;else delete w.coachLernen;
  if(!fwMerken(uid,w))return false;
  FW.wahl=w;return true;
 };
 const voted=new Set();
 function draw(index=0,notice=''){
  body.replaceChildren();if(!valid())return;
  const cards=fwCoachKarten(d),card=cards[index]||cards[0];
  const title=document.createElement('strong'),text=document.createElement('p');
  title.textContent=card.title;text.textContent=card.text;body.append(title,text);
  const buttons=document.createElement('div');buttons.className='fw-metriken';
  const action=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(valid()&&b.isConnected)fn()};buttons.append(b)};
  if(card.id&&card.id!=='locker'&&!voted.has(card.id))for(const [i,name] of ['Hilfreich','Passt nicht'].entries())action(name,()=>{
   const pair=fwCoachStand(card.id).map((v,j)=>v*.9+Number(i===j));
   const ok=save({...FW.wahl.coachLernen,[card.id]:pair});
   if(ok)voted.add(card.id);
   draw(0,ok?'Bewertung gespeichert.':'Speichern nicht möglich.');
  });
  if(cards.length>1)action('Anderer Tipp',()=>draw((index+1)%cards.length));
  body.append(buttons);
  if(notice){const msg=document.createElement('small');msg.textContent=notice;body.append(msg)}
  reset.hidden=!FW.wahl.coachLernen;
 }
 reset.onclick=()=>{if(valid()&&save(null)){voted.clear();draw(0,'Bewertungen gelöscht.')}};
 box.ontoggle=()=>draw();
 box.fwUpdate=()=>draw();
}
function fwEinrichten(h,who,kabine){
 h.innerHTML=`<div class="fw-b fw-willkommen">${fwKopf('')}
 <style>
 #fwHub .fw-willkommen{max-width:560px;margin:auto}
 #fwHub .fw-willkommen img{width:100%;aspect-ratio:16/9;display:block;border-radius:20px}
 #fwHub .fw-willkommen h2{font:600 clamp(24px,6vw,32px)/1.16 system-ui;letter-spacing:-.04em;margin:20px 0 12px;color:#fafbf8;text-wrap:balance}
 #fwHub .fw-willkommen :is(p,summary){font:400 15px/1.45 system-ui;color:#d4dfd9;margin:8px 0;text-wrap:pretty}
 #fwHub .fw-willkommen summary{padding:12px 0;color:#bddac7;cursor:pointer}
 #fwHub .fw-willkommen [data-wahl]{display:block;border:0;border-radius:17px;text-align:left;width:100%;padding:15px 18px;font:600 18px/1.3 system-ui;background:#28342f;color:white;margin:10px 0}
 #fwHub .fw-willkommen [data-wahl]:focus-visible{outline:2px solid white;outline-offset:2px}
 #fwHub .fw-willkommen [data-wahl]:first-of-type{background:#bddac7;color:#152720}
 #fwHub .fw-willkommen small{display:block;color:inherit;font:400 14px/1.4 system-ui;margin-top:4px;text-wrap:pretty}
 </style>
 <img src="partner/fitinn-kabine.webp" alt="">
 <h2 tabindex="-1">Wie möchtest du trainieren?</h2>
 <p>Beide Varianten speichern deine Sätze, Gewichte, Wiederholungen und Cardiozeiten in der Vereinsdatenbank. Satzzeit und Anstrengung sind freiwillig.</p>
 <details><summary>Was bleibt privat?</summary>
 <p>Sensoren aktivierst du selbst. Messwerte und Tagescheck gehen nicht an den Verein. Ob du in der Rangliste erscheinst, entscheidest du separat.</p>
 <p>Deine Auswahl und Vorlieben bleiben auf diesem Gerät. Du kannst sie jederzeit löschen.</p></details>
 <button type="button" data-wahl="coach">Mit Begleitung<small>Dein Gerät nutzt deinen Verlauf und Kalender für Trainingsvorschläge.</small></button>
 <button type="button" data-wahl="buch">Nur Trainingstagebuch<small>Du bestimmst den Ablauf und trägst deine Sätze selbst ein.</small></button></div>`;
 fwBinden(h);
 h.querySelector('h2').focus({preventScroll:true});
 h.querySelectorAll('[data-wahl]').forEach(b=>b.onclick=()=>{
  if(who!==SVU?.id||!b.isConnected||window.__svbcOut||typeof fiJugend==='function'&&fiJugend())return;
  FW.wahl={art:b.dataset.wahl};fwMerken(who,FW.wahl);fwStart(undefined,kabine);
 });
}
function fwKurzfeedback(review,voll){
 const owner=FW.owner;
 const valid=()=>owner&&owner===SVU?.id&&owner===FW.owner&&review.isConnected&&FW.wahl?.art==='coach';
 const box=document.createElement('details');
 box.className='fw-kurz fw-punktinfo';
 const choices=voll?[['passt','Passte gut'],['pause','Mehr Pause'],['leicht','Wenig Energie'],['plan','Zurück zum Plan']]:[['zeit','Wenig Zeit'],['pause','Mehr Pause'],['leicht','Wenig Energie'],['bewusst','Bewusst kürzer']];
 choices.push(['beides','Locker mit mehr Pause']);
 box.innerHTML='<summary>'+(voll?'Wie hat der Plan heute gepasst?':'Wie lief es heute?')+'</summary>'+
  '<p>Freiwillig. Nur übernommene Einstellungen bleiben auf diesem Gerät.</p>'+
  '<div class="fw-metriken">'+choices.map(([k,label])=>'<button type="button" data-kurz="'+k+'">'+label+'</button>').join('')+'</div>'+
  '<p role="status"></p><button class="btn fw-haupt" type="button">Vorschlag übernehmen</button>';
 review.before(box);
 const msg=box.querySelector('[role=status]'),apply=box.querySelector('.btn'),buttons=box.querySelectorAll('[data-kurz]');
 let choice='';
 function reset(){
  choice='';apply.remove();box.querySelector('.fw-zeitbudget')?.remove();box.querySelector('[data-kurz-undo]')?.remove();msg.textContent='';
  buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 reset();
 box.ontoggle=()=>{if(!box.open)reset()};
 buttons.forEach(b=>b.onclick=()=>{
  if(!valid())return;
  const next=b.dataset.kurz;
  if(choice===next)return reset();
  reset();choice=next;b.setAttribute('aria-pressed','true');
  msg.textContent={
   passt:'Du hast alle geplanten Sätze erfasst. Deine Einstellungen bleiben so, wie sie sind.',
   plan:(FW.wahl.wunsch==='beides'?'Der lockere Einstieg und die Zusatzpause entfallen.':FW.wahl.wunsch==='pause'?'Die 20 Sekunden Zusatzpause entfallen.':FW.wahl.wunsch==='leicht'?'Der lockere Einstieg entfällt.':'')+' Deine Einstellungen je Übung bleiben erhalten.',
   zeit:'Lass dir für die Pausen genug Zeit. Du kannst nach jedem Satz „Zum Abschluss“ wählen. Nur deine erfassten Sätze zählen.',
   pause:'Ab dem nächsten Training bekommst du nach jedem Satz 20 Sekunden mehr Pause.',
   leicht:'Beim nächsten Start schlägt dir die App den lockeren Modus vor. Ruhetage haben Vorrang.',
   beides:'Beim nächsten Start ist Locker vorausgewählt. Nach jedem Satz hast du 20 Sekunden mehr Pause. Ruhetage haben Vorrang.',
   bewusst:'Deine Sätze sind erfasst. Du musst nichts nachholen.'
  }[choice];
  if(choice==='zeit'){
   const budget=document.createElement('div');budget.className='fw-zeitbudget';box.append(budget);
   fwZeitwahl(budget,null,owner);
  }
  if(['pause','leicht','plan','beides'].includes(choice)){
   if((FW.wahl.wunsch||'plan')===choice)msg.textContent='Das ist bereits eingestellt. Du kannst es im nächsten Abschnitt ändern.';
   else {
    if(choice==='leicht'&&['pause','beides'].includes(FW.wahl.wunsch))msg.textContent+=' Das ersetzt die 20 Sekunden Zusatzpause.';
    if(choice==='pause'&&['leicht','beides'].includes(FW.wahl.wunsch))msg.textContent+=' Das ersetzt den Wunsch nach einem lockeren Einstieg.';
    box.append(apply);
   }
  }
 });
 apply.onclick=()=>{
  if(!valid()||!['pause','leicht','plan','beides'].includes(choice))return;
  const previous=FW.wahl.wunsch,selected=choice;
  review.querySelector('[data-wunsch="'+choice+'"]').click();
  msg.textContent=review.querySelector('[data-wunsch-info]').textContent;apply.remove();
  if(FW.wahl.wunsch!==selected)return;
  const undo=document.createElement('button');
  undo.type='button';undo.className='btn ghost';undo.dataset.kurzUndo='';
  undo.textContent='Änderung zurücknehmen';
  undo.onclick=()=>{
   if(!valid()||!undo.isConnected||FW.wahl.wunsch!==selected)return;
   const restored={...FW.wahl};
   if(previous===undefined)delete restored.wunsch;else restored.wunsch=previous;
   if(!fwMerken(owner,restored)){
    msg.textContent='Die Änderung konnte nicht zurückgenommen werden. Bitte versuche es erneut.';return;
   }
   FW.wahl=restored;
   review.querySelectorAll('[data-wunsch]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.wunsch===(previous||'plan'))));
   review.querySelector('[data-wunsch-info]').textContent='';
   fwPausenblick(review.closest('#fwHub'));
   reset();undo.remove();
   msg.textContent=previous==='beides'?'Zurückgenommen. Locker und 20 Sekunden Zusatzpause bleiben.':previous==='pause'?'Zurückgenommen. Deine 20 Sekunden Zusatzpause bleiben.':previous==='leicht'?'Zurückgenommen. Der lockere Einstieg bleibt.':'Zurückgenommen. Es gilt wieder dein Plan.';
   box.querySelector('summary').focus({preventScroll:true});
  };
  box.append(undo);undo.focus({preventScroll:true});
 };
}
function fwMonatscheck(h,slot,owner){
 const recap=h.querySelector('.fw-recap'),blocks=FW.d?.verlauf?.bloecke;
 if(!recap||recap.querySelector('.fw-monat')||!Array.isArray(blocks)||blocks.length!==4||
    !blocks.every(b=>Number.isInteger(b?.tage)&&b.tage>=0&&b.tage<=7&&Number.isInteger(b.minuten)&&b.minuten>=0))return;
 const [a,b,c,d]=blocks;
 if(!((a.tage+b.tage)&&(c.tage+d.tage)))return;
 const box=document.createElement('section');box.className='fw-monat';
 box.innerHTML='<h3>Wie passt dein Training in den Alltag?</h3><dl></dl>'+
  '<p>Was möchtest du für die nächste Einheit?</p><div class="fw-metriken"></div>'+
  '<p role="status"></p><button type="button" class="btn fw-haupt" hidden>Auf diesem Gerät übernehmen</button>';
 const list=box.querySelector('dl'),options=box.querySelector('div'),status=box.querySelector('[role=status]'),apply=box.querySelector('button');
 for(const [label,x,y] of [['Letzte 14 Tage',c,d],['14 Tage davor',a,b]]){
  const n=x.tage+y.tage,dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=label;dd.textContent=n+(n===1?' Trainingstag':' Trainingstage');
  if(blocks.some(b=>b.minuten>0))dd.textContent+=' · '+(x.minuten+y.minuten)+' Min. Cardio';
  list.append(dt,dd);
 }
 const valid=()=>owner===SVU?.id&&owner===FW.owner&&FW.wahl?.art==='coach'&&box.isConnected&&slot.isConnected;
 let next,prior;
 const reset=()=>{
  next=null;apply.hidden=true;status.textContent='';
  for(const btn of options.children)btn.setAttribute('aria-pressed','false');
 };
 for(const [key,label] of [['bleibt','So lassen'],['pause','Mehr Pause'],['leicht','Locker starten'],['plan','Nach Plan']]){
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.dataset.monat=key;options.append(btn);
  btn.onclick=()=>{
   if(!valid())return;
   reset();btn.setAttribute('aria-pressed','true');prior=FW.wahl.wunsch||'plan';
   const combine=(key==='pause'&&['leicht','beides'].includes(prior))||
     (key==='leicht'&&['pause','beides'].includes(prior));
   next=key==='bleibt'?prior:combine?'beides':key;
   status.textContent={plan:'Nach Plan, ohne Zusatzpause.',leicht:'Beim nächsten Start ist „Locker“ vorausgewählt.',pause:'Nach jedem Satz 20 Sekunden mehr Pause.',beides:'Locker starten und nach jedem Satz 20 Sekunden mehr Pause.'}[next];
   if(prior===next)status.textContent+=' Das ist bereits eingestellt.';
   else apply.hidden=false;
  };
 }
 apply.onclick=()=>{
  if(!valid()||!next||apply.hidden)return;
  if((FW.wahl.wunsch||'plan')!==prior){reset();status.textContent='Deine Einstellung hat sich geändert. Wähle bitte neu.';return}
  slot.querySelector('[data-wunsch="'+next+'"]').click();
  reset();status.textContent=slot.querySelector('[data-wunsch-info]').textContent;
 };
 recap.addEventListener('toggle',()=>{if(!recap.open)reset()});
 reset();recap.append(box);
}
function fwVorlieben(h){
 if(FW.demo){h.querySelector(".fw-optionen")?.remove();return}
 const slot=h.querySelector('.fw-optionen');if(!slot)return;
 const owner=FW.owner;
 slot.innerHTML='<summary>Meine Begleitung</summary>'+
 (FW.wahl?.art==='coach'?'<label>Ansprache<select><option value="ruhig">Ruhig</option><option value="direkt">Kurz und direkt</option></select></label><p>Was hat dir geholfen? Die letzte Auswahl bleibt nur auf diesem Gerät.</p><div class="fw-metriken"><button data-wunsch="pause">Mehr Pause</button><button data-wunsch="plan">Plan beibehalten</button><button data-wunsch="leicht">Weniger Belastung</button><button data-wunsch="beides">Locker mit mehr Pause</button></div><p data-wunsch-info role="status"></p>':'<p>Nur Trainingstagebuch aktiv.</p>')+
 '<small>Beim Zurücksetzen wird auch der lokale Verlauf für Laufband und Athletik gelöscht.</small><button type="button" class="btn ghost" data-aus>Wahl löschen und neu entscheiden</button>';
 const remember=document.createElement('label');
 remember.className='fw-pause-speichern';
 remember.innerHTML='<input type="checkbox" data-pause-speichern> Countdown nach Neustart fortsetzen';
 const info=document.createElement('small');
 const status=document.createElement('p');
 status.setAttribute('role','status');status.dataset.wahlStatus='';
 slot.querySelector('[data-aus]').after(status);
 info.textContent='Auf diesem Gerät bleiben Satz-ID, Tag und Pausenende. Bei verschobenen Übungen auch Plan-ID und Reihenfolge. Beim nächsten Öffnen wird eine abgelaufene Pause gelöscht.';
 slot.querySelector('[data-aus]').before(remember,info);
 const pairLabel=document.createElement('label'),pairInfo=document.createElement('small');
 pairLabel.className='fw-pause-speichern';
 pairLabel.innerHTML='<input type="checkbox" data-geraete-speichern> Gerätefolge nach Neustart behalten';
 pairInfo.textContent='Auf diesem Gerät bleiben Plan, Tag und verschobene Paare bis zum Abschluss oder nächsten Öffnen an einem anderen Tag. Ohne Gewichte und Wiederholungen.';
 info.after(pairLabel,pairInfo);
 const pairOpt=pairLabel.querySelector('input');
 const pairKey='fitinn:paare:erlaubt:'+owner;
 try{pairOpt.checked=localStorage.getItem(pairKey)==='1'}catch{}
 pairOpt.onchange=()=>{
  if(!owner||owner!==SVU?.id||owner!==FW.owner||!pairOpt.isConnected||FW.demo)return;
  status.textContent='';
  try{
   if(pairOpt.checked){
    localStorage.setItem(pairKey,'1');
    if(FW.d&&!fwPaarablage(FW.d,true)){
     localStorage.removeItem(pairKey);throw Error();
    }
   }else{
    localStorage.removeItem(pairKey);
    localStorage.removeItem('fitinn:paare:heute:'+owner);
   }
  }catch{
   pairOpt.checked=false;
   try{pairOpt.checked=localStorage.getItem(pairKey)==='1'}catch{}
   status.textContent='Gerätefolge konnte nicht gesichert oder gelöscht werden. Bitte erneut versuchen.';
  }
 };
 const opt=remember.querySelector('input');
 opt.checked=FW.wahl?.pauseMerken===true;
 opt.onchange=()=>{
  if(!owner||owner!==SVU?.id||owner!==FW.owner||!opt.isConnected)return;
  const choice={...FW.wahl,pauseMerken:opt.checked};
  if(!fwMerken(owner,choice)){opt.checked=!opt.checked;info.textContent='Gerätespeicher nicht verfügbar.';return}
  FW.wahl=choice;
  status.textContent='';
  if(!opt.checked){
   if(!fwPauseLokal('delete'))status.textContent='Fortsetzen ist aus. Die gespeicherte Pause konnte nicht gelöscht werden. Versuche es erneut.';
  }
  else if(FW.restzeit)fwPauseLokal('save',FW.d,FW.restzeit);
 };
 const tone=slot.querySelector('select');
 if(tone){const wrap=document.createElement('div');slot.querySelector('[data-aus]').before(wrap);fwLockerWahl(wrap,FW.d)}
 if(tone){
  fwMonatscheck(h,slot,owner);
  tone.value=FW.wahl.ton||'ruhig';
  tone.onchange=()=>{
   if(!tone.isConnected||owner!==SVU?.id||owner!==FW.owner||FW.wahl?.art!=='coach')return;
   const next={...FW.wahl,ton:tone.value};
   if(!fwMerken(owner,next)){
    tone.value=FW.wahl.ton||'ruhig';
    status.textContent='Die Ansprache konnte nicht gespeichert werden. Versuche es erneut.';return;
   }
   status.textContent='';FW.wahl=next;
  };
  slot.querySelectorAll('[data-wunsch]').forEach(b=>{
   b.setAttribute('aria-pressed',String((FW.wahl.wunsch||'plan')===b.dataset.wunsch));
   b.onclick=()=>{
    if(owner!==SVU?.id)return;
    if(!slot.isConnected||FW.owner!==owner||FW.wahl?.art!=='coach')return;
    h.querySelector('[data-kurz-undo]')?.remove();
    FW.wahl.wunsch=b.dataset.wunsch;
    const saved=fwMerken(owner,FW.wahl);
    const info=slot.querySelector('[data-wunsch-info]');
    const hint={beides:'Locker ist beim nächsten Start vorausgewählt. Dazu kommen 20 Sekunden mehr Pause je Satz.',pause:'20 Sekunden mehr Pause nach jedem Satz.',leicht:'Locker wird beim nächsten Training vorgeschlagen.',plan:'Dein Plan gilt wieder ohne zusätzliche Pausenzeit.'};
    info.textContent=saved?hint[b.dataset.wunsch]:'Nur für diese Sitzung. Speichern auf diesem Gerät war nicht möglich.';
    fwPausenblick(h);
    slot.querySelectorAll('[data-wunsch]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const note=h.querySelector('.fw-check')?.fwNeuBewerten?.();
    if(note)info.textContent+=' '+note;
   };
  });
 }
 slot.querySelector('[data-aus]').onclick=()=>{
  if(!slot.isConnected||!owner||owner!==SVU?.id||owner!==FW.owner)return;
  try{
   localStorage.removeItem('fitinn:paare:heute:'+owner);
   localStorage.removeItem(pairKey);
   sessionStorage.removeItem('fitinn:paare:tab');
   for(const kind of ['run','ath'])localStorage.removeItem('fitinn-zeit-v1:'+owner+':'+kind);
  }catch{status.textContent='Der lokale Trainingsverlauf konnte nicht gelöscht werden.';return}
  if(!fwPauseLokal('delete')||!fwMerken(owner,null)){
   status.textContent='Nicht alles konnte auf diesem Gerät gelöscht werden. Bitte erneut auf „Wahl löschen“ tippen.';
   return;
  }
  FW.wahl=null;fwZu();fwStart();
 };
}

// Eigene Pläne. Nur bestätigte Sätze zählen, unabhängig vom Standardplan.
function fwEigen(h,owner,valid){
 if(!valid()||h.querySelector('.fe-dialog'))return;
 const dlg=document.createElement('dialog');
 dlg.className='fe-dialog';dlg.setAttribute('aria-label','Individuell trainieren');
 h.append(dlg);dlg.showModal();
 let state,busy=false,timer,back,exited=false;
 const alive=()=>!exited&&dlg.isConnected&&valid()&&owner===SVU?.id;
 const close=()=>{exited=true;clearInterval(timer);clearInterval(guard);dlg.close();dlg.remove()};
 const guard=setInterval(()=>{if(!alive())close()},500);
 dlg.oncancel=e=>{e.preventDefault();if(!busy)back()};
 const el=(tag,text,parent=dlg,cls='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node
 };
 function btn(label,fn,parent=dlg,cls=''){
  const b=el('button',label,parent,cls);b.type='button';b.onclick=()=>{if(alive()&&!busy)fn()};return b
 }
 function ask(question,label,yes,cancel='Abbrechen'){
  if(!alive()||busy||dlg.querySelector('.fe-question'))return;
  const panel=el('dialog','',dlg,'fe-question');
  panel.setAttribute('aria-label',question);el('p',question,panel);
  const dismiss=()=>{panel.close();panel.remove()};
  panel.oncancel=e=>{e.preventDefault();e.stopPropagation();dismiss()};
  btn(cancel,dismiss,panel,'fe-main');
  btn(label,()=>{dismiss();yes()},panel);panel.showModal()
 }
 function page(title,prev=close){
  clearInterval(timer);dlg.replaceChildren();back=prev;
  const nav=el('div','',dlg,'fe-nav');
  btn(prev===close?'‹ Kabine':'‹ Zurück',prev,nav);el('small','FIT-INN',nav);
  const titleEl=el('h2',title);titleEl.tabIndex=-1;titleEl.focus({preventScroll:true});dlg.scrollTop=0;
  el('div','',dlg,'fe-error').setAttribute('role','alert')
 }
 function err(message){const out=dlg.querySelector('.fe-error');out.textContent=message;out.scrollIntoView({block:'nearest'})}
 async function send(action,data,done){
  if(!alive()||busy)return;
  busy=true;dlg.setAttribute('aria-busy','true');
  dlg.querySelectorAll('input,button').forEach(n=>n.disabled=true);
  try{
   const res=await sb.rpc('fitinn_individuell',{p_aktion:action,p_daten:{...data,konto:owner}});
   if(!alive())return;
   if(res.error||!res.data)throw res.error;
   state=res.data;done(state)
  }catch(e){
   if(!alive())return;
   err(e?.code==='42501'?'Für dieses Konto ist das Training nicht verfügbar.':e?.code==='23505'||e?.message?.includes('neu laden')?'Dein Training wurde geändert. Lade den Stand neu.':'Stand nicht bestätigt. Bitte erneut versuchen.');
   if(!dlg.querySelector('.fe-load'))btn('Stand neu laden',load,dlg,'fe-load')
  }finally{busy=false;dlg.removeAttribute('aria-busy');dlg.querySelectorAll('input,button').forEach(n=>n.disabled=false)}
 }
 const load=()=>send('lesen',{},home);
 const sets=p=>p.uebungen.flatMap(x=>Array.from({length:x.saetze},(_,i)=>({...x,nr:i+1})));
 const kg=x=>x.toLocaleString('de-DE',{maximumFractionDigits:3})+' kg';
 const date=x=>new Date(x).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Berlin'});
 const ref=p=>({plan:p.id,revision:p.revision});
 function home(){
  page('Meine Pläne');
  if(state.offen)btn('Fortsetzen · '+state.offen.titel,()=>send('lesen',{plan:state.offen.plan},train),dlg,'fe-main');
  for(const p of state.plaene){
   const b=btn(p.titel,()=>send('lesen',{plan:p.id},r=>detail(r.plaene.find(x=>x.id===p.id))),dlg,'fe-plan');
   el('small',p.uebungen.length+' Übungen · '+sets(p).length+' Sätze',b)
  }
  if(!state.plaene.length)el('p','Lege deine Übungen fest. Gewicht und Wiederholungen kannst du nach jedem Satz anpassen.');
  btn('+ Neuer Plan',()=>edit(),dlg,state.plaene.length?'':'fe-main');
  if(state.verlauf.length)btn('Letzte Einheiten',()=>send('lesen',{},()=>history()),dlg)
 }
 function history(){
  page('Letzte Einheiten',home);
  for(const l of state.verlauf)btn(date(l.ende)+' · '+l.titel,()=>summary(l,history))
 }
 function detail(p){
  if(!p)return home();
  page(p.titel,load);
  const eid=crypto.randomUUID();
  if(!state.offen)btn('Training starten',()=>send('start',{...ref(p),einheit:eid},train),dlg,'fe-main');
  else btn('Fortsetzen · '+state.offen.titel,train,dlg,'fe-main');
  for(const x of p.uebungen){
   const row=el('div',x.name,dlg,'fe-row');el('small',x.saetze+' × '+x.wdh+' · '+kg(x.kg),row)
  }
  btn('Plan bearbeiten',()=>edit(p));
  btn('Archivieren',()=>{ask('Plan archivieren? Deine bisherigen Einheiten bleiben erhalten.','Archivieren',()=>send('archiv',ref(p),home))});
  for(const l of state.verlauf.filter(l=>l.plan===p.id))btn(date(l.ende)+' · '+l.saetze.length+' Sätze',()=>summary(l,()=>detail(p)))
 }
 function input(parent,name,value,max,min=1){
  const label=el('label',name,parent),i=el('input','',label);
  i.required=true;i.value=value;i.autocomplete='off';
  if(max){i.type='number';i.inputMode=min?'numeric':'decimal';i.min=min;i.max=max;i.step=min?'1':'any'}
  else{i.maxLength=name==='Planname'?60:70;i.pattern='.*\\S.*'}
  return i
 }
 function edit(p){
  const cancel=()=>p?detail(p):home();
  page(p?'Plan bearbeiten':'Neuer Plan',()=>{ask('Änderungen verwerfen?','Verwerfen',cancel,'Weiter bearbeiten')});
  const id=p?.id||crypto.randomUUID(),f=el('form',''),title=input(f,'Planname',p?.titel||''),list=el('div','',f);
  function add(x={}){
   if(list.childElementCount>=20)return err('Maximal 20 Übungen pro Plan.');
   const row=el('div','',list,'fe-edit'),name=input(row,'Übung',x.name||'');
   const cols=el('div','',row,'fe-cols');
   input(cols,'Sätze',x.saetze??3,10);input(cols,'Wdh.',x.wdh??10,200);input(cols,'kg',x.kg??0,400,0);
   btn('Entfernen',()=>{if(list.childElementCount>1)row.remove();else err('Eine Übung muss bleiben.')},row);
   return name
  }
  (p?.uebungen||[{}]).forEach(add);
  btn('+ Übung',()=>add()?.focus(),f);
  el('button','Plan speichern',f,'fe-main').type='submit';
  f.onsubmit=e=>{
   e.preventDefault();
   const uebungen=Array.from(list.children,row=>{
    const [name,s,w,k]=row.querySelectorAll('input');
    return {name:name.value.trim(),saetze:+s.value,wdh:+w.value,kg:+k.value}
   });
   if(uebungen.reduce((a,x)=>a+x.saetze,0)>60)return err('Maximal 60 Sätze pro Plan.');
   send('plan',{plan:id,revision:p?.revision||0,titel:title.value.trim(),uebungen},r=>detail(r.plaene.find(x=>x.id===id)))
  }
 }
 // Nur frühere Einheiten derselben Planfassung, niemals spätere Ergebnisse.
 function prior(l,i){
  return state.verlauf.filter(v=>v.id!==l.id&&v.plan===l.plan&&v.revision===l.revision&&
   v.ende&&Date.parse(v.ende)<Date.parse(l.beginn)&&v.saetze[i])
 }
 function pace(l,n,x,history){
  const last=x.nr>1?l.saetze[n-1]:null;
  const previous=history[0]?.saetze[n];
  const note=last?'Voriger Satz heute · '+last.wdh+' × '+kg(last.kg):'';
  const recent=history.slice(0,2).map(v=>v.saetze[n]);
  let tip='';
  if(last&&(last.kg<x.kg||last.wdh<x.wdh)){
   tip='Du hast den letzten Satz angepasst. Übernimm die Werte, wenn sie sich gut angefühlt haben.'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh<x.wdh)){
   tip='In beiden letzten Einheiten waren es weniger Wiederholungen. Passt das Ziel noch?'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh===x.wdh)){
   tip='Zweimal genau im Plan. Heute zählt wieder die saubere Ausführung.'
  }
  if(note)el('small',note);
  if(tip)el('p',tip,dlg,'fe-tip');
  return last||previous||x
 }
 function train(){
  const l=state.offen;if(!l)return home();
  const all=sets(l),n=l.saetze.length,x=all[n],key={einheit:l.id,revision:n,plan:l.plan};
  page(x?x.name:'Alle Sätze erfasst',home);
  const finish=()=>send('ende',key,r=>summary(r.verlauf.find(v=>v.id===l.id),load));
  if(!x){btn('Training beenden',finish,dlg,'fe-main');return}
  el('p',l.titel+' · Satz '+(n+1)+' von '+all.length);
  const history=prior(l,n),prev=history[0]?.saetze[n];
  el('div',x.wdh+' × '+kg(x.kg),dlg,'fe-big');
  el('small','Plan · Satz '+x.nr+' von '+x.saetze);
  if(prev)el('small',date(history[0].ende)+' · '+prev.wdh+' × '+kg(prev.kg));
  const suggested=pace(l,n,x,history);
  const clock=el('div','00:00',dlg,'fe-big');
  const start=btn('Satz starten',()=>{
   const t=Date.now();start.remove();
   const tick=()=>clock.textContent=fwDauer(Math.floor((Date.now()-t)/1000));
   timer=setInterval(tick,250);
   const stop=btn('Stopp',()=>{
    clearInterval(timer);tick();stop.remove();
    const seconds=Math.floor((Date.now()-t)/1000);
    const f=el('form',''),cols=el('div','',f,'fe-cols');
    const w=input(cols,'Wdh.',suggested.wdh,200),k=input(cols,'kg',suggested.kg,400,0);
    if(suggested!==x)el('small',x.nr>1?'Vorbelegt wie im vorigen Satz.':'Vorbelegt wie beim letzten Mal.',f);
    el('button','Satz speichern',f,'fe-main').type='submit';
    f.onsubmit=e=>{e.preventDefault();send('satz',{...key,satz:{wdh:+w.value,kg:+k.value,sekunden:seconds>3600||seconds<0?0:seconds}},train)};
    btn('Satz verwerfen',train,f)
   },dlg,'fe-main');
   end.remove();back=()=>{ask('Ungespeicherten Satz verwerfen?','Verwerfen',train,'Weitertrainieren')};dlg.querySelector('.fe-nav button').onclick=()=>{if(!busy&&alive())back()}
  },dlg,'fe-main');
  const end=btn(n?'Früher beenden':'Training verwerfen',()=>{
   ask(n?'Mit den gespeicherten Sätzen abschließen?':'Leere Einheit verwerfen?',n?'Abschließen':'Verwerfen',()=>n?finish():send('verwerfen',key,home),'Weitertrainieren')
  })
 }
 function summary(l,prev){
  if(!l)return home();
  page(l.titel,prev);el('small',date(l.ende));
  const all=sets(l);
  el('div',l.saetze.length+' / '+all.length,dlg,'fe-big');el('p','Sätze erfasst');
  l.saetze.forEach((s,i)=>{
   const row=el('div',all[i].name+' · Satz '+all[i].nr,dlg,'fe-row');
   el('small',s.wdh+' × '+kg(s.kg)+(s.sekunden?' · '+fwDauer(s.sekunden):''),row);
   const v=prior(l,i)[0],old=v?.saetze[i];
   if(!old)return;
   const d=s.wdh-old.wdh;
   const label=s.kg!==old.kg?'Damals '+old.wdh+' × '+kg(old.kg):
    d===0?'Gleiche Wiederholungen und gleiches Gewicht':Math.abs(d)+(Math.abs(d)===1?' Wiederholung':' Wiederholungen')+(d>0?' mehr':' weniger')+' bei gleichem Gewicht';
   el('small',date(v.ende)+' · '+label,row,'fe-compare')
  });
  btn('Meine Pläne',load,dlg,'fe-main')
 }
 page('Meine Pläne');load()
}

(function(){var s=document.createElement('style');s.textContent="#fwHub{position:fixed;inset:0;z-index:55;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-b{max-width:520px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 28px);display:flex;flex-direction:column;gap:12px}\n#fwHub h2{margin:0;font-size:28px;line-height:1.1;color:var(--fw-fg,#f6f6f2)}#fwHub h3{margin:0 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub p{margin:0;line-height:1.45;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-kopf2{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:var(--fw-fg2,#c8d2e4);min-height:36px}\n#fwHub .fw-x{background:none;border:0;color:var(--fw-fg2,#c8d2e4);font:inherit;padding:8px 0;cursor:pointer}\n#fwHub .fw-auge{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub .fw-bahn{height:4px;border-radius:2px;background:var(--fw-li,rgba(255,255,255,.14));overflow:hidden}#fwHub .fw-bahn i{display:block;height:100%;background:var(--fw-or,#ff8731)}\n#fwHub .fw-fig{width:100%;aspect-ratio:4/3;max-height:34vh;border-radius:18px;overflow:hidden;background:transparent;border:0;padding:0;cursor:zoom-in}#fwHub .fw-fig[hidden]{display:none}\n#fwHub .fw-fig img,#fwHub .fw-fig video{width:100%;height:100%;object-fit:contain;display:block}\n#fwHub .fw-tipp{font-size:15px}#fwHub .fw-empf{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-ein{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}\n#fwHub .fw-zahl{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:16px;padding:10px;min-width:0}\n#fwHub .fw-zahl span{display:block;font-size:12px;color:var(--fw-fg2,#c8d2e4);margin-bottom:6px}\n#fwHub .fw-zahl div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n#fwHub .fw-zahl b{font-size:30px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-zahl button{width:44px;height:44px;border-radius:50%;border:1px solid var(--fw-li2,rgba(255,255,255,.22));background:none;color:var(--fw-fg,#f6f6f2);font-size:24px;line-height:1;cursor:pointer}\n#fwHub .fw-zahl button:active{transform:scale(.94)}\n#fwHub .fw-unten{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:8px}\n#fwHub#fwHub .btn{width:100%;min-height:52px;font-size:17px;border-radius:14px;box-shadow:none!important}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-or,#ff8731)!important;color:var(--fw-auf,#041127)!important;border-color:transparent!important}\n#fwHub#fwHub .btn.ghost{background:transparent!important;color:var(--fw-fg,#f6f6f2)!important;border:1px solid var(--fw-li2,rgba(255,255,255,.22))!important}\n#fwHub .fw-liste span:has(.fw-planbild:not([hidden])){align-items:center}\n#fwHub .fw-liste button.fw-planbild:not([hidden]){display:flex;align-items:center;gap:8px;min-height:54px;min-width:0;flex:1;background:none;border:0;text-align:left;color:inherit;font:inherit;padding:0}\n#fwHub .fw-planbild img{width:clamp(48px,16vw,84px);height:54px;object-fit:contain;flex:none}\n#fwHub .fw-planbild b{overflow-wrap:anywhere;line-height:1.26}\n#fwHub .fw-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n#fwHub .fw-liste li{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}\n#fwHub .fw-liste span{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#fwHub .fw-liste b{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-liste em{font-style:normal;font-size:13px;color:var(--fw-fg2,#c8d2e4);white-space:nowrap}#fwHub .fw-liste span.ok em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-ring{position:relative;width:min(62vw,240px);aspect-ratio:1;margin:8px auto}\n#fwHub .fw-ring svg{width:100%;height:100%;transform:rotate(-90deg)}#fwHub .fw-ring circle{fill:none;stroke-width:8}\n#fwHub .fw-r0{stroke:var(--fw-li,rgba(255,255,255,.14))}#fwHub .fw-r1{stroke:var(--fw-or,#ff8731);stroke-linecap:round;transition:stroke-dashoffset 1s linear}\n#fwHub .fw-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-pausenwahl:not([hidden]){display:flex;align-items:center;text-align:left;gap:12px;min-height:48px;font-size:15px;line-height:1.4;padding:6px 0;cursor:pointer;text-wrap:pretty}\n#fwHub .fw-pausenwahl[hidden]{display:none}\n#fwHub .fw-pausenwahl input{flex:none;width:23px;height:23px;accent-color:var(--fw-mint);margin:0}\n#fwHub .fw-pauseb{text-align:center}#fwHub .fw-pauseb .fw-kopf2{text-align:left}\n#fwHub .fw-rekord{font-weight:700;color:var(--fw-or,#ff8731);font-size:18px}\n#fwHub .fw-puls{display:inline-flex;align-items:center;gap:6px;font-size:13px}#fwHub .fw-puls b{font-size:18px;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-puls i{width:8px;height:8px;border-radius:50%;background:#e5484d;animation:fwPuls 1s ease-in-out infinite}\n@keyframes fwPuls{50%{transform:scale(1.5);opacity:.6}}\n#fwHub .fw-rpe{display:flex;flex-direction:column;gap:10px}#fwHub .fw-rpe span{display:flex;justify-content:space-between;gap:10px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rpe b{color:var(--fw-fg,#f6f6f2)}#fwHub .fw-rpe input{width:100%;accent-color:#ff8731;height:36px}\n#fwHub .fw-pkt{text-align:center;padding:10px 0}#fwHub .fw-pkt b{display:block;font-size:88px;line-height:1;color:var(--fw-or,#ff8731);font-variant-numeric:tabular-nums}\n#fwHub .fw-pkt span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n#fwHub .fw-drei div{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 4px;text-align:center}\n#fwHub .fw-drei b{display:block;font-size:24px;color:var(--fw-fg,#f6f6f2)}#fwHub .fw-drei span{font-size:12px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-cool{border-left:3px solid var(--fw-bl,#2f8bef);padding:4px 0 4px 12px}#fwHub .fw-cool b{color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-spitzen{margin-top:8px}#fwHub .fw-rang,#fwHub .fw-top{list-style:none;margin:0 0 10px;padding:0}\n#fwHub .fw-rang li,#fwHub .fw-top li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--fw-li,rgba(255,255,255,.14));color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rang li span,#fwHub .fw-top li span{flex:1;min-width:0}#fwHub .fw-rang b,#fwHub .fw-top b{color:var(--fw-fg,#f6f6f2);white-space:nowrap}\n#fwHub .fw-top em{font-style:normal;font-size:13px;min-width:64px;text-align:right}#fwHub li.ich span,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-link{background:none;border:0;padding:6px 0;color:var(--fw-fg2,#c8d2e4);text-decoration:underline;font:inherit;font-size:13px;cursor:pointer}\n#fwHub .fw-jetzt{animation:fwJetzt 1.2s ease-in-out infinite}@keyframes fwJetzt{50%{transform:scale(1.03)}}\n@media (prefers-reduced-motion:reduce){#fwHub .fw-jetzt,#fwHub .fw-puls i{animation:none}#fwHub .fw-r1{transition:none}}\n#fwHub .fw-puls[hidden]{display:none}\n#fwHub{--fw-floor:#071323;--fw-mint:#93efca;background:var(--fw-floor);font-variant-numeric:tabular-nums}\n#fwHub .fw-b{padding-inline:clamp(16px,5vw,28px)}\n#fwHub h2{font:800 clamp(33px,8.5vw,46px)/1.02 Heim,system-ui;letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:balance}\n#fwHub .fw-kopf2{min-height:46px}\n#fwHub .fw-x,#fwHub .fw-link{min-height:44px}\n#fwHub .fw-bahn i{background:var(--fw-mint)}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-family:Heim,system-ui;font-weight:800;letter-spacing:-.015em}\n#fwHub .fw-r1{stroke:var(--fw-mint)}\n#fwHub .fw-rang li.ich,#fwHub .fw-top li.ich,#fwHub li.ich b,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-top li,#fwHub .fw-rang li{padding-block:12px;overflow-wrap:anywhere}\n#fwHub .fw-unten .btn{min-height:50px;border-radius:14px!important}\n#fwHub .fw-liste li{padding-block:13px}\n#fwHub .fw-empf{padding:0}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-rekord{animation:fwBest .4s ease-out both}@keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}\n\n#fwHub h2{font:650 clamp(25px,6.8vw,32px)/1.13 InterV,system-ui;letter-spacing:-.035em;text-wrap:balance}\n#fwHub .fw-paar,#fwHub .fw-origin{font-size:14px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-empf p{font-weight:500;color:var(--fw-fg,#f6f6f2);text-wrap:pretty}\n#fwHub #fwVorschlag,#fwHub .fw-guide summary{display:flex;align-items:center;min-height:44px;border:0;background:none;color:var(--fw-mint);cursor:pointer;padding:0;text-align:left;font:600 15px/1.35 InterV,system-ui}\n#fwHub .fw-guide summary::before{content:'+';font-size:20px;margin-right:10px}\n#fwHub .fw-guide[open] summary::before{content:'−'}\n#fwHub .fw-guide li{line-height:1.55;margin-bottom:6px}\n#fwHub .fw-guide p{margin:8px 0}\n#fwHub .fw-ein{grid-template-columns:1fr;gap:8px}\n#fwHub .fw-zahl{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n#fwHub .fw-zahl span{margin:0;font-size:14px}\n#fwHub .fw-zahl b{min-width:66px;font-weight:550;font-size:26px;text-align:center}\n#fwHub .fw-zahl button{width:48px;height:48px;background:var(--fw-btn,#223653);border:none;flex:none}\n#fwHub .fw-zahl,#fwHub .fw-liste li,#fwHub .fw-drei div{background:var(--fw-sheet,#12243b);border:0;border-radius:14px}\n#fwHub#fwHub .btn{box-shadow:none!important;border:none!important;min-height:46px}\n#fwHub#fwHub .btn.ghost{background:var(--fw-sheet,#12243b)!important}\n#fwHub .fw-b button,#fwHub .fw-b input{min-height:44px}\n#fwHub .fw-b input{font-size:16px}\n#fwHub .fw-b p,#fwHub .fw-b li{text-wrap:pretty}\n#fwHub .fw-b .fw-kopf2{font-size:14px}\n#fwHub .fw-b .fw-liste b{font-weight:550}\n#fwHub .fw-top li.ich em,#fwHub .fw-rang li.ich b{color:var(--fw-or,#ff8731)}\n#fwHub .fi-msg:empty{display:none}\n@media(max-width:365px){#fwHub .fw-zahl div{width:100%}}\n@media(prefers-reduced-motion:reduce){#fwHub *{animation:none!important;transition:none!important}}\n\n#fwHub#fwHub .fw-b .fw-unten button.btn{border:0!important;box-shadow:none!important;font-weight:600!important;font-size:16px!important;min-height:50px!important}\n#fwHub .fw-satzb .fw-empf p{font-weight:450!important}\n#fwHub .fw-b .fw-zahl button{box-shadow:none!important}\n#fwHub .fw-b .fw-tipp{font-size:16px}\n\n#fwHub .fw-b{font-variant-numeric:tabular-nums}\n#fwHub .fw-b h2{font-size:clamp(23px,6.6vw,32px);font-weight:600;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-satzb{gap:9px}\n#fwHub .fw-satzb .fw-fig{height:clamp(145px,24svh,260px);aspect-ratio:auto;flex:none}\n#fwHub .fw-detail{margin:auto;padding-block-start:12px;width:min(96vw,840px);max-width:100%;border:none;padding:12px 0 0;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2);border-radius:18px;text-align:center}\n#fwHub .fw-detail::backdrop{background:#030a18}\n#fwHub .fw-detail img{width:100%;height:auto;max-height:76svh;object-fit:contain}\n#fwHub .fw-detail button{background:none;color:inherit;font:inherit;border:0;padding:14px;min-height:48px}\n#fwHub .fw-liste{gap:16px;counter-reset:paar}\n#fwHub .fw-liste li{position:relative;background:none;padding:0 0 0 38px;counter-increment:paar}\n#fwHub .fw-liste li::before{content:counter(paar,decimal-leading-zero);position:absolute;left:0;top:0;color:var(--fw-fg2,#c8d2e4);font-weight:450}\n#fwHub .fw-zahl b{font-size:29px;letter-spacing:-.03em}\n#fwHub .fw-ring{width:min(66vw,29svh,270px);margin:clamp(10px,4svh,36px) auto}\n#fwHub .fw-ring circle{stroke-width:5}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-weight:500;letter-spacing:-.055em;font-size:clamp(64px,19vw,90px)}\n#fwHub .fw-ergb .fw-drei div{background:none;padding:8px 0}\n#fwHub .fw-ergb .fw-best b,#fwHub .fw-b li.ich :is(span,b,em){color:var(--fw-or,#ff8731)}\n@media(prefers-reduced-motion:no-preference){\n  #fwHub .fw-ergb .fw-best{animation:fwBest .42s .91s both}\n  @keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}\n}\n\n#fwHub .fw-coach{overflow-wrap:anywhere}\n#fwHub .fw-coach button{min-height:44px}\n#fwHub .fw-coach strong{display:block;font-size:19px;line-height:1.3}\n#fwHub .fw-optionen.fw-coach small{color:var(--fw-fg2)!important;display:block;line-height:1.45;margin:10px 0}\n#fwHub .fw-coach .fw-metriken{display:flex;flex-wrap:wrap;gap:8px}\n/* Gesundheitsansicht. Die Akzentfarbe markiert die nächste Aktion. */\n/* Die Trainingsfläche behält in beiden App-Themes denselben Kontrast. */\n#fwHub{\n color-scheme:dark;\n --fw-bg:#1b2221;--fw-floor:var(--fw-bg);--fw-fg:#f1f5ef;--fw-fg2:#bed0c4;\n --fw-btn:#34453e;--fw-sheet:#26312e;--fw-mint:#bbd9b4;--fw-auf:#17241e;\n --fw-action:#c7dfbb;--fw-or:var(--fw-mint);--fw-li:rgba(193,225,209,.14);\n font-family:InterV,system-ui,sans-serif\n}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub#fwHub .btn.ghost{color:var(--fw-fg)!important;border:0!important;box-shadow:none!important}\n#fwHub .fw-b h2{font:800 clamp(30px,8.4vw,40px)/1.04 Heim,InterV,system-ui;letter-spacing:-.02em}\n#fwHub .fw-b .fw-paar,#fwHub .fw-b .fw-auge{font:750 11px/1.35 InterV,system-ui;color:var(--fw-mint);letter-spacing:.11em;text-transform:uppercase}\n#fwHub .fw-b .fw-tipp{color:var(--fw-fg2);font-size:15px}\n#fwHub .fw-b .fw-ein{background:var(--fw-sheet);border-radius:19px;gap:0;padding:2px 6px}\n#fwHub .fw-b .fw-ein .fw-zahl{padding:7px 8px}\n#fwHub .fw-b .fw-zahl button{color:var(--fw-fg)}\n#fwHub .fw-b .fw-liste li::before{color:var(--fw-mint);font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-bahn{height:3px}\n#fwHub .fw-b .fw-jetzt{animation:none}\n#fwHub .fw-b .fw-ring b{color:var(--fw-fg)}\n#fwHub .fw-b .fw-ergb,#fwHub .fw-b .fw-origin{color:var(--fw-fg2)}\n\n#fwHub .fw-week,#fwHub .fw-check,#fwHub .fw-geraet{display:grid;gap:12px;padding:12px 0}\n#fwHub .fw-geraet [data-pulsprobe]{width:100%;margin:4px 0 12px;font-size:16px;white-space:normal}\n#fwHub .fw-geraet [data-pulsprobe]+output:not([hidden]){display:block;color:var(--fw-mint);font-size:15px;line-height:1.45;margin:0 0 18px;text-wrap:pretty}\n#fwHub .fw-geraet .fw-metriken{margin-top:12px}\n#fwHub .fw-geraet[hidden]{display:none}\n#fwHub .fw-geraet summary{cursor:pointer;line-height:1.35;padding:12px 0;min-height:44px;box-sizing:border-box;color:var(--fw-mint)}\n#fwHub .fw-stats,#fwHub .fw-days,#fwHub .fw-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}\n#fwHub .fw-stats{grid-template-columns:repeat(3,minmax(0,1fr))}\n#fwHub .fw-stats span,#fwHub .fw-bars span{font-size:12px;color:var(--fw-fg2)}\n#fwHub .fw-stats b{display:block;font:800 40px/1.1 Heim,system-ui;color:var(--fw-fg)}\n#fwHub .fw-days i{height:6px;border-radius:4px;background:var(--fw-btn)}\n#fwHub .fw-days i.done,#fwHub .fw-tagesliste summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer}\n#fwHub .fw-tagesliste summary::after{content:'+'}\n#fwHub .fw-tagesliste[open] summary::after{content:'−'}\n#fwHub .fw-tagesliste ul{list-style:none;padding:0;margin:0;font-variant-numeric:tabular-nums}\n#fwHub .fw-tagesliste li{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;padding-block:6px;font-size:15px}\n#fwHub .fw-tagesliste b{font-weight:550;overflow-wrap:anywhere}\n#fwHub .fw-bars i{background:var(--fw-mint)}\n#fwHub .fw-bars{align-items:end;gap:2px;margin:12px 0}\n#fwHub .fw-bars span{display:grid;text-align:center;gap:5px;font-size:clamp(10px,2.7vw,12px);overflow-wrap:anywhere}\n#fwHub .fw-bars i{margin:auto;width:55%;border-radius:4px}\n#fwHub .fw-check div,#fwHub .fw-metriken{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-check button,#fwHub .fw-metriken button{border:0;flex:1;padding:8px 10px;background:var(--fw-sheet);color:var(--fw-fg);font:550 14px InterV,system-ui;border-radius:12px;min-height:48px;cursor:pointer}\n#fwHub :is(.fw-check,.fw-metriken) button[aria-pressed=true]{color:var(--fw-auf);background:var(--fw-action)}\n#fwHub .fw-check p,#fwHub .fw-geraet p,#fwHub .fw-week p{font-size:14px}\n#fwHub .fw-check h3{text-transform:none;color:var(--fw-fg);letter-spacing:0;font-size:18px;margin:0}\n#fwHub #fwLos:disabled{opacity:.42}\n\n#fwHub .fw-recap summary{min-height:44px;display:list-item;cursor:pointer;padding:12px 0;color:var(--fw-mint);font-weight:550}\n#fwHub .fw-recap p{font-size:14px;margin:9px 0}\n#fwHub .fw-blocks{display:grid;gap:14px;margin:20px 0}\n#fwHub .fw-blocks div{display:grid;grid-template-columns:1fr auto;gap:4px}\n#fwHub .fw-blocks :is(small,meter){grid-column:1/-1;width:100%;color:var(--fw-fg2)}\n#fwHub .fw-blocks meter::-webkit-meter-bar{border:0;background:var(--fw-btn)}\n#fwHub .fw-blocks meter::-webkit-meter-optimum-value{background:var(--fw-mint)}\n#fwHub .fw-emblems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;text-align:center}\n#fwHub .fw-emblems div{display:grid;gap:5px;align-content:start;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-emblems .earned{color:var(--fw-mint)}\n#fwHub .fw-emblems svg{width:min(88px,100%);margin:0 auto 4px}\n#fwHub .fw-emblems small{font-size:12px;text-wrap:balance}\n\n#fwHub .fw-stage{overflow-y:auto;overflow-x:hidden;touch-action:pan-y pinch-zoom;max-height:62svh;overscroll-behavior:contain}\n#fwHub .fw-stage img{display:block;max-width:none;max-height:none}\n#fwHub .fw-stage:is([data-pos=\"1\"],[data-pos=\"2\"]) img{width:200%}\n#fwHub .fw-views{display:flex;justify-content:center;flex-wrap:wrap}\n#fwHub .fw-views button{font-size:14px;padding:8px 11px;border-radius:12px}\n#fwHub .fw-views [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-reflex div{display:flex;flex-wrap:wrap;gap:6px}\n#fwHub .fw-reflex button{flex:auto;min-height:48px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);border:0;border-radius:12px;font:inherit;padding:8px}\n#fwHub .fw-reflex button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n\n#fwHub .fw-uhr{display:grid;align-items:center;grid-template-columns:1fr auto;gap:8px 18px;margin:12px 0}\n#fwHub .fw-uhr button{min-height:50px;border:0;border-radius:14px;background:#a7e6cb;color:#072e23;font:650 16px InterV,system-ui}\n#fwHub .fw-uhr output{font:650 30px InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-uhr small{grid-column:1/-1;text-wrap:pretty;line-height:1.45}\n#fwHub .fw-check div{flex-wrap:wrap}\n\n#fwHub :is(.fw-optionen,.fw-treff) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub :is(.fw-optionen,.fw-treff) :is(select,input){display:block;min-height:48px;font-size:16px;margin:6px 0;max-width:100%}\n#fwHub :is(.fw-optionen,.fw-treff) button{min-height:44px}\n#fwHub .fw-optionen [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .sv-jahr .sj-title h3{margin:7px 0;color:inherit;font-size:clamp(25px,7vw,34px);line-height:1.08;letter-spacing:-.02em;text-transform:none}\n#fwHub .sv-jahr p{margin:12px 0;font-size:15px}\n#fwHub .sv-jahr article p:first-of-type{color:inherit;font-size:16px}\n#fwHub .sv-jahr button,#fwHub .sv-jahr select{min-height:46px}\n#fwHub .fw-pausenpuls{font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums;margin:6px 0 12px;text-align:left}\n#fwHub .fw-pausenpuls[hidden]{display:none}\n#fwHub .fw-gurt[hidden]{display:none}\n#fwHub .fw-gurt{margin:12px 0;font-variant-numeric:tabular-nums;text-align:left}\n#fwHub details.fw-gurt>summary{min-height:44px;line-height:1.4;padding:12px 0;cursor:pointer;font-size:15px;font-weight:500}\n#fwHub details.fw-gurt>p{font-size:14px;line-height:1.45;color:var(--fw-fg2);margin:0 0 12px}\n#fwHub .fw-gurt>div{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#fwHub .fw-gurt small{font-size:13px;color:var(--fw-fg2);line-height:1.35}\n#fwHub .fw-pulsb{border:0;background:color-mix(in srgb,currentColor 8%,transparent);border-radius:14px;min-height:44px;padding:8px 14px;color:inherit;font:inherit;font-size:15px;cursor:pointer}\n#fwHub .fw-gurt svg{width:100%;height:auto;max-height:70px;display:block;margin:6px 0}\n#fwHub .fw-gurt path{stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n#fwHub .fw-gurt [hidden],#fwHub [data-fw-puls][hidden]{display:none!important}\n#fwHub .fw-puls i{animation:none}\n#fwHub .fw-gurt [data-now-bpm]{display:block;font-size:23px;line-height:1.2;color:var(--fw-fg);letter-spacing:-.03em}\n#fwHub .fw-gurt svg{color:var(--fw-akzent,currentColor)}\n#fwHub .fw-check button[hidden],#fwHub #fwFeedback:empty{display:none}\n#fwHub #fwFeedback{line-height:1.45;text-wrap:pretty;text-align:left}\n#fwHub #fwMerkeLocker{min-height:48px;flex:auto;width:100%}\n#fwHub .fw-rueckmeldung{margin:20px 0;color:var(--fw-fg)}\n#fwHub .fw-rueckmeldung p{font-size:15px;line-height:1.45;margin:6px 0 12px;color:var(--fw-fg2)}\n#fwHub .fw-rueckmeldung .fw-metriken button{min-height:48px;flex:1 1 144px;overflow-wrap:anywhere}\n#fwHub .fw-rueckmeldung button[aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-locker{margin:12px 0}\n#fwHub .fw-locker summary{padding:12px 0;min-height:48px;cursor:pointer}\n#fwHub .fw-locker p{margin:8px 0;font-size:15px}\n#fwHub .fw-locker .fw-metriken button{flex:1 1 144px;min-height:48px;overflow-wrap:anywhere}\n#fwHub .fw-reflex .fw-wochenwahl[hidden],#fwHub .fw-wochenwahl button[hidden]{display:none}\n#fwHub .fw-wochenwahl small{width:100%;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-wochenwahl small:empty{display:none}\n#fwHub .fw-satzkurve{margin:0 0 14px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve summary{cursor:pointer;min-height:46px;line-height:1.4;padding:12px 0;font-weight:600}\n#fwHub .fw-satzkurve svg{display:block;width:100%;height:auto;color:var(--fw-mint)}\n#fwHub .fw-satzkurve div{display:flex;justify-content:space-between}\n#fwHub .fw-satzkurve :is(p,div){font-size:13px;color:var(--fw-fg2);margin:4px 0}\n#fwHub .fw-check div:has([data-mode]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub :is(.fw-vergleich,.fw-note) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub .fw-vergleich table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;color:inherit}\n#fwHub .fw-vergleich caption{text-align:left;font-size:17px;font-weight:650;padding:18px 0 8px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td){text-align:left;vertical-align:top;padding:8px 3px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td):first-child{width:18%}\n#fwHub .fw-vergleich :is(th,small,span,p){color:var(--fw-fg2);font-weight:450;font-size:14px}\n#fwHub .fw-vergleich small{display:block;margin-top:3px}\n#fwHub .fw-vergleich tbody td:last-child{font-weight:650}\n#fwHub .fw-vergleich tbody tr:nth-child(odd){background:color-mix(in srgb,currentColor 6%,transparent)}\n#fwHub .fw-nacht{margin:0 0 16px}\n#fwHub .fw-nacht button{font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;min-height:48px;width:100%;padding:10px;border:0;border-radius:12px}\n#fwHub .fw-nacht strong{display:block;font-size:26px;font-variant-numeric:tabular-nums;margin:12px 0 4px}\n#fwHub .fw-nacht p{font-size:14px;color:var(--fw-fg2);margin:8px 0}\n#fwHub .fw-treff :is(.fw-slot,.fw-zusage,form){display:grid;gap:8px;margin:18px 0}\n#fwHub .fw-treff input{width:100%;min-height:48px;box-sizing:border-box}\n#fwHub .fw-treff button{min-height:48px;font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;border:0;border-radius:12px;padding:10px}\n#fwHub .fw-treff [data-treff]{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-treff .fw-slot p{margin:0}\n#fwHub .fw-treff input[type=time]{border:0;border-radius:12px;padding:8px 12px;color:inherit;background:var(--fw-sheet);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-pausenblick{font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums;color:var(--fw-fg);text-wrap:pretty}\n#fwHub [data-wunsch-info]:empty{display:none}\n\n#fwHub .fw-burpee[data-phase=\"0\"]{padding-bottom:12px}\n#fwHub .fw-burpee[data-phase=\"0\"] img{width:min(100%,44svh);margin-inline:auto}\n#fwHub .fw-burpee img[hidden]{display:none}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]){overflow:clip;position:relative;width:min(100%,72svh);margin:auto;aspect-ratio:1.2}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]) img{position:absolute;width:166.6667%;top:0;left:0}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_boden{left:-66.6667%;clip-path:inset(0 0 0 60%)}\n#fwHub .fw-burpee[data-pos=\"1\"] img.burpee_box{left:8.3333%;clip-path:inset(0 50% 0 0)}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_box{left:-75%;clip-path:inset(0 0 0 50%)}\n#fwHub .fw-vier{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:0 10px}\n#fwHub .fw-vier button:first-child{grid-column:1/-1}\n\n#fwHub .fw-uhr #fwAbbruch{grid-column:1/-1;background:var(--fw-sheet);color:var(--fw-fg);font-weight:550;min-height:46px;padding:8px 12px;text-wrap:balance}\n\n#fwHub .fw-heute{text-align:center;display:grid;gap:8px;min-width:0}\n#fwHub .fw-heute h2{font-size:clamp(21px,6vw,28px);line-height:1.13;font-weight:550;letter-spacing:-.035em;margin:0;text-wrap:balance}\n#fwHub .fw-heute .fw-pkt{padding:8px 0}\n#fwHub .fw-heute .fw-pkt span{letter-spacing:.08em;font-size:12px}\n#fwHub .fw-heute .fw-drei b{font-size:clamp(17px,5vw,23px);overflow-wrap:anywhere}\n#fwHub .fw-planstrich{display:flex;gap:clamp(2px,.85vw,4px);margin:4px 0 0}\n#fwHub .fw-planstrich i{flex:1;height:8px;border-radius:2px;background:var(--fw-li)}\n#fwHub .fw-planstrich .voll{background:var(--fw-or)}\n#fwHub .fw-heute p{margin:0;text-wrap:balance}\n#fwHub .fw-heute #fwEnergie{font-size:13px;color:var(--fw-fg2)}\n#fwHub .fw-ergb :is(.fw-note,.fw-punktinfo) summary{min-height:44px;cursor:pointer;display:list-item;line-height:1.4;padding-block:12px;box-sizing:border-box}\n#fwHub .fw-kurz .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:12px 0}\n#fwHub .fw-kurz [data-kurz=\"beides\"]{grid-column:1/-1}\n#fwHub .fw-kurz [role=\"status\"]{text-wrap:pretty}\n#fwHub .fw-kurz .btn{width:100%;margin-top:8px}\n#fwHub .fw-korr summary{padding:14px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-korr form{display:grid;gap:12px}\n#fwHub .fw-korr label{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#fwHub .fw-korr input{font-size:18px;font-variant-numeric:tabular-nums;color:var(--fw-fg);background:var(--fw-sheet);border:0;border-radius:12px;width:92px;min-height:48px;text-align:center}\n#fwHub .fw-korr~.fw-unten button:disabled{opacity:.42;cursor:default}\n#fwHub .fw-lastvergleich{font-size:15px;line-height:1.45;text-align:left;background:var(--fw-sheet);padding:14px;border-radius:14px;text-wrap:pretty;font-variant-numeric:tabular-nums}\n#fwHub .fw-historie summary{padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-historie select{display:block;width:100%;min-height:48px;font-size:16px;background:var(--fw-sheet);color:var(--fw-fg);border:0;border-radius:12px;padding:8px;margin:6px 0 10px}\n#fwHub .fw-historie details summary{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:15px}\n#fwHub .fw-historie i{grid-column:1/-1;background:var(--fw-or);height:5px;border-radius:3px}\n#fwHub .fw-historie details p{font-size:14px;line-height:1.55;margin:0 0 6px}\n#fwHub .fw-historie summary small{display:block;font-size:13px;font-weight:400;margin-top:3px}\n#fwHub .fw-historie summary b::after{content:'＋';padding-left:6px}\n#fwHub .fw-historie details[open] summary b::after{content:'−'}\n#fwHub .fw-wieder:not([hidden]){display:grid;gap:6px;padding:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-wieder small,#fwHub .fw-wieder span{color:var(--fw-fg2);font-size:14px}\n#fwHub .fw-wieder strong{font-size:22px;line-height:1.16;overflow-wrap:anywhere}\n#fwHub .fw-restzeit,#fwHub .fw-wieder .fw-restzeit{display:block;font-variant-numeric:tabular-nums;color:inherit;font-weight:600;margin-top:6px;font-size:16px}\n#fwHub .fw-wieder button{margin-top:8px;min-height:48px;width:100%}\n#fwHub .fw-zeiten{display:grid;gap:4px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-zeiten div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:16px}\n#fwHub .fw-zeiten strong{font-weight:600;color:var(--fw-or)}\n#fwHub .fw-zeiten p{font-size:14px;text-align:left}\n#fwHub .fw-zeiten p+div{margin-top:8px}\n#fwHub .fw-trendwahl{display:flex;flex-wrap:wrap;gap:4px}\n#fwHub .fw-trendwahl:has([data-trend=saetze]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub .fw-trendwahl button{flex:auto;min-height:46px;padding:7px;border:0;border-radius:12px;background:var(--fw-btn);color:inherit;font:inherit;font-size:15px}\n#fwHub .fw-trendwahl button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-delta{font-size:15px;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-blocks{font-variant-numeric:tabular-nums}\n#fwHub .fw-blocks meter[hidden]{display:none}\n#fwHub .fw-stage img[hidden],#fwHub .fw-detail .sv-bildfolge[hidden]{display:none}\n#fwHub .fw-detail .fw-winkel{margin-bottom:8px}\n#fwHub .fw-detail .fw-retry{min-height:44px;color:#abe3c9;background:#09241c;border-radius:12px;padding:8px 16px}\n#fwHub .fw-detail .fw-retry[hidden]{display:none}\n#fwHub .fw-detail .fw-views button{min-height:44px}\n#fwHub .fw-detail .fw-views+small:not([hidden]){display:block;margin:8px auto 4px;max-width:32ch;font-size:14px;line-height:1.4;text-wrap:balance}\n#fwHub .fw-guide :is(ol,ul){padding-inline-start:1.55em;margin:10px 0 18px}\n#fwHub .fw-guide li{padding-inline-start:4px;text-wrap:pretty}\n#fwHub .fw-guide li::marker{font-weight:700;color:var(--fw-fg2)}\n#fwHub .fw-guide h3{margin:18px 0 6px}\n#fwHub .fw-paarzeit:not([hidden]){display:block;margin-top:8px;font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-b .fw-ring{width:100%;aspect-ratio:auto;margin:22px auto;text-align:center}\n#fwHub .fw-b .fw-ring b{position:static;display:block;font-size:clamp(82px,14svh,124px);line-height:1;font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-ring::after{content:\"Sekunden\";font-size:15px;color:var(--fw-fg2)}\n#fwHub .fw-emblems .fw-zahl{display:block;font:600 32px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock]{margin:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock] div{font-size:15px;flex-wrap:wrap;gap:4px}\n#fwHub .fw-satzkurve [data-pulsblock] b{color:var(--fw-fg)}\n\n#fwHub .fw-pauseb .fw-ring small,#fwHub .fw-pauseb .fw-naechst small{display:block;color:var(--fw-fg2);font-size:15px;line-height:1.55}\n#fwHub .fw-pauseb .fw-ring.fw-final b{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-naechst b{display:block;font-size:clamp(20px,5.6vw,26px);font-weight:600;line-height:1.2;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 12px}\n#fwHub .fw-pauseb #fwTon{min-height:44px;padding:0 10px}\n#fwHub .fw-pauseb #fwMehr{grid-column:2;grid-row:1}\n#fwHub .fw-pauseb #fwKurzEnde,#fwHub .fw-pauseb .fw-pausenwahl{grid-column:1/-1}\n#fwHub .fw-pauseb .fw-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:end}\n#fwHub .fw-pauseb #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important}\n\n/* Studio: display type stays readable at arm's length. */\n#fwHub .fw-b.fw-pauseb{gap:6px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-pauseb .fw-ring{margin:clamp(4px,2svh,24px) auto}\n#fwHub .fw-pauseb .fw-ring #fwSek{\n display:grid;place-items:center;block-size:min(39svh,380px);\n font:620 min(70vw,37svh,330px)/.86 InterV,system-ui;\n font-variant-numeric:tabular-nums;letter-spacing:-.012em;text-indent:-.012em;\n color:var(--fw-fg);\n}\n#fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:min(98vw,43svh,410px)}\n#fwHub .fw-pauseb .fw-ring.fw-final #fwSek{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-ring.fw-long #fwSek{font-size:min(41vw,25svh,205px)}\n#fwHub .fw-pauseb .fw-ring.fw-wide #fwSek{font-size:min(30vw,22svh,162px)}\n#fwHub .fw-pauseb .fw-ring::after{content:none}\n#fwHub .fw-pauseb .fw-ring #fwPhase{font-size:16px;font-weight:550;letter-spacing:-.02em}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 8px;display:flex;flex-direction:column-reverse;gap:4px}\n#fwHub .fw-pauseb .fw-naechst b{font-size:clamp(23px,6.8vw,32px);font-weight:620;letter-spacing:-.04em}\n#fwHub .fw-pauseb .fw-check button:not([aria-pressed=true]){background:transparent;color:var(--fw-fg2);font-weight:500;padding:5px}\n#fwHub .fw-pauseb .fw-korr summary{font-size:14px;color:var(--fw-fg2);list-style:none}\n#fwHub .fw-pauseb .fw-korr summary::-webkit-details-marker{display:none}\n#fwHub .fw-pauseb .fw-unten{grid-template-columns:1.55fr 1fr;gap:6px}\n#fwHub#fwHub .fw-b.fw-pauseb .fw-unten #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important;font-size:15px!important}\n#fwHub .fw-satzb .fw-ein .fw-zahl input{font-size:clamp(42px,13vw,60px);font-weight:550;letter-spacing:-.055em;line-height:1.12}\n#fwHub .fw-satzb .fw-ein .fw-zahl>div{margin-inline-start:auto}\n#fwHub .fw-satzb #fwMessen{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-satzb #fwMessen:disabled{opacity:.55}\n#fwHub .fw-satzb #fwZeit{font-size:clamp(40px,12vw,56px);letter-spacing:-.045em;font-variant-numeric:tabular-nums}\n@media(max-height:720px){\n #fwHub .fw-pauseb .fw-ring #fwSek{block-size:27svh;font-size:min(66vw,26svh)}\n #fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:30svh}\n #fwHub .fw-pauseb .fw-ring{margin:0 auto}\n #fwHub .fw-b.fw-pauseb{gap:3px}\n}\n\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK){appearance:none;border:0!important;background:transparent!important;color:var(--fw-fg)!important;text-align:center;padding:0!important;min-height:52px;width:96px;font:550 clamp(36px,10.5vw,43px)/1.15 InterV,system-ui!important;font-variant-numeric:tabular-nums!important;border-radius:10px;box-shadow:none!important}\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK):focus{outline:2px solid var(--fw-mint);outline-offset:1px}\n#fwHub .fw-satzb .fw-ein #fwK:is([aria-invalid=true],.fw-wide){font-size:29px!important}\n\n/* Messung im Studio */\n#fwHub .fw-b.fw-live{gap:8px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-live>:not(.fw-kopf2,.fw-bahn,.fw-paar,h2,.fw-ansatz,.fw-uhr,.fw-gurt){display:none!important}\n#fwHub .fw-live .fw-uhr{display:contents}\n#fwHub .fw-live #fwZeit{order:1;display:block;text-align:center;margin:auto 0;font:550 min(29vw,18svh,148px)/1.12 InterV,system-ui;letter-spacing:-.055em;font-variant-numeric:tabular-nums}\n#fwHub .fw-live .fw-gurt{order:2}\n#fwHub .fw-live #fwMessinfo{order:3;text-align:center;color:var(--fw-fg2)}\n#fwHub .fw-live #fwMessen{order:4;min-height:68px;font-size:21px;font-weight:600;border-radius:20px}\n#fwHub .fw-live #fwAbbruch{order:5;background:transparent;color:var(--fw-fg2)}\n#fwHub .fw-live .fw-ansatz{font-size:18px;font-weight:550;font-variant-numeric:tabular-nums}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-live #fwZeit{animation:fwFokus .24s ease-out}\n @keyframes fwFokus{from{transform:translateY(6px);opacity:.7}to{transform:none;opacity:1}}\n}\n\n#fwHub #fwVorPause{display:flex;align-items:center;justify-content:space-between;font-size:16px;color:var(--fw-fg2);padding:0 2px}\n#fwHub #fwVorPause b{font-size:23px;letter-spacing:-.03em;color:var(--fw-fg);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-bestaetigen>:is(.fw-tipp,.fw-empf,.fw-fig,.fw-guide,.fw-historie){display:none}\n#fwHub .fw-bestaetigen #fwMessen{background:transparent;color:var(--fw-fg2);text-align:left;padding:0}\n#fwHub .fw-bestaetigen .fw-uhr{margin:0}\n#fwHub .fw-bestaetigen #fwZeit{font-size:30px}\n#fwHub .fw-bestaetigen #fwMessinfo{font-size:15px}\n\n#fwHub .fw-ergb .fw-unten{margin-top:0;padding:0}\n#fwHub .fw-ergb .fw-direktvergleich{display:grid;gap:3px;text-align:left}\n#fwHub .fw-direktvergleich b{font-size:20px;letter-spacing:-.03em;color:var(--fw-fg)}\n#fwHub .fw-direktvergleich small{font-size:14px}\n#fwHub .fw-ergb .fw-cool{border:0;padding:8px 0}\n#fwHub .fw-ergb .fw-heute #fwPkt{font-size:clamp(76px,24vw,110px);line-height:1;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-startb>.fw-unten{margin-top:0;padding:0}\n#fwHub .fw-startb .fw-origin strong{display:block;color:var(--fw-fg);font-size:21px;letter-spacing:-.03em;line-height:1.2;margin:4px 0 6px}\n#fwHub .fw-startb>.fw-check{margin:0;padding:0}\n#fwHub .fw-startb .fw-paarzeit{font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-startb .fw-check button[data-mode][aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-startb .fw-check h3{margin:6px 0}\n#fwHub .fw-startb>.fw-unten:empty{display:none}\n\n#fwHub .fw-optionen label.fw-pause-speichern{display:flex;align-items:center;gap:12px;min-height:48px;color:var(--fw-fg);font-size:16px}\n#fwHub .fw-optionen .fw-pause-speichern input{width:22px;height:22px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-kurzprofil form,#fwHub .fw-kurzprofil [data-historie]:not([hidden]){display:grid;gap:12px;min-width:0}\n#fwHub .fw-kurzprofil label{display:grid;gap:5px;font-size:15px;min-width:0}\n#fwHub .fw-kurzprofil :is(input,select){min-width:0;box-sizing:border-box;width:100%;border:0;border-radius:12px;padding:12px;font:inherit;font-size:16px;min-height:48px;color:var(--fw-fg);background:var(--fw-sheet)}\n#fwHub .fw-kurzprofil summary{min-height:44px;line-height:1.35}\n\n#fwHub .fw-kurzprofil fieldset{margin:0 0 16px;min-width:0;padding:0;border:0;display:grid;gap:10px}\n#fwHub .fw-kurzprofil legend{font-weight:620;padding:0 0 10px}\n#fwHub .fw-kurzprofil [data-treffer]{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-kurzprofil [data-treffer]:empty{display:none}\n#fwHub .fw-kurzprofil [data-treffer] button{min-height:44px;background:var(--fw-action);color:var(--fw-auf);border:none;border-radius:14px;padding:8px 12px;font:inherit}\n\n#fwHub .fw-emblems .fw-medaille{display:block;width:min(84px,92%);aspect-ratio:1;margin:0 auto 4px;background:url('./fitness/medaillen.webp') no-repeat;background-size:300% 100%}\n#fwHub .fw-emblems div:not(.earned) .fw-medaille{filter:grayscale(1);opacity:.43}\n#fwHub .fw-emblems{margin:16px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-emblems b{color:var(--fw-fg);font-size:15px}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-ergb .earned .fw-medaille{animation:fwPraegung .4s ease-out backwards}\n@keyframes fwPraegung{from{transform:translateY(6px) scale(.93);opacity:.25}to{transform:none;opacity:1}}}\n\n#fwHub .fw-startb>.fw-unten:not(:empty){\n --fw-fg:#f1f5ef;--fw-fg2:#bed0c4;--fw-action:#c7dfbb;--fw-auf:#17241e;\n background:#1b2221;color:var(--fw-fg);padding:16px;border-radius:22px;gap:10px\n}\n#fwHub .fw-startb>.fw-unten .fw-origin{color:#c3d6c9;margin:0}\n#fwHub .fw-startb>.fw-unten #fwLos{background:#c7dfbb!important;color:#17241e!important}\n\n#fwHub .fw-energy-choice{display:flex;align-items:center;gap:12px;min-height:44px;font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-energy-choice input{width:21px;height:21px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-watch{color:var(--fw-fg2);font:450 14px/1.45 InterV,system-ui;text-align:center}\n#fwHub .fw-watch summary{min-height:44px;display:grid;place-items:center;cursor:pointer;color:var(--fw-mint)}\n#fwHub .fw-watch button{min-height:44px}\n#fwHub .fw-watch [role=status]{font-variant-numeric:tabular-nums;color:var(--fw-fg)}\n\n#fwHub .fw-watch select{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:48px;padding:8px 12px;border:0;border-radius:12px;appearance:auto!important;-webkit-appearance:auto!important;color-scheme:dark;background:#293b35!important;color:#eef6eb!important;border:0!important;font:500 16px/1.3 InterV,system-ui!important;text-overflow:ellipsis}\n\n#fwHub .fw-watch p{margin:6px 0 12px;text-wrap:pretty}\n#fwHub .fw-watch #fwUhrTitel{margin-bottom:0;font-size:13px}\n\n#fwHub .fw-monat{margin-top:24px;text-align:left;line-height:1.45}\n#fwHub .fw-monat h3{font:600 19px/1.2 InterV,system-ui;text-wrap:balance}\n#fwHub .fw-monat dt{margin-top:12px;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-monat dd{margin:0;font:550 16px/1.5 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-monat .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#fwHub .fw-monat button{min-height:46px}\n#fwHub .fw-monat [role=status]{text-wrap:pretty}\n#fwHub .fw-monat [hidden],#fwHub .fw-monat [role=status]:empty{display:none!important}\n\n#fwHub .fw-uhr #fwMessinfo{color:var(--fw-fg2,#c4d2cb)!important;opacity:1}\n\n#fwHub .fw-check .fw-vorher{display:block;color:var(--fw-fg2);font:500 13px/1.35 InterV,system-ui;text-align:center;text-wrap:balance;margin:0 0 8px}\n\n#fwHub .fw-tausch{margin:8px 0 12px}\n#fwHub .fw-tausch summary{min-height:44px;display:flex;align-items:center;justify-content:center;color:var(--fw-fg2)}\n#fwHub .fw-satzb details.fw-tausch>button.btn{display:flex;align-items:center;justify-content:center;min-height:46px;width:100%!important;margin:10px 0 0!important}\n#fwHub .fw-satzb details.fw-tausch>button.btn:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub .fw-tausch p{line-height:1.45;text-wrap:pretty}\n\n#fwHub .fw-zeitbudget{padding:12px 0}\n#fwHub .fw-zeitwahl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n#fwHub .fw-zeitwahl button{flex:1 0 64px;min-height:44px;font:600 14px InterV,system-ui;font-variant-numeric:tabular-nums;border:0;border-radius:12px;background:#303c39;color:#edf4ed}\n#fwHub .fw-zeitwahl button[aria-pressed=true]{background:#c5e0bb;color:#17221e}\n#fwHub .fw-zeitbudget .fw-zeitinfo{font-size:15px;line-height:1.45;margin:10px 0 0;text-wrap:pretty}\n\n#fwHub .fw-messstand{display:grid;gap:4px;padding-block:14px 4px;line-height:1.3}\n#fwHub .fw-messstand small{color:var(--fw-fg2);font-size:14px;text-wrap:pretty}\n#fwHub .fw-messstand strong{color:inherit;font-size:clamp(26px,8vw,38px);font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n\n#fwHub .fw-einsatz{text-align:left;margin:18px 0}\n#fwHub .fw-einsatz h3{font:600 19px/1.3 InterV,system-ui;color:#fafbf8;margin:0 0 8px}\n#fwHub .fw-einsatz div{padding:10px 0 10px 15px;position:relative}\n#fwHub .fw-einsatz div:before{content:'';position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:4px;background:#b9dfbd}\n#fwHub .fw-einsatz strong,#fwHub .fw-last output{display:block;color:#b9dfbd;font:600 17px/1.4 InterV,system-ui}\n#fwHub .fw-einsatz span,#fwHub .fw-last p{display:block;color:#d4dfda;font:450 14px/1.5 InterV,system-ui;text-wrap:pretty}\n#fwHub .fw-last{text-align:left;margin:14px 0;color:#f5faf7}\n#fwHub .fw-last summary{cursor:pointer;min-height:44px;padding:12px 0;font:600 16px/1.3 InterV,system-ui}\n#fwHub .fw-last :is(select,input){display:block;width:100%;box-sizing:border-box;min-height:48px;color:#fff;background:#293b35;font:500 17px InterV,system-ui;border:none;border-radius:12px;padding:10px;margin:6px 0 14px}\n\n#fwHub .fw-vergleich caption .fw-volumen{display:block;margin-top:6px;font-size:14px;font-weight:400;line-height:1.45;font-variant-numeric:tabular-nums;color:inherit}\n\n#fwHub button.fw-fehlbild,#fwHub .fw-satzb button.fw-fehlbild{width:100%;height:auto;min-height:48px;aspect-ratio:auto;padding:12px;background:#233531;color:#c3efda;font:600 15px/1.3 system-ui;border:0;border-radius:14px;cursor:pointer}\n\n#fwHub .fw-ordeninfo>summary{display:flex;align-items:center;min-height:48px;color:var(--fw-mint);cursor:pointer;font-size:15px;text-align:left}\n#fwHub .fw-ordeninfo>summary::after{content:'+';margin-left:auto;padding-left:8px}\n#fwHub .fw-ordeninfo[open]>summary::after{content:'−'}\n#fwHub .fw-ergb .fw-ordeninfo p,#fwHub .fw-recap .fw-ordeninfo p{margin:0 0 14px;text-align:left;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-ordeninfo .fw-ordenziel{color:var(--fw-mint)}\n\n#fwHub .fw-entwurf{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0}\n#fwHub .fw-entwurf p{grid-column:1/-1;margin:0;font-size:15px;text-align:center;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzb .fw-entwurf button{color:inherit;background:transparent;font:600 15px/1.3 system-ui;border:none;border-radius:14px;min-height:46px;padding:8px;cursor:pointer}\n#fwHub .fw-satzb .fw-entwurf button:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub :is(.fw-live,.fw-bestaetigen) .fw-entwurf{display:none}\n\ndialog.fw-zeitart .fw-drittel{display:block;width:100%;margin-block:8px;text-align:left}\ndialog.fw-zeitart .fw-drittel button{min-height:46px;width:100%;font-size:16px}\ndialog.fw-zeitart .fw-drittel strong{display:block;font:600 15px/1.4 system-ui;margin-top:12px}\ndialog.fw-zeitart .fw-drittel .fw-drittelwerte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding-block:8px}\ndialog.fw-zeitart .fw-drittelwerte span{font:400 14px/1.4 system-ui}\ndialog.fw-zeitart .fw-drittelwerte b{display:block;font:600 20px/1.3 system-ui;font-variant-numeric:tabular-nums}\n\n#fwHub dialog.fw-zeitart .fw-drittel small{display:block;color:#c5d3cd;text-transform:none;letter-spacing:0;font:400 14px/1.45 system-ui;text-wrap:pretty}\n#fwHub dialog.fw-zeitart .fw-drittelwerte b{color:#c7dfbb}\n\n#fwHub .fw-geraet [data-datencheck]{display:block;width:100%;min-height:48px;white-space:normal;font-size:16px;margin-block:12px}\n#fwHub .fw-datenstand{font-size:15px;line-height:1.45;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-datenstand>div{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 8px;padding:6px 0}\n#fwHub .fw-datenstand strong{color:var(--fw-mint);font-weight:600}\n\n#fwHub .fw-stage:not(.fw-burpee){width:min(100%,var(--fw-pair-width,100%));margin-inline:auto}\n#fwHub .fw-stage:not(.fw-burpee):is([data-pos=\"1\"],[data-pos=\"2\"]){width:min(100%,calc(var(--fw-pair-width,124svh) / 2))}\n\n#fwHub [data-energie-retry],dialog.fw-zeitart [data-nachpruefen]{min-height:48px;width:100%;font-size:16px;white-space:normal;text-wrap:balance}\n\n#fwHub .fw-bildhinweis:not([hidden]){display:grid;place-items:center;min-height:4.2em;line-height:1.4;font-size:16px;max-width:36ch;margin:4px auto;padding-inline:14px;text-wrap:balance;overflow-wrap:anywhere}\n\n#fwHub dialog.fw-zeitart output .fw-messphase{display:block;text-align:left;padding-block:10px;font:500 16px/1.5 system-ui;color:#f8fbfa;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase small,#fwHub dialog.fw-zeitart .fw-messtag{display:block;text-align:left;font:400 13px/1.5 system-ui;color:#c5d3cd;text-transform:none;letter-spacing:0;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase strong{display:inline;font:650 16px/1.5 system-ui;color:#bce6ce;margin:0}\n#fwHub dialog.fw-zeitart .fw-messphase span{display:inline-block;margin-inline-start:10px;max-width:100%;vertical-align:top}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-fehlt{color:#f3d09d;font-size:14px}\n\n#fwHub .fw-kabine button{ text-wrap:balance;letter-spacing:-.02em }\n#fwHub .fw-kabine button img{object-position:68% center}\n#fwHub .fw-kabine button small{letter-spacing:normal;text-wrap:pretty}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen){gap:6px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-fig:not(.fw-fehlbild){height:clamp(128px,18svh,200px)}\n#fwHub .fw-satzb .fw-empf:has(>p:only-child:empty){display:none}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-uhr{margin:2px 0;gap:5px 12px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-origin{margin:4px 0}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .in-kabine .fw-kabine button{animation:fwAnkommen .32s ease-out backwards}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(2){animation-delay:45ms}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(3){animation-delay:90ms}\n @keyframes fwAnkommen{from{opacity:0;transform:translateY(9px)}}\n}\n#fwHub dialog.fe-dialog{\n position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(100%,520px);height:min(100dvh,840px);max-width:100%;max-height:100dvh;\n color-scheme:dark;background:#161c1b;color:#f7faf6;border:0;border-radius:22px;overscroll-behavior:contain;\n padding:max(20px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));text-align:left;\n font:400 16px/1.45 system-ui;overflow:auto;overflow-wrap:anywhere;font-variant-numeric:tabular-nums\n}\n#fwHub .fe-dialog::backdrop{background:#050a09ce}\n#fwHub .fe-dialog :is(h2,.fe-big){font:550 clamp(30px,8vw,42px)/1.1 system-ui;letter-spacing:-.045em;color:#f6faf4;margin:22px 0 16px;text-transform:none;text-wrap:balance}\n#fwHub .fe-dialog .fe-big{font-size:clamp(36px,10vw,54px);color:#c4e1b8;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog :is(small,label,p){display:block;font:400 15px/1.45 system-ui;color:#b9c9c1;margin:6px 0;text-transform:none;letter-spacing:0}\n#fwHub .fe-dialog :is(button,input){box-sizing:border-box;width:100%;border:0;border-radius:15px;box-shadow:none;background:#27312e;color:#f6faf6;min-height:50px;padding:12px;margin:6px 0;font:550 16px/1.35 system-ui;text-transform:none;font-variant-numeric:tabular-nums;letter-spacing:0}\n#fwHub .fe-dialog input{background:#101615;font-size:18px}\n#fwHub .fe-dialog .fe-main{background:#c5e1b8;color:#14251e;margin-top:18px}\n#fwHub .fe-dialog :is(.fe-plan,.fe-row){text-align:left;padding:16px;font-size:19px}\n#fwHub .fe-dialog .fe-row{border-bottom:1px solid #35403c;padding-left:0}\n#fwHub .fe-dialog .fe-nav{display:flex;align-items:center;justify-content:space-between}\n#fwHub .fe-dialog :is(.fe-nav,.fe-edit) button{width:auto;margin:0;padding:4px 0;min-height:44px;background:transparent;color:#c5e1b8}\n#fwHub .fe-dialog .fe-cols{display:flex;gap:10px}\n#fwHub .fe-dialog .fe-cols label{flex:1;min-width:0}\n#fwHub .fe-dialog .fe-edit{padding:10px 14px;background:#202927;border-radius:18px;margin-block:12px}\n#fwHub .fe-dialog .fe-error{color:#ffc49c}\n#fwHub .fe-dialog :disabled{opacity:.65}\n@media(max-width:520px){#fwHub dialog.fe-dialog{border-radius:0}}\n\n#fwHub .fe-dialog .fe-question{box-sizing:border-box;width:min(90vw,360px);padding:22px;border:none;border-radius:22px;background:#1a2220;color:#fff;margin:auto}\n#fwHub .fe-dialog .fe-question::backdrop{background:#050a09bf}\n#fwHub .fe-dialog .fe-question p{color:#fafbf8;font-size:19px;text-wrap:balance}\n\n#fwHub .fe-dialog .fe-tip{color:#d8e9d0;text-wrap:pretty;margin:16px 0}\n#fwHub .fe-dialog .fe-compare{color:#c5e1b8;text-wrap:pretty}\n";document.head.appendChild(s);})();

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
      if(run!==r||r.owner!==owner())return;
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
  let session=0;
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
    const uid=owner(),epoch=session;
    if(!uid)throw new Error('Anmeldung erforderlich.');
    const fix=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,err=>no(new Error(gpsProblem(err))),
      {enableHighAccuracy:true,maximumAge:0,timeout:14000}));
    if(uid!==owner()||epoch!==session)throw new Error('Das Konto hat gewechselt.');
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
