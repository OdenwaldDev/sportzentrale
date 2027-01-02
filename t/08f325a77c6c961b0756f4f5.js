     if(saved.lesezeichen?.w===w&&saved.lesezeichen.stage<=saved[w])delete saved.lesezeichen;
    }
    const result=write();
    if(result===false)saved=prior;
    startStage();draw();
    const view=body.querySelector('.sj-transfer');
    if(view){view.open=true;view.querySelector('[role=status]').textContent=error||[add.length?(add.length===1?'Eine Aufgabe übernommen.':add.length+' Aufgaben übernommen.'):'',fresh.length?(fresh.length===1?'Ein Passtor-Ergebnis übernommen.':fresh.length+' Passtor-Ergebnisse übernommen.'):''].filter(Boolean).join(' ');view.scrollIntoView({block:'nearest'})}
   }catch{status.textContent='Code konnte nicht verarbeitet werden.'}
   finally{b.disabled=false}
   return
  }
  const previous=x.vorjahr||'';
  if(previous&&!formerTeams.includes(previous))return;
  if('erase'in x&&key&&uid===SVU?.id&&/^[0-9]{4}$/.test(x.erase)&&Number(x.erase)<year+(previous?1:0)){
   const target=archivePrefix(previous)+x.erase;
   const label=previous?formerName(previous)+' · Technikjahr ':'Technikjahr ';
   let before;
   try{before=localStorage.getItem(target)}catch{error='Archiv nicht verfügbar.';draw();return}
   if(!await svTrainingFrage(label+x.erase+' löschen?',[['Auf diesem Gerät','Alle Stufen, Einschätzungen und Vormerkungen dieses Jahres werden entfernt.']],'Jahr löschen')||!box.isConnected||uid!==SVU?.id)return;
   try{
    if(before!==localStorage.getItem(target))error='Das Archiv hat sich geändert. Prüfe den neuen Stand vor dem Löschen.';
    else{localStorage.removeItem(target);error=''}
   }catch{error='Löschen nicht möglich.'}
   draw('select');return;
  }
  if('archiv'in x){
   const w=Number(x.archiv),stage=Number(x.stufe);
   if(!Number.isInteger(w)||w<1||w>52||![1,2,3].includes(stage))return;
   choose(w);if(!done(w))level=stage-1;
   draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('logday'in x){
   const w=Number(x.logweek),stage=Number(x.logstage),date=x.logday;
   if(!b.isConnected||!uid||uid!==SVU?.id||!journal(saved,year,true).dates.get(date)?.some(([a,s])=>a===w&&s===stage))return;
   active=w;level=stage-1;
   draw();
   const article=body.querySelector('article'),back=document.createElement('button');
   back.className='sj-logback';back.type='button';
   back.textContent='‹ Übungstag vom '+date.split('-').reverse().join('.');
   back.onclick=event=>{
    event.stopPropagation();
    if(!back.isConnected||uid!==SVU?.id)return;
    const target=Array.from(body.querySelectorAll('.sj-progress [data-logday]')).find(el=>el.dataset.logday===date&&Number(el.dataset.logweek)===w&&Number(el.dataset.logstage)===stage);
    if(!target)return;
    target.closest('.sj-progress').open=true;target.closest('details').open=true;
    target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
   };
   article.prepend(back);back.focus({preventScroll:true});article.scrollIntoView({block:'start'});return;
  }
  if('revisit'in x||'monthstage'in x||'daystage'in x){
   const w=Number(x.revisit??x.monthstage??x.daystage),stage=Number(x.stage);
   if(!Number.isInteger(w)||w<1||w>52||![1,2,3].includes(stage)||done(w)<stage)return;
   active=w;level=stage-1;
   draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('jump'in x||'resume'in x){
   if('resume'in x&&(!allowed||weiter(journal(saved,year)).next!==Number(x.resume)))return;
   choose(Number(x.jump??x.resume));
   if('pinned'in x&&allowed)startStage();
   draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('technikcheck'in x){
   const day=todayKey(),val=Number(x.technikcheck),stage=level+1;
   if(!allowed||!b.isConnected||!body.contains(b)||x.checkday!==day||svPlanWoche()[0]!==year||![0,1,2].includes(val)||
      box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]')||
      !journal(saved,year).dates.get(day)?.some(([w,i])=>w===active&&i===stage))return;
   const field=checkKey(active,stage,day);
   if(saved[field]===val)delete saved[field];else saved[field]=val;
   if(persist)write();
   draw('[data-technikcheck="'+val+'"]');return;
  }
  if('practice'in x&&x.practiceDay!==todayKey()){
   draw();
   body.querySelector('[data-stage-status]').textContent='Der Tag hat gewechselt. Prüfe den neuen Stand, bevor du die Wiederholung einträgst.';
   return;
  }
  if('practice'in x&&canPractice()&&!box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]')){
   const date=todayKey(),k=practiceKey(),entries=new Set(practiced());
   if(entries.has(date)){entries.delete(date);delete saved[checkKey(active,level+1,date)]}else entries.add(date);
   if(entries.size)saved[k]=[...entries];else delete saved[k];
   if(persist)write();
  }
  if('bookmark'in x||'pin'in x){
   if(!allowed||box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]'))return;
   if(svPlanWoche()[0]!==year){error='Öffne das neue Technikjahr.';draw();return}
   const pin=bookmark();
   if('bookmark'in x){
    if(!pin)return;
    active=pin.w;level=pin.stage-1;
    draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
   }
   if(done(active)>=level+1)return;
   if(pin?.w===active&&pin.stage===level+1)delete saved.lesezeichen;
   else saved.lesezeichen={w:active,stage:level+1};
   if(persist)write();
  }
  if('repeat'in x&&done(active)>=level+1){
   if(svPlanWoche()[0]!==year){error='Öffne das neue Technikjahr, um eine Stufe vorzumerken.';draw();return}
   if(merkstufe(saved,active)===level+1)delete saved['r'+active];
   else saved['r'+active]=level+1;
   if(persist)write();
  }
  if('now'in x||'w'in x){
   active='now'in x?Math.min(week,52):+x.w;
   if(allowed)startStage();else choose(active);
  }
  if('preview'in x&&level<2&&done(active)===level+1){
   level++;draw('[data-l="'+level+'"]');body.querySelector('.sj-steps').scrollIntoView({block:'center'});return;
  }
  if('etappe'in x){
   level=+x.etappe;
   draw('[data-l="'+level+'"]');
   body.querySelector('.sj-steps').scrollIntoView({block:'start'});
   return;
  }
  if('l'in x)level=+x.l;
  if('mark'in x&&allowed&&done(active)<=level+1){
   const undo=done(active)===level+1;
   if(svPlanWoche()[0]!==year){
    error='Das neue Technikjahr hat begonnen. Öffne den Bereich erneut, bevor du eine Stufe speicherst.';
    draw();return;
   }
   if(undo&&practiced().length&&(!await svTrainingFrage('Stufe zurücknehmen?',[['Wiederholungen','Auch die Übungstage für diese Stufe werden entfernt.']],'Stufe zurücknehmen')||!b.isConnected||uid!==SVU?.id))return;
   const prior='vor'+active+'_'+(level+1),time='t'+active,reminder='r'+active;
   const previous=saved[prior];
   if(!undo)saved[prior]={stage:done(active),time:saved[time],repeat:saved[reminder]||false};
   // Older versions only recorded the dates of explicitly completed stages.
   const dated=[2,1].find(i=>i<=level&&typeof saved['d'+active+'_'+i]==='string')||0;
   const restore=Number.isInteger(previous?.stage)&&previous.stage>=0&&previous.stage<=level?previous.stage:dated;
   saved[active]=undo?restore:level+1;
   if(!undo&&saved.lesezeichen?.w===active&&level+1>=saved.lesezeichen.stage)delete saved.lesezeichen;
   const stamp='d'+active+'_'+(level+1);
   delete saved[reminder];
   if(undo){
    for(const k of Object.keys(saved))if(k.startsWith('check_'+active+'_'+(level+1)+'_'))delete saved[k];
    delete saved[practiceKey()];delete saved[stamp];delete saved[prior];delete saved[time];
    if(restore&&Number.isSafeInteger(previous?.time))saved[time]=previous.time;
    if(restore&&(previous?.repeat===true||Number.isInteger(previous?.repeat)&&previous.repeat>0&&previous.repeat<=restore))saved[reminder]=previous.repeat;
    if(!restore)delete saved[active];
   }
   else{saved['t'+active]=Date.now();saved[stamp]=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})}
   if(persist)write()
  }
  if('clearold'in x&&legacy&&await svTrainingFrage('Frühere Stufen löschen?',[],'Stufen löschen')&&box.isConnected&&write()===true){saved={};legacy=false}
  if('save'in x){
   if(persist&&(!await svTrainingFrage('Technikjahr '+year+' löschen?',[['Auf diesem Gerät','Stufen, Treffer, Zeitpunkte, Einschätzungen und Vormerkungen dieses Jahres werden entfernt.']],'Jahr löschen')||!box.isConnected||uid!==SVU?.id))return;
   persist=!persist;const result=write();
   if(!result)persist=!persist;else if(result===true){legacy=false;if(!persist)saved={}}
  }
  draw('[data-'+Object.keys(x)[0]+'="'+Object.values(x)[0]+'"]');
  if(error)body.querySelector('[role=alert]')?.scrollIntoView({block:'nearest'});
 };
 box.addEventListener('sv-aufgabe',e=>{
  if(!Number.isInteger(e.detail)||e.detail<1||e.detail>52||!uid||uid!==SVU?.id)return;
  goal=null;choose(e.detail);
  if(box.open){draw();showTask()}else{box.addEventListener('toggle',showTask,{once:true});box.open=true}
  function showTask(){
   if(!box.open||!box.isConnected)return;
   body.querySelector('[data-l][aria-pressed=true]')?.focus({preventScroll:true});
   body.querySelector('article')?.scrollIntoView(['a','b'].includes(art)?{block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}:{block:'center'});
  }
 });
 box.technikAbgleich=(changed,cleared=false)=>{
  if(!key||!box.isConnected||uid!==SVU?.id||window.__svbcOut)return;
  if(changed!==null&&changed!==key){
   if(changed.startsWith(key.slice(0,-4))&&/^[0-9]{4}$/.test(changed.slice(key.length-4))&&Number(changed.slice(-4))<year){
    if(box.open)draw();else lernstand();
   }
   return;
  }
  // Die laufende Bestätigung muss noch gegen ihren ursprünglichen Stand prüfen.
  const question=document.querySelector('.sv-trainfrage[open]');
  if(question){
   question.addEventListener('close',()=>setTimeout(()=>box.technikAbgleich(changed,cleared),0),{once:true});
   return;
  }
  try{
   const current=localStorage.getItem(key);
   if(current===snapshot||snapshot===null&&Object.keys(saved).length){
    // Ein gelöschtes Vorjahr ändert den Schlüssel des laufenden Jahres nicht.
    if(cleared){if(box.open)draw();else{body.replaceChildren();lernstand()}}
    return;
   }
   loadYear(current);error='';
  }catch{
   loadYear(null);error='Der aktuelle Stand konnte nicht geladen werden. Prüfe deinen Browserspeicher.';
  }
  startStage();
  if(box.open)draw();
  else{
   box.querySelector('span').textContent=SV_WOCHEN.filter((_,i)=>done(i+1)).length+' / 52';
   body.replaceChildren();lernstand();
  }
 };
 box.addEventListener('sv-mode',()=>{if(box.open)draw()});
 box.ontoggle=()=>{
  if(!box.open){goal=null;showGoal();return}
  if(!box.isConnected||uid!==SVU?.id)return;
  if(key)try{
   const current=localStorage.getItem(key);
   if(current!==snapshot){
    loadYear(current);startStage();error='';
   }
  }catch{error='Der aktuelle Stand konnte nicht geladen werden. Prüfe deinen Browserspeicher.'}
  draw();
 };
 box.querySelector('span').textContent=SV_WOCHEN.filter((_,i)=>done(i+1)).length+' / 52';
 return ok=>{allowed=ok;if(box.open)draw()};
}

// Gemeinsame Prägungen für Technikjahr und Fit-Inn. Keine externen Bildabrufe.
function svPraegung(i,value,target){
 const done=value>=target;
 const [rim,light,shade,ink]=done?[
  ['#cf855a','#ffe2b7','#84482b','#392320'],
  ['#adbed1','#f5fbff','#637e97','#152638'],
  ['#edb744','#fff1ad','#9f6619','#322316']
 ][i%3]:['#78858c','#d2dade','#455158','#202c32'];
 const sign=[
  'M27 58V31L66 42 27 52M22 64H35M40 61L46 55 54 62 70 46',
  'M21 49H32L39 35 48 63 55 42 60 49H75M29 36L35 28M61 68L67 60',
  'M48 66C36 56 26 49 28 39C30 29 42 28 48 38C54 28 66 29 68 39C70 49 60 56 48 66M34 48H42L46 41 51 54 55 48H62',
  'M43 32L58 42 52 59H34L29 42ZM43 32V24M29 42L20 39M34 59L28 66M52 59L58 66M58 42L66 39M63 27H77M69 34H74',
  'M24 59L39 34 46 45M37 59L54 30 72 59ZM48 41L54 46 60 41',
  'M48 22L55 41 74 48 55 55 48 74 41 55 22 48 41 41ZM30 27V35M26 31H34M65 61V69M61 65H69'
 ][i];
 const facets=Array.from({length:24},(_,j)=>'<path transform="rotate('+j*15+' 48 48)" fill="'+(j%2?rim:j<7||j>19?light:shade)+'" d="M48 8L58.36 9.36 48 14Z"/>').join('');
 const pct=Math.min(100,Math.max(0,Number(value)||0)*100/target);
 return `<svg viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="none">
 <circle cx="48" cy="48" r="44" stroke="currentColor" opacity=".16" stroke-width="3"/>
 <circle cx="48" cy="48" r="44" stroke="${done?rim:'currentColor'}" stroke-width="3" stroke-linecap="round" transform="rotate(-90 48 48)" pathLength="100" stroke-dasharray="${pct} 100"/>
 <circle cx="48" cy="48" r="40" fill="${shade}"/><path fill="${rim}" d="M8 48A40 40 0 0 1 88 48Z"/>${facets}
 <circle cx="48" cy="48" r="34" fill="${ink}" stroke="${light}" stroke-width="1.5"/>
 <path d="M17 48A31 31 0 0 1 79 48" stroke="${rim}" opacity=".55"/>
 <g stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path transform="translate(0 2)" stroke="${shade}" d="${sign}"/><path stroke="${light}" d="${sign}"/></g>
 ${done?'<circle cx="76" cy="76" r="13" fill="'+light+'" stroke="'+ink+'" stroke-width="2"/><path d="M70 76l4 4 8-9" stroke="'+ink+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`;
}

function jkBallversuch(box,run,uid){
 const el=document.createElement('details');
 el.className='jk-ball';el.hidden=true;box.append(el);
 el.innerHTML=`<summary>Ball hochhalten</summary>
 <p>Zähle jeden Kontakt, bis der Ball den Boden berührt. Dann stoppst du die Uhr.</p>
 <strong aria-live="polite">Bereit</strong>
 <output role="timer">0:00</output>
 <label hidden>Ballkontakte<input inputmode="numeric" type="text" maxlength="5" autocomplete="off"></label>
 <p role="status"></p><button type="button" data-versuch>Versuch starten</button><button type="button" data-neu hidden>Versuch verwerfen</button>
 <small>Privates Üben. Beim Schließen werden deine lokalen Versuche gelöscht.</small>`;
 const [title,time,label,input,msg,button]=['strong','output','label','input','[role=status]','button'].map(s=>el.querySelector(s));
 let start=null,timer=null,best=null,seconds=null;
 const valid=()=>el.isConnected&&el.open&&!el.hidden&&box.open&&SVU?.id===uid&&jkIstKind()&&!run.open;
 const team=jkBallTeam(el,valid,()=>start===null,button);
 function reset(){
   team.close();clearInterval(timer);start=seconds=best=null;input.value='';label.hidden=true;discard.hidden=true;
   time.textContent='0:00';title.textContent='Bereit';button.textContent='Versuch starten';msg.textContent='';
 }
 const discard=el.querySelector('[data-neu]');
 discard.onclick=()=>{
   const saved=best;reset();best=saved;
   if(best!==null)title.textContent='Bestwert · '+best;
 };
 el.clear=()=>{el.hidden=true;el.open=false;reset()};
 el.ontoggle=()=>{if(!el.open)reset();else if(run.open)el.open=false};
 function tick(){
   if(!valid()){reset();return}
   const n=Math.floor((performance.now()-start)/1000);
   time.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 }
 button.onclick=()=>{
   if(!valid()){reset();return}
   if(team.open)return;
   if(start===null){
     start=performance.now();title.textContent='Versuch läuft';msg.textContent='';
     button.textContent='Stopp';tick();timer=setInterval(tick,250);return;
   }
   if(seconds===null){
     clearInterval(timer);tick();seconds=(performance.now()-start)/1000;
     title.textContent='Wie viele Kontakte?';label.hidden=false;button.textContent='Bestätigen';input.focus();return;
   }
   const n=Number(input.value);
   if(!/^\d{1,5}$/.test(input.value)||n<1){msg.textContent='Gib eine ganze Zahl ab 1 ein.';input.focus();return}
   // Grober Eingabeschutz im privaten Übungsmodus, kein Nachweis der Kontakte.
   if(seconds<1||n>Math.ceil(seconds*10)){
     msg.textContent='Die Zeit ist für diese Zahl sehr kurz. Prüfe die Eingabe oder starte neu.';
     el.querySelector('[data-neu]').hidden=false;return;
   }
   el.querySelector('[data-neu]').hidden=true;
   const record=best!==null&&n>best;
   best=Math.max(best||0,n);
   title.textContent=(record?'Neuer Bestwert':'Bestwert')+' · '+best;
   msg.textContent=n+(n===1?' Kontakt':' Kontakte')+' in '+time.textContent+' min';
   button.textContent='Neuer Versuch';start=seconds=null;label.hidden=true;input.value='';
 };
 return el;
}

function jkBallTeam(el,valid,idle,privateButton){
 const panel=document.createElement('details');
 panel.className='jk-team-ball';
 panel.innerHTML=`<summary>Teamwertung</summary>
 <p>Nur mit Freigabe. Dein Team sieht deinen Vornamen und deinen besten geteilten Versuch. Die App speichert dafür auch Start und Stopp. Du kannst deinen Eintrag entfernen.</p>
 <p role="status"></p><ol></ol>
 <label hidden>Ballkontakte<input inputmode="numeric" autocomplete="off" maxlength="5"></label>
 <button type="button" data-action="liste">Freigabe prüfen</button>
 <button type="button" data-remove hidden>Bestwert entfernen</button>
 <button type="button" data-back>Zurück zum Üben</button>`;
 el.append(panel);
 const main=panel.querySelector('[data-action]'),del=panel.querySelector('[data-remove]'),back=panel.querySelector('[data-back]');
 const msg=panel.querySelector('[role=status]'),list=panel.querySelector('ol'),label=panel.querySelector('label'),input=label.querySelector('input');
 let generation=0,id=null;
 function next(action,text){
   main.dataset.action=action;main.textContent=text;
   label.hidden=action!=='teilen';if(label.hidden)input.value='';
 }
 function close(){
   generation++;panel.open=false;id=null;msg.textContent='';list.replaceChildren();
   next('liste','Freigabe prüfen');main.disabled=del.disabled=false;del.hidden=true;
   privateButton.hidden=false;
 }
 panel.ontoggle=()=>{
   if(!panel.open||!idle()||!valid()){close();return}
   privateButton.hidden=true;
 };
 back.onclick=close;
 async function send(action){
   if(!valid()||!panel.open||!idle()||main.disabled)return;
   if(action==='teilen'&&(!/^\d{1,5}$/.test(input.value)||Number(input.value)<1)){
     msg.textContent='Gib eine ganze Zahl ab 1 ein.';input.focus();return;
   }
   const seq=++generation;
   const current=()=>seq===generation&&valid()&&panel.open;
   main.disabled=del.disabled=true;msg.textContent='Einen Moment …';
   try{
     const {data,error}=await SVB.sb.rpc('jk_ball',{p_aktion:action,p_versuch:id,p_zahl:action==='teilen'?Number(input.value):null});
     if(!current())return;
     if(error||typeof data?.aktiv!=='boolean')throw Error();
     if(!data.aktiv){
       list.replaceChildren();del.hidden=true;id=null;next('liste','Erneut prüfen');
       msg.textContent='Keine aktuelle Freigabe für die Teamwertung. Du kannst privat üben.';return;
     }
     if(action==='start'&&data.versuch){
       id=data.versuch;del.hidden=true;next('stopp','Stopp');msg.textContent='Die Uhr läuft. Zähle deine Kontakte.';return;
     }
     if(action==='stopp'&&data.gestoppt){
       next('teilen','Mit meinem Team teilen');msg.textContent='Gestoppt. Bestätige deine Kontakte innerhalb von zwei Minuten.';input.focus();return;
     }
     if(data.pruefen){msg.textContent='Die Zahl passt nicht zur Zeit. Prüfe deine Eingabe.';return}
     if(!Array.isArray(data.liste))throw Error();
     list.replaceChildren();
     for(const r of data.liste){
       const line=document.createElement('li');
       const name=document.createElement('span'),count=document.createElement('b');
       name.textContent=r.platz+'. '+r.name;count.textContent=String(r.zahl);
       count.setAttribute('aria-label',r.zahl+' Kontakte');line.append(name,count);
       if(r.ich)line.className='jk-eigen';
       list.append(line);
     }
     msg.textContent=(action==='zurueck'?'Bestwert entfernt. ':data.neu?'Neuer persönlicher Bestwert. ':action==='teilen'?'Dein Bestwert bleibt bestehen. ':'')+
       (data.liste.length?'Top 5 · Ballkontakte':'Noch kein Eintrag.');
     id=null;del.hidden=!data.liste.some(r=>r.ich);next('start','Teamversuch starten');
   }catch{
     if(!current())return;
     id=null;list.replaceChildren();del.hidden=true;next('liste','Stand prüfen');
     msg.textContent='Keine Bestätigung. Prüfe den Stand oder übe privat.';
   }finally{if(current())main.disabled=del.disabled=false}
 }
 main.onclick=()=>send(main.dataset.action);del.onclick=()=>send('zurueck');
 return {close,get open(){return panel.open}};
}

