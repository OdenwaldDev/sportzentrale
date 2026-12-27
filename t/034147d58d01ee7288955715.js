      const settingsOpen=area.querySelector('.fr-settings')?.open;
      const sync=junior?'':(!personal||personal.gesperrt?'':personal.offline?action('syncRetry','Kontoabgleich erneut versuchen'):personal.aktiv?'<details><summary>Im Konto synchronisiert</summary>'+action('syncOff','Abgleich beenden und Kontozeiten löschen')+'</details>':action('syncOn','Bestzeiten im Konto sichern'));
      const tip=junior?'Stoppuhr starten, danach Strecke eintragen. Kein GPS.':'Als Backup mit Uhr oder Lauf-App aufzeichnen.';
      area.innerHTML='<details class="fr-settings"'+(settingsOpen?' open':'')+'><summary aria-label="Laufoptionen">☰</summary><section><h3>Laufdaten</h3><p>Die letzten 100 Läufe bleiben auf diesem Gerät.</p>'+sync+(recent.length?action('clear','Verlauf löschen'):'')+'</section></details>'+
        action('go',junior?'Stoppuhr starten':'GPS-Lauf starten',true)+(finishCard?'':'<p class="fr-tip">'+tip+'</p>')+
        (!junior?'<div data-heart></div><details class="fr-gear"><summary>Health synchronisieren</summary><p>Apple Health und Health Connect synchronisieren Messwerte. Für den GPS-Lauf brauchst du keine Uhr.</p>'+action('health','Health öffnen')+'</details>':'')+
        (!junior&&records?'<h3>Persönliche Bestzeiten</h3><div class="fr696-numbers fr-records">'+records+'</div><p>Ab 5 km · durchgehende GPS-Strecken inklusive Pausen</p>':'')+
        (recent.length?'<h3>Deine Entwicklung</h3><p>'+fmt(history.reduce((a,x)=>a+x.m,0)/1000,2)+' km · '+history.length+(history.length===1?' Lauf':' Läufe')+'</p>'+recent.map(x=>'<details class="fr696-row"><summary><b>'+new Date(x.at).toLocaleDateString('de-DE')+' · '+fmt(x.m/1000,2)+' km</b>'+'<div><i style="width:'+Math.round(100*x.m/max)+'%"></i></div>'+clock(x.s)+(pace(x.m,x.s)==='–'?'':' · '+pace(x.m,x.s)+' min/km')+[effort[x.e],mood[x.f]].filter(Boolean).map(y=>' · '+y).join('')+'</summary><p>'+new Date(x.at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr · '+(x.manual?'Stoppuhr':'GPS')+'</p>'+
          (x.splits||[]).map((sec,i)=>'<p>km '+(i+1)+' · '+clock(sec)+' min/km</p>').join('')+
          (x.manual?'':[1000,5000,10000].filter(k=>eligible696(x,k)).map(k=>'<p>Schnellste '+k/1000+' km · '+(Array.isArray(x.pb)&&x.pb.includes(k)?'<strong class="fr-pb">'+clock(x.best[k])+' PB</strong>':clock(x.best[k]))+'</p>').join('')||'<p>Keine vollständige, durchgehend gemessene Bestzeit.</p>')+'</details>').join(''):'');
      if(!junior&&!feedAccess&&typeof P696Gemeinsam!=='undefined'&&P696Gemeinsam.freeFeed){
        area.querySelector('.fr-settings section').insertAdjacentHTML('beforeend','<details><summary>Meine Beiträge verwalten</summary><p>Entfernt deine Beiträge, Bilder und Reaktionen aus allen Free-Run-Teams. Dein persönlicher Verlauf bleibt erhalten.</p>'+action('eraseFeed','Alle Teambeiträge und Reaktionen löschen')+'</details>');
      }
      finishPanel();attachPulse();
    }
    function tick(){
      if(!valid()){modal.close();return}
      if(waiting)return;
      const {run:r,signal,active}=T.state();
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
        area.innerHTML=(junior?'':'<div data-free-map hidden></div>')+'<div data-metrics></div>'+(done?
          (junior?'<label>Strecke in km <input inputmode="decimal" placeholder="z. B. 3,5" name="km"></label>':'')+
          action('save','Lauf speichern',true)+'<details class="fr-review"><summary>Lauf einschätzen · freiwillig</summary>'+choice('e','Wie anstrengend war es?',effort)+choice('f','Wie fühlst du dich jetzt?',mood)+'</details>'+pulseReview(r)+action('drop','Verwerfen'):
          '<div data-gps><p role="status"></p></div>'+action('end','Lauf beenden',true)+'<div data-heart></div>'+(!junior?'<div data-screen></div><div data-share></div>':''));
        if(!done)attachPulse(r);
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
        if(!metrics.firstElementChild)metrics.innerHTML=junior?'<div class="fr-watch"><span>Free Run · Stoppuhr</span><h2></h2></div>':result(m,s);
        const values=junior?[clock(s)]:[fmt(m/1000,2),clock(s),pace(m,s)];
        metrics.querySelectorAll(junior?'h2':'b').forEach((el,i)=>{
          if(el.textContent!==values[i])el.textContent=values[i];
        });
      }
      if(!done){
        const gps=area.querySelector('[data-gps]');
        const status=gps.querySelector('p'),message=junior?'Stoppuhr läuft':signal||(!active?'GPS pausiert':'GPS aktiv');
        const accuracy=r?.data?.punkte?.at(-1)?.[3];
        const info=!junior&&active&&!signal&&accuracy>0?'GPS ± '+Math.round(accuracy)+' m':message;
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
    const ask=text=>new Promise(resolve=>{
      const q=document.createElement('dialog');q.className='p696-sheet';
      q.innerHTML='<h3>'+esc(text)+'</h3><form method="dialog">'+
        '<button class="p696-btn" value="no" autofocus>Abbrechen</button><button class="p696-btn" value="yes">Bestätigen</button></form>';
      modal.append(q);q.addEventListener('close',()=>{q.remove();resolve(valid()&&q.returnValue==='yes')},{once:true});q.showModal();
    });
    modal.oncancel=e=>{if(e.target===modal&&(waiting||junior&&started))e.preventDefault()};
    modal.onclick=async ev=>{
      const btn=ev.target.closest('[data-go]');if(!btn||waiting||!valid())return;
      const cmd=btn.dataset.go,r=T.state().run;
      waiting=true;btn.disabled=true;say('');
      try{
        if(cmd==='close'){if(junior&&started&&!await ask('Stoppuhr und Lauf verwerfen?'))return;modal.close();return}
        if(cmd==='eraseFeed'&&!junior&&await ask('Alle eigenen Free-Run-Beiträge und Reaktionen dauerhaft löschen, auch aus früheren Mannschaften?')){
          await T.rpc('free_feed',{cmd:'erase'},uid);
          if(valid()){startPage();say('Deine Teambeiträge und Reaktionen wurden gelöscht.')}
          return;
        }
        if(cmd==='runPhoto'&&finishCard&&!junior){
          const card=finishCard,{item,punkte}=card;
          const team=card.posted?null:feedAccess;
          const current=()=>valid()&&finishCard===card&&phase==='ready';
          const canPost=()=>current()&&navigator.onLine&&team===feedAccess;
          await P696Laufpost.ergebnis({dlg:modal,autoCamera:true,meter:Math.round(item.m),zeit:item.s,punkte,frei:true,records:medals(card),current,team,canPost,
            onPost:team?async (url,showData)=>{
              if(!canPost())throw Error('Mannschaft nicht verfügbar');
              const posted=await P696Gemeinsam.postSelfie(uid,item,url,showData===true,team);
              if(current()){
                card.posted=true;
                const photoButton=area.querySelector('[data-go=runPhoto]');
                if(photoButton)photoButton.textContent='Selfie für mich';
                void openFeed();
                say(posted?.duplicate?'Dieser Lauf wurde bereits gepostet.':'Dein Selfie ist im Teamfeed.');
              }
            }:undefined});
          return;
        }
        if(cmd==='syncOn'&&await ask('Ich willige ein, dass meine jeweils schnellste Zeit über 1, 5 und 10 km sowie der Zeitpunkt meiner Zustimmung im Konto gespeichert werden. Nur für mich, jederzeit hier löschbar.'))await reconcileBest('aktivieren');
        if(cmd==='syncOff'&&await ask('Kontozeiten löschen und Abgleich auf allen Geräten beenden? Lokale Läufe bleiben erhalten.'))await reconcileBest('loeschen');
        if(cmd==='syncRetry')await reconcileBest();
        if(cmd==='clear'&&await ask('Alle freien Läufe auf diesem Gerät löschen?')){localStorage.removeItem(key);history=[];finishCard=null;show()}
        if(!junior&&cmd==='invite'){
          const person=social.querySelector('select').value,t=new Date(social.querySelector('input').value);
          if(!person||!(t>Date.now())||t-Date.now()>14*86400000)throw Error('Wähle jemanden und einen Termin in den nächsten 14 Tagen.');
          await team('invite',{person,termin:t.toISOString()});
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
          if(pulse?.open)pulse.open=false;
          modal.dataset.healthOrigin='1';
          healthEntry()?.click();
          const page=document.querySelector('dialog.hz-help-page[open]');
          const reset=()=>{delete modal.dataset.healthOrigin};
          if(page)page.addEventListener('close',reset,{once:true});
          else{reset();say('Health ist gerade nicht verfügbar. Du kannst ohne Uhr starten.')}
          return;
        }
        if(cmd==='backRun'&&r&&!r.free){modal.close();return open(r.c)}
        if(cmd==='switchRun'){
          if(!await ask('Challenge-Aufnahme stoppen? Sie bleibt auf diesem Gerät zur Auswertung erhalten.'))return;
          if(!r||T.state().run!==r||r.free)return;
          await T.beenden();
          if(!valid()||T.state().run!==r)return;
        }
        if(cmd==='go'||cmd==='switchRun'){
          if(junior)started=Date.now();
          else{say('GPS wird gesucht …');await T.start({id:'free-run',free:true,spiel:true,darf:true,ende:new Date(Date.now()+86400000).toISOString()});finishCard=null;say('')}
        }
        if(cmd==='resume'&&r?.free)await T.weiter();
        if(cmd==='end'){if(junior)ended=Date.now();else if(r?.free)await T.beenden()}
        if(cmd==='drop'&&!await ask('Diesen Lauf verwerfen?'))return;
        if(cmd==='save'){
          const m=junior?Math.round(Number(area.querySelector('[name=km]').value.replace(',','.'))*1000):r?.preview;
          const s=junior?Math.floor((ended-started)/1000):T.dauer(r);
          if(!(m>0&&m<=300000&&s>0)||!junior&&(!r?.free||r.phase!=='paused'||r.data.punkte.length<2))throw Error('Für ein Ergebnis fehlen noch Strecke oder Laufzeit.');
          const e=area.querySelector('[name=e]:checked')?.value,f=area.querySelector('[name=f]:checked')?.value;
          const item={id:junior?started:r.id,at:junior?started:Date.parse(r.data.beginn),m,s,e,f};
          item.manual=junior;
          if(!junior){
            item.stopMs=Math.min(r.until||Infinity,Date.parse(r.data.ende)||r.data.punkte.at(-1)[0]*1000);
            item.best=m>=5000?E.freeBest(r.data.punkte):{};
            for(const k of Object.keys(item.best))if(!eligible696(item,Number(k)))delete item.best[k];
            item.pb=records696(item,history,personal);
            item.splits=(T.bilanz()?.splits||[]).map((sec,i,a)=>sec-(a[i-1]||0));
          }
          const next=[item,...history.filter(x=>x.id!==item.id)].slice(0,100);
          localStorage.setItem(key,JSON.stringify(next));history=next;
          if(!junior){
            const card=finishCard={item,punkte:r.data.punkte.slice()};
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
          say('Gespeichert · '+fmt(m/1000,2)+' km in '+clock(s)+'\u00a0min. '+(similar?'Bei ähnlicher Strecke '+(delta===0?'gleiches Tempo.':Math.abs(delta)+' s/km '+(delta>0?'langsamer.':'schneller.'))+' ':'')+(beatMs>=5000?'Ø Puls '+Math.round(beatArea/beatMs)+' bpm · '+clock(Math.floor(beatMs/1000))+' min mit Puls. ':'')+(e==='2'||f==='2'?'Du hast den Lauf als fordernd erlebt. Plane Zeit für Erholung ein.':''));
        }
        if(cmd==='save'||cmd==='drop'){if(!junior&&r?.free)await T.discard();started=ended=beatMs=beatArea=0;pulseTimes.fill(0);lastBeat=null;if(valid()){
          show();area.parentElement.scrollTop=0;
        }}
      }catch(err){say(err.message||'Bitte erneut versuchen.')}
      finally{waiting=false;btn.disabled=false;if(valid())tick()}
    };
    if(!junior)await T.recover('free-run').catch(e=>say(e.message));
    if(!valid()){modal.close();return;}
    window.addEventListener('p696track',tick);timer=setInterval(tick,1000);tick();void reconcileBest();
  }
  return {open,home,logout,freeBanner,fotoDirekt:()=>kameraSicher};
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
    try{const p=await fostWarten(bilder.vorbereiten(files[i]),k);
      if(FOST.d.fotos.some(f=>f.hash===p.hash)){fehler.push(p.name+': bereits vorhanden, nicht doppelt hochgeladen.');continue;}
      const id=crypto.randomUUID(),pfad=serieId+'/'+id+'.jpg',r=await fostWarten(SVB.sb.storage.from('studio-fotoserien').upload(pfad,p.blob,{contentType:'image/jpeg',upsert:false}),k);
      if(r.error)throw Error(r.error.message||'Upload fehlgeschlagen.');
      FOST.d.fotos.push({id,pfad,name:p.name,breite:p.breite,hoehe:p.hoehe,hash:p.hash,analyse:p.analyse});FOST.thumbs.set(id,URL.createObjectURL(p.vorschau));
      FOST.dirty=true;FOST.revision++;FOST.frei=null;FOST.paket=null;fostEntwurfMerken();
      if(!await fostWarten(fostSpeichern(),k))break;
    }catch(e){fostPruefKontext(k);if(e.name==='VstVeraltet')throw e;fehler.push(files[i].name+': '+fostFehler(e));}
  }
  fostPruefKontext(k);fostGalerie();const a=fostQ('#fostFotoAnzahl');if(a)a.textContent=FOST.d.fotos.length+'/40';
  if(FOST.dirty){fostFehlerSichtbar();return;}
  if(!FOST.konflikt){fostMeldung(fehler.length?fehler.join(' '):'Fotos gespeichert. Du kannst die Serie jetzt zusammenstellen.');if(fehler.length)fostFehlerSichtbar();}
});}
function fostVorschlagFragen(ki){
  if(FOST.busy)return;if(!FOST.d.fotos.some(p=>!p.ausgeschlossen)){fostMeldung('Bitte zuerst mindestens ein Foto auswählen.');fostFehlerSichtbar();return;}
  const feed=Math.max(1,Math.min(20,Number(fostQ('#fostFeedAnzahl').value)||8)),story=Math.max(1,Math.min(20,Number(fostQ('#fostStoryAnzahl').value)||3));
  const tun=()=>fostVorschlag(ki,feed,story);
  if(!FOST.d.feed.length && !FOST.d.story.length)return tun();
  const h=fostQ('#fostNeuHinweis');h.hidden=false;h.innerHTML='<p>Die Reihenfolge und Layouts werden neu zusammengestellt. Texte und Ausschnitte bleiben erhalten, soweit dasselbe Foto wieder verwendet wird.</p><button type="button" class="fost-btn" id="fostNeuJa">Neu zusammenstellen</button> <button type="button" class="fost-btn fost-secondary" id="fostNeuNein">Abbrechen</button>';fostQ('#fostNeuJa').onclick=tun;fostQ('#fostNeuNein').onclick=()=>{h.hidden=true;};
}
async function fostVorschlag(ki,feedAnzahl,storyAnzahl){await fostArbeit(async k=>{
  const {core,bilder}=await fostWarten(fostModule(),k);let auswahl,texte,hinweise=[];
  if(ki){fostMeldung('Kleine Bildkopien werden für den Vorschlag vorbereitet …');const fotos=[];
    for(const p of FOST.d.fotos.filter(p=>!p.ausgeschlossen)){
      const blob=await fostWarten(fostBlob(p),k),mini=await fostWarten(bilder.miniatur(blob),k),bytes=new Uint8Array(await fostWarten(mini.blob.arrayBuffer(),k));let s='';
      for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));fotos.push({id:p.id,typ:'image/jpeg',b64:btoa(s)});
    }
    fostMeldung('Bildauswahl und Texte werden vorgeschlagen …');const r=await fostWarten(kaKi({schritt:'fotoserie',fakten:FOST.d.fakten,fotos}),k);
    if(!r.ok)throw Error(r.error+' Du kannst die Serie auch ohne KI zusammenstellen.');if(!r.auswahl?.length)throw Error('Die KI hat keine passende Auswahl geliefert. Deine Serie bleibt erhalten. Du kannst sie ohne KI zusammenstellen.');auswahl=r.auswahl;texte=r.texte;hinweise=r.hinweise||[];
  }
  fostPruefKontext(k);FOST.d=core.serieVorschlagen(FOST.d,{feedAnzahl,storyAnzahl,auswahl});
  if(texte){FOST.d.texte.instagram=texte.instagram;FOST.d.texte.story=core.storyTexteZuordnen(FOST.d,auswahl,texte.story);}
  FOST.dirty=true;FOST.revision++;FOST.frei=null;FOST.paket=null;fostEntwurfMerken();const gespeichert=await fostWarten(fostSpeichern(),k);FOST.phase='serie';FOST.index=0;fostEditor();if(!gespeichert)return;
  fostMeldung((ki?'KI-Vorschlag':'Serie')+' mit '+FOST.d.feed.length+' Feed- und '+FOST.d.story.length+' Storyfolien. Bitte Reihenfolge, Ausschnitte und Texte prüfen.'+(hinweise.length?' '+hinweise.join(' '):''));
});}
function fostFormatLeiste(){return '<div class="fost-formate" aria-label="Ausgabeformat">'+[['feed','Feed 4:5'],['story','Story 9:16']].map(([f,t])=>'<button type="button" class="fost-tab '+(FOST.format===f?'on':'')+'" data-fost-format="'+f+'" aria-pressed="'+(FOST.format===f)+'">'+t+'</button>').join('')+'</div>';}
function fostFormatBinden(){FOST.host.querySelectorAll('[data-fost-format]').forEach(b=>b.onclick=()=>{FOST.format=b.dataset.fostFormat;FOST.index=0;fostEditor();});}
function fostFolie(){const l=FOST.d[FOST.format];FOST.index=Math.max(0,Math.min(FOST.index,l.length-1));return l[FOST.index];}
function fostSerie(){
  const h=fostQ('#fostInhalt'),d=FOST.d,f=fostFolie(),liste=d[FOST.format];
  h.innerHTML='<h3 tabindex="-1">Reihenfolge und Ausschnitte</h3>'+fostFormatLeiste()+(f?'<p class="fost-meta">Beide Formate bleiben getrennt bearbeitbar. Ziehen oder mit den Pfeilen verschieben.</p><div class="fost-film" aria-label="Folienreihenfolge">'+liste.map((s,i)=>'<button type="button" draggable="true" class="fost-mini '+(i===FOST.index?'on':'')+'" data-fost-slide="'+i+'" aria-pressed="'+(i===FOST.index)+'" aria-label="Folie '+(i+1)+': '+fostE(s.titel||s.art)+'"><span class="fost-thumb" data-fost-thumb="'+fostE(s.bilder[0]?.fotoId||'')+'"></span><b>'+String(i+1).padStart(2,'0')+'</b></button>').join('')+'</div><div class="fost-row fost-reihenfolge"><button type="button" class="fost-btn fost-secondary" id="fostFrueher"'+(FOST.index===0?' disabled':'')+' aria-label="Ausgewählte Folie nach vorn verschieben">← Nach vorn</button><button type="button" class="fost-btn fost-secondary" id="fostSpaeter"'+(FOST.index===liste.length-1?' disabled':'')+' aria-label="Ausgewählte Folie nach hinten verschieben">Nach hinten →</button><button type="button" class="fost-btn fost-secondary" id="fostEntfernen">Folie entfernen</button><button type="button" class="fost-btn fost-secondary" id="fostFolieNeu"'+(liste.length>=20?' disabled':'')+'>Folie hinzufügen</button></div><div class="fost-editor"><div class="fost-preview"><canvas id="fostCanvas" role="img" aria-label="Vorschau der ausgewählten Folie"></canvas><p id="fostBildHinweis" role="status"></p>'+(FOST.format==='story'?'<label class="fost-check"><input type="checkbox" id="fostHilfen"> Orientierung für die Story-Bedienflächen anzeigen</label><p class="fost-meta">Die Bedienflächen können je Gerät abweichen. Hilfslinien erscheinen nur hier.</p>':'')+'</div><div class="fost-regler"><b>Folie '+(FOST.index+1)+' von '+liste.length+'</b><label class="fost-feld"><span>Gestaltung</span><select id="fostArt">'+[['auftakt','Auftakt, dunkel'],['foto','Foto, hell'],['papier','Text und Foto, hell'],['duo','Zwei Fotos'],['abschluss','Abschluss, hell']].map(([a,t])=>'<option value="'+a+'"'+(f.art===a?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+f.bilder.map((b,i)=>fostCropFelder(b,i)).join('')+fostFeld('Titel auf dem Bild','fostFolieTitel',f.titel,180)+'<label class="fost-feld"><span>Text auf dem Bild</span><textarea id="fostFolieText" rows="3" maxlength="1200">'+fostE(f.text)+'</textarea></label><label class="fost-feld"><span>Alternativtext für diese Folie</span><textarea id="fostAlt" rows="3" maxlength="1000" placeholder="Beschreibe kurz, was auf dem Bild zu sehen ist.">'+fostE(f.alt)+'</textarea></label><button type="button" class="fost-btn fost-secondary" id="fostAltKopieren">Alternativtext kopieren</button></div></div>':'<div class="fost-leer"><p>Noch keine Folien für dieses Format. Stelle unter Fotos eine Serie zusammen.</p><button type="button" class="fost-btn" id="fostZuFotos">Zu den Fotos</button>'+(d.fotos.some(p=>!p.ausgeschlossen)?'<button type="button" class="fost-btn fost-secondary" id="fostFolieLeer">Folie hinzufügen</button>':'')+'</div>');
  fostFormatBinden();if(!f){fostQ('#fostZuFotos').onclick=()=>{FOST.phase='fotos';fostEditor();};const neu=fostQ('#fostFolieLeer');if(neu)neu.onclick=fostFolieAnlegen;return;}
  h.querySelectorAll('[data-fost-slide]').forEach(b=>{b.onclick=()=>{FOST.index=+b.dataset.fostSlide;fostSerie();};b.ondragstart=e=>{e.dataTransfer.setData('text/x-fost-folie',b.dataset.fostSlide);};b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const n=Number(e.dataTransfer.getData('text/x-fost-folie'));if(Number.isInteger(n)&&n>=0&&n<liste.length)fostVerschieben(n,+b.dataset.fostSlide);};});
  fostQ('#fostFrueher').onclick=()=>fostVerschieben(FOST.index,FOST.index-1);fostQ('#fostSpaeter').onclick=()=>fostVerschieben(FOST.index,FOST.index+1);
  fostQ('#fostEntfernen').onclick=()=>{FOST.entfernt={format:FOST.format,index:FOST.index,folie:liste[FOST.index],text:d.texte.story[FOST.index]||''};liste.splice(FOST.index,1);if(FOST.format==='story')d.texte.story.splice(FOST.index,1);fostAendern(false);fostSerie();fostUndo();};
  fostQ('#fostFolieNeu').onclick=fostFolieAnlegen;
  fostQ('#fostArt').onchange=e=>{if(e.target.value==='duo' && d.fotos.length<2){e.target.value=f.art;fostMeldung('Für dieses Layout brauchst du zwei unterschiedliche Fotos.');fostFehlerSichtbar();return;}f.art=e.target.value;const anzahl=f.art==='duo'?2:1;while(f.bilder.length<anzahl){const p=d.fotos.find(p=>!f.bilder.some(b=>b.fotoId===p.id))||d.fotos[0];f.bilder.push({fotoId:p.id,crop:{x:.5,y:.5,zoom:1,modus:'ganz'}});}f.bilder=f.bilder.slice(0,anzahl);fostAendern(false);fostSerie();};
  for(const [id,key] of [['fostFolieTitel','titel'],['fostFolieText','text'],['fostAlt','alt']])fostQ('#'+id).oninput=e=>{f[key]=e.target.value;fostAendern(key!=='alt');};
  fostQ('#fostAltKopieren').onclick=()=>fostKopieren(f.alt);const hi=fostQ('#fostHilfen');if(hi)hi.onchange=()=>fostZeichnen();
  h.querySelectorAll('[data-fost-bild]').forEach(e=>e.onchange=()=>{const n=+e.dataset.fostBild,anderer=f.bilder.findIndex((b,i)=>i!==n&&b.fotoId===e.value);if(anderer>=0){[f.bilder[n],f.bilder[anderer]]=[f.bilder[anderer],f.bilder[n]];}else{const b=f.bilder[n];b.fotoId=e.value;b.crop={x:.5,y:.5,zoom:1,modus:'ganz'};}fostAendern(false);fostSerie();});
  h.querySelectorAll('[data-fost-crop]').forEach(e=>e.oninput=()=>{const b=f.bilder[+e.dataset.fostNummer];if(e.dataset.fostCrop==='modus'){b.crop.modus=e.checked?'ganz':'fuellen';fostAendern(false);fostSerie();}else{b.crop[e.dataset.fostCrop]=Number(e.value)/(e.dataset.fostCrop==='zoom'?1:100);const o=e.parentNode.querySelector('output');if(o)o.value=e.dataset.fostCrop==='zoom'?Number(e.value).toFixed(1)+'×':e.value+'%';fostAendern();}});
  fostMiniaturen(h.querySelector('.fost-film'));fostZeichnen();
}
function fostFolieAnlegen(){
  const d=FOST.d,liste=d[FOST.format];if(FOST.busy || liste.length>=20)return;
  const verwendet=new Set(liste.flatMap(s=>s.bilder.map(b=>b.fotoId))),p=d.fotos.find(p=>!p.ausgeschlossen&&!verwendet.has(p.id))||d.fotos.find(p=>!p.ausgeschlossen);if(!p)return;
  liste.push({id:crypto.randomUUID(),art:'foto',bilder:[{fotoId:p.id,crop:{x:.5,y:.5,zoom:1,modus:'ganz'}}],titel:'',text:'',alt:''});
  if(FOST.format==='story')d.texte.story.push('');FOST.index=liste.length-1;fostAendern(false);fostSerie();
}

function fostUndo(){const a=FOST.entfernt;if(!a || a.format!==FOST.format)return;const h=fostQ('#fostInhalt'),b=document.createElement('button');b.type='button';b.className='fost-btn fost-secondary';b.textContent='Entfernen rückgängig';b.onclick=()=>{if(FOST.d[a.format].length>=20)return;FOST.d[a.format].splice(a.index,0,a.folie);if(a.format==='story')FOST.d.texte.story.splice(a.index,0,a.text);FOST.index=a.index;FOST.entfernt=null;fostAendern(false);fostSerie();};h.prepend(b);b.focus();}
function fostCropFelder(b,i){const c=b.crop;return '<fieldset class="fost-crop"><legend>'+(i?'Zweites Foto':'Foto')+'</legend><label class="fost-feld"><span>Bild</span><select data-fost-bild="'+i+'">'+FOST.d.fotos.map((p,n)=>'<option value="'+fostE(p.id)+'"'+(p.id===b.fotoId?' selected':'')+'>'+String(n+1).padStart(2,'0')+' '+fostE(p.name)+'</option>').join('')+'</select></label><label class="fost-check"><input type="checkbox" data-fost-crop="modus" data-fost-nummer="'+i+'"'+(c.modus==='ganz'?' checked':'')+'> Ganzes Foto zeigen</label>'+[['x','Fokus waagerecht',0,100,1,Math.round(c.x*100)],['y','Fokus senkrecht',0,100,1,Math.round(c.y*100)],['zoom','Zoom',1,8,.1,c.zoom]].map(([k,t,min,max,step,v])=>'<label class="fost-feld"><span>'+t+' <output>'+(k==='zoom'?Number(v).toFixed(1)+'×':v+'%')+'</output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" data-fost-crop="'+k+'" data-fost-nummer="'+i+'"'+(c.modus==='ganz'?' disabled':'')+'></label>').join('')+'</fieldset>';}
function fostVerschieben(von,nach){const l=FOST.d[FOST.format];if(nach<0||nach>=l.length||von===nach)return;l.splice(nach,0,l.splice(von,1)[0]);if(FOST.format==='story'){const t=FOST.d.texte.story;while(t.length<l.length)t.push('');t.splice(nach,0,t.splice(von,1)[0]);}FOST.index=nach;fostAendern(false);fostSerie();fostQ('[data-fost-slide="'+nach+'"]').focus();fostMeldung('Folie auf Platz '+(nach+1)+' verschoben.');}
let fostWappenP;
async function fostWappen(){if(!fostWappenP)fostWappenP=pkBild('plakat/wappen/svbsc-moerlenbach.webp').then(b=>{if(!b){fostWappenP=null;throw Error('Das Vereinswappen konnte nicht geladen werden. Bitte erneut versuchen.');}return b;});return fostWappenP;}
let fostZeichenfolge=Promise.resolve();
function fostZeichnen(){
  const canvas=fostQ('#fostCanvas'),f=fostFolie();if(!canvas||!f)return;const k=fostKontext(),nr=++FOST.renderNr,id=FOST.id;
  const tun=async()=>{if(!fostGueltig(k) || nr!==FOST.renderNr || id!==FOST.id || !canvas.isConnected)return;
    try{const {render}=await fostWarten(fostModule(),k);await fostWarten(sgFonts(),k);if(nr!==FOST.renderNr)return;
      const wappen=await fostWarten(fostWappen(),k),bilder=new Map();for(const b of f.bilder){if(nr!==FOST.renderNr)return;bilder.set(b.fotoId,await fostWarten(fostBild(b.fotoId),k));}
      if(nr!==FOST.renderNr || id!==FOST.id || !canvas.isConnected)return;
      const r=render.malen(canvas,{format:FOST.format,folie:f,projekt:FOST.d,bilder,wappen,index:FOST.index+1,gesamt:FOST.d[FOST.format].length,hilfen:!!fostQ('#fostHilfen')?.checked});
      const h=fostQ('#fostBildHinweis');if(h){h.textContent=[...r.fehler,...r.hinweise].join(' ');h.classList.toggle('fost-warn',!!r.fehler.length);}
    }catch(e){if(fostGueltig(k) && nr===FOST.renderNr && e.name!=='VstVeraltet'){const h=fostQ('#fostBildHinweis');if(h)h.textContent=fostFehler(e);}}
  };fostZeichenfolge=fostZeichenfolge.then(tun,tun);return fostZeichenfolge;
}
function fostDownload(){
  const d=FOST.d,h=fostQ('#fostInhalt'),liste=d[FOST.format],frei=FOST.frei;
  h.innerHTML='<h3 tabindex="-1">Prüfen und herunterladen</h3>'+fostFormatLeiste()+'<div class="fost-download"><section><h4>'+liste.length+' '+(FOST.format==='feed'?'Feedfolien, 1080 × 1350':'Storyfolien, 1080 × 1920')+'</h4><p>Alle Bilder kommen als nummerierte JPG-Dateien. Im ZIP liegen außerdem Bildtexte und Alternativtexte zum Kopieren.</p><div id="fostPruefung"></div><label class="fost-check"><input type="checkbox" id="fostGeprueft" '+(frei?'checked':'')+'> Fotos, Ausschnitte und Texte sind geprüft und dürfen verwendet werden.</label><div class="fost-row"><button type="button" class="fost-btn" id="fostPaket">ZIP herunterladen</button><button type="button" class="fost-btn fost-secondary" id="fostEinzel">Ausgewählte Folie als JPG</button><button type="button" class="fost-btn fost-secondary" id="fostBilderTeilen" hidden>Bilder teilen</button></div><label class="fost-feld"><span>Einzelne Folie</span><select id="fostEinzelWahl">'+liste.map((s,i)=>'<option value="'+i+'"'+(i===FOST.index?' selected':'')+'>'+String(i+1).padStart(2,'0')+' '+fostE(s.titel||s.art)+'</option>').join('')+'</select></label><details class="fost-hilfe"><summary>Auf dem Handy verwenden</summary><p>Auf dem iPhone die ZIP in Dateien unter Downloads öffnen. Antippen entpackt sie. Die gewünschten JPGs auswählen und über Teilen in Fotos sichern. Auf Android die ZIP in der Dateien-App entpacken.</p><p>In Instagram die Bilder in der gewünschten Reihenfolge auswählen. Nummern helfen dabei, legen die Reihenfolge in der Foto-App aber nicht fest. Prüfe vor dem Veröffentlichen auch die Vorschau im Profil und die Story-Bedienflächen.</p><p>„Bilder teilen“ erscheint nach dem Erstellen, wenn dein Browser das unterstützt. Welche Apps und wie viele Bilder das Teilen-Menü annimmt, entscheidet dein Handy.</p></details></section><section><h4>Texte zum Kopieren</h4>'+(FOST.format==='feed'?'<label class="fost-feld"><span>Bildtext für Instagram</span><textarea id="fostInstagram" rows="8" maxlength="2200">'+fostE(d.texte.instagram)+'</textarea></label><button type="button" class="fost-btn fost-secondary" id="fostCaption">Bildtext kopieren</button>':liste.map((s,i)=>'<label class="fost-feld"><span>Story '+(i+1)+'</span><textarea rows="3" maxlength="1000" data-fost-storytext="'+i+'">'+fostE(d.texte.story[i]||'')+'</textarea></label><button type="button" class="fost-btn fost-secondary" data-fost-storycopy="'+i+'">Storytext '+(i+1)+' kopieren</button>').join(''))+'<p class="fost-meta">Alternativtexte bearbeitest du an der jeweiligen Folie. Das Studio veröffentlicht keinen Beitrag.</p><button type="button" class="fost-btn fost-secondary" id="fostAlleTexte">Alle Texte als Datei</button></section></div><details class="fost-ablage"><summary>Serie ablegen</summary><p>Die Serie und ihre Fotos bleiben im Archiv erhalten.</p><button type="button" class="fost-btn fost-secondary" id="fostArchiv">Archivieren</button></details>';
  fostFormatBinden();fostDownloadPruefen();fostQ('#fostEinzelWahl').onchange=e=>{FOST.index=+e.target.value;};
  fostQ('#fostPaket').onclick=()=>fostExport(false);fostQ('#fostEinzel').onclick=()=>fostExport(true);
  const ig=fostQ('#fostInstagram');if(ig)ig.oninput=()=>{d.texte.instagram=ig.value;fostAendern(false);};const cp=fostQ('#fostCaption');if(cp)cp.onclick=()=>fostKopieren(d.texte.instagram);
  h.querySelectorAll('[data-fost-storytext]').forEach(e=>e.oninput=()=>{d.texte.story[+e.dataset.fostStorytext]=e.value;fostAendern(false);});h.querySelectorAll('[data-fost-storycopy]').forEach(e=>e.onclick=()=>fostKopieren(d.texte.story[+e.dataset.fostStorycopy]||''));
  fostQ('#fostAlleTexte').onclick=()=>fostArbeit(async k=>{const {core}=await fostWarten(fostModule(),k);await fostWarten(fostLaden(new Blob(['\ufeff'+core.texteExport(d,FOST.format)],{type:'text/plain;charset=utf-8'}),'bildtexte_'+FOST.format+'.txt',k),k);});
  fostQ('#fostBilderTeilen').onclick=async()=>{const k=fostKontext(),p=FOST.paket;try{const {core}=await fostWarten(fostModule(),k);if(!p || p.stand!==core.standHash(d)){fostMeldung('Bitte die geänderte Serie zuerst neu erstellen.');return;}await fostWarten(navigator.share({files:p.files}),k);}catch(e){if(fostGueltig(k) && e.name!=='AbortError' && e.name!=='VstVeraltet')fostMeldung('Das Teilen-Menü konnte die Bilder nicht übernehmen. Bitte das ZIP oder einzelne JPGs verwenden.');}};
  fostQ('#fostArchiv').onclick=()=>fostArbeit(async k=>{if(!await fostWarten(fostSpeichern(),k))return;const r=await fostWarten(fostRpc('fotoserie_archivieren',{p_id:FOST.id,p_version:FOST.version,p_an:true}),k);if(r.konflikt){FOST.konflikt=r;fostKonfliktZeigen();return;}FOST.epoche++;fostEigenerStand(k);FOST.d=null;FOST.id=null;fostRessourcenFrei();await fostWarten(fostListe(),k);fostMeldung('Serie archiviert.');});
}
async function fostDownloadPruefen(){
  const k=fostKontext(),d=FOST.d,format=FOST.format;
  try{const {core}=await fostWarten(fostModule(),k);if(d!==FOST.d || format!==FOST.format)return;const p=core.pruefen(d,format),h=fostQ('#fostPruefung');
    if(h)h.innerHTML=(p.fehler.length?'<div class="fost-warn"><b>Vor dem Export ergänzen</b><ul>'+p.fehler.map(t=>'<li>'+fostE(t)+'</li>').join('')+'</ul></div>':'')+(p.hinweise.length?'<details><summary>'+p.hinweise.length+' Hinweise zur Prüfung</summary><ul>'+p.hinweise.map(t=>'<li>'+fostE(t)+'</li>').join('')+'</ul></details>':'');
  }catch(e){if(fostGueltig(k) && e.name!=='VstVeraltet')fostMeldung(fostFehler(e));}
}
async function fostExport(einzeln){await fostArbeit(async k=>{
  const {core,render,ex}=await fostWarten(fostModule(),k),format=FOST.format;
  if(!fostQ('#fostGeprueft').checked)throw Error('Bitte die Fotos, Ausschnitte und Texte prüfen und den Haken setzen.');
  const p=core.pruefen(FOST.d,format);if(p.fehler.length)throw Error(p.fehler.join(' '));if(!await fostWarten(fostSpeichern(),k))return;
  await fostWarten(fostZeichenfolge,k);await fostWarten(sgFonts(),k);const stand=core.standHash(FOST.d);
  if(!FOST.frei || FOST.frei.stand!==stand){const r=await fostWarten(fostRpc('fotoserie_freigeben',{p_id:FOST.id,p_version:FOST.version,p_stand:stand,p_an:true}),k);if(r.konflikt){FOST.konflikt=r;fostKonfliktZeigen();return;}FOST.version=r.version;FOST.frei=r.frei;}
  const wappen=await fostWarten(fostWappen(),k),optionen={projekt:fostKlon(FOST.d),format,malen:render.malen,laden:id=>{fostPruefKontext(k);return fostWarten(fostBild(id),k);},wappen,canvasErstellen:()=>{fostPruefKontext(k);return document.createElement('canvas');}};
  if(einzeln){fostMeldung('JPG wird erstellt …');const f=await fostWarten(ex.bildErstellen({...optionen,index:FOST.index}),k),ok=await fostWarten(fostLaden(f.blob,f.name,k),k);fostMeldung(ok?'JPG bereitgestellt. Vor dem Veröffentlichen in Instagram prüfen.':'Download abgebrochen.');}
  else{const paket=await fostWarten(ex.paketErstellen({...optionen,zipErstellen:async()=>{await fostWarten(simpZip(),k);return new JSZip();},fortschritt:(i,n)=>{fostPruefKontext(k);fostMeldung('Serie wird erstellt: '+i+'/'+n);}}),k);
    const ok=await fostWarten(fostLaden(paket.blob,paket.name,k),k);if(!ok){fostMeldung('Download abgebrochen.');return;}
    const files=paket.dateien.map(f=>new File([f.blob],f.name,{type:'image/jpeg'}));FOST.paket={stand,files};const b=fostQ('#fostBilderTeilen');if(b && navigator.canShare){try{b.hidden=!navigator.canShare({files});}catch(e){b.hidden=true;}}
    fostMeldung(paket.dateien.length+' JPGs und Texte als ZIP bereitgestellt. Es wurde nichts veröffentlicht.');}
});}
async function fostLaden(blob,name,k=fostKontext()){
  fostPruefKontext(k);if(typeof SVD!=='undefined' && SVD.nativ)return fostNativeSichern(blob,name,k);
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true;
}
// Derselbe native Dateidialog, mit Kontoprüfung vor jedem Folgeschritt.
// Der Fallbackpfad bleibt auch während eines Anmeldewechsels an das ursprüngliche Konto gebunden.
async function fostNativeSichern(blob,name,k){
  fostPruefKontext(k);const nr=++SVD.nr,w=svdBlatt(svdName(name));FOST.nativeBlatt=w;name=svdName(name);
  const da=()=>{fostPruefKontext(k);if(nr!==SVD.nr || !document.body.contains(w)){const e=Error('Dateiausgabe abgebrochen.');e.name='VstDownloadAbbruch';throw e;}};
  const warten=async p=>{const r=await fostWarten(p,k);da();return r;};
  try{
    if(!blob?.size)throw Error('Die Datei ist leer. Bitte erneut erstellen.');const FS=svdPlug().Filesystem,SH=svdPlug().Share;
    if(FS?.writeFile && SH?.share){try{
      const b64=await warten(new Promise((ok,nein)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>nein(Error('Die Datei konnte nicht gelesen werden.'));r.readAsDataURL(blob);}));
      const r=await warten(FS.writeFile({path:'teilen/'+name,data:b64,directory:'CACHE',recursive:true}));
      if(r?.uri){try{await warten(SH.share({files:[r.uri],dialogTitle:'Sichern oder teilen'}));}catch(e){if(e.name==='VstVeraltet' || e.name==='VstDownloadAbbruch')throw e;if(/cancel|abgebrochen/i.test(String(e.message))){w.remove();return false;}throw e;}w.remove();return true;}
    }catch(e){if(e.name==='VstVeraltet' || e.name==='VstDownloadAbbruch')throw e;}}
    da();const pfad=k.uid+'/'+Date.now().toString(36)+'-'+name;
    const up=await warten(SVB.sb.storage.from('app-download').upload(pfad,blob,{contentType:blob.type||'application/octet-stream',upsert:false}));if(up.error)throw Error('Die Datei konnte nicht bereitgestellt werden. Bitte erneut versuchen.');
    const r=await warten(SVB.sb.storage.from('app-download').createSignedUrl(pfad,600,{download:name}));if(r.error || !r.data?.signedUrl)throw Error('Die Adresse zum Laden konnte nicht erstellt werden. Bitte erneut versuchen.');
    w.querySelector('#svdTitel').textContent='Deine Datei ist fertig';w.querySelector('#svdBar').hidden=true;w.querySelector('#svdName').textContent=name;w.querySelector('#svdText').textContent='Öffne die Datei im Browser deines Handys. Der Knopf gilt zehn Minuten. Die ZIP kannst du danach in der Dateien-App entpacken.';
    const a=w.querySelector('#svdLaden');a.href=r.data.signedUrl;a.hidden=false;a.onclick=e=>{try{da();}catch(_){e.preventDefault();w.remove();}};a.focus();return true;
  }catch(e){w.remove();if(e.name==='VstDownloadAbbruch')return false;throw e;}
  finally{if(FOST.nativeBlatt===w && !document.body.contains(w))FOST.nativeBlatt=null;}
}
async function fostKopieren(text){
  const k=fostKontext();if(!fostGueltig(k))return;if(!String(text).trim()){fostMeldung('Der Text ist noch leer. Bitte zuerst ergänzen.');return;}
  try{await fostWarten(navigator.clipboard.writeText(text),k);fostMeldung('Text kopiert.');}
  catch(e){if(!fostGueltig(k) || e.name==='VstVeraltet')return;const h=fostQ('#fostInhalt');if(!h)return;const t=document.createElement('textarea');t.className='fost-kopierfeld';t.value=text;t.setAttribute('aria-label','Text zum manuellen Kopieren');h.appendChild(t);t.focus();t.select();fostMeldung('Bitte den markierten Text über das Kopieren-Menü deines Geräts kopieren.');}
}

