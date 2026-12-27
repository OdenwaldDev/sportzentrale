   };
  });
  main.querySelector('[data-new]').onclick=()=>{
   if(!valid()||busy)return;
   edit=true;seq++;
   fbPostenForm(main,d,valid,async saved=>{
    edit=false;
    if(saved){main.textContent='Posten gespeichert';await load()}else draw();
   });
  };
  main.querySelector('[data-export]').onclick=async ev=>{
   if(!valid())return;
   const b=ev.currentTarget;b.disabled=true;
   try{await fbExcel(fbMappe(d,visible,year,active),valid)}
   catch(e){if(valid()&&e.name!=='AbortError'&&b.isConnected)main.querySelector('[data-info]').textContent='Export nicht verfügbar. Bitte im Browser versuchen.'}
   finally{b.disabled=false}
  };
  main.querySelector('[data-reload]').onclick=()=>load();
  main.querySelector('[data-reset]').onclick=()=>{year='';active.clear();for(const a of ['Offen','Vertrag','Plan'])active.add(a);draw()};
  for(const b of main.querySelectorAll('[data-year],[data-kind]'))b.onclick=()=>{
   const {year:y,kind:a}=b.dataset;
   if(y)year=year===y?'':y;else if(active.has(a))active.delete(a);else active.add(a);
   draw();main.querySelector(y?'[data-year="'+y+'"]':'[data-kind="'+a+'"]').focus({preventScroll:true});
  };
  if(k)main.querySelector('[data-edit]').onclick=()=>{
   if(!valid()||busy)return;
   edit=true;seq++;
   main.innerHTML=`<form><h2>Volksbank Kurpfalz</h2><p>Abteilung Fußball · Stand heute, ${date(d.heute)}</p><label>Kontostand in Euro<input name="saldo" inputmode="decimal" required></label><label>Liquiditätspuffer in Euro<input name="reserve" inputmode="decimal" value="${esc(reserve===null?'':k.reserve)}" required></label><p role="status"></p><button>Speichern</button> <button type="button">Abbrechen</button></form>`;
   const form=main.querySelector('form');form.querySelector('[type=button]').onclick=()=>{edit=false;draw()};
   form.onsubmit=async ev=>{
    ev.preventDefault();if(!valid()||busy)return;
    const parse=v=>/^-?\d{1,9}([,.]\d{1,2})?$/.test(v.trim())?Number(v.trim().replace(',','.')):NaN;
    const saldo=parse(form.elements.saldo.value),reserve=parse(form.elements.reserve.value),msg=form.querySelector('p[role]');
    if(!Number.isFinite(saldo)||!(reserve>=0)){msg.textContent='Beträge ohne Tausenderpunkte eingeben.';return}
    busy=true;form.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
     const r=await SVB.sb.rpc('finanzblick_stand',{p_stand:d.konto.stand,p_tag:d.heute,p_saldo:saldo,p_reserve:reserve});
     if(r.error||r.data!==true)throw Error();
     if(valid()){edit=false;main.textContent='Gespeichert. Aktualisiere …';await load()}
    }catch{msg.textContent='Speichern nicht bestätigt. Bitte abbrechen und neu laden.'}
    finally{busy=false;form.querySelectorAll('button').forEach(b=>b.disabled=false)}
   };
  };
 }
 load();
}

/* =====================================================================
   SV/BSC · Health-Kern: Erholung, Schlaf und Belastung aus Tageswerten
   Reine Rechnung ohne Oberfläche, ohne Netz, ohne Speicher. Läuft im
   Browser (window.HZK) und in Node (module.exports) für die Tests.

   Grundsätze (docs/health/SCORES.md):
   - Nur gemessene Werte. Fehlend ist nie null, nichts wird geschätzt.
   - Jeder Wert wird mit der eigenen Vergangenheit verglichen, nie mit
     anderen Spielern. Gleiche Messart, gleiche Quelle (HRV SDNN und
     RMSSD werden nie gemischt).
   - Ein Score entsteht erst mit genug eigener Vergangenheit, sonst
     „im Aufbau“ mit dem, was noch fehlt.
   - Jeder Score nennt seine Grundlage, seine Sicherheit und die
     Faktoren, die ihn bewegt haben. Keine Diagnose.
   - Der Tagescheck geht vor: Wer krank ist, bekommt keinen Score.
   ===================================================================== */
(function(root){
'use strict';

const GRENZEN={
 sleep:[60,1440],        // Minuten
 rhr:[25,140],           // bpm
 hrv:[3,300],            // ms
 resp:[5,40],            // Atemzüge je Minute
 spo2:[70,100],          // %
 temp:[-5,5],            // Abweichung Hauttemperatur in °C
 kcal:[0,10000],
 steps:[0,100000],
 load:[0,5000]           // Minuten × Anstrengung
};
const zahl=(k,v)=>{
 if(typeof v!=='number'||!Number.isFinite(v))return null;
 const g=GRENZEN[k];
 if(g&&(v<g[0]||v>g[1]))return null;
 return v;
};
const werte=a=>a.filter(v=>typeof v==='number'&&Number.isFinite(v));
const mittel=a=>{a=werte(a);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null};
function median(a){
 a=werte(a).sort((x,y)=>x-y);
 if(!a.length)return null;
 const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;
}
function streuung(a){
 // Robuste Streuung: 1,4826 × MAD, nie unter einem kleinen Boden.
 a=werte(a);if(a.length<2)return null;
 const m=median(a);
 return 1.4826*median(a.map(v=>Math.abs(v-m)));
}
function sd(a){
 a=werte(a);if(a.length<2)return null;
 const m=mittel(a);
 return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1));
}
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
const rund=v=>v===null?null:Math.round(v);

/* Vergleich eines Werts mit der eigenen Vergangenheit.
   tage: ältester zuerst, letzter Eintrag ist der Bewertungstag.
   Gibt null, wenn zu wenig Vergangenheit da ist. */
function abweichung(tage,{min=10,fenster=28,boden=0,log=false}={}){
 const heute=tage[tage.length-1];
 if(!Number.isFinite(heute)||(log&&heute<=0))return null;
 const prior=werte(tage.slice(Math.max(0,tage.length-1-fenster),-1)).filter(v=>!log||v>0);
 if(prior.length<min)return null;
 const f=log?Math.log:v=>v;
 const p=prior.map(f),x=f(heute);
 const m=median(p);
 const s=Math.max(streuung(p)||0,sd(p)?sd(p)*0.5:0,boden);
 if(!s)return {z:0,mitte:log?Math.exp(m):m,tage:prior.length};
 return {z:(x-m)/s,mitte:log?Math.exp(m):m,tage:prior.length};
}

/* HRV nach Plews und Buchheit: ln-Wert, 7-Tage-Mittel gegen die
   eigene Spanne (Mittel ± 0,5 SD der letzten 28 Tage). */
function hrvLage(tage){
 const ln=Array.from(tage).map(v=>zahl('hrv',v)===null?null:Math.log(v));
 const n=ln.length;
 if(ln[n-1]===null)return null;
 const roll=[];
 for(let i=0;i<n;i++){
  const w=werte(ln.slice(Math.max(0,i-6),i+1));
  roll.push(w.length>=3?mittel(w):null);
 }
 const basis=werte(ln.slice(Math.max(0,n-29),-1));
 if(basis.length<14||roll[n-1]===null)return null;
 const m=mittel(basis),s=sd(basis)||0.05,swc=0.5*s;
 const heute=ln[n-1],woche=roll[n-1];
 const lage=woche<m-swc?'unter':woche>m+swc?'ueber':'normal';
 return {z:(heute-m)/s,zWoche:(woche-m)/s,lage,swc,mitte:Math.exp(m),tage:basis.length,
  spanne:[Math.exp(m-swc),Math.exp(m+swc)]};
}

// Gleiche Zielauswahl wie hzPlanPruefen in svm107.js. Kein erfundenes persönliches Ziel.
function schlafziel(ziel,vorher){
 if(Number.isInteger(ziel)&&ziel>=300&&ziel<=720&&ziel%15===0)return {min:ziel,art:'Ziel'};
 const basis=werte(vorher.slice(-28));
 if(basis.length>=3)return {min:median(basis),art:'Median'};
 return {min:480,art:'Vergleichswert'};
}
const gewicht={hrv:.4,rhr:.3,sleep:.3,resp:.1,temp:.1};
const teil=z=>klemm(50+18*z,0,100);

/* Erholung
   eingabe: {sleep:[min], rhr:[bpm], hrv:[ms], hrvArt:'rmssd'|'sdnn', resp:[], temp:[],
             ziel: Schlafziel in Minuten, check:'krank'|'muede'|null}
   Alle Reihen gleich lang, letzter Eintrag = Bewertungstag. */
function erholung(e){
 const aus={name:'Erholung',score:null,sicherheit:'keine',faktoren:[],fehlt:[],grundlage:[]};
 if(e.check==='krank'){aus.hinweis='Heute pausieren. Der Tagescheck geht vor.';return aus}
 const teile=[];
 const artBekannt=['sdnn','rmssd'].includes(e.hrvArt);
 const hrv=e.hrv&&artBekannt?hrvLage(e.hrv):null;
 if(hrv){
  teile.push({k:'hrv',w:gewicht.hrv,s:teil(0.6*hrv.z+0.4*hrv.zWoche),tage:hrv.tage});
  aus.grundlage.push('HRV ('+(e.hrvArt==='sdnn'?'SDNN':'RMSSD')+') · '+hrv.tage+' Tage Vergleich · deine Spanne '+
   rund(hrv.spanne[0])+' bis '+rund(hrv.spanne[1])+' ms');
  if(hrv.lage==='unter')aus.faktoren.push({k:'hrv',t:'HRV im Wochenmittel unter deiner Spanne',r:-1});
  else if(hrv.lage==='ueber')aus.faktoren.push({k:'hrv',t:'HRV im Wochenmittel über deiner Spanne',r:1});
 }else if(e.hrv&&!artBekannt)aus.fehlt.push('HRV: Messart fehlt oder wechselt');
 else aus.fehlt.push(e.hrv?'HRV: mindestens 14 frühere Tage nötig':'HRV wird nicht geliefert');
 const rhr=e.rhr?abweichung(e.rhr.map(v=>zahl('rhr',v)),{boden:1}):null;
 if(rhr){
  teile.push({k:'rhr',w:gewicht.rhr,s:teil(-rhr.z),tage:rhr.tage});
  aus.grundlage.push('Ruhepuls · Median '+rund(rhr.mitte)+' bpm aus '+rhr.tage+' Tagen');
  if(rhr.z>=1.5)aus.faktoren.push({k:'rhr',t:'Ruhepuls deutlich über deinem Normalwert',r:-1});
  else if(rhr.z<=-1)aus.faktoren.push({k:'rhr',t:'Ruhepuls unter deinem Normalwert',r:1});
 }else aus.fehlt.push('Ruhepuls: mindestens 10 frühere Tage nötig');
 const sl=e.sleep?e.sleep.map(v=>zahl('sleep',v)):[];
 const heute=sl[sl.length-1];
 const {min:ziel,art}=schlafziel(e.ziel,sl.slice(0,-1));
 if(heute!==null&&heute!==undefined&&werte(sl.slice(-29,-1)).length>=3){
  const r=heute/ziel;
  const s=klemm(r>=1?100:100*Math.pow(r,2),0,100);
  teile.push({k:'sleep',w:gewicht.sleep,s,tage:werte(sl).length});
  const minuten=rund(heute);
  aus.grundlage.push('Schlaf · '+Math.floor(minuten/60)+' h '+minuten%60+' min von '+rund(ziel)+' min · '+art);
  if(r<0.8)aus.faktoren.push({k:'sleep',t:art==='Ziel'?'Deutlich weniger geschlafen als dein Ziel':'Deutlich unter dem Vergleichswert',r:-1});
  else if(r>=1)aus.faktoren.push({k:'sleep',t:art==='Ziel'?'Schlafziel erreicht':'Vergleichswert erreicht',r:1});
 }else aus.fehlt.push('Schlaf der letzten Nacht fehlt');
 const resp=e.resp?abweichung(e.resp.map(v=>zahl('resp',v)),{boden:0.5}):null;
 if(resp){
  teile.push({k:'resp',w:gewicht.resp,s:teil(-Math.max(0,resp.z)),tage:resp.tage});
  if(resp.z>=2)aus.faktoren.push({k:'resp',t:'Atemfrequenz im Schlaf ungewöhnlich hoch',r:-1});
 }
 const temp=e.temp?werte(e.temp.slice(-1)).map(v=>zahl('temp',v))[0]:null;
 if(temp!==null&&temp!==undefined){
  teile.push({k:'temp',w:gewicht.temp,s:klemm(100-Math.max(0,temp-0.3)*100,0,100),tage:1});
  if(temp>=0.8)aus.faktoren.push({k:'temp',t:'Hauttemperatur in der Nacht erhöht',r:-1});
 }
 const phys=teile.filter(t=>t.k==='hrv'||t.k==='rhr');
 if(!phys.length||teile.length<2){aus.hinweis='Vergleich im Aufbau';return aus}
 const w=teile.reduce((s,t)=>s+t.w,0);
 aus.score=rund(teile.reduce((s,t)=>s+t.s*t.w,0)/w);
 const lang=teile.filter(t=>t.tage>=21).length;
 aus.sicherheit=hrv&&rhr&&teile.some(t=>t.k==='sleep')&&lang>=2?'hoch':phys.length&&teile.length>=2?'mittel':'niedrig';
 if(e.check==='muede'){aus.score=Math.min(aus.score,55);aus.faktoren.unshift({k:'check',t:'Du fühlst dich nicht ganz fit',r:-1})}
 aus.teile=teile.map(t=>({k:t.k,score:rund(t.s),gewicht:t.w}));
 aus.stufe=aus.score>=67?'gut':aus.score>=40?'mittel':'niedrig';
 return aus;
}

/* Schlaf
   eingabe: {dauer:[min], mitte:[Minuten nach 18 Uhr], imBett:[min], ziel} */
