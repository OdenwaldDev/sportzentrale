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
  // Spielrunden (510): Lücken ab 45 s (gesperrtes iPhone, Neuladen) zählen mit der Luftlinie, solange ihr Tempo höchstens „grenze“ (tempo_pruefen, m/s) ist.
  // Punkte ungenauer als 45 m fallen vorher weg, der Abschnitt spielt keine Rolle. Gleiche Regel wie private.p696_strecke, der Server ist maßgeblich.
  const genau=p=>p[3]<=45;
  function schritt(a,b,grenze) {
    if(!a)return null;
    const dt=b[0]-a[0], m=distance(a,b), luecke=dt>45, v=m/dt;
    return {dt,m,luecke,zaehlt:luecke?v<=grenze:dt>=0.2&&v>=0.55&&v<=7};
  }
  // beginn und ende in Sekunden. Zeit = Ende minus Beginn, Zwischenzeiten ab Beginn.
  function strecke(points,{beginn,ende,grenze}) {
    let m=0,gemessen=0,mess=0,bruecken=0,zuSchnell=0,last=null; const splits=[],gut=points.filter(genau),t0=beginn??points[0]?.[0]??0;
    gut.forEach((p,i)=>{
      const s=schritt(gut[i-1],p,grenze); if(!s)return;
      if(!s.zaehlt){if(s.luecke)zuSchnell++;return;}
      const before=m; m+=s.m;
      if(s.luecke){if(s.m>=50)bruecken++;}else{gemessen+=s.m;mess+=s.dt;last=s;}
      for(let k=Math.floor(before/1000)+1;k<=Math.floor(m/1000);k++) splits.push(Math.round(p[0]-(m-k*1000)/s.m*s.dt-t0));
    });
    return {m,sec:Math.max(0,Math.floor((ende??points.at(-1)?.[0]??t0)-t0)),splits,gemessen,mess,flott:mess>0&&gemessen/mess>grenze,bruecken,zuSchnell,last};
  }
  // Pack-Stufe eines Laufs wie private.p696_pack_stufe. w: Spielwerte vom Server, frei: ob in dieser Woche noch ein Platz für Tempo oder Dauer offen ist.
  const RANG={bronze:1,silber:2,gold:3,legende:4};
  function packStufe(w,m,s,frei={}) {
    if(!(m>0)||!(s>0))return 'bronze';
    const v=s*1000/m,band=m>=w.tempo_lang_ab?w.tempo_lang:w.tempo_kurz;
    const t=frei.tempo===false||m<w.tempo_kurz_ab?null:['legende','gold','silber'].find(x=>v<band[x]);
    const d=frei.dauer===false||v>=w.dauer_schnitt?null:['gold','silber'].find(x=>s>=w.dauer[x]);
    return [t,d].filter(Boolean).sort((a,b)=>RANG[b]-RANG[a])[0]||'bronze';
  }
  // Was bis zur nächsten Stufe fehlt: zuerst die Einheit, dann Strecke oder Zeit im bisherigen Schnitt, sonst das Tempo.
  // {jetzt, naechste, art:'einheit'|'strecke'|'zeit'|'tempo'|'hoechste', rest (m, s oder Zielschnitt in s/km), anteil 0..1}; null, solange die Werte fehlen.
  function packZiel(w,m,s,frei={}) {
    if(!(w?.einheit_meter>0&&w.tempo_kurz_ab>0&&w.tempo_lang_ab>0&&w.tempo_kurz?.silber>0&&w.tempo_lang?.silber>0&&w.dauer_schnitt>0&&w.dauer?.silber>0))return null;
    if(m<w.einheit_meter)return {jetzt:null,naechste:'bronze',art:'einheit',rest:w.einheit_meter-m,anteil:m/w.einheit_meter};
    const v=s*1000/m,jetzt=packStufe(w,m,s,frei),wege=[];
    for(const ab of [w.tempo_kurz_ab,w.tempo_lang_ab])if(m<ab){const x=packStufe(w,ab,v*ab/1000,{...frei,dauer:false});if(RANG[x]>RANG[jetzt])wege.push({naechste:x,art:'strecke',rest:ab-m,anteil:m/ab,dt:(ab-m)*v/1000});}
    if(frei.dauer!==false&&v<w.dauer_schnitt)for(const x of ['silber','gold'])if(s<w.dauer[x]&&RANG[x]>RANG[jetzt])wege.push({naechste:x,art:'zeit',rest:w.dauer[x]-s,anteil:s/w.dauer[x],dt:w.dauer[x]-s});
    const band=m>=w.tempo_lang_ab?w.tempo_lang:w.tempo_kurz,ziele=[],weg=wege.sort((a,b)=>a.dt-b.dt)[0];
    if(frei.tempo!==false)for(const x of ['silber','gold','legende'])if(RANG[x]>RANG[jetzt]&&v>=band[x]){ziele.push([x,band[x]]);break;}
    // Fehlen am Schnitt höchstens zehn Prozent, ist das Tempo näher als mehr als eine Viertelstunde Weiterlaufen
    if(weg&&!(m>=w.tempo_kurz_ab&&ziele.length&&ziele[0][1]>=v*0.9&&weg.dt>900)){delete weg.dt;return {jetzt,...weg};}
    if(frei.dauer!==false&&v>=w.dauer_schnitt&&RANG[jetzt]<RANG.silber)ziele.push(['silber',w.dauer_schnitt]);
    const z=ziele.sort((a,b)=>b[1]-a[1])[0];
    return z?{jetzt,naechste:z[0],art:'tempo',rest:z[1],anteil:Math.min(1,z[1]/v)}:{jetzt,naechste:null,art:'hoechste',rest:0,anteil:1};
  }
  const storageError=()=>new Error("Kein Zugriff auf den Gerätespeicher. Prüfe, ob die App Daten speichern darf, und versuche es erneut.");
  let db;
  function open() {
    if(db)return db;
    const pending=new Promise((ok,no)=>{
      let req;
      try{req=indexedDB.open('svbsc-project696',1);}catch{no(storageError());return;}
      req.onupgradeneeded=()=>req.result.createObjectStore('session',{keyPath:'key'});
      req.onsuccess=()=>{
        const conn=req.result;
        const forget=()=>{if(db===pending)db=null;};
        conn.onclose=forget;
        conn.onversionchange=()=>{forget();conn.close();};
        ok(conn);
      };
      req.onerror=()=>no(storageError());
    });
    db=pending;
    // Auch ein synchroner Fehler beim Öffnen darf spätere Versuche nicht blockieren.
    pending.catch(()=>{if(db===pending)db=null;});
    return pending;
  }
  async function access(mode,task,retry=true) {
    const pending=open(),conn=await pending;
    let tr;
    try{tr=conn.transaction('session',mode);}
    catch(e){
      if(e.name!=='InvalidStateError'||!retry)throw storageError();
      // Hier wurde noch kein Auftrag erteilt. Abgebrochene Schreibvorgänge nie blind wiederholen.
      if(db===pending)db=null;
      return access(mode,task,false);
    }
    return new Promise((ok,no)=>{
      const req=task(tr.objectStore('session'));
      tr.oncomplete=()=>ok(req?.result); tr.onabort=tr.onerror=()=>no(new Error('Speichern fehlgeschlagen. Prüfe den freien Speicher und versuche es erneut.'));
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
  // Zeit am exakten Distanzpunkt linear interpolieren. Beide Fensterkanten prüfen.
  function freeBest(points){
    const path=[[0,0]],best={};let meters=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dt=b[0]-a[0],step=distance(a,b);
      if(!Number.isFinite(step)||Math.max(a[3],b[3])>30||a[4]!==b[4]||!(dt>=.2&&dt<=30)||step>7*dt)return {};
      if(step>=.55*dt)meters+=step;
      path.push([meters,b[0]-points[0][0]]);
    }
    for(const target of [1000,5000,10000]){
      if(meters<target)continue;
      let min=Infinity;
      for(const reverse of [false,true]){
        const track=reverse?path.slice().reverse().map(([m,t])=>[meters-m,path.at(-1)[1]-t]):path;
        let j=1;
        for(const [m,t] of track){
          while(j<track.length&&track[j][0]<m+target)j++;
          if(j===track.length)break;
          const [x,y]=track[j-1],[u,v]=track[j];
          if(u>x)min=Math.min(min,y+(v-y)*(m+target-x)/(u-x)-t);
        }
      }
      if(Number.isFinite(min)&&min>=target/7)best[target]=Math.ceil(min);
    }
    return best;
  }
  return {freeBest,distance,segment,metrics,genau,schritt,strecke,packStufe,packZiel,make,point,list,put,remove,mapPath,ftms};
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
  // Spielrunden (510, Lukas 23.12.2026): keine Pause mehr. phase 'recording' heißt, der Lauf ist offen, auch wenn gerade nicht gemessen wird
  // (gesperrt, neu geladen, andere App); 'paused' heißt beendet und wartet auf Speichern. Zeit = Ende minus Beginn, Lücken wie in E.strecke.
  const spielt=r=>r?.spiel===true;
  let zurueckAm=0,takt=0;  // seit wann nach einer Lücke wieder gemessen wird, letzter Takt des Zeitgebers (Sekunden)
  const grenze=r=>r?.grenze>0?r.grenze:4.8;
  const beginnS=r=>Date.parse(r.data.beginn)/1000;
  function dauer(r=run,jetzt=Date.now()/1000){
    if(!r?.data.punkte.length)return 0;
    const ende=r.phase==='recording'?Math.max(jetzt,r.data.punkte.at(-1)[0]):r.data.ende?Date.parse(r.data.ende)/1000:r.data.punkte.at(-1)[0];
    return Math.max(0,Math.floor(Math.min(ende,(r.until||Infinity)/1000)-beginnS(r)));
  }
  const bilanz=r=>E.strecke(r.data.punkte,{beginn:beginnS(r),ende:Date.parse(r.data.ende)/1000,grenze:grenze(r)});
  // Nach einer Lücke erst wieder messen: Wer weiterläuft, kommt in drei Minuten über 35 m. Ohne neue Messung gelten 15 Minuten ab der Rückkehr.
  function standZuLang(t=Date.now()/1000){
    if(stillSeit(t)<STILL_S)return false;
    if(!spielt(run)||!zurueckAm)return true;
    return t-zurueckAm>=((run.data.punkte.at(-1)?.[0]||0)>=zurueckAm?180:STILL_S);
  }
  // Fast leer (Lukas, 24.12.2026): Das iPhone war gesperrt und hat nicht gemessen. blind = Sekunden im Hintergrund ohne Messung, gesamt = Sekunden bis zum Ende
  // vor dem Kürzen. Fehlt mindestens ein Viertel der Zeit und liegt die Strecke unter 60 % dessen, was im gemessenen Tempo (sonst 10:00 min/km) zu erwarten
  // war, bietet das Ziel den Screenshot an. Wer nach mindestens 3 km nur das Beenden vergessen hat (gekürzt), bekommt das nicht.
  function blindDazu(r,seit){
    // Ohne ersten Fix bleibt die Nachweisoption erhalten. Der erste Fix setzt den Laufbeginn neu.
    const jetzt=Date.now()/1000;
    const letzter=r.data.punkte.findLast(E.genau)?.[0]??beginnS(r);
    const von=Math.max(letzter,seit||0);
    if(jetzt-von<=45)return false;
    const neu=jetzt-Math.max(von,r.blindBis||0);
    if(neu<=0)return false;
    r.blind=(r.blind||0)+Math.round(neu);
    r.blindBis=jetzt;
    return true;
  }
  function fastLeer(r=run){
    const zeit=Math.max(r?.gesamt||0,r?.blind||0);
    if(!spielt(r)||!(r.blind>=180)||r.blind<zeit/4)return false;
    const b=r.data.punkte.length>1?bilanz(r):null,m=b?.m||0;
    if(r.gekuerzt&&m>=3000)return false;
    return m<.6*zeit*(b?.mess>=60?Math.min(grenze(r),b.gemessen/b.mess):1000/600);
  }
  // Bis zur letzten Bewegung kürzen (Abschaltung nach 15 Minuten ohne Bewegung)
  function kuerzen(r){
    const cut=(r.bewegt||0)+5;
    r.data.punkte=r.data.punkte.filter(p=>p[0]<=cut);r.gekuerzt=true;
    if(r.data.punkte.length)r.data.ende=new Date(Math.round(r.data.punkte.at(-1)[0]*1000)).toISOString();
  }
  async function autoStop(){
    const r=run;if(!r||autoBusy||r.phase==='queued')return;autoBusy=true;
    try{
      await pause('Seit 15 Minuten keine Bewegung. Dein Lauf wurde automatisch beendet.',true);
      if(run!==r||r.owner!==owner())return;
      if(spielt(r)){
        r.gesamt=Math.round(Date.now()/1000-beginnS(r));kuerzen(r);
        const b=r.data.punkte.length>1?bilanz(r):{m:0,sec:0};r.preview=b.m;r.moving=b.sec;
        const info={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn,m:b.m,sec:b.sec,spiel:true};
        // Von selbst gespeichert, stünde sie dem Screenshot im Weg (für die Zeit gibt es dann schon einen Lauf). Sie wartet darum im Ziel auf die Entscheidung.
        if(r.free){await save();notify();return;}
        if(fastLeer(r)){await save();notify();info.offen=true;window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));return;}
        if(b.m<100){await discard();info.leer=true;}
        else await finish();
        window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));
        return;
      }
      const cut=(r.bewegt||0)+5;
      r.data.punkte=r.data.punkte.filter(p=>p[0]<=cut);
      const m=E.metrics(r.data.punkte);r.preview=m.m;r.moving=m.sec;
      const info={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn,m:m.m,sec:m.sec};
      if(r.data.punkte.length<2||m.m<50){await discard();info.leer=true;}
      else await finish();
      window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));
    }finally{autoBusy=false;}
  }
  function stillPruefen(){
    if(spielt(run)){
      // Der Zeitgeber stand still (Handy gesperrt): Die alte Standzeit sagt nichts, erst eine neue Messung abwarten.
      const t=Date.now()/1000;if(takt&&t-takt>90)zurueckAm=t;takt=t;
      if(document.hidden&&rewatch)return;
    }
    if(active&&run&&standZuLang())void autoStop();
  }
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
  // Meldungen aus Netz und Datenbank in Alltagssprache. Eigene Sätze des Servers (P0…, 23P01 und weitere) bleiben, wie sie sind.
  function klartext(error){
    const c=String(error?.code||'');
    if(['57014','55P03','40P01','40001'].includes(c)||/^PGRST00/.test(c))return 'Der Server ist gerade ausgelastet. Versuch es gleich noch einmal.';
    if(!c&&/fetch|network|load failed|connection|abort|timed? ?out/i.test(error?.message||''))return 'Keine Verbindung. Versuch es gleich noch einmal.';
    return error?.message||'Das hat nicht geklappt. Versuch es gleich noch einmal.';
  }
  async function rpc(name,args,uid=owner()){
    const sb=window.SVBC.sb;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==owner()||uid!==session?.user?.id||!session.access_token)
      throw new Error('Das Konto hat gewechselt. Öffne die Laufchallenge erneut.');
    // Use the very session we checked, including when another tab signs in during this request.
    const {data,error,status}=await sb.rpc(name,args).setHeader('Authorization','Bearer '+session.access_token);
    if(error)throw Object.assign(new Error(klartext(error)),{code:error.code,retry:status===0||status===408||status===429||status>=500});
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
  // Das System gibt die Sperre bei jedem Wechsel der App frei. Neu angefordert wird bei der Rückkehr und solange gemessen wird alle 30 Sekunden,
  // falls es nicht geklappt hat (Stromsparmodus, Seite noch nicht ganz im Vordergrund). state().wach sagt der Laufseite, ob es gerade gilt.
  let wake=null,wakeFragt=false;
  async function wakeOn(){
    if(!active||wake&&!wake.released||document.hidden||!navigator.wakeLock?.request)return;
    // Eine hängende Systemanfrage darf den nächsten 30-Sekunden-Takt nicht blockieren.
    const now=globalThis.performance?.now?.()??Date.now();
    if(wakeFragt&&now-wakeFragt.at<29000)return;
    // Beim App-Wechsel kann eine noch offene Anfrage ihre Gültigkeit verlieren.
    const request={at:now};wakeFragt=request;let w=null;
    try{w=await navigator.wakeLock.request('screen');}catch(_){}
    const current=wakeFragt===request;
    if(current)wakeFragt=false;
    if(!w)return;
    if(!current||!active||document.hidden||w.released){try{await w.release?.();}catch(_){}return;}
    wake=w;w.addEventListener?.('release',()=>{if(wake!==w)return;wake=null;notify();});notify();
  }
  function wakeOff(){wakeFragt=false;const w=wake;wake=null;try{w?.release?.();}catch(_){}}
  async function cleanup(){
    generation++;active=false;wakeOff();clearTimeout(fixTimeout);clearTimeout(limitTimer);clearInterval(stillTimer);rewatch=null;hiddenAt=0;const stop=stopWatch,ending=run;stopWatch=null;
    try{
      const rest=stop&&await stop();
      if(ending&&run===ending&&ending.owner===owner())for(const loc of rest?.points||[]){
        if(!loc.simulated)record(E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,ending.part),true);
      }
    }finally{notify();}
  }
  // fertig: der Lauf ist zu Ende. In Spielrunden bleibt er sonst offen und die Messung startet von selbst wieder (weiter).
  async function pause(reason='Lauf pausiert.',fertig=false){
    const paused=run;
    if(!paused)return;
    if(pausing)return pausing;
    pausing=(async()=>{
      await cleanup();if(run!==paused)return;
      paused.phase=spielt(paused)&&!fertig&&paused.phase==='recording'?'recording':'paused';paused.part++;signal=reason;
      if(spielt(paused)&&fertig&&!paused.data.ende&&paused.data.punkte.length){
        paused.data.ende=new Date(Math.round(paused.data.punkte.at(-1)[0]*1000)).toISOString();
        const b=bilanz(paused);paused.preview=b.m;paused.moving=b.sec;
      }
      await save();notify();
    })().finally(()=>{pausing=null;});
    return pausing;
  }
  async function logout(uid){
    if(!uid)return;
    session++;receipts.clear();clearTimeout(retryTimer);
    for(const key of memberships.keys())if(key.startsWith(uid+'/'))memberships.delete(key);
    const previous=run;
    if(previous?.owner!==uid)return;
    try{await pause(spielt(previous)?'Abgemeldet.':'Abgemeldet. Dein Lauf ist pausiert.');}
    finally{if(run===previous){run=null;signal='';unlock();notify();}}
  }
  // Der Verlauf wird vor dem Löschen der GPS-Arbeitskopie geschrieben.
  // Nur vollständig übereinstimmende, bereits abgeschlossene Free Runs aufräumen.
  function freeRunSaved(r){
    if(r.c!=='free-run'||r.phase!=='paused'||!r.id||!(r.preview>0)||!(r.data?.punkte?.length>=2))return false;
    try{
      const history=JSON.parse(window.localStorage.getItem('sv696/free/v1/'+r.owner));
      const at=Date.parse(r.data.beginn),stopMs=Math.min(r.until||Infinity,Date.parse(r.data.ende)||r.data.punkte.at(-1)[0]*1000);
      const s=dauer(r);
      return s>0&&Array.isArray(history)&&history.some(x=>x&&!x.manual&&x.id===r.id&&x.at===at&&x.stopMs===stopMs&&x.m===r.preview&&x.s===s);
    }catch{return false;}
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
    const rows=[];
    for(const row of await E.list(uid)){
      if(!valid()||run)return null;
      if(row.owner!==uid||!['recording','paused'].includes(row.phase))continue;
      if(freeRunSaved(row)){
        try{await E.remove(row.key);}catch{/* Beim nächsten Öffnen erneut versuchen. */}
      }else rows.push(row);
    }
    const local=rows.find(x=>x.phase==='recording')||rows.find(x=>x.c===c)||rows.find(x=>!x.parked);
    if(local?.c==='free-run')local.free=true;
    if(!local||!valid()||run)return null;
    await lock(uid);
    if(!valid()||run){if(!run)unlock();return null;}
    run=local;run.part++;
    if(spielt(run)&&run.phase==='recording')signal='Dein Lauf ist noch offen. Die Messung startet wieder …';
    else{run.phase='paused';signal='Dein Lauf wurde auf diesem Gerät wiederhergestellt.';}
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
    if(run?.owner===uid&&!run.free&&run.c===c&&!belongs(run,membership)){
      const abandoned=run;run=null;
      await cleanup();await writing.catch(()=>{});await E.remove(abandoned.key);unlock();notify();
    }
    for(const row of await E.list(uid)){
      if(memberships.get(key)!==membership||uid!==owner())return;
      if(!row.free&&row.c===c&&!belongs(row,membership))await E.remove(row.key);
    }
  }
  function record(p,closing=false){
    if((!active&&!closing)||!run)return;
    if(run.owner!==owner()){void pause('Konto gewechselt.');return;}
    const points=run.data.punkte;
    if(!p||p[0]<Math.max(Date.parse(run.data.beginn),watchStarted)/1000||p[0]>(Date.now()/1000+5)||p[0]<=(points.at(-1)?.[0]||0))return;
    if(p[0]>run.until/1000){if(!closing)void pause(limitNotice,true);return;}
    if(points.length>=20000){if(!closing)void pause('Die Aufzeichnung ist voll. Bitte speichere den Lauf.',true);return;}
    if(!points.length){
      if(p[3]>45)return;
      // Erst die erste nutzbare Messung bestätigt den Laufstart, auch wenn der Systemdialog länger offen war.
      delete run.blind;delete run.blindBis;
      run.data.beginn=new Date(p[0]*1000).toISOString();
      if(!run.free)void rpc('p696_starten',{c:run.c,schluessel:run.id},run.owner).catch(()=>{});
    }
    if(spielt(run)){
      const s=E.genau(p)?E.schritt(points.findLast(E.genau),p,grenze(run)):null;
      points.push(p);if(E.genau(p))moved(p);
      if(!closing&&standZuLang(p[0])){void autoStop();return;}
      if(s?.zaehlt)run.preview=(run.preview||0)+s.m;
      run.instant=s?.zaehlt&&!s.luecke?s.dt*1000/s.m:null;run.moving=dauer(run,p[0]);
    }else{
    const seg=E.segment(points.at(-1),p);points.push(p);moved(p);if(!closing&&stillSeit(p[0])>=STILL_S){void autoStop();return;}run.preview=(run.preview||0)+(seg?.m||0);
    run.moving=(run.moving||0)+(seg?.dt||0);run.instant=seg?seg.dt*1000/seg.m:null;
    }
    const km=Math.floor(run.preview/1000);
    if(km>lastFeedback&&spielt(run)){ansage(km);lastFeedback=km;}
    else if(km>lastFeedback){if(vibrate)navigator.vibrate?.(80);if(hear&&window.speechSynthesis)window.speechSynthesis.speak(new SpeechSynthesisUtterance(km+' Kilometer'));lastFeedback=km;}
    signal=p[3]>45?'GPS ungenau · ± '+Math.round(p[3])+' m':Date.now()-p[0]*1000>=30000?'GPS-Daten werden nachgetragen …':'GPS ± '+Math.round(p[3])+' m';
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
  // Kilometeransage: Stimme und Vibration. Die Store-App vibriert über @capacitor/haptics (iOS kennt navigator.vibrate nicht).
  function vibrieren(){
    try{
      const h=bridge('Haptics');
      if(h?.vibrate)void Promise.resolve(h.vibrate({duration:400})).catch(()=>{});
      else navigator.vibrate?.([200,100,200]);
    }catch(_){}
  }
  function sagen(text){
    try{
      if(!window.speechSynthesis)return;
      const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';window.speechSynthesis.speak(u);
    }catch(_){}
  }
  function ansage(km){if(vibrate)vibrieren();if(hear)sagen(km+' Kilometer');}
  async function start(d,settings={}) {
    if(checking||active)return;checking=true;
    try{
      const uid=owner(),epoch=session;
      await pausing;
      const now=Date.now();
      const free=d.free===true&&d.id==='free-run'&&d.spiel===true;
      if(!uid||uid!==owner()||epoch!==session||d.darf!==true||d.jugendschutz||(!free&&(!d.mitglied_seit||!d.teilnahme||!d.start||!(now>=new Date(d.start).getTime()&&now<new Date(d.ende).getTime()))))
        throw new Error('Die Challenge ist noch nicht oder nicht mehr geöffnet.');
      const allowed=()=>epoch===session&&uid===owner()&&d.darf===true&&!d.jugendschutz&&(free||!memberships.has(membershipKey(uid,d.id))||
        !!d.mitglied_seit&&sameJoin(memberships.get(membershipKey(uid,d.id)),d.mitglied_seit));
      await recover(d.id);
      if(free&&allowed()&&run&&run.owner===uid&&run.c!==d.id&&!active){
        const previous=run;
        if(previous.phase==='recording')await beenden();
        if(!allowed()||run!==previous||active||previous.phase!=='paused')throw Error('Aufnahme hat sich geändert.');
        previous.parked=true;
        await save();
        if(!allowed()||run!==previous||active)throw Error('Aufnahme hat sich geändert.');
        run=null;signal='';
        await recover(d.id);
      }
      if(allowed())await lock(uid);
      if(!allowed())throw new Error('Deine Teilnahme hat sich geändert. Öffne die Challenge erneut.');
      if(run && (run.c!==d.id||run.owner!==uid))throw new Error('Schließe zuerst deinen anderen Lauf ab.');
      if(!run){
        run=E.make(uid,d.id);if(free)run.free=true;run.membership=d.mitglied_seit;run.data.pack=!!d.pack;
        // Für das Weiterlaufen nach Neuladen ohne Netz: der Stand der Runde und die Schalter liegen beim Lauf
        if(d.spiel===true){
          run.spiel=true;run.phase='recording';run.grenze=Number(settings.grenze)||4.8;run.opt={hear:!!settings.hear,vibrate:!!settings.vibrate,zeigen:!!settings.zeigen};
          run.stand=free?{id:d.id,free:true,spiel:true,darf:true,ende:d.ende}:{id:d.id,spiel:true,darf:true,teilnahme:true,jugendschutz:false,pack:!!d.pack,mitglied_seit:d.mitglied_seit,start:d.start,ende:d.ende};
          zurueckAm=0;
        }
        await save();
      }else if(spielt(run)){
        if(run.phase!=='recording')throw new Error('Dieser Lauf ist beendet. Speichere oder verwirf ihn zuerst.');
        settings=run.opt||settings;blindDazu(run);if(run.data.punkte.length)zurueckAm=now/1000;
      }
      takt=now/1000;
      if(!allowed()||run?.owner!==uid||(!free&&!belongs(run,d.mitglied_seit)))throw new Error('Die Teilnahme hat sich geändert.');
      run.until=recordingLimit(run,d.ende);
      if(!Number.isFinite(run.until)||Date.now()>=run.until)throw new Error(limitNotice);
      run.phase='recording';run.part++;await save();if(!run||!allowed())return;watchStarted=Date.now();active=true;void wakeOn();hear=settings.hear;vibrate=settings.vibrate;lastFeedback=Math.floor((run.preview||0)/1000);
      const gen=++generation;signal='GPS wird gesucht …';
      const platform=bridge('Project696Gps'),community=bridge('BackgroundGeolocation');
      const useSystemGps=!!platform&&(!community||(await platform.source()).platformGps);
      if(gen!==generation)return;
      if(!allowed()){await pause('Teilnahme geändert.');return;}
      const native=useSystemGps?platform:community;
      function watchSignal(age=0){
        clearTimeout(fixTimeout);fixTimeout=setTimeout(()=>{
          if(gen!==generation||!active)return;
          // Nur der Browser braucht nach einem verdeckt abgelaufenen Timer einen neuen Watch.
          if(rewatch&&document.hidden){clearTimeout(fixTimeout);fixTimeout=null;}
          signal='Noch kein aktuelles GPS-Signal. Prüfe den Standortempfang im Freien.';notify();
          // Bleibt die Messung im Browser nach dem Entsperren stumm, neu anfordern
          if(spielt(run)&&rewatch&&!document.hidden)rewatch();
        },30000-Math.max(0,age));
      }
      // Wiederholte, verworfene oder gepufferte Punkte sind kein frischer Empfang.
      function receive(point){
        const persisted=record(point);
        if(persisted&&gen===generation&&active&&point[3]<=45){
          const age=Date.now()-point[0]*1000;
          if(age<30000)watchSignal(age);
        }
        return persisted;
      }
      watchSignal();
      limitTimer=setTimeout(()=>{if(gen===generation)void pause(limitNotice,true);},Math.max(0,run.until-Date.now()));
      // Nach einer Pause zählt die Standzeit neu.
      if(run.bewegt&&!spielt(run))run.bewegt=Math.max(run.bewegt,Date.now()/1000);
      clearInterval(stillTimer);stillTimer=setInterval(()=>{if(gen!==generation)return;void wakeOn();stillPruefen();},30000);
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
           if(loc.simulated){signal='Simulierte GPS-Messung erkannt. Diese Strecke wird nicht gezählt.';notify();}
           else{
             const persisted=receive(E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,run.part));
             // Android removes every buffered fix through this timestamp. Only confirm a committed snapshot.
             // Der erste Fix kann vor der Kennung eintreffen. Erst nach beidem bestätigen.
             if(useSystemGps&&persisted)void persisted.then(async()=>{
               if(gen!==generation||!allowed())return;
               const watchId=id??await registration;
               if(watchId!=null&&gen===generation&&allowed())return native.ack({...binding,id:watchId,time:loc.time});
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
        let wid,watchRevision=0;
        const beginWatch=()=>{
          // Auch nach clearWatch kann ein bereits zugestellter Callback noch eintreffen.
          const revision=++watchRevision;
          const current=()=>gen===generation&&revision===watchRevision&&active;
          wid=navigator.geolocation.watchPosition(pos=>{
            if(current())receive(E.point(pos.coords.latitude,pos.coords.longitude,pos.coords.accuracy,pos.timestamp,run.part));
          },error=>{if(current())fail(error)},{enableHighAccuracy:true,maximumAge:0,timeout:18000});
        };
        const clear=()=>{watchRevision++;navigator.geolocation.clearWatch(wid)};
        beginWatch();
        rewatch=()=>{
          if(gen!==generation||!active)return;
          clear();
          try{beginWatch();watchSignal()}catch(error){void pause(gpsProblem(error))}
        };
        stopWatch=clear;
      }
    }catch(error){if(run&&(!spielt(run)||run.phase==='recording'))await pause(gpsProblem(error));else if(!run)unlock();throw error;}finally{checking=false;notify();}
  }
  // Lauf offen, aber gerade ohne Messung (neu geladen, zurück in der App, Standort wieder frei): von selbst weiter aufnehmen
  async function weiter(){
    const r=run;
    if(!spielt(r)||r.owner!==owner()||r.phase!=='recording'||active||checking||document.hidden)return false;
    if(Date.now()>=recordingLimit(r)){await pause(limitNotice,true);return false;}
    await start(r.stand,r.opt||{});return active;
  }
  // Nach dem Laden der App, auch ohne den Run Club zu öffnen
  async function fortsetzen(){
    const uid=owner();if(!uid)return false;
    if(!run){
      const offen=(await E.list(uid)).find(x=>x.owner===uid&&x.phase==='recording'&&spielt(x)&&x.stand);
      if(!offen||run||uid!==owner())return false;
      await recover(offen.c);
    }
    return weiter();
  }
  // „Ja, Lauf beenden“: noch einmal den Standort holen, dann steht das Ende fest. Gespeichert wird erst mit finish().
  async function beenden(){
    const r=run;if(!spielt(r)||r.owner!==owner()||r.phase!=='recording')return;
    const tipp=Date.now();
    if(active&&rewatch&&tipp/1000-(r.data.punkte.at(-1)?.[0]||0)>5){
      const pos=await new Promise(ok=>{
        const zu=setTimeout(()=>ok(null),9000);
        try{navigator.geolocation.getCurrentPosition(x=>{clearTimeout(zu);ok(x);},()=>{clearTimeout(zu);ok(null);},{enableHighAccuracy:true,maximumAge:0,timeout:8000});}
        catch(_){clearTimeout(zu);ok(null);}
      });
      if(run!==r||r.phase!=='recording')return;
      if(pos)record(E.point(pos.coords.latitude,pos.coords.longitude,pos.coords.accuracy,pos.timestamp,r.part),true);
    }
    await pausing;await pause('Lauf beendet.',true);
    if(run!==r||r.owner!==owner())return;
    const letzt=r.data.punkte.at(-1)?.[0]||0;
    r.gesamt=Math.round(tipp/1000-beginnS(r));
    if(r.data.punkte.length){
      r.data.ende=new Date(Math.min(Math.max(tipp,Math.ceil(letzt*1000)),r.until||Infinity)).toISOString();
      // Vergessen zu beenden: Wer seit 15 Minuten steht, bekommt die Standzeit nicht angerechnet
      if(stillSeit(tipp/1000)>=STILL_S)kuerzen(r);
      const b=bilanz(r);r.preview=b.m;r.moving=b.sec;
    }
    await save();notify();
  }
  async function finish(onStored){
    const r=run;if(!r||r.owner!==owner())return;await pause(undefined,true);if(run!==r||r.owner!==owner())return;
    if(r.free)throw new Error('Freie Läufe bleiben außerhalb der Challenge.');
    if(r.data.punkte.length<2)throw new Error('Zum Speichern braucht dein Lauf mindestens zwei GPS-Messpunkte.');
    if(!spielt(r)||!r.data.ende)r.data.ende=new Date(Math.round(r.data.punkte.at(-1)[0]*1000)).toISOString();
    r.phase='queued';await save();if(run!==r||r.owner!==owner())return;run=null;unlock();if(navigator.onLine&&typeof onStored==='function')onStored();return sync();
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
  // Kopien, die der Server nicht braucht (Spielrunden). Früher blieben sie als „conflict“ liegen, sie gehen noch einmal zum Server und fallen dann weg.
  const entfernt=new Map();
  // Nur die Zuordnung für die aktuelle Sitzung behalten, keine Messdaten.
  const receipts=new Map();
  function receiptFor(id,c){
    const value=receipts.get(id);
    return value&&value.owner===owner()&&value.c===c?value.serverId:null;
  }
  const doppelt=row=>row.phase==='conflict'&&/bereits ein abweichender Lauf/.test(row.error||'');
  // The device can reconnect before the server. Keep one bounded, staggered retry per account.
  let retryTimer;
  function retryUpload(uid,epoch,attempt){
    clearTimeout(retryTimer);
    const delay=[8000,30000,120000][attempt];
    if(!delay||navigator.onLine===false)return;
    retryTimer=setTimeout(()=>{
      if(uid===owner()&&epoch===session&&navigator.onLine!==false)
        void sync(attempt+1).catch(()=>{});
    },delay+Math.floor(Math.random()*2500));
  }
  async function sync(attempt=0) {
    if(syncWork){syncAgain=true;return syncWork;}
    const uid=owner();if(!uid)return;
    const epoch=session;clearTimeout(retryTimer);
    syncWork=(async()=>{
      do{
        let retry=false;
        syncAgain=false;
        const confirmed=new Map();
        for(const row of await E.list(uid)){
          if(row.free)continue;
          if(row.phase!=='queued'&&!doppelt(row)||owner()!==uid||epoch!==session||attempt&&row.abgelehnt)continue;
          try{
            if(!confirmed.has(row.c)){
              const stand=await rpc('p696_stand',{c:row.c},uid);
              const membership=participation(row.c,stand);
              confirmed.set(row.c,{membership,end:stand?.ende,spiel:stand?.spiel===true});
              await reconcile(uid,row.c,membership);
            }
            const {membership,end,spiel}=confirmed.get(row.c);
            if(row.phase!=='queued'&&!spiel)continue;
            if(!belongs(row,membership))continue;
            const receipt=await rpc('p696_lauf',{c:row.c,schluessel:row.id,daten:uploadData(row,end)},uid);
            if(typeof receipt?.id!=='string'||!receipt.id.trim()||typeof receipt.status!=='string'||!receipt.status.trim())
              throw Object.assign(new Error('Bestätigung fehlt. Dein Lauf bleibt bis zum nächsten Abgleich auf diesem Gerät.'),{retry:true});
            if(session===epoch&&owner()===uid){
              receipts.set(row.id,{owner:uid,c:row.c,serverId:receipt.id});
              if(receipts.size>64)receipts.delete(receipts.keys().next().value);
            }
            await E.remove(row.key);
            if(attempt&&session===epoch&&owner()===uid)
              window.dispatchEvent(new CustomEvent('p696nachgesendet',{detail:{owner:uid,c:row.c,id:row.id}}));
          }catch(e){
            const key=membershipKey(uid,row.c);
            if(uid!==owner()||(memberships.has(key)&&!belongs(row,memberships.get(key))))continue;
            // Spielrunde: Für diese Zeit ist schon ein Lauf gespeichert (23P01) oder er ist kürzer als 100 m (P0699). Die Kopie auf dem Gerät hat keinen Zweck mehr.
            if(confirmed.get(row.c)?.spiel&&['23P01','P0699'].includes(e.code)){
              await E.remove(row.key);entfernt.set(row.id,e.code);
              window.dispatchEvent(new CustomEvent('p696entfernt',{detail:{owner:uid,c:row.c,id:row.id,grund:e.code}}));continue;
            }
            if(epoch!==session)continue;
            if(e.retry||e.name==='TypeError'&&/network|fetch|load failed/i.test(e.message))retry=true;
            row.error=e.message;row.abgelehnt=/^(P0|2[23])/.test(e.code||'');if(e.code==='23P01'||e.code==='P0697')row.phase='conflict';await E.put(row);
          }
        }
        if(retry&&!syncAgain&&epoch===session&&uid===owner())retryUpload(uid,epoch,attempt);
      }while(syncAgain&&owner()===uid&&epoch===session);
    })().finally(()=>{syncWork=null;notify();});
    return syncWork;
  }
  async function enqueue(c,data,uid){if(!uid||uid!==owner())throw new Error('Das Konto hat gewechselt. Bitte den Import neu starten.');const r=E.make(uid,c,data.quelle);r.phase='queued';r.membership=memberships.get(membershipKey(uid,c));r.data=data;await E.put(r);await sync();return r.id;}
  // Tracker und geöffnete Ansicht warten auf denselben Abgleich je Online-Ereignis.
  const onlineSync=new WeakMap();
  function reconnect(event){
    if(!onlineSync.has(event))onlineSync.set(event,sync());
    return onlineSync.get(event);
  }
  window.addEventListener('online',event=>{void reconnect(event).catch(()=>{});});
  window.addEventListener('pagehide',()=>{if(run)void pause(spielt(run)?'Die Messung startet wieder …':'Sitzung beendet.');});
  const nochmal=()=>{void (run?weiter():fortsetzen()).catch(()=>{});};
  window.addEventListener('pageshow',e=>{if(e.persisted&&(!run||spielt(run)))nochmal();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)wakeOff();else if(active)void wakeOn();});
  for(const e of ['focus','pageshow'])window.addEventListener(e,()=>{if(active)void wakeOn();});
  document.addEventListener('visibilitychange',()=>{
    if(spielt(run)){
      if(document.hidden){hiddenAt ||= Date.now();return;}
      const seit=hiddenAt,weg=seit?Date.now()-seit:0;hiddenAt=0;
      if(!active){nochmal();return;}
      if(rewatch&&(weg>3000||fixTimeout===null)){
        const luecke=blindDazu(run,seit/1000);
        zurueckAm=takt=Date.now()/1000;rewatch();
        if(luecke&&active)signal=run.data.punkte.length?'GPS-Lücke. Dein Standort wird neu gesucht.':'GPS wird gesucht …';
        notify();
      }
      return;
    }
    if(!run&&!document.hidden)nochmal();
    if(!active)return;
    if(document.hidden){hiddenAt ||= Date.now();return;}
    const weg=hiddenAt?Date.now()-hiddenAt:0;hiddenAt=0;
    stillPruefen();if(!active)return;
    if(rewatch&&weg>45000){rewatch();signal='Im Hintergrund misst der Browser nicht. Diese Zeit zählt nicht, ab jetzt geht es weiter. Die Store-App misst auch im Hintergrund.';notify();}
  });
  return {start,weiter,fortsetzen,beenden,dauer,fastLeer:()=>!!run&&run.phase==='paused'&&fastLeer(run),bilanz:()=>run?.data.ende&&run.data.punkte.length>1?bilanz(run):null,sagen,position,pause,finish,discard,sync,reconnect,doppelt,entfernt:id=>entfernt.get(id)||'',recover,reconcile,participation,enqueue,receiptFor,owner,bridge,rpc,recordingLimit,stillPruefen,STILL_S,feedback:(audio,haptics)=>{hear=audio;vibrate=haptics;},logout,state:()=>run&&run.owner===owner()?{run,active,signal,startet:checking,wach:!!wake}:{run:null,active:false,signal:'',startet:false,wach:false}};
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
      // Spielrunden: Abzeichen mit XP und die Laufbandtermine des alten Planers gibt es dort nicht (0.99.732)
      if(d.spiel)return report;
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
  // Drawing only. Every fix remains an anchor, including the first and last fix of each segment.
  // Shared tangent handles are at most 1.2 m long and never cross a pause or invalid fix.
  function displaySegments(lists){
    const paths=[];
    for(const list of lists||[]){
      if(!Array.isArray(list))continue;
      let path=null;
      for(const point of list){
        if(!valid(point)){path=null;continue}
        if(!path)paths.push(path=[]);
        path.push(point);
      }
    }
    return paths.map(path=>{
      if(path.length<3)return path;
      const east=baseY*Math.cos(path[0][0]*Math.PI/180);
      if(east<100)return path;
      const result=[path[0]];
      let prev=null;
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],c=path[i+1];
        let next=null;
        if(c){
          const x=(b[1]-a[1])*east,y=(b[0]-a[0])*baseY,u=(c[1]-b[1])*east,v=(c[0]-b[0])*baseY;
          const before=Math.hypot(x,y),after=Math.hypot(u,v);
          if(Math.min(before,after)>.5&&Math.max(before,after)<50){
            const dot=(x*u+y*v)/(before*after);
            if(dot>-.8&&dot<.985){
              const d=Math.min(1.2,before*.22,after*.22)/Math.sqrt(2+2*dot);
              next=[(y/before+v/after)*d/baseY,(x/before+u/after)*d/east];
            }
          }
        }
        if(prev||next){
          for(let j=1;j<=3;j++){
            const t=j/4,r=1-t;
            const coord=k=>a[k]+(b[k]-a[k])*t*t*(3-2*t)+3*t*r*(r*(prev?.[k]||0)-t*(next?.[k]||0));
            const point=[coord(0),coord(1)];
            if(valid(point))result.push(point);
          }
        }
        result.push(b);prev=next;
      }
      return result;
    });
  }
  function render(input, options={}) {
    const theme=options.theme==='light'?'light':'dark';
    const color={...palette[theme]};
    if (/^#[0-9a-f]{6}$/i.test(options.trackColor)) color.track=options.trackColor;
    const width=clamp(Number(options.width)||420,180,1800), height=clamp(Number(options.height)||228,75,700);
    // Each segment begins with a fresh point after pause, loss of GPS or reacquisition.
    const lists=Array.isArray(options.segments)?options.segments:[input];
    const segments=displaySegments(lists);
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
    const end=cart.at(-1).at(-1),follow=!!options.follow;
    const centerX=follow?end[0]:(xmax+xmin)/2,centerY=follow?end[1]:(ymax+ymin)/2;
    const minSide=live?135:240;
    const inset=options.controls?Math.max(padX,Math.min(68,width*.27)):padX;
    const fit=Math.min((width-2*inset)/Math.max(xmax-xmin,minSide),(height-2*padY)/Math.max(ymax-ymin,minSide*.6));
    const scale=(follow?Math.min(width/230,height/145):fit)*Math.pow(2,clamp(Number(options.zoom)||0,-3,4));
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
    const ghosts=displaySegments((options.overlays||[]).slice(0,12)).map(pts=>pathData(pts.map(local).map(([x,y])=>[px(x),py(y)]))).filter(Boolean).map(shape=>'<path d="'+shape+'" stroke="'+(theme==='dark'?'#86ceff':'#385e78')+'" stroke-width="2.7" stroke-opacity=".85" stroke-dasharray="4 4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>').join('');
    const line=(shape,ink,size)=>'<path d="'+shape+'" stroke="'+ink+'" stroke-width="'+size+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    const route=points.map(pathData).join(''),done=completed.map(pathData).join('');
    const marker=(p,r,fill,border,bw)=>'<circle cx="'+fixed(p[0])+'" cy="'+fixed(p[1])+'" r="'+r+'" fill="'+fill+'" stroke="'+border+'" stroke-width="'+bw+'"/>';
    // Richtung der letzten gemessenen Bewegung, nie über eine GPS-Lücke hinweg.
    let position=marker(last,5.2,color.track,'#fff',2.2);
    if(live&&progress===1){
      const tail=cart.at(-1);
      let arrow='';
      for(let i=tail.length-2;i>=0;i--){
        const dx=end[0]-tail[i][0],dy=end[1]-tail[i][1];
        const distance=Math.hypot(dx,dy);
        if(distance<8)continue;
        if(distance<=45)arrow='<path data-course="true" transform="rotate('+fixed(Math.atan2(dy,dx)*180/Math.PI+90)+')" d="M0 -21L7 -10Q0 -13 -7 -10Z" fill="#fff" stroke="#092536" stroke-width="1"/>';
        break;
      }
      position='<g data-location="true" transform="translate('+fixed(last[0])+' '+fixed(last[1])+')"><circle r="16" fill="#369eff" fill-opacity=".2" stroke="#72bdff" stroke-opacity=".5"/>'+arrow+marker([0,0],7,'#197be0','#fff',2.5)+'</g>';
    }
    const ticks=[5,10,20,50,100,200,500,1000,2000,5000,10000,50000,100000];
    // Longitude is locally compressed to Mörlenbach's latitude; correct scale on distant GPS traces.
    const midLat=clamp(origin[0]-centerY/baseY,-89.94,89.94)*Math.PI/180;
    const metersPerPx=baseY*Math.cos(midLat)/(xMeters*scale);
    const metric=ticks.filter(m=>m/metersPerPx<=58).pop()||1;
    const bar=Math.min(width/3,metric/metersPerPx), unit=metric<1000?metric+' m':metric/1000+' km';
    const barY=height-8,northX=width-(options.controls?68:13);
    const legend='<g fill="'+color.ink+'" stroke="'+color.halo+'" stroke-width="3" paint-order="stroke" font-size="9" font-weight="650"><text x="8" y="'+(barY-5)+'">'+unit+'</text><path d="M8 '+(barY-3)+'v3h'+fixed(bar)+'v-3" stroke="'+color.ink+'" fill="none" stroke-width="1.5"/><text x="'+northX+'" y="16" text-anchor="middle">N</text><path fill="'+color.ink+'" stroke="none" d="M'+northX+' 19l-3 8 3-2 3 2z"/></g>';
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
      ghosts+line(route,color.trackHalo,5.7)+(progress<1?line(route,color.ahead,2.4):'')+line(done,color.track,3.8)+marker(initial,4,color.trackHalo,color.track,2.5)+position+'<g font-family="system-ui,sans-serif">'+legend+'</g></svg><figcaption class="p696-map-credit">'+attribution.join('')+'</figcaption></figure>';
  }
  // The same controls work with regional tiles and the local SVG. No GPS permission is requested here.
  function controls(host,action,live){
    const labels={out:'Herauszoomen',in:'Hineinzoomen',all:'Gesamte Strecke',here:live?'Zentrieren':'Zum Zielpunkt'};
    const icon={out:'M5 12h14',in:'M5 12h14M12 5v14',all:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 15l4-6 4 5',
      here:'M12 2v3M12 19v3M2 12h3M19 12h3M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0'};
    const bar=document.createElement('div');
    bar.className='rc-map-tools';bar.setAttribute('role','group');bar.setAttribute('aria-label','Kartenansicht');
    const buttons={};
    for(const keys of [['in','out'],['all','here']]){
      const group=document.createElement('div');bar.append(group);
      for(const key of keys){
        const b=buttons[key]=document.createElement('button');
        b.type='button';b.title=labels[key];b.setAttribute('aria-label',labels[key]);
        b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icon[key]+'"/></svg>';
        b.addEventListener('click',e=>{e.stopPropagation();if(b.getAttribute('aria-disabled')!=='true')action(key)});
        group.append(b);
      }
    }
    host.append(bar);
    return (mode,zoom,min,max)=>{
      for(const key of ['here','all'])buttons[key].setAttribute('aria-pressed',String(mode===key));
      buttons.in.setAttribute('aria-disabled',String(zoom>=max));
      buttons.out.setAttribute('aria-disabled',String(zoom<=min));
    };
  }
  function anzeigen(host,options){
    let state=host.__rcSheet;
    if(!state||!host.contains(state.surface)||state.options.live!==options.live){
      const surface=document.createElement('div');surface.className='rc-map-sheet';host.replaceChildren(surface);
      state=host.__rcSheet={surface,options,zoom:0,follow:!!options.live};
      state.draw=()=>{
        surface.innerHTML=render([], {...state.options,controls:true,follow:state.follow,zoom:state.zoom});
        state.mark(state.follow?'here':state.zoom===0?'all':'',state.zoom,-3,4);
      };
      state.mark=controls(host,key=>{
        if(key==='all'||key==='here'){state.follow=key==='here';state.zoom=0}
        else state.zoom=clamp(state.zoom+(key==='in'?1:-1),-3,4);
        state.draw();
      },options.live);
    }
    state.options=options;state.draw();
  }
  window.P696RunMap={routes,media,render,anzeigen,controls,displaySegments};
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
      if (!stil) {
        const response=await fetch(basis()+'project696/karte/stil.json');
        if(!response.ok)throw Error('Kartenstil fehlt');
        const text=await response.text(),style=JSON.parse(text);
        if(!Array.isArray(style.layers)||!style.sources)throw Error('Ungültiger Kartenstil');
        stil=text;
      }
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
  const geo = (segmente) => ({ type: 'FeatureCollection', features: (window.P696RunMap?.displaySegments?.(segmente) || segmente || []).filter((s) => s.length > 1).map((s) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: s.map((p) => [p[1], p[0]]) } })) });
  const punktGeo = (p) => ({ type: 'FeatureCollection', features: p ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [p[1], p[0]] } }] : [] });

  // host: Element; o: {punkt:[lat,lon], segmente:[[[lat,lon],…]], folgen:true, ganz:true}
  async function zeigen(host, o = {}) {
    if (!host) return false;
    const alle = (o.segmente || []).flat(), ref = o.punkt || alle[alle.length - 1] || alle[0];
    if (!ref) return false;
    const ticket=host.__rcMapTicket={};
    const r = await region(ref[0], ref[1]);
    if (!r) return false;
    if (!window.WebGLRenderingContext) return false;
    await bibliothek();
    if (!host.isConnected) return false;
    if (ticket!==host.__rcMapTicket) return true;
    let k = host.__laufkarte;
    if (!k || k.region !== r.id || !host.contains(k.map.getContainer())) {
      const sheet=host.__rcSheet;
      const resume=sheet&&host.contains(sheet.surface)&&sheet.options.live===!o.ganz
        ?{follow:sheet.follow,zoom:sheet.zoom}:null;
      k?.map.remove();
      host.innerHTML = '<div class="p696sp-karte-flaeche" role="img" aria-label="Karte mit deinem Standort und deiner Strecke"></div>' +
        '<a class="p696sp-karte-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>';
      const s = JSON.parse(stil.replace('{GLYPHS}', basis() + 'project696/karte/schrift/{fontstack}/{range}.pbf').replace('{QUELLE}', 'pmtiles://' + url(r.pfad)));
      for(const layer of s.layers){
        if(layer.id==='roads_labels_minor'||layer.id==='roads_labels_major'){
          layer.paint['text-color']=layer.id==='roads_labels_minor'?'#d9e7df':'#f6fbf7';
          layer.paint['text-halo-width']=1.5;
        }
      }
      s.layers.push(
        { id: 'lauf-spur-rand', type: 'line', source: 'lauf-spur', paint: { 'line-color': '#1b2221', 'line-width': 9 }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
        { id: 'lauf-spur', type: 'line', source: 'lauf-spur', paint: { 'line-color': '#FF8731', 'line-width': 5 }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
        { id: 'lauf-genau', type: 'circle', source: 'lauf-punkt', paint: { 'circle-radius': 22, 'circle-color': '#2F8BEF', 'circle-opacity': .16, 'circle-stroke-width': 1, 'circle-stroke-color': '#2F8BEF', 'circle-stroke-opacity': .45 } },
        { id: 'lauf-punkt', type: 'circle', source: 'lauf-punkt', paint: { 'circle-radius': 8, 'circle-color': '#2F8BEF', 'circle-stroke-width': 3, 'circle-stroke-color': '#ffffff' } });
      s.sources['lauf-spur'] = { type: 'geojson', tolerance: 0, maxzoom: 18, data: geo(o.segmente) };
      s.sources['lauf-punkt'] = { type: 'geojson', data: punktGeo(o.punkt) };
      const map = new maplibregl.Map({ container: host.firstChild, style: s, center: [ref[1], ref[0]], zoom: 15.2, minZoom: 3, maxZoom: 18,
        attributionControl: false, pitchWithRotate: false, dragRotate: false, cooperativeGestures: false });
      k = host.__laufkarte = {map,region:r.id,bereit:new Promise(ok=>map.once('load',ok)),mode:o.ganz?'all':'here'};
      const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const paint=()=>k.mark?.(k.mode,map.getZoom(),map.getMinZoom(),map.getMaxZoom());
      k.frame=(duration=0)=>{
        if(k.mode==='all'&&k.points.length>1){
          const bounds=new maplibregl.LngLatBounds();
          for(const p of k.points)bounds.extend([p[1],p[0]]);
          const side=Math.min(64,Math.floor(host.clientWidth*.23));
          const bottom=Math.min(54,Math.floor(host.clientHeight*.36));
          map.fitBounds(bounds,{padding:{left:side,right:side,top:26,bottom},duration,maxZoom:16.5});
        }else if(k.mode){
          map.easeTo({center:[k.ref[1],k.ref[0]],duration,zoom:k.mode==='all'?15.2:map.getZoom()});
        }
        paint();
      };
      const manual=()=>{k.mode='';paint()};
      map.on('dragstart',manual);
      map.on('zoomstart',event=>{if(event.originalEvent)manual()});
      map.on('zoomend',paint);
      // The hidden loading host is replaced by a shorter result map. Fit again at its final size.
      map.on('resize',()=>{if(k.mode==='all'&&k.points)k.frame()});
      k.mount=done=>{
        host.querySelector('.rc-map-tools')?.remove();
        k.done=done;
        if(host.dataset.hier!==undefined&&!done)return;
        k.mark=window.P696RunMap?.controls?.(host,key=>{
          const duration=reduced()?0:230;
          if(key==='out'||key==='in'){
            if(k.mode==='all')manual();
            map.zoomTo(map.getZoom()+(key==='in'?1:-1),{duration});
          }else{
            k.mode=key;
            if(key==='here')map.easeTo({center:[k.ref[1],k.ref[0]],zoom:15.2,duration});
            else k.frame(duration);
          }
          paint();
        },!done);
        paint();
      };
      k.reduced=reduced;k.resume=resume;
    }
    await k.bereit;
    if(host.__laufkarte!==k||ticket!==host.__rcMapTicket||!host.isConnected)return true;
    k.map.getSource('lauf-spur')?.setData(geo(o.segmente));
    k.map.getSource('lauf-punkt')?.setData(punktGeo(o.punkt));
    // Nur der letzte zusammenhängende GPS-Abschnitt liefert eine Bewegungsrichtung.
    const tail=o.segmente?.at(-1),tip=tail?.at(-1);
    let angle=null;
    if(!o.ganz&&tip&&o.punkt&&tip[0]===o.punkt[0]&&tip[1]===o.punkt[1]){
      for(let i=tail.length-2;i>=0;i--){
        const east=(tip[1]-tail[i][1])*111195*Math.cos(tip[0]*Math.PI/180);
        const north=(tip[0]-tail[i][0])*111195,d=Math.hypot(east,north);
        if(d<8)continue;
        if(d<=45)angle=Math.atan2(east,north)*180/Math.PI;
        break;
      }
    }
    if(angle===null){k.course?.remove();k.course=null}
    else if(maplibregl.Marker){
      if(!k.course){
        const el=document.createElement('div');
        el.className='rc-course';el.setAttribute('aria-hidden','true');
        el.style.cssText='width:48px;height:48px;pointer-events:none';
        el.innerHTML='<svg viewBox="0 0 48 48" width="48" height="48"><path d="M24 1L32 12Q24 9 16 12Z" fill="white" stroke="#092536" stroke-width="1.5"/></svg>';
        k.course=new maplibregl.Marker({element:el,rotationAlignment:'map'}).setLngLat([tip[1],tip[0]]).addTo(k.map);
      }
      k.course.setLngLat([tip[1],tip[0]]).setRotation(angle);
    }
    k.ref=ref;k.points=alle;
    if(k.done!==!!o.ganz){
      k.mode=o.ganz?'all':'here';k.mount(!!o.ganz);
    }
    if(k.resume){
      const {follow,zoom}=k.resume;k.resume=null;
      k.mode=follow?'here':'all';k.frame(0);
      if(zoom){
        if(!follow)k.mode='';
        k.map.jumpTo({zoom:k.map.getZoom()+zoom});
      }
    }else if(k.mode==='all'||o.folgen!==false)k.frame(k.reduced()||k.mode==='all'?0:550);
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
  const freeAllowed=async uid=>{
    try{return !!uid&&T.owner()===uid&&(await T.rpc('free_feed',{cmd:'access'},uid))?.ok===true&&uid===T.owner()}
    catch{return false}
  };
  const feeds=new WeakMap();
  const freeTime=n=>[Math.floor(n/3600)||null,Math.floor(n%3600/60),n%60].filter(v=>v!==null).map((v,i)=>i?String(v).padStart(2,'0'):v).join(':');
  const distances=[1000,5000,10000];
  const runDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'});
  const splitTimes=item=>{
    const times={};
    if(item?.manual||!Number.isFinite(item?.m)||!Number.isFinite(item?.s)||!Number.isFinite(item?.at))return times;
    for(const d of distances){
      const seconds=item.best?.[d];
      if(Math.floor(item.m)>=Math.max(5000,d)&&Number.isInteger(seconds)&&seconds>=d/7&&seconds<=Math.ceil(item.s))times[d]=seconds;
    }
    return times;
  };
  async function freeRecords(uid,item){
    const times=splitTimes(item);
    if(!uid||uid!==T.owner()||!Object.keys(times).length)return [];
    try{
      const data=await T.rpc('free_feed',{cmd:'records'},uid);
      if(uid!==T.owner()||!data?.days)return [];
      const day=runDate.format(item.at),monday=new Date(day+'T00:00:00Z');
      monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
      const start=monday.toISOString().slice(0,10),out=[];
      for(const m of distances){
        const s=times[m];if(!s)continue;
        let team=null,week=null;
        for(const [date,splits] of Object.entries(data.days)){
          const value=splits[m];
          if(date>day||!Number.isInteger(value)||value<m/7)continue;
          team=Math.min(team??Infinity,value);
          if(date>=start)week=Math.min(week??Infinity,value);
        }
        const labels=[];
        if(team!==null&&s<team)labels.push('TB');
        if(week!==null&&s<week)labels.push('WB');
        if(labels.length)out.push({m,s,labels});
      }
      return out;
    }catch{return []}
  }
  // Re-encode the rendered result. The original photograph or its metadata never enters the RPC.
  async function freeImage(blob){
    if(typeof blob==='string'&&blob.startsWith('data:image/jpeg;base64,')&&blob.length<=260000)blob=new Blob([Uint8Array.from(atob(blob.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'});
    if(!(blob instanceof Blob)||!/^image\/(jpeg|png|webp)$/.test(blob.type)||blob.size>16e6)throw Error('Bildformat');
    const src=URL.createObjectURL(blob),img=new Image();
    try{
      img.src=src;await img.decode();
      const c=document.createElement('canvas'),ctx=c.getContext('2d');
      for(const size of [1152,960,768,600]){
        const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
        c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);
        ctx.drawImage(img,0,0,c.width,c.height);
        const data=c.toDataURL('image/jpeg',.84).split(',')[1];
        if(data&&data.length<=240000)return data;
      }
      throw Error('Bildgröße');
    }finally{URL.revokeObjectURL(src)}
  }
  async function postSelfie(uid,item,photo,showData,team){
    if(!uid||T.owner()!==uid||!item?.id||item.manual||!['h1','h2'].includes(team))throw Error('Keine Freigabe für diese Mannschaft.');
    const image=await freeImage(photo);
    if(T.owner()!==uid)throw Error('Das Konto hat gewechselt.');
    const p={confirmed:true,team,run:item.id,image,showData:showData===true};
    if(p.showData){
      const pb=splitTimes(item),personal={};
      for(const d of distances)if(pb[d]&&item.pb?.includes(d))personal[d]=pb[d];
      Object.assign(p,{day:runDate.format(item.at),m:Math.floor(item.m),s:Math.ceil(item.s),pb,personal});
    }
    return T.rpc('free_feed',{cmd:'publish',p},uid);
  }
  async function freeFeed({host,uid,valid=()=>true}){
    const token={};feeds.set(host,token);
    const current=()=>feeds.get(host)===token&&host.isConnected&&uid&&T.owner()===uid&&valid();
    if(!current())return;
    const call=async(cmd,p={})=>{
      try{return await T.rpc('free_feed',{cmd,p},uid)}
      catch(err){
        if(current()&&err?.code==='42501'){
          host.textContent='Kein Zugriff mehr. Öffne den Team-Feed erneut.';
          feeds.delete(host);
        }
        throw err;
      }
    };
    const btn=(cmd,title,extra='')=>'<button type="button" class="p696-btn" data-ff="'+cmd+'" '+extra+'>'+title+'</button>';
    host.innerHTML='<section class="fr-team" data-free-posts><h3>Teamfeed</h3><p role="status">Läufe werden geladen …</p><div data-leaders></div><div data-posts></div><div data-next></div><details><summary>Meine Beiträge verwalten</summary><p>Entfernt alle deine Free-Run-Beiträge und Reaktionen, auch aus früheren Mannschaften. Persönliche Läufe bleiben erhalten.</p>'+btn('erase','Alle Beiträge und Reaktionen löschen')+'</details></section>';
    const root=host.firstElementChild,query=s=>root.querySelector(s),note=query('[role=status]'),posts=query('[data-posts]'),more=query('[data-next]');
    const stat=row=>'<dl class="ff-metrics">'+[
      ['Strecke',km.format(row.m/1000)+' km'],['Zeit',freeTime(row.s)],['Pace',freeTime(Math.round(1000*row.s/row.m))+' /km']
    ].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
    const img=data=>data?'<img loading="lazy" alt="Geteiltes Laufbild" class="ff-photo" style="max-width:100%" src="data:image/jpeg;base64,'+esc(data)+'">':'';
    const pbLine=(times,labels)=>distances.filter(d=>times?.[d]).map(d=>{
      const badges=['PB','TB','WB'].filter(k=>labels?.[d]?.includes(k)).join(' · ');
      return '<div class="ff-split"><span>'+d/1000+' km</span><strong>'+freeTime(times[d])+(badges?' <span class="ff-medal">'+badges+'</span>':'')+'</strong></div>';
    }).join('');
    const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
    const chart=icon('M4 20v-6h5v6M9 20V4h6v16M15 20V9h5v11M2 20h20');
    const bolt=icon('M14 2 4 14h7l-1 8 10-12h-7z');
    const cheer=(liked,count)=>bolt+(liked?'Angefeuert':'Anfeuern')+' · '+count;
    let busy=false,team=null;
    const load=async(before)=>{
      const data=await call('read',before?{before}:{});
      if(!current())return;
      if(!['h1','h2'].includes(data?.team)||!Array.isArray(data.rows)||team&&data.team!==team){
        host.textContent='Der Team-Feed ist für dieses Konto nicht verfügbar.';feeds.delete(host);return;
      }
      team=data.team;
      query('h3').textContent=team==='h1'?'1. Mannschaft':'2. Mannschaft';
      if(!before){
        posts.replaceChildren();
        const board=weekly=>distances.map(d=>{
          const x=weekly?data.leaders?.[d]?.week:data.leaders?.[d];
          return x?'<div class="ff-rank"><b>'+d/1000+' km</b><span>'+esc(x.name)+'</span><strong>'+freeTime(x.s)+(x.record?'<span class="ff-medal"> '+(weekly?'WB':'TB')+'</span>':'')+'</strong></div>':'';
        }).join('');
        const leaders=board(false),week=board(true);
        const box=query('[data-leaders]'),opened=box.querySelector('details')?.open;
        box.innerHTML=leaders?'<details class="ff-board"'+(opened?' open':'')+'><summary>'+chart+'Team-Bestzeiten</summary>'+leaders+
          (week?'<h4>Diese Woche · Mo bis So</h4>'+week:'')+
          '<small>PB persönlich · TB Team · WB Woche<br>Freiwillig geteilt · unbestätigt · ohne Wertung</small></details>':'';
      }
      for(const x of data.rows){
        const row=document.createElement('article');row.dataset.post=x.id;
        if(posts.children.length>1){row.style.contentVisibility='auto';row.style.containIntrinsicSize='auto 540px'}
        const name=x.mine?'Du':x.name||'Teammitglied';
        const initials=name.trim().split(/\s+/u).slice(0,2).map(s=>Array.from(s)[0]).join('').toLocaleUpperCase('de');
        const date=new Date(x.day?x.day+'T12:00:00Z':x.at).toLocaleDateString('de-DE',{day:'numeric',month:'short',timeZone:'Europe/Berlin'});
        row.innerHTML='<div class="ff-author"><span aria-hidden="true">'+esc(initials)+'</span><b>'+esc(name)+'</b><small>'+esc(date)+'</small></div>'+img(x.image)+
          (x.m&&x.s?stat(x)+pbLine(x.pb,x.labels):'')+(x.reported?'<p>Gemeldet · ausgeblendet</p>':'')+
          '<div class="ff-actions">'+(x.mine?'<span>'+bolt+x.likes+' × angefeuert</span> '+btn('delete','Löschen'):btn(x.liked?'unlike':'like',cheer(x.liked,x.likes),'aria-pressed="'+!!x.liked+'"')+btn('report','Melden'))+'</div>';
        posts.append(row);
      }
      more.innerHTML=data.rows.length===4?btn('more','Mehr Läufe'):'';
      note.textContent=posts.children.length?'':'Noch keine Beiträge. Teile dein erstes Selfie nach dem Lauf.';
    };
    root.addEventListener('click',async e=>{
      const b=e.target.closest('[data-ff]');
      if(!b||busy||!current()||b.disabled)return;
      const cmd=b.dataset.ff,row=b.closest('article'),id=row?.dataset.post;
      if(['delete','report','erase'].includes(cmd)&&b.dataset.confirm!=='yes'){
        const original=b.textContent;
        b.dataset.confirm='yes';b.textContent=cmd==='report'?'Melden und ausblenden?':cmd==='erase'?'Alle endgültig löschen?':'Endgültig löschen?';
        b.onblur=()=>{b.dataset.confirm='';b.textContent=original};
        return;
      }
      busy=true;b.disabled=true;
      try{
        if(cmd==='more')await load(posts.lastElementChild.dataset.post);
        else if(cmd==='retry')await load();
        else if(cmd==='erase'){
          await call('erase');if(!current())return;
          posts.replaceChildren();query('[data-leaders]').replaceChildren();b.closest('details').open=false;
          await load();if(current())note.textContent='Deine Beiträge und Reaktionen sind gelöscht.';
        }else if(cmd==='delete'||cmd==='report'){
          await call(cmd,{id});if(!current())return;row.remove();await load();if(current())note.textContent=cmd==='delete'?'Gelöscht.':'Gemeldet und ausgeblendet.';
        }else if(cmd==='like'||cmd==='unlike'){
          await call(cmd,{id});if(!current())return;
          const liked=cmd==='like';
          b.dataset.ff=liked?'unlike':'like';b.setAttribute('aria-pressed',String(liked));
          b.innerHTML=cheer(liked,Math.max(0,Number(b.textContent.split(' · ').pop())+(liked?1:-1)));
        }
      }catch{if(current())note.textContent='Aktion fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.'}
      finally{busy=false;b.disabled=false}
    });
    try{await load()}
    catch{if(current()){note.textContent='Team-Feed gerade nicht verfügbar.';more.innerHTML=btn('retry','Erneut versuchen')}}
  }


  return {html,bind,refresh,stop,freeFeed,freeAllowed,freeRecords,postSelfie};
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
    // Nur die Galerie, nie die Kamera: Die Store-App hat dafür noch keine Erlaubnis und stürzt sonst ab (Lukas, 24.12.2026)
    function picker() {
      const label = node('label', 'Foto aus der Galerie wählen', 'p696-fotowahl');
      const input = node('input'); input.type='file'; input.accept='image/jpeg,image/png,image/webp';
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
    fields.append(picker(),shared.el);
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
  // Bildkoordinaten bleiben flüchtig. Bei Messpausen keine erfundene Verbindung zeichnen.
  function spur(points) {
    const paths=[];
    let prev=null,lat0,lon0,x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(const point of points||[]){
      if(!Array.isArray(point)){prev=null;continue;}
      const [time,lat,lon,accuracy,segment]=point;
      if(![time,lat,lon].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||accuracy>45){prev=null;continue;}
      if(lat0===undefined){lat0=lat;lon0=lon;}
      const x=((lon-lon0+540)%360-180)*Math.cos(lat0*Math.PI/180),y=lat0-lat;
      if(!prev||time-prev[0]>45||time<prev[0]||segment!==prev[4])paths.push([]);
      paths.at(-1).push([x,y]);prev=point;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    const span=Math.max(x1-x0,y1-y0);
    if(!(span>0.0001))return [];
    return paths.filter(path=>path.length>1).map(path=>path.map(([x,y])=>[(x-(x1+x0)/2)/span,(y-(y1+y0)/2)/span]));
  }
  const clockImage=seconds=>[...(seconds>=3600?[Math.floor(seconds/3600)]:[]),Math.floor(seconds/60)%60,seconds%60].map((n,i)=>i?String(n).padStart(2,'0'):n).join(':');
  function ergebnis({dlg,meter,zeit,punkte,frei=false,records=[],current,onPost,team,canPost=()=>true,autoCamera=false}){
    const H=Math.round(1080*Math.max(1.25,Math.min(2.35,innerHeight/innerWidth)));
    const uid=owner(),seconds=Number.isFinite(zeit)?Math.round(zeit):0;
    const distanceOK=Number.isFinite(meter)&&meter>=10,timeOK=seconds>0;
    if(!uid||!dlg?.open||typeof current!=='function'||!current()||dlg.querySelector('.p696-sheet[open]'))return;
    const sub=node('dialog','','p696-sheet p696-fotosheet');
    sub.setAttribute('aria-label','Dein Laufbild');
    sub.style.cssText='max-height:96dvh;width:min(96vw,420px);padding:clamp(10px,calc(6dvh - 28px),16px);background:#151c1c;border-radius:20px';
    const here=()=>sub.open&&sub.isConnected&&dlg.open&&owner()===uid&&current();
    const header=node('div','','p696-between'),title=node('h3','696 Selfie');
    title.style.margin='0';
    const close=button('Schließen',()=>sub.close());
    let mono=false;
    const bw=button('S/W',()=>{
      if(!here()||busy)return;
      mono=!mono;bw.setAttribute('aria-pressed',String(mono));render();
    });
    bw.setAttribute('aria-label','Schwarzweiß');bw.setAttribute('aria-pressed','false');
    bw.classList.add('fr-mono');bw.title='Schwarzweiß';
    title.style.cssText='margin:0 auto 0 0;font:800 clamp(18px,5vw,24px)/1.1 Heim,InterV,sans-serif';
    header.append(title,bw,close);header.style.cssText='display:flex;align-items:center;gap:6px;margin-bottom:7px';
    close.style.cssText='margin:0;padding:0 10px;min-height:44px';
    // S-Kurve mit offenen Schatten und weichem Weiß für Canvas ohne Filterunterstützung.
    const film=Uint8ClampedArray.from({length:256},(_,i)=>{
      const x=i/255;return 7+242*(.56*x+.44*x*x*(3-2*x));
    });
    function monochrome(){
      const frame=ctx.getImageData(0,0,art.width,art.height),a=frame.data;
      for(let i=0;i<a.length;i+=4){
        const y=film[(a[i]*68+a[i+1]*169+a[i+2]*19)>>8];a[i]=a[i+1]=a[i+2]=y;
      }
      ctx.putImageData(frame,0,0);
    }
    const art=node('canvas');art.width=1080;art.height=H;
    art.style.cssText='display:block;width:min(100%,max(180px,calc(72dvh - 272px)));height:auto;margin:auto;border-radius:12px';
    art.setAttribute('role','img');
    const ctx=art.getContext('2d',{alpha:false});
    if(!ctx)return;
    const km=distanceOK?(meter/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}):null;
    const pace=distanceOK&&timeOK&&meter>=50&&seconds*7>=meter?clockImage(Math.round(seconds*1000/meter)):null,duration=timeOK?clockImage(seconds):null;
    const metrics=[km&&['Distanz',km+' km'],duration&&['Zeit',duration],pace&&['Ø Pace',pace+' /km']].filter(Boolean);
    const awards=[];
    if(frei&&distanceOK&&timeOK&&meter>=5000&&Array.isArray(records)){
      for(const row of records){
        if(meter<5000||![1000,5000,10000].includes(row?.m)||row.m>meter||!Number.isFinite(row.s)||row.s<1||Math.round(row.s)>seconds||!Array.isArray(row.labels))continue;
        const badges=['PB','WB','TB'].filter(badge=>row.labels.includes(badge));
        if(!badges.length||awards.some(x=>x.m===row.m))continue;
        awards.push({m:row.m,time:clockImage(Math.round(row.s)),badges:badges.join(' · ')});
      }
      awards.sort((a,b)=>a.m-b.m);
    }
    const lines=spur(Array.isArray(punkte)?punkte:[]),show=tick('Strecke'),stats=tick('Laufdaten',true);
    show.el.style.cssText='margin:0;gap:6px;cursor:pointer';
    const label=node('label','Galerie','p696-btn');
    const file=node('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';
    file.style.cssText='position:absolute;width:1px;height:1px;opacity:0;padding:0;min-height:0';
    file.onfocus=()=>label.style.outline='2px solid #d6ff41';file.onblur=()=>label.style.outline='';
    label.append(file);label.style.cssText='position:relative;margin:0;cursor:pointer;display:flex;align-items:center';
    const pick=node('div','','p696-fotoaktionen'),note=node('small'),status=node('p');
    status.setAttribute('role','status');status.style.cssText='margin:0;color:#ffbe87';
    note.style.cssText='display:block;color:#bbc6c3;line-height:1.35';
    const actions=node('div','','p696-fotoaktionen');
    let photo=null,stock=null,version=0,busy=false;
    const reset=button('Foto entfernen',()=>{if(here()&&!busy){version++;photo=null;reset.hidden=true;file.value='';render();}});
    reset.hidden=true;
    pick.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:5px 0 0';
    pick.append(label,reset);
    const overlays=node('div','','p696-between');
    overlays.style.cssText='display:flex;flex-wrap:wrap;justify-content:space-between;margin:0';
    stats.el.style.cssText=show.el.style.cssText;
    let white=false;
    const color=button('●',()=>{white=!white;render()});
    color.style.minHeight='44px';
    if(lines.length)overlays.append(show.el);
    if(metrics.length)overlays.append(stats.el);else stats.input.checked=false;
    // Alte iPhone-Builds beenden sich bei einer Kameraanforderung ohne UsageDescription.
    function cameraAllowed(){
      try{
        if(!window.isSecureContext||typeof navigator.mediaDevices?.getUserMedia!=='function')return false;
        const cap=window.Capacitor;
        if(!cap||cap.isNativePlatform?.()===false||cap.getPlatform?.()==='web')return true;
        if(cap.getPlatform?.()==='android')return !!cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='liveSelfie'));
        return (cap.getPlatform?.()==='ios'&&typeof P696!=='undefined'&&P696.fotoDirekt?.()===true);
      }catch{return false;}
    }
    const video=node('video');video.playsInline=true;video.muted=true;
    const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop());
    let cameraId=0,cameraActive=false,frame=0,lastPaint=0,firstFrameTimer=0;
    const shutter=button('Kamera',async()=>{
      if(!here()||busy||document.hidden||!cameraAllowed())return;
      if(cameraActive){
        if(!video.videoWidth||video.readyState<2)return;
        const shot=node('canvas');shot.width=1080;shot.height=H;
        drawPhoto(shot.getContext('2d'),video);
        photo=shot;stopCamera();return;
      }
      status.textContent='';
      const id=++cameraId;
      cameraActive=true;render();shutter.disabled=true;shutter.textContent='Startet …';cancel.hidden=false;
      file.disabled=true;label.hidden=true;reset.hidden=true;actions.style.display='none';
      const valid=()=>id===cameraId&&here()&&!document.hidden;
      try{
        const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:1440},height:{ideal:1800}},audio:false});
        if(!valid()){stopTracks(stream);if(id===cameraId)stopCamera();return;}
        video.srcObject=stream;
        const interrupted=()=>{
          if(id!==cameraId)return;
          stopCamera();
          if(here())status.textContent=photo?'Kein Kamerabild. Dein Foto bleibt erhalten.':'Kein Kamerabild. Versuche es erneut oder wähle ein Foto aus der Galerie.';
        };
        // Erst nach der Freigabe und bei Signalverlust auf ein Kamerabild warten.
        let muted=false;
        const waitForImage=()=>{
          clearTimeout(firstFrameTimer);
          firstFrameTimer=setTimeout(interrupted,8000);
        };
        waitForImage();
        for(const track of stream.getVideoTracks()){
          track.addEventListener('ended',interrupted,{once:true});
          const lost=()=>{
            if(id!==cameraId||muted)return;
            muted=true;shutter.disabled=true;shutter.textContent='Warten …';
            status.textContent='Kamerabild unterbrochen.';
            waitForImage();
          };
          track.addEventListener('mute',lost);
          track.addEventListener('unmute',()=>{
            if(id!==cameraId)return;
            muted=false;status.textContent='';
          });
          if(track.readyState==='ended'){interrupted();return;}
          if(track.muted)lost();
        }
        await video.play();
        const paint=now=>{
          if(id!==cameraId)return;
          if(!valid()){stopCamera();return;}
          if(!muted&&video.readyState>=2&&video.videoWidth&&now-lastPaint>60){
            if(shutter.disabled){clearTimeout(firstFrameTimer);shutter.textContent='Aufnehmen';shutter.disabled=false;}
            lastPaint=now;render();
          }
          frame=requestAnimationFrame(paint);
        };
        if(id===cameraId)paint(performance.now());
      }catch{
        if(id!==cameraId)return;
        stopCamera();
        if(here())status.textContent=photo?'Kamera nicht verfügbar. Dein Foto bleibt erhalten.':'Kamera nicht verfügbar. Wähle ein Foto aus der Galerie.';
      }
    },true);
    const cancel=button('Kamera beenden',()=>{status.textContent='';stopCamera();});cancel.hidden=true;
    function stopCamera(){
      if(!cameraActive)return;
      cameraActive=false;cameraId++;clearTimeout(firstFrameTimer);cancelAnimationFrame(frame);
      stopTracks(video.srcObject);video.srcObject=null;
      shutter.textContent='Kamera';shutter.disabled=false;cancel.hidden=true;
      file.disabled=false;label.hidden=false;reset.hidden=!photo;actions.style.display='flex';
      if(here())render();
    }
    function drawPhoto(context,img){
      const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;
      if(!iw||!ih)return;
      const scale=Math.max(1080/iw,H/ih);
      const w=iw*scale,h=ih*scale;
      context.save();
      if(img===video){context.translate(1080,0);context.scale(-1,1);}
      context.drawImage(img,(1080-w)*(img===stock ? .67 : .5),(H-h)*.42,w,h);
      context.restore();
    }
    const pauseCamera=()=>{if(document.hidden)stopCamera();};
    document.addEventListener('visibilitychange',pauseCamera);
    window.addEventListener('pagehide',stopCamera);
    // Ein Kontowechsel oder ein neu aufgebauter übergeordneter Dialog kann ohne close eintreten.
    let updateAccess=()=>{};
    const watch=setInterval(()=>{if(!here()){stopCamera();if(sub.open)sub.close();else cleanup();}else updateAccess()},500);
    if(cameraAllowed())pick.prepend(shutter);

    actions.style.cssText='display:flex;gap:6px;justify-content:space-between;flex-wrap:wrap;margin:6px 0 0';
    function render(){
      if(!here())return;
      // Die Live-Vorschau verarbeitet ein Viertel der Pixel. Das Foto kommt direkt vom Video.
      const width=cameraActive?540:1080;
      if(art.width!==width){
        art.width=width;art.height=Math.round(H*width/1080);
        ctx.setTransform(width/1080,0,0,art.height/H,0,0);
      }
      ctx.fillStyle='#112024';ctx.fillRect(0,0,1080,H);
      const img=cameraActive&&video.readyState>=2?video:(photo||stock);
      if(img){
        drawPhoto(ctx,img);
        if(mono)monochrome();
      }
      const data=stats.input.checked&&metrics.length>0;
      const withLine=show.input.checked&&lines.length>0;
      color.hidden=!withLine||(!cameraActive&&!photo);color.textContent=white?'Linie orange färben':'Linie weiß färben';
      color.setAttribute('aria-label',white?'Linie orange färben':'Linie weiß färben');
      ctx.save();ctx.translate(0,(H-1350)/2);
      if(H<2050){
        const fit=Math.min(1,H/2000);
        ctx.translate(540,600);ctx.scale(fit,fit);ctx.translate(-540,-675);
      }
      if(data){
        const shade=ctx.createRadialGradient(540,665,40,540,665,760);
        shade.addColorStop(0,'rgba(3,10,12,.44)');shade.addColorStop(1,'rgba(3,10,12,.08)');
        ctx.fillStyle=shade;ctx.fillRect(-1080,-1350,3240,4050);
      }
      const gap=awards.length?178:208;
      const base=675-((metrics.length-1)*gap+awards.length*70+128)/2;
      const awardTop=1040+(3-awards.length)*28;
      if(withLine){
        const bottom=data&&awards.length?awardTop-72:1105;
        const scale=bottom-265;
        ctx.save();
        if(data){
          // Keep the stroke out of the numerals in both preview and export.
          ctx.beginPath();ctx.rect(-540,-540,2160,2430);
          metrics.forEach(([label,value],i)=>{
            const y=base+88+i*gap;
            ctx.font='800 80px InterV,Arial,sans-serif';
            const width=Math.min(930,ctx.measureText(value).width)+32;
            ctx.rect(540-width/2,y+34,width,88);
          });
          ctx.clip('evenodd');
        }
        ctx.translate(540,265+scale/2);
        ctx.lineWidth=white?14:19;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=white?'#fff':'#ff621e';
        ctx.shadowColor='rgba(0,0,0,.36)';ctx.shadowBlur=10;ctx.shadowOffsetY=3;
        ctx.beginPath();
        for(const path of lines){
          ctx.moveTo(path[0][0]*scale,path[0][1]*scale);
          for(let i=1;i<path.length-1;i++){
            const [x,y]=path[i],[nx,ny]=path[i+1];
            ctx.quadraticCurveTo(x*scale,y*scale,(x+nx)*scale/2,(y+ny)*scale/2);
          }
          ctx.lineTo(path.at(-1)[0]*scale,path.at(-1)[1]*scale);
        }
        ctx.stroke();
        ctx.restore();
      }
      if(data){
        ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=14;ctx.shadowOffsetY=3;
        const text=(value,y,font,ink='#fff')=>{
          ctx.font=font;ctx.fillStyle=ink;ctx.fillText(value,540,y,930);
        };
        const yLogo=Math.max(160,base-122);
        ctx.font='800 52px InterV,Arial,sans-serif';ctx.fillStyle='#fff';
        const left=540-ctx.measureText('696 RUN CLUB').width/2-41;
        ctx.fillText('696 RUN CLUB',581,yLogo);
        ctx.save();ctx.translate(left,yLogo);ctx.transform(1,0,-.32,1,0,0);
        ctx.fillStyle='#d6ff41';ctx.fillRect(0,-21,14,42);ctx.fillRect(23,-21,14,42);ctx.restore();
        metrics.forEach(([label,value],i)=>{
          const y=base+88+i*gap;
          text(label,y,'600 40px InterV,Arial,sans-serif');
          text(value,y+78,'800 80px InterV,Arial,sans-serif');
        });
        awards.forEach((row,i)=>{
          const y=awardTop+70*i;
          text(row.m/1000+' km   '+row.time+'  '+row.badges,y,'800 47px InterV,Arial,sans-serif','#ffab60');
        });
        ctx.restore();
      }
      ctx.restore();
      sub.classList.toggle('is-live',cameraActive);
      sub.classList.toggle('has-shot',!!photo&&!cameraActive);
      more.hidden=!photo&&!cameraActive;
      extras.hidden=cameraActive;
      if(more.hidden||cameraActive){
        if(more.hidden)more.open=false;
        if(pick.parentNode!==dock)dock.insertBefore(pick,actions);
      }else if(pick.parentNode!==extras)extras.prepend(pick);
      const summary=data?[km&&km+' Kilometer',duration&&'Zeit '+duration,pace&&'Pace '+pace+' pro Kilometer',...awards.map(a=>a.m/1000+' km '+a.time+' '+a.badges)].filter(Boolean):['Foto'];
      const description=summary.join(', ')+(withLine?', mit Streckenlinie':'');
      if(art.getAttribute('aria-label')!==description)art.setAttribute('aria-label',description);
      const hint=withLine?'Die Form kann deine Route verraten.':'Ohne Strecke und Standortdaten.';
      if(note.textContent!==hint)note.textContent=hint;
    }
    const setBusy=value=>{if(value)status.textContent='';busy=value;for(const b of [file,reset,shutter,bw,color,show.input,stats.input,...actions.querySelectorAll('button'),...options.querySelectorAll('button')])b.disabled=value;};
    file.onchange=async()=>{
      const f=file.files?.[0];file.value='';
      if(!f||!here()||busy||cameraActive)return;
      if(f.size>8*1024*1024||!['image/jpeg','image/webp','image/png'].includes(f.type)){
        status.textContent='Bitte JPG, PNG oder WebP bis 8 MB wählen.';return;
      }
      const id=++version,url=URL.createObjectURL(f);setBusy(true);
      try{
        const img=new Image();img.src=url;await img.decode();
        if(id!==version||!here())return;
        if(img.naturalWidth*img.naturalHeight>32000000)throw Error();
        photo=img;reset.hidden=false;render();
      }catch{if(here())status.textContent='Foto nicht lesbar oder zu groß. Bitte ein anderes wählen.';}
      finally{URL.revokeObjectURL(url);if(here())setBusy(false);}
    };
    show.input.onchange=stats.input.onchange=render;
    const filename='696-lauf.jpg';
    const save=button('Speichern',()=>{
      if(!here()||busy||cameraActive)return;
      art.toBlob(blob=>{
        if(!here()||!blob)return;
        const a=node('a');a.download=filename;a.href=URL.createObjectURL(blob);
        sub.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      },'image/jpeg',.92);
    },true);
    actions.append(save);
    if(navigator.share&&navigator.canShare&&typeof File!=='undefined'){
      const share=button('Teilen',async()=>{
        if(!here()||busy||cameraActive)return;
        setBusy(true);
        try{
          const blob=await new Promise(resolve=>art.toBlob(resolve,'image/jpeg',.92));
          if(!here()||!blob)return;
          const files=[new File([blob],filename,{type:'image/jpeg'})];
          if(!navigator.canShare({files}))throw Error();
          await navigator.share({files});
        }catch(e){if(here()&&e?.name!=='AbortError')status.textContent='Bitte das Bild speichern und aus der Galerie teilen.';}
        finally{if(here())setBusy(false);}
      });
      actions.append(share);
    }
    if(typeof onPost==='function'&&['h1','h2'].includes(team)){
      sub.classList.add('can-post');
      const post=button('Posten in 696-Feed',async()=>{
        if(!here()||busy||cameraActive||!photo||!canPost())return;
        setBusy(true);
        try{
          // Nur die sichtbare Komposition, nie Originaldatei oder GPS-Liste.
          const out=node('canvas');
          for(const width of [768,640,512,448]){
            out.width=width;out.height=Math.round(width*H/1080);
            out.getContext('2d').drawImage(art,0,0,out.width,out.height);
            const jpeg=out.toDataURL('image/jpeg',.83);
            if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=260000){
              await onPost(jpeg,stats.input.checked);
              if(sub.open)sub.close();
              return;
            }
          }
          throw Error();
        }catch{if(here())status.textContent='Beitrag nicht veröffentlicht. Bitte erneut versuchen.';}
        finally{if(here())setBusy(false);}
      });
      const audience=node('small','Mit deinem Namen · '+(team==='h1'?'1.':'2.')+' Mannschaft');
      audience.style.cssText='display:block;color:#bbc6c3;text-align:center;margin:5px 0';
      const box=node('div');box.style.cssText='width:100%;flex:1 0 100%';
      post.classList.add('primary');post.style.cssText='width:100%;margin:0';save.classList.remove('primary');
      const destination=audience.textContent;
      updateAccess=()=>{
        const available=canPost();
        if(post.hidden===!available)return;
        post.hidden=!available;
        audience.textContent=available?destination:'Team nicht verfügbar. Foto über ☰ speichern.';
      };
      box.append(post,audience);actions.prepend(box);updateAccess();
    }
    sub.classList.add('fr-selfie');
    const more=node('details'),toggle=node('summary','☰'),options=node('div');
    toggle.setAttribute('aria-label','Weitere Optionen');
    more.append(toggle,options);header.replaceChildren(close,bw,more);
    close.setAttribute('aria-label','Schließen');close.textContent='×';
    const extras=node("div","","fr-extras");
    options.append(color,cancel,extras);extras.append(reset);
    if(sub.classList.contains('can-post'))extras.append(...actions.querySelectorAll(':scope > button'));
    options.onclick=()=>{more.open=false;};
    sub.addEventListener('click',event=>{
      if(more.open&&!more.contains(event.target))more.open=false;
    });
    sub.addEventListener('cancel',event=>{
      if(!more.open)return;
      event.preventDefault();more.open=false;toggle.focus();
    });
    const dock=node('div','','fr-dock');
    shutter.classList.add('fr-trigger');
    dock.append(status,overlays,note,pick,actions);
    sub.append(art,header,dock);
    for(const b of actions.querySelectorAll(':scope > button'))b.style.cssText='flex:1 0 auto;margin:0;padding:8px;font-size:14px';

    const cleanup=()=>{
      clearInterval(watch);window.removeEventListener('pagehide',stopCamera);
      document.removeEventListener('visibilitychange',pauseCamera);stopCamera();
      version++;photo=stock=null;art.width=art.height=0;dlg.removeEventListener('close',dismiss);sub.remove();};
    const dismiss=()=>{if(sub.open)sub.close();};
    dlg.addEventListener('close',dismiss,{once:true});sub.addEventListener('close',cleanup,{once:true});
    dlg.append(sub);sub.showModal();render();
    if(autoCamera){
      if(cameraAllowed())shutter.click();
      else status.textContent='Wähle ein Foto aus der Galerie.';
    }
    const bg=new Image();bg.onload=()=>{if(here()){stock=bg;if(!photo&&!busy)render();}};
    bg.src='project696/media/'+(frei?'free-run':'696-bahn')+'.webp';
    document.fonts?.ready.then(()=>{if(here()&&!busy)render();});
    return sub;
  }
  function challenge(dlg,d){
    const panel=dlg.querySelector('.p696sp-laufpanel.ziel:not([data-fastleer])');
    if(!panel||panel.querySelector('[data-laufbild]')||!panel.querySelector('[data-go="fertig"]'))return;
    const {run}=P696Tracker.state(),uid=owner(),b=P696Tracker.bilanz();
    const current=()=>!!uid&&uid===owner()&&dlg.open&&panel.isConnected&&dlg.contains(panel)&&
      run&&run===P696Tracker.state().run&&run.owner===uid&&!run.free&&run.c===d.id&&
      d.teilnahme&&d.darf&&!d.jugendschutz&&d.foto;
    if(!current()||!b||!(b.m>=10&&b.sec>0))return;
    const action=button('696 Selfie',()=>ergebnis({dlg,autoCamera:true,meter:b.m,zeit:b.sec,punkte:run.data.punkte,current}));
    action.dataset.laufbild='';panel.querySelector('[data-go="fertig"]').after(action);
  }
  return {mount,feedPhotos,ergebnis,challenge};
})();

// 696 Spielschicht, Stufen 6 bis 8 (506 bis 508): Endstand mit Ehrungen (23), Doppelpass im Blatt „Gemeinsamer Lauf“ (32),
// Angriffskarten (09, 18, 19, 20), „Angriff auf dich“ (24, 25). Eigene Datei, eingehängt in spielschicht.js über P696Endspiel?.…
// Alles, was gilt, entscheidet der Server. Verschickt wird nichts.
const P696Endspiel=(()=>{
