  const rated=rows.filter(x=>x.ka!=null).sort((a,b)=>b.ka-a.ka), hi=rated[0], lo=rated[rated.length-1];
  const avgAll=rated.length?rated.reduce((a,x)=>a+x.ka,0)/rated.length:null;
  const L=rows.slice().sort((a,b)=>(b.ka??-1)-(a.ka??-1)||a.p.name.localeCompare(b.p.name,'de'));
  B.innerHTML=`<div class="card ey90k">
      <div class="chips4">${SV4_EYE.map(([key,l])=>`<button type="button" data-ek90="${key}" class="${k===key?'on':''}">${svEsc(l)}</button>`).join('')}</div>
      <div class="seg4 sm">${[['alle','Alle'],['eigen','Intern'],['extern','Extern']].map(([x,t])=>`<button type="button" data-es90="${x}" class="${sc===x?'on':''}">${t}</button>`).join('')}</div>
      <div class="ek90-st">
        <div><span>Höchster</span><b style="color:${hi?tierColor(hi.ka):'inherit'}">${hi?Math.round(hi.ka):'–'}</b><small>${hi?svEsc(hi.p.name):'noch niemand'}</small></div>
        <div><span>Schnitt</span><b>${avgAll!=null?Math.round(avgAll):'–'}</b><small>${rated.length} bewertet</small></div>
        <div><span>Niedrigster</span><b style="color:${lo?tierColor(lo.ka):'inherit'}">${lo?Math.round(lo.ka):'–'}</b><small>${lo?svEsc(lo.p.name):'–'}</small></div></div>
      <p class="note small">Alle Spieler in <b>${svEsc(lbl(k))}</b> untereinander: so bewertest du relativ zueinander statt jeden für sich. Der Regler speichert deine Einschätzung sofort, der Schnitt zeigt alle Planer zusammen.</p></div>
    <div class="card"><div class="ek90-l">${L.slice(0,160).map(x=>{ const ext=!x.own&&!x.mine;
      return `<div class="ek90-r" data-ek90p="${svEsc(x.p.id)}"><button type="button" class="ek90-n" data-eyp="${svEsc(x.p.id)}"><b>${svEsc(x.p.name)}</b><small><i class="io90 ${x.own?'in':'ex'}">${x.own?'intern':'extern'}</i> ${svEsc(x.p.pos||'')}</small></button>
        <div class="ek90-bar"><u style="width:${x.ka||0}%;background:${x.ka!=null?tierColor(x.ka):'transparent'}"></u>${avgAll!=null?`<em style="left:${avgAll}%"></em>`:''}</div>
        <span class="ek90-v"><b>${x.ka!=null?Math.round(x.ka):'–'}</b><small>${x.kn?'Ø '+x.kn:'keine'}</small></span>
        ${ext?`<button type="button" class="lk4" data-eyp="${svEsc(x.p.id)}" title="Bei externen Spielern bitte angeben, wann du ihn gesehen hast">im Profil bewerten</button>`
          :`<label class="ek90-in"><input type="range" min="1" max="10" step="0.5" value="${x.km!=null?x.km/10:5}" data-ek90in class="${x.km==null?'leer':''}"><output>${x.km!=null?Math.round(x.km):'du?'}</output></label>`}</div>`; }).join('')||'<p class="note">Niemand in dieser Auswahl.</p>'}</div></div>`;
  B.querySelectorAll('[data-ek90]').forEach(b=>b.onclick=()=>{ SV90.eyeCat=b.dataset.ek90; sv90EyeKat(B); });
  B.querySelectorAll('[data-es90]').forEach(b=>b.onclick=()=>{ SV90.eyeScope=b.dataset.es90; sv90EyeKat(B); });
  B.querySelectorAll('[data-eyp]').forEach(b=>b.onclick=()=>sv90EyeOpen(b.dataset.eyp));
  B.querySelectorAll('[data-ek90in]').forEach(i=>{ const o=i.nextElementSibling;
    i.oninput=()=>{ o.textContent=Math.round(+i.value*10); i.classList.remove('leer'); };
    i.onchange=async()=>{ const pid=i.closest('[data-ek90p]').dataset.ek90p, p=sv4P(pid), E=sv4Eye(pid), mine=E&&E.mine;
      const rec={player_id:pid,saison:s}; SV4_EYE.forEach(([kk])=>{ rec[kk]=mine&&mine[kk]!=null?+mine[kk]:null; }); rec[k]=+i.value;
      ['anlass','gesehen_am','gesehen_bei','notiz'].forEach(f=>{ if(mine&&mine[f]!=null)rec[f]=mine[f]; });
      if(!rec.anlass)rec.anlass=p&&p.own?'training':'scouting';
      i.disabled=true; try{ await sv4EyeSave(rec); kToast('✓ '+lbl(k,p)+' für '+(p?p.name:'')+': '+Math.round(+i.value*10)); try{ SV70.cache.clear(); }catch(e){} sv90EyeKat(B); }catch(e){ i.disabled=false; kToast('⚠️ '+e.message); } }; });
}
// Profil: erst der Schnitt, die Einzelbewertungen der Kollegen eingeklappt
{ const _ef90=pf4EyeForm; pf4EyeForm=function(box,p){
  const r=_ef90.apply(this,arguments);
  try{ const l=box.querySelector('.ey4-l'); if(l&&!l.closest('details')){ const E=sv4Eye(p.id);
      const avg=E?SV4_EYE.map(([k,,ab])=>E.avg[k]!=null?`${ab} ${Math.round(E.avg[k]*10)}`:'').filter(Boolean).join(' · '):'';
      const d=document.createElement('details'); d.className='ey90-d'; d.innerHTML=`<summary>Einzelbewertungen der Planer (${E?E.all.length:0})</summary>`;
      l.before(d); d.appendChild(l); const h=l.querySelector('h5'); if(h)h.remove();
      if(avg)d.insertAdjacentHTML('beforebegin',`<div class="ey90-avg"><b>Schnitt aller Planer</b><span>${svEsc(avg)}</span></div>`); } }catch(e){}
  return r; }; }

/* =====================================================================
   Kader: Verfügbarkeit, Sekundärspieler, Reserve, freie Plätze, Stand der Planung
   ===================================================================== */
const SV90_VF={eingeschraenkt:['eingeschränkt','Zählt nur halb. Zum Beispiel Schichtdienst, Studium weiter weg, oft verletzt.'],nein:['nicht verfügbar','Zählt in diesem Zeitraum nicht. Zum Beispiel Auslandssemester, lange Verletzung.']};
function sv90Verf(p,s){ const r=sv4SS(p.id,s); return r&&r.verfuegbar?{v:r.verfuegbar,g:r.verf_grund||''}:null; }
{ const _ak90=sv60Aktiv; sv60Aktiv=function(p,s,team){ const V=sv90Verf(p,s); if(V&&V.v==='nein')return false; return _ak90.apply(this,arguments); }; }
{ const _cv90=sv60Cov; sv60Cov=function(all,s,team){
  const V=_cv90.apply(this,arguments);
  try{ const C=V.C, halb=p=>{ const x=sv90Verf(p,s); return x&&x.v==='eingeschraenkt'; };
    V.rows.forEach(n=>{ const eh=n.haupt.filter(halb).length, en=n.neben.filter(halb).length; if(!eh&&!en)return;
      const d=eh*0.5+en*C.neben*0.5; n.cov-=d; n.covSicher-=d; n.eing=eh+en;
      n.gap=Math.max(0,Math.ceil(n.soll-n.cov-1e-9)); n.risk=Math.max(0,Math.ceil(n.soll-n.covSicher-1e-9)); });
    V.eing=V.aktiv.filter(halb).length;
  }catch(e){}
  return V; }; }
{ const _row90=kd4Row; kd4Row=function(p,s,team){
  let h=_row90.apply(this,arguments);
  try{ const V=sv90Verf(p,s); if(V){ const L=SV90_VF[V.v];
      h=h.replace(/(<button type="button" class="kr4-n"[^>]*><b>[^<]*<\/b><small>)/,`$1<i class="si60 vf90 ${V.v}" title="${svEsc(L[1])}">${L[0]}${V.g?': '+svEsc(V.g):''}</i> `);
      h=h.replace('class="kr4',`class="kr4 vf90r ${V.v==='nein'?'ina60':'halb90'}`); } }catch(e){}
  return h; }; }

