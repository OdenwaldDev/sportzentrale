   const xp=data.einheiten*100+bonus;
   slot.innerHTML=xp?'<h4>Fit-Inn · Level '+(1+Math.floor(xp/500))+'</h4><progress aria-label="Fit-Inn-Level" max="500" value="'+xp%500+'"></progress><p>'+xp+' XP · davon '+bonus+' Booster-XP</p>':'';
  }
  entry('Fit-Inn',()=>window.svRingside(valid,update));row.append(slot);update(data.bonus_xp);
 },()=>{});
};

function fiPumpWeeks(weeks){
 if(!Array.isArray(weeks)||weeks.length!==4)return null;
 const day=86400000,fmt=x=>x.split('-').reverse().join('.');
 const periods=[];
 for(const w of weeks){
  if(!Number.isSafeInteger(w?.saetze)||w.saetze<0||!Number.isInteger(w.tage)||w.tage<0||w.tage>7||
    !/^\d{4}-\d{2}-\d{2}$/.test(w.bis))return null;
  const end=Date.parse(w.bis);
  if(!Number.isFinite(end)||new Date(end).toISOString().slice(0,10)!==w.bis||
     (periods.length&&end-periods.at(-1).end!==7*day))return null;
  const start=new Date(end-6*day).toISOString().slice(0,10);
  if(w.von!=null&&w.von!==start)return null;
  periods.push({end,range:fmt(start)+' – '+fmt(w.bis)});
 }
 const trend=document.createElement('details');trend.className='fi-trend';
 const add=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 const stats=w=>w.saetze+(w.saetze===1?' Satz':' Sätze')+' · '+w.tage+(w.tage===1?' Tag':' Tage');
 const title=add(trend,'summary','7 Tage · '+stats(weeks[3]));
 const panel=add(trend,'div');panel.className='fi-week-panel';
 const bars=add(panel,'div');bars.className='fi-weeks';
 bars.setAttribute('role','group');bars.setAttribute('aria-label','Sätze je 7 Tage');
 const top=Math.max(1,...weeks.map(w=>w.saetze));
 const info=add(panel,'div');info.className='fi-week-info';info.setAttribute('aria-live','polite');info.setAttribute('aria-atomic','true');
 const choose=i=>{
  const w=weeks[i];
  Array.from(bars.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  title.textContent=trend.open?'Sätze · letzte 28 Tage':'7 Tage · '+stats(weeks[3]);
  info.replaceChildren();
  add(info,'small',periods[i].range);add(info,'strong',stats(w));
  if(Number.isSafeInteger(w.minuten)&&w.minuten>0)add(info,'span',w.minuten+' Min. Cardio');
  if(Number.isInteger(w.gemessen)&&w.gemessen>0&&w.gemessen<=w.saetze&&Number.isSafeInteger(w.satzzeit)&&w.satzzeit>0){
   const t=w.satzzeit;
   add(info,'span',(t<60?t+' s':Math.floor(t/60)+' min '+String(t%60).padStart(2,'0')+' s')+' · '+w.gemessen+' von '+w.saetze+(w.saetze===1?' Satz':' Sätzen')+' gemessen');
  }
  if(w.tage&&Number.isFinite(w.rpe)&&w.rpe>0&&w.rpe<=10&&Number.isSafeInteger(w.rpe_anzahl)&&w.rpe_anzahl>0)
   add(info,'span','Ø Anstrengung '+w.rpe.toLocaleString('de-DE')+'/10 · '+w.rpe_anzahl+(w.rpe_anzahl===1?' Angabe':' Angaben'));
 };
 weeks.forEach((w,i)=>{
  const button=add(bars,'button');button.type='button';
  button.setAttribute('aria-label',periods[i].range+' · '+stats(w));
  add(button,'b',w.saetze);const bar=add(button,'i');bar.style.height=72*w.saetze/top+'px';
  add(button,'span',fmt(w.bis).slice(0,5));button.onclick=()=>choose(i);
 });
 choose(3);trend.ontoggle=()=>choose(3);
 return trend;
}
function fiPumpJournal(parent,gear,training,valid){
 const pad=document.createElement('button');pad.type='button';pad.className='fi-pad';
 pad.setAttribute('aria-label','Trainingsplan und Fortschritt öffnen');
 pad.innerHTML='<b>696<br>PUMP</b><small>TRAININGSBUCH</small>';gear.append(pad);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let sound=false,ctx;
 try{sound=localStorage.getItem('fi-paper')==='1'}catch{}
 function turn(){
  if(!sound||document.hidden||!valid())return;
  try{
   ctx??=new AudioContext();const n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.16),ctx.sampleRate);
   const v=n.getChannelData(0);let last=0;
   for(let i=0;i<v.length;i++){last=.72*last+.28*(Math.random()*2-1);v[i]=last*.12*Math.sin(Math.PI*i/v.length)**2}
   const src=ctx.createBufferSource();src.buffer=n;src.connect(ctx.destination);src.start();
  }catch{}
 }
 parent.addEventListener('close',()=>{ctx?.close().catch(()=>{})},{once:true});
 pad.onclick=async()=>{
  if(!valid()||pad.disabled||!parent.open)return;
  pad.disabled=true;turn();
  if(!reduced()&&pad.animate)try{await pad.animate([{scale:1},{scale:1.55,rotate:'0deg',translate:'35% -42%'}],{duration:240,easing:'ease-out'}).finished}catch{}
  pad.disabled=false;
  if(!valid()||!parent.open)return;
  const book=document.createElement('dialog');book.className='fi-journal';book.setAttribute('aria-label','696 Pump Trainingsbuch');
  book.innerHTML='<header><b>696 PUMP</b><button data-audio>Ton</button><button aria-label="Zur Bank">×</button></header><nav><button>Plan</button><button>Verlauf</button></nav><article></article>';
  parent.append(book);book.showModal();
  const body=book.querySelector('article'),audio=book.querySelector('[data-audio]'),tabs=book.querySelectorAll('nav button');
  const ok=()=>book.open&&parent.open&&valid();
  const sync=()=>{audio.setAttribute('aria-label','Blätterton');audio.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 10l5 5m0-5-5 5')+'"/></svg>';audio.setAttribute('aria-pressed',String(sound))};sync();
  audio.onclick=()=>{sound=!sound;sync();try{localStorage.setItem('fi-paper',sound?'1':'0')}catch{}turn()};
  book.querySelector('header button:last-child').onclick=()=>book.close();
  const stop=()=>book.close();parent.addEventListener('close',stop);
  book.onclose=()=>{parent.removeEventListener('close',stop);book.remove()};
  let page=-1;
  function show(next){
   if(!ok()||page===next)return;
   if(page!==-1){turn();if(!reduced())body.animate([{transform:'perspective(700px) rotateY('+(next?-16:16)+'deg)',opacity:.5},{transform:'none',opacity:1}],{duration:240})}
   page=next;body.replaceChildren();body.scrollTop=0;
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(next===i)));
   const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;body.append(el);return el};
   const go=(label,fn)=>{const b=add('button',label);b.onclick=()=>{if(ok()){book.close();parent.close();fn()}}};
   if(!next){
    add('h2',training.plan.titel);
    training.plan.paare.flat().forEach((u,i)=>{const row=add('div',u.titel);row.className='fi-line';const num=document.createElement('small');num.textContent=String(i+1).padStart(2,'0');row.prepend(num)});
    go('Zum Training →',training.open);
   }else{
    const anchor=add('div','');anchor.className='fw-optionen';training.history(body);
    const history=body.querySelector('.fw-historie');if(history)history.open=true;
    const weeks=fiPumpWeeks(training.blocks);
    if(weeks)body.append(weeks);
    if(training.health)go('Trackerwerte →',training.health);
   }
  }
  tabs.forEach((b,i)=>b.onclick=()=>show(i));show(0);
  let start;
  body.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('select,button,input')?e.touches[0]:null},{passive:true});
  body.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;start=null;if(Math.abs(x)>Math.max(55,Math.abs(y)*2))show(x<0?1:0)},{passive:true});
 };
}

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
// Bei fehlender Bestätigung nur die Bedienung freigeben. Ein Timeout sagt
// nichts über den Serverstand aus, deshalb niemals automatisch neu schreiben.
async function fwMitFrist(rpc){
 const controller=typeof AbortController==='function'?new AbortController():null;
 let timer;
 try{
  const request=controller&&typeof rpc.abortSignal==='function'?rpc.abortSignal(controller.signal):rpc;
  return await Promise.race([request,new Promise((_,reject)=>{
   timer=setTimeout(()=>{reject(new Error('Fit-Inn: Bestätigung fehlt'));controller?.abort()},20000);
  })]);
 }finally{clearTimeout(timer)}
}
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
 return Array.from(data.days,(n,i)=>{
  const end=new Date(now);end.setDate(end.getDate()+i-6);end.setHours(12,0,0,0);
  const start=new Date(end);start.setDate(start.getDate()-1);
  const hours=(Math.min(end.getTime(),now.getTime())-start.getTime())/3600000;
  return Number.isFinite(n)&&n>0&&n<=hours?n:null;
 });
}
async function fwGeraeteLesen(uid,valid,read,metric='',parallel=false){
 // Die Gerätebrücke kann bereits umgeschaltet sein, während die Ansicht noch das alte Konto zeigt.
 const ids=()=>[globalThis.SVBC?.user?.id,globalThis.SVBC?.profile?.id,globalThis.__SVBC_USER?.id];
 const initial=ids();
 const current=()=>valid()&&!!uid&&!globalThis.__svbcOut&&ids().every((id,i)=>
  (!initial[i]||initial[i]===id)&&(!id||id===uid));
 const check=async()=>{
  if(!current())throw Error('Beendet');
  let result;
  // Eine unterbrochene Kontoprüfung muss auch bereits gelesene Teilwerte verwerfen.
  try{result=await fwSb()?.rpc('sv_geraetezugriff',{p_konto:uid,p_bereich:'fitness'})}
  catch{throw Object.assign(Error('Kontoprüfung unterbrochen'),{code:'HEALTH_ACCESS',verbindung:true})}
  if(result?.error && result.status===0)throw Object.assign(Error('Kontoprüfung unterbrochen'),{code:'HEALTH_ACCESS',verbindung:true});
  if(!current()||result?.error||result?.data!==true)throw Object.assign(Error('Keine Freigabe'),{code:'HEALTH_ACCESS'});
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
 if(!current())throw Error('Beendet');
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
   Promise.resolve().then(()=>{
    if(!valid())throw Error('Beendet');
    if(Date.now()>=bis)throw Error('timeout');
    return read();
   })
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
   out.innerHTML='<strong>'+Math.floor(min/60)+' Std. '+min%60+' Min.</strong><p>'+(os==='ios'?'Schlafphasen':'Schlafsitzungen')+' seit gestern Mittag bis spätestens heute Mittag. Die Aufzeichnung kann unvollständig sein.</p>'+(data.consistentOrigin!==true?'<p>Schlaf nur als Tageswert. Die Datenquelle ist unklar oder hat gewechselt.</p>':fwVergleich(days,'sleep'))+'<p>Was passt zu deinem Gefühl? Wähle oben selbst.</p>';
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
// Auch vor dem Einfrieren im Seiten-Cache alle laufenden Anzeigen entwerten.
window.addEventListener('pagehide',fwMesswerteAusblenden);
window.addEventListener('sv-native-pause',fwMesswerteAusblenden);
window.addEventListener('sv-app-active',e=>{if(e.detail===false)fwMesswerteAusblenden()});
function fwVergleich(days,key,now=new Date(),index=6,compact=false){
 const sleep=key==='sleep',prior=days.slice(0,index).filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
 const value=days[index],today=index===6;
 if(prior.length<4||!Number.isFinite(value)||value<=0)return !today?'':'<p>Noch kein Vergleich. Heute und mindestens vier frühere Tage mit Daten werden benötigt.</p>';
 const median=(prior[Math.floor(prior.length/2)]+prior[Math.floor((prior.length-1)/2)])/2;
 const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
 if(!sleep){
  const delta=value-median;
  if(compact)return '<b>'+(Math.abs(delta)<0.05?'Ähnlich':fmt(Math.abs(delta))+' bpm '+(delta>0?'darüber':'darunter'))+'</b> · Median '+fmt(median)+' bpm';
  return '<p>Ruhepuls · Median aus '+prior.length+' früheren Tagen: '+fmt(median)+' bpm. '+(today?'Heute bisher ':'An diesem Tag ')+(Math.abs(delta)<0.05?'ähnlich':fmt(Math.abs(delta))+' bpm '+(delta>0?'darüber':'darunter'))+'.</p><p>Ein einzelner Wert erklärt die Ursache nicht.</p>';
 }
 const minutes=Math.round(median*60),delta=Math.round(value*60)-minutes;
 const duration=n=>[n>=60?Math.floor(n/60)+' Std.':'',n%60?n%60+' Min.':''].filter(Boolean).join(' ')||'unter einer Minute';
 const baseline='Median aus '+prior.length+' früheren Schlafzeiträumen: '+duration(minutes).replace(/[.]$/,'')+'.';
 if(today&&now.getHours()<12)return '<p>'+baseline+' Der aktuelle Zeitraum läuft noch bis 12 Uhr. Für den Vergleich danach neu laden.</p>';
 if(compact)return '<b>'+(delta===0?'Gleich lang':duration(Math.abs(delta))+(delta>0?' länger':' kürzer'))+'</b> · Median '+duration(minutes);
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
  // During account changes the native profile may change before SVU and FW.
  const auth=window.SVBC?.user?.id,profile=window.SVBC?.profile?.id;
  const allowed=()=>!!uid&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut&&
    (!auth||window.SVBC?.user?.id===auth)&&(!window.SVBC?.user?.id||window.SVBC.user.id===uid)&&
    (!profile||window.SVBC?.profile?.id===profile)&&(!window.SVBC?.profile?.id||window.SVBC.profile.id===uid)&&
    !window.SVBC?.profile?.jugend_spieler&&FW.wahl?.art==='coach'&&!FW.demo&&!SVU.jugend_spieler&&!window.__SVBC_USER?.jugend_spieler&&
    (!window.__SVBC_USER?.id||window.__SVBC_USER.id===uid)&&
    !(typeof fiJugend==='function'&&fiJugend())&&!(typeof jkIstKind==='function'&&jkIstKind());
  if(!allowed()||!['ios','android'].includes(os))return;
  const panel=h.querySelector('.fw-geraet');
  if(!panel)return;
  panel.hidden=false;
  const exposed=cap.PluginHeaders?.find?.(h=>h.name==='SVSteps')?.methods;
  if(typeof api?.fitnessWeek!=='function'||(Array.isArray(exposed)&&!exposed.some(m=>m.name==='fitnessWeek'))){
    fwAppHinweis(panel,os,uid);return;
  }
  panel.innerHTML=`<summary>${os==='ios'?'Apple Health':'Health Connect'} · Wochenverlauf</summary>
    <p class="fw-week-note">Letzte 7 Tage · Nur auf diesem Gerät. Die Synchronisierung kann etwas dauern.</p>
    <div class="fw-metriken fw-week-values">${[
      ['Aktivität',['steps','distance','energy','pulse']],
      ['Erholung',['sleep','rest','hrv','breath']],
      ['Körperwerte',['weight','oxygen','pressure','glucose']]
    ].map(([label,keys])=>'<div role="group" aria-label="'+label+'"><strong>'+label+'</strong>'+keys.map(k=>'<button type="button" data-mess="'+k+'" aria-pressed="false">'+fwMessarten[k][0]+'</button>').join('')+'</div>').join('')}</div>
    <div role="status"></div>`;
  const status=panel.querySelector('[role=status]'), buttons=[...panel.querySelectorAll('button')];
  let seq=0;
  let cancel,guard;
  function reset(){
    seq++;clearInterval(guard);guard=null;cancel?.();cancel=null;
    status.replaceChildren();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  function validRead(id){
    if(id!==seq)return false;
    if(!panel.isConnected||!allowed()||!panel.open||document.hidden){reset();return false}
    // Ein Kontowechsel kann auch nach der letzten Antwort eintreffen.
    // Nur die geöffnete Messansicht überwachen, ohne weitere Geräteabrufe.
    guard??=setInterval(()=>validRead(id),500);
    return true;
  }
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
      const id=seq,valid=()=>validRead(id);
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
      const valid=()=>validRead(id);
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
    const current=()=>validRead(id);
    if(!current())return;
    b.closest('[role=group]').after(status);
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
      if(!valid.length){
        const label=document.createElement('b'),hint=document.createElement('p');
        label.textContent=name+' · Keine Werte in 7 Tagen';
        hint.textContent='Prüfe in '+(os==='ios'?'Apple Health':'Health Connect')+', ob Messungen vorliegen und der Lesezugriff aktiv ist.';
        status.replaceChildren(label,hint);return;
      }
      const max=Math.max(...valid,1);
      const fmt=n=>{
        if(k==='sleep'){
          const minutes=Math.round(n*60);
          return minutes?Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0'):'&lt;1 min';
        }
        if(k==='distance'&&n>0&&n<1)return n<0.001?'&lt;1 m':Math.round(n*1000)+' m';
        const digits=k==='distance'?2:['weight','energy'].includes(k)?1:0;
        if(n>0&&n<0.5*10**(-digits))return digits?'&lt;0,1':'&lt;1';
        if(n>=10000&&digits)return Math.round(n).toLocaleString('de-DE');
        return n.toLocaleString('de-DE',{maximumFractionDigits:digits});
      };
      const lastIndex=days.lastIndexOf(valid.at(-1));
      const interactive=k==='sleep'||k==='rest',readings=[];
      const mixed=k==='sleep'?data.consistentOrigin!==true:data.consistentOrigin===false;
      const comparison=i=>mixed?'<p>Die Datenquelle ist unklar oder hat gewechselt. Deshalb zeigen wir nur Tageswerte.</p>':
        Number.isFinite(days[i])?fwVergleich(days,k,new Date(),i,true):'';
      let summary='';
      const list=days.map((n,i)=>{
        const date=new Date(data.start);date.setDate(date.getDate()+i);
        const day=date.toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'});
        const mins=Math.round(n*60);
        const duration=[mins>=60?Math.floor(mins/60)+' h':'',mins%60?mins%60+' min':''].filter(Boolean).join(' ')||'< 1 min';
        const number=n===null?'Kein Wert':k==='sleep'?duration:k==='distance'&&n>0&&n<1?fmt(n):n>0&&n<0.05?'&lt;0,1 '+unit:n.toLocaleString('de-DE',{maximumFractionDigits:k==='distance'?3:1})+' '+unit;
        readings.push({day,number});
        if(i===lastIndex){
          const today=i===6,sleep=k==='sleep';
          const when=today?(sleep?(new Date().getHours()<12?'Seit gestern Mittag':'Bis heute Mittag'):'Heute bisher'):
            (sleep?'Schlafzeitraum bis ':'Letzter Tageswert · ')+day+(sleep?' um 12 Uhr':'');
          const missing=today?'':'<small>'+(sleep?'Für den aktuellen Schlafzeitraum fehlt ein Wert.':'Für heute fehlt ein Wert.')+'</small>';
          summary='<div class="fw-messstand"><small>'+when+'</small><strong>'+number+'</strong>'+missing+'</div>';
        }
        return '<li><span>'+day+'</span><b>'+number+'</b></li>';
      }).reverse().join('');
      const note=interactive&&!mixed?'<p>Vergleich mit mindestens vier früheren Messwerten im angezeigten Zeitraum. '+(k==='sleep'?'Auch Schlaf am Tag zählt.':'Ein einzelner Wert erklärt die Ursache nicht.')+'</p>':'';
      const caption=k==='sleep'?(os==='ios'?'Schlafphasen':'Schlafsitzungen')+' · Mittag bis Mittag (h:mm)':
        k==='steps'?'Schritte pro Tag':k==='distance'?'Strecke pro Tag · km und m':name+' · '+(avg?'Tagesmittel':'Tagessumme')+' in '+unit;
      status.innerHTML=`${summary}${interactive?'<div class="fw-day-comparison">'+comparison(lastIndex)+'</div>':''}${interactive?'':'<p>'+caption+'</p>'}<div class="fw-bars" aria-hidden="true">${days.map((n,i)=>{
        const date=new Date(data.start);date.setDate(date.getDate()+i);
        const ok=Number.isFinite(n)&&n>=0;
        return '<span><b>'+(ok?fmt(n):'–')+'</b><i style="height:'+(ok&&n>0?Math.max(3,Math.round(n/max*70)):0)+'px"></i>'+date.toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})+'</span>';
      }).join('')}</div><p>${valid.length} von 7 Tagen mit Werten. ${lastIndex!==6?'':k==='sleep'?(new Date().getHours()<12?'Heute bis jetzt erfasst.':'Der letzte Zeitraum endete heute um 12 Uhr.'):'Heute ist noch nicht abgeschlossen.'}</p>
      <details class="fw-tagesliste"><summary>Tageswerte ansehen</summary>${interactive?'<p>'+caption+'</p>'+note:''}<ul>${list}</ul></details>
      ${k==='weight'?'<p>'+fwGewichtsvergleich(days,lastIndex,data.start,data.consistentOrigin)+'</p><p>Deine Tagesmittel bleiben privat. Einträge kannst du in deiner Gesundheits-App ergänzen.</p>':''}
      ${k==='energy'?'<p>Geschätzte Aktivkalorien des Tages, inklusive anderer Aktivitäten.</p>':''}`;
      if(interactive){
        const chart=status.querySelector('.fw-bars'),head=status.querySelector('.fw-messstand');
        const initialHeading=head.innerHTML;
        const detail=status.querySelector('.fw-day-comparison');
        chart.removeAttribute('aria-hidden');
        chart.setAttribute('role','group');chart.setAttribute('aria-label',name+' · Tag auswählen');
        const controls=Array.from(chart.children,(column,i)=>{
          const button=document.createElement('button'),{day,number}=readings[i];
          button.type='button';button.className='fw-day-pick';
          button.setAttribute('aria-pressed',String(i===lastIndex));
          button.setAttribute('aria-label',day+' · '+number.replace('&lt;','<'));
          button.tabIndex=i===lastIndex?0:-1;
          button.onkeydown=e=>{
            if(e.altKey||e.ctrlKey||e.metaKey||!current()||!chart.isConnected)return;
            const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:controls.length-1}[e.key];
            if(!Number.isInteger(target))return;
            e.preventDefault();
            if(!controls[target])return;
            controls[target].focus({preventScroll:true});
            controls[target].click();
          };
          button.onclick=()=>{
            if(!current()||!chart.isConnected)return;
            controls.forEach((b,j)=>{b.tabIndex=i===j?0:-1;b.setAttribute('aria-pressed',String(i===j))});
            const when=i===6?(k==='sleep'?(new Date().getHours()<12?'Seit gestern Mittag':'Bis heute Mittag'):'Heute bisher'):
              k==='sleep'?'Bis '+day+' · 12 Uhr':day;
            head.innerHTML=i===lastIndex?initialHeading:'<small>'+when+'</small><strong>'+number+'</strong>';
            detail.innerHTML=comparison(i);
          };
          column.append(button);return button;
        });
      }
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
     if(FW.gurt||FW.koppelt||FW.puls||FW.watchPulse)fwTrennen();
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
// Only advertise a paired watch on a native build that declares the bridge.
// A new iPhone connection needs a new, ephemeral approval on the watch.
function fwWatchLink(){
 const rng=window.crypto;
 if(typeof rng.randomUUID==='function')return rng.randomUUID();
 // Custom WebView schemes may omit randomUUID but expose secure random bytes.
 const bytes=rng.getRandomValues(new Uint8Array(16));
 bytes[6]=(bytes[6]&15)|64;
 bytes[8]=(bytes[8]&63)|128;
 return Array.from(bytes,(n,i)=>([4,6,8,10].includes(i)?'-':'')+n.toString(16).padStart(2,'0')).join('');
}
function fwWatchSource(){
 const cap=window.Capacitor,platform=cap?.getPlatform?.();
 if(!['ios','android'].includes(platform)||window.__svbcOut||typeof SVU==='undefined'||!SVU?.id||
    SVU.jugend_spieler||window.__SVBC_USER?.jugend_spieler||
    (window.__SVBC_USER?.id&&window.__SVBC_USER.id!==SVU.id)||
    (typeof fiJugend==='function'&&fiJugend())||(typeof jkIstKind==='function'&&jkIstKind())||
    !cap.PluginHeaders?.some(h=>h.name==='Project696Health'&&h.methods?.some(m=>m.name==='watchPulse'))||
    typeof cap.Plugins?.Project696Health?.watchPulse!=='function')return null;
 const apple=platform==='ios';
 if(apple&&typeof window.crypto?.randomUUID!=='function'&&typeof window.crypto?.getRandomValues!=='function')return null;
 return {apple,name:apple?'Apple Watch':'Galaxy Watch',api:cap.Plugins.Project696Health,
  request:account=>apple?{account,link:fwWatchLink()}:{account}};
}
function fwAppleWatchHint(code){
 if(code==='waiting')return 'Warte auf Puls …';
 if(code==='pending')return '„Puls ans iPhone?“ auf der Apple Watch mit dem Haken bestätigen.';
 if(code==='unavailable')return 'Apple Watch nicht erreichbar. Starte ein Training in 696 auf der Uhr.';
 return 'Auf der Apple Watch 696 starten und im Training bestätigen.';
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
  // Pause kann schon während der Gerätewahl oder des Verbindungsaufbaus eintreffen.
  // Vor dem ersten await beobachten, damit inaktive Messwerte keinen Satz erreichen.
  if(session===FW)stopWake=fwGurtWach(wake);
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
   // Ein offener Systemdialog darf die Bluetooth-Warteschlange nach
   // Konto- oder Ansichtswechsel nicht blockieren. Späte Auswahl ignorieren.
   let guard;
   try{
    const cancelled=new Promise((_,reject)=>{
     guard=setInterval(()=>{if(closed||!valid())reject(Error('Cancelled'))},500);
    });
    const picker=plugin.requestDevice({services:[service]});
    const selected=await bounded(Promise.race([picker,cancelled]),60000);
    check();deviceId=selected.deviceId;
   }finally{clearInterval(guard)}
  }
  if(!deviceId)throw Error('Cancelled');
  if(session===FW&&FW.koppelt){FW.gurtInfo='Sensor wird verbunden';fwGurtZeigen();}
  opt={deviceId,service,characteristic};
  dis=await bounded(plugin.addListener('disconnected|'+deviceId,()=>{if(!closed)lost()}),15000,true);check();
  connecting=true;
  await bounded(plugin.connect({deviceId}));check();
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
