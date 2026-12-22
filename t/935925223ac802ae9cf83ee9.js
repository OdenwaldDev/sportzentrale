    if(releaseLock)return;
    await new Promise((ok,no)=>navigator.locks.request('p696-recording-'+user,{ifAvailable:true},async held=>{
      if(!held){no(new Error('Der Lauf ist bereits in einem anderen Fenster geöffnet.'));return;}
      await new Promise(finish=>{releaseLock=finish;ok();});
    }).catch(no));
  }
  function unlock(){releaseLock?.();releaseLock=null;}
  // 0.99.290: Im Browser stoppt GPS, sobald das Handy sperrt. Während eines Laufs bleibt das Display darum an (Screen Wake Lock).
  let wake=null;
  async function wakeOn(){try{if(!active||wake||document.hidden||!navigator.wakeLock?.request)return;wake=await navigator.wakeLock.request('screen');wake.addEventListener?.('release',()=>{wake=null;});if(!active)wakeOff();}catch(_){wake=null;}}
  function wakeOff(){const w=wake;wake=null;try{w?.release?.();}catch(_){}}
  async function cleanup(){
    generation++;active=false;wakeOff();clearTimeout(fixTimeout);clearTimeout(limitTimer);clearInterval(stillTimer);rewatch=null;const stop=stopWatch,ending=run;stopWatch=null;
    try{
      const rest=stop&&await stop();
      if(ending&&run===ending&&ending.owner===owner())for(const loc of rest?.points||[]){
        if(!loc.simulated)record(E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,ending.part),true);
      }
    }finally{notify();}
  }
  async function pause(reason='Lauf pausiert.'){
    const paused=run;
    if(!paused)return;
    if(pausing)return pausing;
    pausing=(async()=>{
      await cleanup();if(run!==paused)return;
      paused.phase='paused';paused.part++;signal=reason;await save();notify();
    })().finally(()=>{pausing=null;});
    return pausing;
  }
  async function logout(uid){
    if(!uid)return;
    session++;
    for(const key of memberships.keys())if(key.startsWith(uid+'/'))memberships.delete(key);
    const previous=run;
    if(previous?.owner!==uid)return;
    try{await pause('Abgemeldet. Dein Lauf ist pausiert.');}
    finally{if(run===previous){run=null;signal='';unlock();notify();}}
  }
  async function recover(c){
    const uid=owner(),epoch=session;
    const valid=()=>uid&&owner()===uid&&epoch===session;
    if(!uid)return null;
    if(run?.owner===uid)return run;
    if(run){
      const previous=run;
      await cleanup();
      if(!valid()||run!==previous)return null;
      run=null;signal='';unlock();
    }
    const local=(await E.list(uid)).find(x=>x.owner===uid&&['recording','paused'].includes(x.phase));
    if(!local||!valid()||run)return null;
    await lock(uid);
    if(!valid()||run){if(!run)unlock();return null;}
    run=local;run.part++;run.phase='paused';signal='Dein Lauf wurde auf diesem Gerät wiederhergestellt.';
    await save();return valid()&&run===local?local:null;
  }
  // Compare instants across offsets without losing PostgreSQL microseconds.
  function joinedAt(value){
    const iso=typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.(\d{1,6}))?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
    if(!iso)return null;
    const ms=Date.parse(value);
    return Number.isFinite(ms)?ms+':'+(iso[1]||'').padEnd(6,'0').slice(3):null;
  }
  function sameJoin(a,b){
    const key=joinedAt(a);
    return key!==null&&key===joinedAt(b);
  }
  function belongs(row,membership){
    if(!membership)return false;
    if(row.membership)return sameJoin(row.membership,membership);
    // Previously saved recordings only belong to this participation if they began after joining.
    return Date.parse(row.data.beginn)>=Date.parse(membership);
  }
  function participation(id,stand){
    // SQL returns {} for an inaccessible challenge. A broken response is not a withdrawal.
    if(stand&&typeof stand==='object'&&!Array.isArray(stand)){
      if(!Object.keys(stand).length)return null;
      if(stand.id===id&&typeof stand.darf==='boolean'&&typeof stand.teilnahme==='boolean'){
        if(!stand.darf||!stand.teilnahme)return null;
        if(joinedAt(stand.mitglied_seit)!==null)return stand.mitglied_seit;
      }
    }
    throw new Error('Teilnahme konnte noch nicht abgeglichen werden. Dein Lauf bleibt auf dem Gerät.');
  }
  async function reconcile(uid,c,membership){
    if(uid!==owner()||!c)return;
    const key=membershipKey(uid,c);
    memberships.set(key,membership);
    if(run?.owner===uid&&run.c===c&&!belongs(run,membership)){
      const abandoned=run;run=null;
      await cleanup();await writing.catch(()=>{});await E.remove(abandoned.key);unlock();notify();
    }
    for(const row of await E.list(uid)){
      if(memberships.get(key)!==membership||uid!==owner())return;
      if(row.c===c&&!belongs(row,membership))await E.remove(row.key);
    }
  }
  function record(p,closing=false){
    if((!active&&!closing)||!run)return;
    if(run.owner!==owner()){void pause('Konto gewechselt.');return;}
    const points=run.data.punkte;
    if(!p||p[0]<Math.max(Date.parse(run.data.beginn),watchStarted)/1000||p[0]>(Date.now()/1000+5)||p[0]<=(points.at(-1)?.[0]||0))return;
    if(p[0]>run.until/1000){if(!closing)void pause(limitNotice);return;}
    if(points.length>=20000){if(!closing)void pause('Die Aufzeichnung ist voll. Bitte speichere den Lauf.');return;}
    if(!points.length){
      if(p[3]>45)return;
      // Erst die erste nutzbare Messung bestätigt den Laufstart, auch wenn der Systemdialog länger offen war.
      run.data.beginn=new Date(p[0]*1000).toISOString();
      void rpc('p696_starten',{c:run.c,schluessel:run.id},run.owner).catch(()=>{});
    }
    const seg=E.segment(points.at(-1),p);points.push(p);moved(p);if(!closing&&stillSeit(p[0])>=STILL_S){void autoStop();return;}run.preview=(run.preview||0)+(seg?.m||0);
    run.moving=(run.moving||0)+(seg?.dt||0);run.instant=seg?seg.dt*1000/seg.m:null;
    const km=Math.floor(run.preview/1000);
    if(km>lastFeedback){if(vibrate)navigator.vibrate?.(80);if(hear&&window.speechSynthesis)window.speechSynthesis.speak(new SpeechSynthesisUtterance(km+' Kilometer'));lastFeedback=km;}
    signal='GPS ± '+Math.round(p[3])+' m';
    // pause() saves the drained native buffer in one snapshot, including the phase.
    if(closing)return;
    const captured=run,epoch=generation;
    const persisted=save();
    persisted.catch(async()=>{
      if(run!==captured||generation!==epoch||!active||captured.owner!==owner())return;
      try{
        await pause('Speicherproblem. Lauf wird pausiert.');
        if(run!==captured||captured.owner!==owner()||active)return;
        signal='Lauf pausiert und gesichert. Prüfe den freien Speicher vor dem Fortsetzen.';
      }catch{
        if(run!==captured||captured.owner!==owner()||active)return;
        captured.phase='paused';
        signal='Lauf pausiert. Letzte Punkte nicht gesichert. Lass die App offen, schaffe Speicherplatz und speichere erneut.';
      }
      notify();
    });notify();return persisted;
  }
  async function start(d,settings={}) {
    if(checking||active)return;checking=true;
    try{
      const uid=owner(),epoch=session;
      await pausing;
      const now=Date.now();
      if(!uid||uid!==owner()||epoch!==session||d.darf!==true||d.jugendschutz||!d.mitglied_seit||!d.teilnahme||!d.start||!(now>=new Date(d.start).getTime()&&now<new Date(d.ende).getTime()))
        throw new Error('Die Challenge ist noch nicht oder nicht mehr geöffnet.');
      const allowed=()=>epoch===session&&uid===owner()&&d.darf===true&&!d.jugendschutz&&(!memberships.has(membershipKey(uid,d.id))||
        !!d.mitglied_seit&&sameJoin(memberships.get(membershipKey(uid,d.id)),d.mitglied_seit));
      await recover(d.id);
      if(allowed())await lock(uid);
      if(!allowed())throw new Error('Deine Teilnahme hat sich geändert. Öffne die Challenge erneut.');
      if(run && (run.c!==d.id||run.owner!==uid))throw new Error('Schließe zuerst deinen anderen Lauf ab.');
      if(!run){
        run=E.make(uid,d.id);run.membership=d.mitglied_seit;run.data.pack=!!d.pack;await save();
      }
      if(!allowed()||run?.owner!==uid||!belongs(run,d.mitglied_seit))throw new Error('Die Teilnahme hat sich geändert.');
      run.until=recordingLimit(run,d.ende);
      if(!Number.isFinite(run.until)||Date.now()>=run.until)throw new Error(limitNotice);
      run.phase='recording';run.part++;await save();if(!run||!allowed())return;watchStarted=Date.now();active=true;void wakeOn();hear=settings.hear;vibrate=settings.vibrate;lastFeedback=Math.floor((run.preview||0)/1000);
      const gen=++generation;signal='GPS wird gesucht …';
      const platform=bridge('Project696Gps'),community=bridge('BackgroundGeolocation');
      const useSystemGps=!!platform&&(!community||(await platform.source()).platformGps);
      if(gen!==generation)return;
      if(!allowed()){await pause('Teilnahme geändert.');return;}
      const native=useSystemGps?platform:community;
      function watchSignal(){
        clearTimeout(fixTimeout);fixTimeout=setTimeout(()=>{
          if(gen===generation&&active){signal='Noch kein aktuelles GPS-Signal. Prüfe den Standortempfang im Freien.';notify();}
        },30000);
      }
      watchSignal();
      limitTimer=setTimeout(()=>{if(gen===generation)void pause(limitNotice);},Math.max(0,run.until-Date.now()));
      // Nach einer Pause zählt die Standzeit neu.
      if(run.bewegt)run.bewegt=Math.max(run.bewegt,Date.now()/1000);
      clearInterval(stillTimer);stillTimer=setInterval(()=>{if(gen===generation)stillPruefen();},30000);
      const fail=err=>{if(gen!==generation)return;signal=gpsProblem(err);
        if(useSystemGps||err?.code===1||err?.code==='NOT_AUTHORIZED')void pause(signal);notify();};
      if(native){
        let id;
        const binding=useSystemGps?{account:uid,recording:crypto.randomUUID()}:{};
        let cancelStart;
        const cancelled=new Promise(resolve=>{cancelStart=resolve;});
        const registration=Promise.resolve().then(()=>gen===generation&&allowed()?native.addWatcher({...binding,backgroundTitle:'PROJECT 696',backgroundMessage:'Dein Lauf wird aufgezeichnet.',requestPermissions:true,stale:false,distanceFilter:3},
         (loc,err)=>{
           if(gen!==generation)return;
           if(!allowed()){void pause('Teilnahme geändert.');return;}
           if(err){fail(err);return;}
           if(!loc)return;
           watchSignal();
           if(loc.simulated){signal='Simulierte GPS-Messung erkannt. Diese Strecke wird nicht gezählt.';notify();}
           else{
             const persisted=record(E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,run.part));
             // Android removes every buffered fix through this timestamp. Only confirm a committed snapshot.
             if(useSystemGps&&id&&persisted)void persisted.then(()=>{
               if(gen===generation&&allowed())return native.ack({...binding,id,time:loc.time});
             }).catch(()=>{});
           }
         }):null);
        stopWatch=async()=>{
          cancelStart(null);
          const stop=async watchId=>{
            if(watchId==null)return;
            const options={...binding,id:watchId,...(useSystemGps?{discard:!allowed()}: {})};
            try{return await native.removeWatcher(options);}
            catch{
              // Ein vorübergehender Bridge-Fehler darf die Aufzeichnung nicht offen lassen.
              return native.removeWatcher(options);
            }
          };
          const stopped=registration.then(stop,()=>undefined);
          if(!allowed()){
            // Abmeldung auch bei noch offenem Systemdialog abschließen.
            void stopped.catch(()=>{});
            return;
          }
          return stopped;
        };
        id=await Promise.race([registration,cancelled]);
        if(gen===generation&&(!allowed()||id==null))await pause('GPS konnte nicht gestartet werden.');
      }else{
        if(!navigator.geolocation)throw new Error('Dieses Gerät stellt kein GPS bereit.');
        let wid;
        const beginWatch=()=>{wid=navigator.geolocation.watchPosition(pos=>{if(gen===generation){watchSignal();record(E.point(pos.coords.latitude,pos.coords.longitude,pos.coords.accuracy,pos.timestamp,run.part));}},fail,{enableHighAccuracy:true,maximumAge:0,timeout:18000});};
        beginWatch();
        // Im Browser misst das Handy im Hintergrund nicht. Zurück in der App läuft die Messung weiter, die Lücke zählt nicht.
        rewatch=()=>{if(gen!==generation)return;navigator.geolocation.clearWatch(wid);beginWatch();watchSignal();};
        stopWatch=()=>navigator.geolocation.clearWatch(wid);
      }
    }catch(error){if(run)await pause(gpsProblem(error));else unlock();throw error;}finally{checking=false;notify();}
  }
  async function finish(){
    const r=run;if(!r||r.owner!==owner())return;await pause();if(run!==r||r.owner!==owner())return;
    if(r.data.punkte.length<2)throw new Error('Zum Speichern braucht dein Lauf mindestens zwei GPS-Messpunkte.');
    r.data.ende=new Date(Math.round(r.data.punkte.at(-1)[0]*1000)).toISOString();
    r.phase='queued';await save();if(run!==r||r.owner!==owner())return;run=null;unlock();return sync();
  }
  async function discard(){
    const r=run,epoch=session,valid=()=>r&&run===r&&r.owner===owner()&&session===epoch;
    await pausing;if(!valid())return;
    await cleanup();await writing.catch(()=>{});if(!valid())return;
    await E.remove(r.key);if(!valid())return;
    run=null;unlock();notify();
  }
  function uploadData(row,challengeEnd){
    const data=row.data;
    if(data.quelle!=='gps')return data;
    const until=recordingLimit(row,challengeEnd);
    if(!Number.isFinite(until)||Date.parse(data.ende)<=until)return data;
    // Auch vor dem Update gespeicherte Läufe und nachträglich verkürzte Challenges berücksichtigen.
    const points=data.punkte.filter(p=>p[0]<=until/1000);
    if(points.length<2)throw new Error('Im Aufzeichnungszeitraum liegen weniger als zwei GPS-Messungen.');
    return {...data,punkte:points,ende:new Date(Math.round(points.at(-1)[0]*1000)).toISOString()};
  }
  async function sync() {
    if(syncWork){syncAgain=true;return syncWork;}
    const uid=owner();if(!uid)return;
    syncWork=(async()=>{
      do{
        syncAgain=false;
        const confirmed=new Map();
        for(const row of await E.list(uid)){
          if(row.phase!=='queued'||owner()!==uid)continue;
          try{
            if(!confirmed.has(row.c)){
              const stand=await rpc('p696_stand',{c:row.c},uid);
              const membership=participation(row.c,stand);
              confirmed.set(row.c,{membership,end:stand?.ende});
              await reconcile(uid,row.c,membership);
            }
            const {membership,end}=confirmed.get(row.c);
            if(!belongs(row,membership))continue;
            const receipt=await rpc('p696_lauf',{c:row.c,schluessel:row.id,daten:uploadData(row,end)},uid);
            if(typeof receipt?.id!=='string'||!receipt.id.trim()||typeof receipt.status!=='string'||!receipt.status.trim())
              throw new Error('Bestätigung fehlt. Dein Lauf bleibt bis zum nächsten Abgleich auf diesem Gerät.');
            await E.remove(row.key);
          }catch(e){
            const key=membershipKey(uid,row.c);
            if(uid!==owner()||(memberships.has(key)&&!belongs(row,memberships.get(key))))continue;
            row.error=e.message;if(e.code==='23P01'||e.code==='P0697')row.phase='conflict';await E.put(row);
          }
        }
      }while(syncAgain&&owner()===uid);
    })().finally(()=>{syncWork=null;notify();});
    return syncWork;
  }
  async function enqueue(c,data,uid){if(!uid||uid!==owner())throw new Error('Das Konto hat gewechselt. Bitte den Import neu starten.');const r=E.make(uid,c,data.quelle);r.phase='queued';r.membership=memberships.get(membershipKey(uid,c));r.data=data;await E.put(r);await sync();}
  window.addEventListener('online',()=>{void sync().catch(()=>{});});
  window.addEventListener('pagehide',()=>{if(run)void pause('Sitzung beendet.');});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)void wakeOn();});
  document.addEventListener('visibilitychange',()=>{
    if(!active)return;
    if(document.hidden){hiddenAt=Date.now();return;}
    const weg=hiddenAt?Date.now()-hiddenAt:0;hiddenAt=0;
    stillPruefen();if(!active)return;
    if(rewatch&&weg>45000){rewatch();signal='Im Hintergrund misst der Browser nicht. Diese Zeit zählt nicht, ab jetzt geht es weiter. Die Store-App misst auch im Hintergrund.';notify();}
  });
  return {start,position,pause,finish,discard,sync,recover,reconcile,participation,enqueue,owner,bridge,rpc,recordingLimit,stillPruefen,STILL_S,feedback:(audio,haptics)=>{hear=audio;vibrate=haptics;},logout,state:()=>run&&run.owner===owner()?{run,active,signal,wach:!!wake}:{run:null,active:false,signal:'',wach:false}};
})();

/* Liest ausschließlich die FTMS-Treadmill-Data-Charakteristik. */
const P696Devices = (() => {
  const service='00001826-0000-1000-8000-00805f9b34fb', characteristic='00002acd-0000-1000-8000-00805f9b34fb';
  const native=()=>P696Tracker.bridge('BluetoothLe');
  // Status beobachten, ohne die Systemabfrage oder eine Messung auszulösen.
  function observe(read,apply){
    let done=false,paused=false,epoch=0,busy=false;
    const poll=async()=>{
      if(done||paused||document.hidden||busy)return;
      busy=true;const id=++epoch;
      try{
        const result=await read();
        if(id===epoch&&!done&&!paused&&!document.hidden)apply(result);
      }catch{}finally{if(id===epoch)busy=false}
    };
    const resume=()=>{paused=false;poll()};
    const change=e=>{
      if(e.detail===false||document.hidden){paused=e.detail===false||paused;epoch++;busy=false}
      else resume();
    };
    const events=[[window,'sv-native-resume',resume],[window,'sv-app-active',change],[document,'visibilitychange',change]];
    for(const [target,key,fn] of events)target.addEventListener(key,fn);
    const timer=setInterval(poll,60000);
    Promise.resolve().then(poll);
    return ()=>{done=true;epoch++;clearInterval(timer);for(const [target,key,fn] of events)target.removeEventListener(key,fn)};
  }
  function watchBluetooth(plugin,lost){
    if(typeof plugin.isEnabled!=='function')return ()=>{};
    const stop=observe(async()=>{
      try{
        const state=await plugin.isEnabled();
        if((state?.value??state)===false)return 'Bluetooth ist aus. Schalte es ein und verbinde das Gerät erneut.';
      }catch(e){
        if(/permission|not authorized|unauthorized|securityexception/i.test(e?.message||''))
          return 'Erlaube Bluetooth in den App-Einstellungen und verbinde das Gerät erneut.';
      }
    },reason=>{if(reason){stop();lost(reason)}});
    return stop;
  }
  function watchGps(apply){
    const plugin=P696Tracker.bridge('Project696Gps');
    if(!plugin?.checkPermissions)return ()=>{};
    return observe(async()=>(await plugin.checkPermissions()).position,apply);
  }
  function deviceProblem(error){
    const detail=String(error?.message||'');
    if(/permission|not authorized|unauthorized/i.test(detail)||['NotAllowedError','SecurityError'].includes(error?.name))
      return 'Bluetooth-Zugriff gesperrt. Erlaube der App Geräte in der Nähe oder prüfe die Website-Berechtigungen. Tippe danach erneut auf „Laufband verbinden“.';
    if(/cancelled|canceled|abgebrochen|no device selected/i.test(detail))
      return 'Kein Laufband ausgewählt. Du kannst die Geräteauswahl erneut öffnen.';
    if(/disabled|turned off|powered off|not enabled/i.test(detail))
      return 'Bluetooth ist ausgeschaltet. Schalte es am Handy ein und versuche es erneut.';
    if(error?.name==='NotSupportedError'||/not available|not supported/i.test(detail))
      return 'Bluetooth steht auf diesem Gerät nicht zur Verfügung. Du kannst deinen Lauf mit dem Handy-GPS aufzeichnen.';
    return 'Kein FTMS-Laufband verbunden. Schalte das Laufband ein, bleib in seiner Nähe und versuche es erneut.';
  }
  // Erst nach dem bewussten Verbinden. Das Betriebssystem verwaltet die Freigabe.
  async function ready(plugin,check=()=>{}){
    await plugin.initialize({androidNeverForLocation:true});check();
    if(typeof plugin.isEnabled!=='function')return;
    const enabled=async()=>{
      try{const state=await plugin.isEnabled();return (state?.value??state)!==false}
      catch(e){if(e?.code==='UNIMPLEMENTED')return true;throw e}
    };
    if(await enabled())return;
    check();
    if(window.Capacitor?.getPlatform?.()==='android'&&typeof plugin.requestEnable==='function'){
      try{await plugin.requestEnable()}catch{throw Error('Bluetooth disabled')}
      check();
      if(await enabled())return;
    }
    throw Error('Bluetooth disabled');
  }
  async function connect(onValue,onDisconnect){
    const plugin=native();
    if(plugin){
      await ready(plugin);
      const {deviceId}=await plugin.requestDevice({services:[service]});
      let listener,closed,stopWatch,disconnected=false;const opt={deviceId,service,characteristic};
      const dis=await plugin.addListener('disconnected|'+deviceId,()=>{if(!closed&&!disconnected){disconnected=true;stopWatch?.();onDisconnect();if(stopWatch)close().catch(()=>{});}});
      async function close(){
        if(closed)return;closed=true;stopWatch?.();await listener?.remove();await dis.remove();
        try{await plugin.stopNotifications(opt);}catch(e){}
        try{await plugin.disconnect({deviceId});}catch(e){}
      }
      try{
        await plugin.connect({deviceId});
        listener=await plugin.addListener(['notification',deviceId,service,characteristic].join('|'),v=>{
          if(closed||typeof v.value!=='string')return;
          const hex=v.value.replace(/\s/g,'');if(!/^(?:[0-9a-f]{2})+$/i.test(hex))return;
          const bytes=Uint8Array.from(hex.match(/../g),p=>parseInt(p,16));const data=P696Engine.ftms(new DataView(bytes.buffer));if(data)onValue(data);
        });
        await plugin.startNotifications(opt);
        if(disconnected){await close();return close;}
        if(!closed)stopWatch=watchBluetooth(plugin,reason=>{if(!closed){onDisconnect(reason);close().catch(()=>{})}});
        return close;
      }catch(e){await close();throw e;}
    }
    const dev=await navigator.bluetooth.requestDevice({filters:[{services:[0x1826]}]});
    const conn=await dev.gatt.connect();let ch;
    const event=e=>{const data=P696Engine.ftms(e.target.value);if(data)onValue(data);};
    function close(){dev.removeEventListener('gattserverdisconnected',onDisconnect);ch?.removeEventListener('characteristicvaluechanged',event);conn.disconnect();}
    try{
      ch=await (await conn.getPrimaryService(0x1826)).getCharacteristic(0x2acd);
      ch.addEventListener('characteristicvaluechanged',event);dev.addEventListener('gattserverdisconnected',onDisconnect);
      await ch.startNotifications();return close;
    }catch(e){close();throw e;}
  }
  return {watchGps,watchBluetooth,ready,available:()=>!!native()||typeof navigator.bluetooth?.requestDevice==='function',
    connect:(onValue,onDisconnect)=>connect(onValue,onDisconnect).catch(error=>{throw new Error(deviceProblem(error));})};
})();

