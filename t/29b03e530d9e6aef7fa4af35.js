  if(!data||String(data.player_id)!==String(pid)||data.saison!==s)throw Error('Speicherung nicht bestätigt.');
  SV4.ss.set(pid+'|'+s,data); sv4Bump(); return data;
}
/* Wie steht der Spieler zum Verein? (für Kopfzeile, Listen, Filter) */
function sv4Bez(p){
  const s=sv4S(), t=sv4Team(p,s), nx=sv4SAdd(s,1), rn=sv4SS(p.id,nx), C=typeof crmOf==='function'?crmOf(p):{};
  if(t){ const z=sv4Zuk(p,nx); return {k:'intern',team:t,t:SV4_TEAM[t],z,zt:z&&SV4_ZUK[z]?SV4_ZUK[z][0]:''}; }
  if(rn&&rn.team&&(rn.zukunft==='neu'||rn.zukunft==='bleibt'))return {k:'verpflichtet',t:'Verpflichtet für '+sv4SL(nx),team:rn.team};
  const bk=SV4.bk.filter(x=>x.player_id===p.id&&!['absage','verworfen'].includes(x.status));
  if(C.c||bk.some(x=>x.status==='kontakt'||x.status==='zusage'))return {k:'kontaktiert',t:'Kontaktiert'};
  if(bk.some(x=>x.status==='shortlist'))return {k:'shortlist',t:'Shortlist'};
  if(bk.length||C.f||C.pl||C.s==='att')return {k:'kandidat',t:'Kandidat'};
  if(SV4.eyeBy.has(p.id)||(typeof SC2!=='undefined'&&SC2.follow&&SC2.follow.has&&SC2.follow.has(p.id)))return {k:'beobachtet',t:'Beobachtet'};
  if(C.s==='no')return {k:'nein',t:'Kein Interesse'};
  return {k:'extern',t:p.isJugend?'Jugend extern':'Extern'};
}

/* ---------- Einsätze: wann, wo, für wen ---------- */
function sv4Einsatz(p){
  const out={seasons:[],q:null,qTxt:'',est:false};
  const c=p.cur; const tm=sv4Team0(p);
  if(c&&c.spiele>0){
    const s={y:sv4SL(sv4S()),teamSp:c.spiele,liga:c.sub||c.liga,club:c.club||p.club,tore:c.tore};
    const fbT=tm==='2'?'D2':'A'; if(p.own&&typeof fbStats==='function'&&typeof FB!=='undefined'&&FB.loaded&&FB.m.some(g=>g.team===fbT&&g.bericht&&g.datum>=fbSeasonStart())){ const f=fbStats(p.id,fbSeasonStart(),fbT); if(f){ s.sp=f.sp; s.start=f.start; s.min=f.min; s.tore=f.tore; s.src='Spielberichte FUSSBALL.DE'; } }
    // 0.99.49: FuPa ist am genauesten (Ein- UND Auswechslungen, Minuten, Vorlagen) und geht vor. fussball.de kennt nur die Einwechslungen, darum stimmte dort die Spielzeit nicht.
    const kf=p.own?p.klaC:null; if(kf&&kf.einsaetze!=null){ s.sp=kf.einsaetze; s.start=kf.startelf!=null?kf.startelf:undefined; s.min=kf.minuten!=null?kf.minuten:undefined; if(kf.tore!=null)s.tore=kf.tore; s.vor=kf.vorlagen!=null?kf.vorlagen:undefined; s.src='FuPa'; }
    out.seasons.push(s);
  }
  if(!p.isJugend){
    const s={y:'25/26',teamSp:p.teamSp,liga:p.sub||p.liga,club:p.club,tore:p.tore,belegt:!!p.toreBelegt};
    if(p.einsaetze){ s.sp=p.einsaetze; s.src='FuPa-Kaderdaten'; } if(p.min)s.min=p.min; if(p.assists!=null)s.vor=p.assists;
    if(!s.sp&&p.kaderDoc&&p.kaderStarts!=null){ s.docS=p.kaderStarts; s.doc=p.kaderDoc; s.src='Vereinsheft (dokumentierte Spiele)'; }
    if(!s.src)s.src='Torjägerliste FUSSBALL.DE';
    out.seasons.push(s);
  }
  const qs=[]; out.seasons.forEach(s=>{ if(s.min&&s.teamSp)qs.push([Math.min(1,s.min/(s.teamSp*90)),s.teamSp]); else if(s.sp&&s.teamSp)qs.push([Math.min(1,s.sp/s.teamSp)*0.92,s.teamSp]); else if(s.doc)qs.push([Math.min(1,s.docS/s.doc),s.doc]); });
  if(qs.length){ const w=qs.reduce((a,x)=>a+x[1],0); out.q=qs.reduce((a,x)=>a+x[0]*x[1],0)/Math.max(1,w); }
  else if((p.tore||0)>0||(c&&c.tore>0)){ out.q=0.6; out.est=true; }
  return out;
}
function sv4EinsatzTxt(s){
  if(!s)return '–';
  const a=[]; if(s.sp!=null)a.push(`<b>${s.sp}</b> von ${s.teamSp} Sp.`); else if(s.doc)a.push(`<b>${s.docS}</b> Startelf in ${s.doc} dok. Sp.`); else a.push(`Einsätze unbekannt (Team: ${s.teamSp||'–'} Sp.)`);
  if(s.start!=null&&s.sp)a.push(`${s.start}× Startelf`); if(s.min)a.push(`${s.min.toLocaleString('de-DE')} Min.`); if(s.vor!=null)a.push(`${s.vor} Vorl.`);
  return a.join(' · ');
}

