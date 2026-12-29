    fotosTippbar(dlg,d,msg);void gemeldeteBilder(dlg,d);
    EX?.meldungen(dlg,d,s,refresh);
  }
  // ===== Spielerfotos (520) =====
  // Die Liste vom Server sagt, wessen Foto die Runde sehen darf. Geladen wird jedes Foto nur einmal, danach liegt es im Gerät (eigener Speicher,
  // je Konto und Runde). Was nicht mehr auf der Liste steht (Haken zurückgenommen, Austritt), fliegt beim nächsten Laden aus dem Gerät.
  const FOTO={bilder:new Map(),wem:'',lauf:0},FOTO_DB='svbsc-p696-fotos',FOTO_BIS='p696sp-fotos';
  const fotoOk=x=>typeof x==='string'&&/^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(x);
  const fotoVon=id=>FOTO.bilder.get(String(id||''))||'';
  const fotoImg=src=>'<img alt="" draggable="false" src="'+esc(src)+'">';
  const kartenBild=k=>{const f=fotoVon(k.id);return '<span class="p696sp-sf'+(f?' da':'')+'" data-sf="'+esc(k.id||'')+'">'+(f?fotoImg(f):trikot(k))+'</span>';};
  const portrait=(k,klasse='')=>{const f=fotoVon(k.id);return '<i data-initialen="'+esc(kuerzel(k.name)||'·')+'" class="p696sp-sf p696sp-portrait '+klasse+(f?' da':'')+'" data-sf="'+esc(k.id||'')+'" aria-hidden="true">'+(f?fotoImg(f):esc(kuerzel(k.name)||'·'))+'</i>';};
  let fotoDb=null;
  // Hängt der Gerätespeicher (kommt am iPhone vor), wartet die Runde höchstens zwei Sekunden darauf
  const fotoSpeicher=(art,tun)=>Promise.race([new Promise((_,no)=>setTimeout(()=>no(new Error('Gerätespeicher antwortet nicht.')),2000)),(fotoDb||(fotoDb=new Promise((ok,no)=>{
      const r=indexedDB.open(FOTO_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('foto',{keyPath:'key'});
      r.onsuccess=()=>ok(r.result);r.onerror=()=>{fotoDb=null;no(r.error);};}))).then(db=>new Promise((ok,no)=>{
        const tr=db.transaction('foto',art),q=tun(tr.objectStore('foto'));tr.oncomplete=()=>ok(q?.result);tr.onabort=tr.onerror=()=>no(tr.error);}))]);
  // Die Rangfolge kann gleich bleiben, obwohl ein Foto widerrufen wurde.
  // Deshalb auch bereits montierte Porträts vor dem nächsten Rendern ersetzen.
  function portraitAbgleich(){
    document.querySelectorAll('dialog[open][data-portrait-id]').forEach(sub=>{
      const id=sub.dataset.portraitId;
      if(FOTO.bilder.has(id)&&String(FOTO.fassung?.get(id))===sub.dataset.portraitVersion)return;
      sub.querySelector('img')?.remove();
      sub.close();
    });
    document.querySelectorAll('.p696sp-portrait.da[data-sf]').forEach(el=>{
      if(FOTO.bilder.has(el.dataset.sf))return;
      el.classList.remove('da');
      el.textContent=el.dataset.initialen||'·';
      for(const attr of ['data-fotoauf','role','tabindex','aria-label'])el.removeAttribute(attr);
      el.setAttribute('aria-hidden','true');
    });
  }
  async function fotosLaden(d,leitung=false){
    const uid=P696Tracker.owner(),lauf=++FOTO.lauf,wem=uid+'/'+d.id,gilt=()=>lauf===FOTO.lauf&&uid===P696Tracker.owner();
    if(FOTO.wem!==wem||FOTO.leitung!==leitung){FOTO.bilder.clear();portraitAbgleich();FOTO.wem=wem;FOTO.leitung=leitung;FOTO.fassung=null;}
    // Die Vorschau erhält nur separat freigegebene Fotos, ohne Gerätespeicher.
    if(leitung){
      const r=await api3(d,'leitung_liste').catch(()=>null);
      if(!gilt())return;
      const soll=new Map((Array.isArray(r?.fotos)?r.fotos:[]).map(x=>[String(x.id),x.v]));
      for(const id of FOTO.bilder.keys())if(!soll.has(id)||soll.get(id)!==FOTO.fassung?.get(id))FOTO.bilder.delete(id);
      FOTO.fassung=soll;portraitAbgleich();
      const fehlt=[...soll.keys()].filter(id=>!FOTO.bilder.has(id));
      if(fehlt.length)void fotosHolen(d,uid,fehlt,soll,0,gilt,true).catch(()=>{});
      return r;
    }
    const r=await api3(d,'liste');
    if(!Array.isArray(r?.fotos)||!gilt())return r;
    const soll=new Map(r.fotos.map(x=>[String(x.id),x.v])),da=new Map();
    try{
      const alt=await fotoSpeicher('readonly',st=>st.getAll())||[],weg=[];
      for(const x of alt){
        if(x.uid===uid&&x.c===d.id&&soll.get(x.id)===x.v&&fotoOk(x.bild))da.set(x.id,x.bild);
        else if(x.uid!==uid||x.c===d.id||!(x.bis>Date.now()))weg.push(x.key);
      }
      if(weg.length)await fotoSpeicher('readwrite',st=>{if(gilt())weg.forEach(k=>st.delete(k));});
    }catch(e){}  // ohne Gerätespeicher bleiben die Fotos bis zum Schließen der App
    if(!gilt())return r;
    // Schon in dieser Sitzung geladene Fotos gelten nur weiter, wenn die Fassung noch stimmt
    for(const [id,b] of FOTO.bilder)if(!da.has(id)&&soll.has(id)&&FOTO.fassung?.get(id)===soll.get(id))da.set(id,b);
    FOTO.bilder=da;FOTO.fassung=soll;portraitAbgleich();
    const fehlt=[...soll.keys()].filter(id=>!da.has(id));
    if(fehlt.length)void fotosHolen(d,uid,fehlt,soll,Date.parse(r.bis)||Date.now()+864e5,gilt).catch(()=>{});
    return r;
  }
  async function fotosHolen(d,uid,ids,soll,bis,gilt,leitung=false){
    for(let i=0;i<ids.length;i+=10){
      const r=await api3(d,leitung?'leitung_laden':'laden',{ids:ids.slice(i,i+10)});if(!gilt())return;
      const neu=(r?.fotos||[]).filter(x=>fotoOk(x.bild)&&soll.get(String(x.id))===x.v);
      neu.forEach(x=>{const id=String(x.id);FOTO.bilder.set(id,x.bild);
        document.querySelectorAll('.p696sp-sf[data-sf="'+CSS.escape(id)+'"]').forEach(el=>{
          // Dieselbe Person kann in der geöffneten Tabelle ein neues Foto erhalten.
          if(el.querySelector('img')?.getAttribute('src')===x.bild)return;
          el.classList.add('da');el.innerHTML=fotoImg(x.bild);
        });});FOTO.tippbar?.();
      if(neu.length&&!leitung)try{
        localStorage.setItem(FOTO_BIS,String(bis));
        await fotoSpeicher('readwrite',st=>{if(gilt())neu.forEach(x=>st.put({key:uid+'/'+d.id+'/'+x.id,uid,c:d.id,id:String(x.id),v:x.v,bild:x.bild,bis}));});
        if(!gilt()&&(uid!==P696Tracker.owner()||FOTO.wem!==uid+'/'+d.id))await fotosVergessen(uid,d.id);
      }catch(e){}
    }
  }
  // Abmelden, Austritt, Runde nicht mehr sichtbar: die Fotos verlassen auch dieses Gerät
  async function fotosVergessen(uid,c){
    if(!c||FOTO.wem===uid+'/'+c){GEMELDET.clear();FOTO.lauf++;FOTO.bilder.clear();portraitAbgleich();FOTO.wem='';}
    try{
      if(!localStorage.getItem(FOTO_BIS))return;
      const alt=await fotoSpeicher('readonly',st=>st.getAll())||[],weg=alt.filter(x=>x.uid===uid&&(!c||x.c===c));
      await fotoSpeicher('readwrite',st=>{weg.forEach(x=>st.delete(x.key));});
      if(weg.length===alt.length)localStorage.removeItem(FOTO_BIS);
    }catch(e){}
  }
  // Nach der Frist räumt schon der Start der App auf, auch wenn niemand mehr den Run Club öffnet
  try{const bis=Number(localStorage.getItem(FOTO_BIS));if(bis&&bis<Date.now()){indexedDB.deleteDatabase(FOTO_DB);localStorage.removeItem(FOTO_BIS);}}catch(e){}

  // Eigener Haken in „Dein Bereich“, jederzeit zurücknehmbar
  function fotoZeile(d){
    const m=states.get(d)?.meinFoto;if(!m)return '';
    return '<button type="button" class="p696sp-zeilenknopf p696sp-fotozeile" role="switch" aria-checked="'+!!m.an+'" data-spiel="fotofreigabe"><span><b>Mein Foto auf meiner Spielerkarte</b><small>'+
      (!m.an?'Aus. Die anderen sehen deine Anfangsbuchstaben.':m.da?(m.leitung?'An. Teilnehmer und Spielleitung dieser Runde sehen dein Foto.':'An. Nur Teilnehmer der Runde sehen es, auch im Squad und in der Tabelle.'):'An. Es gibt noch kein Foto von dir.')+
      '</small></span><span class="p696sp-wippe" aria-hidden="true"></span></button>'+
      (m.an&&typeof m.leitung==='boolean'?'<button type="button" class="p696sp-zeilenknopf p696sp-fotozeile" role="switch" aria-checked="'+m.leitung+'" data-spiel="fotoleitung"><span><b>Auch für die Spielleitung</b><small>Die Spielleitung dieser Runde darf dein Foto auch ohne eigene Teilnahme sehen. Jederzeit abwählbar.</small></span><span class="p696sp-wippe" aria-hidden="true"></span></button>':'')+fotoVorschau(d,m)+
      (m.hochladen?'<div class="p696sp-fotoeigen" data-fotoeigen>'+(m.entfernt?'<p class="p696sp-hinweis">'+FOTO_ENTFERNT+'</p>':'')+'<button type="button" class="p696sp-knopf an" data-spiel="eigenesfoto">'+(m.eigen?'Foto ändern':'Eigenes Foto hochladen')+'</button>'+
        '<p class="p696sp-leise klein">'+(m.eigen?'Das hast du selbst hochgeladen. Es gilt für diese Runde.':(m.da?'Es ersetzt das Foto des Vereins für diese Runde. ':'')+'Hochladen schaltet das Foto für die Runde ein.')+'</p></div>':'');
  }
  // „So sehen dich die anderen“: dieselben Bausteine wie auf der Spielerkarte und in der Tabelle, darum stimmt die Vorschau immer (Lukas, 24.12.2026).
  // Das Foto des Vereins oder das selbst hochgeladene (529), nicht das Profilbild der App.
  function fotoVorschau(d,m){
    const ich={id:P696Tracker.owner(),name:states.get(d)?.tabelle?.zeilen?.find(x=>x.meins)?.name||window.__SVBC_USER?.name||window.SVBC?.user?.name||''};
    return '<div class="p696sp-vorschau" data-fotovorschau><p class="p696sp-lbl">So sehen dich die anderen</p><div class="p696sp-vorschau-zwei">'+
      '<figure><span class="p696sp-vorschau-karte">'+kartenBild(ich)+'<b>'+esc(ich.name)+'</b></span><figcaption>Spielerkarte</figcaption></figure>'+
      '<figure>'+portrait(ich,'gross')+'<figcaption>Squad und Tabelle</figcaption></figure></div>'+
      '<p class="p696sp-leise klein">'+(m.an&&m.da?'Mit deinem Foto.':'Mit deinen Anfangsbuchstaben.')+'</p></div>';
  }
  const fotoSchreibt=new Set();
  async function fotoFreigabe(d,b,s,danach,msg){
    const uid=P696Tracker.owner(),key=uid+'/'+d.id;
    if(!uid||fotoSchreibt.has(key)||states.get(d)!==s)return;
    const leitung=b.dataset.spiel==='fotoleitung',an=b.getAttribute('aria-checked')!=='true';
    const schalter=b.closest('dialog')?.querySelectorAll('[data-spiel="fotofreigabe"],[data-spiel="fotoleitung"]')||[b];
    const aktuell=()=>uid===P696Tracker.owner()&&states.get(d)===s&&b.isConnected;
    fotoSchreibt.add(key);
    schalter.forEach(el=>el.disabled=true);
    try{
      const r=await api3(d,leitung?'leitung_freigabe':'freigabe',{an});
      if(!aktuell())return;
      const stand=await fotosLaden(d).catch(()=>null);
      if(!aktuell())return;
      s.meinFoto=stand?.mein||r?.mein||s.meinFoto;
      const aktiv=leitung?s.meinFoto?.leitung:s.meinFoto?.an;
      msg(aktiv!==an?'Fotofreigabe aktualisiert.':leitung?(an?'Freigabe für die Spielleitung gespeichert.':'Zusätzliche Freigabe entfernt.'):an?'Dein Foto ist freigegeben.':'Dein Foto wird nicht mehr gezeigt.');
      await danach();
    }finally{
      fotoSchreibt.delete(key);
      schalter.forEach(el=>el.disabled=false);
    }
    if(uid===P696Tracker.owner())document.querySelector(leitung?'[data-spiel="fotoleitung"]':'[data-spiel="fotofreigabe"]')?.focus({preventScroll:true});
  }

  // ===== Eigenes Foto und Foto melden (529, Lukas, 24.12.2026) =====
  // Der Server entscheidet alles: hochladen nur für den eigenen Spieler und bis zum Ende der Runde (meinFoto.hochladen), melden nur, was man gerade sieht.
  // Ein älterer Server liefert „hochladen“ nicht, dann bleibt hier alles unsichtbar.
  const FOTO_ENTFERNT='Die Spielleitung hat dein Foto entfernt. Bitte nimm ein anderes.';
  const FOTO_MELDEN=[['unpassend','Das Foto ist unpassend'],['andere_person','Das ist jemand anderes'],['ohne_erlaubnis','Jemand ist ohne Erlaubnis darauf'],['anderes','Etwas anderes']];
  // Karte auf „Vor dem Start“ und dem Start, solange es kein Foto gibt
  function fotoFehlt(s){
    const m=s.meinFoto;if(!m?.hochladen||m.da)return '';
    return '<div class="p696sp-k p696sp-fotofehlt" data-fotofehlt><i class="p696sp-portrait gross" aria-hidden="true">'+ikon('kamera')+'</i><div><b>Dein Foto fehlt noch</b><span class="p696sp-leise">'+
      (m.entfernt?FOTO_ENTFERNT:'Die anderen sehen nur deine Anfangsbuchstaben.')+'</span></div><button type="button" class="p696sp-knopf an" data-spiel="eigenesfoto">Foto hochladen</button></div>';
  }
  // Quadratischer Ausschnitt: ziehen, mit zwei Fingern oder am Regler vergrößern, Pfeiltasten. Heraus kommt ein JPEG mit höchstens 400 Pixeln, ohne Ort und Kamera aus der Datei.
  const AUSSCHNITT=400,FOTO_MIN=200;
  async function zuschnitt(ort,file){
    if(!file?.size||file.size>15*1024*1024)throw new Error('Das Foto ist zu groß. Höchstens 15 MB.');
    const src=URL.createObjectURL(file),img=new Image(),roh=document.createElement('canvas');
    try{
      img.src=src;try{await img.decode();}catch(e){throw new Error('Das Foto lässt sich nicht lesen. Nimm ein JPG oder PNG.');}
      const m=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));roh.width=Math.round(img.naturalWidth*m);roh.height=Math.round(img.naturalHeight*m);
      const x=roh.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,roh.width,roh.height);x.imageSmoothingQuality='high';x.drawImage(img,0,0,roh.width,roh.height);
    }finally{URL.revokeObjectURL(src);}
    const w=roh.width,h=roh.height,kurz=Math.min(w,h);if(kurz<FOTO_MIN)throw new Error('Das Foto ist zu klein. Nimm bitte ein größeres.');
    const cv=ort.querySelector('canvas'),regler=ort.querySelector('input'),max=Math.min(4,kurz/FOTO_MIN),grenze=(v,a,b)=>Math.max(a,Math.min(b,v));
    let zoom=1,mx=w/2,my=h>w?kurz/2+(h-kurz)*.15:h/2;  // Im Hochformat sitzt der Kopf meist oben
    const seite=()=>kurz/zoom;
    const malen=(ziel=cv,n=AUSSCHNITT)=>{const q=seite();mx=grenze(mx,q/2,w-q/2);my=grenze(my,q/2,h-q/2);ziel.width=ziel.height=n;const x=ziel.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(roh,mx-q/2,my-q/2,q,q,0,0,n,n);};
    const groesse=z=>{zoom=grenze(z,1,max);regler.value=zoom;malen();},schieben=(dx,dy)=>{const f=seite()/(cv.getBoundingClientRect().width||1);mx-=dx*f;my-=dy*f;malen();};
    regler.max=max;regler.closest('label').hidden=max<1.05;regler.oninput=()=>groesse(Number(regler.value));
    const finger=new Map(),abstand=()=>{const [a,b]=[...finger.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);finger.set(e.pointerId,{x:e.clientX,y:e.clientY});};
    cv.onpointermove=e=>{const p=finger.get(e.pointerId);if(!p||finger.size>2)return;const vor=finger.size===2?abstand():0,dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
      if(vor)groesse(zoom*abstand()/vor);schieben(dx/finger.size,dy/finger.size);};
    cv.onpointerup=cv.onpointercancel=e=>finger.delete(e.pointerId);
    cv.onkeydown=e=>{const r={ArrowLeft:[10,0],ArrowRight:[-10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(r)schieben(...r);else if(e.key==='+'||e.key==='-')groesse(zoom+(e.key==='+'?.1:-.1));else return;e.preventDefault();};
    malen();
    return ()=>{const aus=document.createElement('canvas');malen(aus,Math.min(AUSSCHNITT,Math.round(seite())));
      for(let q=.86;q>.3;q-=.1){const b=aus.toDataURL('image/jpeg',q);if(b.length<=95000&&fotoOk(b))return b;}throw new Error('Das Foto lässt sich nicht verkleinern. Nimm bitte ein anderes.');};
  }
  // Die Antwort des Uploads kann beim Nachladen bereits überholt sein.
  async function eigenesFotoAbgleichen(d,uid,r,bild){
    const wem=uid+'/'+d.id,aktuell=()=>uid===P696Tracker.owner()&&FOTO.wem===wem;
    if(!aktuell())return false;
    const laden=fotosLaden(d),lauf=FOTO.lauf;
    const stand=await laden.catch(()=>null);
    if(!aktuell()||lauf!==FOTO.lauf||!stand?.mein)return false;
    const s=states.get(d);if(s)s.meinFoto=stand.mein;
    const v=r?.fotos?.find(x=>String(x.id)===uid)?.v;
    if(!stand.mein.an||!v||FOTO.fassung?.get(uid)!==v)return false;
    FOTO.bilder.set(uid,bild);
    return true;
  }
  // schritt: freiwilliger Schritt nach der Anmeldung. danach(neu) läuft nach dem Schließen, neu sagt, ob ein Foto gespeichert wurde.
  function eigenesFoto(dlg,d,msg,danach,schritt){
    const uid=P696Tracker.owner(),m=states.get(d)?.meinFoto||{};let holen=null,neu=false,lauf=0;
    const sub=blatt(dlg,schritt?'Lade dein Spielerfoto hoch':'Dein Spielerfoto','<p>So erkennen dich die anderen auf deiner Spielerkarte, im Squad und in der Tabelle.'+(schritt?' Das ist freiwillig.':'')+'</p>'+
      (m.entfernt?'<p class="p696sp-hinweis">'+FOTO_ENTFERNT+'</p>':'')+
      '<label class="p696sp-drop gross"><input type="file" name="foto" accept="image/jpeg,image/png,image/webp"><span data-fotoname>Foto aus der Galerie wählen</span></label>'+
      galerieHinweis()+
      '<div class="p696sp-zuschnitt" data-zuschnitt hidden><div class="p696sp-ausschnitt"><canvas tabindex="0" role="img" aria-label="Ausschnitt deines Fotos. Mit den Pfeiltasten verschieben, mit Plus und Minus vergrößern."></canvas></div>'+
        '<p class="p696sp-hinweis p696sp-mitte">Zieh dein Gesicht in den Kreis.</p><label>Größe<input type="range" name="zoom" min="1" max="4" step="0.01" value="1"></label></div>'+
      '<p class="p696sp-hinweis">'+NUR_DU+' Mit dem Speichern schaltest du „Mein Foto auf meiner Spielerkarte“ ein. Die Teilnehmer sehen es. Eine zusätzliche Freigabe für die Spielleitung gilt auch für das neue Bild. Du kannst beide Freigaben in deinem Bereich ändern.</p>',
      async(_,sub)=>{
        const bild=holen(),r=await P696Tracker.rpc('p696_spielerfotos',{c:d.id,aktion:'eigenes',p:{bild}},uid);
        if(uid!==P696Tracker.owner())return;
        if(!await eigenesFotoAbgleichen(d,uid,r,bild)){
          if(uid===P696Tracker.owner()&&sub.isConnected)msg('Foto gesendet. Prüfe den aktuellen Stand in deinem Profil.');
          return;
        }
        neu=true;
        msg('Dein Foto ist da. Die Runde sieht es jetzt.');
      },'Foto speichern',null);
    sub.classList.add('p696sp-eigenesfoto');sub.ohneNeuladen=true;sub.danach=()=>danach?.(neu);
    if(schritt)sub.querySelector('[data-zu]').textContent='Später';
    const haupt=sub.querySelector('.p696sp-haupt'),status=sub.querySelector('.p696sp-status'),ort=sub.querySelector('[data-zuschnitt]');haupt.hidden=true;
    sub.querySelector('[name=foto]').addEventListener('change',async e=>{
      const file=e.target.files[0],nr=++lauf;if(!file)return;
      status.textContent='Foto wird geladen …';
      try{const f=await zuschnitt(ort,file);if(nr!==lauf||!sub.isConnected)return;
        holen=f;ort.hidden=false;haupt.hidden=false;sub.querySelector('.p696sp-drop').classList.remove('gross');sub.querySelector('[data-fotoname]').textContent='Anderes Foto wählen';status.textContent='';ort.scrollIntoView({block:'nearest'});}
      catch(err){if(nr===lauf)status.textContent=err.message;}
      finally{e.target.value='';}
    });
    return sub;
  }
  // Fremde Fotos: antippen zeigt sie groß, dort und auf der Spielerkarte lassen sie sich melden
  const spielerName=(s,id)=>(s?.tabelle?.zeilen||[]).find(x=>x.spieler===id)?.name||[...(s?.squad?.squad||[]),...(s?.squad?.bank||[])].find(x=>x.id===id)?.name||'';
  function spielerFoto(d,id,name){
    const bild=fotoVon(id),v=FOTO.fassung?.get(String(id));
    return bild&&v&&id!==P696Tracker.owner()?{ref:'s:'+id,v,name:name||spielerName(states.get(d),id),bild}:null;
  }
  function meldenAnbieten(sub,dlg,d,f,msg){
    if(!f||!('hochladen' in (states.get(d)?.meinFoto||{})))return;
    sub.querySelector('.p696sp-blattfuss').insertAdjacentHTML('afterbegin','<button type="button" class="p696sp-neben" data-fotomelden>Foto melden</button>');
    sub.querySelector('[data-fotomelden]').onclick=()=>{sub.ohneNeuladen=true;sub.danach=()=>fotoMelden(dlg,d,f,msg);sub.close();};
  }
  function fotoGross(dlg,d,f){
    if(!f)return null;
    const sub=blatt(dlg,f.name||'Foto','<img class="p696sp-bild" alt="Foto von '+esc(f.name)+'" src="'+esc(f.bild)+'">',null,'',null);sub.ohneNeuladen=true;return sub;
  }
  function fotoMelden(dlg,d,f,msg){
    const sub=blatt(dlg,'Foto melden','<div class="p696sp-karte p696sp-reihe p696sp-meldfoto"><img alt="" src="'+esc(f.bild)+'"><b>'+esc(f.name)+'</b></div><p class="p696sp-klein">WAS STIMMT NICHT?</p>'+
      '<div class="p696sp-wahl">'+FOTO_MELDEN.map(([k,t],i)=>'<label><input type="radio" name="grund" value="'+k+'"'+(i?'':' checked')+'><span>'+esc(t)+'</span></label>').join('')+'</div>'+
      '<label class="p696sp-ohne">Kurz erklären (freiwillig)<input name="text" maxlength="300" autocomplete="off"></label><p class="p696sp-fuss">Die Spielleitung prüft. Nur sie sieht, wer gemeldet hat.</p>',
      async x=>{const r=await api3(d,'melden',{ref:f.ref,...(f.v?{v:f.v}:{}),grund:x.get('grund'),text:x.get('text')||''});
        msg(r?.geprueft?'Dieses Foto hat die Spielleitung schon geprüft.':'Gemeldet. Die Spielleitung sieht sich das Foto an.');},'Melden',null);
    sub.ohneNeuladen=true;return sub;
  }
  // Fotos in Tabelle, Podest und Teilnehmerliste antippbar machen, ohne deren Aufbau zu ändern. Mit dem Finger zählt die ganze Zeile.
  function fotosTippbar(dlg,d,msg){
    const setzen=()=>dlg.querySelectorAll('.p696sp-sf.da[data-sf]:not([data-fotoauf])').forEach(el=>{
      if(el.closest('button,label,dialog.p696-sheet,[data-fotovorschau]'))return;
      const f=spielerFoto(d,el.dataset.sf);if(!f)return;
      el.dataset.fotoauf=el.dataset.sf;el.removeAttribute('aria-hidden');el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label','Foto von '+f.name+' ansehen');});
    dlg.__fotoOrt={d,msg};FOTO.tippbar=setzen;setzen();
    if(dlg.__fotoTipp)return;dlg.__fotoTipp=true;
    const auf=e=>{
      if(e.target.closest('button,a,input,label,dialog.p696-sheet,dialog.p696sp-packblatt'))return;
      const el=e.target.closest('[data-fotoauf]')||e.target.closest('.p696sp-liste2 li,.p696sp-dabei li,.p696sp-stufe')?.querySelector('[data-fotoauf]'),{d,msg}=dlg.__fotoOrt,f=el&&spielerFoto(d,el.dataset.fotoauf);
      if(!f)return;e.preventDefault();const sub=fotoGross(dlg,d,f);
      const state=states.get(d);
      const row=state?.tabelle?.zeilen?.find(x=>String(x.spieler)===el.dataset.fotoauf);
      if(!state?.spiel?.vor_start&&row&&Number.isFinite(row.meter)&&row.meter>=0){
        sub.querySelector('.p696sp-kopf').insertAdjacentHTML('afterend',laufprofil(state,row,el.dataset.fotoauf,false));
      }
      sub.dataset.portraitId=el.dataset.fotoauf;sub.dataset.portraitVersion=String(f.v);
      meldenAnbieten(sub,dlg,d,f,msg);
    };
    dlg.addEventListener('click',auf);
    dlg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-fotoauf]'))auf(e);});
  }
  // Prüfliste der Spielleitung: gemeldete Fotos vor den Einträgen. Das Bild kommt je Meldung einzeln vom Server.
  const GEMELDET=new Map();
  function gemeldeteFotos(l){
    const fotos=l.fotos||[];if(!fotos.length)return '';
    const art=r=>r.startsWith('a:')?'Foto-Aufgabe':r.startsWith('g:')?'Gemeinsamer Lauf':'Spielerfoto';
    return '<ul class="p696sp-evliste" data-gemeldet>'+fotos.map(f=>{const wo=' data-ref="'+esc(f.ref)+'" data-v="'+esc(f.v)+'"';
      return '<li class="p696sp-k p696sp-pruef gemeldet"><div class="p696sp-pruefkopf"><div><b>'+esc(f.name)+'</b><br><span class="p696sp-leise klein">'+art(f.ref)+'</span></div>'+
        '<button type="button" class="p696sp-gfoto" data-spiel="foto-gross" data-key="'+esc(f.ref+f.v)+'"'+wo+' data-name="'+esc(f.name)+'" aria-label="Gemeldetes Foto von '+esc(f.name)+' groß ansehen"></button></div>'+
        (f.meldungen||[]).map(m=>'<p class="p696sp-grund">Gemeldet von '+esc(m.von)+': '+esc((FOTO_MELDEN.find(x=>x[0]===m.grund)||[0,m.grund])[1])+(m.text?' · „'+esc(m.text)+'“':'')+'</p>').join('')+
        '<div class="p696sp-zwei"><button type="button" class="p696sp-knopf an" data-spiel="foto-passt"'+wo+'>Passt</button><button type="button" class="p696sp-knopf streichen" data-spiel="foto-weg"'+wo+(f.spieler?' data-spieler="'+esc(f.spieler)+'"':'')+' data-name="'+esc(f.name)+'">Entfernen</button></div></li>';}).join('')+'</ul>';
  }
  async function gemeldeteBilder(dlg,d){
    for(const b of dlg.querySelectorAll('.p696sp-gfoto:empty')){
      const {key,ref,v,name}=b.dataset;
      if(!GEMELDET.has(key)){const r=await api3(d,'gemeldet',{ref}).catch(()=>null);if(r?.v===v&&/^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(r.bild))GEMELDET.set(key,{name,bild:r.bild});}
      const f=GEMELDET.get(key);if(f&&b.isConnected)b.innerHTML=fotoImg(f.bild);
    }
  }

  // Mitteilungen zur Spielrunde (523): derselbe freiwillige Haken wie bei der Anmeldung, hier jederzeit an und aus.
  // Den Stand holt erst „Dein Bereich“, sonst kostet er jedes Öffnen der Runde einen Abruf.
  const MITT=new Map(),mittKey=d=>P696Tracker.owner()+'/'+d.id;
  function mittText(m){
    if(!m)return 'Wird geladen …';if(m.fehlt)return 'Lädt gerade nicht.';
    return !m.an?'Aus. Die App erinnert dich nicht an die Runde.':m.geraet===null?'An. Empfang auf diesem Gerät konnte nicht geprüft werden.':m.geraet?'An, aber dieses Gerät empfängt noch keine Mitteilungen. Einschalten kannst du sie unter „Mein Konto“.':
      'An. Packs, Duell, Eintragen, Wochenabschluss und Angriffe: höchstens zwei am Tag, nachts keine. Ein gestrichener Eintrag kommt immer dazu.';
  }
  function mitteilungsZeile(d){
    const sp=states.get(d)?.spiel;if(!sp?.teilnahme||sp.vorbei)return '';
    const cached=MITT.get(mittKey(d)),m=cached&&Date.now()-cached.am<15000?cached:null;
    return '<button type="button" class="p696sp-zeilenknopf p696sp-fotozeile" role="switch" aria-checked="'+!!m?.an+'" data-spiel="mitteilungen"'+(m&&!m.fehlt?'':' disabled')+'><span><b>Mitteilungen zur Runde</b><small>'+esc(mittText(m))+
      '</small></span><span class="p696sp-wippe" aria-hidden="true"></span></button><button type="button" class="btn ghost" data-mitt-retry hidden>Erneut versuchen</button>';
  }
  const mittRuf=(d,an)=>P696Tracker.rpc('p696_spielmitteilungen',an==null?{c:d.id}:{c:d.id,an});
  async function mittMerken(key,r,source){
    let geraet=false,timer;
    if(r?.an&&typeof svPushState==='function'){
      try{
        const state=await Promise.race([svPushState(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);
        geraet=state==null?null:['off','denied','ios-install','unsupported'].includes(state);
      }catch{geraet=null}
      finally{clearTimeout(timer)}
    }
    if(source&&!source.isConnected)return;
    MITT.set(key,{an:!!r?.an,geraet,am:Date.now()});
  }
  async function mittLaden(dlg,d){
    const key=mittKey(d);
    const b=dlg.querySelector('[data-spiel="mitteilungen"]'),retry=dlg.querySelector('[data-mitt-retry]');
    if(!b||!retry)return;
    const erneut=!retry.hidden;
    retry.hidden=true;b.disabled=true;b.querySelector('small').textContent=mittText(null);
    let timer,m;
    try{
      const data=await Promise.race([mittRuf(d),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),12000)})]);
      if(!b.isConnected||key!==mittKey(d)||typeof data?.an!=='boolean')throw Error();
      await mittMerken(key,data,b);
      m=MITT.get(key);
    }catch{m={fehlt:true}}
    finally{clearTimeout(timer)}
    if(!b.isConnected||key!==mittKey(d))return;
    b.setAttribute('aria-checked',String(!!m.an));b.disabled=!!m.fehlt;b.querySelector('small').textContent=mittText(m);
    retry.hidden=!m.fehlt;
    retry.onclick=()=>mittLaden(dlg,d);
    if(erneut)(m.fehlt?retry:b).focus({preventScroll:true});
  }
  async function mittSchalten(dlg,d,b,danach,msg){
    const an=b.getAttribute('aria-checked')!=='true',key=mittKey(d);
    b.disabled=true;
    try{await mittMerken(key,await mittRuf(d,an))}
    finally{b.disabled=false}
    if(key!==mittKey(d)||!b.isConnected)return;
    msg(an?'Mitteilungen zur Runde sind an.':'Mitteilungen zur Runde sind aus.');await danach();
    dlg.querySelector('[data-spiel="mitteilungen"]')?.focus({preventScroll:true});
  }

  // Spielleitung: Dateien oder ZIP lesen, im Gerät verkleinern, Vorschau, erst dann speichern
  const FOTO_ART=/\.(jpe?g|png|webp)$/i,FOTO_MAX=400;
  const jszip=()=>window.JSZip?Promise.resolve(window.JSZip):new Promise((ok,no)=>{
    const x=document.createElement('script');x.src='vendor/jszip.min.js?v='+encodeURIComponent(window.SVBC_CFG?.build||'');
    x.onload=()=>window.JSZip?ok(window.JSZip):no(new Error('Das ZIP lässt sich gerade nicht lesen.'));x.onerror=()=>no(new Error('Das ZIP lässt sich gerade nicht lesen. Prüf deine Verbindung.'));document.head.append(x);});
  // Dateinamen aus ZIPs: Mac schreibt UTF-8 ohne Kennzeichen, Windows die alte DOS-Tabelle
  const DOS={0x81:'ü',0x82:'é',0x83:'â',0x84:'ä',0x85:'à',0x87:'ç',0x88:'ê',0x89:'ë',0x8a:'è',0x8b:'ï',0x8c:'î',0x8e:'Ä',0x90:'É',0x93:'ô',0x94:'ö',0x96:'û',0x99:'Ö',0x9a:'Ü',0xa0:'á',0xa1:'í',0xa2:'ó',0xa3:'ú',0xa4:'ñ',0xe1:'ß'};
  const zipName=b=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(b);}catch(e){return Array.from(b,x=>x<128?String.fromCharCode(x):DOS[x]||'_').join('');}};
  const kurzName=n=>String(n).replace(/^.*[\\/]/,'');
  async function fotoDateien(files){
    const out=[];let andere=0;
    const dazu=(name,blob)=>{if(/^\._|^\.DS_Store$/.test(kurzName(name)))return;if(FOTO_ART.test(name))out.push({name:kurzName(name).normalize('NFC'),blob});else andere++;};
    for(const f of files){
      if(!/\.zip$/i.test(f.name)){dazu(f.name,f);continue;}
      if(f.size>80*1024*1024)throw new Error('Das ZIP ist zu groß. Höchstens 80 MB.');
      const Z=await jszip();let zip;
      try{zip=await Z.loadAsync(f,{decodeFileName:zipName});}catch(e){throw new Error('Das ZIP lässt sich nicht lesen. Bitte neu packen, ohne Passwort.');}
      for(const x of Object.values(zip.files)){
        if(x.dir||/(^|\/)__MACOSX\//.test(x.name))continue;
        if(out.length>=FOTO_MAX||Number(x._data?.uncompressedSize)>15*1024*1024){andere++;continue;}
        dazu(x.name,FOTO_ART.test(x.name)?()=>x.async('blob'):null);
      }
    }
    if(out.length>FOTO_MAX)throw new Error('Höchstens '+FOTO_MAX+' Fotos auf einmal.');
    return {out,andere};
  }
  // Höchstens 400 Pixel an der langen Seite. Neu gezeichnet heißt auch: Ort, Datum und Kamera aus der Datei sind weg.
  async function fotoKlein(blob){
    if(typeof blob==='function')blob=await blob();
    if(!blob?.size||blob.size>15*1024*1024)return null;
    const src=URL.createObjectURL(blob),img=new Image();
    try{
      img.src=src;await img.decode();
      const m=Math.min(1,400/Math.max(img.naturalWidth,img.naturalHeight)),cv=document.createElement('canvas');
      cv.width=Math.max(1,Math.round(img.naturalWidth*m));cv.height=Math.max(1,Math.round(img.naturalHeight*m));
      const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality='high';x.drawImage(img,0,0,cv.width,cv.height);
      for(let q=.86;q>.3;q-=.1){const b=cv.toDataURL('image/jpeg',q);if(b.length<=95000)return fotoOk(b)?b:null;}
      return null;
    }catch(e){return null;}finally{URL.revokeObjectURL(src);}
  }
  const fotoZahl=(n,einzahl='Foto',mehrzahl='Fotos')=>n+' '+(n===1?einzahl:mehrzahl);
  async function fotosBlatt(dlg,d,msg,zeichnen){
    let st=await api3(d,'stand'),zeilen=[],lauf=0,geaendert=false;
    const nurZip=nurGalerie();  // Die Bildauswahl der iPhone-App bietet die Kamera an, die dort die App beendet
    const sub=blatt(dlg,'Spielerfotos','<p>Wähle die Fotos des Vereins oder ein ZIP. Der Dateiname sagt, wer es ist: Vorname_Nachname.jpg.</p>'+
      '<p class="p696sp-hinweis" data-fotostand></p>'+
      (st.offen?'<label class="p696sp-drop gross"><input type="file" name="fotos" multiple accept="'+(nurZip?'':'image/jpeg,image/png,image/webp,')+'.zip,application/zip"><span data-fotoname>'+(nurZip?'ZIP auswählen':'Fotos oder ZIP auswählen')+'</span></label>':'<p class="p696sp-hinweis">Die Runde ist vorbei. Hochladen geht nicht mehr.</p>')+
      '<div data-vorschau></div><details class="p696sp-regelteil p696sp-fotoliste" data-fotoliste><summary>Gespeicherte Fotos</summary><div></div></details>',
      async(_,sub)=>{
        const offen=zeilen.filter(z=>z.wer&&!z.fertig);if(!offen.length)throw new Error('Noch ist kein Foto zugeordnet.');
        const ein=sub.querySelector('[name=fotos]'),status=sub.querySelector('.p696sp-status'),alle=offen.length;let n=0,bleibt=0;ein.disabled=true;
        sub.querySelectorAll('[data-vorschau] select').forEach(x=>{x.disabled=true;});
        try{
          for(let i=0;i<offen.length;i+=10){
            const teil=offen.slice(i,i+10);status.textContent='Speichere '+Math.min(alle,i+teil.length)+' von '+alle+' …';
            const r=await api3(d,'speichern',{fotos:teil.map(z=>({spieler:z.wer,bild:z.bild}))});bleibt+=Number(r?.eigene)||0;teil.forEach(z=>{z.fertig=true;});n+=teil.length;geaendert=true;
          }
        }finally{ein.disabled=false;ein.value='';if(n<alle&&sub.isConnected)vorschau();}
        zeilen=[];sub.querySelector('[data-vorschau]').innerHTML='';sub.querySelector('[data-fotoname]').textContent='Weitere Fotos oder ein ZIP auswählen';
        st=await api3(d,'stand').catch(()=>st);stand();knopf();
        status.textContent=fotoZahl(n-bleibt)+' gespeichert.'+(bleibt?' '+fotoZahl(bleibt,'Spieler hat','Spieler haben')+' ein eigenes Foto, das bleibt.':'');return false;
      },'Fotos speichern',null);
    sub.classList.add('p696sp-fotoblatt');sub.nurBeiAenderung=true;
    sub.danach=()=>{if(geaendert)fotosLaden(d).catch(()=>{}).finally(()=>zeichnen?.());};
    const haupt=sub.querySelector('.p696sp-haupt'),status=sub.querySelector('.p696sp-status');
    const knopf=()=>{const n=zeilen.filter(z=>z.wer&&!z.fertig).length;haupt.hidden=!zeilen.length;haupt.disabled=!n;haupt.textContent=n?fotoZahl(n)+' speichern':'Noch nichts zugeordnet';};
    const stand=()=>{
      sub.querySelector('[data-fotostand]').textContent=(st.gespeichert?fotoZahl(Number(st.gespeichert))+' gespeichert, '+st.sichtbar+' davon sichtbar. ':'Noch kein Foto gespeichert. ')+'Zu sehen ist ein Foto nur für Teilnehmer der Runde und nur, wenn der Spieler den Haken dafür gesetzt hat.';
      const da=(st.kader||[]).filter(k=>k.foto),li=sub.querySelector('[data-fotoliste]');li.hidden=!da.length;
      li.querySelector('div').innerHTML='<ul class="p696sp-liste">'+da.map(k=>'<li><span>'+esc(k.name)+' <small>'+esc(k.team)+(k.eigen?' · selbst hochgeladen':'')+'</small></span><button type="button" class="p696sp-knopf" data-weg="'+esc(k.id)+'" aria-label="Foto von '+esc(k.name)+' entfernen">Entfernen</button></li>').join('')+'</ul>'+
        (da.length>1?'<button type="button" class="p696sp-neben" data-weg="">Alle Fotos entfernen</button>':'');
      li.querySelectorAll('[data-weg]').forEach(b=>b.onclick=async()=>{
        if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent=b.dataset.weg?'Sicher?':'Wirklich alle entfernen?';return;}
        b.disabled=true;
        try{await api3(d,'entfernen',b.dataset.weg?{spieler:b.dataset.weg}:{alle:true});geaendert=true;st=await api3(d,'stand');stand();status.textContent=b.dataset.weg?'Foto entfernt.':'Alle Fotos entfernt.';}
        catch(err){b.disabled=false;status.textContent=err.message;}
      });
    };
    const GRUND={mehrdeutig:'Mehrdeutig',nicht_gefunden:'Nicht gefunden',nicht_dabei:'Nicht in dieser Runde',unlesbar:'Bild nicht lesbar'};
    function vorschau(){
      const zu=zeilen.filter(z=>z.status==='zugeordnet'),off=['mehrdeutig','nicht_gefunden','nicht_dabei','unlesbar'],vergeben=new Set(zeilen.map(z=>z.wer).filter(Boolean));
      const zahl=(t,n,k)=>n?'<span class="p696sp-fotozahl '+k+'"><b>'+n+'</b> '+t+'</span>':'';
      const wahl=z=>{const l=z.status==='mehrdeutig'?z.spieler:(st.kader||[]);
        return '<select data-i="'+z.i+'" aria-label="Spieler zu '+esc(z.name)+'"><option value="">Nicht speichern</option>'+l.map(k=>'<option value="'+esc(k.id)+'"'+(z.wer===k.id?' selected':!z.doppelt&&vergeben.has(k.id)?' disabled':'')+'>'+esc(k.name)+' · '+esc(k.team)+'</option>').join('')+'</select>';};
      const bild=z=>z.bild?'<img alt="" src="'+esc(z.bild)+'">':'<i aria-hidden="true">?</i>';
      sub.querySelector('[data-vorschau]').innerHTML='<div class="p696sp-fotozahlen" role="status">'+zahl('zugeordnet',zu.length,'gut')+zahl('mehrdeutig',zeilen.filter(z=>z.status==='mehrdeutig').length,'warm')+
          zahl('nicht gefunden',zeilen.filter(z=>z.status==='nicht_gefunden').length,'warm')+zahl('nicht in dieser Runde',zeilen.filter(z=>z.status==='nicht_dabei').length,'')+zahl('nicht lesbar',zeilen.filter(z=>z.status==='unlesbar').length,'')+'</div>'+
        off.map(art=>{const l=zeilen.filter(z=>z.status===art);return l.length?'<p class="p696sp-lbl">'+GRUND[art]+'</p>'+
          (art==='nicht_dabei'?'<p class="p696sp-hinweis">Diese Spieler stehen nicht in der Ersten oder Zweiten. Ihre Fotos werden nicht gespeichert.</p>':'')+
          '<ul class="p696sp-fotoreihe">'+l.map(z=>'<li>'+bild(z)+'<div><b>'+esc(z.name)+'</b>'+(z.hinweis?'<small>'+esc(z.hinweis)+'</small>':'')+(art==='mehrdeutig'||art==='nicht_gefunden'?wahl(z):'')+'</div></li>').join('')+'</ul>':'';}).join('')+
        (zu.length?'<p class="p696sp-lbl">Zugeordnet</p><ul class="p696sp-fotoreihe">'+zu.map(z=>'<li>'+bild(z)+'<div><b>'+esc(z.spieler[0].name)+'</b><small>'+esc(z.spieler[0].team)+(!z.wer?' · wird nicht gespeichert':z.spieler[0].eigen&&!z.fertig?' · hat ein eigenes Foto, das bleibt':z.spieler[0].foto&&!z.fertig?' · ersetzt das bisherige Foto':'')+(z.fertig?' · gespeichert':'')+'</small><small>'+esc(z.name)+'</small></div></li>').join('')+'</ul>':'');
      sub.querySelectorAll('[data-vorschau] select').forEach(x=>x.onchange=()=>{const i=x.dataset.i;zeilen[i].wer=x.value;
        // Wer für ein doppeltes Foto gewählt ist, verdrängt das erste, sonst gilt der Dateiname
        zeilen.filter(z=>z.status==='zugeordnet').forEach(z=>{const id=z.spieler[0].id;z.wer=zeilen.some(y=>y!==z&&y.status!=='zugeordnet'&&y.wer===id)?'':id;});vorschau();knopf();sub.querySelector('[data-vorschau] select[data-i="'+i+'"]')?.focus();});
    }
    sub.querySelector('[name=fotos]')?.addEventListener('change',async e=>{
      const files=[...e.target.files],nr=++lauf;if(!files.length)return;
      const gilt=()=>nr===lauf&&sub.isConnected;
      zeilen=[];sub.querySelector('[data-vorschau]').innerHTML='';knopf();status.textContent='Dateien werden gelesen …';
      try{
        const {out,andere}=await fotoDateien(files);if(!gilt())return;
        if(!out.length)throw new Error('Darin sind keine Fotos als JPG, PNG oder WebP.');
        const neu=[];
        for(const x of out){status.textContent='Verkleinere '+(neu.length+1)+' von '+out.length+' …';neu.push({name:x.name,bild:await fotoKlein(x.blob)});if(!gilt())return;}
        status.textContent='Namen werden zugeordnet …';
        const r=await api3(d,'zuordnen',{dateien:neu.map(x=>x.name)});if(!gilt())return;
        const belegt=new Set();
        zeilen=neu.map((x,i)=>{
          const a=r.dateien[i]||{status:'nicht_gefunden',spieler:[]},z={...x,i,status:x.bild?a.status:'unlesbar',spieler:a.spieler||[],wer:''};
          // Zwei Dateien für denselben Spieler: Die Spielleitung entscheidet, welche gilt
          if(z.status==='zugeordnet'){const id=z.spieler[0].id;if(belegt.has(id)){z.status='mehrdeutig';z.doppelt=true;z.hinweis='Zweites Foto für '+z.spieler[0].name+'. Ohne Auswahl gilt das erste.';}else{belegt.add(id);z.wer=id;}}
          else if(z.status==='mehrdeutig')z.hinweis='Den Namen gibt es mehrfach.';
          return z;});
        sub.querySelector('[data-fotoname]').textContent='Andere Dateien auswählen';
        vorschau();status.textContent=andere?fotoZahl(andere,'andere Datei','andere Dateien')+' übersprungen.':'';
      }catch(err){if(gilt()){zeilen=[];status.textContent=err.message;}}
      finally{if(nr===lauf){e.target.value='';knopf();}}
    });
    stand();knopf();
  }
  EX?.werkzeug({esc,goldTxt,ruhig,blatt,kopf,ichKnopf,gehe,api2,packSvg,packName,lookArt,itemPatch,ikon,karteHtml,gestrichenHtml,leitHinweis,wertTxt,kmKurz,LISTEN,STUFE,SONDER,ANGRIFF,MUENZE});
  return {plaetzeHtml,fotoZeile,mitteilungsZeile,duellZeigen:id=>{(wahl[id]||(wahl[id]={})).tab='duell';},meineZeigen:id=>{(wahl[id]||(wahl[id]={})).filter='meine';},fotosVergessen,refresh,SCHRITTE,pruefText,nurGalerie,GALERIE_IPHONE,html,seite,reiter,kopfSeite,bind,blattZu:()=>{blattZu=Date.now();},zeitLesen,state:d=>states.get(d),tabelle:d=>!!d?.spiel,anmeldung:d=>!!states.get(d)?.anmeldung};
})();

