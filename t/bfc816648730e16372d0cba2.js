/* Eigene Messungen bleiben bis zur bestätigten Annahme im Gerätespeicher des Spielerkontos. */
const P696Engine = (() => {
  const rad = Math.PI / 180;
  function distance(a,b) {
    const h = Math.sin((b[1]-a[1])*rad/2)**2 + Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[2]-a[2])*rad/2)**2;
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  // Schneller als 7 m/s (25 km/h) zählt ein Abschnitt nicht: so schnell läuft niemand länger, das ist Rad oder Auto.
  function segment(a,b) {
    if (!a || a[4]!==b[4]) return null;
    const dt=b[0]-a[0], m=distance(a,b);
    return dt>=0.2 && dt<=45 && Math.max(a[3],b[3])<=45 && m/dt>=0.55 && m/dt<=7 ? {dt,m} : null;
  }
  function metrics(points) {
    let m=0,sec=0,last=null; const splits=[];
    points.forEach((p,i)=>{
      const s=segment(points[i-1],p); if(!s)return;
      last=s; const before=m; m+=s.m; sec+=s.dt;
      for(let k=Math.floor(before/1000)+1;k<=Math.floor(m/1000);k++) splits.push(Math.round(sec-(m-k*1000)/s.m*s.dt));
    });
    return {m,sec,splits,last};
  }
  let db;
  function open() {
    if(!db) db=new Promise((ok,no)=>{
      const req=indexedDB.open('svbsc-project696',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('session',{keyPath:'key'});
      req.onsuccess=()=>ok(req.result); req.onerror=()=>{db=null;no(new Error('Der Gerätespeicher ist nicht verfügbar.'));};
    });
    return db;
  }
  async function access(mode,task) {
    const conn=await open();
    return new Promise((ok,no)=>{
      const tr=conn.transaction('session',mode), req=task(tr.objectStore('session'));
      tr.oncomplete=()=>ok(req?.result); tr.onabort=tr.onerror=()=>no(new Error('Speichern auf diesem Gerät fehlgeschlagen.'));
    });
  }
  function list(owner) { return access('readonly',s=>s.getAll()).then(a=>a.filter(x=>x.owner===owner)); }
  function put(run) { return access('readwrite',s=>s.put(run)); }
  function remove(key){return access('readwrite',s=>s.delete(key));}
  function make(owner,c,source='gps') {
    const id=crypto.randomUUID();
    return {key:owner+'/'+id,owner,c,id,phase:'paused',part:0,data:{quelle:source,indoor:false,sport:'running',beginn:new Date().toISOString(),punkte:[]}};
  }
  function point(lat,lon,accuracy,time,part) {
    if(![lat,lon,accuracy,time].every(Number.isFinite)||accuracy<=0||Math.abs(lat)>90||Math.abs(lon)>180)return null;
    return [time/1000,lat,lon,accuracy,part];
  }
  function mapPath(points) {
    if(points.length<2)return '';
    const mid=points[Math.floor(points.length/2)][1]*rad;
    const xy=points.map(p=>[p[2]*Math.cos(mid),-p[1],p[4]]);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const [x,y] of xy){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    const scale=Math.min(280/Math.max(1e-8,maxX-minX),120/Math.max(1e-8,maxY-minY));
    return xy.map(([x,y,s],i)=>(!i||s!==xy[i-1][2]?'M':'L')+(150+(x-(maxX+minX)/2)*scale).toFixed(1)+' '+(70+(y-(maxY+minY)/2)*scale).toFixed(1)).join(' ');
  }
  // Fitness Machine Service 0x1826, Treadmill Data 0x2ACD. Keine Schreibcharakteristik.
  function ftms(v) {
    if(v.byteLength<2)return null;
    const flags=v.getUint16(0,true); let i=2,speed=null;
    if(!(flags&1)){if(i+2>v.byteLength)return null; speed=v.getUint16(i,true)/100;i+=2;}
    if(flags&2)i+=2;
    if(!(flags&4)||i+3>v.byteLength)return null;
    return {m:v.getUint8(i)+256*v.getUint8(i+1)+65536*v.getUint8(i+2),speed};
  }
  return {distance,segment,metrics,make,point,list,put,remove,mapPath,ftms};
})();

const P696Tracker = (() => {
  const E=P696Engine;
  let run=null, stopWatch=null, active=false, checking=false, writing=Promise.resolve(), syncWork=null;
  let syncAgain=false, pausing=null, limitTimer;
  // 0.99.296 (Wunsch aus der Mannschaft, 14.12.2026): Nach 15 Minuten ohne Bewegung endet der Lauf von selbst.
  // Gezählt wird bis zur letzten Bewegung, die Standzeit fällt weg. Bewegung heißt: mehr als 35 m
  // (oder die doppelte GPS-Ungenauigkeit) vom letzten Ankerpunkt entfernt.
  const STILL_S=900;
  let stillTimer, autoBusy=false, rewatch=null, hiddenAt=0;
  function moved(p){
    const a=run.anker;
    if(!a||E.distance(a,p)>Math.max(35,2*Math.max(a[3],p[3]))){run.anker=p;run.bewegt=p[0];}
  }
  const stillSeit=(t=Date.now()/1000)=>run?.bewegt?t-run.bewegt:0;
  async function autoStop(){
    const r=run;if(!r||autoBusy||r.phase==='queued')return;autoBusy=true;
    try{
      await pause('Seit 15 Minuten keine Bewegung. Dein Lauf wurde automatisch beendet.');
      if(run!==r||r.owner!==owner())return;
      const cut=(r.bewegt||0)+5;
      r.data.punkte=r.data.punkte.filter(p=>p[0]<=cut);
      const m=E.metrics(r.data.punkte);r.preview=m.m;r.moving=m.sec;
      const info={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn,m:m.m,sec:m.sec};
      if(r.data.punkte.length<2||m.m<50){await discard();info.leer=true;}
      else await finish();
      window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));
    }finally{autoBusy=false;}
  }
  function stillPruefen(){if(active&&run&&stillSeit()>=STILL_S)void autoStop();}
  const limitNotice='Aufzeichnungszeit beendet. Du kannst die bisherige Strecke speichern.';
  function recordingLimit(row,challengeEnd){
    const seasonEnd=challengeEnd==null?(row.until??Infinity):new Date(challengeEnd).getTime();
    return Math.min(seasonEnd,Date.parse(row.data.beginn)+86400000);
  }
  let fixTimeout, watchStarted=0, signal='', lastFeedback=0, releaseLock, generation=0, hear=false, vibrate=false;
  const owner=()=>window.__svbcOut ? null : (window.__SVBC_USER?.id||window.SVBC?.user?.id);
  let session=0;
  const memberships=new Map();
  const membershipKey=(uid,c)=>uid+'/'+c;
  const bridge=(name)=>window.Capacitor?.isPluginAvailable?.(name) ? window.Capacitor.Plugins[name] : null;
  const notify=()=>window.dispatchEvent(new Event('p696track'));
  async function rpc(name,args,uid=owner()){
    const sb=window.SVBC.sb;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==owner()||uid!==session?.user?.id||!session.access_token)
      throw new Error('Das Konto hat gewechselt. Öffne die Laufchallenge erneut.');
    // Use the very session we checked, including when another tab signs in during this request.
    const {data,error}=await sb.rpc(name,args).setHeader('Authorization','Bearer '+session.access_token);
    if(error)throw Object.assign(new Error(error.message),{code:error.code});
    if(uid!==owner())throw new Error('Das Konto hat gewechselt.');
    return data;
  }
  function gpsProblem(error){
    if(error?.code===1||error?.code==='NOT_AUTHORIZED'||error?.name==='NotAllowedError')return 'Standort gesperrt. Erlaube den genauen Standort in den App- oder Website-Einstellungen und versuche es erneut.';
    if(error?.code==='GPS_DISABLED')return 'GPS ist ausgeschaltet. Aktiviere den Standort am Handy und tippe auf „Fortsetzen“.';
    if(error?.code===3)return 'Noch kein GPS-Signal. Geh ins Freie und versuche es erneut.';
    return error?.code===2?'Der Standort ist gerade nicht verfügbar. Prüfe, ob GPS eingeschaltet ist.':error?.message||'Prüfe die Standortfreigabe und versuche es erneut.';
  }
  async function position(){
    if(!navigator.geolocation?.getCurrentPosition)throw new Error('Dieses Gerät stellt kein GPS bereit.');
    const uid=owner(),epoch=session;
    if(!uid)throw new Error('Anmeldung erforderlich.');
    const fix=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,err=>no(new Error(gpsProblem(err))),
      {enableHighAccuracy:true,maximumAge:0,timeout:14000}));
    if(uid!==owner()||epoch!==session)throw new Error('Das Konto hat gewechselt.');
    const {latitude,longitude,accuracy}=fix.coords;
    const age=Date.now()-fix.timestamp;
    if(!E.point(latitude,longitude,accuracy,fix.timestamp,0)||accuracy>45||age>15000||age< -5000)
      throw new Error('Noch kein aktueller, genauer Standort. Versuche es draußen erneut.');
    return {latitude,longitude,accuracy};
  }
  function save() {
    if(!run)return Promise.resolve();
    // IDB snapshots are serialized. A pause or stop cannot be overwritten by an older point.
    const copy=structuredClone(run);
    writing=writing.catch(()=>{}).then(()=>E.put(copy));return writing;
  }
  async function lock(user) {
    if(!navigator.locks)return;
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
      attribution.push('<a href="./project696/maps/moerlenbach-daten.geojson.gzip" download="moerlenbach-daten.geojson.gz" aria-label="Verwendete Kartendaten unter ODbL 1.0 herunterladen">Daten</a>');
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

// P696Laufkarte (0.99.716, Lukas 23.12.2026): Karte wie man sie kennt, aber ohne fremden Kartendienst.
// Regionen (PMTiles aus OpenStreetMap) liegen im öffentlichen Speicher „laufkarten“, Stil und Schriften unter project696/karte/.
// MapLibre und pmtiles werden erst geladen, wenn eine Karte gebraucht wird. Liegt der Standort in keiner Region, gibt zeigen() false zurück
// und die bisherige Ortskarte (P696RunMap) bleibt. Für die eigene Gegend fragt anfragen() eine Region an.
const P696Laufkarte = (() => {
  'use strict';
  let laden = null, regionen = null, regionenAm = 0, stil = null, protokoll = false;
  const basis = () => { const b = document.baseURI || location.href; return b.slice(0, b.lastIndexOf('/') + 1); };
  const skript = (src, test) => test() ? Promise.resolve() : new Promise((ok, nein) => {
    const s = document.createElement('script'); s.src = src + '?v=' + encodeURIComponent((window.SVBC_CFG && SVBC_CFG.build) || '');
    s.onload = () => ok(); s.onerror = () => nein(new Error('Karte konnte nicht geladen werden')); document.head.appendChild(s);
  });
  function bibliothek() {
    if (laden) return laden;
    laden = (async () => {
      if (!document.querySelector('link[data-maplibre]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.maplibre = '1';
        l.href = 'vendor/maplibre-gl.css?v=' + encodeURIComponent((window.SVBC_CFG && SVBC_CFG.build) || ''); document.head.appendChild(l);
      }
      await skript('vendor/maplibre-gl.js', () => !!window.maplibregl);
      await skript('vendor/pmtiles.js', () => !!window.pmtiles);
      if (!protokoll) { const p = new pmtiles.Protocol(); maplibregl.addProtocol('pmtiles', p.tile); protokoll = true; }
      if (!stil) stil = await (await fetch(basis() + 'project696/karte/stil.json')).text();
    })();
    laden.catch(() => { laden = null; });
    return laden;
  }
  async function liste(neu) {
    if (!neu && regionen && Date.now() - regionenAm < 600000) return regionen;
    try { regionen = await P696Tracker.rpc('p696_karten', {}) || []; regionenAm = Date.now(); }
    catch (_) { regionen = regionen || []; }
    return regionen;
  }
  const drin = (r, lat, lon) => r.stand === 'fertig' && r.pfad && lon >= r.bbox[0] && lon <= r.bbox[2] && lat >= r.bbox[1] && lat <= r.bbox[3];
  async function region(lat, lon) { return (await liste()).find((r) => drin(r, lat, lon)) || null; }
  const url = (pfad) => { const c = window.SVBC?.sb; return c?.storage ? c.storage.from('laufkarten').getPublicUrl(pfad).data.publicUrl : ''; };
  const geo = (segmente) => ({ type: 'FeatureCollection', features: (segmente || []).filter((s) => s.length > 1).map((s) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: s.map((p) => [p[1], p[0]]) } })) });
  const punktGeo = (p) => ({ type: 'FeatureCollection', features: p ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [p[1], p[0]] } }] : [] });

  // host: Element; o: {punkt:[lat,lon], segmente:[[[lat,lon],…]], folgen:true, ganz:true}
  async function zeigen(host, o = {}) {
    if (!host) return false;
    const alle = (o.segmente || []).flat(), ref = o.punkt || alle[alle.length - 1] || alle[0];
    if (!ref) return false;
    const r = await region(ref[0], ref[1]);
    if (!r) return false;
    if (!window.WebGLRenderingContext) return false;
    await bibliothek();
    if (!host.isConnected) return false;
    let k = host.__laufkarte;
    if (!k || k.region !== r.id || !host.contains(k.map.getContainer())) {
      host.innerHTML = '<div class="p696sp-karte-flaeche" role="img" aria-label="Karte mit deinem Standort und deiner Strecke"></div>' +
        '<a class="p696sp-karte-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>';
      const s = JSON.parse(stil.replace('{GLYPHS}', basis() + 'project696/karte/schrift/{fontstack}/{range}.pbf').replace('{QUELLE}', 'pmtiles://' + url(r.pfad)));
      s.layers.push(
        { id: 'lauf-spur-rand', type: 'line', source: 'lauf-spur', paint: { 'line-color': '#1b2221', 'line-width': 9 }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
        { id: 'lauf-spur', type: 'line', source: 'lauf-spur', paint: { 'line-color': '#FF8731', 'line-width': 5 }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
        { id: 'lauf-genau', type: 'circle', source: 'lauf-punkt', paint: { 'circle-radius': 22, 'circle-color': '#2F8BEF', 'circle-opacity': .16, 'circle-stroke-width': 1, 'circle-stroke-color': '#2F8BEF', 'circle-stroke-opacity': .45 } },
        { id: 'lauf-punkt', type: 'circle', source: 'lauf-punkt', paint: { 'circle-radius': 8, 'circle-color': '#2F8BEF', 'circle-stroke-width': 3, 'circle-stroke-color': '#ffffff' } });
      s.sources['lauf-spur'] = { type: 'geojson', data: geo(o.segmente) };
      s.sources['lauf-punkt'] = { type: 'geojson', data: punktGeo(o.punkt) };
      const map = new maplibregl.Map({ container: host.firstChild, style: s, center: [ref[1], ref[0]], zoom: 15.2, minZoom: Math.max(9, r.minz || 9), maxZoom: 18,
        attributionControl: false, pitchWithRotate: false, dragRotate: false, cooperativeGestures: false });
      k = host.__laufkarte = { map, region: r.id, bereit: new Promise((ok) => map.once('load', ok)), folgen: true };
      map.on('dragstart', () => { k.folgen = false; });
    }
    await k.bereit;
    k.map.getSource('lauf-spur')?.setData(geo(o.segmente));
    k.map.getSource('lauf-punkt')?.setData(punktGeo(o.punkt));
    if (o.ganz && alle.length > 1) {
      const b = new maplibregl.LngLatBounds(); for (const p of alle) b.extend([p[1], p[0]]);
      k.map.fitBounds(b, { padding: 36, duration: 0, maxZoom: 16.5 });
    } else if (o.folgen !== false && k.folgen && ref) k.map.easeTo({ center: [ref[1], ref[0]], duration: 600 });
    return true;
  }
  async function anfragen(lat, lon) { const r = await P696Tracker.rpc('p696_karte_anfragen', { lat, lon }); regionenAm = 0; return r; }
  return { zeigen, region, liste, anfragen, bibliothek };
})();
window.P696Laufkarte = P696Laufkarte;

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
    // In der iPhone-App beendet die Kamera die App, bis ein Store-Build mit Kamera-Zwecktext draußen ist: nur Galerie (R1, Punkt 2)
    const galerie=typeof P696Spiel!=='undefined'&&P696Spiel.nurGalerie?.();
    fields.append(...(galerie?[picker(false)]:[picker(true),picker(false)]),shared.el);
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

