 };
 const [base,y,h,w]=equations[formula][activity];
 return Math.round((base-y*age+h*cm+w*kg)/50)*50;
}
function hzRoutine(days){
 const recorded=days.filter(day=>day.n>0);
 const xp=Math.min(3,recorded.length)*10;
 const label=recorded.length===1?'Ein Trainingstag erfasst':recorded.length+' Trainingstage erfasst';
 return {xp,label:label+(xp===30?' · Wochenziel erreicht':'')};
}
function hzTrackerHilfe(os,inline=false){
 const guide=document.createElement(inline?'div':'details');
 guide.className='hz-guide';
 guide.innerHTML='<summary>Tracker verbinden</summary><label>Welches Gerät hast du?<select><option value="">Gerät auswählen</option></select></label><ol aria-live="polite"></ol>';
 if(inline)guide.querySelector('summary').remove();
 const select=guide.querySelector('select'),list=guide.querySelector('ol');
 const platform=os==='ios'||os==='android'?os:/android/i.test(navigator.userAgent)?'android':/iPhone|iPad/i.test(navigator.userAgent)?'ios':'';
 function fill(key){
  const ios=key==='ios',name=ios?'Apple Health':'Health Connect';
  const options={
   ...(ios?{'Apple Watch':'Öffne Health auf dem gekoppelten iPhone. Prüfe unter deinem Profil bei „Geräte“, ob die Watch erscheint.'}:{'Samsung Health':'Öffne Samsung Health, dann Einstellungen, Health Connect und App-Berechtigungen. Erlaube Samsung Health das Schreiben.'}),
   'Fitbit / Google Health':ios?'Öffne in Google Health „Verbindungen“, dann „Apps und Dienste“. Wähle unter „Verbindungen hinzufügen“ Apple Health.':'Öffne in Google Health „Verbindungen“, dann „Partner-Apps“. Tippe auf „Gesundheits-Apps synchronisieren“ und „Einrichten“.',
   WHOOP:ios?'Öffne in WHOOP Mehr, App-Einstellungen, Integrationen und Apple Health. Tippe auf Verbinden.':'Öffne in WHOOP Mehr, Konto und Einstellungen, Integrationen und Health Connect. Tippe auf Einrichten.',
   Garmin:ios?'Synchronisiere Garmin Connect. Öffne in Health dein Profil, dann Apps und Dienste und Connect. Erlaube das Schreiben.':'Ab Android 14 öffnest du Health Connect und wählst unter App-Berechtigungen Garmin Connect aus. Erlaube das Schreiben.',
   Polar:'Öffne Polar Flow, '+(ios?'Mehr, ':'')+'Allgemeine Einstellungen und '+name+'. Aktiviere die Verbindung.'+(ios?'':' Der Ruhepuls kann aus deinem Profil stammen.'),
   'Xiaomi / Mi Fitness':'Öffne Mi Fitness, Profil und Drittanbieterdaten. Wähle '+name+', falls dein Modell diese Verbindung anbietet.',
   'Anderes Gerät':'Öffne die App deiner Uhr. Suche unter Verbindungen oder Datenfreigabe nach '+name+'. Fehlt der Eintrag, frag Albert mit Modell und App-Namen. Messwerte brauchst du dafür nicht zu schicken.'
  };
  select.replaceChildren(new Option('Gerät auswählen',''));
  for(const item of Object.keys(options))select.add(new Option(item,item));
  select.onchange=()=>{
   list.replaceChildren();
   if(!Object.hasOwn(options,select.value))return;
   for(const text of [options[select.value],'Synchronisiere deine Uhr. Prüfe in '+name+', welche Werte dort tatsächlich ankommen.',inline?'Prüfe die Leserechte für SVBSC in '+name+'. Rufe danach die Übersicht erneut ab.':'Öffne SVBSC auf dem Handy und gib die gewünschten Werte zum Lesen frei.']){
    const li=document.createElement('li');li.textContent=text;list.append(li);
   }
   if(select.value==='Fitbit / Google Health'){
    list.children[1].textContent='Erlaube Google Health, die gewünschten Werte in '+name+' zu schreiben. Synchronisiere deine Fitbit und prüfe dort, welche Werte angekommen sind.';
    const help=document.createElement('a');
    help.href='https://support.google.com/googlehealth/answer/'+(ios?'17037331':'14506680')+'?hl=de';
    help.target='_blank';help.rel='noopener noreferrer';
    help.textContent='Zur Google-Anleitung';
    list.children[2].append(help);
   }
   if(select.value==='Garmin'){
    list.children[1].append(' Garmin nennt Puls, aber keinen eigenen Ruhepulswert für '+name+'. Dieses Feld kann deshalb leer bleiben.');
   }
  };
 }
 if(platform)fill(platform);
 else{
  const phone=document.createElement('select');phone.setAttribute('aria-label','Handy');
  phone.add(new Option('Handy auswählen',''));phone.add(new Option('iPhone','ios'));phone.add(new Option('Android','android'));
  guide.querySelector('label').before(phone);select.disabled=true;
  phone.onchange=()=>{list.replaceChildren();select.disabled=!phone.value;fill(phone.value)};
 }
 return guide;
}
// Ring und Tagesvergleich verwenden dieselbe Auflösung wie die Messwertansicht.
function hzAusserhalb(key,value,prior,vorMittag=false){
 if(!Number.isFinite(value)||value<=0||!['sleep','rest'].includes(key))return false;
 const sleep=key==='sleep';
 if(sleep&&vorMittag)return false;
 const valid=prior.filter(n=>Number.isFinite(n)&&n>0);
 if(valid.length<4)return false;
 return sleep?Math.round(value*60)<Math.round(Math.min(...valid)*60):
  Math.round(value*10)>Math.round(Math.max(...valid)*10);
}
function hzReferenz(key,values){
 const numbers=values.filter(Number.isFinite);
 if(key==='energy')return numbers.length>=2?numbers.reduce((a,b)=>a+b,0)/numbers.length:null;
 if(numbers.length<4)return null;
 numbers.sort((a,b)=>a-b);
 return (numbers[Math.floor(numbers.length/2)]+numbers[Math.floor((numbers.length-1)/2)])/2;
}
function hzQuellenHinweis(key){
 return (key==='sleep'?'Schlaf':key==='energy'?'Aktivenergie':'Ruhepuls')+' nur als Tageswert. Die Datenquelle ist unklar oder hat gewechselt.';
}
function hzErholung(series,index,when,mode,evidence){
 if(index===6&&(mode==='rest'||mode==='easy'))evidence?.('Heute gibt dein Tagescheck den Ausschlag. Die Messwerte ändern diesen Hinweis nicht.');
 const today=index===6;
 if(today&&mode==='rest')return ['Heute pausieren','Du hast im Tagescheck angegeben, dass du krank bist. Dein Training kann warten.'];
 if(today&&mode==='easy')return ['Heute ruhiger angehen','Du fühlst dich nicht ganz fit. Bleib bei deiner Einschätzung, auch wenn die Messwerte unauffällig sind.'];
 const get=k=>series.find(s=>s.key===k&&!s.mixed)?.days||[];
 const median=values=>hzReferenz('median',values);
 const clean=(key,max)=>get(key).map(n=>Number.isFinite(n)&&n>0&&n<=max?n:null);
 const sleep=clean('sleep',24),pulse=clean('rest',300);
 const early=today&&when.getHours()<12&&!!sleep[index];
 const pairs=[];
 for(let i=0;i<index;i++)if(sleep[i]&&pulse[i])pairs.push(i);
 if(evidence){
  const usable=[];
  if(!early&&sleep[index]&&sleep.slice(0,index).filter(Boolean).length>=4)usable.push('Schlaf');
  if(pulse[index]&&pulse.slice(0,index).filter(Boolean).length>=4)usable.push('Ruhepuls');
  const scope=usable.length===2&&pairs.length>=4?'Gemeinsamer Vergleich':usable.length?'Einzeln verglichen · '+usable.join(' und '):'Noch kein Vergleich für die Erholung';
  const facts=[scope+'. Frühere Tage mit beiden Werten · '+pairs.length+'.'];
  function grenze(values,scale,extremum,label,format){
   const prior=values.slice(0,index).map(v=>v===null?null:Math.round(v*scale));
   const measured=values.slice(0,index).filter(Number.isFinite);
   const name=scale===60?'Schlaf':'Ruhepuls';
   facts.push(name+' · Median aus '+measured.length+' Tagen · '+format(Math.round(median(measured)*scale))+'.');
   const limit=extremum(...prior.filter(Number.isFinite));
   const day=new Date(when);
   day.setDate(day.getDate()+prior.lastIndexOf(limit)-index);
   facts.push(label+' davor am '+day.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' · '+format(limit)+'.');
  }
  if(usable.includes('Schlaf'))grenze(sleep,60,Math.min,'Kürzeste Nacht',m=>Math.floor(m/60)+' h '+m%60+' min');
  if(usable.includes('Ruhepuls'))grenze(pulse,10,Math.max,'Höchster Ruhepuls',n=>(n/10).toLocaleString('de-DE')+' bpm');
  if(usable.length===2&&pairs.length>=4&&[sleep,pulse].some(days=>days.slice(0,index).filter(Boolean).length!==pairs.length)){
   facts.push('Für jeden Median zählen auch Tage, an denen nur dieser Wert vorliegt.');
  }
  evidence(facts.join('\n'));
 }
 if(early||!sleep[index]||!pulse[index]||pairs.length<4){
  const lines=[];let ready=false;
  function compare(values,label,scale,unit){
   if(!values[index])return;
   const prior=values.slice(0,index).filter(Boolean);
   if(prior.length<4){lines.push(label+' · '+prior.length+' von 4 früheren Tagen.');return}
   ready=true;
   const diff=(Math.round(values[index]*scale)-Math.round(median(prior)*scale))/(unit==='bpm'?10:1);
   lines.push(label+' · '+(diff?Math.abs(diff).toLocaleString('de-DE')+' '+unit+(diff>0?' über':' unter')+' deinem Median':'wie dein Median')+' ('+prior.length+' Tage).');
  }
  if(!early)compare(sleep,'Schlaf',60,'min');
  compare(pulse,'Ruhepuls',10,'bpm');
  function reason(key){
   const row=series.find(s=>s.key===key),label=key==='rest'?'Ruhepuls':'Schlaf';
   if(!row)return label+' ist in dieser Ansicht nicht verfügbar.';
   if(row.issue==='permission')return label+' ist nicht freigegeben. Prüfe die Freigaben.';
   if(row.issue==='offline')return label+' konnte nicht abgerufen werden. Versuche es später erneut.';
   if(row.issue==='period')return label+' lässt sich dieser Woche nicht zuordnen.';
   if(row.mixed&&Number.isFinite(row.days?.[index])&&row.days[index]>0)return hzQuellenHinweis(key);
   return label+' fehlt für diesen Tag.';
  }
  if(early){
   if(!pulse[index])lines.push(reason('rest'));
   return ['Schlaf noch vorläufig',['Um 12 Uhr endet das Zeitfenster für die Nacht.',...lines].join(' ')];
  }
  if(!lines.length){
   const reasons=['sleep','rest'].map(reason);
   if(reasons.every(text=>text.endsWith(' fehlt für diesen Tag.')))return ['Erholung offen','Schlaf und Ruhepuls fehlen. Kalorien allein zeigen keine Erholung.'];
   return ['Erholung offen',reasons.join(' ')];
  }
  if(sleep[index]&&pulse[index]){
   lines.push('Für den gemeinsamen Vergleich liegen an '+pairs.length+' von 4 benötigten früheren Tagen beide Werte vor.');
  }else{
   lines.push(reason(sleep[index]?'rest':'sleep'));
  }
  return [ready?(sleep[index]&&pulse[index]?'Einzelvergleiche':sleep[index]?'Dein Schlaf':'Dein Ruhepuls'):'Vergleich im Aufbau',
   lines.join(' ')+(today&&pulse[index]?' Der heutige Ruhepuls ist vorläufig.':'')];
 }
 const nights=sleep.slice(0,index).filter(Boolean),beats=pulse.slice(0,index).filter(Boolean);
 const sleepDelta=Math.round(sleep[index]*60)-Math.round(median(nights)*60);
 const pulseDelta=(Math.round(pulse[index]*10)-Math.round(median(beats)*10))/10;
 const less=hzAusserhalb('sleep',sleep[index],nights);
 const more=hzAusserhalb('rest',pulse[index],beats);
 const night=sleepDelta?Math.abs(sleepDelta)+' Min. '+(sleepDelta<0?'weniger':'mehr')+' Schlaf':'gleich viel Schlaf';
 const heart=pulseDelta?'Ruhepuls '+Math.abs(pulseDelta).toLocaleString('de-DE')+' bpm '+(pulseDelta<0?'niedriger':'höher'):'Ruhepuls unverändert';
 const text='Im Vergleich zu deinem Median hast du '+night+'. '+heart+'. Grundlage sind '+nights.length+' Nächte und '+beats.length+' Ruhepulswerte aus früheren Tagen.';
 return [less&&more?'Weniger Schlaf, höherer Ruhepuls':less?'Kürzere Nacht':more?'Höherer Ruhepuls':'Dein Vergleich',
  text+(today?' Der heutige Ruhepuls ist vorläufig. '+(less||more?'Fühlst du dich müde, plane es heute ruhiger.':'Entscheide nach deinem Körpergefühl.'):'')];
}
function hzVerlauf(uid,active,canStart=true){
 const root=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('section');
 root.className='hz-extra hz-archiv';head.textContent='Mein Verlauf';root.append(head,body);
 let revision=0,expiry;
 const valid=id=>id===revision&&root.open&&active();
 const call=async(action,token=null,days=null)=>{
  if(!active())throw Error();
  const query=fwSb().rpc('health_verlauf',{p_konto:uid,p_aktion:action,p_token:token,p_tage:days});
  const controller=new AbortController();
  let timer,result;
  try{
   const timeout=new Promise((_,reject)=>{
    timer=setTimeout(()=>{reject(Error());controller.abort()},15000);
   });
   result=await Promise.race([timeout,query.abortSignal?query.abortSignal(controller.signal):query]);
  }finally{clearTimeout(timer)}
  if(result?.error||!result?.data)throw Error();
  return result.data;
 };
 let reviewTimer;
 const clear=()=>{revision++;clearTimeout(expiry);clearTimeout(reviewTimer);body.replaceChildren()};
 function reviewConsent(id,token){
  const check=async()=>{
   if(id!==revision)return;
   if(!valid(id)){root.forget();return}
   let state;
   try{state=await call('stand')}catch{}
   if(id!==revision)return;
   if(!valid(id)||state?.darf!==true||state.aktiv!==true||state.token!==token){
    root.forget();
    if(active())root.onRevoke?.();
    return;
   }
   reviewTimer=setTimeout(check,60000);
  };
  reviewTimer=setTimeout(check,60000);
 }
 const line=text=>{const p=document.createElement('p');p.textContent=text;body.append(p)};
 const btn=(text,handler)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.onclick=()=>{if(b.isConnected&&active()&&root.open)handler()};body.append(b);
 };
 function background(id,token){
  const cap=window.Capacitor;
  const native=canStart&&cap?.getPlatform?.()==='android'&&cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='daySync'));
  const api=native?cap.Plugins.SVSteps:null,wrap=document.createElement('details');
  wrap.className='hz-guide';
  wrap.innerHTML='<summary>Im Hintergrund ergänzen</summary><p>Für 30 Tage darf SVBSC auch bei geschlossener App Schlafdauer, Ruhepuls und Aktivenergie der letzten sechs abgeschlossenen Tage aus Health Connect in deinem persönlichen Verlauf ergänzen. Etwa alle sechs Stunden, nur mit Netz und Berliner Zeitzone. Damit ersetzt du eine frühere Hintergrundfreigabe auf anderen Geräten.</p><p>Du kannst den Abgleich hier stoppen. Gespeicherte Tage bleiben bis zum Löschen erhalten.</p><p role="status"></p><button type="button" disabled>Freigabe prüfen</button>';
  body.append(wrap);
  const msg=wrap.querySelector('[role=status]'),toggle=wrap.querySelector('button');
  const current=()=>valid(id)&&wrap.isConnected;
  let statusVersion=0;
  async function bounded(request){
   let timeout;
   try{
    return await Promise.race([request(),new Promise((_,reject)=>{
     timeout=setTimeout(()=>reject(Error('timeout')),15000);
    })]);
   }finally{clearTimeout(timeout)}
  }
  const rpc=async action=>{
   if(!current())throw Error();
   const r=await bounded(()=>fwSb().rpc('health_hintergrund_freigabe',{p_aktion:action,p_konto:uid,p_token:token}));
   if(!current()||r.error||!r.data)throw Error();
   return r.data;
  };
  let busy=false;
  async function check(){
   if(busy||!current())return;
   busy=true;toggle.disabled=true;toggle.hidden=false;
   try{
    const version=++statusVersion;
    const remote=await rpc('stand');
    if(typeof remote.aktiv!=='boolean')throw Error();
    if(remote.aktiv){
     toggle.dataset.active='1';toggle.textContent='Für mein Konto stoppen';
     msg.textContent=remote.hier?'Freigabe aktiv':'Auf einem anderen Gerät freigegeben';
     toggle.disabled=false;
     if(api&&remote.hier){
      // Die lokale Diagnose darf den kontoweiten Widerruf nicht blockieren.
      const show=text=>{if(current()&&version===statusVersion)msg.textContent=text};
      bounded(()=>api.daySync({account:uid,action:'status'}))
       .then(local=>show(local.active?'Abgleich aktiviert':'Freigabe vorhanden. Ger\u00e4tezugriff pr\u00fcfen.'))
       .catch(()=>show('Freigabe vorhanden. Ger\u00e4testatus unbekannt.'));
     }
     return;
    }
    toggle.dataset.active='0';
    if(!api){msg.textContent='Aus. Aktivierung mit der Android-App möglich.';toggle.hidden=true;return}
    let local;
    try{local=await bounded(()=>api.daySync({account:uid,action:'status'}))}
    catch{msg.textContent='Hintergrundzugriff auf diesem Gerät nicht verfügbar.';toggle.hidden=true;return}
    if(!current())return;
    if(local.active)await bounded(()=>api.stopDaySync());
    msg.textContent='Aus';toggle.textContent='Einwilligen und freigeben';toggle.disabled=false;
   }catch{
    msg.textContent='Kontostatus nicht abrufbar.';
    toggle.dataset.active='local';toggle.textContent='Nur auf diesem Gerät stoppen';toggle.disabled=false;toggle.hidden=!api;
   }finally{busy=false}
  }
  wrap.ontoggle=()=>{if(wrap.open)check()};
  toggle.onclick=async()=>{
   if(!current()||busy)return;
   if(toggle.dataset.active==='retry'){await check();return}
   busy=true;toggle.disabled=true;
   ++statusVersion;
   const off=toggle.dataset.active==='1';
   try{
    if(toggle.dataset.active==='local'){
     await bounded(()=>api.stopDaySync());
     msg.textContent='Auf diesem Gerät gestoppt. Andere Geräte bleiben unverändert.';toggle.hidden=true;return;
    }
    if(off){
     const stopped=api?bounded(()=>api.stopDaySync()).catch(()=>null):null;
     if((await rpc('aus')).aktiv!==false)throw Error();
     await stopped;
    }else{
     const allowed=await api.daySync({account:uid,action:'permission'});
     if(!current())return;
     if(!allowed.permission){msg.textContent='Hintergrundzugriff nicht freigegeben.';return}
     const result=await rpc('einwilligen-B1');
     if(!current()||!result.schluessel)throw Error();
     try{
      const started=await api.daySync({account:uid,action:'enable',grant:result.schluessel,api:window.SVBC_CFG.anon});
      if(!started.active)throw Error();
     }catch(e){
      if(result.vorgang)await fwSb().rpc('health_hintergrund_freigabe',{p_aktion:'abbrechen',p_konto:uid,p_token:result.vorgang});
      throw e
     }
    }
    busy=false;await check();
   }catch{
    if(!current())return;
    if(!off&&toggle.dataset.active==='0'){
     toggle.dataset.active='retry';toggle.textContent='Status erneut pr\u00fcfen';
     msg.textContent='Abgleich nicht best\u00e4tigt. Pr\u00fcfe die Freigabe erneut.';
     return;
    }
    msg.textContent=off?'Bitte den Stopp mit Netz erneut bestätigen.':toggle.dataset.active==='local'?'Lokaler Stopp fehlgeschlagen.':'Abgleich konnte nicht gestartet werden.'}
   finally{busy=false;if(!toggle.hidden)toggle.disabled=false}
  };
 }
 const view=async(action='stand')=>{
  clear();const id=revision;
  expiry=setTimeout(()=>{if(revision===id){root.open=false;clear()}},300000);
  line('Verlauf wird geladen …');
  try{
   const state=await call(action);
   if(!valid(id))return;
   body.replaceChildren();
   if(action==='loeschen'){
    const c=window.Capacitor;
    if(c?.getPlatform?.()==='android'&&c.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='stopDaySync')))try{await c.Plugins.SVSteps.stopDaySync()}catch{}
    if(valid(id)){root.onRevoke?.();line('Verlauf gelöscht. Die Speicherung ist aus.')}return
   }
   if(state.darf!==true){
    line('Für bestätigte Erwachsenenkonten ab 18 Jahren.');
    btn('Früheren Verlauf löschen',confirmDelete);return;
   }
   if(!state.aktiv){
    if(!canStart){line('Keine Speicherung aktiv. Aktivieren kannst du sie in der mobilen App.');return}
    line('Freiwillig speichern · Nur du siehst den Verlauf in der App.');
    line('Ich willige ein, dass der Verein Schlafdauer, Ruhepuls und Aktivenergie der letzten sechs abgeschlossenen Tage bei jedem Wochenabruf, auch bei aktivierter automatischer Aktualisierung auf meinen Geräten, in Supabase speichert. Für langfristige Vergleiche bleiben die Tageswerte bis zum Widerruf oder zur Kontolöschung gespeichert. Betreiber und Dienstleister haben technischen Zugriff.');
    line('Du kannst die App ohne Speicherung nutzen und hier jederzeit widerrufen und alle Tageswerte löschen.');
    btn('Einwilligen und Verlauf aktivieren',()=>view('einwilligen-H1'));return;
   }
   if(!state.token)throw Error();
   line('Speicherung aktiv · Bei jedem Wochenabruf werden abgeschlossene Tage aktualisiert.');
   btn('Widerrufen und löschen',confirmDelete);
   background(id,state.token);
   let archive=await call('lesen',state.token,{});
   if(!valid(id))return;
   if(!Array.isArray(archive.tage))throw Error();
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   archive={...archive,tage:archiveDays(archive.tage,today)};
   reviewConsent(id,state.token);
   if(!archive.tage.length){line('Noch keine Tageswerte. Öffne deine Wochenübersicht erneut.');return}
   const gapDays=(Date.parse(today)-Date.parse(archive.tage[0].tag))/86400000-1;
   if(gapDays>0){
    line(gapDays===1?'Gestern fehlt im Verlauf.':'Zuletzt fehlen '+gapDays+' Tage im Verlauf.');
    line('Die Wochenübersicht gleicht die letzten sechs abgeschlossenen Tage ab.');
   }
   const energie=wochenblick(archive.tage,today);
   energie(archive.tage,archive.mehr);
   line('Neueste zuerst · Nur Tage mit Messwerten');
   const list=document.createElement('div');body.append(list);
   let count=0,previousDay;
   function more(){
    const part=archive.tage.slice(count,count+14);
    for(const d of part){
     const stamp=Date.parse(d.tag+'T00:00:00Z');
     const missing=(previousDay-stamp)/86400000-1;
     if(missing>0){
      const gap=document.createElement('p');
      gap.textContent=missing===1?'1 Tag ohne Eintrag':missing+' Tage ohne Eintrag';
      list.append(gap);
     }
     previousDay=stamp;
     const day=document.createElement('p');
     const values=[d.schlaf_min!=null?'Schlaf '+Math.floor(d.schlaf_min/60)+' h '+d.schlaf_min%60+' min':'',d.ruhepuls!=null?'Ruhepuls '+d.ruhepuls+' bpm':'',d.aktiv_kcal!=null?d.aktiv_kcal+' Aktiv-kcal':''].filter(Boolean);
     day.textContent=d.tag.split('-').reverse().join('.')+' · '+values.join(' · ');list.append(day);
    }
    count+=part.length;
    if(count<archive.tage.length)btn('Ältere Tage',()=>{body.lastElementChild.remove();more()});
    else if(archive.mehr===true&&count){
     const vor=archive.tage[count-1].tag;
     btn('Ältere Tage',async()=>{
      const next=body.lastElementChild;
      if(next.disabled||!valid(id))return;
      next.disabled=true;next.textContent='Lädt …';
      try{
       const page=await call('lesen',state.token,{vor});
       if(!valid(id))return;
       if(!Array.isArray(page.tage))throw Error();
       const tage=archiveDays(page.tage,today);
       if(tage.some(d=>d.tag>=vor)||(!tage.length&&page.mehr))throw Error();
       energie(tage,page.mehr);next.remove();archive={...page,tage};count=0;more();
      }catch{if(valid(id)){next.disabled=false;next.textContent='Ältere Tage erneut laden'}}
     });
    }
   }
   more();
  }catch{if(valid(id)){body.replaceChildren();line('Der aktuelle Stand konnte nicht bestätigt werden.');btn('Erneut prüfen',()=>view());btn('Widerrufen und löschen',confirmDelete)}}
 };
 function confirmDelete(){
  clear();line('Alle gespeicherten Tageswerte endgültig löschen und die Speicherung beenden?');
  btn('Ja, löschen',()=>view('loeschen'));btn('Abbrechen',()=>view());
 }
 root.ontoggle=()=>{if(root.open&&active())view();else clear()};
 root.forget=()=>{clear();root.open=false};
 function wochenblick(rows,today){
  // Feste Berliner Kalendertage. Kein Versatz durch Sommerzeit oder ausgelassene Tage.
  const byDay=new Map(rows.map(d=>[d.tag,d]));
  const days=Array.from({length:14},(_,i)=>new Date(Date.parse(today)-(14-i)*86400000).toISOString().slice(0,10));
  const box=document.createElement('article');box.className='hz-vergleich';
  const date=d=>d.slice(8)+'.'+d.slice(5,7)+'.';
  const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  add(box,'h3','Deine letzten 7 Tage');
  add(box,'small',date(days[7])+' bis '+date(days[13])+' · Tagesmittel');
  for(const [key,label,unit] of [['schlaf_min','Schlaf',''],['ruhepuls','Ruhepuls',' bpm'],['aktiv_kcal','Aktivenergie',' kcal']]){
   const values=days.map(day=>byDay.get(day)?.[key]);
   const prev=values.slice(0,7).filter(Number.isFinite),now=values.slice(7).filter(Number.isFinite);
   if(now.length<2)continue;
   const format=a=>{
    if(!a.length)return '–';
    const mean=Math.round(a.reduce((sum,n)=>sum+n,0)/a.length);
    return key==='schlaf_min'?Math.floor(mean/60)+' h '+String(mean%60).padStart(2,'0')+' min':mean.toLocaleString('de-DE')+unit;
   };
   const row=add(box,'div','');row.dataset.messreihe=key;
   add(row,'b',label);add(row,'strong',format(now));
   const bars=add(row,'span','');bars.setAttribute('aria-hidden','true');
   const max=Math.max(1,...prev,...now);
   values.forEach((v,i)=>{
    const bar=add(bars,'i','');
    if(Number.isFinite(v))bar.style.height=Math.max(2,Math.round(v/max*28))+'px';
    else bar.className='hz-luecke';
   });
   add(row,'small','Vorwoche '+format(prev)+' · '+prev.length+'/7');
   add(row,'small',now.length+'/7 Tage');
   if(key==='schlaf_min'&&window.HZK?.schlaf){
    let ziel;
    try{
     if(uid===SVU.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut){
      const plan=JSON.parse(localStorage.getItem('sv-sleep-plan-v1:'+uid));
      if(hzPlanPruefen(plan))ziel=plan.goal;
     }
    }catch{}
    const v=window.HZK.schlaf({dauer:values,ziel}).vergleich;
    if(v&&v.art!=='Vergleichswert'){
     const detail=add(row,'details','');detail.className='hz-nacht';
     const diff=Math.abs(v.differenz).toLocaleString('de-DE');
     const delta=v.differenz===0?(v.art==='Ziel'?'Ziel erreicht':'wie üblich'):diff+' min '+(v.differenz>0?'mehr':'weniger');
     add(detail,'summary',date(days[13])+' · '+format([values[13]])+' · '+delta);
     const basis=v.art==='Ziel'?'Dein Schlafziel auf diesem Gerät':'Dein Median der vorigen 13 Tage';
     add(detail,'small',basis+' · '+v.min.toLocaleString('de-DE')+' min. Verglichen wird nur die Schlafdauer.');
    }
   }
  }
  if(box.querySelector('[data-messreihe]'))body.append(box);
  // Nur bereits geladene Tage verwenden. Erst vergleichen, wenn das Kalenderfenster vollständig abgefragt ist.
  const row=box.querySelector('[data-messreihe="aktiv_kcal"]');
  const start=Date.parse(today)-28*86400000;
  const last=Array(28).fill(null);
  let detail;
  return (page,mehr)=>{
   if(!row||!window.HZK?.belastung)return;
   for(const d of page){
    const i=(Date.parse(d.tag)-start)/86400000;
    if(Number.isInteger(i)&&i>=0&&i<28)last[i]=d.aktiv_kcal??null;
   }
   const result=window.HZK.belastung({last,quelle:'kcal'});
   if(result.wochenTage!==7)return;
   if(!detail)detail=add(row,'details','');
   detail.className='hz-nacht hz-energie';
   const complete=!mehr||page.some(d=>Date.parse(d.tag)<=start);
   const sum=result.woche.toLocaleString('de-DE')+' kcal';
   const summary=detail.querySelector('summary')||add(detail,'summary','');
   const note=detail.querySelector('small')||add(detail,'small','');
   summary.textContent='7 Tage · '+sum;
   note.textContent='Summe der Aktivenergie. Kein Maß für deine Fitness.';
   if(!complete){
    note.textContent+=' Für den Vergleich unten „Ältere Tage“ laden.';
   }else if(Number.isFinite(result.verhaeltnis)){
    const delta=Math.round((result.verhaeltnis-1)*100);
    summary.textContent+=' · '+(delta>0?'+':'')+delta+' %';
    note.textContent='Vergleich mit dem Tagesmittel aus '+result.basisTage+' von 28 Tagen, auf 7 Tage hochgerechnet. Aktivenergie ist nur ein grober Hinweis auf Belastung.';
   }
  };
 }
 function archiveDays(rows,today){
  return rows.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d?.tag)&&d.tag<today&&
   Number.isFinite(Date.parse(d.tag+'T00:00:00Z'))&&new Date(d.tag+'T00:00:00Z').toISOString().slice(0,10)===d.tag)
   // Dieselben Grenzen wie im Tagesarchiv. Defekte Teilwerte einzeln verwerfen.
   .map(d=>{
    const row={tag:d.tag};
    for(const [key,min,max] of [['schlaf_min',1,1500],['ruhepuls',1,300],['aktiv_kcal',0,100000]]){
     const n=d[key];
     if(Number.isInteger(n)&&n>=min&&n<=max)row[key]=n;
    }
    return row;
   }).filter(row=>Object.keys(row).length>1)
   .sort((a,b)=>b.tag.localeCompare(a.tag));
 }
 root.latest=async valid=>{
  const state=await call('stand');
  if(!valid())return null;
  if(state.darf!==true)return {unavailable:true};
  if(!state.aktiv)return null;
  if(!state.token)throw Error();
  const archive=await call('lesen',state.token,{});
  if(!valid()||!Array.isArray(archive.tage))throw Error();
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const days=archiveDays(archive.tage,today);
  if(!days.length)return {empty:true};
  const end=Date.parse(days[0].tag+'T00:00:00Z');
  const week=Array.from({length:7},(_,i)=>{
   const tag=new Date(end-(6-i)*86400000).toISOString().slice(0,10);
   return days.find(d=>d.tag===tag)||{tag};
  });
  return {...days[0],week};
 };
 root.sync=async(days,stillHere)=>{
  if(!days.length||!stillHere()||!active())return;
  try{
   const state=await call('stand');
   if(!state.aktiv||!state.token||!stillHere()||!active())return;
   const result=await call('abgleich',state.token,days);
   if(!result.ok)throw Error();
  }catch{if(stillHere()&&active())head.textContent='Mein Verlauf · Abgleich ausstehend';return}
  if(stillHere()&&active())head.textContent='Mein Verlauf';
 };
 return root;
}
function hzHealthTour(demo,connect,source,active,live){
 const link=document.createElement('button');
 link.type='button';link.className='hz-tour-link';link.textContent='Was bringt mir Health?';
 demo.append(link);
 const pages=[
  ['heim-morgen','Dein Tag in drei Ringen','Schlaf, Erholung und Belastung auf einen Blick. Tippe auf einen Ring und wische zum nächsten. Fehlende Werte bleiben offen.'],
  ['fitinn-kabine','Du entscheidest','Wähle in '+source+', was du teilst. Deine Messwerte sieht kein Mitspieler. Für den Langzeitverlauf fragen wir dich separat.'],
  ['fitinn-cardio','Jeder Trainingstag zählt','Nach fünf abgeschlossenen Fit-Inn-Trainingstagen steigst du ein Level auf. Auch ohne Uhr. '+(live?'Für Live-Puls aktiviere die Pulsübertragung deiner Uhr.':'Die Werte deiner Uhr erscheinen nach dem Abgleich.')]
 ];
 link.onclick=()=>{
  if(!active()||!link.isConnected)return;
  const dlg=document.createElement('dialog');
  dlg.className='hz-tour';dlg.setAttribute('aria-labelledby','hz-tour-title');
  dlg.innerHTML='<div class="hz-tour-pic"><button type="button" aria-label="Schließen">×</button></div><article aria-live="polite"><small></small><h2 id="hz-tour-title"></h2><p></p></article><footer><button type="button">Zurück</button><button type="button"></button></footer>';
  const [close,back,next]=dlg.querySelectorAll('button'),pic=dlg.firstElementChild;
  let index=0,point;
  const draw=i=>{
   index=Math.max(0,Math.min(pages.length-1,i));
   const [img,title,copy]=pages[index];
   pic.style.backgroundImage='linear-gradient(180deg,transparent 42%,#182020),url("./partner/'+img+'.webp")';
   dlg.querySelector('small').textContent='HEALTH   ·   '+(index+1)+' / 3';
   dlg.querySelector('h2').textContent=title;
   dlg.querySelector('p').textContent=copy;
   back.hidden=!index;next.textContent=index===2?'Jetzt freischalten':'Weiter';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dlg.querySelector('article').animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190});
  };
  function step(n){
   if(index+n<0||index+n>=pages.length)return;
   draw(index+n);if(typeof svHaptic==='function')svHaptic('light');
   if(back.hidden)next.focus({preventScroll:true});
  }
  close.onclick=()=>dlg.close();back.onclick=()=>step(-1);
  next.onclick=()=>{if(index<2)step(1);else{dlg.close();if(active()&&connect.hasAttribute('data-activate'))connect.click()}};
  dlg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}};
  dlg.ontouchstart=e=>{point=e.touches.length===1?e.touches[0]:null};
  dlg.ontouchcancel=()=>{point=null};
  dlg.ontouchend=e=>{
   const start=point;point=null;if(!start||e.touches.length)return;
   const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY;
   if(Math.abs(x)>46&&Math.abs(x)>1.5*Math.abs(y)){if(e.cancelable)e.preventDefault();step(x<0?1:-1)}
  };
  document.body.append(dlg);draw(0);dlg.showModal();
  const timer=setInterval(()=>{if(!dlg.isConnected||!active()||!connect.hasAttribute('data-activate')){clearInterval(timer);dlg.close()}},500);
  dlg.onclose=()=>{clearInterval(timer);dlg.remove()};
 };
}
function hzDirektPuls(plugin,active,onSample=null,onGap=null){
 const root=document.createElement('details');
 root.className='hz-extra hz-archiv hz-direkt';
 root.innerHTML='<summary>Live-Puls</summary><section><p>Nur hier sichtbar. Keine Speicherung.</p><details class="hz-sensor-help"><summary>Wie starte ich die Übertragung?</summary><label>Gerät<select><option>Fitbit Air</option><option>Fitbit Charge 6</option><option>Pixel Watch ab 2</option><option>Andere Uhr oder Sensor</option></select></label><ol></ol></details><strong hidden></strong><p role="status"></p><button type="button">Sensor auswählen</button></section>';
 const button=root.querySelector('button'),value=root.querySelector('strong'),status=root.querySelector('[role=status]');
 const device=root.querySelector('select'),steps=root.querySelector('ol');
 const guides=[
  ['Öffne Google Health und tippe auf „Verbindungen“.','Wähle Fitbit Air und dann „Herzfrequenz teilen“.','Halte den Tracker nah ans Handy und tippe auf „Jetzt starten“.','Kehre hierher zurück und tippe auf „Sensor auswählen“.'],
  ['Wische auf dem Zifferblatt nach unten und öffne „HF-Übertragung“.','Tippe hier auf „Sensor auswählen“ und wähle Charge 6.','Bestätige auf dem Tracker mit „Teilen“ und „Starten“.'],
  ['Wische auf der Uhr nach unten und öffne „Connected Fitness“.','Tippe hier auf „Sensor auswählen“.','Bestätige die Verbindung auf der Uhr.'],
  ['Suche im Sportmenü nach „Herzfrequenz senden“ oder „Broadcast HR“.','Aktiviere die Übertragung und wähle hier den Sensor aus.','Ohne Bluetooth-Pulsübertragung nutze die synchronisierten Werte unter „Meine Werte“.']
 ];
 device.onchange=()=>steps.replaceChildren(...guides[device.selectedIndex].map(text=>{
  const li=document.createElement('li');li.textContent=text;return li;
 }));
 device.onchange();
 let current;
 function stop(message=''){
  const old=current;current=null;
  clearInterval(old?.guard);clearTimeout(old?.expiry);clearTimeout(old?.waiting);clearTimeout(old?.retry);
  old?.cleanup?.();
  old?.abmelden?.();
  value.textContent='';value.hidden=true;status.textContent=message;
  button.textContent='Sensor auswählen';
  if(old)onGap?.();
 }
 root.stop=stop;
 root.ontoggle=()=>{if(!root.open)stop()};
 button.onclick=async()=>{
  if(current){stop();return}
  if(!active()||!root.open)return;
  if(FW.gurt||FW.koppelt){status.textContent='Der Sensor ist im Training aktiv.';return}
  device.closest('details').open=false;
  await connect();
 };
 async function connect(reconnectId=null){
  const link=current={};
  // Beim Einfrieren der WebView laufen weder Guard noch Ablaufzeit zuverlässig.
  const suspend=event=>{
   if(current!==link||value.hidden)return;
   if(event.type==='visibilitychange'&&!document.hidden)return;
   if(event.type==='sv-app-active'&&event.detail!==false)return;
   clearTimeout(link.expiry);
   value.hidden=true;value.textContent='';status.textContent='Warte auf ein neues Signal …';
   onGap?.();
  };
  const events=['pagehide','sv-native-pause','sv-app-active'];
  document.addEventListener('visibilitychange',suspend);
  for(const name of events)window.addEventListener(name,suspend);
  link.cleanup=()=>{
   document.removeEventListener('visibilitychange',suspend);
   for(const name of events)window.removeEventListener(name,suspend);
  };
  const valid=()=>current===link&&root.open&&root.isConnected&&active()&&!HZ.nativePaused&&!document.hidden&&root.getClientRects().length>0;
  const lost=reason=>{
   if(link!==current)return;
   if(!valid()){stop();return}
   if(reason||reconnectId||!link.deviceId){stop(reason||'Verbindung getrennt.');return}
   const id=link.deviceId;
   stop('Signal verloren · Verbinde erneut …');
   const pending=current={};
   button.textContent='Abbrechen';
   pending.retry=setTimeout(()=>{
    if(current!==pending)return;
    if(!root.open||!root.isConnected||!active()||HZ.nativePaused||document.hidden||!root.getClientRects().length||FW.gurt||FW.koppelt){stop();return}
    connect(id);
   },1500);
  };
  button.textContent='Abbrechen';status.textContent=reconnectId?'Verbinde erneut …':'Wähle deinen Sensor aus.';
  link.guard=setInterval(()=>{if(!valid()&&link===current)stop()},500);
  link.waiting=setTimeout(()=>{if(link===current)stop('Keine Verbindung. Prüfe Bluetooth und die Pulsübertragung.')},60000);
  link.read=(bpm,reason)=>{
   if(!valid()){lost();return}
   clearTimeout(link.expiry);
   if(!Number.isInteger(bpm)||bpm<1||bpm>300){
    value.hidden=true;value.textContent='';status.textContent=reason?'Signal prüfen.':'Kein gültiger Messwert.';onGap?.();return
   }
   value.hidden=false;value.textContent=bpm+' bpm';status.textContent='Live · Bluetooth';
   link.expiry=setTimeout(()=>{
    if(link!==current)return;
    value.hidden=true;value.textContent='';status.textContent='Warte auf ein neues Signal …';onGap?.();
   },8000);
   onSample?.(bpm);
  };
  try{
   link.deviceId=await fwGurtNativ(plugin,valid,lost,link,reconnectId);
   if(!valid()){link.abmelden?.();lost();return}
   clearTimeout(link.waiting);button.textContent='Trennen';
   if(value.hidden)status.textContent='Verbunden · Warte auf Puls …';
  }catch(error){
   if(current!==link)return;
   if(/permission|not authorized|unauthorized|securityexception/i.test(error?.message||'')){
    stop('Erlaube Bluetooth in den App-Einstellungen und wähle den Sensor erneut.');
   }else stop(error?.message==='Bluetooth disabled'?'Bluetooth ist aus. Schalte es ein und wähle den Sensor.':'Keine Verbindung. Prüfe Bluetooth und die Pulsübertragung.');
  }
 }
 return root;
}
function hzPulspunkt(data,now,os='android'){
 const bpm=data?.sampleBpm,time=data?.sampleTime;
 if(!Number.isSafeInteger(time)||time<=0||time>now||now-time>=86400000||
    !Number.isInteger(bpm)||bpm<1||bpm>300)return null;
 const box=document.createElement('p');
 box.className='hz-pulspunkt';
 const stamp=new Date(time).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const value=document.createElement('b');
 value.textContent=bpm+' bpm';
 box.append(value,document.createTextNode('Gemessen am '+stamp+' Uhr · '+(os==='ios'?'Apple Health':'Health Connect')));
 return box;
}

