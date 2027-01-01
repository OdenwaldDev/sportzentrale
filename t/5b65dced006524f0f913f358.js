     status.toggleAttribute('data-reachable',watchReady);
     const change=el.querySelector('.sport-change');
     if(change)change.textContent=watchReady?'Andere Uhr':selected?'Gerät wechseln':'Uhr auswählen';
     const install=el.querySelector('.sport-beta');
     if(install)install.hidden=watchReady;
     if(state?.waiting&&++attempt<=2)setTimeout(check,800);
     status.textContent=state?.waiting?'':state?.reachable===true?
      (setup.os==='ios'?'Apple Watch erreichbar':'Wear OS erreichbar'):
      state?.installed===true?'Watch-App installiert':state?.paired===true?'Apple Watch gekoppelt':'';
    }catch{if(current===request&&valid()&&rev===ticket){
     watchReady=false;delete status.dataset.reachable;status.textContent='';
     const install=el.querySelector('.sport-beta');if(install)install.hidden=false;
    }}
   };
   erneut=check;void check();
  }
  function devices(){
   const ios=setup.os==='ios',options=hzUhrAnleitung(ios);
   show('health','696 · 01 / 03','Welche Uhr?','Wähle die App, mit der deine Uhr synchronisiert.','',()=>{},()=>connect());
   el.dataset.watch='pick';go.hidden=true;skip.textContent='Zurück';
   const list=sportUhrListe(options,(brand,label,info)=>{
     if(!valid())return;
     selected=brand;
     show('intro','696 · 02 / 03',label,info,'Weiter zu '+source,()=>connect(brand),devices);
     el.dataset.watch='guide';skip.textContent='Zurück';
   });
   go.before(list);
  }
  function connect(brand=''){
   selected=brand;watchReady=false;
   show('health',brand?'696 · 03 / 03':'01 · '+source,brand?source:'Deine Uhr',
    'Wähle in '+source+', ob du Schlaf, Puls und Aktivenergie mit SVBSC teilst.',
    'Freigaben auswählen',async()=>{
     delete status.dataset.reachable;
     const reply=await wait(setup.health);if(!reply)return;
     el.querySelector('.sport-beta')?.remove();
     health=true;
     el.querySelector('.sport-devices')?.remove();
     status.textContent=setup.os==='ios'?'Apple zeigt nur erlaubte Werte.':reply.result?.granted?.length?'Auswahl übernommen.':'Keine Werte freigegeben.';
     const watch=(!selected||selected==='Apple Watch'||selected==='Samsung Health')&&typeof fwWatchSource==='function'&&fwWatchSource();
     go.textContent=watch?'Live-Puls einrichten':'Weiter';
     go.onclick=()=>{if(valid())watch?uhrHilfe(watchReady?1:0):next()};skip.hidden=!watch;
     if(watch)skip.textContent='Ohne Live-Puls weiter';
    },next);
   if(typeof hzUhrAnleitung==='function'){
    const choose=document.createElement('button');
    choose.type='button';choose.className='sport-devices sport-change';
    choose.textContent=brand?'Gerät wechseln':'Uhr auswählen';
    choose.onclick=()=>{if(valid()&&!go.disabled)devices()};
    go.before(choose);el.dataset.watch='connect';
   }
   if(!brand||brand==='Apple Watch'||brand==='Samsung Health'){
    betaLink(setup.os==='ios'?'Apple Watch testen':'Galaxy Watch testen',()=>beta(()=>connect(brand)));
    watchHint();
   }
  }
  if(manual&&direkt)connect();
  else {
   const ios=setup.os==='ios';
   const live=typeof fwWatchSource==='function'&&fwWatchSource();
   show('intro','696 · '+source,live?'Dein Puls im Training':'Deine Uhr im Team',
    live?'Sieh deinen Puls von der '+live.name+' beim Laufen und im Gym direkt auf dem Handy.':
     'Hol dir Schlaf, Puls und Aktivenergie aus '+source+'. Wir zeigen dir auch, wie du '+(ios?'die Apple Watch':'die Galaxy Watch')+' testen kannst.',
    'Jetzt verbinden',connect,()=>close(false));
  }
  el.oncancel=e=>{e.preventDefault();close(false)};
  el.onclose=()=>{rev++;el.remove();if(pushDialog?.el===el)pushDialog=null};
  document.body.append(el);
  try{el.showModal()}catch{el.remove();return false}
  if(resume!==undefined)void beta(connect);
  else if(manual&&direkt&&erneut)void erneut();
  pushDialogKonto(el,id);
  pushDialog={el,id,check:()=>{
   if(!valid()){el.close();return}
   // Bei der Rückkehr nur lesen. Die Systemabfrage bleibt immer an einen Tipp gebunden.
   if(!go.disabled&&erneut)return erneut();
  }};
  return true;
}
async function pushStart(){
  if(I1.pushPausiert||document.hidden)return;
  if(pushDialog){
    if(pushDialog.id!==pushKonto()){pushDialog.el.close();pushEinstieg()}
    else if(document.visibilityState==='visible')await pushDialog.check(false);
    return;
  }
  if(pushPrueft||!pushBereit())return;
  const id=pushKonto(),stand=I1.pushRevision;
  const aktuell=()=>stand===I1.pushRevision&&!document.hidden&&id===pushKonto()&&pushBereit();
  pushPrueft=true;
  try{
    if(typeof n2Meine==='function'){
      const me=await n2Meine();
      if(!aktuell()||!me?.lernen)return;
      if(typeof jkSportBerechtigt==='function'&&jkSportBerechtigt(id)){
        if(sportFaellig(id,me.lernen,Date.now(),true)&&jkSportDialog(id))return;
      }else if(sportEinstieg(id,me.lernen)){
        if(pushDialog?.el?.open||!sportStand(id,me.lernen)['sport:fertig'])return;
        // Nach dem Einrichten nicht sofort erneut nach Mitteilungen fragen.
        if(!me.lernen['push:zeit']&&pushStand(id)<=1){
          pushMerken(id);void pushHinweisSpeichern(id);return;
        }
      }
      const remote=me.lernen['push:zeit'];
      if(Number.isSafeInteger(remote)&&remote>pushStand(id)&&remote<=Date.now())pushMerken(id,remote);
      if(me.lernen['push:gesehen']===true&&pushStand(id)<=1&&!remote){
        pushMerken(id);void pushHinweisSpeichern(id);return;
      }
    }
    if(pushTermin(id))return;
    if(pushStand(id)===1){pushMerken(id);void pushHinweisSpeichern(id);return}
    const state=await svPushState();
    if(state==='on')return;
    if(!aktuell()||pushTermin(id)||!['off','denied'].includes(state))return;
    const el=document.createElement('dialog');
    el.className='sv-push-week';
    el.setAttribute('aria-labelledby','pushWeekTitle');
    el.innerHTML=`<header><small>SV/BSC MÖRLENBACH</small><h2 id="pushWeekTitle">Bleib am Ball.</h2></header>
      <section><p>Neue Trainingszeit oder anderer Treffpunkt? Dein Team erreicht dich direkt.</p>
      <p role="status"></p><button type="button" class="btn"></button>
      <button type="button" class="btn ghost">Später</button></section>`;
    const [main,later]=el.querySelectorAll('button'),msg=el.querySelector('[role=status]');
    let busy=false,mode;
    function show(st){
      mode=st;
      const path=i1IOS()?'Einstellungen → Mitteilungen → SVBSC → Mitteilungen erlauben':
        /Android/.test(navigator.userAgent)&&i1App()?'SVBSC-Symbol gedrückt halten → App-Info → Benachrichtigungen zulassen':
        'In den Website-Einstellungen deines Browsers Mitteilungen erlauben.';
      msg.textContent=st==='denied'?path:st==='off'?'Bestätige die Anfrage auf deinem Handy.':'Gerät noch nicht bestätigt. Bitte prüfe deine Verbindung.';
      main.textContent=st==='off'?'Aktivieren':'Status prüfen';
    }
    const valid=()=>el.open&&id===pushKonto();
    async function check(tap){
      if(!valid()){el.close();return}
      if(busy)return;
      busy=true;main.disabled=true;
      try{
        if(tap&&mode==='off')await svPushOn(false);
        if(!valid())return;
        const next=await svPushState();
        if(!valid())return;
        if(next==='on'){el.close();kToast('Mitteilungen sind aktiv.')}
        else if(next==='unsupported'||next==='ios-install')el.close();
        else show(next);
      }catch{if(valid())show('unknown')}
      finally{busy=false;main.disabled=false;if(id!==pushKonto())el.close()}
    }
    main.onclick=()=>check(true);
    later.onclick=()=>el.close();
    el.onclose=()=>{el.remove();if(pushDialog?.el===el)pushDialog=null};
    show(state);
    document.body.append(el);
    try{el.showModal()}catch{el.remove();return}
    pushDialogKonto(el,id);
    pushDialog={el,id,check};
    pushMerken(id);void pushHinweisSpeichern(id);
  }finally{pushPrueft=false}
}
function pushEinstieg(){
  if(I1.pushPausiert||I1.pushTimer)return;
  I1.pushTimer=setTimeout(()=>{I1.pushTimer=null;pushStart().catch(()=>{})},1200);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)I1.pushRevision=(I1.pushRevision||0)+1;else pushEinstieg()});
window.addEventListener('pageshow',pushEinstieg);
// Die Store-Hüllen melden kurze Wechsel in die Einstellungen auch ohne pageshow.
function pushAktiv(aktiv){
  if(!aktiv)I1.pushRevision=(I1.pushRevision||0)+1;
  I1.pushPausiert=!aktiv;
  if(aktiv)pushEinstieg();
  else{clearTimeout(I1.pushTimer);I1.pushTimer=null}
}
window.addEventListener('sv-native-pause',()=>pushAktiv(false));
window.addEventListener('sv-native-resume',()=>pushAktiv(true));
window.addEventListener('sv-app-active',e=>pushAktiv(e.detail===true));
window.addEventListener('p696track',()=>{if(pushDialog&&P696Tracker.state().run)pushDialog.el.close()});
function i1Inhalt(art,store){
  if(store)return `<div class="i1-kopf"><b>SVBSC auf deinem Handy</b></div><p>Melde dich in der App mit deinem Vereinszugang an.</p>
    <div class="i1-knoepfe"><a class="btn" href="${svEsc(s114Link(store))}">${store==='android-hilfe'?'Installationsweg öffnen':store==='android'?'Zu Google Play':store==='ios'?'Zu TestFlight':'Zum App Store'}</a><button type="button" class="btn ghost" data-i1="spaeter">Später</button></div>`;
  const vorteile=`<ul class="i1-vt"><li>${SVI('bell')}<span>Mitteilungen bei Abstimmungen, Kandidaten und Neuigkeiten</span></li>
    <li>${SVI('check')}<span>Startet sofort, ohne Adressleiste, bleibt angemeldet</span></li><li>${SVI('refresh')}<span>Aktualisiert sich von selbst</span></li></ul>`;
  let wie;
  if(I1.ev&&!i1IOS())wie=`<div class="i1-knoepfe"><button class="btn" type="button" data-i1="install">📲 Jetzt installieren</button><button class="btn ghost" type="button" data-i1="spaeter">Später</button></div>`;
  else if(i1IOS())wie=`<ol class="i1-schritte"><li>Unten auf <b>Teilen</b> tippen <span class="i1-teilen" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></span></li>
      <li><b>„Zum Home-Bildschirm“</b> wählen und bestätigen</li><li>Ab dann über das neue Symbol öffnen und dort einmal anmelden</li></ol>
    <div class="i1-knoepfe"><button class="btn ghost" type="button" data-i1="spaeter">Später</button><button class="btn ghost" type="button" data-i1="habs">Erledigt</button></div>`;
  else wie=`<ol class="i1-schritte"><li>Oben rechts das <b>Browsermenü</b> öffnen (⋮)</li><li><b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b> wählen</li></ol>
    <div class="i1-knoepfe"><button class="btn ghost" type="button" data-i1="spaeter">Später</button><button class="btn ghost" type="button" data-i1="habs">Erledigt</button></div>`;
  return `<div class="i1-kopf"><div class="i1-ic"><img src="icon-192.png" alt="" width="40" height="40"></div><div><b>Sportzentrale als App</b><small>Auf dem Handy viel bequemer, und nur so kommen Mitteilungen an.</small></div></div>${vorteile}${wie}`;
}
async function i1Zeigen(force){
  if(I1.offen)return; const art=force||await i1Art(); if(!art)return;
  if(!force&&(!i1Frei()||(art==='push'&&!i1Angemeldet())))return;   // Installieren auch schon vor der Anmeldung (iPhone: App hat eigene Anmeldung)
  const store=art==='app'&&typeof s114Offen==='function'?(await s114Offen()||(s114Geraet()==='android'?'android-hilfe':'')):'';
  if(I1.offen||(!force&&!i1Frei()))return;
  let el=I1.el; if(!el){ el=document.createElement('div'); el.id='i1blatt'; el.className='i1-blatt'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','false');
    document.body.appendChild(el); I1.el=el; }
  el.dataset.art=art; el.setAttribute('aria-label',art==='push'?'Mitteilungen einschalten':'Als App installieren');
  el.innerHTML=`<div class="i1-griff" aria-hidden="true"></div><button class="i1-x" type="button" data-i1="spaeter" aria-label="Schließen">×</button>${i1Inhalt(art,store)}`;
  el.querySelectorAll('[data-i1]').forEach(b=>b.onclick=()=>i1Aktion(b.dataset.i1,b));
  i1Wischen(el);
  I1.offen=true; I1.gezeigt=true; el.style.transform='';
  requestAnimationFrame(()=>el.classList.add('auf'));
}
function i1Zu(){ const el=I1.el; if(!el)return; el.classList.remove('auf'); el.style.transform=''; I1.offen=false; }
async function i1Aktion(k,b){
  const art=I1.el&&I1.el.dataset.art;
  if(k==='spaeter'){ i1Spaeter(art); i1Zu(); return; }
  if(k==='habs'){ i1Spaeter(art); i1Zu(); try{ kToast('Danke! Öffne die Sportzentrale ab jetzt über das Symbol auf dem Startbildschirm'); }catch(e){} return; }
  if(k==='install'&&I1.ev){ const ev=I1.ev; I1.ev=null; window.__svBip=null; try{ ev.prompt(); const r=await ev.userChoice; if(r&&r.outcome==='accepted'){ i1Fertig('app'); i1Zu(); } else { i1Spaeter('app'); i1Zu(); } }catch(e){ i1Spaeter('app'); i1Zu(); } return; }

}
// Nach unten wischen schließt (wie ein Blatt), kleines Ziehen springt zurück
function i1Wischen(el){
  if(el.dataset.wisch)return; el.dataset.wisch='1'; let y0=null,dy=0;
  el.addEventListener('touchstart',e=>{ if(e.target.closest('button,a,input'))return; y0=e.touches[0].clientY; dy=0; el.style.transition='none'; },{passive:true});
  el.addEventListener('touchmove',e=>{ if(y0==null)return; dy=Math.max(0,e.touches[0].clientY-y0); el.style.transform=`translate(-50%,${dy}px)`; },{passive:true});
  el.addEventListener('touchend',()=>{ if(y0==null)return; el.style.transition=''; if(dy>70){ i1Spaeter(el.dataset.art); i1Zu(); } else el.style.transform=''; y0=null; });
}
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&I1.offen){ i1Spaeter(I1.el.dataset.art); i1Zu(); } });
// Prüfen: kurz nach dem Start, beim Zurückkehren in die App und alle paar Minuten, solange nichts im Weg ist
function i1Pruefen(){ if(I1.offen||I1.gezeigt)return; i1Zeigen().catch(()=>{}); }
setTimeout(()=>{ i1Pruefen(); I1.timer=setInterval(i1Pruefen,120000); },20000);   // 0.74: frühestens nach 20 Sekunden, nicht über den ersten Bildschirm
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ I1.gezeigt=false; setTimeout(i1Pruefen,6000); } });

function sportUhrListe(options,choose){
   const list=document.createElement('div');list.className='sport-devices';
   for(const [brand,info] of Object.entries(options)){
    const b=document.createElement('button');b.type='button';
    b.textContent=brand==='Fitbit / Google Health'?'Fitbit':brand==='Xiaomi / Mi Fitness'?'Xiaomi':brand;
    b.onclick=()=>choose(brand,b.textContent,info);
    list.append(b);
   }
   return list;
}