(function(){var s=document.createElement('style');s.textContent="/* Beta 0.99.219 · Jugendspieler in der App (svm149.js) */\n.jk-wrap{display:grid;gap:14px;max-width:760px}\n.jk-wrap h3,.jk h3{margin:0 0 10px;font-size:17px;text-wrap:balance}\n.jk-l{display:grid;gap:8px}\n.jk-t{display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:center;padding:11px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}\n.jk-k{display:grid;gap:2px;min-width:0}\n.jk-k b{font-variant-numeric:tabular-nums}\n.jk-k span{overflow-wrap:anywhere}\n.jk-k small{color:var(--ink2);font-size:13px}\n.jk-st{font-size:12.5px;font-weight:700;margin-top:2px}\n.jk-st.ja{color:var(--green,#1a8f55)}.jk-st.nein{color:var(--red,#d14343)}.jk-st.offen{color:var(--ink2)}.jk-st.weg{color:var(--red,#d14343)}\n.jk-b{display:flex;gap:6px}\n.jk-b button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font:600 14px/1 inherit;cursor:pointer}\n.jk-b button.jk-ja.an{background:var(--green,#1a8f55);border-color:transparent;color:#fff}\n.jk-b button.jk-nein.an{background:var(--red,#d14343);border-color:transparent;color:#fff}\n.jk-b button:active{transform:scale(.97)}\n.jk-g{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n.jk-g span{font-size:13px;color:var(--ink2);margin-right:4px}\n.jk-g button{min-height:40px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);font:500 13.5px/1 inherit;cursor:pointer}\n.jk-box{margin:12px 0;padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}\n.jk-box .svt-h4{margin-top:0}\n.jk-f{display:grid;gap:6px;font-size:14px;font-weight:600;margin:8px 0}\n.jk-f input{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface,transparent);color:var(--ink);font:400 16px/1 inherit}\n.jk-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ink2);vertical-align:1px;margin-right:2px}\n.jk-dot.jk-ok{background:var(--green,#1a8f55)}.jk-dot.jk-halb,.jk-dot.jk-offen{background:#eab308}.jk-dot.jk-alt{background:var(--red,#d14343)}\n.svt-tag.jk-ok{background:rgba(26,143,85,.16);color:var(--green,#1a8f55)}\n.svt-tag.jk-halb,.svt-tag.jk-offen{background:rgba(234,179,8,.16)}\n.jk-doc p{line-height:1.55}\n@media (max-width:520px){.jk-t{grid-template-columns:1fr}.jk-b button{flex:1}}\n@media (prefers-reduced-motion:reduce){.jk-b button:active{transform:none}}\n.jk-wrap h3,.jk h3{font:800 clamp(24px,4vw,31px)/1.13 Heim,system-ui;letter-spacing:-.01em}\n.jk-l .jk-t{padding:16px;grid-template-columns:minmax(0,1fr) auto;gap:14px;border:1px solid var(--line);border-radius:16px}\n.jk-t .jk-k{gap:5px;line-height:1.35;overflow-wrap:anywhere}\n.jk-t .jk-k>b{font:800 21px/1.12 Heim,system-ui;font-variant-numeric:tabular-nums}\n.jk-t .jk-k small,.jk-t .jk-st{font-size:14px}\n.jk-t .jk-b button{font:650 15px InterV,system-ui;min-height:46px}\n.jk-t .jk-b .jk-ja.an{color:#07352b;background:#94edc8}\n.jk-t .jk-b .jk-nein.an{background:#942839;color:white}\n.jk-t .jk-b button:focus-visible{outline:3px solid #4287ee;outline-offset:3px}\n.jk-wrap .jk-box{overflow-wrap:anywhere}\n@media(max-width:600px){.jk-l .jk-t{grid-template-columns:minmax(0,1fr)}.jk-t .jk-b{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.jk-t .jk-b button{padding:7px 4px}}\n\n#jkHome .jk-bewegung{margin-top:18px;padding:4px 12px;color:var(--ink)}\n#jkHome .jk-bewegung summary{font:650 17px/1.3 InterV,system-ui;cursor:pointer;padding:14px 0;min-height:44px}\n#jkHome .jk-bewegung h3{margin:8px 0;font:800 29px/1.1 Heim,system-ui;color:inherit;text-transform:none;letter-spacing:0}\n#jkHome .jk-bewegung .jk-wahl{display:flex;flex-wrap:wrap;gap:6px}\n#jkHome .jk-bewegung button{min-height:48px;flex:auto;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;border:0;border-radius:12px;padding:10px;font:550 14px/1.3 InterV,system-ui;cursor:pointer}\n#jkHome .jk-bewegung button[aria-pressed=true]{background:var(--jk-sage,#98efd0);color:var(--jk-green,#082c25)}\n#jkHome .jk-bewegung p,#jkHome .jk-werte{font-size:15px;line-height:1.55;text-wrap:pretty;margin:12px 0}\n#jkHome .jk-bewegung .jk-freigabe{width:100%}\n#jkHome .jk-werte ol{font-variant-numeric:tabular-nums;list-style:none;padding:0;line-height:2}\n\n#jkHome .jk-werte li{padding:5px 0 9px;min-height:44px}\n#jkHome .jk-werte li span{display:block;height:6px;border-radius:4px;background:color-mix(in srgb,currentColor 45%,#34bd91)}\n\n.sv-tageskarte{color:inherit;line-height:1.45;text-wrap:pretty;margin:10px 0}\n.sv-tageskarte summary{min-height:48px;cursor:pointer;padding:12px 0;font:650 17px InterV,system-ui}\n.sv-tageskarte fieldset{border:0;min-width:0;padding:4px 0;margin:16px 0}\n.sv-tageskarte .sv-abschluss:not([hidden]){display:block;margin:8px 2px;font-size:14px}\n.sv-tageskarte legend{font-weight:600;margin-bottom:6px}\n.sv-tageskarte button{min-height:48px;max-width:100%;font:inherit;font-size:15px;cursor:pointer;border:none;background:color-mix(in srgb,currentColor 8%,transparent);border-radius:14px;color:inherit;padding:12px;margin:2px}\n.sv-tageskarte button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n.sv-tageskarte article{padding:16px;background:color-mix(in srgb,#8fcaa9 13%,transparent);border-radius:18px}\n.sv-tageskarte h3{margin:8px 0;font-size:23px}\n.sv-jahr .sj-mitnahme summary{padding:12px 0;min-height:44px;box-sizing:border-box;font-weight:600;cursor:pointer}\n.sv-jahr .sj-mitnahme .sv-ballhinweis{min-height:3em;font-size:15px;line-height:1.5}\n.sv-phasen{position:relative;width:min(100%,380px);aspect-ratio:1;overflow:hidden;margin:auto}\n.sv-phasen img:first-child{width:200%;max-width:none;height:100%;position:absolute;left:0;top:0}\n.sv-phasen.zwei img:first-child{left:-100%}\n.sv-phasen img:last-child{width:13%;position:absolute;left:78%;bottom:4%;height:auto}\n.sv-phasen.schulter.zwei img:last-child{left:47%;bottom:3%}\n.sv-phasen.mitnahme img:last-child{left:65%}\n.sv-phasen.mitnahme.zwei img:last-child{left:76%}\n@media(prefers-reduced-motion:no-preference){.sv-phasen img:last-child{transition:left .35s ease,bottom .35s ease}}\n.sv-jahr{line-height:1.45;text-wrap:pretty;min-width:0}\n.sv-jahr summary,.sv-jahr a{display:block;cursor:pointer;color:inherit;padding:13px 0;min-height:48px;font-weight:600}\n.sv-jahr>summary{font-size:17px}\n.sv-jahr summary span{float:right;font-variant-numeric:tabular-nums;font-size:15px}\n.sv-jahr button,.sv-jahr select{min-height:46px;font:inherit;font-size:16px;border:0;border-radius:13px;color:inherit;background:color-mix(in srgb,currentColor 7%,transparent);padding:8px;cursor:pointer;min-width:0}\n.sv-jahr option{background:Canvas;color:CanvasText}\n.sv-jahr button.sj-resume{\n display:grid;position:relative;grid-template-columns:minmax(0,1fr);align-content:center;\n width:100%;min-height:108px;text-align:left;gap:4px;padding:16px 54px 16px 18px;\n background:linear-gradient(92deg,#0b1718fa 4%,#0b1718df 49%,#0b171855),#132421 url('./fitness/rasen.webp') 75% 48%/cover;\n color:white;border:0;border-radius:18px;white-space:normal;overflow-wrap:anywhere;text-wrap:pretty\n}\n.sv-jahr button.sj-resume+.sj-resume{margin-top:10px}\n.sv-jahr button.sj-resume small{font:500 13px/1.35 InterV,system-ui;color:#e3ede8;letter-spacing:normal}\n.sv-jahr button.sj-resume small:first-child{color:#c5edb8;font-weight:650}\n.sv-jahr button.sj-resume strong{font:700 clamp(19px,5vw,24px)/1.14 InterV,system-ui;letter-spacing:-.025em;color:#fff}\n.sv-jahr button.sj-resume::after{content:'›';position:absolute;right:14px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#c5e1b8;color:#11241b;font:600 24px/1 system-ui}\n.sv-jahr button.sj-resume:focus-visible{outline:3px solid #c5e1b8;outline-offset:-4px}\n.sj-finden>summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}\n.sj-finden input{box-sizing:border-box;width:100%;min-height:48px;font-size:16px;padding:10px 12px;border:0;border-radius:12px;background:#1b2221;color:#fff}\n.sj-finden input::placeholder{color:#c6d3cb}\n.sj-finden>div{max-height:min(38vh,330px);overflow:auto;overscroll-behavior:contain}\n.sj-finden>div button[data-jump]{display:grid;justify-items:start;text-align:left;width:100%;min-height:56px;padding:10px 14px;gap:4px;background:#1b2221;color:white;border:0;border-radius:12px;margin:0 0 4px;white-space:normal;overflow-wrap:anywhere}\n.sj-finden>div button[data-jump] small{color:#c7dfbb;font-size:14px}\n.sj-nav,.sj-weeks,.sj-steps{display:flex;gap:4px;margin:10px 0;flex-wrap:wrap}\n.sj-nav>*{flex:1 1 105px}.sj-weeks button{flex:1 1 44px;font-variant-numeric:tabular-nums}.sj-steps button{flex:1 1 62px;font-size:14px}\n.sv-jahr article{background:color-mix(in srgb,#8fcaa9 16%,transparent);padding:16px;border-radius:19px;margin-top:16px}\n.sv-jahr h3{font-size:clamp(23px,6vw,32px);line-height:1.1;margin:7px 0;overflow-wrap:anywhere}\n.sv-jahr button[aria-pressed=true],.sv-jahr [data-recommend-repeat],.sv-jahr [data-preview],.sv-jahr [data-mark]:not(.sj-undo){background:#afe0ca;color:#102b21;font-weight:600}\n.sv-jahr [data-mark].sj-undo{background:transparent;font-size:14px;text-decoration:underline;text-underline-offset:3px}\n.sv-jahr [data-mark],.sv-jahr [data-save]{width:100%}.sv-jahr [role=status]:not(:empty){margin-top:12px}\n.sv-jahr p{margin:12px 0;font-size:15px}.sv-jahr [role=alert]:empty{display:none}\n.sv-jahr article{overflow:hidden}\n.sv-jahr .sj-weg figure{margin:0 auto 10px;max-width:440px}\n.sv-jahr .sj-weg svg{display:block;width:100%;background:#12473c;border-radius:16px}\n.sv-jahr .sj-weg svg.sj-rasen{background:#12473c url('./fitness/rasen.webp') center/cover}\n.sv-jahr .sj-weg svg.sj-seite{background:#1b302c}\n.sv-jahr .sj-weg image{filter:drop-shadow(1px 2px 1.4px #071811a8)}\n.sv-jahr .sj-weg figcaption{font-size:14px;text-align:center;padding:8px 0 0}\n.sv-jahr .sj-weg button{width:100%;font-weight:600}\n.sv-jahr .sj-kontakte{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}\n.sv-jahr .sj-kontakte button{flex:1 1 78px;padding:8px 3px;min-height:44px;font-size:13px}\n.sv-jahr .sj-auftrag,.jk-vorschau .sj-auftrag{text-wrap:pretty;line-height:1.45}\n.sv-jahr .sj-auftrag span,.jk-vorschau .sj-auftrag span{display:block;margin:12px 0 2px;font-size:13px;font-weight:500;letter-spacing:.02em;color:inherit}\n.sv-jahr .sj-auftrag strong,.jk-vorschau .sj-auftrag strong{display:block;font-size:17px;font-weight:600;line-height:1.35}\n.sv-jahr .sj-blick{margin:18px 0;text-align:left}\n.sv-jahr .sj-blick strong{font-size:13px;font-weight:600;letter-spacing:.02em}\n.sv-jahr .sj-blick p{margin:3px 0 8px;text-wrap:pretty}\n.sv-jahr .sj-blick button{width:100%;font-weight:600}\n.sv-jahr .sj-title{padding:21px 28% 16px 16px;margin:-16px -16px 0;background:url(\"fitness/spielball.webp\") right -29px center / 32% auto no-repeat}\n.sv-jahr .sj-title h3{font-size:clamp(26px,7vw,34px);text-wrap:balance}\n.sv-jahr .sj-band{display:flex;align-items:center;gap:2px;height:16px;margin-bottom:15px}\n.sv-jahr .sj-band i{height:8px;flex:1;background:currentColor;opacity:.22;border-radius:1px}\n.sv-jahr .sj-band i.done{opacity:1;background:#419e79}.sv-jahr .sj-band i.now{height:16px;opacity:1}\n.sv-jahr summary:before{content:'›';display:inline-block;margin-right:8px}\n.sv-jahr[open]>summary:before,.sv-jahr details[open]>summary:before{transform:rotate(90deg)}\n.sv-jahr button:disabled{opacity:.7;cursor:default}\n@media(min-width:640px){.sv-jahr .sj-title{background-size:120px auto}}\n.sv-jahr .sj-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:18px 0;font:500 12px/1.35 InterV,system-ui;text-align:center;overflow-wrap:anywhere}\n.sv-jahr .sj-stat strong{display:block;font:650 30px/1.25 InterV,system-ui;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-etappen [data-etappe]{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:6px 0;min-height:54px;padding:10px 12px;text-align:left}\n.sv-jahr .sj-etappen span{flex:none;font-weight:650}\n.sv-jahr .sj-etappen small{font-size:14px;line-height:1.35;text-align:right;font-variant-numeric:tabular-nums;text-wrap:balance}\n .sv-jahr .sj-months{max-width:36rem;margin-block:14px}\n.sv-jahr .sj-months summary{min-height:48px;align-content:center;cursor:pointer;line-height:1.4;text-wrap:pretty;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-months details{margin-inline-start:8px;padding-inline-start:12px;border-inline-start:2px solid color-mix(in srgb,currentColor 18%,transparent)}\n.sv-jahr .sj-months details[open]{border-color:var(--sage,#89ad95);padding-bottom:4px}\n.sv-jahr .sj-months [data-monthstage]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;width:100%;min-height:56px;padding:12px 14px;column-gap:8px;text-align:left;overflow-wrap:anywhere;margin:4px 0 8px}\n.sv-jahr .sj-months [data-monthstage]::after{content:\"\";grid-area:1/2/3/3;width:8px;height:8px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg);margin-right:3px}\n.sv-jahr .sj-months [data-monthstage] small{grid-column:1;font-weight:450;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-progress h4{margin:18px 0 8px;color:inherit;font-size:17px}\n.sv-jahr .sj-medal{display:flex;align-items:center;gap:12px;padding:8px 0}\n.sv-jahr .sj-medal svg{flex:none;width:62px;color:currentColor}\n.sv-jahr .sj-progress small{font-size:13px;display:block;margin-top:3px}\n.sv-jahr [data-jump],.sv-jahr :is([data-repeat],[data-pin]){width:100%;margin-top:7px;min-height:48px}\n.sv-jahr [data-jump]{text-align:left;padding:12px 16px}\n.sv-jahr :is([data-repeat],[data-pin]){font-size:14px}\n.sv-jahr [data-jump] span{font-weight:600;overflow-wrap:anywhere}\n.sv-jahr .sj-dates{display:flex;flex-wrap:wrap;gap:8px}\n.sv-jahr .sj-dates details{margin:0;padding:0;min-width:0}\n.sv-jahr .sj-dates details[open]{flex-basis:100%}\n.sv-jahr .sj-dates summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;list-style:none}\n.sv-jahr .sj-dates summary::before{content:none}\n.sv-jahr .sj-dates details[open] time{background:#badeca;color:#12271f;font-weight:700}\n.sv-jahr .sj-dates summary::-webkit-details-marker{display:none}\n.sv-jahr .sj-dates details[open] summary::after{content:\"Schließen\";font-size:13px}\n.sv-jahr .sj-dates [data-daystage]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 12px;margin:6px 0 0;text-align:left;overflow-wrap:anywhere}\n.sv-jahr .sj-dates [data-daystage] small{font-size:13px;font-weight:600}\n.sv-jahr .sj-dates [data-daystage] small::after{content:\" ›\"}\n.sv-jahr .sj-dates time{padding:12px 10px;border-radius:8px;font-variant-numeric:tabular-nums;background:color-mix(in srgb,#8fcaa9 17%,transparent)}\n.jk-zettel{padding:16px;margin:12px 0;border-radius:16px;background:color-mix(in srgb,#8fcaa9 13%,transparent);overflow-wrap:anywhere}\n.jk-zettel p{white-space:pre-line;line-height:1.45;margin:16px 0;text-wrap:pretty}\n.jk-zettel p>strong{display:block;font-size:13px;font-weight:600;line-height:1.4;margin-bottom:3px}\n.jk-zettel p:last-of-type{font-size:18px;font-weight:550;letter-spacing:-.015em}\n.jk-zettel p:last-of-type>strong{letter-spacing:normal;color:#a7e4c9}\n:root[data-theme=hell] .jk-zettel p:last-of-type>strong{color:#226448}\n.jk-zettel button{display:block;width:100%;border:0;border-radius:12px;padding:12px;color:#102b21;background:#afe0ca;font:600 16px InterV,system-ui;min-height:48px;cursor:pointer}\n.sv-trainfrage{margin:auto;inset:0;background:Canvas;color:CanvasText;width:min(420px,calc(100vw - 28px));max-height:85dvh;overflow:auto;box-sizing:border-box;padding:22px;border:none;border-radius:22px;text-align:left;overflow-wrap:anywhere}\n.sv-trainfrage::backdrop{background:rgba(7,15,20,.62)}\n.sv-trainfrage h2{color:inherit;margin:0 0 18px;font:650 23px/1.16 InterV,system-ui}\n.sv-trainfrage p{color:inherit;margin:16px 0;white-space:pre-line;font:400 16px/1.45 InterV,system-ui}\n.sv-trainfrage strong{display:block;font-size:13px;font-weight:600;opacity:.76;margin-bottom:3px}\n.sv-trainfrage button{border:0;cursor:pointer;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;width:100%;margin-top:8px;min-height:48px;padding:10px;border-radius:14px;font:600 16px InterV,system-ui}\n.sv-trainfrage:not([data-keep]) [data-accept],.sv-trainfrage[data-keep] button:not([data-accept]){color:#102b21;background:#afe0ca}\n.sv-trainfrage button:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n.sv-trainfrage{background:#102028;color:#f5faf8}\n:root[data-theme=hell] .sv-trainfrage{background:#f5f8f6;color:#102b21}\n.sv-jahr .sj-archiv [data-archiv]{display:grid;width:100%;text-align:left;gap:3px;padding:12px 0;background:none;color:inherit;white-space:normal;overflow-wrap:anywhere}\n.sv-jahr .sj-archiv [data-archiv] small{font-size:13px;font-weight:450}\n.sv-jahr .sj-archiv [data-archiv] small:last-child{font-weight:650}\n.sv-jahr .sj-archiv [data-archiv]{margin:0 0 8px}\n.sv-jahr .sj-archiv [data-erase]{margin-top:12px}\n.sv-jahr .sj-archiv [data-archiv] small:first-of-type{opacity:.82}\n.sv-bildfolge{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}\n.sv-bildfolge button{min-height:48px;flex:1 1 auto;white-space:normal}\n#fwHub .fw-detail .sv-bildfolge button{background:color-mix(in srgb,currentColor 8%,transparent);border-radius:12px;padding:10px 12px}\n#fwHub .fw-detail .sv-bildfolge button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n#jkHome .jk-lauf [data-lap]{width:100%;margin-top:8px}\n#jkHome .jk-lauf [hidden]{display:none}\n#jkHome .jk-lauf [data-undo-lap]{min-height:44px;background:transparent;color:inherit;font-size:15px;border:0;text-decoration:underline;text-underline-offset:4px}\n#jkHome .jk-lauf [data-undo-lap][hidden]{display:none}\n#jkHome .jk-abschnitte{max-height:255px;overflow:auto;margin-block:14px;font-variant-numeric:tabular-nums}\n#jkHome .jk-abschnitte table{width:100%;font-size:15px;color:inherit;border-collapse:collapse}\n#jkHome .jk-abschnitte caption{text-align:left;font-weight:650;margin-bottom:8px}\n#jkHome .jk-abschnitte :is(th,td){text-align:right;padding:7px 4px;color:inherit}\n#jkHome .jk-abschnitte th:first-child{text-align:left}\n#jkHome .jk-abschnitte tbody tr:first-child{background:color-mix(in srgb,currentColor 8%,transparent)}\n#jkHome .jk-abschnitte small{display:block;margin:8px 0;font-size:13px}\n#jkHome .jk-laufbadge:not([hidden]){display:flex;align-items:center;gap:12px;padding:4px 0 12px}\n#jkHome .jk-laufbadge svg{flex:none;width:60px;height:60px}\n#jkHome .jk-zeitraum{margin-block:10px 16px}\n#jkHome .jk-vorher{padding:0 12px;border-radius:14px;background:color-mix(in srgb,currentColor 5%,transparent);overflow-wrap:anywhere}\n#jkHome .jk-vorher summary{font-size:15px;min-height:46px;align-content:center}\n#jkHome .jk-vorher small{display:block;font-size:14px;line-height:1.45;padding-bottom:14px}\n#jkHome .jk-rueckblick{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:12px}\n#jkHome .jk-rueckblick button{flex:1 1 124px;white-space:normal}\n#jkHome .jk-gespraech:not(:empty){font-size:15px;line-height:1.45;text-wrap:pretty;padding-bottom:16px}\n#jkHome .jk-vorher p{font-weight:600;white-space:pre-line}\n#jkHome .jk-zeitraum .jk-zettel button{color:#102b21;background:#afe0ca;white-space:normal}\n\n.jk-uebstand:not(:empty){display:grid;gap:8px;margin:16px 0;font-size:15px;font-variant-numeric:tabular-nums}\n.jk-uebstand>div{display:flex;gap:5px}\n.jk-uebstand i{flex:1;height:6px;border-radius:4px;background:currentColor;opacity:.14}\n.jk-uebstand i.geschafft{opacity:.9}\n.jk-uebstand small{line-height:1.45;text-wrap:pretty}\n\n#jkHome .jk-vergleich:not([hidden]){display:grid;gap:12px;margin:16px 0;font-size:15px;font-variant-numeric:tabular-nums}\n#jkHome .jk-vergleich i,#jkHome .jk-abschnitte td i{display:block;height:5px;border-radius:4px;margin-top:5px;background:currentColor}\n#jkHome .jk-vergleich>div{display:grid;grid-template-columns:1fr auto;gap:4px;font-weight:650}\n#jkHome .jk-vergleich>div>span{grid-column:1/-1}\n#jkHome .jk-vergleich>div>br{display:none}\n#jkHome .jk-vergleich>div>small{font-weight:450;opacity:.86}\n#jkHome .jk-vergleich>div>small+br+small{grid-column:2;grid-row:2;text-align:right}\n#jkHome .jk-vergleich>div>i{grid-column:1/-1;margin-top:3px}\n#jkHome .jk-vergleich>div:first-child i{opacity:.42}\n#jkHome .jk-vergleich>div:nth-child(2) i{background:var(--accent,currentColor)}\n#jkHome .jk-vergleich>small{font-weight:650;text-wrap:pretty}\n#jkHome .jk-pausenzeit:not([hidden]){display:block;font-variant-numeric:tabular-nums;margin:4px 0 12px;text-wrap:pretty}\n#jkHome .jk-abschnitte td i{margin-left:auto;height:3px;opacity:.65}\n#jkHome .jk-vergleich small{font-size:14px;line-height:1.45;text-wrap:pretty}\n\n.sv-jahr .sj-log{margin:18px 0;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-log summary{display:grid;grid-template-columns:1fr auto;gap:6px;min-height:48px;align-items:center;cursor:pointer}\n.sv-jahr .sj-log summary b{font-size:14px;font-weight:550}\n.sv-jahr .sj-log summary i{grid-column:1/-1;height:6px;border-radius:4px;background:currentColor;opacity:.72}\n.sv-jahr .sj-log details>div{display:grid;grid-template-columns:auto 1fr;gap:14px;padding:8px 0;font-size:15px}\n.sv-jahr .sj-log ul{list-style:none;padding:0;margin:0;line-height:1.55}\n.sv-jahr .sj-log summary span::before{content:'＋ ';font-weight:500}\n.sv-jahr .sj-log details[open] summary span::before{content:'− '}\n.sv-jahr .sj-log summary::before{content:none}\n.sv-jahr .sj-log summary span{float:none;text-align:left}\n.sv-jahr .sj-log summary b{text-align:right}\n.sv-jahr .sj-ziel{margin:0 -16px 16px;padding:18px 16px 6px;overflow-wrap:anywhere;background:#192220;color:#f4f7f3;color-scheme:dark;text-align:left}\n.sv-jahr .sj-ziel>small:first-child{display:block;color:#c7dfbb;font-size:12px;font-weight:650;letter-spacing:.08em;text-transform:uppercase}\n.sv-jahr .sj-ziel>p:first-of-type{margin:6px 0 14px;font-size:clamp(20px,5vw,25px);font-weight:600;letter-spacing:-.02em;line-height:1.2}\n.sv-jahr .sj-ziel>.sj-zieltage{display:block;color:#bfccc6;font-size:14px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-zielwahl{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 4px}\n.sv-jahr .sj-zielwahl small{flex:1 0 100%}\n.sv-jahr .sj-zielwahl button[data-ziel-stufe]{flex:1 1 66px;min-width:0;margin:0;border-radius:14px;min-height:48px;padding:10px 12px;background:#c7dfbb;color:#17241e;text-align:center;text-decoration:none;font-weight:650}\n.sv-jahr .sj-ziel>button:last-child{color:#c7dfbb;font-size:14px;text-decoration:none}\n.sv-jahr .sj-ziel :is(button,summary,select):focus-visible{outline:2px solid #fff;outline-offset:2px}\n.sv-jahr .sj-ziel .sj-selbst select{background:#303e39;color:#fff}\n.sv-jahr .sj-ziel p{margin:4px 0;text-wrap:pretty;font-size:17px;font-weight:500;line-height:1.35}\n.sv-jahr .sj-ziel button{min-height:44px;background:transparent;color:inherit;text-decoration:underline;text-underline-offset:4px;text-align:left;padding:6px 0}\n#jkHome .jk-lauf>.jk-phase{display:block;text-align:center;margin-top:12px;letter-spacing:.11em;text-transform:uppercase;font-size:12px;font-weight:650}\n#jkHome .jk-lauf>strong{display:block;text-align:center;font:550 clamp(52px,16vw,76px)/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.05em;margin:4px 0 16px}\n#jkHome .jk-lauf .jk-wahl button{flex:1;min-height:54px;font-size:16px}\n#jkHome .jk-lauf [data-start]{background:var(--jk-sage,#98efd0);color:var(--jk-green,#082c25)}\n#jkHome .jk-lauf [data-end]:disabled{opacity:.5}\n#jkHome .jk-lauf label{display:block;margin:16px 0 8px;font-size:14px}\n#jkHome .jk-lauf input{margin-top:6px;border:0;border-radius:12px;padding:8px 14px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);font-variant-numeric:tabular-nums}\n#jkHome .jk-laufinfo summary{padding-block:14px;font-size:14px;cursor:pointer}\n.sv-jahr .sj-ziel .sj-selbst{margin:0;text-align:left}\n.sv-jahr .sj-selbst summary{cursor:pointer;min-height:44px;line-height:1.35;padding:12px 0;box-sizing:border-box;font-size:16px}\n.sv-jahr .sj-selbst label{display:grid;gap:6px;min-width:0;font-size:14px}\n.sv-jahr .sj-selbst select{width:100%;min-width:0;min-height:48px;font-size:16px}\n.sv-jahr .sj-selbst [role=status]{font-size:16px;line-height:1.45;text-wrap:pretty}\n.sv-jahr .sj-selbst small{display:block;margin-top:8px;line-height:1.4;text-transform:none;letter-spacing:normal}\n.jk-vergleich table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:clamp(12px,3.8vw,16px)}\n.jk-vergleich :is(th,td){padding:8px 0;text-align:right}\n.jk-vergleich th:first-child{text-align:left}\n#jkHome .jk-splitblick:not([hidden]){display:grid;gap:6px;border-inline-start:3px solid currentColor;padding-inline-start:12px;text-wrap:pretty}\n#jkHome .jk-splitblick strong{font:600 16px/1.35 system-ui;font-variant-numeric:tabular-nums}\n.jk-vergleich caption{text-align:left;padding-top:12px}\n.jk-vergleich button{white-space:normal;min-height:48px;margin-top:12px;width:100%}\n.sv-phasen.vierfuessler img:first-child{width:168%;height:auto;top:8%;left:10%;clip-path:polygon(0 0,40% 0,40% 56%,46% 56%,46% 100%,0 100%)}\n.sv-phasen.vierfuessler.zwei img:first-child{left:-68%;clip-path:polygon(40% 0,100% 0,100% 100%,46% 100%,46% 56%,40% 56%)}\n.sv-phasen.vierfuessler_1.zwei img:first-child,.sv-phasen.vierfuessler_2.zwei img:first-child{width:168%;height:auto;top:8%;left:10%;clip-path:inset(0 54% 0 0)}\n.sv-phasen.vierfuessler_2.zwei img:first-child{left:-72%;clip-path:inset(0 0 0 46%)}\n.sj-rumpf .sv-phasen[hidden]{display:none}\n.sj-rumpf .sv-phasen{aspect-ratio:1.75}\n.sv-jahr .sj-rumpf .sv-phasen img:first-child{top:-22%}\n.sj-rumpf small{display:block;text-align:center;margin:8px 0}\n.sj-rumpf>button{width:100%;min-height:46px}\n.sv-tageskarte .sv-teamwoche{margin:8px 0 16px}\n.sv-tageskarte .sv-teamwoche summary{font-size:16px;min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.sv-teamwoche summary [data-week-next]{display:block;margin-top:5px;font:650 clamp(18px,5vw,24px)/1.2 InterV,system-ui;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:anywhere}\n.sv-teamwoche[open] summary [data-week-next]{display:none}\n.sv-teamwoche ul{list-style:none;padding:0;margin:0 0 8px}\n.sv-teamwoche li{display:flex;align-items:baseline;gap:12px;padding:8px 0;font-size:16px}\n.sv-teamwoche time{font-variant-numeric:tabular-nums;min-width:6.5em}\n.sv-teamwoche li strong{font-size:16px;font-weight:600}\n.sv-teamwoche small{display:block;font-size:14px;line-height:1.45;text-wrap:pretty}\n.jk-uebstand .jk-vorschau>summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer;font-weight:600;list-style:none}\n.jk-vorschau>summary::-webkit-details-marker{display:none}\n.jk-vorschau>summary::after{content:\"\";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 6px}\n.jk-vorschau[open]>summary::after{transform:rotate(225deg)}\n.jk-uebstand .jk-vorschau p{line-height:1.45;margin:0 0 8px;text-wrap:pretty}\n.sv-jahr .sj-revisit button{display:grid;gap:4px;width:100%;text-align:left;padding:12px 16px;min-height:48px;line-height:1.4;overflow-wrap:anywhere}\n.sv-jahr .sj-revisit small{font-variant-numeric:tabular-nums;text-wrap:pretty}\n.jk-uebstand .jk-uebwege{margin-top:14px;font-size:14px;line-height:1.55;font-variant-numeric:tabular-nums}\n.jk-uebstand .jk-uebwege>details>summary{cursor:pointer;min-height:44px;padding-block:12px;box-sizing:border-box}\n.jk-uebstand .jk-uebwege div>small{flex:1 0 100%;min-width:0;overflow-wrap:anywhere}\n.jk-uebstand .jk-uebwege>details>div,.jk-uebstand .jk-uebwege>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;padding-block:3px}\n.jk-uebstand .jk-uebwege time{opacity:.82}\n\n.sv-jahr .sj-passtor{display:block;width:min(100%,360px);height:auto;margin:12px auto;border-radius:14px}\n.sv-jahr .sj-aufbau{display:block;width:100%;height:auto;aspect-ratio:3.3;object-fit:cover;object-position:center 55%;border-radius:14px;margin:12px 0}\n\n#jkHome .jk-ball{background:#1b2221;color:#f1f5ef;border-radius:20px;padding:0 16px;margin-top:12px}\n#jkHome .jk-ball[open]{padding-bottom:18px}\n#jkHome .jk-ball summary{padding:21px 65px 21px 0;color:#c7dfbb;background:url(\"fitness/spielball.webp\") center right / 54px auto no-repeat;cursor:pointer}\n#jkHome .jk-ball :is(p,small,label,strong){display:block;color:inherit;line-height:1.45;margin:10px 0}\n#jkHome .jk-ball output{display:block;color:#c7dfbb;font:600 52px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums}\n#jkHome .jk-ball :is(button,input){box-sizing:border-box;width:100%;min-height:50px;border:0;border-radius:15px;background:#c7dfbb;color:#17241e;font:600 16px InterV,system-ui}\n#jkHome .jk-ball input{background:#34453e;color:white;padding:8px 14px}\n#jkHome .jk-ball [hidden]{display:none}\n#jkHome .jk-lauf[open]+.jk-ball,#jkHome .jk-lauf:has(+.jk-ball[open]),#jkHome .jk-ball[hidden]{display:none!important}\n\nhtml[data-theme] #jkHome .jk-bewegung details.jk-ball{background-color:#1b2221!important;color:#f1f5ef!important;color-scheme:dark}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball :is(summary,output){color:#c7dfbb!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball :is(p,label,strong,small){color:#f1f5ef!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball button{background:#c7dfbb!important;color:#17241e!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball input{background:#34453e!important;color:white!important}\n\n#jkHome .jk-ball .jk-team-ball{background:transparent!important;margin:12px 0 0;padding:0}\n#jkHome .jk-ball .jk-team-ball summary{background:none;padding:14px 0}\n#jkHome .jk-team-ball ol{list-style:none;padding:0;font-variant-numeric:tabular-nums}\n#jkHome .jk-team-ball li{padding:7px 0;overflow-wrap:anywhere}\n#jkHome .jk-team-ball .jk-eigen{font-weight:700;color:#c7dfbb}\n#jkHome .jk-team-ball button{margin-top:8px}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball .jk-team-ball :is([data-back],[data-remove]){background:#34453e!important;color:#fff!important}\n#jkHome .jk-ball:has(.jk-team-ball[open])>:not(summary,.jk-team-ball){display:none!important}\n\n#jkHome .jk-team-ball li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:baseline}\n#jkHome .jk-team-ball li b{font:650 20px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;color:inherit}\n#jkHome .jk-team-ball li.jk-eigen{padding:10px 12px;border-radius:12px;background:#34453e}\n\n.sv-jahr .sj-ziel .sj-zuletzt{display:block;margin-top:5px;font-weight:600;font-variant-numeric:tabular-nums;text-wrap:pretty}\n\n.sj-finden .sj-filter{display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:15px;margin-top:8px;background:#1b2221}\n.sj-finden .sj-filter.sj-mit-check{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,118px),1fr))}\n@media(max-width:540px){.sj-finden .sj-filter.sj-mit-check{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.sj-finden .sj-filter button[data-filter]{flex:1 0 auto;width:auto;min-height:44px;margin:0;padding:6px 8px;border:0;border-radius:11px;color:#dae4df;background:transparent;font:550 14px/1.2 InterV,system-ui}\n.sj-finden .sj-filter button[data-filter][aria-pressed=true]{background:#c5e0bb;color:#14251c}\n\n.sv-jahr .sj-log li button[data-logday],.sv-jahr article button.sj-logback{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;width:100%;margin:0;padding:8px 0;background:none;color:inherit;border:0;text-align:left;font:550 15px/1.45 InterV,system-ui;cursor:pointer;text-wrap:pretty}\n.sv-jahr .sj-log button[data-logday]:after{content:'›';font-size:21px}\n.sv-jahr .sj-log details>div>b{padding-top:8px}\n.sv-jahr .sj-wochen{max-width:440px;margin-block:18px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-wochen table{width:100%;table-layout:fixed;border-spacing:0 4px;font:inherit;font-size:12px}\n.sv-jahr .sj-wochen :is(th,td){text-align:center;padding:0;border:0;color:inherit}\n.sv-jahr .sj-wochen th:first-child{width:43px;text-align:left}\n.sv-jahr .sj-wochen td span{display:inline-grid;place-items:center;max-width:100%;width:29px;aspect-ratio:1;border-radius:50%}\n.sv-jahr .sj-wochen [data-tag=\"offen\"]{opacity:.45}\n.sv-jahr .sj-wochen :is([data-tag=\"geübt\"],[data-tag=\"wiederholt\"]) span{background:#bee1bd;color:#14251e;font-weight:700}\n.sv-jahr .sj-wochen [data-tag=\"wiederholt\"] span{text-decoration:underline;text-underline-offset:2px}\n\n.sv-jahr .sj-wochen .sj-bilanz summary{padding-inline-start:6px;min-height:44px;align-content:center;cursor:pointer}\n.sv-jahr .sj-bilanz p{margin:0 0 12px;overflow-wrap:anywhere}\n.sv-jahr .sj-bilanz span{display:block;font-size:14px;font-variant-numeric:tabular-nums}\n\n#jkHome .jk-lauf .jk-backup{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;background:transparent;color:inherit;border:0;padding:0;text-align:left;font:inherit;font-weight:600}\n#jkHome .jk-backup::after{content:\"\";flex:0 0 44px;height:26px;border-radius:20px;background:radial-gradient(circle at 13px center,#fff 9px,transparent 10px),#687078}\n#jkHome .jk-backup[aria-checked=true]::after{background:radial-gradient(circle at 31px center,#132820 9px,transparent 10px),#afe0ca}\n#jkHome .jk-lauf .jk-backup[hidden],#jkHome .jk-lauf .jk-savehint[hidden]{display:none}\n\n#jkHome .jk-quartalwahl{display:grid;grid-template-columns:1fr .8fr 1fr;gap:4px;padding-bottom:14px}\n#jkHome .jk-quartalwahl button{min-height:46px;color:inherit;background:transparent;border:0;border-radius:12px;font:600 15px/1.3 system-ui}\n#jkHome .jk-quartalwahl button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n#jkHome .jk-staerken{padding:0 12px;overflow-wrap:anywhere}\n#jkHome .jk-staerken summary{min-height:46px;align-content:center;font-size:15px;cursor:pointer}\n#jkHome .jk-staerken strong{display:block;font-size:14px;margin:12px 0 6px;font-variant-numeric:tabular-nums}\n#jkHome .jk-staerken p{white-space:pre-line;margin:6px 0;line-height:1.45;text-wrap:pretty}\n#jkHome .jk-staerken small{display:block;padding:10px 0 16px;font-size:14px;line-height:1.45}\n.sv-jahr .sj-feld{position:relative;aspect-ratio:5/3;overflow:hidden;border-radius:16px;background:#1b302c}\n.sv-jahr .sj-feld.sj-rasen{background:#12473c url('./fitness/rasen.webp') center/cover}\n.sv-jahr .sj-feld>*{position:absolute;box-sizing:border-box}\n.sv-jahr .sj-feld img{max-width:none;object-fit:contain;filter:drop-shadow(1px 2px 2px #071811a8)}\n.sv-jahr .sj-zone{background:#aaf6da40;border:1px dashed #e2fff2;border-radius:4px}\n.sv-jahr .sj-tor{border:3px solid white;border-bottom:0}\n.sv-jahr .sj-linie{background:#bbd9b4}\n.sv-jahr .sj-weg>summary{min-height:44px;align-content:center;cursor:pointer;font-weight:600}\n.sv-jahr .sj-kontakte button[aria-pressed=true]{background:#bee1bd!important;color:#14251e!important}\n.sv-jahr .sj-boden{background:#12473c url('./fitness/rasen.webp') center/cover;border-top:1px solid #bee1bd}\n.sv-jahr .sj-pass{display:block;text-align:center;font-size:16px;font-weight:650;font-variant-numeric:tabular-nums;margin:0 0 12px}\n\n.sv-jahr .sj-stand{position:relative;overflow:hidden;width:min(100%,260px,37vh);aspect-ratio:1;margin:10px auto}\n.sv-jahr .sj-stand img{display:block;position:absolute;top:0;width:300%;max-width:none;height:100%;object-fit:fill}\n\n.sv-jahr .sj-check{margin:18px 0;text-align:left;text-wrap:pretty}\n.sv-jahr .sj-check div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:6px;margin:9px 0}\n.sv-jahr .sj-check button{min-height:48px;padding:8px;font-size:15px;text-wrap:balance;border:0;border-radius:14px}\n.sv-jahr .sj-check button[aria-pressed=true]{background:#bee1bd;color:#14251e;font-weight:650}\n.sv-jahr .sj-check small,.sv-jahr [data-logday] small{display:block;font-size:13px;line-height:1.45}\n\n.sv-jahr .sj-takt summary{cursor:pointer;min-height:44px;align-content:center;font-weight:600}\n.sv-jahr .sj-takt>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:18px 12px 8px;background:#172522;color:#fff;border-radius:18px;text-align:center}\n.sv-jahr .sj-takt :is(small,strong,p){grid-column:1/-1;color:#bce5d2;margin:0;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-takt strong{font-size:clamp(22px,6vw,32px);color:white;min-height:2.4em;line-height:1.2;align-content:center;text-wrap:balance}\n.sv-jahr .sj-takt p{margin-bottom:10px;font-size:14px}\n.sv-jahr .sj-takt :is(label,button,select){min-height:44px;min-width:0;font-size:16px}\n.sv-jahr .sj-takt button{border:0;border-radius:12px;background:#30423c;color:white;padding:6px}\n.sv-jahr .sj-takt [data-play]{background:#b4e7cf;color:#13221e}\n.sv-jahr .sj-takt label{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;font-size:13px;gap:4px;color:#dcf4ea}\n.sv-jahr .sj-takt select{max-width:100%;background:#172522;color:white;border:0;padding:2px}\n.sv-jahr .sj-takt input{width:20px;height:20px;accent-color:#b4e7cf}\n\n.sv-jahr .sj-takt button:disabled{opacity:.55}\n.sv-jahr .sj-takt button[data-next]:last-child{background:#b4e7cf;color:#13221e}\n.sv-jahr .sj-takt strong[aria-live]{min-height:3.6em;overflow-wrap:anywhere}\n.sv-jahr .sj-vergleich{margin-block:20px;text-align:left;text-wrap:pretty}\n.sv-jahr .sj-vergleich section{max-width:640px;margin-top:12px;padding:16px;background:#1a2624;color:#f5faf7;border-radius:20px}\n.sv-jahr .sj-vergleich h5{font:600 17px/1.3 InterV,system-ui;margin:0 0 16px;letter-spacing:-.025em}\n.sv-jahr .sj-paar{display:grid;max-width:440px;grid-template-columns:repeat(auto-fit,minmax(min(100%,116px),1fr));gap:12px}\n.sv-jahr .sj-paar time{display:block;color:#b8c6c1;font:500 13px/1.5 system-ui;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-paar strong{display:block;font:600 16px/1.35 InterV,system-ui;text-wrap:balance}\n.sv-jahr .sj-paar div:last-child strong{color:#c6e8cb}\n.sv-jahr .sj-vergleich .sj-zuletzt{display:block;color:#c7d7d0;font:400 14px/1.45 InterV,system-ui;margin-top:12px;font-variant-numeric:tabular-nums;text-wrap:pretty}\n.sv-jahr .sj-vergleich section p{color:#dbe5e1;font:400 15px/1.45 InterV,system-ui;margin:16px 0 4px}\n.sv-jahr .sj-vergleich section button{min-height:44px;background:transparent;color:#c6e8cb;border:0;text-align:left;padding:8px 0;font:600 15px/1.3 InterV,system-ui}\n\n.sv-jahr .sj-vergleich .sj-timeline summary{display:flex;align-items:center;min-height:44px;color:#c6e8cb;font:550 15px/1.35 InterV,system-ui;cursor:pointer}\n.sv-jahr .sj-timeline ol{margin:0;padding:0;list-style:none}\n.sv-jahr .sj-timeline li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px 10px;padding-block:6px;color:#f5faf7;font:500 14px/1.4 InterV,system-ui}\n.sv-jahr .sj-timeline time{color:#b6c8c0;font-variant-numeric:tabular-nums}\n\n#jkHome .jk-vorher .jk-zielsprung{display:block;width:100%;margin-top:12px;padding:12px 14px;min-height:48px;border:0;border-radius:14px;background:#c7dfbb;color:#17241e;font:600 16px/1.35 InterV,system-ui;text-align:left;overflow-wrap:anywhere;cursor:pointer}\n\n#jkHome .jk-quartalwahl button{min-width:0;padding:5px 2px;white-space:normal}\n#jkHome .jk-zielpaar{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px;padding:4px 0 16px}\n#jkHome .jk-zielpaar section{min-width:0}\n#jkHome .jk-zielpaar strong{font:600 14px/1.45 system-ui;font-variant-numeric:tabular-nums}\n#jkHome .jk-zielpaar p{margin:8px 0;font:500 16px/1.45 system-ui;text-wrap:pretty}\n\n.sv-jahr .sj-check .sj-verlauf summary{display:flex;align-items:center;gap:8px;list-style:none;cursor:pointer;min-height:48px;box-sizing:border-box;padding:14px 0;font:600 15px/1.35 InterV,system-ui;color:inherit}\n.sv-jahr .sj-verlauf ol{padding:0;margin:0;list-style:none}\n.sv-jahr .sj-verlauf li{display:flex;align-items:baseline;justify-content:space-between;gap:6px 12px;flex-wrap:wrap;padding:6px 0;font:500 15px/1.4 InterV,system-ui}\n.sv-jahr .sj-verlauf time{font-variant-numeric:tabular-nums}\n.sv-jahr .sj-verlauf li span{color:inherit;font:inherit}\n\n.sv-jahr .sj-verlauf summary::-webkit-details-marker{display:none}\n.sv-jahr .sj-check .sj-verlauf summary::before{flex:0 0 18px;text-align:center;margin:0;line-height:18px;font-size:20px;transform:none}\n.sv-jahr .sj-check .sj-verlauf[open]>summary::before{transform:rotate(90deg)}\n\n.jk-uebstand .jk-zielvergleich{display:block;margin:6px 0 12px;font-size:14px;line-height:1.45;text-wrap:pretty}\n\n.sv-jahr .sj-transfer textarea{display:block;width:100%;box-sizing:border-box;font:16px/1.45 monospace;overflow-wrap:anywhere;resize:vertical;color:inherit;background:rgba(128,140,135,.13);padding:10px;border:0;border-radius:12px;margin:6px 0}\n.sv-jahr .sj-transfer button,.sv-jahr .sj-transfer summary{min-height:44px}\n.sv-jahr .sj-transfer button{display:block;width:100%;margin:10px 0;padding:10px 12px;text-wrap:balance;white-space:normal}\n.sv-jahr .sj-transfer>label{display:block;margin-top:18px}\n.sv-jahr .sj-transfer summary{line-height:1.4;padding-block:12px;box-sizing:border-box}\n\n.sv-jahr .sj-balance{margin:12px auto;text-align:center}\n.sv-jahr .sj-balance img{display:block;width:auto;max-width:100%;height:clamp(210px,32vh,320px);object-fit:contain;margin:auto}\n.sv-jahr .sj-balance.sj-links img{transform:scaleX(-1)}\n.sv-jahr .sj-balance figcaption{font-size:15px;margin:6px 0}\n.sv-jahr .sj-balance button{min-height:44px;min-width:150px}\n\n.sv-jahr .sj-serie{margin:18px 0;container-type:inline-size}\n.sv-jahr .sj-serie>div{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}\n@container (min-width:300px){.sv-jahr .sj-serie>div{grid-template-columns:repeat(6,1fr)}}\n.sv-jahr .sj-serie button{min-height:46px;padding:4px;font-size:18px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-serie button[aria-pressed=true]{background:#bbdfc7;color:#13251b;font-weight:650}\n.sv-jahr .sj-serie>small:not(:empty){display:block;margin:8px 0;font-size:14px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-serie>[data-save-hits]{display:block;width:100%;margin-top:10px;font-size:16px}\n.sv-jahr .sj-passlog>div{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;min-height:36px;font-size:15px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-passlog>div span{display:flex;gap:5px}\n.sv-jahr .sj-passlog i{width:10px;height:10px;border-radius:50%;background:currentColor;opacity:.16}\n.sv-jahr .sj-passlog i.hit{opacity:1}\n.sv-jahr .sj-passlog b{text-align:right;font-weight:550}\n.sv-jahr .sj-serie p{margin:8px 0;text-wrap:pretty}\n\n#jkHome .jk-laufarchiv form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:end;margin:12px 0}\n#jkHome .jk-laufarchiv label{grid-column:1/-1;font:500 14px/1.4 system-ui;margin:0}\n#jkHome .jk-laufarchiv input,#jkHome .jk-laufarchiv button{box-sizing:border-box;min-width:0;width:100%;min-height:46px;font-size:16px}\n#jkHome .jk-laufarchiv form small{grid-column:1/-1;font:400 14px/1.4 system-ui}\n#jkHome .jk-laufarchiv form small:empty{display:none}\n\n.sv-jahr .sj-grund{display:block;margin:0 0 12px;font-size:14px;line-height:1.45;text-wrap:pretty;color:inherit}\n\n.sv-jahr .sj-jahrblick{margin:14px 0;padding:0 14px;border-radius:16px;background:color-mix(in srgb,currentColor 6%,transparent);text-wrap:pretty}\n.sv-jahr .sj-jahrblick summary{min-height:48px;align-content:center;font-size:16px}\n.sv-jahr .sj-jahrblick[open]{padding-bottom:14px}\n.sv-jahr .sj-jahrblick ul{list-style:none;padding:0;margin:0}\n.sv-jahr .sj-jahrblick li{padding-top:12px;line-height:1.4}\n.sv-jahr .sj-jahrblick p{margin:8px 0;font-size:15px;line-height:1.45}\n.sv-jahr .sj-jahrblick .sj-stat{margin:12px 0}\n\n@media (prefers-reduced-motion:reduce){.sv-bildfolge{display:none!important}}\n\n/* A und B: der Einstieg bleibt ein natives, bedienbares Aufklappelement. */\n#jkHome .jk-bewegung>summary.jk-einstieg{\n display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;position:relative;\n box-sizing:border-box;min-height:clamp(142px,41vw,204px);margin-inline:-12px;padding:20px 46px 18px 18px;\n border-radius:20px;list-style:none;background:linear-gradient(72deg,#081413fa 4%,#0d1919b8 45%,transparent 90%),url('partner/stadion-abend.webp') center 55%/cover #182322;\n box-shadow:inset 4px 0 #cbe9be;text-align:left;overflow-wrap:anywhere\n}\n#jkHome .jk-einstieg::-webkit-details-marker{display:none}\n#jkHome .jk-einstieg::after{content:'';position:absolute;right:21px;top:24px;width:10px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}\n#jkHome .jk-bewegung[open]>.jk-einstieg::after{transform:rotate(225deg)}\n#jkHome .jk-bewegung>.jk-einstieg :is(small,span){color:#cbe9be!important;-webkit-text-fill-color:#cbe9be!important;font:600 14px/1.35 InterV,system-ui}\n#jkHome .jk-bewegung>.jk-einstieg small{font-size:12px;letter-spacing:.11em;text-transform:uppercase}\n#jkHome .jk-bewegung>.jk-einstieg strong{font:800 clamp(28px,8vw,46px)/1.07 Heim,Impact,system-ui;text-transform:uppercase;color:white!important;-webkit-text-fill-color:white!important;margin-block:5px}\n#jkHome .jk-einstieg:focus-visible{outline:3px solid #cbe9be;outline-offset:3px}\n\n#panel-home #jkHome:has(.jk-einstieg){background:transparent;border:0;box-shadow:none;padding:0}\n#panel-home #jkHome:has(.jk-einstieg){\n --jk-paper:#202929;--jk-text:#f6faf8;--jk-sub:#becac8;--jk-accent:#cbe9be;\n}\n#panel-home #jkHome:has(.jk-einstieg)>h3{\n margin:0 0 10px;color:var(--jk-sub);font:650 12px/1.4 InterV,system-ui;text-transform:uppercase;letter-spacing:.1em\n}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-t{\n background:var(--jk-paper)!important;color:var(--jk-text);padding:18px;border:0;border-radius:20px;gap:16px\n}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-k{gap:4px}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-k b{color:var(--jk-accent)!important;font:600 14px/1.4 InterV,system-ui;font-variant-numeric:tabular-nums}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-k>span:not(.jk-st){color:var(--jk-text)!important;font:800 clamp(26px,7vw,34px)/1.08 Heim,Impact,system-ui;text-transform:uppercase;text-wrap:balance}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-st{font:500 14px/1.35 InterV,system-ui;color:var(--jk-sub)!important}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-b{gap:10px}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-b button{\n background:#303d3b!important;color:var(--jk-text)!important;border:0;min-height:46px;border-radius:14px;font:600 15px/1.25 InterV,system-ui\n}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-b .jk-ja.an{background:#cbe9be!important;color:#14211a!important}\n#panel-home #jkHome:has(.jk-einstieg)>.jk-l .jk-b .jk-nein.an{background:#ffb89b!important;color:#321b11!important}\n#panel-home #jkHome:has(.jk-einstieg)>#jkAlle{\n display:flex;align-items:center;justify-content:space-between;width:100%!important;max-width:none!important;box-sizing:border-box;padding:0 6px;min-height:48px!important;height:auto!important;background:transparent!important;color:var(--jk-accent)!important;border:0!important;box-shadow:none!important;font:600 14px/1.4 InterV,system-ui\n}\n#panel-home #jkHome:has(.jk-einstieg)>#jkAlle::after{content:'›';font-size:22px}\n\n#panel-home #jkHome>.jk-ausfall{margin:0 0 16px;padding:4px 0 4px 12px;border-left:3px solid currentColor;color:var(--jk-text);font:550 14px/1.5 InterV,system-ui;font-variant-numeric:tabular-nums;text-wrap:pretty}\n#panel-home #jkHome>.jk-ausfall strong{display:block;color:var(--jk-sub);font-weight:700}\n\n.sv-jahr .sj-ziel .sj-zielverlauf{margin:8px 0}\n.sv-jahr .sj-zielverlauf summary{cursor:pointer;min-height:44px;line-height:44px;color:#c7dfbb}\n.sv-jahr .sj-zielverlauf[open]{max-height:min(42vh,340px);overflow:auto;overscroll-behavior:contain}\n.sv-jahr .sj-zielverlauf>div{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px}\n.sv-jahr .sj-zielverlauf time{flex:1 0 100%;font:550 14px/1.4 InterV,system-ui;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-ziel .sj-zielverlauf button{flex:1 1 66px;background:#303e39;border-radius:12px;padding:8px 4px;color:#f5faf7;text-decoration:none;text-align:center;font-size:14px}\n.sv-jahr .sj-zielverlauf[open]+.sj-zielwahl{display:none}\n\ndetails.sv-jahr>summary{\n display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;position:relative;\n box-sizing:border-box;min-height:clamp(112px,26vw,162px);padding:16px 41% 16px clamp(14px,4vw,28px);\n border-radius:18px;margin-block:12px;list-style:none;overflow-wrap:anywhere;text-wrap:balance;\n background-color:#0a1013;background-image:url('partner/technikjahr.webp');background-position:76% center;background-size:cover;background-repeat:no-repeat;\n color:#fff!important;font-size:clamp(18px,4vw,26px);font-weight:700;letter-spacing:-.025em;line-height:1.13;\n}\ndetails.sv-jahr>summary::-webkit-details-marker{display:none}\ndetails.sv-jahr>summary::after{content:'';position:absolute;right:12px;bottom:13px;width:9px;height:9px;border:solid white;border-width:0 2px 2px 0;transform:rotate(45deg);filter:drop-shadow(0 1px 2px #000)}\ndetails.sv-jahr[open]>summary::after{transform:rotate(225deg)}\ndetails.sv-jahr>summary:focus-visible{outline:3px solid #649fc1;outline-offset:3px}\n\nhtml[data-theme=\"hell\"] body details.sv-jahr>summary>span,details.sv-jahr>summary span{color:#c6ebd0!important;-webkit-text-fill-color:#c6ebd0;float:none;font-size:15px;letter-spacing:.015em;font-weight:600}\n\ndetails.sv-jahr>summary::before{content:none!important}\n@media(min-width:660px){\n details.sv-jahr>summary{background-position:right center;background-size:min(100%,680px) auto}\n}\nhtml[data-theme=\"hell\"] body details.sv-jahr>summary{background-color:#0a1013!important}\n\ndialog.jk-direkt696{box-sizing:border-box;width:min(540px,calc(100% - 24px));max-height:85dvh;margin:auto;padding:0;border:0;border-radius:20px;background:#171e1d;color:#eef3ed;overscroll-behavior:contain}\n@media(max-width:600px){\n dialog.jk-direkt696[open]{inset:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;border-radius:0;overflow:auto;padding-bottom:env(safe-area-inset-bottom,0px)}\n dialog.jk-direkt696>header{padding-top:calc(18px + env(safe-area-inset-top,0px));padding-inline:max(16px,env(safe-area-inset-left),env(safe-area-inset-right))}\n dialog.jk-direkt696 .jk-inbox{padding-inline:max(16px,env(safe-area-inset-left),env(safe-area-inset-right))}\n dialog.jk-direkt696 [data-jugendanfragen] .jk-request:only-of-type{background:transparent!important;padding:8px 0!important;border:0!important;box-shadow:none!important;border-radius:0!important}\n dialog.jk-direkt696 .jk-request .btnrow{gap:10px}\n dialog.jk-direkt696 .jk-request .btnrow>.btn.sm{background:transparent!important;box-shadow:none!important;border-color:transparent!important}\n}\n.jk-selection{display:none}\n@media(max-width:600px) and (forced-colors:none){\n dialog.jk-direkt696 .jk-request .jk-f{display:grid}\n dialog.jk-direkt696 .jk-request .jk-f select,dialog.jk-direkt696 .jk-selection{grid-area:2/1}\n dialog.jk-direkt696 .jk-request .jk-f select{color:transparent!important;appearance:none;height:100%!important}\n dialog.jk-direkt696 .jk-request .jk-f option{color:CanvasText;background:Canvas}\n dialog.jk-direkt696 .jk-selection{display:block;position:relative;pointer-events:none;align-self:center;padding:12px 32px 12px 12px;font:500 16px/1.35 InterV,system-ui;color:#eef3ed;overflow-wrap:anywhere}\n dialog.jk-direkt696 .jk-selection:after{content:\"\";position:absolute;right:14px;top:calc(50% - 6px);width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}\n}\ndialog.jk-direkt696::backdrop{background:#080e10b8}\n.jk-direkt696>header{display:flex;align-items:center;justify-content:space-between;padding:18px 14px;background:linear-gradient(90deg,#0c1618ed,#0b17175c),url('partner/heim-morgen.webp') center/cover;font:800 25px/1.1 Heim,system-ui}\n.jk-direkt696 .jk-inbox{padding:14px;overflow-wrap:anywhere}\n.jk-direkt696 :is(button,select){min-height:44px;max-width:100%;font-size:16px}\n[data-jugendanfragen]{display:grid;gap:12px;min-width:0;overflow-wrap:anywhere}\n.jk-requests-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n.jk-requests-head b{font:800 21px/1.1 Heim,system-ui}\n[data-jugendanfragen] .btn{min-height:44px!important;height:auto!important;white-space:normal}\n[data-jugendanfragen] .jk-request{display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr);margin:0;padding:16px;border-radius:16px;background:#242d2c;color:#f1f5ef;font-size:15px;line-height:1.45}\n.jk-request>b{font:800 clamp(22px,5vw,26px)/1.13 Heim,system-ui;text-wrap:balance}\n.jk-request p,[data-jugendanfragen]>p{margin:0}\n.jk-request-meta,.jk-request>small{font-size:14px;line-height:1.45;color:#c5d6cd}\n.jk-request>small[data-mismatch=\"true\"]{color:#ffb77a;font-weight:650}\n.jk-request-meta{border-bottom:1px solid #43534c;padding-bottom:12px}\n.jk-request-meta .jk-eltern{display:flex;align-items:center;gap:8px;margin:6px 0 2px;color:#c5e1b9;font-weight:650;text-wrap:pretty}\n.jk-request-meta .jk-eltern.offen{color:#ffb77a}\n.jk-request-meta .jk-eltern::before{content:\"\";flex:0 0 8px;height:8px;border-radius:50%;background:currentColor}\n.jk-request-meta .jk-eltern.offen::before{background:transparent;box-shadow:inset 0 0 0 2px currentColor}\n.jk-request .jk-f{margin:0;gap:8px;grid-template-columns:minmax(0,1fr)}\n.jk-request .jk-f select{box-sizing:border-box;min-width:0;width:100%;min-height:48px;border-radius:10px;padding:8px;border:1px solid #748a7f;background:#17201d;color:#f1f5ef;font-size:16px;text-overflow:ellipsis}\n.jk-request .btnrow,.jk-request>div:last-child:not(:empty){display:flex;gap:8px;flex-wrap:wrap;margin:0}\n.jk-request>div:last-child:empty,.jk-request .btnrow:has(+div:not(:empty)){display:none}\n/* Die Rückfrage nennt den gewählten Kaderplatz und ggf. den abweichenden Namen. */\ndialog.jk-direkt696 .jk-request:has(>[data-decision]:not(:empty))>:is(.jk-f,small){display:none}\ndialog.jk-direkt696 .jk-request>[data-decision]:not(:empty){gap:12px 8px}\ndialog.jk-direkt696 .jk-request>[data-decision] p{overflow-wrap:anywhere;text-wrap:pretty}\ndialog.jk-direkt696 .jk-request>[data-decision] p:focus{outline:2px solid transparent;border-inline-start:3px solid #ffb268;padding-inline-start:10px;color:#f1f5ef}\n.jk-request>div:last-child p{flex-basis:100%}\n.jk-request .btn{flex:1 1 152px}\n.jk-request .btn.sm{flex-basis:104px}\n.jk-request .btn:disabled{opacity:.55}\n.jk-request select:focus-visible{outline:3px solid #ffb268;outline-offset:2px}\ndialog.jk-direkt696 .btn{min-height:44px;background:#33413f!important;color:#f2f6f4;border:0;box-shadow:none;border-radius:12px;padding:10px 12px;white-space:normal}\ndialog.jk-direkt696 .card{background:#242d2c!important;border:0;box-shadow:none}\ndialog.jk-direkt696 .card .btn:not(.sm){background:#c5e1b9!important;color:#16251c}\ndialog.jk-direkt696 .card .btnrow .sm{color:#ffc4b7}\ndialog.jk-direkt696 .btn:focus-visible{outline:3px solid #ffb268;outline-offset:2px}\ndialog.jk-direkt696 .btn.sm{height:auto!important;min-height:44px!important}\ndialog.jk-direkt696 .jk-requests-head .btn{font-size:14px}\n@media(max-width:360px){.jk-direkt696 .jk-inbox{padding:10px}.jk-direkt696 .jk-request{padding:12px;gap:10px}.jk-requests-head b{font-size:19px}}\n\n[data-jugendanfragen] .jk-receipt{margin:12px 0;padding:16px;border-radius:16px;background:#20332d;color:#eef6f1;line-height:1.45;overflow-wrap:anywhere}\n[data-jugendanfragen] .jk-receipt strong{display:block;color:#c5e1b9;margin-bottom:4px}\n\ndialog.jk-direkt696 .jk-inbox .btn.jk-next{background:#c5e1b9!important;color:#16251c!important;box-shadow:none!important}\n\n.jk-inbox .jk-uncertain{margin:12px 0 20px;line-height:1.5;color:#ced8d4;overflow-wrap:anywhere}\n.jk-inbox .jk-uncertain>span{display:block;color:#ffb268;font-size:14px;font-weight:650}\n.jk-inbox .jk-uncertain>strong{display:block;margin:6px 0 12px;color:#f4f7f4;font-size:clamp(22px,5vw,28px);line-height:1.15;letter-spacing:-.025em}\n\n/* U17 und U19 teilen denselben Trainingseinstieg. */\n#jkHome .jk-bewegung>.jk-tageswahl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}\n#jkHome .jk-tageswahl button[data-tag=training]{display:flex;align-items:center;justify-content:space-between;grid-column:1/-1;padding-inline:16px;background:#cbe9be;color:#14251e;font-weight:750}\n#jkHome .jk-tageswahl [data-tag=training] span{font-size:21px;line-height:1}\n#jkHome .jk-tageswahl:has([aria-pressed=true]) button[data-tag=training][aria-pressed=false]{background:#25312e;color:#eef6ef}\n#jkHome .jk-bewegung>p.jk-privat{font-size:12px;opacity:.82;margin:8px 0 14px}\n#jkHome .jk-bewegung>p[role=status]:empty,#jkHome .jk-werte:empty{display:none}\n#jkHome .jk-bewegung>button.jk-freigabe{background:transparent;text-align:left;padding:10px 0;font-size:14px}\n#jkHome .jk-bewegung>button.jk-freigabe:after{content:'›';float:right;font-size:19px;line-height:1}\n\n/* U17/U19: alle vier Bewegungen auf einen Blick, direkt zurück zur Auswahl. */\n#jkHome .jk-athletik{container-type:inline-size;margin:18px 0 12px}\n#jkHome .jk-athletik[hidden]{display:none}\n#jkHome .jk-athletik>header{display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:10px}\n#jkHome .jk-athletik>header h3{margin:0}\n#jkHome .jk-athletik>header span{font:550 13px/1.3 InterV,system-ui;color:#c5d5cd}\n#jkHome .jk-athletik>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#jkHome .jk-athletik button[data-jk-drill]{display:flex;align-items:flex-end;justify-content:center;position:relative;isolation:isolate;overflow:hidden;min-width:0;width:100%;margin:0;padding:0 2px 10px;min-height:clamp(128px,53cqi,176px);background:linear-gradient(155deg,#18282952,#10181eaf),url(\"partner/r-rasen.webp\") var(--jk-pitch,8%) 50%/auto 115% no-repeat #162321;color:#fff;border:1px solid #ffffff1a;border-radius:16px;font:800 clamp(16px,7cqi,22px)/1.15 Heim,system-ui}\n#jkHome .jk-athletik-bild{position:absolute;inset:4px 0 33px;margin:auto;width:auto;height:calc(100% - 37px);aspect-ratio:1;max-width:100%;z-index:-2;filter:brightness(1.23) drop-shadow(0 3px 4px #081117bb)}\n#jkHome [data-jk-drill=\"6\"] .jk-athletik-bild{clip-path:polygon(0 0,86% 0,86% 55%,100% 55%,100% 100%,0 100%)}\n#jkHome .jk-athletik button::before{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,#0b1417 0%,#101918c7 18%,transparent 42%)}\n#jkHome .jk-athletik button[aria-current=true]{border-color:#c5edb8;color:#c5edb8}\n#jkHome .sv-jahr article:has(.jk-drill-back){scroll-margin-top:82px}\n#jkHome .sv-jahr .sj-title:has(.jk-drill-back){padding-top:2px;background-image:none;padding-right:16px}\n#jkHome .sv-jahr .sj-title:has(.jk-drill-back) h3{font:800 clamp(20px,6.25vw,30px)/1.12 Heim,system-ui;margin:6px 0 0;letter-spacing:-.01em}\n#jkHome .sv-jahr button.jk-drill-back{display:block;width:auto;min-height:44px;margin:0;padding:0 8px 0 0;background:none;color:#c5edb8;border:0;font:650 15px/1.3 InterV,system-ui}\n#jkHome :is(.jk-athletik button,.jk-drill-back,.sj-steps button):focus-visible{outline:3px solid #ffaf68;outline-offset:-3px}\n@container(min-width:500px){#jkHome .jk-athletik>div{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(prefers-reduced-motion:no-preference){#jkHome .jk-athletik button{transition:transform .12s ease}#jkHome .jk-athletik button:active{transform:scale(.97)}}\n\n#jkHome .jk-athletik [data-jk-drill=\"16\"]{--jk-pitch:36%}\n#jkHome .jk-athletik [data-jk-drill=\"37\"]{--jk-pitch:68%}\n#jkHome .jk-athletik [data-jk-drill=\"36\"]{--jk-pitch:96%}\n#jkHome .jk-athletik [aria-current=true]::after{content:\"\";position:absolute;inset:auto 34% 0;height:3px;background:#c5edb8;transform:skewX(-28deg)}\n#jkHome .sv-jahr article:has(.jk-drill-back) :is(.sj-rumpf .sv-phasen,.sj-stand,.sj-balance){border-radius:16px;background:linear-gradient(180deg,#0b131947,#0b131986),url(\"partner/r-rasen.webp\") center/cover #172222}\n#jkHome .sv-jahr article:has(.jk-drill-back) :is(.sj-rumpf,.sj-balance) img{filter:brightness(1.22) drop-shadow(0 3px 4px #081117aa)}\n#jkHome .sv-jahr article:has(.jk-drill-back) .sj-balance{padding:10px 0 0;background-size:100% 100%,auto 100%}\n#jkHome .sv-jahr article:has(.jk-drill-back) .sj-balance figcaption{background:#121c1eef;padding:8px 0;margin:6px 0 0}\n#jkHome .sv-jahr article:has(.jk-drill-back) .sj-balance button{width:100%}\n\n/* U17 / U19 · Tagescheck */\n#jkHome .sv-tageskarte .sv-antwort fieldset{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;min-width:0;padding:13px 0 21px;margin:0;border:0}\n#jkHome .sv-tageskarte .sv-antwort legend{padding:0;font:700 17px/1.3 InterV,system-ui;color:#faf8f3}\n#jkHome .sv-tageskarte .sv-antwort fieldset button{font:620 clamp(12px,3.55vw,15px)/1.3 InterV,system-ui;min-width:0;margin:0;padding:10px 2px;background:#26302f;color:#eef3ed;border-radius:13px;border:1px solid #ffffff0f}\n#jkHome .sv-tageskarte .sv-antwort fieldset:has([data-key=form]){grid-template-columns:1fr 1fr minmax(40%,1.4fr)}\n#jkHome .sv-tageskarte .sv-antwort fieldset:has([data-key=plan]){grid-template-columns:1fr}\n#jkHome .sv-tageskarte .sv-antwort fieldset [data-key=plan]{display:flex;align-items:center;text-align:left;gap:12px;padding-inline:12px;font-size:14px}\n#jkHome .sv-tageskarte [data-key=plan]::before{content:'';flex:0 0 12px;height:12px;border:1px solid currentColor;border-radius:50%}\n#jkHome .sv-tageskarte .sv-antwort fieldset button[aria-pressed=true]{background:#cbe9be;color:#14251e}\n#jkHome .sv-tageskarte [data-key=plan][aria-pressed=true]::before{background:currentColor;box-shadow:inset 0 0 0 3px #cbe9be}\n#jkHome .sv-tageskarte .sv-antwort fieldset [data-v=stopp][aria-pressed=true]{background:#ffb89b;color:#321b11}\n#jkHome .sv-tageskarte .sv-antwort button:focus-visible{outline:3px solid #ffbc83;outline-offset:2px}\n@media(prefers-reduced-motion:no-preference){\n #jkHome .sv-tageskarte .sv-antwort fieldset button{transition:background-color .16s ease,color .16s ease,scale .14s ease}\n #jkHome .sv-tageskarte .sv-antwort fieldset button:active{scale:.97}\n #jkHome .jk-athletik:not([hidden]){animation:jkDrillsIn .22s ease-out backwards}\n @keyframes jkDrillsIn{from{opacity:0;transform:translateY(6px)}}\n}\n\n#jkHome .jk-lauf button.jk-focus-open{float:right;min-height:44px;background:transparent;color:inherit;text-decoration:underline;text-underline-offset:4px}\n#jkHome .jk-lauf dialog.jk-focus[open]{position:fixed;inset:0;box-sizing:border-box;margin:0;width:100%;height:100%;max-width:none;max-height:none;display:grid;grid-template-rows:auto 1fr auto;border:0;border-radius:0;padding:calc(16px + env(safe-area-inset-top)) 18px calc(24px + env(safe-area-inset-bottom));background:linear-gradient(#071113b5,#07111342 26%,#071113e6 63%,#0b1112 90%),url(\"project696/media/696-bahn.webp\") center/cover #0b1112;color:white}\n#jkHome .jk-focus :is(header,section,footer){box-sizing:border-box;width:min(100%,480px);margin:auto;background:none;padding:0;border:0}\n#jkHome .jk-focus header{display:flex;align-items:center;justify-content:space-between;font-weight:700}\n#jkHome .jk-focus section{text-align:center;padding:32px 0;text-shadow:0 2px 14px #000}\n#jkHome .jk-focus section span{color:#cbefb9;font-weight:700}\n#jkHome .jk-focus b{display:block;font:800 min(17vw,90px)/1.2 system-ui;letter-spacing:-.06em;font-variant-numeric:tabular-nums}\n#jkHome .jk-focus footer{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#jkHome .jk-lauf .jk-focus button{background:#283334;color:white;min-height:56px;border:0;border-radius:16px;font-weight:700}\n#jkHome .jk-lauf .jk-focus header button{border-radius:50%;width:48px;min-width:0;max-width:48px;flex:0 0 48px;min-height:48px;font-size:26px;padding:0}\n#jkHome .jk-lauf .jk-focus footer button:first-child{background:#c5edb8;color:#112018}\n#jkHome .jk-lauf .jk-focus footer button:last-child{grid-column:1/-1;background:transparent}\n@media(prefers-reduced-motion:no-preference){\n @keyframes jkUhrEin{from{opacity:0;transform:translateY(12px)}}\n #jkHome .jk-focus section,#jkHome .jk-focus footer{animation:jkUhrEin .24s ease-out backwards}\n #jkHome .jk-focus footer{animation-delay:60ms}\n #jkHome .jk-focus button:active{transform:scale(.97)}\n}\n\n#jkHome .jk-focus header span{font:700 14px system-ui;letter-spacing:.08em;text-transform:uppercase}\n#jkHome .jk-focus header span:before{content:\"\";display:inline-block;width:12px;height:13px;border-inline:4px solid #c5edb8;box-sizing:border-box;transform:skew(-22deg);margin:0 10px 0 4px}\n#jkHome .jk-lauf .jk-focus footer button:disabled{opacity:.52}\n\n@media(min-width:500px) and (max-height:500px) and (orientation:landscape){\n #jkHome .jk-lauf dialog.jk-focus[open]{\n  padding:max(8px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));\n  grid-template:48px 1fr / minmax(0,1.3fr) minmax(0,1fr);column-gap:4vw;\n }\n #jkHome .jk-focus header{grid-column:1/-1;width:100%}\n #jkHome .jk-focus section{padding:0}\n #jkHome .jk-focus b{font-size:min(11vw,22vh)}\n #jkHome .jk-focus footer{grid-template-columns:1fr;gap:6px;max-width:260px}\n #jkHome .jk-lauf .jk-focus footer button{min-height:48px}\n}\n\n/* Direkt aus der Mitteilung. Die Entscheidung bleibt zweistufig. */\ndialog#jkFreigabe[open] .btn{\n --brand:#293634;background:#293634!important;color:#eff5f0!important;\n font:650 15px/1.3 InterV,system-ui!important;border:0!important;box-shadow:none!important;\n min-height:48px!important;height:auto!important;padding:12px!important\n}\ndialog#jkFreigabe[open] :is(header,.jk-requests-head)>.btn{\n display:grid;place-items:center;min-width:44px;width:44px;min-height:44px!important;\n flex:none;border-radius:50%!important;padding:0!important;font-size:0!important;\n background:#172120d9!important;--brand:#172120d9\n}\ndialog#jkFreigabe[open] :is(header,.jk-requests-head)>.btn:before{\n content:\"\";width:22px;height:22px;background:currentColor;\n mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 6l12 12M18 6L6 18'/%3E%3C/svg%3E\") center/contain no-repeat\n}\ndialog#jkFreigabe[open] .jk-requests-head>.btn:before{\n mask-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10a8 8 0 1 0-1 6M20 4v6h-6'/%3E%3C/svg%3E\")\n}\ndialog#jkFreigabe[open] .jk-inbox .jk-request .btn:not(.sm){\n --brand:#c5e1b9;background:#c5e1b9!important;color:#122218!important\n}\ndialog#jkFreigabe[open] .jk-inbox .jk-request [data-decision=no] .btn:not(.sm){\n --brand:#ffc4b7;background:#ffc4b7!important;color:#391912!important\n}\ndialog#jkFreigabe[open] .jk-request .btnrow .btn.sm{background:transparent!important;color:#ffc4b7!important}\ndialog#jkFreigabe[open] .jk-request>b{overflow-wrap:anywhere;font-size:clamp(26px,7vw,32px)}\n@media(prefers-reduced-motion:no-preference){\n dialog#jkFreigabe[open] .jk-request [data-decision]:not(:empty){animation:jkDrillsIn .18s ease-out}\n dialog#jkFreigabe[open] .btn:active{transform:scale(.97)}\n}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.220 · Spielwelt für die Jugend (297_jugend_spielwelt.sql, Präfix jw / JW)
   Albert, 08.12.2026: „Eine geile App für die Kids, schnell, Look wie bei EA Sports FIFA, coole Übergänge,
   Animationen und Sounds.“ Spielerkarte und Karriere, Ranglisten und Duelle unter Mitspielern, Trainingsserien
   mit Belohnungen, Urlaub ohne gerissene Serie (Trainer bestätigt), Skills in Bronze, Silber und Gold vom Trainer,
   Freunde zum Probetraining einladen. Für das Trainerteam: Spielwelt (Pausen, Skills, Belohnungen, Werber) und
   Analyse (Form, Teamstärken, Tendenzen, Gegner vorbereiten).
   - Kind: Karte auf der Startseite (#jwHome), Karriere als Vollbild (#jwHub) mit eigenen Bildschirmen.
     Beim ersten Öffnen am Tag oder nach einem Aufstieg läuft der Auftritt (Walkout). Töne über WebAudio, abschaltbar,
     bei „Bewegung reduzieren“ keine Animationen. Was das Kind schon gesehen hat, merkt sich das Gerät (sv_jw_seen:<Kind>).
   - Werte kommen nur vom Server (jugend_karte, jugend_rangliste). Einschätzungen des Trainerteams sind nie dabei.
   ===================================================================== */
const JW = { d:null, am:0, lauf:null, kat:null, stack:[], ctx:null, tr:{}, gegner:{} };
const jwE = v => svEsc(v == null ? '' : String(v));
function jwRM(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
async function jwRpc(fn, args){ const { data, error } = await SVB.sb.rpc(fn, args || {}); if(error) throw error; return data; }
function jwFehler(e){ kToast(String((e && e.message) || e)); }
const JW_JUGEND = m => !!m && !['h1', 'h2', 'soma'].includes(m);

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
function jwTonAn(){ try{ return localStorage.getItem('sv_jw_ton') !== '0'; }catch(e){ return true; } }
function jwTon(art){
  if(!jwTonAn()) return; let ac;
  try{ if(!JW.ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return; JW.ctx = new C(); } ac = JW.ctx; if(ac.state === 'suspended') ac.resume(); }catch(e){ return; }
  try{
    const t = ac.currentTime + .01, out = ac.createGain(); out.gain.value = .2; out.connect(ac.destination);
    const osc = (typ, f0, f1, dauer, start = 0, vol = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f0, t + start);
      if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + start + dauer); g.gain.setValueAtTime(.0001, t + start); g.gain.exponentialRampToValueAtTime(vol, t + start + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + start + dauer); o.connect(g); g.connect(out); o.start(t + start); o.stop(t + start + dauer + .05); };
    const rausch = (dauer, f0, f1, vol = 1, start = 0) => { const n = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * dauer)), ac.sampleRate), d = n.getChannelData(0);
      for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = n; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(f0, t + start); bp.frequency.exponentialRampToValueAtTime(f1, t + start + dauer); const g = ac.createGain(); g.gain.setValueAtTime(.0001, t + start);
      g.gain.exponentialRampToValueAtTime(vol, t + start + dauer * .3); g.gain.exponentialRampToValueAtTime(.0001, t + start + dauer); s.connect(bp); bp.connect(g); g.connect(out); s.start(t + start); s.stop(t + start + dauer); };
    if(art === 'tap') osc('triangle', 900, 650, .06, 0, .3);
    else if(art === 'wisch') rausch(.32, 380, 2600, .55);
    else if(art === 'boom'){ osc('sine', 150, 38, .7, 0, 1); rausch(.45, 260, 70, .5); }
    else if(art === 'glanz') [1319, 1568, 1976, 2637].forEach((f, i) => osc('sine', f, 0, .5, i * .07, .22));
    else if(art === 'muenze'){ osc('square', 988, 0, .08, 0, .2); osc('square', 1319, 0, .26, .08, .2); }
    else if(art === 'level'){ [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, 0, .22, i * .1, .45)); osc('triangle', 1568, 0, .55, .42, .35); }
    else if(art === 'sieg') [784, 988, 1175, 1568].forEach((f, i) => osc('square', f, 0, .16, i * .09, .18));
    else if(art === 'knapp') osc('triangle', 392, 300, .4, 0, .35);
    else if(art === 'pfiff'){ osc('sine', 2900, 2700, .18, 0, .25); osc('sine', 2900, 2750, .45, .24, .25); }
  }catch(e){}
}