/* Live-Nähe ist eine freiwillige, vorläufige Anzeige. Der Server wertet nur abgeschlossene Läufe. */
const P696Live = (() => {
  let session=null;
  const T=P696Tracker;
  function html(tab,d){
    if(d.jugendschutz||!d.pack||!d.teilen||!['lauf','pack'].includes(tab))return '';
    const running=T.state().active && tab==='lauf';
    if(tab==='lauf'&&!running&&!session)return '';
    return '<section class="p696-block" data-live-panel><h3>'+(tab==='pack'?'Wer ist am Treffpunkt?':'Wolfpack live')+'</h3>'+
      '<p>Teilnehmende in deiner Nähe sehen bei der Suche deinen freigegebenen Namen. Während eines Laufs ist die gemeinsame Wertung vorläufig.</p>'+
      '<p aria-live="polite" data-live-result></p><button type="button" class="p696-btn" data-live-switch data-mode="'+(running?'lauf':'suche')+'"></button></section>';
  }
  function draw(){
    const el=document.querySelector('[data-live-result]'),btn=document.querySelector('[data-live-switch]');
    if(!el||!btn)return;
    const s=session;
    el.textContent=s?.info||'';
    btn.textContent=s?'Live-Nähe beenden':btn.dataset.mode==='lauf'?'Für diesen Lauf einschalten':'Eine Minute nach Mitläufern suchen';
  }
  function stop(){
    const s=session;if(!s)return;
    session=null;clearTimeout(s.timeout);clearInterval(s.clock);
    if(s.watch!==undefined)navigator.geolocation.clearWatch(s.watch);
    void s.pending.catch(()=>{}).then(()=>{if(s.uid===T.owner()&&!session)return T.rpc('p696_live',{c:s.id,modus:'aus',p:{}});}).catch(()=>{});
    draw();
  }
  function payload(pt,prev){
    const moving=P696Engine.segment(prev,pt);
    const y=prev?(pt[2]-prev[2])*Math.cos(pt[1]*Math.PI/180):0, x=prev?pt[1]-prev[1]:0;
    return {lat:pt[1],lon:pt[2],acc:pt[3],t:pt[0],speed:moving?moving.m/moving.dt:null,kurs:moving?(Math.atan2(y,x)*180/Math.PI+360)%360:null};
  }
  function tick(s,pt,prev){
    if(session!==s||s.uid!==T.owner()){stop();return;}
    if(!pt||pt[3]>45||Date.now()/1000-pt[0]>25||s.busy||Date.now()<s.next)return;
    s.busy=true;s.next=Date.now()+5500;
    const run=T.state().run;
    const p=payload(pt,prev);if(s.mode==='lauf')p.client=run?.id;
    s.pending=T.rpc('p696_live',{c:s.id,modus:s.mode,p}).then(data=>{
      if(session!==s)return;
      const peers=data.personen||[],factor=Number(data.faktor)||1;
      const distance=T.state().run?.preview||0;
      if(s.mode==='lauf'&&s.lastDistance!==undefined&&s.lastFactor>1&&Date.now()-s.lastAt<24000){
        const delta=Math.max(0,distance-s.lastDistance);s.common+=delta;s.bonus+=delta*(s.lastFactor-1)/1000;
      }
      s.lastAt=Date.now();s.lastFactor=factor;s.lastDistance=distance;
      s.info=peers.length?(peers.map(p=>p.name).join(', ')+(s.mode==='lauf'?' · '+(peers.length+1)+' Läufer · ×'+factor.toLocaleString('de-DE')+' · '+(s.common/1000).toLocaleString('de-DE',{maximumFractionDigits:2})+' km gemeinsam · '+s.bonus.toLocaleString('de-DE',{maximumFractionDigits:2})+' Bonus-XP vorläufig':' · am Treffpunkt. Du kannst sie unten zum Lauf einladen.')):
        (s.mode==='lauf'?'Noch kein gemeinsamer Abschnitt erkannt.':'Noch niemand in Reichweite.');
      draw();
    }).catch(e=>{if(session===s){s.info=e.message;draw();}}).finally(()=>{s.busy=false;});
  }
  function bind(dlg,d){
    const btn=dlg.querySelector('[data-live-switch]');
    if(session&&(session.uid!==T.owner()||session.id!==d.id||!d.pack||!d.teilen||!btn||btn?.dataset.mode!==session.mode))stop();
    if(!btn)return;
    draw();
    btn.onclick=()=>{
      if(session){stop();return;}
      const mode=btn.dataset.mode,s={uid:T.owner(),id:d.id,mode,common:0,bonus:0,info:'Suche läuft …',pending:Promise.resolve(),next:0};
      if(mode==='lauf'&&!T.state().active)return;
      session=s;draw();
      dlg.addEventListener('close',()=>{if(session===s)stop();},{once:true});
      if(mode==='suche'){
        if(!navigator.geolocation){stop();return;}
        s.timeout=setTimeout(stop,60000);
        s.watch=navigator.geolocation.watchPosition(v=>{s.pt=P696Engine.point(v.coords.latitude,v.coords.longitude,v.coords.accuracy,v.timestamp,0);tick(s,s.pt);},()=>{stop();const el=dlg.querySelector('[data-live-result]');if(el)el.textContent='Für die Suche ist Standortzugriff nötig.';},{enableHighAccuracy:true,maximumAge:0,timeout:14000});
        s.clock=setInterval(()=>tick(s,s.pt),6500);
      }else onTrack();
    };
  }
  function onTrack(){
    const s=session;if(!s||s.mode!=='lauf')return;
    const {active,run}=T.state();
    if(!active||!run||s.uid!==T.owner()||run.c!==s.id){stop();return;}
    const points=run.data.punkte;tick(s,points.at(-1),points.at(-2));
  }
  window.addEventListener('p696track',onTrack);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&session?.mode==='suche')stop();});
  window.addEventListener('pagehide',stop);
  return {html,bind};
})();

/* Freiwillige Verabredungen und Ruhezeiten. Der Zustand gehört zur gerade geladenen Ansicht. */
const P696Club = (() => {
  const states=new WeakMap();
  const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
  const when=v=>new Date(v).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});
  const api=(d,art,p={})=>P696Tracker.rpc('p696_club',{c:d.id,art,p});
  const field=(n,label,type,value,attrs='')=>'<label>'+label+'<input name="'+n+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
  const checkbox=(n,text,on)=>'<label class="p696-check"><input name="'+n+'" type="checkbox" '+(on?'checked':'')+'>'+esc(text)+'</label>';
  const button=(act,txt,id='')=>'<button type="button" class="p696-btn" data-club="'+act+'" data-id="'+esc(id)+'">'+txt+'</button>';
  const section=(title,body)=>'<details class="p696-block"><summary>'+title+'</summary>'+body+'</details>';
  const select=(name,label,opts)=>'<label>'+label+'<select name="'+name+'">'+opts.map(([key,text])=>'<option value="'+esc(key)+'">'+esc(text)+'</option>').join('')+'</select></label>';
  const group=(body)=>'<div data-club-fields>'+body+'</div>';
  const runclub=(d,aktion,p={})=>P696Tracker.rpc('p696_runclub',{c:d.id,aktion,p});
  const routes=d=>(d.treffen||[]).filter(t=>t.dabei&&typeof t.ort==='string'&&Number(t.km)>=.5&&Number(t.km)<=100);
  const canPlan=d=>!!(d?.darf&&d.teilnahme&&!d.jugendschutz&&states.get(d)?.club);
  const round=(d,id)=>states.get(d)?.club?.runden?.find(t=>t.id===id);
  function patch(d){
    const wins=Number(states.get(d)?.club?.siege)||0;
    return wins?'<article class="rc-win"><i aria-hidden="true"></i><div><b>Team Finish</b><br>'+wins+(wins===1?' Teamziel erreicht':' Teamziele erreicht')+'</div></article>':'';
  }
  async function refresh(d){
    const [stand,pruefen,club]=await Promise.all([d.teilnahme&&d.darf?api(d,'stand'):{},d.admin?api(d,'pruefliste'):[],d.teilnahme&&d.darf&&!d.jugendschutz?runclub(d,'stand').catch(()=>null):null]);
    states.set(d,{...stand,pruefen,club});
  }
  function html(tab,d){
    const s=states.get(d);
    if(!s)return '';
    if(tab==='profil'){
      const p=s.push||{};
      return section('Mitteilungen und Ruhezeit',group(checkbox('motivation','Teamfortschritt, höchstens einmal am Tag',p.motivation)+
        (d.jugendschutz?'':checkbox('einladen','Einladung zum Teamrun',p.einladen)+checkbox('erinnern','Vor einem zugesagten Lauf erinnern',p.erinnern))+
        field('ruhe_ab','Ruhe ab (Uhr, Berlin)','number',p.ruhe_ab??21,'min="0" max="23" required')+field('ruhe_bis','Bis (Uhr)','number',p.ruhe_bis??8,'min="0" max="23" required')+
        button('push','Einstellungen speichern')));
    }
    if(tab==='admin'&&d.admin){
      const report=section('Statistik und Vereinsnachricht',group(button('teambericht','Tagesstatistik als CSV herunterladen'))+
        group(field('text','Nachricht an Teilnehmer mit freiwilligen Motivationsmeldungen','text','','minlength="3" maxlength="200" required')+button('vereinsinfo','Vereinsnachricht senden')));
      const badges=section('Abzeichen gestalten',group(field('titel','Name des Abzeichens','text','','minlength="2" maxlength="50" required')+
        select('merkmal','Bedingung',[['laeufe','Bestätigte Läufe'],['meter','Gesamtmeter'],['laengster','Längster Lauf in Metern'],['pack','Wolfpack-Läufe'],['indoor','Indoormeter'],['outdoor','Outdoormeter'],['wochen','Trainingswochen']])+
        field('schwelle','Ab welchem Wert?','number',3,'min="1" step="1" required')+select('stufe','Stufe',[['Bronze','Bronze'],['Silver','Silber'],['Gold','Gold'],['Secret','Geheim']])+
        field('xp','XP bei Erreichen','number',1,'min="0" max="100" step="1" required')+button('abzeichen','Abzeichen speichern')));
      if(!s.pruefen?.length)return report+badges;
      return report+badges+section('Gemeinsame Laufbandtermine prüfen',s.pruefen.map(t=>group('<p><b>'+esc(t.ort)+'</b> · '+when(t.am)+' · '+Number(t.anzahl)+' Check-ins</p>'+
        field('grund','Woran konntest du den gemeinsamen Trainingsort bestätigen?','text','','minlength="3" maxlength="300" required')+button('ort_pruefen','Trainingsort bestätigen',t.id))).join(''));
    }
    const live=typeof P696Live==='undefined'?'':P696Live.html(tab,d);
    if(tab!=='pack'||d.jugendschutz)return live;
    const data=field('ort','Öffentlicher Treffpunkt','text','','minlength="2" maxlength="100" required')+
      field('km','Geplante Kilometer','number','5','min=".5" max="100" step=".1" required')+
      '<label>Tempo<select name="tempo"><option>locker</option><option>zügig</option><option>nach Absprache</option></select></label>';
    const list=(s.buddy||[]).map(b=>'<li><b>'+esc(b.meins?'Dein Zeitfenster':b.name)+'</b> · '+esc(b.ort)+' · '+when(b.ab)+' bis '+when(b.bis)+' · '+esc(b.km)+' km, '+esc(b.tempo)+(b.passt&&!b.meins?' · passt zu dir':'')+'</li>').join('');
    const available=(s.treffen||[]).filter(t=>t.dabei&&t.innen&&Math.abs(Date.parse(t.am)-Date.now())<=30*60000);
    const templates=routes(d);
    const reuse=templates.length?select('vorlage','Strecke übernehmen',[['','Neue Strecke'],...templates.map((t,i)=>[String(i),t.ort+' · '+t.km+' km · '+t.tempo])]):'';
    const planner=s.club?'<details class="p696-block rc-plan" '+(d.treffen?.length?'':'open')+'><summary>Lauf planen</summary>'+group(
      field('am','Wann? · Ortszeit Mörlenbach','datetime-local','','required')+reuse+data+
      select('modus','Deine Runde',[['frei','Zusammen laufen'],['ziel','Challenge · Teamziel']])+
      '<p data-rc-goal hidden>Mindestens zwei von euch schaffen die Strecke und bekommen einen Patch. Es zählen Zusagen mit bestätigtem Lauf, Start bis zu 30 Minuten vor oder nach dem Termin.</p>'+
      checkbox('innen','Auf dem Laufband',false)+
      select('kreis','Wen lädst du ein?',[['auswahl','Einzelne auswählen'],['alle','Alle einladen']])+
      ((s.personen||[]).length>6?'<div data-rc-search><input type="search" aria-label="Laufpartner suchen" placeholder="Laufpartner suchen" autocomplete="off" maxlength="80"><small role="status"></small></div>':'')+
      '<div class="rc-list">'+((s.personen||[]).map(p=>checkbox('person/'+p.id,p.name,false)).join('')||'<p>Keine Laufpartner mit Teamfreigabe verfügbar.</p>')+'</div>'+
      '<p data-rc-reach></p><p>Push nur mit Freigabe und außerhalb der Ruhezeit. Nutze einen öffentlichen Treffpunkt.</p>'+button('teamrun','Einladen'))+'</details>':'<p>Planer gerade nicht verfügbar. Öffne den Run Club später erneut.</p>';
    return patch(d)+planner+live+section('Laufpartner finden',(list?'<ul>'+list+'</ul>':'<p>Aktuell hat niemand ein Zeitfenster eingetragen.</p>')+
      group(field('ab','Ich kann ab','datetime-local','','required')+field('bis','Spätestens bis','datetime-local','','required')+data+
        '<p>Teilnehmende Erwachsene können dein Zeitfenster und den Treffpunkt sehen.</p>'+button('buddy','Zeitfenster teilen'))+
      ((s.buddy||[]).some(b=>b.meins)?group(button('buddy_ende','Zeitfenster zurücknehmen')):''))+
      (available.length?section('Am Trainingsort einchecken',available.map(t=>group('<p>'+esc(t.ort)+' · '+when(t.am)+'</p>'+(t.eingecheckt?'Eingecheckt':button('checkin','Ich bin am Trainingsort',t.id)))).join('')):'');
  }
  function bind(dlg,d,refreshView,msg){
    if(typeof P696Live!=='undefined')P696Live.bind(dlg,d);
    const plan=dlg.querySelector('.rc-plan');
    if(plan){
      const search=plan.querySelector('[data-rc-search]'),query=search?.querySelector('input');
      const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim();
      const filter=()=>{
        if(!query)return;
        const term=normalize(query.value),list=plan.querySelector('.rc-list');
        let matches=0;
        for(const row of list.querySelectorAll('label')){
          const match=normalize(row.textContent).includes(term);
          row.hidden=!match&&!row.querySelector('input').checked;
          if(match)matches++;
        }
        search.querySelector('small').textContent=term&&!matches?'Kein Treffer.':'';
      };
      if(query){
        query.oninput=()=>{filter();plan.querySelector('.rc-list').scrollTop=0};
        query.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
      }
      const update=()=>{
        const all=plan.querySelector('[name=kreis]').value==='alle',list=plan.querySelector('.rc-list');
        list.hidden=all;
        if(search){search.hidden=all;if(all)query.value='';filter()}
        const count=list.querySelectorAll(all?'input':'input:checked').length;
        plan.querySelector('[data-rc-goal]').hidden=plan.querySelector('[name=modus]').value!=='ziel';
        plan.querySelector('[data-rc-reach]').textContent=all?'Alle erwachsenen Teilnehmer sehen deinen Namen, Ort und Uhrzeit. Einladungen gehen an alle mit Teamfreigabe.':'Nur die Eingeladenen sehen deinen Namen, Ort und Uhrzeit.';
        const send=plan.querySelector('[data-club=teamrun]');
        send.textContent=count?'Einladen ('+count+')':'Laufpartner auswählen';send.disabled=!count||!!plan.dataset.sending;
      };
      const template=plan.querySelector('[name=vorlage]');
      if(template)template.onchange=()=>{
        const t=template.value===''?null:routes(d)[Number(template.value)];
        const input=name=>plan.querySelector('[name='+name+']');
        input('ort').value=t?.ort||'';
        input('km').value=t?.km??5;
        input('tempo').value=['locker','zügig','nach Absprache'].includes(t?.tempo)?t.tempo:'locker';
        input('innen').checked=!!t?.innen;
        input('kreis').value='auswahl';if(query)query.value='';
        for(const c of plan.querySelectorAll('.rc-list input'))c.checked=false;
        update();
      };
      plan.onchange=update;update();
    }
    for(const btn of dlg.querySelectorAll('[data-club]'))btn.onclick=async()=>{
      if(btn.disabled)return;
      const fields=Array.from(btn.closest('[data-club-fields]').querySelectorAll('input,select'));
      if(fields.some(el=>!el.reportValidity()))return;
      const p={personen:[]};if(btn.dataset.id)p.id=btn.dataset.id;
      for(const el of fields){
        if(!el.name||el.name==='vorlage')continue;
        if(el.name.startsWith('person/')){if(el.checked)p.personen.push(el.name.slice(7));continue;}
        p[el.name]=el.type==='checkbox'?el.checked:el.type==='datetime-local'&&btn.dataset.club!=='teamrun'?new Date(el.value).toISOString():el.value;
      }
      btn.disabled=true;
      try{
        if(btn.dataset.club==='teamrun'){
          plan.dataset.sending='1';
          p.ziel=p.modus==='ziel';if(p.kreis==='alle')p.personen=[];
          const editable=fields.filter(el=>!el.disabled);
          for(const el of editable)el.disabled=true;
          plan.setAttribute('aria-busy','true');
          btn.textContent='Wird eingeladen …';
          try{await runclub(d,'planen',p)}
          finally{
            for(const el of editable)el.disabled=false;
            plan.removeAttribute('aria-busy');
            delete plan.dataset.sending;
            plan.onchange();
          }
          plan.remove();
          msg('Lauf geplant. Die Einladung steht im Run Club.');
          try{await refreshView(d.id)}
          catch{msg('Lauf geplant. Öffne den Run Club erneut, um die Einladung zu sehen.');return}
          dlg.querySelector('.p696-body')?.scrollTo(0,0);
          return;
        }
        const result=await api(d,btn.dataset.club,p);
        if(btn.dataset.club==='teambericht'){
          const csv=['Datum;Läufe;Meter;Sekunden',...result.map(row=>[row.datum,Number(row.laeufe),Number(row.meter),Number(row.sekunden)].join(';'))].join('\r\n');
          const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='project-696-team.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
          btn.disabled=false;msg('Tagesstatistik heruntergeladen.');return;
        }
        await refreshView(d.id);msg(btn.dataset.club==='vereinsinfo'?'Nachricht für '+Number(result.anzahl)+' Empfänger gespeichert.':'Gespeichert.');
      }
      catch(e){if(btn.dataset.club!=='teamrun')btn.disabled=false;msg(e?.message||'Bitte prüfe deine Verbindung.');}
    };
  }
  return {html,bind,refresh,patch,round,canPlan};
})();