(function(){ try{ const s=document.createElement('style'); s.id='svm50css'; s.textContent="/* Beta 0.53 · Blatt „Als App installieren“ / „Mitteilungen einschalten“: dezent von unten, wegwischbar */\n.i1-blatt{position:fixed;left:50%;bottom:0;z-index:9000;width:min(520px,100%);box-sizing:border-box;transform:translate(-50%,110%);\n  transition:transform .32s cubic-bezier(.2,.8,.2,1);background:var(--surface);color:var(--ink);border:1px solid var(--line);border-bottom:0;\n  border-radius:20px 20px 0 0;box-shadow:0 -12px 40px -16px rgba(0,0,0,.45);padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));}\n.i1-blatt.auf{transform:translate(-50%,0);}\n.i1-griff{width:40px;height:5px;border-radius:3px;background:var(--line2);margin:0 auto 10px;}\n.i1-x{position:absolute;top:8px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:var(--ink3);font-size:22px;line-height:1;cursor:pointer;}\n.i1-x:focus-visible{outline:2px solid var(--brand2);}\n.i1-kopf{display:flex;gap:12px;align-items:center;padding-right:30px;}\n.i1-kopf b{display:block;font-size:15.5px;color:var(--ink);}\n.i1-kopf small{display:block;font-size:13px;color:var(--ink2);line-height:1.35;margin-top:2px;}\n.i1-ic{flex:0 0 44px;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:var(--surface2);overflow:hidden;}\n.i1-ic img{width:40px;height:40px;border-radius:10px;}\n.i1-vt{list-style:none;margin:10px 0 4px;padding:0;display:flex;flex-direction:column;gap:5px;}\n.i1-vt li{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--ink2);}\n.i1-vt li svg{width:16px;height:16px;flex:0 0 16px;color:var(--brand2);}\n.i1-schritte{margin:8px 0 4px;padding-left:20px;font-size:13.5px;color:var(--ink2);line-height:1.5;}\n.i1-teilen{display:inline-flex;vertical-align:middle;color:var(--brand2);}\n.i1-knoepfe{display:flex;gap:8px;margin-top:10px;}\n.i1-knoepfe .btn{flex:1 1 0;justify-content:center;min-height:42px;}\n@media (min-width:821px){.i1-blatt{bottom:16px;border-radius:18px;border-bottom:1px solid var(--line);}}\n@media (prefers-reduced-motion:reduce){.i1-blatt{transition:none;}}\n\ndialog.sv-push-week{width:min(410px,92vw);max-height:88dvh;overflow:auto;box-sizing:border-box;padding:0;border:1px solid #ffffff24;border-radius:22px;background:#1b2221;color:#f6faf8;margin:auto;box-shadow:0 20px 70px #0008}\n.sv-push-week::backdrop{background:#050a0bd6;backdrop-filter:blur(5px)}\n.sv-push-week header{position:static;display:block;padding:89px 21px 13px;background:linear-gradient(transparent,#101715ed),url(\"./plakat/foto/ball-flutlicht.webp\") center 48%/cover}\n.sv-push-week small{font:bold 11px/1.5 system-ui;letter-spacing:.14em;color:#d4fcba}\n.sv-push-week h2{margin:5px 0 0;font-size:clamp(28px,8vw,38px);line-height:1.04;letter-spacing:-.04em}\n.sv-push-week section{padding:13px 21px 8px}\n.sv-push-week p{margin:0 0 13px;font-size:16px;line-height:1.45}\n.sv-push-week [role=status]{font-size:14px;color:#c0ccc7;text-wrap:pretty}\n.sv-push-week button.btn{width:100%;min-height:48px;justify-content:center}\n.sv-push-week button.btn:first-of-type{background:#caeabe;color:#142017;border:0;border-radius:13px}\n.sv-push-week button.ghost{color:#dce5df;background:transparent;border:0;margin-top:5px}\n\ndialog.sv-sport-start{background:#121719;border:0;border-radius:20px;overflow-x:hidden}\n.sv-sport-start header{padding:21px 21px 13px;background:linear-gradient(0deg,#121719,transparent 35%),url(\"./partner/sport-uhr.webp\") 66% center/cover}\n.sv-sport-start header small{font-size:11px;color:#a6e8d2}\n.sv-sport-start header h2{margin:8px 0 0;font:800 clamp(32px,9vw,40px)/.98 InterV,system-ui;letter-spacing:-.05em}\n.sv-sport-start section{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:5px 21px 13px;gap:0 5px}\n.sv-sport-start section p{flex:1 0 100%;font:450 15px/1.45 InterV,system-ui;color:#d2dadb;text-wrap:pretty;margin:0 0 8px}\n.sv-sport-start section button{min-height:48px;background:none;border:0;box-shadow:none;padding:0;border-radius:0;font:600 14px/1.2 InterV,system-ui;color:#adb6b8}\n.sv-sport-start section .sport-go{display:inline-flex;align-items:center;gap:8px;font-size:16px;color:#a6e8d2}\n.sport-go::after{content:'';width:9px;height:9px;transform:rotate(45deg);border:solid currentColor;border-width:2px 2px 0 0}\n\n.sv-sport-start #sportSetupTitle:focus{outline:none}\n.sv-sport-start button:focus-visible{outline:2px solid #a6e8d2;outline-offset:3px}\n/* Sporteinrichtung: ein Bild je Freigabe. Bei vergrößerter Schrift bleibt der Dialog scrollbar. */\ndialog.sv-sport-start[data-step]{\n --sport-bg:#141919;--sport-ink:#f4f7f5;--sport-accent:#c9e6bb;\n --sport-photo:url(\"./partner/sport-uhr.webp\");--sport-crop:94% 48%;\n --sport-edge:21px;--sport-gutter:max(var(--sport-edge),calc(50vw - 270px));\n position:fixed;inset:0;margin:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;\n border-radius:0;padding:0;overscroll-behavior:contain;background:var(--sport-bg);color:var(--sport-ink);\n font:500 16px/1.45 InterV,system-ui;color-scheme:dark;isolation:isolate\n}\ndialog.sv-sport-start[data-step][open]{display:flex;flex-direction:column}\ndialog.sv-sport-start[data-step]::backdrop{background:#141919}\ndialog.sv-sport-start[data-step=health]{--sport-photo:url(\"./partner/health-nacht.webp\");--sport-crop:64% 48%}\ndialog.sv-sport-start[data-step=gps]{--sport-photo:url(\"./project696/media/696-strecke.webp\");--sport-crop:66% 53%}\ndialog.sv-sport-start[data-step=push]{--sport-photo:url(\"./plakat/foto/ball-flutlicht.webp\");--sport-crop:55% 52%}\ndialog.sv-sport-start[data-step=finish]{--sport-photo:url(\"./partner/stadion-abend.webp\");--sport-crop:54% 46%}\n.sv-sport-start[data-step] :is(header,section){\n box-sizing:border-box;width:100%;max-width:none;margin:0;\n padding-inline:max(var(--sport-gutter),env(safe-area-inset-left)) max(var(--sport-gutter),env(safe-area-inset-right))\n}\n.sv-sport-start[data-step] header{\n display:flex;flex:1 0 auto;flex-direction:column;justify-content:flex-end;align-items:flex-start;\n min-height:36dvh;height:auto;padding-top:calc(10dvh + env(safe-area-inset-top));padding-bottom:12px;\n background:linear-gradient(0deg,var(--sport-bg),#141919cc 17%,#0a111542 55%,#0a11150a),var(--sport-photo) var(--sport-crop)/cover no-repeat\n}\n.sv-sport-start[data-step] header small{display:flex;align-items:center;gap:8px;font:750 11px/1.45 InterV,system-ui;color:var(--sport-accent);letter-spacing:.13em;text-transform:uppercase}\n.sv-sport-start[data-step] header small::before{content:'';flex:none;width:18px;height:12px;transform:skewX(-24deg);background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 7px)}\n.sv-sport-start[data-step] header h2{color:var(--sport-ink);font:800 clamp(38px,11vw,66px)/1.01 Heim,InterV,system-ui;letter-spacing:-.018em;text-wrap:balance;max-width:100%;overflow-wrap:break-word}\n.sv-sport-start[data-step] section{\n flex:0 0 auto;display:flex;align-items:stretch;flex-direction:column;justify-content:flex-start;flex-wrap:nowrap;\n padding-top:0;padding-bottom:max(13px,env(safe-area-inset-bottom));gap:5px;background:none\n}\n.sv-sport-start[data-step] section p{flex:none;font:480 clamp(15px,4.2vw,18px)/1.48 InterV,system-ui;color:#d7e0dd;margin:0;text-wrap:pretty}\n.sv-sport-start[data-step] .sport-status:not(:empty){font:520 14px/1.45 InterV,system-ui;margin-top:8px;color:#ffca98;overflow-wrap:anywhere}\n.sv-sport-start[data-step] section button{min-height:48px;box-sizing:border-box;width:100%;font:650 15px/1.28 InterV,system-ui;padding:8px 13px;color:#c3cecb;touch-action:manipulation;cursor:pointer}\n.sv-sport-start[data-step] section .sport-go{\n justify-content:center;gap:13px;min-height:54px;padding:13px 21px;margin-top:34px;\n background:var(--sport-accent);color:#15221a;border-radius:16px;font-weight:760;font-size:16px;text-wrap:balance\n}\n.sv-sport-start[data-step] .sport-go::after{flex:none;width:8px;height:8px}\n.sv-sport-start[data-step] button[hidden],.sv-sport-start[data-step=finish] .sport-go::after{display:none}\n.sv-sport-start[data-step] button:disabled{opacity:.68;cursor:progress}\n@media(min-width:760px) and (orientation:landscape),(min-width:500px) and (max-height:490px){\n dialog.sv-sport-start[data-step]{--sport-gutter:34px}\n dialog.sv-sport-start[data-step][open]{display:grid;grid-template-columns:1fr 1fr;align-items:stretch}\n .sv-sport-start[data-step] header{background:linear-gradient(90deg,transparent 70%,var(--sport-bg)),linear-gradient(0deg,#101515ed,transparent 68%),var(--sport-photo) var(--sport-crop)/cover no-repeat;padding-bottom:max(10dvh,env(safe-area-inset-bottom));padding-right:13px}\n .sv-sport-start[data-step] header h2{font-size:clamp(30px,5vw,70px)}\n .sv-sport-start[data-step] section{justify-content:center;padding-top:max(13px,env(safe-area-inset-top));max-width:620px}\n .sv-sport-start[data-step] section p{font-size:clamp(14px,1.8vw,19px)}\n}\n@media(prefers-reduced-motion:no-preference){\n .sv-sport-start[data-step] header h2,.sv-sport-start[data-step] section p{animation:svSportEnter .28s cubic-bezier(.22,.7,.25,1) both}\n .sv-sport-start:is([data-step=health],[data-step=push]) :is(header h2,section p){animation-name:svSportNext}\n @keyframes svSportNext{from{opacity:.3;transform:translateX(12px)}to{opacity:1;transform:none}}\n .sv-sport-start[data-step] section button{transition:transform .16s ease}\n .sv-sport-start[data-step] section button:active{transform:scale(.98)}\n @keyframes svSportEnter{from{opacity:.3;transform:translateY(9px)}to{opacity:1;transform:none}}\n}\n\n.sv-sport-start[data-step] section button.sport-beta{display:block;margin:0 auto;background:transparent;color:var(--sport-accent);font-size:14px;min-height:44px;padding:5px 13px}\n@media(max-height:680px){.sv-sport-start[data-step]:has(.sport-beta) header{min-height:25dvh;padding-top:calc(5dvh + env(safe-area-inset-top))}}\n\n@media(max-height:680px){.sv-sport-start[data-step] section .sport-go{margin-top:13px}}\n\n@media(max-height:620px){dialog.sv-push-week:not(.sv-sport-start) header{padding-top:55px}}\n\ndialog.sv-sport-start[data-watch=connect],dialog.sv-sport-start[data-watch=pick]{--sport-photo:url(\"./partner/sport-uhr.webp\");--sport-crop:88% 50%}\n/* Das Bild enthält zwei Motive übereinander. Nur das Trainingsbuch zeigen. */\ndialog.sv-sport-start[data-watch=guide] header{\n position:relative;isolation:isolate;overflow:hidden;background:var(--sport-bg)\n}\ndialog.sv-sport-start[data-watch=guide] header::before{\n content:\"\";position:absolute;inset:0 0 -102%;z-index:-1;pointer-events:none;\n background:linear-gradient(180deg,#0a111510,#0a111535 21%,#141919cf 40%,var(--sport-bg) 49%),\n url(\"./partner/health-verlauf-sync.webp\") 70% top/cover no-repeat\n}\n.sv-sport-start[data-watch] section .sport-go[hidden]{display:none}\n.sv-sport-start[data-watch] section div.sport-devices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}\n.sv-sport-start[data-watch] section div.sport-devices button,.sv-sport-start[data-watch] section button.sport-change{\n margin:0;min-height:46px;padding:8px 10px;border:1px solid #ffffff20;border-radius:12px;background:#ffffff09;color:#f5f7f6;font:650 15px/1.2 InterV,system-ui;text-wrap:balance\n}\n.sv-sport-start[data-watch] section div.sport-devices button:last-child:nth-child(odd){grid-column:1/-1}\n.sv-sport-start[data-watch] section button.sport-change{margin-top:10px;width:100%}\n.sv-sport-start[data-watch] section .sport-go{margin-top:10px}\n@media(max-height:740px) and (orientation:portrait){.sv-sport-start[data-watch] header{min-height:23dvh;padding-top:env(safe-area-inset-top)}}\n@media(prefers-reduced-motion:no-preference){\n .sv-sport-start[data-watch] .sport-devices button{animation:svSportEnter .24s ease-out both}\n .sv-sport-start[data-watch] .sport-devices button:nth-child(n+3){animation-delay:40ms}\n .sv-sport-start[data-watch] .sport-devices button:nth-child(n+5){animation-delay:80ms}\n}\n\n.sv-sport-start .sport-beta[hidden]{display:none!important}\ndialog.sv-sport-start[data-step] section .sport-status[data-reachable]{\n display:flex;align-items:center;gap:9px;color:#c5e7b6;font:650 14px/1.35 InterV,system-ui\n}\n.sv-sport-start .sport-status[data-reachable]::before{\n content:'';width:8px;height:8px;border-radius:50%;background:#c5e7b6;box-shadow:0 0 0 4px #c5e7b61a;margin-left:4px\n}\n.sv-sport-start[data-watch] section div.sport-devices button:active{background:#36473f;color:#d9f7cc}\n.sv-sport-start[data-watch] section div.sport-devices button:focus-visible{outline:2px solid #c5e7b6;outline-offset:2px}\n\ndialog.sv-sport-start[data-watch=connect] section:has(.sport-status[data-reachable]){\n display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:8px\n}\ndialog.sv-sport-start[data-watch=connect] section:has(.sport-status[data-reachable])>:is(p,.sport-go,.sport-skip){grid-column:1/-1}\ndialog.sv-sport-start[data-watch=connect] section .sport-status[data-reachable]+button.sport-change{\n width:auto;min-height:44px;background:transparent;border:0;color:#d4dfd9;padding:0 4px;font-size:13px;text-decoration:underline;text-underline-offset:4px\n}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Sportzentrale Beta 0.54 · Nutzung verstehen (Wunsch Albert, 23.10.2026)
   1) Protokoll: welche Seiten und Unterseiten, wie lange (aktive Zeit bis 30 Sekunden nach Bedienung), welche Aktionen (nur der Name der Aktion,
      nie Inhalte), wie Hinweise ankommen (gezeigt, angenommen, später). Gesammelt und alle 60 Sekunden gemeldet.
   2) Klick-Heatmap je Seite: nur zusammengezählt, ohne Person, in einem groben Raster (20 × 60).
   3) Admin-Dashboard „Nutzung“: Aktive, Zeit, App, Mitteilungen, Erste Schritte, Bereiche, Personen mit Nutzertyp,
      ungenutzte Funktionen, Hinweise, Heatmap direkt auf der Seite.
   Jede Person sieht unter Mein Konto, was erfasst wird, und kann freiwillig zustimmen oder abschalten. Aufbewahrung solange der Zugang besteht (Wunsch Albert 24.10.: Daten dauerhaft für die Vereinsarbeit, keine Löschfrist; beim Löschen des Zugangs fallen sie per Fremdschlüssel weg).
   ===================================================================== */
const N2={e:{},s:{},h:{},cur:null,t0:Date.now(),aus:true,uid:null,aktivBis:0,epoch:0,me:null,meP:null,timer:null,daten:null,tage:30,offen:null,heat:null,sort:'last'};
const N2_AKTIONEN=/^(eye_v1_speichern|rating_pruefung_neu|kandidat_v1_set|kader_plan_v1_set|bedarf_v1_kriterien|training_save|push_sub|rating_modell_entwurf|rating_modell_aktivieren|funktion_setzen|rating_neu_berechnen|daten_entscheiden|spieler_zusammenfuehren)$|(_save|_set|_speichern|_neu|_anlegen|_teilen|_senden|_erledigen)$/;
const N2_STILL=/^(statistik_paket$|nutzung_|lernen_|usage_|app_melden|my_usage)/;
const N2_BEREICH={kalender:'Kalender',abwesend:'Abwesenheit',meinteam:'Mannschaft',teams:'Mannschaft',veranstaltungen:'Veranstaltungen',sponsoring:'Partner',spielerkonto:'Spielerkonto',studio:'Kommunikation',bildarchiv:'Kommunikation',somainakt:'Kommunikation',sptag:'Spieltag',orga:'Orga',home:'Übersicht',kplan:'Kader',kueber:'Kader',topelf:'Kader',kader:'Kader',elf:'Kader',sxi:'Kader',gespr:'Kader',kaderplan:'Kader',
  sbedarf:'Scouting',skand:'Scouting',entdecken:'Scouting',blick:'Scouting',scout:'Scouting',bedarf:'Scouting',kandidaten:'Scouting',radar:'Scouting',best:'Scouting',cmp:'Scouting',jugend:'Scouting',
  training:'Mannschaft',kabine:'Mannschaft',kasse:'Kasse',gegner:'Spieltag',totw:'Spieltag',play:'Wissen',model:'Wissen',verein:'Verein',admin:'Verwaltung',pruefung:'Verwaltung',nutzung:'Verwaltung',lernen:'Lernen'};
const n2E=s=>svEsc(s==null?'':String(s));
function n2Key(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9_:.-]/g,'').slice(0,60); }
// Keep medical subviews out of every event channel, including view time and click grids.
function n2Privat(key){
 return /fit[_.:-]*inn|health|gesundheit|fitness|schlaf|sleep|gewicht|weight|verletz|injur|krank|anamnese|diagnos|ernae?hrung|tagebuch|sp[_.:-]*o[_.:-]*2|sauerstoff|herz[_.:-]*frequenz|heart[_.:-]*rate|ruhe[_.:-]*puls|live[_.:-]*puls|blutdruck|blood[_.:-]*pressure|glucose|glukose|blutzucker|nutrition|kalorien|atemfrequenz|respiratory[_.:-]*rate|(?:^|[:_.-])(?:puls|hrv|oxygen|bpm)(?:$|[:_.-])/.test(n2Key(key));
}
function n2Ev(k,n){
 if(!n2Erlaubt()||n2Privat(k))return;
 k=n2Key(k); if(!/^[a-z]:./.test(k))return;
 N2.e[k]=(N2.e[k]||0)+(n||1);
}
function n2AktuelleSeite(){
 const t=svCurTab();
 if(t==='home'&&document.getElementById('panel-home')?.dataset.bereich==='orga')return 'orga';
 return n2Key(typeof sv4Sub==='function'?sv4Sub(t):t)||'home';
}
function n2Seite(){
 try{
  const key=n2AktuelleSeite();
  if(n2Privat(key))return key.startsWith('training:')?'training':null;
  return key;
 }catch(e){return null}
}
function n2Bereich(seite){ return N2_BEREICH[String(seite||'').split(':')[0]]||'Sonstiges'; }
function n2Erlaubt(){
 return !N2.aus&&!N2.pruefung&&!!N2.uid&&N2.uid===SVU?.id&&!SVU.jugend_spieler&&!window.__svbcOut;
}
function n2Modus(an,uid){
 for(const packet of Object.values(N2.versand||{}))packet.stop?.();
 N2.pruefung=null;N2.netzOffen=false;N2.versand={};N2.epoch++;N2.uid=uid;N2.aus=!an;N2.e={};N2.h={};N2.s={};N2.cur=null;N2.vorHub=null;
 N2.t0=Date.now();N2.aktivBis=0;
 Object.assign(SVUS,{secs:0,last:N2.t0,views:{},viewPending:false,schnell:Object.create(null)});
 globalThis.document?.querySelector?.('#svCockpit .svc-top')?.remove();
}
function n2Sekunden(start,now){
 return n2Erlaubt()?Math.max(0,Math.min(N2.aktivBis,now)-start)/1000:0;
}
const N2_BANNER={a:'Aufgaben',b:'Termine',d:'Im Verein'};
let n2Sicht=new WeakMap();
function n2ImVordergrund(){
 return !document.hidden&&document.hasFocus?.()!==false;
}
function n2HubOffen(){return document.getElementById?.('fwHub')?.id==='fwHub'}
function n2Banner(){
 if(!n2Erlaubt())return;
 const paused=!n2ImVordergrund()||n2HubOffen();
 for(const el of document.querySelectorAll('#panel-home>.hz-k[data-hz] button')){
  const id=el.closest('.hz-k').dataset.hz;
  if(!Object.hasOwn(N2_BANNER,id))continue;
  if(paused){if(!n2Sicht.get(el)?.seen)n2Sicht.delete(el);continue}
  const r=el.parentElement.getBoundingClientRect();
  const shown=el.closest('[data-bereich=orga]')&&r.height>0&&r.width>0&&
   Math.min(innerHeight,r.bottom)-Math.max(0,r.top)>=r.height*.5&&
   el.parentElement.contains(document.elementFromPoint(r.left+r.width/2,(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2));
  if(!shown){n2Sicht.delete(el);continue}
  const now=performance.now();
  let state=n2Sicht.get(el);
  // Three missed 500 ms checks break an unconfirmed impression.
  if(!state||state.epoch!==N2.epoch||(!state.seen&&now-state.last>1500)){
   state={epoch:N2.epoch,start:now};n2Sicht.set(el,state)
  }
  state.last=now;
  if(!state.seen&&now-state.start>=900){state.seen=true;n2Ev('u:'+id+':sicht')}
 }
}
const n2Folge=new WeakMap();
function n2FolgeKlick(event){
 const card=event.currentTarget,step=n2Folge.get(card);
 if(!step||step.closed||step.view!==n2Sicht||step.used||!event.isTrusted||document.hidden||step.epoch!==N2.epoch||!n2Erlaubt())return;
 const control=event.target.closest('button,a[href]');
 if(!control||!card.contains(control)||control.matches(':disabled,[aria-disabled=true]')||
    control.closest('dialog,form,[contenteditable],.hz-form,#fwHub,[data-orga-zu]')||
    step.el.getAttribute('aria-expanded')!=='true'||!step.el.isConnected||
    card.closest('#panel-home[data-bereich=orga]')!==step.home||!card.getClientRects().length)return;
 step.used=true;
 n2Ev('u:'+step.id+(control.tagName==='A'?':link':':button'));
}
function n2BannerTipp(el,id,event,items=[]){
 if(!event?.isTrusted||!n2Erlaubt()||!Object.hasOwn(N2_BANNER,id))return;
 const previous=n2Folge.get(el);
 n2Folge.delete(el);
 if(previous)previous.closed=true;
 if(el.getAttribute('aria-expanded')==='true'){
  if(previous&&previous.confirmed&&previous.view===n2Sicht&&!previous.used&&previous.epoch===N2.epoch&&previous.id===id&&
     n2ImVordergrund()&&el.isConnected&&el.closest('#panel-home[data-bereich=orga]')===previous.home)
   n2Ev('u:'+id+':zu');
  return;
 }
 n2Ev('u:'+id+':tipp');
 const epoch=N2.epoch;
 const step={epoch,id,el,view:n2Sicht,confirmed:false,used:false};
 n2Folge.set(el,step);
 requestAnimationFrame(()=>{
  if(step.closed||step.view!==n2Sicht||n2Folge.get(el)!==step||
     epoch!==N2.epoch||!n2Erlaubt()||!n2ImVordergrund()||!el.closest('#panel-home[data-bereich=orga]')||
     !el.isConnected||el.getAttribute('aria-expanded')!=='true'||!el.getClientRects().length)return;
  const home=el.closest('#panel-home');
  if(items.some(item=>{
   if(!home.contains(item)||item.hasAttribute('data-orga-zu'))return false;
   const box=item.getBoundingClientRect();
   return box.width>0&&box.height>0&&getComputedStyle(item).visibility==='visible';
  })){
   n2Ev('u:'+id+':offen');
   step.home=home;step.confirmed=true;
   for(const card of items){
    n2Folge.set(card,step);
    card.addEventListener('click',n2FolgeKlick,true);
   }
  }
 });
}
function n2BannerBericht(total){
 const rows=Object.entries(N2_BANNER).map(([id,name])=>{
  const [seen,tap,open]=['sicht','tipp','offen'].map(k=>Number(total['u:'+id+':'+k]?.[0])||0);
  const stats=total['u:'+id+':offen'];
  const first=['button','link'].map(k=>Number(total['u:'+id+':'+k]?.[0])||0);
  return [name,seen,tap,open,stats?.[2],stats?.[3],...first];
 });
 if(!rows.some(r=>r.slice(1).some(Boolean)))return '';
 // Beobachtungen priorisieren, keine Ursache aus einzelnen Klicks ableiten.
 const checks=rows.filter(([,seen,tap,open])=>tap-open>=3||(seen>=10&&!tap&&!open))
  .sort((a,b)=>(b[2]-b[3])-(a[2]-a[3])||b[1]-a[1]);
 const question=([name,seen,tap,open],i)=>'<p role="note"><b>'+(i?'Danach prüfen':'Zuerst testen')+' · '+name+'</b><br>'+
  (tap?(tap-open)+' von '+tap+' Tipps ohne bestätigte Öffnung. Öffnet sich der Bereich beim ersten Tippen auch bei langsamer Verbindung?':
  seen+' Sichtkontakte ohne Tipp. Ist schon am Titel erkennbar, was sich hier öffnen lässt?')+'</p>';
 const hint=checks.length?question(checks[0],0)+(checks.length>1?'<details><summary style="min-height:44px;line-height:1.5;padding-block:10px">Weitere Prüfhinweise ('+(checks.length-1)+')</summary>'+checks.slice(1).map((row,i)=>question(row,i+1)).join('')+'</details>':''):'';
 return '<div class="card"><h3>Orga im Alltag</h3>'+hint+rows.filter(r=>r.slice(1).some(Boolean)).map(([name,seen,tap,open,users,repeat,buttons,links])=>
  '<p><b>'+name+'</b><br>'+seen+' gesehen · '+tap+' angetippt · '+open+' geöffnet'+
  (tap>0&&open<=tap?'<br><meter style="width:100%;height:14px;accent-color:var(--accent)" aria-label="Bestätigte Öffnungen nach Tipp" min="0" max="'+tap+'" value="'+open+'"></meter><br><small>'+open+' von '+tap+' Tipps mit bestätigter Öffnung</small>':'')+
  (seen>=10&&!tap&&!open?'<br><small>Bisher kein Tipp. Im Spielertest prüfen, ob das Ziel des Banners klar ist.</small>':'')+
  (buttons+links?'<br><small>Erste Aktion im Bereich · Button '+buttons+' · Link '+links+'</small>':'')+
  (tap>open?'<br><small>'+ (tap-open)+(tap-open===1?' Tipp':' Tipps')+' ohne bestätigte Öffnung. Bitte den Einstieg prüfen.</small>':'')+
  (users>0&&Number.isInteger(repeat)?'<br><small>'+repeat+' von '+users+' Konten öffneten diesen Bereich an mehreren Tagen.</small>':'')+'</p>').join('')+
  '<p class="note small">Gezählt werden Vorgänge. Ein Banner gilt nach rund einer Sekunde mit mindestens halber Fläche im Bild als gesehen. Schnelle Tipps zählen auch vorher. Eine Öffnung zählt erst, wenn die App Inhalt einblendet. Auch ein schneller Seitenwechsel kann die Bestätigung verhindern. Pro Öffnung zählt höchstens eine erste Aktion. Zum Lesen ist kein Klick nötig.</p></div>';
}
function n2Zeit(){const now=Date.now(),d=n2Sekunden(N2.t0,now);
 if(N2.cur&&d>0)N2.s['s:'+N2.cur]=(N2.s['s:'+N2.cur]||0)+d;
 N2.t0=now;
}
function n2Aktiv(e){
 if(!e.isTrusted||!n2ImVordergrund()||!n2Erlaubt())return;
 const now=Date.now();
 if(now>=N2.aktivBis){n2Zeit();svUseTick()}
 N2.aktivBis=now+30000;
}
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest?.('button[data-bereich],button[data-kbv]'))setTimeout(n2Wechsel,0);
},true);
for(const type of ['pointerdown','keydown','wheel','touchmove'])document.addEventListener(type,n2Aktiv,{capture:true,passive:true});
function n2Wechsel(){
 n2Zeit();
 if(!n2Erlaubt()||!n2ImVordergrund())return;
 const s=n2HubOffen()?null:n2Seite();
 if(s===N2.cur)return;
 // Auch Unterbrechungen zwischen zwei Sichtprüfungen trennen.
 if(N2.cur==='orga')n2Sicht=new WeakMap();
 if(!s){N2.vorHub=N2.cur;N2.cur=null;return}
 const wiederSichtbar=N2.vorHub===s;
 N2.vorHub=null;N2.cur=s;
 if(!wiederSichtbar)n2Ev('v:'+s);
}
// Grenzen von nutzung_melden. Restwerte bleiben nur im Speicher dieser Einwilligung.
function n2Paket(quelle,anzahl,maximum){
  const teil={};
  for(const [k,v] of Object.entries(quelle)){
    const n=Math.min(maximum,Math.floor(v));
    if(n<1)continue;
    teil[k]=n;
    if(v===n)delete quelle[k];else quelle[k]-=n;
    if(!--anzahl)break;
  }
  return teil;
}
// Ein offenes Paket je Kanal. Neue Messungen bleiben bis zur Bestätigung separat.
async function n2Versand(art,inhalt){
 const queue=N2.versand||(N2.versand={});
 const packet=queue[art]||(queue[art]={konto_id:N2.uid,paket_id:crypto.randomUUID(),art,inhalt,start:Date.now()});
 if(packet.busy)return;
 const age=Date.now()-packet.start;
 if(age<0||age>=900000){delete queue[art];return}
 packet.busy=true;
 const controller=typeof AbortController==='function'?new AbortController():null;
 let timer;
 try{
  const {konto_id,paket_id,art,inhalt}=packet;
  const stopped=new Promise(resolve=>{
   packet.stop=()=>{resolve({error:true});controller?.abort()};
   timer=setTimeout(packet.stop,30000);
  });
  const call=SVB.sb.rpc('statistik_paket',{konto_id,paket_id,art,inhalt});
  const result=await Promise.race([stopped,controller&&call?.abortSignal?call.abortSignal(controller.signal):call]);
  if(result&&!result.error&&queue[art]===packet)delete queue[art];
 }catch{}finally{
  if(timer!==undefined)clearTimeout(timer);
  packet.stop=null;packet.busy=false;
  if(packet.netzRetry&&queue===N2.versand&&queue[art]===packet){
   packet.netzRetry=false;
   if(n2Erlaubt()&&packet.konto_id===SVU.id&&n2ImVordergrund()&&!n2Widerruf(SVU.id)){
    packet.netzWiederholt=true;
    void n2Versand(art);
   }
  }
 }
}
async function n2Melden(){
  const epoch=N2.epoch;n2Zeit(); if(N2.pruefung)return; if(!n2Erlaubt()){ N2.e={}; N2.s={}; N2.h={}; return; }
  if(N2.versand?.bereich)return n2Versand("bereich");
  const e=n2Paket(N2.e,80,500),s=n2Paket(N2.s,40,3600);
  // ASCII-Schlüssel. Auch Leerzeichen der jsonb-Textdarstellung berücksichtigen.
  let bytes=JSON.stringify({e,s,h:[]}).length+2*(Object.keys(e).length+Object.keys(s).length)+16;
  const h=[];
  for(const [key,n] of Object.entries(N2.h)){
    const [seite,ger,gx,gy]=key.split('|'),count=Math.min(n,50);
    bytes+=seite.length+ger.length+25;
    if(bytes>19900)break;
    h.push([seite,ger,+gx,+gy,count]);
    if(n===count)delete N2.h[key];else N2.h[key]-=count;
    if(h.length===200)break;
  }
  if(!Object.keys(e).length&&!Object.keys(s).length&&!h.length)return;
  if(globalThis.crypto?.randomUUID)return n2Versand('bereich',{e,s,h});
  try{ if(!SVB||!SVB.sb)throw new Error('offline'); const {error}=await SVB.sb.rpc('nutzung_melden',{p:{e,s,h}}); if(error)throw error; }
  catch(x){ if(epoch!==N2.epoch||!n2Erlaubt())return; Object.entries(e).forEach(([k,n])=>N2.e[k]=(N2.e[k]||0)+n); Object.entries(s).forEach(([k,n])=>N2.s[k]=(N2.s[k]||0)+n);
    for(const [seite,ger,x,y,count] of h){
      const key=[seite,ger,x,y].join('|');
      N2.h[key]=(N2.h[key]||0)+count;
    }
  }
}
// Nur einen ausstehenden Widerruf merken. Keine Messdaten oder Zustimmung speichern.
const n2Offen=new Set();
function n2Widerruf(uid,setzen){
  if(!uid)return false;
  const key='svbc-statistik-aus:'+uid;
  if(setzen===true)n2Offen.add(uid);
  if(setzen===false)n2Offen.delete(uid);
  try{
    if(setzen===true)localStorage.setItem(key,'1');
    else if(setzen===false)localStorage.removeItem(key);
    else if(localStorage.getItem(key)==='1')n2Offen.add(uid);
  }catch{}
  return n2Offen.has(uid);
}
async function n2Speichern(uid,an){
  if(!uid||uid!==SVU?.id||window.__svbcOut||SVU.jugend_spieler||N2.schreibt||
     (an&&(N2.me?.statistik_v1!==true||n2Widerruf(uid))))return;
  if(!an)n2Widerruf(uid,true);
  N2.schreibt=true;N2.sperre=uid;n2Modus(false,uid);
  const epoch=N2.epoch;
  N2.schalter?.();
  try{
    const {data,error}=await SVB.sb.rpc('statistik_erlauben',{p_an:an});
    if(uid!==SVU?.id||epoch!==N2.epoch||SVU.jugend_spieler||window.__svbcOut)return;
    if(error||data!==an)throw Error();
    if(!an)n2Widerruf(uid,false);
    N2.geprueft=Date.now();N2.sperre=an?null:uid;n2Modus(an,uid);
    if(N2.me)N2.me.nutzung_aus=!an;
    n2Wechsel();
    return true;
  }catch{return false}
  finally{N2.schreibt=false;N2.schalter?.()}
}
// Eigener Stand (Lernen, Schalter, schon genutzte Funktionen): einmal laden, von Onboarding und Tipps mitbenutzt
function n2Meine(force){
  if(N2.meP&&!force&&N2.requestUid===SVU?.id)return N2.meP;
  if(N2.requestUid!==SVU?.id){N2.me=null;n2Modus(false,SVU?.id)}
  N2.requestUid=SVU?.id;
  const uid=SVU?.id,anfrage=N2.anfrage={};
  let epoch=N2.epoch;
  const aktuell=()=>uid===SVU?.id&&epoch===N2.epoch&&N2.anfrage===anfrage&&!window.__svbcOut;
  N2.meP=Promise.resolve().then(async()=>{
    if(!aktuell()||!uid)return {};
    try{
      if(n2Widerruf(uid)&&!N2.schreibt){
        await n2Speichern(uid,false);
        epoch=N2.epoch;
        if(!aktuell())return {};
      }
      // Eine hängende Abfrage darf den Schalter nicht dauerhaft sperren.
      // Auch bei älteren Clients ohne abortSignal zählt nur die erste Antwort.
      const controller=typeof AbortController==='function'?new AbortController():null;
      let timer,result;
      try{
        const call=SVB.sb.rpc('lernen_meine');
        const timeout=new Promise(resolve=>{
          timer=setTimeout(()=>{resolve({error:true});controller?.abort()},12000);
        });
        result=await Promise.race([timeout,controller&&call?.abortSignal?call.abortSignal(controller.signal):call]);
      }finally{if(timer!==undefined)clearTimeout(timer)}
      const {data,error}=result;
      if(!aktuell())return {};
      if(error||!data)throw Error();
      N2.geprueft=Date.now();N2.me=data;
      if(force&&!N2.schreibt&&!n2Widerruf(uid)&&N2.sperre===uid)N2.sperre=null;
      const an=data.statistik_v1===true&&data.nutzung_aus===false&&!SVU.jugend_spieler&&N2.sperre!==uid&&!n2Widerruf(uid);
      if(an!==(!N2.aus))n2Modus(an,uid);
      n2Wechsel();
      N2.schalter?.();
      return data;
    }catch{
      if(!aktuell())return {};
      N2.meP=null;
      if(!N2.aus)n2Modus(false,uid);
      N2.schalter?.();
      return N2.me||{};
    }
  });
  return N2.meP;
}
function n2Genutzt(keys){ const g=(N2.me&&N2.me.genutzt)||{}; return (keys||[]).some(k=>g[k]>0||N2.e[k]>0||(k.startsWith('v:')&&N2.cur===k.slice(2))); }

