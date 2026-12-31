    const sensor=h.querySelector('.fw-gurt');
    if(sensor)sensor.hidden=true;
    try{
      const client=fwSb();
      let token;
      if(offlineVersuch){
        const {data:auth}=await fwMitFrist(client.auth.getSession());
        if(!aktuell()||auth?.session?.user?.id!==owner||!auth.session.access_token)throw Error('Sitzung prüfen');
        token=auth.session.access_token;
      }
      const request=client.rpc('fitinn_abschluss',args);
      const {data,error}=await fwMitFrist(token?request.setHeader('Authorization','Bearer '+token):request);
      if(!aktuell())return;
      if(['P0409','P0410'].includes(error?.code)){
        notiz.clear();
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
      notiz.clear();FW.d = data; fwErgebnis(); }
    catch(e){ if(!aktuell())return;sendet=false;b.disabled=false;felder(false);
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
// Ein bewusster Schreibvorgang pro Training, unabhängig von der Lesefreigabe.
// Keep only the time of the last verified Watch sample in this signed-in session.
function svWatchTraining(account,at){
 const user=window.__SVBC_USER||window.SVBC?.user;
 if(user?.id!==account||window.__svbcOut||!Number.isFinite(at))return;
 svWatchTraining.times??=new WeakMap();
 svWatchTraining.times.set(user,at);
}
function svSportExportFrage(name,distanz,current,watchActive=false){
 if(!current()||document.querySelector('#sportExportFrage'))return Promise.resolve(false);
 const dialog=document.createElement('dialog');
 dialog.id='sportExportFrage';
 dialog.setAttribute('aria-labelledby','sportExportTitel');
 dialog.setAttribute('aria-describedby','sportExportDaten sportExportUhr');
 dialog.innerHTML='<h2 id="sportExportTitel"></h2><p id="sportExportDaten"></p>'+
  '<p id="sportExportUhr">Hat deine Uhr das Training schon gespeichert? Dann brich hier ab.</p>'+
  '<form method="dialog"><button value="cancel" autofocus>Abbrechen</button><button value="save">Speichern</button></form>';
 dialog.querySelector('h2').textContent='In '+name+' speichern?';
 dialog.querySelector('p').textContent=distanz?'Lauf mit Start, Ende und Distanz':'Krafttraining mit Start und Ende';
 if(watchActive){
  dialog.querySelector('h2').textContent='Apple Health';
  dialog.querySelector('#sportExportUhr').textContent='Die Apple Watch hat mitgemessen. Beende das Training auf der Uhr. Nur speichern, wenn es in Health fehlt.';
  dialog.querySelector('[value=cancel]').textContent='Zurück';
 }
 document.body.append(dialog);
 return new Promise(resolve=>{
  let timer;
  function finish(ok){clearInterval(timer);dialog.remove();resolve(ok)}
  dialog.oncancel=e=>{e.stopPropagation()};
  dialog.onclose=()=>finish(dialog.returnValue==='save'&&current());
  try{dialog.showModal()}catch{finish(false);return}
  timer=setInterval(()=>{if(!dialog.isConnected||!current())finish(false)},400);
 });
}
window.svSportExport=async function(host,account,item,valid,watchCheck){
 const cap=window.Capacitor,os=cap?.getPlatform?.();
 const current=()=>host?.isConnected&&account&&!window.__svbcOut&&
   account===(window.__SVBC_USER?.id||window.SVBC?.user?.id)&&!window.__SVBC_USER?.jugend_spieler&&
   !(typeof jkIstKind==='function'&&jkIstKind())&&valid();
 if(!current()||!['ios','android'].includes(os)||!cap.isPluginAvailable?.('Project696Health'))return;
 const {id,at,stopMs,sport}=item,from=Math.floor(at/1000),to=Math.floor(stopMs/1000),meters=item.m;
 if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)||!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||
    from<=0||from>=to||to-from>86400||to>Date.now()/1000||!Number.isFinite(meters)||
    !(sport==='running'?meters>=1&&meters<=300000:sport==='strength'&&meters===0))return;
 const plugin=cap.Plugins?.Project696Health;
 try{if(!(await plugin?.exportSupported())?.supported||!current()||host.querySelector('[data-health-write]'))return}catch{return}
 const writes=window.svSportExport.pending??=new Set();
 const key=JSON.stringify([os,account,sport,id]);
 const name=os==='ios'?'Apple Health':'Health Connect',button=document.createElement('button');
 button.type='button';button.className='btn';button.dataset.healthWrite='';button.textContent='In '+name+' speichern';
 button.onclick=async()=>{
  if(button.disabled||!current()||writes.has(key))return;
  writes.add(key);
  button.disabled=true;
  try{
   if(!current())return;
   if(watchCheck){
    button.textContent='Uhr abgleichen …';
    let found=false,timer;
    try{found=await Promise.race([watchCheck(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),10000)})])}
    catch{if(current()){button.textContent='Uhr erneut abgleichen';button.disabled=false}return}
    finally{clearTimeout(timer)}
    if(!current())return;
    if(found){button.textContent='Bereits in '+name;return}
    button.textContent='In '+name+' speichern';
   }
   const stamp=os==='ios'&&typeof svWatchTraining==='function'?svWatchTraining.times?.get(window.__SVBC_USER||window.SVBC?.user):null;
   if(!await svSportExportFrage(name,!!meters,current,Number.isFinite(stamp)&&stamp>=at&&stamp<=stopMs)){button.disabled=false;return}
   if(!current())return;
   const result=await plugin.exportWorkout({account,id,sport,from,to,meters,confirmed:true});
   if(result?.existing===true){if(current())button.textContent='Bereits in '+name;return}
   if(result?.saved!==true)throw Error();
   if(current())button.textContent='In '+name+' gespeichert';
  }catch(error){if(current()){button.textContent=error?.code==='HEALTH_ACCOUNT'?'Anderes Konto verbunden. Prüfe deine Health-Verbindung.':'Nicht gespeichert · Erneut versuchen';button.disabled=false}}
  finally{writes.delete(key)}
 };
 host.append(button);
};
function fwErgebnis(){
 if(FW.d?.einheit?.fertig)fwPaarablage(FW.d);
  fwPauseLokal('end',FW.d);
  FW.restzeit=null;
  FW.letzter=null;FW.schwer=null;FW.pausenwahl=null;
  fwTrennen();
  fwHub().scrollTop=0;
  const d = FW.d, e = d.einheit || {}, h = fwHub(), n = (d.saetze || []).length, vol = (d.saetze || []).reduce((a, s) => a + (Number(s.kg) || 0) * s.wdh, 0);
  h.innerHTML = `<div class="fw-b fw-ergb">${fwKopf('')}
    <section class="fw-heute" aria-label="Dein Training">
    <div class="fw-finish">
      <div class="fw-finishbild">
        <span class="fw-finishclub">696 Pump Club</span>
        <h2>Training abgeschlossen</h2>
        <div class="fw-pkt"><b id="fwPkt">0</b><span>Trainingspunkte</span></div>
      </div>
    <div class="fw-drei"><div><b>${n}</b><span>${n===1?'Satz':'Sätze'}</span></div><div><b>${vol.toLocaleString('de-DE')}</b><span>kg bewegt</span></div><div class="${e.bestwerte ? 'fw-best' : ''}"><b>${e.bestwerte || 0}</b><span>${e.bestwerte === 1 ? 'Bestwert' : 'Bestwerte'}</span></div></div>
    </div>
    ${fwOffen(d)>=0?'<p class="fw-teilbilanz">Heute kürzer · '+n+(n===1?' Satz':' Sätze')+' erfasst</p>':''}
    ${fwBilanz(d)}
    </section>
    ${e.rpe?`<p class="fw-finishlast">Anstrengung <b>${Number(e.rpe)}/10</b></p>`:''}
    ${FW.wahl?.art==='coach'?'<details class="fw-optionen"></details>':''}
    ${fwSatzvergleich(d)}
    <div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-zu>Fertig</button></div>
    ${fwAbwaermen(d) ? `<details class="fw-cool"><summary>${e.rpe >= 8 ? 'Du hast die Einheit als anstrengend bewertet.' : 'Zum Ausklang'}</summary><p>Fünf Minuten locker ausradeln oder gehen, bis der Atem ruhig ist. Danach Hüftbeuger, Beinbeuger und Adduktoren in der Bewegung lockern. Wie fühlst du dich danach?</p></details>` : ''}
    ${fwWoche(d)}
    ${Number.isFinite(d.woche_punkte)?'<p class="note small">Diese Woche hast du '+d.woche_punkte+' Punkte gesammelt.</p>':''}
    <details class="fw-punktinfo"><summary>So zählen deine Punkte</summary><p>Jeder Satz bringt 5 Punkte, bis zu 24 Sätze. Dazu kommen je ein Punkt pro Cardio-Minute bis 30 Minuten und 15 Punkte für jeden neuen Bestwert.</p></details>
    ${fwRueckblick(d.verlauf,e.fertig===true)}
    ${fwSpitzenHtml(d)}
    </div>`;
  if(e.fertig&&!FW.demo&&n)void window.svSportExport(h.querySelector('.fw-heute'),FW.owner,
    {id:e.id,at:Date.parse(e.start),stopMs:Date.parse(e.ende),sport:'strength',m:0},()=>FW.d===d&&!FW.demo);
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
   const energy=h.querySelector('#fwEnergie');
   if(energy&&energy.previousElementSibling?.classList.contains('fw-zeiten')){
     const more=h.querySelector('.fw-punktinfo');
     if(more){
       more.querySelector('summary').textContent='Punkte & Aktivenergie';
       more.append(energy);
     }
   }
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
function fwLastkurve(days,weighted){
 const points=days.slice(0,8).reverse().map(({tag,saetze})=>{
  const value=weighted?(saetze.every(s=>Number.isFinite(s.kg))?Math.max(...saetze.map(s=>s.kg)):null):saetze.reduce((n,s)=>n+s.wdh,0);
  return {tag,value};
 });
 const values=points.map(p=>p.value).filter(Number.isFinite);
 if(values.length<2)return null;
 const low=Math.min(...values),high=Math.max(...values),span=Math.max(1,high-low);
 const label=weighted?'Höchstes Gewicht':'Wiederholungen gesamt',unit=weighted?' kg':' Wdh.';
 const root=document.createElement('div');root.className='fi-curve';
 const fmt=v=>v.toLocaleString('de-DE')+unit;
 const date=t=>t.slice(5).split('-').reverse().join('.');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 300 68');svg.setAttribute('role','img');
 svg.setAttribute('aria-label',label+' je Einheit. '+points.map(p=>date(p.tag)+' '+(p.value==null?'Gewicht offen':fmt(p.value))).join(', '));
 let path='',dots='',move=true;
 for(const [i,p] of points.entries()){
  if(p.value==null){move=true;continue}
  const x=8+i*284/(points.length-1),y=low===high?34:56-44*(p.value-low)/span;
  path+=(move?'M':'L')+x+' '+y;move=false;
  dots+='<circle data-day="'+i+'" cx="'+x+'" cy="'+y+'" r="'+(i===points.length-1?5:3.5)+'"/>';
 }
 svg.innerHTML='<path d="M8 12H292 M8 34H292 M8 56H292" stroke="#37413f" stroke-dasharray="3 5"/><path d="'+path+'" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round"/><path class="fi-cursor" stroke="currentColor" stroke-dasharray="2 3"/>'+dots;
 const row=(left,right)=>{const line=document.createElement('div');for(const t of [left,right]){const item=document.createElement('span');item.textContent=t;line.append(item)}root.append(line)};
 row(label,low===high?fmt(low):low.toLocaleString('de-DE')+' – '+fmt(high));
 root.append(svg);row(date(points[0].tag),date(points[points.length-1].tag));
 const slider=document.createElement('input');
 slider.type='range';slider.min='0';slider.max=String(points.length-1);slider.step='1';slider.value=slider.max;
 slider.setAttribute('aria-label','Trainingstag · '+label);
 const stamp=p=>p.tag.split('-').reverse().join('.');
 const reading=p=>p.value==null?'Gewicht offen':fmt(p.value);
 const describe=p=>slider.setAttribute('aria-valuetext',stamp(p)+' · '+reading(p));
 describe(points.at(-1));
 const show=()=>{
  const index=Number(slider.value),point=points[index];
  describe(point);
  root.firstElementChild.lastElementChild.textContent=stamp(point)+' · '+reading(point);
  for(const dot of svg.querySelectorAll('circle')){
   const active=Number(dot.dataset.day)===index;
   dot.setAttribute('r',active?'5.5':'3.5');
   dot.classList.toggle('fi-selected',active);
  }
  const cursor=svg.querySelector('.fi-cursor');
  cursor.setAttribute('d','M'+(8+index*284/(points.length-1))+' 4v60');
 };
 slider.oninput=slider.onfocus=slider.onclick=show;
 root.append(slider);
 return root;
}
function fwMehrGewicht(days){
 if(!Array.isArray(days)||days.length<2)return '';
 const [a,b]=days;
 if(!a?.tag||!b?.tag||a.tag<=b.tag||![a,b].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.tag)&&Number.isFinite(Date.parse(d.tag))&&new Date(d.tag).toISOString().slice(0,10)===d.tag&&Array.isArray(d.saetze)&&d.saetze.length&&days.filter(x=>x?.tag===d.tag).length===1))return '';
 const ordered=d=>[...d.saetze].sort((x,y)=>x?.nr-y?.nr);
 const now=ordered(a),then=ordered(b);
 if(now.length!==then.length||!now.every((x,i)=>[x,then[i]].every(y=>Number.isSafeInteger(y?.nr)&&y.nr>0&&y.nr<=60&&Number.isInteger(y.wdh)&&y.wdh>0&&y.wdh<=200&&Number.isFinite(y.kg)&&y.kg>0&&y.kg<=400)&&(!i||x.nr!==now[i-1].nr)&&x.nr===then[i].nr&&x.wdh===then[i].wdh&&x.kg>=then[i].kg))return '';
 const delta=now.map((x,i)=>x.kg-then[i].kg),n=delta.filter(x=>x>0).length;
 if(!n)return '';
 return (delta.every(x=>x===delta[0])?'+'+Number(delta[0].toFixed(2)).toLocaleString('de-DE')+' kg pro Satz':'Mehr Gewicht in '+n+' von '+now.length+' Sätzen')+' · Gleiche Wiederholungen wie am '+b.tag.split('-').reverse().join('.')+'.';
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
 const journal=h.closest('.fi-journal');
 let hero;
 if(journal){
  box.querySelector('summary').hidden=true;select.setAttribute('aria-label','Übung auswählen');
  box.querySelector('label').firstChild.remove();
  hero=document.createElement('div');hero.className='fi-performance';status.before(hero);
 }
 if(current){
  box.querySelector('summary').textContent='Bisherige Sätze dieser Übung';
  box.querySelector('label').remove();
 }
 const comparison=document.createElement('p');comparison.className='fw-lastvergleich';comparison.hidden=true;
 out.before(comparison);
 for(const u of list)select.add(new Option(u.titel,u.k));
 anchor.after(box);
 let seq=0,cancel;
 const retry=document.createElement('button');
 retry.type='button';retry.textContent='Erneut versuchen';retry.hidden=true;
 status.after(retry);
 const read=async()=>{
  cancel?.();retry.hidden=true;
  const id=++seq,u=list[select.selectedIndex];
  const valid=()=>id===seq&&box.open&&box.isConnected&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut;
  out.replaceChildren();status.textContent='';comparison.hidden=true;comparison.textContent='';
  if(hero){hero.replaceChildren();hero.classList.remove('fi-baseline');box.querySelector('.fi-curve')?.remove()}
  if(!valid()||!u)return;
  status.textContent='Deine Einheiten werden geladen …';
  let timer;
  try{
   const stop=new Promise((_,reject)=>{cancel=reject;timer=setTimeout(reject,10000)});
   const {data,error}=await Promise.race([fwSb().rpc('fitinn_uebungsverlauf',{p_uebung:u.k}),stop]);
   if(!valid())return;
   if(error||!Array.isArray(data)||!data.every((day,i)=>
    /^\d{4}-\d{2}-\d{2}$/.test(day?.tag)&&new Date(day.tag).toISOString().slice(0,10)===day.tag&&
    (!i||day.tag<data[i-1].tag)&&Array.isArray(day.saetze)&&day.saetze.length&&
    new Set(day.saetze.map(s=>s?.nr)).size===day.saetze.length&&day.saetze.every(s=>
     Number.isInteger(s.nr)&&s.nr>0&&s.nr<=60&&Number.isInteger(s.wdh)&&s.wdh>0&&s.wdh<=200&&
     (!u.kg||s.kg==null||(Number.isFinite(s.kg)&&s.kg>=0&&s.kg<=400)))))throw Error();
   status.textContent=data.length?'Bis zu acht abgeschlossene Trainingstage, neueste zuerst.':'Noch keine abgeschlossene Einheit mit dieser Übung.';
   comparison.textContent=(u.kg&&fwMehrGewicht(data))||fwGleicheLast(data,u.kg);comparison.hidden=!comparison.textContent;
   if(hero&&!data.length){
    hero.classList.add('fi-baseline');
    const label=document.createElement('small'),hint=document.createElement('b');
    label.textContent='DEIN VERLAUF';hint.textContent='Nach der ersten Einheit siehst du hier deine Werte.';
    hero.append(label,hint);status.textContent='';
   }
   if(hero&&data.length&&data[0]?.saetze?.length){
    const sets=data[0].saetze,kg=sets.map(s=>s.kg),weighted=u.kg&&kg.every(v=>Number.isFinite(v)&&v>=0&&v<=400);
    const add=(name,t)=>{const el=document.createElement(name);el.textContent=t;hero.append(el);return el};
    status.textContent='';
    if(/^[a-z0-9_]+$/.test(u.k)){const im=add('img','');im.alt='';im.onerror=()=>im.remove();im.src='fitness/'+u.k+'.webp'}
    add('small',weighted?'LETZTES MAXIMUM':'WIEDERHOLUNGEN');
    const score=add('strong',weighted?Math.max(...kg).toLocaleString('de-DE'):sets.reduce((n,x)=>n+x.wdh,0));
    if(weighted){const unit=document.createElement('span');unit.textContent=' kg';score.append(unit)}
    else if(u.kg)add('b','Gewicht offen');
    const gain=fwMehrGewicht(data);
    if(weighted&&gain.startsWith('+')){
     add('b','↗ '+gain.split(' · ')[0]);comparison.textContent=gain.split(' · ')[1];
    }
    const curve=(u.kg&&fwLastkurve(data,true))||fwLastkurve(data,false);
    if(curve)comparison.after(curve);
    add('time',data[0].tag.split('-').reverse().join('.'));
    if(data.length===1)status.textContent='Dein Startwert. Ab der zweiten Einheit siehst du die Entwicklung.';
   }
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
    if(hero){
     head.replaceChildren();const stamp=document.createElement('span'),value=document.createElement('b');
     stamp.textContent=day.tag.split('-').reverse().join('.');value.textContent=(u.kg&&weights.every(Number.isFinite)?fwKg(Math.max(...weights))+' · ':'')+count+' Wdh.';head.append(stamp,value);
    }
    if(hero&&day.saetze.length===1&&!day.saetze[0].dauer_s&&(!u.kg||Number.isFinite(weights[0]))){
     const single=document.createElement('div');
     single.className='fi-single';single.append(...head.children);out.append(single);continue;
    }
    row.open=!out.childElementCount;out.append(row);
   }
  }catch{
   if(!valid())return;
   hero?.replaceChildren();box.querySelector('.fi-curve')?.remove();out.replaceChildren();comparison.hidden=true;
   status.textContent='Verlauf gerade nicht verfügbar.';retry.hidden=false;
  }finally{clearTimeout(timer);if(id===seq)cancel=null}
 };
 retry.onclick=()=>{if(!retry.hidden){(current?box.querySelector('summary'):select).focus({preventScroll:true});read()}};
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