function schlaf(e){
 const aus={name:'Schlaf',score:null,sicherheit:'keine',faktoren:[],fehlt:[],grundlage:[]};
 const d=(e.dauer||[]).map(v=>zahl('sleep',v));
 const heute=d[d.length-1];
 if(heute===null||heute===undefined){aus.fehlt.push('Keine Nacht erfasst');return aus}
 const {min:ziel,art}=schlafziel(e.ziel,d.slice(0,-1));
 const teile=[];
 aus.vergleich={art,min:ziel,differenz:heute-ziel};
 const r=heute/ziel;
 teile.push({k:'dauer',w:.6,s:klemm(r>=1?100:100*Math.pow(r,1.6),0,100)});
 aus.grundlage.push('Dauer · '+Math.round(r*100)+ ' % · '+art+' '+rund(ziel)+' min');
 if(r<0.85)aus.faktoren.push({k:'dauer',t:'Kürzer als dein Ziel',r:-1});
 const mitte=werte((e.mitte||[]).slice(-7));
 if(mitte.length>=4){
  const s=sd(mitte);
  teile.push({k:'regel',w:.25,s:klemm(100-(s-30)*100/90,0,100)});
  aus.grundlage.push('Regelmäßigkeit · Schlafmitte schwankt um '+rund(s)+' min ('+mitte.length+' Nächte)');
  if(s>75)aus.faktoren.push({k:'regel',t:'Unregelmäßige Schlafzeiten',r:-1});
 }else aus.fehlt.push('Regelmäßigkeit: mindestens 4 Nächte mit Uhrzeit');
 const bett=zahl('sleep',(e.imBett||[])[(e.imBett||[]).length-1]);
 if(bett&&bett>=heute){
  const eff=heute/bett;
  teile.push({k:'effizienz',w:.15,s:klemm((eff-0.7)/0.25*100,0,100)});
  aus.grundlage.push('Effizienz · '+Math.round(eff*100)+' % der Zeit im Bett geschlafen');
 }
 const w=teile.reduce((s,t)=>s+t.w,0);
 aus.score=rund(teile.reduce((s,t)=>s+t.s*t.w,0)/w);
 aus.sicherheit=teile.length>=2?'hoch':'mittel';
 aus.teile=teile.map(t=>({k:t.k,score:rund(t.s),gewicht:t.w}));
 return aus;
}

/* Edwards-TRIMP aus Minuten je Pulszone (50 bis 100 % HFmax). */
function trimp(zonen){
 if(!Array.isArray(zonen)||zonen.length!==5)return null;
 const z=Array.from(zonen,v=>typeof v==='number'&&v>=0&&v<=600?v:null);
 if(z.some(v=>v===null))return null;
 return z.reduce((s,m,i)=>s+m*(i+1),0);
}

/* Belastung: eigener Verlauf, kein Verletzungsrisiko.
   eingabe: {last:[Tageslast], quelle:'srpe'|'trimp'|'kcal'}  (28 Tage oder mehr) */
function belastung(e){
 const aus={name:'Belastung',score:null,sicherheit:'keine',faktoren:[],fehlt:[],grundlage:[]};
 if(!['kcal','srpe','trimp'].includes(e.quelle)){aus.fehlt.push('Messart fehlt');return aus}
 const l=Array.from(e.last||[]).map(v=>zahl(e.quelle==='kcal'?'kcal':'load',v));
 const n=l.length;
 if(n===0||l[n-1]===null){aus.fehlt.push('Für heute keine Belastung erfasst');return aus}
 const woche=l.slice(-7),basis=l.slice(Math.max(0,n-28));
 const wochenTage=woche.filter(v=>v!==null).length,basisTage=basis.filter(v=>v!==null).length;
 const akut=werte(woche).reduce((s,v)=>s+v,0);
 const chronisch=basisTage>=14?werte(basis).reduce((s,v)=>s+v,0)/basisTage*7:null;
 aus.heute=l[n-1];aus.wochenTage=wochenTage;aus.basisTage=basisTage;
 if(wochenTage!==7){aus.fehlt.push('Woche unvollständig · '+wochenTage+' von 7 Tagen');aus.hinweis='Vergleich im Aufbau';return aus}
 aus.woche=akut;
 if(chronisch===null||!chronisch){aus.fehlt.push('Für den Vergleich mindestens 14 Tage aus 4 Wochen');aus.hinweis='Vergleich im Aufbau';return aus}
 const verh=akut/chronisch;
 aus.verhaeltnis=Math.round(verh*100)/100;
 // Ringfüllung: Woche gegen deine gewohnte Woche, 100 % = gewohnt, voll bei 150 %.
 aus.score=rund(klemm(verh/1.5*100,0,100));
 aus.lage=verh<0.8?'unter':verh>1.3?'ueber':'gewohnt';
 aus.grundlage.push('Diese Woche '+rund(akut)+' gegen deine gewohnte Woche '+rund(chronisch)+' ('+basisTage+' Tage Grundlage)');
 if(aus.lage==='ueber')aus.faktoren.push({k:'woche',t:'Deutlich mehr als in deinen letzten vier Wochen',r:-1});
 if(aus.lage==='unter')aus.faktoren.push({k:'woche',t:'Weniger als gewohnt',r:0});
 if(wochenTage===7){
  const s=sd(woche),m=mittel(woche);
  if(s){aus.monotonie=Math.round(m/s*100)/100;aus.strain=rund(akut*aus.monotonie)}
  if(aus.monotonie>2)aus.faktoren.push({k:'monotonie',t:'Sehr gleichförmige Woche, plane leichte und schwere Tage',r:-1});
 }
 aus.sicherheit=e.quelle==='kcal'?'niedrig':basisTage>=21?'hoch':'mittel';
 aus.grundlage.push(e.quelle==='trimp'?'Puls in Zonen (TRIMP)':e.quelle==='srpe'?'Minuten × deine Anstrengung':'Aktivkalorien, nur grob');
 return aus;
}

/* Schlafmitte in Minuten nach 18 Uhr aus Beginn und Ende (ms). */
function schlafmitte(beginn,ende){
 if(!Number.isFinite(beginn)||!Number.isFinite(ende)||ende<=beginn)return null;
 const m=new Date((beginn+ende)/2);
 if(!Number.isFinite(m.getTime()))return null;
 const min=m.getHours()*60+m.getMinutes();
 return (min-18*60+1440)%1440;
}

const HZK={version:'1',erholung,schlaf,belastung,trimp,hrvLage,abweichung,schlafmitte,median,streuung};
if(typeof module==='object'&&module.exports)module.exports=HZK;else root.HZK=HZK;
})(typeof window!=='undefined'?window:globalThis);

/* =====================================================================
   Beta 0.99.33 · Startseite nach dringend und wichtig
   Albert, 14.11.2026: „Die erste Seite ist vor allem für die Abteilungsleitung zu voll. Für jede Rolle prüfen, was dort dringend
   und wichtig ist, der Rest weg oder nach unten. Die Abteilungsleitung braucht keine neuen Scouting-Berichte und Scores, das gehört
   zur Seniorenabteilung und zur Kaderentwicklung.“
   Ordnung für alle Rollen, von oben nach unten:
     1. Wartet auf dich   dringend und wichtig: offene Fragen, Freigaben, überfällige To-dos, eigene Einsätze
     2. Als Nächstes      wichtig mit Termin: nächste Termine, das nächste Spiel, der eigene Spieltag
     3. Deine Bereiche    die häufigsten Wege (die Liste aus svm58.js)
     4. Im Blick          wichtig, aber nicht dringend: eigene Aufgaben, Hinweise, Stand der Mannschaft
     5. darunter          erste Schritte, App aufs Handy, lange Listen zum Aufklappen
   Was eine Rolle nicht braucht, steht nicht auf ihrer Startseite (HZ_SICHT, „weg“). Es bleibt über die Bereiche erreichbar.
   Die Karten bauen weiter die Module, die sie schon immer gebaut haben. Diese Datei ordnet sie nur und blendet aus: Sie fasst keine
   Karte an und verschiebt nichts in andere Behälter, damit die Module ihre Karten weiter finden. Neue Karten, die hier noch niemand
   kennt, bleiben sichtbar (unter „Im Blick“), bis sie einen Platz bekommen.
   ===================================================================== */