// ---------- Erfassen ----------
{ const _gt51=goTab; goTab=function(){ const r=_gt51.apply(this,arguments); setTimeout(n2Wechsel,0); return r; }; }
if(typeof trRender==='function'){ const _tr51=trRender; trRender=function(){ const r=_tr51.apply(this,arguments); setTimeout(n2Wechsel,0); return r; }; }
{ const _om51=openModal; openModal=function(){ n2Ev('a:profil'); return _om51.apply(this,arguments); }; }
document.addEventListener('click',e=>{
  if(!n2Erlaubt())return; try{
    if(!e.isTrusted||!e.detail||n2HubOffen()||n2Privat(n2AktuelleSeite())||!e.target.closest('#panel-home[data-bereich=orga] .hz-k button,nav button,button[data-bereich=orga],button[data-bereich=gesundheit]')||e.target.closest('input,textarea,select,[contenteditable],dialog,#overlay,#fwHub,.hz-form,#n2heat')||document.querySelector('#panel-home.active[data-bereich=gesundheit]'))return;
    const ov=document.getElementById('overlay'), fenster=ov&&ov.classList.contains('open');
    const seite=fenster?'fenster':svCurTab()==='home'?'home':n2Seite(), ger=innerWidth<=820?'handy':'gross';
    if(!seite)return;
    const gx=Math.max(0,Math.min(19,Math.floor(e.clientX/innerWidth*20)));
    const H=fenster?innerHeight:Math.max(document.documentElement.scrollHeight,innerHeight), y=fenster?e.clientY:e.clientY+scrollY;
    const gy=Math.max(0,Math.min(59,Math.floor(y/H*60)));
    const k=seite+'|'+ger+'|'+gx+'|'+gy; N2.h[k]=(N2.h[k]||0)+1;
  }catch(x){}
},{capture:true,passive:true});
function n2RpcHaken(){
  if(!SVB||!SVB.sb||SVB.sb.__n2)return; SVB.sb.__n2=true;
  const _rpc=SVB.sb.rpc.bind(SVB.sb);
  SVB.sb.rpc=function(fn){ try{ if(!N2_STILL.test(fn)&&N2_AKTIONEN.test(fn))n2Ev('r:'+fn); }catch(e){} return _rpc.apply(null,arguments); };
  try{ const f=SVB.sb.functions, _inv=f.invoke.bind(f); f.invoke=function(name,opt){ try{ const b=opt&&opt.body||{}; if(!b.simulation&&!b.trocken)n2Ev('f:'+name); }catch(e){} return _inv(name,opt); }; }catch(e){}
}
function n2Start(){
  if(N2.timer)return; n2RpcHaken(); n2Meine(); n2Wechsel();
  setInterval(()=>{if(!document.hidden)n2Banner()},500);
  const home=document.getElementById('panel-home');
  if(home)new MutationObserver(()=>{if(n2Erlaubt()&&!document.hidden&&svCurTab()==='home')n2Wechsel()})
    .observe(home,{attributes:true,attributeFilter:['data-bereich']});
  // The training dialog covers the previous page. Never attribute its time to that page.
  if(document.body)new MutationObserver(records=>{
    for(const record of records)for(const nodes of [record.addedNodes,record.removedNodes]){
      for(const node of nodes)if(node.id==='fwHub'){n2Wechsel();return}
    }
  }).observe(document.body,{childList:true});
  // Check consent on other devices without polling hidden tabs or starting a second request.
  const nachsehen=()=>{
    if(!n2Erlaubt()||!n2ImVordergrund()||N2.schreibt||N2.sperre===N2.uid||
       N2.pruefung||N2.geprueft==null)return;
    const alter=Date.now()-N2.geprueft;
    if(alter>=0&&alter<300000)return;
    n2Zeit();svUseTick();
    const request=n2Meine(true);
    N2.pruefung=request;
    Promise.resolve(request).finally(()=>{
      if(N2.pruefung!==request)return;
      // Wartezeit in beiden Uhren auslassen, bevor die Erfassung wieder beginnt.
      n2Zeit();svUseTick();
      N2.pruefung=null;
      if(n2Erlaubt()){n2Wechsel();netzNachholen()}
    });
  };
  const weiter=()=>{
    if(document.hidden||!SVU?.id||window.__svbcOut)return;
    if(!N2.meP||N2.requestUid!==SVU.id)n2Meine();
    else nachsehen();
    n2Wechsel();
  };
  N2.timer=setInterval(()=>{weiter();n2Melden()},60000);
  const pause=()=>{n2Banner();svUseTick();n2Melden();N2.aktivBis=0};
  const netzNachholen=()=>{
    if(N2.pruefung||!N2.netzOffen||!n2ImVordergrund())return;
    N2.netzOffen=false;
    if(!n2Erlaubt()||n2Widerruf(SVU.id))return;
    for(const art of ['zeit','bereich']){
     const packet=N2.versand?.[art];
     if(!packet)continue;
     if(packet.busy){
      if(!packet.netzWiederholt)packet.netzRetry=true;
     }else void n2Versand(art);
    }
  };
  window.addEventListener('focus',()=>{
    nachsehen();
    if(n2Erlaubt()&&n2ImVordergrund())n2Wechsel();
    netzNachholen();
  });
  const fortsetzen=()=>{
    if(document.hidden)return;
    if(N2.meP&&N2.requestUid===SVU?.id&&n2Widerruf(SVU?.id))void n2Speichern(SVU.id,false);
    weiter();netzNachholen();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else fortsetzen()});
  window.addEventListener('blur',()=>{
    n2Zeit();svUseTick();N2.aktivBis=0;
    n2Banner();
  });
  window.addEventListener('pagehide',pause);
  window.addEventListener('storage',e=>{
    const uid=SVU?.id;
    if(uid&&(e.key===null||e.key==='sv_orga_prio_1:'+uid)){
      // A newer change may already be stored when this event reaches a background tab.
      queueMicrotask(()=>document.querySelector?.('#modal .n2-orga')?.syncLocal?.());
      return;
    }
    if(!uid||e.key!=='svbc-statistik-aus:'+uid)return;
    if(e.newValue==='1'){
      n2Offen.add(uid);N2.sperre=uid;n2Modus(false,uid);
    }else if(e.newValue===null)n2Offen.delete(uid);
    N2.schalter?.();
  });
  window.addEventListener('online',()=>{
    N2.netzOffen=(!!N2.pruefung||n2Erlaubt())&&!!(N2.versand?.zeit||N2.versand?.bereich);
    fortsetzen();
  });
  setTimeout(()=>{ try{ SVB.sb.rpc('nutzung_aufraeumen_anstossen'); }catch(e){} },30000);
}
setTimeout(function n2Warte(){ try{ if(document.getElementById('gate').classList.contains('done')&&typeof _remoteDone!=='undefined'&&_remoteDone){ n2Start(); return; } }catch(e){} setTimeout(n2Warte,2000); },1500);
// Hinweise der App (Installieren, Mitteilungen, Tipps): gezeigt, angenommen, später
if(typeof i1Zeigen==='function'){ const _z=i1Zeigen; i1Zeigen=async function(){ const vor=I1.offen; const r=await _z.apply(this,arguments); if(!vor&&I1.offen&&I1.el)n2Ev('t:'+I1.el.dataset.art+':zeigen'); return r; }; }
if(typeof i1Aktion==='function'){ const _a=i1Aktion; i1Aktion=function(k){ try{ if(I1.el)n2Ev('t:'+I1.el.dataset.art+':'+k); }catch(e){} return _a.apply(this,arguments); }; }

// ---------- Mein Konto: offen sagen, was erfasst wird, und abschalten können ----------
{ const _acc51=svAccount; svAccount=function(){ const r=_acc51.apply(this,arguments);
  try{ const M=document.getElementById('modal'); const sp=M&&M.querySelector('#svMyUse'); const sec=sp&&sp.closest('.editsec'); if(sec&&!sec.querySelector('.n2-schalter')){
    const d=document.createElement('div'); d.className='n2-schalter';
    d.innerHTML=`<div class="n2-zeile"><label class="jutog"><input type="checkbox" id="n2an" aria-describedby="n2-erklaerung"${N2.aus?'':' checked'}> Freiwillige Nutzungsstatistik</label><button type="button" class="lnk n2-ds">Datenschutzhinweise</button></div>`;
    sec.appendChild(d); d.querySelector('.n2-ds').onclick=()=>{ closeOverlay(); setTimeout(n2Datenschutz,80); };
    const sw=d.querySelector('#n2an');
    d.insertAdjacentHTML('beforeend','<p id="n2-erklaerung" class="note small">Admins sehen deinen Namen, deine aktive Zeit und welche Bereiche und Funktionen du nutzt. Du kannst jederzeit ausschalten.</p><details class="n2-details"><summary>Was zählt als Aktion?</summary><p class="note small">Bei Orga-Bannern zählen wir, was du siehst, öffnest und zuerst antippst. Tippstellen werden zusammengezählt. Eingabetexte und Linkziele bleiben privat.</p></details>');
    sw.disabled=true;
    const konto=SVU?.id;
    const retry=document.createElement('button');
    retry.type='button';retry.className='btn ghost';retry.hidden=true;retry.textContent='Ausschalten erneut speichern';d.appendChild(retry);
    const status=document.createElement('p');status.setAttribute('role','status');d.appendChild(status);
    sec.querySelector('.n2-orga')?.remove();
    const passt=()=>konto&&konto===SVU?.id&&!SVU.jugend_spieler&&!window.__svbcOut;
    if(passt()){
      const key='sv_orga_prio_1:'+konto;
      const lokal=document.createElement('div');
      lokal.className='n2-orga';
      lokal.innerHTML='<label class="jutog"><input type="checkbox" aria-describedby="n2-orga-info"> Häufig genutzte Bereiche zuerst</label><p class="note small" id="n2-orga-info">Nur auf diesem Gerät. Ab fünf Aufrufen in sieben Tagen rückt ein Orga-Bereich nach vorn. Ausschalten löscht die lokalen Zähler.</p><span class="note small" role="status"></span>';
      sec.append(lokal);
      const feld=lokal.querySelector('input'),info=lokal.querySelector('span');
      lokal.syncLocal=()=>{
        if(!passt()||!feld.isConnected){feld.disabled=true;return}
        try{
          feld.checked=localStorage.getItem(key)!=='off';
          feld.disabled=false;info.textContent='';
        }catch{feld.disabled=true;info.textContent='Gerätespeicher nicht verfügbar.'}
      };
      lokal.syncLocal();
      feld.onchange=()=>{
        if(!passt()||!feld.isConnected){feld.disabled=true;return}
        try{
          if(feld.checked)localStorage.removeItem(key);
          else localStorage.setItem(key,'off');
        }catch{
          feld.checked=!feld.checked;info.textContent='Nicht gespeichert. Bitte prüfe den Gerätespeicher.';return;
        }
        info.textContent=feld.checked?'Die Zählung beginnt neu.':'Standardreihenfolge aktiv. Zähler gelöscht.';
        if(typeof hzOrdnen==='function')hzOrdnen();
      };
    }
    function stand(){
      retry.hidden=!passt()||!n2Widerruf(konto);
      status.textContent=retry.hidden?'':'Hier ausgeschaltet. Der Server hat den Widerruf noch nicht bestätigt.';
      retry.disabled=!!N2.schreibt;
      reload.hidden=!passt()||laedt||!!N2.meP||!retry.hidden;
      if(!reload.hidden)status.textContent='Die Einstellung konnte nicht geladen werden.';
      sw.disabled=laedt||!reload.hidden||!passt()||N2.me?.statistik_v1!==true||!!N2.schreibt||!retry.hidden;
      sw.checked=n2Erlaubt();
    }
    N2.schalter=()=>{if(d.isConnected)stand();else N2.schalter=null};
    const reload=document.createElement('button');
    reload.type='button';reload.className='btn ghost';reload.hidden=true;reload.textContent='Einstellung erneut laden';d.appendChild(reload);
    let laedt=false;
    async function laden(){
      if(!passt()||laedt||N2.schreibt)return;
      laedt=true;sw.disabled=true;reload.hidden=true;
      try{await n2Meine(true)}finally{laedt=false}
      if(!passt()||!d.isConnected)return;
      stand();
    }
    reload.onclick=laden;
    void laden();
    sw.onchange=()=>{if(!sw.disabled)return speichern(sw.checked)};
    retry.onclick=()=>{if(!retry.hidden)return speichern(false)};
    async function speichern(an){
      if(!passt()||N2.schreibt)return;
      const ok=await n2Speichern(konto,an);
      if(!passt()||ok===undefined)return;
      if(ok)kToast(an?'Nutzungsstatistik ist an':'Nutzungsstatistik ist aus');
      else kToast(an?'Einstellung konnte nicht gespeichert werden. Bitte erneut versuchen.':'Hier ausgeschaltet. Der Server hat den Widerruf noch nicht bestätigt.');
    }
  } }catch(e){ console.warn(e); }
  return r; }; }