// Beide Studio-Eingänge bleiben erreichbar, auch unter studio.kaderwerk.pro.
function fostEingang(P){if(!P || !fostRecht() || P.querySelector('[data-fost-ein]'))return;const b=document.createElement('button');b.type='button';b.className='fost-eingang';b.dataset.fostEin='1';b.innerHTML='<span>Veranstaltungen</span><b>Fotos für Feed und Story</b><small>Eine Bildserie aus euren Veranstaltungsfotos gestalten</small>';b.onclick=()=>{ST.ansicht='fotoserie';fostStart(P,'studio');};(P.querySelector('.st-liste')||P).prepend(b);}
{const vorher=stListe;stListe=function(){const r=vorher.apply(this,arguments);fostEingang(stPanel());return r;};}
{const vorher=stStart;stStart=async function(){if(ST.ansicht==='fotoserie' && fostRecht())return fostStart(stPanel(),'studio');return vorher.apply(this,arguments);};}
{const vorher=tkSchalter;tkSchalter=function(P){const neu=P && !P.querySelector('.tk-modus'),r=vorher.apply(this,arguments),leiste=P && P.querySelector('.tk-modus');if(leiste && !leiste.querySelector('[data-tkm="fotoserie"]')){const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.tkm='fotoserie';b.textContent='Veranstaltungen';b.onclick=()=>tkModus('fotoserie');leiste.appendChild(b);}if(neu && typeof TKR!=='undefined' && TKR.modus==='fotoserie')tkModus('fotoserie');return r;};}
{const vorher=tkModus;tkModus=async function(m){if(m==='fotoserie'){if(!fostRecht())return;const P=pkPanel();if(!P)return;TKR.modus=m;P.querySelectorAll(':scope > :not(.tk-modus)').forEach(e=>e.remove());const h=document.createElement('div');P.appendChild(h);P.querySelectorAll('[data-tkm]').forEach(b=>{b.classList.toggle('on',b.dataset.tkm===m);b.setAttribute('aria-selected',String(b.dataset.tkm===m));});return fostStart(h,'plakat');}return vorher.apply(this,arguments);};}
window.addEventListener('beforeunload',e=>{if(FOST.dirty){fostEntwurfMerken();e.preventDefault();e.returnValue='';}});
window.addEventListener('pagehide',()=>{fostEntwurfMerken();});