function hzVorschau(home,hello,kind){
  const u=typeof SVU!=='undefined'&&SVU;
  const old=hello.querySelector('.hz-super');
  if(!u?.id||u.role!=='admin'||u.jugend_spieler||kind||window.__svbcOut){
    old?.remove();HZ.view=null;return null;
  }
  if(HZ.view?.uid!==u.id){
    old?.remove();
    const v=HZ.view={uid:u.id,key:'sv-view:'+u.id,on:true};
    try{v.on=localStorage.getItem(v.key)!=='off'}catch{}
    (async()=>{
      try{
        const {data,error}=await SVB.sb.rpc('sv_superview');
        if(error||!data?.ok||HZ.view!==v||SVU?.id!==v.uid||window.__svbcOut)return;
        v.ready=true;v.plan=data.plan;v.elf=data.elf;hzOrdnen();
      }catch{}
    })();
  }
  const v=HZ.view;
  if(!v.ready)return null;
  if(!old){
    const btn=document.createElement('button');btn.type='button';btn.className='hz-super';
    btn.setAttribute('role','switch');btn.textContent='Superview';btn.append(document.createElement('i'));
    hello.firstElementChild.append(btn);
    btn.onclick=()=>{
      if(v!==HZ.view||v.uid!==SVU?.id)return;
      v.on=!v.on;
      try{localStorage.setItem(v.key,v.on?'on':'off')}catch{}
      home.dataset.bereich=v.on?'gesundheit':'orga';hzOrdnen();
    };
  }
  hello.querySelector('.hz-super').setAttribute('aria-checked',String(v.on));
  return v;
}
function hzPlanVorschau(row,v){
  if(v!==HZ.view||!v?.on||v.uid!==SVU?.id||!v.plan)return;
  const d=document.createElement('dialog'),p=v.plan;
  d.className='hz-read';d.setAttribute('aria-label','Fit-Inn Vorschau');
  d.innerHTML='<button autofocus>Schließen</button><small>Fit-Inn · Vorschau</small><h2></h2><p></p>';
  d.querySelector('button').onclick=()=>d.close();
  d.querySelector('h2').textContent=p.titel;
  d.querySelector('p').textContent=p.saetze+' Sätze · '+p.wdh_von+' bis '+p.wdh_bis+' Wiederholungen · '+p.pause_s+' s Pause';
  for(const [i,pair] of (p.paare||[]).entries()){
    const item=document.createElement('section');item.textContent=(i+1)+'. '+(pair||[]).join(' / ');d.append(item);
  }
  row.append(d);d.onclose=()=>d.remove();d.showModal();
}