// ---------- Datenschutzhinweise (in Mein Konto verlinkt) ----------
function n2Datenschutz(){
  const v=(window.VEREIN&&(window.VEREIN.name||window.VEREIN.kurz))||'der Verein';
  const M=svModal(`<div class="mhead"><div class="rm-ic" style="width:46px;height:46px">${SVI('shield')}</div><div><h2 style="margin:0">Datenschutzhinweise</h2><div class="msub">Sportzentrale · ${n2E(v)}</div></div></div>
    <div class="n2-dsx">
      <p><a href="datenschutz.html" target="_blank" rel="noopener">Alle Datenschutzhinweise zu Konto, Training und Geräten</a></p>
      <h4>Wer verarbeitet die Daten?</h4><p>${n2E(v)}, Fußballabteilung. Die Sportzentrale ist ein internes Werkzeug für Vorstand, Trainer, Planer und Jugend. Zugriff haben nur angemeldete Mitglieder mit ihrer Rolle.</p>
      <h4>Konto und Inhalte</h4><p>Name, E-Mail und Rolle für die Anmeldung. Alles, was du in der App einträgst (z. B. Trainings, Abstimmungen, Einschätzungen), dient der Arbeit im Verein und ist nur für Berechtigte sichtbar.</p>
      <h4>Nutzungsauswertung</h4><p>Damit wir die App verbessern und gezielt erklären können, werten wir aus, welche Bereiche und Funktionen wie oft und wie lange genutzt werden, wie Hinweise ankommen und welche Geräte die App nutzen. Inhalte und Eingaben werden dabei nicht erfasst. Tipp-Positionen werden nur zusammengezählt und ohne Bezug zur Person gespeichert. Einsehen kann die Auswertung nur der Admin. Die Nutzungsstatistik ist freiwillig. Admins sehen Zeiten, Seiten und Aktionen mit deinem Namen. Nach 30 Sekunden ohne Bedienung pausiert die Zeitmessung. Die Daten bleiben gespeichert, solange dein Zugang zur Sportzentrale besteht, weil wir sie dauerhaft für die Vereinsarbeit brauchen. Wird dein Zugang gelöscht, werden sie mit gelöscht.</p>
      <h4>Deine Wahl</h4><p>Unter „Mein Konto“ kannst du die Nutzungsstatistik jederzeit ein- oder ausschalten. Der Monatsvergleich zeigt Nutzungsbereiche ohne Namen und erst ab fünf Konten. Nach einem bestätigten Widerruf entfällt dein Konto aus den Berichten.</p>
      <h4>Mitteilungen</h4><p>Wenn du Mitteilungen einschaltest, speichern wir die technische Adresse deines Geräts für den Versand. Ausschalten geht jederzeit unter Mein Konto.</p>
      <h4>Deine Rechte</h4><p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung und Beschwerde bei der zuständigen Aufsichtsbehörde. Ansprechpartner ist der Vorstand der Abteilung.</p>
    </div><div class="btnrow"><button class="btn ghost" type="button" data-x>Schließen</button></div>`);
  M.querySelector('[data-x]').onclick=()=>closeOverlay();
}

// ---------- Funktionen, die je Rolle sinnvoll sind (Dashboard „ungenutzt“, Tipps, Onboarding) ----------
const N2_FUNK=[
  {id:'app',t:'Als App installiert',r:['admin','vorstand','planer','trainer','jugend','viewer','spieler','helfer'],k:['t:app:install']},
  {id:'push',t:'Mitteilungen an',r:['admin','vorstand','planer','trainer','jugend','spieler','helfer'],k:['r:push_sub','t:push:push']},
  {id:'kplan',t:'Kaderplanung',r:['admin','vorstand','planer'],k:['v:kplan']},
  {id:'topelf',t:'Top-Elf',r:['admin','vorstand','planer','trainer'],k:['v:topelf']},
  {id:'sbedarf',t:'Bedarfe',r:['admin','vorstand','planer'],k:['v:sbedarf']},
  {id:'skand',t:'Kandidaten-Pipeline',r:['admin','vorstand','planer'],k:['v:skand','r:kandidat_v1_set']},
  {id:'entdecken',t:'Entdecken (Markt, Radar)',r:['admin','vorstand','planer','trainer'],k:['v:entdecken']},
  {id:'eye',t:'Eye-Test abgeben',r:['admin','vorstand','planer','trainer'],k:['r:eye_v1_speichern']},
  {id:'pruefen',t:'Bewertung prüfen',r:['admin','vorstand','planer','trainer'],k:['r:rating_pruefung_neu']},
  {id:'mannschaft',t:'Mannschaft: Übersicht',r:['admin','trainer'],k:['v:training:uebersicht']},
  {id:'verf',t:'Verfügbarkeit',r:['admin','trainer'],k:['v:training:verf']},
  {id:'training',t:'Training erfassen',r:['admin','trainer'],k:['r:training_save']},
  {id:'abst',t:'Abstimmungen',r:['admin','trainer'],k:['v:kabine:abst']},
  {id:'profil',t:'Spielerprofil geöffnet',r:['admin','vorstand','planer','trainer','viewer'],k:['a:profil']}
];
function n2Relevant(role){ return N2_FUNK.filter(f=>f.r.includes(role)); }

// ---------- Admin-Dashboard ----------
function n2Panel(){ let P=document.getElementById('panel-nutzung'); if(P)return P; const ref=document.getElementById('panel-admin')||document.querySelector('main .panel'); if(!ref)return null;
  P=document.createElement('section'); P.className='panel'; P.id='panel-nutzung'; ref.parentNode.insertBefore(P,ref.nextSibling); return P; }
SV_TBL.nutzung=['chart','Nutzung'];
Object.assign(SV_PAGES,{nutzung:['Nutzung','Wer nutzt was, wie lange, und wo wir die App besser machen können']});
{ const _ta51=svTabAllowed; svTabAllowed=function(t){ if(t==='nutzung')return isAdmin(); return _ta51.apply(this,arguments); }; }
{ const _gt51b=goTab; goTab=function(tab){ if(tab==='nutzung')n2Panel(); const r=_gt51b.apply(this,arguments); try{ if(svCurTab()==='nutzung')n2Dashboard(true); else {n2BerichtAus();n2HeatAus()} }catch(e){ console.warn('Nutzung',e); } return r; }; }
try{ svUseOpen=function(){ goTab('nutzung'); }; }catch(e){}
async function n2Laden(days){
 const {data,error}=await n2Abfrage('admin_nutzung',{p_days:days});
 if(error||data?.tage!==days||!Array.isArray(data.leute))throw Error('Bericht nicht verfügbar');
 return data;
}
let n2Abbruch=null;
async function n2Abfrage(name,args){
 const controller=typeof AbortController==='function'?new AbortController():null;
 let timer,stop;
 const grenze=new Promise((_,reject)=>{
  stop=()=>{reject(Error('Berichtsabruf beendet'));controller?.abort()};
  timer=setTimeout(stop,12000);
 });
 n2Abbruch=stop;
 try{
  const call=SVB.sb.rpc(name,args);
  return await Promise.race([grenze,controller&&call?.abortSignal?call.abortSignal(controller.signal):call]);
 }finally{
  clearTimeout(timer);
  if(n2Abbruch===stop)n2Abbruch=null;
 }
}
async function n2MonatLaden(slot,daten){
 if(daten.monate){slot.innerHTML=n2Monatskarte(daten.monate);return}
 const uid=N2.owner;
 const valid=()=>slot.isConnected&&n2Zugriff(uid)&&N2.daten===daten;
 if(!valid())return;
 slot.innerHTML='<p class="note" role="status">Monatsauswertung wird geladen …</p>';
 try{
  // Sortieren ersetzt den Container, der laufende Abruf bleibt derselbe.
  if(!daten.monatsAbruf)daten.monatsAbruf=n2Abfrage('admin_nutzung_monatsblick').finally(()=>{delete daten.monatsAbruf});
  const r=await daten.monatsAbruf;
  if(!valid())return;
  if(r.error||!r.data?.aktuell)throw Error('Monatsauswertung fehlt');
  slot.innerHTML=n2Monatskarte(r.data);
  daten.monate=r.data;
 }catch{
  if(!valid())return;
  slot.innerHTML='<button type="button" class="card">Monatsauswertung erneut laden</button>';
  slot.firstChild.onclick=()=>n2MonatLaden(slot,daten);
 }
}
let n2Request=0,n2Ablauf,n2Guard;
function n2BerichtAus(){
 n2Request++;n2Abbruch?.();clearTimeout(n2Ablauf);clearInterval(n2Guard);
 N2.daten=null;N2.offen=null;N2.owner=null;
 document.getElementById('panel-nutzung')?.replaceChildren();
}
function n2Zugriff(uid){
 return !!uid&&SVU?.id===uid&&!window.__svbcOut&&!document.hidden&&isAdmin()&&svCurTab()==='nutzung';
}
function n2Verbergen(){n2BerichtAus();n2HeatAus()}
window.addEventListener('pagehide',n2Verbergen);
function n2Zurueck(){
 if(!document.hidden&&!N2.owner&&document.getElementById('panel-nutzung')&&n2Zugriff(SVU?.id))n2Dashboard(true);
}
window.addEventListener('pageshow',n2Zurueck);
document.addEventListener('visibilitychange',()=>document.hidden?n2Verbergen():n2Zurueck());
const n2Min=s=>{ s=+s||0; if(s<60)return s?'<1 Min':'0'; const m=Math.round(s/60); return m<60?m+' Min':Math.floor(m/60)+' Std '+(m%60?m%60+' Min':''); };
const N2_AKT={profil:'Spielerprofil geöffnet',eye_v1_speichern:'Eye-Test abgegeben',rating_pruefung_neu:'Bewertung geprüft',kandidat_v1_set:'Kandidat bearbeitet',kader_plan_v1_set:'Kaderplan geändert',
  bedarf_v1_kriterien:'Suchprofil angepasst',training_save:'Training erfasst',push_sub:'Mitteilungen eingeschaltet',coach:'Co-Trainer gefragt',rating:'Bewertung neu gerechnet'};
function n2AktText(k){ const t=k.slice(2), m=t.match(/^uebung:([a-z]+):(start|fertig)$/); if(m)return 'Übung '+((typeof O1_UEB!=='undefined'&&O1_UEB[m[1]])?O1_UEB[m[1]].t:m[1])+(m[2]==='fertig'?' geschafft':' begonnen');
  const s=t.match(/^schritt:(.+)$/); if(s)return 'Erste Schritte: '+s[1]; return N2_AKT[t]||t.replace(/[_:]/g,' '); }
const n2Tage=d=>{ if(!d)return 'kein Messwert'; const t=Math.floor((Date.now()-Date.parse(d))/864e5); return t<=0?'heute':t===1?'gestern':'vor '+t+' Tagen'; };
function n2Typ(u){
  const tage=+u.tageN||0, sek=+u.secsN||0, seit=u.created_at?(Date.now()-Date.parse(u.created_at))/864e5:999, zul=u.last_use?(Date.now()-Date.parse(u.last_use))/864e5:999;
  const akt=Object.keys(u.ev||{}).filter(k=>/^[ar]:/.test(k)&&k!=='a:profil').reduce((s,k)=>s+(u.ev[k][0]||0),0);
  if(!u.last_use)return {k:'nie',t:'Keine Messung',d:'Für dieses Konto wurde noch keine Nutzung gemeldet.'};
  if(seit<14&&tage<3)return {k:'neu',t:'Neu',d:'Seit weniger als zwei Wochen dabei.'};
  if(zul>21)return {k:'inaktiv',t:'Keine aktuelle Messung',d:`Letzte Messung vor ${Math.round(zul)} Tagen.`};
  const leser=akt===0&&tage>=2;
  if(tage>=12||sek>=5*3600)return {k:'power',t:leser?'Viel lesend':'Stark dabei',d:`${tage} aktive Tage, ${n2Min(sek)} im Zeitraum.`};
  if(tage>=4)return {k:'regel',t:leser?'Regelmäßig, nur lesend':'Regelmäßig',d:`${tage} aktive Tage im Zeitraum.`};
  return {k:'selten',t:leser?'Schaut selten rein':'Gelegentlich',d:`${tage} aktive Tage im Zeitraum.`};
}
function n2Erste(u){ // Erste Schritte (Onboarding) in Prozent
  const L=u.lernen||{}, schritte=Object.keys(L).filter(k=>k.startsWith('s:')); const fertig=schritte.filter(k=>L[k]===true||L[k]==='ok').length;
  return L.fertig?100:(typeof o1Schritte==='function'?Math.round(fertig/Math.max(1,o1Schritte(u.role).length)*100):null); }
function n2Ungenutzt(u){ const je=new Set(u.je||[]), ev=u.ev||{};
  return n2Relevant(u.role).filter(f=>{ if(f.id==='app')return !(u.geraete||[]).some(g=>g.app); if(f.id==='push')return !u.push; return !f.k.some(k=>je.has(k)||ev[k]); }); }
function n2Hinweise(u){ const o={zeigen:0,ja:0,spaeter:0}; Object.entries(u.ev||{}).forEach(([k,v])=>{ if(!k.startsWith('t:'))return; const a=k.split(':').pop(), n=v[0]||0;
  if(a==='zeigen')o.zeigen+=n; else if(['install','push','ok','los'].includes(a))o.ja+=n; else if(['spaeter','weg','habs'].includes(a))o.spaeter+=n; }); return o; }