// Ein Abmelden beendet auch laufende Bildaufträge. Alte Antworten bleiben bei ihrem Konto.
if(typeof SVB.signOut==='function'){const vorher=SVB.signOut;SVB.signOut=function(){fostSitzungWechseln('');return vorher.apply(this,arguments);};}
if(SVB.sb?.auth?.onAuthStateChange)SVB.sb.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT')fostSitzungWechseln('');else if(event==='SIGNED_IN'){const uid=session?.user?.id||'';if(uid!==FOST.uid)fostSitzungWechseln(uid);}});

(function(){var s=document.createElement('style');s.id='veranstaltungsstudio-css';s.textContent=".fost{--fost-bg:#1b2221;--fost-ink:#f1f5ef;--fost-muted:#bed0c4;--fost-line:rgba(193,225,209,.14);max-width:1320px;margin:0 auto;padding:24px 20px 110px;color:var(--fost-ink);font-family:SGB,Barlow,system-ui,sans-serif;font-size:16px;line-height:1.5;background:var(--fost-bg);border-radius:12px}\n.fost *, .fost-eingang{box-sizing:border-box}.fost [hidden]{display:none!important}.fost h2,.fost h3,.fost h4,.fost p{margin:0 0 12px}.fost h2{font-size:32px;line-height:1.15}.fost h3{font-size:22px}.fost h4{font-size:19px}.fost button,.fost input,.fost select,.fost textarea{font:inherit}.fost button,.fost select,.fost input,.fost textarea{max-width:100%}.fost button{cursor:pointer}.fost button:disabled,.fost input:disabled{opacity:.5;cursor:default}.fost :focus-visible,.fost-eingang:focus-visible{outline:3px solid #bbd9b4;outline-offset:3px}.fost-head,.fost-toolbar,.fost-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.fost-head{align-items:flex-start;margin-bottom:26px}.fost-head p{color:var(--fost-muted);max-width:700px}.fost-eyebrow{display:block;font-size:13px;font-weight:700;letter-spacing:.12em;color:#bbd9b4;margin-bottom:8px}.fost-btn,.fost-tab{border:1px solid #c7dfbb;border-radius:7px;min-height:44px;padding:10px 16px;background:#c7dfbb;color:#17241e;font-weight:700;font-size:15px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;line-height:1.3}.fost-secondary{background:#34453e;color:#f1f5ef;border-color:rgba(193,225,209,.2)}.fost-tab{background:transparent;color:#f1f5ef;border-color:transparent}.fost-tab.on{background:#c7dfbb;color:#17241e}.fost-toolbar{border-bottom:1px solid var(--fost-line);padding-bottom:12px}.fost-toolbar nav,.fost-formate{display:flex;flex-wrap:wrap;gap:4px}.fost-status{min-height:30px;font-size:14px;color:#bed0c4;padding:10px 0;overflow-wrap:anywhere}.fost-intro{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:28px;background:#26312e;color:#f1f5ef;border-left:5px solid #ff8731;border-radius:8px}.fost-intro>div{max-width:650px}.fost-intro h3{font-size:28px}.fost-intro .fost-btn{background:#c7dfbb;color:#17241e;border:0}.fost-intro .fost-secondary{background:#34453e}.fost-intro .fost-meta{color:#bed0c4}.fost-projekte{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}.fost-projekt{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;padding:22px;background:#26312e;border:1px solid var(--fost-line);border-radius:8px;color:#f1f5ef;min-height:140px;overflow-wrap:anywhere}.fost-projekt span,.fost-projekt small{font-size:14px;color:#bed0c4}.fost-projekt b{font-size:19px}.fost-projekte details{grid-column:1/-1}.fost-fakten,.fost-vorschlag{padding:22px;background:#26312e;border:1px solid var(--fost-line);border-radius:8px;margin:0 0 24px}.fost-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.fost-feld{display:flex;flex-direction:column;gap:5px;margin:0 0 14px;min-width:0}.fost-feld>span{font-size:14px;font-weight:700}.fost-feld input:not([type=range]),.fost-feld select,.fost-feld textarea{border:1px solid rgba(193,225,209,.24);color:#f1f5ef;background:#2e3b37;color-scheme:dark;border-radius:5px;min-height:44px;padding:9px 11px;width:100%;font-size:16px;line-height:1.4}.fost-feld textarea{resize:vertical;min-height:90px}.fost-feld input[type=range]{min-height:44px;width:100%;accent-color:#bbd9b4}.fost-feld output{float:right;font-weight:400}.fost-fotobereich{margin-bottom:24px}.fost-meta,.fost-fotobereich p,.fost-vorschlag p{font-size:14px;color:var(--fost-muted)}.fost-upload{position:relative;overflow:hidden;cursor:pointer;flex-shrink:0}.fost-upload input{position:absolute;width:1px;height:1px;opacity:0;left:4px;bottom:4px}.fost-upload:focus-within{outline:3px solid #bbd9b4;outline-offset:3px}.fost-galerie{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}.fost-foto{min-width:0;border:1px solid var(--fost-line);border-radius:7px;background:#26312e;overflow:hidden;padding:10px}.fost-foto.aus{border-style:dashed}.fost-foto b{display:block;font-size:14px;overflow-wrap:anywhere;margin:8px 0}.fost-foto>label:not(.fost-feld){display:flex;gap:8px;align-items:center;min-height:44px;font-size:14px}.fost-foto input[type=checkbox],.fost-check input{width:21px;height:21px;flex-shrink:0;accent-color:#bbd9b4}.fost-foto small{font-size:13px;color:var(--fost-muted)}.fost-thumb{display:flex;align-items:center;justify-content:center;aspect-ratio:4/3;overflow:hidden;background:#2e3b37;color:#bed0c4;font-size:13px}.fost-thumb img{width:100%;height:100%;object-fit:contain}.fost-leer{grid-column:1/-1;padding:32px;border:1px dashed #8591a2;border-radius:7px}.fost-vorschlag .fost-row{align-items:flex-end;justify-content:flex-start}.fost-vorschlag .fost-feld{width:110px;margin-bottom:0}.fost-vorschlag .fost-meta{margin-top:14px}.fost-warn{padding:14px;border:1px solid #ad5718;background:rgba(255,135,49,.12);color:#ffb57d;border-radius:6px;font-size:14px;margin:12px 0;overflow-wrap:anywhere}.fost-warn .fost-row{justify-content:flex-start}.fost-formate{margin:12px 0 20px}.fost-film{display:flex;gap:9px;overflow-x:auto;padding:5px 4px 14px;scroll-snap-type:x proximity}.fost-mini{flex:0 0 95px;display:flex;flex-direction:column;align-items:stretch;min-height:100px;padding:4px;border:2px solid transparent;border-radius:6px;background:#2e3b37;color:#f1f5ef;scroll-snap-align:center}.fost-mini.on{border-color:#bbd9b4;background:#34453e}.fost-mini b{padding:4px}.fost-mini .fost-thumb{height:68px;aspect-ratio:auto}.fost-reihenfolge{justify-content:flex-start;margin:0 0 20px}.fost-editor{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,360px);gap:28px;align-items:start}.fost-preview{position:sticky;top:16px;min-width:0;text-align:center}.fost-preview canvas{display:block;width:100%;height:auto;max-width:540px;max-height:calc(100vh - 160px);object-fit:contain;margin:0 auto;background:#2e3b37}.fost-preview>p{font-size:14px;margin-top:10px;text-align:left}.fost-regler{min-width:0}.fost-regler>b{display:block;margin-bottom:14px}.fost-crop{border:1px solid var(--fost-line);border-radius:7px;padding:14px;margin:0 0 18px;min-width:0}.fost-crop legend{font-size:14px;font-weight:700;padding:0 5px}.fost-check{display:flex;align-items:center;gap:10px;min-height:44px;margin:8px 0 16px;font-size:14px;text-align:left}.fost-download{display:grid;grid-template-columns:1fr 1fr;gap:28px}.fost-download>section{min-width:0}.fost-download .fost-row{justify-content:flex-start;margin-bottom:18px}.fost details summary{min-height:44px;padding:12px 0;font-size:14px;cursor:pointer;font-weight:700}.fost details p{font-size:14px}.fost li{margin:5px 0;font-size:14px}.fost-hilfe{border-top:1px solid var(--fost-line);margin-top:12px}.fost-ablage{border-top:1px solid var(--fost-line);margin-top:28px}.fost-kopierfeld{width:100%;min-height:180px;padding:12px;margin:18px 0;color:#f1f5ef;background:#2e3b37}.fost-eingang{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left;padding:22px;border:1px solid rgba(193,225,209,.14);border-left:5px solid #ff8731;border-radius:8px;background:#26312e;color:#f1f5ef;margin:0 0 20px;cursor:pointer;font:inherit;min-height:100px}.fost-eingang span{font-size:13px;color:#b7cae9;letter-spacing:.06em}.fost-eingang b{font-size:22px}.fost-eingang small{font-size:14px;color:#bed0c4}\n@media(max-width:720px){.fost{padding:18px 14px 120px;border-radius:0}.fost-head h2{font-size:28px}.fost-head{margin-bottom:16px}.fost-head>button{font-size:14px}.fost-toolbar{align-items:stretch}.fost-toolbar nav{width:100%}.fost-toolbar nav .fost-tab{flex:1;font-size:14px;padding:10px 6px}.fost-intro{padding:22px}.fost-intro h3{font-size:25px}.fost-grid{grid-template-columns:1fr}.fost-fakten,.fost-vorschlag{padding:16px}.fost-galerie{grid-template-columns:1fr 1fr;gap:10px}.fost-foto{padding:8px}.fost-foto b{font-size:13px}.fost-foto>label:not(.fost-feld){font-size:13px}.fost-foto .fost-feld select{font-size:14px}.fost-editor,.fost-download{grid-template-columns:1fr;gap:22px}.fost-preview{position:static}.fost-preview canvas{max-height:none;max-width:430px}.fost-reihenfolge .fost-btn{flex:1;min-width:138px;font-size:14px}.fost-film{margin-right:-4px}.fost-vorschlag .fost-row .fost-btn{width:100%}.fost-download>.fost-row{width:100%}.fost-projekte{grid-template-columns:1fr}.fost-row{gap:10px}.fost-fotobereich>.fost-row{align-items:flex-start}.fost-upload{width:100%}}\n@media(prefers-reduced-motion:reduce){.fost *{scroll-behavior:auto!important}}\n";document.head.appendChild(s);})();
/* ================= INIT ================= */
renderWeights();
initLineupSeed();
renderAll();
try{tkInit();}catch(e){}
try{appInit();}catch(e){}
try{svInit();}catch(e){console.error('svInit',e);}
// Die App bleibt in Anthrazit. Ältere Offline-Hüllen können noch den Systemmodus setzen.
document.documentElement.dataset.theme='dunkel';
document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#141819');


