      let enabled=false;try{enabled=localStorage.getItem(key)==='1'}catch{}
      host.insertAdjacentHTML('beforeend',schalter('lockDisplay','Auf dem Sperrbildschirm','Zeit, Kilometer und Pace können auch andere am Gerät sehen.',enabled));
      const input=host.querySelector('[name=lockDisplay]');
      input.onchange=()=>{if(valid()&&uid===me())try{localStorage.setItem(key,input.checked?'1':'0')}catch{}};
    }catch{}
  }
  let geraetSpaeter=null;
  const zubehoerDa=()=>typeof P696Zubehoer!=='undefined'&&d?.teilnahme&&d.darf&&d.jugendschutz===false&&
    !window.__SVBC_USER?.jugend_spieler&&!(typeof jkIstKind==='function'&&jkIstKind());
  async function importMerken(uid,an){
    if(!zubehoerDa()||!uid||me()!==uid)return;
    try{
      const opt=await P696Zubehoer.lesen(uid);
      if(uid===me()&&zubehoerDa()&&!!autoOption(uid,d.id)===an)
        await P696Zubehoer.merken(uid,opt?.art||'health',an);
    }catch{/* Lokale Freigabe und zentraler Gerätestatus sind getrennt. */}
  }
  async function geraeteWahl(sub,manuell=false){
    const uid=me(),c=d?.id,seq=openGeneration,seit=d?.mitglied_seit;
    const valid=()=>uid&&me()===uid&&viewOwner===uid&&seq===openGeneration&&d?.id===c&&d.mitglied_seit===seit&&sub.open&&dlg.open&&zubehoerDa();
    if(!valid())return;
    const platz=sub.querySelector('[data-geraetewahl]'),status=sub.querySelector('[data-geraetestatus]');
    const check=()=>{if(valid()&&status)Promise.resolve(P696Zubehoer.status(uid,status)).catch(()=>{});};
    check();
    if(!platz||!manuell&&(geraetSpaeter===uid||autoOption(uid,c)))return;
    let opt;
    try{opt=await P696Zubehoer.lesen(uid);}catch{if(!manuell)return;}
    if(!valid()||!manuell&&(opt||autoOption(uid,c)||T.state().run))return;
    const ios=istIphone(),android=!ios&&(/Android/i.test(navigator.userAgent)||window.Capacitor?.getPlatform?.()==='android');
    const arten={...(ios?{apple:'Apple Watch'}:android?{galaxy:'Galaxy Watch'}:{}),health:'Andere Uhr über Health',gurt:'Brustgurt',handy:'Nur Handy'};
    const knopf=(k,label)=>'<button type="button" data-geraet="'+k+'">'+esc(label)+(['apple','galaxy'].includes(k)?'<small>Beim Lauf automatisch nach Live-Puls suchen</small>':'')+'</button>';
    function auswahl(){
      platz.innerHTML='<header><b>Womit läufst du?</b>'+knopf('spaeter','Überspringen')+'</header><div>'+Object.entries(arten).map(([k,t])=>knopf(k,t)).join('')+'</div>';
    }
    auswahl();
    platz.onclick=async e=>{
      const b=e.target.closest('button[data-geraet]');if(!b||!valid()||platz.inert)return;
      const art=b.dataset.geraet;
      if(art==='spaeter'){geraetSpaeter=uid;platz.replaceChildren();if(manuell)sub.close();return;}
      if(art==='wechsel'){auswahl();return;}
      if(art==='sensor'){
        sub.close();tab='lauf';render();live();
        const sensor=dlg.querySelector('.p696-herz');
        if(sensor){sensor.open=true;sensor.scrollIntoView({block:'center'});sensor.querySelector('button:not([hidden])')?.focus({preventScroll:true});}
        else msg('Verbinde deinen Bluetooth-Sensor in der Vereins-App unter Live-Puls.');
        return;
      }
      if(!Object.hasOwn(arten,art))return;
      platz.inert=true;
      try{
        const aktiv=!!autoOption(uid,c);
        await P696Zubehoer.merken(uid,art,aktiv);
        if(!valid()||T.state().run)return;
        check();

        if(art==='handy'){platz.replaceChildren();if(manuell&&!aktiv)sub.close();return;}
        const gurt=art==='gurt',plugin=T.bridge('Project696Health');
        const text=gurt?'Lege den Gurt an und wähle ihn unter Live-Puls aus.':(ios?'Teile deine Läufe mit Apple Health.':android?'Teile deine Läufe mit Health Connect.':'Teile Läufe über Apple Health oder Health Connect.')+' Die Freigabe gilt auf diesem Gerät.';
        platz.innerHTML='<header><b>'+esc(arten[art])+'</b>'+knopf('wechsel','Ändern')+'</header><p>'+text+'</p>'+
          (gurt?knopf('sensor','Live-Puls öffnen'):manuell&&plugin?'':action(!plugin?'uhrhilfe':aktiv?'uhrblatt':'uhrverbinden',!plugin?'Zur Anleitung':aktiv?'Uhrenabgleich':'Uhrenimport aktivieren'));
      }catch{if(valid())platz.querySelector('header b').textContent='Auswahl nicht gespeichert';}
      finally{platz.inert=false;}
    };
  }
  async function einladungStart(challengeId){
    const uid=me();
    if(!uid||!challengeId||T.state().run||dlg?.querySelector('dialog[open]'))return false;
    const seq=openGeneration+1;
    await open(challengeId,'lauf');
    if(seq!==openGeneration||uid!==me()||viewOwner!==uid||!dlg?.open||d?.id!==challengeId||
       offline||!spielRunde()||!activePeriod(d)||d.jugendschutz!==false||T.state().run||
       !P696Spiel.state?.(d)?.spiel?.teilnahme||P696Spiel.state(d).spiel.pause||
       dlg.querySelector('dialog[open]')||!dlg.querySelector('[data-go="start"]:enabled'))return false;
    startBlatt(true);return true;
  }
  function startBlatt(eingeladen=false){

    const uid=me(),key='sv696/ansage/'+uid,parallelKey='sv696/parallel/'+uid;let ansage=false;try{ansage=localStorage.getItem(key)==='1';}catch(e){}
    const iphone=istIphone()&&!messApp(),display=iphone?'':displayHinweis();  // Am iPhone steht der Satz im Warnkasten
    let parallel=false;try{parallel=localStorage.getItem(parallelKey)==='1';}catch(e){}
    const gruppe=d.id,wahl=an=>T.rpc('duell_wahl',{p_konto:uid,p_gruppe:gruppe,p_an:an},uid);
    let bereit=false,geaendert=false,gestartet=false;
    const kannGruppe=!eingeladen&&!offline&&d.jugendschutz===false&&activePeriod(d)&&!P696Spiel.state?.(d)?.spiel?.pause;
    const auswahl=eingeladen?'<p class="p696sp-hinweis" data-gruppenstart>Gruppenlauf · Du startest deine eigene Aufzeichnung.</p>':!kannGruppe?'':
      '<div class="p696sp-seg" role="radiogroup" aria-label="Laufart"><label><input type="radio" name="laufart" value="solo" checked><span>Allein</span></label><label><input type="radio" name="laufart" value="team"><span>In der Gruppe</span></label></div>'+
      '<section class="rc-startteam" hidden><small>Jeder startet selbst · 30 Minuten ab Einladung</small>'+
      '<input type="search" name="teamsuche" autocomplete="off" placeholder="Mitläufer suchen" aria-label="Mitläufer suchen">'+
      '<div class="p696sp-chips" data-teamwahl></div><button type="button" class="p696sp-neben" data-einladen disabled>Einladen</button>'+
      '<span aria-live="polite" data-teamstatus></span></section>';
    let versendet=false;
    const sub=sheet('Vor dem Start','<div data-geraetestatus></div><div class="rc-geraete" data-geraetewahl></div>'+auswahl+'<label class="p696sp-parallel"><input type="checkbox" name="parallel" '+(parallel?'checked':'')+'><span><b>Ich nehme parallel auf</b><small>Starte auch auf der Uhr oder in einer zweiten Lauf-App. Reiche den Lauf nur einmal ein.</small></span></label>'+
      (display?'<div class="p696sp-plausi warn"><b aria-hidden="true">!</b><span>'+esc(display)+'</span></div>':'')+
      '<div data-lock-display></div>'+schalter('ansage','Kilometer ansagen','Mit Stimme und Vibration',ansage)+
      schalter('zeigen','Für andere sichtbar, solange ich laufe','Run Club sieht deinen Status, dein Duellgegner auch Live-km. Ohne Standort. Gilt für dein Konto.',false),async f=>{
      if(form.laufart?.value==='team'&&!versendet)throw Error('Bitte lade zuerst deine Mitläufer ein.');
      if(!f.parallel)throw new Error('Setz zuerst den Haken bei „Ich nehme parallel auf“.');
      const hear=!!f.ansage;try{localStorage.setItem(key,hear?'1':'0');}catch(e){}
      // Noch im Tipp sprechen, sonst sperrt das iPhone die Stimme für den ganzen Lauf
      if(hear)T.sagen('Los geht es');
      sub.querySelector('[role=status]').textContent='Standort wird gesucht …';
      const challenge=d,seq=openGeneration,aktuell=()=>dlg.open&&seq===openGeneration&&me()===uid&&d?.id===challenge.id&&d.mitglied_seit===challenge.mitglied_seit;
      if(!activePeriod(d))throw new Error('Die Runde ist gerade nicht offen.');
      const options=sub.querySelectorAll('input[type=checkbox]');
      options.forEach(input=>input.disabled=true);
      try{
        if(!messApp())await T.position();
        if(!aktuell()||!sub.open)return;
        if(!activePeriod(d))throw new Error('Die Runde ist gerade nicht offen.');
        lastReceipt=null;notice='';
        gestartet=true;
        const teilen=bereit&&!!f.zeigen;
        if(geaendert&&bereit){
          if(await wahl(teilen)!==teilen)throw new Error('Live-Einstellung konnte nicht gespeichert werden.');
          if(!aktuell()||!sub.open)return;
          geaendert=false;
        }
        await T.start(offline?{...challenge,spiel:true}:challenge,{liveActivity:!!f.lockDisplay,hear,vibrate:hear,zeigen:teilen,duellKm:teilen,grenze:laufWerte().tempo_pruefen});
      }finally{
        options.forEach(input=>input.disabled=false);
        sichtbar.disabled=!bereit;
      }
    },'Loslaufen');
    sub.classList.add('rc-start-check');
    if(zubehoerDa()){sub.dataset.wege='1';void geraeteWahl(sub).catch(()=>{});}
    void lockDisplay(sub.querySelector('[data-lock-display]'),uid,()=>sub.open&&!gestartet);
    const sichtbar=sub.querySelector('[name="zeigen"]');
    sichtbar.disabled=true;
    sichtbar.onchange=()=>{geaendert=true};
    if(!offline&&navigator.onLine)void wahl(null).then(an=>{
      if(gestartet||!sub.open||me()!==uid||d?.id!==gruppe||typeof an!=='boolean')return;
      bereit=true;sichtbar.checked=an;sichtbar.disabled=false;
    }).catch(()=>{});
    // Der Warnkasten steht über allem, auch über der Überschrift. Loslaufen geht erst mit Haken, gemerkt je Konto auf diesem Gerät.
    sub.querySelector('form').insertAdjacentHTML('afterbegin','<div class="p696sp-warnung" role="note"><b>Wichtig: Nimm parallel mit Uhr oder App auf.</b><span>Die Aufzeichnung ist noch im Test.</span>'+
      (iphone?'<span data-iphone>Bildschirm beim Laufen nicht sperren, sonst fehlen Kilometer. Oder mit Uhr oder Lauf-App aufnehmen und den Screenshot eintragen.</span>':'')+'</div>');
    const haken=sub.querySelector('[name=parallel]'),los=sub.querySelector('button.primary'),form=sub.querySelector('form');
    const stellen=()=>{los.disabled=!haken.checked||(form.laufart?.value==='team'&&!versendet);};
    if(kannGruppe){
      const team=form.querySelector('.rc-startteam'),liste=team.querySelector('[data-teamwahl]'),senden=team.querySelector('[data-einladen]'),info=team.querySelector('[data-teamstatus]');
      const seq=openGeneration,valid=()=>sub.open&&dlg.open&&seq===openGeneration&&uid===me()&&d?.id===gruppe&&viewOwner===uid;
      const ids=()=>Array.from(liste.querySelectorAll('input:checked'),el=>el.value);
      let geladen=false,laedt=false;
      const anz=()=>{
        const n=ids().length;
        senden.disabled=n<1||n>12;
        senden.textContent=n?n+' einladen':'Einladen';
        liste.querySelectorAll('input').forEach(el=>el.disabled=!el.checked&&n>=12);
      };
      async function laden(){
        if(laedt||geladen||!valid())return;
        laedt=true;info.textContent='Mitläufer werden geladen …';senden.disabled=true;
        try{
          const g=await T.rpc('p696_spiel',{c:gruppe,aktion:'gemeinsam_stand',p:{}},uid);
          if(!valid())return;
          if(!Array.isArray(g?.mitspieler))throw Error();
          const leute=g.mitspieler.filter(x=>x.id&&x.id!==uid&&x.name).sort((a,b)=>a.name.localeCompare(b.name,'de'));
          liste.innerHTML=leute.map(x=>'<label class="p696sp-chip"><input type="checkbox" value="'+esc(x.id)+'"><span>'+esc(x.name)+'</span></label>').join('');
          geladen=true;info.textContent=leute.length?'':'Niemand verfügbar.';anz();
        }catch{if(valid()){info.textContent='Liste nicht verfügbar.';senden.textContent='Erneut laden';senden.disabled=false;}}
        finally{laedt=false;}
      }
      form.querySelectorAll('[name=laufart]').forEach(r=>r.onchange=()=>{
        team.hidden=form.laufart.value!=='team';stellen();if(!team.hidden)void laden();
      });
      form.teamsuche.onkeydown=e=>{if(e.key==='Enter')e.preventDefault();};
      form.teamsuche.oninput=()=>{
        const q=form.teamsuche.value.trim().toLocaleLowerCase('de');
        for(const row of liste.children)row.hidden=!row.firstElementChild.checked&&!row.textContent.toLocaleLowerCase('de').includes(q);
      };
      liste.onchange=anz;
      senden.onclick=async()=>{
        if(!geladen)return laden();
        if(!valid()||versendet||senden.disabled||!activePeriod(d)||T.state().run)return;
        const mit=ids();if(!mit.length||mit.length>12)return;
        senden.disabled=true;team.inert=true;info.textContent='Einladungen werden gesendet …';
        const modus=form.querySelectorAll('[name=laufart]');modus.forEach(r=>r.disabled=true);
        try{
          const r=await T.rpc('p696_laufgruppe',{c:gruppe,aktion:'einladen',p:{mit}},uid);
          if(!valid())return;
          if(r?.ok!==true)throw Error('Einladung nicht bestätigt.');
          versendet=true;team.inert=false;team.replaceChildren(info);info.textContent='Eingeladen · '+mit.length+' von 12';stellen();
        }catch(err){
          if(!valid())return;
          team.inert=false;modus.forEach(r=>r.disabled=false);info.textContent=err.message||'Bitte erneut versuchen.';anz();
        }
      };
    }
    haken.addEventListener('change',()=>{stellen();try{localStorage.setItem(parallelKey,haken.checked?'1':'0');}catch(e){}});stellen();
    sub.ohneNeuladen=true;sub.addEventListener('close',()=>{render();live();},{once:true});
  }
  // Karte nach dem Speichern. „Zählt als Einheit“ nur, wenn der Server die Einheit gezählt hat.
  function spErgebnis(){
    if(lastReceipt?.owner!==me()||lastReceipt.c!==d.id)return '';
    const match=receiptRun();
    if(!match)return pendingResult();
    const st=P696Spiel.state?.(d)||{},e=(st.meine||[]).find(x=>x.lauf&&x.lauf===match.id),v=(st.spielverlauf?.eintraege||[]).find(x=>x.lauf&&x.lauf===match.id),ab=einheitMeter();
    const kurz='Zählt für deine Kilometer. Als Einheit zählt ein Lauf ab '+km(ab)+' km.';
    const text=match.status==='rejected'?'Dieser Lauf zählt nicht.':match.status!=='verified'?P696Spiel.pruefText(match.gruende):
      e?.zaehlt===true?'Dein Lauf zählt als Einheit.'+(v?.pack?' Dein Pack wartet auf dem Start.':v?.pack_grund==='tageslimit'?' Dein Lauf-Pack für heute hast du schon.':v?.pack_grund==='wochenlimit'?' Für diese Woche hast du alle Lauf-Packs.':''):
      Number(match.meter)<ab?kurz:'Dein Lauf ist gespeichert und zählt für deine Kilometer.';
    return '<article class="p696-result"><div class="p696-kicker">Im Ziel · '+stateLabel(match.status)+'</div><h3>'+km(match.meter)+' km</h3><p>'+clock(match.zeit)+(match.meter>0?' · '+clock(match.zeit*1000/match.meter)+' min/km':'')+'</p>'+
      '<p>'+esc(text)+'</p>'+action('tab/team','Zum Start',true)+(match.id?'<span hidden data-go="laufeintrag/'+esc(match.id)+'"></span>':'')+'</article>';
  }
  // Ist für Läufe heute oder diese Woche schon alles vergeben? Anderer Sport hat eigene Plätze und zählt hier nicht (525).
  function laufVoll(st){
    const sp=st?.spiel||{},g=sp.grenzen?.lauf;
    return g?{heute:g.heute>=g.tag,woche:g.woche>=g.max}:{heute:(st?.meine||[]).some(x=>x.art!=='sport'&&x.zaehlt&&x.tag===st.heute&&x.status!=='gestrichen'),
      woche:sp.packs_woche_max>0&&(sp.packs_woche||[]).length>=sp.packs_woche_max};
  }
  // Vor dem Loslaufen: freie Plätze der Woche und was ein Lauf bringt. Alle Schwellen kommen vom Server und gelten „unter“ dem Schnitt.
  function spVorher(){
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{},pl=sp.plaetze||{},w=laufWerte();
    if(sp.pause)return '';
    const {heute,woche}=laufVoll(st),plaetze=P696Spiel.plaetzeHtml(sp,true);
    if(woche||heute)return '<b>'+(woche?'Für diese Woche hast du alle Lauf-Packs.':'Dein Lauf-Pack für heute hast du schon.')+'</b><p>Der Lauf zählt trotzdem für Kilometer, Stempel und Wochenziel.</p>'+plaetze;
    const tempo=!(pl.tempo>=pl.tempo_max),dauer=!(pl.dauer>=pl.dauer_max),kurz=w.tempo_kurz||{},lang=w.tempo_lang||{};
    if(!tempo&&!dauer)return '<b data-schwellen>Diese Woche nur noch Bronze</b>'+plaetze;
    if(!(kurz.silber>0&&w.tempo_kurz_ab>0&&w.dauer?.silber>0))return plaetze;
    const NAME={silber:'Silber',gold:'Gold',legende:'Legende'},teil=(k,ab)=>[tempo&&kurz[k]>0?'unter '+clock(kurz[k])+'/km'+(ab?' (ab\u00a0'+km(w.tempo_kurz_ab)+'\u00a0km)':''):'',dauer&&w.dauer[k]>0?'ab\u00a0'+Math.round(w.dauer[k]/60)+'\u00a0Min.':''].filter(Boolean).join(' oder ');
    const mehr=['gold','legende'].filter(k=>teil(k)).map(k=>'<span>'+NAME[k]+' '+teil(k)+'</span>').join(' ');
    const plus=['silber','gold','legende'].map(k=>lang[k]-kurz[k]),gleich=plus.every(x=>x>0&&x===plus[0]);
    const klein=[tempo&&gleich?'Ab '+km(w.tempo_lang_ab)+' km reichen '+plus[0]+' Sekunden mehr pro km.':tempo&&lang.silber>0?'Ab '+km(w.tempo_lang_ab)+' km gilt für Silber '+clock(lang.silber)+', Gold '+clock(lang.gold)+' und Legende '+clock(lang.legende)+' pro km.':'',
      dauer&&w.dauer_schnitt>0?'Die Zeit zählt bei einem Schnitt unter '+clock(w.dauer_schnitt)+'.':''].filter(Boolean).join(' ');
    const info=(mehr?'<p class="p696sp-schwellen">'+mehr+'</p>':'')+(klein?'<p class="p696sp-leise klein">'+klein+'</p>':'');
    return '<b data-schwellen><span class="rc-target-metal">Silber</span> '+teil('silber',true)+'</b>'+(info?'<details data-pack-ziele class="p696sp-regelteil"><summary>Weitere Pack-Ziele</summary><div>'+info+'</div></details>':'')+plaetze;
  }
  const vorherZeigen=()=>{
    const x=dlg?.querySelector('#p696vorher');if(!x)return;
    const old=x.querySelector('[data-pack-ziele]'),open=old?.open,focused=old?.contains(document.activeElement);
    x.innerHTML=spVorher();
    const next=x.querySelector('[data-pack-ziele]');
    if(next&&open)next.open=true;
    if(next&&focused)next.querySelector('summary').focus({preventScroll:true});
  };
  // Balken unterwegs: welches Pack der Lauf gerade bringt und was bis zur nächsten Stufe fehlt. Alle Grenzen kommen vom Server (laufWerte).
  // Er steht immer da (Lukas, 23.12.2026: auf dem Handy fehlte er, weil es an dem Tag schon ein Pack gab). Ohne Pack zählt die Stufe weiter für das Squad-Gold der anderen (470, A22).
  function packZeile(m,s){
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{},pl=sp.plaetze||{};
    const satz=t=>'<p class="p696sp-packnotiz">'+esc(t)+'</p>';
    if(sp.pause)return satz('Du pausierst gerade. Der Lauf zählt nur für deine Kilometer.');
    const {heute,woche}=laufVoll(st);
    const z=E.packZiel(laufWerte(),m,s,{tempo:!(pl.tempo>=pl.tempo_max),dauer:!(pl.dauer>=pl.dauer_max)});
    if(!z)return satz(offline||!navigator.onLine?'Dein Pack-Stand kommt, sobald du wieder Netz hast.':'Dein Pack-Stand lädt …');
    const name={bronze:'Bronze',silber:'Silber',gold:'Gold',legende:'Legende'},weit=z.rest<950?Math.max(10,Math.ceil(z.rest/10)*10)+' m':fmt(Math.ceil(z.rest/100)/10,1)+' km';
    const text=z.art==='einheit'?(heute||woche?'Noch '+weit+' bis zur Einheit':'Noch '+weit+' bis zum Bronze-Pack'):z.art==='strecke'?'Noch '+weit+' bis '+name[z.naechste]:z.art==='zeit'?'Noch '+Math.ceil(z.rest/60)+' min bis '+name[z.naechste]:
      z.art==='tempo'?'Für '+name[z.naechste]+': Ø unter '+clock(z.rest)+' min/km':'Höchste Stufe erreicht';
    return '<p class="p696sp-packkopf"><span>'+(heute||woche?'Stufe dieses Laufs':'Dein Pack')+'</span><strong'+(z.jetzt?' class="'+z.jetzt+'">Jetzt '+name[z.jetzt]:'>Noch keins')+'</strong></p>'+
      '<div class="p696sp-zielbalken" aria-hidden="true"><span style="width:'+Math.round(Math.min(1,Math.max(0,z.anteil))*100)+'%"></span></div><p><b>'+esc(text)+'</b></p>'+
      (heute||woche?satz((woche?'Für diese Woche hast du alle Lauf-Packs.':'Dein Lauf-Pack für heute hast du schon.')+' Die Stufe zählt für alle, die dich im Squad haben.'):'');
  }
  const rund=(go,txt,art)=>'<button type="button" class="p696sp-rund '+art+'" data-go="'+esc(go)+'">'+esc(txt)+'</button>';
  const imZiel=run=>run.phase==='paused'||!T.state().active&&Date.now()>=T.recordingLimit(run,d.ende);
  // Bleibt der Bildschirm von selbst an, ist nur noch das Sperren ein Problem. Sonst sagt die Zeile, was am iPhone hilft. live() tauscht nur sie aus, die Karte bleibt stehen.
  function wachZeile(){
    const {wach}=T.state(),sonst=displayHinweis();if(!sonst)return '';
    return '<p class="'+(wach?'p696sp-leise klein':'p696sp-hinweis')+'" data-wach="'+(wach?'an':'aus')+'">'+esc(wach?'Bildschirm nicht sperren. GPS braucht die offene App.':
      istIphone()?'Dein Bildschirm kann von selbst ausgehen, dann fehlen Kilometer. Stell am iPhone unter Einstellungen, Anzeige & Helligkeit die automatische Sperre auf „Nie“.':sonst)+'</p>';
  }
  function laufZone(bpm,max){
    if(!Number.isInteger(max)||max<100||max>240||!Number.isInteger(bpm)||bpm<1)return '';
    if(bpm>max)return 'Über HFmax · Einstellung prüfen';
    if(bpm*2<max)return 'Unter Zone 1';
    return 'Zone '+Math.min(5,Math.floor(bpm*10/max)-4)+' · '+Math.round(bpm*100/max)+' %';
  }
  // Ganze Sekunden nach den größten Resten verteilen. Messlücken bleiben ungezählt.
  function zonenSekunden(zones){
    const rows=Array.from(zones,([label,ms])=>({label,ms,seconds:Math.floor(ms/1000)}));
    const extra=Math.floor(rows.reduce((total,row)=>total+row.ms%1000,0)/1000);
    const order=rows.slice().sort((a,b)=>b.ms%1000-a.ms%1000);
    for(let i=0;i<extra;i++)order[i].seconds++;
    return rows;
  }
  const laufSkala=new WeakMap();
  function laufSensor(alt){
    const slot=dlg.querySelector('[data-laufpuls]'),run=T.state().run;
    const owner=me(),parent=dlg,challenge=d.id;
    const allowed=()=>parent===dlg&&parent.open&&tab==='lauf'&&owner&&owner===me()&&owner===viewOwner&&
      challenge===d.id&&!d.jugendschutz&&!(typeof jkIstKind==='function'&&jkIstKind())&&!window.__SVBC_USER?.jugend_spieler&&d.darf&&d.teilnahme;
    const eligible=r=>r?r.owner===owner&&r.c===challenge&&r.spiel&&!r.free&&r.phase==='recording':activePeriod(d);
    if(!slot||!allowed()||!eligible(run)){alt?.stop?.();return}
    if(alt?.passt?.()){alt.takeRun(run);slot.append(alt);alt.updateRunPulse?.();return}
    alt?.stop?.();
    const ble=typeof fwGurtPlugin==='function'&&fwGurtPlugin();
    if((!ble&&!(typeof fwWatchSource==='function'&&fwWatchSource()))||typeof hzDirektPuls!=='function')return;
    let bound=run;
    const passt=()=>{
      const current=T.state().run;
      return allowed()&&(!bound||bound===current)&&eligible(current);
    };
    const root=hzDirektPuls(ble,passt);
    root.passt=passt;root.classList.add('p696-herz');
    if(!root.querySelector('[data-watch-source]'))root.querySelector('summary').textContent='Live-Puls · Bluetooth';
    slot.append(root);if(typeof P696Zubehoer!=='undefined')P696Zubehoer.sensor(owner,root);laufPulsSkala(root,run||root,owner);
    root.takeRun=next=>{bound=next;root.bindPulseRun(next)};
  }
  function laufPulsSkala(root,run,owner){
    const wert=root.querySelector('strong'),zone=document.createElement('span'),feld=document.createElement('label');
    feld.innerHTML='Eigene HFmax für Zonen <input type="number" inputmode="numeric" min="100" max="240" step="1" placeholder="bpm">';
    const max=feld.querySelector('input');
    const update=()=>{
      const bpm=wert.hidden?null:parseInt(wert.textContent,10);
      zone.textContent=laufZone(bpm,max.valueAsNumber);
      zone.hidden=!zone.textContent;
      const live=root.closest('[data-free],.rc-live-run')?.querySelector('[data-live-beat]');
      if(live){
        const fresh=root.open&&Number.isInteger(bpm)&&bpm>0&&bpm<260;
        const value=fresh?bpm+' bpm'+(zone.textContent?' · '+zone.textContent:''):'';
        if(live.textContent!==value)live.textContent=value;
        live.hidden=!fresh;
      }
      root.dataset.zone=zone.textContent.match(/^Zone ([1-5])/)?.[1]||'';
    };
    wert.after(zone);zone.className='p696-hfzone';
    root.querySelector('section').append(feld);
    // Only keep the chosen scale in memory for the current run.
    if(laufSkala.get(run)?.owner===owner)max.value=laufSkala.get(run).value;
    max.oninput=()=>{
      if(max.validity.valid&&max.value)laufSkala.set(run,{owner,value:max.value});else laufSkala.delete(run);
      update();
    };
    root.updateRunPulse=update;
    root.bindPulseRun=next=>{
      if(!next||next===run)return;
      const previous=laufSkala.get(run);
      if(previous?.owner===owner)laufSkala.set(next,previous);
      run=next;
    };
    const watch=new MutationObserver(update);watch.observe(wert,{childList:true,attributes:true,characterData:true,subtree:true});
    const stop=root.stop;
    // Beim Tabwechsel den Sensor trennen, die Zonenskala für den nächsten Start behalten.
    root.disconnectSensor=()=>{stop();update()};
    root.stop=()=>{watch.disconnect();stop();zone.textContent='';zone.hidden=true;delete root.dataset.zone;max.value='';};
    update();
  }
  function spLauf(run,active,signal,startet){
    const ziel=imZiel(run),b=ziel&&T.bilanz()||null,m=b?b.m:run.preview||0,s=b?b.sec:T.dauer(run),schnitt=m>50&&s>0?s*1000/m:0,ab=einheitMeter();
    const drei='<div class="p696sp-laufdrei"><div><b id="p696zeit">'+clock(s)+'</b><span>Zeit</span></div><div><b id="p696schnitt">'+(schnitt?clock(schnitt):'--:--')+'</b><span>Ø min/km</span></div>'+
      (ziel?'<div><b>'+(m>=ab&&run.data.punkte.length>=2?'1':'0')+'</b><span>Einheit</span></div>':'<div><b id="p696jetzt">'+(tempoAktuell(run,active)?clock(run.instant):'--:--')+'</b><span>min/km jetzt</span></div>')+'</div>';
    const zahl='<div class="p696sp-laufzahl"><strong id="p696dist">'+km(m)+'</strong><span>Kilometer</span></div>';
    const karte=ziel&&(m<100||run.data.punkte.length<2)?'':'<div id="p696route" class="p696-map-frame p696sp-laufkarte wartet'+(ziel?' ganz':'')+'"></div><div data-karte-fehlt hidden></div>';
    if(ziel){
      const pruef=(art,txt)=>'<div class="p696sp-plausi '+art+'"><b aria-hidden="true">'+(art==='ok'?'✓':'!')+'</b><span>'+esc(txt)+'</span></div>';
      // Fast leer: Das Handy war gesperrt und hat nicht gemessen. Der Screenshot ist dann der bessere Weg (Lukas, 24.12.2026)
      if(T.fastLeer()){
        const blind=Math.max(1,Math.round((run.blind||0)/60)),nichts=m<100||run.data.punkte.length<2;
        return karte+'<div class="p696sp-laufpanel ziel" data-fastleer><p class="p696sp-laufstatus">Im Ziel</p>'+zahl+drei+
          pruef('warn','Hier fehlt viel. '+(blind===1?'Eine Minute':blind+' Minuten')+' lang hat dein Handy nicht gemessen, vermutlich war es gesperrt.')+
          '<button type="button" class="p696-btn primary p696sp-haupt" data-go="screenshot">Screenshot deiner Uhr eintragen</button>'+
          (nichts?'<button type="button" class="p696sp-textknopf" data-go="leer">Schließen</button>':
            '<p class="p696sp-leise klein">Speichere nur eines von beiden. Der Screenshot zählt mit der ganzen Strecke.</p><button type="button" class="p696sp-textknopf" data-go="fertig">Trotzdem '+km(m)+' km speichern</button><button type="button" class="p696sp-textknopf" data-go="verwerfen">Verwerfen</button>')+'</div>';
      }
      const grenze=Number(run.grenze)||4.8,schnell=!!b&&(b.flott||b.zuSchnell>0||s>0&&m/s>grenze);
      const kurz=m<ab&&!schnell&&!(b&&b.gemessen<100);
      let unten;
      if(m<100||run.data.punkte.length<2)unten=pruef('warn','Nichts aufgezeichnet. Es wird nichts gespeichert und nichts geht in die Prüfung.')+'<button type="button" class="p696-btn primary p696sp-haupt" data-go="leer">Schließen</button>'+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Stattdessen Screenshot eintragen</button>';
      else unten=(schnell?pruef('warn','Auffällig schnell. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):b&&b.gemessen<100?pruef('warn','Zu wenig am Stück gemessen. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):
          kurz?pruef('ok','Kilometer zählen. Einheit ab '+km(ab)+' km.'):pruef('ok','Plausibel: Tempo und Strecke passen. Der Lauf zählt sofort.'))+
        (b?.bruecken?'<p class="p696sp-leise klein">'+(b.bruecken===1?'Eine Lücke':b.bruecken+' Lücken')+' ohne Messung, als gerade Linie gezählt.</p>':'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-go="fertig">'+(kurz?km(m)+' km speichern':'Speichern')+'</button>'+
        (kurz?'<details style="background:none;border:0;padding:0"><summary class="p696sp-textknopf" style="display:grid;place-items:center;padding:0">Weitere Optionen</summary>':'')+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Falsch aufgezeichnet</button><button type="button" class="p696sp-textknopf" data-go="verwerfen">Verwerfen</button>'+(kurz?'</details>':'');
      return karte+'<div class="p696sp-laufpanel ziel"><p class="p696sp-laufstatus">Im Ziel</p>'+zahl+drei+unten+'</div>';
    }
    const status='<p class="p696sp-laufstatus'+(active||startet?'':' pause')+'" role="status">'+(active?(run.data.punkte.length?'Aufzeichnung läuft':'Warte auf Standort'):startet?'Messung startet wieder':'Gerade keine Messung')+'</p>';
    const knoepfe='<div class="p696sp-laufknoepfe">'+(active||startet?'':rund('weiteraufnehmen','Weiter messen','eins'))+'<button type="button" class="p696sp-rund zwei" aria-label="Lauf beenden" data-go="beenden"></button></div>';
    // A closed details element removes sensor geometry and ends the Bluetooth stream.
    const extras='<div class="rc-live-more"><button type="button" aria-controls="rc-live-tools" aria-expanded="false" aria-label="Laufoptionen"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><section id="rc-live-tools" inert><div><div id="p696live" hidden></div></div><div id="p696pack" class="p696sp-packziel">'+packZeile(m,s)+'</div><div data-laufpuls></div></section></div>';
    return karte+'<div class="p696sp-laufpanel rc-live-run">'+status+'<div class="rc-live-grid">'+zahl+drei+'</div><div class="rc-live-info"><span data-laufdaten hidden></span><span data-live-beat hidden></span></div><p id="p696gps" class="p696sp-leise klein">'+esc(signal)+'</p>'+wachZeile()+knoepfe+extras+'</div>';
  }
  // „Falsch aufgezeichnet“ und Laufband ohne Bluetooth: weiter zu „Einheit eintragen“, dort ist der Screenshot vorausgewählt
  function zumEintragen(){
    if(offline){msg('Ohne Netz geht das Eintragen nicht. Öffne danach auf dem Start „Einheit eintragen“, heute bis 23:59 Uhr.');return;}
    tab='team';render();dlg.querySelector('.p696-body').scrollTop=0;
    // Das Blatt öffnet erst, wenn der Schutz vor dem Doppeltipp abgelaufen ist (spielschicht.js, blattZu)
    let n=0;const auf=()=>{
      if(!dlg.open||tab!=='team'||dlg.querySelector('.p696-sheet[open]'))return;
      const b=dlg.querySelector('[data-spiel="eintragen"]');if(b)b.click();
      if(!dlg.querySelector('.p696-sheet[open]')&&++n<12)setTimeout(auf,150);
    };auf();
  }
  function gpsWarnung(run,active,signal){
    const fix=run?.data?.punkte?.at(-1);
    if(!active)return 'pause';
    if(!fix)return 'suche';
    if(signal&&!/^GPS ± [0-9]+ m$/.test(signal))return 'schwach';
    const age=Date.now()/1000-fix[0];
    return age>=0&&age<20&&fix[3]>0&&fix[3]<=45?'ok':'schwach';
  }
  function gpsHinweis(run,active,signal){
    const fix=run?.data?.punkte?.at(-1);
    if(!active)return signal||'GPS pausiert';
    const accuracy=/^GPS (?:ungenau · )?± [0-9]+ m$/.test(signal);
    const searching=/^(?:GPS wird (?:neu )?gesucht …|Noch kein aktuelles GPS-Signal\.|GPS-Lücke\. Dein Standort wird neu gesucht\.)/.test(signal);
    if(signal&&!accuracy&&!searching)return signal;
    if(fix&&Date.now()/1000-fix[0]>=30)
      return 'GPS-Lücke · Letzter Punkt vor '+clock(Math.floor(Date.now()/1000-fix[0]));
    if(searching)return signal;
    if(!fix)return 'GPS wird gesucht …';
    const age=Date.now()/1000-fix[0];
    if(!(age>=0&&age<20))return 'Warte auf aktuelles GPS-Signal …';
    return signal||(fix[3]>0?'GPS ± '+Math.round(fix[3])+' m':'GPS aktiv');
  }
  function tempoAktuell(run,active){
    const fix=run?.data?.punkte?.at(-1), age=Date.now()/1000-fix?.[0];
    return !!(active && age>=0 && age<20 && fix[3]>0 && fix[3]<=45 &&
      Number.isFinite(run.instant) && run.instant>0);
  }
  function tempoZeigen(run,active,feld){
    const tempo=tempoAktuell(run,active)?clock(run.instant)+' min/km aktuell':'Warte auf Tempo';
    const text=clock(run.moving||0)+' in Bewegung · '+tempo+(run.preview>50&&run.moving>0?' · Ø '+clock(run.moving*1000/run.preview)+' min/km':'');
    if(feld.textContent!==text)feld.textContent=text;
  }
  let sekTakt=0;
  function zeitZeigen(){
    const {run,active,signal}=T.state(),z=dlg?.open&&tab==='lauf'?dlg.querySelector('#p696zeit'):null;
    if(run&&!run.spiel&&active&&dlg?.open&&tab==='lauf'){
      const feld=dlg.querySelector('#p696live');
      if(feld){tempoZeigen(run,active,feld);return;}
    }
    if(!z||!run?.spiel||run.phase!=='recording'){clearInterval(sekTakt);sekTakt=0;return;}
    const empfang=gpsWarnung(run,active,signal);
    const status=dlg.querySelector('.rc-live-run .p696sp-laufstatus');
    if(status&&active){
      const label=empfang==='ok'?'Aufzeichnung läuft':empfang==='suche'?'Warte auf Standort':'GPS schwach';
      if(status.textContent!==label)status.textContent=label;
      status.classList.toggle('pause',empfang!=='ok');
    }
    const s=T.dauer(run),m=run.preview||0;z.textContent=clock(s);
    dlg.querySelector('#p696schnitt').textContent=m>50&&s?clock(s*1000/m):'--:--';
    const j=dlg.querySelector('#p696jetzt'),alt=Date.now()/1000-(run.data.punkte.at(-1)?.[0]||0);if(j)j.textContent=empfang==='ok'&&tempoAktuell(run,active)?clock(run.instant):'--:--';
    const liveDaten=dlg.querySelector('[data-laufdaten]');
    if(liveDaten){
      const gut=empfang==='ok'&&alt>=0&&alt<20,genau=run.data.punkte.at(-1)?.[3];
      const info=[];
      if(gut&&tempoAktuell(run,active))info.push(fmt(3600/run.instant,1)+' km/h');
      if(gut&&Number.isFinite(genau)&&genau>0&&genau<=45)info.push('GPS ± '+Math.ceil(genau)+' m');
      const text=info.join(' · ');
      if(liveDaten.textContent!==text)liveDaten.textContent=text;
      liveDaten.hidden=!text;
      // Only suppress the redundant accuracy readout. Keep interruptions and warnings visible.
      const gps=dlg.querySelector('#p696gps');
      const hint=gpsHinweis(run,active,signal);
      const visible=gut&&genau>0&&genau<=45&&hint==='GPS ± '+Math.round(genau)+' m'?'':hint;
      if(gps){
        gps.dataset.empfang=empfang;
        if(gps.textContent!==visible)gps.textContent=visible;
      }
    }
    const pz=dlg.querySelector('#p696pack'),neu=packZeile(m,s);if(pz&&pz.dataset.stand!==neu){pz.dataset.stand=neu;pz.innerHTML=neu;}
  }
  // Nach der Anfrage steht hier kein Knopf mehr, sonst fragt man dieselbe Gegend noch einmal an
  function kartenStand(p){
    return typeof P696Laufkarte==='undefined'?null:P696Laufkarte.status?.(p[0],p[1]);
  }
  function kartenNachladen(host,uid){
    if(!host||host.__rcRegionTimer)return;
    host.__rcRegionTimer=setTimeout(()=>{
      host.__rcRegionTimer=null;
      if(!host.isConnected||!uid||uid!==me()||!dlg?.open||!dlg.contains(host))return;
      if(document.hidden){kartenNachladen(host,uid);return;}
      if(host.__rcLastMap?.uid!==uid)return;
      host.__rcRetryAt=0;
      void karteZeigen(host,host.__rcLastMap.o);
    },31000);
  }
  function karteFehlt(p){
    const state=kartenStand(p),da=state==='offen';
    if(state==='fertig')return '<p class="p696sp-hinweis" role="status">Karte verfügbar. Verbindung und Kartenanzeige prüfen.</p>';
    return da?'<p class="p696sp-hinweis" role="status">Karte angefragt. Sie kommt meist in wenigen Minuten.</p>':
      '<button type="button" class="p696sp-zeilenknopf" data-go="karteanfragen" data-lat="'+p[0].toFixed(3)+'" data-lon="'+p[1].toFixed(3)+'"><span><b>'+(state==='fehler'?'Kartenanfrage fehlgeschlagen. Erneut versuchen':'Karte anfordern')+'</b></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }
  // Karte zeigen: eigene Laufkarte, wenn es für den Ort eine Region gibt, sonst die Ortskarte mit Spur und „Karte anfragen“
  async function karteZeigen(host,o){
    if(!host)return;
    const p=o.punkt||o.segmente?.flat().at(-1);
    if(!p)return;
    const uid=me(),request=host.__rcDrawRequest={};
    host.__rcLastMap={uid,o};
    let ok=false;
    if(typeof P696Laufkarte!=='undefined'&&!(host.__rcRetryAt>Date.now())){
      // Neue GPS-Punkte dürfen die Wartezeit einer hängenden Karte nicht verlängern.
      const deadline=host.__rcMapDeadline??=performance.now()+3500;
      let timer;
      try{
        ok=await Promise.race([P696Laufkarte.zeigen(host,o),new Promise(resolve=>{
          timer=setTimeout(()=>resolve(false),Math.max(0,deadline-performance.now()));
        })]);
      }catch{ok=false}
      finally{
        clearTimeout(timer);
        if(request===host.__rcDrawRequest)delete host.__rcMapDeadline;
      }
    }
    if(!host.isConnected||uid!==me()||request!==host.__rcDrawRequest)return;
    if(!ok){
      if(!(host.__rcRetryAt>Date.now()))host.__rcRetryAt=Date.now()+30000;
      host.__rcMapTicket=null;
      const previousMap=host.__laufkarte;
      const overview=previousMap?.mode==='all';
      if(previousMap){
        previousMap.map.remove();
        delete host.__laufkarte;
      }
      // A newer fix can arrive before the recorded track catches up. Never bridge that gap.
      const recorded=o.segmente?.length?o.segmente:[],end=recorded.at(-1)?.at(-1);
      const segments=!recorded.length?[[p]]:!o.ganz&&(end?.[0]!==p[0]||end?.[1]!==p[1])?[...recorded,[p]]:recorded;
      // Vor dem Lauf bleibt das Feld ohne Karte zu, danach nur mit einer Spur. Unterwegs und im Ziel zeichnet die Ortskarte die Spur.
      const spur=host.dataset.hier===undefined&&(!o.ganz||(o.segmente||[]).some(x=>x.length>1));
      if(spur&&window.P696RunMap?.anzeigen)window.P696RunMap.anzeigen(host,{segments,live:!o.ganz,overview,theme:'dark',height:218,trackColor:trailColor()});
      else host.innerHTML=spur?runMap([],{segments,live:!o.ganz}):'';
      const fehlt=host.parentElement?.querySelector('[data-karte-fehlt]');
      if(fehlt){
        // Die lokale Ortskarte kann den ganzen Lauf auch ohne Regionalkacheln abdecken.
        // Vor dem Start ist die Vorschau eingeklappt, also die Fläche direkt prüfen.
        const covered=host.dataset.hier!==undefined?window.P696RunMap?.coversPoint?.(p):
          spur&&host.querySelector('.run-map[data-coverage="full"]');
        if(covered)fehlt.hidden=true;
        else {
          fehlt.hidden=false;
          const state=kartenStand(p);
          if(state==='offen')kartenNachladen(host,uid);
          if(!fehlt.firstChild||fehlt.dataset.region!==String(state)||fehlt.__uid!==uid){
            fehlt.innerHTML=karteFehlt(p);fehlt.dataset.region=String(state);fehlt.__uid=uid;
          }
          fehlt.__host=host;
        }
      }
    }else{
      clearTimeout(host.__rcRegionTimer);host.__rcRegionTimer=null;
      host.__rcRetryAt=0;
      const fehlt=host.parentElement?.querySelector('[data-karte-fehlt]');
      if(fehlt)fehlt.hidden=true;
    }
    host.classList.toggle('wartet',!host.firstChild);
  }
  let hierLetzt=null;
  async function standortZeigen(){
    const host=dlg?.querySelector('[data-hier]');if(!host)return;
    const uid=me();if(!uid)return;
    if(hierLetzt?.uid===uid&&Date.now()-hierLetzt.t<120000){void karteZeigen(host,{punkt:hierLetzt.p});return;}
    try{
      const st=await navigator.permissions?.query({name:'geolocation'});
      if(st?.state!=='granted'||!navigator.geolocation||uid!==me()||!host.isConnected)return;
      const pos=await new Promise((ok,nein)=>navigator.geolocation.getCurrentPosition(ok,nein,{maximumAge:60000,timeout:8000,enableHighAccuracy:false}));
      if(uid!==me()||!host.isConnected)return;
      hierLetzt={uid,t:Date.now(),p:[pos.coords.latitude,pos.coords.longitude]};
      const h=dlg?.querySelector('[data-hier]');if(h)void karteZeigen(h,{punkt:hierLetzt.p});
    }catch(_){}
  }
  function laufSegmente(run,points){
      if(run.spiel)return E.routeParts(points,true).map(line=>line.map(p=>[p[1],p[2]]));
      const segments=[];
      let prev=null,line;
      for(const p of points){
        if(p[3]>45){prev=null;continue;}
        if(!prev||!E.segment(prev,p)){line=[];segments.push(line);}
        line.push([p[1],p[2]]);prev=p;
      }
      return segments;
  }
  function live(){if(!dlg?.open||tab!=='lauf')return;const {run,signal}=T.state();if(!run)return;
    const set=(id,txt)=>{const el=dlg.querySelector(id);if(el)el.textContent=txt;};
    // Aktiv-XP gibt es nur außerhalb der Spielrunden
    if(!run.spiel)window.svLadeRing?.(dlg.querySelector('#p696live'),run.moving,T.state().active);
    set('#p696dist',km(run.preview));set('#p696gps',signal);
    const wz=dlg.querySelector('[data-wach]');if(wz&&(wz.dataset.wach==='an')!==T.state().wach)wz.outerHTML=wachZeile();
    if(run.spiel&&run.phase==='recording'){zeitZeigen();if(!sekTakt)sekTakt=setInterval(zeitZeigen,1000);}
    const feld=dlg.querySelector('#p696live');
    if(feld&&!run.spiel){
      const active=T.state().active;
      tempoZeigen(run,active,feld);
      if(active&&!sekTakt)sekTakt=setInterval(zeitZeigen,1000);
    }
    const host=dlg.querySelector('#p696route'),points=run.data.punkte;
    if(host&&host.dataset.count!==String(points.length)){
      const segments=laufSegmente(run,points);
      host.dataset.count=String(points.length);
      if(spielRunde()){const letzt=segments.at(-1)?.at(-1)??(hierLetzt?.uid===me()&&Date.now()-hierLetzt.t<120000?hierLetzt.p:null);void karteZeigen(host,{segmente:segments,punkt:host.classList.contains('ganz')?null:letzt,ganz:host.classList.contains('ganz')});}
      else host.innerHTML=runMap([],{segments,live:true})||'<p>Deine Laufspur erscheint mit dem ersten Standort.</p>';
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
    let body=rows?'<ul class="p696-events">'+rows+'</ul>':'';
    if(d.teilen)body+='<details><summary>Meine Erfolge im Team Pulse</summary>'+check('pulseaktiv','Neue Rekorde, Abzeichen, Wochengewinne und gemeinsame Läufe mit meinem Namen veröffentlichen',scores.aktiv)+action('pulsewahl','Freigabe speichern')+'</details>';
    else body+='<p>Die Freigabe persönlicher Ereignisse steht dir nach der Namensfreigabe in deinem Profil zur Verfügung.</p>';
    return '<details class="rc-more"><summary>Erfolge im Verein</summary>'+body+'</details>';
  }
  function feed(){
    const t=d.team||{};
    const stats=[['Heute',t.heute],['Diese Woche',t.woche],['Vorwoche',t.vorwoche]].filter(([,n])=>Number.isFinite(n));
    return '<div class="rc-feed-cover"><small>Teamtreff</small><h2>'+(t.heute_aktiv?fmt(t.heute_aktiv)+' heute gelaufen':'Heute im Team')+'</h2></div>'+
      (stats.length?'<div class="rc-team-km">'+stats.map(([label,n])=>'<div><small>'+label+'</small><strong>'+km(n)+' <small>km</small></strong></div>').join('')+'</div>':'')+
      (clubBesuch()?'<div data-lesefeed></div>':feedCards(d.sichtbar,{portraits:photos,moderate:d.admin}))+
      (d.teilnahme?pulseEvents():'');
  }
  function feedCards(rows,{portraits,readOnly=false,moderate=false}){
    if(!rows?.length)return '<p>Hier erscheinen Läufe, die Mitspieler für das Team freigeben.</p>';
    return rows.slice(0,40).map(r=>{
      const icons=P696Gemeinsam.reactionIcons(r)||'👍';
      const reactions=readOnly?'':'<button type="button" class="rc-react" aria-label="Reagieren" aria-haspopup="dialog" data-mine="'+esc(r.mein_emoji||'')+'" data-go="reagiere/'+esc(r.id)+'">'+icons+(r.reaktionen?' '+fmt(r.reaktionen):'')+'</button>';
      const comments=r.kommentare.map(x=>'<p><b>'+esc(x.name)+'</b> '+esc(x.text)+(moderate&&!readOnly?action('moderieren/'+x.id,'Entfernen'):'')+'</p>').join('');
      const count=r.kommentare.length;
      const label=count?fmt(count)+(count===1?' Kommentar':' Kommentare'):'Kommentieren';
      const composer=readOnly?'':field('Kommentar','text'+r.id,'','text','maxlength="450"')+action('kommentar/'+r.id,'Senden');
      const reply=readOnly&&!count?'':'<details class="rc-comment"><summary>'+label+'</summary>'+comments+composer+'</details>';
      const pace=r.meter>0&&r.zeit>0?clock(r.zeit*1000/r.meter):null;
      return '<article class="rc-post"><header>'+photo(r,portraits)+'<div><h3>'+esc(r.name)+'</h3><small>'+esc(date(r.am))+'</small></div></header>'+
        '<div data-p696-feedfoto="'+esc(r.id)+'"></div><div class="rc-team-km">'+
        '<div><small>Distanz</small><strong>'+km(r.meter)+' <small>km</small></strong></div>'+
        (r.zeit>0?'<div><small>Zeit</small><strong>'+clock(r.zeit)+'</strong></div>':'')+
        (pace?'<div><small>min/km</small><strong>'+pace+'</strong></div>':'')+'</div>'+
        (readOnly&&r.reaktionen?'<small>'+fmt(r.reaktionen)+(r.reaktionen===1?' Reaktion':' Reaktionen')+'</small>':'')+
        (readOnly?reply:'<div class="rc-feedback">'+reactions+reply+'</div>')+'</article>';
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
      if(['pace','five','ten'].includes(filter)&&!paceEligible(r))continue;
      let timed=null;
      if(filter==='five'||filter==='ten'){
        const target=filter==='five'?5:10;
        timed=rankTime(r,target);
        if(timed===null)continue;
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
    return section('Rangliste','<details class="rc-filters"><summary>Wertung &amp; Zeitraum</summary><div class="p696-filters">'+select('Wertung','rang',spielRunde()?spielWertungen:[['meter','Laufkilometer'],['xp','Gesamt-XP'],['pack','Wolfpack-Kilometer'],['tage','Aktive Tage'],['pace','Pace ab 5 km'],['five','5-km-Zeit'],['ten','10-km-Zeit'],['comeback','Comeback'],['hype','Hype-Man'],['mvp','Weekly MVP']],filter)+select('Zeitraum','zeit',periods,selectedPeriod)+(showMode?select('Läufe','modus',modes,selectedMode):'')+(mehrereTeams?select('Mannschaft','mannschaft',[['alle','Beide'],['1','Erste'],['2','Zweite']],teamFilter):'')+'</div></details>'+(info[filter]?'<p>'+esc(info[filter])+'</p>':'')+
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
  function splitsTable(r){
    const splits=checkedSplits({splits:r.splits,meter:r.messmeter??r.meter,zeit:r.sekunden??r.zeit});
    if(!splits?.length)return '';
    return '<table class="p696-splits"><caption>Kilometerzeiten</caption><thead><tr><th>km</th><th>Abschnitt</th><th>Gesamt</th></tr></thead><tbody>'+splits.map(([n,s,segment])=>'<tr><th>'+n+'</th><td>'+(segment===null?'—':clock(segment))+'</td><td>'+clock(s)+'</td></tr>').join('')+'</tbody></table>';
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
      return '<details data-run-id="'+esc(r.id)+'"><summary>'+esc(date(r.am))+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(sources[r.quelle]||r.quelle)+' · '+(r.indoor?'Indoor':'Outdoor')+' · '+clock(r.zeit)+(spielRunde()&&r.quelle==='gps'?' Gesamtzeit':' in Bewegung')+'</p>'+(spielRunde()?(groups?'<p>'+groups+'</p>':''):'<p>'+fmt(r.basis)+' Basis-XP · '+fmt(r.bonus)+' Wolfpack-XP'+(groups?' · '+groups:'')+'</p>')+(r.gruppenhinweis||r.gruppe_status==='abgelehnt'?'<p>'+esc(groupLabel(r.gruppe_status))+' · '+esc(r.gruppenhinweis||'')+'</p>':'')+((r.gruende||[]).length?'<p>'+esc(r.gruende.join(' · '))+'</p>':'')+splitsTable(r)+action('loeschen/'+r.id,'Lauf löschen')+'</details>';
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
  function kilometerBox(rest){
    const dist=rest<1000?Math.ceil(rest)+' m':km(Math.ceil(rest/10)*10)+' km';
    return `<article class="p696-boxrun rc-mile" aria-label="Nächste Kilometerbox">
      <svg class="rc-crate" viewBox="0 0 128 112" aria-hidden="true" fill="none">
        <defs>
          <linearGradient id="rc-case-front" x2=".28" y2="1"><stop stop-color="#474a46"/><stop offset="1" stop-color="#171c1b"/></linearGradient>
          <linearGradient id="rc-case-top" x2=".7" y2="1"><stop stop-color="#a7a395"/><stop offset=".55" stop-color="#595e57"/><stop offset="1" stop-color="#343936"/></linearGradient>
          <linearGradient id="rc-band" x2="0" y2="1"><stop stop-color="#ffce88"/><stop offset=".4" stop-color="#ff953e"/><stop offset="1" stop-color="#dd541e"/></linearGradient>
        </defs>
        <path d="M10 31 44 14 116 24 85 43Z" fill="url(#rc-case-top)" stroke="#b3aa9a"/>
        <path d="m85 43 31-19-2 57-31 22Z" fill="#141919" stroke="#525651"/>
        <path d="m10 31 75 12-2 60-72-15Z" fill="url(#rc-case-front)" stroke="#777971"/>
        <path d="M17 51 77 62 76 94 18 82Z" fill="#222724" stroke="#62645c"/>
        <path d="M10 43 85 56 116 36" stroke="#0c100f" stroke-width="5"/>
        <path d="M10 41 85 54 116 34" stroke="#929386"/>
        <path d="m17 32 32-17 10 1-32 18-1 56-9-1Z" fill="#171c1b" stroke="#535854"/>
        <path d="m66 40 33-18 10 1-33 19-2 59-9-2Z" fill="#191f1e" stroke="#565b55"/>
        <path d="M10 46 85 59 116 39" stroke="#ff873b" stroke-width="4"/>
        <path d="M85 59 116 39" stroke="#bc481f" stroke-width="4"/>
        <path d="M15 42l13 2v12l-12-2zm49 8 13 2v13l-13-3z" fill="#171a19" stroke="#919287"/>
        <path d="m18 46 7 1m42 7 7 1" stroke="#ffaf57" stroke-width="3"/>
        <path d="m34 24 51 8m-56-5 51 8m-55-5 51 8" stroke="#ff9d4c" stroke-width="1.6"/>
        <path d="m91 64 18-12v21L91 86z" fill="#0c1110" stroke="#484e49"/>
        <path d="m94 68 12-8m-12 13 12-8m-12 13 12-8" stroke="#626960" stroke-width="2"/>
        <g transform="matrix(1 .19 -.03 1 32 62)"><path fill="url(#rc-band)" d="M0 0h30v18H0z"/><text x="15" y="14" text-anchor="middle" fill="#1b201d" style="font:800 15px Heim,InterV,sans-serif;letter-spacing:0">696</text></g>
      </svg>
      <div><h3>Nächste Kilometerbox</h3><span>Noch</span> <strong>${dist}</strong></div>
      <progress aria-label="Fortschritt zur Kilometerbox" aria-valuetext="Noch ${dist} von 9,6 km" max="9600" value="${9600-rest}"></progress>
    </article>`;
  }
  function bindPackDeck(previous){
    const deck=dlg.querySelector('#p696boxes .rc-deck');
    if(!deck)return;
    const cards=[...deck.children],owner=me(),round=d.id;
    deck.selectedPack=()=>({owner,round,id:cards[current()]?.dataset.packId});
    if(previous?.id&&previous.owner===owner&&owner===viewOwner&&previous.round===round){
      const selected=cards.find(card=>card.dataset.packId===previous.id);
      if(selected)deck.scrollLeft=selected.offsetLeft-cards[0].offsetLeft;
    }
    if(cards.length<2){deck.removeAttribute('tabindex');return;}
    deck.setAttribute('role','group');
    deck.setAttribute('aria-label','Meine Packs');
    const position=document.createElement('span');
    position.className='rc-pack-position';
    position.setAttribute('aria-live','polite');
    deck.previousElementSibling.append(position);
    let shown=-1;
    function current(){
      if(cards.length<2)return 0;
      const step=cards[1].offsetLeft-cards[0].offsetLeft;
      if(deck.scrollLeft>0&&deck.scrollLeft>=deck.scrollWidth-deck.clientWidth-1)return cards.length-1;
      return Math.max(0,Math.min(cards.length-1,Math.round(deck.scrollLeft/(step||1))));
    }
    function sync(){
      const index=current();
      if(index===shown)return;
      shown=index;
      position.textContent=(index+1)+' / '+cards.length;
    }
    deck.addEventListener('scroll',sync,{passive:true});
    deck.addEventListener('keydown',event=>{
      if(event.target!==deck||event.altKey||event.ctrlKey||event.metaKey)return;
      const next={ArrowLeft:current()-1,ArrowRight:current()+1,Home:0,End:cards.length-1}[event.key];
      if(!Number.isInteger(next))return;
      event.preventDefault();
      const card=cards[Math.max(0,Math.min(cards.length-1,next))];
      deck.scrollTo({left:card.offsetLeft-cards[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    sync();
  }
  function inventory(){
    if(!locker)return '<p>Das Inventar ist mit Verbindung zum Vereinsserver verfügbar.</p>';
    const boxes=locker.boxen||[], trophies=locker.trophaeen||[], picks=locker.option?.liebling||[];
    const next=9600-verified().reduce((a,r)=>a+r.meter,0)%9600;
    const boxCard=b=>{
      const reason=b.herkunft||({distanz:'Kilometerbox',woche:'Trainingsserie',wichteln:'Geschenk',key:'Golden Key'})[String(b.grund).split('/')[0]]||'Vereinschallenge';
      const moves=!b.gueltig?'Nach einer Laufkorrektur zurückgenommen':!b.offen?action('oeffnen/'+b.id,'Pack öffnen',true):b.aktiv?'Ausgerüstet':b.aktiviert?'Eingesetzt am '+date(b.aktiviert):Date.now()>Date.parse(d.ende)?'Challenge beendet':action('item/'+b.id,'Item einsetzen')+(!d.jugendschutz?action('geben/'+b.id,'Verschenken'):'');
      return '<article class="p696-item" data-pack-id="'+esc(b.id)+'">'+(b.gueltig&&!b.offen?'<span class="p696sp-foil '+boxTier(b)+'" aria-hidden="true"></span>':emblem(b.item?.code||'box',b.stufe))+'<small>'+esc(b.stufe)+' · '+esc(reason)+'</small><h3>'+esc(b.item?.titel||'Überraschungspack')+'</h3>'+(b.item?'<p>'+esc(b.item.zweck)+'</p>':'')+'<div class="p696-item-actions">'+moves+'</div></article>';
    };
    const active=boxes.filter(b=>b.gueltig&&b.aktiv);
    const equipped=active.length?section('Ausgerüstete Booster','<div class="p696-equipped">'+active.map(b=>'<article>'+emblem(b.item?.code||'bolt',b.stufe)+'<div><b>'+esc(b.item?.titel)+'</b><p>'+esc(b.item?.zweck)+'</p></div></article>').join('')+'</div>'):'';
    const missionCard=m=>'<article class="p696-mission"><h4>'+esc(m.titel)+'</h4><p>'+fmt(m.stand)+' von '+fmt(m.ziel)+' · '+fmt(m.xp)+' XP · bis '+date(m.ende)+'</p><progress aria-label="'+esc(m.titel)+'" value="'+Math.min(m.stand,m.ziel)+'" max="'+m.ziel+'"></progress></article>';
    const brief=(v,metric)=>['meter','laengster','indoor','outdoor','pack_meter'].includes(metric)?km(v)+' km':fmt(v);
    const medals=d.abzeichen||[],won=medals.filter(b=>b.ziel>0&&b.stand>=b.ziel&&!(b.stufe==='Secret'&&!b.merkmal)).length;
    const awards=medals.map(b=>{
      const secret=b.stufe==='Secret'&&!b.merkmal,earned=!secret&&b.ziel>0&&b.stand>=b.ziel;
      return '<article class="p696-medal '+(earned?'earned':'')+'">'+emblem(secret?'lock':b.merkmal,b.stufe)+'<small>'+esc(b.stufe)+'</small><h4>'+esc(challengeLabel(b.titel))+'</h4>'+(secret?'<p>Wird beim Erreichen enthüllt.</p>':'<p>'+brief(b.stand,b.merkmal)+' / '+brief(b.ziel,b.merkmal)+(earned?' · Erreicht':'')+'</p><progress aria-label="'+esc(challengeLabel(b.titel))+'" value="'+b.stand+'" max="'+b.ziel+'"></progress>')+'</article>';
    }).join('');
    const suggestions=(locker.partner_vorschlaege||[]).map(v=>{
      const open=v.status==='offen';
      const response=v.empfangen&&open?action('partner_annehmen/'+v.id,'Vorschlag annehmen')+action('partner_ablehnen/'+v.id,'Ablehnen'):'';
      return '<article><b>'+esc(v.name)+'</b><p>'+date(v.ab)+' bis '+date(v.bis)+' · '+esc(v.status)+'</p>'+response+'</article>';
    }).join('');
    const favorites=[...new Set(trophiesForSeason().map(b=>b.titel))];
    const tierRows=(locker.stufen||[]).map(t=>'<article class="p696-medal '+(t.stand>=t.ziel?'earned':'')+'">'+emblem(t.titel,metals[t.stufe])+'<small>'+esc(metals[t.stufe])+'</small><h4>'+esc(challengeLabel(t.titel))+'</h4><p>'+(['ROAD WARRIOR','INDOOR ENGINE'].includes(t.titel)?km(t.stand)+' / '+km(t.ziel)+' km':fmt(t.stand)+' / '+fmt(t.ziel))+' · '+fmt(t.xp)+' XP</p><progress aria-label="'+esc(challengeLabel(t.titel))+'" value="'+Math.min(t.stand,t.ziel)+'" max="'+t.ziel+'"></progress></article>').join('');
    const archive=trophies.map(b=>'<li>'+emblem(b.titel,trophyTier(b))+'<span><b>'+esc(challengeLabel(b.titel))+'</b><br>'+esc(trophyTier(b))+' · '+esc(challengeLabel(b.challenge))+' · '+date(b.am)+'</span></li>').join('');
    return (boxes.length?'<div class="rc-collection"><h2>Sammlung</h2><span>'+boxes.filter(b=>b.gueltig&&!b.offen).length+' ungeöffnet</span></div>'+
      section('Meine Packs','<div class="p696-items rc-deck" tabindex="0">'+[...boxes].sort((a,b)=>Number(b.gueltig&&!b.offen)-Number(a.gueltig&&!a.offen)).map(boxCard).join('')+'</div>','p696boxes'):'<div class="rc-collection"><h2>Sammlung</h2></div>')+
      (globalThis.svSportRewards?.('lauf',d)||'')+(typeof P696Club!=='undefined'?P696Club.patch?.(d)||'':'')+kilometerBox(next)+

      equipped+weeklyLocker()+(suggestions?section('Vorgeschlagene Laufpartner',suggestions):'')+(locker.missionen?.length?section('Missionen des Vereins',locker.missionen.map(missionCard).join('')):'')+
      (d.teilnahme&&d.darf&&!d.jugendschutz?'<button type="button" class="rc-social-link" data-go="tab/puls"><span>Teamtreff</span><strong>'+(d.team?.heute_aktiv?fmt(d.team.heute_aktiv)+' heute gelaufen':'Läufe im Team')+'</strong></button>':'')+
      (medals.length||tierRows||archive||favorites.length?section('Trophäen',(medals.length?'<div class="rc-medal-cover"><strong>'+won+' <small>/ '+medals.length+'</small></strong><span>Freigeschaltet</span></div><div class="p696-items">'+awards+'</div>':'')+(tierRows?'<details><summary>Medaillenserien</summary><div class="p696-items">'+tierRows+'</div></details>':'')+
        (archive?'<details><summary>Gewonnene Trophäen · '+trophies.length+'</summary><ul class="p696-archive">'+archive+'</ul></details>':'')+
        (favorites.length?'<details class="rc-trophy-picks"><summary>Im Profil zeigen</summary><fieldset><legend>Bis zu drei Trophäen</legend>'+favorites.map((t,i)=>'<label class="p696-check"><input type="checkbox" name="fav'+i+'" value="'+esc(t)+'" '+(picks.includes(t)?'checked':'')+'>'+esc(challengeLabel(t))+'</label>').join('')+action('favoriten','Auswahl speichern')+'</fieldset></details>':''),'p696trophies'):'');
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
  const privateWinter=()=>clubBesuch()&&spielRunde()&&!offline&&d.jugendschutz===false&&
    d.id==='00000000-0696-4000-8000-000000000002'&&me()&&me()===viewOwner;
  let stopPrivate=null;
  function privateRun(host){
    if(!host||!privateWinter())return;
    const button=host.querySelector('button'),status=host.querySelector('output');
    let geo;
    let generation=0,watch=null,timer=null,last=null,meters=0,seconds=0,running=false;
    const valid=()=>host.isConnected&&!host.closest("details:not([open])")&&dlg?.open&&tab==='admin'&&privateWinter()&&!T.state().run&&!document.hidden;
    function stop(message=''){
      generation++;running=false;
      if(watch!==null)geo.clearWatch(watch);
      watch=null;last=null;clearInterval(timer);
      document.removeEventListener('visibilitychange',hide);
      window.removeEventListener('pagehide',hide);
      button.textContent='GPS-Test starten';
      status.textContent=message;
      meters=seconds=0;
    }
    function hide(){stop()}
    const totals=()=>Math.round(meters)+' m · '+clock(Math.floor(seconds))+' in Bewegung';
    function position({coords:c,timestamp}){
      if(!running)return;
      if(!valid()){stop();return}
      const next=E.point(c.latitude,c.longitude,c.accuracy,timestamp,0);
      if(!next||c.accuracy>45||timestamp<Date.now()-15000||timestamp>Date.now()+1000){
        status.textContent='Genaues GPS gesucht …';return;
      }
      if(last&&next[0]<=last[0])return;
      const part=E.segment(last,next);last=next;
      if(part){meters+=part.m;seconds+=part.dt}
      status.textContent=totals();
    }
    stopPrivate=stop;
    for(let section=host;section;section=section.parentElement?.closest('details')){
      section.addEventListener('toggle',()=>{if(!section.open)stop()});
    }
    button.onclick=()=>{
      if(running){stop('Test beendet · '+totals());return}
      if(!valid()){stop(T.state().run?'Zuerst den offenen Lauf abschließen.':'');return}
      try{geo=navigator.geolocation}catch{stop('Standortzugriff fehlt.');return}
      if(!geo?.watchPosition){stop('GPS ist hier nicht verfügbar.');return}
      running=true;button.textContent='Test beenden';status.textContent='GPS wird gesucht …';
      document.addEventListener('visibilitychange',hide);
      window.addEventListener('pagehide',hide);
      timer=setInterval(()=>{if(!valid())stop()},1000);
      try{
        const session=++generation;
        watch=geo.watchPosition(fix=>{if(session===generation)position(fix)},error=>{
          if(!running||session!==generation)return;
          if(error.code===1)stop('Standortzugriff fehlt.');
          else status.textContent='GPS-Signal schwach …';
        },{enableHighAccuracy:true,maximumAge:0,timeout:15000});
      }catch{stop('GPS konnte nicht starten.')}
    };
  }
  function management(){
    if(!admin)return '<p>Vereinsverwaltung wird geladen.</p>';
    const k=admin.challenge, winter=k.id==='00000000-0696-4000-8000-000000000001';return '<div class="p696-kicker">VEREINSLEITUNG</div><h2>Challenge verwalten</h2>'+
      (privateWinter()?'<details class="p696-block" data-private-run><summary>Privater Test · 1. Mannschaft</summary><p>GPS nur bei geöffnetem Test. Keine Speicherung, Teamkilometer, Posts oder Belohnungen.</p><div class="p696-actions"><button type="button" class="p696-btn">GPS-Test starten</button></div><output></output></details>':'')+
      // Alter Mannschaftsfeed und alte Vorschau nur außerhalb von Spielrunden (0.99.732)
      (k.spiel?'':action('spieleransicht','Mannschaftsfeed ansehen')+'<details class="p696-block"><summary>Winterrunde · Vorschau</summary><div class="wrDemo"></div></details>')+
      section('Zeitraum und Ziel',field('Name','name',k.name)+field('Start, lokale Zeit','start',local(k.start_am),'datetime-local')+
      field('Ende, lokale Zeit','ende',local(k.ende),'datetime-local')+field(winter?'Festes Startziel in km':'Teamziel in km','ziel',k.ziel/1000,'number',winter?'readonly':'step="0.1"')+
      select('Mannschaften','team',[['beide','Erste und Zweite'],['1','Erste'],['2','Zweite']],k.teams.length>1?'beide':k.teams[0])+
      field('GPS-Spuren aufbewahren, Tage','tage',k.aufbewahrung,'number','min="1" max="30"')+
      (k.spiel?'<p>Spielschicht an: Diese Runde läuft mit Packs, Gold und Karten. Anmeldung '+(k.anmeldung_offen?'offen':'noch geschlossen')+'.</p>':'')+
      (Array.isArray(k.multiplikatoren)&&!k.spiel?'<fieldset><legend>Wolfpack-Multiplikator</legend>'+k.multiplikatoren.map((v,i)=>field(i===3?'Ab fünf Läufern':(i+2)+' Läufer','faktor'+i,v,'number','min="1" max="1.5" step="0.01"')).join('')+'</fieldset>':'')+action('konfigurieren','Challenge speichern',true)+action('neu','Weitere Challenge anlegen'))+
      section('Mannschaftsbelohnungen',(admin.stufen||[]).map(r=>'<div class="p696-between"><span>'+esc(r.titel||'Mannschaftsbelohnung')+' · '+km(r.meter)+' km</span>'+action('reward/'+(r.id||'haupt'),'Bearbeiten')+(!r.haupt?action('rewardweg/'+r.id,'Entfernen'):'')+'</div>').join('')+((admin.stufen||[]).some(r=>r.haupt)?'':action('reward/haupt','Mannschaftsbelohnung anlegen'))+action('reward/neu','Zwischenbelohnung anlegen'))+
      section('Läufe prüfen',admin.pruefen.map(r=>'<details><summary>'+esc(r.name)+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(r.gruende.join(', ')||'Plausible Aufzeichnung')+'</p>'+
        action('detail/'+r.id,'Messungen und Entscheidung öffnen')+(!k.spiel&&r.gruppe_status&&(r.gruppenhinweis||r.gruppe_status!=='freigegeben')?action('gruppe/'+r.id,'Gruppenbonus prüfen'):'')+'</details>').join('')||'<p>Hier erscheint jeder eingereichte Lauf mit seinem Prüfstand.</p>')+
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
    // In Spielrunden im selben Blatt wie die Spielschicht: unten am Rand, Hauptknopf, darunter „Zurück“ (Lukas, 23.12.2026: Verwerfen sprang ins alte Design)
    if(dlg.classList.contains('p696spiel')){
      sub.className='p696-sheet p696sp';
      sub.innerHTML='<form novalidate><div class="p696sp-kopf"><h3>'+esc(title)+'</h3></div>'+body+'<p role="status" class="p696sp-status"></p>'+(save?'<button class="p696-btn primary p696sp-haupt">'+esc(accept)+'</button>':'')+
        '<div class="p696sp-blattfuss"><button type="button" class="p696sp-neben" data-zu>Zurück</button></div></form>';
    }else sub.innerHTML='<form><h3>'+esc(title)+'</h3>'+body+'<p role="status"></p><div class="p696-actions"><button type="button" class="p696-btn" data-zu>Schließen</button>'+(save?'<button class="p696-btn primary">'+esc(accept)+'</button>':'')+'</div></form>';
    dlg.append(sub);sub.showModal();sub.querySelector('[data-zu]').onclick=()=>sub.close();
    sub.onclose=()=>{sub.remove();if(typeof P696Spiel!=="undefined")P696Spiel.blattZu?.();};sub.querySelector('form').onsubmit=async e=>{e.preventDefault();const btn=sub.querySelector('button.primary');if(!btn||btn.disabled)return;btn.disabled=true;
      try{if(viewOwner!==me())throw new Error('Das Konto wurde gewechselt.');await save(Object.fromEntries(new FormData(e.target)));}catch(err){sub.querySelector('[role=status]').textContent=err.message;btn.disabled=false;return;}sub.close();if(sub.ohneNeuladen)return;try{await refresh();}catch(err){msg(err.message);}};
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
    const uid=me(),round=d.id,dialog=dlg;
    const valid=()=>uid&&me()===uid&&dlg===dialog&&dialog?.open&&d?.id===round;
    if(!valid())return;
    const name=includeName?window.__SVBC_USER?.name:null;
    const [w,h]=format.split(':').map(Number),team=w===16;
    const cv=document.createElement('canvas');cv.width=team?1920:1080;cv.height=Math.round(cv.width*h/w);
    const ctx=cv.getContext('2d'),t=d.team||{},own=ownHighlights(),width=cv.width,height=cv.height,margin=Math.round(width*.065);
    const img=new Image();
    img.src=team?'project696/media/winterstart.webp':'project696/media/ziel.webp';
    let timer,ready=false;
    try{
      ready=await Promise.race([img.decode().then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),1800)})]);
    }catch{ /* Das lokale Motiv funktioniert auch ohne geladenes Foto. */ }
    finally{clearTimeout(timer)}
    if(!valid())return;
    const cover=ctx.createLinearGradient(0,0,width,height);
    if(ready&&img.naturalWidth){
      const scale=Math.max(width/img.width,height/img.height);
      ctx.drawImage(img,(width-img.width*scale)/2,(height-img.height*scale)/2,img.width*scale,img.height*scale);
      cover.addColorStop(0,'rgba(10,13,16,.85)');cover.addColorStop(1,'rgba(10,13,16,.64)');
    }else{
      cover.addColorStop(0,'#101819');cover.addColorStop(.58,'#203837');cover.addColorStop(1,'#0c1015');
    }
    ctx.fillStyle=cover;ctx.fillRect(0,0,width,height);
    if(!ready){
      ctx.save();ctx.translate(width*.94,height*.55);ctx.rotate(-.43);
      for(let i=0;i<8;i++){
        ctx.beginPath();ctx.ellipse(0,0,width*(.19+i*.03),height*(.45+i*.03),0,0,Math.PI*2);
        ctx.strokeStyle=i===2?'#d6ff414d':'#a7ede323';ctx.lineWidth=i===2?6:2;ctx.stroke();
      }
      ctx.restore();
    }
    const write=(text,x,y,size,color='#fff',bold=false,max=width-2*margin)=>{
      const font=bold?'Anton, sans-serif':'InterV, sans-serif';
      ctx.fillStyle=color;ctx.font=size+'px '+font;
      let value=String(text);
      const measured=ctx.measureText(value).width;
      if(measured>max){
        // Lange Namen proportional setzen, nicht horizontal zusammenpressen.
        const numeric=/^\d/.test(value);
        ctx.font=Math.floor(size*Math.max(numeric?0:.78,max/measured))+'px '+font;
        if(!numeric&&ctx.measureText(value).width>max){
          const chars=Array.from(value);
          while(chars.length&&ctx.measureText(chars.join('')+'…').width>max)chars.pop();
          value=chars.join('').trimEnd()+'…';
        }
      }
      ctx.fillText(value,x,y);
    };
    ctx.save();ctx.translate(margin,height*.105);ctx.transform(1,0,-.4,1,0,0);ctx.fillStyle='#d6ff41';
    for(let i=0;i<2;i++)ctx.fillRect(i*width*.014,-width*.021,width*.009,width*.021);
    ctx.restore();
    write('696 RUN CLUB  ·  SV/BSC MÖRLENBACH',margin+width*.04,height*.105,Math.round(width*.024),'#d6ff41');ctx.fillStyle='#d6ff41';ctx.fillRect(margin,height*.135,width*.10,6);
    write(team?'Teamrückblick':season.beendet?'Dein Saisonrückblick':'Deine Laufbilanz',margin,height*.225,Math.round(width*.047),'#f4f3ed',true);
    write(challengeLabel(d.name),margin,height*.29,Math.round(width*.029),'#d0dbe7');
    write(km(team?t.meter:own.distance)+' KM',margin,height*.50,Math.round(width*.108),'#fff',true);
    const count=(n,one,many)=>[fmt(n,0),Number(n)===1?one:many];
    const rows=team?[
      count(t.anzahl,'bestätigter Lauf','bestätigte Läufe'),
      count(Math.round((t.zeit||0)/60),'Trainingsminute','Trainingsminuten'),
      count(t.aktive,'aktiver Teilnehmer','aktive Teilnehmer'),
      count(t.teamlaeufe,'gemeinsamer Lauf','gemeinsame Läufe')
    ]:[
      count(own.runs.length,'bestätigter Lauf','bestätigte Läufe'),
      count(own.activeDays,'Lauftag','Lauftage'),
      ...(own.longest?[[km(own.longest.meter)+' km','längster Lauf']]:[]),
      ...(own.bestPace?[[clock(own.bestPace)+' /km','beste Pace ab 5 km']]:[])
    ];
    for(const [i,[v,label]] of rows.entries()){
      const x=margin+(i%2)*(width*.47),y=height*((team ? .635:.62)+Math.floor(i/2)*(team ? .15:.13));
      const size=Math.round(width*(team ? .033:.038));
      ctx.fillStyle='#7892aa';ctx.fillRect(x,y-size*1.22,width*.37,2);
      write(v,x,y,size,'#dff4bd',true,width*.38);
      write(label,x,y+height*(team ? .045:.032),Math.round(width*.020),'#eff4f9',false,width*.38);
    }
    const footer=team?'Unsere Mannschaft':includeName?String(name||'Mein Laufprofil'):'Mein Laufprofil';
    write(footer,margin,height*.93,Math.round(width*.026),'#fff',true);
    const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));if(!blob)throw new Error('Die Grafik konnte nicht gespeichert werden.');
    if(!valid())return;
    download(blob,'696-Run-Club-'+w+'x'+h+'.png');
  }
  const act=(art,p={})=>rpc('p696_aktion',{c:d.id,art,p});
  const lockAct=(aktion,p={})=>rpc('p696_locker',{c:d.id,aktion,p});