const HZ = { beob:null, t:null, laeuft:false };
const HZ_TITEL = { a:'Aufgaben', b:'Termine', d:'Im Verein' };
const HZ_LISTEN = ['htFeedBtn', 'vrHome', 'homeTiles', 'homeKand', 'svAct', 'homeCrm', 'homeFocus', 'homeWechsel', 'homeGems', 'homePress'];   // Scouting, Radar, Kader
// Je Sicht: welche Karte in welche Gruppe gehört (in dieser Reihenfolge) und was gar nicht auf die Startseite gehört.
// Ausgeblendet wird nur, was für die Sicht klar nicht auf die Startseite gehört. Karten, die es nur gibt, wenn sie die Person selbst betreffen
// (eigene To-dos, eigene Einsätze, das eigene Spielerkonto, eigene Mannschaften), blendet keine Sicht aus.
const HZ_SICHT = {
  leitung: { a:['zgHome', 'ssHome', 'frKarte', 'shHome', 'prioHeute', 'sc2Home', 'svRemind', 'e95Karte'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'svCockpit', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['trHome', 'kbHome'], listen:false },   // To-dos gleich unter der Begrüßung (Vorstand, 04.11.2026)
  bereich: { a:['frKarte', 'shHome', 'prioHeute', 'sc2Home', 'svRemind', 'e95Karte'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'kbHome'], listen:false },
  planer:  { a:['frKarte', 'svRemind', 'prioHeute', 'e95Karte', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svCockpit', 'sc2Home', 'ogHome', 'trHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true },
  trainer: { a:['frKarte', 'svRemind', 'e95Karte', 'sc2Home', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['trHome', 'svCockpit', 'ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true },
  jugend:  { a:['frKarte', 'svRemind', 'e95Karte', 'prioHeute', 'sc2Home', 'shHome'], b:['szHome', 'kalHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svrMeine', 'ogHome', 'sk96Karte'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'kbHome', 'spHome'], listen:false },
  spieler: { a:['frKarte', 'e95Karte', 'svRemind', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['sk96Karte', 'ogHome', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'sc2Home'], listen:false },
  helfer:  { a:['frKarte', 'e95Karte', 'svRemind', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'sc2Home', 'kbHome', 'spHome'], listen:false },
  gast:    { a:['frKarte', 'shHome', 'e95Karte', 'svRemind', 'prioHeute'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svCockpit', 'sc2Home', 'ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true } };

// Wer Scouting oder Kader leitet, vertritt oder dort mithilft (Funktion im Bereich), sieht die Startseite der Kaderplanung
function hzKaderFunktion(){ try{ return ((typeof FR100 !== 'undefined' && FR100.ich) || []).some(x => x && x.stufe && x.stufe !== 'aus' && /^(scouting|kader)(:|$)/.test(x.bereich || '')); }catch(e){ return false; } }
function hzSicht(){ const r = svRole(); if(r === 'admin' || r === 'vorstand') return 'leitung'; if(HZ_SICHT[r]) return r;
  try{ if(r === 'viewer' && hzKaderFunktion()) return 'planer'; if(r === 'viewer' && window.__SV_ROLLE_T) return 'bereich'; }catch(e){} return 'gast'; }
// Wer in der Abteilungsleitung auch mit Scouting und Kader arbeitet, holt sich beides selbst auf die Startseite zurück
function hzScoutDarf(){ try{ return hzSicht() === 'leitung' && svTabAllowed('scout'); }catch(e){ return false; } }
function hzScoutAn(){ try{ return hzScoutDarf() && localStorage.getItem('sv_hz_scout') === '1'; }catch(e){ return false; } }
function hzPlan(){ const k = hzSicht(), S = HZ_SICHT[k]; if(!hzScoutAn()) return Object.assign({ k }, S);
  return { k, a:S.a, b:S.b, c:S.c, d:[...new Set(S.d.concat(['svCockpit', 'trHome']))], e:S.e, weg:S.weg.filter(i => !['svCockpit', 'trHome'].includes(i)), listen:true, scout:true }; }

// Hinweise im Cockpit: Die Leitung bekommt nur die aus dieser Liste. Raus sind damit Radar, Kandidaten, Bindungsrisiko, Verletzte,
// Spielergespräche, Bedarf und offene Abstimmungen: Das gehört zur Kaderplanung und zum Trainerteam.
// Ein neuer Hinweis, den die Leitung sehen soll, muss hier eingetragen werden, sonst sieht sie ihn nicht.
const HZ_HINWEIS_LEITUNG = [/^⚠️ Co-Trainer: auffällige Nutzung/, /seit 14\+ Tagen nicht in der App/,          // Nutzung der App
  /^Form:/, /^🎉/, /^(Sieg|Remis|Niederlage):/, /^[^:]{2,12}: (gegen|bei) /,                                     // Ergebnis, nächstes Spiel, Jubiläen
  /noch nie geholfen/];                                                                                           // Helfer
function hzHinweisFuerLeitung(x){ const t = (x && x.t) || ''; if(HZ_HINWEIS_LEITUNG.some(re => re.test(t))) return true;
  try{ if(/^Kasse:/.test(t)) return !!(typeof KB !== 'undefined' && KB.ich && KB.ich.kassenwart); }catch(e){} return false; }
if(typeof svInsights === 'function'){ const _i = svInsights; svInsights = function(){ const L = _i.apply(this, arguments);
  try{ if(hzSicht() === 'leitung' && !hzScoutAn()) return L.filter(hzHinweisFuerLeitung); }catch(e){} return L; }; }

// „Deine Bereiche“: Das Spielerkonto steht nur bei denen vorn, die selbst spielen oder trainieren. Alle anderen finden es am Ende der Liste.
if(typeof htZiele === 'function'){ const _z = htZiele; htZiele = function(){ const Z = _z.apply(this, arguments);
  try{ const k = hzSicht(), i = Z.indexOf('spielerkonto'); if(i >= 0 && k !== 'spieler' && !(typeof MT100 !== 'undefined' && MT100.d && MT100.d.ok)){ Z.splice(i, 1); Z.push('spielerkonto'); }   /* seit 0.99.39 auch beim Trainer hinten: Für ihn steht die Mannschaft vorn (Rollenkatalog 3.2), außer er spielt selbst */ }catch(e){} return Z; }; }

// Karte „Neue Meldungen“: Sie zählte bisher alles Ungelesene, auch Radar, Scouting und Trainings-Scores. Die Leitung bekommt dort nur noch,
// was sie betrifft (Organisation, Zugänge, Partner, System), das Trainerteam alles außer Scouting. Die Meldungen selbst bleiben, wo sie sind (Glocke).
const HZ_MELD_AUS = { leitung:/^(scout_|radar|training|kontakte|brief)/, trainer:/^(scout_|radar|kontakte)/ };
if(typeof sc2HomeCard === 'function' && typeof SC2 !== 'undefined'){ const _m = sc2HomeCard; sc2HomeCard = function(){ let re = null; try{ re = hzScoutAn() ? null : HZ_MELD_AUS[hzSicht()]; }catch(e){}
  if(!re) return _m.apply(this, arguments); const alle = SC2.meld; SC2.meld = alle.filter(m => !re.test(m.art || ''));
  try{ return _m.apply(this, arguments); } finally { SC2.meld = alle; } }; }

function hzDa(el){ if(!el || el.hasAttribute('data-hz-weg')) return false; if(el.hidden || el.style.display === 'none') return false; if(!el.childElementCount && !(el.textContent || '').trim()) return false;
  return true; }
function hzStill(el){ if(!el) return false; if(el.id === 'sptHome') return /Gerade kein Heimspiel/.test(el.textContent || '');
  if(el.id === 'prioHeute') return !!el.querySelector('.prio-hl > .prio-hin');   // To-dos: nichts fällig
  return false; }
// Umgekehrt: Eine Karte aus „Im Blick“, auf der gerade etwas offen ist, gehört nach oben. Spielerkonto: offene Strafen oder ein Einspruch, den man entscheiden muss.
function hzDringt(el){ if(!el) return false;
  try{ if(el.id === 'sk96Karte' && typeof SK96 !== 'undefined' && SK96.d){ const d = SK96.d; return !!((d.ich && d.offen && +d.offen.eur > 0) || (d.pruefer && +d.einsprueche_offen)); } }catch(e){}
  return false; }
function hzTitel(home, z, text, ruhig){ let t = home.querySelector(':scope > .hz-k[data-hz="' + z + '"]');
  if(!t){ t = document.createElement('h2'); t.className = 'hz-k'; t.dataset.hz = z; }
  if(t.textContent !== text) t.textContent = text; t.classList.toggle('ruhig', !!ruhig); return t; }

// Filtert nur bereits freigegebene Karten. Die Leitung behält ihre Verwaltungsaufgaben in Orga.
// Nur Tageswerte im Speicher der geöffneten Ansicht, niemals in Profil oder Teamdaten.
function hzBewegung(row,uid){
  const box=document.createElement('section');
  box.className='hz-week';box.setAttribute('aria-label','Deine Bewegung');
  const cap=window.Capacitor,os=cap?.getPlatform?.();
  const native=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
  if(!native||!['ios','android'].includes(os))return;
  const source=os==='ios'?'Apple Health':'Health Connect';
  const drawer=document.createElement('details'),head=document.createElement('summary');
  drawer.className='hz-sync';head.textContent=source;drawer.append(head,box);
  row.append(drawer);row.hzSync=drawer;
  const autoKey='sv-step-refresh:'+uid;
  const auto=document.createElement('label');
  auto.className='hz-auto';
  auto.innerHTML='<input type="checkbox">Schritte beim Öffnen dieser Ansicht aktualisieren';
  const opt=auto.firstChild;
  try{opt.checked=localStorage.getItem(autoKey)==='1'}catch{}
  auto.hidden=!opt.checked;drawer.append(auto);
  opt.onchange=()=>{
    if(!current())return;
    try{
      if(opt.checked)localStorage.setItem(autoKey,'1');
      else localStorage.removeItem(autoKey);
    }catch{opt.checked=false;box.querySelector('[role=status]').textContent='Einstellung konnte nicht gespeichert werden.'}
    if(!opt.checked)reset();
  };
  drawer.refresh=()=>{
    if(!current()||!drawer.open||document.hidden||!opt.checked||!drawer.getClientRects().length)return;
    if(box.querySelector('input,button:disabled'))return;
    reset();void read(true);
  };
  drawer.ontoggle=()=>{if(!drawer.open)reset();else drawer.refresh()};
  const fmt=n=>n.toLocaleString('de-DE');
  const current=()=>!window.__svbcOut&&box.isConnected&&SVU?.id===uid&&HZ.bereichUid===uid;
  let seq=0,days=[],values=[];
  const goalKey='sv-step-goal:'+uid;
  function savedGoal(){
    try{const n=Number(localStorage.getItem(goalKey));return Number.isSafeInteger(n)&&n>0&&n<=200000?n:null;}
    catch{return null;}
  }
  let goal=null,selected=6,stamp='';
  function reset(){
    seq++;box.manualRequest=null;goal=savedGoal();selected=6;stamp='';
    days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i-6);return d});
    values=Array(7).fill(null);
    box.innerHTML=(goal?'<button data-goal>Tagesziel '+fmt(goal)+' bearbeiten</button>':'')+
      '<div class="hz-actions"><button data-read>Schritte abrufen</button></div><small>Letzte sieben Tage · nur auf diesem Gerät</small><p role="status"></p>';
  }
  box.clearWeek=reset;
  reset();
  function draw(i){
    const value=values[i],max=Math.max(1,...values.filter(Number.isFinite));
    const label=j=>days[j].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
    selected=i;
    const full=values.slice(0,6).filter((v,j)=>j!==i&&Number.isFinite(v));
    const avg=full.length>=3?Math.round(full.reduce((a,b)=>a+b,0)/full.length):null;
    const delta=value-avg;
    const insight=value==null?'Für diesen Tag fehlt ein Eintrag. Er zählt nicht als null Schritte.':
      avg===null?'Vergleich ab drei weiteren vergangenen Tagen mit Messwerten.':
      'Ø '+fmt(avg)+' Schritte an '+full.length+' '+(i===6?'vergangenen':'anderen vergangenen')+' Tagen. '+
      (delta===0?'Genau im Schnitt.':i===6&&delta<0?'Der Tag läuft noch.':fmt(Math.abs(delta))+' '+(delta>0?'mehr.':'weniger.'));
    const pct=goal&&value!=null?Math.floor(value*100/goal):null;
    const ring=pct==null?'':'<div class="hz-progress" role="img" aria-label="'+fmt(value)+' von '+fmt(goal)+' Schritten">'+
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="'+Math.min(100,value*100/goal)+' 100"/></svg>'+
      '<b>'+(pct>999?'999+':pct)+'%</b></div>';
    const total=values.reduce((sum,n)=>sum+(n??0),0),count=values.filter(Number.isFinite).length;
    box.innerHTML='<div class="hz-score"><div><h3>'+(i===6?'Heute':label(i))+' · Schritte</h3><strong aria-live="polite">'+(value==null?'Kein Wert':fmt(value))+'</strong>'+
      '<button data-goal>'+(goal?'Tagesziel '+fmt(goal):'Tagesziel setzen')+'</button></div>'+ring+'</div>'+
      '<div class="hz-bars">'+days.map((d,j)=>'<button data-day="'+j+'" aria-pressed="'+(j===i)+'" aria-label="'+label(j)+', '+(values[j]==null?'kein Wert':fmt(values[j])+' Schritte')+'"><i class="'+(values[j]==null?'gap':'')+'" style="height:'+(values[j]==null?0:Math.max(3,Math.round(85*values[j]/max)))+'px"></i>'+d.toLocaleDateString('de-DE',{weekday:'short'}).replace('.','')+'</button>').join('')+'</div>'+
      '<p>'+insight+'</p><small>'+fmt(total)+' Schritte · '+count+' von 7 Tagen erfasst<br>'+(source+' · Stand '+stamp)+' · Nur auf diesem Gerät</small><div class="hz-actions"><button data-read>Aktualisieren</button><button data-clear>Anzeige leeren</button></div><p role="status"></p>';

  }
  box.onclick=async e=>{
    const b=e.target.closest('button');if(!b||!current())return;
    if(new Date().toDateString()!==days[6].toDateString()){reset();return;}
    if(b.hasAttribute('data-goal')){
      box.innerHTML='<h3>Dein Tagesziel</h3><label>Schritte pro Tag<input type="number" inputmode="numeric" min="1" max="200000" required></label><small>Gilt zum Vergleich für alle sieben Tage.</small><label class="hz-remember"><input type="checkbox" '+(savedGoal()?'checked':'')+'>Ziel auf diesem Gerät merken</label><small>Schrittwerte werden dabei nicht gespeichert.</small><div class="hz-actions"><button data-apply>Übernehmen</button><button data-cancel>Abbrechen</button>'+(goal?'<button data-unset>Ziel entfernen</button>':'')+'</div>';
      const input=box.querySelector('input');input.value=goal??'';input.focus();return;
    }
    if(b.matches('[data-apply],[data-unset],[data-cancel]')){
      const input=box.querySelector('input');
      if(b.hasAttribute('data-apply')){
        if(!input.reportValidity())return;
        goal=input.valueAsNumber;
      }else if(b.hasAttribute('data-unset'))goal=null;
      if(!b.hasAttribute('data-cancel')){
        try{
          if(goal&&box.querySelector('[type=checkbox]').checked)localStorage.setItem(goalKey,String(goal));
          else localStorage.removeItem(goalKey);
        }catch{box.querySelector('small').textContent='Speicher nicht verfügbar. Bitte prüfe die Geräteeinstellungen.';return;}
      }
      if(values.some(Number.isFinite))draw(selected);else reset();
      box.querySelector('[data-goal]')?.focus({preventScroll:true});return;
    }
    if(b.hasAttribute('data-clear'))return reset();
    if(b.hasAttribute('data-day')){
      draw(+b.dataset.day);
      box.querySelector('[aria-pressed=true]').focus({preventScroll:true});return;
    }
    if(!b.hasAttribute('data-read')||!native)return;
    await read(false);
  };
  async function read(silent){
    const ticket=++seq;
    box.manualRequest=silent?null:ticket;
    box.querySelectorAll('button').forEach(x=>x.disabled=true);
    box.querySelector('[role=status]').textContent='Schritte werden gelesen …';
    try{
      const data=silent?await native.refreshWeek({account:uid}):await native.week({account:uid});
      if(!current()||seq!==ticket)return;
      if(data.start!==days[0].getTime()||data.days?.length!==7||!data.days.every(v=>v===null||(Number.isSafeInteger(v)&&v>=0)))throw Error();
      if(!data.days.some(Number.isFinite))throw Error();
      stamp=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
      box.manualRequest=null;
      if(document.hidden||!drawer.open){reset();return}
      values=data.days;auto.hidden=false;draw(6);
    }catch(err){
      if(!current()||seq!==ticket)return;
      reset();box.querySelector('[role=status]').textContent=fwZugriffHinweis(os,err,'Schritte');
    }
  };
}
document.addEventListener('visibilitychange',()=>{
  for(const d of document.querySelectorAll('.hz-sync[open]')){
    const box=d.querySelector('.hz-week');
    if(document.hidden){if(!box?.manualRequest)box?.clearWeek?.()}
    else d.refresh?.();
  }
});
async function hzFoto(row,uid,onboarding=false){
  if(typeof SVB==='undefined'||!SVB?.sb)return;
  const valid=()=>!window.__svbcOut&&row.isConnected&&SVU?.id===uid&&(onboarding||HZ.bereichUid===uid);
  const target=document.createElement('div');target.className='hz-photo';row.append(target);
  const show=data=>{
    if(!valid()||!data)return;
    target.replaceChildren();
    if(data.foto){
      if(typeof svEigenBild==='function')svEigenBild(uid,data.foto);
      const img=new Image();img.alt='Dein Spielerfoto';img.src=data.foto;
      const host=row.classList.contains('konto-foto')?row.parentElement.querySelector('.konto-bild'):onboarding?target:row.parentElement.querySelector(':scope > div:first-child');
      if(!host)return;
      host.querySelector('.hz-portrait')?.remove();host.append(img);img.className='hz-portrait';
      if(data.privat&&row.classList.contains('konto-foto')){
        const toggle=document.createElement('button');toggle.type='button';
        const sync=async an=>{
          toggle.disabled=true;
          try{
            const r=await SVB.sb.rpc('kontofoto_online',{p_an:an});
            if(!valid()||r.error||typeof r.data!=='boolean')throw Error();
            toggle.setAttribute('aria-pressed',String(r.data));
            toggle.textContent=r.data?'Online-Foto ausblenden':'Foto mit Kurzname für alle Vereinskonten außer Jugendspielern anzeigen';
            toggle.onclick=()=>sync(!r.data);
          }catch{toggle.textContent='Sichtbarkeit erneut prüfen';toggle.onclick=()=>sync(null)}
          finally{toggle.disabled=false}
        };
        target.append(toggle);sync(null);
      }
      if(!data.privat||!row.classList.contains('konto-foto'))return;
    }
    const add=document.createElement('button');add.dataset.fotoWahl='';add.textContent=data.foto?'Profilbild ändern':'+ Profilbild hinzufügen';target.prepend(add);
    function open(){
      if(!valid())return;
      const dlg=document.createElement('dialog');dlg.className='hz-photo-dialog';dlg.setAttribute('aria-label','Dein Spielerfoto');
      dlg.innerHTML='<h2>Dein Spielerfoto</h2><p>Dein Foto erscheint im Spielerprofil, im Team und in der Online-Liste deines Teams und der berechtigten Vereinsleitung. Vor einer Veröffentlichung fragen wir dich.</p><input aria-label="Foto auswählen" type="file" accept="image/jpeg,image/png,image/webp"><img hidden tabindex="0" alt="Ausschnitt"><div class="hz-crop" hidden>Bild verschieben und zoomen<input aria-label="Zoom" type="range" min="1" max="3" step=".05" value="1"></div><p role="status"></p><div class="hz-actions"><button disabled>Foto speichern</button><button>Später</button></div>';
      if(data.privat){
        dlg.setAttribute('aria-label','Dein Kontofoto');
        dlg.querySelector('h2').textContent='Dein Kontofoto';
        dlg.querySelector('p').textContent='Dein Bild bleibt zunächst privat. Unter „Mein Konto“ kannst du es für die Online-Liste freigeben oder wieder ausblenden.';
      }
      target.append(dlg);dlg.onclose=()=>{dlg.remove();if(valid()&&add.isConnected)add.focus({preventScroll:true})};dlg.showModal();
      const f=dlg.querySelector('input'),img=dlg.querySelector('img'),msg=dlg.querySelector('[role=status]'),[save,later]=dlg.querySelectorAll('button');
      const crop=dlg.querySelector('.hz-crop'),zoom=crop.querySelector('input');
      let source,x,y,drag;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=320;
      function draw(dx=0,dy=0){
        if(!source||f.disabled)return;
        const w=source.naturalWidth,h=source.naturalHeight,size=Math.min(w,h)/Number(zoom.value);
        x=Math.max(size/2,Math.min(w-size/2,x-dx*size));
        y=Math.max(size/2,Math.min(h-size/2,y-dy*size));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#19201f';ctx.fillRect(0,0,320,320);
        ctx.drawImage(source,x-size/2,y-size/2,size,size,0,0,320,320);
        let q=.9,url=canvas.toDataURL('image/jpeg',q);
        while(url.length>150000&&q>.4)url=canvas.toDataURL('image/jpeg',q-=.1);
        img.src=url;save.disabled=url.length>150000;
        msg.textContent=save.disabled?'Wähle ein weniger detailreiches Foto.':'';
      }
      zoom.oninput=()=>draw();img.draggable=false;
      img.onpointerdown=e=>{img.setPointerCapture(e.pointerId);drag=e};
      img.onlostpointercapture=()=>drag=null;
      img.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){
        draw((e.clientX-drag.clientX)/img.clientWidth,(e.clientY-drag.clientY)/img.clientHeight);drag=e;
      }};
      img.onkeydown=e=>{
        const dir={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key];
        if(dir){e.preventDefault();draw(...dir)}
      };
      later.onclick=()=>dlg.close();
      f.onchange=async()=>{
        source=drag=null;save.disabled=true;img.hidden=crop.hidden=true;
        const file=f.files[0];if(!file)return;
        if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){msg.textContent='Bitte JPG, PNG oder WebP bis 12 MB wählen.';return;}
        const url=URL.createObjectURL(file);
        try{
          const pic=new Image();pic.src=url;await pic.decode();
          if(!valid()||!dlg.open||file!==f.files[0])return;
          source=pic;zoom.value='1';x=pic.naturalWidth/2;y=pic.naturalHeight/2;
          draw();img.hidden=crop.hidden=false;
        }catch{if(file===f.files[0])msg.textContent='Dieses Bild lässt sich nicht öffnen.'}
        finally{URL.revokeObjectURL(url)}
      };
      save.onclick=async()=>{
        if(!valid()||img.hidden)return;
        save.disabled=f.disabled=zoom.disabled=true;add.disabled=true;later.textContent='Schließen';msg.textContent='Foto wird gespeichert …';
        try{
          const r=data.privat&&data.foto
            ?await SVB.sb.rpc('kontofoto_wechseln',{p_foto:img.src,p_bisher:data.foto})
            :await SVB.sb.rpc(data.privat?'mein_kontofoto':'mein_vereinsfoto',{p_foto:img.src});
          if(!valid())return;
          if(data.foto&&!r.error&&!r.data){msg.textContent='Das Foto hat sich geändert. Öffne dein Konto erneut.';add.disabled=false;return}
          if(r.error||!r.data?.foto)throw Error();
          dlg.close();show(r.data);
        }catch{add.disabled=false;later.textContent='Später';save.disabled=f.disabled=zoom.disabled=false;msg.textContent='Speichern nicht möglich. Bitte erneut versuchen.';}
      };
    }
    add.onclick=open;
  };
  try{let r=await SVB.sb.rpc('mein_vereinsfoto');
    if(onboarding&&valid()&&!r.error&&!r.data&&!SVU.jugend_spieler)r=await SVB.sb.rpc('mein_kontofoto');
    if(!r.error)show(r.data);}catch{}
}
// Ausschließlich die bereits freigegebene Liste der vereinfachten Spieleransicht.
function hzTag(row,home,minimal){
  let strip=row.querySelector('.hz-day');
  const question=home.querySelector(':scope > #frKarte');
  const count=hzDa(question)?question.querySelectorAll('[data-fr]').length:0;
  let next=null;
  if(minimal&&typeof min153Liste==='function'&&typeof kalDetail==='function'){
    const now=new Date().toTimeString().slice(0,5);
    next=min153Liste().find(x=>!x.erg&&(x.d>kalHeute()||
      (x.d===kalHeute()&&(!x.z||String(x.z).slice(0,5)>=now))));
  }
  if(!next&&!count){strip?.remove();return;}
  if(!strip){
    strip=document.createElement('div');strip.className='hz-day';
    row.querySelector('.hz-switch').after(strip);
  }
  const title=next&&(next.k==='spiel'?(next.heim===false?'Bei ':'Gegen ')+(next.gegner||'Gegner offen'):next.t||'Termin');
  const when=next&&[kalRel(next.d)||kalLang(next.d),next.z?next.z+' Uhr':''].filter(Boolean).join(' · ');
  const key=JSON.stringify([next?.id,title,when,count]);
  if(strip.dataset.state===key)return;
  strip.dataset.state=key;strip.replaceChildren();
  function link(top,main,action){
    const button=document.createElement('button'),small=document.createElement('small'),strong=document.createElement('b');
    button.type='button';small.textContent=top;strong.textContent=main;
    button.append(small,strong);button.onclick=action;strip.append(button);
  }
  if(next)link(when,title,()=>kalDetail(String(next.id)));
  if(count)link(count===1?'Eine offene Frage':count+' offene Fragen','Antworten',()=>{
    row.querySelector('[data-bereich=orga]').click();
    const card=home.querySelector(':scope > #frKarte');
    card?.scrollIntoView({block:'center'});
    card?.querySelector('button')?.focus({preventScroll:true});
  });
}
function hzEquipment(home,uid){
  const card=document.createElement('details');
  card.className='hz-gear';
  const shop='https://www.11teamsports.com/de-de/clubshop/sv-bsc-moerlenbach/';
  card.innerHTML=`<summary><small>11teamsports</small><strong>Equipment</strong><span>Mindestens 15 % auf die UVP</span><b>Zum Shop</b></summary>
    <dialog class="hz-club" aria-labelledby="hzClubTitle">
      <div class="hz-shop">
        <header><button type="button" data-zurueck autofocus>‹ Zurück</button><span>11teamsports</span></header>
        <h2 id="hzClubTitle">Equipment</h2>
        <div data-sortiment hidden>
          <a class="hz-shopcard" data-shop href="${shop}" target="_blank" rel="noopener noreferrer"><img src="kit/clubshop-stadion.webp" alt=""><span><small>11teamsports</small>Clubshop</span><b aria-hidden="true">↗</b></a>
          <a class="hz-shopcard hz-drop" data-kollektion href="${shop}merlebaescher-jungs-lifestyle-collection/" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="kit/lifestyle-stadion.webp" alt=""><span><small>Merlebäscher Jungs &amp; Mädels</small>Lifestyle</span><b aria-hidden="true">↗</b></a>
          <button type="button" data-aendern>Clubstatus ändern</button>
        </div>
        <section data-frage hidden>
          <div class="hz-fragebild"></div>
          <h3>Bist du schon beim SV/BSC Clubshop registriert?</h3>
          <p>Nur mit deinem verknüpften 11teamsports-Konto zählt dein Einkauf für den Verein.</p>
          <div data-antwort><button type="button" value="ja">Ja</button><button type="button" value="nein">Noch nicht</button></div>
          <small>Deine Angabe sehen die Vereinsadmins.</small>
        </section>
        <section data-hilfe hidden>
          <h3>So trittst du dem SV/BSC bei</h3>
          <ol><li>Öffne den Vereinslink und melde dich bei 11teamsports an. Neu dabei? Erstelle dort ein Konto.<div data-link></div></li>
          <li>Bestätige den Beitritt zum SV/BSC.<div data-beitritt role="status"></div></li>
          <li>Prüfe in deinem Konto, ob der SV/BSC Mörlenbach als dein Club angezeigt wird.</li></ol>
          <button type="button" data-fertig>Ich bin jetzt verbunden</button>
          <small>Vereinsadmins sehen deine Antwort, ob du den Link angetippt und ob du den Code kopiert hast.</small>
        </section>
        <p data-meldung role="status"></p>
        <div data-liste hidden><button type="button" aria-expanded="false">Clubstatus im Team</button><div></div></div>
      </div>
    </dialog>`;
  const page=card.querySelector('dialog'),entry=card.querySelector('summary');
  entry.setAttribute('aria-haspopup','dialog');
  const el=k=>page.querySelector('[data-'+k+']');
  let generation=0;
  let lifestyle=false;
  function showAnswer(value){
    const connected=value===true;
    el('sortiment').hidden=!connected;
    el('frage').hidden=value!==null;
    el('hilfe').hidden=value!==false;
    el('liste').hidden=!connected||SVU.role!=='admin';
    el('liste').querySelector('button').setAttribute('aria-expanded','false');
    el('liste').querySelector('div').replaceChildren();
    el('sortiment').classList.toggle('hz-first-drop',lifestyle);
    seq++;target.replaceChildren();el('link').replaceChildren();
    if(value===false)load();
    page.scrollTop=0;
  }
  async function record(step){
    if(!valid())return;
    try{
      const {error}=await SVB.sb.rpc('clubshop_schritt',{p_schritt:step});
      if(error)throw error;
    }catch{if(valid())el('meldung').textContent='Der Schritt konnte nicht gespeichert werden.'}
  }
  async function status(value=null){
    const token=++generation;
    const buttons=page.querySelectorAll('[data-antwort] button,[data-fertig]');
    buttons.forEach(b=>b.disabled=true);
    el('meldung').textContent=value===null?'Clubstatus wird geladen …':'';
    if(value!==null)showAnswer(value);
    try{
      const {data,error}=await SVB.sb.rpc('clubshop_status',{p_antwort:value});
      if(!valid()||generation!==token)return;
      if(error||!(data===null||typeof data==='boolean')||(value!==null&&data!==value))throw Error();
      if(value===null){el('meldung').textContent='';showAnswer(data)}
    }catch{
      if(valid()&&generation===token){
        if(value===null)showAnswer(null);
        el('meldung').textContent=value===null?'Status gerade nicht verfügbar.':'Deine Auswahl gilt nur für diesen Besuch. Speichern fehlgeschlagen.';
      }
    }finally{if(generation===token)buttons.forEach(b=>b.disabled=false)}
  }
  el('liste').querySelector('button').onclick=async e=>{
    if(!valid()||SVU.role!=='admin')return;
    const open=e.currentTarget.getAttribute('aria-expanded')!=='true';
    e.currentTarget.setAttribute('aria-expanded',String(open));
    generation++;
    if(!open){el('liste').querySelector('div').replaceChildren();return}
    const area=el('liste').querySelector('div'),token=generation;
    area.textContent='Wird geladen …';
    try{
      const {data,error}=await SVB.sb.rpc('clubshop_uebersicht');
      if(!valid()||token!==generation||SVU.role!=='admin')return;
      if(error||!Array.isArray(data))throw Error();
      area.replaceChildren();
      for(const row of data){
        const line=document.createElement('p');
        line.textContent=row.name+' · '+row.team+' · '+(row.verbunden===true?'Verbunden':row.verbunden===false?'Noch nicht':'Keine Angabe');
        if(row.kopiert)line.textContent+=' · Code kopiert';
        if(row.link)line.textContent+=' · Link angetippt';
        area.append(line);
      }
    }catch{if(valid()&&token===generation)area.textContent='Übersicht nicht verfügbar.'}
  };
  el('antwort').onclick=e=>{if(valid()&&e.target.matches('button'))status(e.target.value==='ja')};
  el('aendern').onclick=()=>{generation++;showAnswer(null);el('meldung').textContent='';el('antwort').querySelectorAll('button').forEach(b=>b.disabled=false)};
  el('fertig').onclick=()=>{if(valid())status(true)};
  el('zurueck').onclick=()=>{if(!el('hilfe').hidden)el('aendern').click();else page.close()};
  card.openDrop=()=>{lifestyle=true;el('sortiment').classList.add('hz-first-drop');card.open=true};
  page.onclose=()=>{
    card.open=false;lifestyle=false;seq++;generation++;el('link').replaceChildren();target.replaceChildren();el('liste').querySelector('div').replaceChildren();
    if(card.isConnected&&SVU?.id===uid)entry.focus({preventScroll:true});
  };
  const target=card.querySelector('[data-beitritt]');
  let seq=0;
  const valid=()=>!window.__svbcOut&&card.isConnected&&card.open&&SVU?.id===uid&&HZ.bereichUid===uid&&home.dataset.bereich==='gesundheit';
  async function load(){
    const n=++seq;target.replaceChildren();
    if(!valid())return;
    target.textContent='Vereinslink wird geladen …';
    try{
      const view=HZ.view;
      const {data,error}=view?.ready&&view.uid===uid&&SVU.role==='admin'&&view.elf
        ?{data:{ok:true,elf:view.elf}}:await SVB.sb.rpc('onboarding_laden');
      if(!valid()||seq!==n)return;
      if(error||!data?.ok)throw Error();
      const {code,link}=data.elf||{};
      const direct=typeof link==='string'&&/^https:\/\/(?:www\.)?11teamsports\.com\/de-de\/l\/join-club\?club=[a-f0-9]{32}$/i.test(link);
      const manual=typeof code==='string'&&/^[A-Za-z0-9 _.-]{3,40}$/.test(code);
      if(!direct&&!manual)throw Error();
      target.innerHTML=direct?'<a target="_blank" rel="noopener noreferrer">Dem SV/BSC beitreten</a>':'';
      if(direct){target.firstChild.href=link;target.firstChild.onclick=()=>record('link');el('link').replaceChildren(target.firstChild)}else{el('link').innerHTML='<a href="'+shop+'" target="_blank" rel="noopener noreferrer">11teamsports öffnen ↗</a>'}
      if(manual){
        const p=document.createElement('p'),btn=document.createElement('button');
        p.textContent=(direct?'Oder in deinem Konto':'In deinem Konto')+' „Club beitreten“ wählen und den Code einfügen.';
        btn.type='button';btn.textContent=code+' · Kopieren';
        btn.onclick=async()=>{
          if(!valid()||seq!==n)return;
          try{await navigator.clipboard.writeText(code);if(!valid()||seq!==n)return;btn.textContent=code+' · Kopiert';record('kopiert')}
          catch{btn.textContent=code+' · Bitte abschreiben'}
        };
        target.append(p,btn);
      }
    }catch{
      if(!valid()||seq!==n)return;
      target.innerHTML='<b>Vereinslink nicht verfügbar</b><p>Bitte warte mit der ersten Bestellung, bis dein Konto verbunden ist.</p><button type="button">Erneut versuchen</button>';
      target.querySelector('button').onclick=load;
    }
  }
  /* Rückkehr aus dem Clubshop (Albert, 19.12.2026): Nach „Zurück“ aus 11teamsports stand das Fenster am Handy
     als dunkler Block über der Startseite, ohne Inhalt, und sperrte die App. Kommt die App wieder in den
     Vordergrund oder wird die Seite aus dem Verlauf geholt, wird das Fenster neu aufgebaut und der Stand neu geladen. */
  let weg=false;
  const neuAufbauen=()=>{
    if(!card.isConnected){document.removeEventListener('visibilitychange',sicht);removeEventListener('pageshow',zurueck);return}
    if(!page.open)return;
    page.close();
    requestAnimationFrame(()=>{if(card.isConnected&&SVU?.id===uid&&!window.__svbcOut)card.open=true});
  };
  const sicht=()=>{
    if(document.visibilityState==='hidden'){weg=!!page.open;return}
    if(weg){weg=false;neuAufbauen()}
  };
  const zurueck=e=>{if(e.persisted)neuAufbauen()};
  document.addEventListener('visibilitychange',sicht);
  addEventListener('pageshow',zurueck);
  card.ontoggle=()=>{
    if(!valid()){if(page.open)page.close();return}
    if(!page.open){for(const k of ['sortiment','frage','hilfe','liste'])el(k).hidden=true;
      page.showModal();page.scrollTop=0;status()}
  };
  return card;
}
function hzPartnerIntro(){
 const previous=document.querySelector('.hz-intro');
 if(previous)previous.finishIntro?previous.finishIntro():previous.remove();
 const box=document.createElement('div');
 box.className='hz-intro';
 box.setAttribute('aria-hidden','true');
 box.innerHTML='<div class="hz-orbit"><img alt="" src="partner/fitinn-logo.png"></div><span>Gesundheitspartner des<br><b>SV/BSC Mörlenbach</b></span>';
 const img=box.querySelector('img');
 const events=new AbortController();
 let timeout;
 const finish=box.finishIntro=()=>{
  events.abort();clearTimeout(timeout);box.remove();
 };
 // Die erste Eingabe bleibt beim Training. Ein verspätetes Logo darf es nicht wieder verdecken.
 for(const type of ['pointerdown','keydown','wheel','pagehide']){
  window.addEventListener(type,finish,{capture:true,passive:true,signal:events.signal});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},{signal:events.signal});
 img.onerror=finish;
 document.body.append(box);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let begun;
 // Mittelpunkt des weißen Punkts im Original mit 273 × 273 Pixeln.
 function reveal(now){
  if(!box.isConnected||reduce)return;
  const rect=img.getBoundingClientRect(),screen=box.getBoundingClientRect();
  const x=rect.left-screen.left+rect.width*139/273,y=rect.top-screen.top+rect.height*126/273;
  const dot=rect.width*26/273;
  const limit=Math.hypot(Math.max(x,screen.width-x),Math.max(y,screen.height-y))+4;
  const rim=document.createElement('i');rim.className='hz-iris';
  rim.style.left=x+'px';rim.style.top=y+'px';box.append(rim);
  function open(time){
   if(!box.isConnected)return;
   const duration=Math.max(1,Math.min(180,begun+900-now));
   const t=Math.min(1,Math.max(0,(time-now)/duration));
   box.querySelector('span').style.opacity=String(Math.max(0,1-t*1.6));
   const r=t<.18?dot*t/.18:dot+(limit-dot)*Math.pow((t-.18)/.82,1.8);
   const mask='radial-gradient(circle at '+x+'px '+y+'px,transparent '+Math.max(0,r-1)+'px,black '+r+'px)';
   box.style.webkitMaskImage=mask;box.style.maskImage=mask;
   rim.style.width=rim.style.height=(r*2+5)+'px';
   if(t<1)requestAnimationFrame(open);else finish();
  }
  open(now);
 }
 function paint(now){
  if(!box.isConnected)return;
  const t=reduce?1:Math.min(1,Math.max(0,(now-begun)/405));
  // Zwei feste Ausschnitte halten Wortmarke und Punkt sichtbar.
  // Nur der Originalbogen wird vom linken Ende aus freigelegt.
  const angle=144*t*t*(3-2*t)+'deg';
  const mask=t===1?'none':'conic-gradient(from 267deg at 60% 73%,black 0deg '+angle+',transparent '+angle+'),linear-gradient(black,black),linear-gradient(black,black)';
  img.style.webkitMaskImage=mask;img.style.maskImage=mask;
  if(t<1)requestAnimationFrame(paint);
  else{
   box.dataset.complete='1';
   // Der Schluss bleibt innerhalb der ursprünglichen Zeitgrenze, auch bei ausgelassenen Frames.
   if(!reduce){
    const pause=Math.max(0,525-(now-begun));
    if(pause)setTimeout(()=>requestAnimationFrame(reveal),pause);
    else reveal(now);
   }
  }
 }
 // Start the arc only after the logo can be painted. Never block training.
 timeout=setTimeout(finish,2000);
 function ready(){
  if(!box.isConnected||!img.naturalWidth)return;
  clearTimeout(timeout);box.dataset.ready='1';
  if(typeof box.showPopover==='function'){
   box.setAttribute('popover','manual');
   try{box.showPopover()}catch{box.removeAttribute('popover')}
  }
  requestAnimationFrame(now=>{
   if(!box.isConnected)return;
   begun=now;paint(now);
   timeout=setTimeout(finish,reduce?400:900);
  });
 }
 if(img.decode)img.decode().then(ready,finish);
 else if(img.complete)ready();else img.onload=ready;
}
// Wo das Tagebuch liegt: nur im Gerät oder mit Einwilligung zusätzlich dauerhaft im Verein (svm161, 432). Texte hängen daran.
function hzJournalOrt(uid){
 const dauer=typeof tbDauer==='function'&&tbDauer(uid);
 return dauer?{dauer,kurz:'Mit deinem Tagebuch dauerhaft im Verein gespeichert.',
  text:'Mit dem Speichern bleiben deine Einträge auf diesem Gerät und dauerhaft im Verein. Hier siehst du die letzten sieben Tage, ältere Tage bleiben im Verein erhalten. In der App siehst nur du sie.',
  loeschen:'Letzte sieben Tage löschen, hier und im Verein'}
 :{dauer,kurz:'Nur auf diesem Gerät.',
  text:'Mit dem Speichern bleiben deine Einträge für dieses Konto auf diesem Gerät. Beim Öffnen werden Tage vor den letzten sieben Kalendertagen entfernt. Kein Versand an den Verein.',
  loeschen:'Alle sieben Tage und Körperwerte löschen'};
}
function hzFitEinstieg(h,menu,owner,valid){
 const entry=()=>{
  const home=document.querySelector('#panel-home[data-bereich="gesundheit"]');
  return home?.querySelector('.hz-help-open:enabled')||home?.querySelector('.hz-local-launch:enabled');
 };
 const allowed=()=>owner&&owner===HZ.bereichUid&&owner===SVU?.id&&!SVU.jugend_spieler&&
  !window.__svbcOut&&valid()&&h===document.getElementById('fwHub')&&menu.isConnected;
 if(!allowed()||!entry())return;
 const row=document.createElement('div'),link=document.createElement('button');
 row.className='fw-health-entry';link.type='button';link.textContent='Health öffnen';
 row.append(link);menu.querySelector('h2').after(row);
 link.onclick=()=>{
  if(!allowed()||!menu.closest('.in-kabine')||h.healthOwner||document.querySelector('dialog[open]'))return;
  const launch=entry();
  if(!launch){row.hidden=true;return}
  h.healthOwner=owner;
  const reset=()=>{
   if(h.healthOwner===owner)delete h.healthOwner;
   if(allowed()&&link.isConnected)link.focus({preventScroll:true});
  };
  try{launch.click()}finally{
   const page=document.querySelector('dialog.hz-help-page[open]');
   if(page)page.addEventListener('close',reset,{once:true});
   else reset();
  }
 };
}