/* ---------- Kleine Helfer ---------- */
const JW_ICO = {
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4 2.5-5.2.3 1.7 1 2.7 2 3.2C11 8.5 11.3 5.8 12 3z"/>',
  duell:'<path d="M5 3l7 7M3 5l2-2M19 3l-7 7M21 5l-2-2"/><path d="M8 12l-4 4 2 2 4-4M16 12l4 4-2 2-4-4"/>',
  rang:'<path d="M8 21V11H4v10M14 21V5h-4v16M20 21v-7h-4v7"/>',
  medaille:'<circle cx="12" cy="14" r="6"/><path d="M8.5 9 6 3h4l2 4 2-4h4l-2.5 6"/><path d="m12 11.5.9 1.8 2 .3-1.4 1.4.3 2L12 16l-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
  blitz:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  sonne:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  freunde:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1"/><path d="M17 4.5a3.5 3.5 0 0 1 0 7M19 14a4.5 4.5 0 0 1 3 4.5V20"/>',
  ton:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  stumm:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  zurueck:'<path d="M15 5l-7 7 7 7"/>', zu:'<path d="M6 6l12 12M18 6 6 18"/>',
  ball:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M16 10l4.5-1.5M14.5 14.5l2.5 4M9.5 14.5 7 18.5M8 10 3.5 8.5"/>',
  stern:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  ziel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  pass:'<path d="M3 17c4-8 10-11 18-11"/><path d="m16 3 5 3-3 5"/><circle cx="5" cy="18" r="2"/>',
  uhr:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', haken:'<path d="m4 12 5 5L20 6"/>',
  kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', diamant:'<path d="M12 21 3 9l3-6h12l3 6z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/>',
  stapel:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', pokal:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  keim:'<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 11C12 8 10 5 4 5c0 3 2.5 6 8 6z"/>'
};
const jwI = (n, c) => `<svg class="jw-i${c ? ' ' + c : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${JW_ICO[n] || ''}</svg>`;
const JW_ABZ_ICO = { erstes_training:'keim', serie_5:'flamme', serie_10:'flamme', serie_25:'flamme', immer_da:'kalender', erstes_tor:'ball', hattrick:'stern', torjaeger:'ziel',
  vorlagen:'pass', dauerbrenner:'uhr', zuverlaessig:'haken', goldstueck:'diamant', sammler:'stapel', aufsteiger:'pokal', talentscout:'freunde' };
