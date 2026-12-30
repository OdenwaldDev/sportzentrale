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
   localStorage.removeItem('fitinn:abschluss:'+owner);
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
   el('small',saetze+' × '+wdh+(['Laufende Ausfallschritte','Kettlebell-Rudern','Kabelzug-Rotation'].includes(name)?' gesamt · '+wdh/2+' je Seite':''),row);
   picture(name,row);
   return {name,saetze,wdh,kg:['Pogo Jumps','Laufende Ausfallschritte'].includes(name)?0:''}
  });
  el('p',field,dlg,'fe-tip');
  btn('Plan anpassen',()=>edit({titel:title,uebungen},()=>preview(plan)),dlg,'fe-main');
  const info=plan[6];
  if(info){
   const box=el('div','',dlg,'fe-info');
   for(const [k,t] of [['Last',info.last],['Pause',info.pause],['Pro Woche',info.woche]]){const r=el('p','',box);el('b',k+': ',r);r.append(t)}
   el('p',info.beleg,box,'fe-beleg');
   el('small','Steigern: Gelingen alle Sätze zweimal hintereinander sauber, nimm beim nächsten Mal ein kleines Stück mehr. Bei Schmerzen abbrechen, die App stellt keine Diagnose.',box);
   for(const [t,u] of info.quellen){const a=el('a',t,box);a.href=u;a.rel='noopener noreferrer';a.target='_blank'}
  }else{
   el('small','Eigener Studiovorschlag für Erwachsene. Die Satzangaben sind anpassbar.');
   const a=el('a','Studie lesen');a.href=url;a.rel='noopener noreferrer';a.target='_blank'
  }
 }
 function deviceChoice(){
  const box=el('details','',dlg,'fe-device');
  const label=el('summary','',box);
  el('small','Auf deinem eigenen Gerät kannst du Zeit, Gewicht, Wiederholungen und Einschätzung nach einem Neustart wiederherstellen. Entwürfe verfallen nach einer Stunde ab Satzstart, sonst nach sechs Stunden. Die Wahl bleibt für dieses Konto auf dem Gerät.',box);
  const status=el('small','',box);status.setAttribute('role','status');
  const toggle=btn('',()=>{
   const next=!fwEigenGeraet(owner);
   const ok=fwEigenGeraet(owner,next);
   refresh();
   status.textContent=ok?(next?'Gerätesicherung eingeschaltet.':'Gerätekopie entfernt. Der aktuelle Tab bleibt erhalten.'):'Gerätespeicher nicht verfügbar. Bitte prüfe die Browsereinstellungen.'
  },box);
  function refresh(){
   const on=fwEigenGeraet(owner);
   label.textContent=on?'Gerätesicherung aktiv':'Nach Neustart fortsetzen';
   toggle.textContent=on?'Ausschalten und Kopie löschen':'Auf diesem Gerät sichern'
  }
  refresh()
 }
 function progress(parent,n,total){
  const bar=el('progress','',parent,'fe-progress');
  bar.max=total;bar.value=n;
  bar.setAttribute('aria-label','Gespeicherte Sätze');
  bar.setAttribute('aria-valuetext',n+' von '+total+' gespeichert')
 }
 function home(){
  fwEigenEntwurf(owner,null);
  page('Meine Pläne');
  const current=state.offen;
  const hero=el('section','',dlg,'fe-cover');
  const title=dlg.querySelector('h2');
  hero.append(title);title.focus({preventScroll:true});
  if(current){
   const list=sets(current),n=current.saetze.length,next=list[n];
   title.textContent=current.titel;
   el('small',next?next.name+' · Satz '+next.nr+' von '+next.saetze:'Alle Sätze erfasst',hero);
   progress(hero,n,list.length);
   el('small',n+' von '+list.length+' Sätzen gespeichert',hero);
   const go=btn('Fortsetzen',()=>send('lesen',{plan:current.plan},train),hero,'fe-main');
   go.setAttribute('aria-label','Fortsetzen · '+current.titel)
  }else{
   if(!state.plaene.length)el('small','Starte mit einer Vorlage oder erstelle deinen eigenen Plan.',hero);
   btn('+ Neuer Plan',()=>edit(),hero,'fe-main')
  }
  for(const p of state.plaene){
   const b=btn(p.titel,()=>send('lesen',{plan:p.id},r=>detail(r.plaene.find(x=>x.id===p.id))),dlg,'fe-plan');
   const count=sets(p).length;
   el('small',p.uebungen.length+(p.uebungen.length===1?' Übung':' Übungen')+' · '+count+(count===1?' Satz':' Sätze'),b);
   const last=state.verlauf.find(l=>l.plan===p.id);
   if(last)el('small','Zuletzt am '+date(last.ende),b,'fe-last')
  }
  if(current)btn('+ Neuer Plan',()=>edit());
  // Trainingsbegleiter (svm160): Vorschläge zu eigenen Plänen; nach einer Entscheidung den Stand neu lesen.
  if(typeof fbKarte==='function')fbKarte(dlg,{anker:hero,nurEigen:true,danach:()=>{if(alive()&&!busy)send('lesen',{},home)}});
  const templates=btn('Fußballpläne',library,dlg,'fe-plan fe-library');el('small','Sprint · Zweikampf · Schussstärke',templates);
  if(state.verlauf.length)btn('Letzte Einheiten',()=>send('lesen',{},()=>history()),dlg);
  deviceChoice()
 }
 function history(){
  page('Letzte Einheiten',home);
  for(const l of state.verlauf)btn(date(l.ende)+' · '+l.titel,()=>summary(l,history))
 }
 function teamHint(){
  if(FW.wahl?.art!=='coach')return '';
  const schedule=standalone?restoredCalendar:FW.d;
  const day=svTageslage(schedule||{},'senior','fit','offen','frei');
  if(day.pause)return day.text;
  if(day.planOffen||schedule?.termineVeraltet)return 'Prüfe zuerst die Teamtermine. Der Kalender ist nicht aktuell.';
  return '';
 }
 function ratingDifference(s,old){
  if(!Object.hasOwn(ratings,s.feedback)||!Object.hasOwn(ratings,old.feedback))return '';
  return s.feedback===old.feedback?'Beide Male „'+ratings[s.feedback]+'“':
   'Vorher „'+ratings[old.feedback]+'“, diesmal „'+ratings[s.feedback]+'“';
 }
 function comparisonSession(latest,history){
  const day=date(latest.ende);
  return history.find(entry=>date(entry.ende)!==day)||history[0];
 }
 function setDifference(s,old){
  const d=s.wdh-old.wdh;
  if(s.kg!==old.kg)return d?'Gewicht und Wiederholungen geändert':
   kg(Math.abs(s.kg-old.kg))+(s.kg>old.kg?' mehr':' weniger')+' bei gleicher Wiederholungszahl';
  return d===0?'Gleiche Wiederholungen und gleiches Gewicht':Math.abs(d)+(Math.abs(d)===1?' Wiederholung':' Wiederholungen')+(d>0?' mehr':' weniger')+' bei gleichem Gewicht';
 }
 function detail(p){
  if(!p)return home();
  page(p.titel,load);
  const advice=teamHint();
  if(advice)el('p',advice,dlg,'fe-tip');
  const eid=crypto.randomUUID();
  if(!state.offen)btn('Training starten',()=>send('start',{...ref(p),einheit:eid},train),dlg,'fe-main');
  else {
   if(state.offen.plan!==p.id)el('small','Schließe zuerst die laufende Einheit ab, um diesen Plan zu starten.');
   btn('Fortsetzen · '+state.offen.titel,()=>send('lesen',{plan:state.offen.plan},train),dlg,'fe-main')
  }
  const recent=state.verlauf.filter(l=>l.plan===p.id&&comparable(l,p)&&l.ende)
   .sort((a,b)=>Date.parse(b.ende)-Date.parse(a.ende));
  const latest=recent[0];
  if(latest){
   const count=latest.saetze.length,total=sets(p).length;
   const recap=el('details','',dlg,'fe-recap');
   el('summary','Letztes Training · '+count+' von '+total+' Sätzen',recap);
   el('small',date(latest.beginn)+' · '+new Date(latest.beginn).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})+' Uhr',recap);
   progress(recap,count,total);
   let pos=0;
   for(const exercise of p.uebungen){
    const recorded=latest.saetze.slice(pos,pos+exercise.saetze);
    const line=el('div','',recap);
    el('span',exercise.name,line);
    el('b',recorded.length?recorded.length+' von '+exercise.saetze:'Nicht erfasst',line);
    const difficult=recorded.flatMap((set,i)=>set.feedback==='schwer'?[i+1]:[]);
    if(difficult.length)el('small','Zu schwer · '+(difficult.length===1?'Satz ':'Sätze ')+difficult.join(', '),line);
    pos+=exercise.saetze;
   }
  }
  let offset=0;
  for(const x of p.uebungen){
   const row=el('div',x.name,dlg,'fe-row');el('small',x.saetze+' × '+x.wdh+' · '+kg(x.kg),row);
   if(Object.hasOwn(motions,x.name)){
    const demo=el('div','',row,'fe-motion');
    picture(x.name,demo);
   }
   // Gleiche Namen können im Plan mehrfach vorkommen. Die Satzposition zählt.
   const sessions=recent.filter(l=>l.saetze.length>offset).slice(0,5);
   if(sessions.length){
    const history=el('details','',row,'fe-exercise-log');
    el('summary','Meine Sätze · '+sessions.length+(sessions.length===1?' Einheit':' Einheiten'),history);
    if(!state.offen){
     const dates=reserveDays(sessions,offset,x);
     if(dates){
      el('small','Zwei Trainingstage mit Reserve',row,'fe-reserve');
      el('small',dates+' · Alle Sätze wie geplant und jedes Mal mit Reserve bewertet.',history);
     }
     const current=sessions[0].saetze.slice(offset,offset+x.saetze);
     const heavy=current.findIndex(s=>s.feedback==='schwer');
     const below=current.findIndex((s,i)=>{
      const old=sessions[1]?.saetze[offset+i];
      return old&&s.kg===x.kg&&old.kg===x.kg&&s.wdh<x.wdh&&old.wdh<x.wdh;
     });
     const index=heavy>=0?heavy:below;
     if(index>=0){
      const repeated=heavy>=0&&repeatedHeavy(sessions,offset,x.saetze);
      const reason=repeated?'In beiden letzten Einheiten war dir mindestens ein Satz zu schwer. Prüfe Gewicht und Wiederholungen.':'Satz '+(index+1)+' · '+(heavy>=0?'Beim letzten Mal zu schwer.':
       'Zweimal weniger als die geplanten '+x.wdh+' Wiederholungen bei gleichem Gewicht.');
      const target={exercise:x,reason};
      const parent=repeated?row:history;
      el('small',reason,parent);
      btn('Übung anpassen',()=>edit(p,null,target),parent,'fe-adjust-plan');
     }
    }
    for(const l of sessions){
     const actual=l.saetze.slice(offset,offset+x.saetze);
     const block=el('section','',history);
     const clock=new Date(l.beginn).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
     el('strong',date(l.beginn)+' · '+clock+' Uhr',block);
     if(actual.length<x.saetze)el('small',actual.length+' von '+x.saetze+' Sätzen erfasst',block);
     actual.forEach((s,i)=>{
      const line=el('div','',block);
      el('span','Satz '+(i+1),line);
      el('b',s.wdh+' × '+kg(s.kg),line);
      if(ratings[s.feedback])el('small',ratings[s.feedback],line);
      if(s.sekunden)el('small','Satzzeit '+fwDauer(s.sekunden),line);
      const reference=l===sessions[0]&&comparisonSession(l,sessions.slice(1).filter(entry=>entry.saetze[offset+i]));
      const priorSet=reference&&reference.saetze[offset+i];
      if(priorSet){
       const scope=date(reference.ende)===date(l.ende)?'Gleicher Tag':'Vergleich mit '+date(reference.ende);
       el('small',scope+' · '+setDifference(s,priorSet),line,'fe-set-delta');
       const change=ratingDifference(s,priorSet);
       if(change)el('small',change,line,'fe-rating-delta');
      }
     });
    }
    el('small','Bis zu fünf Einheiten mit dieser Übung im aktuellen Planstand.',history);
   }
   offset+=x.saetze;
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
 function edit(p,returnTo,target=null){
  const cancel=returnTo||(()=>p?detail(p):home());
  page(returnTo?'Plan anpassen':p?'Plan bearbeiten':'Neuer Plan',()=>{ask('Änderungen verwerfen?','Verwerfen',cancel,'Weiter bearbeiten')});
  if(returnTo)el('small','Trage dein vertrautes Gewicht ein. 0 kg bedeutet ohne Zusatzgewicht. Bei Seitenwechseln zählen beide Seiten zusammen.');
  const id=p?.id||crypto.randomUUID(),f=el('form',''),title=input(f,'Planname',p?.titel||''),list=el('div','',f);
  function add(x={}){
   if(list.childElementCount>=20)return err('Maximal 20 Übungen pro Plan.');
   const row=el('div','',list,'fe-edit'),name=input(row,'Übung',x.name||'');
   const picker=el('select','',row,'fe-picker');
   picker.setAttribute('aria-label','Übung mit Bild auswählen');
   picker.add(new Option('Übung mit Bild auswählen',''));
   for(const title of Object.keys(motions).sort((a,b)=>a.localeCompare(b,'de')))picker.add(new Option(title,title));
   const demo=el('div','',row,'fe-motion-preview');
   function previewName(){
    demo.replaceChildren();
    const title=name.value.trim();
    if(Object.hasOwn(motions,title))picture(title,demo);
   }
   picker.onchange=()=>{
    if(!alive()||busy||!picker.isConnected||!Object.hasOwn(motions,picker.value))return;
    if(name.value.trim()!==picker.value&&Number(loadInput.value)>0){
     loadInput.value='';loadInput.placeholder='Neu';
     notice.textContent='Andere Übung. Trage das Gewicht neu ein, ohne Zusatzgewicht 0.';
    }
    name.value=picker.value;picker.value='';previewName();
   };
   name.oninput=previewName;
   if(!x.name)name.placeholder='Eigener Name';
   const cols=el('div','',row,'fe-cols');
   input(cols,'Sätze',x.saetze??3,10);input(cols,'Wdh.',x.wdh??10,200);const loadInput=input(cols,'kg',x.kg??0,400,0);
   const notice=el('small','',row,'fe-load-change');notice.setAttribute('role','status');
   loadInput.oninput=()=>{if(loadInput.validity.valid)notice.textContent=''};
   btn('Entfernen',()=>{if(list.childElementCount>1)row.remove();else err('Eine Übung muss bleiben.')},row);
   return name
  }
  (p?.uebungen||[{}]).forEach(add);
  if(target){
   const row=list.children[p.uebungen.indexOf(target.exercise)];
   if(row){
    const note=el('small',target.reason+' Prüfe dein Ziel für die nächsten Einheiten.',row,'fe-review-reason');
    row.prepend(note);row.tabIndex=-1;
    row.focus({preventScroll:true});row.scrollIntoView({block:'center'});
   }
  }
  btn('+ Übung',()=>add()?.focus(),f);
  el('button','Plan speichern',f,'fe-main').type='submit';
  f.onsubmit=e=>{
   e.preventDefault();
   const uebungen=Array.from(list.children,row=>{
    const [name,s,w,k]=row.querySelectorAll('input');
    return {name:name.value.trim(),saetze:+s.value,wdh:+w.value,kg:+k.value}
   });
   if(uebungen.reduce((a,x)=>a+x.saetze,0)>60)return err('Maximal 60 Sätze pro Plan.');
   if(p?.id&&p.titel===title.value.trim()&&sameExercises(p.uebungen,uebungen)){
    return send('lesen',{},r=>detail(r.plaene.find(x=>x.id===id)));
   }
   send('plan',{plan:id,revision:p?.revision||0,titel:title.value.trim(),uebungen},r=>detail(r.plaene.find(x=>x.id===id)))
  }
 }
 // Nur frühere Einheiten derselben Planfassung, niemals spätere Ergebnisse.
 function reserveDays(sessions,offset,x){
  const pair=sessions.slice(0,2);
  if(pair.length!==2||pair.some(v=>!Number.isFinite(Date.parse(v.ende))))return '';
  const [last,first]=pair.map(v=>date(v.ende));
  if(first===last||!pair.every(v=>{
   const rows=v.saetze.slice(offset,offset+x.saetze);
   return rows.length===x.saetze&&rows.every(s=>s.feedback==='reserve'&&s.wdh===x.wdh&&s.kg===x.kg);
  }))return '';
  return first+' und '+last;
 }
 function repeatedHeavy(sessions,offset,count){
  return sessions.length>=2&&sessions.slice(0,2).every(entry=>
   entry.saetze.slice(offset,offset+count).some(set=>set.feedback==='schwer'));
 }
 function prior(l,i){
  return state.verlauf.filter(v=>v.id!==l.id&&v.plan===l.plan&&comparable(v,l)&&
   v.ende&&Date.parse(v.ende)<Date.parse(l.beginn)&&v.saetze[i])
   .sort((a,b)=>Date.parse(b.ende)-Date.parse(a.ende))
 }
 const ratings={reserve:'Mit Reserve',passt:'Passend',schwer:'Zu schwer'};
 function feedback(parent,initial=null,save=null){
  const area=el('div','',parent,'fe-rating');
  area.setAttribute('role','group');area.setAttribute('aria-label','Wie war der Satz?');
  let value=initial;
  const sync=()=>area.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(value===b.dataset.rating)));
  for(const [key,label] of Object.entries(ratings)){
   const choice=btn(label,()=>{
    const next=value===key?null:key;
    if(save)save(next,()=>{value=next;sync()});
    else{value=next;sync()}
   },area);
   choice.dataset.rating=key
  }
  sync();return ()=>value
 }
 function pace(l,n,x,history,caution){
  const last=x.nr>1?l.saetze[n-1]:null;
  const previous=history[0]?.saetze[n];
  const recent=history.slice(0,2).map(v=>v.saetze[n]);
  let tip='';
  const first=n-x.nr+1;
  const earlier=l.saetze.slice(first,n).findIndex(s=>s.feedback==='schwer');
  // Auch eine früh beendete Einheit kann für die ganze Übung relevant sein.
  const exerciseHistory=first===n?history:prior(l,first);
  const latestExercise=exerciseHistory[0];
  const other=latestExercise?.saetze.slice(first,first+x.saetze).findIndex(s=>s.feedback==='schwer')??-1;
  const direct=last?.feedback==='schwer'||previous?.feedback==='schwer';
  const warning=direct?'':earlier>=0?'Satz '+(earlier+1)+' war dir heute zu schwer.':
   other>=0?'Satz '+(other+1)+' war dir beim letzten Training zu schwer.':'';
  const heavy=direct||!!warning;
  if(warning){
   tip=warning+' Wähle Gewicht und Wiederholungen selbst.'
  }else if(heavy){
   tip=last?.feedback==='schwer'?'Der vorige Satz war dir zu schwer. Mach eine Pause und wähle die Werte neu oder beende die Einheit.':'Dieser Satz war dir zuletzt zu schwer. Wähle Gewicht und Wiederholungen heute neu.'
  }else if(caution){
   tip=caution+(teamHint()?'':' Wähle die Werte heute selbst. Du kannst auch pausieren.')
  }else if(first===n&&reserveDays(exerciseHistory,first,x)){
   tip='An beiden letzten Trainingstagen hast du alle Sätze wie geplant mit Reserve geschafft. Wie fühlt sich der erste Satz heute an?'
  }else if(last?.feedback==='reserve'&&last.wdh===x.wdh&&last.kg===x.kg){
   tip='Du hattest noch Reserve. Bleib beim Plan, solange die Bewegung sauber gelingt.'
  }else if(last&&(last.kg<x.kg||last.wdh<x.wdh)){
   tip='Du hast den letzten Satz angepasst. Übernimm die Werte, wenn sie sich gut angefühlt haben.'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh<x.wdh)){
   tip='In beiden letzten Einheiten waren es weniger Wiederholungen. Passt das Ziel noch?'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh===x.wdh)){
   tip='Zweimal genau im Plan. Heute zählt wieder die saubere Ausführung.'
  }
  if(heavy&&first===n&&repeatedHeavy(exerciseHistory,first,x.saetze)){
   tip='In beiden letzten Einheiten war dir diese Übung zu schwer. '+(caution||'Wähle Gewicht und Wiederholungen heute neu.');
  }
  return {heavy,warning,tip,suggested:heavy||caution?null:last||previous||x}
 }
 function adjust(field,name,step){
  const block=el('div','',field.parentNode.parentNode,'fe-adjust');
  block.append(field.parentNode);
  const controls=el('div','',block,'fe-controls');
  for(const sign of [-1,1]){
   const b=btn(sign<0?'−':'+',()=>{
    const v=field.valueAsNumber;
    if(!Number.isFinite(v)||!field.validity.valid){field.focus();return}
    const value=Math.round((v+sign*step)*1000)/1000;
    if(value<Number(field.min)||value>Number(field.max))return;
    field.value=String(value);
    field.dispatchEvent(new Event('input',{bubbles:true}))
   },controls);
   b.setAttribute('aria-label',name+(sign<0?' verringern':' erhöhen'));
  }
  const sync=()=>{
   const v=field.valueAsNumber;
   for(const [i,b] of [...controls.children].entries()){
    const n=v+(i?step:-step);
    b.setAttribute('aria-disabled',String(Number.isFinite(v)&&(n<+field.min||n>+field.max)))
   }
  };
  field.addEventListener('input',sync);sync()
 }
 function train(){
  const l=state.offen;if(!l)return home();
  const all=sets(l),n=l.saetze.length,x=all[n],key={einheit:l.id,revision:n,plan:l.plan};
  page(x?x.name:'Alle Sätze erfasst',home,!!x);
  const saved=fwEigenEntwurf(owner);
  const draft=saved&&saved.einheit===l.id&&saved.revision===n&&saved.plan===l.plan?saved:null;
  // Der gestoppte Entwurf gehört bis zur Serverbestätigung noch zum vorigen Satz.
  const priorStop=saved?.einheit===l.id&&saved.plan===l.plan&&saved.revision===n-1?saved.stopped:null;
  const restMs=()=>FW.owner===owner&&FW.wahl?.art==='coach'&&['pause','beides'].includes(FW.wahl.wunsch)?80000:60000;
  const storedRest=entry=>entry?.restMs===80000?80000:60000;
  let pauseEnd=draft?.pauseEnd??(Number.isSafeInteger(priorStop)?priorStop+storedRest(saved):null);
  if(!n||!x||draft?.start||!Number.isSafeInteger(pauseEnd)||pauseEnd<=Date.now()||pauseEnd>Date.now()+600000)pauseEnd=null;
  function keep(fields={}){
   if(alive()&&!fwEigenEntwurf(owner,{...key,...(pauseEnd?{pauseEnd}:{}),...fields,at:Date.now()}))err('Zwischenstand nicht gesichert. Prüfe, ob das Training in einem anderen Fenster geöffnet ist.')
  }
  if(!draft)keep();
  const finish=()=>send('ende',key,r=>{fwEigenEntwurf(owner,null);summary(r.verlauf.find(v=>v.id===l.id),load,true)});
  if(!x){btn('Training beenden',finish,dlg,'fe-main');return}
  el('p',l.titel+' · Satz '+(n+1)+' von '+all.length+' insgesamt');
  progress(dlg,n,all.length);
  const history=prior(l,n),prev=history[0]?.saetze[n];
  const caution=teamHint()||(FW.wahl?.art==='coach'?fwLockerGrund(standalone?restoredCalendar:FW.d):'');
  const {heavy,warning,tip,suggested}=pace(l,n,x,history,caution);
  const values=s=>s.wdh+' × '+kg(s.kg);
  const changed=suggested&&(suggested.wdh!==x.wdh||suggested.kg!==x.kg);
  const origin=!suggested?'Selbst wählen':!changed?'Plan':x.nr>1?'Voriger Satz heute':'Letztes Training';
  if(suggested)el('div',values(suggested),dlg,'fe-big');
  el('small','Satz '+x.nr+' von '+x.saetze+' · '+origin);
  if(changed)el('small','Im Plan · '+values(x));
  if(prev){
   const reading=s=>s.wdh+' × '+kg(s.kg)+(ratings[s.feedback]?' · '+ratings[s.feedback]:'');
   if(history.length===1)el('small',date(history[0].ende)+' · '+reading(prev));
   else{
    const archive=el('details','',dlg,'fe-history');
    el('summary','Zuletzt · '+reading(prev),archive);
    el('small',x.name+' · Satz '+x.nr+' im gleichen Plan',archive);
    const visible=history.slice(0,5);
    const earlier=comparisonSession(history[0],visible.slice(1));
    if(earlier&&date(earlier.ende)!==date(history[0].ende)){
     const old=earlier.saetze[n],change=ratingDifference(prev,old);
     const comparison=el('div','',archive,'fe-set-review');
     el('small',date(earlier.ende)+' → '+date(history[0].ende),comparison);
     const delta=setDifference(prev,old);
     el('b',delta,comparison,'fe-set-delta');
     if(change)el('small',change,comparison,'fe-rating-delta');
    }
    for(const entry of visible){
     const row=el('div','',archive,'fe-row');
     el('small',date(entry.ende)+' · '+new Date(entry.ende).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}),row);
     el('b',reading(entry.saetze[n]),row);
    }
   }
  }
  if(tip)el('p',tip,dlg,'fe-tip');
  if(['Laufende Ausfallschritte','Kettlebell-Rudern','Kabelzug-Rotation'].includes(x.name))el('small','Beide Seiten zusammen zählen.');
  picture(x.name,dlg);
  if(typeof fwSportPuls==='function'&&(standalone||FW.wahl?.art==='coach')){
   if(ownPulse&&!ownPulse.reusable()){ownPulse.dispose();ownPulse=null}
   ownPulse??=fwSportPuls(owner,alive,()=>!!state?.offen&&dlg.contains(ownPulse));
   if(ownPulse)dlg.append(ownPulse);
  }
  const clock=el('div','00:00',dlg,'fe-big fe-clock');
  clock.setAttribute('role','timer');clock.setAttribute('aria-label','Satzdauer');
  function restTimer(time,until,update){
   let last=null;
   function refresh(){
    if(!alive()||!time.isConnected){clearInterval(timer);return}
    const left=Math.max(0,Math.ceil((until()-Date.now())/1000));
    if(last===left)return;
    if(last!==null&&typeof fwPausensignal==='function')fwPausensignal(last,left,until());
    last=left;
    time.textContent=left?'Pause '+fwDauer(left):'Pause vorbei';
    time.parentElement.classList.toggle('fe-countdown',left>0&&left<=5);
    if(!left)clearInterval(timer);
    update?.(left);
   }
   timer=setInterval(refresh,200);refresh();
   return refresh;
  }
  const start=btn('Satz starten',()=>{
   clearInterval(timer);pauseEnd=null;
   dlg.querySelector('.fe-rest')?.remove();clock.hidden=false;
   const t=draft?.start||Date.now();start.remove();dlg.querySelector('.fe-history')?.remove();
   dlg.querySelector('.fw-guide')?.remove();
   if(!draft?.stopped)keep({start:t});
   const tick=()=>clock.textContent=fwDauer(Math.max(0,Math.floor(((draft?.stopped||Date.now())-t)/1000)));tick();
   timer=setInterval(tick,250);
   const liveStop=!draft?.stopped&&typeof fwTeamZeit==='function'?fwTeamZeit(()=>alive()&&clock.isConnected):null;
   const stop=btn('Stopp',()=>{
    liveStop?.();clearInterval(timer);tick();stop.remove();
    // Beim Eintragen nur Satznummer, Zeit und Eingaben zeigen.
    for(const node of [...dlg.children]){
     if(node===clock)break;
     if(node.matches('.fe-photo,.fe-tip,.fe-big,small'))node.remove()
    }
    dlg.scrollTop=0;
    const stopped=draft?.stopped||Date.now(),seconds=Math.floor((stopped-t)/1000);
    const f=el('form',''),cols=el('div','',f,'fe-cols');
    const device=dlg.querySelector('.fe-device');if(device)dlg.append(device);
    const w=input(cols,'Wdh.',suggested?.wdh??'',200),k=input(cols,'kg',suggested?.kg??'',400,0);
    if(draft?.stopped){
     w.value=draft.wdh;k.value=draft.kg;
     el('small','Entwurf wiederhergestellt. Bitte vor dem Speichern prüfen.',f)
    }else if(!suggested){
     const reason=warning||(!heavy?caution:x.nr>1&&l.saetze[n-1]?.feedback==='schwer'?'Der vorige Satz war zu schwer.':'Dieser Satz war zuletzt zu schwer.');
     const note=el('small',reason+' Trag ein, was du diesmal geschafft hast.',f);
     note.id='fe-satz-hinweis';
     for(const field of [w,k])field.setAttribute('aria-describedby',note.id)
    }else if(suggested!==x){
     const note=el('small',x.nr>1?'Vorbelegt wie im vorigen Satz.':'Vorbelegt wie beim letzten Mal.',f);
     f.addEventListener('input',()=>note.remove(),{once:true})
    }
    adjust(w,'Wiederholungen',1);adjust(k,'Gewicht um 0,5 kg',0.5);
    el('small','Wie war der Satz? Freiwillig und nur für dich.',f);
    const rating=feedback(f,draft?.rating||null);
    const duration=draft?.stopped?storedRest(draft):restMs();
    const fields=()=>({start:t,stopped,restMs:duration,wdh:w.value,kg:k.value,rating:rating()});
    const backup=()=>keep(fields());
    f.addEventListener('input',backup);
    f.querySelector('.fe-rating').addEventListener('click',backup);if(!draft?.stopped)backup();
    el('button','Satz speichern',f,'fe-main').type='submit';
    const next=all[n+1];
    if(next){
     clock.removeAttribute('role');clock.removeAttribute('aria-label');
     clock.classList.add('fe-stopped');
     clock.textContent='';
     el('span','Satz '+fwDauer(Math.max(0,seconds)),clock);
     const remaining=el('strong','',clock);
     remaining.setAttribute('role','timer');remaining.setAttribute('aria-label','Verbleibende Pause');
     restTimer(remaining,()=>stopped+duration);
     if(duration===80000)el('small','+20 Sek. auf deinen Wunsch',clock);
    }
    el('small',next?'Danach · '+next.name+' · Satz '+next.nr+' von '+next.saetze:'Danach · Training abschließen',f,'fe-next');
    f.onsubmit=e=>{
     e.preventDefault();
     if(!alive()||busy)return;
     // Nicht durch Lesen den aktuellen Entwurf in den veralteten Tab übernehmen.
     if(fwEigenGeraet(owner)&&!fwEigenEntwurf(owner,undefined,{...key,...fields()})){
      err('Der gesicherte Satz weicht von deiner Eingabe ab. Lade den Stand neu und prüfe die Werte.');
      if(!dlg.querySelector('.fe-load'))btn('Stand neu laden',resume,dlg,'fe-load');
      return;
     }
     send('satz',{...key,satz:{...(rating()?{feedback:rating()}:{}),wdh:+w.value,kg:+k.value,sekunden:seconds>3600||seconds<0?0:seconds}},train)};
    btn('Satz verwerfen',discard,f)
   },dlg,'fe-main');
   const option=dlg.querySelector('.fe-device');if(option)dlg.append(option);
   end.remove();back=()=>{ask('Ungespeicherten Satz verwerfen?','Verwerfen',discard,'Weitertrainieren')};dlg.querySelector('.fe-nav button').onclick=()=>{if(!busy&&alive())back()}
  },dlg,'fe-main');
  if(pauseEnd){
   clock.hidden=true;
   const rest=el('div','',dlg,'fe-rest');dlg.querySelector('.fe-nav').after(rest);
   const time=el('strong','',rest);