// Zukunfts-Menü: Stand der Planung auf einen Blick, Verfügbarkeit, Verlauf
{ const _zm90=kd4ZukMenu; kd4ZukMenu=function(btn,pid){
  const r=_zm90.apply(this,arguments);
  try{ const m=document.querySelector('.zm4'); if(!m||m.querySelector('.zm90'))return r;
    const p=sv4P(pid), s=kd4S(), t=sv60Target(s), row=sv4SS(pid,t), cur=sv4SS(pid,s)||{}, team=sv4Team(p,t)||KD4.team, g=sv60LastG(pid), si=sv60Si(p,t);
    const Zg=typeof SV80_Z!=='undefined'?SV80_Z:{};
    // Zweite Mannschaft und inaktiv gelten für den angezeigten Zeitraum (in der laufenden Saison also sofort)
    const t2b=m.querySelector('[data-t2]'), inb=m.querySelector('[data-ina]'), t0=sv4Team(p,s)||KD4.team;
    const done=async(upd,msg,ss)=>{ m.remove(); try{ await sv4SSSet(pid,ss,upd); kToast('✓ '+p.name+': '+msg); kd4Render(); }catch(e){ kToast('⚠️ '+e.message); } };
    if(t2b){ t2b.innerHTML=(cur.team2?'✓ ':'')+'Auch in der '+(t0==='2'?'Ersten':'Zweiten')+' einsetzbar'+(s===sv4S()?' (jetzt)':'');
      t2b.onclick=e=>{ e.stopPropagation(); const want=t0==='2'?'1':'2'; done({team2:cur.team2?null:want},cur.team2?'nur noch '+SV4_TEAM[t0]:'auch '+SV4_TEAM[want],s); }; }
    if(inb){ inb.innerHTML=cur.inaktiv?'✓ Inaktiv ('+svEsc(cur.inaktiv)+'), wieder aktiv setzen':'Inaktiv setzen (Reserve, zählt nicht)';
      inb.onclick=e=>{ e.stopPropagation(); if(cur.inaktiv)return done({inaktiv:null},'wieder aktiv',s);
        const gr=prompt('Warum inaktiv? (z. B. spielt praktisch keine Rolle mehr, Pause)',''); if(gr===null){ m.remove(); return; } done({inaktiv:(gr.trim()||'Pause').slice(0,80)},'inaktiv',s); }; }
    const vf=cur.verfuegbar||'';
    const sec=document.createElement('div'); sec.className='zm90';
    sec.innerHTML=`<b>Stand für ${sv4SL(t)}</b>
      <div class="st90"><span>Systemannahme</span><em>bleibt in der ${svEsc(SV4_TEAM[sv4Team(p,s)||KD4.team]||'Mannschaft')}</em>
        <span>Planung</span><em class="${row?'':'mut'}">${row?svEsc((row.team?SV4_TEAM[row.team]:'nicht mehr bei uns')+' · '+((SV4_ZUK[row.zukunft]||[row.zukunft])[0])):'noch nichts geplant'}</em>
        <span>Gespräch</span><em class="${g?'':'mut'}">${g?svEsc((Zg[g.zukunft]||g.zukunft||'ohne Tendenz')+' · '+sv4D(g.datum)):'noch keins'}</em>
        <span>Zusage</span><em class="${si==='zusage'||si==='fakt'?'ok':'mut'}">${si==='fakt'?'steht fest':si==='zusage'?'ja':'nein'}</em></div>
      <b>Verfügbar ${s===sv4S()?'bis Saisonende':sv4SL(s)}</b>
      <div class="zm60-si">${[['','voll'],['eingeschraenkt','eingeschränkt'],['nein','nicht verfügbar']].map(([k,l])=>`<button type="button" data-vf90="${k}" class="si60 ${vf===k?'on':''}">${l}</button>`).join('')}</div>`;
    const anchor=m.querySelector('.zm60')||m.lastElementChild; if(anchor&&anchor.nextSibling)m.insertBefore(sec,anchor.nextSibling); else m.appendChild(sec);
    sec.querySelectorAll('[data-vf90]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.vf90;
      if(!k)return done({verfuegbar:null,verf_grund:null},'voll verfügbar',s);
      const gr=prompt(k==='nein'?'Warum nicht verfügbar? (z. B. Auslandssemester)':'Was schränkt ein? (z. B. Schichtdienst)',cur.verf_grund||''); if(gr===null){ m.remove(); return; }
      done({verfuegbar:k,verf_grund:gr.trim().slice(0,80)||null},SV90_VF[k][0],s); });
    const vw=document.createElement('div'); vw.className='zm90v'; m.appendChild(vw);
    sv90VerlaufBox(vw,q=>q.eq('tabelle','spieler_saison').eq('player_id',pid),false).addEventListener('click',e=>e.stopPropagation());
    const r2=btn.getBoundingClientRect(); m.style.top=Math.max(8,Math.min(window.innerHeight-m.offsetHeight-10,r2.bottom+6))+'px';
  }catch(e){ console.warn('Zukunft 0.7',e); }
  return r; }; }

// Kaderplan-Liste: Zeiträume, freie Plätze, Sekundärspieler, Reserve
{ const _kr90=kd4Render; kd4Render=function(){
  const r=_kr90.apply(this,arguments);
  try{ const P=document.getElementById('panel-kader'); if(!P||!P.querySelector('.kd4'))return r;
    const s=kd4S(), team=KD4.team, all=kd4Members(team,s), C=sv60C(), md=x=>{ const [mm,dd]=String(x).split('-'); return (+dd)+'.'+(+mm)+'.'; };
    // Zeiträume als Wechselperioden
    P.querySelectorAll('[data-ks]').forEach(b=>{ const x=b.dataset.ks; if(!b.querySelector('small'))b.insertAdjacentHTML('beforeend',`<small class="pz90">${x===sv4S()?'Winterfenster':'Sommerfenster'}</small>`); });
    const top=P.querySelector('.kd4-top > .note.small');
    if(top&&!P.querySelector('.pz90t'))top.insertAdjacentHTML('afterend',`<p class="note small pz90t">Geplant wird in Wechselperioden: <b>${sv4SL(sv4S())}</b> bis zum Winterfenster (${md(C.winter.von)} bis ${md(C.winter.bis)}), Verstärkung am schnellsten aus der Zweiten oder der A-Jugend. <b>${sv4SL(sv4SAdd(sv4S(),1))}</b> und <b>${sv4SL(sv4SAdd(sv4S(),2))}</b> über das Sommerfenster (${md(C.sommer.von)} bis ${md(C.sommer.bis)}).</p>`);
    const list=P.querySelector('.kd4-list'); if(!list||SV60.view==='backup')return r;
    const groups=[...list.querySelectorAll(':scope > .kl4:not(.out)')].slice(0,KD4_LINES.length);
    // Freie Plätze je Position als eigene Zeilen
    const V=sv60Cov(all,s,team);
    V.rows.filter(n=>n.gap>0).forEach(n=>{ const gi=KD4_LINES.findIndex(([,ps])=>ps.includes(n.pos)), G=groups[gi]; if(!G)return;
      const bed=SV4.bed.find(b=>b.pos===n.pos&&b.saison===s&&b.team===team&&!['erledigt','verworfen'].includes(b.status));
      for(let i=0;i<Math.min(3,n.gap);i++)G.insertAdjacentHTML('beforeend',`<div class="kr4 frei90"><span class="kr4-pos">${svEsc(n.pos)}</span><span class="fr90-t"><b>Freier Platz</b><small>Bedarf ${svEsc(SV4_POSL[n.pos]||n.pos)}${n.eing?' · eingeschränkt Verfügbare zählen halb':''}</small></span>
        ${bed?`<button type="button" class="lk4" data-bedopen90="${bed.id}">📋 Bedarf läuft</button>`:`<button type="button" class="lk4" data-fr90="${svEsc(n.pos)}">${SVI('plus')} Bedarf anlegen</button>`}</div>`); });
    // Reserve: inaktiv oder nicht verfügbar, zählt nicht
    const res=[...list.querySelectorAll('.kr4.ina60')].filter(x=>!x.closest('.out'));
    if(res.length){ const d=document.createElement('details'); d.className='kl4 res90'; d.open=true; d.innerHTML=`<summary>Reserve · zählen nicht<i>${res.length}</i></summary>`;
      res.forEach(x=>d.appendChild(x)); const out=list.querySelector(':scope > .kl4.out'); if(out)out.before(d); else list.appendChild(d); }
    // Sekundärspieler aus der anderen Mannschaft: sichtbar, aber ausgegraut, zählen dort
    const sek=players.filter(p=>sv4Team(p,s)&&sv4Team(p,s)!==team&&sv60Team2(p,s)===team&&!all.includes(p));
    if(sek.length){ const d=document.createElement('div'); d.className='kl4 sek90g';
      d.innerHTML=`<h5>Auch hier einsetzbar<i>${sek.length}</i> <small>zählen in ihrer eigenen Mannschaft</small></h5>${sek.map(p=>kd4Row(p,s,team).replace('class="kr4','class="kr4 sek90r').replace(/<button type="button" class="kr4-z[^"]*" data-kz="[^"]*">[^<]*<\/button>/,`<span class="kr4-z mut">${svEsc(SV4_TEAM[sv4Team(p,s)]||'')}</span>`)).join('')}`;
      const res2=list.querySelector(':scope > .res90')||list.querySelector(':scope > .kl4.out'); if(res2)res2.before(d); else list.appendChild(d); }
    list.querySelectorAll('.sek90g [data-svp]').forEach(b=>b.onclick=()=>openModal(b.dataset.svp));
    list.querySelectorAll('[data-fr90]').forEach(b=>b.onclick=()=>{ if(typeof sc4BedarfEditor==='function')sc4BedarfEditor(null,{pos:b.dataset.fr90,saison:s,team,zeitpunkt:s===sv4S()?'winter':'sommer',grund:'verstaerkung'}); });
    list.querySelectorAll('[data-bedopen90]').forEach(b=>b.onclick=()=>{ SC4.open=b.dataset.bedopen90; goTab('bedarf'); });
  }catch(e){ console.warn('Kaderplan 0.7',e); }
  return r; }; }

