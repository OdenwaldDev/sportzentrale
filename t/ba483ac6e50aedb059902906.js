        queuedHome=null;
        // Beim Kaltstart kann die endgültige Rolle erst nach der ersten Anfrage eintreffen.
        if(uid===me()&&requestedRole!==role()&&navigator.onLine&&host.isConnected)await recheckHome();
      }
    }
  }
  // Nur ein Prüfvermerk im vorhandenen Verlauf. Keine Route, kein Versand ohne Tipp.
  const offeneLaufkarten=new Map();
  function merkeLaufkarte(uid,junior,payload){
    const tag=uid+'|'+junior+'|'+new Date(payload.p_start).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'});
    const alt=offeneLaufkarten.get(tag);
    if(alt)clearTimeout(alt.timer);
    const eintrag={uid,junior,payload,tag};
    eintrag.timer=setTimeout(()=>entferneLaufkarte(eintrag),Math.max(0,Date.parse(payload.p_start)+86400000-Date.now()));
    offeneLaufkarten.set(tag,eintrag);
    return eintrag;
  }
  function entferneLaufkarte(eintrag){
    if(offeneLaufkarten.get(eintrag.tag)!==eintrag)return;
    clearTimeout(eintrag.timer);offeneLaufkarten.delete(eintrag.tag);
  }
  function offeneLaufkarte(uid,junior,history){
    for(const entry of offeneLaufkarten.values()){
      if(entry.uid!==uid||entry.junior!==junior)continue;
      const at=Date.parse(entry.payload.p_start);
      if(Date.now()-at>=86400000||!history.some(row=>row.at===at&&row.s===entry.payload.p_sekunden)){
        entferneLaufkarte(entry);continue;
      }
      return entry;
    }
    return null;
  }
  function ladeKartenvermerk(uid,junior,rows){
    for(const row of rows){
      if(row.cardPending!==true||row.manual!==junior||!Number.isFinite(row.at)||row.at>Date.now()||
        Date.now()-row.at>=86400000||!Number.isSafeInteger(row.s)||row.s<=0||
        !Number.isFinite(row.m)||row.m<=0||row.m>99999)continue;
      const payload={p_start:new Date(row.at).toISOString(),p_meter:Math.round(row.m),p_sekunden:row.s};
      if(!offeneLaufkarte(uid,junior,rows))merkeLaufkarte(uid,junior,payload);
      break;
    }
  }
  async function logout(uid){
    for(const entry of offeneLaufkarten.values())if(!uid||entry.uid===uid)entferneLaufkarte(entry);
    geraetSpaeter=null;if(typeof P696Zubehoer!=='undefined')P696Zubehoer.reset();
    if(typeof P696Einladung!=='undefined')P696Einladung.reset();
    freeDialog?.close();
    if(uid){clearJuniorTimer(uid);refreshJuniorBanners()}
    clubLinkPending=false;
    if(!uid)return;
    stopLesefeed();preview?.close();
    for(const id of localChallenges(uid)){try{localStorage.removeItem(healthKey(uid,id));localStorage.removeItem(setupKey(uid,id));}catch(e){}}
    clearTimeout(homeNochmal);homeFehler=0;forgetStand(uid);if(queuedHome===uid){homeRequest++;queuedHome=null;}emptyHome=null;
    if(homeUid===uid){homeAt=0;homeUid='';homeModel=null;}
    if(typeof P696Gemeinsam!=='undefined')P696Gemeinsam.stop(true);
    const entry=document.querySelector('#p696entry, #p696verwaltung');if(entry?.dataset.owner===uid)entry.remove();
    if(lastReceipt?.owner===uid)lastReceipt=null;
    if(viewOwner===uid){
      openGeneration++;tabGeneration++;viewOwner=null;fixMessage='';inputCache.clear();
      if(typeof P696Live!=='undefined'&&dlg)P696Live.bind(dlg,{pack:false});
      for(const sub of dlg?.querySelectorAll('dialog[open]')||[])sub.close();
      dlg?.close();dlg?.replaceChildren();d=null;week=null;locker=null;scores={};admin=null;photos={};season={};queue=[];
    }
    await T.logout(uid).catch(()=>{});
  }
  // Auch ohne neue GPS-Punkte (Pause, Laufende) die Ersatzkarte nach Netzrückkehr ablösen.
  function laufkarteWiederherstellen(){
    if(!dlg?.open||document.hidden||navigator.onLine===false||!viewOwner||viewOwner!==me())return;
    for(const host of dlg.querySelectorAll('#p696route,[data-hier]')){
      if(!host.__rcRetryAt||host.__rcLastMap?.uid!==viewOwner||!host.isConnected)continue;
      host.__rcRetryAt=0;
      clearTimeout(host.__rcRegionTimer);host.__rcRegionTimer=null;
      void karteZeigen(host,host.__rcLastMap.o);
    }
  }
  window.addEventListener('online',laufkarteWiederherstellen);
  document.addEventListener('visibilitychange',laufkarteWiederherstellen);
  window.addEventListener('online',event=>{
    if(!dlg?.open||viewOwner!==me()||!(offline||queue.length))return;
    const uid=viewOwner,round=d?.id,epoch=openGeneration;
    const current=()=>dlg?.open&&epoch===openGeneration&&uid===me()&&viewOwner===uid&&round===d?.id;
    void T.reconnect(event).then(()=>{
      if(!current())return;
      const confirmed=queue.filter(row=>T.receiptFor(row.id,round));
      if(confirmed.length){
        queue=queue.filter(row=>!confirmed.includes(row));
        updateRunNotice();
        paintWaitingList();
        if(document.hidden||dlg.querySelector('dialog[open]')||busy){
          pendingReceipt={owner:uid,c:round,epoch,serverId:T.receiptFor(confirmed[0].id,round)};
          scheduleReceipt();
          return;
        }
      }
      return refresh(round);
    }).catch(err=>{if(current())msg(err.message)});
  });
  function paintWaitingList(){
    const list=dlg.querySelector('[data-warteliste]');
    if(list&&spielRunde())list.outerHTML=warteschlange();
  }
  let retryRefresh,pendingReceipt;
  function refreshReceipt(){
    const x=pendingReceipt;
    if(!x)return;
    if(!dlg?.open||openGeneration!==x.epoch||viewOwner!==x.owner||me()!==x.owner||d?.id!==x.c){
      pendingReceipt=null;return;
    }
    if(document.hidden||busy||T.state().run||!['lauf','team','tabelle'].includes(tab)||dlg.querySelector('dialog[open]'))return;
    pendingReceipt=null;
    void refresh(x.c).catch(()=>{
      if(dlg?.open&&openGeneration===x.epoch&&viewOwner===x.owner&&me()===x.owner&&d?.id===x.c)
        msg('Lauf übertragen. Anzeige beim nächsten Öffnen aktuell.');
    });
  }
  function scheduleReceipt(){
    clearTimeout(retryRefresh);
    retryRefresh=setTimeout(refreshReceipt,350);
  }
  document.addEventListener('visibilitychange',refreshReceipt);
  window.addEventListener('p696nachgesendet',({detail:x})=>{
    if(!x||!dlg?.open||x.owner!==me()||viewOwner!==x.owner||d?.id!==x.c||!T.receiptFor(x.id,x.c))return;
    queue=queue.filter(row=>row.id!==x.id);
    if(x.id===lastReceipt?.id)updateRunNotice();
    // Warteliste lokal korrigieren, ohne ein offenes Formular neu zu zeichnen.
    paintWaitingList();
    pendingReceipt={owner:x.owner,c:x.c,epoch:openGeneration,serverId:T.receiptFor(x.id,x.c)};
    scheduleReceipt();
  });
  function liveKey(s){
    return (s.run?.id||'')+'/'+s.active+'/'+(s.run?.spiel?s.startet+'/'+s.run.phase+'/':'')+
      // live() aktualisiert bereits Spur, Standort und Status. Die Karte beim ersten Fix stehen lassen.
      (s.run?.spiel&&s.run.phase==='recording'&&s.active?'live':Math.min(s.run?.data.punkte.length||0,2));
  }
  window.addEventListener('p696track',()=>{startKnopf();if(!dlg?.open||tab!=='lauf')return;
    const key=liveKey(T.state());
    if(lastLive!==key&&!dlg.querySelector('.p696-sheet[open]')){lastLive=key;render();}live();});
  // 0.99.296: Lauf nach 15 Minuten Stillstand automatisch beendet.
  const ENTFERNT={'23P01':'Für diese Zeit ist schon ein Lauf gespeichert. Der zweite wurde nicht übernommen.',P0699:'Unter 100 m wird kein Lauf gespeichert.'};
  window.addEventListener('p696entfernt',e=>{const x=e.detail||{};if(x.owner===me()&&dlg?.open&&d?.id===x.c)msg(ENTFERNT[x.grund]||'');});
  window.addEventListener('p696auto',e=>{
    const x=e.detail||{};if(x.owner!==me())return;
    if(T.entfernt(x.id)){if(dlg?.open)void refresh().catch(()=>{});msg(ENTFERNT[T.entfernt(x.id)]);return;}
    // Fast leer: nichts gespeichert, das Ziel fragt nach dem Screenshot
    if(x.offen){
      if(dlg?.open&&d?.id===x.c&&!dlg.querySelector('.p696-sheet[open]')){tab='lauf';render();live();}
      else msg('Dein Lauf ist beendet, aber es fehlt viel. Öffne den Run Club und trag den Screenshot deiner Uhr ein.');
      return;
    }
    if(!x.leer)lastReceipt={owner:x.owner,c:x.c,id:x.id,source:x.source,start:x.start};
    if(!dlg?.open){msg(x.leer?'Lauf ohne Strecke beendet.':'Lauf aufgenommen und gespeichert.');return;}
    const text=x.leer?'<p>Seit 15 Minuten hast du dich nicht bewegt. Eine Strecke war nicht dabei, darum wurde nichts gespeichert.</p>'
      :'<p class="p696-auto"><strong>'+km(x.m)+' km</strong> · '+clock(x.sec)+(x.spiel?'':' in Bewegung')+'</p><p>Seit 15 Minuten hast du dich nicht bewegt. Gezählt wird bis zu deiner letzten Bewegung, die Standzeit fällt weg.</p><p>Läufst du weiter, zum Beispiel '+(x.spiel?'':'nach einer Pause oder ')+'auf dem Rückweg? Dann starte einfach einen neuen Lauf.</p>';
    sheet(x.leer?'Lauf beendet':'Lauf aufgenommen und gespeichert',text,async()=>{
      tab='lauf';await refresh();setTimeout(()=>dlg?.querySelector('[data-go="start"]')?.click(),0);
    },x.spiel?'Neuen Lauf starten':'Weiter aufnehmen');
    void refresh().catch(()=>{});
  });
  window.addEventListener('hashchange',()=>{clubLinkPending=location.hash==='#project696';followClubLink();});
  // Mitteilung zur Spielrunde angetippt (523): direkt in den Run Club statt erst in das Blatt „Deine Nachricht“.
  // Nur wenn alle angetippten Nachrichten solche sind, alles andere läuft unverändert weiter.
  window.svzLaufDirekt=(data,owner,onVisible,stillSelected)=>{
    if(!owner||owner!==me())return false;
    const c=data[0].data.challenge,fall=f=>data.some(m=>m.data.fall===f);
    const pruefen=data[0].data.typ==='p696_pruefung';
    if(pruefen&&(!/^[a-f0-9-]{36}$/i.test(c)||typeof canManage!=='function'||!canManage()))return false;
    const sheet=dlg?.open&&viewOwner===owner&&dlg.querySelector('.p696-sheet[open]');
    if(sheet){
      const generation=openGeneration,layer=dlg;
      sheet.addEventListener('close',()=>{
        if(layer===dlg&&layer.open&&generation===openGeneration&&owner===me()&&stillSelected?.())
          window.svzLaufDirekt(data,owner,onVisible,stillSelected);
      },{once:true});
      return true;
    }
    const ziel=pruefen?'admin':fall('gestrichen')?'puls':fall('duell')?'tabelle':'team';
    if(ziel==='puls')P696Spiel.meineZeigen?.(c);else if(ziel==='tabelle')P696Spiel.duellZeigen?.(c);
    void open(c,ziel,onVisible).catch(()=>{if(owner===me())msg('Run Club konnte nicht geöffnet werden.')});
    return true;
  };
  if(typeof HZ_SICHT!=='undefined'){
    for(const key of ['spieler','spielermin','leitung','planer','trainer','bereich']){
      const a=HZ_SICHT[key]?.a;if(a&&!a.includes('p696entry'))a.unshift('p696entry');
    }
    const b=HZ_SICHT.leitung?.b;if(b&&!b.includes('p696verwaltung'))b.push('p696verwaltung');
  }
  const recheckHome=()=>{
    homeAt=0;emptyHome=null;
    if(!navigator.onLine){homeRequest++;queuedHome=null;}
    return home();
  };
  window.addEventListener('offline',recheckHome);
  window.addEventListener('online',recheckHome);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshJuniorBanners();void recheckHome();if(dlg?.open)void liveKilometer(true);}});
  if(typeof renderHome==='function'){const old=renderHome;renderHome=function(){const r=old.apply(this,arguments);void home(true);return r;};}
  if(clubLinkPending)setTimeout(followClubLink,0);
  // Nur im aktuellen Tab und je Konto. Keine GPS-, Gesundheits- oder Formulardaten.
  const juniorTimerKey=uid=>'sv696/timer/v1/'+uid;
  function clearJuniorTimer(uid){
    try{sessionStorage.removeItem(juniorTimerKey(uid))}catch{}
  }
  function juniorTimer(uid,history){
    try{
      const raw=sessionStorage.getItem(juniorTimerKey(uid));
      if(!raw)return null;
      const {started,ended,meters}=JSON.parse(raw),now=Date.now();
      if(Number.isSafeInteger(started)&&started>0&&started<=now&&now-started<86400000&&
          Number.isSafeInteger(ended)&&(ended===0||ended>=started&&ended<=now)&&
          !history.some(x=>x.manual&&x.id===started))return {started,ended,meters:ended&&Number.isInteger(meters)&&meters>0&&meters<=300000?meters:0};
    }catch{}
    clearJuniorTimer(uid);
    return null;
  }
  let freeDialog=null;
  function eligible696(r,m){
    const sec=r?.best?.[m];
    return !!r&&!r.manual&&[1000,5000,10000].includes(m)&&Number.isFinite(r.m)&&r.m>=Math.max(5000,m)&&
      Number.isInteger(sec)&&sec>=m/7&&sec<=Math.ceil(r.s);
  }
  function best696(runs,m,account){
    const times=[...runs.filter(r=>eligible696(r,m)).map(r=>r.best[m]),account?.[m]].filter(t=>Number.isFinite(t)&&t>=m/7);
    return times.length?Math.min(...times):null;
  }
  function records696(item,history,personal){
    return [1000,5000,10000].filter(m=>{
      const prior=best696(history,m,personal);
      return prior!==null&&eligible696(item,m)&&item.best[m]<prior;
    });
  }
  async function sync696(uid,readRuns,aktion,current){
    const call=(aktion,args={})=>rpc('free_best_distance',{aktion,...args},uid);
    if(aktion==='loeschen')return call(aktion);
    const saved=aktion==='lesen'?await call('lesen'):null;
    // A second tab can clear the device history during the read request.
    if(!current()||aktion==='lesen'&&!saved?.aktiv)return saved;
    const runs=readRuns();
    const values=[1000,5000,10000].map(m=>best696(runs,m));
    if(aktion==='lesen'&&!values.some((t,i)=>t&&t<(saved[[1000,5000,10000][i]]||Infinity)))return saved;
    const [eins,fuenf,zehn]=values;
    return call(aktion==='aktivieren'?aktion:'verbessern',{eins,fuenf,zehn});
  }
  function resttage696(end,now=Date.now()){
    const last=Date.parse(end);
    if(!Number.isFinite(last)||now>last)return '';
    const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'});
    const day=t=>Date.parse(calendar.format(t));
    const days=1+(day(last)-day(now))/86400000;
    return days>7?'':days===1?'Letzter Tag':days===2?'Vorletzter Tag':'Noch '+days+' Tage';
  }
  if(typeof customElements!=='undefined'&&!customElements.get('run-endspurt')){
    customElements.define('run-endspurt',class extends HTMLElement{
      connectedCallback(){
        const update=()=>{
          clearTimeout(this.timer);
          if(!this.isConnected)return;
          const label=resttage696(this.getAttribute('ende'));
          this.hidden=!label;
          if(this.textContent!==label)this.textContent=label;
          this.timer=setTimeout(update,60000-Date.now()%60000);
        };
        this.update=update;
        document.addEventListener('visibilitychange',update);update();
      }
      disconnectedCallback(){clearTimeout(this.timer);document.removeEventListener('visibilitychange',this.update)}
    });
  }
  const timerOwners=new WeakMap();
  function paintJuniorBanner(button){
    const uid=timerOwners.get(button);
    let timer=uid&&uid===me()?juniorTimer(uid,[]):null;
    if(timer){
      try{
        const rows=JSON.parse(localStorage.getItem('sv696/free/v1/'+uid)||'[]');
        if(Array.isArray(rows)&&rows.some(x=>x?.manual&&x.id===timer.started)){
          clearJuniorTimer(uid);timer=null;
        }
      }catch{}
    }
    button.querySelector('span').textContent=timer?(timer.ended?'Zeit gestoppt':'Stoppuhr läuft'):'Zählt nicht zur Laufchallenge.';
    button.querySelector('b').firstChild.nodeValue=(timer?(timer.ended?'Lauf auswerten':'Zur Stoppuhr'):'Freier Lauf')+' ';
  }
  function refreshJuniorBanners(){
    document.querySelectorAll('button.fr696').forEach(button=>{
      if(timerOwners.has(button))paintJuniorBanner(button);
    });
  }
  function freeBanner(junior=false){
    const button=document.createElement('button'),uid=me();
    button.type='button';button.className='fr696';
    button.innerHTML='<small>696 RUN CLUB</small><strong>Free Run</strong><span>Zählt nicht zur Laufchallenge.</span><b>Freier Lauf <i>→</i></b>';
    if(junior){timerOwners.set(button,uid);paintJuniorBanner(button)}
    button.onclick=()=>{if(uid&&uid===me())void freeOpen(junior,button)};
    return button;
  }
  let sharing=null;
  function endShare(){
    const prev=sharing;if(!prev)return;
    sharing=null;clearInterval(prev.timer);
    void prev.pending.finally(()=>T.rpc('free_team',{cmd:'stop'},prev.uid).catch(()=>{}));
  }
  function checkShare(){
    if(sharing&&(sharing.uid!==me()||sharing.run!==T.state().run||!T.state().active))endShare();
  }
  window.addEventListener('p696track',checkShare);
  async function freeOpen(junior=false,source,superview=false){
    window.svReportStep?.('free');
    const uid=me();
    if(!uid||!!isKid()!==junior||freeDialog?.open)return;
    const modal=document.createElement('dialog'),key='sv696/free/v1/'+uid;
    const valid=()=>uid===me()&&!!isKid()===junior&&modal.open;
    const healthEntry=()=>{
      const home=document.querySelector('#panel-home[data-bereich="gesundheit"]');
      return home?.querySelector('.hz-help-open:enabled')||home?.querySelector('.hz-local-launch:enabled');
    };
    let history=[],fullHistory=false,timer,watch,started=0,ended=0,waiting=false,pulse,beatMs=0,beatArea=0,lastBeat=null,phase='';
    function gapSummary(coverage,meters=coverage?.m,best=coverage?.best){
      const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
      const counted=count(coverage?.bruecken),excluded=count(coverage?.zuSchnell);
      return [
        counted?(counted===1?'1 GPS-Lücke':counted+' GPS-Lücken')+' als Luftlinie gezählt.':'',
        excluded?(excluded===1?'1 GPS-Lücke':excluded+' GPS-Lücken')+' wegen zu hohem Tempo nicht gezählt.':'',
        meters>=5000&&best&&Object.keys(best).length===0?'GPS-Daten reichen für eine Bestzeit nicht aus.':''
      ].filter(Boolean).join(' ');
    }
    function freeKm(m){
      if(goal&&m<goal&&goal-m<=5)return fmt(Math.floor(m)/1000,3);
      return E.displayKm(m);
    }
    function freeSplits(run){
      if(run.manual||!Array.isArray(run.splits))return '';
      const segments=[];
      let sum=0,fastest=Infinity;
      for(const [i,seconds] of run.splits.entries()){
        if((i+1)*1000>run.m||!Number.isFinite(seconds)||seconds<=0||(sum+=seconds)>run.s+1)break;
        fastest=Math.min(fastest,seconds);
        segments.push(seconds);
      }
      if(!segments.length)return '';
      const lines=segments.map((seconds,i)=>'<li><span>'+(i+1)+'</span><span class="fr-pace-track"><span style="width:'+Math.round(100*fastest/seconds)+'%"></span></span><b>'+clock(seconds)+'</b></li>');
      return '<section class="fr-pace-chart" aria-label="Kilometerzeiten"><span class="fr-pace-units"><span>km</span><span>min/km</span></span><ol>'+lines.slice(0,5).join('')+'</ol>'+
        (lines.length>5?'<details><summary>Ab km 6</summary><ol start="6">'+lines.slice(5).join('')+'</ol></details>':'')+'</section>';
    }
    function readFreeHistory(beforeStart=false){
      let raw;
      try{raw=localStorage.getItem(key)}catch{if(beforeStart)throw Error('Gerätespeicher gesperrt. Erlaube den Zugriff vor dem Start.');throw Error('Gerätespeicher gesperrt. Erlaube den Zugriff und speichere erneut.')}
      if(raw===null)return [];
      try{
        const rows=JSON.parse(raw);
        if(!Array.isArray(rows)||!rows.every(x=>x?.m>0&&x.s>0&&Number.isFinite(x.at)))throw Error();
        return rows.slice(0,100);
      }catch{if(beforeStart)throw Error('Verlauf nicht lesbar. Bitte vor dem Start die Spielleitung kontaktieren.');throw Error('Verlauf nicht lesbar. Deine bisherigen Läufe bleiben unverändert. Lass diese Ansicht offen und kontaktiere die Spielleitung.')}
    }
    try{history=readFreeHistory(true);if(!superview)ladeKartenvermerk(uid,junior,history)}catch{}
    let draftMeters=0,splits=[];
    const laps=(values,max)=>Array.isArray(values)?values.slice(0,100).filter((v,i)=>Number.isSafeInteger(v)&&v>0&&v<=max&&(!i||v>values[i-1])):[];
    const lapRows=(values,max)=>{
      const list=laps(values,max);
      if(!list.length)return '';
      if(max>list.at(-1))list.push(max);
      return '<ol class="jr-laps">'+list.map((v,i)=>'<li><span>Runde '+(i+1)+'</span><b>'+clock(v-(list[i-1]||0))+'</b><span>'+clock(v)+'</span></li>').join('')+'</ol>';
    };
    const juniorBox=()=>junior&&Array.from(document.querySelectorAll('[data-j696]')).find(el=>el.dataset.owner===uid);
    const canOffer=item=>item?.manual&&item.m>0&&item.m<=99999&&juniorBox()&&Date.now()>=Date.parse('2026-12-27T23:00:00Z')&&Date.now()<Date.parse('2027-01-24T23:00:00Z')&&berlinDay(item.at)===berlinDay(Date.now());
    function berlinDay(ms){return new Date(ms).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})}
    if(junior){
      const resume=juniorTimer(uid,history);
      if(resume){
        ({started,ended,meters:draftMeters}=resume);
        try{splits=laps(JSON.parse(sessionStorage.getItem(juniorTimerKey(uid))).splits,Math.floor(((ended||Date.now())-started)/1000))}catch{}
      }
    }
    const timeOnly='Nur die Zeit ist gesichert. Lass den Lauf bis zum Speichern offen.';
    const timerUnsaved='Stoppuhr nur hier verfügbar. Lass die Ansicht bis zum Speichern offen.';
    function saveTimer(){
      try{
        sessionStorage.setItem(juniorTimerKey(uid),JSON.stringify({started,ended,...(ended&&draftMeters?{meters:draftMeters}:{}),...(splits.length?{splits}:{})}));
        if([timeOnly,timerUnsaved].includes(notice.textContent))say('');
      }
      catch{
        if(ended&&draftMeters){
          try{
            sessionStorage.setItem(juniorTimerKey(uid),JSON.stringify({started,ended}));
            say(timeOnly);
            return;
          }catch{}
        }
        clearJuniorTimer(uid);
        say(timerUnsaved);
      }
    }
    const goalKey='sv696/week-goal/v1/'+uid;
    let goal=0;
    try{
      const stored=Number(localStorage.getItem(goalKey));
      if(Number.isSafeInteger(stored)&&stored>0)goal=stored;
    }catch{}
    freeDialog=modal;modal.className='p696 fr696-view';modal.setAttribute('aria-label',superview?'Lauf aufzeichnen':'Free Run');
    modal.innerHTML='<header><b>696 RUN CLUB</b><button type="button" aria-label="Schließen" data-go="close">×</button></header><div class="p696-body"><div class="fr-hero"><h2>Free Run</h2><span>Außerhalb der Challenge</span></div><p class="fr-notice" role="status" aria-atomic="true"></p><div data-free></div></div>';
    document.body.append(modal);modal.showModal();runLayer(modal);
    const area=modal.querySelector('[data-free]'),notice=modal.querySelector('.fr-notice');
    const say=t=>{
      notice.textContent=t;
      if(t&&valid())notice.scrollIntoView({block:'nearest'});
    };
    const distanceError='Strecke fehlt oder ist ungültig. Bitte bis 300 km eingeben.';
    // Junior Free Run stays a stopwatch. Only a voluntary distance suggestion
    // lives in this dialog, never a route or an automatic challenge entry.
    let jrGps=null,jrMeters=0,jrEvidence=0,jrStatus='';
    const pendingCard=()=>superview?null:offeneLaufkarte(uid,junior,history);
    async function claimRunCard(entry){
      const controller=new AbortController(),payload=entry.payload;
      let timeout;
      const send=async()=>{
        const client=window.SVBC.sb,session=(await client.auth.getSession()).data?.session;
        if(!valid()||controller.signal.aborted||session?.user?.id!==uid||!session.access_token||
          offeneLaufkarten.get(entry.tag)!==entry||
          (junior&&(typeof jkSportBerechtigt!=='function'||!jkSportBerechtigt(uid))))return null;
        const {data,error}=await client.rpc(festTag(Date.parse(payload.p_start))?'ml_festlauf':'j696_sonderlauf',payload)
          .setHeader('Authorization','Bearer '+session.access_token).abortSignal(controller.signal);
        return error?null:data;
      };
      try{
        const ok=await Promise.race([send(),new Promise(resolve=>{
          timeout=setTimeout(()=>{controller.abort();resolve(null)},6000);
        })]);
        if(typeof ok==='boolean'){
          if(offeneLaufkarten.get(entry.tag)===entry){
            try{
              const rows=readFreeHistory();
              const row=rows.find(x=>x.cardPending&&x.manual===junior&&x.at===Date.parse(payload.p_start)&&x.s===payload.p_sekunden);
              if(row){delete row.cardPending;localStorage.setItem(key,JSON.stringify(rows))}
            }catch{}
          }
          entferneLaufkarte(entry);
          return ok?'Sonderkarte im Mörlini.':'Keine Sonderkarte für diesen Lauf.';
        }
      }catch{}finally{clearTimeout(timeout)}
      return 'Kartenprüfung noch offen.';
    }
    const festTag=at=>Number.isFinite(at)&&['28.03.2027','31.10.2027'].includes(new Date(at).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'numeric'}));
    function juniorCard(){
      if(!junior||!started||!ended||jrEvidence<1869)return '';
      const day=new Date(started).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'numeric'});
      if(!festTag(started)&&!['01.01.2027','06.01.2027'].includes(day))return '';
      const seconds=Math.floor((ended-started)/1000);
      if(seconds<=0||seconds*1000>jrEvidence*(jrEvidence>=5000?660:510)||jrEvidence>6.5*seconds)return '';
      return check('jrCard','Sonderkarte holen · Startzeit, GPS-Distanz und Dauer prüfen lassen. Ohne Route.',false);
    }
    function stopJuniorGps(){
      const session=jrGps;
      jrGps=null;jrMeters=0;jrStatus='';
      session?.stop();
    }
    async function offerJuniorGps(tip,caption){
      if(!tip||typeof juniorGpsSession!=='function')return;
      const session=juniorGpsSession(uid,()=>valid()&&session===jrGps,(meters,signal)=>{
        if(!valid()||session!==jrGps||!started||ended)return;
        if(meters===null){
          stopJuniorGps();jrStatus='GPS unterbrochen · Stoppuhr läuft';
        }else if(Number.isSafeInteger(meters)&&meters>=0&&meters<=300000){
          jrMeters=meters;
          jrStatus=signal==='suche'?(meters?freeKm(meters)+' km · ':'')+'GPS wird gesucht …':freeKm(meters)+' km · GPS';
        }
      });
      jrGps=session;
      try{
        if(!await session.allowed()||!valid()||session!==jrGps||started||!tip.isConnected)return;
        tip.innerHTML=check('juniorGps','GPS-Distanz · nur im Vordergrund',false)+'<span>Bei Sperre oder App-Wechsel läuft nur die Stoppuhr weiter.</span>';
        const option=tip.querySelector('input');
        option.onchange=()=>{caption.textContent=option.checked?'Stoppuhr · GPS':'Stoppuhr · ohne GPS'};
      }catch{if(session===jrGps)stopJuniorGps()}
    }
    async function startJuniorGps(session){
      if(!session)return;
      jrStatus='GPS wird gesucht …';
      try{if(await session.start())return}catch{}
      if(session!==jrGps)return;
      stopJuniorGps();jrStatus='GPS nicht verfügbar · Stoppuhr läuft';
    }
    if(junior)modal.addEventListener('close',stopJuniorGps,{once:true});
    function enteredMeters(field){
      const value=field.value.trim().replace(',','.');
      if(!/^(?:[0-9]+(?:\.[0-9]{1,3})?|\.[0-9]{1,3})$/.test(value))return 0;
      const meters=Math.round(Number(value)*1000);
      return meters<=300000?meters:0;
    }
    area.addEventListener('input',({target})=>{
      if(target.name!=='km'||!junior||!started||!ended||!valid())return;
      const meters=enteredMeters(target);
      if(draftMeters!==meters){draftMeters=meters;saveTimer()}
      if(!meters)return;
      target.removeAttribute('aria-invalid');
      if(notice.textContent===distanceError)say('');
    });
    const social=document.createElement('section');
    let teamTimer,seq=0;
    async function team(cmd='read',args={}){
      if(junior||!valid()||!navigator.onLine)return;
      const n=++seq;
      try{
        const data=await T.rpc('free_team',{cmd,...args},uid);
        if(!valid()||n!==seq)return;
        if(!Array.isArray(data?.team)){social.remove();return}
        if(!social.isConnected){
          social.className='fr-team fr-invite';
          social.innerHTML='<details><summary><span>Free Run</span><strong>Zum Lauf einladen</strong></summary>'+
            '<div class="fr-setup"><label>Mit wem?<select required aria-label="Laufpartner"></select></label>'+
            '<div class="fr-quick"><button type="button" data-day="0" aria-pressed="false">Heute</button><button type="button" data-day="1" aria-pressed="false">Morgen</button></div>'+
            '<label>Startzeit<input required aria-label="Laufzeitpunkt" type="datetime-local"></label>'+
            action('invite','Einladung senden',true)+'</div></details><p aria-live="polite"></p><div data-live></div>';
          const when=social.querySelector('input'),partner=social.querySelector('select'),status=social.querySelector('p[aria-live]');
          const local=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
          const quick=social.querySelectorAll('[data-day]');
          function calendar(){
            const now=Date.now();
            when.min=local(new Date(Math.ceil((now+1)/60000)*60000));when.max=local(new Date(now+14*86400000));
            quick.forEach(btn=>{
              const date=new Date(now);
              date.setDate(date.getDate()+Number(btn.dataset.day));date.setHours(18,0,0,0);
              if(date<=now)date.setTime(Math.ceil((now+900000)/900000)*900000);
              btn.disabled=btn.dataset.day==='0'&&local(date).slice(0,10)!==local(new Date(now)).slice(0,10);
              btn.dataset.start=local(date);
              btn.setAttribute('aria-pressed',String(!btn.disabled&&!!when.value&&when.value.slice(0,10)===btn.dataset.start.slice(0,10)));
            });
          }
          social.querySelector('details').ontoggle=calendar;
          quick.forEach(btn=>btn.onclick=()=>{calendar();if(!btn.disabled){when.value=btn.dataset.start;when.dispatchEvent(new Event('input'))}});
          when.oninput=()=>{calendar();status.textContent='';when.removeAttribute('aria-invalid')};
          partner.onchange=()=>{status.textContent='';partner.removeAttribute('aria-invalid')};
          calendar();
          social.hidden=!feed.hidden;area.after(social);
        }
        const sel=social.querySelector('select'),old=sel.value;
        if(!social.querySelector('details').open||sel.options.length!==data.team.length+1||data.team.some((person,i)=>sel.options[i+1]?.value!==String(person.id)||sel.options[i+1]?.text!==person.name)){
          sel.replaceChildren(new Option('Laufpartner wählen',''),...data.team.map(p=>new Option(p.name,p.id)));
          sel.value=data.team.some(person=>String(person.id)===old)?old:'';
        }
        social.querySelector('[data-live]').innerHTML=data.team.map(p=>
          (p.live?'<div><b>'+esc(p.name)+'</b> läuft gerade <button class="p696-btn" data-go="cheer" data-person="'+esc(p.id)+'">Anfeuern</button></div>':'')+
          (p.invite?'<p>'+esc(p.name)+' lädt dich ein · '+new Date(p.invite).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})+'</p>':'')+
          (p.cheer?'<p>'+esc(p.name)+' feuert dich an!</p>':'')).join('');
        if(cmd==='invite'){
          social.querySelector('details').open=false;
          social.querySelector('p[aria-live]').textContent='Einladung gesendet · '+new Date(args.termin).toLocaleString('de-DE',{weekday:'short',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
          social.querySelector('summary').focus({preventScroll:true});
        }
        if(cmd==='cheer')social.querySelector('p[aria-live]').textContent='Angefeuert!';
      }catch{
        if(!valid()||n!==seq)return;
        if(cmd==='read'){
          if(!social.querySelector('details')?.open)social.remove();
          else social.querySelector('[data-live]').replaceChildren();
        }else if(cmd==='invite')social.querySelector('p[aria-live]').textContent='Versand nicht bestätigt. Prüfe Verbindung und Termin.';
        else say('Aktion fehlgeschlagen. Prüfe Verbindung, Zeitpunkt und mögliche Dopplungen.');
      }
    }
    if(!junior){
      void team();teamTimer=setInterval(()=>{if(!document.hidden&&!waiting)void team()},30000);
      modal.addEventListener('close',()=>clearInterval(teamTimer),{once:true});
    }
    let pulseRun=null;
    // Nur im offenen Dialog, ohne Zeitstempel oder Bezug zur Route.
    const pulseTimes=new Float64Array(260);
    let pulseSession=null,watchFrom=Infinity;
    function bindPulseSession(run){
      const id=run?.free?run.id:null;
      if(id===pulseSession)return;
      pulseSession=id;
      watchFrom=id?Date.now():Infinity;
      beatMs=beatArea=0;
      pulseTimes.fill(0);
      lastBeat=null;
    }
    function pulseMean(seconds){
      const label=Math.floor(beatMs/1000)===seconds?'Ø Puls':'Teilmessung · Ø Puls';
      return label+' '+Math.round(beatArea/beatMs)+' bpm';
    }
    function pulseCoverage(seconds){
      const measured=Math.floor(beatMs/1000);
      // GPS kann später einsetzen oder früher enden als das Bluetooth-Signal.
      return Number.isFinite(seconds)&&seconds>=measured
        ?clock(measured)+' von '+clock(seconds)+' min mit Puls'
        :clock(measured)+' min mit Puls';
    }
    function pulseShare(beatMs,seconds){
      // Nur bei vergleichbarer Laufzeit einen Anteil zeigen. Messlücken nicht auf 100 % aufrunden.
      const ratio=Number.isFinite(seconds)&&seconds>0&&beatMs<=seconds*1000?beatMs/(seconds*1000):null;
      const label=ratio===null?'':ratio<.01?'&lt;1':ratio>.99&&ratio<1?'&gt;99':String(Math.round(ratio*1000)/10).replace('.',',');
      return label?'<aside class="fr-pulse-share" style="--measured:'+ratio*360+'deg" aria-label="Messabdeckung '+label+' Prozent">'+label+' %<small>mit Puls</small></aside>':'';
    }
    function pulseReview(run,seconds){
      if(junior||beatMs<5000)return '';
      const scale=laufSkala.get(run),max=Number(scale?.value);
      const zones=new Map();
      if(scale?.owner===uid&&Number.isInteger(max)&&max>=100&&max<=240) pulseTimes.forEach((ms,bpm)=>{
        if(!ms)return;
        const label=bpm>max?'Über HFmax':laufZone(bpm,max).split(' · ')[0];
        if(label)zones.set(label,(zones.get(label)||0)+ms);
      });
      const rows=zonenSekunden(zones).map(({label,ms,seconds})=>{
        const zone=label==='Über HFmax'?'over':label.match(/^Zone ([1-5])$/)?.[1]||'low';
        const duration=seconds?clock(seconds):'&lt; 1 s';
        return '<div data-pulse-zone="'+zone+'"><span>'+label+'</span><meter min="0" max="'+beatMs+'" value="'+ms+'" aria-label="'+label+'" aria-valuetext="'+(seconds?seconds+' s':'unter einer Sekunde')+'"></meter><time>'+duration+'</time></div>';
      }).join('');
      const coverage=pulseShare(beatMs,seconds);
      return '<section class="fr-pulse-review">'+coverage+'<section class="fr-pulse-head"><strong>'+pulseMean(seconds)+'</strong>'+(rows?'<span>HFmax '+max+' bpm</span>':'')+'</section><p>'+pulseCoverage(seconds)+'</p>'+rows+'</section>';
    }
    const stopPulse=()=>{pulse?.stop?.();pulse=null;pulseRun=null};
    function attachPulse(run=null){
      if(junior||typeof fwGurtPlugin!=='function'||typeof hzDirektPuls!=='function')return;
      const plugin=fwGurtPlugin(),slot=area.querySelector('[data-heart]');
      if((!plugin&&!(typeof fwWatchSource==='function'&&fwWatchSource()))||!slot){stopPulse();return}
      if(pulseRun&&pulseRun!==run)stopPulse();
      pulseRun=run;
      if(!pulse){
        const receiving=()=>valid()&&!area.hidden&&(pulseRun?
          T.state().run===pulseRun&&pulseRun.phase==='recording':
          phase==='ready'&&(!T.state().active||T.state().run?.free&&waiting));
        const recordBeat=(n,at,watch)=>{
          if(!pulseRun||!T.state().active||!receiving()||n<=0||n>=260){lastBeat=null;return}
          bindPulseSession(pulseRun);
          if(watch&&(!Number.isFinite(at)||at<watchFrom||at>Date.now()))return;
          const dt=lastBeat?at-lastBeat.at:0;
          if(watch&&lastBeat?.watch&&dt<1000)return;
          // Uhr alle 4 s, Brustgurt meist sekündlich. Keine Brücke über Lücken oder Sensorwechsel.
          if(dt>0&&dt<=(watch?5000:3000)&&lastBeat.watch===watch&&lastBeat.run===pulseRun){
            beatArea+=dt*(lastBeat.n+n)/2;beatMs+=dt;
            // Jeder Messwert gilt bis zur zeitlichen Mitte zum Nachbarwert.
            // So entsteht beim Zonenwechsel keine ungemessene Zwischenzone.
            pulseTimes[lastBeat.n]+=dt/2;
            pulseTimes[n]+=dt/2;
          }
          lastBeat={at,n,run:pulseRun,watch};
        };
        pulse=hzDirektPuls(plugin,receiving,n=>recordBeat(n,Date.now(),false),
          ()=>{lastBeat=null;watchFrom=Date.now()},(n,at)=>recordBeat(n,at,true));
        if(!pulse.querySelector('[data-watch-source]'))pulse.querySelector('summary').textContent='Live-Puls · Bluetooth';
        pulse.querySelector('section>p').hidden=true;
        laufPulsSkala(pulse,run||pulse,uid);
      }
      // Closing the Bluetooth disclosure disconnects the sensor. Only fold the zone editor.
      const scale=pulse.querySelector('section>label');
      if(run&&scale){
        const editor=document.createElement('details');
        editor.className='fr-zone-editor';
        editor.innerHTML='<summary>Pulszonen</summary>';
        scale.replaceWith(editor);
        editor.append(scale);
      }
      pulse.bindPulseRun(run);
      slot.append(pulse);
      pulse.updateRunPulse?.();
    }
    function clearFreeMap(){
      area.querySelector('[data-free-map]')?.__laufkarte?.map.remove();
    }
    modal.addEventListener('close',()=>{finishCard=null;clearInterval(timer);clearFreeMap();stopPulse();window.removeEventListener('p696track',tick);modal.remove();if(freeDialog===modal)freeDialog=null;if(junior)refreshJuniorBanners();source?.focus()},{once:true});
    const pace=(m,s)=>m>=50&&s?clock(Math.round(1000*s/Math.round(m))):'–';
    const result=(m,s)=>'<div class="fr696-numbers"><div><b>'+freeKm(m)+'</b>km</div><div><b>'+clock(s)+'</b>Zeit</div><div><b>'+pace(m,s)+'</b>min/km</div></div>';
    let finishCard=null,feedAccess=null,finishedRun=null,preparingNext=false;
    const nav=document.createElement('nav'),feed=document.createElement('section');
    nav.className='fr-switch';nav.setAttribute('aria-label','Free Run');
    nav.innerHTML='<button type="button" data-fr-page="start" aria-current="page">Start</button><button type="button" data-fr-page="feed">Teamfeed</button>';
    nav.hidden=feed.hidden=true;
    notice.before(nav);area.after(feed);
    function startPage(){
      feed.hidden=true;feed.replaceChildren();area.hidden=social.hidden=false;
      nav.firstElementChild.setAttribute('aria-current','page');nav.lastElementChild.removeAttribute('aria-current');
    }
    function openFeed(){
      if(!valid()||!feedAccess||junior||phase!=='ready')return;
      nav.firstElementChild.removeAttribute('aria-current');nav.lastElementChild.setAttribute('aria-current','page');
      pulse?.disconnectSensor?.();
      say('');area.hidden=social.hidden=true;feed.hidden=false;
      const host=document.createElement('div');feed.replaceChildren(host);
      modal.querySelector('.p696-body').scrollTop=0;
      return P696Gemeinsam.freeFeed({host,uid,valid:()=>valid()&&host.isConnected&&!feed.hidden});
    }
    nav.onclick=ev=>{
      if(waiting||!valid()||phase!=='ready')return;
      if(ev.target.dataset.frPage==='start')startPage();
      if(ev.target.dataset.frPage==='feed'&&feed.hidden)void openFeed();
    };
    let accessRequest=0,teamRevision=0;
    async function refreshAccess(){
      if(junior||typeof P696Gemeinsam==='undefined'||!P696Gemeinsam.freeAllowed)return;
      const request=++accessRequest;
      let data;
      if(navigator.onLine)try{data=await T.rpc('free_feed',{cmd:'access'},uid)}catch{data=null}
      if(!valid()||request!==accessRequest)return;
      const next=data?.ok&&['h1','h2'].includes(data.team)?data.team:null;
      if(next===feedAccess)return;
      const previous=feedAccess;feedAccess=next;teamRevision++;
      if(previous){seq++;social.remove();if(next)void team()}
      if(finishCard){finishCard.team=[];paintMedals()}
      if(!feed.hidden)startPage();
      nav.hidden=!next||phase!=='ready';
      if(next)area.querySelector('[data-go=eraseFeed]')?.closest('details')?.remove();
      else if(phase==='ready')show();
    }
    void refreshAccess();
    function medals(card){
      const {item,team}=card;
      return [1000,5000,10000].filter(m=>eligible696(item,m)).map(m=>{
        const labels=Array.isArray(item.pb)&&item.pb.includes(m)?['PB']:[];
        for(const row of team||[])if(row.m===m&&row.s===item.best[m])for(const label of ['WB','TB'])if(row.labels.includes(label)&&!labels.includes(label))labels.push(label);
        return {m,s:item.best[m],labels};
      }).filter(x=>x.labels.length);
    }
    function paintMedals(){
      const el=area.querySelector('[data-fr-awards]');
      if(el&&finishCard)el.innerHTML=medals(finishCard).map(x=>'<div>'+x.m/1000+' km <strong class="fr-pb">'+clock(x.s)+' · '+x.labels.join(' · ')+'</strong></div>').join('');
    }
    const finishPanel=()=>{
      if(!finishCard||junior)return;
      const {item}=finishCard;
      const box=document.createElement('section');box.className='fr-finish';
      box.setAttribute('aria-label','Dein Laufergebnis');
      box.innerHTML=result(item.m,item.s)+'<div data-fr-awards></div>'+action('runPhoto',finishCard.posted?'Selfie für mich':'696 Selfie');
      area.prepend(box);paintMedals();
      if(item.manual===false)void window.svSportExport?.(box,uid,{...item,sport:'running'},valid);
    };
    let personal=null,revision=0;
    if(!junior){
      let resume;
      const refresh=()=>{
        clearTimeout(resume);
        resume=setTimeout(()=>{
          if(valid()&&navigator.onLine&&!document.hidden){
            void refreshAccess();void team();
            if(!waiting&&phase==='ready')void reconcileBest();
          }
        },220);
      };
      const offline=()=>{
        clearTimeout(resume);seq++;social.remove();void refreshAccess();
      };
      window.addEventListener('offline',offline);
      modal.addEventListener('close',()=>window.removeEventListener('offline',offline),{once:true});
      const hooks=[[window,'online'],[window,'focus'],[window,'pageshow'],[document,'visibilitychange']];
      for(const [target,key] of hooks)target.addEventListener(key,refresh);
      modal.addEventListener('close',()=>{
        clearTimeout(resume);
        for(const [target,key] of hooks)target.removeEventListener(key,refresh);
      },{once:true});
    }
    const historyChanged=event=>{
      if(!valid()||(event.key!==key&&event.key!==null)||event.storageArea!==localStorage)return;
      let rows;
      try{rows=readFreeHistory()}catch{return}
      history=rows;
      if(finishedRun){
        finishedRun=rows.find(x=>x.id===finishedRun.id&&x.at===finishedRun.at&&x.m===finishedRun.m&&x.s===finishedRun.s)||null;
        if(!finishedRun){finishCard=null;preparingNext=false}
      }
      if(phase==='ready'&&!waiting)show();
    };
    window.addEventListener('storage',historyChanged);
    modal.addEventListener('close',()=>window.removeEventListener('storage',historyChanged),{once:true});
    let archive=null,archiveSeq=0;
    function archiveRows(){
      return readFreeHistory().filter(x=>x.manual===false&&typeof x.id==='string'&&
        /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x.id)&&Number.isSafeInteger(x.at)&&
        Number.isSafeInteger(x.stopMs)&&x.stopMs>x.at&&x.stopMs-x.at<=86400000&&
        Number.isSafeInteger(x.s)&&x.s>0&&x.s<=Math.ceil((x.stopMs-x.at)/1000)+1&&
        x.m>=1&&x.m<=300000).map(({id,at,stopMs,m,s})=>({id,at,stopMs,m:Math.round(m),s}));
    }
    function paintArchive(){
      const host=area.querySelector('[data-free-archive]');
      if(!host||!valid())return;
      host.innerHTML=archive?.widerruf?action('archiveOff','Kontoverlauf löschen'):junior||!archive?'':archive.offline?action('archiveRetry','Laufkonto erneut laden'):
        !archive.aktiv?action('archiveOn','Läufe im Konto sichern'):
        '<details><summary>Meine Läufe · '+archive.laeufe.length+'</summary>'+
        archive.laeufe.map(x=>'<p>'+new Date(x.at).toLocaleDateString('de-DE')+' · '+freeKm(x.m)+' km · '+clock(x.s)+'</p>').join('')+
        action('archiveOff','Kontoverlauf löschen')+'</details>';
    }
    async function syncArchive(aktion='lesen'){
      if(!valid()||(junior&&!['lesen','loeschen'].includes(aktion)))return;
      if(junior&&aktion==='lesen')aktion='widerrufsstatus';
      const seq=++archiveSeq,current=()=>valid()&&seq===archiveSeq;
      try{
        const call=(aktion,laeufe=[])=>rpc('free_history',{aktion,laeufe},uid);
        let data=await call(aktion,aktion==='aktivieren'?archiveRows():[]);
        if(!current())return;
        if(aktion==='lesen'&&!data?.gesperrt&&data?.aktiv){
          const known=new Set(data.laeufe.map(x=>x.id));
          const rows=archiveRows().filter(x=>!known.has(x.id)&&(data.laeufe.length<100||x.at>data.laeufe.at(-1).at));
          if(rows.length)data=await call('sichern',rows);
        }
        if(!current())return;
        archive=data?.widerruf===true?{widerruf:true}:data?.gesperrt||typeof data?.aktiv!=='boolean'?null:data;
      }catch{if(!current())return;archive={offline:true}}
      paintArchive();
    }
    async function reconcileBest(cmd='lesen'){
      if(!valid())return;
      if(cmd==='lesen')void syncArchive();
      if(junior)return;
      const seq=++revision;
      try{
        const data=await sync696(uid,readFreeHistory,cmd,()=>valid()&&seq===revision);
        if(!valid()||seq!==revision)return;
        personal=data||{offline:true};
      }catch{if(!valid()||seq!==revision)return;personal={offline:true}}
      if(phase==='ready'){
        const expanded=area.querySelector('[data-go=syncOff]')?.closest('details')?.open;
        const openRows=[...area.querySelectorAll('.fr696-row')].map(row=>row.open);
        show();
        if(expanded)area.querySelector('[data-go=syncOff]')?.closest('details')?.setAttribute('open','');
        area.querySelectorAll('.fr696-row').forEach((row,i)=>{if(openRows[i])row.open=true});
      }
    }
    const effort=['Locker','Passend','Anstrengend'],mood=['Stark','Ausgeglichen','Erschöpft'];
    const choice=(name,title,options)=>'<fieldset><legend>'+title+'</legend>'+options.map((x,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'">'+x+'</label>').join('')+'</fieldset>';
    // Kalendertage vor Ort, auch in Wochen mit Zeitumstellung.
    function freeWeek(entries,at){
      const start=new Date(at);
      start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
      const end=new Date(start);end.setDate(end.getDate()+7);
      const days=Array(7).fill(0);
      let count=0,total=0;
      for(const x of entries){
        if(!Number.isFinite(x.at)||x.at<+start||x.at>=+end||!Number.isFinite(x.m)||x.m<=0)continue;
        days[(new Date(x.at).getDay()+6)%7]+=x.m;
        total+=x.m;count++;
      }
      return {days,count,total};
    }
    function freeWeekChart(){
      const {days,total,count}=freeWeek(history,Date.now());
      if(count<2)return '';
      const peak=Math.max(...days);
      return '<section class="fr-week" aria-label="Free Runs dieser Woche"><div>Diese Woche <strong>'+freeKm(total)+' km</strong></div><ol>'+
        days.map((m,i)=>'<li><span>'+(m?freeKm(m):'')+'</span><i aria-hidden="true" style="height:'+Math.max(2,Math.round(m/peak*40))+'px"></i>'+['Mo','Di','Mi','Do','Fr','Sa','So'][i]+'</li>').join('')+'</ol></section>';
    }
    function freeMonths(entries,at){
      const today=new Date(at),y=today.getFullYear(),m=today.getMonth();
      const days=Math.min(today.getDate()-1,new Date(y,m,0).getDate());
      if(!days)return '';
      const rows=[m,m-1].map(month=>{
        const start=new Date(y,month,1),end=new Date(y,month,1+days);
        const runs=entries.filter(x=>Number.isFinite(x.at)&&x.at>=+start&&x.at<+end&&Number.isFinite(x.m)&&x.m>0);
        return {name:start.toLocaleDateString('de-DE',{month:'long'}),count:runs.length,total:runs.reduce((sum,x)=>sum+x.m,0)};
      });
      // Keine Nullwerte erfinden, wenn lokale Aufzeichnungen fehlen oder abgeschnitten sind.
      if(rows.some(r=>!r.count)||entries.length>=100&&Math.min(...entries.map(x=>x.at))>+new Date(y,m-1,1))return '';
      const max=Math.max(...rows.map(r=>r.total));
      return '<details class="fr-months"><summary>Monatsvergleich</summary><small>'+(days===1?'Jeweils am 1.':'Jeweils 1. bis '+days+'.')+' · Auf diesem Gerät</small>'+
        rows.map(r=>'<div><span>'+r.name+' · '+r.count+(r.count===1?' Lauf':' Läufe')+'</span><strong>'+fmt(r.total/1000,2)+' km</strong></div><i aria-hidden="true" style="width:'+100*r.total/max+'%"></i>').join('')+'</details>';
    }
    function goalProgress(){
      if(!goal)return '';
      const {total}=freeWeek(history,Date.now());
      const remaining=Math.ceil(goal-total);
      const label=remaining<=0?'Wochenziel erreicht':'Wochenziel';
      const progress=remaining>0&&remaining<=100&&total>0
        ?'Noch '+remaining+' m bis '+freeKm(goal)+' km'
        :freeKm(total)+' von '+freeKm(goal)+' km';
      return '<div class="fr-goal"><div><strong>'+label+'</strong><span>'+progress+'</span></div><progress class="'+(remaining>0?'fr-goal-open':'')+'" aria-label="Wochenziel in Metern" aria-valuetext="'+label+' · '+progress+'" max="'+goal+'" value="'+Math.min(goal,total)+'"></progress></div>';
    }
    function show(){
      modal.classList.remove('jr-clock-on');phase='ready';nav.hidden=!feedAccess;
      const hero=modal.querySelector('.fr-hero');
      const hasResult=finishedRun&&history.includes(finishedRun);
      const saved=hasResult&&!preparingNext;
      hero.classList.toggle('fr-arrived',!!saved);
      hero.querySelector('h2').textContent=saved?'Im Ziel':superview?'Lauf aufzeichnen':'Free Run';
      let caption=junior?'Stoppuhr · ohne GPS':superview?'GPS · ohne Wertung':'GPS';
      if(saved){
        const week=freeWeek(history,finishedRun.at);
        caption='Deine Woche · '+week.count+(week.count===1?' Lauf':' Läufe')+' · '+freeKm(week.total)+' km';
      }
      hero.querySelector('span').textContent=caption;
      const records=[1000,5000,10000].map(m=>{
        const time=best696(history,m,personal);
        return time?'<div><b>'+clock(time)+'</b>'+m/1000+' km</div>':'';
      }).join('');
      const recent=history.slice(0,fullHistory?100:3),max=Math.max(1,...history.map(x=>x.m));
      const settingsOpen=area.querySelector('.fr-settings')?.open;
      const editor=settingsOpen&&area.querySelector('.fr-goal-edit[open]');
      const editing=editor&&editor.contains(document.activeElement)?document.activeElement:null;
      const goalEditor='<details class="fr-goal-edit"><summary>Wochenziel</summary><label>Kilometer pro Woche<input data-goal-km inputmode="decimal" maxlength="7" placeholder="z. B. 7,5"></label>'+action('goalSave','Ziel speichern',true)+(goal?action('goalOff','Ziel entfernen'):'')+'<p>Privat auf diesem Gerät. Nur Free Runs zählen.</p></details>';
      const sync=junior?'':(!personal||personal.gesperrt?'':personal.offline?action('syncRetry','Kontoabgleich erneut versuchen'):personal.aktiv?'<details><summary>Im Konto synchronisiert</summary>'+action('syncOff','Abgleich beenden und Kontozeiten löschen')+'</details>':action('syncOn','Bestzeiten im Konto sichern'));
      const tip=junior?'Strecke nach dem Lauf eintragen.':'Zur Sicherheit auch mit der Uhr aufzeichnen.';
      const options='<h3>Laufdaten</h3><p>Die letzten 100 Läufe bleiben auf diesem Gerät.</p>'+
        goalEditor+(history.length>3?action('historyView',fullHistory?'Nur die letzten 3 Läufe':'Alle '+history.length+' Läufe ansehen'):'')+sync+ '<div data-free-archive></div>'+(recent.length?action('clear','Verlauf löschen'):'');
      const launch=action('go','Starten',!saved);
      const primary=saved?action('resultView','Lauf ansehen',true):launch;
      const more=(saved?action('prepareNext','Nächster Lauf'):hasResult?action('lastResult','Zum letzten Ergebnis'):'')+(!junior&&!saved?action('health','Health öffnen'):'')+options;
      area.innerHTML='<div class="rc-run-launch">'+primary+laufMenue(more,'fr-settings',settingsOpen)+'</div>'+(saved?'':'<p class="fr-tip">'+tip+'</p>')+goalProgress()+
        (junior&&saved?'<section class="jr-finish"><strong>'+freeKm(finishedRun.m)+' km</strong><span>'+clock(finishedRun.s)+' · '+pace(finishedRun.m,finishedRun.s)+' /km</span>'+(canOffer(finishedRun)?action('juniorTeam','Für die Challenge prüfen'):'')+'</section>':'')+
        (pendingCard()?action('retryCard','Karte erneut prüfen'):'')+
        (!junior&&!saved?'<div data-heart></div>':'')+
        (!junior&&records?'<h3>Persönliche Bestzeiten</h3><div class="fr696-numbers fr-records">'+records+'</div><p>Ab 5 km · durchgehende GPS-Strecken inklusive Pausen</p>':'')+
        (recent.length?'<h3 data-run-history tabindex="-1">Deine Entwicklung</h3>'+freeWeekChart()+freeMonths(history,Date.now())+(history.length>1&&history.length!==freeWeek(history,Date.now()).count||history.length>3?'<p>'+fmt(history.reduce((a,x)=>a+x.m,0)/1000,2)+' km · '+history.length+' Läufe'+(recent.length<history.length?' · Letzte 3':'')+'</p>':'')+recent.map((x,index)=>'<details class="fr696-row"><summary><b>'+new Date(x.at).toLocaleDateString('de-DE')+' · '+freeKm(x.m)+' km</b>'+'<div><i style="width:'+Math.round(100*x.m/max)+'%"></i></div>'+clock(x.s)+(pace(x.m,x.s)==='–'?'':' · '+pace(x.m,x.s)+' min/km')+'</summary>'+[effort[x.e],mood[x.f]].filter(Boolean).map(y=>'<span class="fr-feeling">'+y+'</span>').join('')+'<p>'+new Date(x.at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr · '+(x.manual?'Stoppuhr':'GPS')+'</p>'+
          (junior?lapRows(x.splits,x.s):'')+
          (!x.manual&&gapSummary(x)?'<p data-history-gaps>'+esc(gapSummary(x))+'</p>':'')+
          (saved&&finishCard?.item===x?finishCard.review:'')+freeSplits(x)+
          (x.manual?'':[1000,5000,10000].filter(k=>eligible696(x,k)).map(k=>'<p>Schnellste '+k/1000+' km · '+(Array.isArray(x.pb)&&x.pb.includes(k)?'<strong class="fr-pb">'+clock(x.best[k])+' PB</strong>':clock(x.best[k]))+'</p>').join(''))+
          (!junior&&x.manual===false&&typeof x.id==='string'&&x.id&&finishCard?.item.id!==x.id?action('historyPhoto/'+index,'696 Selfie'):'')+'</details>').join(''):'');
      paintArchive();
      if(!junior)area.querySelectorAll('details.fr696-row').forEach((host,index)=>{
        const x=recent[index];
        if(x?.manual===false&&finishCard?.item.id!==x.id)void window.svSportExport?.(host,uid,{...x,sport:'running'},valid);
      });
      if(!junior)void lockDisplay(area.querySelector('.fr-settings section'),uid,valid);
      if(!junior&&!feedAccess&&typeof P696Gemeinsam!=='undefined'&&P696Gemeinsam.freeFeed){
        area.querySelector('.fr-settings section').insertAdjacentHTML('beforeend','<details><summary>Meine Beiträge verwalten</summary><p>Entfernt deine Beiträge, Bilder und Reaktionen aus allen Free-Run-Teams. Dein persönlicher Verlauf bleibt erhalten.</p>'+action('eraseFeed','Alle Teambeiträge und Reaktionen löschen')+'</details>');
      }
      if(editor){
        area.querySelector('.fr-goal-edit').replaceWith(editor);
        editing?.focus({preventScroll:true});
      }else area.querySelector('[data-goal-km]').value=goal?String(goal/1000).replace('.',','):'';
      if(junior){
        stopJuniorGps();
        if(!saved)void offerJuniorGps(area.querySelector('.fr-tip'),hero.querySelector('span'));
      }
      if(saved)finishPanel();
      attachPulse();
    }
    function tick(){
      if(!valid()){modal.close();return}
      if(waiting)return;
      const {run:r,signal,active}=T.state();
      bindPulseSession(r);
      if((r?.free||active||started)&&!nav.hidden){startPage();nav.hidden=true}
      if(!active)lastBeat=null;
      if(!junior&&r&&!r.free){
        if(active){
          if(phase!=='other')stopPulse();
          if(phase!=='other')area.innerHTML='<p>Deine Challenge zeichnet gerade auf.</p>'+action('backRun','Zur laufenden Challenge',true)+action('switchRun','Aufnahme beenden und Free Run starten');
          phase='other';
        }else if(phase!=='ready')show();
        return;
      }
      if(junior?!started:!r){if(phase!=='ready')show();return}
      const done=junior?!!ended:r.phase==='paused',s=junior?Math.floor(((ended||Date.now())-started)/1000):T.dauer(r),m=junior?0:r.preview||0;
      const next=done?'done':'running';
      if(phase!==next){
        clearFreeMap();phase=next;if(done)stopPulse();
        const coverage=done&&!junior?T.bilanz():null;
        const gaps=gapSummary(coverage,m,coverage&&m>=5000?E.freeBest(r.data.punkte):null);
        area.innerHTML=(junior?'':'<div data-free-map hidden></div>')+'<div data-metrics></div>'+(done?
          (junior?'<label>Strecke in km <input inputmode="decimal" placeholder="z. B. 3,5" name="km"></label>':'')+
          (gaps?'<p class="p696sp-leise klein" data-free-gaps role="status">'+esc(gaps)+'</p>':'')+
          (junior?juniorCard():!superview&&festTag(Date.parse(r.data.beginn))&&m>=1869&&s*1000<=m*(m>=5000?660:510)?
            check('jrCard','Sonderkarte holen · Startzeit, GPS-Distanz und Dauer prüfen lassen. Ohne Route.',false):'')+'<details class="fr-review"><summary>Lauf bewerten · optional</summary>'+choice('e','Belastung',effort)+choice('f','Gefühl danach',mood)+'</details>'+action('save','Lauf speichern',true)+pulseReview(r,s)+action('drop','Verwerfen'):
          '<div data-gps><p role="status"></p>'+(junior?'':'<span data-live-beat hidden></span>')+'</div>'+'<button type="button" class="p696-btn primary" data-go="end" aria-label="Lauf beenden"></button>'+(junior?'':'<button type="button" class="fr-live-toggle" aria-label="Laufoptionen" aria-expanded="false" aria-controls="fr-live-tools"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/></svg></button><div id="fr-live-tools" inert><div data-heart></div><div data-share></div><div data-screen></div></div>'));
        if(junior){
          modal.classList.toggle('jr-clock-on',!done);
          if(!done)area.querySelector('[data-go=end]').insertAdjacentHTML('beforebegin','<button type="button" class="jr-split" data-go="juniorSplit">Zwischenzeit</button>');
          else area.insertAdjacentHTML('beforeend',lapRows(splits,s));
        }
        if(done&&junior&&(draftMeters||jrMeters)){
          area.querySelector('[name=km]').value=String((draftMeters||jrMeters)/1000).replace('.',',');
          if(jrMeters)area.querySelector('label').append('GPS-Vorschlag · bitte prüfen');
          jrMeters=0;
        }
        if(!done){
          const toggle=area.querySelector('.fr-live-toggle');
          if(toggle){
            const tools=area.querySelector('#fr-live-tools');
            toggle.onclick=()=>{
              tools.inert=!tools.inert;
              toggle.setAttribute('aria-expanded',String(!tools.inert));
            };
            tools.onkeydown=e=>{
              if(e.key==='Escape'){e.preventDefault();toggle.click();toggle.focus()}
            };
          }
          attachPulse(r);
        }
        else area.parentElement.scrollTop=0;
      }
      const map=area.querySelector('[data-free-map]');
      if(map&&r?.free){
        const points=r.data.punkte,last=points.at(-1);
        const key=points.length+'-'+last?.[0];
        if(last&&map.dataset.key!==key){
          map.dataset.key=key;
          const segmente=laufSegmente(r,points),punkt=segmente.at(-1)?.at(-1);
          if(punkt){
            map.hidden=false;
            void karteZeigen(map,{segmente,punkt,ganz:done});
          }
        }
      }
      const metrics=area.querySelector('[data-metrics]');
      if(metrics){
        if(!metrics.firstElementChild)metrics.innerHTML=junior?'<div class="fr-watch"><span>'+(done?'Free Run · Stoppuhr':'Free Run')+'</span><h2></h2></div>':result(m,s);
        if(junior&&!done){
          const watch=metrics.firstElementChild;
          watch.style.setProperty('--sekunde',String(s%60*6)+'deg');
          watch.querySelector('span').textContent=splits.length?'Runde '+(splits.length+1)+' · '+clock(Math.max(0,s-splits.at(-1))):'Free Run';
          area.querySelector('[data-go=juniorSplit]').disabled=s<=(splits.at(-1)||0)||splits.length>=100;
        }
        const values=junior?[clock(s)]:[freeKm(m),clock(s),pace(m,s)];
        metrics.querySelectorAll(junior?'h2':'b').forEach((el,i)=>{
          if(el.textContent!==values[i])el.textContent=values[i];
        });
      }
      if(!done){
        const gps=area.querySelector('[data-gps]');
        const status=gps.querySelector('p'),info=junior?(jrStatus||'Stoppuhr läuft'):gpsHinweis(r,active,signal);
        if(!junior)status.dataset.empfang=gpsWarnung(r,active,signal);
        if(status.textContent!==info)status.textContent=info;
        const screen=area.querySelector('[data-screen]');
        if(screen&&screen.dataset.wake!==String(T.state().wach)){
          screen.dataset.wake=String(T.state().wach);
          screen.innerHTML=wachZeile();
        }
        const resume=gps.querySelector('button');
        if(!junior&&!active){
          if(!resume)gps.insertAdjacentHTML('beforeend',action('resume','GPS fortsetzen'));
        }else resume?.remove();
        const share=area.querySelector('[data-share]');
        if(share){
          const mode=!active||!social.isConnected?'':sharing?'stopShare':'share';
          if(share.dataset.mode!==mode){share.dataset.mode=mode;share.innerHTML=mode?action(mode,sharing?'Im Team ausblenden':'Dem Team zeigen, dass ich laufe')+'<p>Nur für diesen Lauf. Ohne Standort und Puls.</p>':''}
        }
      }
    }
    const ask=(text,no="Abbrechen",yes="Bestätigen",stop=false)=>new Promise(resolve=>{
      const q=document.createElement('dialog');q.className='p696-sheet';
      if(stop){q.classList.add('rc-stop');q.setAttribute('aria-label',text)}
      q.innerHTML='<h3>'+esc(text)+'</h3><form method="dialog">'+
        '<button class="p696-btn" value="no" autofocus>'+esc(no)+'</button><button class="p696-btn" value="yes">'+esc(yes)+'</button></form>';
      modal.append(q);
      const finish=()=>{q.remove();resolve(valid()&&q.returnValue==='yes')};
      q.addEventListener('close',finish,{once:true});
      q.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        q.removeEventListener('close',finish);
        q.close(e.submitter?.value||'no');
        finish();
      };
      q.showModal();
    });
    const timerCanClose=()=>junior&&started&&!ended&&juniorTimer(uid,history)?.started===started;
    modal.oncancel=e=>{
      if(dismissRunTools(e,modal))return;
      if(e.target===modal&&!feed.hidden&&phase==='ready'&&valid()){
        e.preventDefault();
        startPage();
        nav.firstElementChild.focus({preventScroll:true});
        return;
      }
      if(e.target===modal&&(waiting||junior&&started&&!timerCanClose()))e.preventDefault();
    };
    modal.onclick=async ev=>{
      const btn=ev.target.closest('[data-go]');if(!btn||waiting||!valid())return;
      const cmd=btn.dataset.go,r=T.state().run;
      waiting=true;btn.disabled=true;say('');
      try{
        if(cmd==='close'){if(junior&&started&&!timerCanClose()){if(!await ask('Stoppuhr und Lauf verwerfen?'))return;clearJuniorTimer(uid)}modal.close();return}
        if(junior&&cmd==='juniorSplit'&&started&&!ended){
          const sec=Math.floor((Date.now()-started)/1000);
          if(sec>(splits.at(-1)||0)&&splits.length<100){
            splits.push(sec);saveTimer();
            const watch=area.querySelector('.fr-watch');
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches)watch?.animate?.([{scale:1},{scale:.965},{scale:1}],{duration:240});
          }
          return;
        }
        if(cmd==='retryCard'){
          const entry=superview?null:offeneLaufkarte(uid,junior,readFreeHistory());
          if(!entry){show();return}
          if(junior){
            const allowed=typeof juniorGpsSession==='function'&&await juniorGpsSession(uid,valid,()=>{}).allowed();
            if(!valid())return;
            if(!allowed){say('GPS-Freigabe gerade nicht bestätigt. Bitte später erneut prüfen.');return}
          }
          const result=await claimRunCard(entry);
          if(valid()){show();say(result)}
          return;
        }
        if(cmd==='juniorTeam'&&canOffer(finishedRun)){
          const detail={uid,meters:finishedRun.m,at:finishedRun.at};
          modal.addEventListener('close',()=>{if(me()===uid&&isKid())document.dispatchEvent(new CustomEvent('sv696:junior-result',{detail}))},{once:true});
          modal.close();
          return;
        }
        if((cmd==='goalSave'||cmd==='goalOff')&&phase==='ready'){
          const field=area.querySelector('[data-goal-km]');
          const raw=field.value.trim().replace(',','.');
          const meters=cmd==='goalOff'?0:Math.round(Number(raw)*1000);
          if(cmd==='goalSave'&&(!/^\d{1,4}(?:\.\d{1,2})?$/.test(raw)||meters<=0)){
            field.setCustomValidity('Bitte Kilometer größer als null mit maximal zwei Nachkommastellen eintragen.');
            field.oninput=()=>field.setCustomValidity('');
            field.reportValidity();return;
          }
          if(meters)localStorage.setItem(goalKey,String(meters));else localStorage.removeItem(goalKey);
          goal=meters;field.value=meters?String(meters/1000).replace('.',','):'';
          area.querySelector('.fr-settings').open=false;
          show();area.querySelector('.fr-settings>summary').focus({preventScroll:true});
          if(!goal)say('Wochenziel entfernt.');
          return;
        }
        if((cmd==='prepareNext'||cmd==='lastResult')&&phase==='ready'&&finishedRun&&history.includes(finishedRun)){
          preparingNext=cmd==='prepareNext';
          area.querySelector('.fr-settings').open=false;
          show();
          area.parentElement.scrollTop=0;
          area.querySelector(preparingNext?'[data-go=go]':'[data-go=resultView]')?.focus({preventScroll:true});
          return;
        }
        if(cmd==='resultView'&&phase==='ready'&&finishedRun){
          const index=history.indexOf(finishedRun);
          const row=index>=0?area.querySelectorAll('.fr696-row')[index]:null;
          if(row){
            area.querySelector('.fr-settings').open=false;
            row.open=true;
            row.querySelector('summary').focus({preventScroll:true});
            row.scrollIntoView({block:'start'});
          }
          return;
        }
        if(cmd==='historyView'&&phase==='ready'){
          fullHistory=!fullHistory;
          area.querySelector('.fr-settings').open=false;
          show();
          const title=area.querySelector('[data-run-history]');
          title?.focus({preventScroll:true});
          title?.scrollIntoView({block:'start'});
          return;
        }
        if(cmd==='eraseFeed'&&!junior&&await ask('Alle eigenen Free-Run-Beiträge und Reaktionen dauerhaft löschen, auch aus früheren Mannschaften?')){
          await T.rpc('free_feed',{cmd:'erase'},uid);
          if(valid()){startPage();say('Deine Teambeiträge und Reaktionen wurden gelöscht.')}
          return;
        }
        if(!junior&&phase==='ready'&&(cmd==='runPhoto'||/^historyPhoto\/\d+$/.test(cmd))){
          const archived=cmd!=='runPhoto';
          const item=archived?history[Number(cmd.split('/')[1])]:finishCard?.item;
          if(!item||item.manual!==false||!item.id)return;
          const card=archived?{item,punkte:[]}:finishCard;
          const {punkte}=card;
          const team=card.posted?null:feedAccess;
          const current=()=>valid()&&phase==='ready'&&(archived?history.includes(item):finishCard===card);
          const retained=()=>{
            if(!archived)return true;
            try{return readFreeHistory().some(x=>x.id===item.id&&x.at===item.at&&x.manual===false&&x.m===item.m&&x.s===item.s)}
            catch{return false}
          };
          if(!current()||!retained())throw Error('Dieser Lauf ist nicht mehr verfügbar.');
          const canPost=()=>current()&&navigator.onLine&&team===feedAccess;
          await P696Laufpost.ergebnis({dlg:modal,autoCamera:true,meter:item.m,zeit:item.s,punkte,frei:true,records:medals(card),current,team,canPost,
            onPost:team?async (url,showData,previewOpen)=>{
              if(!canPost()||!retained())throw Error('Lauf oder Mannschaft nicht verfügbar');
              // Auch eine kurze Unterbrechung erfordert eine neue Bestätigung.
              const revision=teamRevision;
              const posted=await P696Gemeinsam.postSelfie(uid,item,url,showData===true,team,()=>revision===teamRevision&&previewOpen()&&retained());
              if(current()){
                card.posted=true;
                const photoButton=archived?btn:area.querySelector('[data-go=runPhoto]');
                if(photoButton){if(archived)photoButton.remove();else photoButton.textContent='Selfie für mich'}
                if(revision===teamRevision&&canPost())void openFeed();
                say(posted?.duplicate?'Dieser Lauf wurde bereits gepostet.':'Selfie veröffentlicht · '+(team==='h1'?'1.':'2.')+' Mannschaft');
              }
            }:undefined});
          return;
        }
        if(cmd==='archiveRetry')await syncArchive();
        if(cmd==='archiveOn'&&await ask('Die letzten 100 GPS-Läufe und neue Läufe privat im Konto sichern? Nur Start, Ende, Distanz und Bewegungszeit. Keine Route, Pulswerte oder Kommentare. Jederzeit löschbar.'))await syncArchive('aktivieren');
        if(cmd==='archiveOff'&&await ask('Gesicherten Verlauf löschen und Sicherung für alle Geräte abschalten? Lokale Läufe und Bestzeiten bleiben erhalten.'))await syncArchive('loeschen');
        if(cmd==='syncOn'&&await ask('Ich willige ein, dass meine jeweils schnellste Zeit über 1, 5 und 10 km sowie der Zeitpunkt meiner Zustimmung im Konto gespeichert werden. Nur für mich, jederzeit hier löschbar.'))await reconcileBest('aktivieren');
        if(cmd==='syncOff'&&await ask('Kontozeiten löschen und Abgleich auf allen Geräten beenden? Lokale Läufe bleiben erhalten.'))await reconcileBest('loeschen');
        if(cmd==='syncRetry')await reconcileBest();
        if(cmd==='clear'&&await ask('Alle freien Läufe auf diesem Gerät löschen?')){localStorage.removeItem(key);history=[];for(const entry of offeneLaufkarten.values())if(entry.uid===uid)entferneLaufkarte(entry);finishCard=null;finishedRun=null;preparingNext=false;show()}
        if(!junior&&cmd==='invite'){
          const person=social.querySelector('select').value,t=new Date(social.querySelector('input').value);
          const status=social.querySelector('p[aria-live]');
          if(!navigator.onLine){status.textContent='Offline. Versuche es mit Verbindung erneut.';return}
          if(!person||!(t>Date.now())||t-Date.now()>14*86400000){
            const field=social.querySelector(person?'input':'select');
            status.textContent=person?'Wähle eine Startzeit in den nächsten 14 Tagen.':'Wähle einen Laufpartner.';
            field.setAttribute('aria-invalid','true');field.focus();return;
          }
          const setup=social.querySelector('.fr-setup');
          setup.inert=true;status.textContent='Wird gesendet …';
          try{await team('invite',{person,termin:t.toISOString()})}
          finally{setup.inert=false}
        }
        if(!junior&&cmd==='cheer')await team('cheer',{person:btn.dataset.person});
        if(!junior&&cmd==='stopShare')endShare();
        if(!junior&&cmd==='share'&&r?.free&&T.state().active&&!sharing){
          const job=sharing={uid,run:r,pending:Promise.resolve()};
          const beat=()=>{
            checkShare();if(sharing!==job||job.busy)return;
            job.busy=true;
            job.pending=T.rpc('free_team',{cmd:'live'},uid).then(data=>{
              if(!data?.team)throw Error();
            }).catch(()=>{if(sharing===job){endShare();if(valid())say('Teamstatus nicht verfügbar. Dein Lauf geht weiter.')}}).finally(()=>{job.busy=false});
          };
          job.timer=setInterval(beat,30000);beat();await job.pending;
        }
        if(cmd==='health'){
          if(!valid()||junior)return;
          area.querySelector('.fr-settings').open=false;
          modal.dataset.healthOrigin='1';
          healthEntry()?.click();
          const page=document.querySelector('dialog.hz-help-page[open]');
          const reset=()=>{delete modal.dataset.healthOrigin};
          if(page){
            const sourcePulse=pulse;
            const resume=sourcePulse?.open?sourcePulse.pauseForHealth?.():null;
            page.addEventListener('close',()=>{
              reset();
              if(valid()&&phase==='ready'&&pulse===sourcePulse)resume?.();
            },{once:true});
          }
          else{reset();say('Health ist gerade nicht verfügbar. Du kannst ohne Uhr starten.')}
          return;
        }
        if(cmd==='backRun'&&r&&!r.free){modal.close();return open(r.c,'lauf')}
        if(cmd==='go'||cmd==='switchRun')readFreeHistory(true);
        if(cmd==='switchRun'){
          if(!await ask('Challenge-Aufnahme stoppen? Sie bleibt auf diesem Gerät zur Auswertung erhalten.'))return;
          if(!r||T.state().run!==r||r.free)return;
          await T.beenden();
          if(!valid()||T.state().run!==r)return;
        }
        if(cmd==='go'||cmd==='switchRun'){
          if(junior){
            draftMeters=0;jrEvidence=0;splits=[];started=Date.now();saveTimer();
            if(area.querySelector('[name=juniorGps]')?.checked)void startJuniorGps(jrGps);
            else stopJuniorGps();
          }
          else{say('GPS wird gesucht …');await T.start({id:'free-run',free:true,spiel:true,darf:true,ende:new Date(Date.now()+86400000).toISOString()},{liveActivity:!!area.querySelector('[name=lockDisplay]')?.checked});finishCard=null;say('')}
          finishedRun=null;preparingNext=false;
        }
        if(cmd==='resume'&&r?.free)await T.weiter();
        if(cmd==='end'){
          if(!await ask('Lauf beenden?','Weiterlaufen','Beenden',true))return;
          if(junior){
            if(!started||ended)return;
            const suggestion=jrMeters;
            ended=Date.now();stopJuniorGps();saveTimer();
            jrMeters=suggestion;jrEvidence=suggestion;
          }else if(r?.free&&T.state().run===r&&r.phase==='recording')await T.beenden();
        }
        if(cmd==='drop'&&!await ask('Diesen Lauf verwerfen?'))return;
        if(cmd==='save'){
          const field=junior&&area.querySelector('[name=km]');
          const m=junior?enteredMeters(field):r?.preview;
          if(junior&&!m){
            field.setAttribute('aria-invalid','true');
            field.focus();
            throw Error(distanceError);
          }
          const s=junior?Math.floor((ended-started)/1000):T.dauer(r);
          if(!(m>0&&m<=300000&&s>0)||!junior&&(!r?.free||r.phase!=='paused'||r.data.punkte.length<2))throw Error('Für ein Ergebnis fehlen noch Strecke oder Laufzeit.');
          const e=area.querySelector('[name=e]:checked')?.value,f=area.querySelector('[name=f]:checked')?.value;
          const item={id:junior?started:r.id,at:junior?started:Date.parse(r.data.beginn),m,s,e,f};
          // Beim Speichern den aktuellen Verlauf verwenden, auch nach Änderungen in einem anderen Fenster.
          const currentHistory=readFreeHistory();
          item.manual=junior;if(junior&&splits.length)item.splits=laps(splits,s);
          if(!junior){
            item.stopMs=Math.min(r.until||Infinity,Date.parse(r.data.ende)||r.data.punkte.at(-1)[0]*1000);
            item.best=m>=5000?E.freeBest(r.data.punkte):{};
            for(const k of Object.keys(item.best))if(!eligible696(item,Number(k)))delete item.best[k];
            item.pb=records696(item,currentHistory,personal);
            const coverage=T.bilanz();
            if(coverage?.bruecken)item.bruecken=coverage.bruecken;
            if(coverage?.zuSchnell)item.zuSchnell=coverage.zuSchnell;
            item.splits=(coverage?.splits||[]).map((sec,i,a)=>sec-(a[i-1]||0));
          }
          const payload=(junior?jrEvidence>0:!superview&&festTag(item.at))&&area.querySelector('[name=jrCard]')?.checked
            ?{p_start:new Date(item.at).toISOString(),p_meter:junior?jrEvidence:Math.round(m),p_sekunden:s}:null;
          if(payload&&payload.p_meter===Math.round(item.m))item.cardPending=true;
          const next=[item,...currentHistory.filter(x=>x.id!==item.id)].slice(0,100);
          try{localStorage.setItem(key,JSON.stringify(next))}
          catch(err){
            if(err?.name==='QuotaExceededError')throw Error('Speicher voll. Lass den Lauf offen, schaffe Platz und tippe erneut auf „Lauf speichern“.');
            throw Error('Speichern fehlgeschlagen. Lass den Lauf offen und prüfe den Gerätespeicher.');
          }
          history=next;finishedRun=item;
          const award=payload?await claimRunCard(merkeLaufkarte(uid,junior,payload)):'';
          if(!valid())return;
          if(!junior){
            const card=finishCard={item,punkte:r.data.punkte.slice(),review:pulseReview(r,s)};
            if(m>=5000&&typeof P696Gemeinsam!=='undefined'&&P696Gemeinsam.freeRecords){
              const recordTeam=feedAccess;
              void P696Gemeinsam.freeRecords(uid,item).then(rows=>{
                if(valid()&&finishCard===card&&recordTeam===feedAccess){card.team=rows;paintMedals()}
              }).catch(()=>{});
            }
          }
          void reconcileBest();
          const similar=history.slice(1).find(x=>Math.abs(x.m-m)<m*.15);
          const delta=similar?Math.round(1000*(s/m-similar.s/similar.m)):0;
          say((junior?'Gespeichert · '+freeKm(m)+' km in '+clock(s)+'\u00a0min. '+award+' ':'Gespeichert. '+award+' ')+(similar?'Bei ähnlicher Strecke '+(delta===0?'gleiches Tempo.':Math.abs(delta)+' s/km '+(delta>0?'langsamer.':'schneller.'))+' ':'')+(beatMs>=5000?pulseMean(s)+' · '+pulseCoverage(s)+'. ':'')+(e==='2'||f==='2'?'Fordernder Lauf. Plane Zeit für Erholung ein.':''));
        }
        if(cmd==='save'||cmd==='drop'){if(junior)clearJuniorTimer(uid);else if(r?.free)await T.discard();started=ended=0;bindPulseSession(null);if(valid()){
          show();area.parentElement.scrollTop=0;
          const heading=modal.querySelector('.fr-hero h2');
          if(heading){
            heading.tabIndex=-1;
            heading.focus({preventScroll:true});
          }
        }}
      }catch(err){say(err.message||'Bitte erneut versuchen.')}
      finally{waiting=false;btn.disabled=false;if(valid())tick()}
    };
    if(!junior)await T.recover('free-run').catch(e=>say(e.message));
    if(!valid()){modal.close();return;}
    window.addEventListener('p696track',tick);timer=setInterval(tick,1000);tick();void reconcileBest();
  }
  return {open,einladungStart,home,logout,freeBanner,clubHub,fotoDirekt:()=>kameraSicher};
})();

