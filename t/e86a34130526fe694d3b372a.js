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
    ${fwRueckblick(d.verlauf,e.fertig===true)}
    ${fwSpitzenHtml(d)}
    </div>`;
  if(e.fertig)fwFotoImpuls(h.querySelector('.fw-ergb'),FW.owner,{art:'kraft',tag:typeof e.tag==='string'?e.tag.slice(0,10):null});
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
   fwLast(slot,()=>FW.owner===owner&&owner===SVU?.id&&FW.d===d&&!window.__svbcOut,null,e.rpe,e.id);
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
    let seq=0,shown=false,expiry,retry,task=null,tick;
    function cancelRetry(){
      clearInterval(tick);clearTimeout(task);task=null;retry?.remove();retry=null;
    }
    function offerRetry(id){
      if(!valid(id)||today(Date.now()+30000)!==day)return false;
      retry=document.createElement('button');
      retry.type='button';retry.className='btn ghost';retry.dataset.energieRetry='';
      const text='In 30 Sekunden erneut prüfen';
      retry.textContent=text;energy.after(retry);
      retry.onclick=()=>{
        if(!valid(id)||!retry?.isConnected)return;
        if(task!==null){clearInterval(tick);clearTimeout(task);task=null;retry.removeAttribute('aria-label');retry.textContent=text;return}
        const due=Date.now()+30000;
        if(today(due)!==day){cancelRetry();energy.textContent='Heute bleibt zu wenig Zeit für eine Nachprüfung.';return}
        retry.setAttribute('aria-label','Nachprüfung abbrechen');
        const refresh=()=>{
          if(!valid(id)||!retry?.isConnected){cancelRetry();return}
          retry.textContent='Abbrechen · '+Math.max(0,Math.ceil((due-Date.now())/1000))+' s';
        };
        tick=setInterval(refresh,1000);refresh();
        const timer=setTimeout(()=>{
          if(timer!==task)return;
          const ready=valid(id)&&retry?.isConnected&&!retry.closest('[hidden],[inert],[aria-hidden="true"]')&&retry.getClientRects().length&&Math.abs(Date.now()-due)<5000;
          cancelRetry();
          if(ready)readEnergy(true);
        },30000);
        task=timer;
      };
      return true;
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
        if(!shown&&!automatic&&offerRetry(id))energy.textContent+=' Lass das Ergebnis für die Nachprüfung geöffnet.';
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
 let generation=0,lock=null,pending=false;
 const release=()=>{generation++;pending=false;lock?.release().catch(()=>{});lock=null};
 const valid=()=>running()&&clock.isConnected&&owner===FW.owner&&owner===SVU?.id&&!document.hidden;
 const refresh=async()=>{
  if(!valid()){release();return}
  if(pending||(lock&&!lock.released))return;
  const id=generation;
  pending=true;
  try{
   const next=await navigator.wakeLock.request('screen');
   if(id===generation&&valid()&&!next.released)lock=next;else await next.release();
  }catch{} // The device may decline while saving power.
  finally{if(id===generation)pending=false}
 };
 const events=[[document,'visibilitychange'],[window,'focus'],[window,'pageshow']];
 for(const [target,event] of events)target.addEventListener(event,refresh);
 FW.displayStop=()=>{
  for(const [target,event] of events)target.removeEventListener(event,refresh);
  release();
 };
 refresh();
}
function fwZeitEnde(){FW.zeit?.liveStop?.();fwDisplayAus();clearInterval(FW.takt);FW.zeit=null}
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
function fwUhr(h,mehr,validate,remember){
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
   clearInterval(FW.takt);t.liveStop?.();t.aktiv=false;t.ende=Date.now();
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
  remember?.(true);
  screen.querySelector('.fw-entwurf')?.remove();
  clearInterval(FW.takt);screen.querySelector('#fwVorPause')?.remove();
  const target=document.createElement('p'),kg=screen.querySelector('#fwK');
  target.className='fw-ansatz';
  target.textContent='Geplant · '+screen.querySelector('#fwW').value+' Wdh.'+(kg?.value?' · '+kg.value+' kg':'');
  screen.querySelector('h2').after(target);
  screen.classList.remove('fw-bestaetigen');screen.classList.add('fw-live');h.scrollTop=0;
  FW.zeit={aktiv:true,startMs:Date.now(),start:performance.now(),tag:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}),id:crypto.randomUUID(),summe:0,anzahl:0,spitze:0};
  b.textContent='Zeit stoppen';ok.disabled=true;h.querySelector('#fwUeb').disabled=true;msg.textContent=mehr?'Mit dem Zeitstopp beginnt die Pause.':'Letzter Satz. Danach kannst du abschließen.';
  const liveZeit=FW.zeit;if(typeof fwTeamZeit==="function")liveZeit.liveStop=fwTeamZeit(()=>FW.zeit===liveZeit&&liveZeit.aktiv&&b.isConnected);
  fwDisplayAn(FW.zeit,out);tick();FW.takt=setInterval(tick,250);
 };
}
function fwGleicheLast(days,weighted){
 if(!Array.isArray(days)||days.length<2)return '';
 const validDate=tag=>typeof tag==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(tag)&&
  Number.isFinite(Date.parse(tag))&&new Date(tag).toISOString().slice(0,10)===tag;
 function ordered(day){
  if(!validDate(day?.tag)||!Array.isArray(day.saetze)||!day.saetze.length)return null;
  const sets=[...day.saetze].sort((a,b)=>a?.nr-b?.nr);
  if(!sets.every((s,i)=>Number.isSafeInteger(s?.nr)&&s.nr>0&&s.nr<=60&&(!i||s.nr!==sets[i-1].nr)&&
   Number.isInteger(s.wdh)&&s.wdh>0&&s.wdh<=200&&(!weighted||(Number.isFinite(s.kg)&&s.kg>=0&&s.kg<=400))))return null;
  return sets;
 }
 const last=ordered(days[0]);
 if(!last||days.some((d,i)=>i&&d?.tag===days[0].tag))return '';
 const matches=days.slice(1).filter(day=>{
  const sets=ordered(day);
  return sets?.length===last.length&&day.tag<days[0].tag&&days.filter(d=>d?.tag===day.tag).length===1&&
   sets.every((s,i)=>s.nr===last[i].nr&&(!weighted||s.kg===last[i].kg));
 }).sort((a,b)=>b.tag.localeCompare(a.tag));
 const other=matches[0];
 if(!other)return 'Kein früherer Tag mit denselben Satznummern'+(weighted?' und gleichen Gewichten':'')+' in diesem Verlauf.';
 const total=sets=>sets.reduce((n,s)=>n+s.wdh,0);
 const a=total(last),b=total(other.saetze),diff=a-b;
 const when=other.tag.split('-').reverse().join('.');
 const recent=matches.slice(0,3).map(d=>total(d.saetze)).sort((a,b)=>a-b);
 const baseline=recent.length===3?' Die drei vorigen vergleichbaren Einheiten lagen bei '+(recent[0]===recent[2]?'je '+recent[1]:recent[0]+' bis '+recent[2])+' Wdh.':'';
 return 'Zuletzt '+a+' Wdh. · Am '+when+' waren es '+b+'. '+(diff?Math.abs(diff)+(Math.abs(diff)===1?' Wiederholung ':' Wiederholungen ')+(diff>0?'mehr':'weniger'):'Gleiche Wiederholungszahl')+' bei gleicher Satzzahl'+(weighted?' und gleichen Gewichten':'')+'.'+baseline;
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
 const add=(name,why)=>{
  const patch=name==='Persönlicher Rekord'?7:name==='Durchgezogen'?1:name.includes(' · A')?6:3;
  items.push('<div><i class="fw-rewardPatch" aria-hidden="true" style="background-position:'+((patch%4)*100/3)+'% '+(patch>=4?100:0)+'%"></i><strong>'+name+'</strong><span>'+why+'</span></div>');
 };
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
function fwTagesaufgabe(d,mode,heute,compact=false,locker={}){
 if(mode==='stop')return ['Heute pausieren','Lass Beschwerden fachlich abklären. Dein Level bleibt erhalten.'];
 if(d.einheit?.fertig)return ['Heute erledigt','Die Einheit ist gespeichert. Heute zählt kein weiterer Trainingstag.'];
 if(mode==='rest')return ['Ruhetag','Heute bleibt dein Level erhalten. Du musst nichts nachholen.'];
 const calendar=svTageslage(d,'senior','fit','offen','frei',heute);
 if(calendar.pause)return [calendar.titel,calendar.text];
 if(calendar.planOffen||d.termineVeraltet)return ['Termine prüfen','Gleiche deinen Plan mit dem Team ab.'];
 const steps=fwFolge(d),next=steps[fwOffen(d)];
 if(!steps.length||d.plan?.aktiv===false)return null;
 if(!next)return ['Sätze erfasst','Bewerte die Anstrengung und schließe die Einheit ab.'];
 const title=compact?'':next.u.titel+' · Satz '+next.satz+'. ';
 if(mode==='easy'||fwLockerGrund(d))return ['Locker bleiben',title+(next.u.kg?'Lass Reserven und passe bei Bedarf das Gewicht an.':'Wähle ein Tempo, bei dem du die Bewegung kontrollieren kannst.')];
 if(next.satz===1&&locker?.[next.u.k]===true)return ['Locker starten',title+(next.u.kg?'Du hast dir einen leichteren Einstieg vorgenommen. Wähle dein Gewicht heute neu.':'Du hast dir einen lockeren Einstieg vorgenommen. Beginne in deinem Tempo.')];
 if(d.saetze?.length)return ['Nächster Schritt',title+'Trage nur die Wiederholungen ein, die du gemacht hast.'];
 return ['Heute im Plan',title+'Wähle '+(next.u.kg?'das Gewicht':'das Tempo')+' so, dass du die Bewegung kontrollieren kannst.'];
}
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
 if(easy)add('locker','Wann du den Satz beendest',prefix+'Hör auf, sobald du die Bewegung nicht mehr sauber ausführen kannst.');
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
 if(!uid||FW.wahl?.art!=='coach'||d.plan.aktiv===false||uid!==SVU?.id||FW.d!==d)return;
 const task=document.createElement('section');task.className='fw-daily';
 task.innerHTML='<strong></strong><p></p>';
 const refreshTask=()=>{
  const item=uid===SVU?.id&&uid===FW.owner&&FW.d===d&&FW.wahl?.art==='coach'&&fwTagesaufgabe(d,FW.modus,undefined,!!footer.closest('#fwHub')?.querySelector('[data-fw-next]'),FW.wahl.locker);
  task.hidden=!item||(['rest','stop'].includes(FW.modus)&&!!footer.closest('#fwHub')?.querySelector('.fw-check p[role=status]'));
  task.firstChild.textContent=item?.[0]||'';
  task.lastChild.textContent=item?.[1]||'';
 };
 footer.after(task);refreshTask();
 if(d.einheit?.fertig||fwOffen(d)<0)return;
 const box=document.createElement('details');box.className='fw-optionen fw-coach';
 box.innerHTML='<summary>Mein Coach</summary><div aria-live="polite"></div><small>Deine Bewertungen beeinflussen den ersten Tipp. Neuere Bewertungen zählen stärker. Hinweise zu Beschwerden und Ruhetagen haben Vorrang. Deine Bewertungen bleiben auf diesem Gerät.</small><button type="button" class="fw-link" data-reset>Bewertungen löschen</button>';
 task.after(box);
 const body=box.querySelector('div'),reset=box.querySelector('[data-reset]');
 const valid=()=>box.open&&box.isConnected&&uid===SVU?.id&&uid===FW.owner&&FW.d===d&&FW.wahl?.art==='coach';
 const save=stats=>{
  const stored=fwWahl(uid);
  if(stored?.art!=='coach'||JSON.stringify(stored)!==JSON.stringify(FW.wahl))return null;
  const w={...stored};if(stats)w.coachLernen=stats;else delete w.coachLernen;
  if(!fwMerken(uid,w))return false;
  FW.wahl=w;return true;
 };
 const failure=ok=>ok===null?'Deine Einstellungen haben sich geändert. Öffne Fit-Inn erneut.':'Speichern nicht möglich.';
 const voted=new Set();let undo=null;
 function draw(index=0,notice=''){
  body.replaceChildren();if(!valid())return;
  const cards=fwCoachKarten(d),card=cards[index]||cards[0];
  if(cards.length>1){
   const group=document.createElement('div');group.className='fw-themen';
   group.setAttribute('role','group');group.setAttribute('aria-label','Thema wählen');
   for(const [id,label] of Object.entries({locker:'Technik',satz:'Satz',pause:'Pause',zeit:'Zeit',woche:'Woche'})){
    if(!cards.some(c=>c.id===id))continue;
    const b=document.createElement('button');b.type='button';b.dataset.coachThema=id;
    b.textContent=label;b.setAttribute('aria-pressed',String(card.id===id));
    b.onclick=()=>{
     if(!valid()||!b.isConnected)return;
     draw(fwCoachKarten(d).findIndex(c=>c.id===id));
     body.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    };
    group.append(b);
   }
   body.append(group);
  }
  const title=document.createElement('strong'),text=document.createElement('p');
  title.textContent=card.title;text.textContent=card.text;body.append(title,text);
  const buttons=document.createElement('div');buttons.className='fw-metriken';
  const action=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(valid()&&b.isConnected)fn()};buttons.append(b)};
  if(card.id&&card.id!=='locker'){
   const [yes,no]=fwCoachStand(card.id);
   if(yes!==no){
    const why=document.createElement('small');
    why.textContent=yes>no?'Du fandest Tipps zu diesem Thema bisher eher hilfreich.':'Du fandest Tipps zu diesem Thema bisher weniger hilfreich.';
    body.append(why);
   }
  }
  if(card.id&&card.id!=='locker'&&!voted.has(card.id))for(const [i,name] of ['Hilfreich','Passt nicht'].entries())action(name,()=>{
   const pair=fwCoachStand(card.id).map((v,j)=>v*.9+Number(i===j));
   const previous=FW.wahl.coachLernen?.[card.id];
   const ok=save({...FW.wahl.coachLernen,[card.id]:pair});
   if(ok){voted.add(card.id);undo={id:card.id,previous,pair}}
   draw(0,ok?'Bewertung gespeichert.':failure(ok));
  });
  if(undo&&card.id)action('Letzte Bewertung zurücknehmen',()=>{
   const {id,previous,pair}=undo;
   const stats={...FW.wahl.coachLernen};
   if(JSON.stringify(stats[id])!==JSON.stringify(pair)){draw(0,failure(null));return}
   if(previous===undefined)delete stats[id];else stats[id]=previous;
   const ok=save(Object.keys(stats).length?stats:null);
   if(!ok){draw(0,failure(ok));return}
   voted.delete(id);undo=null;
   draw(Math.max(0,fwCoachKarten(d).findIndex(c=>c.id===id)),'Bewertung zurückgenommen.');
  });
  body.append(buttons);
  if(notice){const msg=document.createElement('small');msg.textContent=notice;body.append(msg)}
  reset.hidden=!FW.wahl.coachLernen;
 }
 reset.onclick=()=>{
  if(!valid())return;
  const ok=save(null);
  if(ok){voted.clear();undo=null}
  draw(0,ok?'Bewertungen gelöscht.':failure(ok));
 };
 box.ontoggle=()=>draw();
 box.fwUpdate=()=>{refreshTask();draw()};
}
function fwEinrichten(h,who,kabine){
 h.innerHTML=`<div class="fw-b fw-willkommen">${fwKopf('')}
 <style>
 #fwHub .fw-willkommen{max-width:560px;margin:auto;gap:12px}
 #fwHub .fw-willkommen .fw-kabinenbild{display:grid;place-items:center;flex:none;width:100%;height:clamp(104px,22vh,210px);border-radius:16px;overflow:hidden;background:linear-gradient(115deg,#182420,#395947);color:#bddac7;font:800 36px/1 Heim,system-ui}
 #fwHub .fw-kabinenbild>*{grid-area:1/1}
 #fwHub .fw-kabinenbild img{width:100%;height:100%;min-height:0;object-fit:cover;object-position:68% 68%;display:block}
 #fwHub .fw-willkommen h2{font:800 clamp(28px,7vw,36px)/1.08 Heim,system-ui;letter-spacing:-.02em;margin:4px 0 0;color:#fafbf8;text-wrap:balance}
 #fwHub .fw-willkommen :is(p,summary){font:400 15px/1.4 InterV,system-ui;color:#d4dfd9;margin:0;text-wrap:pretty}
 #fwHub .fw-willkommen summary{padding:12px 0;min-height:44px;box-sizing:border-box;color:#bddac7;cursor:pointer}
 #fwHub .fw-willkommen [data-wahl]{display:block;border:0;border-radius:17px;text-align:left;width:100%;padding:15px 18px;font:650 18px/1.25 InterV,system-ui;background:#28342f;color:white;margin:0}
 #fwHub .fw-willkommen [data-wahl]:focus-visible{outline:2px solid white;outline-offset:2px}
 #fwHub .fw-willkommen [data-wahl]:first-of-type{background:#bddac7;color:#152720}
 #fwHub .fw-willkommen small{display:block;color:inherit;font:400 14px/1.4 InterV,system-ui;margin-top:4px;text-wrap:pretty}
 #fwHub .fw-willkommen img[hidden]{display:none}
 @media(max-height:710px){
  #fwHub .fw-willkommen{gap:8px}
  #fwHub .fw-willkommen .fw-kabinenbild{height:clamp(88px,16vh,112px)}
  #fwHub .fw-willkommen [data-wahl]{padding:12px 14px}
 }
 </style>
 <div class="fw-kabinenbild" aria-hidden="true"><span>FIT-INN</span><img src="partner/fitinn-kabine.webp" alt=""></div>
 <h2 tabindex="-1">Wie möchtest du trainieren?</h2>
 <p>Der Verein speichert Sätze, Gewichte, Wiederholungen und Cardiozeiten. Satzzeit und Anstrengung sind freiwillig.</p>
 <details><summary>Was bleibt privat?</summary>
 <p>Sensoren aktivierst du selbst. Messwerte und Tagescheck gehen nicht an den Verein. Ob du in der Rangliste erscheinst, entscheidest du separat.</p>
 <p>Deine Auswahl und Vorlieben bleiben auf diesem Gerät. Du kannst sie jederzeit löschen.</p></details>
 <button type="button" data-wahl="coach">Mit Begleitung<small>Vorschläge aus deinem Verlauf und Kalender direkt auf dem Gerät.</small></button>
 <button type="button" data-wahl="buch">Nur Trainingstagebuch<small>Du planst selbst und trägst deine Sätze ein.</small></button></div>`;
 const cover=h.querySelector('.fw-willkommen img');
 cover.onerror=()=>{cover.hidden=true};
 if(cover.complete&&!cover.naturalWidth)cover.hidden=true;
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
 const draftLabel=document.createElement('label'),draftInfo=document.createElement('small');
 draftLabel.className='fw-pause-speichern';
 draftLabel.innerHTML='<input type="checkbox" data-satz-speichern> Offenen Satz nach Neustart anbieten';
 draftInfo.textContent='Dieses Gerät merkt sich Übung, Satz, Gewicht und Wiederholungen. Du kannst sie eine Stunde lang übernehmen. Beim nächsten Aufruf wird ein abgelaufener Entwurf entfernt.';
 pairInfo.after(draftLabel,draftInfo);
 const draftOpt=draftLabel.querySelector('input'),draftPref='fitinn:satz:erlaubt:'+owner,draftLocal='fitinn:satz:lokal:'+owner;
 draftOpt.disabled=!!FW.demo;
 try{draftOpt.checked=!FW.demo&&localStorage.getItem(draftPref)==='1'}catch{}
 draftOpt.onchange=()=>{
  if(!owner||owner!==SVU?.id||owner!==FW.owner||!draftOpt.isConnected||FW.demo)return;
  status.textContent='';
  try{
   if(draftOpt.checked)localStorage.setItem(draftPref,'1');
   else{localStorage.removeItem(draftPref);localStorage.removeItem(draftLocal)}
  }catch{
   draftOpt.checked=false;
   try{draftOpt.checked=localStorage.getItem(draftPref)==='1'}catch{}
   status.textContent='Neustartsicherung konnte nicht geändert werden.';
  }
 };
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
 const currentOptions=()=>{
  if(FW.demo)return true;
  const stored=fwWahl(owner);
  if(stored&&JSON.stringify(stored)===JSON.stringify(FW.wahl))return true;
  status.textContent='Einstellungen nicht mehr aktuell oder nicht verfügbar. Öffne Fit-Inn erneut.';
  return false;
 };
 const opt=remember.querySelector('input');
 opt.checked=FW.wahl?.pauseMerken===true;
 opt.onchange=()=>{
  if(!owner||owner!==SVU?.id||owner!==FW.owner||!opt.isConnected)return;
  if(!currentOptions()){opt.checked=fwWahl(owner)?.pauseMerken===true;return}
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
   if(!currentOptions()){tone.value=fwWahl(owner)?.ton||'ruhig';return}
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
    if(!currentOptions())return;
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
   localStorage.removeItem(draftPref);localStorage.removeItem(draftLocal);
   sessionStorage.removeItem('fitinn:satz:entwurf');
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
function fwEigen(h,owner,valid,standalone=false){
 if(!valid()||h.querySelector('.fe-dialog'))return;
 const dlg=document.createElement('dialog');
 dlg.className='fe-dialog';dlg.setAttribute('aria-label','Individuell trainieren');
 h.append(dlg);dlg.showModal();
 let state,busy=false,timer,back,exited=false,ownPulse;
 const alive=()=>!exited&&dlg.isConnected&&valid()&&owner===SVU?.id;
 const close=()=>{
  ownPulse?.dispose();const current=alive();exited=true;clearInterval(timer);clearInterval(guard);dlg.close();dlg.remove();
  if(current)fwEigenEntwurf(owner,null);
  if(current&&standalone)fwZu()
 };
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
 function page(title,prev=close,training=false){
  if(!training){ownPulse?.dispose();ownPulse=null}
  clearInterval(timer);dlg.replaceChildren();back=prev;
  const nav=el('div','',dlg,'fe-nav');
  btn(prev===close?'‹ Kabine':'‹ Zurück',prev,nav);el('small','FIT-INN',nav);
  const titleEl=el('h2',title);titleEl.tabIndex=-1;titleEl.focus({preventScroll:true});dlg.scrollTop=0;
  el('div','',dlg,'fe-error').setAttribute('role','alert')
 }
 function err(message){const out=dlg.querySelector('.fe-error');out.textContent=message;out.scrollIntoView({block:'nearest'})}
 let restoredCalendar=null;
 async function readCalendar(){
  let timeout;
  try{
   const result=await Promise.race([
    sb.rpc('fitinn_workout'),
    new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),2000)})
   ]);
   if(!alive()||FW.owner!==owner||result?.error||result?.data?.darf!==true||!Array.isArray(result.data.termine))return null;
   const {termine,termineVeraltet,verlauf}=result.data;
   return {termine,termineVeraltet,verlauf:{letzte_rpe:verlauf?.letzte_rpe}};
  }catch{return null}
  finally{clearTimeout(timeout)}
 }
 async function send(action,data,done){
  if(!alive()||busy)return;
  busy=true;dlg.setAttribute('aria-busy','true');
  dlg.querySelectorAll('input,button').forEach(n=>n.disabled=true);
  try{
   const calendar=standalone&&action==='lesen'&&FW.wahl?.art==='coach'?readCalendar():null;
   const res=await sb.rpc('fitinn_individuell',{p_aktion:action,p_daten:{...data,konto:owner}});
   if(!alive())return;
   if(res.error||!res.data)throw res.error;
   if(calendar){
    const snapshot=await calendar;
    if(!alive()||FW.owner!==owner)return;
    restoredCalendar=snapshot;
   }
   state=res.data;done(state)
  }catch(e){
   if(!alive())return;
   err(e?.code==='42501'?'Für dieses Konto ist das Training nicht verfügbar.':e?.code==='23505'||e?.message?.includes('neu laden')?'Dein Training wurde geändert. Lade den Stand neu.':'Stand nicht bestätigt. Bitte erneut versuchen.');
   if(!dlg.querySelector('.fe-load'))btn('Stand neu laden',resume,dlg,'fe-load')
  }finally{busy=false;dlg.removeAttribute('aria-busy');dlg.querySelectorAll('input,button').forEach(n=>n.disabled=false)}
 }
 const load=()=>send('lesen',{},home);
 const sets=p=>p.uebungen.flatMap(x=>Array.from({length:x.saetze},(_,i)=>({...x,nr:i+1})));
 const kg=x=>x.toLocaleString('de-DE',{maximumFractionDigits:3})+' kg';
 const date=x=>new Date(x).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Berlin'});
 const ref=p=>({plan:p.id,revision:p.revision});
 // Der Titel gehört nicht zur Belastung. Auch doppelte Übungsnamen positionsgenau prüfen.
 function sameExercises(a,b){
  return Array.isArray(a)&&Array.isArray(b)&&a.length>0&&a.length===b.length&&
   a.every((x,i)=>x&&b[i]&&['name','saetze','wdh','kg'].every(k=>x[k]!=null&&x[k]===b[i][k]));
 }
 const comparable=(a,b)=>a.revision===b.revision||sameExercises(a.uebungen,b.uebungen);
 const motions={
  'Hex Bar Squats oder Kreuzheben':'hexbar','Landmine Squats und Press':'landmine_press',
  'Kettlebell Rudern':'kb_rudern','Kabelzug Oberkörper-Rotation':'kabel_rotation',
  'Pogo Jumps':'pogo','Hex-Bar-Kreuzheben':'hexbar','Laufende Ausfallschritte':'ausfallschritt',
  'Kettlebell-Rudern':'kb_rudern','Kabelzug-Rotation':'kabel_rotation','Landmine Squat und Press':'landmine_press',
  'Burpees mit Boxjumps':'burpee_box','Burpees am Boden':'burpee_boden','Landmine Core Rotation':'landmine_rotation',
  'Kettlebell Swing':'kb_swing','Kabelzug Brustpresse':'kabel_brust','TRX Klappmesser':'trx_klappmesser'
 };
 // Vorlagen nach Faktencheck vom 19.12.2026 (Quellen geprüft, Belegtes und Praxiswerte getrennt). [Titel, Kurz, Text, Platz, Übungen, Hauptquelle, Info]
 const football=[
  ['Sprint','Die ersten Meter','Kurze Bodenkontakte und Kraft aus der Hüfte.','Auf dem Platz: Aus dem Stand zu einer nahen Markierung beschleunigen. Zwischen den Starts vollständig erholen.',
   [['Pogo Jumps',2,6],['Hex-Bar-Kreuzheben',3,4],['Laufende Ausfallschritte',2,8]],'https://pmc.ncbi.nlm.nih.gov/articles/PMC8124057/',
   {last:'Hex Bar schwer, aber sauber: am Ende noch 2 bis 3 Wiederholungen im Tank.',pause:'Hex Bar 2 bis 3 Minuten, Sprünge 60 bis 90 Sekunden.',woche:'1 bis 2 Einheiten pro Woche, 6 bis 10 Wochen.',
    beleg:'Belegt: Kraft- und Sprungtraining verbessern den Antritt bis 20 m bei Sportlern aus Fußballsportarten, auch Rugby (Nicholson 2021, Übersicht vieler Studien). Eine Krafteinheit pro Woche hält in der Saison das Niveau (Rønnestad 2011). Praxiswerte: Auswahl der Übungen, Pausen, Reserve.',
    quellen:[['Nicholson 2021, Sports Medicine','https://pmc.ncbi.nlm.nih.gov/articles/PMC8124057/'],['Rønnestad 2011, J Strength Cond Res','https://pubmed.ncbi.nlm.nih.gov/21873897/']]}],
  ['Zweikampf','Stabil am Ball','Kraft auf einem Bein, Zug und Rumpf. Das macht stabil, wenn es eng wird.','Auf dem Platz: Den Ball mit einem Partner abschirmen. Erst mit leichtem Druck üben, dann die Seite wechseln.',
   [['Laufende Ausfallschritte',2,10],['Kettlebell-Rudern',2,12],['Kabelzug-Rotation',2,10]],'https://doi.org/10.1186/s40798-015-0006-z',
   {last:'So wählen, dass die letzte Wiederholung noch sauber ist und etwa 2 in Reserve bleiben.',pause:'60 bis 90 Sekunden.',woche:'1 bis 2 Einheiten pro Woche, 6 bis 10 Wochen.',
    beleg:'Belegt ist nur allgemein: Krafttraining hilft Fußballern bei Antritt und Richtungswechsel (Silva 2015). Eine Studie, die genau diese Übungen mit Zweikämpfen verbindet, gibt es nicht. Satzzahlen und Pausen sind Praxiswerte.',
    quellen:[['Silva 2015, Sports Medicine Open','https://doi.org/10.1186/s40798-015-0006-z'],['Rønnestad 2011, J Strength Cond Res','https://pubmed.ncbi.nlm.nih.gov/21873897/']]}],
  ['Schussstärke','Standbein und Hüfte','Sprungkraft, Beinstreckung und kontrollierte Rumpfdrehung.','Auf dem Platz: Nach kurzem Anlauf mit beiden Füßen abwechselnd auf ein Ziel schießen. Erst die Richtung sichern, dann das Tempo erhöhen.',
   [['Pogo Jumps',2,5],['Landmine Squat und Press',2,6],['Kabelzug-Rotation',2,8]],'https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1072798/full',
   {last:'Landmine mit etwa 2 Wiederholungen in Reserve. Sprünge schnell und frisch, nie müde.',pause:'Landmine 2 Minuten, sonst 60 bis 90 Sekunden.',woche:'2 Einheiten pro Woche, 6 bis 12 Wochen.',
    beleg:'Belegt: Sprungtraining verbessert die Schussleistung deutlich, gemessen bei Spielern von 10 bis 23 Jahren (Zhang 2023, 16 Studien). Rumpftraining half Jugendlichen bei der Schussgeschwindigkeit (PLoS One 2024). Für Landmine und Kabelzug bei Erwachsenen gibt es keine direkte Studie, das sind Praxiswerte.',
    quellen:[['Zhang 2023, Frontiers in Physiology','https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1072798/full'],['PLoS One 2024, Rumpftraining','https://doi.org/10.1371/journal.pone.0305245']]}]
 ];
 function picture(name,parent){
  if(!Object.hasOwn(motions,name)||typeof fwFigurStart!=='function')return;
  const b=btn('Bild laden',()=>{},parent,'fe-photo');
  b.setAttribute('aria-label','Bild vergrößern für '+name);fwFigurStart(b,motions[name]);
  const guide=fwHilfe(motions[name]);
  if(guide)b.insertAdjacentHTML('afterend',guide);
 }
 function library(){
  page('Fußballpläne',home);
  for(const plan of football){
   const b=btn(plan[0],()=>preview(plan),dlg,'fe-plan');el('small',plan[1],b)
  }
 }
 function preview(plan){
  const [title,,desc,field,items,url]=plan;
  page(title,library);el('p',desc);
  el('small','Vorher aufwärmen. Nur vertraute Übungen nutzen. Zwischen den Sätzen erholen und bei Schmerzen abbrechen.');
  const uebungen=items.map(([name,saetze,wdh])=>{
   const row=el('div',name,dlg,'fe-row');