function hzRollenErneut(){
 const r=HZ.rollen;
 if(!r||(!r.fehler&&r.role===SVU?.role&&Date.now()-r.stand<300000)||r.laden||window.__svbcOut||r.uid!==SVU?.id||document.hidden||navigator.onLine===false)return;
 r.neu=true;
 hzOrdnen();
}
window.addEventListener('online',hzRollenErneut);
window.addEventListener('sv-native-resume',hzRollenErneut);
window.addEventListener('sv-app-active',e=>{if(e.detail===true)hzRollenErneut()});
document.addEventListener('visibilitychange',hzRollenErneut);
function hzMeineRollen(home,hello,junior){
 const uid=SVU?.id;
 let nav=hello.querySelector('.hzRessorts')||home.querySelector(':scope > .hzRessorts');
 const clear=()=>{nav?.remove()};
 const restoreEntries=()=>{
  for(const entry of home.querySelectorAll('#svHeute .ht-liste button[data-hz-promoted]'))entry.removeAttribute('data-hz-promoted');
 };
 home.hzPrio=null;
 if(!uid||junior||window.__svbcOut||typeof SVB==='undefined'||!SVB.sb?.from||!SVB.sb?.rpc){HZ.rollen?.abbruch?.abort();HZ.rollen=null;clear();restoreEntries();return false}
 if(HZ.rollen?.uid!==uid||HZ.rollen.role!==SVU.role||HZ.rollen.neu){
  clear();restoreEntries();nav=null;
  HZ.rollen?.abbruch?.abort();
  const alt=HZ.rollen?.uid===uid&&HZ.rollen.role===SVU.role?HZ.rollen:null;
  const state=HZ.rollen={uid,role:SVU.role,player:!!alt?.player,keys:[],laden:true,versuch:alt?.fehler?alt.versuch+1:1};
  const valid=()=>HZ.rollen===state&&SVU?.id===uid&&SVU.role===state.role&&!window.__svbcOut;
  const controller=state.abbruch=new AbortController();
  const stop=new Promise(resolve=>controller.signal.addEventListener('abort',()=>resolve(null),{once:true}));
  const timer=setTimeout(()=>controller.abort(),12000);
  // Bei einem Teilfehler bleibt die Antwort der anderen Abfrage nutzbar.
  const load=async build=>{
   if(!valid()||controller.signal.aborted)return null;
   const query=build();
   return Promise.race([stop,query.abortSignal?query.abortSignal(controller.signal):query]);
  };
  const functions=load(()=>SVB.sb.from('person_funktionen').select('bereich,stufe').eq('user_id',uid));
  const membership=load(()=>SVB.sb.rpc('meine_mannschaft'));
  // Die bestätigte Mannschaft braucht nicht auf die Liste der Zusatzfunktionen zu warten.
  membership.then(answer=>{
   if(!valid()||state.player||state.role!=='planer'||answer?.error||answer?.data?.ok!==true||!answer.data.ich)return;
   state.player=true;hzOrdnen();
  },()=>{});
  Promise.allSettled([functions,membership]).then(([f,m])=>{
   clearTimeout(timer);delete state.abbruch;
   if(!valid()){if(HZ.rollen===state)HZ.rollen=null;return}
   state.laden=false;state.stand=Date.now();
   const rollen=f.value?.data;
   const rollenOk=!f.value?.error&&Array.isArray(rollen)&&rollen.every(r=>typeof r?.bereich==='string');
   const team=m.value?.data;
   const teamOk=!m.value?.error&&(team?.ok===false||team?.ok===true&&!!team.ich);
   state.fehler=!rollenOk||!teamOk;
   if(state.fehler&&state.versuch<=3){
    setTimeout(()=>{if(valid())hzRollenErneut()},[3000,15000,60000][state.versuch-1]);
   }
   state.keys=rollenOk?rollen.filter(r=>['helfer','stellv','leitung'].includes(r.stufe)).map(r=>r.bereich):[];
   state.player=teamOk&&team.ok===true;
   hzOrdnen();
  });
 }
 const state=HZ.rollen;
 if(home.dataset.bereich==='gesundheit'){clear();restoreEntries();return state.player}
 const allowed=k=>k==='finanzen'?typeof svDarf==='function'&&svDarf(k)===true:typeof svTabAllowed==='function'&&svTabAllowed(k)===true;
 const entries=[
 ['finanzen','Finanzen','Konto und Zahlungsplan','ressort-konto'],
 ['sponsoring','Partner','Firmen und Verträge','ressort-verbund'],
 ['studio','Kommunikation','Medien und Werkzeuge','ressort-studio'],
 ['plakat','Spieltagsstudio','Plakate und Beiträge','stadion-abend'],
 ['veranstaltungen','Veranstaltungen','Termine und Helfer','ressort-events'],
 ['kasse','Kasse','Kassenbereich','ressort-reserve'],
 ['scout','Scouting','Spieler beobachten','orga-taktik'],
 ['kader','Kader','Planung','r-trikot']
 ].filter(([k])=>{
   const access=typeof svDarf==='function'&&svDarf(k==='studio'?'studio:social':k)===true;
   const assigned=state.keys.includes(({scout:'scouting',veranstaltungen:'orga'})[k]||k);
   return (assigned||(['studio','sponsoring','finanzen'].includes(k)&&access)||SVU.role==='admin')&&allowed(k);
 });
 // Nur lokale Tageszähler. Die Rollenprüfung oben bleibt maßgeblich.
 const storage='sv_orga_prio_1:'+uid;
 const lokalAktiv=()=>{try{return localStorage.getItem(storage)!=='off'}catch{return false}};
 const scores=new Map(),validKeys=new Set(entries.map(([k])=>k));
 const read=()=>{
  try{
   const day=Math.floor(Date.now()/86400000),rows=JSON.parse(localStorage.getItem(storage)||'[]');
   return Array.isArray(rows)?rows.filter(r=>Array.isArray(r)&&r.length===3&&
    Number.isInteger(r[0])&&r[0]<=day&&r[0]>day-7&&validKeys.has(r[1])&&Number.isInteger(r[2])&&r[2]>0&&r[2]<=100):[];
  }catch{return []}
 };
 const recent=lokalAktiv()?read():[];
 if(!state.laden&&!state.fehler&&lokalAktiv())try{
  const saved=localStorage.getItem(storage);
  if(saved&&saved!==JSON.stringify(recent)){
   if(recent.length)localStorage.setItem(storage,JSON.stringify(recent));else localStorage.removeItem(storage);
  }
 }catch{}
 for(const [,k,n] of recent)scores.set(k,(scores.get(k)||0)+n);
 const rank=k=>scores.get(k)>=5?scores.get(k):0;
 entries.sort(([a],[b])=>rank(b)-rank(a));
 home.hzPrio={uid,validKeys,record:k=>{
  if(!lokalAktiv()||state.laden||state.fehler||!validKeys.has(k)||SVU?.id!==uid||window.__svbcOut||!allowed(k))return;
  const rows=read(),now=Math.floor(Date.now()/86400000),today=rows.find(r=>r[0]===now&&r[1]===k);
  if(today)today[2]=Math.min(100,today[2]+1);else rows.push([now,k,1]);
  try{localStorage.setItem(storage,JSON.stringify(rows))}catch{}
 }};
 if(!home.hzPrioWired){
  home.hzPrioWired=true;
  window.addEventListener('storage',e=>{
   const user=home.hzPrio?.uid;
   if(!user||user!==SVU?.id||window.__svbcOut||!home.isConnected)return;
   if(e.key!==null&&e.key!=='sv_orga_prio_1:'+user)return;
   if(e.key!==null&&e.newValue!=='off'&&e.newValue!==null&&e.oldValue!=='off')return;
   if(typeof hzOrdnen==='function')hzOrdnen();
  });
  home.addEventListener('click',e=>{
   const b=e.target.closest('button[data-ressort],#svHeute button[data-ht]');
   if(!e.isTrusted||!b||b.disabled||home.dataset.bereich!=='orga'||!b.getClientRects().length)return;
   home.hzPrio?.record(b.dataset.ressort||b.dataset.ht);
  },true);
 }
 const liste=home.querySelector('#svHeute .ht-liste');
 if(liste&&home.dataset.bereich==='orga'){
  for(const old of liste.querySelectorAll('[data-hz-promoted]')){
   if(!validKeys.has(old.dataset.ht)||!rank(old.dataset.ht)||old.querySelector('.ht-n'))old.removeAttribute('data-hz-promoted');
  }
  for(let i=entries.length-1;i>=0;i--){
   const k=entries[i][0],ziel=liste.querySelector('button[data-ht="'+k+'"]');
   if(!ziel||ziel.disabled)continue;
   if(rank(k)&&!ziel.querySelector('.ht-n')){
    if(!ziel.hasAttribute('data-hz-promoted'))ziel.setAttribute('data-hz-promoted','');
   }else if(ziel.getClientRects().length&&getComputedStyle(ziel).visibility==='visible')entries.splice(i,1);
  }
 }
 if(!entries.length){clear();restoreEntries();return state.player}
 const key=JSON.stringify([uid,entries.map(e=>e[0])]);
 if(nav?.dataset.key!==key){
  clear();nav=document.createElement('nav');nav.className='hzRessorts';nav.dataset.key=key;nav.setAttribute('aria-label','Meine Bereiche');
  for(const [k,title,sub,img] of entries){
   const b=document.createElement('button');b.type='button';b.dataset.ressort=k;b.style.setProperty('--motiv','url("partner/'+img+'.webp")');
   b.innerHTML='<b>'+title+'</b><small>'+sub+'</small>';
   b.onclick=()=>{if(nav.isConnected&&SVU?.id===uid&&!window.__svbcOut&&allowed(k)){if(k==='finanzen')fbOeffnen();
    else if(k==='studio'&&typeof s115Kommunikation==='function')s115Kommunikation();
    else goTab(k)}};
   nav.append(b);
  }
  hello.append(nav);
 }
 return state.player;
}
function hzBereiche(home,hello,plan){
  const junior=plan.k==='jugendkind'||!!SVU?.jugend_spieler||
    (typeof jkIstKind==='function'&&jkIstKind())||(typeof min153Kind==='function'&&min153Kind());
  home.toggleAttribute('data-hz-junior',!!junior);
  if(HZ.dayHome!==home){
   HZ.dayObserver?.disconnect();HZ.dayHome=home;
   let visible;
   HZ.dayObserver=new MutationObserver(()=>{
    const next=!home.hidden&&home.getAttribute('aria-hidden')!=='true'&&home.getClientRects().length>0;
    if(next===visible)return;
    const day=home.querySelector('.hz-form');
    if(!next)day?.clearDay?.();else if(visible===false)day?.morning?.();
    visible=next;
   });
   HZ.dayObserver.observe(home,{attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
  }
  const linked=typeof hzMeineRollen==='function'&&hzMeineRollen(home,hello,junior);
  const view=hzVorschau(home,hello,junior);
  if(!view&&!linked&&!['spieler','spielermin'].includes(plan.k))home.classList.remove('hz-hat-studio');
  const diary=home.querySelector(':scope > .hz-technik');
  const seniorDiary=SVU?.id&&(linked||['spieler','spielermin'].includes(plan.k))&&!view&&!SVU.jugend_spieler&&
    !(typeof jkIstKind==='function'&&jkIstKind())&&!(typeof min153Kind==='function'&&min153Kind());
  if(diary&&(!seniorDiary||diary.owner!==SVU.id))diary.remove();
  else if(diary){
    diary.hidden=home.dataset.bereich!=='gesundheit';
    if(diary.hidden)diary.querySelector('details').open=false;
  }
  const oldGear=home.querySelector(':scope > .hz-gear');
  if(oldGear&&(!hello.querySelector('.hz-bereiche')||HZ.bereichUid!==SVU?.id||(!view&&!linked&&!['spieler','spielermin'].includes(plan.k))||SVU?.jugend_spieler||typeof jkIstKind==='function'&&jkIstKind()||typeof min153Kind==='function'&&min153Kind()))oldGear.remove();
  const oldSync=home.querySelector(':scope > .hz-sync');
  if(oldSync&&(!hello.querySelector('.hz-bereiche')||HZ.bereichUid!==SVU?.id||!linked&&!['spieler','spielermin'].includes(plan.k)||typeof jkIstKind==='function'&&jkIstKind()))oldSync.remove();
  // Fit-Inn-Banner und Kursantwort stehen hinter der Laufkarte, sobald es sie gibt, also außerhalb des Begrüßungsblocks (R1, Punkt 4, Lukas 23.12.2026).
  // Verschwindet der Block, gehen sie mit.
  const fitinnWeg=()=>home.querySelectorAll(':scope > :is(.hz-studio,.hz-kurs)').forEach(x=>x.remove());
  const fr=home.querySelector(':scope > .fr696');
  if(fr&&(fr.dataset.uid!==SVU?.id||junior||plan.k==='jugendkind'||SVU?.jugend_spieler||view?.on||home.dataset.bereich!=='gesundheit'))fr.remove();
  const removeTabs=()=>{
    const tabs=hello.querySelector('.hz-bereiche');
    tabs?.querySelector('.hz-form')?.clearDay?.();
    tabs?.remove();
    hello.querySelector('.hz-portrait')?.remove();
  };
  const fitness=['p696entry','fiHome'].filter(id=>hzDa(home.querySelector(':scope > #'+id)));
  if(plan.k==='jugendkind'||(typeof jkIstKind==='function'&&jkIstKind())){
    fitinnWeg();removeTabs();
    HZ.bereichUid=null;delete home.dataset.bereich;home.classList.remove('hz-player');return;
  }
  const minimal=plan.k==='spielermin';
  const uid=typeof SVU!=='undefined'&&SVU?.id;
  let row=hello.querySelector('.hz-bereiche');
  if(!uid||(!linked&&!view&&!fitness.length&&!minimal&&plan.k!=='spieler')){
    fitinnWeg();removeTabs();
    // Bei der Kaderplanung steht Orga schon vor der ersten Antwort fest.
    // Die zweite Registerkarte braucht weiterhin eine bestätigte Zuordnung.
    if(uid&&!junior&&!window.__svbcOut&&plan.k==='planer'){
      HZ.bereichUid=null;HZ.player=false;HZ.fbPreview=false;
      home.classList.remove('hz-player');home.dataset.bereich='orga';
    }else{HZ.bereichUid=null;delete home.dataset.bereich}
    return;
  }
  const player=(linked||minimal||plan.k==='spieler'||!!view?.on||!!(view&&svDarf('finanzen')===true))&&!(typeof min153Kind==='function'&&min153Kind());
  const chosen=HZ.bereichUid===uid&&HZ.fbPreview===!!view?.on?row?.chosenTab:null;
  if(HZ.bereichUid!==uid||HZ.player!==player||HZ.fbPreview!==!!view?.on){
    const keepTab=HZ.bereichUid===uid&&row&&home.dataset.bereich==='gesundheit';
    HZ.fbPreview=!!view?.on;
    fitinnWeg();removeTabs();row=null;
    HZ.bereichUid=uid;HZ.player=player;home.dataset.bereich=player&&chosen?chosen:player&&(plan.k!=='planer'||keepTab)?'gesundheit':'orga';
  }
  home.classList.toggle('hz-player',player);
  if(!home.dataset.bereich)home.dataset.bereich='orga';
  if(!row){
    fitinnWeg();
    row=document.createElement('div');row.className='hz-bereiche';row.chosenTab=player?chosen:null;
    row.innerHTML='<div class="hz-switch" role="group" aria-label="Meine Startseite">'+
      '<button type="button" data-bereich="orga">Orga</button>'+
      '<button type="button" data-bereich="gesundheit">Gesundheit</button></div>'+
      '<div class="hz-fit"><button type="button">Fit-Inn öffnen →</button><span>Aktuell gibt es hier keine weiteren Angebote.</span></div>';
    row.querySelector('.hz-fit button').onclick=()=>{if(typeof svMinimal==='function'&&svMinimal())goTab('fitinn');};
    row.querySelectorAll('[data-bereich]').forEach(btn=>btn.onclick=()=>{
      if(!row.isConnected||!hello.contains(row)||uid!==SVU?.id||uid!==HZ.bereichUid||window.__svbcOut)return;
      row.chosenTab=btn.dataset.bereich;
      if(home.dataset.bereich===btn.dataset.bereich)return;
      if(btn.dataset.bereich==='orga'&&row.hzSync){row.hzSync.open=false;row.hzSync.querySelector('.hz-week')?.clearWeek()}
      home.dataset.bereich=btn.dataset.bereich;
      hzOrdnen();
      if(home.dataset.bereich==='gesundheit')window.dispatchEvent(new Event('sv-health-open'));
    });
    hello.append(row);
    const rn=hello.querySelector('.hzRessorts');if(rn)hello.append(rn);
    if(player){
      const nav=row.querySelector('.hz-switch');nav.prepend(nav.lastElementChild);
      if(!view||view.uid===uid&&!view.on)hzBewegung(row,uid);
    }
  }
  if(player&&!view)hzTag(row,home,minimal);
  if(seniorDiary&&home.dataset.bereich==='gesundheit'&&typeof svWochenplan==='function'&&!diary?.isConnected){
    const entry=document.createElement('section');
    entry.className='hz-technik';entry.owner=uid;
    home.append(entry);
    svWochenplan(entry,'senior',true)(true);
  }
  const studioState=()=>{
    if(view?.on&&view.plan?.titel&&!(typeof FI!=='undefined'&&FI.owner===uid&&FI.d?.teilnahme?.status==='aktiv'&&FI.p?.darf))
      return ['preview',view.plan.titel,'Zum Training',''];
    if((!player&&!view)||typeof FI==='undefined'||FI.owner!==uid||SVU?.id!==uid||!FI.d?.ok)return null;
    const d=FI.d,t=d.teilnahme,status=t?.status;
    if(!d.darf)return null;
    if(!status||status==='zurueck'||status==='beendet')return d.offen?['an','Fit-Inn','Jetzt anmelden','']:null;
    const pending=typeof fiOffeneAntworten==='function'&&fiOffeneAntworten(d.terminwahl)>0;
    if(status==='aktiv'&&FI.p?.darf===true&&FI.p.plan?.titel&&FI.p.plan.aktiv!==false&&typeof fwStart==='function'){
      const count=FI.p.woche;
      return ['plan',FI.p.plan.titel,FI.p.heute?'Training ansehen':'Zum Training',
       FI.p.heute?'Heute trainiert':Number.isInteger(count)&&count>0?count+(count===1?' Einheit':' Einheiten')+' diese Woche':''];
    }
    if(pending&&['spieler','verein','aktiv'].includes(status))return ['wahl','Terminwahl','Termine öffnen',''];
    const label={spieler:'Anmeldung eingereicht',verein:'Einweisung',aktiv:'Mitgliedschaft',abgelehnt:'Anmeldung prüfen'}[status];
    return label?['status',label,'Details','']:null;
  };
  const state=studioState();
  const fitinn=sel=>row.querySelector(sel)||home.querySelector(':scope > '+sel);
  let banner=fitinn('.hz-studio');
  home.classList.toggle('hz-hat-studio',!!state);
  if(!state)banner?.remove();
  else{
    if(!banner){
      banner=document.createElement('button');banner.type='button';banner.className='hz-studio';
      banner.innerHTML='<small></small><strong></strong><span></span><b></b><i aria-hidden="true"><img src="fitness/studio.webp" alt=""></i>';
      banner.onclick=()=>{
       const current=studioState();
       if(!banner.isConnected||!current||current[0]!==banner.dataset.aktion)return;
       if(current[0]==='preview'){
         if(typeof fwProbe!=='function')return hzPlanVorschau(row,view);
         row.querySelector('.hz-form')?.clearDay?.();hzPartnerIntro();
         return fwProbe(view).then(ok=>{if(ok===false)hzPlanVorschau(row,view)});
       }
       if(current[0]==='plan'){
        const day=row.querySelector('.hz-form'),mode=day?.trainingMode?.();
        day?.clearDay?.();hzPartnerIntro();
        return fwStart(mode?{uid,mode}:undefined,true);
       }
       if(current[0]==='an')return fiAnmelden();
       if(current[0]==='wahl')return fiAnmelden(false,true);
       fiStatus();
      };
    }
    const nav=row.querySelector(':scope > .hz-muster, :scope > .hz-form')||row.querySelector('.hz-switch');
    if(fitness.includes('p696entry')){if(banner.parentNode!==home)home.append(banner);}
    else if(nav.nextElementSibling!==banner)nav.after(banner);
    const [action,title,cta,detail]=state;
    window.svFeedBadge?.(banner,action==='plan'?uid:null);
    if(banner.dataset.aktion!==action)banner.dataset.aktion=action;
    for(const [sel,value] of [['small',action==='an'?'Mitgliedschaft':'Fit-Inn'],['strong',title],['b',cta],['span',detail]]){
     const node=banner.querySelector(sel);
     if(node.textContent!==value)node.textContent=value;
    }
    if(banner.querySelector('span').hidden!==!detail)banner.querySelector('span').hidden=!detail;
  }
  // Offene Kursantwort direkt am Plan, ohne den Trainingsstart zu ersetzen.
  let invite=fitinn('.hz-kurs');
  const kurs=state?.[0]==='plan'&&FI.d.terminwahl?.athletik;
  if(kurs?.offen&&kurs.fehlt&&kurs.status!=='abgesagt'&&new Date(kurs.beginn).getTime()>Date.now()){
    if(!invite){
      invite=document.createElement('button');invite.type='button';invite.className='hz-kurs';
      invite.onclick=()=>{
        if(invite.isConnected&&studioState()?.[0]==='plan'&&FI.d.terminwahl?.athletik?.fehlt)fiAnmelden(false,true);
      };
    }
    if(banner.nextElementSibling!==invite)banner.after(invite);
    const label='Athletik · '+fiTerminZeit(kurs.beginn)+' Uhr · '+(kurs.dabei?'Bestätigen':'Antworten');
    if(invite.textContent!==label)invite.textContent=label;
  }else invite?.remove();
  // Die Superview zeigt den Plan als Vorschau. Gerätezugriff bleibt kontogebunden.
  const day=row.querySelector('.hz-form');
  if((player||view?.ready&&view.uid===uid)&&!SVU.jugend_spieler&&home.dataset.bereich==='gesundheit'){
    if(!day)row.querySelector('.hz-switch').after(hzTagesform(home,uid));
    if(player&&!junior&&!view?.on&&!fr?.isConnected&&typeof P696!=='undefined'&&P696.freeBanner){
      const free=P696.freeBanner();free.dataset.uid=uid;home.append(free);
    }
  }else if(day){day.clearDay();day.remove()}
  if((player||view)&&!SVU.jugend_spieler){
    let gear=home.querySelector(':scope > .hz-gear');
    if(!gear){gear=hzEquipment(home,uid);home.append(gear)}
    if(home.dataset.bereich!=='gesundheit'&&gear.open)gear.open=false;
  }
  row.querySelectorAll('[data-bereich]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.bereich===home.dataset.bereich)));
  row.querySelector('.hz-fit button').hidden=!!state||!minimal||fitness.includes('fiHome')||typeof FI!=='undefined';
  row.querySelector('.hz-fit span').hidden=!!state||fitness.length>0||minimal;
}
function hzOrgaBanner(kinder,folge,A,B,D,fremd,orga){
    for(const x of kinder)if(x.hasAttribute('data-orga-zu'))x.removeAttribute('data-orga-zu');
    // Die Banner gibt es nur im Bereich Orga; sonst bleibt die Überschrift Text (vorher stand dort ein grauer Systemknopf).
    if(document.getElementById('panel-home')?.dataset.bereich!=='orga'){
      for(const t of folge)if(t?.classList?.contains('hz-k')){const b=t.querySelector(':scope>button');if(b)t.textContent=b.textContent}
      return;
    }
    const bannerOwner=()=>String(HZ.bereichUid??(typeof SVU!=='undefined'?SVU?.id:null));
    for(const [z,items] of [['a',A],['b',B],['d',D.concat(fremd)]]){
      const title=folge.find(el=>el?.dataset?.hz===z&&el.classList.contains('hz-k'));
      if(!title||title.classList.contains('ruhig'))continue;
      let btn=title.querySelector('button');
      if(!btn){
        btn=document.createElement('button');btn.type='button';btn.textContent=title.textContent;
        title.replaceChildren(btn);
      }
      const render=()=>{
        const expanded=title.dataset.offen===bannerOwner();
        btn.setAttribute('aria-expanded',String(expanded));
        if(z==='d'){
          const topics=[...new Set(items.filter(orga).map(x=>x.querySelector('h2,h3,h4,.trh')?.textContent?.trim().replace(/\s+/g,' ')).filter(Boolean))];
          const hint=topics.slice(0,2).join(' · ')||'Übersicht öffnen';
          btn.dataset.hinweis=hint;btn.setAttribute('aria-label',btn.textContent+' · '+hint);
        }
        if(z==='a'){
          const cards=items.filter(orga);
          const preview=cards[0]?.querySelector('h2,h3,h4,.trh')?.textContent?.trim().replace(/\s+/g,' ');
          const count=cards.length===1?'1 Aufgabe':cards.length+' Aufgaben';
          const hint=count+(preview?' · '+preview:'');
          btn.dataset.hinweis=hint;btn.setAttribute('aria-label',btn.textContent+' · '+hint);
        }
        if(z==='b'){
          const calendar=items.find(x=>x.id==='kalHome'&&orga(x));
          const birthday=HZ.k==='leitung'&&calendar?.querySelector('.kal-fest summary span')?.textContent;
          const next=birthday?'Geburtstage · '+birthday:calendar?.dataset.next;
          if(next){btn.dataset.hinweis=next;btn.setAttribute('aria-label',btn.textContent+' · '+next)}
          else{btn.dataset.hinweis='Zum Kalender';btn.setAttribute('aria-label',btn.textContent+' · Zum Kalender')}
        }
        for(const x of items)if(orga(x))x.toggleAttribute('data-orga-zu',!expanded);
      };
      btn.onclick=event=>{if(typeof n2BannerTipp==='function')n2BannerTipp(btn,z,event,items.filter(orga));title.dataset.offen=btn.getAttribute('aria-expanded')==='true'?'':bannerOwner();render()};
      render();
    }
}

// Persönliches Postfach. Es bleibt beim vorhandenen Lesestatus der Meldung.
function hzNeuigkeiten(home,hello){
 const uid=typeof SVU!=='undefined'&&SVU?.id;
 const leitung=HZ.k==='leitung';
 const old=home.hzPost;
 if(old&&(old.uid!==uid||old.leitung!==leitung||!old.box.isConnected||old.box.parentElement!==hello||window.__svbcOut)){
  old.stop();home.hzPost=null;
 }
 if(!uid||window.__svbcOut||typeof SVB==='undefined'||!SVB.sb?.from)return;
 if(home.dataset.bereich!=='orga'){if(home.hzPost)home.hzPost.box.hidden=true;return}
 if(home.hzPost){if(home.hzPost.box.hidden)home.hzPost.box.hidden=false;home.hzPost.check();return}
 const box=document.createElement('details');
 box.className='hz-post';
 box.innerHTML='<summary>Neuigkeiten <span hidden></span></summary><div class="hz-post-list"></div><p role="status"></p><button type="button" hidden>Mehr anzeigen</button>';
 hello.append(box);
 const list=box.querySelector('div'),badge=box.querySelector('span'),note=box.querySelector('p'),more=box.querySelector('button');
 let last=-Infinity,busy=false,again=false,rows=[],moreAuto=false,observer,dirty=false;
 const abort=new AbortController();
 const valid=()=>home.hzPost?.box===box&&box.isConnected&&SVU?.id===uid&&!window.__svbcOut;
 const active=()=>valid()&&!document.hidden&&!box.hidden&&home.dataset.bereich==='orga'&&home.classList.contains('active');
 const state=home.hzPost={uid,box,leitung,check(){
  if(active()&&(dirty||performance.now()-last>60000))load();
 },stop(){abort.abort();observer?.disconnect();clearInterval(timer);box.remove()}};
 function button(m){
  const b=document.createElement('button');b.type='button';b.dataset.newsId=String(m.id);
  const t=document.createElement('b'),d=document.createElement('small');
  t.textContent=m.titel||'Mitteilung';
  const date=new Date(m.created_at);
  d.textContent=Number.isFinite(date.getTime())?date.toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
  b.append(t,d);
  b.onclick=async()=>{
   if(!valid()||b.disabled)return;
   b.disabled=true;
   try{await svMeldungZeigen([m.id])}finally{b.disabled=false}
  };
  return b;
 }
 function anzeigenAnzahl(n){
  badge.hidden=!n;badge.textContent=n?String(n):'';
  badge.setAttribute('aria-label',(n||0)+' ungelesen');
 }
 // Auch ohne Netz dürfen abgelaufene Hinweise nicht wieder in der Vorschau stehen.
 function abgelaufen(){
  if(!leitung||!rows.length)return false;
  const cutoff=Date.now()-7*86400000;
  const neu=rows.filter(m=>Date.parse(m.created_at)>=cutoff);
  if(neu.length===rows.length)return false;
  const keep=new Set(neu.map(m=>String(m.id)));
  for(const entry of [...list.children])if(!keep.has(entry.dataset.newsId)){
   if(entry===document.activeElement)box.querySelector('summary').focus({preventScroll:true});
   entry.remove();
  }
  anzeigenAnzahl(Math.max(0,Number(badge.textContent)-rows.length+neu.length));
  rows=neu;
  return true;
 }
 async function load(next=false){
  if(!active())return;
  if(abgelaufen())next=false;
  if(busy){if(!next)again=true;return}
  busy=true;dirty=false;last=performance.now();
  more.disabled=true;
  const cursor=next&&rows.at(-1)?.id;
  try{
   let q=SVB.sb.from('meldungen').select('id,titel,created_at',cursor?{}:{count:'exact'}).eq('user_id',uid).is('gelesen_at',null).order('id',{ascending:false});
   // Nur die Vorschau eingrenzen. Zähler und Folgeseiten verwenden denselben Filter.
   if(leitung)q=q.gte('created_at',new Date(Date.now()-7*86400000).toISOString());
   if(cursor)q=q.lt('id',cursor);
   const size=cursor?6:Math.min(990,Math.max(6,rows.length));
   const query=q.limit(size+1);
   const request=new AbortController();
   const cancel=()=>request.abort();
   const timeout=setTimeout(cancel,15000);
   abort.signal.addEventListener('abort',cancel,{once:true});
   const stopped=new Promise((_,reject)=>request.signal.addEventListener('abort',()=>reject(Error()),{once:true}));
   let response;
   try{
    response=await Promise.race([stopped,query.abortSignal?query.abortSignal(request.signal):query]);
   }finally{
    clearTimeout(timeout);abort.signal.removeEventListener('abort',cancel);
   }
   const {data,count,error}=response;
   if(!valid())return;
   if(error||!Array.isArray(data))throw Error();
   const part=data.slice(0,size);
   const unchanged=!cursor&&part.length===rows.length&&part.every((m,i)=>
    rows[i].id===m.id&&rows[i].titel===m.titel&&rows[i].created_at===m.created_at);
   const focusId=list.contains(document.activeElement)?document.activeElement?.dataset.newsId:null;
   if(!cursor){
    if(!unchanged){rows=[];list.replaceChildren()}
    anzeigenAnzahl(count);
   }
   if(!unchanged)for(const m of part)if(!rows.some(r=>r.id===m.id)){rows.push(m);list.append(button(m))}
   abgelaufen();
   if(!unchanged&&focusId&&!cursor)([...list.children].find(b=>b.dataset.newsId===focusId)||box.querySelector('summary')).focus({preventScroll:true});
   note.textContent=leitung?'Letzte 7 Tage · Alle Meldungen findest du über die Glocke.':rows.length?'':'Alles gelesen';
   more.hidden=data.length<=size;more.textContent='Mehr anzeigen';
   more.onclick=()=>{moreAuto=true;load(true)};
  }catch{
   if(!valid())return;
   note.textContent='Neuigkeiten konnten nicht aktualisiert werden.';
   moreAuto=false;more.hidden=false;more.textContent='Erneut versuchen';more.onclick=()=>load(!!cursor);
  }finally{
   busy=false;more.disabled=false;
   if(again&&valid()){again=false;refresh()}
  }
 }
 function refresh(){dirty=true;if(active())load()}
 if(typeof IntersectionObserver==='function'){
  observer=new IntersectionObserver(entries=>{
   if(moreAuto&&box.open&&!more.hidden&&!busy&&entries.some(e=>e.isIntersecting))load(true);
  });observer.observe(more);
 }
 const timer=setInterval(()=>{if(!valid())state.stop();else state.check()},65000);
 // Eine App-Rueckkehr kann mehrere Browser- und native Signale ausloesen.
 // Lesebestaetigungen und die Netzrueckkehr bleiben davon unabhaengig.
 let resumed=-Infinity;
 function resume(){
  if(!active()){dirty=true;return}
  const now=performance.now();
  if(now-resumed<500)return;
  resumed=now;refresh();
 }
 for(const name of ['sv-news-read','online'])window.addEventListener(name,refresh,{signal:abort.signal});
 for(const name of ['focus','sv-native-resume'])window.addEventListener(name,resume,{signal:abort.signal});
 window.addEventListener('sv-app-active',e=>{if(e.detail===true)resume()},{signal:abort.signal});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()},{signal:abort.signal});
 box.ontoggle=()=>{if(box.open)state.check()};
 state.check();
}
// One entrance per visible slot and app launch, even if a data refresh replaces the node.
function hzBannerStart(home){
 if(!home.matches('.active[data-bereich="gesundheit"]')||document.hidden)return;
 const state=HZ.bannerStart??={slots:new Map(),next:0,frame:0};
 if(state.slots.size===4&&[...state.slots.values()].every(s=>s.done))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const order=[];
 for(const el of home.querySelectorAll('.hz-form:has(.hz-local-launch,.hz-help-open),.hz-studio,#p696entry.p696-entry,.hz-gear summary')){
  const key=el.matches('.hz-form')?'health':el.matches('.hz-studio')?'studio':el.id==='p696entry'?'club':'gear';
  let slot=state.slots.get(key);
  if(slot?.done||!el.getClientRects().length)continue;
  if(!slot){
   slot={el,value:'0',done:reduced};state.slots.set(key,slot);
   if(reduced){slot.el=null;continue}
   el.style.setProperty('--hz-edge','0');
  }else if(slot.el!==el){
   slot.el.style.removeProperty('--hz-edge');slot.el=el;el.style.setProperty('--hz-edge',slot.value);
  }
  if(slot.start==null)order.push(slot);
 }
 // Reorder only bars which have not started yet when a late card arrives.
 state.queue=order;
 if(!order.length||state.frame)return;
 state.next=Math.max(state.next,performance.now()+40);
 function frame(now){
  state.frame=0;
  const skip=document.hidden||!home.isConnected||!home.matches('.active[data-bereich="gesundheit"]');
  if(!skip&&now>=state.next&&state.queue.length){
   state.queue.shift().start=state.next;
   state.next+=270;
  }
  let pending=false;
  for(const slot of state.slots.values()){
   if(slot.done)continue;
   const t=slot.start==null?0:Math.min(1,Math.max(0,(now-slot.start)/370));
   if(skip||t===1||!slot.el.isConnected||(!state.queue.includes(slot)&&slot.start==null)){
    slot.el.style.removeProperty('--hz-edge');slot.done=true;slot.el=null;continue;
   }
   pending=true;
   if(t>0){slot.value=String(1-(1-t)**3);slot.el.style.setProperty('--hz-edge',slot.value)}
  }
  if(pending)state.frame=requestAnimationFrame(frame);
 }
 state.frame=requestAnimationFrame(frame);
}
function hzOrdnen(){ const home = document.getElementById('panel-home'), hello = document.getElementById('svHeute') && document.getElementById('svHello'); if(!home || !hello || hello.parentNode !== home || HZ.laeuft) return;
  HZ.laeuft = true; if(HZ.beob) HZ.beob.disconnect();
  try{ const P = hzPlan(); HZ.k = P.k; HZ.scout = !!P.scout; home.dataset.hz = P.k + (P.scout ? ' scout' : '');
    const trainer = hzTrainerKarte(home, P.k);
    const weg = new Set(P.weg.concat(P.listen ? [] : HZ_LISTEN)), kinder = [...home.children].filter(x=>!x.classList.contains('hzRessorts'));
    // Die Verwaltungsberechtigung allein ist keine Spieltag-Zuständigkeit.
    if(P.k==='leitung'){
      if(typeof SPT==='undefined'||!SPT.C?.ich?.spieltag||typeof SVU==='undefined'||!SVU?.id||SPT.C.ich.id!==SVU.id)weg.add('sptHome');
      weg.add('sc2Home'); // Das persönliche Postfach enthält bereits die aktuellen Meldungen.
    }else{
      weg.add('ssHome');weg.add('zgHome');
    }
    // 1. ausblenden, was diese Sicht nicht braucht (die Karte bleibt im Dokument, das Modul findet sie weiter)
    kinder.forEach(x => { if(x.classList.contains('hz-k') || x.id === 'hzAnp') return; const aus = x.id ? weg.has(x.id) : (!P.listen && (x.classList.contains('sechead') || x.classList.contains('frow')));
      if(aus !== x.hasAttribute('data-hz-weg')){ if(aus) x.setAttribute('data-hz-weg', ''); else x.removeAttribute('data-hz-weg'); } });
    // 2. Reihenfolge
    const el = i => { const x = document.getElementById(i); return x && x.parentNode === home ? x : null; }, gruppe = z => P[z].map(el).filter(Boolean);
    // Erste Schritte: solange noch nichts erledigt ist, direkt unter den Bereichen (so seit 0.74), danach ganz unten
    const neuHier = (() => { try{ const o = el('o1karte'); return o && typeof o1Stand === 'function' && o1Stand().fertig === 0 ? o : null; }catch(e){ return null; } })();
    const still = gruppe('a').concat(gruppe('b')).filter(hzStill);   // eine Karte, die selbst sagt, dass gerade nichts ansteht, rückt nach unten
    const dringt = gruppe('d').filter(hzDringt);
    const A = gruppe('a').filter(x => !still.includes(x)).concat(dringt), B = gruppe('b').filter(x => !still.includes(x)), C = gruppe('c'), D = gruppe('d').filter(x => !dringt.includes(x)).concat(still), E = gruppe('e').filter(x => x !== neuHier), bekannt = new Set([hello, trainer, neuHier, ...A, ...B, ...C, ...D, ...E].filter(Boolean));
    // Karten, die hier noch niemand kennt, bleiben sichtbar: unter „Im Blick“
    const fremd = kinder.filter(x => x.id && !bekannt.has(x) && !weg.has(x.id) && !HZ_LISTEN.includes(x.id) && x.id !== 'hzAnp' && !x.classList.contains('hz-k'));
    const listen = kinder.filter(x => !bekannt.has(x) && !fremd.includes(x) && !x.classList.contains('hz-k') && x.id !== 'hzAnp');   // Scouting-Listen und ihre Überschriften in ihrer Reihenfolge
    hzBereiche(home,hello,P);
    if(typeof hzNeuigkeiten==="function")hzNeuigkeiten(home,hello);
    const orga=x=>hzDa(x)&&x.id!=='fiHome'&&x.id!=='p696entry';
    // Vorhandene Karten samt ihren Rechteprüfungen und Aktionen direkt zugänglich lassen.
    const direkt=[];
    if(P.k==='leitung'&&home.dataset.bereich==='orga'){
      const alle=el('ssHome')?.querySelector('[data-ss-pruefen]');
      if(alle&&alle.textContent!=='Alle ansehen')alle.textContent='Alle ansehen';
      for(const [gruppe,id] of [[A,'ssHome'],[A,'zgHome'],[B,'szHome']]){
        const index=gruppe.findIndex(x=>x.id===id&&orga(x));
        if(index>=0)direkt.push(...gruppe.splice(index,1));
      }
    }
    const hatA = A.some(orga), hatB = B.some(orga), hatD = D.concat(fremd).some(orga);
    const folge = [hello, trainer, ...direkt, hatA || (!trainer&&!direkt.length&&!(P.k==='planer'&&HZ.rollen?.laden)) ? hzTitel(home, 'a', hatA ? HZ_TITEL.a : 'Gerade wartet nichts auf dich.', !hatA) : null, ...A, hatB ? hzTitel(home, 'b', HZ_TITEL.b) : null, ...B, ...C, neuHier, hatD ? hzTitel(home, 'd', HZ_TITEL.d) : null, ...D, ...fremd, ...E, ...listen, hzAnpassen(home)].filter(Boolean);
    hzOrgaBanner(kinder,folge,A,B,D,fremd,orga);
    const shortcuts=home.querySelector('.hzRessorts');
    if(shortcuts&&home.dataset.bereich==='orga'){
      const after=P.k==='leitung'?Math.max(0,...direkt.concat(A,B).map(x=>folge.indexOf(x))):hatA?Math.max(folge.indexOf(home.querySelector('.hz-k[data-hz=a]')),...A.map(x=>folge.indexOf(x))):0;
      folge.splice(Math.max(1,after+1),0,shortcuts);
    }
    const sync=hello.querySelector('.hz-bereiche')?.hzSync;
    for(let i=folge.length-1;i>=0;i--)if(folge[i].matches('.hz-sync,.hz-gear,.hz-technik,.hz-studio,.hz-kurs'))folge.splice(i,1);
    if(sync){
      sync.removeAttribute('data-hz-weg');
      const run=folge.findIndex(x=>x.id==='p696entry');
      folge.splice(run<0?1:run+1,0,sync);
    }
    const gear=home.querySelector(':scope > .hz-gear');
    if(gear){
      const run=folge.findIndex(x=>x.id==='p696entry');
      folge.splice(run<0?1:run+1,0,gear);
    }
    const diary=home.querySelector(':scope > .hz-technik');
    if(diary)folge.splice(gear?folge.indexOf(gear)+1:1,0,diary);
    // Laufchallenge steht immer über dem Fit-Inn (Lukas, 23.12.2026: ab der Winterrunde zuerst die Challenge)
    {const lauf=el('p696entry'),fit=el('fiHome'),li=folge.indexOf(lauf),fi=folge.indexOf(fit);
      if(lauf&&fit&&li>fi&&fi>=0){folge.splice(li,1);folge.splice(fi,0,lauf);}}
    // Auch der Fit-Inn-Banner samt Kursantwort steht hinter der Laufkarte (hzBereiche hängt beide dafür an die Startseite)
    const fitinn=['.hz-studio','.hz-kurs'].map(k=>home.querySelector(':scope > '+k)).filter(Boolean);
    if(fitinn.length){
      const run=folge.findIndex(x=>x.id==='p696entry');folge.splice(run<0?1:run+1,0,...fitinn);
    }
    const freeRun=home.querySelector(':scope > .fr696');
    if(freeRun){const at=folge.indexOf(freeRun);if(at>=0)folge.splice(at,1);const idx=folge.findIndex(x=>x.id==='p696entry');folge.splice(idx<0?1:idx+1,0,freeRun);}
    // Nur die Store-Einladung nach vorn holen. Laufende Trainingsansichten bleiben unberührt.
    const install=home.querySelector(':scope > #appStore[data-native-install]');
    if(install&&!install.hasAttribute('data-hz-weg')&&!install.hidden){
      const pos=folge.indexOf(install);
      if(pos>=0)folge.splice(pos,1);
      folge.unshift(install);
    }
    home.querySelectorAll(':scope > .hz-k').forEach(t => { if(!folge.includes(t)) t.remove(); });
    // Nur umhängen, was nicht an seinem Platz steht: Wer gerade in einer Karte tippt, behält so fast immer seinen Platz. Geht der Fokus doch verloren, kommt er zurück.
    const fokus = document.activeElement; let ref = home.firstElementChild;
    folge.forEach(x => { if(x === ref) ref = ref.nextElementSibling; else home.insertBefore(x, ref); });
    hzBannerStart(home);
    if(fokus && fokus !== document.body && fokus !== document.activeElement && home.contains(fokus)){ try{ fokus.focus({ preventScroll:true }); }catch(e){} }
  }catch(e){ console.warn('Startseite', e); }
  finally{ HZ.laeuft = false; hzBeobachten(); } }

// Unten auf der Seite: Scouting und Kader für die eigene Startseite ein- oder ausschalten (nur wer es darf)
function hzAnpassen(home){ let b = document.getElementById('hzAnp'); if(!hzScoutDarf()){ if(b) b.remove(); return null; }
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.id = 'hzAnp'; b.className = 'hz-anp';
    b.onclick = () => { const an = !hzScoutAn(); try{ localStorage.setItem('sv_hz_scout', an ? '1' : '0'); }catch(e){} try{ if(typeof svCockpit === 'function') svCockpit(); }catch(e){} try{ sc2HomeCard(); }catch(e){} hzOrdnen(); try{ if(typeof htKlappe === 'function') htKlappe(); }catch(e){} hzOrdnen();
      kToast(an ? 'Scouting und Kader stehen wieder auf deiner Startseite.' : 'Scouting und Kader sind von deiner Startseite weg. Du findest beides im Bereich Scouting.'); }; }
  const an = hzScoutAn(), text = an ? 'Scouting und Kader von meiner Startseite nehmen' : 'Scouting und Kader auf meiner Startseite zeigen'; if(b.textContent !== text) b.textContent = text; b.setAttribute('aria-pressed', an ? 'true' : 'false'); return b; }

function hzBald(){ clearTimeout(HZ.t); HZ.t = setTimeout(hzOrdnen, 80); }
// Der Beobachter ordnet sofort, also noch bevor der Browser neu zeichnet: Eine Karte, die ein Modul gerade umgehängt hat, springt so nicht sichtbar hin und her
function hzBeobachten(){ const home = document.getElementById('panel-home'); if(!home) return;
  if(!HZ.beob) HZ.beob = new MutationObserver(() => { if(!HZ.laeuft) hzOrdnen(); });
  HZ.beob.observe(home, { childList:true, subtree:true }); }
// Einhängen: nach jedem Aufbau der Startseite, und sobald eine Karte dazukommt oder sich füllt
if(typeof htOrdnen === 'function'){ const _o = htOrdnen; htOrdnen = function(){ const r = _o.apply(this, arguments); try{ hzOrdnen(); }catch(e){} return r; }; }
if(typeof htRender === 'function'){ const _r = htRender; htRender = function(){ const r = _r.apply(this, arguments); try{ hzOrdnen(); }catch(e){} return r; }; }
if(typeof fr100Ich === 'function'){ const _f = fr100Ich; fr100Ich = async function(){ const r = await _f.apply(this, arguments); try{ hzBald(); }catch(e){} return r; }; }
if(typeof document !== 'undefined') setTimeout(() => { try{ hzOrdnen(); }catch(e){} }, 0);