function n2Monatskarte(d){
 if(!d?.aktuell?.verfuegbar)return '<p class="note">Monatsauswertung momentan nicht verfügbar.</p>';
 function month(m){
  const n=x=>Math.max(0,Number(x)||0),date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)?n2E(s.split('-').reverse().join('.')):'–';
  // Berlin calendar dates arrive as ISO strings. Never convert them to the viewer's time zone.
  const start=/^(\d{4})-(0[1-9]|1[0-2])-01$/.exec(m.ab);
  const komplett=m.laufend===false&&start&&
   new Date(Date.UTC(+start[1],+start[2],0)).toISOString().slice(0,10)===m.bis;
  // Older database versions may still send exact counts for small subgroups.
  const gruppe=x=>Number.isSafeInteger(x)&&x>=5;
  const sichtbar=(...zahlen)=>gruppe(zahlen[0])&&zahlen.every((x,i)=>{
   if(!Number.isSafeInteger(x)||x<0)return false;
   const teil=x-(zahlen[i+1]??0);
   return teil===0||gruppe(teil);
  });
  const quote=m.belastbar===true&&Number.isSafeInteger(m.ganz)&&gruppe(m.aktiv)&&m.aktiv<=m.dabei&&m.ganz<=m.dabei&&m.dabei<=m.moeglich&&
   sichtbar(m.moeglich,m.dabei,Math.max(m.aktiv,m.ganz),Math.min(m.aktiv,m.ganz));
  const pct=quote?(100*m.dabei/m.moeglich).toLocaleString('de-DE',{maximumFractionDigits:1}):0;
  let html='<div class="n2-monat"><small>'+date(m.ab)+' bis '+date(m.bis)+'</small>'+
   '<h3>Freiwillige Teilnahme</h3>'+(quote?'<div class="n2-quote"><b>'+n(m.dabei)+' von '+n(m.moeglich)+'</b><span>'+(m.moeglich?pct+' %':'')+'</span></div>'+
   '<progress aria-label="Messabdeckung" max="'+Math.max(1,n(m.moeglich))+'" value="'+n(m.dabei)+'"></progress>'+
   '<p>Aktuelle Konten ohne Admins und Jugend. Seit dem ersten Berichtstag dabei sind '+n(m.ganz)+' Konten.</p>':
   '<p>Teilnahmequote zum Schutz kleiner Gruppen ausgeblendet.</p>');
  if(!m.belastbar||!gruppe(m.aktiv))return html+'<p class="n2-deutung">Weniger als fünf aktive Teilnehmende. Welche Funktionen beliebt sind, lässt sich daraus noch nicht ableiten.</p></div>';
  html+='<div class="n2-monatswerte">'+[[n(m.aktiv),'Aktive Konten'],[sichtbar(m.aktiv,m.wieder,m.dreimal)?m.wieder:'–','An mehreren Tagen'],[m.pro_tag==null?'–':n(m.pro_tag).toLocaleString('de-DE'),'Ø pro Kalendertag'],[m.median_sek==null?'–':n2Min(m.median_sek),'Median je aktivem Tag']].map(([v,t])=>'<div><b>'+v+'</b>'+t+'</div>').join('')+'</div>';
  const orga=(m.orga||[]).filter(r=>gruppe(r.konten));
  if(orga.length){
   html+='<details class="n2-orga-monat"><summary>Wie wird Orga genutzt?</summary><p>Absolute Zahlen ab fünf Konten je Aktion. Die sichtbaren Banner hängen von der Rolle ab. Ein Termin kann schon im Banner alle Fragen beantworten. Ein fehlender Folgeklick ist kein sicherer Abbruch.</p>';
   for(const [id,title] of Object.entries(N2_BANNER)){
    const steps=orga.filter(r=>r.banner===id);
    if(!steps.length)continue;
    html+='<h4>'+title+'</h4>';
    for(const [key,text] of [['sicht','Im Blickfeld'],['tipp','Angetippt'],['offen','Geöffnet'],['weiter','Erste Aktion danach']]){
     const row=steps.find(r=>r.aktion===key);
     if(row)html+='<div class="n2-reichweite"><b>'+text+'</b><span>'+n(row.konten)+' Konten</span><small>'+n(row.ereignisse)+' Mal</small></div>';
    }
    const count=k=>steps.find(r=>r.aktion===k)?.ereignisse;
    if(count('tipp')-count('offen')>=3)html+='<p class="n2-deutung">Öffnet sich „'+title+'“ auch bei langsamer Verbindung zuverlässig? Auf dem Handy nachprüfen.</p>';
   }
   html+='</details>';
  }
  const labels={show:'Hinweis angezeigt',more:'Alle Änderungen geöffnet',detail:'Details aufgeklappt',try:'Ausprobieren angetippt',close:'Hinweis geschlossen',history:'Verlauf über Menü oder Profil geöffnet'};
  const releases=new Map();
  for(const u of m.updates||[]){
   if(!gruppe(u.konten)||!/^0\.99\.\d{1,6}$/.test(u.version)||!Object.hasOwn(labels,u.aktion))continue;
   if(!releases.has(u.version))releases.set(u.version,new Map());
   releases.get(u.version).set(u.aktion,u);
  }
  if(releases.size){
   html+='<details class="n2-updates"><summary>Was ist neu? · Nutzung</summary><p>Ab fünf Konten je Aktion. Ein Konto kann mehrfach vorkommen. Ein Klick zeigt weder, ob jemand den Text gelesen hat, noch ob die Aufgabe gelungen ist.</p>';
   for(const version of [...releases.keys()].sort((a,b)=>Number(b.slice(5))-Number(a.slice(5)))){
    const actions=releases.get(version);
    html+='<details><summary>Version '+n2E(version)+'</summary>';
    for(const [key,label] of Object.entries(labels)){
     const u=actions.get(key);
     if(!u)continue;
     html+='<div class="n2-reichweite"><b>'+label+'</b><span>'+n(u.konten)+' Konten</span><small>'+n(u.ereignisse)+' Mal</small></div>';
    }
    html+='</details>';
   }
   html+='</details>';
  }
  const rows=(m.bereiche||[]).filter(r=>gruppe(r.reichweite));
  html+='<h4>Erreichte Konten</h4><p>Die Zugriffsrechte unterscheiden sich je nach Rolle. Wie viele Konten Zugang hatten, ist für den Zeitraum unbekannt.</p>';
  if(!rows.length)html+='<p>Kein Bereich erreicht die Anzeigegrenze von fünf Konten.</p>';
  html+=rows.map(r=>{
   const aufrufe=n(r.aufrufe),sek=n(r.sek);
   const werte=[aufrufe?aufrufe+(aufrufe===1?' Aufruf':' Aufrufe'):'Keine Aufrufe erfasst',
    sek?n2Min(sek)+' gesamt':'Keine aktive Zeit erfasst',sichtbar(r.reichweite,r.wieder)?r.wieder+' wiedergekehrt':'Wiederkehr ausgeblendet'];
   return '<div class="n2-reichweite"><b>'+n2E(r.titel)+'</b><span>'+n(r.reichweite)+' Konten</span><small>'+werte.join(' · ')+'</small></div>';
  }).join('');
  const top=rows.find(r=>r.titel!=='Start'&&r.titel!=='Weitere Bereiche');
  const luecke=rows.some(r=>!n(r.aufrufe)||!n(r.sek));
  const basisHinweis=luecke?'<p>Kurze Aufrufe können ohne messbare Zeit bleiben. Aufrufe und aktive Zeit getrennt betrachten.</p>':'';
  const hint=
   quote&&2*n(m.dabei)<n(m.moeglich)?'Weniger als die Hälfte nimmt teil. Vor einer Änderung auch die übrigen Rollen nach ihrem Bedarf fragen.':
   !quote?'Die Zahlen gelten nur für die teilnehmenden Konten. Vor einer Änderung die betroffenen Rollen fragen.':
   !komplett?'Zwischenstand. Für einen Vergleich zwei vollständige Monate abwarten.':
   luecke?'Vor einem Vergleich die Abdeckung prüfen.':top?'Prüfidee für „'+n2E(top.titel)+'“ · Schaffen neue und erfahrene Mitglieder die häufigste Aufgabe ohne Hilfe?':'Für einen Bereich braucht es mindestens fünf Konten. Noch keine Rangfolge ableiten.';
  return html+basisHinweis+'<p class="n2-deutung">'+hint+'</p><p>Bereiche unter fünf Konten bleiben verborgen. Kurze Besuche können eine schnell erledigte Aufgabe bedeuten.</p></div>';
 }
 return '<section class="n2-monatsblick" aria-label="Monatsauswertung">'+month(d.aktuell)+(d.vorher?.verfuegbar?'<details><summary>Vormonat ansehen</summary>'+month(d.vorher)+'</details>':'')+'</section>';
}
async function n2Dashboard(reload=false){
  const P=n2Panel(),uid=SVU?.id,days=N2.tage;
  if(!P)return;
  if(!n2Zugriff(uid)){n2BerichtAus();return}
  if(N2.owner!==uid)n2BerichtAus();
  const request=++n2Request;
  N2.owner=uid;
  const valid=()=>request===n2Request&&days===N2.tage&&n2Zugriff(uid)&&P.isConnected;
  clearInterval(n2Guard);
  n2Guard=setInterval(()=>{if(!valid())n2BerichtAus()},500);
  if(reload||N2.daten?.tage!==days){
    n2Abbruch?.();
    clearTimeout(n2Ablauf);N2.daten=null;
    P.innerHTML='<div class="card"><div class="empty">Nutzung wird geladen …</div></div>';
    try{
      const data=await n2Laden(days);
      if(!valid())return;
      N2.daten={...data,monate:null,monatsAbruf:null};
      n2Ablauf=setTimeout(()=>{if(n2Zugriff(uid))n2Dashboard(true);else n2BerichtAus()},60000);
    }catch{
      if(!valid())return;
      P.innerHTML='<button type="button" class="card">Bericht erneut laden</button>';
      P.firstChild.onclick=()=>n2Dashboard(true);return;
    }
  }
  if(!valid())return;
  void n2Melden().catch(()=>{});
  const D=N2.daten, L=(D.leute||[]).filter(u=>u.active!==false), n=L.length||1;
  const akt7=L.filter(u=>u.last_use&&(Date.now()-Date.parse(u.last_use))<7*864e5).length, aktN=L.filter(u=>u.tageN>0).length;
  const app=L.filter(u=>(u.geraete||[]).some(g=>g.app)).length, push=L.filter(u=>u.push).length, erst=L.filter(u=>(u.lernen||{}).fertig).length, aus=L.filter(u=>u.nutzung_aus).length;
  const sek7=L.reduce((s,u)=>s+(+u.secs7||0),0);
  const kpi=(z,t,sub,ton)=>`<div class="n2-kpi ${ton||''}"><b>${z}</b><span>${n2E(t)}</span>${sub?`<small>${n2E(sub)}</small>`:''}</div>`;
  // Bereiche: Zeit aus s:-Schlüsseln, Personen und Aufrufe
  const B={};
  for(const u of L){
   const besucht=new Set();
   for(const [k,[cnt,sec]] of Object.entries(u.ev||{})){
    if(!/^[sv]:/.test(k))continue;
    const b=n2Bereich(k.slice(2)),row=B[b]||(B[b]={sec:0,auf:0,leute:0});
    if(k[0]==='s')row.sec+=Number(sec)||0;else row.auf+=Number(cnt)||0;
    if((k[0]==='s'?sec:cnt)>0)besucht.add(b);
   }
   for(const b of besucht)B[b].leute++;
  }
  const BL=Object.entries(B).sort((a,b)=>b[1].sec-a[1].sec||b[1].auf-a[1].auf), bmax=Math.max(1,...BL.map(x=>x[1].sec));
  const sortF={last:(a,b)=>String(b.last_use||'').localeCompare(String(a.last_use||'')),zeit:(a,b)=>b.secsN-a.secsN,name:(a,b)=>String(a.name).localeCompare(String(b.name),'de')}[N2.sort];
  const LL=L.slice().sort(sortF);
  const trichter=[['Konto',L.length],['Schon drin',L.filter(u=>u.last_use).length],['Als App',app],['Mitteilungen an',push],['Erste Schritte fertig',erst]];
  const format=innerWidth<=820?'handy':'gross';
  const heatSeiten=Object.entries(D.heat||{}).map(([s,z])=>[s,z.filter(x=>x[0]===format)]).filter(([,z])=>z.length).map(([s,z])=>[s,z.reduce((a,x)=>a+x[3],0)]).sort((a,b)=>b[1]-a[1]);
  const HW=L.reduce((o,u)=>{ const h=n2Hinweise(u); o.zeigen+=h.zeigen; o.ja+=h.ja; o.spaeter+=h.spaeter; return o; },{zeigen:0,ja:0,spaeter:0});
  P.innerHTML=`<div class="n2">
    <div data-n2-monat></div>
    <div class="n2-kopf"><p>Detailbericht · teilnehmende Konten inklusive Admins</p>
      <div class="k1-seg">${[7,30,90].map(t=>`<button type="button" class="${N2.tage===t?'on':''}" data-n2t="${t}">${t} Tage</button>`).join('')}</div></div>
    <div class="n2-kpis">${kpi(akt7+' / '+L.length,'aktiv in 7 Tagen',aktN+' im Zeitraum')}${kpi(n2Min(sek7),'Zeit in 7 Tagen','teilnehmende Konten')}${kpi(L.filter(u=>u.tageN>=2).length+' / '+aktN,'an mehreren Tagen aktiv',N2.tage+' Tage · nur aktive Konten')}${kpi(app+' / '+L.length,'als App installiert','',app<L.length?'warn':'')}${kpi(push+' / '+L.length,'Mitteilungen an','',push<L.length?'warn':'')}${kpi(erst+' / '+L.length,'Erste Schritte fertig')}</div>
    ${n2BannerBericht(D.gesamt||{})}
    <div class="n2-grid">
      <div class="card n2-trichter"><h3 class="trh">${SVI('target')} App und Mitteilungen</h3>
        ${trichter.map(([t,z])=>`<div class="n2-tr"><span>${n2E(t)}</span><i><i style="width:${Math.round(z/n*100)}%"></i></i><b>${z}</b></div>`).join('')}
        <p class="note small">Jeder Balken zählt die teilnehmenden Konten mit diesem Merkmal. Die Reihenfolge ist frei.</p></div>
      <div class="card"><h3 class="trh">${SVI('chart')} Bereiche <small>${N2.tage} Tage</small></h3>
        ${BL.length?BL.map(([b,x])=>`<div class="n2-tr"><span>${n2E(b)}</span><i><i style="width:${Math.round(x.sec/bmax*100)}%"></i></i><b>${n2Min(x.sec)}</b><small>${x.auf} Aufrufe · ${x.leute} Pers.</small></div>`).join(''):'<p class="note">Für diesen Zeitraum liegen keine Messwerte vor.</p>'}</div>
    </div>
    <div class="card"><h3 class="trh">${SVI('users')} Personen <small>${L.length}${aus?` · ${aus} ohne Statistik`:''}</small></h3>
      <div class="k1-leiste"><div class="k1-seg">${[['last','Zuletzt'],['zeit','Zeit'],['name','Name']].map(([k,l])=>`<button type="button" class="${N2.sort===k?'on':''}" data-n2s="${k}">${l}</button>`).join('')}</div></div>
      <div class="n2-leute">${LL.map(u=>n2Person(u)).join('')}</div></div>
    <div class="n2-grid">
      <div class="card"><h3 class="trh">${SVI('eye')} Heatmap <small>${format==='handy'?'Handy':'Großer Bildschirm'} · anonym ab 20.12.2026</small></h3>
        ${heatSeiten.length?`<div class="n2-heatl">${heatSeiten.slice(0,14).map(([s,z])=>`<button type="button" class="n2-hs" data-n2h="${n2E(s)}"><span>${n2E(s)}</span><b>${z}</b></button>`).join('')}</div>
          <p class="note small">Seite antippen: sie öffnet sich mit den Tipp-Punkten darüber. Antippen der Punkte schließt die Ansicht.</p>`:'<p class="note">Noch keine Klicks erfasst.</p>'}</div>
      <div class="card"><h3 class="trh">${SVI('bell')} Hinweise der App</h3>
        <div class="n2-tr"><span>gezeigt</span><b>${HW.zeigen}</b></div><div class="n2-tr"><span>angenommen</span><b>${HW.ja}</b></div><div class="n2-tr"><span>später / weggewischt</span><b>${HW.spaeter}</b></div>
        <p class="note small">Wer Hinweise oft wegwischt, bekommt sie seltener (der Abstand wächst von selbst).</p></div>
    </div>
    <p class="note small">Erfasst wird nur das Wo, Wie oft und Wie lange, nie Inhalte. Jede Person sieht das unter Mein Konto und kann freiwillig zustimmen oder abschalten. Die Daten bleiben für die Vereinsarbeit erhalten, solange der Zugang besteht. Stand ${n2E(new Date(D.stand).toLocaleString('de-DE'))}.</p></div>`;
  P.querySelectorAll('[data-n2t]').forEach(b=>b.onclick=()=>{ N2.tage=+b.dataset.n2t; n2Dashboard(); });
  P.querySelectorAll('[data-n2s]').forEach(b=>b.onclick=()=>{ N2.sort=b.dataset.n2s; n2Dashboard(); });
  P.querySelectorAll('[data-n2p]').forEach(b=>b.onclick=()=>{ N2.offen=N2.offen===b.dataset.n2p?null:b.dataset.n2p; n2Dashboard(); });
  P.querySelectorAll('[data-n2h]').forEach(b=>b.onclick=()=>n2HeatZeigen(b.dataset.n2h));
  await n2MonatLaden(P.querySelector('[data-n2-monat]'),D);
}
function n2Person(u){
  const ty=n2Typ(u), un=n2Ungenutzt(u), hw=n2Hinweise(u), es=n2Erste(u), offen=N2.offen===u.id;
  const app=(u.geraete||[]).some(g=>g.app), ger=(u.geraete||[])[0];
  let detail='';
  if(offen){
    const tage=[]; for(let i=N2.tage-1;i>=0;i--){ const d=new Date(Date.now()-i*864e5); const k=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(d); tage.push([k,(u.tage||{})[k]||0]); }
    const tmax=Math.max(60,...tage.map(x=>x[1]));
    const ber={}; Object.entries(u.ev||{}).forEach(([k,[n,s]])=>{ if(k.startsWith('s:')){ const b=n2Bereich(k.slice(2)); ber[b]=(ber[b]||0)+s; } });
    const BL=Object.entries(ber).sort((a,b)=>b[1]-a[1]), bm=Math.max(1,...BL.map(x=>x[1]));
    const akt=Object.entries(u.ev||{}).filter(([k])=>/^[raf]:/.test(k)).sort((a,b)=>b[1][0]-a[1][0]).slice(0,8);
    const tipp=un.length?`Sinnvoll für ${u.role==='trainer'?'einen Trainer':u.role==='planer'?'die Kaderplanung':'die Rolle'}, ohne erfasste Nutzung: ${un.map(f=>f.t).join(', ')}. Die App weist von selbst darauf hin; ein kurzer persönlicher Tipp wirkt meist besser.`:'Nutzt alle Funktionen, die für die Rolle wichtig sind.';
    detail=`<div class="n2-detail"><div class="n2-spark" ${tage.some(([,s])=>s>0)?'':'hidden'} title="Zeit je Tag">${tage.map(([d,s])=>`<i style="height:${s>0?Math.max(2,Math.round(s/tmax*100)):0}%" title="${n2E(d)}: ${n2Min(s)}"></i>`).join('')}</div>
      <div class="n2-grid"><div><h5>Wo die Zeit hingeht</h5>${BL.length?BL.map(([b,s])=>`<div class="n2-tr"><span>${n2E(b)}</span><i><i style="width:${Math.round(s/bm*100)}%"></i></i><b>${n2Min(s)}</b></div>`).join(''):'<p class="note small">Noch keine Daten.</p>'}</div>
        <div><h5>Häufigste Aktionen</h5>${akt.length?akt.map(([k,[n]])=>`<div class="n2-tr"><span>${n2E(n2AktText(k))}</span><b>${n}</b></div>`).join(''):'<p class="note small">Keine Aktionen erfasst.</p>'}</div></div>
      <p class="note small"><b>${n2E(ty.t)}:</b> ${n2E(ty.d)} ${n2E(tipp)}</p>
      <p class="note small">Gerät: ${ger?n2E([ger.app?'App':'Browser',ger.plattform,ger.build].filter(Boolean).join(' · ')):'unbekannt'} · Hinweise: ${hw.zeigen} gezeigt, ${hw.ja} angenommen, ${hw.spaeter} später${u.nutzung_aus?' · <b>Statistik abgeschaltet</b>':''}</p></div>`;
  }
  return `<div class="n2-p${offen?' offen':''}"><button type="button" class="n2-pz" data-n2p="${n2E(u.id)}" aria-expanded="${offen}">
      <span class="n2-pn"><b>${n2E(u.name||'?')}</b><small>${n2E(u.role)} · ${n2E(n2Tage(u.last_use))}</small></span>
      <span class="n2-typ t-${ty.k}">${n2E(ty.t)}</span>
      <span class="n2-pw n2-duration"><b>${u.secsN>0?n2Min(u.secsN):'k. A.'}</b><small>${u.tageN===1?'1 Tag':(u.tageN||0)+' Tage'}</small></span>
      <span class="n2-ic" title="App / Mitteilungen"><i class="${app?'an':''}">📲</i><i class="${u.push?'an':''}">🔔</i></span>
      <span class="n2-pw"><b>${es==null?'?':es+' %'}</b><small>Erste Schritte</small></span>
      <span class="n2-pw"><b>${un.length}</b><small>ohne Messung</small></span></button>${detail}</div>`;
}
// ---------- Heatmap auf der echten Seite ----------
function n2HeatAus(){ document.getElementById('n2heat')?.remove(); }
function n2HeatZeigen(seite){
  const uid=N2.owner;if(!n2Zugriff(uid))return;
  const z=(N2.daten&&N2.daten.heat||{})[seite]||[]; if(!z.length)return;
  const [tab,sub]=seite.split(':');
  if(seite!=='fenster'){ if(tab==='training'&&sub)sv4Go(seite); else if(tab==='kabine'&&sub)sv4Go(seite); else goTab(tab); }
  setTimeout(()=>{
    if(!uid||SVU?.id!==uid||window.__svbcOut||document.hidden||!isAdmin()||(seite!=='fenster'&&svCurTab()!==tab))return;
    n2HeatAus(); const ger=innerWidth<=820?'handy':'gross'; let pts=z.filter(x=>x[0]===ger); if(!pts.length)return;
    const H=Math.max(document.documentElement.scrollHeight,innerHeight), mx=Math.max(...pts.map(x=>x[3]));
    const el=document.createElement('div'); el.id='n2heat'; el.className='n2-heat'; el.style.height=H+'px';
    el.innerHTML=pts.map(([g,gx,gy,n])=>{ const s=18+Math.round(n/mx*46); return `<i style="left:${(gx+.5)*5}%;top:${Math.round((gy+.5)/60*H)}px;width:${s}px;height:${s}px;opacity:${(.25+.6*n/mx).toFixed(2)}" title="${n} Tipps"></i>`; }).join('')
      +`<button type="button" class="n2-heat-x">Heatmap „${n2E(seite)}“ schließen · ${pts.reduce((a,x)=>a+x[3],0)} Tipps</button>`;
    document.body.appendChild(el); el.onclick=()=>n2HeatAus();
  },900);
}

// Feed-Lesestand: nur Zeitmarke je Konto und Bereich, keine Texte oder Fotos.
;(()=>{
 const state=new Map();
 function slot(key){
   const uid=SVU?.id;
   if(!uid||window.__svbcOut||!/^(run|pump):[a-z0-9._-]{1,39}$/.test(key))return null;
   const k=uid+':'+key;
   if(!state.has(k))state.set(k,{uid,name:'feed:'+key,at:0,loaded:false,confirmed:0});
   return state.get(k);
 }
 function stamp(x){
   const n=typeof x==='number'?x:Date.parse(x);
   return Number.isSafeInteger(n)&&n>0&&n<=Date.now()+60000?n:0;
 }
 window.svFeedLaden=async(key,erststart=false)=>{
   const s=slot(key);if(!s||s.loaded)return;
   const me=await n2Meine();
   if(slot(key)!==s||!me?.lernen)return;
   s.confirmed=Math.max(s.confirmed,stamp(me.lernen[s.name]));
   s.at=Math.max(s.at,s.confirmed);s.loaded=true;
   // Beim ersten Clubbesuch gibt es noch keinen früheren Lesestand.
   if(erststart&&!s.at&&!document.hidden)void window.svFeedGelesen(key,[{at:Date.now()}]);
 };
 window.svFeedNeu=(key,events)=>{
   const s=slot(key);if(!s?.loaded)return null;
   return events.filter(e=>!e.own&&stamp(e.at)>s.at).length;
 };
 window.svFeedGelesen=async(key,events)=>{
   const s=slot(key);if(!s||document.hidden)return;
   const last=events.reduce((a,e)=>e.own?a:Math.max(a,stamp(e.at)),0);
   if(!last)return;
   if(!s.loaded)await window.svFeedLaden(key);
   if(slot(key)!==s||!s.loaded||document.hidden)return;
   s.at=Math.max(s.at,last);
   if(s.busy||s.at<=s.confirmed)return;
   s.busy=true;
   try{
     await Promise.resolve();
     if(slot(key)!==s)return;
     const sb=SVB.sb,session=(await sb.auth.getSession()).data?.session;
     if(slot(key)!==s||session?.user?.id!==s.uid||!session.access_token)return;
     while(s.at>s.confirmed&&slot(key)===s){
       const at=s.at;
       const {data,error}=await sb.rpc('lernen_setzen',{p:{[s.name]:at}}).setHeader('Authorization','Bearer '+session.access_token);
       if(error||slot(key)!==s||data?.[s.name]!==at)return;
       s.confirmed=at;
       if(N2.requestUid===s.uid&&N2.me?.lernen)N2.me.lernen[s.name]=at;
     }
   }catch{}finally{s.busy=false}
 };
})();

/* =====================================================================
   Sportzentrale Beta 0.54 · Erste Schritte, Übungen und Tipps (Wunsch Albert, 23.10.2026)
   - „Deine ersten Schritte“ oben auf der Übersicht, je Rolle: App installieren, Mitteilungen, Rundgang und zwei bis drei
     Übungen zu den wichtigsten Funktionen. Erledigtes hakt sich selbst ab, die Karte verschwindet, wenn alles fertig ist.
   - Übungen spielen in einem eigenen Fenster mit Übungsspielern. Es wird NICHTS in die Vereinsdaten geschrieben,
     gespeichert wird nur, dass die Übung gemacht ist (lernen_setzen, je Person).
   - Tipps: Wer eine für seine Rolle sinnvolle Funktion nach ein paar Tagen noch nie benutzt hat, bekommt einen dezenten
     Hinweis von unten. Höchstens alle 3 Tage; wer dreimal hintereinander wegwischt, hat drei Wochen Ruhe.
   - „Lernen“: alle Schritte und Übungen jederzeit wiederholen (Mein Konto und Karte).
   ===================================================================== */
const O1={busy:false,uebung:null,schritt:0,tourVonO1:false,tippEl:null};
const o1E=s=>svEsc(s==null?'':String(s));
function o1L(){ return (N2.me&&N2.me.lernen)||{}; }
async function o1Setzen(o){ try{ const {data,error}=await SVB.sb.rpc('lernen_setzen',{p:o}); if(error)throw error; if(N2.me)N2.me.lernen=data||Object.assign(o1L(),o); }
  catch(e){ if(N2.me)N2.me.lernen=Object.assign(o1L(),o); } }
function o1Rolle(){ try{ return svRole(); }catch(e){ return 'viewer'; } }
const O1_UEB={
  eye:{t:'Eye-Test abgeben',ic:'eye',d:'In einer Minute einen Spieler einschätzen. Je besser du ihn kennst, desto mehr zählt dein Urteil.'},
  kand:{t:'Kandidat aufnehmen',ic:'users',d:'Aus einem Bedarf den passenden Spieler wählen und den nächsten Schritt festhalten.'},
  training:{t:'Training erfassen',ic:'activity',d:'Wer war da, wer hat gefehlt. Dauert 30 Sekunden.'},
  abst:{t:'Abstimmung verschicken',ic:'chat',d:'Eine Abstimmung fürs Training anlegen und in die Gruppe teilen.'}
};
function o1Schritte(role){
  role=role||o1Rolle(); const me=N2.me||{}, L=(me.lernen)||{}, g=k=>n2Genutzt([k]);
  const S=[
    {id:'app',t:'App installieren',d:'Startet wie eine richtige App und bleibt angemeldet.',ok:()=>i1App(),los:()=>{ if(i1App())return; I1.gezeigt=false; i1Zeigen('app'); }},
    {id:'push',t:'Mitteilungen einschalten',d:'Abstimmungen, Erinnerungen und Neuigkeiten direkt aufs Handy.',ok:()=>O1.pushUid===svPushUid()&&O1.push==='on',los:async()=>{
      if(s114Geraet()&&!i1App()){ await i1Zeigen('app');return; }
      try{ await svPushOn();await o1PushLesen(true);o1Karte(); }catch(e){ kToast('⚠️ '+e.message); } }},
    {id:'tour',t:'Kurzer Rundgang',d:'Wo du was findest, in einer Minute.',ok:()=>L['s:tour'],los:()=>{ O1.tourVonO1=true; try{ svTour(); }catch(e){ o1Setzen({'s:tour':true}).then(o1Karte); } }}];
  const ueb=id=>({id:'u:'+id,t:O1_UEB[id].t+' üben',d:O1_UEB[id].d,uebung:true,ok:()=>L['s:u:'+id],los:()=>o1Uebung(id)});
  if(['admin','vorstand','planer'].includes(role)){ S.push(ueb('eye'),ueb('kand'),{id:'v:kplan',t:'Kaderplanung ansehen',d:'Plan-Elf der nächsten Saison und was fehlt.',ok:()=>L['s:v:kplan']||g('v:kplan'),los:()=>goTab('kplan')}); }
  else if(role==='trainer'){ S.push(ueb('training'),ueb('abst'),ueb('eye'),{id:'v:verf',t:'Verfügbarkeit ansehen',d:'Wer diese Woche fehlt, auf einen Blick.',ok:()=>L['s:v:verf']||g('v:training:verf'),los:()=>sv4Go('training:verf')}); }
  else if(role==='spieler'){ S.push({id:'v:meinteam',t:'Deine Mannschaft ansehen',d:'Kader, nächste Spiele und Tabelle.',ok:()=>L['s:v:meinteam'],los:()=>{ try{ o1Setzen({'s:v:meinteam':true}); }catch(e){} goTab('meinteam'); }}); }   // 0.99.23
  else if(role==='helfer'){ }
  else S.push({id:'a:profil',t:'Ein Spielerprofil öffnen',d:'Stärke, Statistik und Verlauf eines Spielers.',ok:()=>L['s:a:profil']||g('a:profil'),los:()=>goTab('scout')});
  return S;
}
function o1Stand(){ const S=o1Schritte(); const fertig=S.filter(s=>{ try{ return !!s.ok(); }catch(e){ return false; } }); return {S,fertig:fertig.length,alle:S.length}; }
async function o1PushLesen(neu=false){
  const uid=svPushUid();if(!uid)return;
  if(!neu&&O1.pushUid===uid&&Date.now()-O1.pushAm<30000)return;
  const n=(O1.pushLauf||0)+1;O1.pushLauf=n;O1.pushAm=Date.now();O1.pushUid=uid;O1.push='unknown';
  const st=s114Geraet()&&!i1App()?'off':await svPushState().catch(()=>'unknown');
  if(O1.pushLauf===n&&svPushUid()===uid)O1.push=st;
}
async function o1Pruefen(){ // automatisch erledigte Schritte festhalten, bei allem erledigt: fertig
  if(!N2.me)return; const uid=svPushUid();await o1PushLesen();if(uid!==svPushUid()||window.__svbcOut)return;const L=o1L(), neu={}; o1Schritte().forEach(s=>{ if(s.id==='app'||s.id==='push')return;let ok=false; try{ ok=!!s.ok(); }catch(e){} if(ok&&!L['s:'+s.id])neu['s:'+s.id]=true; });
  const st=o1Stand(); if(st.fertig===st.alle&&!L.fertig)neu.fertig=true;
  if(Object.keys(neu).length)await o1Setzen(neu);
}