const JW_ATTR = [['TRN', 'Training'], ['TOR', 'Tore'], ['VOR', 'Vorlagen'], ['SPL', 'Spiele'], ['SER', 'Rekordserie'], ['SKL', 'Skills']];
const JW_STUFE = ['', 'bronze', 'silber', 'gold'], JW_STUFE_T = ['', 'Bronze', 'Silber', 'Gold'];
const JW_GRUND = [['urlaub', 'Urlaub'], ['krank', 'krank'], ['verletzt', 'verletzt'], ['schule', 'Schule'], ['familie', 'Familie']];
function jwPos(p){ const s = String(p || '').toLowerCase();
  if(/tor(wart|h)|^tw/.test(s)) return 'TW'; if(/abwehr|verteid|iv|av|libero/.test(s)) return 'ABW'; if(/sturm|st\b|angriff|stürm|mittelstürm/.test(s)) return 'ST';
  if(/mittel|zm|dm|om|lm|rm|mf/.test(s)) return 'MF'; return 'SP'; }
function jwDatum(d){ const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '.' + m[2] + '.' : ''; }
function jwHeute(){ const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function jwZaehlen(el, ziel, ms){ if(!el) return; ziel = +ziel || 0; if(jwRM() || ms <= 0){ el.textContent = ziel; return; }
  const t0 = performance.now(); const schritt = now => { const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(ziel * e); if(p < 1) requestAnimationFrame(schritt); }; requestAnimationFrame(schritt); }
function jwSeenKey(s){ return 'sv_jw_seen:' + s; }
function jwSeen(s){ try{ return JSON.parse(localStorage.getItem(jwSeenKey(s)) || 'null'); }catch(e){ return null; } }
function jwSeenSet(w){ try{ localStorage.setItem(jwSeenKey(w.spieler), JSON.stringify({ ovr:w.ovr, level:w.level, tag:jwHeute(), abz:(w.abzeichen || []).filter(a => a.ist >= a.ziel).map(a => a.key), skills:(w.skills || []).map(s => s.key + s.stufe) })); }catch(e){} }

/* ---------- Die Karte ---------- */
const JW_SILH = '<svg class="jw-silh" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 14c9 0 15 7 15 17 0 7-3 12-6 15l1 5c12 3 21 10 25 21l3 14H12l3-14c4-11 13-18 25-21l1-5c-3-3-6-8-6-15 0-10 6-17 15-17z"/></svg>';
function jwKarte(w, opt){ opt = opt || {}; const a = w.attribute || {}, sw = w.saison_werte || {}, form = (w.serie || 0) >= 10;
  const ini = String(w.vorname || w.name || '?').trim().slice(0, 1).toUpperCase();
  return `<div class="jw-karte t-${jwE(w.tier || 'bronze')}${form ? ' t-form' : ''}${opt.klein ? ' klein' : ''}" data-jwkarte role="img" aria-label="Spielerkarte ${jwE(w.name)}, Wert ${jwE(w.ovr)}">
    <div class="jw-k-in"><div class="jw-k-vorn"><span class="jw-k-glanz" aria-hidden="true"></span>
      <div class="jw-k-oben"><div class="jw-k-ovr"><b data-jwovr>${jwE(w.ovr)}</b><span>${jwE(jwPos(w.position))}</span><img src="logo.png" alt="" class="jw-k-wappen"></div>
        <div class="jw-k-bild">${JW_SILH}<span class="jw-k-ini${w.nr ? ' nr' : ''}">${jwE(w.nr || ini)}</span></div></div>
      <div class="jw-k-name">${jwE(w.name)}</div>
      <div class="jw-k-attr">${JW_ATTR.map(([k, l]) => `<div title="${jwE(l)}"><b>${jwE(a[k] ?? 40)}</b><span>${k}</span></div>`).join('')}</div>
      <div class="jw-k-fuss"><span>${jwE((w.mannschaft && w.mannschaft.kurz) || '')}</span><i></i><span>Stufe ${jwE(w.level)}</span>${form ? `<i></i><span class="jw-k-heiss">${jwI('flamme')} In Form</span>` : ''}</div></div>
    <div class="jw-k-hinten"><div class="jw-k-h-kopf">Saison ${jwE(String(w.saison || '').replace(/^(\d\d)(\d\d)$/, '20$1/$2'))}</div>
      <dl>${[['Trainings', sw.trainings + (sw.erfasst ? ' von ' + sw.erfasst : '')], ['Quote', sw.quote != null ? Math.round(sw.quote * 100) + ' %' : 'noch offen'], ['Spiele', sw.spiele], ['Tore', sw.tore], ['Vorlagen', sw.vorlagen],
          ['Serie', (w.serie || 0) + ' (Rekord ' + (w.serie_best || 0) + ')'], ['Skills', (w.skills || []).length], ['XP gesamt', w.xp]].map(([k, v]) => `<div><dt>${jwE(k)}</dt><dd>${jwE(v ?? 0)}</dd></div>`).join('')}</dl>
      <p>Tippen dreht die Karte.</p></div></div></div>`; }
function jwKarteBinden(root){ (root || document).querySelectorAll('[data-jwkarte]').forEach(k => { if(k.__jw) return; k.__jw = 1;
  k.tabIndex = 0; k.setAttribute('role', 'button');
  const drehen = () => { k.classList.toggle('gedreht'); jwTon('wisch'); };
  k.addEventListener('click', drehen); k.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); drehen(); } });
  if(jwRM() || k.classList.contains('klein')) return;
  k.addEventListener('pointermove', e => { const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    k.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg'); k.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); k.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%'); });
  k.addEventListener('pointerleave', () => { k.style.setProperty('--rx', '0deg'); k.style.setProperty('--ry', '0deg'); }); }); }

/* ---------- Daten ---------- */
async function jwLaden(neu){ if(JW.lauf) return JW.lauf; if(JW.d && !neu && Date.now() - JW.am < 60000) return JW.d;
  JW.lauf = (async () => { try{ JW.d = await jwRpc('jugend_karte'); }catch(e){ JW.d = JW.d || { ok:false, grund:'fehler' }; } JW.am = Date.now(); JW.lauf = null; return JW.d; })();
  return JW.lauf; }
async function jwKatalog(){ if(!JW.kat){ try{ JW.kat = await jwRpc('jugend_skill_katalog'); }catch(e){ JW.kat = []; } } return JW.kat || []; }
function jwKind(){ return typeof jkIstKind === 'function' && jkIstKind(); }

/* ---------- Startseite: kleine Karte ---------- */
function jwHome(){ if(!jwKind()) return; const home = document.getElementById('panel-home'); if(!home) return; const w = JW.d;
  let k = document.getElementById('jwHome');
  if(!w || !w.ok){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'jwHome'; k.className = 'card jw-home'; k.setAttribute('aria-label', 'Deine Spielerkarte'); }
  const jk = document.getElementById('jkHome'); if(jk && jk.parentNode === home){ if(k.nextSibling !== jk) home.insertBefore(k, jk); } else if(k.parentNode !== home) home.insertBefore(k, home.firstChild);
  const pr = w.level_bis > w.level_von ? Math.round(100 * (w.xp - w.level_von) / (w.level_bis - w.level_von)) : 0, nb = w.naechste_belohnung;
  k.innerHTML = `<div class="jw-h-l">${jwKarte(w, { klein:true })}</div>
    <div class="jw-h-r"><div class="jw-h-kopf">Deine Karriere</div>
      <div class="jw-h-lvl"><b>Stufe ${jwE(w.level)}</b><span>${jwE(w.xp)} XP</span></div><div class="jw-bar" aria-label="Fortschritt zur nächsten Stufe ${pr} Prozent"><i style="width:${pr}%"></i></div>
      <div class="jw-h-serie${w.serie >= 3 ? ' an' : ''}">${jwI('flamme')}<b>${jwE(w.serie)}</b><span>Trainings in Folge</span></div>
      ${nb ? `<div class="jw-h-ziel">Noch ${jwE(nb.fehlt)} bis: ${jwE(nb.text)}</div>` : ''}
      <button type="button" class="btn jw-h-los" id="jwLos">${jwI('blitz')} Karriere öffnen</button></div>`;
  k.querySelector('#jwLos').onclick = () => { jwTon('tap'); jwHub(); };
  k.querySelector('[data-jwkarte]').onclick = () => { jwTon('tap'); jwHub(); }; }
if(typeof jkKarte === 'function'){ const _jk150 = jkKarte; jkKarte = function(){ const r = _jk150.apply(this, arguments); try{ jwHome(); }catch(e){ console.warn('Spielwelt', e); } return r; }; }
function jwSicht(){ try{ if(HZ_SICHT.jugendkind && !HZ_SICHT.jugendkind.a.includes('jwHome')) HZ_SICHT.jugendkind.a.unshift('jwHome'); }catch(e){} }
jwSicht(); if(typeof jkAnwenden === 'function'){ const _ja150 = jkAnwenden; jkAnwenden = function(){ const r = _ja150.apply(this, arguments); jwSicht(); return r; }; }
if(typeof jkSeite === 'function'){ const _js150 = jkSeite; jkSeite = function(){ const r = _js150.apply(this, arguments);
  try{ const W = document.querySelector('#panel-meinteam .jk-wrap'); if(W && JW.d && JW.d.ok && !W.querySelector('.jw-mt')){ W.insertAdjacentHTML('afterbegin', `<div class="card jw-mt"><div><b>Deine Karriere</b><span>Karte, Ranglisten, Duelle, Abzeichen und Skills</span></div><button type="button" class="btn" data-jwhub>${jwI('blitz')} Öffnen</button></div>`);
    W.querySelector('[data-jwhub]').onclick = () => { jwTon('tap'); jwHub(); }; } }catch(e){} return r; }; }
async function jwStart(){ if(!jwKind()) return; await jwLaden(true); jwHome(); }
if(typeof jkStart === 'function'){ const _st150 = jkStart; jkStart = async function(){ const r = await _st150.apply(this, arguments); try{ await jwStart(); }catch(e){} return r; }; }
try{ setTimeout(() => { if(jwKind()) jwStart(); }, 2600); }catch(e){}

/* ---------- Vollbild: Karriere ---------- */
function jwHub(ziel, arg){
  let H = document.getElementById('jwHub');
  if(!H){ H = document.createElement('div'); H.id = 'jwHub'; H.setAttribute('role', 'dialog'); H.setAttribute('aria-modal', 'true'); H.setAttribute('aria-label', 'Deine Karriere');
    H.innerHTML = `<div class="jw-bg" aria-hidden="true"><i class="jw-strahl a"></i><i class="jw-strahl b"></i><i class="jw-rasen"></i></div>
      <header class="jw-bar0"><button type="button" class="jw-knopf" data-jwzurueck aria-label="Zurück">${jwI('zurueck')}</button><h2 id="jwTitel">Karriere</h2>
        <button type="button" class="jw-knopf" data-jwton aria-label="Töne an oder aus">${jwI(jwTonAn() ? 'ton' : 'stumm')}</button><button type="button" class="jw-knopf" data-jwzu aria-label="Schließen">${jwI('zu')}</button></header>
      <main class="jw-main" id="jwMain"></main>`;
    document.body.appendChild(H);
    H.querySelector('[data-jwzu]').onclick = () => jwHubZu();
    H.querySelector('[data-jwzurueck]').onclick = () => jwZurueck();
    H.querySelector('[data-jwton]').onclick = e => { try{ localStorage.setItem('sv_jw_ton', jwTonAn() ? '0' : '1'); }catch(x){} e.currentTarget.innerHTML = jwI(jwTonAn() ? 'ton' : 'stumm'); jwTon('tap'); };
    H.addEventListener('keydown', e => { if(e.key === 'Escape'){ e.preventDefault(); jwZurueck(); } });
  }
  H.classList.add('offen'); document.documentElement.classList.add('jw-offen');
  if(!JW.hist){ try{ history.pushState({ jw:1 }, ''); JW.hist = true; }catch(e){} }
  JW.stack = []; jwZeige(ziel || 'start', arg, 0);
  setTimeout(() => { try{ H.querySelector('[data-jwzu]').focus({ preventScroll:true }); }catch(e){} }, 50);
}
function jwHubZu(ausHistorie){ const H = document.getElementById('jwHub'); if(!H) return; H.classList.remove('offen'); document.documentElement.classList.remove('jw-offen');
  JW.stack = []; if(JW.hist && !ausHistorie){ JW.hist = false; try{ history.back(); }catch(e){} } JW.hist = false;
  try{ jwHome(); }catch(e){} }
function jwZurueck(){ if(JW.stack.length > 1){ JW.stack.pop(); const z = JW.stack.pop(); jwZeige(z[0], z[1], -1); } else jwHubZu(); }
window.addEventListener('popstate', () => { const H = document.getElementById('jwHub'); if(H && H.classList.contains('offen')){ JW.hist = false; jwHubZu(true); } });
const JW_TITEL = { start:'Karriere', rang:'Ranglisten', duell:'Duell', abz:'Abzeichen', skills:'Skills', pause:'Pause', freunde:'Freunde einladen', karte:'Spielerkarte' };
async function jwZeige(name, arg, richtung){
  const M = document.getElementById('jwMain'); if(!M) return; JW.stack.push([name, arg]);
  document.getElementById('jwTitel').textContent = JW_TITEL[name] || 'Karriere';
  const alt = M.querySelector('.jw-s:not(.raus)'), neu = document.createElement('section'); neu.className = 'jw-s'; neu.innerHTML = '<div class="jw-lade"><i></i><i></i><i></i></div>';
  if(alt){ alt.classList.add('raus', richtung < 0 ? 'nach-r' : 'nach-l'); setTimeout(() => alt.remove(), jwRM() ? 0 : 320); }
  neu.classList.add(richtung < 0 ? 'von-l' : richtung > 0 ? 'von-r' : 'auf'); M.appendChild(neu);
  requestAnimationFrame(() => requestAnimationFrame(() => neu.classList.add('da')));
  if(richtung) jwTon('wisch');
  try{ await ({ start:jwSStart, rang:jwSRang, duell:jwSDuell, abz:jwSAbz, skills:jwSSkills, pause:jwSPause, freunde:jwSFreunde, karte:jwSKarte }[name] || jwSStart)(neu, arg); }
  catch(e){ console.warn('Spielwelt', e); neu.innerHTML = `<div class="jw-panel"><p>Gerade lässt sich nichts laden. Bitte später nochmal.</p></div>`; }
  M.scrollTop = 0;
}
function jwGeh(name, arg){ jwTon('tap'); jwZeige(name, arg, 1); }

/* Start: die Karte, Stufe, Serie, Kacheln */
async function jwSStart(S){
  const w = await jwLaden(true); if(!w || !w.ok){ S.innerHTML = `<div class="jw-panel"><p>${w && w.grund === 'kein_team' ? 'Du stehst gerade in keinem Kader. Sag deinem Trainer Bescheid.' : 'Gerade lässt sich nichts laden. Bitte später nochmal.'}</p></div>`; return; }
  const vor = jwSeen(w.spieler), heute = jwHeute(), pr = w.level_bis > w.level_von ? Math.round(100 * (w.xp - w.level_von) / (w.level_bis - w.level_von)) : 0;
  const neuAbz = (w.abzeichen || []).filter(a => a.ist >= a.ziel && !(vor && (vor.abz || []).includes(a.key)));
  const neuSk = (w.skills || []).filter(s => !(vor && (vor.skills || []).includes(s.key + s.stufe)));
  const aufstieg = vor && (w.level > vor.level || w.ovr > vor.ovr);
  const nb = w.naechste_belohnung, form = (w.form || []);
  S.innerHTML = `<div class="jw-start">
    <div class="jw-buehne">${jwKarte(w)}</div>
    <div class="jw-panel jw-lvl"><div class="jw-lvl-ring" style="--p:${pr}"><b>${jwE(w.level)}</b><span>Stufe</span></div>
      <div class="jw-lvl-r"><div><b data-jwxp>0</b> XP <small>noch ${jwE(Math.max(0, w.level_bis - w.xp))} bis Stufe ${jwE(w.level + 1)}</small></div><div class="jw-bar"><i style="width:${pr}%"></i></div>
        <div class="jw-serie${w.serie >= 3 ? ' an' : ''}">${jwI('flamme')}<b>${jwE(w.serie)}</b><span>Trainings in Folge, Rekord ${jwE(w.serie_best)}</span></div>
        <div class="jw-form" aria-label="Letzte Trainings">${form.map(f => `<i class="f-${jwE(f)}" title="${f === 'da' ? 'da' : f === 'spaet' ? 'zu spät' : f === 'pause' ? 'Pause' : 'gefehlt'}"></i>`).join('')}</div></div></div>
    ${nb ? `<div class="jw-panel jw-ziel">${jwI('pokal')}<div><b>Nächste Belohnung bei ${jwE(nb.serie)} in Folge</b><span>${jwE(nb.text)}. Noch ${jwE(nb.fehlt)} ${nb.fehlt === 1 ? 'Training' : 'Trainings'}.</span></div></div>` : ''}
    <div class="jw-kacheln">
      ${[['rang', 'rang', 'Ranglisten', zgTeamGebunden(svRole()) ? 'Deine Mannschaft' : 'Mannschaft und Jugend'], ['duell', 'duell', 'Duell', 'Fordere einen Mitspieler'], ['abz', 'medaille', 'Abzeichen', (w.abzeichen || []).filter(a => a.ist >= a.ziel).length + ' von ' + (w.abzeichen || []).length],
         ['skills', 'stern', 'Skills', (w.skills || []).length ? (w.skills || []).length + ' freigeschaltet' : 'Vergibt dein Trainer'], ['pause', 'sonne', 'Urlaub oder krank', 'Serie behalten'], ['freunde', 'freunde', 'Freunde einladen', 'Zum Probetraining']]
        .map(([z, i, t, u], n) => `<button type="button" class="jw-kachel" data-jwgeh="${z}" style="--n:${n}">${jwI(i)}<b>${jwE(t)}</b><span>${jwE(u)}</span></button>`).join('')}
    </div></div>`;
  jwKarteBinden(S);
  S.querySelectorAll('[data-jwgeh]').forEach(b => b.onclick = () => jwGeh(b.dataset.jwgeh));
  jwZaehlen(S.querySelector('[data-jwxp]'), w.xp, 900);
  const auftritt = !jwRM() && (!vor || vor.tag !== heute || aufstieg);
  if(auftritt) await jwWalkout(S, w, aufstieg);
  else if(!jwRM()) jwZaehlen(S.querySelector('[data-jwovr]'), w.ovr, 700);
  jwSeenSet(w);
  if(aufstieg && w.level > ((vor && vor.level) || 0)) jwPop('level', 'Stufe ' + w.level + '!', 'Weiter so. Jede Einheit bringt dich nach vorn.');
  for(const a of neuAbz.slice(0, 3)) await jwPop('abz', 'Neues Abzeichen: ' + a.name, a.text, a.key);
  for(const s of neuSk.slice(0, 2)){ const k = (await jwKatalog()).find(x => x.key === s.key); if(k) await jwPop('skill', k.name + ' in ' + JW_STUFE_T[s.stufe], k.text, s); }
}

