      });
      if(misch||!teile.length)box.replaceChildren();
      else for(const child of [...box.children])if(!child.hasAttribute('data-post'))child.remove();
      if(misch||teile.length)mischen(misch||box,teile,sichtbar);
      const fotos=s.filter==='fotos';
      function leerstand(){
        if(!aktuell()||box.querySelector('[data-post],[role="status"]')||feed?.querySelector(misch?'.p696sp-ev':'.bonus'))return;
        const empty=document.createElement('p');empty.setAttribute('role','status');
        empty.textContent=fotos?'Noch keine Fotos.':'Noch keine Beiträge. Teile das erste Foto mit deiner Runde.';
        box.append(empty);
      }
      // Eine gültige Daten-URL garantiert noch kein lesbares Foto. Im Gesamtfeed
      // bleiben Bildtext und Diskussion erhalten, im Fotofilter nur echte Bilder.
      for(const img of (misch||box).querySelectorAll(':scope > [data-post] > img')){
        const post=img.parentElement;
        img.onerror=()=>{
          if(!aktuell()||!img.isConnected||img.parentElement!==post)return;
          if(fotos){post.remove();leerstand();}
          else img.remove();
        };
        if(img.complete&&!img.naturalWidth)img.onerror();
      }
      if(!teile.length)leerstand();
      feedZaehler(dlg,d,s,r.posts);
    }
    box.onclick=async e=>{
      const action=e.target.closest('button'),post=action?.closest('[data-post]');
      if(!post||!aktuell()||action.disabled)return;
      const id=post.dataset.post,caption=post.querySelector('[data-caption]');
      if(action.matches('[data-jubelliste]')){
        zeigeLikes(dlg,namen.get(id)||[]);return;
      }
      if(action.matches('[data-edit-caption]')){
        const edit=blatt(dlg,'Bildtext','<textarea name="inhalt" maxlength="280" required aria-label="Bildtext"></textarea>',async fd=>{
          if(!aktuell())return;
          const text=String(fd.get('inhalt')).trim();
          if(!text)throw Error('Schreib etwas zu deinem Foto.');
          const r=await rpc('bildtext',{id,text});if(aktuell())caption.textContent=r.text;
        },'Speichern',null);
        edit.querySelector('textarea').value=caption.textContent;
        return;
      }
      if(action.matches('[data-discuss]')){
        const sub=blatt(dlg,'Kommentare','<div data-thread></div><input name="antwort" maxlength="280" required enterkeyhint="send" placeholder="Kommentieren …" aria-label="Dein Kommentar">',async fd=>{
          const text=String(fd.get('antwort')).trim();
          if(text&&await request('antwort',{text}))sub.querySelector('input').value='';
          return false;
        },'Senden',null);
        bindKommentare(dlg,d,s,uid,sub.querySelector('form'));
        const panel=sub.querySelector('[data-thread]'),status=sub.querySelector('[role=status]');
        let busy=false;
        async function request(kind,data={}){
          if(busy||!sub.open||uid!==P696Tracker.owner())return false;
          busy=true;status.textContent=kind==='diskussion'?'Lädt …':'';
          try{
            const r=await rpc(kind,{id,...data});
            if(!sub.open||uid!==P696Tracker.owner())return false;
            if(!Array.isArray(r?.kommentare))throw Error();
            status.textContent='';action.querySelector('span').textContent=r.kommentare.length||'';action.setAttribute('aria-label','Kommentare anzeigen, '+r.kommentare.length);
            panel.innerHTML=r.kommentare.map(k=>'<div data-comment="'+esc(k.id)+'"><p><b>'+esc(k.meins?'Du':k.name||'Team')+'</b> '+kommentarText(s,k.text)+'</p><div>'+
              ['😂','🔥','👏','❤️','🚀'].map(icon=>'<button type="button" data-emoji="'+icon+'" aria-pressed="'+(k.mein===icon)+'">'+P696Gemeinsam.reactionArt(icon)+(Number(k.emojis?.[icon])||'')+'</button>').join('')+
              (k.weg?'<button type="button" data-remove aria-label="Kommentar löschen">×</button>':'')+'</div></div>').join('')||'<p>Schreib den ersten Kommentar.</p>';
            if(kind==='antwort'||kind==='diskussion')panel.scrollTop=panel.scrollHeight;
            return true;
          }catch(err){status.textContent=err?.message==='Pause'?'Bitte warte einen Moment.':'Das hat nicht geklappt. Versuch es erneut.';return false;}
          finally{busy=false;}
        }
        panel.onclick=ev=>{
          const btn=ev.target.closest('button[data-remove],button[data-emoji]');if(!btn)return;
          const kommentar=btn.closest('[data-comment]').dataset.comment;
          if(btn.hasAttribute('data-remove')){
            if(!btn.dataset.sicher){btn.dataset.sicher='1';btn.textContent='Löschen?';return;}
            void request('entfernen',{kommentar});
          }else void request('smiley',{kommentar,emoji:btn.getAttribute('aria-pressed')==='true'?'':btn.dataset.emoji});
        };
        await request('diskussion');return;
      }
      const b=e.target.closest('[data-jubel]');
      if(!aktuell()||!b||b.disabled)return;
      b.disabled=true;
      try{
        const choice=P696Gemeinsam.takeReaction(b),emoji=choice||'👍';
        const remove=!choice&&b.getAttribute('aria-pressed')==='true';
        const result=await rpc('jubel',{id:b.dataset.jubel,...(remove?{an:false}:{emoji})});
        zeigen(result);
        if(aktuell()&&b.isConnected)b.disabled=false;
        if(aktuell()&&result.posts?.some(x=>String(x.id)===id&&x.applaudiert))
          reaktionsMoment([...feed.querySelectorAll('[data-post]')].find(x=>x.dataset.post===id),emoji);
      }
      catch{if(aktuell()){b.disabled=false;b.setAttribute('aria-label','Reaktion erneut versuchen');}}
    };
    if(misch)misch.onclick=box.onclick;
    try{zeigen(await feedAbruf(s,d,uid,rpc));}
    catch{if(aktuell()){
      box.innerHTML='<button type="button" class="p696sp-knopf">Beiträge erneut laden</button>';
      box.firstChild.onclick=()=>feedPosts(dlg,d,s);
    }}
  }
  function teamfeed(dlg,d,msg){
    if(dlg.querySelector('dialog[open][aria-label="Beitrag teilen"]'))return;
    const uid=P696Tracker.owner(),ruf=(aktion,daten={})=>P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:aktion,p_daten:daten},uid);
    const klar=e=>new Error(e?.message==='Pause'?'Bitte warte einen Moment. Bis zu 15 Beiträge am Tag sind möglich.':e?.code==='42501'?'Schalte zuerst in „Dein Bereich“ unter Freigaben frei, dass das Team deine Läufe sieht.':'Das hat nicht geklappt. Versuch es gleich noch einmal.');
    let bild=null,nr=0,laedt=false,beobachter=null;
    const sub=blatt(dlg,'Beitrag teilen','<p class="p696sp-hinweis">Für alle in der Runde, mit deinem Kurznamen. 30 Tage sichtbar.</p>'+
      '<label class="p696sp-drop" data-feedfoto-wahl><input type="file" name="foto" accept="image/*"><span data-fotoname>Foto wählen</span></label><img class="p696sp-bild" data-feedbild alt="Dein Foto" hidden>'+
      '<button type="button" class="p696sp-neben" data-fotoweg hidden>Foto entfernen</button>'+galerieHinweis()+
      '<label>Dein Text<textarea name="text" rows="3" maxlength="280" placeholder="Wie war dein Lauf?"></textarea></label>',
      async f=>{
        if(laedt)throw new Error('Das Foto wird noch vorbereitet.');
        const text=String(f.get('text')||'').trim();
        if(!text&&!bild)throw new Error('Wähl ein Foto oder schreib ein paar Worte.');
        await ruf('post',{text,bild,push:false}).catch(e=>{throw klar(e);});
        msg('Gepostet.');
      },'Posten',null);
    sub.ohneNeuladen=true;
    sub.addEventListener('close',()=>{feedLesen.delete(states.get(d));feedPosts(dlg,d,states.get(d))},{once:true});
    const input=sub.querySelector('input[name=foto]'),weg=sub.querySelector('[data-fotoweg]'),vorschau=sub.querySelector('[data-feedbild]'),status=sub.querySelector('.p696sp-status'),wahlFeld=sub.querySelector('[data-feedfoto-wahl]');
    const zeig=()=>{vorschau.hidden=!bild;if(bild)vorschau.src=bild;else vorschau.removeAttribute('src');weg.hidden=!bild;sub.querySelector('[data-fotoname]').textContent=bild?'Anderes Foto wählen':'Foto wählen';};
    input.onchange=async()=>{
      if(!input.files?.length)return;
      const z=++nr;laedt=true;status.textContent='Foto wird vorbereitet …';
      try{const neu=await feedBild(input.files[0]);if(z!==nr)return;bild=neu;status.textContent=neu?'Poste nur Bilder, mit denen alle darauf einverstanden sind.':'';}
      catch(e){if(z===nr){bild=null;status.textContent=e.message;}}
      finally{if(z===nr){laedt=false;input.value='';if(sub.isConnected)zeig();}}
    };
    weg.onclick=()=>{nr++;laedt=false;bild=null;status.textContent='';zeig();input.focus();};
    // Was schon im Feed steht. Gesehenes gilt auch in der Vereins-App als gelesen, sonst bliebe dort die Zahl stehen.
    const liste=document.createElement('section');liste.className='p696sp-feed';liste.setAttribute('aria-label','Beiträge der Runde');
    sub.querySelector('.p696sp-blattfuss').before(liste);
    const imVordergrund=()=>sub.open&&!document.hidden&&window.svFeedVisible?.()!==false&&uid===P696Tracker.owner?.();
    const wiederSichtbar=()=>{
      if(!beobachter)return;
      beobachter.disconnect();
      if(!imVordergrund())return;
      liste.querySelectorAll('[data-neu]').forEach(x=>beobachter.observe(x));
    };
    document.addEventListener('visibilitychange',wiederSichtbar);
    window.addEventListener('sv-feed-visibility',wiederSichtbar);
    sub.addEventListener('close',()=>{
      document.removeEventListener('visibilitychange',wiederSichtbar);
      window.removeEventListener('sv-feed-visibility',wiederSichtbar);
      beobachter?.disconnect();
    },{once:true});
    const zeichne=posts=>{
      beobachter?.disconnect();
      liste.innerHTML=!posts.length?'':'<p class="p696sp-klein">ZULETZT GETEILT</p>'+posts.map(x=>'<article data-post="'+esc(x.id)+'"'+(x.meins?'':' data-neu')+'><div class="p696sp-reihe"><b>'+(x.meins?'Du':esc(x.name))+'</b><small>'+esc(wann(x.am))+'</small></div>'+
        (x.inhalt?'<p>'+esc(x.inhalt)+'</p>':'')+(typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild)?'<img class="p696sp-bild" loading="lazy" alt="Foto von '+(x.meins?'dir':esc(x.name))+'" src="'+x.bild+'">':'')+
        (x.meins?'<button type="button" class="p696sp-neben" data-loeschen="'+esc(x.id)+'">Löschen</button>':'')+'</article>').join('');
      if(typeof IntersectionObserver!=='undefined'&&window.svFeedSeen){
        beobachter=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting&&x.intersectionRatio>=.5&&imVordergrund()&&liste.contains(x.target)&&x.target.hasAttribute('data-neu')){beobachter.unobserve(x.target);x.target.removeAttribute('data-neu');window.svFeedSeen(uid,null,d.id,x.target.dataset.post);}}),{root:sub,threshold:.5});
        wiederSichtbar();
      }
    };
    const lesen=()=>ruf('lesen').then(r=>{
      if(!sub.open||!Array.isArray(r?.posts))return;
      wahlFeld.hidden=r.foto_erlaubt===false;
      if(r.foto_erlaubt===false&&!sub.querySelector('[data-fotohinweis]'))wahlFeld.insertAdjacentHTML('afterend','<p class="p696sp-hinweis" data-fotohinweis>Für Fotos schalte in „Dein Bereich“ die Fotofreigabe ein.</p>');
      zeichne(r.posts);
    });
    liste.addEventListener('click',async e=>{
      const b=e.target.closest('[data-loeschen]');if(!b||b.disabled)return;
      if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich löschen?';return;}
      b.disabled=true;
      try{await ruf('weg',{id:b.dataset.loeschen});await lesen();}catch(err){b.disabled=false;status.textContent=klar(err).message;}
    });
    lesen().catch(e=>{if(sub.open&&e?.code==='42501')status.textContent=klar(e).message;});
  }

  // 27 Eintrag melden. Danach zeichnet nur der Verlauf neu, die Runde lädt nicht.
  function melden(dlg,d,e,zeichnen,msg){
    const s=states.get(d);
    const sub=blatt(dlg,'Eintrag melden','<div class="p696sp-karte"><b>'+esc(e.name)+'</b> · '+esc(wann(e.am))+'<br>'+zeile(e)+'</div><p class="p696sp-klein">WAS STIMMT NICHT?</p>'+
      '<div class="p696sp-wahl">'+MELDEN.map(([k,t],i)=>'<label><input type="radio" name="grund" value="'+k+'"'+(i?'':' checked')+'><span>'+esc(t)+'</span></label>').join('')+'</div>'+
      '<label class="p696sp-ohne">Kurz erklären (freiwillig)<input name="text" maxlength="300" autocomplete="off"></label><p class="p696sp-fuss">Die Spielleitung prüft. Nur sie sieht, wer gemeldet hat.</p>',
      async f=>{await api(d,'melden',{id:e.id,grund:f.get('grund'),text:f.get('text')||''});
        for(const x of [...(s?.spielverlauf?.eintraege||[]),...(s?.verlauf?.eintraege||[])])if((x.einheit||x.id)===e.id)x.gemeldet=true;
        for(const button of dlg.querySelectorAll('[data-spiel="melden"]')){
          if(button.dataset.id!==String(e.id))continue;
          const mark=document.createElement('span');mark.className='p696sp-gemeldet';mark.innerHTML=fahne+'Gemeldet';
          button.replaceWith(mark);
        }
        msg('Gemeldet. Die Spielleitung sieht sich den Eintrag von '+e.name+' an. Bis dahin bleibt alles, wie es ist.');},'Melden',()=>{});
    sub.nurBeiAenderung=true;
  }
  async function nachweis(dlg,d,e,zeichnen,msg,quelle){
    const konto=mittKey(d),fenster=quelle.closest('dialog');
    const aktuell=()=>quelle.isConnected&&(!fenster||fenster.open)&&konto===mittKey(d);
    let r;
    try{r=await api(d,'bild',{id:e.id});}
    catch(err){if(aktuell())throw err;return;}
    if(!aktuell()||(r?.id&&r.id!==e.id))return;
    const s=states.get(d)||{};
    const sub=blatt(dlg,'Nachweis',r?.bild&&/^data:image\/jpeg;base64,/.test(r.bild)?'<p>'+esc(e.name)+' · '+zeile(e)+'</p><img class="p696sp-bild" alt="Nachweis von '+esc(e.name)+'" src="'+esc(r.bild)+'">':'<p>Der Nachweis ist nicht mehr gespeichert.</p>',null,'',null);
    sub.ohneNeuladen=true;
    // Wer sich den Nachweis ansieht, kann den Eintrag gleich hier melden
    if(meldbar(s,e)&&!e.gemeldet){
      sub.querySelector('.p696sp-blattfuss').insertAdjacentHTML('afterbegin','<button type="button" class="p696sp-neben" data-melden>Eintrag melden</button>');
      sub.querySelector('[data-melden]').onclick=()=>{sub.danach=()=>melden(dlg,d,e,zeichnen,msg);sub.close();};
    }
    return sub;
  }
  // 12 Spielleitung: streichen mit Grund
  function streichen(dlg,d,e,refresh,msg){
    blatt(dlg,'Eintrag streichen','<div class="p696sp-karte"><b>'+esc(e.name)+'</b> · '+esc(wann(e.am))+'<br>'+zeile(e)+'</div>'+
      '<label>Grund für alle im Verlauf<textarea name="grund" minlength="3" maxlength="300" required></textarea></label><p class="p696sp-hinweis">Streichen nimmt Kilometer, Minuten und die Einheit zurück. Es steht mit Grund im Verlauf.</p>',
      async f=>{const g=String(f.get('grund')||'').trim();if(g.length<3)throw new Error('Bitte kurz begründen, warum gestrichen wird.');await api(d,'streichen',{id:e.id,grund:g});msg('Gestrichen.');},'Streichen',refresh);
  }
  function nachtragen(dlg,d,refresh,msg){
    const l=states.get(d)?.leitung||{},w=states.get(d)?.werte||{};
    const leute=(l.teilnehmer||[]).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('');
    const sub=blatt(dlg,'Einheit nachtragen','<p>Nur bei App-Ausfall. Der Nachtrag steht mit Grund im Verlauf.</p><label>Teilnehmer<select name="person">'+leute+'</select></label>'+
      '<label>Tag<input type="date" name="tag" max="'+heute()+'" value="'+heute()+'"></label>'+
      '<div class="p696sp-seg" role="radiogroup" aria-label="Art der Einheit"><label><input type="radio" name="art" value="lauf" checked><span>Lauf</span></label><label><input type="radio" name="art" value="sport"><span>Anderer Sport</span></label></div>'+
      '<div data-teil="lauf"><div class="p696sp-zwei"><label>Strecke in km<input name="km" inputmode="decimal"></label><label>Zeit<input name="dauer" inputmode="text" maxlength="8" placeholder="47:10"></label></div></div>'+
      '<div data-teil="sport" hidden><label>Sportart<select name="sport">'+(w.sportarten||Object.keys(SPORT)).filter(k=>k!=='kraft'&&k!=='kurs').map(k=>'<option value="'+esc(k)+'">'+esc(SPORT[k]||k)+'</option>').join('')+'</select></label><label>Minuten<input name="minuten" type="number" inputmode="numeric"></label></div>'+
      '<label>Grund<input name="grund" maxlength="300" placeholder="App war ausgefallen"></label>',
      async f=>{
        const art=f.get('art'),p={client:crypto.randomUUID(),person:f.get('person'),tag:f.get('tag'),art,grund:String(f.get('grund')||'').trim()};
        if(art==='lauf')Object.assign(p,{meter:metersLesen(f.get('km')),sekunden:zeitLesen(f.get('dauer'))});else Object.assign(p,{sport:f.get('sport'),minuten:Number(f.get('minuten'))});
        await api(d,'nachtragen',p);msg('Nachgetragen.');
      },'Nachtragen',refresh);
    const form=sub.querySelector('form');
    form.addEventListener('change',()=>form.querySelectorAll('[data-teil]').forEach(x=>x.hidden=x.dataset.teil!==form.art.value));
  }
  // Werte der Runde. Stufe 2 dazu: Gold im Tagespack, Schatz, Pack-Limits (468, p696_spiel 'wert'). Gilt nie rückwirkend.
  const WERTE2=[['tagesgold','Gold im Tagespack',0,100,1],['schatz_gold','Schatz in Gold',0,10000,1],['schatz_chance','Schatz-Chance in Prozent',0,10,.01],['schatz_max_person','Schatz höchstens je Person',1,14,1],
    ['packs_tag','Lauf-Packs pro Tag',1,3,1],['packs_woche','Lauf-Packs pro Woche',1,14,1],['sport_packs_tag','Sport-Packs pro Tag',1,3,1],['sport_packs_woche','Sport-Packs pro Woche',1,14,1]];
  async function werte(dlg,d,refresh,msg){
    const w=states.get(d)?.werte,w2=(await api2(d,'regeln').catch(()=>null))?.werte;
    if(!w2||!w||WERTE2.some(([k])=>w2[k]==null))return msg('Regeln konnten nicht geladen werden. Bitte erneut öffnen.');
    blatt(dlg,'Werte ändern','<label>Anderer Sport zählt ab Minuten<input name="sport_min" type="number" min="10" max="180" value="'+esc(w.sport_min||30)+'"></label>'+
      WERTE2.map(([k,t,mi,ma,st])=>'<label>'+esc(t)+'<input name="'+k+'" type="number" inputmode="decimal" min="'+mi+'" max="'+ma+'" step="'+st+'" value="'+esc(w2[k]??'')+'"></label>').join('')+
      '<label>Grund für alle im Verlauf<input name="grund" maxlength="300"></label><p class="p696sp-hinweis">Jede Änderung steht im Verlauf und gilt nur für Packs, die danach entstehen.</p>',
      async f=>{
        const grund=String(f.get('grund')||'').trim();const werte={};
        if(Number(f.get('sport_min'))!==Number(w.sport_min||30))werte.sport_min=Number(f.get('sport_min'));
        for(const [k] of WERTE2){const v=String(f.get(k)??'').replace(',','.');if(v!==''&&Number(v)!==Number(w2[k]))werte[k]=Number(v);}
        const n=Object.keys(werte).length;
        if(n)await api2(d,'regelpaket',{werte,grund});
        msg(n?'Gespeichert.':'Nichts geändert.');
      },'Speichern',refresh);
  }

  // Verlauf aus den Einheiten (Stufe 1): nur Rückfall, wenn der Spielverlauf nicht lädt. Gleiche Seite wie 04.
  function verlaufHtml(d,s){
    const v=s.verlauf||{},ab=Number(s.werte?.einheit_meter)||3000,eintraege=(v.eintraege||[]).filter(e=>e.art!=='lauf'||Number(e.meter)>=ab);  // kurze Läufe zählen nur für die Kilometer (512)
    const ein=eintraege.map(e=>'<li class="p696sp-k p696sp-ev einheit'+(e.status==='gestrichen'?' weg':'')+'"><div class="p696sp-evhaupt"><div class="p696sp-zeile zwischen"><b>'+esc(e.name)+'</b><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      '<div class="p696sp-evwert">'+zeile(e)+'</div><div class="p696sp-marken">'+marke(e)+'</div>'+
      (e.status==='gestrichen'&&e.grund?'<p class="p696sp-grund">Grund: '+esc(e.grund)+'</p>':'')+
      '<div class="p696sp-zeile unten">'+meldeKnopf(s,e,e.id)+'</div>'+'</div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nachweis</button>':'')+'</li>').join('');
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf>'+kopf('','Feed',ichKnopf)+
      (ein?'<ul class="p696sp-evliste">'+ein+'</ul>':'<div class="p696sp-k"><p>Noch keine Einheit in dieser Runde.</p></div>')+
      '<p class="p696sp-leise klein mitte">Die gelaufene Route zeigt der Verlauf nie.</p></div>';
  }
  function leitungHtml(d,s){
    const l=s.leitung||{},z=l.zahlen||{},liste=l.pruefen||[];
    const karte=e=>'<li class="p696sp-k p696sp-pruef'+((e.meldungen||[]).length?' gemeldet':'')+'"><div class="p696sp-pruefkopf"><div><b>'+esc(e.name)+'</b> · '+zeile(e)+'<br><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nachweis</button>':'')+'</div>'+
      ((e.pflicht||[]).length?'<p class="p696sp-pflicht"><b>Pflichtprüfung</b> '+e.pflicht.map(esc).join(' · ')+'</p>':'')+
      ((e.markiert||[]).length?'<p class="p696sp-grund">'+e.markiert.map(esc).join(' · ')+'</p>':'')+
      (e.ausgelesen&&e.eingetragen&&e.art==='lauf'&&e.ausgelesen.lesbar?'<p class="p696sp-leise klein">Ausgelesen: '+km(e.ausgelesen.meter)+' km in '+dauer(e.ausgelesen.sekunden)+(e.ausgelesen.datum?' am '+esc(e.ausgelesen.datum):'')+
        ' · Eingetragen: '+km(e.eingetragen.meter)+' km in '+dauer(e.eingetragen.sekunden)+'</p>':'')+
      (e.meldungen||[]).map(m=>'<p class="p696sp-grund">Gemeldet von '+esc(m.von)+': '+esc((MELDEN.find(x=>x[0]===m.grund)||[0,m.grund])[1])+(m.text?' · „'+esc(m.text)+'“':'')+'</p>').join('')+
      '<div class="p696sp-zwei"><button type="button" class="p696sp-knopf an" data-spiel="passt" data-id="'+esc(e.id)+'">Passt</button><button type="button" class="p696sp-knopf streichen" data-spiel="streichen" data-id="'+esc(e.id)+'">Streichen</button></div></li>';
    return '<div class="p696sp p696sp-seite" data-spiel-leitung>'+kopf('Nur für die Spielleitung sichtbar','Spielleitung',zurueck('team'))+
      '<div class="p696sp-drei3"><div class="p696sp-k"><b class="p696sp-heim">'+(z.angemeldet??0)+'</b><span>angemeldet</span></div><div class="p696sp-k"><b class="p696sp-heim">'+(z.heute_aktiv??0)+'</b><span>heute aktiv</span></div><div class="p696sp-k'+(z.zu_pruefen?' warm':'')+'"><b class="p696sp-heim">'+(z.zu_pruefen??0)+'</b><span>zu prüfen</span></div></div>'+
      ((liste.length||(l.fotos||[]).length)?'<p class="p696sp-lbl">Zu prüfen</p>':'')+gemeldeteFotos(l)+(liste.length?'<ul class="p696sp-evliste">'+liste.map(karte).join('')+'</ul><details class="rc-check-rules"><summary>Wie wird geprüft?</summary><p class="p696sp-leise klein">Läufe ab Gold-Pack und Zeiten unter den ersten drei einer Bestenliste stehen immer hier. Sie zählen schon, „Passt“ nimmt sie aus der Liste. Streichen rechnet Pack, Gold und Squad-Gold komplett zurück.</p></details>'+
        (Number(z.zu_pruefen)>liste.length?'<p class="p696sp-leise klein">Gezeigt werden '+liste.length+' von '+esc(z.zu_pruefen)+'. Der Rest rückt nach.</p>':''):(l.fotos||[]).length?'':'<p class="rc-check-clear">Gerade ist nichts zu prüfen.</p>')+
      aufgabeLeitHtml(s)+
      '<details class="p696sp-adminfold"><summary>Regeln &amp; Werte</summary><div class="p696sp-k p696sp-zeile zwischen"><div><b>Werte der Runde</b><span class="p696sp-leise klein">Anderer Sport ab '+esc(l.werte?.sport_min??s.werte?.sport_min??30)+' Minuten, Tagespack, Schatz, Pack-Limits</span></div><button type="button" class="p696sp-knopf" data-spiel="werte">Ändern</button></div>'+
      '</details>'+
      '<details class="p696sp-adminfold"><summary>Spielerfotos &amp; Nachträge</summary><div class="p696sp-k p696sp-zeile zwischen"><div><b>Spielerfotos hochladen</b><span class="p696sp-leise klein">Fotos des Vereins für die Spielerkarten</span></div><button type="button" class="p696sp-knopf" data-spiel="spielerfotos">Öffnen</button></div>'+
      '<div class="p696sp-k p696sp-zeile zwischen"><div><b>Einheit nachtragen</b><span class="p696sp-leise klein">nur bei App-Ausfall</span></div><button type="button" class="p696sp-knopf" data-spiel="nachtragen">Öffnen</button></div></details></div>';
  }
  function aufgabeLeitHtml(s){
    const au=s.aufgabe;if(!au)return '';
    const f=(au.fotos||[]);
    const wo=aufgabeWochen(au),erste=wo[0],zweite=wo[1],satz=w=>w.titel?esc(w.titel):'noch nichts festgelegt',name=w=>w.nr<1?'Vor dem Start':au.vor_start?'Woche '+esc(w.nr):'Nächste Woche';
    return '<section data-aufgabe-leit><div class="rc-task-photo"><span class="p696sp-lbl">Diese Woche</span><b>'+(!erste?'Die Runde ist vorbei':au.vor_start?'Foto-Aufgabe vor dem Start: '+satz(erste):au.aufgabe?'Foto-Aufgabe: '+esc(au.aufgabe.titel):'Diese Woche noch keine Foto-Aufgabe')+'</b>'+
      (zweite?'<span class="p696sp-leise klein">'+(zweite.titel||au.vor_start?name(zweite)+': '+satz(zweite):'Für nächste Woche noch nichts festgelegt')+'</span>':'')+(erste?'<button type="button" class="p696sp-knopf" data-spiel="aufgabe-setzen">Festlegen</button>':'')+'</div>'+
      (f.length?'<details class="rc-entries"><summary><span>Einsendungen</span><b>'+f.length+'</b></summary><ul>'+f.map(x=>{
        const info='<span><strong>'+esc(x.name)+'</strong><small>'+esc(wann(x.am))+'</small></span>';
        return x.gestrichen?'<li class="rc-deleted">'+info+'<small>Gestrichen</small></li>':
          '<li><button type="button" data-spiel="foto" data-ref="'+esc(x.ref)+'" data-titel="'+esc(x.name)+'" aria-label="Foto von '+esc(x.name)+' ansehen">'+info+
          '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m5 19 8-8 8 7"/></svg></button></li>';
      }).join('')+'</ul></details>':'')+'</section>';
  }
  // 28 Eintrag oder Foto gestrichen: einmal zeigen, bis „Verstanden“, danach steht es mit Grund nur noch im Verlauf
  const gesehenKey=(d,id)=>'p696sp-gestrichen:'+(P696Tracker.owner?.()||'')+':'+id;
  function fotoGestrichenHtml(d,s){
    const au=s.aufgabe,m=au?.mein,id='foto:'+au?.woche+':'+(m?.am||'');
    if(!m?.gestrichen||localStorage.getItem(gesehenKey(d,id)))return '';
    return '<section class="p696sp-k p696sp-gestrichen2" data-spiel-gestrichen data-foto><p class="p696sp-lbl orange">Foto gestrichen</p><b>Dein Foto zur Foto-Aufgabe</b>'+
      (m.grund?'<div class="p696sp-grundkasten"><span class="p696sp-lbl">Grund der Spielleitung</span><br>'+esc(m.grund)+'</div>':'')+
      '<p class="p696sp-leise">Das Pack dafür ist zurückgenommen.'+(au.laeuft&&au.aufgabe?' Bis Sonntag, 23:59 Uhr kannst du ein neues Foto hochladen.':'')+' Nachlesen kannst du das im Verlauf.</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="verstanden" data-id="'+esc(id)+'">Verstanden</button></section>';
  }
  function gestrichenHtml(d,s){
    const e=(s.meine||[]).find(x=>x.status==='gestrichen'&&!localStorage.getItem(gesehenKey(d,x.id)));
    if(!e)return fotoGestrichenHtml(d,s);
    const zur=e.art==='sport'?['die Einheit '+esc(SPORT[e.sport]||e.sport),esc(e.minuten)+' Minuten in deinen Trainingsminuten']:['<b>'+km(e.meter)+' km</b> in Kilometern und Wertungen','die Einheit vom '+esc(tagName(e.tag))];
    return '<section class="p696sp-k p696sp-gestrichen2" data-spiel-gestrichen><p class="p696sp-lbl orange">Eintrag gestrichen</p><b>'+(e.art==='sport'?'Dein Training':'Dein Lauf')+' · '+esc(tagName(e.tag))+'</b><span class="p696sp-leise">'+zeile(e)+'</span>'+
      '<div class="p696sp-grundkasten"><span class="p696sp-lbl">Grund der Spielleitung</span><br>'+esc(e.grund||'')+'</div><p class="p696sp-lbl">Das wurde zurückgerechnet</p><ul class="p696sp-zurueck">'+zur.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
      '<p class="p696sp-leise klein">Neuer Stand: '+esc(s.summen?.einheiten??0)+' Einheiten · '+km(s.summen?.meter)+' km · '+esc(s.summen?.minuten??0)+' Minuten</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="verstanden" data-id="'+esc(e.id)+'">Verstanden</button></section>';
  }

  async function videoDialog(dlg,d,karte,refresh){
    const uid=P696Tracker.owner();
    if(!uid||!karte?.video_an||karte.sonder!=='videobeweis')return;
    const aktuell=sub=>uid===P696Tracker.owner()&&sub.isConnected&&sub.open;
    const inhalt=p=>[p.spieler||p.spielerkarte?.name,SONDER[p.sonderkarte]?.[0],p.schatz_gold?goldTxt(p.schatz_gold)+' Schatzgold':''].filter(Boolean).join(' · ');
    let packs=[];
    const sub=blatt(dlg,'Videobeweis','<div data-auswahl><p>Deine Packs werden geladen …</p></div>',
      async(form,dialog)=>{
        const pack=packs.find(x=>x.id===form.get('pack'));
        if(!aktuell(dialog)||!pack)return false;
        const feld=dialog.querySelector('select');
        feld.disabled=true;
        let r;
        try{r=await api2(d,'videobeweis',{id:karte.id,pack:pack.id});}
        finally{feld.disabled=false;}
        if(!aktuell(dialog))return false;
        if(r?.id!==pack.id||!Number.isFinite(r.gold)||!Number.isFinite(r.gold_jetzt))throw Error('Ziehung unbestätigt. Schließe die Ansicht zum Aktualisieren.');
        senden.remove();
        const zu=dialog.querySelector('[data-zu]');
        zu.textContent='Fertig';
        box.innerHTML='<div class="p696sp-mitte p696sp-video-result">'+packSvg(pack.stufe,true)+'<p>'+esc(STUFE[pack.stufe])+'-Pack</p>'+
          '<p><s>'+goldTxt(r.gold_zuvor)+' Gold</s> → <b>'+goldTxt(r.gold)+' Gold</b></p>'+
          (inhalt(r)?'<p>'+esc(inhalt(r))+'</p>':'')+'<p>Neuer Stand <b>'+goldTxt(r.gold_jetzt)+' Gold</b></p></div>';
        dialog.querySelector('[role="status"]').textContent='Videobeweis gespielt.';
        zu.focus();
        return false;
      },'Neu ziehen',()=>uid===P696Tracker.owner()&&refresh());
    const box=sub.querySelector('[data-auswahl]'),senden=sub.querySelector('.p696sp-haupt');
    senden.disabled=true;
    try{
      const antwort=await api2(d,'videopacks',{});
      if(!aktuell(sub))return;
      if(!Array.isArray(antwort?.packs))throw Error('Packliste nicht verfügbar.');
      packs=antwort.packs;
      if(!packs.length){box.textContent='Kein geöffnetes Pack für den Videobeweis verfügbar.';senden.remove();return;}
      box.innerHTML='<label>Geöffnetes Pack<select name="pack" required><option value="">Bitte auswählen</option>'+
        packs.map(x=>'<option value="'+esc(x.id)+'">'+esc(String(x.tag).slice(5,10).split('-').reverse().join('.')+'. · '+STUFE[x.stufe]+' · '+goldTxt(x.gold)+' Gold')+'</option>').join('')+
        '</select></label><p data-alt aria-live="polite"></p><p>Gold und Karten werden ersetzt. Auch ein schlechteres Ergebnis zählt.</p>';
      const feld=box.querySelector('select');
      feld.onchange=()=>{
        const pack=packs.find(x=>x.id===feld.value);
        box.querySelector('[data-alt]').textContent=pack?[pack.text,inhalt(pack)].filter(Boolean).join(' · '):'';
        senden.disabled=!pack;
      };
    }catch(err){if(aktuell(sub)){box.textContent='Laden fehlgeschlagen. Öffne den Videobeweis erneut.';senden.remove();}}
  }

  function laufkartenHand(hand,an,angriffe,sp){
    const aktiv=hand.find(x=>x.aktiviert);
    const liste=aktiv?[aktiv,...hand.filter(x=>x!==aktiv)]:hand;
    return '<div class="rc-hand"><ul tabindex="0" aria-label="Meine Sonderkarten" class="p696sp-handliste">'+liste.map((x,index)=>{
      const [titel,text]=SONDER[x.sonder]||[x.sonder,''];
      const button=an&&!aktiv&&x.id&&x.spielbar===true&&['joker','doppelpack','elfmeter','doppelpass'].includes(x.sonder);
      return '<li data-face="'+esc(x.sonder)+'">'+heimdruck(x.sonder)+
        '<span class="p696sp-leise klein">'+esc(text)+'</span>'+kartenAblauf(x,sp)+
        (x.aktiviert?'<strong class="p696sp-einsatz">Aktiv seit '+esc(new Date(x.aktiviert).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}))+' Uhr</strong>':
         x.sonder==='videobeweis'&&x.video_an?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="videobeweis" data-id="'+esc(x.id)+'">Pack auswählen</button>':
         x.sonder==='vorlage'&&Array.isArray(x.vorlage_an)?(x.vorlage_an.length?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="vorlage" data-id="'+esc(x.id)+'">Bronze-Pack verschenken</button>':'<span class="p696sp-leise klein">Noch kein Mitspieler verfügbar</span>'):
         button?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="laufkarte" data-id="'+esc(x.id)+'">'+esc(titel)+' aktivieren</button>':
         EX&&ANGRIFF.has(x.sonder)&&typeof angriffe==='boolean'?(angriffe?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="ex-angriff" data-id="'+esc(x.id)+'">Ziel wählen</button>':'<span class="p696sp-leise klein">Angriffe sind gerade nicht möglich</span>'):
         EX&&x.sonder==='schienbeinschoner'?'<span class="p696sp-leise klein">Liegt bereit</span>':
         !x.spielbar?'<span class="p696sp-leise klein">Noch nicht spielbar</span>':'')+'</li>';
    }).join('')+'</ul>'+(liste.length>1?'<div class="rc-nav"><button type="button" aria-label="Vorige Karte" disabled>‹</button><span aria-live="polite">1 / '+liste.length+'</span><button type="button" aria-label="Nächste Karte">›</button></div>':'')+'</div>';
  }
  // 07 Karten: Die Freigabe und der aktive Zustand kommen vom Server.
  // Das Silvesteralbum hat weder einen Goldwert noch einen Platz im Spieldeck.
  const jahrKarten=[['rakete','Raketenstart','Ich wollte nur locker anlaufen.'],['blei','Bleifüße','Wer hat die Schuhe betoniert?'],['kater','Katerlauf','Den Kater trag ich heim.']];
  const unikatSerie=[
    ['fussballgott','Frankreich ’98'],['fallrueckzieher','Brasilien ’02'],['flutlicht','Holland ’88 · Volley'],
    ['panenka','Deutschland ’90'],['libero','Kolumbien ’90'],['kanone','Italien ’94'],['zauberer','England ’02'],
    ['titelheld','Argentinien ’86'],['regentanz','Holland ’88 · Kopfball'],['koenig','Portugal ’04'],['trick','Brasilien ’02 · Trick'],['samba','Brasilien ’70']
  ];
  function unikatDruck(i){
    const media=window.Capacitor?.isNativePlatform?.()?'https://svbsc.kaderwerk.pro/':'';
    return '<span class="ub-druck ub-serie ub-n'+i+'" style="--motiv:url('+media+'project696/media/696-u'+i+'.webp'+(Number(i)===10?'?v=1311':'')+')" role="img" aria-label="Bomber · '+unikatSerie[i][1]+' · Unikat 1/1"><i aria-hidden="true"></i></span>';
  }
  window.sv696Druck=key=>Object.hasOwn(SONDER,key)?heimdruck(key):'';
  // Kontoübergreifende Geräteanzeige, ohne lokale Besitz- oder Lesekopie.
  window.svAlbumNeu=async function(button,club,valid,seen=[]){
    const client=typeof SVB!=='undefined'?SVB?.sb:window.SVBC?.sb;
    if(!button||!valid()||!client?.rpc)return;
    const token=button.mlRequest={};
    try{
      const {data,error}=await client.rpc('ml_albumstand',{bereich:club,gesehen:seen});
      if(error||!valid()||token!==button.mlRequest||!Array.isArray(data?.neu))return;
      button.dataset.mlCount=String(data.neu.length);
      button.querySelector('.ml-count')?.remove();
      if(data.neu.length){
        const badge=document.createElement('span');badge.className='ml-count';badge.textContent=data.neu.length;
        button.append(badge);
      }
      button.setAttribute('aria-label','Mörlini öffnen'+(data.neu.length?', '+data.neu.length+' neu':''));
      return Object.assign(data.neu,{feste:data.feste||[]});
    }catch{/* Offline bleibt das Buch benutzbar. */}
  };
  window.sv696AlbumStart=async(valid,uid,wrestling,source)=>{
    if(!valid()||document.querySelector('.ml-start[open]'))return;
    const host=document.createElement('dialog');host.className='p696 ml-start';
    host.innerHTML='<button type="button" aria-label="Schließen">×</button>';
    host.firstChild.onclick=()=>host.close();document.body.append(host);host.showModal();
    const guard=setInterval(()=>{if(!valid())host.close()},350);
    host.addEventListener('close',()=>{clearInterval(guard);host.remove()},{once:true});
    host.addEventListener('close',e=>{if(e.target.matches('.ml-album'))host.close()},true);
    await window.sv696Vereinsbuch(host,()=>host.open&&valid(),uid,wrestling,source);
  };
  const albumOwner=s=>s.verein?(s.valid()?s.uid:null):P696Tracker.owner();
  // Dieselbe Druckerei und Blätterlogik, nur der Datenzugriff ist unterschiedlich.
  window.sv696Vereinsbuch=async function(host,valid,uid,wrestling,source){
    if(!valid()||host.querySelector('.ml-album[open],.ml-wait'))return;
    const wait=document.createElement('button');wait.type='button';wait.className='ml-wait';wait.textContent='Mörlini …';host.append(wait);
    const verein=async()=>{
      let timer;
      try{
        const {data,error}=await Promise.race([SVB.sb.rpc('ml_konto',{}),new Promise((_,no)=>timer=setTimeout(no,8000))]);
        if(error||!valid()||!Array.isArray(data?.unikate))throw Error();
        return data;
      }finally{clearTimeout(timer)}
    };
    try{
      const data=await verein();if(!valid())return;
      const d={},s={verein,uid,valid,wrestling,source,pump:Array.isArray(wrestling),jahr:data.silvester2026===true?'gesammelt':null,koenige:data.dreikoenige2027===true,neujahr:data.neujahr2027===true,spiel:{teilnahme:true}};
      states.set(d,s);wait.remove();
      const sub=moerlini(host,d,s,data.unikate);
      const guard=setInterval(()=>{if(!valid()){sub.querySelectorAll('dialog[open]').forEach(x=>x.close());sub.close()}},350);
      sub.addEventListener('close',()=>{clearInterval(guard);states.delete(d)},{once:true});
    }catch{if(valid()){wait.textContent='Album erneut laden';wait.onclick=()=>{wait.remove();window.sv696Vereinsbuch(host,valid,uid,wrestling,source)}}}
    finally{if(!valid())wait.remove()}
  };
  function moerlini(dlg,d,s,initialUniques){
    const owner=albumOwner(s);
    if(!owner||!dlg.open||states.get(d)!==s)return;
    const sub=blatt(dlg,'Mörlini','<div class="ml-book" tabindex="0" aria-label="Mörlini durchblättern"><button class="ml-cover" type="button" aria-label="Mörlini aufschlagen"></button><div class="ml-paper"><div class="ub-buch"></div></div></div><div class="ny-nav"><button type="button" aria-label="Vorige Seite">‹</button><output aria-live="polite"></output><button type="button" aria-label="Nächste Seite">›</button></div>');
    sub.classList.add('ml-album','ub-album');sub.ohneNeuladen=true;
    const book=sub.querySelector('.ml-book'),cover=book.firstChild,last=book.lastChild;
    const [prev,next]=sub.querySelectorAll('.ny-nav button'),count=sub.querySelector('output');
    const pages=[cover];
    function chapter(title,items,series){
      const paper=document.createElement('section');paper.className='ml-paper ml-dozen';
      paper.dataset.series=series;
      paper.innerHTML='<header>'+title+'<small>696</small></header><div class="ml-grid">'+
        Array.from({length:12},(_,i)=>'<div class="ml-slot"><small>'+String(i+1).padStart(2,'0')+'</small>'+(items[i]||gap)+'</div>').join('')+'</div>';
      book.insertBefore(paper,last);pages.push(paper);
      return paper;
    }
    // Feste Plätze, auch bevor das Konto seine erste Karte besitzt.
    const gap='<span class="ml-missing" aria-label="Noch nicht gesammelt">?</span>';
    const fresh='<img class="ml-null" src="'+nullBild+'" alt="Fresh New Start" aria-label="Fresh New Start">';
    const nye=jahrKarten.map(([id,t],i)=>s.jahr==='gesammelt'?'<div class="ml-ny" data-motiv="'+id+'" style="background-position:'+i*50+'% center" role="img" aria-label="'+esc(t)+'"></div>':gap);
    const kings='<img class="ml-null" src="https://svbsc.kaderwerk.pro/project696/media/696-dreikoenige.webp" alt="Drei Könige" aria-label="Drei Könige">';
    const pump=s.pump===true,club=pump?'pump':'run';
    const source=s.source||dlg.querySelector('[data-sammelbuch],.rc-book')||cover;
    const alive=()=>sub.open&&dlg.open&&owner===albumOwner(s)&&states.get(d)===s;
    function festkarten(keys){
      if(pump)return;
      for(const [key,file,title] of [['fruehling:1','eierlauf','Eierlauf'],['herbst:1','spuksprint','Spuksprint']]){
        const slot=book.querySelector('[data-ml-key="'+key+'"]');
        if(!keys.includes(key)||!slot||slot.querySelector('img'))continue;
        const img=new Image();img.className='ml-null';img.alt=title;img.setAttribute('aria-label',title);
        img.src='https://svbsc.kaderwerk.pro/project696/media/696-'+file+'.webp';
        slot.replaceChildren(slot.querySelector('small'),img);
      }
      bindSlots();
    }
    let newYearSlot,kingsSlot;
    if(pump){
      const kraft=chapter('Kraft und Ausdauer',s.wrestling,'kraft');
      const ids='donner nachtwache el_bomba disco eisenherz koenig orkan atlas kobra finale piper andre'.split(' ');
      kraft.querySelectorAll('.ml-slot').forEach((el,i)=>{if(ids[i])el.dataset.mlKey='kraft:'+ids[i]});
    }else{
      const seasons=[
        ['winter','Winter',[s.verein&&s.neujahr?fresh:gap,s.verein&&s.koenige?kings:gap,...nye]],
        ['fruehling','Frühling',[]],['sommer','Sommer',[]],['herbst','Herbst',[]]
      ];
      for(const [key,title,items] of seasons){
        const paper=chapter('Sonderkarten · '+title,items,key);
        paper.querySelectorAll('.ml-slot').forEach((el,i)=>el.dataset.mlKey=key+':'+(i+1));
      }
      [newYearSlot,kingsSlot]=pages[1].querySelectorAll('.ml-slot');
      for(const slot of [newYearSlot,kingsSlot])slot.classList.add('ml-special-slot');
    }
    const jump=document.createElement('button');jump.className='ml-jump';jump.type='button';jump.hidden=true;
    count.after(jump);
    jump.onclick=()=>{
      const index=pages.findIndex(page=>page.querySelector('.ml-new'));
      if(index>0){go(index);book.focus({preventScroll:true})}
    };
    let unseen=new Set(),pendingSeen=new Set(),readTimer;
    function markPage(){
      clearTimeout(readTimer);
      const page=pages[at],keys=[];
      for(const el of book.querySelectorAll('[data-ml-key]')){
        if(!unseen.has(el.dataset.mlKey)||!el.matches('[data-unikat],:has(.ml-stick)')){
          if(!page.contains(el))el.classList.remove('ml-new');
          continue;
        }
        el.classList.add('ml-new');
        if(page.contains(el)&&!pendingSeen.has(el.dataset.mlKey))keys.push(el.dataset.mlKey);
      }
      const n=book.querySelectorAll('.ml-new').length;
      jump.hidden=at!==0||!n;count.hidden=!jump.hidden;
      jump.textContent=n+' neu →';jump.setAttribute('aria-label','Zur ersten neuen Karte');
      if(!keys.length||document.hidden)return;
      readTimer=setTimeout(async()=>{
        if(!alive()||document.hidden||pages[at]!==page||sub.querySelector('dialog[open]'))return;
        keys.forEach(k=>pendingSeen.add(k));
        const left=await window.svAlbumNeu(source,club,alive,keys);
        if(!left)keys.forEach(k=>pendingSeen.delete(k));
        else if(alive()){keys.forEach(k=>unseen.delete(k));if(pages[at]!==page)markPage()}
      },850);
    }
    sub.addEventListener('ml-loaded',markPage);
    sub.addEventListener('close',e=>{if(e.target!==sub&&alive())markPage()},true);
    document.addEventListener('visibilitychange',markPage);
    sub.addEventListener('close',()=>{
      clearTimeout(readTimer);document.removeEventListener('visibilitychange',markPage);
      if(source.isConnected&&source!==cover)void window.svAlbumNeu(source,club,()=>source.isConnected&&owner===albumOwner(s));
    },{once:true});
    function bindSlots(){
    for(const slot of book.querySelectorAll('.ml-slot:not(:has(.ml-stick))')){
      const art=slot.querySelector('.ml-ny,.ml-null,.ml-wrestling');if(!art)continue;
      const button=document.createElement('button');button.type='button';button.className='ml-stick';
      const label=art.getAttribute('aria-label')||art.querySelector('b')?.textContent||'Karte';
      button.setAttribute('aria-label',label+' ansehen');
      button.onclick=()=>{
        if(owner!==albumOwner(s)||!sub.open)return;
        if(art.matches('.ml-ny')){sammelBuch(sub,s,false,art);return}
        const detail=blatt(sub,label,'<div class="ub-gross">'+art.outerHTML+'</div>');detail.ohneNeuladen=true;folienKarte(detail.querySelector('img.ml-null'));
      };
      slot.append(button);
    }
    }
    bindSlots();pages.push(last);
    let at=0,drag=null;
    const paint=()=>{
      pages.forEach((p,i)=>{p.inert=i!==at;p.style.zIndex=String(pages.length-i);p.style.transform=i<at?'rotateY(-103deg)':'rotateY(0deg)';p.style.visibility=i>at+1?'hidden':'visible'});
      const sheet=pages[at],slots=sheet.querySelectorAll('.ml-slot');
      count.textContent=at===0?'Mörlini':at===pages.length-1?'Unikate':sheet.querySelectorAll('.ml-slot:not(:has([data-owned=false])) .ml-stick').length+' / '+slots.length+' gesammelt';
      prev.disabled=!at;next.disabled=at===pages.length-1;
      markPage();
    };
    function go(i){
      at=Math.min(pages.length-1,Math.max(0,i));paint();
    }
    cover.onclick=next.onclick=()=>go(at+1);prev.onclick=()=>go(at-1);
    book.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1))}};
    book.onpointerdown=e=>{if(e.isPrimary&&e.button===0)drag={x:e.clientX,y:e.clientY,id:e.pointerId}};
    book.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.page){
        if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
        drag.dir=dx<0?1:-1;drag.page=pages[drag.dir===1?at:at-1];
        if(!drag.page||at+drag.dir>=pages.length){drag=null;return}
        // Beim Richtungswechsel die laufende Drehung dort übernehmen, wo sie gerade ist.
        book.setPointerCapture(e.pointerId);
        const matrix=getComputedStyle(drag.page).transform;
        drag.angle=matrix==='none'?0:Math.acos(Math.max(-1,Math.min(1,new DOMMatrixReadOnly(matrix).m11)))*180/Math.PI;
        drag.page.style.transition='none';
      }
      const angle=Math.max(0,Math.min(103,drag.angle-dx*103/book.clientWidth));
      if(!ruhig())drag.page.style.transform='rotateY('+(-angle)+'deg)';
    };
    book.onpointerup=book.onpointercancel=e=>{
      if(e.type==='lostpointercapture'&&e.target!==book)return;
      if(!drag||drag.id!==e.pointerId)return;
      const t=drag;drag=null;if(!t.page)return;
      t.page.style.transition='';go(at+(e.type==='pointerup'&&(t.x-e.clientX)*t.dir>book.clientWidth*.17?t.dir:0));
    };
    book.addEventListener("lostpointercapture",book.onpointercancel);
    paint();book.focus({preventScroll:true});
    void window.svAlbumNeu(source,club,alive).then(keys=>{if(keys&&alive()){unseen=new Set(keys);festkarten(keys.feste);paint()}});
    if((!s.vorschau&&s.spiel?.teilnahme)||spielerBlick(d,s)||d.admin===true&&s.spielleitung===true)unikatAlbum(dlg,d,s,sub,initialUniques);else last.querySelector('.ub-buch').innerHTML=unikatPlaetze();
    if(s.verein||s.vorschau||!s.spiel?.teilnahme)return sub;
    let loadId=0;
    function setNewYear(earned,royal=false){
      for(const [slot,hasCard,card] of [[newYearSlot,earned,fresh],[kingsSlot,royal,kings]]){
        if(!!slot.querySelector('.ml-null')===hasCard)continue;
        slot.replaceChildren(slot.querySelector('small'));
        slot.insertAdjacentHTML('beforeend',hasCard?card:gap);
      }
      bindSlots();paint();
    }
    async function history(){
      const seq=++loadId;let timer;
      const valid=()=>sub.open&&dlg.open&&owner===albumOwner(s)&&states.get(d)===s&&seq===loadId;
      const status=sub.querySelector('.p696sp-status');
      status.replaceChildren();
      try{
        const data=await Promise.race([P696Tracker.rpc('p696_moerlini',{c:d.id}),new Promise((_,no)=>timer=setTimeout(()=>no(Error()),9000))]);
        if(!valid())return;
        if(!data)throw Error();
        setNewYear(data.neujahr2027===true,data.dreikoenige2027===true);
      }catch{
        if(!valid())return;
        const retry=document.createElement('button');retry.type='button';retry.textContent='Sonderkarten erneut laden';
        retry.onclick=history;status.replaceChildren(retry);
      }finally{clearTimeout(timer)}
    }
    history();
    const hideHistory=()=>{
      if(!sub.open)return;
      if(owner!==albumOwner(s)||states.get(d)!==s){sub.close();return}
      if(document.hidden){
        loadId++;setNewYear(false);
        sub.querySelector('dialog[open]')?.close();
      }else history();
    };
    document.addEventListener('visibilitychange',hideHistory);
    sub.addEventListener('close',()=>document.removeEventListener('visibilitychange',hideHistory),{once:true});
  }
  function unikatDetail(sub,i,label){
    const detail=blatt(sub,unikatSerie[i][1],'<div class="ub-gross">'+unikatDruck(i)+'</div><p class="ub-owner"></p>');
    detail.ohneNeuladen=true;
    detail.querySelector('.ub-owner').textContent=label;
    const art=detail.querySelector('.ub-druck');
    art.onpointermove=e=>{
      if(ruhig())return;
      const r=art.parentElement.getBoundingClientRect(),v=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
      art.style.setProperty('--foil-x',(85-v*70)+'%');art.style.transform='perspective(800px) rotateX('+Math.max(-8,Math.min(8,(.5-(e.clientY-r.top)/r.height)*16))+'deg) rotateY('+((v-.5)*27)+'deg)';
    };
    art.onpointerleave=art.onpointercancel=art.onpointerup=()=>{art.style.transform='';art.style.removeProperty('--foil-x')};
    return detail;
  }
  window.sv696Packfund=(key,valid)=>{
    const i=unikatSerie.findIndex(([id])=>id===key);
    if(i<0||!valid()||document.querySelector('.jr-fund'))return;
    const host=document.createElement('div');host.className='p696 jr-fund';
    document.body.append(host);
    const detail=unikatDetail(host,i,'Dein Unikat · 1/1');
    const guard=setInterval(()=>{if(!valid())detail.close()},300);
    detail.addEventListener('close',()=>{clearInterval(guard);host.remove()},{once:true});
  };
  function iconReserve(){
    return Array.from({length:Math.max(0,12-unikatSerie.length)},(_,i)=>'<span class="ub-frei ml-reserve" aria-label="Albumplatz '+(i+1+unikatSerie.length)+'"><b>'+(i+1+unikatSerie.length)+'</b>1/1</span>').join('');
  }
  function unikatPlaetze(){
    // Nur neutrale Druckplätze, kein erfundener Besitz oder Entdeckungsstand.
    return '<div class="ub-stand"><b>Icons · Unikate</b><span>1 / 1</span></div><div class="ub-raster">'+
      unikatSerie.map((_,i)=>{const nr=String(i+1).padStart(2,'0');
        return '<span class="ub-frei" aria-label="Albumplatz '+nr+'"><b>'+nr+'</b>1/1</span>';
      }).join('')+iconReserve()+'</div>';
  }
  function unikatAlbum(dlg,d,s,sub,initialUniques){
    const owner=albumOwner(s);
    const box=sub.querySelector('.ub-buch');
    const aktuell=()=>sub.open&&dlg.open&&owner===albumOwner(s)&&states.get(d)===s;
    let token=0;
    async function laden(){
      if(!aktuell()){sub.close();return}
      const nr=++token;
      box.innerHTML=unikatPlaetze()+'<p role="status">Album wird geladen …</p>';
      let timer;
      try{
        // Beim Aufschlagen liegen die Unikate bereits vor. Beim Zurückkehren neu lesen.
        const request=s.verein
          ? (nr===1&&initialUniques?Promise.resolve(initialUniques):s.verein().then(a=>a.unikate))
            .then(rows=>rows.map(({motiv,entdeckt,meins})=>({motiv,gezogen:entdeckt,meins})))
          : P696Tracker.rpc('p696_bomber_unikate',{c:d.id});
        const data=await Promise.race([request,new Promise((_,no)=>timer=setTimeout(()=>no(Error()),9000))]);
        if(!aktuell()||nr!==token)return;
        const karten=unikatSerie.map(([id],i)=>data.find(x=>x.motiv===id)||(i>=10&&data.length===10?{motiv:id,gezogen:false,meins:false}:null));
        if(karten.some(x=>typeof x?.gezogen!=='boolean'))throw Error();
        const n=karten.filter(x=>x.gezogen).length;
        box.innerHTML=(n?'':'<p>Öffne ein Pack und entdecke das erste Unikat.</p>')+'<div class="ub-stand"><b>Icons · '+n+' / 12 entdeckt</b><span>'+karten.filter(x=>x.meins).length+' von dir</span></div><div class="ub-raster">'+karten.map((x,i)=>{
          const num=String(i+1).padStart(2,'0');
          return x.gezogen?'<button type="button" data-unikat="'+i+'" aria-label="'+unikatSerie[i][1]+(x.meins?' · Deine Karte':'')+'">'+unikatDruck(i)+(x.meins?'<i class="ml-gold" aria-hidden="true"></i>':'')+'</button>':'<span class="ub-frei" aria-label="Motiv '+num+' noch frei"><b>'+num+'</b>1/1</span>';
        }).join('')+iconReserve()+'</div>'+(s.verein?'':'<details><summary>Chancen pro Pack</summary><p>Bronze 1 % · Silber 2 % · Gold 3 % · Legende 5 %</p><p>Jedes Motiv gibt es nur einmal. Sind alle vergeben, pausiert die Ziehung. Bei Vereinsaustritt oder Kontolöschung wird die Karte wieder frei. Kein Spielvorteil.</p></details>');
        for(const b of box.querySelectorAll('[data-unikat]'))b.dataset.mlKey='icon:'+unikatSerie[Number(b.dataset.unikat)][0];
        const first=karten.find(x=>x.gezogen&&x.besitzer&&!x.meins);
        if(first&&s.spielleitung){
          const line=document.createElement('p');line.className='ml-found';
          line.textContent=karten.filter(x=>x.gezogen&&x.besitzer).map(x=>unikatSerie.find(([id])=>id===x.motiv)[1]+' · '+x.besitzer).join('  /  ');
          box.querySelector('.ub-raster').after(line);
        }
        sub.dispatchEvent(new Event('ml-loaded'));
        for(const b of box.querySelectorAll('[data-unikat]'))b.onclick=()=>{
          if(!aktuell())return;
          const i=Number(b.dataset.unikat),x=karten[i];
          unikatDetail(sub,i,x.meins?'Dein Unikat':x.besitzer?'Gezogen von '+x.besitzer:'Im Verein vergeben');
        };
      }catch{
        if(!aktuell()||nr!==token)return;
        box.innerHTML=unikatPlaetze()+'<button class="p696sp-knopf" type="button">Album erneut laden</button>';
        box.querySelector('button').onclick=laden;
      }finally{clearTimeout(timer)}
    }
    const resume=()=>{if(!document.hidden){sub.querySelector('dialog[open]')?.close();laden()}};
    document.addEventListener('visibilitychange',resume);
    sub.addEventListener('close',()=>document.removeEventListener('visibilitychange',resume),{once:true});
    laden();
  }
  function sammelBuch(dlg,s,neu=false,selected=null){
    const motive=s.jahr==='gesammelt'?jahrKarten.map(([id,titel,satz],i)=>
      '<article class="ny-card" data-motiv="'+id+'"><div class="ny-print" style="--bild:'+i*50+'%"></div><small>696 RUN CLUB · 0'+(i+1)+' / 03</small><b>'+titel+'</b><span>'+satz+'</span></article>'):[];
    const gold=(s.jahrGold||[]).map((n,i)=>'<article class="ny-card ny-gold"><small>SILVESTER · GOLDTICKET 0'+(i+1)+'</small><div class="ny-coin">'+MUENZE+'</div><b>+'+n+' Gold</b><span>Gutgeschrieben</span></article>');
    const seiten=neu?[motive[0],gold[0],motive[1],gold[1],motive[2]].filter(Boolean):motive;
    if(!seiten.length)return;
    const sub=blatt(dlg,neu?'Silvester-Pack':'Sammelalbum','<div class="ny-deck" tabindex="0" aria-label="Durchblättern">'+seiten.join('')+'</div><div class="ny-nav"><button type="button" aria-label="Vorige Seite">‹</button><output></output><button type="button" aria-label="Nächste Seite">›</button></div>');
    sub.classList.add('ny-album');sub.ohneNeuladen=true;
    if(neu)sub.danach=()=>{if(dlg.open&&frischOrt?.dlg===dlg)frischNeu().catch(()=>{})};
    if(neu)sub.classList.add('ny-neu');
    const deck=sub.querySelector('.ny-deck'),[links,rechts]=sub.querySelectorAll('.ny-nav button'),zahl=sub.querySelector('output');
    let index=-1;
    const zeichnen=()=>{
      const i=Math.round(deck.scrollLeft/Math.max(1,deck.scrollWidth-deck.clientWidth)*(seiten.length-1));
      if(index===i)return;
      index=i;links.disabled=i===0;rechts.disabled=i===seiten.length-1;
      zahl.textContent=(i+1)+' / '+seiten.length;
      [...deck.children].forEach((el,j)=>el.classList.toggle('ny-aktiv',i===j));
    };
    const vor=delta=>deck.children[index+delta]?.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    links.onclick=()=>vor(-1);rechts.onclick=()=>vor(1);deck.onscroll=zeichnen;
    deck.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();vor(e.key==='ArrowRight'?1:-1)}};
    sub.querySelector('[data-zu]').textContent=neu?'Gesammelt':'Zurück';
    if(selected){
      const key=selected.dataset.motiv;
      const item=[...deck.querySelectorAll('[data-motiv],.p696sp-sk')].find(el=>key?el.dataset.motiv===key:el.getAttribute('aria-label')===selected.getAttribute('aria-label'));
      if(item)deck.scrollLeft=item.offsetLeft-deck.offsetLeft-(deck.clientWidth-item.offsetWidth)/2;
    }
    zeichnen();deck.focus({preventScroll:true});
  }
  function jahrPlatz(d,s,album=false){
    if(d.id!=='00000000-0696-4000-8000-000000000002'||!s.spiel?.teilnahme||s.vorschau||!s.spiel.heute)return '';
    if(s.spiel.heute<'2026-12-31')return album?'':'<div class="ny-pack"><div><small>31.12. · 696 RUN CLUB</small><b>Hol dir das exklusive Silvester-Pack</b><span>6,9 km in einem Challenge-Lauf am 31.12.</span></div></div>';
    return '<div data-jahr="'+(album?'album':'club')+'" data-jahrtag="'+(s.spiel.heute==='2026-12-31'?'silvester':'danach')+'" hidden></div>';
  }
  function jahrBinden(dlg,d,s){
    const slot=dlg.querySelector('[data-jahr]'),uid=P696Tracker.owner();
    if(!slot||!uid)return;
    const valid=()=>dlg.open&&slot.isConnected&&uid===P696Tracker.owner()&&states.get(d)===s;
    const album=slot.dataset.jahr==='album';
    const lesen=async oeffnen=>{
      let timer;
      try{return await Promise.race([P696Tracker.rpc('p696_silvester',{c:d.id,oeffnen}),new Promise((_,no)=>{timer=setTimeout(()=>no(Error()),9000)})]);}
      finally{clearTimeout(timer)}
    };
    function zeigen(neu){
      sammelBuch(dlg,s,neu);
    }
    function render(){
      if(!valid())return;
      const gewonnen=s.jahr==='gesammelt',offen=s.jahr==='offen';
      slot.hidden=gewonnen?(!album||!!dlg.querySelector('[data-sammelbuch]')):!offen&&s.spiel.heute!=='2026-12-31';
      if(slot.hidden)return;
      slot.innerHTML='<div class="ny-pack"><div><small>696 · SILVESTER 2026</small><b>'+(gewonnen?'Sammelalbum':offen?'Silvester-Pack':'Hol dir das exklusive Silvester-Pack')+'</b><span>'+(gewonnen?'Silvester · 3 von 3':offen?'Dein Lauf wurde bestätigt.':'31.12. · 6,9 km in einem Challenge-Lauf')+'</span></div></div>';
      if(!offen&&!gewonnen)return;
      const btn=document.createElement('button');btn.type='button';btn.className='p696sp-knopf';btn.textContent=gewonnen?'Karten ansehen':'Silvester-Pack öffnen';
      slot.firstChild.append(btn);
      btn.onclick=async()=>{
        if(!valid()||btn.disabled)return;
        if(gewonnen)return zeigen(false);
        btn.disabled=true;btn.textContent='Öffnet …';
        try{
          const r=await lesen(true);if(!valid())return;
          if(r?.status!=='gesammelt')throw Error();
          s.jahrGold=Array.isArray(r.gold)?r.gold.filter(Number.isSafeInteger).slice(0,2):[];s.jahr='gesammelt';render();zeigen(true);
        }catch{if(valid()){
          btn.disabled=false;btn.textContent='Erneut versuchen';
          const hinweis=slot.querySelector('.ny-pack span');
          hinweis.setAttribute('role','status');hinweis.textContent='Öffnen noch nicht bestätigt.';
        }}
      };
    }
    if(s.jahr&&!slot.firstChild)render();
    if(s.jahr==='gesammelt'||(s.jahrZeit&&Date.now()-s.jahrZeit<30000))return;
    if(!s.jahrLaden)s.jahrLaden=lesen(false).finally(()=>{s.jahrLaden=null});
    s.jahrLaden.then(r=>{
      if(!valid()||s.jahr==='gesammelt')return;
      if(!['offen','gesammelt','gesperrt'].includes(r?.status))throw Error();
      s.jahrZeit=Date.now();
      if(s.jahr===r.status)return;
      s.jahr=r.status;render();
    }).catch(()=>{
      if(!valid()||s.jahr||slot.firstChild||(!album&&s.spiel.heute!=='2026-12-31'))return;
      slot.hidden=false;
      slot.innerHTML='<button type="button" class="p696sp-knopf">Silvester-Pack erneut laden</button>';
      slot.firstChild.onclick=()=>{slot.replaceChildren();slot.hidden=true;jahrBinden(dlg,d,s)};
    });
  }
  function tischPacks(sp,owner){
    if(!owner||!sp?.teilnahme||sp.pause||!Array.isArray(sp.packs_offen))return [];
    const day=heute(),clock=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    const seen=new Set();
    return zuerst(sp.packs_offen.filter(x=>{
      if(!x?.id||seen.has(x.id)||!Object.hasOwn(GARN,x.stufe)||x.meins!==true||x.person&&x.person!==owner||x.geoeffnet||x.gestrichen||x.quelle==='test')return false;
      if(x.ablauf&&(x.ablauf<day||x.ablauf===day&&clock>(x.ablauf_zeit||'23:59')))return false;
      seen.add(x.id);return true;
    }));
  }
  function kartenHtml(d,s){
    if(!s.vorschau&&(!s.deskOwner||s.deskOwner!==P696Tracker.owner()))return '';
    const sp=s.spiel||{},hand=Array.isArray(sp.hand)?sp.hand.filter(x=>x&&x.meins!==false&&(!x.besitzer||x.besitzer===s.deskOwner)):[];
    const active=hand.some(x=>x.aktiviert);
    const visible=hand.filter(x=>{
      if(!x.id||x.aktiviert||typeof sp.laufkarten_an!=='boolean'||!Object.hasOwn(SONDER,x.sonder))return false;
      if(x.sonder==='vorlage')return Array.isArray(x.vorlage_an)&&x.vorlage_an.length>0;
      if(x.sonder==='videobeweis')return !!x.video_an;
      if(ANGRIFF.has(x.sonder))return EX&&sp.angriffe_an===true;
      return sp.laufkarten_an&&!active&&x.spielbar===true&&['joker','doppelpack','elfmeter','doppelpass'].includes(x.sonder);
    });
    const packs=s.vorschau?[]:tischPacks(sp,s.deskOwner),pack=packs[0];
    const totals=s.summen||{},distance=Number.isFinite(totals.meter)?km(totals.meter):'';
    const measured=n=>Number.isFinite(n)&&n>=0;
    const readings=[[totals.einheiten,'Einheiten'],[totals.minuten,'Minuten']].filter(([n])=>measured(n));
    const watch='<section class="rc-wrist"><small>696 RUN CLUB</small>'+
      (measured(totals.meter)?'<strong>'+distance+' <small>km</small></strong>':'<strong>Dein Laufprofil</strong>')+
      (readings.length?'<dl>'+readings.map(([n,label])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>':'')+
      (!measured(totals.meter)&&!readings.length?'<p>Hier siehst du deine Strecke und Trainingszeit nach dem Lauf.</p>':'')+'</section>';
    const desk='<div class="rc-desk"><div class="rc-objects">'+
      '<button type="button" class="rc-book" data-sammelbuch '+(!s.vorschau&&sp.teilnahme?'data-unikate':'')+' aria-label="Mörlini öffnen"><img src="project696/media/696-moerlini.webp" alt="Mörlini"></button>'+
      '<button type="button" class="rc-watch" aria-label="Meine Laufwerte" data-desk-open="stats"><img src="project696/media/696-watch.webp" alt=""><b>'+(distance?distance+'<small>KM</small>':'696')+'</b></button>'+
      (pack?'<button type="button" class="rc-parcel" data-spiel="oeffnen" data-pack="'+esc(pack.id)+'" aria-label="'+esc(packName(pack))+' öffnen · '+packs.length+(packs.length===1?' Pack':' Packs')+'">'+packs.slice(0,4).reverse().map(x=>packSvg(x.stufe,false,lookArt(x))).join('')+'</button>':'')+
      (visible.length?'<button type="button" class="rc-stack" data-desk-open="hand" aria-label="Meine Karten öffnen · '+visible.length+(visible.length===1?' Karte':' Karten')+'">'+visible.slice(0,6).reverse().map(x=>'<span class="rc-mini">'+heimdruck(x.sonder)+'</span>').join('')+'</button>':hand.length?'<button type="button" class="ml-rest" data-desk-open="hand" aria-label="Meine Karten ansehen">Karten</button>':'<span class="ml-rest" role="img" aria-label="Leere Kartenablage">Karten</span>')+
      '</div></div>';
    const stacks=new Map();
    for(const card of hand)stacks.set(card.sonder,(stacks.get(card.sonder)||0)+1);
    const art=k=>ANGRIFF.has(k)?'angriff':k==='schienbeinschoner'?'schutz':'karte';
    const zeig=hand.slice(-3);
    const fach=zeig.length?'<div class="p696sp-fach n'+zeig.length+'" tabindex="0" role="group" aria-label="Zuletzt gesammelt">'+zeig.map((x,i)=>'<div class="p696sp-sonder '+art(x.sonder)+' '+patchTon(x.sonder)+(i===zeig.length-1?' vorn':'')+'">'+heimdruck(x.sonder)+'</div>').join('')+'</div>':'';
    const handTxt=hand.length&&typeof sp.laufkarten_an==='boolean'?laufkartenHand(hand,sp.laufkarten_an,sp.angriffe_an,sp):hand.length?
      '<p class="p696sp-leise klein">Ausspielen geht noch nicht.</p><ul class="p696sp-handliste">'+Array.from(stacks,([key,count])=>'<li>'+itemPatch(key)+'<b>'+esc((SONDER[key]||[key])[0])+(count>1?' ×'+count:'')+'</b><span class="p696sp-leise klein">'+esc((SONDER[key]||[0,''])[1])+'</span></li>').join('')+'</ul>':
      '<div class="p696sp-k"><b>Noch keine Sonderkarte</b><span class="p696sp-leise">Du findest sie in Packs.</span></div>';
    const st=sp.stempel||{},schritte=st.schritte||{},n=st.n||0;
    const stempel=Array.from({length:16},(_,i)=>{const k=schritte[String(i+1)];const voll=i<n;
      return '<span aria-label="'+(i+1)+(voll?' erledigt':' offen')+(k?', '+esc(STUFE[k])+'-Pack':'')+'" class="p696sp-st'+(voll?' voll':'')+(k?' bonus '+esc(k):'')+'"'+(k&&!voll?' style="--garn:'+GARN[k]+'"':'')+'>'+(voll?'✓':k?'':String(i+1))+'</span>';}).join('');
    const naechster=Object.keys(schritte).map(Number).sort((a,b)=>a-b).find(x=>x>n),letzter=Object.keys(schritte).map(Number).sort((a,b)=>b-a)[0];
    const mauern=(liste,best)=>(liste||[]).map(m=>'<li class="'+(m.geknackt?'ok':'')+'" aria-label="'+mauerTxt(m.zeit)+(m.geknackt?' geknackt':best?', noch '+dauer(best-m.zeit+1):', offen')+'"><b aria-hidden="true">'+mauerTxt(m.zeit)+'</b><span aria-hidden="true">'+(m.geknackt?'✓':best?'NOCH '+dauer(best-m.zeit+1):'OFFEN')+'</span></li>').join('');
    const mauerBlock=(titel,liste,best,strecke)=>!(liste||[]).length?'':'<div class="p696sp-mauerblock" data-mauern="'+strecke+'"><div class="p696sp-zeile zwischen p696sp-zeitenkopf"><b class="p696sp-heim mittel">'+titel.replace(/(10|5) km$/, '<span class="rc-unit">$1 km</span>')+'</b><span class="p696sp-leise klein">'+(best?'Bestzeit '+dauer(best):'noch keine Zeit')+'</span></div><ul class="p696sp-mauern2">'+mauern(liste,best)+'</ul></div>';
    return '<div class="p696sp p696sp-seite" data-spiel-karten data-frisch="karten">'+kopf('','Meine Sammlung',ichKnopf,'')+desk+jahrPlatz(d,s,true)+
      '<details class="rc-drawer" data-drawer="hand"><summary>Karten · '+hand.length+'</summary>'+fach+(EX?EX.startZeilen(sp):'')+handTxt+'</details>'+
      '<details class="rc-drawer" data-drawer="stats"><summary>Meine Laufwerte</summary>'+watch+
      (Number.isInteger(st.n)&&st.schritte?'<div class="p696sp-stempelkarte"><div class="p696sp-zeile zwischen p696sp-sammelkopf"><b class="p696sp-heim mittel">Stempelkarte</b><span class="p696sp-leise klein">'+esc(n)+' von 16 Einheiten</span></div><div class="p696sp-stempel2" role="group" aria-label="16 Trainingsstempel">'+stempel+'</div>'+
        '<p class="p696sp-goldtext">'+(naechster?'Noch '+(naechster-n)+(naechster-n===1?' Einheit':' Einheiten')+' bis zum '+esc(STUFE[schritte[naechster]])+'-Pack.'+(letzter&&letzter!==naechster?' Am Ende wartet ein '+esc(STUFE[schritte[letzter]])+'-Pack.':'') :n>=16?'Stempelkarte voll.':'')+'</p></div>':'')+
      (sp.mauern?.liste?.length||sp.mauern?.zehn?.length?'<div class="p696sp-k rc-milestones">'+mauerBlock('Schallmauern 5 km',sp.mauern?.liste,sp.mauern?.best,5)+mauerBlock('Schallmauern 10 km',sp.mauern?.zehn,sp.mauern?.best_zehn,10)+
        '<p class="p696sp-leise klein">Jede Schallmauer bringt einmal ein Gold-Pack. Laufband zählt hier nicht.</p></div>':'')+
      zeilenKnopf('regeln','Alle Karten und Chancen','',' data-teil="sonder"')+'</details></div>';
  }

  // Reiter der Hülle: vor der Anmeldung ohne Leiste (11), vor dem Start Start, Verlauf und Tabelle (Lukas, 24.12.2026), danach dazu Squad und Karten (01).
  function spielerBlick(d,s){
    return !!s?.vorschau&&darfProben(d,s.anmeldung,s);
  }
  function reiter(d){
    const s=states.get(d),sp=s?.spiel,erlaubt=['team'];
    if(s?.spielleitung||d?.admin)erlaubt.push('admin');
    // Ohne Spielstand (Netz) bleibt Aufzeichnen für Mitglieder erreichbar
    if(s&&!s.anmeldung&&!sp?.teilnahme&&s.teilnahme){if(s.offen||laufZurueck(d))erlaubt.push('lauf');erlaubt.push('profil','puls');return {nav:[],erlaubt};}
    if(!s&&laufZurueck(d))erlaubt.push('lauf');
    if(!spielerBlick(d,s)&&(!s||s.anmeldung||!sp?.teilnahme))return {nav:[],erlaubt};
    erlaubt.push('profil','karten','puls','tabelle');
    const leiste=[['team','Start'],['puls','Feed'],['squad','Squad'],['tabelle','Tabelle'],['karten','Karten']];
    if(!sp.vor_start){erlaubt.push('squad');if(!s.vorschau)erlaubt.push('lauf')}
    return {nav:leiste.filter(([k])=>!sp.vor_start||['team','puls','tabelle'].includes(k)).map(([k,t])=>[k,t,ikon(k)]),erlaubt};
  }
  // Kopf für Seiten, deren Inhalt ui.js baut (Aufzeichnen, Profil, Verwaltung der Runde)
  const zurueck=ziel=>'<button type="button" class="p696sp-zurueck" data-go="tab/'+esc(ziel||'team')+'">Zurück</button>';
  function kopfSeite(tab,von){
    if(tab==='club')return kopf('696 Run Club','Challenge');
    if(tab==='lauf')return kopf('696 Run Club','Lauf aufzeichnen',zurueck('team'));
    if(tab==='profil')return kopf('696 Run Club','Dein Bereich',zurueck(von&&von!=='profil'?von:'team'),'Profil, Regeln, Krank melden und deine Daten');
    return '';
  }
  let extraJetzt=null;
  function seite(tab,d,extra){
    const s=states.get(d);extraJetzt=extra||null;
    if(!s)return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Einen Moment')+laufZurueck(d)+'<div class="p696sp-k"><p>Die Runde lädt gerade nicht.</p><button type="button" class="p696-btn primary" data-runde-neu>Erneut laden</button></div></div>';
    if(tab==='puls'&&s.feedLaedt&&!s.spielverlauf)return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Feed')+'<p role="status" data-feed-laden>Beiträge werden geladen …</p></div>';
    if(tab==='admin'&&s.spielleitung&&s.leitung)return leitungHtml(d,s);
    if(spielerBlick(d,s)&&tab!=='admin'){
      if(tab==='tabelle'&&!Array.isArray(s.tabelle?.zeilen)||tab==='puls'&&!Array.isArray(s.spielverlauf?.eintraege))
        return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club',tab==='puls'?'Feed':'Tabelle')+'<button type="button" class="p696-btn" data-runde-neu>Erneut laden</button></div>';
      if(tab==='karten')return kartenHtml(d,s);
    }else if(s.anmeldung&&tab!=='admin')return anmeldungHtml(d,s.anmeldung,s)||'<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Du bist dabei')+'</div>';
    if(tab==='admin')return s.spielleitung&&s.leitung?leitungHtml(d,s):'<div class="p696sp p696sp-seite">'+kopf('','Runde verwalten',zurueck('team'))+'</div>';
    if(tab==='puls')return Array.isArray(s.spielverlauf?.eintraege)?spielVerlaufHtml(d,s):verlaufHtml(d,s);
    if(tab==='squad'){
      try{return squadHtml(d,s)||'<div class="p696sp p696sp-seite">'+kopf('','Dein Squad')+'<div class="p696sp-k"><p>Dein Squad gibt es ab dem Start der Runde.</p></div></div>';}
      catch{return squadRetry();}
    }
    if(tab==='tabelle')return tabelleHtml(d,s);
    if(tab==='karten')return kartenHtml(d,s);
    // Lädt der Spielstand nicht, bleibt Eintragen trotzdem möglich (der Stand der Einheiten kommt getrennt)
    return startHtml(d,s)||'<div class="p696sp p696sp-seite" data-spiel-start'+(s.teilnahme?' data-frisch="team"':'')+'>'+kopf('696 Run Club','Dein Start',ichKnopf)+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+gestrichenHtml(d,s)+leitHinweis(s)+
      (s.teilnahme&&laufZurueck(d)||(s.teilnahme&&s.offen?laufEinstieg(d,s):''))+
      '<div class="p696sp-k"><p>Spielstand gerade nicht verfügbar.</p><button type="button" class="p696-btn primary" data-stand-neu>Erneut laden</button></div>'+
      zeilenKnopf('tab/puls','Verlauf ansehen','')+'</div>';
  }
  // Alte Einbindung in die Hülle der Laufchallenge: in Spielrunden nicht mehr benutzt (ui.js nimmt seite und reiter).
  function html(){return '';}
  function vorFotos(dlg,d,s,msg){
    dlg.__vorEnde?.();
    dlg.__vorBilder?.disconnect();
    if(!dlg.querySelector('[data-spiel-verlauf]')||typeof IntersectionObserver==='undefined')return;
    const uid=P696Tracker.owner(),wartend=new Set(),ende=new AbortController();
    let aktiv=0;
    const aktuell=b=>!ende.signal.aborted&&uid&&!window.__svbcOut&&dlg.open&&dlg.contains(b)&&uid===P696Tracker.owner()&&dlg.__vorBilder===io;
    async function laden(b){
      if(!aktuell(b)||navigator.onLine===false||document.hidden)return;
      const ref=b.dataset.ref;
      let job=b.__fotoAbruf;
      if(!job||job.uid!==uid||job.ref!==ref||job.runde!==d.id){
        job=b.__fotoAbruf={uid,ref,runde:d.id,promise:api2(d,'foto',{ref})};
      }
      let r;
      try{r=await job.promise}
      finally{if(b.__fotoAbruf===job)delete b.__fotoAbruf}
      if(!aktuell(b)||b.dataset.ref!==ref)return;
      if(!/^data:image\/jpeg;base64,/.test(r?.foto))throw Error('foto');
      const img=new Image();img.alt='Foto von '+b.dataset.titel;img.src=r.foto;
      try{await img.decode()}catch{
        if(aktuell(b)&&b.dataset.ref===ref){b.textContent='Foto erneut laden';b.setAttribute('aria-label',b.textContent)}
        return;
      }
      if(!aktuell(b)||b.dataset.ref!==ref)return;
      b.replaceChildren(img);
      if(!s.spielleitung&&!ref.endsWith(uid)&&('hochladen' in (s.meinFoto||{}))){
        const melden=document.createElement('button');melden.type='button';melden.dataset.vormelden='';melden.className='p696sp-textknopf';melden.setAttribute('aria-label','Foto melden');melden.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 21V4h14l-3 5 3 5H5"/></svg>';
        // Beim erneuten Binden des Feeds bleibt das bereits sichtbare Bild erhalten.
        melden.onclick=()=>{if(dlg.open&&dlg.contains(b)&&b.dataset.ref===ref&&b.contains(img)&&!window.__svbcOut&&uid===P696Tracker.owner()&&states.get(d)===s)fotoMelden(dlg,d,{ref,name:b.dataset.titel,bild:r.foto},msg);};
        const bar=b.parentElement.querySelector('.unten > .p696sp-zeile');if(bar)bar.prepend(melden);else b.parentElement.append(melden);
      }
    }
    function weiter(){
      if(ende.signal.aborted||document.hidden||navigator.onLine===false)return;
      while(aktiv<2&&wartend.size){
        const b=wartend.values().next().value;
        wartend.delete(b);io.unobserve(b);
        if(!aktuell(b))continue;
        aktiv++;b.setAttribute('aria-busy','true');
        laden(b).catch(()=>{
          if(!aktuell(b))return;
          if(navigator.onLine===false||document.hidden){io.observe(b);return}
          b.textContent='Foto öffnen';b.setAttribute('aria-label',b.textContent);
        }).finally(()=>{
          if(aktuell(b))b.removeAttribute('aria-busy');
          aktiv--;weiter();
        });
      }
    }
    const io=dlg.__vorBilder=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.isIntersecting&&aktuell(e.target))wartend.add(e.target);
        else wartend.delete(e.target);
      }
      weiter();
    },{rootMargin:'120px'});
    dlg.__vorEnde=()=>{
      ende.abort();io.disconnect();wartend.clear();
      dlg.querySelectorAll('.p696sp-vorfoto[aria-busy]').forEach(b=>b.removeAttribute('aria-busy'));
      delete dlg.__vorEnde;
    };
    dlg.addEventListener('close',()=>{if(!dlg.open)dlg.__vorEnde?.()},{signal:ende.signal});
    document.addEventListener('visibilitychange',weiter,{signal:ende.signal});
    window.addEventListener('online',weiter,{signal:ende.signal});
    dlg.querySelectorAll('[data-spiel-verlauf] .bonus [data-spiel="foto"]').forEach(b=>{
      if(b.querySelector('img'))return;
      b.classList.add('p696sp-vorfoto');b.setAttribute('aria-label','Foto öffnen');
      io.observe(b);
    });
  }
  function rangTasten(dlg){
    for(const row of dlg.querySelectorAll('[data-spiel-tabelle] .p696sp-ranks,[data-spiel-tabelle] .p696sp-wsicht')){
      row.onkeydown=e=>{
        if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
        const tabs=[...row.querySelectorAll('[role="tab"]:not(:disabled)')],i=tabs.indexOf(e.target);
        if(i<0)return;
        const n=tabs.length;
        let next;
        switch(e.key){
          case 'ArrowLeft':next=(i+n-1)%n;break;
          case 'ArrowRight':next=(i+1)%n;break;
          case 'Home':next=0;break;
          case 'End':next=n-1;break;
          default:return;
        }
        e.preventDefault();e.stopPropagation();
        if(next!==i)tabs[next].click();
      };
    }
  }
  function bind(dlg,d,refresh,msg,zeichnen){
    rangTasten(dlg);
    const sort=dlg.querySelector('[data-rank-sort]'),rangState=states.get(d);
    if(rangState?.tabTab==='duell')void turnierLaden(dlg,d,rangState).catch(()=>{});
    if(sort&&rangState){
      rangSortieren(sort,!!rangState.letzteZuerst,false);
      sort.onclick=()=>{
        rangState.letzteZuerst=sort.getAttribute('aria-pressed')!=='true';
        rangSortieren(sort,rangState.letzteZuerst,true);
      };
    }
    const introOwner=P696Tracker.owner();
    if(dlg.querySelector('[data-spiel-start]')&&states.get(d)?.teilnahme&&!d.jugendschutz)
      window.svPackIntro?.('lauf',introOwner,()=>dlg.open&&introOwner===P696Tracker.owner()&&!!dlg.querySelector('[data-spiel-start]'));
    dlg.querySelectorAll('details.p696sp-adminfold').forEach((group,i)=>{
      const state=dlg.__rcGroups||(dlg.__rcGroups={});
      group.open=!!state[i];
      group.ontoggle=()=>{if(group.isConnected)state[i]=group.open;};
    });
    // Doppeltipp: Der zweite Tipp nach dem Schließen eines Blatts trifft sonst die Leiste darunter (Blätter stehen unten am Rand)
    if(!dlg.__zuSchutz){dlg.__zuSchutz=true;
      dlg.addEventListener('click',e=>{
        if(e.target.closest('dialog.p696-sheet,dialog.p696sp-packblatt')){letzterTipp=e.target.closest('button')?.getBoundingClientRect()||null;return;}
        const wert=e.target.closest('[data-zielwert]');
        if(wert){
          letzterTipp=null;
          const prozent=wert.getAttribute('aria-pressed')!=='true';
          wert.closest('ol').querySelectorAll('[data-zielwert]').forEach(b=>{
            b.setAttribute('aria-pressed',String(prozent));
            b.firstElementChild.hidden=prozent;
            b.lastElementChild.hidden=!prozent;
          });
          return;
        }
        const r=letzterTipp;
        // Nach einem bewussten Tipp an anderer Stelle ist die alte Fläche frei.
        // Sonst sperrt sie z.B. die Laufkarte nach Öffnen von Menü und Hand.
        if(r&&Date.now()-blattZu<450&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8){e.stopPropagation();e.preventDefault();return;}
        letzterTipp=null;
      },true);}
    const s=states.get(d);
    if(!s||dlg.querySelector('[data-squad-retry]')){
      const neu=dlg.querySelector('[data-runde-neu],[data-squad-retry]'),konto=P696Tracker.owner();
      if(neu)neu.onclick=async()=>{
        if(neu.disabled||!neu.isConnected||!dlg.open||!konto||konto!==P696Tracker.owner())return;
        neu.disabled=true;neu.textContent='Wird geladen …';
        try{await refresh(d.id);}catch{if(neu.isConnected&&konto===P696Tracker.owner())msg('Verbindung prüfen und erneut versuchen.');}
        finally{neu.disabled=false;neu.textContent='Erneut laden';}
      };
      return;
    }
    const profil=dlg.querySelector('.p696sp-ich');
    const konto=P696Tracker.owner();
    if(profil&&konto&&FOTO.wem===konto+'/'+d.id){
      const rahmen=document.createElement('span');
      rahmen.className='p696sp-sf';
      rahmen.dataset.sf=String(konto);
      const foto=fotoVon(konto);
      if(foto){rahmen.classList.add('da');rahmen.innerHTML=fotoImg(foto);}
      else rahmen.append(...profil.querySelectorAll('svg'));
      profil.replaceChildren(rahmen);
    }
    if(spielerBlick(d,s)){
      const heading=dlg.querySelector('[data-spiel-start] .p696sp-seitenkopf');
      if(heading)heading.insertAdjacentHTML('afterend','<small class="p696sp-leise" data-ghost>Superview · ohne Wertung</small>');
      for(const b of dlg.querySelectorAll('[data-spiel]')){
        if(leitungKommentiert(s)&&b.closest('[data-fotokommentare]')&&['fotokommentar','fotokommentar-weg'].includes(b.dataset.spiel))continue;
        if(!['eintragen','oeffnen','tabtab','filter','daumen','reaktionen','fotoansehen','regeln','woche','gesamt'].includes(b.dataset.spiel)&&!b.closest('[data-spiel-leitung]')&&dlg.querySelector('[data-spiel-start],[data-spiel-verlauf],[data-spiel-squad]'))b.disabled=true;
      }
    }
    // Sieben Filter passen bei 320 Pixeln nicht nebeneinander: der gewählte rückt nach dem Neuzeichnen ins Bild
    const gewaehlt=dlg.querySelector('[data-spiel-verlauf] [data-filter][aria-pressed=true]');
    if(gewaehlt){const l=gewaehlt.parentElement;l.scrollLeft=gewaehlt.offsetLeft-l.offsetLeft-(l.clientWidth-gewaehlt.offsetWidth)/2;}
    feedZaehler(dlg,d,s);
    vorFotos(dlg,d,s,msg);feedPosts(dlg,d,s);
    probeBinden(dlg,d,s);
    const panel=dlg.querySelector('.p696sp-laufpanel:not(.ziel)');
    if(panel&&!panel.querySelector('.rc-run-hand')&&s.spiel?.laufkarten_an&&Array.isArray(s.spiel.hand)){
      const cards=s.spiel.hand.filter(x=>x.aktiviert||(['joker','doppelpack','elfmeter'].includes(x.sonder)&&x.spielbar===true&&x.id));
      if(cards.length){
        const open=cards.find(x=>x.aktiviert);
        const box=document.createElement('details');
        box.className='rc-run-hand';
        box.innerHTML='<summary>'+(open?'Aktiv · '+esc(SONDER[open.sonder]?.[0]||open.sonder):'Laufkarten · '+cards.length)+'</summary>'+laufkartenHand(cards,true,false,s.spiel);
        const tools=panel.querySelector('#rc-live-tools');
        if(tools)tools.prepend(box);
        else panel.append(box);
      }
    }
    for(const face of dlg.querySelectorAll('[data-spiel-karten] :is(.rc-hand,.p696sp-fach) .rc-print:not([role])')){
      face.tabIndex=0;face.setAttribute('role','button');
      face.setAttribute('aria-label',face.querySelector('b').textContent+' vergrößern');
      face.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();face.click();}};
      face.onclick=()=>{
        if(dlg.querySelector('.rc-inspect'))return;
        const viewer=document.createElement('dialog');
        const cards=[...face.closest('.rc-hand,.p696sp-fach').querySelectorAll('.rc-print')].filter(el=>el===face||el.getClientRects().length);
        let index=cards.indexOf(face),copy,drag=null;
        viewer.className='rc-inspect';
        viewer.innerHTML='<button type="button" aria-label="Schließen" autofocus>×</button>';
        const nav=document.createElement('div');
        nav.className='rc-inspect-nav';
        nav.innerHTML='<button type="button" aria-label="Vorige Karte">‹</button><span aria-live="polite"></span><button type="button" aria-label="Nächste Karte">›</button>';
        const [prev,count,next]=nav.children;
        if(cards.length>1)viewer.append(nav);
        dlg.append(viewer);
        viewer.onclose=()=>{viewer.remove();if(face.isConnected)face.focus({preventScroll:true});};
        viewer.onclick=e=>{if(e.target===viewer||e.target===viewer.firstElementChild)viewer.close();};
        const resetTilt=()=>{
          drag=null;copy.classList.remove('rc-tilting');
          copy.style.removeProperty('transform');copy.style.removeProperty('--shine');
        };
        function showCard(step){
          if(!cards[index+step])return;
          drag=null;index+=step;
          const source=cards[index],title=source.querySelector('b').textContent;
          viewer.setAttribute('aria-label',title);
          copy?.remove();copy=source.cloneNode(true);
          for(const a of ['role','tabindex','aria-label'])copy.removeAttribute(a);
          viewer.append(copy);
          count.textContent=(index+1)+' / '+cards.length;
          count.setAttribute('aria-label',title+' · '+count.textContent);
          prev.disabled=index===0;next.disabled=index===cards.length-1;
          if(step&&!ruhig())copy.animate([{transform:'translateX('+step*32+'px) rotateY('+step*12+'deg)',opacity:.5},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'});
        }
        prev.onclick=()=>showCard(-1);next.onclick=()=>showCard(1);
        viewer.onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();e.stopPropagation();showCard(e.key==='ArrowRight'?1:-1);
        };
        viewer.onpointerdown=e=>{
          if(!copy.contains(e.target)||!e.isPrimary||e.button!==0)return;
          copy.setPointerCapture(e.pointerId);drag=e;
          if(!ruhig())copy.classList.add('rc-tilting');
        };
        viewer.onpointermove=e=>{
          if(!drag||drag.pointerId!==e.pointerId||ruhig())return;
          const clamp=x=>Math.max(-1,Math.min(1,x));
          const x=clamp((e.clientX-drag.clientX)/100),y=clamp((e.clientY-drag.clientY)/130);
          const edge=x>0?index===0:index===cards.length-1;
          copy.style.transform='translateX('+x*(edge?9:30)+'px) rotateY('+x*26+'deg) rotateX('+(-y*14)+'deg)';
          copy.style.setProperty('--shine',50-x*48+'%');
        };
        viewer.onpointerup=e=>{
          if(drag?.pointerId!==e.pointerId)return;
          const x=e.clientX-drag.clientX,y=e.clientY-drag.clientY;
          const swipe=Math.abs(x)>Math.max(86,copy.offsetWidth*.32)&&Math.abs(x)>Math.abs(y)*1.5;
          resetTilt();
          if(swipe)showCard(-Math.sign(x));
        };
        viewer.onpointercancel=e=>{if(drag?.pointerId===e.pointerId)resetTilt()};
        viewer.addEventListener('lostpointercapture',viewer.onpointercancel);
        showCard(0);
        viewer.showModal();
        // Open UI 1760588730 – aus der tatsächlichen Position in die Detailansicht.
        if(!ruhig()&&copy.animate){
          const a=face.getBoundingClientRect(),b=copy.getBoundingClientRect();
          if(a.width&&b.width)copy.animate([
            {translate:(a.left+a.width/2-b.left-b.width/2)+'px '+(a.top+a.height/2-b.top-b.height/2)+'px',scale:Math.min(1,a.width/b.width),opacity:.65},
            {translate:'0px 0px',scale:1,opacity:1}
          ],{duration:285,easing:'cubic-bezier(.16,.76,.22,1)'});
        }
      };
    }
    const rail=dlg.querySelector('.rc-hand ul');
    if(rail&&!rail.dataset.ready&&rail.children.length>1){
      rail.dataset.ready='1';
      const [prev,label,next]=rail.nextElementSibling.children;
      const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
      const index=()=>Math.round(rail.scrollLeft/(step()||1));
      const move=delta=>rail.scrollTo({left:(index()+delta)*step(),behavior:ruhig()?'instant':'smooth'});
      prev.onclick=()=>move(-1);next.onclick=()=>move(1);
      rail.onscroll=()=>{
        const i=Math.max(0,Math.min(index(),rail.children.length-1));
        prev.disabled=i===0;next.disabled=i===rail.children.length-1;
        const text=(i+1)+' / '+rail.children.length;
        if(label.textContent!==text)label.textContent=text;
      };
      rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
    }
    // Gerade unterwegs (Live-Läufer und Anfeuern) aus der Vereins-App, nur sichtbar, wenn jemand läuft
    let unterwegs=dlg.querySelector('[data-unterwegs]');
    const match=dlg.querySelector('.rc-vs [data-duell-id]:not([data-duell-id=""])');
    if(!unterwegs&&match){
      unterwegs=document.createElement('span');
      unterwegs.className='rc-duell-status';
      unterwegs.dataset.unterwegs='';
      match.closest('.rc-vs').append(unterwegs);
    }
    if(unterwegs)unterwegs.duellStatus=(personen,aktiv,vorschau)=>{
      const ids=new Set(personen.map(p=>p.spieler).filter(Boolean));
      if(aktiv)ids.add(aktiv);
      for(const bar of dlg.querySelectorAll('.rc-vs')){
        const live=Array.from(bar.querySelectorAll('[data-duell-id]'),face=>{
          const on=ids.has(face.dataset.duellId);
          face.classList.toggle('rc-rennt',on);
          if(on)face.title='Läuft gerade';else face.removeAttribute('title');
          return on;
        });
        const seiten=Array.from(bar.querySelectorAll('[data-duell-id]'),f=>f.dataset.duellId);
        const pos=aktiv&&vorschau?.spieler===aktiv&&vorschau.duell===bar.dataset.vsPaar&&Number.isInteger(vorschau.meter)&&vorschau.meter>=0&&vorschau.meter<=200000?seiten.indexOf(aktiv):-1;
        if(pos>=0||bar.hasAttribute('data-vorlaeufig')){
          const werte=[Number(bar.dataset.a),Number(bar.dataset.b)];
          if(pos>=0)werte[pos]+=vorschau.meter;
          const tmp=document.createElement('template');
          tmp.innerHTML=duellBalken(...werte,'Du','Team',null,null);
          const neu=tmp.content.firstElementChild;
          bar.dataset.lead=neu.dataset.lead;
          bar.querySelector('.rc-vs-rail').style.cssText=neu.querySelector('.rc-vs-rail').style.cssText;
          const zahlen=neu.querySelector('.rc-vs-split');
          if(pos>=0){
            const wert=zahlen.children[pos];
            wert.prepend('≈ ');wert.setAttribute('aria-label','Vorläufig '+wert.getAttribute('aria-label'));
          }
          bar.querySelector('.rc-vs-split').replaceWith(zahlen);
          bar.toggleAttribute('data-vorlaeufig',pos>=0);
        }
        bar.dataset.lauf=live[0]?(live[1]?'beide':'links'):live[1]?'rechts':'';
      }
    };
    if((!s.vorschau||spielerBlick(d,s))&&unterwegs&&!unterwegs.dataset.an&&window.svGeradeHier){unterwegs.dataset.an='1';window.svGeradeHier(unterwegs,P696Tracker.owner?.(),'laufaktiv',d.id,null,id=>{
      const current=()=>states.get(d);
      const entry=()=>{
        const now=current();
        if(!now||now.spiel?.vor_start||!dlg.open||!id)return null;
        return now.tabelle?.zeilen?.find(r=>r.spieler===id&&Number.isFinite(r.meter)&&r.meter>=0);
      };
      if(!entry())return null;
      return el=>{
        const row=entry();if(!row)return;
        blatt(dlg,'Laufprofil',laufprofil(current(),row,id,true),null,'',null,()=>{
          (el.isConnected?el:dlg.querySelector('[data-mannschaftsziel] summary'))?.focus({preventScroll:true});
        });
      };
    });}
    // Nur sichtbare Tabellenwerte. Keine Zuordnung anhand von Namen oder Initialen.
    for(const face of dlg.querySelectorAll(':is(.p696sp-podest2,.p696sp-liste2) [data-sf]')){
      const id=face.dataset.sf;
      const row=id&&s.tabelle?.zeilen?.find(x=>String(x.spieler)===id);
      if(!row||!Number.isFinite(row.meter)||s.spiel?.vor_start)continue;
      face.removeAttribute('aria-hidden');
      face.tabIndex=0;
      face.setAttribute('role','button');
      face.setAttribute('aria-haspopup','dialog');
      face.setAttribute('aria-label','Laufprofil · '+row.name);
      face.onkeydown=ev=>{
        if(face.dataset.fotoauf)return;
        if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();if(!ev.repeat)face.click();}
      };
      face.onclick=ev=>{
        if(face.dataset.fotoauf)return;
        ev.stopPropagation();
        if(!face.isConnected||states.get(d)!==s||!dlg.open)return;
        const x=s.tabelle?.zeilen?.find(r=>String(r.spieler)===id);
        if(!x||!Number.isFinite(x.meter)||x.meter<0)return;
        const profil=laufprofil(s,x,id,true);
        blatt(dlg,'Laufprofil',profil,null,'',null,()=>{if(face.isConnected)face.focus({preventScroll:true});});
      };
    }
    const mitt=dlg.querySelector('[data-spiel="mitteilungen"]');
    if(mitt&&!(Date.now()-MITT.get(mittKey(d))?.am<15000))void mittLaden(dlg,d);
    const finde=id=>[...(s.spielverlauf?.eintraege||[]).filter(x=>x.typ==='einheit').map(x=>({...x,id:x.einheit})),...(s.verlauf?.eintraege||[]),...(s.leitung?.pruefen||[]),...(s.meine||[])].find(e=>e.id===id);
    const bindSpiel=b=>b.onclick=async()=>{
      const art=b.dataset.spiel,e=finde(b.dataset.id);
      if((art==='karte'||art==='aufstellen-frei')&&!squadKonto(dlg,introOwner))return;
      if(s.vorschau&&art==='oeffnen'&&!b.closest('[data-spiel-leitung]')){
        const pk=s.spiel.packs_offen.find(x=>x.id===b.dataset.pack);
        if(pk&&!dlg.querySelector('.p696sp-packblatt[open]'))ghostOeffnen(dlg,d,s,pk,refresh,msg,zeichnen);
        return;
      }
      if(b.getAttribute('aria-busy')==='true')return;
      const warte=setTimeout(()=>b.setAttribute('aria-busy','true'),120);
      try{
        if(art==='eintragen'){if(Date.now()-blattZu>700)eintragen(dlg,d,refresh,msg);}
        else if(art==='videobeweis')await videoDialog(dlg,d,s.spiel?.hand?.find(x=>x.id===b.dataset.id),refresh);
        else if(art==='vorlage'){
          const uid=P696Tracker.owner(),karte=s.spiel?.hand?.find(x=>x.id===b.dataset.id&&x.sonder==='vorlage');
          if(!uid||!Array.isArray(karte?.vorlage_an)||!karte.vorlage_an.length)return;
          const optionen=karte.vorlage_an.map(x=>'<option value="'+esc(x.ziel)+'">'+esc(x.name)+'</option>').join('');
          const sub=blatt(dlg,'Vorlage spielen','<p>Wer bekommt dein Bronze-Pack?</p><label>Mitspieler<select name="ziel" required><option value="">Bitte auswählen</option>'+optionen+'</select></label>',
            async(form,dialog)=>{
              const ziel=form.get('ziel'),person=karte.vorlage_an.find(x=>x.ziel===ziel);
              if(!person||!ziel)throw Error('Wähle einen Mitspieler.');
              if(uid!==P696Tracker.owner()||!dialog.isConnected)throw Error('Öffne deine Karten neu.');
              const auswahl=dialog.querySelector('select');
              auswahl.disabled=true;
              let r;
              try{r=await api2(d,'vorlage',{id:karte.id,ziel});}finally{auswahl.disabled=false;}
              if(uid!==P696Tracker.owner()||!dialog.isConnected)return false;
              if(!r?.verschenkt)throw Error('Geschenk unbestätigt. Schließe die Ansicht zum Aktualisieren.');
              msg('Bronze-Pack verschenkt.');
            },'Pack verschenken',()=>uid===P696Tracker.owner()&&refresh());
          const auswahl=sub.querySelector('select'),senden=sub.querySelector('.p696sp-haupt');
          senden.disabled=true;
          auswahl.onchange=()=>{senden.disabled=!auswahl.value;};
        }
        else if(art==='laufkarte'){
          const sp=s.spiel,uid=P696Tracker.owner(),karte=sp?.hand?.find(x=>x.id===b.dataset.id);
          if(!uid||!sp.laufkarten_an||!karte?.spielbar||sp.hand.some(x=>x.aktiviert))return;
          const [name,info]=SONDER[karte.sonder];
          blatt(dlg,name+' aktivieren?', '<p>'+esc(info)+'</p><p class="p696sp-leise">'+(karte.sonder==='doppelpass'?'Aktiviere ihn vor dem Start. Läufst du allein, bleibt er aktiv. Den Mitläufer wählst du nach dem Lauf unter „Mit anderen gelaufen?“.':'Gilt für deinen nächsten Lauf. Aktiviere die Karte vor dem Loslaufen. Am Tages- oder Wochenlimit bleibt sie aktiv.')+(karte.sonder==='doppelpass'?' Zurücknehmen geht nicht.':' Du kannst sie nicht zurücknehmen.')+'</p>',
            async(_,sub)=>{
              if(uid!==P696Tracker.owner()||!sub.isConnected)throw Error('Bitte öffne deine Karten neu.');
              packTonStart();
              const r=await api2(d,'laufkarte_aktivieren',{id:karte.id});
              if(uid!==P696Tracker.owner()||!sub.isConnected)return false;
              if(!r?.aktiviert)throw Error('Aktivierung unbestätigt. Schließe die Ansicht zum Aktualisieren.');
              msg(name+' ist aktiv.');kartenErfolg(dlg,name);
            },'Jetzt aktivieren',async()=>{
              if(uid!==P696Tracker.owner())return;
              await refresh();
              if(uid!==P696Tracker.owner()||!dlg.open)return;
              const active=dlg.querySelector('[data-drawer="hand"] .p696sp-einsatz');
              if(active)active.closest('details').open=true;
            });
        }
        else if(EX&&art.startsWith('ex-')){b.disabled=true;await EX.tun(art,b,dlg,d,s,refresh,msg);b.disabled=false;}
        else if(art==='melden'&&e)melden(dlg,d,e,zeichnen||refresh,msg);
        else if(art==='nachweis'&&e){b.disabled=true;try{await nachweis(dlg,d,e,zeichnen||refresh,msg,b);}finally{b.disabled=false;}}
        else if(art==='streichen'&&e)streichen(dlg,d,e,refresh,msg);
        else if(art==='passt'&&e){b.disabled=true;await api(d,'passt',{id:e.id});b.closest('li')?.remove();msg('Bestätigt.');await refresh();}
        else if(art==='nachtragen')nachtragen(dlg,d,refresh,msg);
        else if(art==='spielerfotos'){b.disabled=true;await fotosBlatt(dlg,d,msg,zeichnen);b.disabled=false;}
        else if(art==='mitteilungen')await mittSchalten(dlg,d,b,zeichnen||refresh,msg);
        else if(art==='eigenesfoto')eigenesFoto(dlg,d,msg,neu=>neu?(zeichnen||refresh)():null);
        else if(art==='foto-gross')fotoGross(dlg,d,GEMELDET.get(b.dataset.key));
        else if(art==='foto-passt'){b.disabled=true;await api3(d,'passt',{ref:b.dataset.ref,v:b.dataset.v});msg('Bestätigt. Das Foto bleibt.');await refresh();}
        else if(art==='foto-weg'){
          if(!b.dataset.spieler){b.disabled=true;await fotoBlatt(dlg,d,b.dataset.ref,b.dataset.name,refresh,msg,b);b.disabled=false;}
          else if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich entfernen?';}
          else{b.disabled=true;await api3(d,'entfernen',{spieler:b.dataset.spieler});msg('Foto entfernt.');await refresh();}
        }
        else if(art==='fotofreigabe'||art==='fotoleitung')await fotoFreigabe(d,b,s,zeichnen||refresh,msg);
        else if(art==='werte'){b.disabled=true;await werte(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='verstanden'){localStorage.setItem(gesehenKey(d,b.dataset.id),'1');b.closest('[data-spiel-gestrichen]')?.remove();if(gestrichenHtml(d,s))zeichnen?.();}
        else if(art==='zu-duell'){s.cupStart=b.hasAttribute('data-cup-start');(wahl[d.id]||(wahl[d.id]={})).tab='duell';s.tabTab='duell';dlg.querySelector('[data-go="tab/tabelle"]')?.click();}
        else if(art==='teamfeed')teamfeed(dlg,d,msg);
        else if(art==='startpack-pruefen'){b.disabled=true;try{await refresh();}finally{b.disabled=false;}}
        else if(art==='oeffnen'){const pk=(s.spiel?.packs_offen||[]).find(x=>x.id===b.dataset.pack);if(pk)packOeffnen(dlg,d,pk,refresh,msg);}
        else if(art==='ablauf'){  // Hinweis oben: das erste ablaufende Pack, danach steht der Rest wieder da. Packs vom Sonntag gehen zusammen auf.
          const l=heuteAb(s.spiel),pk=l.find(x=>x.quelle!=='sonntag');
          if(pk)packOeffnen(dlg,d,pk,refresh,msg);else if(l.length)await sonntagOeffnen(dlg,d,b,refresh,msg);
        }
        else if(art==='anmelden')await anmelden(dlg,d,b,refresh,msg);
        else if(art==='karte'){b.disabled=true;await karteBlatt(dlg,d,b.dataset.spieler,refresh,msg,zeichnen);b.disabled=false;}
        else if(art==='aufstellen-frei')aufstellenFrei(dlg,d,refresh,msg,zeichnen);
        else if(art==='sonntag')await sonntagOeffnen(dlg,d,b,refresh,msg);
        else if(art==='abschluss')abschlussZeigen(dlg,d,refresh);
        else if(art==='fordern')fordern(dlg,d,refresh,msg);
        else if(art==='aufgabe')aufgabeBlatt(dlg,d,refresh,msg);
        else if(art==='aufgabe-setzen'){b.disabled=true;await aufgabeSetzen(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='gemeinsam'){b.disabled=true;try{await gemeinsamBlatt(dlg,d,refresh,msg);}finally{b.disabled=false;}}
        else if(art==='foto'){b.disabled=true;await fotoBlatt(dlg,d,b.dataset.ref,b.dataset.titel,refresh,msg,b);b.disabled=false;}
        else if(art==='tabtab'){(wahl[d.id]||(wahl[d.id]={})).tab=b.dataset.tab;s.tabTab=b.dataset.tab;const sec=b.closest('[data-spiel-tabelle]');
          if(sec){sec.outerHTML=tabelleHtml(d,s);bind(dlg,d,refresh,msg,zeichnen);dlg.querySelector('[data-spiel-tabelle] [data-tab="'+b.dataset.tab+'"]')?.focus();}}
        else if(art==='startpack'){const pk=(s.spiel?.packs_offen||[]).find(x=>x.quelle==='start');if(pk)packOeffnen(dlg,d,pk,refresh,msg);}
        else if(art==='preise'&&winterPreise(d))blatt(dlg,winterPreisTitel(),winterPreise(d,true));
        else if(art==='regeln'){b.disabled=true;await regeln(dlg,d,b.dataset.teil);b.disabled=false;}
        else if(art==='krank')krank(dlg,d,refresh,msg);
        else if(art==='wsicht'){(wahl[d.id]||(wahl[d.id]={})).wsicht=b.dataset.wsicht;b.disabled=true;await refresh();dlg.querySelector('[data-spiel-tabelle] [data-wsicht="'+b.dataset.wsicht+'"]')?.focus();}
        // Filter lädt nur den Verlauf neu, nicht die ganze Runde (Lukas, 23.12.2026: Tipp auf Alle und Schätze wirkte tot)
        else if(art==='meine'){
          (wahl[d.id]||(wahl[d.id]={})).filter='meine';b.setAttribute('aria-busy','true');
          s.spielverlauf=await api2(d,'verlauf',{filter:'meine'});s.filter='meine';
          dlg.querySelector('nav [data-go="tab/puls"]')?.click();
        }
        else if(art==='filter'){
          const f=b.dataset.filter;(wahl[d.id]||(wahl[d.id]={})).filter=f;
          b.closest('[role=group]')?.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('an',x===b);x.setAttribute('aria-pressed',String(x===b));});
          b.setAttribute('aria-busy','true');
          const v=await api2(d,'verlauf',{filter:f});
          if((wahl[d.id]||{}).filter!==f)return;
          s.spielverlauf=v;s.filter=f;
          if(zeichnen){zeichnen();dlg.querySelector('[data-filter="'+f+'"]')?.focus({preventScroll:true});}else await refresh();
        }
        else if(art==='reaktionen'){
          if(introOwner!==P696Tracker.owner()||states.get(d)!==s)return;
          const x=s.spielverlauf?.eintraege?.find(y=>y.id===b.dataset.ref);
          if(!Array.isArray(x?.reaktionen))return;
          const rows=x.mein_emoji?[{name:'Du',emoji:x.mein_emoji},...x.reaktionen]:x.reaktionen;
          zeigeLikes(dlg,rows);
        }
        else if(art==='daumen'){
          if(!introOwner||introOwner!==P696Tracker.owner()||states.get(d)!==s)return;
          const emoji=P696Gemeinsam.takeReaction(b);b.disabled=true;const an=!!emoji||b.getAttribute('aria-pressed')!=='true';eigeneTipps++;
          let r;
          try{
            r=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'daumen',p:{eintrag:b.dataset.eintrag,an,...(emoji?{emoji}:{})}},introOwner);
          }finally{b.disabled=false;eigeneTipps++;}
          if(introOwner!==P696Tracker.owner()||states.get(d)!==s||!dlg.open)return;
          const x=s.spielverlauf?.eintraege?.find(y=>y.id===b.dataset.eintrag);
          if(x)Object.assign(x,{daumen:r.daumen,mein_daumen:r.mein_daumen,emojis:r.emojis,mein_emoji:r.mein_emoji});
          const icon=r.mein_emoji||'👍';
          if(an&&r.mein_daumen&&icon!==b.dataset.mine&&introOwner===P696Tracker.owner()&&states.get(d)===s)
            reaktionsMoment(b.closest('.p696sp-ev'),icon);
          b.dataset.mine=r.mein_emoji||'';b.innerHTML=likeIcon(x||r);
          b.setAttribute('aria-pressed',String(!!r.mein_daumen));b.setAttribute('aria-label','Daumen hoch, '+(r.daumen||0));
          const count=b.nextElementSibling;
          if(count?.dataset.spiel==='reaktionen'){
            count.hidden=!r.daumen||!Array.isArray(x?.reaktionen);count.innerHTML=likeCount(r);
          }
        }
        else if(art==='fotokommentar'||art==='fotokommentar-weg'){
          const kasten=b.closest('[data-fotokommentare]'),feld=kasten.querySelector('input'),neu=art==='fotokommentar',text=neu?feld.value.trim():'';
          if(neu&&!text){feld.focus();return;}
          if(!neu&&!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich löschen?';return;}
          b.disabled=true;eigeneTipps++;
          let r,edited=false;
          const changed=()=>{edited=true};
          if(neu)feld.addEventListener('input',changed);
          try{r=await api2(d,neu?'kommentar':'kommentar_weg',neu?{ref:b.dataset.ref,text}:{id:b.dataset.id});}
          catch(e){if(/gibt es nicht mehr/.test(e.message))setTimeout(()=>void frischNeu().catch(()=>{}),200);throw e;}
          finally{if(neu)feld.removeEventListener('input',changed)}
          eigeneTipps++;
          if(!kasten.isConnected||states.get(d)!==s)return;
          if(neu&&!edited&&feld.value.trim()===text)feld.value='';
          b.disabled=false;
          const entries=(s.spielverlauf?.eintraege||[]).filter(y=>y.foto===r.ref);
          entries.forEach(y=>{y.kommentare=r.kommentare;});
          if(entries.length&&feld&&kasten.dataset.fotokommentare===r.ref){
            // Den laufenden Entwurf, Cursor und die Bildschirmtastatur behalten.
            const tmp=document.createElement('div');
            tmp.innerHTML=fotoKommentare(s,entries[0]);
            const line=feld.closest('.p696sp-kommentarzeile');
            const alt=kasten.querySelector('.rc-antworten'),neuArchiv=tmp.querySelector('.rc-antworten');
            if(alt?.open&&neuArchiv)neuArchiv.open=true;
            kasten.querySelectorAll(':scope > p,:scope > .rc-antworten').forEach(el=>el.remove());
            line.before(...tmp.querySelectorAll('[data-fotokommentare] > :is(p,.rc-antworten)'));
            kasten.querySelectorAll('[data-spiel=fotokommentar-weg]').forEach(bindSpiel);
          }else if(frischOrt?.d===d)frischZeichnen(frischOrt,s);
        }
      }catch(err){b.disabled=false;msg(err.message);}
      finally{clearTimeout(warte);b.removeAttribute('aria-busy');}
    };
    dlg.querySelectorAll('[data-spiel]').forEach(bindSpiel);
    bindKommentare(dlg,d,s,introOwner);
    // Eingabetaste schickt den Kommentar ab
    dlg.querySelectorAll('[data-fotokommentare] input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();i.parentElement.querySelector('button').click();}});
    const desk=dlg.querySelector('.rc-objects');
    if(desk){
      const owner=P696Tracker.owner(),motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const page=desk.closest('[data-spiel-karten]');
      const currentDesk=()=>page.isConnected&&dlg.open&&owner&&owner===P696Tracker.owner()&&!window.__svbcOut&&states.get(d)===s;
      const checkDesk=e=>{
        if(currentDesk())return;
        e?.preventDefault();e?.stopImmediatePropagation();
        clearInterval(control);page.replaceChildren();page.hidden=true;
      };
      const control=setInterval(checkDesk,350);
      page.addEventListener('click',checkDesk,true);
      page.addEventListener('keydown',checkDesk,true);
      let lifted=null,pass=false;
      desk.addEventListener('click',async e=>{
        const item=e.target.closest('button');
        if(!item)return;
        if(!owner||owner!==P696Tracker.owner()||states.get(d)!==s||window.__svbcOut||
           item.dataset.pack&&!tischPacks(s.spiel,owner).some(x=>x.id===item.dataset.pack)){
          e.preventDefault();e.stopImmediatePropagation();item.hidden=true;return;
        }
        if(pass||!motion()||!item.animate)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(lifted)return;
        const r=item.getBoundingClientRect(),area=desk.closest('.rc-desk').getBoundingClientRect();
        const scale=Math.min(area.width*.76/r.width,area.height*.78/r.height,3);
        const pos=(area.left+area.width/2-r.left-r.width/2)+'px '+(area.top+area.height/2-r.top-r.height/2)+'px';
        item.classList.add('rc-lift');lifted=item.animate([
          {translate:'0px 0px',rotate:getComputedStyle(item).rotate,scale:1,transform:'perspective(700px) rotateX(0deg)'},
          {translate:pos,rotate:'0deg',scale,transform:'perspective(700px) rotateX(-9deg)'}
        ],{duration:340,fill:'forwards',easing:'cubic-bezier(.2,.72,.26,1)'});
        try{
          await lifted.finished;
          if(item.isConnected&&dlg.open&&owner&&owner===P696Tracker.owner()&&states.get(d)===s&&!item.disabled){
            pass=true;item.click();
          }
        }catch{}finally{
          pass=false;lifted.cancel();item.classList.remove('rc-lift');lifted=null;
        }
      },true);
      for(const obj of desk.querySelectorAll('[data-desk-open]'))obj.onclick=()=>{
        const drawer=dlg.querySelector('[data-drawer="'+obj.dataset.deskOpen+'"]');
        if(!drawer)return;
        for(const other of dlg.querySelectorAll('.rc-drawer[open]'))if(other!==drawer)other.open=false;
        drawer.open=true;drawer.querySelector('summary').focus({preventScroll:true});
        drawer.scrollIntoView({block:'start',behavior:'instant'});
        drawer.ontoggle=()=>{
          if(drawer.open||!obj.isConnected||dlg.querySelector('.rc-drawer[open]'))return;
          desk.closest('.rc-desk').scrollIntoView({block:'start',behavior:'instant'});obj.focus({preventScroll:true});
          if(motion())obj.animate([{scale:1.16},{scale:1}],{duration:235,easing:'ease-out'});
        };
      };
    }
    const buch=dlg.querySelector('[data-sammelbuch]'),buchKonto=P696Tracker.owner();
    const buchAktuell=()=>buchKonto&&buchKonto===P696Tracker.owner()&&buch.isConnected&&dlg.open&&states.get(d)===s;
    if(buch)void window.svAlbumNeu(buch,'run',buchAktuell);
    if(buch)buch.onclick=async()=>{
      if(!buchAktuell())return;
      if(s.jahrLaden){
        buch.disabled=true;
        try{await s.jahrLaden}catch{}finally{buch.disabled=false}
      }
      if(buchAktuell())moerlini(dlg,d,s);
    };
    jahrBinden(dlg,d,s);
    frischHalten(dlg,d,refresh,msg,zeichnen);
