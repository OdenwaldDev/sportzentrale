  }
  function reactionIcons(x){
    const counts=x.emojis||{};
    return Object.keys(reactions).filter(k=>Number(counts[k])>0).sort((a,b)=>counts[b]-counts[a]).slice(0,3).join('');
  }
  function reactionPicker(b,pointer){
    if(document.hidden||!b.isConnected||b.disabled||document.querySelector('.rc-reaction-picker'))return;
    const owner=T.owner(),picker=document.createElement('dialog');
    if(!owner)return;
    const parent=b.closest('dialog'),life=new AbortController(),watch={signal:life.signal};
    if(parent&&!parent.open)return;
    const cancelPicker=()=>{life.abort();picker.close();picker.remove()};
    const observe=new MutationObserver(()=>{
      if(!picker.isConnected||!b.isConnected||owner!==T.owner())cancelPicker();
    });
    life.signal.addEventListener('abort',()=>observe.disconnect(),{once:true});
    picker.className='rc-reaction-picker';picker.setAttribute('aria-label','Reaktion wählen');
    for(const [icon,label] of Object.entries(reactions)){
      const opt=document.createElement('button');
      opt.type='button';opt.innerHTML=reactionArt(icon);opt.setAttribute('aria-label',label);
      opt.setAttribute('aria-pressed',String(b.dataset.mine===icon));
      if(pointer==null&&b.dataset.mine===icon)opt.autofocus=true;
      opt.onclick=()=>{
        if(!picker.open||!picker.isConnected)return;
        const from=opt.getBoundingClientRect();
        picker.close();
        if(!document.hidden&&(!parent||parent.open)&&b.isConnected&&!b.disabled&&owner===T.owner()){
          // Open UI 1117357274: die Auswahl landet am Auslöser.
          if(parent&&b.dataset.mine!==icon&&b.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
            const to=b.getBoundingClientRect(),root=parent.getBoundingClientRect();
            const spark=document.createElement('span');
            spark.innerHTML=reactionArt(icon);spark.setAttribute('aria-hidden','true');
            spark.style.cssText='position:absolute;pointer-events:none;z-index:1000;font-size:26px;line-height:1;left:'+
              (to.left+to.width/2-root.left+parent.scrollLeft-13)+'px;top:'+(to.top+to.height/2-root.top+parent.scrollTop-13)+'px';
            parent.append(spark);
            const x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2;
            const flight=spark.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+x*.6+'px,'+(y*.65-12)+'px) scale(1.25)',offset:.34},{transform:'scale(.86)',opacity:1,offset:.81},{transform:'scale(.65)',opacity:0}],{duration:285,easing:'cubic-bezier(.3,0,.26,1)'});
            flight.onfinish=flight.oncancel=()=>spark.remove();
          }
          choices.set(b,icon);b.click();choices.delete(b);
        }
      };
      picker.append(opt);
    }
    // Nach Langdruck kann der Browser den Auslöser-Klick auf den neuen
    // Dialog umlenken. Nur ein neuer Tipp auf den Hintergrund schließt ihn.
    let backdropPress=false;
    if(pointer!=null){
      let freshPress=false;
      picker.addEventListener('pointerdown',()=>{freshPress=true},{once:true});
      picker.addEventListener('click',e=>{
        if(!freshPress&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
      },true);
    }
    picker.onpointerdown=e=>{backdropPress=e.target===picker};
    picker.onclick=e=>{if(e.target===picker&&(backdropPress||!e.detail))picker.close()};
    picker.onclose=()=>{
      const restore=!life.signal.aborted&&owner===T.owner()&&b.isConnected&&!document.hidden;
      life.abort();picker.remove();
      // Das close-Ereignis kann erst nach dem nächsten Tastaturfokus eintreffen.
      if(restore&&(!document.activeElement||document.activeElement===document.body||document.activeElement===parent))b.focus({preventScroll:true});
    };
    (parent||document.body).append(picker);
    observe.observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pagehide',cancelPicker,watch);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPicker()},watch);
    parent?.addEventListener('close',cancelPicker,watch);
    picker.showModal();
    // Feste Treffpunkte statt Layoutmessungen bei jeder Fingerbewegung.
    const centers=new Map();
    const layout=()=>{
      centers.clear();
      const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      const up=y>=innerHeight/2?-1:1;
      const side=Math.min(x,innerWidth-x),edge=side<114;
      const beyond=Math.min(.25,Math.max(0,Math.asin(Math.min(1,(side-24)/150))));
      const below=Math.min(.25,Math.max(0,Math.asin(Math.min(1,(Math.min(y,innerHeight-y)-24)/150))));
      const span=edge?Math.PI/2+beyond+below:Math.PI;
      const radius=edge?Math.ceil(45/(2*Math.sin(span/10))):91,sign=x<innerWidth/2?1:-1;
      const wide=Math.max(x,innerWidth-x)>=radius+26;
      const fits=Math.max(y,innerHeight-y)>=radius+26&&wide;
      picker.classList.toggle('compact',!fits);
      [...picker.children].forEach((el,i)=>{
        const inner=i<3,n=inner?3:6,k=inner?i:i-3;
        const angle=(edge?-below:0)+span*k/(n-1);
        const dist=inner?(edge?Math.ceil(45/(2*Math.sin(span/4))):46):radius;
        const dx=sign*Math.cos(angle)*dist,dy=up*Math.sin(angle)*dist;
        el.style.setProperty('--dx',-dx+'px');el.style.setProperty('--dy',-dy+'px');
        centers.set(el,[x+dx,y+dy]);
        el.style.setProperty('--delay',k*8+'ms');
        el.style.left=(x+dx-22)+'px';el.style.top=(y+dy-22)+'px';
      });
    };
    layout();
    if(pointer!=null){
      const abort=new AbortController(),opts={capture:true,signal:abort.signal};
      let over=null,aimed=false;
      const buzz=()=>{try{navigator.vibrate?.(9)}catch{}};
      buzz();
      const move=e=>{
        if(e.pointerId!==pointer)return;
        let next=null,min=32;
        const compact=picker.classList.contains('compact');
        for(const el of picker.children){
          // Das kompakte Raster liegt mittig im Fenster. Im Fächer zählt das
          // Ziel der Animation, damit ein schneller Wisch sofort funktioniert.
          const center=compact?null:centers.get(el);
          const rect=center?null:el.getBoundingClientRect();
          const dx=e.clientX-(center?center[0]:rect.left+rect.width/2);
          const dy=e.clientY-(center?center[1]:rect.top+rect.height/2);
          const distance=Math.hypot(dx,dy);
          if(distance<min){min=distance;next=el}
        }
        // Beim Streichen nicht an der Grenze zwischen zwei Motiven flackern.
        if(e.type==='pointermove'&&over&&next&&next!==over&&centers.has(over)&&!compact){
          const [x,y]=centers.get(over);
          if(Math.hypot(e.clientX-x,e.clientY-y)<min+4)return;
        }
        if(next===over)return;
        over?.classList.remove('aim');over=next;
        if(over){aimed=true;over.classList.add('aim');buzz()}
      };
      // Erst der geöffnete Fächer übernimmt das Ziehen auf diesem Knopf.
      b.addEventListener('touchmove',e=>{if(e.cancelable&&e.touches.length===1)e.preventDefault()},
        {passive:false,signal:abort.signal});
      document.addEventListener('pointermove',move,opts);
      document.addEventListener('pointerup',e=>{
        if(e.pointerId!==pointer)return;
        // Ohne Ziehen bleibt die Auswahl für einen zweiten Tipp geöffnet.
        // Nach einem Ziehen entscheidet die tatsächliche Position beim Loslassen.
        move(e);
        abort.abort();
        if(!aimed||!picker.open)return;
        e.preventDefault();
        if(over)over.click();else picker.close();
      },opts);
      document.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)picker.close()},opts);
      life.signal.addEventListener('abort',()=>abort.abort(),{once:true});
    }
    window.addEventListener('resize',layout,watch);
  }
  if(typeof document!=='undefined'&&document.addEventListener){
    const target=e=>e.target.closest?.('[data-pump-reaction],[data-jubel],[data-spiel="daumen"],[data-go^="reagiere/"],[data-ff="like"],[data-ff="unlike"]');
    let hold,blocked,press;
    const cancel=()=>{clearTimeout(hold?.timer);hold=null};
    document.addEventListener('pointerdown',e=>{
      cancel();blocked=null;press=null;
      const b=target(e);if(!b||b.disabled||e.button!==0||!e.isPrimary)return;
      const account=T.owner();
      press={button:b,account};
      hold={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
        hold=null;blocked=b;if(!account||account!==T.owner())return;reactionPicker(b,e.pointerId);
      },430)};
    },true);
    // Nach einer abgebrochenen Ziehgeste erzeugen Browser beim Loslassen
    // über demselben Knopf noch einen Klick. Der nächste Druck setzt ihn zurück.
    const abandon=()=>{if(hold)blocked=hold.button;cancel()};
    document.addEventListener('pointermove',e=>{
      if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)abandon();
    },true);
    document.addEventListener('pointerup',cancel,true);
    for(const type of ['pointercancel','scroll','visibilitychange'])document.addEventListener(type,abandon,true);
    window.addEventListener('pagehide',cancel,true);
    document.addEventListener('click',e=>{
      if(!e.detail)return; // Tastatur und die bestätigte Auswahl im Fächer.
      const b=target(e);
      if(!b)return;
      // Das Konto kann sich zwischen Berührung und Browser-Klick ändern.
      if(b===blocked||(press?.button===b&&(!press.account||press.account!==T.owner()))){
        e.preventDefault();e.stopImmediatePropagation();blocked=null;
      }
      press=null;
    },true);
    document.addEventListener('contextmenu',e=>{
      const b=target(e);if(!b)return;
      e.preventDefault();
      // Manche WebViews schicken das Kontextmenü vor dem Halte-Timer.
      const pointer=hold?.button===b?hold.id:null;
      if(pointer!=null)blocked=b;
      cancel();
      // Scrollen kann den Halte-Timer vor dem nativen Kontextmenü beenden.
      if(press?.button===b&&(blocked===b&&pointer==null||press.account!==T.owner()))return;
      reactionPicker(b,pointer);
    },true);
    document.addEventListener('keydown',e=>{const b=target(e);if(b&&e.key==='ArrowDown'){e.preventDefault();reactionPicker(b)}},true);
  }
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
  async function postSelfie(uid,item,photo,showData,team,previewOpen=()=>true){
    if(!uid||T.owner()!==uid||!item?.id||item.manual||!['h1','h2'].includes(team))throw Error('Keine Freigabe für diese Mannschaft.');
    const image=await freeImage(photo);
    if(!previewOpen())throw Error('Vorschau geschlossen oder Mannschaft nicht verfügbar.');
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
    host.innerHTML='<section class="fr-team" data-free-posts><h3>Teamfeed</h3><p role="status" class="ff-loading">Läufe werden geladen …</p><div data-leaders></div><div data-posts></div><div data-next></div><details><summary>Meine Beiträge verwalten</summary><p>Entfernt alle deine Free-Run-Beiträge und Reaktionen, auch aus früheren Mannschaften. Persönliche Läufe bleiben erhalten.</p>'+btn('erase','Alle Beiträge und Reaktionen löschen')+'</details></section>';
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
    const cheer=(liked,count,x)=>'<span aria-hidden="true">'+(reactionIcons(x)||'👍')+'</span> '+(liked?'Angefeuert':'Anfeuern')+' · '+count;
    let busy=false,team=null,pending=0;
    function syncLocks(){
      for(const button of root.querySelectorAll('[data-ff]')){
        const action=button.dataset.ff;
        button.disabled=busy||button.hasAttribute('aria-busy')||
          (pending>0&&['delete','report','erase'].includes(action));
      }
    }
    const load=async(before)=>{
      const data=await call('read',before?{before}:{first:true});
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
          '<div class="ff-actions">'+(x.mine?'<span>'+bolt+x.likes+' × angefeuert</span> '+btn('delete','Löschen'):btn(x.liked?'unlike':'like',cheer(x.liked,x.likes,x),'aria-haspopup="dialog" data-mine="'+esc(x.mein_emoji||'')+'" aria-pressed="'+!!x.liked+'"')+btn('report','Melden'))+'</div>';
        posts.append(row);
      }
      const next=!before&&data.rows.length===1&&data.rows[0].next_page===true;
      more.innerHTML=next||data.rows.length===4?btn('more','Mehr Läufe'):'';
      if(next){
        const button=more.firstElementChild;
        requestAnimationFrame(()=>{
          if(current()&&button.isConnected&&!button.disabled)void act(button);
        });
      }
      note.className='';
      note.textContent='';
      if(!posts.children.length){
        note.className='ff-empty';
        note.innerHTML='<strong>Noch keine Beiträge</strong>Nach dem Lauf „696 Selfie“ wählen und dein Bild im Team teilen.';
      }
    };
    root.addEventListener('click',e=>void act(e.target.closest('[data-ff]')));
    async function act(b){
      if(!b||busy||!current()||b.disabled)return;
      const emoji=takeReaction(b),cmd=emoji?'like':b.dataset.ff,row=b.closest('article'),id=row?.dataset.post;
      if(['delete','report','erase'].includes(cmd)&&b.dataset.confirm!=='yes'){
        const original=b.textContent;
        b.dataset.confirm='yes';b.textContent=cmd==='report'?'Melden und ausblenden?':cmd==='erase'?'Alle endgültig löschen?':'Endgültig löschen?';
        b.onblur=()=>{b.dataset.confirm='';b.textContent=original};
        return;
      }
      const reaction=cmd==='like'||cmd==='unlike',page=cmd==='more';
      if(reaction||page)pending++;else busy=true;
      row?.querySelector('.ff-error')?.remove();
      b.setAttribute('aria-busy','true');syncLocks();
      try{
        if(cmd==='more')await load(posts.lastElementChild.dataset.post);
        else if(cmd==='retry')await load();
        else if(cmd==='erase'){
          await call('erase');if(!current())return;
          posts.replaceChildren();query('[data-leaders]').replaceChildren();b.closest('details').open=false;
          await load();if(current()){note.className='';note.textContent='Deine Beiträge und Reaktionen sind gelöscht.';}
        }else if(cmd==='delete'||cmd==='report'){
          await call(cmd,{id});if(!current())return;row.remove();await load();if(current()){note.className='';note.textContent=cmd==='delete'?'Gelöscht.':'Gemeldet und ausgeblendet.';}
        }else if(cmd==='like'||cmd==='unlike'){
          const before=b.getAttribute('aria-pressed')==='true',count=Number(b.textContent.split(' · ').pop());
          const result=await call(cmd,{id,...(emoji?{emoji}:{})});if(!current())return;
          const liked=cmd==='like';
          b.dataset.mine=liked?result?.mein_emoji||emoji||'👍':'';
          b.dataset.ff=liked?'unlike':'like';b.setAttribute('aria-pressed',String(liked));
          b.innerHTML=cheer(liked,result?.likes??Math.max(0,count+Number(liked)-Number(before)),result||{});
        }
      }catch{
        if(current()&&reaction){
          const error=document.createElement('small');error.className='ff-error';error.setAttribute('role','status');
          error.textContent='Reaktion nicht gespeichert. Noch mal tippen.';row.append(error);
        }else if(current())note.textContent='Aktion fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.';
      }finally{
        if(reaction||page)pending--;else busy=false;
        b.removeAttribute('aria-busy');syncLocks();
      }
    }
    try{await load()}
    catch{if(current()){note.className='';note.textContent='Team-Feed gerade nicht verfügbar.';more.innerHTML=btn('retry','Erneut versuchen')}}
  }


  return {takeReaction,reactionIcons,reactionArt,html,bind,refresh,stop,freeFeed,freeAllowed,freeRecords,postSelfie};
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
    const km = P696Engine.displayKm(run.meter);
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
        P696Engine.displayKm(run.meter)+' km');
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
    const km=distanceOK?P696Engine.displayKm(meter,true):null;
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
    const lines=P696Engine.routeLines(Array.isArray(punkte)?punkte:[]),show=tick('Strecke'),stats=tick('Laufdaten',true);
    show.el.style.cssText='margin:0;gap:6px;cursor:pointer';
    const label=node('label','Galerie','p696-btn');
    const file=node('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';
    file.style.cssText='position:absolute;width:1px;height:1px;opacity:0;padding:0;min-height:0';
    file.onfocus=()=>label.style.outline='2px solid #d6ff41';file.onblur=()=>label.style.outline='';
    label.append(file);label.style.cssText='position:relative;margin:0;cursor:pointer;display:flex;align-items:center';
    const pick=node('div','','p696-fotoaktionen'),note=node('small'),status=node('p');
    status.setAttribute('role','status');status.style.cssText='margin:0;color:#ffbe87';
    note.style.cssText='display:block;color:#f1f5ef;line-height:1.35';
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
    let appInactive=false,nativePaused=false;
    const suspended=()=>document.hidden||appInactive||nativePaused;
    const shutter=button('Kamera',async()=>{
      if(!here()||busy||suspended()||!cameraAllowed())return;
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
      const valid=()=>id===cameraId&&here()&&!suspended();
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
    // WebViews melden die Bildschirmsperre teils nur über die native App.
    // Zurückkehren öffnet die Kamera nicht erneut.
    const lifecycle=['sv-native-pause','sv-native-resume','sv-app-active'];
    const pauseCamera=e=>{
      if(e.type==='sv-native-pause')nativePaused=true;
      if(e.type==='sv-native-resume')nativePaused=false;
      if(e.type==='sv-app-active')appInactive=e.detail===false;
      if(suspended())stopCamera();
    };
    for(const event of lifecycle)window.addEventListener(event,pauseCamera);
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
              await onPost(jpeg,stats.input.checked,()=>here()&&canPost());
              if(sub.open)sub.close();
              return;
            }
          }
          throw Error();
        }catch{if(here())status.textContent='Beitrag nicht veröffentlicht. Bitte erneut versuchen.';}
        finally{if(here())setBusy(false);}
      });
      const audience=node('small','Mit deinem Namen · '+(team==='h1'?'1.':'2.')+' Mannschaft');
      audience.style.cssText='display:block;color:#f1f5ef;text-align:center;margin:5px 0';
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
      for(const event of lifecycle)window.removeEventListener(event,pauseCamera);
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