// Map sheet and sample routes derived from © OpenStreetMap contributors (ODbL 1.0).
// The renderer never requests map tiles or sends locations to third parties.
(() => {
  'use strict';
  const tracks = [{"meters":5210,"points":[[49.600502,8.736179],[49.600522,8.736318],[49.600552,8.73656],[49.600606,8.736528],[49.60146,8.736195],[49.601638,8.73614],[49.601643,8.735733],[49.601664,8.735153],[49.601729,8.734388],[49.601734,8.734321],[49.601781,8.733846],[49.601794,8.733736],[49.601814,8.733626],[49.601826,8.733588],[49.601846,8.733551],[49.601876,8.73352],[49.601905,8.733497],[49.601958,8.733469],[49.60201,8.733457],[49.602165,8.733428],[49.60229,8.733233],[49.602405,8.733007],[49.602438,8.732861],[49.602441,8.732624],[49.602454,8.732243],[49.602466,8.73213],[49.602522,8.732069],[49.602591,8.732062],[49.602808,8.732163],[49.602944,8.732252],[49.603031,8.732297],[49.603171,8.732269],[49.603278,8.732219],[49.603316,8.732105],[49.603309,8.731781],[49.603322,8.731647],[49.60335,8.731578],[49.603508,8.730873],[49.603482,8.730827],[49.603538,8.730775],[49.603527,8.73073],[49.603449,8.730183],[49.603426,8.730035],[49.603426,8.729957],[49.603509,8.729833],[49.603622,8.729697],[49.603858,8.729457],[49.604064,8.729294],[49.604267,8.729173],[49.604286,8.729168],[49.604393,8.729141],[49.604575,8.72915],[49.605078,8.729167],[49.605414,8.729159],[49.605437,8.729166],[49.605437,8.729132],[49.605088,8.72915],[49.605437,8.729132],[49.605437,8.729166],[49.605414,8.729159],[49.605078,8.729167],[49.604575,8.72915],[49.604393,8.729141],[49.604286,8.729168],[49.604267,8.729173],[49.604064,8.729294],[49.603858,8.729457],[49.603622,8.729697],[49.603509,8.729833],[49.603426,8.729957],[49.603426,8.730035],[49.603449,8.730183],[49.603527,8.73073],[49.603538,8.730775],[49.603482,8.730827],[49.603508,8.730873],[49.60335,8.731578],[49.603322,8.731647],[49.603309,8.731781],[49.603316,8.732105],[49.603278,8.732219],[49.603171,8.732269],[49.603031,8.732297],[49.602944,8.732252],[49.602808,8.732163],[49.602591,8.732062],[49.602522,8.732069],[49.602466,8.73213],[49.602454,8.732243],[49.602441,8.732624],[49.602438,8.732861],[49.602405,8.733007],[49.60229,8.733233],[49.602165,8.733428],[49.60201,8.733457],[49.601958,8.733469],[49.601905,8.733497],[49.601876,8.73352],[49.601846,8.733551],[49.601826,8.733588],[49.601814,8.733626],[49.601794,8.733736],[49.601781,8.733846],[49.601734,8.734321],[49.601729,8.734388],[49.601664,8.735153],[49.601643,8.735733],[49.601638,8.73614],[49.601727,8.736084],[49.601884,8.736046],[49.602426,8.73585],[49.602618,8.735797],[49.602841,8.735727],[49.602905,8.735698],[49.602945,8.735664],[49.602969,8.735622],[49.603012,8.735556],[49.603081,8.735489],[49.603218,8.735406],[49.603345,8.735318],[49.603357,8.735358],[49.603279,8.735413],[49.603391,8.73577],[49.603452,8.735982],[49.603445,8.736179],[49.603454,8.736187],[49.603488,8.736218],[49.6036,8.736168],[49.603655,8.736143],[49.603689,8.736128],[49.603725,8.736112],[49.603771,8.736092],[49.603816,8.736145],[49.603843,8.736178],[49.603877,8.736219],[49.603894,8.736238],[49.603934,8.736286],[49.604002,8.736368],[49.604015,8.736421],[49.60404,8.736549],[49.60407,8.736647],[49.604084,8.736686],[49.604107,8.736811],[49.604118,8.736901],[49.604124,8.736932],[49.604131,8.736985],[49.60415,8.737014],[49.604196,8.737031],[49.604204,8.737081],[49.604212,8.737125],[49.604226,8.737249],[49.604239,8.737355],[49.604306,8.737742],[49.604372,8.73796],[49.604401,8.738038],[49.604435,8.738106],[49.604485,8.738179],[49.604536,8.738239],[49.604582,8.738292],[49.604653,8.738352],[49.604738,8.738409],[49.604828,8.738436],[49.604991,8.73845],[49.605193,8.738474],[49.605274,8.738494],[49.605308,8.738513],[49.605329,8.738537],[49.605342,8.738564],[49.605351,8.738617],[49.605348,8.738767],[49.605347,8.738848],[49.605598,8.738923],[49.605812,8.73901],[49.605884,8.739042],[49.605993,8.739087],[49.606157,8.739158],[49.606321,8.739201],[49.606427,8.739206],[49.606616,8.739164],[49.60671,8.739173],[49.606848,8.739147],[49.606947,8.739137],[49.607024,8.739154],[49.607048,8.739165],[49.607157,8.739235],[49.607192,8.739245],[49.607213,8.739177],[49.607531,8.737265],[49.607491,8.737234],[49.607451,8.737144],[49.60744,8.737008],[49.607461,8.736882],[49.607502,8.736685],[49.607614,8.736218],[49.607646,8.735983],[49.607614,8.736218],[49.607502,8.736685],[49.607461,8.736882],[49.60744,8.737008],[49.607451,8.737144],[49.607491,8.737234],[49.607531,8.737265],[49.607213,8.739177],[49.607192,8.739245],[49.607157,8.739235],[49.607048,8.739165],[49.607024,8.739154],[49.607013,8.739216],[49.607007,8.73936],[49.607023,8.739553],[49.607203,8.740347],[49.607256,8.740518],[49.607325,8.740797],[49.607365,8.740901],[49.607445,8.741024],[49.607615,8.741278],[49.607642,8.74133],[49.607744,8.741553],[49.607816,8.741705],[49.607862,8.741815],[49.607871,8.741928],[49.607847,8.742495],[49.607649,8.742803],[49.607473,8.743079],[49.60743,8.743165],[49.607234,8.743705],[49.607131,8.744019],[49.607069,8.744192],[49.60703,8.744322],[49.606977,8.744497],[49.606893,8.744897],[49.606809,8.745267],[49.606786,8.74539],[49.60675,8.745551],[49.606641,8.74609],[49.606617,8.746207],[49.606457,8.747],[49.606431,8.747125],[49.606305,8.747769],[49.60626,8.747939],[49.606211,8.747897],[49.605821,8.747619],[49.605784,8.747578],[49.605713,8.747496],[49.605565,8.747287],[49.60516,8.746693],[49.604779,8.746143],[49.604461,8.745685],[49.604415,8.745642],[49.60436,8.745635],[49.604302,8.745646],[49.604106,8.745724],[49.604049,8.745749],[49.604008,8.745757],[49.603944,8.745742],[49.6039,8.745716],[49.603817,8.7456],[49.603665,8.745386],[49.603364,8.744949],[49.602998,8.744445],[49.602952,8.74438],[49.602679,8.743997],[49.602227,8.743362],[49.60219,8.743311],[49.602156,8.743263],[49.602061,8.74313],[49.601749,8.742687],[49.601388,8.742176],[49.601088,8.741753],[49.60095,8.741524],[49.600919,8.74145],[49.600856,8.741204],[49.600763,8.740978],[49.600641,8.740772],[49.600586,8.740694],[49.600499,8.740571],[49.600412,8.740515],[49.600381,8.740442],[49.600367,8.740371],[49.600376,8.740277],[49.600479,8.740065],[49.600489,8.739992],[49.600491,8.739915],[49.600518,8.739905],[49.600513,8.739863],[49.600344,8.7384],[49.600331,8.738386],[49.600476,8.738202],[49.600485,8.738174],[49.600487,8.738148],[49.600479,8.738122],[49.600471,8.7381],[49.600295,8.737756],[49.600196,8.737535],[49.600184,8.737551],[49.600106,8.737378],[49.600063,8.737321],[49.600058,8.737265],[49.600053,8.737203],[49.600107,8.737194],[49.600223,8.737143],[49.600248,8.737145],[49.60032,8.73712],[49.600359,8.737077],[49.600381,8.737011],[49.600397,8.736956],[49.600423,8.736867],[49.600455,8.736754],[49.600472,8.736689],[49.600486,8.736631],[49.600526,8.736582],[49.600552,8.73656],[49.600522,8.736318],[49.600502,8.736179]]},{"meters":3168,"points":[[49.600502,8.736179],[49.600522,8.736318],[49.600552,8.73656],[49.600526,8.736582],[49.600486,8.736631],[49.600472,8.736689],[49.600455,8.736754],[49.600423,8.736867],[49.600456,8.736873],[49.600437,8.736947],[49.600407,8.737055],[49.600362,8.737118],[49.600421,8.737176],[49.600572,8.737221],[49.600713,8.737257],[49.600861,8.737306],[49.600944,8.737331],[49.601,8.737348],[49.601041,8.737362],[49.60112,8.737394],[49.6012,8.737461],[49.601231,8.7375],[49.601283,8.737565],[49.601337,8.737652],[49.60144,8.737849],[49.601559,8.738079],[49.601714,8.738317],[49.601918,8.738607],[49.602069,8.738792],[49.602763,8.739421],[49.602825,8.739452],[49.603134,8.73945],[49.603208,8.739445],[49.603453,8.739425],[49.603208,8.739445],[49.603134,8.73945],[49.602825,8.739452],[49.602763,8.739421],[49.602069,8.738792],[49.601918,8.738607],[49.601714,8.738317],[49.601559,8.738079],[49.60144,8.737849],[49.601337,8.737652],[49.601283,8.737565],[49.601231,8.7375],[49.6012,8.737461],[49.60112,8.737394],[49.601041,8.737362],[49.601,8.737348],[49.600944,8.737331],[49.600861,8.737306],[49.600713,8.737257],[49.600572,8.737221],[49.600421,8.737176],[49.600299,8.737253],[49.600251,8.737248],[49.600131,8.737303],[49.600099,8.737318],[49.600063,8.737321],[49.599882,8.737322],[49.59977,8.737337],[49.599731,8.737347],[49.599627,8.737383],[49.599572,8.737395],[49.599423,8.737428],[49.599181,8.737454],[49.598989,8.737428],[49.598939,8.737421],[49.598926,8.737442],[49.598913,8.737486],[49.598912,8.737527],[49.598978,8.73776],[49.599025,8.737985],[49.599168,8.738687],[49.599244,8.739028],[49.599308,8.739292],[49.599457,8.739918],[49.599528,8.740088],[49.599521,8.740096],[49.599492,8.74013],[49.599463,8.740163],[49.599452,8.740175],[49.599482,8.740245],[49.599482,8.740282],[49.599495,8.740308],[49.599497,8.740315],[49.599532,8.740376],[49.599546,8.740403],[49.599574,8.740416],[49.599612,8.740448],[49.600008,8.740906],[49.600204,8.741131],[49.600568,8.741586],[49.600779,8.74189],[49.600984,8.742215],[49.601056,8.742344],[49.601063,8.742373],[49.601064,8.742403],[49.601102,8.742456],[49.60107,8.742494],[49.601052,8.742517],[49.600957,8.742641],[49.60085,8.742782],[49.600805,8.742849],[49.600762,8.742911],[49.60066,8.743076],[49.600465,8.743473],[49.600425,8.743565],[49.60036,8.743695],[49.600304,8.7438],[49.600291,8.743827],[49.600534,8.744106],[49.600776,8.744354],[49.600792,8.744336],[49.600853,8.744448],[49.600992,8.744692],[49.600862,8.744867],[49.600777,8.745006],[49.600619,8.745319],[49.600557,8.745427],[49.600482,8.745516],[49.600397,8.745593],[49.600328,8.745635],[49.600249,8.745667],[49.600116,8.745702],[49.600025,8.745722],[49.599904,8.745741],[49.599743,8.745741],[49.599673,8.745736],[49.599613,8.745729],[49.599584,8.745719],[49.59954,8.745702],[49.599348,8.745588],[49.599247,8.745519],[49.599164,8.74548],[49.599094,8.745451],[49.598918,8.745393],[49.598856,8.745372],[49.598798,8.745339],[49.598708,8.745266],[49.598633,8.74519],[49.598518,8.745021],[49.598394,8.744811],[49.598339,8.744761],[49.598226,8.744666],[49.598115,8.744585],[49.598069,8.744561],[49.598019,8.744544],[49.597937,8.744529],[49.597849,8.744523],[49.597716,8.744522],[49.597668,8.744523],[49.597663,8.744388],[49.597663,8.744336],[49.597659,8.743966],[49.59767,8.74368],[49.597682,8.743465],[49.597688,8.743399],[49.597698,8.743301],[49.59773,8.743088],[49.59777,8.742884],[49.597809,8.742708],[49.597854,8.742523],[49.597813,8.742466],[49.597712,8.74234],[49.597692,8.742308],[49.597677,8.742281],[49.597668,8.742249],[49.597662,8.742218],[49.59766,8.742183],[49.597661,8.742152],[49.597668,8.742126],[49.597676,8.742098],[49.597763,8.741911],[49.59777,8.741889],[49.597774,8.741868],[49.597773,8.741846],[49.597769,8.741828],[49.597763,8.741813],[49.597754,8.741802],[49.59774,8.741793],[49.597725,8.741784],[49.597722,8.741783],[49.59773,8.741737],[49.59775,8.741593],[49.597808,8.74132],[49.597663,8.7409],[49.597521,8.740489],[49.597506,8.740442],[49.597464,8.740322],[49.597451,8.740118],[49.597459,8.740019],[49.597489,8.739912],[49.597547,8.739737],[49.597677,8.739531],[49.597718,8.739442],[49.597786,8.739014],[49.597863,8.738582],[49.597881,8.738453],[49.597904,8.73846],[49.597936,8.738317],[49.597955,8.738164],[49.597988,8.737868],[49.597967,8.737814],[49.598041,8.737598],[49.598207,8.73723],[49.598233,8.737137],[49.598195,8.737137],[49.598125,8.737143],[49.598058,8.737149],[49.597997,8.737146],[49.597944,8.737144],[49.597893,8.737143],[49.597855,8.737153],[49.59786,8.737076],[49.597866,8.736994],[49.597982,8.737025],[49.598078,8.737042],[49.598106,8.737036],[49.598261,8.737005],[49.598368,8.73698],[49.598475,8.736986],[49.598585,8.737025],[49.598662,8.737077],[49.598676,8.737089],[49.598701,8.73711],[49.598756,8.737139],[49.598783,8.737182],[49.598827,8.737256],[49.598862,8.737281],[49.598941,8.737278],[49.598968,8.73728],[49.599182,8.737336],[49.599305,8.737331],[49.599449,8.737327],[49.599565,8.737297],[49.599596,8.737271],[49.599613,8.737234],[49.599615,8.737216],[49.599666,8.737213],[49.599695,8.737207],[49.599725,8.73725],[49.599881,8.737217],[49.600042,8.737206],[49.600053,8.737203],[49.600107,8.737194],[49.600223,8.737143],[49.600248,8.737145],[49.60032,8.73712],[49.600359,8.737077],[49.600381,8.737011],[49.600397,8.736956],[49.600423,8.736867],[49.600455,8.736754],[49.600472,8.736689],[49.600486,8.736631],[49.600526,8.736582],[49.600552,8.73656],[49.600522,8.736318],[49.600502,8.736179]]},{"meters":9603,"points":[[49.600502,8.736179],[49.600522,8.736318],[49.600552,8.73656],[49.600606,8.736528],[49.60146,8.736195],[49.601638,8.73614],[49.601727,8.736084],[49.601884,8.736046],[49.602426,8.73585],[49.602618,8.735797],[49.602841,8.735727],[49.602905,8.735698],[49.602945,8.735664],[49.602969,8.735622],[49.603012,8.735556],[49.603081,8.735489],[49.603218,8.735406],[49.603345,8.735318],[49.603357,8.735358],[49.603279,8.735413],[49.603391,8.73577],[49.603452,8.735982],[49.603445,8.736179],[49.603454,8.736187],[49.603488,8.736218],[49.6036,8.736168],[49.603655,8.736143],[49.603689,8.736128],[49.603725,8.736112],[49.603771,8.736092],[49.603816,8.736145],[49.603843,8.736178],[49.603877,8.736219],[49.603894,8.736238],[49.603934,8.736286],[49.604002,8.736368],[49.604015,8.736421],[49.60404,8.736549],[49.60407,8.736647],[49.604084,8.736686],[49.604107,8.736811],[49.604118,8.736901],[49.604124,8.736932],[49.604131,8.736985],[49.60415,8.737014],[49.604196,8.737031],[49.604204,8.737081],[49.604212,8.737125],[49.604431,8.737058],[49.604512,8.737058],[49.604739,8.737106],[49.604814,8.737231],[49.604816,8.737326],[49.604821,8.737361],[49.604832,8.737389],[49.604863,8.73745],[49.604902,8.737508],[49.604933,8.737542],[49.604968,8.737568],[49.605017,8.737594],[49.605066,8.737611],[49.605175,8.737625],[49.605225,8.737618],[49.605273,8.737601],[49.605366,8.737559],[49.605538,8.737513],[49.605712,8.737501],[49.605812,8.73751],[49.606076,8.737573],[49.606177,8.737603],[49.606076,8.737573],[49.605973,8.738269],[49.605884,8.739042],[49.605859,8.739225],[49.605851,8.739507],[49.605835,8.739962],[49.605853,8.740313],[49.605881,8.740578],[49.605962,8.740644],[49.606084,8.740941],[49.606085,8.741103],[49.606145,8.741117],[49.606199,8.741149],[49.606512,8.741418],[49.606695,8.74156],[49.606657,8.741707],[49.606594,8.74202],[49.606552,8.742325],[49.606545,8.742362],[49.606533,8.742397],[49.606514,8.742437],[49.606482,8.742472],[49.606445,8.742495],[49.606378,8.742528],[49.606334,8.742558],[49.606317,8.742573],[49.606302,8.74259],[49.606287,8.742608],[49.606272,8.742631],[49.606261,8.742662],[49.606255,8.742694],[49.606252,8.742726],[49.606254,8.742755],[49.606272,8.742907],[49.606275,8.74295],[49.606275,8.742994],[49.606267,8.743072],[49.606235,8.743232],[49.606227,8.74327],[49.606217,8.743308],[49.606244,8.743327],[49.606323,8.743382],[49.606374,8.743438],[49.60646,8.743532],[49.6065,8.743586],[49.606626,8.743753],[49.606819,8.744063],[49.607003,8.744295],[49.60703,8.744322],[49.606977,8.744497],[49.606893,8.744897],[49.606809,8.745267],[49.606786,8.74539],[49.60675,8.745551],[49.606641,8.74609],[49.606617,8.746207],[49.606457,8.747],[49.606431,8.747125],[49.606305,8.747769],[49.60626,8.747939],[49.606103,8.748477],[49.605947,8.748843],[49.605857,8.749037],[49.605839,8.748984],[49.605831,8.748967],[49.605811,8.748907],[49.605778,8.748828],[49.605742,8.748753],[49.605682,8.748661],[49.605158,8.747929],[49.605682,8.748661],[49.605742,8.748753],[49.605778,8.748828],[49.605811,8.748907],[49.605831,8.748967],[49.605839,8.748984],[49.605857,8.749037],[49.605947,8.748843],[49.606103,8.748477],[49.60626,8.747939],[49.606211,8.747897],[49.605821,8.747619],[49.605784,8.747578],[49.605713,8.747496],[49.605565,8.747287],[49.60516,8.746693],[49.604779,8.746143],[49.604461,8.745685],[49.604415,8.745642],[49.60436,8.745635],[49.604302,8.745646],[49.604106,8.745724],[49.604049,8.745749],[49.604008,8.745757],[49.603944,8.745742],[49.6039,8.745716],[49.603817,8.7456],[49.603665,8.745386],[49.603364,8.744949],[49.602998,8.744445],[49.602952,8.74438],[49.602679,8.743997],[49.602227,8.743362],[49.60219,8.743311],[49.602156,8.743263],[49.602061,8.74313],[49.601749,8.742687],[49.601388,8.742176],[49.601088,8.741753],[49.60095,8.741524],[49.600919,8.74145],[49.600856,8.741204],[49.600763,8.740978],[49.600641,8.740772],[49.600586,8.740694],[49.600499,8.740571],[49.600412,8.740515],[49.600381,8.740442],[49.600367,8.740371],[49.600376,8.740277],[49.600479,8.740065],[49.600489,8.739992],[49.600491,8.739915],[49.600465,8.739926],[49.600463,8.739981],[49.600453,8.740039],[49.600436,8.740089],[49.600353,8.74026],[49.600339,8.740327],[49.600343,8.740483],[49.600327,8.740517],[49.600294,8.740566],[49.600276,8.740595],[49.600231,8.740649],[49.600167,8.740756],[49.600143,8.74078],[49.600117,8.740797],[49.600092,8.740799],[49.600066,8.740792],[49.59999,8.7407],[49.599657,8.740299],[49.599584,8.740193],[49.599528,8.740088],[49.599521,8.740096],[49.599492,8.74013],[49.599463,8.740163],[49.599452,8.740175],[49.599482,8.740245],[49.599482,8.740282],[49.599495,8.740308],[49.599497,8.740315],[49.599463,8.740336],[49.599351,8.740419],[49.599282,8.740474],[49.59919,8.740549],[49.598968,8.740718],[49.598833,8.740821],[49.598812,8.740856],[49.598806,8.74093],[49.59882,8.740993],[49.59891,8.741318],[49.598961,8.741509],[49.598996,8.741637],[49.598876,8.74201],[49.598847,8.742176],[49.598826,8.742341],[49.598806,8.742425],[49.598771,8.742519],[49.598725,8.742603],[49.598681,8.742659],[49.598636,8.742702],[49.598522,8.742775],[49.598396,8.742832],[49.598339,8.742843],[49.598284,8.742843],[49.598215,8.742825],[49.598155,8.74279],[49.598032,8.742686],[49.597964,8.742616],[49.597944,8.742595],[49.597854,8.742523],[49.597809,8.742708],[49.59777,8.742884],[49.59773,8.743088],[49.597698,8.743301],[49.597688,8.743399],[49.597682,8.743465],[49.59767,8.74368],[49.597659,8.743966],[49.597663,8.744336],[49.597663,8.744388],[49.597668,8.744523],[49.597674,8.74467],[49.59771,8.744925],[49.597728,8.745078],[49.59775,8.745186],[49.597776,8.745286],[49.597815,8.745394],[49.597854,8.745494],[49.597929,8.745657],[49.597854,8.745494],[49.597815,8.745394],[49.597776,8.745286],[49.59775,8.745186],[49.597728,8.745078],[49.59771,8.744925],[49.597674,8.74467],[49.597668,8.744523],[49.597663,8.744388],[49.597663,8.744336],[49.597659,8.743966],[49.59767,8.74368],[49.597682,8.743465],[49.597688,8.743399],[49.597698,8.743301],[49.59773,8.743088],[49.59777,8.742884],[49.597809,8.742708],[49.597854,8.742523],[49.597944,8.742595],[49.597964,8.742616],[49.598032,8.742686],[49.598155,8.74279],[49.598215,8.742825],[49.598284,8.742843],[49.598339,8.742843],[49.598396,8.742832],[49.598522,8.742775],[49.598636,8.742702],[49.598681,8.742659],[49.598725,8.742603],[49.598771,8.742519],[49.598806,8.742425],[49.598826,8.742341],[49.598847,8.742176],[49.598876,8.74201],[49.598996,8.741637],[49.598961,8.741509],[49.59891,8.741318],[49.59882,8.740993],[49.598806,8.74093],[49.598812,8.740856],[49.598833,8.740821],[49.598968,8.740718],[49.59919,8.740549],[49.599282,8.740474],[49.599351,8.740419],[49.599463,8.740336],[49.599497,8.740315],[49.599495,8.740308],[49.599482,8.740282],[49.599482,8.740245],[49.599452,8.740175],[49.599463,8.740163],[49.599492,8.74013],[49.599521,8.740096],[49.599528,8.740088],[49.599457,8.739918],[49.599308,8.739292],[49.599244,8.739028],[49.599168,8.738687],[49.599025,8.737985],[49.598978,8.73776],[49.598912,8.737527],[49.598913,8.737486],[49.598926,8.737442],[49.598939,8.737421],[49.598989,8.737428],[49.599181,8.737454],[49.599423,8.737428],[49.599572,8.737395],[49.599627,8.737383],[49.599731,8.737347],[49.599729,8.737307],[49.599725,8.73725],[49.599881,8.737217],[49.600042,8.737206],[49.600053,8.737203],[49.600107,8.737194],[49.600223,8.737143],[49.600248,8.737145],[49.60032,8.73712],[49.600359,8.737077],[49.600381,8.737011],[49.600397,8.736956],[49.600423,8.736867],[49.600455,8.736754],[49.600472,8.736689],[49.600486,8.736631],[49.600526,8.736582],[49.600552,8.73656],[49.600522,8.736318],[49.600502,8.736179],[49.600522,8.736318],[49.600552,8.73656],[49.600606,8.736528],[49.60146,8.736195],[49.601638,8.73614],[49.601727,8.736084],[49.601884,8.736046],[49.602426,8.73585],[49.602618,8.735797],[49.602841,8.735727],[49.602905,8.735698],[49.602945,8.735664],[49.602969,8.735622],[49.603012,8.735556],[49.603081,8.735489],[49.603218,8.735406],[49.603345,8.735318],[49.603357,8.735358],[49.603279,8.735413],[49.603391,8.73577],[49.603452,8.735982],[49.603445,8.736179],[49.603454,8.736187],[49.603488,8.736218],[49.6036,8.736168],[49.603655,8.736143],[49.603689,8.736128],[49.603725,8.736112],[49.603771,8.736092],[49.603816,8.736145],[49.603843,8.736178],[49.603877,8.736219],[49.603894,8.736238],[49.603934,8.736286],[49.604002,8.736368],[49.604015,8.736421],[49.60404,8.736549],[49.60407,8.736647],[49.604084,8.736686],[49.604107,8.736811],[49.604118,8.736901],[49.604124,8.736932],[49.604131,8.736985],[49.60415,8.737014],[49.604196,8.737031],[49.604204,8.737081],[49.604212,8.737125],[49.604431,8.737058],[49.604512,8.737058],[49.604739,8.737106],[49.604814,8.737231],[49.604816,8.737326],[49.604821,8.737361],[49.604832,8.737389],[49.604863,8.73745],[49.604902,8.737508],[49.604933,8.737542],[49.604968,8.737568],[49.605017,8.737594],[49.605066,8.737611],[49.605175,8.737625],[49.605225,8.737618],[49.605273,8.737601],[49.605366,8.737559],[49.605538,8.737513],[49.605712,8.737501],[49.605812,8.73751],[49.606076,8.737573],[49.606177,8.737603],[49.606076,8.737573],[49.605973,8.738269],[49.605884,8.739042],[49.605859,8.739225],[49.605851,8.739507],[49.605835,8.739962],[49.605853,8.740313],[49.605881,8.740578],[49.605962,8.740644],[49.606084,8.740941],[49.606085,8.741103],[49.606145,8.741117],[49.606199,8.741149],[49.606512,8.741418],[49.606695,8.74156],[49.606657,8.741707],[49.606594,8.74202],[49.606552,8.742325],[49.606545,8.742362],[49.606533,8.742397],[49.606514,8.742437],[49.606482,8.742472],[49.606445,8.742495],[49.606378,8.742528],[49.606334,8.742558],[49.606317,8.742573],[49.606302,8.74259],[49.606287,8.742608],[49.606272,8.742631],[49.606261,8.742662],[49.606255,8.742694],[49.606252,8.742726],[49.606254,8.742755],[49.606272,8.742907],[49.606275,8.74295],[49.606275,8.742994],[49.606267,8.743072],[49.606235,8.743232],[49.606227,8.74327],[49.606217,8.743308],[49.606244,8.743327],[49.606323,8.743382],[49.606374,8.743438],[49.60646,8.743532],[49.6065,8.743586],[49.606626,8.743753],[49.606819,8.744063],[49.607003,8.744295],[49.60703,8.744322],[49.606977,8.744497],[49.606893,8.744897],[49.606809,8.745267],[49.606786,8.74539],[49.60675,8.745551],[49.606641,8.74609],[49.606617,8.746207],[49.606457,8.747],[49.606431,8.747125],[49.606305,8.747769],[49.60626,8.747939],[49.606103,8.748477],[49.605947,8.748843],[49.605857,8.749037],[49.605839,8.748984],[49.605831,8.748967],[49.605811,8.748907],[49.605778,8.748828],[49.605742,8.748753],[49.605682,8.748661],[49.605158,8.747929],[49.605682,8.748661],[49.605742,8.748753],[49.605778,8.748828],[49.605811,8.748907],[49.605831,8.748967],[49.605839,8.748984],[49.605857,8.749037],[49.605947,8.748843],[49.606103,8.748477],[49.60626,8.747939],[49.606211,8.747897],[49.605821,8.747619],[49.605784,8.747578],[49.605713,8.747496],[49.605565,8.747287],[49.60516,8.746693],[49.604779,8.746143],[49.604461,8.745685],[49.604415,8.745642],[49.60436,8.745635],[49.604302,8.745646],[49.604106,8.745724],[49.604049,8.745749],[49.604008,8.745757],[49.603944,8.745742],[49.6039,8.745716],[49.603817,8.7456],[49.603665,8.745386],[49.603364,8.744949],[49.602998,8.744445],[49.602952,8.74438],[49.602679,8.743997],[49.602227,8.743362],[49.60219,8.743311],[49.602156,8.743263],[49.602061,8.74313],[49.601749,8.742687],[49.601388,8.742176],[49.601088,8.741753],[49.60095,8.741524],[49.600919,8.74145],[49.600856,8.741204],[49.600763,8.740978],[49.600641,8.740772],[49.600586,8.740694],[49.600499,8.740571],[49.600412,8.740515],[49.600381,8.740442],[49.600367,8.740371],[49.600376,8.740277],[49.600479,8.740065],[49.600489,8.739992],[49.600491,8.739915],[49.600465,8.739926],[49.600463,8.739981],[49.600453,8.740039],[49.600436,8.740089],[49.600353,8.74026],[49.600339,8.740327],[49.600343,8.740483],[49.600327,8.740517],[49.600294,8.740566],[49.600276,8.740595],[49.600231,8.740649],[49.600167,8.740756],[49.600143,8.74078],[49.600117,8.740797],[49.600092,8.740799],[49.600066,8.740792],[49.59999,8.7407],[49.599657,8.740299],[49.599584,8.740193],[49.599528,8.740088],[49.599521,8.740096],[49.599492,8.74013],[49.599463,8.740163],[49.599452,8.740175],[49.599482,8.740245],[49.599482,8.740282],[49.599495,8.740308],[49.599497,8.740315],[49.599463,8.740336],[49.599351,8.740419],[49.599282,8.740474],[49.59919,8.740549],[49.598968,8.740718],[49.598833,8.740821],[49.598812,8.740856],[49.598806,8.74093],[49.59882,8.740993],[49.59891,8.741318],[49.598961,8.741509],[49.598996,8.741637],[49.598876,8.74201],[49.598847,8.742176],[49.598826,8.742341],[49.598806,8.742425],[49.598771,8.742519],[49.598725,8.742603],[49.598681,8.742659],[49.598636,8.742702],[49.598522,8.742775],[49.598396,8.742832],[49.598339,8.742843],[49.598284,8.742843],[49.598215,8.742825],[49.598155,8.74279],[49.598032,8.742686],[49.597964,8.742616],[49.597944,8.742595],[49.597854,8.742523],[49.597809,8.742708],[49.59777,8.742884],[49.59773,8.743088],[49.597698,8.743301],[49.597688,8.743399],[49.597682,8.743465],[49.59767,8.74368],[49.597659,8.743966],[49.597663,8.744336],[49.597663,8.744388],[49.597668,8.744523],[49.597674,8.74467],[49.59771,8.744925],[49.597728,8.745078],[49.59775,8.745186],[49.597776,8.745286],[49.597815,8.745394],[49.597854,8.745494],[49.597929,8.745657],[49.597854,8.745494],[49.597815,8.745394],[49.597776,8.745286],[49.59775,8.745186],[49.597728,8.745078],[49.59771,8.744925],[49.597674,8.74467],[49.597668,8.744523],[49.597663,8.744388],[49.597663,8.744336],[49.597659,8.743966],[49.59767,8.74368],[49.597682,8.743465],[49.597688,8.743399],[49.597698,8.743301],[49.59773,8.743088],[49.59777,8.742884],[49.597809,8.742708],[49.597854,8.742523],[49.597944,8.742595],[49.597964,8.742616],[49.598032,8.742686],[49.598155,8.74279],[49.598215,8.742825],[49.598284,8.742843],[49.598339,8.742843],[49.598396,8.742832],[49.598522,8.742775],[49.598636,8.742702],[49.598681,8.742659],[49.598725,8.742603],[49.598771,8.742519],[49.598806,8.742425],[49.598826,8.742341],[49.598847,8.742176],[49.598876,8.74201],[49.598996,8.741637],[49.598961,8.741509],[49.59891,8.741318],[49.59882,8.740993],[49.598806,8.74093],[49.598812,8.740856],[49.598833,8.740821],[49.598968,8.740718],[49.59919,8.740549],[49.599282,8.740474],[49.599351,8.740419],[49.599463,8.740336],[49.599497,8.740315],[49.599495,8.740308],[49.599482,8.740282],[49.599482,8.740245],[49.599452,8.740175],[49.599463,8.740163],[49.599492,8.74013],[49.599521,8.740096],[49.599528,8.740088],[49.599457,8.739918],[49.599308,8.739292],[49.599244,8.739028],[49.599168,8.738687],[49.599025,8.737985],[49.598978,8.73776],[49.598912,8.737527],[49.598913,8.737486],[49.598926,8.737442],[49.598939,8.737421],[49.598989,8.737428],[49.599181,8.737454],[49.599423,8.737428],[49.599572,8.737395],[49.599627,8.737383],[49.599731,8.737347],[49.599729,8.737307],[49.599725,8.73725],[49.599881,8.737217],[49.600042,8.737206],[49.600053,8.737203],[49.600107,8.737194],[49.600223,8.737143],[49.600248,8.737145],[49.60032,8.73712],[49.600359,8.737077],[49.600381,8.737011],[49.600397,8.736956],[49.600423,8.736867],[49.600455,8.736754],[49.600472,8.736689],[49.600486,8.736631],[49.600526,8.736582],[49.600552,8.73656],[49.600522,8.736318],[49.600502,8.736179]]}];
  const titles = ['Platzrunde', 'Kurze Runde', 'Lange Runde'];
  const routes = tracks.map((track, i) => ({...track, title:titles[i]}));
  const media = {light:'./project696/maps/moerlenbach-light.svg', dark:'./project696/maps/moerlenbach-dark.svg'};
  const extent = [-1154,-997,1368,1556];
  const baseLatitude = 49.600, baseLongitude = 8.734, baseX = 72067, baseY = 111195;
  const palette = {
    light:{base:'#ecede6',grid:'#c2c9c4',ink:'#263c35',water:'#265b70',halo:'#f4f4eb',track:'#b83b17',trackHalo:'#fff9eb',ahead:'#5e706a'},
    dark:{base:'#172321',grid:'#354440',ink:'#e2ebe6',water:'#b5dbef',halo:'#172520',track:'var(--week-trail, #d6ff41)',trackHalo:'#15210c',ahead:'#90a69a'}
  };
  const labels = [
    [49.6008,8.7349,'Weschnitztalstadion','place'], [49.60424,8.72917,'Klein-Breitenbach','place'],
    [49.59871,8.73771,'Mörlenbach','town'],[49.60585,8.74388,'Weschnitz','water'],
    [49.59844,8.73035,'Weschnitz','water'],[49.60168,8.73445,'alla hopp!-Anlage','place'],
    [49.60391,8.73620,'Weschnitztalschule','place'],[49.60436,8.74175,'Schlesierstraße','road'],
    [49.60151,8.74334,'Fürther Straße','road'],[49.59917,8.73066,'Bonsweiherer Straße','road'],
    [49.60242,8.73591,'Schulstraße','road'],[49.59693,8.73943,'Weiherer Straße','road'],
    [49.60092,8.74145,'Industriestraße','road'],[49.60646,8.74512,'Weschnitzäcker','road'],
    [49.59763,8.73477,'Mörlenbach','water']
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const fixed=n=>Number(n).toFixed(2);
  const esc=s=>String(s).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
  const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;
  const project=p=>[(p[1]-baseLongitude)*baseX,-(p[0]-baseLatitude)*baseY];
  const pathData=points=>points.map(([x,y],i)=>(i?'L':'M')+fixed(x)+' '+fixed(y)).join('');
  function render(input, options={}) {
    const theme=options.theme==='light'?'light':'dark';
    const color={...palette[theme]};
    if (/^#[0-9a-f]{6}$/i.test(options.trackColor)) color.track=options.trackColor;
    const width=clamp(Number(options.width)||420,180,1800), height=clamp(Number(options.height)||228,75,700);
    // Each segment begins with a fresh point after pause, loss of GPS or reacquisition.
    const lists=Array.isArray(options.segments)?options.segments:[input];
    const segments=lists.filter(Array.isArray).map(pts=>pts.filter(valid)).filter(s=>s.length);
    const all=segments.flat(),live=!!options.live;
    if(!all.length) return '<div class="run-map-empty" role="status" style="display:grid;place-items:center;min-height:145px;background:'+color.base+';color:'+color.ink+'">Warte auf den ersten Standort …</div>';
    // Use the athlete's own latitude away from the offline sheet, including antimeridian crossings.
    const nearSheet=all.some(p=>{const [x,y]=project(p);return x>=extent[0]&&x<=extent[2]&&y>=extent[1]&&y<=extent[3];});
    const origin=nearSheet?[baseLatitude,baseLongitude]:all[0];
    const xMeters=nearSheet?baseX:baseY*Math.max(.001,Math.cos(origin[0]*Math.PI/180));
    const local=p=>nearSheet?project(p):[(((p[1]-origin[1])+540)%360-180)*xMeters,(origin[0]-p[0])*baseY];
    const cart=segments.map(seg=>seg.map(local));
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    for(const seg of cart)for(const [x,y] of seg){xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
    const padX=Math.min(36,width*.09),padY=Math.min(30,height*.16);
    const centerX=(xmax+xmin)/2, centerY=(ymax+ymin)/2;
    const minSide=live?135:240;
    const scale=Math.min((width-2*padX)/Math.max(xmax-xmin,minSide),(height-2*padY)/Math.max(ymax-ymin,minSide*.6));
    const onSheet=nearSheet;
    const outside=extent[0]>xmin||extent[2]<xmax||extent[1]>ymin||extent[3]<ymax;
    const px=x=>(x-centerX)*scale+width/2,py=y=>(y-centerY)*scale+height/2;
    const points=cart.map(seg=>seg.map(([x,y])=>[px(x),py(y)]));
    const progress=clamp(Number.isFinite(options.progress)?options.progress:1,0,1);
    let initial=points[0][0],last=initial,total=0;
    for(const seg of points)for(let i=1;i<seg.length;i++)total+=Math.hypot(seg[i][0]-seg[i-1][0],seg[i][1]-seg[i-1][1]);
    let remaining=total*progress,completed=[];
    for(const seg of points){
      let part=[seg[0]];
      for(let i=1;i<seg.length;i++){
        const a=seg[i-1],b=seg[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(remaining>=length||progress===1){part.push(b);remaining-=length;}
        else {const k=length?Math.max(0,remaining/length):0;part.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]);remaining=0;break;}
      }
      last=part[part.length-1];completed.push(part);if(remaining<=0&&progress<1)break;
    }
    const grid=[];
    for(let x=0;x<width;x+=26)grid.push('M'+x+' 0V'+height);
    for(let y=0;y<height;y+=26)grid.push('M0 '+y+'H'+width);
    const cover=onSheet?'<image href="'+esc(media[theme])+'" x="'+fixed(px(extent[0]))+'" y="'+fixed(py(extent[1]))+'" width="'+fixed((extent[2]-extent[0])*scale)+'" height="'+fixed((extent[3]-extent[1])*scale)+'" preserveAspectRatio="none"/>':'';
    const boxes=[],words=[];
    const collision=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
    if(onSheet)for(const [lat,lon,name,kind] of labels){
      const xy=project([lat,lon]),x=px(xy[0]),y=py(xy[1])-5, f=kind==='town'?13:kind==='place'?11:10;
      const half=name.length*f*.28+2,b=[x-half,y-f,x+half,y+4];
      if(b[0]<6||b[1]<6||b[2]>width-7||b[3]>height-22||boxes.some(slot=>collision(slot,b)))continue;
      boxes.push(b);words.push('<text x="'+fixed(x)+'" y="'+fixed(y)+'" text-anchor="middle" fill="'+(kind==='water'?color.water:color.ink)+'" stroke="'+color.halo+'" stroke-width="2.8" paint-order="stroke" font-size="'+f+'" font-weight="'+(kind==='place'||kind==='town'?700:550)+'" '+(kind==='water'?'font-style="italic"':'')+'>'+name+'</text>');
    }
    const ghosts=(options.overlays||[]).slice(0,12).map(pts=>pathData(pts.filter(valid).map(local).map(([x,y])=>[px(x),py(y)]))).filter(Boolean).map(shape=>'<path d="'+shape+'" stroke="'+(theme==='dark'?'#86ceff':'#385e78')+'" stroke-width="2.7" stroke-opacity=".85" stroke-dasharray="4 4" fill="none"/>').join('');
    const line=(shape,ink,size)=>'<path d="'+shape+'" stroke="'+ink+'" stroke-width="'+size+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    const route=points.map(pathData).join(''),done=completed.map(pathData).join('');
    const marker=(p,r,fill,border,bw)=>'<circle cx="'+fixed(p[0])+'" cy="'+fixed(p[1])+'" r="'+r+'" fill="'+fill+'" stroke="'+border+'" stroke-width="'+bw+'"/>';
    const ticks=[5,10,20,50,100,200,500,1000,2000,5000,10000,50000,100000];
    // Longitude is locally compressed to Mörlenbach's latitude; correct scale on distant GPS traces.
    const midLat=clamp(origin[0]-centerY/baseY,-89.94,89.94)*Math.PI/180;
    const metersPerPx=baseY*Math.cos(midLat)/(xMeters*scale);
    const metric=ticks.filter(m=>m/metersPerPx<=58).pop()||1;
    const bar=Math.min(width/3,metric/metersPerPx), unit=metric<1000?metric+' m':metric/1000+' km';
    const barY=height-8;
    const legend='<g fill="'+color.ink+'" stroke="'+color.halo+'" stroke-width="3" paint-order="stroke" font-size="9" font-weight="650"><text x="8" y="'+(barY-5)+'">'+unit+'</text><path d="M8 '+(barY-3)+'v3h'+fixed(bar)+'v-3" stroke="'+color.ink+'" fill="none" stroke-width="1.5"/><text x="'+(width-13)+'" y="16" text-anchor="middle">N</text><path fill="'+color.ink+'" stroke="none" d="M'+(width-13)+' 19l-3 8 3-2 3 2z"/></g>';
    const attribution=[];
    if(onSheet){
      attribution.push('<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>');
      attribution.push('<a href="./project696/maps/moerlenbach-daten.geojson.gz" download aria-label="Verwendete Kartendaten unter ODbL 1.0 herunterladen">Daten</a>');
      if(outside)attribution.push('<span>Teilweise außerhalb der Ortskarte</span>');
    }else attribution.push('<span>GPS-Spur außerhalb der Ortskarte</span>');
    if(outside||!onSheet){
      const fix=all[all.length-1];
      attribution.push('<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/#map=16/'+fix[0].toFixed(3)+'/'+fix[1].toFixed(3)+'">Umgebung bei OpenStreetMap öffnen</a>');
    }
    const bg=color.base;
    return '<figure class="run-map" style="margin:0;color:'+color.ink+';background:'+bg+';overflow:hidden"><svg viewBox="0 0 '+width+' '+height+'" style="display:block;width:100%;height:auto" role="img" aria-label="'+(onSheet?'Ortskarte Mörlenbach mit Laufstrecke':'Laufspur in GPS-Koordinaten')+'"><rect width="100%" height="100%" fill="'+bg+'"/><path d="'+grid.join('')+'" stroke="'+color.grid+'" stroke-width=".6"/>'+cover+'<g font-family="system-ui,sans-serif">'+words.join('')+'</g>'+
      ghosts+line(route,color.trackHalo,5.7)+(progress<1?line(route,color.ahead,2.4):'')+line(done,color.track,3.8)+marker(initial,4,color.trackHalo,color.track,2.5)+marker(last,5.2,color.track,'#fff',2.2)+'<g font-family="system-ui,sans-serif">'+legend+'</g></svg><figcaption class="p696-map-credit">'+attribution.join('')+'</figcaption></figure>';
  }
  window.P696RunMap={routes,media,render};
})();

const P696Gemeinsam=(()=>{
  const daten=new WeakMap(), T=P696Tracker;
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const km=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
  const api=(id,aktion,p={},uid=T.owner())=>T.rpc('p696_gemeinsam',{c:id,aktion,p},uid);
  let zeige=null,timer=0,folge=0,ausstehend=Promise.resolve();
  function lauf(id){
    const s=T.state(),r=s.run;
    return s.active&&r?.owner===T.owner()&&r.c===id?r.id:null;
  }
  function stop(sofort=false){
    if(!sofort&&(!zeige||lauf(zeige.c)===zeige.lauf))return;
    folge++;
    const alt=zeige;zeige=null;clearInterval(timer);timer=0;
    if(alt&&T.owner()===alt.uid)ausstehend=api(alt.c,'aus',{lauf:alt.lauf},alt.uid).catch(()=>false);
    return ausstehend;
  }
  async function start(id){
    const r=lauf(id),uid=T.owner();
    if(!r||!uid)throw Error('Starte zuerst die Aufzeichnung.');
    const ablauf=stop(true),token=++folge;
    await ablauf;
    if(token!==folge||lauf(id)!==r)throw Error('Die Aufzeichnung ist beendet.');
    const ok=await api(id,'an',{lauf:r},uid);
    if(!ok||token!==folge||lauf(id)!==r||T.owner()!==uid){
      if(ok&&T.owner()===uid&&(!zeige||zeige.lauf!==r))await api(id,'aus',{lauf:r},uid);
      throw Error('Die Aufzeichnung hat sich geändert. Prüfe deinen Lauf.');
    }
    const s={c:id,lauf:r,uid,wartet:false};zeige=s;
    timer=setInterval(async()=>{
      if(zeige!==s)return;
      if(lauf(id)!==r){stop(true);return;}
      if(s.wartet)return;
      s.wartet=true;
      try{if(!await api(id,'puls',{lauf:r},uid)&&zeige===s)stop(true);}
      catch{if(zeige===s)stop(true);}
      finally{s.wartet=false;}
    },20000);
  }
  window.addEventListener('p696track',()=>stop());
  async function refresh(d){
    if(!d?.id||!d.admin&&(!d.teilnahme||!d.darf||d.jugendschutz)){if(d)daten.delete(d);return;}
    const uid=T.owner();
    try{const x=await api(d.id,'stand',{},uid);if(uid===T.owner())daten.set(d,x||{});}
    catch{daten.delete(d);}
  }
  function namen(liste,anzahl){
    const sichtbar=liste.slice(0,anzahl);
    return sichtbar.map(r=>esc(r.name)).join(' · ')+(sichtbar.length<liste.length?' + '+(liste.length-sichtbar.length):'');
  }
  function besten(titel,liste,kompakt){
    const wer=namen(liste||[],kompakt?1:undefined);
    return '<div class="p696-best"><small>'+titel+'</small><b>'+(wer||'Noch offen')+'</b>'+
      (wer?'<span>'+km.format(liste[0].meter/1000)+' km</span>':'')+'</div>';
  }
  function praemienverlauf(wochen){
    if(!wochen?.length)return '';
    const datum=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'numeric'});
    const liste=wochen.map(w=>{
      const wer=w.gewinner.map(r=>esc(r.name)).join(' · ');
      const wert=wer?wer+' · '+km.format(w.gewinner[0].meter/1000)+' km':'Keine freigegebene Wertung';
      return '<li><small>Woche ab <time datetime="'+esc(w.montag)+'">'+datum.format(new Date(w.montag+'T12:00:00Z'))+
        '</time></small><br><b>'+esc(w.praemie)+'</b><br>'+wert+'</li>';
    });
    return '<h3>Frühere Wochenprämien</h3><ul>'+liste.join('')+'</ul>';
  }
  const knopf=(a,t,key='')=>'<button type="button" class="p696-btn" data-gem="'+a+'" data-karte="'+esc(key)+'">'+t+'</button>';
  function html(tab,d){
    const x=daten.get(d);
    if(!d?.id)return '';
    if(tab==='admin'&&d.admin){
      return '<details class="p696-block p696-gemadmin"><summary>Wochenprämie</summary><p>'+
        (x?.praemie?'Für diese Woche zugesagt: '+esc(x.praemie):'Für diese Woche ist noch keine Prämie zugesagt.')+
        '</p><label>Prämie für diese Woche<input name="gemTitel" maxlength="100" placeholder="Zum Beispiel 5 Weihnachtslose" value="'+esc(x?.praemie)+'"></label>'+
        '<label class="p696-check"><input type="checkbox" name="gemOk"> Die Vereinsleitung hat diese Prämie zugesagt.</label>'+
        knopf('praemie','Prämie bestätigen')+(x?.praemie?knopf('praemie_aus','Zusage zurücknehmen'):'')+'<p data-gem-info role="status"></p>'+praemienverlauf(x?.praemienverlauf)+'</details>';
    }
    if(!d.teilnahme||!d.darf||d.jugendschutz)return '';
    if(tab==='lauf'){
      const id=lauf(d.id);if(!id)return '';
      const an=zeige?.lauf===id&&zeige?.uid===T.owner(),meinLauf=x?.live?.find(r=>r.ich);
      const jubel=Number(meinLauf?.jubel||0);
      const applaus=an&&meinLauf?'<p role="status">'+(jubel===0?'Noch keine Anfeuerungen.':jubel===1?'Eine Person feuert dich an.':jubel+' Personen feuern dich an.')+'</p>':'';
      return '<section class="p696-block p696-gem"><h3>Dein Lauf im Club</h3><p>'+
        (an?'Dein Name ist für diesen Lauf im Club sichtbar.':'Erwachsene Teilnehmer können deinen Namen sehen und dich anfeuern, bis du pausierst oder den Lauf beendest. Deine Strecke bleibt privat.')+
        '</p>'+applaus+knopf(an?'aus':'an',an?'Live-Anzeige beenden':'Diesen Lauf mit Namen zeigen')+'<p data-gem-info role="status"></p></section>';
    }
    if(!['home','team'].includes(tab)||!x||!Array.isArray(x.live))return '';
    const kompakt=tab==='home';
    const fuehrung='<div class="p696-besten">'+besten('Tagesführung',x.tag,kompakt)+besten('Wochenführung',x.woche,kompakt)+
      besten('Gesamtführung',x.gesamt,kompakt)+'</div>'+
      ((x.vorwoche?.length||x.bester_lauf?.length)?'<div class="p696-besten">'+besten('Letzte Woche',x.vorwoche,kompakt)+
      besten('Längster Lauf',x.bester_lauf,kompakt)+'</div>':'');
    const praemie=x.praemie?'<p class="p696-wochenpreis">Wochenprämie · <b>'+esc(x.praemie)+'</b></p>':'';
    const anzahl='<h3>'+x.live.length+' Läufer live</h3>';
    if(kompakt)return '<section class="p696-block p696-gem">'+anzahl+(x.live.length?'<p>'+namen(x.live,2)+'</p>':'')+
      fuehrung+'<small>Die Woche zählt von Montag bis Sonntag.</small>'+praemie+'</section>';
    const personen=x.live.map(r=>'<li><span><b>'+esc(r.name)+'</b>'+(r.ich?' · Du':'')+
      '<small>'+Number(r.jubel)+' '+(Number(r.jubel)===1?'Anfeuerung':'Anfeuerungen')+'</small></span>'+
      (!r.ich&&!r.angefeuert?knopf('anfeuern','Anfeuern',r.karte):r.angefeuert?'<span class="p696-jubel">Angefeuert</span>':'')+'</li>').join('');
    return '<section class="p696-block p696-gem">'+anzahl+
      (personen?'<ul>'+personen+'</ul>':'<p>Gerade teilt niemand einen Live-Lauf.</p>')+
      fuehrung+'<small>Bestätigte Kilometer mit Namensfreigabe. Die Woche beginnt am Montag.</small>'+praemie+
      '<p data-gem-info role="status"></p></section>';
  }
  function bind(host,d,neu,msg){
    for(const b of host.querySelectorAll('[data-gem]'))b.onclick=async e=>{
      e.stopPropagation();
      const a=b.dataset.gem,box=b.closest('.p696-block'),info=box.querySelector('[data-gem-info]');
      b.disabled=true;
      try{
        if(a==='an')await start(d.id);
        else if(a==='aus'){
          const entfernt=await stop(true);
          if(entfernt===false){
            await neu(d.id);
            throw Error('Die Verbindung fehlt. Dein Name verschwindet spätestens 70 Sekunden nach der letzten Aktualisierung.');
          }
        }else if(a==='anfeuern')await api(d.id,a,{karte:b.dataset.karte});
        else if(a==='praemie'){
          const titel=box.querySelector('[name="gemTitel"]').value.trim();
          if(!titel||!box.querySelector('[name="gemOk"]').checked)throw Error('Gib die zugesagte Prämie ein und bestätige die Zusage.');
          await api(d.id,a,{titel,bestaetigt:true});
        }else if(a==='praemie_aus')await api(d.id,a);
        await neu(d.id);
      }catch(err){
        info.textContent=err?.message||'Die Änderung konnte nicht gespeichert werden. Versuche es erneut.';
        if(!info.isConnected&&msg)msg(info.textContent);
      }finally{b.disabled=false;}
    };
  }
  return {html,bind,refresh,stop};
})();

