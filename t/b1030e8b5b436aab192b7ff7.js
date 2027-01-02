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
  return {plaetzeHtml,fotoZeile,mitteilungsZeile,duellZeigen:id=>{(wahl[id]||(wahl[id]={})).tab='duell';},meineZeigen:id=>{(wahl[id]||(wahl[id]={})).filter='meine';},fotosVergessen,refresh,SCHRITTE,pruefText,nurGalerie,GALERIE_IPHONE,html,seite,reiter,kopfSeite,bind,blattZu:()=>{blattZu=Date.now();},zeitLesen,state:d=>states.get(d),tabelle:d=>!!d?.spiel,jugendListe:(rows,wert)=>goldListe(rows,true,true,wert),rangSortieren,anmeldung:d=>!!states.get(d)?.anmeldung};
})();

const P696Einladung=(()=>{
  let konto='',nr=0,aktiv=null,laden=false,zuletzt=0,timer,wartung;
  const reset=()=>{
    nr++;konto='';laden=false;zuletzt=0;
    clearTimeout(timer);clearInterval(wartung);
    aktiv?.close();aktiv?.remove();aktiv=null;
  };
  const frei=()=>!window.__svbcOut&&!window.__SVBC_USER?.jugend_spieler&&!P696Tracker.state()?.run;
  async function check(force=false){
    const uid=P696Tracker.owner();
    if(konto!==uid)reset();
    if(!uid||!frei()||document.hidden||!navigator.onLine||aktiv||laden)return;
    if(!force&&Date.now()-zuletzt<15000)return;
    konto=uid;laden=true;zuletzt=Date.now();
    const generation=nr,ok=()=>generation===nr&&P696Tracker.owner()===uid&&frei();
    try{
      const data=await P696Tracker.rpc('p696_laufgruppe',{c:null,aktion:'offen',p:{}},uid);
      if(!ok()||document.hidden)return;
      const x=data?.einladungen?.find(i=>i.id&&i.challenge&&Date.parse(i.bis)>Date.now());
      if(!x)return;
      if(document.querySelector('dialog[open]:not(.p696)')){
        timer=setTimeout(()=>{if(ok())check(true)},15000);return;
      }
      const el=document.createElement('dialog');aktiv=el;
      el.className='rc-einladung';el.setAttribute('aria-label','Einladung zum Gruppenlauf');
      el.innerHTML='<header><small>696 RUN CLUB</small><h2>Gemeinsam laufen?</h2></header><p></p><div role="status"></div><footer><button type="button" value="nein">Diesmal nicht</button><button type="button" value="ja">Ja, zum Start</button></footer>';
      el.querySelector('p').textContent=x.name+' lädt dich ein. Starte deine eigene Aufzeichnung bis '+new Date(x.bis).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr.';
      const zu=()=>{if(aktiv===el){aktiv=null;clearInterval(wartung);}el.remove();};
      el.onclose=zu;
      document.body.append(el);el.showModal();
      wartung=setInterval(()=>{if(!ok()||Date.parse(x.bis)<=Date.now()){el.close();zu();}},1000);
      el.onclick=async ev=>{
        const b=ev.target.closest('button');
        if(!b||b.disabled||!ok()||!el.open)return;
        const buttons=el.querySelectorAll('button');buttons.forEach(t=>t.disabled=true);
        const status=el.querySelector('[role=status]');status.textContent='';
        try{
          const r=await P696Tracker.rpc('p696_laufgruppe',{c:x.challenge,aktion:b.value,p:{id:x.id}},uid);
          if(!ok()||!el.open)return;
          if(!r?.ok)throw Error();
          el.close();zu();
          if(b.value==='ja')await P696.einladungStart(x.challenge);
          else if(ok())void check(true);
        }catch{
          if(el.open&&ok()){status.textContent='Antwort nicht bestätigt. Bitte erneut versuchen.';buttons.forEach(t=>t.disabled=false);}
          else if(ok())void P696.open(x.challenge);
        }
      };
    }catch{if(generation===nr)zuletzt=0;}
    finally{if(generation===nr)laden=false;}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void check(true)});
  window.addEventListener('online',()=>void check(true));
  return {check,reset};
})();