/* Der 696 Run Club öffnet innerhalb der angemeldeten Vereins-App. */
const P696 = (() => {
  const T=P696Tracker,E=P696Engine, rpc=T.rpc;
  const localStand=uid=>'sv696/zustand/'+uid;
  const activePeriod=(stand,at=Date.now())=>stand?.teilnahme&&stand.darf&&at>=Date.parse(stand.start)&&at<=Date.parse(stand.ende);
  let lastLive='',queuedHome=null,lastReceipt=null;
  // Alte Titel bleiben für die Zuordnung gespeicherter Trophäen unverändert.
  const challengeLabel=value=>String(value??'').replace(/^\s*proje[ck]t[\s_-]*(?:696|969)\b/i,'Laufchallenge');
  const esc=x=>String(x??'').replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt=(n,d=1)=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:d});
  const km=m=>E.displayKm(m), clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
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
  const sources={gps:'GPS-Aufzeichnung',screenshot:'Screenshot',ftms:'Bluetooth-Laufband',manuell:'Laufband per Hand mit Foto',healthkit:'Apple Health',healthconnect:'Health Connect',tcx:'TCX-Datei',gpx:'GPX-Datei'};
  const metals=['Sammlung','Bronze','Silber','Gold'];
  const marks={laeufe:'shoe',meter:'road',laengster:'peak',pack:'pack',wochen:'shield',indoor:'watch',wearable:'watch',ziel:'flag',dezember:'gift',frueh:'sun',spaet:'watch',neujahr:'sun','ROAD WARRIOR':'road',WOLFPACK:'pack','INDOOR ENGINE':'watch',CONSISTENCY:'shield','MISSION MASTER':'flag','TEAM SPIRIT':'pack'};
  const runMarks=['M3 19 9 5h6l6 14M12 7v3m0 4v3', 'M14 2 4 14h7l-1 8 10-13h-7z', 'M8 5V2h8v3M8 19v3h8v-3M12 8v4l3 2M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0', 'M3 5v6h6M3 11a9 9 0 1 1 3 8', 'M4 20V10m8 10V4m8 16v-7', 'M3 12h5l3-7 3 14 3-7h4', 'M12 2l7 4v9l-7 6-7-6V6z', 'M6 4h12v5a6 6 0 0 1-12 0zM6 6H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v5m-4 0h8', 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 11l3 3 5-6', 'M3 20v-2a6 6 0 0 1 12 0v2M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m4 5q6 0 5 8M16 4q6 3 0 6', 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12m0-12Q2 8 6 4q4-3 6 5 2-8 6-5 4 4-6 5', 'M2 19 11 4l5 8 2-3 5 10zM8 10l3 2 3-2', 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z', 'M12 2v3m0 14v3M2 12h3m14 0h3M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0', 'M5 22V3h14l-3 5 3 5H5', 'M14 10a6 6 0 1 0-4 4l8 8 3-3-3-3 1-1zM7 8h1', 'M12 3v18M3 12h18', 'M3 10v5h5l11 5V4L8 10zM6 15l2 6h3l-2-5', 'M4 4h16v16H4zM8 8h.1m4 4h.1m4 4h.1', 'M3 6h18v12H3zM8 6v12m5-6h4', 'M4 6l6 6-6 6m9-12 6 6-6 6', 'M4 4v9a8 8 0 0 0 16 0V4h-5v9a3 3 0 0 1-6 0V4zM4 8h5m6 0h5', 'M3 6h4l10 12h4m-3-3 3 3-3 3M3 18h4L17 6h4m-3-3 3 3-3 3', 'M8 14Q10 4 21 3q-1 11-11 13zM7 17l-4 4m5-10-5 1 4-5 5-1m1 10-1 5 5-4 1-5', 'M3 18 12 5l9 13M7 18l5-7 5 7', 'M3 6l9 12 9-12M8 6l4 5 4-5', 'M3 6l4 5 5-7 5 7 4-5-2 12H5zM6 21h12', 'M3 17h18v4H3zM5 17Q7 1 16 5l5 7-6-3-1 8', 'M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4', 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5', 'M3 5h18v12H3zM8 5v4m8-4v4m-4 0v8M6 21h12', 'M7 2l5 7 5-7M19 15a7 7 0 1 1-14 0 7 7 0 1 1 14 0M9 15l2 2 4-4'];
  function emblem(shape,tier='Bronze'){
    const tone=({Silver:'Silber',Elite:'Elite',Legendary:'Gold',Secret:'Secret'})[tier]||tier;
    const icons={shoe:0,road:0,bolt:1,watch:2,comeback:3,hero:7,
      extra:16,cheer:17,chance:18,pass:19,double:20,magnet:21,random:22,rocket:23,alpha:24,under:25,captain:26,santa:27,christmas:28,newyear:29,final:30,trophy:31,
      shield:8,pack:9,buddy:9,box:10,gift:10,peak:11,spaet:12,sun:13,flag:14,mission:14,key:15,lock:15};
    const i=Object.hasOwn(icons,shape)?icons[shape]:icons[marks[shape]]??(tone==='Gold'?7:6);
    if(typeof tab==='undefined'||tab!=='profil')return '<i class="p696-emblem rc-mark tone-'+esc(tone)+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+runMarks[i]+'"/></svg></i>';
    return '<i class="p696-emblem sportThread '+(i>=16?'lockerThread ':i>=8?'clubThread ':'')+'tone-'+esc(tone)+'" aria-hidden="true" style="background-position:'+((i%4)*100/3)+'% '+(i>=16?Math.floor((i-16)/4)*100/3:i%8>=4?100:0)+'%"></i>';
  }
  let d=null,locker=null,admin=null,dlg=null,tab='team',profilVon='team',notice='',busy=false,tabGeneration=0,queue=[],filter='meter',period='alle',mode='alle',teamFilter='alle';
  let season={},scores={},photos=Object.create(null),inputCache=new Map(),homeAt=0,homeUid='',month='',offline=false,laedt=false,openGeneration=0,viewOwner=null;
  const views=[['team','Club'],['lauf','Laufen'],['puls','Teamtreff'],['locker','Sammlung'],['profil','Profil']];
  const icons={
    team:'M3 19V9l9-6 9 6v10h-6v-6H9v6z',lauf:'m4 17 4-2 2-7 3 2 2 4 5 1 1 3H4z M14 6l2-3',
    puls:'M3 5h14v11H8l-5 4zm16 4h2v12l-4-3h-5',locker:'m4 7 8-4 8 4-8 4z M4 7v9l8 5 8-5V7 M12 11v10',
    profil:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21c1-8 15-8 16 0',
    tabelle:'M4 4h16v16H4z M4 9h16 M4 14h16 M9 4v16',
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
  // Ohne Netz kommt die Runde aus dem Gerätespeicher (spielrunde), damit ein offener Lauf im selben Design bleibt.
  const spielRunde=()=>d?.spiel===true||offline&&d?.spielrunde===true;
  const me=()=>T.owner();const verify=r=>r.status==='verified';
  const verified=()=>d.meine?.filter(verify)||[];
  const groupLabel=s=>({freigegeben:'Gruppenbonus freigegeben',pruefen:'Gruppenbonus in Prüfung',abgelehnt:'Gruppenbonus abgelehnt'})[s]||'';
  const stateLabel=s=>({verified:'Bestätigt',review:'In Prüfung',rejected:'Nicht gewertet'})[s]||s;
  function msg(s){notice=s;const n=dlg?.querySelector('#p696note');if(n)n.textContent=s;}
  function form(){const el=dlg.querySelector('form');return el?Object.fromEntries(new FormData(el)):{};}
  function section(t,body,id){return '<section class="p696-block"'+(id?' id="'+esc(id)+'"':'')+'><h3'+(id?' tabindex="-1"':'')+'>'+esc(t)+'</h3>'+body+'</section>';}
  // Zugestimmt wurde schon im Blatt „Vor dem Start“: Der Knopf der gemeinsamen Anzeige (svGeradeHier) wird darum von hier bedient, bis jemand „Ausblenden“ tippt.
  function gleichZeigen(place,active){
    const box=place.querySelector('.sv-hier'),knopf=box?.querySelector(':scope > button'),ja=box?.querySelector('.sv-hier-frage button');if(!knopf||!ja)return;
    let aus=false;knopf.addEventListener('click',()=>{if(knopf.textContent==='Ausblenden')aus=true;},{capture:true});
    const zeige=()=>{if(aus||!box.isConnected){clearInterval(takt);return;}if(active()&&!box.hidden&&!ja.disabled&&knopf.textContent!=='Ausblenden')ja.click();};
    const takt=setInterval(zeige,1000);zeige();
  }
  function mountRunPresence(previous){
    const instrument=dlg.querySelector('#p696live')?.parentElement;
    if(!instrument||!window.svGeradeHier)return;
    const account=me(),cid=d.id,r=T.state(),rid=r.run?.id;
    // Spielrunde: gezeigt wird nur, wer es vor dem Start eingeschaltet hat, dann ohne weitere Nachfrage
    const sofort=r.run?.spiel===true;if(sofort&&!r.run?.opt?.zeigen)return;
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
    if(sofort&&r.run.opt.duellKm)place.duellKm=()=>active()?{p_lauf:rid,p_meter:Math.max(0,Math.round(T.state().run.preview||0))}:{};
    instrument.after(place);
    window.svGeradeHier(place,account,'laufaktiv',cid,active);
    if(sofort)gleichZeigen(place,active);
  }
  // Entwürfe bleiben nur während desselben Bildschirmaufbaus im Speicher.
  function keepReplies(root,owner,round,tab,viewOwner){
    const old=root.firstElementChild?.rcMenu;
    if(!owner||owner!==viewOwner||old?.owner!==owner||old.round!==round||old.tab!==tab)return;
    const drafts=new Map();
    for(const input of root.querySelectorAll('.rc-comment input[name]')){
      drafts.set(input.name,{value:input.value,open:input.closest('details').open});
    }
    if(!drafts.size)return;
    return ()=>{
      for(const input of root.querySelectorAll('.rc-comment input[name]')){
        const draft=drafts.get(input.name);
        if(!draft)continue;
        input.value=draft.value;
        input.closest('details').open=draft.open;
      }
    };
  }
  function render(){
    if(!dlg?.open||!d||dlg.querySelector('.p696-sheet[open]'))return;
    stopLesefeed();
    const previousDeck=tab==='locker'?dlg.querySelector('.rc-deck')?.selectedPack?.():null;
    const previousRun=dlg.querySelector('[data-run-presence]'),oldPulse=dlg.querySelector('.p696-herz');
    if(d.jugendschutz){
      oldPulse?.stop?.();
      dlg.innerHTML='<header><button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></header><div class="p696-body"><p>Die Laufchallenge ist für Erwachsene. Deinen eigenen Lauf kannst du im Jugendbereich festhalten.</p></div>';
      return;
    }
    const member=d.teilnahme&&d.darf;
    const browsing=!offline&&clubBesuch();
    // 0.99.680: Spielrunden haben eine eigene Hülle nach dem UI-Konzept (spielschicht.js). Nichts aus Alberts Kopf und Reitern.
    const spiel=spielRunde()&&typeof P696Spiel!=='undefined'&&!!P696Spiel.seite;
    dlg.classList.toggle('p696spiel',spiel);
    // 0.99.600 Spielschicht Stufe 2: In Spielrunden steht an der Stelle des Lockers die Tabelle (Gold).
    const tabs=offline?[['lauf','Laufen']]:views.map(v=>v[0]==='locker'&&spielRunde()?['tabelle','Tabelle']:v).filter(([id])=>(id==='team'||member||browsing)&&!(id==='tabelle'&&!member));
    const pack=!offline&&member&&!d.jugendschutz,manage=!offline&&d.admin;
    const pages={team:dashboard,lauf:tracker,pack:planner,puls:feed,profil:profile,locker:inventory,admin:management,tabelle:()=>''};
    if(spiel&&offline)tab=tab==='team'?'team':'lauf';
    else if(spiel){if(!P696Spiel.reiter(d).erlaubt.includes(tab))tab='team';}
    else if(!tabs.some(([id])=>id===tab)&&!(tab==='pack'&&pack)&&!(tab==='admin'&&manage))tab=tabs[0][0];
    const toolbar=(id,title)=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+title+'</button>';
    const secondary=tabs.filter(([id])=>['profil','puls'].includes(id));
    const shortcuts=tab==='locker'&&locker&&member?
      (currentWeekGoals().length?action('lockerbereich/collection','Wochenitems'):'')+
      (d.abzeichen?.length||locker.stufen?.length||locker.trophaeen?.length?action('lockerbereich/trophies','Trophäen'):''):'';
    const more=shortcuts+secondary.map(([id,label])=>toolbar(id,label)).join('')+(pack?toolbar('pack','Gemeinsam laufen'):'')+(manage?toolbar('admin','Spielleitung'):'');
    const scroll=dlg.querySelector('.p696-body')?.scrollTop||0;
    const profilOffen=tab==='profil'&&viewOwner===me()&&dlg.open
      ?[...dlg.querySelectorAll('.rc-profil-mehr[open],.rc-profil-freigaben[open]')].map(el=>el.matches('.rc-profil-mehr')?'.rc-profil-mehr':'.rc-profil-freigaben'):[];
    const offeneUhr=dlg.querySelector('[data-uhr-menue][open]')?.dataset.uhrMenue;
    dlg.style.setProperty('--week-trail',trailColor());
    if((tab==='team'||tab==='lauf')&&!offline)teamTicker();
    // Offene Blätter (Eintragen, Pack, Duell) bleiben beim Neuzeichnen stehen, sonst verschwinden sie mitten im Tippen
    if(spiel){[...dlg.childNodes].forEach(n=>{if(!(n.nodeName==='DIALOG'&&n.open))n.remove();});dlg.insertAdjacentHTML('afterbegin',spielHuelle());if(offline&&laedt)dlg.querySelector('.p696sp-zurueck')?.remove();}
    else {
      const header='<header><span class="p696-brand"><i aria-hidden="true"></i>696 RUN CLUB</span><div class="p696-tools">'+(more?'<details class="rc-options"><summary aria-label="Mehr"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></summary><div>'+more+'</div></details>':'')+'<button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></div></header>';
      const content='<p id="p696note" role="status">'+esc(notice)+'</p><div class="p696-body"><form novalidate>'+(browsing&&['lauf','locker','profil'].includes(tab)?clubEinstieg(tab):(pages[tab]||dashboard)())+'<div data-gemeinsam-slot>'+(!offline?gemeinsamHtml(tab,d):'')+'</div></form>'+
      (!offline&&(member||(tab==='admin'&&manage))&&typeof P696Club!=='undefined'?P696Club.html(tab,d):'')+(!offline&&typeof P696Spiel!=='undefined'?P696Spiel.html(tab,d):'')+'</div>'+
      '<nav aria-label="Laufchallenge">'+tabs.filter(([id])=>!['profil','puls'].includes(id)).map(([id,t])=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+icon(id)+esc(t)+'</button>').join('')+'</nav>';
      // Ein GPS-Update darf den Menüknopf unter dem Finger nicht ersetzen.
      const head=dlg.firstElementChild,owner=me();
      const restoreReplies=keepReplies(dlg,owner,d.id,tab,viewOwner);
      const same=head?.rcMenu;
      if(same&&same.owner===owner&&owner===viewOwner&&same.round===d.id&&same.tab===tab&&same.header===header){
        while(dlg.lastChild!==head)dlg.lastChild.remove();
        dlg.insertAdjacentHTML('beforeend',content);
      }else{
        dlg.innerHTML=header+content;
        dlg.firstElementChild.rcMenu={owner,round:d.id,tab,header};
      }
      restoreReplies?.();
    }

    if(tab==='locker')bindPackDeck(previousDeck);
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
            const start=dlg.querySelector('[data-go="start"]');if(start&&!spiel)start.textContent='GPS aktivieren und loslaufen';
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
    stopPrivate?.();stopPrivate=null;
    if(tab==='admin'&&privateWinter())privateRun(dlg.querySelector('[data-private-run]'));
    if(tab==='admin'&&d?.admin&&!offline)winterProbe(dlg.querySelector('.wrDemo'));
    const uhrMenue=dlg.querySelector('[data-uhr-menue]');
    for(const selector of profilOffen){
      const section=dlg.querySelector(selector);
      if(section)section.open=true;
    }
    if(offeneUhr&&offeneUhr===uhrMenue?.dataset.uhrMenue)uhrMenue.open=true;
    dlg.querySelector('.p696-body').scrollTop=scroll;
    dlg.querySelector('form').onsubmit=e=>e.preventDefault();
    if(!offline&&((d.teilnahme&&d.darf)||(tab==='admin'&&d.admin))&&typeof P696Club!=='undefined')P696Club.bind(dlg,d,refresh,msg);
    else if(typeof P696Live!=='undefined')P696Live.bind(dlg,{...d,pack:false});
    // 0.99.590 Spielschicht Stufe 1: Eintragen, Verlauf, Melden, Spielleitung (spielschicht.js)
    laufSensor(oldPulse);siegelStart(dlg);
    if(spiel&&member&&tab==='lauf'&&typeof P696Laufpost!=='undefined')P696Laufpost.challenge?.(dlg,d);
    if(!offline&&typeof P696Spiel!=='undefined')P696Spiel.bind(dlg,d,refresh,msg,()=>{render();live();});
    if(!offline){
      gemeinsamBinden(dlg,d,refresh);
      if(member&&!d.jugendschutz&&tab==='lauf')mountRunPresence(previousRun);
      if(spiel&&tab==='lauf')void standortZeigen();
      if(member&&!d.jugendschutz&&window.svSportFeed&&!spiel){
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
      if(browsing&&!spiel&&tab==='puls')lesefeed(dlg.querySelector('[data-lesefeed]'),d.id);
      // Spielrunden (0.99.732): keine Laufbilder und keine Foto-Hinweise der alten Laufpost mehr
      if(member&&!spiel&&typeof P696Laufpost!=='undefined')P696Laufpost.mount(dlg,d,tab,refresh,msg,rewardPhoto);
    }
  }
  // 0.99.680 Hülle der Spielrunde: Seiten aus spielschicht.js, Aufzeichnen und Profil von hier, Leiste Start, Verlauf, Squad, Tabelle, Karten
  function localClub(){
    const saved=T.state().run;
    const label=saved?.c===d.id?(T.state().active?'Zurück zu deinem Lauf':'Gespeicherten Lauf ansehen'):saved?'Zum offenen Lauf':'Laufen';
    return '<div class="p696sp p696sp-seite" data-local-club>'+P696Spiel.kopfSeite('club')+
      '<p class="p696sp-leise" role="status">'+(navigator.onLine?'Tabelle gerade nicht erreichbar.':'Offline · Die Tabelle aktualisiert sich bei Verbindung.')+'</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-go="tab/lauf">'+label+'</button>'+
      action('club-retry','Erneut laden')+'</div>';
  }
  function spielHuelle(){
    const rr=P696Spiel.reiter(d),haupt=(season.belohnungen||[]).find(r=>r.haupt)||(season.belohnungen||[])[0];
    const extra={ziel:{siegel:etappen696(d.stand),fest:d.stand?.fest696,meter:d.stand?.meter,ziel:d.stand?.ziel||d.ziel,titel:haupt?.titel||''}};
    let inhalt;
    if(offline&&tab==='team')inhalt='<form novalidate>'+localClub()+'</form>';
    else if(tab==='lauf')inhalt=P696Spiel.kopfSeite('lauf')+'<form novalidate class="p696sp-altseite">'+tracker()+'</form>';
    else if(tab==='profil')inhalt='<form novalidate>'+spielProfil()+'</form>';
    else if(tab==='admin')inhalt='<form novalidate>'+P696Spiel.seite('admin',d,extra)+(d.admin?'<details class="p696sp-verwaltung p696sp-altseite"><summary>Runde verwalten</summary>'+management()+'</details>':'')+'</form>'+
      (d.admin&&typeof P696Club!=='undefined'?'<div class="p696sp-altseite">'+P696Club.html('admin',d)+'</div>':'');
    else inhalt='<form novalidate>'+P696Spiel.seite(tab,d,extra)+'</form>';

    const leiste=!offline&&rr.nav.length&&!['lauf','admin'].includes(tab);
    return '<p id="p696note" role="status">'+esc(notice)+'</p><div class="p696-body">'+inhalt+'</div>'+
      (leiste?'<nav aria-label="696 Run Club">'+rr.nav.map(([id,t,ic])=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+ic+'<span>'+esc(t)+'</span></button>').join('')+'</nav>':'');
  }
  function spielProfil(){
    const name=window.__SVBC_USER?.name||window.SVBC?.user?.name||'';
    const k=(titel,inhalt)=>'<div class="p696sp-k"><p class="p696sp-lbl">'+titel+'</p>'+inhalt+'</div>';
    const freigaben=d.jugendschutz?'<p>Deine Laufdaten und dein Foto bleiben für andere Teilnehmer verborgen.</p>':
      check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',d.teilen)+check('foto','Mein Profilfoto im Teamfeed zeigen und dort eigene Fotos ermöglichen',d.foto)+check('pack','Gemeinsame Strecken abgleichen',d.pack)+
      '<input type="hidden" name="wochenziel" value="'+esc(d.wochenziel||0)+'">'+action('einstellungen','Speichern');
    // Dein Bereich (Lukas, 23.12.2026): alles zur Person an einem Ort, als Zeilen statt unterstrichener Links
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{};
    const zeile=(attr,titel,text)=>'<button type="button" class="p696sp-zeilenknopf" '+attr+'><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
    const zeilen=(sp.teilnahme?zeile('data-spiel="regeln"','Regeln und Chancen','Bronze bis Legende · Welches Pack bekomme ich?'):'')+
      (sp.teilnahme&&!sp.vorbei?zeile('data-spiel="krank"',sp.pause?'Wieder fit melden':'Krank melden',sp.pause?'Eintragen und Packs gehen wieder':'Pausieren, ohne Duell und Wochenziel zu verlieren'):'')+
      (st.spielleitung?zeile('data-go="tab/admin"','Spielleitung','Einträge prüfen und die Runde leiten'):'');
    if(st.vorschau)return '<div class="p696sp p696sp-seite p696sp-profil">'+P696Spiel.kopfSeite('profil',profilVon)+k('Angemeldet als',esc(name))+'<div class="p696sp-zeilen">'+zeilen+'</div><details class="p696sp-k"><summary>Testpack &amp; Sammlung</summary><div data-privat696></div></details></div>';
    const mitteilungen=P696Spiel.mitteilungsZeile?.(d)||'';
    const optionen='<details class="rc-profil-mehr"><summary><span aria-hidden="true"></span>Einstellungen</summary>'+
      (mitteilungen?'<div class="p696sp-k rc-mitt">'+mitteilungen+'</div>':'')+k('Meine Sportuhr',uhrEinstellung())+
      k('Deine Daten','<p class="p696sp-leise">Du kannst alle Daten dieser Runde herunterladen. Wer austritt, verliert Einheiten, Nachweise, Gold und Karten dieser Runde.</p>'+action('export','Meine Daten exportieren')+action('austreten','Teilnahme und Daten löschen'))+'</details>';
    return '<div class="p696sp p696sp-seite p696sp-profil">'+P696Spiel.kopfSeite('profil',profilVon)+
      '<div class="rc-profil-konto">'+(name?'<b>'+esc(name)+'</b>':'')+optionen+'</div>'+
      (zeilen?'<div class="p696sp-zeilen">'+zeilen+'</div>':'')+
      '<div class="p696sp-k rc-profil-zugriff">'+(P696Spiel.fotoZeile?.(d)||'')+
      '<details class="rc-profil-freigaben"><summary>Freigaben</summary>'+freigaben+'</details></div></div>';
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
  const paceEligible=r=>Number.isFinite(r.meter)&&r.meter>=5000&&Number.isFinite(r.zeit)&&r.zeit>0;
  function checkedSplits(r){
    if(!Array.isArray(r.splits)||!Number.isFinite(r.meter)||!Number.isFinite(r.zeit))return [];
    const rows=[];
    let last=0,elapsed=0;
    for(const point of r.splits){
      if(!Array.isArray(point))return [];
      const [n,t]=point;
      if(n===0&&t===0&&last===0)continue;
      if(!Number.isInteger(n)||n<=last||n*1000>r.meter||!Number.isFinite(t)||t<=elapsed||t>r.zeit)return [];
      rows.push([n,t,n===last+1?t-elapsed:null]);
      last=n;elapsed=t;
    }
    return rows;
  }
  function rankTime(r,target){
    if(!paceEligible(r)||r.meter<target*1000)return null;
    if(r.meter===target*1000)return r.zeit;
    const split=new Map([[0,0]]);
    let best=Infinity;
    for(const [n,t] of checkedSplits(r)){
      if(split.has(n-target))best=Math.min(best,t-split.get(n-target));
      split.set(n,t);
    }
    return Number.isFinite(best)?best:null;
  }
  function ownHighlights(){
    const runs=verified(),distance=runs.reduce((v,r)=>v+r.meter,0),seconds=runs.reduce((v,r)=>v+r.zeit,0);
    const longest=runs.reduce((best,r)=>!best||r.meter>best.meter?r:best,null);
    const paceRuns=runs.filter(paceEligible);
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
    const trophies=(recap.abzeichen||[]).map(b=>'<li class="p696-threadRow">'+emblem(b.titel,trophyTier(b))+esc(challengeLabel(b.titel))+' · '+esc(trophyTier(b)||'Sammlung')+' · '+fmt(b.anzahl)+'×</li>').join('');
    const won=(season.belohnungen||[]).filter(r=>r.freitag).map(r=>'<li class="p696-threadRow">'+emblem('gift')+esc(r.titel)+' · '+km(r.meter)+' km</li>').join('');
    const list=(name,rows,empty)=>'<details><summary>'+name+'</summary>'+(rows?'<ul>'+rows+'</ul>':'<p>'+empty+'</p>')+'</details>';
    return section('Teamrückblick','<div class="p696-stats">'+stat(km(team.meter),'Mannschaftskilometer')+stat(fmt(team.anzahl),Number(team.anzahl)===1?'bestätigter Lauf':'bestätigte Läufe')+stat(fmt((team.zeit||0)/60,0),Number(Math.round((team.zeit||0)/60))===1?'Trainingsminute':'Trainingsminuten')+stat(fmt(team.teamlaeufe),Number(team.teamlaeufe)===1?'Lauf mit Wolfpack-Abschnitt':'Läufe mit Wolfpack-Abschnitt')+stat(fmt(team.aktive),Number(team.aktive)===1?'aktiver Teilnehmer':'aktive Teilnehmer')+'</div>'+
      (d.jugendschutz?'':'<h4>Hall of Fame</h4><p>Diese Wertungen umfassen freigegebene Läufe von Erwachsenen. Gleichstände teilen den Platz.</p><dl class="p696-hall">'+awards.map(([name,v])=>'<dt>'+name+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+(spielRunde()?'':list('Weekly MVPs',weekly,'Keine freigegebene Wochenwertung.'))+list('Erreichte Abzeichen',trophies,'Keine freigegebenen Abzeichen.'))+
      list('Mannschaftsmeilensteine',milestones,'Noch kein Meilenstein erreicht.')+list('Freigeschaltete Belohnungen',won,'Keine Belohnung freigeschaltet.')+action('recap/16:9','Mannschaftsübersicht 16:9 speichern'));
  }
  function personalRecap(){
    if(!season.beendet)return '';
    const s=ownHighlights(),badges=trophiesForSeason(),longest=s.longest;
    return section('Dein Saisonrückblick','<div class="p696-stats">'+stat(km(s.distance),'eigene Kilometer')+stat(s.runs.length,Number(s.runs.length)===1?'bestätigter Lauf':'bestätigte Läufe')+stat(fmt(s.seconds/60,0),Number(Math.round(s.seconds/60))===1?'Trainingsminute':'Trainingsminuten')+stat(s.activeDays,Number(s.activeDays)===1?'Lauftag':'Lauftage')+'</div>'+
      (longest?'<p>Längster Lauf · '+km(longest.meter)+' km am '+niceDay(day(longest.am))+'.</p>':'<p>Für dich wurde in dieser Challenge kein Lauf bestätigt.</p>')+
      (s.bestPace?'<p>Beste Pace ab 5 km · '+clock(s.bestPace)+' min/km.</p>':'')+
      (s.pack?'<p>'+km(s.pack)+' km bist du im Wolfpack gelaufen.</p>':'')+
      (badges.length?'<p class="p696-threadRow">'+emblem(badges[0].titel,trophyTier(badges[0]))+badges.length+' erreichte Abzeichen · zuletzt '+esc(badges[0].titel)+'.</p>':''));
  }
  function levelPanel(){
    if(spielRunde())return '';
    const xp=(locker?.konto||[]).reduce((sum,entry)=>sum+Number(entry.xp||0),0);
    const idx=Math.max(0,levelSteps.filter(v=>v<=xp).length-1),next=levelSteps[idx+1],base=levelSteps[idx];
    return '<section class="p696-level"><div class="p696-level-number rc-level" aria-hidden="true">'+String(idx+1).padStart(2,'0')+'</div><div><small>Level '+(idx+1)+'</small><h3>'+levelNames[idx]+'</h3>'+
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
  function etappen696(stand){
    if(!stand?.etappe696||!Number.isFinite(stand.meter))return '';
    const m=stand.meter,ziele=[696000,996000,1896000],namen=['Bronze','Silber','Gold'];
    const fertig=ziele.filter(z=>m>=z).length;
    return '<div class="p696-siegel" data-erreicht="'+fertig+'">'+ziele.slice(0,fertig+1).map((z,i)=>
      '<span class="'+(i<fertig?'erreicht':i===fertig?'naechste':'')+'"><b>'+['696','996','1.896'][i]+'</b>'+namen[i]+(i<fertig?' ✓':'')+'</span>').join('')+'</div>';
  }
  function siegelStart(el){
    const row=el?.querySelector('.p696-siegel'),n=Number(row?.dataset.erreicht);
    if(!n||!me()||document.hidden||!row.getClientRects().length)return;
    try{
      const k='sv696/etappen26/'+me();
      if(Number(localStorage.getItem(k))>=n)return;
      localStorage.setItem(k,String(n));
      row.children[n-1].classList.add('neu');
    }catch{}
  }
  function closeDeskDrawer(){
    const drawer=dlg?.querySelector('[data-spiel-karten] .rc-drawer[open]');
    if(!drawer)return false;
    drawer.open=false;return true;
  }
  function challengeStand(runde,stand){
    if(!stand||!runde?.spiel||!(Date.parse(runde.start)>Date.now()))return stand;
    return {meter:0,ziel:runde.id==='00000000-0696-4000-8000-000000000002'?696000:stand.ziel};
  }
  function teamZahl(stand){
    if(!stand||!Number.isFinite(stand.meter)||!(stand.ziel>0))return '<p>Der Kilometerstand ist gerade nicht verfügbar.</p>';
    const meter=stand.meter,ziel=stand.ziel,prozent=Math.min(100,Math.floor(meter*1000/ziel)/10);
    return (stand.stufe?'<small class="p696-etappe">Stufe '+esc(stand.stufe)+'</small>':'')+
      '<div class="p696-total">'+fmt(Math.floor(meter/10)/100,2)+' <small>km</small></div>'+
      '<p>von '+km(ziel)+' Mannschaftskilometern</p><progress max="100" value="'+prozent+'" aria-label="Gemeinsames Laufziel"></progress>'+
      '<small class="p696-proz" style="--run-pct:'+prozent+'%">'+fmt(prozent,1)+' %'+(meter>=ziel?' · Ziel erreicht':'')+'</small>'+etappen696(stand)+duellHtml(stand)+serieHtml(stand);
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
  function farbe(el,stand){if(el)el.dataset.laufstufe=String(stand?.etappe696||stand?.stufe||1);}
  let homeModel=null;
  const socialAnsichten=new WeakMap();
  function gemeinsamHtml(view,stand){
    if(view==='home'&&stand?.spiel)return '';
    return typeof P696Gemeinsam==='undefined'?'':P696Gemeinsam.html(view,stand);
  }
  // In Spielrunden zeigt der Club diese alten Bestenlisten nicht, und auf der Startseite im Bereich Gesundheit ist ihr Platz ausgeblendet.
  // Der Abruf ist der teuerste der App (am Ende einer vollen Runde über eine Sekunde, alle 15 Sekunden): nur holen, wenn ihn jemand sieht.
  function gemeinsamGesehen(stand){
    if(!stand?.spiel)return true;
    return !(dlg?.open&&d?.id===stand.id)&&document.getElementById('panel-home')?.dataset.bereich!=='gesundheit';
  }
  async function gemeinsamLaden(stand){
    if(!gemeinsamGesehen(stand))return;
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
        const [rawStand]=await Promise.all([rpc('p696_teamstand',{c:id}),gemeinsamLaden(model).catch(()=>{})]);
        const stand=challengeStand(model,rawStand);
        if(me()!==uid||!navigator.onLine)return;
        if(!stand){if(banner?.dataset.challenge===id)void recheckHome();if(club?.id===id&&d===club&&dlg?.open)await refresh(id);continue;}
        if(!Number.isFinite(stand.meter)||!(stand.ziel>0))continue;
        if(banner?.isConnected&&banner.dataset.challenge===id&&queuedHome!==uid&&banner.dataset.role===role()){
          const n=banner.querySelector('.p696-teamzahl');if(n&&JSON.stringify(homeModel?.stand)!==JSON.stringify(stand))n.innerHTML=teamZahl(stand);
          if(homeModel)homeModel.stand=stand;
          farbe(banner,stand);
          if(model)gemeinsamAnsicht(banner,'home',model,recheckHome);
        }
        if(club?.id===id&&dlg?.open&&d===club&&viewOwner===uid){
          const alt=d.stand;d.stand=stand;
          if(dlg.querySelector('[data-mannschaftsziel]')&&tab==='team'&&
            (stand.meter!==alt?.meter||stand.ziel!==alt?.ziel||stand.fest696!==alt?.fest696)){
            const neu=document.createElement('template');neu.innerHTML=spielHuelle();
            const ziel=neu.content.querySelector('[data-mannschaftsziel]');
            if(ziel){
              const prev=dlg.querySelector('[data-mannschaftsziel]');
              const runners=prev.querySelector('[data-unterwegs]');
              if(runners)ziel.querySelector('[data-unterwegs]')?.replaceWith(runners);
              ziel.open=prev.open;
              const focused=prev.contains(document.activeElement);
              prev.replaceWith(ziel);
              if(focused)ziel.querySelector('summary').focus({preventScroll:true});
            }
            siegelStart(dlg);
          }
          farbe(dlg,stand);gemeinsamAnsicht(dlg,tab,d,refresh);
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
  const boxTier=b=>({gold:'gold',silber:'silber',silver:'silber'})[String(b.stufe).toLowerCase()]||'bronze';
  function dashboard(){
    const t=d.team||{},stand=d.stand,remaining=stand?km(Math.max(0,stand.ziel-stand.meter)):'…',days=Math.max(0,(Date.parse(d.ende)-Date.now())/864e5);
    const bereit=d.teilnahme&&d.darf&&!d.jugendschutz?(locker?.boxen||[]).filter(b=>b.gueltig&&!b.offen):[];
    const deck=bereit.map(b=>'<button type="button" class="rc-drop" data-go="oeffnen/'+esc(b.id)+'"><span class="p696sp-foil '+boxTier(b)+'" aria-hidden="true"></span><span><small>'+esc(b.stufe)+' · '+esc(b.herkunft||'Laufchallenge')+'</small><strong>Pack öffnen</strong></span><i aria-hidden="true">→</i></button>').join('');
    let h=deck?'<div class="rc-drops" aria-label="Offene Packs">'+deck+'</div>':'';
    h+='<article class="rc-race"><small>696 RUN CLUB</small><h2>Laufchallenge</h2>'+(stand&&(d.darf||d.admin)?'<b>'+km(stand.meter)+' km</b><span> von '+km(stand.ziel)+' km</span>':'')+'</article>';
    const weitere='<details class="rc-more"><summary>Mehr zur Challenge</summary>'+((d.darf||d.admin)?teamAnzeige(stand):'')+
      ((d.wahl||[]).length>1?select('Runde','challenge',d.wahl.map(k=>[k.id,challengeLabel(k.name)]),d.id)+action('wechsel','Runde öffnen'):'')+'</details>';
    if(d.teilnahme&&!d.darf)return h+section('Deine Teilnahme','<p>Deine Teilnahme ist derzeit gesperrt. Du kannst deine eigenen Daten exportieren oder löschen.</p>'+action('export','Meine Daten exportieren')+action('austreten','Teilnahme löschen'));
    if(!d.teilnahme){
      h+=weitere;
      if(clubBesuch()){
        h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>')+rewards()+
          '<div class="p696-actions">'+(d.darf&&Date.now()<Date.parse(d.ende)?action('tab/lauf','Zum Laufstart',true):'')+action('tab/puls','Zum Teamtreff')+action('tab/profil','Mein Laufprofil')+'</div>';
        return h;
      }
      h+=beitritt();
      return h;
    }
    const runAction=T.state().run?action('tab/lauf','Zum offenen Lauf',true):Date.now()>Date.parse(d.ende)?action('tab/profil','Meine Läufe ansehen',true):action('tab/lauf','Zum Laufstart',true);
    const invites=typeof P696Club==='undefined'?0:(d.treffen||[]).filter(t=>!t.dabei&&P696Club.round?.(d,t.id)?.eingeladen).length;
    h+='<div class="rc-run-actions">'+runAction+(!d.jugendschutz&&activePeriod(d)&&invites?action('tab/pack',invites+(invites===1?' Einladung':' Einladungen')):'')+'</div>';
    if(!d.jugendschutz)h+=podium();
    h+='<details class="rc-more"><summary>Meine Woche &amp; Team</summary>'+personalWeek()+weekChart()+
      '<div class="p696-stats">'+stat(fmt(t.aktive),'aktive Spieler')+stat(fmt(t.anzahl),'bestätigte Läufe')+stat('<span data-laufrest>'+remaining+'</span>','km bis zum Ziel')+stat(fmt(Math.ceil(days)),'Tage übrig')+'</div>';
    h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>');
    h+=Date.now()>Date.parse(d.ende)?'</details>'+rewards()+seasonRecap():rewards()+seasonRecap()+'</details>';
    return h+weitere;
  }
  function beitritt(){
      if(d.jugendschutz)return '';
      // 0.99.610 Stufe 3: In Spielrunden meldet man sich mit der Einwilligung 696-2 im Club an (spielschicht.js), nie über den alten Weg.
      if(spielRunde())return tab==='team'?'':section('Winterrunde','<p>Die Anmeldung findest du im Club.</p>'+action('tab/team','Zum Club',true));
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
  // Compare only confirmed runs in this account and challenge. Keep ambiguous
  // or interrupted workouts available for manual review and the server check.
  function laufAbgleich(row,history){
    const start=Date.parse(row.beginn),end=Date.parse(row.ende);
    if(row.indoor||!(end>start)||!(row.meter>0))return null;
    const matches=(history||[]).filter(r=>r.quelle==='gps'&&r.status==='verified'&&!r.indoor&&r.meter>0&&r.zeit>0&&
      Math.abs(r.zeit*1000-(end-start))<=Math.min(120000,(end-start)*0.1)&&
      sameWorkout(row,{beginn:r.am,ende:new Date(Date.parse(r.am)+r.zeit*1000)}));
    if(matches.length!==1)return null;
    const gps=matches[0].meter;
    return {gps,gleich:Math.abs(gps-row.meter)<=row.meter*0.05};
  }
  // Zwei Quellen können dieselbe Trainingseinheit mit verschiedenen IDs liefern.
  function sameWorkout(a,b){
    const from=Date.parse(a.beginn),to=Date.parse(a.ende);
    const start=Date.parse(b.beginn),end=typeof b.ende==='string'?Date.parse(b.ende):+b.ende;
    const overlap=Math.min(to,end)-Math.max(from,start);
    return overlap>0&&Math.abs(from-start)<=60000&&Math.abs(to-end)<=120000&&
      overlap>=.9*Math.max(to-from,end-start);
  }
  function uhrQuellen(){
    const os=window.Capacitor?.getPlatform?.();
    if(os==='ios')return 'Über Apple Health lesen wir von Apple aufgezeichnete Lauftrainings mit Distanz, etwa von der Apple Watch. Schritte allein reichen nicht.';
    if(os==='android')return 'Auch ohne Uhr kannst du mit einer unterstützten Handy-App aufnehmen. Über Health Connect lesen wir aktiv aufgezeichnete Läufe aus Samsung Health, Fitbit und Google Fit mit Distanz.';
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
    const offen=anleitungOffen(),watchConfig=autoOption(me(),d.id),aktiv=!!watchConfig,watch=!!T.bridge('Project696Health');
    const native=T.bridge('Project696Gps')||T.bridge('BackgroundGeolocation');
    const einmal=typeof navigator.geolocation?.getCurrentPosition==='function';
    const gps=!!native||einmal&&typeof navigator.geolocation?.watchPosition==='function';
    const geprueft=gpsGeprueft===setupKey(me(),d.id);
    const start=activePeriod(d)&&gps?(gpsPending===openGeneration?'<button type="button" class="p696-btn primary" disabled>Standort wird gesucht …</button>':action('start',geprueft?'Loslaufen':'GPS aktivieren und loslaufen',true)):'';
    const uhr=aktiv?'<details data-uhr-menue="'+esc(setupKey(me(),d.id)+'/'+tab)+'"><summary>'+(watchConfig.freeUnreadable?'Outdoor-Import pausiert':'Uhrenabgleich eingeschaltet')+'</summary>'+uhrEinstellung()+'</details>':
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
    const config=autoOption(me(),d.id),aktiv=!!config;
    const vorbei=Date.now()>=Date.parse(d.ende);
    let knoepfe=aktiv||vorbei?action('health',config?.review?'Aufnahmen vergleichen':'Frühere Läufe auswählen',!!config?.review):action('uhrverbinden','Sportuhr verbinden',true);
    if(aktiv)knoepfe+=action('autoaus','Uhrenabgleich ausschalten');
    if(config?.freeUnreadable)return '<p>Outdoor-Import pausiert. Der Free-Run-Verlauf ist nicht lesbar. Bitte die Spielleitung kontaktieren.</p>'+knoepfe;
    return (config?.review?'<p>Mögliche Doppelaufnahme. Vergleiche die Laufzeiten.</p>':'<p>'+uhrQuellen()+'</p>')+(aktiv&&!vorbei&&!config?.review?'<p>Neue Läufe werden beim Öffnen des Laufclubs abgeglichen.</p>':'')+knoepfe;
  }
  function pendingResult(){
    const row=queue.find(r=>lastReceipt.id?r.id===lastReceipt.id:
      r.data.quelle===lastReceipt.source&&r.data.beginn===lastReceipt.start);
    if(!row)return '';
    if(row.phase==='conflict'||row.abgelehnt)return '<article class="p696-result"><h3>Übertragung prüfen</h3><p>'+esc(row.error||'Der Lauf konnte nicht übernommen werden.')+'</p></article>';
    return '<article class="p696-result"><div class="p696-kicker">Im Ziel</div><h3>Lauf gespeichert</h3><p>Die Aufzeichnung liegt auf diesem Gerät und wartet auf die Übertragung.</p></article>';
  }
  const LOCAL_RUN_NOTICE='Auf diesem Gerät gesichert. Noch nicht übertragen.';
  function updateRunNotice(){
    if(notice===LOCAL_RUN_NOTICE&&lastReceipt?.owner===me()&&lastReceipt.c===d?.id&&
       T.receiptFor(lastReceipt.id,d.id))msg('Lauf übertragen.');
  }
  function receiptRun(){
    if(!lastReceipt||lastReceipt.owner!==me()||lastReceipt.c!==d?.id)return null;
    const id=T.receiptFor?.(lastReceipt.id,d.id);
    if(!id&&lastReceipt.id&&queue.some(r=>r.id===lastReceipt.id))return null;
    // Bei zwei Geräten kann die erste Quelle eine andere sein als die lokale.
    return (d.meine||[]).find(x=>id?x.id===id:
      x.quelle===lastReceipt.source&&Math.abs(Date.parse(x.am)-Date.parse(lastReceipt.start))<1000);
  }
  function tracker(){
    if(spielRunde()){
      // Nach dem Bestätigungsdialog ist der neue Stand bereits gezeichnet.
      // Ein weiteres GPS-Ereignis darf den Knopf unter dem Finger nicht ersetzen.
      lastLive=liveKey(T.state());
      return spTracker();
    }
    const {run,active,signal}=T.state();
    const same=!!run&&run.c===d.id;
    const ended=same&&!active&&Date.now()>=T.recordingLimit(run,d.ende);
    let h='<div class="p696-kicker">696 RUN CLUB</div><h2>'+(same?(active?'Unterwegs':ended?'Lauf beendet':'Lauf pausiert'):'Dein Lauf')+'</h2>';
    if(!run&&lastReceipt?.owner===me()&&lastReceipt.c===d.id){
      const match=receiptRun();
      if(match){
        const credited=match.status==='verified';
        h+='<article class="p696-result"><div class="p696-kicker">Im Ziel · '+stateLabel(match.status)+'</div><h3>'+km(match.meter)+' km</h3><p>'+esc(sources[match.quelle])+' · '+clock(match.zeit)+' in Bewegung'+(credited?' · '+fmt(Number(match.basis)+Number(match.bonus),2)+' Lauf-XP':'')+'</p>'+
          (match.status==='review'?'<p>Gespeichert. Die Spielleitung prüft den Lauf. Du musst ihn nicht erneut senden.</p>':'')+
          (!credited&&match.gruende?.length?'<p>'+esc(match.gruende.join(' · '))+'</p>':'')+
          (match.id?action('laufeintrag/'+match.id,'Lauf im Profil ansehen'):action('tab/profil','Zum Profil'))+'</article>';
      }else h+=pendingResult();
    }
    if(offline&&!laedt)h+='<p class="p696-offline">Offline · Gespeicherte Läufe werden mit der nächsten Verbindung übertragen.</p>';
    if(same){h+='<div id="p696route" class="p696-map-frame"></div><div class="p696-instrument"><span class="p696-state" role="status">'+(active?(run.data.punkte.length?'Aufzeichnung läuft':'Warte auf Standort'):ended?'Beendet':'Pausiert')+'</span><strong id="p696dist">'+km(run.preview)+'</strong> km<div id="p696live"></div></div>'+
      (active&&!T.bridge('Project696Gps')&&!T.bridge('BackgroundGeolocation')?'<p>'+(T.state().wach?'Das Display bleibt während des Laufs an.':'Lass das Display an.')+' Wechselst du die App oder sperrst das Handy, misst der Browser nicht und diese Zeit zählt nicht. Nach 15 Minuten ohne Bewegung endet dein Lauf von selbst.</p>':'')+
      (ended?'':'<p id="p696gps">'+esc(signal)+'</p>')+'<div class="p696-actions">'+(active?action('pausieren','Pause',true):ended?'':action('start','Fortsetzen',true))+(run.data.punkte.length>1?action('fertig',ended?'Lauf speichern':'Lauf beenden',ended):'')+(!active?action('verwerfen','Verwerfen'):'')+'</div>';
    }else if(run)h+='<p>Für eine andere Challenge ist noch ein Lauf geöffnet.</p>'+action('laufwechsel','Zum offenen Lauf',true);
    else if(!d.start||Date.now()<Date.parse(d.start)||Date.now()>Date.parse(d.ende))h+='<p>'+(!d.start?'Der Start steht noch nicht fest.':Date.now()<Date.parse(d.start)?'Start am '+date(d.start):'Der Aufzeichnungszeitraum ist beendet.')+'</p>';
    if(setupMoeglich()){
      h+=laufSetup();
      if(activePeriod(d))h+='<details class="p696-courses"><summary>Laufband</summary>'+(P696Devices.available()?'<p>Laufband mit Bluetooth: verbinden, dann misst die App mit.</p>'+action('band','Laufband verbinden'):'')+'<p>Ohne Bluetooth: Trag Strecke und Zeit selbst ein und mach ein Foto vom Display. Das zählt, sobald die Vereinsleitung es bestätigt hat.</p>'+action('handlauf','Laufband ohne Bluetooth eintragen')+'</details>'+courseGuide();
    }else if(!run&&d.teilnahme&&d.darf&&Date.now()>=Date.parse(d.ende))h+=section('Meine Sportuhr',uhrEinstellung());
    if(same||!run&&activePeriod(d))h+='<details class="p696-courses"><summary>Kilometerfeedback</summary>'+check('hoeren','Kilometer ansagen',inputCache.get('hoeren'))+check('vibrieren','Kurz vibrieren',inputCache.get('vibrieren'))+'</details>';
    return h+warteschlange();
  }
  function warteschlange(){
    if(spielRunde()){
      // Hier steht nur, was wirklich noch nicht übertragen ist. Doppeltes und zu Kurzes löscht der Abgleich selbst (tracker.js, sync).
      const offen=queue.filter(r=>!T.doppelt(r));if(!offen.length)return '';
      return '<section class="p696sp-warteliste" data-warteliste><h3>Noch nicht übertragen</h3>'+offen.map(r=>{const m=Number(r.preview||r.data.meter)||0;
        return '<div class="p696sp-k"><b>Lauf vom '+esc(date(r.data.beginn))+(m?' · '+km(m)+' km':'')+'</b><p>'+(r.abgelehnt||r.phase==='conflict'?'Der Server nimmt diesen Lauf nicht an: '+esc(r.error||'Grund unbekannt.'):'Er liegt sicher auf diesem Gerät und wird übertragen, sobald du Netz hast.')+'</p>'+
          (r.abgelehnt||r.phase==='conflict'?'<button type="button" class="p696sp-textknopf" data-go="entfernen/'+esc(r.id)+'">Von diesem Gerät löschen</button>':'')+'</div>';}).join('')+
        (offen.some(r=>r.phase==='queued')?action('sync','Jetzt übertragen'):'')+'</section>';
    }
    return !queue.length?'':section('Auf diesem Gerät',queue.map(r=>'<p>'+esc(date(r.data.beginn))+' · '+(r.phase==='conflict'?'Prüfung nötig · ':'')+esc(r.error||'Wartet auf Übertragung')+'</p>'+action('entfernen/'+r.id,'Lokalen Eintrag verwerfen')).join('')+(queue.some(r=>r.phase==='queued')?action('sync','Erneut übertragen'):''));
  }
  // Aufzeichnen in Spielrunden (510, Lukas 23.12.2026): keine Pause. Vor dem Start ein Blatt mit zwei Schaltern, unterwegs nur „Beenden“ mit Nachfrage,
  // danach das Ziel. Zeit = Ende minus Beginn, Lücken zählen mit der Luftlinie (E.strecke, maßgeblich ist p696_strecke auf dem Server).
  // Grenzen kommen aus den Spielwerten vom Server; offline gilt, was zuletzt auf diesem Gerät ankam.
  let spielwerte=null,werteHolen='';
  const werteKey=c=>'sv696/werte/'+c;
  function laufWerte(){
    if(spielwerte?.c===d.id)return spielwerte.w;
    let w={};try{w=JSON.parse(localStorage.getItem(werteKey(d.id)))||{};}catch(e){}
    const c=d.id,uid=me();
    if(!offline&&navigator.onLine&&werteHolen!==c){
      werteHolen=c;
      void rpc('p696_spiel',{c,aktion:'regeln',p:{}}).then(r=>{
        if(!r?.werte||uid!==me())return;
        spielwerte={c,w:r.werte};
        try{localStorage.setItem(werteKey(c),JSON.stringify(Object.fromEntries(['tempo_pruefen','einheit_meter','tempo_kurz_ab','tempo_lang_ab','tempo_kurz','tempo_lang','dauer_schnitt','dauer'].map(k=>[k,r.werte[k]]))));}catch(e){}
        live();vorherZeigen();
      }).catch(()=>{werteHolen='';});
    }
    return w;
  }
  const einheitMeter=()=>Number(P696Spiel.state?.(d)?.werte?.einheit_meter||laufWerte().einheit_meter)||3000;
  const messApp=()=>!!(T.bridge('Project696Gps')||T.bridge('BackgroundGeolocation'));
  // iPhone und iPad, auch die Vereins-App ohne eigenes GPS-Modul: gesperrt wird nicht gemessen
  const istIphone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||window.Capacitor?.getPlatform?.()==='ios'||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  const displayHinweis=()=>messApp()?'':/Android/i.test(navigator.userAgent)?'Lass das Display an. Gesperrt misst das Handy im Browser nicht.':'Lass das Display an. Das iPhone misst im Hintergrund nicht.';
  const zeilenKnopf=(go,titel,text)=>'<button type="button" class="p696sp-zeilenknopf" data-go="'+esc(go)+'"><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  const schalter=(name,titel,text,an)=>'<label class="p696sp-schalter"><span><b>'+esc(titel)+'</b><small>'+esc(text)+'</small></span><input type="checkbox" role="switch" name="'+name+'" '+(an?'checked':'')+'></label>';
  function spTracker(){
    const {run,active,signal,startet}=T.state(),same=run?.c===d.id;
    let h=offline&&laedt?'<p class="p696sp-leise klein" role="status">Deine Runde wird geladen.</p>':offline?'<p class="p696-offline">Offline. Gespeicherte Läufe werden mit der nächsten Verbindung übertragen.</p>':'';
    if(!run)h+=spErgebnis();
    if(same)h+=spLauf(run,active,signal,startet);
    else if(run)h+='<p>Für eine andere Runde ist noch ein Lauf geöffnet.</p>'+action('laufwechsel','Zum offenen Lauf',true);
    else if(!activePeriod(d))h+='<p>'+(!d.start?'Der Start steht noch nicht fest.':Date.now()<Date.parse(d.start)?'Start am '+date(d.start):'Der Aufzeichnungszeitraum ist beendet.')+'</p>';
    else h+=spBereit();
    return h+warteschlange();
  }
  function laufMenue(content,extra='',opened=false){
    return '<details class="rc-run-menu '+extra+'"'+(opened?' open':'')+'><summary aria-label="Laufoptionen"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary><section>'+content+'</section></details>';
  }
  function spBereit(){
    const gps=messApp()||typeof navigator.geolocation?.watchPosition==='function',uhr=autoOption(me(),d.id);
    const options='<div class="p696sp-zeilen">'+zeilenKnopf(uhr?(uhr.review&&!uhr.freeUnreadable?'health':'uhrblatt'):T.bridge('Project696Health')?'uhrverbinden':'uhrhilfe','Uhrenabgleich',uhr?(uhr.freeUnreadable?'Outdoor-Import pausiert':uhr.review?'Aufnahmen vergleichen':'Aktiv · Läufe vergleichen'):T.bridge('Project696Health')?'Health verbinden':'Uhr einrichten')+zeilenKnopf('bandblatt','Laufband','Mit Bluetooth oder mit einem Foto vom Display')+'</div>';
    return '<div id="p696hier" class="p696-map-frame p696sp-laufkarte wartet" data-hier></div>'+
      '<section class="p696-setup p696sp-bereit" aria-label="Lauf starten"><div id="p696vorher" class="p696sp-vorher" aria-label="Was dieser Lauf bringt">'+spVorher()+'</div>'+
        (gps?'<div class="rc-run-launch">'+action('start','Starten',true)+laufMenue(options)+'</div>':'<p>Zum Aufzeichnen brauchst du ein Handy mit GPS.</p>'+options)+
        '<p data-gps-access hidden role="status">Für die Laufstrecke in den Einstellungen unter Standort „Genau“ und „Beim Verwenden der App“ wählen.</p><p id="p696fix" role="status">'+esc(fixMessage)+'</p>'+
      '</section><div data-karte-fehlt hidden></div>'+(gps?'<div data-laufpuls></div>':'');
  }
  // Vor dem Start: Warnkasten zur Testphase mit Haken (Lukas, 23.12.2026: muss unübersehbar sein), zwei Schalter, ein Hauptknopf
  function startBlatt(){
    const uid=me(),key='sv696/ansage/'+uid,parallelKey='sv696/parallel/'+uid;let ansage=false;try{ansage=localStorage.getItem(key)==='1';}catch(e){}
    const iphone=istIphone()&&!messApp(),display=iphone?'':displayHinweis();  // Am iPhone steht der Satz im Warnkasten
    let parallel=false;try{parallel=localStorage.getItem(parallelKey)==='1';}catch(e){}
    const gruppe=d.id,wahl=an=>T.rpc('duell_wahl',{p_konto:uid,p_gruppe:gruppe,p_an:an},uid);
    let bereit=false,geaendert=false,gestartet=false;
    const sub=sheet('Vor dem Start','<label class="p696sp-parallel"><input type="checkbox" name="parallel" '+(parallel?'checked':'')+'><span><b>Ich nehme parallel auf</b><small>Starte auch auf der Uhr oder in einer zweiten Lauf-App. Reiche den Lauf nur einmal ein.</small></span></label>'+
      (display?'<div class="p696sp-plausi warn"><b aria-hidden="true">!</b><span>'+esc(display)+'</span></div>':'')+
      schalter('ansage','Kilometer ansagen','Mit Stimme und Vibration',ansage)+
      schalter('zeigen','Für andere sichtbar, solange ich laufe','Run Club sieht deinen Status, dein Duellgegner auch Live-km. Ohne Standort. Gilt für dein Konto.',false),async f=>{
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
        await T.start(offline?{...challenge,spiel:true}:challenge,{hear,vibrate:hear,zeigen:teilen,duellKm:teilen,grenze:laufWerte().tempo_pruefen});
      }finally{
        options.forEach(input=>input.disabled=false);
        sichtbar.disabled=!bereit;
      }
    },'Loslaufen');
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
    const haken=sub.querySelector('[name=parallel]'),los=sub.querySelector('button.primary'),stellen=()=>{los.disabled=!haken.checked;};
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
    if(!ble||typeof hzDirektPuls!=='function')return;
    let bound=run;
    const passt=()=>{
      const current=T.state().run;
      return allowed()&&(!bound||bound===current)&&eligible(current);
    };
    const root=hzDirektPuls(ble,passt);
    root.passt=passt;root.classList.add('p696-herz');
    root.querySelector('summary').textContent='Live-Puls · Bluetooth';
    slot.append(root);laufPulsSkala(root,run||root,owner);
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
    const drei='<div class="p696sp-laufdrei"><div><b id="p696zeit">'+clock(s)+'</b><span>Zeit</span></div><div><b id="p696schnitt">'+(schnitt?clock(schnitt):'0:00')+'</b><span>Ø min/km</span></div>'+
      (ziel?'<div><b>'+(m>=ab?'1':'0')+'</b><span>Einheit</span></div>':'<div><b id="p696jetzt">'+(tempoAktuell(run,active)?clock(run.instant):'--:--')+'</b><span>min/km jetzt</span></div>')+'</div>';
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
      let unten;
      if(m<100||run.data.punkte.length<2)unten=pruef('warn','Nichts aufgezeichnet. Es wird nichts gespeichert und nichts geht in die Prüfung.')+'<button type="button" class="p696-btn primary p696sp-haupt" data-go="leer">Schließen</button>'+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Stattdessen Screenshot eintragen</button>';
      else unten=(schnell?pruef('warn','Auffällig schnell. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):b&&b.gemessen<100?pruef('warn','Zu wenig am Stück gemessen. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):
          m<ab?pruef('warn','Zählt für deine Kilometer. Als Einheit zählt ein Lauf ab '+km(ab)+' km.'):pruef('ok','Plausibel: Tempo und Strecke passen. Der Lauf zählt sofort.'))+
        (b?.bruecken?'<p class="p696sp-leise klein">'+(b.bruecken===1?'Eine Lücke':b.bruecken+' Lücken')+' ohne Messung, als gerade Linie gezählt.</p>':'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-go="fertig">'+(m<ab?'Trotzdem speichern':'Speichern')+'</button>'+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Falsch aufgezeichnet</button><button type="button" class="p696sp-textknopf" data-go="verwerfen">Verwerfen</button>';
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
    const text=clock(run.moving||0)+' in Bewegung · '+tempo+(run.preview?' · Ø '+clock(run.moving*1000/run.preview)+' min/km':'');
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
    dlg.querySelector('#p696schnitt').textContent=m>50&&s?clock(s*1000/m):'0:00';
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
  let karteAngefragt=null;
  function karteFehlt(p){
    const da=karteAngefragt&&Math.abs(karteAngefragt[0]-p[0])<.1&&Math.abs(karteAngefragt[1]-p[1])<.15;
    return da?'<p class="p696sp-hinweis" role="status">Karte angefragt. Sie kommt meist in wenigen Minuten.</p>':
      '<button type="button" class="p696sp-zeilenknopf" data-go="karteanfragen" data-lat="'+p[0].toFixed(3)+'" data-lon="'+p[1].toFixed(3)+'"><span><b>Karte für deine Gegend anfordern</b><small>Regionalkarte aktuell nicht verfügbar.</small></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }
  // Karte zeigen: eigene Laufkarte, wenn es für den Ort eine Region gibt, sonst die Ortskarte mit Spur und „Karte anfragen“
  async function karteZeigen(host,o){
    if(!host)return;
    const p=o.punkt||o.segmente?.flat().at(-1);
    if(!p)return;
    const request=host.__rcDrawRequest={};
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
    if(!host.isConnected||request!==host.__rcDrawRequest)return;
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
        const covered=spur&&host.querySelector('.run-map[data-coverage="full"]');
        if(covered)fehlt.hidden=true;
        else if(fehlt.hidden){fehlt.hidden=false;fehlt.innerHTML=karteFehlt(p);}
      }
    }else{
      host.__rcRetryAt=0;
      const fehlt=host.parentElement?.querySelector('[data-karte-fehlt]');
      if(fehlt)fehlt.hidden=true;
    }
    host.classList.toggle('wartet',!host.firstChild);
  }
  let hierLetzt=null;
  async function standortZeigen(){
    const host=dlg?.querySelector('[data-hier]');if(!host)return;
    if(hierLetzt&&Date.now()-hierLetzt.t<120000){void karteZeigen(host,{punkt:hierLetzt.p});return;}
    try{
      const st=await navigator.permissions?.query({name:'geolocation'});
      if(st?.state!=='granted'||!navigator.geolocation)return;
      const pos=await new Promise((ok,nein)=>navigator.geolocation.getCurrentPosition(ok,nein,{maximumAge:60000,timeout:8000,enableHighAccuracy:false}));
      hierLetzt={t:Date.now(),p:[pos.coords.latitude,pos.coords.longitude]};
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
      if(spielRunde()){const letzt=segments.at(-1)?.at(-1)??hierLetzt?.p??null;void karteZeigen(host,{segmente:segments,punkt:host.classList.contains('ganz')?null:letzt,ganz:host.classList.contains('ganz')});}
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