// ---------- Karte „Deine ersten Schritte“ auf der Übersicht ----------
function o1Karte(){
  const host=document.getElementById('svHello'); if(!host||!N2.me)return;
  let el=document.getElementById('o1karte'); const L=o1L();
  const pause=L.karte_bis&&Date.now()<L.karte_bis;
  if(L.fertig||pause){ if(el)el.remove(); return; }
  const st=o1Stand(); if(!el){ el=document.createElement('div'); el.id='o1karte'; }
  host.after(el);
  const pr=Math.round(st.fertig/st.alle*100);
  el.className='card o1-karte';
  el.innerHTML=`<div class="o1-kopf"><div class="o1-ring" style="--p:${pr}"><b>${st.fertig}/${st.alle}</b></div><div><h3>Deine ersten Schritte</h3><p>So holst du am meisten aus der Sportzentrale. Übungen schreiben nichts in die echten Daten.</p></div>
      <button type="button" class="o1-x" data-o1="pause" aria-label="Für drei Tage ausblenden">×</button></div>
    ${st.fertig>0&&st.fertig<st.alle?`<button type="button" class="o1-sum" data-o1="fertige" aria-expanded="false">${SVI('check')}<span>${st.fertig} erledigt</span><small>anzeigen</small></button>`:''}
    <ol class="o1-liste${st.fertig>0&&st.fertig<st.alle?' o1-kurz':''}">${st.S.map(s=>{ let ok=false; try{ ok=!!s.ok(); }catch(e){} return `<li class="${ok?'ok':''}"><span class="o1-hk">${ok?SVI('check'):''}</span>
      <span class="o1-t"><b>${o1E(s.t)}</b><small>${o1E(s.d)}</small></span>${ok?'':`<button type="button" class="btn sm${s.uebung?'':' ghost'}" data-o1s="${o1E(s.id)}">${s.uebung?'Üben':'Los'}</button>`}</li>`; }).join('')}</ol>`;
  el.querySelectorAll('[data-o1s]').forEach(b=>b.onclick=()=>{ const s=st.S.find(x=>x.id===b.dataset.o1s); if(s){ n2Ev('a:schritt:'+s.id); s.los(); } });
  // seit 0.99.38: Erledigtes steht eingeklappt in einer Zeile, damit die Karte kurz bleibt
  const sum=el.querySelector('[data-o1="fertige"]'); if(sum)sum.onclick=()=>{ const ol=el.querySelector('.o1-liste'), zu=ol.classList.toggle('o1-kurz'); sum.setAttribute('aria-expanded',String(!zu)); sum.querySelector('small').textContent=zu?'anzeigen':'einklappen'; };
  el.querySelector('[data-o1="pause"]').onclick=async()=>{ await o1Setzen({karte_bis:Date.now()+3*864e5}); el.remove(); kToast('In drei Tagen wieder da. Jederzeit unter Mein Konto, Lernen.'); };
}
if(typeof svHomeOrder==='function'){ const _ho52=svHomeOrder; svHomeOrder=function(){ const r=_ho52.apply(this,arguments); try{ const k=document.getElementById('o1karte'), h=document.getElementById('svHello'); if(k&&h&&h.nextSibling!==k)h.after(k); }catch(e){} return r; }; }
if(typeof svCockpit==='function'){ const _ck52=svCockpit; svCockpit=function(){ const r=_ck52.apply(this,arguments); try{ o1Karte(); }catch(e){} return r; }; }
if(typeof svTourEnd==='function'){ const _te52=svTourEnd; svTourEnd=function(){ const r=_te52.apply(this,arguments); if(O1.tourVonO1){ O1.tourVonO1=false; o1Setzen({'s:tour':true}).then(()=>o1Karte()); } return r; }; }

// ---------- Übungen (eigenes Fenster, Übungsspieler, nichts wird gespeichert) ----------
const O1_SP=[{n:'Max Übung',p:'IV',c:'SV Beispielhausen',l:'Kreisliga A',ca:63,a:24},{n:'Tim Probe',p:'IV',c:'FC Musterdorf',l:'Kreisoberliga',ca:71,a:27},{n:'Leon Test',p:'IV',c:'TSV Übungstal',l:'Kreisliga B',ca:58,a:21}];
function o1Uebung(id){ O1.uebung=id; O1.schritt=0; o1Zeichnen(); n2Ev('a:uebung:'+id+':start'); }
function o1Fenster(inner,fuss){ return `<div class="o1-ueb"><div class="o1-uk"><span class="o1-badge">Übung</span><b>${o1E(O1_UEB[O1.uebung].t)}</b><small>Nichts davon wird gespeichert</small></div>${inner}${fuss||''}</div>`; }
function o1Fertig(){ const id=O1.uebung;
  const M=svModal(o1Fenster(`<div class="o1-geschafft"><div class="o1-konfetti" aria-hidden="true">${'<i></i>'.repeat(14)}</div><h2>Geschafft!</h2>
    <p>Das war nur eine Übung, gespeichert wurde nichts. ${o1E({eye:'Im echten Spielerprofil findest du „Eye-Test abgeben“ oben bei der Stärke.',kand:'Echte Bedarfe stehen unter Scouting, Bedarfe.',training:'Echte Trainings erfasst du unter Mannschaft, Training.',abst:'Echte Abstimmungen findest du unter Mannschaft, Organisation.'}[id])}</p></div>`,
    `<div class="btnrow"><button class="btn" type="button" data-o1z>Weiter</button></div>`));
  M.querySelector('[data-o1z]').onclick=()=>closeOverlay();
  try{ svSound('success'); }catch(e){}
  n2Ev('a:uebung:'+id+':fertig'); o1Setzen({['s:u:'+id]:true}).then(()=>{ o1Pruefen().then(o1Karte); });
}
function o1Zeichnen(){
  const id=O1.uebung, s=O1.schritt; let M;
  const weiter=(fn)=>{ M.querySelectorAll('[data-o1w]').forEach(b=>b.onclick=()=>fn(b)); M.querySelectorAll('[data-o1x]').forEach(b=>b.onclick=()=>closeOverlay()); };
  const fehler=t=>{ const f=M.querySelector('.o1-fehler'); if(f){ f.textContent=t; f.hidden=false; } };
  const ab=`<button class="btn ghost" type="button" data-o1x>Abbrechen</button>`;
  if(id==='eye'){
    const sp=O1_SP[0];
    if(s===0){ M=svModal(o1Fenster(`<p class="o1-auf">So sieht ein Spielerprofil aus. Tippe auf <b>Eye-Test abgeben</b>.</p>
        <div class="o1-profil"><div class="v1-zahl s-mittel"><b>${sp.ca}</b><small>Stärke</small></div><div><b>${o1E(sp.n)}</b><small>${o1E(sp.p+' · '+sp.c+' · '+sp.l)}</small>
        <div class="v1-chips"><span class="v1-c s-mittel">Sicherheit mittel</span><span class="v1-c">→ Form normal</span></div></div></div>`,
        `<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('eye')} Eye-Test abgeben</button>${ab}</div>`)); weiter(()=>{ O1.schritt=1; o1Zeichnen(); }); return; }
    M=svModal(o1Fenster(`<p class="o1-auf">Wähle ein <b>Gesamturteil</b>: Auf welchem Niveau würde er Stammspieler sein? Sag dann, <b>wie gut du ihn kennst</b>.</p>
      <div class="v1-gs">${V1_GESAMT.map(([n,t])=>`<label class="v1-g"><input type="radio" name="o1g" value="${n}"><b>${n}</b><small>${o1E(t)}</small></label>`).join('')}</div>
      <div class="v1-zeile"><label>Wie gut kennst du ihn?<select id="o1t"><option value="">bitte wählen</option>${V1_TIEFE.map(([k,t])=>`<option value="${k}">${o1E(t)}</option>`).join('')}</select></label>
        <label class="w">Wo gesehen?<input id="o1w" maxlength="80" placeholder="z. B. Auswärtsspiel in Beispielhausen"></label></div>
      <p class="o1-fehler" hidden></p><p class="note small">Tipp: Das Urteil zählt nur, wenn es vom Modell abweicht, und höchstens so stark, wie du ihn kennst.</p>`,
      `<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('check')} Speichern</button>${ab}</div>`));
    weiter(()=>{ if(!M.querySelector('[name="o1g"]:checked'))return fehler('Bitte ein Gesamturteil von 1 bis 5 wählen.');
      if(!M.querySelector('#o1t').value)return fehler('Wie gut kennst du ihn? Das bestimmt, wie stark dein Urteil zählt.');
      if(M.querySelector('#o1w').value.trim().length<3)return fehler('Wo hast du ihn gesehen? Bei Spielern anderer Vereine ist das Pflicht.');
      o1Fertig(); });
    return;
  }
  if(id==='kand'){
    if(s===0){ M=svModal(o1Fenster(`<p class="o1-auf">Der Bedarf „Innenverteidiger: Stammqualität fehlt“ zeigt passende Spieler. Nimm den auf, der <b>sofort hilft und wechselbereit</b> ist.</p>
        ${O1_SP.map((p,i)=>{ const ein=['Kaderbreite: +1 gegenüber dem Maßstab','Sofortverstärkung: +9 gegenüber dem Maßstab','Entwicklungsspieler: in 24 Monaten 64'][i], tc=['Wechsel offen','Wechsel offen','Wechsel unwahrscheinlich: ist Stammspieler'][i];
          return `<div class="s1-m"><span class="s1-ca s-mittel">${p.ca}</span><div class="s1-mt"><b>${o1E(p.n)}</b><small>${o1E(p.p+' · '+p.c+' · '+p.l+' · '+p.a+' J.')}</small><p>${o1E(ein)}</p><p><b>Fit hoch</b> · ${o1E(tc)}</p></div>
            <div class="s1-ma"><button class="btn sm" type="button" data-o1w="${i}">+ Kandidat</button></div></div>`; }).join('')}<p class="o1-fehler" hidden></p>`,`<div class="btnrow">${ab}</div>`));
      weiter(b=>{ if(b.dataset.o1w!=='1')return fehler(b.dataset.o1w==='0'?'Er wäre nur Kaderbreite. Gesucht ist jemand, der sofort hilft.':'Er ist ein Talent, aber gerade nicht wechselbereit.'); O1.schritt=1; o1Zeichnen(); });
      return; }
    M=svModal(o1Fenster(`<p class="o1-auf">${o1E(O1_SP[1].n)} steht jetzt unter <b>Kandidaten</b>. Du hast ihn angerufen: setze die Stufe auf <b>Kontakt</b> und notiere den nächsten Schritt.</p>
      <div class="s1-fm"><label>Stufe<select id="o1st"><option value="kandidat">Kandidat</option><option value="kontakt">Kontakt</option><option value="gespraech">Gespräch</option><option value="entscheidung">Entscheidung</option></select></label>
        <label>Interesse (seine Aussage)<select id="o1in"><option value="">unbekannt</option><option value="offen">offen</option><option value="signalisiert">Interesse signalisiert</option></select></label>
        <label class="w">Nächster Schritt<input id="o1ns" maxlength="80" placeholder="z. B. Treffen nach dem Spiel am Sonntag"></label></div><p class="o1-fehler" hidden></p>`,
      `<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('check')} Speichern</button>${ab}</div>`));
    weiter(()=>{ if(M.querySelector('#o1st').value!=='kontakt')return fehler('Die Stufe ist jetzt „Kontakt“: du hast mit ihm gesprochen.'); if(M.querySelector('#o1ns').value.trim().length<3)return fehler('Halte kurz fest, was als Nächstes passiert.'); o1Fertig(); });
    return;
  }
  if(id==='training'){
    const L=['Jonas Übung','Paul Probe','Ben Beispiel','Finn Test','Noah Muster','Elias Übung'];
    M=svModal(o1Fenster(`<p class="o1-auf">Training am Dienstag: Markiere, wer <b>da</b> war. Wer gefehlt hat, bekommt einen Grund.</p>
      <div class="o1-tr">${L.map((n,i)=>`<div class="o1-trz"><span>${o1E(n)}</span><div class="k1-seg">${[['da','da'],['fehlt','fehlt'],['verletzt','verletzt']].map(([k,l])=>`<button type="button" data-o1p="${i}" data-v="${k}">${l}</button>`).join('')}</div></div>`).join('')}</div>
      <p class="o1-fehler" hidden></p>`,`<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('check')} Training speichern</button>${ab}</div>`));
    const st={}; M.querySelectorAll('[data-o1p]').forEach(b=>b.onclick=()=>{ st[b.dataset.o1p]=b.dataset.v; M.querySelectorAll(`[data-o1p="${b.dataset.o1p}"]`).forEach(x=>x.classList.toggle('on',x===b)); });
    weiter(()=>{ const v=Object.values(st); if(Object.keys(st).length<L.length)return fehler(`Noch ${L.length-Object.keys(st).length} Spieler ohne Angabe.`); if(!v.includes('da'))return fehler('Mindestens einer war doch da?'); o1Fertig(); });
    return;
  }
  if(id==='abst'){
    if(s===0){ const d=new Date(); d.setDate(d.getDate()+((9-d.getDay())%7||7)); const ds=d.toISOString().slice(0,10);
      M=svModal(o1Fenster(`<p class="o1-auf">Lege eine Abstimmung fürs nächste Training an. Datum und Uhrzeit sind schon ausgefüllt.</p>
        <div class="s1-fm"><label>Titel<input id="o1ti" value="Training" maxlength="40"></label><label>Datum<input id="o1da" type="date" value="${ds}"></label><label>Uhrzeit<input id="o1uz" type="time" value="19:00"></label></div><p class="o1-fehler" hidden></p>`,
        `<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('check')} Abstimmung anlegen</button>${ab}</div>`));
      weiter(()=>{ if(!M.querySelector('#o1da').value)return fehler('Bitte ein Datum wählen.'); O1.schritt=1; o1Zeichnen(); }); return; }
    M=svModal(o1Fenster(`<p class="o1-auf">Jetzt den Link <b>in die Mannschaftsgruppe teilen</b>. Die Spieler sagen mit einem Tipp zu oder ab, ohne Anmeldung.</p>
      <div class="o1-wa"><b>Mannschaftsgruppe</b><p>Training Dienstag 19:00 · Bitte kurz zu- oder absagen 👇<br><u>svbsc.albertklee.de/…</u></p></div>`,
      `<div class="btnrow"><button class="btn" type="button" data-o1w>${SVI('chat')} In die Gruppe teilen</button>${ab}</div>`));
    weiter(()=>o1Fertig()); return;
  }
}

// ---------- Lernen: alles wiederholen ----------
function o1Lernen(){
  const st=o1Stand(), L=o1L(), role=o1Rolle();
  const alle=Object.keys(O1_UEB).filter(k=>role==='trainer'?true:['admin','vorstand','planer'].includes(role)?['eye','kand'].includes(k)||role==='admin':false);
  const M=svModal(`<div class="mhead"><div class="rm-ic" style="width:46px;height:46px">${SVI('help')}</div><div><h2 style="margin:0">Lernen</h2><div class="msub">Erste Schritte und Übungen, jederzeit wiederholbar</div></div></div>
    <h4 class="s1-gruppe">Deine ersten Schritte · ${st.fertig} von ${st.alle}</h4>
    ${st.fertig>0&&st.fertig<st.alle?`<button type="button" class="o1-sum" data-o1="fertige" aria-expanded="false">${SVI('check')}<span>${st.fertig} erledigt</span><small>anzeigen</small></button>`:''}
    <ol class="o1-liste${st.fertig>0&&st.fertig<st.alle?' o1-kurz':''}">${st.S.map(s=>{ let ok=false; try{ ok=!!s.ok(); }catch(e){} return `<li class="${ok?'ok':''}"><span class="o1-hk">${ok?SVI('check'):''}</span><span class="o1-t"><b>${o1E(s.t)}</b><small>${o1E(s.d)}</small></span>
      <button type="button" class="btn sm ghost" data-o1s="${o1E(s.id)}">${ok?'Nochmal':s.uebung?'Üben':'Los'}</button></li>`; }).join('')}</ol>
    ${alle.length?`<h4 class="s1-gruppe">Alle Übungen</h4><div class="o1-uebs">${alle.map(k=>`<button type="button" class="o1-ub" data-o1u="${k}">${SVI(O1_UEB[k].ic)}<b>${o1E(O1_UEB[k].t)}</b><small>${L['s:u:'+k]?'schon geübt':o1E(O1_UEB[k].d)}</small></button>`).join('')}</div>`:''}
    <div class="btnrow"><button class="btn ghost" type="button" data-o1k>Karte auf der Übersicht wieder zeigen</button><button class="btn ghost" type="button" data-o1z>Schließen</button></div>`);
  M.querySelectorAll('[data-o1s]').forEach(b=>b.onclick=()=>{ const s=st.S.find(x=>x.id===b.dataset.o1s); closeOverlay(); setTimeout(()=>s&&s.los(),80); });
  M.querySelectorAll('[data-o1u]').forEach(b=>b.onclick=()=>{ closeOverlay(); setTimeout(()=>o1Uebung(b.dataset.o1u),80); });
  M.querySelector('[data-o1k]').onclick=async()=>{ await o1Setzen({karte_bis:0,fertig:false}); closeOverlay(); goTab('home'); setTimeout(o1Karte,300); };
  M.querySelector('[data-o1z]').onclick=()=>closeOverlay();
}
{ const _acc52=svAccount; svAccount=function(){ const r=_acc52.apply(this,arguments);
  try{ const M=document.getElementById('modal'), sec=M&&M.querySelector('.editsec'); if(sec&&!M.querySelector('.o1-konto')){ const d=document.createElement('div'); d.className='editsec o1-konto';
    d.innerHTML=`<h4>Lernen</h4><p class="note" style="margin:0 0 8px">Erste Schritte und kurze Übungen, die nichts in die echten Daten schreiben.</p><button class="btn sm" type="button">${SVI('help')} Erste Schritte und Übungen</button>`;
    sec.before(d); d.querySelector('button').onclick=()=>{ closeOverlay(); setTimeout(o1Lernen,80); }; } }catch(e){}
  return r; }; }