// „+ Spieler“: auch einen offenen Platz anlegen, ohne schon einen Namen zu haben
{ const _ap90=kd4AddPicker; kd4AddPicker=function(){
  const r=_ap90.apply(this,arguments);
  try{ const M=document.getElementById('modal'), seg=M&&M.querySelector('[data-am]')&&M.querySelector('[data-am]').parentElement, R=M&&M.querySelector('#kd4R'), q=M&&M.querySelector('#kd4Q');
    if(seg&&R&&!seg.querySelector('[data-am90]')){ seg.insertAdjacentHTML('beforeend','<button type="button" data-am90>Offener Platz</button>');
      const b=seg.querySelector('[data-am90]'); const s=kd4S(), team=KD4.team;
      seg.querySelectorAll('[data-am]').forEach(x=>x.addEventListener('click',()=>{ b.classList.remove('on'); if(q)q.style.display=''; }));
      b.onclick=()=>{ seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); if(q)q.style.display='none';
        R.innerHTML=`<p class="note">Du weißt, dass auf einer Position jemand fehlt, aber noch nicht wer? Lege den Platz als Bedarf an. Er erscheint im Kaderplan als freier Platz und geht direkt ans Scouting.</p>
          <div class="op90">${SV4_POS.map(p=>`<button type="button" data-op90="${p}"><b>${svEsc(p)}</b><span>${svEsc(SV4_POSL[p])}</span></button>`).join('')}</div>`;
        R.querySelectorAll('[data-op90]').forEach(x=>x.onclick=()=>{ closeOverlay(); setTimeout(()=>sc4BedarfEditor(null,{pos:x.dataset.op90,saison:s,team,zeitpunkt:s===sv4S()?'winter':'sommer',grund:'verstaerkung'}),40); }); }; }
  }catch(e){}
  return r; }; }

// Bedarf: wer zählt zum Kader, und die Anforderungen des Trainers
function sv90Wuensche(team,s){ const W=(SV60.cfg&&SV60.cfg.wuensche)||{}; return (W[team+'|'+s]||[]).slice(); }
async function sv90WSave(team,s,L){
  const W=Object.assign({},(SV60.cfg&&SV60.cfg.wuensche)||{}), keep=new Set(sv4Seasons());
  Object.keys(W).forEach(k=>{ if(!keep.has(k.split('|')[1]))delete W[k]; });
  if(L.length)W[team+'|'+s]=L.slice(0,6); else delete W[team+'|'+s];
  await sv60CfgSave(Object.assign({},SV60.cfg||{},{wuensche:W}));
}
{ const _cs90=sv60CfgSave; sv60CfgSave=async function(cfg){ cfg=Object.assign({},cfg||{}); if(!('wuensche' in cfg)&&SV60.cfg&&SV60.cfg.wuensche)cfg.wuensche=SV60.cfg.wuensche; return _cs90.call(this,cfg); }; }
{ const _nh90=kd4NeedHtml; kd4NeedHtml=function(all,s,team){
  let h=_nh90.apply(this,arguments);
  try{ const V=sv60Cov(all,s,team), L=sv90Wuensche(team,s), edit=['admin','vorstand','planer','trainer'].includes(svRole());
    h=h.replace(/(<div class="fr60-t">)/,`$1<span class="def90">Zum Kader zählen alle aktiven, eingeplanten Spieler dieser Mannschaft. Reserve, nicht Verfügbare und Spieler anderer Mannschaften zählen nicht, eingeschränkt Verfügbare halb${V.eing?` (${V.eing} im Moment)`:''}.</span> `);
    h+=`<h4 class="sec60">Anforderungen des Trainers <small>was der Kader können soll, jenseits der Zahlen</small></h4>
      <div class="tw90">${L.map((w,i)=>`<div class="q60 fehlt tw90r"><b>${svEsc(w.t)}</b><span>${w.pos?svEsc(SV4_POSL[w.pos]||w.pos):'ganzer Kader'}</span>
        <div class="btnrow"><button type="button" class="lk4" data-twb90="${i}">${SVI('plus')} Bedarf anlegen</button>${edit?`<button type="button" class="lk4 mut" data-twx90="${i}" title="Entfernen">✕</button>`:''}</div></div>`).join('')||'<p class="note small">Noch keine. Zum Beispiel „insgesamt mehr Tempo“, „ein Sechser, der das Spiel eröffnet“ oder „für die Dreierkette planen“.</p>'}</div>
      ${edit?`<div class="tw90-add"><input id="tw90t" maxlength="60" placeholder="z. B. insgesamt mehr Tempo"><select id="tw90p"><option value="">ganzer Kader</option>${SV4_POS.map(p=>`<option value="${p}">${svEsc(SV4_POSL[p])}</option>`).join('')}</select><button type="button" class="btn sm" data-twadd90>${SVI('plus')} Hinzufügen</button></div>`:''}`;
  }catch(e){ console.warn('Bedarf 0.7',e); }
  return h; }; }
document.addEventListener('click',async e=>{
  const t=e.target.closest&&e.target.closest('[data-twadd90],[data-twx90],[data-twb90]'); if(!t||!t.closest('#panel-kader'))return;
  const s=kd4S(), team=KD4.team, L=sv90Wuensche(team,s);
  if(t.dataset.twb90!=null){ const w=L[+t.dataset.twb90]; if(!w)return; sc4BedarfEditor(null,{pos:w.pos||'ZM',saison:s,team,zeitpunkt:s===sv4S()?'winter':'sommer',grund:'verstaerkung'});
    setTimeout(()=>{ const M=document.getElementById('modal'); if(!M)return; const ro=M.querySelector('#b4ro'); if(ro)ro.value=w.t; const ti=M.querySelector('#b4t'); if(ti){ ti.value=w.t+' '+sv4SL(s); ti.dataset.touched='1'; } },30); return; }
  if(SV90.wBusy)return; SV90.wBusy=true;
  try{
    if(t.dataset.twx90!=null){ L.splice(+t.dataset.twx90,1); await sv90WSave(team,s,L); kToast('Anforderung entfernt'); }
    else { const i=document.getElementById('tw90t'), p=document.getElementById('tw90p'), v=(i&&i.value||'').trim(); if(!v){ kToast('Was soll der Kader können?'); return; }
      if(L.length>=6){ kToast('Höchstens sechs Anforderungen je Mannschaft und Saison'); return; }
      L.push(Object.assign({t:v.slice(0,60)},p&&p.value?{pos:p.value}:{})); await sv90WSave(team,s,L); kToast('✓ Anforderung gespeichert'); }
    kd4Render();
  }catch(x){ kToast('⚠️ '+x.message); } finally{ SV90.wBusy=false; }
});

