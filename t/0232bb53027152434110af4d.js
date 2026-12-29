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
      // Nur eindeutig manuelle Einträge und Nullstrecken sind ohne Abgleich sicher.
      if(run?.manual===true||run?.m===0)continue;
      if(!run||(run.manual!==undefined&&run.manual!==false)||!Number.isFinite(run.m)||run.m<0||
          !Number.isSafeInteger(run.at)||run.at<=0||!Number.isFinite(run.s)||run.s<=0||run.s>86400){
        local.freeUnreadable=true;
        return local;
      }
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
  function overlappingWorkout(a,b){
    const from=Date.parse(a.beginn),to=Date.parse(a.ende);
    const start=Date.parse(b.beginn),end=typeof b.ende==='string'?Date.parse(b.ende):+b.ende;
    // Wie p696_run: [Start, Ende). Nur sameWorkout darf einen Treffer bestätigen.
    return to>from&&end>start&&from<end&&start<to;
  }
  const sourceName=key=>({gps:'Handy-GPS',healthkit:'Apple Health',healthconnect:'Health Connect'})[key]||'Tracker';
  function watchComparison(run,conflicts,message){
    function line(key,at,meters,seconds,state){
      const distance=Number.isFinite(meters)&&meters>0?'<b>'+esc(km(meters))+' km</b>':'';
      return '<div><div><strong>'+esc(sourceName(key))+'</strong><small>'+esc(date(at))+'</small></div>'+
        '<div>'+(distance?distance+'<small>'+esc(clock(seconds))+'</small>':'<strong>'+esc(clock(seconds))+'</strong>')+'</div><span'+(state==='In Prüfung'?' class="pending"':'')+'>'+esc(state)+'</span></div>';
    }
    return '<section class="p696-compare" aria-label="Aufnahmen im Vergleich">'+
      line(run.quelle,run.beginn,run.meter,run.sekunden,run.indoor?'Indoor':'Outdoor')+
      conflicts.map(x=>line(x.quelle,x.am,x.meter,x.zeit,x.status==='verified'?'Gewertet':'In Prüfung')).join('')+
      '<footer>'+esc(message)+'</footer></section>';
  }
  function otherRecording(row,rows){
    return rows.some(x=>(x.quelle!==row.quelle||x.extern!==row.extern)&&overlappingWorkout(row,x));
  }
  function workoutHold(row,history){
    const candidates=(history||[]).filter(x=>['gps','healthkit','healthconnect'].includes(x.quelle)&&
      ['verified','pending','review'].includes(x.status)&&x.zeit>0&&
      (x.quelle!=='gps'||(!row.indoor&&!x.indoor)));
    const same=candidates.filter(x=>sameWorkout(row,{beginn:x.am,ende:new Date(Date.parse(x.am)+x.zeit*1000)}));
    // Ein später Uhrenstart kann fast die gesamte GPS-Zeit abdecken. Solche
    // Fälle weder als sicheren Treffer quittieren noch als neuen Lauf werten.
    const conflicts=candidates.filter(x=>!same.includes(x)&&overlappingWorkout(row,{beginn:x.am,ende:Date.parse(x.am)+x.zeit*1000}));
    if(conflicts.length)return {review:true,conflicts,text:'Zeitfenster überschneiden sich. Kein zweiter Import. Bei Fragen hilft die Spielleitung.'};
    if(same.some(x=>x.status!=='verified'))return {pending:true,text:'Lauf bereits in Prüfung'};
    if(same.some(x=>x.quelle!=='gps'))return {text:'Lauf bereits erfasst'};
    if(same.length>1)return {review:true,text:'Mehrere GPS-Aufnahmen · bitte mit der Spielleitung klären.'};
    return same.length?{text:'Handy-GPS bereits erfasst'}:null;
  }
  function pendingWatch(row,local){
    if(!row.indoor&&local.freeUnreadable)return 'Free Run nicht lesbar. Outdoor-Import zum Schutz vor Doppelwertung angehalten.';
    if(freeOverlap(row,local))return 'Überschneidung mit Free Run · keine Challenge-Wertung';
    if(pendingGps(row,local))return local.some(x=>x.phase!=='queued'&&pendingGps(row,[x]))
      ?'Handy-Lauf noch offen. Nach dem Abschluss erneut vergleichen.':'Handy-GPS wartet auf Übertragung';
    if(row.extern&&local.some(x=>x.phase==='queued'&&!x.abgelehnt&&x.data.quelle===row.quelle&&x.data.extern===row.extern))return 'Bereits zur Übertragung vorgemerkt';
    if(local.some(x=>x.phase==='queued'&&!x.abgelehnt&&['healthkit','healthconnect'].includes(x.data?.quelle)&&overlappingWorkout(row,x.data)))return 'Für diesen Zeitraum ist bereits ein Lauf vorgemerkt';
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
      let count=0,review=false,freeUnreadable=false;
      for(const row of data.runs||[]){
        const id=row.quelle+'/'+row.extern;
        if(!row.extern||seen.has(id))continue;
        if(!local){
          local=await watchContext(uid,c);
          if(!permitted())return count;
          if(seen.has(id))continue;
        }
        if(!row.indoor&&local.freeUnreadable){freeUnreadable=true;continue;}
        if(freeOverlap(row,local)||pendingGps(row,local))continue;
        if(pendingWatch(row,local))continue;
        const history=d?.id===c?d.meine:snapshot.meine;
        // Eine inzwischen offene Prüfung hat Vorrang vor einem alten GPS-Treffer.
        const currentHold=workoutHold(row,history);
        const match=laufAbgleich(row,history)||(!currentHold&&laufAbgleich(row,snapshot.meine));
        const hold=currentHold||workoutHold(row,snapshot.meine);
        if(hold?.pending)continue;
        if(hold?.review||match?.gleich===false){review=true;continue;}
        if(match){seen.add(id);continue;}
        if(hold)continue;
        if(otherRecording(row,data.runs)){review=true;continue;}
        await T.enqueue(c,row,uid);
        local=null;count++;seen.add(id);
      }
      if(permitted())localStorage.setItem(healthKey(uid,c),JSON.stringify({mitglied_seit:membership,since:cfg.since,checked:Date.now(),seen:[...seen],review,freeUnreadable}));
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
    const runde=d;
    if(lockerAbruf.has(runde)){
      const bestand=await lockerAbruf.get(runde);
      if(d!==runde||me()!==uid||!dlg.open||!d.darf||!d.teilnahme||d.jugendschutz)return;
      if(!bestand)throw new Error('Teilnahmezeitraum nicht verfügbar. Bitte erneut laden.');
      locker=bestand;
    }
    const from=Math.floor(Math.max(Date.parse(d.start),Date.parse(membership||d.start),Date.parse(locker?.option?.seit||d.start))/1000);
    const to=Math.floor(Math.min(Date.now(),Date.parse(d.ende))/1000);
    if(!Number.isFinite(from)||!Number.isFinite(to)||from>to)throw new Error('Im Teilnahmezeitraum liegen noch keine Trainings.');
    const initialOption=autoOption(uid,challenge);
    let enabled=!!initialOption,enabledSince=initialOption?.since;
    // Zwischen Uhrenabfrage und Bestätigung kann ein anderes Fenster schon fertig sein.
    // Dann ist die Warteschlange wieder leer und die Serverliste noch unverändert.
    const known=new Set(Array.isArray(initialOption?.seen)?initialOption.seen:[]);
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
    const holds=runs.map(r=>workoutHold(r,d.meine));
    const localHold=runs.map(r=>pendingWatch(r,local));
    const waiting=runs.map((r,i)=>localHold[i]||holds[i]?.text);
    const entries=runs.map((r,i)=>{
      const source=sourceName(r.quelle);
      const m=matches[i],label=source+' · '+date(r.beginn)+' · '+km(r.meter)+' km · '+clock(r.sekunden)+' · '+(r.indoor?'Indoor':'Outdoor');
      if(!localHold[i]&&holds[i]?.conflicts){
        return watchComparison(r,holds[i].conflicts,waiting[i]);
      }
      if((!m||localHold[i]||holds[i]?.pending||holds[i]?.review)&&waiting[i])return '<p>'+esc(label)+'<br>'+esc(waiting[i])+'</p>';
      if(!m){
        if(runs.length===2&&otherRecording(r,runs)&&!matches[1-i]&&!waiting[1-i]){
          return check('training'+i,label+' · Nur eine Aufnahme auswählen',false);
        }
        const konflikte=[];
        runs.forEach((other,j)=>{
          if(i!==j&&!matches[j]&&!waiting[j]&&overlappingWorkout(r,other))konflikte.push(j+1);
        });
        const hinweis=konflikte.length?' · Überschneidung mit Nr. '+new Intl.ListFormat('de').format(konflikte.map(String)):'';
        return check('training'+i,(hinweis?'Nr. '+(i+1)+' · ':'')+label+hinweis,false);
      }
      const vergleich='Handy-GPS · '+km(m.gps)+' km';
      return '<p>'+esc(label)+'<br>'+esc(vergleich)+(m.gleich?' · bereits gewertet':' · Strecke weicht ab. Bitte mit der Spielleitung klären.')+'</p>';
    }).join('');
    const parallelImport=(row,option)=>{
      if(!Array.isArray(option?.seen))return false;
      const added=new Set(option.seen.filter(id=>!known.has(id)));
      return added.size>0&&runs.some(x=>x.extern&&added.has(x.quelle+'/'+x.extern)&&(x===row||overlappingWorkout(row,x)));
    };
    const completed=new Set();
    const selectable=runs.some((_,i)=>!matches[i]&&!waiting[i]);
    const popup=sheet('Läufe vergleichen','<p>'+(runs.length?(selectable?'Wähle je Lauf eine Aufnahme zur Vereinsprüfung.':'Keine weiteren Läufe zum Importieren.'):'Für deinen Teilnahmezeitraum wurden noch keine Lauftrainings gefunden. Prüfe die Trainingsfreigabe. '+uhrQuellen())+'</p>'+entries+
      check('automatisch','Neue Lauftrainings auf diesem Gerät beim nächsten Online-Aufruf automatisch übernehmen',enabled),async selected=>{
      // Freigabe entziehen bleibt auch während eines laufenden Abgleichs möglich.
      if(!runs.some((_,i)=>selected['training'+i]))return apply(selected);
      const busy=()=>{throw new Error('Ein Abgleich läuft bereits. Bitte danach erneut vergleichen.')};
      if(autoWork)return busy();
      const transfer=()=>apply(selected);
      const pending=navigator.locks?.request
        ?navigator.locks.request(healthKey(uid,challenge),{ifAvailable:true},lock=>lock?transfer():busy())
        :transfer();
      autoWork=pending;
      try{return await pending}finally{if(autoWork===pending)autoWork=null}
    },'Auswahl übernehmen');
    async function apply(selected){
      if(!current()||popup&&!popup.open)throw new Error('Bitte öffne den Uhrenimport erneut.');
      const chosen=runs.filter((r,i)=>!matches[i]&&!waiting[i]&&selected['training'+i]&&
        ![...completed].some(done=>done===r||overlappingWorkout(r,done)));
      if(chosen.some(r=>otherRecording(r,chosen)))throw new Error('Die Aufnahmen überschneiden sich. Wähle nur eine aus.');
      const latest=await queuedRuns();
      if(!current())throw new Error('Bitte öffne den Uhrenimport erneut.');
      const latestOption=autoOption(uid,challenge);
      if(!!latestOption!==enabled||latestOption?.since!==enabledSince)
        throw new Error('Der automatische Import wurde geändert. Öffne den Vergleich erneut.');
      if(chosen.some(r=>parallelImport(r,latestOption)||pendingWatch(r,latest)||workoutHold(r,d.meine)||laufAbgleich(r,d.meine)))throw new Error('Ein Lauf ist inzwischen erfasst. Öffne den Vergleich erneut.');

      if(!chosen.length&&!selected.automatisch&&!enabled&&matches.length&&matches.every((m,i)=>m||waiting[i])){msg('Keine weiteren Läufe importiert.');return;}
      if(!chosen.length&&!selected.automatisch&&!enabled)throw new Error('Wähle ein Training oder den automatischen Import aus.');
      if(me()!==uid||d?.mitglied_seit!==membership)throw new Error('Deine Teilnahme hat sich geändert. Bitte öffne den Uhrenimport erneut.');
      if(selected.automatisch&&!enabled){
        const since=Date.now();
        localStorage.setItem(healthKey(uid,challenge),JSON.stringify({mitglied_seit:membership,since,seen:[]}));
        enabled=true;enabledSince=since;
      }else if(!selected.automatisch&&enabled){
        localStorage.removeItem(healthKey(uid,challenge));
        enabled=false;enabledSince=undefined;
      }
      let localId;
      const before=completed.size;
      try{
        for(const [index,r] of chosen.entries()){
          if(index){
            if(popup&&!popup.open)return;
            const updated=await queuedRuns();
            if(popup&&!popup.open)return;
            if(!current())throw new Error('Teilnahme geändert. Öffne den Uhrenimport erneut.');
            if(parallelImport(r,autoOption(uid,challenge,membership))||pendingWatch(r,updated)||workoutHold(r,d.meine)||laufAbgleich(r,d.meine))throw new Error('Ein weiterer Lauf ist inzwischen erfasst. Öffne den Vergleich erneut.');
          }
          localId=await T.enqueue(challenge,r,uid);
          completed.add(r);
          if(popup&&!popup.open)return;
          if(!current())throw new Error('Teilnahme geändert. Öffne den Uhrenimport erneut.');
          runs.forEach((other,i)=>{
            if(other!==r&&!overlappingWorkout(r,other))return;
            const input=popup?.querySelector('[name="training'+i+'"]');
            if(!input)return;
            input.checked=false;input.disabled=true;
            input.closest('label')?.append(other===r?' · Übernommen':sameWorkout(r,other)?' · Gleicher Lauf':' · Zeitüberschneidung');
          });
        }
      }catch(error){
        const done=completed.size-before;
        if(!done||!current())throw error;
        throw new Error(done+' von '+chosen.length+' Läufen übernommen. '+error.message);
      }
      if(!current())return;
      if(selected.automatisch){
        const config=autoOption(uid,challenge,membership);
        if(config&&config.since===enabledSince&&(chosen.length||!!config.freeUnreadable!==!!latest.freeUnreadable)){
          // Auch die alternative Aufnahme überspringen, bis die Serverliste aktualisiert ist.
          const seen=new Set(Array.isArray(config.seen)?config.seen:[]);
          for(const row of runs){
            if(row.extern&&[...completed].some(x=>x===row||sameWorkout(x,row)))seen.add(row.quelle+'/'+row.extern);
          }
          const review=runs.some((row,i)=>matches[i]?.gleich===false||holds[i]?.review||(!matches[i]&&!waiting[i]&&!seen.has(row.quelle+'/'+row.extern)&&otherRecording(row,runs)));
          localStorage.setItem(healthKey(uid,challenge),JSON.stringify({...config,seen:[...seen],review,freeUnreadable:!!latest.freeUnreadable}));
        }
      }
      if(chosen.length===1)lastReceipt={owner:uid,c:challenge,id:localId,source:chosen[0].quelle,start:chosen[0].beginn};
      msg(chosen.length?chosen.length+' Training'+(chosen.length===1?'':'s')+' übernommen.':selected.automatisch?'Automatischer Uhrenimport eingeschaltet.':'Automatischer Uhrenimport ausgeschaltet.');
    }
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
      if(stopped||!validRun())return;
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
    if(!validRun()||!activePeriod(d)){await close();return;}
    sub=sheet('Laufband verbunden','<p>Starte das Training am Laufband. Gemessen wird ab dem ersten Distanzwert.</p><strong class="p696-band">Warte auf Distanz …</strong>',async()=>{
      if(!validRun()||!last||last.m<=first.m)throw new Error('Es liegt noch keine Trainingsdistanz vor.');
      const stand=navigator.onLine?await rpc('p696_stand',{c}):d;
      if(!validRun()||!sub?.open||stand?.id!==c||stand.mitglied_seit!==membership||!activePeriod(stand,first.t)||!activePeriod(stand,last.t)||!activePeriod(stand))throw new Error('Das Laufbandtraining liegt außerhalb deiner laufenden Teilnahme.');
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
  const NEBEN_WARTEN=6000,lockerAbruf=new WeakMap();
  async function refresh(id=d?.id){
    const seq=++tabGeneration,uid=me(),isCurrent=()=>seq===tabGeneration&&me()===uid&&dlg?.open;
    if(!navigator.onLine&&d?.teilnahme&&d.darf&&d.id===id){queue=await reloadQueue(uid,id);if(isCurrent()){offline=true;laedt=false;if(!spielRunde()||tab!=='team')tab='lauf';render();live();}return;}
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
    // Kein zweiter Tabellenabruf. Nur die gerade autorisierte Runde darf die Vorschau füllen.
    const preview=html=>{
      if(!isCurrent()||tab!=='team'||!member||next.jugendschutz||!html)return;
      const slot=dlg.querySelector('[data-laden] .p696sp-ladezahl');
      if(slot)slot.outerHTML=html;
    };
    const club=()=>(member||tab==='admin'&&next.admin)&&typeof P696Club!=='undefined'?P696Club.refresh(next):null;
    const feedBereit=member&&!d&&tab==='team'?()=>{
      if(me()===uid&&dlg?.open&&d===next&&tab==='puls'&&!offline&&dlg.querySelector('[data-feed-laden]')){render();live();}
    }:null;
    // Alte Teilnehmerfotos vor dem separaten, rein flüchtigen Leitungsabruf verwerfen.
    if(!member)forgetStand(uid,next.id);
    const game=spielt?P696Spiel.refresh(next,()=>{if(isCurrent())ladeSchritt();},preview,feedBereit,isCurrent):null;
    // Spielpacks kommen aus „start“. Der alte Locker liefert nur Zusatzdaten für spätere Aktionen.
    const bestand=neben(member?rpc('p696_locker',{c:next.id,aktion:'stand',p:{}}):null);
    if(spielt&&member)lockerAbruf.set(next,bestand);
    const spaeter=lockerAbruf.has(next)&&tab==='team'&&!d;
    const [nextLocker,nextAdmin,nextQueue,nextPhotos,nextScores,nextRules,nextSeason,adminSeason,nextWeek,teamStand]=await Promise.all([
      spaeter?null:bestand,
      tab==='admin'&&next.admin?rpc('p696_verwalten',{c:next.id,art:'liste',p:{}}):null,
      // Die Spielrunde verwendet ihre eigene Fotoliste mit separater Freigabe.
      reloadQueue(uid,next.id),neben(member&&!spielt?rpc('p696_fotos',{c:next.id}):null),member&&!next.jugendschutz&&!spielt?rpc('p696_wertungen',{c:next.id}):{},  // Wertungen und Wochenitems mit XP gibt es in Spielrunden nicht
      tab==='admin'&&next.admin&&!spielt?rpc('p696_locker',{c:next.id,aktion:'itemregeln',p:{}}):null,
      neben(member||next.admin?rpc('p696_abschluss',{c:next.id,aktion:'stand',p:{}}):null),
      tab==='admin'&&next.admin?rpc('p696_abschluss',{c:next.id,aktion:'verwaltung',p:{}}):{},
      member&&!spielt?weekAct(next.id,'stand'):null,
      neben(next.darf||next.admin?rpc('p696_teamstand',{c:next.id}).catch(()=>null):null)
    ].map(zaehl).concat(game,spielt?neben(club()):null));
    if(!isCurrent())return;
    // In Spielrunden laden die drei Teile gleichzeitig, sonst wie bisher nacheinander
    if(!spielt){await club();if(!isCurrent())return;await gemeinsamLaden(next).catch(()=>{});}
    if(!isCurrent())return;
    const gleich=d?.id===next.id,alteSeason=gleich?season||{}:{},alterStand=spielt&&gleich?d.stand:null;
    if(d?.id!==next.id)fixMessage='';
    laedt=false;
    d=next;d.stand=challengeStand(d,teamStand||alterStand);farbe(dlg,d.stand);teamTicker();week=nextWeek;locker=nextLocker;admin=nextAdmin;season=nextSeason||alteSeason;if(admin){admin.itemregeln=nextRules;admin.stufen=adminSeason?.belohnungen||[];}queue=nextQueue;photos=nextPhotos||{};scores=nextScores||{};offline=false;
    if(spaeter)bestand.then(wert=>{
      if(d===next&&isCurrent())locker=wert;
    });
    if(pendingReceipt&&pendingReceipt.owner===uid&&pendingReceipt.c===next.id&&next.meine?.some(row=>row.id===pendingReceipt.serverId))pendingReceipt=null;
    updateRunNotice();
    if(member)rememberStand(uid);
    render();live();
  }
  let pulseNavigation=null;
  function dismissRunTools(event,dialog){
    if(event.target!==dialog)return false;
    const toggle=dialog.querySelector('.rc-live-more>button[aria-expanded="true"],.fr-live-toggle[aria-expanded="true"]');
    if(!toggle)return false;
    const tools=dialog.querySelector('#'+toggle.getAttribute('aria-controls'));
    if(!tools)return false;
    event.preventDefault();
    tools.inert=true;
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
    return true;
  }
  async function click(e){
    const toggler=e.target.closest('.rc-live-more>button');
    if(toggler){
      const drawer=toggler.nextElementSibling;
      drawer.inert=!drawer.inert;
      toggler.setAttribute('aria-expanded',String(!drawer.inert));
      return;
    }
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
      if(cmd==='club-retry'&&offline){
        if(!navigator.onLine){msg('Noch offline.');return;}
        await refresh(d.id);return;
      }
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
        btn.closest('details')?.removeAttribute('open');
        const target=['collection','boxes','trophies'].includes(id)&&dlg.querySelector('#p696'+id+' h3');
        if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}return;
      }
      if(cmd==='monat'){
        month=moveMonth(month,id==='weiter'?1:-1);const old=dlg.querySelector('#p696calendar');old.outerHTML=calendar(verified());
        const nav=dlg.querySelector('[data-go="monat/'+id+'"]:not(:disabled)')||dlg.querySelector('#p696calendar button:not(:disabled)');nav?.focus();return;
      }
      if(cmd==='laufwechsel'){await open(T.state().run?.c,'lauf');return;}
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
        const r=T.state().run;
        if(!r)return;
        msg('Lauf wird gespeichert …');
        await T.finish(()=>{
          if(!runCurrent())return;
          // Der Wechsel in die lokale Warteschlange kann den Button neu zeichnen.
          const save=dlg.querySelector('[data-go="fertig"]');
          if(save){save.disabled=true;save.setAttribute('aria-busy','true')}
          msg('Auf diesem Gerät gesichert. Übertragung läuft …');
        });
        if(!runCurrent())return;
        if(r&&T.entfernt(r.id)){lastReceipt=null;msg(ENTFERNT[T.entfernt(r.id)]);}
        else if(r){lastReceipt={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn};msg(T.receiptFor(r.id,r.c)?'Lauf gespeichert.':LOCAL_RUN_NOTICE);}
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
      if(cmd==='reagiere')await act('reaktion',{id,wert:P696Gemeinsam.takeReaction(btn)||'👍'});
      if(cmd==='kommentar'){
        const input=btn.closest('.rc-comment')?.querySelector('input');
        await act('kommentar',{id,wert:f['text'+id]});
        if(input?.value===f['text'+id])input.value='';
      }
      if(cmd==='moderieren')await manage('kommentar_entfernen',{id});
      if(cmd==='pulsewahl'){await rpc('p696_pulsewahl',{c:d.id,aktiv:!!f.pulseaktiv});msg('Freigabe gespeichert.');}
      if(cmd==='einstellungen')await act(cmd,{teilen:!d.jugendschutz&&!!f.teilen,foto:!d.jugendschutz&&!!f.foto,pack:!d.jugendschutz&&!!f.pack,wochenziel:Number(f.wochenziel)});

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
          const closed=locker.boxen.filter(x=>!x.offen&&!x.getauscht&&x.gueltig&&!String(x.grund).startsWith('distanz/')&&x.chancen?.modus==='zufall');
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
        const r=await manage('detail',{id});const {path,gaps}=E.reviewMap(r.raw||[]);
        const runner=admin.pruefen.find(x=>x.id===id)?.name||'';
        const breaks=gaps.length/2;
        const markers=gaps.map(([x,y])=>'<circle cx="'+(150+x).toFixed(1)+'" cy="'+(70+y).toFixed(1)+'" r="3.5"/>').join('');
        const chart=path?'<svg class="p696-map" role="img" viewBox="0 0 300 140" aria-label="Private GPS-Spur"><path d="'+path+'"></path>'+markers+'</svg>'+(breaks>0?'<p class="p696sp-leise">'+(breaks===1?'1 Unterbrechung':breaks+' Unterbrechungen')+' in der GPS-Spur</p>':''):'<p>Keine durchgehenden GPS-Punkte verfügbar.</p>';
        const history=(r.protokoll||r.pruefungen||[]).map(x=>'<p>'+date(x.am)+' · '+stateLabel(x.nachher)+' · '+km(x.neue_meter)+' km · '+esc(x.grund)+'</p>').join('');
        sheet('Lauf prüfen','<b>'+esc(runner)+'</b><p>'+esc(sources[r.quelle]||r.quelle)+' · '+(r.indoor?'Indoor':'Outdoor')+'</p><p>'+date(r.beginn)+' bis '+date(r.ende)+'</p><div class="p696-stats rc-review-stats">'+stat(km(r.messmeter??r.meter),'km gemessen')+stat(km(r.meter),'km gewertet')+stat(clock(r.sekunden),'Laufzeit')+'</div>'+chart+
          '<p>'+esc(r.gruende.join(' · ')||'Kein automatischer Prüfhinweis.')+'</p>'+splitsTable(r)+(typeof r.foto==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.foto)?'<img class="p696-beleg" src="'+r.foto+'" alt="Foto vom Laufband-Display">':'')+(history?'<details><summary>Frühere Entscheidungen</summary>'+history+'</details>':'')+
          field('Gewertete Distanz in Metern','meter',r.meter,'number','min="0" max="200000" required')+
          select('Wertung','status',[['review','In Prüfung'],['verified','Bestätigen'],['rejected','Ablehnen']],r.status)+field('Begründung','grund','','text','required minlength="3" maxlength="500"'),p=>manage('pruefen',{id,...p}));return;
      }
      await refresh();
    }catch(error){
      if(pending)pending.target=null;
      if(runCurrent()){
        const retry=cmd==='fertig'&&btn.matches('.primary')&&T.state().run?.phase==='paused'&&
          (error.code==='LOCAL_STORE_FAILED'||error.name==='QuotaExceededError');
        if(retry)btn.textContent='Erneut speichern';
        msg(retry?'Speichern fehlgeschlagen. Lauf offen lassen und Speicherplatz prüfen.':error.message||'Die Anfrage ist fehlgeschlagen.');
      }
    }
    finally{
      busy=false;btn.disabled=false;btn.removeAttribute('aria-busy');pulseNavigation=null;
      if(pendingReceipt)scheduleReceipt();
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
  function runAtEntry(run,initialTab){
    if(!run||initialTab!=='team'||run.free)return false;
    return T.state().active||run.phase==='recording'&&Date.now()<T.recordingLimit(run);
  }
  // Alte Direktlinks und Gerätecaches dürfen den Club nicht auf die
  // ausgeblendete Projekt- oder Testrunde festlegen. Der Server wählt die
  // sichtbare Runde für das aktuelle Konto, auch für Jugend und Leitung.
  function retiredClub(id){
    return id==='00000000-0696-4000-8000-000000000001'||id==='00000000-0696-4000-8000-000000000003';
  }
  async function open(id,initialTab='team'){
    if(initialTab==='team'&&retiredClub(id))id=null;
    if(!me())return;
    if(!dlg){dlg=document.createElement('dialog');dlg.className='p696';dlg.setAttribute('aria-label','696 Run Club');document.body.appendChild(dlg);eingabe(tastatur);
      dlg.addEventListener('close',event=>{
        if(event.target===dlg){pendingReceipt=null;clearTimeout(retryRefresh)}
        else if(pendingReceipt)scheduleReceipt();
      },true);
      dlg.addEventListener('close',()=>{stopPrivate?.();stopPrivate=null;clearTimeout(setupTimer);stopGpsWatch?.();stopGpsWatch=null;stopLesefeed();fixMessage='';if(typeof P696Gemeinsam!=='undefined')P696Gemeinsam.stop();});
      // Das oberste Menü zuerst schließen. Unterdialoge behalten ihr eigenes Zurück.
      const openOptions=()=>dlg.querySelector(':scope > header .rc-options[open]');
      dlg.addEventListener('cancel',e=>{
        if(dismissRunTools(e,dlg))return;
        const menu=openOptions();
        if(e.target!==dlg||!menu)return;
        e.preventDefault();
        menu.open=false;
        menu.querySelector('summary').focus({preventScroll:true});
      });
      dlg.addEventListener('toggle',e=>{
        const profile=e.target;
        if(!profile.open||!profile.matches('.p696-ranks .svBuddy'))return;
        const row=profile.closest('li'),nav=dlg.querySelector('nav');
        if(row&&row.getBoundingClientRect().bottom>(nav?.getBoundingClientRect().top||innerHeight)){
          row.scrollIntoView({block:'center',behavior:'instant'});
        }
      },true);
      dlg.addEventListener('click',e=>{
        const menu=openOptions();
        if(menu&&!menu.contains(e.target))menu.open=false;
      },true);
      dlg.onclick=click;dlg.onchange=e=>{const el=e.target;
       if(el.name==='strecke'){course=Number(el.value);const route=window.P696RunMap?.routes[course];if(route)dlg.querySelector('#p696course').innerHTML=runMap(route.points);return;}
       if(el.name==='hoeren'||el.name==='vibrieren'){inputCache.set(el.name,el.checked);T.feedback(!!inputCache.get('hoeren'),!!inputCache.get('vibrieren'));}
       if(['rang','zeit','modus','mannschaft'].includes(el.name)){if(el.name==='rang')filter=el.value;if(el.name==='zeit')period=el.value;if(el.name==='modus')mode=el.value;if(el.name==='mannschaft')teamFilter=el.value;const old=el.closest('section');const tmp=document.createElement('div');tmp.innerHTML=podium();const filters=tmp.querySelector('.rc-filters');if(filters)filters.open=true;old.replaceWith(tmp.firstElementChild);dlg.querySelector('[name='+el.name+']')?.focus();}};
    }
    if(dlg.open&&viewOwner===me()&&dlg.querySelector('.p696-sheet[open]'))return;
    const seq=++openGeneration,uid=me();++tabGeneration;viewOwner=uid;
    if(!dlg.open)dlg.showModal();
    const current=()=>seq===openGeneration&&uid===me()&&dlg.open;
    if(typeof P696Spiel!=='undefined')ladeBild(0);
    else{
      dlg.classList.remove('p696spiel');
      dlg.innerHTML='<header><b>696 RUN CLUB</b><button type="button" aria-label="Schließen">×</button></header><div data-laden-alt style="background:#15202c url(partner/laufkurve.webp) right center/cover;border-radius:18px;padding:90px 20px 20px;color:white"><strong style="font:32px Anton,system-ui;text-shadow:0 2px 6px black">LAUFCHALLENGE</strong><p role="status">Laufchallenge wird geladen</p></div>';
      dlg.querySelector('button').onclick=()=>dlg.close();
    }
    gpsGeprueft='';anleitungStatus=null;fixMessage='';notice='';tab=initialTab;month='';course=0;week=null;d=null;locker=null;admin=null;photos={};scores={};season={};queue=[];offline=false;
    const cached=cachedStand(uid);
    async function localView(activeRun){
      const eigener=activeRun&&(cachedStand(uid,activeRun.c)||{id:activeRun.c,name:'Eigener Lauf',teilnahme:true,darf:true,spielrunde:activeRun.spiel===true});
      const cachedClub=cachedStand(uid,id);
      const snapshot=initialTab==='team'&&!retiredClub(cachedClub?.id)&&(cachedClub?.spielrunde||cachedClub?.spiel)?cachedClub:eigener||cachedClub;
      // Offline bleibt nur die eigene Aufzeichnung erreichbar, nie eine alte Rangliste.
      if(initialTab==='team'&&retiredClub(snapshot?.id)&&snapshot?.id!==activeRun?.c)return false;
      if(!snapshot?.id||!current())return false;
      const rows=await reloadQueue(uid,snapshot.id);
      if(!current())return false;
      d=snapshot;queue=rows;photos={};locker=null;admin=null;offline=true;
      tab=spielRunde()&&initialTab==='team'?'team':'lauf';
      render();live();return true;
    }
    try{
      await T.recover(id||cached?.id);if(!current())return;
      const savedRun=T.state().run;
      const activeRun=savedRun?.free&&savedRun.phase==='paused'&&id&&id!==savedRun.c&&navigator.onLine?null:savedRun;
      if(activeRun?.free&&initialTab!=='team'){dlg.close();await freeOpen();return;}
      // GPS läuft unabhängig von der Navigation weiter. Der Club bleibt der Einstieg.
      const resume=runAtEntry(activeRun,initialTab);
      if(!navigator.onLine)await localView(activeRun);
      if(!current())return;
      if(resume&&activeRun?.spiel)void T.weiter().catch(e=>{if(current())msg(e.message);});
      if(!navigator.onLine){if(!d)throw new Error('Öffne die Challenge einmal mit Internetverbindung.');return;}
      await refresh(id||null);if(!current()||!d)return;
      const imported=await syncWatch(d).catch(e=>{if(current())msg(e.message);return 0;});
      if(queue.some(r=>r.phase==='queued'||T.doppelt(r))||imported){await T.sync();if(current())await refresh(d.id);}
    }catch(error){
      if(!current())return;
      if(laedt){laedt=false;if(d&&offline){render();live();}}
      if(cached&&!d&&(!navigator.onLine||/fetch|netw|verbindung|offline/i.test(error.message)))await localView(T.state().run);
      if(!current()||dlg.querySelector('[data-local-club]'))return;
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
      if(x?.stand)x.stand=challengeStand(x,x.stand);
      if(x?.jugendschutz){remove();return;}
      const manage=role()==='admin'&&x?.admin===true;
      const banner=(manage||x?.darf===true)&&x.start&&karteBis(x)>Date.now();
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
          hub.innerHTML='<header><div><strong><i aria-hidden="true"></i>696 Run Club</strong></div><button type="button" aria-label="Schließen">×</button></header><button type="button" class="fr696-winter"><small>LAUFCHALLENGE</small><strong>Challenge</strong><run-endspurt ende="'+esc(x.ende)+'"></run-endspurt><span>→</span></button>';
          hub.querySelector('header button').onclick=()=>hub.close();
          hub.querySelector('.fr696-winter').onclick=()=>{hub.close();if(me()===uid)void open(x.id)};
          const freeCard=freeBanner();
          if(run?.free&&run.phase==='paused')freeCard.querySelector('strong').textContent='Free Run auswerten';
          freeCard.querySelector('small').textContent=run?.free&&run.phase==='paused'?'DEIN LAUF':'JEDERZEIT';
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
            label.textContent=sec>0?'START IN '+(sec>=86400?Math.floor(sec/86400)+' T ':'')+[Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':'):'TEAMWERTUNG';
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
        let latest=await rpc('p696_stand',{c:null});
        const winter='00000000-0696-4000-8000-000000000002';
        if(valid()&&latest?.spiel!==true&&latest&&!latest.jugendschutz&&latest.id!==winter&&latest.wahl?.some(w=>w.id===winter)){
          const spiel=await rpc('p696_stand',{c:winter}).catch(()=>null);
          if(spiel?.id===winter&&spiel.spiel===true&&!spiel.jugendschutz&&(spiel.darf||spiel.admin)&&Date.parse(spiel.ende)>Date.now())latest=spiel;
        }
        if(!valid())return;
        let social,spaet=null,ohneStand=false;
        if(latest?.id&&(latest.darf===true||latest.admin===true&&role()==='admin')){
          const alt=homeModel?.id===latest.id?homeModel.stand||null:null;
          // Der bestätigte Zugang genügt. Die Kilometerzahl ist optional.
          if(!el&&latest.spiel)show({...latest,stand:null,standFehlt:true});
          const team=rpc('p696_teamstand',{c:latest.id}).catch(e=>{ohneStand=voruebergehend(e);return ohneStand?alt:null;});
          if(host.dataset.bereich!=='orga')social=gemeinsamLaden(latest).catch(()=>{});
          // Auf den Kilometerstand wartet die Karte höchstens kurz, er kommt sonst nach
          let offen=true;void team.finally(()=>{offen=false;});
          await Promise.race([team,new Promise(fertig=>setTimeout(fertig,HOME_WARTEN))]);
          spaet=offen?team:null;latest.stand=spaet?alt:await team;if(!spaet&&!latest.stand)ohneStand=true;latest.standFehlt=!!spaet||ohneStand;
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
          stand=challengeStand(latest,stand);latest.stand=stand;latest.standFehlt=ohneStand;
          if(!stand)ohneStand=true;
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
  window.svzLaufDirekt=(data,owner)=>{
    if(!owner||owner!==me())return false;
    const c=data[0].data.challenge,fall=f=>data.some(m=>m.data.fall===f);
    const ziel=fall('gestrichen')?'puls':fall('duell')?'tabelle':'team';
    if(ziel==='puls')P696Spiel.meineZeigen?.(c);else if(ziel==='tabelle')P696Spiel.duellZeigen?.(c);
    void open(c,ziel).catch(()=>{if(owner===me())msg('Run Club konnte nicht geöffnet werden.')});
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
      const {started,ended}=JSON.parse(raw),now=Date.now();
      if(Number.isSafeInteger(started)&&started>0&&started<=now&&now-started<86400000&&
          Number.isSafeInteger(ended)&&(ended===0||ended>=started&&ended<=now)&&
          !history.some(x=>x.manual&&x.id===started))return {started,ended};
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
  async function freeOpen(junior=false,source){
    const uid=me(),isKid=()=>typeof jkIstKind==='function'&&jkIstKind()||!!window.__SVBC_USER?.jugend_spieler;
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
    try{history=readFreeHistory(true)}catch{}
    if(junior){
      const resume=juniorTimer(uid,history);
      if(resume)({started,ended}=resume);
    }
    function saveTimer(){
      try{sessionStorage.setItem(juniorTimerKey(uid),JSON.stringify({started,ended}))}
      catch{clearJuniorTimer(uid);say('Stoppuhr nur hier verfügbar. Lass die Ansicht bis zum Speichern offen.')}
    }
    const goalKey='sv696/week-goal/v1/'+uid;
    let goal=0;
    try{
      const stored=Number(localStorage.getItem(goalKey));
      if(Number.isSafeInteger(stored)&&stored>0)goal=stored;
    }catch{}
    freeDialog=modal;modal.className='p696 fr696-view';modal.setAttribute('aria-label','Free Run');
    modal.innerHTML='<header><b>696 RUN CLUB</b><button type="button" aria-label="Schließen" data-go="close">×</button></header><div class="p696-body"><div class="fr-hero"><h2>Free Run</h2><span>Außerhalb der Challenge</span></div><p class="fr-notice" role="status" aria-atomic="true"></p><div data-free></div></div>';
    document.body.append(modal);modal.showModal();
    const area=modal.querySelector('[data-free]'),notice=modal.querySelector('.fr-notice');
    const say=t=>{
      notice.textContent=t;
      if(t&&valid())notice.scrollIntoView({block:'nearest'});
    };
    const distanceError='Strecke fehlt oder ist ungültig. Bitte bis 300 km eingeben.';
    function enteredMeters(field){
      const value=field.value.trim().replace(',','.');
      if(!/^(?:[0-9]+(?:\.[0-9]{1,3})?|\.[0-9]{1,3})$/.test(value))return 0;
      const meters=Math.round(Number(value)*1000);
      return meters<=300000?meters:0;
    }
    area.addEventListener('input',({target})=>{
      if(target.name!=='km'||!enteredMeters(target))return;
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
    let pulseSession=null;
    function bindPulseSession(run){
      const id=run?.free?run.id:null;
      if(id===pulseSession)return;
      pulseSession=id;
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
      return '<section class="fr-pulse-review"><section class="fr-pulse-head"><strong>'+pulseMean(seconds)+'</strong>'+(rows?'<span>HFmax '+max+' bpm</span>':'')+'</section><p>'+pulseCoverage(seconds)+'</p>'+rows+'</section>';
    }
    const stopPulse=()=>{pulse?.stop?.();pulse=null;pulseRun=null};
    function attachPulse(run=null){
      if(junior||typeof fwGurtPlugin!=='function'||typeof hzDirektPuls!=='function')return;
      const plugin=fwGurtPlugin(),slot=area.querySelector('[data-heart]');
      if(!plugin||!slot){stopPulse();return}
      if(pulseRun&&pulseRun!==run)stopPulse();
      pulseRun=run;
      if(!pulse){
        const receiving=()=>valid()&&!area.hidden&&(pulseRun?
          T.state().run===pulseRun&&pulseRun.phase==='recording':
          phase==='ready'&&(!T.state().active||T.state().run?.free&&waiting));
        pulse=hzDirektPuls(plugin,receiving,n=>{
          if(!pulseRun||!T.state().active||!receiving()||n<=0||n>=260){lastBeat=null;return}
          bindPulseSession(pulseRun);
          const at=Date.now(),dt=lastBeat?at-lastBeat.at:0;
          // Nur belegte Zeit zwischen zwei gültigen Bluetooth-Messungen desselben Laufs.
          if(dt>0&&dt<=3000&&lastBeat.run===pulseRun){
            beatArea+=dt*(lastBeat.n+n)/2;beatMs+=dt;
            // Jeder Messwert gilt bis zur zeitlichen Mitte zum Nachbarwert.
            // So entsteht beim Zonenwechsel keine ungemessene Zwischenzone.
            pulseTimes[lastBeat.n]+=dt/2;
            pulseTimes[n]+=dt/2;
          }
          lastBeat={at,n,run:pulseRun};
        },()=>{lastBeat=null});
        pulse.querySelector('summary').textContent='Live-Puls · Bluetooth';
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
      phase='ready';nav.hidden=!feedAccess;
      const hero=modal.querySelector('.fr-hero');
      const hasResult=finishedRun&&history.includes(finishedRun);
      const saved=hasResult&&!preparingNext;
      hero.classList.toggle('fr-arrived',!!saved);
      hero.querySelector('h2').textContent=saved?'Im Ziel':'Free Run';
      let caption=junior?'Stoppuhr · ohne GPS':'GPS';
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
        goalEditor+(history.length>3?action('historyView',fullHistory?'Nur die letzten 3 Läufe':'Alle '+history.length+' Läufe ansehen'):'')+sync+(recent.length?action('clear','Verlauf löschen'):'');
      const launch=action('go','Starten',!saved);
      const primary=saved?action('resultView','Lauf ansehen',true):launch;
      const more=(saved?action('prepareNext','Nächster Lauf'):hasResult?action('lastResult','Zum letzten Ergebnis'):'')+(!junior&&!saved?action('health','Health öffnen'):'')+options;
      area.innerHTML='<div class="rc-run-launch">'+primary+laufMenue(more,'fr-settings',settingsOpen)+'</div>'+(saved?'':'<p class="fr-tip">'+tip+'</p>')+goalProgress()+
        (!junior&&!saved?'<div data-heart></div>':'')+
        (!junior&&records?'<h3>Persönliche Bestzeiten</h3><div class="fr696-numbers fr-records">'+records+'</div><p>Ab 5 km · durchgehende GPS-Strecken inklusive Pausen</p>':'')+
        (recent.length?'<h3 data-run-history tabindex="-1">Deine Entwicklung</h3>'+freeWeekChart()+freeMonths(history,Date.now())+(history.length>1&&history.length!==freeWeek(history,Date.now()).count||history.length>3?'<p>'+fmt(history.reduce((a,x)=>a+x.m,0)/1000,2)+' km · '+history.length+' Läufe'+(recent.length<history.length?' · Letzte 3':'')+'</p>':'')+recent.map((x,index)=>'<details class="fr696-row"><summary><b>'+new Date(x.at).toLocaleDateString('de-DE')+' · '+freeKm(x.m)+' km</b>'+'<div><i style="width:'+Math.round(100*x.m/max)+'%"></i></div>'+clock(x.s)+(pace(x.m,x.s)==='–'?'':' · '+pace(x.m,x.s)+' min/km')+'</summary>'+[effort[x.e],mood[x.f]].filter(Boolean).map(y=>'<span class="fr-feeling">'+y+'</span>').join('')+'<p>'+new Date(x.at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr · '+(x.manual?'Stoppuhr':'GPS')+'</p>'+
          (!x.manual&&gapSummary(x)?'<p data-history-gaps>'+esc(gapSummary(x))+'</p>':'')+
          (saved&&finishCard?.item===x?finishCard.review:'')+freeSplits(x)+
          (x.manual?'':[1000,5000,10000].filter(k=>eligible696(x,k)).map(k=>'<p>Schnellste '+k/1000+' km · '+(Array.isArray(x.pb)&&x.pb.includes(k)?'<strong class="fr-pb">'+clock(x.best[k])+' PB</strong>':clock(x.best[k]))+'</p>').join(''))+
          (!junior&&x.manual===false&&typeof x.id==='string'&&x.id&&finishCard?.item.id!==x.id?action('historyPhoto/'+index,'696 Selfie'):'')+'</details>').join(''):'');
      if(!junior&&!feedAccess&&typeof P696Gemeinsam!=='undefined'&&P696Gemeinsam.freeFeed){
        area.querySelector('.fr-settings section').insertAdjacentHTML('beforeend','<details><summary>Meine Beiträge verwalten</summary><p>Entfernt deine Beiträge, Bilder und Reaktionen aus allen Free-Run-Teams. Dein persönlicher Verlauf bleibt erhalten.</p>'+action('eraseFeed','Alle Teambeiträge und Reaktionen löschen')+'</details>');
      }
      if(editor){
        area.querySelector('.fr-goal-edit').replaceWith(editor);
        editing?.focus({preventScroll:true});
      }else area.querySelector('[data-goal-km]').value=goal?String(goal/1000).replace('.',','):'';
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
          '<details class="fr-review"><summary>Lauf bewerten · optional</summary>'+choice('e','Belastung',effort)+choice('f','Gefühl danach',mood)+'</details>'+action('save','Lauf speichern',true)+pulseReview(r,s)+action('drop','Verwerfen'):
          '<div data-gps><p role="status"></p>'+(junior?'':'<span data-live-beat hidden></span>')+'</div>'+'<button type="button" class="p696-btn primary" data-go="end" aria-label="Lauf beenden"></button>'+(junior?'':'<button type="button" class="fr-live-toggle" aria-label="Laufoptionen" aria-expanded="false" aria-controls="fr-live-tools"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/></svg></button><div id="fr-live-tools" inert><div data-heart></div><div data-share></div><div data-screen></div></div>'));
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
        const values=junior?[clock(s)]:[freeKm(m),clock(s),pace(m,s)];
        metrics.querySelectorAll(junior?'h2':'b').forEach((el,i)=>{
          if(el.textContent!==values[i])el.textContent=values[i];
        });
      }
      if(!done){
        const gps=area.querySelector('[data-gps]');
        const status=gps.querySelector('p'),info=junior?'Stoppuhr läuft':gpsHinweis(r,active,signal);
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
    const ask=(text,no="Abbrechen",yes="Bestätigen")=>new Promise(resolve=>{
      const q=document.createElement('dialog');q.className='p696-sheet';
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
      if(e.target===modal&&(waiting||junior&&started&&!timerCanClose()))e.preventDefault();
    };
    modal.onclick=async ev=>{
      const btn=ev.target.closest('[data-go]');if(!btn||waiting||!valid())return;
      const cmd=btn.dataset.go,r=T.state().run;
      waiting=true;btn.disabled=true;say('');
      try{
        if(cmd==='close'){if(junior&&started&&!timerCanClose()){if(!await ask('Stoppuhr und Lauf verwerfen?'))return;clearJuniorTimer(uid)}modal.close();return}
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
        if(cmd==='syncOn'&&await ask('Ich willige ein, dass meine jeweils schnellste Zeit über 1, 5 und 10 km sowie der Zeitpunkt meiner Zustimmung im Konto gespeichert werden. Nur für mich, jederzeit hier löschbar.'))await reconcileBest('aktivieren');
        if(cmd==='syncOff'&&await ask('Kontozeiten löschen und Abgleich auf allen Geräten beenden? Lokale Läufe bleiben erhalten.'))await reconcileBest('loeschen');
        if(cmd==='syncRetry')await reconcileBest();
        if(cmd==='clear'&&await ask('Alle freien Läufe auf diesem Gerät löschen?')){localStorage.removeItem(key);history=[];finishCard=null;finishedRun=null;preparingNext=false;show()}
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
          if(junior){started=Date.now();saveTimer()}
          else{say('GPS wird gesucht …');await T.start({id:'free-run',free:true,spiel:true,darf:true,ende:new Date(Date.now()+86400000).toISOString()});finishCard=null;say('')}
          finishedRun=null;preparingNext=false;
        }
        if(cmd==='resume'&&r?.free)await T.weiter();
        if(cmd==='end'){
          if(!await ask('Lauf beenden?','Weiterlaufen','Beenden'))return;
          if(junior){
            if(!started||ended)return;
            ended=Date.now();saveTimer();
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
          item.manual=junior;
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
          const next=[item,...currentHistory.filter(x=>x.id!==item.id)].slice(0,100);
          try{localStorage.setItem(key,JSON.stringify(next))}
          catch(err){
            if(err?.name==='QuotaExceededError')throw Error('Speicher voll. Lass den Lauf offen, schaffe Platz und tippe erneut auf „Lauf speichern“.');
            throw Error('Speichern fehlgeschlagen. Lass den Lauf offen und prüfe den Gerätespeicher.');
          }
          history=next;finishedRun=item;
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
          say((junior?'Gespeichert · '+freeKm(m)+' km in '+clock(s)+'\u00a0min. ':'Gespeichert. ')+(similar?'Bei ähnlicher Strecke '+(delta===0?'gleiches Tempo.':Math.abs(delta)+' s/km '+(delta>0?'langsamer.':'schneller.'))+' ':'')+(beatMs>=5000?pulseMean(s)+' · '+pulseCoverage(s)+'. ':'')+(e==='2'||f==='2'?'Fordernder Lauf. Plane Zeit für Erholung ein.':''));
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
