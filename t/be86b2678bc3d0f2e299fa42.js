   time.setAttribute('role','timer');time.setAttribute('aria-label','Verbleibende Pause');
   const more=btn('+30 Sek.',()=>{
    pauseEnd=Math.min(Date.now()+600000,pauseEnd+30000);
    keep();tick();
   },rest);
   const tick=restTimer(time,()=>pauseEnd,left=>{
    more.disabled=left>=600;
    if(!left){more.remove();pauseEnd=null;keep()}
   });
  }
  function discard(){fwEigenEntwurf(owner,null);train()}
  if(draft?.start)queueMicrotask(()=>{
   if(!alive()||!start.isConnected)return;
   start.click();
   if(draft.stopped)dlg.querySelector('button.fe-main')?.click()
  });
  const end=btn(n?'Früher beenden':'Training verwerfen',()=>{
   ask(n?'Mit den gespeicherten Sätzen abschließen?':'Leere Einheit verwerfen?',n?'Abschließen':'Verwerfen',()=>n?finish():send('verwerfen',key,home),'Weitertrainieren')
  });
  deviceChoice()
 }
 async function awards(l){
  const area=el('section','',dlg,'fe-awards');
  area.setAttribute('aria-label','Deine Abzeichen');
  const status=el('small','Deine Abzeichen werden geladen …',area);status.setAttribute('role','status');
  try{
   const {data:v,error}=await sb.rpc('fitinn_mein_verlauf');
   if(!alive()||!area.isConnected)return;
   if(error||!v?.orden||!Array.isArray(v.tage))throw Error();
   const day=new Date(l.ende).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   status.textContent=v.tage.filter(Boolean).length+' von 7 Tagen aktiv · '+v.serie+(v.serie===1?' Woche':' Wochen')+' in Folge';
   area.insertAdjacentHTML('beforeend',fwTrainingLevel(v.einheiten,v.bonus_xp)+(globalThis.svSportRewards?.('fit',v)||''));
   const medals=el('div','',area,'fw-emblems');
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   const earned=[];
   [['Anpfiff','anpfiff',v.einheiten,1],['Rhythmus','rhythmus',v.wochen_best,4],['Ausdauer','ausdauer',v.cardio_tage,10]].forEach(([name,key,count,total],i)=>{
    const dateWon=v.orden[key];
    const fresh=dateWon===day&&day===today&&count>=total;
    const medal=el('div','',medals,fresh?'earned fw-neu':dateWon?'earned':'');
    const icon=el('i','',medal,'fw-medaille');icon.style.backgroundPosition=[0,100,200/3][i]+'% 0%';icon.setAttribute('aria-hidden','true');
    el('b',name,medal);el('small',fresh?'Heute erreicht':dateWon?dateWon.split('-').reverse().join('.'):count+' / '+total,medal);
    if(!fresh&&dateWon===day)earned.push(name)
   });
   if(earned.length)el('p','Am Trainingstag erreicht · '+earned.join(' und '),area,'fe-tip');
   const info=el('details','',area,'fe-device');el('summary','Was zählt?',info);
   el('small','Dein aktueller Stand. Für die Wochenserie zählen auch abgehakte Tage. Für Anpfiff zählt der erste Abschluss, für Rhythmus vier Wochen in Folge mit Abschluss und für Ausdauer zehn Tage mit Cardio-Minuten. Mehrere Einheiten am selben Tag zählen einmal. Eigene Pläne bleiben privat.',info)
  }catch{
   if(alive()&&area.isConnected){
    status.textContent='Abzeichen gerade nicht verfügbar.';
    btn('Erneut laden',()=>{area.remove();awards(l)},area)
   }
  }
 }
 function summary(l,prev,frisch=false){
  if(!l)return home();
  function leave(next){
   const form=dlg.querySelector('.fw-last');
   if(!form?.hasPendingLoad?.())return next();
   form.open=true;
   ask('Deine Trainingslast ist noch nicht gespeichert. Eingabe verwerfen?','Verwerfen',next,'Weiter bearbeiten');
  }
  page(l.titel,()=>leave(prev));el('small',date(l.ende));
  const all=sets(l);
  el('div',l.saetze.length+' / '+all.length,dlg,'fe-big');el('p','Sätze erfasst');awards(l);
  // Rückfrage nach dem Training (434) auch für eigene Pläne und Fußballpläne, nur direkt nach dem Beenden.
  if(frisch)fwFotoImpuls(dlg,owner);
  if(frisch&&typeof fbBefindenHtml==='function'&&!FW.demo){try{const w=document.createElement('div');w.innerHTML=fbBefindenHtml();const sec=w.firstElementChild;dlg.appendChild(sec);fbBefindenBinden(sec)}catch(e){console.warn('Befinden',e)}}
  l.saetze.forEach((s,i)=>{
   const row=el('div',all[i].name+' · Satz '+all[i].nr,dlg,'fe-row');
   el('small',s.wdh+' × '+kg(s.kg)+(s.sekunden?' · '+fwDauer(s.sekunden):''),row);
   const change=el('details','',row),caption=el('summary',ratings[s.feedback]||'Satz einschätzen',change);
   el('small','Nur für dich. Erneut tippen löscht die Einschätzung.',change);
   const status=el('small','',change);status.setAttribute('role','status');
   feedback(change,s.feedback,(wert,apply)=>send('feedback',{einheit:l.id,revision:i,vorher:s.feedback??null,wert},()=>{
    if(wert)s.feedback=wert;else delete s.feedback;
    apply();caption.textContent=ratings[wert]||'Satz einschätzen';showRating();
    status.textContent=wert?'Gespeichert':'Einschätzung gelöscht'
   }));
   const v=comparisonSession(l,prior(l,i).slice(0,5)),old=v?.saetze[i];
   function showRating(){
    row.querySelector('.fe-rating-delta')?.remove();
    const text=old&&ratingDifference(s,old);
    if(text)el('small',text,row,'fe-rating-delta');
   }
   if(!old)return;
   const label=setDifference(s,old);
   const scope=date(v.ende)===date(l.ende)?'Gleicher Tag · '+new Date(v.ende).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}):date(v.ende);
   el('small',scope+' · '+label+' · Damals '+old.wdh+' × '+kg(old.kg),row,'fe-compare');
   showRating();
  });
  const start=Date.parse(l.beginn),end=Date.parse(l.ende),oldest=new Date();
  oldest.setHours(0,0,0,0);oldest.setDate(oldest.getDate()-6);
  if(l.id&&l.saetze.length&&start>=+oldest&&start<=Date.now()&&end>=start&&typeof fwLast==='function'&&!FW.demo&&!SVU.jugend_spieler){
   // Unterbrechungen zwischen Sätzen sind nicht zwingend Trainingszeit.
   fwLast(dlg,()=>alive()&&dlg.open&&owner===FW.owner&&!busy,null,null,'eigen-'+l.id,'individual',start);
  }
  btn('Meine Pläne',()=>leave(load),dlg,'fe-main')
 }
 page('Meine Pläne');
 function resume(){
  const restore=fwEigenEntwurf(owner);
  if(restore)send('lesen',{plan:restore.plan},r=>r.offen?.id===restore.einheit?train():home());
  else load()
 }
 resume()
}

// Standardmäßig nur im Tab. Die lokale Kopie ist freiwillig und kontogebunden.
function fwEigenGeraet(owner,on){
 const pref='sv-fe-device-v1:'+owner,key='sv-fe-draft-v1:'+owner;
 try{
  if(on===undefined)return localStorage.getItem(pref)==='1';
  if(!on){localStorage.removeItem(pref);localStorage.removeItem(key);return true}
  const current=fwEigenEntwurf(owner);
  localStorage.setItem(pref,'1');
  if(current&&!fwEigenEntwurf(owner,current,undefined,true)){localStorage.removeItem(pref);return false}
  return true
 }catch{return false}
}
function fwEigenEntwurf(owner,value,expected,enabling=false){
 const key='sv-fe-draft-v1:'+owner;
 function read(store){
  try{
   const raw=store.getItem(key);if(!raw)return null;
   let x;try{x=JSON.parse(raw)}catch{}
   const now=Date.now();
   if(x&&typeof x.einheit==='string'&&typeof x.plan==='string'&&Number.isInteger(x.revision)&&x.revision>=0&&x.revision<=60&&
      Number.isSafeInteger(x.at)&&x.at<=now&&now-x.at<6*3600000&&
      (x.start===undefined||Number.isSafeInteger(x.start)&&x.start<=x.at&&now-x.start<3600000)&&
      (x.stopped===undefined||Number.isSafeInteger(x.stopped)&&x.stopped>=x.start&&x.stopped<=x.at&&
       typeof x.wdh==='string'&&typeof x.kg==='string'&&[null,'reserve','passt','schwer'].includes(x.rating)))return x;
   if(store.getItem(key)===raw)store.removeItem(key)
  }catch{}
  return null
 }
 try{
  const tab=read(sessionStorage),enabled=fwEigenGeraet(owner),device=enabled?read(localStorage):null;
  if(expected){
   return !!device&&Object.keys(expected).every(k=>
    k==='restMs'&&device[k]===undefined?expected[k]===60000:device[k]===expected[k]);
  }
  // Nach dem Löschen in einem zweiten Fenster darf die ältere Tab-Kopie
  // den Gerätestand weder wiederherstellen noch erneut schreiben.
  if(enabled&&!device&&tab&&!enabling&&value!==null){
   if(value!==undefined)return false;
   sessionStorage.removeItem(key);
   return null;
  }
  if(value===undefined){
   if(!device)return tab;
   if(!tab||tab.einheit!==device.einheit||device.revision>tab.revision||
      device.revision===tab.revision&&JSON.stringify(device)!==JSON.stringify(tab)){
    sessionStorage.setItem(key,JSON.stringify(device));return device
   }
   return tab
  }
  // Ein älterer Tab darf keinen neueren Stand auf dem Gerät löschen.
  const newer=device&&(!tab||device.einheit!==tab.einheit||device.revision>tab.revision||
   device.revision===tab.revision&&JSON.stringify(device)!==JSON.stringify(tab));
  if(value===null){
   sessionStorage.removeItem(key);
   if(enabled&&!newer)localStorage.removeItem(key);
   return true
  }
  if(newer)return false;
  const raw=JSON.stringify(value);
  sessionStorage.setItem(key,raw);
  if(enabled){
   localStorage.setItem(key,raw)
  }
  return true
 }catch{return null}
}

function fwTrainingLevel(lifetime,bonus=0){
  if(!Number.isSafeInteger(bonus)||bonus<0)bonus=0;
  const xp=lifetime*100+bonus;
  // Kontoübergreifend keine Zusammenführung mit lokalem Tagebuch oder Challenge-XP.
  const level=Number.isSafeInteger(lifetime)&&lifetime>=0&&lifetime<=365000?Math.floor(xp/500)+1:null;
  if(!level)return '';
  const ranks=['Rookie','Challenger','Fighter','Powerhouse','Machine','Elite','Local Hero','Club Legend'];
  const rank=Math.min(level-1,ranks.length-1),left=5-lifetime%5;
  const patch=i=>`<i class="fw-patch" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${i<4?0:100}%"></i>`;
  const target=ranks[rank+1]||'Level '+(level+1);
  return `<details class="fw-level" aria-label="Dein Fit-Inn-Level">
    <summary>${patch(rank)}<div><strong>Level ${level}</strong>
    <b>${ranks[rank]}</b>
    <progress max="5" value="${(xp%500)/100}" aria-label="Fortschritt im aktuellen Level"></progress>
    <small>${bonus?xp+' XP · noch '+(500-xp%500)+' XP':'Noch '+(left===1?'ein Tag':left+' Tage')} bis ${target}</small></div></summary>
    <p>${lifetime} ${lifetime===1?'Trainingstag':'Trainingstage'} gesamt. Pro Tag zählt ein Abschluss mit 100 XP. ${bonus?bonus+' XP aus Boostern.':''} Dein Fortschritt bleibt an Ruhetagen erhalten.</p>
    <ol>${ranks.map((title,i)=>`<li ${i===rank?'aria-current="step"':''}>${patch(i)}<b>${title}</b><small>${i===0?'Start':i*500+' XP'}</small></li>`).join('')}</ol>
    <p>Ab 3.500 XP behältst du den Titel Club Legend. Alle 500 XP steigt dein Level weiter.</p>
  </details>`;

}

async function fwTreffpunkt(ziel,meldung,planen=false){
 const uid=SVU?.id,sb=fwSb();
 if(!uid||FW.demo||!sb||document.getElementById('fiRunde'))return;
 const box=document.createElement('dialog');
 box.id='fiRunde';box.setAttribute('aria-labelledby','fiRundeTitel');
 box.innerHTML='<header><small>FIT-INN</small><h2 id="fiRundeTitel">Social Pump</h2><button type="button" aria-label="Schließen">×</button></header><main></main><p role="status">Treffs laden …</p>';
 document.body.append(box);
 const body=box.querySelector('main'),note=box.querySelector('[role=status]');
 box.querySelector('button').onclick=()=>box.close();
 const valid=()=>box.open&&uid===SVU?.id&&!window.__svbcOut&&!FW.demo;
 const guard=setInterval(()=>{if(!valid())box.close()},500);
 let snapshot='',resume=false,epoch=0,poll=null;
 const offlineDrafts=new Map();
 let retryRead=false;
 function refreshVisible(){
  if(!pending&&!poll&&valid()&&!document.hidden&&(snapshot||retryRead))void load('lesen',{},true);
 }
 function online(){if(retryRead)refreshVisible()}
 window.addEventListener('online',online);
 const pulse=setInterval(refreshVisible,30000);
 function visibility(){
  if(!valid())return;
  if(document.hidden){
   epoch++;poll?.abort();poll=null;resume=true;body.style.visibility='hidden';body.inert=true;
   note.textContent='';
  }else if(resume&&!pending)void load();
 }
 document.addEventListener('visibilitychange',visibility);
 box.onclose=()=>{
  window.removeEventListener('online',online);offlineDrafts.clear();
  document.removeEventListener('visibilitychange',visibility);clearInterval(guard);clearInterval(pulse);poll?.abort();box.remove();
 };
 box.showModal();
 const presence=document.createElement('section');body.before(presence);window.svGeradeHier?.(presence,uid,'fit');
 function add(parent,tag,value){
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
 }
 function action(parent,label,fn){
  const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
 }
 const lastScores=new Map(),lastCrew=new Map();
 function draw(d,event,round){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(el,frames,duration,delay=0){
   if(!reduced&&el.animate)el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
  }
  function celebrate(card){
   if(reduced||!card.animate)return;
   for(let i=0;i<16;i++){
    const dot=add(card,'i','');dot.className='spSpark';dot.setAttribute('aria-hidden','true');
    const angle=Math.PI*2*i/16,dist=42+i%3*13;
    const move='translate('+Math.round(Math.cos(angle)*dist)+'px,'+Math.round(Math.sin(angle)*dist)+'px)';
    const fx=dot.animate([{opacity:0,transform:'scale(.1)'},{offset:.2,opacity:1},{opacity:0,transform:move+' rotate('+i*43+'deg)'}],{duration:760,delay:350+18*(i%4),fill:'both',easing:'ease-out'});
    fx.onfinish=()=>dot.remove();
   }
  }
  body.replaceChildren();
  const days=Array.from({length:7},(_,i)=>new Date(Date.parse(d.tag+'T12:00Z')+86400000*i).toISOString().slice(0,10));
  const dayName=x=>x===days[0]?'Heute':x===days[1]?'Morgen':new Date(x+'T12:00Z').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric',timeZone:'UTC'});
  const modes={team:'Zusammen trainieren',kraft:'Challenge · Kraft',lauf:'Challenge · Cardio',mix:'Challenge · Beides'};
  function select(parent,label,choices){
   const el=add(add(parent,'label',label),'select','');
   for(const [key,name] of Object.entries(choices))el.add(new Option(name,key));
   return el;
  }
  function tick(parent,name){
   const l=add(parent,'label','');l.className='spTick';
   const c=add(l,'input','');c.type='checkbox';l.append(name);return c;
  }
  function mission(row,entries,label,x){
   const sum=entries.reduce((n,e)=>n+e.score,0);
   const avg=Math.floor(sum/entries.length);
   const key=x.id+label,prev=lastScores.get(key);
   lastScores.set(key,avg);
   const card=add(row,'div','');card.className='spMission';card.dataset.sport=label;
   const won=avg===100;
   if(won)card.classList.add('spWon');
   const ring=add(card,'div','');ring.className='spDial';
   add(ring,'b',avg+'%');
   if(prev!==avg){
    motion(ring,[{'--spFill':(prev??0)+'%'},{'--spFill':avg+'%'}],620);
    motion(ring.firstChild,[{transform:'scale(.86)'},{transform:'scale(1)'}],420);
    if(won&&(prev!==undefined||event==='teilen'&&round===x.id))celebrate(ring);
   }
   ring.style.setProperty('--spFill',avg+'%');
   const copy=add(card,'div','');
   add(copy,'small',label+' · '+(entries.length===1?'Dein Ziel':'Teamziel'));
   const level=avg===100?'Ziel erreicht':avg>=75?'Zielgerade':avg>=50?'Halbzeit':'Auftakt';
   const heading=add(copy,'b',level);
   if(won){
    const patch=add(heading,'i','');patch.className='fw-rewardPatch';
    patch.setAttribute('aria-hidden','true');
    patch.style.backgroundPosition=label==='Kraft'?'0% 100%':'66.6667% 0%';
    if(prev!==avg)motion(patch,[{transform:'scale(.7)',opacity:0},{transform:'scale(1)',opacity:1}],330,180);
   }
   const next=[50,75,100].find(n=>n>avg);
   const total=entries.reduce((n,e)=>n+e.value,0).toLocaleString('de-DE',{maximumFractionDigits:2});
   const msg=entries.length>1?'Zusammen '+total+(label==='Kraft'?' Sätze':' km')+'.':
    won?'Dein Ziel ist geschafft.':'Nächste Marke bei '+next+' %.';
   add(copy,'span',msg);
   const track=add(copy,'div','');track.className='spMarks';
   track.setAttribute('aria-hidden','true');
   for(const n of [0,50,75,100]){
    const mark=add(track,'i','');
    if(avg>=n){mark.className='on';if(prev===undefined||prev<n)motion(mark,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],260,100+n*3)}
   }
   return prev!==avg;
  }
  const top=add(body,'div','');add(top,'h3','Wer geht mit?');
  action(top,'Aktualisieren',()=>load()).className='fiQuiet';
  const feedLink=action(body,'Fitness-Feed →',()=>window.svSportFeed(uid));feedLink.className='spFotoImpuls';window.svFeedBadge?.(feedLink,uid);
  if(!d.zeiten.length)add(body,'p','Lade einzelne Spieler oder die ganze Fit-Inn-Gruppe ein. Die Eingeladenen sehen deinen Kurznamen.');
  function result(v,details=false){
   const parts=[];
   if(v.saetze)parts.push(v.saetze+' Sätze',v.uebungen?v.uebungen+' Übungen':'',v.kg!=null?'Max. '+v.kg+' kg':'',!details&&v.zielS?'Satzziel '+Math.min(100,Math.floor(100*v.saetze/v.zielS))+' %':'');
   if(v.km){
    const sec=Math.round(v.sek/v.km);
    parts.push(v.km.toLocaleString('de-DE')+' km',(3600*v.km/v.sek).toLocaleString('de-DE',{maximumFractionDigits:1})+' km/h',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' min/km',v.puls?'Ø '+v.puls+' bpm':'',!details&&v.zielK?'Streckenziel '+Math.min(100,Math.floor(100*v.km/v.zielK))+' %':'');
   }
   return parts.filter(Boolean).join(' · ');
  }
  function share(row,x){
   const form=add(row,'details','');
   form.draftKey=JSON.stringify([x.id,x.modus,x.geteilt,x.dabei]);
   add(form,'summary',x.geteilt?'Freigabe ändern':'Ergebnis teilen');
   add(form,'p','Nur diese Runde, bis 24 Stunden nach Start. Ihr seht nur gemeinsam freigegebene Kategorien. Ziele zählen bis 100 %. Puls gibt keine Punkte.');
   const fields={};
   function field(key,title,value,max,step=1){
    const label=add(form,'label',title);
    const input=add(label,'input','');input.type='number';input.min=String(key==='kg'?0:step);input.max=String(max);input.step=String(step);
    input.inputMode=step===1?'numeric':'decimal';input.value=x.geteilt?.[key]??value??'';
    fields[key]=input;
   }
   let strength,run,heart,local;
   if(x.modus!=='lauf'){
    strength=tick(form,'Kraft teilen');
    if(x.kraft)add(form,'p','Vorschlag aus deinen erfassten Sätzen in den ersten vier Stunden ab Treffbeginn. Bitte prüfen.');
    field('saetze','Sätze',x.kraft?.saetze,60);field('zielS','Mein Satzziel',null,60);
    field('uebungen','Übungen (optional)',x.kraft?.uebungen,60);field('kg','Höchstes Gewicht in kg (optional)',x.kraft?.kg,400,0.1);
   }
   if(x.modus!=='kraft'){
    run=tick(form,'Cardio teilen');
    try{local=JSON.parse(localStorage.getItem('fitinn-zeit-v1:'+uid+':run')||'[]').find(l=>l.day===x.zeit.slice(0,10)&&l.km>0&&l.s>0)}catch{}
    if(local)add(form,'p','Vorschlag vom Laufband am selben Tag. Gehört er zu dieser Runde?');
    field('km','Kilometer',local?.km,100,0.01);field('zielK','Mein Ziel in km',null,100,0.01);
    field('sek','Dauer in Minuten',null,1440,0.01);
    fields.sek.value=x.geteilt?.sek||local?.s?((x.geteilt?.sek||local.s)/60).toFixed(2):'';
    heart=tick(form,'Ø Puls zusätzlich mit anderen Pulsfreigaben teilen');field('puls','Ø Puls in bpm (optional)',null,250);
   }
   const preview=add(form,'p','');
   const submit=action(form,'Diese Werte freigeben',()=>load('teilen',{id:x.id,werte:values()}));
   function values(){
    const v={};
    for(const [key,input] of Object.entries(fields)){
     const active=['saetze','kg','uebungen','zielS'].includes(key)?strength?.checked:run?.checked&&(key!=='puls'||heart?.checked);
     input.parentElement.hidden=!active;
     if(!active)continue;
     if(input.value===''&&['kg','uebungen'].includes(key)&&!input.validity.badInput)continue;
     if(!input.value||!input.checkValidity())return null;
     v[key]=key==='sek'?Math.round(input.valueAsNumber*60):input.valueAsNumber;
    }
    return v.uebungen>v.saetze||!Object.keys(v).length?null:v;
   }
   form.oninput=()=>{
    if(heart){heart.parentElement.hidden=!run.checked;if(!run.checked)heart.checked=false}
    for(const [k,f] of Object.entries(fields))f.parentElement.hidden=!( ['saetze','kg','uebungen','zielS'].includes(k)?strength.checked:run.checked&&(k!=='puls'||heart.checked));
    const v=values();submit.disabled=!v;preview.textContent=v?'Vorschau · '+result(v):'Wähle die Werte aus und ergänze dein Ziel.';
   };
   form.oninput();
   if(x.geteilt)action(row,'Freigabe zurückziehen',()=>load('privat',{id:x.id})).className='fiQuiet';
  }
  const ordered=[...d.zeiten].sort((a,b)=>Number(b.id===ziel)-Number(a.id===ziel));
  if(ziel&&!ordered.some(x=>x.id===ziel))add(body,'p','Diese Einladung ist abgelaufen oder nicht mehr verfügbar.');
  for(const x of ordered){
   const row=add(body,'section','');row.dataset.round=x.id;
   const joined=event==='dabei'&&round===x.id&&x.dabei;
   const before=lastCrew.get(x.id);
   lastCrew.set(x.id,x.mitglieder.length);
   if(x.id===ziel){row.className='spInvited';add(row,'small','Deine Einladung')}
   add(row,'small',(x.alle?'Alle':'Privat')+' · '+modes[x.modus]);
   const when=add(row,'strong','');when.className='spWhen';
   add(when,'span',dayName(x.zeit.slice(0,10)));add(when,'b',x.zeit.slice(11));
   if(x.dabei&&!x.gestartet)add(when,'em',x.host?'Von dir':'Dabei');
   const crew=add(row,'div','');crew.className='spCrew';
   const stack=add(crew,'div','');
   for(const m of x.mitglieder.slice(0,4)){
    const card=add(stack,'details','');card.className='svBuddy';card.ontoggle=()=>{if(card.open)for(const other of stack.querySelectorAll('details[open]'))if(other!==card)other.open=false};
    const head=add(card,'summary','');head.setAttribute('aria-label','Rundenprofil von '+m.name);
    add(head,'span',m.name==='Du'?'Du':m.name.split(/\s+/).map(w=>w[0]).join('').slice(0,2));
    const content=add(card,'div','');add(content,'strong',m.name);
    let count=0;
    for(const [key,goal,label,i] of [['saetze','zielS','Kraft',4],['km','zielK','Cardio',2]]){
     if(!x.gestartet||x.modus==='team'||!(m.werte?.[goal]>0&&Number.isFinite(m.werte[key])))continue;
     const pct=Math.min(100,Math.floor(100*m.werte[key]/m.werte[goal]));
     if(pct===100){
      const icon=add(content,'i','');icon.setAttribute('aria-hidden','true');
      icon.style.backgroundImage="url('./partner/sport-patches.webp')";
      icon.style.backgroundPosition=(i%4*100/3)+'% '+(i>=4?100:0)+'%';
     }
     add(content,'small',label+' · '+pct+' % vom eigenen Ziel');count++;
    }
    if(!count)add(content,'small','Dabei · kein gemeinsames Ergebnis');
   }
   if(x.mitglieder.length>4)add(stack,'span','+'+(x.mitglieder.length-4));
   const names=add(crew,'div','');
   add(names,'b',x.mitglieder.length===1?'1 Zusage':x.mitglieder.length+' Zusagen');
   if(x.mitglieder.length>4){
    const members=add(names,'details','');add(members,'summary','Alle anzeigen');add(members,'p',x.mitglieder.map(m=>m.name).join(' · '));
   }else add(names,'span',x.mitglieder.map(m=>m.name).join(' · '));
   if(joined||before===undefined||x.mitglieder.length>before){
    [...stack.children].forEach((el,i)=>motion(el,[{opacity:0,transform:'translateX(-9px) scale(.75)'},{opacity:1,transform:'none'}],340,i*60));
   }
   if(joined||before!==undefined&&before<x.mitglieder.length){
    const status=add(row,'p',joined?'Du bist dabei. Bis um '+x.zeit.slice(11)+' Uhr!':(x.mitglieder.length-before)+' neue Zusage'+(x.mitglieder.length-before===1?'':'n'));
    status.className='spJoined';status.setAttribute('role','status');
    motion(status,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],350);
   }
   if(!x.dabei)add(row,'p','Mit deiner Zusage sehen die Eingeladenen deinen Kurznamen.');
   if(x.gestartet&&x.modus!=='team'){
    const scores=x.mitglieder.filter(m=>m.werte&&result(m.werte));
    for(const [key,goal,label] of [['saetze','zielS','Kraft'],['km','zielK','Cardio']]){
     const entries=scores.filter(m=>m.werte[goal]).map(m=>({name:m.name,value:m.werte[key],score:Math.min(100,Math.floor(100*m.werte[key]/m.werte[goal]))})).sort((a,b)=>b.score-a.score);
     if(!entries.length)continue;
     const changed=mission(row,entries,label,x);
     for(const e of entries){
      const bar=add(row,'div','');bar.className='spScore';
      if(changed)motion(bar,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],300,Math.min(5,entries.indexOf(e))*55);
      bar.style.setProperty('--score',e.score+'%');bar.dataset.sport=label;bar.classList.toggle('spReached',e.score===100);
      add(bar,'b',e.name);add(bar,'span',e.score+' %');
      const progress=add(bar,'progress','');progress.max=100;progress.value=e.score;progress.setAttribute('aria-label',label+' · '+e.name);
     }
    }
    if(scores.length){
     const rules=add(row,'details','');add(rules,'summary','Wie zählt die Runde?');
     add(rules,'p','Für Kraft zählen Sätze, für Cardio Kilometer. Jede Person vergleicht sich mit ihrem eigenen Ziel. Die Runde zeigt den Durchschnitt der geteilten Zielwerte je Disziplin. Bei 100 % ist Schluss. Gewicht, Tempo und Puls geben keine Extrapunkte.');
     const details=add(row,'details','');add(details,'summary','Messwerte ansehen');
     for(const m of scores)add(details,'p',m.name+' · '+result(m.werte,true));
    }
    share(row,x);
    if(x.dabei)row.insertAdjacentHTML('beforeend',globalThis.svSportRewards?.('pump',x)||'');
   }else if(x.modus!=='team')add(row,'p','Ab Trainingsbeginn kannst du dein Ergebnis teilen.');
   else if(x.dabei)add(row,'p',x.mitglieder.length>1?'Ihr seid verabredet. Ohne Punkte und Messwerte.':'Einladung steht. Hier siehst du die Zusagen.');
   if(x.dabei){const link=action(row,'Gruppenfeed →',()=>window.svSportFeed(uid,x.id));link.className='fiQuiet';window.svFeedBadge?.(link,uid,x.id)}
   const btn=action(row,x.host?'Treff absagen':x.dabei?'Gruppe verlassen':'Bin dabei',()=>{
    if(x.host&&btn.textContent==='Treff absagen'){btn.textContent='Für alle absagen?';return}
    load(x.dabei?'weg':'dabei',{id:x.id});
   });
   if(x.dabei)btn.className='fiQuiet';
  }
  if(d.frei_ab){
   add(body,'p','Deine nächste Einladung ist ab '+d.frei_ab+' Uhr möglich. Du kannst jederzeit bei anderen mitmachen.');
   return;
  }
  const create=add(body,'details','');create.open=!d.zeiten.length;
  create.draftKey=JSON.stringify(['plan',d.tag,d.jetzt.slice(0,14),Math.floor(Number(d.jetzt.slice(14,16))/15),d.spieler,d.zeiten.filter(x=>x.dabei&&x.gestartet).map(x=>[x.id,x.modus])]);
  const planTitle=add(create,'summary','Gruppe starten');
  const previous=d.zeiten.filter(x=>x.dabei&&x.gestartet&&Object.hasOwn(modes,x.modus));
  if(previous.length){
   const preset=select(create,'Trainingsart übernehmen',{'':'Neu planen',...Object.fromEntries(previous.map((x,i)=>['r'+i,dayName(x.zeit.slice(0,10))+' · '+x.zeit.slice(11)+' · '+modes[x.modus]]))});
   preset.onchange=()=>{
    const mode=preset.value?previous[Number(preset.value.slice(1))].modus:'team';
    kind.value=mode==='team'?'team':'challenge';
    sport.value=mode==='team'?'kraft':mode;
    audience.value='privat';search.value='';
    for(const [,c] of people)c.checked=false;
    update();
   };
  }
  if(d.zeiten.length)add(create,'p','Die Eingeladenen sehen deinen Kurznamen.');
  const pair=add(create,'div','');
  const day=select(pair,'Tag',Object.fromEntries(days.map(date=>[date,dayName(date)]))),time=select(pair,'Uhrzeit',{});
  const kind=select(create,'Modus',{team:'Zusammen trainieren',challenge:'Challenge Mode'});
  const explainer=add(create,'p','');explainer.className='spModeHint';
  const sport=select(create,'Vergleich',{kraft:'Kraft',lauf:'Cardio',mix:'Kraft & Cardio'});
  const audience=select(create,'Einladung',{privat:'Spieler auswählen',alle:'Alle im Fit-Inn'});
  const search=add(create,'input','');search.type='search';search.placeholder='Spieler suchen';search.setAttribute('aria-label','Spieler suchen');
  const list=add(create,'article','');
  const empty=add(create,'p','Kein Treffer. Prüfe den Namen oder suche nach Erste oder Zweite.');
  const selected=add(create,'div','');selected.className='spSelected';
  const people=d.spieler.map(p=>[p.id,tick(list,p.name+' · '+(p.team==='1'?'Erste':'Zweite'))]);
  const info=add(create,'p','');
  const filter=()=>{
   const q=search.value.trim().toLocaleLowerCase('de');
   for(const [,c] of people)c.parentElement.hidden=!c.parentElement.textContent.toLocaleLowerCase('de').includes(q);
   empty.hidden=list.hidden||people.some(([,c])=>!c.parentElement.hidden);
  };
  search.oninput=filter;
  const chosen=()=>people.filter(([,c])=>c.checked).map(([id])=>id);
  let confirmAll=false;
  const send=action(create,'Einladen',()=>{
   const all=audience.value==='alle';
   if(all&&!confirmAll){
    confirmAll=true;send.textContent='Jetzt alle einladen ('+people.length+')';
    info.textContent=dayName(day.value)+' um '+time.value+' Uhr im Fit-Inn. Alle sehen deinen Kurznamen.';
    return;
   }
   load('einladen',{zeit:day.value+'T'+time.value,modus:kind.value==='team'?'team':sport.value,alle:all,personen:all?[]:chosen()});
  });
  send.className="spSend";
  function update(){
   confirmAll=false;
   sport.parentElement.hidden=kind.value==='team';
   explainer.textContent=kind.value==='team'?'Einfach verabreden. Eure Trainingswerte bleiben privat.':'Jeder setzt sein eigenes Ziel. Freiwillig geteilte Ergebnisse füllen euren Teamring.';
   list.hidden=audience.value==='alle';
   search.hidden=list.hidden;filter();selected.replaceChildren();
   if(!list.hidden)for(const [,c] of people)if(c.checked){
    const name=c.parentElement.textContent;
    const chip=action(selected,name+' ×',()=>{c.checked=false;update();search.focus()});
    chip.setAttribute('aria-label',name+' entfernen');
   }
   const count=list.hidden?people.length:chosen().length;
   send.disabled=!count||!time.value;
   send.textContent=list.hidden?'Alle einladen ('+count+')':'Einladen ('+count+')';
   info.textContent=!people.length?'Aktuell ist niemand zum Einladen verfügbar.':!time.value?'Wähle einen anderen Tag.':'Eine Gruppe pro 24 Stunden. Wer schon eine Einladung bekommen hat, sieht weitere Termine hier, auch ohne neuen Push.';
  }
  function options(){
   time.replaceChildren();
   for(let i=0;i<96;i++){
    const t=String(Math.floor(i/4)).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0');
    if(day.value+'T'+t>d.jetzt)time.add(new Option(t,t));
   }
   if([...time.options].some(o=>o.value==='18:00'))time.value='18:00';
   update();
  }
  day.onchange=options;create.onchange=e=>{if(e.target!==search&&e.target!==day)update()};
  if(d.jetzt.slice(11)>='23:45')day.selectedIndex=1;
  options();
  if(planen){
   planen=false;create.open=true;
   requestAnimationFrame(()=>{if(valid()&&planTitle.isConnected){planTitle.scrollIntoView({block:'start'});planTitle.focus({preventScroll:true})}});
  }
 }
 let pending=false;
 async function load(p_aktion='lesen',p_daten={},quiet=false){
  if(pending||!valid())return;
  const current=epoch,refresh=(resume||quiet||retryRead)&&p_aktion==='lesen';
  resume=false;
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),10000);
  if(quiet)poll=ac;
  else{
   poll?.abort();poll=null;
   pending=true;body.inert=true;note.textContent='Wird geladen …';
  }
  const stale=()=>!valid()||current!==epoch||(quiet&&poll!==ac);
  try{
   const {data,error,status}=await sb.rpc('fitinn_treffpunkt',{p_konto:uid,p_aktion,p_daten}).abortSignal(ac.signal);
   if(stale())return;
   if(status===401||status===403)throw {code:'42501'};
   if(error||!data)throw error||Error('Keine Antwort');
   // Only the next selectable quarter-hour affects the planner.
   const slot=data.jetzt.slice(0,14)+Math.floor(Number(data.jetzt.slice(14,16))/15);
   const next=JSON.stringify([data.zeiten,data.spieler,data.frei_ab,data.tag,slot]);
   if(refresh&&next===snapshot){if(!quiet)note.textContent='';return}
   snapshot=next;
   if(meldung&&/^\d{1,20}$/.test(meldung)){
    const id=meldung;meldung=null;
    Promise.resolve().then(()=>valid()&&sb.rpc('meldungen_gelesen',{p_ids:[id]})).catch(()=>{});
   }
   if(p_aktion==='weg'&&ziel===p_daten.id)ziel=null;
   const drafts=new Map(offlineDrafts),focused=document.activeElement,scroll=box.scrollTop;
   offlineDrafts.clear();retryRead=false;
   if(refresh)for(const el of body.querySelectorAll('details'))if(el.draftKey)drafts.set(el.draftKey,el);
   draw(data,p_aktion,p_daten.id);
   if(refresh){
    for(const el of body.querySelectorAll('details')){
     const old=drafts.get(el.draftKey);
     if(old)el.replaceWith(old);
    }
    if(focused?.isConnected&&body.contains(focused))focused.focus({preventScroll:true});
    box.scrollTop=scroll;note.textContent='';return;
   }
   note.textContent=p_aktion==='lesen'?'':({weg:'Treff verlassen.',privat:'Freigabe zurückgezogen.',teilen:'Ergebnis geteilt.',einladen:'Gruppe erstellt.'})[p_aktion]||'Du bist dabei.';
   const focusRow=[...body.querySelectorAll('[data-round]')].find(el=>el.dataset.round===p_daten.id);
   box.scrollTop=focusRow&&focusRow!==body.querySelector('section')?Math.max(0,focusRow.offsetTop-8):0;
  }catch(e){
   if(stale())return;
   snapshot='';
   // Only retry reads. A timed-out invitation or result may already have been saved.
   retryRead=p_aktion==='lesen'&&(!e?.code||e.code==='AbortError'||e.code==='NETWORK_ERROR'||e.code==='PGRST003');
   if(retryRead){
    for(const el of body.querySelectorAll('details'))if(el.draftKey&&el.open){
     el.remove();offlineDrafts.set(el.draftKey,el);
    }
   }else offlineDrafts.clear();
   body.replaceChildren();
   if(e?.code==='42501')note.textContent='Der Treffpunkt ist für angemeldete Fit-Inn-Spieler der Ersten und Zweiten.';
   else{
    note.textContent=['Eine Einladung pro 24 Stunden','Treff entfallen','Zeit nicht verfügbar','Auswahl prüfen','Werte prüfen'].includes(e?.message)?e.message:'Stand unklar. Bitte lade die Treffs neu.';
    if(retryRead)note.textContent='Verbindung unterbrochen. Wir versuchen es automatisch erneut.';
    action(body,'Treffs neu laden',()=>load());
   }
  }finally{
   clearTimeout(timer);
   if(quiet){if(poll===ac)poll=null}
   else{
    pending=false;
    if(valid()&&resume){if(!document.hidden)void load()}
    else{body.inert=false;body.style.visibility=''}
   }
  }
 }
 await load();
}