/* Auftritt wie beim Walkout: Position, Mannschaft, dann die Karte */
function jwWalkout(S, w, aufstieg){ return new Promise(res => {
  const B = S.querySelector('.jw-buehne'); if(!B){ res(); return; }
  const O = document.createElement('div'); O.className = 'jw-walk'; O.setAttribute('aria-hidden', 'true');
  O.innerHTML = `<div class="jw-walk-licht"></div><div class="jw-walk-t" data-s="1">${jwE(jwPos(w.position))}</div><div class="jw-walk-t" data-s="2"><img src="logo.png" alt="">${jwE((w.mannschaft && w.mannschaft.kurz) || '')}</div>
    <div class="jw-walk-t gross" data-s="3">${aufstieg ? 'Aufstieg' : 'Bereit'}</div><button type="button" class="jw-walk-skip">Weiter</button>`;
  document.getElementById('jwHub').appendChild(O); B.classList.add('wartet');
  let fertig = false; const ende = () => { if(fertig) return; fertig = true; O.classList.add('weg'); B.classList.remove('wartet'); B.classList.add('rein'); jwTon('boom'); setTimeout(() => jwTon('glanz'), 260);
    jwZaehlen(S.querySelector('[data-jwovr]'), w.ovr, 900); setTimeout(() => { O.remove(); res(); }, 450); };
  O.querySelector('.jw-walk-skip').onclick = ende; O.addEventListener('click', e => { if(e.target === O) ende(); });
  const zeit = [[60, 1, 'wisch'], [800, 2, 'wisch'], [1550, 3, 'pfiff']];
  zeit.forEach(([t, s, ton]) => setTimeout(() => { if(fertig) return; O.querySelectorAll('.jw-walk-t').forEach(x => x.classList.toggle('an', +x.dataset.s === s)); jwTon(ton); }, t));
  setTimeout(ende, 2400); }); }
function jwPop(art, titel, text, x){ return new Promise(res => { const H = document.getElementById('jwHub'); if(!H){ res(); return; }
  const P = document.createElement('div'); P.className = 'jw-pop'; P.setAttribute('role', 'alertdialog'); P.setAttribute('aria-label', titel);
  const emb = art === 'skill' && typeof vlBadge === 'function' ? vlBadge((JW.kat || []).find(k => k.key === x.key)?.icon || 'bestmarke', JW_STUFE[x.stufe], titel)
    : `<span class="jw-emb an">${jwI(art === 'level' ? 'pokal' : JW_ABZ_ICO[x] || 'medaille')}</span>`;
  P.innerHTML = `<div class="jw-pop-k"><div class="jw-pop-strahl" aria-hidden="true"></div>${emb}<h3>${jwE(titel)}</h3><p>${jwE(text)}</p><button type="button" class="btn">Weiter</button></div>`;
  H.appendChild(P); jwTon(art === 'level' ? 'level' : 'muenze'); requestAnimationFrame(() => P.classList.add('da'));
  const zu = () => { P.classList.remove('da'); setTimeout(() => { P.remove(); res(); }, jwRM() ? 0 : 220); };
  P.querySelector('button').onclick = zu; P.querySelector('button').focus({ preventScroll:true }); }); }

/* Ranglisten */
const JW_WERTE = [['xp', 'XP'], ['tore', 'Tore'], ['vorlagen', 'Vorlagen'], ['serie', 'Serie'], ['training', 'Training'], ['spiele', 'Spiele']];
async function jwSRang(S, arg){ arg = Object.assign({ b:'team', w:'xp' }, JW.rangWahl || {}, arg || {}); const imTeam=zgTeamGebunden(svRole());
  if(imTeam)arg.b='team';
  JW.rangWahl = arg;
  S.innerHTML = `<div class="p696 p696spiel"><div class="p696sp p696sp-seite" data-spiel-tabelle><header class="p696sp-seitenkopf"><div><h1>Tabelle</h1></div></header>${imTeam?'':`<div class="jw-seg" role="tablist">${[['team', 'Mannschaft'], ['jugend', 'Ganze Jugend']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${arg.b === k}" class="${arg.b === k ? 'an' : ''}" data-b="${k}">${l}</button>`).join('')}</div>`}
    <div class="jw-rangwahl"><div class="p696sp-seg3 p696sp-ranks">${JW_WERTE.map(([k, l]) => `<button type="button" class="${arg.w === k ? 'an' : ''}" data-w="${k}" aria-pressed="${arg.w === k}">${l}</button>`).join('')}</div></div><div id="jwRL"><div class="jw-lade"><i></i><i></i><i></i></div></div></div></div>`;
  S.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { jwTon('tap'); jwSRang(S, { b:b.dataset.b, w:arg.w }); });
  S.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { jwTon('tap'); jwSRang(S, { b:arg.b, w:b.dataset.w }); });
  const R=S.querySelector('#jwRL'), uid=window.__SVBC_USER?.id;
  const aktuell=()=>S.contains(R)&&!S.classList.contains('raus')&&uid===window.__SVBC_USER?.id&&!window.__svbcOut;
  const chips=S.querySelector('.jw-rangwahl .p696sp-ranks'), active=chips.querySelector('.an');
  if(active)chips.scrollLeft=active.offsetLeft-chips.offsetLeft-(chips.clientWidth-active.offsetWidth)/2;
  let L; try{ L = await jwRpc('jugend_rangliste', { p_bereich:arg.b, p_wert:arg.w }); }catch(e){ if(aktuell())R.innerHTML = '<div class="jw-panel"><p>Gerade lässt sich nichts laden.</p></div>'; return; }
  const ein = v => arg.w === 'training' ? v + ' %' : arg.w === 'xp' ? v + ' XP' : String(v);
  if(!aktuell())return;
  if(!L.length){ R.innerHTML = '<div class="jw-panel"><p>Noch keine Werte. Sobald dein Trainer Trainings und Spiele einträgt, geht es los.</p></div>'; return; }
  // Die Rangliste erhält ausschließlich freigegebene Jugendwerte. Kein Zugriff auf Seniorenbilder.
  const rows=L.map(x=>({spieler:x.spieler,name:x.name,platz:x.rang,meins:x.ich,wert:x.wert}));
  R.innerHTML=P696Spiel.jugendListe(rows,x=>ein(x.wert))+(arg.w==='training'?'<p class="jw-hinweis">Ab drei erfassten Trainings.</p>':'');
  const sort=R.querySelector('[data-rank-sort]');
  if(sort)sort.onclick=()=>{if(aktuell())P696Spiel.rangSortieren(sort,sort.getAttribute('aria-pressed')!=='true',true)};
  const profil=e=>{
    const ziel=e.target.closest('[data-jws]');
    if(!ziel||!aktuell())return;
    if(e.type==='keydown'){if(!['Enter',' '].includes(e.key))return;e.preventDefault();}
    const x=rows.find(y=>y.spieler===ziel.dataset.jws);
    if(x) x.meins?jwGeh('start'):jwGeh('karte',x.spieler);
  };
  R.onclick=R.onkeydown=profil;
}

/* Karte eines Mitspielers */
async function jwSKarte(S, sid){ const w = await jwRpc('jugend_karte', { p_spieler:sid });
  if(!w || !w.ok){ S.innerHTML = '<div class="jw-panel"><p>Diese Karte gibt es nicht.</p></div>'; return; }
  const erreicht = (w.abzeichen || []).filter(a => a.ist >= a.ziel), kat = await jwKatalog();
  S.innerHTML = `<div class="jw-buehne rein">${jwKarte(w)}</div>
    <div class="jw-panel"><h3>${jwE(w.name)}</h3><p>${jwE((w.mannschaft && w.mannschaft.name) || '')} · Stufe ${jwE(w.level)} · Serie ${jwE(w.serie)}</p>
      ${erreicht.length ? `<div class="jw-mini-abz">${erreicht.map(a => `<span class="jw-emb an" title="${jwE(a.name)}">${jwI(JW_ABZ_ICO[a.key] || 'medaille')}</span>`).join('')}</div>` : ''}
      ${(w.skills || []).length ? `<div class="jw-mini-sk">${w.skills.map(s => { const k = kat.find(x => x.key === s.key); return k ? `<span class="jw-sk-chip s${s.stufe}">${jwE(k.name)}</span>` : ''; }).join('')}</div>` : ''}</div>
    ${w.ich ? '' : `<button type="button" class="btn jw-gross" data-jwduell>${jwI('duell')} Zum Duell fordern</button>`}`;
  jwKarteBinden(S); const d = S.querySelector('[data-jwduell]'); if(d) d.onclick = () => jwGeh('duell', sid); }

/* Duell: Karte gegen Karte */
async function jwSDuell(S, gegner){
  if(!gegner){ let L = []; try{ L = await jwRpc('jugend_rangliste', { p_bereich:'team', p_wert:'xp' }); }catch(e){}
    const andere = L.filter(x => !x.ich);
    S.innerHTML = `<div class="jw-panel"><h3>Wen forderst du heraus?</h3><p>Eure Karten treten Wert gegen Wert an. Wer mehr Duelle gewinnt, holt den Sieg.</p></div>
      ${andere.length ? `<ol class="jw-liste">${andere.map((x, i) => `<li><button type="button" data-jws="${jwE(x.spieler)}" style="--n:${Math.min(i, 12)}"><span class="jw-p-ovr t-${jwE(x.tier)}">${jwE(x.ovr)}</span><b>${jwE(x.name)}</b><small>Stufe ${jwE(x.level)}</small><em>${jwI('duell')}</em></button></li>`).join('')}</ol>`
        : '<div class="jw-panel"><p>In deiner Mannschaft hat noch niemand sonst ein Konto. Lade deine Freunde ein, dann geht es los.</p></div>'}`;
    S.querySelectorAll('[data-jws]').forEach(b => b.onclick = () => jwGeh('duell', b.dataset.jws)); return; }
  const [a, b] = await Promise.all([jwLaden(true), jwRpc('jugend_karte', { p_spieler:gegner })]);
  if(!a || !a.ok || !b || !b.ok){ S.innerHTML = '<div class="jw-panel"><p>Das Duell lässt sich gerade nicht laden.</p></div>'; return; }
  const zeilen = JW_ATTR.map(([k, l]) => [l, +(a.attribute || {})[k] || 0, +(b.attribute || {})[k] || 0]).concat([['Stufe', +a.level, +b.level], ['Serie jetzt', +a.serie, +b.serie]]);
  S.innerHTML = `<div class="jw-duell"><div class="jw-d-k l">${jwKarte(a, { klein:true })}</div><div class="jw-d-vs"><b data-jwsc>0 : 0</b><span>VS</span></div><div class="jw-d-k r">${jwKarte(b, { klein:true })}</div></div>
    <div class="jw-panel jw-d-zeilen">${zeilen.map(([l, x, y], i) => { const m = Math.max(x, y, 1); return `<div class="jw-d-z" data-i="${i}"><span class="jw-d-w${x > y ? ' sieg' : ''}">${jwE(x)}</span><div class="jw-d-bar l"><i style="--w:${Math.round(100 * x / m)}%"></i></div><b>${jwE(l)}</b><div class="jw-d-bar r"><i style="--w:${Math.round(100 * y / m)}%"></i></div><span class="jw-d-w${y > x ? ' sieg' : ''}">${jwE(y)}</span></div>`; }).join('')}</div>
    <div class="jw-d-ende" hidden></div>`;
  let pa = 0, pb = 0; const Z = S.querySelectorAll('.jw-d-z'), sc = S.querySelector('[data-jwsc]'), schritt = jwRM() ? 0 : 380;
  for(let i = 0; i < Z.length; i++){ await new Promise(r => setTimeout(r, schritt)); if(!S.isConnected) return; Z[i].classList.add('an');
    const [, x, y] = zeilen[i]; if(x > y) pa++; else if(y > x) pb++; sc.textContent = pa + ' : ' + pb; if(schritt) jwTon(x === y ? 'tap' : x > y ? 'muenze' : 'knapp'); }
  await new Promise(r => setTimeout(r, schritt)); const E = S.querySelector('.jw-d-ende'); if(!E) return; E.hidden = false;
  E.className = 'jw-d-ende jw-panel ' + (pa > pb ? 'sieg' : pa < pb ? 'nieder' : 'remis');
  E.innerHTML = `<h3>${pa > pb ? 'Sieg ' + pa + ' : ' + pb + '!' : pa < pb ? 'Knapp daneben, ' + pa + ' : ' + pb : 'Unentschieden, ' + pa + ' : ' + pb}</h3><p>${pa >= pb ? 'Stark. Bleib dran, dann wächst dein Vorsprung.' : 'Jedes Training bringt Punkte. Das nächste Duell holst du dir.'}</p>
    <button type="button" class="btn ghost" data-jwnochmal>Anderen Gegner wählen</button>`;
  jwTon(pa > pb ? 'sieg' : pa < pb ? 'knapp' : 'muenze'); E.querySelector('[data-jwnochmal]').onclick = () => jwGeh('duell'); }

/* Abzeichen */
async function jwSAbz(S){ const w = await jwLaden(); const A = (w && w.abzeichen) || [];
  S.innerHTML = `<div class="jw-panel"><h3>${A.filter(a => a.ist >= a.ziel).length} von ${A.length} Abzeichen</h3><p>Abzeichen bleiben für immer auf deiner Karte.</p></div>
    <div class="jw-abz">${A.map((a, i) => { const ok = a.ist >= a.ziel, p = Math.round(100 * Math.min(a.ist, a.ziel) / a.ziel);
      return `<button type="button" class="jw-abz-k${ok ? ' jw-ja' : ''}" style="--p:${p};--n:${Math.min(i, 14)}" data-jwa="${jwE(a.key)}"><span class="jw-emb${ok ? ' an' : ''}">${jwI(JW_ABZ_ICO[a.key] || 'medaille')}</span><b>${jwE(a.name)}</b><small>${ok ? 'geschafft' : jwE(a.ist) + ' von ' + jwE(a.ziel)}</small></button>`; }).join('')}</div>
    <div class="jw-panel jw-abz-info" hidden></div>`;
  S.querySelectorAll('[data-jwa]').forEach(b => b.onclick = () => { const a = A.find(x => x.key === b.dataset.jwa), I = S.querySelector('.jw-abz-info'); jwTon('tap');
    I.hidden = false; I.innerHTML = `<b>${jwE(a.name)}</b><p>${jwE(a.text)}</p>`; I.scrollIntoView({ block:'nearest', behavior:jwRM() ? 'auto' : 'smooth' }); }); }

/* Skills */
async function jwSSkills(S){ const [w, kat] = await Promise.all([jwLaden(), jwKatalog()]); const meine = (w && w.skills) || [];
  const hat = k => meine.find(s => s.key === k.key), V = typeof vlBadge === 'function';
  S.innerHTML = `<div class="jw-panel"><h3>${meine.length ? meine.length + ' Skills freigeschaltet' : 'Noch keine Skills'}</h3><p>Skills vergibt dein Trainer in Bronze, Silber und Gold, wenn er sieht, was du kannst. Später kommen Vorschläge aus den Veo-Videos dazu.</p></div>
    <div class="jw-skills">${kat.map((k, i) => { const s = hat(k); return `<div class="jw-sk${s ? ' jw-ja s' + s.stufe : ''}" style="--n:${Math.min(i, 16)}">${s && V ? vlBadge(k.icon, JW_STUFE[s.stufe], k.name) : `<span class="jw-emb">${jwI('stern')}</span>`}<b>${jwE(k.name)}</b><small>${s ? JW_STUFE_T[s.stufe] : jwE(k.text)}</small></div>`; }).join('')}</div>`; }

/* Pause: Urlaub, krank, Schule */
async function jwSPause(S){ const w = await jwLaden(true); const P = (w && w.pausen) || [], h = jwHeute();
  S.innerHTML = `<div class="jw-panel"><h3>Pause eintragen</h3><p>Bist du im Urlaub, krank oder hast Schule? Trag die Tage ein. Bestätigt dein Trainer die Pause, reißt deine Serie nicht. Rückwirkend geht es zwei Wochen.</p>
      <form class="jw-pform" id="jwPF"><div class="jw-zeile"><label>Von<input type="date" name="von" required value="${h}"></label><label>Bis<input type="date" name="bis" required value="${h}"></label></div>
        <div class="jw-chips" role="radiogroup" aria-label="Grund">${JW_GRUND.map(([k, l], i) => `<label class="jw-radio"><input type="radio" name="grund" value="${k}"${i === 0 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>
        <button class="btn jw-gross" type="submit">${jwI('sonne')} An den Trainer schicken</button></form></div>
    <div class="jw-panel"><h3>Deine Pausen</h3>${P.length ? `<ul class="jw-pausen">${P.map(p => `<li><b>${jwE(jwDatum(p.von))} bis ${jwE(jwDatum(p.bis))}</b><span>${jwE((JW_GRUND.find(g => g[0] === p.grund) || [, p.grund])[1])}</span><em class="jw-st-${jwE(p.status)}">${p.status === 'ok' ? 'bestätigt' : p.status === 'nein' ? 'nicht bestätigt' : 'wartet'}</em>${p.status === 'offen' ? `<button type="button" class="btn sm ghost" data-jwpz="${jwE(p.id)}">Zurückziehen</button>` : ''}</li>`).join('')}</ul>` : '<p>Noch keine Pause eingetragen.</p>'}</div>`;
  S.querySelector('#jwPF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_pause_beantragen', { p_von:f.get('von'), p_bis:f.get('bis'), p_grund:f.get('grund') }); jwTon('muenze'); kToast('Geschickt. Dein Trainer bekommt Bescheid.'); jwSPause(S); }catch(x){ jwFehler(x); } };
  S.querySelectorAll('[data-jwpz]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_pause_zurueck', { p_id:b.dataset.jwpz }); jwSPause(S); }catch(x){ jwFehler(x); } }); }

/* Freunde zum Probetraining einladen */
async function jwSFreunde(S){ const d = await jwRpc('jugend_werbelink');
  const url = (typeof svBasis === 'function' ? svBasis() : location.origin + '/') + 'probetraining.html#c=' + d.code, mn = (d.mannschaft && d.mannschaft.name) || 'unserer Mannschaft';
  const text = 'Komm zum Probetraining der ' + mn + ' beim SV/BSC Mörlenbach. Hier stehen die nächsten Trainings: ' + url;
  S.innerHTML = `<div class="jw-panel jw-freunde">${jwI('freunde', 'gross')}<h3>Bring deine Freunde mit</h3><p>Schick deinen Link an Freunde, die auch Fußball spielen wollen. Sie sehen die nächsten Trainings der ${jwE(mn)} und können einfach vorbeikommen. Kommt jemand über dich zu uns, bekommst du das Abzeichen Talentscout.</p>
      <div class="jw-link"><code>${jwE(url)}</code></div>
      <div class="jw-knoepfe"><button type="button" class="btn" data-jwteilen>${jwI('freunde')} Teilen</button><a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="btn ghost" data-jwkopie>Kopieren</button></div>
      <p class="jw-hinweis">${d.aufrufe ? 'Dein Link wurde ' + jwE(d.aufrufe) + ' Mal geöffnet.' : 'Dein Link wurde noch nicht geöffnet.'} Dein Name steht nicht auf der Seite.</p></div>`;
  S.querySelector('[data-jwteilen]').onclick = async () => { jwTon('tap'); try{ if(navigator.share){ await navigator.share({ title:'Probetraining SV/BSC Mörlenbach', text, url }); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
    try{ await navigator.clipboard.writeText(text); kToast('Kopiert. Jetzt einfügen und schicken.'); }catch(e){ kToast('Bitte den Link oben kopieren.'); } };
  S.querySelector('[data-jwkopie]').onclick = async () => { try{ await navigator.clipboard.writeText(url); kToast('Link kopiert'); }catch(e){ kToast('Bitte den Link oben kopieren.'); } }; }

/* Mitteilungen: Pausen und Skills führen direkt an die richtige Stelle */
if(typeof svzInhalt === 'function'){ const _zi150 = svzInhalt; svzInhalt = async function(m){ const x = await _zi150.apply(this, arguments); const d = (m && m.data) || {};
  if(d.typ === 'jugend_pause' && d.mannschaft && !jwKind()) x.knopf = `<button class="btn" type="button" data-jwtrgo="${jwE(d.mannschaft)}">Zur Spielwelt der Mannschaft</button>`;
  else if(/^jugend_/.test(d.typ || '') && jwKind()) x.knopf = `<button class="btn" type="button" data-jwkigo="${d.typ === 'jugend_skill' ? 'skills' : d.typ === 'jugend_pause' ? 'pause' : 'abz'}">Zur Karriere</button>`;
  return x; }; }
document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-jwtrgo],[data-jwkigo]'); if(!t) return; e.preventDefault(); try{ closeOverlay(); }catch(x){}
  setTimeout(() => { if(t.dataset.jwkigo) jwHub(t.dataset.jwkigo); else if(typeof svtOpen === 'function'){ SVT.view = 'spielwelt'; SVT.team = t.dataset.jwtrgo; SVT.t = 0; goTab('teams'); } }, 60); });

/* =====================================================================
   Trainerteam: Spielwelt und Analyse im Teambereich (svm24)
   ===================================================================== */
try{ ['voll', 'basis', 'mini'].forEach(k => { const V = SVT_V[k]; if(!V) return; if(!V.some(x => x[0] === 'spielwelt')) V.push(['spielwelt', 'Spielwelt']); if(k !== 'mini' && !V.some(x => x[0] === 'analyse')) V.push(['analyse', 'Analyse']); }); }catch(e){}
if(typeof svtBody === 'function'){ const _sb150 = svtBody; svtBody = function(){ const B = document.getElementById('svtB');
  if(B && SVT.view === 'spielwelt' && JW_JUGEND(SVT.team)){ jwTrSpielwelt(B); return; }
  if(B && SVT.view === 'analyse'){ jwTrAnalyse(B); return; }
  if(SVT.view === 'spielwelt') SVT.view = 'kader'; return _sb150.apply(this, arguments); }; }
if(typeof svtRender === 'function'){ const _sr150 = svtRender; svtRender = function(){ const r = _sr150.apply(this, arguments);
  const weg = () => { if(!JW_JUGEND(SVT.team)) document.querySelectorAll('#panel-teams [data-svtv="spielwelt"]').forEach(b => b.remove()); };
  weg(); Promise.resolve(r).then(weg, () => {}); return r; }; }

async function jwTrLaden(m, neu){ if(!neu && JW.tr[m] && Date.now() - JW.tr[m].am < 30000) return JW.tr[m].d;
  const d = await jwRpc('jugend_team_spielwelt', { p_m:m }); JW.tr[m] = { d, am:Date.now() }; return d; }
async function jwTrSpielwelt(B){ const m = SVT.team; B.innerHTML = '<div class="card"><div class="empty">Lade …</div></div>';
  let d; try{ d = await jwTrLaden(m, true); }catch(e){ B.innerHTML = `<div class="card"><div class="empty">Konnte nicht laden: ${jwE(e.message || e)}</div></div>`; return; }
  if(SVT.team !== m || SVT.view !== 'spielwelt') return;
  const K = d.kinder || [], offen = (d.pausen || []).filter(p => p.status === 'offen'), mitApp = K.filter(k => k.konto).length;
  B.innerHTML = `<div class="card jw-tr"><h3 class="trh">${jwI('blitz')} Spielwelt <small>${mitApp} von ${K.length} mit App</small></h3>
      <p class="note">Karten, Serien und Ranglisten rechnen nur mit dem, was ihr unter Termine eintragt: Anwesenheit, Einsatz, Tore, Vorlagen. Eure Einschätzungen bleiben beim Trainerteam und tauchen nirgends für Kinder auf.</p></div>
    ${offen.length ? `<div class="card jw-tr"><h3 class="trh">${jwI('sonne')} Pausen bestätigen <small>${offen.length} offen</small></h3>${offen.map(p => jwTrPause(p, true)).join('')}</div>` : ''}
    <div class="card jw-tr"><h3 class="trh">${jwI('rang')} Spielerinnen und Spieler</h3>
      <div class="svt-tw"><table class="svt-t jw-tt"><thead><tr><th>Name</th><th>App</th><th>Wert</th><th>Serie</th><th>Training</th><th>T/V</th><th>Skills</th></tr></thead><tbody>
      ${K.map(k => `<tr data-jwk="${jwE(k.spieler)}" tabindex="0"><td><b>${jwE(k.vorname)} ${jwE(k.nachname || '')}</b></td><td>${k.konto ? '<span class="jw-ok">ja</span>' : '<span class="jw-nein">nein</span>'}</td>
        <td><span class="jw-p-ovr t-${jwE(k.tier)}">${jwE(k.ovr)}</span> <small>St. ${jwE(k.level)}</small></td><td>${k.serie >= 3 ? jwI('flamme', 'rot') : ''}${jwE(k.serie)}</td>
        <td>${k.saison_werte.quote != null ? Math.round(k.saison_werte.quote * 100) + ' %' : ''}</td><td>${jwE(k.saison_werte.tore)}/${jwE(k.saison_werte.vorlagen)}</td><td>${(k.skills || []).length || ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="note small">Tippen öffnet Skills, Pause und „kam über“.</p></div>
    <div class="card jw-tr"><h3 class="trh">${jwI('pokal')} Belohnungen für Serien</h3><p class="note">Was gibt es bei wie vielen Trainings in Folge? Die Kinder sehen das nächste Ziel auf ihrer Karte. Zum Beispiel: 10, „Kapitänsbinde im nächsten Spiel“.</p>
      <div class="jw-bel">${(d.belohnungen || []).map(b => `<div><b>${jwE(b.serie)} in Folge</b><span>${jwE(b.text)}</span><button type="button" class="btn sm ghost" data-jwbw="${jwE(b.serie)}">Entfernen</button></div>`).join('') || '<p class="note">Noch keine Belohnung.</p>'}</div>
      <form class="jw-belf" id="jwBF"><input name="serie" type="number" min="3" max="100" required placeholder="Serie" aria-label="Trainings in Folge"><input name="text" maxlength="120" required placeholder="Belohnung" aria-label="Belohnung"><button class="btn sm" type="submit">${SVI('plus')} Hinzufügen</button></form></div>
    ${(d.pausen || []).some(p => p.status !== 'offen') ? `<div class="card jw-tr"><h3 class="trh">Letzte Pausen</h3>${(d.pausen || []).filter(p => p.status !== 'offen').slice(0, 12).map(p => jwTrPause(p, false)).join('')}</div>` : ''}`;
  B.querySelectorAll('[data-jwpok]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_pause_entscheiden', { p_id:b.dataset.jwpok, p_ok:b.dataset.ok === '1' }); kToast(b.dataset.ok === '1' ? 'Pause bestätigt' : 'Pause abgelehnt'); jwTrSpielwelt(B); }catch(e){ jwFehler(e); } });
  B.querySelectorAll('[data-jwk]').forEach(r => { const auf = () => jwTrKind(K.find(k => k.spieler === r.dataset.jwk), d, B); r.onclick = auf; r.onkeydown = e => { if(e.key === 'Enter') auf(); }; });
  B.querySelectorAll('[data-jwbw]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_belohnung_setzen', { p_m:m, p_serie:+b.dataset.jwbw, p_text:'' }); jwTrSpielwelt(B); }catch(e){ jwFehler(e); } });
  B.querySelector('#jwBF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_belohnung_setzen', { p_m:m, p_serie:+f.get('serie'), p_text:f.get('text') }); kToast('Belohnung gespeichert'); jwTrSpielwelt(B); }catch(x){ jwFehler(x); } }; }
function jwTrPause(p, knoepfe){ const g = (JW_GRUND.find(x => x[0] === p.grund) || [, p.grund])[1];
  return `<div class="jw-tp"><div><b>${jwE(p.name)}</b><span>${jwE(jwDatum(p.von))} bis ${jwE(jwDatum(p.bis))}, ${jwE(g)}</span></div>${knoepfe ? `<button type="button" class="btn sm" data-jwpok="${jwE(p.id)}" data-ok="1">Bestätigen</button><button type="button" class="btn sm ghost" data-jwpok="${jwE(p.id)}" data-ok="0">Ablehnen</button>` : `<em class="st-${jwE(p.status)}">${p.status === 'ok' ? 'bestätigt' : 'abgelehnt'}</em>`}</div>`; }
function jwTrKind(k, d, B){ if(!k) return; const m = SVT.team, kat = d.katalog || [], stufe = key => ((k.skills || []).find(s => s.key === key) || {}).stufe || 0;
  const andere = (d.kinder || []).filter(x => x.spieler !== k.spieler), h = jwHeute();
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">${jwE(k.vorname)} ${jwE(k.nachname || '')}</h2><div class="msub">Wert ${jwE(k.ovr)}, Stufe ${jwE(k.level)}, Serie ${jwE(k.serie)} (Rekord ${jwE(k.serie_best)})${k.konto ? '' : ', noch ohne App'}</div></div></div>
    <div class="jw-trk">${jwKarte(k, { klein:true })}</div>
    <h4 class="svt-h4">Skills</h4><p class="note small">Nur vergeben, was ihr wirklich gesehen habt. Das Kind bekommt eine Mitteilung, wenn ein Skill neu ist oder steigt.</p>
    <div class="jw-skg">${kat.map(s => `<div class="jw-skz"><div><b>${jwE(s.name)}</b><small>${jwE(s.text)}${s.tw ? ' (Torwart)' : ''}</small></div><div class="svt-seg3 jw-st" data-sk="${jwE(s.key)}">${[0, 1, 2, 3].map(n => `<button type="button" class="${stufe(s.key) === n ? 'on s' + n : ''}" data-n="${n}" aria-label="${n ? JW_STUFE_T[n] : 'keine'}">${n ? JW_STUFE_T[n][0] : '·'}</button>`).join('')}</div></div>`).join('')}</div>
    <h4 class="svt-h4">Pause eintragen</h4><p class="note small">Eine Pause hält die Serie, zum Beispiel bei Verletzung. Gilt sofort.</p>
    <form class="jw-belf" id="jwTP"><input type="date" name="von" value="${h}" required aria-label="Von"><input type="date" name="bis" value="${h}" required aria-label="Bis"><select name="grund" aria-label="Grund">${JW_GRUND.map(([g, l]) => `<option value="${g}">${l}</option>`).join('')}</select><button class="btn sm" type="submit">Eintragen</button></form>
    <h4 class="svt-h4">Kam über</h4><p class="note small">Ist das Kind über eine Freundin oder einen Freund aus unserer Jugend gekommen? Die oder der bekommt das Abzeichen Talentscout.</p>
    <select id="jwWerber" aria-label="Kam über"><option value="">niemanden</option>${andere.map(x => `<option value="${jwE(x.spieler)}">${jwE(x.vorname)} ${jwE(x.nachname || '')}</option>`).join('')}</select>
    <div class="btnrow sbact"><button class="btn ghost" type="button" id="jwTX">Schließen</button></div>`);
  M.querySelector('#jwTX').onclick = () => { closeOverlay(); jwTrSpielwelt(B); };
  M.querySelectorAll('.jw-st [data-n]').forEach(b => b.onclick = async () => { const z = b.parentNode, n = +b.dataset.n;
    try{ await jwRpc('jugend_skill_setzen', { p_spieler:k.spieler, p_m:m, p_skill:z.dataset.sk, p_stufe:n, p_notiz:null });
      z.querySelectorAll('button').forEach(x => x.className = +x.dataset.n === n ? 'on s' + n : ''); k.skills = (k.skills || []).filter(s => s.key !== z.dataset.sk).concat(n ? [{ key:z.dataset.sk, stufe:n }] : []); kToast(n ? 'Skill gespeichert' : 'Skill entfernt'); }catch(e){ jwFehler(e); } });
  M.querySelector('#jwTP').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_pause_setzen', { p_spieler:k.spieler, p_m:m, p_von:f.get('von'), p_bis:f.get('bis'), p_grund:f.get('grund') }); kToast('Pause eingetragen'); }catch(x){ jwFehler(x); } };
  M.querySelector('#jwWerber').onchange = async e => { try{ await jwRpc('jugend_geworben_setzen', { p_neu:k.spieler, p_werber:e.target.value || null, p_m:m }); kToast(e.target.value ? 'Gespeichert. Danke an den Talentscout!' : 'Entfernt'); }catch(x){ jwFehler(x); } }; }

