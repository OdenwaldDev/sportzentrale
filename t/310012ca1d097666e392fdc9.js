    <label class="svt-cb sn-cb" ${s==='ich'?'hidden':''}><input type="checkbox" id="snBleibt" ${b ? 'checked' : ''}> <span>${team ? 'Auch künftige Trainer dieser Mannschaft sehen die Notiz' : 'Bleibt beim Spieler, auch für künftige Trainer'}</span></label>
    <div class="btnrow"><button type="button" class="btn sm" id="snOk">${n ? 'Änderung speichern' : 'Notiz speichern'}</button>${n ? '<button type="button" class="btn sm ghost" id="snAb">Abbrechen</button>' : ''}</div></div>`;
}
async function snZeichnen(B, m, sid, ed){
  if(!B||!SVU?.id||SVT.team!==m) return; let d;
  const uid=SVU.id,request=B.snRequest=Symbol();
  const valid=()=>B.isConnected&&B.snRequest===request&&uid===SVU?.id&&SVT.team===m&&!window.__svbcOut;
  B.replaceChildren();
  try{ d = await svtRpc('notizen_laden', { p_m:m, p_spieler:sid || null }); }catch(e){ if(valid())B.innerHTML = '<p class="note">Notizen konnten nicht geladen werden.</p>'; return; }
  if(!valid()) return;
  const L = Array.isArray(d?.notizen)?d.notizen.filter(n=>n&&(
    n.sicht==='ich'?n.meine===true:n.sicht==='trainer'||n.sicht==='bereich'
  )):[], edN = ed ? L.find(x => x.id === ed && x.meine) : null;
  B.innerHTML = `<h4 class="svt-h4">Notizen${sid ? '' : ' zur Mannschaft'}</h4>
    ${d.schreiben || edN ? snFormHtml(m, !sid, edN) : ''}
    <div class="sn-liste">${L.map(n => snZeile(n, m, edN===n)).join('') || `<p class="note">${d.schreiben ? 'Noch keine Notizen.' : 'Für dich sind hier keine Notizen freigegeben.'}</p>`}</div>
    <p class="note sn-recht">Spieler und Eltern sehen Notizen nie. „Nur ich“ bleibt bei dir. Bitte sachlich bleiben und nichts zur Gesundheit notieren.</p>`;
  if(sid&&!ed)jqStart(B,m,sid);
  const F = B.querySelector('.sn-form');
  if(F){ let s = edN ? edN.sicht : SN.sicht;
    F.querySelectorAll('[data-sn-s]').forEach(k => k.onclick = () => {
      if(!valid()||s===k.dataset.snS)return;
      F.querySelector('#snBleibt').checked=false;
      s = k.dataset.snS; F.querySelectorAll('[data-sn-s]').forEach(x => { x.classList.toggle('on', x === k); x.setAttribute('aria-checked', x === k); });
      F.querySelector('.sn-cb').hidden=s==='ich'; F.querySelector('#snHin').textContent = s === 'bereich' ? 'Sieht das Trainerteam und die ' + snLeitungT(m) + '.' : SN_SICHT[s][1]; });
    const ab = F.querySelector('#snAb'); if(ab) ab.onclick = () => valid()&&snZeichnen(B, m, sid);
    const save=F.querySelector('#snOk');
    save.onclick = async () => { if(!valid()||save.disabled)return; const t = F.querySelector('#snText').value.trim(), bl = F.querySelector('#snBleibt').checked;
      if(!t){ kToast('Die Notiz ist leer.'); return; }
      // Sichtbarkeit und Text müssen bis zur Antwort dem gesendeten Stand entsprechen.
      const text=F.querySelector('#snText');
      const controls=[...B.querySelectorAll('.sn-form button, #snBleibt, [data-sn-ed], [data-sn-weg], [data-sn-privat]')].filter(el=>!el.disabled);
      text.readOnly=true;
      controls.forEach(el=>{el.disabled=true});
      F.setAttribute('aria-busy','true');
      try{ await svtRpc('notiz_setzen', { p:{ id:edN ? edN.id : null, stand:edN ? edN.geaendert_am||edN.am : null, mannschaft:m, spieler:sid || null, sicht:s, bleibt:s!=="ich"&&bl, text:t } });
        if(!valid())return;
        kToast('Notiz gespeichert'); snZeichnen(B, m, sid); }catch(e){ if(valid()){
          text.readOnly=false;
          controls.forEach(el=>{el.disabled=false});
          F.removeAttribute('aria-busy');
          kToast(String(e.message || e));
        } } }; }
  snPrivatAktion(B,L,valid);
  B.querySelectorAll('[data-sn-ed]').forEach(k => k.onclick = () => valid()&&snZeichnen(B, m, sid, k.dataset.snEd));
  B.querySelectorAll('[data-sn-weg]').forEach(k => k.onclick = async () => { if(!valid()||k.disabled)return; if(k.dataset.sicher !== '1'){ k.dataset.sicher = '1'; k.textContent = 'Wirklich löschen?'; return; }
    k.disabled=true;
    try{ await svtRpc('notiz_weg', { p_id:k.dataset.snWeg }); if(!valid())return; kToast('Notiz gelöscht'); snZeichnen(B, m, sid); }catch(e){ if(valid()){k.disabled=false;kToast(String(e.message || e))} } });
}
function snPrivatAktion(B,L,valid){
  B.querySelectorAll('[data-sn-privat]').forEach(k => k.onclick = async () => {
    const n=L.find(x=>x.id===k.dataset.snPrivat&&x.meine&&x.sicht!=='ich');
    if(!n||!valid()||k.disabled||!k.closest('details').open)return;
    const row=k.closest('.sn-n'),status=k.nextElementSibling;
    k.disabled=true;status.textContent='Wird gespeichert …';
    try{
      const changed=await svtRpc('notiz_setzen',{p:{id:n.id,stand:n.geaendert_am||n.am,sicht:'ich',bleibt:false,text:n.text}});
      if(!valid())return;
      if(changed?.id!==n.id||changed.sicht!=='ich'||changed.bleibt!==false||!changed.meine)throw Error();
      // Nur die betroffene Zeile ändern. Ein offener Entwurf bleibt unberührt.
      row.classList.remove('sn-'+n.sicht);row.classList.add('sn-ich');
      const [scope,sharing]=row.querySelectorAll('.sn-tag');
      scope.textContent='Nur ich';sharing.textContent='Privat';sharing.classList.remove('sn-bl');
      Object.assign(n,changed);
      k.closest('details').remove();
      (row.querySelector('[data-sn-ed]')||row).focus({preventScroll:true});
      kToast('Nur du siehst diese Notiz.');
    }catch{
      if(valid()){k.disabled=false;status.textContent='Änderung nicht bestätigt. Prüfe den aktuellen Stand der Notiz.'}
    }
  });
}
async function snKontoFreigaben(anchor){
  if(!anchor)return;
  const overlay=anchor.closest('#overlay'),uid=SVU?.id;
  const valid=()=>uid&&anchor.isConnected&&(!overlay||overlay.classList.contains('open'))&&uid===SVU?.id&&!window.__svbcOut&&!SVU.jugend_spieler;
  if(!valid())return;
  try{
    if(await svtRpc('notiz_freigaben',{p_nur_status:true})!==true||!valid())return;
  }catch{return}
  const panel=document.createElement('details');
  panel.className='editsec sn-konto';
  panel.innerHTML='<summary>Meine geteilten Notizen</summary><div></div>';
  anchor.after(panel);
  const list=panel.lastElementChild;
  let seq=0;
  panel.ontoggle=()=>{
    const version=++seq;
    list.replaceChildren();
    if(!valid()||!panel.open)return;
    const current=()=>valid()&&panel.open&&panel.isConnected&&seq===version;
    const more=document.createElement('button');
    more.type='button';more.className='btn sm';list.append(more);
    let cursor=null;
    const load=async()=>{
      if(!current()||more.disabled)return;
      more.disabled=true;more.textContent='Wird geladen …';
      try{
        const data=await svtRpc('notiz_freigaben',{p_nur_status:false,p_nach:cursor});
        if(!current())return;
        if(!Array.isArray(data)||data.some(n=>!n.meine||!['trainer','bereich'].includes(n.sicht)))throw Error();
        const batch=document.createElement('div');batch.className='sn-liste';
        const rows=data.slice(0,20);
        for(const n of rows){
          const tpl=document.createElement('template');
          tpl.innerHTML=snZeile(n,'');
          const row=tpl.content.firstElementChild;
          row.tabIndex=-1;
          row.querySelectorAll('[data-sn-ed],[data-sn-weg]').forEach(b=>b.remove());
          row.querySelector('.sn-von').prepend(n.spieler?'Spielernotiz · ':'Teamnotiz · ');
          batch.append(row);
        }
        snPrivatAktion(batch,rows,current);
        more.before(batch);
        if(!cursor&&!rows.length)batch.textContent='Du teilst gerade keine Notizen.';
        if(data.length<=20)more.remove();
        else{cursor=rows.at(-1).id;more.textContent='Weitere Notizen';more.disabled=false}
      }catch{if(current()){more.disabled=false;more.textContent='Erneut laden'}}
    };
    more.onclick=load;void load();
  };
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
      P.querySelector('#snTeamB').onclick = snTeamBlatt; jqStart(z,SVT.team,null); }catch(e){} });
    return r; }; }

const JQ_FRAGEN={
 ball:'Wie nimmt das Kind den Ball für die nächste Aktion mit?',
 blick:'Erkennt es vor der Ballannahme freie Räume und Mitspieler?',
 duell:'Wie löst es ein Eins gegen eins mit oder ohne Ball?',
 frei:'Bietet es sich nach dem Abspiel wieder an?',
 team:'Wie unterstützt es andere nach einem Ballverlust?',
 lernen:'Probiert es eine besprochene Lösung im Spiel aus?'
};
const JQ_TEXT={staerke:'Stärke mit konkreter Spielszene',rolle:'Welche Aufgabe und Position hatte der Spieler?',stimme:'Was möchtest du als Nächstes lernen? Falls offen, Gespräch einplanen.',ziel:'Ein nächster Schritt im Training',versuch:'Welche Rolle probiert ihr wann aus? Woran erkennt ihr, ob sie passt?'};
const JQ_TEMPO=Object.freeze({offen:'Nicht beobachtet',passend:'Wie vereinbart',dosiert:'Bewusst reduziert',wechselnd:'Wechselnd'});
const JQ_STUFEN={offen:'Noch nicht beobachtet',begleitet:'Mit Hinweis',selbst:'Selbstständig',druck:'Auch unter Gegnerdruck'};
async function jqStart(host,m,sid,previousView){
 if(svtM(m)?.art!=='jugend')return;
 const root=document.createElement('section');root.className='jq-profil';host.prepend(root);
 const uid=SVU.id;
 const valid=()=>root.isConnected&&SVU?.id===uid&&SVT.team===m;
 async function render(bogen){
 const d=await svtRpc('jq_profil',{p_m:m,p_s:sid,p_bogen:bogen||null});
 if(!valid())return;
 if(d?.konflikt===true)return 'konflikt';
 const q=x=>'Q'+Math.ceil(Number(x.slice(5,7))/3)+' '+x.slice(0,4);
 const title=q(d.quartal)+' · bis '+snDat(d.bis);
 if(!sid){
 if(!d.trainer)return;
 const left=Math.max(1,Math.ceil(((Date.parse(d.bis)-Date.parse(d.heute))/86400000+1)/7)||1);
 const completed=Number.isInteger(d.wochenstand)&&d.wochenstand>=0?d.wochenstand:null;
 const monday=Date.parse(d.heute)-((new Date(d.heute).getUTCDay()+6)%7)*86400000;
 const weeks=1+Math.floor((Date.parse(d.bis)-monday)/604800000);
 const target=completed===null?Math.ceil(d.offen/left):Math.ceil((d.offen+completed)/weeks);
 const week=Math.max(0,target-(completed||0));
 const rows=d.liste||[];
 const resume=previousView?.uid===uid&&previousView.m===m&&previousView.q===d.quartal;
 const deferred=new Set(resume?rows.filter(x=>previousView.deferred.has(x.id)).map(x=>x.id):[]);
 const picked=new Set(resume?rows.filter(x=>previousView.picked?.has(x.id)).map(x=>x.id):[]);
 let focus=resume?previousView.focus:'ball';
 let role=resume&&['feld','tor'].includes(previousView.role)?previousView.role:'beide';
 const topics={ball:'Erster Kontakt',blick:'Orientierung',duell:'Eins gegen eins',frei:'Anbieten',team:'Zusammenspiel',lernen:'Hinweise umsetzen'};
 const days=Math.max(1,Math.floor((Date.parse(d.bis)-Date.parse(d.heute))/86400000)+1);
 root.innerHTML='<details class="jq-plan"><summary>Entwicklung · '+d.offen+' offen · '+title+'</summary><div></div></details>';
 const plan=root.querySelector('.jq-plan'),list=root.querySelector('.jq-plan>div');
 plan.open=!!(resume&&previousView.open);
 if(d.offen>0&&completed!==null&&Number.isInteger(weeks)&&weeks>1&&weeks<=14){
  const schedule=document.createElement('details');
  schedule.className='jq-ausblick';
  const date=ms=>new Date(ms).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'});
  const periods=[];
  let remaining=d.offen;
  for(let i=0;i<weeks&&remaining>0;i++){
   const start=i?monday+i*604800000:Date.parse(d.heute);
   const end=Math.min(Date.parse(d.bis),monday+i*604800000+6*86400000);
   const count=i?Math.ceil(remaining/(weeks-i)):Math.min(remaining,week);
   remaining-=count;
   periods.push('<li><span>'+(start===end?date(start):date(start)+' bis '+date(end))+'</span><b>'+count+(count===1?' Bogen':' Bögen')+'</b></li>');
  }
  schedule.innerHTML='<summary>Bis zum Quartalsende</summary><p>So verteilen sich die offenen Bögen, wenn du diese Woche dein Ziel erreichst.</p><ol>'+periods.join('')+'</ol><small>Die Planung passt sich nach jedem ausgefüllten Bogen an. Lass dir für die Beobachtung genug Zeit.</small>';
  schedule.open=!!(resume&&previousView.schedule);list.after(schedule);
 }
 root.jqRefresh=()=>{
  if(!valid())return;
  const state={uid,m,q:d.quartal,deferred,picked,focus,role,unshared:!!plan.querySelector(".jq-unshared input")?.checked,archiveQuery:plan.querySelector(".jq-erledigt input[type=search]")?.value,archive:!!plan.querySelector(".jq-erledigt")?.open,query:search.value,more:list.querySelector('details')?.open??moreOpen,open:plan.open,schedule:!!plan.querySelector('.jq-ausblick')?.open,cue:!!plan.querySelector(".jq-fokus")?.open};
  root.remove();return jqStart(host,m,null,state);
 };
 if(d.offen){
  const cue=document.createElement('details');cue.className='jq-fokus';
  cue.innerHTML='<summary>Worauf achte ich heute?</summary><label>Schwerpunkt<select>'+
    Object.entries(topics).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+
    '</select></label><div class="jq-rollen" role="group" aria-label="Rolle wählen">'+
    '<button type="button" data-rolle="beide">Beide</button><button type="button" data-rolle="feld">Feld</button><button type="button" data-rolle="tor">Tor</button></div>'+
    '<div class="jq-szene" aria-live="polite"></div><small>Beobachte mehrere ähnliche Situationen, bevor du den Bogen ausfüllst.</small>';
  const select=cue.querySelector('select');
  const update=()=>{
   if(!valid())return;
   focus=select.value;
   const headings=role==='tor'?jqTorThemen(m):topics;
   for(const option of select.options)option.textContent=headings[option.value];
   for(const button of cue.querySelectorAll('[data-rolle]'))button.setAttribute('aria-pressed',String(button.dataset.rolle===role));
   const examples=cue.querySelector('.jq-szene');
   examples.replaceChildren();
   for(const type of role==='beide'?['feld','tor']:[role]){
    const label=type==='feld'?'Feld':'Tor';
    const prompt=document.createElement('p');
    if(role==='beide'){
     prompt.textContent=label+' · '+jqFragen(m,type)[focus];
     examples.append(prompt);continue;
    }
    const [scene,ask]=jqSzene(m,type,focus);
    const situation=document.createElement('strong'),question=document.createElement('p'),intro=document.createElement('small');
    situation.textContent=scene;prompt.textContent=jqFragen(m,type)[focus];
    intro.textContent='Frag den Spieler';question.textContent=ask;
    examples.append(situation,prompt,intro,question);
   }
  };
  for(const button of cue.querySelectorAll('[data-rolle]'))button.onclick=()=>{
   if(!valid())return;
   role=button.dataset.rolle;update();
  };
  select.value=focus;select.onchange=update;
  cue.open=!!(resume&&previousView.cue);
  list.before(cue);update();
 }
 const fold=value=>String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
 const matchesFor=(query,source=rows)=>source.filter(x=>fold(query.trim()).split(/\s+/).every(word=>fold(x.name).includes(word)));
 if(Array.isArray(d.bearbeitet)&&d.bearbeitet.length){
  const archive=document.createElement('details'),head=document.createElement('summary');
  archive.className='jq-erledigt';
  archive.open=!!(resume&&previousView.archive);
  const fields=new Map();
  const filter=document.createElement('label'),toggle=document.createElement('input'),empty=document.createElement('p');
  filter.className='jq-unshared';
  toggle.type='checkbox';toggle.checked=!!(resume&&previousView.unshared);
  filter.append(toggle,'Freigegebene ausblenden');
  empty.setAttribute('role','status');
  const find=document.createElement('input');
  find.type='search';find.className='jq-suche';find.autocomplete='off';find.maxLength=64;
  find.placeholder='Meine Bögen durchsuchen';find.setAttribute('aria-label',find.placeholder);
  if(resume&&previousView.archiveQuery&&matchesFor(previousView.archiveQuery,d.bearbeitet).length)find.value=previousView.archiveQuery;
  find.oninput=()=>{if(valid())filterRows()};
  function filterRows(){
   const query=find.value.trim(),matches=new Set(matchesFor(query,d.bearbeitet));
   let shown=0;
   for(const entry of d.bearbeitet){
    const button=fields.get(entry.id)?.parentElement;
    if(!button)continue;
    button.hidden=!matches.has(entry)||(toggle.checked&&entry.geteilt===true);
    if(!button.hidden)shown++;
   }
   empty.textContent=!query?'Alle Lernzettel sind freigegeben.':matches.size?'Die passenden Bögen sind ausgeblendet. Zeige auch freigegebene Lernzettel.':'Kein Bogen zu diesem Namen.';
   empty.hidden=shown!==0;
  }
  toggle.onchange=()=>{if(valid())filterRows()};
  function display(entry,info){
   const label=entry.geteilt===null?'Freigabe prüfen':entry.geteilt?'Lernzettel freigegeben':'Kein Lernzettel freigegeben';
   info.textContent=snDat(entry.tag)+' · '+label;
  }
  function count(){
   const pending=d.bearbeitet.filter(x=>x.geteilt===false).length;
   const unknown=d.bearbeitet.filter(x=>x.geteilt===null).length;
   head.textContent='Meine Bögen · '+d.bearbeitet.length+(pending?' · '+pending+' ohne Freigabe':'')+(unknown?' · '+unknown+' prüfen':'');
  }
  root.jqStatus=(team,id,quarter,shared)=>{
   if(!valid()||team!==m||quarter!==d.quartal||![true,false,null].includes(shared))return;
   const entry=d.bearbeitet.find(x=>x.id===id);
   if(!entry)return;
   entry.geteilt=shared;display(entry,fields.get(id));count();filterRows();
  };
  count();
  archive.append(head);
  if(d.bearbeitet.length>4||find.value)archive.append(find);
  archive.append(filter,empty);
  for(const entry of d.bearbeitet){
   const b=document.createElement('button'),name=document.createElement('strong'),info=document.createElement('small');
   b.type='button';name.textContent=entry.name;
   fields.set(entry.id,info);display(entry,info);
   b.append(name,info);
   b.onclick=()=>{if(valid()&&b.isConnected)svtSpielerModal(entry.id)};
   archive.append(b);
  }
  filterRows();list.after(archive);
 }
 const search=document.createElement('input');
 let moreOpen=!!(resume&&previousView.more);
 if(rows.length>4||rows.length>1&&resume&&previousView.query&&matchesFor(previousView.query).length){
  search.type='search';search.className='jq-suche';search.autocomplete='off';
  search.placeholder='Offene Bögen durchsuchen';search.setAttribute('aria-label',search.placeholder);
  if(resume&&previousView.query&&matchesFor(previousView.query).length)search.value=previousView.query;
  search.oninput=()=>{if(valid())show()};
  list.before(search);
 }
 function show(){
  const today=rows.filter(x=>picked.has(x.id));
  const todo=rows.filter(x=>!deferred.has(x.id)&&!picked.has(x.id));
  const later=rows.filter(x=>deferred.has(x.id));
  const row=(x,wait=false)=>'<div class="jq-person"><button type="button" data-id="'+snE(x.id)+'">'+snE(x.name)+'</button>'+
   '<button type="button" data-pick="'+snE(x.id)+'" aria-pressed="'+picked.has(x.id)+'" aria-label="'+snE(x.name)+' heute beobachten">'+(picked.has(x.id)?'Lösen':'Heute')+'</button>'+
   '<button type="button" data-move="'+snE(x.id)+'" aria-label="'+snE(x.name)+(wait?' wieder einplanen':' später beobachten')+'">'+(wait?'Zurück':'Später')+'</button></div>';
  const query=fold(search.value.trim());
  if(query){
   const matches=matchesFor(query);
   list.innerHTML='<p role="status">'+(matches.length===0?'Kein offener Bogen gefunden.':matches.length===1?'Ein offener Bogen':matches.length+' offene Bögen')+'</p>'+
    matches.map(x=>row(x,deferred.has(x.id))).join('');
   return;
  }
  const n=Math.min(Math.max(0,week-today.length),todo.length);
  list.innerHTML=!d.offen?'<p>Du hast alle Bögen für dieses Quartal ausgefüllt.</p>':
   (completed===null?'':'<p class="jq-wochenstand">Diese Woche · '+completed+' von '+target+' geplanten Bögen ausgefüllt</p>')+
   '<p role="status">'+(today.length?'Heute ausgewählt · '+today.length:!week?'Wochenziel erreicht. Die übrigen Bögen bleiben zugänglich.':n?(completed===null?(days<=7?'Bis Quartalsende beobachten · ':'In den nächsten sieben Tagen beobachten · '):'Diese Woche noch beobachten · ')+n:'Heute ist niemand mehr eingeplant.')+'</p>'+
   '<p>„Heute“ setzt Spieler nach oben. Deine Auswahl gilt nur in dieser Ansicht.</p>'+
   today.map(x=>row(x)).join('')+
   (today.length&&n?'<h4>Diese Woche noch offen · '+n+'</h4>':'')+
   todo.slice(0,n).map(x=>row(x)).join('')+
   (todo.length>n?'<details><summary>Danach · '+(todo.length-n)+'</summary>'+todo.slice(n).map(x=>row(x)).join('')+'</details>':'')+
   (later.length?'<h4>Noch beobachten · '+later.length+'</h4>'+later.map(x=>row(x,true)).join(''):'');
  const more=list.querySelector('details');
  if(more){
   more.open=moreOpen;
   more.ontoggle=()=>{if(more.isConnected)moreOpen=more.open};
  }
 }
 show();
 list.onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn||!valid())return;
  if(btn.dataset.id){svtSpielerModal(btn.dataset.id);return}
  if(btn.dataset.pick!==undefined){
   const person=rows.find(x=>String(x.id)===btn.dataset.pick);
   if(!person)return;
   deferred.delete(person.id);
   if(picked.has(person.id))picked.delete(person.id);else picked.add(person.id);
   show();
   const target=[...list.querySelectorAll('[data-pick]')].find(el=>el.dataset.pick===btn.dataset.pick);
   if(target?.closest('details'))target.closest('details').open=true;
   target?.focus();
   return;
  }
  const x=rows.find(x=>String(x.id)===btn.dataset.move);
  if(!x)return;
  picked.delete(x.id);
  if(deferred.has(x.id))deferred.delete(x.id);else deferred.add(x.id);
  show();
  const next=search.value.trim()?[...list.querySelectorAll('[data-move]')].find(el=>el.dataset.move===btn.dataset.move):list.querySelector(':scope > .jq-person [data-id]');
  next?.focus({preventScroll:true});
 };
 return;
 }
 const attendance=()=>{
  const t=d.training;
  if(!t||![t.erfasst,t.dabei].every(n=>Number.isSafeInteger(n)&&n>=0)||t.dabei>t.erfasst)return '';
  const total=Number.isSafeInteger(t.termine)&&t.termine>=t.erfasst?t.termine:null;
  const breakdown=[t.spaet,t.abwesend].every(n=>Number.isSafeInteger(n)&&n>=0)&&t.spaet<=t.dabei&&t.abwesend+t.dabei===t.erfasst;
  const missing=total===null?null:total-t.erfasst;
  const graph=total&&breakdown?'<div class="jq-anteile" aria-hidden="true">'+[t.dabei,t.abwesend,missing].map((n,i)=>n?'<i data-art="'+i+'" style="flex:'+n+'"></i>':'').join('')+'</div>':'';
  return '<section class="jq-teilnahme"><strong>Training im Quartal</strong>'+graph+'<p>'+
   (t.erfasst?t.dabei+' von '+t.erfasst+' erfassten Terminen dabei':total===0?'Keine Teamtrainings bis heute':'Noch keine Teilnahme erfasst')+'</p>'+
   (breakdown&&t.erfasst?'<small>Davon '+t.spaet+' verspätet dabei · '+t.abwesend+' abwesend</small>':'')+
   (missing?'<p>'+missing+(missing===1?' Teamtermin ohne Eintrag':' Teamtermine ohne Eintrag')+' für diesen Spieler. Das zählt nicht als Abwesenheit.</p>':'')+'</section>';
 };
 const ownRow=d.verlauf.find(x=>x.meins&&x.team===m&&x.bogen.quartal===d.quartal);
 const current=ownRow?.bogen;
 const ab=['a','b'].includes(m);
 const select=(k,t,opts)=>'<label>'+t+'<select required name="'+k+'"><option value="">Bitte auswählen</option>'+Object.entries(opts).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select></label>';
 const extra=ab?select('typ','Rolle',{feld:'Feld',tor:'Tor'})+select('kontext','Wo beobachtet?',{training:'Training',spiel:'Spiel',beides:'Training und Spiel'})+select('szenen','Grundlage',{eins:'Eine Szene',mehrere:'Mehrere Szenen'})+select('intensitaet','Wie hat der Spieler das vereinbarte Tempo umgesetzt?',JQ_TEMPO):'';
 const field=(k,label)=>'<label>'+label+(JQ_FRAGEN[k]?'<select required name="'+k+'"><option value="">Bitte auswählen</option>'+Object.entries(JQ_STUFEN).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select>':'<textarea required maxlength="300" rows="2" name="'+k+'"></textarea>')+'</label>';
 root.innerHTML='<h3>'+(m==='a'?'U19 · Verantwortung im Spiel':m==='b'?'U17 · Eigene Lösungen finden':'Entwicklung')+'</h3>'+
 attendance()+jqVergleich(d,m)+(d.trainer?'<details><summary>'+title+' · '+(current?'Bearbeiten':'Ausfüllen')+'</summary><p>Aktuelle Einschätzungen anderer Trainer siehst du erst nach deiner eigenen. Für Trainerteam und Jugendleitung, auch nach einem Teamwechsel. Keine Gesundheitsdaten. Private Notizen bleiben getrennt.</p><form autocomplete="off">'+extra+Object.entries({...jqFragen(m,current?.typ),...JQ_TEXT}).map(x=>field(...x)).join('')+'<button>Quartalsbogen speichern</button><p role="status"></p></form></details>':'')+
 d.verlauf.map(({bogen:b,von,am,team:bTeam})=>'<details><summary>'+q(b.quartal)+' · '+snE(von)+' · '+snDat(am)+'</summary>'+(b.typ?'<p>'+snE(bTeam.toUpperCase())+' · '+(b.typ==='tor'?'Tor':'Feld')+' · '+snE(({spiel:'Spiel',training:'Training',beides:'Training und Spiel'})[b.kontext]||'')+' · Tempo '+snE(JQ_TEMPO[b.intensitaet]||JQ_TEMPO.offen)+'</p>':'')+Object.entries({...JQ_TEXT,...jqFragen(bTeam,b.typ)}).map(([k,t])=>'<p><small>'+t+'</small><br>'+snE(JQ_FRAGEN[k]?JQ_STUFEN[b[k]]:b[k])+'</p>').join('')+'</details>').join('');
 jqZettel(root,m,sid,d,valid);
 const form=root.querySelector('form');if(!form)return;
 if(ab){
  const last=d.verlauf.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal<d.quartal)
   .sort((a,b)=>b.bogen.quartal.localeCompare(a.bogen.quartal))[0]?.bogen;
  if(last){
   const review=document.createElement('details'),head=document.createElement('summary');
   review.className='jq-vorhaben';
   head.textContent='Mein letzter Bogen · '+q(last.quartal);
   review.append(head);
   for(const [k,label] of [['stimme','Wunsch des Spielers'],['ziel','Trainingsziel'],['versuch','Geplanter Rollenwechsel']]){
    if(typeof last[k]!=='string'||!last[k].trim())continue;
    const line=document.createElement('p'),strong=document.createElement('strong');
    strong.textContent=label;line.append(strong,document.createElement('br'),document.createTextNode(last[k]));
    review.append(line);
   }
   if(review.childElementCount>1){
    const prompt=document.createElement('p');
    prompt.textContent=m==='a'?'Kam es zum Rollenwechsel? Falls ja, welche Entscheidung hat der Spieler selbst übernommen?':'Habt ihr die Position ausprobiert? Falls ja, wie hat sie sich für den Spieler angefühlt?';
    review.append(prompt);form.before(review);
   }
  }
 }
 const advice=document.createElement('aside');
 advice.setAttribute('aria-live','polite');
 form.elements.namedItem('versuch').parentElement.before(advice);
 const suggest=()=>{
   const value=k=>form.elements.namedItem(k).value;
   const safe=k=>['selbst','druck'].includes(value(k));
   if(ab)for(const [k,t] of Object.entries(jqFragen(m,value('typ'))))form.elements.namedItem(k).parentElement.firstChild.textContent=t;
   if(ab&&(!value('typ')||value('szenen')!=='mehrere')){
     advice.textContent='Beobachte die bisherige Rolle in mehreren Szenen. Frag den Spieler, welche Aufgabe er ausprobieren möchte.';
     return;
   }
   const hint=value('typ')==='tor'?'Ändert die Höhe der Abwehrlinie. Von wo kann der Torwart einen Rückpass sicher annehmen und weiterspielen?':safe('blick')&&safe('frei')?'Im Zentrum ausprobieren. Findet der Spieler vor dem Zuspiel eine offene Seite und danach eine Anschlussaktion?':
     safe('duell')&&safe('ball')?'Auf dem Flügel ausprobieren. Wann entscheidet sich der Spieler für ein Dribbling, wann für den Pass?':
     safe('team')&&safe('blick')?'Im Spielaufbau ausprobieren. Erkennt das Kind nach Ballgewinn eine freie Anspielstation?':
     'Zwei Rollen im kleinen Spiel tauschen. Wo bietet sich der Spieler öfter an und welche Aufgabe macht ihm Spaß?';
   advice.textContent='Idee für zwei kurze Spielrunden. '+hint+' Frag danach, was sich leichter angefühlt hat.';
 };
 if(current)for(const e of form.elements)if(e.name)e.value=current[e.name]||'';
 if(ab){
  const role=form.elements.namedItem('typ'),drafts=new Map();
  let previous=role.value;
  const fields=Array.from(form.elements).filter(el=>el.name&&el!==role);
  role.addEventListener('change',()=>{
   if(!valid()||previous===role.value)return;
   drafts.set(previous,fields.map(el=>el.value));
   previous=role.value;
   const values=drafts.get(previous);
   fields.forEach((el,i)=>{el.value=values?.[i]??''});
   form.querySelector('[role=status]').textContent='Nur die ausgewählte Rolle wird gespeichert.';
  });
 }
 form.addEventListener('change',suggest);
 suggest();
 let version=ownRow?.am??null;
 const inputs=Array.from(form.elements).filter(el=>el.name);
 const unlock=()=>{delete form.dataset.saving;inputs.forEach(el=>el.disabled=false);form.querySelector('button').disabled=false};
 form.onsubmit=async e=>{
 e.preventDefault();if(!valid())return;
 if(form.dataset.saving||!form.isConnected)return;
 const btn=form.querySelector('button');btn.disabled=true;
 try{
 form.dataset.saving='1';
 const draft=Object.fromEntries(new FormData(form));
 inputs.forEach(el=>el.disabled=true);
 const outcome=await render({...draft,quartal:d.quartal,stand:version});
 if(outcome==='konflikt'&&valid()&&form.isConnected){
  const msg=form.querySelector('[role=status]');
  msg.textContent='Du hast diesen Bogen inzwischen geändert. Vergleiche beide Fassungen, bevor du speicherst.';
  const refresh=document.createElement('button');
  refresh.type='button';refresh.textContent='Entwurf verwerfen und aktuellen Bogen laden';
  refresh.onclick=async()=>{
   if(!valid()||!form.isConnected||refresh.disabled)return;
   refresh.disabled=compare.disabled=true;panel.replaceChildren();compare.hidden=false;
   try{await render()}catch{refresh.disabled=compare.disabled=false;refresh.textContent='Erneut laden'}
  };
  const compare=document.createElement('button'),panel=document.createElement('span');
  compare.type='button';compare.textContent='Änderungen vergleichen';
  const usable=()=>valid()&&form.isConnected&&panel.isConnected;
  compare.onclick=async()=>{
   if(!usable()||compare.disabled)return;
   compare.disabled=refresh.disabled=true;panel.textContent='Wird geladen …';
   try{
    const live=await svtRpc('jq_profil',{p_m:m,p_s:sid,p_bogen:null});
    if(!usable())return;
    const matches=live?.verlauf?.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal===d.quartal);
    if(!live?.trainer||live.quartal!==d.quartal||matches?.length!==1||!Number.isFinite(Date.parse(matches[0].am)))throw Error();
    const latest=matches[0],choices=[];
    panel.replaceChildren();
    const otherRole=ab&&latest.bogen.typ!==draft.typ;
    if(otherRole)panel.textContent='Die Rollen unterscheiden sich. Vergleiche die Angaben getrennt. Du kannst den aktuellen Bogen neu laden.';
    for(const input of inputs){
     const key=input.name,value=latest.bogen[key]??'';
     if(value===draft[key]&&!otherRole)continue;
     const describe=v=>Array.from(input.options||[]).find(o=>o.value===v)?.textContent||v||'Keine Angabe';
     const field=document.createElement('span');field.className='jq-diff';
     const heading=document.createElement('strong');heading.textContent=input.parentElement.firstChild.textContent;
     field.append(heading);
     for(const [label,v] of [['Dein Entwurf',draft[key]],['Gespeichert',value]]){
      const line=document.createElement('span');line.textContent=label+' · '+describe(v);field.append(line);
     }
     if(!otherRole){
      const select=document.createElement('select');select.setAttribute('aria-label',heading.textContent);
      select.add(new Option('Auswählen',''));select.add(new Option('Entwurf behalten','draft'));select.add(new Option('Gespeicherten Wert übernehmen','latest'));
      choices.push({select,input,value});field.append(select);
     }
     panel.append(field);
    }
    compare.hidden=true;
    if(otherRole)return;
    const apply=document.createElement('button');apply.type='button';
    apply.textContent=choices.length?'Entwurf aktualisieren':'Mit aktuellem Stand weiterarbeiten';
    const update=()=>{apply.disabled=choices.some(c=>!c.select.value)};
    for(const c of choices)c.select.onchange=update;
    update();panel.append(apply);
    apply.onclick=()=>{
     if(!usable()||apply.disabled||choices.some(c=>!c.select.value))return;
     for(const c of choices)if(c.select.value==='latest')c.input.value=c.value;
     version=latest.am;unlock();suggest();
     msg.textContent='Entwurf aktualisiert. Prüfe deine Angaben und speichere den Bogen.';
     (choices[0]?.input||btn).focus();
    };
   }catch{if(usable())panel.textContent='Vergleich nicht verfügbar. Dein Entwurf bleibt erhalten.'}
   finally{compare.disabled=refresh.disabled=false}
  };
  msg.append(compare,panel,refresh);return;
 }
 if(!valid())return;
 kToast('Quartalsbogen gespeichert');
 const old=document.querySelector('#panel-teams .jq-profil:has(.jq-plan)');
 old?.jqRefresh?.();
 }catch{unlock();form.querySelector('[role=status]').textContent='Nicht gespeichert. Prüfe alle Felder, das Quartal und deine Verbindung.'}
 };
 }
 try{await render()}catch{if(valid())root.textContent='Entwicklungsbogen derzeit nicht verfügbar.'}
}

function jqFragen(m,typ){
 if(typ==='tor')return {
  ball:'Wird der Rückpass in freien Raum mitgenommen?',
  blick:'Wird vor dem Rückpass geprüft, wo Druck entsteht?',
  duell:'Wird im Eins gegen eins der Winkel rechtzeitig verkürzt?',
  frei:'Bietet sich der Torwart in einem offenen Passwinkel an?',
  team:m==='a'?'Wie wird die letzte Linie bei Ballverlust organisiert?':'Wie wird ein freier Mitspieler angesprochen?',
  lernen:'Wird die Ausgangsposition nach einem Hinweis angepasst?'};
 if(m==='a')return {
  ball:'Bereitet der erste Kontakt die nächste Aktion unter Druck vor?',
  blick:'Wird vor der Annahme eine zweite Passoption erkannt?',
  duell:'Passt die Wahl zwischen Stellen, Verzögern und Zugriff zur Absicherung?',
  frei:'Entsteht nach dem Pass ein neuer Winkel für den dritten Spieler?',
  team:'Wird nach Ballverlust abgesichert oder gemeinsam nachgesetzt?',
  lernen:'Gelingt der vereinbarte Rollenwechsel bei verändertem Gegnerdruck?'};
 if(m==='b')return {
  ball:'Führt der erste Kontakt aus dem Druck?',
  blick:'Schaut der Spieler vor dem Zuspiel in den freien Raum?',
  duell:'Erkennt er, wann er ins Dribbling gehen oder abspielen kann?',
  frei:'Zeigt er sich nach dem Abspiel wieder?',
  team:'Hilft er nach Ballverlust dem nächsten Mitspieler?',
  lernen:'Probiert er den besprochenen Lösungsweg in der nächsten Szene?'};
 return JQ_FRAGEN;
}
function jqTorThemen(m){
 return {ball:'Rückpass mitnehmen',blick:'Druck vor dem Rückpass',duell:'Winkel verkürzen',frei:'Passwinkel anbieten',
  team:m==='a'?'Abwehr organisieren':'Mitspieler ansprechen',lernen:'Position anpassen'};
}
function jqSzene(m,typ,k){
 const tor=typ==='tor',a=m==='a';
 const impulses=tor?{
  ball:['Rückpass mit einem anlaufenden Gegner',a?'Welche Anschlussoption hast du mit dem ersten Kontakt offengehalten?':'Wohin konntest du den Ball mitnehmen?'],
  blick:['Kurz bevor der Verteidiger zurückspielt',a?'Woran hast du erkannt, von welcher Seite der Druck kommt?':'Wo war der nächste Gegner, bevor der Ball kam?'],
  duell:['Ein Angreifer läuft allein auf das Tor zu',a?'Was hat für dich den Moment zum Herauskommen bestimmt?':'Wann bist du dem Angreifer entgegengegangen?'],
  frei:['Ein Mitspieler am Ball wird seitlich zugestellt',a?'Wie hast du deinen Passwinkel verändert, als der Gegner nachgerückt ist?':'Wo konnte dein Mitspieler dich gut anspielen?'],
  team:['Ballverlust vor der Abwehr',a?'Welche Lücke hast du gesehen und wie konntest du die Abwehr darauf hinweisen?':'Wem hast du etwas zugerufen und was hast du gesagt?'],
  lernen:['Eine ähnliche Szene nach einem Hinweis zur Stellung',a?'Wie hat sich deine Position zum Ball und zur letzten Linie verändert?':'Wo standest du beim zweiten Versuch?']
 }:{
  ball:['Zuspiel mit Gegner im Rücken',a?'Welche nächste Aktion war nach deinem ersten Kontakt möglich?':'Auf welcher Seite hattest du Platz?'],
  blick:['Unmittelbar vor einer Ballannahme im Mittelfeld',a?'Welche zweite Anspielstation war für dich sichtbar?':'Was hast du vor dem Zuspiel gesehen?'],
  duell:a?['Gegner dribbelt auf dich zu','Wie hat die Absicherung hinter dir deine Entscheidung beeinflusst?']:['Du hast den Ball vor einem Gegner','Was sprach für das Dribbling, was für den Pass?'],
  frei:['Direkt nach dem eigenen Pass',a?'Welchen Passweg konntest du für einen dritten Spieler öffnen?':'Wo warst du wieder anspielbar?'],
  team:['Die eigene Mannschaft verliert den Ball',a?'Woran hast du erkannt, ob du nachsetzen oder absichern solltest?':'Wem konntest du in dem Moment helfen?'],
  lernen:['Die nächste ähnliche Szene nach einer Absprache',a?'Wie hat sich deine Aufgabe verändert, als der Gegner früher angelaufen ist?':'Was hast du diesmal anders probiert?']
 };
 return impulses[k];
}
function jqVergleich(d,m){
 const own=d.verlauf.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal<=d.quartal)
  .sort((x,y)=>y.bogen.quartal.localeCompare(x.bogen.quartal));
 const a=own[0]?.bogen;
 if(!['a','b'].includes(m)||!['tor','feld'].includes(a?.typ)||!['spiel','training','beides'].includes(a.kontext))return '';
 const same=x=>x.team===m&&x.bogen?.typ===a.typ&&x.bogen.kontext===a.kontext&&x.bogen.szenen==='mehrere';
 const b=own.find(x=>same(x)&&x.bogen.quartal<a.quartal)?.bogen;
 const names=a.typ==='tor'?jqTorThemen(m):{ball:'Erster Kontakt',blick:'Orientierung',duell:'Duell',frei:'Anbieten',team:'Zusammenspiel',lernen:'Umsetzung'};
 const keys=Object.keys(names),seen=v=>['begleitet','selbst','druck'].includes(v);
 const several=a.szenen==='mehrere';
 const compared=keys.filter(k=>several&&b&&seen(a[k])&&seen(b[k]));
 const other=a.quartal===d.quartal?d.verlauf.filter(x=>x.meins===false&&same(x)&&x.bogen.quartal===a.quartal):[];
 const different=keys.filter(k=>several&&seen(a[k])&&other.some(x=>seen(x.bogen[k])&&x.bogen[k]!==a[k]));
 const questions=jqFragen(m,a.typ);
 const context={spiel:'Spiel',training:'Training',beides:'Training und Spiel'}[a.kontext];
 const period=q=>'Q'+Math.ceil(Number(q.slice(5,7))/3)+' '+snE(q.slice(0,4));
 // The last coaching goal may be newer than the last comparable rating.
 const pending=a.quartal<d.quartal;
 const previous=own.find(x=>x.bogen.quartal<d.quartal)?.bogen;
 const question=m==='a'?'Welche Entscheidung hast du in der Szene getroffen? Was würdest du heute anders machen?':'Wann hat es zuletzt geklappt? Was hat dir dabei geholfen?';
 const unseen=d.trainer===true&&!pending?keys.filter(k=>a[k]==='offen'):[];
 // Nur vergleichbare Bögen berücksichtigen. Keine fremde Stufe vorgeben.
 const covered=k=>other.some(x=>x.meins===false&&seen(x.bogen[k]));
 const joint=unseen.some(covered)&&unseen.some(k=>!covered(k));
 if(joint)unseen.sort((l,r)=>Number(covered(l))-Number(covered(r)));
 const watch=unseen.length?'<details class="jq-beobachten"><summary>Nächste Beobachtung · '+unseen.length+' offen</summary>'+
  '<p>Such dir eine Situation aus. Beobachte sie mehrmals, bevor du den Bogen ergänzt. Ein offener Punkt sagt nichts über das Können aus.</p>'+
  unseen.map(k=>{
   const [scene,ask]=jqSzene(m,a.typ,k);
   const hint=joint&&!covered(k)?'<small>Im Trainerteam noch offen</small><br>':'';
   return '<details><summary>'+hint+snE(names[k])+'</summary><strong>'+snE(scene)+'</strong><p>'+snE(questions[k])+'</p>'+
    '<p><small>Frag den Spieler</small><br>'+snE(ask)+'</p></details>';
  }).join('')+'</details>':'';
 const roleTrial=previous?.versuch&&d.trainer===true?'<details class="jq-rolle"><summary>Positionsversuch nachbesprechen</summary>'+
  '<dl>'+[['Ausgangsrolle',previous.rolle],['Geplant in '+period(previous.quartal),previous.versuch],
   ['Lernwunsch damals',previous.stimme],['Beobachtet in '+period(d.quartal),pending?null:a.rolle],
   ['Lernwunsch heute',pending?null:a.stimme]].filter(([,v])=>v).map(([label,v])=>'<dt>'+label+'</dt><dd>'+snE(v)+'</dd>').join('')+'</dl>'+
  '<p>'+(m==='a'?'Welche Aufgabe hat dir mehr Möglichkeiten eröffnet? Beschreib eine Situation, in der du dich anders entschieden hast.':'Wo bist du leichter ins Spiel gekommen? Zeig mir eine Szene, die dir Spaß gemacht hat.')+'</p>'+
  (pending?'<small>Halte bei der Rolle fest, was ihr tatsächlich ausprobiert habt. Falls der Versuch noch offen ist, vermerke das dort.</small>':'')+'</details>':'';
 const check=previous?.ziel&&d.trainer===true?'<section class="jq-zielblick"><small>Dein Ziel aus '+period(previous.quartal)+'</small>'+
  '<strong>'+snE(previous.ziel)+'</strong>'+
  (pending?'<p>Dein Bogen für '+period(d.quartal)+' ist noch offen. Beobachte das Ziel in mehreren Szenen.</p>':
   '<p>Dein Bogen für '+period(d.quartal)+' liegt vor. Besprecht gemeinsam, was sich verändert hat.</p>')+
  '<details><summary>Frage für das Gespräch</summary><p>'+question+'</p></details>'+roleTrial+'</section>':'';
 // Only the signed-in coach's own observations in comparable settings.
 const history=own.filter(same).filter((x,i,all)=>all.findIndex(y=>y.bogen.quartal===x.bogen.quartal)===i).reverse();
 const goals=history.filter(({bogen:v})=>typeof v.ziel==='string'&&v.ziel.trim());
 const scene=v=>{
  const fields=[['Beobachtete Stärke',v.staerke],['Aufgabe und Position',v.rolle],['Lernwunsch',v.stimme]]
   .filter(([,value])=>typeof value==='string'&&value.trim());
  return fields.length?'<details class="jq-szene"><summary>Zum Gespräch</summary>'+
   fields.map(([label,value])=>'<p><b>'+label+'</b><br>'+snE(value.trim())+'</p>').join('')+'</details>':'';
 };
 const goalHistory=d.trainer===true&&goals.length>=2?'<details class="jq-ziele"><summary>Deine Ziele im Verlauf</summary>'+
  '<p>'+context+' · '+(a.typ==='tor'?'Tor':'Feld')+' · Deine Einträge aus Quartalen mit mehreren Beobachtungen.</p>'+
  '<ol>'+goals.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+snE(v.ziel.trim())+'</span>'+scene(v)+'</li>').join('')+'</ol>'+
  '<p>'+(m==='a'?'Welches Ziel setzt du inzwischen selbstständig um? Zeig mir an einer Szene, woran du das merkst.':'Was klappt jetzt leichter als früher? Erzähl mir von einem Moment, in dem es geklappt hat.')+'</p></details>':'';
 const tempoRows=history.filter(({bogen})=>['passend','dosiert','wechselnd'].includes(bogen.intensitaet));
 const tempo=d.trainer===true&&tempoRows.length>=2?'<details class="jq-tempo"><summary>Vereinbartes Tempo im Verlauf</summary>'+
  '<p>Deine Beobachtungen · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+
  '<ol>'+tempoRows.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_TEMPO[v.intensitaet]+'</span></li>').join('')+'</ol>'+
  '<small>Bewusst reduziertes Tempo ist keine Abwertung. Nur Quartale mit mehreren beobachteten Szenen sind aufgeführt.</small>'+
  '<p>'+(m==='a'?'Frag nach einer Szene, in der der Spieler sein Tempo selbst gesteuert hat. Woran hat er die Entscheidung festgemacht?':'Frag den Spieler, wann er das abgesprochene Tempo gut halten konnte. Was hat ihm dabei geholfen?')+'</p></details>':'';
 const tracks=keys.map(k=>{
  const entries=history.filter(x=>seen(x.bogen[k]));
  if(entries.length<2)return '';
  const lines=entries.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_STUFEN[v[k]]+'</span></li>').join('');
  return '<details><summary>'+names[k]+'</summary><p>'+snE(questions[k])+'</p><ol>'+lines+'</ol></details>';
 }).join('');
 const timeline=tracks&&history.length>2?'<details class="jq-lang"><summary>Verlauf nach Bereich</summary><p>Deine Beobachtungen aus mehreren Szenen · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'. Quartale ohne vergleichbare Beobachtung fehlen.</p>'+tracks+'</details>':'';
 const rows=compared.map(k=>'<div><dt>'+names[k]+'</dt><dd><span>'+JQ_STUFEN[b[k]]+'</span><span>'+(a[k]===b[k]?'Unverändert':JQ_STUFEN[a[k]])+'</span></dd></div>').join('');
 const compare=rows?(b.ziel&&(!check||previous!==b)?'<p>Damals als Ziel festgehalten<br><strong>'+snE(b.ziel)+'</strong></p>':'')+
  '<div class="jq-perioden"><span>'+period(b.quartal)+'</span><span>'+period(a.quartal)+'</span></div><dl>'+rows+'</dl><small>'+compared.length+' von 6 Bereichen in beiden Quartalen beobachtet.</small>':
  '<p>'+(several&&b?'Keine gemeinsamen Beobachtungen für '+period(b.quartal)+' und '+period(a.quartal)+'.':'Für einen Vergleich fehlen mehrere Szenen aus zwei passenden Quartalen.')+'</p>';
 // Ein offenes Feld ist keine Bewertung. Nur eigene, gleichartige Beobachtungen vergleichen.
 const gaps=several&&b&&!pending&&d.trainer===true?keys.flatMap(k=>{
  if(!seen(a[k])||seen(b[k]))return [];
  const older=own.find(x=>same(x)&&x.bogen.quartal<b.quartal&&seen(x.bogen[k]))?.bogen;
  if(!older)return [];
  const prompt=m==='a'?'Was war in den beiden Situationen anders? Welche Lösung willst du im nächsten Spiel ausprobieren?':'Erinnerst du dich an eine Szene dazu? Was hat dir geholfen?';
  return ['<details><summary>'+names[k]+'</summary><ol>'+
   [older,a].map(v=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_STUFEN[v[k]]+'</span></li>').join('')+
   '</ol><p>'+snE(questions[k])+'</p><p><strong>Im Gespräch</strong><br>'+prompt+'</p></details>'];
 }):[];
 const extra=gaps.length?'<section class="jq-luecken"><strong>Früher beobachtet</strong><p>Für '+period(b.quartal)+' fehlt hier eine Einschätzung. Du siehst jeweils deine letzte vergleichbare Beobachtung vor diesem Quartal.</p>'+gaps.join('')+'</section>':'';
 function sceneFor(k){
  const [scene,ask]=jqSzene(m,a.typ,k);
  return '<details class="jq-szene"><summary>Gemeinsam beobachten<br>'+snE(scene)+'</summary>'+
   '<p>'+snE(questions[k])+'</p><p><strong>Frag den Spieler</strong><br>'+snE(ask)+'</p></details>';
 }
 const tandem=d.trainer===true&&!pending&&several?keys.flatMap(k=>{
  if(!seen(a[k]))return [];
  const levels=other.filter(x=>x.meins===false&&seen(x.bogen[k])).map(x=>x.bogen[k]);
  if(!levels.length)return [];
  const unique=['begleitet','selbst','druck'].filter(level=>levels.includes(level));
  const agrees=unique.every(v=>v===a[k]);
  return [{agrees,html:'<li><strong>'+names[k]+'</strong><span>'+(agrees?'Gleiche Einschätzung':'Unterschiedlich')+'</span>'+
   '<p>Du · '+snE(JQ_STUFEN[a[k]])+'</p><p>Weitere Beobachtungen · '+unique.map(v=>snE(JQ_STUFEN[v])).join(' / ')+'</p>'+(agrees?'':sceneFor(k))+'</li>'}];
 }):[];
 const pairView=tandem.length?'<details class="jq-abgleich"><summary>Im Trainerteam vergleichen'+(different.length?'<br>'+different.length+(different.length===1?' Unterschied':' Unterschiede'):'')+'</summary>'+
  '<p>'+period(a.quartal)+' · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+
  '<ul>'+tandem.sort((x,y)=>Number(x.agrees)-Number(y.agrees)).map(x=>x.html).join('')+'</ul>'+
  '<small>Nur Bereiche mit mehreren Szenen und mindestens zwei Einschätzungen. Gleiche Stufen werden einmal genannt.</small></details>':'';
 const follow=different.length&&!tandem.length?'<h4>Gemeinsam beobachten</h4><p>Ihr habt unterschiedliche Eindrücke. Schaut euch dieselbe Szene an und fragt den Spieler, was er wahrgenommen hat.</p>'+
  different.map(k=>'<p><strong>'+names[k]+'</strong><br>'+snE(questions[k])+'</p>').join(''):'';
 return '<aside class="jq-vergleich">'+check+'<strong>Dein Vergleich · '+period(a.quartal)+'</strong><p>'+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+watch+compare+extra+pairView+goalHistory+tempo+timeline+follow+'</aside>';
}
function jqZettel(root,m,sid,d,valid){
 if(!jqZettel.schutz){
  const ausblenden=()=>document.querySelectorAll('.jq-rueckblick[open]').forEach(past=>{
   past.open=false;past.dispatchEvent(new Event('jq-leeren'));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ausblenden()});
  window.addEventListener('pagehide',ausblenden);
  window.addEventListener('sv-native-pause',ausblenden);
  window.addEventListener('sv-app-active',e=>{if(e.detail===false)ausblenden()});
  jqZettel.schutz=true;
 }
 if(!d.trainer||!['a','b'].includes(m))return;
 for(const x of d.verlauf.filter(x=>x.meins&&x.team===m)){
 const el=document.createElement('details'),q=x.bogen.quartal;
 el.innerHTML='<summary>Lernzettel ab '+snDat(q)+'</summary>'+
 (q===d.quartal?'<p>Erst mit deiner Freigabe sieht der Spieler beide Sätze und die gewählte Übung. Sie ersetzen den bisherigen Zettel im Quartal.</p><label>Das ist dir gelungen<textarea maxlength="240"></textarea></label><label>Das probierst du als Nächstes<textarea maxlength="240"></textarea></label><button type="button" data-an>Für Spieler freigeben</button>':'')+
 '<button type="button" data-aus>Freigabe zurücknehmen</button><p role="status"></p>';
 root.append(el);
 el.className='jq-zettel';
 if(q===d.quartal)el.classList.add('jq-aktuell');
 const status=el.querySelector('p[role=status]');
 el.querySelector('summary').after(status);
 const remove=el.querySelector('[data-aus]'),publish=el.querySelector('[data-an]');
 if(publish){
  const past=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('div');
  past.className='jq-rueckblick';head.textContent='Mein letztes freigegebenes Ziel';
  body.setAttribute('role','status');past.append(head,body);status.after(past);
  let request=0,expiry;
  const clear=()=>{request++;clearTimeout(expiry);body.replaceChildren()};
  el.addEventListener('toggle',()=>{if(!el.open){past.open=false;clear()}});
  past.addEventListener('jq-leeren',clear);
  const readPast=async()=>{
   clear();
   if(document.hidden||!past.isConnected||!past.open||!el.open||!valid())return;
   const id=request,active=()=>valid()&&id===request&&past.isConnected&&past.open&&el.open;
   body.textContent='Ziel wird geladen …';
   expiry=setTimeout(()=>{
    if(id!==request)return;
    clear();
    body.textContent='Keine Antwort. Zum erneuten Laden zu- und aufklappen.';
   },10000);
   try{
    const row=await svtRpc('jq_letztes_ziel',{p_m:m,p_s:sid});
    if(!active())return;
    clearTimeout(expiry);
    if(!row){body.textContent='Kein früheres Ziel für diese Mannschaft freigegeben.';return}
    if(typeof row.ziel!=='string'||!/^\d{4}-(01|04|07|10)-01$/.test(row.quartal)||row.quartal>=q)throw Error();
    const date=document.createElement('small'),goal=document.createElement('p'),question=document.createElement('p');
    date.textContent='Q'+Math.ceil(Number(row.quartal.slice(5,7))/3)+' '+row.quartal.slice(0,4);
    if(Number.isInteger(row.kw)&&row.kw>=1&&row.kw<=52&&typeof svVereinsAufgabe==='function')date.textContent+=' · '+svVereinsAufgabe(row.kw);
    goal.textContent=row.ziel;
    question.textContent=m==='a'?'Frag nach einer Spielszene. Welche Entscheidung würde der Spieler heute anders treffen?':'Lass dir einen Versuch zeigen. Was gelingt dem Spieler heute leichter?';
    body.replaceChildren(date,goal,question);
    if(Number.isInteger(row.kw)&&row.kw>=1&&row.kw<=52&&typeof SV_TECHNIKBLICK!=='undefined'&&SV_TECHNIKBLICK[row.kw-1]){
     const cue=document.createElement('p');
     cue.className='jq-technikfrage';
     cue.textContent=SV_TECHNIKBLICK[row.kw-1];
     question.textContent=m==='a'?'In welcher Spielsituation hat dir das geholfen?':'Zeig mir, was dir heute leichter fällt.';
     question.before(cue);
    }
    expiry=setTimeout(readPast,60000);
   }catch{if(active()){clearTimeout(expiry);body.textContent='Ziel gerade nicht erreichbar. Zum erneuten Laden zu- und aufklappen.'}}
  };
  past.ontoggle=readPast;
 }
 const lock=on=>el.querySelectorAll('button,textarea,select,input').forEach(t=>t.disabled=on);
 remove.hidden=true;lock(true);
 let pick=null;
 if(q===d.quartal&&typeof svVereinsAufgabe==='function'){
  const wrap=document.createElement('label');
  wrap.textContent='Übung aus dem Technikjahr · freiwillig';
  pick=document.createElement('select');pick.append(new Option('Ohne Übung',''));
  const preview=document.createElement('aside');preview.hidden=true;
  for(let w=1;w<=52;w++)pick.append(new Option('KW '+w+' · '+svVereinsAufgabe(w),String(w)));
  pick.onchange=()=>{
   reset();updateDraft();const w=Number(pick.value);preview.hidden=!w;
   preview.replaceChildren();
   if(!w)return;
   SV_WOCHEN[w-1].slice(3,6).forEach((text,i)=>{
    const line=document.createElement('div'),level=document.createElement('strong');
    level.textContent=['Einstieg','Stufe 2','Stufe 3'][i];
    line.append(level,document.createTextNode(text));preview.append(line);
   });
  };
  const search=document.createElement('input'),hits=document.createElement('div'),count=document.createElement('small');
  search.type='search';search.placeholder='Übung, KW oder Heftseite';
  search.setAttribute('aria-label','Übung im Technikjahr suchen');search.autocomplete='off';search.maxLength=60;
  hits.className='jq-treffer';count.setAttribute('role','status');
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
  const goals=[
   ['Erster Kontakt','ballannahme|annahme|erster kontakt|ruckpass',[[14,'Den ersten Kontakt ins Seitentor lenken'],[27,'Den Rückpass von der Wand stoppen'],[42,'Vom Kontrollieren zum Direktpass wechseln']]],
   ['Passspiel','passspiel|passgenauigkeit|spielaufbau',[[2,'Mit dem Innenspann durchs Hütchentor passen'],[40,'Flach mit beiden Füßen spielen'],[42,'Fünf Direktpässe an der Wand verbinden']]],
   ['Dribbling','dribbling|eins gegen eins|1 gegen 1',[[7,'Beim Dribbeln aufschauen'],[8,'Mit der Schulter täuschen und vorbeiziehen'],[46,'Das Tempo im Lauf wechseln']]],
   ['Abschluss','abschluss|torschuss|torabschluss',[[15,'Eine Torhälfte anvisieren'],[38,'Nach der Annahme das Ziel wählen'],[52,'Quer mitnehmen und abschließen']]],
   ['Balance','balance|standfestigkeit',[[16,'Beim Ballrollen auf einem Bein stehen'],[20,'Nach der Drehung sicher stehen'],[48,'Nach einem weiten Schritt das Gleichgewicht halten']]],
   ['Aufdrehen','aufdrehen|drehung',[[17,'Mit der Sohle aus der Drehung ziehen'],[20,'Den Ball nach der Drehung mitnehmen']]]
  ];
  const ideas=document.createElement('details'),title=document.createElement('summary'),choices=document.createElement('div');
  ideas.className='jq-ideen';title.textContent='Übung nach Lernziel finden';ideas.append(title,choices);
  function reset(){search.value='';ideas.open=false;filter()}
  function filter(){
   const query=clean(search.value.trim()).replace(/([aou])e/g,'$1');
   hits.replaceChildren();count.textContent='';
   const goal=goals.find(g=>g[1].split('|').includes(query));
   for(const btn of choices.children)btn.setAttribute('aria-pressed',String(btn.textContent===goal?.[0]));
   if(!query||!valid())return;
   const pageSearch=query.match(/^(?:dfb\s*)?(?:seite|s\.?)\s*0?(\d{1,2})(?:\s+(.+))?$/);
   const week=query.match(/^(?:(?:kw|woche)\s*)?(\d{1,2})$/),words=(pageSearch?pageSearch[2]||'':query).split(/\s+/);
   function add(w,why){
    const b=document.createElement('button');b.type='button';
    b.textContent='KW '+w+' · '+svVereinsAufgabe(w);
    if(why){const line=document.createElement('span');line.textContent=why;b.append(line)}
    b.onclick=()=>{if(!valid()||pick.disabled)return;pick.value=String(w);pick.onchange();pick.focus()};
    hits.append(b);
   }
   if(goal)goal[2].forEach(([w,why])=>add(w,why));
   else SV_WOCHEN.forEach(([original,,page,...steps],i)=>{
    if(pageSearch&&Number(pageSearch[1])!==page)return;
    const name=svVereinsAufgabe(i+1);
    const hay=clean(['KW '+(i+1),name,...steps].join(' ')).replace(/([aou])e/g,'$1');
    const source=clean(original).replace(/([aou])e/g,'$1');
    const fromBook=pageSearch||!week&&words.some(word=>!hay.includes(word));
    if(week?Number(week[1])!==i+1:!words.every(word=>hay.includes(word)||source.includes(word)))return;
    add(i+1,fromBook?'DFB S. '+page+(name===original?'':' · Im Heft: '+original+'. Du teilst die Vereinsübung.'):'');
   });
   count.textContent=hits.childElementCount?hits.childElementCount+(goal?' Vorschläge':' Treffer'):'Keine Treffer. Die Auswahl bleibt erhalten.';
  }
  for(const [name] of goals){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed','false');
   b.onclick=()=>{if(!valid()||pick.disabled)return;search.value=b.getAttribute('aria-pressed')==='true'?'':name;filter()};
   choices.append(b);
  }
  search.oninput=filter;
  wrap.append(pick);el.querySelector('[data-an]').before(ideas,search,count,hits,wrap,preview);
  lock(true);
 }
 let loaded=false,busy=false,stand=null,visible=null;
 const draft=document.createElement('small');
 draft.hidden=true;draft.dataset.jqDraft='';
 if(publish)publish.before(draft);
 function updateDraft(){
  if(!publish||!loaded||busy||!valid())return;
  const [gut,ziel]=Array.from(el.querySelectorAll('textarea'),t=>t.value.trim());
  const kw=Number(pick?.value)||null;
  const changed=gut!==(visible?.gut||'').trim()||ziel!==(visible?.ziel||'').trim()||kw!==(visible?.kw??null);
  const label=visible?'Der Spieler sieht noch die bisherige Fassung.':'Der Spieler sieht noch keinen Lernzettel.';
  draft.hidden=!changed;
  draft.textContent=changed?'Entwurf · '+label:'';
  const msg=changed?draft.textContent:visible?'Für den Spieler sichtbar.':'Noch kein Lernzettel freigegeben.';
  if(status.textContent!==msg)status.textContent=msg;
 }
 for(const field of el.querySelectorAll('textarea'))field.addEventListener('input',updateDraft);
 const reload=document.createElement('button');
 reload.type='button';reload.hidden=true;reload.textContent='Aktuellen Stand vergleichen';
 status.after(reload);
 const syncPlan=shared=>{
  if(valid()&&el.isConnected)document.querySelector('#panel-teams .jq-profil:has(.jq-plan)')?.jqStatus?.(m,sid,q,shared);
 };
 const readStand=row=>{
  if(row===null)return null;
  if(!row||typeof row.am!=='string'||!Number.isFinite(Date.parse(row.am))||
   typeof row.gut!=='string'||typeof row.ziel!=='string')throw Error();
  return row.am;
 };
 reload.onclick=async()=>{
  if(!valid()||busy||reload.hidden||!el.open)return;
  busy=true;lock(true);
  try{
   const row=await svtRpc('jq_eigene_freigabe',{p_m:m,p_s:sid,p_q:q});
   if(!valid()||!el.isConnected||!el.open||document.hidden)return;
   const stamp=readStand(row);
   const lines=row?[['Gelungen',row.gut],['Ziel',row.ziel],['Technikjahr',row.kw?svVereinsAufgabe(row.kw):'Ohne Übung']]:[['Freigabe','Derzeit ist kein Zettel sichtbar.']];
   if(publish)lines.push(['Dein Entwurf','Deine Eingaben bleiben stehen. Du entscheidest danach erneut über die Freigabe.']);
   if(!await svTrainingFrage('Aktueller Stand für den Spieler',lines,'Stand geprüft')||!valid()||!el.isConnected||!el.open||document.hidden)return;
   stand=stamp;visible=row;syncPlan(!!row);loaded=true;reload.hidden=true;remove.hidden=!row;
   if(publish)publish.textContent=row?'Freigabe aktualisieren':'Für Spieler freigeben';
   else{old.hidden=!row;old.textContent=row?[row.gut,row.ziel,row.kw?svVereinsAufgabe(row.kw):''].filter(Boolean).join(' · '):''}
   status.textContent=publish?'Entwurf erhalten. Bitte vor der Freigabe prüfen.':row?'Für den Spieler sichtbar.':'Zurückgezogen.';
  }catch{status.textContent='Stand nicht abrufbar. Dein Entwurf bleibt erhalten.'}
  finally{busy=false;lock(!loaded);reload.disabled=false;if(loaded)updateDraft()}
 };
 const old=document.createElement('p');old.hidden=true;remove.before(old);
 el.ontoggle=async()=>{
  if(!el.open||loaded||busy||!reload.hidden||!valid())return;
  busy=true;status.textContent='Freigabe wird geprüft …';
  try{
   const row=await svtRpc('jq_eigene_freigabe',{p_m:m,p_s:sid,p_q:q});
   if(!valid()||!el.isConnected)return;
   stand=readStand(row);visible=row;syncPlan(!!row);
   remove.hidden=!row;
   if(row&&publish){
    const fields=el.querySelectorAll('textarea');fields[0].value=row.gut;fields[1].value=row.ziel;
    if(pick){pick.value=row.kw?String(row.kw):'';pick.onchange()}
    publish.textContent='Freigabe aktualisieren';
   }else if(row){
    old.textContent=[row.gut,row.ziel,row.kw?svVereinsAufgabe(row.kw):''].filter(Boolean).join(' · ');old.hidden=false;
   }
   status.textContent=row?'Für den Spieler sichtbar.':'Noch kein Lernzettel freigegeben.';
   loaded=true;lock(false);
  }catch{status.textContent='Freigabe nicht abrufbar. Zum erneuten Prüfen schließen und öffnen.'}
  finally{busy=false}
 };
 for(const b of el.querySelectorAll('[data-an],[data-aus]'))b.onclick=async()=>{
  if(!valid()||!loaded||busy||!el.open||document.hidden||b.hidden)return;
  const an=b.hasAttribute('data-an'),[gut,ziel]=Array.from(el.querySelectorAll('textarea'),t=>t.value.trim());
  if(an&&(!gut||!ziel)){status.textContent='Bitte beide Felder ausfüllen.';return}
  const kw=an&&pick?.value?Number(pick.value):null;
  const lines=an?[['Das ist dir gelungen',gut],['Dein nächster Schritt',ziel],['Technikjahr',kw?svVereinsAufgabe(kw):'Ohne Übung']]:[['Ab '+snDat(q),'Der Spieler kann diesen Lernzettel danach nicht mehr abrufen.']];
  let stale=false;
  const invalidate=()=>{stale=true};
  const hide=()=>{if(document.hidden)invalidate()};
  el.addEventListener('toggle',invalidate);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',invalidate);
  busy=true;lock(true);
  try{
   if(!await svTrainingFrage(an?'So sieht es der Spieler':'Freigabe zurücknehmen?',lines,an?'Für Spieler freigeben':'Zurücknehmen')||!valid()||!el.isConnected)return;
   if(!el.open||document.hidden||stale){
    status.textContent='Ansicht verlassen. Keine Änderung gespeichert. Bitte erneut prüfen.';
    return;
   }
   if(an){
    const fields=el.querySelectorAll('textarea');
    if(fields[0].value.trim()!==gut||fields[1].value.trim()!==ziel||(pick?.value?Number(pick.value):null)!==kw){
     status.textContent='Entwurf geändert. Prüfe bitte die neue Vorschau.';
     return;
    }
   }
   syncPlan(null);
   const result=await svtRpc('jq_zettel_abgleich',{p_m:m,p_s:sid,p_q:q,p_gut:an?gut:'',p_ziel:an?ziel:'',p_an:an,p_kw:kw,p_stand:stand});
   if(!valid()||!el.isConnected)return;
   if(result?.konflikt){
    loaded=false;reload.hidden=false;draft.hidden=true;old.hidden=true;old.textContent='';
    status.textContent='Die Freigabe wurde inzwischen geändert. Es wurde nichts überschrieben.';
    return;
   }
   if(result?.ok!==true||(an?!Number.isFinite(Date.parse(result.am)):result.am!==null))throw Error();
   syncPlan(an);stand=result.am;visible=an?{gut,ziel,kw}:null;draft.hidden=true;
   remove.hidden=!an;old.hidden=true;
   if(publish)publish.textContent=an?'Freigabe aktualisieren':'Für Spieler freigeben';
   status.textContent=an?'Für den Spieler sichtbar.':'Zurückgezogen.';
  }
  catch{loaded=false;reload.hidden=false;draft.hidden=true;status.textContent='Änderung nicht bestätigt. Bitte den aktuellen Stand vergleichen.'}
  finally{
   el.removeEventListener('toggle',invalidate);
   document.removeEventListener('visibilitychange',hide);
   window.removeEventListener('pagehide',invalidate);
   busy=false;lock(!loaded);reload.disabled=false;
  }
 };
 }
}

(function(){var s=document.createElement('style');s.textContent="/* svm157: Notizen zu Spielern und Mannschaft */\n.sn-box{margin-top:18px}\n.sn-kopf{display:flex;justify-content:flex-end;margin:0 0 10px}\n.sn-form textarea{width:100%;box-sizing:border-box;min-height:84px}\n.sn-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}\n.sn-wahl button{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.18));background:transparent;color:inherit;font:inherit;cursor:pointer}\n.sn-wahl button.on{border-color:var(--acc,#ff8731);box-shadow:inset 0 0 0 1px var(--acc,#ff8731);font-weight:600}\n.sn-cb{display:flex;align-items:flex-start;gap:8px;margin:6px 0 10px}\n.sn-cb input{width:20px;height:20px;flex:0 0 20px;margin-top:2px}\n.sn-liste{display:grid;gap:8px;margin-top:12px}\n.sn-n{border:1px solid var(--line,rgba(255,255,255,.14));border-left-width:4px;border-radius:10px;padding:10px 12px}\n.sn-n.sn-ich{border-left-color:#8b93a7}\n.sn-n.sn-trainer{border-left-color:#2f8bef}\n.sn-n.sn-bereich{border-left-color:var(--acc,#ff8731)}\n.sn-n p{margin:0 0 8px;white-space:normal;overflow-wrap:anywhere}\n.sn-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px}\n.sn-tag{padding:2px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2))}\n.sn-tag.sn-bl{border-color:#2f8bef}\n.sn-von{opacity:.75;margin-right:auto}\n.sn-recht{margin-top:10px}\n\n.sn-form .sn-cb[hidden]{display:none!important}\n.jq-profil{margin:12px 0;line-height:1.45;overflow-wrap:anywhere;text-wrap:pretty}\n.jq-profil summary,.jq-profil button{cursor:pointer;min-height:46px;padding:12px 6px;font-weight:600}\n.jq-profil label{display:block;margin:18px 0}\n.jq-profil :is(select,textarea,button){box-sizing:border-box;display:block;width:100%;min-height:48px;font:inherit;font-size:16px;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;border:0;border-radius:12px;padding:12px;margin:6px 0}\n.jq-profil option{background:Canvas;color:CanvasText}\n.jq-profil form button{background:#a7e6cb;color:#092b20;font-weight:650}\n.jq-profil .jq-vorhaben summary{display:flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:4px}\n.jq-profil .jq-vorhaben p{overflow-wrap:anywhere;line-height:1.45}\n.jq-profil aside{padding:14px;border-radius:14px;background:color-mix(in srgb,#68bb9b 17%,transparent);font-size:15px}\n.jk-laufbadge:not([hidden]){display:flex;align-items:center;gap:12px}\n.jq-profil .jq-rueckblick{margin:12px 0;padding:0 12px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);overflow-wrap:anywhere}\n.jq-profil .jq-rueckblick summary{min-height:48px;align-content:center;font-size:15px}\n.jq-profil .jq-rueckblick [role=status]{padding-bottom:12px;line-height:1.45}\n.jq-profil .jq-rueckblick p{margin:6px 0 0;text-wrap:pretty}\n.jq-profil .jq-rueckblick p:first-of-type{font-size:17px;font-weight:600}\n.jq-profil .jq-zettel input[type=search]{box-sizing:border-box;width:100%;min-height:46px;font:inherit;font-size:16px;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;border:0;border-radius:12px;padding:8px 12px;margin:12px 0 6px}\n.jq-profil .jq-zettel input[type=search]::placeholder{color:inherit;opacity:.78}\n.jq-profil .jq-treffer{max-height:180px;overflow:auto;overscroll-behavior:contain}\n.jq-profil .jq-treffer button{display:block;width:100%;min-height:44px;text-align:left;background:transparent;color:inherit}\n.jq-profil .jq-zettel aside div+div{margin-top:10px}\n.jq-profil .jq-zettel aside strong{display:block;font-size:13px;font-weight:650}\n.jq-profil .jq-zettel [hidden]{display:none}\n.jq-profil .jq-zettel [data-an]{background:#a7e6cb;color:#092b20;font-weight:650;margin-top:18px}\n.jq-profil .jq-zettel [data-aus]{background:transparent}\n.jq-profil .jq-zettel p{line-height:1.45;text-wrap:pretty;overflow-wrap:anywhere}\n.jq-profil .jq-zettel [role=status]{font-size:14px;font-weight:600}\n.jq-profil .jq-vergleich{overflow-wrap:anywhere;line-height:1.45}\n.jq-profil .jq-vergleich dl{margin:12px 0}\n.jq-profil .jq-vergleich dl>div{padding:9px 0}\n.jq-profil .jq-vergleich dt{font-weight:650}\n.jq-profil .jq-vergleich dd{margin:4px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:14px}\n.jq-profil .jq-vergleich dd span{min-width:0;text-wrap:pretty}\n.jq-profil .jq-vergleich dd span+span{font-weight:600}\n.jq-profil .jq-vergleich h4{margin:18px 0 4px}\n.jq-profil .jq-perioden{display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:13px;font-weight:650;font-variant-numeric:tabular-nums;padding-top:6px}\n.jq-profil .jq-vergleich .jq-perioden+dl{margin-top:0}\n\n.jq-plan .jq-fokus{padding:0 14px 0;background:color-mix(in srgb,#8fcaa9 14%,transparent);border-radius:16px;margin:12px 0}\n.jq-plan .jq-fokus[open]{padding-bottom:16px}\n.jq-plan .jq-fokus summary{cursor:pointer;min-height:46px;box-sizing:border-box;padding:13px 0}\n.jq-plan .jq-fokus select{display:block;width:100%;min-height:48px;font:inherit;font-size:16px;color:inherit;background:color-mix(in srgb,currentColor 7%,transparent);border:none;border-radius:12px;margin:5px 0;padding:8px}\n.jq-plan .jq-fokus option{background:Canvas;color:CanvasText}\n.jq-plan .jq-fokus p,.jq-plan .jq-fokus small{line-height:1.45;text-wrap:pretty}\n.jq-plan .jq-person [data-pick]{background:transparent;color:inherit;padding:4px 6px;min-width:48px;text-align:center}\n.jq-plan .jq-person [data-pick][aria-pressed=true]{background:#bedbc4;color:#14251e}\n.jq-plan .jq-person{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px;align-items:stretch}\n.jq-plan .jq-person button{text-align:left;overflow-wrap:anywhere;white-space:normal;min-height:46px}\n.jq-plan .jq-person [data-move]{font-weight:500;min-width:54px;padding:4px;text-align:center;background:transparent;text-decoration:underline;text-underline-offset:4px}\n.jq-plan [role=status]{font-size:18px;font-weight:650;text-wrap:balance}\n.jq-plan h4{margin:18px 0 4px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele){margin-block:14px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) ol{list-style:none;margin:12px 0;padding:0}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) li{display:grid;grid-template-columns:5em 1fr;gap:12px;align-items:baseline;padding:8px 0;font-size:15px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) time{font-variant-numeric:tabular-nums;font-size:14px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) li:last-child{font-weight:650}\n.jq-profil .jq-zielblick{margin:0 0 20px;display:grid;gap:8px;text-align:left}\n.jq-profil .jq-zielblick small{font-size:14px;font-variant-numeric:tabular-nums}\n.jq-profil .jq-zielblick strong{font-size:20px;line-height:1.25;text-wrap:pretty}\n.jq-profil .jq-zielblick p{margin:0;font-size:16px;text-wrap:pretty}\n.jq-profil .jq-zielblick summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil .jq-rolle dl{display:grid;gap:4px;margin:6px 0 16px}\n.jq-profil .jq-rolle dt{margin-top:8px;font-size:13px;font-weight:600}\n.jq-profil .jq-rolle dd{display:block;margin:0;font-size:16px;white-space:pre-line}\n.jq-profil .jq-rolle small{display:block;margin-top:12px}\n.jq-profil .jq-abgleich{margin-block:14px}\n.jq-profil .jq-abgleich summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil .jq-abgleich ul{list-style:none;padding:0;margin:12px 0}\n.jq-profil .jq-abgleich li{padding:14px 0;border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);line-height:1.45}\n.jq-profil .jq-abgleich li span{display:block;font-size:14px;margin-bottom:8px}\n.jq-profil .jq-abgleich li p{margin:4px 0;font-size:15px;text-wrap:pretty}\n.jq-profil .jq-teilnahme{margin-block:20px 24px;font-variant-numeric:tabular-nums}\n.jq-profil .jq-teilnahme p{margin:8px 0;line-height:1.45;text-wrap:pretty}\n.jq-profil .jq-teilnahme small,.jq-profil .jq-teilnahme small+p{font-size:14px}\n.jq-profil .jq-anteile{display:flex;gap:3px;height:10px;margin:14px 0}\n.jq-profil .jq-anteile i{border-radius:3px;background:color-mix(in srgb,currentColor 14%,transparent)}\n.jq-profil .jq-anteile [data-art=\"0\"]{background:color-mix(in srgb,#42b68c 76%,currentColor)}\n.jq-profil .jq-anteile [data-art=\"1\"]{background:color-mix(in srgb,currentColor 54%,transparent)}\n\n.jq-profil .jq-luecken{margin:18px 0;padding:16px;background:color-mix(in srgb,#8bbb96 10%,transparent);border-radius:16px;text-wrap:pretty}\n.jq-profil .jq-luecken summary{font-weight:650}\n.jq-profil .jq-luecken li span{overflow-wrap:anywhere}\n\n.jq-vergleich .jq-szene summary{min-height:44px;box-sizing:border-box;padding:12px 0;line-height:1.4;cursor:pointer;text-wrap:pretty;overflow-wrap:anywhere}\n.jq-vergleich .jq-szene[open] p:last-child{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);text-wrap:pretty}\n\n.jq-profil .jq-beobachten{margin:16px 0;text-align:left}\n.jq-profil .jq-beobachten summary{cursor:pointer;min-height:44px;padding-block:12px;box-sizing:border-box;font-weight:600;line-height:1.4;text-wrap:pretty}\n.jq-profil .jq-beobachten details{padding-inline:14px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);margin:6px 0}\n.jq-profil .jq-beobachten details[open]{padding-bottom:12px}\n.jq-profil .jq-beobachten p{margin:8px 0;text-wrap:pretty}\n.jq-profil .jq-beobachten small{font-size:14px;font-weight:600}\n\n.jq-plan .jq-rollen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:12px 0 16px}\n.jq-plan .jq-rollen button{min-height:46px;padding:4px;font:600 15px/1.3 system-ui;border:none;border-radius:12px;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;cursor:pointer}\n.jq-plan .jq-rollen button[aria-pressed=true]{color:#102a20;background:#abe0c4}\n.jq-plan .jq-szene strong{display:block;font:600 18px/1.3 system-ui;text-wrap:pretty}\n.jq-plan .jq-szene p{margin:6px 0 16px}\n.jq-plan .jq-szene small{font-weight:600}\n\n.jq-profil .jq-ideen>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:6px}\n.jq-profil .jq-ideen button{min-height:44px;padding:6px;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;font-size:14px}\n.jq-profil .jq-ideen button[aria-pressed=true]{color:#122520;background:#b1dfc7}\n.jq-profil .jq-treffer:has(span){max-height:270px}\n.jq-profil .jq-treffer button span{display:block;font-size:14px;font-weight:400;line-height:1.4;text-wrap:pretty}\n\n.sn-privat{flex-basis:100%;font-size:14px;line-height:1.45}\n.sn-privat summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}\n.sn-privat button{min-height:44px;white-space:normal}\n.sn-privat small:not(:empty){display:block;margin-top:8px;font-size:14px}\n\n.jq-profil .jq-diff{display:grid;gap:6px;margin-block:16px;overflow-wrap:anywhere;white-space:pre-wrap}\n.jq-profil .jq-diff select{min-width:0}\n.jq-profil form [role=status] button[hidden]{display:none}\n.jq-profil form [role=status]>button:last-child{background:transparent;color:inherit;text-decoration:underline}\n.jq-profil form [role=status] button:disabled{opacity:.55}\n\n.jq-profil .jq-ziele li span{min-width:0;overflow-wrap:anywhere;text-wrap:pretty}\n\n.jq-profil .jq-ziele li:has(.jq-szene){row-gap:0}\n.jq-profil .jq-ziele .jq-szene{grid-column:1/-1;min-width:0;font-weight:450;overflow-wrap:anywhere}\n.jq-profil .jq-ziele .jq-szene summary{font-size:14px;font-weight:550}\n.jq-profil .jq-ziele .jq-szene p{margin:0 0 12px;line-height:1.45;white-space:pre-line}\n\n.jq-profil .jq-ausblick summary{min-height:44px;align-content:center;cursor:pointer}\n.jq-profil .jq-ausblick ol{padding:0;list-style:none;font-variant-numeric:tabular-nums}\n.jq-profil .jq-ausblick li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 8px;padding:7px 0}\n.jq-profil .jq-ausblick small{display:block;line-height:1.45;text-wrap:pretty}\n\n.jq-plan .jq-suche{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:48px;margin:12px 0;padding:10px 14px;border:0;border-radius:14px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);font:inherit;font-size:16px}\n.jq-plan .jq-suche::placeholder{color:inherit;opacity:.76}\n\n.jq-plan .jq-erledigt{margin-block:16px 4px}\n.jq-plan .jq-erledigt summary{padding-block:12px;min-height:44px;cursor:pointer}\n.jq-plan .jq-erledigt button{display:grid;width:100%;gap:3px;min-height:52px;padding:12px 4px;text-align:left;background:transparent;color:inherit;border:0;white-space:normal;overflow-wrap:anywhere;cursor:pointer}\n.jq-plan .jq-erledigt small{font-size:14px;line-height:1.4}\n\n.jq-plan .jq-erledigt button[hidden],.jq-plan .jq-erledigt p[hidden]{display:none}\n.jq-plan .jq-unshared{display:flex;align-items:center;gap:10px;min-height:48px;font:500 15px/1.35 system-ui;cursor:pointer}\n.jq-plan .jq-unshared input[type=checkbox]{flex:none;width:22px;height:22px;min-height:0;margin:0;accent-color:#bddbb7}\n\n.jq-profil details.jq-aktuell>summary{\n display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;position:relative;\n box-sizing:border-box;min-height:clamp(112px,26vw,162px);padding:16px 48% 16px clamp(14px,4vw,28px);\n border-radius:18px;margin-block:12px;list-style:none;overflow-wrap:anywhere;text-wrap:balance;\n background-color:#0a1013;background-image:url('partner/lernzettel.webp');background-position:76% center;background-size:cover;background-repeat:no-repeat;\n color:#fff!important;font-size:clamp(18px,4vw,26px);font-weight:700;letter-spacing:-.025em;line-height:1.13;\n}\n.jq-profil details.jq-aktuell>summary::-webkit-details-marker{display:none}\n.jq-profil details.jq-aktuell>summary::after{content:'';position:absolute;right:12px;bottom:13px;width:9px;height:9px;border:solid white;border-width:0 2px 2px 0;transform:rotate(45deg);filter:drop-shadow(0 1px 2px #000)}\n.jq-profil details.jq-aktuell[open]>summary::after{transform:rotate(225deg)}\n.jq-profil details.jq-aktuell>summary:focus-visible{outline:3px solid #649fc1;outline-offset:3px}\n\n.jq-profil details.jq-aktuell>summary::before{content:none!important}\n@media(min-width:660px){\n .jq-profil details.jq-aktuell>summary{background-position:right center;background-size:min(100%,680px) auto}\n}\nhtml[data-theme=\"hell\"] body .jq-profil details.jq-aktuell>summary{background-color:#0a1013!important}\n";document.head.appendChild(s);})();
/* Persönliche Patches aus dem aktuellen Serverstand. Keine eigene Historie,
   keine Bonus-XP oder Schreibzugriffe. Änderungen und Rücknahmen zählen sofort. */
(() => {
  'use strict';
  const positive = n => Number.isFinite(n) && n > 0;
  const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Berlin'});
  // Only consecutive full kilometres of one verified activity, never
  // estimates for missing splits or an interpretation of the athlete's pulse.
  function changes(run) {
    if (!Array.isArray(run.splits)) return false;
    let elapsed=0, last=0, direction=0, series=0;
    for (let i=0; i<Math.min(run.splits.length,Math.floor(run.meter/1000)); i++) {
      const row=run.splits[i];
      if (!Array.isArray(row) || row[0]!==i+1 || !positive(row[1]) || row[1]<=elapsed || row[1]>run.zeit+1) return false;
      const split=row[1]-elapsed;
      const diff=split-last;
      const next=last && Math.abs(diff)>=15 ? Math.sign(diff) : 0;
      series=next ? (next===-direction ? series+1 : 1) : 0;
      if (series===3) return true;
      elapsed=row[1];last=split;direction=next;
    }
    return false;
  }
  function running(data) {
    if (!Array.isArray(data.meine) || data.jugendschutz || !data.teilnahme || !data.darf) return [];
    const runs=data.meine.filter(r=>r?.status==='verified' && positive(r.meter) && positive(r.zeit)
      && typeof r.am==='string' && Number.isFinite(Date.parse(r.am)));
    const dates=new Set(runs.map(r=>day.format(new Date(r.am))));
    return [
      [0,'Fünferpack','An fünf verschiedenen Tagen laufen.',dates.size>=5,false,[dates.size,5,'Lauftagen']],
      [6,'Doppelpass','Einen bestätigten Abschnitt zusammen laufen.',runs.some(r=>positive(r.packmeter))],
      [1,'Tempowechsel','Vier Kilometer im Wechsel schneller und langsamer, jeweils um mindestens 15 Sekunden.',runs.some(changes),true],
      [2,'Punktlandung','Ein Lauf über 6,96 km, auf zehn Meter gerundet.',runs.some(r=>Math.round(r.meter/10)===696),true]
    ];
  }
  function fitness(v) {
    if (!Number.isSafeInteger(v.einheiten) || v.einheiten<0) return [];
    return [
      [4,'Stammgast','An fünf Tagen eine Einheit abschließen.',v.einheiten>=5,false,[v.einheiten,5,'Trainingstagen']],
      [3,'Konstant','Sechs Wochen in Folge mindestens einmal trainieren.',count(v.wochen_best)>=6,false,Number.isSafeInteger(v.wochen_best)&&v.wochen_best>=0?[v.wochen_best,6,'Wochen in Folge · Bestserie']:null],
      [5,'Dreierpack','Drei Trainingstage mit Cardio.',count(v.cardio_tage)>=3,true],
      [7,'Startelf','Elf Trainingstage abgeschlossen.',v.einheiten>=11,true]
    ];
  }
  function round(x) {
    if (!x.gestartet || !x.dabei || !x.geteilt || !Array.isArray(x.mitglieder)) return [];
    const patches=[];
    for (const [mode,field,goal,sprite,name,unit] of [
      ['kraft','saetze','zielS',4,'Stark zusammen','Sätze'],
      ['lauf','km','zielK',2,'Im Gleichschritt','Kilometer']
    ]) {
      if ((x.modus!==mode && x.modus!=='mix') || !positive(x.geteilt[goal])) continue;
      const shared=x.mitglieder.map(m=>m?.werte).filter(v=>positive(v?.[field]) && positive(v?.[goal]));
      if (shared.length<2) continue;
      const won=shared.every(v=>v[field]>=v[goal]) && x.geteilt[field]>=x.geteilt[goal];
      patches.push([sprite,name,unit+' · Alle mit geteiltem Ziel erreichen ihre eigene Marke.',won]);
    }
    if (patches.length===2) patches.push([6,'Doppelsieg','Beide Teamziele dieser Runde erreicht.',patches.every(p=>p[3]),true]);
    return patches;
  }
  window.svSportRewards=function(kind,data) {
    if (!data) return '';
    const items=kind==='lauf'?running(data):kind==='fit'?fitness(data):kind==='pump'?round(data):[];
    if (!items.length) return '';
    const earned=items.filter(a=>a[3]);
    const title=kind==='pump'?'Runden-Patches':'Deine Patches';
    // Unrevealed entries never include title, condition or motif in the DOM.
    const picture=i=>`<i aria-hidden="true" style="background-position:${i%4*100/3}% ${i<4?0:100}%"></i>`;
    const next=items.filter(a=>!a[3]&&!a[4]&&a[5]).sort((a,b)=>b[5][0]/b[5][1]-a[5][0]/a[5][1])[0];
    const progress=next?(()=>{
      const [n,max,label]=next[5];
      return `<small class="svNextPatch">${next[1]} · ${n} von ${max} ${label}<progress aria-label="${next[1]}" value="${n}" max="${max}"></progress></small>`;
    })():'';
    return `<details class="svPatches">
      <summary>${picture((earned.at(-1)||items[0])[0])}<b>${title}${progress}</b><span>${earned.length} / ${items.length}</span></summary>
      <ul>${items.map(([i,name,hint,won,secret])=>secret&&!won
        ? '<li class="svMystery"><i class="svSecretKey" aria-hidden="true"></i><span>Geheim</span></li>'
        : `<li class="${won?'svWon':'svLocked'}">${picture(i)}<span><b>${name}</b><em>${won?'Erreicht':'Offen'}</em><small>${hint}</small></span></li>`).join('')}</ul>
    </details>`;
  };
})();

// Persönliche Aktiv-XP, aus der Einheit abgeleitet. Kein Eintrag in den Teamstand.
window.svAktivXP=function(seconds){
 const s=Number.isFinite(seconds)?Math.max(0,Math.floor(seconds)):0;
 const bonus=Math.min(5,Math.max(0,Math.floor(s/60)-10));
 const xp=Math.floor(s/60)+bonus;
 return {xp,bonus,boost:s>=600&&s<900,fill:s<600?s/600:s<900?(s-600)/300:1,
  label:s<600?'2× XP ab 10 Min.':s<900?'2× XP · '+Math.floor((900-s)/60)+':'+String((900-s)%60).padStart(2,'0'):'5 Bonus-XP erhalten'};
};
window.svLadeRing=function(anchor,seconds,active,done=false){
 if(!anchor)return;
 let el=anchor.nextElementSibling;
 if(!el?.classList.contains('svCharge')){
  el=document.createElement('div');el.className='svCharge';
  el.innerHTML='<i aria-hidden="true"></i><div><b></b><small></small></div>';
  anchor.after(el);
 }
 const state=window.svAktivXP(seconds);
 el.classList.toggle('isMoving',!!active);
 el.classList.toggle('isBoost',state.boost);
 el.style.setProperty('--charge',state.fill*360+'deg');
 const top=state.xp+' Aktiv-XP',sub=done?state.bonus+' Bonus-XP enthalten':(!active&&state.boost?'Pause · ':'')+state.label;
 if(el.lastChild.firstChild.textContent!==top)el.lastChild.firstChild.textContent=top;
 if(el.lastChild.lastChild.textContent!==sub)el.lastChild.lastChild.textContent=sub;
};

window.svRingside=function(valid,onXP){
 if(!valid()||document.querySelector('dialog.ringbuch[open]'))return;
 const ids=['donner','nachtwache','el_bomba','disco','eisenherz','koenig','orkan','atlas','kobra','finale'];
 const names=['Hulk Hogan','The Undertaker','The Rock','Macho Man','Bret Hart','John Cena','Stone Cold','Rey Mysterio','Ric Flair','Ultimate Warrior'];
 const dlg=document.createElement('dialog');dlg.className='ringbuch';dlg.setAttribute('aria-label','Mörlini · Fit-Inn');
 dlg.innerHTML='<header><b>Mörlini / Fit-Inn</b><button type="button" aria-label="Schließen">×</button></header><h2>Wrestling Legends</h2><div class="fi-bonus" aria-live="polite"></div><output aria-live="polite"></output><section></section>';
 const grid=dlg.querySelector('section'),info=dlg.querySelector('output');
 dlg.querySelector('button').onclick=()=>dlg.close();
 document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);
 dlg.onclose=()=>{clearInterval(watch);dlg.remove()};
 const button=(label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b};
 const grades=['','Bronze','Silber','Gold','Legende'];
 const exercises=['ausfallschritt','einbeinstand','fersenstand','kb_swing','kabel_rotation','kb_rudern','hexbar','burpee_box','landmine_press'];
 const labels=['Ausfallschritt','Balance','Antritt +25 XP','Swing','Doppelzeit · 2× XP','Doppelpack +50 XP','Hexbar','Box Burpee','Kraftwerk +100 XP'];
 function card(k){
  const el=document.createElement('figure');el.className='rang'+k.rang;
  const img=new Image(),caption=document.createElement('figcaption');
  if(k.rang===4){img.src='https://svbsc.kaderwerk.pro/project696/media/696-w'+ids.indexOf(k.id)+'.webp';caption.textContent=names[ids.indexOf(k.id)]+' · 1/1'}
  else{const booster={2:'vorlage',4:'doppelpass',5:'doppelpack',8:'joker'}[k.id];
   img.src=booster?'project696/media/696-'+booster+'.webp':'fitness/'+exercises[k.id]+'.webp';caption.textContent=labels[k.id]+' · '+['','Common','Rare','Epic'][k.rang]}
  img.alt='';el.append(img,caption);return el;
 }
 const bonus=dlg.querySelector('.fi-bonus');
 async function load(key=null){
  bonus.replaceChildren();info.textContent='Album wird geöffnet …';grid.replaceChildren();
  let timer;
  try{
   const timeout=new Promise((_,reject)=>{timer=setTimeout(reject,10000)});
   const state=await Promise.race([SVB.sb.rpc('fitinn_pack',{p_id:key}),timeout]);
   if(!dlg.open||!valid())return;
   if(state.error||!state.data)throw state.error;
   const pack=state.data;
   if(Number.isSafeInteger(pack.bonus_xp))onXP?.(pack.bonus_xp);
   const title=document.createElement('strong');title.textContent=pack.coins+' Fit-Inn-Coins · '+(pack.bonus_xp||0)+' Bonus-XP';
   const note=document.createElement('small');note.textContent='Ohne Einfluss auf die Laufwertung';
   bonus.append(title,note);
   if(pack.rest){
    const active=document.createElement('b');active.textContent='2× Minuten-XP · '+Math.floor(pack.rest/60)+':'+String(pack.rest%60).padStart(2,'0')+' übrig';bonus.append(active);
   }else if(pack.boost){
    const start=button('Doppelzeit aktivieren · 10 Min.',async()=>{
     if(!valid()||start.disabled)return;
     start.disabled=true;let deadline;
     try{
      const answer=await Promise.race([SVB.sb.rpc('fi_doppelzeit',{p_id:pack.boost}),new Promise((_,reject)=>{deadline=setTimeout(reject,9000)})]);
      if(answer.error)throw answer.error;
      if(valid()&&dlg.open&&start.isConnected)load();
     }catch{start.textContent='Aktivierung erneut prüfen';start.disabled=false}finally{clearTimeout(deadline)}
    });
    bonus.append(start);
   }
   if(pack.gewinn){
    const win=document.createElement('b');win.textContent='+'+pack.gewinn+' Coins'+(pack.pack_xp?' · +'+pack.pack_xp+' XP':'')+(ids.includes(pack.motiv)?' · '+names[ids.indexOf(pack.motiv)]+' 1/1':'');
    bonus.append(win);
   }
   if(pack.karten?.length){
    const deck=document.createElement('div');deck.className='fi-deck';deck.tabIndex=0;
    deck.append(...pack.karten.map(card));bonus.append(deck);
   }
   if(pack.naechstes)bonus.append(button((grades[pack.stufe]?grades[pack.stufe]+' · ':'')+'Fit-Inn-Pack öffnen'+(pack.offen>1?' · '+pack.offen:''),()=>load(pack.naechstes)));
   const guide=document.createElement('details');guide.innerHTML='<summary>So funktionieren Packs</summary><div class="fi-deck"><article><b>Training</b>Ein Pack pro Trainingstag mit gespeichertem Satz. Bestätigter Athletikkurs? Extra Silber-Pack.</article><article><b>Profil-Booster</b>+25, +50 oder +100 XP direkt beim Öffnen. Ein Trainingstag zählt 100 XP. Alle 500 XP steigst du auf.</article><article><b>Doppelzeit</b>Vor dem Training aktivieren. Jede volle Minute aus erfassten Satzzeiten gibt 2 statt 1 XP. Bis zu 10 Minuten je Tag. Restzeit bleibt erhalten.</article><article><b>Aufstieg</b>Nach 3, 6 und 9 Trainingstagen in den letzten 27 Tagen steigt dein Pack auf Silber, Gold und Legende.</article><article><b>Drei Karten</b>1/1-Chance je Pack bei freien Motiven in Bronze, Silber, Gold und Legende jeweils 1 / 2 / 3 / 5 %. Höchstens ein Unikat.</article><article><b>Je übriger Karte</b>Common · Rare · Epic<br>Bronze 80 / 17 / 3 %<br>Silber 65 / 27 / 8 %<br>Gold 45 / 39 / 16 %<br>Legende 20 / 50 / 30 %</article><article><b>Tracker</b>Apple Health oder Health Connect können Messwerte für deinen Trainingsvergleich liefern. Auch ohne Uhr kannst du alle Stufen erreichen.</article></div>';
   bonus.append(guide);
   if(pack.sammlung?.length){
    const collection=document.createElement('details');collection.innerHTML='<summary>Training · '+pack.sammlung.length+' / 9</summary><div class="fi-deck"></div>';
    collection.lastChild.append(...pack.sammlung.map(id=>card({id,rang:1+Math.floor(id/3)})));bonus.append(collection);
   }
   const {data,error}=await Promise.race([SVB.sb.rpc('fitinn_moerlini_unikate',{}),timeout]);
   if(!dlg.open||!valid())return;
   if(error||!Array.isArray(data)||!ids.every(id=>data.some(r=>r.motiv===id)))throw error;
   const rows=ids.map(id=>data.find(r=>r.motiv===id));
   function show(focus){
    grid.replaceChildren();grid.classList.remove('detail');
    info.textContent=rows.filter(r=>r.meins).length+' von 10 gesammelt · '+rows.filter(r=>r.gezogen).length+' entdeckt';
    rows.forEach((r,i)=>{
     const nr=String(i+1).padStart(2,'0');
     if(!r.gezogen){const slot=document.createElement('span');slot.textContent=nr;slot.setAttribute('aria-label',nr+' · Unentdeckt');grid.append(slot);return}
     const img=new Image();img.referrerPolicy='no-referrer';img.src=new URL('project696/media/696-w'+i+'.webp',window.Capacitor?.isNativePlatform?.()||!/^https?:$/.test(location.protocol)||location.hostname==='localhost'?'https://svbsc.kaderwerk.pro/':document.baseURI).href;img.alt=names[i];img.onerror=()=>img.replaceWith(document.createTextNode(names[i]));
     const b=button('',()=>{
      if(!valid())return;
      grid.classList.add('detail');info.textContent=names[i]+' · 1/1 · '+(r.meins?'In deiner Sammlung':'Im Verein entdeckt');
      const back=button('Zur Übersicht',()=>show(i));grid.replaceChildren(img,back);back.focus();
     });
     b.append(img);b.setAttribute('aria-label',names[i]+(r.meins?' · In deiner Sammlung':' · Entdeckt'));if(r.meins)b.className='besitz';grid.append(b);
    });
    if(focus!=null)grid.children[focus].focus();
   }
   show();
  }catch(e){
   if(!dlg.open||!valid())return;
   info.textContent=e?.code==='42501'?'Fit-Inn-Zugang erforderlich.':'Album gerade nicht verfügbar.';
   if(e?.code!=='42501')grid.append(button('Erneut versuchen',()=>load(key)));
  }finally{clearTimeout(timer)}
 }
 load();
};

window.svPackIntro=function(mode,uid,valid){
 const key='sv.moerlini.intro.1.'+mode+'.'+uid;
 if(!uid||!valid()||document.querySelector('.ml-guide[open]'))return;
 try{if(localStorage.getItem(key))return}catch{return}
 const fit=mode.endsWith('fit'),youth=mode.startsWith('jugend');
 const steps=mode==='jugendfit'?
 [['Dein Training','Wähle Training oder Ruhetag.','studio'],['Dein Gefühl','Sag, wie es dir geht. Eine Pause ist okay.','puls'],['Deine Sammlung','Sammelmotive findest du in der freigegebenen 696-Winterrunde.','joker']]:
 [[fit?'Ab ins Studio':'Auf die Strecke',fit?'Training mit einem Satz abschließen. Beim Kurs zählt die bestätigte Teilnahme.':youth?'Tagesstrecke eintragen. Jeder Lauftag bringt ein Motiv.':'Lauf speichern und dein Pack im Club öffnen.',''+(fit?'studio':'bahn')],
 [fit?'Drei Karten':'Pack öffnen',fit?'Die beste kommt zuerst. Pro Pack höchstens ein Unikat.':youth?'Öffne dein Startpack und danach deine Tagespacks.':'Gold zählt für die Laufwertung. Fit-Inn-Coins bleiben separat.','doppelpack'],
 [youth?'Deine Motive':'Mörlini',youth?'Bomber sammeln, ganz ohne Namen und Fotos.':fit?'Wrestling Legends findest du im Fit-Inn-Album.':'Entdecke die Bomber-Karten in deiner Sammlung.','joker']];
 if(!window.Capacitor?.isNativePlatform?.()&&['default','denied'].includes(window.Notification?.permission))
  steps.push(['Nichts verpassen','Mitteilungen erinnern dich an Termine. Du kannst sie in den Einstellungen aktivieren.','team']);
 const dlg=document.createElement('dialog');dlg.className='ml-guide';dlg.setAttribute('aria-label',fit?'Training entdecken':'Run Club entdecken');
 dlg.innerHTML='<header><b></b><button type="button" aria-label="Überspringen">×</button></header><div></div><footer><output aria-live="polite"></output><button type="button">Weiter →</button></footer>';
 dlg.querySelector('b').textContent=fit?(youth?'MEIN TRAINING':'FIT-INN'):'696 RUN CLUB';
 const rail=dlg.querySelector('div'),next=dlg.querySelector('footer button'),status=dlg.querySelector('output');
 for(const [title,copy,art] of steps){
  const slide=document.createElement('section');slide.innerHTML='<img alt="" src="project696/media/696-'+art+'.webp"><h2>'+title+'</h2><p>'+copy+'</p>';rail.append(slide);
 }
 document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);
 const done=()=>{try{localStorage.setItem(key,'1')}catch{}dlg.close()};
 dlg.onclose=()=>{clearInterval(watch);dlg.remove()};
 dlg.oncancel=e=>{e.preventDefault();done()};dlg.querySelector('header button').onclick=done;
 const current=()=>Math.round(rail.scrollLeft/rail.clientWidth);
 rail.onscroll=()=>{status.textContent=(current()+1)+' / '+steps.length;next.textContent=current()===steps.length-1?'Los geht’s':'Weiter →'};
 rail.onscroll();
 next.onclick=()=>{if(current()===steps.length-1)return done();rail.scrollTo({left:rail.clientWidth*(current()+1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
};

window.svKontoAlbum=async function(valid){
 if(!valid()||document.querySelector('.ml-konto[open]'))return;
 const dlg=document.createElement('dialog');dlg.className='ringbuch ml-konto';dlg.setAttribute('aria-label','Mörlini');
 dlg.innerHTML='<header><b>Mörlini</b><button type="button" aria-label="Schließen">×</button></header><output>Album wird geöffnet …</output>';
 dlg.querySelector('button').onclick=()=>dlg.close();document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);let timer;
 dlg.onclose=()=>{clearInterval(watch);dlg.remove()};
 try{
  const {data,error}=await Promise.race([SVB.sb.rpc('ml_konto',{}),new Promise((_,no)=>timer=setTimeout(no,8000))]);
  if(!dlg.open||!valid())return;
  if(error||!data)throw error;
  const ids=['fussballgott','fallrueckzieher','flutlicht','panenka','libero','kanone','zauberer','titelheld','regentanz','koenig'];
  const normal=['joker','doppelpack','elfmeter','doppelpass','videobeweis','vorlage','schienbeinschoner','blutgraetsche','abwerbung'];
  dlg.querySelector('output').textContent='Bomber · '+data.unikate.filter(x=>x.meins).length+' von '+ids.length+' Unikaten';
  const page=document.createElement('section');dlg.append(page);
  function slot(id,index,seen,own){
   const el=document.createElement(seen?'button':'span');page.append(el);
   if(!seen){el.textContent=String(index+1).padStart(2,'0');return}
   const im=new Image();im.src='project696/media/696-'+id+'.webp';const title=id.startsWith('u')?['Frankreich 98','Brasilien 02','Holland 88 · Volley','Deutschland 90','Kolumbien 90','Italien 94','England 02','Argentinien 86','Holland 88 · Kopfball','Portugal 04'][index]:['Joker','Doppelpack','Elfmeter','Doppelpass','Videobeweis','Vorlage','Schienbeinschoner','Blutgrätsche','Abwerbung'][index];
   im.alt=title+' · '+(own?'In deiner Sammlung':'Im Verein entdeckt');el.append(im);
   if(own)el.className='besitz';
   el.onclick=()=>{const view=document.createElement('dialog');view.className='ringbuch';view.innerHTML='<section class="detail"><button type="button">Zurück</button></section>';
    view.querySelector('section').prepend(im.cloneNode(),document.createTextNode(im.alt));view.querySelector('button').onclick=()=>view.close();view.onclose=()=>view.remove();dlg.append(view);view.showModal()};
  }
  ids.forEach((id,i)=>{const a=data.unikate.find(x=>x.motiv===id);slot('u'+i,i,a?.entdeckt,a?.meins)});
  if(data.motive.length){
   const title=document.createElement('h2');title.textContent='Meine Motive';page.append(title);title.style.gridColumn='1/-1';
   normal.forEach((id,i)=>slot(id,i,data.motive.includes(i+1),data.motive.includes(i+1)));
  }
 }catch{if(dlg.open)dlg.querySelector('output').textContent='Album gerade nicht verfügbar.'}finally{clearTimeout(timer)}
};

/* =====================================================================
   svm158 (0.99.334): Training im Fit-Inn Satz für Satz (379_fitinn_workout.sql). Präfix fw, FW.
   Albert, 16.12.2026: Übungen mit bewegter Grafik, Empfehlung, echte Wiederholungen und Gewicht, Pause, nächster Satz,
   Bestwerte, Punkte, Spitzen der Woche, Abwärmen bei hoher Belastung, Puls live.
   - Vollbild #fwHub (z-index 55, Dialoge der App liegen darüber). Einstieg: fwStart() aus dem Trainingsplan (svm151).
   - Empfehlungen sind feste Regeln (fwEmpfehlung), keine KI. Der Server speichert Sätze, Aufwärmen und Anstrengung.
   - Puls: per Pulsgurt mit BluetoothLe in der App oder Web Bluetooth im Browser. Er wird angezeigt und NICHT gespeichert oder verschickt.
   - Grafiken je Übung kommen als Dateien (fitness/<schlüssel>.webp und .mp4), Auftrag in docs/UEBERGABE_WORKOUT_CODEX.md. Ohne Datei steht nur der Tipp.
   ===================================================================== */
const FW = { d:null, i:0, phase:'start', wdh:{}, kg:{}, t:null, puls:null, pulsMax:0, raf:0 };
const fwE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
// Superview verwendet denselben Trainingsablauf mit einem flüchtigen, geschlossenen RPC-Adapter.
async function fwProbe(view){
 const user=SVU?.id;
 const valid=()=>!!user&&SVU?.id===user&&SVU.role==='admin'&&!SVU.jugend_spieler&&
  !window.__svbcOut&&view===HZ.view&&view?.ready&&view.on&&view.uid===user;
 if(!valid()||!view.plan?.paare?.length||document.getElementById('fwHub'))return false;
 const names=['Hex Bar Squats oder Kreuzheben','Burpees mit Boxjumps','Laufende Ausfallschritte','Pogo Jumps','Landmine Squats und Press','Landmine Core Rotation','Kettlebell Rudern','Kettlebell Swing','Kabelzug Brustpresse','Kabelzug Oberkörper-Rotation','TRX Klappmesser'];
 const keys='hexbar burpee_box ausfallschritt pogo landmine_press landmine_rotation kb_rudern kb_swing kabel_brust kabel_rotation trx_klappmesser'.split(' ');
 const paare=view.plan.paare.map(pair=>pair.map(titel=>{
  const i=names.indexOf(titel);return {titel,k:keys[i],kg:i>=0&&![1,3,10].includes(i)};
 }));
 if(paare.flat().some(u=>!u.k))return false;
 const d={darf:true,liste:false,saetze:[],letzte:{},best:{},plan:{...view.plan,paare,id:'probe',aktiv:true}};
 const demo={valid,rpc:async(name,a={})=>{
  if(!valid()||FW.demo!==demo)return {error:{code:'PROBE'}};
  const rows=d.saetze;
  if(name==='fitinn_satz_zeit'){
   d.einheit??={id:'probe',fertig:false};
   if(!rows.some(s=>s.id===a.p_vorgang))rows.push({id:a.p_vorgang,uebung:a.p_uebung,nr:1+rows.filter(s=>s.uebung===a.p_uebung).length,wdh:a.p_wdh,kg:a.p_kg,dauer_s:a.p_dauer});
  }else if(name==='fitinn_satz_korrigieren'){
   const s=rows.find(x=>x.id===a.p_id);if(!s)return {error:{}};
   Object.assign(s,{kg:a.p_kg===0?null:a.p_kg,wdh:a.p_wdh});
  }else if(name==='fitinn_abschluss'&&d.einheit){
   Object.assign(d.einheit,{fertig:true,cardio_min:a.p_cardio,rpe:a.p_rpe,punkte:0,bestwerte:0});
  }else if(name!=='fitinn_workout')return {error:{code:'PROBE'}};
  return {data:structuredClone(d)};
 }};
 fwSitzungEnde();FW.owner=user;FW.demo=demo;FW.wahl={art:'coach'};
 await fwStart(undefined,true);
 return true;
}
const fwSb = () => FW.demo?FW.demo:(typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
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
function fwFigurStart(box, k, preview=false){
  if(!box || !/^[a-z_]+$/.test(k)) return;
  const bild = new Image();
  bild.alt = '';
  const labelStart=box.getAttribute('aria-label')||'Übungsbild';
  const src='fitness/'+k+'.webp';
  box.fwBild=bild;
  bild.onerror=()=>{
    if(!box.isConnected||box.fwBild!==bild)return;
    const title=labelStart.replace('Bild vergrößern für ','');
    box.classList.add('fw-fehlbild');box.hidden=false;
    box.removeAttribute('aria-busy');
    box.setAttribute('aria-label','Bild erneut laden für '+title);
    box.textContent='Bild erneut laden';
    box.onclick=()=>{
      if(box.fwBild!==bild||box.hasAttribute('aria-busy'))return;
      box.setAttribute('aria-busy','true');box.textContent='Bild wird geladen …';
      bild.src=src;
    };
  };
  bild.onload = () => {
    if(!box.isConnected||box.fwBild!==bild) return;
    if(box.classList.contains('fw-fehlbild')){
      box.classList.remove('fw-fehlbild');box.removeAttribute('aria-busy');
      box.setAttribute('aria-label',labelStart);
    }
    box.replaceChildren(bild);
    if(preview&&box.nextElementSibling?.tagName==='B')box.append(box.nextElementSibling);
    box.hidden = false;
    box.onclick = () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'fw-detail';
      dialog.setAttribute('aria-label', box.getAttribute('aria-label'));
      const zu = document.createElement('button');
      zu.type = 'button';
      zu.textContent = 'Schließen';
      const stage=document.createElement('div'),detail=bild.cloneNode();
      stage.className='fw-stage';
      stage.append(detail);
      const label=document.createElement('p');
      label.textContent=box.getAttribute('aria-label').replace('Bild vergrößern für ','');
      dialog.append(label,stage);
      if(bild.naturalWidth>=1.9*bild.naturalHeight){
        const group=document.createElement('div');
        group.className='fw-views';
        const phases={
          hexbar:['Hocke','Stand'],ausfallschritt:['Stand','Ausfallschritt'],
          pogo:['Bodenkontakt','In der Luft'],landmine_press:['Hocke','Hochdrücken'],
          landmine_rotation:['Mitte','Zur Seite'],kb_rudern:['Arm lang','Heranziehen'],
          kb_swing:['Rückschwung','Vorschwung'],kabel_brust:['An der Brust','Vorstrecken'],
          kabel_rotation:['Mitte','Drehung'],trx_klappmesser:['Stütz','Hüfte hoch'],
          burpee_boden:['Stütz','Hocke'],burpee_box:['Absprung','Landung']
        }[k]||['Position 1','Position 2'];
        const cues={
          hexbar:['Die Griffe liegen seitlich neben den Beinen.','Die Arme bleiben lang, die Stange ist auf Hüfthöhe.'],
          ausfallschritt:['Beide Füße stehen nebeneinander.','Das hintere Knie ist knapp über dem Boden.'],
          pogo:['Die Füße berühren kurz den Boden.','Beide Füße heben gleichzeitig ab.'],
          landmine_press:['Das Stangenende liegt vor der Brust.','Die Stange zeigt schräg nach vorn oben.'],
          landmine_rotation:['Beide Hände halten die Stange mittig.','Das Stangenende bewegt sich zur Seite.'],
          kb_rudern:['Der Arm mit der Kugel hängt nach unten.','Der Ellbogen zieht dicht am Körper nach hinten.'],
          kb_swing:['Die Kugel schwingt zwischen den Beinen zurück.','Die Hüfte ist gestreckt, die Kugel schwingt nach vorn.'],
          kabel_brust:['Die Griffe sind nah am Brustkorb.','Die Arme zeigen nach vorn, die Füße bleiben versetzt.'],
          kabel_rotation:['Beide Hände halten den Griff vor dem Körper.','Die Hände drehen sich mit dem Oberkörper.'],
          trx_klappmesser:['Die Hände stehen unter den Schultern.','Die Hüfte ist oben, die Füße bleiben in den Schlaufen.'],
          burpee_boden:['Die Hände stützen den Körper am Boden.','Die Füße kommen nach vorn zu den Händen.'],
          burpee_box:['Beide Füße stehen vor der Box.','Beide Füße landen auf der Box. Steig danach herunter.']
        };
        const cue=document.createElement('div');
        cue.className='fw-bildhinweis';cue.hidden=true;stage.after(cue);
        function describe(text){
          cue.textContent=text||'';cue.hidden=!text;
        }
        group.setAttribute('role','group');group.setAttribute('aria-label','Bewegungsphasen');
        detail.alt=phases.join(' und ');
        function display(i){
          const visible=stage.querySelector('img:not([hidden])')||detail;
          const front=visible!==detail;
          const names=front?['Rechts vorn','Links vorn']:phases;
          visible.alt=i?names[i-1]:names.join(' und ');
          describe(i&&!front?cues[k]?.[i-1]:null);
          [...group.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
          stage.dataset.pos=String(i);
          stage.scrollLeft=i===2?stage.scrollWidth:0;
        }
        ['Beide',...phases].forEach((text,i)=>{
          const b=document.createElement('button');
          b.type='button';b.textContent=text;
          b.setAttribute('aria-pressed',String(i===0));
          b.onclick=()=>display(i);
          group.append(b);
        });
        stage.style.setProperty('--fw-pair-width',(62*bild.naturalWidth/bild.naturalHeight)+'svh');
        // Swipe through the same buttons as a tap. Keep vertical scrolling and pinch zoom native.
        let swipe=null;
        const changePhase=dir=>{
          const options=[...group.children],from=options.findIndex(b=>b.getAttribute('aria-pressed')==='true');
          const to=from<=0?(dir>0?1:options.length-1):from+dir;
          if(to>0&&to<options.length)options[to].click();
        };
        stage.addEventListener('pointerdown',e=>{
          swipe=null;
          if(e.pointerType==='mouse'||!e.isPrimary||e.button!==0)return;
          swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
        });
        stage.addEventListener('pointercancel',()=>{swipe=null});
        stage.addEventListener('pointerup',e=>{
          const start=swipe;swipe=null;
          if(!start||start.id!==e.pointerId)return;
          const dx=e.clientX-start.x,dy=e.clientY-start.y;
          if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.6)changePhase(dx<0?1:-1);
        });
        dialog.addEventListener('keydown',e=>{
          if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();changePhase(e.key==='ArrowRight'?1:-1);
        });
        const alignPhase=()=>{stage.scrollLeft=stage.dataset.pos==='2'?stage.scrollWidth:0};
        const resize=typeof ResizeObserver==='function'?new ResizeObserver(alignPhase):null;
        resize?.observe(stage);
        dialog.addEventListener('close',()=>resize?.disconnect(),{once:true});
        dialog.append(group);
        if(k==='burpee_boden'||k==='burpee_box'){
          stage.classList.add('fw-burpee');
          detail.className=k;
          const other=new Image();
          other.alt='';other.hidden=true;
          other.className=k==='burpee_box'?'burpee_boden':'burpee_box';
          const names=['Stütz','Hocke','Absprung','Auf der Box'];
          const offset=k==='burpee_box'?2:0;
          const notice=document.createElement('small'),retry=document.createElement('button');
          notice.setAttribute('role','status');
          retry.type='button';retry.className='fw-retry';retry.textContent='Erneut laden';
          group.after(notice,retry);
          for(let j=1;j<=2;j++)group.children[j].textContent=names[offset+j-1];
          function loadPair(){
            retry.hidden=true;
            notice.textContent=offset?'Bodenphase wird geladen.':'Boxphase wird geladen.';
            other.src='fitness/'+other.className+'.webp';
          }
          retry.onclick=()=>{
            group.querySelector('[aria-pressed=true]').focus({preventScroll:true});
            loadPair();
          };
          other.onerror=()=>{
            if(!dialog.open)return;
            notice.textContent=offset?'Die Bodenphase fehlt. Du siehst nur den Sprung.':'Die Boxphase fehlt. Du siehst nur die Bodenphase.';
            retry.hidden=false;
          };
          other.onload=()=>{
            if(!dialog.open)return;
            if(other.naturalWidth<1.9*other.naturalHeight)return other.onerror();
            const previous=Number(stage.dataset.pos)||0;
            const refocus=group.contains(document.activeElement);
            notice.remove();retry.remove();
            if(k==='burpee_box')stage.prepend(other);
            else stage.append(other);
            const buttons=[group.firstChild];
            buttons[0].textContent='Übersicht';
            function select(i){
              const key=i===0?k:i<=2?'burpee_boden':'burpee_box';
              for(const img of [detail,other]){
                img.hidden=i!==0&&img.className!==key;
                img.alt=i?names[i-1]:img.className==='burpee_box'?'Absprung und Landung':'Stütz und Hocke';
              }
              stage.dataset.pos=String(i?1+(i-1)%2:0);
              stage.dataset.phase=String(i);
              describe(i?cues[key][(i-1)%2]:null);
              stage.scrollTop=0;
              buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
            }
            buttons[0].onclick=()=>select(0);
            names.forEach((name,j)=>{
              const b=document.createElement('button');b.type='button';
              b.textContent=(j+1)+' · '+name;b.onclick=()=>select(j+1);buttons.push(b);
            });
            group.replaceChildren(...buttons);group.classList.add('fw-vier');
            select(previous?previous+offset:0);
            if(refocus)group.querySelector('[aria-pressed=true]').focus({preventScroll:true});
            svBildfolge(dialog,i=>select(i+1),group,4);
            dialog.append(zu);
          };
          loadPair();
        }else{
          const stop=svBildfolge(dialog,i=>display(i+1),group);
          if(k==='ausfallschritt'){
            const front=new Image();
            front.onload=()=>{
              if(!dialog.isConnected||front.naturalWidth<1.9*front.naturalHeight)return;
              front.hidden=true;front.alt='Ausfallschritte von vorn, rechts und links aus Sicht des Athleten';
              if(!Number(stage.dataset.pos))detail.alt='Stand und Ausfallschritt von der Seite';
              stage.append(front);
              const angle=document.createElement('div'),controls=dialog.querySelector('.sv-bildfolge');
              angle.className='fw-views fw-winkel';angle.setAttribute('role','group');angle.setAttribute('aria-label','Blickwinkel');
              const hint=document.createElement('small');hint.hidden=true;
              hint.textContent='Aus Sicht des Athleten. Zwei Endpositionen zum Vergleich.';
              ['Seitlich','Von vorn'].forEach((name,j)=>{
                const b=document.createElement('button');b.type='button';b.textContent=name;
                b.setAttribute('aria-pressed',String(!j));angle.append(b);
                b.onclick=()=>{
                  stop();front.hidden=!j;detail.hidden=!!j;hint.hidden=!j;
                  if(controls)controls.hidden=!!j;
                  [...angle.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
                  group.children[1].textContent=j?'Rechts vorn':phases[0];
                  group.children[2].textContent=j?'Links vorn':phases[1];
                  display(0);stop();
                };
              });
              stage.before(angle);group.after(hint);
            };
            front.src='fitness/ausfallschritt_front.webp';
          }
        }
      }
      zu.className='fw-close';
      dialog.append(zu);
      zu.onclick=()=>dialog.close();
      dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
      dialog.onclose = () => { dialog.remove(); if(box.isConnected) box.focus({preventScroll:true}); };
      box.closest('#fwHub').append(dialog);
      dialog.showModal();
    };
  };
  bild.src = src;
}

/* ---------- Reihenfolge und Empfehlung ---------- */
// Die beiden Übungen eines Paars im Wechsel: A1, B1, A2, B2.
// Im Tab, zusätzlich nur nach ausdrücklicher Gerätewahl. Keine Messwerte oder Buchungen.
function fwPaarablage(d,save=false){
 if(FW.demo||!FW.owner||FW.owner!==SVU?.id||!d?.darf||!d.plan?.id)return false;
 const key='fitinn:paare:tab',tag=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const plan=d.plan.id,owner=FW.owner,device='fitinn:paare:heute:'+owner;
 const stamp=JSON.stringify([owner,tag,plan,d.plan.saetze,d.plan.paare.map(pair=>pair.map(u=>u.k))]);
 if(!save)FW.reihenfolge=null;
 const valid=row=>!d.einheit?.fertig&&d.plan.aktiv!==false&&row?.stamp===stamp&&Array.isArray(row.paare)&&row.paare.length>0&&
  new Set(row.paare).size===row.paare.length&&row.paare.every(n=>Number.isInteger(n)&&n>=0&&n<d.plan.paare.length);
 let keep=false;
 try{keep=localStorage.getItem('fitinn:paare:erlaubt:'+owner)==='1'}catch{}
 let row=save?{stamp,paare:FW.reihenfolge?.paare}:null;
 function read(store,k){
  try{const item=JSON.parse(store.getItem(k));if(valid(item))return item}catch{}
  store.removeItem(k);return null;
 }
 function write(store,k){
  if(valid(row))store.setItem(k,JSON.stringify(row));else store.removeItem(k);
 }
 let ok=true;
 try{
  if(keep){
   if(save)write(localStorage,device);else row=read(localStorage,device);
  }
 }catch{ok=false}
 try{
  if(save||keep&&ok)write(sessionStorage,key);else row=read(sessionStorage,key);
 }catch{if(!keep)ok=false}
 if(!save&&valid(row))FW.reihenfolge={owner,plan,tag,paare:row.paare};
 return ok;
}
function fwReihenfolge(d){
 const r=FW.reihenfolge;
 if(!r||r.owner!==FW.owner||r.plan!==d.plan?.id||r.tag!==new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}))return [];
 return r.paare;
}
function fwFolge(d){ const F = []; ((d.plan && d.plan.paare) || []).forEach((paar, pi) => { for(let s = 1; s <= d.plan.saetze; s++) paar.forEach(u => F.push({ u, satz:s, paar:pi })); });
 const spaeter=fwReihenfolge(d);
 if(spaeter.length)F.sort((a,b)=>spaeter.indexOf(a.paar)-spaeter.indexOf(b.paar));
 else if(d.saetze?.length){
  // Nach Neustart erst das zuletzt angefangene Paar beenden.
  const key=d.saetze.at(-1).uebung,block=F.find(x=>x.u.k===key)?.paar;
  const offen=F.some(x=>x.paar===block&&d.saetze.filter(s=>s.uebung===x.u.k).length<x.satz);
  if(offen)F.sort((a,b)=>Number(b.paar===block)-Number(a.paar===block));
 }
 return F;
}
function fwOffen(d){ const F = fwFolge(d), n = {}; (d.saetze || []).forEach(s => { n[s.uebung] = (n[s.uebung] || 0) + 1; }); return F.findIndex(x => (n[x.u.k] || 0) < x.satz); }
// Innerhalb des Plans bleiben. Keine automatische Laststeigerung.
function fwEmpfehlung(d,u,satz=1){
 const last=d.letzte?.[u.k]||[],min=Number(d.plan.wdh_von),max=Number(d.plan.wdh_bis);
 const today=(d.saetze||[]).filter(s=>s.uebung===u.k);
 const source=today.length?today:last;
 const candidate=fwSatzNr(source,today.length?Math.max(1,satz-1):satz);
 const valid=candidate&&Number.isInteger(candidate.wdh)&&candidate.wdh>0&&candidate.wdh<=200&&
   (!u.kg||(Number.isFinite(candidate.kg)&&candidate.kg>=0&&candidate.kg<=400));
 const ref=valid?candidate:null;
 const basis={ref,wdh:Number(ref?.wdh)||min,kg:u.kg?Number(ref?.kg)||0:null};
 const heavy=FW.schwer?.[u.k];
 if(heavy?.id&&today.length&&fwSchwerAktuell(d).some(([k])=>k===u.k)){
  const reason=heavy.id===ref?.id?'Der letzte Satz war dir zu schwer.':'Ein früherer Satz dieser Übung war dir heute zu schwer.';
  return {...basis,locker:true,neuWaehlen:true,kg:null,wdh:Math.min(min,basis.wdh),
   text:reason+(u.kg?' Wähle das Gewicht neu.':' Passe die Wiederholungen an.')};
 }
 // Nach erneutem Öffnen fehlen die Rückmeldungen zu bereits erfassten Sätzen.
 if(FW.wahl?.art==='coach'&&today.length&&ref&&FW.fremdeSaetze?.has(ref.id)){
  return {...basis,locker:true,neuWaehlen:true,kg:null,wdh:Math.min(min,basis.wdh),
   text:'Wie schwer der letzte Satz war, ist offen. '+(u.kg?'Wähle dein Gewicht neu.':'Wähle deine Wiederholungen neu.')};
 }
 if(!today.length&&ref?.fertig===false&&FW.wahl?.art==='coach'){
  return {...basis,locker:true,neuWaehlen:true,kg:null,wdh:Math.min(min,basis.wdh),
   text:'Die letzte Einheit blieb offen. '+(u.kg?'Wähle dein Gewicht für heute.':'Wähle deine Wiederholungen für heute.')};
 }
 // Die persönliche Wahl gilt auch nach einem Satz über der Plangrenze.
 const note=FW.wahl?.locker?.[u.k]===true;
 if(FW.wahl?.art==='coach'&&!today.length){
  const reason=fwLockerGrund(d);
  if(note||FW.modus==='easy'||reason){
   const start=reason||(note?'Locker starten. Das hast du für diese Übung vorgemerkt.':'Locker starten.');
   return {...basis,locker:true,neuWaehlen:true,wdh:Math.min(min,basis.wdh),kg:null,
    text:start+(u.kg?' Wähle dein Gewicht heute selbst.':' Passe die Wiederholungen an dein Gefühl an.')};
  }
 }
 // Der Ist-Wert bleibt im Verlauf. Das nächste Ziel richtet sich nach dem aktuellen Plan.
 if(FW.wahl?.art==='coach'&&ref&&Number.isInteger(max)&&max>=min&&ref.wdh>max){
  const ruhig=FW.modus==='easy'||fwLockerGrund(d)||FW.wahl.locker?.[u.k]===true;
  return {...basis,wdh:ruhig?min:max,planGrenze:true,
   text:'Dein Plan sieht '+min+' bis '+max+' Wiederholungen vor. Du musst die '+ref.wdh+' vom letzten Mal nicht wiederholen.'};
 }
 if(note)return {...basis,text:'Bleib bei einer Belastung, die sich für dich locker anfühlt.'};
 if(!ref)return {...basis,text:'Im Plan stehen '+min+' bis '+max+' Wiederholungen.'+(u.kg?' Wähle ein vertrautes Gewicht.':'')};
 const grund=fwLockerGrund(d);
 if(grund)return {...basis,text:grund+' Bleib heute bei einer gut kontrollierbaren Belastung. Du musst den letzten Wert nicht erreichen.'};
 const feedback=FW.reserve?.[u.k];
 const passend=FW.wahl?.art==='coach'&&FW.modus==='plan'&&today.length>0&&fwReserveMoeglich(d)&&
  feedback?.nr===today.length&&feedback.satzId===ref.id&&feedback.tag===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})&&
  feedback.wdh===basis.wdh&&feedback.kg===basis.kg&&feedback.plan===d.plan.id&&
  feedback.owner===FW.owner&&FW.owner===SVU?.id;
 if(passend&&basis.wdh>=min&&basis.wdh<max)return {...basis,wdh:basis.wdh+1,text:'Du hattest bei dieser Übung noch Reserve. Wenn die Bewegung sauber bleibt, kannst du eine Wiederholung mehr probieren.'+(u.kg?' Das Gewicht bleibt gleich.':'')};
 return {...basis,text:passend&&basis.wdh>=max?'Du hast das obere Planziel erreicht. Bleib bei der bisherigen Belastung.':'Die letzten Werte sind eine Orientierung. Beende den Satz, sobald die Bewegung unsauber wird.'};
}
function fwLockerGrund(d){
 if(FW.wahl?.art!=='coach')return '';
 if(fwWochenwert(FW.wahl)===1)return 'Die Woche war dir zu viel.';
 if(fwTagebuchLocker())return 'Im Tagebuch hast du „Zu viel“ gewählt.';
 if(['leicht','beides'].includes(FW.wahl.wunsch))return 'Du möchtest weniger Belastung.';
 const rpe=d?.verlauf?.letzte_rpe;
 return Number.isInteger(rpe)&&rpe>=8&&rpe<=10?'Letzte Einheit: '+rpe+' von 10.':'';
}
function fwReserveMoeglich(d){
 if(fwLockerGrund(d)||fwSchwerAktuell(d).length)return false;
 if(!Array.isArray(d?.termine)||d.termineVeraltet||typeof svTageslage!=='function')return false;
 const day=svTageslage(d,'senior','fit','offen','frei');
 return !day.pause&&!day.planOffen;
}
// Nur in dieser App-Sitzung, unabhängig von der Dauer der Pause.
function fwSchwerAktuell(d,entries=FW.schwer){
 if(!FW.owner||FW.owner!==SVU?.id||!d?.einheit?.id||d.einheit.fertig||!d.plan?.id)return [];
 return Object.entries(entries||{}).filter(([k,x])=>x.owner===FW.owner&&x.unit===d.einheit.id&&
   x.plan===d.plan.id&&d.saetze?.some(row=>row.id===x.id&&row.uebung===k));
}
// Eine wiederholte Bestätigung kann bereits spätere Sätze enthalten.
function fwSatzBestaetigt(before,data,key){
 const id=data.gespeicherter_satz;
 if(id==null)return true; // Ältere Antworten haben keine Vorgangszuordnung.
 const rows=data.saetze;
 if(!Array.isArray(rows)||rows.length!==before.length+1)return false;
 const byId=new Map(rows.map(row=>[row.id,row])),added=byId.get(id);
 if(byId.size!==rows.length||!added||added.uebung!==key)return false;
 const ordered=[];
 for(const old of before){
  const row=byId.get(old.id);
  if(!old.id||old.id===id||!row||['uebung','nr','kg','wdh','dauer_s'].some(k=>row[k]!==old[k]))return false;
  byId.delete(old.id);ordered.push(row);
 }
 data.saetze=[...ordered,added];
 return true;
}
function fwSatzNr(rows,nr){
 if(!Array.isArray(rows)||!Number.isSafeInteger(nr)||nr<1)return null;
 // Only legacy responses without any numbering have a positional order.
 if(rows.every(s=>s&&s.nr===undefined))return rows[nr-1]||null;
 const matches=rows.filter(s=>s?.nr===nr);
 return matches.length===1?matches[0]:null;
}
function fwLockerWahl(host,d){
 if(FW.demo)return;
 if(!host||FW.wahl?.art!=='coach')return;
 const owner=FW.owner;
 const units=new Map(d.plan.paare.flat().map(u=>[u.k,u.titel]));
 const marked=new Map(fwSchwerAktuell(d));
 const relevant=[...units].filter(([k])=>marked.has(k));
 const area=document.createElement('details');area.className='fw-locker';
 area.innerHTML='<summary>Locker starten</summary><p>Bei welchen Übungen möchtest du nächstes Mal an einen lockeren Einstieg erinnert werden? Deine Wahl gilt auf diesem Gerät, bis du sie durch erneutes Tippen entfernst.</p><div class="fw-metriken"></div><p role="status"></p>';
 const list=area.querySelector('div'),msg=area.querySelector('[role=status]');
 const refresh=()=>{
  let count=0;
  for(const b of list.children){
   const on=FW.wahl.locker?.[b.dataset.unit]===true;
   b.setAttribute('aria-pressed',String(on));if(on)count++;
   for(const suggestion of host.querySelectorAll('[data-vorschlag]')){
    if(suggestion.dataset.vorschlag===b.dataset.unit)suggestion.setAttribute('aria-pressed',String(on));
   }
  }
  area.querySelector('summary').textContent='Locker starten'+(count?' · '+count:'');
 };
 if(relevant.length){
  const block=document.createElement('section');
  block.className='fw-rueckmeldung';
  block.innerHTML='<strong>Beim nächsten Mal</strong><p>Diese Übungen hast du heute als zu schwer markiert. Tippe auf die Übungen, bei denen du locker starten möchtest. Deine Wahl bleibt auf diesem Gerät.</p><div class="fw-metriken"></div><p role="status"></p>';
  host.append(block);
  const target=block.querySelector('div');
  for(const [k,title] of relevant){
   const b=document.createElement('button');b.type='button';b.textContent=title;
   b.dataset.vorschlag=k;target.append(b);
   b.onclick=()=>{
    if(!b.isConnected||owner!==SVU?.id||owner!==FW.owner||FW.wahl?.art!=='coach'||FW.d!==d||
       !fwSchwerAktuell(d).some(([key,x])=>key===k&&x.id===marked.get(k).id))return;
    const source=Array.from(list.children).find(x=>x.dataset.unit===k);
    if(!source)return;
    source.click();
    block.querySelector('[role=status]').textContent=msg.textContent;
   };
  }
 }
 for(const [k,title] of units){
  const b=document.createElement('button');b.type='button';b.dataset.unit=k;b.textContent=title;
  b.onclick=()=>{
   if(owner!==SVU?.id||owner!==FW.owner||!b.isConnected||FW.d!==d||FW.wahl?.art!=='coach')return;
   const stored=fwWahl(owner);
   if(stored?.art!=='coach'||JSON.stringify(stored)!==JSON.stringify(FW.wahl)){msg.textContent='Deine Auswahl hat sich geändert. Öffne Fit-Inn erneut.';return}
   const locker={...FW.wahl.locker};
   if(locker[k])delete locker[k];else locker[k]=true;
   const choice={...FW.wahl,locker};
   if(!fwMerken(owner,choice)){msg.textContent='Auf diesem Gerät konnte nichts gespeichert werden.';return}
   FW.wahl=choice;if(FW.reserve)delete FW.reserve[k];
   msg.textContent=title+(locker[k]?' · Erinnerung gespeichert.':' · Erinnerung entfernt.');refresh();
  };
  list.append(b);
 }
 refresh();host.append(area);
}
function fwSatzFeedback(h,d){
 const k=FW.letzter?.k,button=h.querySelector('#fwReserve'),msg=h.querySelector('#fwFeedback');
 const rows=(d.saetze||[]).filter(s=>s.uebung===k),row=fwSatzNr(rows,rows.length);
 const u=d.plan.paare.flat().find(x=>x.k===k);
 const can=FW.wahl?.art==='coach'&&row&&u;
 const current=()=>{
  if(!can||FW.d!==d||!row.id||FW.letzter?.satzId!==row.id||FW.letzter.k!==k||FW.owner!==SVU?.id)return false;
  const now=d.saetze.filter(s=>s.uebung===k);
  return now.length===rows.length&&fwSatzNr(now,now.length)===row&&
   Number.isInteger(row.wdh)&&row.wdh>=d.plan.wdh_von&&row.wdh<d.plan.wdh_bis&&
   (!u.kg||(Number.isFinite(row.kg)&&row.kg>=0&&row.kg<=400));
 };
 const later=current()&&rows.length<d.plan.saetze;
 const pinned=()=>FW.wahl?.locker?.[k]===true;
 button.hidden=!later||FW.modus!=='plan'||!fwReserveMoeglich(d)||pinned();
 const remember=h.querySelector('#fwMerkeLocker');
 remember.hidden=!can||!pinned();
 remember.setAttribute('aria-pressed',String(pinned()));
 remember.textContent=pinned()?'Erinnerung entfernen':'Für diese Übung locker starten · auf Gerät merken';
 remember.onclick=()=>{
  if(!can||FW.owner!==SVU?.id||FW.d!==d||!remember.isConnected)return;
  const stored=fwWahl(FW.owner);
  if(stored?.art!=='coach'||JSON.stringify(stored)!==JSON.stringify(FW.wahl)){msg.textContent='Deine Auswahl hat sich geändert. Öffne Fit-Inn erneut.';return}
  const locker={...FW.wahl.locker};
  if(pinned())delete locker[k];else locker[k]=true;
  const choice={...FW.wahl,locker};
  if(!fwMerken(FW.owner,choice)){msg.textContent='Auf diesem Gerät konnte nichts gespeichert werden.';return}
  FW.wahl=choice;if(FW.reserve)delete FW.reserve[k];
  remember.setAttribute('aria-pressed',String(pinned()));
  remember.textContent=pinned()?'Erinnerung entfernen':'Für diese Übung locker starten · auf Gerät merken';
  msg.textContent=pinned()?'Bei '+u.titel+' erinnert dich dieses Gerät an einen lockeren Einstieg.':'Erinnerung für diese Übung gelöscht.';
 };
 button.onclick=()=>{
  if(button.hidden||!button.isConnected||!current()||pinned()||FW.modus!=='plan'||!fwReserveMoeglich(d))return;
  FW.reserve??={};
  if(FW.reserve[k]?.satzId===row.id)delete FW.reserve[k];
  else FW.reserve[k]={owner:FW.owner,plan:d.plan.id,satzId:row.id,nr:rows.length,wdh:Number(row.wdh),kg:u.kg?Number(row.kg)||0:null,tag:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})};
  button.setAttribute('aria-pressed',String(!!FW.reserve[k]));
  msg.textContent=FW.reserve[k]?'Beim nächsten Satz von '+u.titel+' kannst du über eine weitere Wiederholung entscheiden.':'Vormerkung zurückgenommen.';
 };
}
const fwMessarten = {
  steps:['Schritte','Schritte'], sleep:['Schlaf','Stunden'], distance:['Strecke','km'], energy:['Aktivenergie','kcal'],
  rest:['Ruhepuls','bpm'], pulse:['Tagespuls','bpm'], weight:['Gewicht','kg'],
  oxygen:['SpO₂','%'],pressure:['Blutdruck','mmHg'],glucose:['Blutzucker','mmol/l'],
  breath:['Atemfrequenz','pro Min.'],hrv:['HRV','ms']
};
function fwRueckblick(v,abschluss=false){
  const blocks=v?.bloecke;
  if(!Array.isArray(blocks)||blocks.length!==4)return '';
  const kurz=iso=>String(iso).slice(5,10).split("-").reverse().join(".")+".";
  const days=blocks.reduce((sum,b)=>sum+b.tage,0);
  const minutes=blocks.reduce((sum,b)=>sum+b.minuten,0);
  const active=blocks.filter(b=>b.tage>0).length;
  const heute=abschluss&&!FW.demo&&blocks[3]?.bis===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})?blocks[3].bis:null;
  const neu=i=>heute&&v.orden?.[['anpfiff','rhythmus','ausdauer'][i]]===heute;
  const erreicht=(i)=>{
    const iso=v.orden?.[['anpfiff','rhythmus','ausdauer'][i]];
    return typeof iso==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(iso)
      ?'<time aria-label="Erreicht am '+iso.split('-').reverse().join('.')+'" datetime="'+iso+'">'+(neu(i)?'Heute erreicht':iso.split('-').reverse().join('.'))+'</time>':'Erreicht';
  };
  const auszeichnungen=[
    ['Anpfiff',v.einheiten,1,'Abschluss'],
    ['Rhythmus',v.wochen_best,4,'Wochen in Folge'],
    ['Ausdauer',v.cardio_tage,10,'Tage mit Cardio']
  ];
  const progress=fwTrainingLevel(v.einheiten,v.bonus_xp);
  return `${progress}${globalThis.svSportRewards?.('fit',v)||''}<details class="fw-recap"><summary>Deine 28 Tage und Auszeichnungen</summary>
    <p>${days===1?'1 abgeschlossener Trainingstag':days+' abgeschlossene Trainingstage'} · ${minutes} Min. Cardio</p>
    <div class="fw-trendwahl" role="group" aria-label="Wochenvergleich">
      <button type="button" aria-pressed="true" data-trend="tage">Tage</button>
      ${blocks.every(b=>Number.isInteger(b.saetze))?'<button type="button" aria-pressed="false" data-trend="saetze">Sätze</button>':''}
      <button type="button" aria-pressed="false" data-trend="minuten">Cardio</button>
      <button type="button" aria-pressed="false" data-trend="rpe">Anstrengung</button>
    </div>
    <p class="fw-delta" role="status"></p>
    <div class="fw-blocks">${blocks.map((b,i)=>`<div><span>${b.von&&b.bis?fwE(kurz(b.von)+' bis '+kurz(b.bis)):'Woche '+(i+1)}</span><b></b>
      <meter min="0" max="7"></meter></div>`).join('')}</div>
    <p>In ${active} von 4 Wochen aktiv. Ruhetage kosten keine Punkte.</p>
    <section class="fw-reflex">
      <h3>Wie war deine Woche?</h3>
      <p>In den letzten sieben Tagen hast du an ${blocks[3].tage===1?'einem Tag':blocks[3].tage+' Tagen'} trainiert. Deine Antwort gilt zunächst nur hier.</p>
      <div><button type="button" aria-pressed="false">Passt</button><button type="button" aria-pressed="false">Zu viel</button><button type="button" aria-pressed="false">Zu wenig Zeit</button></div>
      <p role="status"></p>
      ${FW.wahl?.art==='coach'?'<div class="fw-wochenwahl" hidden><small>Nur auf diesem Gerät. Eine Auswahl für sieben Tage. Eine neue ersetzt die bisherige.</small><button type="button" data-woche-save>Für 7 Tage merken</button><button type="button" data-woche-del hidden>Löschen</button><small role="status"></small></div>':''}
    </section>
    <h3>Deine Meilensteine</h3>
    <div class="fw-emblems">${auszeichnungen.map(([name,value,cap,unit],i)=>`<div class="${value>=cap?(neu(i)?'earned fw-neu':'earned'):''}">
      <i aria-hidden="true" class="fw-medaille" style="background-position:${[0,100,200/3][i]}% 0%"></i>
      <b>${name}</b><span>${value>=cap?erreicht(i):value+' / '+cap}</span><small>${cap} ${unit}</small></div>`).join('')}</div>
    <details class="fw-ordeninfo"><summary>Was zählt für die Abzeichen?</summary>
      <p>Alle fünf abgeschlossenen Trainingstage steigst du ein Level auf. Dafür zählt dein gesamter Fit-Inn-Verlauf. Pausen ändern dein Level nicht.</p>
      <p>Nur für dich, auch ohne Uhr. Ein Haken zählt für die Wochenserie. Für Abzeichen zählen abgeschlossene Vereinspläne und eigene Pläne. Jeder Tag zählt einmal.</p>
      <p><b>Anpfiff</b> · Schließe deine erste Einheit ab.</p>
      <p><b>Rhythmus</b> · Vier Wochen in Folge mit je einem Abschluss. Die Woche startet montags. Du siehst deine längste Serie.</p>
      <p><b>Ausdauer</b> · Zehn Trainingstage mit Cardio-Minuten. Pausen dazwischen sind möglich.</p>
      ${Number.isSafeInteger(v.cardio_tage)&&v.cardio_tage>=0&&v.cardio_tage<10?'<p class="fw-ordenziel">'+(v.cardio_tage===9?'Noch ein Tag mit Cardio.':'Noch '+(10-v.cardio_tage)+' Tage mit Cardio.')+'</p>':''}
    </details>
  </details>`;
}
function fwWoche(d){
  const v=d.verlauf, tage=v?.tage;
  if(!Array.isArray(tage)||tage.length!==7)return '';
  const count=tage.filter(Boolean).length;
  return `<section class="fw-week" aria-label="Dein Training der letzten sieben Tage">
    <p>Letzte 7 Tage · bis heute</p>
    <div class="fw-stats"><span><b>${count}</b>${count===1?"Trainingstag":"Trainingstage"}</span><span><b>${Number(v.cardio)}</b>Min. Cardio</span><span><b>${Number(v.serie)}</b>${Number(v.serie)===1?"Woche":"Wochen"} in Folge</span></div>
    <div class="fw-days" aria-hidden="true">${tage.map(t=>'<i class="'+(t?'done':'')+'"></i>').join('')}</div>
    ${v.serie>=2?'<strong>'+ (v.serie>=8?'Dauerläufer':v.serie>=4?'Im Rhythmus':'Drangeblieben')+' · '+Number(v.serie)+' Wochen</strong>':''}
    ${v.letzte_rpe>=8?'<p>Zuletzt hast du die Belastung mit '+Number(v.letzte_rpe)+' von 10 bewertet.</p>':''}
  </section>`;
}
function fwAktuelleWoche(data,now=new Date()){
 if(!Array.isArray(data?.days)||data.days.length!==7||!Number.isSafeInteger(data.start))return false;
 const first=new Date(now);first.setDate(first.getDate()-6);first.setHours(0,0,0,0);
 return data.start>=first.getTime()&&data.start<=now.getTime()&&new Date(data.start).toDateString()===first.toDateString();
}
// Dieselben Obergrenzen wie private.health_tag, je Messwert vor dem Wochenabgleich.
function fwTageszahl(k,n){
 if(!Number.isFinite(n))return null;
 if(k==='energy')return n>=0&&n<=100000?n:null;
 if(k==='rest')return n>0&&n<=300?n:null;
 return (k==='pulse'||k==='weight'?n>0:n>=0)?n:null;
}
function fwSchlafTage(data,now=new Date()){
 if(!fwAktuelleWoche(data,now))return null;
 return data.days.map((n,i)=>{
  const end=new Date(now);end.setDate(end.getDate()+i-6);end.setHours(12,0,0,0);
  const start=new Date(end);start.setDate(start.getDate()-1);
  const hours=(Math.min(end.getTime(),now.getTime())-start.getTime())/3600000;
  return Number.isFinite(n)&&n>0&&n<=hours?n:null;
 });
}
async function fwGeraeteLesen(uid,valid,read,metric='',parallel=false){
 const check=async()=>{
  if(!valid())throw Error('Beendet');
  let result;
  // Eine unterbrochene Kontoprüfung muss auch bereits gelesene Teilwerte verwerfen.
  try{result=await fwSb()?.rpc('sv_geraetezugriff',{p_konto:uid,p_bereich:'fitness'})}
  catch{throw Object.assign(Error('Kontoprüfung unterbrochen'),{code:'HEALTH_ACCESS',verbindung:true})}
  if(result?.error && result.status===0)throw Object.assign(Error('Kontoprüfung unterbrochen'),{code:'HEALTH_ACCESS',verbindung:true});
  if(!valid()||result?.error||result?.data!==true)throw Object.assign(Error('Keine Freigabe'),{code:'HEALTH_ACCESS'});
 };
 // Nur gleichzeitig gestartete Messungen derselben Ansicht teilen die Vorprüfung.
 // Nach jeder einzelnen Geräteantwort wird der Zugriff erneut geprüft.
 if(parallel){
  const starts=fwGeraeteLesen.starts??=new WeakMap();
  let first=starts.get(valid);
  if(!first||first.uid!==uid){
   first={uid,pending:check()};
   starts.set(valid,first);
   queueMicrotask(()=>{if(starts.get(valid)===first)starts.delete(valid)});
  }
  await first.pending;
 }else await check();
 if(!valid())throw Error('Beendet');
 const start=new Date();
 // Auch bei Sensorfehlern hat ein Widerruf Vorrang vor der Gerätefehlermeldung.
 let data;
 try{data=await read()}
 finally{await check()}
 if(metric){
  const now=new Date();
  const noon=metric==='sleep'&&(start.getHours()<12)!==(now.getHours()<12);
  if(noon||start.toDateString()!==now.toDateString()||start.getTimezoneOffset()!==now.getTimezoneOffset()||now<start||now-start>=900000)
   throw Object.assign(Error('Bitte erneut abrufen.'),{code:'HEALTH_WINDOW'});
 }
 return data;
}
// Gerätewerte sind Momentaufnahmen. Nur während der geöffneten Ansicht halten.
// Ein hängender Sensor darf die abschließende Kontoprüfung nicht umgehen.
// Zwei Sekunden der bisherigen Gesamtfrist bleiben für diese Prüfung reserviert.
async function fwVitalAbruf(uid,valid,read,metric){
 let sensor,limit;
 const bis=Date.now()+23000;
 const bounded=()=>{
  const rest=bis-Date.now();
  if(rest<=0)throw Error('timeout');
  return Promise.race([
   new Promise((_,reject)=>{sensor=setTimeout(()=>reject(Error('timeout')),rest)}),
   Promise.resolve().then(read)
  ]);
 };
 try{
  return await Promise.race([
   fwGeraeteLesen(uid,valid,bounded,metric,true),
   new Promise((_,reject)=>{limit=setTimeout(()=>reject(Object.assign(Error('Kontoprüfung unterbrochen'),{code:'HEALTH_ACCESS',verbindung:true})),25000)})
  ]);
 }finally{clearTimeout(sensor);clearTimeout(limit)}
}
function fwMessfenster(out,key,reset,valid,until=Infinity){
 const now=new Date(),cut=new Date(now);
 cut.setHours(key==='sleep'&&now.getHours()<12?12:24,0,0,0);
 const end=Math.min(+cut,+now+900000,until);
 const stamp=document.createElement('small');
 stamp.textContent='Abgerufen um '+now.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
 out.append(stamp);
 const timer=setTimeout(()=>{
   if(!valid())return;
   reset();
   out.textContent='Ansicht abgelaufen. Bitte erneut abrufen.';
 },Math.max(0,end-Date.now()));
 return ()=>clearTimeout(timer);
}
function fwNacht(panel,body){
 const cap=window.Capacitor,os=cap?.getPlatform?.(),api=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
 const uid=FW.owner;
 if(!uid||FW.wahl?.art!=='coach'||!['ios','android'].includes(os)||!api?.fitnessWeek)return;
 const box=document.createElement('div');box.className='fw-nacht';
 const btn=document.createElement('button'),out=document.createElement('div');
 const label='Schlaf aus '+(os==='ios'?'Apple Health':'Health Connect')+' ansehen';
 btn.type='button';btn.textContent=label;out.setAttribute('role','status');
 box.append(btn,out);body.querySelector('[data-key=nacht]').closest('fieldset').after(box);
 let seq=0;
 let cancel;
 const reset=()=>{seq++;cancel?.();out.replaceChildren();btn.disabled=false;btn.textContent=label};
 const valid=id=>id===seq&&panel.open&&box.isConnected&&uid===SVU?.id&&uid===FW.owner&&FW.wahl?.art==='coach'&&!window.__svbcOut&&!document.hidden;
 btn.onclick=async()=>{
  if(!valid(seq))return;
  if(out.childElementCount){reset();return}
  const id=++seq;btn.disabled=true;out.textContent='Schlafdaten werden abgerufen …';
  try{
   const data=await fwGeraeteLesen(uid,()=>valid(id),()=>api.fitnessWeek({account:uid,metric:'sleep'}),'sleep');
   if(!valid(id))return;
   const days=fwSchlafTage(data);
   if(!days?.[6]){out.textContent='Kein aktueller Schlafwert verfügbar. Wähle selbst, wie deine Nacht war.';return}
   const min=Math.round(days[6]*60);
   out.innerHTML='<strong>'+Math.floor(min/60)+' Std. '+min%60+' Min.</strong><p>'+(os==='ios'?'Schlafphasen':'Schlafsitzungen')+' seit gestern Mittag bis spätestens heute Mittag. Die Aufzeichnung kann unvollständig sein.</p>'+(data.consistentOrigin===false?'<p>Schlaf nur als Tageswert. Die Datenquelle ist unklar oder hat gewechselt.</p>':fwVergleich(days,'sleep'))+'<p>Was passt zu deinem Gefühl? Wähle oben selbst.</p>';
   cancel=fwMessfenster(out,'sleep',reset,()=>valid(id));
   btn.textContent='Schlafwerte ausblenden';
  }catch(err){if(valid(id))out.textContent=fwZugriffHinweis(os,err,'Schlafdaten')}
  finally{if(id===seq)btn.disabled=false}
 };
 box.fwAusblenden=reset;
}
window.addEventListener('storage',e=>{
 if(FW.owner&&e.key==='fitinn-pause-v1:'+FW.owner&&e.newValue&&!document.hidden)
  document.querySelector('#fwHub #fwSek,#fwHub .fw-restzeit')?.fwAktualisieren?.();
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)document.querySelector('#fwHub #fwSek,#fwHub #fwVorPause,#fwHub .fw-restzeit')?.fwAktualisieren?.();
 if(document.hidden)fwMesswerteAusblenden();
});
function fwMesswerteAusblenden(){
 document.querySelectorAll('#fwHub .fw-nacht,#fwHub .fw-geraet,#fwHub #fwEnergie').forEach(box=>box.fwAusblenden?.());
}
window.addEventListener('sv-native-pause',fwMesswerteAusblenden);
window.addEventListener('sv-app-active',e=>{if(e.detail===false)fwMesswerteAusblenden()});
function fwVergleich(days,key,now=new Date(),index=6){
 const sleep=key==='sleep',prior=days.slice(0,index).filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
 const value=days[index],today=index===6;
 if(prior.length<4||!Number.isFinite(value)||value<=0)return !today?'':'<p>Noch kein Vergleich. Heute und mindestens vier frühere Tage mit Daten werden benötigt.</p>';
 const median=(prior[Math.floor(prior.length/2)]+prior[Math.floor((prior.length-1)/2)])/2;
 const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
 if(!sleep){
  const delta=value-median;
  return '<p>Ruhepuls · Median aus '+prior.length+' früheren Tagen: '+fmt(median)+' bpm. '+(today?'Heute bisher ':'An diesem Tag ')+(Math.abs(delta)<0.05?'ähnlich':fmt(Math.abs(delta))+' bpm '+(delta>0?'darüber':'darunter'))+'.</p><p>Ein einzelner Wert erklärt die Ursache nicht.</p>';
 }
 const minutes=Math.round(median*60),delta=Math.round(value*60)-minutes;
 const duration=n=>[n>=60?Math.floor(n/60)+' Std.':'',n%60?n%60+' Min.':''].filter(Boolean).join(' ')||'unter einer Minute';
 const baseline='Median aus '+prior.length+' früheren Schlafzeiträumen: '+duration(minutes).replace(/[.]$/,'')+'.';
 if(today&&now.getHours()<12)return '<p>'+baseline+' Der aktuelle Zeitraum läuft noch bis 12 Uhr. Für den Vergleich danach neu laden.</p>';
 return '<p>'+baseline+(today?' Zuletzt ':' An diesem Tag ')+(delta===0?'gleich lang':duration(Math.abs(delta))+(delta>0?' länger':' kürzer'))+'.</p><p>Erfasst ist auch Schlaf am Tag. Fehlende Aufzeichnungen können den Vergleich verändern.</p>';
}
function fwGewichtsvergleich(days,index,start,consistentOrigin){
 const value=days[index];
 if(!Number.isFinite(value)||value<=0)return '';
 if(consistentOrigin!==true)return 'Gewicht nur als Tageswert. Die Datenquelle ist unklar oder hat gewechselt.';
 let prior=index-1;
 while(prior>=0&&!(Number.isFinite(days[prior])&&days[prior]>0))prior--;
 if(prior<0)return 'Kein früherer Messwert in diesen sieben Tagen.';
 const date=new Date(start);date.setDate(date.getDate()+prior);
 const when=date.toLocaleDateString('de-DE',{day:'numeric',month:'long'});
 const format=new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
 // Erst die sichtbaren Tagesmittel runden, damit die Differenz dazu passt.
 const tenths=n=>Math.round(Number(n.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:1}))*10);
 const diff=tenths(value)-tenths(days[prior]);
 return 'Am '+when+' lag dein Tagesmittel bei '+format.format(days[prior])+' kg. '+
  (diff===0?'Beide Tagesmittel sind gerundet gleich.':(index===6?'Heute sind es bisher':'An diesem Tag waren es')+' '+format.format(Math.abs(diff)/10)+' kg '+(diff>0?'mehr':'weniger')+'.');
}
function fwZugriffHinweis(os,err,subject){
 const message=err?.message;
 if(err?.code==='UNIMPLEMENTED')return 'Diese App-Version kann den Wert noch nicht lesen. Prüfe im '+(os==='ios'?'App Store':'Play Store')+', ob ein Update für SVBSC verfügbar ist. Du kannst ohne Tracker weitertrainieren.';
 if(err?.code==='HEALTH_ACCOUNT')return 'Die Gesundheitsdaten auf diesem Handy sind für dieses Konto gesperrt. Nutze das ursprünglich verbundene Konto.';
 if(err?.code==='HEALTH_WINDOW'||message==='Zeitraum geändert. Bitte erneut abrufen.')return 'Abfrage veraltet. Bitte erneut abrufen.';
 if(message==='Cancelled')return 'Abgebrochen. Du kannst ohne Tracker weitertrainieren.';
 if(fwLeserechtFehlt(os,err))return subject+' nicht verfügbar. Die Lesefreigabe fehlt. In Health Connect kannst du unter App-Berechtigungen für SVBSC einzelne Werte freigeben. Du kannst auch ohne Tracker trainieren.';
 if(message==='Android 14')return 'Die Geräteanbindung dieser App braucht Android 14 oder neuer. Du kannst ohne Tracker weitertrainieren.';
 if(err?.code==='HEALTH_ACCESS')return 'Kein Zugriff. '+subject+' nicht verfügbar. Die App konnte den Zugriff für dein Konto nicht bestätigen. Du kannst ohne Tracker weitertrainieren.';
 const path=os==='ios'?'Öffne Health und tippe auf dein Profilbild. Wähle unter Datenschutz die Apps und dann SVBSC.':
  'Suche in den Einstellungen nach Health Connect. Öffne die App-Berechtigungen für SVBSC.';
 return subject+' nicht verfügbar. '+path+' Prüfe die Lesefreigabe und ob dein Tracker den Wert erfasst hat. Training geht auch ohne Tracker.';
}
function fwLeserechtFehlt(os,err){
 return os==='android'&&((err?.message==='Permission'&&!err.code)||(err?.message==='Permission revoked'&&err.code==='HEALTH_ACCESS'));
}
function fwAbrufStoppen(os,err){
 return !err?.verbindung&&(fwLeserechtFehlt(os,err)||err?.message==='Cancelled'||['HEALTH_ACCESS','HEALTH_ACCOUNT','HEALTH_WINDOW','UNIMPLEMENTED'].includes(err?.code));
}
const fwEinzelwerte=Object.freeze({
 oxygen:['SpO₂','%'],pressure:['Blutdruck','mmHg'],glucose:['Blutzucker','mmol/l'],
 breath:['Atemfrequenz','pro Min.'],hrv:['HRV','ms']
});
function fwEinzelwert(status,k,data,os,reset,current){
 const values=data?.values,age=Date.now()-data?.time;
 if(!Array.isArray(values)||values.length!==(k==='pressure'?2:1)||!Array.from(values).every(n=>Number.isFinite(n)&&n>0)||
    !Number.isSafeInteger(data.time)||!Number.isFinite(age)||age<0||age>=604800000||(k==='oxygen'&&values[0]>100)){
  status.textContent='Kein freigegebener Wert in den letzten sieben Tagen.';return;
 }
 const [name,unit]=fwEinzelwerte[k];
 const label=k==='hrv'?(os==='ios'?'HRV (SDNN)':'HRV (RMSSD)'):name;
 const stamp=new Date(data.time).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
 const value=document.createElement('strong'),hint=document.createElement('p');
 value.textContent=label+' · '+values.map(n=>n.toLocaleString('de-DE',{maximumFractionDigits:1})).join('/')+' '+unit;
 hint.textContent='Letzter Eintrag vom '+stamp+' Uhr. Kein Livewert. Keine medizinische Bewertung.';
 if(k==='hrv')hint.textContent+=' Achte beim Vergleich auf das Verfahren. SDNN und RMSSD berechnen die Schwankungen zwischen Herzschlägen unterschiedlich.';
 if(k==='oxygen')hint.textContent+=' Ohne Messung bleibt der Tag offen. Dieser Wert beeinflusst deinen Erholungsvergleich nicht.';
 status.replaceChildren(value,hint);
 if(Array.isArray(data.daily)&&data.daily.length<=7){
  const today=new Date(),dates=Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()-i,12));
  const rows=new Map();
  // The validated latest sample also belongs in a sparse daily response.
  for(const entry of [{time:data.time,values},...data.daily]){
   if(!Number.isSafeInteger(entry?.time)||entry.time>data.time||!Array.isArray(entry.values)||entry.values.length!==values.length||
      !Array.from(entry.values).every(v=>Number.isFinite(v)&&v>0)||(k==='oxygen'&&entry.values[0]>100))continue;
   const d=new Date(entry.time),index=dates.findIndex(day=>day.toDateString()===d.toDateString());
   if(index<0||rows.get(index)?.time>=entry.time)continue;
   rows.set(index,entry);
  }
  if(rows.size){
   const history=document.createElement('details'),title=document.createElement('summary');
   history.className='hz-daily';title.textContent='Letzte Messung je Tag · '+rows.size+' von 7';history.append(title);
   dates.forEach((day,i)=>{
    const row=document.createElement('div'),date=document.createElement('span'),number=document.createElement('b'),entry=rows.get(i);
    date.textContent=i===0?'Heute':day.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
    if(entry){
     const time=document.createElement('small');
     time.textContent=new Date(entry.time).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
     date.append(time);
     number.textContent=entry.values.map(n=>n.toLocaleString('de-DE',{maximumFractionDigits:1})).join('/')+' '+unit;
    }else{number.textContent='Keine Daten';row.className='hz-no-data'}
    row.append(date,number);history.append(row);
   });
   if(status.closest('.hz-night')){
    const week=document.createElement('section'),readout=document.createElement('output');
    week.className='hz-vital-week';week.setAttribute('aria-label',label+' im Wochenverlauf');
    const strip=document.createElement('div'),buttons=[];
    const choose=index=>{
     const day=dates[index],entry=rows.get(index);
     const caption=day.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
     readout.textContent=caption+(entry?' · '+new Date(entry.time).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr':'');
     const result=document.createElement('b');
     result.textContent=entry?entry.values.map(n=>n.toLocaleString('de-DE',{maximumFractionDigits:1})).join('/')+' '+unit:'Keine Messung';
     readout.append(result);
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===6-j)));
    };
    for(let i=6;i>=0;i--){
     const day=dates[i],b=document.createElement('button');
     b.type='button';b.textContent=day.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2);
     b.setAttribute('aria-label',day.toLocaleDateString('de-DE',{dateStyle:'full'})+(rows.has(i)?', Messung vorhanden':', keine Messung'));
     b.classList.toggle('recorded',rows.has(i));
     b.onclick=()=>{if(current())choose(i)};
     buttons.push(b);strip.append(b);
    }
    choose(Math.min(...rows.keys()));
    week.append(strip,readout);status.append(week);
   }
   status.append(history);
  }
 }
 return fwMessfenster(status,k,reset,current,data.time+604800000);
}
function fwAppHinweis(panel,os,uid){
 const android=os==='android',name=android?'Health Connect':'Apple Health';
 panel.dataset.appUpdate='1';
 panel.innerHTML='<summary></summary><div class="fw-app-info"><strong></strong><p></p><small></small></div>';
 panel.querySelector('summary').textContent=name+(android?' · Geräteinfo':' · Update nötig');
 const info=panel.querySelector('.fw-app-info');
 info.querySelector('strong').textContent='Training ohne Uhr möglich';
 info.querySelector('p').textContent=android?'Diese SVBSC-Version kann noch keine Trainingswerte aus Health Connect lesen. Die Anbindung benötigt Android 14 oder neuer.':'Diese SVBSC-Version kann noch keine Trainingswerte aus Apple Health lesen. Prüfe im App Store, ob du SVBSC aktualisieren kannst.';
 const build=info.querySelector('small');
 build.textContent=android?'Android':'iPhone';
 if(android||os==='ios'){
  const link=document.createElement('a');
  link.href=os==='ios'?'https://apps.apple.com/de/app/id6833882593':'https://play.google.com/store/apps/details?id=pro.kaderwerk.svbsc';
  link.target='_blank';link.rel='noopener noreferrer';link.textContent=android?'Zum Play Store':'Zum App Store';info.append(link);
  if(os==='android'){
   const help=document.createElement('details'),label=document.createElement('summary'),tip=document.createElement('p'),test=document.createElement('a');
   label.textContent='Nur „Öffnen“ im Play Store?';
   tip.textContent='Prüfe mit dem Google-Konto deiner Einladung, an welchem Test du teilnimmst. Interner Test und Alpha können unterschiedliche Versionen anbieten.';
   test.href='https://play.google.com/apps/testing/pro.kaderwerk.svbsc';
   test.target='_blank';test.rel='noopener noreferrer';test.textContent='Testteilnahme prüfen';
   help.append(label,tip,test);info.append(help);
  }
 }
 panel.addEventListener('toggle',async()=>{
  if(!panel.open||build.dataset.loaded||!panel.isConnected||SVU?.id!==uid||window.__svbcOut)return;
  try{
   const meta=await window.Capacitor?.Plugins?.App?.getInfo?.();
   if(!build.isConnected||SVU?.id!==uid||window.__svbcOut||!/^\d{1,10}$/.test(String(meta?.build)))return;
   build.textContent=(android?'Android':'iPhone')+' · Installierter Build '+meta.build;
   build.dataset.loaded='1';
  }catch{}
 });
}
function fwDaten(h){
  const cap=window.Capacitor, os=cap?.getPlatform?.(), uid=FW.owner;
  const api=cap?.isPluginAvailable?.('SVSteps') && cap.Plugins?.SVSteps;
  if(!uid||uid!==SVU?.id||FW.wahl?.art!=='coach'||FW.demo||SVU.jugend_spieler||!['ios','android'].includes(os))return;
  const panel=h.querySelector('.fw-geraet');
  if(!panel)return;
  panel.hidden=false;
  const exposed=cap.PluginHeaders?.find?.(h=>h.name==='SVSteps')?.methods;
  if(typeof api?.fitnessWeek!=='function'||(Array.isArray(exposed)&&!exposed.some(m=>m.name==='fitnessWeek'))){
    fwAppHinweis(panel,os,uid);return;
  }
  panel.innerHTML=`<summary>${os==='ios'?'Apple Health':'Health Connect'} · Wochenverlauf</summary>
    <p>Wähle, welche Daten du für die letzten sieben Tage ansehen möchtest. ${os==='ios'?'Deine Apple Watch synchronisiert mit Apple Health.':'Dein Tracker muss mit Health Connect synchronisieren.'} Die Werte bleiben auf diesem Gerät und können zeitversetzt eintreffen.</p>
    <div class="fw-metriken">${Object.entries(fwMessarten).map(([k,[name]])=>'<button type="button" data-mess="'+k+'" aria-pressed="false">'+name+'</button>').join('')}</div>
    <div role="status"></div>`;
  const status=panel.querySelector('[role=status]'), buttons=[...panel.querySelectorAll('button')];
  let seq=0;
  let cancel;
  function reset(){seq++;cancel?.();status.replaceChildren();buttons.forEach(b=>b.setAttribute('aria-pressed','false'))}
  const methods=cap.PluginHeaders?.find?.(h=>h.name==='SVSteps')?.methods;
  if(!FW.demo&&typeof api.fitnessWeek==='function'&&(!Array.isArray(methods)||methods.some(m=>m.name==='fitnessWeek'))){
    const probe=document.createElement('button'),result=document.createElement('output');
    probe.type='button';probe.className='btn ghost';probe.dataset.pulsprobe='';
    probe.textContent='Puls der letzten 15 Minuten prüfen';
    result.setAttribute('aria-live','polite');result.hidden=true;
    panel.querySelector('summary').after(probe,result);
    probe.onclick=async()=>{
      if(probe.disabled)return;
      reset();
      const id=seq,valid=()=>id===seq&&panel.isConnected&&panel.open&&!window.__svbcOut&&uid===SVU?.id&&uid===FW.owner&&FW.wahl?.art==='coach'&&!FW.demo&&!document.hidden;
      if(!valid())return;
      probe.disabled=true;result.hidden=false;result.textContent='Puls wird geprüft …';
      let timer=setTimeout(()=>{if(valid()){reset();result.hidden=false;result.textContent='Keine Antwort. Prüfe die Synchronisierung deiner Uhr.'}},20000);
      cancel=()=>{clearTimeout(timer);probe.disabled=false;result.hidden=true;result.textContent=''};
      try{
        const text=await fwPulsProbe(api,uid,valid,os==='ios'?'Apple Health':'Health Connect');
        if(valid())result.textContent=text;
      }catch(err){
        if(valid())result.textContent=err?.verbindung?'Verbindung unterbrochen. Bitte erneut prüfen.':fwZugriffHinweis(os,err,'Puls');
      }finally{
        if(valid()){clearTimeout(timer);probe.disabled=false;timer=setTimeout(()=>{if(id===seq)reset()},60000)}
        else if(id===seq)reset()
      }
    };
  }
  if(!FW.demo&&typeof api.fitnessWeek==='function'&&typeof api.restingWeek==='function'&&
     (!Array.isArray(methods)||['fitnessWeek','restingWeek'].every(k=>methods.some(m=>m.name===k)))){
    const check=document.createElement('button');
    check.type='button';check.className='btn ghost';check.dataset.datencheck='';
    check.textContent='Schlaf, Ruhepuls und Aktivenergie prüfen';
    const result=document.createElement('div');result.className='fw-datenstand';result.hidden=true;
    result.setAttribute('aria-live','polite');
    panel.querySelector('.fw-metriken').before(check,result);
    check.onclick=async()=>{
      if(check.disabled)return;
      reset();
      const id=seq,start=new Date();
      const valid=()=>id===seq&&panel.isConnected&&panel.open&&uid===SVU?.id&&uid===FW.owner&&
        FW.wahl?.art==='coach'&&!FW.demo&&!window.__svbcOut&&!document.hidden;
      if(!valid())return;
      check.disabled=true;result.hidden=false;result.textContent='Prüfe die letzten sieben Tage …';
      let timer=setTimeout(()=>{if(valid()){reset();result.hidden=false;result.textContent='Keine Antwort. Versuch es nach der Synchronisierung erneut.'}},30000);
      cancel=()=>{clearTimeout(timer);check.disabled=false;result.hidden=true;result.replaceChildren()};
      const fragment=document.createDocumentFragment();
      let missing=false;
      try{
        for(const k of ['sleep','rest','energy']){
          let data;
          try{
            data=await fwGeraeteLesen(uid,valid,()=>k==='rest'?api.restingWeek({account:uid}):api.fitnessWeek({account:uid,metric:k}),k);
          }catch(err){
            if(!valid())return;
            if(['HEALTH_ACCESS','HEALTH_ACCOUNT','HEALTH_WINDOW'].includes(err?.code))throw err;
          }
          if(!valid())return;
          const values=!fwAktuelleWoche(data)?null:k==='sleep'?fwSchlafTage(data):Array.from(data.days,n=>fwTageszahl(k,n));
          const last=values?.findLastIndex(n=>n!==null)??-1;
          const row=document.createElement('div'),label=document.createElement('strong'),when=document.createElement('span');
          label.textContent=fwMessarten[k][0];
          if(last<0)when.textContent=data==null?'Abruf fehlgeschlagen':values?'Keine Werte':'Zeitraum prüfen';
          else{
            const day=new Date(data.start);day.setDate(day.getDate()+last);
            const date=last===6?'Heute':last===5?'Gestern':day.toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
            when.textContent=date+' · '+values.filter(n=>n!==null).length+' von 7 Tagen';
          }
          missing||=last!==6;
          row.append(label,when);fragment.append(row);
        }
        const now=new Date();
        if(start.toDateString()!==now.toDateString()||start.getTimezoneOffset()!==now.getTimezoneOffset()||(start.getHours()<12)!==(now.getHours()<12))throw Error();
        const note=document.createElement('p');
        note.textContent=missing?'Nicht alles ist aktuell. Prüfe die Freigaben in '+(os==='ios'?'Apple Health':'Health Connect')+' und synchronisiere deine Uhr.':'Für heute liegen Einträge vor. Das bestätigt keine Live-Verbindung.';
        fragment.append(note);result.replaceChildren(fragment);
      }catch(err){
        if(valid())result.textContent=err?.verbindung?'Kontoprüfung unterbrochen. Bitte erneut versuchen.':fwZugriffHinweis(os,err,'Datencheck');
      }finally{
        if(valid()){clearTimeout(timer);check.disabled=false;timer=setTimeout(()=>{if(id===seq)reset()},60000)}
        else if(id===seq)reset();
      }
    };
  }
  panel.fwAusblenden=reset;
  panel.ontoggle=()=>{if(!panel.open)reset()};
  buttons.forEach(b=>b.onclick=async()=>{
    reset();const id=seq,k=b.dataset.mess,[name,unit]=fwMessarten[k];
    const current=()=>id===seq&&panel.isConnected&&panel.open&&!window.__svbcOut&&uid===SVU?.id&&uid===FW.owner&&FW.wahl?.art==='coach'&&!document.hidden;
    if(!current())return;
    b.setAttribute('aria-pressed','true');status.textContent='Werte werden geladen';
    const wait=setTimeout(()=>{if(current()){reset();status.textContent='Keine Antwort. Bitte erneut abrufen.'}},30000);
    cancel=()=>clearTimeout(wait);
    try{
      const data=await fwGeraeteLesen(uid,current,()=>k==='steps'?api.week({account:uid}):k==='rest'?api.restingWeek({account:uid}):api.fitnessWeek({account:uid,metric:k}),k);
      if(!current())return;
      clearTimeout(wait);
      if(fwEinzelwerte[k]){
        cancel=fwEinzelwert(status,k,data,os,reset,current);return;
      }
      if(!fwAktuelleWoche(data)){status.textContent='Keine aktuellen Wochenwerte. Prüfe den Zeitraum auf deinem Gerät.';return}
      const avg=['pulse','rest','weight'].includes(k);
      const days=k==='sleep'?fwSchlafTage(data):Array.from(data.days,n=>fwTageszahl(k,n));
      const valid=days.filter(n=>n!==null);
      if(!valid.length){status.textContent='Keine freigegebenen Messwerte für diese Woche.';return}
      const max=Math.max(...valid,1),fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:['distance','weight','sleep'].includes(k)?1:0});
      const lastIndex=days.lastIndexOf(valid.at(-1));
      let summary='';
      const list=days.map((n,i)=>{
        const date=new Date(data.start);date.setDate(date.getDate()+i);
        const day=date.toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'});
        const mins=Math.round(n*60);
        const duration=[mins>=60?Math.floor(mins/60)+' h':'',mins%60?mins%60+' min':''].filter(Boolean).join(' ')||'< 1 min';
        const number=n===null?'Kein Wert':k==='sleep'?duration:n.toLocaleString('de-DE',{maximumFractionDigits:k==='distance'?3:1})+' '+unit;
        if(i===lastIndex){
          const today=i===6,sleep=k==='sleep';
          const when=today?(sleep?(new Date().getHours()<12?'Seit gestern Mittag':'Bis heute Mittag'):'Heute bisher'):
            (sleep?'Schlafzeitraum bis ':'Letzter Tageswert · ')+day+(sleep?' um 12 Uhr':'');
          const missing=today?'':'<small>'+(sleep?'Für den aktuellen Schlafzeitraum fehlt ein Wert.':'Für heute fehlt ein Wert.')+'</small>';
          summary='<div class="fw-messstand"><small>'+when+'</small><strong>'+number+'</strong>'+missing+'</div>';
        }
        return '<li><span>'+day+'</span><b>'+number+'</b></li>';
      }).reverse().join('');
      status.innerHTML=`${summary}<p>${name} · ${k==='sleep'?(os==='ios'?'Schlafphasen':'Schlafsitzungen')+' von Mittag bis Mittag':avg?'Tagesmittel':'Tagessumme'} in ${unit}</p><div class="fw-bars" aria-hidden="true">${days.map((n,i)=>{
        const date=new Date(data.start);date.setDate(date.getDate()+i);
        const ok=Number.isFinite(n)&&n>=0;
        return '<span><b>'+(ok?fmt(n):'·')+'</b><i style="height:'+(ok?Math.round(n/max*70):0)+'px"></i>'+date.toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})+'</span>';
      }).join('')}</div><p>${valid.length} von 7 Tagen mit Werten. ${lastIndex!==6?'':k==='sleep'?(new Date().getHours()<12?'Heute bis jetzt erfasst.':'Der letzte Zeitraum endete heute um 12 Uhr.'):'Heute ist noch nicht abgeschlossen.'}</p>
      <details class="fw-tagesliste"><summary>Tageswerte ansehen</summary><ul>${list}</ul></details>
      ${['sleep','rest'].includes(k)&&data.consistentOrigin===false?'<p>Die Datenquelle ist unklar oder hat gewechselt. Deshalb zeigen wir nur Tageswerte.</p>':lastIndex===6&&['sleep','rest'].includes(k)?fwVergleich(days,k):''}
      ${k==='weight'?'<p>'+fwGewichtsvergleich(days,lastIndex,data.start,data.consistentOrigin)+'</p><p>Deine Tagesmittel bleiben privat. Einträge kannst du in deiner Gesundheits-App ergänzen.</p>':''}
      ${k==='energy'?'<p>Geschätzte Aktivkalorien des Tages, inklusive anderer Aktivitäten.</p>':''}`;
      cancel=fwMessfenster(status,k,reset,current);
    }catch(err){clearTimeout(wait);if(current())status.textContent=fwZugriffHinweis(os,err,name)}
  });
}
function fwPausenplan(d){
 const plan=Number(d?.plan?.pause_s)||45;
 const locker=FW.modus==='easy'?Math.max(0,60-plan):0;
 const temp=FW.pausenwahl;
 const heute=temp&&temp.owner===FW.owner&&temp.plan===d?.plan?.id&&temp.tag===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const extra=(heute||(FW.wahl?.art==='coach'&&['pause','beides'].includes(FW.wahl.wunsch)))?20:0;
 return {plan,locker,extra,sek:plan+locker+extra};
}
function fwPaarzeit(d,sek){
 if(!d?.plan?.paare?.length||!Number.isInteger(sek)||sek<1)return '';
 const counts=new Map();
 for(const s of d.saetze||[])counts.set(s.uebung,(counts.get(s.uebung)||0)+1);
 const open=fwFolge(d).filter(x=>x.satz>(counts.get(x.u.k)||0));
 if(!open.length)return '';
 const pair=open.filter(x=>x.paar===open[0].paar);
 const times=pair.map(x=>fwSatzNr(d.letzte?.[x.u.k],x.satz)?.dauer_s);
 const measured=times.filter(n=>Number.isSafeInteger(n)&&n>0&&n<=3600);
 const pauses=(pair.length-1)*sek;
 const fmt=n=>[n>=60?Math.floor(n/60)+' Min.':'',n%60?n%60+' Sek.':''].filter(Boolean).join(' ');
 const title='Paar '+(open[0].paar+1)+' · '+pair.length+(pair.length===1?' Satz offen':' Sätze offen');
 if(measured.length!==pair.length)return title+'. '+(pauses?'Allein für Pausen dazwischen '+fmt(pauses)+' ':'')+'Für eine Zeitschätzung fehlen Satzzeiten.';
 return title+' · ca. '+fmt(pauses+measured.reduce((a,b)=>a+b,0))+' Auf Basis deiner letzten Satzzeiten'+(pauses?' mit '+fmt(pauses)+' Pause dazwischen.':'.')+' Ohne Aufwärmen und Gerätewechsel.';
}
function fwZeitwahl(host,rows,owner){
 const group=document.createElement('div'),label=document.createElement('small'),msg=document.createElement('p');
 group.className='fw-metriken fw-zeitwahl';group.setAttribute('role','group');group.setAttribute('aria-label','Verfügbare Zeit');
 label.textContent=rows?'Zeit ab dem nächsten Satz':'Zeit für künftige Einheiten';
 msg.setAttribute('role','status');msg.className='fw-zeitinfo';
 host.append(label,group,msg);
 const valid=()=>owner&&owner===FW.owner&&owner===SVU?.id&&FW.wahl?.art==='coach'&&group.isConnected;
 function draw(){
  const min=FW.wahl?.zeitMin,chosen=[15,30,45,60].includes(min);
  for(const button of group.children)button.setAttribute('aria-pressed',String(Number(button.value)===(chosen?min:0)));
  msg.textContent='';msg.hidden=!chosen;
  if(!chosen)return;
  if(!rows){msg.textContent='Beim nächsten Start berücksichtigt die Zeitübersicht '+min+' Minuten. Dein Plan bleibt gleich.';return}
  let end=null,unknown=false;
  for(const [index,row] of rows){
   if(row.missing){unknown=true;break}
   if(row.total>min*60)break;
   end={index,...row};
  }
  msg.textContent=end?'Bis Paar '+(end.index+1)+' brauchst du ungefähr '+Math.ceil(end.total/60)+' Min. '+(unknown?'Für weitere Paare fehlen Zeiten.':'Plane zusätzlich Zeit für Gerätewechsel ein.'):
   unknown?'Für das nächste Paar fehlen Satzzeiten.':'Das nächste Paar dauert voraussichtlich länger. Kürze dafür keine Pausen.';
 }
 for(const value of [15,30,45,60,0]){
  const b=document.createElement('button');b.type='button';b.value=String(value);b.textContent=value?value+' Min.':'Offen';
  b.onclick=()=>{
   if(!valid())return;
   const w={...FW.wahl};if(value)w.zeitMin=value;else delete w.zeitMin;
   if(!fwMerken(owner,w)){msg.hidden=false;msg.textContent='Die Auswahl konnte nicht gespeichert werden.';return}
   FW.wahl=w;draw();
  };
  group.append(b);
 }
 draw();
}
function fwZeitfenster(h,d,sek,hide){
 const box=h.querySelector('.fw-zeitfenster');
 if(!box)return;
 box.hidden=true;
 const list=box.querySelector('ol');
 box.querySelector('.fw-zeitbudget')?.remove();
 list.replaceChildren();
 if(hide||FW.wahl?.art!=='coach'||!d?.plan?.paare?.length||!Number.isInteger(sek)||sek<1)return;
 const counts=new Map();
 for(const s of d.saetze||[])counts.set(s.uebung,(counts.get(s.uebung)||0)+1);
 let total=0,n=0,missing=0;
 const rows=new Map();
 for(const x of fwFolge(d)){
  if(x.satz<=(counts.get(x.u.k)||0))continue;
  const t=fwSatzNr(d.letzte?.[x.u.k],x.satz)?.dauer_s;
  if(Number.isSafeInteger(t)&&t>0&&t<=3600)total+=t;else missing++;
  if(n++)total+=sek;
  rows.set(x.paar,{total,n,missing});
 }
 if(!rows.size)return;
 const budget=document.createElement('div');budget.className='fw-zeitbudget';
 list.before(budget);fwZeitwahl(budget,rows,FW.owner);
 for(const [index,row] of rows){
  const li=document.createElement('li'),label=document.createElement('span'),time=document.createElement('strong');
  label.textContent='Bis Paar '+(index+1)+' · '+row.n+(row.n===1?' Satz':' Sätze');
  time.textContent=row.missing?'Zeit offen':'ca. '+Math.ceil(row.total/60)+' Min.';
  li.style.cssText='display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:6px 0';
  li.append(label,time);list.append(li);
 }
 box.querySelector('small:last-child').textContent='Ab dem nächsten Satz, mit '+sek+' Sek. Pause zwischen den Sätzen. Ohne Aufwärmen und Gerätewechsel.'+(missing?' Für '+missing+(missing===1?' Satz fehlt die letzte Zeit.':' Sätze fehlen die letzten Zeiten.'):' Grundlage sind deine letzten Satzzeiten.')+' Nimm dir bei Bedarf mehr Pause.';
 box.hidden=false;
}
function fwPausenblick(h){
 const el=h.querySelector('.fw-pausenblick');
 if(!el)return;
 el.hidden=['rest','stop'].includes(FW.modus);
 fwZeitfenster(h,FW.d,fwPausenplan(FW.d).sek,el.hidden);
 const span=h.querySelector('.fw-paarzeit');
 if(span){
  span.textContent=el.hidden||FW.wahl?.art!=='coach'?'':fwPaarzeit(FW.d,fwPausenplan(FW.d).sek);
  span.hidden=!span.textContent;
  const detail=h.querySelector('.fw-zeitfenster');
  if(detail&&!detail.hidden&&detail.querySelectorAll('li').length>1)detail.querySelector('summary').after(span);
  else if(detail&&detail.contains(span))detail.before(span);
 }
 if(el.hidden){el.textContent='';return}
 const {plan,locker,extra,sek}=fwPausenplan(FW.d);
 const why=[plan+' Sek. laut Plan'];
 if(locker)why.push('+'+locker+' Sek. für „Locker“');
 if(extra)why.push('+20 Sek. auf deinen Wunsch');
 el.textContent=locker||extra?'Pause · '+sek+' Sek. ('+why.join(', ')+')':'Pause · '+sek+' Sek. laut Plan';
}
function fwCheck(h){
  const box=h.querySelector('.fw-check');
  if(!box)return;
  const los=h.querySelector('#fwLos');
  const msg=box.querySelector('p');
  const calendar=FW.wahl?.art==='coach'&&typeof svTageslage==='function'?
    svTageslage(FW.d,'senior','fit','offen','frei'):null;
  const previous=FW.teamHinweis;
  const current=calendar?.pause?calendar.text:null;
  const fresh=current&&current!==previous;
  const cleared=previous&&!current&&FW.teamAuto&&FW.modus==='rest';
  FW.teamHinweis=current;
  const info=h.querySelector('.fw-teaminfo');
  if(info&&calendar){
   info.textContent=calendar.info;
   info.hidden=!calendar.info;
  }
  const change=mode=>{
    FW.teamAuto=false;
    if(mode!=='plan'||!calendar||calendar.pause||calendar.planOffen||!Array.isArray(FW.d?.termine)||FW.d.termineVeraltet)FW.reserve={};
    FW.modus=mode;
    h.querySelector('.fw-coach')?.fwUpdate?.();
    const sensor=h.querySelector('.fw-gurt'),pause=mode==='stop'||mode==='rest';
    if(sensor)sensor.hidden=pause;
    if(pause){
     FW.letzter=null;
     if(FW.gurt||FW.koppelt||FW.puls)fwTrennen();
    }
    fwPausenblick(h);
    box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    box.closest('#fwHub')?.querySelector('.sv-jahr')?.dispatchEvent(new Event('sv-mode'));
    if(los)los.disabled=mode==='stop'||mode==='rest';
    const next=h.querySelector('[data-fw-next]');
    if(next)next.hidden=mode==='stop'||mode==='rest';
    msg.textContent=mode==='rest'?(calendar?.pause?calendar.text:'Heute keine Extraeinheit. Dein Trainingsstand bleibt erhalten.'):mode==='stop'?'Pausiere bei Schmerzen oder ungeklärten Beschwerden. Lass die Ursache fachlich abklären.':mode==='easy'?'Heute ohne Steigerung. Verlängere die Pause bei Bedarf.':'Du kannst jederzeit länger pausieren oder aufhören.';
  };
  // A deliberate day choice wins over later edits to weekly preferences.
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{box.fwManuell=true;change(b.dataset.mode)});
  box.fwNeuBewerten=()=>{
    if(!box.isConnected||FW.owner!==SVU?.id||FW.wahl?.art!=='coach'||!los||!los.isConnected)return '';
    if(box.fwManuell||FW.d?.saetze?.length||['stop','rest'].includes(FW.modus))return 'Deine heutige Auswahl bleibt bestehen.';
    const vorher=FW.modus;
    FW.modus=null;
    fwCheck(h);
    if(vorher===FW.modus)return '';
    return FW.modus==='easy'?'Heute ist jetzt „Locker“ vorausgewählt.':FW.modus==='plan'?'Heute ist wieder „Nach Plan“ vorausgewählt.':'Heute ist Erholung vorgesehen.';
  };
  const last=FW.wahl?.art==='coach'?FW.d?.verlauf?.letzte_rpe:null;
  const week=fwWochenwert(FW.wahl);
  const auto=!!current&&FW.modus!=='stop'&&(!FW.modus||FW.teamAuto||(fresh&&FW.modus!=='rest'));
  const reasons=[];
  if(fwSchwerAktuell(FW.d).length)reasons.push('Ein Satz war dir heute zu schwer');
  if(Number.isInteger(last)&&last>=8&&last<=10)reasons.push('Letzte Anstrengung '+last+' von 10');
  if(week===1)reasons.push('Die Woche war dir zu viel');
  else if(fwTagebuchLocker())reasons.push('Im Tagebuch hast du „Zu viel“ gewählt');
  if(FW.wahl?.art==='coach'&&['leicht','beides'].includes(FW.wahl.wunsch))reasons.push('Du möchtest weniger Belastung');
  const base=reasons.length?'easy':'plan';
  if(auto&&!FW.teamAuto)FW.vorTermin=FW.modus;
  change(auto?'rest':cleared?(FW.vorTermin==='easy'?'easy':base):FW.modus||base);
  FW.teamAuto=auto;
  if(reasons.length&&FW.modus==='easy'){
    msg.textContent=reasons.join('. ')+'. Heute locker, ohne Steigerung. Du kannst auch pausieren.';
  }
  if(week===2&&FW.modus==='plan')msg.textContent='Letzte Woche war wenig Zeit. Such dir heute ein passendes Zeitfenster. Du musst nichts nachholen.';
  if(week===0&&FW.modus==='plan')msg.textContent='Dein letzter Wochenrhythmus hat gepasst. Behalte ihn bei, wenn du dich heute gut fühlst.';
  if(calendar?.planOffen&&FW.modus==='plan')msg.textContent='Bis zum Kalenderabgleich bleiben die Wiederholungen unverändert.';

}
const fwPulsGeht = () => !!(fwGurtPlugin()||navigator.bluetooth?.requestDevice);
function fwGurtPlugin(){
 const cap=window.Capacitor;
 return ['ios','android'].includes(cap?.getPlatform?.())&&cap.isPluginAvailable?.('BluetoothLe')?cap.Plugins?.BluetoothLe:null;
}
function fwGurtDaten(v,receive=fwPulsSetzen){
 if(!v||v.byteLength<2||((v.getUint8(0)&1)&&v.byteLength<3))return receive(null,'Messwert fehlt');
 if((v.getUint8(0)&6)===4)return receive(null,'Sitz des Gurts prüfen');
 receive((v.getUint8(0)&1)?v.getUint16(1,true):v.getUint8(1));
}
// WebViews können beim Sperren Timer einfrieren, ohne visibilitychange zu senden.
// Beim Zurückkehren sofort prüfen, ohne die laufende Messung zu unterbrechen.
function fwGurtWach(wake){
 let inactive=false,paused=false,hidden=false;
 const suspended=()=>inactive||paused||hidden||document.hidden;
 const events=['pagehide','pageshow','sv-native-pause','sv-native-resume','sv-app-active'];
 const change=e=>{
  if(e.type==='sv-app-active')inactive=e.detail===false;
  if(e.type==='sv-native-pause')paused=true;
  if(e.type==='sv-native-resume')paused=false;
  if(e.type==='pagehide')hidden=true;
  if(e.type==='pageshow')hidden=false;
  wake();
  if(suspended()&&FW.puls)fwPulsSetzen(null,'Messlücke · Warte auf neuen Puls');
 };
 document.addEventListener('visibilitychange',change);
 for(const name of events)window.addEventListener(name,change);
 const stop=()=>{
  document.removeEventListener('visibilitychange',change);
  for(const name of events)window.removeEventListener(name,change);
 };
 stop.suspended=suspended;
 return stop;
}
async function fwGurtNativ(plugin,valid,lost,session=FW,reconnectId=null){
 // Serialisieren, damit eine späte Trennung keine neue Kopplung desselben Gurts beendet.
 const prior=FW.bleEnde;
 let release;
 FW.bleEnde=new Promise(resolve=>{release=resolve});
 let stopWake,stopWatch,opt,dis,notify,connecting=false,started=false,closed=false;
 // Ein blockierter Plugin-Aufruf darf die gemeinsame Warteschlange nicht festhalten.
 const bounded=async(task,ms=15000,listener=false)=>{
  let timer,expired=false;
  const deadline=new Promise((_,reject)=>{
   timer=setTimeout(()=>{expired=true;reject(Error('Bluetooth timeout'))},ms);
  });
  const result=Promise.resolve(task).then(handle=>{
   if(expired&&listener)Promise.resolve().then(()=>handle?.remove()).catch(()=>{});
   return handle;
  });
  try{return await Promise.race([result,deadline])}finally{clearTimeout(timer)}
 };
 const wake=()=>{if(!valid())lost();else if(session===FW)fwPulsVeraltet()};
 const close=async()=>{
  if(closed)return;
  closed=true;stopWatch?.();
  stopWake?.();
  try{await bounded(notify?.remove(),2000)}catch{}
  try{await bounded(dis?.remove(),2000)}catch{}
  if(started)try{await bounded(plugin.stopNotifications(opt),2000)}catch{}
  if(connecting)try{await bounded(plugin.disconnect({deviceId:opt.deviceId}),2000)}catch{}
  release();
 };
 const check=()=>{if(!valid()||closed)throw Error('Cancelled')};
 try{
  await prior;check();
  const service='0000180d-0000-1000-8000-00805f9b34fb',characteristic='00002a37-0000-1000-8000-00805f9b34fb';
  // Nur im selben geöffneten Health-Dialog erneut verbinden. Keine Systemabfrage beim Wiederholen.
  let deviceId=reconnectId;
  if(deviceId){
   if(typeof plugin.isEnabled==='function'){
    const state=await bounded(plugin.isEnabled());check();
    if((state?.value??state)===false)throw Error('Bluetooth disabled');
   }
  }else{
   if(typeof P696Devices!=='undefined'&&P696Devices.ready)await bounded(P696Devices.ready(plugin,check));
   else await bounded(plugin.initialize({androidNeverForLocation:true}));
   check();
   deviceId=(await plugin.requestDevice({services:[service]})).deviceId;check();
  }
  if(!deviceId)throw Error('Cancelled');
  opt={deviceId,service,characteristic};
  dis=await bounded(plugin.addListener('disconnected|'+deviceId,()=>{if(!closed)lost()}),15000,true);check();
  connecting=true;
  await bounded(plugin.connect({deviceId}));check();
  if(session===FW)stopWake=fwGurtWach(wake);
  notify=await bounded(plugin.addListener(['notification',deviceId,service,characteristic].join('|'),packet=>{
   if(closed)return;
   if(!valid()){lost();return}
   if(stopWake?.suspended?.())return;
   const hex=typeof packet?.value==='string'?packet.value.replace(/\s/g,''):'';
   if(!/^(?:[a-f0-9]{2}){2,512}$/i.test(hex))return fwGurtDaten(null,session.read);
   fwGurtDaten(new DataView(Uint8Array.from(hex.match(/../g),v=>parseInt(v,16)).buffer),session.read);
  }),15000,true);check();
  started=true;
  await bounded(plugin.startNotifications(opt));check();
  if(session!==FW){
   document.addEventListener('visibilitychange',wake);
   stopWake=()=>document.removeEventListener('visibilitychange',wake);
  }
  session.abmelden=close;session.gurt={native:true};
  if(typeof P696Devices!=='undefined'&&P696Devices.watchBluetooth)stopWatch=P696Devices.watchBluetooth(plugin,lost);
  if(session!==FW)return deviceId;
 }catch(error){await close();throw error}
}
// Nachträglicher Mittelwert. Kein Eingang in Live-Puls, Pausendauer oder Bewertung.
function fwUhrMerken(before,after,t){
 if(FW.wahl?.art!=='coach'||!t?.sekunden||!after.einheit?.id||FW.owner!==SVU?.id)return;
 const added=after.saetze.filter(x=>x.id&&!before.saetze.some(y=>y.id===x.id));
 if(added.length!==1||added[0].dauer_s!==t.sekunden||added[0].uebung!==FW.letzter?.k||
    added[0].id!==FW.letzter.satzId||added[0].id!==after.gespeicherter_satz||
    (before.einheit?.id&&before.einheit.id!==after.einheit.id))return;
 const unit=after.einheit.id;
 if(FW.uhr?.unit!==unit||FW.uhr.uid!==FW.owner)FW.uhr={unit,uid:FW.owner,zeiten:new Map()};
 FW.uhr.zeiten.set(added[0].id,{k:added[0].uebung,satzId:added[0].id,startMs:t.startMs,ende:t.ende,sekunden:t.sekunden});
}
function fwSatzUhrwert(h,ergebnis=false){
 if(FW.demo)return;
 const uid=FW.owner,last=FW.letzter,cap=window.Capacitor,os=cap?.getPlatform?.();
 const api=cap?.Plugins?.SVSteps,slot=ergebnis?h.querySelector('.fw-heute'):h.querySelector('.fw-check')||h.querySelector('.fw-messwert');
 const unit=FW.d?.einheit?.id;
 const validTime=t=>Number.isInteger(t?.sekunden)&&t.sekunden>=1&&t.sekunden<=3600&&
   Number.isSafeInteger(t.startMs)&&Number.isSafeInteger(t.ende)&&t.ende>t.startMs&&t.ende<=Date.now()&&
   Math.abs(t.ende-t.startMs-t.sekunden*1000)<=510;
 const passt=(s,t)=>validTime(t)&&s.id===t.satzId&&s.uebung===t.k&&s.dauer_s===t.sekunden;
 const gehoertZuSatz=t=>!!t&&!!unit&&FW.d?.einheit?.id===unit&&FW.uhr?.uid===uid&&FW.uhr.unit===unit&&
   FW.d.saetze.some(s=>FW.uhr.zeiten.get(s.id)===t&&passt(s,t));
 const rows=ergebnis&&unit&&FW.uhr?.uid===uid&&FW.uhr.unit===unit?
   FW.d.saetze.map(s=>({s,t:FW.uhr.zeiten.get(s.id)})).filter(({s,t})=>passt(s,t)):[];
 let chosen=ergebnis?rows.at(-1)?.t:FW.uhr?.zeiten.get(last?.satzId);
 if(!gehoertZuSatz(chosen)||(!ergebnis&&(last.k!==chosen.k||last.startMs!==chosen.startMs||last.ende!==chosen.ende||last.sekunden!==chosen.sekunden)))return;
 if(!slot||!uid||uid!==SVU?.id||FW.wahl?.art!=='coach'||!['ios','android'].includes(os)||
   !api?.fitnessWeek||!validTime(chosen))return;
 const area=document.createElement('details');
 area.className='fw-watch';
 area.innerHTML='<summary>Puls im letzten Satz abrufen</summary><p></p><button type="button" class="fw-link"></button><p role="status"></p>';
 const btn=area.querySelector('button'),out=area.querySelector('[role=status]');
 const source=os==='ios'?'Apple Health':'Health Connect';
 const labelRead='Aus '+source+' lesen';
 const time=ms=>new Date(ms).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const describe=()=>{area.querySelector('p').textContent=chosen?
   time(chosen.startMs)+' bis '+time(chosen.ende)+' Uhr · Ø Puls während des Satzes. Nur hier sichtbar.':''};
 describe();btn.textContent=labelRead;slot.after(area);
 let seq=0,expiry;
 const reset=()=>{seq++;clearTimeout(expiry);out.textContent='';btn.disabled=false;btn.textContent=labelRead};
 const valid=id=>id===seq&&area.isConnected&&area.open&&!document.hidden&&FW.owner===uid&&SVU?.id===uid&&
    FW.letzter===last&&FW.wahl?.art==='coach'&&!window.__svbcOut&&
    gehoertZuSatz(chosen);
 if(ergebnis){
   area.querySelector('summary').textContent='Puls nach Satz ansehen';
   const select=document.createElement('select');
   select.setAttribute('aria-label','Gemessener Satz');
   const exercises=FW.d.plan.paare.flat();
   const label=document.createElement('p');
   label.id='fwUhrTitel';select.setAttribute('aria-describedby',label.id);
   rows.forEach(({s,t},i)=>{
     const title=exercises.find(x=>x.k===s.uebung)?.titel||s.uebung;
     const clock=new Date(t.startMs).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
     const option=new Option(clock+' Uhr · Satz '+s.nr,String(i));
     option.dataset.title=title+' · '+t.sekunden+' s';
     select.add(option);
   });
   select.selectedIndex=rows.length-1;
   select.onchange=()=>{
     reset();chosen=rows[select.selectedIndex]?.t;describe();
     label.textContent=select.selectedOptions[0]?.dataset.title||'';
   };
   select.onchange();btn.before(select,label);
 }
 area.ontoggle=()=>{if(!area.open)reset()};
 const conceal=()=>{reset();area.open=false};
 const hide=()=>{if(document.hidden)conceal()};
 const nativeState=e=>{if(e.detail===false)conceal()};
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('sv-native-pause',conceal);
 window.addEventListener('sv-app-active',nativeState);
 window.addEventListener('pagehide',conceal);
 const watcher=new MutationObserver(()=>{
   if(area.isConnected)return;
   watcher.disconnect();document.removeEventListener('visibilitychange',hide);
   window.removeEventListener('sv-native-pause',conceal);
   window.removeEventListener('sv-app-active',nativeState);
   window.removeEventListener('pagehide',conceal);
   reset();
 });
 watcher.observe(h,{childList:true,subtree:true});
 for(let parent=h.parentNode;parent;parent=parent.parentNode)watcher.observe(parent,{childList:true});