// Die Auswahl gilt für das Konto. Verbindung und Werte kommen ausschließlich vom aktuellen Gerät.
const P696Zubehoer=(()=>{
  let konto=null,cache,seit=0,request,epoch=0,sensorRoot=null,auto=null;
  const anzeigen=new Map();
  const labels={apple:'Apple Watch',galaxy:'Galaxy Watch',gurt:'Brustgurt',health:'Health',handy:'Handy'};
  const ok=uid=>uid&&uid===P696Tracker.owner()&&!window.__svbcOut&&
    [window.__SVBC_USER,window.SVBC?.profile,typeof SVU==='undefined'?null:SVU].every(profile=>
      (!profile?.id||profile.id===uid)&&!profile?.jugend_spieler&&profile?.active!==false);
  function reset(){
    epoch++;konto=null;cache=undefined;seit=0;request=null;
    for(const view of anzeigen.values())view.stop();
    auto?.stop?.();auto=null;sensorRoot=null;
  }
  async function lesen(uid){
    if(!ok(uid))return null;
    if(konto!==uid){reset();konto=uid;}
    if(request)return request;
    if(cache!==undefined&&Date.now()-seit<60000)return cache;
    const generation=epoch;
    request=P696Tracker.rpc('p696_zubehoer',{aktion:'lesen',p:{}},uid).then(data=>{
      if(!ok(uid)||generation!==epoch)return null;
      cache=data;seit=Date.now();
      for(const view of anzeigen.values())view.draw();
      return data;
    }).finally(()=>{if(generation===epoch)request=null;});
    return request;
  }
  async function merken(uid,art,abgleich=false){
    if(!ok(uid))throw Error('Konto gewechselt.');
    if(konto!==uid){reset();konto=uid;}
    const generation=++epoch;
    request=P696Tracker.rpc('p696_zubehoer',{aktion:'merken',p:{art,abgleich}},uid).then(data=>{
      if(!ok(uid)||generation!==epoch||data?.art!==art)throw Error('Auswahl nicht gespeichert.');
      if(auto&&cache?.art!==art){auto.stop?.();auto=null;}
      cache=data;seit=Date.now();
      for(const view of anzeigen.values())view.draw();
      return data;
    }).finally(()=>{if(generation===epoch)request=null;});
    const saved=await request;
    if(generation!==epoch||!ok(uid))throw Error('Konto gewechselt.');
    if(sensorRoot)void sensor(uid,sensorRoot);
    return saved;
  }
  async function sensor(uid,root){
    if(!ok(uid)||!root?.isConnected)return;
    if(konto!==uid){reset();konto=uid;}
    sensorRoot=root;
    const mode=await lesen(uid).catch(()=>null);
    if(!mode||!ok(uid)||sensorRoot!==root||!root.isConnected||auto===root||document.hidden||root.open||!root.passt?.())return;
    if(!['apple','galaxy'].includes(mode.art))return;
    const watch=root.querySelector('button[data-watch-source]');
    if(!watch||watch.disabled||watch.dataset.watchSource!==labels[mode.art])return;
    auto=root;root.open=true;watch.click();
  }
  async function status(uid,el){
    if(!el)return;
    anzeigen.get(el)?.stop();
    el.textContent='';
    if(!ok(uid)||!el.isConnected)return;
    const pending=lesen(uid);
    let tick;
    const stop=()=>{
      if(anzeigen.get(el)!==view)return;
      anzeigen.delete(el);
      clearInterval(tick);
      document.removeEventListener?.('visibilitychange',draw);
      el.textContent='';
    };
    const draw=()=>{
      if(anzeigen.get(el)!==view)return;
      if(!ok(uid)||konto!==uid||!el.isConnected||!el.closest('dialog[open]'))return stop();
      const mode=cache;
      if(!mode||!Object.hasOwn(labels,mode.art)){el.textContent='';return;}
      const source=sensorRoot?.isConnected&&sensorRoot.open&&sensorRoot.passt?.()?sensorRoot:null;
      const value=source?.querySelector('strong');
      const live=value&&!value.hidden&&value.textContent.trim()&&!document.hidden;
      el.textContent=live?'Live-Puls · '+value.textContent.trim():mode.art==='handy'?'GPS am Handy':mode.art==='health'?(mode.abgleich?'Health · Abgleich gewählt':'Health · kein Live-Puls'):labels[mode.art]+' · kein Live-Signal';
    };
    const view={stop,draw};
    anzeigen.set(el,view);
    document.addEventListener?.('visibilitychange',draw);
    tick=setInterval(draw,1000);
    const mode=await pending.catch(()=>null);
    if(anzeigen.get(el)!==view)return;
    if(!mode&&!cache)return stop();
    draw();
  }
  return {lesen,merken,sensor,status,reset};
})();

