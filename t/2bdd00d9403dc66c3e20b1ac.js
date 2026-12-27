  const weekAct=(c,aktion,p={})=>rpc('p696_wochenitems',{c,aktion,p});
  const manage=(art,p={})=>rpc('p696_verwalten',{c:d.id,art,p});
  const healthKey=(uid,c)=>'sv696/uhr/'+uid+'/'+c;
  let autoWork=null;
  function autoOption(uid,c,membership=d?.id===c?d.mitglied_seit:null){
    try{
      const saved=JSON.parse(localStorage.getItem(healthKey(uid,c)));
      return membership&&saved?.mitglied_seit===membership?saved:null;
    }catch(e){return null;}
  }
  async function accountWorkouts(plugin,options){
    const upgrade='Aktualisiere die Vereins-App, um Trainings sicher mit deinem Konto zu verbinden.';
    if(typeof plugin.accountWorkouts!=='function')throw new Error(upgrade);
    const check=async()=>{
      const {account,challenge,from,to}=options;
      if(!account||account!==me()||!challenge||!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from>=to||
         await rpc('p696_uhrenzugriff',{p_konto:account,p_challenge:challenge,p_von:from,p_bis:to},account)!==true||account!==me())
        throw new Error('Der Uhrenimport braucht eine aktive Teilnahme als Erwachsener.');
    };
    try{
      await check();
      const result=await plugin.accountWorkouts(options);
      await check();
      return result;
    }
    catch(e){
      if(e?.code==='UNIMPLEMENTED'||/not implemented/i.test(e?.message||''))throw new Error(upgrade);
      if(/Uhrenimport braucht Android 14/.test(e?.message||''))throw new Error('Für den Uhrenabgleich brauchst du Android 14 oder neuer. Du kannst deinen Lauf mit Handy-GPS aufzeichnen.');
      throw e;
    }
  }
  // Wait for the phone receipt before comparing the same session from Health.
  // Never mark the backup as seen while a GPS upload is still pending.
  function pendingGps(row,local){
    const from=Date.parse(row.beginn),to=Date.parse(row.ende);
    if(row.indoor||!(to>from))return false;
    return local.some(x=>{
      if(x.abgelehnt||x.data?.quelle!=='gps'||!['recording','paused','queued'].includes(x.phase))return false;
      const start=Date.parse(x.data.beginn);
      if(!(start<to))return false;
      // Eine fortgesetzte Aufnahme kann noch das Ende der letzten Pause enthalten.
      // Bei pausierten Läufen ohne Ende nur tatsächlich gemessene Zeit berücksichtigen.
      const lastPoint=x.data.punkte?.at(-1)?.[0]*1000;
      const stop=x.phase==='recording'?Math.min(Date.now(),x.until||Infinity):
        Math.max(Date.parse(x.data.ende)||0,Number.isFinite(lastPoint)?lastPoint:0);
      return stop>start&&stop>from;
    });
  }
  // Free Run und Challenge nutzen verschiedene IDs. Nur Zeitfenster des eigenen
  // Kontos auf diesem Gerät vergleichen, keine Routen oder Vitalwerte übertragen.
  async function watchContext(uid,challenge){
    const rows=await E.list(uid);
    if(uid!==me())throw new Error('Das Konto hat gewechselt.');
    const local=rows.filter(x=>x.c===challenge||x.c==='free-run');
    let history;
    try{
      history=JSON.parse(localStorage.getItem('sv696/free/v1/'+uid)??'[]');
      if(!Array.isArray(history))throw Error();
    }catch{
      local.freeUnreadable=true;
      return local;
    }
    for(const run of history.slice(0,100)){
      if(!run||run.manual||!(run.m>0)||!Number.isFinite(run.at)||!Number.isFinite(run.s)||run.s<=0||run.s>86400)continue;
      // Ältere Einträge speichern nur ganze Sekunden.
      const end=run.at+run.s*1000;
      const stopMs=Number.isFinite(run.stopMs)&&run.stopMs>=end&&run.stopMs<end+1000?run.stopMs:end;
      local.push({c:'free-run',startMs:run.at,stopMs});
    }
    return local;
  }
  function freeOverlap(row,local){
    const start=Date.parse(row.beginn),stop=Date.parse(row.ende);
    return !row.indoor&&stop>start&&local.some(x=>x.c==='free-run'&&
      (x.startMs!==undefined?x.startMs<stop&&x.stopMs>start:pendingGps(row,[x])));
  }
  // Zwei Quellen können dieselbe Trainingseinheit mit verschiedenen IDs liefern.
  function sameWorkout(a,b){
    const from=Date.parse(a.beginn),to=Date.parse(a.ende);
    const start=Date.parse(b.beginn),end=Date.parse(b.ende);
    const overlap=Math.min(to,end)-Math.max(from,start);
    return overlap>0&&Math.abs(from-start)<=60000&&Math.abs(to-end)<=120000&&
      overlap>=.9*Math.max(to-from,end-start);
  }
  function otherRecording(row,rows){
    return rows.some(x=>(x.quelle!==row.quelle||x.extern!==row.extern)&&sameWorkout(row,x));
  }
  function knownWorkout(row,history){
    return (history||[]).some(x=>['healthkit','healthconnect'].includes(x.quelle)&&
      ['verified','pending'].includes(x.status)&&x.zeit>0&&sameWorkout(row,{beginn:x.am,ende:new Date(Date.parse(x.am)+x.zeit*1000)}));
  }
  function pendingWatch(row,local){
    if(!row.indoor&&local.freeUnreadable)return 'Free Run nicht lesbar. Outdoor-Import zum Schutz vor Doppelwertung angehalten.';
    if(freeOverlap(row,local))return 'Überschneidung mit Free Run · keine Challenge-Wertung';
    if(pendingGps(row,local))return local.some(x=>x.phase!=='queued'&&pendingGps(row,[x]))
      ?'Handy-Lauf noch offen. Nach dem Abschluss erneut vergleichen.':'Handy-GPS wartet auf Übertragung';
    if(row.extern&&local.some(x=>x.phase==='queued'&&!x.abgelehnt&&x.data.quelle===row.quelle&&x.data.extern===row.extern))return 'Bereits zur Übertragung vorgemerkt';
    if(local.some(x=>x.phase==='queued'&&!x.abgelehnt&&['healthkit','healthconnect'].includes(x.data?.quelle)&&sameWorkout(row,x.data)))return 'Für diesen Zeitraum ist bereits ein Lauf vorgemerkt';
    return '';
  }
  async function syncWatch(snapshot){
    const plugin=T.bridge('Project696Health'),uid=me(),c=snapshot?.id;
    const membership=snapshot?.mitglied_seit,cfg=autoOption(uid,c,membership);
    if(snapshot?.jugendschutz||autoWork||!plugin||!navigator.onLine||!uid||!c||!snapshot.teilnahme||!snapshot.darf||!cfg?.since)return;
    const from=Math.floor(Math.max(cfg.since,Date.parse(snapshot.start),Date.parse(membership))/1000);
    const to=Math.floor(Math.min(Date.now(),Date.parse(snapshot.ende))/1000);
    if(!(from<to)||Date.now()-(cfg.checked||0)<60000)return;
    const seen=new Set(Array.isArray(cfg.seen)?cfg.seen:[]);
    const permitted=()=>{
      if(uid!==me()||(d?.id===c&&(d.jugendschutz||!d.teilnahme||!d.darf||d.mitglied_seit!==membership)))return false;
      const latest=autoOption(uid,c,membership);
      if(latest?.since!==cfg.since)return false;
      // Während nativer Abfrage, GPS-Abgleich und Upload kann ein zweites Fenster importieren.
      if(Array.isArray(latest.seen))for(const id of latest.seen)seen.add(id);
      return true;
    };
    const transfer=async()=>{
      if(!permitted())return 0;
      const data=await accountWorkouts(plugin,{from,to,interactive:false,account:uid,challenge:c});
      if(!permitted())return 0;
      let local=null;
      let count=0,review=false;
      for(const row of data.runs||[]){
        const id=row.quelle+'/'+row.extern;
        if(!row.extern||seen.has(id))continue;
        if(knownWorkout(row,snapshot.meine)||(d?.id===c&&knownWorkout(row,d.meine)))continue;
        if(!local){
          local=await watchContext(uid,c);
          if(!permitted())return count;
          if(seen.has(id))continue;
        }
        if((!row.indoor&&local.freeUnreadable)||freeOverlap(row,local)||pendingGps(row,local))continue;
        if(pendingWatch(row,local))continue;
        if(laufAbgleich(row,snapshot.meine)||(d?.id===c&&laufAbgleich(row,d.meine))){seen.add(id);continue;}
        if(otherRecording(row,data.runs)){review=true;continue;}
        await T.enqueue(c,row,uid);
        local=null;count++;seen.add(id);
      }
      if(permitted())localStorage.setItem(healthKey(uid,c),JSON.stringify({mitglied_seit:membership,since:cfg.since,checked:Date.now(),seen:[...seen],review}));
      return count;
    };
    // Kein zweiter Abruf und kein Warten beim Öffnen in einem weiteren Tab.
    autoWork=(navigator.locks?.request
      ?navigator.locks.request(healthKey(uid,c),{ifAvailable:true},lock=>lock?transfer():0)
      :transfer()).finally(()=>{autoWork=null;});
    return autoWork;
  }
  async function health(){
    if(!d?.teilnahme||!d.darf||d.jugendschutz||!me()||!dlg.open)return;
    const uid=me(),challenge=d.id,membership=d.mitglied_seit;const plugin=T.bridge('Project696Health');if(!plugin)throw new Error('Direkter Import ist auf diesem Gerät nicht verfügbar.');
    const from=Math.floor(Math.max(Date.parse(d.start),Date.parse(membership||d.start),Date.parse(locker?.option?.seit||d.start))/1000);
    const to=Math.floor(Math.min(Date.now(),Date.parse(d.ende))/1000);
    if(!Number.isFinite(from)||!Number.isFinite(to)||from>to)throw new Error('Im Teilnahmezeitraum liegen noch keine Trainings.');
    const data=await accountWorkouts(plugin,{from:Math.min(from,to-1),to,interactive:true,account:uid,challenge});
    if(uid!==me()||d?.id!==challenge||d.mitglied_seit!==membership||!dlg.open)return;
    const ids=new Set();
    const runs=from<to?(data.runs||[]).filter(r=>{
      if(!r.extern)return true;
      const key=r.quelle+'/'+r.extern;
      if(ids.has(key))return false;
      ids.add(key);return true;
    }):[];
    const current=()=>uid===me()&&d?.id===challenge&&d.mitglied_seit===membership&&dlg.open&&d.teilnahme&&d.darf&&!d.jugendschutz;
    const queuedRuns=()=>watchContext(uid,challenge);
    const local=await queuedRuns();
    if(!current())return;
    const matches=runs.map(r=>laufAbgleich(r,d.meine));
    const waiting=runs.map(r=>pendingWatch(r,local)||(knownWorkout(r,d.meine)?'Lauf bereits erfasst':''));
    const entries=runs.map((r,i)=>{
      const m=matches[i],label=date(r.beginn)+' · '+km(r.meter)+' km · '+clock(r.sekunden)+' · '+(r.indoor?'Indoor':'Outdoor');
      if(!m&&waiting[i])return '<p>'+esc(label)+'<br>'+esc(waiting[i])+'</p>';
      if(!m){
        const source=r.quelle==='healthkit'?'Apple Health':r.quelle==='healthconnect'?'Health Connect':'Tracker';
        return check('training'+i,source+' · '+label+(otherRecording(r,runs)?' · Nur eine Aufnahme auswählen':''),false);
      }
      const vergleich='Handy-GPS · '+km(m.gps)+' km';
      return '<p>'+esc(label)+'<br>'+esc(vergleich)+(m.gleich?' · bereits gewertet':' · Strecke weicht ab. Bitte mit der Spielleitung klären.')+'</p>';
    }).join('');
    const initialOption=autoOption(uid,challenge),enabled=!!initialOption,enabledSince=initialOption?.since;
    sheet('Läufe vergleichen','<p>'+(runs.length?'Ausgewählte Trainings werden zur Vereinsprüfung übertragen.':'Für deinen Teilnahmezeitraum wurden noch keine Lauftrainings gefunden. Prüfe die Trainingsfreigabe. '+uhrQuellen())+'</p>'+entries+
      check('automatisch','Neue Lauftrainings auf diesem Gerät beim nächsten Online-Aufruf automatisch übernehmen',enabled),async selected=>{
      const chosen=runs.filter((r,i)=>!matches[i]&&!waiting[i]&&selected['training'+i]);
      if(chosen.some(r=>otherRecording(r,chosen)))throw new Error('Zwei Aufnahmen desselben Laufs. Wähle nur eine aus.');
      const latest=await queuedRuns();
      if(!current())throw new Error('Bitte öffne den Uhrenimport erneut.');
      const latestOption=autoOption(uid,challenge);
      if(!!latestOption!==enabled||latestOption?.since!==enabledSince)
        throw new Error('Der automatische Import wurde geändert. Öffne den Vergleich erneut.');
      if(chosen.some(r=>pendingWatch(r,latest)||knownWorkout(r,d.meine)||laufAbgleich(r,d.meine)))throw new Error('Ein Lauf ist inzwischen erfasst. Öffne den Vergleich erneut.');

      if(!chosen.length&&!selected.automatisch&&!enabled&&matches.length&&matches.every((m,i)=>m||waiting[i])){msg('Keine weiteren Läufe importiert.');return;}
      if(!chosen.length&&!selected.automatisch&&!enabled)throw new Error('Wähle ein Training oder den automatischen Import aus.');
      if(me()!==uid||d?.mitglied_seit!==membership)throw new Error('Deine Teilnahme hat sich geändert. Bitte öffne den Uhrenimport erneut.');
      if(selected.automatisch&&!enabled)localStorage.setItem(healthKey(uid,challenge),JSON.stringify({mitglied_seit:membership,since:Date.now(),seen:[]}));
      if(!selected.automatisch&&enabled)localStorage.removeItem(healthKey(uid,challenge));
      let localId;
      for(const [index,r] of chosen.entries()){
        if(index){
          const updated=await queuedRuns();
          if(!current())throw new Error('Teilnahme geändert. Öffne den Uhrenimport erneut.');
          if(pendingWatch(r,updated)||knownWorkout(r,d.meine)||laufAbgleich(r,d.meine))throw new Error('Ein weiterer Lauf ist inzwischen erfasst. Öffne den Vergleich erneut.');
        }
        localId=await T.enqueue(challenge,r,uid);
      }
      if(!current())return;
      if(chosen.length&&selected.automatisch){
        const config=autoOption(uid,challenge,membership);
        if(config&&(!enabled||config.since===enabledSince)){
          // Auch die alternative Aufnahme überspringen, bis die Serverliste aktualisiert ist.
          const seen=new Set(Array.isArray(config.seen)?config.seen:[]);
          for(const row of runs){
            if(row.extern&&chosen.some(x=>x===row||sameWorkout(x,row)))seen.add(row.quelle+'/'+row.extern);
          }
          const review=runs.some((row,i)=>!matches[i]&&!waiting[i]&&!seen.has(row.quelle+'/'+row.extern)&&otherRecording(row,runs));
          localStorage.setItem(healthKey(uid,challenge),JSON.stringify({...config,seen:[...seen],review}));
        }
      }
      if(chosen.length===1)lastReceipt={owner:uid,c:challenge,id:localId,source:chosen[0].quelle,start:chosen[0].beginn};
      msg(chosen.length?chosen.length+' Training'+(chosen.length===1?'':'s')+' übernommen.':selected.automatisch?'Automatischer Uhrenimport eingeschaltet.':'Automatischer Uhrenimport ausgeschaltet.');
    },'Auswahl übernehmen');
  }
  // Alte iOS-Hüllen öffnen selbst bei reiner Bildauswahl das Kameramenü.
  // Nur im nativen Run Club abfangen. Kein automatischer Zugriff auf die Zwischenablage.
  let kameraSicher=false;
  try {
    const cap=window.Capacitor;
    if(cap?.getPlatform?.()==='ios' && cap.isNativePlatform?.()!==false){
      Promise.resolve(cap.Plugins?.App?.getInfo?.()).then(info=>{
        kameraSicher=Number(info?.build)>=357;
        if(kameraSicher)document.querySelectorAll('.p696 [data-nurgalerie],.p696-sheet [data-nurgalerie]').forEach(el=>el.remove());
      }).catch(()=>{});
    }
  } catch {}
  function schutzFoto(e){
    const feld=e.target;
    if(kameraSicher||!nurGalerie()||feld?.type!=='file'||!feld.closest('.p696,.p696-sheet,.p696-laufpost')||
        !/image\/|\.(jpg|jpeg|png|webp|heic)/i.test(feld.accept))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(document.querySelector('dialog.p696-einfuegen[open]'))return;
    const ursprung=feld.closest('dialog'),konto=me();
    const box=document.createElement('dialog');
    box.className='p696-einfuegen';
    box.setAttribute('aria-label','Foto einfügen');
    box.innerHTML='<h2>Foto einfügen</h2><p>Öffne dein Bild in Fotos. Tippe auf Teilen und dann auf „Foto kopieren“.</p><p>Komm zurück und halte das Feld gedrückt. Wähle „Einfügen“.</p><div role="textbox" aria-label="Foto hier einfügen" contenteditable="true" spellcheck="false"></div><p role="status"></p><button type="button">Abbrechen</button>';
    const ziel=box.querySelector('[contenteditable]'),status=box.querySelector('[role=status]');
    box.querySelector('button').onclick=()=>box.close();
    box.onclose=()=>box.remove();
    ziel.onbeforeinput=ev=>ev.preventDefault();
    ziel.ondrop=ev=>ev.preventDefault();
    ziel.onpaste=ev=>{
      ev.preventDefault();
      if(!feld.isConnected||konto!==me()||(ursprung&&!ursprung.open)){box.close();return;}
      const bild=Array.from(ev.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));
      if(!bild){status.textContent='Kein Bild gefunden. Kopiere das Foto erneut.';return;}
      try{
        const transfer=new DataTransfer();
        transfer.items.add(bild);
        feld.files=transfer.files;
        if(!feld.files.length)throw Error();
      }catch{status.textContent='Bitte öffne den Run Club in Safari und wähle dort das Bild.';return;}
      box.close();
      feld.dispatchEvent(new Event('input',{bubbles:true}));
      feld.dispatchEvent(new Event('change',{bubbles:true}));
    };
    document.body.append(box);
    box.showModal();
  }
  if(typeof document!=='undefined') document.addEventListener?.('click',schutzFoto,true);

  const nurGalerie=()=>typeof P696Spiel!=='undefined'&&!!P696Spiel.nurGalerie?.();
  // Laufband ohne Bluetooth: Handeintrag mit Foto vom Display, zählt erst nach Bestätigung durch die Leitung.
  function handlauf(){
    const c=d.id,uid=me(),membership=d.mitglied_seit,opened=openGeneration;
    const validRun=()=>opened===openGeneration&&dlg.open&&uid===me()&&d?.id===c&&membership===d.mitglied_seit;
    if(!activePeriod(d))throw new Error('Das Laufband kannst du im laufenden Challenge-Zeitraum eintragen.');
    const pad=n=>String(n).padStart(2,'0'),t=new Date(Date.now()-45*60000);
    const vor=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())+'T'+pad(t.getHours())+':'+pad(t.getMinutes());
    sheet('Laufband ohne Bluetooth','<p>Trag ein, was das Laufband am Ende anzeigt, und fotografiere das Display mit Strecke und Zeit. Die Vereinsleitung schaut sich das Foto an, danach zählen die Kilometer.</p>'+
      field('Start','beginn',vor,'datetime-local','required')+field('Strecke in Kilometern','km','','number','min="0.2" max="42.2" step="0.01" inputmode="decimal" required')+
      field('Zeit in Minuten','min','','number','min="3" max="300" step="1" inputmode="numeric" required')+
      '<label>Foto vom Display aus deiner Galerie<input name="foto" type="file" accept="image/*" required></label><p>Mach das Foto vorher mit der Kamera.</p>'+(nurGalerie()&&!kameraSicher?'<p data-nurgalerie>'+P696Spiel.GALERIE_IPHONE+'</p>':''),async f=>{
      if(me()!==uid||d?.id!==c||d.mitglied_seit!==membership)throw new Error('Deine Teilnahme hat sich geändert.');
      const meter=Math.round(parseFloat(String(f.km).replace(',','.'))*1000),sekunden=Math.round(parseFloat(f.min)*60),start=Date.parse(f.beginn);
      if(!Number.isFinite(meter)||meter<200||meter>42200)throw new Error('Bitte eine Strecke zwischen 0,2 und 42,2 km eintragen.');
      if(!Number.isFinite(sekunden)||sekunden<180||sekunden>18000)throw new Error('Bitte die Zeit in Minuten eintragen (3 bis 300).');
      const tempo=sekunden/(meter/1000);
      if(tempo<170)throw new Error('So schnell läuft niemand auf dem Laufband. Bitte Strecke und Zeit prüfen.');
      if(tempo>1200)throw new Error('Das ist eher Gehen als Laufen. Bitte Strecke und Zeit prüfen.');
      if(!Number.isFinite(start))throw new Error('Bitte den Start angeben.');
      const ende=start+sekunden*1000;
      if(ende>Date.now()+60000)throw new Error('Das Training muss schon vorbei sein.');
      if(!activePeriod(d,start)||!activePeriod(d,ende))throw new Error('Das Training liegt außerhalb deiner Teilnahme.');
      const foto=await rewardPhoto(f.foto);
      if(!validRun())return;
      if(!foto)throw new Error('Bitte ein Foto vom Display machen.');
      const beginn=new Date(start).toISOString();
      const localId=await T.enqueue(c,{quelle:'manuell',sport:'treadmill',indoor:true,beginn,ende:new Date(ende).toISOString(),meter,sekunden,foto},uid);
      if(!validRun())return;
      lastReceipt={owner:uid,c,id:localId,source:'manuell',start:beginn};
      msg('Gespeichert. Den Stand siehst du im Laufverlauf.');
    },'Eintragen');
  }
  async function band(){
    const c=d.id,uid=me(),membership=d.mitglied_seit,opened=openGeneration;
    const validRun=()=>opened===openGeneration&&dlg.open&&uid===me()&&d?.id===c&&membership===d.mitglied_seit;
    if(!activePeriod(d))throw new Error('Das Laufband kannst du im laufenden Challenge-Zeitraum aufzeichnen.');
    let first=null,last=null,stopped=false,sub=null,status='';
    const trace=[],match=!!d.pack&&!d.jugendschutz;
    function display(){
      if(!sub?.open)return;
      if(last)sub.querySelector('.p696-band').textContent=km(last.m-first.m)+' km';
      if(status)sub.querySelector('[role=status]').textContent=status;
    }
    const close=await P696Devices.connect(m=>{
      if(stopped)return;
      if(last&&m.m<last.m){stopped=true;status='Der Zähler wurde zurückgesetzt. Du kannst die bisherige Strecke speichern.';display();return;}
      const v={m:m.m,t:Date.now()};
      if(last&&(v.m===last.m||v.t<=last.t))return;
      first??=v;last=v;
      if(match){
        trace.push([(v.t-first.t)/1000,v.m-first.m]);
        if(trace.length>=20000){stopped=true;status='Speichergrenze erreicht. Bitte speichere das Training.';}
      }
      display();
    },reason=>{stopped=true;status=(typeof reason==='string'?reason:'Verbindung beendet.')+' Die bisherige Strecke kann gespeichert werden.';display();});
    if(uid!==me()||c!==d?.id||membership!==d.mitglied_seit||!dlg.open||!activePeriod(d)){await close();return;}
    sub=sheet('Laufband verbunden','<p>Starte das Training am Laufband. Gemessen wird ab dem ersten Distanzwert.</p><strong class="p696-band">Warte auf Distanz …</strong>',async()=>{
      if(me()!==uid||!last||last.m<=first.m)throw new Error('Es liegt noch keine Trainingsdistanz vor.');
      const stand=navigator.onLine?await rpc('p696_stand',{c}):d;
      if(uid!==me()||stand?.id!==c||stand.mitglied_seit!==membership||!activePeriod(stand,first.t)||!activePeriod(stand,last.t)||!activePeriod(stand))throw new Error('Das Laufbandtraining liegt außerhalb deiner laufenden Teilnahme.');
      const beginn=new Date(first.t).toISOString();
      const localId=await T.enqueue(c,{quelle:'ftms',sport:'treadmill',indoor:true,beginn,ende:new Date(last.t).toISOString(),meter:last.m-first.m,sekunden:Math.max(1,Math.round((last.t-first.t)/1000)),pack:match,...(match?{bandspur:trace}:{})},uid);
      if(!validRun())return;
      lastReceipt={owner:uid,c,id:localId,source:'ftms',start:beginn};
    },'Training beenden und speichern');
    display();
    const confirmLoss=()=>{
      if(!last||last.m===first.m){sub.close();return;}
      if(sub.querySelector('[data-band-discard]'))return;
      const btn=document.createElement('button');btn.type='button';btn.className='p696-btn';btn.dataset.bandDiscard='1';btn.textContent='Trainingsdistanz verwerfen';
      sub.querySelector('[role=status]').textContent='Beim Schließen geht die noch nicht gespeicherte Strecke verloren.';
      (sub.querySelector('.p696-actions')||sub.querySelector('.p696sp-blattfuss')).append(btn);btn.onclick=()=>sub.close();
    };
    sub.querySelector('[data-zu]').onclick=confirmLoss;
    sub.addEventListener('cancel',e=>{e.preventDefault();confirmLoss();});
    sub.addEventListener('close',()=>{void Promise.resolve(close()).catch(()=>{});},{once:true});
  }
  function cachedStand(uid,id){
    try{
      const latest=JSON.parse(localStorage.getItem(localStand(uid)));
      if(!id||latest?.id===id)return latest;
      return JSON.parse(localStorage.getItem(localStand(uid)+'/'+id));
    }catch(e){return null;}
  }
  function forgetStand(uid,id){
    if(typeof P696Spiel!=='undefined')void P696Spiel.fotosVergessen?.(uid,id);  // Spielerfotos (520) liegen in einem eigenen Gerätespeicher
    try{
      const base=localStand(uid);
      if(id){localStorage.removeItem(base+'/'+id);localStorage.removeItem(setupKey(uid,id));}
      else for(const key of Object.keys(localStorage))if(key.startsWith(base+'/'))localStorage.removeItem(key);
      if(!id||cachedStand(uid)?.id===id)localStorage.removeItem(base);
    }catch(e){}
  }
  function rememberStand(uid){
    try{
      const snapshot=JSON.stringify({id:d.id,name:d.name,start:d.start,ende:d.ende,ziel:d.ziel,pack:d.pack,jugendschutz:d.jugendschutz,teilnahme:true,darf:true,mitglied_seit:d.mitglied_seit,spurfarbe:trailColor(),spielrunde:d.spiel===true});
      localStorage.setItem(localStand(uid),snapshot);localStorage.setItem(localStand(uid)+'/'+d.id,snapshot);
    }catch(e){}
  }
  function localChallenges(uid){
    const ids=new Set(),base=localStand(uid)+'/',watch=healthKey(uid,'');
    try{
      for(const key of Object.keys(localStorage)){
        if(key.startsWith(base))ids.add(key.slice(base.length));
        if(key.startsWith(watch))ids.add(key.slice(watch.length));
      }
      const cached=cachedStand(uid);if(cached?.id)ids.add(cached.id);
    }catch(e){}
    if(T.state().run?.owner===uid&&!T.state().run.free)ids.add(T.state().run.c);
    return ids;
  }
  async function reconcileStand(uid,id,stand){
    if(!id||uid!==me())return;
    const member=T.participation(id,stand);
    const saved=cachedStand(uid,id);
    if(!member||saved&&saved.mitglied_seit!==member)forgetStand(uid,id);
    if(!member||!autoOption(uid,id,member)){
      try{localStorage.removeItem(healthKey(uid,id));}catch(e){}
    }
    if(dlg?.open&&d?.id===id&&viewOwner===uid&&d.teilnahme&&(!member||d.mitglied_seit!==member)){
      for(const sub of dlg.querySelectorAll('dialog[open]'))sub.close();
      fixMessage='';lastReceipt=null;
      if(typeof P696Live!=='undefined')P696Live.bind(dlg,{id,pack:false});
    }
    await T.reconcile(uid,id,member||null);
  }
  async function reconcileLookup(uid,requested,next,current,apply){
    const id=requested||next?.id;
    if(id&&current())await apply(id,next);
    if(requested||!current())return;
    const previous=localChallenges(uid);
    for(const row of await E.list(uid))previous.add(row.c);
    previous.delete(id);previous.delete('free-run');
    await Promise.all([...previous].map(async other=>{
      if(!current())return;
      const state=await rpc('p696_stand',{c:other});
      if(current())await apply(other,state);
    }));
  }
  async function reloadQueue(uid,c){
    const rows=await E.list(uid);
    return rows.filter(x=>x.c===c&&['queued','conflict'].includes(x.phase));
  }
  // Ladebildschirm der Spielrunde (R1, Punkt 5): groß, mit Fortschritt aus den fertigen Abrufen. Der Balken läuft nie zurück.
  let ladeZahl=0;
  const LADE_FEST=12;  // Runde, Abgleich und die zehn Abrufe der Laufannahme, dazu kommen P696Spiel.SCHRITTE
  function ladeBild(fertig){
    ladeZahl=fertig||0;
    dlg.classList.add('p696spiel');
    dlg.innerHTML='<div class="p696sp-laden" data-laden><button type="button" class="p696sp-zu" aria-label="Schließen">×</button><div class="p696sp-ladeinhalt"><p class="p696sp-ladezahl" aria-hidden="true">696</p><h1>Run Club</h1>'+
      '<div class="p696sp-ladebalken" role="progressbar" aria-label="Die Runde lädt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>'+
      '<p class="p696sp-ladetext"><span role="status">Die Runde wird geöffnet</span><b data-prozent>0 %</b></p></div></div>';
    dlg.querySelector('button').onclick=()=>dlg.close();
    ladeZeigen();
  }
  let ladeUhr=0;
  function ladeZeigen(){
    const host=dlg?.querySelector('[data-laden]');if(!host||host.classList.contains('fehler'))return;
    // Viele Abrufe werden gleichzeitig fertig: Die Zahl holt in kleinen Schritten auf, statt zu springen
    const zahl=ladeZahl,soll=Math.min(100,Math.round(ladeZahl*100/(LADE_FEST+(P696Spiel.SCHRITTE||0)))),p=Math.min(soll,Number(host.dataset.stand||0)+12);
    host.dataset.stand=p;clearTimeout(ladeUhr);ladeUhr=setTimeout(()=>{ladeUhr=0;if(p<soll||ladeZahl!==zahl)ladeZeigen();},50);
    host.querySelector('.p696sp-ladebalken span').style.width=p+'%';host.querySelector('[role=progressbar]').setAttribute('aria-valuenow',String(p));
    host.querySelector('[data-prozent]').textContent=p+' %';
    const text=p<25?'Die Runde wird geöffnet':p<60?'Gold, Packs und Squad kommen':'Tabelle und Verlauf kommen',st=host.querySelector('[role=status]');
    if(st.textContent!==text)st.textContent=text;
  }
  const ladeSchritt=()=>{ladeZahl++;if(!ladeUhr)ladeZeigen();};
  const zaehl=x=>Promise.resolve(x).finally(ladeSchritt);
  const NEBEN_WARTEN=6000;
  async function refresh(id=d?.id){
    const seq=++tabGeneration,uid=me(),isCurrent=()=>seq===tabGeneration&&me()===uid&&dlg?.open;
    if(!navigator.onLine&&d?.teilnahme&&d.darf&&d.id===id){queue=await reloadQueue(uid,id);if(isCurrent()){offline=true;laedt=false;tab='lauf';render();live();}return;}
    const next=await zaehl(rpc('p696_stand',{c:id||null}));
    if(!isCurrent())return;
    const spielt=!!next?.spiel&&typeof P696Spiel!=='undefined';
    // Beim ersten Öffnen auf diesem Gerät steht erst jetzt fest, dass es eine Spielrunde ist
    if(spielt&&!d&&dlg.querySelector('[data-laden-alt]'))ladeBild(1);
    await zaehl(reconcileLookup(uid,id,next,isCurrent,(c,s)=>reconcileStand(uid,c,s)));
    if(!isCurrent())return;
    if(!next?.id){d=null;dlg.close();return;}
    const member=next.teilnahme&&next.darf;
    // In Spielrunden sind das Nebensachen: Scheitert eine oder hängt sie, öffnet die Runde trotzdem (24.12.2026)
    const neben=p=>spielt&&p?Promise.race([Promise.resolve(p).catch(()=>null),new Promise(fertig=>setTimeout(()=>fertig(null),NEBEN_WARTEN))]):p;
    const [nextLocker,nextAdmin,nextQueue,nextPhotos,nextScores,nextRules,nextSeason,adminSeason,nextWeek,teamStand]=await Promise.all([
      neben(member?rpc('p696_locker',{c:next.id,aktion:'stand',p:{}}):null),
      tab==='admin'&&next.admin?rpc('p696_verwalten',{c:next.id,art:'liste',p:{}}):null,
      reloadQueue(uid,next.id),neben(member?rpc('p696_fotos',{c:next.id}):null),member&&!next.jugendschutz&&!spielt?rpc('p696_wertungen',{c:next.id}):{},  // Wertungen und Wochenitems mit XP gibt es in Spielrunden nicht
      tab==='admin'&&next.admin&&!spielt?rpc('p696_locker',{c:next.id,aktion:'itemregeln',p:{}}):null,
      neben(member||next.admin?rpc('p696_abschluss',{c:next.id,aktion:'stand',p:{}}):null),
      tab==='admin'&&next.admin?rpc('p696_abschluss',{c:next.id,aktion:'verwaltung',p:{}}):{},
      member&&!spielt?weekAct(next.id,'stand'):null,
      neben(next.darf||next.admin?rpc('p696_teamstand',{c:next.id}).catch(()=>null):null)
    ].map(zaehl));
    if(!isCurrent())return;
    const club=()=>(member||tab==='admin'&&next.admin)&&typeof P696Club!=='undefined'?P696Club.refresh(next):null;
    // Alte Teilnehmerfotos vor dem separaten, rein flüchtigen Leitungsabruf verwerfen.
    if(!member)forgetStand(uid,next.id);
    // In Spielrunden laden die drei Teile gleichzeitig, sonst wie bisher nacheinander
    if(spielt)await Promise.all([neben(club()),P696Spiel.refresh(next,ladeSchritt)]);
    else{await club();if(!isCurrent())return;await gemeinsamLaden(next).catch(()=>{});}
    if(!isCurrent())return;
    const gleich=d?.id===next.id,alteSeason=gleich?season||{}:{},alterStand=spielt&&gleich?d.stand:null;
    if(d?.id!==next.id)fixMessage='';
    laedt=false;
    d=next;d.stand=teamStand||alterStand;farbe(dlg,d.stand);teamTicker();week=nextWeek;locker=nextLocker;admin=nextAdmin;season=nextSeason||alteSeason;if(admin){admin.itemregeln=nextRules;admin.stufen=adminSeason?.belohnungen||[];}queue=nextQueue;photos=nextPhotos||{};scores=nextScores||{};offline=false;
    if(member)rememberStand(uid);
    render();live();
  }
  let pulseNavigation=null;
  async function click(e){
    const btn=e.target.closest('[data-go]');if(!btn)return;if(btn.dataset.go==='zu'){dlg.close();return;}
    if(viewOwner!==me()){dlg.close();return;}
    if(busy){
      if(pulseNavigation&&/^tab\/[a-z]+$/.test(btn.dataset.go)&&dlg.contains(btn))pulseNavigation.target=btn.dataset.go;
      return;
    }
    // Wege aus einem Blatt (Sportuhr, Laufband) schließen es zuerst
    btn.closest('dialog.p696-sheet[data-wege]')?.close();
    const runOwner=me(),runRound=d?.id,runEpoch=openGeneration,runMember=d?.mitglied_seit;
    const runCurrent=()=>dlg.open&&runEpoch===openGeneration&&runOwner===me()&&runRound===d?.id&&runMember===d?.mitglied_seit;
    const [cmd,id,extra]=btn.dataset.go.split('/');const f=form();busy=true;btn.disabled=true;
    // Sichtbar, dass der Tipp angekommen ist (Lukas, 23.12.2026: Knöpfe zweimal gedrückt, weil nichts passierte)
    btn.setAttribute('aria-busy','true');
    const pending=cmd==='pulsewahl'?{owner:viewOwner,round:d.id,generation:openGeneration}:null;
    pulseNavigation=pending;
    if(cmd==='start'){const g=dlg.querySelector('#p696gps');if(g)g.textContent='Standort wird gesucht …';}
    try{
      if(cmd==='zu'){dlg.close();return;}
      if(cmd==='alterspruefung'&&d?.admin){
        tab='admin';await refresh();
        const title=dlg.querySelector('#p696altersfreigabe h3');
        if(title){title.scrollIntoView({block:'start'});title.focus({preventScroll:true});}
        else msg('Für diese Runde ist keine offene Altersprüfung hinterlegt.');
        return;
      }
      if(cmd==='spieleransicht'&&d?.admin){showFeed(d.id);return;}
      if(cmd==='tab'||cmd==='wochenziele'||cmd==='wochenfund'){
        if(cmd==='tab'&&id==='profil'&&tab!=='profil')profilVon=tab;
        tab=cmd==='tab'?id:'locker';notice='';render();live();dlg.querySelector('.p696-body').scrollTop=0;
        const thisDay=day(Date.now()),monday=new Date(thisDay+'T12:00Z');
        monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
        if(tab==='admin'||(!offline&&week?.woche&&week.woche!==monday.toISOString().slice(0,10)))await refresh();
        if(cmd==='tab'&&id==='pack'&&extra==='plan'){
          const plan=dlg.querySelector('.rc-plan');
          if(plan){plan.open=true;plan.scrollIntoView({block:'start'});plan.querySelector('summary').focus({preventScroll:true});return}
        }
        const destination=cmd==='wochenfund'?Array.from(dlg.querySelectorAll('[data-owned]')).find(el=>el.dataset.owned===id)||dlg.querySelector('#p696collection h3'):cmd==='wochenziele'?dlg.querySelector('#p696weeks h3'):null;
        if(destination){destination.scrollIntoView({block:'start'});destination.focus({preventScroll:true});}
        else dlg.querySelector('[aria-current=page]')?.focus({preventScroll:true});return;
      }
      if(cmd==='fokus'||cmd==='ausruesten'){
        const uid=me(),c=d.id,seq=openGeneration,item=(week?.items||[]).find(i=>i.key===id);
        if(cmd==='ausruesten'&&(!item||item.eingesetzt))return;
        const state=cmd==='fokus'?await weekAct(c,'fokus',{id:week.fokus===id?null:id}):await weekAct(c,'ausruesten',{key:id,aktiv:!item.aktiv});
        if(seq!==openGeneration||!dlg.open||me()!==uid||d?.id!==c)return;
        week=state;rememberStand(uid);render();
        Array.from(dlg.querySelectorAll('[data-go]')).find(el=>el.dataset.go===btn.dataset.go)?.focus({preventScroll:true});return;
      }
      if(cmd==='laufeintrag'){
        tab='profil';notice='';render();
        const row=Array.from(dlg.querySelectorAll('[data-run-id]')).find(el=>el.dataset.runId===id);
        if(row){row.open=true;row.scrollIntoView({block:'start'});row.querySelector('summary').focus({preventScroll:true});}return;
      }
      if(cmd==='lockerbereich'){
        const target=['collection','boxes','trophies'].includes(id)&&dlg.querySelector('#p696'+id+' h3');
        if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}return;
      }
      if(cmd==='monat'){
        month=moveMonth(month,id==='weiter'?1:-1);const old=dlg.querySelector('#p696calendar');old.outerHTML=calendar(verified());
        const nav=dlg.querySelector('[data-go="monat/'+id+'"]:not(:disabled)')||dlg.querySelector('#p696calendar button:not(:disabled)');nav?.focus();return;
      }
      if(cmd==='laufwechsel'){await open(T.state().run?.c);return;}
      if(cmd==='wechsel'){month='';tab='team';await refresh(f.challenge);return;}
      if(cmd==='beitritt'){if(d.jugendschutz)return;if(!f.consent)throw new Error('Bitte lies den Hinweis und bestätige deine Teilnahme.');
        try{await rpc('p696_beitreten',{c:d.id,fassung:'696-1',sichtbar:!d.jugendschutz&&!!f.teilen,wolfpack:!d.jugendschutz&&!!f.pack,bestaetigte_tage:d.tage});}
        catch(error){if(error.code==='P0696')await refresh(d.id);throw error;}tab='lauf';}
      if(cmd==='anleitung'){
        anleitungSetzen(!anleitungOffen());render();dlg.querySelector('[data-go="anleitung"]')?.focus({preventScroll:true});return;
      }
      if(cmd==='uhrhilfe'){
        const sub=sheet('Sportuhr einrichten','<p>'+uhrQuellen()+'</p><p>Öffne den Laufclub in einer Vereins-App mit Uhrenanbindung und tippe auf „Sportuhr verbinden“.</p>');
        const weg=typeof s114Offen==='function'?await s114Offen().catch(()=>''):'';
        if(sub.open&&['ios-store','android'].includes(weg)){
          const link=document.createElement('a');link.className='p696-btn';link.href=s114Link(weg);link.textContent=weg==='ios-store'?'Zum App Store':'Zur Android-Installation';link.target='_blank';link.rel='noopener';(sub.querySelector('.p696-actions')||sub.querySelector('.p696sp-blattfuss')).prepend(link);
        }
        return;
      }
      if(cmd==='gpsfreigabe'){
        if(!setupMoeglich())return;
        const uid=me(),c=d.id,seit=d.mitglied_seit,seq=openGeneration;
        const aktuell=()=>dlg.open&&seq===openGeneration&&me()===uid&&d?.id===c&&d.mitglied_seit===seit;
        const status=dlg.querySelector('#p696fix');
        if(status)status.textContent='Standort wird gesucht …';
        try{
          await T.position();
          if(!aktuell())return;
          gpsGeprueft=setupKey(uid,c);fixMessage=activePeriod(d)?'Standort gefunden. Du kannst jetzt loslaufen.':'Standort gefunden. Start ist am '+date(d.start)+'.';
        }catch(error){if(!aktuell())return;gpsGeprueft='';fixMessage=error.message;}
        render();dlg.querySelector('[data-go="gpsfreigabe"]')?.focus({preventScroll:true});return;
      }
      if(cmd==='start'&&spielRunde()){startBlatt();return;}
      if(cmd==='weiteraufnehmen'){await T.weiter();render();live();return;}
      if(cmd==='uhrblatt'){
        sheet('Uhrenabgleich',uhrEinstellung()).dataset.wege='1';return;
      }
      if(cmd==='bandblatt'){
        sheet('Laufband',(P696Devices.available()?'<p>Laufband mit Bluetooth: verbinden, dann misst die App mit.</p>'+action('band','Laufband verbinden'):'')+
          '<p>Ohne Bluetooth trägst du den Lauf mit einem Foto vom Display ein und hakst „Auf dem Laufband gelaufen“ an.</p>'+action('eintragen','Einheit eintragen',!P696Devices.available())).dataset.wege='1';return;
      }
      if(cmd==='eintragen'){zumEintragen();return;}
      if(cmd==='falsch'||cmd==='screenshot'){
        const r=T.state().run,leer=cmd==='screenshot';if(!r)return;
        // Ohne Netz geht das Eintragen nicht: Dann bleibt die Aufzeichnung liegen, bis sich jemand entscheidet
        if(leer&&(offline||!navigator.onLine)){msg('Ohne Netz geht das Eintragen nicht. Deine Aufzeichnung bleibt hier liegen. Trag den Screenshot heute noch ein, bis 23:59 Uhr.');return;}
        const weg=async()=>{await T.discard();zumEintragen();};
        if((r.preview||0)<100){await weg();return;}
        const sub=sheet(leer?'Screenshot statt Aufzeichnung?':'Falsch aufgezeichnet?','<p>Die Aufzeichnung wird verworfen und nicht gespeichert. Das geht nicht rückgängig. Danach trägst du den Lauf mit dem Screenshot deiner Uhr oder einer anderen App ein.</p>',
          async()=>{sub.addEventListener('close',()=>zumEintragen(),{once:true});await T.discard();},'Verwerfen und Screenshot eintragen');
        sub.ohneNeuladen=true;return;
      }
      if(cmd==='start'){
        if(!activePeriod(d))throw new Error('Öffne die aktive Challenge und tritt ihr zuerst bei.');
        const seq=openGeneration,uid=me(),challenge=d;
        const aktuell=()=>dlg.open&&seq===openGeneration&&me()===uid&&d?.id===challenge.id&&d?.mitglied_seit===challenge.mitglied_seit;
        gpsPending=seq;tab='lauf';fixMessage='Standort wird gesucht …';msg('');render();
        try{
          if(!T.bridge('Project696Gps')&&!T.bridge('BackgroundGeolocation'))await T.position();
          if(!aktuell())return;
          fixMessage='';
          await T.start(challenge,{hear:!!inputCache.get('hoeren'),vibrate:!!inputCache.get('vibrieren')});
          if(aktuell()&&T.state().active)anleitungSetzen(false);
        }catch(error){
          if(aktuell()){gpsGeprueft='';fixMessage=error.message;if(T.state().run)msg(error.message);}
          return;
        }finally{
          if(gpsPending===seq)gpsPending=0;
          if(aktuell()){render();live();}
        }
      }
      if(cmd==='beenden'){
        const r=T.state().run;if(!r)return;
        const sub=sheet('Lauf beenden?','<p>'+km(r.preview||0)+' km in '+clock(T.dauer(r))+'. Danach kannst du diesen Lauf nicht mehr fortsetzen.</p>',async()=>{
          sub.querySelector('[role=status]').textContent='Letzter Standort wird geholt …';
          await T.beenden();
        },'Ja, Lauf beenden');
        sub.ohneNeuladen=true;sub.addEventListener('close',()=>{render();live();},{once:true});return;
      }
      if(cmd==='leer'){await T.discard();render();return;}
      if(cmd==='karteanfragen'){
        const lat=Number(btn.dataset.lat),lon=Number(btn.dataset.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
        sheet('Karte für deine Gegend','<p>Wir legen eine Karte für rund 30 × 30 km um diesen Ort an. Dafür speichern wir den Ort auf etwa 2 km gerundet und sieben Tage lang, wer angefragt hat. Meist ist sie nach wenigen Minuten da.</p>',async()=>{
          const r=await P696Laufkarte.anfragen(lat,lon);karteAngefragt=[lat,lon];dlg.querySelectorAll('[data-karte-fehlt]').forEach(x=>{x.innerHTML=karteFehlt([lat,lon]);});msg(r?.schon?(r.stand==='fertig'?'Für diese Gegend gibt es schon eine Karte.':'Die Karte für diese Gegend ist schon unterwegs.'):'Danke. Die Karte ist angefragt und kommt meist in wenigen Minuten.');
        },'Karte anfordern');return;
      }
      if(cmd==='pausieren')await T.pause();
      if(cmd==='fertig'){
        const r=T.state().run;await T.finish();
        if(!runCurrent())return;
        if(r&&T.entfernt(r.id)){lastReceipt=null;msg(ENTFERNT[T.entfernt(r.id)]);}
        else if(r){lastReceipt={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn};msg(navigator.onLine?'Lauf gespeichert.':'Lauf auf diesem Gerät gespeichert.');}
      }
      if(cmd==='sync'){if(!navigator.onLine)throw new Error('Noch offline. Dein Lauf ist auf diesem Gerät gespeichert.');await T.sync();}
      if(['start','pausieren','fertig'].includes(cmd)){if(!runCurrent())return;
        const rows=await E.list(runOwner);
        if(!runCurrent())return;
        queue=rows.filter(r=>['queued','conflict'].includes(r.phase)&&r.c===runRound);render();live();if(cmd!=='fertig'||!navigator.onLine)return;}
      if(['verwerfen','entfernen','loeschen','austreten'].includes(cmd)){
        // Klar sagen, was passiert (Lukas, 23.12.2026: Verwerfen, Schließen und Löschen waren missverständlich)
        const was={verwerfen:['Aufzeichnung verwerfen?','Die Aufzeichnung wird nicht gespeichert und zählt nicht. Das geht nicht rückgängig.','Verwerfen'],
          entfernen:['Lauf von diesem Gerät entfernen?','Der Lauf wurde noch nicht übertragen. Er wird gelöscht und zählt nicht. Das geht nicht rückgängig.','Entfernen'],
          loeschen:['Gespeicherten Lauf löschen?','Der Lauf und seine Kilometer verschwinden aus der Runde. Das geht nicht rückgängig.','Löschen'],
          austreten:['Teilnahme und Daten löschen?','Einheiten, Nachweise, Gold und Karten dieser Runde werden gelöscht. Das geht nicht rückgängig.','Austreten und löschen']}[cmd];
        sheet(was[0],'<p>'+was[1]+'</p>'+(cmd==='verwerfen'&&!spielRunde()?'<p class="p696sp-hinweis">Willst du weiterlaufen, tipp auf „Zurück“ und dann auf „Fortsetzen“.</p>':''),async()=>{
          if(cmd==='verwerfen')await T.discard();if(cmd==='entfernen')await E.remove(me()+'/'+id);if(cmd==='loeschen')await act('loeschen',{id});
          if(cmd==='austreten'){await act('austreten');forgetStand(me(),d.id);localStorage.removeItem(healthKey(me(),d.id));if(T.state().run?.c===d.id)await T.discard();for(const x of await E.list(me()))if(x.c===d.id)await E.remove(x.key);tab='team';}
        },was[2]);return;
      }
      if(cmd==='uhrverbinden'){
        const uid=me(),c=d.id,mitglied=d.mitglied_seit,seq=openGeneration,jetzt=Date.now();
        const plugin=T.bridge('Project696Health');
        if(!plugin||!d.teilnahme||!d.darf||!mitglied)throw new Error('Öffne die Vereins-App mit deiner aktiven Teilnahme.');
        const ende=Math.floor(jetzt/1000);
        await accountWorkouts(plugin,{from:ende-1,to:ende,interactive:true,account:uid,challenge:c});
        if(seq!==openGeneration||!dlg.open||uid!==me()||d?.id!==c||d.mitglied_seit!==mitglied)return;
        localStorage.setItem(healthKey(uid,c),JSON.stringify({mitglied_seit:mitglied,since:jetzt,seen:[]}));
        msg('Uhrenabgleich eingeschaltet. Freigegebene Läufe kommen beim Öffnen des Laufclubs an.');render();return;
      }
      if(cmd==='health'){await health();return;}
      if(cmd==='autoaus'){localStorage.removeItem(healthKey(me(),d.id));msg('Uhrenabgleich ausgeschaltet.');render();return;}
      if(cmd==='band'){await band();return;}
      if(cmd==='handlauf'){handlauf();return;}
      if(cmd==='planen')await act('planen',{ort:f.ort,km:f.km,tempo:f.tempo,am:iso(f.am)});
      if(cmd==='absagen'||cmd==='mitlaufen')await act(cmd,{id});
      if(cmd==='reagiere')await act('reaktion',{id,wert:extra});
      if(cmd==='kommentar')await act('kommentar',{id,wert:f['text'+id]});
      if(cmd==='moderieren')await manage('kommentar_entfernen',{id});
      if(cmd==='pulsewahl'){await rpc('p696_pulsewahl',{c:d.id,aktiv:!!f.pulseaktiv});msg('Freigabe gespeichert.');}
      if(cmd==='einstellungen')await act(cmd,{teilen:!d.jugendschutz&&!!f.teilen,foto:!d.jugendschutz&&!!f.foto,pack:!d.jugendschutz&&!!f.pack,wochenziel:Number(f.wochenziel)});
      if(cmd==='option')await lockAct(cmd,{zufall:!!f.zufall});
      if(cmd==='favoriten')await lockAct(cmd,{titel:[...dlg.querySelectorAll('input[name^=fav]:checked')].map(el=>el.value)});
      if(cmd==='oeffnen'){
        locker=await lockAct(cmd,{id});render();const item=locker.boxen.find(b=>b.id===id);
        sheet(item.item.titel,'<div class="p696-reveal '+esc(item.stufe)+'">'+emblem(item.item.code,item.stufe)+'<span>'+esc(item.stufe)+'</span></div><p>'+esc(item.item.zweck)+'</p>');return;
      }
      if(cmd==='item'||cmd==='geben'){
        const b=locker.boxen.find(x=>x.id===id);let fields='<p>'+esc(b.item.zweck)+'</p>';
        if(cmd==='item'&&b.item.code==='random'){
          sheet(b.item.titel,fields+'<p>Für den Vorschlag müssen eure Zeitfenster mindestens 15 Minuten überlappen. Das Tempo muss passen, eure Strecken dürfen sich um höchstens 2 km unterscheiden. Der Mitspieler kann annehmen oder ablehnen.</p>',()=>lockAct('partner_ziehen',{id}),'Partner vorschlagen');return;
        }
        if(cmd==='geben'||['wichteln','geschenk','paar'].includes(b.item.effekt)){
          if(!locker.mitspieler.length)throw new Error('Aktuell steht kein freigegebener Laufpartner zur Auswahl.');
          fields+=select('Mitspieler','ziel',locker.mitspieler.map(x=>[x.id,x.name]));
        }
        if(cmd==='item'&&b.item.effekt==='tausch'){
          const closed=locker.boxen.filter(x=>!x.offen&&!x.getauscht&&x.gueltig&&x.chancen.modus==='zufall');
          if(!closed.length)throw new Error('Du brauchst eine geschlossene Zufallsbox, deren Inhalt noch nicht getauscht wurde.');
          fields+=select('Geschlossene Box','box',closed.map(x=>[x.id,x.stufe+' · '+date(x.am)]));
        }
        if(cmd==='item'&&['wechsel','mission'].includes(b.item.effekt)){
          const missions=locker.missionen.filter(x=>x.stand<x.ziel&&(x.persoenlich??['laeufe','tage','pack','partner','wochenende'].includes(x.art)));
          if(!missions.length)throw new Error('Aktuell gibt es keine offene persönliche Wochenmission.');
          fields+=select('Persönliche Mission','mission',missions.map(x=>[x.id,x.titel]));
        }
        sheet(b.item.titel,fields,params=>lockAct(cmd==='geben'?'schenken':'aktivieren',{id,...params}),cmd==='geben'?'Verschenken':'Einsetzen');return;
      }
      if(['partner_annehmen','partner_ablehnen'].includes(cmd))await lockAct(cmd,{id});
      if(cmd==='itemregel'){
        const r=admin.itemregeln.regeln.find(row=>row.code===id);
        if(!r)return;
        const limits=key=>'required min="'+Number(r[key+'_min'])+'" max="'+Number(r[key+'_max'])+'" step="'+Number(r.schritt||1)+'"';
        sheet(r.titel,field(r.wert_label||'Wert','wert',r.wert,'number',limits('wert'))+
          field(r.kappe_label||'Obergrenze','kappe',r.kappe,'number',limits('kappe')),v=>lockAct('itemregel',{code:r.code,wert:Number(v.wert),kappe:Number(v.kappe)}));return;
      }
      if(cmd==='reward'){const r=(admin.stufen||[]).find(r=>(r.id||'haupt')===id)||(id==='haupt'?{haupt:true}:id==='neu'?{haupt:false}:null);if(r)editReward(r);return;}
      if(cmd==='rewardweg'){
        sheet('Zwischenbelohnung entfernen?','<p>Die Stufe und ihre Hinweise werden aus dieser Challenge entfernt.</p>',()=>rpc('p696_abschluss',{c:d.id,aktion:'entfernen',p:{id}}),'Entfernen');return;
      }
      if(cmd==='recap'){await recap(id,!!f.grafikname);return;}
      if(cmd==='export'){
        const x=await rpc('p696_export',{c:d.id});const report={...x};
        if(d.teilnahme&&!d.jugendschutz&&scores.aktiv!==undefined)report.persoenliche_ereignisse_freigegeben=scores.aktiv;
        if(locker)for(const key of ['konto','trophaeen','boxen'])if(!(key in report))report[key]=locker[key];
        download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'meine-challenge.json');return;
      }
      if(cmd==='jugendfreigabe'||cmd==='altersfreigabe'){
        const grant=extra==='ja',minor=cmd==='jugendfreigabe';
        if(minor&&grant)return;
        sheet(grant?'Freigabe eintragen':'Freigabe widerrufen',grant?field('Referenz für den geprüften Nachweis','beleg','','text','required minlength="2" maxlength="80"'):minor?'<p>Die Teilnahme und die Challenge-Daten dieses Jugendlichen werden gelöscht.</p>':'<p>Die Altersfreigabe für diese Person wird widerrufen.</p>',
          f=>manage(cmd,{person:id,erlaubt:grant,beleg:f.beleg||'',...(minor?{fassung:'696-J1'}:{})}),grant?'Freigeben':'Widerrufen');return;
      }
      if(cmd==='konfigurieren'||cmd==='neu'){
        const bisher=cmd==='konfigurieren'?admin.challenge:{};
        const zeit=(wert,original)=>wert&&wert===local(original)?original:wert?iso(wert):null;
        const k=await manage(cmd,{name:f.name,ziel:Math.round(Number(f.ziel)*1000),start:zeit(f.start,bisher.start_am),ende:zeit(f.ende,bisher.ende),team:f.team,tage:Number(f.tage),belohnung:cmd==='neu'?'':admin.challenge.belohnung||'',...(f.faktor0?{multiplikatoren:[0,1,2,3].map(i=>Number(f['faktor'+i]))}:{})});
        if(cmd==='neu'){await refresh(k.challenge.id);return;}}
      if(cmd==='mission')await lockAct('mission_anlegen',{titel:f.mtitel,art:f.mart,boxquelle:f.boxquelle,ziel:f.mziel,xp:f.mxp,start:iso(f.mstart),ende:iso(f.mende)});
      if(cmd==='chancen')await lockAct('regel',Object.fromEntries(Object.keys(admin.challenge.chancen).map(k=>[k,f['chance'+k].split(',').map(Number)])));
      if(cmd==='gruppe'){
        const r=await manage('detail',{id});
        const list=(r.gruppenpruefungen||[]).map(x=>'<p>'+date(x.am)+' · '+esc(groupLabel(x.nachher))+' · '+esc(x.grund)+'</p>').join('');
        sheet('Gruppenbonus prüfen','<p>'+esc(groupLabel(r.gruppe_status))+'</p><p>'+esc(r.gruppenhinweis||'Die Basismeter werden separat gewertet.')+'</p>'+
          (list?'<details><summary>Bisherige Gruppenentscheidungen</summary>'+list+'</details>':'')+
          select('Gruppenwertung','erlaubt',[['','Bitte wählen'],['ja','Bonus freigeben'],['nein','Bonus ablehnen']],'')+
          field('Begründung','grund','','text','required minlength="3" maxlength="500"'),p=>{
            if(!p.erlaubt)throw new Error('Wähle die Gruppenwertung aus.');
            return manage('gruppenpruefen',{id,erlaubt:p.erlaubt==='ja',grund:p.grund});
          });return;
      }
      if(cmd==='detail'){
        const r=await manage('detail',{id});const path=E.mapPath(r.raw||[]);
        const runner=admin.pruefen.find(x=>x.id===id)?.name||'';
        const chart=path?'<svg class="p696-map" role="img" viewBox="0 0 300 140" aria-label="Private GPS-Spur"><path d="'+path+'"></path></svg>':'<p>Keine gespeicherte GPS-Spur.</p>';
        const history=(r.protokoll||r.pruefungen||[]).map(x=>'<p>'+date(x.am)+' · '+stateLabel(x.nachher)+' · '+km(x.neue_meter)+' km · '+esc(x.grund)+'</p>').join('');
        sheet('Lauf prüfen','<b>'+esc(runner)+'</b><p>'+esc(sources[r.quelle]||r.quelle)+' · '+(r.indoor?'Indoor':'Outdoor')+'</p><p>'+date(r.beginn)+' bis '+date(r.ende)+'</p><div class="p696-stats">'+stat(km(r.messmeter??r.meter),'km gemessen')+stat(km(r.meter),'km gewertet')+stat(clock(r.sekunden),'in Bewegung')+'</div>'+chart+
          '<p>'+esc(r.gruende.join(' · ')||'Kein automatischer Prüfhinweis.')+'</p>'+splitsTable(r.splits)+(typeof r.foto==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.foto)?'<img class="p696-beleg" src="'+r.foto+'" alt="Foto vom Laufband-Display">':'')+(history?'<details><summary>Frühere Entscheidungen</summary>'+history+'</details>':'')+
          field('Gewertete Distanz in Metern','meter',r.meter,'number','min="0" max="200000" required')+
          select('Wertung','status',[['review','In Prüfung'],['verified','Bestätigen'],['rejected','Ablehnen']],r.status)+field('Begründung','grund','','text','required minlength="3" maxlength="500"'),p=>manage('pruefen',{id,...p}));return;
      }
      await refresh();
    }catch(error){if(pending)pending.target=null;if(runCurrent())msg(error.message||'Die Anfrage ist fehlgeschlagen.');}
    finally{
      busy=false;btn.disabled=false;btn.removeAttribute('aria-busy');pulseNavigation=null;
      if(pending?.target&&pending.owner===me()&&pending.generation===openGeneration&&dlg.open&&d?.id===pending.round){
        const next=[...dlg.querySelectorAll('button[data-go]')].find(x=>x.dataset.go===pending.target&&!x.disabled&&x.getClientRects().length);
        next?.click();
      }
    }
  }
  function iso(t){const time=new Date(t);if(!Number.isFinite(+time))throw new Error('Bitte Datum und Uhrzeit angeben.');return time.toISOString();}
  // Fokusrahmen nur bei Bedienung mit der Tastatur: Das iPhone zeigt sie sonst auch nach einem Tipp, wenn die App den Fokus selbst setzt (design.css)
  let tastatur=false;
  const eingabe=t=>{tastatur=t;if(dlg)t?dlg.dataset.eingabe='tastatur':delete dlg.dataset.eingabe;};
  document.addEventListener('keydown',e=>{if(['Tab','Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&!(e.key!=='Tab'&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)))eingabe(true);},true);
  document.addEventListener('pointerdown',()=>eingabe(false),true);
  async function open(id,initialTab='team'){
    if(!me())return;
    if(!dlg){dlg=document.createElement('dialog');dlg.className='p696';dlg.setAttribute('aria-label','PROJECT 696 Laufchallenge');document.body.appendChild(dlg);eingabe(tastatur);
      dlg.addEventListener('close',()=>{stopPrivate?.();stopPrivate=null;clearTimeout(setupTimer);stopGpsWatch?.();stopGpsWatch=null;stopLesefeed();fixMessage='';if(typeof P696Gemeinsam!=='undefined')P696Gemeinsam.stop();});
      dlg.onclick=click;dlg.onchange=e=>{const el=e.target;
       if(el.name==='strecke'){course=Number(el.value);const route=window.P696RunMap?.routes[course];if(route)dlg.querySelector('#p696course').innerHTML=runMap(route.points);return;}
       if(el.name==='hoeren'||el.name==='vibrieren'){inputCache.set(el.name,el.checked);T.feedback(!!inputCache.get('hoeren'),!!inputCache.get('vibrieren'));}
       if(['rang','zeit','modus','mannschaft'].includes(el.name)){if(el.name==='rang')filter=el.value;if(el.name==='zeit')period=el.value;if(el.name==='modus')mode=el.value;if(el.name==='mannschaft')teamFilter=el.value;const old=el.closest('section');const tmp=document.createElement('div');tmp.innerHTML=podium();old.replaceWith(tmp.firstElementChild);dlg.querySelector('[name='+el.name+']')?.focus();}};
    }
    if(dlg.open&&viewOwner===me()&&dlg.querySelector('.p696-sheet[open]'))return;
    const seq=++openGeneration,uid=me();viewOwner=uid;
    if(!dlg.open)dlg.showModal();
    const current=()=>seq===openGeneration&&uid===me()&&dlg.open;
    const spielrunde=typeof P696Spiel!=='undefined'&&(homeModel&&(!id||homeModel.id===id)?homeModel.spiel===true:cachedStand(uid,id)?.spielrunde===true);
    if(spielrunde)ladeBild(0);
    else{
      dlg.classList.remove('p696spiel');
      dlg.innerHTML='<header><b>696 RUN CLUB</b><button type="button" aria-label="Schließen">×</button></header><div data-laden-alt style="background:#15202c url(partner/laufkurve.webp) right center/cover;border-radius:18px;padding:90px 20px 20px;color:white"><strong style="font:32px Anton,system-ui;text-shadow:0 2px 6px black">LAUFCHALLENGE</strong><p role="status">Laufchallenge wird geladen</p></div>';
      dlg.querySelector('button').onclick=()=>dlg.close();
    }
    gpsGeprueft='';anleitungStatus=null;fixMessage='';notice='';tab=initialTab;month='';course=0;week=null;d=null;locker=null;admin=null;photos={};scores={};season={};queue=[];offline=false;
    const cached=cachedStand(uid);
    async function localView(activeRun){
      const snapshot=activeRun?cachedStand(uid,activeRun.c)||{id:activeRun.c,name:'Eigener Lauf',teilnahme:true,darf:true}:cachedStand(uid,id);
      if(!snapshot?.id||!current())return false;
      const rows=await reloadQueue(uid,snapshot.id);
      if(!current())return false;
      d=snapshot;queue=rows;photos={};locker=null;admin=null;offline=true;tab='lauf';render();live();return true;
    }
    try{
      await T.recover(id||cached?.id);if(!current())return;
      const savedRun=T.state().run;
      const activeRun=savedRun?.free&&savedRun.phase==='paused'&&id&&id!==savedRun.c&&navigator.onLine?null:savedRun;
      if(activeRun?.free){dlg.close();await freeOpen();return;}
      // Mit Netz steht der laufende Lauf sofort da, während die Runde lädt. Das ist nicht „Offline“.
      laedt=!!activeRun&&navigator.onLine;
      if(activeRun||!navigator.onLine)await localView(activeRun);
      if(activeRun?.spiel)void T.weiter().catch(e=>{if(current())msg(e.message);});
      if(!navigator.onLine){if(!d)throw new Error('Öffne die Challenge einmal mit Internetverbindung.');return;}
      await refresh(activeRun?.c||id||null);if(!current()||!d)return;
      if(initialTab==='team'&&d.teilnahme&&d.darf&&T.state().run&&activeRun){tab='lauf';render();live();}
      const imported=await syncWatch(d).catch(e=>{if(current())msg(e.message);return 0;});
      if(queue.some(r=>r.phase==='queued'||T.doppelt(r))||imported){await T.sync();if(current())await refresh(d.id);}
    }catch(error){
      if(!current())return;
      if(laedt){laedt=false;if(d&&offline){render();live();}}
      if(cached&&!d&&(!navigator.onLine||/fetch|netw|verbindung|offline/i.test(error.message)))await localView(T.state().run);
      const n=dlg.querySelector('[role=status]');if(n)n.textContent=offline?'Offline · Du kannst deinen Lauf auf diesem Gerät verwalten.':error.message;
      const laden=dlg.querySelector('[data-laden]');
      if(laden){
        laden.classList.add('fehler');
        const nochmal=document.createElement('button');nochmal.type='button';nochmal.className='p696sp-gross-knopf';nochmal.textContent='Noch einmal versuchen';
        nochmal.onclick=()=>void open(id,initialTab);laden.querySelector('.p696sp-ladeinhalt').append(nochmal);
      }
    }
  }
  // Läuft gerade eine Aufzeichnung, führt die Karte auf der Startseite dorthin zurück
  function startKnopf(){
    const b=document.querySelector('#p696entry [data-go="los"]'),r=T.state().run;if(!b)return;
    if(r?.free&&!(r.phase==='paused'&&b.closest('[data-hub]'))){b.dataset.vorher??=b.textContent;b.textContent=r.phase==='paused'?'Free Run auswerten':T.state().active?'Free Run läuft':'Free Run fortsetzen';return}
    const offen=r?.spiel===true&&r.c===homeModel?.id;
    if(offen){b.dataset.vorher??=b.textContent;b.textContent='Zurück zu deinem Lauf';}
    else if(b.dataset.vorher){b.textContent=b.dataset.vorher;delete b.dataset.vorher;}
  }
  // Nach dem Ende einer Spielrunde bleibt die Karte noch 14 Tage stehen: letzte Packs, Wochenabschluss, Endstand und Siegerehrung
  // gibt es erst danach, und einen anderen Weg in die Runde hat die App nicht. Wer nicht dabei war, sieht sie nach dem Ende nicht mehr,
  // die Leitung kommt wie bisher über „Laufchallenge öffnen“ in die Verwaltung.
  const NACHSPIEL=14*864e5;
  const karteBis=x=>Date.parse(x.ende)+(x.spiel===true&&x.teilnahme?NACHSPIEL:0);
  // Nur automatische Wiederholungen ohne Treffer bündeln. Explizite Prüfungen bleiben sofort möglich.
  let fortgesetzt='';
  let emptyHome=null,homeRequest=0,homeRequestRole='';
  // Ist der Server gerade überlastet (24.12.2026: Kilometerstand nach 10 Sekunden abgebrochen), verschwand die Karte und mit ihr der einzige Weg in die Runde.
  // Jetzt bleibt sie ohne Kilometerstand stehen, kommt notfalls aus dem gemerkten Stand, und die Startseite versucht es nach 5, 15 und 45 Sekunden von selbst noch einmal.
  const HOME_WARTEN=2500,HOME_NOCHMAL=[5000,15000,45000];
  let homeFehler=0,homeNochmal=0;
  const voruebergehend=e=>!e?.code&&!/Konto hat gewechselt/.test(e?.message||'')||/^(57|53|55|08|PGRST00|PGRST504)/.test(String(e.code));  // ohne Kennung: Netz oder Zeitüberschreitung
  function homeSpaeter(uid){
    clearTimeout(homeNochmal);const warten=HOME_NOCHMAL[homeFehler++];
    if(warten)homeNochmal=setTimeout(()=>{if(uid===me()&&!document.hidden)void recheckHome();},warten);
  }
  // Ein Direktlink kann schon vor dem Laden des Vereinskontos eintreffen.
  let clubLinkPending=location.hash==='#project696';
  function followClubLink(){
    if(!clubLinkPending||!me())return;
    clubLinkPending=false;
    if(!dlg?.open)void open();
  }
  async function home(automatic=false){
    followClubLink();
    const uid=me(),host=document.getElementById('panel-home');
    // Ein offener Lauf misst nach dem Neuladen weiter, auch ohne den Run Club zu öffnen
    if(uid&&fortgesetzt!==uid){fortgesetzt=uid;void T.fortsetzen().catch(()=>{fortgesetzt='';});}
    let el=host?.querySelector('#p696entry, #p696verwaltung');
    const remove=()=>{el?.remove();el=null;homeModel=null;};
    if(el&&(el.dataset.owner!==uid||el.dataset.role!==role()||!navigator.onLine||
       (el.dataset.end&&Date.parse(el.dataset.end)<=Date.now())))remove();
    if(!uid||!host)return;
    if(uid===homeUid&&Date.now()-homeAt<60000&&el)return;
    const requestedRole=role();
    if(automatic&&!el&&emptyHome?.uid===uid&&emptyHome.role===requestedRole&&Date.now()<emptyHome.until)return;
    if(queuedHome===uid&&homeRequestRole===requestedRole)return;
    if(!navigator.onLine)return;
    const generation=++homeRequest;
    homeRequestRole=requestedRole;emptyHome=null;
    const valid=()=>generation===homeRequest&&uid===me()&&role()===requestedRole&&navigator.onLine;
    const show=x=>{
      if(uid!==me())return;
      if(x?.jugendschutz){remove();return;}
      const manage=role()==='admin'&&x?.admin===true;
      const banner=(manage||x?.darf===true)&&(x?.standFehlt===true||Number.isFinite(x?.stand?.meter)&&x.stand.ziel>0)&&x.start&&karteBis(x)>Date.now();
      if(!navigator.onLine||!x?.id||(!manage&&!banner)){remove();return;}
      if(!el){el=document.createElement('section');el.dataset.owner=uid;host.prepend(el);}
      el.dataset.role=role();
      el.id=banner?'p696entry':'p696verwaltung';
      el.className=banner?'card p696-entry':'card';
      el.dataset.end=banner?new Date(karteBis(x)).toISOString():'';
      const los=x.spiel&&Date.parse(x.ende)<=Date.now()?'Zum Endstand':manage||x.teilnahme?'Zur Challenge':'Jetzt mitlaufen';
      const ended=banner&&Date.parse(x.ende)<=Date.now();
      el.classList.toggle('fr-ended',ended);
      el.toggleAttribute('data-hub',!!(banner&&x.spiel&&!ended&&!x.jugendschutz));
      const prev=homeModel;
      homeModel=banner?x:null;
      // Bei unveränderter Teilnahme den Fokus und den vorhandenen Inhalt erhalten.
      if(banner&&prev&&prev.id===x.id&&el.dataset.challenge===x.id&&el.dataset.los===los&&el.dataset.ended===String(ended)&&
         ['admin','name','darf','teilnahme','mitglied_seit','jugendschutz','spiel','ende'].every(k=>prev[k]===x[k])){
        const total=el.querySelector('.p696-teamzahl');
        if(total&&JSON.stringify(prev.stand)!==JSON.stringify(x.stand))total.innerHTML=teamZahl(x.stand);
        farbe(el,x.stand);teamTicker();return;
      }
      if(banner){
        el.dataset.challenge=x.id;el.dataset.los=los;el.dataset.ended=String(ended);
        el.innerHTML='<img class="p696-laufbild" src="partner/laufkurve.webp" alt="" aria-hidden="true"><div class="p696-entry-content"><small>'+(ended?'Beendet · Rückblick':'Laufchallenge')+'</small><h3>'+esc(x.spiel?'696 Run Club':x.name)+'</h3><run-endspurt ende="'+esc(x.ende)+'"></run-endspurt>'+teamAnzeige(x.stand)+'</div>'+
          action('los',x.spiel&&!ended&&!x.jugendschutz?'Zum Run Club':los,true)+'<div class="p696-entry-social" data-gemeinsam-slot></div>';
        const enter=()=>{
          if(uid!==me())return;
          const run=T.state().run,hubAllowed=x.spiel&&Date.parse(x.ende)>Date.now()&&!x.jugendschutz;
          if(run?.c==='free-run'&&(run.phase!=='paused'||!hubAllowed))return freeOpen(false,el);
          if(!hubAllowed)return open(x.id);
          const hub=document.createElement('dialog');
          hub.className='fr696-hub';hub.setAttribute('aria-label','696 Run Club');
          hub.innerHTML='<header><div><small>SV/BSC MÖRLENBACH</small><strong>696 Run Club</strong></div><button type="button" aria-label="Schließen">×</button></header><button type="button" class="fr696-winter"><small>LAUFCHALLENGE</small><strong>Challenge</strong><run-endspurt ende="'+esc(x.ende)+'"></run-endspurt><span>→</span></button>';
          hub.querySelector('header button').onclick=()=>hub.close();
          hub.querySelector('.fr696-winter').onclick=()=>{hub.close();if(me()===uid)void open(x.id)};
          const freeCard=freeBanner();
          if(run?.free&&run.phase==='paused')freeCard.querySelector('strong').textContent='Free Run auswerten';
          freeCard.querySelector('small').textContent='OHNE WERTUNG';
          freeCard.querySelector('span').remove();
          freeCard.querySelector('b').textContent='→';
          freeCard.querySelector('b').setAttribute('aria-hidden','true');
          hub.append(freeCard);
          const lanes='<svg aria-hidden="true" class="club-lanes" viewBox="0 0 420 104" preserveAspectRatio="none" fill="none">'+
            Array.from({length:9},(_,i)=>'<path d="M -10 '+(22+i*6)+' C 89 '+(111+i*4)+' 182 '+(7+i*10)+' 266 '+(33+i*7)+' S 388 '+(76-i*5)+' 434 '+(3+i*6)+'"/>').join('')+'</svg>';
          hub.insertAdjacentHTML('beforeend',lanes);
          const start=Date.parse(x.start),label=hub.querySelector('.fr696-winter small');
          const countdown=()=>{
            const sec=Math.ceil((start-Date.now())/1000);
            label.textContent=sec>0?'START IN '+Math.floor(sec/86400)+' T '+[Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':'):'TEAMWERTUNG';
          };
          countdown();
          const timer=setInterval(()=>{if(uid!==me())hub.close();else countdown()},1000);
          hub.onclose=()=>{clearInterval(timer);hub.remove()};
          const intro=document.createElement('div');
          intro.className='fr696-arrival';intro.setAttribute('aria-hidden','true');
          intro.innerHTML=lanes+'<div><strong>696</strong><span>RUN CLUB</span><i></i></div>';
          hub.append(intro);
          intro.addEventListener('animationend',e=>{if(e.target===intro)intro.remove()});
          document.body.append(hub);hub.showModal();
          setTimeout(()=>intro.remove(),950);
        };
        el.querySelector('[data-go="los"]').onclick=enter;
        window.svFeedBadge?.(el.querySelector('[data-go="los"]'),x.teilnahme&&!x.jugendschutz?uid:null,null,x.id);
        if(x.admin||x.teilnahme&&!x.jugendschutz)el.querySelector('[data-gemeinsam-slot]').setAttribute('aria-busy','true');
        el.onclick=event=>{
          if(!event.target.closest('button,a,input,label,textarea,select,summary')&&!window.getSelection()?.toString())void enter();
        };
        farbe(el,x.stand);teamTicker();
      }else{
        el.onclick=null;el.innerHTML='<h3>Laufchallenge</h3>';
      }
      if(manage&&!banner){
        const links=document.createElement('div');links.className='p696-actions';
        links.innerHTML=(x.spiel&&!x.teilnahme&&karteBis(x)>Date.now()?action('privat696','Privates Testpack',true):'')+action('leitung','Laufchallenge öffnen');
        const probe=links.querySelector('[data-go="privat696"]');
        if(probe)probe.onclick=()=>{if(uid===me()&&role()==='admin')void open(x.id,'team')};

        links.querySelector('[data-go="leitung"]').onclick=()=>open(x.id,'admin');
        el.append(links);
      }
      startKnopf();
      if(typeof hzOrdnen==='function')hzOrdnen();
    };
    homeUid=uid;homeAt=Date.now();queuedHome=uid;
    try{
      if(navigator.onLine){
        const latest=await rpc('p696_stand',{c:null});
        if(!valid())return;
        let social,spaet=null,ohneStand=false;
        if(latest?.id&&(latest.darf===true||latest.admin===true&&role()==='admin')){
          const alt=homeModel?.id===latest.id?homeModel.stand||null:null;
          const team=rpc('p696_teamstand',{c:latest.id}).catch(e=>{ohneStand=voruebergehend(e);return ohneStand?alt:null;});
          if(host.dataset.bereich!=='orga')social=gemeinsamLaden(latest).catch(()=>{});
          // Auf den Kilometerstand wartet die Karte höchstens kurz, er kommt sonst nach
          let offen=true;void team.finally(()=>{offen=false;});
          await Promise.race([team,new Promise(fertig=>setTimeout(fertig,HOME_WARTEN))]);
          spaet=offen?team:null;latest.stand=spaet?alt:await team;latest.standFehlt=!!spaet||ohneStand;
          if(!valid())return;
        }
        show(latest);
        if(el&&homeModel===latest){
          delete el.dataset.ranks;
          if(!social&&host.dataset.bereich==='gesundheit')social=gemeinsamLaden(latest).catch(()=>{});
          if(!social)el.dataset.ranks='pending';
        }
        if(spaet)void spaet.then(stand=>{
          if(!valid()||homeModel!==latest||!el?.isConnected)return;
          latest.stand=stand;latest.standFehlt=ohneStand;
          if(!stand&&!ohneStand){remove();return;}
          const n=el.querySelector('.p696-teamzahl');if(n)n.innerHTML=teamZahl(stand);farbe(el,stand);
          if(ohneStand)homeSpaeter(uid);else homeFehler=0;
        });
        else if(ohneStand)homeSpaeter(uid);else homeFehler=0;
        if(!latest?.id)emptyHome={uid,role:requestedRole,until:Date.now()+15000};
        // Die Platzierung im Team darf das erste Bild nicht blockieren.
        const finishSocial=social?.then(()=>{
          if(!valid()||!el?.isConnected||homeModel!==latest)return;
          gemeinsamAnsicht(el,'home',latest,recheckHome);
          el.querySelector('[data-gemeinsam-slot]')?.removeAttribute('aria-busy');
        });
        const apply=async(id,stand)=>{
          if(!valid())return;
          const current=d?.id===id&&dlg?.open&&viewOwner===uid;
          const changed=current&&(!!stand?.darf!==!!d.darf||!!stand?.teilnahme!==!!d.teilnahme||stand?.mitglied_seit!==d.mitglied_seit);
          await reconcileStand(uid,id,stand);
          if(changed&&uid===me()&&dlg.open&&d?.id===id)await refresh(id);
        };
        const current=valid;
        await Promise.all([reconcileLookup(uid,null,latest,current,apply),finishSocial]);
        if(current())void syncWatch(latest).catch(()=>{});
      }
    }
    catch(e){
      if(valid()){
        homeAt=0;
        if(!voruebergehend(e))remove();
        else{
          const c=el?null:cachedStand(uid);
          if(c?.spielrunde===true&&c.teilnahme&&c.darf){show({...c,spiel:true,admin:false,standFehlt:true});el?.querySelector('[data-gemeinsam-slot]')?.removeAttribute('aria-busy');}
          homeSpaeter(uid);
        }
      }
    }finally{if(generation===homeRequest)queuedHome=null;}
  }
  async function logout(uid){
    freeDialog?.close();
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
  window.addEventListener('online',()=>{if(dlg?.open&&viewOwner===me()&&(offline||queue.length))void refresh().then(()=>T.sync()).then(()=>dlg.open&&refresh()).catch(err=>msg(err.message));});
  let retryRefresh;
  window.addEventListener('p696nachgesendet',({detail:x})=>{
    if(!x||!dlg?.open||x.owner!==me()||viewOwner!==x.owner||d?.id!==x.c)return;
    queue=queue.filter(row=>row.id!==x.id);
    clearTimeout(retryRefresh);
    retryRefresh=setTimeout(()=>{
      if(!dlg?.open||viewOwner!==x.owner||me()!==x.owner||d?.id!==x.c||busy||T.state().run||
         !['lauf','team','tabelle'].includes(tab)||dlg.querySelector('dialog[open]')||document.hidden)return;
      void refresh(x.c).catch(()=>msg('Lauf übertragen. Anzeige beim nächsten Öffnen aktuell.'));
    },350);
  });
  window.addEventListener('p696track',()=>{startKnopf();if(!dlg?.open||tab!=='lauf')return;
    const s=T.state(),key=(s.run?.id||'')+'/'+s.active+'/'+(s.run?.spiel?s.startet+'/'+s.run.phase+'/':'')+Math.min(s.run?.data.punkte.length||0,2);if(lastLive!==key&&!dlg.querySelector('.p696-sheet[open]')){lastLive=key;render();}live();});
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
  if(typeof svMeldungZeigen==='function'){
    const vorher=svMeldungZeigen;
    svMeldungZeigen=async function(ids){
      const uid=me();
      try{
        if(uid&&Array.isArray(ids)&&ids.length){
          const {data,error}=await SVB.sb.from('meldungen').select('id,data,gelesen_at').in('id',ids);
          if(uid!==me())return;
          if(!error&&data?.length===ids.length&&data.every(m=>m.data?.typ==='project696'&&m.data.art==='spiel')){
            const neu=data.filter(m=>!m.gelesen_at).map(m=>m.id);
            if(neu.length)void Promise.resolve(SVB.sb.rpc('meldungen_gelesen',{p_ids:neu})).then(r=>{if(!r?.error)window.dispatchEvent(new Event('sv-news-read'));}).catch(()=>{});
            const c=data[0].data.challenge,fall=f=>data.some(m=>m.data.fall===f);
            // Gestrichen: Verlauf mit „Meine“, dort steht der Grund. Duell: Tabelle. Alles andere (Packs, Angriff, Eintragen) wartet auf dem Start.
            const ziel=fall('gestrichen')?'puls':fall('duell')?'tabelle':'team';
            if(ziel==='puls')P696Spiel.meineZeigen?.(c);else if(ziel==='tabelle')P696Spiel.duellZeigen?.(c);
            return void await open(c,ziel);
          }
        }
      }catch(e){}
      if(uid!==me())return;
      return vorher.apply(this,arguments);
    };
  }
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
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){void recheckHome();if(dlg?.open)void liveKilometer(true);}});
  if(typeof renderHome==='function'){const old=renderHome;renderHome=function(){const r=old.apply(this,arguments);void home(true);return r;};}
  if(clubLinkPending)setTimeout(followClubLink,0);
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
  async function sync696(uid,runs,aktion='lesen'){
    const call=(aktion,args={})=>rpc('free_best_distance',{aktion,...args},uid);
    if(aktion==='loeschen')return call(aktion);
    const saved=aktion==='lesen'?await call('lesen'):null;
    const values=[1000,5000,10000].map(m=>best696(runs,m));
    if(aktion==='lesen'&&(!saved?.aktiv||!values.some((t,i)=>t&&t<(saved[[1000,5000,10000][i]]||Infinity))))return saved;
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
  function freeBanner(junior=false){
    const button=document.createElement('button'),uid=me();
    button.type='button';button.className='fr696';
    button.innerHTML='<small>696 RUN CLUB</small><strong>Free Run</strong><span>Zählt nicht zur Laufchallenge.</span><b>Freier Lauf <i>→</i></b>';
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
  async function freeOpen(junior=false,source){
    const uid=me(),isKid=()=>typeof jkIstKind==='function'&&jkIstKind()||!!window.__SVBC_USER?.jugend_spieler;
    if(!uid||!!isKid()!==junior||freeDialog?.open)return;
    const modal=document.createElement('dialog'),key='sv696/free/v1/'+uid;
    const valid=()=>uid===me()&&!!isKid()===junior&&modal.open;
    const healthEntry=()=>{
      const home=document.querySelector('#panel-home[data-bereich="gesundheit"]');
      return home?.querySelector('.hz-help-open:enabled')||home?.querySelector('.hz-local-launch:enabled');
    };
    let history=[],timer,watch,started=0,ended=0,waiting=false,pulse,beatMs=0,beatArea=0,lastBeat=null,phase='';
    try{history=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x.m>0&&x.s>0&&Number.isFinite(x.at)).slice(0,100)}catch{}
    freeDialog=modal;modal.className='p696 fr696-view';modal.setAttribute('aria-label','Free Run');
    modal.innerHTML='<header><b>696 RUN CLUB</b><button type="button" aria-label="Schließen" data-go="close">×</button></header><div class="p696-body"><div class="fr-hero"><h2>Free Run</h2><span>Außerhalb der Challenge</span></div><p class="fr-notice" role="status" aria-atomic="true"></p><div data-free></div></div>';
    document.body.append(modal);modal.showModal();
    const area=modal.querySelector('[data-free]'),notice=modal.querySelector('.fr-notice');
    const say=t=>{
      notice.textContent=t;
      if(t&&valid())notice.scrollIntoView({block:'nearest'});
    };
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
          social.className='fr-team';
          social.innerHTML='<h3>Zusammen laufen</h3><div data-live></div><details><summary>Zum Lauf einladen</summary><select aria-label="Laufpartner"></select><input aria-label="Laufzeitpunkt" type="datetime-local">'+action('invite','Einladung senden')+'</details><p aria-live="polite"></p>';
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
        if(cmd==='invite'||cmd==='cheer')social.querySelector('p[aria-live]').textContent=cmd==='invite'?'Einladung gesendet':'Angefeuert!';
      }catch{if(valid()&&n===seq&&cmd==='read')social.remove();if(valid()&&cmd!=='read')say('Aktion fehlgeschlagen. Prüfe Verbindung, Zeitpunkt und mögliche Dopplungen.')}
    }
    if(!junior){
      void team();teamTimer=setInterval(()=>{if(!document.hidden&&!waiting)void team()},30000);
      modal.addEventListener('close',()=>clearInterval(teamTimer),{once:true});
    }
    let pulseRun=null;
    // Nur im offenen Dialog, ohne Zeitstempel oder Bezug zur Route.
    const pulseTimes=new Float64Array(260);
    function pulseReview(run){
      if(junior||beatMs<5000)return '';
      const scale=laufSkala.get(run),max=Number(scale?.value);
      const zones=new Map();
      if(scale?.owner===uid&&Number.isInteger(max)&&max>=100&&max<=240) pulseTimes.forEach((ms,bpm)=>{
        if(!ms)return;
        const label=bpm>max?'Über HFmax':laufZone(bpm,max).split(' · ')[0];
        if(label)zones.set(label,(zones.get(label)||0)+ms);
      });
      const rows=zonenSekunden(zones).map(({label,ms,seconds})=>'<div><span>'+label+'</span><meter min="0" max="'+beatMs+'" value="'+ms+'" aria-label="'+label+'"></meter><time>'+(seconds?clock(seconds):'&lt; 1 s')+'</time></div>').join('');
      return '<section class="fr-pulse-review"><strong>Ø Puls '+Math.round(beatArea/beatMs)+' bpm</strong><p>'+clock(Math.floor(beatMs/1000))+' min mit Puls'+(rows?' · HFmax '+max+' bpm':'')+'</p>'+rows+'</section>';
    }
    const stopPulse=()=>{pulse?.stop?.();pulse=null;pulseRun=null};
    function attachPulse(run=null){
      if(junior||typeof fwGurtPlugin!=='function'||typeof hzDirektPuls!=='function')return;
      const plugin=fwGurtPlugin(),slot=area.querySelector('[data-heart]');
      if(!plugin||!slot){stopPulse();return}
      if(pulseRun&&pulseRun!==run)stopPulse();
      pulseRun=run;
      if(!pulse){
        const receiving=()=>valid()&&(pulseRun?
          T.state().run===pulseRun&&pulseRun.phase==='recording':
          phase==='ready'&&(!T.state().active||T.state().run?.free&&waiting));
        pulse=hzDirektPuls(plugin,receiving,n=>{
          if(!pulseRun||!T.state().active||!receiving()||n<=0||n>=260){lastBeat=null;return}
          const at=Date.now(),dt=lastBeat?at-lastBeat.at:0;
          // Nur belegte Zeit zwischen zwei gültigen Bluetooth-Messungen desselben Laufs.
          if(dt>0&&dt<=3000&&lastBeat.run===pulseRun){
            beatArea+=dt*(lastBeat.n+n)/2;beatMs+=dt;
            pulseTimes[Math.round((lastBeat.n+n)/2)]+=dt;
          }
          lastBeat={at,n,run:pulseRun};
        },()=>{lastBeat=null});
        pulse.querySelector('summary').textContent='Live-Puls · Bluetooth';
        pulse.querySelector('section>p').textContent='Nur für dich. Kein Speichern.';
        laufPulsSkala(pulse,run||pulse,uid);
      }
      pulse.bindPulseRun(run);
      slot.append(pulse);
    }
    function clearFreeMap(){
      area.querySelector('[data-free-map]')?.__laufkarte?.map.remove();
    }
    modal.addEventListener('close',()=>{finishCard=null;clearInterval(timer);clearFreeMap();stopPulse();window.removeEventListener('p696track',tick);modal.remove();if(freeDialog===modal)freeDialog=null;source?.focus()},{once:true});
    const pace=(m,s)=>m>=50&&s?clock(Math.round(1000*s/Math.round(m))):'–';
    const result=(m,s)=>'<div class="fr696-numbers"><div><b>'+fmt(m/1000,2)+'</b>km</div><div><b>'+clock(s)+'</b>Zeit</div><div><b>'+pace(m,s)+'</b>min/km</div></div>';
    let finishCard=null,feedAccess=null;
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
    let accessRequest=0;
    async function refreshAccess(){
      if(junior||typeof P696Gemeinsam==='undefined'||!P696Gemeinsam.freeAllowed)return;
      const request=++accessRequest;
      let data;
      if(navigator.onLine)try{data=await T.rpc('free_feed',{cmd:'access'},uid)}catch{data=null}
      if(!valid()||request!==accessRequest)return;
      const next=data?.ok&&['h1','h2'].includes(data.team)?data.team:null;
      if(next===feedAccess)return;
      const previous=feedAccess;feedAccess=next;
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
        const labels=item.pb.includes(m)?['PB']:[];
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
      box.innerHTML=result(item.m,item.s)+'<div data-fr-awards></div>'+action('runPhoto',finishCard.posted?'Selfie für mich':'696 Selfie');
      area.prepend(box);paintMedals();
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
    async function reconcileBest(cmd='lesen'){
      if(junior||!valid())return;
      const seq=++revision;
      try{
        const data=await sync696(uid,history,cmd);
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
    function show(){
      phase='ready';nav.hidden=!feedAccess;
      const records=[1000,5000,10000].map(m=>{
        const time=best696(history,m,personal);
        return time?'<div><b>'+clock(time)+'</b>'+m/1000+' km</div>':'';
      }).join('');
      const recent=history.slice(0,100),max=Math.max(1,...recent.map(x=>x.m));
