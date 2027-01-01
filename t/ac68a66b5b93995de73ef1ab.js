    const goldKarte=(n,oben,art)=>'<div class="p696sp-spielkarte sonder goldkarte'+(art?' '+art:'')+'">'+(oben?'<span class="p696sp-klein">'+oben+'</span>':'')+MUENZE+'<b class="p696sp-plus">+'+goldTxt(n)+'</b><span class="p696sp-goldwort">GOLD</span></div>';
    const standTxt=()=>'<p class="p696sp-mitte">Neuer Stand: <b data-pack-stand>'+goldTxt(r.gold_jetzt)+' Gold</b>'+
      (r.platz_jetzt?' · Platz '+esc(r.platz_jetzt)+(r.platz_vorher&&r.platz_jetzt<r.platz_vorher?', '+(r.platz_vorher-r.platz_jetzt===1?'einen Platz':(r.platz_vorher-r.platz_jetzt)+'\u00a0Plätze')+' hoch':''):'')+'</p>';
    const inhalt=()=>{
      const start=pk.quelle==='start',k=[],leute=start?(r.karten||[]):[];
      const einzel=unikatSerie.findIndex(([id])=>id===r.bomber_unikat);
      if(einzel>=0&&!probe)k.push('<div class="p696sp-spielkarte ub-fund">'+unikatDruck(einzel)+'</div>');
      if(!probe&&r.neujahr2027===true)k.push('<div class="p696sp-spielkarte ub-fund"><img class="ml-null" src="'+nullBild+'" alt="Fresh New Start · Neujahrslauf"></div>');
      if(r.schatz_gold>0)k.push(goldKarte(r.schatz_gold,'DER SCHATZ','schatz'));
      if(r.gold>0||!leute.length)k.push(goldKarte(r.gold,r.schatz_gold>0?'AUS DEM PACK':''));
      if(r.spielerkarte){const c=r.spielerkarte;k.push('<div class="p696sp-spielkarte '+esc(pk.stufe)+'"><span class="p696sp-klein">SPIELERKARTE</span><div class="p696sp-foto" aria-hidden="true">'+kartenBild(c)+'</div><b>'+esc(c.name)+'</b>'+
        '<span>'+km(c.meter)+' KM · '+esc(c.einheiten||0)+' EINH.'+(c.fuenf?' · 5 KM '+dauer(c.fuenf):'')+'</span></div>');}
      if(r.sonderkarte)k.push('<div class="p696sp-spielkarte sonder '+patchTon(r.sonderkarte)+'">'+heimdruck(r.sonderkarte)+'</div>');
      leute.forEach(x=>k.push(karteHtml(x,{nurAnsicht:true,status:'Neu'})));
      const kopfText=einzel>=0&&!probe?['Eine von eins','Dein Unikat · '+unikatSerie[einzel][1]]:start?['Dein erstes Squad',leute.length?'Dein Squad trainiert, du bekommst Gold.':'Noch keine Mitspieler in der Runde. Karten kommen mit den Packs.']:
        r.schatz_gold>0?['Du hast ihn gefunden',(r.platz_vorher&&r.platz_jetzt&&r.platz_jetzt<r.platz_vorher?'Von Platz '+esc(r.platz_vorher)+' auf Platz '+esc(r.platz_jetzt)+'. ':'')+'Alle sehen den Schatz im Verlauf.']:
        ['Das ist drin','aus dem '+esc(pk.quelle==='geschenk'&&!istWeihnacht(pk)?STUFE[pk.stufe]+'-Pack zum Jahreswechsel':packName(pk))];
      const hinweis=probe?'Privater Test · ohne Wertung':start?(leute.length?'Der Kartenwert wächst mit ihren Einheiten. Bessere Karten ziehst du aus Gold- und Legenden-Packs.':''):
        !r.spielerkarte&&!r.sonderkarte?'':vorStart?'Noch nicht spielbar. Deine Karten bleiben auf der Hand.':
        r.spielerkarte?(r.spielerkarte.stufe>1?'Die Karte hattest du schon: Sie steigt auf Stufe '+esc(r.spielerkarte.stufe)+' und zahlt mehr.':'Die Spielerkarte liegt auf deiner Bank. Im Squad bringt sie dir Gold.'):
        states.get(d)?.spiel?.vorbei?'Die Runde ist vorbei. Sonderkarten lassen sich nicht mehr spielen.':'Sonderkarten spielst du unter „Karten“ aus.';
      zeig('<div class="p696sp-packkopf"><h2>'+kopfText[0]+'</h2><p>'+kopfText[1]+'</p></div>'+
        '<div class="p696sp-inhalt'+(k.length===1?' eine':k.length%2?' oben':'')+'" data-inhalt="'+k.length+'">'+k.map((x,i)=>x.replace('class="','style="--i:'+i+'" class="')).join('')+'</div>'+
        (SONDER[r.sonderkarte]?'<p data-effekt-hinweis class="p696sp-hinweis p696sp-mitte">'+esc(SONDER[r.sonderkarte][1])+'</p>':'')+
        (hinweis?'<p data-pack-hinweis class="p696sp-hinweis p696sp-mitte">'+hinweis+'</p>':'')+(start&&!(r.gold_jetzt>0)?'':standTxt())+(extra||'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-zu2>'+(start?'Zum Squad':'Fertig')+'</button>',(r.schatz_gold>0||show(pk.stufe)?'show':'')+(start?' start':''));
      // „Zum Squad“ führt wirklich hin (Lukas, 23.12.2026)
      const grid=sub.querySelector('[data-inhalt]'),list=[...grid.children],collect=sub.querySelector('[data-zu2]');
      folienKarte(grid.querySelector('img.ml-null'));
      collect.textContent=start&&!probe?'Sammeln · Zum Squad':'Sammeln';
      if(start&&!probe&&leute.length){
        const note=sub.querySelector('.p696sp-schritt>.p696sp-hinweis');
        if(note)collect.after(note);
      }
      const nav=document.createElement('div');
      nav.className='rc-nav';
      nav.innerHTML='<button type="button" aria-label="Zurück">‹</button><span aria-live="polite"></span><button type="button" aria-label="Weiter">›</button>';
      grid.after(nav);
      const [prev,count,next]=nav.children;
      let pos=0,zoom=false,drag=null,busy=false;
      // Open UI 1258575997: nur bei der ersten Enthüllung, ohne die Karte zu sperren.
      const gezeigt=new WeakSet();let fund;
      function display(i){
        const richtung=i<pos?-1:1;
        pos=Math.max(0,Math.min(list.length-1,i));
        fund?.cancel();
        const karte=list[pos];
        if(karte&&!zoom&&!ruhig()&&karte.animate&&!gezeigt.has(karte)&&!karte.classList.contains('ub-fund')){
          gezeigt.add(karte);
          fund=karte.animate([{rotate:'y '+richtung*48+'deg',scale:.84},{rotate:'y '+(-richtung*4)+'deg',scale:1.025,offset:.72},{rotate:'y 0deg',scale:1}],{duration:360,easing:'cubic-bezier(.16,.7,.25,1)'});
        }
        grid.classList.toggle('rc-zoom',zoom);
        const effect=sub.querySelector('[data-effekt-hinweis]'),note=sub.querySelector('[data-pack-hinweis]');
        const onSpecial=!!list[pos]?.querySelector('.rc-print');
        if(effect)effect.hidden=!onSpecial||zoom;
        if(note)note.hidden=zoom||(!start&&!!r.spielerkarte&&(onSpecial||list[pos]?.classList.contains('goldkarte')))||(!start&&!!effect&&!r.spielerkarte&&!vorStart&&!probe);
        nav.hidden=list.length===1&&!zoom;
        list.forEach((card,j)=>{
          card.inert=j!==pos;
          if(j===pos&&card.classList.contains('ub-fund')&&!card.dataset.revealed&&!ruhig()){
            card.dataset.revealed='1';
            card.classList.add('ub-reveal');
            try{navigator.vibrate?.([18,65,35])}catch{}
          }
          card.style.setProperty('--shift',j-pos);
          card.style.zIndex=String(list.length-Math.abs(j-pos));
          card.style.opacity=j===pos?'1':zoom||Math.abs(j-pos)>1?'0':'.42';
          card.classList.remove('rc-tilting');card.style.removeProperty('--turn');card.style.removeProperty('--shine');
          card.setAttribute('aria-expanded',String(zoom&&j===pos));
        });
        prev.disabled=zoom||!pos;next.disabled=zoom||pos===list.length-1;
        count.textContent=zoom?'Zum Neigen ziehen':(pos+1)+' / '+list.length;
      }
      prev.onclick=()=>display(pos-1);next.onclick=()=>display(pos+1);
      list.forEach(card=>{
        card.tabIndex=0;card.setAttribute('role','button');
        if(card.classList.contains('goldkarte'))card.dataset.face='coin';
        else if(card.classList.contains('sonder')&&r.sonderkarte)card.dataset.face=r.sonderkarte;
        card.onkeydown=e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom=!zoom;display(pos)}
          if(!zoom&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();display(pos+(e.key==='ArrowRight'?1:-1));list[pos].focus()}
        };
        card.onclick=e=>{if(e.detail===0){zoom=!zoom;display(pos)}};
      });
      // Auch während des Kartenwechsels nimmt die Fläche das nächste Wischen an.
      grid.style.touchAction='pan-y pinch-zoom';
      grid.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||busy||drag)return;
        grid.setPointerCapture(e.pointerId);
        drag={card:list[pos],inside:list[pos].contains(e.target),id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
      };
      grid.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(Math.hypot(dx,dy)>=9)drag.moved=true;
        if(!drag.moved||ruhig()||Math.abs(dx)<Math.abs(dy))return;
        const card=drag.card;
        card.classList.add('rc-tilting');
        const v=Math.max(-1,Math.min(1,dx/100));
        card.style.setProperty('--turn',v*(zoom?33:10)+'deg');
        card.style.setProperty('--shine',50-v*42+'%');
      };
      grid.onpointercancel=e=>{
        if(drag?.id===e.pointerId){drag=null;display(pos)}
      };
      grid.addEventListener('lostpointercapture',grid.onpointercancel);
      grid.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        const tap=drag.inside&&!drag.moved&&Math.hypot(dx,dy)<9;
        drag=null;
        if(tap)zoom=!zoom;
        const swipe=!zoom&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy);
        display(pos+(swipe?-Math.sign(dx):0));
      };
      display(0);
      sub.fundPause=()=>fund?.pause();
      sub.fundStart=()=>fund?.play();
      collect.onclick=()=>{
        if(busy)return;busy=true;collect.disabled=true;
        const finish=()=>{if(start)sub.zumSquad=true;if(sub.open)sub.close()};
        if(ruhig()||!grid.animate){finish();return}
        nav.style.visibility='hidden';
        const flights=list.map((card,j)=>card.animate([
          {transform:getComputedStyle(card).transform,opacity:getComputedStyle(card).opacity},
          {offset:.52,transform:'translateY(12%) scale(.66) rotate('+((j%5)-2)*3+'deg)',opacity:1},
          {transform:'translateY(110dvh) scale(.24)',opacity:0}
        ],{duration:720,delay:Math.min(j,6)*36,easing:'cubic-bezier(.45,0,.32,1)',fill:'forwards'}).finished);
        Promise.allSettled(flights).then(finish);
      };
      sub.scrollTop=0;
    };
    schritt1();
    if(!ruhig()){
      const ton=document.createElement('button');ton.type='button';ton.className='rc696-ton';
      const sync=()=>{ton.textContent=packTonAn()?'Ton an':'Ton aus';ton.setAttribute('aria-pressed',String(packTonAn()))};
      ton.onclick=()=>{try{localStorage.setItem('rc696-ton',packTonAn()?'aus':'an');sync()}catch{ton.hidden=true}};
      sync();sub.querySelector('[data-zu]').after(ton);
    }
    sub.addEventListener('click',async e=>{
      const b=e.target.closest('[data-weiter]');
      if(!b||r||b.disabled||!aktuell())return;
      b.disabled=true;b.setAttribute('aria-busy','true');
      packTonStart();
      const pack=sub.querySelector('.p696sp-pack.gross'),later=sub.querySelector('[data-zu]');
      if(later)later.hidden=true;
      sub.querySelector('.p696sp-status').textContent='Pack wird geöffnet …';
      try{r=probe?probe():await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'oeffnen',p:{id:pk.id}},konto)}
      catch(err){
        if(!aktuell()||!sub.open)return;
        b.disabled=false;b.removeAttribute('aria-busy');if(later)later.hidden=false;
        sub.querySelector('.p696sp-status').textContent=err.message;return;
      }
      if(!aktuell())return;
      if(!sub.open){refresh?.();return}
      let reveal=false;
      try{if(!ruhig())reveal=await packKino(sub,pack,r)}catch{/* Ergebnis ist bereits gesichert. */}
      if(!aktuell()||!sub.open)return;
      sub.classList.add(reveal?'rc696-loot':'rc696-direct');
      inhalt();
      if(reveal)packFinale(sub,r);
      if(!probe)packGoldZaehlen(sub,r,gleich);
      if(sub.classList.contains('rc696-wait'))sub.fundPause?.();
    });
    return sub;
  }

  // 15 Regeln und Chancen: alle Werte kommen vom Server, nichts steht fest in der App
  // 3600 heißt hier 60:00, nicht 1:00:00
  const mauerTxt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const aufzaehlung=l=>l.length>1?l.slice(0,-1).join(', ')+' und '+l[l.length-1]:l.join('');
  function winterPreise(d,inhalt=false){
    if(d?.id!=='00000000-0696-4000-8000-000000000002')return '';
    const text='<p><b>250 € insgesamt</b></p>'+
      '<p><b>Goldwertung · 150 €</b><br>Für Platz 1 nach Gold. Bei Gleichstand entscheiden die Laufkilometer.</p>'+
      '<p><b>Laufkilometer</b><br>1. Platz · 50 €<br>2. Platz · 30 €<br>3. Platz · 20 €</p>'+
      '<p class="p696sp-leise">Das Geld kommt aus unseren Mannschaftskassen.</p>';
    return inhalt?text:'<details class="p696sp-karte" data-winterpreise><summary>'+winterPreisTitel()+'</summary>'+text+'</details>';
  }
  function winterPreisTitel(){return 'Preise der Winterrunde'}
  async function regeln(dlg,d,offen){
    const w=(await api2(d,'regeln').catch(()=>null))?.werte;
    if(!w){blatt(dlg,'Pack-Regeln','<p>Regeln gerade nicht verfügbar. Bitte versuch es gleich noch einmal.</p>',null,'',null);return;}
    const tk=w.tempo_kurz||{},tl=w.tempo_lang||{},du=w.dauer||{},mm=x=>dauer(x);
    const pace=k=>km(w.tempo_kurz_ab)+' bis unter '+km(w.tempo_lang_ab)+' km · unter '+mm(tk[k])+' min/km<br>Ab '+km(w.tempo_lang_ab)+' km · unter '+mm(tl[k])+' min/km';
    const lang=k=>'<br>Oder ab '+Math.round(du[k]/60)+' Min. unter '+mm(w.dauer_schnitt)+' min/km';
    const zeilen=[['bronze','Lauf ab '+km(w.einheit_meter)+' km oder '+esc(w.sport_min)+' Minuten anderer Sport'],
      ['silber',pace('silber')+lang('silber')],['gold',pace('gold')+lang('gold')],
      ['legende',pace('legende')+'<br>Nur mit freiem Tempo-Platz. Kein Laufband.']];
    const ch=w.pack_chancen||[],sk=(w.spielerkarte||{}),gem=gemStufen({stufe:w.gemeinsam_stufe,gross_ab:w.gemeinsam_gross_ab,gross_stufe:w.gemeinsam_gross_stufe,lager_ab:w.lager_ab,lager_stufe:w.lager_stufe});
    const mauerListe=l=>(l||[]).map(mauerTxt),mauerStufe=esc(STUFE[w.mauer_stufe]||'Gold');
    const karte=(t,x)=>'<div class="p696sp-karte"><b>'+t+'</b><br><span>'+x+'</span></div>';
    const kartenFrist=w=>{const n=Number(w.karte_tage)||0,ohne=(w.karte_ohne_frist||[]).map(k=>(SONDER[k]||[k])[0]);
      return n?'<p data-regel-kartenfrist><b>Spiel deine Sonderkarten innerhalb von '+(n===1?'einem Tag':esc(n)+' Tagen')+', sonst verfallen sie.</b> Am letzten Tag geht es noch bis 23:59 Uhr. Karten von vor dem Start gelten bis zum Sonntag der ersten Rundenwoche. Solange du pausierst, steht sie still. Eine aktivierte Karte bleibt aktiv.'+
        (ohne.length?' Nie verfällt: '+esc(aufzaehlung(ohne))+'.':'')+'</p>':'';};
    // Aufklappbare Abschnitte, der erste ist offen (Lukas, 23.12.2026: strukturierter und ausführlicher)
    const teil=(k,titel,inhalt)=>'<details class="p696sp-regelteil" data-regel="'+k+'"'+((offen||'kurz')===k?' open':'')+'><summary>'+titel+'</summary><div>'+inhalt+'</div></details>';
    blatt(dlg,'Regeln und Chancen',
      teil('kurz','Kurz erklärt','<ol class="p696sp-drei"><li>Trainieren bringt Packs.</li><li>Gewinnen bringt Gold.</li><li>Karten sind zum Ausspielen.</li></ol>'+
        '<p>Für eine gewertete Einheit bekommst du ein Pack, solange dein Tages- und Wochenlimit noch nicht erreicht ist. Im Pack steckt Gold und manchmal eine Karte. Wer am Ende der Runde das meiste Gold hat, gewinnt. Gleichstand entscheiden die Laufkilometer.</p>'+
        winterPreise(d)+'<p>Eintragen geht nur am selben Tag bis 23:59 Uhr.'+(w.einheit_meter&&w.sport_min?' Ein Lauf zählt ab '+km(w.einheit_meter)+' km als Einheit, anderer Sport ab '+esc(w.sport_min)+' Minuten.':'')+'</p>'+
        (w.einheit_meter?'<p>Ein kürzerer Lauf zählt trotzdem für deine Kilometer in der Tabelle, im Duell und beim Mannschaftsziel. Er bringt nur kein Pack und keinen Stempel und steht nicht im Verlauf.</p>':''))+
      teil('packs','Welches Pack für welche Einheit','<ul class="p696sp-regeln">'+zeilen.map(([k,t])=>'<li>'+packSvg(k)+'<div><b>'+STUFE[k]+'</b><br><span>'+t+'</span></div></li>').join('')+'</ul>'+
        '<p data-regel-ablauf><b>Öffne jedes Pack bis zum nächsten Tag um 23:59 Uhr, sonst verfällt es.</b> Nur das Startpack bleibt liegen, Packs vom Sonntag laufen am Montag ab, und solange du pausierst, steht die Frist still.</p>'+
        '<p class="p696sp-hinweis">Pro Woche zählen '+esc(w.plaetze?.tempo)+' Tempoläufe und '+esc(w.plaetze?.dauer)+' Dauerläufe für die besseren Packs. Für Läufe gibt es bis zu '+packZahl(Number(w.packs_tag),'lauf')+' pro Tag und '+esc(w.packs_woche)+' pro Woche.'+(w.sport_packs_tag?' Anderer Sport hat eigene Plätze: bis zu '+packZahl(Number(w.sport_packs_tag),'sport')+' pro Tag und '+esc(w.sport_packs_woche)+' pro Woche, immer in Bronze. Er nimmt dir also nie das Pack für einen Lauf weg.':'')+' Bonus-Packs zählen extra. Weitere Einheiten zählen für Stempel, Wochenziel, Wertungen und Duell. Der Dauerlauf braucht einen Schnitt unter '+mm(w.dauer_schnitt)+' pro km. Bei einer Aufzeichnung läuft die Zeit vom Start bis zum Ende durch, auch an der Ampel. Auf dem Laufband zählt kein Tempo.</p>'+
        (w.tagespack?karte('Tagespack','Jeden Tag ein kleines Pack, sobald du den Run Club öffnest: '+goldTxt(w.tagesgold)+' Gold und mit '+prozent(w.tagespack.karte_chance)+' Chance eine Sonderkarte, aber nie eine Angriffskarte. Schatz und Spielerkarten stecken nicht drin.'):'')+
        karte('Vorfreude und Geschenke','Vor dem Start gibt es jeden Tag, an dem du den Run Club öffnest, ein Vorfreude-Pack in Bronze, ohne Schatz und ohne Spielerkarten. '+(w.weihnacht_tage?.length?'An beiden Weihnachtsfeiertagen bekommt jeder ein Weihnachtspack in '+esc(STUFE[w.geschenk_stufe]||'Silber')+', vor dem Start auch ohne Schatz und ohne Spielerkarten. ':'')+'An Silvester und Neujahr bekommt jeder ein Geschenk-Pack in '+esc(STUFE[w.geschenk_stufe]||'Bronze')+'. Geschenke gibt es nur, wenn du an dem Tag den Run Club öffnest.'))+
      teil('gold','Gold, Schatz und Spielerkarten','<table class="p696sp-tab"><thead><tr><th>Chance</th>'+ch.map(c=>'<th>'+prozent(c)+'</th>').join('')+'</tr></thead><tbody>'+
        ['bronze','silber','gold','legende'].map(k=>'<tr><th>'+STUFE[k]+'</th>'+(w.pack_gold?.[k]||[]).map(g=>'<td>'+goldTxt(g)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
        karte('Der Schatz: '+goldTxt(w.schatz_gold)+' Gold',prozent(w.schatz_chance)+' Chance in jedem anderen Pack, auch im Bronze-Pack. Im Startpack, im Tagespack, in Sport-Packs und in allen Packs von vor dem Start steckt er nie. '+(w.schatz_max_person?'Den Schatz kann jeder höchstens '+(Number(w.schatz_max_person)===1?'einmal':esc(w.schatz_max_person)+'-mal')+' finden. ':'')+'Alle sehen den Schatz im Verlauf.')+
        karte('Spielerkarte','Im Gold-Pack '+prozent(sk.gold)+', im Legenden-Pack '+prozent(sk.legende)+', im Silber-Pack '+prozent(sk.silber)+'. Nie deine eigene Karte.')+
        '<p class="p696sp-hinweis">Die Chancen sind für alle gleich und hängen nicht vom Tabellenplatz ab. Der Inhalt eines Packs steht fest, sobald es entsteht.</p>')+
      teil('squad','Dein Squad',karte('Vier Plätze, beliebig viele Karten','Aufstellen kannst du vier Spielerkarten. Jede weitere, die du ziehst, liegt auf der Bank und lässt sich einwechseln. Trägt ein Aufgestellter eine Einheit ein, bekommst du sofort Gold: '+
          ['bronze','silber','gold','legende'].map(k=>STUFE[k]+' '+goldTxt(w.squad_gold?.[k])).join(', ')+'. Gebucht wird es, sobald du in der Woche selbst trainiert hast oder pausierst. Sonst verfällt es am Sonntag.')+
        karte('Aufstieg','Ziehst du eine Karte noch einmal, steigt sie eine Stufe und zahlt '+esc(w.aufstieg_prozent)+' % mehr, bis Stufe '+(Number(w.aufstieg_max)+1)+'.')+
        karte('Sonntag','Für jede aufgestellte Karte, deren Spieler sein Wochenziel geschafft hat, ein Bronze-Pack. Es zählt dein Squad am Sonntag um 23:59 Uhr. Ein Wechsel pro Tag.')+
        karte('Startpack','Zum Start bekommst du Gold und vier zufällige Mitspieler. Sind noch nicht genug in der Runde, kommen Spielerkarten später mit den Packs.'))+
      teil('woche','Jede Woche, 5 und 10 km',karte('Wochenwertung','Vier Listen: Laufkilometer, Trainingsminuten, schnellste 5 km, schnellste 10 km. Die besten '+(w.wertung_gold||[]).length+' jeder Liste bekommen '+(w.wertung_gold||[]).map(goldTxt).join(', ')+' Gold. Am Ende der Runde zählen die schnellsten 5 und 10 km über alle Wochen noch einmal, mit '+esc(w.ende_faktor)+'-fachem Gold.')+
        karte('Schnellste 5 und 10 km','Es zählen deine schnellsten 5 oder 10 km am Stück, von Kilometermarke zu Kilometermarke. Sie dürfen mitten im Lauf liegen.')+
        karte('Aufzeichnung oder Screenshot','Bei einer Aufzeichnung sucht die App die schnellste Strecke aus deinen Kilometerzeiten. Bei einem Screenshot kennt sie nur die ganze Strecke und rechnet aus deinem Schnitt hoch. Laufband zählt hier nie.')+
        karte('Schallmauern','5 km unter '+esc(aufzaehlung(mauerListe(w.mauern)))+' und 10 km unter '+esc(aufzaehlung(mauerListe(w.mauern_zehn)))+' Minuten: für jede Marke einmal ein '+mauerStufe+'-Pack.')+
        karte('Duell','Jeder hat pro Woche ein Duell über Laufkilometer. Ab Woche 2 forderst du am Montag selbst, sonst wird gelost. Sieg '+goldTxt(w.duell?.sieg)+' Gold, Gleichstand je '+goldTxt(w.duell?.gleich)+', Freilos '+goldTxt(w.duell?.freilos)+'. Wer pausiert, gibt sein Duell ab.')+
        karte('Gemeinsam laufen','Zu zweit gibt es ein '+gem.stufe+'-Pack, ab '+gem.ab+' ein '+gem.gross+'-Pack, für jeden eins und höchstens eins am Tag'+(w.gemeinsam_woche?', '+esc(w.gemeinsam_woche)+' pro Woche':'')+'. Ab '+gem.lagerAb+' wird es zum Trainingslager: Dann ist es ein '+gem.lager+'-Pack, für jeden einmal pro Woche.'+(w.gemeinsam_woche?' Das Trainingslager zählt nicht zu den '+esc(w.gemeinsam_woche)+' Packs. Das Doppelpass-Pack gibt es auch nach Erreichen des Limits.':'')+
          (w.gemeinsam_start_min?' Ein gemeinsames Foto zählt nur, wenn ihr zur selben Zeit gelaufen seid: Eure Läufe überschneiden sich, und zwischen den Starts liegen höchstens '+esc(w.gemeinsam_start_min)+' Minuten. Trag beim Screenshot deine Startzeit ein. Ohne Foto zählt es, wenn eure Aufzeichnungen dieselbe Strecke zeigen.':''))+
        karte('Foto-Aufgabe','Jede Woche ein Ort oder Motiv. Wer ein Foto hochlädt, bekommt ein '+esc(STUFE[w.aufgabe_stufe]||'')+'-Pack. Alle in der Runde sehen das Foto.'+(w.aufgabe_vor_stufe?' In der Woche vor dem Start gibt es dafür ein '+esc(STUFE[w.aufgabe_vor_stufe]||'')+'-Pack, ohne Schatz und ohne Spielerkarte.':''))+
        karte('Mannschaftsziel','Schafft ihr zusammen das Ziel der Runde, bekommt jeder ein '+esc(STUFE[w.ziel_stufe]||'')+'-Pack.'))+
      teil('sonder','Alle Sonderkarten','<p class="p696sp-hinweis">Pro Lauf gilt eine Karte. Aktiviere sie vor dem Start, zurücknehmen geht nicht.</p>'+kartenFrist(w)+'<ul class="p696sp-regeln sonder">'+(w.sonderkarten||[]).map(([k,c])=>'<li><span class="p696sp-klein">'+prozent(c)+(ANGRIFF.has(k)?' · ANGRIFF':k==='schienbeinschoner'?' · SCHUTZ':'')+'</span><b>'+esc((SONDER[k]||[k])[0])+'</b><span>'+esc((SONDER[k]||[0,''])[1])+'</span></li>').join('')+'</ul>'+(EX?EX.regelTeil(w,karte):''))+
      teil('fair','Fair Play und Nachweise','<p>Jede Einheit braucht einen Nachweis: die Aufzeichnung in der App, einen Screenshot deiner Lauf-App oder ein Foto. Alle in der Runde sehen die Nachweise, nie deine Route.</p>'+
        '<p>Wirkt ein Eintrag komisch, tippst du im Verlauf auf „Melden“. Nur die Spielleitung sieht, wer gemeldet hat. Sie prüft, bestätigt oder streicht mit Grund. Gestrichenes nimmt Packs und Gold zurück.</p>'+
        '<p>Bist du krank oder verletzt, meldest du dich in deinem Bereich krank. Dann pausieren Duell und Wochenziel. „Wieder fit“ gilt immer ab dem nächsten Tag.</p>'),
      null,'',null);
  }

  // 16 Krank melden: Pause über die bestehende Pause der Laufchallenge (315), offen bis „Ich bin wieder fit“
  // „Wieder fit“ gilt ab dem nächsten Tag (509, Lukas, 23.12.2026): bis endet dann heute, am letzten Tag der Runde ändert es nichts mehr
  const fitAbMorgen=(sp,d)=>!!sp?.pause&&sp.pause.bis<=berlinTag(new Date())&&sp.pause.bis<berlinTag(new Date(d.ende));
  function krank(dlg,d,refresh,msg){
    const sp=states.get(d)?.spiel||{},ende=berlinTag(new Date(d.ende));
    const pausiert=!!sp.pause,morgen=fitAbMorgen(sp,d),fit=pausiert&&!morgen;
    const sub=blatt(dlg,morgen?'Ab morgen wieder dabei':pausiert?'Gute Besserung':'Krank melden',morgen?
      '<p class="p696sp-gross">Du bist wieder fit gemeldet.</p><p>Ab morgen kannst du eintragen, Packs öffnen und deine Karten spielen. Heute pausierst du noch.</p><p class="p696sp-hinweis">Geht es doch noch nicht, pausierst du einfach weiter.</p>':
      pausiert?
      '<p class="p696sp-gross">Du pausierst seit '+esc(tagName(sp.pause.ab))+'.</p><p>Meldest du dich fit, bist du <b>ab morgen</b> wieder dabei. Heute kannst du noch nichts eintragen und keine Packs öffnen.</p><p class="p696sp-hinweis">Willst du morgen laufen, melde dich heute fit. Aber erst, wenn es wirklich geht.</p>':
      '<p class="p696sp-gross">Krank oder verletzt?</p><p>Dann pausierst du. Niemand trainiert krank für ein Pack.</p><ul class="p696sp-zurueck plus"><li>Du kannst nichts eintragen und keine Packs öffnen, bis du dich wieder fit meldest.</li><li>Im Verlauf steht, dass du pausierst.</li><li>Verlauf und Tabelle kannst du weiter ansehen.</li></ul><p class="p696sp-hinweis">Du pausierst mindestens bis heute Abend. „Wieder fit“ gilt immer ab dem nächsten Tag.</p>',
      async()=>{await P696Tracker.rpc('p696_locker',{c:d.id,aktion:'pause',p:{bis:fit?'':ende}});msg(fit?'Schön. Ab morgen bist du wieder dabei.':'Gute Besserung.');},
      morgen?'Doch weiter pausieren':pausiert?'Ich bin wieder fit':'Ich pausiere',refresh);
    return sub;
  }

  // ===== 0.99.680: eigene Hülle nach dem UI-Konzept (docs/696-spielschicht/ui-konzept). Kein Kopf und keine Reiter der alten Laufchallenge. =====
  const berlinTag=t=>TAG_BERLIN.format(new Date(t));
  const tagPunkt=t=>{const x=berlinTag(t).split('-');return x[2]+'.'+x[1]+'.';};
  // Reihenfolge im Bild. Das zehnte Feld ist frei: Die Rote Karte gibt es seit 543 nicht mehr.
  const patchKeys=['joker','doppelpack','elfmeter','doppelpass','videobeweis','vorlage','schienbeinschoner','blutgraetsche','abwerbung',null,'abstauber','gold'];
  function patchTon(key){
    if(key==='joker'||key==='videobeweis')return 'violett';
    if(key==='vorlage'||key==='elfmeter')return 'mint';
    if(key==='abstauber'||key==='abwerbung')return 'bernstein';
    return ANGRIFF.has(key)?'koralle':'eis';
  }
  // Bildzeichen nach Kartenwirkung. Die Reihenfolge des alten Spritebogens ist hier ohne Bedeutung.
  const itemLines={
    joker:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6 10a2.5 2.5 0 0 1 5 0c0 2-5 4-5 6h5M14 11l4 4m0-4-4 4',
    doppelpack:'M5 18 2 5l11-3 .5 1.5M8 6h13v16H8zM8 9h13M8 19h13M12 16l2-4m1 4 2-4',
    elfmeter:'M2 13V4h20v9M5 8h14M7 4v7m10-7v7M15 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 22h14',
    doppelpass:'M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M10 6h9v6m-3-3 3 3 3-3M14 18H5v-6m-3 3 3-3 3 3',
    videobeweis:'M2 4h20v14H2zM9 22h6M12 18v4M16 11a4 4 0 1 1-2-3.5M16 6v4h-4',
    vorlage:'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M4 12Q5 4 14 4h6m-4-3 4 3-4 4M11 20v-7h11v7M11 17h11',
    schienbeinschoner:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 11l3 3 5-6',
    blutgraetsche:'M7.8 5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 1 1 4.5 0M1 16.4l1.5-6.3q.3-1.3 1.7-1.7l2.4-.7q1-.3 2 .3l3.1 1.6 3.3-3.1q1.6-1.2 1.9.9l-3.8 4.3q-.7.8-1.8.4l-2-.7 2.6 3.8 3.9-3.1q.7-.5 1.5-.1l3 1.5q1.4 1.3-.4 1.9l-3.1-1-2.8 2.7h3q1.3 1.1 0 2.3H10q-1.4 0-2.2-1.3l-3.1-5.3-1.8 4.4q-1.5 1.1-1.9-.8ZM23.5 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
    abwerbung:'M10 4h10q1 0 1 1v14q0 1-1 1H10M18 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M11 17q4.5-6 9 0M11 12H2m4-4-4 4 4 4',
    abstauber:'M2 11q0 3 5 3t5-3v7q0 3-5 3t-5-3zM2 11q0-3 5-3t5 3M2 15q0 3 5 3t5-3M18 2v6m-3-3 3 3 3-3'
  };
  function itemPatch(key){
    const i=patchKeys.indexOf(key);
    if(itemLines[key])return '<span aria-hidden="true" class="p696sp-item rc-mark" data-motiv="'+esc(key)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+itemLines[key]+'"/></svg></span>';
    return i<0?'':'<span aria-hidden="true" class="p696sp-item p696sp-col'+(i%4)+' p696sp-row'+Math.floor(i/4)+(key==='gold'?' p696sp-muenze':'')+'"></span>';
  }
  function heimdruck(key){
    const nr=String(patchKeys.indexOf(key)+1-(key==='abstauber'?1:0)).padStart(2,'0');
    const typ=ANGRIFF.has(key)?'Angriff':key==='schienbeinschoner'?'Schutz':'Bonus';
    return '<span class="rc-print" data-print="'+esc(key)+'"><span class="rc-edition">'+typ+' · '+nr+'</span>'+itemPatch(key)+'<b>'+esc(SONDER[key]?.[0]||key)+'</b></span>';
  }
  const MUENZE=itemPatch('gold');
  const minipack=(stufe,leer,quelle)=>leer?'<svg class="p696sp-mp" aria-hidden="true" viewBox="0 0 24 34"><path fill="none" stroke="#9db0a5" stroke-width="1.5" stroke-dasharray="3 2" d="M1 4l2-2 3 3 3-3 3 3 3-3 3 3 3-3 2 2v26l-2 2-3-3-3 3-3-3-3 3-3-3-3 3-2-2z"/></svg>':packSvg(stufe,false,quelle).replace('p696sp-pack ','p696sp-mp ');
  const ICON={team:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',puls:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    squad:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    tabelle:'<path d="M6 20V10M12 20V4M18 20v-6"/>',karten:'<rect x="3" y="5" width="13" height="16" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',kamera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
    blitz:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',schild:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
  const ikon=(k,w)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round">'+ICON[k]+'</svg>';
  const zuKnopf='<button type="button" class="p696sp-zu" data-go="zu" aria-label="Schließen">×</button>';
  // Kopf jeder Seite: links Bereich, Titel und eine leise Zeile darunter (unter), rechts nur Knöpfe (Lukas, 23.12.2026: keine Angaben mehr oben rechts)
  function kopf(lbl,titel,rechts,unter){
    return '<header class="p696sp-seitenkopf"><div>'+(lbl?'<p class="p696sp-lbl">'+lbl+'</p>':'')+'<h1>'+titel+'</h1>'+(unter?'<p class="p696sp-unter">'+unter+'</p>':'')+'</div><div class="p696sp-kopfrechts">'+(rechts||'')+zuKnopf+'</div></header>';
  }
  // Eigener Bereich für alles rund um die Person: Profil, Regeln, Krank melden, Daten (Lukas, 23.12.2026)
  const ichKnopf='<button type="button" class="p696sp-ich" data-go="tab/profil" aria-label="Dein Profil, Regeln und Krank melden">'+
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></button>';
  // Zeile zum Antippen statt unterstrichener Links (Lukas, 23.12.2026: Links passen nicht zum Design)
  const zeilenKnopf=(art,titel,text,mehr)=>'<button type="button" class="p696sp-zeilenknopf" '+(art.startsWith('tab/')?'data-go':'data-spiel')+'="'+art+'"'+(mehr||'')+'><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  const vorTxt=t=>{const m=(Date.now()-new Date(t).getTime())/6e4;if(m<1)return 'gerade eben';if(m<60)return 'vor '+Math.floor(m)+' Min.';if(m<12*60)return 'vor '+Math.floor(m/60)+' Std.';
    const tg=berlinTag(t),h=heute();if(tg===h)return 'heute';if(tageBis(tg,h)===1)return 'gestern';return tagName(tg).replace(/^./,c=>c.toUpperCase());};
  const kmKurz=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:1});

  // 11 Anmeldung: drei Sätze, Einverständnis (Pflicht und freiwillig vom Server), Vorfreude-Packs, ein Knopf
  function darfProben(d,a,s){
    return d.admin===true&&d.jugendschutz===false&&!d.teilnahme&&s?.spielleitung===true&&!!a&&!a.mitglied&&
      (typeof svRole==='function'?svRole():window.__SVBC_USER?.role)==='admin'&&!!P696Tracker.owner();
  }
  async function probeBinden(dlg,d,s){
    const box=dlg.querySelector('[data-privat696]'),uid=P696Tracker.owner();
    if(!box||!darfProben(d,s.anmeldung,s))return;
    const key='rc696-probe:'+uid+':'+d.id;
    const ok=()=>box.isConnected&&uid===P696Tracker.owner()&&darfProben(d,s.anmeldung,s);
    const lesen=()=>{const n=Number(localStorage.getItem(key));if(!Number.isSafeInteger(n)||n<0)throw Error();return n};
    const ticket=box.__kader=Symbol();
    box.textContent='Kader wird geladen …';
    let spieler=[];
    try{
      const {data,error}=await SVB.sb.from('plakat_spiel').select('einstell->spieler').eq('spiel','ticker-kader-A').maybeSingle();
      if(error)throw error;
      const namen=new Set(),kader=(data?.spieler||[]).filter(p=>p&&p.aktiv!==false);
      for(const p of kader){
        const name=[p.vorname,p.nachname].filter(Boolean).join(' ').trim(),nr=String(p.nr??'').trim();
        if(p.aktiv===false||!name||/testspieler/i.test(name)||!/^[1-9][0-9]?$/.test(nr)||namen.has(name)||kader.some(q=>q!==p&&String(q.nr).trim()===nr))continue;
        namen.add(name);
        spieler.push({name,rueckennummer:nr});
        if(spieler.length===3)break;
      }
    }catch{spieler=[];}
    if(!ok()||box.__kader!==ticket)return;
    if(spieler.length<3){
      box.innerHTML='Kader nicht verfügbar. <button type="button" class="p696-btn">Erneut laden</button>';
      box.querySelector('button').onclick=()=>{if(ok())probeBinden(dlg,d,s);};
      return;
    }
    const karte=n=>({id:'probe-'+n,...spieler[n-1],trikot_team:'h1',farbe:['bronze','silber','gold'][n-1],kartenwert:n*10,stufe:1,meter:0,einheiten:0,team:1});
    const render=()=>{
      if(!ok())return;
      let n;try{n=lesen()}catch{box.textContent='Gerätespeicher nicht verfügbar.';return}
      box.innerHTML=(s.vorschau?'':'<p>1. Mannschaft · Nur auf diesem Gerät. Ohne Wertung und ohne Eintrag im Kader.</p>')+'<button type="button" class="p696-btn primary p696sp-haupt">'+(n?'Weiteres Testpack':'Testpack öffnen')+'</button>'+
        (n?'<button type="button" class="p696sp-neben" data-effekt>Aktivierung testen</button><h3>Deine Testsammlung · '+n+' Packs</h3><div style="display:flex;gap:8px;overflow:auto">'+[1,2,3].map(i=>'<div>'+karteHtml(karte(i),{nurAnsicht:true,status:n+' ×'})+'</div>').join('')+'</div>':'');
      if(n)box.querySelector('[data-effekt]').onclick=()=>{
        if(!ok())return;
        packTonStart();kartenErfolg(dlg,'Doppelpass · Test');
      };
      box.querySelector('button').onclick=()=>{
        if(!ok())return;
        packOeffnen(dlg,d,{id:'probe',quelle:'start',stufe:'bronze'},render,()=>{},null,()=>{
          if(!ok())throw Error('Konto gewechselt.');
          localStorage.setItem(key,String(lesen()+1));
          return {karten:[1,2,3].map(karte),gold:0,gold_jetzt:0};
        });
      };
    };
    render();
  }
  function anmeldungHtml(d,a,s){
    if(!a)return '';
    const kick='696 Run Club'+(a.darf&&a.erwachsen&&a.offen?' · '+tagPunkt(d.start)+' bis '+tagPunkt(d.ende):'');
    const sek=(t,inh)=>'<div class="p696sp p696sp-seite p696sp-anmeldung" data-spiel-anmeldung>'+kopf(esc(kick),t)+(s?.spielleitung?leitHinweis(s):'')+inh+'</div>';
    if(a.mitglied)return '';
    // Stand trennt Jugend von ungeprüft. Die lokale Demo braucht keinen Kadernachweis.
    const demo=darfProben(d,a,s)?'<div class="p696sp-k" data-privat696></div>':'';
    if(demo&&!(a.darf===true&&a.erwachsen===true&&a.offen===true))return sek('Laufchallenge','<div class="fr696-winter"><small>696 RUN CLUB</small><strong>'+esc(d.name||'Winterrunde')+'</strong><run-endspurt ende="'+esc(d.ende)+'"></run-endspurt></div><details class="p696sp-k"><summary>Testpack &amp; Sammlung</summary>'+demo+'</details>');
    // Bei fehlender Berechtigung liefert der Server nur darf und erwachsen.
    if(a.erwachsen===false)return sek('Ab 18 Jahren','<div class="p696sp-k"><p>Deine Kilometer kannst du weiter im Jugendbereich festhalten.</p></div>');
    if(a.darf===false && a.offen!==false)return sek('Kader fehlt','<div class="p696sp-k"><p>Für die Anmeldung braucht es einen Platz im Kader der Ersten oder Zweiten.</p></div>');
    if(a.offen===false){
      if(Date.parse(d.ende)<Date.now())return sek('Runde beendet','<div class="p696sp-k"><p>Die Anmeldung ist abgeschlossen.</p></div>');
      return sek('Noch zu','<div class="p696sp-k"><p>Wenn die Anmeldung öffnet, kannst du hier mitmachen.</p></div>');
    }
    if(a.offen!==true||a.erwachsen!==true||a.darf!==true)return sek('Bitte neu laden','<div class="p696sp-k"><p>Bitte öffne die Runde später erneut.</p></div>');
    const box=(x,pflicht)=>'<label class="p696sp-haken'+(pflicht?' pflicht':'')+'"><input type="checkbox" name="'+esc(x.key)+'"'+(pflicht?' required':'')+'><span>'+esc(x.text)+(pflicht?'':' <em>freiwillig</em>')+
      (x.key==='foto'?'<small class="p696sp-hakeninfo">Es kommt aus dem Bestand des Vereins, oder du lädst nach der Anmeldung ein eigenes hoch. Nur Teilnehmer der Runde sehen es, auch im Squad und in der Tabelle.</small>':'')+'</span></label>';
    const n=Number(a.vorfreude_packs)||0;
    return sek('Bist du dabei?',demo+'<ol class="p696sp-drei2"><li><b>1</b><span>Trainieren bringt Packs.</span></li><li><b>2</b><span>Gewinnen bringt Gold.</span></li><li><b>3</b><span>Karten sind zum Ausspielen.</span></li></ol>'+
      '<p class="p696sp-leise">Wer am '+esc(tagPunkt(d.ende))+' das meiste Gold hat, gewinnt.</p>'+winterPreise(d)+'<p class="p696sp-lbl">Dein Einverständnis</p><div class="p696sp-haken-liste">'+
      (a.pflicht||[]).map(x=>box(x,true)).join('')+(a.freiwillig||[]).map(x=>box(x,false)).join('')+'</div>'+
      (a.hinweis?'<p class="p696sp-leise klein">'+esc(a.hinweis)+' Mehr dazu in der <a class="p696sp-textlink" href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>':'')+
      (n>0?'<div class="p696sp-frueh2 p696sp-winter">'+minipack('bronze',false,'vorfreude')+'<div><b>Früh dran: '+n+(n===1?' Vorfreude-Pack':' Vorfreude-Packs')+'</b><span>'+(n===1?'Heute gibt es eins.':'Jeden Tag eins, wenn du den Run Club öffnest. Das erste gibt es sofort.')+'</span></div></div>':'')+
      '<p role="status" class="p696sp-status" data-anmeldung-status></p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="anmelden">'+(n>0?'Anmelden und erstes Pack öffnen':'Anmelden')+'</button>');
  }
  async function anmelden(dlg,d,b,refresh,msg){
    const a=states.get(d)?.anmeldung,sec=b.closest('[data-spiel-anmeldung]'),st=sec.querySelector('[data-anmeldung-status]');
    const haken={};sec.querySelectorAll('.p696sp-haken input').forEach(i=>haken[i.name]=i.checked);
    const fehlt=(a.pflicht||[]).find(x=>!haken[x.key]);
    if(fehlt){
      st.textContent='Bitte bestätige alle Punkte ohne „freiwillig“.';
      // Der Hinweis steht am Handy unter dem sichtbaren Teil, darum zeigen es auch die Haken selbst
      sec.querySelectorAll('.p696sp-haken.pflicht').forEach(l=>{const i=l.querySelector('input'),zeig=()=>{l.classList.toggle('fehlt',!i.checked);if(!sec.querySelector('.fehlt'))st.textContent='';};zeig();i.onchange=zeig;});
      sec.querySelector('input[name="'+fehlt.key+'"]')?.focus();return;
    }
    b.disabled=true;st.textContent='';
    try{
      const r=await api2(d,'beitreten',{fassung:a.fassung,text_sha:a.text_sha,haken});
      msg('Du bist dabei.');
      await refresh();
      const packZeigen=()=>{
        if(!r.pack)return;
        const tage=Number(r.tage_bis_start)||0,v=r.vorfreude||{};
        packOeffnen(dlg,d,r.pack,refresh,msg,'<div class="p696sp-zwei p696sp-danach"><div class="p696sp-karte"><span class="p696sp-klein">START DER CHALLENGE</span><br><b>'+(tage===1?'morgen':tage>1?'in '+tage+' Tagen':esc(tagPunkt(r.start_tag||d.start)))+'</b></div>'+
          (v.morgen?'<div class="p696sp-karte"><span class="p696sp-klein">NÄCHSTES VORFREUDE-PACK</span><br><b>morgen</b></div>':'')+'</div>');
      };
      // Freiwilliger Schritt vor dem ersten Pack: eigenes Foto, nur wenn es noch keins gibt (529)
      const neuD=dlg.__fotoOrt?.d||d,m=states.get(neuD)?.meinFoto;  // refresh hat die Runde neu geladen, bind kennt den neuen Stand
      if(m?.hochladen&&!m.da)eigenesFoto(dlg,neuD,msg,neu=>{if(r.pack)packZeigen();else if(neu)return refresh();},true);else packZeigen();
    }catch(err){b.disabled=false;st.textContent=err.message;if(/geändert/.test(err.message))await refresh().catch(()=>{});}
  }

  // Weihnachtspack auf „Vor dem Start“ (522): eigenes Pack mit eigenem Knopf über dem Vorfreude-Pack. Liegt eins vom Vortag da, kommt es zuerst.
  function weihnachtHtml(sp){
    const l=(sp.packs_offen||[]).filter(istWeihnacht).sort((a,b)=>a.tag<b.tag?-1:1);if(!l.length)return '';
    return '<div class="p696sp-vorpack p696sp-winter p696sp-weihnachtspack" data-weihnacht><p class="p696sp-lbl">'+esc(l[0].text||'Weihnachten')+(l.length>1?' · 1 von '+l.length:'')+'</p>'+packSvg(l[0].stufe,true,'weihnacht')+
      '<div><h2>Dein Weihnachtspack</h2><p class="p696sp-leise">'+geschenkSatz(l[0],sp.heute)+'</p>'+ablaufHtml(l[0],sp)+'</div>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="oeffnen" data-pack="'+esc(l[0].id)+'">Weihnachtspack öffnen</button></div>';
  }
  // Foto-Aufgabe in der Woche vor dem Start (527).
  const NUR_DU='Nur du auf dem Foto.';
  const aufgabePack=au=>STUFE[au?.stufe]||'Gold';
  // Im Verlauf die ganze Aufgabe mit Hochladen, die Fotos stehen darunter in der Liste. Auf dem Start nur ein kurzer Hinweis (Lukas, 24.12.2026).
  function fotoVor(s){
    const au=s.aufgabe;if(!au?.vor_start||!au.laeuft)return null;
    const pk=(s.spiel?.packs_offen||[]).find(p=>p.quelle==='aufgabe');
    return au.aufgabe||pk?{au,pk,da:!!au.mein&&!au.mein.gestrichen}:null;
  }
  const fotoPackKnopf=pk=>'<button type="button" class="p696sp-knopf an" data-spiel="oeffnen" data-pack="'+esc(pk.id)+'">'+esc(STUFE[pk.stufe]||'Silber')+'-Pack öffnen</button>';
  function fotoAufgabeVor(s){
    const f=fotoVor(s);if(!f)return '';
    const {au,pk,da}=f;
    return '<section data-aufgabe-vor><div class="p696sp-k p696sp-fotovor"><div class="p696sp-zeile zwischen"><p class="p696sp-lbl">Foto-Aufgabe</p>'+(da?'<span class="p696sp-marke ok">Geschafft</span>':'')+'</div>'+
      (au.aufgabe?'<div class="p696sp-aufgabe"><div><b class="p696sp-aufgabetitel">'+esc(au.aufgabe.titel)+'</b>'+(au.aufgabe.text?'<span>'+esc(au.aufgabe.text)+'</span>':'')+'</div>'+packSvg(au.stufe||'silber')+'</div>':'')+
      (au.mein?.gestrichen?'<p class="p696sp-hinweis">Dein letztes Foto zählt nicht. Lade ein neues hoch.</p>':'')+
      (pk?fotoPackKnopf(pk)+ablaufHtml(pk,s.spiel):
        au.aufgabe&&!da?'<p class="p696sp-leise"><b>'+NUR_DU+'</b> Bis Sonntag, 23:59 Uhr. Dafür gibt es ein '+esc(aufgabePack(au))+'-Pack.</p><button type="button" class="p696sp-knopf an" data-spiel="aufgabe">Foto hochladen</button>':'')+
      '</div></section>';
  }
  function fotoHinweisVor(s){
    const f=fotoVor(s);if(!f)return '';
    const {au,pk,da}=f,n=Number(au.geschafft)||0;
    return '<div class="p696sp-k p696sp-fotohinweis" data-foto-hinweis>'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe</p><b>'+esc(au.aufgabe?.titel||'Dein Pack wartet')+'</b><span class="p696sp-leise">'+
      (pk?'Dein Foto ist drin, dein Pack wartet.':n?(n===1?'Ein Foto ist':n+' Fotos sind')+' schon im Verlauf.':'Bis Sonntag, 23:59 Uhr.')+'</span>'+(pk?ablaufHtml(pk,s.spiel):'')+'</div>'+
      (pk?fotoPackKnopf(pk):'<button type="button" class="p696sp-knopf'+(da?'':' an')+'" '+(da?'data-go="tab/puls"':'data-spiel="aufgabe"')+'>'+(da?'Fotos ansehen':'Mitmachen')+'</button>')+'</div>';
  }
  // 30 Vor dem Start: Countdown, heutiges Vorfreude-Pack, Hinweis zur Foto-Aufgabe, Gesammeltes, Startpack. Goldliste und Angemeldete stehen in der Tabelle.
  // Der Teststand bleibt pro Konto und Runde lokal. Keine Mitgliedschaft simulieren.
  const ghostKey=d=>'rc696-ghost-v1:'+P696Tracker.owner()+':'+d.id;
  function ghostStand(d,s){
    if(!spielerBlick(d,s))return;
    const sp=s.spiel,tag=heute(),start=berlinTag(d.start),vor=Date.now()<Date.parse(d.start);
    let buch={};
    try{const x=JSON.parse(localStorage.getItem(ghostKey(d)));if(x&&typeof x==='object'&&!Array.isArray(x))buch=x}catch{}
    const packs=[];
    const anbieten=(quelle,stufe)=>{
      const id='ghost-'+quelle+'-'+tag;
      if(!buch[id])packs.push({id,tag,quelle,stufe});
    };
    if(!sp.vorbei){
      if(vor&&/-12-2[56]$/.test(tag))anbieten('geschenk','silber');
      anbieten(vor?'vorfreude':'tag','bronze');
    }
    const ids=Object.keys(buch).filter(k=>/^ghost-(vorfreude|geschenk|tag)-[0-9-]+$/.test(k));
    const sum=keys=>keys.reduce((n,k)=>n+(buch[k]===20?20:5),0);
    const n=ids.filter(k=>k.startsWith('ghost-vorfreude-')).length;
    Object.assign(sp,{offen:!vor&&!sp.vorbei,heute:tag,start_tag:start,packs_offen:packs,gold:sum(ids),gold_heute:sum(ids.filter(k=>k.endsWith(tag))),
      vorfreude:{gesammelt:n+(packs.some(k=>k.quelle==='vorfreude')?1:0),gesamt:n+tageBis(tag,start),morgen:tageBis(tag,start)>1,gold:sum(ids),sonderkarten:0}});
  }
  function ghostOeffnen(dlg,d,s,pk,refresh,msg,zeichnen){
    const uid=P696Tracker.owner();
    if(!spielerBlick(d,s)||!pk?.id.startsWith('ghost-'))return;
    packOeffnen(dlg,d,pk,()=>{if(uid===P696Tracker.owner()&&dlg.open){ghostStand(d,s);if(zeichnen)zeichnen();else refresh()}},msg,null,()=>{
      if(uid!==P696Tracker.owner()||!spielerBlick(d,s)||pk.tag!==heute()||states.get(d)!==s)throw Error('Bitte neu öffnen.');
      const key=ghostKey(d),buch=JSON.parse(localStorage.getItem(key)||'{}');
      if(buch[pk.id])throw Error('Pack bereits geöffnet.');
      const gold=pk.stufe==='silber'?20:5;
      buch[pk.id]=gold;localStorage.setItem(key,JSON.stringify(buch));ghostStand(d,s);
      return {gold,gold_jetzt:s.spiel.gold,karten:[]};
    });
  }
  function vorStartHtml(d,s){
    const sp=s.spiel,v=sp.vorfreude||{},offen=zuerst((sp.packs_offen||[]).filter(p=>p.quelle==='vorfreude')),n=Number(v.gesammelt)||0,ges=Number(v.gesamt)||n;
    const heuteLang=datumLang(sp.heute||heute());
    const t=sp.tage_bis_start;
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start data-vorstart data-frisch="team">'+kopf('696 Run Club · '+esc(heuteLang),t===1?'Morgen geht es los':t===0?'Heute geht es los':Number.isInteger(t)&&t>1?'Noch '+esc(t)+' Tage':'Vor dem Start',ichKnopf)+
      ablaufBand(sp)+gestrichenHtml(d,s)+weihnachtHtml(sp)+
      (offen.length?'<div class="p696sp-vorpack p696sp-winter"><p class="p696sp-lbl">Vorfreude-Pack · '+Math.max(1,n-offen.length+1)+' von '+esc(ges)+'</p>'+packSvg('bronze',true,'vorfreude')+
        '<button type="button" class="p696sp-gross-knopf" data-spiel="oeffnen" data-pack="'+esc(offen[0].id)+'">'+(offen.length>1?offen.length+' Packs öffnen':offen[0].tag&&offen[0].tag<sp.heute?'Pack von gestern öffnen':'Heutiges Pack öffnen')+'</button>'+
        ablaufHtml(offen[0],sp)+'<p class="p696sp-leise">Jeden Tag eins, wenn du reinschaust. Ohne Spielerkarten, ohne Schatz.</p></div>':
        '<div class="p696sp-k p696sp-zeile p696sp-winter">'+minipack('bronze',false,'vorfreude')+'<b>'+(v.morgen?'Das nächste Vorfreude-Pack kommt morgen.':'Alle Vorfreude-Packs sind offen.')+'</b></div>')+rangEinstieg(sp)+leitHinweis(s)+fotoFehlt(s)+fotoHinweisVor(s)+
      '<div class="p696sp-zwei"><div class="p696sp-k"><p class="p696sp-lbl">Schon gesammelt</p><span class="p696sp-zahlzeile">'+MUENZE+'<b class="p696sp-heim">'+goldTxt(v.gold)+'</b></span></div>'+
      '<div class="p696sp-k"><p class="p696sp-lbl">Sonderkarten</p><b class="p696sp-heim">'+esc(v.sonderkarten||0)+'</b><span class="p696sp-leise klein">Noch nicht spielbar</span></div></div>'+
      '<div class="p696sp-k p696sp-zeile"><svg class="p696sp-mp blau" aria-hidden="true" viewBox="0 0 24 34"><path fill="#2F8BEF" d="M0 3l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3v28l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3z"/></svg><div><b>Am '+esc(tagPunkt(sp.start_tag||d.start))+': dein Startpack</b><span class="p696sp-leise">Gold und vier Spielerkarten für dein erstes Squad. Weitere ziehst du später aus Packs.</span></div></div></div>';
  }
  // Goldliste und Angemeldete vor dem Start (Lukas, 24.12.2026). Namen, Gold und Platz sind durch den Pflicht-Haken der Anmeldung gedeckt.
  function vorstartListen(s){
    const sp=s.spiel,z=s.tabelle?.zeilen||[],mit=z.filter(x=>Number(x.gold)>0),alle=[...z].sort((a,b)=>String(a.name).localeCompare(String(b.name),'de'));
    return (z.length?'<section data-goldliste><p class="p696sp-lbl">Goldliste</p>'+(mit.length?goldListe(mit):'<div class="p696sp-k"><p>Noch hat niemand Gold. Öffne dein erstes Pack.</p></div>')+
        '<p class="p696sp-leise klein">Gold aus den Packs vor dem Start. Es zählt in der Tabelle weiter.</p></section>':'')+
      '<section data-angemeldet><div class="p696sp-k p696sp-zeile zwischen"><span>Angemeldet</span><b class="p696sp-heim">'+esc(sp.teilnehmer)+(sp.berechtigt?' von '+esc(sp.berechtigt):'')+'</b></div>'+
      (alle.length?'<ul class="p696sp-dabei">'+alle.map(x=>'<li class="'+(x.meins?'ich':'')+'">'+portrait({id:x.spieler,name:x.name})+'<span>'+esc(x.name)+(x.meins?' <small>Du</small>':'')+'</span></li>').join('')+'</ul>':'')+'</section>';
  }
  // Start, Verlauf und Tabelle halten sich selbst aktuell (Lukas, 24.12.2026): jede Minute auf der offenen Seite, beim Zurückkehren in die App und beim Wechsel auf eine
  // Seite, die älter als 15 Sekunden ist. Geholt wird nur, was die Seite zeigt, nie die ganze Runde. Gezeichnet wird nur, wenn sich etwas geändert hat; offene Blätter,
  // laufende Tipps, Scrollstand und angefangene Kommentare bleiben ungestört. Neue Seite: data-frisch an ihr äußerstes Element und hier in frischLaden eintragen.
  const FRISCH_TAKT=60000,FRISCH_ALT=15000;
  let frischOrt=null,frischUhr=0,frischLaeuft=false,eigeneTipps=0;
  const frischDa=o=>o===frischOrt&&o.dlg.open&&o.dlg.querySelector('[data-frisch]')?.dataset.frisch===o.tab;
  function frischHalten(dlg,d,refresh,msg,zeichnen){
    const tab=dlg.querySelector('[data-frisch]')?.dataset.frisch,s=states.get(d);
    clearInterval(frischUhr);frischUhr=0;frischOrt=tab&&s?{dlg,d,tab,refresh,msg,zeichnen}:null;
    if(!frischOrt)return;
    const neu=dlg.querySelector('[data-stand-neu]');
    if(neu){
      const ort=frischOrt,konto=P696Tracker.owner();
      const aktuell=()=>frischDa(ort)&&neu.isConnected&&konto&&konto===P696Tracker.owner()&&states.get(d)===s;
      const versuch=async()=>{
        if(!aktuell()||neu.disabled||frischLaeuft)return;
        neu.disabled=true;neu.textContent='Wird geladen …';
        try{await frischNeu();}catch{}finally{
          if(aktuell()){neu.disabled=false;neu.textContent='Erneut laden';}
        }
      };
      let vonHand=false;
      neu.onclick=()=>{vonHand=true;void versuch();};
      if(!s.startNachgeholt){
        s.startNachgeholt=true;
        setTimeout(()=>{if(!vonHand&&!neu.disabled)void versuch();},1800+Math.random()*800);
      }
    }
    if(!s.frisch){const jetzt=Date.now();s.frisch={team:jetzt,puls:jetzt,tabelle:jetzt,karten:jetzt};}
    frischUhr=setInterval(()=>void frischNeu().catch(()=>{}),FRISCH_TAKT);
    if(Date.now()-s.frisch[tab]>FRISCH_ALT)void frischNeu().catch(()=>{});
  }
  async function frischLaden(d,s,tab){
    const n={},hol=(k,aktion,p)=>api2(d,aktion,p).then(x=>{n[k]=x;},()=>{}),vor=!s.spiel||s.spiel.vor_start;
    const fotos=()=>fotosLaden(d,spielerBlick(d,s)).then(x=>{n.fotos=x;},()=>{});
    if(tab==='karten'){
      if(!s.vorschau)await Promise.all([hol('spiel','start'),api(d,'stand').then(x=>{n.stand=x;},()=>{})]);
      return n;
    }
    if(spielerBlick(d,s)){
      if(tab==='tabelle')await Promise.all([hol('tabelle','tabelle'),fotos(),...(vor?[]:[hol('woche','woche'),hol('duell','duell')])]);
      if(tab==='puls')await hol('verlauf','verlauf',{filter:s.filter||'alle'});
      if(tab==='team')await Promise.all([hol('aufgabe','aufgabe'),...(vor?[]:[hol('tabelle','tabelle'),fotos()])]);
      return n;
    }
    if(tab==='team'&&!s.spiel){await hol('spiel','start');return n;}
    if(tab==='puls')await Promise.all([hol('verlauf','verlauf',{filter:s.filter||'alle'}),...(vor?[hol('spiel','start'),hol('aufgabe','aufgabe')]:[])]);
    else if(tab==='tabelle')await Promise.all([hol('tabelle','tabelle'),fotos(),...(vor?[hol('spiel','start')]:s.wsicht==='gesamt'&&s.tabTab==='woche'?[]:[hol('woche','woche',(wahl[d.id]||{}).woche?{woche:wahl[d.id].woche}:{}),hol('duell','duell')])]);
    else await Promise.all([hol('spiel','start'),hol('aufgabe','aufgabe'),fotos(),...(vor?[]:[hol('tabelle','tabelle'),api(d,'stand').then(x=>{n.stand=x;},()=>{})])]);
    return n;
  }
  async function frischNeu(){
    const o=frischOrt;if(!o)return;
    if(!frischDa(o)){frischOrt=null;clearInterval(frischUhr);frischUhr=0;return;}
    const {dlg,d,tab}=o,s=states.get(d),uid=P696Tracker.owner(),frei=()=>!dlg.querySelector('dialog[open],[aria-busy="true"]');
    if(frischLaeuft||document.hidden||navigator.onLine===false||!s||!uid)return;
    if(!frei()){
      if(dlg.querySelector('dialog[open][data-portrait-id]')){
        frischLaeuft=true;
        try{await fotosLaden(d,spielerBlick(d,s));}finally{frischLaeuft=false;}
      }
      return;
    }
    frischLaeuft=true;s.frisch={...s.frisch,[tab]:Date.now()};
    try{
      const tipps=eigeneTipps,filter=s.filter,n=await frischLaden(d,s,tab);
      if(o.dlg!==frischOrt?.dlg||frischOrt.d!==d||frischOrt.tab!==tab||!frischDa(frischOrt)||states.get(d)!==s||uid!==P696Tracker.owner()||!frei())return;
      const neu=n.spiel;
      // Die Runde hat begonnen oder ist zu Ende, oder die Teilnahme ist weg: einmal alles laden, dann stimmen Leiste und Seite
      if(neu&&!s.spiel&&!neu.teilnahme){await o.refresh?.();return;}
      if(neu&&s.spiel&&(!neu.teilnahme||!!neu.vor_start!==!!s.spiel.vor_start||!!neu.vorbei!==!!s.spiel.vorbei)){await o.refresh?.();return;}
      const ersterStand=!s.spiel&&neu?.teilnahme;
      if(neu)s.spiel=neu;
      if(n.stand?.meine)Object.assign(s,n.stand);
      if(Array.isArray(n.tabelle?.zeilen))s.tabelle=n.tabelle;
      if(n.fotos?.mein)s.meinFoto=n.fotos.mein;
      if(n.aufgabe)s.aufgabe=n.aufgabe;if(n.woche)s.woche=n.woche;if(n.duell)s.duell=n.duell;
      // Wer währenddessen selbst getippt hat (Daumen, Kommentar, Filter), behält seinen Stand bis zum nächsten Abruf
      if(Array.isArray(n.verlauf?.eintraege)&&tipps===eigeneTipps&&filter===s.filter)s.spielverlauf=n.verlauf;
      if(tab==='puls'&&feedLesen.get(s)?.fertig)feedLesen.delete(s);
      if(ersterStand)frischOrt.zeichnen?.();else frischZeichnen(frischOrt,s);
      if((tab==='team'||tab==='karten')&&s.jahr!=='gesammelt')jahrBinden(dlg,d,s);
    }finally{frischLaeuft=false;}
  }
  function frischZeichnen(o,s){
    const {dlg,d,tab}=o,alt=dlg.querySelector('[data-frisch]');if(!alt||states.get(d)!==s)return;
    // Wer gerade schreibt, wird nicht unterbrochen; der neue Stand kommt mit dem nächsten Abruf
    if(alt.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)&&document.activeElement.value)return;
    const ort=document.createElement('div');ort.innerHTML=seite(tab,d,extraJetzt);const neu=ort.firstElementChild;if(!neu)return;
    const auf=neu.querySelectorAll('details');alt.querySelectorAll('details').forEach((x,i)=>{if(auf[i])auf[i].open=x.open;});
    // Verglichen wird ohne die Bilder (fotosHolen trägt sie selbst nach) und ohne „Gerade unterwegs“ (hält sich selbst aktuell)
    const kern=el=>{const c=el.cloneNode(true);
      // Die lokale @-Auswahl verändert den Feedinhalt nicht.
      c.querySelectorAll('.rc-mentions').forEach(n=>n.remove());
      c.querySelectorAll('input[data-rc-bound]').forEach(n=>{
        for(const k of ['data-rc-bound','role','aria-autocomplete','aria-controls','aria-expanded','aria-activedescendant'])n.removeAttribute(k);
      });
      c.querySelector('[data-feedposts]')?.replaceChildren();c.querySelectorAll('[data-post]').forEach(x=>x.remove());c.querySelectorAll('.p696sp-sf').forEach(x=>x.replaceWith((x.dataset.sf||'')+(x.classList.contains('da')?'#bild':'')));c.querySelectorAll('[data-jahr]').forEach(x=>x.replaceWith(x.dataset.jahrtag));c.querySelectorAll('[data-unterwegs],.p696sp-ich img,[data-vormelden]').forEach(x=>x.remove());
      c.querySelectorAll('.p696sp-ich').forEach(x=>x.replaceChildren());
      c.querySelectorAll('.bonus [data-spiel="foto"]').forEach(x=>{
        x.closest('li').append(x);x.classList.remove('p696sp-vorfoto');x.removeAttribute('aria-busy');x.removeAttribute('aria-label');x.textContent='Foto';
      });return c.outerHTML;};
    if(kern(alt)===kern(neu)){if(tab==='puls')feedPosts(dlg,d,s);if(tab==='puls'&&alt.querySelector('.p696sp-vorfoto:not(:has(img))'))vorFotos(dlg,d,s,o.msg);return;}
    alt.querySelectorAll('input[name]').forEach(x=>{const y=x.value&&neu.querySelector('input[name="'+CSS.escape(x.name)+'"]');if(y)y.value=x.value;});
    const laeufer=alt.querySelector('[data-unterwegs]');if(laeufer)neu.querySelector('[data-unterwegs]')?.replaceWith(laeufer);
    const f=alt.contains(document.activeElement)?document.activeElement:null,merk=f&&(f.name?'[name="'+CSS.escape(f.name)+'"]':Object.entries(f.dataset).filter(([k])=>['spiel','go','eintrag','ref','id','pack'].includes(k)).map(([k,v])=>'[data-'+k+'="'+CSS.escape(v)+'"]').join(''));
    alt.replaceWith(neu);bind(dlg,d,o.refresh,o.msg,o.zeichnen);
    if(merk)dlg.querySelector('[data-frisch]')?.querySelector(merk)?.focus({preventScroll:true});
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void frischNeu().catch(()=>{});});
  // Netz wieder da, auch wenn die App während des Funklochs sichtbar blieb.
  window.addEventListener('online',()=>void frischNeu().catch(()=>{}));
  window.addEventListener('pageshow',e=>{if(e.persisted)void frischNeu().catch(()=>{});});
  // Hinweis für die Spielleitung auf dem Start: mit offenen Prüfungen oben und warm, sonst unten als Link
  function rangEinstieg(sp){
    const info=sp.vor_start?'Gold & Teilnehmer':sp.platz?'Dein Platz · '+esc(sp.platz):'Woche & Gesamtwertung';
    return '<button type="button" class="p696sp-k p696-rang" data-go="tab/tabelle"><span><b>Bestenlisten</b><small>'+info+'</small></span>'+ikon('tabelle')+'</button>';
  }
  function leitHinweis(s){
    if(!s.spielleitung)return '';
    const n=Number(s.leitung?.zahlen?.zu_pruefen)||0;
    // Die Spielleitung erreicht ihre Seite immer über den Start; warm nur, wenn etwas zu prüfen ist
    return '<button type="button" class="p696sp-k p696sp-leitkarte'+(n?'':' ruhig')+'" data-go="tab/admin"><span><span class="p696sp-lbl">Spielleitung</span><b>'+(n?n+(n===1?' Eintrag zu prüfen':' Einträge zu prüfen'):'Verwalten')+'</b></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }

  // Tracker.state() filtert bereits nach dem angemeldeten Konto.
  function uhrEinstieg(){return '<button type="button" data-go="uhrblatt" aria-label="Sportuhr und Health"><svg width="23" height="23" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="5" width="14" height="14" rx="5"/><path d="M8 5l1-4h6l1 4M8 19l1 4h6l1-4M8 12h2l1-2 2 4 1-2h2"/></svg>Uhr verbinden</button>';}
  function laufEinstieg(d,s){
    const nachtrag='<button type="button" class="p696sp-gross-knopf" data-spiel="eintragen">'+ikon('plus',3)+'Einheit eintragen</button>';
    const ghost=spielerBlick(d,s),run=P696Tracker.state?.()?.run;
    if(!ghost&&(!d.darf||!d.teilnahme||s.vorschau||d.jugendschutz||run||!(Date.now()>=Date.parse(d.start)&&Date.now()<Date.parse(d.ende))))return nachtrag;
    // Die Spielleitung ohne Teilnahme zeichnet ausschließlich außerhalb der Wertung auf.
    const label=ghost&&run?.free?'Zum Lauf':'Lauf starten';
    return '<div class="rc-schnellstart"><button type="button" data-go="clubstart" '+(ghost?'data-frei ':'')+'class="p696sp-gross-knopf"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4a1 1 0 0 1 1.5-.86l13 8a1 1 0 0 1 0 1.72l-13 8A1 1 0 0 1 6 20z"/></svg>'+label+'</button>'+
      uhrEinstieg()+
      '<button type="button" data-spiel="eintragen">Einheit eintragen</button></div>';
  }
  function laufZurueck(d){
    return d?.darf&&d.teilnahme&&d.id&&P696Tracker.state?.()?.run?.c===d.id
      ?'<button type="button" class="p696sp-gross-knopf" data-go="tab/lauf">Zurück zu deinem Lauf</button>':'';
  }
  // Eigene Einträge, die auf die Spielleitung warten: eine Zeile auf dem Start, sie führt in den eigenen Verlauf (Lukas, 23.12.2026). Kurze Läufe stehen dort nicht (512).
  const meineOffenen=s=>(s.meine||[]).filter(e=>inPruefung(e)&&(e.art!=='lauf'||Number(e.meter)>=(Number(s.werte?.einheit_meter)||3000)));
  function pruefKarte(s){
    const n=meineOffenen(s).length;
    return n?zeilenKnopf('meine',n===1?'1 Eintrag wird geprüft':n+' Einträge werden geprüft','',' data-inpruefung'):'';
  }
  const gemSatz=g=>{const x=gemStufen(g);return 'Zu zweit ein '+x.stufe+'-Pack, ab '+x.ab+' '+x.gross+', ab '+x.lagerAb+' einmal pro Woche das Trainingslager.';};
  // 01 Start
  function folienKarte(img){
    if(!img||img.closest('.ml-folie'))return;
    const frame=document.createElement('span');
    frame.className='ml-folie';img.replaceWith(frame);frame.append(img);
    const kings=img.src.includes('696-dreikoenige');
    if(kings){
      frame.classList.add('ml-royal');
      const shine=document.createElement('span');shine.className='ml-crowns';shine.setAttribute('aria-hidden','true');
      for(let i=0;i<3;i++)shine.append(document.createElement('i'));
      frame.append(shine);
    }
    const reset=()=>{
      frame.classList.remove('ml-moving');
      for(const key of ['licht-x','licht-y','ml-rx','ml-ry'])frame.style.removeProperty('--'+key);
    };
    frame.onpointermove=frame.onpointerdown=e=>{
      if(ruhig())return;
      const b=frame.getBoundingClientRect();
      if(!b.width||!b.height)return;
      const ratio=v=>Math.min(1,Math.max(0,v));
      const x=ratio((e.clientX-b.left)/b.width),y=ratio((e.clientY-b.top)/b.height);
      frame.style.setProperty('--licht-x',100*x+'%');
      frame.style.setProperty('--licht-y',100*y+'%');
      if(kings){
        frame.classList.add('ml-moving');
        frame.style.setProperty('--ml-rx',(0.5-y)*10+'deg');
        frame.style.setProperty('--ml-ry',(x-0.5)*13+'deg');
      }
    };
    frame.onpointerleave=frame.onpointercancel=frame.onpointerup=reset;
  }
  window.sv696Folie=folienKarte;
  const nullBild='https://svbsc.kaderwerk.pro/project696/media/696-null.webp?v=1134';
  function nullGeschenk(d,s,pk){
    return d.id==='00000000-0696-4000-8000-000000000002'&&d.jugendschutz===false&&s.spiel.teilnahme&&!s.vorschau&&
      s.spiel.offen&&!s.spiel.vorbei&&!s.spiel.pause&&s.spiel.heute==='2027-01-01'&&pk.tag===s.spiel.heute&&pk.quelle==='geschenk'&&!pk.geoeffnet;
  }
  function nullKarte(pk){
    return '<button type="button" class="rc-null" data-geschenk data-spiel="oeffnen" data-pack="'+esc(pk.id)+'"><img alt="" src="'+nullBild+'"><span><small>01.01.27 · Mörlini</small><b>Fresh New Start</b><span>Ab 1.869 m bis 8:30/km · ab 5 km bis 11:00/km.</span><strong>Geschenk öffnen →</strong></span></button>';
  }
  function startHtml(d,s){
    const sp=s.spiel;if(!sp?.teilnahme&&!spielerBlick(d,s))return '';
    if(sp.vor_start)return vorStartHtml(d,s);
    if(sp.vorbei&&EX&&s.endstand&&!laufZurueck(d))return EX.endstandHtml(d,s);
    const wz=sp.wochenziel||{},pw=sp.packs_woche||[],max=sp.packs_woche_max||5;
    const fehlE=Math.max(0,(wz.ziel_einheiten||3)-(wz.einheiten||0)),fehlL=Math.max(0,(wz.ziel_laeufe||2)-(wz.laeufe||0)),fehl=Math.max(fehlE,fehlL);
    const wzTxt=wz.erreicht?'Gold-Pack verdient':fehlL===fehl?'noch '+fehl+(fehl===1?' Lauf':' Läufe')+' bis zum Gold-Pack':fehlL?'noch '+fehl+' Einheiten, davon '+fehlL+(fehlL===1?' Lauf':' Läufe'):'noch '+fehl+(fehl===1?' Einheit':' Einheiten')+' bis zum Gold-Pack';
    const zielE=wz.ziel_einheiten||3,balken=Array.from({length:zielE},(_,i)=>'<span class="'+(i<Math.min(wz.einheiten||0,zielE)?'voll':'')+'"></span>').join('');
    const slots=Array.from({length:max},(_,i)=>pw[i]?minipack(pw[i].stufe):minipack('',true)).join('');
    const liegt=zuerst(sp.packs_offen||[]),geschenk=liegt.find(p=>nullGeschenk(d,s,p))||liegt.find(p=>p.quelle==='geschenk'),tages=liegt.filter(p=>p.quelle==='tag'),startpack=liegt.find(p=>p.quelle==='start'),
      sonntag=liegt.filter(p=>p.quelle==='sonntag'),offen=liegt.filter(p=>p!==geschenk&&p!==startpack&&p.quelle!=='sonntag'&&p.quelle!=='tag');
    const haupt=laufZurueck(d)||(sp.vorbei?'<button type="button" class="p696sp-gross-knopf" data-go="tab/tabelle">Vorläufige Tabelle ansehen</button>':fitAbMorgen(sp,d)?'<div class="p696sp-k p696sp-pause" data-fit-morgen><b>Ab morgen bist du wieder dabei.</b><span class="p696sp-leise">Heute pausierst du noch.</span></div>':sp.pause?'<div class="p696sp-k p696sp-pause"><b>Du pausierst.</b><span class="p696sp-leise">Eintragen und Packs öffnen gehen wieder am Tag nach deiner Fitmeldung.</span></div><button type="button" class="p696sp-gross-knopf" data-spiel="krank">Ich bin wieder fit</button>':
      sp.offen?laufEinstieg(d,s):
      '<div class="p696sp-k"><b>Eintragen ist gerade geschlossen.</b><span class="p696sp-leise">Den aktuellen Stand findest du in der Tabelle.</span></div>');
    const uhrSolo=!sp.vorbei&&d.darf&&d.teilnahme&&!s.vorschau&&d.jugendschutz===false&&
      !P696Tracker.state?.()?.run&&!haupt.includes('rc-schnellstart')&&(sp.pause||sp.vor_start||fitAbMorgen(sp,d))
      ?'<div class="rc-schnellstart rc-uhr-solo">'+uhrEinstieg()+'</div>':'';

    const packKarte=(pk,titel,text,extra)=>'<div class="p696sp-k p696sp-zeile p696sp-packkarte'+(lookVon(lookArt(pk))?' '+lookVon(lookArt(pk))[0]:'')+'" '+extra+'>'+minipack(pk.stufe||'bronze',false,lookArt(pk))+'<div><b>'+titel+'</b><span class="p696sp-leise">'+text+'</span>'+ablaufHtml(pk,sp)+'</div>'+
      '<button type="button" class="p696sp-knopf" data-spiel="oeffnen" data-pack="'+esc(pk.id)+'">Öffnen</button></div>';
    // Squad- und Duell-Kachel