// Backup je Position: eigener Kader zuerst, dann ausgegraut Zweite, Jugend und Sekundärspieler
sv60BackupHtml=function(all,s,team){
  const L=kd4Lineup(), xi=new Set(Object.values(L.slots)), C=sv60C(), {st}=sv60Starts();
  const aktiv=all.filter(p=>sv60Aktiv(p,s,team));
  const fit=(p,pos)=>kd4Pos(p,s)===pos?3:(p.pos2||[]).includes(pos)?2:((POSSIM[pos]||{})[kd4Pos(p,s)]||0);
  const extra=players.filter(p=>!all.includes(p)&&!sv60Inaktiv(p,s)&&!(sv90Verf(p,s)&&sv90Verf(p,s).v==='nein')).map(p=>{ const t=sv4Team(p,s);
      const src=sv60Team2(p,s)===team&&t!==team?'Sekundär':(team==='1'&&t==='2')?'Zweite':(team!=='A'&&t==='A')?'Jugend':null; return src?{p,src}:null; }).filter(Boolean);
  const cell=(p,pos,tag)=>{ const h=fit(p,pos)===3, V=sv90Verf(p,s);
    return `<button type="button" class="bk60${tag?' grau90':''}" data-svp="${svEsc(p.id)}"><em style="--c:${tierColor(kd4Ovr(p))}">${kd4Ovr(p)}</em><b>${svEsc(p.name)}</b><small>${svEsc(kd4Pos(p,s))}${h?'':' · Neben'}${tag?' · '+tag:''}${kd4Status(p,s,team)==='unsicher'?' · unsicher':''}${V?' · '+SV90_VF[V.v][0]:''}</small></button>`; };
  const lines=SV4_POS.filter(pos=>st[pos]).map(pos=>{
    const need=Math.max(1,Math.round((C.faktor-1)*st[pos]));
    const start=Object.entries(L.slots).filter(([i])=>{ const F=FORMATIONS[L.formation]||[]; return F[i]&&ROLE2POS[F[i][0]]===pos; }).map(([,id])=>sv4P(id)).filter(Boolean);
    const back=aktiv.filter(p=>!xi.has(p.id)&&fit(p,pos)>=2).sort((a,b)=>fit(b,pos)-fit(a,pos)||kd4Ovr(b)-kd4Ovr(a)).slice(0,need+1);
    const more=extra.filter(x=>fit(x.p,pos)>=2).sort((a,b)=>fit(b.p,pos)-fit(a.p,pos)||kd4Ovr(b.p)-kd4Ovr(a.p)).slice(0,3);
    const fehlt=Math.max(0,need-back.length);
    return `<div class="bu60${fehlt?' bad':''}"><div class="bu60-h"><b>${svEsc(SV4_POSL[pos])}</b><span>${st[pos]} in der Elf · ${need} Backup${need>1?'s':''} nötig</span>${fehlt?`<em class="bad">fehlt ${fehlt}</em>`:'<em class="ok">gesichert</em>'}</div>
      <div class="bu60-c"><div><h6>Startelf</h6>${start.map(p=>cell(p,pos)).join('')||'<p class="note small">nicht besetzt</p>'}</div><div><h6>Backup</h6>${back.map(p=>cell(p,pos)).join('')||'<p class="note small bad">niemand</p>'}</div></div>
      ${more.length?`<div class="bu90"><h6>Notfalls <small>zählen nicht im Kader</small></h6>${more.map(x=>cell(x.p,pos,x.src)).join('')}</div>`:''}</div>`; }).join('');
  return `<div class="kd4-lh"><h3>${SV4_TEAM[team]} · ${sv4SL(s)} <small>Backup je Position</small></h3></div>
    <p class="note small">Wer springt ein, wenn einer aus der Startelf (${svEsc(L.formation)}) ausfällt? Nebenpositionen zählen mit, Reserve und nicht Verfügbare nicht. Ausgegraut: Spieler aus der Zweiten, der Jugend oder mit anderer Hauptmannschaft. Wer mehrere Positionen kann, taucht mehrfach auf, zählt aber nur einmal.</p>${lines}`;
};

/* =====================================================================
   Traumelf je Zeitraum: frei planen, auch mit Spielern ohne Zusage
   ===================================================================== */