// Die eigene Mannschaft kommt aus der persönlichen Funktion, auch wenn die Rolle weitere Teams lesen darf.
function hzTrainiert(id){
  return ['haupttrainer', 'co'].includes(svrFunk(id)) && SVR.mann.some(m => m.id === id) &&
    (id === 'h1' || (id === 'h2' && svDarf('team:h2') !== false));
}
function hzTrainerKarte(home, sicht){
  let karte = home.querySelector('#hzTrainer');
  const teams = sicht === 'trainer' && svTabAllowed('training') && svTabAllowed('kalender')
    ? ['h1', 'h2'].filter(hzTrainiert) : [];
  if(!teams.length){ if(karte) karte.remove(); return null; }
  if(!karte){
    karte = document.createElement('section');
    karte.id = 'hzTrainer';
    karte.setAttribute('aria-labelledby', 'hzTrainerTitel');
  }
  const team = teams.includes(karte.dataset.team) ? karte.dataset.team : teams[0];
  karte.dataset.team = team;
  const heute = kalHeute(), jetzt = new Date(), minuten = jetzt.getHours()*60 + jetzt.getMinutes();
  const uhr = i => {
    const m = /^(\d{1,2})[:.](\d{2})(?::\d{2})?(?:\s*Uhr)?$/i.exec(String(i.z || '').trim());
    return m && +m[1]<24 && +m[2]<60 ? +m[1]*60 + +m[2] : null;
  };
  const termine = KAL.items.filter(i => i.m === team && !i.erg && (i.d > heute || (i.d === heute && (uhr(i) === null || uhr(i) >= minuten))))
    .sort((a,b) => a.d.localeCompare(b.d) || (uhr(a) ?? 1440) - (uhr(b) ?? 1440));
  const training = termine.find(i => i.k === 'training'), spiel = termine.find(i => i.k === 'spiel');
  const datum = i => {
    const t = uhr(i), tag = i.d === heute ? 'Heute' : i.d === kalAdd(heute,1) ? 'Morgen' : kalLang(i.d);
    const z = t === null ? i.z : Math.floor(t/60) + ':' + String(t%60).padStart(2,'0') + ' Uhr';
    return [tag, z].filter(Boolean).join(' · ');
  };
  function erlaubt(ziel){
    if(ziel === 'abst' || ziel === 'antwort') return svTabAllowed('kabine') && svrSubOk('kabine:abst');
    if(ziel === 'verf') return svrSubOk('training:injuries') && svrSubOk('training:urlaub');
    if(ziel === 'kader') return svrSubOk('training:players');
    return true;
  }
  const knopf = (ziel, titel) => !erlaubt(ziel) ? '' : '<button type="button" data-trziel="' + ziel + '">' + titel + '</button>';
  const titel = team === 'h1' ? '1. Mannschaft' : '2. Mannschaft';
  const wahl = teams.length > 1 ? '<div class="hz-teamwahl" aria-label="Mannschaft wählen">' + teams.map(id => '<button type="button" data-trteam="' + id + '" aria-pressed="' + (team === id) + '">' + (id === 'h1' ? 'Erste' : 'Zweite') + '</button>').join('') + '</div>' : '';
  let inhalt;
  if(KAL.err) inhalt = '<p>Die Termine konnten nicht geladen werden.</p>' + knopf('neu','Erneut laden');
  else if(!KAL.loaded) inhalt = '<p>Termine werden geladen …</p>';
  else {
    const ort = i => i.ort ? '<span>' + svEsc(i.ort) + '</span>' : '';
    inhalt = '<div class="hz-termine"><section><h3>Nächstes Training</h3>' +
      (training ? '<strong>' + svEsc(datum(training)) + '</strong>' + ort(training) + (training.info && erlaubt('antwort') ? '<span class="hz-antworten">' + svEsc(training.info) + '</span>' : '') + knopf('antwort','Rückmeldungen ansehen')
        : '<strong>Noch kein Termin</strong>' + knopf('abst','Trainingsabstimmungen')) + '</section>' +
      '<section><h3>Nächstes Spiel</h3>' + (spiel ? '<strong>' + svEsc(spiel.gegner ? (spiel.heim === true ? 'Gegen ' : spiel.heim === false ? 'Bei ' : '') + spiel.gegner : 'Gegner offen') + '</strong><span>' + svEsc(datum(spiel)) + '</span>' + ort(spiel) + knopf('spiel','Spieldetails')
        : '<strong>Noch kein Spiel angesetzt</strong>' + knopf('kal','Zum Kalender')) + '</section></div>';
  }
  const aktionen = knopf('verf','Wer fehlt?') + knopf('kader','Zum Kader');
  const html = '<div class="hz-trkopf"><div><p>Trainerteam</p><h2 id="hzTrainerTitel">' + titel + '</h2></div>' + (wahl || '<img src="partner/svbsc.png" alt="" width="54" height="42">') + '</div>' + inhalt +
    (aktionen ? '<footer>' + aktionen + '</footer>' : '');
  // Die Startseite sortiert sich bei jeder DOM-Änderung. Vorhandene Knöpfe und ihren Fokus erhalten.
  if(karte._hzHtml !== html){
    karte.innerHTML = html;
    karte._hzHtml = html;
  }
  karte.onclick = async ev => {
    const b = ev.target.closest('button'); if(!b || !karte.contains(b)) return;
    if(b.dataset.trteam){ karte.dataset.team = b.dataset.trteam; hzOrdnen(); karte.querySelector('[data-trteam="' + karte.dataset.team + '"]')?.focus(); return; }
    const ziel = b.dataset.trziel;
    if(!erlaubt(ziel) || svRole() !== 'trainer' || !hzTrainiert(team)) return;
    if(ziel === 'neu'){ b.disabled = true; try{ await kalLoad(null,null,true); } finally{ b.disabled = false; } return; }
    if(ziel === 'kal'){ goTab('kalender'); return; }
    if(ziel === 'spiel'){ kalDetail(spiel.id); return; }
    const ctx = team === 'h2' ? '2' : '1';
    mnCtxSet(ctx, false);
    if(ziel === 'antwort'){
      sv4Go('kabine:abst');
      kbAbstimmungOeffnen(training.poll, ctx, 'training', () => svRole() === 'trainer' && hzTrainiert(team) && svrSubOk('kabine:abst'));
    } else if(ziel === 'abst') sv4Go('kabine:abst');
    else sv4Go(ziel === 'verf' ? 'training:verf' : 'training:players');
  };
  return karte;
}

// Beim Zurückkommen einen veralteten Rückmeldestand nachladen. Der Kalender bündelt Anfragen.
function hzTrainerAktualisieren(){
  if(document.visibilityState !== 'visible' || svCurTab() !== 'home' || svRole() !== 'trainer' ||
      !document.getElementById('hzTrainer') || KAL.busy) return;
  kalLoad();
}
document.addEventListener('visibilitychange', hzTrainerAktualisieren);
{ const vorher = goTab; goTab = function(tab){
  const r = vorher.apply(this, arguments);
  if(tab === 'home') hzTrainerAktualisieren();
  return r;
}; }

/* Förderzentrale verwendet Sitzung und Vereinsidentität der Sportzentrale. */
let svFoerderRueckkehr = new URLSearchParams(location.search).get('outlook');
let svFoerderDirekteinstieg = location.hash === '#foerderung';
function svFoerderSitzungsdatenLeeren() {
  try {
    Object.keys(localStorage).filter(key => key.startsWith('svbsc-foerder-sitzungswahl-v1:'))
      .forEach(key => localStorage.removeItem(key));
  } catch { /* Ein gesperrter Browserspeicher enthält hier keine nutzbare Auswahl. */ }
}
{
  const abmelden = SVB.signOut;
  SVB.signOut = function() {
    svFoerderSitzungsdatenLeeren();
    return abmelden.apply(this, arguments);
  };
  SVB.sb.auth.onAuthStateChange(event => {
    if (event === 'SIGNED_OUT') svFoerderSitzungsdatenLeeren();
  });
}
function svFoerderDarf() {
  return navigator.onLine && !SVB.offline && !svGast() &&
    typeof svDarf === 'function' && svDarf('foerderung') === true;
}
window.svFoerderKontext = function() {
  if (!svFoerderDarf()) return null;
  const v = window.VEREIN || {};
  const outcome = svFoerderRueckkehr;
  svFoerderRueckkehr = null;
  return { sb: SVB.sb, outcome, openPeople:typeof isAdmin==='function' && isAdmin() ? function() {
    if(!svFoerderDarf() || !isAdmin()) throw new Error('Einladungen verwaltet der Admin.');
    svFoerderEinladung=true;
    goTab('admin');
  } : null, club: { name:v.texte?.name, short:v.texte?.kurz, place:v.texte?.ort, website:v.texte?.website, blue:v.farben?.brand } };
};
SV_PAGES.foerderung = ['Förderzentrale','Vereinsbedarf, Förderquellen und Voranfragen'];
SV_TBL.foerderung = ['wallet','Förderzentrale'];
N77_GRP.Verein.splice(N77_GRP.Verein.indexOf('sponsoring')+1,0,'foerderung');
{
  const erlaubt = svTabAllowed;
  svTabAllowed = function(tab) { return tab === 'foerderung' ? svFoerderDarf() : erlaubt.apply(this, arguments); };
  const weiter = goTab;
  goTab = function(tab) {
    const result = weiter.apply(this, arguments);
    const panel = document.querySelector('#panel-foerderung');
    if (panel && !svFoerderDarf()) panel.replaceChildren();
    if (panel?.classList.contains('active') && svFoerderDarf() && !panel.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.title = 'SV/BSC Förderzentrale';
      frame.src = 'foerderzentrale/index.html?v=' + encodeURIComponent(APP_BUILD);
      frame.width = '100%';
      frame.height = '800';
      frame.style.border = '0';
      frame.setAttribute('referrerpolicy','same-origin');
      panel.append(frame);
    }
    return result;
  };
}
{
  const init = svInit;
  svInit = function() {
    const angefragt = svFoerderDirekteinstieg || location.hash === '#foerderung';
    svFoerderDirekteinstieg = false;
    const result = init.apply(this,arguments);
    if (angefragt && svCurTab() !== 'foerderung') {
      Promise.resolve(svrLoad(true)).then(() => {
        if (svFoerderDarf() && svCurTab() === 'home') goTab('foerderung');
      });
    }
    return result;
  };
}

// Hinweis bleibt beim vorhandenen Einladungsformular; keine automatische Rechtevergabe.
let svFoerderEinladung=false;
{
  const renderPeople=svAdminRender;
  svAdminRender=async function() {
    const result=await renderPeople.apply(this,arguments);
    if(svFoerderEinladung && isAdmin()) {
      const form=document.querySelector('#svInv');
      if(form && !document.querySelector('#foerder-invite-help')) {
        const note=document.createElement('p');note.id='foerder-invite-help';
        note.textContent='Für Fördermitarbeit: Jugendtrainer mit Mannschaft, Trainer oder Kaderplaner wählen und unter Funktionen die Förderzentrale ergänzen. Die Rolle kann weitere Vereinsbereiche erlauben. Gast, Spieler, Helfer sowie reine Bereichsleitungen erhalten aktuell keinen Förderzugang. Förderberechtigte sehen alle Förderakten. Nach Einladen erhältst Du den persönlichen Link zum Weitergeben; es wird keine Mail automatisch verschickt. Bestehende Personen bitte unten über Bereiche & Funktionen bearbeiten und bei Bedarf einen neuen Anmelde-Link erstellen.';
        form.before(note);
      }
    }
    return result;
  };
}

/* =====================================================================
   Beta 0.99.38 · Treffpunkt beim Spiel (165_treff_nummern.sql)
   Albert, 14.11.2026: „Spiel mit Treffpunkt“ als Termin für die Spieler.
   Das Trainerteam setzt je Spiel der Ersten oder Zweiten Treffzeit, Ort und einen kurzen Hinweis. Sehen können es das Trainerteam und
   die Spieler dieser Mannschaft: im Termin (Liste und Einzelansicht), unter „Meine Mannschaft“ und in „Als Nächstes“ auf der Startseite.
   Der Server hängt den Treffpunkt an das Spiel (i.treff) und sagt, wer ihn setzen darf (KAL.flags.treff).
   Verschickt wird nichts. Beim Teilen und in der Kalenderdatei steht der Treffpunkt bewusst nicht: Beides geht nach außen.
   ===================================================================== */
const t108E = s => (typeof svEsc === 'function' ? svEsc(s == null ? '' : String(s)) : String(s == null ? '' : s));
const t108Team = i => i && i.k === 'spiel' ? (i.m === 'h1' ? '1' : i.m === 'h2' ? '2' : null) : null;
function t108Text(t){ if(!t || !(t.z || t.ort || t.info)) return ''; return 'Treffpunkt' + (t.z ? ' ' + t.z + ' Uhr' : '') + (t.ort ? (t.z ? ', ' : ': ') + t.ort : '') + (t.info ? '. ' + t.info : ''); }
(function(){ try{ if(document.getElementById('svm110css')) return; const s = document.createElement('style'); s.id = 'svm110css';
  s.textContent = `.kal-treff{margin-top:4px;font-size:13px;font-weight:600;color:var(--ink)}
.kal-info .kal-treff-z b{font-weight:700}
.t108 label{display:block;font-size:13px;color:var(--ink2);margin:12px 0 4px}
.t108 input,.t108 textarea{width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box}
.t108 .t108-zeit{max-width:160px}`; document.head.appendChild(s); }catch(e){} })();

if(typeof kalItemHtml === 'function'){ const _a = kalItemHtml; kalItemHtml = function(i){ const h = _a.apply(this, arguments), t = i && i.k === 'spiel' ? t108Text(i.treff) : '';
  return t ? String(h).replace(/(<div class="kal-meta">[\s\S]*?<\/div>)/, '$1<div class="kal-treff">' + t108E(t) + '</div>') : h; }; }

if(typeof kalDetail === 'function'){ const _a = kalDetail; kalDetail = function(id){ const r = _a.apply(this, arguments);
  try{ const i = kalItem(id), team = t108Team(i), D = document.querySelector('#modal .kal-det'); if(!team || !D) return r;
    const info = D.querySelector('.kal-info'), t = t108Text(i.treff);
    if(info && t){ const z = document.createElement('div'); z.className = 'kal-treff-z'; z.innerHTML = (typeof SVI === 'function' ? SVI('users') : '') + '<span><b>' + t108E(t) + '</b></span>'; info.appendChild(z); }
    const akt = D.querySelector('.kal-akt');
    if(akt && KAL.flags.treff && i.d >= kalHeute()){ const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'kalTreff'; b.type = 'button';
      b.textContent = t ? 'Treffpunkt ändern' : 'Treffpunkt setzen'; b.onclick = () => t108Form(i); akt.appendChild(b); }
  }catch(e){}
  return r; }; }

function t108Form(i){ const t = i.treff || {}, team = t108Team(i); if(!team) return;
  const M = svModal(`<div class="t108"><h2>Treffpunkt</h2>
    <p class="note">${t108E(kalTeamName(i.m))} ${i.heim === false ? 'bei' : 'gegen'} ${t108E(i.gegner || '')}, ${t108E(kalLang(i.d))}${i.z ? ', Anstoß ' + t108E(i.z) + ' Uhr' : ''}. Das sehen das Trainerteam und die Spieler dieser Mannschaft in der App. Eine Mitteilung geht dabei nicht raus.</p>
    <label for="t108Z">Uhrzeit</label><input id="t108Z" class="t108-zeit" type="time" value="${t108E(t.z || '')}">
    <label for="t108O">Ort</label><input id="t108O" type="text" maxlength="120" value="${t108E(t.ort || '')}" placeholder="${i.heim === false ? 'Parkplatz am Sportplatz' : 'Kabine'}" autocomplete="off">
    <label for="t108H">Hinweis (wenn nötig)</label><textarea id="t108H" maxlength="300" rows="2" placeholder="Zum Beispiel: Wir fahren gemeinsam, Trikots bringt der Betreuer mit.">${t108E(t.info || '')}</textarea>
    <div class="btnrow" style="margin-top:16px"><button class="btn" id="t108Ok" type="button">Speichern</button>${t108Text(t) ? '<button class="btn ghost" id="t108Weg" type="button">Treffpunkt entfernen</button>' : ''}</div></div>`);
  const senden = async leer => { const ok = M.querySelector('#t108Ok'); ok.disabled = true;
    const { error } = await SVB.sb.rpc('spiel_treff_setzen', { p_team:team, p_datum:i.d, p_zeit:leer ? '' : M.querySelector('#t108Z').value, p_ort:leer ? '' : M.querySelector('#t108O').value, p_hinweis:leer ? '' : M.querySelector('#t108H').value });
    if(error){ ok.disabled = false; kToast('⚠️ ' + error.message); return; }
    kToast(leer ? '✓ Treffpunkt entfernt' : '✓ Treffpunkt gespeichert'); closeOverlay(); try{ if(typeof MT100 !== 'undefined') MT100.am = 0; }catch(e){} kalLoad(null, null, true); };
  M.querySelector('#t108Ok').onclick = () => senden(false); const w = M.querySelector('#t108Weg'); if(w) w.onclick = () => senden(true);
}

/* =====================================================================
   Beta 0.99.38 · Partner-Profil intern (166_partner_profil.sql)
   Albert, 14.11.2026: Internes Profil je Partner, das ein Partner niemals sieht: Jugend, Senioren oder beides, heimatverbunden, lieber
   kleine Sachen dafür oft, lieber Veranstaltungen, wie man ihn anspricht, wie oft er Ja oder Nein sagt. Jede Anfrage mit Ergebnis
   festhalten, Absagen mit Begründung. Daraus Bewertung, Rangliste und ein Vorschlag je Vorhaben.
   1. In der Akte einer Firma: Abschnitt „Intern“ mit Profil, Bewertung und allen Anfragen (ppAkte).
   2. Reiter „Wen ansprechen“ im Partnerbereich: Vorschlag je Vorhaben, Rangliste, Suche „Wer war dabei?“ (ppRender).
   Gerechnet wird hier im Browser nach festen Regeln (ppZahlen, ppVorschlag), damit jeder sieht, warum eine Firma oben steht.
   Es geht nichts an eine KI. Die Angaben kommen nur über partner_intern_laden() und stehen nirgends sonst:
   NIE in Präsentation, Partnerflow, Vertrag, Stadionheft oder einer öffentlichen Ansicht verwenden.
   ===================================================================== */
const PP = { P:new Map(), A:[], ich:null, admin:false, geladen:false, laeuft:null, v:{ text:'', bereich:'', art:'geld' }, q:'' };
const PP_ZG = { jugend:'Jugend', senioren:'Senioren', beides:'Jugend und Senioren' };
const PP_ART = { geld:'Geld', sach:'Sachspende', veranstaltung:'Veranstaltung', hilfe:'Hilfe und Leihgabe', sonst:'Sonstiges' };
const PP_BER = { jugend:'Jugend', senioren:'Senioren', verein:'Ganzer Verein' };
const PP_ERG = { offen:'Offen', ja:'Zusage', teilweise:'Teilweise', nein:'Absage' };
const ppE = s => (typeof svEsc === 'function' ? svEsc(s == null ? '' : String(s)) : String(s == null ? '' : s));
const ppHeute = () => (typeof svtHeute === 'function' ? svtHeute() : new Date().toISOString().slice(0, 10));
const ppTage = d => Math.round((new Date(ppHeute() + 'T12:00:00') - new Date(String(d).slice(0, 10) + 'T12:00:00')) / 864e5);

async function ppLaden(neu){ if(PP.laeuft) return PP.laeuft; if(PP.geladen && !neu) return PP;
  PP.laeuft = (async () => { try{ const { data, error } = await SVB.sb.rpc('partner_intern_laden'); if(error) throw error;
      PP.P = new Map((data.profile || []).map(p => [p.sponsor, p])); PP.A = data.anfragen || []; PP.ich = data.ich || null; PP.admin = !!data.admin; PP.geladen = true; PP.err = null; }
    catch(e){ PP.err = e.message || 'Fehler'; } PP.laeuft = null; return PP; })();
  return PP.laeuft; }

/* ---------- Rechnen ---------- */
// Zusagen, Absagen und Quote einer Firma. Teilweise zählt halb, offene Anfragen zählen nicht in die Quote.
function ppZahlen(sid, A){ const L = (A || PP.A).filter(a => a.sponsor === sid), z = { ja:0, teil:0, nein:0, offen:0, n:L.length, liste:L };
  L.forEach(a => { if(a.ergebnis === 'ja') z.ja++; else if(a.ergebnis === 'teilweise') z.teil++; else if(a.ergebnis === 'nein') z.nein++; else z.offen++; });
  z.ent = z.ja + z.teil + z.nein; z.quote = z.ent ? (z.ja + z.teil * .5) / z.ent : null; z.letzte = L.length ? L.map(a => a.am).sort().pop() : null; return z; }
function ppWertung(z){ if(!z.ent) return { k:'neu', t:z.offen ? 'Noch nichts entschieden' : 'Noch keine Anfrage' };
  const t = `${z.ja + z.teil} von ${z.ent} zugesagt${z.teil ? ' (' + z.teil + ' davon teilweise)' : ''}`;
  return z.quote >= .7 ? { k:'gut', t:t + ', sagt meist zu' } : z.quote <= .3 ? { k:'schwach', t:t + ', sagt meist ab' } : { k:'mittel', t:t + ', mal so, mal so' }; }
// Wörter eines Vorhabens für den Vergleich: klein, ohne Jahreszahlen und Füllwörter, mindestens vier Buchstaben
function ppWorte(s){ return [...new Set(String(s || '').toLowerCase().replace(/[^a-zäöüß ]+/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !['beim', 'eine', 'einen', 'einer', 'unser', 'unsere', 'unseren', 'oder', 'aber', 'jugend', 'senioren', 'verein', 'spende', 'anfrage'].includes(w)))]; }
// Vorschlag für ein Vorhaben. Jede Firma startet bei 50 Punkten, jede Regel nennt ihren Grund.
function ppVorschlag(v, S, P, A){ S = S || (typeof SPO !== 'undefined' ? SPO.S : []); P = P || PP.P; A = A || PP.A; v = v || {};
  const W = ppWorte(v.text);
  return S.map(x => { const pr = P.get(x.id) || {}, z = ppZahlen(x.id, A), plus = [], minus = []; let p = 50;
    if(v.bereich === 'jugend' || v.bereich === 'senioren'){
      if(pr.zielgruppe === v.bereich){ p += 15; plus.push('Unterstützt vor allem die ' + PP_ZG[v.bereich]); }
      else if(pr.zielgruppe === 'beides'){ p += 8; plus.push('Unterstützt Jugend und Senioren'); }
      else if(pr.zielgruppe){ p -= 20; minus.push('Unterstützt sonst eher die ' + PP_ZG[pr.zielgruppe]); } }
    if(v.art === 'veranstaltung' && pr.events){ p += 15; plus.push('Ist gern bei Veranstaltungen dabei'); }
    if((v.art === 'sach' || v.art === 'hilfe') && pr.klein_oft){ p += 12; plus.push('Macht lieber kleine Sachen, dafür oft'); }
    if(pr.heimat){ p += 6; plus.push('Heimatverbunden'); }
    if(z.ent){ p += (z.quote - .5) * 40 * Math.min(z.ent, 3) / 3; (z.quote >= .5 ? plus : minus).push(`Hat ${z.ja + z.teil} von ${z.ent} Anfragen zugesagt`); }
    let gleichJa = 0, gleichNein = 0;
    z.liste.forEach(a => { const passt = W.length && ppWorte(a.vorhaben).some(w => W.includes(w)), name = '„' + a.vorhaben + '“';
      if(a.ergebnis === 'offen'){ p -= 25; minus.push('Eine Anfrage ist noch offen: ' + name); return; }
      if(passt){ if(a.ergebnis === 'nein'){ p -= 15; minus.push('Hat ' + name + ' abgelehnt' + (a.grund ? ': ' + a.grund : '')); } else { p += 20; plus.push('War bei ' + name + ' dabei'); } return; }
      if(v.art && a.art === v.art){
        if(a.ergebnis === 'nein' && gleichNein < 2){ gleichNein++; p -= 12; minus.push('Hat ' + name + ' abgelehnt' + (a.grund ? ': ' + a.grund : '')); }
        else if(a.ergebnis !== 'nein' && gleichJa < 2){ gleichJa++; p += 8; plus.push('Hat bei ' + name + ' zugesagt'); } } });
    if(z.letzte && ppTage(z.letzte) >= 0 && ppTage(z.letzte) <= 45){ p -= 12; const t = ppTage(z.letzte); minus.push(t === 0 ? 'Heute schon gefragt' : t === 1 ? 'Gestern zuletzt gefragt' : 'Vor ' + t + ' Tagen zuletzt gefragt'); }
    if(x.status === 'abgesagt'){ p -= 40; minus.push('Steht in der Liste auf Abgesagt'); } else if(x.status === 'pausiert'){ p -= 30; minus.push('Pausiert gerade'); }
    return { id:x.id, firma:x.firma, punkte:Math.max(0, Math.min(100, Math.round(p))), plus, minus, z }; })
    .sort((a, b) => b.punkte - a.punkte || String(a.firma).localeCompare(String(b.firma), 'de')); }

/* ---------- Stil ---------- */
(function(){ try{ if(document.getElementById('svm109css')) return; const s = document.createElement('style'); s.id = 'svm109css';
  s.textContent = `.pp-box{margin-top:18px;padding:14px;border-radius:14px;border:1px dashed var(--line2,rgba(120,130,160,.5));background:var(--surface2,rgba(148,163,196,.08))}
.pp-box h3{margin:0 0 2px;font-size:16px}.pp-nur{margin:0 0 10px;font-size:12.5px;color:var(--ink2)}
.pp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pp-chip{padding:4px 10px;border-radius:999px;font-size:13px;font-weight:600;background:var(--surface,rgba(148,163,196,.18));border:1px solid var(--line,rgba(120,130,160,.3))}
.pp-wert{font-weight:700}.pp-wert.gut{color:var(--green,#1a8f55)}.pp-wert.schwach{color:var(--red,#d14343)}
.pp-l{display:grid;gap:8px;margin:10px 0}.pp-a{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:start;padding:10px 12px;border-radius:12px;background:var(--surface,rgba(148,163,196,.12));text-align:left;width:100%;border:0;color:inherit;font:inherit;cursor:pointer;min-height:44px}
.pp-a b{overflow-wrap:anywhere}.pp-a small{grid-column:1/-1;color:var(--ink2);font-size:13px;overflow-wrap:anywhere}
.pp-e{font-size:12.5px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;background:rgba(148,163,196,.25)}.pp-e.ja{background:rgba(26,143,85,.18);color:var(--green,#1a8f55)}.pp-e.nein{background:rgba(209,67,67,.16);color:var(--red,#d14343)}.pp-e.teilweise{background:rgba(224,161,0,.2)}
.pp-f label{display:block;font-size:13px;color:var(--ink2);margin:12px 0 4px}.pp-f input[type=text],.pp-f input[type=date],.pp-f select,.pp-f textarea{width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box}
.pp-f .pp-ck{display:flex;gap:10px;align-items:center;min-height:44px;margin:0;color:var(--ink);font-size:15px}.pp-f .pp-ck input{width:22px;height:22px;flex:none}
.pp-seg{display:flex;flex-wrap:wrap;gap:6px}.pp-seg button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--line,rgba(120,130,160,.4));background:transparent;color:inherit;font:inherit;cursor:pointer}
.pp-seg button.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.pp-raster{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}@media (max-width:520px){.pp-raster{grid-template-columns:1fr}}
.pp-v{display:grid;gap:10px}.pp-vz{padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}
.pp-vz button.pp-fn{background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:700;font-size:16px;text-align:left;cursor:pointer;text-decoration:underline;text-underline-offset:3px;min-height:32px}
.pp-vz ul{margin:6px 0 0;padding-left:18px;font-size:14px}.pp-vz li.m{color:var(--ink2)}.pp-pk{float:right;font-variant-numeric:tabular-nums;font-weight:800;color:var(--ink2)}
.pp-tab{width:100%;border-collapse:collapse;font-size:14px}.pp-tab th{text-align:left;color:var(--ink2);font-weight:600;padding:6px 8px}.pp-tab td{padding:8px;border-top:1px solid var(--line,rgba(120,130,160,.25))}.pp-tab td.z{text-align:right;font-variant-numeric:tabular-nums}`;
  document.head.appendChild(s); }catch(e){} })();

/* ---------- 1. Akte: Abschnitt „Intern“ ---------- */
function ppAkteHtml(x){ const pr = PP.P.get(x.id), z = ppZahlen(x.id), w = ppWertung(z);
  const chips = pr ? [pr.zielgruppe && PP_ZG[pr.zielgruppe], pr.heimat && 'heimatverbunden', pr.klein_oft && 'lieber kleine Sachen, dafür oft', pr.events && 'lieber Veranstaltungen'].filter(Boolean) : [];
  return `<h3>Intern: Profil und Anfragen</h3><p class="pp-nur">Nur für Leitung und Partner-Team. Die Firma sieht das nie, auch nicht in Präsentation oder Vertrag.</p>
    ${chips.length ? `<div class="pp-chips">${chips.map(c => `<span class="pp-chip">${ppE(c)}</span>`).join('')}</div>` : '<p class="note" style="margin:6px 0">Noch kein Profil. Halte fest, wofür sich die Firma begeistert.</p>'}
    ${pr && pr.ansprache ? `<p style="margin:6px 0"><b>Ansprache:</b> ${ppE(pr.ansprache)}</p>` : ''}${pr && pr.notiz ? `<p style="margin:6px 0;white-space:pre-wrap">${ppE(pr.notiz)}</p>` : ''}
    <p style="margin:10px 0 0">Bewertung: <span class="pp-wert ${w.k}">${ppE(w.t)}</span>${z.offen ? ` · ${z.offen} offen` : ''}</p>
    ${z.n ? `<div class="pp-l">${z.liste.map(a => `<button type="button" class="pp-a" data-ppa="${ppE(a.id)}"><b>${ppE(a.vorhaben)}</b><span class="pp-e ${ppE(a.ergebnis)}">${ppE(PP_ERG[a.ergebnis] || a.ergebnis)}</span>
        <small>${ppE(typeof spoDat === 'function' ? spoDat(a.am) : a.am)} · ${ppE(PP_ART[a.art] || a.art)}${a.bereich ? ' · ' + ppE(PP_BER[a.bereich]) : ''}${a.grund ? ' · ' + ppE(a.grund) : ''}</small></button>`).join('')}</div>` : ''}
    <div class="btnrow"><button class="btn sm" type="button" id="ppNeu">Anfrage festhalten</button><button class="btn sm ghost" type="button" id="ppProf">${pr ? 'Profil ändern' : 'Profil anlegen'}</button></div>`; }
async function ppAkte(id){ const A = document.querySelector('#modal .spo-akte'); if(!A || typeof SPO === 'undefined') return; const x = SPO.S.find(s => s.id === id); if(!x) return;
  let B = A.querySelector('.pp-box'); if(!B){ B = document.createElement('section'); B.className = 'pp-box'; B.dataset.pps = id; B.innerHTML = '<p class="note">Internes Profil lädt …</p>'; A.appendChild(B); }
  await ppLaden(); if(!B.isConnected) return;
  if(PP.err){ B.innerHTML = '<p class="note">Das interne Profil lässt sich gerade nicht laden.</p>'; return; }
  B.innerHTML = ppAkteHtml(x);
  B.querySelector('#ppNeu').onclick = () => ppAnfrageForm(x, null, () => spoSponsor(id)); B.querySelector('#ppProf').onclick = () => ppProfilForm(x, () => spoSponsor(id));
  B.querySelectorAll('[data-ppa]').forEach(b => b.onclick = () => ppAnfrageForm(x, PP.A.find(a => a.id === b.dataset.ppa), () => spoSponsor(id))); }
if(typeof spoSponsor === 'function'){ const _a = spoSponsor; spoSponsor = function(id){ const r = _a.apply(this, arguments); try{ ppAkte(id); }catch(e){} return r; }; }