/* =====================================================================
   Sportzentrale Beta 0.74 · Ruhige Texte
   - Überschriften, Reiter und Knöpfe ohne vorangestelltes Emoji (Symbole bleiben, wo sie Bedeutung tragen: ★, ✓, ♥, Status-Pillen)
   - Keine Gedankenstriche in sichtbarem Text: Bereiche „16–19“ werden „16 bis 19“, leere Werte „–“ werden „·“,
     ein Strich mit Leerzeichen geht durch svPolish (wie bei svEsc)
   Läuft nach jedem Rendern (MutationObserver), nie in Eingabefeldern, Editoren oder Plakat-Vorschauen.
   ===================================================================== */
const SV68_EMO=/^\s*(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)(?:️|‍(?:\p{Extended_Pictographic})️?|\p{Emoji_Modifier})*\s*/u;
const SV68_ZIEL='h1,h2,h3,h4,summary,.gh,.ht-h,.btn,.tb-title,.hub-in button,.sgrid button,.chips4 button,.seg4 button,.trh';
const SV68_AUS='[contenteditable],input,textarea,select,pre,code,.st-canvas,.st-ed,.pk-buehne,.pk-karte,#panel-studio .st-m,.sv68-roh';
function sv68Aus(el){ try{ return !!(el&&el.closest&&el.closest(SV68_AUS)); }catch(e){ return false; } }
// Erstes Textstück eines Elements ohne führendes Emoji
function sv68Emoji(el){
  if(sv68Aus(el))return;
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP});
  const t=w.nextNode(); if(!t)return;
  const v=t.nodeValue, m=v.match(SV68_EMO); if(!m)return;
  const rest=v.slice(m[0].length); if(!rest.trim()&&!el.querySelector('svg'))return;   // reines Emoji-Symbol ohne Text (z. B. Knopf „🎂“) bleibt, sonst wäre es leer
  t.nodeValue=(v.match(/^\s*/)[0])+rest;
}
// Striche in Textknoten
function sv68Strich(n){
  const v=n.nodeValue; if(v.indexOf('–')<0&&v.indexOf('—')<0)return;
  const p=n.parentNode; if(!p||sv68Aus(p))return;
  let x=v;
  if(/^\s*[–—]\s*$/.test(x))x=x.replace(/[–—]/,'·');
  x=x.replace(/(\d)\s?[–—]\s?(\d)/g,'$1 bis $2');
  if(x.indexOf(' – ')>=0||x.indexOf(' — ')>=0){ try{ x=svPolish(x); }catch(e){} }
  x=x.replace(/^[–—]\s/,'').replace(/\s[–—]$/,'');
  if(x!==v)n.nodeValue=x;
}
function sv68Lauf(root){
  if(!root||root.nodeType!==1)return;
  try{ if(root.matches&&root.matches(SV68_ZIEL))sv68Emoji(root); root.querySelectorAll(SV68_ZIEL).forEach(sv68Emoji); }catch(e){}
  try{ const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>(n.nodeValue.indexOf('–')>=0||n.nodeValue.indexOf('—')>=0)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP});
    const L=[]; let n; while((n=w.nextNode()))L.push(n); L.forEach(sv68Strich); }catch(e){}
}
{ let offen=new Set(), plan=0;
  const los=()=>{ plan=0; const L=[...offen]; offen.clear(); L.forEach(el=>{ if(el.isConnected)sv68Lauf(el); }); };
  const mo=new MutationObserver(ms=>{ ms.forEach(m=>{ if(m.type==='characterData'){ const p=m.target.parentNode; if(p)offen.add(p); return; }
      m.addedNodes.forEach(x=>{ if(x.nodeType===1)offen.add(x); else if(x.nodeType===3&&x.parentNode)offen.add(x.parentNode); }); });
    if(offen.size&&!plan)plan=requestAnimationFrame(los); });
  const start=()=>{ try{ sv68Lauf(document.body); mo.observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(e){ console.warn('Ruhige Texte',e); } };
  if(document.body)start(); else document.addEventListener('DOMContentLoaded',start);
}

/* ---------- Offline-Hinweis: sichtbar sagen, dass gerade der gespeicherte Stand zu sehen ist ---------- */
function sv68Netz(){
  let b=document.getElementById('sv68off');
  if(navigator.onLine!==false){ if(b){ b.classList.remove('an'); setTimeout(()=>{ if(navigator.onLine!==false&&b.isConnected)b.remove(); },300); } return; }
  if(!b){ b=document.createElement('div'); b.id='sv68off'; b.setAttribute('role','status'); document.body.appendChild(b); }
  let wann=''; try{ const t=localStorage.getItem('sv68_online'); if(t){ const d=new Date(+t); wann=' von '+String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'., '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+' Uhr'; } }catch(e){}
  b.innerHTML=`<b>Keine Verbindung.</b> <span>Du siehst den gespeicherten Stand${wann}. Änderungen gehen erst wieder, wenn du online bist.</span>`;
  requestAnimationFrame(()=>b.classList.add('an'));
}
function sv68Merk(){ if(navigator.onLine!==false){ try{ localStorage.setItem('sv68_online',String(Date.now())); }catch(e){} } }
addEventListener('offline',sv68Netz); addEventListener('online',()=>{ sv68Merk(); sv68Netz(); });
setInterval(sv68Merk,60000); sv68Merk(); setTimeout(sv68Netz,0);

(function(){ try{ const s=document.createElement('style'); s.id='svm74css'; s.textContent="/* Beta 0.74 · Ruhige Oberfläche. Liegt als letzte Schicht über design.css und ersetzt den Verlaufs-Look aus 0.39.\n   Prinzip: flache Flächen, eine Kante, eine Akzentfarbe. Kein Verlauf auf Text und Knöpfen, kein Leuchten, keine Deko hinter dem Inhalt.\n   Dunkle Regeln stehen unter html:not([data-theme=\"hell\"]), helle unter html[data-theme=\"hell\"] body (wie in svm53.css),\n   damit hellcss.py sie nicht übersetzt und svhell.css sie nicht überschreibt. */\n:root{\n  --grad-brand:var(--brand);\n  --grad-brand-soft:var(--brandSoft);\n  --grad-gold:var(--gold);\n  --grad-surface:var(--surface);\n  --grad-surface-2:var(--surface2);\n  --kante:transparent;\n  --glow:transparent; --glow-2:none;\n  --r-xl:16px; --r-lg:14px; --r-md:11px; --r-sm:9px;\n}\n/* Hintergrund: eine Farbe */\nhtml:not([data-theme=\"hell\"]) body,html:not([data-theme=\"hell\"]) body:not(#_){background:var(--bg)!important;background-image:none!important;}\nhtml[data-theme=\"hell\"] body,html[data-theme=\"hell\"] body:not(#_){background:var(--bg)!important;background-image:none!important;}\n#svWelt{display:none!important;}\n.hello h2::after{display:none!important;}\n\n/* Karten: flach, eine Kante, kaum Schatten, kein Glas */\nhtml:not([data-theme=\"hell\"]) .card,html:not([data-theme=\"hell\"]) .chartcard,html:not([data-theme=\"hell\"]) .pbcard,html:not([data-theme=\"hell\"]) .fcard,html:not([data-theme=\"hell\"]) .tile{\n  background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:0 1px 2px rgba(0,0,0,.25)!important;}\nhtml[data-theme=\"hell\"] body .card,html[data-theme=\"hell\"] body .chartcard,html[data-theme=\"hell\"] body .pbcard,html[data-theme=\"hell\"] body .fcard,html[data-theme=\"hell\"] body .tile{\n  background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:0 1px 2px rgba(60,45,20,.06)!important;}\n.card,.chartcard,.pbcard{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}\n.card::before,.chartcard::before,.pbcard::before,.sheet::before{display:none!important;}\n.card{border-radius:16px!important;}\n@media (max-width:760px){ .card{border-radius:14px!important;} }\nhtml:not([data-theme=\"hell\"]) .card.svcock{background:var(--surface2)!important;border-color:var(--line)!important;box-shadow:none!important;}\nhtml[data-theme=\"hell\"] body .card.svcock{background:var(--surface2)!important;border-color:var(--line)!important;box-shadow:none!important;}\n.card.svcock .svc-h h3{background:none!important;-webkit-background-clip:unset!important;background-clip:unset!important;color:var(--ink)!important;}\n.svc-a{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;}\n.svc-a svg{width:22px!important;height:22px!important;padding:0!important;border-radius:0!important;background:none!important;color:var(--brand2)!important;box-shadow:none!important;}\nhtml[data-theme=\"hell\"] body .svc-a svg{color:var(--brand)!important;}\n\n/* Text: kein Verlauf, keine durchsichtige Schrift */\n.hello h2 span,html:not([data-theme=\"hell\"]) .hello h2 span,html[data-theme=\"hell\"] body .hello h2 span,\n.kpi,.stat,.tile b,.spt-kopf h2 span,.g-copy h1 span{\n  background:none!important;-webkit-background-clip:unset!important;background-clip:unset!important;color:var(--ink)!important;-webkit-text-fill-color:currentColor;}\n.hello h2 span{color:var(--brand2)!important;}\nhtml[data-theme=\"hell\"] body .hello h2 span{color:var(--brand)!important;}\n\n/* Rollen-Chip und Avatar: eine Farbe */\n.rolechip.r-admin,.rolechip.r-vorstand,.rolechip.r-trainer,.rolechip.r-planer{background:var(--brandSoft)!important;border-color:var(--line)!important;box-shadow:none!important;}\n.uav,.uav.r-admin{background:var(--brand)!important;color:#fff!important;box-shadow:none!important;border:0!important;}\n\n/* Kopfleiste: deckend, Haarlinie unten */\nhtml:not([data-theme=\"hell\"]) .topbar{background:var(--bg)!important;border-bottom:1px solid var(--line)!important;}\nhtml[data-theme=\"hell\"] body .topbar{background:var(--bg)!important;border-bottom:1px solid var(--line)!important;}\n.topbar{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}\n.topbar::after{display:none!important;}\n.tb-icon{width:44px!important;height:44px!important;border-radius:12px!important;}\n.tb-me{min-width:44px;min-height:44px;display:none;place-items:center;}\n@media (max-width:760px){ .tb-me{display:grid;} }\n.tb-crest{filter:none!important;}\n\n/* Knöpfe: Vereinsblau, flach. Dunkler als bisher, damit weiße Schrift 4,5:1 erreicht */\nhtml:not([data-theme=\"hell\"]){--brand:#2a5fe6;}\n.btn{background:var(--brand)!important;border:1px solid transparent!important;box-shadow:none!important;color:#fff!important;}\n.btn:hover{filter:brightness(1.08);}\nhtml:not([data-theme=\"hell\"]) .btn.ghost{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink)!important;}\nhtml[data-theme=\"hell\"] body .btn.ghost{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink)!important;}\n.btn.ghost:hover{border-color:var(--brand2)!important;filter:none;}\n.btn.sm{min-height:36px!important;}\n.rm-ic,.rm-ic.co{background:var(--brandSoft)!important;color:var(--brand2)!important;border:1px solid var(--line)!important;box-shadow:none!important;}\nhtml[data-theme=\"hell\"] body .rm-ic,html[data-theme=\"hell\"] body .rm-ic.co{color:var(--brand)!important;}\n\n/* Untere Leiste: angedockt, deckend, Haarlinie oben, Mindesthöhe 48 je Reiter. body:not(#_) schlägt die älteren Schichten (svm53) */\n@media (max-width:760px){\n  html body:not(#_) .tabbar{left:0!important;right:0!important;bottom:0!important;border-radius:0!important;padding:6px 4px calc(6px + env(safe-area-inset-bottom))!important;\n    border:0!important;border-top:1px solid var(--line)!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--surface)!important;}\n  html body:not(#_) .tabbar .ti,html body:not(#_) .tabbar .tmore{border-radius:10px!important;min-height:48px;padding:6px 2px 4px!important;font-size:11px!important;background:none!important;box-shadow:none!important;}\n  html body:not(#_) .tabbar .ti.active{color:var(--brand2)!important;}\n  html[data-theme=\"hell\"] body:not(#_) .tabbar .ti.active{color:var(--brand)!important;}\n  html body:not(#_) .tabbar .ti.active svg{color:currentColor!important;}\n  html body:not(#_) .tabbar .ti.active::after{display:none!important;}\n  html body:not(#_) main{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important;}\n}\n\n/* Listen und Leisten: flach */\nhtml:not([data-theme=\"hell\"]) .kal-it,html:not([data-theme=\"hell\"]) .og-p,html:not([data-theme=\"hell\"]) .og-karte,html:not([data-theme=\"hell\"]) .row{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;}\nhtml[data-theme=\"hell\"] body .kal-it,html[data-theme=\"hell\"] body .og-p,html[data-theme=\"hell\"] body .og-karte,html[data-theme=\"hell\"] body .row{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;}\n.kal-bar{background:var(--c,var(--brand2))!important;box-shadow:none!important;}\n.card h3.trh::before,.kal-hh h3::before{background:var(--brand2)!important;}\n.svc-ins .note{background:var(--surface2)!important;border:1px solid var(--line)!important;}\n.online .lbl,.gsearch input,.fbar,.og-filter{background:var(--surface2)!important;border:1px solid var(--line)!important;box-shadow:none!important;}\n.og-filter button.on,.fbar .on{background:var(--brand)!important;color:#fff!important;box-shadow:none!important;}\n.og-ring .fg{stroke:var(--brand2);}\n\n/* Blätter und Dialoge: flach */\nhtml:not([data-theme=\"hell\"]) .sheet{background:var(--surface)!important;border-top:1px solid var(--line)!important;box-shadow:0 -8px 30px rgba(0,0,0,.4)!important;border-radius:18px 18px 0 0!important;}\nhtml[data-theme=\"hell\"] body .sheet{background:var(--surface)!important;border-top:1px solid var(--line)!important;box-shadow:0 -8px 30px rgba(60,45,20,.12)!important;border-radius:18px 18px 0 0!important;}\n.sheet h4::before{display:none!important;}\n.sheet h4{margin:12px 4px 6px!important;font-size:11.5px!important;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)!important;}\n.sgrid button{border-radius:12px!important;}\n.w5-gruss{display:none!important;}\n\n\n/* Keine Leuchtschatten mehr, egal wo */\n.g-orb,.g-art::before,.g-art::after{display:none!important;}\n.spt-mic,.spt-av,.spt-home-mic,.spt-iv-mic{background:var(--brand)!important;box-shadow:none!important;border:0!important;}\n\n/* Erklärkästen: flach, eine Zeile wenn zu */\n.info50{background:var(--surface2)!important;border:1px solid var(--line)!important;border-radius:12px!important;}\n.info50-h{color:var(--ink2)!important;}\n\n/* Suche am Handy: eigener, deckender Bildschirm statt durchsichtiger Ebene über der Seite */\n@media (max-width:760px){\n  .gsearch.mopen{position:fixed!important;inset:0!important;width:auto!important;z-index:80!important;display:flex!important;flex-direction:column;\n    padding:calc(12px + env(safe-area-inset-top)) 14px calc(12px + env(safe-area-inset-bottom));background:var(--bg)!important;}\n  .gsearch.mopen::before{display:none!important;}\n  .gsearch.mopen>svg{left:28px!important;top:calc(12px + env(safe-area-inset-top) + 25px)!important;}\n  .gsearch.mopen input{background:var(--surface2)!important;box-shadow:none!important;min-height:50px;padding-left:42px!important;}\n  .gsearch.mopen .gres{display:block!important;position:static!important;flex:1;max-height:none!important;margin-top:10px;padding:0!important;\n    background:transparent!important;border:0!important;box-shadow:none!important;overflow:auto;}\n  .gsearch.mopen .gres>*{min-width:0;}\n}\n.su-ber .su-ber-ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--brandSoft);color:var(--brand2);flex:none;}\n.su-ber .su-ber-ic svg{width:18px;height:18px;}\n\n/* „Nur du bist gerade online“: Anwesenheit nur zeigen, wenn wirklich jemand da ist (svm41.js setzt .allein) */\n.online.allein,.online-chip.allein{display:none!important;}\n\n/* Kopfzeile am Handy: drei Knöpfe rechts, der Titel darf kleiner werden statt abgeschnitten */\n@media (max-width:760px){\n  #pgTitle{font-size:clamp(17px,5.2vw,21px)!important;letter-spacing:-.02em;}\n  /* Wie bei Apple: am Handy Titel statt Wappen in der Kopfzeile, damit „Mannschaftskasse“ oder „Spieltagsstudio“ ganz passt */\n  html body:not(#_) .topbar .tb-crest{display:none!important;}\n  html body:not(#_) .topbar{gap:8px!important;}\n  body:has(.gsearch.mopen) .tabbar{display:none!important;}\n}\n\n/* Offline-Hinweis oben, deckend, ruhig */\n#sv68off{position:fixed;left:0;right:0;top:0;z-index:90;padding:calc(8px + env(safe-area-inset-top)) 16px 8px;background:#3a2a06;color:#fde68a;font-size:13.5px;line-height:1.4;\n  transform:translateY(-100%);transition:transform .25s var(--ease);border-bottom:1px solid rgba(251,191,36,.3);}\n#sv68off.an{transform:none;}\nhtml[data-theme=\"hell\"] body #sv68off{background:#fff4d6;color:#6b4a00;border-bottom-color:rgba(201,138,4,.35);}\n\n/* Knöpfe auch im hellen Modus flach (svhell.css setzt dort einen Verlauf) */\nhtml body:not(#_) .btn:not(.ghost){background:var(--brand)!important;background-image:none!important;box-shadow:none!important;}\nhtml body:not(#_) .trfab{display:none!important;}\n\n/* Kontrast (4,5:1): Stellen, die der Test im hellen und dunklen Modus findet */\n.tk-modus button.on{background:var(--brand)!important;color:#fff!important;box-shadow:none!important;}\nhtml[data-theme=\"hell\"] body .ht-tx small.ht-heute,html[data-theme=\"hell\"] body .mn-views .mn-add{color:#9a4508!important;}\nhtml[data-theme=\"hell\"] body .kal-tag{color:color-mix(in srgb,var(--c) 40%,#1b2235)!important;}\nhtml[data-theme=\"hell\"] body .rolechip{color:#1f45b5!important;}\n.kbhome small{color:var(--ink2)!important;}\n.kbhome.kbinv{background:var(--surface2)!important;border-color:var(--line)!important;box-shadow:none!important;}\n/* Hell: Status-Knöpfe in der Firmenakte behalten ihre Vereinsfarben (die automatische Übersetzung machte sie weiß auf weiß) */\nhtml[data-theme=\"hell\"] body .spo-akte .spo-stbar button.on{background:#1d2760!important;color:#fff!important;}\nhtml[data-theme=\"hell\"] body .spo-akte .spo-stbar button.on.s-partner{background:#e8741f!important;color:#1c1c22!important;}\n\n/* Tipp-Ziele am Touchscreen mindestens 44 x 44 (Apple) */\n@media (pointer:coarse){ .iconbtn{min-width:44px!important;min-height:44px!important;} }\n/* Kontrast hell und dunkel: Akzent als Schrift dunkler, aktive Umschalter mit Vereinsblau statt Hellblau */\nhtml[data-theme=\"hell\"] body{--accent:#a34a0c;--orange:#a34a0c;}\n.hub-in .mn31-sw button.act,.hf-filter button.on{background:var(--brand)!important;border-color:var(--brand)!important;color:#fff!important;}\n.hf-filter button.on i{color:#fff!important;}\nhtml[data-theme=\"hell\"] body .svt-chips button.on{background:var(--brand)!important;color:#fff!important;border-color:var(--brand)!important;}\nhtml[data-theme=\"hell\"] body .pbcard .what{color:var(--accent)!important;}\n.hf-filter button:not(.on) i{color:var(--ink2)!important;}\nhtml[data-theme=\"hell\"] .imp-okt{color:#15803d}\n\n/* 0.99.77 · Zahl an einem Reiter der unteren Leiste (z. B. Hinweise der Mannschaft).\n   Sportliche Leitung, 17.11.2026: „Leiste unten rutscht oft ins Bild.“ Die Zahl hatte in der Leiste keinen eigenen Stil und stand\n   als dritte Zeile unter dem Namen des Reiters. Sobald es etwas zu zählen gab, wurde die ganze Leiste höher und schob sich ins Bild.\n   Jetzt sitzt sie als Marke an der Ecke des Symbols und nimmt keinen Platz ein. */\n.tabbar .ti,.tabbar .tmore{position:relative;}\n.tabbar .ti .cnt,.tabbar .tmore .cnt{position:absolute;top:3px;left:calc(50% + 5px);min-width:17px;height:17px;padding:0 5px;border-radius:99px;box-sizing:border-box;\n  background:var(--cnt-rot,#e5484d);color:var(--cnt-hell,#fff);font:800 10px/17px var(--font,system-ui);letter-spacing:0;text-align:center;white-space:nowrap;pointer-events:none;}\n"; document.head.appendChild(s); }catch(e){} })();