// Jugend: nur die Distanz im offenen Dialog, kein Routenarchiv und kein Upload.
function juniorGpsSession(uid,valid,onMeters){
  let generation=0,watch=null,timer,last=null,meters=0,until=0;
  const current=()=>valid()&&typeof jkSportBerechtigt==='function'&&jkSportBerechtigt(uid);
  async function allowed(){
    if(!current()||!navigator.geolocation?.watchPosition||document.hidden)return false;
    const controller=new AbortController();
    let timeout;
    try{
      const check=async()=>{
        const session=(await sb.auth.getSession()).data?.session;
        if(!current()||session?.user?.id!==uid||!session.access_token)return false;
        const {data,error}=await sb.rpc('jugend_sport_freigaben',{})
          .setHeader('Authorization','Bearer '+session.access_token).abortSignal(controller.signal);
        return !error&&data?.gps===true&&current()&&!document.hidden;
      };
      return await Promise.race([check(),new Promise(resolve=>{
        timeout=setTimeout(()=>{controller.abort();resolve(false);},5000);
      })]);
    }catch{return false;}finally{clearTimeout(timeout);}
  }
  function stop(){
    generation++;clearTimeout(timer);last=null;meters=0;
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',fail);
    if(watch!==null)navigator.geolocation.clearWatch(watch);
    watch=null;
  }
  function fail(){stop();if(valid())onMeters(null);}
  function visibility(){if(document.hidden)fail();}
  async function start(){
    stop();
    const id=generation;
    // Auch während der Freigabeprüfung beendet ein App-Wechsel diesen Start.
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',fail);
    const granted=await allowed();
    if(id!==generation)return false;
    if(!granted||!current()||document.hidden){stop();return false;}
    const renew=async()=>{
      if(id!==generation)return;
      const ok=await allowed();
      if(id!==generation)return;
      if(!ok||Date.now()>=until)return fail();
      until=Date.now()+35000;timer=setTimeout(renew,30000);
    };
    let nachAusfall=0;
    function signalFehler(error){
      if(id!==generation)return;
      if(!current()||document.hidden||Date.now()>=until||![2,3].includes(error?.code))return fail();
      // Der laufende Watch kann wieder liefern. Keine Strecke über die Lücke schätzen.
      last=null;
      nachAusfall=Date.now();
      onMeters(Math.round(meters),'suche');
    }
    function point({coords,timestamp:t}){
      if(id!==generation)return;
      if(!current()||document.hidden||Date.now()>=until)return fail();
      const {latitude:x,longitude:y,accuracy:a}=coords;
      if(![x,y,a,t].every(Number.isFinite)||Math.abs(x)>90||Math.abs(y)>180||
         a<=0||a>25||t<nachAusfall||Math.abs(Date.now()-t)>10000)return;
      if(last){
        const dt=(t-last.t)/1000;
        if(dt<=0)return;
        if(dt<=20){
          const rad=Math.PI/180;
          const h=Math.sin((x-last.x)*rad/2)**2+Math.cos(x*rad)*Math.cos(last.x*rad)*Math.sin((y-last.y)*rad/2)**2;
          const d=12742000*Math.asin(Math.sqrt(Math.min(1,h)));
          if(d<Math.max(3,(a+last.a)/2)||d>dt*11)return;
          meters+=d;
        }
      }
      last={x,y,t,a};onMeters(Math.round(meters));
    }
    try{
      until=Date.now()+35000;
      watch=navigator.geolocation.watchPosition(point,signalFehler,
        {enableHighAccuracy:true,maximumAge:0,timeout:30000});
      timer=setTimeout(renew,30000);
      return true;
    }catch{stop();return false;}
  }
  return {allowed,start,stop};
}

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

    const resultHost=dlg.querySelector('article.p696-result'),receipt=lastReceipt;
    if(resultHost&&receipt?.stopMs&&receipt.owner===me()){
      const match=receiptRun();
      if(match?.status==='verified'&&match.quelle===receipt.source&&T.receiptFor(receipt.id,d.id)===match.id)
        void window.svSportExport?.(resultHost,receipt.owner,{sport:'running',id:receipt.id,m:Number(match.meter),
          at:Date.parse(receipt.start),stopMs:receipt.stopMs},()=>lastReceipt===receipt&&dlg.open,watchExportCheck(d,receipt));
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
  function uploadHinweis(){
    return navigator.onLine?'Auf diesem Gerät gesichert. Bestätigung steht noch aus.':'Offline · Auf diesem Gerät gesichert. Abgleich bei Verbindung.';
  }
  function pendingResult(){
    const row=queue.find(r=>lastReceipt.id?r.id===lastReceipt.id:
      r.data.quelle===lastReceipt.source&&r.data.beginn===lastReceipt.start);
    // Die lokale Kopie kann vor dem nächsten Tabellenabruf bereits entfernt sein.
    const key=lastReceipt.id||row?.id;
    if(key&&T.receiptFor?.(key,d.id))return '<article class="p696-result" role="status"><h3>Lauf übertragen</h3></article>';
    if(!row)return '';
    if(row.phase==='conflict'||row.abgelehnt)return '<article class="p696-result"><h3>Übertragung prüfen</h3><p>'+esc(row.error||'Der Lauf konnte nicht übernommen werden.')+'</p></article>';
    return '<article class="p696-result" role="status"><div class="p696-kicker">Im Ziel</div><h3>Lauf gespeichert</h3><p>'+uploadHinweis()+'</p></article>';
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
      const offen=queue.filter(r=>!T.doppelt(r)&&!T.receiptFor?.(r.id,d.id));if(!offen.length)return '';
      return '<section class="p696sp-warteliste" data-warteliste><h3>Noch nicht übertragen</h3>'+offen.map(r=>{const m=Number(r.preview||r.data.meter)||0;
        return '<div class="p696sp-k"><b>Lauf vom '+esc(date(r.data.beginn))+(m?' · '+km(m)+' km':'')+'</b><p>'+(r.abgelehnt||r.phase==='conflict'?'Der Server nimmt diesen Lauf nicht an: '+esc(r.error||'Grund unbekannt.'):uploadHinweis())+'</p>'+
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
  // Nur auf diesem Gerät und für das aktuelle Konto. Alte Builds bekommen keinen leeren Schalter.
  const isKid=()=>typeof jkIstKind==='function'&&jkIstKind()||!!window.__SVBC_USER?.jugend_spieler;
  async function lockDisplay(host,uid,valid){
    if(!uid||isKid()||!host||host.querySelector('[name=lockDisplay]'))return;
    try{
      const plugin=T.bridge?.(window.Capacitor?.getPlatform?.()==='ios'?'SVRunGPS':'Project696Gps');
      if(!plugin?.liveSupported||(await plugin.liveSupported())?.supported!==true||!valid()||!host.isConnected||uid!==me()||isKid())return;
      const key='sv696/lockDisplay/'+uid;