function fwFotoImpuls(parent,uid,training={}){
 if(!parent||FW.demo||!uid||parent.querySelector('.spFotoImpuls'))return;
 const b=document.createElement('button');b.type='button';b.className='spFotoImpuls';
 b.textContent='Selfie im Fitness-Feed teilen →';
 b.onclick=()=>window.svSportFeed(uid,null,null,true);const foot=parent.querySelector('.fw-unten,[data-wish-label]');if(foot)foot.before(b);else parent.append(b);
 const plan=document.createElement('button');plan.type='button';plan.className='spNextSession';
 plan.textContent='Nächstes Treffen planen';
 plan.onclick=()=>{if(uid===SVU?.id&&!FW.demo&&parent.isConnected)void fwTreffpunkt(null,null,true)};
 b.before(plan);
 if(training.art!=='laufband')return;
 // Kein Training übertragen. Der Run Club verwaltet Anmeldung, Beleg und Pack selbst.
 const club=()=>document.querySelector('#p696entry');
 const entry=club();
 if(!entry||entry.dataset.owner!==uid||!entry.dataset.challenge||entry.dataset.los==='Zum Endstand')return;
 const challenge=entry.dataset.challenge,day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const date=training.tag||day();
 if(date!==day())return;
 const tip=document.createElement('details');tip.className='fwClubNext';
 tip.innerHTML='<summary>Run Club · Pack verdienen</summary><p></p><button type="button" class="spFotoImpuls"></button><small role="status"></small>';
 tip.querySelector('p').textContent='Fürs Laufband brauchst du einen Screenshot deiner Aufzeichnung.'+' Nur am Trainingstag während der Runde. Die Gruppe sieht dein Bild. Schneide private Angaben aus.';
 const go=tip.querySelector('button'),status=tip.lastElementChild;
 go.textContent=entry.dataset.los==='Jetzt mitlaufen'?'Zur Anmeldung →':'Training eintragen →';
 go.onclick=async()=>{
  const now=club(),launch=now?.querySelector('[data-go="los"]');
  const current=()=>tip.isConnected&&!window.__svbcOut&&!FW.demo&&uid===SVU?.id&&club()?.dataset.owner===uid&&club()?.dataset.challenge===challenge;
  if(!current()||go.disabled)return;
  if(date!==day()){status.textContent='Einträge sind nur am Trainingstag möglich.';return}
  if(!navigator.onLine||!launch||launch.disabled||now.dataset.los==='Zum Endstand'){
   status.textContent='Keine Verbindung zum Run Club. Versuche es heute noch einmal.';return;
  }
  go.disabled=true;status.textContent='';
  try{
   if(typeof P696==='undefined'||typeof P696.open!=='function'){launch.click();return}
   if(document.querySelector('dialog.p696[open]'))return;
   let manual=false;
   const cancel=e=>{if(e.target.closest?.('dialog.p696'))manual=true};
   document.addEventListener('pointerdown',cancel,true);document.addEventListener('keydown',cancel,true);
   try{await P696.open(challenge)}finally{
    document.removeEventListener('pointerdown',cancel,true);document.removeEventListener('keydown',cancel,true);
   }
   const dlg=document.querySelector('dialog.p696[open]');
   if(!dlg||manual||!current()||date!==day()||document.hidden||!navigator.onLine||dlg.querySelector('dialog[open]')||
     (typeof P696Tracker!=='undefined'&&P696Tracker.state()?.run))return;
   const add=dlg.querySelector('[data-spiel-start] button[data-spiel="eintragen"]');
   if(!add||add.disabled||!add.getClientRects().length)return;
   add.click();
   const form=dlg.querySelector('dialog[open][aria-label="Einheit eintragen"] form');
   if(!form||!current())return;
   const belt=form.querySelector('input[name="laufband"]');if(belt&&!belt.checked)belt.click();
  }catch{status.textContent='Run Club konnte nicht geöffnet werden. Versuche es erneut.'}
  finally{setTimeout(()=>{go.disabled=false},900)}
 };
 b.after(tip);
}
// Ein lokaler Lesestand je Konto und Gruppe. Im Pump Club zusätzlich geräteübergreifend.
(function(){
 const feeds=new Map(),bound=new WeakMap();
 const key=(uid,raum,lauf)=>'sv_feed_1:'+uid+':'+(lauf?'run:'+lauf:raum?'gruppe:'+raum:'fit');
 const current=uid=>uid&&SVU?.id===uid&&!window.__svbcOut&&!FW.demo;
 function get(uid,raum,lauf){
  const k=key(uid,raum,lauf);
  if(!feeds.has(k)){
   let seen={};
   try{
    const old=JSON.parse(localStorage.getItem(k)||'{}');
    seen=Object.fromEntries(Object.entries(old).filter(([id,time])=>/^[a-f0-9-]{36}$/i.test(id)&&Number.isFinite(time)&&time>Date.now()-30*86400000));
   }catch{}
   const pending=!raum&&!lauf?new Set(Object.keys(seen)):null;
   feeds.set(k,{k,uid,raum,lauf,seen,pending,nodes:new Set(),ids:[],last:-Infinity});
  }
  return feeds.get(k);
 }
 function draw(f){
  const n=f.ids.filter(id=>!f.seen[id]).length;
  for(const node of f.nodes){
   if(bound.get(node)!==f||!node.isConnected){f.nodes.delete(node);continue}
   let pill=node.querySelector('.sv-feed-count');
   if(!current(f.uid)||!n){pill?.remove();continue}
   if(!pill){pill=document.createElement('em');pill.className='sv-feed-count';node.append(pill)}
   const value=String(n);
   if(pill.textContent!==value)pill.textContent=value;
   pill.setAttribute('aria-label',n===1?'1 neuer Beitrag im Feed':value+' neue Beiträge im Feed');
  }
 }
 function schedule(f){
  if(!f.pending?.size||f.timer||f.busy)return;
  f.timer=setTimeout(()=>{f.timer=null;void refresh(f,true)},300);
 }
 async function refresh(f,flush=false){
  if(!current(f.uid)||f.busy||feeds.get(f.k)!==f)return;
  if(flush?!f.pending?.size:document.hidden||performance.now()-f.last<60000)return;
  f.busy=true;f.last=performance.now();
  let synced=false;
  try{
   if(f.pending){
    const batch=[...f.pending].slice(0,100);
    try{
     const {data,error}=await fwSb().rpc('pump_lesestand',{p_konto:f.uid,p_gesehen:batch});
     if(!current(f.uid))return;
     if(!error&&Array.isArray(data?.neu)&&Array.isArray(data?.gesehen)){
      for(const id of batch)f.pending.delete(id);
      for(const id of data.gesehen){f.seen[id]??=Date.now();f.pending.delete(id)}
      f.ids=data.neu;
      synced=true;
      return;
     }
     if(error?.code==='42501'){f.ids=[];return}
    }catch{if(!current(f.uid))return}
    if(flush)return;
   }
   const {data,error}=await fwSb().rpc('sportfeed_index',{p_konto:f.uid,p_raum:f.raum,p_lauf:f.lauf});
   f.ids=!error&&Array.isArray(data)&&current(f.uid)?data:[];
  }catch{f.ids=[]}finally{f.busy=false;draw(f);if(synced)schedule(f)}
 }
 window.svFeedBadge=(node,uid,raum=null,lauf=null)=>{
  if(!node)return;
  const prev=bound.get(node);
  if(!current(uid)){prev?.nodes.delete(node);bound.delete(node);node.querySelector('.sv-feed-count')?.remove();return}
  const f=get(uid,raum,lauf);
  if(prev!==f){prev?.nodes.delete(node);bound.set(node,f)}
  f.nodes.add(node);
  if(!node.isConnected){queueMicrotask(()=>{if(node.isConnected&&bound.get(node)===f){draw(f);void refresh(f)}});return}
  draw(f);void refresh(f);
 };
 window.svFeedSeen=(uid,raum,lauf,id)=>{
  if(!current(uid)||!/^[a-f0-9-]{36}$/i.test(id))return;
  const f=get(uid,raum,lauf);
  if(f.seen[id])return;
  f.seen[id]=Date.now();
  f.pending?.add(id);schedule(f);
  try{localStorage.setItem(f.k,JSON.stringify(f.seen))}catch{}
  draw(f);
 };
 function sync(){
  for(const f of feeds.values()){
   draw(f);
   if(!current(f.uid)||!f.nodes.size){if(!f.busy&&!f.timer)feeds.delete(f.k);continue}
   if([...f.nodes].some(n=>n.getClientRects().length))void refresh(f);
  }
 }
 setInterval(sync,65000);document.addEventListener('visibilitychange',sync);
})();
window.svSportFeed=async function(uid,raum=null,lauf=null,teilen=false){
 const sb=fwSb();
 if(!sb||!uid||uid!==SVU?.id||FW.demo||document.querySelector('#sportFeed'))return;
 const box=document.createElement('dialog');box.id='sportFeed';
 const pump=!lauf&&!raum&&!teilen;
 const title=lauf?'Teamfeed':pump?'Feed':'Fitness-Feed';box.setAttribute('aria-label',title);
 box.innerHTML=`<header><div><small></small><h2>${title}</h2></div><button aria-label="Schließen">×</button></header>
 <main><select aria-label="Wer sieht deinen Beitrag?" hidden></select>
 <textarea maxlength="280" placeholder="Was hast du heute gemacht?" aria-label="Dein Beitrag"></textarea>
 <img hidden alt="Dein Foto"><input hidden type="file" accept="image/*">
 <div><button>Foto wählen</button><button>Posten</button></div><small></small><label class="spJubelOpt"><input type="checkbox"> Push bei Applaus für diesen Beitrag</label></main>
 <p role="status"></p><button class="feedReload">Aktualisieren</button><section></section>`;
 document.body.append(box);box.showModal();
 const $=s=>box.querySelector(s),text=$('textarea'),pic=$('img'),file=$('input'),note=$('p'),list=$('section'),scope=$('select');
 const [close,choose,post]=box.querySelectorAll('button');
 let write;
 if(pump){
  const reload=$('.feedReload');
  reload.setAttribute('aria-label','Feed aktualisieren');
  reload.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="21" height="21" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6h-6M20 11a8 8 0 1 0-1.6 6"/></svg>';
  close.before(reload);
  box.classList.add('pump-feed');
  const composer=$('main');
  composer.before(scope);composer.id='pumpWriter';composer.hidden=true;
  write=document.createElement('button');write.type='button';write.textContent='＋';
  write.setAttribute('aria-controls',composer.id);
  write.setAttribute('aria-label','Beitrag erstellen');write.setAttribute('aria-expanded','false');
  close.before(write);
  write.onclick=()=>{
   if(!ok())return;
   composer.hidden=!composer.hidden;
   write.setAttribute('aria-expanded',String(!composer.hidden));
   write.setAttribute('aria-label',composer.hidden?'Beitrag erstellen':'Entwurf einklappen');
   write.textContent=composer.hidden?'＋':'−';box.scrollTop=0;
   if(!composer.hidden&&!text.disabled)text.focus({preventScroll:true});
  };
 }
 const ok=()=>box.open&&uid===SVU?.id&&!window.__svbcOut&&!FW.demo;
 const guard=setInterval(()=>{if(!ok())box.close()},500);
 const viewing=new Map();
 function visible(el){
  if(!ok()||document.hidden||!el.isConnected||!el.getClientRects().length)return false;
  const r=el.getBoundingClientRect(),b=box.getBoundingClientRect();
  const top=Math.max(0,b.top,r.top),bottom=Math.min(innerHeight,b.bottom,r.bottom);
  return bottom-top>=Math.min(r.height,innerHeight,b.height)*.5&&el.contains(document.elementFromPoint(r.left+r.width/2,(top+bottom)/2));
 }
 const resetViewing=()=>viewing.clear();
 document.addEventListener('visibilitychange',resetViewing);
 const readTimer=setInterval(()=>{
  if(!ok()||document.hidden||(pump&&!$('main').hidden)){viewing.clear();return}
  for(const el of list.querySelectorAll('article[data-feed-post]')){
   if(!visible(el)){viewing.delete(el);continue}
   if(!viewing.has(el))viewing.set(el,performance.now());
   else if(performance.now()-viewing.get(el)>=900){
    window.svFeedSeen?.(uid,raum,lauf,el.dataset.feedPost);delete el.dataset.feedPost;viewing.delete(el);
   }
  }
 },300);
 box.addEventListener('close',()=>{clearInterval(readTimer);document.removeEventListener('visibilitychange',resetViewing);viewing.clear()},{once:true});
 box.onclose=()=>{clearInterval(guard);box.remove()};close.onclick=()=>box.close();
 let busy=false,photo='',ready=false,photoOK=false;
 function lock(v){
  for(const control of list.querySelectorAll('button'))control.disabled=v;
  busy=v;$('.feedReload').disabled=v;scope.disabled=v;choose.disabled=v||!ready||(!photoOK&&!photo);
  post.disabled=v||!ready||!!photo&&!photoOK||!(photo||text.value.trim());text.disabled=v;
 }
 text.oninput=()=>lock(false);
 function reset(){photo='';pic.hidden=true;pic.removeAttribute('src');file.value='';choose.textContent='Foto wählen'}
 choose.onclick=()=>{if(photo){reset();lock(false)}else file.click()};
 file.onchange=async()=>{
  const f=file.files[0];if(!f||busy)return;
  lock(true);note.textContent='Foto vorbereiten …';
  const url=URL.createObjectURL(f);
  try{
   if(f.size>25000000)throw Error();
   const img=new Image();img.src=url;await img.decode();
   const c=document.createElement('canvas');
   for(const max of [1200,960,760,560,400]){
    const scale=Math.min(1,max/Math.max(img.width,img.height));
    c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const src=c.toDataURL('image/jpeg',.84);
    if(src.length<135000&&src.startsWith('data:image/jpeg;')){photo=src;break}
   }
   if(!photo)throw Error();
   pic.src=photo;pic.hidden=false;choose.textContent='Foto entfernen';note.textContent='Nur mit Zustimmung aller im Bild posten. Achte auf fremde Partnerlogos.';
  }catch{reset();note.textContent='Bitte ein kleineres Foto als JPG oder PNG auswählen.'}
  finally{URL.revokeObjectURL(url);lock(false)}
 };
 function applauseList(ctrl,row){
  const bar=ctrl.closest('.pump-actions');
  if(!bar)return;
  bar.querySelector('.pump-count')?.remove();
  bar.nextElementSibling?.matches('.pump-names')&&bar.nextElementSibling.remove();
  const names=row?.jubelnamen;
  if(!Array.isArray(names)||!names.length||names.length!==row.jubel)return;
  const count=document.createElement('button'),people=document.createElement('ul');
  count.type='button';count.className='pump-count';count.textContent=String(names.length);
  count.setAttribute('aria-label','Reaktionen anzeigen, '+names.length);
  count.setAttribute('aria-expanded','false');
  people.className='pump-names';people.hidden=true;people.setAttribute('aria-label','Angefeuert von');
  for(const [index,name] of names.entries()){
   const li=document.createElement('li');li.textContent=name;
   if(row.jubelemojis?.[index])li.dataset.icon=row.jubelemojis[index];
   people.append(li);
  }
  count.onclick=()=>{
   if(!ok())return;
   people.hidden=!people.hidden;count.setAttribute('aria-expanded',String(!people.hidden));
  };
  ctrl.after(count);bar.after(people);
 }
 function render(rows,cursor){
  if(!cursor){viewing.clear();list.replaceChildren()}else list.querySelector('.spOlder')?.remove();
  for(const r of rows){
   const item=document.createElement('article');
   if(!r.meins&&r.id)item.dataset.feedPost=r.id;
   const add=(tag,s)=>{const a=document.createElement(tag);a.textContent=s;item.append(a);return a};
   add('b',r.meins?'Du':r.name);add('time',new Date(r.am).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
   if(r.inhalt)add('p',r.inhalt);
   if(r.bild?.startsWith('data:image/jpeg;base64,')){const im=add('img','');im.alt='Trainingsfoto';im.loading='lazy';im.src=r.bild}
   if(r.meins||(!pump&&r.applaudiert)){
    add('small',(r.applaudiert?'Angefeuert · ':'')+(r.jubel||0)+' × Applaus');
   }else{
    const cheer=add('button','Anfeuern · '+(r.jubel||0));cheer.className='spJubel';cheer.onclick=()=>load('jubel',{id:r.id},cheer,cursor);
   }
   if(r.meins){const del=add('button','Löschen');del.onclick=()=>{if(del.textContent==='Löschen'){del.textContent='Wirklich löschen?';return}load('weg',{id:r.id})}}
   if(pump){
    const who=document.createElement('div'),avatar=document.createElement('span');
    who.className='pump-author';avatar.setAttribute('aria-hidden','true');
    avatar.textContent=(r.meins?'Du':r.name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
    who.append(avatar,item.querySelector('b'),item.querySelector('time'));item.prepend(who);
    const photo=item.querySelector('img');if(photo)who.after(photo);
    const applause=item.querySelector('small'),cheer=item.querySelector('.spJubel');
    if(applause){
     applause.className='spJubel';applause.dataset.count=String(r.jubel||0);
     if(r.applaudiert)applause.classList.add('pump-cheered');
    }
    if(cheer){
     cheer.dataset.count=String(r.jubel||0);cheer.setAttribute('aria-label','Anfeuern · '+cheer.dataset.count);
     cheer.dataset.pumpReaction='';
     cheer.dataset.mine=r.mein_jubel||(r.applaudiert?'👍':'');
     cheer.setAttribute('aria-haspopup','dialog');
     cheer.setAttribute('aria-pressed',String(!!r.applaudiert));
     cheer.setAttribute('aria-label','Anfeuern, halten für Emojis');
     cheer.onclick=()=>{
      const emoji=typeof P696Gemeinsam!=='undefined'&&P696Gemeinsam.takeReaction(cheer)||'👍';
      if(emoji!==cheer.dataset.mine)load('jubel',{id:r.id,emoji},cheer,cursor);
     };
     if(photo)photo.ondblclick=()=>{if(ok()&&!busy&&!cheer.dataset.mine)cheer.click()};
    }
    const bar=document.createElement('div');bar.className='pump-actions';
    for(const ctrl of item.querySelectorAll('button,small'))bar.append(ctrl);
    if(r.meins){
     const del=bar.querySelector('button'),menu=document.createElement('details'),more=document.createElement('summary');
     more.setAttribute('aria-label','Beitragsoptionen');more.textContent='•••';
     menu.className='pump-options';menu.append(more,del);bar.append(menu);
     menu.ontoggle=()=>{if(!menu.open)del.textContent='Löschen'};
    }
    item.append(bar);applauseList(applause||cheer,r);
   }
   list.append(item);
  }
  if(rows.length===12){
   const older=document.createElement('button');older.className='spOlder';older.textContent='Ältere Beiträge';
   older.onclick=()=>load('lesen',{vor:rows.at(-1).am,id:rows.at(-1).id});list.append(older);
  }
  if(!cursor&&!rows.length){
   if(pump){
    const first=document.createElement('button');first.type='button';first.className='pump-first';
    first.innerHTML='<span>Noch keine Beiträge</span><strong>Wie lief dein Training?</strong><span>Beitrag erstellen →</span>';
    first.onclick=()=>{if(ok()&&!busy){if($('main').hidden)write.click();text.focus()}};
    list.append(first);
   }else list.textContent='Noch keine Beiträge. Wie lief dein Training?';
  }
 }
 async function load(action='lesen',payload={},reaction=null,cursor=null){
  if(!ok()||busy)return;
  if(pump&&action==='lesen'&&!payload.vor&&!list.children.length){
   list.setAttribute('aria-busy','true');note.textContent='Beiträge werden geladen …';
  }
  if(reaction)reaction.setAttribute('aria-busy','true');
  lock(true);if(!list.hasAttribute('aria-busy'))note.textContent=action==='post'?'Wird gepostet …':'';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  const rpc=(a,data=payload)=>{const task=sb.rpc('fitness_feed',{p_konto:uid,p_raum:raum,p_lauf:lauf,p_aktion:a,p_daten:data});
   return task.abortSignal?task.abortSignal(controller.signal):task;
  };
  try{
   let res=await rpc(action);
   if(!ok())return;
   if(res.error)throw res.error;
   if(action==='weg')res=await rpc('lesen',{});
   if(!ok()||res.error||!Array.isArray(res.data?.posts))throw Error();
   if(list.hasAttribute('aria-busy'))note.textContent='';
   ready=true;photoOK=res.data.foto_erlaubt!==false;caption();
   if(action==='jubel'&&reaction&&list.contains(reaction)){
    // Die Antwort enthält nur die zwölf neuesten Beiträge. Ältere Seiten behalten.
    const matches=row=>row.id===payload.id&&row.applaudiert;
    let confirmed=res.data.posts.find(matches);
    if(!confirmed&&cursor){
     // Nur die ursprünglich geladene Seite nachlesen, nie den Schreibaufruf wiederholen.
     let page;
     try{page=await rpc('lesen',cursor)}catch(error){page={error}}
     if(!ok()||!list.contains(reaction))return;
     if(page.error?.code==='42501'||page.error?.message==='Beitrag nicht verfügbar')throw page.error;
     confirmed=page.data?.posts?.find(matches);
     if(!confirmed)note.textContent='Reaktion gespeichert. Anzahl beim Aktualisieren prüfen.';
    }
    if(pump){
     const n=confirmed?.jubel;
     reaction.dataset.count=Number.isSafeInteger(n)?String(n):'';
     reaction.dataset.mine=confirmed?.mein_jubel||payload.emoji;
     reaction.setAttribute('aria-pressed','true');
     applauseList(reaction,confirmed);
    }else{
     reaction.onclick=null;
     reaction.setAttribute('aria-disabled','true');
    }
    reaction.setAttribute('aria-live','polite');
    reaction.textContent='Angefeuert'+(Number.isSafeInteger(confirmed?.jubel)?' · '+confirmed.jubel:'');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     reaction.animate?.([{transform:'scale(.96)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});
   }else render(res.data.posts,action==='lesen'&&payload.vor?{vor:payload.vor,id:payload.id}:null);
   if(action==='post'){reset();$('.spJubelOpt input').checked=false;text.value='';note.textContent='Gepostet';box.scrollTop=0;if(write&&!$('main').hidden)write.click()}
  }catch(err){
   if(!ok())return;
   if(action==='lesen'&&payload.vor&&(err?.name==='AbortError'||err?.message==='Failed to fetch'||err?.status===0||navigator.onLine===false)&&err?.code!=='42501'&&err?.message!=='Beitrag nicht verfügbar'){
    const older=list.querySelector('.spOlder');if(older)older.textContent='Ältere Beiträge erneut laden';
    return;
   }
   if(action==='lesen'||err?.code==='42501'||err?.message==='Beitrag nicht verfügbar'){
    ready=false;viewing.clear();list.replaceChildren();
   }else if(reaction&&list.contains(reaction)){
    if(pump)reaction.setAttribute('aria-label','Erneut anfeuern');
    reaction.textContent='Erneut anfeuern';
   }
   note.textContent=err?.message==='Beitrag nicht verfügbar'?'Dieser Beitrag ist nicht mehr verfügbar. Bitte aktualisieren.':err?.message==='Pause'?'Bitte warte einen Moment. Bis zu 15 Beiträge am Tag sind möglich.':
    err?.code==='42501'?(lauf?'Aktiviere die Teamfreigabe in der Laufchallenge.':'Diese Runde ist nicht mehr verfügbar.'):
    'Feed konnte nicht geladen werden. Bitte aktualisieren.';
  }
  finally{list.removeAttribute('aria-busy');reaction?.removeAttribute('aria-busy');clearTimeout(timeout);lock(false)}
 }
 $('.feedReload').onclick=()=>load('lesen');
 post.onclick=()=>load('post',{text:text.value.trim(),bild:photo||null,push:$('.spJubelOpt input').checked});
 function caption(){
  $('header small').textContent=lauf?'Laufchallenge':raum?'Nur deine Runde':pump?'696 Pump Club':'Fit-Inn';
  post.textContent=lauf?'Posten':raum?'In Runde posten':'Für alle posten';
  $('main small').textContent=(lauf?'Für Erwachsene mit Teamfreigabe.'+(ready&&!photoOK?' Für Bilder aktiviere die Fotofreigabe in der Laufchallenge.':''):raum?'Nur für Zusagen dieser Runde bis 24 Stunden nach Start.':'Für alle erwachsenen Fit-Inn-Mitglieder.')+' Mit deinem Kurznamen.'+(!raum?' 30 Tage sichtbar.':'');
 }
 const presence=document.createElement('aside');list.before(presence);
 const showHere=()=>window.svGeradeHier?.(presence,uid,lauf?'lauffeed':raum?'gruppe':'fitfeed',lauf||raum);
 caption();lock(true);
 if(!lauf&&!raum){
  $('.feedReload').hidden=!pump;scope.add(new Option('Alle im Fit-Inn',''));
  const retry=document.createElement('button');retry.type='button';retry.hidden=true;
  retry.className='pump-round-retry';retry.textContent='Trainingsrunden erneut laden';scope.after(retry);
  async function groups(){
  retry.hidden=true;
  try{
   let timeout;
   const {data,error}=await Promise.race([sb.rpc('fitinn_treffpunkt',{p_konto:uid,p_aktion:'lesen',p_daten:{}}),
    new Promise((_,reject)=>{timeout=setTimeout(reject,9000)})]).finally(()=>clearTimeout(timeout));
   if(error||!ok())throw Error();
   const options=[];
   for(const x of data.zeiten.filter(x=>x.dabei&&x.gestartet).sort((a,b)=>b.zeit.localeCompare(a.zeit))){
    const names=x.mitglieder.filter(m=>m.name!=='Du').map(m=>m.name);
    const label=names.slice(0,2).join(', ')+(names.length>2?' +'+(names.length-2):'');
    options.push(new Option(x.zeit.slice(8,10)+'.'+x.zeit.slice(5,7)+'. · '+x.zeit.slice(11)+' Uhr · '+(label||'Deine Runde'),x.id));
   }
   for(const option of options)scope.add(option);
   if(scope.length>1){scope.hidden=false;scope.selectedIndex=teilen?1:0;raum=scope.value||null;caption()}
  }catch{if(ok())retry.hidden=false;return false}
  $('.feedReload').hidden=false;
  scope.onchange=()=>{
   const next=scope.value||null;
   if(!ok()||next===raum)return;
   // Auch beim Teilen nach dem Training darf kein Gruppenentwurf das Publikum wechseln.
   reset();text.value='';$('.spJubelOpt input').checked=false;
   raum=next;ready=false;list.replaceChildren();caption();showHere();load();
  };
  return true;
  }
  retry.onclick=async()=>{if(await groups()&&ok()&&!pump){showHere();lock(false);await load()}};
  if(pump){
   showHere();lock(false);await Promise.all([load(),groups()]);return;
  }
  if(!await groups()||!ok())return;
 }
 showHere();lock(false);await load();
};

(function(){var s=document.createElement('style');s.textContent="#fwHub{position:fixed;inset:0;z-index:55;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-b{max-width:520px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 28px);display:flex;flex-direction:column;gap:12px}\n#fwHub h2{margin:0;font-size:28px;line-height:1.1;color:var(--fw-fg,#f6f6f2)}#fwHub h3{margin:0 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub p{margin:0;line-height:1.45;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-kopf2{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:var(--fw-fg2,#c8d2e4);min-height:36px}\n#fwHub .fw-x{background:none;border:0;color:var(--fw-fg2,#c8d2e4);font:inherit;padding:8px 0;cursor:pointer}\n#fwHub .fw-auge{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub .fw-bahn{height:4px;border-radius:2px;background:var(--fw-li,rgba(255,255,255,.14));overflow:hidden}#fwHub .fw-bahn i{display:block;height:100%;background:var(--fw-or,#ff8731)}\n#fwHub .fw-fig{width:100%;aspect-ratio:4/3;max-height:34vh;border-radius:18px;overflow:hidden;background:transparent;border:0;padding:0;cursor:zoom-in}#fwHub .fw-fig[hidden]{display:none}\n#fwHub .fw-fig img,#fwHub .fw-fig video{width:100%;height:100%;object-fit:contain;display:block}\n#fwHub .fw-tipp{font-size:15px}#fwHub .fw-empf{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-ein{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}\n#fwHub .fw-zahl{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:16px;padding:10px;min-width:0}\n#fwHub .fw-zahl span{display:block;font-size:12px;color:var(--fw-fg2,#c8d2e4);margin-bottom:6px}\n#fwHub .fw-zahl div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n#fwHub .fw-zahl b{font-size:30px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-zahl button{width:44px;height:44px;border-radius:50%;border:1px solid var(--fw-li2,rgba(255,255,255,.22));background:none;color:var(--fw-fg,#f6f6f2);font-size:24px;line-height:1;cursor:pointer}\n#fwHub .fw-zahl button:active{transform:scale(.94)}\n#fwHub .fw-unten{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:8px}\n#fwHub#fwHub .btn{width:100%;min-height:52px;font-size:17px;border-radius:14px;box-shadow:none!important}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-or,#ff8731)!important;color:var(--fw-auf,#041127)!important;border-color:transparent!important}\n#fwHub#fwHub .btn.ghost{background:transparent!important;color:var(--fw-fg,#f6f6f2)!important;border:1px solid var(--fw-li2,rgba(255,255,255,.22))!important}\n#fwHub .fw-liste span:has(.fw-planbild:not([hidden])){align-items:center}\n#fwHub .fw-liste button.fw-planbild:not([hidden]){display:flex;align-items:center;gap:8px;min-height:54px;min-width:0;flex:1;background:none;border:0;text-align:left;color:inherit;font:inherit;padding:0}\n#fwHub .fw-planbild img{width:clamp(48px,16vw,84px);height:54px;object-fit:contain;flex:none}\n#fwHub .fw-planbild b{overflow-wrap:anywhere;line-height:1.26}\n#fwHub .fw-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n#fwHub .fw-liste li{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}\n#fwHub .fw-liste span{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#fwHub .fw-liste b{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-liste em{font-style:normal;font-size:13px;color:var(--fw-fg2,#c8d2e4);white-space:nowrap}#fwHub .fw-liste span.ok em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-ring{position:relative;width:min(62vw,240px);aspect-ratio:1;margin:8px auto}\n#fwHub .fw-ring svg{width:100%;height:100%;transform:rotate(-90deg)}#fwHub .fw-ring circle{fill:none;stroke-width:8}\n#fwHub .fw-r0{stroke:var(--fw-li,rgba(255,255,255,.14))}#fwHub .fw-r1{stroke:var(--fw-or,#ff8731);stroke-linecap:round;transition:stroke-dashoffset 1s linear}\n#fwHub .fw-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-pausenwahl:not([hidden]){display:flex;align-items:center;text-align:left;gap:12px;min-height:48px;font-size:15px;line-height:1.4;padding:6px 0;cursor:pointer;text-wrap:pretty}\n#fwHub .fw-pausenwahl[hidden]{display:none}\n#fwHub .fw-pausenwahl input{flex:none;width:23px;height:23px;accent-color:var(--fw-mint);margin:0}\n#fwHub .fw-pauseb{text-align:center}#fwHub .fw-pauseb .fw-kopf2{text-align:left}\n#fwHub .fw-rekord{font-weight:700;color:var(--fw-or,#ff8731);font-size:18px}\n#fwHub .fw-puls{display:inline-flex;align-items:center;gap:6px;font-size:13px}#fwHub .fw-puls b{font-size:18px;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-b .fw-kopf2>span.fw-puls{flex:none;flex-wrap:nowrap;white-space:nowrap;gap:4px}\n#fwHub .fw-puls svg{display:none;width:20px;height:20px;fill:none;stroke:#ff997d;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}\n#fwHub .fw-puls[data-source=watch] .fw-source-watch,#fwHub .fw-puls[data-source=sensor] .fw-source-sensor{display:block}\n\n#fwHub .fw-rpe{display:flex;flex-direction:column;gap:10px}#fwHub .fw-rpe span{display:flex;justify-content:space-between;gap:10px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rpe b{color:var(--fw-fg,#f6f6f2)}#fwHub .fw-rpe input{width:100%;accent-color:#ff8731;height:36px}\n#fwHub .fw-pkt{text-align:center;padding:10px 0}#fwHub .fw-pkt b{display:block;font-size:88px;line-height:1;color:var(--fw-or,#ff8731);font-variant-numeric:tabular-nums}\n#fwHub .fw-pkt span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n#fwHub .fw-drei div{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 4px;text-align:center}\n#fwHub .fw-drei b{display:block;font-size:24px;color:var(--fw-fg,#f6f6f2)}#fwHub .fw-drei span{font-size:12px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-cool{border-left:3px solid var(--fw-bl,#2f8bef);padding:4px 0 4px 12px}#fwHub .fw-cool b{color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-spitzen{margin-top:8px}#fwHub .fw-rang,#fwHub .fw-top{list-style:none;margin:0 0 10px;padding:0}\n#fwHub .fw-rang li,#fwHub .fw-top li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--fw-li,rgba(255,255,255,.14));color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rang li span,#fwHub .fw-top li span{flex:1;min-width:0}#fwHub .fw-rang b,#fwHub .fw-top b{color:var(--fw-fg,#f6f6f2);white-space:nowrap}\n#fwHub .fw-top em{font-style:normal;font-size:13px;min-width:64px;text-align:right}#fwHub li.ich span,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-link{background:none;border:0;padding:6px 0;color:var(--fw-fg2,#c8d2e4);text-decoration:underline;font:inherit;font-size:13px;cursor:pointer}\n#fwHub .fw-jetzt{animation:fwJetzt 1.2s ease-in-out infinite}@keyframes fwJetzt{50%{transform:scale(1.03)}}\n@media (prefers-reduced-motion:reduce){#fwHub .fw-jetzt{animation:none}#fwHub .fw-r1{transition:none}}\n#fwHub .fw-puls[hidden]{display:none}\n#fwHub{--fw-floor:#071323;--fw-mint:#93efca;background:var(--fw-floor);font-variant-numeric:tabular-nums}\n#fwHub .fw-b{padding-inline:clamp(16px,5vw,28px)}\n#fwHub h2{font:800 clamp(33px,8.5vw,46px)/1.02 Heim,system-ui;letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:balance}\n#fwHub .fw-kopf2{min-height:46px}\n#fwHub .fw-x,#fwHub .fw-link{min-height:44px}\n#fwHub .fw-bahn i{background:var(--fw-mint)}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-family:Heim,system-ui;font-weight:800;letter-spacing:-.015em}\n#fwHub .fw-r1{stroke:var(--fw-mint)}\n#fwHub .fw-rang li.ich,#fwHub .fw-top li.ich,#fwHub li.ich b,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-top li,#fwHub .fw-rang li{padding-block:12px;overflow-wrap:anywhere}\n#fwHub .fw-unten .btn{min-height:50px;border-radius:14px!important}\n#fwHub .fw-liste li{padding-block:13px}\n#fwHub .fw-empf{padding:0}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-rekord{animation:fwBest .4s ease-out both}@keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}\n\n#fwHub h2{font:650 clamp(25px,6.8vw,32px)/1.13 InterV,system-ui;letter-spacing:-.035em;text-wrap:balance}\n#fwHub .fw-paar,#fwHub .fw-origin{font-size:14px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-empf p{font-weight:500;color:var(--fw-fg,#f6f6f2);text-wrap:pretty}\n#fwHub #fwVorschlag,#fwHub .fw-guide summary{display:flex;align-items:center;min-height:44px;border:0;background:none;color:var(--fw-mint);cursor:pointer;padding:0;text-align:left;font:600 15px/1.35 InterV,system-ui}\n#fwHub .fw-guide summary::before{content:'+';font-size:20px;margin-right:10px}\n#fwHub .fw-guide[open] summary::before{content:'−'}\n#fwHub .fw-guide li{line-height:1.55;margin-bottom:6px}\n#fwHub .fw-guide p{margin:8px 0}\n#fwHub .fw-ein{grid-template-columns:1fr;gap:8px}\n#fwHub .fw-zahl{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n#fwHub .fw-zahl span{margin:0;font-size:14px}\n#fwHub .fw-zahl b{min-width:66px;font-weight:550;font-size:26px;text-align:center}\n#fwHub .fw-zahl button{width:48px;height:48px;background:var(--fw-btn,#223653);border:none;flex:none}\n#fwHub .fw-zahl,#fwHub .fw-liste li,#fwHub .fw-drei div{background:var(--fw-sheet,#12243b);border:0;border-radius:14px}\n#fwHub#fwHub .btn{box-shadow:none!important;border:none!important;min-height:46px}\n#fwHub#fwHub .btn.ghost{background:var(--fw-sheet,#12243b)!important}\n#fwHub .fw-b button,#fwHub .fw-b input{min-height:44px}\n#fwHub .fw-b input{font-size:16px}\n#fwHub .fw-b p,#fwHub .fw-b li{text-wrap:pretty}\n#fwHub .fw-b .fw-kopf2{font-size:14px}\n#fwHub .fw-b .fw-liste b{font-weight:550}\n#fwHub .fw-top li.ich em,#fwHub .fw-rang li.ich b{color:var(--fw-or,#ff8731)}\n#fwHub .fi-msg:empty{display:none}\n@media(max-width:365px){#fwHub .fw-zahl div{width:100%}}\n@media(prefers-reduced-motion:reduce){#fwHub *{animation:none!important;transition:none!important}}\n\n#fwHub#fwHub .fw-b .fw-unten button.btn{border:0!important;box-shadow:none!important;font-weight:600!important;font-size:16px!important;min-height:50px!important}\n#fwHub .fw-satzb .fw-empf p{font-weight:450!important}\n#fwHub .fw-b .fw-zahl button{box-shadow:none!important}\n#fwHub .fw-b .fw-tipp{font-size:16px}\n\n#fwHub .fw-b{font-variant-numeric:tabular-nums}\n#fwHub .fw-b h2{font-size:clamp(23px,6.6vw,32px);font-weight:600;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-satzb{gap:9px}\n#fwHub .fw-satzb .fw-fig{height:clamp(145px,24svh,260px);aspect-ratio:auto;flex:none}\n#fwHub .fw-detail{margin:auto;padding-block-start:12px;width:min(96vw,840px);max-width:100%;border:none;padding:12px 0 0;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2);border-radius:18px;text-align:center}\n#fwHub .fw-detail::backdrop{background:#030a18}\n#fwHub .fw-detail img{width:100%;height:auto;max-height:76svh;object-fit:contain}\n#fwHub .fw-detail button{background:none;color:inherit;font:inherit;border:0;padding:14px;min-height:48px}\n#fwHub .fw-liste{gap:16px;counter-reset:paar}\n#fwHub .fw-liste li{position:relative;background:none;padding:0 0 0 38px;counter-increment:paar}\n#fwHub .fw-liste li::before{content:counter(paar,decimal-leading-zero);position:absolute;left:0;top:0;color:var(--fw-fg2,#c8d2e4);font-weight:450}\n#fwHub .fw-zahl b{font-size:29px;letter-spacing:-.03em}\n#fwHub .fw-ring{width:min(66vw,29svh,270px);margin:clamp(10px,4svh,36px) auto}\n#fwHub .fw-ring circle{stroke-width:5}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-weight:500;letter-spacing:-.055em;font-size:clamp(64px,19vw,90px)}\n#fwHub .fw-ergb .fw-drei div{background:none;padding:8px 0}\n#fwHub .fw-ergb .fw-best b,#fwHub .fw-b li.ich :is(span,b,em){color:var(--fw-or,#ff8731)}\n@media(prefers-reduced-motion:no-preference){\n  #fwHub .fw-ergb .fw-best{animation:fwBest .42s .91s both}\n  @keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}\n}\n\n#fwHub .fw-coach{overflow-wrap:anywhere}\n#fwHub .fw-coach button{min-height:44px}\n#fwHub .fw-coach strong{display:block;font-size:19px;line-height:1.3}\n#fwHub .fw-optionen.fw-coach small{color:var(--fw-fg2)!important;display:block;line-height:1.45;margin:10px 0}\n#fwHub .fw-coach .fw-metriken{display:flex;flex-wrap:wrap;gap:8px}\n/* Gesundheitsansicht. Die Akzentfarbe markiert die nächste Aktion. */\n/* Die Trainingsfläche behält in beiden App-Themes denselben Kontrast. */\n#fwHub{\n color-scheme:dark;\n --fw-bg:#1b2221;--fw-floor:var(--fw-bg);--fw-fg:#f1f5ef;--fw-fg2:#bed0c4;\n --fw-btn:#34453e;--fw-sheet:#26312e;--fw-mint:#bbd9b4;--fw-auf:#17241e;\n --fw-action:#c7dfbb;--fw-or:var(--fw-mint);--fw-li:rgba(193,225,209,.14);\n font-family:InterV,system-ui,sans-serif\n}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub#fwHub .btn.ghost{color:var(--fw-fg)!important;border:0!important;box-shadow:none!important}\n#fwHub .fw-b h2{font:800 clamp(30px,8.4vw,40px)/1.04 Heim,InterV,system-ui;letter-spacing:-.02em}\n#fwHub .fw-b .fw-paar,#fwHub .fw-b .fw-auge{font:750 11px/1.35 InterV,system-ui;color:var(--fw-mint);letter-spacing:.11em;text-transform:uppercase}\n#fwHub .fw-b .fw-tipp{color:var(--fw-fg2);font-size:15px}\n#fwHub .fw-b .fw-ein{background:var(--fw-sheet);border-radius:19px;gap:0;padding:2px 6px}\n#fwHub .fw-b .fw-ein .fw-zahl{padding:7px 8px}\n#fwHub .fw-b .fw-zahl button{color:var(--fw-fg)}\n#fwHub .fw-b .fw-liste li::before{color:var(--fw-mint);font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-bahn{height:3px}\n#fwHub .fw-b .fw-jetzt{animation:none}\n#fwHub .fw-b .fw-ring b{color:var(--fw-fg)}\n#fwHub .fw-b .fw-ergb,#fwHub .fw-b .fw-origin{color:var(--fw-fg2)}\n\n#fwHub .fw-week,#fwHub .fw-check,#fwHub .fw-geraet{display:grid;gap:12px;padding:12px 0}\n#fwHub .fw-geraet [data-pulsprobe]{width:100%;margin:4px 0 12px;font-size:16px;white-space:normal}\n#fwHub .fw-geraet [data-pulsprobe]+output:not([hidden]){display:block;color:var(--fw-mint);font-size:15px;line-height:1.45;margin:0 0 18px;text-wrap:pretty}\n#fwHub .fw-geraet .fw-metriken{margin-top:12px}\n#fwHub .fw-geraet .fw-week-note{margin:0 0 13px;font-size:.875rem;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-geraet .fw-week-values{display:grid;gap:13px;margin:21px 0 13px}\n#fwHub .fw-week-values>[role=group]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(7.8rem,40%)),1fr));gap:5px}\n#fwHub .fw-week-values>[role=group]>strong{grid-column:1/-1;color:var(--fw-mint);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin-bottom:3px}\n#fwHub .fw-geraet .fw-week-values button[data-mess]{min-height:44px;padding:8px 5px;font-size:.875rem;border-radius:8px;hyphens:auto}\n#fwHub .fw-geraet .fw-week-values button[data-mess]:focus-visible{outline:2px solid var(--fw-mint);outline-offset:1px}\n#fwHub .fw-geraet[hidden]{display:none}\n#fwHub .fw-geraet summary{cursor:pointer;line-height:1.35;padding:12px 0;min-height:44px;box-sizing:border-box;color:var(--fw-mint)}\n#fwHub .fw-stats,#fwHub .fw-days,#fwHub .fw-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}\n#fwHub .fw-stats{grid-template-columns:repeat(3,minmax(0,1fr))}\n#fwHub .fw-stats span,#fwHub .fw-bars span{font-size:12px;color:var(--fw-fg2)}\n#fwHub .fw-stats b{display:block;font:800 40px/1.1 Heim,system-ui;color:var(--fw-fg)}\n#fwHub .fw-days i{height:6px;border-radius:4px;background:var(--fw-btn)}\n#fwHub .fw-days i.done,#fwHub .fw-tagesliste summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer}\n#fwHub .fw-tagesliste summary::after{content:'+'}\n#fwHub .fw-tagesliste[open] summary::after{content:'−'}\n#fwHub .fw-tagesliste ul{list-style:none;padding:0;margin:0;font-variant-numeric:tabular-nums}\n#fwHub .fw-tagesliste li{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;padding-block:6px;font-size:15px}\n#fwHub .fw-tagesliste b{font-weight:550;overflow-wrap:anywhere}\n#fwHub .fw-bars i{background:var(--fw-mint)}\n#fwHub .fw-bars{align-items:end;gap:2px;margin:12px 0}\n#fwHub .fw-bars span{display:grid;text-align:center;gap:5px;font-size:clamp(10px,2.7vw,12px);overflow-wrap:anywhere}\n#fwHub .fw-bars i{margin:auto;width:55%;border-radius:4px}\n#fwHub .fw-check div,#fwHub .fw-metriken{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-check button,#fwHub .fw-metriken button{border:0;flex:1;padding:8px 10px;background:var(--fw-sheet);color:var(--fw-fg);font:550 14px InterV,system-ui;border-radius:12px;min-height:48px;cursor:pointer}\n#fwHub :is(.fw-check,.fw-metriken) button[aria-pressed=true]{color:var(--fw-auf);background:var(--fw-action)}\n#fwHub .fw-check p,#fwHub .fw-geraet p,#fwHub .fw-week p{font-size:14px}\n#fwHub .fw-check h3{text-transform:none;color:var(--fw-fg);letter-spacing:0;font-size:18px;margin:0}\n#fwHub #fwLos:disabled{opacity:.42}\n\n#fwHub .fw-recap summary{min-height:44px;display:list-item;cursor:pointer;padding:12px 0;color:var(--fw-mint);font-weight:550}\n#fwHub .fw-recap p{font-size:14px;margin:9px 0}\n#fwHub .fw-blocks{display:grid;gap:14px;margin:20px 0}\n#fwHub .fw-blocks div{display:grid;grid-template-columns:1fr auto;gap:4px}\n#fwHub .fw-blocks :is(small,meter){grid-column:1/-1;width:100%;color:var(--fw-fg2)}\n#fwHub .fw-blocks meter::-webkit-meter-bar{border:0;background:var(--fw-btn)}\n#fwHub .fw-blocks meter::-webkit-meter-optimum-value{background:var(--fw-mint)}\n#fwHub .fw-emblems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;text-align:center}\n#fwHub .fw-emblems div{display:grid;gap:5px;align-content:start;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-emblems .earned{color:var(--fw-mint)}\n#fwHub .fw-emblems svg{width:min(88px,100%);margin:0 auto 4px}\n#fwHub .fw-emblems small{font-size:12px;text-wrap:balance}\n\n#fwHub .fw-stage{overflow-y:auto;overflow-x:hidden;touch-action:pan-y pinch-zoom;max-height:62svh;overscroll-behavior:contain}\n#fwHub .fw-stage img{display:block;max-width:none;max-height:none}\n#fwHub .fw-stage:is([data-pos=\"1\"],[data-pos=\"2\"]) img{width:200%}\n#fwHub .fw-views{display:flex;justify-content:center;flex-wrap:wrap}\n#fwHub .fw-views button{font-size:14px;padding:8px 11px;border-radius:12px}\n#fwHub .fw-views [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-reflex div{display:flex;flex-wrap:wrap;gap:6px}\n#fwHub .fw-reflex button{flex:auto;min-height:48px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);border:0;border-radius:12px;font:inherit;padding:8px}\n#fwHub .fw-reflex button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n\n#fwHub .fw-uhr{display:grid;align-items:center;grid-template-columns:1fr auto;gap:8px 18px;margin:12px 0}\n#fwHub .fw-uhr button{min-height:50px;border:0;border-radius:14px;background:#a7e6cb;color:#072e23;font:650 16px InterV,system-ui}\n#fwHub .fw-uhr output{font:650 30px InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-uhr small{grid-column:1/-1;text-wrap:pretty;line-height:1.45}\n#fwHub .fw-check div{flex-wrap:wrap}\n\n#fwHub :is(.fw-optionen,.fw-treff) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub :is(.fw-optionen,.fw-treff) :is(select,input){display:block;min-height:48px;font-size:16px;margin:6px 0;max-width:100%}\n#fwHub :is(.fw-optionen,.fw-treff) button{min-height:44px}\n#fwHub .fw-optionen [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .sv-jahr .sj-title h3{margin:7px 0;color:inherit;font-size:clamp(25px,7vw,34px);line-height:1.08;letter-spacing:-.02em;text-transform:none}\n#fwHub .sv-jahr p{margin:12px 0;font-size:15px}\n#fwHub .sv-jahr article p:first-of-type{color:inherit;font-size:16px}\n#fwHub .sv-jahr button,#fwHub .sv-jahr select{min-height:46px}\n#fwHub .fw-pausenpuls{font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums;margin:6px 0 12px;text-align:left}\n#fwHub .fw-pausenpuls[hidden]{display:none}\n#fwHub .fw-gurt .hz-sensor-help{font-size:14px;line-height:1.5;margin:6px 0 0}\n#fwHub .fw-gurt summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;min-height:44px;box-sizing:border-box}\n#fwHub .fw-gurt summary::-webkit-details-marker{display:none}\n#fwHub .fw-gurt summary:after{content:\"\";margin:0 5px 4px auto;flex:none;width:7px;height:7px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}\n#fwHub .fw-gurt[open]>summary:after,#fwHub .fw-gurt details[open]>summary:after{transform:rotate(225deg);margin-bottom:-4px}\n#fwHub .fw-gurt .hz-sensor-help summary{font-weight:550;color:var(--fw-fg2,#c7d2ce)}\n#fwHub .fw-gurt .hz-sensor-help select{display:block;width:100%;min-height:44px;font-size:16px;margin-top:4px;padding:8px;color:inherit;background:var(--fw-bg,#171d1c);border:1px solid #80808075;border-radius:10px}\n#fwHub .fw-gurt .hz-sensor-help ol{padding-left:1.5em;margin:10px 0}\n#fwHub .fw-gurt .hz-sensor-help li{padding:3px 0 3px 4px}\n#fwHub .fw-gurt .hz-sensor-help li::marker{font-weight:700;color:var(--fw-akzent,#ffb66c)}\n#fwHub .fw-gurt[hidden]{display:none}\n#fwHub .fw-gurt{margin:12px 0;font-variant-numeric:tabular-nums;text-align:left;border-block:1px solid #86918b38}\n#fwHub details.fw-gurt>summary{line-height:1.4;padding:12px 0;font-size:16px;font-weight:650}\n#fwHub details.fw-gurt>summary:before{content:\"\";width:24px;height:21px;background:var(--fw-akzent,#ffb66c);clip-path:polygon(0 46%,24% 46%,38% 4%,58% 80%,70% 30%,79% 46%,100% 46%,100% 55%,74% 55%,72% 51%,58% 100%,37% 30%,30% 55%,0 55%)}\n#fwHub details.fw-gurt>p{font-size:14px;line-height:1.45;color:var(--fw-fg2,#c7d2ce);margin:0 0 10px}\n#fwHub .fw-gurt>div{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}\n#fwHub .fw-gurt>div>div{order:1;flex:1 0 100%}\n#fwHub .fw-gurt small{font-size:13px;color:var(--fw-fg2,#c7d2ce);line-height:1.35}\n#fwHub .fw-pulsb{box-sizing:border-box;flex:1 1 8em;min-width:0;align-self:stretch;border:1px solid #86918b44;background:color-mix(in srgb,currentColor 7%,transparent);border-radius:12px;min-height:46px;padding:8px 10px;color:inherit;font:inherit;font-size:14px;font-weight:600;cursor:pointer}\n#fwHub .fw-gurt{max-width:38rem;margin-inline:auto;--sensor-accent:var(--fw-akzent,#ffb66c)}\n#fwHub .fw-gurt .fw-pulsb{font-size:.875rem;line-height:1.35;overflow-wrap:anywhere;transition:background-color .16s ease}\n#fwHub .fw-gurt .fw-pulsb:first-of-type:not(:disabled):not([data-linked]){\n background:var(--sensor-accent);color:#1b1712;border-color:transparent\n}\n#fwHub .fw-gurt .fw-pulsb:focus-visible{outline:2px solid var(--sensor-accent);outline-offset:2px}\n#fwHub .fw-gurt>div>div:has([data-now-bpm]:not([hidden])){order:-1;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-block:6px}\n#fwHub .fw-gurt [data-now-bpm]:not([hidden]){font-size:1.875rem;color:var(--sensor-accent)}\n#fwHub .fw-gurt small,#fwHub .fw-gurt .hz-sensor-help,#fwHub details.fw-gurt>p{font-size:.875rem}\n#fwHub details.fw-gurt>summary,#fwHub .fw-gurt .hz-sensor-help select{font-size:1rem}\n#fwHub .fw-gurt .hz-sensor-help select{max-width:100%;box-sizing:border-box}\n@media(prefers-reduced-motion:reduce){#fwHub .fw-gurt .fw-pulsb{transition:none}}\n#fwHub .fw-pulsb:active{background:color-mix(in srgb,currentColor 16%,transparent)}\n#fwHub .fw-gurt svg{width:100%;height:auto;max-height:70px;display:block;margin:6px 0}\n#fwHub .fw-gurt path{stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n#fwHub .fw-gurt [hidden],#fwHub [data-fw-puls][hidden]{display:none!important}\n#fwHub .fw-puls i{animation:none}\n#fwHub .fw-gurt [data-now-bpm]{display:block;font-size:23px;line-height:1.2;color:var(--fw-fg);letter-spacing:-.03em}\n#fwHub .fw-gurt svg{color:var(--fw-akzent,currentColor)}\n#fwHub .fw-check button[hidden],#fwHub #fwFeedback:empty{display:none}\n#fwHub #fwFeedback{line-height:1.45;text-wrap:pretty;text-align:left}\n#fwHub #fwMerkeLocker{min-height:48px;flex:auto;width:100%}\n#fwHub .fw-rueckmeldung{margin:20px 0;color:var(--fw-fg)}\n#fwHub .fw-rueckmeldung p{font-size:15px;line-height:1.45;margin:6px 0 12px;color:var(--fw-fg2)}\n#fwHub .fw-rueckmeldung .fw-metriken button{min-height:48px;flex:1 1 144px;overflow-wrap:anywhere}\n#fwHub .fw-rueckmeldung button[aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-locker{margin:12px 0}\n#fwHub .fw-locker summary{padding:12px 0;min-height:48px;cursor:pointer}\n#fwHub .fw-locker p{margin:8px 0;font-size:15px}\n#fwHub .fw-locker .fw-metriken button{flex:1 1 144px;min-height:48px;overflow-wrap:anywhere}\n#fwHub .fw-reflex .fw-wochenwahl[hidden],#fwHub .fw-wochenwahl button[hidden]{display:none}\n#fwHub .fw-wochenwahl small{width:100%;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-wochenwahl small:empty{display:none}\n#fwHub .fw-satzkurve{margin:0 0 14px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve summary{cursor:pointer;min-height:46px;line-height:1.4;padding:12px 0;font-weight:600}\n#fwHub .fw-satzkurve svg{display:block;width:100%;height:auto;color:var(--fw-mint)}\n#fwHub .fw-satzkurve div{display:flex;justify-content:space-between}\n#fwHub .fw-satzkurve :is(p,div){font-size:13px;color:var(--fw-fg2);margin:4px 0}\n#fwHub .fw-check div:has([data-mode]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub :is(.fw-vergleich,.fw-note) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub .fw-vergleich table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;color:inherit}\n#fwHub .fw-vergleich caption{text-align:left;font-size:17px;font-weight:650;padding:18px 0 8px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td){text-align:left;vertical-align:top;padding:8px 3px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td):first-child{width:18%}\n#fwHub .fw-vergleich :is(th,small,span,p){color:var(--fw-fg2);font-weight:450;font-size:14px}\n#fwHub .fw-vergleich small{display:block;margin-top:3px}\n#fwHub .fw-vergleich tbody td:last-child{font-weight:650}\n#fwHub .fw-vergleich tbody tr:nth-child(odd){background:color-mix(in srgb,currentColor 6%,transparent)}\n#fwHub .fw-nacht{margin:0 0 16px}\n#fwHub .fw-nacht button{font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;min-height:48px;width:100%;padding:10px;border:0;border-radius:12px}\n#fwHub .fw-nacht strong{display:block;font-size:26px;font-variant-numeric:tabular-nums;margin:12px 0 4px}\n#fwHub .fw-nacht p{font-size:14px;color:var(--fw-fg2);margin:8px 0}\n#fwHub .fw-treff :is(.fw-slot,.fw-zusage,form){display:grid;gap:8px;margin:18px 0}\n#fwHub .fw-treff input{width:100%;min-height:48px;box-sizing:border-box}\n#fwHub .fw-treff button{min-height:48px;font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;border:0;border-radius:12px;padding:10px}\n#fwHub .fw-treff [data-treff]{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-treff .fw-slot p{margin:0}\n#fwHub .fw-treff input[type=time]{border:0;border-radius:12px;padding:8px 12px;color:inherit;background:var(--fw-sheet);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-pausenblick{font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums;color:var(--fw-fg);text-wrap:pretty}\n#fwHub [data-wunsch-info]:empty{display:none}\n\n#fwHub .fw-burpee[data-phase=\"0\"]{padding-bottom:12px}\n#fwHub .fw-burpee[data-phase=\"0\"] img{width:min(100%,44svh);margin-inline:auto}\n#fwHub .fw-burpee img[hidden]{display:none}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]){overflow:clip;position:relative;width:min(100%,72svh);margin:auto;aspect-ratio:1.2}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]) img{position:absolute;width:166.6667%;top:0;left:0}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_boden{left:-66.6667%;clip-path:inset(0 0 0 60%)}\n#fwHub .fw-burpee[data-pos=\"1\"] img.burpee_box{left:8.3333%;clip-path:inset(0 50% 0 0)}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_box{left:-75%;clip-path:inset(0 0 0 50%)}\n#fwHub .fw-vier{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:0 10px}\n#fwHub .fw-vier button:first-child{grid-column:1/-1}\n\n#fwHub .fw-uhr #fwAbbruch{grid-column:1/-1;background:var(--fw-sheet);color:var(--fw-fg);font-weight:550;min-height:46px;padding:8px 12px;text-wrap:balance}\n\n#fwHub .fw-heute{text-align:center;display:grid;gap:8px;min-width:0}\n#fwHub .fw-heute h2{font-size:clamp(21px,6vw,28px);line-height:1.13;font-weight:550;letter-spacing:-.035em;margin:0;text-wrap:balance}\n#fwHub .fw-heute .fw-pkt{padding:8px 0}\n#fwHub .fw-heute .fw-pkt span{letter-spacing:.08em;font-size:12px}\n#fwHub .fw-heute .fw-drei b{font-size:clamp(17px,5vw,23px);overflow-wrap:anywhere}\n#fwHub .fw-planstrich{display:flex;gap:clamp(2px,.85vw,4px);margin:4px 0 0}\n#fwHub .fw-planstrich i{flex:1;height:8px;border-radius:2px;background:var(--fw-li)}\n#fwHub .fw-planstrich .voll{background:var(--fw-or)}\n#fwHub .fw-heute p{margin:0;text-wrap:balance}\n#fwHub .fw-heute #fwEnergie{font-size:13px;color:var(--fw-fg2)}\n#fwHub .fw-ergb :is(.fw-note,.fw-punktinfo) summary{min-height:44px;cursor:pointer;display:list-item;line-height:1.4;padding-block:12px;box-sizing:border-box}\n#fwHub .fw-kurz .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:12px 0}\n#fwHub .fw-kurz [data-kurz=\"beides\"]{grid-column:1/-1}\n#fwHub .fw-kurz [role=\"status\"]{text-wrap:pretty}\n#fwHub .fw-kurz .btn{width:100%;margin-top:8px}\n#fwHub .fw-korr summary{padding:14px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-korr form{display:grid;gap:12px}\n#fwHub .fw-korr label{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#fwHub .fw-korr input{font-size:18px;font-variant-numeric:tabular-nums;color:var(--fw-fg);background:var(--fw-sheet);border:0;border-radius:12px;width:92px;min-height:48px;text-align:center}\n#fwHub .fw-korr~.fw-unten button:disabled{opacity:.42;cursor:default}\n#fwHub .fw-lastvergleich{font-size:15px;line-height:1.45;text-align:left;background:var(--fw-sheet);padding:14px;border-radius:14px;text-wrap:pretty;font-variant-numeric:tabular-nums}\n#fwHub .fw-historie summary{padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-historie select{display:block;width:100%;min-height:48px;font-size:16px;background:var(--fw-sheet);color:var(--fw-fg);border:0;border-radius:12px;padding:8px;margin:6px 0 10px}\n#fwHub .fw-historie details summary{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:15px}\n#fwHub .fw-historie i{grid-column:1/-1;background:var(--fw-or);height:5px;border-radius:3px}\n#fwHub .fw-historie details p{font-size:14px;line-height:1.55;margin:0 0 6px}\n#fwHub .fw-historie summary small{display:block;font-size:13px;font-weight:400;margin-top:3px}\n#fwHub .fw-historie summary b::after{content:'＋';padding-left:6px}\n#fwHub .fw-historie details[open] summary b::after{content:'−'}\n#fwHub .fw-wieder:not([hidden]){display:grid;gap:6px;padding:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-wieder small,#fwHub .fw-wieder span{color:var(--fw-fg2);font-size:14px}\n#fwHub .fw-wieder strong{font-size:22px;line-height:1.16;overflow-wrap:anywhere}\n#fwHub .fw-restzeit,#fwHub .fw-wieder .fw-restzeit{display:block;font-variant-numeric:tabular-nums;color:inherit;font-weight:600;margin-top:6px;font-size:16px}\n#fwHub .fw-wieder button{margin-top:8px;min-height:48px;width:100%}\n#fwHub .fw-zeiten{display:grid;gap:4px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-zeiten div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:16px}\n#fwHub .fw-zeiten strong{font-weight:600;color:var(--fw-or)}\n#fwHub .fw-zeiten p{font-size:14px;text-align:left}\n#fwHub .fw-zeiten p+div{margin-top:8px}\n#fwHub .fw-trendwahl{display:flex;flex-wrap:wrap;gap:4px}\n#fwHub .fw-trendwahl:has([data-trend=saetze]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub .fw-trendwahl button{flex:auto;min-height:46px;padding:7px;border:0;border-radius:12px;background:var(--fw-btn);color:inherit;font:inherit;font-size:15px}\n#fwHub .fw-trendwahl button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-delta{font-size:15px;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-blocks{font-variant-numeric:tabular-nums}\n#fwHub .fw-blocks meter[hidden]{display:none}\n#fwHub .fw-stage img[hidden],#fwHub .fw-detail .sv-bildfolge[hidden]{display:none}\n#fwHub .fw-detail .fw-winkel{margin-bottom:8px}\n#fwHub .fw-detail .fw-retry{min-height:44px;color:#abe3c9;background:#09241c;border-radius:12px;padding:8px 16px}\n#fwHub .fw-detail .fw-retry[hidden]{display:none}\n#fwHub .fw-detail .fw-views button{min-height:44px}\n#fwHub .fw-detail .fw-views+small:not([hidden]){display:block;margin:8px auto 4px;max-width:32ch;font-size:14px;line-height:1.4;text-wrap:balance}\n#fwHub .fw-guide :is(ol,ul){padding-inline-start:1.55em;margin:10px 0 18px}\n#fwHub .fw-guide li{padding-inline-start:4px;text-wrap:pretty}\n#fwHub .fw-guide li::marker{font-weight:700;color:var(--fw-fg2)}\n#fwHub .fw-guide h3{margin:18px 0 6px}\n#fwHub .fw-paarzeit:not([hidden]){display:block;margin-top:8px;font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-b .fw-ring{width:100%;aspect-ratio:auto;margin:22px auto;text-align:center}\n#fwHub .fw-b .fw-ring b{position:static;display:block;font-size:clamp(82px,14svh,124px);line-height:1;font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-ring::after{content:\"Sekunden\";font-size:15px;color:var(--fw-fg2)}\n#fwHub .fw-emblems .fw-zahl{display:block;font:600 32px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock]{margin:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock] div{font-size:15px;flex-wrap:wrap;gap:4px}\n#fwHub .fw-satzkurve [data-pulsblock] b{color:var(--fw-fg)}\n\n#fwHub .fw-pauseb .fw-ring small,#fwHub .fw-pauseb .fw-naechst small{display:block;color:var(--fw-fg2);font-size:15px;line-height:1.55}\n#fwHub .fw-pauseb .fw-ring.fw-final b{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-naechst b{display:block;font-size:clamp(20px,5.6vw,26px);font-weight:600;line-height:1.2;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 12px}\n#fwHub .fw-pauseb #fwTon{min-height:44px;padding:0 10px}\n#fwHub .fw-pauseb #fwMehr{grid-column:2;grid-row:1}\n#fwHub .fw-pauseb #fwKurzEnde,#fwHub .fw-pauseb .fw-pausenwahl{grid-column:1/-1}\n#fwHub .fw-pauseb .fw-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:end}\n#fwHub .fw-pauseb #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important}\n\n/* Studio: display type stays readable at arm's length. */\n#fwHub .fw-b.fw-pauseb{gap:6px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-pauseb .fw-ring{margin:clamp(4px,2svh,24px) auto}\n#fwHub .fw-pauseb .fw-ring #fwSek{\n display:grid;place-items:center;block-size:min(39svh,380px);\n font:620 min(70vw,37svh,330px)/.86 InterV,system-ui;\n font-variant-numeric:tabular-nums;letter-spacing:-.012em;text-indent:-.012em;\n color:var(--fw-fg);\n}\n#fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:min(98vw,43svh,410px)}\n#fwHub .fw-pauseb .fw-ring.fw-final #fwSek{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-ring.fw-long #fwSek{font-size:min(41vw,25svh,205px)}\n#fwHub .fw-pauseb .fw-ring.fw-wide #fwSek{font-size:min(30vw,22svh,162px)}\n#fwHub .fw-pauseb .fw-ring::after{content:none}\n#fwHub .fw-pauseb .fw-ring #fwPhase{font-size:16px;font-weight:550;letter-spacing:-.02em}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 8px;display:flex;flex-direction:column-reverse;gap:4px}\n#fwHub .fw-pauseb .fw-naechst b{font-size:clamp(23px,6.8vw,32px);font-weight:620;letter-spacing:-.04em}\n#fwHub .fw-pauseb .fw-check button:not([aria-pressed=true]){background:transparent;color:var(--fw-fg2);font-weight:500;padding:5px}\n#fwHub .fw-pauseb .fw-korr summary{font-size:14px;color:var(--fw-fg2);list-style:none}\n#fwHub .fw-pauseb .fw-korr summary::-webkit-details-marker{display:none}\n#fwHub .fw-pauseb .fw-unten{grid-template-columns:1.55fr 1fr;gap:6px}\n#fwHub#fwHub .fw-b.fw-pauseb .fw-unten #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important;font-size:15px!important}\n#fwHub .fw-satzb .fw-ein .fw-zahl input{font-size:clamp(42px,13vw,60px);font-weight:550;letter-spacing:-.055em;line-height:1.12}\n#fwHub .fw-satzb .fw-ein .fw-zahl>div{margin-inline-start:auto}\n#fwHub .fw-satzb #fwMessen{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-satzb #fwMessen:disabled{opacity:.55}\n#fwHub .fw-satzb #fwZeit{font-size:clamp(40px,12vw,56px);letter-spacing:-.045em;font-variant-numeric:tabular-nums}\n@media(max-height:720px){\n #fwHub .fw-pauseb .fw-ring #fwSek{block-size:27svh;font-size:min(66vw,26svh)}\n #fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:30svh}\n #fwHub .fw-pauseb .fw-ring{margin:0 auto}\n #fwHub .fw-b.fw-pauseb{gap:3px}\n}\n\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK){appearance:none;border:0!important;background:transparent!important;color:var(--fw-fg)!important;text-align:center;padding:0!important;min-height:52px;width:96px;font:550 clamp(36px,10.5vw,43px)/1.15 InterV,system-ui!important;font-variant-numeric:tabular-nums!important;border-radius:10px;box-shadow:none!important}\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK):focus{outline:2px solid var(--fw-mint);outline-offset:1px}\n#fwHub .fw-satzb .fw-ein #fwK:is([aria-invalid=true],.fw-wide){font-size:29px!important}\n\n/* Messung im Studio */\n#fwHub .fw-b.fw-live{gap:8px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-live>:not(.fw-kopf2,.fw-bahn,.fw-paar,h2,.fw-ansatz,.fw-uhr,.fw-gurt){display:none!important}\n#fwHub .fw-live .fw-uhr{display:contents}\n#fwHub .fw-live #fwZeit{order:1;display:block;text-align:center;margin:auto 0;font:550 min(29vw,18svh,148px)/1.12 InterV,system-ui;letter-spacing:-.055em;font-variant-numeric:tabular-nums}\n#fwHub .fw-live .fw-gurt{order:2}\n#fwHub .fw-live #fwMessinfo{order:3;text-align:center;color:var(--fw-fg2)}\n#fwHub .fw-live #fwMessen{order:4;min-height:68px;font-size:21px;font-weight:600;border-radius:20px}\n#fwHub .fw-live #fwAbbruch{order:5;background:transparent;color:var(--fw-fg2)}\n#fwHub .fw-live .fw-ansatz{font-size:18px;font-weight:550;font-variant-numeric:tabular-nums}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-live #fwZeit{animation:fwFokus .24s ease-out}\n @keyframes fwFokus{from{transform:translateY(6px);opacity:.7}to{transform:none;opacity:1}}\n}\n\n#fwHub #fwVorPause{display:flex;align-items:center;justify-content:space-between;font-size:16px;color:var(--fw-fg2);padding:0 2px}\n#fwHub #fwVorPause b{font-size:23px;letter-spacing:-.03em;color:var(--fw-fg);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-bestaetigen>:is(.fw-tipp,.fw-empf,.fw-fig,.fw-guide,.fw-historie){display:none}\n#fwHub .fw-bestaetigen #fwMessen{background:transparent;color:var(--fw-fg2);text-align:left;padding:0}\n#fwHub .fw-bestaetigen .fw-uhr{margin:0}\n#fwHub .fw-bestaetigen #fwZeit{font-size:30px}\n#fwHub .fw-bestaetigen #fwMessinfo{font-size:15px}\n\n#fwHub .fw-ergb .fw-unten{margin-top:0;padding:0}\n#fwHub .fw-ergb .fw-direktvergleich{display:grid;gap:3px;text-align:left}\n#fwHub .fw-direktvergleich b{font-size:20px;letter-spacing:-.03em;color:var(--fw-fg)}\n#fwHub .fw-direktvergleich small{font-size:14px}\n#fwHub .fw-ergb .fw-cool{border:0;padding:8px 0}\n#fwHub .fw-ergb .fw-heute #fwPkt{font-size:clamp(76px,24vw,110px);line-height:1;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-startb>.fw-unten{margin-top:0;padding:0}\n#fwHub .fw-startb .fw-origin strong{display:block;color:var(--fw-fg);font-size:21px;letter-spacing:-.03em;line-height:1.2;margin:4px 0 6px}\n#fwHub .fw-startb>.fw-check{margin:0;padding:0}\n#fwHub .fw-startb .fw-paarzeit{font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-startb .fw-check button[data-mode][aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-startb .fw-check h3{margin:6px 0}\n#fwHub .fw-startb>.fw-unten:empty{display:none}\n\n#fwHub .fw-optionen label.fw-pause-speichern{display:flex;align-items:center;gap:12px;min-height:48px;color:var(--fw-fg);font-size:16px}\n#fwHub .fw-optionen .fw-pause-speichern input{width:22px;height:22px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-kurzprofil form,#fwHub .fw-kurzprofil [data-historie]:not([hidden]){display:grid;gap:12px;min-width:0}\n#fwHub .fw-kurzprofil label{display:grid;gap:5px;font-size:15px;min-width:0}\n#fwHub .fw-kurzprofil :is(input,select){min-width:0;box-sizing:border-box;width:100%;border:0;border-radius:12px;padding:12px;font:inherit;font-size:16px;min-height:48px;color:var(--fw-fg);background:var(--fw-sheet)}\n#fwHub .fw-kurzprofil summary{min-height:44px;line-height:1.35}\n\n#fwHub .fw-kurzprofil fieldset{margin:0 0 16px;min-width:0;padding:0;border:0;display:grid;gap:10px}\n#fwHub .fw-kurzprofil legend{font-weight:620;padding:0 0 10px}\n#fwHub .fw-kurzprofil [data-treffer]{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-kurzprofil [data-treffer]:empty{display:none}\n#fwHub .fw-kurzprofil [data-treffer] button{min-height:44px;background:var(--fw-action);color:var(--fw-auf);border:none;border-radius:14px;padding:8px 12px;font:inherit}\n\n#fwHub .fw-emblems .fw-medaille{display:block;width:min(84px,92%);aspect-ratio:1;margin:0 auto 4px;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n#fwHub .fw-emblems div:not(.earned) .fw-medaille{filter:grayscale(1);opacity:.43}\n#fwHub .fw-emblems{margin:16px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-emblems b{color:var(--fw-fg);font-size:15px}\n#fwHub .fw-ergb .fw-neu time,#fwHub .fe-awards .fw-neu small{color:var(--fw-mint);font-weight:600;text-wrap:balance}\n@media(prefers-reduced-motion:no-preference){#fwHub :is(.fw-ergb,.fe-awards) .fw-neu .fw-medaille{animation:fwPraegung .4s ease-out backwards}\n@keyframes fwPraegung{from{transform:translateY(6px) scale(.93);opacity:.25}to{transform:none;opacity:1}}}\n\n#fwHub .fw-startb>.fw-unten:not(:empty){\n --fw-fg:#f1f5ef;--fw-fg2:#bed0c4;--fw-action:#c7dfbb;--fw-auf:#17241e;\n background:#1b2221;color:var(--fw-fg);padding:16px;border-radius:22px;gap:10px\n}\n#fwHub .fw-startb>.fw-unten .fw-origin{color:#c3d6c9;margin:0}\n#fwHub .fw-startb>.fw-unten #fwLos{background:#c7dfbb!important;color:#17241e!important}\n\n#fwHub .fw-energy-choice{display:flex;align-items:center;gap:12px;min-height:44px;font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-energy-choice input{width:21px;height:21px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-watch{color:var(--fw-fg2);font:450 14px/1.45 InterV,system-ui;text-align:center}\n#fwHub .fw-watch summary{min-height:44px;display:grid;place-items:center;cursor:pointer;color:var(--fw-mint)}\n#fwHub .fw-watch button{min-height:44px}\n#fwHub .fw-watch [role=status]{font-variant-numeric:tabular-nums;color:var(--fw-fg)}\n\n#fwHub .fw-watch select{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:48px;padding:8px 12px;border:0;border-radius:12px;appearance:auto!important;-webkit-appearance:auto!important;color-scheme:dark;background:#293b35!important;color:#eef6eb!important;border:0!important;font:500 16px/1.3 InterV,system-ui!important;text-overflow:ellipsis}\n\n#fwHub .fw-watch p{margin:6px 0 12px;text-wrap:pretty}\n#fwHub .fw-watch #fwUhrTitel{margin-bottom:0;font-size:13px}\n\n#fwHub .fw-monat{margin-top:24px;text-align:left;line-height:1.45}\n#fwHub .fw-monat h3{font:600 19px/1.2 InterV,system-ui;text-wrap:balance}\n#fwHub .fw-monat dt{margin-top:12px;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-monat dd{margin:0;font:550 16px/1.5 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-monat .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#fwHub .fw-monat button{min-height:46px}\n#fwHub .fw-monat [role=status]{text-wrap:pretty}\n#fwHub .fw-monat [hidden],#fwHub .fw-monat [role=status]:empty{display:none!important}\n\n#fwHub .fw-uhr #fwMessinfo{color:var(--fw-fg2,#c4d2cb)!important;opacity:1}\n\n#fwHub .fw-check .fw-vorher{display:block;color:var(--fw-fg2);font:500 13px/1.35 InterV,system-ui;text-align:center;text-wrap:balance;margin:0 0 8px}\n\n#fwHub .fw-tausch{margin:8px 0 12px}\n#fwHub .fw-tausch summary{min-height:44px;display:flex;align-items:center;justify-content:center;color:var(--fw-fg2)}\n#fwHub .fw-satzb details.fw-tausch>button.btn{display:flex;align-items:center;justify-content:center;min-height:46px;width:100%!important;margin:10px 0 0!important}\n#fwHub .fw-satzb details.fw-tausch>button.btn:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub .fw-tausch p{line-height:1.45;text-wrap:pretty}\n\n#fwHub .fw-zeitbudget{padding:12px 0}\n#fwHub .fw-zeitwahl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n#fwHub .fw-zeitwahl button{flex:1 0 64px;min-height:44px;font:600 14px InterV,system-ui;font-variant-numeric:tabular-nums;border:0;border-radius:12px;background:#303c39;color:#edf4ed}\n#fwHub .fw-zeitwahl button[aria-pressed=true]{background:#c5e0bb;color:#17221e}\n#fwHub .fw-zeitbudget .fw-zeitinfo{font-size:15px;line-height:1.45;margin:10px 0 0;text-wrap:pretty}\n\n#fwHub .fw-messstand{display:grid;gap:4px;padding-block:14px 4px;line-height:1.3}\n#fwHub .fw-messstand small{color:var(--fw-fg2);font-size:14px;text-wrap:pretty}\n#fwHub .fw-messstand strong{color:inherit;font-size:clamp(26px,8vw,38px);font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n\n#fwHub .fw-einsatz{text-align:left;margin:18px 0}\n#fwHub .fw-einsatz h3{font:600 19px/1.3 InterV,system-ui;color:#fafbf8;margin:0 0 8px}\n#fwHub .fw-einsatz div{display:grid;grid-template-columns:54px minmax(0,1fr);gap:2px 12px;align-items:center;padding:10px 0}\n#fwHub .fw-einsatz .fw-rewardPatch,#fiRunde .spWon b .fw-rewardPatch{display:block;grid-row:1/3;width:54px;aspect-ratio:1;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n#fiRunde .spWon b .fw-rewardPatch{width:38px;flex:none}\n#fiRunde .spMission.spWon b:has(.fw-rewardPatch){display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:18px}\n#fwHub .fw-einsatz strong,#fwHub .fw-last output{display:block;color:#b9dfbd;font:600 17px/1.4 InterV,system-ui}\n#fwHub .fw-einsatz span,#fwHub .fw-last p{display:block;color:#d4dfda;font:450 14px/1.5 InterV,system-ui;text-wrap:pretty}\n#fwHub .fw-last{text-align:left;margin:14px 0;color:#f5faf7}\n#fwHub .fw-last summary{cursor:pointer;min-height:44px;padding:12px 0;font:600 16px/1.3 InterV,system-ui}\n#fwHub .fw-last :is(select,input){display:block;width:100%;box-sizing:border-box;min-height:48px;color:#fff;background:#293b35;font:500 17px InterV,system-ui;border:none;border-radius:12px;padding:10px;margin:6px 0 14px}\n\n#fwHub .fw-vergleich caption .fw-volumen{display:block;margin-top:6px;font-size:14px;font-weight:400;line-height:1.45;font-variant-numeric:tabular-nums;color:inherit}\n\n#fwHub button.fw-fehlbild,#fwHub .fw-satzb button.fw-fehlbild{width:100%;height:auto;min-height:48px;aspect-ratio:auto;padding:12px;background:#233531;color:#c3efda;font:600 15px/1.3 system-ui;border:0;border-radius:14px;cursor:pointer}\n\n#fwHub .fw-ordeninfo>summary{display:flex;align-items:center;min-height:48px;color:var(--fw-mint);cursor:pointer;font-size:15px;text-align:left}\n#fwHub .fw-ordeninfo>summary::after{content:'+';margin-left:auto;padding-left:8px}\n#fwHub .fw-ordeninfo[open]>summary::after{content:'−'}\n#fwHub .fw-ergb .fw-ordeninfo p,#fwHub .fw-recap .fw-ordeninfo p{margin:0 0 14px;text-align:left;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-ordeninfo .fw-ordenziel{color:var(--fw-mint)}\n\n#fwHub .fw-entwurf{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0}\n#fwHub .fw-entwurf p{grid-column:1/-1;margin:0;font-size:15px;text-align:center;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzb .fw-entwurf button{color:inherit;background:transparent;font:600 15px/1.3 system-ui;border:none;border-radius:14px;min-height:46px;padding:8px;cursor:pointer}\n#fwHub .fw-satzb .fw-entwurf button:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub :is(.fw-live,.fw-bestaetigen) .fw-entwurf{display:none}\n\ndialog.fw-zeitart .fw-drittel{display:block;width:100%;margin-block:8px;text-align:left}\ndialog.fw-zeitart .fw-drittel button{min-height:46px;width:100%;font-size:16px}\ndialog.fw-zeitart .fw-drittel strong{display:block;font:600 15px/1.4 system-ui;margin-top:12px}\ndialog.fw-zeitart .fw-drittel .fw-drittelwerte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding-block:8px}\ndialog.fw-zeitart .fw-drittelwerte span{font:400 14px/1.4 system-ui}\ndialog.fw-zeitart .fw-drittelwerte b{display:block;font:600 20px/1.3 system-ui;font-variant-numeric:tabular-nums}\n\n#fwHub dialog.fw-zeitart .fw-drittel small{display:block;color:#c5d3cd;text-transform:none;letter-spacing:0;font:400 14px/1.45 system-ui;text-wrap:pretty}\n#fwHub dialog.fw-zeitart .fw-drittelwerte b{color:#c7dfbb}\n\n#fwHub .fw-geraet [data-datencheck]{display:block;width:100%;min-height:48px;white-space:normal;font-size:16px;margin-block:12px}\n#fwHub .fw-datenstand{font-size:15px;line-height:1.45;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-datenstand>div{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 8px;padding:6px 0}\n#fwHub .fw-datenstand strong{color:var(--fw-mint);font-weight:600}\n\n#fwHub .fw-stage:not(.fw-burpee){width:min(100%,var(--fw-pair-width,100%));margin-inline:auto}\n#fwHub .fw-stage:not(.fw-burpee):is([data-pos=\"1\"],[data-pos=\"2\"]){width:min(100%,calc(var(--fw-pair-width,124svh) / 2))}\n\n#fwHub [data-energie-retry],dialog.fw-zeitart [data-nachpruefen]{min-height:48px;width:100%;font-size:16px;white-space:normal;text-wrap:balance}\n\n#fwHub .fw-bildhinweis:not([hidden]){display:grid;place-items:center;min-height:4.2em;line-height:1.4;font-size:16px;max-width:36ch;margin:4px auto;padding-inline:14px;text-wrap:balance;overflow-wrap:anywhere}\n\n#fwHub dialog.fw-zeitart output .fw-messphase{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:baseline;gap:3px 8px;text-align:left;padding-block:14px;font:500 16px/1.5 system-ui;color:#f8fbfa;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase small,#fwHub dialog.fw-zeitart .fw-messtag{grid-column:1/-1;display:block;text-align:left;font:400 13px/1.5 system-ui;color:#c5d3cd;text-transform:none;letter-spacing:0;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase strong{grid-column:1/-1;font:650 17px/1.4 system-ui;color:#bce6ce;margin:0}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-messwert{color:#c5d3cd;font:450 13px/1.5 system-ui;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messwert[data-unit=\"kcal\"]{grid-column:2}\n#fwHub dialog.fw-zeitart .fw-messwert b{font:600 25px/1.25 system-ui;font-variant-numeric:tabular-nums;color:#f8fbfa}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-fehlt{grid-column:1/-1;color:#f3d09d;font-size:14px;text-wrap:pretty}\n#fwHub dialog.fw-zeitart .fw-messtag[data-phase-energy]{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 8px;color:#d8e2df;font:500 14px/1.45 InterV,system-ui,sans-serif;margin:4px 0 6px}\n#fwHub dialog.fw-zeitart .fw-messtag[data-phase-energy] b{font:700 16px/1.35 InterV,system-ui,sans-serif;color:#c6e7c2;white-space:nowrap}\n\n#fwHub .fw-kabine button{ text-wrap:balance;letter-spacing:-.02em }\n#fwHub .fw-kabine button img{object-position:68% center}\n#fwHub .fw-kabine button small{letter-spacing:normal;text-wrap:pretty}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen){gap:6px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-fig:not(.fw-fehlbild){height:clamp(128px,18svh,200px)}\n#fwHub .fw-satzb .fw-empf:has(>p:only-child:empty){display:none}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-uhr{margin:2px 0;gap:5px 12px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-origin{margin:4px 0}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .in-kabine .fw-kabine button{animation:fwAnkommen .32s ease-out backwards}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(2){animation-delay:45ms}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(3){animation-delay:90ms}\n @keyframes fwAnkommen{from{opacity:0;transform:translateY(9px)}}\n}\n#fwHub dialog.fe-dialog{\n position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(100%,520px);height:min(100dvh,840px);max-width:100%;max-height:100dvh;\n color-scheme:dark;background:#161c1b;color:#f7faf6;border:0;border-radius:22px;overscroll-behavior:contain;\n padding:max(20px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));text-align:left;\n font:400 16px/1.45 system-ui;overflow:auto;overflow-wrap:anywhere;font-variant-numeric:tabular-nums\n}\n#fwHub .fe-dialog::backdrop{background:#050a09ce}\n#fwHub .fe-dialog :is(h2,.fe-big){font:550 clamp(30px,8vw,42px)/1.1 system-ui;letter-spacing:-.045em;color:#f6faf4;margin:22px 0 16px;text-transform:none;text-wrap:balance}\n#fwHub .fe-dialog .fe-big{font-size:clamp(36px,10vw,54px);color:#c4e1b8;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog :is(small,label,p){display:block;font:400 15px/1.45 system-ui;color:#b9c9c1;margin:6px 0;text-transform:none;letter-spacing:0}\n#fwHub .fe-dialog :is(button,input){box-sizing:border-box;width:100%;border:0;border-radius:15px;box-shadow:none;background:#27312e;color:#f6faf6;min-height:50px;padding:12px;margin:6px 0;font:550 16px/1.35 system-ui;text-transform:none;font-variant-numeric:tabular-nums;letter-spacing:0}\n#fwHub .fe-dialog input{background:#101615;font-size:18px}\n#fwHub .fe-dialog .fe-main{background:#c5e1b8;color:#14251e;margin-top:18px}\n#fwHub .fe-dialog :is(.fe-plan,.fe-row){text-align:left;padding:16px;font-size:19px}\n#fwHub .fe-dialog .fe-row{border-bottom:1px solid #35403c;padding-left:0}\n#fwHub .fe-dialog .fe-nav{display:flex;align-items:center;justify-content:space-between}\n#fwHub .fe-dialog :is(.fe-nav,.fe-edit) button{width:auto;margin:0;padding:4px 0;min-height:44px;background:transparent;color:#c5e1b8}\n#fwHub .fe-dialog .fe-cols{display:flex;gap:10px}\n#fwHub .fe-dialog .fe-cols label{flex:1;min-width:0}\n#fwHub .fe-dialog .fe-edit{padding:10px 14px;background:#202927;border-radius:18px;margin-block:12px}\n#fwHub .fe-dialog .fe-error{color:#ffc49c}\n#fwHub .fe-dialog :disabled{opacity:.65}\n@media(max-width:520px){#fwHub dialog.fe-dialog{border-radius:0}}\n\n#fwHub .fe-dialog .fe-question{box-sizing:border-box;width:min(90vw,360px);padding:22px;border:none;border-radius:22px;background:#1a2220;color:#fff;margin:auto}\n#fwHub .fe-dialog .fe-question::backdrop{background:#050a09bf}\n#fwHub .fe-dialog .fe-question p{color:#fafbf8;font-size:19px;text-wrap:balance}\n\n#fwHub .fe-dialog .fe-tip{color:#d8e9d0;text-wrap:pretty;margin:16px 0}\n#fwHub .fe-dialog .fe-compare{color:#c5e1b8;text-wrap:pretty}\n\n#fwHub .fe-dialog .fe-photo{display:block;padding:0;background:transparent;overflow:hidden;min-height:64px;color:#bfd6bc}\n#fwHub .fe-dialog .fe-photo img{width:100%;height:clamp(96px,16svh,148px);object-fit:contain;display:block}\n#fwHub .fe-dialog a{display:inline-flex;align-items:center;min-height:44px;color:#c5e1b8}\n\n#fwHub .fe-dialog .fe-rating{display:flex;gap:6px;flex-wrap:wrap}\n#fwHub .fe-dialog .fe-rating button{flex:1 1 74px;font-size:14px;min-height:48px;padding:8px 4px;line-height:1.2}\n#fwHub .fe-dialog .fe-rating button[aria-pressed=true]{background:#c5e1b8;color:#14251e}\n#fwHub .fe-dialog .fe-row summary{font:500 15px/1.35 system-ui;color:#c5e1b8;padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n\n#fwHub .fe-dialog .fe-device summary{cursor:pointer;min-height:44px;padding:14px 0;color:#c5e1b8;font:500 15px/1.35 system-ui;box-sizing:border-box}\n\n#fwHub .fe-dialog .fe-awards{margin:18px 0;padding:16px 0;border-block:1px solid #35403c;--fw-mint:#c5e1b8;--fw-fg2:#bac9c1}\n#fwHub .fe-dialog .fe-awards .fw-emblems{margin-top:16px}\n#fwHub .fe-dialog .fe-awards .fw-emblems small{font-size:12px;margin:0}\n#fwHub details[data-app-update]:not([hidden]){display:block;padding:0;background:#202927;color:#f6faf8;border-radius:16px;margin-block:12px}\n#fwHub details[data-app-update] summary{font:650 15px/1.35 InterV,system-ui;padding:16px;cursor:pointer;color:#c5e1b8}\n#fwHub .fw-app-info{display:grid;gap:12px;padding:0 16px 16px;overflow-wrap:anywhere}\n#fwHub .fw-app-info p{margin:0;color:#d4dfda;font:450 15px/1.48 InterV,system-ui}\n#fwHub .fw-app-info small{color:#bdd0c8;font-size:14px;font-variant-numeric:tabular-nums}\n#fwHub .fw-app-info a{display:grid;place-items:center;min-height:48px;background:#c5e1b8;color:#14251e;border-radius:12px;font-weight:650;text-decoration:none}\n\n#fwHub .fe-dialog .fe-cover{box-sizing:border-box;min-height:180px;padding:22px 18px 18px;margin:10px 0 16px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;border-radius:20px;background:linear-gradient(24deg,#0d1414 4%,#0d1414d9 42%,#0d141430 96%),url(\"partner/fitinn-eigen.webp\") center right/cover #202927}\n#fwHub .fe-dialog .fe-cover h2{color:white;max-width:100%;margin:16px 0 6px;font-size:clamp(28px,7vw,36px);outline:none}\n#fwHub .fe-dialog .fe-cover small{color:#e2eee8;text-wrap:pretty;margin:4px 0}\n#fwHub .fe-dialog .fe-cover .fe-main{margin:14px 0 0;width:auto;padding-inline:20px;max-width:100%;min-height:46px}\n#fwHub .fe-dialog .fe-progress{display:block;width:100%;height:6px;appearance:none;border:0;border-radius:8px;overflow:hidden;background:#44504a;margin:12px 0 6px;accent-color:#c5e1b8}\n#fwHub .fe-dialog .fe-progress::-webkit-progress-bar{background:#44504a}\n#fwHub .fe-dialog .fe-progress::-webkit-progress-value{background:#c5e1b8;border-radius:8px}\n#fwHub .fe-dialog .fe-progress::-moz-progress-bar{background:#c5e1b8}\n#fwHub .fe-dialog .fe-cover~.fe-plan{position:relative;padding-right:38px;overflow-wrap:anywhere}\n#fwHub .fe-dialog .fe-cover~.fe-plan:after{content:'›';position:absolute;right:16px;top:50%;transform:translateY(-50%);font-size:24px;color:#c5e1b8}\n#fwHub .fe-dialog .fe-plan .fe-last{color:#c5e1b8;font-size:13px;margin:0}\n#fwHub .fe-dialog .fe-library{background:linear-gradient(85deg,#101615f7 12%,#101615cb 56%,#10161550),url(\"partner/orga-taktik.webp\") center/cover #202927;min-height:118px}\n#fwHub .fe-dialog .fe-library small{color:#e2eee8;max-width:21ch;text-wrap:balance}\n#fwHub .fe-dialog button:focus-visible{outline:2px solid #c5e1b8;outline-offset:2px}\n#fwHub .fw-kabine .fw-teamlive{margin:0 0 20px;color:#eff8f4}\n#fwHub .fw-teamlive>details:first-of-type summary,#fwHub .fw-teamlive label{display:flex;align-items:center;gap:12px;min-height:44px;font:550 15px/1.3 InterV,system-ui;cursor:pointer}\n#fwHub .fw-teamlive input{width:21px;height:21px;accent-color:#bde6c8;margin:0}\n#fwHub .fw-teamlive>details:first-of-type b{display:flex;padding-left:7px}\n#fwHub .fw-teamlive>details:first-of-type i{display:grid;place-items:center;position:relative;width:36px;height:36px;overflow:hidden;border-radius:50%;margin-left:-7px;box-shadow:0 0 0 2px #121919;background:#bfddce;color:#122320;font:600 14px system-ui}\n#fwHub .fw-kabine .fw-teamlive>details:first-of-type i img{position:static;z-index:auto;display:block;width:36px;height:36px;object-fit:cover}\n#fwHub .fw-kabine .fw-teamlive small{margin:0;color:#c4cfcb;font:400 13px/1.45 InterV,system-ui;text-wrap:pretty}\n#fwHub .fw-kabine .fw-teamlive label{justify-content:space-between}\n#fwHub .fw-kabine .fw-teamlive input{appearance:none;order:2;flex:none;box-sizing:border-box;min-height:0!important;width:44px;height:26px!important;background:#45514f;border:0;border-radius:20px;padding:3px;cursor:pointer}\n#fwHub .fw-kabine .fw-teamlive input:checked{background:#bde6c8}\n#fwHub .fw-kabine .fw-teamlive input:before{content:'';display:block;width:20px;height:20px;background:white;border-radius:50%}\n#fwHub .fw-kabine .fw-teamlive input:checked:before{transform:translateX(18px);background:#173928}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-kabine .fw-teamlive input:before{transition:transform .16s ease-out}}\n#fwHub .fw-zeitart .fw-teamwahl{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;background:transparent;font:550 15px/1.3 InterV,system-ui;text-align:left}\n#fwHub .fw-zeitart .fw-teamwahl:after{content:'Aus';padding:5px 12px;border-radius:20px;background:#34403d;color:#edf4ee}\n#fwHub .fw-zeitart .fw-teamwahl[aria-pressed=true]:after{content:'An';background:#bde6c8;color:#112620}\n#fwHub .fw-zeitart .fw-teaminfo{display:block;color:#c4cfcb;text-transform:none;font:400 13px/1.45 InterV,system-ui;letter-spacing:normal;text-align:left;text-wrap:pretty}\n#fwHub .fe-dialog .fe-adjust{flex:1;min-width:0;background:#202927;border-radius:16px;padding:8px;box-sizing:border-box}\n#fwHub .fe-dialog .fe-adjust label{margin:0;text-align:center;font-size:15px}\n#fwHub .fe-dialog .fe-adjust input{appearance:textfield;display:block;margin:2px 0 5px;padding:0 2px;background:transparent;text-align:center;color:#f6faf8;font-size:clamp(24px,7vw,30px)!important;font-weight:650!important;letter-spacing:-.03em}\n#fwHub .fe-dialog .fe-adjust input::-webkit-inner-spin-button,#fwHub .fe-dialog .fe-adjust input::-webkit-outer-spin-button{appearance:none;margin:0}\n#fwHub .fe-dialog .fe-controls{display:grid;grid-template-columns:repeat(2,minmax(44px,1fr));gap:6px}\n#fwHub .fe-dialog .fe-controls button{margin:0;min-height:46px;font-size:24px;padding:0;background:#32403b;color:#d4edcb;border-radius:12px;touch-action:manipulation}\n#fwHub .fe-dialog .fe-controls button[aria-disabled=true]{opacity:.45}\n#fwHub .fe-dialog .fe-controls button:active{background:#c5e1b8;color:#14251e}\n#fwHub .fe-dialog .fe-next{text-align:center;text-wrap:pretty;margin:4px 0 10px}\n#fwHub .fe-dialog .fe-clock:has(+form){margin:12px 0;font-size:32px}\n#fwHub .fe-dialog .fe-clock+form .fe-cols{margin-bottom:16px}\n#fwHub .fe-dialog .fe-clock+form>button:last-child{background:transparent;color:#becbc5;font-size:14px}\n@media(max-width:300px){#fwHub .fe-dialog .fe-clock+form .fe-cols{flex-direction:column}}\n\n#fwHub .fw-app-info details>summary{display:list-item;cursor:pointer;min-height:44px;box-sizing:border-box;padding:12px 0;font:600 15px/1.4 system-ui;color:inherit;text-wrap:pretty}\n\n#fwHub .fw-level{display:block;color:#f6faf8;background:#1e2625;border:0;border-radius:20px;margin:12px 0 20px;padding:0;overflow:hidden;font:15px/1.35 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-level summary{display:grid;grid-template-columns:clamp(72px,23vw,104px) minmax(0,1fr);align-items:center;gap:14px;cursor:pointer;padding:12px;list-style:none;position:relative;text-align:left}\n#fwHub .fw-level summary::-webkit-details-marker{display:none}\n#fwHub .fw-level summary:after{content:'+';position:absolute;right:14px;top:8px;color:#c5e1cd;font:20px system-ui}\n#fwHub .fw-level[open] summary:after{content:'−'}\n#fwHub .fw-level .fw-patch{display:block;width:100%;aspect-ratio:1;border-radius:0;background:url('./partner/fitinn-raenge.webp') no-repeat;background-size:400% 200%}\n#fwHub .fw-level strong{display:block;font:700 12px system-ui;letter-spacing:.13em;text-transform:uppercase;color:#bce9bf}\n#fwHub .fw-level summary b{display:block;font:700 clamp(19px,5.8vw,26px)/1.2 system-ui;letter-spacing:-.04em}\n#fwHub .fw-level small{display:block;margin:0;padding:0;font:13px/1.3 system-ui;color:#c7d4ce;text-transform:none;text-wrap:pretty}\n#fwHub .fw-level ol{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));list-style:none;padding:0 12px;gap:16px 6px}\n#fwHub .fw-level li{display:grid;justify-items:center;gap:3px;font-size:14px;text-align:center}\n#fwHub .fw-level li .fw-patch{max-width:76px;margin-bottom:4px}\n#fwHub .fw-level li[aria-current]{color:#beefbd}\n#fwHub .fw-level li[aria-current] .fw-patch{outline:2px solid #bee8c2;outline-offset:2px}\n#fwHub .fw-level li[aria-current]~li .fw-patch{filter:saturate(.68);opacity:.75}\n#fwHub .fw-level p{margin:12px 16px 18px;font:14px/1.45 system-ui;color:#d0d9d5;text-transform:none}\n#fwHub .fw-level summary progress{margin:8px 0 6px;height:5px}\n@media(min-width:480px){#fwHub .fw-level ol{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-level[open] ol{animation:spAppear .26s ease-out}\n #fwHub .fw-level summary progress{transform-origin:left;animation:fwRise .5s ease-out}\n @keyframes fwRise{from{transform:scaleX(.2);opacity:.3}}}\n#fwHub .fw-level progress{appearance:none;display:block;width:100%;height:7px;border:0;border-radius:8px;overflow:hidden;background:#374540}\n#fwHub .fw-level progress::-webkit-progress-bar{background:#374540}\n#fwHub .fw-level progress::-webkit-progress-value{background:var(--fw-mint)}\n#fwHub .fw-level progress::-moz-progress-bar{background:var(--fw-mint)}\n\n#fwHub .fw-daily{margin:18px 0;text-align:left;overflow-wrap:anywhere}\n#fwHub .fw-daily strong{color:var(--fw-mint);font-size:17px}\n#fwHub .fw-daily p{font-size:15px;line-height:1.45;margin:5px 0;text-wrap:pretty}\n#fwHub .fw-startb .fw-check small:not([hidden]){color:#c4cfcb!important;text-transform:none;letter-spacing:normal;font:400 14px/1.45 InterV,system-ui}\n#fwHub .fw-daily[hidden]{display:none}\n\n#fwHub .fw-coach .fw-themen{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 16px}\n#fwHub .fw-coach .fw-themen button{flex:1 0 auto;min-width:44px;width:auto;padding:0 8px;margin:0;background:#283330;color:#eef6f1;border:0;border-radius:12px;font-size:14px;font-weight:600}\n#fwHub .fw-coach .fw-themen button[aria-pressed=true]{background:#c2dfbd;color:#16201a}\n\n#fwHub .fw-unterbrochen{background:var(--fw-sheet);border-radius:18px;padding:16px 12px 12px;text-align:center;gap:8px}\n#fwHub .fw-unterbrochen :is(strong,small){grid-column:1/-1;text-wrap:balance}\n#fwHub .fw-unterbrochen strong{font-size:18px;line-height:1.2}\n#fwHub .fw-unterbrochen small{color:var(--fw-fg2);font-size:14px;margin-bottom:6px}\n#fwHub .fw-unterbrochen ~ :is(.fw-origin,.fw-ein,.fw-gurt),\n#fwHub .fw-unterbrochen ~ .fw-uhr > :not(#fwAbbruch),\n#fwHub .fw-unterbrochen ~ .fw-unten #fwOk{display:none!important}\n\n#fwHub .fe-dialog .fe-set-review{display:grid;gap:6px;padding:14px 16px;margin:0 0 8px;text-align:left;background:#22312d;color:#e8f4ec;border-radius:16px;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-set-review b{font:550 16px/1.35 InterV,system-ui;text-wrap:balance}\n#fwHub .fe-dialog .fe-set-review small{color:#c1d9cb;text-align:left;margin:0}\n#fwHub .fe-dialog .fe-history summary{cursor:pointer;min-height:44px;padding:12px 0;color:#c5e1b8;font:500 15px/1.35 system-ui;box-sizing:border-box;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-history .fe-row{display:grid;gap:3px;text-align:left;font-variant-numeric:tabular-nums}\n\n#fwHub .fe-dialog .fe-rest{position:sticky;top:0;z-index:3;background:#161c1b;flex-wrap:wrap;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0;color:#c4e1b8;font:600 clamp(20px,5vw,26px)/1.2 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-rest button{width:auto;min-height:44px;white-space:nowrap;margin:0}\n#fwHub .fe-dialog .fe-countdown strong{color:#fff}\n#fwHub .fe-dialog .fe-clock[hidden]{display:none}\n#fwHub .fe-dialog h2[tabindex=\"-1\"]:focus{outline:none}\n#fwHub .fe-dialog .fe-rest strong{font:inherit}\n\n#fwHub .fe-dialog .fe-clock.fe-stopped{display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:clamp(20px,5vw,26px);letter-spacing:-.02em}\n#fwHub .fe-dialog .fe-stopped span{font-size:15px;color:#c5d3cb;letter-spacing:0}\n#fwHub .fe-dialog .fe-stopped strong{font:inherit}\n\n#fwHub .fe-dialog .fe-exercise-log section{padding:10px 0;border-top:1px solid #ffffff20;font:500 15px/1.5 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-exercise-log section>div{display:grid;grid-template-columns:1fr auto;gap:0 10px;padding-top:6px}\n#fwHub .fe-dialog .fe-exercise-log section small{grid-column:1/-1;margin:0}\n#fwHub .fe-dialog .fe-exercise-log b{color:#c5e1b8}\n\n#fwHub .fe-dialog .fe-exercise-log section .fe-set-delta{font-weight:500;line-height:1.45;text-wrap:pretty;margin:3px 0 6px}\n\n#fwHub .fe-dialog .fe-recap{text-align:left;font-variant-numeric:tabular-nums;margin:6px 0 2px}\n#fwHub .fe-dialog .fe-recap summary{cursor:pointer;min-height:48px;box-sizing:border-box;padding:13px 0;color:#c5e1b8;font:600 15px/1.45 system-ui;text-wrap:pretty}\n#fwHub .fe-dialog .fe-recap>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding-block:9px;font:500 15px/1.45 system-ui;overflow-wrap:anywhere}\n#fwHub .fe-dialog .fe-recap>div small{grid-column:1/-1;margin:0}\n\n#fwHub #fwVorschlag[hidden]{display:none}\n\n#fwHub dialog.fw-zeitart .fw-drittelwerte small{font-size:12px;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-pulsvergleich{font:500 15px/1.45 system-ui;color:var(--fw-mint);margin:4px 0 6px;text-wrap:pretty}\n\n#fwHub .fe-dialog .fe-edit .fe-review-reason{color:#c5e1b8;line-height:1.45;text-wrap:pretty;margin:4px 0 12px}\n#fwHub .fe-dialog .fe-adjust-plan{color:#17221e;background:#c5e1b8;min-height:46px;margin:6px 0 12px}\n\n#fwHub .fe-dialog .fe-picker{box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:46px;padding:8px 4px;margin:2px 0 6px;border:0;background:#202927;color:#c5e1b8;font:500 16px/1.35 system-ui}\n#fwHub .fe-dialog .fe-motion summary{min-height:46px;box-sizing:border-box;padding:12px 0;cursor:pointer;color:#c5e1b8;font:500 15px/1.45 system-ui}\n#fwHub .fe-dialog .fe-motion-preview:empty{display:none}\n\n#fwHub .fe-dialog .fe-row .fe-rating-delta{display:block;color:#c5e1b8;font:500 14px/1.45 InterV,system-ui;text-wrap:pretty;margin:4px 0 8px}\n/* Satz eintragen mit einer Hand (Cowork 19.12.2026): Auf jedem Handy lag „Satz geschafft“ unterhalb des ersten Bildschirms\n   (320 × 568: 925 px, 390 × 844: 887 px). Die Leiste bleibt jetzt unten stehen, die Seite scrollt darüber. */\n#fwHub .fw-satzb>.fw-unten{position:sticky;bottom:0;z-index:3;margin:0 -20px;padding:12px 20px calc(env(safe-area-inset-bottom,0px) + 12px);\n background:var(--fw-bg,#1b2221);flex-direction:row;gap:8px}\n#fwHub .fw-satzb>.fw-unten #fwOk{flex:1.6}\n#fwHub .fw-satzb>.fw-unten #fwUeb{flex:1}\n#fwHub .fw-satzb{padding-bottom:0}\n/* Fußballvorlagen: Belege und Parameter (0.99.456) */\n.fe-info{display:grid;gap:6px;margin:12px 0;padding:12px;border:1px solid rgba(193,225,209,.14);border-radius:12px;background:#26312e}\n.fe-info p{margin:0;line-height:1.4}\n.fe-info .fe-beleg{color:#bed0c4;font-size:14px}\n.fe-info a{color:#bbd9b4;min-height:44px;display:inline-flex;align-items:center}\n\n#fiRunde{color-scheme:dark;box-sizing:border-box;width:min(94vw,540px);max-height:90dvh;padding:0;border:0;border-radius:24px;background:#14191a;color:#f5f8f6;font:500 16px/1.4 InterV,system-ui;overscroll-behavior:contain}\n#fiRunde::backdrop{background:#050908bf}\n#fiRunde header{position:relative;display:grid;align-content:end;padding:18px;min-height:110px;background:url(\"partner/fitinn-treff.webp\") 70% center/cover}\n#fiRunde h2{color:white;font:750 clamp(24px,6vw,34px)/1.1 InterV,system-ui;letter-spacing:-.045em;margin:4px 0}\n#fiRunde small{color:#c3e6ba;font-weight:750;letter-spacing:.14em}\n#fiRunde main{display:block;margin:0;padding:0 18px 8px;max-width:none}\n#fiRunde main>div,#fiRunde details>div{display:flex;align-items:center;justify-content:space-between;gap:12px}\n#fiRunde h3{margin:18px 0 12px;color:inherit;font:650 18px/1.2 InterV,system-ui}\n#fiRunde p{font:400 14px/1.45 InterV,system-ui;color:#c4cfce;margin:10px 0;overflow-wrap:anywhere}\n#fiRunde section{padding:14px;background:#202829;border-radius:18px;margin:12px 0}\n#fiRunde strong{font:650 19px/1.3 InterV,system-ui;font-variant-numeric:tabular-nums;color:#fff}\n#fiRunde label{flex:1;min-width:0;font:500 14px InterV,system-ui;color:#ccd5d3}\n#fiRunde button,#fiRunde select{width:100%;min-height:46px;border:0;border-radius:14px;font:650 16px InterV,system-ui;background:#c4e6b9;color:#152019;padding:10px;cursor:pointer}\n#fiRunde select{margin-top:5px;color:white;background:#293233}\n#fiRunde button:disabled{opacity:.5}\n#fiRunde button.fiQuiet{color:#c4e6b9;background:transparent;width:auto;padding:4px;font-size:14px}\n#fiRunde header button{position:absolute;right:10px;top:10px;background:#111a1bd9;color:white;font-size:24px;border-radius:50%;width:46px;padding:0}\n#fiRunde [role=status]{padding:0 18px 12px;margin:0;color:#ccedc8}\n\n#fiRunde summary{cursor:pointer;min-height:48px;display:flex;align-items:center;justify-content:space-between;color:#c4e6b9;font-weight:650}\n#fiRunde summary::after{content:'+';font-size:23px}\n#fiRunde details[open] summary::after{content:'−'}\n\n#fiRunde [hidden]{display:none!important}\n#fiRunde section>small{display:block;color:#b9dfa9;margin-bottom:6px}\n#fiRunde label{display:block;margin:9px 0}\n#fiRunde label.spTick{display:flex;align-items:center;gap:12px;min-height:44px;margin:0;color:white}\n#fiRunde input[type=checkbox]{width:21px;height:21px;flex:none;accent-color:#c4e6b9}\n#fiRunde input[type=number]{display:block;width:100%;box-sizing:border-box;font:600 16px InterV,system-ui;min-height:46px;background:#30393a;color:white;border:0;border-radius:12px;padding:10px}\n#fiRunde article{max-height:210px;overflow:auto;overscroll-behavior:contain}\n#fiRunde details{background:none;padding:0;border:0}\n#fiRunde details>summary{list-style:none}\n#fiRunde summary::-webkit-details-marker{display:none}\n#fiRunde select{min-width:0;box-sizing:border-box}\n#fiRunde .spScore{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 12px;margin:12px 0;font:500 15px InterV,system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#fiRunde .spScore progress{grid-column:1/-1;width:100%;height:8px;accent-color:#c4e6b9}\n#fiRunde .spScore span{color:#c4e6b9}\n#fiRunde section button.fiQuiet{display:block;width:100%;text-align:left}\n#fiRunde .spScore progress{appearance:none;border:0;border-radius:8px;overflow:hidden;background:#3a4546}\n#fiRunde .spScore progress::-webkit-progress-bar{background:#3a4546}\n#fiRunde .spScore progress::-webkit-progress-value{background:#c4e6b9;border-radius:8px}\n\n#fiRunde .spCrew,#fiRunde .spCrew>div:first-child,#fiRunde .spMission{display:flex;align-items:center}\n#fiRunde .spCrew{gap:12px;margin:16px 0}\n#fiRunde .spCrew>div:first-child span{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#c5e7b9;color:#16231b;font:750 13px InterV,system-ui;box-shadow:0 0 0 2px #202829}\n#fiRunde .spCrew>div:first-child span+span{margin-left:-9px;background:#a8cdf1}\n#fiRunde .spCrew>div:first-child span:nth-child(3){background:#ffc58c}\n#fiRunde .spCrew>div:last-child{min-width:0;overflow-wrap:anywhere}\n#fiRunde .spCrew>div:last-child span,#fiRunde .spMission span{display:block;color:#c3cfca;font-size:14px}\n#fiRunde .spCrew b{font-size:14px}\n#fiRunde .spMission{gap:clamp(10px,4vw,20px);padding:16px 0 8px;flex-wrap:wrap}\n#fiRunde .spDial{width:clamp(76px,22vw,98px);aspect-ratio:1;border-radius:50%;background:conic-gradient(#c0f6a4 var(--spFill),#3b4645 0);padding:6px;box-sizing:border-box}\n#fiRunde .spDial b{border-radius:50%;display:grid;place-items:center;width:100%;height:100%;background:#202829;color:#f5fff3;font:750 clamp(19px,5vw,25px) InterV,system-ui;letter-spacing:-.05em}\n#fiRunde .spMission>div+div{flex:1;min-width:120px}\n#fiRunde .spMission small{font-size:12px;color:#c0f6a4}\n#fiRunde .spMission>div+div b{display:block;font:750 21px InterV,system-ui;letter-spacing:-.035em}\n#fiRunde .spMarks{display:flex;gap:4px;margin-top:10px}\n#fiRunde .spMarks i{flex:1;height:4px;border-radius:4px;background:#45514e}\n#fiRunde .spMarks i.on{background:#c0f6a4}\n@media(prefers-reduced-motion:no-preference){#fiRunde .spMission{animation:spAppear .28s ease-out}@keyframes spAppear{from{opacity:0;transform:translateY(4px)}}}\n#fiRunde input[type=search]{box-sizing:border-box;width:100%;border:0;background:#293233;color:#fff;padding:12px 14px;min-height:46px;font:500 16px InterV,system-ui;border-radius:14px}\n#fiRunde input[type=search]::placeholder{color:#c3cfca}\n#fiRunde details>.spSelected{flex-wrap:wrap;justify-content:flex-start;gap:6px}\n#fiRunde .spSelected button{width:auto;min-height:44px;background:#233b30;color:#cef5cc;font-size:14px}\n#fiRunde .spInvited{box-shadow:inset 3px 0 #c4e6b9}\n#fiRunde .spSend{position:sticky;bottom:8px;z-index:1;box-shadow:0 6px 0 6px #14191a}\n#fiRunde .spSend:disabled{opacity:1;background:#37413f;color:#c3cfca}\n#fiRunde{scroll-padding-bottom:72px}\n\n@property --spFill{syntax:\"<percentage>\";inherits:false;initial-value:0%}\n#fiRunde .spWhen{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:6px 0 0;letter-spacing:-.04em}\n#fiRunde .spWhen b{font:760 clamp(27px,8vw,38px)/1.1 InterV,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.055em}\n#fiRunde .spWhen em{margin-left:auto;font:650 13px InterV,system-ui;letter-spacing:0;color:#c3e6ba}\n#fiRunde .spMission{--spColor:#bcf4ab;animation:none}\n#fiRunde .spMission[data-sport=Cardio]{--spColor:#83d7ff}\n#fiRunde .spMission.spWon{--spColor:#ffcf80}\n#fiRunde .spMission small{color:var(--spColor)}\n#fiRunde .spDial{position:relative;background:conic-gradient(var(--spColor) var(--spFill),#384342 0)}\n#fiRunde .spDial b{font-variant-numeric:tabular-nums}\n#fiRunde .spMarks i.on{background:var(--spColor);transform-origin:left}\n#fiRunde .spDial .spSpark{pointer-events:none;position:absolute;top:50%;left:50%;width:4px;height:7px;border-radius:1px;background:#ffcf80}\n#fiRunde .spDial .spSpark:nth-child(odd){background:#b6edbc}\n#fiRunde .spDial .spSpark:nth-child(3n){background:#96dbff}\n#fiRunde .spJoined[role=status]{background:#2c4035;color:#dcfcd0;border-radius:12px;padding:12px;font-weight:600;margin-bottom:12px}\n#fiRunde .spMission+.spScore{margin-top:16px}\n#fiRunde .spScore[data-sport=Cardio] progress::-webkit-progress-value{background:#83d7ff}\n#fiRunde .spScore.spReached progress::-webkit-progress-value{background:#ffcf80}\n@media(prefers-reduced-motion:no-preference){\n #fiRunde[open]{animation:spEnter .24s cubic-bezier(.2,.8,.25,1)}\n #fiRunde button{transition:transform .15s ease-out,background-color .15s ease-out}\n #fiRunde button:not(:disabled):active{transform:scale(.966)}\n #fiRunde details[open]>:not(summary){animation:spAppear .2s ease-out}\n @keyframes spEnter{from{opacity:0;transform:translateY(16px) scale(.985)}}\n}\n#fiRunde .spScore[data-sport=Cardio] span{color:#92dcff}\n#fiRunde .spScore.spReached span{color:#ffcf80}\n#fiRunde .spModeHint{line-height:1.4;margin:4px 0 16px}\n\n#sportFeed{box-sizing:border-box;width:min(100%,480px);max-width:100%;max-height:92dvh;background:#141819;color:#f5f8f6;padding:0 20px 28px;border:0;border-radius:26px;overflow:auto;overscroll-behavior:contain;font:16px/1.45 InterV,system-ui}\n#sportFeed::backdrop{background:#050807c9}\n#sportFeed header,#sportFeed main div{display:flex;align-items:center;justify-content:space-between;gap:8px}\n#sportFeed header{padding:22px 0}\n#sportFeed h2{margin:0;font:750 30px/1.2 InterV,system-ui;letter-spacing:-1.3px}\n#sportFeed header small{color:#c2edb7;text-transform:uppercase;letter-spacing:.14em;font-weight:700}\n#sportFeed button,button.spFotoImpuls,#fiRunde button.spFotoImpuls{font:650 15px InterV,system-ui;min-height:44px;padding:10px 16px;border:0;border-radius:24px;color:#c2edb7;background:#24332f;cursor:pointer}\nbutton.spFotoImpuls,#fiRunde button.spFotoImpuls{display:block;width:100%;margin:12px 0;white-space:normal}\n#sportFeed main div button:last-child{background:#c2edb7;color:#152019}\n#sportFeed button:disabled{opacity:.5}\n#sportFeed textarea,#sportFeed select{box-sizing:border-box;width:100%;border:0;background:#222b2b;color:inherit;padding:12px;border-radius:14px;font:16px InterV,system-ui;margin-bottom:10px}\n#sportFeed textarea{background:transparent;resize:vertical;font-size:19px;padding:8px 0;min-height:75px}\n#sportFeed textarea::placeholder,#sportFeed small,#sportFeed time{color:#b4c1bc}\n#sportFeed small{display:block;font-size:13px;margin-top:10px}\n#sportFeed img:not([hidden]){display:block;width:100%;max-height:48dvh;object-fit:contain;background:#101313;border-radius:16px;margin:12px 0}\n#sportFeed article{border-top:1px solid #35403e;padding:18px 0;overflow-wrap:anywhere}\n#sportFeed article p{white-space:pre-wrap;margin:6px 0}\n#sportFeed time{font-size:13px;margin-left:10px}\n#sportFeed article button{background:transparent;padding:0;color:#b4c1bc;font-weight:400}\n#sportFeed [role=status]{color:#c2edb7}\n@media(prefers-reduced-motion:no-preference){#sportFeed[open],#sportFeed article:first-child,#sportFeed img:not([hidden]){animation:spAppear .26s ease-out}}\n#sportFeed .feedReload{display:block;margin-left:auto;padding:0;background:transparent;font-size:14px}\n#sportFeed [hidden]{display:none}\n#sportFeed .spJubelOpt{display:flex;align-items:center;min-height:44px;gap:8px;font-size:13px;color:#d0dfd6}\n#sportFeed .spJubelOpt input{width:20px;height:20px;accent-color:#c2edb7}\n#sportFeed article .spJubel{color:#c2edb7;font-weight:650}\n#sportFeed h2,#fiRunde header h2{font-family:Heim,InterV,system-ui}\n#fiRunde header{background-color:#19201e}\n\n#fiRunde .spScore{--ink:#b6edc4;grid-template-columns:64px minmax(0,1fr);gap:14px}\n#fiRunde .spScore[data-sport=Cardio]{--ink:#80d7ff}\n#fiRunde .spScore.spReached{--ink:#ffd083}\n#fiRunde .spScore span,#fiRunde .spScore::before{grid-area:1/1;place-self:center}\n#fiRunde .spScore span{color:var(--ink);font:650 15px/1 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fiRunde .spScore::before{content:'';width:64px;aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--ink) var(--score),#354144 0);-webkit-mask:radial-gradient(closest-side,transparent 83%,black 86%)}\n#fiRunde .spScore progress{position:absolute;width:1px;height:1px;clip-path:inset(50%)}\n\nbutton.spNextSession{display:block;width:100%;margin:12px 0;min-height:48px;padding:12px 16px;border:0;border-radius:24px;color:#13211a;background:#bbd9b4;font:650 16px/1.3 InterV,system-ui;white-space:normal;cursor:pointer}\nbutton.spNextSession:focus-visible{outline:2px solid #bbd9b4;outline-offset:3px}\n\nbody button:has(>.sv-feed-count){position:relative}\nbody button>em.sv-feed-count{display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-width:22px;height:22px;padding:0 6px;margin-inline-start:5px;border-radius:20px;background:#bc3043;color:#fff;font:750 13px/1 InterV,system-ui;letter-spacing:0;vertical-align:middle;pointer-events:none;z-index:3}\n#panel-home button.hz-studio>em.sv-feed-count,#panel-home #p696entry button>em.sv-feed-count,#fwHub button>em.sv-feed-count{position:absolute;inset:8px 8px auto auto;box-shadow:0 0 0 2px #172020}\n#panel-home #p696entry button>em.sv-feed-count{inset:-8px -6px auto auto}\n\n#sportFeed article .spJubel[aria-disabled=true]{background:#243d31;color:#caf1d0;cursor:default}\n#sportFeed article .spJubel[aria-busy=true]{opacity:.65}\n\ndetails.fwClubNext{margin:12px 0;padding:0 16px;border:1px solid #354442;border-radius:18px;background:#182321;color:#f0f5f2;text-align:left}\ndetails.fwClubNext summary{padding:14px 0;font:650 15px/1.4 InterV,system-ui;white-space:normal;cursor:pointer}\ndetails.fwClubNext p,details.fwClubNext small{display:block;color:#cad6d2;font:450 14px/1.5 InterV,system-ui;white-space:normal;margin:0 0 12px}\ndetails.fwClubNext small:empty{display:none}\n\n/* Fit-Inn · Studio, Plan, Station und Rückblick */\n#fwHub .fw-b .fw-kabine h2,#fwHub .fw-b .fw-kabine>button,#fwHub .fw-startb>h2,#fwHub .fw-satzb>h2,#fwHub .fw-zeitart #fwSportTitel,#fwHub .fw-ergb>h2{\n font:800 clamp(26px,7.8vw,42px)/1.08 Heim,\"Arial Narrow\",system-ui;letter-spacing:0;font-synthesis:none;overflow-wrap:anywhere}\n#fwHub .fw-b .fw-kabine>button{padding:20px;justify-content:flex-end;min-height:clamp(168px,23svh,228px);text-transform:uppercase}\n#fwHub .fw-b .fw-kabine>button:before{background:linear-gradient(72deg,#0b1615eb,transparent 90%),linear-gradient(0deg,#10191899,transparent 72%)}\n#fwHub .fw-b .fw-kabine>button small{font:500 14px/1.35 InterV,system-ui}\n#fwHub .fw-b .fw-kabine>button span{font:700 14px/1.25 InterV,system-ui;padding:13px 18px;min-width:9rem;box-sizing:border-box;text-align:center;border-radius:22px;background:#c7dfbb}\n#fwHub .fw-startb>.fw-back{margin:0;padding:0;min-height:44px;font:650 15px InterV,system-ui}\n#fwHub .fw-b .fw-kopf2>span{display:flex;flex-wrap:wrap;justify-content:center;gap:3px 12px;min-width:0;font-variant-numeric:tabular-nums}\n#fwHub .fw-startb .fw-planbook{margin:15px 0;overflow:visible}\n#fwHub .fw-startb .fw-planbook>summary{list-style:none;padding:17px 44px 17px 16px;position:relative;background:linear-gradient(80deg,#081917f5,#0d181894),url('partner/fitinn-eigen.webp') center 55%/cover;border-radius:17px;color:#f1f5ef;line-height:1.35;overflow-wrap:anywhere}\n#fwHub .fw-planbook>summary::-webkit-details-marker{display:none}\n#fwHub .fw-planbook>summary:after{content:'';position:absolute;right:21px;top:42%;width:9px;height:9px;border:solid #c7dfbb;border-width:0 2px 2px 0;transform:rotate(45deg)}\n#fwHub .fw-planbook[open]>summary:after{transform:rotate(225deg)}\n#fwHub .fw-planbook progress{display:block;appearance:none;width:100%;height:5px;border:none;border-radius:3px;overflow:hidden;background:#5b6764;margin-top:12px;accent-color:#c7dfbb}\n#fwHub .fw-planbook progress::-webkit-progress-bar{background:#5b6764}\n#fwHub .fw-planbook progress::-webkit-progress-value{background:#c7dfbb}\n#fwHub .fw-planbook .fw-liste{gap:12px;counter-reset:paar}\n#fwHub .fw-planbook .fw-liste li{padding:12px;border-radius:16px;background:#24302e;gap:0;min-width:0}\n#fwHub .fw-planbook .fw-liste li:before{position:static;content:attr(data-station);font:700 11px/1.5 InterV,system-ui;letter-spacing:.11em;text-transform:uppercase;color:#c7dfbb}\n#fwHub .fw-planbook .fw-liste li>span{display:flex;align-items:center;gap:7px;min-height:74px;padding:5px 0}\n#fwHub .fw-planbook .fw-liste li>span+span{border-top:1px solid #b5c5b62b}\n#fwHub .fw-planbook .fw-liste li>span>b{min-width:0;overflow-wrap:anywhere}\n#fwHub .fw-planbook .fw-liste button.fw-planbild:not([hidden]){min-width:0;font:600 15px/1.35 InterV,system-ui;gap:10px}\n#fwHub .fw-planbook .fw-planbild img{width:clamp(62px,19vw,108px);height:72px;background:radial-gradient(ellipse,#475753,#182120);border-radius:11px}\n#fwHub .fw-planbook .fw-liste em{font:600 12px/1.3 InterV,system-ui;font-variant-numeric:tabular-nums;padding:6px;border-radius:9px;background:#17201f;color:#c7d7cf}\n#fwHub .fw-planbook .fw-liste .ok em{color:#13241a;background:#c7dfbb}\n#fwHub .fw-satzb .fw-fig:not([hidden]){border-radius:19px;background:radial-gradient(ellipse at 50% 80%,#384844,#18211f 80%)}\n#fwHub .fw-satzb .fw-uhr,#fwHub .fw-zeitart [role=timer],#fwHub .fw-ergb{font-variant-numeric:tabular-nums}\n#fwHub .fw-zeitart #fwSportTitel,#fwHub .fw-ergb>h2,#fwHub .fw-b .fw-recap>summary{padding:22px 18px;border-radius:16px;background:linear-gradient(90deg,#0d1819f2,#10181780),var(--fit-photo,url('partner/fitinn-kabine.webp')) 65% center/cover;color:#f1f5ef}\n#fwHub .fw-zeitart[data-studio=cardio]{--fit-photo:url('partner/fitinn-cardio.webp')}\n#fwHub .fw-zeitart[data-studio=kurs]{--fit-photo:url('partner/fitinn-rolle.webp')}\n#fwHub .fw-startb .fw-treff>summary{background:linear-gradient(90deg,#101919f2,#10191966),url('partner/fitinn-treff.webp') center/cover;border-radius:16px;padding:18px}\n#fwHub .fw-b :is(button,summary):focus-visible{outline:3px solid #c7dfbb;outline-offset:-3px}\n@media(min-width:850px){#fwHub .fw-planbook .fw-liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr))}}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-planbook[open] .fw-liste li{animation:fitStation .22s ease-out backwards}#fwHub .fw-planbook>summary:after{transition:transform .18s ease}@keyframes fitStation{from{transform:translateY(4px);opacity:.7}}}\n\n#fwHub .fw-planbook>p{margin:14px 0 16px;line-height:1.55;color:#c6d3cd}\n#fwHub .fw-startb .fw-planbook .fw-liste{margin-top:14px}\n@media(max-width:360px){#fwHub .fw-b.fw-satzb>.fw-unten{margin-inline:-16px;padding-inline:16px}}\n\n\n/* Fit-Inn · Bewegungsablauf in voller Breite */\n#fwHub .fw-startb .fw-plan-title{font-size:clamp(28px,6vw,36px);line-height:1.04;margin:0}\n#fwHub .fw-startb:has(.fw-lead-art)>.fw-unten{padding:0;background:transparent}\n#fwHub .fw-startb .fw-origin[data-fw-next] strong{font:700 clamp(20px,5vw,25px)/1.13 InterV,system-ui;text-wrap:balance;margin:3px 0 0}\n#fwHub .fw-startb [data-fw-next] .fw-lead-art,#fwHub .fe-dialog .fe-photo,#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-fig:not(.fw-fehlbild){\n width:100%;height:clamp(158px,49vw,300px);max-height:34svh;display:block;padding:0;overflow:hidden;border:0;border-radius:20px;\n background:radial-gradient(ellipse at 50% 88%,#485852 0%,#273531 55%,#202c29 100%);color:#eaf1ec;cursor:zoom-in}\n#fwHub .fw-startb [data-fw-next] .fw-lead-art{margin:0 0 10px;grid-column:1/-1}\n#fwHub .fw-satzb .fw-fig[hidden],#fwHub .fe-dialog .fe-photo[hidden]{display:none!important}\n#fwHub .fw-startb .fw-lead-art img,#fwHub .fe-dialog .fe-photo img{width:100%;height:100%;object-fit:contain;display:block}\n#fwHub .fe-dialog .fe-motion .fe-photo{margin-top:10px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen)>h2{font:700 clamp(22px,5.6vw,30px)/1.12 InterV,system-ui;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-satzb .fw-empf p:empty{display:none}\n#fwHub .fw-satzb .fw-uhr #fwMessinfo{font-size:13px;line-height:1.4}\n\n#fwHub .fw-startb>.fw-origin[data-fw-next]{margin:0;color:#c3d6c9}\n#fwHub .fw-planbook .fw-liste li>span:has(.fw-planbild img){position:relative;padding-block:12px}\n#fwHub .fw-planbook .fw-liste button.fw-planbild:has(img){display:grid;grid-template-columns:1fr;width:100%;text-align:left}\n#fwHub .fw-planbook .fw-liste button.fw-planbild img{width:100%;height:clamp(135px,43vw,245px);object-fit:contain;display:block}\n#fwHub .fw-planbook .fw-liste button.fw-planbild b{padding-right:60px;overflow-wrap:anywhere}\n#fwHub .fw-planbook .fw-liste li>span:has(.fw-planbild img) em{position:absolute;right:0;bottom:12px;pointer-events:none}\n\n#fwHub .fw-sportpuls{margin:8px 0;padding:10px 12px;border-radius:16px;background:#23312f;color:#eaf3ea;font:500 14px/1.4 InterV,system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#fwHub .fw-sportpuls .fw-sensor{padding:0;margin:0;background:transparent;border:0}\n#fwHub .fw-sportpuls .fw-sensor>summary{display:none}\n#fwHub .fw-sportpuls .fw-sensor>section{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 8px;padding:0}\n#fwHub .fw-sportpuls [hidden],#fwHub .fw-sportpuls [role=status]:empty{display:none!important}\n#fwHub .fw-sportpuls .fw-sensor strong{font:700 21px/1.2 InterV,system-ui;letter-spacing:-.03em;color:#e3ffce;text-align:left;margin:0}\n#fwHub .fw-sportpuls .fw-sensor button{grid-area:1/2/3/3;width:auto;min-height:44px;font:600 14px/1.3 InterV,system-ui;background:#c7dfbb;color:#17241e;padding:9px 12px;margin:0}\n#fwHub .fw-sportpuls .fw-sensor p{margin:0;font:inherit;color:#cadad3}\n#fwHub .fw-sportpuls [role=status]{grid-column:1}\n#fwHub .fw-sportpuls .hz-sensor-help{grid-column:1/-1;font:inherit;margin:0;padding:0}\n#fwHub .fw-sportpuls .hz-sensor-help summary{min-height:44px;line-height:44px;cursor:pointer;font-size:14px}\n#fwHub .fw-sportpuls :is(input,select){display:block;width:100%;box-sizing:border-box;font-size:16px;min-height:44px}\n#fwHub .fw-sportpuls .fw-live-zone{grid-column:1;color:#e1fbcf}\n\n#fwHub .fw-zeitart .fw-sync-fold>summary{cursor:pointer;min-height:44px;padding:12px 0;box-sizing:border-box;font:600 14px/1.4 InterV,system-ui;color:#c7dfbb}\n#fwHub .fw-sportpuls .fw-sensor>section{text-align:left}\n#fwHub .fw-sportpuls .fw-sensor strong:not([hidden])~[role=status]{display:none}\n#fwHub .fw-sportpuls .fw-sensor>section:has(strong[hidden]) button{grid-area:auto;grid-column:1/-1}\n#fwHub .fw-sportpuls .fw-sensor>section:has(strong[hidden]) [role=status]{grid-column:1/-1}\n#fwHub .fw-sportpuls .hz-sensor-help summary{line-height:1.4;display:flex;align-items:center;justify-content:space-between}\n#fwHub .fw-sportpuls .hz-sensor-help summary:after{content:'+'}\n#fwHub .fw-sportpuls .hz-sensor-help[open] summary:after{content:'−'}\n\n#fwHub .fw-zeitart[data-studio]{--pad:clamp(16px,5vw,25px);padding:0 var(--pad) var(--pad);background:#151c1c;max-height:92dvh;font-family:InterV,system-ui}\n#fwHub .fw-zeitart[data-studio=kurs]{--fit-photo:url('partner/fitinn-treff.webp')}\n#fwHub .fw-zeitart .fw-studio-cover{display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;text-align:left;min-height:clamp(120px,20svh,188px);margin:0 calc(-1 * var(--pad));box-sizing:border-box;padding:26px var(--pad) 14px;background:linear-gradient(0deg,#151c1c 0%,#151c1c5e 42%,transparent 100%),linear-gradient(90deg,#0b1415b8,transparent 90%),var(--fit-photo) center 48% / cover}\n#fwHub .fw-zeitart .fw-studio-cover small{color:#d5f3b9;font:750 12px/1.3 InterV,system-ui;letter-spacing:.13em}\n#fwHub .fw-zeitart .fw-studio-cover #fwSportTitel{margin:4px 0 0;padding:0;background:none;font:800 clamp(32px,8vw,42px)/1 Heim,InterV,system-ui;letter-spacing:-.02em;max-width:95%;text-wrap:balance}\n#fwHub .fw-zeitart[data-studio] [role=timer]{font:650 clamp(42px,12vw,62px)/1.12 InterV,system-ui;letter-spacing:-.055em;font-variant-numeric:tabular-nums;color:#f5f6ef;margin:6px 0 16px}\n#fwHub .fw-zeitart[data-studio] [data-main]{min-height:56px;border-radius:17px;background:#bbd9b4;color:#152115;font:720 17px/1.2 InterV,system-ui}\n#fwHub .fw-zeitart[data-studio] :is([data-info],[data-close]){font:500 14px/1.45 InterV,system-ui;color:#c3d0ca}\n#fwHub .fw-sportpuls{background:linear-gradient(115deg,#273931,#1e2c29);padding:12px 16px;text-align:left}\n#fwHub .fw-sportpuls svg{width:100%;height:auto;color:#c4efa8;margin:2px 0 8px}\n#fwHub .fw-sportpuls .fw-sensor strong:not([hidden]){font:700 24px/1.12 InterV,system-ui;letter-spacing:-.04em}\n#fwHub .fw-sportpuls .fw-sensor strong:not([hidden]):before{content:'♥';margin-right:7px;font-size:16px;color:#ff9481;vertical-align:3px}\n#fwHub .fw-sportpuls .fw-sensor strong:not([hidden])~button{background:#ffffff12;color:#e3f2e7}\n#fwHub .fw-sportpuls>span{display:block;color:#cadbd3;font:540 14px/1.4 InterV,system-ui}\n#fwHub .fw-sportpuls .hz-sensor-help summary{color:#bacbc2;font-size:13px;font-weight:550}\n#fwHub .fw-sportpuls .fw-watch-zones summary{min-height:44px;cursor:pointer}\n#fwHub .fw-sportpuls .fw-watch-zones p{font-size:14px;line-height:1.45;color:#c5d5ce;margin:0 0 12px}\n#fwHub .fw-sportpuls .fw-watch-zones label{display:grid;grid-template-columns:1fr 82px;align-items:center;gap:12px;font-size:14px}\n#fwHub .fw-sportpuls .fw-watch-zones input{width:100%;min-height:44px;border:1px solid #536e61;background:#14201c;border-radius:12px;text-align:center;color:#e5f7df;font:650 17px/1.2 InterV,system-ui}\n#fwHub .fw-sportpuls:has(.fw-watch-zones) .fw-sensor button{border:0;border-radius:22px;min-height:44px;padding-inline:14px;font:600 14px/1.3 InterV,system-ui}\n#fwHub .fw-sportpuls .hz-sensor-help:not([open]){margin-bottom:-7px}\n#fwHub .fw-zeitart .fw-sync-fold{margin-top:8px}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-zeitart .fw-studio-cover{animation:fwStudioIn .32s ease-out both}@keyframes fwStudioIn{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}}\n\n/* Trainingsrückblick. Phasen und Messlücken bleiben auch ohne Farbe lesbar. */\n#fwHub dialog.fw-zeitart output .fw-messphase{\n --phase-image:url('partner/fitinn-eigen.webp');\n margin:10px 0;padding:16px;border-radius:18px;isolation:isolate;\n background:linear-gradient(90deg,#0d181afc 0%,#0d181ae8 48%,#0d181a99),var(--phase-image) 68% center/cover;\n font-family:InterV,system-ui,sans-serif\n}\n#fwHub dialog.fw-zeitart output .fw-messphase[data-phase=cardio]{--phase-image:url('partner/fitinn-cardio.webp')}\n#fwHub dialog.fw-zeitart .fw-messphase strong{font:700 19px/1.3 InterV,system-ui,sans-serif;letter-spacing:-.02em;color:#e5f4e3}\n#fwHub dialog.fw-zeitart .fw-messphase small{color:#d8e2df}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-messwert{color:#e0eae5}\n#fwHub dialog.fw-zeitart .fw-drittel .fw-drittelwerte{gap:6px;padding:10px 0 6px}\n#fwHub dialog.fw-zeitart .fw-drittelwerte span{display:grid;min-width:0;gap:4px;padding:10px 6px;border-radius:12px;background:#202e2c;text-align:center;color:#e6eeed;font:500 13px/1.4 InterV,system-ui,sans-serif}\n#fwHub dialog.fw-zeitart .fw-drittelwerte b{font:700 22px/28px InterV,system-ui,sans-serif;color:#f2f7f6;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-drittelwerte i{display:block;height:5px;border-radius:4px;background:linear-gradient(90deg,#92dfd3 var(--fw-pulse),#3b4e4b var(--fw-pulse))}\n#fwHub dialog.fw-zeitart .fw-drittelwerte .fw-ohne-puls i{background:repeating-linear-gradient(120deg,#788581 0 2px,transparent 2px 6px)}\n#fwHub dialog.fw-zeitart .fw-ohne-puls b{color:#d4dcd9;font-size:15px;font-weight:550}\n#fwHub dialog.fw-zeitart .fw-drittel .fw-pulsumfang{margin-bottom:16px}\n\n#fwHub dialog.fw-zeitart button.fw-log-read:not(:disabled){background:#c6e7c2;color:#132413;font-weight:680}\n#fwHub dialog.fw-zeitart button.fw-log-journal,\n#fwHub dialog.fw-zeitart button[data-nachpruefen]{\n background:transparent;color:#d9ebe1;border:1px solid #495750;min-height:44px;font:550 14px/1.35 InterV,system-ui,sans-serif;\n}\n#fwHub dialog.fw-zeitart button[data-nachpruefen]:not([aria-label]){border-color:transparent;text-decoration:underline;text-underline-offset:4px}\n\n#fwHub .fw-startb:has(.fw-lead-art)>.fw-unten:has(>#fwLos:only-child){\n position:sticky;bottom:env(safe-area-inset-bottom,0px);z-index:3;\n background:#1b2221;border-radius:0;box-shadow:0 -4px 0 #1b2221\n}\n#fwHub .fw-startb:has(#fwLos:only-child) :is(button,summary,input){scroll-margin-bottom:76px}\n@media(max-height:700px){\n #fwHub .fw-startb [data-fw-next] .fw-lead-art{max-height:clamp(112px,calc(100svh - 510px - env(safe-area-inset-bottom,0px)),158px)}\n}\n\n#fwHub .fw-kabine .fw-health-entry{grid-column:1/-1}\n#fwHub .fw-kabine .fw-health-entry button{display:flex;align-items:center;gap:12px;min-height:44px;background:transparent;color:#ffb473;border:0;padding:0 6px;font:650 16px/1.3 InterV,system-ui}\n#fwHub .fw-kabine .fw-health-entry button::after{content:'';width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg)}\n\n#fwHub .fw-kabine .fw-teamlive{position:relative}\n#fwHub .fw-teamlive>h2{padding-right:54px;min-height:44px;margin-bottom:8px}\n#fwHub .fw-teamextras>summary{position:absolute;right:0;top:0;display:grid;place-items:center;cursor:pointer;list-style:none;width:46px;height:46px;border-radius:50%;background:#ffffff0d;color:#eef6ef}\n#fwHub .fw-teamextras>summary::-webkit-details-marker{display:none}\n#fwHub .fw-teamextras[open]>summary{color:#16231c;background:#c7dfbb}\n#fwHub .fw-teamextras[open]>summary path{d:path(\"M5 5L19 19M5 19L19 5\")}\n#fwHub .fw-teamextras>summary:focus-visible{outline:2px solid #c7dfbb;outline-offset:3px}\n#fwHub .fw-teamextras[open]{padding:12px 0;border-bottom:1px solid #ffffff20}\n#fwHub .fw-teamextras .fwTeamLevel{margin:8px 0 0;padding:0}\n\n/* Pump Club – Abschluss. Ein Bild, eine Bilanz, darunter die persönlichen Details. */\n#fwHub .fw-ergb{--finish-accent:#ffb36b}\n#fwHub .fw-ergb .fw-finish{min-width:0;overflow:hidden;border-radius:20px;background:#232c2a;box-shadow:inset 0 0 0 1px #ffffff0d}\n#fwHub .fw-ergb .fw-finishbild{position:relative;display:grid;align-content:space-between;gap:6px;min-height:148px;padding:18px 18px 12px;text-align:left;background:linear-gradient(95deg,#101614e6 0%,#1016148a 46%,#10161400 85%),linear-gradient(0deg,#232c2a,transparent 46%),url(\"partner/pump-finish-696.webp\") 59% center/cover}\n#fwHub .fw-ergb .fw-finishclub{display:flex;align-items:center;gap:8px;color:var(--finish-accent);font:800 11px/1.3 InterV,system-ui;letter-spacing:.13em;text-transform:uppercase}\n#fwHub .fw-finishclub:before{content:\"\";width:16px;height:12px;transform:skewX(-24deg);background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 6px)}\n#fwHub .fw-ergb .fw-finish h2{max-width:82%;overflow-wrap:normal;word-break:normal;text-wrap:balance;color:#f6f7f3;font:800 clamp(24px,6.6vw,32px)/1.07 Heim,InterV,system-ui;letter-spacing:0;text-align:left}\n#fwHub .fw-ergb .fw-finish .fw-pkt{display:grid;justify-items:start;gap:2px;text-align:left;padding:5px 0 0}\n#fwHub .fw-ergb .fw-finish #fwPkt{font:800 clamp(60px,17vw,80px)/.95 Heim,system-ui;color:var(--finish-accent);letter-spacing:-.02em}\n#fwHub .fw-ergb .fw-finish .fw-pkt span{font:600 12px/1.4 InterV,system-ui;color:#eeeae2;letter-spacing:.015em;text-transform:none}\n#fwHub .fw-ergb .fw-finish .fw-drei{display:flex;gap:0;align-items:center;padding:10px 0 16px}\n#fwHub .fw-ergb .fw-finish .fw-drei>div{flex:1;min-width:0;border-radius:0;padding:0 3px}\n#fwHub .fw-ergb .fw-finish .fw-drei>div:nth-child(2){flex:1.28}\n#fwHub .fw-ergb .fw-finish .fw-drei>div+div{border-inline-start:1px solid #ffffff20}\n#fwHub .fw-ergb .fw-finish .fw-drei b{font:750 clamp(18px,5vw,24px)/1.25 InterV,system-ui;letter-spacing:-.035em;font-variant-numeric:tabular-nums}\n#fwHub .fw-ergb .fw-finish .fw-best b{color:var(--finish-accent)}\n#fwHub .fw-ergb .fw-finish .fw-drei span{font:500 12px/1.4 InterV,system-ui;color:#c1cdc5}\n#fwHub .fw-ergb .fw-planstrich{gap:3px;margin:8px 2px 0}\n#fwHub .fw-ergb .fw-planstrich i{height:5px;transform:skewX(-16deg);border-radius:1px}\n#fwHub .fw-ergb .fw-planstrich .voll{background:var(--finish-accent)}\n#fwHub .fw-ergb .fw-planstrich+p,#fwHub .fw-ergb .fw-teilbilanz{font-size:13px;text-align:left}\n#fwHub .fw-ergb .fw-heute .fw-note,#fwHub .fw-ergb .fw-cool{text-align:left;border-block:1px solid var(--fw-li);padding:0}\n#fwHub .fw-ergb .fw-cool summary{cursor:pointer;min-height:44px;padding:12px 0;box-sizing:border-box}\n#fwHub .fw-ergb :is(.fw-cool,.fw-note)[open] p{padding-bottom:14px;text-align:left;text-wrap:pretty}\n#fwHub .fw-ergb .fw-zeiten{font-size:14px}\n#fwHub .fw-ergb .fw-zeiten p{font-size:12px}\n#fwHub .fw-ergb .fw-finishlast{display:flex;justify-content:space-between;font-size:14px}\n#fwHub .fw-ergb [data-health-write]{border:1px solid var(--fw-li);border-radius:13px;min-height:46px;color:var(--fw-fg);background:var(--fw-sheet);font:650 15px/1.4 InterV,system-ui}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-ergb .fw-finish{animation:fitStation .26s ease-out backwards}}\n\n/* Pump Club | Start */\n#fwHub:has(>.fw-startb:not(.in-kabine)){\n background:linear-gradient(180deg,#0b100f55,#10141446 22%,#101414e8 51%,#101414 70%),linear-gradient(90deg,#090e0fc2,transparent 90%),url(\"partner/pump-raum.webp\") center 20%/cover no-repeat #101414!important\n}\n#fwHub .fw-startb:not(.in-kabine)>.fw-auge{color:#ffbd80;letter-spacing:.14em;text-shadow:0 1px 5px #000}\n#fwHub .fw-startb:not(.in-kabine) .fw-x{display:grid;place-items:center;min-width:44px;min-height:44px;padding:0!important;font-size:0!important;background:#101414b8!important;border-radius:50%!important}\n#fwHub .fw-startb:not(.in-kabine) .fw-x:before{content:'×';font:300 28px/1 system-ui;color:#fafaf7}\n#fwHub .fw-startb:not(.in-kabine)>.fw-sportwahl{background:#121817dc;box-shadow:inset 0 0 0 1px #ffffff20;margin-bottom:4px}\n#fwHub .fw-startb:not(.in-kabine)>.fw-sportwahl span{background:#ffbc7e;color:#191c1b}\n#fwHub .fw-startb:not(.in-kabine)>h2{font:800 clamp(30px,8vw,42px)/1.04 Heim,InterV,sans-serif;letter-spacing:-.02em;text-shadow:0 1px 10px #000}\n#fwHub .fw-startb:not(.in-kabine) [data-fw-next] .fw-lead-art{background:radial-gradient(ellipse at 50% 95%,#c77d4040,transparent 72%),#0e161784;box-shadow:inset 0 0 0 1px #ffffff1a;max-height:min(28svh,200px)}\n#fwHub .fw-startb:not(.in-kabine) .fw-lead-art img{filter:drop-shadow(0 4px 5px #0008)}\n#fwHub .fw-startb:not(.in-kabine) .fw-check button[data-mode]:not([aria-pressed=true]){background:#ffffff0d!important;box-shadow:inset 0 0 0 1px #ffffff19!important}\n#fwHub .fw-startb:not(.in-kabine):has(.fw-lead-art)>.fw-unten:has(>#fwLos:only-child){background:#101414;box-shadow:0 -4px 0 #101414}\n@media(max-height:740px){\n #fwHub .fw-startb:not(.in-kabine) [data-fw-next] .fw-lead-art{max-height:clamp(112px,calc(100svh - 510px - env(safe-area-inset-bottom,0px)),158px)}\n}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-startb:not(.in-kabine) .fw-lead-art img{animation:fwLiftIn .32s cubic-bezier(.2,.8,.2,1) backwards}\n #fwHub .fw-startb:not(.in-kabine) :is(.fw-sportwahl button,.fw-check button,#fwLos){transition:scale .16s ease-out,background-color .16s ease-out}\n #fwHub .fw-startb:not(.in-kabine) :is(.fw-sportwahl button,.fw-check button,#fwLos):enabled:active{scale:.975}\n @keyframes fwLiftIn{from{transform:translateY(7px) scale(.97);opacity:0}}\n}\n\n/* 696 Pump Club · Die Bewegungsabbildung bleibt unbeschnitten, der Timer erhält einen eigenen Fokus. */\n#fwHub:has(>.fw-b.fw-satzb){\n background:linear-gradient(180deg,#101414ad,#101414f5 min(48svh,410px),#101414),url(\"partner/pump-rack.webp\") 50% 12%/cover no-repeat #101414!important\n}\n#fwHub .fw-b.fw-satzb>.fw-bahn{height:4px;background:#ffffff1a;border-radius:1px;transform:skewX(-18deg)}\n#fwHub .fw-b.fw-satzb>.fw-bahn i{background:linear-gradient(90deg,#eb8745,#ffd49e)}\n#fwHub .fw-b.fw-satzb>.fw-paar{color:#ffbf88;letter-spacing:.11em;font:720 12px/1.35 InterV,system-ui;text-transform:uppercase}\n#fwHub .fw-b.fw-satzb:not(.fw-live,.fw-bestaetigen)>.fw-fig:not(.fw-fehlbild,[hidden]){\n background:radial-gradient(ellipse at 50% 92%,#49433a 0%,#282d2c 54%,#191e1e 96%);\n box-shadow:inset 0 0 0 1px #ffffff12,0 6px 16px #0002;border-radius:18px\n}\n#fwHub .fw-b.fw-satzb:not(.fw-live,.fw-bestaetigen)>h2{\n font:800 clamp(26px,7vw,34px)/1.07 Heim,InterV,system-ui;letter-spacing:-.02em;color:#f9f8f2;text-wrap:balance;margin:4px 0 0\n}\n#fwHub .fw-b.fw-satzb.fw-live #fwZeit{font:650 min(29vw,18svh,148px)/1.12 InterV,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.055em;color:#fff4e7;text-shadow:0 6px 30px #0006}\n#fwHub .fw-b.fw-satzb:not(.fw-bestaetigen) #fwMessen:not(:disabled){background:#ffbc7a;color:#161815;border-radius:15px}\n#fwHub .fw-b.fw-satzb .fw-ein .fw-zahl{background:linear-gradient(112deg,#282e2df5,#1e2322);border:1px solid #ffffff16;border-radius:15px}\n#fwHub .fw-b.fw-satzb .fw-ein .fw-zahl:focus-within{border-color:#ffb878}\n#fwHub .fw-b.fw-satzb .fw-ein .fw-zahl button{background:#ffffff0f;color:#ffd2aa}\n#fwHub .fw-b.fw-satzb .fw-ein .fw-zahl button:active{background:#ffbc7a;color:#181917}\n#fwHub .fw-b.fw-satzb>.fw-unten{background:linear-gradient(0deg,#101414 84%,transparent)}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-satzb .fw-ein button,#fwHub .fw-satzb #fwMessen{transition:transform .12s ease-out}\n #fwHub .fw-satzb .fw-ein button:active:not(:disabled),#fwHub .fw-satzb #fwMessen:active:not(:disabled){transform:scale(.965)}\n #fwHub .fw-b.fw-satzb:not(.fw-live,.fw-bestaetigen)>.fw-fig:not(.fw-fehlbild,[hidden]){animation:fwSatzBild .2s ease-out backwards}\n @keyframes fwSatzBild{from{opacity:0;transform:translateY(5px)}}\n}\n\n/* Pump Club – nur die aktive Satzpause. Der Timer behält fwPauseFit und die echte Restzeit. */\n#fwHub:has(>.fw-b.fw-pauseb){\n background:linear-gradient(180deg,#0d121380 0%,#10151436 25%,#101514e8 53%,#121716 75%),url(\"partner/pump-pause.webp\") 78% 12%/cover no-repeat #121716!important\n}\n#fwHub .fw-pauseb .fw-kopf2 .fw-x{\n color:#f2f5ef;background:#101615b8;border-radius:22px;padding-inline:12px;min-height:44px\n}\n#fwHub .fw-pauseb .fw-kopf2 .fw-x[data-fw-zu]{font-size:0!important;min-width:44px;padding:0}\n#fwHub .fw-pauseb .fw-x[data-fw-zu]::before{content:'×';font:300 28px/1 system-ui}\n#fwHub .fw-pauseb #fwTon[aria-pressed=true]{color:#ffcb98}\n#fwHub .fw-pauseb .fw-ring #fwPhase{font:650 14px/1.45 InterV,system-ui;color:#fff4e8;text-shadow:0 1px 5px #000}\n#fwHub .fw-pauseb #fwPhase::before{background:conic-gradient(#ffb46c var(--charge),#ffffff36 0)}\n#fwHub .fw-pauseb .fw-final #fwPhase::before{background:conic-gradient(var(--fw-mint) var(--charge),#ffffff36 0)}\n#fwHub .fw-pauseb .fw-ring #fwSek{text-shadow:0 4px 28px #080c0bbd}\n#fwHub .fw-pauseb .fw-naechst b{font-family:Heim,InterV,system-ui;font-weight:800;letter-spacing:-.02em;color:#f5f7f3}\n#fwHub .fw-pauseb .fw-naechst small{color:#ffc081;font-size:14px;font-weight:600}\n#fwHub .fw-pauseb .fw-check{gap:6px;padding-block:6px}\n#fwHub .fw-pauseb .fw-check .fw-vorher{color:#c3ceca;line-height:1.35}\n#fwHub .fw-pauseb .fw-check>div button:not([aria-pressed=true]){\n background:#ffffff0b;box-shadow:inset 0 0 0 1px #ffffff17;color:#e3eae6;font-weight:550\n}\n#fwHub .fw-pauseb .fw-check>div #fwStopp{color:#ffafa2;background:#ff927910}\n#fwHub .fw-pauseb #fwWeiter.fw-jetzt{animation:none;box-shadow:inset 0 0 0 2px var(--fw-mint)}\n@media(max-width:360px){\n #fwHub .fw-pauseb .fw-check>div button{font-size:13px;padding-inline:3px}\n}\n@media(min-width:700px){\n #fwHub:has(>.fw-b.fw-pauseb){background-position:center,center 19%!important}\n}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-pauseb .fw-naechst{animation:fwNextSetIn .26s ease-out backwards}\n #fwHub .fw-pauseb .fw-ring #fwSek{transition:color .22s}\n #fwHub .fw-pauseb .fw-check button{transition:background-color .16s,color .16s}\n @keyframes fwNextSetIn{from{opacity:0;transform:translateY(6px)}}\n}\n#fwHub .fw-pauseb .fw-unten [data-plancheck]{grid-column:1/-1}\n#fwHub#fwHub .fw-b.fw-pauseb .fw-unten button[data-plancheck][hidden]{display:none!important}\n\n#fwHub:has(>.fw-ergb){background:linear-gradient(180deg,#0d121233,#101414f5 min(48vh,400px),#101414),url(\"partner/pump-finish-696.webp\") 70% top/auto max(48vh,400px) no-repeat #101414!important}\n#fwHub .fw-ergb .fw-finish{background:transparent;box-shadow:none;border-radius:0}\n#fwHub .fw-ergb .fw-finishbild{background:linear-gradient(90deg,#0d1212ad,transparent);padding-inline:10px;min-height:clamp(170px,30vh,300px)}\n#fwHub .fw-ergb .fw-drei{background:#151c1ded;border:1px solid #ffffff1a;border-radius:16px}\n@media(prefers-reduced-motion:no-preference){\n#fwHub .fw-ergb .fw-drei>div:not(.fw-best){animation:fwLiftIn .27s ease-out backwards}\n#fwHub .fw-ergb .fw-drei>div:nth-child(2){animation-delay:65ms}\n#fwHub .fw-ergb .fw-drei>div:nth-child(3):not(.fw-best){animation-delay:130ms}\n}\n\n#fwHub .fw-b:is(.fw-ergb,.fw-satzb)>.fw-kopf2 .fw-x[data-fw-zu]{display:grid;place-items:center;min-width:44px;min-height:44px;padding:0!important;font-size:0!important;background:#101414b8!important;border-radius:50%!important}\n#fwHub .fw-b:is(.fw-ergb,.fw-satzb)>.fw-kopf2 .fw-x[data-fw-zu]:before{content:'×';font:300 28px/1 system-ui;color:white}\n\n/* Nur bestätigte Sätze zeichnen sich ein. Keine Schleifen beim Training. */\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-ergb .fw-planstrich .voll,#fwHub .fw-satzb:not(.fw-live)>.fw-bahn i{\n  transform-origin:left center;animation:fwSetProgress .32s cubic-bezier(.2,.8,.2,1) backwards\n }\n #fwHub .fw-ergb .fw-planstrich .voll:nth-child(n+2){animation-delay:65ms}\n #fwHub .fw-ergb .fw-planstrich .voll:nth-child(n+3){animation-delay:120ms}\n #fwHub .fw-ergb .fw-planstrich .voll:nth-child(n+4){animation-delay:175ms}\n #fwHub .fw-ergb .fw-planstrich .voll:nth-child(n+5){animation-delay:230ms}\n #fwHub .fw-ergb .fw-planstrich .voll:nth-child(n+6){animation-delay:285ms}\n #fwHub .fw-ergb .fw-finishbild{overflow:hidden}\n #fwHub .fw-ergb .fw-finishbild:has(+.fw-drei .fw-best):after{\n  content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:linear-gradient(112deg,transparent 37%,#ffc67726 48%,#fff5cd38 50%,transparent 62%);\n  animation:fwPersonalBest .78s .39s ease-in-out both\n }\n @keyframes fwPersonalBest{from{transform:translateX(-110%)}to{transform:translateX(110%)}}\n @keyframes fwSetProgress{from{scale:0 1}}\n}\n\n/* Zeittraining · eigenständige Bühne, auch auf schmalen Geräten */\n#fwHub dialog.fw-zeitart[data-studio]{\n --studio:url(\"partner/pump-band.webp\");--side:max(var(--pad),calc((100vw - 460px)/2));\n width:100%;height:100dvh;max-height:100dvh;max-width:none;margin:0;border-radius:0;\n padding:env(safe-area-inset-top,0px) var(--side) calc(18px + env(safe-area-inset-bottom,0px));\n background:linear-gradient(180deg,#0e121313,#0e121300 12%,#101414e8 36%,#101414 58%),linear-gradient(90deg,#090e0fc4,transparent 83%),var(--studio) center top/cover no-repeat #101414;\n overflow:auto\n}\n#fwHub dialog.fw-zeitart[data-studio=kurs]{--studio:url(\"partner/pump-kurs.webp\")}\n#fwHub dialog.fw-zeitart[data-studio] .fw-studio-cover{background:none;min-height:clamp(124px,28svh,290px);padding-bottom:16px}\n#fwHub dialog.fw-zeitart[data-studio] .fw-studio-cover small{color:#ffc585;letter-spacing:.15em}\n#fwHub dialog.fw-zeitart[data-studio] #fwSportTitel{max-width:100%;font-size:clamp(32px,9vw,46px);text-wrap:balance;text-shadow:0 2px 12px #000b}\n#fwHub dialog.fw-zeitart[data-studio] [role=timer]{font:720 clamp(50px,min(17vw,10svh),88px)/1.08 InterV,system-ui;letter-spacing:-.015em;font-variant-numeric:tabular-nums;margin:6px auto 16px}\n#fwHub dialog.fw-zeitart[data-studio] [data-main]{border-radius:16px;box-shadow:0 5px 22px #0003}\n@media(min-aspect-ratio:1/1){\n #fwHub dialog.fw-zeitart[data-studio]{background-position:center,center,center 13%;background-size:cover,cover,100% auto}\n}\n@media(max-height:700px){#fwHub dialog.fw-zeitart[data-studio] .fw-studio-cover{min-height:116px}}\n@media(prefers-reduced-motion:no-preference){\n #fwHub dialog.fw-zeitart[data-studio][open] [role=timer]{animation:fwLiftIn .26s ease-out backwards}\n #fwHub dialog.fw-zeitart[data-studio] button:enabled:active{scale:.98}\n}\n\n#fwHub .fw-gurt .fw-watch-plot{display:block;width:100%;max-width:460px;margin:6px auto;color:var(--fw-akzent,#ffb269)}\n#fwHub .fw-gurt [data-kurve]:not([hidden]):has(.fw-watch-plot){display:block;flex:1 0 100%;order:-1;margin-bottom:6px;font-variant-numeric:tabular-nums;text-align:right}\n\n/* Die Sportauswahl bleibt eine Ebene. Nur der persönliche Kraftplan hat eine Hauptaktion. */\n#fwHub:has(>.in-kabine){background:radial-gradient(ellipse at 87% 0%,#3b3026,transparent 42%),#111716}\n#fwHub .fw-b.fw-startb.in-kabine{max-width:760px;padding:calc(8px + env(safe-area-inset-top,0px)) 13px calc(21px + env(safe-area-inset-bottom,0px));gap:5px}\n#fwHub .in-kabine .fw-kopf2 .fw-x[data-fw-zu]{font-size:0!important;padding:0!important;width:44px;height:44px;display:grid;place-items:center;background:transparent!important}\n#fwHub .in-kabine .fw-x[data-fw-zu]:before{content:'×';font:300 28px/1 InterV,system-ui;color:#fafaf7}\n#fwHub .in-kabine .fw-kabine{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-content:start}\n#fwHub .in-kabine .fw-kabine>:not(button),#fwHub .in-kabine .fw-kabine>.fw-mainlift{grid-column:1/-1}\n#fwHub .in-kabine .fw-kabine .fw-teamlive{margin:0}\n#fwHub .in-kabine .fw-kabine h2{display:flex;align-items:center;gap:8px;margin:0;min-height:46px;font:800 clamp(26px,7vw,34px)/1.05 Heim,InterV,system-ui;letter-spacing:-.02em;text-transform:uppercase}\n#fwHub .in-kabine .fw-kabine h2:before{content:'';flex:none;width:13px;height:21px;margin-inline:5px;transform:skew(-22deg);background:linear-gradient(90deg,#ffb36b 38%,transparent 38% 62%,#ffb36b 62%)}\n#fwHub .in-kabine .fw-kabine>button{margin:0;min-height:clamp(89px,13svh,144px);padding:13px;border-radius:13px;gap:3px;box-sizing:border-box;font:800 clamp(19px,5.6vw,27px)/1.1 Heim,InterV,system-ui;text-transform:none;letter-spacing:-.012em;overflow-wrap:normal;word-break:normal;hyphens:none;justify-content:flex-end;box-shadow:none;background:#202927}\n#fwHub .in-kabine .fw-kabine>button:before{background:linear-gradient(0deg,#080e0ef7,transparent 95%),linear-gradient(75deg,#10151580,transparent 80%)}\n#fwHub .in-kabine .fw-kabine>button small{font:500 13px/1.3 InterV,system-ui;color:#dfe6e2;margin:0}\n#fwHub .in-kabine .fw-kabine>button.fw-mainlift{min-height:clamp(168px,25svh,265px);padding:21px;gap:5px;font:800 clamp(32px,9vw,48px)/1 Heim,InterV,system-ui;text-transform:uppercase}\n#fwHub .in-kabine .fw-kabine>button.fw-mainlift:before{background:linear-gradient(75deg,#0b100ffd 2%,#080e0e92 52%,transparent 90%)}\n#fwHub .in-kabine .fw-kabine>button.fw-mainlift small{font-size:14px;overflow-wrap:anywhere}\n#fwHub .in-kabine .fw-kabine>button.fw-mainlift span{margin-top:8px;min-width:0;min-height:44px;padding:0 21px;display:flex;align-items:center;color:#241e19;background:#ffb773;border-radius:34px}\n#fwHub .in-kabine .fw-level{margin:0;background:transparent;border-radius:0}\n#fwHub .in-kabine .fw-level summary{display:block;padding:8px 34px 8px 5px}\n#fwHub .in-kabine .fw-level summary .fw-patch{display:none}\n#fwHub .in-kabine .fw-level summary div{display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px}\n#fwHub .in-kabine .fw-level summary b{font:700 14px/1.3 InterV,system-ui}\n#fwHub .in-kabine .fw-level summary strong{color:#ffbd80;font:700 13px/1.3 InterV,system-ui;letter-spacing:.03em}\n#fwHub .in-kabine .fw-level summary progress{flex:1;min-width:44px;height:5px;width:auto;margin:0}\n#fwHub .in-kabine .fw-level summary small{flex-basis:100%}\n#fwHub .in-kabine .fw-level summary:after{right:8px;top:50%;transform:translateY(-50%)}\n#fwHub .in-kabine .fw-kabine>button:focus-visible{outline:2px solid #ffc88d;outline-offset:2px}\n@media(min-width:680px){\n #fwHub .in-kabine .fw-kabine{grid-template-columns:repeat(6,minmax(0,1fr));gap:13px}\n #fwHub .in-kabine .fw-kabine>button:not(.fw-mainlift){grid-column:span 2}\n}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .in-kabine .fw-kabine>button{animation:fwPumpHomeIn .26s cubic-bezier(.2,.8,.2,1) backwards;transition:scale .16s ease-out}\n #fwHub .in-kabine .fw-kabine>button:active{scale:.98}\n @keyframes fwPumpHomeIn{from{opacity:.55;transform:translateY(5px)}to{opacity:1;transform:none}}\n}\n@media(prefers-reduced-motion:reduce){#fwHub .in-kabine .fw-kabine>button{animation:none;transition:none}}\n\n#fwHub .fw-b.fw-startb.in-kabine:has(.fw-dock){padding-bottom:calc(89px + env(safe-area-inset-bottom,0px))}\n#fwHub .in-kabine .fw-dock{position:fixed;inset:auto 0 0;z-index:5;display:flex;margin:auto;max-width:760px;background:#26312e;padding-bottom:env(safe-area-inset-bottom,0px);border-top:1px solid #ffffff18}\n#fwHub .fw-dock>button{position:relative;flex:1;display:grid;place-items:center;align-content:center;gap:3px;min-height:68px;padding:8px 0;border:0;border-radius:0;background:transparent;color:#cbd2ce;font:600 13px/1.2 InterV,system-ui}\n#fwHub .fw-dock>button[aria-current]{box-shadow:inset 0 3px #ffb773;color:#ffbf87}\n#fwHub .fw-dock svg{width:21px;height:21px}\n@media(max-width:699px){#fwHub .in-kabine .fw-kabine>button:last-of-type:nth-of-type(4){grid-column:1/-1}}\n\n#fwHub .fw-week-values>[role=status]:empty{display:none}\n#fwHub .fw-week-values>[role=status]{min-width:0}\n#fwHub .fw-geraet [data-datencheck]{text-wrap:balance;width:100%;white-space:normal;line-height:1.35;padding:8px 13px}\n#fwHub .fw-week-values>[role=status]>b:first-child{display:block;font-size:.9375rem;margin-bottom:5px}\n#fwHub .fw-week-values>[role=status]>b:first-child+p{font-size:.875rem;text-wrap:pretty}\n\n#fwHub .fw-week-values .fw-bars{gap:3px;margin:21px 0 13px;font-variant-numeric:tabular-nums}\n#fwHub .fw-week-values .fw-bars span{min-width:0;gap:8px;white-space:nowrap;font-size:clamp(10px,2.8vw,12px)}\n#fwHub .fw-week-values .fw-bars b{font-weight:600;color:var(--fw-fg);letter-spacing:-.02em}\n#fwHub .fw-week-values .fw-bars i{width:55%;background:linear-gradient(var(--fw-mint),color-mix(in srgb,var(--fw-mint) 48%,transparent));border-radius:5px 5px 0 0}\n\n#fwHub .fw-bars[role=group]{align-items:stretch}\n#fwHub .fw-bars[role=group]>span{position:relative;align-content:end;justify-items:center;min-height:48px}\n#fwHub .fw-bars button.fw-day-pick{position:absolute;inset:0;width:100%;height:100%;min-width:0;padding:0;margin:0;border:0;border-radius:6px;background:transparent;box-shadow:none;cursor:pointer}\n#fwHub .fw-bars button.fw-day-pick[aria-pressed=true]{background:color-mix(in srgb,var(--fw-mint) 9%,transparent);box-shadow:0 2px var(--fw-mint)}\n#fwHub .fw-bars button.fw-day-pick:focus-visible{outline:2px solid var(--fw-mint);outline-offset:1px}\n#fwHub .fw-bars span:has(.fw-day-pick[aria-pressed=false]) i{opacity:.55}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-bars[role=group] i{transition:opacity .16s ease}}\n\n#fwHub .fw-day-comparison{font-size:.875rem;line-height:1.45;color:var(--fw-fg2);text-wrap:pretty}\n#fwHub .fw-day-comparison>b{font-weight:600;color:var(--fw-mint);white-space:nowrap}\n\n/* One shared stitched collection for the locker, Fit-Inn and Social Pump. */\n:is(#fwHub,#fiRunde,.p696) details.svPatches{background:transparent;color:#f1f5ef;font:500 15px/1.35 InterV,system-ui;text-align:left;text-transform:none;letter-spacing:normal;border:0;padding:0;min-width:0;margin:8px 0 16px}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary{display:flex;align-items:center;justify-content:flex-start;gap:10px;list-style:none;padding:6px 0;cursor:pointer;min-height:44px;color:#f1f5ef;font:600 15px/1.25 InterV,system-ui}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary::-webkit-details-marker{display:none}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary::after{content:'+';font:500 20px/1 InterV,system-ui;color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches[open] summary::after{content:'−'}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary:focus-visible{outline:2px solid #bbd9b4;outline-offset:3px}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary span{margin-left:auto;white-space:nowrap;font:650 14px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches i{width:clamp(54px,17vw,76px);flex:none;display:block;aspect-ratio:1;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary i{width:42px}\n:is(#fwHub,#fiRunde,.p696) .svPatches ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px;margin:12px 0 0;padding:0}\n:is(#fwHub,#fiRunde,.p696) .svPatches li{display:flex;align-items:center;margin:0;padding:0;gap:14px;min-width:0;overflow-wrap:anywhere;list-style:none}\n:is(#fwHub,#fiRunde,.p696) .svPatches li b{font:650 16px/1.25 InterV,system-ui;letter-spacing:-.02em;color:#f1f5ef}\n:is(#fwHub,#fiRunde,.p696) .svPatches li em{display:inline-block;margin-left:7px;color:#bed0c4;font:500 12px/1.4 InterV,system-ui}\n:is(#fwHub,#fiRunde,.p696) .svPatches li.svWon em{color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches li small{display:block;color:#bed0c4;font:400 14px/1.4 InterV,system-ui;letter-spacing:normal;text-transform:none;text-wrap:pretty;margin:4px 0 0}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svLocked i{filter:saturate(.6);opacity:.7}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svMystery i{display:grid;place-items:center;background:#26312e;color:#bed0c4;font:800 30px/1 Heim,system-ui}\n@media(prefers-reduced-motion:no-preference){\n :is(#fwHub,#fiRunde,.p696) .svPatches[open] .svWon i{animation:svPatchEntry .32s ease-out backwards}\n @keyframes svPatchEntry{from{opacity:.35;transform:translateY(4px) scale(.93)}}\n}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svMystery i.svSecretKey{background:url('./partner/club-patches.webp') 100% 100%/400% 200% no-repeat;border:0;border-radius:0;filter:saturate(.6)}\n\n@property --charge{syntax:'<angle>';inherits:true;initial-value:0deg}\n.svCharge{--glow:#9be7ce;display:flex;align-items:center;justify-content:center;gap:14px;margin:12px auto;color:#f4faf8;text-align:left;font-variant-numeric:tabular-nums}\n.svCharge.isBoost{--glow:#ffd075}\n.svCharge>i{position:relative;display:block;width:60px;height:60px;border-radius:50%;background:conic-gradient(var(--glow) var(--charge),#394745 0);isolation:isolate}\n.svCharge>i::before{content:'';position:absolute;inset:5px;border-radius:50%;background:#151c1c}\n.svCharge>i::after{content:'';position:absolute;top:0;left:26px;width:8px;height:8px;border-radius:50%;background:var(--glow);transform-origin:4px 30px;transform:rotate(var(--charge)) translateY(-1px)}\n.svCharge b,.svCharge small{display:block;font:650 17px/1.35 InterV,system-ui;color:inherit}\n.svCharge small{font-size:13px;font-weight:500;color:var(--glow)}\n@media(prefers-reduced-motion:no-preference){\n .svCharge{transition:--charge .55s cubic-bezier(.22,.7,.25,1)}\n .svCharge.isMoving>i::after{animation:svChargeGlow 1.8s ease-in-out infinite alternate}\n @keyframes svChargeGlow{from{box-shadow:0 0 3px var(--glow)}to{box-shadow:0 0 13px 2px var(--glow)}}\n}\n\n.p696-ranks li,#fiRunde .spCrew{position:relative}\n.p696-ranks .svBuddy,#fiRunde .spCrew .svBuddy{position:static;background:none;border:0;padding:0;margin:0}\n.p696-ranks .svBuddy summary,#fiRunde .spCrew .svBuddy summary{display:grid;place-items:center;min-height:44px;width:44px;padding:0;cursor:pointer;list-style:none}\n.svBuddy summary::-webkit-details-marker{display:none}\n.svBuddy summary::after{display:none}\n.svBuddy[open] summary{outline:2px solid #ace0c1;border-radius:50%}\n.p696-ranks li:has(.svBuddy[open]),#fiRunde .spCrew:has(.svBuddy[open]){padding-bottom:112px}\n.p696-ranks .svBuddy>div,#fiRunde .spCrew .svBuddy>div{position:absolute;inset:auto 0 0;height:100px;box-sizing:border-box;overflow:auto;padding:12px 14px;border-radius:16px;background:#283332;color:#fff;text-align:left;overflow-wrap:anywhere;z-index:1}\n.svBuddy>div small{display:block;color:#bee2d6;font:500 14px/1.45 system-ui}\n.svBuddy>div i{float:right;width:52px;aspect-ratio:1;background:url('./partner/fitinn-raenge.webp') no-repeat 0 0/400% 200%}\n#fiRunde>section:empty{display:none}\n#fiRunde .spCrew{flex-wrap:wrap}\n#fiRunde .spCrew .svBuddy>div{display:block;text-align:left}\n#fiRunde .spCrew .svBuddy>div strong{display:block;margin-bottom:4px;font-size:17px}\n#fiRunde .spCrew .svBuddy>div small{letter-spacing:normal;font:500 14px/1.4 InterV,system-ui}\n#fiRunde .spCrew .svBuddy>div i{width:24px;margin-left:6px}\n#fiRunde .spCrew>div:first-child{flex-wrap:wrap}\n#fiRunde .spCrew .svBuddy:nth-child(even) summary span{background:#a8cdf1}\n\n#fwPhase::before{content:'';display:inline-block;width:22px;aspect-ratio:1;vertical-align:middle;margin-right:8px;border-radius:50%;background:conic-gradient(#b8ebca var(--charge),#394745 0);-webkit-mask:radial-gradient(closest-side,transparent 65%,black 72%)}\n@media(prefers-reduced-motion:no-preference){#fwPhase{transition:--charge .85s linear}}\n\n#fwHub .fwTeamLevel{color:#f3f8f6;padding:12px 0;margin:6px 0 24px;text-align:left}\n#fwHub .fwTeamLevel summary{display:flex;align-items:center;gap:10px;min-height:54px;font:600 17px/1.3 InterV,system-ui;list-style:none;cursor:pointer}\n#fwHub .fwTeamLevel summary::-webkit-details-marker{display:none}\n#fwHub .fwTeamLevel summary span{color:#bce5cf;margin-left:auto;font:550 14px/1.3 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fwTeamLevel summary strong{min-width:0;overflow-wrap:anywhere;flex:1}\n#fwHub .fwTeamLevel summary b,#fwHub .fwTeamLevel summary img{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;object-fit:cover;color:#162120;background:#badbc9}\n#fwHub .fwTeamLevel summary i{width:48px;aspect-ratio:1;flex:none;background:url('./partner/fitinn-raenge.webp') no-repeat 0 0/400% 200%}\n#fwHub .fwTeamLevel section>button{display:block;width:100%;margin:12px 0;min-height:48px;padding:12px 16px;font:620 16px/1.4 InterV,system-ui;text-align:center;background:#b8e4ce;color:#12221c;border-radius:16px}\n#fwHub .fwTeamLevel section>button::before,#fwHub .fwTeamLevel section>button::after{content:none}\n#fwHub .fwTeamLevel p,#fwHub .fwTeamLevel small{display:block;margin:6px 0 14px;color:#c1ceca;font:450 15px/1.45 InterV,system-ui}\n#fwHub .fwTeamLevel details{border-top:1px solid #ffffff15;padding:6px 0}\n#fwHub .fwTeamLevel details[open] i{width:64px}\n\n:is(#fwHub,#fiRunde,.p696) .svPatches summary b{flex:1;min-width:0;overflow-wrap:anywhere}\n:is(#fwHub,#fiRunde,.p696) .svNextPatch{display:block;color:#cad6d1;font:500 13px/1.35 InterV,system-ui;margin-top:4px;text-wrap:pretty}\n.svNextPatch progress{display:block;width:100%;height:5px;border:0;border-radius:4px;overflow:hidden;background:#374541;accent-color:#bbd9b4;margin-top:7px;appearance:none}\n.svNextPatch progress::-webkit-progress-bar{background:#374541}\n.svNextPatch progress::-webkit-progress-value{background:#bbd9b4;border-radius:4px}\n.svNextPatch progress::-moz-progress-bar{background:#bbd9b4;border-radius:4px}\n\ndialog.ringbuch{box-sizing:border-box;width:min(96vw,540px);max-width:96vw;max-height:94dvh;padding:18px;border:1px solid #444949;border-radius:20px;background:#171b1c;color:#fff4d4;font:600 14px/1.35 InterV,sans-serif}\n.ringbuch::backdrop{background:#070809df}\n.ringbuch header{display:flex;align-items:center;justify-content:space-between;color:#efbc63;text-transform:uppercase;letter-spacing:.08em}\n.ringbuch h2{margin:4px 0;font:400 clamp(26px,7vw,38px)/1.1 Heim,InterV,sans-serif;letter-spacing:-.05em}\n.ringbuch output{font-size:13px;color:#ddd9d2}\n.ringbuch button{border:0;color:inherit;background:#303637;border-radius:8px;cursor:pointer;min-height:44px}\n.ringbuch header button{width:44px;font-size:24px}\n.ringbuch section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px;padding:14px;background:#242b2a;border-radius:3px 9px 9px 3px}\n.ringbuch section span,.ringbuch section button:has(img){display:grid;place-items:center;aspect-ratio:5/7;padding:0;border-radius:5px}\n.ringbuch section span{color:#d8cdb5;background:#171d1c;box-shadow:inset 0 0 0 1px #767c78;font:900 italic 22px InterV,sans-serif}\n.ringbuch img{display:block;width:100%;border-radius:5px;box-shadow:0 2px 4px #31211166}\n.ringbuch .besitz{outline:3px solid #a1eaac;outline-offset:1px}\n.ringbuch button:focus-visible{outline:3px solid #3689ff}\n.ringbuch section.detail{display:flex;flex-direction:column;align-items:center}\n.ringbuch .detail img{width:min(100%,42dvh)}\n.ringbuch .detail button,.ringbuch section button:only-child{padding:0 14px;grid-column:1/-1}\n@media(min-width:520px){.ringbuch section{grid-template-columns:repeat(5,minmax(0,1fr))}}\n\n.ringbuch .fi-bonus:not(:empty){display:grid;gap:4px;padding:12px 14px;margin:12px 0;background:#242b2a;border-radius:12px}\n.ringbuch .fi-bonus strong{font-size:18px;color:#ffce85}\n.ringbuch .fi-bonus small{color:#ddd9d2}\n.ringbuch .fi-bonus button{margin-top:6px;background:#ffbc70;color:#191715;font-weight:800}\n\n.ringbuch summary{cursor:pointer;padding:12px 0}\n.ringbuch .fi-deck{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 0;min-width:0}\n.ringbuch .fi-bonus{grid-template-columns:minmax(0,1fr)}\n.ringbuch .fi-deck>*{box-sizing:border-box;scroll-snap-align:start;flex:0 0 86%;margin:0;padding:14px;background:#1a2224;border-radius:10px;line-height:1.55}\n.ringbuch .fi-deck b{display:block;color:#ffca73;font-size:18px}\n.ringbuch figure{border:2px solid #919c9c}\n.ringbuch figure.rang2{border-color:#79cbff}\n.ringbuch figure.rang3{border-color:#cb94ff}\n.ringbuch figure.rang4{border-color:#ffc657}\n.ringbuch figure img{aspect-ratio:5/6;object-fit:contain}\n.ringbuch figcaption{padding-top:8px;text-align:center}\n\ndialog.ml-guide{background:#151919;color:#faf3dc;width:min(92vw,390px);max-width:92vw;max-height:92dvh;border:1px solid #45453e;box-sizing:border-box;border-radius:22px;padding:0;box-shadow:0 20px 70px #0008;font:500 16px/1.35 InterV,sans-serif}\n.ml-guide::backdrop{background:#080b0cd9}\n.ml-guide header,.ml-guide footer{display:flex;align-items:center;justify-content:space-between;padding:12px 20px;letter-spacing:.08em;font-size:13px;color:#ffbb74}\n.ml-guide button{background:#ffbb74;border:0;border-radius:24px;color:#151919;font:800 16px InterV,sans-serif;min-height:44px;padding:0 22px;cursor:pointer}\n.ml-guide header button{background:#ffffff12;color:white;font-size:25px;padding:0;width:44px}\n.ml-guide>div{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}\n.ml-guide section{min-width:100%;scroll-snap-align:start;scroll-snap-stop:always}\n.ml-guide img{display:block;width:100%;height:min(38dvh,310px);object-fit:contain;background:#242b2a}\n.ml-guide h2{margin:18px 20px 6px;font:400 clamp(26px,7vw,36px)/1.08 Heim,InterV,sans-serif;letter-spacing:-.04em}\n.ml-guide p{margin:0 20px 8px;color:#d9dcd8}\n@media(prefers-reduced-motion:no-preference){.ml-guide[open]{animation:ml-enter .24s ease-out}@keyframes ml-enter{from{opacity:0;transform:translateY(12px)}}}\n\n[data-ml-profil] button{min-height:48px;width:100%;display:flex;align-items:center;justify-content:space-between;padding:0 12px;color:inherit;background:transparent;border:0;border-bottom:1px solid #ffffff24;font:inherit;font-weight:650}\n[data-ml-profil] button::after{content:'→';color:#b4e2c6}\n[data-ml-profil] button:active{background:#ffffff12}\n\ndialog.ringbuch.fi-locker{inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;overscroll-behavior:contain;overflow:auto;--bar:calc(64px + env(safe-area-inset-top,0px))}\n.fi-locker main :is(h2,.fi-bonus,output){scroll-margin-top:var(--bar)}\n.fi-locker header{position:sticky;top:0;z-index:5;height:var(--bar);box-sizing:border-box;padding:env(safe-area-inset-top,0px) 16px 0;background:#141819;color:#ffce85;font-size:12px}\n.fi-locker .fi-return{width:auto;padding:0 12px;font:700 14px InterV,sans-serif}\n.fi-locker main{max-width:560px;margin:auto;padding:20px 14px max(50px,env(safe-area-inset-bottom))}\n.fi-bench{display:grid;place-items:center;height:calc(100dvh - var(--bar));min-height:360px;container-type:size;position:relative;background:radial-gradient(ellipse at 32% 16%,#51585a55,transparent 58%),linear-gradient(90deg,#090b0c,#34383b 5%,#1b2024 11%,#14191c 90%,#353739 96%,#090a0b);isolation:isolate}\n.fi-gear{width:min(94cqw,calc((100cqh - 62px)*.65));translate:0 -26px;aspect-ratio:2/3;position:relative;container-type:inline-size}\n.fi-gear button{position:absolute;background:transparent;padding:0;filter:drop-shadow(3px 9px 6px #0e0907ad);color:white}\n.fi-gear img{width:100%;display:block}\n.fi-book{width:55%;left:9%;top:6%;rotate:-7deg}\n.fi-watch{width:20%;right:7%;top:7%;rotate:9deg}\n:is(.fi-gear .fi-book,.rc-objects .rc-book,.ml-book>.ml-cover){container-type:inline-size}\n:is(.fi-gear .fi-book,.rc-objects .rc-book,.ml-book>.ml-cover)::after{content:\"SV/BSC MÖRLENBACH\";position:absolute;inset:auto 0 0;height:13%;box-sizing:border-box;display:grid;place-items:center;white-space:nowrap;background:linear-gradient(100deg,#062a24,#174839 55%,#0a3027);border-block:1px solid #e6c068;color:#fff2cd;font:italic 900 6.8cqw/1 Heim,InterV,sans-serif;letter-spacing:.025em;pointer-events:none}\n.fi-watch b{position:absolute;inset:46% 0 auto;color:#d4fc82;font:800 2.85cqw Heim,sans-serif}\n.fi-gear .fi-foil{width:29%;aspect-ratio:444/728;top:60%;right:15%;rotate:8deg;background:url('project696/media/696-pump-foil.webp') center/contain no-repeat}\n.fi-foil b,.fi-pad>*{display:none}\n.fi-gear .fi-foil:before{content:\"\";position:absolute;inset:0;mask:url('project696/media/696-pump-foil.webp') center/contain no-repeat;mix-blend-mode:color}\n.fi-foil[data-grade=\"Bronze\"]:before{background:#b26c3e}\n.fi-foil[data-grade=\"Gold\"]:before{background:#f5bc3a}\n.fi-foil[data-grade=\"Legende\"]:before{background:#ab77ff}\n\n@media(prefers-reduced-motion:no-preference){.fi-gear button{transition:scale .16s,translate .16s}.fi-gear button:active{scale:1.06;translate:0 -6px}}\n\n.fi-bench:before,.fi-bench:after{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:-1}\n.fi-bench:before{background:url('project696/media/696-desk.webp') center/cover;filter:grayscale(1);mix-blend-mode:soft-light;opacity:.38}\n.fi-bench:after{inset:0 6%;border-inline:2px dashed #d1d1be47;box-shadow:0 0 0 3px #0004}\n.fi-gear .fi-pad{left:8%;width:32%;top:63%;aspect-ratio:465/690;rotate:-11deg;background:url('project696/media/696-pump-journal.webp') center/contain no-repeat}\ndialog.fi-journal{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(100%,560px);height:100dvh;max-height:100dvh;max-width:100%;border:0;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);background:#191d1f;color:#fff4d4;overflow:hidden;font:600 15px/1.45 InterV,sans-serif}\n.fi-journal[open]{display:grid;grid-template-rows:auto auto 1fr}\n.fi-journal::backdrop{background:#090c0dfa}\n.fi-journal header,.fi-journal nav{display:flex;align-items:center;gap:8px;padding:8px 14px}\n.fi-journal header b{margin-right:auto;font:italic 900 20px Heim,sans-serif}\n.fi-journal button{padding:0 12px;min-width:44px;font:inherit}\n.fi-journal nav button{flex:1}\n.fi-journal nav [aria-pressed=true],.fi-journal article>button{background:#ffb36b;color:#191d1f}\n.fi-journal article{overflow:auto;overscroll-behavior:contain;touch-action:pan-y pinch-zoom;padding:24px 18px 48px;background:#141819;color:#f6f7f5;transform-origin:left center}\n.fi-journal h2{font:900 clamp(24px,6vw,32px)/1.08 Heim,InterV,sans-serif;margin:6px 0 20px}\n.fi-journal .fi-line{display:flex;align-items:center;gap:14px;border-bottom:1px solid #ffffff20;padding:12px 0}\n.fi-line small{color:#f7a962;font-variant-numeric:tabular-nums}\n.fi-journal article>button,.fi-journal select{width:100%;margin-top:16px;border:0;border-radius:8px;padding:12px;background:#232c28;color:white;font:inherit}\n.fi-journal summary{cursor:pointer;min-height:44px;padding:12px 0;box-sizing:border-box;border-top:1px solid #2223}\n.fi-journal .fw-historie small,.fi-journal .fw-historie b{display:block}\n.fi-journal .fw-historie summary i{display:block;height:4px;background:#d76a25;margin-top:5px}\n.fi-journal .fw-lastvergleich{border-left:4px solid #ee8330;padding-left:12px}\n.fi-weeks{display:flex;align-items:flex-end;text-align:center;gap:12px;font-size:13px;font-variant-numeric:tabular-nums}\n\n.fi-weeks i{display:block;background:#45594f;margin:6px 0;border-radius:3px}\n\n\n.fi-journal header button[data-audio]{width:auto;white-space:nowrap;font:700 13px InterV,sans-serif}\n.fi-bench>.fi-feed{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:0 28px;border-radius:30px;background:#ffb36b;color:#1b201d;font:800 16px InterV,sans-serif;box-shadow:0 4px 15px #0006}\n#sportFeed.pump-feed{width:100%;height:100dvh;max-height:100dvh;max-width:none;box-sizing:border-box;margin:0;padding:0 max(16px,calc((100vw - 600px)/2)) calc(30px + env(safe-area-inset-bottom));border:0;border-radius:0;background:#141819}\n#sportFeed.pump-feed header{position:sticky;top:0;z-index:3;padding:calc(10px + env(safe-area-inset-top)) 0 12px;background:#141819f7}\n#sportFeed.pump-feed header div{margin-right:auto}\n#sportFeed.pump-feed header small{color:#ffb36b;margin:0;font-size:11px}\n#sportFeed.pump-feed header button{border-radius:50%;padding:0;width:44px;font-size:23px}\n#sportFeed.pump-feed header [aria-controls]{background:#ffb36b;color:#181d1b}\n#sportFeed.pump-feed main[hidden]{display:none}\n#sportFeed.pump-feed article img:not([hidden]){max-height:70dvh;border-radius:8px}\n#sportFeed.pump-feed .spJubel{background:#30271e;color:#ffc388}\n\n.fi-journal header{padding:10px 16px}\n.fi-journal header button,.fi-journal header button[data-audio]{background:transparent!important;width:44px;padding:0;display:grid;place-items:center}\n.fi-journal header [aria-pressed=false]{color:#a7afad}\n.fi-journal nav{gap:0;padding:0 16px;border-bottom:1px solid #ffffff1a}\n.fi-journal nav button,.fi-journal nav button[aria-pressed=true]{border-radius:0;background:none;color:#aab3b0;font-size:15px;border-bottom:2px solid transparent}\n.fi-journal nav button[aria-pressed=true]{color:white;border-color:#ffab60}\n.fi-journal article{padding:6px 18px 36px}\n.fi-journal .fw-historie>summary[hidden],.fi-journal .fw-historie p:empty{display:none}\n.fi-journal .fw-historie select{margin:0;padding:8px 0;background:#141819;font:800 23px/1.2 InterV,sans-serif;letter-spacing:-.04em}\n.fi-performance{position:relative;isolation:isolate;overflow:hidden;padding:24px 18px 19px;margin:6px -4px 14px;border-radius:16px;background:#171d1d;color:#fff}\n.fi-performance img{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;object-position:85% 30%;z-index:-1;mask-image:linear-gradient(100deg,transparent 4%,#0004 40%,#000 82%)}\n.fi-performance:not(.fi-baseline)::after{content:\"\";position:absolute;bottom:0;left:18px;width:42px;height:3px;transform:skewX(-30deg);background:#ffad64;box-shadow:6px 0 #c66a30,12px 0 #784428}\n.fi-performance small,.fi-performance time{font:700 11px InterV,sans-serif;letter-spacing:.07em;color:#c2cac8}\n.fi-performance strong{display:block;font:900 clamp(46px,14vw,76px)/1.1 Heim,InterV,sans-serif;letter-spacing:-.055em}\n.fi-performance strong span{font:600 20px InterV,sans-serif;letter-spacing:0}\n.fi-performance b{color:#ffb36b;font:800 15px InterV,sans-serif}\n.fi-performance time{display:block;margin-top:22px}\n.fi-journal .fw-lastvergleich{border:0;padding:0;color:#aeb9b5;font:500 13px/1.5 InterV,sans-serif}\n.fi-journal .fw-historie .fi-single{min-height:44px;justify-content:space-between;flex-wrap:wrap;font-size:14px}\n.fi-journal .fw-historie .fi-single,.fi-journal .fw-historie details summary,.fi-trend summary{display:flex;align-items:center;gap:8px;list-style:none;border-top:1px solid #ffffff24;font-variant-numeric:tabular-nums}\n.fi-journal summary::-webkit-details-marker{display:none}\n.fi-journal .fw-historie details summary b{margin-left:auto}\n.fi-journal .fw-historie details p{color:#c3ccc9;margin:0 0 12px;font-size:14px}\n.fi-journal .fw-historie details summary:after,.fi-trend summary:after{content:\"\";width:7px;height:7px;border:solid #a8b1ae;border-width:0 2px 2px 0;rotate:45deg;margin:0 5px}\n.fi-journal .fw-historie details[open] summary:after,.fi-trend[open] summary:after{rotate:225deg}\n.fi-trend summary{justify-content:space-between;color:#ffbd82}\n.fi-weeks{margin-bottom:14px}\n\n#sportFeed.pump-feed article .spJubel{padding:10px 16px}\n#sportFeed.pump-feed .feedReload{color:#c4cfcc}\n.fi-gear .fi-watch{box-shadow:none;border:0}\n\n#sportFeed.pump-feed header{padding-bottom:10px;border-bottom:1px solid #ffffff18}\n#sportFeed.pump-feed header small{font-size:11px;letter-spacing:.08em;margin:0}\n#sportFeed.pump-feed header h2{font-size:22px}\n#sportFeed.pump-feed header button{display:grid;place-items:center;background:transparent;color:#fff}\n#sportFeed.pump-feed header button[hidden],#sportFeed.pump-feed :is(p,aside):empty{display:none}\n#sportFeed.pump-feed header button[aria-controls]{color:#141819;background:#ffb36b;border:1px solid #ffb36b80;border-radius:14px}\n#sportFeed.pump-feed section article{border:0;padding:16px 0 20px}\n#sportFeed.pump-feed section article+article{border-top:1px solid #ffffff1a}\n#sportFeed.pump-feed .pump-author{display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;column-gap:13px;margin-bottom:13px;line-height:1.35}\n#sportFeed.pump-feed .pump-author span{display:grid;grid-row:1/3;place-items:center;border-radius:50%;width:40px;height:40px;flex-shrink:0;background:#43332b;color:#ffbb82;font:800 13px InterV,sans-serif}\n#sportFeed.pump-feed time{margin:0;font-size:12px;font-variant-numeric:tabular-nums}\n#sportFeed.pump-feed article img+p{padding-top:13px}\n#sportFeed.pump-feed article img:not([hidden]){width:calc(100% + 32px);max-width:none;margin:0 -16px;border-radius:0;height:auto;max-height:70dvh;object-fit:contain}\n#sportFeed.pump-feed .pump-actions{display:flex;align-items:center;justify-content:space-between;min-height:48px}\n#sportFeed.pump-feed .pump-actions small{margin:0}\n#sportFeed.pump-feed article :is(button,small).spJubel[data-count]{display:flex;align-items:center;gap:7px;background:transparent;color:#f6f7f6;font-size:0;padding:0 10px 0 0;min-width:48px}\n#sportFeed.pump-feed .spJubel[data-count]:before{content:\"\";width:24px;height:24px;background:currentColor;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z' fill='none' stroke='black' stroke-width='2'/%3E%3C/svg%3E\") center/contain no-repeat}\n#sportFeed.pump-feed .spJubel[data-count]:after{content:attr(data-count);font:700 15px InterV,sans-serif}\n#sportFeed.pump-feed article .spJubel:is([aria-disabled=true],.pump-cheered)[data-count]{color:#ff9955;cursor:default}\n#sportFeed.pump-feed article .spJubel:is([aria-disabled=true],.pump-cheered):before{mask-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z'/%3E%3C/svg%3E\")}\n#sportFeed.pump-feed article button.spJubel:active{color:#ffb36b}\n#sportFeed.pump-feed article button:focus-visible{outline:2px solid #ffb36b;outline-offset:3px}\n#sportFeed.pump-feed .pump-actions small+button{font-size:13px;min-width:44px}\n#sportFeed.pump-feed article p{margin:0;line-height:1.5;font-size:16px;color:#e5ebe8}\n\n.ringbuch.ml-konto .ml-retry{display:block;margin-top:16px;padding:0 18px;background:#ffb36b;color:#141819;font-weight:700}\n\n.fi-journal .fi-curve{max-width:660px;margin:18px auto;color:#ffad65;font:600 12px/1.4 InterV,sans-serif;font-variant-numeric:tabular-nums}\n.fi-journal .fi-curve svg{display:block;width:100%;max-height:150px;fill:currentColor}\n.fi-journal .fi-curve>div{display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap;color:#b9c6c1}\n.fi-journal .fi-curve>div:first-child{color:#f4f6f2;font-weight:700}\n.fi-journal .fi-curve>div:first-child span:last-child{color:#ffad65}\n\n.fi-gear .ml-rest{position:absolute;display:grid;place-items:center;box-sizing:border-box;width:17.7%;aspect-ratio:63/88;bottom:7%;left:60%;rotate:7deg;border:1px solid #f6e5c27a;border-radius:6%;color:#fff3d4c9;font:700 2.45cqw/1 system-ui;letter-spacing:.08em;text-transform:uppercase;box-shadow:inset 0 2px 6px #0006,0 1px #fff2;background:#100b061c;pointer-events:none}\n.fi-gear .ml-rest:before,.fi-gear .ml-rest:after{content:'';position:absolute;inset:5%;border:solid currentColor;border-width:2px 0 0 2px;width:13%;aspect-ratio:1}\n.fi-gear .ml-rest:after{inset:auto 5% 5% auto;rotate:180deg}\n.fi-gear .ml-rest,.fi-gear .fi-held{left:76%;bottom:20%;width:18%;aspect-ratio:63/88;rotate:6deg}\n.fi-gear .fi-foil{width:23%;right:30%;top:68%;rotate:5deg}\n.fi-gear .fi-held{background:linear-gradient(145deg,#5b301d,#191716 58%,#ab5422);border:1px solid #ffbd7d;border-radius:6%;font:bold 4cqw system-ui}\n.fi-gear:has(.fi-held) .ml-rest{display:none}\n\n#sportFeed .pump-round-retry[hidden]{display:none}\n#sportFeed .pump-round-retry{background:transparent;color:#fac18f;font-size:14px}\n#sportFeed.pump-feed :is(.pump-first,section[aria-busy=true]:empty){\n display:flex;flex-direction:column;align-items:flex-start;justify-content:end;gap:7px;\n box-sizing:border-box;width:100%;min-height:clamp(210px,36svh,320px);margin:18px 0;padding:20px;\n border-radius:20px;text-align:left;color:#fff;background:linear-gradient(180deg,#0b0f1011,#0b0f10ed 95%),url('partner/fitinn-treff.webp') 72% center/cover\n}\n#sportFeed.pump-feed .pump-first strong{font:800 clamp(23px,6vw,32px)/1.08 InterV,system-ui;letter-spacing:-.035em;text-wrap:balance}\n#sportFeed.pump-feed .pump-first span:first-child{color:#e2e7e5;font-size:13px}\n#sportFeed.pump-feed .pump-first span:last-child{color:#ffb36b;margin-top:8px}\n@media(prefers-reduced-motion:no-preference){\n #sportFeed.pump-feed .pump-first{animation:pumpFirst .28s ease-out}\n #sportFeed.pump-feed section[aria-busy=true]:empty{animation:pumpWait 1s ease-in-out alternate infinite}\n @keyframes pumpFirst{from{opacity:.55;transform:translateY(5px)}}\n @keyframes pumpWait{to{opacity:.65}}\n}\n\n.fi-journal .fi-curve{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;row-gap:7px}\n.fi-journal .fi-curve svg,.fi-journal .fi-curve input[type=range]{grid-area:2/1}\n.fi-journal .fi-curve input[type=range]{\n align-self:stretch;width:100%;height:100%;min-height:44px;min-width:0;margin:0;padding:0;\n appearance:none;border:0;background:transparent;opacity:0;cursor:ew-resize;touch-action:pan-y\n}\n.fi-journal .fi-curve input[type=range]::-webkit-slider-thumb{appearance:none;width:5.333%;height:44px}\n.fi-journal .fi-curve input[type=range]::-moz-range-thumb{width:5.333%;height:44px;border:0}\n.fi-journal .fi-curve:has(input:focus-visible) svg{outline:2px solid #ffb36b;outline-offset:2px;border-radius:6px}\n.fi-journal .fi-curve .fi-selected{stroke:#fff2df;stroke-width:1.75}\n.fi-journal .fi-curve .fi-cursor{opacity:.75}\n@media(prefers-reduced-motion:no-preference){\n .fi-journal .fi-curve circle{transition:r .14s ease-out}\n .fi-journal .fi-curve .fi-cursor{transition:d .12s ease-out}\n}\n\n.fi-journal .fi-performance:empty{display:none}\n.fi-journal .fi-performance.fi-baseline{\n display:flex;flex-direction:column;justify-content:end;gap:8px;min-height:180px;\n background:linear-gradient(10deg,#0d1214fa,#0d121462 75%),url('partner/pump-raum.webp') center 53%/cover\n}\n.fi-journal .fi-baseline b{color:#fff;font:750 22px/1.16 InterV,system-ui;letter-spacing:-.03em;max-width:23ch;text-wrap:balance}\n.fi-journal .fi-baseline small{color:#ffb36b}\n\n.fi-journal .fi-week-panel{padding:16px 14px;border-radius:20px;background:linear-gradient(150deg,#273130,#181f1f 65%);margin-bottom:14px}\n.fi-journal .fi-weeks{gap:6px;align-items:stretch}\n.fi-journal .fi-weeks button{\n display:flex;flex-direction:column;justify-content:end;align-items:center;flex:1;\n padding:6px 0;min-height:120px;background:transparent;color:#c1cdca;border:0;border-radius:10px;font:600 12px InterV,system-ui\n}\n.fi-journal .fi-weeks button b{margin-bottom:auto}\n.fi-journal .fi-weeks button i{width:62%;background:linear-gradient(#80968e,#445650);border-radius:5px 5px 1px 1px}\n.fi-journal .fi-weeks button[aria-pressed=true]{color:#ffb36b;background:#ffb36b0d}\n.fi-journal .fi-weeks button[aria-pressed=true] i{background:linear-gradient(#ffc483,#fa8539);box-shadow:0 2px 18px #ee83302e}\n.fi-journal .fi-weeks button:focus-visible{outline:2px solid #ffc483}\n.fi-week-info{display:grid;gap:6px;font:500 13px/1.35 InterV,system-ui;color:#c9d4cf;font-variant-numeric:tabular-nums}\n.fi-week-info small{color:#ffb36b;font-size:12px}\n.fi-week-info strong{font:800 21px/1.2 InterV,system-ui;color:#fff;letter-spacing:-.03em}\n@media(prefers-reduced-motion:no-preference){\n .fi-journal .fi-weeks button{transition:background .18s,color .18s}\n .fi-journal .fi-trend[open] .fi-weeks i{transform-origin:bottom;animation:fiWeekUp .32s ease-out}\n @keyframes fiWeekUp{from{transform:scaleY(.2)}}\n}\n\n#sportFeed.pump-feed .pump-actions:has(.pump-count){justify-content:flex-start}\n#sportFeed.pump-feed .pump-actions:has(.pump-count) .spJubel[data-count]:after{content:none}\n#sportFeed.pump-feed .pump-actions .pump-count{min-width:44px;min-height:44px;background:transparent;color:inherit;font:700 15px InterV,sans-serif;padding:0}\n#sportFeed.pump-feed .pump-actions .pump-count+button{margin-left:auto}\n#sportFeed.pump-feed .pump-count[aria-expanded=true]{color:#ffb36b}\n#sportFeed.pump-feed .pump-names{margin:0;padding:0 0 8px;list-style:none}\n#sportFeed.pump-feed .pump-names li{padding:9px 0;border-top:1px solid #ffffff14;font-size:15px;overflow-wrap:anywhere}\n#sportFeed.pump-feed .pump-names li:before{content:'♥';margin-right:12px;color:#ff9955}\n\n#sportFeed.pump-feed .pump-actions .pump-options{margin-left:auto;max-width:60%;text-align:right}\n#sportFeed.pump-feed .pump-options summary{display:grid;place-items:center;min-height:44px;width:44px;margin-left:auto;cursor:pointer;list-style:none}\n#sportFeed.pump-feed .pump-options summary::-webkit-details-marker{display:none}\n#sportFeed.pump-feed .pump-actions .spJubel:has(+.pump-count){justify-content:center;min-width:44px;padding:0}\n#sportFeed.pump-feed .pump-actions:has(.pump-count){gap:0}\n\n#sportFeed.pump-feed article button[data-pump-reaction]{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}\n#sportFeed.pump-feed article button[data-pump-reaction][data-mine]:not([data-mine=\"\"]):before{content:attr(data-mine);mask:none;background:none;display:grid;place-items:center;font:21px/1 system-ui}\n#sportFeed.pump-feed article button[data-pump-reaction][data-count=\"0\"]:after{content:none}\n#sportFeed.pump-feed .pump-names li[data-icon]:before{content:attr(data-icon);display:inline-block;text-align:center;width:34px;margin-right:8px;font-size:18px}\n#sportFeed.pump-feed article button[data-pump-reaction][data-mine=\"\"]:before{mask:none;background:none;content:'👍';font:20px/1 system-ui;filter:grayscale(1);opacity:.8}\n#sportFeed.pump-feed article button[data-pump-reaction][data-mine=\"\"][data-count=\"0\"]{opacity:.82}\n#sportFeed.pump-feed .pump-actions .pump-count{display:inline-flex;align-items:center;justify-content:flex-start;padding-left:3px}\n#sportFeed.pump-feed .pump-actions .spJubel:has(+.pump-count){justify-content:flex-end;padding-right:5px}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.443 · Textwart im Menü (Nachtrag von Lukas vom 18.12.2026, 16:00 Uhr)
   - Punkt „Textwart“ im Ordner „Kommunikation und Marketing“, hinter Merchandise. N77_GRP ist eine Kopie von S115_BEREICHE (svm115,
     svm119, svm140, svm147), darum beide. In der Seitenleiste und im Menü „Mehr“ steht der Knopf aus NAV in build_v3.py.
   - Sichtbar für alle aktiven Konten, auch ohne Rechte in einem Bereich. Nicht in der Minimalansicht für Spieler (svMinimal) und nicht
     für Konten von Kindern (jkIstKind). Bewusst NICHT in svm153 eingetragen; weil diese Datei nach svm153 kommt, prüft sie das selbst.
   - Ein Tipp öffnet textwart.html#app im selben Fenster: Die Seite nutzt die Anmeldung der App (kein Vereinsschlüssel), „Zurück“ führt
     in die App. Die Edge Function prüft die Anmeldung selbst und speichert weder Text noch Konto.
   ===================================================================== */
const TW159_GRUPPE = 'Kommunikation und Marketing';
try{ SV_PAGES.textwart = ['Textwart', 'Dein Text ohne Fehler und mit richtigen Namen']; SV_TBL.textwart = ['send', 'Textwart']; }catch(e){}
try{ SVR_TAB.textwart = null; }catch(e){}
try{ ['spieler', 'helfer'].forEach(r => { if(MT100_TABS[r] && !MT100_TABS[r].includes('textwart')) MT100_TABS[r].push('textwart'); }); }catch(e){}
const tw159Hinter = L => { if(!L || L.includes('textwart')) return; const i = L.indexOf('merch'); L.splice(i < 0 ? L.length : i + 1, 0, 'textwart'); };
try{ tw159Hinter(N77_GRP[TW159_GRUPPE]); }catch(e){}
try{ const K = S115_BEREICHE.find(x => x[0] === TW159_GRUPPE); if(K) tw159Hinter(K[1]); }catch(e){}

function tw159Darf(){
  try{ if(typeof SVU === 'undefined' || !SVU || !SVU.id) return false; }catch(e){ return false; }
  try{ if(typeof svMinimal === 'function' && svMinimal()) return false; }catch(e){}
  try{ if(typeof jkIstKind === 'function' && jkIstKind()) return false; }catch(e){}
  return true;
}
{ const _ta159 = svTabAllowed; svTabAllowed = function(t){ return t === 'textwart' ? tw159Darf() : _ta159.apply(this, arguments); }; }
// Keine eigene Seite in der App: der Knopf öffnet die Seite des Textwarts
function tw159Oeffnen(){
  try{ sessionStorage.setItem('sv-textwart-einstieg',String(Date.now())); }catch(e){}
  location.href = 'textwart.html#app';
}
{ const _gt159 = goTab; goTab = function(tab){ if(tab === 'textwart'){ if(tw159Darf()) tw159Oeffnen(); return; } return _gt159.apply(this, arguments); }; }

/* svm160: Trainingsbegleiter im Fit-Inn (Präfix fb, FBG). Albert, 19.12.2026: GO für den Serverprüfer und Online-Coach.
   Der Server (430) prüft nach festen Regeln und legt höchstens einen Vorschlag je Übung an. Hier sieht der Spieler ihn mit
   Begründung und Unsicherheit und entscheidet selbst. Übernommen wird nur ein Zielgewicht, das beim ersten Satz der Übung erscheint.
   Kein Push, keine Diagnose, keine automatische Steigerung. */
const FBG={owner:null,d:null,lauf:null};
function fbE(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fbKg(x){return Number(x).toLocaleString('de-DE',{maximumFractionDigits:1})}
async function fbLaden(neu){
  const owner=SVU?.id;if(!owner)return null;
  if(!neu&&FBG.owner===owner&&FBG.d)return FBG.d;
  if(FBG.lauf&&FBG.lauf.owner===owner)return FBG.lauf.p;
  const lauf={owner,p:null};FBG.lauf=lauf;
  lauf.p=(async()=>{
    try{const sb=typeof fiSb==='function'?fiSb():null;if(!sb)return null;
      const [{data,error},ru]=await Promise.all([sb.rpc('fitinn_begleiter'),Promise.resolve(sb.rpc('fitinn_begleiter_ruhe',{})).catch(()=>({}))]);if(error)throw error;
      if(SVU?.id!==owner)return null;FBG.owner=owner;FBG.d=data&&typeof data==='object'?{...data,ruhe:ru?.data?.bis||null}:data;return FBG.d;}
    catch{if(SVU?.id===owner){FBG.owner=owner;FBG.d=null}return null}
    finally{if(FBG.lauf===lauf)FBG.lauf=null}
  })();
  return lauf.p;
}
function fbZiel(k){const d=FBG.owner===SVU?.id?FBG.d:null;if(d?.ruhe)return null;const z=d?.ziele?.[k];return z&&Number.isFinite(Number(z.kg))?{kg:Number(z.kg),alt:z.kg_alt==null?null:Number(z.kg_alt)}:null}
function fbZielText(k){const z=fbZiel(k);return z?'Dein Ziel aus dem Begleiter: '+fbKg(z.kg)+' kg.':''}
function fbLocker(){try{return typeof fwLockerGrund==='function'&&typeof FW!=='undefined'&&FW.d?fwLockerGrund(FW.d):''}catch{return ''}}
const FBG_ART={steigern:'Mehr Gewicht',senken:'Etwas leichter',erholung:'Ruhiger Tag'};
function fbHtml(d,o={}){
  // Meldet die App gerade einen Grund für lockeres Training, zeigt sie keinen Vorschlag für mehr Gewicht.
  const grund=fbLocker(),ruhe=d?.ruhe||null;
  const liste=(d?.vorschlaege||[]).filter(v=>!((grund||ruhe)&&v.art==='steigern')&&(!o.nurEigen||v.eigen));
  const v=liste[0];
  const ziele=o.nurEigen||ruhe?[]:Object.entries(d?.ziele||{});
  if(!v&&!ziele.length&&!ruhe)return '';
  let h='<p class="fb-auge">Trainingsbegleiter</p>';
  // Sicherheitsregel (434): Hat der Spieler nach dem Training „zu viel“ oder „tut weh“ gesagt, schlägt der Begleiter bis zum Datum kein Mehrgewicht vor.
  if(ruhe)h+=`<p class="fb-ruhe">Bis ${fbE(fbDatum(ruhe))} schlägt dir der Begleiter kein Mehrgewicht vor, wie du es nach dem Training gewählt hast.</p><button type="button" class="btn ghost fb-ruhe-weg" data-fb-ruhe-weg>Pause aufheben</button>`;
  if(v){
    h+=`<h3>${fbE(FBG_ART[v.art]||'Vorschlag')}${v.titel?' · '+fbE(v.titel):''}</h3><p class="fb-text">${fbE(v.text)}</p>
      <details><summary>Warum?</summary><p>${fbE(v.basis)}</p><p class="fb-leise">${fbE(v.unsicher)}</p></details>
      <div class="fb-knoepfe">${v.art==='erholung'
        ?`<button type="button" class="btn" data-fb-ja="${fbE(v.id)}">Verstanden</button><button type="button" class="btn ghost" data-fb-nein="${fbE(v.id)}">Passt schon</button>`
        :`<button type="button" class="btn" data-fb-ja="${fbE(v.id)}">Übernehmen</button><button type="button" class="btn ghost" data-fb-nein="${fbE(v.id)}">Lieber nicht</button>`}</div>`;
    const mehr=(liste.length-1);
    if(mehr>0)h+=`<p class="fb-leise">${mehr===1?'Ein weiterer Vorschlag':mehr+' weitere Vorschläge'} danach.</p>`;
  }
  if(ziele.length)h+=`<ul class="fb-ziele">${ziele.map(([k,z])=>`<li><span>${fbE(fbUebung(k))}</span><b>${fbKg(z?.kg)} kg</b><button type="button" class="fb-weg" data-fb-weg="${fbE(k)}" aria-label="Ziel für ${fbE(fbUebung(k))} entfernen">Entfernen</button></li>`).join('')}</ul>`;
  h+='<p class="fb-msg" role="status" aria-live="polite"></p>';
  return h;
}
function fbDatum(t){return t?new Date(t+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}):''}
function fbUebung(k){
  const u=(typeof FW!=='undefined'&&FW.d?.uebungen)||[];
  const t=(Array.isArray(u)?u.flat():[]).find(x=>x&&x.k===k);
  return t?.titel||({hexbar:'Hex Bar',ausfallschritt:'Ausfallschritte',landmine_press:'Landmine Press',landmine_rotation:'Landmine Rotation',
    kb_rudern:'Kettlebell Rudern',kb_swing:'Kettlebell Swing',kabel_brust:'Kabelzug Brustpresse',kabel_rotation:'Kabelzug Rotation'}[k]||k);
}
async function fbKarte(box,o={}){
  if(!box)return;
  const owner=SVU?.id;
  const d=await fbLaden(true);
  if(SVU?.id!==owner||!box.isConnected)return;
  let card=box.querySelector('#fbBegleiter');
  const html=fbHtml(d,o);
  if(!html){card?.remove();return}
  if(!card){card=document.createElement('section');card.id='fbBegleiter';card.className='fb-karte';
    const anker=o.anker||box.querySelector('#fiPlanZ');(anker||box.firstElementChild)?.after(card)}
  card.innerHTML=html;
  const msg=()=>card.querySelector('.fb-msg');
  const sperren=an=>card.querySelectorAll('button').forEach(b=>b.disabled=an);
  const rufen=async(fn,args,meldung)=>{
    if(SVU?.id!==owner||!card.isConnected)return;sperren(true);
    try{const {data,error}=await fiSb().rpc(fn,args);if(error)throw error;
      if(SVU?.id!==owner)return;
      const alt=FBG.owner===owner?FBG.d:null;
      FBG.owner=owner;FBG.d=fn==='fitinn_begleiter_ruhe'?{...(alt||{}),ruhe:data?.bis||null}:(data&&typeof data==='object'?{...data,ruhe:alt?.ruhe??null}:data);
      const neu=fbHtml(FBG.d,o);card.innerHTML=neu||'<p class="fb-msg" role="status" aria-live="polite"></p>';fbBinden();
      const m=msg();if(m)m.textContent=data?.hinweis||meldung;if(!neu)setTimeout(()=>{if(!fbHtml(FBG.d,o))card.remove()},4000);
      if(typeof o.danach==='function')setTimeout(o.danach,1200);}
    catch{sperren(false);const m=msg();if(m)m.textContent='Hat nicht geklappt. Versuch es gleich noch einmal.'}
  };
  const fbBinden=()=>{
    card.querySelectorAll('[data-fb-ja]').forEach(b=>b.onclick=()=>{const v=(FBG.d?.vorschlaege||[]).find(x=>x.id===b.dataset.fbJa);
      rufen('fitinn_vorschlag_entscheiden',{p_id:b.dataset.fbJa,p_ja:true},v?.art==='erholung'?'Gemerkt.':v?.eigen?'Dein Plan ist angepasst.':'Ziel gespeichert. Es erscheint beim ersten Satz dieser Übung.')});
    card.querySelector('[data-fb-ruhe-weg]')?.addEventListener('click',()=>rufen('fitinn_begleiter_ruhe',{p_tage:0},'Pause aufgehoben. Der Begleiter darf wieder Mehrgewicht vorschlagen, wenn deine Sätze es zeigen.'));
    card.querySelectorAll('[data-fb-nein]').forEach(b=>b.onclick=()=>rufen('fitinn_vorschlag_entscheiden',{p_id:b.dataset.fbNein,p_ja:false},'Alles klar, es bleibt wie es ist.'));
    card.querySelectorAll('[data-fb-weg]').forEach(b=>b.onclick=()=>rufen('fitinn_ziel_weg',{p_uebung:b.dataset.fbWeg},'Ziel entfernt.'));
  };
  fbBinden();
}
// Planblatt: Karte unter die Zahlen.
(function(){
  if(typeof fiPlanBlatt!=='function')return;
  const alt=fiPlanBlatt;
  window.fiPlanBlatt=fiPlanBlatt=async function(){
    const r=await alt.apply(this,arguments);
    const box=document.querySelector('.fi-planb');
    if(box&&!fiJugend())fbKarte(box);
    return r;
  };
})();
// Satzansicht: Ein übernommenes Ziel gilt genau einmal, und nur wenn das letzte Gewicht noch das ist, auf dem der Vorschlag beruht.
// Der Server löscht es, sobald ein Satz der Übung gespeichert ist, und nach 21 Tagen.
(function(){
  if(typeof fwEmpfehlung!=='function')return;
  const alt=fwEmpfehlung;
  window.fwEmpfehlung=fwEmpfehlung=function(d,u,satz){
    const E=alt.apply(this,arguments);
    try{
      const z=u?.kg?fbZiel(u.k):null;
      const heute=(d?.saetze||[]).some(s=>s.uebung===u.k);
      if(!z||heute||!E||E.locker||E.neuWaehlen||fbLocker())return E;
      const vorher=Number(E.ref?.kg);
      if(!Number.isFinite(vorher)||z.alt==null||vorher!==z.alt)return E;
      return {...E,kg:z.kg,ziel:z.kg,text:fbZielText(u.k)+' Bleibt die Bewegung nicht sauber, nimm das alte Gewicht.'};
    }catch{return E}
  };
})();
// Beim Start der Einheit die Ziele laden, damit der erste Satz sie kennt.
(function(){
  if(typeof fwStart!=='function')return;
  const alt=fwStart;
  window.fwStart=fwStart=async function(){try{await Promise.race([fbLaden(true),new Promise(r=>setTimeout(r,1500))])}catch{}return alt.apply(this,arguments)};
})();

// Rückfrage nach dem Training (434): freiwillig, drei Antworten. Gespeichert wird nur bei „zu viel“ oder „tut weh“ eine Pause für Mehrgewicht,
// nie das Befinden selbst. Bei Schmerzen steht der Hinweis, aufzuhören und jemanden zu fragen; die App stellt keine Diagnose.
function fbBefindenHtml(){
  return `<section class="fb-befinden" aria-label="Wie geht es deinem Körper?"><strong>Wie geht es deinem Körper?</strong><span class="fb-leise">Freiwillig · Bei Überlastung oder Schmerz pausieren Gewichtstipps für 14 Tage. Nur das Enddatum wird gespeichert.</span>
    <div class="fb-wahl"><button type="button" class="fb-stimmung" data-fb-bef="gut" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 13q4 6 8 0M8 9h.1M16 9h.1"/></svg>Alles gut</button><button type="button" class="fb-stimmung" data-fb-bef="zuviel" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 15h8M7 9l2 1M17 9l-2 1"/></svg>War zu viel</button><button type="button" class="fb-stimmung" data-fb-bef="weh" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 16q4-5 8 0M7 8l2 2-2 1M17 8l-2 2 2 1"/></svg>Etwas tut weh</button></div>
    <p class="fb-bef-msg" role="status" aria-live="polite"></p></section>`;
}
function fbBefindenBinden(sec){
  const owner=SVU?.id,msg=sec.querySelector('.fb-bef-msg');
  sec.querySelectorAll('[data-fb-bef]').forEach(b=>b.onclick=async()=>{
    if(SVU?.id!==owner||b.disabled)return;
    const art=b.dataset.fbBef;
    sec.querySelectorAll('[data-fb-bef]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(art==='gut'){msg.textContent='Danke. Weiter so.';return}
    const tage=14;
    sec.querySelectorAll('[data-fb-bef]').forEach(x=>x.disabled=true);
    try{const {data,error}=await fiSb().rpc('fitinn_begleiter_ruhe',{p_tage:tage});if(error)throw error;
      if(SVU?.id!==owner||!sec.isConnected)return;
      const bis=fbDatum(data?.bis);
      msg.textContent=art==='weh'
        ?'Hör auf, wenn etwas weh tut, und sprich mit Niklas, bevor du wieder mehr Gewicht nimmst. Bei starken oder anhaltenden Schmerzen geh zum Arzt. Bis '+bis+' schlägt dir der Begleiter kein Mehrgewicht vor.'
        :'Alles klar. Bis '+bis+' schlägt dir der Begleiter kein Mehrgewicht vor. Ruhetage gehören dazu.';
      FBG.lauf=null;if(FBG.owner===owner&&FBG.d)FBG.d={...FBG.d,ruhe:data?.bis||null,ziele:Object.fromEntries(Object.entries(FBG.d.ziele||{}).filter(([,z])=>!(Number(z?.kg)>Number(z?.kg_alt??0)))),vorschlaege:(FBG.d.vorschlaege||[]).filter(v=>v.art!=='steigern')};
    }catch{if(sec.isConnected){msg.textContent='Nicht gespeichert. Versuch es gleich noch einmal.';sec.querySelectorAll('[data-fb-bef]').forEach(x=>{x.disabled=false;x.setAttribute('aria-pressed','false')})}}
  });
}
if(typeof fwAbschluss==='function'){
  const _abs160=fwAbschluss;
  fwAbschluss=function(){
    const r=_abs160.apply(this,arguments);
    try{if(typeof FW!=='undefined'&&!FW.demo){const h=fwHub(),rpe=h?.querySelector('.fw-rpe');
      if(rpe&&!h.querySelector('.fb-befinden')){const w=document.createElement('div');w.innerHTML=fbBefindenHtml();const sec=w.firstElementChild;rpe.after(sec);fbBefindenBinden(sec)}}}
    catch(e){console.warn('Befinden',e)}
    return r;
  };
}

(function(){var s=document.createElement('style');s.textContent="/* Trainingsbegleiter, Anthrazit */\n.fb-karte{margin:12px 0;padding:14px;border-radius:14px;background:#26312e;border:1px solid rgba(193,225,209,.14);color:#f1f5ef;display:grid;gap:8px;overflow-wrap:anywhere}\n.fb-karte .fb-auge{margin:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#bbd9b4}\n.fb-karte h3{margin:0;font-size:18px}\n.fb-karte .fb-text{margin:0;font-size:16px}\n.fb-karte details summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:#bbd9b4}\n.fb-karte details p{margin:4px 0;font-size:14px;line-height:1.45}\n.fb-karte .fb-leise{color:#bed0c4;font-size:13px;margin:0}\n.fb-karte .fb-knoepfe{display:flex;gap:8px;flex-wrap:wrap}\n.fb-karte .fb-knoepfe .btn{min-height:44px;flex:1 1 140px}\nhtml body:not(#_) #fbBegleiter.fb-karte .fb-knoepfe .btn:not(.ghost){background:#34453e!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important;box-shadow:none!important}\nhtml body:not(#_) #fbBegleiter.fb-karte .fb-knoepfe .btn.ghost{background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.14)!important}\n.fb-karte .fb-ziele{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.fb-karte .fb-ziele li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}\n.fb-karte .fb-weg{min-height:44px;min-width:44px;background:#2e3b37;color:#f1f5ef;border:0;border-radius:10px;padding:0 10px}\n.fb-karte .fb-msg{margin:0;font-size:13px;color:#bbd9b4}\n.fb-karte .fb-msg:empty{display:none}\n/* Fit-Inn-Blätter im Anthrazit-Design (CI_ANTHRAZIT.md): Planblatt, Anmeldung, Status */\nhtml body:not(#_) #modal:has(.fi-blatt){--bg:#1b2221;--surface:#26312e;--surface2:#2e3b37;--surface3:#34453e;--ink:#f1f5ef;--ink2:#bed0c4;--line:rgba(193,225,209,.14);\n background:#1b2221!important;color:#f1f5ef!important;border-color:rgba(193,225,209,.14)!important;color-scheme:dark}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-auge{color:#bbd9b4!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .note{color:#bed0c4!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-zahl div{background:#26312e!important;border-color:rgba(193,225,209,.14)!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .btn:not(.ghost){background:#c7dfbb!important;color:#17241e!important;border:0!important} /* design-ausnahme: Hauptknopf in der Aktionsfarbe laut CI */\nhtml body:not(#_) #modal:has(.fi-blatt) .btn.ghost{background:#34453e!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.14)!important}\nhtml body:not(#_) #modal:has(.fi-blatt) #svClose{background:#2e3b37!important;color:#f1f5ef!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-hl{color:#FF8731!important}\nhtml body:not(#_) #modal:has(.fi-blatt) :is(input:not([type=checkbox],[type=radio]),textarea,select):not(.fi-feld *):not(.fi-sigs *){background:#2e3b37!important;color:#f1f5ef!important;border-color:rgba(193,225,209,.24)!important}\n/* Rückfrage nach dem Training und Pause für Mehrgewicht (434) */\n.fb-ruhe{margin:6px 0;color:#f1f5ef;font-size:14px}\nhtml body:not(#_) .fb-ruhe-weg{min-height:44px}\n.fb-befinden{display:grid;gap:8px;margin:14px 0;padding:12px;border:1px solid rgba(193,225,209,.16);border-radius:14px;background:#26312e}\n.fb-befinden strong{color:#f1f5ef}\n.fb-befinden .fb-leise{color:#bed0c4;font-size:12px}\n.fb-wahl{display:flex;gap:8px;flex-wrap:wrap}\nhtml body:not(#_) .fb-wahl .btn{min-height:44px;flex:1 1 auto;background:transparent!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.3)!important}\nhtml body:not(#_) .fb-wahl .btn[aria-pressed=\"true\"]{background:#34453e!important;border-color:#c7dfbb!important}\n.fb-bef-msg{margin:0;color:#f1f5ef;font-size:14px;line-height:1.4}\n\n#fwHub .fw-finish .fb-befinden{padding:0;border:0;background:none;margin:8px 0;gap:10px}\n#fwHub .fw-finish .fb-leise{order:2;font-size:12px;line-height:1.4}\n#fwHub .fw-finish .fb-bef-msg{order:3;margin:0}\n#fwHub .fw-finish .fb-bef-msg:empty,#fwHub .fw-finish #fwMsg:empty{display:none}\n#fwHub .fw-finish .fb-wahl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}\n#fwHub .fw-finish [data-fb-bef]{--tone:#b7edbd;display:flex!important;flex-direction:column;gap:9px;justify-content:center;align-items:center;min-height:84px;padding:8px 0!important;font-size:clamp(12px,3.55vw,14px)!important;letter-spacing:-.02em;line-height:1.2;border-radius:16px!important;background:linear-gradient(160deg,color-mix(in srgb,var(--tone) 12%,#191e1e),#202525)!important;border:1px solid color-mix(in srgb,var(--tone) 23%,transparent)!important}\n#fwHub .fw-finish [data-fb-bef=zuviel]{--tone:#ffb668}\n#fwHub .fw-finish [data-fb-bef=weh]{--tone:#ff9087}\n#fwHub .fw-finish [data-fb-bef] svg{width:30px;height:30px;color:var(--tone)}\n#fwHub .fw-finish [data-fb-bef][aria-pressed=true]{background:var(--tone)!important;color:#131918!important;opacity:1!important}\n#fwHub .fw-finish [aria-pressed=true] svg{color:inherit}\n#fwHub .fw-finish .fw-rpe input{accent-color:#ffb269}\n#fwHub .fw-finish #fwMsg{font-size:14px;line-height:1.4;margin:0;color:#ffca91}\n#fwHub .fw-finish #fwMsg~p{font-size:13px;color:#c1cbc6;margin:0}\n#fwHub .fw-finish .fw-unten{display:grid!important;grid-template-columns:50px minmax(0,1fr);gap:10px!important}\n#fwHub .fw-finish #fwUeb{grid-area:1/1;display:grid;place-items:center;padding:0!important;background:#2c3634!important;min-height:44px;color:#ced8d4!important}\n#fwHub .fw-finish #fwFertig{background:#ffb36c!important;color:#181b19!important;border-radius:16px!important}\n@media(prefers-reduced-motion:no-preference){\n#fwHub .fw-finish [data-fb-bef] svg{transition:transform .18s ease-out}\n#fwHub .fw-finish [aria-pressed=true] svg{transform:scale(1.13) translateY(-1px)}\n}\n\n#fwHub .fw-finish .fb-stimmung{color:#f5f6f2;font-family:inherit;font-weight:650;cursor:pointer}\n#fwHub .fw-finish .fb-stimmung:disabled{opacity:.6}\n#fwHub .fw-finish #fwMsg:has(+[data-ende-sichern]){margin-bottom:-6px}\n#fwHub#fwHub .fw-finish button[data-ende-sichern]{font-size:14px!important;color:#ffd2a2!important;background:transparent!important;min-height:44px!important;text-align:left;padding:0!important;text-decoration:underline;text-underline-offset:4px}\n#fwHub .fw-finish .fw-korr[inert]{display:none}\n#fwHub .fw-b.fw-finish{gap:9px}\n\n#fwHub:has(>.fw-b.fw-finish){\n background:linear-gradient(180deg,#0c101026,#10131300 11%,#101313df 31%,#101313f8 65%),linear-gradient(90deg,#090e0f9c,transparent 72%),url(\"partner/pump-feedback.webp\") center top/cover no-repeat #101313!important}\n#fwHub .fw-b.fw-finish{min-height:100%;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px));gap:10px}\n#fwHub .fw-b.fw-finish .fw-x{font-size:0!important;width:44px;height:44px;border-radius:50%!important;background:#101414a8!important;padding:0!important}\n#fwHub .fw-b.fw-finish .fw-x:before{content:'×';font:300 28px/1 system-ui;color:white}\n#fwHub .fw-b.fw-finish .fw-auge{margin:clamp(8px,5vh,50px) 0 0;color:#ffbc7a;letter-spacing:.16em;font-size:12px}\n#fwHub .fw-b.fw-finish h2{font:800 clamp(34px,10vw,52px)/1 Heim,InterV,sans-serif;letter-spacing:-.04em;margin:0;text-shadow:0 2px 12px #0008}\n#fwHub .fw-finish #fwTeilstand{margin:0;color:#e5e9e7}\n#fwHub .fw-finish .fw-zahl.breit{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:8px 0;margin-top:8px;background:transparent!important;border-block:1px solid #ffffff20;border-radius:0!important}\n#fwHub .fw-finish .fw-zahl.breit>div{display:flex;align-items:center;gap:6px;flex-shrink:0}\n#fwHub .fw-finish #fwC{font-size:20px;min-width:60px;text-align:center}\n#fwHub .fw-finish #fwC:after{content:' min';font-size:12px;color:#d4d7d6}\n#fwHub .fw-finish .fw-zahl button{background:#ffffff14!important;width:44px;height:44px}\n#fwHub .fw-finish .fw-rpe{gap:0;margin-top:6px}\n#fwHub .fw-finish #fwRt{color:#ffbd7c}\n#fwHub .fw-finish #fwRpe{appearance:none;opacity:1;margin:0;height:40px;background:linear-gradient(90deg,#ffb464 var(--level),#414746 var(--level)) center/100% 5px no-repeat}\n#fwHub .fw-finish #fwRpe::-webkit-slider-thumb{appearance:none;width:20px;height:20px;border-radius:50%;background:#ffbc7d;box-shadow:0 0 0 5px #ffae5526}\n#fwHub .fw-finish .fb-befinden{margin:0}\n#fwHub .fw-finish .fb-befinden strong{font-size:18px;letter-spacing:-.03em}\n#fwHub .fw-finish .fb-stimmung{transition:background-color .2s}\n#fwHub .fw-finish #fwMsg{padding:10px 12px;border-radius:12px;background:#ffb5640f}\n#fwHub .fw-finish #fwMsg:has(+[data-ende-sichern]){padding-bottom:0;border-radius:12px 12px 0 0;margin-bottom:-10px;text-align:center}\n#fwHub#fwHub .fw-finish button[data-ende-sichern]{background:#ffb5640f!important;border-radius:0 0 12px 12px!important}\n#fwHub .fw-finish #fwMsg~p{text-align:center}\n@media(min-width:700px){#fwHub:has(>.fw-b.fw-finish){background-size:cover,cover,100% auto!important;background-position:center,center,center 16%!important}}\n@media(prefers-reduced-motion:no-preference){\n#fwHub .fw-finish .fb-stimmung{animation:fbArrive .25s ease-out backwards}\n#fwHub .fw-finish .fb-stimmung:nth-child(2){animation-delay:45ms}\n#fwHub .fw-finish .fb-stimmung:last-child{animation-delay:90ms}\n@keyframes fbArrive{from{transform:translateY(7px);opacity:0}}\n}\n";document.head.appendChild(s);})();
/* svm161: Tagebuch dauerhaft (433, Präfix tb, TB). Albert, 19.12.2026: Entwicklung über Jahre, „wenn es geht, für immer“.
   Das Tagebuch in svm107 hält nur sieben Tage im Gerät. Mit Einwilligung beobachtet dieses Modul jeden Schreibvorgang auf
   `sv-journal-v1:<Konto>`: Geänderte Tage gehen auf den Server, Tage, die das Gerät nach sieben Tagen fallen lässt, bleiben dort als
   Archiv (nur anlegen, nie über einen neueren Stand schreiben). Ein Tag, den der Spieler in den letzten sieben Tagen selbst leert, wird
   auch auf dem Server entfernt. Ohne Einwilligung passiert nichts: keine Warteschlange, nichts über sieben Tage hinaus.
   Wer svm107 (Tagebuch, Datumsschlüssel, Aufräumen) ändert, prüft dieses Modul mit (Test check_round590). */
const TB={stand:null,owner:null,lauf:null};
const TB_RE=/^sv-journal-v1:(.+)$/;
let TB_LS=null;try{TB_LS=window.localStorage}catch{}
const tbGet=k=>{try{return Storage.prototype.getItem.call(TB_LS,k)}catch{return null}};
const tbSetRoh=(k,v)=>Storage.prototype.setItem.call(TB_LS,k,v);
const tbRmRoh=k=>{try{Storage.prototype.removeItem.call(TB_LS,k)}catch{}};
// Gleiche Tagesgrenze wie svm107: Gerätezeit, die letzten sieben Kalendertage einschließlich heute.
function tbGrenze(){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate()-6,12).toLocaleDateString('sv-SE')}
function tbLesen(k){try{const v=JSON.parse(tbGet(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
function tbDauer(uid){return !!uid&&!!tbGet('tb-ja:'+uid)}
function tbQueue(uid){return tbLesen('sv-journal-sync:'+uid)}
function tbQueueSetzen(uid,q){const s=JSON.stringify(q);if(s==='{}')tbRmRoh('sv-journal-sync:'+uid);else tbSetRoh('sv-journal-sync:'+uid,s)}
function tbJaSetzen(uid,fassung){try{if(fassung)tbSetRoh('tb-ja:'+uid,fassung);else{tbRmRoh('tb-ja:'+uid);tbRmRoh('sv-journal-sync:'+uid)}}catch{}}
// Liefert die neue Warteschlange oder null, wenn nichts dazukommt.
function tbVormerken(uid,alt,neu){
  if(!tbDauer(uid))return null;
  const q=tbQueue(uid),grenze=tbGrenze();let mehr=false;
  for(const k of new Set([...Object.keys(alt),...Object.keys(neu)])){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(k))continue;
    if(Object.hasOwn(neu,k)){if(JSON.stringify(neu[k])!==JSON.stringify(alt[k])){q[k]={d:neu[k],a:0};mehr=true}}
    else if(k>=grenze){q[k]={d:null,a:0};mehr=true}                 // in den letzten sieben Tagen selbst geleert
    else if(!q[k]&&alt[k]&&typeof alt[k]==='object'){q[k]={d:alt[k],a:1};mehr=true} // vom Gerät nach sieben Tagen entfernt: Archiv
  }
  return mehr?q:null;
}
(function(){
  const set=Storage.prototype.setItem,rm=Storage.prototype.removeItem;
  const treffer=(self,k)=>TB_LS&&self===TB_LS&&typeof k==='string'&&k.match(TB_RE);
  Storage.prototype.setItem=function(k,v){
    const m=treffer(this,k);let q=null;
    if(m){try{const neu=JSON.parse(v||'{}');if(neu&&typeof neu==='object')q=tbVormerken(m[1],tbLesen(k),neu)}catch{}}
    // Erst die Warteschlange, dann das Tagebuch: Ist der Speicher voll, scheitert beides und kein Tag geht verloren.
    if(q)tbQueueSetzen(m[1],q);
    const r=set.apply(this,arguments);
    if(q)tbSenden(m[1]);
    return r;
  };
  Storage.prototype.removeItem=function(k){
    const m=treffer(this,k);let q=null;
    if(m){try{q=tbVormerken(m[1],tbLesen(k),{})}catch{}}
    if(q)tbQueueSetzen(m[1],q);
    const r=rm.apply(this,arguments);
    if(q)tbSenden(m[1]);
    return r;
  };
})();
const tbSb=()=>typeof fiSb==='function'&&fiSb()||(typeof SVB!=='undefined'?SVB?.sb:null);
async function tbStand(neu){
  const uid=typeof SVU!=='undefined'?SVU?.id:null;if(!uid)return null;
  if(!neu&&TB.owner===uid&&TB.stand)return TB.stand;
  try{const sb=tbSb();if(!sb)return null;
    const {data,error}=await sb.rpc('tagebuch_stand');if(error)throw error;
    if(SVU?.id!==uid)return null;TB.owner=uid;TB.stand=data;
    tbJaSetzen(uid,data?.darf&&data.einwilligung===data.fassung?data.fassung:null);
    return data}catch{return null}
}
async function tbSenden(uid){
  if(typeof SVU==='undefined'||SVU?.id!==uid||!tbDauer(uid))return;
  if(TB.lauf)return TB.lauf;
  const q=tbQueue(uid),ks=Object.keys(q).sort().slice(0,60);if(!ks.length)return;
  const tage={},archiv={};for(const k of ks)(q[k]?.a?archiv:tage)[k]=q[k]?.d??null;
  TB.lauf=(async()=>{
    let weiter=false;
    try{const sb=tbSb();const {data,error}=await sb.rpc('tagebuch_setzen',{p_tage:tage,p_archiv:archiv});
      if(error){if(error.code==='42501')await tbStand(true);throw error}
      if(SVU?.id!==uid)return;
      const weg=new Set(data?.abgelehnt||[]),jetzt=tbQueue(uid);
      for(const k of ks)if(weg.has(k)||JSON.stringify(jetzt[k])===JSON.stringify(q[k]))delete jetzt[k];
      tbQueueSetzen(uid,jetzt);weiter=Object.keys(jetzt).length>0;
    }catch{}finally{TB.lauf=null}
    if(weiter)await tbSenden(uid);
  })();
  return TB.lauf;
}
// Neues Gerät: fehlt das Tagebuch hier ganz und wartet nichts mehr, die letzten sieben Tage vom Server zurückholen.
async function tbWiederherstellen(uid){
  const k='sv-journal-v1:'+uid;
  if(!tbDauer(uid)||Object.keys(tbLesen(k)).length||Object.keys(tbQueue(uid)).length)return;
  try{const grenze=tbGrenze(),{data,error}=await tbSb().rpc('tagebuch_alle',{p_ab:grenze});if(error||SVU?.id!==uid||!data)return;
    const letzte=Object.fromEntries(Object.entries(data).filter(([t])=>t>=grenze));
    if(Object.keys(letzte).length&&!Object.keys(tbLesen(k)).length&&!Object.keys(tbQueue(uid)).length)tbSetRoh(k,JSON.stringify(letzte));
  }catch{}
}
function tbDatum(t){return t?new Date(t+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}):''}
// Verlauf über Monate: nur Zahlen aus den eigenen Tagen, nichts Geschätztes.
function tbVerlaufHtml(alle){
  const m=new Map();
  for(const [t,d] of Object.entries(alle||{}).sort()){
    if(!d||typeof d!=='object')continue;
    const k=t.slice(0,7),z=m.get(k)||{tage:0,kg:null,kcal:0,kt:0,tr:0};z.tage++;
    if(Number.isFinite(d.kg))z.kg=d.kg;
    const kc=(Array.isArray(d.items)?d.items:[]).reduce((s,i)=>s+(Number.isFinite(i?.kcal)?i.kcal:0),0);if(kc>0){z.kcal+=kc;z.kt++}
    z.tr+=Array.isArray(d.sessions)?d.sessions.length:0;m.set(k,z);
  }
  if(!m.size)return '<p>Noch keine Tage im Verein gespeichert.</p>';
  const zahl=x=>String(x).replace('.',',');
  return '<table class="tb-verlauf"><thead><tr><th>Monat</th><th>Tage</th><th>Gewicht</th><th>kcal im Schnitt</th><th>Trainings</th></tr></thead><tbody>'+
    [...m].reverse().map(([k,z])=>'<tr><td>'+new Date(k+'-15T12:00:00').toLocaleDateString('de-DE',{month:'short',year:'numeric'})+'</td><td>'+z.tage+'</td><td>'+(z.kg!=null?zahl(z.kg)+' kg':'')+'</td><td>'+(z.kt?Math.round(z.kcal/z.kt):'')+'</td><td>'+z.tr+'</td></tr>').join('')+
    '</tbody></table><small>Gewicht: letzter Wert im Monat. kcal: nur Tage mit eingetragenen Mahlzeiten.</small>';
}
function tbHtml(st){
  if(!st?.darf)return '';
  if(st.einwilligung===st.fassung)return `<p class="tb-ok">Dauerhaft im Verein gespeichert${st.tage?' · '+st.tage+(st.tage===1?' Tag':' Tage')+' seit '+tbDatum(st.seit):''}.</p>
    <div class="tb-knoepfe"><button type="button" data-tb-verlauf>Verlauf ansehen</button><button type="button" class="tb-weg" data-tb-weg>Alles löschen</button></div>
    <div class="tb-verlauf-box" hidden></div><p class="tb-msg" role="status" aria-live="polite"></p>`;
  return `<strong>Dein Tagebuch über Jahre behalten?</strong>
    <p>Damit du deine Entwicklung über Jahre siehst, speichern wir dein Tagebuch dauerhaft im Verein, nicht nur sieben Tage auf diesem Handy: Größe, Gewicht, Mahlzeiten mit Kalorien, Trainingseinträge und dein Wochengefühl. Das sind Gesundheitsdaten. In der App siehst nur du sie, auch Trainer und Admins nicht. Freiwillig, du kannst alles jederzeit löschen. <a href="datenschutz.html" target="_blank" rel="noopener">Mehr in der Datenschutzerklärung</a></p>
    <div class="tb-knoepfe"><button type="button" data-tb-ja>Ja, dauerhaft speichern</button><button type="button" data-tb-nein>Nur auf diesem Handy</button></div><p class="tb-msg" role="status" aria-live="polite"></p>`;
}
// Texte im offenen Tagebuch nachziehen, sobald sich die Einwilligung ändert.
function tbBlattTexte(sheet,uid){
  if(typeof hzJournalOrt!=='function')return;const o=hzJournalOrt(uid);
  const p=sheet.querySelector('.hz-journal-ort');if(p)p.textContent=o.text;
  const b=sheet.querySelector('.hz-help-content>details:last-child button');if(b)b.textContent=o.loeschen;
}
async function tbKarte(sheet){
  const uid=SVU?.id;if(!uid||sheet.querySelector('.tb-box')||sheet.dataset.tb===uid)return;
  sheet.dataset.tb=uid;
  const st=await tbStand(true);if(!st?.darf||SVU?.id!==uid||!sheet.isConnected)return;
  tbBlattTexte(sheet,uid);
  if(st.einwilligung!==st.fassung&&tbGet('tb-nein:'+uid)>String(Date.now()))return;
  const box=document.createElement('section');box.className='tb-box';
  const head=sheet.querySelector('.hz-help-head');(head||sheet.firstElementChild)?.after(box);
  const zeichnen=s=>{box.innerHTML=tbHtml(s);binden();tbBlattTexte(sheet,uid)};
  const msg=t=>{const m=box.querySelector('.tb-msg');if(m)m.textContent=t};
  const rufen=async(fn,args)=>{const {data,error}=await tbSb().rpc(fn,args);if(error)throw error;TB.owner=uid;TB.stand=data;return data};
  function binden(){
    box.querySelector('[data-tb-ja]')?.addEventListener('click',async()=>{
      if(SVU?.id!==uid)return;
      try{const s=await rufen('tagebuch_einwilligen',{p_fassung:st.fassung});tbJaSetzen(uid,s.fassung);
        const q=tbQueue(uid);for(const [k,d] of Object.entries(tbLesen('sv-journal-v1:'+uid)))if(/^\d{4}-\d{2}-\d{2}$/.test(k))q[k]={d,a:0};
        tbQueueSetzen(uid,q);await tbSenden(uid);
        zeichnen(await tbStand(true)||s);msg('Gespeichert. Ab jetzt bleibt dein Tagebuch erhalten.')}
      catch{msg('Hat nicht geklappt. Versuch es gleich noch einmal.')}
    });
    box.querySelector('[data-tb-nein]')?.addEventListener('click',()=>{
      try{tbSetRoh('tb-nein:'+uid,String(Date.now()+30*864e5))}catch{}tbJaSetzen(uid,null);box.remove()});
    box.querySelector('[data-tb-verlauf]')?.addEventListener('click',async e=>{
      const v=box.querySelector('.tb-verlauf-box'),knopf=e.currentTarget;
      if(!v.hidden){v.hidden=true;knopf.textContent='Verlauf ansehen';return}
      msg('Lädt …');
      try{await tbSenden(uid);const {data,error}=await tbSb().rpc('tagebuch_alle',{});if(error)throw error;if(SVU?.id!==uid)return;
        v.innerHTML=tbVerlaufHtml(data);v.hidden=false;knopf.textContent='Verlauf zuklappen';msg('')}
      catch{msg('Verlauf lässt sich gerade nicht laden.')}
    });
    const weg=box.querySelector('[data-tb-weg]');
    if(weg)weg.addEventListener('click',async()=>{
      if(weg.dataset.sicher!=='1'){weg.dataset.sicher='1';weg.textContent='Wirklich alles löschen?';msg('Alle Tage im Verein werden gelöscht und nichts mehr gespeichert. Auf diesem Handy bleiben die letzten sieben Tage.');return}
      try{await rufen('tagebuch_loeschen',{});tbJaSetzen(uid,null);zeichnen(TB.stand);msg('Gelöscht. Ab jetzt bleibt dein Tagebuch nur auf diesem Handy.')}catch{msg('Hat nicht geklappt.')}
    });
  }
  zeichnen(st);
}
// Tagebuch-Blatt beobachten, Warteschlange nachziehen
(function(){
  const pruefen=()=>{const s=document.querySelector('dialog.hz-journal');if(s&&!s.querySelector('.tb-box')&&s.dataset.tb!==SVU?.id)tbKarte(s)};
  let geplant=false;
  new MutationObserver(()=>{if(geplant)return;geplant=true;requestAnimationFrame(()=>{geplant=false;pruefen()})}).observe(document.body,{childList:true,subtree:true});
  const nachziehen=async()=>{const uid=typeof SVU!=='undefined'?SVU?.id:null;if(!uid||navigator.onLine===false)return;
    await tbStand(true);if(SVU?.id!==uid||!tbDauer(uid))return;await tbSenden(uid);await tbWiederherstellen(uid)};
  window.addEventListener('online',nachziehen);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)nachziehen()});
  let n=0;const t=setInterval(()=>{if(++n>120)return clearInterval(t);if(typeof SVU!=='undefined'&&SVU?.id){clearInterval(t);nachziehen()}},1000);
})();

(function(){var s=document.createElement('style');s.textContent="/* Tagebuch dauerhaft, Anthrazit */\n.tb-box{margin:12px 0;padding:14px;border-radius:14px;background:#26312e;border:1px solid rgba(193,225,209,.14);color:#f1f5ef;display:grid;gap:8px;overflow-wrap:anywhere}\n.tb-box strong{font-size:16px}\n.tb-box p{margin:0;font-size:14px;line-height:1.45;color:#bed0c4}\n.tb-box .tb-ok{color:#bbd9b4}\n.tb-box .tb-knoepfe{display:flex;gap:8px;flex-wrap:wrap}\n.tb-box button{min-height:44px;flex:1 1 150px;border-radius:12px;font:inherit;font-weight:600;cursor:pointer}\nhtml body:not(#_) .tb-box [data-tb-ja]{background:#34453e!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important}\nhtml body:not(#_) .tb-box [data-tb-nein],html body:not(#_) .tb-box [data-tb-weg]{background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.14)!important}\n.tb-box .tb-msg:empty{display:none}\nhtml body:not(#_) .tb-box [data-tb-verlauf]{background:transparent!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important}\n.tb-box a{color:#bbd9b4;text-decoration:underline;min-height:44px;display:inline-flex;align-items:center}\n.tb-verlauf-box{overflow-x:auto}\n.tb-verlauf{width:100%;border-collapse:collapse;font-size:13px;color:#f1f5ef}\n.tb-verlauf th,.tb-verlauf td{padding:6px 4px;text-align:right;border-bottom:1px solid rgba(193,225,209,.14);white-space:nowrap}\n.tb-verlauf th:first-child,.tb-verlauf td:first-child{text-align:left}\n.tb-verlauf th{color:#bed0c4;font-weight:600}\n.tb-verlauf-box small{display:block;margin-top:6px;color:#bed0c4;font-size:12px}\n";document.head.appendChild(s);})();
/* svm162: Ausgabe der Drop-Ware abhaken (432, Präfix dga, DGA). Albert, 19.12.2026, Sweater-Ausgabe im Bürgerhaus:
   alphabetisch, Suche, ein Haken je Person (alle ihre Bestellungen zusammen), bezahlt oder offen daneben, gespeichert in der Datenbank. Mehrere Geräte gleichzeitig:
   die Liste lädt alle 15 Sekunden nach. Öffnen über den Knopf im Reiter Drops oder direkt mit #ausgabe=<drop>.
   Daten: app_drop_ausgabe(slug), app_drop_ausgabe_setzen(id, ja); offen bar kassiert über app_drop_bezahlt (wie in svm148). */
const DGA = { slug:null, liste:null, q:'', f:'alle', uhr:null, el:null, fehler:'' };
const dgaEur = c => (Number(c || 0) / 100).toLocaleString('de-DE', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' €';
const dgaNach = n => { const w = String(n || '').trim().split(/\s+/); return (w.length > 1 ? w[w.length - 1] + ' ' + w.slice(0, -1).join(' ') : w[0] || '').toLocaleLowerCase('de-DE'); };
const dgaZeit = s => s ? new Date(s).toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' }) : '';
/* Albert 23.12.2026: je Person eine Zeile mit allen ihren Bestellungen. Gleicher Name (ohne Groß und Klein) ist dieselbe Person. */
function dgaPersonen(l){
  const m = new Map();
  for(const r of l || []){
    const k = String(r.name || r.id).trim().toLocaleLowerCase('de-DE').replace(/\s+/g, ' ');
    let p = m.get(k);
    if(!p){ p = { id:'p:' + k, name:r.name, ids:[], offenIds:[], teile:[], nrs:[], cent:0, alleDa:true, am:null, von:null }; m.set(k, p); }
    p.ids.push(r.id); p.nrs.push(r.nr || ''); p.teile.push(...(r.teile || []));
    if(r.status === 'offen'){ p.offenIds.push(r.id); p.cent += Number(r.cent || 0); }
    if(!r.am) p.alleDa = false; else if(!p.am || r.am > p.am){ p.am = r.am; p.von = r.von; }
  }
  return [...m.values()].map(p => ({ ...p, am:p.alleDa ? p.am : null, status:p.offenIds.length ? 'offen' : 'bezahlt' }));
}
async function dgaLaden(){
  try{ const l = await svtRpc('app_drop_ausgabe', { p_slug:DGA.slug }); const alt = {}; (DGA.liste || []).forEach(y => { if(y.bleibt) alt[y.id] = y.bleibt; });
    const P = dgaPersonen(l); P.forEach(y => { if(alt[y.id]) y.bleibt = alt[y.id]; }); DGA.liste = P.sort((a, b) => dgaNach(a.name).localeCompare(dgaNach(b.name), 'de')); DGA.fehler = ''; }
  catch(e){ DGA.fehler = (e && e.message) || 'Liste lässt sich nicht laden.'; }
}
const dgaGroessen = t => { const n = {}; (t || []).forEach(g => { g = String(g).replace(/^2XL$/, 'XXL'); n[g] = (n[g] || 0) + 1; });
  return Object.entries(n).map(([g, k]) => `<i>${k > 1 ? k + ' × ' : ''}${svEsc(g)}</i>`).join(''); };
function dgaZeile(x){
  const da = !!x.am, offen = x.status === 'offen';
  return `<li class="dga-z${da ? ' da' : ''}" data-id="${svEsc(x.id)}">
    <button type="button" class="dga-haken" data-dga-haken aria-pressed="${da}" aria-label="${svEsc(x.name)} ${da ? 'hat abgeholt, Haken entfernen' : 'als abgeholt abhaken'}"><span aria-hidden="true">${da ? '✓' : ''}</span></button>
    <div class="dga-t"><b>${svEsc(x.name || 'Ohne Namen')}</b>
      <span class="dga-gr"><em>${(x.teile || []).length} Sweater:</em>${dgaGroessen(x.teile)}</span>
      <small>${svEsc((x.nrs || []).filter(Boolean).join(', '))}${da ? ' · abgeholt ' + dgaZeit(x.am) + (x.von ? ' von ' + svEsc(x.von) : '') : ''}</small></div>
    ${offen ? `<button type="button" class="dga-offen" data-dga-bar>Offen ${dgaEur(x.cent)}<small>bar kassiert?</small></button>` : '<span class="dga-ok">bezahlt</span>'}
  </li>`;
}
function dgaZeichnen(){
  const el = DGA.el; if(!el || !el.isConnected) return;
  const L = DGA.liste || [], ab = L.filter(x => x.am).length, of = L.filter(x => x.status === 'offen').length;
  const q = DGA.q.trim().toLocaleLowerCase('de-DE');
  const sicht = L.filter(x => (DGA.f === 'alle' || (DGA.f === 'fehlt' ? (!x.am || x.bleibt > Date.now()) : !!x.am)) && (!q || (x.name || '').toLocaleLowerCase('de-DE').includes(q) || (x.nrs || []).join(' ').toLowerCase().includes(q)));
  let buchst = '', html = '';
  for(const x of sicht){ const b = dgaNach(x.name).charAt(0).toUpperCase(); if(b !== buchst){ buchst = b; html += `<li class="dga-b" aria-hidden="true">${svEsc(b)}</li>`; } html += dgaZeile(x); }
  el.querySelector('.dga-zahl').innerHTML = `<b>${ab}</b> von ${L.length} abgeholt${of ? ` · <span class="dga-rot">${of} noch offen bezahlt</span>` : ''}`;
  el.querySelector('.dga-balken i').style.width = (L.length ? Math.round(ab / L.length * 100) : 0) + '%';
  el.querySelectorAll('[data-dga-f]').forEach(b => { const an = b.dataset.dgaF === DGA.f; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  el.querySelector('.dga-liste').innerHTML = DGA.fehler ? `<li class="dga-leer">${svEsc(DGA.fehler)}</li>` : !DGA.liste ? '<li class="dga-leer">Lädt …</li>' : html || '<li class="dga-leer">Niemand gefunden.</li>';
}
async function dgaOeffnen(slug){
  if(!slug) return; dgaZu(); DGA.slug = slug; DGA.liste = null; DGA.q = ''; DGA.f = 'fehlt';
  const titel = (typeof DRP !== 'undefined' && (DRP.drops || []).find(d => d.slug === slug)?.titel) || slug;
  const el = document.createElement('div'); el.id = 'dgaVoll'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ausgabe ' + titel);
  el.innerHTML = `<header><button type="button" class="dga-zu" data-dga-zu aria-label="Schließen">‹ Zurück</button><div><h2>Ausgabe</h2><p>${svEsc(titel)}</p></div></header>
    <div class="dga-kopf"><p class="dga-zahl" aria-live="polite"></p><div class="dga-balken"><i></i></div>
      <input type="search" class="dga-such" placeholder="Name oder Rechnungsnummer" aria-label="Suchen" autocomplete="off">
      <div class="dga-chips"><button type="button" data-dga-f="alle">Alle</button><button type="button" data-dga-f="fehlt">Noch nicht abgeholt</button><button type="button" data-dga-f="da">Abgeholt</button></div></div>
    <ul class="dga-liste"></ul>`;
  document.body.append(el); DGA.el = el; document.documentElement.classList.add('dga-offen');
  el.querySelector('.dga-such').oninput = e => { DGA.q = e.target.value; dgaZeichnen(); };
  el.addEventListener('click', async e => {
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.dgaZu !== undefined) return dgaZu();
    if(t.dataset.dgaF){ DGA.f = t.dataset.dgaF; (DGA.liste || []).forEach(y => { y.bleibt = 0; }); return dgaZeichnen(); }
    const z = t.closest('.dga-z'), x = z && (DGA.liste || []).find(y => y.id === z.dataset.id); if(!x) return;
    if(t.dataset.dgaHaken !== undefined){
      const ja = !x.am; x.am = ja ? new Date().toISOString() : null; x.von = ja ? (SVU?.name || '') : null;
      /* Albert 23.12.2026: Die Liste öffnet mit „Noch nicht abgeholt“. Abgehakte bleiben 6 Sekunden stehen, damit ein Fehltipp zurückgeht. */
      x.bleibt = ja ? Date.now() + 6000 : 0; if(ja) setTimeout(() => { if(DGA.el) dgaZeichnen(); }, 6100); dgaZeichnen();
      try{ let r = null; for(const id of x.ids) r = await svtRpc('app_drop_ausgabe_setzen', { p_id:id, p_ja:ja }); x.am = r?.am || null; x.von = r?.von || null; }
      catch(err){ x.am = ja ? null : new Date().toISOString(); kToast('Nicht gespeichert. Bitte noch einmal tippen.'); }
      return dgaZeichnen();
    }
    if(t.dataset.dgaBar !== undefined){
      if(t.dataset.sicher !== '1'){ t.dataset.sicher = '1'; t.innerHTML = `${dgaEur(x.cent)} bar erhalten?<small>Zum Bestätigen noch einmal tippen</small>`; setTimeout(() => { if(t.isConnected && t.dataset.sicher === '1') dgaZeichnen(); }, 5000); return; }
      t.disabled = true;
      try{ for(const id of x.offenIds) await svtRpc('app_drop_bezahlt', { p_id:id, p_art:'bar' }); x.status = 'bezahlt'; x.offenIds = []; kToast('Bar bezahlt eingetragen'); }
      catch(err){ kToast((err && err.message) || 'Nicht gespeichert.'); }
      return dgaZeichnen();
    }
  });
  el.addEventListener('keydown', e => { if(e.key === 'Escape') dgaZu(); });
  dgaZeichnen(); await dgaLaden(); dgaZeichnen();
  DGA.uhr = setInterval(async () => { if(document.hidden || !DGA.el) return; await dgaLaden(); dgaZeichnen(); }, 15000);
}
function dgaZu(){ if(DGA.uhr) clearInterval(DGA.uhr); DGA.uhr = null; DGA.el?.remove(); DGA.el = null; document.documentElement.classList.remove('dga-offen');
  if(/^#ausgabe=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
// Knopf im Reiter Drops, über der Zahlung
if(typeof drpZeichnen === 'function'){
  const _z162 = drpZeichnen;
  drpZeichnen = function(B){ _z162.apply(this, arguments);
    try{ const box = B.querySelector('.drp'); if(!box || !DRP.slug || box.querySelector('#dgaStart')) return;
      const k = document.createElement('div'); k.className = 'dga-start'; k.innerHTML = '<button type="button" class="btn" id="dgaStart">Ausgabe abhaken</button><span>Wer hat seine Ware schon? Alphabetisch zum Abhaken.</span>';
      const h = box.querySelector('#drzBox') || box.querySelector('.drp-h'); box.insertBefore(k, h || null);
      k.querySelector('button').onclick = () => dgaOeffnen(DRP.slug); }catch(e){ console.warn('Ausgabe', e); } }; }
// Direkter Link #ausgabe=<drop>: wie #drops (svm137) über svZiel und hashchange, wartet bis die Anmeldung fertig ist.
function dgaAusAdresse(h){ const m = /^#?ausgabe=([a-z0-9-]{1,60})$/.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate');
    if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done') && typeof SVU !== 'undefined' && SVU && SVU.id){ if(!DGA.el) dgaOeffnen(m[1]); }
    else if(Date.now() - t0 < 90000) setTimeout(los, 400); };
  los(); return true; }
if(typeof svZiel === 'function'){ const _zz162 = svZiel; svZiel = function(h){ if(dgaAusAdresse(h)) return Promise.resolve(true); return _zz162.apply(this, arguments); }; }
window.addEventListener('hashchange', e => { const h = String(e.newURL || '').replace(/^[^#]*/, ''); if(dgaAusAdresse(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} } });
if(/^#ausgabe=/.test(location.hash)) dgaAusAdresse(location.hash);

(function(){var s=document.createElement('style');s.textContent="/* Ausgabe der Drop-Ware, Anthrazit */\nhtml.dga-offen{overflow:hidden}\n#dgaVoll{position:fixed;inset:0;z-index:55;background:#1d2422;color:#f1f5ef;display:flex;flex-direction:column;font-family:inherit}\n#dgaVoll header{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 8px}\n#dgaVoll h2{margin:0;font-size:20px}\n#dgaVoll header p{margin:0;color:#bed0c4;font-size:13px}\nhtml body:not(#_) #dgaVoll .dga-zu{min-height:44px;min-width:44px;background:transparent!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.14)!important;border-radius:12px;padding:0 12px;font:inherit;cursor:pointer}\n#dgaVoll .dga-kopf{padding:0 14px 10px;display:grid;gap:8px;border-bottom:1px solid rgba(193,225,209,.14)}\n#dgaVoll .dga-zahl{margin:0;font-size:15px}\n#dgaVoll .dga-zahl b{font-size:22px;color:#bbd9b4}\n#dgaVoll .dga-rot{color:#ffb27a}\n#dgaVoll .dga-balken{height:6px;border-radius:3px;background:#2e3a36;overflow:hidden}\n#dgaVoll .dga-balken i{display:block;height:100%;background:#bbd9b4;transition:width .3s}\nhtml body:not(#_) #dgaVoll .dga-such{min-height:46px;border-radius:12px;background:#26312e!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.2)!important;padding:0 14px;font:inherit;font-size:16px}\n#dgaVoll .dga-chips{display:flex;gap:6px;flex-wrap:wrap}\nhtml body:not(#_) #dgaVoll .dga-chips button{min-height:40px;border-radius:20px;padding:0 14px;background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.2)!important;font:inherit;font-size:14px;cursor:pointer}\nhtml body:not(#_) #dgaVoll .dga-chips button.on{background:#34453e!important;color:#f1f5ef!important;border-color:#bbd9b4!important}\n#dgaVoll .dga-liste{list-style:none;margin:0;padding:6px 10px calc(30px + env(safe-area-inset-bottom));overflow-y:auto;flex:1;-webkit-overflow-scrolling:touch}\n#dgaVoll .dga-b{padding:12px 6px 4px;color:#7f948a;font-weight:700;font-size:13px}\n#dgaVoll .dga-z{display:flex;align-items:center;gap:12px;padding:8px 6px;border-bottom:1px solid rgba(193,225,209,.08)}\n#dgaVoll .dga-z.da .dga-t b{color:#9fb3a8;text-decoration:line-through;text-decoration-color:rgba(187,217,180,.5)}\nhtml body:not(#_) #dgaVoll .dga-haken{flex:0 0 52px;width:52px;height:52px;border-radius:14px;background:transparent!important;border:2px solid rgba(193,225,209,.35)!important;color:#1d2422!important;font-size:26px;font-weight:800;cursor:pointer;padding:0}\nhtml body:not(#_) #dgaVoll .dga-z.da .dga-haken{background:#bbd9b4!important;border-color:#bbd9b4!important}\n#dgaVoll .dga-t{flex:1;min-width:0;display:grid;gap:3px}\n#dgaVoll .dga-t b{font-size:16px;overflow-wrap:anywhere}\n#dgaVoll .dga-gr{display:flex;gap:4px;flex-wrap:wrap}\n#dgaVoll .dga-gr i{font-style:normal;font-size:13px;font-weight:700;padding:2px 8px;border-radius:8px;background:#2e3a36;color:#f1f5ef}\n#dgaVoll .dga-t small{color:#8fa298;font-size:12px}\n#dgaVoll .dga-ok{color:#bbd9b4;font-size:13px;flex:0 0 auto}\nhtml body:not(#_) #dgaVoll .dga-offen{flex:0 0 auto;min-height:44px;max-width:130px;border-radius:12px;background:rgba(255,135,49,.12)!important;color:#ffb27a!important;border:1px solid rgba(255,135,49,.5)!important;font:inherit;font-size:13px;font-weight:700;padding:4px 10px;cursor:pointer;display:grid;text-align:center}\n#dgaVoll .dga-offen small{font-weight:400;font-size:11px}\n#dgaVoll .dga-leer{padding:30px 10px;text-align:center;color:#bed0c4}\n.dga-start{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:10px 0}\n.dga-start span{color:var(--muted,#bed0c4);font-size:13px}\n\n/* je Person: Anzahl vor den Größen */\n#dgaVoll .dga-gr em{font-style:normal;font-weight:600;margin-right:6px;opacity:.85}\n";document.head.appendChild(s);})();