/* 696 Spielschicht. Nur in Spielrunden (d.spiel, 465).
   Stufe 1 (0.99.590): Einheit eintragen, Nachweise, Melden, Spielleitung. Server: public.p696_einheit (467), Edge Function laufclub-auslesen.
   Stufe 2 (0.99.600): Packs, Gold, Tabelle, Verlauf mit Daumen, Regeln und Chancen, Krank melden. Server: public.p696_spiel (468).
   Stufe 3 (0.99.610): Anmeldung mit Einwilligung 696-2, Vorfreude-Packs vor dem Start, Geschenk-Packs an Silvester und Neujahr (469).
   Bildschirme 11 Anmeldung, 30 Vor dem Start, 35 Start an Silvester.
   Stufe 4 (0.99.620): Startpack, Squad mit Sofort-Gold, Wechsel, Aufstieg, Kartenwert, Sonntags-Packs (470).
   Bildschirme 05 Squad, 10 Sonntags-Packs, 14 Spielerkarte, 26 Karte wechseln, 31 Startpack.
   Stufe 5 (0.99.630): Wochenwertung, Endwertung, Duell, gemeinsamer Lauf, Trainingslager, Foto-Aufgabe, Mannschaftsziel (472).
   Bildschirme 06 Tabelle mit Woche und Duell, 10 Wochenabschluss, 13 Duell fordern, 29 Foto-Aufgabe, 32 Gemeinsamer Lauf.
   Bildschirme aus docs/696-spielschicht/ui-konzept: 01 Start, 02 Einheit eintragen, 03 Pack öffnen, 04 Verlauf, 06 Tabelle, 08 Schatz,
   R1 aus FAHRPLAN.md (23.12.2026, 504): Pack mit allem auf einmal, Wechsel ohne Neuladen, Suche beim gemeinsamen Lauf, Melden als Knopf,
   Grund bei „Wird geprüft“, Pflichtprüfung in der Liste der Spielleitung.
   12 Spielleitung, 15 Regeln und Chancen, 16 Krank melden, 27 Eintrag melden, 28 Eintrag gestrichen, 33 Tageslimit, Stempel und Schallmauern aus 07. */