function hzTagesform(home,uid){
 const box=document.createElement('section');
 box.className='hz-form';
 const key=uid+'-'+new Date().toDateString();
 box.innerHTML='<header><button type="button">Tagescheck</button><button type="button">Meine Werte</button></header>'+
 '<article><h3 tabindex="-1">Wie geht’s dir heute?</h3><div role="group" aria-label="Tagesform"><button><canvas aria-hidden="true"></canvas>Gut</button><button><canvas aria-hidden="true"></canvas>Nicht so gut</button></div>'+
 '<section hidden><button>Nicht fit</button><button>Anstrengende Woche</button><button>Erkältet</button><button>Erschöpft</button><button>Was anderes</button></section><button class="hz-pass">Überspringen</button></article><p role="status"></p>';
 const [check,metrics]=box.querySelectorAll('header button'),question=box.querySelector('h3'),faces=box.querySelector('[role=group]'),why=box.querySelector('section'),pass=box.querySelector('.hz-pass'),note=box.querySelector('p');
 // Pro Ansicht nur den ersten verfügbaren Messwert je Ring aufziehen.
 // Keine Messwerte ablegen, beim Kontowechsel verschwindet die Ansicht.
 const ringIntro=new Set();
 let clearOverview=()=>{};
 const screen=view=>{
  if(view==='start')clearOverview();
  box.dataset.view=view;
  if(metrics.textContent!=='Tagescheck')metrics.textContent=view==='werte'?'Zurück':'Meine Werte';
  if(view!=='werte'&&home.querySelector('.hz-sync')?.open)home.querySelector('.hz-sync').open=false;
  faces.hidden=view==='grund';why.hidden=!faces.hidden;
  question.textContent=faces.hidden?'Oh je, was ist los?':'Wie geht’s dir heute?';
  pass.textContent=faces.hidden?'Ohne Angabe weiter':'Überspringen';
 };
 screen(HZ.view?.ready||HZ.checkedToday===key?'menü':'start');
 check.onclick=()=>{screen('start');question.focus()};
 metrics.onclick=()=>screen(box.dataset.view==='werte'?'menü':'werte');
 const answers=['','Lass es heute ruhig angehen.','Pausiere heute mit dem Training.'];
 let selected=-1,until=0,expiry;
 box.trainingMode=(owner=SVU?.id)=>box.isConnected&&!document.hidden&&owner===uid&&SVU?.id===uid&&
  HZ.bereichUid===uid&&!SVU.jugend_spieler&&Date.now()<until?(selected===2?'rest':selected===1?'easy':null):null;
 const choose=i=>{
  selected=i;
  const midnight=new Date();midnight.setHours(24,0,0,0);
  until=Math.min(+midnight,Date.now()+900000);
  clearTimeout(expiry);
  if(i>=0)expiry=setTimeout(()=>choose(-1),Math.max(0,until-Date.now()));

  note.textContent=answers[i]||'';
  if(i<0)box.querySelector('.hz-recovery')?.refresh?.();
 };
 choose(-1);
 const done=i=>{
  HZ.checkedToday=key;choose(i);screen('menü');
  queueMicrotask(()=>box.resumeOverview?.());
  (home.querySelector('.hz-studio')||check).focus({preventScroll:true});
 };
 pass.onclick=()=>done(-1);
 [...why.children].forEach((btn,i)=>btn.onclick=()=>done([1,1,2,1,-1][i]));
 box.querySelectorAll('article button').forEach(b=>b.type='button');
 [...faces.children].forEach((btn,i)=>{
  const frame=document.createElement('span'),base=btn.firstChild;
  btn.prepend(frame);frame.append(base,base.cloneNode());
  [...frame.children].forEach((c,on)=>{
   c.width=c.height=360;
   const g=c.getContext('2d');g.scale(3.6,3.6);g.translate(50,50);
   const disk=g.createLinearGradient(-18,-48,20,48);
   disk.addColorStop(0,on?(i?'#86c6ff':'#ffb969'):'rgba(120,142,135,.33)');
   disk.addColorStop(1,on?(i?'#408ffc':'#ff7b28'):'rgba(12,17,19,.58)');
   g.fillStyle=disk;g.beginPath();g.arc(0,0,47,0,Math.PI*2);g.fill();
   const edge=g.createLinearGradient(0,-47,0,47);
   edge.addColorStop(0,'rgba(233,250,242,.42)');edge.addColorStop(1,'rgba(233,250,242,.09)');
   g.strokeStyle=edge;g.lineWidth=1;g.stroke();
   g.rotate(i ? .09 : -.11);
   g.fillStyle=g.strokeStyle=on?'#151d1e':'#d3dfd7';g.lineCap='round';g.lineWidth=4.5;
   for(const x of [-14,14]){g.beginPath();g.ellipse(x,-8,3.3,6,0,0,Math.PI*2);g.fill()}
   g.beginPath();g.moveTo(-18,i?21:10);g.quadraticCurveTo(0,i?4:34,18,i?21:10);g.stroke();
  });
  btn.onclick=()=>{
   if(box.dataset.view!=='start'||faces.dataset.busy)return;
   faces.dataset.busy='1';btn.classList.add('hz-picked');
   setTimeout(()=>{
    delete faces.dataset.busy;btn.classList.remove('hz-picked');
    if(!box.isConnected||document.hidden||SVU?.id!==uid||box.dataset.view!=='start')return;
    if(i){screen('grund');question.focus()}else done(0);
   },matchMedia('(prefers-reduced-motion: reduce)').matches?140:290);
  };
 });
 let seq=0,cancel,retryTimer;
 const cap=window.Capacitor,os=cap?.getPlatform?.(),api=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
 const out=document.createElement('div'),menu=document.createElement('div');
 const reset=()=>{
  box.sleepAuto=false;seq++;clearTimeout(retryTimer);cancel?.();clearOverview();out.replaceChildren();
  for(const b of menu.querySelectorAll('button')){b.disabled=false;b.setAttribute('aria-pressed','false')}
 };
 box.clearDay=()=>{
  // pagehide may precede visibilitychange. Remove both nested dialogs before a cached return.
  for(const selector of ['.hz-journal','.hz-help-local']){
   const modal=box.querySelector(selector);
   if(modal){modal.close();modal.remove()}
  }
  reset();choose(-1);
 };
 const trainingTypes=new Map([['team','Teamtraining'],['match','Spiel'],['run','Laufen'],['strength','Krafttraining'],['cardio','Cardio'],['technique','Technik'],['mobility','Beweglichkeit']]);
 // Gleiche Dauer und Anstrengung sind kein Nachweis für dieselbe Einheit.
 function journalSessions(book,keys){
  const first=new Map(),duplicates=new Map(),byDay=new Map();
  for(const key of keys){
   const rows=book[key]?.sessions,items=[];
   byDay.set(key,items);
   if(!Array.isArray(rows))continue;
   for(const row of rows){
    if(!Number.isInteger(row?.min)||row.min<1||row.min>999||!Number.isInteger(row.rpe)||row.rpe<1||row.rpe>10)continue;
    if(typeof row.id==='string'&&/^(plan|zeit)-.+/.test(row.id)){
     if(first.has(row.id)){duplicates.set(row,first.get(row.id));continue}
     first.set(row.id,key);
    }
    items.push(row);
   }
  }
  return {byDay,duplicates};
 }
 function ringContext(metric,series,tags){
  if(!['rest','energy'].includes(metric)||!active()||!tags.length)return null;
  const section=document.createElement('section'),heading=document.createElement('h3');
  section.className='hz-context';section.append(heading);
  const number=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
  function line(label,reading,note){
   const row=document.createElement('div'),name=document.createElement('span'),value=document.createElement('b'),sub=document.createElement('small');
   name.textContent=label;value.textContent=reading;sub.textContent=note;row.append(name,value,sub);section.append(row);
  }
  if(metric==='rest'){
   heading.textContent='Erholung im Vergleich';
   for(const [key,name] of [['sleep','Schlaf'],['rest','Ruhepuls']]){
    const values=series[key]||[],n=values.at(-1);
    if(!Number.isFinite(n)||n<=0)continue;
    const past=values.slice(0,-1).filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);
    const fmt=v=>key==='sleep'?Math.floor(Math.round(v)/60)+' h '+Math.round(v)%60+' min':number(v)+' bpm';
    const now=new Date();
    if(key==='sleep'&&now.getHours()<12&&tags.at(-1)===now.toLocaleDateString('sv-SE')){
     line(name,fmt(n),'Vorläufig · Vergleich ab 12 Uhr');continue;
    }
    if(past.length<4){line(name,fmt(n),'Noch kein Vergleich · '+past.length+' von 4 Vortagen');continue}
    const mid=(past[(past.length-1)>>1]+past[past.length>>1])/2;
    const diff=key==='sleep'?Math.round(n)-Math.round(mid):(Math.round(n*10)-Math.round(mid*10))/10;
    line(name,fmt(n),'Median '+fmt(mid)+' · '+past.length+' Tage · '+(diff===0?'gleich':(diff>0?'+':'−')+number(Math.abs(diff))+(key==='sleep'?' min':' bpm')));
   }
  }else{
   heading.textContent='Belastung im Training';
   try{
    const book=JSON.parse(localStorage.getItem('sv-journal-v1:'+uid)||'{}');
    const {byDay}=journalSessions(book,tags);
    const items=byDay.get(tags.at(-1))||[];
    if(items.length){
     const minutes=items.reduce((sum,x)=>sum+x.min,0);
     const load=items.reduce((sum,x)=>sum+x.min*x.rpe,0);
     line('Trainingszeit',minutes+' min',items.length===1?'1 Einheit':items.length+' Einheiten');
     line('Trainingslast',number(load),items.map(x=>x.min+' min \u00d7 '+x.rpe+'/10').join(' + '));
    }
    const recorded=[...byDay.values()].filter(rows=>rows.length);
    if(!items.length)line('Tagebuch','Kein Eintrag','Für diesen Tag fehlen Dauer und Anstrengung.');
    if(recorded.length>(items.length?1:0)){
     const sessions=recorded.flat(),days=recorded.length;
     line('Im Zeitraum',number(sessions.reduce((sum,x)=>sum+x.min,0))+' min',
      (days===1?'1 Trainingstag':days+' Trainingstage')+' mit Eintrag · Trainingslast '+number(sessions.reduce((sum,x)=>sum+x.min*x.rpe,0)));
    }
   }catch{}
   if(section.childElementCount===1)line('Tagebuch','Kein Eintrag','Für die Trainingslast fehlen Dauer und Anstrengung.');
  }
  if(section.childElementCount<=1)return null;
  const stamp=document.createElement('time');
  stamp.dateTime=tags.at(-1);stamp.textContent=stamp.dateTime.split('-').reverse().join('.');
  heading.after(stamp);return section;
 }
 function sessionLabel(item){
  if(typeof item.id==='string'&&item.id.startsWith('plan-eigen-'))return 'Fit-Inn · Individuell';
  if(typeof item.id==='string'&&item.id.startsWith('plan-'))return 'Fit-Inn · Krafttraining';
  if(typeof item.id==='string'&&item.id.startsWith('zeit-')){
   const names=new Map([['treadmill','Laufband'],['cardio','Cardio'],['combined','Cardio und Kurs'],['course','Athletikkurs']]);
   return 'Fit-Inn · '+(names.get(item.kind)||'Zeittraining');
  }
  return !item.id?'Selbst eingetragen'+(trainingTypes.has(item.kind)?' · '+trainingTypes.get(item.kind):''):'Training';
 }
 // Nur im Arbeitsspeicher dieser persönlichen Ansicht, getrennt nach Kalendertag.
 const mealDrafts=new Map();
 function journalButton(){
  const button=document.createElement('button');
  button.type='button';button.className='hz-journal-link';button.textContent='Mein Tagebuch';
  button.onclick=(requestedDay)=>{
   const owner=()=>!!uid&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut&&
    button.isConnected&&button.closest('dialog')?.open&&!document.hidden&&home.dataset.bereich==='gesundheit';
   if(!owner()||box.querySelector('.hz-journal'))return;
   const sheet=document.createElement('dialog'),storage='sv-journal-v1:'+uid;
   sheet.className='hz-help-page hz-journal';sheet.setAttribute('aria-label','Mein Tagebuch');
   sheet.innerHTML='<div class="hz-help-content"><div class="hz-help-head"><button type="button">‹ Zurück</button><strong>Health</strong></div>'+
    '<details><summary>Körperwerte</summary><form><label>Größe in cm<input name="cm" type="number" inputmode="decimal" min="1" max="300" step="0.1"></label><label>Gewicht in kg<input name="kg" type="number" inputmode="decimal" min="1" max="500" step="0.1"></label><button>Werte speichern</button></form></details>'+
    '<div class="hz-journal-date"><button aria-label="Tag zurück">‹</button><strong></strong><button aria-label="Tag vor">›</button></div>'+
    '<button type="button" class="hz-new-session" hidden>Training eintragen</button>'+
    '<section class="hz-load" hidden><h3>Trainingslast</h3><strong></strong><div class="hz-meals"></div><p>Minuten × eigene Anstrengung. Nur gespeicherte Einheiten, ohne Aktivkalorien.</p></section>'+
    '<h2></h2><p>Nur eigene Einträge. Werte aus deiner Gesundheits-App werden separat angezeigt.</p>'+
    '<details class="hz-food-week"><summary>Die letzten 7 Tage</summary><p></p><div></div><small>Nur eingetragene Mahlzeiten. Tage ohne Eintrag zählen nicht zum Schnitt. Auch an erfassten Tagen können Mahlzeiten fehlen.</small></details>'+
    '<div class="hz-meals"></div><form><label>Mahlzeit<input name="meal" maxlength="60" required placeholder="z. B. Haferflocken"></label><label>kcal<input name="kcal" type="number" inputmode="numeric" min="1" max="99999" required></label><button>Eintragen</button></form>'+
    '<p role="status"></p><p class="hz-journal-ort">'+hzJournalOrt(uid).text+'</p>'+
    '<details><summary>Tagebuch löschen</summary><button type="button">'+hzJournalOrt(uid).loeschen+'</button></details></div>';
   box.append(sheet);
   const get=q=>sheet.querySelector(q),[profile,meal]=sheet.querySelectorAll('form'),status=get('[role=status]');
   const nav=get('.hz-journal-date'),list=get('.hz-journal>.hz-help-content>.hz-meals'),today=new Date();
   const dates=Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+i-6,12));
   const keys=dates.map(d=>d.toLocaleDateString('sv-SE'));
   let index=typeof requestedDay==='string'?keys.indexOf(requestedDay):6,raw,book;
   if(index<0){sheet.remove();return}
   for(const day of mealDrafts.keys())if(!keys.includes(day))mealDrafts.delete(day);
   const discard=document.createElement('button');
   discard.type='button';discard.textContent='Entwurf verwerfen';discard.hidden=true;
   meal.after(discard);
   function clearMeal(){
    mealDrafts.delete(keys[index]);meal.reset();discard.hidden=true;
   }
   discard.onclick=()=>{clearMeal();meal.elements.meal.focus()};
   meal.oninput=()=>{
    if(!owner())return;
    const name=meal.elements.meal.value,kcal=meal.elements.kcal.value;
    if(name||kcal)mealDrafts.set(keys[index],{name,kcal});
    else mealDrafts.delete(keys[index]);
    discard.hidden=!(name||kcal);
    status.textContent='';
   };
   function restoreMeal(){
    const draft=mealDrafts.get(keys[index]);
    meal.elements.meal.value=draft?.name||'';
    meal.elements.kcal.value=draft?.kcal||'';
    discard.hidden=!draft;
    if(draft)status.textContent='Mahlzeit noch nicht gespeichert.';
   }
   const close=()=>{sheet.close();sheet.remove()};
   // Nur freiwilliges Schließen abfangen. Kontowechsel und Sperre schließen sofort.
   const protectEdit=()=>owner()&&today.toDateString()===new Date().toDateString()&&pendingJournalEdit(null,true);
   get('button').onclick=()=>{if(!protectEdit())close()};
   sheet.addEventListener('cancel',e=>{if(protectEdit())e.preventDefault()});
   const guard=()=>{if(!owner()||today.toDateString()!==new Date().toDateString()){close();return false}return true};
   const need=document.createElement('details');
   need.className='hz-need';
   need.innerHTML='<summary>Energiebedarf schätzen</summary>'+
    '<p>Ab 18 Jahren. Mit 18 berücksichtigt die Formel auch Wachstum. Nicht für Schwangerschaft oder Stillzeit. Wähle deine übliche Aktivität einschließlich Training.</p>'+
    '<div><label>Alter<input type="number" min="18" max="110" step="1" inputmode="numeric" autocomplete="off"></label>'+
    '<label>Formel<select><option value="">Wählen</option><option value="m">Männlich</option><option value="w">Weiblich</option></select></label>'+
    '<label>Alltag und Sport<select><option value="">Aktivität wählen</option><option value="0">Kaum aktiv</option><option value="1">Wenig aktiv</option><option value="2">Aktiv</option><option value="3">Sehr aktiv</option></select></label></div>'+
    '<output aria-live="polite"></output><p>Grobe Tagesorientierung. Aktivkalorien sind bereits berücksichtigt. Alter und Auswahl bleiben nur in dieser Ansicht.</p>'+
    '<a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html" target="_blank" rel="noopener noreferrer">Berechnungsgrundlage bei Health Canada</a>';
   get('details:last-child').before(need);
   const [age,formula,activity]=need.querySelectorAll('input,select'),estimate=need.querySelector('output');
   function calculate(){
    estimate.textContent='';
    if(!guard())return;
    const history=keys.slice(0,index+1).reverse().map(k=>book?.[k]);
    const cm=history.find(d=>d?.cm)?.cm,kg=history.find(d=>d?.kg)?.kg;
    if(!Number.isFinite(cm)||!Number.isFinite(kg)){estimate.textContent='Ergänze oben deine Größe und dein Gewicht.';return}
    if(!age.value||!age.validity.valid){estimate.textContent='Bitte gib dein Alter in ganzen Jahren ab 18 ein.';return}
    if(!formula.value||!activity.value)return;
    const result=hzEnergiebedarf(cm,kg,age.valueAsNumber,formula.value,Number(activity.value));
    estimate.textContent=result===null?'Bitte prüfe deine Körperwerte.':'Etwa '+result.toLocaleString('de-DE')+' kcal pro Tag';
   }
   need.oninput=calculate;
   need.ontoggle=()=>{if(need.open)calculate()};
   const timer=setInterval(guard,1000);
   document.addEventListener('visibilitychange',guard);
   sheet.onclose=()=>{clearInterval(timer);document.removeEventListener('visibilitychange',guard);sheet.remove()};
   sheet.showModal();
   function save(next){
    if(!guard())return false;
    try{
     if(localStorage.getItem(storage)!==raw){status.textContent='Einträge haben sich geändert. Öffne das Tagebuch erneut.';return false}
     const updated=Object.keys(next).length?JSON.stringify(next):null;
     if(updated)localStorage.setItem(storage,updated);else localStorage.removeItem(storage);
     raw=updated;book=next;status.textContent='Gespeichert.';return true;
    }catch{status.textContent='Speichern nicht möglich. Prüfe deinen Gerätespeicher.';return false}
   }
   const editState=form=>JSON.stringify(Array.from(form.querySelectorAll('input,select'),el=>[el.value,el.validity.badInput]));
   const initialEdits=new WeakMap();
   function pendingJournalEdit(except,changedOnly=false){
    const open=get('.hz-edit-session')||list.querySelector('.hz-edit-food');
    if(!open||open===except||(changedOnly&&initialEdits.get(open)===editState(open)))return false;
    open.querySelector('output').textContent='Speichere die Änderung oder brich sie ab.';
    (open.elements.minutes||open.elements.meal).focus();return true;
   }
   function change(patch,except){
    if(pendingJournalEdit(except))return false;
    const k=keys[index],next={...book,[k]:{...book[k],...patch}};
    if(save(next)){render();return true}
   }
   function render(){
    const day=book[keys[index]]||{},items=day.items||[];
    const previous=keys.slice(0,index+1).reverse().map(k=>book[k]);
    const cm=previous.find(d=>d?.cm)?.cm,kg=previous.find(d=>d?.kg)?.kg;
    get('summary').textContent=[cm?cm+' cm':'Größe ergänzen',kg?String(kg).replace('.',',')+' kg':'Gewicht ergänzen'].join(' · ');
    if(need.open)calculate();
    profile.elements.cm.value=cm||'';profile.elements.kg.value=day.kg||'';
    profile.elements.kg.placeholder=kg?'Zuletzt '+kg:'';
    nav.firstChild.disabled=index===0;nav.lastChild.disabled=index===6;
    nav.children[1].textContent=index===6?'Heute':dates[index].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
    const sessions=day.sessions||[],load=get('.hz-load'),loads=get('.hz-load .hz-meals');
    const add=get('.hz-new-session');
    get('.hz-edit-session')?.remove();
    add.hidden=false;
    const editSession=i=>{
     if(!guard()||!add.isConnected||pendingJournalEdit())return;
     const form=document.createElement('form'),entry=sessions[i];
     form.className='hz-edit-session';
     form.innerHTML='<label>Minuten<input name="minutes" type="number" inputmode="numeric" min="1" max="999" required></label><label>Anstrengung (1 bis 10)<input name="effort" type="number" inputmode="numeric" min="1" max="10" required></label><output></output><button type="submit">Speichern</button><button type="button">Abbrechen</button>';
     if(!entry?.id){
      const label=document.createElement('label'),select=document.createElement('select');
      label.className='hz-training-type';label.textContent='Trainingsart';select.name='kind';
      select.add(new Option('Ohne Angabe',''));
      for(const [key,name] of trainingTypes)select.add(new Option(name,key));
      if(trainingTypes.has(entry?.kind))select.value=entry.kind;
      label.append(select);form.prepend(label);
     }
     const {minutes,effort}=form.elements;
     minutes.value=entry?.min??'';effort.value=entry?.rpe??'';
     form.oninput=()=>{form.querySelector('output').textContent=minutes.validity.valid&&effort.validity.valid?(minutes.valueAsNumber*effort.valueAsNumber).toLocaleString('de-DE')+' BE':''};
     form.oninput();
     form.lastChild.onclick=()=>{form.remove();add.hidden=false;add.focus()};
     form.onsubmit=e=>{
      e.preventDefault();
      if(!form.isConnected||!form.checkValidity()||!guard())return;
      const next=sessions.slice();
      next[i]={...entry,min:minutes.valueAsNumber,rpe:effort.valueAsNumber};
      if(!entry?.id){
       const kind=form.elements.kind.value;
       if(trainingTypes.has(kind))next[i].kind=kind;else delete next[i].kind;
      }
      if(change({sessions:next},form))add.focus();
      else form.querySelector('output').textContent=status.textContent;
     };
     initialEdits.set(form,editState(form));
     add.hidden=true;add.after(form);minutes.focus();
    };
    add.onclick=()=>editSession(sessions.length);
    load.hidden=!sessions.length;loads.replaceChildren();
    const counted=journalSessions(book,keys);
    get('.hz-load strong').textContent=counted.byDay.get(keys[index]).reduce((sum,s)=>sum+s.min*s.rpe,0).toLocaleString('de-DE')+' Belastungseinheiten';
    sessions.forEach((s,i)=>{
     const row=document.createElement('div'),label=document.createElement('span'),del=document.createElement('button');
     label.textContent=sessionLabel(s)+' · '+s.min+' Min. × '+s.rpe+' = '+(s.min*s.rpe);
     if(counted.duplicates.has(s))label.textContent+=' · Bereits am '+counted.duplicates.get(s).split('-').reverse().join('.')+' gezählt';
     del.textContent='Entfernen';del.setAttribute('aria-label','Training '+(i+1)+' entfernen');
     del.onclick=()=>change({sessions:sessions.filter((_,j)=>j!==i)});
     const edit=document.createElement('button');edit.type='button';edit.textContent='Ändern';
     edit.setAttribute('aria-label','Training '+(i+1)+' ändern');
     edit.onclick=()=>editSession(i);
     row.className='hz-session-line';row.append(label,edit,del);loads.append(row);
    });
    get('h2').textContent=items.length?items.reduce((sum,m)=>sum+m.kcal,0).toLocaleString('de-DE')+' kcal':'Noch kein Eintrag';
    const week=get('.hz-food-week'),rows=week.querySelector('div');
    const totals=keys.map(k=>{
     const entries=book[k]?.items;
     return Array.isArray(entries)&&entries.length&&entries.every(m=>Number.isInteger(m?.kcal)&&m.kcal>0&&m.kcal<=99999)
      ?entries.reduce((sum,m)=>sum+m.kcal,0):null;
    });
    const recorded=totals.filter(Number.isFinite);
    week.hidden=!recorded.length;
    week.querySelector('p').textContent=recorded.length>1?'Ø '+Math.round(recorded.reduce((a,b)=>a+b,0)/recorded.length).toLocaleString('de-DE')+' kcal · '+recorded.length+' erfasste Tage':'Ein Tag erfasst';
    rows.replaceChildren();
    totals.forEach((total,j)=>{
     const btn=document.createElement('button'),value=document.createElement('strong');
     btn.type='button';btn.textContent=j===6?'Heute':dates[j].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
     value.textContent=total===null?'Kein Eintrag':total.toLocaleString('de-DE')+' kcal';
     btn.append(value);if(j===index)btn.setAttribute('aria-current','date');
     btn.onclick=()=>{if(!btn.isConnected||!guard()||pendingJournalEdit())return;week.open=false;jump(j);week.querySelector('summary').focus()};
     rows.append(btn);
    });
    list.replaceChildren();
    items.forEach((m,i)=>{
     const row=document.createElement('div'),label=document.createElement('span'),del=document.createElement('button');
     label.textContent=m.name+' · '+m.kcal+' kcal';del.textContent='Entfernen';del.setAttribute('aria-label',m.name+' entfernen');
     del.onclick=()=>change({items:items.filter((_,j)=>j!==i)});
     const edit=document.createElement('button');edit.type='button';edit.textContent='Ändern';
     edit.setAttribute('aria-label',m.name+' ändern');row.className='hz-food-line';
     edit.onclick=()=>{
      if(!edit.isConnected||!guard())return;
      if(pendingJournalEdit())return;
      const form=meal.cloneNode(true);form.className='hz-edit-food';
      form.elements.meal.value=m.name;form.elements.kcal.value=m.kcal;
      form.querySelector('button').textContent='Änderung speichern';
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Abbrechen';
      const finish=()=>{form.remove();row.hidden=false;edit.focus()};
      cancel.onclick=finish;form.append(cancel,document.createElement('output'));
      form.onsubmit=e=>{
       e.preventDefault();
       const name=form.elements.meal.value.trim(),kcal=form.elements.kcal.valueAsNumber;
       if(!form.isConnected||!name||!Number.isInteger(kcal)||kcal<1||kcal>99999)return;
       const next=items.slice();next[i]={name,kcal};
       if(change({items:next},form))list.children[i].querySelector('button').focus();
      };
      initialEdits.set(form,editState(form));
      row.hidden=true;row.after(form);form.elements.meal.focus();
     };
     row.append(label,edit,del);list.append(row);
    });
   }
   try{
    raw=localStorage.getItem(storage);book=JSON.parse(raw||'{}');
    if(!book||typeof book!=='object'||Array.isArray(book))throw Error();
    const recent=Object.fromEntries(Object.entries(book).filter(([k])=>keys.includes(k)));
    if(Object.keys(recent).length!==Object.keys(book).length&&!save(recent))return;
    render();restoreMeal();
   }catch{status.textContent='Tagebuch kann nicht geöffnet werden.';sheet.querySelectorAll('form button,.hz-journal-date button').forEach(b=>b.disabled=true)}
   const jump=i=>{if(i<0||i>6||!guard()||pendingJournalEdit())return;index=i;status.textContent='';render();restoreMeal()};
   nav.firstChild.onclick=()=>jump(index-1);nav.lastChild.onclick=()=>jump(index+1);
   profile.onsubmit=e=>{
    e.preventDefault();const {cm,kg}=profile.elements;
    if(!cm.value&&!kg.value)return;
    if(change({...(cm.value?{cm:cm.valueAsNumber}:{}),...(kg.value?{kg:kg.valueAsNumber}:{})}))get('details').open=false;
   };
   meal.onsubmit=e=>{
    e.preventDefault();const name=meal.elements.meal.value.trim(),kcal=meal.elements.kcal.valueAsNumber;
    if(!name||!Number.isInteger(kcal)||kcal<1)return;
    if(change({items:[...(book[keys[index]]?.items||[]),{name,kcal}]}))clearMeal();
   };
   get('details:last-child button').onclick=()=>{if(save({})){mealDrafts.clear();close()}};
  };
  return button;
 }
 const demo=hzWerteBeispiel();
 box.querySelector('header').after(demo);
 function linkLoad(local,week,diary,current){
  const progress=document.createElement('details');
  progress.className='hz-routine';
  progress.innerHTML='<summary><span>Deine Trainingswoche</span><b></b><span aria-hidden="true"><i></i><i></i><i></i></span><small></small></summary><p>Pro Tag mit Trainingseintrag bekommst du 10 XP, höchstens 30 in den letzten sieben Tagen. Dauer und Intensität ändern die Punkte nicht. Die Wochenpunkte zählen nur auf diesem Gerät.</p>';
  week.after(progress);
  const reflection=document.createElement('section');
  reflection.className='hz-week-feedback';
  reflection.innerHTML='<strong>Wie war deine Trainingswoche?</strong><small>'+hzJournalOrt(uid).kurz+' Bei „Zu viel“ schlägt der Fit-Inn-Coach bis zu sieben Tage keine Steigerung vor. Erneut tippen löscht die Antwort.</small><div></div><p role="status"></p>';
  progress.append(reflection);
  const choices=['Zu viel','Passt für mich','Luft für mehr'];
  const feedback=reflection.querySelector('p');
  const buttons=choices.map(label=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;
   reflection.querySelector('div').append(b);return b;
  });
  const review=document.createElement('details');
  let mixMode='min';
  review.className='hz-session-review';
  week.append(review);
  const refresh=(keepOpen=false)=>{
   if(!current()||!local.open)return;
   const today=new Date(),graph=week.querySelector('div'),heading=week.querySelector('strong'),note=week.querySelector('p');
   week.journalDay=today.toDateString();
   const expanded=keepOpen===true&&review.open;
   graph.replaceChildren();progress.hidden=true;
   review.replaceChildren();review.hidden=true;review.open=false;
   try{
    const book=JSON.parse(localStorage.getItem('sv-journal-v1:'+uid)||'{}');
    const calendar=Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+i-6,12));
    const counted=journalSessions(book,calendar.map(date=>date.toLocaleDateString('sv-SE')));
    const days=calendar.map(date=>{
     const items=book[date.toLocaleDateString('sv-SE')]?.sessions;
     const duplicate=Array.isArray(items)&&items.some(s=>counted.duplicates.has(s));
     const valid=counted.byDay.get(date.toLocaleDateString('sv-SE'));
     return {date,duplicate,items:valid,n:valid.length,sum:valid.reduce((a,s)=>a+s.min*s.rpe,0)};
    });
    const total=days.reduce((a,d)=>a+d.sum,0),count=days.reduce((a,d)=>a+d.n,0);
    const dates=days.map(d=>d.date.toLocaleDateString('sv-SE')),key=dates[6];
    const answer=book[key]?.weekFeeling;
    const known=x=>Number.isInteger(x)&&x>=0&&x<choices.length;
    const earlier=dates.slice(0,6).reverse().find(k=>known(book[k]?.weekFeeling));
    const activeDays=days.filter(d=>d.n).length;
    const context=activeDays===1?'Ein Trainingstag eingetragen.':activeDays+' Trainingstage eingetragen.';
    const responses=['Was würdest du nächste Woche kürzer halten? Sprich mit deinem Trainer über die Belastung.',
     'Was hat gut in deinen Alltag gepasst? Halte dir diesen Zeitraum wieder frei.',
     'Welche Technik möchtest du üben? Wähle eine Aufgabe aus dem Technikjahr, wenn dein Teamplan Platz lässt.'];
    feedback.textContent=known(answer)?context+' '+responses[answer]:context+' Tage ohne Eintrag bleiben offen.';
    if(earlier)feedback.textContent+=' Am '+earlier.split('-').reverse().join('.')+' war deine Antwort „'+choices[book[earlier].weekFeeling]+'“.';
    buttons.forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(answer===i));
     b.onclick=()=>{
      if(!current()||!local.open||!progress.open||progress.hidden||!count||!b.isConnected)return;
      if(new Date().toLocaleDateString('sv-SE')!==key){refresh(true);return}
      try{
       const storage='sv-journal-v1:'+uid;
       const fresh=JSON.parse(localStorage.getItem(storage)||'{}');
       if(JSON.stringify(fresh)!==JSON.stringify(book)){
        refresh(true);feedback.textContent='Einträge geändert. Prüfe deine Woche und wähle erneut.';return;
       }
       const entry={...fresh[key]};
       if(answer===i)delete entry.weekFeeling;else entry.weekFeeling=i;
       if(Object.keys(entry).length)fresh[key]=entry;else delete fresh[key];
       localStorage.setItem(storage,JSON.stringify(Object.fromEntries(dates.filter(k=>Object.hasOwn(fresh,k)).map(k=>[k,fresh[k]]))));
       refresh(true);
      }catch{feedback.textContent='Antwort nicht gespeichert. Prüfe deinen Gerätespeicher.'}
     };
    });
    if(count){
     const minutes=days.flatMap(d=>d.items).reduce((sum,s)=>sum+s.min,0);
     const title=document.createElement('summary');
     title.textContent=minutes.toLocaleString('de-DE')+' Min. · Einheiten ansehen';
     review.append(title);
     const byType=new Map();
     for(const item of days.flatMap(d=>d.items)){
      const name=sessionLabel(item).split(' · ').at(-1);
      const group=byType.get(name)||{min:0,n:0,load:0};
      group.min+=item.min;group.load+=item.min*item.rpe;group.n++;byType.set(name,group);
     }
     if(byType.size>1){
      const mix=document.createElement('section');
      mix.className='hz-training-mix';
      const modes=document.createElement('div'),distribution=document.createElement('section');
      modes.setAttribute('role','group');modes.setAttribute('aria-label','Aufteilung nach Trainingsart');
      distribution.setAttribute('aria-live','polite');
      function drawMix(){
       const time=mixMode==='min',base=time?minutes:total;
       mix.setAttribute('aria-label',time?'Trainingszeit nach Art':'Trainingslast nach Art');
       for(const control of modes.children)control.setAttribute('aria-pressed',String(control.dataset.mode===mixMode));
       distribution.replaceChildren();
       for(const [name,group] of [...byType].sort((a,b)=>b[1][mixMode]-a[1][mixMode])){
        const line=document.createElement('p'),bar=document.createElement('i');
        line.textContent=name+' · '+group[mixMode].toLocaleString('de-DE')+(time?' Min.':' BE')+' · '+group.n+(group.n===1?' Einheit':' Einheiten');
        bar.style.setProperty('--share',group[mixMode]/base*100+'%');bar.setAttribute('aria-hidden','true');
        line.append(bar);distribution.append(line);
       }
      }
      for(const [key,text] of [['min','Dauer'],['load','Trainingslast']]){
       const control=document.createElement('button');
       control.type='button';control.textContent=text;control.dataset.mode=key;
       control.onclick=()=>{if(current()&&local.open&&review.open&&control.isConnected){mixMode=key;drawMix()}};
       modes.append(control);
      }
      mix.append(modes,distribution);drawMix();
      review.append(mix);
     }
     for(const d of days.slice().reverse()){
      if(!d.n)continue;
      const date=document.createElement('strong');
      date.textContent=d.date.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
      const edit=document.createElement('button');
      edit.type='button';edit.textContent='Tag öffnen';
      edit.setAttribute('aria-label',date.textContent+' im Tagebuch öffnen');
      edit.onclick=()=>{if(current()&&local.open&&edit.isConnected)openJournal(d.date.toLocaleDateString('sv-SE'))};
      date.append(edit);review.append(date);
      for(const item of d.items){
       const line=document.createElement('div'),load=document.createElement('b');
       load.textContent=(item.min*item.rpe).toLocaleString('de-DE')+' BE';
       const origin=document.createElement('span');
       origin.textContent=sessionLabel(item);
       line.append(origin,item.min+' Min. × '+item.rpe,load);
       review.append(line);
      }
     }
     const explanation=document.createElement('p');
     explanation.textContent='Die Zahl nach den Minuten ist deine Anstrengung auf einer Skala von 1 bis 10. Tage ohne Eintrag bleiben offen.';
     review.append(explanation);review.hidden=false;review.open=expanded;
    }
    const routine=hzRoutine(days);
    progress.hidden=!count;
    progress.querySelector('b').textContent=routine.xp+' / 30 XP';
    progress.querySelector('small').textContent=routine.label;
    progress.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('earned',i<routine.xp/10));
    const max=Math.max(1,...days.map(d=>d.sum));
    heading.textContent=count?total.toLocaleString('de-DE')+' BE':'Noch keine Einträge';
    note.textContent=count?count+(count===1?' Einheit':' Einheiten')+' · Minuten × Anstrengung ergeben deine Belastungseinheiten (BE).':'Speichere nach dem Training Dauer und Anstrengung in Health. Dafür brauchst du keine Uhr.';
    if(counted.duplicates.size)note.textContent+=' Doppelte Fit-Inn-Einträge zählen einmal. Prüfe die markierten Tage im Tagebuch.';
    week.hidden=!count&&!local.classList.contains('hz-help-local');
    graph.hidden=!count;
    if(count)for(const d of days){
     const day=document.createElement('button'),bar=document.createElement('i'),label=document.createElement('small');
     day.type='button';
     day.textContent=d.n?d.sum.toLocaleString('de-DE'):'+';
     if(d.duplicate)day.textContent=(d.n?day.textContent:'')+'*';
     if(!d.n)day.className='hz-unlogged';
     bar.style.setProperty('--ratio',String(d.sum/max));
     label.textContent=d.date.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2);
     day.setAttribute('aria-label',d.date.toLocaleDateString('de-DE')+' · '+(d.n?d.sum+' BE':d.duplicate?'Schon gezählt':'Kein Eintrag')+(d.duplicate?' · Doppeleintrag':'')+' · Im Tagebuch öffnen');
     day.setAttribute('aria-haspopup','dialog');
     day.onclick=()=>{if(current()&&local.open&&day.isConnected)openJournal(d.date.toLocaleDateString('sv-SE'))};
     day.append(bar,label);graph.append(day);
    }
   }catch{heading.textContent='Tagebuch nicht verfügbar';note.textContent='Prüfe den Speicher auf deinem Gerät.'}
  };
  const launch=diary.onclick;
  const openJournal=day=>{
   launch(day);
   const sheet=box.querySelector('.hz-journal');
   if(!sheet){refresh();return}
   sheet.addEventListener('close',refresh,{once:true});
  };
  week.refreshJournal=()=>refresh(true);
  diary.onclick=()=>openJournal();
  return refresh;
 }
 const offlineHelp=document.createElement('button');
 offlineHelp.className='hz-local-launch';offlineHelp.type='button';
 offlineHelp.textContent='Health öffnen';offlineHelp.setAttribute('aria-haspopup','dialog');
 demo.after(offlineHelp);
 function trainingLink(page){
  const head=page.querySelector('.hz-help-head');
  head.querySelector('.hz-to-fit')?.remove();
  if(document.getElementById('fwHub')||document.querySelector('dialog.fr696-view[open][data-health-origin]'))return;
  const target=()=>uid===SVU?.id&&uid===HZ.bereichUid&&!window.__svbcOut&&!document.hidden&&
    home.dataset.bereich==='gesundheit'&&typeof FI!=='undefined'&&FI.owner===uid&&FI.d?.ok&&FI.d.darf&&
    FI.d.teilnahme?.status==='aktiv'&&FI.p?.darf===true&&FI.p.plan?.aktiv!==false&&FI.p.plan?.titel&&
    home.querySelector('button.hz-studio[data-aktion="plan"]:not([disabled])');
  const studio=target();
  if(!studio)return;
  const go=document.createElement('button');
  go.type='button';go.className='hz-to-fit';go.textContent='Fit-Inn →';
  go.setAttribute('aria-label','Fit-Inn · Trainingsplan öffnen');
  go.onclick=()=>{
   if(!page.open||go.disabled)return;
   if(target()!==studio){trainingLink(page);return}
   go.disabled=true;
   page.addEventListener('close',()=>{
    if(!page.open&&studio.isConnected&&target()===studio&&!document.querySelector('dialog[open]'))studio.click();
   },{once:true});
   page.close();
  };
  head.append(go);
 }
 function moveHealthDetails(anchor){
  const moved=[];
  for(const item of box.querySelectorAll(':scope > .hz-phone,:scope > .hz-archiv:not(.hz-direkt),.hz-metrics > .hz-archiv')){
   const mark=document.createComment('health');
   item.before(mark);anchor.before(item);moved.push([mark,item]);
  }
  return ()=>{for(const [mark,item] of moved){item.open=false;mark.replaceWith(item)}};
 }
 offlineHelp.onclick=()=>openLocal();
 function openLocal(dial=null){
  if(['start','grund'].includes(box.dataset.view))screen('menü');
  const current=()=>uid&&box.isConnected&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&
   !document.hidden&&!window.__svbcOut&&home.dataset.bereich==='gesundheit'&&['menü','werte'].includes(box.dataset.view);
  if(!current()||box.querySelector('.hz-help-local')||box.querySelector('.hz-vitals .hz-help-open'))return;
  const local=document.createElement('dialog');
  local.className='hz-help-page hz-help-local';local.setAttribute('aria-label','Health');
  local.innerHTML='<div class="hz-help-content"><div class="hz-help-head"><button type="button">‹ Zurück</button><strong>Health</strong></div>'+
   '<h2>Deine letzten 7 Tage</h2><section class="hz-own-load"><span>Trainingslast</span><strong></strong><div></div><p></p></section></div>';
  const content=local.firstChild,week=content.querySelector('.hz-own-load'),back=local.querySelector('button');
  const diary=journalButton(),planner=hzSchlafplan(undefined,()=>demo.updateSleepGoal?.(),()=>{
   if(!current()||!demo.hasAttribute('data-synced'))return [];
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   const cutoff=new Date(Date.parse(today+'T00:00:00Z')-6*86400000).toISOString().slice(0,10);
   return (demo.sleepDays||[]).filter(d=>d.tag>=cutoff&&d.tag<today).map(d=>d.schlaf_min);
  });
  demo.refreshSleepPlan=planner.refreshComparison;
  content.append(diary,planner,hzTrackerHilfe(os));
  const restore=moveHealthDetails(content.querySelector('h2'));
  const position=document.createComment('health-rings');
  if(dial)local.addEventListener('click',e=>{
   if(e.target.closest('.hz-connect')&&local.open)local.close();
  });
  if(dial||demo.hasAttribute('data-browser')){
   demo.before(position);content.firstChild.after(demo);
  }
  if(demo.hasAttribute('data-browser')){
   const state=document.createElement('p');state.className='note';state.setAttribute('role','status');
   state.dataset.healthStatus='';demo.after(state);demo.updateStatus=()=>{state.textContent=demo.syncInfo||'Tageswerte werden geprüft …'};
   demo.updateStatus();
  }
  const refresh=linkLoad(local,week,diary,current);
  back.onclick=()=>local.close();
  box.append(local);trainingLink(local);local.showModal();refresh();
  const guard=()=>{
   if(!current())local.close();
   else if(week.journalDay!==new Date().toDateString())week.refreshJournal();
  };
  const timer=setInterval(guard,1000);
  document.addEventListener('visibilitychange',guard);
  local.onclose=()=>{
   demo.updateStatus=null;demo.refreshSleepPlan=null;
   if(position.isConnected){
    demo.querySelector('.hz-ringinfo')?.remove();
    demo.querySelectorAll('.hz-rund').forEach(el=>el.setAttribute('aria-expanded','false'));
    position.replaceWith(demo);
   }
   restore();clearInterval(timer);document.removeEventListener('visibilitychange',guard);local.remove();
   if(dial?.isConnected&&current())dial.focus({preventScroll:true});
  };
 };

 const active=()=>box.isConnected&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&
  !window.__svbcOut&&!document.hidden&&home.dataset.bereich==='gesundheit'&&
  !home.hidden&&home.getAttribute('aria-hidden')!=='true'&&home.getClientRects().length>0&&
  (!document.getElementById('fwHub')||document.getElementById('fwHub').healthOwner===uid);
 const native=['ios','android'].includes(os);
 const plugin=cap?.PluginHeaders?.find?.(h=>h.name==='SVSteps');
 const supportsWeek=typeof api?.fitnessWeek==='function'&&
  (!Array.isArray(plugin?.methods)||plugin.methods.some(m=>m.name==='fitnessWeek'));
 function phoneRelay(host,sender){
  const node=document.createElement('section'),button=document.createElement('button');
  node.className='hz-phone';node.hidden=!sender;
  if(sender)host.append(node);else demo.before(node);
  let room,tick,ready=false,latest={},savedPoints={},disabled=false;
  const preference='sv-health-sync-v2:'+uid;
  const background=sender&&os==='android'&&plugin?.methods?.some(m=>m.name==='hourSync');
  const notice='Puls und SpO₂ automatisch in deinem Konto anzeigen. Pro Stunde speichern wir den letzten Wert je Messart für den Wochenverlauf. Jederzeit ausschaltbar.'+(background?' Mit Android-Freigabe auch im Hintergrund.':'');
  const history=document.createElement('details');
  history.className='hz-extra hz-archiv hz-hourly';history.hidden=true;
  const heading=document.createElement('summary'),rows=document.createElement('section'),erase=document.createElement('button');
  erase.type='button';erase.textContent='Sync ausschalten und Stundenwerte löschen';
  history.append(heading,rows,erase);host.append(history);
  let generation=0,remoteActive=false,resuming=null;
  function token(){try{return localStorage.getItem(preference)}catch{return null}}
  function enabled(){return !sender||(!disabled&&!!token())}
  async function sync(action,params={}){
   if(!active()||!node.isConnected)throw Error();
   const r=await fwSb().rpc('health_sync_v1',{p_konto:uid,p_action:action,...params});
   if(r?.error||!r?.data)throw r?.error||Error();
   return r.data;
  }
  function forgetRemote(){
   remoteActive=false;resuming=null;
   history.hidden=true;history.open=false;rows.replaceChildren();heading.textContent='';
   if(!sender){latest={};savedPoints={};draw()}
  }
  function dropGrant(grant){
   if(!sender||!grant||grant!==token()||uid!==SVU?.id||!active()||!enabled())return;
   disabled=true;stop();localStorage.removeItem(preference);localStorage.removeItem(pendingHours);retryHours.remove();
   if(background)void api.stopHourSync().catch(()=>{});
  }
  async function loadHistory(){
   const id=++generation,grant=sender?token():null;
   try{
    const data=await sync('read');
    if(id!==generation||!active()||!history.isConnected)return;
    const points=Array.isArray(data.samples)?data.samples.filter(Boolean).sort((a,b)=>b.at-a.at):[];
    const stamp={day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'};
    const normal=new Intl.DateTimeFormat('de-DE',stamp);
    const zoned=new Intl.DateTimeFormat('de-DE',{...stamp,timeZoneName:'shortOffset'});
    if(data.active!==true){forgetRemote();if(data.active===false)dropGrant(grant);return}
    remoteActive=true;
    if(!sender&&resuming){
     for(const [key,point] of Object.entries(resuming)){
      if(Date.now()-point.received<30000&&Date.now()-point.at<86400000)latest[key]=point;
     }
     resuming=null;
    }
    const groups=new Map(),stored={};
    for(const point of points){
     if(!['pulse','oxygen'].includes(point.key)||!Number.isFinite(point.n)||!Number.isSafeInteger(point.at))continue;
     if(point.at>Date.now()||point.at<=Date.now()-604800000||point.n<=0||point.n>(point.key==='pulse'?300:100))continue;
     if(!stored[point.key]||point.at>stored[point.key].at)stored[point.key]=point;
     // Only label repeated wall times during a daylight-saving rollback.
     const date=new Date(point.at);
     const repeated=[-3600000,3600000].some(delta=>
      new Date(point.at+delta).getTimezoneOffset()===date.getTimezoneOffset()+delta/60000);
     const time=(repeated?zoned:normal).format(date);
     const text=(point.key==='pulse'?'Puls ':'SpO₂ ')+point.n.toLocaleString('de-DE')+(point.key==='pulse'?' bpm':' %');
     const key=Math.floor(point.at/3600000);
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(text+' · '+time);
    }
    if(!sender){savedPoints=stored;draw()}
    const list=Array.from(groups.values());
    heading.textContent=list.length?'Zuletzt gespeichert · '+list[0].join(' / '):'Stundenverlauf · Noch keine Messung';
    rows.replaceChildren();
    for(const group of list){
     const line=document.createElement('p');line.textContent=group.join(' / ');rows.append(line);
    }
    history.hidden=false;
   }catch(e){
    if(id!==generation)return;
    resuming=null;
    if(e?.code==='42501'){forgetRemote();dropGrant(grant)}
    else{history.hidden=true;rows.replaceChildren();heading.textContent=''}
   }
  }
  async function eraseHistory(){
   if(!active()||!history.isConnected||!window.confirm('Sync für dein Konto ausschalten und alle gespeicherten Puls- und SpO₂-Stundenwerte löschen?'))return;
   erase.disabled=true;
   try{
    if(background&&enabled())await api.stopHourSync().catch(()=>{});
    const result=await sync('delete');
    if(result.active!==false)throw Error();
    disabled=true;stop();localStorage.removeItem(preference);localStorage.removeItem(pendingHours);retryHours.remove();
    if(sender)node.querySelector('p').textContent=notice;
   }catch{erase.textContent='Löschen nicht bestätigt · Erneut versuchen'}
   finally{erase.disabled=false}
  }
  erase.onclick=eraseHistory;
  history.ontoggle=()=>{if(history.open)void loadHistory()};
  const valid=()=>active()&&node.isConnected&&!HZ.nativePaused&&enabled();
  function label(){
   if(!sender)return;
   node.querySelector('summary').textContent=enabled()?'Health-Sync · '+(hourState||(ready?'App geöffnet':'bereit')):'Health synchronisieren';
   button.textContent=enabled()?'Synchronisierung ausschalten':'Mit meinem Konto synchronisieren';
   button.setAttribute('aria-pressed',String(enabled()));
  }
  function stop(){
   remoteActive=false;resuming=null;statusVersion++;hourState='';generation++;history.hidden=true;history.open=false;heading.textContent='';rows.replaceChildren();
   const old=room;
   // Send before leaving. Expiry still clears the display if the phone goes offline.
   if(sender&&ready&&old){
    try{void old.send({type:'broadcast',event:'sample',payload:{key:'stop'}}).catch(()=>{})}catch{}
   }
   room=null;ready=false;latest={};savedPoints={};clearInterval(tick);
   if(old)try{void Promise.resolve(fwSb()?.removeChannel?.(old)).catch(()=>{})}catch{}
   if(sender)label();
   else{node.replaceChildren();node.hidden=true;demo.removeAttribute('data-phone')}
  }
  const pendingHours=preference+':background-pending';
  let settingUp=false,nextAttempt=0,hourState='',statusVersion=0;
  async function checkHours(ch){
   nextAttempt=Date.now()+300000;
   const version=++statusVersion,grant=token();
   const current=()=>version===statusVersion&&room===ch&&valid()&&grant===token()&&uid===SVU?.id;
   try{
    const info=await api.daySync({account:uid,action:'hour-status'});
    if(!current())return;
    hourState='';
    if(info.permission&&info.hourScheduled===true){
     hourState='Hintergrund eingerichtet';retryHours.remove();
    }else if(!info.permission||info.hourScheduled===false){
     hourState='nur in der App';node.firstChild.append(retryHours);
    }
    label();
   }catch{if(current()){hourState='';label()}}
  }
  const retryHours=document.createElement('button');
  retryHours.type='button';retryHours.textContent='Hintergrundzugriff einrichten';
  function waiting(){
   try{return background&&enabled()&&localStorage.getItem(pendingHours)==='1'}catch{return false}
  }
  async function setupHours(request){
   if(!background||settingUp||!enabled()||!active()||!node.isConnected)return;
   const grant=token(),current=()=>enabled()&&uid===SVU?.id&&token()===grant&&!window.__svbcOut;
   if(!request&&(!waiting()||Date.now()<nextAttempt))return;
   statusVersion++;settingUp=true;retryHours.disabled=true;
   nextAttempt=Date.now()+300000;
   try{
    localStorage.setItem(pendingHours,'1');