function sv90TKey(){ const T=SV90.traum; if(!T.s||!sv4Seasons().includes(T.s))T.s=sv4SAdd(sv4S(),1); return T.team+'|'+T.s+'|traum'; }
function sv90TLineup(){ const r=SV4.auf.get(sv90TKey()); return r?{formation:r.formation,slots:Object.assign({},r.slots||{})}:{formation:(SV4.auf.get(SV90.traum.team+'|'+SV90.traum.s+'|haupt')||{}).formation||'4-4-2',slots:{},neu:true}; }
async function sv90TSave(L){
  const T=SV90.traum, row={team:T.team,saison:T.s,art:'traum',formation:L.formation,slots:L.slots,bank:[]};
  const {data,error}=await SVB.sb.from('aufstellungen').upsert(row,{onConflict:'team,saison,art'}).select().single(); if(error)throw new Error(error.message);
  SV4.auf.set(sv90TKey(),data); return data;
}
function sv90Traum(){
  const P=document.getElementById('panel-sxi'); if(!P)return;
  if(!sv4Can()){ return; }
  if(!SV4.loaded){ if(!SV4.loading)sv4Load(); return; }
  // Alte Schattenelf (Startelf, Backup, Ziel auf der Hauptaufstellung) bleibt eingeklappt darunter erreichbar
  let old=P.querySelector(':scope > details.sx90-old'), host=P.querySelector(':scope > .sx90');
  if(!host){ old=document.createElement('details'); old.className='sx90-old pf4-sec'; old.innerHTML='<summary><span>Schattenelf wie bisher (Startelf, Backup, Transferziel)</span></summary>';
    [...P.children].forEach(c=>{ if(!c.classList.contains('info50'))old.appendChild(c); }); host=document.createElement('div'); host.className='sx90'; P.appendChild(host); P.appendChild(old); }
  const T=SV90.traum; sv90TKey(); const L=sv90TLineup(), F=FORMATIONS[L.formation]||FORMATIONS['4-4-2'];
  const lab=x=>x===sv4S()?'Rückrunde '+sv4SL(x):sv4SL(x);
  const card=(id,role,i)=>{ const p=id&&sv4P(id); if(!p)return `<button type="button" class="ps4 empty" data-tslot="${i}" style="left:${F[i][1]}%;top:${F[i][2]}%"><b>+</b><span>${svEsc(role)}</span></button>`;
    const ov=kd4Ovr(p), nm=p.name.split(' '), stat=sv90TStat(p);
    return `<button type="button" class="ps4 ${stat.k}" data-tslot="${i}" style="left:${F[i][1]}%;top:${F[i][2]}%" title="${svEsc(p.name)} · ${svEsc(stat.t)}"><em style="--c:${tierColor(ov)}">${ov}</em><i>${(p.photo||p.photoUrl)?`<img src="${p.photo||p.photoUrl}" alt="" loading="lazy" onerror="this.remove()">`:svEsc(initials(p.name))}</i><b>${svEsc(nm.slice(-1)[0])}</b><span>${svEsc(role)}${stat.k==='ext90'?' · ext':''}</span></button>`; };
  const ids=Object.values(L.slots).filter(id=>sv4P(id)), ps=ids.map(sv4P);
  const avg=A=>A.length?Math.round(A.reduce((a,p)=>a+kd4Ovr(p),0)/A.length):null;
  const kp=SV4.auf.get(T.team+'|'+T.s+'|haupt'), kIds=kp?Object.values(kp.slots||{}).filter(id=>sv4P(id)):[];
  const ext=ps.filter(p=>sv90TStat(p).k==='ext90'), zi=players.filter(p=>{ const r=sv4SS(p.id,T.s); return r&&r.zukunft==='ziel'&&r.team===T.team&&!ids.includes(p.id); });
  host.innerHTML=`<div class="card sx90-top">
      <div class="seg4">${[['1','1. Mannschaft'],['2','2. Mannschaft']].map(([k,t])=>`<button type="button" data-tt90="${k}" class="${T.team===k?'on':''}">${t}</button>`).join('')}</div>
      <div class="seg4 sm">${sv4Seasons().map(x=>`<button type="button" data-ts90="${x}" class="${T.s===x?'on':''}">${svEsc(lab(x))}</button>`).join('')}</div>
      <div class="sx90-f"><select data-tf90 aria-label="Formation">${Object.keys(FORMATIONS).map(f=>`<option${f===L.formation?' selected':''}>${f}</option>`).join('')}</select>
        <span class="note small">Hier darf geträumt werden: jeder Spieler, auch ohne Gespräch. Der verbindliche Kaderplan bleibt davon unberührt.</span></div></div>
    <div class="kd4-main">
      <div class="card"><div class="pitch4 fut-noflip"><div class="pl4"></div>${F.map(([role],i)=>card(L.slots[i],role,i)).join('')}</div></div>
      <div class="card sx90-side">
        <div class="sx90-cmp"><div><span>Traumelf</span><b style="color:${tierColor(avg(ps)||0)}">${avg(ps)??'–'}</b><small>Ø Stärke · ${ps.length}/11</small></div>
          <div><span>Kaderplan</span><b style="color:${tierColor(avg(kIds.map(sv4P))||0)}">${avg(kIds.map(sv4P))??'–'}</b><small>${kp?'Startelf im Kaderplan':'noch keine Aufstellung im Kaderplan'}</small></div></div>
        <h4 class="sec60">Wunschspieler in dieser Elf <small>${ext.length}</small></h4>
        ${ext.map(p=>{ const g=SV4.gs.some(x=>x.player_id===p.id); return `<div class="sx90-w"><button type="button" class="kr4-n" data-svp="${svEsc(p.id)}"><b>${svEsc(p.name)}</b><small>${svEsc((p.cur&&p.cur.club)||p.club||'')} · ${svEsc(sv90TStat(p).t)}</small></button>
          ${g?'<span class="ok small">Gespräch ✓</span>':`<button type="button" class="lk4" data-tg90="${svEsc(p.id)}">💬 Gespräch festhalten</button>`}</div>`; }).join('')||'<p class="note small">Nur eigene Spieler. Setz einen Wunschspieler auf eine Position, um ihn hier zu verfolgen.</p>'}
        ${zi.length?`<h4 class="sec60">Wunschspieler aus dem Kaderplan <small>noch nicht in der Elf</small></h4><div class="chips4">${zi.map(p=>`<span class="chip">${svEsc(p.name)} <i>${svEsc(p.pos||'')}</i></span>`).join('')}</div>`:''}
        <p class="note small">Kommt ein Wunschspieler ins Gespräch, halte es fest. Erst dann kann er im Kaderplan als Neuzugang zählen.</p></div></div>`;
  host.querySelectorAll('[data-tt90]').forEach(b=>b.onclick=()=>{ T.team=b.dataset.tt90; sv90Traum(); });
  host.querySelectorAll('[data-ts90]').forEach(b=>b.onclick=()=>{ T.s=b.dataset.ts90; sv90Traum(); });
  host.querySelector('[data-tf90]').onchange=async e=>{ const f=e.target.value, G=FORMATIONS[f], ids2=Object.keys(L.slots).sort((a,b)=>a-b).map(k=>L.slots[k]).filter(Boolean), sl={};
    G.forEach(([role],i)=>{ const want=ROLE2POS[role], j=ids2.findIndex(id=>{ const p=sv4P(id); return p&&p.pos===want; }); if(j>=0){ sl[i]=ids2[j]; ids2.splice(j,1); } });
    G.forEach((x,i)=>{ if(!sl[i]&&ids2.length)sl[i]=ids2.shift(); });
    try{ await sv90TSave({formation:f,slots:sl}); sv90Traum(); }catch(x){ kToast('⚠️ '+x.message); } };
  host.querySelectorAll('[data-tslot]').forEach(b=>b.onclick=()=>sv90TPick(+b.dataset.tslot));
  host.querySelectorAll('[data-svp]').forEach(b=>b.onclick=()=>openModal(b.dataset.svp));
  host.querySelectorAll('[data-tg90]').forEach(b=>b.onclick=()=>{ kd4GesprEditor(b.dataset.tg90); setTimeout(()=>{ const a=document.getElementById('g4a'); if(a)a.value='verhandlung'; },30); });
}
function sv90TStat(p){
  const T=SV90.traum, t=sv4Team(p,T.s);
  if(p.own&&t===T.team)return {k:'own90',t:'im Kader'};
  if(p.own&&t)return {k:'own90',t:SV4_TEAM[t]||'eigener Spieler'};
  if(p.own)return {k:'own90',t:'eigener Spieler'};
  const b=typeof sv4Bez==='function'?sv4Bez(p):{t:'extern'}; return {k:'ext90',t:b.t||'extern'};
}
function sv90TPick(slot){
  const L=sv90TLineup(), F=FORMATIONS[L.formation]||FORMATIONS['4-4-2'], role=F[slot][0], want=ROLE2POS[role], cur=L.slots[slot];
  const fit=p=>p.pos===want?3:(p.pos2||[]).includes(want)?2:((POSSIM[want]||{})[p.pos]||0);
  const M=svModal(`<h2 style="margin:0 0 4px">${svEsc(role)} in der Traumelf</h2><p class="note">${SV4_TEAM[SV90.traum.team]} · ${SV90.traum.s===sv4S()?'Rückrunde ':''}${sv4SL(SV90.traum.s)} · eigene und fremde Spieler</p>
    <input class="kx-in" id="tp90q" placeholder="Name oder Verein …" autocomplete="off"><div id="tp90r" class="pk4"></div>`);
  const q=M.querySelector('#tp90q'), R=M.querySelector('#tp90r');
  const draw=()=>{ const t=svNorm?svNorm(q.value):q.value.toLowerCase();
    const Lp=players.filter(p=>!p.isJugend||p.own).filter(p=>!t||(svNorm?svNorm(p.name+' '+(p.club||'')):(p.name+' '+(p.club||'')).toLowerCase()).includes(t))
      .sort((a,b)=>(t?0:fit(b)-fit(a))||kd4Ovr(b)-kd4Ovr(a)).slice(0,40);
    R.innerHTML=(cur?`<button type="button" data-tp90="" class="rm"><b>Platz leeren</b></button>`:'')+Lp.map(p=>{ const st=sv90TStat(p);
      return `<button type="button" data-tp90="${svEsc(p.id)}" class="${p.id===cur?'on':''}"><b>${svEsc(p.name)}</b><span>${svEsc((p.cur&&p.cur.club)||p.club||'')} · ${svEsc(svPosTxt(p)||'')} · ${kd4Ovr(p)}</span><i>${svEsc(st.t)}</i></button>`; }).join('')||'<p class="note">Niemand gefunden.</p>';
    R.querySelectorAll('[data-tp90]').forEach(b=>b.onclick=async()=>{ const id=b.dataset.tp90||null, N={formation:L.formation,slots:Object.assign({},L.slots)};
      if(id){ const from=Object.keys(N.slots).find(k=>N.slots[k]===id); if(from!=null){ if(cur)N.slots[from]=cur; else delete N.slots[from]; } N.slots[slot]=id; } else delete N.slots[slot];
      try{ await sv90TSave(N); closeOverlay(); sv90Traum(); }catch(x){ kToast('⚠️ '+x.message); } }); };
  q.oninput=draw; draw(); setTimeout(()=>q.focus(),50);
}
{ const _gt90=goTab; goTab=function(tab){ const r=_gt90.apply(this,arguments); try{ if(svCurTab()==='sxi')sv90Traum(); }catch(e){ console.warn('Traumelf',e); } return r; }; }
{ const _af90=sv4After; sv4After=function(){ const r=_af90.apply(this,arguments); try{ if(svCurTab()==='sxi')sv90Traum(); }catch(e){} return r; }; }