/* Laufbilder bleiben bis zum ausdrücklichen Teilen im eigenen Profil. */
const P696Laufpost = (() => {
  const states = new WeakMap();
  const api = (c, aktion, p = {}) => P696Tracker.rpc('p696_laufpost', {c, aktion, p});
  const owner = () => P696Tracker.owner();
  function node(tag, text, css) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (css) n.className = css;
    return n;
  }
  function button(label, fn, primary = false) {
    const b = node('button', label, 'p696-btn' + (primary ? ' primary' : ''));
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function figure(jpeg, run) {
    const f = node('figure', '', 'p696-runshot');
    const photo = node('img'); photo.src = jpeg; photo.alt = 'Foto nach dem Lauf';
    const caption = node('figcaption');
    const km = (Number(run.meter) / 1000).toLocaleString('de-DE', {maximumFractionDigits: 2});
    const seconds = Number(run.zeit);
    const time = Math.floor(seconds/60) + ':' + String(seconds % 60).padStart(2, '0');
    caption.append(node('b', km+' km'), node('span', time+' min in Bewegung'));
    f.append(photo, caption);
    return f;
  }
  function tick(label, checked = false) {
    const el = node('label', '', 'p696-check');
    const input = node('input'); input.type = 'checkbox'; input.checked = checked;
    el.append(input, document.createTextNode(label)); return {el, input};
  }
  function addImage(container, run, ctx) {
    const load = button('Laufbild anzeigen', async () => {
      if (!ctx.current() || load.disabled) return;
      load.disabled = true;
      try {
        const image = await ctx.readImage(run.id);
        if (!ctx.current() || !container.isConnected) return;
        if (!image.bild) {container.replaceChildren(); return;}
        container.replaceChildren(figure(image.bild, image));
      } catch {
        if (ctx.current() && load.isConnected) {load.disabled=false; load.textContent='Laufbild erneut laden';}
      }
    });
    container.append(load);
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(x=>x.isIntersecting)) {observer.disconnect(); load.click();}
      }, {root:ctx.body});
      observer.observe(container);
      ctx.observers.push(observer);
    }
  }
  async function editor(run, ctx, mission = false) {
    if (!ctx.current() || !ctx.d.foto || !ctx.d.teilen || ctx.d.jugendschutz || ctx.dlg.querySelector('.p696-sheet[open]')) return;
    const sub = node('dialog', '', 'p696-sheet p696-fotosheet');
    sub.setAttribute('aria-label','Dein Laufbild');
    const title = node('h3','Dein Laufbild');
    const close = button('Schließen',()=>sub.close());
    const pic = node('div'); const status = node('p'); status.setAttribute('role','status');
    const controls = node('div', '', 'p696-fotoaktionen');
    const shared = tick('Dieses Foto auch im Teamtreff zeigen. Das Team und die Vereinsleitung können es ansehen.');
    const check = ctx.state.kandidaten.includes(run.id) && !ctx.state.erreicht ? tick('Diesen Lauf für die 5-km-Wochenaufgabe eintragen (+3 XP).',mission) : null;
    const old = ctx.state.bilder[run.id]; shared.input.checked = !!old?.geteilt;
    let jpeg = null, version = 0, pending = !!old;
    const here = () => ctx.current() && sub.open && sub.isConnected;
    const fields = node('fieldset'); fields.className='p696-fotofelder';
    function picker(camera) {
      const label = node('label', camera ? 'Selfie aufnehmen' : 'Foto auswählen', 'p696-fotowahl');
      const input = node('input'); input.type='file'; input.accept='image/jpeg,image/png,image/webp';
      if (camera) input.setAttribute('capture','user');
      input.onchange = async () => {
        if (!here() || !input.files?.length) return;
        const token=++version; pending=true; save.disabled=true; status.textContent='Vorschau wird erstellt …';
        try {
          const value=await ctx.prepare(input.files[0]);
          if (token!==version || !here()) return;
          jpeg=value;pic.replaceChildren(figure(value,run));status.textContent='Deine Vorschau';
        } catch(e) {if(token===version&&here())status.textContent=e.message;}
        finally {if(token===version&&here()){pending=false;save.disabled=!jpeg&&!old;}}
      };
      label.append(input);return label;
    }
    const save = button('Speichern', async () => {
      if (!here() || pending || save.disabled) return;
      fields.disabled=true; save.disabled=true;
      try {
        const change={lauf:run.id,geteilt:shared.input.checked,wochencheck:!!check?.input.checked};
        if(jpeg)change.bild=jpeg;
        await api(ctx.d.id,jpeg?'speichern':'teilen',change);
        if(!here())return;
        sub.close(); await ctx.refresh(ctx.d.id);
      } catch(e){if(here()){fields.disabled=false;save.disabled=false;status.textContent=e.message;}}
    }, true);
    save.disabled=true;
    fields.append(picker(true),picker(false),shared.el);
    if(check)fields.append(check.el);
    controls.append(save,close);
    if(old){
      const remove=button('Foto löschen',()=>{
        remove.disabled=true;
        const confirm=button('Foto endgültig löschen',async()=>{
          if(!here()||confirm.disabled)return;
          confirm.disabled=true;fields.disabled=true;
          try {await api(ctx.d.id,'loeschen',{lauf:run.id});if(here()){sub.close();await ctx.refresh(ctx.d.id);}}
          catch(e){if(here()){confirm.disabled=false;fields.disabled=false;status.textContent=e.message;}}
        });
        controls.append(confirm);confirm.focus();
      });controls.append(remove);
    }
    sub.append(title,node('p','Wähle ein Bild von dir allein. Distanz und Zeit stammen aus deinem bestätigten Lauf.'),pic,fields,controls,status);
    sub.addEventListener('close',()=>{version++;sub.remove();},{once:true});
    ctx.dlg.append(sub);sub.showModal();
    if(old){
      try{
        const image=await api(ctx.d.id,'bild',{lauf:run.id});
        if(!here()||version)return;
        if(image.bild){pic.replaceChildren(figure(image.bild,image));save.disabled=false;}
      }catch(e){if(here()&&!version)status.textContent=e.message;}
      finally{if(!version)pending=false;}
    }
  }
  function missionCard(ctx) {
    const state=ctx.state, section=node('section','','p696-block p696-fuenfer');
    section.append(node('h3','Die 5-km-Runde'));
    const capable=ctx.d.foto && ctx.d.teilen && !ctx.d.jugendschutz;
    section.append(node('p',state.erreicht?'Diese Woche erledigt. Deine 3 XP sind im Punktekonto.':
      'Lauf diese Woche 5 km am Stück. Trag die bestätigte Runde hier ein und hol dir 3 XP.'+(capable?' Ein Zielfoto kannst du dazulegen.':'')));
    const choices=state.kandidaten.map(id=>(ctx.d.meine||[]).find(r=>r.id===id)).filter(Boolean);
    if(state.erreicht||!choices.length)return section;
    const label=node('label','Dein Lauf');const select=node('select');
    choices.forEach(run=>{
      const option=node('option',new Date(run.am).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit'})+' · '+
        (Number(run.meter)/1000).toLocaleString('de-DE',{maximumFractionDigits:2})+' km');
      option.value=run.id;select.append(option);
    });label.append(select);section.append(label);
    const actions=node('div','','p696-fotoaktionen');
    const add=button(capable?'Ohne Foto eintragen':'Lauf eintragen',async()=>{
      if(!ctx.current()||add.disabled)return;
      add.disabled=true;
      try{await api(ctx.d.id,'eintragen',{lauf:select.value});if(ctx.current())await ctx.refresh(ctx.d.id);}
      catch(e){if(ctx.current()){add.disabled=false;ctx.msg(e.message);}}
    },true);actions.append(add);
    if(capable)actions.append(button('Mit Zielfoto',()=>editor(choices.find(r=>r.id===select.value),ctx,true)));
    section.append(actions);return section;
  }
  function feedPhotos(list,shared,ctx){
    for(const slot of list.querySelectorAll('[data-p696-feedfoto]')){
      const id=slot.dataset.p696Feedfoto;
      if(shared(id))addImage(slot,{id},ctx);
    }
  }
  async function mount(dlg,d,tab,refresh,msg,prepare) {
    const prev=states.get(dlg);
    if(prev)prev.observers.forEach(o=>o.disconnect());
    const body=dlg.querySelector('.p696-body'), user=owner();
    const ctx={dlg,d,body,refresh,msg,prepare,observers:[],readImage:id=>api(d.id,'bild',{lauf:id}),current:()=>states.get(dlg)===ctx&&dlg.open&&body.isConnected&&owner()===user};
    states.set(dlg,ctx);
    if(!['profil','puls','locker','lauf'].includes(tab)||!d.teilnahme||!d.darf)return;
    const receipt=tab==='lauf'&&body.querySelector('.p696-result [data-go^="laufeintrag/"]');
    if(tab==='lauf'&&!receipt || tab==='puls'&&d.jugendschutz)return;
    try{
      const data=await api(d.id,'stand');if(!ctx.current())return;
      ctx.state=data;
      if(tab==='locker'){if(!d.spiel)body.querySelector('#p696weeks')?.after(missionCard(ctx));return;}
      if(tab==='puls'){
        feedPhotos(body,id=>data.bilder[id]?.geteilt,ctx);return;
      }
      if(d.jugendschutz)return;
      if(!d.foto||!d.teilen){
        const confirmed=(d.meine||[]).some(run=>run.status==='verified');
        const settings=button('Foto-Freigabe im Profil ansehen',()=>{
          if(!ctx.current())return;
          if(tab!=='profil')dlg.querySelector('[data-go="tab/profil"]')?.click();
          requestAnimationFrame(()=>dlg.querySelector('input[name="'+(d.teilen?'foto':'teilen')+'"]')?.focus());
        });
        if(receipt && (d.meine||[]).some(run=>run.status==='verified'&&run.id===receipt.dataset.go.split('/')[1]))receipt.after(settings);
        else if(tab==='profil'&&confirmed)body.querySelector('details[data-run-id]')?.before(settings);
        return;
      }
      for(const row of receipt?[receipt]:body.querySelectorAll('details[data-run-id]')){
        const id=receipt?row.dataset.go.split('/')[1]:row.dataset.runId;
        const run=(d.meine||[]).find(x=>x.id===id&&x.status==='verified');if(!run)continue;
        const edit=button(data.bilder[id]?'Mein Laufbild':'Selfie zum Lauf',()=>editor(run,ctx));
        if(receipt)row.after(edit);else row.append(edit);
      }
    }catch(error){if(ctx.current())msg(error.message||'Die Laufbilder konnten nicht geladen werden.');}
  }
  return {mount,feedPhotos};
})();