/* ---------- MScore 2.0 ---------- */
Object.assign(DEF_WEIGHTS,{prod:24,level:18,share:10,ctx:6,pot:12,trend:10,presse:6,scout:14}); W={...DEF_WEIGHTS};
Object.assign(WLBL,{prod:'Produktion / Defensivwert (ligagewichtet)',level:'Einsatz & Liga (Stammkraft)',share:'Teamrolle (Tor-Anteil bzw. Startelf)',ctx:'Teamstärke (Tabelle)',pot:'Potenzial (Alter)',trend:'Formtrend',presse:'Presse',scout:'Eye-Test (Trainer & Scouts)'});
const SV4_CL={prod:'Produktion',level:'Einsatz & Liga',share:'Teamrolle',ctx:'Teamstärke',pot:'Potenzial',trend:'Form',presse:'Presse',scout:'Eye-Test'};
{ const _sc4=scores; scores=function(p){
  if(!p)return _sc4(p);
  const ck=p.id+'|'+SV4.gen; const hit=SV4.cache.get(ck); if(hit)return hit;
  let r; try{ r=p.isJugend?sv4ScoreJ(_sc4(p),p):sv4Score(p,_sc4); }catch(e){ console.warn('MScore',p&&p.id,e); r=_sc4(p); }
  SV4.cache.set(ck,r); return r;
}; }
function sv4ScoreJ(o,p){ o.comps=[{k:'prod',t:'Produktion',v:o.prod,w:W.prod,art:'auto',basis:`${p.tore||0} Tore in ${p.teamSp||'–'} Team-Spielen (${sv4Esc(p.kurz||p.staffel||'Jugend')})`}]; o.eye=null; return o; }
function sv4Score(p,base){
  const c=p.cur&&p.cur.spiele>0?p.cur:null, useCur=!!(c&&c.spiele>=3);
  const E=sv4Einsatz(p), q=E.q;
  const ligaNow=useCur?(c.sub||c.liga):p.liga, lw=LIGA_W[ligaBase(ligaNow)]||LIGA_W[ligaBase(p.liga)]||1, w25=LIGA_W[ligaBase(p.liga)]||1;
  const sp25=p.einsaetze||((p.toreBelegt&&p.kaderDoc&&p.kaderStarts)?Math.max(6,p.kaderStarts):p.teamSp)||0;
  const t25=p.tore||0, t26=c?(c.tore||0):0, sp26=c?c.spiele:0;
  const sp26p=(E.seasons[0]&&E.seasons[0].sp!=null&&c)?E.seasons[0].sp:sp26;
  const spAll=Math.max(1,sp25+sp26p);
  const gw=(t25*w25+t26*lw)/spAll, gpg=(t25+t26)/spAll;
  let prod=clamp(gw*100,0,100);
  const tTall=(p.tT||0)+(c?(c.tT||0):0);
  let share=tTall>0?clamp(((t25+t26)/tTall)/0.40*100,0,100):50;
  const rank=useCur?c.rank:p.rank, tc=useCur?c.teamCount:p.teamCount;
  let ctx=50; if(rank!=null&&tc>1){ ctx=clamp(30+((rank-1)/(tc-1))*70,0,100); }
  let pot=50; if(p.alter!=null){ const a=p.alter; pot=a<=20?100:a<=23?88:a<=26?70:a<=29?50:a<=32?32:18; }
  let trend=50,tratio=null;
  if(useCur&&sp25>0){ const r26=(t26/Math.max(1,sp26p))*lw, r25=(t25/sp25)*w25; if(r25>0.02||r26>0.02){ tratio=r26/Math.max(0.05,r25); trend=clamp(50+(tratio-1)*40,0,100); } }
  else if(p.prev){ const wp=LIGA_W[ligaBase(p.prev.liga)]||1, rp=(p.prev.tore/Math.max(1,p.prev.spiele))*wp; tratio=((t25/Math.max(1,sp25))*w25)/Math.max(0.05,rp); trend=clamp(50+(tratio-1)*40,0,100); if(w25<wp)trend=Math.min(trend,85); }
  if(p.toreBelegt)trend=Math.max(trend,40);
  const presse=p.pressIdx!=null?p.pressIdx:50;
  // Einsatz & Liga: wer in einer höheren Liga regelmäßig spielt, ist schon deshalb gut
  const lvlBase=SV4_LVL[ligaBase(ligaNow)]||SV4_LVL[ligaBase(p.liga)]||50;
  const stamm=q==null?0.5:q; const level=clamp(lvlBase*(0.35+0.65*stamm),0,100);
  // Defensive: Team-Gegentore, aber nur so viel, wie der Spieler auch mitgespielt hat – und ligagewichtet
  let defMode=false,gaTxt=null,defRaw=null;
  if(p.pos==='TW'||p.pos==='IV'||p.pos==='AV'){
    defMode=true; ctx=50;
    const cl=typeof clubFor==='function'?clubFor(p.club):null, s26=cl&&cl.s2526, s27=cl&&cl['s'+sv4S()];
    const lg25=DATA.ligaGA&&DATA.ligaGA['2526']&&s26?DATA.ligaGA['2526'][s26.liga]:null, lg27=DATA.ligaGA&&DATA.ligaGA[sv4S()]&&s27?DATA.ligaGA[sv4S()][s27.liga]:null;
    let ga=0,sp=0,ex=0; if(s26&&s26.spiele&&lg25){ ga+=s26.gegentore; sp+=s26.spiele; ex+=lg25*s26.spiele; } if(s27&&s27.spiele&&lg27){ ga+=s27.gegentore; sp+=s27.spiele; ex+=lg27*s27.spiele; }
    let dv=50; if(sp>0&&ex>0){ const ratio=ga/ex; dv=clamp((1.45-ratio)/0.9*100,0,100); defRaw=dv; gaTxt=`${sv4Num(ga/sp,2)} Gegentore/Spiel (Team) vs. Liga-Schnitt ${sv4Num(ex/sp,2)}`; }
    const inv=clamp(q==null?0.5:q,0.15,1); dv=50+(dv-50)*inv;                      // nur so viel, wie er selbst gespielt hat
    dv=dv*(0.5+0.5*Math.min(1.3,lw)/1.25);                                        // ligagewichtet
    if(p.pos==='AV'&&p.assists)dv+=Math.min(10,p.assists*3);
    if(t25+t26>0)dv+=Math.min(15,(t25+t26)*5);
    prod=Math.max(prod,clamp(dv,0,100)); if(!(t25+t26>0))share=clamp((q==null?0.5:q)*100,0,100);
  }
  const ev=sv4EyeVal(p.id,p.pos); const eye=ev?ev.v:null;
  const Wt=Object.assign({},W); if(eye==null)Wt.scout=0; if(Wt.level==null)Wt.level=0;
  const parts={prod,level,share,ctx,pot,trend,presse,scout:eye==null?0:eye};
  const sum=Object.keys(parts).reduce((a,k)=>a+(Wt[k]||0),0)||1;
  let total=Object.keys(parts).reduce((a,k)=>a+parts[k]*(Wt[k]||0),0)/sum;
  let sdsB=0; if(p.sds>0){ sdsB=Math.min(6,p.sds*2); total=Math.min(100,total+sdsB); }
  const _mo=mvpOf(p); let mvpAdj=0,mvpVal=_mo?_mo.v:null,mvpD=_mo?_mo.d:null,mvpBase=total;
  if(mvpVal!=null&&p.adjTo==null){ const b=total; total=Math.min(100,total*mvpFactor(mvpVal)); mvpAdj=Math.round((total-b)*10)/10; }
  let adjD=0,adjBase=null; if(p.adjTo!=null){ adjBase=Math.round(total*10)/10; adjD=Math.round((p.adjTo-total)*10)/10; total=p.adjTo; }
  const proj=Math.round(gw*30);
  const s0=E.seasons[0], lig=l=>LIGA_NAME[ligaBase(l)]||l||'–';
  const comps=[
    {k:'prod',t:defMode?'Defensivwert':'Produktion',v:Math.round(prod),w:Wt.prod,art:'auto',basis:defMode?`${gaTxt?sv4Esc(gaTxt)+' · ':''}gewichtet mit seiner Einsatzquote (${q==null?'unbekannt':Math.round(q*100)+' %'}) und der Liga (× ${lw.toFixed(2)})${t25+t26>0?` · +${Math.min(15,(t25+t26)*5)} für ${t25+t26} Tore`:''}`:`${t25+t26} Tore in ${spAll} Spielen = ${sv4Num(gpg,2)}/Sp. · ligagewichtet ${sv4Num(gw,2)} (1,0 = 100)`},
    {k:'level',t:'Einsatz & Liga',v:Math.round(level),w:Wt.level,art:'auto',basis:`Liga ${sv4Esc(lig(ligaNow))} (Grundwert ${lvlBase}) × Einsatzquote ${q==null?'unbekannt → 50 %':Math.round(q*100)+' %'+(E.est?' (geschätzt)':'')}. Stammspieler einer höheren Liga zählen mehr.`},
    {k:'share',t:'Teamrolle',v:Math.round(share),w:Wt.share,art:'auto',basis:defMode&&!(t25+t26>0)?'Einsatzquote (Stammspieler = hoch)':(tTall>0?`${t25+t26} von ${tTall} Teamtoren (${Math.round((t25+t26)/tTall*100)} %) · 40 % = volle Punktzahl`:'keine Teamtore bekannt → neutral 50')},
    {k:'ctx',t:'Teamstärke',v:Math.round(ctx),w:Wt.ctx,art:'auto',basis:defMode?'bei Abwehrspielern neutral (steckt in den Gegentoren)':(rank!=null?`Tabellenplatz ${rank} von ${tc}`:'keine Tabelle')},
    {k:'pot',t:'Potenzial',v:Math.round(pot),w:Wt.pot,art:'auto',basis:p.alter!=null?`Alter ${p.alter}${p.geb?'':' (geschätzt)'}`:'Alter unbekannt → neutral'},
    {k:'trend',t:'Form',v:Math.round(trend),w:Wt.trend,art:'auto',basis:tratio!=null?`Quote aktuell vs. Vorsaison: ${tratio>=1?'+':''}${Math.round((tratio-1)*100)} %`:'noch kein Vergleich möglich → neutral'},
    {k:'presse',t:'Presse',v:Math.round(presse),w:Wt.presse,art:'auto',basis:p.pressIdx!=null?`Presse-Index aus ${(p.pressNews||[]).length} Nennungen`:'keine Presse → neutral 50'},
    {k:'scout',t:'Eye-Test',v:eye==null?null:Math.round(eye),w:Wt.scout,art:'manuell',basis:ev?`Ø aus ${ev.E.n} Bewertung${ev.E.n>1?'en':''} (${ev.E.list.map(e=>sv4Esc(e.rater_name||'?')).join(', ')})${ev.E.alt?' · aus Saison '+sv4SL(ev.E.alt):''}, positionsgewichtet für ${sv4Esc(p.pos||'–')}`:'noch kein Eye-Test: zählt dann nicht mit (Gewicht wird verteilt)'}];
  return {prod:Math.round(prod),share:Math.round(share),ctx:Math.round(ctx),pot:Math.round(pot),trend:Math.round(trend),presse:Math.round(presse),scout:eye==null?50:Math.round(eye),level:Math.round(level),
    total:Math.round(total*10)/10,mvp:mvpVal,mvpAdj,mvpD,mvpBase:Math.round(mvpBase*10)/10,gpg,proj,tratio,defMode,gaTxt,defRaw,sdsB,adjD,adjBase,
    shareRaw:tTall>0?(t25+t26)/tTall:null,cur:c,q,E,eye,eyeE:ev?ev.E:null,comps,sum};
}
function sv4ScoreInfo(p){
  const s=scores(p); if(!s.comps)return '';
  return sv4I('MScore '+sv4Num(s.total,1),{art:'auto',quelle:'Eigenes Modell (Daten + Eye-Test)',stand:(p.cur&&p.cur.stand)?sv4D(p.cur.stand):DATA.generated,
    txt:'Gewichteter Schnitt aus diesen Bausteinen. Die Gewichte stehen unter Wissen → Modell und werden mit mehr Daten besser.',
    rows:s.comps.filter(c=>c.w>0).map(c=>[`${c.t} · ${Math.round(c.w/s.sum*100)} %`,c.v==null?'–':c.v]).concat(s.sdsB?[['Elf der Woche (Bonus)','+'+s.sdsB]]:[]).concat(s.mvpAdj?[['FuPa-MVP',(s.mvpAdj>0?'+':'')+s.mvpAdj]]:[]).concat(s.adjD?[['Insider-Rating (manuell)',(s.adjD>0?'+':'')+s.adjD]]:[])});
}

/* ---------- Saison-Archiv ---------- */
function sv4StatIdx(){
  if(SV4._statIdx)return SV4._statIdx;
  const N=s=>(typeof TRC!=='undefined'?TRC.N(s||''):String(s||'').toLowerCase()).replace(/[^a-z]/g,'');
  const byN=new Map(); SV4.stat.forEach(r=>{ const k=N(r.name); if(!byN.has(k))byN.set(k,[]); byN.get(k).push(r); });
  const m=new Map(); players.filter(p=>p.own||p.exSvbc).forEach(p=>{ const L=byN.get(N(p.name)); if(L)m.set(p.id,L); });
  SV4._statIdx={byP:m,byN,N}; return SV4._statIdx;
}
function sv4Archiv(p){ if(!SV4.stat.length)return []; const I=sv4StatIdx(); return (I.byP.get(p.id)||I.byN.get(I.N(p.name))||[]).slice(); }