/* Veranstaltungsstudio: private Fotoserien, unabhängig vom Spielplan. */
const FOST = { epoche:0, operationNr:0, ansichtNr:0, uid:'', host:null, weg:'studio', d:null, id:null, version:0, frei:null, dirty:false, revision:0,
  format:'feed', index:0, phase:'fotos', busy:false, speichern:null, timer:null, module:null,
  thumbs:new Map(), blobs:new Map(), bilder:new Map(), ladeBlobs:new Map(), ladeThumbs:new Map(), ladeBilder:new Map(), urls:new Map(), renderNr:0, meldung:'', konflikt:null, paket:null };
const fostE = v => svEsc(String(v == null ? '' : v));
const fostKlon = d => JSON.parse(JSON.stringify(d));
const fostQ = s => FOST.host && FOST.host.querySelector(s);
const fostRecht = () => typeof pkDarf === 'function' && pkDarf();
const fostSchluessel = () => 'sv_fotoserie_entwurf_' + FOST.uid;
// Jeder asynchrone Auftrag gehört einem Konto und einer geöffneten Datenfassung.
// Der tatsächliche Anmeldestand wird ebenfalls geprüft, auch vor dem nächsten Studio-Aufruf.
const fostKonto = () => SVB.user && SVB.user.id || '';
function fostKontext(){ return {uid:FOST.uid,epoche:FOST.epoche}; }
function fostGueltig(k){ return !!k && !!k.uid && k.uid===FOST.uid && k.uid===fostKonto() && k.epoche===FOST.epoche && (k.operation===undefined || k.operation===FOST.operationNr); }
function fostPruefKontext(k){ if(!fostGueltig(k)){ const e=Error('Der frühere Vorgang wurde beendet.');e.name='VstVeraltet';throw e; } }
async function fostWarten(p,k){ try{const r=await p;fostPruefKontext(k);return r;}catch(e){fostPruefKontext(k);throw e;} }
function fostEigenerStand(k){ k.epoche=FOST.epoche; }
function fostMeldung(t){ FOST.meldung = String(t || ''); const e=fostQ('[data-fost-status]'); if(e)e.textContent=FOST.meldung; }
function fostFehlerSichtbar(){const e=fostQ('[data-fost-status]');if(e){e.tabIndex=-1;e.scrollIntoView({block:'center',behavior:'auto'});e.focus({preventScroll:true});}}
function fostFehler(e){ return String(e && e.message || e || 'Bitte erneut versuchen.').slice(0,700); }
async function fostModule(){
  if(!FOST.module) FOST.module=Promise.all(['core','bilder','render','export'].map(n=>import('./studio-serien/veranstaltung_'+n+'.mjs?v='+encodeURIComponent(APP_BUILD)))).then(([core,bilder,render,ex])=>({core,bilder,render,ex})).catch(e=>{ FOST.module=null; throw e; });
  return FOST.module;
}
async function fostRpc(name,args={}){
  if(!SVB.sb || !SVB.user)throw Error('Bitte zuerst anmelden.');
  const {data,error}=await SVB.sb.rpc(name,args); if(error)throw Error(error.message || 'Speichern ist gerade nicht möglich.');
  if(data && data.ok===false && !data.konflikt)throw Error(data.error || 'Die Änderung konnte nicht gespeichert werden.');
  return data;
}
function fostEntwurfMerken(){
  if(!FOST.d || !FOST.dirty || !FOST.uid)return;
  try{ sessionStorage.setItem(fostSchluessel(),JSON.stringify({id:FOST.id,version:FOST.version,daten:FOST.d})); }catch(e){}
}
function fostAendern(zeichnen=true){
  if(FOST.busy)return; FOST.dirty=true; FOST.revision++; FOST.frei=null; FOST.paket=null;
  fostEntwurfMerken(); clearTimeout(FOST.timer); FOST.timer=setTimeout(()=>fostSpeichern().catch(()=>{}),1000);
  fostMeldung('Änderungen werden gespeichert …');
  const cb=fostQ('#fostGeprueft'); if(cb)cb.checked=false;
  const teilen=fostQ('#fostBilderTeilen'); if(teilen)teilen.hidden=true;
  if(zeichnen)fostZeichnen();
}
function fostUebernehmen(r){ FOST.epoche++;FOST.id=r.id; FOST.version=r.version; FOST.d=fostKlon(r.daten); FOST.frei=r.frei; FOST.dirty=false; FOST.konflikt=null; FOST.revision++; }
async function fostSpeichern(){
  clearTimeout(FOST.timer);const eintritt=fostKontext();
  if(!fostGueltig(eintritt))return false;
  if(FOST.speichern){ await FOST.speichern;if(!fostGueltig(eintritt))return false;if(FOST.dirty && !FOST.konflikt)return fostSpeichern();return !FOST.dirty; }
  if(!FOST.dirty || !FOST.d)return true;if(FOST.konflikt)return false;
  const rev=FOST.revision,uid=FOST.uid,epoche=FOST.epoche,id=FOST.id,daten=fostKlon(FOST.d),version=FOST.version;
  const lauf=(async()=>{
    try{
      const r=await fostRpc('fotoserie_merken',{p_id:id,p_version:version,p_daten:daten});
      if(FOST.uid!==uid || fostKonto()!==uid || FOST.epoche!==epoche || (FOST.id!==id && id!==null))return false;
      if(r.konflikt){FOST.konflikt=r;fostEntwurfMerken();fostKonfliktZeigen();return false;}
      FOST.id=r.id;FOST.version=r.version;FOST.frei=r.frei;
      if(FOST.revision===rev){FOST.dirty=false;try{sessionStorage.removeItem(fostSchluessel());}catch(e){}fostMeldung('Gespeichert');}
      else{fostEntwurfMerken();clearTimeout(FOST.timer);FOST.timer=setTimeout(()=>fostSpeichern().catch(()=>{}),500);}
      return !FOST.dirty;
    }catch(e){if(FOST.uid!==uid || fostKonto()!==uid || FOST.epoche!==epoche)return false;fostEntwurfMerken();fostMeldung('Noch nicht gespeichert. '+fostFehler(e));return false;}
  })();
  FOST.speichern=lauf;try{return await lauf;}finally{if(FOST.speichern===lauf)FOST.speichern=null;}
}
function fostKonfliktZeigen(){
  const box=fostQ('#fostKonflikt'); if(!box)return;
  box.hidden=false; box.innerHTML='<b>Jemand hat diese Serie inzwischen geändert.</b><p>Deine Änderungen bleiben hier erhalten. Lade den aktuellen Stand oder sichere deine Fassung als eigene Serie.</p><div class="fost-row"><button type="button" class="fost-btn" id="fostServer">Aktuellen Stand laden</button><button type="button" class="fost-btn fost-secondary" id="fostKopie">Meine Fassung als Kopie sichern</button></div>';
  fostQ('#fostServer').onclick=()=>{const r=FOST.konflikt; if(!r)return; fostUebernehmen(r); try{sessionStorage.removeItem(fostSchluessel());}catch(e){} fostEditor();};
  fostQ('#fostKopie').onclick=()=>fostArbeit(async k=>{
    const {core}=await fostWarten(fostModule(),k),alt=fostKlon(FOST.d),leer=core.neu();leer.titel=(alt.titel+' Kopie').slice(0,160);leer.fakten=alt.fakten;
    const neu=await fostWarten(fostRpc('fotoserie_merken',{p_id:null,p_version:0,p_daten:leer}),k);
    for(const p of alt.fotos){const pfad=neu.id+'/'+p.id+'.'+p.pfad.split('.').pop();const r=await fostWarten(SVB.sb.storage.from('studio-fotoserien').copy(p.pfad,pfad),k);if(r.error)throw Error('Die Kopie eines Fotos ist fehlgeschlagen. Deine bisherige Fassung bleibt erhalten.');p.pfad=pfad;}
    alt.titel=leer.titel;const r=await fostWarten(fostRpc('fotoserie_merken',{p_id:neu.id,p_version:neu.version,p_daten:alt}),k);
    if(r.konflikt)throw Error('Die neue Kopie wurde gleichzeitig geändert. Bitte erneut versuchen.');fostRessourcenFrei();fostUebernehmen(r);fostEigenerStand(k);try{sessionStorage.removeItem(fostSchluessel());}catch(e){}fostEditor();fostMeldung('Als eigene Serie gespeichert.');
  });
  fostMeldung('Speicherkonflikt. Bitte eine der beiden Möglichkeiten wählen.');
}
function fostRessourcenFrei(){
  FOST.renderNr++;for(const b of FOST.bilder.values())b.close?.();FOST.bilder.clear();FOST.blobs.clear();
  FOST.ladeBlobs.clear();FOST.ladeThumbs.clear();FOST.ladeBilder.clear();
  for(const u of FOST.thumbs.values())URL.revokeObjectURL(u);FOST.thumbs.clear();FOST.urls.clear();FOST.paket=null;
}
function fostSitzungWechseln(uid=''){
  fostEntwurfMerken();clearTimeout(FOST.timer);FOST.epoche++;FOST.operationNr++;FOST.ansichtNr++;
  fostRessourcenFrei();FOST.d=null;FOST.id=null;FOST.version=0;FOST.dirty=false;FOST.frei=null;FOST.konflikt=null;FOST.entfernt=null;FOST.meldung='';FOST.busy=false;FOST.speichern=null;FOST.uid=uid;
  if(FOST.host?.querySelector('.fost'))FOST.host.replaceChildren();
  if(FOST.nativeBlatt){try{FOST.nativeBlatt.remove();}catch(e){}FOST.nativeBlatt=null;}
}
async function fostStart(P,weg='studio'){
  const uid=fostKonto();if(FOST.uid!==uid)fostSitzungWechseln(uid);
  if(!P || !fostRecht() || !uid)return;
  FOST.host=P;FOST.weg=weg;const k=fostKontext(),ansicht=++FOST.ansichtNr;document.body.classList.remove('st-voll');
  try{await fostWarten(fostModule(),k);if(ansicht!==FOST.ansichtNr || P!==FOST.host)return;if(FOST.d)fosteOderListe();else await fostListe();}
  catch(e){if(!fostGueltig(k) || ansicht!==FOST.ansichtNr || P!==FOST.host || e.name==='VstVeraltet')return;P.innerHTML='<div class="card"><h2>Veranstaltungen</h2><p>'+fostE(fostFehler(e))+'</p><button type="button" class="btn" id="fostNochmal">Erneut versuchen</button></div>';P.querySelector('#fostNochmal').onclick=()=>fostStart(P,weg);}
}
function fosteOderListe(){fostEditor();}
function fostKopf(untertitel){return '<header class="fost-head"><div><span class="fost-eyebrow">SV/BSC STUDIO</span><h2>Veranstaltungen</h2><p>'+fostE(untertitel)+'</p></div><button type="button" class="fost-btn fost-secondary" id="fostZurueck">'+(FOST.d?'Alle Fotoserien':'Zurück zum Studio')+'</button></header>';}
function fostZurueckBinden(){ const b=fostQ('#fostZurueck'); if(b)b.onclick=async()=>{
  if(FOST.busy)return;const k=fostKontext();if(FOST.d){if(!await fostSpeichern() || !fostGueltig(k))return;FOST.epoche++;FOST.d=null; FOST.id=null; fostRessourcenFrei(); return fostListe();}
  FOST.host=null; if(FOST.weg==='studio'){ST.ansicht='liste';stListe();}else tkModus('spieltag');
};}
async function fostListe(){
  const P=FOST.host,k=fostKontext(),ansicht=++FOST.ansichtNr;if(!P || !fostGueltig(k))return;
  P.innerHTML='<div class="fost">'+fostKopf('Aus euren Fotos wird eine zusammenhängende Serie für Instagram.')+'<div class="fost-intro"><div><h3>Fotos von eurer Veranstaltung</h3><p>Fotos auswählen, Reihenfolge und Ausschnitte prüfen. Feed und Story bekommen jeweils einen eigenen Satz im Vereinsdesign.</p><p class="fost-meta">Bis zu 40 Ausgangsfotos. Höchstens 20 Folien je Serie.</p></div><button type="button" class="fost-btn" id="fostNeu">Neue Fotoserie</button></div><p data-fost-status role="status" aria-live="polite">Lade Fotoserien …</p><div id="fostProjekte" class="fost-projekte"></div></div>';
  fostZurueckBinden(); fostQ('#fostNeu').onclick=()=>fostArbeit(fostNeu);
  let entwurf;try{entwurf=JSON.parse(sessionStorage.getItem(fostSchluessel())||'null');}catch(e){}
  if(entwurf?.id && entwurf.daten){const b=document.createElement('button');b.type='button';b.className='fost-btn fost-secondary';b.textContent='Ungespeicherte Änderungen wiederherstellen';b.onclick=()=>fostOeffnen(entwurf.id,entwurf);fostQ('.fost-intro').appendChild(b);}
  try{const liste=await fostWarten(fostRpc('fotoserie_liste'),k);if(ansicht!==FOST.ansichtNr || P!==FOST.host || FOST.d || !P.contains(fostQ('#fostProjekte')))return;
    const aktiv=liste.filter(p=>!p.archiviert),archiv=liste.filter(p=>p.archiviert);
    const karte=p=>'<button type="button" class="fost-projekt" data-fost-id="'+fostE(p.id)+'"><b>'+fostE(p.titel)+'</b><span>'+p.anzahl_fotos+' Fotos · '+p.anzahl_feed+' Feed · '+p.anzahl_story+' Story</span><small>'+(p.archiviert?'Archiv':p.frei?'Geprüft':'Entwurf')+'</small></button>';
    fostQ('#fostProjekte').innerHTML=(aktiv.length?aktiv.map(karte).join(''):'<p>Noch keine Fotoserie. Lege eine Serie an und wähle eure Fotos aus.</p>')+(archiv.length?'<details><summary>Archiv ('+archiv.length+')</summary>'+archiv.map(karte).join('')+'</details>':'');
    fostQ('#fostProjekte').querySelectorAll('[data-fost-id]').forEach(b=>b.onclick=()=>fostOeffnen(b.dataset.fostId));fostMeldung('');
  }catch(e){if(fostGueltig(k) && ansicht===FOST.ansichtNr && P===FOST.host && e.name!=='VstVeraltet')fostMeldung('Die Fotoserien konnten nicht geladen werden. '+fostFehler(e));}
}
async function fostNeu(k=fostKontext()){
  const {core}=await fostWarten(fostModule(),k);FOST.epoche++;fostEigenerStand(k);FOST.entfernt=null;FOST.d=core.neu();FOST.d.titel='Neue Fotoserie';FOST.id=null;FOST.version=0;FOST.frei=null;FOST.konflikt=null;FOST.phase='fotos';FOST.index=0;FOST.dirty=true;FOST.revision++;
  const ok=await fostWarten(fostSpeichern(),k);if(!ok){FOST.d=null;return;}fostEditor();fostQ('#fostTitel')?.focus();
}
async function fostOeffnen(id,entwurf){await fostArbeit(async k=>{
  if(FOST.dirty && !await fostWarten(fostSpeichern(),k))return;
  const r=await fostWarten(fostRpc('fotoserie_laden',{p_id:id}),k);
  if(r.archiviert){fostMeldung('Diese Serie liegt im Archiv.');const box=fostQ('#fostProjekte');if(box){const b=document.createElement('button');b.type='button';b.className='fost-btn';b.textContent='Serie aus dem Archiv holen';b.onclick=()=>fostArbeit(async neuK=>{const n=await fostWarten(fostRpc('fotoserie_archivieren',{p_id:id,p_version:r.version,p_an:false}),neuK);if(n.konflikt)throw Error('Der Archifostand wurde inzwischen geändert. Bitte die Liste neu laden.');fostRessourcenFrei();fostUebernehmen(n);fostEigenerStand(neuK);fostEditor();});box.prepend(b);}return;}
  fostRessourcenFrei();fostUebernehmen(r);fostEigenerStand(k);FOST.phase='fotos';FOST.index=0;
  if(entwurf){const {core}=await fostWarten(fostModule(),k);FOST.d=core.normalisieren(entwurf.daten);FOST.dirty=true;FOST.revision++;if(entwurf.version!==r.version)FOST.konflikt=r;}
  fostEditor();if(entwurf){fostEntwurfMerken();if(FOST.konflikt)fostKonfliktZeigen();else fostMeldung('Ungespeicherte Änderungen wiederhergestellt. Bitte speichern.');}
});}
async function fostArbeit(tun){
  if(FOST.busy || !FOST.uid || FOST.uid!==fostKonto())return;const k=fostKontext();k.operation=++FOST.operationNr;FOST.busy=true;fostBusy();
  try{return await tun(k);}catch(e){if(fostGueltig(k) && e.name!=='VstVeraltet'){fostMeldung(fostFehler(e));fostFehlerSichtbar();}}
  finally{if(k.uid===FOST.uid && k.uid===fostKonto() && k.operation===FOST.operationNr){FOST.busy=false;fostBusy();}}
}
function fostBusy(){if(!FOST.host)return;FOST.host.querySelectorAll('.fost input,.fost textarea,.fost select,.fost button').forEach(e=>{if(FOST.busy){e.dataset.fostWarDisabled=e.disabled?'1':'0';e.disabled=true;}else if(e.dataset.fostWarDisabled!==undefined){e.disabled=e.dataset.fostWarDisabled==='1';delete e.dataset.fostWarDisabled;}});FOST.host.querySelector('.fost')?.setAttribute('aria-busy',FOST.busy?'true':'false');}
function fostFeld(label,id,wert,max=240){return '<label class="fost-feld" for="'+id+'"><span>'+label+'</span><input id="'+id+'" value="'+fostE(wert)+'" maxlength="'+max+'"></label>';}
function fostEditor(){
  const d=FOST.d,P=FOST.host;if(!P||!d)return;
  P.innerHTML='<div class="fost">'+fostKopf(d.titel)+'<div class="fost-toolbar"><nav aria-label="Fotoserie bearbeiten">'+[['fotos','1. Fotos'],['serie','2. Serie'],['download','3. Download']].map(([k,t])=>'<button type="button" class="fost-tab '+(FOST.phase===k?'on':'')+'" data-fost-phase="'+k+'" aria-current="'+(FOST.phase===k?'step':'false')+'">'+t+'</button>').join('')+'</nav><button type="button" class="fost-btn fost-secondary" id="fostSpeichern">Speichern</button></div><p class="fost-status" data-fost-status role="status" aria-live="polite">'+fostE(FOST.meldung||'Gespeichert')+'</p><div class="fost-warn" id="fostKonflikt" role="alert" hidden></div><div id="fostInhalt"></div></div>';
  fostZurueckBinden();fostQ('#fostSpeichern').onclick=()=>fostSpeichern();
  P.querySelectorAll('[data-fost-phase]').forEach(b=>b.onclick=()=>{FOST.phase=b.dataset.fostPhase;fostEditor();fostQ('#fostInhalt h3')?.focus();});
  if(FOST.phase==='fotos')fostFotos();else if(FOST.phase==='serie')fostSerie();else fostDownload();
  if(FOST.konflikt)fostKonfliktZeigen();if(FOST.busy)fostBusy();
}
function fostFotos(){
  const d=FOST.d,f=d.fakten,h=fostQ('#fostInhalt');
  h.innerHTML='<div class="fost-fakten"><h3 tabindex="-1">Was war los?</h3><div class="fost-grid">'+fostFeld('Name der Fotoserie','fostTitel',d.titel,160)+fostFeld('Veranstaltung','fostAnlass',f.anlass)+fostFeld('Datum','fostDatum',f.datum,80)+fostFeld('Ort','fostOrt',f.ort)+'</div>'+fostFeld('Unsere Aufgabe, zum Beispiel Bewirtung','fostRolle',f.rolle)+'<label class="fost-feld"><span>Was soll der Beitrag erzählen?</span><textarea id="fostFakten" rows="3" maxlength="6000" placeholder="Nur Angaben, die ihr sicher wisst.">'+fostE(f.text)+'</textarea></label></div><section class="fost-fotobereich"><div class="fost-row"><div><h3>Fotos auswählen <span id="fostFotoAnzahl">'+d.fotos.length+'/40</span></h3><p>JPEG, PNG oder WebP. HEIC, wenn dein Browser es lesen kann. Je Eingabefoto höchstens 25 MiB.</p></div><label class="fost-btn fost-upload">Fotos hochladen<input type="file" id="fostDateien" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.heic,.heif" multiple></label></div><p class="fost-meta">Die Kameradateien auf deinem Gerät bleiben unverändert. Im privaten Studio speichern wir neu berechnete Bilder mit bis zu 3200 Pixeln an der langen Seite, ohne Kamerametadaten.</p><div id="fostGalerie" class="fost-galerie"></div></section><div class="fost-vorschlag"><h3>Eine Serie zusammenstellen</h3><p>Ein gemeinsames Raster verbindet die Folien. Du kannst danach jedes Foto, jeden Ausschnitt und jeden Text ändern.</p><div class="fost-row"><label class="fost-feld"><span>Feed, bis zu</span><input id="fostFeedAnzahl" type="number" min="1" max="20" value="'+(d.feed.length||8)+'"></label><label class="fost-feld"><span>Story, bis zu</span><input id="fostStoryAnzahl" type="number" min="1" max="20" value="'+(d.story.length||3)+'"></label><button type="button" class="fost-btn" id="fostVorschlag">Serie zusammenstellen</button><button type="button" class="fost-btn fost-secondary" id="fostKi">Mit KI kuratieren</button></div><p class="fost-meta">Die KI erhält kleine Bildkopien und deine Veranstaltungsangaben für einen Vorschlag zu Auswahl, Reihenfolge und Texten. Sie veröffentlicht nichts. Ohne KI kannst du die Serie vollständig selbst bearbeiten.</p><div id="fostNeuHinweis" class="fost-warn" hidden></div></div>';
  for(const [id,key] of [['fostAnlass','anlass'],['fostDatum','datum'],['fostOrt','ort'],['fostRolle','rolle']])fostQ('#'+id).oninput=e=>{f[key]=e.target.value;fostAendern(false);};
  fostQ('#fostTitel').oninput=e=>{d.titel=e.target.value;fostAendern(false);};fostQ('#fostFakten').oninput=e=>{f.text=e.target.value;fostAendern(false);};
  fostQ('#fostDateien').onchange=e=>{const files=[...e.target.files];e.target.value='';fostHochladen(files);};
  fostQ('#fostVorschlag').onclick=()=>fostVorschlagFragen(false);fostQ('#fostKi').onclick=()=>fostVorschlagFragen(true);fostGalerie();
}
function fostGalerie(){const h=fostQ('#fostGalerie');if(!h)return;const d=FOST.d;
  h.innerHTML=d.fotos.map((p,i)=>'<article class="fost-foto '+(p.ausgeschlossen?'aus':'')+'"><div class="fost-thumb" data-fost-thumb="'+fostE(p.id)+'"></div><b>'+String(i+1).padStart(2,'0')+' '+fostE(p.name)+'</b><label><input type="checkbox" data-fost-nehmen="'+fostE(p.id)+'" '+(!p.ausgeschlossen?'checked':'')+'> Im Vorschlag verwenden</label><label class="fost-feld"><span>Bildinhalt</span><select data-fost-rolle="'+fostE(p.id)+'">'+[['','Automatisch / offen'],['auftakt','Überblick'],['aktion','Aktion'],['detail','Detail'],['gruppe','Gruppe / Team'],['helfer','Helfer'],['abschluss','Abschluss']].map(([v,t])=>'<option value="'+v+'"'+(p.rolle===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+(p.analyse?.grund?'<small>'+fostE(p.analyse.grund)+'</small>':'')+'</article>').join('')||'<div class="fost-leer">Wähle eure Fotos aus. Danach kannst du die Serie zusammenstellen.</div>';
  h.querySelectorAll('[data-fost-nehmen]').forEach(e=>e.onchange=()=>{d.fotos.find(p=>p.id===e.dataset.fostNehmen).ausgeschlossen=!e.checked;fostAendern(false);});
  h.querySelectorAll('[data-fost-rolle]').forEach(e=>e.onchange=()=>{d.fotos.find(p=>p.id===e.dataset.fostRolle).rolle=e.value;fostAendern(false);});
  fostMiniaturen(h);
}
async function fostBlob(p){
  const k=fostKontext();fostPruefKontext(k);
  if(!FOST.d?.fotos.some(f=>f.id===p.id && f.pfad===p.pfad)){const e=Error('Die frühere Fotoauswahl wurde beendet.');e.name='VstVeraltet';throw e;}
  if(FOST.blobs.has(p.id)){const b=FOST.blobs.get(p.id);FOST.blobs.delete(p.id);FOST.blobs.set(p.id,b);return b;}
  if(FOST.ladeBlobs.has(p.id))return fostWarten(FOST.ladeBlobs.get(p.id),k);
  const lauf=(async()=>{const r=await fostWarten(SVB.sb.storage.from('studio-fotoserien').download(p.pfad),k);if(r.error || !r.data)throw Error('„'+p.name+'“ konnte nicht geladen werden. Bitte erneut versuchen.');
    FOST.blobs.set(p.id,r.data);while(FOST.blobs.size>4)FOST.blobs.delete(FOST.blobs.keys().next().value);return r.data;})();
  FOST.ladeBlobs.set(p.id,lauf);try{return await lauf;}finally{if(FOST.ladeBlobs.get(p.id)===lauf)FOST.ladeBlobs.delete(p.id);}
}
async function fostThumb(p){
  const k=fostKontext();fostPruefKontext(k);if(FOST.thumbs.has(p.id))return FOST.thumbs.get(p.id);if(FOST.ladeThumbs.has(p.id))return fostWarten(FOST.ladeThumbs.get(p.id),k);
  const lauf=(async()=>{const {bilder}=await fostWarten(fostModule(),k),blob=await fostWarten(fostBlob(p),k),mini=await fostWarten(bilder.miniatur(blob),k);
    const url=URL.createObjectURL(mini.blob);FOST.thumbs.set(p.id,url);return url;})();
  FOST.ladeThumbs.set(p.id,lauf);try{return await lauf;}finally{if(FOST.ladeThumbs.get(p.id)===lauf)FOST.ladeThumbs.delete(p.id);}
}
async function fostMiniaturen(h){
  if(!h)return;const k=fostKontext(),id=FOST.id;
  for(const el of h.querySelectorAll('[data-fost-thumb]')){
    if(!fostGueltig(k) || !h.isConnected || id!==FOST.id)return;
    try{const p=FOST.d.fotos.find(p=>p.id===el.dataset.fostThumb);if(!p)continue;const url=await fostWarten(fostThumb(p),k);if(!h.isConnected || id!==FOST.id)return;
      const im=document.createElement('img');im.src=url;im.alt=p.name;im.loading='lazy';el.replaceChildren(im);
    }catch(e){if(!fostGueltig(k) || !h.isConnected || e.name==='VstVeraltet')return;el.textContent='Vorschau nicht geladen';}
  }
}
async function fostBild(id){
  const k=fostKontext();fostPruefKontext(k);const p=FOST.d?.fotos.find(p=>p.id===id);if(!p)throw Error('Ein Foto fehlt. Bitte die Bildauswahl prüfen.');
  if(FOST.bilder.has(id)){const b=FOST.bilder.get(id);FOST.bilder.delete(id);FOST.bilder.set(id,b);return b;}
  if(FOST.ladeBilder.has(id))return fostWarten(FOST.ladeBilder.get(id),k);
  const lauf=(async()=>{
    const blob=await fostWarten(fostBlob(p),k);let bild;
    try{
      if(typeof createImageBitmap==='function'){try{bild=await createImageBitmap(blob);fostPruefKontext(k);}catch(e){if(e.name==='VstVeraltet')throw e;}}
      if(!bild){fostPruefKontext(k);const u=URL.createObjectURL(blob);try{bild=await new Promise((ok,nein)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>nein(Error('Das Foto lässt sich nicht anzeigen.'));im.src=u;});}finally{URL.revokeObjectURL(u);}fostPruefKontext(k);}
      FOST.bilder.set(id,bild);while(FOST.bilder.size>3){const key=FOST.bilder.keys().next().value;FOST.bilder.get(key).close?.();FOST.bilder.delete(key);}return bild;
    }catch(e){bild?.close?.();throw e;}
  })();
  FOST.ladeBilder.set(id,lauf);try{return await lauf;}finally{if(FOST.ladeBilder.get(id)===lauf)FOST.ladeBilder.delete(id);}
}
async function fostHochladen(files){await fostArbeit(async k=>{
  const {bilder}=await fostWarten(fostModule(),k),fehler=[];
  if(!files.length)return;if(FOST.d.fotos.length+files.length>40)throw Error('Es passen noch '+(40-FOST.d.fotos.length)+' Fotos in diese Serie. Bitte entsprechend weniger auswählen.');
  if(!await fostWarten(fostSpeichern(),k))return;const serieId=FOST.id;
  for(let i=0;i<files.length;i++){
    fostPruefKontext(k);fostMeldung('Foto '+(i+1)+'/'+files.length+' wird vorbereitet …');
