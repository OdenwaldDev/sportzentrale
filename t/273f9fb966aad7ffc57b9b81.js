/* Eigene Messungen bleiben bis zur bestätigten Annahme im Gerätespeicher des Spielerkontos. */
const P696Engine = (() => {
  const rad = Math.PI / 180;
  function distance(a,b) {
    const h = Math.sin((b[1]-a[1])*rad/2)**2 + Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[2]-a[2])*rad/2)**2;
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  // Schneller als 7 m/s (25 km/h) zählt ein Abschnitt nicht: so schnell läuft niemand länger, das ist Rad oder Auto.
  function segment(a,b) {
    if (!genau(a)||!genau(b)||a[4]!==b[4]) return null;
    const dt=b[0]-a[0], m=distance(a,b);
    return dt>=0.2 && dt<=45 && m/dt>=0.55 && m/dt<=7 ? {dt,m} : null;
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
  // Spielrunden (510): Lücken über 45 s (gesperrtes iPhone, Neuladen) zählen mit der Luftlinie, solange ihr Tempo höchstens „grenze“ (tempo_pruefen, m/s) ist.
  // Punkte ungenauer als 45 m fallen vorher weg, der Abschnitt spielt keine Rolle. Gleiche Regel wie private.p696_strecke, der Server ist maßgeblich.
  const genau=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Number.isFinite(p[2])&&
    Math.abs(p[1])<=90&&Math.abs(p[2])<=180&&Number.isFinite(p[3])&&p[3]>0&&p[3]<=45;
  function schritt(a,b,grenze) {
    if(!a)return null;
    const dt=b[0]-a[0], m=distance(a,b), luecke=dt>45, v=m/dt;
    return {dt,m,luecke,zaehlt:luecke?v<=grenze:dt>=0.2&&v>=0.55&&v<=7};
  }
  // beginn und ende in Sekunden. Zeit = Ende minus Beginn, Zwischenzeiten ab Beginn.
  function strecke(points,{beginn,ende,grenze,free=false}) {
    let m=0,gemessen=0,mess=0,bruecken=0,zuSchnell=0,last=null; const splits=[],gut=points.filter(genau),t0=beginn??points[0]?.[0]??0;
    gut.forEach((p,i)=>{
      const s=schritt(gut[i-1],p,grenze); if(!s)return;
      if(!s.zaehlt){if(s.luecke)zuSchnell++;return;}
      const before=m; m+=s.m;
      if(s.luecke){if(free?s.m>0:s.m>=50)bruecken++;}else{gemessen+=s.m;mess+=s.dt;last=s;}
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
    try{
      // Die native Empfangsbestätigung folgt erst auf den dauerhaften Schreibabschluss.
      // Ältere WebViews ohne durability behalten ihren bisherigen Transaktionsmodus.
      const strict=mode==='readwrite'&&typeof IDBTransaction!=='undefined'&&'durability' in IDBTransaction.prototype;
      tr=strict?conn.transaction('session',mode,{durability:'strict'}):conn.transaction('session',mode);
    }
    catch(e){
      if(e.name!=='InvalidStateError'||!retry)throw storageError();
      // Hier wurde noch kein Auftrag erteilt. Abgebrochene Schreibvorgänge nie blind wiederholen.
      if(db===pending)db=null;
      return access(mode,task,false);
    }
    return new Promise((ok,no)=>{
      const req=task(tr.objectStore('session'));
      tr.oncomplete=()=>ok(req?.result); tr.onabort=tr.onerror=()=>no(Object.assign(new Error('Speichern fehlgeschlagen. Prüfe den freien Speicher und versuche es erneut.'),{code:'LOCAL_STORE_FAILED'}));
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
  function routeParts(points,live=false) {
    const paths=[];
    let prev=null;
    for(const point of Array.isArray(points)?points:[]){
      if(!genau(point)){prev=null;continue;}
      const [time,lat,lon,,segment]=point;
      const dt=prev?time-prev[0]:0;
      const jump=prev&&Math.hypot(lat-prev[1],((lon-prev[2]+540)%360-180)*Math.cos(lat*Math.PI/180))*111195>7*dt;
      if(!prev||dt>45||dt<=0||segment!==prev[4]||jump)paths.push([]);
      paths.at(-1).push(point);prev=point;
    }
    // Ein isolierter Fix darf weder den Maßstab noch den Bezugspunkt verschieben.
    const drawn=paths.filter(path=>path.length>1);
    if(live&&paths.length){
      const last=paths.at(-1);
      if(last.length===1){
        // Ersten Standort sofort zeigen. Nach einem Sprung erst mit einem zweiten
        // plausiblen Punkt neu zentrieren, ohne das Rohprotokoll zu verändern.
        const anchor=drawn.at(-1)?.at(-1)||paths[0][0],p=last[0];
        if(anchor===p||distance(anchor,p)<=7*(p[0]-anchor[0]))drawn.push(last);
        else if(!drawn.length)drawn.push(paths[0]);
      }
    }
    return drawn;
  }
  function routeLines(points,width=1,height=1) {
    const drawn=routeParts(points);
    if(!drawn.length)return [];
    const [,lat0,lon0]=drawn[0][0],cos=Math.cos(lat0*Math.PI/180);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    const projected=drawn.map(path=>path.map(([,lat,lon])=>{
      const x=((lon-lon0+540)%360-180)*cos,y=lat0-lat;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      return [x,y];
    }));
    const span=Math.max((x1-x0)/width,(y1-y0)/height);
    if(!(Math.max(x1-x0,y1-y0)>0.0001))return [];
    return projected.map(path=>path.map(([x,y])=>[(x-(x1+x0)/2)/span,(y-(y1+y0)/2)/span]));
  }
  function reviewMap(points) {
    const lines=routeLines(points,280,120);
    const path=lines.map(line=>line.map(([x,y],i)=>
      (i?'L':'M')+(150+x).toFixed(1)+' '+(70+y).toFixed(1)).join(' ')).join(' ');
    const gaps=lines.slice(1).flatMap((line,i)=>[lines[i].at(-1),line[0]]);
    return {path,gaps};
  }
  const mapPath=points=>reviewMap(points).path;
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
    // Nur vollständige, plausible GPS-Spuren dürfen Rekordzeiten liefern.
    if(!Array.isArray(points)||points.some(p=>!Array.isArray(p)||!point(p[1],p[2],p[3],p[0],p[4])||p[3]>30))return {};
    const path=[[0,0]],best={};let meters=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dt=b[0]-a[0],step=distance(a,b);
      if(!Number.isFinite(step)||a[4]!==b[4]||!(dt>=.2&&dt<=30)||step>7*dt)return {};
      if(step>=.55*dt)meters+=step;
      path.push([meters,b[0]-points[0][0]]);
    }
    if(meters<5000)return {};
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
  // Unmittelbar vor einer Rekordgrenze keine noch fehlenden Meter aufrunden.
  function displayKm(meters,fixed=false){
    const m=Number(meters)||0;
    const edge=[5000,10000].some(goal=>m<goal&&m>=goal-5);
    return ((edge?Math.floor(m):m)/1000).toLocaleString('de-DE',{
      minimumFractionDigits:fixed?2:0,maximumFractionDigits:edge?3:2
    });
  }
  return {displayKm,freeBest,distance,segment,metrics,genau,schritt,strecke,packStufe,packZiel,make,point,list,put,remove,routeParts,routeLines,reviewMap,mapPath,ftms};
})();

const P696Tracker = (() => {
  const E=P696Engine;
  let run=null, stopWatch=null, active=false, checking=false, writing=Promise.resolve(), syncWork=null;
  let pausing=null, limitTimer, resumeAfterStart=null;
  // 0.99.296 (Wunsch aus der Mannschaft, 14.12.2026): Nach 15 Minuten ohne Bewegung endet der Lauf von selbst.
  // Gezählt wird bis zur letzten Bewegung, die Standzeit fällt weg. Bewegung heißt: mehr als 35 m
  // (oder die doppelte GPS-Ungenauigkeit) vom letzten Ankerpunkt entfernt.
  const STILL_S=900;
  let iosResume=null, stillTimer, autoBusy=false, rewatch=null, hiddenAt=0;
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
  const bilanz=r=>E.strecke(r.data.punkte,{beginn:beginnS(r),ende:Date.parse(r.data.ende)/1000,grenze:grenze(r),free:r.c==='free-run'});
  // Nur aktuelle, hinreichend genaue Messungen belegen Stillstand.
  // Eine lange Empfangslücke braucht nach der Rückkehr eine neue Beobachtungszeit.
  function standZuLang(t=Date.now()/1000){
    if(stillSeit(t)<STILL_S)return false;
    if(!spielt(run))return true;
    const fix=run.data.punkte.at(-1);
    if(!fix||!E.genau(fix)||t-fix[0]>45||fix[0]>t)return false;
    if(!zurueckAm)return true;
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
  // During replay the latest saved point can still precede a batch of movement.
  function liveStillstand(){
    if(!spielt(run))return standZuLang();
    const t=run.data.punkte.at(-1)?.[0],age=Date.now()/1000-t;
    return age>=0&&age<8&&standZuLang(t);
  }
  function stillPruefen(){
    if(spielt(run)){
      // Der Zeitgeber stand still (Handy gesperrt): Die alte Standzeit sagt nichts, erst eine neue Messung abwarten.
      const t=Date.now()/1000;if(takt&&t-takt>90)zurueckAm=t;takt=t;
      if(document.hidden&&rewatch)return;
    }
    if(active&&run&&liveStillstand())void autoStop();
  }
  const limitNotice='Aufzeichnungszeit beendet. Du kannst die bisherige Strecke speichern.';
  function recordingLimit(row,challengeEnd){
    const seasonEnd=challengeEnd==null?(row.until??Infinity):new Date(challengeEnd).getTime();
    return Math.min(seasonEnd,Date.parse(row.data.beginn)+86400000);
  }
  let fixTimeout, watchStarted=0, signal='', lastFeedback=0, releaseLock, generation=0, hear=false, vibrate=false;
  const owner=()=>{
    if(window.__svbcOut)return null;
    const auth=window.SVBC?.user?.id;
    const uid=window.__SVBC_USER?.id||auth;
    if(auth&&uid!==auth)return null;
    const boot=window.SVBC?.profile?.id;
    const visible=typeof SVU==='undefined'?null:SVU?.id;
    if((boot&&boot!==uid)||(visible&&visible!==uid))return null;
    return uid;
  };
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
  async function rpc(name,args,uid=owner(),valid=null,signal=null){
    const sb=window.SVBC.sb;
    const {data:{session}}=await sb.auth.getSession();
    if((valid&&!valid())||!uid||uid!==owner()||uid!==session?.user?.id||!session.access_token)
      throw new Error('Das Konto hat gewechselt. Öffne die Laufchallenge erneut.');
    // Use the very session we checked, including when another tab signs in during this request.
    const request=sb.rpc(name,args).setHeader('Authorization','Bearer '+session.access_token);
    const {data,error,status}=await (signal&&typeof request.abortSignal==='function'?request.abortSignal(signal):request);
    if(error)throw Object.assign(new Error(klartext(error)),{code:error.code,status,retry:status===0||status===408||status===429||status>=500});
    if(uid!==owner())throw new Error('Das Konto hat gewechselt.');
    return data;
  }
  const gpsDenied=error=>error?.code===1||error?.code==='NOT_AUTHORIZED'||error?.name==='NotAllowedError';
  function gpsProblem(error){
    if(gpsDenied(error))return 'Standort gesperrt. Erlaube den genauen Standort in den App- oder Website-Einstellungen und versuche es erneut.';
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
  // Points are append-only. Capture the prefix and metadata now, copy the track
  // once when the queued write starts. Explicit saves always form a barrier.
  let pendingFix;
  function saveFix(){
    const {punkte,...meta}=run.data;
    const copy=structuredClone({...run,data:meta});
    let batch=pendingFix;
    if(!batch||batch.promise!==writing||batch.row!==run||batch.gen!==generation){
      batch=pendingFix={row:run,gen:generation};
      batch.promise=writing=writing.catch(()=>{}).then(()=>{
        if(pendingFix===batch)pendingFix=null;
        batch.copy.data.punkte=structuredClone(batch.points.slice(0,batch.count));
        return E.put(batch.copy);
      });
    }
    batch.copy=copy;batch.points=punkte;batch.count=punkte.length;
    return batch.promise;
  }
  // Nur die Aufnahme, deren vollständiger Stand gesichert wurde, darf ihren
  // nativen Puffer freigeben. Bei Schreibfehler bleibt die Zusage für den nächsten Versuch.
  const pendingRelease=new WeakMap();
  function releaseSaved(row,release){
    if(release&&pendingRelease.get(row)===release){
      pendingRelease.delete(row);release();
    }
  }
  function save(phase) {
    if(!run)return Promise.resolve();
    // IDB snapshots are serialized. A pause or stop cannot be overwritten by an older point.
    const row=run,release=pendingRelease.get(row);
    const copy=structuredClone(row);
    if(phase)copy.phase=phase;
    writing=writing.catch(()=>{}).then(()=>E.put(copy)).then(()=>releaseSaved(row,release));return writing;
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
    if(!active||!ownRun()||wake&&!wake.released||document.hidden||!navigator.wakeLock?.request)return;
    // Eine hängende Systemanfrage darf den nächsten 30-Sekunden-Takt nicht blockieren.
    const now=globalThis.performance?.now?.()??Date.now();
    if(wakeFragt&&now-wakeFragt.at<29000)return;
    // Beim App-Wechsel kann eine noch offene Anfrage ihre Gültigkeit verlieren.
    const request={at:now};wakeFragt=request;let w=null;
    try{w=await navigator.wakeLock.request('screen');}catch(_){}
    const current=wakeFragt===request;
    if(current)wakeFragt=false;
    if(!w)return;
    if(!current||!active||!ownRun()||document.hidden||w.released){try{await w.release?.();}catch(_){}return;}
    wake=w;w.addEventListener?.('release',()=>{if(wake!==w)return;wake=null;notify();});notify();
  }
  function wakeOff(){wakeFragt=false;const w=wake;wake=null;try{w?.release?.();}catch(_){}}
  // record akzeptiert nur aufsteigende Zeiten. Bei gleichem Zeitpunkt gewinnt die genauere Messung.
  function bufferedPoints(locations,part){
    if(!Array.isArray(locations))return [];
    const byTime=new Map();
    for(const loc of locations){
      if(!loc||loc.simulated)continue;
      const point=E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,part);
      if(point&&(!byTime.has(point[0])||byTime.get(point[0])[3]>point[3]))byTime.set(point[0],point);
    }
    return [...byTime.values()].sort((a,b)=>a[0]-b[0]);
  }
  async function cleanup(deferCommit=false){
    // Messzeit entscheidet. Die native Stoppbestätigung kann deutlich später eintreffen.
    const stoppedAt=Date.now()/1000;
    generation++;iosResume=null;active=false;wakeOff();clearTimeout(fixTimeout);clearTimeout(limitTimer);clearInterval(stillTimer);rewatch=null;hiddenAt=0;const stop=stopWatch,ending=run;stopWatch=null;
    try{
      const rest=stop&&await stop();
      if(ending&&run===ending&&ending.owner===owner()){
        for(const point of bufferedPoints(rest?.points,ending.part)){
          if(point[0]>stoppedAt)break;
          record(point,true);
        }
        if(rest?.commitBuffer){
          // Der Recorder prüft Konto, Lauf und Aufnahmetoken. Eine ausbleibende
          // Bridge-Antwort darf den bereits gespeicherten Lauf nicht blockieren.
          const release=()=>{void Promise.resolve().then(rest.commitBuffer).catch(()=>{});};
          if(deferCommit)return release;
          await save();
          release();
        }
      }
    }finally{notify();}
  }
  // fertig: der Lauf ist zu Ende. In Spielrunden bleibt er sonst offen und die Messung startet von selbst wieder (weiter).
  async function pause(reason='Lauf pausiert.',fertig=false,stoppzeit=null){
    const paused=run;
    if(!paused)return;
    if(pausing)return pausing;
    pausing=(async()=>{
      const release=await cleanup(true);if(run!==paused)return;
      if(release)pendingRelease.set(paused,release);
      paused.phase=spielt(paused)&&!fertig&&paused.phase==='recording'?'recording':'paused';paused.part++;signal=reason;
      if(stoppzeit!=null)abschluss(paused,stoppzeit);
      else if(spielt(paused)&&fertig&&!paused.data.ende&&paused.data.punkte.length){
        paused.data.ende=new Date(Math.round(paused.data.punkte.at(-1)[0]*1000)).toISOString();
        const b=bilanz(paused);paused.preview=b.m;paused.moving=b.sec;
      }
      await save();notify();
    })().finally(()=>{pausing=null;});
    return pausing;
  }
  async function logout(uid){
    if(!uid)return;
    session++;receipts.clear();entfernt.clear();clearTimeout(retryTimer);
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
    let local=rows.find(x=>x.phase==='recording')||rows.find(x=>x.c===c)||rows.find(x=>!x.parked);
    if(!local||!valid()||run)return null;
    await lock(uid);
    if(!valid()||run){if(!run)unlock();return null;}
    // Ein zweites Fenster kann seit dem ersten Lesen gespeichert oder verworfen haben.
    if(navigator.locks){
      const held=releaseLock;
      let accepted=false;
      try{
        const latest=(await E.list(uid)).find(x=>x?.owner===uid&&x.key===local.key&&x.id===local.id&&x.c===local.c);
        if(!valid()||run||held!==releaseLock||!latest||!['recording','paused'].includes(latest.phase)||freeRunSaved(latest))return null;
        local=latest;accepted=true;
      }finally{
        if(!accepted&&!run&&held===releaseLock)unlock();
      }
    }
    if(local.c==='free-run')local.free=true;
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
    throw Object.assign(new Error('Teilnahme konnte noch nicht abgeglichen werden. Dein Lauf bleibt auf dem Gerät.'),{retry:true,standIncomplete:true});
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
      if(row?.owner===uid&&!row.free&&row.c!=='free-run'&&row.c===c&&!belongs(row,membership))await E.remove(row.key);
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
      if(p[3]>45){
        // No point, start RPC or timer reset until a usable fix arrives.
        if(!closing&&Date.now()-p[0]*1000<20000){
          const hint='Noch nicht gestartet · GPS zu ungenau. Warte unter freiem Himmel.';
          if(signal!==hint){signal=hint;notify();}
        }
        return;
      }
      // Erst die erste nutzbare Messung bestätigt den Laufstart, auch wenn der Systemdialog länger offen war.
      delete run.blind;delete run.blindBis;
      run.data.beginn=new Date(p[0]*1000).toISOString();
      if(!run.free)void rpc('p696_starten',{c:run.c,schluessel:run.id},run.owner).catch(()=>{});
    }
    if(spielt(run)){
      const prior=E.genau(p)?points.findLast(E.genau):null;
      if(prior&&p[0]-prior[0]>90)zurueckAm=p[0];
      const s=E.genau(p)?E.schritt(prior,p,grenze(run)):null;
      points.push(p);if(E.genau(p))moved(p);
      if(!closing&&liveStillstand()){void autoStop();return;}
      if(s?.zaehlt)run.preview=(run.preview||0)+s.m;
      run.instant=s?.zaehlt&&!s.luecke?s.dt*1000/s.m:null;run.moving=dauer(run,p[0]);
    }else{
    const seg=E.segment(points.at(-1),p);points.push(p);moved(p);if(!closing&&stillSeit(p[0])>=STILL_S){void autoStop();return;}run.preview=(run.preview||0)+(seg?.m||0);
    run.moving=(run.moving||0)+(seg?.dt||0);run.instant=seg?seg.dt*1000/seg.m:null;
    }
    const km=Math.floor(run.preview/1000);
    // Nachgelieferte Kilometer zählen, aber beim Beenden und nach längeren Lücken nicht nachträglich ansagen.
    if(km>lastFeedback&&(closing||Date.now()-p[0]*1000>=30000))lastFeedback=km;
    else if(km>lastFeedback&&spielt(run)){ansage(km);lastFeedback=km;}
    else if(km>lastFeedback){if(vibrate)navigator.vibrate?.(80);if(hear&&window.speechSynthesis)window.speechSynthesis.speak(new SpeechSynthesisUtterance(km+' Kilometer'));lastFeedback=km;}
    signal=p[3]>45?'GPS ungenau · ± '+Math.round(p[3])+' m':Date.now()-p[0]*1000>=30000?'GPS-Daten werden nachgetragen …':'GPS ± '+Math.round(p[3])+' m';
    // pause() saves the drained native buffer in one snapshot, including the phase.
    if(closing)return;
    const captured=run,epoch=generation;
    const persisted=saveFix();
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
      // Ein Stopp während eines ausstehenden Speichervorgangs hat Vorrang.
      // Auch bei unverändertem Konto darf der alte Start kein GPS mehr öffnen.
      const startGeneration=generation;
      if(!run){
        run=E.make(uid,d.id);if(free)run.free=true;run.membership=d.mitglied_seit;run.data.pack=!!d.pack;
        // Für das Weiterlaufen nach Neuladen ohne Netz: der Stand der Runde und die Schalter liegen beim Lauf
        if(d.spiel===true){
          run.spiel=true;run.liveActivity=settings.liveActivity===true;run.phase='recording';run.grenze=Number(settings.grenze)||4.8;run.opt={hear:!!settings.hear,vibrate:!!settings.vibrate,zeigen:!!settings.zeigen,duellKm:!!settings.duellKm};
          run.stand=free?{id:d.id,free:true,spiel:true,darf:true,ende:d.ende}:{id:d.id,spiel:true,darf:true,teilnahme:true,jugendschutz:false,pack:!!d.pack,mitglied_seit:d.mitglied_seit,start:d.start,ende:d.ende};
          zurueckAm=0;
        }
        await save();
        if(startGeneration!==generation||!run||!allowed())return;
      }else if(spielt(run)){
        if(run.phase!=='recording')throw new Error('Dieser Lauf ist beendet. Speichere oder verwirf ihn zuerst.');
        settings=run.opt||settings;blindDazu(run);if(run.data.punkte.length)zurueckAm=now/1000;
      }
      takt=now/1000;
      if(!allowed()||run?.owner!==uid||(!free&&!belongs(run,d.mitglied_seit)))throw new Error('Die Teilnahme hat sich geändert.');
      run.until=recordingLimit(run,d.ende);
      if(!Number.isFinite(run.until)||Date.now()>=run.until)throw new Error(limitNotice);
      run.phase='recording';run.part++;await save();if(startGeneration!==generation||!run||!allowed())return;watchStarted=Date.now();active=true;void wakeOn();hear=settings.hear;vibrate=settings.vibrate;lastFeedback=Math.floor((run.preview||0)/1000);
      const gen=++generation;signal='GPS wird gesucht …';
      const iosGps=window.Capacitor?.getPlatform?.()==='ios'&&spielt(run)?bridge('SVRunGPS'):null;
      const platform=iosGps||bridge('Project696Gps'),community=bridge('BackgroundGeolocation');
      const useSystemGps=!!platform&&(!!iosGps||!community||(await platform.source()).platformGps);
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
        if(useSystemGps||gpsDenied(err)||err?.code==='GPS_DISABLED')void pause(signal);notify();};
      if(native){
        let id;
        if(iosGps)watchStarted=Date.parse(run.data.beginn);
        const liveActivity=run.liveActivity===true;
        const lastFix=liveActivity&&spielt(run)?run.data.punkte.findLast(E.genau):null;
        const binding=iosGps?{liveActivity,baseMeters:run.preview||0,baseSeconds:run.moving||0,
          baseUntil:(run.data.punkte.at(-1)?.[0]||0)*1000,gapSpeed:grenze(run),
          ...(lastFix?{basePoint:lastFix.slice(0,4)}:{}),account:uid,recording:crypto.randomUUID(),runId:run.id,since:watchStarted,until:run.until}:useSystemGps?{account:uid,recording:crypto.randomUUID()}:{};
        let cancelStart;
        const cancelled=new Promise(resolve=>{cancelStart=resolve;});
        const options={...binding,backgroundTitle:'696 Run Club',backgroundMessage:'Dein Lauf wird aufgezeichnet.',requestPermissions:true,stale:false,distanceFilter:3};
        if(liveActivity&&window.Capacitor?.getPlatform?.()==='android')options.runNotice={
          since:watchStarted,until:run.until,start:run.data.punkte.length?Date.parse(run.data.beginn):0,
          meters:run.preview||0,challenge:spielt(run),limit:grenze(run),
          ...(lastFix?{basePoint:lastFix.slice(0,4)}:{})
        };
        let revision=0,ackBatch;
        const listener=rev=>(loc,err)=>{
           if(rev!==revision)return;
           if(gen!==generation)return;
           if(!allowed()){void pause('Teilnahme geändert.');return;}
           if(err){fail(err);return;}
           if(!loc)return;
           if(loc.simulated){signal='Simulierte GPS-Messung erkannt. Diese Strecke wird nicht gezählt.';notify();}
           else{
             const persisted=receive(E.point(loc.latitude,loc.longitude,loc.accuracy,loc.time,run.part));
             // Android removes every buffered fix through this timestamp. Only confirm a committed snapshot.
             // Der erste Fix kann vor der Kennung eintreffen. Erst nach beidem bestätigen.
             if(!useSystemGps||!persisted)return;
             if(ackBatch?.promise===persisted){ackBatch.time=loc.time;return;}
             const batch=ackBatch={promise:persisted,time:loc.time};
             void persisted.then(async()=>{
               if(gen!==generation||!allowed())return;
               const watchId=id??await registration;
               if(watchId==null||gen!==generation||!allowed())return;
               const receipt={...binding,id:watchId,time:batch.time};
               try{await native.ack(receipt)}
               catch{
                 // Both recorders acknowledge through a timestamp. Retry only the
                 // latest committed batch, never a later unsaved point.
                 if(gen===generation&&allowed()&&ackBatch===batch)return native.ack(receipt);
               }
             }).catch(()=>{});
           }
         };
        const registration=Promise.resolve().then(()=>gen===generation&&allowed()?native.addWatcher(options,listener(0)):null);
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
          const stopped=registration.then(first=>stop(id??first),()=>undefined);
          if(!allowed()){
            // Abmeldung auch bei noch offenem Systemdialog abschließen.
            void stopped.catch(()=>{});
            return;
          }
          if(iosGps?.committed){
            const result=await stopped;
            if(result?.points?.length)return {...result,commitBuffer:()=>iosGps.committed(binding)};
            return result;
          }
          return stopped;
        };
        id=await Promise.race([registration,cancelled]);
        // A locked iPhone can deliver buffered fixes after resume. Give them time before replacing a silent listener.
        if(gen===generation&&id!=null&&!useSystemGps&&window.Capacitor?.getPlatform?.()==='ios'){
          let pending=false,retryTimer;
          const current=()=>gen===generation&&active&&allowed()&&!document.hidden&&Date.now()<run.until;
          const lastTime=()=>run.data.punkte.at(-1)?.[0]*1000||watchStarted;
          const silent=()=>Date.now()-lastTime()>=30000;
          const remove=async old=>{try{await native.removeWatcher({id:old})}catch{await native.removeWatcher({id:old})}};
          iosResume=()=>{
            if(pending||!current())return;
            // Auch nach kurzem Sperren kann der bisherige Empfänger stumm bleiben.
            // Ein frischer Fix hebt die Nachprüfung für diese Rückkehr auf.
            const resumed=Date.now(),wait=8000+Math.max(0,Math.min(30000,lastTime()+30000-resumed));
            const stale=()=>current()&&silent()&&lastTime()<=resumed;
            clearTimeout(retryTimer);
            retryTimer=setTimeout(async()=>{
              pending=true;
              try{
                if(!stale())return;
                const next=await native.addWatcher({...options,requestPermissions:false},listener(revision+1));
                if(next==null||next===id)return;
                if(!stale()){await remove(next);return;}
                const previous=id;id=next;revision++;
                watchSignal();signal='GPS wird neu gesucht …';notify();
                await remove(previous);
              }catch{if(current()){signal='GPS prüfen. Dein Lauf ist noch offen.';notify();}}
              finally{pending=false}
            },wait);
          };
        }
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
    }catch(error){if(run&&(!spielt(run)||run.phase==='recording'))await pause(gpsProblem(error));else if(!run)unlock();throw error;}finally{
      checking=false;
      const pending=resumeAfterStart;resumeAfterStart=null;
      notify();
      if(pending?.requested&&pending.run===run&&pending.session===session&&pending.generation===generation&&!active)
        void weiter().catch(()=>{});
    }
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
    await pausing;
    if(run!==r||r.owner!==owner()||r.phase!=='recording')return;
    await pause('Lauf beendet.',true,tipp);
  }
  function abschluss(r,tipp){
    // Die letzte Standortabfrage kann nach dem Tipp antworten. Die Uhr endet beim Tipp.
    if(r.data.punkte.at(-1)?.[0]>tipp/1000){
      while(r.data.punkte.at(-1)?.[0]>tipp/1000)r.data.punkte.pop();
      delete r.anker;delete r.bewegt;
      for(const point of r.data.punkte)if(E.genau(point))moved(point);
      if(!r.data.punkte.length){r.preview=0;r.moving=0;delete r.data.ende;}
    }
    r.gesamt=Math.max(0,Math.round(tipp/1000-beginnS(r)));
    if(r.data.punkte.length){
      r.data.ende=new Date(Math.min(tipp,r.until||Infinity)).toISOString();
      // Vergessen zu beenden: Wer seit 15 Minuten steht, bekommt die Standzeit nicht angerechnet
      if(standZuLang(tipp/1000))kuerzen(r);
      const b=bilanz(r);r.preview=b.m;r.moving=b.sec;
    }
  }
  async function finish(onStored){
    const r=run;if(!r||r.owner!==owner())return;await pause(undefined,true);if(run!==r||r.owner!==owner())return;
    if(r.free)throw new Error('Freie Läufe bleiben außerhalb der Challenge.');
    if(r.data.punkte.length<2)throw new Error('Zum Speichern braucht dein Lauf mindestens zwei GPS-Messpunkte.');
    if(!spielt(r)||!r.data.ende)r.data.ende=new Date(Math.round(r.data.punkte.at(-1)[0]*1000)).toISOString();
    // Erst die gespeicherte Kopie in die Warteschlange aufnehmen. Bei einem
    // Schreibfehler bleibt derselbe Entwurf in der Zielansicht erneut speicherbar.
    await save('queued');
    if(run!==r||r.owner!==owner())return;
    r.phase='queued';run=null;unlock();
    if(navigator.onLine&&typeof onStored==='function')onStored();
    return sync();
  }
  async function discard(){
    const r=run,epoch=session,valid=()=>r&&run===r&&r.owner===owner()&&session===epoch;
    await pausing;if(!valid())return;
    await cleanup();await writing.catch(()=>{});if(!valid())return;
    try{await E.remove(r.key)}
    catch(err){
      // Nur eine bereits gesicherte Free-Run-Kopie nach einem Transaktionsabbruch erneut entfernen.
      if(!valid()||!freeRunSaved(r)||(err?.code!=='LOCAL_STORE_FAILED'&&err?.name!=='AbortError'))throw err;
      const draft=(await E.list(r.owner)).find(x=>x.key===r.key);
      if(!valid())return;
      if(draft){
        if(draft.id!==r.id||!freeRunSaved(draft))throw err;
        await E.remove(r.key);
      }
    }
    if(!valid())return;
    releaseSaved(r,pendingRelease.get(r));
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
  function retryUpload(uid,epoch,attempt,afterKey){
    clearTimeout(retryTimer);
    const delay=[8000,30000,120000][attempt];
    if(!delay||navigator.onLine===false)return;
    retryTimer=setTimeout(()=>{
      if(uid===owner()&&epoch===session&&navigator.onLine!==false)
        void sync(attempt+1,afterKey).catch(()=>{});
    },delay+Math.floor(Math.random()*2500));
  }
  // Auch eine blockierte Sitzungsabfrage darf die Warteschlange nicht dauerhaft sperren.
  async function syncRpc(name,args,uid,valid){
    const controller=typeof AbortController==='function'?new AbortController():null;
    let timer,expired=false;
    const timeout=new Promise((_,reject)=>{
      timer=setTimeout(()=>{
        expired=true;
        reject(Object.assign(new Error('Verbindung zu langsam. Dein Lauf bleibt auf diesem Gerät.'),{retry:true,timeout:true}));
        controller?.abort();
      },name==='p696_lauf'?45000:15000);
    });
    try{
      return await Promise.race([rpc(name,args,uid,()=>!expired&&valid(),controller?.signal),timeout]);
    }finally{clearTimeout(timer);}
  }
  function uploadEvent(name,detail){
    // Ein Fehler der Oberfläche darf eine bereits entfernte Kopie nicht wiederherstellen.
    try{window.dispatchEvent(new CustomEvent(name,{detail}));}catch{}
  }
  async function sync(attempt=0,afterKey) {
    const uid=owner();if(!uid)return;
    const epoch=session;
    if(syncWork&&syncWork.uid===uid&&syncWork.epoch===epoch){
      syncWork.again=true;return syncWork.promise;
    }
    clearTimeout(retryTimer);
    // Ein alter Upload darf weder den nächsten Login blockieren noch dessen Daten ändern.
    const job=syncWork={uid,epoch,again:false};
    const valid=()=>syncWork===job&&uid===owner()&&epoch===session;
    job.promise=(async()=>{
      do{
        let retry=false;
        job.again=false;
        const confirmed=new Map(),unvollstaendig=new Set();
        let rows;
        try{rows=await E.list(uid);}catch{
          // Nach dem Speichern kann die lokale Datenbank kurz blockiert sein.
          if(valid())retryUpload(uid,epoch,attempt,afterKey);
          return;
        }
        // Ab dem zweiten Wiederanlauf hinter dem blockierten Upload fortsetzen, ohne ihn zu verlieren.
        const pivot=attempt>1&&afterKey ? rows.findIndex(r=>r?.key===afterKey)+1 : 0;
        const queue=pivot ? rows.slice(pivot).concat(rows.slice(0,pivot)) : rows;
        for(const row of queue){
          // Auch alte Free-Run-Entwürfe ohne Flag und fremde Geräteeinträge bleiben lokal.
          if(row?.owner!==uid||row.free||row.c==='free-run')continue;
          if(row.phase!=='queued'&&!doppelt(row)||!valid()||attempt&&row.abgelehnt)continue;
          try{
            if(unvollstaendig.has(row.c))continue;
            if(!confirmed.has(row.c)){
              const stand=await syncRpc('p696_stand',{c:row.c},uid,valid);
              if(!valid())return;
              const membership=participation(row.c,stand);
              try{await reconcile(uid,row.c,membership);}catch{
                if(!valid())return;
                unvollstaendig.add(row.c);retry=true;continue;
              }
              if(!valid())return;
              confirmed.set(row.c,{membership,end:stand?.ende,spiel:stand?.spiel===true});
            }
            const {membership,end,spiel}=confirmed.get(row.c);
            if(row.phase!=='queued'&&!spiel)continue;
            if(!belongs(row,membership))continue;
            // Bestätigte Uploads bei einem lokalen Speicherfehler nicht erneut senden.
            const known=receipts.get(row.id);
            if(!receiptFor(row.id,row.c)||!known.cleanup||known.key!==row.key||known.membership!==membership){
              const receipt=await syncRpc('p696_lauf',{c:row.c,schluessel:row.id,daten:uploadData(row,end)},uid,valid);
              if(!valid())return;
              if(typeof receipt?.id!=='string'||!receipt.id.trim()||typeof receipt.status!=='string'||!receipt.status.trim())
                throw Object.assign(new Error('Bestätigung fehlt. Dein Lauf bleibt bis zum nächsten Abgleich auf diesem Gerät.'),{retry:true});
              if(session===epoch&&owner()===uid){
                receipts.set(row.id,{owner:uid,c:row.c,serverId:receipt.id,key:row.key,membership});
                // Eine noch nicht entfernte Kopie hat Vorrang vor erledigten Quittungen.
                if(receipts.size>64){
                  const done=[...receipts].find(([id,item])=>id!==row.id&&!item.cleanup);
                  receipts.delete(done?done[0]:receipts.keys().next().value);
                }
              }
            }
            const accepted=receipts.get(row.id);
            try{await E.remove(row.key);accepted.cleanup=false}catch{
              if(!valid())return;
              accepted.cleanup=true;retry=true;continue;
            }
            if(attempt&&session===epoch&&owner()===uid)
              uploadEvent('p696nachgesendet',{owner:uid,c:row.c,id:row.id});
          }catch(e){
            const key=membershipKey(uid,row.c);
            if(!valid()||(memberships.has(key)&&!belongs(row,memberships.get(key))))continue;
            // Spielrunde: Für diese Zeit ist schon ein Lauf gespeichert (23P01) oder er ist kürzer als 100 m (P0699). Die Kopie auf dem Gerät hat keinen Zweck mehr.
            if(confirmed.get(row.c)?.spiel&&['23P01','P0699'].includes(e.code)){
              // Erst nach erfolgreichem Löschen melden. Bei einer Sperre mit
              // demselben Laufschlüssel erneut prüfen und die übrigen Läufe senden.
              try{await E.remove(row.key);}catch{retry=true;continue;}
              if(!valid())return;
              entfernt.set(row.id,{owner:uid,code:e.code});
              if(entfernt.size>64)entfernt.delete(entfernt.keys().next().value);
              uploadEvent('p696entfernt',{owner:uid,c:row.c,id:row.id,grund:e.code});continue;
            }
            if(epoch!==session)continue;
            // Auch ein abgebrochener Antwortstream kann auf einen erfolgreichen Commit folgen.
            const network=e.name==='AbortError'||e.name==='TimeoutError'||
              e.name==='TypeError'&&/network|fetch|load failed|terminated/i.test(e.message);
            if(e.retry||network)retry=true;
            row.error=e.message;row.abgelehnt=/^(P0|2[23])/.test(e.code||'');if(e.code==='23P01'||e.code==='P0697')row.phase='conflict';
            // Die bereits gespeicherte Kopie bleibt auch ohne Fehlervermerk in der Warteschlange.
            try{await E.put(row);}catch{retry=true;}
            // Funkloch oder überlasteter Dienst: ein gemeinsamer neuer Versuch.
            // Eine einzelne fehlende Quittung blockiert andere Läufe dagegen nicht.
            if(e.standIncomplete){unvollstaendig.add(row.c);continue;}
            if(network||e.timeout||[0,408,429,502,503,504].includes(e.status)){
              if(valid())retryUpload(uid,epoch,attempt,row.key);
              return;
            }
          }
        }
        if(retry&&!job.again&&valid())retryUpload(uid,epoch,attempt);
      }while(job.again&&valid());
    })().finally(()=>{if(syncWork===job){syncWork=null;notify();}});
    return job.promise;
  }
  async function enqueue(c,data,uid){if(!uid||uid!==owner())throw new Error('Das Konto hat gewechselt. Bitte den Import neu starten.');const r=E.make(uid,c,data.quelle);r.phase='queued';r.membership=memberships.get(membershipKey(uid,c));r.data=data;await E.put(r);await sync();return r.id;}
  // Tracker und geöffnete Ansicht warten auf denselben Abgleich je Online-Ereignis.
  const onlineSync=new WeakMap();
  function reconnect(event){
    if(!onlineSync.has(event))onlineSync.set(event,sync());
    return onlineSync.get(event);
  }
  window.addEventListener('online',event=>{void reconnect(event).catch(()=>{});});
  window.addEventListener('pagehide',()=>{
    if(!run)return;
    void pause(spielt(run)?'Die Messung startet wieder …':'Sitzung beendet.');
    if(checking&&ownRun()&&spielt(run))resumeAfterStart={run,session,generation,requested:false};
  });
  const nochmal=()=>{
    // pagehide kann den Start während des Speicherns unterbrechen. Ein früher
    // Rücksprung darf nicht am noch laufenden Start verloren gehen.
    if(checking&&!active&&resumeAfterStart&&ownRun()&&run.phase==='recording'&&!document.hidden){
      resumeAfterStart.requested=true;return;
    }
    void (run?weiter():fortsetzen()).catch(()=>{});
  };
  // The native shell can resume without a WebView visibility change.
  // Only the iOS fallback watcher needs the delayed silence check.
  const checkIosResume=()=>{if(active&&ownRun()&&!document.hidden)iosResume?.()};
  window.addEventListener('sv-native-resume',checkIosResume);
  window.addEventListener('sv-app-active',e=>{if(e.detail===true)checkIosResume()});
  window.addEventListener('pageshow',e=>{if(e.persisted&&(!run||spielt(run)))nochmal();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)wakeOff();else if(active)void wakeOn();});
  for(const e of ['focus','pageshow'])window.addEventListener(e,()=>{if(active)void wakeOn();});
  document.addEventListener('visibilitychange',()=>{
    if(run&&!ownRun()){
      if(active)void pause('Konto gewechselt.');
      return;
    }
    if(spielt(run)){
      if(document.hidden){hiddenAt ||= Date.now();return;}
      const seit=hiddenAt,weg=seit?Date.now()-seit:0;hiddenAt=0;
      if(!active){nochmal();return;}
      iosResume?.();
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
    if(rewatch&&weg>45000){
      const last=run?.data.punkte.findLast(E.genau);
      const gap=last&&Date.now()-last[0]*1000>45000;
      rewatch();
      if(!active)return;
      signal=gap?'GPS-Lücke. Halte den Browser beim Laufen geöffnet.':'GPS wird neu gesucht …';
      notify();
    }
  });
  // During sign-out the native stop may still be draining the previous account's buffer.
  const ownRun=(r=run)=>!!r?.owner&&r.owner===owner();
  return {start,weiter,fortsetzen,beenden,
    dauer:(r=run,now)=>ownRun(r)?dauer(r,now):0,
    fastLeer:()=>ownRun()&&run.phase==='paused'&&fastLeer(run),bilanz:()=>ownRun()&&run.data.ende&&run.data.punkte.length>1?bilanz(run):null,sagen,position,pause,finish,discard,sync,reconnect,doppelt,entfernt:id=>{const entry=entfernt.get(id);return entry&&entry.owner===owner()?entry.code:''},recover,reconcile,participation,enqueue,receiptFor,owner,bridge,rpc,recordingLimit,stillPruefen,STILL_S,feedback:(audio,haptics)=>{hear=audio;vibrate=haptics;},logout,state:()=>ownRun()?{run,active,signal,startet:checking,wach:!!wake}:{run:null,active:false,signal:'',startet:false,wach:false}};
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
    // Ein ausbleibender Plugin-Rückruf darf die nächste Minutenprüfung
    // nicht blockieren. epoch verwirft nachträgliche Antworten.
    const timer=setInterval(()=>{busy=false;poll()},60000);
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
    session=null;clearTimeout(s.timeout);clearTimeout(s.expiry);clearInterval(s.clock);
    if(s.watch!==undefined)navigator.geolocation.clearWatch(s.watch);
    void s.pending.catch(()=>{}).then(()=>{if(s.uid===T.owner()&&!session)return T.rpc('p696_live',{c:s.id,modus:'aus',p:{}},s.uid,()=>!session&&s.uid===T.owner());}).catch(()=>{});
    draw();
  }
  function payload(pt,prev){
    const moving=P696Engine.segment(prev,pt);
    const y=prev?(pt[2]-prev[2])*Math.cos(pt[1]*Math.PI/180):0, x=prev?pt[1]-prev[1]:0;
    return {lat:pt[1],lon:pt[2],acc:pt[3],t:pt[0],speed:moving?moving.m/moving.dt:null,kurs:moving?(Math.atan2(y,x)*180/Math.PI+360)%360:null};
  }
  function current(s){
    if(session!==s||s.uid!==T.owner())return false;
    if(s.mode==='suche')return !document.hidden;
    const {active,run}=T.state();
    return active&&run?.id===s.client&&run?.c===s.id;
  }
  // Wie im Serverabgleich gelten Kontakte nur 15 Sekunden.
  function expire(s){
    if(!s||session!==s||!s.until||Date.now()<s.until)return;
    s.until=0;s.lastFactor=1;
    s.info='Warte auf aktuelle Standortdaten …';draw();
  }
  function tick(s,pt,prev){
    if(session!==s)return;
    if(!current(s)){stop();return;}
    if(!pt||pt[3]>35||Date.now()/1000-pt[0]>20||pt[0]>Date.now()/1000+5||pt[0]<=(s.sentAt??0)||s.busy||Date.now()<s.next)return;
    const started=Date.now();
    s.busy=true;s.next=started+5500;
    const run=T.state().run;
    const p=payload(pt,prev);if(s.mode==='lauf')p.client=run?.id;
    s.pending=T.rpc('p696_live',{c:s.id,modus:s.mode,p},s.uid,()=>current(s)).then(data=>{
      if(!current(s)){if(session===s)stop();return;}
      s.sentAt=pt[0];
      expire(s);
      clearTimeout(s.expiry);
      s.until=started+15000;
      if(Date.now()>=s.until){expire(s);return;}
      s.expiry=setTimeout(()=>expire(s),s.until-Date.now());
      const peers=data.personen||[],factor=Number(data.faktor)||1;
      const distance=T.state().run?.preview||0;
      if(s.mode==='lauf'&&s.lastDistance!==undefined&&s.lastFactor>1&&Date.now()-s.lastAt<24000){
        const delta=Math.max(0,distance-s.lastDistance);s.common+=delta;s.bonus+=delta*(s.lastFactor-1)/1000;
      }
      s.lastAt=Date.now();s.lastFactor=factor;s.lastDistance=distance;
      s.info=peers.length?(peers.map(p=>p.name).join(', ')+(s.mode==='lauf'?' · '+(peers.length+1)+' Läufer · ×'+factor.toLocaleString('de-DE')+' · '+(s.common/1000).toLocaleString('de-DE',{maximumFractionDigits:2})+' km gemeinsam · '+s.bonus.toLocaleString('de-DE',{maximumFractionDigits:2})+' Bonus-XP vorläufig':' · am Treffpunkt. Du kannst sie unten zum Lauf einladen.')):
        (s.mode==='lauf'?'Noch kein gemeinsamer Abschnitt erkannt.':'Noch niemand in Reichweite.');
      draw();
    }).catch(e=>{if(current(s)){s.info=e.message;draw();}else if(session===s)stop();}).finally(()=>{s.busy=false;});
  }
  function bind(dlg,d){
    const btn=dlg.querySelector('[data-live-switch]'),uid=T.owner();
    if(session&&(!current(session)||d.jugendschutz||session.id!==d.id||!d.pack||!d.teilen||!btn||btn?.dataset.mode!==session.mode))stop();
    if(!btn||!uid||d.jugendschutz||!d.pack||!d.teilen){
      if(btn)btn.onclick=null;
      return;
    }
    draw();
    btn.onclick=()=>{
      if(!btn.isConnected||uid!==T.owner()||dlg.querySelector('[data-live-switch]')!==btn||d.jugendschutz||!d.pack||!d.teilen)return;
      if(session){stop();return;}
      const mode=btn.dataset.mode,s={uid:T.owner(),id:d.id,mode,common:0,bonus:0,info:'Suche läuft …',pending:Promise.resolve(),next:0};
      if(mode==='lauf'){
        const {active,run}=T.state();
        if(!active||!run?.id||run.c!==d.id)return;
        s.client=run.id;
      }else if(mode!=='suche'||document.hidden)return;
      session=s;draw();
      dlg.addEventListener('close',()=>{if(session===s)stop();},{once:true});
      if(mode==='suche'){
        if(!navigator.geolocation){stop();return;}
        s.timeout=setTimeout(()=>{if(session===s)stop();},60000);
        const failed=err=>{
          if(session!==s)return;
          const show=current(s);stop();
          const el=dlg.querySelector('[data-live-result]');
          if(show&&el)el.textContent=err?.code===1?'Für die Suche ist Standortzugriff nötig.':'Kein GPS-Signal. Suche erneut starten.';
        };
        try{
          s.watch=navigator.geolocation.watchPosition(v=>{
            if(session!==s)return;
            const pt=P696Engine.point(v.coords.latitude,v.coords.longitude,v.coords.accuracy,v.timestamp,0);
            if(!pt||pt[3]>35||pt[0]>Date.now()/1000+5||pt[0]<=(s.pt?.[0]??0))return;
            s.pt=pt;tick(s,pt);
          },failed,{enableHighAccuracy:true,maximumAge:0,timeout:14000});
        }catch(e){failed(e);return;}
        if(session!==s){navigator.geolocation.clearWatch(s.watch);return;}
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&session?.mode==='suche')stop();else expire(session);});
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
          const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='696-run-club-team.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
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
  function coversPoint(p){
    const [x,y]=project(p);
    return x>=extent[0]&&x<=extent[2]&&y>=extent[1]&&y<=extent[3];
  }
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
    const width=clamp(Number(options.width)||420,180,options.full?3600:1800), height=clamp(Number(options.height)||228,75,options.full?2600:700);
    // Each segment begins with a fresh point after pause, loss of GPS or reacquisition.
    const lists=Array.isArray(options.segments)?options.segments:[input];
    const segments=displaySegments(lists);
    const all=segments.flat(),live=!!options.live;
    if(!all.length) return '<div class="run-map-empty" role="status" style="display:grid;place-items:center;min-height:145px;background:'+color.base+';color:'+color.ink+'">Warte auf den ersten Standort …</div>';
    // Use the athlete's own latitude away from the offline sheet, including antimeridian crossings.
    const nearSheet=all.some(coversPoint);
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
    // Keep text clear of the current position and the start pin.
    const boxes=[last,points[0]?.[0]].filter(Boolean).map(([x,y])=>[x-12,y-18,x+12,y+12]),words=[];
    const collision=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
    if(onSheet)for(const [lat,lon,name,kind] of labels){
      const xy=project([lat,lon]),x=px(xy[0]),y=py(xy[1])-5, f=kind==='town'?14:kind==='place'?12:11;
      const half=name.length*f*.30+3,b=[x-half,y-f,x+half,y+4];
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
      if(outside)attribution.push('<span>Kartenrand erreicht</span>');
    }else attribution.push('<span>Nur GPS-Spur</span>');
    if(outside||!onSheet){
      const fix=all[all.length-1];
      attribution.push('<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/#map=16/'+fix[0].toFixed(3)+'/'+fix[1].toFixed(3)+'" aria-label="Umgebung bei OpenStreetMap öffnen">OpenStreetMap ↗</a>');
    }
    const bg=color.base;
    return '<figure class="run-map" data-coverage="'+(onSheet?(outside?'partial':'full'):'none')+'" style="margin:0;color:'+color.ink+';background:'+bg+';overflow:hidden"><svg viewBox="0 0 '+width+' '+height+'" style="display:block;width:100%;height:auto" role="img" aria-label="'+(onSheet?'Ortskarte Mörlenbach mit Laufstrecke':'Laufspur in GPS-Koordinaten')+'"><rect width="100%" height="100%" fill="'+bg+'"/><path d="'+grid.join('')+'" stroke="'+color.grid+'" stroke-width=".6"/>'+cover+'<g font-family="system-ui,sans-serif">'+words.join('')+'</g>'+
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
      state=host.__rcSheet={surface,options,zoom:0,follow:!!options.live&&!options.overview};
      state.draw=()=>{
        const full=state.options.live&&host.closest?.('.fr696-view:has(.fr-live-toggle),.p696spiel:has(.rc-live-run)');
        const size=full&&host.clientWidth&&host.clientHeight?{width:host.clientWidth,height:host.clientHeight,full:true}:{};
        surface.innerHTML=render([], {...state.options,...size,controls:true,follow:state.follow,zoom:state.zoom});
        state.mark(state.follow?'here':state.zoom===0?'all':'',state.zoom,-3,4);
      };
      if(options.live&&typeof ResizeObserver==='function'){
        const resize=new ResizeObserver(()=>{
          if(!host.contains(surface)||!host.isConnected){resize.disconnect();return}
          state.draw();
        });
        resize.observe(surface);
      }
      state.mark=controls(host,key=>{
        if(key==='all'||key==='here'){state.follow=key==='here';state.zoom=0}
        else state.zoom=clamp(state.zoom+(key==='in'?1:-1),-3,4);
        state.draw();
      },options.live);
    }
    state.options=options;state.draw();
  }
  window.P696RunMap={routes,media,render,anzeigen,controls,displaySegments,coversPoint};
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
    const ende=erfolg=>{
      clearTimeout(timer);s.onload=s.onerror=null;
      if(erfolg&&test())ok();
      else{s.remove();nein(new Error('Karte konnte nicht geladen werden'))}
    };
    const timer=setTimeout(()=>ende(false),8000);
    s.onload=()=>ende(true);s.onerror=()=>ende(false);document.head.appendChild(s);
  });
  function bibliothek() {
    if (laden) return laden;
    laden = (async () => {
      if (!document.querySelector('link[data-maplibre]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.maplibre = '1';
        l.onerror=()=>l.remove();l.href = 'vendor/maplibre-gl.css?v=' + encodeURIComponent((window.SVBC_CFG && SVBC_CFG.build) || ''); document.head.appendChild(l);
      }
      await skript('vendor/maplibre-gl.js', () => !!window.maplibregl);
      await skript('vendor/pmtiles.js', () => !!window.pmtiles);
      if (!protokoll) { const p = new pmtiles.Protocol(); maplibregl.addProtocol('pmtiles', p.tile); protokoll = true; }
      if (!stil) {
        // Auch ein hängender Antwortkörper darf den gemeinsamen Ladeversuch nicht festhalten.
        const controller=new AbortController();
        let timer,text;
        try{
          text=await Promise.race([
            fetch(basis()+'project696/karte/stil.json',{signal:controller.signal}).then(response=>{
              if(!response.ok)throw Error('Kartenstil fehlt');
              return response.text();
            }),
            new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Kartenstil nicht erreichbar'))},8000)})
          ]);
        }finally{clearTimeout(timer)}
        const style=JSON.parse(text);
        if(!Array.isArray(style.layers)||!style.sources)throw Error('Ungültiger Kartenstil');
        stil=text;
      }
    })();
    laden.catch(() => { laden = null; });
    return laden;
  }
  let pendingRegions=null, regionOwner, requested=null;
  const owner=()=>P696Tracker.owner?.()??null;
  function resetRegions(uid){
    regionOwner=uid;pendingRegions=null;regionen=null;regionenAm=0;requested=null;
  }
  async function liste(neu) {
    const uid=owner();
    if(regionOwner!==uid)resetRegions(uid);
    const ttl=requested&&requested.until>Date.now()?30000:600000;
    if (!neu && regionen && Date.now() - regionenAm < ttl) return regionen;
    if (!neu && pendingRegions && performance.now()-pendingRegions.at<10000) return pendingRegions.promise;
    const job=pendingRegions={at:performance.now()};
    job.promise=Promise.resolve().then(()=>uid===owner()?P696Tracker.rpc('p696_karten', {}):[]).then(rows=>{
      if(uid!==owner())return [];
      if(pendingRegions===job&&Array.isArray(rows)){
        regionen=rows;regionenAm=Date.now();
        const pending=rows.find(r=>r.meine&&['offen','laeuft'].includes(r.stand)&&r.bbox?.length===4);
        if(!requested&&pending)requested={id:pending.id,lat:(pending.bbox[1]+pending.bbox[3])/2,lon:(pending.bbox[0]+pending.bbox[2])/2,until:Date.now()+900000};
        const match=requested&&rows.find(r=>r.id===requested.id);
        if(match?.stand==='fertig'||match?.stand==='fehler')requested=null;
      }
      return regionen||[];
    }).catch(()=>uid===owner()?regionen||[]:[]).finally(()=>{if(pendingRegions===job)pendingRegions=null});
    return job.promise;
  }
  function status(lat,lon){
    if(regionOwner!==owner())return null;
    const here=r=>r.bbox&&lon>=r.bbox[0]&&lon<=r.bbox[2]&&lat>=r.bbox[1]&&lat<=r.bbox[3];
    if(regionen?.some(r=>here(r)&&r.stand==='fertig'))return 'fertig';
    if(requested&&requested.until>Date.now()&&Math.abs(requested.lat-lat)<.13&&Math.abs(requested.lon-lon)<.14)return 'offen';
    return regionen?.find(r=>r.meine&&here(r)&&r.stand==='fehler')?'fehler':null;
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
    const uid=owner(),ticket=host.__rcMapTicket={};
    const r = await region(ref[0], ref[1]);
    if(owner()!==uid)return false;
    if (ticket!==host.__rcMapTicket||!host.isConnected) return true;
    if (!r) return false;
    if (!window.WebGLRenderingContext) return false;
    await bibliothek();
    if (uid!==owner()||!host.isConnected) return false;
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
      // Hierarchie für kleine Laufkarten. Schmale Wege bleiben auch im Wald erkennbar.
      const zoom=(...stops)=>['interpolate',['linear'],['zoom'],...stops];
      const green=s.layers.findIndex(layer=>layer.id==='landuse_urban_green');
      if(green>=0)s.layers.splice(green+1,0,{
        id:'lauf-sportflaechen',type:'fill',source:'laufkarte','source-layer':'landuse',
        minzoom:13,filter:['in','kind','pitch','sports_centre','stadium','recreation_ground'],
        paint:{'fill-color':'#285041','fill-opacity':.72,'fill-outline-color':'#477562'}
      });
      for(const layer of s.layers){
        const {id,paint,layout}=layer;
        if(id==='roads_labels_minor'||id==='roads_labels_major'){
          const minor=id==='roads_labels_minor';
          if(minor)layer.minzoom=14;
          Object.assign(layout,{
            'text-font':['Barlow-SemiBold'],'text-padding':4,'symbol-spacing':minor?240:320,
            'text-size':minor?zoom(14,11,16,13,18,15):zoom(11,11,15,14,18,16),
            'text-max-angle':32,'text-keep-upright':true
          });
          Object.assign(paint,{'text-color':minor?'#d9e7df':'#f6fbf7',
            'text-halo-color':'#101b1d','text-halo-width':1.7,'text-halo-blur':.4});
        }else if(id==='buildings'){
          Object.assign(paint,{'fill-color':'#394845','fill-outline-color':'#51605c',
            'fill-opacity':zoom(13,0,15,.55,17,.88)});
        }else if(id==='roads_other'||id==='roads_bridges_other'){
          paint['line-color']='#82998a';
          paint['line-width']=zoom(12,.5,15,1.45,18,3.8,20,9);
          paint['line-opacity']=zoom(12,.52,15,.89);
          paint['line-dasharray']=[3,1.8];
        }else if(id==='roads_minor'){
          paint['line-color']=zoom(11,'#546a63',16,'#566664');
        }else if(id==='water_stream'||id==='water_river'){
          paint['line-color']='#397699';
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
      k = host.__laufkarte = {map,region:r.id,bereit:new Promise(ok=>{map.once('load',ok);map.once('remove',ok)}),mode:o.ganz?'all':'here'};
      // Beim Schließen der Laufansicht auch den WebGL-Kontext und Kartenlistener lösen.
      if(typeof MutationObserver==='function'){
        const lifecycle=new MutationObserver(()=>{
          if(!host.isConnected||!host.contains(map.getContainer()))map.remove();
        });
        for(let parent=host;parent;parent=parent.parentNode)lifecycle.observe(parent,{childList:true});
        map.once('remove',()=>{
          lifecycle.disconnect();
          if(host.__laufkarte===k)delete host.__laufkarte;
        });
      }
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
  async function anfragen(lat,lon){
    const uid=owner();
    const r=await P696Tracker.rpc('p696_karte_anfragen',{lat,lon});
    if(uid!==owner())return null;
    resetRegions(uid);
    if(r?.id&&r.stand!=='fertig')requested={id:r.id,lat,lon,until:Date.now()+900000};
    return r;
  }
  return { zeigen, region, liste, anfragen, status, bibliothek };
})();
window.P696Laufkarte = P696Laufkarte;

const P696Gemeinsam=(()=>{
  const daten=new WeakMap(), T=P696Tracker;
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reactions={'👍':'Daumen hoch','💦':'Spritzer','🥵':'Heiß','🚀':'Rakete','🥳':'Party','🔝':'Top','🔥':'Feuer','💪':'Stark','❤️':'Herz'};
  // The text remains available to screen readers and offline clients without the sprite.
  const artIcons=['👏','😂','🔥','💪','🥵','🥳','❤️','🚀','💦','👍','🔝'];
  const reactionArt=icon=>artIcons.includes(icon)?'<i class="rc-face" data-face="'+icon+'">'+icon+'</i>':esc(icon);
  if(typeof Image!=='undefined'&&typeof document!=='undefined'&&document.documentElement){
    const sheet=new Image();
    sheet.onload=()=>{if(sheet.naturalWidth===1056&&sheet.naturalHeight===96)document.documentElement.classList.add('rc-art-ready')};
    sheet.fetchPriority='low';sheet.src='project696/media/696-reactions.webp';
  }
  const choices=new WeakMap();
  function takeReaction(b){
    const value=choices.get(b);choices.delete(b);return value;