/* Analyse: Form, Teamstärken, Tendenzen, Gegner. Alles aus den eingetragenen Terminen der Saison. */
function jwTrWerte(){ const h = (typeof svtHeute === 'function' ? svtHeute() : jwHeute()), T = SVT.T || [], A = SVT.A || [], K = (SVT.K || []).filter(k => k.status !== 'abgang');
  const spiele = T.filter(t => t.art !== 'training' && !t.abgesagt && t.datum <= h && t.tore_wir != null && t.tore_gegner != null).sort((a, b) => a.datum.localeCompare(b.datum));
  const tr = T.filter(t => t.art === 'training' && !t.abgesagt && t.datum <= h), erf = tr.filter(t => A.some(a => a.termin === t.id));
  const quote = erf.length && K.length ? erf.reduce((s, t) => s + A.filter(a => a.termin === t.id && a.status !== 'weg').length, 0) / (erf.length * K.length) : null;
  const tw = spiele.reduce((s, t) => s + t.tore_wir, 0), tg = spiele.reduce((s, t) => s + t.tore_gegner, 0), n = spiele.length;
  const l5 = spiele.slice(-5), pkt = l5.reduce((s, t) => s + (t.tore_wir > t.tore_gegner ? 3 : t.tore_wir === t.tore_gegner ? 1 : 0), 0);
  const torIds = new Set(T.filter(t => t.art !== 'training').map(t => t.id)), sch = new Set(A.filter(a => torIds.has(a.termin) && (a.tore || 0) > 0).map(a => a.spieler));
  const anw = A.filter(a => erf.some(t => t.id === a.termin)), spaet = anw.length ? anw.filter(a => a.status === 'spaet').length / anw.length : 0;
  const kl = v => Math.max(20, Math.min(99, Math.round(v)));
  return { spiele, n, tw, tg, l5, quote, erf, tr,
    staerken:[['Angriff', n ? kl(35 + 16 * tw / n) : 40], ['Abwehr', n ? kl(95 - 18 * tg / n) : 40], ['Form', l5.length ? kl(30 + 69 * pkt / (3 * l5.length)) : 40],
      ['Training', quote != null ? kl(30 + 69 * quote) : 40], ['Breite', K.length ? kl(30 + 69 * Math.min(1, sch.size / Math.max(3, K.length * .5))) : 40], ['Pünktlich', anw.length ? kl(99 - 150 * spaet) : 40]] }; }