// ---------- Tipps zu ungenutzten Funktionen ----------
const O1_TIPP={
  kplan:['Kaderplanung','In der Planung siehst du die Plan-Elf der nächsten Saison und was fehlt. Fehlt etwas, entsteht automatisch ein Bedarf.',()=>goTab('kplan')],
  sbedarf:['Bedarfe','Unter Scouting, Bedarfe stehen alle Lücken aus der Planung, jeweils mit passenden Spielern und einer Empfehlung.',()=>goTab('sbedarf')],
  skand:['Kandidaten','Kandidaten laufen von Kontakt über Gespräch bis zur Entscheidung. So geht keiner verloren.',()=>goTab('skand')],
  entdecken:['Entdecken','Das Radar zeigt Spieler, die gerade auffallen: höhere Liga, größere Rolle, starker Output.',()=>{ try{ S1.ent='radar'; }catch(e){} goTab('entdecken'); }],
  eye:['Eye-Test','Du kennst einen Spieler gut? Ein Eye-Test dauert eine Minute und macht seine Stärke genauer.',()=>o1Uebung('eye')],
  pruefen:['Bewertung prüfen','Passt eine Stärke nicht? Im Spielerprofil unter „Bewertung prüfen“ sagst du es der Sportlichen Leitung.',()=>goTab('kueber')],
  topelf:['Top-Elf','Die Top-Elf zeigt die stärkste Elf heute und die Plan-Elf der nächsten Saison, zum Umstellen per Tipp.',()=>goTab('topelf')],
  mannschaft:['Mannschaft','Die Übersicht zeigt nächstes Spiel, nächstes Training, wer fehlt und was offen ist.',()=>sv4Go('training:uebersicht')],
  verf:['Verfügbarkeit','Verletzungen und Abwesenheiten stehen in einer Zeitleiste. So planst du das Wochenende entspannt.',()=>sv4Go('training:verf')],
  training:['Training erfassen','Training in 30 Sekunden erfassen: daraus entstehen Beteiligung und Form der Spieler.',()=>o1Uebung('training')],
  abst:['Abstimmungen','Abstimmungen fürs Training: Link in die Gruppe, die Spieler sagen mit einem Tipp zu oder ab.',()=>sv4Go('kabine:abst')],
  profil:['Spielerprofil','Tippe auf einen Namen: im Profil stehen Stärke, Verlauf und alles zum Spieler.',()=>goTab('kueber')]
};
function o1TippWahl(){
  const me=N2.me; if(!me||me.nutzung_aus)return null; const L=me.lernen||{};
  if((me.tage||0)<3)return null;                                   // erst nach ein paar Tagen
  if(L.tipp_naechst&&Date.now()<L.tipp_naechst)return null;
  if(!L.fertig&&!(L.karte_bis&&Date.now()<L.karte_bis))return null;  // solange die Erste-Schritte-Karte offen ist, reicht die
  const role=o1Rolle(), schon=new Set((L.tipps||'').split(',').filter(Boolean));
  return n2Relevant(role).filter(f=>O1_TIPP[f.id]&&!schon.has(f.id)&&!n2Genutzt(f.k)).filter(f=>{ try{ const t=f.k.find(k=>k.startsWith('v:')); return !t||svTabAllowed(t.slice(2).split(':')[0]); }catch(e){ return true; } })[0]||null;
}
function o1TippZeigen(f){
  if(!f||(I1&&I1.offen)||!i1Frei())return; const [t,d,go]=O1_TIPP[f.id];
  let el=O1.tippEl; if(!el){ el=document.createElement('div'); el.id='o1tipp'; el.className='i1-blatt o1-tipp'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','false'); document.body.appendChild(el); O1.tippEl=el; }
  el.dataset.art='tipp'; el.setAttribute('aria-label','Tipp: '+t);
  el.innerHTML=`<div class="i1-griff" aria-hidden="true"></div><button class="i1-x" type="button" data-o1t="weg" aria-label="Schließen">×</button>
    <div class="i1-kopf"><div class="i1-ic">💡</div><div><b>Schon gewusst? ${o1E(t)}</b><small>${o1E(d)}</small></div></div>
    <div class="i1-knoepfe"><button class="btn" type="button" data-o1t="los">Zeig mir das</button><button class="btn ghost" type="button" data-o1t="weg">Später</button></div>`;
  const zu=async(art)=>{ el.classList.remove('auf'); el.style.transform=''; const L=o1L(); const weg=art==='weg'?(L.tipp_weg||0)+1:0;
    const tipps=[...new Set((L.tipps||'').split(',').filter(Boolean).concat(art==='los'?[f.id]:[]))].join(',');
    n2Ev('t:tipp:'+f.id+':'+art); await o1Setzen({tipp_weg:weg,tipps,tipp_naechst:Date.now()+(weg>=3?21:3)*864e5}); };
  el.querySelectorAll('[data-o1t]').forEach(b=>b.onclick=()=>{ const a=b.dataset.o1t; zu(a); if(a==='los')setTimeout(go,150); });
  try{ i1Wischen(el); }catch(e){}
  n2Ev('t:tipp:'+f.id+':zeigen'); requestAnimationFrame(()=>el.classList.add('auf'));
  o1Setzen({tipp_naechst:Date.now()+3*864e5});
}
// Wegwischen des Tipps zählt wie „Später“
if(typeof i1Spaeter==='function'){ const _sp52=i1Spaeter; i1Spaeter=function(art){ if(art==='tipp'){ const b=O1.tippEl&&O1.tippEl.querySelector('[data-o1t="weg"]'); if(b){ b.click(); return; } } return _sp52.apply(this,arguments); }; }

// ---------- Start ----------
setTimeout(function o1Warte(){
  try{ if(!(document.getElementById('gate').classList.contains('done')&&typeof _remoteDone!=='undefined'&&_remoteDone)){ setTimeout(o1Warte,2000); return; } }catch(e){ setTimeout(o1Warte,2000); return; }
  n2Meine().then(async()=>{ await o1Pruefen(); try{ if(svCurTab()==='home')o1Karte(); }catch(e){}
    setTimeout(()=>{ const f=o1TippWahl(); if(f)o1TippZeigen(f); },45000); });
},2500);
{ const _gt52=goTab; goTab=function(tab){ const r=_gt52.apply(this,arguments); try{ if(svCurTab()==='home')setTimeout(o1Karte,50); if(N2.me)o1Pruefen(); }catch(e){} return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm51css'; s.textContent="/* Beta 0.54 · Nutzung (Admin), Erste Schritte, Übungen, Tipps */\n.n2{display:flex;flex-direction:column;gap:12px;}\n.n2-kopf{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;}\n.n2-kopf h2{margin:0;font-family:var(--disp);font-size:22px;color:var(--ink);}\n.n2-kopf p{margin:2px 0 0;color:var(--ink3);font-size:13px;}\n.n2-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;}\n.n2-kpi{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--surface);}\n.n2-kpi b{font-family:var(--disp);font-size:24px;font-weight:800;color:var(--ink);font-variant-numeric:tabular-nums;}\n.n2-kpi span{font-size:12.5px;font-weight:700;color:var(--ink2);}\n.n2-kpi small{font-size:11.5px;color:var(--ink3);}\n.n2-kpi.warn b{color:var(--v1-mittel);}\n.n2-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;align-items:start;}\n.n2-grid>.card{margin:0;}\n.n2-tr{display:grid;grid-template-columns:minmax(90px,30%) 1fr auto;gap:4px 10px;align-items:center;font-size:13px;color:var(--ink2);padding:4px 0;}\n.n2-tr>i{display:block;height:8px;border-radius:5px;background:var(--surface2);overflow:hidden;}\n.n2-tr>i>i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--brand2),#8b7cf6);}\n.n2-tr b{color:var(--ink);font-variant-numeric:tabular-nums;}\n.n2-tr small{grid-column:2/4;color:var(--ink3);font-size:11.5px;}\n.n2-leute{display:flex;flex-direction:column;gap:6px;}\n.n2-p{border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden;}\n.n2-p.offen{border-color:var(--brand2);}\n.n2-pz{width:100%;display:grid;grid-template-columns:minmax(0,1.6fr) auto repeat(4,minmax(64px,auto));gap:8px 12px;align-items:center;padding:10px 12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer;}\n.n2-pn{min-width:0;display:flex;flex-direction:column;}\n.n2-pn b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.n2-pn small,.n2-pw small{font-size:11.5px;color:var(--ink3);}\n.n2-pw{display:flex;flex-direction:column;align-items:flex-end;}\n.n2-pw b{font-variant-numeric:tabular-nums;font-size:13.5px;}\n.n2-ic{display:flex;gap:4px;} .n2-ic i{font-style:normal;opacity:.25;filter:grayscale(1);} .n2-ic i.an{opacity:1;filter:none;}\n.n2-typ{font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 9px;white-space:nowrap;background:var(--surface2);color:var(--ink2);}\n.n2-typ.t-power{background:color-mix(in srgb,var(--v1-hoch) 18%,transparent);color:var(--v1-hoch);}\n.n2-typ.t-regel{background:color-mix(in srgb,var(--brand2) 16%,transparent);color:var(--brand2);}\n.n2-typ.t-inaktiv,.n2-typ.t-nie{background:color-mix(in srgb,var(--v1-ab) 14%,transparent);color:var(--v1-ab);}\n.n2-typ.t-neu{background:color-mix(in srgb,var(--v1-mittel) 16%,transparent);color:var(--v1-mittel);}\n@media (max-width:700px){.n2-pz{grid-template-columns:minmax(0,1fr) auto auto;}.n2-pz>.n2-pw:nth-of-type(n+3),.n2-pz>.n2-ic{display:none;}}\n.n2-detail{padding:4px 12px 12px;border-top:1px solid var(--line);}\n.n2-detail h5{margin:10px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3);}\n.n2-spark{display:flex;align-items:flex-end;gap:2px;height:46px;margin:10px 0 4px;}\n.n2-spark i{flex:1 1 0;min-width:2px;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#8b7cf6,var(--brand2));opacity:.85;}\n.n2-heatl{display:flex;flex-wrap:wrap;gap:6px;}\n.n2-hs{display:inline-flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:999px;background:var(--surface2);color:var(--ink2);font:inherit;font-size:12.5px;padding:5px 10px;cursor:pointer;}\n.n2-hs b{color:var(--ink);}\n.n2-heat{position:absolute;left:0;top:0;width:100%;z-index:8500;pointer-events:auto;}\n.n2-heat i{position:absolute;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,80,40,.95) 0%,rgba(255,170,0,.55) 45%,rgba(255,170,0,0) 72%);pointer-events:none;}\n.n2-heat-x{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:8600;border:0;border-radius:999px;padding:8px 14px;background:#111827;color:#fff;font:inherit;font-size:13px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;}\n\n/* Erste Schritte */\n.o1-karte{position:relative;overflow:hidden;background:linear-gradient(135deg,color-mix(in srgb,var(--brand2) 14%,var(--surface)) 0%,var(--surface) 55%,color-mix(in srgb,#8b7cf6 12%,var(--surface)) 100%);}\n.o1-kopf{display:flex;gap:14px;align-items:center;padding-right:28px;}\n.o1-kopf h3{margin:0;font-family:var(--disp);font-size:18px;color:var(--ink);}\n.o1-kopf p{margin:2px 0 0;font-size:13px;color:var(--ink2);line-height:1.4;}\n.o1-ring{flex:0 0 58px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;\n  background:conic-gradient(var(--brand2) calc(var(--p)*1%),var(--surface2) 0);position:relative;}\n.o1-ring::before{content:\"\";position:absolute;inset:6px;border-radius:50%;background:var(--surface);}\n.o1-ring b{position:relative;font-size:13px;font-weight:800;color:var(--ink);font-variant-numeric:tabular-nums;}\n.o1-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:var(--ink3);font-size:20px;cursor:pointer;}\n.o1-liste{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;}\n.o1-liste li{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--surface2) 70%,transparent);}\n.o1-liste li.ok{opacity:.65;}\n.o1-liste li.ok b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ink3) 60%,transparent);}\n.o1-hk{flex:0 0 24px;width:24px;height:24px;border-radius:50%;border:2px solid var(--line2);display:grid;place-items:center;color:#fff;}\n.o1-liste li.ok .o1-hk{background:var(--v1-hoch);border-color:var(--v1-hoch);}\n.o1-hk svg{width:14px;height:14px;}\n.o1-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;}\n.o1-t b{font-size:13.5px;color:var(--ink);} .o1-t small{font-size:12px;color:var(--ink3);line-height:1.35;}\n/* Übungen */\n.o1-ueb{display:flex;flex-direction:column;gap:10px;}\n.o1-uk{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}\n.o1-uk b{font-size:16px;color:var(--ink);} .o1-uk small{color:var(--ink3);font-size:12px;}\n.o1-badge{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;border-radius:999px;padding:3px 9px;background:color-mix(in srgb,var(--v1-mittel) 18%,transparent);color:var(--v1-mittel);}\n.o1-auf{margin:0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--brand2) 10%,transparent);color:var(--ink);font-size:14px;line-height:1.45;}\n.o1-profil{display:flex;gap:14px;align-items:center;padding:12px;border:1px solid var(--line);border-radius:16px;}\n.o1-profil small{display:block;color:var(--ink3);font-size:12px;margin:2px 0 6px;}\n.o1-fehler{margin:0;color:var(--v1-ab);font-size:13px;font-weight:700;}\n.o1-tr{display:flex;flex-direction:column;gap:6px;}\n.o1-trz{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13.5px;color:var(--ink);}\n.o1-wa{padding:10px 12px;border-radius:14px;background:color-mix(in srgb,#25d366 12%,var(--surface));border:1px solid color-mix(in srgb,#25d366 35%,transparent);font-size:13.5px;color:var(--ink);}\n.o1-wa p{margin:4px 0 0;color:var(--ink2);}\n.o1-geschafft{text-align:center;position:relative;padding:14px 0 4px;}\n.o1-geschafft h2{margin:4px 0;font-family:var(--disp);}\n.o1-geschafft p{color:var(--ink2);font-size:14px;line-height:1.5;}\n.o1-konfetti{position:relative;height:36px;}\n.o1-konfetti i{position:absolute;left:50%;top:18px;width:8px;height:12px;border-radius:2px;background:var(--brand2);animation:o1k 1.1s ease-out forwards;}\n.o1-konfetti i:nth-child(3n){background:#f59e0b;} .o1-konfetti i:nth-child(3n+1){background:#8b7cf6;}\n.o1-konfetti i:nth-child(1){--x:-120px;--r:220deg}.o1-konfetti i:nth-child(2){--x:-90px;--r:-160deg}.o1-konfetti i:nth-child(3){--x:-60px;--r:300deg}.o1-konfetti i:nth-child(4){--x:-30px;--r:-90deg}\n.o1-konfetti i:nth-child(5){--x:0;--r:180deg}.o1-konfetti i:nth-child(6){--x:30px;--r:-240deg}.o1-konfetti i:nth-child(7){--x:60px;--r:120deg}.o1-konfetti i:nth-child(8){--x:90px;--r:-300deg}\n.o1-konfetti i:nth-child(9){--x:120px;--r:200deg}.o1-konfetti i:nth-child(10){--x:-140px;--r:-200deg}.o1-konfetti i:nth-child(11){--x:140px;--r:260deg}.o1-konfetti i:nth-child(12){--x:-40px;--r:-320deg}\n.o1-konfetti i:nth-child(13){--x:40px;--r:160deg}.o1-konfetti i:nth-child(14){--x:0;--r:-120deg}\n@keyframes o1k{0%{transform:translate(-50%,0) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--x)),-30px) rotate(var(--r));opacity:0}}\n@media (prefers-reduced-motion:reduce){.o1-konfetti i{animation:none;opacity:0}}\n.o1-uebs{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;}\n.o1-ub{display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;}\n.o1-ub svg{width:20px;height:20px;color:var(--brand2);} .o1-ub small{color:var(--ink3);font-size:12px;line-height:1.35;}\n.o1-tipp .i1-ic{font-size:22px;}\n.o1-geschafft h2{text-align:center;}\n.o1-ueb .btnrow{justify-content:flex-end;}\n.n2-kopf p{margin:0;color:var(--ink3);font-size:13px;}\n.n2-zeile{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;}\n.n2-ds{font-size:12.5px;}\n.n2-dsx h4{margin:14px 0 4px;font-size:14px;color:var(--ink);}\n.n2-dsx p{margin:0;font-size:13.5px;line-height:1.5;color:var(--ink2);}\n\n.n2-spark[hidden]{display:none}\n.n2-typ.t-nie{background:var(--surface);color:var(--ink3)}\n@media(max-width:700px){\n .n2-pz{grid-template-columns:minmax(0,1fr) auto;min-height:60px}\n .n2-pz>.n2-pw.n2-duration{display:flex;grid-column:2;grid-row:1;align-items:flex-end}\n .n2-pz .n2-typ{grid-column:1/-1;justify-self:start}\n .n2-pn{overflow-wrap:anywhere}\n .n2-grid{grid-template-columns:minmax(0,1fr)}\n .n2-spark{gap:1px}\n .n2-spark i{min-width:0}\n .n2 .k1-seg button{min-height:44px}\n}\n\n.n2-monatsblick{background:#1b2221;color:#f0f6f3;padding:clamp(16px,3vw,26px);border:1px solid #35443f;border-radius:20px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.n2-monatsblick h3{margin:8px 0;color:inherit;font-size:18px}\n.n2-monatsblick small,.n2-monatsblick p{color:#c0d0ca;font-size:14px;line-height:1.55}\n.n2-monatsblick progress{width:100%;height:10px;display:block;accent-color:#b8e4ba;margin-block:8px}\n.n2-monatsblick summary{min-height:44px;padding-block:12px;cursor:pointer}\n.n2-quote,.n2-reichweite{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}\n.n2-quote b{font:800 clamp(30px,6vw,48px)/1.1 Heim,system-ui;color:#bdedc6}\n.n2-monatswerte{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:16px;margin-block:18px;font-size:14px}\n.n2-monatswerte b{display:block;font-size:20px}\n.n2-reichweite{border-top:1px solid #374741;padding:14px 0}\n.n2-monatsblick .n2-deutung{padding:12px 14px;background:#26312e;border-radius:12px;margin:12px 0 0;color:#e3f1e8}\n\n.n2-schalter .n2-details summary,.n2-schalter .n2-zeile label,.n2-schalter .n2-ds{min-height:44px;box-sizing:border-box;cursor:pointer;padding-block:10px;overflow-wrap:anywhere}\n.n2-schalter .n2-details summary{color:inherit;font-weight:600}\n.n2-orga{border-top:1px solid var(--linie);margin-top:12px;padding-top:8px}\n.n2-orga .jutog{font-size:15px;font-weight:650;color:var(--ink);display:flex;align-items:center;gap:12px;min-height:44px;white-space:normal;overflow-wrap:anywhere;cursor:pointer}\n.n2-orga input{width:18px;height:18px;flex:none;accent-color:#bce3c3}\n.n2-orga .note{font-size:14px;color:var(--ink2);margin:4px 0;line-height:1.45}\n.n2-orga [role=status]:empty{display:none}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Sportzentrale Beta 0.55 · Wohlfühl-Design
   - Lebendiger Hintergrund in den Vereinsfarben (Blau, Hellblau, Orange), weiche Formen, geschwungene Linien
   - Stimmung nach Tageszeit (morgens wärmer, abends ruhiger), pausiert im Hintergrund, aus bei „Bewegung reduzieren“
   - Wappen in der Kopfleiste ohne weiße Kachel, Mehr-Menü kompakter, Mannschaft-Knöpfe in einer Zeile
   ===================================================================== */
function w5Tageszeit(){ const h=new Date().getHours(); return h<10?'morgen':h<17?'tag':h<21?'abend':'nacht'; }
function w5Welt(){
  return;   // 0.74: kein bewegter Hintergrund mehr, eine ruhige Fläche (svm41.css)
  try{
    document.documentElement.dataset.tz=w5Tageszeit();
    if(document.getElementById('svWelt'))return;
    const w=document.createElement('div'); w.id='svWelt'; w.setAttribute('aria-hidden','true');
    // Geschwungene Linien oben, darunter ein Mittelkreis wie auf dem Platz (ganz leise)
    w.innerHTML=`<i class="w5b w5b1"></i><i class="w5b w5b2"></i><i class="w5b w5b3"></i><i class="w5b w5b4"></i>
      <svg class="w5welle" viewBox="0 0 1200 320" preserveAspectRatio="none">
        <defs><linearGradient id="w5g1" x1="0" x2="1"><stop offset="0" stop-color="#2f6bff"/><stop offset=".55" stop-color="#18b1fc"/><stop offset="1" stop-color="#f7711c"/></linearGradient>
          <linearGradient id="w5g2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f6bff" stop-opacity=".16"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></linearGradient></defs>
        <path class="w5f" d="M0 0H1200V170C1040 240 900 120 720 150S420 270 240 220 60 150 0 180Z" fill="url(#w5g2)"/>
        <path class="w5l" d="M0 196C120 160 220 250 380 238S640 140 820 168 1060 250 1200 186" fill="none" stroke="url(#w5g1)" stroke-width="2"/>
        <path class="w5l w5l2" d="M0 226C160 196 260 276 420 262S700 176 880 206 1080 268 1200 220" fill="none" stroke="url(#w5g1)" stroke-width="1.2"/>
      </svg>
      <svg class="w5kreis" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="100" cy="100" r="3" fill="currentColor"/></svg>`;
    document.body.prepend(w);
  }catch(e){ console.warn('Hintergrund',e); }
}
w5Welt();
setInterval(()=>{ try{ document.documentElement.dataset.tz=w5Tageszeit(); }catch(e){} },10*60*1000);

/* Mehr-Menü: kleine Gruß-Zeile oben, damit es sich nicht wie ein Formular anfühlt */
function w5Sheet(){
  return;   // 0.74: kein Gruß im Mehr-Menü
  try{
    const s=document.getElementById('moreSheet'); if(!s||s.querySelector('.w5-gruss'))return;
    const g=document.createElement('div'); g.className='w5-gruss';
    const grab=s.querySelector('.grab'); if(grab)grab.after(g); else s.prepend(g);
    w5GrussText();
  }catch(e){}
}
function w5GrussText(){
  const g=document.querySelector('#moreSheet .w5-gruss'); if(!g)return;
  const grab=document.querySelector('#moreSheet .grab'); if(grab&&grab.nextElementSibling!==g)grab.after(g);   // Gruß immer ganz oben
  const n=(typeof SVU!=='undefined'&&typeof svFirst==='function')?svFirst(SVU.name):'';
  const t=w5Tageszeit(), hallo={morgen:'Guten Morgen',tag:'Hallo',abend:'Guten Abend',nacht:'Noch wach'}[t];
  g.innerHTML=`<b>${svEsc(hallo+(n?', '+n:''))}</b><span>Wohin möchtest du?</span>`;
}
w5Sheet();
if(typeof svSheet==='function'){ const _ss53=svSheet; svSheet=function(open){ if(open)w5GrussText(); return _ss53.apply(this,arguments); }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm53css'; s.textContent="/* =====================================================================\n   Sportzentrale Beta 0.55 · Wohlfühl-Design\n   Dunkle Regeln stehen unter html:not([data-theme=\"hell\"]), helle unter html[data-theme=\"hell\"] body,\n   damit die automatische Übersetzung (hellcss.py) sie nicht anfasst und svhell.css sie nicht überschreibt.\n   ===================================================================== */\n\n/* ---------- Lebendiger Hintergrund ---------- */\nbody::before,body::after{display:none!important;}            /* alte Aurora (sv43) wird ersetzt */\nhtml body:not(#_),html[data-theme=\"hell\"] body:not(#_){background:var(--bg)!important;isolation:isolate;}   /* eigene Ebene: der Hintergrund liegt über der Grundfarbe, unter allem Inhalt */\n#svWelt{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;contain:strict;}\nbody.gated #svWelt{opacity:.55;}\nhtml:not([data-theme=\"hell\"]) #svWelt{background:linear-gradient(180deg,#081022 0%,#05070c 55%,#04060a 100%);}\n.w5b{position:absolute;display:block;border-radius:50%;will-change:transform;}\n.w5b1{width:110vmax;height:80vmax;left:-45vmax;top:-42vmax;background:radial-gradient(closest-side,rgba(47,107,255,.42),rgba(47,107,255,.12) 55%,transparent);animation:w5a 38s ease-in-out infinite alternate;}\n.w5b2{width:80vmax;height:70vmax;right:-38vmax;top:18vh;background:radial-gradient(closest-side,rgba(24,177,252,.18),rgba(24,177,252,.05) 60%,transparent);animation:w5b 46s ease-in-out infinite alternate;}\n.w5b3{width:90vmax;height:70vmax;left:-30vmax;bottom:-40vmax;background:radial-gradient(closest-side,rgba(247,113,28,.22),rgba(247,113,28,.05) 60%,transparent);animation:w5c 52s ease-in-out infinite alternate;}\n.w5b4{width:60vmax;height:55vmax;right:-20vmax;top:-28vmax;background:radial-gradient(closest-side,rgba(139,124,246,.20),transparent 70%);animation:w5b 34s ease-in-out infinite alternate-reverse;}\n@keyframes w5a{0%{transform:translate3d(0,0,0) rotate(0) scale(1);}50%{transform:translate3d(6vw,4vh,0) rotate(12deg) scale(1.08);}100%{transform:translate3d(-3vw,8vh,0) rotate(-6deg) scale(1.02);}}\n@keyframes w5b{0%{transform:translate3d(0,0,0) scale(1);}100%{transform:translate3d(-8vw,10vh,0) scale(1.15);}}\n@keyframes w5c{0%{transform:translate3d(0,0,0) rotate(0);}100%{transform:translate3d(10vw,-8vh,0) rotate(18deg);}}\n.w5welle{position:absolute;left:-5%;top:0;width:110%;height:300px;opacity:.9;animation:w5w 30s ease-in-out infinite alternate;}\n.w5welle .w5l{opacity:.32;}\n.w5welle .w5l2{opacity:.16;}\n@keyframes w5w{0%{transform:translate3d(-2%,0,0);}100%{transform:translate3d(2%,10px,0);}}\n.w5kreis{position:absolute;width:62vmin;height:62vmin;right:-22vmin;bottom:8vh;color:rgba(156,195,255,.07);animation:w5k 120s linear infinite;}\n@keyframes w5k{to{transform:rotate(360deg);}}\n/* Stimmung nach Tageszeit */\nhtml[data-tz=\"morgen\"] .w5b3{background:radial-gradient(closest-side,rgba(247,140,40,.24),rgba(247,113,28,.07) 60%,transparent);}\nhtml[data-tz=\"abend\"] .w5b4,html[data-tz=\"nacht\"] .w5b4{background:radial-gradient(closest-side,rgba(139,124,246,.28),transparent 70%);}\nhtml[data-tz=\"nacht\"] .w5b1{background:radial-gradient(closest-side,rgba(47,90,220,.26),rgba(47,107,255,.07) 55%,transparent);}\n/* Hell: Papier mit Punktraster bleibt, darüber pastellige Vereinsfarben */\nhtml[data-theme=\"hell\"] body #svWelt{background:radial-gradient(circle at 1px 1px,rgba(40,48,72,.11) 1.1px,transparent 1.5px) 0 0/22px 22px;}\nhtml[data-theme=\"hell\"] body .w5b1{background:radial-gradient(closest-side,rgba(47,107,255,.17),rgba(47,107,255,.05) 55%,transparent);}\nhtml[data-theme=\"hell\"] body .w5b2{background:radial-gradient(closest-side,rgba(24,177,252,.14),transparent 70%);}\nhtml[data-theme=\"hell\"] body .w5b3{background:radial-gradient(closest-side,rgba(247,113,28,.16),rgba(247,113,28,.05) 60%,transparent);}\nhtml[data-theme=\"hell\"] body .w5b4{background:radial-gradient(closest-side,rgba(139,124,246,.10),transparent 70%);}\nhtml[data-theme=\"hell\"] body .w5welle .w5l{opacity:.38;}\nhtml[data-theme=\"hell\"] body .w5welle .w5f{opacity:.7;}\nhtml[data-theme=\"hell\"] body .w5kreis{color:rgba(37,82,208,.045);}\n/* Ruhe: im Hintergrund pausieren, bei „Bewegung reduzieren“ ganz still */\nbody.vh #svWelt *{animation-play-state:paused!important;}\n@media (prefers-reduced-motion:reduce){ #svWelt *{animation:none!important;} }\n@media print{ #svWelt{display:none!important;} }\n\n/* Glas: Karten lassen die Farben etwas durchscheinen */\nhtml:not([data-theme=\"hell\"]) .card{background:linear-gradient(165deg,rgba(22,30,48,.74),rgba(12,16,26,.80))!important;}\nhtml[data-theme=\"hell\"] body .card{background:linear-gradient(165deg,rgba(255,254,250,.86),rgba(250,246,238,.82))!important;}\n.card{backdrop-filter:blur(12px) saturate(1.2);-webkit-backdrop-filter:blur(12px) saturate(1.2);}\n\n/* ---------- Begrüßung: Name in Vereinsfarben, geschwungene Linie darunter ---------- */\nhtml:not([data-theme=\"hell\"]) .hello h2 span{background:linear-gradient(90deg,#9cc3ff 0%,#5b9bff 45%,#ffb27a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;}\nhtml[data-theme=\"hell\"] body .hello h2 span{background:linear-gradient(90deg,#2552d0 0%,#2f6bff 50%,#d9661a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;}\n.hello h2::after{content:\"\";display:block;width:132px;height:12px;margin-top:6px;\n  background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 132 12'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1'%3E%3Cstop offset='0' stop-color='%232f6bff'/%3E%3Cstop offset='.6' stop-color='%2318b1fc'/%3E%3Cstop offset='1' stop-color='%23f7711c'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M2 8C20 2 34 11 52 7S88 1 106 6 124 9 130 5' fill='none' stroke='url(%23g)' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E\") no-repeat left center/contain;}\n\n/* ---------- Wappen oben links: frei, ohne weiße Kachel ---------- */\n.tb-crest{width:auto!important;object-fit:contain;background:none!important;padding:0!important;border-radius:0!important;box-shadow:none!important;}\n@media (max-width:760px){\n  .tb-crest{height:28px!important;max-width:52px;filter:drop-shadow(0 4px 10px rgba(47,107,255,.35));}\n  html[data-theme=\"hell\"] body .tb-crest{filter:drop-shadow(0 3px 8px rgba(40,48,72,.18));background:none!important;}\n}\n\n/* ---------- Untere Leiste: weicher, runder, aktive Seite als leuchtende Blase ---------- */\n@media (max-width:760px){\n  .tabbar{border-radius:28px!important;padding:6px 6px!important;}\n  html:not([data-theme=\"hell\"]) .tabbar{background:linear-gradient(180deg,rgba(22,30,50,.78),rgba(12,16,28,.86))!important;border:1px solid rgba(140,175,255,.20)!important;}\n  .tabbar .ti,.tabbar .tmore{border-radius:22px!important;position:relative;}\n  html:not([data-theme=\"hell\"]) .tabbar .ti.active{background:radial-gradient(120% 140% at 50% 0%,rgba(47,107,255,.55),rgba(47,107,255,.16) 60%,rgba(24,177,252,.10))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 8px 20px -10px rgba(47,107,255,.8)!important;}\n  html[data-theme=\"hell\"] body .tabbar{border-radius:28px!important;background:rgba(255,253,249,.86)!important;}\n  html[data-theme=\"hell\"] body .tabbar .ti.active{background:radial-gradient(120% 140% at 50% 0%,rgba(47,107,255,.20),rgba(47,107,255,.06) 65%)!important;color:var(--brand)!important;box-shadow:inset 0 0 0 1px rgba(37,82,208,.16)!important;}\n  .tabbar .ti.active::after{content:\"\";position:absolute;left:50%;bottom:3px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#f7711c;box-shadow:0 0 8px rgba(247,113,28,.8);}\n  .tabbar .ti,.tabbar .tmore{white-space:nowrap;overflow:hidden;font-size:11px!important;letter-spacing:-.01em!important;}\n}\n\n/* ---------- Mehr-Menü: kompakter, Gruß oben, Gruppen mit Farbpunkt ---------- */\n.sheet{border-radius:30px 30px 0 0!important;max-height:86vh;overflow-y:auto;overscroll-behavior:contain;}\n.w5-gruss{display:flex;flex-direction:column;gap:1px;margin:0 4px 12px;}\n.w5-gruss b{font-size:18px;font-weight:800;letter-spacing:-.02em;}\n.w5-gruss span{font-size:12.5px;color:var(--ink3);}\n.sheet h4{display:flex;align-items:center;gap:7px;margin:14px 4px 8px!important;}\n.sheet h4::before{content:\"\";width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,#2f6bff,#18b1fc);flex:none;}\n.sheet h4:nth-of-type(2)::before{background:linear-gradient(135deg,#f7711c,#ffb27a);}\n.sheet h4:nth-of-type(3)::before{background:linear-gradient(135deg,#18b1fc,#22c55e);}\n.sheet h4:nth-of-type(4)::before{background:linear-gradient(135deg,#8b7cf6,#2f6bff);}\n.sgrid button{border-radius:18px!important;padding:12px 4px 10px!important;gap:6px!important;}\n.sgrid button svg{width:21px;height:21px;}\n\n/* ---------- Seiten mit Reitern: Überschrift nicht doppelt (der Reiter oben sagt es schon) ---------- */\n@media (max-width:760px){\n  .k1-kopf h2{display:none;}\n  .k1-kopf p{margin-top:0;}\n}\n\n/* ---------- Mannschaft: Aktionen in einer Zeile zum Wischen statt drei Reihen Knöpfe ---------- */\n@media (max-width:760px){\n  #panel-training .trtop{min-width:0;max-width:100%;}\n  #panel-training .trtop .tract{flex-wrap:nowrap!important;min-width:0;align-self:stretch!important;box-sizing:border-box;width:100%!important;max-width:100%;overflow-x:auto;gap:8px;margin:0!important;padding:3px 0 8px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;}\n  #panel-training .trtop .tract::-webkit-scrollbar{display:none;}\n  #panel-training .trtop .tract .btn{flex:0 0 auto!important;width:auto!important;min-height:44px;padding:8px 14px!important;border-radius:999px!important;font-size:13.5px!important;white-space:nowrap;}\n}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Sportzentrale Beta 0.56 · Helfer-Einsatzplan und Rundnachricht
   - Schichtplan einer Checkliste „für den Helferpool freigeben“: Helfer tragen sich über ihren persönlichen Link
     (svbsc.albertklee.de/#einsatz=<code>) selbst ein, ohne App-Zugang
   - „Helfer anfragen“: passende Leute aus dem Helferpool, WhatsApp mit fertigem Text und persönlichem Link,
     am Vortag „Erinnern“. Verschickt wird vom eigenen Handy, die App merkt sich, wer gefragt und erinnert ist.
   - Rundnachricht (Admin und Vorstand): an alle oder an Rollen, als Meldung in der App und Mitteilung aufs Handy
   ===================================================================== */
const E5={d:null,nur:'passend',links:null};
const E5_LINK='https://svbsc.albertklee.de/#einsatz=';
const E5_ROLLEN=[['vorstand','Vorstand'],['planer','Planer'],['trainer','Trainer'],['jugend','Jugend'],['admin','Admin'],['viewer','Gäste']];
function e5Url(tok){ return E5_LINK+tok; }
function e5Datum(d){ try{ return new Date(d+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}); }catch(e){ return d; } }
function e5Kurz(ts){ try{ return new Date(ts).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}); }catch(e){ return ''; } }
function e5Ich(){ return (typeof SVU!=='undefined'&&SVU.name)||''; }
function e5Tage(d){ const h=new Date(); h.setHours(12,0,0,0); return Math.round((new Date(d+'T12:00:00')-h)/864e5); }

/* ---------- Schichtplan in der Checkliste: Freigabe und „Helfer anfragen“ ---------- */
{ const _sh54=ogSchichtHtml; ogSchichtHtml=function(L){ const h=_sh54.apply(this,arguments);
  try{ if(!h||!(OG.ue&&OG.ue.darf)||!(L.schichten||[]).length)return h;
    const box=`<div class="e5-box${L.helfer_offen?' an':''}"><label class="e5-sw"><input type="checkbox" id="e5Frei"${L.helfer_offen?' checked':''}><span><b>Für den Helferpool freigeben</b>
        <small>${L.helfer_offen?'Helfer aus dem Pool tragen sich über ihren persönlichen Link selbst ein.':'Dann tragen sich Helfer aus dem Pool über ihren persönlichen Link selbst ein, ganz ohne App.'}</small></span></label>
      <button type="button" class="btn sm" id="e5Anfragen">🙌 Helfer anfragen</button></div>`;
    return h.includes('<a class="og-papier"')?h.replace('<a class="og-papier"',box+'<a class="og-papier"'):h.replace(/<\/div>\s*$/,box+'</div>');
  }catch(e){ return h; } }; }
{ const _sw54=ogSchichtWire; ogSchichtWire=function(P){ const r=_sw54.apply(this,arguments);
  try{ const S=(OG.L&&OG.L.schichten)||[];
    P.querySelectorAll('.og-schicht .og-sr').forEach((row,i)=>{ const H=(S[i]&&S[i].h)||[]; row.querySelectorAll('.og-shn').forEach((sp,j)=>{ if(H[j]&&H[j].hp){ sp.classList.add('e5-pool'); sp.title='Aus dem Helferpool, selbst eingetragen'; } }); });
    const f=P.querySelector('#e5Frei'); if(f)f.onchange=async()=>{ try{ const R=await ogRpc('einsatz_freigeben',{p_liste:OG.L.id,p_an:f.checked}); OG.L=Object.assign(OG.L,R); ogListeZeigen();
      kToast(f.checked?'✓ Freigegeben. Jetzt passende Helfer anfragen':'Nicht mehr freigegeben'); if(f.checked)setTimeout(()=>e5Anfragen(),350); }catch(e){ f.checked=!f.checked; kToast('⚠️ '+e.message); } };
    const a=P.querySelector('#e5Anfragen'); if(a)a.onclick=()=>e5Anfragen();
  }catch(e){ console.warn('Einsatzplan',e); } return r; }; }

function e5Frei(L){ return (L.schichten||[]).map(x=>({st:x.st,von:x.von,bis:x.bis,frei:Math.max(0,x.p-(x.h||[]).length)})).filter(x=>x.frei>0); }
function e5Zeit(x){ return x.von?ogZeitraum(x.von,x.bis):''; }
function e5Termin(L){ return `${L.titel} am ${e5Datum(L.datum)}${L.zeit?' um '+L.zeit+' Uhr':''}`; }
function e5TextAnfrage(h,L){ const fr=e5Frei(L), n=e5Ich().split(' ')[0];
  return `Hallo ${h.vorname}, hier ist ${n||'die Orga'} vom SV/BSC Mörlenbach. Für ${e5Termin(L)} suchen wir noch Helfer`+
    (fr.length?`: ${fr.map(x=>x.st+(x.von?' ('+e5Zeit(x)+')':'')).join(', ')}`:'')+`. Hast du Zeit? Über deinen persönlichen Link trägst du dich mit einem Tipp selbst ein:\n${e5Url(h.token)}\n\nDanke dir!`; }
function e5TextErinnern(h,L){ const t=e5Tage(L.datum), wann=t===0?'heute':t===1?'morgen':'am '+e5Datum(L.datum);
  const st=(L.schichten||[]).filter(x=>(x.h||[]).some(y=>y.hp===h.id)).map(x=>x.st+(x.von?' '+e5Zeit(x):''));
  return `Hallo ${h.vorname}, kurze Erinnerung: ${wann} hilfst du bei ${L.titel}${st.length?' ('+st.join(', ')+')':''}. Bitte 15 Minuten vorher an der Station sein. Falls etwas dazwischenkommt, kannst du dich hier austragen:\n${e5Url(h.token)}\n\nDanke, dass du dabei bist!`; }
function e5TextGruppe(L){ const fr=e5Frei(L);
  return `🙌 Helfer gesucht: ${e5Termin(L)}${L.ort?', '+L.ort:''}\n\n`+(fr.length?fr.map(x=>`• ${x.st}${x.von?' '+e5Zeit(x):''}: noch ${x.frei} ${x.frei===1?'Platz':'Plätze'}`).join('\n'):'Alle Schichten sind besetzt, danke!')+
    `\n\nWer mag, schreibt mir kurz. Dann schicke ich dir deinen Link zum Eintragen.`; }

async function e5Anfragen(){
  if(!OG.L||!OG.L.id)return;
  const M=svModal('<div class="og-form e5"><h2>🙌 Helfer anfragen</h2><div class="empty">Lade Helferpool …</div></div>');
  try{ E5.d=await ogRpc('einsatz_helfer',{p_liste:OG.L.id}); }catch(e){ M.querySelector('.empty').textContent='⚠️ '+e.message; return; }
  e5Zeigen();
}
function e5Zeigen(){
  const M=document.getElementById('modal'); if(!M||!E5.d||!OG.L)return;
  const L=OG.L, H=E5.d.helfer||[], S=L.schichten||[], pl=S.reduce((a,x)=>a+x.p,0), bes=S.reduce((a,x)=>a+(x.h||[]).length,0), t=e5Tage(L.datum), bald=t>=0&&t<=2;
  const n={passend:H.filter(h=>h.passt||h.drin).length,alle:H.length,drin:H.filter(h=>h.drin).length};
  const X=H.filter(h=>E5.nur==='alle'||(E5.nur==='drin'?h.drin:(h.passt||h.drin)));
  const bn=(E5.d.bereiche||[]).map(b=>HP_B[b]||b).join(', ');
  M.innerHTML=`<button class="close" id="svClose" aria-label="Schließen">✕</button><div class="og-form e5"><h2>🙌 Helfer anfragen</h2>
    <div class="e5-kopf"><b>${ogE(L.titel)}</b><small>${ogE(e5Datum(L.datum))}${L.zeit?' · '+ogE(L.zeit)+' Uhr':''}</small>
      <div class="e5-bar"><i style="width:${pl?Math.round(bes/pl*100):0}%"></i></div><small>${bes} von ${pl} Plätzen besetzt${pl-bes>0?' · noch '+(pl-bes)+' frei':' · alles besetzt 🎉'}</small></div>
    ${L.helfer_offen?'':`<div class="e5-warn">Noch nicht für den Helferpool freigegeben. Ohne Freigabe zeigt der persönliche Link diesen Termin nicht. <button type="button" class="btn sm" id="e5JetztFrei">Jetzt freigeben</button></div>`}
    <p class="note">„Anfragen“ öffnet WhatsApp auf deinem Handy mit fertigem Text und dem persönlichen Link der Person. Du schickst selbst ab. Passend heißt: hat ${ogE(bn||'den Bereich')} angekreuzt.</p>
    <div class="chips4 e5-f">${[['passend','Passend'],['alle','Alle'],['drin','Eingetragen']].map(([k,l])=>`<button type="button" class="${E5.nur===k?'on':''}" data-e5f="${k}">${l} ${n[k]}</button>`).join('')}</div>
    <div class="e5-l">${X.map(h=>{ const st=(h.schichten||[]).join(', ');
      const zust=h.drin?`<small class="e5-ok">✓ eingetragen: ${ogE(st)}${h.erinnert?' · erinnert '+ogE(e5Kurz(h.erinnert)):''}</small>`:h.angefragt?`<small class="e5-ang">angefragt am ${ogE(e5Kurz(h.angefragt))}</small>`:'';
      const text=h.drin?e5TextErinnern(h,L):e5TextAnfrage(h,L), art=h.drin?'r':'e';
      const knopf=h.handy?`<a class="btn sm${h.drin&&!bald?' ghost':''}${!h.drin&&h.angefragt?' ghost':''}" data-e5log="${ogE(h.id)}" data-art="${art}" data-weg="whatsapp" href="https://wa.me/${ogE(h.handy.replace('+',''))}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">💬 ${h.drin?'Erinnern':h.angefragt?'Nochmal':'Anfragen'}</a>`
        :`<a class="btn sm ghost" data-e5log="${ogE(h.id)}" data-art="${art}" data-weg="mail" href="mailto:${ogE(h.email)}?subject=${encodeURIComponent('Helfen beim SV/BSC: '+L.titel)}&body=${encodeURIComponent(text)}">✉️ ${h.drin?'Erinnern':'Anfragen'}</a>`;
      return `<div class="e5-r${h.drin?' drin':''}"><div class="e5-w"><b>${ogE(h.vorname+' '+h.nachname)}</b>${h.passt?'<i class="e5-passt">passt</i>':''}
          <small>${ogE((h.bereiche||[]).map(b=>HP_B[b]||b).join(', ')||'ohne Bereich')}</small>${zust}</div>
        <div class="e5-k">${knopf}<button type="button" class="btn ghost sm" data-e5cp="${ogE(h.token)}" aria-label="Persönlichen Link kopieren" title="Persönlichen Link kopieren">🔗</button></div></div>`; }).join('')||'<div class="empty">Hier ist noch niemand. Schau unter „Alle“.</div>'}</div>
    <div class="btnrow sbact"><button type="button" class="btn ghost" id="e5Gruppe">📋 Text für die WhatsApp-Gruppe</button></div>
    <p class="note small">Helfer haben keine App und bekommen von selbst keine Erinnerung. Am Vortag meldet sich die Sportzentrale bei dir, dann reicht ein Tipp auf „Erinnern“.</p></div>`;
  document.getElementById('svClose').onclick=()=>closeOverlay();
  M.querySelectorAll('[data-e5f]').forEach(b=>b.onclick=()=>{ E5.nur=b.dataset.e5f; e5Zeigen(); });
  const jf=M.querySelector('#e5JetztFrei'); if(jf)jf.onclick=async()=>{ try{ const R=await ogRpc('einsatz_freigeben',{p_liste:L.id,p_an:true}); OG.L=Object.assign(OG.L,R); try{ ogListeZeigen(); }catch(e){} kToast('✓ Freigegeben'); e5Zeigen(); }catch(e){ kToast('⚠️ '+e.message); } };
  M.querySelectorAll('[data-e5log]').forEach(a=>a.addEventListener('click',()=>{ const id=a.dataset.e5log, art=a.dataset.art;
    ogRpc('helfer_einladung_merken',{p_helfer:id,p_bereich:art+':'+L.id,p_art:a.dataset.weg}).then(()=>{ const h=H.find(x=>x.id===id); if(h){ if(art==='r')h.erinnert=new Date().toISOString(); else h.angefragt=new Date().toISOString(); } setTimeout(e5Zeigen,400); }).catch(e=>kToast('⚠️ '+e.message)); }));
  M.querySelectorAll('[data-e5cp]').forEach(b=>b.onclick=async()=>{ const u=e5Url(b.dataset.e5cp); try{ await navigator.clipboard.writeText(u); kToast('✓ Persönlicher Link kopiert'); }catch(e){ kToast(u); } });
  M.querySelector('#e5Gruppe').onclick=async()=>{ const t=e5TextGruppe(L); try{ await navigator.clipboard.writeText(t); kToast('✓ Text kopiert, jetzt in der Gruppe einfügen'); }catch(e){ kToast(t); } };
}

/* Meldung „Morgen helfen …“ oder „Noch Plätze frei“ öffnet direkt „Helfer anfragen“ */
{ const _zi54=svzInhalt; svzInhalt=async function(m){ const x=await _zi54.apply(this,arguments);
  if(m&&m.art==='orga'&&(m.data||{}).liste&&(m.data||{}).einsatz)x.knopf=`<button class="btn sv32-go" type="button" data-e5go="${ogE(m.data.liste)}">🙌 <span>${m.data.einsatz==='erinnern'?'Helfer erinnern':'Helfer anfragen'}</span></button>`;
  return x; }; }
{ const _mz54=svMeldungZeigen; svMeldungZeigen=async function(){ const r=await _mz54.apply(this,arguments);
  try{ document.querySelectorAll('#modal [data-e5go]').forEach(b=>b.onclick=()=>{ const id=b.dataset.e5go; closeOverlay(); setTimeout(async()=>{ await ogOeffnen(id); E5.nur='passend'; e5Anfragen(); },60); }); }catch(e){} return r; }; }

/* Helferpool: persönlicher Einsatz-Link je Person */
{ const _hl54=hpLaden; hpLaden=async function(){ const r=await _hl54.apply(this,arguments); try{ E5.links=await ogRpc('helfer_links'); }catch(e){ E5.links=null; } return r; }; }
{ const _hz54=hpZeigen; hpZeigen=function(){ const r=_hz54.apply(this,arguments);
  try{ const M=document.getElementById('modal'); if(M&&E5.links)M.querySelectorAll('.hp-r[data-hp]').forEach(row=>{ const tok=E5.links[row.dataset.hp], k=row.querySelector('.hp-kontakt'); if(!tok||!k||k.querySelector('.e5-hpl'))return;
      const b=document.createElement('button'); b.type='button'; b.className='e5-hpl'; b.textContent='🔗 Einsatz-Link'; b.title='Persönlicher Link: hier trägt sich die Person selbst für Schichten ein';
      b.onclick=async()=>{ const u=e5Url(tok); try{ await navigator.clipboard.writeText(u); kToast('✓ Einsatz-Link kopiert'); }catch(e){ kToast(u); } }; k.appendChild(b); }); }catch(e){} return r; }; }

/* ---------- Rundnachricht (Admin und Vorstand) ---------- */
const RN={rollen:[],v:null};
function rnDarf(){ return ['admin','vorstand'].includes(typeof svRole==='function'?svRole():''); }
{ const _ck54=svCockpit; svCockpit=function(){ const r=_ck54.apply(this,arguments);
  try{ const h=document.querySelector('#svCockpit .svc-h'); if(h&&rnDarf()&&!h.querySelector('#rnBtn')){ const b=document.createElement('button'); b.type='button'; b.className='btn ghost sm'; b.id='rnBtn'; b.innerHTML='📣 Rundnachricht'; b.onclick=()=>rnOeffnen(); h.appendChild(b); } }catch(e){} return r; }; }