const P696Spiel = (() => {
  const states=new WeakMap(),wahl=Object.create(null);  // wahl: Filter und Tagesgold-Merker je Runde, überlebt neue d-Objekte
  const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
  const api=(d,aktion,p={})=>P696Tracker.rpc('p696_einheit',{c:d.id,aktion,p});
  const api2=(d,aktion,p={})=>P696Tracker.rpc('p696_spiel',{c:d.id,aktion,p});
  const STUFE={bronze:'Bronze',silber:'Silber',gold:'Gold',legende:'Legende'};
  const RANG={bronze:1,silber:2,gold:3,legende:4};
  // Garnfarben aus dem UI-Konzept (AUFTRAG 6), bis echte Patch-Bilder kommen
  const GARN={bronze:'#d9925f',silber:'#c5d6e2',gold:'#e6c15a',legende:'#c4a4ff'};
  const SONDER={joker:['Joker','Doppeltes Gold aus dem Pack deines Laufs. Der Schatz zählt einfach.'],doppelpack:['Doppelpack','Dein nächster Lauf bringt zwei Packs.'],
    elfmeter:['Elfmeter','Gold oder Legende: Pack doppelt. Sonst keins.'],doppelpass:['Doppelpass','Ein gemeinsamer Lauf zählt für beide doppelt.'],
    videobeweis:['Videobeweis','Du ziehst ein geöffnetes Pack einmal neu. Das neue Ergebnis gilt, auch wenn es schlechter ist. Kein Neuziehen beim Schatz.'],vorlage:['Vorlage','Du verschenkst ein Bronze-Pack.'],schienbeinschoner:['Schienbeinschoner','Wehrt den nächsten Angriff ab.'],
    blutgraetsche:['Blutgrätsche','100 Gold von einem Spieler über dir.'],abwerbung:['Abwerbung','Du holst eine Karte aus einem fremden Squad.'],
    rotekarte:['Rote Karte','Ein Squad zahlt drei Tage nichts.'],abstauber:['Abstauber','Du bekommst so viel Gold wie dein Ziel aus seinem nächsten Pack. Es behält sein Gold. Der Schatz zählt nicht.']};
  const ANGRIFF=new Set(['blutgraetsche','abwerbung','rotekarte','abstauber']);
  const goldTxt=n=>Number(n||0).toLocaleString('de-DE');
  const prozent=n=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:1})+' %';
  const ruhig=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // 696-Folienpacks mit Originalwappen
  function packSvg(stufe,gross){
    const tier=Object.hasOwn(GARN,stufe)?stufe:'bronze';
    return '<span role="img" aria-label="'+esc(STUFE[tier])+'-Pack" class="p696sp-pack p696sp-foil '+tier+(gross?' gross':'')+'"></span>';
  }
  const daumenSvg='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 21H4V10h3zm2 0h8.2a2 2 0 0 0 2-1.6l1.3-6.5A2 2 0 0 0 18.5 10H14l.8-4.2A2 2 0 0 0 12.9 3L9 10z"/></svg>';
  const SPORT={kraft:'Kraft',rad:'Rad',schwimmen:'Schwimmen',hallenfussball:'Hallenfußball',kurs:'Kurs',ski:'Ski',mannschaftstraining:'Mannschaftstraining',hallenturnier:'Hallenturnier'};
  const MELDEN=[['bergab','Die Strecke geht bergab'],['laufband','Das war ein Laufband'],['passt_nicht','Zeit oder Strecke passen nicht zum Screenshot'],['nicht_heute','Der Screenshot ist nicht von heute'],['anderes','Etwas anderes']];
  const km=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:2});
  const dauer=s=>{s=Math.max(0,Math.round(Number(s)||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
  const schnitt=(m,s)=>m>0&&s>0?dauer(s*1000/m):'';
  // „Foto aufnehmen“ beendet die iPhone-App, bis ein Store-Build mit NSCameraUsageDescription draußen ist: dort nur aus der Galerie (R1, Punkt 2)
  const nurGalerie=()=>{try{const c=window.Capacitor;return !!c&&(c.isNativePlatform?.()??true)&&c.getPlatform?.()==='ios';}catch(e){return false;}};
  const galerieHinweis=()=>nurGalerie()?'<p class="p696sp-hinweis" data-nurgalerie>Wähle ein Foto aus deiner Galerie. Direkt aufnehmen geht in der iPhone-App noch nicht: Mach das Foto vorher mit der Kamera.</p>':'';
  const heute=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());
  const wann=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const tagName=t=>new Date(t+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long'});
  const datumLang=t=>t?new Date(String(t).slice(0,10)+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long'}):'';
  const kuerzel=n=>String(n||'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  // Zeit aus „47:10“, „1:02:30“ oder „47“ (Minuten) in Sekunden
  function zeitLesen(t){
    const s=String(t||'').trim().replace(',','.');
    if(/^\d{1,3}(\.\d+)?$/.test(s))return Math.round(parseFloat(s)*60);
    const m=s.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
    return m&&+m[3]<60&&(!m[1]||+m[2]<60)?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):NaN;
  }
  const metersLesen=t=>Math.round(parseFloat(String(t||'').replace(',','.'))*1000);
  function zeile(e){
    const was=e.art==='sport'?esc(SPORT[e.sport]||e.sport)+' · '+esc(e.minuten)+' Min.':(e.laufband?'Laufband · ':'Lauf · ')+km(e.meter)+' km in '+dauer(e.sekunden);
    return was;
  }
  function marke(e){
    if(e.status==='gestrichen')return '<span class="p696sp-marke weg">Gestrichen</span>';
    if(e.status==='geprueft')return '<span class="p696sp-marke ok">Geprüft</span>';
    if(e.lauf_status==='review')return '<span class="p696sp-marke offen">Wird geprüft</span>';
    return '';
  }
  // „Wird geprüft“ erklären: der Grund kommt nur beim eigenen Eintrag vom Server (504)
  const PRUEFGRUND={'Längere schnelle Abschnitte':'Ein Teil des Laufs war ungewöhnlich schnell.','Ungewöhnlich hohe Durchschnittsgeschwindigkeit':'Der Schnitt ist ungewöhnlich schnell.',
    'Zu wenig zusammenhängende Bewegung':'Die App hat zu wenig zusammenhängende Bewegung erkannt.','Ungewöhnlich langer Lauf':'Der Lauf ist ungewöhnlich lang.',
    'Laufband per Hand, Foto prüfen':'Das Laufband ist von Hand eingetragen.','Gerätetraining zur Bestätigung':'Der Lauf kommt vom Laufband.','Importierte Trainingsdatei':'Der Lauf kommt aus einer Trainingsdatei.',
    'Gleicher Nachweis wie bei einem anderen Eintrag':'Derselbe Nachweis steckt schon in einem anderen Eintrag.','Werte gegenüber dem Screenshot geändert':'Strecke oder Zeit weichen vom Screenshot ab.',
    'Screenshot nicht von heute':'Auf dem Screenshot steht ein anderes Datum.','Sehr schnell, bitte prüfen':'Das Tempo ist sehr schnell.','Überschneidet sich mit einem anderen Lauf':'Zur selben Zeit gibt es schon einen anderen Lauf.'};
  const WEICH=['Laufstart offline oder unbestätigt','Mehrere GPS-Lücken oder Sprünge','Von Hand eingetragen','Datum auf dem Screenshot nicht erkennbar'];
  function pruefText(gruende){
    const g=(Array.isArray(gruende)?gruende:[]).filter(x=>!WEICH.includes(x)).map(x=>PRUEFGRUND[x]||(String(x).replace(/[.\s]+$/,'')+'.'));
    return (g.join(' ')||'An diesem Lauf ist etwas aufgefallen.')+' Die Spielleitung schaut drauf, danach zählen Kilometer, Minuten und Bestzeiten.';
  }
  const inPruefung=e=>e.meins!==false&&e.status==='offen'&&e.lauf_status==='review';
  // schritt() meldet jeden fertigen Abruf an den Ladebildschirm (ui.js); SCHRITTE ist die Zahl der Abrufe
  const SCHRITTE=13;
  async function refresh(d,schritt){
    if(!d?.spiel){states.delete(d);return;}
    // Jeder Abruf zählt einmal, auch wenn er entfällt oder scheitert. Fehlt einer, bleibt der Rest nutzbar.
    const lade=(an,f)=>(an?Promise.resolve().then(f).catch(()=>null):Promise.resolve(null)).finally(()=>schritt?.());
    // 11 Anmeldung: Wer noch nicht dabei ist, bekommt Text und Vorschau der Einwilligung vom Server
    if(!d.teilnahme){const an=await lade(true,()=>api2(d,'einwilligung'));if(an)states.set(d,{anmeldung:an});else states.delete(d);return;}
    const s=await lade(true,()=>api(d,'stand'));
    if(!s){states.delete(d);return;}
    const w0=wahl[d.id]||(wahl[d.id]={filter:'alle'}),filter=w0.filter;
    // Tagesgold: einmal am Tag fürs Öffnen der App (5.6). Der Server bucht nie doppelt.
    const tg=await lade(s.teilnahme&&s.offen&&w0.tag!==s.heute,()=>api2(d,'tagesgold'));if(tg)w0.tag=s.heute;
    const [verlauf,leitung,spiel,spielverlauf,tabelle,squad]=await Promise.all([lade(true,()=>api(d,'verlauf')),lade(s.spielleitung,()=>api(d,'pruefliste')),
      lade(true,()=>api2(d,'start')),lade(true,()=>api2(d,'verlauf',{filter})),lade(true,()=>api2(d,'tabelle')),lade(s.teilnahme,()=>api2(d,'squad'))]);
    // Stufe 5: Duell, Foto-Aufgabe, Wochenabschluss und die Wochenwertung (Server rechnet und bucht vorher nach)
    const mit=s.teilnahme||s.spielleitung,
      wsicht=w0.wsicht==='gesamt'?'gesamt':'woche',
      [duell,aufgabe,abschluss,woche,gesamt]=await Promise.all([lade(mit,()=>api2(d,'duell')),lade(mit,()=>api2(d,'aufgabe')),
        lade(s.teilnahme,()=>api2(d,'abschluss')),lade(mit,()=>api2(d,'woche',w0.woche?{woche:w0.woche}:{})),
        lade(mit&&wsicht==='gesamt',()=>api2(d,'woche',{gesamt:true}))]);
    states.set(d,{...s,verlauf,leitung,spiel,spielverlauf,tabelle,squad,filter,tagesgold:tg,duell,aufgabe,abschluss:abschluss?.abschluss||null,woche,gesamt,wsicht,tabTab:w0.tab||'gold'});
  }

  // Bild im Gerät verkleinern (JPEG, lange Seite höchstens 1568 Pixel) und die Originaldatei prüfsummen (doppelte Nachweise)
  async function bildVorbereiten(file){
    if(!file?.size)return null;
    if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type||'image/jpeg'))throw new Error('Bitte ein Bild als JPG oder PNG wählen.');
    const roh=await file.arrayBuffer();
    const datei_hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',roh))).map(b=>b.toString(16).padStart(2,'0')).join('');
    const src=URL.createObjectURL(file),img=new Image();
    try{
      img.src=src;await img.decode();
      let scale=Math.min(1,1568/Math.max(img.naturalWidth,img.naturalHeight)),q=.82;
      for(let i=0;i<7;i++){
        const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*scale));cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
        const bild=cv.toDataURL('image/jpeg',q);
        if(bild.length<2000)throw new Error('Das Bild ist zu klein. Bitte den ganzen Screenshot wählen.');
        if(bild.startsWith('data:image/jpeg;base64,')&&bild.length<=600000)return {bild,datei_hash};
        if(q>.6)q-=.1;else scale*=.8;
      }
      throw new Error('Das Bild ist zu groß. Bitte einen Ausschnitt wählen.');
    }finally{URL.revokeObjectURL(src);}
  }
  async function auslesen(d,bild,uid){
    const sb=window.SVBC?.sb;
    if(!sb?.functions)return null;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==P696Tracker.owner()||uid!==session?.user?.id||!session.access_token)return null;
    const {data,error}=await sb.functions.invoke('laufclub-auslesen',{
      headers:{Authorization:'Bearer '+session.access_token},body:{c:d.id,bild}});
    if(uid!==P696Tracker.owner())return null;
    if(error||!data?.ok)return null;
    return data.werte||null;
  }

  // Ein schneller Doppeltipp auf „Eintragen“ soll nach dem Schließen nicht gleich das nächste Blatt öffnen (der Knopf darunter liegt am Handy an derselben Stelle)
  let blattZu=0,letzterTipp=null;
  // Wechselt den Reiter der Hülle (ui.js hört auf data-go)
  function gehe(dlg,ziel){const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.go='tab/'+ziel;dlg.append(b);b.click();b.remove();}
  function blatt(dlg,title,body,save,accept,refresh,danach){
    const sub=document.createElement('dialog');sub.className='p696-sheet p696sp';sub.setAttribute('aria-label',title);
    // Blätter stehen unten am Rand, „Zurück“ immer unten in Daumennähe (Lukas, 23.12.2026)
    sub.innerHTML='<form novalidate><div class="p696sp-kopf"><h3>'+esc(title)+'</h3></div>'+body+
      '<p role="status" class="p696sp-status"></p>'+(save?'<button class="p696-btn primary p696sp-haupt">'+esc(accept)+'</button>':'')+
      '<div class="p696sp-blattfuss"><button type="button" class="p696sp-neben" data-zu>Zurück</button></div></form>';
    dlg.append(sub);sub.showModal();
    {const zu=sub.close.bind(sub);sub.close=(...a)=>{blattZu=Date.now();return zu(...a);};}
    sub.querySelector('[data-zu]').onclick=()=>sub.close();
    // Nur wenn sich etwas geändert hat, lädt die Runde neu; Wege wie „Lauf aufzeichnen“ gehen sofort weiter (Lukas, 23.12.2026: dauerte zu lange)
    sub.onclose=()=>{blattZu=Date.now();sub.remove();if(sub.ohneNeuladen||(sub.nurBeiAenderung&&!sub.geaendert)){sub.danach?.();return;}Promise.resolve(refresh?.()).catch(()=>{}).finally(()=>{if(sub.danach)sub.danach();});};
    if(danach)sub.danach=danach;
    let sendet=false;
    sub.querySelector('form').onsubmit=async e=>{
      e.preventDefault();const btn=sub.querySelector('.p696sp-haupt');if(sendet||!btn||btn.disabled)return;
      sendet=true;btn.disabled=true;btn.setAttribute('aria-busy','true');
      try{const fertig=await save(new FormData(e.target),sub);sub.geaendert=true;if(fertig!==false)sub.close();}
      catch(err){sub.querySelector('.p696sp-status').textContent=err.message;}
      finally{sendet=false;if(sub.isConnected){btn.disabled=false;btn.removeAttribute('aria-busy');}}
    };
    return sub;
  }

  const nachweisText=()=>nurGalerie()?'Aufzeichnung oder Foto aus Galerie':'Aufzeichnung oder Foto hochladen';
  // 02 Einheit eintragen: Lauf in der App aufzeichnen (Hauptweg, 0.99.631), Lauf per Screenshot oder anderer Sport
  function eintragen(dlg,d,refresh,msg){
    // Nie zwei Blätter übereinander (Doppeltipp, Neuzeichnen während des Tippens)
    if(document.querySelector('dialog.p696sp[open][aria-label="Einheit eintragen"]'))return;
    const s=states.get(d),w=s.werte||{},min=Number(w.sport_min)||30,client=crypto.randomUUID();
    const uid=P696Tracker.owner();
    let shot=null,foto=null,shotNr=0,fotoNr=0,leseAuftrag=null;
    const bearbeitet=new Set();
    const arten=(w.sportarten||Object.keys(SPORT)).map(k=>'<label class="p696sp-chip"><input type="radio" name="sport" value="'+esc(k)+'"><span>'+esc(SPORT[k]||k)+'</span></label>').join('');
    // Aufzeichnen führt zum Reiter Laufen; die Aufzeichnung wird dort ohne Nachweis zur Einheit (467, p696_einheit_aus_lauf).
    const aufzeichnen=!!dlg.querySelector('[data-go="tab/lauf"]');
    const sub=blatt(dlg,'Einheit eintragen',
      (aufzeichnen?'<div class="p696sp-aufzeichnen" data-aufzeichnen-block><div><b>Lauf in der App aufzeichnen</b><span>Zählt von selbst, ganz ohne Screenshot. Alle sehen nur Strecke und Zeit, nie deine Route.</span></div>'+
        '<button type="button" class="p696-btn primary" data-aufzeichnen>Lauf aufzeichnen</button></div><p class="p696sp-klein p696sp-oder">ODER NACHTRAGEN</p>':'')+
      '<div class="p696sp-seg" role="radiogroup" aria-label="Art der Einheit"><label><input type="radio" name="weg" value="screenshot" checked><span>Screenshot</span></label><label><input type="radio" name="weg" value="sport"><span>Anderer Sport</span></label></div>'+
      '<div data-teil="screenshot"><p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="shot" accept="image/*"><span data-shotname>Screenshot auswählen</span></label>'+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p><button type="button" class="p696-btn" hidden data-lesen>Mit Anthropic auslesen</button><p class="p696sp-hinweis" data-auslesen aria-live="polite"></p>'+
      '<div class="p696sp-zwei"><label>Strecke in km<input name="km" inputmode="decimal" autocomplete="off" placeholder="10,2"></label><label>Zeit<input name="dauer" inputmode="text" maxlength="8" autocomplete="off" placeholder="47:10"></label></div>'+
      '<label>Startzeit (optional)<input type="time" name="uhrzeit" step="60" aria-describedby="laufstart-info"></label>'+
      '<p id="laufstart-info" class="p696sp-hinweis">Für eine aktive Laufkarte brauchen wir deine Startzeit. Ohne Uhrzeit bleibt die Karte aktiv.</p>'+
      '<p class="p696sp-schnitt" data-schnitt></p><label class="p696-check"><input type="checkbox" name="laufband"><span>Auf dem Laufband gelaufen</span></label></div>'+
      '<div data-teil="sport" hidden><p class="p696sp-klein">SPORTART</p><div class="p696sp-chips">'+arten+'</div>'+
      '<p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+nachweisText()+'</span></label>'+galerieHinweis()+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p>'+
      '<label>Minuten<input name="minuten" type="number" min="1" max="'+esc(w.sport_max||600)+'" inputmode="numeric" autocomplete="off"></label><p class="p696sp-hinweis" data-min>Zählt ab '+min+' Minuten.</p></div>',
      async f=>{
        const weg=f.get('weg'),p={client,weg,tag:heute()};
        if(weg==='sport'){
          if(!f.get('sport'))throw new Error('Bitte eine Sportart wählen.');
          if(!foto)throw new Error('Ohne Nachweis geht es nicht. Bitte ein Foto hochladen.');
          Object.assign(p,{sport:f.get('sport'),minuten:Number(f.get('minuten')),bild:foto.bild,datei_hash:foto.datei_hash});
        }else{
          if(!shot)throw new Error('Ohne Nachweis geht es nicht. Bitte den Screenshot auswählen.');
          const meter=metersLesen(f.get('km')),sekunden=zeitLesen(f.get('dauer'));
          if(!Number.isFinite(meter)||meter<100)throw new Error('Bitte die Strecke in km eintragen.');
          if(!Number.isFinite(sekunden)||sekunden<60)throw new Error('Bitte die Zeit eintragen, zum Beispiel 47:10.');
          p.uhrzeit=f.get('uhrzeit')||null;
          Object.assign(p,{meter,sekunden,laufband:f.get('laufband')==='on',bild:shot.bild,datei_hash:shot.datei_hash});
        }
        if(leseAuftrag!==null){
          // Ein verspätetes Ergebnis darf auch nach einem Netzfehler die Eingabe nicht ersetzen.
          leseAuftrag=null;
          lesen.hidden=false;
          form.querySelector('[data-auslesen]').textContent='Deine Eingaben bleiben erhalten.';
        }
        const controls=[...form.querySelectorAll('input:enabled,select:enabled,button[data-lesen]:enabled,button[data-aufzeichnen]:enabled')];
        controls.forEach(el=>el.disabled=true);
        form.setAttribute('aria-busy','true');
        const status=sub.querySelector('.p696sp-status');
        status.textContent='Einheit wird gespeichert …';
        try{
          const r=await P696Tracker.rpc('p696_einheit',{c:d.id,aktion:'eintragen',p},uid);
          msg(r.wiederholt?'Schon gespeichert. Es gilt dein erster Eintrag. Bitte prüfe ihn im Verlauf.':r.lauf_status==='review'?'Eingetragen. '+pruefText(r.markiert):(r.markiert||[]).length?'Eingetragen und gezählt. Die Spielleitung schaut sich den Eintrag noch an.':'Eingetragen.');
          const x=r.id?await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'einheit',p:{id:r.id}},uid).catch(()=>null):null;
          if(uid!==P696Tracker.owner())return;
          if(x&&sub.open)sub.danach=()=>nachEintrag(dlg,d,x,refresh,msg);
        }finally{
          form.removeAttribute('aria-busy');
          controls.forEach(el=>el.disabled=false);
          status.textContent='';
        }
      },'Eintragen',refresh);
    sub.querySelector('[data-aufzeichnen]')?.addEventListener('click',()=>{
      sub.danach=()=>{
        // Immer zum Reiter Laufen, auch wenn das Blatt aus dem Club geöffnet wurde (dort steht „Loslaufen“)
        dlg.querySelector('[data-go="tab/lauf"]')?.click();
        let n=0;const fokus=()=>{const st=dlg.querySelector('[data-go="start"]');if(st){st.scrollIntoView({block:'center'});st.focus({preventScroll:true});}else if(++n<20)setTimeout(fokus,50);};fokus();
      };
      sub.ohneNeuladen=true;sub.close();
    });
    const form=sub.querySelector('form'),haupt=sub.querySelector('.p696sp-haupt');
    form.insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Eintragen geht nur am selben Tag bis 23:59 Uhr.</p>');
    const zeigen=()=>{
      const weg=form.weg.value;
      form.querySelectorAll('[data-teil]').forEach(x=>x.hidden=x.dataset.teil!==weg);
      const m=Number(form.minuten.value)||0;
      haupt.disabled=form.hasAttribute('aria-busy')||(weg==='sport'&&m<min);
      form.querySelector('[data-min]').textContent=weg==='sport'&&m>0&&m<min?'Noch '+(min-m)+(min-m===1?' Minute':' Minuten')+' bis zur Einheit. Zählt ab '+min+' Minuten.':'Zählt ab '+min+' Minuten.';
      const meter=metersLesen(form.km.value),sek=zeitLesen(form.dauer.value);
      form.querySelector('[data-schnitt]').innerHTML=meter>0&&sek>0?'Schnitt: <b>'+schnitt(meter,sek)+' pro km</b>':'';
    };
    form.addEventListener('input',zeigen);form.addEventListener('change',zeigen);zeigen();
    form.addEventListener('input',e=>{
      if(['km','dauer','laufband','uhrzeit'].includes(e.target.name))bearbeitet.add(e.target.name);
    });
    const lesen=form.querySelector('[data-lesen]');
    form.shot.addEventListener('change',async()=>{
      const nr=++shotNr;leseAuftrag=null;
      lesen.hidden=true;
      if(nr>1){
        bearbeitet.clear();
        form.km.value='';form.dauer.value='';form.uhrzeit.value='';form.laufband.checked=false;
      }
      form.querySelector('[data-shotname]').textContent='Screenshot auswählen';
      zeigen();
      const st=form.querySelector('[data-auslesen]');st.textContent='Bild wird vorbereitet …';shot=null;sub.querySelector('.p696sp-status').textContent='';
      try{
        const bild=await bildVorbereiten(form.shot.files[0]);
        if(!sub.open||nr!==shotNr)return;
        shot=bild;
        form.querySelector('[data-shotname]').textContent=shot?'Screenshot gewählt · ändern':'Screenshot auswählen';
        if(!shot){st.textContent='';return;}
        if(!s.auslesen){st.textContent='Trag Strecke und Zeit bitte selbst ein.';return;}
        lesen.hidden=false;
        st.textContent='Optional eine Bildkopie senden oder Werte selbst eintragen.';
      }catch(err){if(sub.open&&nr===shotNr)st.textContent=err.message;}
    });
    lesen.addEventListener('click',async()=>{
      if(!s.auslesen||!shot||lesen.hidden||!sub.open||form.weg.value!=='screenshot')return;
      const nr=shotNr,auftrag=Symbol(),st=form.querySelector('[data-auslesen]');
      leseAuftrag=auftrag;
      lesen.hidden=true;
      try{
        st.textContent='Wird ausgelesen …';
        const w2=await auslesen(d,shot.bild,uid).catch(()=>null);
        if(!sub.open||nr!==shotNr||leseAuftrag!==auftrag)return;
        if(!uid||uid!==P696Tracker.owner()){st.textContent='Konto gewechselt. Öffne den Run Club erneut.';return;}
        if(w2?.lesbar){
          if(!bearbeitet.has('km'))form.km.value=(w2.meter/1000).toLocaleString('de-DE',{maximumFractionDigits:2});
          if(!bearbeitet.has('dauer'))form.dauer.value=dauer(w2.sekunden);
          if(!bearbeitet.has('uhrzeit')&&/^([01]\d|2[0-3]):[0-5]\d$/.test(w2.uhrzeit))form.uhrzeit.value=w2.uhrzeit;
          if(!bearbeitet.has('laufband'))form.laufband.checked=!!w2.laufband;
          st.textContent='Ausgelesen. Bitte prüfen und bei Bedarf korrigieren.'+(w2.datum&&w2.datum!==heute()?' Der Screenshot scheint nicht von heute zu sein.':'');
        }else st.textContent='Trag Strecke und Zeit bitte selbst ein.';
        zeigen();
      }catch(err){if(sub.open&&leseAuftrag===auftrag)st.textContent=err.message;}
      finally{if(leseAuftrag===auftrag)leseAuftrag=null;}
    });
    form.foto.addEventListener('change',async()=>{
      const nr=++fotoNr;
      foto=null;
      form.querySelector('[data-fotoname]').textContent=nachweisText();
      try{
        const bild=await bildVorbereiten(form.foto.files[0]);
        if(!sub.open||nr!==fotoNr)return;
        foto=bild;sub.querySelector('.p696sp-status').textContent='';form.querySelector('[data-fotoname]').textContent=foto?'Nachweis gewählt · ändern':nachweisText();}
      catch(err){if(sub.open&&nr===fotoNr)sub.querySelector('.p696sp-status').textContent=err.message;}
    });
  }

  // 33 Nach dem Eintragen: Pack öffnen oder „Zählt. Heute aber kein Pack mehr.“
  function nachEintrag(dlg,d,x,refresh,msg){
    if(x.pack&&!x.pack.geoeffnet)return packOeffnen(dlg,d,x.pack,refresh,msg);
    const st=x.start||{},e=x.einheit||{},bonus=(x.bonus||[])[0];
    if(x.pack_grund==='elfmeter'){
      msg('Elfmeter verschossen. Dein Lauf zählt für Stempel und Wochenziel.');
      if(bonus)packOeffnen(dlg,d,bonus,refresh,msg);
      return;
    }
    if(!['tageslimit','wochenlimit'].includes(x.pack_grund)){if(bonus)packOeffnen(dlg,d,bonus,refresh,msg);return;}
    const wz=st.wochenziel||{};
    const sub=blatt(dlg,'Eingetragen','<p class="p696sp-gross">Zählt. '+(x.pack_grund==='tageslimit'?'Tageslimit erreicht.':'Wochenlimit erreicht.')+'</p>'+
      '<p>'+(x.pack_grund==='tageslimit'?'Für diesen Tag':'Für diese Woche')+' hast du alle Einheiten-Packs erhalten.</p>'+
      '<div class="p696sp-karte"><span class="p696sp-klein">'+(e.art==='sport'?'DEIN TRAINING':'DEIN LAUF')+'</span><br><b>'+zeile(e)+'</b></div><p class="p696sp-klein">DAS ZÄHLT TROTZDEM</p><ul class="p696sp-zurueck plus">'+
      (e.art==='lauf'?'<li><b>+'+km(e.meter)+' km</b> für Kilometer und Mannschaftsziel</li>':'<li><b>+'+esc(e.minuten)+' Minuten</b> Training</li>')+
      '<li>ein Stempel auf der <b>Stempelkarte</b>: '+esc(st.stempel?.n??0)+' von 16</li>'+
      '<li>eine Einheit für dein <b>Wochenziel</b>'+(wz.erreicht?': geschafft':'')+'</li></ul>'+
      '<p class="p696sp-hinweis">'+(bonus?'Dein Bonus-Pack wartet auf dich.':'Bonus-Packs zählen extra.')+'</p>',
      bonus?async()=>{sub.danach=()=>packOeffnen(dlg,d,bonus,refresh,msg);}:null,bonus?'Bonus-Pack öffnen':'',refresh);
    if(!bonus)sub.querySelector('form').insertAdjacentHTML('beforeend','<button type="button" class="p696-btn primary p696sp-haupt" data-fertig>Fertig</button>');
    sub.querySelector('[data-fertig]')?.addEventListener('click',()=>sub.close());
  }

  // 03 Pack öffnen, 08 Schatz, 31 Startpack: aufreißen, dann liegt alles auf einmal da (R1, Punkt 6). Gold, Schatz, Spieler- und Sonderkarten sind je eine Karte.
  function packOeffnen(dlg,d,pk,refresh,msg,extra){
    const sub=document.createElement('dialog');sub.className='p696-sheet p696sp p696sp-packblatt';sub.setAttribute('aria-label','Pack öffnen');sub.style.setProperty('--licht',GARN[pk.stufe]||GARN.bronze);
    dlg.append(sub);sub.showModal();
    let r=null;
    sub.onclose=()=>{blattZu=Date.now();sub.remove();if(!r)return;const p=Promise.resolve(refresh?.()).catch(()=>{});if(sub.zumSquad)p.finally(()=>gehe(dlg,'squad'));};
    const show=st=>st==='gold'||st==='legende';
    const zeig=(html,klasse)=>{sub.innerHTML='<div class="p696sp-schritt '+(klasse||'')+(ruhig()?'':' rein')+'">'+html+'</div><p role="status" class="p696sp-status"></p>';
      sub.querySelector('[data-zu]')?.addEventListener('click',()=>sub.close());sub.querySelector('.p696sp-haupt')?.focus();};
    const verdient=pk.quelle==='einheit'?'verdient mit '+esc(pk.text||''):pk.quelle==='vorfreude'?'Bis zum Start jeden Tag eins. Ohne Spielerkarten, ohne Schatz.':esc(pk.text||'Bonus-Pack');
    const titel=pk.quelle==='vorlage'?'Vorlage aus deinem Team':pk.quelle==='vorfreude'?'Dein Vorfreude-Pack':pk.quelle==='geschenk'?esc(pk.text||'Geschenk-Pack'):pk.quelle==='start'?'Dein Startpack':
      pk.quelle==='sonntag'?'Bronze-Pack für '+esc(pk.fuer||'dein Squad'):pk.quelle==='lager'?'Trainingslager':pk.quelle==='gemeinsam'?'Gemeinsam gelaufen':
      pk.quelle==='aufgabe'?'Foto-Aufgabe geschafft':pk.quelle==='ziel'?'Mannschaftsziel geschafft':'Dein '+esc(STUFE[pk.stufe])+'-Pack';
    const unter=pk.quelle==='vorlage'?'Jemand hat dir ein Bronze-Pack geschenkt.':pk.quelle==='ziel'?esc(String(pk.text||'').replace(/^Mannschaftsziel geschafft\.?\s*/,'')||'Ein Gold-Pack für jeden.'):pk.quelle==='geschenk'?'Ein Bronze-Pack für alle.':pk.quelle==='start'?esc(datumLang(pk.tag))+' · es geht los<br>Gold und bis zu vier zufällige Mitspieler für dein erstes Squad.':
      pk.quelle==='sonntag'?'Wochenziel im Squad geschafft':verdient;
    const schritt1=()=>zeig('<p class="p696sp-mitte">'+titel+'<br><span>'+unter+'</span></p><div class="p696sp-packbuehne '+esc(pk.stufe)+'">'+packSvg(pk.stufe,true)+'</div>'+
      '<button type="button" class="p696-btn primary p696sp-haupt" data-weiter>Pack aufreißen</button><button type="button" class="p696sp-neben" data-zu>Später öffnen</button>');
    const vorStart=pk.quelle==='vorfreude';
    const goldKarte=(n,oben,art)=>'<div class="p696sp-spielkarte sonder goldkarte'+(art?' '+art:'')+'">'+(oben?'<span class="p696sp-klein">'+oben+'</span>':'')+MUENZE+'<b class="p696sp-plus">+'+goldTxt(n)+'</b><span class="p696sp-goldwort">GOLD</span></div>';
    const standTxt=()=>'<p class="p696sp-mitte">Neuer Stand: <b>'+goldTxt(r.gold_jetzt)+' Gold</b>'+
      (r.platz_jetzt?' · Platz '+esc(r.platz_jetzt)+(r.platz_vorher&&r.platz_jetzt<r.platz_vorher?', '+(r.platz_vorher-r.platz_jetzt===1?'einen Platz':(r.platz_vorher-r.platz_jetzt)+' Plätze')+' hoch':''):'')+'</p>';
    const inhalt=()=>{
      const start=pk.quelle==='start',k=[],leute=start?(r.karten||[]):[];
      if(r.schatz_gold>0)k.push(goldKarte(r.schatz_gold,'DER SCHATZ','schatz'));
      if(r.gold>0||!leute.length)k.push(goldKarte(r.gold,r.schatz_gold>0?'AUS DEM PACK':''));
      if(r.spielerkarte){const c=r.spielerkarte;k.push('<div class="p696sp-spielkarte '+esc(pk.stufe)+'"><span class="p696sp-klein">SPIELERKARTE</span><div class="p696sp-foto" aria-hidden="true">'+trikot(c.name)+'</div><b>'+esc(c.name)+'</b>'+
        '<span>'+km(c.meter)+' KM · '+esc(c.einheiten||0)+' EINH.'+(c.fuenf?' · 5 KM '+dauer(c.fuenf):'')+'</span></div>');}
      if(r.sonderkarte){const [n,t]=SONDER[r.sonderkarte]||[r.sonderkarte,''];k.push('<div class="p696sp-spielkarte sonder '+patchTon(r.sonderkarte)+'">'+itemPatch(r.sonderkarte)+'<span class="p696sp-klein">'+(ANGRIFF.has(r.sonderkarte)?'ANGRIFF':r.sonderkarte==='schienbeinschoner'?'SCHUTZ':'BONUS')+'</span><b>'+esc(n)+'</b><span>'+esc(t)+'</span></div>');}
      leute.forEach(x=>k.push(karteHtml(x,{nurAnsicht:true,status:'Neu'})));
      const kopfText=start?['Dein erstes Squad',leute.length?'Trägt einer von ihnen eine Einheit ein, bekommst du Gold.':'Noch keine Mitspieler in der Runde. Karten kommen mit den Packs.']:
        r.schatz_gold>0?['Du hast ihn gefunden',(r.platz_vorher&&r.platz_jetzt&&r.platz_jetzt<r.platz_vorher?'Von Platz '+esc(r.platz_vorher)+' auf Platz '+esc(r.platz_jetzt)+'. ':'')+'Alle sehen den Schatz im Verlauf.']:
        ['Das ist drin','aus dem '+esc(STUFE[pk.stufe])+'-Pack'];
      const hinweis=start?(leute.length?'Der Kartenwert wächst mit ihren Einheiten. Bessere Karten ziehst du aus Gold- und Legenden-Packs.':''):
        !r.spielerkarte&&!r.sonderkarte?'':vorStart?'Noch nicht spielbar. Deine Karten bleiben auf der Hand.':
        r.spielerkarte?(r.spielerkarte.stufe>1?'Die Karte hattest du schon: Sie steigt auf Stufe '+esc(r.spielerkarte.stufe)+' und zahlt mehr.':'Die Spielerkarte liegt auf deiner Bank. Im Squad bringt sie dir Gold.'):
        'Sonderkarten findest du unter „Karten“.';
      zeig('<div class="p696sp-packkopf"><h2>'+kopfText[0]+'</h2><p>'+kopfText[1]+'</p></div>'+
        '<div class="p696sp-inhalt'+(k.length===1?' eine':k.length%2?' oben':'')+'" data-inhalt="'+k.length+'">'+k.map((x,i)=>x.replace('class="','style="--i:'+i+'" class="')).join('')+'</div>'+
        (hinweis?'<p class="p696sp-hinweis p696sp-mitte">'+hinweis+'</p>':'')+(start&&!(r.gold_jetzt>0)?'':standTxt())+(extra||'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-zu2>'+(start?'Zum Squad':'Fertig')+'</button>',(r.schatz_gold>0||show(pk.stufe)?'show':'')+(start?' start':''));
      // „Zum Squad“ führt wirklich hin (Lukas, 23.12.2026)
      sub.querySelector('[data-zu2]').onclick=()=>{if(start)sub.zumSquad=true;sub.close();};
      sub.scrollTop=0;
    };
    schritt1();
    sub.addEventListener('click',async e=>{
      if(!e.target.closest('[data-weiter]')||r)return;
      const b=e.target.closest('[data-weiter]');b.disabled=true;b.setAttribute('aria-busy','true');
      // Das Pack wackelt und reißt auf, während der Server öffnet (Lukas, 23.12.2026: beim Gold-Pack fehlte jeder Effekt)
      sub.querySelector('.p696sp-pack.gross')?.classList.add('reisst');sub.querySelector('[data-zu]')?.setAttribute('hidden','');
      try{[r]=await Promise.all([api2(d,'oeffnen',{id:pk.id}),new Promise(ok=>setTimeout(ok,ruhig()?0:pk.stufe==='gold'||pk.stufe==='legende'?900:600))]);inhalt();}
      catch(err){b.disabled=false;b.removeAttribute('aria-busy');sub.querySelector('.p696sp-pack.gross')?.classList.remove('reisst');sub.querySelector('[data-zu]')?.removeAttribute('hidden');sub.querySelector('.p696sp-status').textContent=err.message;}
    });
    return sub;
  }

  // 15 Regeln und Chancen: alle Werte kommen vom Server, nichts steht fest in der App
  async function regeln(dlg,d,offen){
    const w=(await api2(d,'regeln').catch(()=>null))?.werte;
    if(!w)return;
    const tk=w.tempo_kurz||{},tl=w.tempo_lang||{},du=w.dauer||{},mm=x=>dauer(x);
    const zeilen=[['bronze','Lauf ab '+km(w.einheit_meter)+' km oder '+esc(w.sport_min)+' Minuten anderer Sport'],
      ['silber',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km mit Schnitt unter '+mm(tk.silber)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.silber)+', oder Dauerlauf ab '+Math.round(du.silber/60)+' Minuten'],
      ['gold',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km unter '+mm(tk.gold)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.gold)+', oder Dauerlauf ab '+Math.round(du.gold/60)+' Minuten'],
      ['legende',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km unter '+mm(tk.legende)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.legende)]];
    const ch=w.pack_chancen||[],sk=(w.spielerkarte||{});
    const karte=(t,x)=>'<div class="p696sp-karte"><b>'+t+'</b><br><span>'+x+'</span></div>';
    // Aufklappbare Abschnitte, der erste ist offen (Lukas, 23.12.2026: strukturierter und ausführlicher)
    const teil=(k,titel,inhalt)=>'<details class="p696sp-regelteil" data-regel="'+k+'"'+((offen||'kurz')===k?' open':'')+'><summary>'+titel+'</summary><div>'+inhalt+'</div></details>';
    blatt(dlg,'Regeln und Chancen',
      teil('kurz','Kurz erklärt','<ol class="p696sp-drei"><li>Trainieren bringt Packs.</li><li>Gewinnen bringt Gold.</li><li>Karten sind zum Ausspielen.</li></ol>'+
        '<p>Jede Einheit, die du einträgst oder aufzeichnest, bringt ein Pack. Im Pack steckt Gold und manchmal eine Karte. Wer am Ende der Runde das meiste Gold hat, gewinnt. Gleichstand entscheiden die Laufkilometer.</p>'+
        '<p>Eintragen geht nur am selben Tag bis 23:59 Uhr.'+(w.einheit_meter&&w.sport_min?' Ein Lauf zählt ab '+km(w.einheit_meter)+' km, anderer Sport ab '+esc(w.sport_min)+' Minuten.':'')+'</p>')+
      teil('packs','Welches Pack für welche Einheit','<ul class="p696sp-regeln">'+zeilen.map(([k,t])=>'<li>'+packSvg(k)+'<div><b>'+STUFE[k]+'</b><br><span>'+t+'</span></div></li>').join('')+'</ul>'+
        '<p class="p696sp-hinweis">Pro Woche zählen '+esc(w.plaetze?.tempo)+' Tempoläufe und '+esc(w.plaetze?.dauer)+' Dauerläufe für die besseren Packs. Für Einheiten gibt es bis zu '+esc(w.packs_tag)+' '+(Number(w.packs_tag)===1?'Pack':'Packs')+' pro Tag und '+esc(w.packs_woche)+' pro Woche. Bonus-Packs zählen extra. Weitere Einheiten zählen für Stempel, Wochenziel, Wertungen und Duell. Der Dauerlauf braucht einen Schnitt unter '+mm(w.dauer_schnitt)+'. Auf dem Laufband zählt kein Tempo.</p>')+
      teil('gold','Gold, Schatz und Spielerkarten','<table class="p696sp-tab"><thead><tr><th>Chance</th>'+ch.map(c=>'<th>'+prozent(c)+'</th>').join('')+'</tr></thead><tbody>'+
        ['bronze','silber','gold','legende'].map(k=>'<tr><th>'+STUFE[k]+'</th>'+(w.pack_gold?.[k]||[]).map(g=>'<td>'+goldTxt(g)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
        karte('Der Schatz: '+goldTxt(w.schatz_gold)+' Gold',prozent(w.schatz_chance)+' Chance in jedem Pack, auch im Bronze-Pack. Alle sehen den Schatz im Verlauf.')+
        karte('Spielerkarte','Im Gold-Pack '+prozent(sk.gold)+', im Legenden-Pack '+prozent(sk.legende)+', im Silber-Pack '+prozent(sk.silber)+'. Nie deine eigene Karte.')+
        '<p class="p696sp-hinweis">Die Chancen sind für alle gleich und hängen nicht vom Tabellenplatz ab. Der Inhalt eines Packs steht fest, sobald es entsteht.</p>')+
      teil('squad','Dein Squad',karte('Bis zu vier Spielerkarten','Trägt ein Aufgestellter eine Einheit ein, bekommst du sofort Gold: '+
          ['bronze','silber','gold','legende'].map(k=>STUFE[k]+' '+goldTxt(w.squad_gold?.[k])).join(', ')+'. Gebucht wird es, sobald du in der Woche selbst trainiert hast oder pausierst. Sonst verfällt es am Sonntag.')+
        karte('Aufstieg','Ziehst du eine Karte noch einmal, steigt sie eine Stufe und zahlt '+esc(w.aufstieg_prozent)+' % mehr, bis Stufe '+(Number(w.aufstieg_max)+1)+'.')+
        karte('Sonntag','Für jede aufgestellte Karte, deren Spieler sein Wochenziel geschafft hat, ein Bronze-Pack. Es zählt dein Squad am Sonntag um 23:59 Uhr. Ein Wechsel pro Tag.')+
        karte('Startpack','Zum Start bekommst du Gold und bis zu vier zufällige Mitspieler. Sind noch nicht genug in der Runde, kommen Spielerkarten später mit den Packs.'))+
      teil('woche','Jede Woche',karte('Wochenwertung','Vier Listen: Laufkilometer, Trainingsminuten, schnellste 5 km, schnellste 10 km. Die besten '+(w.wertung_gold||[]).length+' jeder Liste bekommen '+(w.wertung_gold||[]).map(goldTxt).join(', ')+' Gold. Am Ende der Runde zählen die schnellsten 5 und 10 km über alle Wochen noch einmal, mit '+esc(w.ende_faktor)+'-fachem Gold.')+
        karte('Duell','Jeder hat pro Woche ein Duell über Laufkilometer. Ab Woche 2 forderst du am Montag selbst, sonst wird gelost. Sieg '+goldTxt(w.duell?.sieg)+' Gold, Gleichstand je '+goldTxt(w.duell?.gleich)+', Freilos '+goldTxt(w.duell?.freilos)+'. Wer pausiert, gibt sein Duell ab.')+
        karte('Gemeinsam laufen','Zu zweit oder zu dritt ein '+esc(STUFE[w.gemeinsam_stufe]||'')+'-Pack, ab '+esc(w.lager_ab)+' das Trainingslager mit einem '+esc(STUFE[w.lager_stufe]||'')+'-Pack für jeden, einmal pro Woche.')+
        karte('Foto-Aufgabe','Jede Woche ein Ort oder Motiv. Wer ein Foto hochlädt, bekommt ein '+esc(STUFE[w.aufgabe_stufe]||'')+'-Pack. Alle in der Runde sehen das Foto.')+
        karte('Mannschaftsziel','Schafft ihr zusammen das Ziel der Runde, bekommt jeder ein '+esc(STUFE[w.ziel_stufe]||'')+'-Pack.'))+
      teil('sonder','Alle Sonderkarten','<p class="p696sp-hinweis">Du sammelst die Karten schon. Ihre Effekte sind noch gesperrt.</p><ul class="p696sp-regeln sonder">'+(w.sonderkarten||[]).map(([k,c])=>'<li><span class="p696sp-klein">'+prozent(c)+(ANGRIFF.has(k)?' · ANGRIFF':k==='schienbeinschoner'?' · SCHUTZ':'')+'</span><b>'+esc((SONDER[k]||[k])[0])+'</b><span>'+esc((SONDER[k]||[0,''])[1])+'</span></li>').join('')+'</ul>')+
      teil('fair','Fair Play und Nachweise','<p>Jede Einheit braucht einen Nachweis: die Aufzeichnung in der App, einen Screenshot deiner Lauf-App oder ein Foto. Alle in der Runde sehen die Nachweise, nie deine Route.</p>'+
        '<p>Wirkt ein Eintrag komisch, tippst du im Verlauf auf „Melden“. Nur die Spielleitung sieht, wer gemeldet hat. Sie prüft, bestätigt oder streicht mit Grund. Gestrichenes nimmt Packs und Gold zurück.</p>'+
        '<p>Bist du krank oder verletzt, meldest du dich in deinem Bereich krank. Dann pausieren Duell und Wochenziel, bis du dich wieder fit meldest.</p>'),
      null,'',null);
  }

  // 16 Krank melden: Pause über die bestehende Pause der Laufchallenge (315), offen bis „Ich bin wieder fit“
  function krank(dlg,d,refresh,msg){
    const sp=states.get(d)?.spiel||{},ende=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date(d.ende));
    const pausiert=!!sp.pause;
    const sub=blatt(dlg,pausiert?'Gute Besserung':'Krank melden',pausiert?
      '<p class="p696sp-gross">Du pausierst seit '+esc(tagName(sp.pause.ab))+'.</p><p>Verlauf und Tabelle kannst du weiter ansehen. Eintragen und Packs öffnen gehen wieder, wenn du dich fit meldest.</p><p class="p696sp-hinweis">Erst melden, wenn es wirklich geht.</p>':
      '<p class="p696sp-gross">Krank oder verletzt?</p><p>Dann pausierst du. Niemand trainiert krank für ein Pack.</p><ul class="p696sp-zurueck plus"><li>Du kannst nichts eintragen und keine Packs öffnen, bis du dich wieder fit meldest.</li><li>Im Verlauf steht, dass du pausierst.</li><li>Verlauf und Tabelle kannst du weiter ansehen.</li></ul><p class="p696sp-hinweis">Du kannst dich jederzeit wieder fit melden.</p>',
      async()=>{await P696Tracker.rpc('p696_locker',{c:d.id,aktion:'pause',p:{bis:pausiert?'':ende}});msg(pausiert?'Schön, dass du wieder dabei bist.':'Gute Besserung.');},
      pausiert?'Ich bin wieder fit':'Ich pausiere',refresh);
    return sub;
  }

  // ===== 0.99.680: eigene Hülle nach dem UI-Konzept (docs/696-spielschicht/ui-konzept). Kein Kopf und keine Reiter der alten Laufchallenge. =====
  const berlinTag=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date(t));
  const tagPunkt=t=>{const x=berlinTag(t).split('-');return x[2]+'.'+x[1]+'.';};
  const patchKeys=['joker','doppelpack','elfmeter','doppelpass','videobeweis','vorlage','schienbeinschoner','blutgraetsche','abwerbung','rotekarte','abstauber','gold'];
  function patchTon(key){
    if(key==='joker'||key==='videobeweis')return 'violett';
    if(key==='vorlage'||key==='elfmeter')return 'mint';
    if(key==='abstauber'||key==='abwerbung')return 'bernstein';
    return ANGRIFF.has(key)?'koralle':'eis';
  }
  function itemPatch(key){
    const i=patchKeys.indexOf(key);
    return i<0?'':'<span aria-hidden="true" class="p696sp-item p696sp-col'+(i%4)+' p696sp-row'+Math.floor(i/4)+(key==='gold'?' p696sp-muenze':'')+'"></span>';
  }
  const MUENZE=itemPatch('gold');
  const minipack=(stufe,leer)=>leer?'<svg class="p696sp-mp" aria-hidden="true" viewBox="0 0 24 34"><path fill="none" stroke="#9db0a5" stroke-width="1.5" stroke-dasharray="3 2" d="M1 4l2-2 3 3 3-3 3 3 3-3 3 3 3-3 2 2v26l-2 2-3-3-3 3-3-3-3 3-3-3-3 3-2-2z"/></svg>':packSvg(stufe,false).replace('p696sp-pack ','p696sp-mp ');
  const ICON={team:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',puls:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    squad:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    tabelle:'<path d="M6 20V10M12 20V4M18 20v-6"/>',karten:'<rect x="3" y="5" width="13" height="16" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',kamera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
    blitz:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',schild:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
  const ikon=(k,w)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round">'+ICON[k]+'</svg>';
  const zuKnopf='<button type="button" class="p696sp-zu" data-go="zu" aria-label="Schließen">×</button>';
  // Kopf jeder Seite: links Bereich, Titel und eine leise Zeile darunter (unter), rechts nur Knöpfe (Lukas, 23.12.2026: keine Angaben mehr oben rechts)
  function kopf(lbl,titel,rechts,unter){
    return '<header class="p696sp-seitenkopf"><div>'+(lbl?'<p class="p696sp-lbl">'+lbl+'</p>':'')+'<h1>'+titel+'</h1>'+(unter?'<p class="p696sp-unter">'+unter+'</p>':'')+'</div><div class="p696sp-kopfrechts">'+(rechts||'')+zuKnopf+'</div></header>';
  }
  // Eigener Bereich für alles rund um die Person: Profil, Regeln, Krank melden, Daten (Lukas, 23.12.2026)
  const ichKnopf='<button type="button" class="p696sp-ich" data-go="tab/profil" aria-label="Dein Profil, Regeln und Krank melden">'+
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></button>';
  // Zeile zum Antippen statt unterstrichener Links (Lukas, 23.12.2026: Links passen nicht zum Design)
  const zeilenKnopf=(art,titel,text,mehr)=>'<button type="button" class="p696sp-zeilenknopf" '+(art.startsWith('tab/')?'data-go':'data-spiel')+'="'+art+'"'+(mehr||'')+'><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  const vorTxt=t=>{const m=(Date.now()-new Date(t).getTime())/6e4;if(m<1)return 'gerade eben';if(m<60)return 'vor '+Math.floor(m)+' Min.';if(m<12*60)return 'vor '+Math.floor(m/60)+' Std.';
    const tg=berlinTag(t),h=heute();if(tg===h)return 'heute';if(tageBis(tg,h)===1)return 'gestern';return tagName(tg).replace(/^./,c=>c.toUpperCase());};
  const kmKurz=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:1});

  // 11 Anmeldung: drei Sätze, Einverständnis (Pflicht und freiwillig vom Server), Vorfreude-Packs, ein Knopf
  function anmeldungHtml(d,a){
    if(!a)return '';
    const kick='696 Run Club · '+tagPunkt(d.start)+' bis '+tagPunkt(d.ende);
    const sek=(t,inh)=>'<div class="p696sp p696sp-seite p696sp-anmeldung" data-spiel-anmeldung>'+kopf(esc(kick),t)+inh+'</div>';
    if(a.mitglied)return '';
    // Bei fehlender Berechtigung liefert der Server nur darf und erwachsen.
    if(a.erwachsen===false)return sek('Ab 18 Jahren','<div class="p696sp-k"><p>Deine Kilometer kannst du weiter im Jugendbereich festhalten.</p></div>');
    if(a.darf===false && a.offen!==false)return sek('Kader fehlt','<div class="p696sp-k"><p>Für die Anmeldung braucht es einen Platz im Kader der Ersten oder Zweiten.</p></div>');
    if(a.offen===false){
      if(Date.parse(d.ende)<Date.now())return sek('Runde beendet','<div class="p696sp-k"><p>Die Anmeldung ist abgeschlossen.</p></div>');
      return sek('Noch zu','<div class="p696sp-k"><p>Wenn die Anmeldung öffnet, kannst du hier mitmachen.</p></div>');
    }
    if(a.offen!==true||a.erwachsen!==true||a.darf!==true)return sek('Bitte neu laden','<div class="p696sp-k"><p>Bitte öffne die Runde später erneut.</p></div>');
    const box=(x,pflicht)=>'<label class="p696sp-haken'+(pflicht?' pflicht':'')+'"><input type="checkbox" name="'+esc(x.key)+'"'+(pflicht?' required':'')+'><span>'+esc(x.text)+(pflicht?'':' <em>freiwillig</em>')+'</span></label>';
    const n=Number(a.vorfreude_packs)||0;
    return sek('Bist du dabei?','<ol class="p696sp-drei2"><li><b>1</b><span>Trainieren bringt Packs.</span></li><li><b>2</b><span>Gewinnen bringt Gold.</span></li><li><b>3</b><span>Karten sind zum Ausspielen.</span></li></ol>'+
      '<p class="p696sp-leise">Wer am '+esc(tagPunkt(d.ende))+' das meiste Gold hat, gewinnt.</p><p class="p696sp-lbl">Dein Einverständnis</p><div class="p696sp-haken-liste">'+
      (a.pflicht||[]).map(x=>box(x,true)).join('')+(a.freiwillig||[]).map(x=>box(x,false)).join('')+'</div>'+
      (a.hinweis?'<p class="p696sp-leise klein">'+esc(a.hinweis)+' Mehr dazu in der <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>':'')+
      (n>0?'<div class="p696sp-frueh2">'+minipack('bronze')+'<div><b>Früh dran: '+n+(n===1?' Vorfreude-Pack':' Vorfreude-Packs')+'</b><span>'+(n===1?'Heute gibt es eins.':'Ab heute jeden Tag eins bis zum Start. Das erste gibt es sofort.')+'</span></div></div>':'')+
      '<p role="status" class="p696sp-status" data-anmeldung-status></p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="anmelden">'+(n>0?'Anmelden und erstes Pack öffnen':'Anmelden')+'</button>');
  }
  async function anmelden(dlg,d,b,refresh,msg){
    const a=states.get(d)?.anmeldung,sec=b.closest('[data-spiel-anmeldung]'),st=sec.querySelector('[data-anmeldung-status]');
    const haken={};sec.querySelectorAll('.p696sp-haken input').forEach(i=>haken[i.name]=i.checked);
    const fehlt=(a.pflicht||[]).find(x=>!haken[x.key]);
    if(fehlt){st.textContent='Bitte bestätige alle Punkte ohne „freiwillig“.';sec.querySelector('input[name="'+fehlt.key+'"]')?.focus();return;}
    b.disabled=true;st.textContent='';
    try{
      const r=await api2(d,'beitreten',{fassung:a.fassung,text_sha:a.text_sha,haken});
      msg('Du bist dabei.');
      await refresh();
      if(r.pack){
        const tage=Number(r.tage_bis_start)||0,v=r.vorfreude||{};
        packOeffnen(dlg,d,r.pack,refresh,msg,'<div class="p696sp-zwei p696sp-danach"><div class="p696sp-karte"><span class="p696sp-klein">START DER CHALLENGE</span><br><b>'+(tage===1?'morgen':tage>1?'in '+tage+' Tagen':esc(tagPunkt(r.start_tag||d.start)))+'</b></div>'+
          (v.morgen?'<div class="p696sp-karte"><span class="p696sp-klein">NÄCHSTES VORFREUDE-PACK</span><br><b>morgen</b></div>':'')+'</div>');
      }
    }catch(err){b.disabled=false;st.textContent=err.message;if(/geändert/.test(err.message))await refresh().catch(()=>{});}
  }

  // 30 Vor dem Start: Countdown, heutiges Vorfreude-Pack, Gesammeltes, Startpack, Angemeldete
  function vorStartHtml(d,s){
    const sp=s.spiel,v=sp.vorfreude||{},offen=(sp.packs_offen||[]).filter(p=>p.quelle==='vorfreude'),n=Number(v.gesammelt)||0,ges=Number(v.gesamt)||n;
    const heuteLang=datumLang(sp.heute||heute());
    const t=sp.tage_bis_start;
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start data-vorstart>'+kopf('696 Run Club · '+esc(heuteLang),t===1?'Morgen geht es los':t===0?'Heute geht es los':Number.isInteger(t)&&t>1?'Noch '+esc(t)+' Tage':'Vor dem Start',ichKnopf)+
      gestrichenHtml(d,s)+leitHinweis(s)+
      (offen.length?'<div class="p696sp-vorpack"><p class="p696sp-lbl">Vorfreude-Pack · '+Math.max(1,n-offen.length+1)+' von '+esc(ges)+'</p>'+packSvg('bronze',true)+
        '<button type="button" class="p696sp-gross-knopf" data-spiel="oeffnen" data-pack="'+esc(offen[0].id)+'">'+(offen.length>1?offen.length+' Packs öffnen':'Heutiges Pack öffnen')+'</button>'+
        '<p class="p696sp-leise">Bis zum Start jeden Tag eins. Ohne Spielerkarten, ohne Schatz.</p></div>':
        '<div class="p696sp-k"><b>'+(v.morgen?'Das nächste Vorfreude-Pack kommt morgen.':'Alle Vorfreude-Packs sind offen.')+'</b></div>')+
      '<div class="p696sp-zwei"><div class="p696sp-k"><p class="p696sp-lbl">Schon gesammelt</p><span class="p696sp-zahlzeile">'+MUENZE+'<b class="p696sp-heim">'+goldTxt(v.gold)+'</b></span></div>'+
      '<div class="p696sp-k"><p class="p696sp-lbl">Sonderkarten</p><b class="p696sp-heim">'+esc(v.sonderkarten||0)+'</b><span class="p696sp-leise klein">Noch nicht spielbar</span></div></div>'+
      '<div class="p696sp-k p696sp-zeile"><svg class="p696sp-mp blau" aria-hidden="true" viewBox="0 0 24 34"><path fill="#2F8BEF" d="M0 3l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3v28l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3z"/></svg><div><b>Am '+esc(tagPunkt(sp.start_tag||d.start))+': dein Startpack</b><span class="p696sp-leise">Gold und bis zu vier Spielerkarten für dein erstes Squad.</span></div></div>'+
      '<div class="p696sp-k p696sp-zeile zwischen"><span>Angemeldet</span><b class="p696sp-heim">'+esc(sp.teilnehmer)+(sp.berechtigt?' von '+esc(sp.berechtigt):'')+'</b></div></div>';
  }
  // Hinweis für die Spielleitung auf dem Start: mit offenen Prüfungen oben und warm, sonst unten als Link
  function leitHinweis(s){
    if(!s.spielleitung)return '';
    const n=Number(s.leitung?.zahlen?.zu_pruefen)||0;
    // Die Spielleitung erreicht ihre Seite immer über den Start; warm nur, wenn etwas zu prüfen ist
    return '<button type="button" class="p696sp-k p696sp-leitkarte'+(n?'':' ruhig')+'" data-go="tab/admin"><span><span class="p696sp-lbl">Spielleitung</span><b>'+(n?n+(n===1?' Eintrag zu prüfen':' Einträge zu prüfen'):'Nichts zu prüfen')+'</b></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }

  // Tracker.state() filtert bereits nach dem angemeldeten Konto.
  function laufZurueck(d){
    return d?.darf&&d.teilnahme&&d.id&&P696Tracker.state?.()?.run?.c===d.id
      ?'<button type="button" class="p696sp-gross-knopf" data-go="tab/lauf">Zurück zu deinem Lauf</button>':'';
  }
  // Wartet ein eigener Lauf auf die Spielleitung, sagt der Start warum (R1, Punkt 10)
  function pruefKarte(s){
    const l=(s.meine||[]).filter(inPruefung);if(!l.length)return '';
    return '<div class="p696sp-k p696sp-inpruefung" data-inpruefung><p class="p696sp-lbl orange">Wird geprüft</p>'+l.slice(0,3).map(e=>'<div><b>'+zeile(e)+'</b> <span class="p696sp-leise klein">'+esc(tagTxt(e.tag))+'</span><p>'+esc(pruefText(e.pruefgrund))+'</p></div>').join('')+
      (l.length>3?'<p class="p696sp-leise klein">Und '+(l.length-3)+' weitere im Verlauf.</p>':'')+'</div>';
  }
  // 01 Start
  function startHtml(d,s){
    const sp=s.spiel;if(!sp?.teilnahme)return '';
    if(sp.vor_start)return vorStartHtml(d,s);
    const wz=sp.wochenziel||{},pl=sp.plaetze||{},pw=sp.packs_woche||[],max=sp.packs_woche_max||5;
    const fehlE=Math.max(0,(wz.ziel_einheiten||3)-(wz.einheiten||0)),fehlL=Math.max(0,(wz.ziel_laeufe||2)-(wz.laeufe||0)),fehl=Math.max(fehlE,fehlL);
    const wzTxt=wz.erreicht?'Gold-Pack verdient':fehlL===fehl?'noch '+fehl+(fehl===1?' Lauf':' Läufe')+' bis zum Gold-Pack':fehlL?'noch '+fehl+' Einheiten, davon '+fehlL+(fehlL===1?' Lauf':' Läufe'):'noch '+fehl+(fehl===1?' Einheit':' Einheiten')+' bis zum Gold-Pack';
    const zielE=wz.ziel_einheiten||3,balken=Array.from({length:zielE},(_,i)=>'<span class="'+(i<Math.min(wz.einheiten||0,zielE)?'voll':'')+'"></span>').join('');
    const slots=Array.from({length:max},(_,i)=>pw[i]?minipack(pw[i].stufe):minipack('',true)).join('');
    const geschenk=(sp.packs_offen||[]).find(p=>p.quelle==='geschenk'),startpack=(sp.packs_offen||[]).find(p=>p.quelle==='start'),
      sonntag=(sp.packs_offen||[]).filter(p=>p.quelle==='sonntag'),offen=(sp.packs_offen||[]).filter(p=>p!==geschenk&&p!==startpack&&p.quelle!=='sonntag');
    const haupt=laufZurueck(d)||(sp.vorbei?'<button type="button" class="p696sp-gross-knopf" data-go="tab/tabelle">Vorläufige Tabelle ansehen</button>':sp.pause?'<div class="p696sp-k p696sp-pause"><b>Du pausierst.</b><span class="p696sp-leise">Eintragen und Packs öffnen gehen wieder, wenn du dich fit meldest.</span></div><button type="button" class="p696sp-gross-knopf" data-spiel="krank">Ich bin wieder fit</button>':
      sp.offen?'<button type="button" class="p696sp-gross-knopf" data-spiel="eintragen">'+ikon('plus',3)+'Einheit eintragen</button>':
      '<div class="p696sp-k"><b>Eintragen ist gerade geschlossen.</b><span class="p696sp-leise">Den aktuellen Stand findest du in der Tabelle.</span></div>');
    const packKarte=(pk,titel,text,extra)=>'<div class="p696sp-k p696sp-zeile p696sp-packkarte" '+extra+'>'+minipack(pk.stufe||'bronze')+'<div><b>'+titel+'</b><span class="p696sp-leise">'+text+'</span></div>'+
      '<button type="button" class="p696sp-knopf" data-spiel="oeffnen" data-pack="'+esc(pk.id)+'">Öffnen</button></div>';
    // Squad- und Duell-Kachel