function jwHex(werte){ const c = 110, r = 84, pt = (i, f) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [c + Math.cos(a) * r * f, c + Math.sin(a) * r * f]; };
  const ring = f => werte.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg class="jw-hex" viewBox="0 0 220 220" role="img" aria-label="Teamstärken: ${werte.map(([l, v]) => l + ' ' + v).join(', ')}">
    ${[.25, .5, .75, 1].map(f => `<polygon points="${ring(f)}" class="g"/>`).join('')}${werte.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="g"/>`; }).join('')}
    <polygon class="w" points="${werte.map(([, v], i) => pt(i, v / 99).map(x => x.toFixed(1)).join(',')).join(' ')}"/>
    ${werte.map(([l, v], i) => { const [x, y] = pt(i, 1.24); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"><tspan class="v" x="${x.toFixed(1)}" dy="-6">${v}</tspan><tspan x="${x.toFixed(1)}" dy="13">${jwE(l)}</tspan></text>`; }).join('')}</svg>`; }
function jwTrAnalyse(B){ const m = SVT.team, W = jwTrWerte(), h = jwHeute();
  const monate = {}; W.erf.forEach(t => { const k = t.datum.slice(0, 7); const K = (SVT.K || []).filter(x => x.status !== 'abgang').length || 1; const da = (SVT.A || []).filter(a => a.termin === t.id && a.status !== 'weg').length;
    (monate[k] = monate[k] || []).push(da / K); });
  const mon = Object.entries(monate).sort().slice(-6).map(([k, v]) => [k, v.reduce((s, x) => s + x, 0) / v.length]);
  const tore = {}, vorl = {}; (SVT.A || []).forEach(a => { if(a.tore) tore[a.spieler] = (tore[a.spieler] || 0) + a.tore; if(a.vorlagen) vorl[a.spieler] = (vorl[a.spieler] || 0) + a.vorlagen; });
  const nm = id => { const k = (SVT.K || []).find(x => x.spieler === id); return k ? svtSpieler(k.vereinsspieler) : ''; };
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const gegner = [...new Set((SVT.T || []).filter(t => t.art !== 'training' && t.gegner).sort((a, b) => (a.datum < h) - (b.datum < h) || a.datum.localeCompare(b.datum)).map(t => t.gegner))];
  const naechst = (SVT.T || []).filter(t => t.art !== 'training' && !t.abgesagt && t.datum >= h && t.gegner).sort((a, b) => a.datum.localeCompare(b.datum))[0];
  B.innerHTML = `<div class="card jw-tr"><h3 class="trh">${jwI('blitz')} Form und Stärken <small>${W.n === 1 ? 'ein Spiel' : W.n + ' Spiele'} mit Ergebnis</small></h3>
      <div class="jw-form5">${W.l5.length ? W.l5.map(t => { const r = t.tore_wir > t.tore_gegner ? 's' : t.tore_wir === t.tore_gegner ? 'u' : 'n'; return `<span class="r-${r}" title="${jwE(jwDatum(t.datum))} ${jwE(t.gegner || '')}"><b>${r === 's' ? 'S' : r === 'u' ? 'U' : 'N'}</b><small>${t.tore_wir}:${t.tore_gegner}</small></span>`; }).join('') : '<p class="note">Noch kein Ergebnis eingetragen. Im Spiel unter Termine: Ergebnis mit Plus und Minus.</p>'}</div>
      <div class="jw-hexw">${jwHex(W.staerken)}<div class="jw-hexr"><div><b>${W.n ? (W.tw / W.n).toFixed(1) : '0'}</b><span>Tore je Spiel</span></div><div><b>${W.n ? (W.tg / W.n).toFixed(1) : '0'}</b><span>Gegentore je Spiel</span></div>
        <div><b>${W.quote != null ? Math.round(W.quote * 100) + ' %' : 'offen'}</b><span>Trainingsbeteiligung</span></div><div><b>${W.erf.length}/${W.tr.length}</b><span>Trainings erfasst</span></div></div></div>
      <p class="note small">Teamwerte wie bei FIFA, von 20 bis 99, nur aus euren Einträgen dieser Saison. Pünktlich zählt, wie selten jemand zu spät kommt.</p></div>
    <div class="card jw-tr"><h3 class="trh">${SVI('chart')} Tendenzen</h3>
      <div class="jw-tend"><div><h4 class="svt-h4">Training je Monat</h4>${mon.length ? `<div class="jw-saeulen">${mon.map(([k, v]) => `<div style="--h:${Math.round(v * 100)}%"><i></i><b>${Math.round(v * 100)}</b><span>${['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][+k.slice(5, 7) - 1]}</span></div>`).join('')}</div>` : '<p class="note">Noch keine erfassten Trainings.</p>'}</div>
        <div><h4 class="svt-h4">Letzte Spiele</h4>${W.spiele.length ? `<div class="jw-saeulen tore">${W.spiele.slice(-8).map(t => `<div><i class="w" style="--h:${Math.min(100, t.tore_wir * 12)}%"></i><i class="g" style="--h:${Math.min(100, t.tore_gegner * 12)}%"></i><b>${t.tore_wir}:${t.tore_gegner}</b><span>${jwE(jwDatum(t.datum))}</span></div>`).join('')}</div>` : '<p class="note">Noch keine Ergebnisse.</p>'}</div></div>
      <div class="jw-top"><div><h4 class="svt-h4">Tore</h4>${top(tore).map(([id, n]) => `<div><span>${jwE(nm(id))}</span><b>${n}</b></div>`).join('') || '<p class="note">Noch keine.</p>'}</div>
        <div><h4 class="svt-h4">Vorlagen</h4>${top(vorl).map(([id, n]) => `<div><span>${jwE(nm(id))}</span><b>${n}</b></div>`).join('') || '<p class="note">Noch keine. Im Spiel unter Termine bei „Vorl.“ eintragen.</p>'}</div></div></div>
    <div class="card jw-tr"><h3 class="trh">${SVI('target')} Gegner vorbereiten</h3>
      <div class="jw-gw"><input id="jwG" list="jwGL" placeholder="Gegner" aria-label="Gegner" value="${jwE((naechst && naechst.gegner) || '')}"><datalist id="jwGL">${gegner.map(g => `<option value="${jwE(g)}">`).join('')}</datalist><button class="btn sm" type="button" id="jwGLos">Laden</button></div>
      <div id="jwGB"></div></div>`;
  const laden = async () => { const g = B.querySelector('#jwG').value.trim(), Z = B.querySelector('#jwGB'); if(!g){ Z.innerHTML = ''; return; } Z.innerHTML = '<p class="note">Lade …</p>';
    let d; try{ d = await jwRpc('team_gegner_laden', { p_m:m, p_gegner:g }); }catch(e){ Z.innerHTML = `<p class="note">${jwE(e.message || e)}</p>`; return; }
    const S = d.spiele || [], G = S.filter(s => s.tore_wir != null && s.tore_gegner != null), gew = S.filter(s => s.tore_wir != null && s.tore_wir > s.tore_gegner).length, unent = S.filter(s => s.tore_wir != null && s.tore_wir === s.tore_gegner).length, verl = S.filter(s => s.tore_wir != null && s.tore_wir < s.tore_gegner).length;
    Z.innerHTML = `<div class="jw-gk"><b>${jwE(d.gegner)}</b><span>${G.length ? (G.length === 1 ? 'Eine Begegnung: ' : G.length + ' Begegnungen: ') + gew + (gew === 1 ? ' Sieg, ' : ' Siege, ') + unent + ' Unentschieden, ' + verl + (verl === 1 ? ' Niederlage' : ' Niederlagen') : 'Noch kein Ergebnis gegen diesen Gegner.'}</span></div>
      ${S.length ? `<ul class="jw-gs">${S.slice(0, 8).map(s => `<li><span>${jwE(jwDatum(s.datum))}${String(s.datum).slice(2, 4)} ${s.heim === false ? 'auswärts' : s.heim ? 'zu Hause' : ''}</span><b>${s.tore_wir != null ? s.tore_wir + ':' + s.tore_gegner : 'offen'}</b><small>${(s.torschuetzen || []).map(x => jwE(x.name) + (x.tore > 1 ? ' ' + x.tore : '')).join(', ')}</small></li>`).join('')}</ul>` : ''}
      <form id="jwGF" class="jw-gf"><label>Stärken<textarea name="st" maxlength="600" rows="2" placeholder="Zum Beispiel: schnelle Außen, stark bei Ecken">${jwE(d.staerken || '')}</textarea></label>
        <label>Schwächen<textarea name="sw" maxlength="600" rows="2" placeholder="Zum Beispiel: hoch stehende Abwehr">${jwE(d.schwaechen || '')}</textarea></label>
        <label>Plan und Notizen<textarea name="no" maxlength="2000" rows="3" placeholder="Was wollen wir machen?">${jwE(d.notiz || '')}</textarea></label>
        <div class="btnrow"><button class="btn sm" type="submit">${SVI('check')} Speichern</button>${d.am ? `<small class="note">zuletzt ${jwE(jwDatum(String(d.am).slice(0, 10)))}</small>` : ''}</div></form>`;
    Z.querySelector('#jwGF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
      try{ await jwRpc('team_gegner_setzen', { p_m:m, p_gegner:g, p_notiz:f.get('no'), p_staerken:f.get('st'), p_schwaechen:f.get('sw') }); kToast('Gegner gespeichert'); }catch(x){ jwFehler(x); } }; };
  B.querySelector('#jwGLos').onclick = laden; B.querySelector('#jwG').onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); laden(); } };
  if(naechst) laden(); }

(function(){var s=document.createElement('style');s.textContent="/* 0.99.220 Spielwelt für die Jugend (Präfix jw) */\n:root{--jwN:#0b1633;--jwN2:#13244d;--jwO:#ff8731;--jwO2:#ffb26b;--jwT:#f4f6fb;--jwT2:#b7c2dc;--jwE:cubic-bezier(.2,.8,.2,1)}\n.jw-i{width:20px;height:20px;flex:none;vertical-align:-4px}\n.jw-i.rot{color:var(--jwO);width:15px;height:15px;vertical-align:-2px;margin-right:2px}\n.jw-i.gross{width:46px;height:46px;color:var(--jwO)}\n\n/* ---------- Karte ---------- */\n.jw-karte{--rx:0deg;--ry:0deg;--gx:50%;font-size:16px;width:15em;aspect-ratio:15/21.5;perspective:900px;position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none;flex:none}\n.jw-karte.klein{font-size:11px}\n.jw-k-in{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(var(--rx)) rotateY(calc(var(--ry) + var(--flip,0deg)));transition:transform .5s var(--jwE)}\n.jw-karte:hover .jw-k-in{transition:transform .12s linear}\n.jw-karte.gedreht{--flip:180deg}\n.jw-karte:focus-visible{outline:3px solid var(--jwO);outline-offset:4px;border-radius:1em}\n.jw-k-vorn,.jw-k-hinten{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;clip-path:polygon(12% 0,88% 0,100% 7%,100% 88%,50% 100%,0 88%,0 7%);\n  background:var(--kb);color:var(--kt);display:flex;flex-direction:column;align-items:center;overflow:hidden}\n.jw-k-vorn::after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.08) 0 2px,transparent 2px 9px);mix-blend-mode:overlay;pointer-events:none}\n.jw-k-hinten{transform:rotateY(180deg);justify-content:flex-start;padding:1.7em 1.6em 3.2em}\n.t-bronze{--kb:linear-gradient(160deg,#f3c9a0 0%,#cf9158 30%,#8e5b2c 62%,#e5ad78 100%);--kt:#2c1806}\n.t-silber{--kb:linear-gradient(160deg,#f7f9fb 0%,#c9d0d9 32%,#8f99a7 64%,#e6eaef 100%);--kt:#1a2330}\n.t-gold{--kb:linear-gradient(160deg,#fff1b0 0%,#e8c24a 28%,#b5861a 60%,#f6d873 100%);--kt:#2f2103}\n.jw-karte.t-form .jw-k-vorn{box-shadow:none}\n.jw-karte.t-form::before{content:\"\";position:absolute;inset:-.5em;border-radius:1.2em;background:radial-gradient(60% 50% at 50% 60%,rgba(255,135,49,.55),transparent 70%);filter:blur(10px);animation:jwGlut 2.4s ease-in-out infinite;pointer-events:none}\n@keyframes jwGlut{50%{opacity:.45;transform:scale(.96)}}\n.jw-k-glanz{position:absolute;inset:-20%;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 48%,transparent 60%);transform:translateX(-80%);animation:jwGlanz 5.5s ease-in-out infinite 1.2s;pointer-events:none;z-index:3} /* design-ausnahme: Spielwelt der Jugend: Glanz und gewählte Auswahl */\n.jw-karte:hover .jw-k-glanz{animation:none;transform:translateX(calc(var(--gx) - 50%))}\n@keyframes jwGlanz{0%,62%{transform:translateX(-80%)}80%,100%{transform:translateX(80%)}}\n.jw-k-oben{position:relative;width:100%;height:52%;display:flex}\n.jw-k-ovr{position:absolute;left:1.5em;top:1.6em;display:flex;flex-direction:column;align-items:center;gap:.15em;z-index:2}\n.jw-k-ovr b{font-family:'Anton',var(--disp);font-weight:400;font-size:3.1em;line-height:.9;font-variant-numeric:tabular-nums}\n.jw-k-ovr span{font-family:var(--disp);font-weight:800;font-size:1.15em;letter-spacing:.04em}\n.jw-k-wappen{width:2.2em;height:2.2em;object-fit:contain;margin-top:.25em;filter:drop-shadow(0 .1em .15em rgba(0,0,0,.25))}\n.jw-k-bild{position:absolute;right:.6em;bottom:0;width:66%;height:92%;display:flex;align-items:flex-end;justify-content:center}\n.jw-silh{width:100%;height:100%;fill:currentColor;opacity:.22}\n.jw-k-ini{position:absolute;bottom:14%;font-family:'Anton',var(--disp);font-size:2.6em;line-height:1;opacity:.7}.jw-k-ini.nr{font-size:2.9em;opacity:.6}\n.jw-k-name{position:relative;z-index:2;font-family:'Anton',var(--disp);font-size:1.55em;letter-spacing:.04em;text-transform:uppercase;margin-top:.2em;max-width:90%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:.08em solid currentColor;padding-bottom:.15em}\n.jw-k-attr{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);gap:.25em 1.1em;margin-top:.55em;width:84%}\n.jw-k-attr div{display:flex;align-items:baseline;gap:.3em;justify-content:center}\n.jw-k-attr b{font-family:var(--disp);font-weight:800;font-size:1.3em;font-variant-numeric:tabular-nums}\n.jw-k-attr span{font-family:var(--disp);font-weight:600;font-size:.95em;opacity:.8}\n.jw-k-fuss{position:relative;z-index:2;display:flex;align-items:center;gap:.5em;margin-top:.7em;font-family:var(--disp);font-weight:700;font-size:.95em;opacity:.9}\n.jw-k-fuss i{width:.3em;height:.3em;border-radius:50%;background:currentColor;opacity:.5}\n.jw-k-heiss{color:#b43c00;display:inline-flex;align-items:center;gap:.2em}.jw-k-heiss .jw-i{width:1.1em;height:1.1em;vertical-align:0}\n.jw-k-h-kopf{font-family:'Anton',var(--disp);font-size:1.3em;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.4em}\n.jw-k-hinten dl{margin:0;width:100%;display:grid;gap:.22em;font-size:.92em}\n.jw-k-hinten dl div{display:flex;justify-content:space-between;border-bottom:1px solid rgba(0,0,0,.12);padding-bottom:.25em;font-size:.95em}\n.jw-k-hinten dt{font-weight:600;opacity:.8}.jw-k-hinten dd{margin:0;font-family:var(--disp);font-weight:800;font-variant-numeric:tabular-nums}\n.jw-k-hinten p{font-size:.75em;opacity:.65;margin-top:auto}\n\n/* ---------- Startseite ---------- */\n#jwHome.jw-home{display:flex;gap:16px;align-items:center;background:radial-gradient(120% 120% at 0% 0%,#1d3470 0%,var(--jwN) 60%)!important;color:var(--jwT);border:1px solid rgba(255,135,49,.25)!important;box-shadow:0 14px 34px -18px rgba(11,22,51,.8)!important;overflow:hidden}\n.jw-h-l{flex:none}.jw-h-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.jw-h-kopf{font-family:var(--disp);font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--jwO2)}\n.jw-h-lvl{display:flex;justify-content:space-between;align-items:baseline}.jw-h-lvl b{font-family:'Anton',var(--disp);font-weight:400;font-size:22px}.jw-h-lvl span{font-size:13px;color:var(--jwT2);font-variant-numeric:tabular-nums}\n.jw-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.jw-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--jwO),#ffd27a);transition:width .8s var(--jwE)}\n.jw-h-serie{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--jwT2)}.jw-h-serie b{font-family:'Anton',var(--disp);font-weight:400;font-size:20px;color:var(--jwT)}\n.jw-h-serie.an .jw-i,.jw-serie.an .jw-i{color:var(--jwO);animation:jwFlacker 1.2s ease-in-out infinite}\n@keyframes jwFlacker{50%{transform:scale(1.12) rotate(-4deg)}}\n.jw-h-ziel{font-size:12.5px;color:var(--jwO2)}\n.jw-h-los{margin-top:4px;align-self:flex-start;font-weight:800}\n#jwHome#jwHome .jw-h-los,#jwHub#jwHub .btn:not(.ghost){background:var(--jwO)!important;color:#1b0e02!important;border:0!important;box-shadow:0 10px 24px -12px rgba(255,135,49,.7)!important}\n#jwHub#jwHub .btn.ghost{background:rgba(255,255,255,.08)!important;color:var(--jwT)!important;border:1px solid rgba(255,255,255,.22)!important;box-shadow:none!important}\n.jw-mt{display:flex;align-items:center;justify-content:space-between;gap:12px}.jw-mt div{display:flex;flex-direction:column}.jw-mt span{font-size:13px;color:var(--ink2)}\n\n/* ---------- Vollbild ---------- */\nhtml.jw-offen,html.jw-offen body{overflow:hidden}\n#jwHub{position:fixed;inset:0;z-index:55;display:none;flex-direction:column;color:var(--jwT);background:var(--jwN);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n#jwHub.offen{display:flex;animation:jwAuf .35s var(--jwE)}\n@keyframes jwAuf{from{opacity:0;transform:scale(1.04)}}\n.jw-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(90% 60% at 50% 0%,#24438d 0%,var(--jwN2) 40%,var(--jwN) 75%)}\n.jw-strahl{position:absolute;top:-30%;width:40%;height:120%;background:linear-gradient(180deg,rgba(255,255,255,.14),transparent 70%);filter:blur(18px);transform-origin:top center}\n.jw-strahl.a{left:5%;transform:rotate(18deg);animation:jwStrahl 9s ease-in-out infinite}\n.jw-strahl.b{right:5%;transform:rotate(-18deg);animation:jwStrahl 11s ease-in-out infinite reverse}\n@keyframes jwStrahl{50%{opacity:.5;transform:rotate(8deg)}}\n.jw-rasen{position:absolute;left:-10%;right:-10%;bottom:-8%;height:38%;background:repeating-linear-gradient(90deg,rgba(40,140,70,.22) 0 12%,rgba(30,110,55,.22) 12% 24%);transform:perspective(400px) rotateX(55deg);transform-origin:bottom;mask-image:linear-gradient(transparent,#000 60%);-webkit-mask-image:linear-gradient(transparent,#000 60%)}\n.jw-bar0{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px}\n.jw-bar0 h2{flex:1;margin:0;font-family:'Anton',var(--disp);font-weight:400;font-size:22px;letter-spacing:.04em;text-transform:uppercase}\n.jw-knopf{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:var(--jwT);cursor:pointer}\n.jw-knopf:active{transform:scale(.94)}\n.jw-main{position:relative;z-index:1;flex:1;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}\n.jw-s{position:absolute;left:0;right:0;top:0;min-height:100%;padding:6px 16px 32px;max-width:560px;margin:0 auto;transition:transform .32s var(--jwE),opacity .32s var(--jwE)}\n.jw-s.von-r{transform:translateX(40%);opacity:0}.jw-s.von-l{transform:translateX(-40%);opacity:0}.jw-s.auf{transform:translateY(16px);opacity:0}\n.jw-s.da{transform:none;opacity:1}\n.jw-s.raus{pointer-events:none}.jw-s.raus.nach-l{transform:translateX(-30%);opacity:0}.jw-s.raus.nach-r{transform:translateX(30%);opacity:0}\n.jw-lade{display:flex;justify-content:center;gap:8px;padding:60px 0}.jw-lade i{width:10px;height:10px;border-radius:50%;background:var(--jwO);animation:jwPunkt 1s ease-in-out infinite}\n.jw-lade i:nth-child(2){animation-delay:.15s}.jw-lade i:nth-child(3){animation-delay:.3s}\n@keyframes jwPunkt{50%{transform:translateY(-8px);opacity:.4}}\n.jw-panel{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px 16px;margin:12px 0;backdrop-filter:blur(6px)}\n.jw-panel h3{margin:0 0 4px;font-family:var(--disp);font-weight:800;font-size:18px}.jw-panel p{margin:0;color:var(--jwT2);font-size:14.5px;line-height:1.45}\n.jw-hinweis{font-size:12.5px;color:var(--jwT2);margin:10px 2px 0}\n.jw-buehne{display:flex;justify-content:center;padding:14px 0 6px}\n.jw-buehne .jw-karte{font-size:min(16px,4.1vw)}\n.jw-buehne.wartet .jw-karte{opacity:0;transform:scale(.4) translateY(40px)}\n.jw-buehne.rein .jw-karte{animation:jwRein .7s var(--jwE)}\n@keyframes jwRein{0%{opacity:0;transform:scale(.4) translateY(60px) rotateY(-30deg)}60%{opacity:1;transform:scale(1.08)}100%{transform:none}}\n.jw-lvl{display:flex;gap:14px;align-items:center}\n.jw-lvl-ring{--p:0;flex:none;width:78px;height:78px;border-radius:50%;display:grid;place-content:center;text-align:center;background:radial-gradient(closest-side,var(--jwN) 79%,transparent 80% 100%),conic-gradient(var(--jwO) calc(var(--p)*1%),rgba(255,255,255,.12) 0)}\n.jw-lvl-ring b{font-family:'Anton',var(--disp);font-weight:400;font-size:28px;line-height:1}.jw-lvl-ring span{font-size:11px;color:var(--jwT2);text-transform:uppercase;letter-spacing:.08em}\n.jw-lvl-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.jw-lvl-r small{color:var(--jwT2);font-size:12px;margin-left:4px}.jw-lvl-r b{font-variant-numeric:tabular-nums}\n.jw-serie{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--jwT2)}.jw-serie b{font-family:'Anton',var(--disp);font-weight:400;font-size:22px;color:var(--jwT)}\n.jw-form{display:flex;gap:5px}.jw-form i{width:16px;height:6px;border-radius:3px;background:rgba(255,255,255,.18)}\n.jw-form .f-da{background:#3ddc84}.jw-form .f-spaet{background:#ffd27a}.jw-form .f-pause{background:#7aa8ff}.jw-form .f-weg{background:#ff5d5d}\n.jw-ziel{display:flex;gap:12px;align-items:center;border-color:rgba(255,135,49,.4);background:linear-gradient(90deg,rgba(255,135,49,.16),rgba(255,255,255,.04))}\n.jw-ziel .jw-i{width:30px;height:30px;color:var(--jwO)}.jw-ziel div{display:flex;flex-direction:column;gap:2px}.jw-ziel span{color:var(--jwT2);font-size:13.5px}\n.jw-kacheln{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}\n.jw-kachel{--n:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:96px;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);\n  background:linear-gradient(150deg,rgba(255,255,255,.1),rgba(255,255,255,.03));color:var(--jwT);text-align:left;font:inherit;cursor:pointer;animation:jwKachel .45s var(--jwE) both;animation-delay:calc(var(--n)*55ms + 150ms);transition:transform .15s,border-color .15s}\n.jw-kachel .jw-i{width:26px;height:26px;color:var(--jwO)}.jw-kachel b{font-family:var(--disp);font-weight:800;font-size:16.5px}.jw-kachel span{font-size:12.5px;color:var(--jwT2)}\n.jw-kachel:active{transform:scale(.96)}\n@media (hover:hover){.jw-kachel:hover{border-color:rgba(255,135,49,.6);transform:translateY(-2px)}}\n@keyframes jwKachel{from{opacity:0;transform:translateY(14px) scale(.97)}}\n\n/* Walkout */\n.jw-walk{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:radial-gradient(70% 50% at 50% 45%,#1a2c5c,#030712 80%);transition:opacity .4s}\n.jw-walk.weg{opacity:0;pointer-events:none}\n.jw-walk-licht{position:absolute;left:50%;top:-10%;width:60vmin;height:120%;transform:translateX(-50%);background:linear-gradient(180deg,rgba(255,220,160,.35),transparent 75%);filter:blur(24px);animation:jwLicht 2.4s ease-in-out}\n@keyframes jwLicht{from{opacity:0;width:5vmin}}\n.jw-walk-t{position:absolute;display:flex;align-items:center;gap:14px;font-family:'Anton',var(--disp);font-size:clamp(46px,16vw,96px);letter-spacing:.06em;text-transform:uppercase;color:#fff;opacity:0;transform:scale(1.6);transition:opacity .35s,transform .5s var(--jwE);text-shadow:0 0 30px rgba(255,135,49,.6)}\n.jw-walk-t img{width:1em;height:1em;object-fit:contain}\n.jw-walk-t.gross{color:var(--jwO)}\n.jw-walk-t.an{opacity:1;transform:none}\n.jw-walk-skip{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));right:20px;min-height:44px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.3);color:#fff;font:inherit;font-weight:700;cursor:pointer}\n\n/* Pop für Abzeichen, Skills, Stufen */\n.jw-pop{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:20px;background:rgba(3,7,18,.7);opacity:0;transition:opacity .22s}\n.jw-pop.da{opacity:1}\n.jw-pop-k{position:relative;max-width:320px;text-align:center;padding:26px 20px 20px;border-radius:24px;background:linear-gradient(170deg,#1f3a7a,var(--jwN));border:1px solid rgba(255,135,49,.5);transform:scale(.7);transition:transform .45s cubic-bezier(.3,1.5,.5,1);overflow:hidden}\n.jw-pop.da .jw-pop-k{transform:none}\n.jw-pop-strahl{position:absolute;left:50%;top:70px;width:420px;height:420px;margin:-210px 0 0 -210px;background:repeating-conic-gradient(rgba(255,210,122,.16) 0 10deg,transparent 10deg 20deg);animation:jwDreh 12s linear infinite;pointer-events:none}\n@keyframes jwDreh{to{transform:rotate(360deg)}}\n.jw-pop-k h3{position:relative;margin:14px 0 6px;font-family:var(--disp);font-weight:800;font-size:21px}.jw-pop-k p{position:relative;color:var(--jwT2);margin:0 0 16px}\n.jw-pop-k .btn{position:relative;background:var(--jwO)!important;color:#1b0e02!important;border:0!important;font-weight:800;min-width:140px}\n.jw-pop-k .vl-medaille{position:relative;width:110px;height:110px;margin:0 auto}\n.jw-emb{position:relative;width:76px;height:76px;margin:0 auto;border-radius:50%;display:grid;place-items:center;color:#6b7590;background:radial-gradient(circle at 35% 30%,#3a4560,#1b2238);border:2px solid rgba(255,255,255,.12)}\n.jw-emb .jw-i{width:36px;height:36px}\n.jw-emb.an{color:#3a2400;background:radial-gradient(circle at 35% 30%,#fff3b8,#e8b43a 55%,#a8741a);border-color:#ffe08a;box-shadow:0 0 22px rgba(255,190,80,.45)} /* design-ausnahme: Spielwelt der Jugend: Glanz und gewählte Auswahl */\n\n/* Ranglisten */\n.jw-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08);margin-top:6px}\n.jw-seg button{flex:1;min-height:42px;border:0;border-radius:11px;background:none;color:var(--jwT2);font:inherit;font-weight:700;cursor:pointer}\n.jw-seg button.an{background:var(--jwO);color:#1b0e02}\n.jw-chips{display:flex;gap:6px;overflow-x:auto;padding:10px 0 4px;scrollbar-width:none}.jw-chips::-webkit-scrollbar{display:none}\n.jw-chips button,.jw-radio span{flex:none;min-height:38px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:var(--jwT);font:inherit;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center}\n.jw-chips button.an{background:#fff;color:var(--jwN);border-color:#fff} /* design-ausnahme: Spielwelt der Jugend: Glanz und gewählte Auswahl */\n#jwHub#jwHub .jw-radio span,#jwHub#jwHub .jw-chips button{background:rgba(255,255,255,.05)!important;color:var(--jwT)!important;border-color:rgba(255,255,255,.18)!important;box-shadow:none!important}\n#jwHub#jwHub .jw-radio input:checked + span,#jwHub#jwHub .jw-chips button.an{background:#fff!important;color:var(--jwN)!important;border-color:#fff!important}\n.jw-podest{display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:8px;margin:16px 0 8px}\n.jw-p{--n:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 6px 14px;border-radius:16px 16px 6px 6px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));color:var(--jwT);font:inherit;cursor:pointer;animation:jwPodest .6s var(--jwE) both;animation-delay:calc(var(--n)*120ms)}\n.jw-p.p1{min-height:150px;border-color:rgba(255,210,122,.7);background:linear-gradient(180deg,rgba(255,190,80,.3),rgba(255,255,255,.03))}.jw-p.p2{min-height:126px}.jw-p.p3{min-height:110px}\n.jw-p b{font-size:14px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jw-p small{font-size:11.5px;color:var(--jwT2)}.jw-p em{font-style:normal;font-family:var(--disp);font-weight:800;font-size:17px;font-variant-numeric:tabular-nums}\n.jw-p > i{position:absolute;bottom:-12px;font-style:normal;font-family:'Anton',var(--disp);font-size:22px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--jwN);border:2px solid currentColor}\n.jw-p.p1 > i{color:#ffd27a}.jw-p.p2 > i{color:#d8dee8}.jw-p.p3 > i{color:#e0a774}\n.jw-p.ich,.jw-liste button.ich{outline:2px solid var(--jwO);outline-offset:-2px}\n@keyframes jwPodest{from{opacity:0;transform:translateY(30px)}}\n.jw-p-ovr{display:inline-grid;place-items:center;min-width:34px;height:26px;padding:0 6px;border-radius:8px;background:var(--kb);color:var(--kt);font-family:var(--disp);font-weight:800;font-size:14px}\n.jw-liste{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}\n.jw-liste button{--n:0;width:100%;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:var(--jwT);font:inherit;text-align:left;cursor:pointer;animation:jwKachel .4s var(--jwE) both;animation-delay:calc(var(--n)*35ms + 200ms)}\n.jw-liste .jw-r{width:26px;font-family:var(--disp);font-weight:800;color:var(--jwT2);font-variant-numeric:tabular-nums}\n.jw-liste b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jw-liste small{color:var(--jwT2);font-size:12px}\n.jw-liste em{font-style:normal;font-family:var(--disp);font-weight:800;font-size:16px;font-variant-numeric:tabular-nums;min-width:56px;text-align:right}\n.jw-liste em .jw-i{color:var(--jwO)}\n.jw-gross{width:100%;min-height:52px;margin-top:8px;background:var(--jwO)!important;color:#1b0e02!important;border:0!important;font-weight:800;font-size:16px}\n.jw-mini-abz{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.jw-mini-abz .jw-emb{width:38px;height:38px;margin:0}.jw-mini-abz .jw-i{width:20px;height:20px}\n.jw-mini-sk{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n.jw-sk-chip{padding:4px 10px;border-radius:99px;font-size:12.5px;font-weight:700}\n.jw-sk-chip.s1{background:#c98a52;color:#2c1806}.jw-sk-chip.s2{background:#cfd6df;color:#1a2330}.jw-sk-chip.s3{background:#e8c24a;color:#2f2103}\n\n/* Duell */\n.jw-duell{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin-top:10px}\n.jw-d-k{display:flex;justify-content:center}.jw-d-k .jw-karte{font-size:min(9px,2.4vw)}\n.jw-d-k.l{animation:jwVonL .6s var(--jwE)}.jw-d-k.r{animation:jwVonR .6s var(--jwE)}\n@keyframes jwVonL{from{opacity:0;transform:translateX(-60%) rotate(-8deg)}}@keyframes jwVonR{from{opacity:0;transform:translateX(60%) rotate(8deg)}}\n.jw-d-vs{text-align:center}.jw-d-vs b{display:block;font-family:'Anton',var(--disp);font-weight:400;font-size:26px;font-variant-numeric:tabular-nums}.jw-d-vs span{font-family:'Anton',var(--disp);color:var(--jwO);font-size:20px}\n.jw-d-zeilen{display:flex;flex-direction:column;gap:8px}\n.jw-d-z{display:grid;grid-template-columns:32px 1fr 78px 1fr 32px;align-items:center;gap:6px;opacity:.25;transition:opacity .25s}\n.jw-d-z.an{opacity:1}.jw-d-z > b{text-align:center;font-size:12.5px;color:var(--jwT2);font-weight:600}\n.jw-d-w{font-family:var(--disp);font-weight:800;font-size:16px;text-align:center;font-variant-numeric:tabular-nums}.jw-d-w.sieg{color:#ffd27a}\n.jw-d-bar{height:10px;border-radius:99px;background:rgba(255,255,255,.1);display:flex;overflow:hidden}.jw-d-bar.l{justify-content:flex-end}\n.jw-d-bar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#5b9bff,#9cc3ff);transition:width .5s var(--jwE)}\n.jw-d-bar.r i{background:linear-gradient(90deg,#ff8731,#ffb26b)}\n.jw-d-z.an .jw-d-bar i{width:var(--w)}\n.jw-d-ende{text-align:center;animation:jwRein .5s var(--jwE)}.jw-d-ende.sieg{border-color:rgba(255,210,122,.7);background:linear-gradient(180deg,rgba(255,190,80,.22),rgba(255,255,255,.04))}\n.jw-d-ende h3{font-family:'Anton',var(--disp);font-weight:400;font-size:26px;letter-spacing:.02em}.jw-d-ende .btn{margin-top:12px}\n\n/* Abzeichen und Skills */\n.jw-abz,.jw-skills{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.jw-abz-k,.jw-sk{--n:0;--p:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:16px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);color:var(--jwT);font:inherit;text-align:center;cursor:pointer;animation:jwKachel .4s var(--jwE) both;animation-delay:calc(var(--n)*30ms)}\n.jw-abz-k .jw-emb{width:62px;height:62px}.jw-abz-k:not(.jw-ja) .jw-emb .jw-i{opacity:.55}\n.jw-abz-k:not(.jw-ja) .jw-emb::after{content:\"\";position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(var(--jwO) calc(var(--p)*1%),transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 86%,#000 88%);mask:radial-gradient(closest-side,transparent 86%,#000 88%)}\n.jw-abz-k b,.jw-sk b{font-size:13px;line-height:1.2}.jw-abz-k small,.jw-sk small{font-size:11.5px;color:var(--jwT2);line-height:1.25}\n.jw-sk{cursor:default}.jw-sk .jw-emb{width:62px;height:62px;opacity:.4}.jw-sk .vl-medaille{width:68px;height:68px}\n.jw-sk.jw-ja{border-color:rgba(255,255,255,.2)}.jw-sk.s3{border-color:rgba(255,210,122,.6)}\n\n/* Pause und Freunde */\n.jw-pform{display:flex;flex-direction:column;gap:10px;margin-top:12px}\n.jw-zeile{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.jw-pform label,.jw-gf label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--jwT2)}\n#jwHub#jwHub .jw-pform input[type=date]{min-height:46px;font-size:16px;border-radius:12px!important;border:1px solid rgba(255,255,255,.18)!important;background:rgba(255,255,255,.07)!important;color:var(--jwT)!important;padding:0 10px;color-scheme:dark;box-shadow:none!important}\n.jw-radio input{position:absolute;opacity:0;pointer-events:none}.jw-radio input:checked + span{background:#fff;color:var(--jwN)}.jw-radio input:focus-visible + span{outline:2px solid var(--jwO)} /* design-ausnahme: Spielwelt der Jugend: Glanz und gewählte Auswahl */\n.jw-pausen{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}\n.jw-pausen li{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05)}\n.jw-pausen span{color:var(--jwT2);font-size:13.5px;flex:1}\nem.jw-st-ok,em.jw-st-nein,em.jw-st-offen,em.st-ok,em.st-nein,em.st-offen{font-style:normal;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px}\n#jwHub em.jw-st-ok{background:rgba(61,220,132,.2);color:#3ddc84}#jwHub em.jw-st-nein{background:rgba(255,93,93,.2);color:#ff7d7d}#jwHub em.jw-st-offen{background:rgba(255,210,122,.2);color:#ffd27a}\nem.st-ok{background:rgba(34,197,94,.16);color:var(--green)}em.st-nein{background:rgba(240,82,82,.16);color:var(--red)}\n.jw-freunde{text-align:center}.jw-freunde h3{margin-top:6px}\n.jw-link{margin:14px 0 10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.25);overflow-wrap:anywhere;font-size:12.5px;user-select:all}\n.jw-knoepfe{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.jw-knoepfe .btn{min-height:44px}\n\n/* ---------- Trainerteam ---------- */\n.svt-erg{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 10px;padding:10px;border-radius:14px;background:rgba(148,163,196,.08);font-weight:700}\n.svt-erg b{font-family:'Anton',var(--disp);font-weight:400;font-size:30px;min-width:28px;text-align:center;font-variant-numeric:tabular-nums}.svt-erg i{font-style:normal;font-size:24px;opacity:.6}\n.svt-erg span{font-size:13px;color:var(--ink2);max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.svt-st{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font:inherit;font-size:20px;cursor:pointer}\n.svt-ar input[data-v]{width:64px}\n.jw-tr .note{margin-top:4px}\n.jw-tt tr[data-jwk]{cursor:pointer}.jw-tt td{white-space:nowrap}\n.jw-ok{color:var(--green);font-weight:700}.jw-nein{color:var(--ink3)}\n.jw-tp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line2)}.jw-tp div{flex:1;min-width:180px;display:flex;flex-direction:column}.jw-tp span{font-size:13px;color:var(--ink2)}\n.jw-bel{display:flex;flex-direction:column;gap:6px;margin:10px 0}.jw-bel div{display:flex;align-items:center;gap:10px}.jw-bel span{flex:1;color:var(--ink2)}\n.jw-belf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.jw-belf input[name=serie]{width:90px}.jw-belf input[name=text]{flex:1;min-width:160px}\n.jw-trk{display:flex;justify-content:center;margin:10px 0}\n.jw-skg{display:flex;flex-direction:column;gap:6px}\n.jw-skz{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line2)}.jw-skz div:first-child{flex:1;display:flex;flex-direction:column}.jw-skz small{color:var(--ink2);font-size:12px}\n.jw-st button.on.s1{background:#c98a52;color:#2c1806}.jw-st button.on.s2{background:#cfd6df;color:#1a2330}.jw-st button.on.s3{background:#e8c24a;color:#2f2103}.jw-st button.on.s0{background:rgba(148,163,196,.25);color:var(--ink)}\n.jw-form5{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}\n.jw-form5 span{display:flex;flex-direction:column;align-items:center;justify-content:center;width:48px;height:52px;border-radius:12px;font-family:var(--disp)}\n.jw-form5 b{font-size:20px}.jw-form5 small{font-size:12px;opacity:.85}\n.r-s{background:rgba(34,197,94,.22);color:#4ade80}.r-u{background:rgba(148,163,196,.2);color:var(--ink)}.r-n{background:rgba(240,82,82,.22);color:#f87171}\n.jw-hexw{display:flex;flex-wrap:wrap;align-items:center;gap:12px}\n.jw-hex{width:min(260px,100%);height:auto;overflow:visible}\n.jw-hex .g{fill:none;stroke:var(--line);stroke-width:1}.jw-hex .w{fill:rgba(255,135,49,.28);stroke:#ff8731;stroke-width:2;animation:jwHexAuf .8s var(--jwE)}\n.jw-hex text{font-size:11px;fill:var(--ink2);font-family:var(--disp);font-weight:700}.jw-hex .v{font-size:14px;fill:var(--ink);font-weight:800}\n@keyframes jwHexAuf{from{transform:scale(.2);opacity:0}}.jw-hex .w{transform-origin:110px 110px}\n.jw-hexr{flex:1;min-width:180px;display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.jw-hexr div{padding:10px;border-radius:12px;background:rgba(148,163,196,.08);display:flex;flex-direction:column}.jw-hexr b{font-family:var(--disp);font-size:22px;font-variant-numeric:tabular-nums}.jw-hexr span{font-size:12px;color:var(--ink2)}\n.jw-tend{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}\n.jw-saeulen{display:flex;align-items:flex-end;gap:6px;height:130px;padding-top:6px}\n.jw-saeulen div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;position:relative}\n.jw-saeulen i{display:block;width:70%;height:var(--h);min-height:2px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#ff8731,#c4581a);animation:jwSaeule .7s var(--jwE)}\n.jw-saeulen.tore div{flex-direction:row;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:30px}.jw-saeulen.tore i{width:34%;height:calc(var(--h) * .75)}.jw-saeulen.tore i.g{background:linear-gradient(180deg,#7d879c,#4b5468)}\n.jw-saeulen.tore b,.jw-saeulen.tore span{position:absolute;left:0;right:0;text-align:center}.jw-saeulen.tore b{bottom:14px}.jw-saeulen.tore span{bottom:0}\n.jw-saeulen b{font-size:11px;font-variant-numeric:tabular-nums}.jw-saeulen span{font-size:11px;color:var(--ink2)}\n@keyframes jwSaeule{from{height:0}}\n.jw-top{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}.jw-top div div{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line2);font-size:14px}\n.jw-gw{display:flex;gap:8px;margin:8px 0}.jw-gw input{flex:1;min-width:0}\n.jw-gk{display:flex;flex-direction:column;margin:8px 0}.jw-gk span{font-size:13px;color:var(--ink2)}\n.jw-gs{list-style:none;margin:6px 0 10px;padding:0}.jw-gs li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--line2);font-size:14px}.jw-gs small{flex-basis:100%;color:var(--ink2)}\n.jw-gf{display:flex;flex-direction:column;gap:8px}.jw-gf label{color:var(--ink2)}.jw-gf textarea{font-size:16px}\n\n@media (prefers-reduced-motion:reduce){\n  .jw-k-in,.jw-bar i,.jw-s,.jw-d-bar i{transition:none}\n  .jw-k-glanz,.jw-karte.t-form::before,.jw-strahl,.jw-h-serie.an .jw-i,.jw-serie.an .jw-i,.jw-pop-strahl,.jw-lade i{animation:none}\n  #jwHub.offen,.jw-kachel,.jw-p,.jw-liste button,.jw-abz-k,.jw-sk,.jw-buehne.rein .jw-karte,.jw-d-k.l,.jw-d-k.r,.jw-d-ende,.jw-hex .w,.jw-saeulen i{animation:none}\n  .jw-pop-k{transition:none}\n}\n@media (max-width:380px){.jw-abz,.jw-skills{grid-template-columns:repeat(2,1fr)}.jw-home{flex-direction:column;align-items:stretch}.jw-h-l{display:flex;justify-content:center}}\n#jwHub .jw-bg{background:linear-gradient(180deg,rgba(5,15,28,.26),#081628 36%,#050e1d),url('partner/stadion-original-clubhaus-panorama.jpg') 51% top/auto 34% no-repeat,#081628}\n#jwHub .jw-rasen,#jwHub .jw-bg .jw-strahl{display:none}\n#jwHub .jw-panel{background:#10233b;border-color:#293e57;backdrop-filter:none;border-radius:16px}\n#jwHub .jw-panel h3,#jwHub .jw-kachel b{font:800 22px/1.08 Heim,system-ui;letter-spacing:-.01em;overflow-wrap:anywhere}\n#jwHub .jw-kacheln{grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr))}\n#jwHub .jw-kachel{min-width:0;background:#11243e;border-color:#2a405b;box-shadow:none;border-radius:14px;gap:8px}\n#jwHub .jw-kachel .jw-i{color:#9bc9ff}\n#jwHub .jw-lvl-ring{font-variant-numeric:tabular-nums}\n#jwHub .jw-kachel:focus-visible{outline:3px solid #a2dcff;outline-offset:3px}\n@media(prefers-reduced-motion:reduce){#jwHub *,#jwHub{animation:none!important;transition:none!important}}\n\n\n#jwHub:has(.jw-s.da:not(.raus) .jw-rangwahl){--jwN:#1b2221;--jwT2:#bed0c4;background:var(--jwN)}\n#jwHub .jw-rangwahl .p696sp-ranks{display:flex;overflow-x:auto;scrollbar-width:none;gap:5px;padding:5px}\n#jwHub .jw-rangwahl .p696sp-ranks button{flex:1 0 auto;padding-inline:13px}\n#jwHub #jwRL [data-jws]{cursor:pointer}\n#jwHub #jwRL [data-jws]:focus-visible{outline:2px solid #c5e2bc;outline-offset:-2px}\n";document.head.appendChild(s);})();
function fiAbsageVorlage(vorname,team){
  const anrede=vorname?'Hallo '+vorname+',':'Hallo,';
  const grund=team==='f'
    ? 'Wir haben uns deinen Antrag angesehen. Im Moment können wir ihn aus folgendem Grund noch nicht bestätigen. [Grund ergänzen]'
    : 'Die Mitgliedschaft beim Fit-Inn ist für aktive Spieler unserer ersten und zweiten Mannschaft gedacht. Das haben wir mit dem Studio so vereinbart. Weil du zuletzt nur selten beim Mannschaftstraining dabei warst, können wir deinen Antrag im Moment noch nicht bestätigen.';
  const weiter=team==='f'?'Melde dich gern bei uns, wenn du Fragen dazu hast.':'Wir würden uns freuen, dich wieder öfter auf dem Platz zu sehen. Sobald du wieder regelmäßig mittrainierst, melde dich bei uns. Dann machen wir deine Fit-Inn-Mitgliedschaft gern mit dir klar.';
  return [anrede,'schön, dass du bei uns im Verein bist. Danke für deine Anmeldung beim Fit-Inn.',grund,weiter,'Viele Grüße\nDeine Fußballabteilung des SV/BSC Mörlenbach'].join('\n\n');
}

// 601: Datum, ab dem wieder ein Antrag möglich ist (YYYY-MM-DD). Steht unter der Nachricht der Leitung, nie darin.
function fiWiederAbText(wiederAb){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(wiederAb||''));
  return m?'Einen neuen Antrag kannst du ab dem '+m[3]+'.'+m[2]+'.'+m[1]+' in der App stellen.':'';
}

function fiAbsageBrief(text,wiederAb){
  const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const ab=fiWiederAbText(wiederAb);
  const absatz=text.trim().split(/\n\s*\n/).map(s=>'<p style="margin:0 0 16px">'+e(s).replace(/\r?\n/g,'<br>')+'</p>').join('')
    +(ab?'<p style="margin:8px 0 0;padding:12px 14px;background-color:#eef4fb;border-left:4px solid #2483cd;font-size:15px">'+e(ab)+'</p>':'');
  if(ab)text=text.trim()+'\n\n'+ab;
  const betreff='Dein Antrag auf die Fit-Inn-Mitgliedschaft';
  const html='<table role="presentation" width="100%" bgcolor="#f4f3ef" style="background-color:#f4f3ef;padding:16px 8px;font-family:Arial,sans-serif"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td bgcolor="#102142" style="background-color:#102142;padding:22px 24px;color:white;font-size:15px;font-weight:bold">SV/BSC Mörlenbach · Fußballabteilung</td></tr><tr><td bgcolor="#ffffff" style="background-color:#ffffff;border-top:4px solid #2483cd;padding:24px;color:#192637;font-size:16px;line-height:1.55"><h1 style="font-size:23px;margin:0 0 20px">'+betreff+'</h1>'+absatz+'</td></tr></table></td></tr></table>';
  return {betreff,text,html};
}

/* Entscheidung zum Fit-Inn-Antrag. Dieselbe Briefvorlage läuft auch im Mailversand. */
async function fiAbsageRpc(name,args){
  const {data,error}=await fiSb().rpc(name,args);
  if(error)throw error;
  return data;
}

/* 601: Nach einer Absage vier Wochen Pause. Das Datum kommt vom Server (fitinn_sperre), gesperrt wird dort. */
function fiWiederAb(d){const ab=d&&d.wieder_ab;return /^\d{4}-\d{2}-\d{2}$/.test(ab||'')?ab.slice(8,10)+'.'+ab.slice(5,7)+'.'+ab.slice(0,4):'';}
function fiSperreHtml(d){const ab=fiWiederAb(d);return ab?'<p class="fi-sperre" role="note">Einen neuen Antrag kannst du ab dem <b>'+fiE(ab)+'</b> stellen. Bis dahin zählt dein Training.</p>':'';}
function fiAbsageLesen(d){
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Dein Antrag wurde abgelehnt</h2><p class="fi-brieftext">'+fiE(d.teilnahme.grund||'Bei Fragen melde dich gern bei der Fußballabteilung.')+'</p>'+
    (fiWiederAb(d)?fiSperreHtml(d):d.darf&&d.offen?'<button class="btn ghost" type="button" data-neuantrag>Erneut anmelden</button>':'')+'</div>');
  const neu=M.querySelector('[data-neuantrag]');
  if(neu)neu.onclick=()=>fiAnmelden(true);
}

function fiAbsageSichtbar(el){
  const overlay=el?.closest('#overlay');
  return !!el?.isConnected&&(!overlay||overlay.classList.contains('open'));
}

// Android kann die Tastatur über den Layout-Viewport legen. Der sichtbare Ausschnitt
// gilt nur für dieses Blatt, auch wenn der Nutzer die Vorschau aufklappt.
function fiAbsageBildschirm(box){
  const rahmen=box.closest('#overlay,#gate'), fenster=window.visualViewport;
  if(!rahmen||!fenster)return;
  const blatt=box.querySelector('.fi-absage');
  const messen=()=>{
    rahmen.style.setProperty('--fi-sichtbar',fenster.height+'px');
    rahmen.style.setProperty('--fi-oben',fenster.offsetTop+'px');
  };
  const ende=new MutationObserver(()=>{
    if(blatt.isConnected&&(rahmen.id==='gate'? !rahmen.classList.contains('done'):rahmen.classList.contains('open')))return;
    fenster.removeEventListener('resize',messen);
    fenster.removeEventListener('scroll',messen);
    ende.disconnect();
    if(!rahmen.querySelector('.fi-absage-aktionen')||rahmen.contains(blatt)){
      rahmen.style.removeProperty('--fi-sichtbar');
      rahmen.style.removeProperty('--fi-oben');
    }
  });
  ende.observe(rahmen,{attributes:true,attributeFilter:['class']});
  ende.observe(box.closest('#gcard')||box,{childList:true});
  fenster.addEventListener('resize',messen);
  fenster.addEventListener('scroll',messen);
  messen();
}

/* Vorschau: dasselbe Datum, das die Mail nennt (heute plus 28 Tage, Berlin). */
function fiAbsageAb(jetzt=Date.now()){return new Date(jetzt+28*864e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});}

async function fiAbsageOeffnen(x){
  const M=svModal('<div class="fi-blatt"><h2>Fit-Inn-Antrag</h2><p role="status">Die Anmeldedaten werden geladen …</p></div>');
  const blatt=M.querySelector('.fi-blatt');
  try{
    const post=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});
    if(!fiAbsageSichtbar(blatt))return;
    if(post.status==='abgelehnt')return fiAbsageStand(x,post);
    if(post.status!=='spieler')return fiGegen(x.id);
    const vorname=String(x.angaben?.vorname||'').trim();
    const box=svModal('<div class="fi-blatt fi-form fi-absage"><div class="fi-absage-inhalt"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Antrag ablehnen</h2><p>E-Mail an <strong>'+fiE(x.name)+'</strong><br>'+fiE(post.an||'Es fehlt eine bestätigte E-Mail-Adresse.')+'</p>'+
      (post.team==='f'?'<label>Grund für diesen Antrag<input data-grund maxlength="350" required></label><p class="note small">Der Grund erscheint an der markierten Stelle im Brief.</p>':'')+
      '<label>Deine Nachricht<textarea id="fiAbsageText" rows="12" maxlength="1800"></textarea></label><p class="note small">Passe den Grund an, bevor du die Nachricht abschickst.</p>'+
      '<label><input type="checkbox" data-geprueft> Ich habe den Grund geprüft und die Nachricht für diesen Antrag gelesen.</label><details><summary>E-Mail-Vorschau</summary><div data-brief></div></details></div><p role="alert" data-fehler></p><div class="btnrow fi-absage-aktionen"><button class="btn" type="button" data-senden>Ablehnen und E-Mail senden</button><button class="btn ghost" type="button" data-zurueck>Zurück zum Antrag</button></div></div>');
    fiAbsageBildschirm(box);
    const feld=box.querySelector('textarea'), send=box.querySelector('[data-senden]'), fehler=box.querySelector('[data-fehler]'), back=box.querySelector('[data-zurueck]');
    const grund=box.querySelector('[data-grund]'), gelesen=box.querySelector('[data-geprueft]');
    let sendet=false;
    const brieftext=()=>grund?feld.value.replace('[Grund ergänzen]',()=>grund.value.trim()):feld.value;
    const vorschau=()=>{
      const inhalt=brieftext();
      send.disabled=sendet||!post.an||inhalt.trim().length<12||inhalt.length>1800||inhalt.includes('[Grund ergänzen]')||(grund&&(grund.value.trim().length<12||!inhalt.includes(grund.value.trim())))||!gelesen.checked;
      box.querySelector('[data-brief]').innerHTML=fiAbsageBrief(inhalt,fiAbsageAb()).html;
    };
    feld.value=fiAbsageVorlage(vorname,post.team); feld.oninput=()=>{gelesen.checked=false;vorschau();};if(grund)grund.oninput=feld.oninput;gelesen.onchange=vorschau;vorschau();
    back.onclick=()=>fiGegen(x.id);
    send.onclick=async()=>{
      if(sendet||send.disabled)return;
      sendet=true;send.disabled=true;feld.disabled=true;back.disabled=true;gelesen.disabled=true;
      if(grund)grund.disabled=true;
      fehler.textContent='';
      try{
        const stand=await fiAbsageRpc('fitinn_absage_senden',{p_id:x.id,p_text:brieftext().trim(),p_an:post.an,p_grund:grund?.value.trim()||null});
        FI.am=0;FI.l=null;void fiKarten(true);
        if(fiAbsageSichtbar(send))fiAbsageStand(x,stand);
      }catch(e){fehler.textContent=e.message||'Die Entscheidung konnte nicht bestätigt werden. Bitte prüfe deine Verbindung.';sendet=false;feld.disabled=false;back.disabled=false;gelesen.disabled=false;if(grund)grund.disabled=false;vorschau();}
    };
  }catch(e){
    if(!fiAbsageSichtbar(blatt))return;
    blatt.innerHTML='<h2>Fit-Inn-Antrag</h2><p role="alert">'+fiE(e.message||'Die Anmeldedaten konnten nicht geladen werden.')+'</p><button type="button" class="btn">Erneut versuchen</button>';
    blatt.querySelector('button').onclick=()=>fiAbsageOeffnen(x);
  }
}

function fiAbsageStand(x,p,versuch=0){
  const texte={
    wartet:'Die E-Mail wartet auf den Versand aus dem Vereinspostfach.',
    sendet:'Die E-Mail wird an Microsoft übergeben.',
    angenommen:'Microsoft hat die E-Mail aus dem Vereinspostfach zum Versand angenommen.',
    offen:'Die E-Mail wurde noch nicht verschickt.',
    unklar:'Der Versand ist unklar. Prüfe in Outlook unter „Gesendete Elemente“, ob die Nachricht vorliegt.',
    outlook:'Der Brief ist für den Versand im Vereins-Outlook vorbereitet.',
    vergeben:'Jemand aus der Leitung hat den Versand in Outlook übernommen.',
    adresse:'Die bestätigte Kontoadresse hat sich geändert oder fehlt. Prüfe den Empfänger vor dem Versand.',
    manuell:'Du oder jemand aus der Leitung hat den Versand in Outlook bestätigt.'
  };
  const manuell=p.stand==='outlook', bereit=['offen','wartet'].includes(p.stand);
  const nachversand=bereit&&Date.parse(p.automatisch_bis)>Date.now();
  const hinweis=nachversand?' Die App versucht den Versand bis zu sieben Tage lang erneut.':bereit?' Für den Versand kannst du den Brief in Outlook übernehmen.':'';
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Entscheidung</p><h2>Antrag abgelehnt</h2><p><strong>'+fiE(x.name)+'</strong></p><p role="status">'+fiE(texte[p.stand]||'Diese frühere Absage wurde in der App hinterlegt. Ihr E-Mail-Versand wurde damals nicht erfasst.')+hinweis+'</p>'+
    (p.an?'<p class="note small">Empfänger: '+fiE(p.an)+(p.entscheidung?'<br>Entschieden am '+fiE(new Date(p.entscheidung).toLocaleString('de-DE',{timeZone:'Europe/Berlin'})):'')+'</p>':'')+
    (p.text?'<details><summary>Nachricht ansehen</summary>'+fiAbsageBrief(p.text).html+'</details>':'')+
    (manuell?'<p>Öffne den Brief als Entwurf in Outlook und sende ihn aus dem Vereinspostfach. Bestätige den Versand anschließend hier.</p><div class="btnrow"><button class="btn" data-entwurf>Outlook-Entwurf laden</button><button class="btn ghost" data-kopieren>Für Outlook im Browser kopieren</button></div><p class="note" data-kopie role="status"></p><button class="btn ghost" data-erledigt>Ich habe die E-Mail in Outlook gesendet</button><button class="btn ghost" data-frei>Ungesendeten Entwurf verwerfen und freigeben</button>':'')+
    (p.pruefen?'<p>Suche im Vereinspostfach unter „Gesendete Elemente“ nach dem Betreff und dem Empfänger.</p><div class="btnrow"><button class="btn ghost" data-da>Gesendete E-Mail gefunden</button><button class="btn ghost" data-fehlt>Ausgang geprüft, E-Mail fehlt. In Outlook übernehmen</button></div>':'')+
    (p.stand==='adresse'&&p.an?'<button class="btn ghost" data-adresse>Empfänger '+fiE(p.an)+' bestätigen und in Outlook übernehmen</button>':'')+
    (bereit?'<button class="btn ghost" data-outlook>Selbst über Outlook senden</button>':'')+
    (p.stand&& !['angenommen','manuell'].includes(p.stand)?'<button class="btn ghost" data-stand>Versandstand prüfen</button>':'')+
    '<p role="alert" data-fehler></p><button class="btn ghost" data-liste>Zur Übersicht</button></div>');
  const aktuelleAnsicht=M.querySelector('[data-liste]');
  const wechseln=async(aktion)=>{
    try{
      const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:aktion,p_an:aktion==='adresse'?p.an:null});
      if(fiAbsageSichtbar(aktuelleAnsicht))fiAbsageStand(x,neu);
    }catch(e){if(fiAbsageSichtbar(aktuelleAnsicht))M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Versandstand erneut prüfen.';}
  };
  M.querySelector('[data-liste]').onclick=fiListe;
  const verbinden=(s,fn)=>{const b=M.querySelector(s);if(b)b.onclick=fn;};
  verbinden('[data-da]',()=>wechseln('geprueft_da'));
  verbinden('[data-fehlt]',()=>wechseln('geprueft_fehlt'));
  verbinden('[data-adresse]',()=>wechseln('adresse'));
  verbinden('[data-frei]',()=>wechseln('freigeben'));
  verbinden('[data-stand]',()=>wechseln('lesen'));
  verbinden('[data-outlook]',()=>wechseln('outlook'));
  verbinden('[data-erledigt]',()=>wechseln('gesendet'));
  if(manuell){
    const brief=fiAbsageBrief(p.text);
    const aktuell=async()=>{
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:'outlook'});if(!fiAbsageSichtbar(aktuelleAnsicht))return false;if(neu.an!==p.an||neu.stand!=='outlook'){fiAbsageStand(x,neu);return false;}return true;}
      catch(e){M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Empfänger prüfen.';return false;}
    };
    verbinden('[data-entwurf]',async()=>{
      if(!await aktuell())return;
      const kodieren=s=>btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''));
      const zeilen=kodieren(brief.html).match(/.{1,76}/g).join('\r\n');
      const inhalt=['X-Unsent: 1','From: albert.klee@sv-moerlenbach.de','To: '+p.an.replace(/[\r\n]/g,''),'Subject: =?UTF-8?B?'+kodieren(brief.betreff)+'?=','MIME-Version: 1.0','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',zeilen,''].join('\r\n');
      const url=URL.createObjectURL(new Blob([inhalt],{type:'message/rfc822'}));const a=document.createElement('a');a.href=url;a.download='Fit-Inn-Antwort.eml';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });
    verbinden('[data-kopieren]',async()=>{
      const hilfe=M.querySelector('[data-kopie]');
      try{
        if(!await aktuell())return;
        await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([brief.html],{type:'text/html'}),'text/plain':new Blob([brief.text],{type:'text/plain'})})]);
        hilfe.textContent='Brief kopiert. Öffne in Outlook eine neue E-Mail an '+p.an+' mit dem Betreff „'+brief.betreff+'“ und füge ihn ein.';
      }catch{hilfe.textContent='Dieser Browser kann den formatierten Brief nicht kopieren. Nutze „Outlook-Entwurf laden“.';}
    });
  }
  if(versuch<6&&['wartet','sendet'].includes(p.stand)){
    const knopf=M.querySelector('[data-stand]');
    async function pruefe(){
      if(!knopf.isConnected||M.closest('#overlay')&&!M.closest('#overlay').classList.contains('open'))return;
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});if(knopf.isConnected&&M.contains(knopf)){if(neu.stand!==p.stand||neu.pruefen!==p.pruefen)fiAbsageStand(x,neu);else if(++versuch<6)setTimeout(pruefe,3000);}}catch{}
    }
    setTimeout(pruefe,2400);
  }
}

/* =====================================================================
   Beta 0.99.223 · Kostenlos im Fit-Inn trainieren (299_fitinn_teilnahme.sql)
   Albert, 09.12.2026: „Die Spieler kriegen eine Push-Nachricht, unterschreiben es einmal, dann kriegen wir von allen, die sich anmelden
   wollen, eine Push, wo wir gegenzeichnen können. Dann geht an das Fit-Inn eine E-Mail, wo die es gegenzeichnen können, so wie bei den
   Partnern. Dann werden die Spieler automatisch eingetragen. Das Fit-Inn braucht Name, Anschrift, Geburtsdatum in der E-Mail.
   Es muss dann erst einen Termin zur Ersteinweisung geben. Dafür soll sich der Spieler beim Fit-Inn melden.“
   - Spieler der Ersten und Zweiten: Karte #fiHome auf der Startseite, Anmeldung mit Text, Angaben und Unterschrift (fiAnmelden).
   - Benannte Personen (fitinn_cfg.unterzeichner): Karte #fiLeit, Gegenzeichnen (fiGegen), Übersicht mit Abmelden (fiListe).
   - Adressen: #fitinn (eigene Anmeldung), #fitinn=<id> (Gegenzeichnen). Mitteilungen mit data.typ 'fitinn' bekommen einen Knopf.
   0.99.228 (300): Anmeldung in Schritten (Leistungen, Zusatzpakete mit Bankverbindung, Gruppentermin, Unterschrift), danach Kontakt zum Fit-Inn
   mit fertiger Nachricht, Zusatzpakete jederzeit, Gruppentermin für die benannten Personen (steht oder fällt aus).
   0.99.237 (304): Schritt „Deine Zusagen“ vor der Unterschrift (Daten ans Fit-Inn, regelmäßig trainieren, ohne Zusatzpaket nicht in die Sauna),
   je Punkt eine Erklärung zum Aufklappen. Wer die Sauna abbestellt, sagt vorher zu, den Saunabereich nicht mehr zu nutzen.
   Präfix fi, FI. Text der Vereinbarung nur mit textContent.
   ===================================================================== */
const FI = { d: null, am: 0, l: null };
const fiE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
const fiTag = d => { const m=/^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(String(d||''));return m?m[3]+'.'+m[2]+'.'+m[1]:''; };
const fiSb = () => (typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
function fiJugend(){
 return (typeof SVU!=='undefined'&&!!SVU?.jugend_spieler)||(typeof jkIstKind==='function'&&jkIstKind());
}
const fiDialogKonten=new WeakMap();
function fiDialog(html){
  const modal=svModal(html),blatt=modal.querySelector('.fi-blatt');
  if(blatt)fiDialogKonten.set(blatt,SVU?.id);
  return modal;
}
async function fiLaden(neu){
  const sb=fiSb(),owner=typeof SVU!=='undefined'&&SVU?.id;
  const blatt=document.querySelector('#modal > .fi-blatt');
  if(blatt&&fiDialogKonten.has(blatt)&&(!owner||fiDialogKonten.get(blatt)!==owner||fiJugend())){
    blatt.remove();
    if(document.querySelector('#overlay.open'))closeOverlay();
  }
  if(!owner||FI.owner!==owner||fiJugend()){
    clearTimeout(fiWahlTimer);
    for(const id of ['fiHome','fiLeit'])document.getElementById(id)?.remove();
    FI.fristVon=null;FI.frist=null;
  }
  if(!owner||fiJugend()){
    Object.assign(FI,{owner:null,d:null,p:null,l:null,am:0,job:null});
    return null;
  }
  if(!sb||!owner)return null;
  if(FI.owner!==owner)Object.assign(FI,{owner,d:null,p:null,l:null,am:0});
  if(!neu&&FI.d&&Date.now()-FI.am<60000)return FI.d;
  const job=FI.job={};
  const lauf=(async()=>{
    const valid=()=>FI.job===job&&FI.owner===owner&&SVU?.id===owner&&!fiJugend();
    /* Überholt ein neuerer Abruf desselben Kontos, gilt dessen Ergebnis. Vorher kam hier null zurück
       und fiPlanBlatt meldete „kein Trainingsplan“, obwohl einer da war. */
    const neuer=()=>FI.owner===owner&&SVU?.id===owner&&!fiJugend()&&FI.job!==job&&FI.job?.lauf?FI.job.lauf:null;
    let d=null,p=null;
    try{const r=await sb.rpc('fitinn_stand');if(!r.error)d=r.data}catch{}
    if(!valid())return neuer();
    if(d&&d.teilnahme?.status==='abgelehnt'){try{const r=await sb.rpc('fitinn_sperre');if(!r.error&&r.data)d.wieder_ab=r.data.wieder_ab||null}catch{}
      if(!valid())return neuer();}
    try{const r=await sb.rpc('fitinn_plan');if(!r.error)p=r.data}catch{}
    if(!valid())return neuer();
    Object.assign(FI,{d,p,am:Date.now()});
    return FI.d;
  })();
  job.lauf=lauf;
  return lauf;
}
const FI_STAND = {
  spieler: ['Unterschrieben', 'Jetzt zeichnet die Fußballabteilung gegen. Danach findest du hier Telefon und Mail fürs Fit-Inn.'],
  verein: ['Termin zur Einweisung ausmachen', 'Der Verein hat unterschrieben. Melde dich beim Fit-Inn für deine Einweisung, danach zeichnet das Fit-Inn gegen und es geht los.'],
  aktiv: ['Du bist dabei', 'Alle haben unterschrieben, du kannst trainieren. Denk an dein Handtuch und deine Trinkflasche.'],
  abgelehnt: ['Nicht bestätigt', ''], beendet: ['Teilnahme beendet', ''], zurueck: ['Zurückgezogen', '']
};
const fiTerminAn = d => !!(d && d.termin && d.termin.status !== 'abgesagt');
const fiBenannt={einweisung:'Einweisung mit Trainingsplan',athletik:'Athletikkurs mit Niklas'};
const FI_SLOT={'18':'ab 18 Uhr','19':'ab 19 Uhr','20':'ab 20 Uhr','selbst':'Selbst Termin ausmachen'};
/* Mitteilungen sind Pflicht für Anmeldung und Termine (Albert, 14.12.2026). In automatischen Tests nur mit FI_PUSH_TEST. */
const fiPushPflicht=()=>!navigator.webdriver||!!window.FI_PUSH_TEST;
async function fiPushStand(){
  if(!fiPushPflicht())return 'on';
  if(window.FI_PUSH_TEST)return window.FI_PUSH_TEST==='an'?'on':window.FI_PUSH_TEST==='aus'?'off':window.FI_PUSH_TEST;
  let timer;
  try{
    return await Promise.race([svPushState(),new Promise(resolve=>{timer=setTimeout(()=>resolve('unknown'),12000)})]);
  }catch{return 'unknown'}finally{clearTimeout(timer)}
}
async function fiPushSchritt(box,fertig){
  const owner=typeof SVU!=='undefined'&&SVU?.id;
  const marker=document.createElement('p');
  marker.className='note';marker.textContent='Mitteilungen werden geprüft …';
  box.replaceChildren(marker);
  const aktuell=el=>box.isConnected&&box.contains(el)&&owner===SVU?.id&&!fiJugend();
  const hinweise={
    off:['Mitteilungen erlauben','Über Mitteilungen erfährst du von Kursen und deiner Freischaltung. Ohne sie geht es nicht weiter.'],
    denied:['Mitteilungen gesperrt','Erlaube Mitteilungen in den Einstellungen für diese App oder Website. Prüfe danach hier erneut.'],
    'ios-install':['Vom Home-Bildschirm öffnen','Füge die App über „Teilen“ zum Home-Bildschirm hinzu und öffne sie von dort.'],
    unsupported:['Mitteilungen nicht verfügbar','Öffne die SVBSC-App auf einem Gerät, das Mitteilungen unterstützt.'],
    unknown:['Prüfung nicht möglich','Prüfe deine Verbindung und versuche es noch einmal.']
  };
  function zeigen(status,erneut=false){
    if(status==='on'){fertig();return}
    const [titel,text]=hinweise[status]||hinweise.unknown;
    box.innerHTML='<div class="fi-push" data-fi-push><b>'+titel+'</b><p>'+text+'</p><button type="button" class="btn" data-fi-push-an>'+
      (status==='off'?'Mitteilungen erlauben':'Erneut prüfen')+'</button><p class="fi-msg" data-fi-push-msg role="status" aria-live="polite"></p></div>';
    const b=box.querySelector('button'),m=box.querySelector('[data-fi-push-msg]');
    if(erneut&&status==='off')m.textContent='Die Mitteilungen sind noch nicht an.';
    b.onclick=async()=>{
      if(!aktuell(b)||b.disabled)return;
      b.disabled=true;m.textContent='Einen Moment …';
      if(status==='off'&&!window.FI_PUSH_TEST&&typeof svPushOn==='function'){
        let timer;
        try{await Promise.race([svPushOn(true),new Promise(resolve=>{timer=setTimeout(resolve,20000)})]);}
        catch{}finally{clearTimeout(timer)}
      }
      if(!aktuell(b))return;
      const neu=await fiPushStand();
      if(aktuell(b))zeigen(neu,true);
    };
  }
  const stand=await fiPushStand();
  if(aktuell(marker))zeigen(stand);
}
const fiSlotText=k=>({interesse:'Interesse',nein:'Diesmal nicht'}[k]||FI_SLOT[k]);
const fiTerminZeit=iso=>new Date(iso).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const fiVersand=d=>d.versand_ok?'Deine Anmeldedaten wurden an das Fit-Inn geschickt.':'Der Versand deiner Anmeldedaten an das Fit-Inn ist noch offen.';
function fiOffeneAntworten(wahl){
  return Object.values(wahl || {}).filter(e => e && ('fehlt' in e ? e.fehlt : e.offen && e.dabei == null)).length;
}
function fiKalender(e,jetzt=Date.now()){
 const start=Date.parse(e?.beginn);
 if(!e?.offen||e.status==='abgesagt'||e.stand!=='platz'||e.dabei!==true||!e.verstanden||!(start>jetzt))return null;
 const zeit=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const stamp=zeit(start),minuten=start-jetzt>3600000?60:start-jetzt>900000?15:0,alarm=minuten>0;
 const titel='Athletiktraining im Fit-Inn',ort='Fit-Inn, Schmittgasse 13, 69509 Mörlenbach';
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SVBSC//Fit-Inn//DE','BEGIN:VEVENT',
 'UID:athletik-'+stamp+'@sv-moerlenbach.de','DTSTAMP:'+zeit(jetzt),'DTSTART:'+stamp,
 'CLASS:PRIVATE','SUMMARY:'+titel,'LOCATION:'+ort.replaceAll(',', '\\,'),...(alarm?['BEGIN:VALARM','ACTION:DISPLAY',minuten===60?'TRIGGER:-PT1H':'TRIGGER:-PT15M',minuten===60?'DESCRIPTION:Athletiktraining in einer Stunde':'DESCRIPTION:Athletiktraining in 15 Minuten','END:VALARM']:[]),
 'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:titel,location:ort,dates:stamp+'/'+stamp});
 return {ics,google,alarm,minuten};
}
function fiAppleKalender(){
 const cap=globalThis.Capacitor;
 return cap?.getPlatform?.()==='ios'&&cap.isPluginAvailable?.('SVFitCalendar')?cap.Plugins?.SVFitCalendar:null;
}
function fiKalenderLinks(e){
 const k=fiKalender(e);if(!k)return '';
 if(fiAppleKalender()?.openCourse)return '<div class="fi-kalender"><button type="button" class="btn" data-fi-apple>In Apple Kalender öffnen</button><small role="status">Dauer vorgeschlagen · 60 Min.</small><details><summary>Weitere Kalender</summary><div class="btnrow"><button type="button" class="btn ghost" data-fi-ics>Kalenderdatei</button><a class="btn ghost" rel="noopener noreferrer" target="_blank" href="'+fiE(k.google)+'">Google Kalender</a></div></details></div>';
 const zeit=k.minuten===60?'1 Stunde':'15 Minuten';
 return '<div class="fi-kalender"><b>In Kalender eintragen</b><div class="btnrow"><button type="button" class="btn" data-fi-ics>Kalenderdatei</button><a class="btn ghost" rel="noopener noreferrer" target="_blank" href="'+fiE(k.google)+'">Google Kalender</a></div><small>'+(k.alarm?'Die Datei erinnert '+zeit+' vorher. Bei Google bitte „'+zeit+' vorher“ auswählen.':'Noch höchstens 15 Minuten. Die Datei enthält keinen Alarm.')+' Änderungen bitte selbst im Kalender anpassen.</small></div>';
}
const fiZeitAnzeige=e=>e.interesse?new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})+' · Uhrzeit folgt':fiTerminZeit(e.beginn)+' Uhr';
function fiAntwortText(e,art){
  if(!e)return 'Antwort offen';
  if(e.status==='abgesagt')return 'Termin abgesagt';
  if(art==='einweisung'&&e.einzelzeit&&e.dabei===false)return 'Diesmal nicht dabei.';
  if(art==='einweisung'&&e.interesse)return e.dabei===true?'Interesse vorgemerkt.':e.dabei===false?'Diesmal nicht dabei.':'Antwort offen';
  if(art==='einweisung'&&e.slot==='nein')return 'Diesmal nicht dabei.';
  if(art==='einweisung'&&['18','19','20'].includes(e.slot)&&e.stand!=='warteliste')return 'Du kommst '+FI_SLOT[e.slot]+'.';
  if(art==='einweisung'&&e.slot==='selbst')return 'Du machst selbst einen Termin aus.';
  if(art==='athletik'&&e.dabei&&!e.verstanden&&e.stand!=='warteliste')return 'Bitte bestätige die Uhrzeit.';
  if(e.stand==='platz')return 'Du hast einen Platz.';
  if(e.stand==='warteliste'){
    const platz=e.rang-e.plaetze;
    return Number.isInteger(e.rang)&&Number.isInteger(e.plaetze)&&e.plaetze>=0&&platz>0?'Warteliste · Platz '+platz:'Warteliste';
  }
  if(e.stand==='nein')return art==='einweisung'?'Einzeltermin vereinbaren':'Abgesagt';
  return e.offen?'Antwort offen':'Anmeldung geschlossen';
}
function fiTerminstandLeitung(x){
  if(!['spieler','verein','aktiv'].includes(x.status))return '';
  const zeilen=Object.entries(fiBenannt).map(([art,name])=>{
    const e=x.terminwahl?.[art];
    if(!e)return '';
    let antwort=fiAntwortText(e,art);
    if(e.status!=='abgesagt'){
      if(art==='einweisung'&&e.slot)antwort=fiSlotText(e.slot)+(e.stand==='warteliste'?' (Warteliste)':'');
      else if(art==='athletik'&&e.dabei&&!e.verstanden)antwort='Zugesagt, Uhrzeit noch nicht bestätigt';
      else if(e.stand==='platz')antwort='Verbindlich zugesagt';
      else if(e.stand==='nein')antwort=art==='einweisung'?'Einzeltermin gewählt':'Teilnahme abgesagt';
      else if(e.stand==='offen')antwort='Keine Rückmeldung';
    }
    return '<div><dt>'+fiE(name)+'<br><small>'+fiE(fiZeitAnzeige(e))+'</small></dt><dd>'+fiE(antwort)+'</dd></div>';
  }).join('');
  return zeilen?'<section aria-label="Terminantworten"><h3>Terminantworten</h3><dl class="fi-dl">'+zeilen+'</dl></section>':'';
}
const fiWahlGesehen=new Set();
let fiWahlTimer;
function fiEingewiesen(t){return !!t?.einweisung_am||t?.status==='aktiv';}
function fiTeilnahmeStand(t){
  return t?.status==='verein'&&fiEingewiesen(t)
    ? ['Einweisung erledigt','Die Bestätigung vom Fit-Inn steht noch aus.']
    : FI_STAND[t?.status];
}
function fiEigeneTermine(t,w){
  if(!w)return w;
  const termine={...w};
  if(fiEingewiesen(t))delete termine.einweisung;
  for(const art of ['einweisung','athletik']){
    const e=termine[art];
    if(!e){delete termine[art];continue}
    // Eine Absage hat Vorrang vor früheren Angaben zur Teilnahme und freien Plätzen.
    if(e.status==='abgesagt')termine[art]={...e,offen:false,fehlt:false,dabei:null,slot:null,rang:null,verstanden:false,stand:'abgesagt'};
    else if(!e.offen&&e.fehlt)termine[art]={...e,fehlt:false};
  }
  return termine;
}
function fiUmfrage(d,kopf){
  if(document.querySelector('.i1-blatt.auf')&&typeof i1Zu==='function')i1Zu();
  const st=d.teilnahme?.status, mit=(d.mitbringen||[]).length?d.mitbringen.join(' und '):'Handtuch und Trinkflasche';
  const titel=kopf||(fiEingewiesen(d.teilnahme)?'Dein Athletikkurs':st==='spieler'?'Wähle deine Termine':'Dein Verein hat zugestimmt.');
  const vorab=fiEingewiesen(d.teilnahme)?'Bist du beim Athletiktraining dabei?':st==='spieler'?'Der Verein zeichnet deine Anmeldung noch gegen. Deine Termine wählst du schon jetzt.':fiVersand(d);
  const M=fiDialog('<div class="fi-blatt" data-fi-wahl><p class="fi-auge">Fit-Inn</p><h2>'+fiE(titel)+'</h2><p data-fi-vorab>'+fiE(vorab)+'</p><div data-fi-pushbox></div><div data-fi-antworten></div>'+
    '<p class="fi-mit"><b>Mitbringen</b><span>'+fiE(mit)+'. Getränke im Fit-Inn sind für dich kostenlos.</span></p>'+
    '<p data-fi-fehlt></p><p role="status" aria-live="polite" data-fi-feedback></p><button class="btn ghost" type="button" data-fi-schluss>Schließen</button></div>');
  const box=M.querySelector('[data-fi-antworten]'), feedback=M.querySelector('[data-fi-feedback]'), pbox=M.querySelector('[data-fi-pushbox]');
  const dialog=box.closest('[data-fi-wahl]'),owner=typeof SVU!=='undefined'&&SVU?.id;
  let veraltet=false;
  const kontoPasst=()=>!!owner&&!window.__svbcOut&&owner===SVU?.id&&!fiJugend()&&
    [window.__SVBC_USER,window.SVBC?.user,window.SVBC?.profile].every(x=>!x?.id||x.id===owner);
  const aktuell=()=>!veraltet&&dialog.isConnected&&!!dialog.closest('#overlay.open')&&kontoPasst();
  // Auch ohne weiteren Klick dürfen alte Termine und Kalenderlinks nicht stehen bleiben.
  let beiNetz=null;
  function netzAus(){
    if(beiNetz){
      window.removeEventListener('online',beiNetz);
      document.removeEventListener('visibilitychange',beiNetz);
    }
    beiNetz=null;
  }
  let anfrage;
  const guard=setInterval(()=>{
    if(dialog.isConnected&&kontoPasst()&&dialog.closest('#overlay.open'))return;
    clearInterval(guard);netzAus();
    veraltet=true;
    if(!kontoPasst())anfrage?.abort();
    if(!dialog.isConnected)return;
    const overlay=dialog.closest('#overlay.open');
    dialog.remove();
    if(overlay&&!M.querySelector(':scope > :not(#svClose)'))closeOverlay();
  },250);
  // Auch native Linkaktionen abfangen, bevor der Browser einen Kalender öffnet.
  const pruefeKonto=ev=>{
    if(aktuell()||ev.target.closest('[data-fi-schluss]'))return;
    ev.preventDefault();ev.stopImmediatePropagation();
    box.replaceChildren();pbox.replaceChildren();
    feedback.textContent='Bitte öffne den Termin mit deinem aktuellen Konto erneut.';
  };
  for(const name of ['click','auxclick','contextmenu'])dialog.addEventListener(name,pruefeKonto,true);
  let teilnahme=d.teilnahme;
  let daten=fiEigeneTermine(teilnahme,d.terminwahl)||{}, pushAn=!fiPushPflicht();
  function zeichnen(fokus){
    if(!aktuell())return;
    if(!pushAn){ box.innerHTML=''; M.querySelector('[data-fi-fehlt]').textContent=''; return; }
    const kurs=daten.athletik;
    const keinTermin=Object.values(daten).every(e=>!e?.offen);
    M.querySelector('.fi-mit').hidden=keinTermin;
    M.querySelector('[data-fi-vorab]').hidden=keinTermin||!!(fiEingewiesen(teilnahme)&&kurs&&(!kurs.offen||kurs.dabei===false||kurs.verstanden&&kurs.dabei));
    box.innerHTML=Object.entries(fiBenannt).sort(([a],[b])=>Number(!!daten[b]?.offen)-Number(!!daten[a]?.offen)).map(([art,name])=>{
      const e=daten[art];if(!e)return '';
      if(!e.offen)return '<details class="fi-vergangen"><summary>'+fiE(name)+' · '+(e.status==='abgesagt'?'abgesagt':'geschlossen')+'</summary><p>'+fiE(fiZeitAnzeige(e))+' · '+fiE(fiAntwortText(e,art))+'</p></details>';
      const zu='';
      if(art==='einweisung'){
        if(e.interesse||e.einzelzeit){
          const tag=new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long',day:'numeric',month:'long'});
          return '<fieldset class="fi-termin"><legend>'+name+'</legend><span>'+fiE(tag)+(e.einzelzeit?' · ab 18 Uhr</span><small>Bist du dabei?</small>':' · Uhrzeit folgt</span><small>Hast du Interesse?</small>')+'<div class="btnrow">'+
            [true,false].map(ja=>'<button type="button" class="btn '+(e.dabei===ja?'fi-an':'ghost')+'" data-fi-slot="'+(ja?(e.einzelzeit?'18':'interesse'):'nein')+'" aria-pressed="'+(e.dabei===ja)+'">'+(ja?'Ja, gerne':'Diesmal nicht')+'</button>').join('')+'</div></fieldset>';
        }
        const knoepfe=Object.entries(FI_SLOT).map(([k,txt])=>{const an=e.slot===k;
          return '<button type="button" class="btn '+(an?'':'ghost')+'" data-fi-slot="'+k+'" aria-pressed="'+an+'"'+zu+'>'+fiE(txt)+'</button>';}).join('');
        return '<fieldset class="fi-termin"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' bis 21 Uhr · die Trainer machen mit dir deinen Trainingsplan</span>'+
          '<small><b>Nur mit Einweisung wirst du im Fit-Inn freigeschaltet.</b> Wann kommst du?</small><small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow fi-slots">'+knoepfe+'</div></fieldset>';
      }
      const ja=e.dabei===true, nein=e.dabei===false, offenVerst=ja&&!e.verstanden;
      const wartet=ja&&e.stand==='warteliste';
      return '<fieldset class="fi-termin'+(offenVerst?' fi-achtung':'')+'" data-fi-kurs="'+(wartet?'warteliste':ja?'platz':nein?'nein':'offen')+'"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' Uhr</span>'+
        (offenVerst?(wartet?'<small>'+fiE(fiAntwortText(e,art))+'</small>':'')+'<small><b>Der Kurs ist am '+fiE(new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'})+' um '+new Date(e.beginn).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}))+' Uhr.</b> Bitte bestätige, dass du das so verstanden hast.</small><div class="btnrow"><button type="button" class="btn" data-fi-wert="athletik:0"'+zu+'>Verstanden</button><button type="button" class="btn ghost" data-fi-wert="athletik:1"'+zu+'>Ich komme doch nicht</button></div>'
          :wartet?'<div class="fi-warteplatz"><strong tabindex="-1" data-fi-rang>'+fiE(fiAntwortText(e,art))+'</strong><button type="button" class="btn ghost" data-fi-wert="athletik:1">Austragen</button></div>'
          :'<small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow"><button type="button" class="btn fi-ja'+(ja?' fi-an':'')+'" data-fi-wert="athletik:0" aria-pressed="'+ja+'"'+zu+'>Ich bin dabei</button><button type="button" class="btn ghost fi-nein'+(nein?' fi-an':'')+'" data-fi-wert="athletik:1" aria-pressed="'+nein+'"'+zu+'>Ich komme nicht</button></div>')+
        fiKalenderLinks(e)+'</fieldset>';
    }).join('');
    const fehlt=fiOffeneAntworten(daten);
    M.querySelector('[data-fi-fehlt]').textContent=fehlt===2?'Für Einweisung und Athletikkurs fehlt deine Antwort.':fehlt===1?'Ein Punkt fehlt noch.':'';
    M.querySelector('[data-fi-schluss]').textContent=fehlt?'Später antworten':'Fertig';
    if(fokus==='athletik:0'&&box.querySelector('[data-fi-rang]'))box.querySelector('[data-fi-rang]').focus();
    else if(fokus)box.querySelector('[data-fi-slot="'+fokus+'"],[data-fi-wert="'+fokus+'"]')?.focus();
  }
  let speichert=false;
  async function terminRpc(name,args,ms){
    const controller=new AbortController();
    anfrage=controller;
    let uhr;
    try{
      const rpc=fiSb().rpc(name,args);
      const antwort=await Promise.race([
        typeof rpc.abortSignal==='function'?rpc.abortSignal(controller.signal):rpc,
        new Promise((_,reject)=>{uhr=setTimeout(()=>{controller.abort();reject(Error('Zeitüberschreitung'));},ms);})
      ]);
      if(antwort.error)throw antwort.error;
      return antwort.data;
    }finally{clearTimeout(uhr);if(anfrage===controller)anfrage=null;}
  }
  let pruefen=null;
  async function senden(art,dabei,slot,fokus,nurLesen=false){
    if(!aktuell()||speichert||fiJugend())return;
    speichert=true;netzAus();
    pruefen?.remove();
    pruefen=null;
    let leseFehler=false;
    FI.am=0;
    const beginn=Date.parse(daten[art]?.beginn);
    const passt=w=>Number.isFinite(beginn)&&Date.parse(w?.[art]?.beginn)===beginn&&w[art].dabei===dabei&&
      (!slot||w[art].slot===slot)&&w[art].status!=='abgesagt'&&
      (dabei?(art!=='athletik'||w[art].verstanden===true)&&['platz','warteliste'].includes(w[art].stand):w[art].stand==='nein');
    box.querySelectorAll('button').forEach(x=>x.disabled=true);
    if(art==='athletik')box.querySelector('.fi-kalender')?.remove();
    feedback.textContent=nurLesen?'Antwort wird geprüft …':'Wird gespeichert …';
    try{
      let w;
      if(!nurLesen)try{
        if(!Number.isFinite(beginn)||!d.teilnahme?.id)throw Error('Termin prüfen');
        w=await terminRpc('fitinn_termin_gebunden',{p_art:art,p_dabei:dabei,p_slot:slot||null,
          p_beginn:daten[art].beginn,p_teilnahme:d.teilnahme.id},10000);
        if(!passt(w))w=null;
      }catch{w=null;}
      if(!w){
        if(!aktuell()||fiJugend())return;
        feedback.textContent='Antwort wird geprüft …';
        leseFehler=true;
        const stand=await terminRpc('fitinn_stand',{},5000);
        if(!aktuell()||fiJugend())return;
        if(stand?.darf===false||stand?.ok&&(!stand.teilnahme?.id||stand.teilnahme.id!==d.teilnahme?.id)){
          veraltet=true;
          box.replaceChildren();pbox.replaceChildren();
          for(const node of dialog.querySelectorAll('[data-fi-vorab],[data-fi-fehlt],.fi-mit'))node.hidden=true;
          dialog.querySelector('h2').textContent='Fit-Inn';
          feedback.textContent='Antwort nicht bestätigt. Bitte öffne Fit-Inn erneut.';
          dialog.querySelector('[data-fi-schluss]').focus();
          return;
        }
        if(!stand?.ok||!stand.darf||!stand.terminwahl)throw Error('Teilnahme prüfen');
        teilnahme=stand.teilnahme;
        w=stand.terminwahl;
        if(art==='athletik'&&(!w.athletik||!Number.isFinite(Date.parse(w.athletik.beginn))))throw Error('Kursstatus fehlt');
        if(art==='einweisung'&&fiEingewiesen(stand.teilnahme)){
          daten=fiEigeneTermine(stand.teilnahme,w);
          feedback.textContent='Einweisung bereits erledigt.';
          return;
        }
        if(art==='einweisung'&&!Number.isFinite(Date.parse(w.einweisung?.beginn)))throw Error('Einweisung fehlt');
        leseFehler=false;
        w=fiEigeneTermine(stand.teilnahme,w);
        daten=w;
        if(daten[art]?.status==='abgesagt'){
          feedback.textContent='Termin abgesagt.';
          return;
        }
        if(Date.parse(daten[art]?.beginn)!==beginn){
          feedback.textContent='Termin geändert. Bitte wähle erneut.';