/* ---------- Wohnort → Entfernung ---------- */
function sv4Km(lat,lon){ if(lat==null||lon==null)return null; const R=6371,dLa=(lat-SV4_PLATZ.lat)*Math.PI/180,dLo=(lon-SV4_PLATZ.lon)*Math.PI/180;
  const a=Math.sin(dLa/2)**2+Math.cos(SV4_PLATZ.lat*Math.PI/180)*Math.cos(lat*Math.PI/180)*Math.sin(dLo/2)**2; return Math.round(2*R*Math.asin(Math.sqrt(a))*1.25); }
async function sv4Geo(ort){
  const k=String(ort||'').trim().toLowerCase(); if(!k)return null; if(SV4.geo.has(k))return SV4.geo.get(k);
  try{ const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q='+encodeURIComponent(ort),{headers:{'Accept-Language':'de'}});
    const j=await r.json(); const x=j&&j[0]?{lat:+j[0].lat,lon:+j[0].lon,name:String(j[0].display_name||'').split(',')[0]}:null; SV4.geo.set(k,x); return x; }catch(e){ return null; }
}

/* ---------- Navigation nach Arbeitsbereichen ---------- */
const SV4_HUB={
  kader:{t:'Kader',tabs:[['kader','Kaderplan'],['elf','Aufstellung'],['gespr','Gespräche'],['sxi','Schattenelf'],['kaderplan','Rollen & Skills']]},
  scouting:{t:'Scouting',tabs:[['scout','Spielermarkt'],['bedarf','Bedarf & Aufträge'],['kandidaten','Kandidaten'],['radar','Radar'],['jugend','A-Jugend'],['cmp','Vergleich']]},
  mannschaft:{t:'Mannschaft',tabs:[['training:home','Übersicht'],['training:sessions','Einheiten'],['training:games','Spiele'],['training:players','Spieler'],['training:injuries','Verletzungen'],['kabine:abst','Abstimmungen'],['kabine:kontakte','Kontakte'],['kabine:link','Automatik']]},
  spieltag:{t:'Spieltag',tabs:[['gegner','Gegnercheck'],['totw','Elf der Woche']]},
  wissen:{t:'Wissen',tabs:[['play','Playbook'],['model','Modell']]}
};
const SV4_OF={kader:'kader',elf:'kader',gespr:'kader',sxi:'kader',kaderplan:'kader',scout:'scouting',db:'scouting',bedarf:'scouting',kandidaten:'scouting',radar:'scouting',gems:'scouting',jugend:'scouting',cmp:'scouting',
  training:'mannschaft',kabine:'mannschaft',gegner:'spieltag',totw:'spieltag',play:'wissen',model:'wissen'};
const SV4_SIDEKEY={kader:'kader',scouting:'scout',mannschaft:'training',spieltag:'gegner',wissen:'play'};
Object.assign(SV_PAGES,{
  kader:['Kader','Aktueller Kader, Zukunft je Spieler, Aufstellung und was fehlt'],gespr:['Spielergespräche','Wer bleibt? Letztes Gespräch, offene Themen, Entscheidung'],
  elf:['Aufstellung','Startelf der laufenden Saison planen'],sxi:['Schattenelf','Backups und Wunschspieler je Position'],kaderplan:['Rollen & Skills','Rollen, Special Skills und Fuß. Was haben wir, was fehlt'],
  scout:['Scouting','Spielermarkt: alle Spieler der Region. Filtern, sortieren, merken'],db:['Scouting','Spielermarkt als Tabelle'],bedarf:['Bedarf & Aufträge','Vom konkreten Bedarf zum passenden Spieler'],
  kandidaten:['Kandidaten','Externe Kandidaten: Kontakt, Wechselchance, Zuständigkeit'],radar:['Radar','Torserien, heiße Läufe, Rohdiamanten. Was in keiner Liste auffällt'],gems:['Radar','Rohdiamanten: unterschätzte Spieler'],
  jugend:['A-Jugend extern','Talente der Region (U19)'],cmp:['Vergleich','Spieler einer Position oder eines Auftrags nebeneinander'],
  training:['Mannschaft','Training, Spiele, Verletzungen, Abstimmungen und Kontakte'],kabine:['Mannschaft','Abstimmungen, Kontakte und Automatik'],kasse:['Mannschaftskasse','Strafen, Beiträge, Kassenstand'],
  gegner:['Spieltag','Gegnercheck: der nächste Gegner in Zahlen'],totw:['Spieltag','Elf der Woche: wer ist gerade in Form?'],ejugend:['Eigene Jugend','A- und B-Jugend: Statistik, Entwicklung, Einschätzungen der Trainer'],
  play:['Wissen','Playbook: wie datenbasierte Klubs Kader bauen'],model:['Wissen','Modell: so rechnet die App'],verein:['Verein','Rankings, Helfer & Veranstaltungen, Allzeit-Statistik und Legenden']});
Object.assign(SV_TBL,{kader:['pitch','Kader'],training:['activity','Mannschaft'],gegner:['target','Spieltag'],kasse:['wallet','Kasse'],ejugend:['sprout','Jugend'],play:['book','Wissen'],scout:['search','Scouting']});
Object.assign(SV_TABBAR,{trainer:['home','training','gegner','kader'],planer:['home','kader','scout','training'],vorstand:['home','kader','scout','verein'],admin:['home','kader','scout','training'],viewer:['home','scout','verein']});
Object.assign(SV_SIDE,{
  trainer:['Übersicht','Mannschaft','Kader','Scouting','Nachwuchs','Verein','Wissen','Verwaltung'],
  planer:['Übersicht','Kader','Scouting','Mannschaft','Nachwuchs','Verein','Wissen','Verwaltung'],
  vorstand:['Übersicht','Kader','Scouting','Mannschaft','Nachwuchs','Verein','Wissen','Verwaltung'],
  admin:['Übersicht','Kader','Scouting','Mannschaft','Nachwuchs','Verein','Wissen','Verwaltung'],
  viewer:['Übersicht','Scouting','Verein','Nachwuchs','Mannschaft','Kader','Wissen','Verwaltung']});
for(const k in SV_TAB_ORDER)delete SV_TAB_ORDER[k];
{ const _ta4=svTabAllowed; svTabAllowed=function(t){
  if(['kader','gespr','bedarf','sxi','kaderplan','elf'].includes(t))return sv4Can()||(t==='elf'&&!svGast());
  if(['training','kabine','kasse'].includes(t))return typeof canTraining==='function'&&canTraining()||(t==='kasse'&&!svGast());
  if(t==='ejugend')return sv4Jugend();
  return _ta4(t); }; }