// Nach dem Speichern: Reiter „Wen ansprechen“ neu rechnen, dann zurück in die Akte (oder den Dialog schließen)
function ppNach(danach){ try{ if(typeof SPO !== 'undefined' && SPO.view === 'ansprechen' && typeof spoBody === 'function') spoBody(); }catch(e){} if(danach) danach(); else closeOverlay(); }
const PP_SACHLICH = 'Bitte sachlich bleiben: was die Firma unterstützt, was sie abgelehnt hat und mit welchem Grund. Wer Auskunft über seine Daten verlangt, bekommt auch diese Einträge.';
function ppProfilForm(x, danach){ const pr = PP.P.get(x.id) || {};
  const M = svModal(`<div class="pp-f"><h2>Internes Profil</h2><p class="note">${ppE(x.firma)}. ${PP_SACHLICH}</p>
    <label>Wofür setzt sich die Firma ein?</label><div class="pp-seg" id="ppZg" role="group" aria-label="Zielgruppe">${[['', 'Offen'], ['jugend', 'Jugend'], ['senioren', 'Senioren'], ['beides', 'Beides']].map(([k, l]) => `<button type="button" data-k="${k}" class="${(pr.zielgruppe || '') === k ? 'on' : ''}" aria-pressed="${(pr.zielgruppe || '') === k}">${l}</button>`).join('')}</div>
    <label class="pp-ck" style="margin-top:14px"><input type="checkbox" id="ppHe"${pr.heimat ? ' checked' : ''}> Heimatverbunden</label>
    <label class="pp-ck"><input type="checkbox" id="ppKl"${pr.klein_oft ? ' checked' : ''}> Lieber kleine Sachen, dafür oft</label>
    <label class="pp-ck"><input type="checkbox" id="ppEv"${pr.events ? ' checked' : ''}> Lieber Veranstaltungen als Werbung</label>
    <label for="ppAn">Wie spricht man die Firma am besten an?</label><input type="text" id="ppAn" maxlength="300" value="${ppE(pr.ansprache || '')}" placeholder="Zum Beispiel: persönlich im Laden, nicht per Mail" autocomplete="off">
    <label for="ppNo">Notiz</label><textarea id="ppNo" rows="3" maxlength="1000">${ppE(pr.notiz || '')}</textarea>
    <div class="btnrow" style="margin-top:16px"><button class="btn" type="button" id="ppOk">Speichern</button></div></div>`);
  M.querySelectorAll('#ppZg button').forEach(b => b.onclick = () => M.querySelectorAll('#ppZg button').forEach(y => { y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); }));
  const ok = M.querySelector('#ppOk'); ok.onclick = async () => { ok.disabled = true;
    const { error } = await SVB.sb.rpc('partner_profil_setzen', { p_sponsor:x.id, p:{ zielgruppe:(M.querySelector('#ppZg .on') || { dataset:{ k:'' } }).dataset.k, heimat:M.querySelector('#ppHe').checked, klein_oft:M.querySelector('#ppKl').checked,
      events:M.querySelector('#ppEv').checked, ansprache:M.querySelector('#ppAn').value, notiz:M.querySelector('#ppNo').value } });
    if(error){ ok.disabled = false; kToast('⚠️ ' + error.message); return; }
    kToast('✓ Profil gespeichert'); await ppLaden(true); ppNach(danach); }; }
function ppAnfrageForm(x, a, danach){ a = a || null; const e0 = a ? a.ergebnis : 'offen';
  const wahl = (id, O, w) => `<select id="${id}">${O.map(([k, l]) => `<option value="${k}"${k === w ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const M = svModal(`<div class="pp-f"><h2>${a ? 'Anfrage ändern' : 'Anfrage festhalten'}</h2><p class="note">${ppE(x.firma)}. ${PP_SACHLICH}</p>
    <label for="ppVo">Worum ging es?</label><input type="text" id="ppVo" maxlength="160" value="${ppE(a ? a.vorhaben : '')}" placeholder="Zum Beispiel: Tombola Sommerfest" autocomplete="off">
    <div class="pp-raster"><div><label for="ppAr">Art</label>${wahl('ppAr', Object.entries(PP_ART), a ? a.art : 'geld')}</div>
      <div><label for="ppBe">Für wen</label>${wahl('ppBe', [['', 'Offen']].concat(Object.entries(PP_BER)), a ? (a.bereich || '') : '')}</div></div>
    <label for="ppAm">Gefragt am</label><input type="date" id="ppAm" value="${ppE(a ? a.am : ppHeute())}" max="${ppHeute()}">
    <label>Ergebnis</label><div class="pp-seg" id="ppEr" role="group" aria-label="Ergebnis">${Object.entries(PP_ERG).map(([k, l]) => `<button type="button" data-k="${k}" class="${e0 === k ? 'on' : ''}" aria-pressed="${e0 === k}">${l}</button>`).join('')}</div>
    <label for="ppGr" id="ppGrL">Grund oder Anmerkung</label><textarea id="ppGr" rows="2" maxlength="400" placeholder="Bei einer Absage bitte den Grund, so wie er genannt wurde.">${ppE(a && a.grund ? a.grund : '')}</textarea>
    <div class="btnrow" style="margin-top:16px"><button class="btn" type="button" id="ppOk">Speichern</button>${a && (PP.admin || a.von === PP.ich) ? '<button class="btn ghost" type="button" id="ppWeg">Löschen</button>' : ''}</div></div>`);
  const grL = () => { M.querySelector('#ppGrL').textContent = (M.querySelector('#ppEr .on') || {}).dataset.k === 'nein' ? 'Grund der Absage' : 'Grund oder Anmerkung'; };
  M.querySelectorAll('#ppEr button').forEach(b => b.onclick = () => { M.querySelectorAll('#ppEr button').forEach(y => { y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); }); grL(); }); grL();
  const fertig = async t => { kToast(t); await ppLaden(true); ppNach(danach); };
  const ok = M.querySelector('#ppOk'); ok.onclick = async () => { ok.disabled = true;
    const { error } = await SVB.sb.rpc('partner_bitte_setzen', { p:{ id:a ? a.id : null, sponsor:x.id, vorhaben:M.querySelector('#ppVo').value, art:M.querySelector('#ppAr').value, bereich:M.querySelector('#ppBe').value,
      am:M.querySelector('#ppAm').value, ergebnis:(M.querySelector('#ppEr .on') || { dataset:{ k:'offen' } }).dataset.k, grund:M.querySelector('#ppGr').value } });
    if(error){ ok.disabled = false; kToast('⚠️ ' + error.message); return; } await fertig('✓ Anfrage gespeichert'); };
  const weg = M.querySelector('#ppWeg'); if(weg) weg.onclick = async () => { if(weg.dataset.sicher !== '1'){ weg.dataset.sicher = '1'; weg.textContent = 'Wirklich löschen?'; return; } weg.disabled = true;
    const { error } = await SVB.sb.rpc('partner_bitte_weg', { p_id:a.id }); if(error){ weg.disabled = false; kToast('⚠️ ' + error.message); return; } await fertig('✓ Anfrage gelöscht'); }; }

/* ---------- 2. Reiter „Wen ansprechen“ ---------- */
function ppVzHtml(r, gegen){
  return `<div class="pp-vz"><span class="pp-pk" title="Punkte von 100">${r.punkte}</span><button type="button" class="pp-fn" data-pps="${ppE(r.id)}">${ppE(r.firma)}</button>
    <ul>${(gegen ? r.minus : r.plus).map(t => `<li>${ppE(t)}</li>`).join('')}${(gegen ? r.plus : r.minus).map(t => `<li class="m">${gegen ? 'Dafür spricht: ' : 'Bedenke: '}${ppE(t)}</li>`).join('')}</ul></div>`; }
function ppErgebnisHtml(){ const v = PP.v; if(!v.text.trim() && !v.bereich) return '<p class="note">Sag kurz, worum es geht. Dann siehst du, wen ihr zuerst ansprechen könnt und bei wem es eher nichts wird.</p>';
  const R = ppVorschlag(v), ja = R.filter(r => r.punkte >= 58 && r.plus.length).slice(0, 8), nein = R.filter(r => r.punkte <= 40 && r.minus.length).reverse().slice(0, 6);
  if(!PP.A.length && !PP.P.size) return '<p class="note">Noch ist nichts festgehalten. Trag in den Akten der Firmen ein, wofür sie sich begeistern und was ihr schon gefragt habt. Dann gibt es hier einen Vorschlag.</p>';
  return `<h4 style="margin:14px 0 8px">Zuerst ansprechen</h4>${ja.length ? `<div class="pp-v">${ja.map(r => ppVzHtml(r, false)).join('')}</div>` : '<p class="note">Zu diesem Vorhaben sticht noch keine Firma heraus. Je mehr ihr festhaltet, desto besser wird der Vorschlag.</p>'}
    <h4 style="margin:18px 0 8px">Eher nicht</h4>${nein.length ? `<div class="pp-v">${nein.map(r => ppVzHtml(r, true)).join('')}</div>` : '<p class="note">Gegen keine Firma spricht gerade etwas.</p>'}`; }
function ppRangHtml(){ const R = (SPO.S || []).map(x => ({ x, z:ppZahlen(x.id) })).filter(r => r.z.n).sort((a, b) => (b.z.quote == null ? -1 : b.z.quote) - (a.z.quote == null ? -1 : a.z.quote) || b.z.ent - a.z.ent || String(a.x.firma).localeCompare(String(b.x.firma), 'de'));
  if(!R.length) return '<p class="note">Noch keine Anfrage festgehalten.</p>';
  return `<div style="overflow-x:auto"><table class="pp-tab"><thead><tr><th>Firma</th><th>Zusagen</th><th>Absagen</th><th>Offen</th><th>Zuletzt gefragt</th></tr></thead><tbody>${R.map(r => `<tr><td><button type="button" class="pp-fn" style="font-size:14px;background:none;border:0;padding:0;color:inherit;font-weight:700;cursor:pointer;text-align:left" data-pps="${ppE(r.x.id)}">${ppE(r.x.firma)}</button></td>
      <td class="z">${r.z.ja + r.z.teil}</td><td class="z">${r.z.nein}</td><td class="z">${r.z.offen}</td><td>${r.z.letzte ? ppE(typeof spoDat === 'function' ? spoDat(r.z.letzte) : r.z.letzte) : ''}</td></tr>`).join('')}</tbody></table></div>`; }
function ppSucheHtml(){ const q = PP.q.trim().toLowerCase(); if(q.length < 2) return '<p class="note">Zum Beispiel „Kerwe“ oder „Tombola“.</p>';
  const L = PP.A.filter(a => String(a.vorhaben).toLowerCase().includes(q)).slice(0, 40); if(!L.length) return '<p class="note">Dazu ist nichts festgehalten.</p>';
  const f = id => ((SPO.S || []).find(s => s.id === id) || {}).firma || 'Firma';
  return `<div class="pp-l">${L.map(a => `<button type="button" class="pp-a" data-pps="${ppE(a.sponsor)}"><b>${ppE(f(a.sponsor))}</b><span class="pp-e ${ppE(a.ergebnis)}">${ppE(PP_ERG[a.ergebnis] || a.ergebnis)}</span><small>${ppE(a.vorhaben)} · ${ppE(typeof spoDat === 'function' ? spoDat(a.am) : a.am)}${a.grund ? ' · ' + ppE(a.grund) : ''}</small></button>`).join('')}</div>`; }