/* PROJECT 696 öffnet innerhalb der angemeldeten Vereins-App. */
const P696 = (() => {
  const T=P696Tracker,E=P696Engine, rpc=T.rpc;
  const localStand=uid=>'sv696/zustand/'+uid;
  const activePeriod=(stand,at=Date.now())=>stand?.teilnahme&&stand.darf&&at>=Date.parse(stand.start)&&at<=Date.parse(stand.ende);
  let lastLive='',queuedHome=null,lastReceipt=null;
  const esc=x=>String(x??'').replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt=(n,d=1)=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:d});
  const km=m=>fmt(m/1000,2), clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const date=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const deadline=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});
  const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date(t));
  const pad=n=>String(n).padStart(2,'0');
  const local=t=>{if(!t)return '';const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());};
  const action=(id,label,primary=false)=>'<button type="button" class="p696-btn '+(primary?'primary':'')+'" data-go="'+esc(id)+'">'+esc(label)+'</button>';
  const field=(title,name,value='',type='text',extra='')=>'<label>'+esc(title)+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
  const check=(name,title,on)=>'<label class="p696-check"><input type="checkbox" name="'+name+'" '+(on?'checked':'')+'>'+esc(title)+'</label>';
  const options=(xs,sel)=>xs.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+esc(t)+'</option>').join('');
  const select=(title,name,xs,sel)=>'<label>'+esc(title)+'<select aria-label="'+esc(title)+'" name="'+name+'">'+options(xs,sel)+'</select></label>';
  const stat=(v,t)=>'<div class="p696-stat"><b>'+v+'</b><span>'+esc(t)+'</span></div>';
  const photo=(r,portraits=photos)=>{
    const src=portraits[r.pid];
    const initials=(r.name||'?').trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('');
    return /^data:image\/(?:png|jpeg|webp);base64,/i.test(src||'')?'<img class="p696-avatar" src="'+esc(src)+'" alt="">':'<i class="p696-avatar" aria-hidden="true">'+esc(initials)+'</i>';
  };
  const sources={gps:'GPS-Aufzeichnung',ftms:'Bluetooth-Laufband',manuell:'Laufband per Hand mit Foto',healthkit:'Apple Health',healthconnect:'Health Connect',tcx:'TCX-Datei',gpx:'GPX-Datei'};
  const metals=['Sammlung','Bronze','Silber','Gold'];
  const marks={laeufe:'shoe',meter:'road',laengster:'peak',pack:'pack',wochen:'shield',indoor:'watch',wearable:'watch',ziel:'flag',dezember:'gift',frueh:'sun',spaet:'watch',neujahr:'sun','ROAD WARRIOR':'road',WOLFPACK:'pack','INDOOR ENGINE':'watch',CONSISTENCY:'shield','MISSION MASTER':'flag','TEAM SPIRIT':'pack'};
  function emblem(shape,tier='Bronze'){
    const tone=({Silver:'Silber',Elite:'Elite',Legendary:'Gold',Secret:'Secret'})[tier]||tier;
    const icons={shoe:0,road:0,bolt:1,watch:2,comeback:3,hero:7,
      extra:16,cheer:17,chance:18,pass:19,double:20,magnet:21,random:22,rocket:23,alpha:24,under:25,captain:26,santa:27,christmas:28,newyear:29,final:30,trophy:31,
      shield:8,pack:9,buddy:9,box:10,gift:10,peak:11,spaet:12,sun:13,flag:14,mission:14,key:15,lock:15};
    const i=Object.hasOwn(icons,shape)?icons[shape]:icons[marks[shape]]??(tone==='Gold'?7:6);
    return '<i class="p696-emblem sportThread '+(i>=16?'lockerThread ':i>=8?'clubThread ':'')+'tone-'+esc(tone)+'" aria-hidden="true" style="background-position:'+((i%4)*100/3)+'% '+(i>=16?Math.floor((i-16)/4)*100/3:i%8>=4?100:0)+'%"></i>';
  }
  let d=null,locker=null,admin=null,dlg=null,tab='team',notice='',busy=false,tabGeneration=0,queue=[],filter='meter',period='alle',mode='alle',teamFilter='alle';
  let season={},scores={},photos=Object.create(null),inputCache=new Map(),homeAt=0,homeUid='',month='',offline=false,openGeneration=0,viewOwner=null;
  const views=[['team','Club'],['lauf','Laufen'],['puls','Teamtreff'],['locker','Locker'],['profil','Profil']];
  const icons={
    team:'M3 19V9l9-6 9 6v10h-6v-6H9v6z',lauf:'m4 17 4-2 2-7 3 2 2 4 5 1 1 3H4z M14 6l2-3',
    puls:'M3 5h14v11H8l-5 4zm16 4h2v12l-4-3h-5',locker:'m4 7 8-4 8 4-8 4z M4 7v9l8 5 8-5V7 M12 11v10',
    profil:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21c1-8 15-8 16 0',
    trail:'m3 10 18-7-7 18-3-8z',boost:'m14 2-9 12h6l-1 8 9-13h-6z',
    patch:'m12 2 8 4v7c0 3-4 7-8 9-4-2-8-6-8-9V6z M9 9v5m3-5v5m3-5v5'
  };
  const icon=id=>'<svg class="p696-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
  const levelNames=['Rookie','Challenger','Fighter','Road Warrior','Machine','Elite Runner','Local Hero','Club Legend'];
  const levelSteps=[0,10,25,50,80,120,170,250];
  const weekTitles={runs:'Die zweite Runde',meters:'Zwölf für den Club',days:'Dranbleiben'};
  const weekKinds={trail:'Kartenfarbe',boost:'Laufbooster',patch:'Profilabzeichen'};
  const weekEffects={trail:'Färbt deine Laufspur auf der Karte.',boost:'Einmal 4 zusätzliche XP für den nächsten bestätigten Lauf.',patch:'Zeigt dein Abzeichen für drei Lauftage im Profil.'};
  let week=null,course=0,fixMessage='',gpsPending=0;
  const role=()=>typeof svRole==='function'?svRole():window.__SVBC_USER?.role;
  const clubBesuch=()=>role()==='admin'&&d?.admin===true&&!d.teilnahme;
  // 0.99.570 Spielschicht (465/466): In einer Spielrunde ersetzen Packs, Gold und Karten XP, Level, Locker, Serie, Duell und die übrigen Ranglisten.
  const spielRunde=()=>d?.spiel===true;
  const me=()=>T.owner();const verify=r=>r.status==='verified';
  const verified=()=>d.meine?.filter(verify)||[];
  const groupLabel=s=>({freigegeben:'Gruppenbonus freigegeben',pruefen:'Gruppenbonus in Prüfung',abgelehnt:'Gruppenbonus abgelehnt'})[s]||'';
  const stateLabel=s=>({verified:'Bestätigt',review:'In Prüfung',rejected:'Nicht gewertet'})[s]||s;
  function msg(s){notice=s;const n=dlg?.querySelector('#p696note');if(n)n.textContent=s;}
  function form(){const el=dlg.querySelector('form');return el?Object.fromEntries(new FormData(el)):{};}
  function section(t,body,id){return '<section class="p696-block"'+(id?' id="'+esc(id)+'"':'')+'><h3'+(id?' tabindex="-1"':'')+'>'+esc(t)+'</h3>'+body+'</section>';}
  function mountRunPresence(previous){
    const instrument=dlg.querySelector('#p696live')?.parentElement;
    if(!instrument||!window.svGeradeHier)return;
    const account=me(),cid=d.id,r=T.state(),rid=r.run?.id;
    const active=()=>{
      const state=T.state();
      return !!state.active&&state.run?.id===rid&&state.run?.c===cid&&tab==='lauf'&&me()===account;
    };
    if(!rid||!active()){previous?.querySelector('.sv-hier')?.stopHier?.();return}
    if(previous?.stillRunning?.()&&previous.querySelector('.sv-hier')){
      instrument.after(previous);return;
    }
    const place=document.createElement('div');
    place.dataset.runPresence='';place.stillRunning=active;
    instrument.after(place);
    window.svGeradeHier(place,account,'laufaktiv',cid,active);
  }
  function render(){
    if(!dlg?.open||!d||dlg.querySelector('.p696-sheet[open]'))return;
    stopLesefeed();
    const previousRun=dlg.querySelector('[data-run-presence]');
    if(d.jugendschutz){
      dlg.innerHTML='<header><button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></header><div class="p696-body"><p>Die Laufchallenge ist für Erwachsene. Deinen eigenen Lauf kannst du im Jugendbereich festhalten.</p></div>';
      return;
    }
    const member=d.teilnahme&&d.darf;
    const browsing=!offline&&clubBesuch();
    const tabs=offline?[['lauf','Laufen']]:views.filter(([id])=>(id==='team'||member||browsing)&&!(id==='locker'&&spielRunde()));
    const pack=!offline&&member&&!d.jugendschutz,manage=!offline&&d.admin;
    const pages={team:dashboard,lauf:tracker,pack:planner,puls:feed,profil:profile,locker:inventory,admin:management};
    if(!tabs.some(([id])=>id===tab)&&!(tab==='pack'&&pack)&&!(tab==='admin'&&manage))tab=tabs[0][0];
    const scroll=dlg.querySelector('.p696-body')?.scrollTop||0;
    const offeneUhr=dlg.querySelector('[data-uhr-menue][open]')?.dataset.uhrMenue;
    const toolbar=(id,title)=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+title+'</button>';
    dlg.style.setProperty('--week-trail',trailColor());
    if((tab==='team'||tab==='lauf')&&!offline)teamTicker();
    dlg.innerHTML='<header><span class="p696-brand"><i aria-hidden="true"></i>696 RUN CLUB</span><div class="p696-tools">'+(pack?toolbar('pack','Run Club'):'')+(manage?toolbar('admin','Leitung'):'')+'<button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></div></header>'+
      '<p id="p696note" role="status">'+esc(notice)+'</p><div class="p696-body"><form novalidate>'+(browsing&&['lauf','locker','profil'].includes(tab)?clubEinstieg(tab):(pages[tab]||dashboard)())+'<div data-gemeinsam-slot>'+(!offline?gemeinsamHtml(tab,d):'')+'</div></form>'+
      (!offline&&(member||(tab==='admin'&&manage))&&typeof P696Club!=='undefined'?P696Club.html(tab,d):'')+'</div>'+
      '<nav aria-label="Laufchallenge">'+tabs.map(([id,t])=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+icon(id)+esc(t)+'</button>').join('')+'</nav>';
    clearTimeout(setupTimer);stopGpsWatch?.();stopGpsWatch=null;
    if(dlg.querySelector('.p696-setup')){
      const hint=dlg.querySelector('[data-gps-access]');
      if(hint&&typeof P696Devices!=='undefined'&&P696Devices.watchGps){
        const owner=me(),key=setupKey(owner,d.id);
        stopGpsWatch=P696Devices.watchGps(state=>{
          if(!hint.isConnected||!dlg.open||owner!==me()||viewOwner!==owner||!d||key!==setupKey(owner,d.id)||T.state().run)return;
          if(state==='granted'){hint.hidden=true;return}
          if(state!=='denied'&&!(gpsGeprueft===key&&['prompt','prompt-with-rationale'].includes(state)))return;
          if(gpsGeprueft===key){
            gpsGeprueft='';fixMessage='';
            const fix=dlg.querySelector('#p696fix');if(fix)fix.textContent='';
            const start=dlg.querySelector('[data-go="start"]');if(start)start.textContent='GPS aktivieren und loslaufen';
          }
          hint.hidden=false;
        });
      }
      const jetzt=Date.now(),grenze=Date.parse(d.start)>jetzt?Date.parse(d.start):Date.parse(d.ende);
      setupTimer=setTimeout(()=>{
        if(!dlg.open||viewOwner!==me())return;
        const sub=dlg.querySelector('.p696-sheet[open]');
        if(sub)sub.addEventListener('close',render,{once:true});else render();
      },Math.min(Math.max(1,grenze-jetzt+1),2147483647));
    }
    if(tab==='admin'&&d?.admin&&!offline)winterProbe(dlg.querySelector('.wrDemo'));
    const uhrMenue=dlg.querySelector('[data-uhr-menue]');
    if(offeneUhr&&offeneUhr===uhrMenue?.dataset.uhrMenue)uhrMenue.open=true;
    dlg.querySelector('.p696-body').scrollTop=scroll;
    dlg.querySelector('form').onsubmit=e=>e.preventDefault();
    if(!offline&&((d.teilnahme&&d.darf)||(tab==='admin'&&d.admin))&&typeof P696Club!=='undefined')P696Club.bind(dlg,d,refresh,msg);
    else if(typeof P696Live!=='undefined')P696Live.bind(dlg,{...d,pack:false});
    if(!offline){
      gemeinsamBinden(dlg,d,refresh);
      if(member&&!d.jugendschutz&&tab==='lauf')mountRunPresence(previousRun);
      if(member&&!d.jugendschutz&&window.svSportFeed){
        const result=dlg.querySelector('.p696-result');
        const target=tab==='puls'?dlg.querySelector('.p696-body'):tab==='lauf'?result:null;
        if(target){
          if(tab==='lauf'&&activePeriod(d)&&typeof P696Club!=='undefined'&&P696Club.canPlan?.(d))
            target.insertAdjacentHTML('beforeend',action('tab/pack/plan','Nächsten Lauf planen'));
          const button=document.createElement('button'),account=me(),challenge=d.id;
          button.type='button';button.className='spFotoImpuls';
          button.textContent=tab==='lauf'?'Selfie im Teamfeed teilen →':'Teamfeed · Beitrag schreiben →';
          button.onclick=()=>window.svSportFeed(account,null,challenge);
          if(tab==='lauf')target.append(button);else target.prepend(button);
          window.svFeedBadge?.(button,account,null,challenge);
          if(tab==='puls'){
            const here=document.createElement('div');button.after(here);
            window.svGeradeHier?.(here,account,'lauf',challenge);
            const moving=document.createElement('div');here.after(moving);
            window.svGeradeHier?.(moving,account,'laufaktiv',challenge);
          }
        }
      }
      if(browsing&&tab==='puls')lesefeed(dlg.querySelector('[data-lesefeed]'),d.id);
      if(member&&typeof P696Laufpost!=='undefined')P696Laufpost.mount(dlg,d,tab,refresh,msg,rewardPhoto);
    }
  }
  const niceDay=s=>s?String(s).slice(0,10).split('-').reverse().join('.'):'';
  const picture=data=>typeof data==='string'&&data.length<=260000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data)?'<img alt="" class="p696-reward-picture" src="'+esc(data)+'">':'';
  function rewards(){
    const total=Number(d.team?.meter||0);
    return (season.belohnungen||[]).map(r=>{
      const unlocked=!!r.freitag,remaining=Math.max(0,r.meter-total),ratio=Math.min(100,total*100/Math.max(1,r.meter));
      const hints=(r.hinweise||[]).map(h=>'<li>'+esc(h.text)+'</li>').join('');
      return '<article class="p696-reward '+(unlocked?'unlocked':ratio>=75?'near':'locked')+'">'+picture(r.bild)+'<div class="p696-row">'+emblem(unlocked?'gift':'lock',unlocked?'Gold':'Silber')+
        '<div><small>'+esc(r.haupt?'MANNSCHAFTSBELOHNUNG':'ZWISCHENBELOHNUNG')+' · '+(unlocked?'FREIGESCHALTET':'GESPERRT')+'</small><h3>'+esc(r.titel||'Mystery Reward')+'</h3></div></div>'+
        (r.beschreibung?'<p>'+esc(r.beschreibung)+'</p>':'')+'<p>'+(unlocked?'Erreicht am '+niceDay(r.freitag)+' bei '+km(r.meter)+' km.':'Noch '+km(remaining)+' km bis zur Freischaltung bei '+km(r.meter)+' km.')+'</p>'+
        '<progress aria-label="Mannschaftsbelohnung bei '+km(r.meter)+' Kilometern" value="'+ratio+'" max="100"></progress>'+(hints?'<ul>'+hints+'</ul>':'')+'</article>';
    }).join('');
  }
  function ownHighlights(){
    const runs=verified(),distance=runs.reduce((v,r)=>v+r.meter,0),seconds=runs.reduce((v,r)=>v+r.zeit,0);
    const longest=runs.reduce((best,r)=>!best||r.meter>best.meter?r:best,null);
    const paceRuns=runs.filter(r=>r.meter>=3000&&r.zeit>0);
    const bestPace=paceRuns.length?Math.min(...paceRuns.map(r=>r.zeit*1000/r.meter)):null;
    return {runs,distance,seconds,longest,bestPace,activeDays:new Set(runs.map(r=>day(r.am))).size,pack:runs.reduce((v,r)=>v+Number(r.packmeter||0),0)};
  }
  function seasonRecap(){
    if(!season.beendet)return '';
    const team=d.team||{},recap=season.rueckblick||{},players=new Map();
    for(const r of d.sichtbar||[]){
      const p=players.get(r.pid)||{name:r.name,meter:0,pack:0,tage:new Set()};
      p.meter+=r.meter;p.pack+=Number(r.packmeter||0);p.tage.add(day(r.am));players.set(r.pid,p);
    }
    const leaders=(rows,val,fmtVal)=>{
      const best=rows.reduce((m,r)=>Math.max(m,val(r)),0);
      if(!best)return 'Keine veröffentlichte Wertung';
      const names=[...new Set(rows.filter(r=>val(r)===best).map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'de'));
      return esc(names.join(', '))+' · '+fmtVal(best);
    };
    const people=[...players.values()],rank=(a,key)=>a.filter(r=>r.art===key&&r.zeit==='alle'),ext=scores.rang||[];
    const awards=[['Distanz',leaders(people,r=>r.meter,n=>km(n)+' km')],['Gesamt-XP',leaders(rank(ext,'xp'),r=>r.wert,n=>fmt(n,2)+' XP')],
      ['Teamrunner',leaders(people,r=>r.pack,n=>km(n)+' km im Wolfpack')],['Regelmäßigkeit',leaders(people,r=>r.tage.size,n=>fmt(n)+' Lauftage')],
      ['Persönliche Verbesserung',leaders(rank(ext,'comeback'),r=>r.wert,n=>fmt(n,2)+' %')]];
    if(spielRunde())awards.splice(1);
    const weekly=(recap.wochen||[]).map(w=>'<li>Woche ab '+niceDay(w.woche)+' · '+esc(w.name)+' · '+fmt(w.xp,2)+' XP</li>').join('');
    const milestones=(recap.marken||[]).map(m=>'<li>'+km(m.meter)+' km · '+niceDay(m.tag)+'</li>').join('');
    const trophies=(recap.abzeichen||[]).map(b=>'<li class="p696-threadRow">'+emblem(b.titel,trophyTier(b))+esc(b.titel)+' · '+esc(trophyTier(b)||'Sammlung')+' · '+fmt(b.anzahl)+'×</li>').join('');
    const won=(season.belohnungen||[]).filter(r=>r.freitag).map(r=>'<li class="p696-threadRow">'+emblem('gift')+esc(r.titel)+' · '+km(r.meter)+' km</li>').join('');
    const list=(name,rows,empty)=>'<details><summary>'+name+'</summary>'+(rows?'<ul>'+rows+'</ul>':'<p>'+empty+'</p>')+'</details>';
    return section('Season Recap','<div class="p696-stats">'+stat(km(team.meter),'Mannschaftskilometer')+stat(fmt(team.anzahl),'bestätigte Läufe')+stat(fmt((team.zeit||0)/60,0),'Trainingsminuten')+stat(fmt(team.teamlaeufe),'Läufe mit Wolfpack-Abschnitt')+stat(fmt(team.aktive),'aktive Teilnehmer')+'</div>'+
      (d.jugendschutz?'':'<h4>Hall of Fame</h4><p>Diese Wertungen umfassen freigegebene Läufe von Erwachsenen. Gleichstände teilen den Platz.</p><dl class="p696-hall">'+awards.map(([name,v])=>'<dt>'+name+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+(spielRunde()?'':list('Weekly MVPs',weekly,'Keine freigegebene Wochenwertung.'))+list('Erreichte Abzeichen',trophies,'Keine freigegebenen Abzeichen.'))+
      list('Mannschaftsmeilensteine',milestones,'Noch kein Meilenstein erreicht.')+list('Freigeschaltete Belohnungen',won,'Keine Belohnung freigeschaltet.')+action('recap/16:9','Mannschaftsübersicht 16:9 speichern'));
  }
  function personalRecap(){
    if(!season.beendet)return '';
    const s=ownHighlights(),badges=trophiesForSeason(),longest=s.longest;
    return section('YOUR PROJECT 696 RECAP','<div class="p696-stats">'+stat(km(s.distance),'eigene Kilometer')+stat(s.runs.length,'bestätigte Läufe')+stat(fmt(s.seconds/60,0),'Trainingsminuten')+stat(s.activeDays,'Lauftage')+'</div>'+
      (longest?'<p>Längster Lauf · '+km(longest.meter)+' km am '+niceDay(day(longest.am))+'.</p>':'<p>Für dich wurde in dieser Challenge kein Lauf bestätigt.</p>')+
      (s.bestPace?'<p>Beste Pace ab 3 km · '+clock(s.bestPace)+' min/km.</p>':'')+
      (s.pack?'<p>'+km(s.pack)+' km bist du im Wolfpack gelaufen.</p>':'')+
      (badges.length?'<p class="p696-threadRow">'+emblem(badges[0].titel,trophyTier(badges[0]))+badges.length+' erreichte Abzeichen · zuletzt '+esc(badges[0].titel)+'.</p>':''));
  }
  function levelPanel(){
    if(spielRunde())return '';
    const xp=(locker?.konto||[]).reduce((sum,entry)=>sum+Number(entry.xp||0),0);
    const idx=Math.max(0,levelSteps.filter(v=>v<=xp).length-1),next=levelSteps[idx+1],base=levelSteps[idx];
    return '<section class="p696-level"><div class="p696-level-number sportRank" aria-hidden="true" style="background-position:'+(idx%4*100/3)+'% '+(idx>=4?100:0)+'%"></div><div><small>Level '+(idx+1)+'</small><h3>'+levelNames[idx]+'</h3>'+
      (next?'<progress aria-label="Fortschritt bis Level '+(idx+2)+'" max="'+(next-base)+'" value="'+Math.max(0,xp-base)+'"></progress>':'')+
      '<span>'+fmt(xp,2)+' XP'+(next?' · noch '+fmt(next-xp,2)+' XP bis '+levelNames[idx+1]:' · Höchstes Clublevel')+'</span></div></section>';
  }
  const safeColor=(value,fallback='#c4a4ff')=>/^#[\da-f]{6}$/i.test(value||'')?value:fallback;
  const equipped=slot=>(week?.items||[]).find(i=>i.slot===slot&&i.aktiv&&!i.eingesetzt);
  const trailColor=()=>safeColor(equipped('trail')?.color||(offline&&d?.spurfarbe),'#d6ff41');
  const gearArt=i=>'<span class="p696-threadGear" style="--thread:'+safeColor(i.color)+'">'+emblem(({trail:'shoe',boost:'bolt',patch:'hero'})[i.slot]||'shield')+'</span>';
  function weekMission(goal,full){
    const id=goal.id,item=goal.item,count=Math.min(Number(week.fortschritt?.[id])||0,goal.ziel),done=count>=goal.ziel;
    const amount=id==='meters'?km(count)+' / '+km(goal.ziel)+' km':fmt(count)+' / '+fmt(goal.ziel)+(id==='days'?' Lauftage':' Läufe');
    const pinned=week.fokus===id;
    return '<article class="p696-week-goal'+(done?' achieved':'')+'"><div class="p696-between"><b>'+esc(weekTitles[id])+'</b><small>'+fmt(goal.xp)+' XP</small></div><p>'+amount+(done?' · Erreicht':'')+'</p>'+
      '<progress aria-label="'+esc(weekTitles[id])+'" max="'+Number(goal.ziel)+'" value="'+count+'"></progress><div class="p696-gear">'+gearArt(item)+'<div><small>'+esc(weekKinds[item.slot])+'</small><b>'+esc(item.name)+'</b></div></div>'+
      (done?action('wochenfund/'+item.key,'Im Locker ansehen'):'')+
      (full?'<button type="button" class="p696-text-action" data-go="fokus/'+esc(id)+'" aria-pressed="'+pinned+'">'+(pinned?'Vom Club lösen':'Im Club anheften')+'</button>':'')+'</article>';
  }
  function currentWeekGoals(){return (week?.ziele||[]).filter(g=>Object.hasOwn(weekTitles,g.id)&&g.item&&Object.hasOwn(weekKinds,g.item.slot));}
  function weeklyLocker(){
    const goals=currentWeekGoals();
    if(!goals.length)return '';
    const items=(week.items||[]).filter(i=>Object.hasOwn(weekKinds,i.slot));
    const gear=items.map(i=>'<article class="p696-week-item" data-owned="'+esc(i.key)+'" tabindex="-1">'+gearArt(i)+'<div><small>'+esc(weekKinds[i.slot])+' · Woche ab '+esc(niceDay(i.woche))+'</small><h4>'+esc(i.name)+'</h4><p>'+weekEffects[i.slot]+'</p>'+
      (i.eingesetzt?'<b>Bereits eingesetzt</b>':i.slot==='boost'&&!i.aktiv&&!activePeriod(d)?'<small>'+(Date.now()>Date.parse(d.ende)?'Challenge beendet':'Ab Challenge-Start einsetzbar')+'</small>':'<button type="button" class="p696-btn" data-go="ausruesten/'+esc(i.key)+'" aria-pressed="'+!!i.aktiv+'">'+(i.aktiv?'Ablegen':i.slot==='boost'?'Für nächsten Lauf einsetzen':'Anlegen')+'</button>')+'</div></article>').join('');
    return '<section class="p696-block" id="p696weeks"><h3 tabindex="-1">Deine Wochenmissionen</h3><p>Woche ab '+esc(niceDay(week.woche))+' · Bestätigte Läufe zählen.</p><div class="p696-week-grid">'+goals.map(g=>weekMission(g,true)).join('')+'</div></section>'+
      '<section class="p696-block" id="p696collection"><h3 tabindex="-1">Deine Wochenitems</h3>'+(gear||'<p>Schließe eine Wochenmission ab. Hier kannst du die Belohnung anlegen.</p>')+'</section>';
  }
  function personalWeek(){
    if(spielRunde())return '';
    const goals=currentWeekGoals();
    const focus=goals.find(g=>g.id===week.fokus)||goals.find(g=>(week.fortschritt?.[g.id]||0)<g.ziel)||goals[0];
    return levelPanel()+(focus?'<section class="p696-club-mission"><div class="p696-between"><h3>Deine Mission</h3>'+action('wochenziele','Alle Missionen')+'</div>'+weekMission(focus,false)+'</section>':'');
  }
  function weekChart(){
    const days=[],runs=verified(),today=Date.parse(day(Date.now())+'T12:00Z');
    for(let i=6;i>=0;i--){const at=new Date(today-i*864e5),key=at.toISOString().slice(0,10);
      days.push({date:at.toLocaleDateString('de-DE',{timeZone:'UTC',weekday:'short'}),key,meters:runs.reduce((total,r)=>total+(day(r.am)===key?r.meter:0),0)});}
    const largest=Math.max(1000,...days.map(x=>x.meters));
    return section('Deine letzten sieben Tage','<div class="p696-week-chart">'+days.map(x=>'<div title="'+niceDay(x.key)+'"><b>'+km(x.meters)+'<small> km</small></b><i aria-hidden="true" style="height:'+Math.max(2,Math.round(42*x.meters/largest))+'px"></i><span>'+esc(x.date)+'</span></div>').join('')+'</div>');
  }
  // Der Server liefert nur das aktuell sichtbare Ziel. Beide Anzeigen nutzen denselben Stand.
  function teamZahl(stand){
    if(!stand||!Number.isFinite(stand.meter)||!(stand.ziel>0))return '<p>Der Kilometerstand ist gerade nicht verfügbar.</p>';
    const meter=stand.meter,ziel=stand.ziel,prozent=Math.min(100,Math.floor(meter*1000/ziel)/10);
    return (stand.stufe?'<small class="p696-etappe">Stufe '+esc(stand.stufe)+'</small>':'')+
      '<div class="p696-total">'+fmt(Math.floor(meter/10)/100,2)+' <small>km</small></div>'+
      '<p>von '+km(ziel)+' Mannschaftskilometern</p><progress max="100" value="'+prozent+'" aria-label="Gemeinsames Laufziel"></progress>'+
      '<small class="p696-proz" style="--run-pct:'+prozent+'%">'+fmt(prozent,1)+' %'+(meter>=ziel?' · Ziel erreicht':'')+'</small>'+duellHtml(stand)+serieHtml(stand);
  }
  /* 0.99.293: Mannschaftsduell (ohne Namen) und eigene Wochenserie aus p696_teamstand */
  function duellHtml(stand){
    const t=Array.isArray(stand?.teams)?stand.teams.filter(x=>x&&(x.team==='1'||x.team==='2')):[];
    if(t.length<2)return '';
    const a=t.find(x=>x.team==='1')||{},b=t.find(x=>x.team==='2')||{},ma=Number(a.meter)||0,mb=Number(b.meter)||0,sum=ma+mb;
    const anteil=sum>0?Math.round(ma*1000/sum)/10:50,vorn=ma===mb?'':(ma>mb?'Erste':'Zweite');
    return '<div class="p696-duell" aria-label="Mannschaftsduell"><div class="p696-duell-kopf"><span>Erste</span><b>Mannschaftsduell</b><span>Zweite</span></div>'+
      '<div class="p696-duell-balken"><i style="width:'+anteil+'%"></i></div>'+
      '<div class="p696-duell-zahlen"><span>'+km(ma)+' km · '+fmt(Number(a.laeufer)||0)+' Läufer</span><span>'+km(mb)+' km · '+fmt(Number(b.laeufer)||0)+' Läufer</span></div>'+
      (vorn?'<small class="p696-duell-vorn">'+vorn+' liegt '+km(Math.abs(ma-mb))+' km vorn</small>':'<small class="p696-duell-vorn">Gleichstand</small>')+'</div>';
  }
  function serieHtml(stand){
    const s=stand?.serie;if(!s||!Number.isFinite(s.wochen))return '';
    const fehlt=Math.max(0,(Number(s.noetig)||2)-(Number(s.diese_woche)||0)),schutz=Number(s.schutz)||0;
    const text=fehlt>0?'Noch '+fehlt+(fehlt===1?' Lauf':' Läufe')+' diese Woche für deine Serie.':'Diese Woche ist geschafft.';
    return '<div class="p696-serie"><b>'+fmt(s.wochen)+(s.wochen===1?' Woche':' Wochen')+' in Serie</b>'+
      (schutz>0?'<span class="p696-schutz">'+schutz+'× Serienschutz</span>':'')+'<small>'+text+' Alle 3 Wochen gibt es einen Serienschutz für eine verpasste Woche.</small></div>';
  }
  function teamAnzeige(stand){return '<div class="p696-teamzahl">'+teamZahl(stand)+'</div>';}
  function farbe(el,stand){if(el)el.dataset.laufstufe=String(stand?.stufe||1);}
  let homeModel=null;
  const socialAnsichten=new WeakMap();
  function gemeinsamHtml(view,stand){
    return typeof P696Gemeinsam==='undefined'?'':P696Gemeinsam.html(view,stand);
  }
  async function gemeinsamLaden(stand){
    if(typeof P696Gemeinsam!=='undefined'&&(stand?.teilnahme&&stand.darf||stand?.admin))await P696Gemeinsam.refresh(stand);
  }
  function gemeinsamBinden(host,stand,callback){
    if(typeof P696Gemeinsam!=='undefined')P696Gemeinsam.bind(host,stand,callback,msg);
  }
  function gemeinsamAnsicht(host,view,stand,callback){
    const wrapper=host?.querySelector('[data-gemeinsam-slot]');
    if(!wrapper)return;
    const html=gemeinsamHtml(view,stand);
    if(socialAnsichten.get(wrapper)===html)return;
    socialAnsichten.set(wrapper,html);
    wrapper.innerHTML=html;gemeinsamBinden(host,stand,callback);
  }
  let teamTimer=0,teamAbfrage=false;
  async function liveKilometer(dialogOnly=false){
    if(teamAbfrage||document.hidden||!navigator.onLine)return;
    const uid=me(),entry=document.getElementById('p696entry');
    if(entry?.dataset.end&&Date.parse(entry.dataset.end)<=Date.now())entry.remove();
    const banner=!dialogOnly&&queuedHome!==uid&&uid&&entry?.isConnected&&entry.dataset.owner===uid&&entry.offsetWidth?entry:null;
    const club=uid&&dlg?.open&&viewOwner===uid&&(tab==='team'||tab==='lauf'&&T.state().active)&&!offline&&(d?.darf||d?.admin)?d:null;
    const ids=new Set([banner?.dataset.challenge,club?.id].filter(Boolean));
    if(!ids.size){if(dialogOnly||queuedHome===uid)return;clearInterval(teamTimer);teamTimer=0;return;}
    teamAbfrage=true;
    try{
      for(const id of ids){
        const model=club?.id===id?club:homeModel?.id===id?homeModel:null;
        const [stand]=await Promise.all([rpc('p696_teamstand',{c:id}),gemeinsamLaden(model).catch(()=>{})]);
        if(me()!==uid||!navigator.onLine)return;
        if(!stand){if(banner?.dataset.challenge===id)banner.remove();if(club?.id===id&&d===club&&dlg?.open)await refresh(id);continue;}
        if(!Number.isFinite(stand.meter)||!(stand.ziel>0))continue;
        if(banner?.isConnected&&banner.dataset.challenge===id&&queuedHome!==uid&&banner.dataset.role===role()){
          const n=banner.querySelector('.p696-teamzahl');if(n&&JSON.stringify(homeModel?.stand)!==JSON.stringify(stand))n.innerHTML=teamZahl(stand);
          if(homeModel)homeModel.stand=stand;
          farbe(banner,stand);
          if(model)gemeinsamAnsicht(banner,'home',model,recheckHome);
        }
        if(club?.id===id&&dlg?.open&&d===club&&viewOwner===uid){
          d.stand=stand;farbe(dlg,stand);gemeinsamAnsicht(dlg,tab,d,refresh);
          const hero=dlg.querySelector('.p696-hero .p696-teamzahl');if(hero)hero.innerHTML=teamZahl(stand);
          const rest=dlg.querySelector('[data-laufrest]');if(rest)rest.textContent=km(Math.max(0,stand.ziel-stand.meter));
          const weg=dlg.querySelector('[data-laufweg]');if(weg)weg.innerHTML=teamWeg(stand);
        }
      }
    }catch(e){/* Beim nächsten Abruf erneut versuchen. */}finally{teamAbfrage=false;}
  }
  window.addEventListener('sv-health-open',()=>{
    const entry=document.getElementById('p696entry');
    if(entry?.dataset.owner!==me()||entry.dataset.role!==role())return;
    teamTicker();
    if(Date.now()-homeAt>15000){void recheckHome();return;}
    if(entry.dataset.ranks==='pending'&&homeModel){
      delete entry.dataset.ranks;
      const model=homeModel,owner=me();
      void gemeinsamLaden(model).then(()=>{
        if(owner!==me()||!entry.isConnected||entry.dataset.role!==role()||homeModel!==model||!navigator.onLine)return;
        gemeinsamAnsicht(entry,'home',model,recheckHome);
        entry.querySelector('[data-gemeinsam-slot]')?.removeAttribute('aria-busy');
      });
    }
  });
  function teamTicker(){if(!teamTimer)teamTimer=setInterval(liveKilometer,15000);}
  function teamWeg(stand){
    if(!stand)return '';
    const meter=stand.meter,ziel=stand.ziel;
    const marken=[...new Set([100000,200000,300000,400000,500000,600000].filter(n=>n<ziel).concat(ziel))];
    return '<div class="p696-marks">'+marken.map(n=>'<span class="'+(n<=meter?'on':'')+'">'+km(n)+'</span>').join('')+'</div><p>'+
      (meter>=ziel?'Das Team hat das Ziel erreicht.':'Noch '+km(ziel-meter)+' km bis zum gemeinsamen Ziel.')+'</p>';
  }
  function dashboard(){
    const t=d.team||{},stand=d.stand,remaining=stand?km(Math.max(0,stand.ziel-stand.meter)):'…',days=Math.max(0,(Date.parse(d.ende)-Date.now())/864e5);
    let h='<article class="p696-hero"><div class="p696-kicker">SV/BSC MÖRLENBACH</div><h2>'+esc(d.name)+'</h2>'+
      ((d.darf||d.admin)?teamAnzeige(stand):'')+(d.start?'<p class="p696-frist">bis '+esc(deadline(d.ende))+'</p>':'')+'</article>';
    if((d.wahl||[]).length>1)h+=select('Challenge','challenge',d.wahl.map(k=>[k.id,k.name]),d.id)+action('wechsel','Challenge anzeigen');
    if(d.teilnahme&&!d.darf)return h+section('Deine Teilnahme','<p>Deine Teilnahme ist derzeit gesperrt. Du kannst deine eigenen Daten exportieren oder löschen.</p>'+action('export','Meine Daten exportieren')+action('austreten','Teilnahme löschen'));
    if(!d.teilnahme){
      if(clubBesuch()){
        h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>')+rewards()+
          '<div class="p696-actions">'+(d.darf&&Date.now()<Date.parse(d.ende)?action('tab/lauf','Zum Laufstart',true):'')+action('tab/puls','Zum Teamtreff')+action('tab/profil','Mein Laufprofil')+'</div>';
        return h;
      }
      h+=beitritt();
      return h;
    }
    const setup=setupMoeglich();
    if(setup)h=laufSetup()+h;
    const runAction=T.state().run?action('tab/lauf','Zum offenen Lauf',true):setup?'':Date.now()>Date.parse(d.ende)?action('tab/profil','Meine Läufe ansehen',true):action('tab/lauf','Zur Startlinie',true);
    const invites=typeof P696Club==='undefined'?0:(d.treffen||[]).filter(t=>!t.dabei&&P696Club.round?.(d,t.id)?.eingeladen).length;
    h+='<div class="p696-actions">'+runAction+(!d.jugendschutz&&activePeriod(d)?action('tab/pack',invites?'Run Club · '+invites+(invites===1?' Einladung':' Einladungen'):'Run Club · Gemeinsam laufen'):'')+'</div>'+personalWeek()+weekChart()+
      '<div class="p696-stats">'+stat(fmt(t.aktive),'aktive Spieler')+stat(fmt(t.anzahl),'bestätigte Läufe')+stat('<span data-laufrest>'+remaining+'</span>','km bis zum Ziel')+stat(fmt(Math.ceil(days)),'Tage übrig')+'</div>';
    h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>');
    h+=rewards()+seasonRecap();
    return h+(d.jugendschutz?'':podium());
  }
  function beitritt(){
      if(d.jugendschutz)return '';
      else if(d.darf&&d.start&&Date.now()<Date.parse(d.ende))return section('Mitlaufen', '<p>Die Teilnahme ist freiwillig. Nach dem Beitritt kannst du hier GPS freigeben oder deine Sportuhr verbinden. Deine bestätigten Kilometer zählen zum Teamziel.</p><p>'+(d.jugendschutz?'Die Standortdaten dienen zur Distanzmessung. Der Verein speichert keine GPS-Spur von dir.':'Die Vereinsleitung kann deine GPS-Spur bei einer offenen Laufprüfung einsehen. Für deine GPS-Spuren und die einzelnen Messwerte beim gemeinsamen Laufbandtraining gilt ab Laufende eine Frist von '+(d.tage===1?'einem Tag':esc(d.tage)+' Tagen')+'. Danach endet der Zugriff. Der nächste stündliche Löschlauf entfernt die Messdaten.')+'</p><p>Du kannst deine Daten exportieren und deine Teilnahme jederzeit löschen.</p>'+
        check('consent',d.jugendschutz?'Ich möchte an dieser Challenge teilnehmen und stimme der Verarbeitung meiner Laufdaten zu.':'Ich stimme der Verarbeitung meiner Lauf- und Standortdaten für diese Challenge zu.',false)+(d.jugendschutz?'<p>Deine Läufe bleiben für andere Spieler verborgen. Deine Kilometer zählen zum Mannschaftsziel.</p>':check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',false)+check('pack','Meine Strecke für gemeinsame Abschnitte abgleichen',false))+action('beitritt','An der Challenge teilnehmen',true));
      else return section('Teilnahme', '<p>'+(!d.start?'Die Vereinsleitung legt zuerst den Start fest.':d.darf?'Die Teilnahme ist abgeschlossen.':'Diese Challenge ist für freigeschaltete Spieler der ausgewählten Mannschaften.')+'</p>');
  }
  function clubEinstieg(id){
    const titel={lauf:'Dein Lauf',locker:'The Locker',profil:window.__SVBC_USER?.name||'Mein Laufprofil'};
    const text={lauf:'Nach dem Beitritt kannst du deinen ersten GPS-Lauf starten. Deine Sportuhr kannst du gleich hier verbinden.',
      locker:'Mit deiner Teilnahme starten die Wochenaufgaben und deine Sammlung.',
      profil:'Nach deinem Beitritt kannst du im Club kommentieren und andere anfeuern. Einen Lauf brauchst du dafür nicht.'};
    let angebot=beitritt();
    if(!d.darf&&!d.jugendschutz&&d.id==='00000000-0696-4000-8000-000000000001')
      angebot=section('Eigene Teilnahme','<p>Für den Beitritt prüft die Leitung die Kaderzuordnung oder den Leitungszugang.</p>');
    return '<div class="p696-kicker">696 RUN CLUB</div><h2>'+esc(titel[id])+'</h2><p>'+text[id]+'</p>'+angebot;
  }
  function runMap(points,options={}){
    return window.P696RunMap?.render(points,{theme:'dark',height:218,trackColor:trailColor(),...options})||'';
  }
  function courseGuide(){
    const routes=window.P696RunMap?.routes;
    if(!routes?.length)return '';
    const route=routes[course]||routes[0];
    return '<details class="p696-courses"><summary>Streckenvorschläge in Mörlenbach</summary>'+
      select('Strecke ansehen','strecke',routes.map((r,i)=>[i,r.title+' · '+km(r.meters)+' km']),course)+
      '<div class="p696-map-frame" id="p696course">'+runMap(route.points)+'</div></details>';
  }
  function uhrQuellen(){
    const os=window.Capacitor?.getPlatform?.();
    if(os==='ios')return 'Apple Health liefert Läufe, die mit der Apple Watch aufgezeichnet wurden.';
    if(os==='android')return 'Health Connect unterstützt hier Lauftrainings aus Samsung Health, Fitbit und Google Fit.';
    return 'Unterstützt werden die Apple Watch auf dem iPhone sowie Samsung Health, Fitbit und Google Fit über Health Connect ab Android 14.';
  }
  const setupKey=(uid,c)=>'sv696/einrichtung/'+uid+'/'+c;
  let gpsGeprueft='',anleitungStatus=null,setupTimer=0,stopGpsWatch;
  function setupMoeglich(){
    return !!(d?.teilnahme&&d.darf&&d.start&&Date.now()<Date.parse(d.ende)&&!T.state().run);
  }
  function anleitungOffen(){
    const key=setupKey(me(),d.id);
    if(anleitungStatus?.key===key&&anleitungStatus.seit===d.mitglied_seit)return anleitungStatus.offen;
    try{return !d.mitglied_seit||localStorage.getItem(key)!==d.mitglied_seit;}catch(e){return true;}
  }
  function anleitungSetzen(offen){
    const key=setupKey(me(),d.id);
    anleitungStatus={key,seit:d.mitglied_seit,offen};
    try{if(offen)localStorage.removeItem(key);else if(d.mitglied_seit)localStorage.setItem(key,d.mitglied_seit);}catch(e){}
  }
  function laufSetup(){
    const offen=anleitungOffen(),aktiv=!!autoOption(me(),d.id),watch=!!T.bridge('Project696Health');
    const native=T.bridge('Project696Gps')||T.bridge('BackgroundGeolocation');
    const einmal=typeof navigator.geolocation?.getCurrentPosition==='function';
    const gps=!!native||einmal&&typeof navigator.geolocation?.watchPosition==='function';
    const geprueft=gpsGeprueft===setupKey(me(),d.id);
    const start=activePeriod(d)&&gps?(gpsPending===openGeneration?'<button type="button" class="p696-btn primary" disabled>Standort wird gesucht …</button>':action('start',geprueft?'Loslaufen':'GPS aktivieren und loslaufen',true)):'';
    const uhr=aktiv?'<details data-uhr-menue="'+esc(setupKey(me(),d.id)+'/'+tab)+'"><summary>Uhrenabgleich eingeschaltet</summary>'+uhrEinstellung()+'</details>':
      action(watch?'uhrverbinden':'uhrhilfe',watch?'Sportuhr verbinden':'Sportuhr einrichten');
    const status='<p data-gps-access hidden role="status">Für die Laufstrecke in den App-Einstellungen unter Standort „Genau“ und „Bei Nutzung der App“ wählen.</p><p id="p696fix" role="status">'+esc(fixMessage)+'</p>';
    let body;
    if(offen){
      const standort=einmal?action('gpsfreigabe',geprueft?'Standort erneut prüfen':'GPS freigeben'):'';
      body='<ol class="p696-setup-list"><li><div><b>Standort freigeben</b><p>'+
        (einmal?'Erlaube den genauen Standort. Dabei startet noch kein Lauf.':gps?'Dein Handy fragt beim Laufstart nach dem genauen Standort.':'Öffne den Club auf einem Handy mit GPS.')+
        (window.Capacitor?.getPlatform?.()==='android'?' Wähle „Genau“ und „Bei Nutzung der App“.':window.Capacitor?.getPlatform?.()==='ios'?' Wähle „Beim Verwenden der App“ und aktiviere „Genauer Standort“.':'')+
        '</p>'+standort+status+'</div></li><li><div><b>Mit Sportuhr laufen <small>Optional</small></b><p>'+
        (watch?'Erlaube den Zugriff auf deine Lauftrainings.':'Für Uhrenläufe brauchst du eine Vereins-App mit Uhrenanbindung.')+'</p>'+uhr+'</div></li></ol>'+start;
    }else{
      body='<div class="p696-actions">'+start+uhr+'</div>'+status;
    }
    const hinweis=start&&!native?'<p class="p696-displayhinweis">Beim Lauf im Browser muss das Display anbleiben. Die App hält es für dich an, sperr das Handy bitte nicht. Musik und andere Apps im Hintergrund gehen mit der Store-App.</p>':'';
    return '<section class="p696-start-card p696-setup" aria-label="Lauf einrichten"><h3>'+(offen?'Vor deinem ersten Lauf':'Dein Laufstart')+'</h3>'+body+hinweis+
      '<button type="button" class="p696-setup-toggle" data-go="anleitung" aria-expanded="'+offen+'">'+(offen?'Anleitung schließen':'Einrichtung ansehen')+'</button></section>';
  }
  function uhrEinstellung(){
    const plugin=T.bridge('Project696Health');
    if(!plugin)return '<p>'+uhrQuellen()+' Dafür brauchst du eine Vereins-App mit Uhrenanbindung.</p>';
    const aktiv=!!autoOption(me(),d.id);
    const vorbei=Date.now()>=Date.parse(d.ende);
    let knoepfe=aktiv||vorbei?action('health','Frühere Läufe auswählen'):action('uhrverbinden','Sportuhr verbinden',true);
    if(aktiv)knoepfe+=action('autoaus','Uhrenabgleich ausschalten');
    return '<p>'+uhrQuellen()+'</p>'+(aktiv&&!vorbei?'<p>Neue Läufe werden beim Öffnen des Laufclubs abgeglichen.</p>':'')+knoepfe;
  }
  function tracker(){
    const {run,active,signal}=T.state();
    const same=run?.c===d.id;
    const ended=same&&!active&&Date.now()>=T.recordingLimit(run,d.ende);
    let h='<div class="p696-kicker">696 RUN CLUB</div><h2>'+(same?(active?'Unterwegs':'Lauf pausiert'):'Dein Lauf')+'</h2>';
    if(!run&&lastReceipt?.owner===me()&&lastReceipt.c===d.id){
      const match=(d.meine||[]).find(x=>x.quelle===lastReceipt.source&&Math.abs(Date.parse(x.am)-Date.parse(lastReceipt.start))<1000);
      if(match){
        const credited=match.status==='verified';
        h+='<article class="p696-result"><div class="p696-kicker">Im Ziel · '+stateLabel(match.status)+'</div><h3>'+km(match.meter)+' km</h3><p>'+esc(sources[match.quelle])+' · '+clock(match.zeit)+' in Bewegung'+(credited?' · '+fmt(Number(match.basis)+Number(match.bonus),2)+' Lauf-XP':'')+'</p>'+
          (!credited&&match.gruende?.length?'<p>'+esc(match.gruende.join(' · '))+'</p>':'')+(match.id?action('laufeintrag/'+match.id,'Lauf im Profil ansehen'):action('tab/profil','Zum Profil'))+'</article>';
      }else if(queue.some(r=>r.data.quelle===lastReceipt.source&&r.data.beginn===lastReceipt.start)){
        h+='<article class="p696-result"><div class="p696-kicker">Im Ziel</div><h3>Lauf gespeichert</h3><p>Die Aufzeichnung liegt auf diesem Gerät und wartet auf die Übertragung.</p></article>';
      }
    }
    if(offline)h+='<p class="p696-offline">Offline · Gespeicherte Läufe werden mit der nächsten Verbindung übertragen.</p>';
    if(same){h+='<div id="p696route" class="p696-map-frame"></div><div class="p696-instrument"><span class="p696-state" role="status">'+(active?(run.data.punkte.length?'Aufzeichnung läuft':'Warte auf Standort'):'Pausiert')+'</span><strong id="p696dist">'+km(run.preview)+'</strong> km<div id="p696live"></div></div>'+
      (active&&!T.bridge('Project696Gps')&&!T.bridge('BackgroundGeolocation')?'<p>'+(T.state().wach?'Das Display bleibt während des Laufs an.':'Lass das Display an.')+' Wechselst du die App oder sperrst das Handy, misst der Browser nicht und diese Zeit zählt nicht. Nach 15 Minuten ohne Bewegung endet dein Lauf von selbst.</p>':'')+
      '<p id="p696gps">'+esc(signal)+'</p><div class="p696-actions">'+(active?action('pausieren','Pause',true):ended?'':action('start','Fortsetzen',true))+(run.data.punkte.length>1?action('fertig',ended?'Lauf speichern':'Lauf beenden',ended):'')+(!active?action('verwerfen','Verwerfen'):'')+'</div>';
    }else if(run)h+='<p>Für eine andere Challenge ist noch ein Lauf geöffnet.</p>'+action('laufwechsel','Zum offenen Lauf',true);
    else if(!d.start||Date.now()<Date.parse(d.start)||Date.now()>Date.parse(d.ende))h+='<p>'+(!d.start?'Der Start steht noch nicht fest.':Date.now()<Date.parse(d.start)?'Start am '+date(d.start):'Der Aufzeichnungszeitraum ist beendet.')+'</p>';
    if(setupMoeglich()){
      h+=laufSetup();
      if(activePeriod(d))h+='<details class="p696-courses"><summary>Laufband</summary>'+(P696Devices.available()?'<p>Laufband mit Bluetooth: verbinden, dann misst die App mit.</p>'+action('band','Laufband verbinden'):'')+'<p>Ohne Bluetooth: Trag Strecke und Zeit selbst ein und mach ein Foto vom Display. Das zählt, sobald die Vereinsleitung es bestätigt hat.</p>'+action('handlauf','Laufband ohne Bluetooth eintragen')+'</details>'+courseGuide();
    }else if(!run&&d.teilnahme&&d.darf&&Date.now()>=Date.parse(d.ende))h+=section('Meine Sportuhr',uhrEinstellung());
    if(same||!run&&activePeriod(d))h+='<details class="p696-courses"><summary>Kilometerfeedback</summary>'+check('hoeren','Kilometer ansagen',inputCache.get('hoeren'))+check('vibrieren','Kurz vibrieren',inputCache.get('vibrieren'))+'</details>';
    if(queue.length)h+=section('Auf diesem Gerät',queue.map(r=>'<p>'+esc(date(r.data.beginn))+' · '+(r.phase==='conflict'?'Prüfung nötig · ':'')+esc(r.error||'Wartet auf Übertragung')+'</p>'+action('entfernen/'+r.id,'Lokalen Eintrag verwerfen')).join('')+(queue.some(r=>r.phase==='queued')?action('sync','Erneut übertragen'):''));
    return h;
  }
  function live(){if(!dlg?.open||tab!=='lauf')return;const {run,signal}=T.state();if(!run)return;
    const set=(id,txt)=>{const el=dlg.querySelector(id);if(el)el.textContent=txt;};
    window.svLadeRing?.(dlg.querySelector('#p696live'),run.moving,T.state().active);
    set('#p696dist',km(run.preview));set('#p696gps',signal);
    set('#p696live',clock(run.moving||0)+' in Bewegung · '+(run.instant?clock(run.instant)+' min/km aktuell':'Warte auf Tempo')+(run.preview?' · Ø '+clock(run.moving*1000/run.preview)+' min/km':''));
    const host=dlg.querySelector('#p696route'),points=run.data.punkte;
    if(host&&host.dataset.count!==String(points.length)){
      const segments=[];
      let prev=null,line;
      for(const p of points){
        if(p[3]>45){prev=null;continue;}
        if(!prev||!E.segment(prev,p)){line=[];segments.push(line);}
        line.push([p[1],p[2]]);prev=p;
      }
      host.dataset.count=String(points.length);
      host.innerHTML=runMap([],{segments,live:true})||'<p>Deine Laufspur erscheint mit dem ersten Standort.</p>';
    }
  }
  function planner(){
    return '<div class="p696-kicker">Run Club</div><h2>Wer läuft mit?</h2>'+
      ((d.treffen||[]).map(t=>{
        const extra=typeof P696Club!=='undefined'?P696Club.round?.(d,t.id):null;
        const intro=[extra?.eingeladen&&!t.dabei&&'Du bist eingeladen',extra?.privat&&'Private Runde',extra?.ziel&&'Teamziel'].filter(Boolean).join(' · ');
        return section(date(t.am),(intro?'<div class="p696-kicker">'+esc(intro)+'</div>':'')+
          '<strong>'+esc(t.ort)+'</strong><p>'+km(t.km*1000)+' km · '+esc(t.tempo)+' · von '+esc(t.name)+'</p><p>'+esc(t.personen.join(', '))+'</p>'+
          (extra?.ziel?'<p>Für den Patch müssen mindestens zwei von euch die Strecke jeweils schaffen. Dein Lauf zählt mit Zusage und bestätigtem Start bis 30 Minuten vor oder nach dem Termin.</p>':'')+
          (t.dabei?'':'<p>Mit deiner Zusage sehen alle mit Zugang zur Runde deinen Namen.</p>')+
          action((t.dabei?'absagen/':'mitlaufen/')+t.id,t.dabei?'Absagen':'Mitlaufen',!t.dabei))
      }).join('')||'<p>Noch kein Lauf geplant. Wen nimmst du mit?</p>');
  }
  function pulseEvents(){
    if(d.jugendschutz)return '';
    const released=(season.belohnungen||[]).filter(r=>r.freitag).map(r=>({art:'belohnung',am:r.freitag+'T12:00Z',detail:r.titel}));
    const events=[...(scores.ereignisse||[]).filter(r=>r.art!=='belohnung'||!released.length),...released].sort((a,b)=>Date.parse(b.am)-Date.parse(a.am));
    const title={rekord:'Persönlicher Rekord',abzeichen:'Abzeichen',teamrun:'Gemeinsamer Lauf',wochenmvp:'Weekly MVP',meilenstein:'Mannschaftsmeilenstein',belohnung:'Mannschaftsbelohnung'};
    const detail=r=>({
      rekord:km(r.wert)+' km · '+r.detail,abzeichen:(metals[r.wert]?metals[r.wert]+' · ':'')+r.detail,teamrun:'Bestätigter Wolfpack-Abschnitt',
      wochenmvp:fmt(r.wert,2)+' XP in der abgeschlossenen Woche',meilenstein:km(r.wert)+' km erreicht',belohnung:r.detail
    })[r.art];
    const rows=events.map(r=>'<li class="p696-threadEvent">'+emblem(({rekord:'trophy',abzeichen:r.detail,teamrun:'buddy',wochenmvp:'hero',meilenstein:'flag',belohnung:'gift'})[r.art]||'shield')+'<span>'+esc(day(r.am).split('-').reverse().join('.'))+' · '+esc(title[r.art])+'</span><b>'+esc(r.name?r.name+' · '+detail(r):detail(r))+'</b></li>').join('');
    let body=rows?'<ul class="p696-events">'+rows+'</ul>':'<p>Noch keine Mannschaftsmeilensteine oder freigegebenen persönlichen Erfolge.</p>';
    if(d.teilen)body+='<details><summary>Meine Erfolge im Team Pulse</summary>'+check('pulseaktiv','Neue Rekorde, Abzeichen, Wochengewinne und gemeinsame Läufe mit meinem Namen veröffentlichen',scores.aktiv)+action('pulsewahl','Freigabe speichern')+'</details>';
    else body+='<p>Die Freigabe persönlicher Ereignisse steht dir nach der Namensfreigabe in deinem Profil zur Verfügung.</p>';
    return section('Im Verein',body);
  }
  function feed(){
    const t=d.team||{};return '<div class="p696-kicker">TEAM PULSE</div><h2>Heute im Team</h2><div class="p696-stats">'+stat(fmt(t.heute_aktiv),'heute gelaufen')+stat(km(t.heute),'km heute')+stat(km(t.woche),'km diese Woche')+stat(km(t.vorwoche),'km letzte Woche')+'</div><p>'+fmt(t.dabei)+' von '+fmt(t.mitglieder)+' Teilnehmern waren diese Woche dabei, '+fmt(t.erstmals)+' erstmals.</p>'+(d.teilnahme?pulseEvents():'')+
      (clubBesuch()?'<div data-lesefeed></div>':feedCards(d.sichtbar,{portraits:photos,moderate:d.admin}));
  }
  function feedCards(rows,{portraits,readOnly=false,moderate=false}){
    if(!rows?.length)return '<p>Hier erscheinen Läufe, die Mitspieler für das Team freigeben.</p>';
    return rows.slice(0,40).map(r=>{
      const reactions=readOnly?'':'<div class="p696-actions">'+['Stark','Respekt','Feuer','Maschine','Weiter so','Teamplayer'].map(a=>action('reagiere/'+r.id+'/'+a,a)).join('')+'</div>';
      const comments=r.kommentare.map(x=>'<p><b>'+esc(x.name)+'</b> '+esc(x.text)+(moderate&&!readOnly?action('moderieren/'+x.id,'Entfernen'):'')+'</p>').join('');
      const reply=readOnly?'':field('Kommentar','text'+r.id,'','text','maxlength="450"')+action('kommentar/'+r.id,'Kommentieren');
      return section(r.name,'<div data-p696-feedfoto="'+esc(r.id)+'"></div><div class="p696-row">'+photo(r,portraits)+'<b>'+km(r.meter)+' km</b><span>'+esc(date(r.am))+'</span></div><p>'+clock(r.zeit)+' · '+clock(r.zeit*1000/Math.max(1,r.meter))+' min/km · '+fmt(r.reaktionen)+' Reaktionen</p>'+reactions+comments+reply);
    }).join('');
  }

  let preview=null;
  function showFeed(c){
    const uid=me();
    if(!uid)return;
    preview?.close();
    const sheet=document.createElement('dialog');
    preview=sheet;
    sheet.className='p696';sheet.setAttribute('aria-label','Mannschaftsfeed aus Spielersicht');
    sheet.innerHTML='<header><span class="p696-brand"><i aria-hidden="true"></i>696 RUN CLUB</span><div class="p696-tools">'+action('leitung','Leitung')+'<button type="button" class="p696-close" aria-label="Schließen">×</button></div></header>'+
      '<div class="p696-body"><div class="p696-kicker">Spieleransicht · Nur lesen</div><h2>Heute im Team</h2><p role="status">Mannschaftsfeed wird geladen …</p><div data-beitraege></div></div>';
    const body=sheet.querySelector('.p696-body'),status=body.querySelector('[role=status]'),list=body.querySelector('[data-beitraege]');
    const current=()=>sheet.open&&preview===sheet&&me()===uid;
    sheet.querySelector('.p696-close').onclick=()=>sheet.close();
    sheet.querySelector('[data-go="leitung"]').onclick=()=>{
      if(!current())return;
      sheet.close();
      if(!(dlg?.open&&d?.id===c&&tab==='admin'))void open(c,'admin');
    };
    sheet.addEventListener('close',()=>{
      if(preview===sheet){stopLesefeed();preview=null;}
      sheet.remove();
    },{once:true});
    document.body.append(sheet);sheet.showModal();
    lesefeed(list,c,status);
  }
  let leseGeneration=0,leseObserver=[];
  function stopLesefeed(){
    leseGeneration++;
    leseObserver.forEach(o=>o.disconnect());leseObserver=[];
  }
  function lesefeed(list,c,status){
    if(!list)return;
    const sheet=list.closest('dialog'),body=list.closest('.p696-body'),uid=me();
    if(!status){status=document.createElement('p');status.setAttribute('role','status');list.before(status);}
    stopLesefeed();
    const generation=leseGeneration;
    const current=()=>generation===leseGeneration&&sheet.open&&list.isConnected&&uid===me();
    const read=lauf=>rpc('p696_spieleransicht',{c,lauf});
    async function load(){
      status.textContent='Mannschaftsfeed wird geladen …';
      try{
        const data=await read(null);
        if(!current())return;
        const teams=(data.teams||[]).map(t=>({'1':'Erste','2':'Zweite'})[t]||t);
        status.textContent=[data.name,teams.join(' und ')].filter(Boolean).join(' · ');
        list.innerHTML=feedCards(data.sichtbar,{readOnly:true,portraits:data.fotos||{}});
        P696Laufpost.feedPhotos(list,id=>!!data.bilder?.[id],{body,current,observers:leseObserver,readImage:read});
      }catch(error){
        if(!current())return;
        status.textContent=error.message||'Der Mannschaftsfeed konnte nicht geladen werden.';
        list.innerHTML=action('erneut','Erneut versuchen');
        list.querySelector('button').onclick=()=>{list.replaceChildren();void load();};
      }
    }
    void load();
  }
  function podium(){
    const mitMannschaft=new Set([...(d.sichtbar||[]),...(scores.rang||[])].map(r=>String(r.mannschaft)));
    const mehrereTeams=mitMannschaft.has('1')&&mitMannschaft.has('2');
    if(!mehrereTeams)teamFilter='alle';
    const spielWertungen=[['meter','Laufkilometer'],['five','5-km-Zeit'],['ten','10-km-Zeit']];
    if(spielRunde()&&!spielWertungen.some(([v])=>v===filter))filter='meter';
    const extended=['xp','comeback','hype','mvp'].includes(filter);
    const selectedPeriod=filter==='mvp'&&period==='alle'?'woche':period;
    const showMode=!extended||filter==='comeback';
    const selectedMode=filter==='comeback'&&mode==='uhr'?'alle':mode;
    const rows=new Map(), now=new Date(), weekday=(new Date(day(now)+'T12:00Z').getUTCDay()+6)%7;
    const monday=Date.parse(day(now)+'T12:00Z')-weekday*864e5;
    for(const r of extended?[]:d.sichtbar||[]){
      const diff=(Date.parse(day(r.am)+'T12:00Z')-monday)/864e5;
      if(period==='woche'&&diff<0||period==='letzte'&&(diff< -7||diff>=0)||mode==='innen'&&!r.indoor||mode==='aussen'&&r.indoor||mode==='uhr'&&!['healthkit','healthconnect'].includes(r.quelle)||teamFilter!=='alle'&&teamFilter!==String(r.mannschaft))continue;
      if(filter==='pace'&&r.meter<3000)continue;
      let timed=null;
      if(filter==='five'||filter==='ten'){
        const target=filter==='five'?5:10;
        if(r.meter<target*1000)continue;
        const split=new Map([[0,0],...(r.splits||[])]);
        for(const [n,t] of split)if(n*1000<=r.meter&&split.has(n-target)){
          const seconds=t-split.get(n-target);
          if(seconds>0&&(timed===null||seconds<timed))timed=seconds;
        }
        if(timed===null&&r.meter===target*1000)timed=r.zeit;
        if(!timed)continue;
      }
      const s=rows.get(r.pid)||{...r,m:0,sec:0,pack:0,xp:0,tage:new Set(),best:Infinity};
      s.m+=r.meter;s.sec+=r.zeit;s.pack+=Number(r.packmeter||0);s.xp+=Number(r.basis||0)+Number(r.bonus||0);s.tage.add(day(r.am));
      if(timed)s.best=Math.min(s.best,timed);
      rows.set(r.pid,s);
    }
    if(extended)for(const r of scores.rang||[]){
      if(r.art!==filter||r.zeit!==selectedPeriod||teamFilter!=='alle'&&teamFilter!==String(r.mannschaft))continue;
      if(filter==='comeback'&&(selectedMode==='innen'&&!r.indoor||selectedMode==='aussen'&&r.indoor))continue;
      const previous=rows.get(r.pid);
      if(!previous||r.wert>previous.wert)rows.set(r.pid,r);
    }
    const val=x=>extended?x.wert:({meter:x.m,xp:x.xp,pack:x.pack,tage:x.tage.size,pace:-x.sec*1000/x.m,five:-x.best,ten:-x.best})[filter];
    const label=x=>extended?fmt(x.wert,2)+(filter==='comeback'?' % · '+(x.indoor?'Indoor':'Outdoor'):filter==='hype'?'':' XP'):['pace','five','ten'].includes(filter)?clock(-val(x))+(filter==='pace'?' min/km':''):['meter','pack'].includes(filter)?km(val(x))+' km':fmt(val(x));
    const a=Array.from(rows.values()).sort((x,y)=>val(y)-val(x)||x.name.localeCompare(y.name,'de'));
    const info={
      comeback:'Je drei ältere und drei jüngere Trainingstage mit bestätigten Läufen von 3 bis 8 km. Die Verbesserung ergibt sich aus der mittleren Pace (Median). Indoor und Outdoor werden getrennt verglichen.',
      hype:'Jeder andere freigegebene Mitspieler, den du mit einer Reaktion oder einem Kommentar unterstützt, zählt einmal pro Kalenderwoche.',
      xp:'Alle verbuchten Challenge-XP zählen, auch aus Missionen, Items und Abzeichen.',
      mvp:'Weekly MVP ist, wer in einer Berliner Kalenderwoche die meisten verbuchten Challenge-XP gesammelt hat. Gleichstände teilen den Platz.'
    };
    const periods=[...(filter==='mvp'?[]:[['alle','Gesamte Challenge']]),['woche','Diese Woche'],['letzte','Letzte Woche']];
    const modes=[['alle','Alle'],['innen','Indoor'],['aussen','Outdoor'],...(extended?[]:[['uhr','Sportuhr']])];
    let place=0;
    const buddy=x=>{
      const score=x.pid&&(scores.rang||[]).find(r=>r.pid===x.pid&&r.art==='xp'&&r.zeit==='alle');
      const idx=score&&Number.isFinite(score.wert)?levelSteps.filter(v=>v<=score.wert).length-1:-1;
      const text=idx<0?'Kein Gesamtstand geteilt':'Level '+(idx+1)+' · '+esc(levelNames[idx])+' · '+fmt(score.wert,2)+' XP';
      return '<details class="svBuddy"><summary aria-label="Laufprofil von '+esc(x.name)+'">'+photo(x)+'</summary><div>'+
        (idx<0?'':'<i aria-hidden="true" style="background-position:'+idx%4*100/3+'% '+(idx>=4?100:0)+'%"></i>')+
        '<strong>'+esc(x.name)+'</strong><small>'+text+'</small></div></details>';
    };
    return section('Rangliste','<div class="p696-filters">'+select('Wertung','rang',spielRunde()?spielWertungen:[['meter','Laufkilometer'],['xp','Gesamt-XP'],['pack','Wolfpack-Kilometer'],['tage','Aktive Tage'],['pace','Pace ab 3 km'],['five','5-km-Zeit'],['ten','10-km-Zeit'],['comeback','Comeback'],['hype','Hype-Man'],['mvp','Weekly MVP']],filter)+select('Zeitraum','zeit',periods,selectedPeriod)+(showMode?select('Läufe','modus',modes,selectedMode):'')+(mehrereTeams?select('Mannschaft','mannschaft',[['alle','Beide'],['1','Erste'],['2','Zweite']],teamFilter):'')+'</div>'+(info[filter]?'<p>'+esc(info[filter])+'</p>':'')+
    (['five','ten'].includes(filter)?'<p>Gewertet wird der schnellste Abschnitt zwischen vollen Kilometern. Ein Lauf über exakt diese Distanz zählt auch mit seiner Gesamtzeit.</p>':'')+'<ol class="p696-ranks">'+a.map((x,i)=>'<li><span class="p696-position">'+(i&&val(a[i-1])===val(x)?place:(place=i+1))+'</span>'+buddy(x)+'<span>'+esc(x.name)+(x.meins?' · du':'')+'</span><b>'+label(x)+'</b></li>').join('')+'</ol>'+(!a.length?'<p>Für diese Auswahl gibt es noch keinen freigegebenen Lauf.</p>':''));
  }
  const monthLabel=stamp=>new Date(stamp+'-01T12:00Z').toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'});
  const moveMonth=(value,by)=>{const t=new Date(value+'-01T12:00Z');t.setUTCMonth(t.getUTCMonth()+by);return t.toISOString().slice(0,7);};
  function calendar(runs){
    if(!d.start)return '';
    const begin=day(d.start).slice(0,7),end=day(d.ende).slice(0,7);
    if(!month||month<begin||month>end){const today=day(Date.now()).slice(0,7);month=today<begin?begin:today>end?end:today;}
    const days=new Map();
    for(const run of runs){const key=day(run.am);days.set(key,(days.get(key)||0)+run.meter);}
    const first=new Date(month+'-01T12:00Z');
    const blanks=(first.getUTCDay()+6)%7,total=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    let cells='<span aria-hidden="true"></span>'.repeat(blanks);
    for(let i=1;i<=total;i++){
      const key=month+'-'+pad(i),value=days.get(key)||0;
      cells+='<span class="p696-day '+(value?'trained':'')+'" title="'+key+' · '+km(value)+' km"><b>'+i+'</b>'+(value?'<small>'+km(value)+' km</small>':'')+'</span>';
    }
    const nav=(dir,txt,disabled)=>'<button type="button" class="p696-btn" data-go="monat/'+dir+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
    return '<section class="p696-block" id="p696calendar"><h3>Trainingskalender</h3><div class="p696-between">'+nav('zurueck','Zurück',month<=begin)+'<b>'+monthLabel(month)+'</b>'+nav('weiter','Weiter',month>=end)+'</div><div class="p696-calendar">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(t=>'<small>'+t+'</small>').join('')+cells+'</div></section>';
  }
  function splitsTable(splits){
    if(!splits?.length)return '';
    return '<table class="p696-splits"><caption>Kilometerzeiten</caption><thead><tr><th>km</th><th>Abschnitt</th><th>Gesamt</th></tr></thead><tbody>'+splits.map(([n,s],i)=>'<tr><th>'+n+'</th><td>'+clock(s-(i?splits[i-1][1]:0))+'</td><td>'+clock(s)+'</td></tr>').join('')+'</tbody></table>';
  }
  const trophyTier=b=>b.titel==='PROJECT 696 GOLD'?'Gold':metals[b.stufe];
  function trophiesForSeason(){return (locker?.trophaeen||[]).filter(t=>t.challenge_id?t.challenge_id===d.id:t.challenge===d.name);}
  function showcase(){
    const choices=locker?.option?.liebling||[],awards=trophiesForSeason();
    return choices.map(name=>{const t=awards.filter(x=>x.titel===name).sort((a,b)=>b.stufe-a.stufe)[0];
      return t?'<div class="p696-show">'+emblem(name,trophyTier(t))+'<span>'+esc(name)+'</span></div>':'';}).join('');
  }
  function profile(){
    const runs=verified(),m=runs.reduce((a,r)=>a+r.meter,0),s=runs.reduce((a,r)=>a+r.zeit,0),xp=(locker?.konto||[]).reduce((a,r)=>a+Number(r.xp),0);
    const aktiv=runs.reduce((n,r)=>n+(window.svAktivXP?.(r.zeit).xp||0),0);
    const show=showcase(),patch=spielRunde()?null:equipped('patch');
    const monday=new Date(day(Date.now())+'T12:00Z');monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
    const week=runs.filter(r=>day(r.am)>=monday.toISOString().slice(0,10)).reduce((sum,r)=>sum+r.meter,0)/1000;
    const goal=d.wochenziel?section('Dein Wochenziel','<p>'+fmt(week,2)+' von '+fmt(d.wochenziel)+' km seit Montag.</p><progress aria-label="Dein Wochenziel" value="'+Math.min(week,d.wochenziel)+'" max="'+d.wochenziel+'"></progress>'):'';
    const name=window.__SVBC_USER?.name||window.SVBC?.user?.name||'Mein Laufprofil';
    const card='<article class="p696-player"><div class="p696-kicker">Dein Logbuch</div><h2>'+esc(name)+'</h2>'+
      (patch?'<div class="p696-gear p696-profile-patch">'+gearArt(patch)+'<div><b>'+esc(patch.name)+'</b><small>Woche ab '+esc(niceDay(patch.woche))+'</small></div></div>':'')+
      (show?'<div class="p696-showcase" aria-label="Meine Abzeichen">'+show+'</div>':'')+'</article>'+levelPanel()+
      (spielRunde()?'':'<details><summary>'+aktiv+' Aktiv-XP · Level '+(1+Math.floor(aktiv/100))+'</summary><p>Pro voller Bewegungsminute gibt es 1 XP. Nach zehn Minuten zählen fünf Minuten doppelt. Alle 100 Aktiv-XP steigt dein persönliches Level. Nur bestätigte Läufe zählen hier. Die Teamwertung bleibt gleich.</p></details>');
    const history=(d.meine||[]).map(r=>{
      const groups=Object.entries(r.gruppen||{}).map(([n,m])=>km(m)+' km mit '+esc(n)+' Läufern').join(' · ');
      return '<details data-run-id="'+esc(r.id)+'"><summary>'+esc(date(r.am))+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(sources[r.quelle]||r.quelle)+' · '+(r.indoor?'Indoor':'Outdoor')+' · '+clock(r.zeit)+' in Bewegung</p>'+(spielRunde()?(groups?'<p>'+groups+'</p>':''):'<p>'+fmt(r.basis)+' Basis-XP · '+fmt(r.bonus)+' Wolfpack-XP'+(groups?' · '+groups:'')+'</p>')+(r.gruppenhinweis||r.gruppe_status==='abgelehnt'?'<p>'+esc(groupLabel(r.gruppe_status))+' · '+esc(r.gruppenhinweis||'')+'</p>':'')+((r.gruende||[]).length?'<p>'+esc(r.gruende.join(' · '))+'</p>':'')+splitsTable(r.splits)+action('loeschen/'+r.id,'Lauf löschen')+'</details>';
    }).join('');
    const categories={basis:'Laufkilometer',wolfpack:'Wolfpack',mission:'Missionen',achievement:'Abzeichen',item:'Items',distanzitem:'Distanzbooster'};
    const ledger=new Map();
    for(const entry of locker?.konto||[])ledger.set(entry.art,(ledger.get(entry.art)||0)+Number(entry.xp));
    const breakdown=ledger.size?'<details><summary>Wie sich meine XP zusammensetzen</summary><dl class="p696-ledger">'+Array.from(ledger,([key,x])=>'<dt>'+esc(categories[key]||'Weitere Buchungen')+'</dt><dd>'+fmt(x,2)+' XP</dd>').join('')+'</dl></details>':'';
    const sharing=d.jugendschutz?'<p>Deine Laufdaten und dein Foto bleiben für andere Teilnehmer verborgen.</p>':check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',d.teilen)+check('foto','Mein Spielerfoto anzeigen und eigene Laufbilder ermöglichen',d.foto)+check('pack','Gemeinsame Strecken abgleichen',d.pack);
    return card+section('Meine Sportuhr',uhrEinstellung())+'<div class="p696-stats">'+stat(km(m),'km gelaufen')+stat(runs.length,'bestätigte Läufe')+stat(m?clock(s*1000/m):'–','Ø min/km')+(spielRunde()?'':stat(fmt(xp,2),'Challenge-XP'))+'</div>'+(spielRunde()?'':breakdown)+goal+calendar(runs)+
      section('Meine Läufe',history||'<p>Dein erster gespeicherter Lauf erscheint hier.</p>')+
      personalRecap()+section('Persönliche Grafik',check('grafikname','Meinen Namen in die Grafik aufnehmen',false)+action('recap/9:16','Story 9:16')+action('recap/4:5','Beitrag 4:5')+action('recap/1:1','Quadrat 1:1'))+
      section('Deine Einstellungen',sharing+field('Freiwilliges Wochenziel in km · 0 schaltet es aus','wochenziel',d.wochenziel||0,'number','min="0" max="200"')+action('einstellungen','Einstellungen speichern')+action('export','Meine Daten exportieren')+action('austreten','Teilnahme und Daten löschen'));
  }
  function inventory(){
    if(!locker)return '<p>Das Inventar ist mit Verbindung zum Vereinsserver verfügbar.</p>';
    const boxes=locker.boxen||[], trophies=locker.trophaeen||[], picks=locker.option?.liebling||[];
    const next=9600-verified().reduce((a,r)=>a+r.meter,0)%9600;
    const boxCard=b=>{
      const reason=b.herkunft||({distanz:'Kilometerbox',woche:'Trainingsserie',wichteln:'Geschenk',key:'Golden Key'})[String(b.grund).split('/')[0]]||'Vereinschallenge';
      const moves=!b.gueltig?'Nach einer Laufkorrektur zurückgenommen':!b.offen?action('oeffnen/'+b.id,'Box öffnen',true):b.aktiv?'Ausgerüstet':b.aktiviert?'Eingesetzt am '+date(b.aktiviert):Date.now()>Date.parse(d.ende)?'Challenge beendet':action('item/'+b.id,'Item einsetzen')+(!d.jugendschutz?action('geben/'+b.id,'Verschenken'):'');
      return '<article class="p696-item">'+emblem(b.item?.code||'box',b.stufe)+'<small>'+esc(b.stufe)+' · '+esc(reason)+'</small><h3>'+esc(b.item?.titel||'Mystery Box')+'</h3>'+(b.item?'<p>'+esc(b.item.zweck)+'</p>':'')+'<div class="p696-item-actions">'+moves+'</div></article>';
    };
    const active=boxes.filter(b=>b.gueltig&&b.aktiv);
    const equipped=active.length?section('Ausgerüstete Booster','<div class="p696-equipped">'+active.map(b=>'<article>'+emblem(b.item?.code||'bolt',b.stufe)+'<div><b>'+esc(b.item?.titel)+'</b><p>'+esc(b.item?.zweck)+'</p></div></article>').join('')+'</div>'):'';
    const missionCard=m=>'<article class="p696-mission"><h4>'+esc(m.titel)+'</h4><p>'+fmt(m.stand)+' von '+fmt(m.ziel)+' · '+fmt(m.xp)+' XP · bis '+date(m.ende)+'</p><progress aria-label="'+esc(m.titel)+'" value="'+Math.min(m.stand,m.ziel)+'" max="'+m.ziel+'"></progress></article>';
    const brief=(v,metric)=>['meter','laengster','indoor','outdoor','pack_meter'].includes(metric)?km(v)+' km':fmt(v);
    const awards=(d.abzeichen||[]).map(b=>{
      const secret=b.stufe==='Secret'&&!b.merkmal,earned=b.stand>=b.ziel;
      return '<article class="p696-medal '+(earned?'earned':'')+'">'+emblem(secret?'lock':b.merkmal,b.stufe)+'<small>'+esc(b.stufe)+'</small><h4>'+esc(b.titel)+'</h4>'+(secret?'<p>Wird beim Erreichen enthüllt.</p>':'<p>'+brief(b.stand,b.merkmal)+' / '+brief(b.ziel,b.merkmal)+(earned?' · Erreicht':'')+'</p><progress aria-label="'+esc(b.titel)+'" value="'+b.stand+'" max="'+b.ziel+'"></progress>')+'</article>';
    }).join('');
    const suggestions=(locker.partner_vorschlaege||[]).map(v=>{
      const open=v.status==='offen';
      const response=v.empfangen&&open?action('partner_annehmen/'+v.id,'Vorschlag annehmen')+action('partner_ablehnen/'+v.id,'Ablehnen'):'';
      return '<article><b>'+esc(v.name)+'</b><p>'+date(v.ab)+' bis '+date(v.bis)+' · '+esc(v.status)+'</p>'+response+'</article>';
    }).join('');
    const favorites=[...new Set(trophiesForSeason().map(b=>b.titel))];
    const tierRows=(locker.stufen||[]).map(t=>'<article class="p696-medal '+(t.stand>=t.ziel?'earned':'')+'">'+emblem(t.titel,metals[t.stufe])+'<small>'+esc(metals[t.stufe])+'</small><h4>'+esc(t.titel)+'</h4><p>'+(['ROAD WARRIOR','INDOOR ENGINE'].includes(t.titel)?km(t.stand)+' / '+km(t.ziel)+' km':fmt(t.stand)+' / '+fmt(t.ziel))+' · '+fmt(t.xp)+' XP</p><progress aria-label="'+esc(t.titel)+'" value="'+Math.min(t.stand,t.ziel)+'" max="'+t.ziel+'"></progress></article>').join('');
    const archive=trophies.map(b=>'<li>'+emblem(b.titel,trophyTier(b))+'<span><b>'+esc(b.titel)+'</b><br>'+esc(trophyTier(b))+' · '+esc(b.challenge)+' · '+date(b.am)+'</span></li>').join('');
    return '<div class="p696-kicker">696 RUN CLUB</div><h2>The Locker</h2>'+(globalThis.svSportRewards?.('lauf',d)||'')+(typeof P696Club!=='undefined'?P696Club.patch?.(d)||'':'')+'<article class="p696-boxrun">'+emblem('box','Gold')+'<div><b>Nächste Kilometerbox</b><p>Noch '+km(next)+' km. Bestätigte Läufe zählen zusammen.</p><progress aria-label="Nächste Kilometerbox" value="'+(9600-next)+'" max="9600"></progress></div></article>'+
      '<div class="p696-actions p696-lock-links" role="group" aria-label="Im Locker">'+(currentWeekGoals().length?action('lockerbereich/collection','Wochenitems'):'')+action('lockerbereich/boxes','Boxen')+action('lockerbereich/trophies','Trophäen')+'</div>'+
      weeklyLocker()+equipped+(suggestions?section('Vorgeschlagene Laufpartner',suggestions):'')+section('Mein Inventar',boxes.length?'<div class="p696-items">'+boxes.map(boxCard).join('')+'</div>':'<p>Nach deinen ersten 9,6 km kannst du hier deine Kilometerbox öffnen.</p>','p696boxes')+
      section('Missionen des Vereins',(locker.missionen||[]).map(missionCard).join('')||'<p>Der Verein hat gerade keine zusätzliche Mission ausgeschrieben.</p>')+
      section('Trophy Room','<div class="p696-items">'+awards+'</div>'+(tierRows?'<details><summary>Bronze-, Silber- und Goldserien</summary><div class="p696-items">'+tierRows+'</div></details>':'')+
        (archive?'<details><summary>Gewonnene Trophäen · '+trophies.length+'</summary><ul class="p696-archive">'+archive+'</ul></details>':'')+
        (favorites.length?'<fieldset><legend>Showcase im Profil · bis zu drei Trophäen</legend>'+favorites.map((t,i)=>'<label class="p696-check"><input type="checkbox" name="fav'+i+'" value="'+esc(t)+'" '+(picks.includes(t)?'checked':'')+'>'+esc(t)+'</label>').join('')+action('favoriten','Showcase speichern')+'</fieldset>':''),'p696trophies')+
      (d.jugendschutz?section('Deine Kilometerboxen','<p>Deine Boxen enthalten feste Items. In der ersten Kilometerbox steckt Extra Mile.</p>'):section('Boxen nach deinem Geschmack',check('zufall','Zufällige Inhalte einschalten',locker.option?.zufall)+'<p>Standardmäßig bekommst du feste Items. In deiner ersten Kilometerbox steckt dann Extra Mile.</p>'+action('option','Auswahl speichern')+
        '<details><summary>Chancen für Bronze, Silber und Gold</summary>'+Object.entries(locker.chancen||{}).map(([k,v])=>'<p>'+esc(({neutral:'Neue und kleine Gruppen',vorn:'Führungsgruppe',mitte:'Mittelfeld',aufholen:'Unteres Viertel'})[k])+' · '+v.map(n=>n+' %').join(' / ')+'</p>').join('')+'</details>'));
  }
  // Ausschließlich lokale Vorschau. Keine Übernahme von Mitgliedern oder Trainingsdaten.
  function winterProbe(host){
    if(!host||host.dataset.ready)return;
    host.dataset.ready='1';
    const tabs=['Start','Einheit','Pack','Squad','Karten','Tabelle'];
    const marks=['rocket','magnet','captain','shield','bolt','sun','pass','newyear','key','hero','trophy'];
    const squad=['Alex','Kim','Sam','Robin'];
    const state={page:0,opened:false,used:false,other:false,slot:0,corrected:false,proof:false};
    const button=(to,text,active=false)=>'<button type="button" data-winter="'+to+'" aria-pressed="'+active+'">'+text+'</button>';
    function paint(focus){
      const {page,opened,used,other,slot}=state;
      // Ein fiktiver Lauf, zwei mögliche Belege. Keine Wertungsformel für die echte Runde.
      const entry=state.corrected?{meters:9200,bonus:250,pace:'5:08'}:{meters:10200,bonus:400,pace:'4:37'};
      const distance=(entry.meters/1000).toLocaleString('de-DE')+' km';
      const total=(357000+(opened?entry.meters:0))/1000;
      const km=total.toLocaleString('de-DE');
      const gold=2340+(opened?entry.bonus:0);
      const proof=state.proof?'Uhr und Screenshot · ein Lauf':'Uhr · ein Lauf';
      const controls='<p>'+proof+'</p><div class="wrChoice">'+
        (state.proof?'':button('proof','Screenshot ergänzen'))+
        button('correct',state.corrected?'Auf 10,2 km zurück':'Auf 9,2 km korrigieren')+'</div>'+
        (state.corrected?'<small>Beispielkorrektur · 250 statt 400 Gold</small>':'');
      const rang=[['Du',gold],['Alex',2890],['Kim',2670],['Sam',2520],['Robin',2380],['Charlie',2090]].sort((a,b)=>b[1]-a[1]);
      const platz=rang.findIndex(r=>r[0]==='Du')+1;
      const tabelle='<h3>Goldtabelle</h3><ol class="wrRank">'+rang.map(([name,gold],j)=>
        '<li'+(name==='Du'?' class="wrMe"':'')+'><span>'+(j+1)+'</span><b>'+name+'</b><span>'+gold.toLocaleString('de-DE')+' Gold</span></li>').join('')+'</ol>'+button(opened?3:2,opened?'Zum Squad':'Zum Gold-Pack');
      const pack=opened?'<div class="wrPrize">'+emblem('trophy','Gold')+'<strong>+'+entry.bonus+'</strong>Gold</div><p>Eine Sonderkarte für deinen Squad.</p>'+button(4,'Karte ansehen'):
        '<div class="wrPrize">'+emblem('box','Gold')+'<strong>Gold-Pack</strong>'+distance+' · 47:10 min</div>'+button('open','Pack öffnen');
      const pages=[
        '<div class="wrTop">'+emblem('flag','Gold')+'<small>28.12. bis 24.01. · Woche 2 von 4</small><strong>'+gold.toLocaleString('de-DE')+'</strong>Gold</div><p>Gemeinsam zum Ziel</p><progress value="'+total+'" max="696" aria-label="'+km+' von 696 Kilometern"></progress><p>'+km+' von 696 km</p>'+button(1,opened?'Einheit ansehen':'Einheit eintragen')+'<button type="button" class="wrPlace" data-winter="5">Platz '+platz+' von 6 · Tabelle ansehen</button>',
        '<h3>Deine Einheit</h3><div class="wrChoice">'+button('run','Lauf',!other)+button('other','Anderer Sport',other)+'</div>'+(other?'<p>Vorschlag: anderer Sport ab 30 Minuten. Die Wertung ist noch offen.</p>':'<div class="wrResult">'+emblem('shoe')+'<strong>'+distance+'</strong><br>47:10 min · '+entry.pace+' min/km</div>'+controls+button(2,opened?'Ergebnis ansehen':'Zum Gold-Pack')),
        pack,
        '<h3>Dein Squad</h3><p>'+(used?'Die Karte ist aktiv. Du kannst sie verschieben.':'Wähle einen Platz für deine Sonderkarte.')+'</p><div class="wrGrid">'+squad.map((name,i)=>'<button type="button" data-winter="slot'+i+'" aria-pressed="'+(slot===i)+'">'+emblem(i===slot&&used?'rocket':['shoe','bolt','shield','flag'][i])+'<b>'+name+'</b><small>'+(i===slot&&used?'Karte aktiv':'Platz '+(i+1))+'</small></button>').join('')+'</div>'+button(4,used?'Karten ansehen':'Karte für '+squad[slot]+' wählen'),
        '<h3>Sonderkarten · '+(opened?1:0)+'/11</h3><div class="wrCards">'+marks.map((m,i)=>'<span class="'+(!i&&opened?'wrWon':'')+'">'+emblem(!i&&opened?m:'lock')+'</span>').join('')+'</div>'+(opened?used?'<p>Die Karte ist bei '+squad[slot]+' aktiv.</p>'+button(3,'Squad ansehen'):button('use','Bei '+squad[slot]+' einsetzen'):button(2,'Zum Beispielpack')),
        tabelle
      ];
      host.innerHTML='<small>Vorschau · Beispieldaten</small><nav aria-label="Winterrunde">'+tabs.map((t,i)=>button(i,t,i===page)).join('')+'</nav><div class="wrStage" tabindex="-1" aria-live="polite">'+pages[page]+'</div><footer>Nur in dieser Vorschau. Keine Wertung.'+button('reset','Zurücksetzen')+'</footer>';
      if(focus)host.querySelector('.wrStage').focus({preventScroll:true});
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-winter]');if(!b||!host.contains(b))return;
      const v=b.dataset.winter;
      if(v==='reset')Object.assign(state,{page:0,opened:false,used:false,other:false,slot:0,corrected:false,proof:false});
      else if(v==='proof')state.proof=true;
      else if(v==='correct')state.corrected=!state.corrected;
      else if(v==='open')state.opened=true;
      else if(v==='use'&&state.opened){state.used=true;state.page=3}
      else if(v==='other'||v==='run')state.other=v==='other';
      else if(/^slot[0-3]$/.test(v))state.slot=Number(v[4]);
      else if(/^[0-5]$/.test(v))state.page=Number(v);
      else return;
      paint(true);
      if(v.startsWith('slot'))host.querySelector('[data-winter="'+v+'"]').focus({preventScroll:true});
    };
    let start;
    host.onpointerdown=e=>{start=e.isPrimary&&e.pointerType==='touch'&&e.target.closest('.wrStage')&&!e.target.closest('button')?[e.clientX,e.clientY]:null};
    host.onpointercancel=()=>{start=null};
    host.onpointerup=e=>{
      if(!start||!e.isPrimary)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)<48||Math.abs(dx)<2*Math.abs(dy))return;
      const next=state.page-Math.sign(dx);
      if(next>=0&&next<tabs.length){state.page=next;paint(true)}
    };
    paint(false);
  }
  function management(){
    if(!admin)return '<p>Vereinsverwaltung wird geladen.</p>';
    const k=admin.challenge, winter=k.id==='00000000-0696-4000-8000-000000000001';return '<div class="p696-kicker">VEREINSLEITUNG</div><h2>Challenge verwalten</h2>'+action('spieleransicht','Mannschaftsfeed ansehen')+
      '<details class="p696-block"><summary>Winterrunde · Vorschau</summary><div class="wrDemo"></div></details>'+
      section('Zeitraum und Ziel',field('Name','name',k.name)+field('Start, lokale Zeit','start',local(k.start_am),'datetime-local')+
      field('Ende, lokale Zeit','ende',local(k.ende),'datetime-local')+field(winter?'Festes Startziel in km':'Teamziel in km','ziel',k.ziel/1000,'number',winter?'readonly':'step="0.1"')+
      select('Mannschaften','team',[['beide','Erste und Zweite'],['1','Erste'],['2','Zweite']],k.teams.length>1?'beide':k.teams[0])+
      field('GPS-Spuren aufbewahren, Tage','tage',k.aufbewahrung,'number','min="1" max="30"')+
      (k.spiel?'<p>Spielschicht an: Packs, Gold und Karten ersetzen in dieser Runde XP, Boxen, Booster, Wochenmissionen, Wochenserie und Mannschaftsduell. Anmeldung '+(k.anmeldung_offen?'offen':'noch geschlossen')+'.</p>':'')+
      (Array.isArray(k.multiplikatoren)&&!k.spiel?'<fieldset><legend>Wolfpack-Multiplikator</legend>'+k.multiplikatoren.map((v,i)=>field(i===3?'Ab fünf Läufern':(i+2)+' Läufer','faktor'+i,v,'number','min="1" max="1.5" step="0.01"')).join('')+'</fieldset>':'')+action('konfigurieren','Challenge speichern',true)+action('neu','Weitere Challenge anlegen'))+
      section('Mannschaftsbelohnungen',(admin.stufen||[]).map(r=>'<div class="p696-between"><span>'+esc(r.titel||'Mannschaftsbelohnung')+' · '+km(r.meter)+' km</span>'+action('reward/'+(r.id||'haupt'),'Bearbeiten')+(!r.haupt?action('rewardweg/'+r.id,'Entfernen'):'')+'</div>').join('')+((admin.stufen||[]).some(r=>r.haupt)?'':action('reward/haupt','Mannschaftsbelohnung anlegen'))+action('reward/neu','Zwischenbelohnung anlegen'))+
      section('Läufe prüfen',admin.pruefen.map(r=>'<details><summary>'+esc(r.name)+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(r.gruende.join(', ')||'Plausible Aufzeichnung')+'</p>'+
        action('detail/'+r.id,'Messungen und Entscheidung öffnen')+(r.gruppe_status&&(r.gruppenhinweis||r.gruppe_status!=='freigegeben')?action('gruppe/'+r.id,'Gruppenbonus prüfen'):'')+'</details>').join('')||'<p>Hier erscheint jeder eingereichte Lauf mit seinem Prüfstand.</p>')+
      (k.spiel?'':section('Wochenmission anlegen',field('Titel','mtitel')+select('Aufgabe','mart',[['tage','Aktive Tage'],['pack','Gemeinsame Läufe'],['teammeter','Mannschaftsmeter'],['beteiligung','Aktive Spieler'],['wochenende','Wochenendläufe'],['partner','Verschiedene Laufpartner']])+
        select('Box bei dieser Aktion','boxquelle',[['mission','Wochenmission'],['verein','Vereinsaktion'],['weihnachten','Weihnachtsaktion (1. bis 26. Dezember)'],['neujahr','Neujahrsaktion (1. bis 7. Januar)']],'mission')+field('Zielwert','mziel',1,'number')+field('Beginn','mstart','','datetime-local')+field('Ende','mende','','datetime-local')+field('Prämie in XP','mxp',3,'number','min="0" max="15"')+action('mission','Mission veröffentlichen'))+
      section('Box-Chancen',Object.entries(k.chancen).map(([n,v])=>field(n+' (Bronze, Silber, Gold)','chance'+n,v.join(','))).join('')+action('chancen','Chancen speichern')))+
      (!k.spiel&&admin.itemregeln?.regeln?.length?section('Werte für neu verdiente Items','<p>Gespeicherte Regeln gelten ab der nächsten Vergabe.</p>'+admin.itemregeln.regeln.map(r=>'<div class="p696-between"><b>'+esc(r.titel)+'</b>'+action('itemregel/'+r.code,'Regel bearbeiten')+'</div>').join('')):'')+approvals();
  }
  function approvals(){
    const list=(rows,actionName)=>rows.map(x=>'<div class="p696-between"><span>'+esc(x.name)+' · '+(x.freigegeben?'Freigegeben':'Offen')+'</span>'+action(actionName+'/'+x.person+'/'+(x.freigegeben?'nein':'ja'),x.freigegeben?'Freigabe widerrufen':'Freigabe eintragen')+'</div>').join('');
    const old=(admin.jugend||[]).filter(x=>x.freigegeben);
    return (old.length?section('Frühere Jugendfreigaben','<p>Diese Freigaben erlauben keine Teilnahme mehr.</p>'+list(old,'jugendfreigabe')):'')+
      (admin.alterspruefung?.length?section('Alter prüfen',list(admin.alterspruefung,'altersfreigabe'),'p696altersfreigabe'):'');
  }
  function sheet(title,body,save,accept='Speichern'){
    const sub=document.createElement('dialog');sub.className='p696-sheet';sub.setAttribute('aria-label',title);
    sub.innerHTML='<form><h3>'+esc(title)+'</h3>'+body+'<p role="status"></p><div class="p696-actions"><button type="button" class="p696-btn">Schließen</button>'+(save?'<button class="p696-btn primary">'+esc(accept)+'</button>':'')+'</div></form>';
    dlg.append(sub);sub.showModal();sub.querySelector('button').onclick=()=>sub.close();
    sub.onclose=()=>{sub.remove();};sub.querySelector('form').onsubmit=async e=>{e.preventDefault();const btn=sub.querySelector('button.primary');if(!btn||btn.disabled)return;btn.disabled=true;
      try{if(viewOwner!==me())throw new Error('Das Konto wurde gewechselt.');await save(Object.fromEntries(new FormData(e.target)));}catch(err){sub.querySelector('[role=status]').textContent=err.message;btn.disabled=false;return;}sub.close();try{await refresh();}catch(err){msg(err.message);}};
    return sub;
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async function rewardPhoto(file){
    if(!file?.size)return null;
    if(file.size>8*1024*1024||!['image/jpeg','image/webp','image/png'].includes(file.type))throw new Error('Bitte ein JPG-, PNG- oder WebP-Bild bis 8 MB wählen.');
    const src=URL.createObjectURL(file),img=new Image();
    try{
      img.src=src;await img.decode();
      if(img.naturalWidth*img.naturalHeight>32000000)throw new Error('Bitte das Bild zuerst verkleinern.');
      let scale=Math.min(1,960/img.naturalWidth,720/img.naturalHeight);
      for(let attempt=0;attempt<5;attempt++){
        const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const jpeg=canvas.toDataURL('image/jpeg',.78);
        if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=260000)return jpeg;
        scale*=.75;
      }
      throw new Error('Dieses Bild lässt sich nicht passend verkleinern.');
    }finally{URL.revokeObjectURL(src);}
  }
  function editReward(r){
    const hints=(r.hinweise||[]).map(h=>(h.meter/1000).toLocaleString('de-DE',{useGrouping:false})+' | '+h.text).join('\n');
    const body=field('Titel der Belohnung','titel',r.titel||'','text','required maxlength="140"')+
      field('Beschreibung','beschreibung',r.beschreibung||'','text','maxlength="600"')+
      (r.haupt?'<p>Die Hauptbelohnung wird am Mannschaftsziel freigeschaltet.</p>':field('Freischaltung bei Mannschaftskilometern','meter',(r.meter||100000)/1000,'number','min="0.001" max="100000" step="0.001" required'))+
      check('vorab','Titel, Beschreibung und Bild schon vor dem Erreichen zeigen',r.vorab)+
      '<label>Hinweise vor der Freischaltung · je Zeile Kilometer | Hinweis<textarea name="hinweise" rows="3" maxlength="1600" placeholder="100 | Der erste Hinweis"></textarea></label>'+
      picture(r.bild)+'<label>Eigenes Vereinsbild (optional)<input name="bild" type="file" accept="image/jpeg,image/png,image/webp"></label>'+
      (r.bild?check('bildweg','Vorhandenes Bild entfernen',false):'');
    const sub=sheet(r.haupt?'Mannschaftsbelohnung bearbeiten':'Zwischenbelohnung',body,async f=>{
      const rows=f.hinweise.split('\n').map(l=>l.trim()).filter(Boolean);
      if(rows.length>6)throw new Error('Bis zu sechs Hinweise sind möglich.');
      const hinweise=rows.map(l=>{const i=l.indexOf('|'),km=l.slice(0,i).trim().replace(',','.'),text=l.slice(i+1).trim();
        if(i<1||!/^\d+(?:\.\d{1,3})?$/.test(km)||!text)throw new Error('Jede Zeile benötigt Kilometer | Hinweis.');
        return {meter:Math.round(Number(km)*1000),text};});
      const data={id:r.id||null,haupt:!!r.haupt,titel:f.titel,beschreibung:f.beschreibung,
        meter:r.haupt?d.ziel:Math.round(Number(f.meter)*1000),vorab:!!f.vorab,hinweise};
      if(f.bild?.size)data.bild=await rewardPhoto(f.bild);else if(f.bildweg)data.bild=null;
      return rpc('p696_abschluss',{c:d.id,aktion:'speichern',p:data});
    });
    sub.querySelector('textarea').value=hints;
  }
  async function recap(format,includeName){
    const [w,h]=format.split(':').map(Number),team=w===16;
    const cv=document.createElement('canvas');cv.width=team?1920:1080;cv.height=Math.round(cv.width*h/w);
    const ctx=cv.getContext('2d'),t=d.team||{},own=ownHighlights(),width=cv.width,height=cv.height,margin=Math.round(width*.065);
    const img=new Image();img.src=team?'project696/media/winterstart.webp':'project696/media/ziel.webp';await img.decode();
    const scale=Math.max(width/img.width,height/img.height);ctx.drawImage(img,(width-img.width*scale)/2,(height-img.height*scale)/2,img.width*scale,img.height*scale);
    const cover=ctx.createLinearGradient(0,0,width,height);cover.addColorStop(0,'rgba(10,13,16,.85)');cover.addColorStop(1,'rgba(10,13,16,.64)');ctx.fillStyle=cover;ctx.fillRect(0,0,width,height);
    const write=(text,x,y,size,color='#fff',bold=false,max=width-2*margin)=>{ctx.fillStyle=color;ctx.font=size+'px '+(bold?'Anton, sans-serif':'InterV, sans-serif');ctx.fillText(String(text),x,y,max);};
    write('SV/BSC MÖRLENBACH',margin,height*.105,Math.round(width*.024),'#d6ff41');ctx.fillStyle='#d6ff41';ctx.fillRect(margin,height*.135,width*.10,6);
    write(team?'SEASON RECAP':season.beendet?'YOUR PROJECT 696 RECAP':'PLAYER CARD',margin,height*.225,Math.round(width*.047),'#f4f3ed',true);
    write(d.name,margin,height*.29,Math.round(width*.029),'#d0dbe7');
    write(km(team?t.meter:own.distance)+' KM',margin,height*.50,Math.round(width*.108),'#fff',true);
    const rows=team?[[fmt(t.anzahl),'bestätigte Läufe'],[fmt((t.zeit||0)/60,0),'Trainingsminuten'],[fmt(t.aktive),'aktive Teilnehmer'],[fmt(t.teamlaeufe),'Läufe im Wolfpack']]:
      [[own.runs.length,'bestätigte Läufe'],[own.activeDays,'Lauftage'],[km(own.longest?.meter||0)+' km','längster Lauf'],[own.bestPace?clock(own.bestPace)+' /km':'–','beste Pace ab 3 km']];
    for(const [i,[v,label]] of rows.entries()){
      const x=margin+(i%2)*(width*.47),y=height*(.62+Math.floor(i/2)*.13);ctx.fillStyle='#7892aa';ctx.fillRect(x,y-height*.05,width*.37,2);
      write(v,x,y,Math.round(width*.038),'#dff4bd',true,width*.38);write(label,x,y+height*.032,Math.round(width*.020),'#eff4f9',false,width*.38);
    }
    const footer=team?'Unsere Mannschaft':includeName?String(window.__SVBC_USER?.name||'Mein Laufprofil'):'Mein Laufprofil';
    write(footer,margin,height*.93,Math.round(width*.026),'#fff',true);
    const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));if(!blob)throw new Error('Die Grafik konnte nicht gespeichert werden.');
    download(blob,'PROJECT-696-'+w+'x'+h+'.png');
  }
  const act=(art,p={})=>rpc('p696_aktion',{c:d.id,art,p});
  const lockAct=(aktion,p={})=>rpc('p696_locker',{c:d.id,aktion,p});