/* =====================================================================
   MScore: Historie, Vorlagen, Form hinten, und für jeden Baustein: warum eigenständig
   ===================================================================== */
const SV90_WARUM={
  level:'Misst, auf welchem Niveau und wie regelmäßig er spielt. In unseren Ligen die verlässlichste Zahl, deshalb das größte Gewicht. Frühere Saisons zählen mit, je älter, desto schwächer: wer schon höher gespielt hat, bekommt einen Teil davon angerechnet.',
  prod:'Misst, was er auf dem Platz bewirkt: vorne Tore, Vorlagen halb und nur als Zusatz (nicht jeder Verein pflegt sie), hinten wenige Gegentore im Verhältnis zur Liga. Wie oft er spielt, steckt schon in Einsatz & Liga und wird hier nicht noch einmal belohnt.',
  share:'Misst, wie wichtig er für seine Mannschaft ist: vorne sein Anteil an den Teamtoren, hinten ob er gesetzt ist. Zehn von 30 Teamtoren tragen mehr als zehn von 80. Das zeigt keine andere Zahl, darum ein eigener Baustein mit kleinem Gewicht.',
  ctx:'Misst nur den Tabellenplatz seiner Mannschaft. Die Liga steckt schon in Einsatz & Liga, deshalb zählt Teamstärke kaum und bei Abwehrspielern gar nicht, weil die Gegentore es schon abbilden.',
  pot:'Misst die Entwicklungsmöglichkeit über das Alter. Keine andere Zahl bildet das ab.',
  trend:'Misst die Richtung, nicht das Niveau: spielt er gerade besser oder schlechter als in der Vorsaison? Vorne über die Torquote, hinten über die Gegentore seiner Mannschaft. Niveau zeigen Einsatz & Liga und Produktion, deshalb ist Form nur ein kleiner Zusatz.',
  presse:'Was die Zeitungen schreiben, als kleines Korrektiv von rund 5 Prozent.',
  scout:'Was erfahrene Augen sehen und in keiner Statistik steht: Tempo, Technik, Zweikampf. Schnitt aller Planer auf der regionalen Skala.',
  trainer:'Nur bei eigenen Spielern: die echten Noten aus Training und Spiel. Automatisch vergebene 3er zählen nicht, die reine Spielbeteiligung steckt schon in Einsatz & Liga.'};
SV90.cache=new Map();
function sv90Stamm(sp,teamSp,tore){ if(sp&&teamSp)return Math.min(1,sp/teamSp); return tore>0?0.6:0.45; }
{ const _sc90=scores; scores=function(p){
  const r=_sc90.apply(this,arguments);
  if(!p||!r||!r.comps||p.isJugend||r._v90)return r;
  const ck=p.id+'|'+SV4.gen+'|'+(typeof TR!=='undefined'&&TR.loaded?TR.st.sessions.length:0)+'|'+r.total; const hit=SV90.cache.get(ck); if(hit)return hit;
  if(SV90.cache.size>6000)SV90.cache.clear();
  const o=Object.assign({},r,{comps:r.comps.map(c=>Object.assign({},c)),_v90:true}), known=Object.assign({},r.basisK||{});
  const adj=(key,nv,basis)=>{ const c=o.comps.find(x=>x.k===key); if(!c||c.v==null||nv==null||!isFinite(nv))return;
    nv=Math.round(Math.max(0,Math.min(100,nv))); const d=nv-c.v; if(basis!=null)c.basis=basis; if(!d)return;
    if(c.w&&p.adjTo==null&&o.sum)o.total=Math.round(Math.max(0,Math.min(100,o.total+d*c.w/o.sum))*10)/10; c.v=nv; o[key]=nv; };
  try{
    // 1) Einsatz & Liga: frühere Saisons mit Abklingen (nur nach oben, niemand wird für eine starke Vergangenheit bestraft)
    const lv=o.comps.find(c=>c.k==='level'), useCur=!!(p.cur&&p.cur.spiele>=3), H=[];
    if(useCur&&p.liga)H.push({y:'25/26',l:p.liga,st:sv90Stamm(p.einsaetze,p.teamSp,p.tore),d:0.8});
    if(p.prev&&p.prev.liga)H.push({y:'24/25',l:p.prev.liga,st:sv90Stamm(null,null,p.prev.tore),d:useCur?0.5:0.65});
    if(lv&&H.length){ const best=H.map(h=>({h,v:(SV4_LVL[ligaBase(h.l)]||0)*(0.35+0.65*h.st)*h.d})).sort((a,b)=>b.v-a.v)[0];
      if(best&&best.v>lv.v+2)adj('level',lv.v+(best.v-lv.v)*0.5,lv.basis+` · Früher höher: ${best.h.y} in der ${LIGA_NAME[ligaBase(best.h.l)]||best.h.l}, zur Hälfte angerechnet und nach Alter der Saison abgeschwächt`); }
    // 2) Vorlagen als Zusatz, halb so viel wie Tore
    let as=p.assists||0, asp=Math.max(1,p.einsaetze||p.teamSp||1);
    if(!as&&p.own&&typeof TR!=='undefined'&&TR.loaded){ const st0=typeof sv50Start==='function'?sv50Start():'2026-07-01'; let n=0,v=0;
      TR.st.sessions.forEach(g=>{ if(g.t!=='spiel'||g.d<st0)return; const a=(g.a||[]).find(x=>x[0]===p.id); if(!a||!(a[1]==='da'||a[1]==='spaet'))return; n++; v+=a[7]||0; }); if(v){ as=v; asp=Math.max(1,n); } }
    if(!r.defMode&&as>0){ const pr=o.comps.find(c=>c.k==='prod'), lw=LIGA_W[ligaBase(p.liga)]||1, bonus=Math.min(12,as/asp*50*lw);
      if(pr&&bonus>=0.5)adj('prod',pr.v+bonus,pr.basis+` · +${Math.round(bonus)} für ${as} Vorlagen (zählen halb so viel wie Tore)`); }
    // 3) Form bei Abwehr und Torwart: Gegentore dieser Saison gegen die Vorsaison, jeweils im Verhältnis zur Liga
    if(r.defMode&&typeof clubFor==='function'&&DATA.ligaGA){ const cl=clubFor(p.club), a=cl&&cl.s2526, b=cl&&cl['s'+sv4S()];
      const la=a&&DATA.ligaGA['2526']?DATA.ligaGA['2526'][a.liga]:null, lb=b&&DATA.ligaGA[sv4S()]?DATA.ligaGA[sv4S()][b.liga]:null;
      if(a&&b&&la&&lb&&a.spiele>=5&&b.spiele>=3){ const ra=a.gegentore/(la*a.spiele), rb=b.gegentore/(lb*b.spiele);
        adj('trend',50+(ra-rb)*80,`Gegentore im Verhältnis zum Liga-Schnitt: diese Saison ${sv4Num(rb,2)}, Vorsaison ${sv4Num(ra,2)} (unter 1 heißt besser als die Liga)`); known.trend=true; } }
    o.comps.forEach(c=>{ if(SV90_WARUM[c.k])c.warum=SV90_WARUM[c.k]; });
    if(r.basisK){ let wa=0,wk=0; Object.keys(known).forEach(c=>{ if(c==='trainer'&&!p.own)return; const w=W[c]||0; wa+=w; if(known[c])wk+=w; }); o.basis=wa?Math.round(wk/wa*100):0; o.basisK=known; }
  }catch(e){ console.warn('MScore 0.7',p.id,e); }
  SV90.cache.set(ck,o); return o;
}; }
{ const _rb90=renderAll; renderAll=function(){ SV90.cache.clear(); return _rb90.apply(this,arguments); }; }
{ const _ph90=pf4ScoreHtml; pf4ScoreHtml=function(p,s){
  const h=_ph90.apply(this,arguments);
  try{ const o=scores(p), keys=[...h.matchAll(/data-i4="(i\d+)"/g)].map(m=>m[1]);
    (o.comps||[]).forEach((c,i)=>{ const I=keys[i]&&SV4_INFO.get(keys[i]); if(I&&c.warum&&I.t===c.t)I.txt=svEsc('Warum eigener Baustein: '+c.warum); }); }catch(e){}
  return h; }; }