function sv4Jugend(){ const r=svRole(); return ['admin','vorstand','planer','trainer'].includes(r)||(typeof svAufgaben==='function'&&svAufgaben().includes('jugend')); }
function sv4Sub(tab){ if(tab==='training')return 'training:'+((typeof TR!=='undefined'&&TR.view)||'home'); if(tab==='kabine')return 'kabine:'+((typeof KB!=='undefined'&&KB.view)||'abst'); if(tab==='db')return 'scout'; if(tab==='gems')return 'radar'; return tab; }
function sv4HubBar(tab){
  const bar=document.getElementById('hubbar'); if(!bar)return;
  const kasse=tab==='kabine'&&typeof KB!=='undefined'&&KB.view==='kasse';
  const hk=kasse?null:SV4_OF[tab], H=hk&&SV4_HUB[hk];
  document.body.classList.toggle('hub-on',!!H); document.body.classList.toggle('kasse-on',!!kasse);
  if(!H){ bar.innerHTML=''; bar.hidden=true; return; }
  const cur=sv4Sub(tab);
  const tabs=H.tabs.filter(([k])=>{ const t=k.split(':')[0]; if(!svTabAllowed(t))return false; if(k==='kabine:kontakte'||k==='kabine:link'||k==='kabine:abst')return canTraining(); return true; });
  bar.hidden=false;
  bar.innerHTML=`<div class="hub-in" role="tablist" aria-label="${sv4Esc(H.t)}">${tabs.map(([k,l])=>`<button type="button" role="tab" class="${k===cur?'on':''}" aria-selected="${k===cur}" data-hub="${k}">${sv4Esc(l)}${k==='kandidaten'?'<span class="cnt" data-cnt="kandidaten" style="display:none"></span>':''}${k==='radar'?'<span class="cnt" data-cnt="radar" style="display:none"></span>':''}</button>`).join('')}</div>`;
  bar.querySelectorAll('[data-hub]').forEach(b=>b.onclick=()=>sv4Go(b.dataset.hub));
  const on=bar.querySelector('.on'); if(on&&on.scrollIntoView)try{ on.scrollIntoView({inline:'center',block:'nearest'}); }catch(e){}
  try{ svBadges(); }catch(e){} try{ if(typeof vrBadge==='function')vrBadge(); }catch(e){}
}
function sv4Go(k){
  const [t,v]=k.split(':');
  if(t==='training'&&v&&typeof TR!=='undefined')TR.view=v;
  if(t==='kabine'&&v&&typeof KB!=='undefined')KB.view=v;
  goTab(t);
}
{ const _gt40=goTab; goTab=function(tab){
  if(tab==='kasse'){ if(typeof KB!=='undefined')KB.view='kasse'; tab='kabine'; }
  else if(tab==='mannschaft')tab='training'; else if(tab==='spieltag')tab='gegner'; else if(tab==='scouting')tab='scout'; else if(tab==='wissen')tab='play';
  const r=_gt40(tab);
  try{
    const cur=svCurTab(), kasse=cur==='kabine'&&typeof KB!=='undefined'&&KB.view==='kasse';
    const hk=SV4_OF[cur], side=kasse?'kasse':(hk?SV4_SIDEKEY[hk]:cur);
    document.querySelectorAll('.snav button[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===side));
    document.querySelectorAll('.tabbar .ti').forEach(x=>x.classList.toggle('active',x.dataset.tab===side));
    document.querySelectorAll('.sgrid [data-sheet]').forEach(b=>b.classList.toggle('active',b.dataset.sheet===side));
    const mb=document.getElementById('tMore'); if(mb)mb.classList.toggle('on',!document.querySelector('.tabbar .ti.active'));
    const m=SV_PAGES[kasse?'kasse':cur]||['','']; const h=document.getElementById('pgTitle'), s=document.getElementById('pgSub');
    if(h)h.textContent=kasse?'Kasse':m[0]; if(s)s.textContent=m[1]; document.title=m[0]+' · '+SV4.name;
    sv4HubBar(cur);
    if(['kader','gespr','bedarf','kandidaten'].includes(cur)&&sv4Can())sv4Load(!SV4.loaded?false:Date.now()-(SV4._lt||0)>60000).then(()=>{ SV4._lt=Date.now(); });
  }catch(e){ console.warn('Navigation 4.0',e); }
  return r;
}; }
/* Kasse direkt öffnen, ohne dass die Kabine auf „Abstimmungen“ springt */
{ const _kr4=typeof kbRender==='function'?kbRender:null; if(_kr4)kbRender=function(){ const r=_kr4.apply(this,arguments); try{ sv4HubBar('kabine'); }catch(e){} return r; }; }
{ const _tr4=typeof trRender==='function'?trRender:null; if(_tr4)trRender=function(){ const r=_tr4.apply(this,arguments); try{ if(svCurTab()==='training')sv4HubBar('training'); }catch(e){} return r; }; }
/* Seitenleiste & Mehr-Menü: nur, was die Rolle auch öffnen darf; leere Gruppen ausblenden */
function sv4NavVis(){
  try{
    document.querySelectorAll('.snav button[data-tab],.sgrid [data-sheet]').forEach(b=>{ const t=b.dataset.tab||b.dataset.sheet; if(t==='admin')return; b.style.display=svTabAllowed(t==='kasse'?'kasse':t)?'':'none'; });
    document.querySelectorAll('.snav .sgrp').forEach(h=>{ let n=h.nextElementSibling, any=false; while(n&&!n.classList.contains('sgrp')){ if(n.style.display!=='none')any=true; n=n.nextElementSibling; } h.style.display=any?'':'none'; });
    document.querySelectorAll('#moreSheet h4').forEach(h=>{ const g=h.nextElementSibling; const any=g&&[...g.children].some(b=>b.style.display!=='none'); h.style.display=any?'':'none'; if(g)g.style.display=any?'':'none'; });
  }catch(e){ console.warn('Navigation',e); }
}
if(typeof svPrefsLoad==='function'){ const _pl4=svPrefsLoad; svPrefsLoad=async function(){ const r=await _pl4.apply(this,arguments); try{ sv4NavVis(); }catch(e){} return r; }; }

/* =====================================================================
   SV/BSC Sportzentrale 4.0 · Spielerprofil neu (Lukas' Punkte 2–5)
   - Oben nur, was ein Kaderplaner sofort braucht: Beziehung zum Verein, Karte mit Eye-Test, MScore, Einsätze (wann/wo/für wen), Zukunft
   - Alles andere eingeklappt; jeder Wert mit Info-i (Quelle, automatisch/manuell, Stand, Grundlage)
   - Eye-Test: 6 Kategorien, jeder bewertet selbst, Karte zeigt den Schnitt
   - Ein Bearbeiten-Weg statt drei; nach dem Speichern bleibt das Profil offen
   ===================================================================== */
const PF4={open:new Set(),eyeOpen:false,lastId:null};
const PF4_SEC={own:['kader','train','stat','score','bogen','kontakt','presse','edit'],ext:['kand','stat','score','wechsel','bogen','presse','kontakt','edit']};

/* ---------- Karte: Eye-Test statt Datenwerten, sobald bewertet ---------- */
{ const _sr4=scRate; scRate=function(p){ const R=_sr4(p); try{ if(!p.isJugend){ const E=sv4Eye(p.id); if(E){ R.st=SV4_EYE.map(([k,,ab])=>[ab,E.avg[k]==null?null:Math.min(99,Math.round(E.avg[k]*10))]); R.eye=E; } } }catch(e){} return R; }; }

{ const _om40=openModal; openModal=function(id){
  const M=document.getElementById('modal'); const same=!!(M&&M.dataset.pf4===id&&M.querySelector('.pf4')); const sc=same?M.scrollTop:0;
  if(!same&&PF4.lastId!==id){ PF4.open=new Set(); PF4.eyeOpen=false; }
  const r=_om40.apply(this,arguments);
  try{ pf4Build(id); if(same)M.scrollTop=sc; else M.scrollTop=0; }catch(e){ console.warn('Profil 4.0',e); }
  return r; }; }
function pf4Refresh(id){ try{ openModal(id); }catch(e){ console.warn(e); } }

function pf4Chip(t,cls,title){ return `<span class="c4 ${cls||''}"${title?` title="${sv4Esc(title)}"`:''}>${t}</span>`; }
function pf4Build(id){
  const M=document.getElementById('modal'), p=sv4P(id); if(!M||!p||M.querySelector('.pf4'))return;
  M.dataset.pf4=id; PF4.lastId=id;
  const s=scores(p), own=!!sv4Team(p), team=sv4Can(), B=sv4Bez(p), nx=sv4SAdd(sv4S(),1);
  const $q=sel=>M.querySelector(sel), take=sel=>{ const el=M.querySelector(sel); return el||null; };
  const oldHead=take('.mhead'), fut=take('.fut-hero'), sbside=take('.sbwrap .sbside'), sbwrap=take('.sbwrap');
  const trprof=take('.card.trprof'), vrprof=take('.card.vrprof'), sc2=take('.sc2prof'), crm=take('#crmbar'), lat=take('#latopts'), crmnote=take('.crmnote');
  const mgrid=take('.mgrid'), proj=take('.proj'), d2=take('.d2col'), edit=take('.editsec'), kx=take('#kxBox'), svposBox=take('.svpos-box');
  const seas=[...M.querySelectorAll('.d2col .seas')], find=re=>seas.find(x=>re.test((x.querySelector('h4')||{}).textContent||''));
  const sEin=find(/Einordnung/), sWV=find(/Digital-Scout/);
  const press=[...M.querySelectorAll('.pressbox')];
  const hints=[];
  if(p.risiko)hints.push(['⚠️',sv4Esc(p.risiko),'warn']);
  if(p.info)hints.push(['💡',sv4Esc(p.info)]);
  if(p.adjTo!=null)hints.push(['🎯',`Insider-Rating ${p.adjTo}${s.adjBase!=null?` (Modell: ${sv4Num(s.adjBase,1)})`:''}${p.adjWhy?' · '+sv4Esc(String(p.adjWhy).replace(/^Insider-Rating[^:]*:\s*/,'').replace(/\s*Rating manuell.*$/,'')):''}`]);
  try{ gemsOf(p).forEach(g=>hints.push(['💎',`<b>${sv4Esc(g.k)}</b>: ${sv4Esc(g.t)}`])); }catch(e){}

  // ---- Kopf ----
  const ava=oldHead&&oldHead.querySelector('#mAva');
  const E=s.E||sv4Einsatz(p), s0=E.seasons[0];
  const alter=p.alter!=null?`${p.alter}${p.geb?'':' <i>(geschätzt)</i>'}`:'Alter unbekannt';
  const pos2=(p.pos2||[]).filter(x=>x!==p.pos);
  const kxk=typeof kxOf==='function'?kxOf(p.id):null, ortKm=kxk&&kxk.lat!=null?sv4Km(kxk.lat,kxk.lon):null;
  const bezCls={intern:'ok',verpflichtet:'ok',kontaktiert:'info',shortlist:'info',kandidat:'info',beobachtet:'mut',nein:'bad',extern:'mut'}[B.k]||'mut';
  const jetzt=typeof svLigaJetzt==='function'?svLigaJetzt(p):null, club=(jetzt&&jetzt.club)||p.club, liga=p.isJugend?(p.kurz||p.staffel||'Jugend'):svLigaText(p);
  const root=document.createElement('div'); root.className='pf4';
  root.innerHTML=`<section class="pf4-head">
      <div class="pf4-ava"></div>
      <div class="pf4-hm"><h2>${sv4Esc(p.name)}</h2>
        <div class="pf4-l1">${pf4Chip(sv4Esc(B.t)+(B.k==='intern'&&B.zt&&B.z!=='bleibt'?` · ${sv4SL(nx)}: ${sv4Esc(B.zt)}`:''),bezCls)}<span>${sv4Esc(club)} · ${sv4Esc(liga)}</span></div>
        <div class="pf4-l2">
          <span class="pf4-pos"><b>${sv4Esc(p.pos||'–')}</b>${pos2.length?`<i>auch ${sv4Esc(pos2.join(', '))}</i>`:''}</span>
          <span>${alter}</span>${p.fuss?`<span>${sv4Esc(p.fuss)}</span>`:''}
          <span title="Entfernung">${ortKm!=null?`📍 ${sv4Esc(kxk.ort)} · ≈ ${ortKm} km`:p.km!=null&&!own?`📍 Verein ≈ ${p.km} km`:kxk&&kxk.ort?`📍 ${sv4Esc(kxk.ort)}`:''}</span></div>
        <div class="pf4-act">${team?`<button class="btn sm" data-pf4="edit">${SVI('sliders')} Bearbeiten</button><button class="btn sm ghost" data-pf4="eye">${SVI('eye')} Eye-Test</button>`:''}
          ${team&&own?`<button class="btn sm ghost" data-pf4="gespr">${SVI('chat')} Gespräch</button>`:''}
          ${kxk&&kxk.tel&&typeof kxWa==='function'?`<a class="btn sm ghost" href="${sv4Esc(kxWa(kxk.tel,'Hi '+svFirst(p.name)+', '))}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div>
        <div class="pf4-sc2"></div>
      </div></section>
    <section class="pf4-top"><div class="pf4-card"></div><div class="pf4-glance"></div></section>
    ${hints.length?`<section class="pf4-hints${hints.length>1?' more':''}">${hints.map(([i,t,c],k)=>`<div class="h${c?' '+c:''}${k>0?' x':''}"><span>${i}</span><p>${t}</p></div>`).join('')}${hints.length>1?`<button type="button" class="pf4-hmore">+ ${hints.length-1} weitere Hinweis${hints.length>2?'e':''}</button>`:''}</section>`:''}
    <div class="pf4-secs"></div>`;
  if(ava)root.querySelector('.pf4-ava').appendChild(ava);
  if(sc2)root.querySelector('.pf4-sc2').appendChild(sc2);
  const svpos=oldHead&&oldHead.querySelector('.svpos'); if(svpos){ const mine=root.querySelector('.pf4-pos'); if(mine)mine.replaceWith(svpos); }
  if(oldHead){ oldHead.style.display='none'; root.querySelector('.pf4-head').after(oldHead); }
  if(svposBox)root.querySelector('.pf4-head').after(svposBox);

  // ---- Karte + Eye-Test ----
  const cardBox=root.querySelector('.pf4-card');
  if(fut){ cardBox.appendChild(fut); fut.classList.remove('in-sb'); }
  const EY=sv4Eye(p.id);
  const eyeLine=document.createElement('div'); eyeLine.className='pf4-eyel';
  eyeLine.innerHTML=EY?`<b>Eye-Test</b> Ø aus ${EY.n} Bewertung${EY.n>1?'en':''}${EY.alt?` (${sv4SL(EY.alt)})`:''} ${sv4I('Eye-Test',{art:'manuell',quelle:'Bewertungen von Trainern, Kaderplanern und Scouts',stand:sv4D(EY.last),
      txt:'Die Karte zeigt den Schnitt aller Bewertungen dieser Saison. Jede Person bewertet selbst und kann nur ihre eigene Bewertung ändern.',
      rows:EY.list.map(e=>[sv4Esc(e.rater_name||'?')+' · '+sv4D(e.updated_at),SV4_EYE.map(([k,,ab])=>e[k]!=null?ab+' '+sv4Num(e[k],e[k]%1?1:0):'').filter(Boolean).join(' · ')])})}`
    :`<span>Werte auf der Karte aus den Daten · ${team?'noch kein Eye-Test':'kein Eye-Test'}</span>`;
  cardBox.appendChild(eyeLine);
  const eyeBox=document.createElement('div'); eyeBox.className='pf4-eye'; eyeBox.hidden=!PF4.eyeOpen; cardBox.appendChild(eyeBox);
  if(PF4.eyeOpen)pf4EyeForm(eyeBox,p);

  // ---- Auf einen Blick ----
  const G=root.querySelector('.pf4-glance'); const tiles=[];
  tiles.push(`<div class="g4 big"><span>MScore ${sv4ScoreInfo(p)}</span><b style="color:${tierColor(s.total)}">${sv4Num(s.total,1)}</b><small>${s.eye!=null?'mit Eye-Test':'ohne Eye-Test'}${s.adjD?' · Insider-Rating':''}</small></div>`);
  E.seasons.slice(0,2).forEach((x,i)=>{
    const lig=LIGA_NAME[ligaBase(x.liga)]||x.liga||'';
    tiles.push(`<div class="g4"><span>Einsätze ${sv4Esc(x.y)} ${sv4I('Einsätze '+x.y,{art:'auto',quelle:x.src||'Tabelle FUSSBALL.DE',stand:i===0&&p.cur&&p.cur.stand?sv4D(p.cur.stand):DATA.generated,
        rows:[['Verein',sv4Esc(x.club||'–')],['Liga',sv4Esc(lig)],['Team-Spiele',x.teamSp||'–'],['Einsätze',x.sp!=null?x.sp:(x.doc?`${x.docS} Startelf in ${x.doc} dok. Spielen`:'unbekannt')],['Minuten',x.min?x.min.toLocaleString('de-DE'):'–'],['Tore',x.tore!=null?(x.belegt?'min. ':'')+x.tore:'–']],
        txt:x.sp==null&&!x.doc?'Für diesen Spieler sind keine Einsätze bekannt, nur die Spiele seiner Mannschaft.':''})}</span>
      <b>${x.sp!=null?x.sp:x.doc?x.docS:'?'}<i>/${x.teamSp||'–'}</i></b><small>${sv4Esc(x.club||'')} · ${sv4Esc(lig)}${x.min?' · '+x.min.toLocaleString('de-DE')+' Min.':''}</small></div>`); });
  if(p.pos==='TW'&&s.gaTxt)tiles.push(`<div class="g4"><span>Gegentore ${sv4I('Gegentore',{art:'auto',quelle:'Tabellen FUSSBALL.DE',txt:'Gegentore der Mannschaft pro Spiel. Wie viel davon auf ihn geht, hängt von seinen Einsätzen ab (siehe Einsatzquote).',rows:[['Einsatzquote',s.q==null?'unbekannt':Math.round(s.q*100)+' %']]})}</span><b>${sv4Esc(s.gaTxt.split(' ')[0])}</b><small>pro Spiel (Team) · Liga-Ø ${sv4Esc(s.gaTxt.split(' ').pop())}</small></div>`);
  else tiles.push(`<div class="g4"><span>Tore ${sv4I('Tore',{art:'auto',quelle:'Torjägerlisten FUSSBALL.DE, Vereinsheft, Spielberichte',stand:DATA.generated,rows:E.seasons.map(x=>[x.y,(x.belegt?'min. ':'')+(x.tore!=null?x.tore:'–')])})}</span><b>${E.seasons.map(x=>x.tore!=null?x.tore:'–').join(' <i>|</i> ')}</b><small>${E.seasons.map(x=>x.y).join(' | ')}</small></div>`);
  if(own&&team){
    const z=sv4Zuk(p,nx)||'bleibt'; const g=SV4.gs.filter(x=>x.player_id===p.id)[0];
    tiles.push(`<div class="g4 zk"><span>Zukunft ${sv4SL(nx)} ${sv4I('Zukunft',{art:'manuell',txt:'Standard: Spieler bleibt. Ändern, sobald es Signale gibt. Der Kaderplan rechnet damit weiter.',stand:(sv4SS(p.id,nx)||{}).updated_at?sv4D(sv4SS(p.id,nx).updated_at):'Standard (bleibt)'})}</span>
      <div class="zk4">${['bleibt','unsicher','geht',sv4Team(p)==='1'?'runter':'hoch'].map(k=>`<button type="button" class="${z===k?'on '+SV4_ZUK[k][1]:''}" data-zk="${k}">${SV4_ZUK[k][0]}</button>`).join('')}</div></div>`);
    tiles.push(`<div class="g4"><span>Letztes Gespräch</span><b>${g?sv4D(g.datum):'–'}</b><small>${g?sv4Esc(({bleibt:'will bleiben',unsicher:'unsicher',geht:'will gehen',offen:'offen',karriereende:'Karriereende'})[g.zukunft]||'')+(g.naechstes_am?' · nächstes '+sv4D(g.naechstes_am):''):'noch keins dokumentiert'}</small></div>`);
  } else if(!own&&!p.isJugend){
    const Wv=typeof wscoreSafe==='function'?wscoreSafe(p):null;
    if(Wv)tiles.push(`<div class="g4"><span>Wechsel-Index ${sv4I('Wechsel-Index',{art:'auto',quelle:'Digital-Scout (öffentliche Signale), Liga und Tabellenplatz der laufenden Saison',txt:'Heuristik, keine Wahrscheinlichkeit und nicht validiert: Start bei 50, Signale werden addiert oder abgezogen. Details unten unter „Wechsel-Index“. Kein FuPa-Wert.'})}</span><b style="color:${tierColor(Wv.w)}">${Wv.w}<i>/100</i></b><small>Heuristik, keine Wahrscheinlichkeit</small></div>`);
  }
  G.innerHTML=tiles.join('');
  G.querySelectorAll('[data-zk]').forEach(b=>b.onclick=async()=>{ try{ const z=b.dataset.zk; await sv4SSSet(p.id,nx,{zukunft:z,team:z==='geht'||z==='karriereende'?null:z==='hoch'?'1':z==='runter'?'2':sv4Team(p,sv4S())}); kToast('✓ '+svFirst(p.name)+' · '+sv4SL(nx)+': '+SV4_ZUK[z][0]); pf4Refresh(p.id); }catch(e){ kToast('⚠️ '+e.message); } });

  // ---- Abschnitte ----
  const secs=root.querySelector('.pf4-secs'); const add=(k,t,html,nodes,extra)=>{ const d=document.createElement('details'); d.className='pf4-sec'; d.dataset.k=k; if(PF4.open.has(k))d.open=true;
    d.innerHTML=`<summary><span>${t}</span>${extra||''}</summary><div class="pf4-b">${html||''}</div>`; const b=d.querySelector('.pf4-b'); (nodes||[]).filter(Boolean).forEach(n=>b.appendChild(n));
    d.addEventListener('toggle',()=>{ if(d.open)PF4.open.add(k); else PF4.open.delete(k); }); secs.appendChild(d); return d; };
  const order=own?PF4_SEC.own:PF4_SEC.ext;
  for(const k of order){
    if(k==='kader'&&team){ const gs=SV4.gs.filter(x=>x.player_id===p.id).slice(0,4);
      add('kader','Kaderplanung & Gespräche',`<div class="pf4-kp">${sv4Seasons().map(ss=>{ const t=sv4Team(p,ss), z=sv4Zuk(p,ss); return `<div><span>${sv4SL(ss)}</span><b>${t?SV4_TEAM[t]:'–'}</b><i class="${z&&SV4_ZUK[z]?SV4_ZUK[z][1]:''}">${z&&SV4_ZUK[z]?SV4_ZUK[z][0]:''}</i></div>`; }).join('')}</div>
        <div class="pf4-gl">${gs.length?gs.map(g=>`<div class="gs4"><b>${sv4D(g.datum)} · ${sv4Esc(({offiziell:'Offizielles Gespräch',kurz:'Kurzes Gespräch',telefon:'Telefonat',verhandlung:'Verhandlung'})[g.art]||g.art)}</b>${g.zukunft?pf4Chip(sv4Esc(({bleibt:'will bleiben',unsicher:'unsicher',geht:'will gehen',offen:'offen',karriereende:'Karriereende'})[g.zukunft]||''),g.zukunft==='bleibt'?'ok':g.zukunft==='geht'||g.zukunft==='karriereende'?'bad':'warn'):''}
          ${g.sicht?`<p><i>Sicht des Spielers:</i> ${sv4Esc(g.sicht)}</p>`:''}${g.themen?`<p><i>Offen:</i> ${sv4Esc(g.themen)}</p>`:''}${g.entscheidung?`<p><i>Entscheidung:</i> ${sv4Esc(g.entscheidung)}</p>`:''}</div>`).join(''):'<p class="note">Noch kein Gespräch dokumentiert.</p>'}
          <button class="btn sm ghost" data-pf4="gespr">${SVI('plus')} Gespräch festhalten</button></div>`,[],gs[0]?`<em>${sv4D(gs[0].datum)}</em>`:'');
    }
    if(k==='kand'&&team){ const bk=SV4.bk.filter(x=>x.player_id===p.id), bl=bk.map(x=>{ const b=SV4.bed.find(y=>y.id===x.bedarf_id); return b?`<div class="bk4"><b>${sv4Esc(b.titel)}</b> · ${sv4Esc(x.status)}</div>`:''; }).join('');
      add('kand','Kandidat & Kontakt',bl?`<div class="pf4-bk"><h5>In Bedarfen</h5>${bl}</div>`:'',[crm,lat,crmnote],B.k!=='extern'?`<em>${sv4Esc(B.t)}</em>`:''); }
    if(k==='train'&&(trprof||vrprof))add('train','Training & Fitness','',[trprof,vrprof]);
    if(k==='stat'){ add('stat','Statistik & Saison-Records',pf4SeasonsHtml(p,s),[sEin,!own?vrprof:null]); }
    if(k==='score'){ add('score','MScore, so entsteht der Wert',pf4ScoreHtml(p,s),[proj,mgrid&&mgrid.querySelector('.radarbox')],`<em>${sv4Num(s.total,1)}</em>`); }
    if(k==='wechsel'&&sWV)add('wechsel','Wechsel-Index (Heuristik, keine Wahrscheinlichkeit)','',[sWV]);
    if(k==='bogen'&&sbside)add('bogen','Spielerbogen: Rolle, Skills, Charakter','',[sbside]);
    if(k==='kontakt'&&kx)add('kontakt','Kontakt & Wohnort','',[kx]);
    if(k==='presse'&&press.length)add('presse','Presse & Quellen','',press,`<em>${press.length}</em>`);
    if(k==='edit'&&edit&&team){ const d=add('edit','Bearbeiten','',[edit]); pf4Edit(edit,p); }
  }
  // Reste (unbekannte Bausteine anderer Module) nicht verlieren
  const keep=new Set(['mback','mclose']);
  [...M.children].forEach(ch=>{ if(ch===root||keep.has(ch.id))return; if(ch===mgrid||ch===d2||ch===sbwrap||ch.classList.contains('infobox')||ch.classList.contains('gembox')||ch.classList.contains('riskbox')||ch.classList.contains('note')){ ch.remove(); return; }
    if(ch.id==='scEg'){ root.querySelector('.pf4-act').appendChild(ch); return; }
    const o=secs.querySelector('[data-k="mehr"]')||add('mehr','Weitere Infos','',[]); o.querySelector('.pf4-b').appendChild(ch); });
  M.appendChild(root);
  // Aktionen
  root.querySelectorAll('[data-pf4="edit"],[data-pf4="eye"],[data-pf4="gespr"]').forEach(b=>b.onclick=()=>{ const a=b.dataset.pf4;
    if(a==='edit'){ PF4.open.add('edit'); const d=root.querySelector('[data-k="edit"]'); if(d){ d.open=true; setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),30); } }
    if(a==='eye'){ PF4.eyeOpen=!PF4.eyeOpen; eyeBox.hidden=!PF4.eyeOpen; if(PF4.eyeOpen){ pf4EyeForm(eyeBox,p); setTimeout(()=>eyeBox.scrollIntoView({behavior:'smooth',block:'nearest'}),30); } }
    if(a==='gespr'&&typeof kd4GesprEditor==='function')kd4GesprEditor(p.id); });
  const hm=root.querySelector('.pf4-hmore'); if(hm)hm.onclick=()=>{ root.querySelector('.pf4-hints').classList.add('all'); hm.remove(); };
}

/* ---------- Statistik & Saison-Records ---------- */
function pf4SeasonsHtml(p,s){
  const E=s.E||sv4Einsatz(p), rows=[];
  const cl=typeof clubFor==='function'?clubFor(p.club):null;
  E.seasons.forEach((x,i)=>{ const lig=LIGA_NAME[ligaBase(x.liga)]||x.liga||'';
    const t=i===0&&p.cur&&p.cur.rank?` · Team Platz ${p.cur.rank}/${p.cur.teamCount}`:i===1&&cl&&cl.s2526?` · Team Platz ${cl.s2526.platz}`:'';
    rows.push(`<tr><th>${sv4Esc(x.y)}</th><td>${sv4Esc(x.club||'')}<small>${sv4Esc(lig)}${t}</small></td><td>${sv4EinsatzTxt(x)}</td><td><b>${x.tore!=null?(x.belegt?'≥':'')+x.tore:'–'}</b> T</td></tr>`); });
  if(p.prev){ const lig=LIGA_NAME[ligaBase(p.prev.liga)]||p.prev.liga; rows.push(`<tr><th>24/25</th><td>${sv4Esc(p.prev.verein)}<small>${sv4Esc(lig)}</small></td><td>${p.prevBelegt?'belegt aus Vereinsheft':`${p.prev.spiele} Sp.`}</td><td><b>${p.prev.tore}</b> T</td></tr>`); }
  const A=sv4Archiv(p); const by={};
  A.forEach(r=>{ const o=by[r.saison]||(by[r.saison]={sp:0,t:0,v:0,pk:0,st:null}); o.sp+=r.spiele||0; o.t+=r.tore||0; o.v+=r.vorlagen||0; if(r.wettbewerb==='pokal')o.pk+=r.spiele||0; if(r.startelf!=null)o.st=(o.st||0)+r.startelf; });
  const ys=Object.keys(by).sort().reverse();
  ys.forEach(y=>{ const o=by[y]; rows.push(`<tr class="arc"><th>${sv4Esc(y.slice(2,4)+'/'+y.slice(5))}</th><td>SV/BSC Mörlenbach<small>1. Mannschaft · Vereinsdaten</small></td><td><b>${o.sp}</b> Sp.${o.pk?` (davon ${o.pk} Pokal)`:''}${o.st!=null?` · ${o.st}× Startelf`:''}</td><td><b>${o.t}</b> T${o.v?` · ${o.v} V`:''}</td></tr>`); });
  const tot=ys.reduce((a,y)=>({sp:a.sp+by[y].sp,t:a.t+by[y].t}),{sp:0,t:0});
  const sds=p.sds?`<div class="pf4-sds">🏅 Elf der Woche (FuPa) 25/26: <b>${p.sds}×</b> ${sv4I('Elf der Woche',{art:(CRM[p.id]||{}).sds!=null?'manuell':'Datenbestand',quelle:'FuPa „Elf der Woche“. Übernommen in den Datenbestand',stand:DATA.generated,txt:'Diese Zahl wurde nicht automatisch geprüft. Stimmt sie nicht, unter „Bearbeiten“ korrigieren. Sie gibt +2 MScore je Nominierung (max. +6).'})}</div>`:'';
  return `<table class="pf4-st"><thead><tr><th>Saison</th><th>Verein · Liga</th><th>Einsätze</th><th>Tore</th></tr></thead><tbody>${rows.join('')}</tbody></table>
    ${ys.length?`<p class="note small">Archiv 13/14–22/23 aus den Vereinsdaten (Lukas): <b>${tot.sp}</b> Pflichtspiele, <b>${tot.t}</b> Tore für die Erste. 23/24 fehlt noch (FuPa-Daten folgen).</p>`:(p.own?'<p class="note small">Ältere Saisons: keine Vereinsdaten zu diesem Namen gefunden.</p>':'')}
    ${sds}`;
}
function pf4ScoreHtml(p,s){
  if(!s.comps)return '';
  return `<div class="pf4-sc">${s.comps.map(c=>`<div class="sc4r${c.w?'':' off'}"><span>${sv4Esc(c.t)} ${sv4I(c.t,{art:c.art,basis:c.basis,rows:[['Wert',c.v==null?'–':c.v+' / 100'],['Gewicht',c.w?Math.round(c.w/s.sum*100)+' %':'zählt nicht']]})}</span>
      <i><u style="width:${c.v||0}%;background:${tierColor(c.v||0)}"></u></i><b>${c.v==null?'–':c.v}</b><em>${c.w?Math.round(c.w/s.sum*100)+' %':'–'}</em></div>`).join('')}
    ${s.sdsB?`<div class="sc4r add"><span>Elf der Woche</span><i></i><b>+${s.sdsB}</b><em></em></div>`:''}
    ${s.adjD?`<div class="sc4r add"><span>Insider-Rating (manuell)</span><i></i><b>${s.adjD>0?'+':''}${s.adjD}</b><em></em></div>`:''}
    <div class="sc4r tot"><span>MScore</span><i></i><b>${sv4Num(s.total,1)}</b><em></em></div></div>
    <p class="note small">Gewichte anpassen: Wissen → Modell. Bausteine ohne Daten zählen nicht mit, ihr Gewicht wird auf die anderen verteilt.</p>`;
}

/* ---------- Eye-Test abgeben ---------- */
function pf4EyeForm(box,p){
  const E=sv4Eye(p.id), mine=E&&E.mine, own=!!sv4Team(p), tw=p.pos==='TW', me=SVB.user&&SVB.user.id, boss=['admin','vorstand'].includes(svRole());
  const v=k=>mine&&mine[k]!=null?+mine[k]:null;
  const st={}; SV4_EYE.forEach(([k])=>st[k]=v(k));
  box.innerHTML=`<div class="ey4">
    <div class="ey4-h"><b>${mine?'Deine Bewertung ändern':'Dein Eye-Test'} · ${sv4SL(sv4S())}</b><small>1 = schwach · 5 = Kreisliga-Durchschnitt · 10 = überragend für unsere Liga</small></div>
    <div class="ey4-g">${SV4_EYE.map(([k,l])=>`<label class="ey4-r"><span>${sv4Esc(tw&&SV4_EYE_TW[k]?SV4_EYE_TW[k]:l)}</span><input type="range" min="0" max="10" step="0.5" value="${st[k]==null?0:st[k]}" data-ey="${k}"><output>${st[k]==null?'–':sv4Num(st[k],st[k]%1?1:0)}</output></label>`).join('')}</div>
    <div class="ey4-m"><label>Anlass<select data-eyf="anlass">${[['training','Training'],['spiel','Spiel'],['scouting','Scouting vor Ort'],['video','Video'],['sonstiges','Sonstiges']].map(([k,t])=>`<option value="${k}"${(mine?mine.anlass:(own?'training':'spiel'))===k?' selected':''}>${t}</option>`).join('')}</select></label>
      <label>Gesehen am${own?'':' *'}<input type="date" data-eyf="gesehen_am" value="${sv4Esc(mine&&mine.gesehen_am||(own?'':sv4Today()))}"></label>
      <label class="w">Wo / gegen wen<input type="text" maxlength="120" data-eyf="gesehen_bei" placeholder="z. B. Heimspiel gegen Rimbach" value="${sv4Esc(mine&&mine.gesehen_bei||'')}"></label>
      <label class="w">Notiz<input type="text" maxlength="600" data-eyf="notiz" value="${sv4Esc(mine&&mine.notiz||'')}"></label></div>
    <div class="btnrow"><button class="btn sm" data-eys>${SVI('check')} Speichern</button><button class="btn sm ghost" data-eyc>Schließen</button></div>
    ${E&&E.all.length?`<div class="ey4-l"><h5>Alle Bewertungen</h5>${E.all.map(e=>`<div class="ey4-i"><b>${sv4Esc(e.rater_name||'?')}</b><span>${sv4SL(e.saison)} · ${sv4D(e.updated_at)}${e.gesehen_bei?' · '+sv4Esc(e.gesehen_bei):''}</span>
      <em>${SV4_EYE.map(([k,,ab])=>e[k]!=null?`${ab} ${sv4Num(e[k],e[k]%1?1:0)}`:'').filter(Boolean).join(' · ')}</em>${e.notiz?`<p>${sv4Esc(e.notiz)}</p>`:''}
      ${e.rater===me||boss?`<button class="kx-b ic del" data-eyd="${e.id}" title="Löschen">${SVI('trash')}</button>`:''}</div>`).join('')}</div>`:''}
    <p class="note small">Jeder bewertet selbst: die Karte zeigt den Schnitt. Fremde Bewertungen löschen nur Admin und Vorstand.${own?'':' Externe Spieler nur bewerten, wenn du ihn gesehen hast.'}</p></div>`;
  box.querySelectorAll('[data-ey]').forEach(i=>i.oninput=()=>{ const x=+i.value; i.nextElementSibling.textContent=x<1?'–':sv4Num(x,x%1?1:0); });
  box.querySelector('[data-eyc]').onclick=()=>{ PF4.eyeOpen=false; box.hidden=true; };
  box.querySelector('[data-eys]').onclick=async e=>{ const b=e.currentTarget; const o={player_id:p.id,saison:sv4S()}; let any=false;
    box.querySelectorAll('[data-ey]').forEach(i=>{ const x=+i.value; if(x>=1){ o[i.dataset.ey]=x; any=true; } else o[i.dataset.ey]=null; });
    box.querySelectorAll('[data-eyf]').forEach(i=>o[i.dataset.eyf]=i.value.trim()||null);
    if(!any)return kToast('Mindestens eine Kategorie bewerten');
    if(!own&&!o.gesehen_am)return kToast('Wann hast du ihn gesehen?');
    b.disabled=true; try{ await sv4EyeSave(o); kToast('✓ Eye-Test gespeichert: Karte & MScore aktualisiert'); PF4.eyeOpen=false; try{ renderAll(); }catch(x){} pf4Refresh(p.id); }catch(x){ kToast('⚠️ '+x.message); b.disabled=false; } };
  box.querySelectorAll('[data-eyd]').forEach(b=>b.onclick=async()=>{ if(!b.classList.contains('sure')){ b.classList.add('sure'); b.textContent='Löschen?'; return; }
    try{ await sv4EyeDel(+b.dataset.eyd); kToast('Bewertung gelöscht'); try{ renderAll(); }catch(x){} pf4Refresh(p.id); }catch(x){ kToast('⚠️ '+x.message); } });
}

/* ---------- Bearbeiten: ein Weg für alles ---------- */
function pf4Edit(edit,p){
  const h=edit.querySelector('h4'); if(h)h.remove();
  // alter Eye-Test (5 Regler) ist abgelöst – bleibt unsichtbar, damit das Speichern alte Werte nicht verändert
  [...edit.querySelectorAll('h4')].forEach(x=>{ if(/Eye-Test/.test(x.textContent))x.style.display='none'; });
  const sl=edit.querySelector('.sliders'); if(sl)sl.style.display='none';
  const grid=edit.querySelector('.editgrid');
  if(grid&&!edit.querySelector('.pf4-x')){
    const x=document.createElement('div'); x.className='pf4-x editgrid';
    const kxk=typeof kxOf==='function'?kxOf(p.id):{};
    x.innerHTML=`<div class="field"><label>Positionen (Haupt & Neben)</label><button type="button" class="btn sm ghost" data-pf4pos>${sv4Esc(p.pos||'–')}${(p.pos2||[]).length?' · '+sv4Esc(p.pos2.join(', ')):''} ändern</button></div>
      ${canTraining()&&!p.isJugend?`<div class="field"><label>Wohnort (für die Entfernung)</label><input type="text" id="pf4Ort" maxlength="60" placeholder="z. B. Rimbach" value="${sv4Esc((kxk&&kxk.ort)||'')}"></div>`:''}
      ${!p.isJugend?`<div class="field"><label>Elf der Woche 25/26 (Anzahl, FuPa)</label><input type="number" id="pf4Sds" min="0" max="34" inputmode="numeric" value="${p.sds??''}" placeholder="–"></div>`:''}
      ${typeof sbEditor==='function'&&!p.isJugend?`<div class="field"><label>Rolle, Special Skills, Charakter</label><button type="button" class="btn sm ghost" data-pf4sb>Spielerbogen bearbeiten</button></div>`:''}`;
    grid.after(x);
    const pb=x.querySelector('[data-pf4pos]'); if(pb)pb.onclick=()=>svPosEditor(p,pb);
    const sb=x.querySelector('[data-pf4sb]'); if(sb)sb.onclick=()=>sbEditor(p.id);
  }
  // Positionsauswahl im Grid heißt jetzt „Hauptposition“
  const lp=edit.querySelector('#e_pos'); if(lp&&lp.previousElementSibling)lp.previousElementSibling.textContent='Hauptposition';
  const ea=edit.querySelector('#e_alter'); if(ea&&ea.previousElementSibling)ea.previousElementSibling.textContent='Alter (nur ohne Geburtsdatum)';
  const save=edit.querySelector('#saveP'), star=edit.querySelector('#starP');
  if(save&&!save.dataset.pf4hook){ save.dataset.pf4hook='1'; save.addEventListener('click',()=>{
    const ort=document.getElementById('pf4Ort'), sds=document.getElementById('pf4Sds');
    const ortV=ort?ort.value.trim():null, sdsV=sds?sds.value.trim():null;
    setTimeout(async()=>{
      try{
        if(sds&&sdsV!==String(p.sds??'')){ const n=sdsV===''?null:Math.max(0,Math.min(34,Math.round(+sdsV))); crmSet(p.id,{sds:n==null?undefined:n}); p.sds=n; try{crmApply();}catch(e){} }
        const kxk=typeof kxOf==='function'?kxOf(p.id):{};
        if(ort&&ortV&&ortV!==((kxk&&kxk.ort)||'')){ const g=await sv4Geo(ortV); const {data,error}=await SVB.sb.rpc('kontakt_ort',{p_player:p.id,p_name:p.name,p_ort:g&&g.name?g.name:ortV,p_lat:g?g.lat:null,p_lon:g?g.lon:null});
          if(error)kToast('⚠️ Wohnort: '+error.message); else if(typeof KX!=='undefined'&&KX.map)KX.map.set(p.id,Object.assign({},kxOf(p.id),{id:p.id,ort:data.ort,lat:data.lat,lon:data.lon})); }
      }catch(e){ console.warn(e); }
      sv4Bump(); try{ renderAll(); }catch(e){} PF4.open.delete('edit'); openModal(p.id); kToast('✓ Gespeichert');
    },30); }); }
  if(star&&!star.dataset.pf4hook){ star.dataset.pf4hook='1'; star.addEventListener('click',()=>setTimeout(()=>openModal(p.id),30)); }
}

/* ---------- Kontaktbox: Wohnort mit anzeigen ---------- */
if(typeof kxBoxHtml==='function'){ const _kb4=kxBoxHtml; kxBoxHtml=function(p){ const h=_kb4.apply(this,arguments); try{ const k=kxOf(p.id); if(!k||!k.ort)return h; const km=k.lat!=null?sv4Km(k.lat,k.lon):null;
  return h.replace('<div id="kxHist">',`<div class="kx-row"><span class="kx-ic">📍</span><b class="kx-v">${sv4Esc(k.ort)}</b><span class="kx-go"><i class="note small">${km!=null?'≈ '+km+' km zum Sportplatz':''}</i></span></div><div id="kxHist">`); }catch(e){ return h; } }; }

/* ---------- Radar-Diagramm im Profil mit den neuen Bausteinen ---------- */
{ const _om43=openModal; openModal=function(id){ const r=_om43.apply(this,arguments); try{ const p=sv4P(id), s=p&&scores(p);
  if(s&&s.comps&&typeof radarChart!=='undefined'&&radarChart&&radarChart.data){ const C=s.comps; radarChart.data.labels=C.map(c=>c.t); radarChart.data.datasets[0].data=C.map(c=>c.v==null?0:c.v); radarChart.update(); } }catch(e){} return r; }; }

/* ---------- Wissen → Modell: MScore 2.0 verständlich erklärt ---------- */
const SV4_MODEL=[['prod','Produktion / Defensivwert','Tore pro Spiel, gewichtet mit der Liga (1,0 Tore/Spiel in der A-Liga = 100). Abwehr & Torwart: Gegentore der Mannschaft im Vergleich zur Liga, aber nur so viel, wie der Spieler selbst gespielt hat, und ligagewichtet.'],
  ['level','Einsatz & Liga','Wer in einer höheren Liga regelmäßig spielt, ist schon deshalb gut: Liga-Grundwert (GL 100 … D 27) × Einsatzquote (Minuten bzw. Einsätze je Team-Spiel).'],
  ['share','Teamrolle','Anteil an den Toren der Mannschaft (40 % = volle Punktzahl); bei Abwehrspielern ohne Tore die Einsatzquote.'],
  ['ctx','Teamstärke','Tabellenplatz der Mannschaft: bei Abwehrspielern neutral, weil er schon in den Gegentoren steckt.'],
  ['pot','Potenzial','Alter: ≤ 20 J. = 100 … ≥ 33 J. = 18. Ohne Geburtsdatum geschätzt (im Profil markiert).'],
  ['trend','Form','Quote der laufenden Saison gegen die Vorsaison (ab 3 Spielen).'],
  ['presse','Presse','Tenor der Presse-Nennungen (Tore, Lob, Kritik, Verletzungen), ohne Nennungen neutral 50.'],
  ['scout','Eye-Test','Schnitt aller Eye-Tests dieser Saison (Tempo, Schuss, Pass, Dribbling, Defensive, Physis), gewichtet nach Position. Ohne Eye-Test zählt der Baustein nicht. Sein Gewicht wird verteilt.']];
function sv4ModelCard(){
  const P=document.getElementById('panel-model'); if(!P)return; let c=P.querySelector('.m4'); if(!c){ c=document.createElement('div'); c.className='card m4'; P.prepend(c);
    const old=[...P.querySelectorAll('.card')].find(x=>/So rechnet das Modell/.test(x.textContent)); if(old&&!old.closest('details')){ const d=document.createElement('details'); d.className='pf4-sec'; d.innerHTML='<summary><span>Frühere Modell-Notizen (Versionen bis 3.5)</span></summary><div class="pf4-b"></div>'; old.before(d); d.querySelector('.pf4-b').appendChild(old); } }
  const sum=Object.values(W).reduce((a,b)=>a+(+b||0),0)||1;
  c.innerHTML=`<h3>MScore 2.0, so entsteht der Wert</h3><p class="note">Ein Gesamtwert ist nur so gut wie seine Nachvollziehbarkeit: Jeder Baustein steht im Spielerprofil mit ⓘ (Quelle, automatisch oder manuell, Stand, Grundlage). Die Gewichte stellst du unten live ein; mit mehr Daten wird das Modell besser.</p>
    <table class="pf4-st"><thead><tr><th>Baustein</th><th>Gewicht</th><th>So wird gerechnet</th></tr></thead><tbody>${SV4_MODEL.map(([k,t,d])=>`<tr><th>${sv4Esc(t)}</th><td><b>${Math.round((W[k]||0)/sum*100)} %</b></td><td>${sv4Esc(d)}</td></tr>`).join('')}</tbody></table>
    <p class="note small">Dazu (falls vorhanden): Elf der Woche +2 je Nominierung (max. +6) · Insider-Rating der Sportlichen Leitung überschreibt transparent.</p>`;
}
{ const _gt44=goTab; goTab=function(tab){ const r=_gt44.apply(this,arguments); try{ if(svCurTab()==='model')sv4ModelCard(); }catch(e){ console.warn(e); } return r; }; }

/* =====================================================================
   SV/BSC Sportzentrale 4.0 · Scouting (Lukas' Punkte 7, 10–16, 18)
   - Ein Bereich mit Tabs: Spielermarkt · Bedarf & Aufträge · Kandidaten · Radar (+ Rohdiamanten) · A-Jugend · Vergleich
   - Spielermarkt: Karten oder Tabelle; jede Zeile zeigt Einsätze (wann, wo, für wen), weniger Tags
   - Bedarf steht über dem Auftrag: Bedarf → Suchprofil → Kandidaten → Beobachtung → Shortlist → Kontakt → Entscheidung
   - Kandidaten = nur externe Spieler; eigene Spieler laufen über Kader & Gespräche
   ===================================================================== */
const SC4={open:null,flt:'offen'};
const SC4_ST=[['kandidat','Kandidat'],['beobachten','Beobachten'],['shortlist','Shortlist'],['kontakt','Kontakt'],['zusage','Zusage'],['absage','Absage']];
const SC4_FLOW=['Kaderanalyse','Bedarf','Suchprofil','Kandidaten','Beobachtung','Shortlist','Kontakt','Entscheidung'];
const SC4_GRUND={ersatz:'Ersatz',verstaerkung:'Verstärkung',abgang:'Abgang ersetzen',breite:'Kaderbreite',perspektive:'Perspektive'};
const SC4_ZP={sofort:'Sofort',winter:'Winter',sommer:'Sommer'};

/* ---------- Kandidaten: nur externe ---------- */
{ const _kl4=kandList; kandList=function(){ return _kl4.apply(this,arguments).filter(p=>svScoutInScope(p)&&!p.own&&!sv4Team(p)); }; }

/* ---------- Weniger Tags: Liga + wichtigster Status ---------- */
{ const _bd4=badges; badges=function(p){
  try{
    const C=crmOf(p); let h=`<span class="badge">${sv4Esc(p.isJugend?(p.sub||'Jugend'):svLigaText(p))}</span>`;
    const t=sv4Team(p); if(t)h+=`<span class="badge b-own">${t==='1'?'SV/BSC':t==='2'?'SV/BSC II':'SV/BSC Jgd.'}</span>`;
    else if(C.s==='lat'&&crmDue(p))h+=`<span class="badge b-crml">⏰ fällig</span>`;
    else if(C.c)h+=`<span class="badge b-crmc">📞 kontaktiert</span>`;
    else if(C.s==='att')h+=`<span class="badge b-crma">💚 attraktiv</span>`;
    else if(C.s==='no')h+=`<span class="badge b-crmn">🚫</span>`;
    else if(p.exSvbc||C.x)h+=`<span class="badge b-ex">Ex-SV/BSC</span>`;
    else if(p.risiko)h+=`<span class="badge b-risk">⚠</span>`;
    else if(gemsOf(p).length)h+=`<span class="badge b-gem">💎</span>`;
    return h;
  }catch(e){ return _bd4.apply(this,arguments); } }; }

/* ---------- Spielermarkt-Zeile: Einsätze, Liga, Verein statt Tag-Sammlung ---------- */
{ const _rh4=rowHtml; rowHtml=function(p,i,extra=''){
  try{
    const s=scores(p), E=s.E||sv4Einsatz(p), a=E.seasons[0]||{}, b=E.seasons[1]||null, tw=p.pos==='TW';
    const ein=x=>x?(x.sp!=null?`<b>${x.sp}</b>/${x.teamSp} Sp.`:x.doc?`<b>${x.docS}</b> Startelf`:`<i>? </i>/${x.teamSp||'–'} Sp.`):'';
    const W=!p.own&&!p.isJugend&&typeof wscoreSafe==='function'?wscoreSafe(p):null;
    return `<div class="row r4" data-id="${p.id}">
      <div class="rankn ${i<3?'top':''}">${i+1}</div>${avaHtml(p)}
      <div class="rmain"><div class="pname">${sv4Esc(p.name)} ${badges(p)}</div>