function ppDraht(B){ B.querySelectorAll('[data-pps]').forEach(b => b.onclick = () => spoSponsor(b.dataset.pps)); }
async function ppRender(B){ B.innerHTML = '<div class="card"><div class="empty">Lade …</div></div>'; await ppLaden(); if(typeof SPO === 'undefined' || SPO.view !== 'ansprechen') return;
  if(PP.err){ B.innerHTML = `<div class="card"><div class="empty">Konnte nicht laden: ${ppE(PP.err)}</div></div>`; return; }
  const wahl = (id, O, w) => `<select id="${id}">${O.map(([k, l]) => `<option value="${k}"${k === w ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  B.innerHTML = `<div class="card pp-f"><h3>Wen ansprechen?</h3><p class="pp-nur">Nur für Leitung und Partner-Team. Der Vorschlag rechnet mit dem, was ihr in den Akten festgehalten habt, nach festen Regeln. Er ersetzt kein Gespräch.</p>
      <label for="ppvT">Worum geht es?</label><input type="text" id="ppvT" maxlength="160" value="${ppE(PP.v.text)}" placeholder="Zum Beispiel: Hallenturnier der Alten Herren" autocomplete="off">
      <div class="pp-raster"><div><label for="ppvB">Für wen</label>${wahl('ppvB', [['', 'Offen']].concat(Object.entries(PP_BER)), PP.v.bereich)}</div><div><label for="ppvA">Was braucht ihr</label>${wahl('ppvA', Object.entries(PP_ART), PP.v.art)}</div></div>
      <div id="ppvR">${ppErgebnisHtml()}</div></div>
    <div class="card"><h3>Wer war dabei?</h3><p class="pp-nur">Sucht in allen festgehaltenen Anfragen.</p><input type="text" id="ppQ" value="${ppE(PP.q)}" placeholder="Stichwort" autocomplete="off" style="width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box" aria-label="Stichwort in den Anfragen"><div id="ppQR">${ppSucheHtml()}</div></div>
    <div class="card"><h3>Rangliste</h3><p class="pp-nur">Alle Firmen mit mindestens einer Anfrage, die verlässlichsten zuerst. Teilweise zählt als halbe Zusage.</p><div id="ppRang">${ppRangHtml()}</div></div>`;
  const neu = () => { PP.v = { text:B.querySelector('#ppvT').value, bereich:B.querySelector('#ppvB').value, art:B.querySelector('#ppvA').value }; const R = B.querySelector('#ppvR'); R.innerHTML = ppErgebnisHtml(); ppDraht(R); };
  B.querySelector('#ppvT').oninput = neu; B.querySelector('#ppvB').onchange = neu; B.querySelector('#ppvA').onchange = neu;
  B.querySelector('#ppQ').oninput = e => { PP.q = e.target.value; const R = B.querySelector('#ppQR'); R.innerHTML = ppSucheHtml(); ppDraht(R); };
  ppDraht(B); }
if(typeof SPO_REITER !== 'undefined' && !SPO_REITER.some(r => r[0] === 'ansprechen')){ const i = SPO_REITER.findIndex(r => r[0] === 'sponsoren'); SPO_REITER.splice(i < 0 ? SPO_REITER.length : i + 1, 0, ['ansprechen', 'Wen ansprechen']); }
if(typeof spoBody === 'function'){ const _b = spoBody; spoBody = function(){ if(SPO.view === 'ansprechen'){ const B = document.getElementById('spoB'); if(B) ppRender(B); return; } return _b.apply(this, arguments); }; }

/* svm111.js · Schneller Start (Beta 0.99.42)
   Rückmeldung aus dem Verein, 15.11.2026: „Die App lädt sehr, sehr langsam.“
   Gemessen: Beim Start wurde alles dreimal bis fünfmal komplett neu gezeichnet (renderAll: beim Laden, nach den
   Daten vom Server, nach den 4.0-Daten, nach den FuPa-Werten, nach den Fotos), und jedes Mal mit allen Listen:
   Scouting-Liste, Geheimtipps, Datenbank, Vergleich, Aufstellung mit Kaderbedarf. Die stehen in Bereichen, die beim
   Start gar nicht offen sind. Auf einem vier Jahre alten Handy kostete das zusammen rund 20 Sekunden.

   Jetzt gilt: Eine Liste wird nur gezeichnet, wenn ihr Bereich offen ist. Sonst merkt sich die App nur, dass sie
   neu gezeichnet werden muss, und holt das nach, sobald der Bereich geöffnet wird (im selben Schritt, also ohne
   leere Seite). Die Daten selbst sind sofort da, es geht nur ums Zeichnen.

   Wer eine weitere teure Liste hat, die in einem eigenen Bereich (.panel) steht: in LZ_TEILE eintragen
   (Funktion: Kennung eines Elements, in das sie zeichnet). Die Reihenfolge ist die von renderAll. */
const LZ = { an: true, offen: {}, zahl: { gezeichnet: 0, gemerkt: 0, nachgeholt: 0, home: 0 } };
const LZ_TEILE = { renderList: 'list', renderGems: 'gemlist', renderDB: 'dbhead', fillCompareSelects: 'cmp1', updateCompare: 'cmpBar', renderLineup: 'pitch' };
function lzPanel(n){ const e = document.getElementById(LZ_TEILE[n]); return e ? e.closest('.panel') : null; }
/* offen heißt: kein Bereich drumherum (dann wie früher immer zeichnen) oder der Bereich ist der aktive */
function lzSichtbar(n){ const e = document.getElementById(LZ_TEILE[n]); if (!e) return true; const p = e.closest('.panel'); return !p || p.classList.contains('active'); }
/* Was eine Funktion außer dem Zeichnen tut, läuft weiter sofort. renderLineup stößt am Ende das Speichern und das
   erste Laden der Daten vom Server an (lineupSync, lineupRemoteLoad): Ohne das käme nach dem Start nichts vom Server. */
const LZ_IMMER = { renderLineup(){ lineupSync(); lineupRemoteLoad(); } };
Object.keys(LZ_TEILE).forEach(n => { const alt = window[n]; if (typeof alt !== 'function') return;
  window[n] = function(){
    if (LZ.an && !lzSichtbar(n)) { LZ.offen[n] = true; LZ.zahl.gemerkt++; if (LZ_IMMER[n]) { try { LZ_IMMER[n](); } catch (e) { console.warn('Schneller Start', n, e); } } return; }
    delete LZ.offen[n]; LZ.zahl.gezeichnet++; return alt.apply(this, arguments); };
  window[n]._lzAlt = alt; });
/* Die alten Scouting-Abschnitte der Startseite (Kennzahlen, Top-Spieler, Wechsel-Index, Geheimtipps, Scouting-Zentrale,
   Presse) rechnen für jeden Spieler im Bestand Stärke, Wechsel-Index und Geheimtipp aus. Für die meisten sind sie zu:
   bei der Leitung ausgeblendet (svm107), sonst hinter „Mehr anzeigen“ eingeklappt (svm58). Sind alle sechs nicht zu
   sehen, überspringt die Basis von renderHome das Rechnen (Einhängung in build_v3.py: lzHomeZu). Alles andere auf
   der Startseite läuft wie immer. Werden sie aufgeklappt oder eingeblendet, zeichnet die Startseite einmal neu. */
const LZ_HOME = ['homeTiles', 'homeFocus', 'homeGems', 'homeWechsel', 'homeCrm', 'homePress'];
/* Solange die Anmeldeseite davor liegt, sieht niemand die Startseite: Das erste Zeichnen beim Laden entfällt dann auch. */
function lzVorAnmeldung(){ const g = document.getElementById('gate'); return !!g && !g.classList.contains('done'); }
function lzHomeSichtbar(){ return !lzVorAnmeldung() && LZ_HOME.some(i => { const e = document.getElementById(i); return e && e.offsetParent !== null; }); }
function lzHomeZu(){
  try { if (!LZ.an || lzHomeSichtbar()) { delete LZ.offen.home; LZ.zahl.home++; return false; }
    LZ.offen.home = true; LZ.zahl.gemerkt++; return true; } catch (e) { return false; }   // vor dem Laden dieses Moduls: wie früher zeichnen
}
/* Nachholen: alles Vorgemerkte, dessen Bereich jetzt offen ist. Gezeichnet wird erst nach dem Umschalten, also im
   sichtbaren Bereich (Maße stimmen dann, anders als beim Zeichnen im Verborgenen) und bevor der Browser neu zeichnet.
   Bewusst nicht nach dem Namen des Reiters: 'scout', 'elf' und 'cmp' führen heute in die neueren Übersichten
   (Entdecken, Top-Elf), die alten Bereiche dazu öffnen sich nur noch über andere Wege. */
function lzNachholen(){
  let vergleich = false;
  Object.keys(LZ_TEILE).forEach(n => { if (!LZ.offen[n] || !lzSichtbar(n)) return;
    delete LZ.offen[n]; LZ.zahl.nachgeholt++; if (n === 'fillCompareSelects') vergleich = true;
    try { window[n]._lzAlt.call(window); } catch (e) { console.warn('Nachholen', n, e); } });
  /* Der Vergleich liest die Auswahl: wurde sie eben erst gefüllt, zeichnet er danach noch einmal */
  if (vergleich) { delete LZ.offen.updateCompare; try { window.updateCompare._lzAlt.call(window); } catch (e) {} }
  /* Startseite: die ganze Kette neu, damit auch die Module, die an den Abschnitten nacharbeiten, mitlaufen */
  if (LZ.offen.home && !LZ.lauf && lzHomeSichtbar()) { LZ.lauf = true; LZ.zahl.nachgeholt++; try { renderHome(); } catch (e) { console.warn('Nachholen Startseite', e); } finally { LZ.lauf = false; } }
}
{ const _gt111 = goTab; goTab = function(){ const r = _gt111.apply(this, arguments); try { lzNachholen(); } catch (e) {} return r; }; }
/* Sicherheitsnetz: Wird ein Bereich auf anderem Weg geöffnet, holt der Beobachter nach, bevor der Browser zeichnet. */
try { const lzB = new MutationObserver(() => { if (Object.keys(LZ.offen).length) lzNachholen(); });
  document.querySelectorAll('.panel').forEach(p => lzB.observe(p, { attributes: true, attributeFilter: ['class'] }));
  LZ_HOME.forEach(i => { const e = document.getElementById(i); if (e) lzB.observe(e, { attributes: true, attributeFilter: ['data-hz-weg', 'style', 'class'] }); });
  const lzG = document.getElementById('gate'); if (lzG) lzB.observe(lzG, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}

/* =====================================================================
   Beta 0.99.44 · Sitzungen: Agenda, Notizen, Aufgaben, Protokoll (168_sitzung.sql, Edge Function sitzung-ki)
   Albert, 15.11.2026: „Wenn ich auf Termin gehe, will ich die Agenda öffnen können, und da sind dann alle To-dos von allen.
   Reichen mehrere dasselbe ein, bekommt es mehr Prio. Man sieht, von wem welches Thema kommt. Jeder macht seine Notizen,
   und es wird auch ein Protokoll daraus gemacht. Es soll aussehen wie ein Notizbuch.“

   Aufbau: Die Sitzung hängt am Termin. Im Termin steht „Agenda öffnen“, auf der Startseite die nächste eigene Sitzung.
   Das Blatt (#szVoll) hat drei Reiter: Agenda, Meine Notizen, Protokoll.
   - Themen einreichen: tippen, diktieren (Mikrofon, wo der Browser es kann) oder Liste und Datei. Die KI (sitzung-ki) zerlegt
     in Themen, ordnet Bereiche zu und erkennt, was schon auf der Agenda steht. Ohne KI zerlegt die App selbst Zeile für Zeile.
     Gespeichert wird immer erst nach der Vorschau.
   - Je Thema: gemeinsames Ergebnis (steht im Protokoll), eigene Notiz (sieht nur die Person selbst), Aufgaben (normale To-dos).
   - Eigene Notizen und Ergebnisse speichern sich beim Verlassen des Felds und alle paar Sekunden beim Schreiben.
   Wer eine Sitzung öffnen kann, entscheidet der Server (event_sieht). Die Seite zeigt nur, was sitzung_laden liefert.
   ===================================================================== */
const SZ = { id:null, d:null, tab:'agenda', auf:{}, t:{}, heim:null, heimAm:0, rundeAuf:false, takt:null, roh:'', unterwegs:0, zuletzt:0, laedt:false };
const SZ_START = (() => { try{ return location.hash; }catch(e){ return ''; } })();   // die Adresse vom Aufruf, bevor die App sie umschreibt
const SZ_B = { leitung:'Leitung', projekte:'Projekte', entwicklung:'Entwicklung', finanzen:'Finanzen', partner:'Partner', spieltag:'Spieltag', veranstaltungen:'Veranstaltungen',
  kommunikation:'Kommunikation', senioren:'Senioren', jugend:'Jugend', soma:'SOMA', sonstiges:'Sonstiges' };
const SZ_FARBE = { leitung:'#7c8cff', projekte:'#4fb7c8', entwicklung:'#59b98a', finanzen:'#d9a441', partner:'#e0795b', spieltag:'#5b9be0', veranstaltungen:'#c66bb2',
  kommunikation:'#8fb04f', senioren:'#e0574f', jugend:'#f0a23c', soma:'#8a94a6', sonstiges:'#9aa3b5' };
/* Stichworte für die Zuordnung ohne KI. Trifft nichts, bleibt es „Sonstiges“ und die Person wählt in der Vorschau. */
const SZ_WORT = { finanzen:/kasse|geld|beitrag|beiträge|budget|rechnung|kosten|finanz|spende|euro|€/i, partner:/partner|bande|werbung|stadionheft|anzeige|trikotwerb/i,
  spieltag:/heimspiel|spieltag|platz|rasen|kabine|verkauf|grill|eintritt|flutlicht|schiedsrichter/i, veranstaltungen:/fest|turnier|feier|weihnacht|kerwe|event|veranstaltung|ausflug/i,
  kommunikation:/webseite|website|instagram|facebook|presse|zeitung|whatsapp|app\b|newsletter|foto/i, jugend:/jugend|junioren|\bu ?\d\d?\b|bambini|kinder|nachwuchs/i,
  senioren:/erste|zweite|1\. mannschaft|2\. mannschaft|trainer|kader|training|spieler|neuzug|vorbereitung|winterpause|testspiel/i, soma:/soma|alte herren|\bah\b/i,
  leitung:/vorstand|satzung|versammlung|wahl|abteilung|leitung|ehrenamt|mitglied/i, projekte:/projekt|umbau|sanierung|bau\b|förder/i, entwicklung:/konzept|strategie|leitbild|entwicklung|zukunft/i };
const szE = s => (typeof svEsc === 'function' ? svEsc(s == null ? '' : String(s)) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
const szI = n => (typeof SVI === 'function' ? SVI(n) : '');
const szNorm = s => String(s || '').toLowerCase().replace(/[^a-z0-9äöüß ]+/g, ' ').replace(/\s+/g, ' ').trim();
function szDatum(d, z){ try{ const x = new Date(d + 'T12:00:00'); return x.toLocaleDateString('de-DE', { weekday:'long', day:'numeric', month:'long' }) + (z ? ', ' + z + ' Uhr' : ''); }catch(e){ return d || ''; } }
function szIstSitzung(i){ return !!i && i.k === 'event' && (['sitzung', 'versammlung'].includes(i.a) || (i.sicht || []).some(x => /^(g|u):/.test(x))); }
function szVorname(n){ return String(n || '').trim().split(/\s+/)[0] || 'Jemand'; }

(function(){ try{ if(document.getElementById('svm112css')) return; const s = document.createElement('style'); s.id = 'svm112css';
  s.textContent = `.sz-voll{position:fixed;inset:0;z-index:55;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#05070c);padding:calc(10px + env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
html.sz-an,html.sz-an body{overflow:hidden}
.sz-in{max-width:760px;margin:0 auto}
.sz-kopf{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
.sz-kopf .btn{min-height:44px}
.sz-titel{margin:8px 0 2px;font-size:24px;line-height:1.2;font-weight:800;color:var(--ink);text-wrap:balance}
.sz-wann{margin:0 0 14px;color:var(--ink2);font-size:14px}
.sz-stand{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;background:var(--line);color:var(--ink2);vertical-align:2px}
.sz-stand.zu{background:color-mix(in srgb,var(--green,#22c55e) 22%,transparent);color:var(--ink)}
.sz-reiter{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--card);border:1px solid var(--line);margin-bottom:14px}
.sz-reiter button{flex:1;min-height:44px;border:0;border-radius:10px;background:transparent;color:var(--ink2);font:inherit;font-weight:700;font-size:14px;cursor:pointer}
.sz-reiter button[aria-selected="true"]{background:var(--brand);color:#fff}
.sz-reiter button:focus-visible,.sz-th-k:focus-visible,.sz-stat button:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.sz-leer{padding:26px 18px;border:1px dashed var(--line);border-radius:16px;text-align:center;color:var(--ink2)}
.sz-leer b{display:block;color:var(--ink);font-size:17px;margin-bottom:6px}
.sz-gr{margin:18px 0 8px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2)}
.sz-gr i{width:10px;height:10px;border-radius:3px;background:var(--c)}
.sz-th{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--c);border-radius:14px;margin-bottom:8px;overflow:hidden}
.sz-th-k{display:flex;gap:10px;align-items:flex-start;width:100%;min-height:56px;padding:12px 14px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.sz-th-k>.sz-tx{flex:1;min-width:0}
.sz-th-k b{display:block;font-size:16px;line-height:1.3;color:var(--ink);overflow-wrap:anywhere}
.sz-th-k small{display:block;margin-top:3px;color:var(--ink2);font-size:13px}
.sz-prio{flex:none;align-self:flex-start;white-space:nowrap;min-width:28px;padding:3px 8px;border-radius:999px;background:var(--brand);color:#fff;font-size:12px;font-weight:800;text-align:center}
.sz-chip{flex:none;align-self:flex-start;white-space:nowrap;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;background:var(--line);color:var(--ink2)}
.sz-chip.ok{background:color-mix(in srgb,var(--green,#22c55e) 24%,transparent);color:var(--ink)}
.sz-chip.spaeter{background:color-mix(in srgb,#d9a441 26%,transparent);color:var(--ink)}
.sz-th-b{padding:2px 14px 14px}
.sz-text{margin:0 0 10px;color:var(--ink);font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.sz-wort{margin:0 0 10px;padding-left:10px;border-left:2px solid var(--line);color:var(--ink2);font-size:13px;line-height:1.45}
.sz-l{display:flex;align-items:center;gap:6px;margin:12px 0 5px;font-size:13px;font-weight:700;color:var(--ink)}
.sz-l small{font-weight:500;color:var(--ink2)}
.sz-papier{display:block;width:100%;box-sizing:border-box;min-height:92px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;color:var(--ink);font:inherit;font-size:16px;line-height:28px;resize:vertical}
html textarea.sz-papier.sz-papier{background:repeating-linear-gradient(to bottom,transparent 0 27px,color-mix(in srgb,var(--line) 75%,transparent) 27px 28px) 0 10px local var(--surface2,#121826)!important}
html[data-theme="hell"] textarea.sz-papier.sz-papier{background:repeating-linear-gradient(to bottom,transparent 0 27px,rgba(37,82,208,.13) 27px 28px) 0 10px local #fffdf7!important}
.sz-papier:focus{outline:2px solid var(--brand);outline-offset:1px}
.sz-papier.mein{border-style:dashed}
.sz-ok{margin-left:auto;font-size:12px;font-weight:600;color:var(--ink2);min-height:16px}
.sz-auf{list-style:none;margin:0;padding:0}
.sz-auf li{display:flex;gap:8px;align-items:baseline;padding:7px 0;border-top:1px solid var(--line);font-size:14px;color:var(--ink)}
.sz-auf li small{color:var(--ink2)}
.sz-neu input,.sz-vor input[type=text],.sz-ein #szSuch{border:1px solid var(--line);border-radius:12px;background:var(--surface2,#121826);color:var(--ink);font:inherit}
.sz-rd{margin-top:18px;border:1px dashed var(--line);border-radius:14px;padding:4px 14px 10px}
.sz-rd summary{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:48px;cursor:pointer;font-weight:700;color:var(--ink);list-style:none}
.sz-rd summary::-webkit-details-marker{display:none}
.sz-rd summary span{font-weight:600;font-size:13px;color:var(--ink2)}
.sz-rd .sz-auf li{align-items:center;flex-wrap:wrap}
.sz-rd .sz-auf li>span{flex:1 1 200px;min-width:0;overflow-wrap:anywhere}
.sz-rd .sz-auf .btn{min-height:44px;margin-left:auto}
.sz-neu{display:grid;grid-template-columns:1fr;gap:8px;margin-top:8px}
.sz-neu input,.sz-neu select,.sz-ein select,.sz-ein input[type=text]{min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box;width:100%}
@media(min-width:620px){.sz-neu{grid-template-columns:2fr 1.2fr 1fr auto}}
.sz-stat{display:flex;gap:4px;margin-top:14px;padding:4px;border:1px solid var(--line);border-radius:12px}
.sz-stat button{flex:1;min-height:44px;border:0;border-radius:8px;background:transparent;color:var(--ink2);font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.sz-stat button[aria-pressed="true"]{background:var(--line);color:var(--ink)}
.sz-zeile{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.sz-zeile .btn{min-height:44px}
.sz-fab{position:sticky;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;justify-content:center;margin-top:18px;pointer-events:none}
.sz-fab .btn{pointer-events:auto;min-height:50px;padding:0 22px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.sz-fab.ruhig{position:static}
.sz-fab.ruhig .btn{box-shadow:none}
.sz-ein textarea{min-height:190px}
.sz-ein .sz-hin{margin:8px 0 0;font-size:13px;color:var(--ink2);line-height:1.45}
.sz-mik[aria-pressed="true"]{background:#c0392b;border-color:#c0392b;color:#fff}
.sz-vor{list-style:none;margin:12px 0 0;padding:0}
.sz-vor li{padding:12px 0;border-top:1px solid var(--line);display:grid;gap:8px}
.sz-vor label{display:flex;gap:10px;align-items:flex-start;font-size:15px;color:var(--ink)}
.sz-vor input[type=checkbox]{width:22px;height:22px;flex:none;margin-top:10px}
.sz-vor .sz-zwei{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sz-vor small{color:var(--ink2);font-size:13px}
.sz-prot{margin:0;padding:18px 18px 22px;border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);font:inherit;font-size:15px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.sz-home .sz-h-t{font-size:17px;font-weight:800;color:var(--ink);margin:2px 0}
.sz-home .sz-h-m{color:var(--ink2);font-size:14px;margin:0 0 10px}
.sz-arch{list-style:none;margin:10px 0 0;padding:0}
.sz-arch button{display:block;width:100%;min-height:56px;padding:10px 0;border:0;border-top:1px solid var(--line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.sz-arch b{display:block;color:var(--ink);font-size:15px}
.sz-arch small{display:block;color:var(--ink2);font-size:13px;margin-top:2px}
@media(prefers-reduced-motion:no-preference){.sz-th-b{animation:szAuf .18s ease-out}}
@keyframes szAuf{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}`; document.head.appendChild(s); }catch(e){} })();

/* ---------- Laden, Öffnen, Schließen ---------- */
function szBasis(d){ (d.themen || []).forEach(t => { t._basis = t.ergebnis || ''; }); return d; }   // Stand des Ergebnisses beim Laden, siehe szErgebnis
async function szLaden(){ const ev = SZ.id; const { data, error } = await SVB.sb.rpc('sitzung_laden', { p_event:ev }); if(error) throw new Error(error.message); if(SZ.id !== ev) return null; SZ.roh = JSON.stringify(data); SZ.d = szBasis(data); SZ.zuletzt = Date.now(); return data; }
async function szOeffnen(id, tab){
  await szAllesSichern();   // offene Eingaben gehören noch zur vorigen Sitzung
  SZ.id = id; SZ.d = null; SZ.tab = tab || 'agenda'; SZ.auf = {}; SZ.t = {};
  clearInterval(SZ.takt); SZ.takt = setInterval(szFrisch, 15000);
  let v = document.getElementById('szVoll');
  if(!v){ v = document.createElement('div'); v.id = 'szVoll'; v.className = 'sz-voll'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Sitzung'); document.body.appendChild(v); document.documentElement.classList.add('sz-an'); }
  v.innerHTML = '<div class="sz-in"><div class="sz-kopf"><b>Sitzung</b><button type="button" class="btn ghost" id="szZu">Schließen</button></div><div class="sz-leer">Lade die Agenda …</div></div>';
  v.querySelector('#szZu').onclick = szZu; v.scrollTop = 0;
  try{ await szLaden(); }catch(e){ v.querySelector('.sz-leer').innerHTML = '<b>Das hat nicht geklappt</b>' + szE(e.message); return; }
  szRender();
}
function szZu(){ szAllesSichern(); clearInterval(SZ.takt); SZ.takt = null; const v = document.getElementById('szVoll'); if(v) v.remove(); document.documentElement.classList.remove('sz-an'); SZ.id = null; SZ.d = null;
  try{ if(/^#sitzung=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  try{ szHeim(true); }catch(e){} }
async function szNeu(){ try{ await szLaden(); szRender(); }catch(e){ kToast('⚠️ ' + e.message); } }
// Was die anderen eintragen, erscheint von selbst: alle 15 Sekunden nachsehen, aber nie, während hier jemand schreibt oder ein Dialog offen ist
async function szFrisch(){
  const v = document.getElementById('szVoll'); if(!v || !SZ.id || !SZ.d || document.hidden || SZ.laedt) return;
  const a = document.activeElement; if(a && v.contains(a) && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return;
  if(SZ.unterwegs > 0 || Object.values(SZ.t).some(j => j.offen) || document.querySelector('#overlay.open') || v.querySelector('[data-sicher="1"]')) return;
  if([...v.querySelectorAll('[data-sz-at]')].some(x => x.value.trim())) return;   // angefangene Aufgabe nicht verlieren
  const ev = SZ.id, t0 = Date.now(); SZ.laedt = true;
  try{ const { data, error } = await SVB.sb.rpc('sitzung_laden', { p_event:ev }); if(error || SZ.id !== ev || !data || SZ.unterwegs > 0 || SZ.zuletzt > t0) return;   // inzwischen selbst gespeichert oder neu geladen: Diese Antwort ist älter
    const roh = JSON.stringify(data); if(roh === SZ.roh) return;
    const b = document.activeElement; if(b && v.contains(b) && /^(TEXTAREA|INPUT|SELECT)$/.test(b.tagName)) return;   // inzwischen ins Feld getippt
    SZ.d = szBasis(data); SZ.roh = roh; const y = v.scrollTop; szRender(); v.scrollTop = y; }catch(e){} finally { SZ.laedt = false; }
}

/* ---------- Zeichnen ---------- */
function szRender(){
  const v = document.getElementById('szVoll'), d = SZ.d; if(!v || !d) return;
  const e = d.event, zu = d.stand === 'beendet', n = d.themen.length;
  v.innerHTML = `<div class="sz-in">
    <div class="sz-kopf"><button type="button" class="btn ghost" id="szArch">${szI('search')} Archiv</button><button type="button" class="btn ghost" id="szZu">Schließen</button></div>
    <h1 class="sz-titel">${szE(e.titel)}<span class="sz-stand${zu ? ' zu' : ''}">${zu ? 'beendet' : 'offen'}</span></h1>
    <p class="sz-wann">${szE(szDatum(e.datum, e.zeit))}${e.ort ? ' · ' + szE(e.ort) : ''}${d.leitung ? ' · Leitung: ' + szE(d.leitung.name) : ''}</p>
    <div class="sz-reiter" role="tablist" aria-label="Ansicht">
      ${[['agenda', 'Agenda' + (n ? ' (' + n + ')' : '')], ['notizen', 'Meine Notizen'], ['protokoll', 'Protokoll']].map(([k, l]) => `<button type="button" role="tab" data-sz-tab="${k}" aria-selected="${SZ.tab === k}">${l}</button>`).join('')}
    </div>
    <div id="szB"></div></div>`;
  v.querySelector('#szZu').onclick = szZu; v.querySelector('#szArch').onclick = szArchiv;
  v.querySelectorAll('[data-sz-tab]').forEach(b => b.onclick = () => { szAllesSichern(); SZ.tab = b.dataset.szTab; szRender(); });
  const B = v.querySelector('#szB');
  if(SZ.tab === 'notizen') szNotizen(B); else if(SZ.tab === 'protokoll') szProtokoll(B); else szAgenda(B);
}

function szThemaHtml(t){
  const d = SZ.d, zu = d.stand === 'beendet', auf = !!SZ.auf[t.id], vn = t.von.length;
  const chip = t.status === 'besprochen' ? '<span class="sz-chip ok">besprochen</span>' : t.status === 'vertagt' ? '<span class="sz-chip spaeter">vertagt</span>' : '';
  const von = vn ? 'von ' + t.von.map(x => szVorname(x.name)).join(', ') : 'ohne Absender';
  let b = '';
  if(auf){
    const wort = t.von.filter(x => x.wort && szNorm(x.wort) !== szNorm(t.titel));
    b = `<div class="sz-th-b">
      ${t.text ? `<p class="sz-text">${szE(t.text)}</p>` : ''}
      ${wort.length ? `<div class="sz-wort">${wort.map(x => `${szE(szVorname(x.name))}: „${szE(x.wort)}“`).join('<br>')}</div>` : ''}
      ${zu ? `<div class="sz-l">Ergebnis</div><p class="sz-text">${t.ergebnis ? szE(t.ergebnis) : '<span style="color:var(--ink2)">Kein Ergebnis eingetragen.</span>'}</p>`
        : `<label class="sz-l" for="szErg${t.id}">Ergebnis <small>für alle, steht im Protokoll</small><span class="sz-ok" data-sz-ok="e:${t.id}" aria-live="polite"></span></label>
      <textarea class="sz-papier" id="szErg${t.id}" data-sz-erg="${t.id}" maxlength="6000" placeholder="Was wurde besprochen, was beschlossen?">${szE(t.ergebnis || '')}</textarea>`}
      <label class="sz-l" for="szNot${t.id}">Deine Notiz <small>siehst nur du</small><span class="sz-ok" data-sz-ok="n:${t.id}" aria-live="polite"></span></label>
      <textarea class="sz-papier mein" id="szNot${t.id}" data-sz-not="${t.id}" maxlength="8000" placeholder="Gedanken, Rückfragen, was du dir merken willst">${szE(t.notiz || '')}</textarea>
      ${zu && !t.aufgaben.length ? '' : '<div class="sz-l">Aufgaben</div>'}
      ${t.aufgaben.length ? `<ul class="sz-auf">${t.aufgaben.map(a => `<li><span>${a.status === 'erledigt' ? '✓ ' : ''}${szE(a.titel)}</span><small>${szE(a.wer_name || '')}${a.faellig ? ', bis ' + szE(new Date(a.faellig + 'T12:00:00').toLocaleDateString('de-DE', { day:'numeric', month:'numeric' })) : ''}</small></li>`).join('')}</ul>` : ''}
      ${zu ? '' : `<div class="sz-neu"><input type="text" data-sz-at="${t.id}" maxlength="200" placeholder="Neue Aufgabe" aria-label="Neue Aufgabe" autocomplete="off">
        <select data-sz-aw="${t.id}" aria-label="Zuständig">${d.teilnehmer.map(p => `<option value="${p.id}"${p.id === d.ich ? ' selected' : ''}>${szE(p.name)}</option>`).join('')}${d.teilnehmer.some(p => p.id === d.ich) ? '' : `<option value="${d.ich}" selected>Ich</option>`}</select>
        <input type="date" data-sz-af="${t.id}" aria-label="Bis wann"><button type="button" class="btn ghost" data-sz-aneu="${t.id}">Anlegen</button></div>
      <div class="sz-stat" role="group" aria-label="Stand">${[['offen', 'Offen'], ['besprochen', 'Besprochen'], ['vertagt', 'Vertagt']].map(([k, l]) => `<button type="button" data-sz-st="${t.id}:${k}" aria-pressed="${t.status === k}">${l}</button>`).join('')}</div>
      <div class="sz-zeile">${!t.dabei || vn > 1 ? `<button type="button" class="btn ghost" data-sz-dabei="${t.id}">${t.dabei ? 'Nicht mehr mein Thema' : 'Betrifft mich auch'}</button>` : ''}
        ${d.leiten || (t.meins && vn <= 1) ? `<button type="button" class="btn ghost" data-sz-weg="${t.id}">Thema entfernen</button>` : ''}</div>`}
    </div>`;
  }
  return `<article class="sz-th" style="--c:${SZ_FARBE[t.bereich] || SZ_FARBE.sonstiges}" data-sz-th="${t.id}">
    <button type="button" class="sz-th-k" data-sz-auf="${t.id}" aria-expanded="${auf}"><span class="sz-tx"><b>${szE(t.titel)}</b><small>${szE(von)}${t.aufgaben.length ? ' · ' + t.aufgaben.length + (t.aufgaben.length === 1 ? ' Aufgabe' : ' Aufgaben') : ''}${t.notiz ? ' · mit Notiz' : ''}</small></span>
      ${vn > 1 ? `<span class="sz-prio" title="Von ${vn} Personen eingereicht">×${vn}</span>` : ''}${chip}</button>${b}</article>`;
}

function szAgenda(B){
  const d = SZ.d, zu = d.stand === 'beendet';
  if(!d.themen.length){
    B.innerHTML = `<div class="sz-leer"><b>Noch keine Themen</b>Trag ein, was du besprechen willst. Du kannst tippen, diktieren oder eine ganze Liste einfügen. Die App macht daraus einzelne Punkte.
      ${zu ? '' : '<div class="sz-zeile" style="justify-content:center;margin-top:14px"><button type="button" class="btn" id="szEin">Themen einreichen</button></div>'}</div><div id="szRunde"></div>`;
  }else{
    const gr = {}; d.themen.forEach(t => { (gr[t.bereich] = gr[t.bereich] || []).push(t); });
    const folge = Object.keys(gr).sort((a, b) => Math.max(...gr[b].map(t => t.von.length)) - Math.max(...gr[a].map(t => t.von.length)) || Math.min(...gr[a].map(t => t.sort)) - Math.min(...gr[b].map(t => t.sort)));
    B.innerHTML = folge.map(k => `<h2 class="sz-gr" style="--c:${SZ_FARBE[k] || SZ_FARBE.sonstiges}"><i></i>${szE(SZ_B[k] || 'Sonstiges')}</h2>` +
      gr[k].slice().sort((a, b) => b.von.length - a.von.length || a.sort - b.sort).map(szThemaHtml).join('')).join('') +
      '<div id="szRunde"></div>' + (zu ? '' : `<div class="sz-fab${Object.values(SZ.auf).some(Boolean) ? ' ruhig' : ''}"><button type="button" class="btn" id="szEin">Themen einreichen</button></div>`);   // beim Schreiben liegt die Taste nicht über den Feldern
  }
  const ein = B.querySelector('#szEin'); if(ein) ein.onclick = () => szEinreichen();
  szRunde(B);
  B.querySelectorAll('[data-sz-auf]').forEach(b => b.onclick = () => { szAllesSichern(); const id = b.dataset.szAuf; SZ.auf[id] = !SZ.auf[id]; const y = document.getElementById('szVoll').scrollTop; szAgenda(B); document.getElementById('szVoll').scrollTop = y; });
  const thema = id => (SZ.d ? SZ.d.themen.find(t => t.id === id) : null) || {};
  B.querySelectorAll('[data-sz-erg]').forEach(x => szTippen(x, 'e:' + x.dataset.szErg, () => szErgebnis(x.dataset.szErg, x.value), () => { thema(x.dataset.szErg).ergebnis = x.value; }));
  B.querySelectorAll('[data-sz-not]').forEach(x => szTippen(x, 'n:' + x.dataset.szNot, () => szNotiz(x.dataset.szNot, x.value), () => { thema(x.dataset.szNot).notiz = x.value; }));
  B.querySelectorAll('[data-sz-st]').forEach(b => b.onclick = async () => { const [id, st] = b.dataset.szSt.split(':'); await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_thema_setzen', { p_id:id, p:{ status:st } }); if(error){ kToast('⚠️ ' + error.message); return; } await szNeu(); });
  B.querySelectorAll('[data-sz-dabei]').forEach(b => b.onclick = async () => { const t = d.themen.find(x => x.id === b.dataset.szDabei); await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_thema_dabei', { p_id:t.id, p_dabei:!t.dabei }); if(error){ kToast('⚠️ ' + error.message); return; } await szNeu(); });
  B.querySelectorAll('[data-sz-weg]').forEach(b => b.onclick = async () => { if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich entfernen?'; return; }
    const { error } = await SVB.sb.rpc('sitzung_thema_weg', { p_id:b.dataset.szWeg }); if(error){ kToast('⚠️ ' + error.message); return; } kToast('Thema entfernt'); await szNeu(); });
  B.querySelectorAll('[data-sz-aneu]').forEach(b => b.onclick = async () => { const id = b.dataset.szAneu, ti = B.querySelector(`[data-sz-at="${id}"]`), wer = B.querySelector(`[data-sz-aw="${id}"]`), bis = B.querySelector(`[data-sz-af="${id}"]`);
    if(!ti.value.trim()){ ti.focus(); return; } b.disabled = true; await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_aufgabe', { p_thema:id, p_titel:ti.value, p_wer:wer.value, p_faellig:bis.value || null });
    b.disabled = false; if(error){ kToast('⚠️ ' + error.message); return; } kToast('✓ Aufgabe angelegt. Sie steht bei den To-dos.'); await szNeu(); });
}

/* ---------- To-dos, die bei den Aufgaben schon „für die nächste Runde“ vorgemerkt sind ---------- */
async function szRunde(B){
  const d = SZ.d, box = B.querySelector('#szRunde'); if(!box || !d || d.stand === 'beendet' || typeof plAuf !== 'function') return;
  try{ if(!(typeof PL !== 'undefined' && PL.d) && typeof plLaden === 'function') await plLaden(true); }catch(e){}
  if(!document.body.contains(box) || SZ.d !== d) return;
  const da = new Set(d.themen.map(t => szNorm(t.titel)));
  const L = plAuf().filter(a => a.sitzung && a.status !== 'erledigt' && !da.has(szNorm(a.titel)));
  if(!L.length) return;
  box.innerHTML = `<details class="sz-rd"${SZ.rundeAuf ? ' open' : ''}><summary>Für die nächste Runde vorgemerkt <span>${L.length} ${L.length === 1 ? 'To-do' : 'To-dos'}</span></summary>
    <p class="note" style="margin:8px 0 0">Diese To-dos sind bei den Aufgaben für die Runde markiert. Mit einem Tipp steht eines als Thema auf der Agenda.</p>
    <ul class="sz-auf">${L.slice(0, 40).map(a => `<li><span>${szE(a.titel)}</span><small>${szE([SZ_B[a.bereich], typeof plWerName === 'function' ? plWerName(a) : ''].filter(Boolean).join(' · '))}</small><button type="button" class="btn ghost" data-sz-rd="${szE(a.id)}">Auf die Agenda</button></li>`).join('')}</ul></details>`;
  box.querySelector('details').addEventListener('toggle', e => { SZ.rundeAuf = e.target.open; });
  box.querySelectorAll('[data-sz-rd]').forEach(b => b.onclick = async () => { const a = L.find(x => String(x.id) === b.dataset.szRd); if(!a) return; b.disabled = true; await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_themen_setzen', { p_event:SZ.id, p_themen:[{ titel:String(a.titel).slice(0, 160), bereich:SZ_B[a.bereich] ? a.bereich : 'sonstiges', wort:String(a.titel).slice(0, 300) }] });   // nur der Titel: Die Notiz am To-do bleibt in ihrem Bereich
    if(error){ b.disabled = false; kToast('⚠️ ' + error.message); return; } kToast('✓ Steht auf der Agenda'); await szNeu(); });
}

/* ---------- Schreiben mit Sichern im Hintergrund ---------- */
function szTippen(feld, key, sichern, merken){   // merken: sofort in den eigenen Stand, damit ein Neuzeichnen nichts Getipptes verliert
  const los = () => { clearTimeout((SZ.t[key] || {}).z); const j = SZ.t[key]; if(!j || !j.offen) return Promise.resolve(); j.offen = false; return szSenden(j.f); };
  feld.addEventListener('input', () => { if(merken) merken(); clearTimeout((SZ.t[key] || {}).z); SZ.t[key] = { offen:true, f:sichern, z:setTimeout(los, 2500) }; const o = document.querySelector(`[data-sz-ok="${key}"]`); if(o) o.textContent = ''; });
  feld.addEventListener('blur', los);
}
function szSenden(f){ SZ.unterwegs++; return Promise.resolve().then(f).catch(() => {}).finally(() => { SZ.unterwegs--; SZ.zuletzt = Date.now(); }); }
function szAllesSichern(){ const p = []; Object.keys(SZ.t).forEach(k => { const j = SZ.t[k]; clearTimeout(j.z); if(j.offen){ j.offen = false; p.push(szSenden(j.f)); } }); return Promise.all(p); }
function szGesichert(key, fehler){ const o = document.querySelector(`[data-sz-ok="${key}"]`); if(o) o.textContent = fehler ? 'nicht gespeichert' : 'gespeichert'; }
async function szErgebnis(id, text){ const t = SZ.d && SZ.d.themen.find(x => x.id === id), vor = t ? t._basis || '' : '';
  const { data, error } = await SVB.sb.rpc('sitzung_thema_setzen', { p_id:id, p:t ? { ergebnis:text, ergebnis_vor:vor } : { ergebnis:text } });
  if(error){ szGesichert('e:' + id, true); kToast('⚠️ ' + error.message); return; }
  if(data && data.konflikt && t){   // jemand anderes hat inzwischen am Ergebnis geschrieben: dessen Text bleibt, das Eigene kommt dahinter
    const fremd = data.ergebnis || '', mein = String(text || ''), neu = mein.startsWith(vor) ? mein.slice(vor.length).trim() : mein.trim(), zus = (fremd + (neu && !fremd.includes(neu) ? '\n' + neu : '')).slice(0, 6000);
    t._basis = fremd; t.ergebnis = zus; const f = document.querySelector(`[data-sz-erg="${id}"]`); if(f) f.value = zus;
    kToast('Jemand anderes hat hier auch geschrieben. Beides steht jetzt im Ergebnis.'); return szErgebnis(id, zus); }
  if(t){ t.ergebnis = text; t._basis = String(text || '').trim(); } szGesichert('e:' + id); }
async function szNotiz(id, text){ const ev = SZ.id; const { error } = await SVB.sb.rpc('sitzung_notiz_setzen', { p_event:ev, p_thema:id || null, p_text:text });
  if(error){ szGesichert('n:' + (id || ''), true); kToast('⚠️ ' + error.message); return; }
  if(SZ.d && SZ.id === ev){ if(id){ const t = SZ.d.themen.find(x => x.id === id); if(t) t.notiz = text; } else SZ.d.notiz = text; } szGesichert('n:' + (id || '')); }

/* ---------- Meine Notizen ---------- */
function szNotizen(B){
  const d = SZ.d, mit = d.themen.filter(t => t.notiz);
  B.innerHTML = `<label class="sz-l" for="szNotAll">Zur ganzen Sitzung <small>siehst nur du</small><span class="sz-ok" data-sz-ok="n:" aria-live="polite"></span></label>
    <textarea class="sz-papier mein" id="szNotAll" style="min-height:204px" maxlength="8000" placeholder="Hier schreibst du mit wie in ein Notizbuch. Niemand außer dir kann das lesen, auch kein Admin.">${szE(d.notiz || '')}</textarea>
    ${mit.length ? '<h2 class="sz-gr" style="--c:var(--ink2)"><i></i>Deine Notizen zu den Themen</h2>' + mit.map(t => `<label class="sz-l" for="szNotT${t.id}">${szE(t.titel)}<span class="sz-ok" data-sz-ok="n:${t.id}" aria-live="polite"></span></label>
      <textarea class="sz-papier mein" id="szNotT${t.id}" data-sz-not="${t.id}" maxlength="8000">${szE(t.notiz)}</textarea>`).join('') : '<p class="note" style="margin-top:14px">Notizen zu einzelnen Themen schreibst du in der Agenda direkt beim Thema. Sie erscheinen dann auch hier.</p>'}`;
  const all = B.querySelector('#szNotAll'); szTippen(all, 'n:', () => szNotiz('', all.value), () => { d.notiz = all.value; });
  B.querySelectorAll('[data-sz-not]').forEach(x => szTippen(x, 'n:' + x.dataset.szNot, () => szNotiz(x.dataset.szNot, x.value), () => { const t = d.themen.find(y => y.id === x.dataset.szNot); if(t) t.notiz = x.value; }));
}

/* ---------- Protokoll ---------- */
async function szProtokoll(B){
  const d = SZ.d, zu = d.stand === 'beendet'; let text = d.protokoll || '';
  if(!zu){ B.innerHTML = '<div class="sz-leer">Stelle das Protokoll zusammen …</div>';
    const { data, error } = await SVB.sb.rpc('sitzung_protokoll_vorschau', { p_event:SZ.id }); if(SZ.tab !== 'protokoll' || !document.getElementById('szVoll')) return;
    if(error){ B.innerHTML = `<div class="sz-leer"><b>Das hat nicht geklappt</b>${szE(error.message)}</div>`; return; } text = data || ''; }
  B.innerHTML = `${zu ? '' : `<p class="note" style="margin:0 0 12px">So sieht das Protokoll im Moment aus. Es entsteht aus den Themen, den Ergebnissen und den Aufgaben. Eigene Notizen kommen nicht hinein.${d.leiten ? '' : ' Beendet wird die Sitzung von der Leitung, sonst von selbst 12 Stunden nach Beginn.'}</p>`}
    <pre class="sz-prot" id="szProt">${szE(text)}</pre>
    <div class="sz-zeile"><button type="button" class="btn${zu ? '' : ' ghost'}" id="szTeilen">${szI('share')} Teilen</button><button type="button" class="btn ghost" id="szKopie">Kopieren</button>
      ${d.leiten && !zu ? '<button type="button" class="btn" id="szEnde">Sitzung beenden</button>' : ''}
      ${d.leiten && zu ? '<button type="button" class="btn ghost" id="szProtEd">Protokoll bearbeiten</button><button type="button" class="btn ghost" id="szWieder">Wieder öffnen</button>' : ''}</div>
    ${d.leiten && !zu && d.teilnehmer.length > 1 ? `<div class="sz-ein" style="margin-top:18px"><label class="sz-l" for="szLt">Wer leitet die Sitzung? <small>bekommt 5 Stunden nach Beginn die Frage, ob sie beendet ist</small></label>
      <select id="szLt">${d.teilnehmer.map(p => `<option value="${p.id}"${d.leitung && d.leitung.id === p.id ? ' selected' : ''}>${szE(p.name)}</option>`).join('')}${d.leitung && !d.teilnehmer.some(p => p.id === d.leitung.id) ? `<option value="" selected>${szE(d.leitung.name)} (nicht in der Runde)</option>` : ''}</select>
      <p class="sz-hin">Gilt auch für die nächsten Termine dieser Reihe.</p></div>` : ''}`;
  const lt = B.querySelector('#szLt');
  if(lt) lt.onchange = async () => { if(!lt.value) return; const { error } = await SVB.sb.rpc('sitzung_leitung_setzen', { p_event:SZ.id, p_wer:lt.value }); if(error){ kToast('⚠️ ' + error.message); return; } kToast('✓ Leitung geändert'); await szNeu(); };
  const kopie = async () => { try{ await navigator.clipboard.writeText(text); kToast('✓ Kopiert'); }catch(e){ kToast('Kopieren ging nicht. Bitte den Text markieren.'); } };
  B.querySelector('#szKopie').onclick = kopie;
  B.querySelector('#szTeilen').onclick = async () => { if(navigator.share){ try{ await navigator.share({ title:'Protokoll: ' + d.event.titel, text }); }catch(e){} } else kopie(); };
  const ende = B.querySelector('#szEnde');
  if(ende) ende.onclick = async () => { if(ende.dataset.sicher !== '1'){ ende.dataset.sicher = '1'; ende.textContent = 'Wirklich beenden? Alle Teilnehmer bekommen Bescheid.'; return; }
    ende.disabled = true; await szAllesSichern(); const { error } = await SVB.sb.rpc('sitzung_beenden', { p_event:SZ.id }); if(error){ ende.disabled = false; kToast('⚠️ ' + error.message); return; }
    kToast('✓ Sitzung beendet, das Protokoll ist verteilt'); await szNeu(); };
  const wieder = B.querySelector('#szWieder');
  if(wieder) wieder.onclick = async () => { const { error } = await SVB.sb.rpc('sitzung_beenden', { p_event:SZ.id, p_wieder_offen:true }); if(error){ kToast('⚠️ ' + error.message); return; } await szNeu(); };
  const ed = B.querySelector('#szProtEd');
  if(ed) ed.onclick = () => { const M = svModal(`<div class="sz-ein"><h2>Protokoll bearbeiten</h2><textarea class="sz-papier" id="szProtT" style="min-height:50vh" maxlength="60000">${szE(text)}</textarea>
      <div class="btnrow" style="margin-top:14px"><button type="button" class="btn" id="szProtOk">Speichern</button></div></div>`);
    M.querySelector('#szProtOk').onclick = async () => { const { error } = await SVB.sb.rpc('sitzung_beenden', { p_event:SZ.id, p_protokoll:M.querySelector('#szProtT').value });
      if(error){ kToast('⚠️ ' + error.message); return; } closeOverlay(); kToast('✓ Gespeichert'); await szNeu(); }; };
}

/* ---------- Themen einreichen ---------- */
function szLokal(text){   // ohne KI: eine Zeile oder ein Aufzählungspunkt ist ein Thema
  const d = SZ.d, out = [], gesehen = new Set();
  String(text || '').split(/\n+/).map(z => z.replace(/^\s*(?:[-*•·]|\d{1,2}[.)]|[a-z][.)])\s+/i, '').trim()).filter(z => z.length >= 3).forEach(z => {
    const titel = z.length > 160 ? z.slice(0, 157) + '…' : z, k = szNorm(titel); if(!k || gesehen.has(k)) return; gesehen.add(k);
    const br = Object.keys(SZ_WORT).find(b => SZ_WORT[b].test(z)) || 'sonstiges';
    out.push({ titel:titel.replace(/[.]+$/, ''), text:z.length > 160 ? z : '', bereich:br, zu:szGleich(titel, d ? d.themen : []) }); });
  return out.slice(0, 40);
}
function szGleich(titel, themen){   // dasselbe Thema: gleiche Wörter, oder fast alle Wörter gemeinsam
  const a = new Set(szNorm(titel).split(' ').filter(w => w.length > 2)); if(!a.size) return '';
  let best = '', wert = 0;
  themen.forEach(t => { const b = new Set(szNorm(t.titel).split(' ').filter(w => w.length > 2)); if(!b.size) return; let g = 0; a.forEach(w => { if(b.has(w)) g++; });
    const j = g / (a.size + b.size - g); if(j > wert){ wert = j; best = t.id; } });
  return wert >= 0.6 ? best : '';
}
function szEinreichen(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const M = svModal(`<div class="sz-ein"><h2>Themen einreichen</h2>
    <p class="note">Schreib oder sprich, was du besprechen willst. Mehrere Themen sind kein Problem: Die App macht einzelne Punkte daraus und zeigt sie dir, bevor etwas gespeichert wird.</p>
    <textarea class="sz-papier" id="szEinT" maxlength="12000" placeholder="Zum Beispiel:&#10;Winterpause: Wann fangen wir wieder an?&#10;Kabine 2 braucht neue Bänke&#10;Weihnachtsfeier, wer organisiert?" aria-label="Deine Themen"></textarea>
    <div class="sz-zeile">${SR ? `<button type="button" class="btn ghost sz-mik" id="szMik" aria-pressed="false">${szI('mic')} Diktieren</button>` : ''}
      <label class="btn ghost" style="cursor:pointer">${szI('upload')} Datei<input type="file" id="szDatei" accept=".pdf,.docx,.xlsx,.txt,.md,.csv,application/pdf,text/plain" hidden></label></div>
    <p class="sz-hin" id="szEinH">${SR ? '' : 'Diktieren: Tipp ins Feld und nimm das Mikrofon auf deiner Tastatur. '}Datei: PDF, Word, Excel oder Text, bis 4 MB.</p>
    <div class="btnrow" style="margin-top:14px"><button type="button" class="btn" id="szEinOk">Vorschau</button></div></div>`);
  const T = M.querySelector('#szEinT'), H = M.querySelector('#szEinH'); let datei = null, rec = null;
  setTimeout(() => { try{ T.focus(); }catch(e){} }, 80);
  const mik = M.querySelector('#szMik');
  if(mik) mik.onclick = () => { if(rec){ try{ rec.stop(); }catch(e){} return; }
    try{ rec = new SR(); rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = ev => { for(let i = ev.resultIndex; i < ev.results.length; i++) if(ev.results[i].isFinal){ const s = ev.results[i][0].transcript.trim(); if(s) T.value = (T.value ? T.value.replace(/\s*$/, '') + '\n' : '') + s; } };
      rec.onend = () => { rec = null; mik.setAttribute('aria-pressed', 'false'); mik.lastChild.textContent = ' Diktieren'; };
      rec.onerror = () => { H.textContent = 'Das Mikrofon ließ sich nicht nutzen. Nimm das Mikrofon auf deiner Tastatur.'; };
      rec.start(); mik.setAttribute('aria-pressed', 'true'); mik.lastChild.textContent = ' Aufnahme läuft, tippen zum Beenden'; }catch(e){ rec = null; H.textContent = 'Das Mikrofon ließ sich nicht nutzen. Nimm das Mikrofon auf deiner Tastatur.'; } };
  M.querySelector('#szDatei').onchange = ev => { const f = ev.target.files && ev.target.files[0]; if(!f) return;
    if(f.size > 4 * 1024 * 1024){ H.textContent = 'Die Datei ist zu groß (höchstens 4 MB).'; ev.target.value = ''; return; }
    const r = new FileReader();
    if(/\.(txt|md|csv)$/i.test(f.name) || /^text\//.test(f.type)){ r.onload = () => { T.value = (T.value ? T.value + '\n' : '') + String(r.result || ''); H.textContent = '„' + f.name + '“ steht jetzt im Feld.'; }; r.readAsText(f); }
    else { r.onload = () => { datei = { name:f.name, typ:f.type, b64:String(r.result || '').replace(/^data:[^,]*,/, '') }; H.textContent = '„' + f.name + '“ ist angehängt. Die KI liest die Datei für die Vorschau.'; }; r.readAsDataURL(f); } };
  M.querySelector('#szEinOk').onclick = async () => { const ok = M.querySelector('#szEinOk'), text = T.value.trim(); if(rec){ try{ rec.stop(); }catch(e){} }
    if(!text && !datei){ T.focus(); return; }
    ok.disabled = true; ok.textContent = 'Lese deine Themen …';
    let themen = null, ki = false, hinweis = '';
    try{ const { data, error } = await SVB.sb.functions.invoke('sitzung-ki', { body:{ event:SZ.id, text, datei } });
      if(!error && data && data.ok && Array.isArray(data.themen) && data.themen.length){ themen = data.themen; ki = true; } else if(data && data.error) hinweis = data.error; }catch(e){}
    if(!themen){ if(!text){ ok.disabled = false; ok.textContent = 'Vorschau'; H.textContent = (hinweis || 'Die Datei ließ sich gerade nicht lesen.') + ' Füg den Text bitte direkt ins Feld ein.'; return; }
      themen = szLokal(text); }
    if(!themen.length){ ok.disabled = false; ok.textContent = 'Vorschau'; H.textContent = 'Darin steht noch kein Thema.'; return; }
    szVorschau(themen, ki, text); };
}
function szVorschau(themen, ki, roh){
  const d = SZ.d;
  const M = svModal(`<div class="sz-ein"><h2>${themen.length === 1 ? 'Ein Thema' : themen.length + ' Themen'} erkannt</h2>
    <p class="note">${ki ? 'Die KI hat deine Eingabe sortiert.' : 'Jede Zeile ist ein Thema.'} Schau kurz drüber, ändere, was nicht passt, und nimm den Haken weg, wo du etwas nicht einreichen willst.</p>
    <ul class="sz-vor">${themen.map((t, i) => `<li data-sz-v="${i}"><label><input type="checkbox" checked aria-label="Einreichen"><input type="text" value="${szE(t.titel)}" maxlength="160" aria-label="Titel"></label>
      ${t.text ? `<small>${szE(t.text)}</small>` : ''}
      <div class="sz-zwei"><select aria-label="Bereich" data-sz-vb>${Object.keys(SZ_B).map(k => `<option value="${k}"${k === t.bereich ? ' selected' : ''}>${szE(SZ_B[k])}</option>`).join('')}</select>
      <select aria-label="Gehört zu" data-sz-vz><option value="">Neues Thema</option>${d.themen.map(x => `<option value="${x.id}"${x.id === t.zu ? ' selected' : ''}>Wie: ${szE(x.titel.slice(0, 60))}</option>`).join('')}</select></div></li>`).join('')}</ul>
    <div class="btnrow" style="margin-top:14px"><button type="button" class="btn" id="szVorOk">Einreichen</button><button type="button" class="btn ghost" id="szVorZur">Zurück</button></div></div>`);
  M.querySelector('#szVorZur').onclick = () => { szEinreichen(); const T = document.querySelector('#modal #szEinT'); if(T) T.value = roh || ''; };
  M.querySelector('#szVorOk').onclick = async () => { const ok = M.querySelector('#szVorOk'), liste = [];
    M.querySelectorAll('[data-sz-v]').forEach(li => { const i = +li.dataset.szV, t = themen[i]; if(!li.querySelector('input[type=checkbox]').checked) return; const titel = li.querySelector('input[type=text]').value.trim(); if(!titel) return;
      liste.push({ titel, text:t.text || '', bereich:li.querySelector('[data-sz-vb]').value, zu:li.querySelector('[data-sz-vz]').value, wort:t.titel }); });
    if(!liste.length){ kToast('Kein Thema ausgewählt'); return; } ok.disabled = true;
    const { data, error } = await SVB.sb.rpc('sitzung_themen_setzen', { p_event:SZ.id, p_themen:liste }); if(error){ ok.disabled = false; kToast('⚠️ ' + error.message); return; }
    closeOverlay(); kToast('✓ ' + (data.neu ? data.neu + (data.neu === 1 ? ' neues Thema' : ' neue Themen') : '') + (data.neu && data.dazu ? ', ' : '') + (data.dazu ? data.dazu + ' zu vorhandenen dazu' : ''));
    SZ.tab = 'agenda'; await szNeu(); };
}

/* ---------- Archiv mit Suche ---------- */
function szArchiv(){
  const M = svModal(`<div class="sz-ein"><h2>Sitzungen</h2><input type="text" id="szSuch" placeholder="Suchen in Themen, Ergebnissen und deinen Notizen" aria-label="Suchen" autocomplete="off" style="width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box">
    <ul class="sz-arch" id="szArchL"><li class="note">Lade …</li></ul></div>`);
  const L = M.querySelector('#szArchL'), S = M.querySelector('#szSuch'); let z = null, lauf = 0;
  const hol = async () => { const n = ++lauf, q = S.value.trim(); const { data, error } = await SVB.sb.rpc('sitzungen_archiv', { p_q:q || null }); if(n !== lauf) return;
    if(error){ L.innerHTML = `<li class="note">${szE(error.message)}</li>`; return; }
    L.innerHTML = (data || []).length ? data.map(x => `<li><button type="button" data-sz-o="${x.id}"><b>${szE(x.titel)}</b><small>${szE(szDatum(x.datum, x.zeit))} · ${x.themen} ${x.themen === 1 ? 'Thema' : 'Themen'}${x.stand === 'beendet' ? ' · mit Protokoll' : ''}</small>
      ${(x.treffer || []).map(t => `<small>… ${szE(t)}</small>`).join('')}</button></li>`).join('') : `<li class="note">${q ? 'Dazu steht in keiner Sitzung etwas.' : 'Noch keine Sitzung mit Themen.'}</li>`;
    L.querySelectorAll('[data-sz-o]').forEach(b => b.onclick = () => { closeOverlay(); szOeffnen(b.dataset.szO); }); };
  S.oninput = () => { clearTimeout(z); z = setTimeout(hol, 300); }; hol();
}

/* ---------- Im Termin: „Agenda öffnen“ ---------- */
if(typeof kalDetail === 'function'){ const _a = kalDetail; kalDetail = function(id){ const r = _a.apply(this, arguments);
  try{ const i = kalItem(id), akt = document.querySelector('#modal .kal-det .kal-akt'); if(!akt || !szIstSitzung(i) || akt.querySelector('#kalAgenda')) return r;
    const b = document.createElement('button'); b.className = 'btn'; b.id = 'kalAgenda'; b.type = 'button'; b.innerHTML = szI('book') + ' Agenda öffnen';
    b.onclick = () => { closeOverlay(); szOeffnen(i.id); }; akt.insertBefore(b, akt.firstChild);
    const sh = akt.querySelector('#kalShare'); if(sh) sh.classList.add('ghost'); }catch(e){}
  return r; }; }

/* ---------- Startseite: meine nächste Sitzung ---------- */
async function szHeim(neu){
  const home = document.getElementById('panel-home'); if(!home || !(typeof SVB !== 'undefined' && SVB.sb) || (typeof svRole === 'function' && !svRole())) return;
  if(neu || Date.now() - SZ.heimAm > 120000){ SZ.heimAm = Date.now(); try{ const { data } = await SVB.sb.rpc('sitzung_naechste'); SZ.heim = data || null; }catch(e){ SZ.heim = null; } }
  let k = document.getElementById('szHome'); const x = SZ.heim;
  if(!x){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'szHome'; k.className = 'card sz-home'; k.setAttribute('aria-label', 'Sitzung'); home.appendChild(k); }
  const zu = x.stand === 'beendet', heute = !zu && x.datum === szHeute() && x.themen > 0;   // am Tag selbst führt die Karte direkt ins Durchgehen
  const html = `<div class="sechead" style="margin:0 0 4px">${zu ? 'Protokoll ist da' : heute ? 'Heute: deine Sitzung' : 'Deine nächste Sitzung'}</div><div class="sz-h-t">${szE(x.titel)}</div>
    <p class="sz-h-m">${szE(szDatum(x.datum, x.zeit))}${x.ort ? ' · ' + szE(x.ort) : ''} · ${x.themen} ${x.themen === 1 ? 'Thema' : 'Themen'}${x.meine ? ', ' + x.meine + ' von dir' : ''}</p>
    <div class="btnrow"><button type="button" class="btn" data-sz-h="${zu ? 'protokoll' : heute ? 'los' : 'agenda'}">${zu ? 'Protokoll lesen' : heute ? 'Sitzung starten' : 'Agenda öffnen'}</button>${zu ? '' : '<button type="button" class="btn ghost" data-sz-h="ein">Themen einreichen</button>'}</div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html;
    k.querySelectorAll('[data-sz-h]').forEach(b => b.onclick = async () => { const w = b.dataset.szH; await szOeffnen(x.id, w === 'protokoll' ? 'protokoll' : 'agenda'); if(w === 'ein' && SZ.d && SZ.d.stand !== 'beendet') szEinreichen();
      if(w === 'los' && SZ.d && SZ.d.stand !== 'beendet' && SZ.d.themen.length) await szLaufStart(); }); }
}
if(typeof renderHome === 'function'){ const _rh112 = renderHome; renderHome = function(){ const r = _rh112.apply(this, arguments); try{ szHeim(false); }catch(e){} return r; }; }

/* ---------- Aus einer Mitteilung: „Deine Nachricht“ bekommt den Weg in die Sitzung, die Adresse …/#sitzung=<Kennung> geht auch ---------- */
function szAusAdresse(h){ const m = /^#?sitzung=([0-9a-f-]{36})$/i.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate'); if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done')) szOeffnen(m[1]); else if(Date.now() - t0 < 60000) setTimeout(los, 400); }; los(); return true; }
if(typeof svzInhalt === 'function'){ const _zi112 = svzInhalt; svzInhalt = async function(m){ const x = await _zi112.apply(this, arguments);
  try{ const d = (m && m.data) || {}; if(d.typ === 'sitzung' && /^[0-9a-f-]{36}$/i.test(d.event || '')){ const prot = /^Protokoll:/.test(m.titel || '');
    x.knopf = prot ? `<button class="btn" type="button" data-szm="${d.event}:protokoll">${szI('book')} Protokoll lesen</button>`
      : `<button class="btn" type="button" data-szm="${d.event}:ein">${szI('plus')} Themen einreichen</button><button class="btn ghost" type="button" data-szm="${d.event}:agenda">${szI('book')} Agenda öffnen</button>`; } }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz112 = svMeldungZeigen; svMeldungZeigen = async function(){ const r = await _mz112.apply(this, arguments);
  try{ document.querySelectorAll('#modal [data-szm]').forEach(b => b.onclick = async () => { const [ev, w] = b.dataset.szm.split(':'); closeOverlay(); await szOeffnen(ev, w === 'protokoll' ? 'protokoll' : 'agenda');
    if(w === 'ein' && SZ.d && SZ.d.stand !== 'beendet') szEinreichen(); }); }catch(e){} return r; }; }
if(typeof svZiel === 'function'){ const _z112 = svZiel; svZiel = function(h){ if(szAusAdresse(h)) return Promise.resolve(true); return _z112.apply(this, arguments); }; }
window.addEventListener('hashchange', e => { let h = ''; try{ h = new URL(e.newURL).hash; }catch(x){ h = location.hash; }
  if(/^#sitzung=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} szAusAdresse(h); } });
if(navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const t = e.data && e.data.svbcZiel; if(typeof t === 'string') szAusAdresse(t); });
if(/^#sitzung=/.test(SZ_START)) szAusAdresse(SZ_START);

/* =====================================================================
   Beta 0.99.57 · Der rote Faden von Sitzung zu Sitzung (179_sitzung_rueckblick.sql)
   Albert, 16.11.2026: „Können wir das Tool noch stärker machen, dass es selbstverständlich ist, dass das jede Sitzung genutzt wird? Fehlt da was?“
   Was fehlte: Jede Sitzung stand für sich. Jetzt beginnt jede Agenda mit dem, was seit dem letzten Mal offen ist, und führt durch den Abend.
   - Rückblick (szRueck*): Aufgaben aus früheren Sitzungen derselben Reihe zum Abhaken, offene und vertagte Themen zum Übernehmen.
   - Durchgehen (szLauf*): ein Thema nach dem anderen mit Ergebnis, Aufgaben und „Besprochen, weiter“. SZ.lauf ist 'rueck', 'ende' oder die Kennung des Themas.
     Das ist eine Ansicht auf demselben Stand: Alles speichert wie auf der Agenda, mehrere können gleichzeitig durchgehen.
   - Wer hat eingereicht (szWerHtml): Namen mit Anzahl, und von wem noch nichts da ist. Verschickt wird dabei nichts.
   ===================================================================== */
(function(){ try{ if(document.getElementById('svm112bcss')) return; const s = document.createElement('style'); s.id = 'svm112bcss';
  s.textContent = `.sz-start{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 12px}
.sz-start .btn{min-height:50px;padding:0 22px}
.sz-start span{color:var(--ink2);font-size:13px}
.sz-wer{margin:0 0 12px;color:var(--ink2);font-size:13px;line-height:1.5}
.sz-rb{margin:0 0 16px;padding:14px 14px 10px;border:1px solid var(--line);border-radius:16px;background:var(--card)}
.sz-rb-h{margin:0 0 4px;font-size:16px;font-weight:800;color:var(--ink)}
.sz-rb-h small{font-weight:600;color:var(--ink2);font-size:13px;margin-left:4px}
.sz-rb-z{margin:0 0 6px;color:var(--ink2);font-size:14px}
.sz-rb-z b{color:var(--ink)}
.sz-rb-z b.rot{color:var(--red,#e0574f)}
.sz-rb-l{list-style:none;margin:0;padding:0}
.sz-rb-l li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.sz-rb-l li>span{flex:1;min-width:0}
.sz-rb-l b{display:block;font-size:15px;font-weight:600;color:var(--ink);overflow-wrap:anywhere}
.sz-rb-l small{display:block;color:var(--ink2);font-size:13px;margin-top:2px;overflow-wrap:anywhere}
.sz-rb-l li.ok b{text-decoration:line-through;color:var(--ink2);font-weight:500}
.sz-rb-l li.ueber small{color:var(--red,#e0574f)}
.sz-rb-l .btn{min-height:44px;flex:none}
.sz-rb-t{margin-top:12px}
.sz-hk{flex:none;width:44px;height:44px;border-radius:12px;border:2px solid var(--line);background:transparent;color:#fff;font-size:20px;font-weight:800;cursor:pointer}
.sz-hk[aria-pressed="true"]{background:var(--green,#22c55e);border-color:var(--green,#22c55e)}
.sz-hk:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.sz-lf-k{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.sz-lf-k .btn{min-height:44px}
.sz-lf-z{color:var(--ink2);font-size:13px}
.sz-lf-bal{height:6px;border-radius:999px;background:var(--line);overflow:hidden;margin-bottom:16px}
.sz-lf-bal i{display:block;height:100%;background:var(--brand);border-radius:999px;transition:width .3s ease}
.sz-lf-nr{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2)}
.sz-lf-nr i{width:10px;height:10px;border-radius:3px;background:var(--c,var(--brand));flex:none}
.sz-lf-t{margin:0 0 6px;font-size:26px;line-height:1.2;font-weight:800;color:var(--ink);text-wrap:balance;overflow-wrap:anywhere}
.sz-lf-not{margin-top:12px;border-top:1px solid var(--line)}
.sz-lf-not summary{min-height:44px;display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;font-weight:700;color:var(--ink)}
.sz-lf-not summary small{font-weight:500;color:var(--ink2)}
.sz-lf-nav{position:sticky;bottom:0;display:flex;gap:8px;margin:18px -4px 0;padding:10px 4px calc(10px + env(safe-area-inset-bottom));background:var(--bg,#05070c)}
.sz-lf-nav .btn{min-height:50px;flex:1 1 0;padding:0 10px}
.sz-lf-nav .btn:last-child{flex:2 1 0}
.sz-lf .sz-neu .btn{min-height:44px}
.sz-dcs{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}
.sz-dc{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.sz-dc[aria-pressed="true"]{background:var(--brand);border-color:var(--brand);color:#fff}
.sz-dc:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.sz-dd{margin:0 0 12px;border:1px dashed var(--line);border-radius:14px;padding:4px 14px 10px}
.sz-dd summary{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:48px;cursor:pointer;font-weight:700;color:var(--ink)}
.sz-dd summary::-webkit-details-marker{display:none}
.sz-dd summary span{font-weight:600;font-size:13px;color:var(--ink2)}
@media (prefers-reduced-motion:reduce){.sz-lf-bal i{transition:none}}`;
  document.head.appendChild(s); }catch(e){} })();
SZ.rueck = null; SZ.rueckFuer = null; SZ.lauf = null; SZ.laufSeit = 0; SZ.da = null; SZ.daFuer = null;

function szHeute(){ try{ return new Date().toLocaleDateString('sv-SE', { timeZone:'Europe/Berlin' }); }catch(e){ return new Date().toISOString().slice(0, 10); } }
function szKurzDatum(d){ try{ return new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day:'numeric', month:'numeric' }); }catch(e){ return d || ''; } }
/* Die Themen in der Reihenfolge der Agenda: Bereiche nach der höchsten Priorität, darin nach Priorität und Eingang */
function szFolge(d){
  const gr = {}; (d.themen || []).forEach(t => { (gr[t.bereich] = gr[t.bereich] || []).push(t); });
  return Object.keys(gr).sort((a, b) => Math.max(...gr[b].map(t => t.von.length)) - Math.max(...gr[a].map(t => t.von.length)) || Math.min(...gr[a].map(t => t.sort)) - Math.min(...gr[b].map(t => t.sort)))
    .flatMap(k => gr[k].slice().sort((a, b) => b.von.length - a.von.length || a.sort - b.sort));
}
async function szRueckLaden(neu){
  const ev = SZ.id; if(!ev) return null; if(!neu && SZ.rueckFuer === ev) return SZ.rueck;
  let r = null; try{ const { data, error } = await SVB.sb.rpc('sitzung_rueckblick', { p_event:ev }); if(!error) r = data || null; }catch(e){}
  if(SZ.id !== ev) return null; SZ.rueck = r; SZ.rueckFuer = ev; return r;
}
function szRueckOffen(){ const r = SZ.rueck; return !!(r && r.vorher && ((r.aufgaben || []).some(a => a.status !== 'erledigt') || (r.themen || []).length)); }
function szRueckHtml(r){
  const d = SZ.d; if(!d || !r || !r.vorher) return '';
  const A = r.aufgaben || [], T = r.themen || [], zu = d.stand === 'beendet'; if(!A.length && (!T.length || zu)) return '';
  const offen = A.filter(a => a.status !== 'erledigt'), fertig = A.length - offen.length, ueber = offen.filter(a => a.ueber).length;
  return `<section class="sz-rb" aria-label="Seit der letzten Sitzung"><h2 class="sz-rb-h">Seit der letzten Sitzung<small>${szE(szKurzDatum(r.vorher.datum))}</small></h2>
    ${A.length ? `<p class="sz-rb-z"><b>${offen.length}</b> ${offen.length === 1 ? 'Aufgabe' : 'Aufgaben'} offen${ueber ? `, davon <b class="rot">${ueber} überfällig</b>` : ''}${fertig ? ` · <b>${fertig}</b> erledigt` : ''}</p>
    <ul class="sz-rb-l">${A.map(a => { const ok = a.status === 'erledigt'; return `<li class="${ok ? 'ok' : a.ueber ? 'ueber' : ''}"><button type="button" class="sz-hk" data-sz-hk="${szE(a.id)}" aria-pressed="${ok}" aria-label="${ok ? 'Wieder öffnen' : 'Erledigt'}: ${szE(a.titel)}"${zu ? ' disabled' : ''}>${ok ? '✓' : ''}</button>
      <span><b>${szE(a.titel)}</b><small>${szE([a.wer_name, a.faellig ? 'bis ' + szKurzDatum(a.faellig) : '', a.thema ? 'Thema: ' + a.thema : ''].filter(Boolean).join(' · '))}</small></span></li>`; }).join('')}</ul>` : ''}
    ${T.length && !zu ? `<div class="sz-rb-t"><p class="sz-rb-z"><b>${T.length}</b> ${T.length === 1 ? 'Thema blieb' : 'Themen blieben'} offen oder vertagt</p>
    <ul class="sz-rb-l">${T.map(t => `<li><span><b>${szE(t.titel)}</b><small>${t.status === 'vertagt' ? 'vertagt' : 'nicht besprochen'}${(t.von || []).length ? ' · von ' + szE(t.von.map(szVorname).join(', ')) : ''}</small></span><button type="button" class="btn ghost" data-sz-ueb="${szE(t.id)}">Übernehmen</button></li>`).join('')}</ul>
    ${T.length > 1 ? `<div class="sz-zeile"><button type="button" class="btn ghost" data-sz-ueb="alle">Alle ${T.length} übernehmen</button></div>` : ''}</div>` : ''}</section>`;
}
function szRueckDraht(box){
  const neu = () => { const v = document.getElementById('szVoll'); if(!v) return; const y = v.scrollTop; szRender(); v.scrollTop = y; };
  box.querySelectorAll('[data-sz-hk]').forEach(b => b.onclick = async () => { const an = b.getAttribute('aria-pressed') !== 'true'; b.disabled = true; await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_aufgabe_haken', { p_id:b.dataset.szHk, p_erledigt:an }); if(error){ b.disabled = false; kToast('⚠️ ' + error.message); return; }
    kToast(an ? '✓ Erledigt' : 'Wieder offen'); await szRueckLaden(true); neu(); });
  box.querySelectorAll('[data-sz-ueb]').forEach(b => b.onclick = async () => { const ids = b.dataset.szUeb === 'alle' ? ((SZ.rueck || {}).themen || []).map(t => t.id) : [b.dataset.szUeb]; if(!ids.length) return; b.disabled = true; await szAllesSichern();
    const { error } = await SVB.sb.rpc('sitzung_uebernehmen', { p_event:SZ.id, p_themen:ids }); if(error){ b.disabled = false; kToast('⚠️ ' + error.message); return; }
    kToast(ids.length === 1 ? '✓ Steht auf der Agenda' : '✓ ' + ids.length + ' Themen stehen auf der Agenda'); await szRueckLaden(true); await szNeu(); });
}
function szWerHtml(d){
  if(d.stand === 'beendet' || (d.teilnehmer || []).length < 2) return '';
  const n = {}; d.themen.forEach(t => t.von.forEach(x => { n[x.id] = (n[x.id] || 0) + 1; }));
  const da = d.teilnehmer.filter(p => n[p.id]), fehlt = d.teilnehmer.filter(p => !n[p.id]);
  if(!da.length) return '<p class="sz-wer" id="szWer">Noch hat niemand Themen eingereicht.</p>';
  return `<p class="sz-wer" id="szWer">Themen von ${da.map(p => szE(szVorname(p.name)) + ' (' + n[p.id] + ')').join(', ')}.${fehlt.length ? ' Noch nichts von ' + fehlt.map(p => szE(szVorname(p.name))).join(', ') + '.' : ''}</p>`;
}
/* Anwesenheit (seit 0.99.58, 180_sitzung_anwesend.sql): SZ.da = { erfasst, wer:Set }. Jeder Tipp speichert die ganze Liste. */
async function szDaLaden(neu){
  const ev = SZ.id; if(!ev) return null; if(!neu && SZ.daFuer === ev) return SZ.da;
  let x = null; try{ const { data, error } = await SVB.sb.rpc('sitzung_anwesend', { p_event:ev }); if(!error && data) x = { erfasst:!!data.erfasst, wer:new Set(data.wer || []) }; }catch(e){}
  if(SZ.id !== ev) return null; SZ.da = x; SZ.daFuer = ev; return x;
}
function szDaText(d){ const a = SZ.da; return a && a.erfasst ? d.teilnehmer.filter(p => a.wer.has(p.id)).length + ' von ' + d.teilnehmer.length + ' da' : 'noch nicht erfasst'; }
function szDaChips(d){ const a = SZ.da || { wer:new Set() };
  return `<div class="sz-dcs" role="group" aria-label="Wer ist da">${d.teilnehmer.map(p => `<button type="button" class="sz-dc" data-sz-da="${p.id}" aria-pressed="${a.wer.has(p.id)}">${szE(p.name)}</button>`).join('')}</div>
    <div class="sz-zeile"><button type="button" class="btn ghost" data-sz-da-alle="1">Alle da</button></div>`; }
function szDaDraht(box, nach){
  const d = SZ.d; if(!d) return;
  const sichern = async wer => { const vor = SZ.da; SZ.da = { erfasst:true, wer:new Set(wer) }; SZ.daFuer = SZ.id; nach();
    const { error } = await SVB.sb.rpc('sitzung_anwesend_setzen', { p_event:SZ.id, p_wer:wer }); if(error){ SZ.da = vor; nach(); kToast('⚠️ ' + error.message); } };
  box.querySelectorAll('[data-sz-da]').forEach(b => b.onclick = () => { const w = new Set((SZ.da && SZ.da.wer) || []); if(w.has(b.dataset.szDa)) w.delete(b.dataset.szDa); else w.add(b.dataset.szDa); sichern([...w]); });
  box.querySelectorAll('[data-sz-da-alle]').forEach(b => b.onclick = () => sichern(d.teilnehmer.map(p => p.id)));
}
function szDaMalen(box){   // nach einem Tipp nur die Tasten und die Zahl nachziehen, nichts neu aufbauen
  const d = SZ.d, a = SZ.da || { wer:new Set() }; if(!d || !box) return;
  box.querySelectorAll('[data-sz-da]').forEach(b => b.setAttribute('aria-pressed', a.wer.has(b.dataset.szDa)));
  const z = box.querySelector('[data-sz-da-z]'); if(z) z.textContent = szDaText(d);
}
/* Agenda: oben Start, wer eingereicht hat und der Rückblick */
{ const _a = szAgenda; szAgenda = function(B){ const r = _a.apply(this, arguments); try{ szAgendaMehr(B); }catch(e){ console.warn(e); } return r; }; }
function szAgendaMehr(B){
  const d = SZ.d; if(!d || !B || B.querySelector('#szMehr')) return; const zu = d.stand === 'beendet', ev = SZ.id;
  const k = document.createElement('div'); k.id = 'szMehr';
  k.innerHTML = (!zu && d.themen.length ? `<div class="sz-start"><button type="button" class="btn" id="szLos">${szI('clock')} ${d.themen.some(t => t.status !== 'offen') ? 'Weiter durchgehen' : 'Sitzung starten'}</button><span>Thema für Thema, mit Ergebnis und Aufgaben</span></div>` : '') + szWerHtml(d) + '<div id="szDa"></div><div id="szRb"></div>';
  B.insertBefore(k, B.firstChild);
  const da = k.querySelector('#szDa'), daMal = () => { if(!document.body.contains(da) || SZ.id !== ev || zu || d.teilnehmer.length < 2 || !SZ.da) return;
    da.innerHTML = `<details class="sz-dd" id="szDaD"${SZ.daAuf ? ' open' : ''}><summary>Wer ist da? <span data-sz-da-z>${szDaText(d)}</span></summary>${szDaChips(d)}</details>`;
    da.querySelector('details').addEventListener('toggle', e => { SZ.daAuf = e.target.open; }); szDaDraht(da, () => szDaMalen(da)); };
  if(SZ.daFuer === ev) daMal(); else szDaLaden().then(daMal);
  const los = k.querySelector('#szLos'); if(los) los.onclick = () => szLaufStart();
  const rb = k.querySelector('#szRb'), mal = () => { if(!document.body.contains(rb) || SZ.id !== ev) return; rb.innerHTML = szRueckHtml(SZ.rueck); szRueckDraht(rb); };
  if(SZ.rueckFuer === ev) mal(); else szRueckLaden().then(mal);
}
/* Durchgehen */
function szLaufZiel(d){ const F = szFolge(d), erstes = F.find(t => t.status === 'offen'); return szRueckOffen() && !F.some(t => t.status !== 'offen') ? 'rueck' : erstes ? erstes.id : 'ende'; }
async function szLaufStart(){
  const ev = SZ.id; await Promise.all([szRueckLaden(), szDaLaden()]);
  const d = SZ.d; if(!d || SZ.id !== ev || d.stand === 'beendet') return;
  SZ.lauf = SZ.da && !SZ.da.erfasst && d.teilnehmer.length > 1 && SZ.daWeiter !== ev ? 'da' : szLaufZiel(d);   // zuerst: wer ist da, solange das noch niemand eingetragen hat
  if(!SZ.laufSeit) SZ.laufSeit = Date.now(); SZ.tab = 'agenda'; szRender(); const v = document.getElementById('szVoll'); if(v) v.scrollTop = 0;
}
{ const _r = szRender; szRender = function(){ const r = _r.apply(this, arguments); try{ if(SZ.lauf != null && SZ.tab === 'agenda') szLauf(); }catch(e){ console.warn(e); } return r; }; }
{ const _o = szOeffnen; szOeffnen = function(){ SZ.lauf = null; SZ.laufSeit = 0; SZ.rueck = null; SZ.rueckFuer = null; SZ.da = null; SZ.daFuer = null; SZ.daAuf = false; SZ.daWeiter = null; return _o.apply(this, arguments); }; }
function szLauf(){
  const v = document.getElementById('szVoll'), d = SZ.d, B = v && v.querySelector('#szB'); if(!B || !d) return;
  if(d.stand === 'beendet'){ SZ.lauf = null; return; }
  const F = szFolge(d), n = F.length; let i = F.findIndex(t => t.id === SZ.lauf);
  if(SZ.lauf !== 'da' && SZ.lauf !== 'rueck' && SZ.lauf !== 'ende' && i < 0){ SZ.lauf = n ? F[0].id : 'ende'; i = n ? 0 : -1; }   // das Thema wurde inzwischen entfernt
  const min = Math.max(0, Math.round((Date.now() - SZ.laufSeit) / 60000)), durch = F.filter(t => t.status !== 'offen').length;
  let h = `<div class="sz-lf" id="szLf"><div class="sz-lf-k"><button type="button" class="btn ghost" id="szLfZu">Zur Übersicht</button><span class="sz-lf-z">${durch} von ${n} durch${min ? ' · seit ' + min + ' Min' : ''}</span></div>
    <div class="sz-lf-bal" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${durch}" aria-label="${durch} von ${n} Themen durch"><i style="width:${n ? Math.round(durch / n * 100) : 0}%"></i></div>`;
  if(SZ.lauf === 'da'){
    h += `<p class="sz-lf-nr"><i></i>Zum Start</p><h2 class="sz-lf-t">Wer ist heute da?</h2><p class="sz-wann">Tipp die Namen an. Das steht später im Protokoll. Stand: <span data-sz-da-z>${szDaText(d)}</span>.</p>
      <div id="szDaL">${szDaChips(d)}</div><div class="sz-lf-nav"><button type="button" class="btn" data-sz-lf="dann">Weiter</button></div>`;
  }else if(SZ.lauf === 'rueck'){
    h += `<p class="sz-lf-nr"><i></i>Zuerst</p><h2 class="sz-lf-t">Was ist seit dem letzten Mal passiert?</h2><div id="szRb">${szRueckHtml(SZ.rueck) || '<p class="note">Aus der letzten Sitzung ist nichts offen.</p>'}</div>
      <div class="sz-lf-nav"><button type="button" class="btn" data-sz-lf="vor">${n ? 'Zum ersten Thema' : 'Fertig'}</button></div>`;
  }else if(SZ.lauf === 'ende'){
    const bes = F.filter(t => t.status === 'besprochen').length, ver = F.filter(t => t.status === 'vertagt').length, off = n - bes - ver, auf = F.reduce((s, t) => s + t.aufgaben.length, 0);
    h += `<p class="sz-lf-nr"><i></i>Geschafft</p><h2 class="sz-lf-t">Alle Themen durch</h2>
      <p class="sz-text" id="szLfSum">${bes} besprochen${ver ? ', ' + ver + ' vertagt' : ''}${off ? ', ' + off + ' noch offen' : ''}. ${auf} ${auf === 1 ? 'Aufgabe' : 'Aufgaben'} verteilt.${ver || off ? ' Was offen oder vertagt ist, steht beim nächsten Mal wieder auf der Agenda.' : ''}</p>
      <div class="sz-lf-nav"><button type="button" class="btn ghost" data-sz-lf="zurueck">Zurück</button><button type="button" class="btn" id="szLfProt">${d.leiten ? 'Zum Protokoll und beenden' : 'Protokoll ansehen'}</button></div>`;
  }else{
    const t = F[i], wort = t.von.filter(x => x.wort && szNorm(x.wort) !== szNorm(t.titel));
    h += `<p class="sz-lf-nr" style="--c:${SZ_FARBE[t.bereich] || SZ_FARBE.sonstiges}"><i></i>Thema ${i + 1} von ${n} · ${szE(SZ_B[t.bereich] || 'Sonstiges')}</p>
      <h2 class="sz-lf-t" id="szLfT">${szE(t.titel)}</h2>
      <p class="sz-wann">${t.von.length ? 'von ' + szE(t.von.map(x => szVorname(x.name)).join(', ')) : 'ohne Absender'}${t.von.length > 1 ? ' · von ' + t.von.length + ' Personen eingereicht' : ''}${t.status === 'besprochen' ? ' · schon besprochen' : t.status === 'vertagt' ? ' · vertagt' : ''}</p>
      ${t.text ? `<p class="sz-text">${szE(t.text)}</p>` : ''}
      ${wort.length ? `<div class="sz-wort">${wort.map(x => `${szE(szVorname(x.name))}: „${szE(x.wort)}“`).join('<br>')}</div>` : ''}
      <label class="sz-l" for="szErg${t.id}">Ergebnis <small>für alle, steht im Protokoll</small><span class="sz-ok" data-sz-ok="e:${t.id}" aria-live="polite"></span></label>
      <textarea class="sz-papier" id="szErg${t.id}" data-sz-erg="${t.id}" maxlength="6000" placeholder="Was wurde besprochen, was beschlossen?">${szE(t.ergebnis || '')}</textarea>
      <div class="sz-l">Aufgaben <small>wer macht was bis wann</small></div>
      ${t.aufgaben.length ? `<ul class="sz-auf">${t.aufgaben.map(a => `<li><span>${a.status === 'erledigt' ? '✓ ' : ''}${szE(a.titel)}</span><small>${szE(a.wer_name || '')}${a.faellig ? ', bis ' + szE(szKurzDatum(a.faellig)) : ''}</small></li>`).join('')}</ul>` : ''}
      <div class="sz-neu"><input type="text" data-sz-at="${t.id}" maxlength="200" placeholder="Neue Aufgabe" aria-label="Neue Aufgabe" autocomplete="off">
        <select data-sz-aw="${t.id}" aria-label="Zuständig">${d.teilnehmer.map(p => `<option value="${p.id}"${p.id === d.ich ? ' selected' : ''}>${szE(p.name)}</option>`).join('')}${d.teilnehmer.some(p => p.id === d.ich) ? '' : `<option value="${d.ich}" selected>Ich</option>`}</select>
        <input type="date" data-sz-af="${t.id}" aria-label="Bis wann"><button type="button" class="btn ghost" data-sz-aneu="${t.id}">Anlegen</button></div>
      <details class="sz-lf-not"${t.notiz ? ' open' : ''}><summary>Deine Notiz <small>siehst nur du</small><span class="sz-ok" data-sz-ok="n:${t.id}" aria-live="polite"></span></summary>
        <textarea class="sz-papier mein" data-sz-not="${t.id}" maxlength="8000" aria-label="Deine Notiz" placeholder="Gedanken, Rückfragen, was du dir merken willst">${szE(t.notiz || '')}</textarea></details>
      <div class="sz-lf-nav"><button type="button" class="btn ghost" data-sz-lf="zurueck">Zurück</button><button type="button" class="btn ghost" data-sz-lf="vertagt">Vertagen</button><button type="button" class="btn" data-sz-lf="besprochen">Besprochen, weiter</button></div>`;
  }
  B.innerHTML = h + '</div>';
  const oben = () => { const x = document.getElementById('szVoll'); if(x) x.scrollTop = 0; };
  B.querySelector('#szLfZu').onclick = () => { szAllesSichern(); SZ.lauf = null; szRender(); };
  const rb = B.querySelector('#szRb'); if(rb) szRueckDraht(rb);
  const dal = B.querySelector('#szDaL'); if(dal) szDaDraht(dal, () => szDaMalen(B));
  const prot = B.querySelector('#szLfProt'); if(prot) prot.onclick = () => { SZ.lauf = null; SZ.tab = 'protokoll'; szRender(); oben(); };
  const t = i >= 0 ? F[i] : null;
  B.querySelectorAll('[data-sz-erg]').forEach(x => szTippen(x, 'e:' + x.dataset.szErg, () => szErgebnis(x.dataset.szErg, x.value), () => { if(t) t.ergebnis = x.value; }));
  B.querySelectorAll('[data-sz-not]').forEach(x => szTippen(x, 'n:' + x.dataset.szNot, () => szNotiz(x.dataset.szNot, x.value), () => { if(t) t.notiz = x.value; }));
  const aufgabe = async () => { if(!t) return true; const ti = B.querySelector(`[data-sz-at="${t.id}"]`), wer = B.querySelector(`[data-sz-aw="${t.id}"]`), bis = B.querySelector(`[data-sz-af="${t.id}"]`); if(!ti || !ti.value.trim()) return true;
    const { error } = await SVB.sb.rpc('sitzung_aufgabe', { p_thema:t.id, p_titel:ti.value, p_wer:wer.value, p_faellig:bis.value || null }); if(error){ kToast('⚠️ ' + error.message); return false; } ti.value = ''; return true; };
  B.querySelectorAll('[data-sz-aneu]').forEach(b => b.onclick = async () => { const ti = B.querySelector(`[data-sz-at="${t.id}"]`); if(!ti.value.trim()){ ti.focus(); return; } b.disabled = true; await szAllesSichern();
    const gut = await aufgabe(); b.disabled = false; if(!gut) return; kToast('✓ Aufgabe angelegt. Sie steht bei den To-dos.'); await szNeu(); });
  B.querySelectorAll('[data-sz-lf]').forEach(b => b.onclick = async () => { const w = b.dataset.szLf;
    if(w === 'dann'){ SZ.daWeiter = SZ.id; SZ.lauf = szLaufZiel(d); szRender(); oben(); return; }
    if(w === 'vor'){ const e = F.find(x => x.status === 'offen') || F[0]; SZ.lauf = e ? e.id : 'ende'; szRender(); oben(); return; }
    if(w === 'zurueck'){ await szAllesSichern(); SZ.lauf = SZ.lauf === 'ende' ? (n ? F[n - 1].id : 'rueck') : i > 0 ? F[i - 1].id : (szRueckHtml(SZ.rueck) ? 'rueck' : SZ.lauf); szRender(); oben(); return; }
    if(!t) return; b.disabled = true; await szAllesSichern();
    if(!(await aufgabe())){ b.disabled = false; return; }   // eine angefangene Aufgabe geht beim Weitergehen nicht verloren
    const { error } = await SVB.sb.rpc('sitzung_thema_setzen', { p_id:t.id, p:{ status:w } }); if(error){ b.disabled = false; kToast('⚠️ ' + error.message); return; }
    SZ.lauf = i + 1 < n ? F[i + 1].id : 'ende'; await szNeu(); oben(); });
}

/* =====================================================================
   Beta 0.99.45 · Neuer Nutzer für die Leitung (Albert, 16.11.2026)
   „Ich hätte sie gerne als Pop-up neuer User. Ich will das nicht direkt bestätigen können aus dem Pop-up heraus, sondern wenn ich
    auf das Pop-up klicke, öffnet er mir für genau den User erst einmal die Übersicht. Und wenn ich ihn bestätigt habe, kommt
    ‚Spieler bestätigt‘, und ich kann auf Übersicht gehen und sehe die anderen, die noch warten.“
   - Die Mitteilung „Neuer Nutzer“ (169_zugang_popup.sql) hat keine Ja/Nein-Knöpfe. Ein Tipp öffnet den Korb dieser Anfrage (zgKorb, svm91.js).
   - Karte „Neue Nutzer“ oben auf der Startseite der Leitung: wer wartet, ein Tipp öffnet den Korb.
   - Nach dem Bestätigen: Blatt mit „… bestätigt“ und den übrigen Wartenden (zgFertigZeigen, von svm91.js aufgerufen).
   Freigegeben wird nur im Korb, nie aus der Mitteilung oder der Karte heraus.
   ===================================================================== */
const ZH = { L:[], am:0, laedt:null, kanal:null, konto:null, verbunden:false, abgleich:null, erneut:false };
const zhE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
async function zhLaden(neu){
  if(typeof canManage !== 'function' || !canManage() || !(typeof SVB !== 'undefined' && SVB.sb)) { ZH.L = []; return ZH.L; }
  if(!neu && Date.now() - ZH.am < 20000) return ZH.L;
  if(!ZH.laedt)ZH.laedt=(async()=>{
    try{
      const {data,error}=await SVB.sb.rpc('zugang_liste2');
      if(!error && Array.isArray(data)){
        ZH.L=data.filter(a=>!a.frei && !(a.art==='sonstiges'&&a.team==='b') && !zgErledigt.has(a.id));
        ZH.am=Date.now();
      }
    }finally{ZH.laedt=null;}
  })();
  try{await ZH.laedt;}catch(e){} // Bei einer Störung bleibt die zuletzt bekannte Liste sichtbar.
  return ZH.L;
}
function zhZeit(a){ try{ return typeof svAgo === 'function' ? svAgo(a) : ''; }catch(e){ return ''; } }
async function zhKarte(neu){
  const home = document.getElementById('panel-home'); if(!home) return;
  zhVerbinden();await zhLaden(neu);zhHomeZeigen(home);
}
function zhHomeZeigen(home){
  let k = document.getElementById('zgHome');
  if(!ZH.L.length){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'zgHome'; k.className = 'card zh-karte'; k.setAttribute('aria-label', 'Neue Nutzer'); home.appendChild(k); }
  const html = `<div class="sechead" style="margin:0 0 6px">${ZH.L.length === 1 ? 'Neuer Nutzer wartet' : ZH.L.length + ' neue Nutzer warten'}</div>
    <div class="zh-liste">${ZH.L.slice(0, 5).map(a => `<button type="button" class="zh-z" data-zh="${zhE(a.id)}"><span class="zh-av" aria-hidden="true">${zhE((String(a.name || a.email).trim()[0] || '?').toUpperCase())}</span>
      <span class="zh-tx"><b>${zhE(a.name || a.email)}</b><small>${zhE(zhZeit(a.am))}${a.tel ? ' · ' + zhE(a.tel) : ''}</small></span><span class="zh-go" aria-hidden="true">›</span></button>`).join('')}</div>
    ${ZH.L.length > 5 ? `<p class="zh-mehr">und ${ZH.L.length - 5} weitere</p>` : ''}
    <div class="btnrow"><button type="button" class="btn ghost" data-zh-alle>Alle ansehen</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html;
    k.querySelectorAll('[data-zh]').forEach(b => b.onclick = () => zhOeffnen(b.dataset.zh));
    const al = k.querySelector('[data-zh-alle]'); if(al) al.onclick = () => zhUebersicht(); }
}
function zhOeffnen(id){ if(typeof zgKorb === 'function') zgKorb(id); }
function zhUebersicht(){ try{ if(typeof closeOverlay === 'function') closeOverlay(); }catch(e){} try{ goTab('admin'); }catch(e){} }
if(typeof renderHome === 'function'){ const _rh113 = renderHome; renderHome = function(){ const r = _rh113.apply(this, arguments); try{ zhKarte(false); }catch(e){} return r; }; }
// Echtzeit bleibt auf die eigenen Mitteilungen beschränkt. Beim Zurückkehren wird direkt vom Server abgeglichen.
function zhVerbinden(){
  const konto=typeof SVU!=='undefined' && SVU?.id;
  if(!konto || typeof canManage!=='function' || !canManage() || !SVB?.sb?.channel)return;
  if(ZH.konto===konto && ZH.kanal)return;
  if(ZH.kanal)SVB.sb.removeChannel(ZH.kanal);
  ZH.konto=konto;ZH.verbunden=false;
  const kanal=SVB.sb.channel('zugang-leitung-'+konto);
  ZH.kanal=kanal;
  kanal.on('postgres_changes',{event:'*',schema:'public',table:'meldungen',filter:'user_id=eq.'+konto},event=>{
    if(ZH.kanal!==kanal || !canManage())return;
    const d=event.new?.data;
    if(d?.typ!=='zugang' || !d.anfrage)return;
    if(d.erledigt===true)zgEntschieden(d.anfrage,event.new.id);
    else if(event.eventType==='INSERT')zhAbgleichen();
  }).subscribe(status=>{
    if(ZH.kanal!==kanal)return;
    ZH.verbunden=status==='SUBSCRIBED';
    if(ZH.verbunden)zhAbgleichen();
  });
}

function zhErledigt(id){
  ZH.L=ZH.L.filter(a=>a.id!==id);
  const home=document.getElementById('panel-home');if(home)zhHomeZeigen(home);
  // Ein Sammel-Push kann weitere Meldungen enthalten, die weiter lesbar sein sollen.
  for(const btn of document.querySelectorAll('#overlay.open [data-zhm]')){
    if(btn.dataset.zhm!==id)continue;
    const box=btn.closest('.svz');btn.closest('.svz-m')?.remove();
    const rest=box?.querySelectorAll('.svz-m').length;
    if(rest){box.querySelector('h2').textContent=rest===1?'Deine Nachricht':rest+' Nachrichten';}
    else if(box){closeOverlay();kToast(zgEntschiedenText);}
  }
  const fertig=document.querySelector('#overlay.open .zh-fertig');
  fertig?.querySelectorAll('[data-zh]').forEach(b=>{if(b.dataset.zh===id)b.remove();});
  if(fertig?.querySelector('.zh-h')){
    const uebrig=ZH.L.length;fertig.querySelector('.zh-h').textContent=uebrig===0?'Es wartet niemand mehr.':uebrig===1?'Noch einer wartet':'Noch '+uebrig+' warten';
  }
  if(typeof FR!=='undefined' && FR.offen.some(f=>f.anfrage===id)){
    FR.offen=FR.offen.filter(f=>f.anfrage!==id);frKarte();
  }
  if(typeof SC2!=='undefined' && SC2.meld.some(m=>m.data?.typ==='zugang' && m.data.anfrage===id)){
    SC2.meld=SC2.meld.filter(m=>m.data?.typ!=='zugang' || m.data.anfrage!==id);
    sc2HomeCard();if(document.querySelector('#panel-scout.active'))sc2ScoutBox();
  }
}
async function zhAbgleichen(){
  if(document.visibilityState==='hidden' || typeof canManage!=='function' || !canManage() || typeof SVB==='undefined')return;
  if(ZH.abgleich){ZH.erneut=true;return ZH.abgleich;}
  ZH.abgleich=(async()=>{
    try{
      const bekannt=new Set(ZH.L.map(a=>a.id));
      for(const row of document.querySelectorAll('[data-zg][data-antrag],#overlay.open #zk[data-antrag],#overlay.open [data-zhm]')){
        bekannt.add(row.dataset.zg||row.dataset.antrag||row.dataset.zhm);
      }
      if(typeof FR!=='undefined')for(const f of FR.offen)if(f.anfrage)bekannt.add(f.anfrage);
      if(typeof SC2!=='undefined')for(const m of SC2.meld)if(m.data?.typ==='zugang')bekannt.add(m.data.anfrage);
      const {data,error}=await SVB.sb.rpc('zugang_liste');
      if(error || !Array.isArray(data))return;
      const offen=new Set(data.map(a=>a.id));
      for(const id of bekannt)if(!offen.has(id))zgEntschieden(id);
      if(data.some(a=>!ZH.L.some(z=>z.id===a.id))){
        await zhKarte(true);
        if(document.querySelector('#panel-admin.active'))await zgKarte(true);
      }
    }catch(e){}finally{
      ZH.abgleich=null;
      if(ZH.erneut){ZH.erneut=false;void zhAbgleichen();}
    }
  })();
  return ZH.abgleich;
}
function zhAuffrischen(){zhVerbinden();void zhAbgleichen();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)zhAuffrischen();});
window.addEventListener('online',zhAuffrischen);
window.addEventListener('focus',zhAuffrischen);
setInterval(()=>{if(!ZH.verbunden || document.querySelector('#overlay.open #zk[data-antrag]'))zhAuffrischen();},10000);
setInterval(()=>{if(ZH.verbunden)void zhAbgleichen();},60000);

/* ---------- Nach dem Bestätigen: „Spieler bestätigt“ und die übrigen Wartenden ---------- */
async function zgFertigZeigen(P, rolleTitel, fehl, mail, id){
  const L = (await zhLaden(true)).filter(a => a.id !== id), name = (P && (P.name || P.email)) || 'Die Person';
  const M = svModal(`<div class="zh-fertig"><svg class="zh-haken" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 15-17"/></svg>
    <h2>${zhE(rolleTitel)} bestätigt</h2>
    <p class="zh-sub">${zhE(name)} ist freigeschaltet${mail ? zhE(mail) : ''}.</p>
    ${fehl && fehl.length ? `<p class="zk-hinweis">Nicht gesetzt: ${zhE(fehl.join(', '))}. Das lässt sich unter Nutzer & Rollen nachholen.</p>` : ''}
    ${L.length ? `<h3 class="zh-h">${L.length === 1 ? 'Noch einer wartet' : 'Noch ' + L.length + ' warten'}</h3><div class="zh-liste">${L.slice(0, 5).map(a => `<button type="button" class="zh-z" data-zh="${zhE(a.id)}"><span class="zh-av" aria-hidden="true">${zhE((String(a.name || a.email).trim()[0] || '?').toUpperCase())}</span><span class="zh-tx"><b>${zhE(a.name || a.email)}</b><small>${zhE(zhZeit(a.am))}</small></span><span class="zh-go" aria-hidden="true">›</span></button>`).join('')}</div>`
      : '<p class="zh-sub">Es wartet niemand mehr.</p>'}
    <div class="btnrow"><button type="button" class="btn" data-zh-ue>Übersicht</button><button type="button" class="btn ghost" data-zh-ok>Fertig</button></div></div>`);
  M.querySelectorAll('[data-zh]').forEach(b => b.onclick = () => { const i = b.dataset.zh; closeOverlay(); setTimeout(() => zhOeffnen(i), 80); });
  M.querySelector('[data-zh-ue]').onclick = () => zhUebersicht();
  M.querySelector('[data-zh-ok]').onclick = () => closeOverlay();
  try{ zhKarte(true); }catch(e){}
}

/* ---------- Mitteilung „Neuer Nutzer“: ein Knopf, der die Anfrage öffnet, sonst nichts ---------- */
if(typeof svzInhalt === 'function'){ const _zi113 = svzInhalt; svzInhalt = async function(m){ const x = await _zi113.apply(this, arguments);
  try{ const d = (m && m.data) || {}; if(d.typ === 'zugang' && /^[0-9a-f-]{36}$/i.test(d.anfrage || '')) x.knopf = `<button class="btn" type="button" data-zhm="${zhE(d.anfrage)}">Anfrage ansehen</button>`; }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz113 = svMeldungZeigen; svMeldungZeigen = async function(){ const r = await _mz113.apply(this, arguments);
  try{ document.querySelectorAll('#modal [data-zhm]').forEach(b=>{ const id=b.dataset.zhm; if(zgErledigt.has(id))zhErledigt(id);else b.onclick=()=>{closeOverlay();zhOeffnen(id);}; }); }catch(e){} return r; }; }
const ZH_START = (() => { try{ return location.hash; }catch(e){ return ''; } })();
function zhAusAdresse(h){ const m = /^#?zugang=([0-9a-f-]{36})$/i.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate'); if(typeof svzKontoBereit==='function' && svzKontoBereit() && g && g.classList.contains('done')) zhOeffnen(m[1]); else if(Date.now() - t0 < 60000) setTimeout(los, 400); }; los(); return true; }
if(typeof svZiel === 'function'){ const _z113 = svZiel; svZiel = function(h){ if(zhAusAdresse(h)) return Promise.resolve(true); return _z113.apply(this, arguments); }; }
window.addEventListener('hashchange', e => { let h = ''; try{ h = new URL(e.newURL).hash; }catch(x){ h = location.hash; }
  if(/^#zugang=/.test(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} zhAusAdresse(h); } });
if(navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const t = e.data && e.data.svbcZiel; if(typeof t === 'string') zhAusAdresse(t); });
if(/^#zugang=/.test(ZH_START)) zhAusAdresse(ZH_START);

(function(){ try{ const s=document.createElement('style'); s.id='svm113css'; s.textContent=".zh-karte .zh-liste,.zh-fertig .zh-liste{display:grid;gap:8px;margin-top:6px}\n.zh-z{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:rgba(148,163,196,.08);border:1px solid rgba(148,163,196,.2);border-radius:14px;padding:10px 12px;color:inherit;font:inherit;cursor:pointer;min-height:56px}\n.zh-z:hover{background:rgba(91,155,255,.12);border-color:rgba(91,155,255,.4)}\n.zh-av{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:800;color:#fff;background:#2a5fe6}\n.zh-tx{display:flex;flex-direction:column;min-width:0;flex:1}.zh-tx b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zh-tx small{opacity:.7;font-size:12.5px}\n.zh-go{opacity:.5;font-size:22px}.zh-mehr{margin:8px 2px 0;opacity:.7;font-size:13.5px}\n.zh-fertig{display:grid;gap:12px;justify-items:center;text-align:center}.zh-fertig .btnrow{justify-content:center;margin-top:6px}.zh-fertig .zh-liste{width:100%;text-align:left}\n.zh-fertig h2{margin:0}.zh-sub{margin:0;opacity:.8}.zh-h{margin:6px 0 0;font-size:15px;opacity:.85}\n.zh-haken{width:72px;height:72px;fill:none;stroke:#3ecf8e;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}\n.zh-haken circle{stroke-dasharray:145;stroke-dashoffset:145;animation:zhz .8s ease .05s forwards}.zh-haken path{stroke-dasharray:40;stroke-dashoffset:40;animation:zhz .45s ease .7s forwards}\n@keyframes zhz{to{stroke-dashoffset:0}}\n@media (prefers-reduced-motion:reduce){.zh-haken circle,.zh-haken path{animation:none;stroke-dashoffset:0}}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.52 · Die echte App für alle (Albert, 16.11.2026)
   „Ich will die Leute auf die Android und auf die Apple native App einfach drauf haben.“
   - Wer die Sportzentrale im Browser oder als Startbildschirm-Symbol am Handy nutzt, bekommt auf der Startseite eine ruhige Karte
     „SVBSC auf deinem Handy“. Der Browser-Zugang bleibt, wie er ist (iPhone-Nutzer arbeiten schon damit weiter).
   - Ob der Weg für Android oder iPhone offen ist, kommt wie auf /test.html aus app_test_stand() (ohne neue Version umstellbar).
   - Der Knopf führt auf /test.html?direkt=1: ohne Formular, der Zugang besteht ja schon.
   - Die Karte erscheint nie in der Store-App selbst und nie am Computer. „Später“ blendet sie 14 Tage aus (je Gerät).
   ===================================================================== */
const S114_APPLE='https://apps.apple.com/de/app/id6833882593';
const ST114 = { d:null, am:0, l:null };
function s114Geraet(){ try{ if(typeof SVB!=='undefined'&&SVB.handy)return SVB.handy.system(); const ua = navigator.userAgent || ''; if(/iPhone|iPod/.test(ua)) return 'ios'; if(/iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'; if(/Android/.test(ua)) return 'android'; }catch(e){} return null; }
function s114Nativ(){ try{ return !!(window.Capacitor?.isNativePlatform?.()||(typeof SVN !== 'undefined' && SVN.nativ)); }catch(e){ return false; } }
async function s114Stand(){
  if(typeof SVB!=='undefined'&&SVB.handy)return SVB.handy.status();
  if(ST114.d && Date.now() - ST114.am < 10 * 60000) return ST114.d;
  if(ST114.l) return ST114.l;
  ST114.l = (async () => { try{ if(!(typeof SVB !== 'undefined' && SVB.sb)) return ST114.d; const {data,error}=await SVB.sb.rpc('app_test_stand'); if(error) throw error; if(data && typeof data === 'object'){ ST114.d = data; ST114.am = Date.now(); } }catch(e){} return ST114.d; })();
  try{ return await ST114.l; } finally { ST114.l = null; }
}
// Ist für dieses Handy ein Weg zur echten App offen? Gibt 'ios', 'android' oder '' zurück.
async function s114Offen(){
  if(s114Nativ()) return '';
  const g = s114Geraet(); if(!g) return '';
  const d = await s114Stand(); if(!d) return '';
  if(typeof SVB!=='undefined'&&SVB.handy)return SVB.handy.storeWeg(g,d);
  if(g === 'ios' && d.iosStore)return 'ios-store';
  if(g === 'ios') return '';
  return (d.android === 'offen' && d.gruppe) ? 'android' : '';
}
function s114Link(g){ if(typeof SVB!=='undefined'&&SVB.handy)return SVB.handy.link(g);if(g==='android-hilfe')return 'test.html?geraet=android&direkt=1';if(g==='ios-pwa')return 'test.html?geraet=ios&direkt=1&installation=pwa';if(g==='ios-store')return S114_APPLE;return 'test.html?geraet=' + encodeURIComponent(g) + '&direkt=1'; }
function s114Zu(g){ try{ const t = +localStorage.getItem('sv_store_zu:' + g) || 0; return Date.now() < t; }catch(e){ return false; } }
function s114Merk(g, tage){ try{ localStorage.setItem('sv_store_zu:' + g, String(Date.now() + tage * 864e5)); }catch(e){} }
async function s114Karte(){
  const home = document.getElementById('panel-home'); if(!home) return;
  const ok = (typeof SVU !== 'undefined' && SVU && SVU.id);
  if(ok&&s114Geraet()==='ios'&&ST114.konto!==SVU.id){
    const id=SVU.id;ST114.konto=id;
    const art=s114Nativ()?'nativ':navigator.standalone||matchMedia('(display-mode: standalone)').matches?'pwa':'browser';
    void SVB.sb.rpc('ios_einstieg',{p_art:art}).then(r=>{if(r.error)ST114.konto=null;},()=>{ST114.konto=null;});
  }
  const os=s114Geraet(), id=ok&&SVU.id;
  const lauf=(ST114.lauf||0)+1;ST114.lauf=lauf;