if(typeof SV4_MODEL!=='undefined'){
  SV4_MODEL.forEach(m=>{ if(m[0]==='prod')m[2]='Vorne: Tore pro Spiel, ligagewichtet (1,0 Tore je Spiel in der A-Liga = 100), Vorlagen zählen halb als Zusatz. Hinten: Gegentore der Mannschaft im Vergleich zur Liga, nur so weit, wie er selbst gespielt hat.';
    if(m[0]==='level')m[2]='Liga-Grundwert (GL 100 bis D 27) mal Einsatzquote. Hat er früher höher gespielt, wird ein Teil davon angerechnet, je älter, desto weniger.';
    if(m[0]==='trend')m[2]='Vorne die Torquote dieser Saison gegen die Vorsaison, hinten die Gegentore seiner Mannschaft im Verhältnis zur Liga, beides ab drei Spielen.'; });
  if(!SV4_MODEL.some(m=>m[0]==='trainer'))SV4_MODEL.push(['trainer','Trainerbewertung','Nur eigene Spieler: Durchschnitt der echten Noten aus Training und Spiel (Note 1 = 100, Note 6 = 0), ab drei Noten.']);
  { const _mc90=sv4ModelCard; sv4ModelCard=function(){ const r=_mc90.apply(this,arguments);
    try{ const P=document.getElementById('panel-model'), c=P&&P.querySelector('.m4'), t=c&&c.querySelector('table'); if(!t||c.querySelector('.m90'))return r;
      const hd=t.querySelector('thead tr'); if(hd)hd.insertAdjacentHTML('beforeend','<th>Warum eigenständig</th>');
      [...t.querySelectorAll('tbody tr')].forEach((tr,i)=>{ const k=SV4_MODEL[i]&&SV4_MODEL[i][0]; tr.insertAdjacentHTML('beforeend',`<td class="m90w">${svEsc(SV90_WARUM[k]||'')}</td>`); });
      t.insertAdjacentHTML('afterend',`<div class="m90"><h4>Keine Doppelzählung</h4><p class="note">Ein guter Spieler spielt viel, schießt deshalb mehr Tore und ist oft in Form. Damit das nicht dreifach zählt, misst jeder Baustein etwas anderes: <b>Einsatz & Liga</b> das Niveau und die Regelmäßigkeit, <b>Produktion</b> die Wirkung je Spiel, <b>Form</b> nur die Veränderung, <b>Teamstärke</b> nur den Tabellenplatz (kaum Gewicht). Fehlen Daten, zählt ein Baustein nicht, und die Datenbasis im Profil zeigt, wie belastbar der Wert ist. Vereinstreue gehört bewusst nicht in den MScore.</p></div>`); }catch(e){}
    return r; }; }
}

/* ---------- Vereinstreue in fünf Stufen, als Abzeichen ---------- */
const SV90_TREUE=[[80,5,'Vereinsikone'],[60,4,'Herzblut'],[40,3,'Verwurzelt'],[20,2,'Dabei'],[0,1,'Am Anfang']];
function sv90Stufe(score){ if(score==null)return null; const x=SV90_TREUE.find(a=>score>=a[0]); return {n:x[1],t:x[2]}; }
function sv90Herzen(n){ return `<span class="hz90" aria-label="${n} von 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}">♥</i>`).join('')}</span>`; }
{ const _om90=openModal; openModal=function(){ const r=_om90.apply(this,arguments);
  try{ const M=document.getElementById('modal'), T=M&&M.querySelector('.tr70'), p=sv4P(arguments[0]); if(T&&p&&!T.querySelector('.hz90')){ const L=sv70Treue(p), S=L&&sv90Stufe(L.score);
      if(S){ const b=T.querySelector('b'); if(b)b.outerHTML=`<b class="tr90">${sv90Herzen(S.n)}<em>${svEsc(S.t)}</em></b>`; const sm=T.querySelector('small'); if(sm)sm.insertAdjacentHTML('afterbegin',`Stufe ${S.n} von 5 · Wert ${L.score} · `); } } }catch(e){}
  return r; }; }
if(typeof SV50_COLS!=='undefined'&&SV50_COLS.treue)SV50_COLS.treue.h=p=>{ const L=sv70Treue(p), S=L&&sv90Stufe(L.score); return S?`<span title="Vereinstreue: ${svEsc(S.t)} (${L.score})">${sv90Herzen(S.n)}</span>`:'–'; };
{ const _fc90=fcCard; fcCard=function(p,o){ try{ if(p&&p.own&&!(o&&o.badge)){ const L=sv70Treue(p), S=L&&sv90Stufe(L.score); if(S&&S.n>=3)o=Object.assign({},o||{},{badge:`<span class="tb90" title="Vereinstreue: ${svEsc(S.t)}">${'♥'.repeat(S.n)}</span>`}); } }catch(e){} return _fc90.call(this,p,o); }; }

/* =====================================================================
   Sportzentrale Beta 0.7 · Kabine: Urlaub vorab und Materialdienst
   - Spieler tragen Urlaub über ihren Kabinen-Link ein (oder das Trainerteam hier). Für jede Abstimmung im Zeitraum
     stehen sie automatisch auf „nicht dabei“ mit Grund, bekommen keine Einladung und keine Erinnerung,
     und im Training sind sie mit Grund vorbelegt.
   - Materialdienst: ein Team ist für einen Zeitraum zuständig (Standard vier Wochen). Das Trainerteam teilt ein,
     die Kabine zeigt es an, der Kabinen-Bot schreibt den Eingeteilten zum Start und an Trainingstagen.
   ===================================================================== */
const SV91={
  wochen:4,konto:null,request:null,
  get aktuell(){return !!this.konto&&this.konto===SVU?.id&&!window.__svbcOut;},
  get loaded(){return this.aktuell&&!!this.ready;},set loaded(v){this.ready=v;},
  get busy(){return !!this.request;},
  get abw(){return this.aktuell&&this.abwOk&&canTraining()?this.absences:[];},set abw(v){this.absences=v;},
  get md(){return this.aktuell?this.material:[];},set md(v){this.material=v;},
  absences:[],material:[]
};
const SV91_GR={urlaub:'Urlaub',arbeit:'Arbeit',uni:'Schule/Uni',familie:'Familie',privat:'Privat',krank:'Krank',verletzt:'Verletzt'};
const sv91Tag=d=>{ try{ return new Date(d+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}); }catch(e){ return d; } };
const sv91Add=(d,n)=>{ const x=new Date(d+'T12:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); };
async function sv91Load(force){
  const konto=window.__svbcOut?null:SVU?.id;
  if(SV91.konto!==konto){
    Object.assign(SV91,{konto,request:null,loaded:false,abwOk:false,mdOk:false,abw:[],md:[],_m31all:[],_m31f:null});
  }
  if(!konto)return;
  if(!SVB?.sb){
    Object.assign(SV91,{request:null,loaded:true,abwOk:false,mdOk:false,abw:[],md:[]});
    return;
  }
  if(SV91.request)return SV91.request.promise;
  if(SV91.loaded&&!force)return;
  // Ein später Rückwechsel zum selben Konto darf alte Antworten nicht reaktivieren.
  const request=SV91.request={};
  const abfragen=canTraining();
  request.promise=(async()=>{
    try{
      const t=trToday();
      const [absence,material]=await Promise.allSettled([
        abfragen?(async()=>SVB.sb.from('abwesenheiten').select('*').gte('bis',sv91Add(t,-14)).order('von').limit(400))():null,
        (async()=>SVB.sb.from('materialdienst').select('*').gte('bis',sv91Add(t,-120)).order('von').limit(60))()]);
      const a=absence.value,m=material.value;
      if(SV91.request!==request||!SV91.aktuell)return;
      SV91.abwOk=abfragen&&Array.isArray(a?.data)&&!a.error&&canTraining();
      SV91.abw=SV91.abwOk?a.data:[];
      SV91.mdOk=Array.isArray(m?.data)&&!m.error;
      SV91.md=SV91.mdOk?m.data:[];
      SV91.loaded=true;
    }catch(e){console.warn('Kabine 0.7',e);}
    finally{if(SV91.request===request)SV91.request=null;}
  })();
  return request.promise;
}
function sv91Abw(pid,d){ return SV91.abw.find(a=>a.player_id===pid&&a.von<=d&&d<=a.bis)||null; }
function sv91MdAm(d){ return SV91.md.find(m=>m.von<=d&&d<=m.bis)||null; }
const sv91Namen=m=>(m.spieler||[]).map(x=>x.name||(typeof trName==='function'?trName(x.id):x.id));
const sv91Vor=n=>String(n||'').split(' ')[0];

/* ---------- Training: Abwesende sind vorbelegt, auch ohne Abstimmung ---------- */
{ const _df91=sv50Defaults; sv50Defaults=function(datum){
  const D=_df91.apply(this,arguments);
  try{ Object.keys(D.rows).forEach(id=>{ const a=sv91Abw(id,datum), r=D.rows[id]; if(!a||(r.status_src==='abstimmung'&&r.status==='weg'))return;
      if(r.status_src==='abstimmung'&&r.status==='da')return;   // hat trotz Urlaub zugesagt: das zählt
      D.rows[id]={status:'weg',grund:SV91_GR[a.grund]?a.grund:'urlaub',status_src:'abstimmung'}; }); }catch(e){}
  return D; }; }
// Beim Öffnen des Trainings einmal nachladen, damit die Vorbelegung stimmt
{ const _q91=sv50Quick; sv50Quick=function(){ const a=arguments, self=this; if(!SV91.loaded&&canTraining()){ sv91Load().then(()=>_q91.apply(self,a)); return; } return _q91.apply(this,arguments); }; }

/* ---------- Training: wer hat gerade Materialdienst? ---------- */
{ const _vs91=trViewSessions; trViewSessions=function(B){
  const r=_vs91.apply(this,arguments);
  try{ if(!SV91.loaded){ sv91Load().then(()=>{ if(SV91.loaded&&svCurTab()==='training'&&TR.view==='sessions')trRender(); }); return r; }
    const h=B.querySelector('.hero50 .hero50-t'), m=sv91MdAm(trToday()), a=SV91.abw.filter(x=>x.von<=trToday()&&trToday()<=x.bis);
    if(h&&!h.querySelector('.md91h')&&(m||a.length))h.insertAdjacentHTML('beforeend',`<p class="md91h">${m?`🧺 Materialdienst: <b>${svEsc(sv91Namen(m).map(sv91Vor).join(' und '))}</b> bis ${TRC.fmt(m.bis)}`:''}${m&&a.length?' · ':''}${a.length?`🌴 ${a.length} im Urlaub oder abwesend: ${svEsc(a.map(x=>sv91Vor(trName(x.player_id))).join(', '))}`:''}</p>`);
  }catch(e){}
  return r; }; }

/* ---------- Abstimmungen: Materialdienst und Urlaub auf derselben Seite ---------- */
{ const _vp91=kbViewPolls; kbViewPolls=function(B){
  const r=_vp91.apply(this,arguments);
  try{ if(!canTraining())return r;
    if(!SV91.loaded){ sv91Load().then(()=>{ if(SV91.loaded&&svCurTab()==='kabine'&&KB.view!=='kasse')kbRender(); }); return r; }
    const box=document.createElement('div'); box.className='k91'; box.innerHTML=(svrSubOk('training:material')?sv91MdHtml():'')+(svrSubOk('training:urlaub')?sv91AbwHtml():'');
    if(!box.childElementCount)return r;
    const auto=B.querySelector('#kbAuto50'); if(auto)auto.before(box); else B.appendChild(box);
    sv91Wire(box);
  }catch(e){ console.warn('Kabine 0.7',e); }
  return r; }; }
function sv91MdHtml(){
  if(SV91.mdOk===false)return '<div class="card md91"><h3 class="sec50">Materialdienst</h3><p class="note" role="status">Dienstplan konnte nicht geladen werden.</p><button class="btn" type="button" data-md91retry>Erneut laden</button></div>';
  const t=trToday(), cur=sv91MdAm(t), next=SV91.md.filter(m=>m.von>t).slice(0,4), alt=SV91.md.filter(m=>m.bis<t).slice(-2).reverse();
  const row=(m,k)=>`<div class="md91-r ${k}"><div><b>${svEsc(sv91Namen(m).join(', '))}</b><small>${TRC.fmt(m.von)} bis ${TRC.fmt(m.bis)}${m.notiz?' · '+svEsc(m.notiz):''}${k==='jetzt'?(m.start_gesendet_at?' · Nachricht verschickt':' · Nachricht folgt'):''}</small></div>
    <div class="btnrow"><button type="button" class="lk4" data-md91e="${m.id}">Ändern</button><button type="button" class="lk4 mut" data-md91x="${m.id}" title="Löschen">✕</button></div></div>`;
  return `<div class="card md91"><h3 class="sec50">🧺 Materialdienst</h3>
    <p class="note small">Ein Team ist für einen Zeitraum zuständig: Bälle, Leibchen und Hütchen mitbringen und wieder einräumen. Die Eingeteilten sehen es in der Kabine und bekommen zum Start und an Trainingstagen eine WhatsApp-Nachricht (wenn ihre Nummer hinterlegt ist).</p>
    ${cur?`<div class="md91-jetzt"><span>Jetzt dran</span><b>${svEsc(sv91Namen(cur).join(' und '))}</b><small>bis ${sv91Tag(cur.bis)}</small></div>`:'<p class="note">Gerade ist niemand eingeteilt.</p>'}
    ${cur||next.length?`<div class="md91-l">${cur?row(cur,'jetzt'):''}${next.map(m=>row(m,'bald')).join('')}</div>`:''}
    ${alt.length?`<details class="md91-alt"><summary>Zuletzt</summary>${alt.map(m=>row(m,'alt')).join('')}</details>`:''}
    <div class="btnrow"><button type="button" class="btn sm" data-md91n>${SVI('plus')} Team einteilen</button><button type="button" class="btn ghost sm" data-md91v>Nächste Teams vorschlagen</button></div></div>`;
}
function sv91AbwHtml(){
  if(SV91.abwOk===false)return '<div class="card ab91"><p role="status">Abwesenheiten konnten nicht geladen werden.</p><button class="btn" type="button" data-ab91retry>Erneut laden</button></div>';
  const t=trToday(), L=SV91.abw.filter(a=>a.bis>=t);
  return `<div class="card ab91"><h3 class="sec50">🌴 Urlaub & Abwesenheiten</h3>
    <p class="note small">Spieler tragen Urlaub selbst über ihren Kabinen-Link ein. Für jedes Training im Zeitraum sind sie dann automatisch abgemeldet, bekommen keine Erinnerung und stehen im Training mit Grund als entschuldigt drin.</p>
    ${L.length?`<div class="ab91-l">${L.map(a=>`<div class="ab91-r${a.von<=t?' jetzt':''}"><div><b>${svEsc(trName(a.player_id))}</b><small>${sv91Tag(a.von)} bis ${sv91Tag(a.bis)} · ${svEsc(SV91_GR[a.grund]||a.grund)}${a.notiz?' · '+svEsc(a.notiz):''} · ${a.via==='link'?'selbst eingetragen':'vom Trainerteam'}</small></div>
      <button type="button" class="lk4 mut" data-ab91x="${a.id}" title="Löschen">✕</button></div>`).join('')}</div>`:'<p class="note">Niemand hat gerade Urlaub eingetragen.</p>'}
    <div class="btnrow"><button type="button" class="btn ghost sm" data-ab91n>${SVI('plus')} Für einen Spieler eintragen</button></div></div>`;
}
function sv91Wire(box){
  const q=(s,f)=>box.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b));
  for(const [selector,view] of [['[data-md91retry]','material'],['[data-ab91retry]','urlaub']]){
    if(!box.querySelector(selector))continue;
    const konto=SV91.konto,tab=svCurTab(),team=mnCtx();
    const aktuell=()=>box.isConnected&&SV91.aktuell&&konto===SV91.konto&&team===mnCtx()&&svCurTab()===tab&&
      (tab==='kabine'||(tab==='training'&&TR.view===view))&&svrSubOk('training:'+view);
    q(selector,async b=>{
      if(b.disabled||!aktuell())return;
      b.disabled=true;b.textContent='Lädt …';
      try{await sv91Load(true);}
      finally{
        if(b.isConnected){b.disabled=false;b.textContent='Erneut laden';}
        if(aktuell()&&tab==='kabine')kbRender();
