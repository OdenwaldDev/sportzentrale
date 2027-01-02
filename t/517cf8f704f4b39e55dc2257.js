  const off = hvOffeneAnzeigen(); if(off.length) L.push({ i:null, t:(off.length === 1 ? '1 Anzeige steht' : off.length + ' Anzeigen stehen') + ' noch nicht im Plan: ' + off.slice(0, 6).map(a => shpKurz(a.firma)).join(', ') + (off.length > 6 ? ' und weitere' : '') + '.' });
  return L; }
function hvHinweise(B){ const H = B.querySelector('#hvHin'); if(!H) return; const L = hvHinweisListe(), fehlt = (HV.d.anzeigen || []).filter(a => !a.bild).length, darf = !!HV.d.planen;
  H.innerHTML = `<section class="card hv-hin"><h3 class="sh-k">Vor dem Druck</h3>${L.length ? `<p class="sh-sub">${L.length === 1 ? 'Ein Punkt ist' : L.length + ' Punkte sind'} noch offen. Antippen springt zur Seite.</p><div class="hv-hl">${L.slice(0, 60).map(x => x.i == null ? `<div class="hv-hz"><span class="sh-pill gr">Heft</span><span>${hvE(x.t)}</span></div>` : `<button type="button" class="hv-hz" data-hv-hin="${x.i}"><span class="sh-pill warn">Seite ${x.i + 1}</span><span>${hvE(x.t)}</span></button>`).join('')}</div>` : '<p class="sh-sub">Alles da. Das Heft kann in den Druck.</p>'}
    ${darf && fehlt ? `<div class="sh-akt"><button type="button" class="btn ghost" id="hvViele">Druckvorlagen einlesen</button><input type="file" id="hvVieleF" accept="image/jpeg,image/png,image/webp" multiple hidden></div><p class="note">Mehrere Bilder auf einmal: Der Dateiname beginnt mit dem Namen der Firma. Was sich nicht zuordnen lässt, wird genannt.</p>` : ''}</section>`;
  H.querySelectorAll('[data-hv-hin]').forEach(b => b.onclick = () => (HV.d.planen ? hvWaehlen(+b.dataset.hvHin) : hvGeh(+b.dataset.hvHin)));
  const v = H.querySelector('#hvViele'), f = H.querySelector('#hvVieleF'); if(v && f){ v.onclick = () => f.click(); f.onchange = () => hvVieleVorlagen([...f.files]); }
  B.querySelectorAll('#hvLeiste [data-hv-geh]').forEach(b => b.classList.toggle('hin', hvWarn(+b.dataset.hvGeh).length > 0)); }

/* ---------- Druckvorlagen und Fotos hochladen ---------- */
function hvHochFehler(e){ const m = String((e && e.message) || e); return /row-level security|not authorized|unauthorized|403/i.test(m) ? 'Zum Hochladen fehlt dir das Recht. Das können die Leitung im Bereich Partner und die Redaktion.' : 'Hochladen hat nicht geklappt: ' + m; }
async function hvVorlageHoch(a, file){ const v = await hsBildKlein(file, 2600), pfad = 'anzeigen/' + a.id + '-' + Date.now().toString(36) + '.jpg';
  const up = await SVB.sb.storage.from('stadionheft').upload(pfad, v.blob, { contentType:'image/jpeg', upsert:false }); if(up.error) throw new Error(hvHochFehler(up.error));
  await shRpc('stadionheft_anzeige_bild', { p_id:a.id, p_pfad:pfad }); a.bild = pfad; await hsBildLaden('az:' + a.id, v.blob); HV.pf['az:' + a.id] = pfad; }
async function hvFotoHoch(file){ const v = await hsBildKlein(file, 2600), pfad = 'seiten/' + HV.heft + '/' + Date.now().toString(36) + '.jpg';
  const up = await SVB.sb.storage.from('stadionheft').upload(pfad, v.blob, { contentType:'image/jpeg', upsert:false }); if(up.error) throw new Error(hvHochFehler(up.error));
  await hsBildLaden('f:' + pfad, v.blob); HV.pf['f:' + pfad] = pfad; return pfad; }
async function hvVieleVorlagen(F){ const A = HV.d.anzeigen || [], ohne = [], B = shOrt(); let n = 0; if(!F.length) return;
  const finde = name => { const roh = name.replace(/\.[^.]+$/, ''), id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(roh); if(id){ const a = A.find(x => x.id === id[0].toLowerCase()); if(a) return a; }
    const k = hsNorm(roh); return A.filter(a => { const f = hsNorm(shpKurz(a.firma)); return f.length >= 4 && (k.startsWith(f) || k.includes(f)); }).sort((x, y) => hsNorm(shpKurz(y.firma)).length - hsNorm(shpKurz(x.firma)).length)[0] || null; };
  for(let i = 0; i < F.length; i++){ const a = finde(F[i].name); kToast(`Lese ein: ${i + 1} von ${F.length}`); if(!a){ ohne.push(F[i].name); continue; }
    try{ await hvVorlageHoch(a, F[i]); n++; }catch(e){ ohne.push(F[i].name + ' (' + e.message + ')'); } }
  hvNeuZeichnen(); if(B) hvLeiste(B);
  svModal(`<div class="mhead" data-orga-foto="studio"><div><h2 style="margin:0">Druckvorlagen eingelesen</h2><div class="msub">${n} von ${F.length} zugeordnet</div></div></div>${ohne.length ? `<p class="note">Nicht zugeordnet:</p><ul class="hv-ul">${ohne.slice(0, 40).map(x => `<li>${hvE(x)}</li>`).join('')}</ul>` : '<p class="note">Alle Bilder haben ihre Anzeige gefunden.</p>'}<div class="pz-tc-dlgk"><button type="button" class="btn" id="hvVOk">Fertig</button></div>`).querySelector('#hvVOk').onclick = () => closeOverlay(); }

/* ---------- Seite bearbeiten ---------- */
function hvGeaendert(){ if(HV.ed == null || !HV.entwurf) return false; return JSON.stringify(hvSauber(HV.entwurf)) !== JSON.stringify(hvSauber(HV.d.seiten[HV.ed].daten || {})); }
// Vor dem Weggehen sichern. false heißt: es hat nicht geklappt, hierbleiben.
async function hvVerlassen(){ if(HV.ed == null) return true; if(hvGeaendert() && !(await hvSpeichern(true))) return false; HV.ed = null; HV.entwurf = null; return true; }
async function hvWaehlen(i){ if(!HV.d.planen){ return hvGeh(i); } if(HV.ed === i) return; if(!(await hvVerlassen())) return;
  const s = HV.d.seiten[i]; HV.vAuto = (HV.C && HV.C.V || [])[i] || null; HV.ed = i; HV.i = i; HV.entwurf = JSON.parse(JSON.stringify(s.daten || {}));
  // Dauerseiten fangen mit dem Stand aus dem letzten Heft an
  if(!Object.keys(HV.entwurf).length && (s.typ === 'training' || s.typ === 'impressum') && (HV.auto.vorlage || {})[s.typ]) HV.entwurf = JSON.parse(JSON.stringify(HV.auto.vorlage[s.typ]));
  hvSetzen(); const B = shOrt(); if(!B) return; hvBuch(B); hvEditor(B); hvBilder();
  const ed = B.querySelector('#hvEd'); if(ed && innerWidth < 900) try{ B.querySelector('.hv-buehne').scrollIntoView({ block:'start', behavior:'smooth' }); }catch(e){} }
async function hvSpeichern(still){ const i = HV.ed, s = HV.d.seiten[i], d = hvSauber(HV.entwurf); if(!d.text) delete d.ki;
  try{ await shRpc('stadionheft_seite_inhalt', { p_id:s.id, p_daten:d }); s.daten = d; HV.entwurf = JSON.parse(JSON.stringify(d)); if(!still) kToast('Seite ist gespeichert.'); hvSetzen(); HV.vAuto = (HV.C.V || [])[i] || null; return true; }
  catch(e){ kToast(e.message); return false; } }
function hvEdZu(){ HV.ed = null; HV.entwurf = null; hvSetzen(); const B = shOrt(); if(B){ const ed = B.querySelector('#hvEd'); if(ed){ ed.hidden = true; ed.innerHTML = ''; } B.querySelector('#hvHaupt').classList.remove('mit'); hvBuch(B); hvLeiste(B); hvHinweise(B); } }
function hvSpielText(g){ return hsTagKurz(g.d) + ' ' + g.heim + ' - ' + g.gast + ' ' + g.th + ':' + g.tg; }
function hvZeilenText(Z){ return (Z || []).map(z => [z.m, z.z, z.o, z.t].map(x => String(x || '').replace(/\s*\n\s*/g, ', ')).join('; ').replace(/(; )+$/, '')).join('\n'); }
function hvZeilenLesen(t){ return String(t || '').split('\n').map(l => l.split(';').map(x => x.trim())).filter(p => p[0]).map(p => ({ m:p[0], z:p[1] || '', o:p[2] || '', t:p.slice(3).join('; ') })); }
function hvExtraText(E){ return (E || []).map(e => [hsDatum(e.d), e.t, e.u].filter(Boolean).join('; ')).join('\n'); }
function hvExtraLesen(t){ return String(t || '').split('\n').map(l => l.split(';').map(x => x.trim())).map(p => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(p[0] || ''); return m && p[1] ? { d:`${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`, t:p[1], u:p.slice(2).join('; ') } : null; }).filter(Boolean); }

function hvEditor(B){ const ed = B.querySelector('#hvEd'), i = HV.ed, s = HV.d.seiten[i], d = HV.entwurf, T = SHP_TYP[s.typ] || SHP_TYP.frei, v = (HV.C.V || [])[i] || {}, fort = (HV.C.fort || {})[i]; if(!ed) return;
  B.querySelector('#hvHaupt').classList.add('mit'); ed.hidden = false;
  const feld = (k, name, opt) => { opt = opt || {}; return `<label class="field${opt.cls ? ' ' + opt.cls : ''}"><span>${name}${opt.hilfe ? ` <small>${opt.hilfe}</small>` : ''}</span>${opt.lang ? `<textarea data-hv-f="${k}" rows="${opt.lang}" maxlength="${opt.max || 12000}">${hvE(opt.wert != null ? opt.wert : d[k])}</textarea>` : `<input data-hv-f="${k}" maxlength="${opt.max || 160}" value="${hvE(d[k])}" autocomplete="off">`}</label>`; };
  const foto = name => `<div class="hv-foto"><span class="hv-fl">${name}</span>${d.foto ? `<span class="sh-pill ok">Foto ist da</span><button type="button" class="btn ghost sh-kn" id="hvFotoWeg">Foto entfernen</button>` : ''}<button type="button" class="btn ghost sh-kn" id="hvFotoB">${d.foto ? 'Anderes Foto' : 'Foto wählen'}</button><input type="file" id="hvFotoF" accept="image/jpeg,image/png,image/webp" hidden></div>${d.foto && s.typ !== 'titel' ? feld('bu', 'Bildunterschrift', { max:200 }) : ''}`;
  const anz = id => { const a = id && (HV.d.anzeigen || []).find(x => x.id === id); return a ? `<div class="hv-foto"><span class="hv-fl">${hvE(shpKurz(a.firma))}<small>${a.groesse === '1/1' ? 'ganze Seite' : 'halbe Seite'}</small></span><span class="sh-pill ${a.bild ? 'ok' : 'warn'}">${a.bild ? 'Druckvorlage ist da' : 'Druckvorlage fehlt'}</span><button type="button" class="btn ghost sh-kn" data-hv-vl="${a.id}">${a.bild ? 'Ersetzen' : 'Hochladen'}</button></div>` : ''; };
  let innen = '';
  if(fort != null && !Object.keys(hvSauber(d)).length) innen += `<p class="note">Hier läuft der Text von Seite ${fort.von + 1} weiter. Wenn du hier selbst etwas einträgst, wird es eine eigene Seite.</p>`;
  if(s.typ === 'titel') innen += `<p class="note">Von selbst steht hier das nächste Heimspiel. Mit einer eigenen Zeile ersetzt du es.</p>` + feld('kopf', 'Eigene Zeile', { hilfe:'statt des Heimspiels' }) + feld('dach', 'Kleine Zeile darüber') + feld('vorspann', 'Zeile darunter', { lang:2, max:300 }) + foto('Titelbild');
  else if(s.typ === 'inhalt') innen += `<p class="note">Das Verzeichnis baut sich aus den Überschriften der Seiten.</p>` + feld('kopf', 'Überschrift', { hilfe:'sonst: In diesem Heft' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + feld('text', 'Begrüßung', { lang:7, hilfe:'steht rechts im Kasten' });
  else if(s.typ === 'erste' || s.typ === 'zweite'){ const G = ((HV.auto.spiele || {})[v.sub || (s.typ === 'erste' ? 'A' : 'D2')] || []), jetzt = v.auto ? (v.art === 'bericht' && v.g ? 'Spielbericht ' + hvSpielText(v.g) : v.art === 'ergebnisse' ? 'Ergebnisse im Überblick' : v.art === 'vorschau' ? 'Die nächsten Spiele' : 'freie Seite') : '';
    innen += `<label class="field"><span>Was zeigt die Seite?</span><select data-hv-f="art"><option value="">Von selbst${jetzt ? ' (jetzt: ' + hvE(jetzt) + ')' : ''}</option><option value="bericht"${d.art === 'bericht' ? ' selected' : ''}>Spielbericht</option><option value="ergebnisse"${d.art === 'ergebnisse' ? ' selected' : ''}>Ergebnisse im Überblick</option><option value="vorschau"${d.art === 'vorschau' ? ' selected' : ''}>Die nächsten Spiele</option><option value="text"${d.art === 'text' ? ' selected' : ''}>Freier Beitrag</option></select></label>`
      + `<label class="field" id="hvSpielF"${d.art === 'bericht' ? '' : ' hidden'}><span>Welches Spiel?</span><select data-hv-f="spiel"><option value="">bitte wählen</option>${G.map(g => `<option value="${hvE(g.id)}"${d.spiel === g.id ? ' selected' : ''}>${hvE(hvSpielText(g))}</option>`).join('')}</select>${G.length ? '' : '<small>Seit dem letzten Heft gibt es noch keine Spiele mit Ergebnis.</small>'}</label>`
      + feld('dach', 'Kleine Zeile darüber') + feld('kopf', 'Überschrift') + feld('vorspann', 'Vorspann', { lang:2, max:500 }) + feld('text', 'Text', { lang:10, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + foto('Foto')
      + ((d.art || v.art) === 'bericht' ? `<label class="sh-schalter"><input type="checkbox" data-hv-c="zeigen"${d.zeigen === 'ohne' ? '' : ' checked'}><span><b>Aufstellung zeigen</b><small>steht unten auf der Seite, kommt aus dem Spielbericht</small></span></label>` : ''); }
  else if(s.typ === 'tabelle') innen += `<label class="field"><span>Welche Tabellen?</span><select data-hv-f="welche"><option value="">Beide</option><option value="A"${d.welche === 'A' ? ' selected' : ''}>Nur ${HS_LIGA.A}</option><option value="D2"${d.welche === 'D2' ? ' selected' : ''}>Nur ${HS_LIGA.D2}</option></select></label>` + feld('text', 'Anmerkung unter der Tabelle', { lang:3, max:600 }) + `<p class="note">Die Tabellen kommen aus dem Daten-Update${HV.auto.tabelle_stand ? ', Stand ' + hvE(hsDatum(HV.auto.tabelle_stand)) : ''}.</p>`;
  else if(s.typ === 'termine'){ const E = HV.auto.termine || [], weg = new Set(d.weg || []);
    innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Termine' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + `<p class="note">Heimspiele und öffentliche Termine aus dem Kalender stehen von selbst da. Sitzungen und Internes kommen nicht ins Heft.</p>`
      + (E.length ? `<div class="hv-liste">${E.map(e => `<label class="sh-schalter"><input type="checkbox" data-hv-weg="${hvE(e.id)}"${weg.has(e.id) ? '' : ' checked'}><span><b>${hvE(e.titel)}</b><small>${hvE(hsTagKurz(e.d))}${e.ort ? ' · ' + hvE(e.ort) : ''}</small></span></label>`).join('')}</div>` : '')
      + feld('extra', 'Weitere Termine', { lang:4, wert:hvExtraText(d.extra), hilfe:'je Zeile: 24.12.2026; Titel; Zusatz' }); }
  else if(s.typ === 'training') innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Trainingszeiten' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + feld('zeilen', 'Zeiten', { lang:12, wert:hvZeilenText(d.zeilen), hilfe:'je Zeile: Mannschaft; Zeiten; Ort; Trainer' }) + feld('text', 'Hinweis darunter', { lang:2, max:500 }) + `<p class="note">Das nächste Heft übernimmt diese Liste.</p>`;
  else if(s.typ === 'impressum') innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Impressum' }) + feld('text', 'Text', { lang:12, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + `<p class="note">Die Liste der Partner im Heft steht von selbst daneben. Das nächste Heft übernimmt den Text.</p>`;
  else if(s.typ === 'anzeige' || s.typ === 'anzeigen') innen += (anz(s.a) + anz(s.b) || '<p class="note">Für diese Seite ist noch keine Anzeige gewählt.</p>') + `<p class="note">Welche Anzeige hier steht, legst du unter „Seiten planen“ fest.</p>`;
  else innen += feld('dach', 'Kleine Zeile darüber') + feld('kopf', 'Überschrift') + feld('vorspann', 'Vorspann', { lang:2, max:500 }) + feld('text', 'Text', { lang:10, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + foto('Foto') + (s.a ? anz(s.a) : '');
  const text = s.typ !== 'anzeige' && s.typ !== 'anzeigen';
  // Vorschlag der KI: Spielbericht, Vorschau, Begrüßung aus den Daten der App; freie Beiträge werden nur geglättet
  const kiSorte = s.typ === 'inhalt' ? 'gruss' : (s.typ === 'erste' || s.typ === 'zweite') ? 'spiel' : HS_TEXT.includes(s.typ) ? 'frei' : null;
  if(kiSorte) innen += `<div class="hv-ki" id="hvKiB"><b>${kiSorte === 'frei' ? 'Text glätten lassen' : 'Text vorschlagen lassen'}</b><small>${kiSorte === 'frei' ? 'Die KI bringt deinen Text sprachlich in Ordnung. Inhalt, Namen und Zahlen bleiben.' : kiSorte === 'gruss' ? 'Die KI schreibt eine Begrüßung aus dem Heimspiel und den letzten Ergebnissen.' : 'Die KI schreibt aus Ergebnis, Toren, Aufstellung und Tabelle. Mehr weiß sie nicht. Was du dazuschreibst, kommt in den Text.'}</small>
      ${kiSorte === 'frei' ? '' : `<label class="field"><span>Stichworte <small>${kiSorte === 'gruss' ? 'was in die Begrüßung soll' : 'Wetter, Szenen, Stimmen, Besonderes'}</small></span><textarea id="hvStich" rows="2" maxlength="1500">${hvE(HV.stich[s.id] || '')}</textarea></label>`}
      ${kiSorte === 'spiel' ? '<label class="field"><span>Länge</span><select id="hvLaenge"><option value="kurz">kurz</option><option value="mittel" selected>mittel</option><option value="lang">lang</option></select></label>' : ''}
      <button type="button" class="btn ghost" id="hvKi">${kiSorte === 'frei' ? 'Text glätten' : 'Text vorschlagen'}</button></div>`;
  if(d.ki && d.text) innen += `<label class="sh-schalter hv-kip"><input type="checkbox" id="hvKiOk"${d.ki === 'ok' ? ' checked' : ''}><span><b>Text geprüft</b><small>Der Text stammt aus einem Vorschlag der KI. Hake ab, wenn du ihn gelesen und wo nötig geändert hast.</small></span></label>`;
  ed.innerHTML = `<div class="card hv-edk"><div class="hv-edh"><div><h3>Seite ${i + 1}</h3><span class="sh-pill gr">${hvE(T[0])}</span></div><button type="button" class="btn ghost sh-kn" id="hvEdZu">Schließen</button></div>
    <div class="sh-form hv-form">${innen}</div><input type="file" id="hvVlF" accept="image/jpeg,image/png,image/webp" hidden>
    <div class="hv-warn" id="hvEdWarn"></div>
    <div class="sh-akt">${text ? '<button type="button" class="btn" id="hvEdOk">Speichern</button>' : ''}<button type="button" class="btn ghost" id="hvEdVor"${i <= 0 ? ' disabled' : ''}>Seite davor</button><button type="button" class="btn ghost" id="hvEdNach"${i >= HV.d.seiten.length - 1 ? ' disabled' : ''}>Nächste Seite</button></div></div>`;
  const frisch = (neuBauen) => { clearTimeout(HV.zeit); HV.zeit = setTimeout(() => { hvSetzen(); hvBuch(B); hvEdWarn(B); hvHinweise(B); if(neuBauen) hvEditor(B); }, neuBauen ? 0 : 220); };
  // Schreibt jemand auf eine Seite, die von selbst ein Spiel zeigt, bleibt die Seite bei diesem Spiel
  const fest = () => { const va = HV.vAuto; if(d.art || !va || !va.auto || va.leer) return; d.art = va.art; if(va.art === 'bericht' && va.g) d.spiel = va.g.id;
    const sa = ed.querySelector('[data-hv-f="art"]'), ss = ed.querySelector('[data-hv-f="spiel"]'), sf = ed.querySelector('#hvSpielF'); if(sa) sa.value = d.art; if(ss && d.spiel) ss.value = d.spiel; if(sf) sf.hidden = d.art !== 'bericht'; };
  ed.querySelectorAll('[data-hv-f]').forEach(el => { const k = el.dataset.hvF, tun = () => { if(k !== 'art' && k !== 'spiel') fest();
      if(k === 'zeilen') d.zeilen = hvZeilenLesen(el.value); else if(k === 'extra') d.extra = hvExtraLesen(el.value); else d[k] = el.value; if(k === 'art' && d.art !== 'bericht') delete d.spiel; frisch(k === 'art'); };
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', tun); });
  ed.querySelectorAll('[data-hv-c]').forEach(el => el.onchange = () => { if(el.checked) delete d.zeigen; else d.zeigen = 'ohne'; frisch(); });
  ed.querySelectorAll('[data-hv-weg]').forEach(el => el.onchange = () => { const W = new Set(d.weg || []); if(el.checked) W.delete(el.dataset.hvWeg); else W.add(el.dataset.hvWeg); d.weg = [...W]; frisch(); });
  const fb = ed.querySelector('#hvFotoB'), ff = ed.querySelector('#hvFotoF'); if(fb && ff){ fb.onclick = () => ff.click();
    ff.onchange = async () => { const f = ff.files[0]; if(!f) return; fb.disabled = true; fb.textContent = 'Lädt hoch …'; try{ d.foto = await hvFotoHoch(f); fest(); }catch(e){ kToast(e.message); } frisch(true); }; }
  const fw = ed.querySelector('#hvFotoWeg'); if(fw) fw.onclick = () => { delete d.foto; delete d.bu; frisch(true); };
  const vf = ed.querySelector('#hvVlF'); let ziel = null; ed.querySelectorAll('[data-hv-vl]').forEach(b => b.onclick = () => { ziel = (HV.d.anzeigen || []).find(a => a.id === b.dataset.hvVl); vf.click(); });
  vf.onchange = async () => { const f = vf.files[0]; if(!f || !ziel) return; kToast('Lädt hoch …'); try{ await hvVorlageHoch(ziel, f); kToast('Druckvorlage ist da.'); }catch(e){ kToast(e.message); } hvSetzen(); hvBuch(B); hvHinweise(B); hvEditor(B); };
  const st = ed.querySelector('#hvStich'); if(st) st.oninput = () => { HV.stich[s.id] = st.value; };
  const kok = ed.querySelector('#hvKiOk'); if(kok) kok.onchange = () => { d.ki = kok.checked ? 'ok' : 'offen'; frisch(); };
  const kb = ed.querySelector('#hvKi'); if(kb) kb.onclick = () => hvKiHolen(B, kiSorte, fest, frisch);
  ed.querySelector('#hvEdZu').onclick = () => hvVerlassen().then(ok => { if(ok) hvEdZu(); });
  const ok = ed.querySelector('#hvEdOk'); if(ok) ok.onclick = async () => { ok.disabled = true; if(await hvSpeichern()){ hvBuch(B); hvLeiste(B); hvHinweise(B); hvEditor(B); } else ok.disabled = false; };
  ed.querySelector('#hvEdVor').onclick = () => hvWaehlen(i - 1); ed.querySelector('#hvEdNach').onclick = () => hvWaehlen(i + 1);
  hvEdWarn(B); }
function hvEdWarn(B){ const w = B.querySelector('#hvEdWarn'); if(!w || HV.ed == null) return; const L = hvWarn(HV.ed), lang = L.some(t => /zu lang/.test(t));
  w.innerHTML = L.map(t => `<p class="hv-wz">${hvE(t)}</p>`).join('') + (lang ? '<button type="button" class="btn ghost sh-kn" id="hvRest">Leere Seite dahinter einfügen</button>' : '');
  const r = w.querySelector('#hvRest'); if(r) r.onclick = () => hvSeiteDahinter(); }
// Eine leere Seite derselben Sorte hinter die aktuelle: dort läuft der Text weiter
async function hvSeiteDahinter(){ const i = HV.ed; if(i == null || !(await hvSpeichern(true))) return; const S = HV.d.seiten, L = S.map(s => ({ id:s.id, typ:s.typ, titel:s.titel || '', a:s.a || '', b:s.b || '', fest:!!s.fest }));
  L.splice(i + 1, 0, { id:'', typ:S[i].typ, titel:'', a:'', b:'', fest:false });
  try{ await shRpc('stadionheft_plan_setzen', { p_heft:HV.heft, p_seiten:L }); HV.ed = null; HV.entwurf = null; HV.d = null; await hvLaden(); const B = shOrt(); if(B){ hvMalen(B); hvWaehlen(i); } kToast('Seite ist dazu. Der Text läuft dort weiter.'); }
  catch(e){ kToast(e.message); } }

/* ---------- Vorschlag der KI ---------- */
// Was die Seite gerade zeigt, entscheidet über die Aufgabe: Spielbericht, Vorschau, Begrüßung oder Glätten
function hvKiAuftrag(sorte){ const i = HV.ed, s = HV.d.seiten[i], d = HV.entwurf, v = HV.vAuto || {}, B = { heft:HV.heft, titel:HV.d.heft.titel, stichworte:HV.stich[s.id] || '' };
  if(sorte === 'gruss') return Object.assign(B, { art:'gruss' });
  if(sorte === 'spiel'){ const a = d.art || (v.auto && !v.leer ? v.art : ''), spiel = d.spiel || (v.auto && v.g ? v.g.id : '');
    if(a === 'bericht' && spiel) return Object.assign(B, { art:'bericht', spiel, laenge:(document.getElementById('hvLaenge') || {}).value || 'mittel' });
    if(a === 'bericht') return { fehler:'Wähle erst das Spiel, zu dem der Text gehört.' };
    if(a === 'vorschau') return Object.assign(B, { art:'vorschau', team:s.typ === 'zweite' ? 'D2' : 'A' }); }
  if(String(d.text || '').trim().length < 40) return { fehler:sorte === 'spiel' ? 'Für einen freien Beitrag schreibst du erst selbst. Die KI glättet ihn dann.' : 'Schreib erst deinen Text. Die KI glättet ihn dann.' };
  return { heft:HV.heft, art:'glaetten', text:d.text, kopf:d.kopf || '' }; }
async function hvKiHolen(B, sorte, fest, frisch){ const auf = hvKiAuftrag(sorte), kb = B.querySelector('#hvKi'); if(auf.fehler){ kToast(auf.fehler); return; } if(!kb || kb.disabled) return;
  const alt = kb.textContent; kb.disabled = true; kb.textContent = 'Schreibt …';
  try{ const { data, error } = await SVB.sb.functions.invoke('heft-ki', { body:auf }); let r = data;
    if(error){ try{ r = await error.context.json(); }catch(e){ r = null; } }
    if(!r || !r.ok){ kToast((r && r.error) || 'Der KI-Assistent ist gerade nicht erreichbar.'); return; }
    hvKiDialog(B, r, sorte, fest, frisch); }
  catch(e){ kToast('Der KI-Assistent ist gerade nicht erreichbar.'); }
  finally{ const k = B.querySelector('#hvKi'); if(k){ k.disabled = false; k.textContent = alt; } } }
function hvKiDialog(B, r, sorte, fest, frisch){ const d = HV.entwurf, i = HV.ed, glatt = r.art === 'glaetten', ersetzt = !glatt && String(d.text || '').trim().length > 0;
  const M = svModal(`<div class="mhead" data-orga-foto="presse"><div><h2 style="margin:0">${glatt ? 'Dein Text, geglättet' : 'Vorschlag der KI'}</h2><div class="msub">Seite ${i + 1}</div></div></div>
    <div class="hv-kiv" id="hvKiV" tabindex="0" role="region" aria-label="Textvorschau">${r.kopf ? `<h3>${hvE(r.kopf)}</h3>` : ''}${r.vorspann ? `<p class="hv-kivs">${hvE(r.vorspann)}</p>` : ''}${String(r.text).split('\n').filter(Boolean).map(z => /^## /.test(z) ? `<h4>${hvE(z.slice(3))}</h4>` : `<p>${hvE(z)}</p>`).join('')}</div>
    ${r.hinweis ? `<p class="note"><b>Hinweis der KI:</b> ${hvE(r.hinweis)}</p>` : ''}
    <p class="note">${glatt ? 'Inhalt, Namen und Zahlen sollten gleich geblieben sein. Lies bitte gegen.' : 'Der Vorschlag nutzt nur, was in der App steht, und deine Stichworte. Lies ihn, bevor er ins Heft geht.'}${ersetzt ? ' Übernehmen ersetzt deinen bisherigen Text.' : ''}</p>
    <div class="pz-tc-dlgk"><button type="button" class="btn" id="hvKiJa">Übernehmen</button><button type="button" class="btn ghost" id="hvKiNeu">Noch einmal</button><button type="button" class="btn ghost" id="hvKiNein">Verwerfen</button></div>`);
  M.querySelector('#hvKiNein').onclick = () => closeOverlay();
  M.querySelector('#hvKiNeu').onclick = () => { closeOverlay(); hvKiHolen(B, sorte, fest, frisch); };
  M.querySelector('#hvKiJa').onclick = () => { closeOverlay(); if(HV.ed !== i) return; fest();
    if(r.kopf && !(glatt && d.kopf)) d.kopf = r.kopf; if(r.vorspann) d.vorspann = r.vorspann; d.text = r.text; d.ki = 'offen'; frisch(true); kToast('Übernommen. Bitte lesen und „Text geprüft“ abhaken.'); }; }

/* ---------- Druckdatei ---------- */
function hvDateiName(){ const m = /^(\d{4})-(\d{2})/.exec(HV.d.heft.monat || HV.d.heft.erscheint || ''); return 'Doppelpass_' + (m ? m[1] + '-' + m[2] : 'Heft') + '.pdf'; }
function hvDruckDialog(){ const L = hvHinweisListe(), h = HV.d.heft, n = HV.d.seiten.length;
  const M = svModal(`<div class="mhead" data-orga-foto="studio"><div><h2 style="margin:0">Druckdatei</h2><div class="msub">${hvE(h.titel)} · ${n} Seiten</div></div></div>
    ${h.status !== 'freigegeben' && h.status !== 'gedruckt' ? '<p class="note">Das Heft ist noch nicht freigegeben. Zum Ansehen und Prüfen kannst du die Datei trotzdem schreiben.</p>' : ''}
    ${L.length ? `<p class="note"><b>${L.length === 1 ? 'Ein Punkt ist' : L.length + ' Punkte sind'} noch offen:</b></p><ul class="hv-ul">${L.slice(0, 8).map(x => `<li>${x.i == null ? '' : 'Seite ' + (x.i + 1) + ': '}${hvE(x.t)}</li>`).join('')}${L.length > 8 ? `<li>und ${L.length - 8} weitere</li>` : ''}</ul>` : '<p class="note">Alles da. Das Heft kann in den Druck.</p>'}
    <label class="sh-schalter"><input type="checkbox" id="hvBeschnitt"><span><b>Mit 3 mm Beschnitt rundum</b><small>für randlosen Druck. Die Druckerei sagt, ob sie das braucht.</small></span></label>
    <p class="note" id="hvDStand" aria-live="polite">Die Datei hat das Format A4, alle Schriften sind eingebettet.</p>
    <div class="pz-tc-dlgk"><button type="button" class="btn" id="hvDOk">Druckdatei schreiben</button><button type="button" class="btn ghost" id="hvDAb">Abbrechen</button></div>`);
  M.querySelector('#hvDAb').onclick = () => closeOverlay();
  M.querySelector('#hvDOk').onclick = async () => { const b = M.querySelector('#hvDOk'), st = M.querySelector('#hvDStand'), rand = M.querySelector('#hvBeschnitt').checked; b.disabled = true;
    try{ st.textContent = 'Lade die Bilder …'; await hvBilder(); hvSetzen(); const blob = await hsPdf(HV.P, { beschnitt:rand, titel:h.titel, schritt:(a, z) => { st.textContent = `Schreibe Seite ${a} von ${z} …`; } });
      closeOverlay(); await svdSichern(blob, hvDateiName()); }
    catch(e){ st.textContent = 'Das hat nicht geklappt: ' + (e.message || e); b.disabled = false; } }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm106css'; s.textContent="/* 0.99.31: Stadionheft, Vorschau zum Blättern und Seiten bearbeiten (svm105.js, svm106.js) */\n.hs-svg{display:block;width:100%;height:auto;}\n.hs-svg text{font-kerning:none;font-variant-ligatures:none;white-space:pre;}\n.hv-kopf h2{margin:0 0 2px;font-size:20px;font-weight:800;letter-spacing:-.02em;color:var(--ink);}\n.hv-haupt{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start;margin:14px 0;}\n.hv-buehne{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:8px;align-items:center;}\n.hv-nav{width:44px;height:64px;border-radius:12px;border:1px solid var(--line);background:rgba(148,163,196,.1);color:var(--ink);font-size:30px;line-height:1;font-family:inherit;cursor:pointer;display:grid;place-items:center;padding:0 0 4px;}\n.hv-nav:disabled{opacity:.3;cursor:default;}\n.hv-nav:focus-visible,.hv-seite:focus-visible,.hv-ch:focus-visible,.hv-hz:focus-visible{outline:3px solid var(--brand);outline-offset:2px;}\n.hv-buch{position:relative;display:grid;grid-template-columns:1fr 1fr;max-width:min(1040px,calc((100vh - 250px) * 1.414));min-width:280px;width:100%;margin:0 auto;perspective:2400px;touch-action:pan-y;-webkit-user-select:none;user-select:none;\n  filter:drop-shadow(0 18px 30px rgba(6,10,26,.45));}\n.hv-buch.einzel{grid-template-columns:1fr;max-width:min(560px,max(300px,calc((100vh - 190px) * .707)));}\n.hv-seite{position:relative;aspect-ratio:210/297;background:#fff;overflow:hidden;min-width:0;}\n.hv-seite[data-i]{cursor:pointer;}\n.hv-seite.leer{background:transparent;}\n.hv-seite.li::after,.hv-seite.re::after{content:\"\";position:absolute;top:0;bottom:0;width:5%;pointer-events:none;}\n.hv-seite.li::after{right:0;background:linear-gradient(to right,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hv-buch:not(.einzel) .hv-seite.re::after{left:0;background:linear-gradient(to left,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hv-seite.leer::after{display:none;}\n.hv-seite.wahl{outline:3px solid var(--brand);outline-offset:3px;}\n.hv-blatt{position:absolute;top:0;bottom:0;width:50%;transform-style:preserve-3d;z-index:3;}\n.hv-blatt.vor{left:50%;transform-origin:left center;}\n.hv-blatt.rueck{left:0;transform-origin:right center;}\n.hv-bv,.hv-bh{position:absolute;inset:0;background:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;}\n.hv-bh{transform:rotateY(180deg);}\n.hv-bh:empty{background:transparent;}\n.hv-wo{text-align:center;font-size:13.5px;font-weight:650;color:var(--ink2);margin:12px 0 8px;font-variant-numeric:tabular-nums;}\n.hv-leiste{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:5px;}\n.hv-ch{position:relative;min-width:44px;min-height:44px;border-radius:10px;border:1px solid #53605e;background:#222d2c;color:#edf4f1;font:inherit;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;cursor:pointer;padding:0 6px;}\n.hv-ch.ti{background:#32383e;color:#fff;}\n.hv-ch.be{background:#172d40;border-color:#40668a;color:#aedaff;}\n.hv-ch.ju{background:#15362d;border-color:#42735f;color:#a6f1c9;}\n.hv-ch.az{background:#38291c;border-color:#8e613b;color:#ffd2a1;}\n.hv-ch.on{outline:2px solid #b5efc4;outline-offset:1px;}\n.hv-ch:focus-visible{outline:3px solid #fff;outline-offset:3px;}\n@media (hover:hover){.hv-ch:hover{border-color:#e4f6ed;}}\n.hv-ch.hin::after{content:\"\";position:absolute;right:-4px;top:-4px;width:10px;height:10px;border-radius:50%;background:#e8930c;border:2px solid var(--bg,#05070c);}\n.hv-hin .sh-sub{margin-bottom:10px!important;}\n.hv-hl{display:flex;flex-direction:column;gap:2px;}\n.hv-hz{display:grid;grid-template-columns:86px minmax(0,1fr);gap:10px;align-items:center;min-height:44px;padding:6px 8px;border-radius:10px;border:0;background:none;color:var(--ink);font:inherit;font-size:14px;line-height:1.35;text-align:left;}\nbutton.hv-hz{cursor:pointer;}\nbutton.hv-hz:hover{background:rgba(148,163,196,.1);}\n.hv-hz .sh-pill{justify-self:start;}\n.hv-ul{margin:0 0 12px;padding-left:20px;font-size:14px;line-height:1.5;color:var(--ink2);}\n.hv-edk{margin:0;}\n.hv-edh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;}\n.hv-edh h3{margin:0 0 4px;font-size:19px;font-weight:800;color:var(--ink);}\n.hv-form{grid-template-columns:minmax(0,1fr)!important;}\n.hv-form textarea{resize:vertical;line-height:1.45;padding-top:10px;padding-bottom:10px;}\n.hv-form .note{margin:0;}\n.hv-foto{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line);}\n.hv-fl{flex:1 1 130px;font-size:14px;font-weight:700;color:var(--ink);}\n.hv-fl small{display:block;font-size:12.5px;font-weight:500;color:var(--ink2);}\n.hv-liste{border-top:1px solid var(--line);}\n.hv-wz{margin:0 0 8px;padding:9px 12px;border-radius:10px;background:rgba(245,158,11,.14);color:var(--warn);font-size:13.5px;line-height:1.4;}\n.hv-ki{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px dashed var(--line);background:rgba(148,163,196,.07);}\n.hv-ki > b{font-size:14.5px;color:var(--ink);}\n.hv-ki > small{font-size:12.5px;line-height:1.45;color:var(--ink2);}\n.hv-ki .btn{min-height:46px;}\n.hv-kip{border-top:1px solid var(--line);}\n.hv-kiv{max-height:46vh;overflow:auto;overflow-wrap:anywhere;padding:16px;margin:0 0 12px;border-radius:14px;background:#17201f;color:#dfe9e6;border:1px solid #394845;}\n.hv-kiv h3{margin:0 0 10px;font-size:20px;line-height:1.2;font-weight:800;color:#f6faf8;}\n.hv-kiv h4{margin:18px 0 5px;font-size:15px;line-height:1.35;color:#b5efc4;}\n.hv-kiv p{margin:0 0 10px;font-size:16px;line-height:1.55;color:inherit;}\n.hv-kiv :last-child{margin-bottom:0;}\n.hv-kiv p.hv-kivs{font-weight:700;}\n@media (min-width:900px){\n  .hv-haupt.mit{grid-template-columns:minmax(0,1fr) minmax(340px,400px);}\n  .hv-haupt.mit .hv-ed{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;border-radius:16px;}\n}\n@media (max-width:560px){\n  .hv-buehne{grid-template-columns:minmax(0,1fr);}\n  .hv-buehne .hv-nav{display:none;}\n  .hv-hz{grid-template-columns:minmax(0,1fr);gap:4px;}\n}\n@media (prefers-reduced-motion:reduce){ .hv-blatt{display:none;} }\n/* Das Stadionheft auf einem eigenen Blatt über der App (für die Redaktion ohne den Bereich Partner).\n   Liegt über Leiste und Seitenmenü (45, 50), aber unter den Dialogen (.overlay hat 60), sonst wären die nicht zu sehen. */\n.sh-voll{position:fixed;inset:0;z-index:55;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#05070c);padding:calc(10px + env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));}\n.sh-vollk{display:flex;justify-content:space-between;align-items:center;gap:12px;max-width:1180px;margin:0 auto 12px;}\n.sh-vollk b{font-size:17px;font-weight:800;color:var(--ink);}\n.sh-vollk .btn{min-height:44px;}\n.sh-vollb{max-width:1180px;margin:0 auto;}\nhtml.sh-vollan{overflow:hidden;}\n"; document.head.appendChild(s); }catch(e){} })();
function fbBetragVorhanden(x){
 return (typeof x==='number'||typeof x==='string'&&/^-?\d+(?:\.\d+)?$/.test(x.trim()))&&Number.isSafeInteger(Math.round(Number(x)*100));
}
const FB_TAKT={monatlich:1,quartal:3,halbjahr:6,jahr:12};
const FB_LABEL={einmalig:'Einmalig',monatlich:'Monatlich',quartal:'Vierteljährlich',halbjahr:'Halbjährlich',jahr:'Jährlich',plan:'Ratenplan'};
function fbRaten(p,heute){
 if(p.rhythmus==='plan')return p.raten;
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.start||''))return null;
 if(p.rhythmus==='einmalig')return [{monat:p.start,betrag:p.betrag}];
 const step=FB_TAKT[p.rhythmus];if(!Number.isInteger(step))return null;
 const ix=t=>Number(t.slice(0,4))*12+Number(t.slice(5,7))-1;
 const start=ix(p.start),stop=p.ende?ix(p.ende):ix(heute)+35;
 if(!Number.isFinite(stop)||stop-ix(heute)>599)return null;
 const list=[];
 for(let m=start+Math.max(0,Math.ceil((ix(heute)-start)/step))*step;m<=stop;m+=step)
  list.push({monat:Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0'),betrag:p.betrag});
 return list;
}
function fbMappe(d,visible,year,active){
 const mon=new Map();
 for(const r of visible){
  const k=r.tag.slice(0,7),t=mon.get(k)||[0,0];t[r.wert<0?1:0]+=r.wert;mon.set(k,t);
 }
 const euro=x=>fbBetragVorhanden(x)?Number(x):'Betrag fehlt';
 return {titel:'SV/BSC Mörlenbach · Finanzen',sub:'Stand '+d.heute+' · Brutto in EUR',sections:[
  {t:'Monate',cols:['Zeitraum','Zufluss','Abfluss negativ','Saldo'],rows:[...mon].map(([m,[a,b]])=>[m,a/100,b/100,(a+b)/100])},
  {t:'Zahlungsplan',cols:['Tag oder Monat','Posten','Status','Quelle','EUR'],rows:visible.map(r=>[r.tag,r.name,r.art,r.quelle,r.wert/100])},
  {t:'Rechnungen gesamt',cols:['Nummer','Firma','Bank','Fällig','Versand belegt','Bezahlt am','Brutto EUR'],rows:d.rechnungen.map(r=>[r.nr,r.firma,r.bank||'Prüfen',r.tag,r.versand?'Ja':'Prüfen',r.bezahlt||'',euro(r.betrag)])},
  {t:'Verträge gesamt',cols:['Vertrag','Firma','Beginn','Saisons','Brutto gesamt EUR'],rows:d.vertraege.map(v=>[v.nr,v.firma,v.beginn,v.jahre,euro(v.betrag)])},
  {t:'Planposten gesamt',cols:['Posten','Richtung','Turnus','Von','Bis','Betrag EUR','Sicherheit'],rows:d.posten.flatMap(p=>p.rhythmus==='plan'?(p.raten||[]).map(r=>[p.name,p.typ,'Rate',r.monat,r.monat,euro(r.betrag),p.sicherheit]):[[p.name,p.typ,FB_LABEL[p.rhythmus],p.start,p.ende||'',euro(p.betrag),p.sicherheit]])},
  {t:'Grundlagen',cols:['Angabe','Wert'],rows:[['Planjahr',year||'Alle'],['Planfilter',[...active].join(', ')],['Offene Serien','36 Monate ab aktuellem Monat'],['Volksbank Stand',d.konto?.data?.bestaetigt?d.konto.data.stichtag:'Unbestätigt'],['Saldo EUR',d.konto?.data?.bestaetigt?euro(d.konto.data.saldo):''],['Puffer EUR',fbBetragVorhanden(d.konto?.data?.reserve)&&Number(d.konto.data.reserve)<0?'Puffer prüfen':euro(d.konto?.data?.reserve)],['Hinweis','Gesamtblätter unabhängig vom Filter. Verträge und Rechnungen nicht addieren.']]}
 ]};
}
async function fbExcel(report,valid){
 const data=await sxXlsx(report);
 if(!valid())return;
 const file=new File([sxBlob(data,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')],'SVBSC-Finanzen-'+new Date().toISOString().slice(0,10)+'.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 if(window.Capacitor?.isNativePlatform?.()&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},30000);
}
function fbPostenForm(main,d,valid,finish){
 const month=d.heute.slice(0,7),id='plan-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 main.innerHTML=`<form class="fbReceipt fbSchedule"><h2>Posten planen</h2><p>Volksbank Kurpfalz · Abteilung Fußball</p>
 <label>Bezeichnung<input name="titel" required maxlength="100" placeholder="z. B. Platzpflege"></label>
 <label>Richtung<select name="typ"><option value="ausgabe">Ausgabe</option><option value="einnahme">Einnahme</option></select></label>
 <label>Betrag je Termin in Euro<input name="betrag" required inputmode="decimal"></label>
 <label>Wiederholung<select name="rhythmus">${Object.keys(FB_LABEL).filter(k=>k!=='plan').map(k=>'<option value="'+k+'">'+FB_LABEL[k]+'</option>').join('')}</select></label>
 <label>Erster Monat<input type="month" name="start" required min="${month}" value="${month}"></label>
 <label hidden>Letzter Monat, optional<input type="month" name="ende"></label>
 <label>Planung<select name="sicherheit"><option value="geplant">Geplant</option><option value="fest">Fest</option><option value="unsicher">Unsicher</option></select></label>
 <output></output><p>Nur offene Beträge erfassen. Bereits verknüpfte Partnerrechnungen sind enthalten. Hier wird kein Geld bewegt.</p><p role="status"></p><button>Posten speichern</button> <button type="button">Abbrechen</button></form>`;
 const form=main.querySelector('form'),el=form.elements,msg=form.querySelector('[role=status]');
 el.rhythmus.onchange=()=>{el.ende.parentElement.hidden=el.rhythmus.value==='einmalig';el.ende.value=''};
 const back=form.querySelector('[type=button]'),preview=form.querySelector('output');
 back.onclick=()=>finish(false);
 function readPlan(){
  const obj=Object.fromEntries(new FormData(form));
  const raw=obj.betrag.trim().replace(/^(\d{1,3}(?:\.\d{3})+),([0-9]{1,2})$/,(_,whole,cents)=>whole.replaceAll('.','')+','+cents);
  obj.betrag=Number(raw.replace(',','.'));
  if(!/^\d{1,8}([,.]\d{1,2})?$/.test(raw)||!(obj.betrag>0)||obj.start<month||obj.ende&&(!/^\d{4}-(0[1-9]|1[0-2])$/.test(obj.ende)||obj.ende<obj.start))return null;
  const dates=fbRaten(obj,d.heute);
  if(!dates?.length)return null;
  return {obj,count:dates.length};
 }
 form.oninput=form.onchange=()=>{
  if(form.dataset.saving)return;
  const plan=readPlan();
  preview.textContent='';
  if(!plan)return;
  const {count,obj}=plan;
  const sum=(Math.round(obj.betrag*100)*count/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
  preview.textContent=(obj.ende||obj.rhythmus==='einmalig'?'':'Im 36-Monats-Plan · ')+count+(count===1?' Termin':' Termine')+' · '+sum;
 };
 form.onsubmit=async ev=>{
  ev.preventDefault();if(!valid()||form.dataset.saving)return;
  const plan=readPlan();
  if(!plan||!plan.obj.titel.trim()){msg.textContent='Bezeichnung, Betrag und Zeitraum prüfen. Ohne Endmonat beginnt der Posten innerhalb der nächsten 36 Monate.';return}
  const {obj}=plan,{betrag}=obj;
  let timer;
  form.dataset.saving='1';form.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   const {error}=await Promise.race([SVB.sb.from('finanz_docs').insert({col:'posten',id,data:{name:obj.titel.trim(),aktiv:true,kasse:'abteilung',typ:obj.typ,betrag,start:obj.start,ende:obj.ende||null,rhythmus:obj.rhythmus,sicherheit:obj.sicherheit,kategorie:'Sonstiges'}}),new Promise((_,reject)=>{timer=setTimeout(reject,15000)})]);
   if(error)throw error;
   if(valid())finish(true);
  }catch{
   if(!valid()||!main.contains(form))return;
   msg.textContent='Speicherung unbestätigt. Prüfe zuerst den Zahlungsplan.';
   form.querySelectorAll('input,select').forEach(field=>field.disabled=true);
   back.disabled=false;back.textContent='Stand neu laden';back.onclick=()=>finish('reload');back.focus();
  }finally{clearTimeout(timer)}
 };
}

// Beträge intern in Cent. Eine Rechnung verdrängt den entsprechenden Vertragsanteil.
function fbPlan(d){
 const cents=n=>fbBetragVorhanden(n)?Math.round(Number(n)*100):NaN,rows=[],warn=[];
 const add=(tag,wert,art,name,quelle)=>{
  if(!/^\d{4}-\d\d(-\d\d)?$/.test(tag)||!Number.isSafeInteger(wert)){warn.push(name+' · Datum oder Betrag prüfen');return}
  rows.push({tag,wert,art,name,quelle});
 };
 for(const r of d.rechnungen){
  const name=[r.firma,r.nr].join(' · ');
  if(r.bezahlt)add(r.bezahlt,cents(r.betrag),'Bezahlt',name,'Eingang laut Rechnung');
  else if(r.status==='offen'&&r.versand&&!r.gemeldet)add(r.tag,cents(r.betrag),'Offen',name,'Fällig');
  else warn.push(name+(r.versand?' · Zahlungsstand prüfen':' · Versand prüfen'));
 }
 for(const v of d.vertraege){
  const name=v.firma+' · '+v.nr,rs=d.rechnungen.filter(r=>r.id===v.id);
  const sum=cents(v.betrag),rest=sum-rs.reduce((a,r)=>a+cents(r.betrag),0);
  if(rest===0)continue;
  const n=v.gesamt?1:Number(v.jahre);
  if(!v.tag||!Number.isInteger(n)||n<1||n>20||rest<0||rs.length||(!v.gesamt&&n>1&&v.rhythmus!=='jaehrlich')){
   warn.push(name+' · Restbetrag und Termine prüfen');continue
  }
  for(let j=0;j<n;j++){
   const monat=String(Number(v.tag.slice(0,4))+j)+v.tag.slice(4,7);
   add(monat,Math.round(sum*(j+1)/n)-Math.round(sum*j/n),'Vertrag',name,n===1?'Rechnungsmonat':'Geschätzte Jahresrate');
  }
 }
 for(const p of d.posten){
  const raten=fbRaten(p,d.heute);
  if(!Array.isArray(raten)||!['einnahme','ausgabe'].includes(p.typ)){warn.push(p.name+' · Rhythmus prüfen');continue}
  for(const r of raten)add(r.monat,cents(r.betrag)*(p.typ==='ausgabe'?-1:1),p.sicherheit==='unsicher'?'Unsicher':'Plan',p.name,[p.kategorie,FB_LABEL[p.rhythmus]].filter(Boolean).join(' · '));
 }
 return {rows:rows.sort((a,b)=>a.tag.localeCompare(b.tag)),warn};
}
function fbOeffnen(check=false){
 const uid=SVU?.id;
 // Die Anmeldung kann vor dem sichtbaren Profil wechseln.
 const konten=()=>[window.SVBC?.user?.id,window.SVBC?.profile?.id,window.__SVBC_USER?.id];
 const start=konten();
 const berechtigt=()=>konten().every((id,i)=>id?id===uid:!start[i])&&!!uid&&!window.__svbcOut&&SVU?.id===uid&&typeof SVR!=='undefined'&&SVR.loaded&&SVR.konto==='svbc-rechte-'+uid&&svDarf('finanzen')===true;
 if(!berechtigt()||document.querySelector('.fbDialog'))return;
 const dlg=document.createElement('dialog');
 dlg.className='fbDialog';dlg.setAttribute('aria-label','Vereinsfinanzen');
 dlg.innerHTML=`<style>
 dialog.fbDialog{padding-inline:clamp(12px,4vw,24px);background:#1b2221;color:#f1f5ef}
 dialog.fbDialog header{background:#1b2221;font:800 clamp(24px,6vw,32px)/1.1 Heim,system-ui}
 dialog.fbDialog header button{display:grid;place-items:center;min-width:44px;padding:0;border-radius:50%;background:#293331}
 dialog.fbDialog :is(header,.fbActions) svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
 dialog.fbDialog header b{overflow-wrap:anywhere;min-width:0}
 dialog.fbDialog :is(button,summary,a,select,input):focus-visible{outline:3px solid #bbd9b4;outline-offset:2px}
 dialog.fbDialog .fbHead,dialog.fbDialog .fbPlanHead,dialog.fbDialog .fbSparen summary{
  padding:16px;border-radius:20px;margin:0;text-shadow:0 1px 5px #071010;background-color:#26312e;
  box-shadow:inset 0 0 0 1000px #10171638
 }
 dialog.fbDialog .fbHead h2{margin:4px 0 10px;font:800 clamp(30px,8vw,42px)/1.1 Heim,system-ui;letter-spacing:0;color:#f1f5ef}
 dialog.fbDialog .fbHead p,dialog.fbDialog .fbPlanHead p{margin:4px 0 0;max-width:none;font:500 14px/1.35 InterV,system-ui;color:#e3ebe9}
 dialog.fbDialog .fbHead button{margin-top:12px;background:#c7dfbb;color:#17241e}
 dialog.fbDialog .fbTitle{display:block;font:800 23px/1.12 Heim,system-ui;color:#f1f5ef}
 dialog.fbDialog .fbPair{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 0;max-width:none;color:#e3ebe9}
 dialog.fbDialog .fbPair b{font:700 clamp(16px,4vw,21px)/1.4 InterV,system-ui;font-variant-numeric:tabular-nums}
 dialog.fbDialog .fbSparen summary{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}
 dialog.fbDialog .fbSparen summary::after{grid-column:2;grid-row:1/3;align-self:center}
 dialog.fbDialog .fbSparen summary small{display:flex;flex-wrap:wrap;gap:0 12px;color:#e3ebe9;font:500 14px/1.4 InterV,system-ui}
 dialog.fbDialog .fbActions button{display:flex;align-items:center;justify-content:center;gap:7px;flex:1 1 auto;padding:10px;font-size:14px;background:#34453e}
 dialog.fbDialog .fbActions [data-export]{flex:0 0 auto;background:transparent;color:#c7dfbb}
 dialog.fbDialog .fbActions svg{width:18px;height:18px}
 dialog.fbDialog .fbCheck{background:#26312e;border:0;border-radius:16px;padding:4px 14px;margin:12px 0}
 dialog.fbDialog .fbCheck .fbPair{margin:0 0 12px}
 dialog.fbDialog .fbCheck summary{font-size:15px}
 dialog.fbDialog .fbCheck summary small{display:block;color:#ffbe87;font:600 14px/1.4 InterV,system-ui}
 dialog.fbDialog .fbFilter{margin-bottom:10px}
 dialog.fbDialog .fbOutlook{display:grid;gap:4px;margin:12px 0;font-size:14px;font-variant-numeric:tabular-nums}
 dialog.fbDialog .fbOutlook div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px}
 dialog.fbDialog .fbOutlook dd{margin:0 0 0 auto;font-weight:700;white-space:nowrap}
 dialog.fbDialog .fbOutlook .fbShortfall{color:#ffbe87}
 </style><header><b>Vereinsfinanzen</b><button type="button" aria-label="Schließen" title="Schließen"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><main>Finanzdaten werden geladen …</main>`;
 document.body.append(dlg);dlg.showModal();
 const main=dlg.querySelector('main'),esc=x=>svEsc(String(x??'')),money=n=>(n/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),date=t=>t.split('-').reverse().join('.');
 const rolle=()=>typeof SVR==='undefined'?null:SVR.role;
 const initialRole=rolle(),sponsoring=svDarf('sponsoring')===true;
 const valid=()=>dlg.open&&berechtigt()&&initialRole===rolle()&&sponsoring===(svDarf('sponsoring')===true);
 let d,seq=0,year='',edit=false,busy=false;
 const active=new Set(['Offen','Vertrag','Plan']);
 const close=()=>dlg.close();
 const guardAction=e=>{
  if(valid()){
   if(!main.inert||!main.contains(e.target))return;
   e.preventDefault();e.stopImmediatePropagation();return;
  }
  e.preventDefault();e.stopImmediatePropagation();close();
 };
 for(const type of ['click','submit','change'])dlg.addEventListener(type,guardAction,true);
 dlg.querySelector('header button').onclick=close;
 let paused=false,away=false;
 const refresh=()=>{if(!valid())close();else if(!main.inert&&!document.hidden&&!edit&&!busy)load()};
 const clock=setInterval(refresh,60000);
 const wake=e=>{
  if(e.type==='sv-native-pause')paused=true;
  if(e.type==='sv-native-resume')paused=false;
  if(e.type==='pagehide')away=true;
  if(e.type==='pageshow')away=false;
  const allowed=valid(),masked=!allowed||paused||away||document.hidden;
  main.inert=masked;
  if(masked)main.style.setProperty('display','none','important');
  else main.style.removeProperty('display');
  if(!allowed)close();
  else if(!masked)refresh();
 };
 const events=['sv-native-pause','sv-native-resume','pagehide','pageshow'];
 for(const type of events)window.addEventListener(type,wake);
 document.addEventListener('visibilitychange',wake);
 const guard=setInterval(()=>{if(!valid())close()},1000);
 dlg.onclose=()=>{
  clearInterval(clock);clearInterval(guard);
  for(const type of events)window.removeEventListener(type,wake);
  document.removeEventListener('visibilitychange',wake);dlg.remove();
 };
 let reading=null;
 async function load(){
  if(!valid()){close();return}
  if(edit||reading===seq)return;
  const id=++seq;reading=id;
  let timer;
  main.setAttribute('aria-busy','true');
  try{
   const r=await Promise.race([SVB.sb.rpc('finanzblick'),new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('timeout')),15000);
   })]);
   if(!valid()||id!==seq||edit)return;
   if(r.error||r.data?.uid!==uid)throw Error();
   if(JSON.stringify(r.data)!==JSON.stringify(d)||!main.querySelector('.fbHead')){d=r.data;draw()}
  }catch{if(valid()&&id===seq&&!edit){main.innerHTML='<p>Finanzdaten gerade nicht verfügbar.</p><button>Erneut laden</button>';main.querySelector('button').onclick=load}}
  finally{
   clearTimeout(timer);
   if(reading===id){reading=null;main.removeAttribute('aria-busy')}
  }
 }
 function draw(){
  const {rows,warn}=fbPlan(d),k=d.konto?.data,ok=k?.bestaetigt===true&&fbBetragVorhanden(k.saldo)&&k.stichtag===d.heute;
  const saldo=ok?Math.round(k.saldo*100):null,reserve=fbBetragVorhanden(k?.reserve)&&+k.reserve>=0?Math.round(k.reserve*100):null;
  const years=[...new Set(rows.map(r=>r.tag.slice(0,4)))],visible=rows.filter(r=>active.has(r.art)&&r.tag.startsWith(year));
  const sum=a=>a.reduce((s,r)=>s+r.wert,0),now=d.heute.slice(0,7);
  const future=r=>r.art!=='Bezahlt'&&r.tag>=(r.tag.length===7?now:d.heute);
  const events=rows.filter(r=>active.has(r.art)&&future(r)&&['Plan','Unsicher'].includes(r.art));
  const hatBetrag=r=>fbBetragVorhanden(r.betrag);
  for(const r of d.rechnungen)if(hatBetrag(r)&&r.bank==='Volksbank Kurpfalz'&&r.versand&&!r.bezahlt&&r.status==='offen'&&!r.gemeldet&&r.tag>=d.heute&&active.has('Offen'))events.push({tag:r.tag,wert:Math.round(r.betrag*100)});
  const months=[...new Set(visible.map(r=>r.tag.slice(0,7)))];
  const series=months.map(m=>({m,a:visible.filter(r=>r.tag.startsWith(m))}));
  const peak=Math.max(1,...series.flatMap(({a})=>[1,-1].map(s=>Math.abs(sum(a.filter(r=>s*r.wert>0))))));
  const low=ok?Math.min(saldo,...events.map(r=>saldo+sum(events.filter(x=>x.tag.slice(0,7)<=r.tag.slice(0,7))))):null;
  const sicher=rows.filter(r=>r.art==='Plan'&&r.wert<0&&future(r));
  const frei=ok&&reserve!==null?Math.max(0,saldo+sum(sicher)-reserve):null;
  const horizon=rows.filter(r=>active.has(r.art)&&future(r)&&r.tag.startsWith(year));
  const overdue=rows.filter(r=>r.art==='Offen'&&!future(r));
  const pending=d.rechnungen.filter(r=>!r.bezahlt&&r.status==='offen').sort((a,b)=>String(a.tag).localeCompare(String(b.tag)));
  const pruefbar=r=>d.schreiben===true&&sponsoring&&r.versand===true&&!!r.rid&&!!String(r.nr??'').trim()&&hatBetrag(r)&&+r.betrag>0;
  const anzahl=pending.filter(pruefbar).length;
  const titel=!pending.length?'Keine offenen Rechnungen':anzahl?'Zahlungseingänge · '+anzahl+' prüfen':
   pending.length===1?'1 offene Rechnung':pending.length+' offene Rechnungen';
  const list=[...new Set(pending.map(r=>r.bank||'Bank prüfen'))].map(bank=>{
   const batch=pending.filter(r=>(r.bank||'Bank prüfen')===bank);
   const offen=batch.filter(r=>r.versand&&!r.gemeldet);
   const due=offen.every(hatBetrag)?money(offen.reduce((a,r)=>a+Math.round(r.betrag*100),0)):'Summe unvollständig';
   return '<h3>'+esc(bank)+'</h3><p>Versandt und offen · '+due+'</p>'+batch.map(r=>{
    const i=d.rechnungen.indexOf(r);
    const name=String(r.firma||'').trim()||'Firma fehlt';
    const number=String(r.nr||'').trim();
    return '<div class="fbBill"><b lang="de">'+esc(name).replace(/(stätten|verwaltung[s]?|gesellschaft[s]?|dienstleistungs|versicherung[s]?)(?=[a-zäöüß]{4})/gi,'$1&shy;')+'</b>'+
     '<div class="fbAmount">'+(hatBetrag(r)?money(Math.round(r.betrag*100)):'Betrag fehlt')+'</div>'+
     '<div class="fbDue">'+(r.tag?'Fällig am '+esc(date(r.tag)):'Fälligkeit fehlt')+'</div>'+
     '<div class="fbNumber">'+(number?'Nr. '+esc(number):'Rechnungsnummer fehlt')+'</div>'+
    (!r.versand?'<p>Versand nicht bestätigt</p>':(r.gemeldet?'<p>Zahlung gemeldet</p>':'')+(pruefbar(r)?'<button data-bill="'+i+'" data-rid="'+esc(r.rid)+'">Eingang prüfen</button>':''))+'</div>';
   }).join('');
  }).join('');
  const show=check||main.querySelector('.fbCheck')?.open;
  check=false;
  const filterOpen=main.querySelector('.fbFilter')?.open;
  const scroll=dlg.scrollTop;
  const stand=esc(date(d.heute));
  const previous=k?.bestaetigt&&k.stichtag&&fbBetragVorhanden(k.saldo);
  const expanded=main.querySelector('.fbSparen')?.open;
  const openMonths=new Set(Array.from(main.querySelectorAll('details[data-month][open]'),el=>el.dataset.month));
  const focusMonth=main.querySelector('details[data-month] > summary:focus')?.parentElement.dataset.month;
  const focusReload=main.querySelector('[data-reload]:focus');
  const billFocus=main.querySelector('.fbCheck :focus');
  const rid=billFocus?.dataset.rid;
  main.innerHTML=`<section class="fbHead"><small>Volksbank Kurpfalz · <span style="display:inline-block">Abteilung Fußball</span></small>
  <p>Kontostand am ${stand}</p><h2>${ok?money(saldo):'Kontostand fehlt'}</h2>
  ${!ok&&previous?'<p>Zuletzt '+esc(date(k.stichtag))+' · '+money(Math.round(k.saldo*100))+'</p>':''}
  ${k?'<p>Geplanter Puffer · '+(reserve===null?'fehlt':money(reserve))+'</p><button data-edit>Stand eintragen</button>':'<p>Kein Abteilungskonto hinterlegt.</p>'}</section>
  <details class="fbCheck" ${show?'open':''}><summary><span>${titel}${overdue.length?'<small>'+money(sum(overdue))+' überfällig</small>':''}</span></summary>
  <div class="fbPair"><div>Versandt und offen<b>${money(sum(rows.filter(r=>r.art==='Offen')))}</b></div><div>Davon überfällig<b>${money(sum(overdue))}</b></div></div>
  ${list||'Alles erledigt'}</details>
  <section class="fbPlanHead"><span class="fbTitle">Zahlungsplan · ${year||'Alle Jahre'}</span><p>Stand ${stand} · nach Filter</p>
  <div class="fbPair"><div>Erwartete Eingänge<b>${money(sum(horizon.filter(r=>r.wert>0)))}</b></div><div>Ausgaben<b>${money(-sum(horizon.filter(r=>r.wert<0)))}</b></div></div></section>
  <details class="fbSparen" ${expanded?'open':''}><summary><span class="fbTitle">Rücklagen prüfen</span><small><span>${stand}</span><span>${frei!==null?money(frei)+' rechnerisch&nbsp;frei':ok?'Puffer fehlt':'Aktueller Kontostand fehlt'}</span></small></summary>
  <p>${frei!==null?'Nach erfassten Planausgaben und Puffer bleiben rechnerisch <b>'+money(frei)+'</b>.':ok?'Trage zuerst den geplanten Puffer ein.':'Für die Berechnung fehlt der heutige Kontostand.'}</p><p>Volksbank · Alle Jahre, ohne erwartete Einnahmen. Offene Serien für 36 Monate, ohne unsichere Posten. Fehlende Kosten und bereits verrechnete Beträge prüfen. Keine Überweisung.</p></details>
  <div class="fbActions"><button data-new><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Posten planen</button><button data-export aria-label="Excel exportieren" title="Excel exportieren"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>Excel</button></div><div role="status" data-info></div>
  ${ok&&reserve!==null?`<dl class="fbOutlook">
   <div><dt>Tiefster Stand im Plan</dt><dd>${money(low)}</dd></div>
   <div class="${low<reserve?'fbShortfall':''}"><dt>${low<reserve?'Puffer unterschritten um':'Abstand zum Puffer'}</dt><dd>${money(Math.abs(low-reserve))}</dd></div>
  </dl>`:''}
  <details class="fbFilter" ${filterOpen?'open':''}><summary>Filter · ${year||'Alle Jahre'}</summary><div>${years.map(y=>`<button data-year="${y}" aria-pressed="${year===y}">${y}</button>`).join('')}</div>
  <div>${['Offen','Vertrag','Plan','Unsicher','Bezahlt'].map(a=>`<button data-kind="${a}" aria-pressed="${active.has(a)}">${a}</button>`).join('')}</div><button data-reset>Standardansicht</button></details>
  <h3>Monate im Detail</h3>
  ${series.map(({m,a})=>`<details data-month="${m}" ${openMonths.has(m)?'open':''}><summary>${date(m)} <b>${money(sum(a))}</b><span class="fbBars">${[1,-1].map(s=>`<i style="width:${100*Math.abs(sum(a.filter(r=>s*r.wert>0)))/peak}%"></i>`).join('')}</span></summary>
  ${a.map(r=>`<p><b>${esc(r.name)}</b><br>${date(r.tag)} · ${esc(r.art)} · ${esc(r.quelle)}<br>${money(r.wert)}</p>`).join('')}
  ${ok&&m>=now?'<strong>Volksbank ca. '+money(saldo+sum(events.filter(r=>r.tag.slice(0,7)<=m)))+'</strong>':''}</details>`).join('')||'<p>Keine Posten in dieser Auswahl.</p>'}
  <details><summary>Grundlage und Prüfhinweise (${warn.length})</summary>${ok&&reserve!==null?'<p>Für den tiefsten Stand im Plan zählen der heutige Kontostand und alle Monatsenden über sämtliche Planjahre.</p>':''}<p>Der Volksbank-Saldo berücksichtigt nur die Planung der Abteilung und bestätigte Volksbank-Rechnungen. Sparkasse und Vertragsvorschau bleiben getrennt. Salbei zeigt Eingänge, Orange Ausgaben. Offene Rechnungen nach Fälligkeit. Vertragsmonate sind Schätzungen ohne Zahlungsziel. Zusagen ohne Vertrag bleiben außen vor. Planposten auf Überschneidungen prüfen. Überfällige und bezahlte Beträge ändern die Prognose nicht. Serien ohne Enddatum werden für 36 Monate ab diesem Monat angezeigt. Den laufenden Monat vorab mit dem Konto abgleichen. Der Puffer ist ein Planwert.</p>${warn.map(w=>'<p>'+esc(w)+'</p>').join('')}</details><button data-reload>Aktualisieren</button> <a href="https://finanzen.kaderwerk.pro/" target="_blank" rel="noopener noreferrer" style="color:#bdecc9;display:inline-block;padding:14px 0">Planposten bearbeiten ↗</a>`;
  dlg.scrollTop=scroll;
  if(billFocus){
   const same=rid&&Array.from(main.querySelectorAll('[data-rid]')).find(el=>el.dataset.rid===rid);
   const target=same||main.querySelector('.fbCheck summary');
   target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
  }else if(focusMonth||focusReload){
   const target=focusMonth?main.querySelector(`details[data-month="${focusMonth}"] > summary`):main.querySelector('[data-reload]');
   (target||main.querySelector('.fbFilter summary')).focus({preventScroll:true});
  }
  main.querySelectorAll('[data-bill]').forEach(b=>b.onclick=()=>{
   const r=d.rechnungen[+b.dataset.bill];if(!valid()||busy)return;
   edit=true;seq++;
   main.innerHTML=`<form class="fbReceipt"><h2 tabindex="-1">Eingang bestätigen</h2>
   <div class="fbBill"><b lang="de">${esc(r.firma||'Firma fehlt')}</b><div class="fbAmount">${money(Math.round(r.betrag*100))}</div>
   <div class="fbDue">${esc(r.bank||'Zielkonto auf der Rechnung prüfen')}</div><div class="fbNumber">Nr. ${esc(r.nr)}</div></div>
   <label>Buchungstag<input type="date" name="tag" required max="${d.heute}"></label>
   <p>Nur bei vollständiger Gutschrift bestätigen. Rechnung und Aufgabe werden abgeschlossen. Der Kontostand bleibt unverändert.</p><p role="status"></p><button>Vollständig eingegangen</button> <button type="button">Abbrechen</button></form>`;
   const form=main.querySelector('form'),back=form.querySelector('[type=button]'),status=form.querySelector('[role=status]');
   form.querySelector('h2').focus();
   let uncertain=false;
   back.onclick=()=>{
    if(!valid()||busy||!main.contains(form))return;
    edit=false;check=true;
    if(uncertain){main.textContent='Rechnung wird geprüft …';load();return}
    draw();main.querySelector('[data-bill="'+b.dataset.bill+'"]')?.focus();
   };
   form.onsubmit=async ev=>{
    ev.preventDefault();if(!valid()||busy||uncertain||!main.contains(form)||!form.reportValidity())return;
    busy=true;form.querySelectorAll('button,input').forEach(x=>x.disabled=true);
    status.textContent='Eingang wird bestätigt …';
    let timer;
    try{
     const res=await Promise.race([SVB.sb.rpc('finanzblick_eingang',{p_id:r.rid,p_tag:form.elements.tag.value,p_brutto:r.betrag,p_nr:r.nr}),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),15000)})]);
     if(res.error||res.data!==true)throw Error();
     if(valid()){edit=false;check=true;main.textContent='Eingang erfasst';await load()}
    }catch{
     if(!valid()||!main.contains(form))return;
     uncertain=true;status.textContent='Zahlungsstatus unklar. Prüfe den aktuellen Stand, bevor du erneut bestätigst.';
     form.querySelector('button:not([type=button])').hidden=true;back.textContent='Stand neu laden';back.disabled=false;back.focus();
    }finally{clearTimeout(timer);busy=false}
   };
  });
  main.querySelector('[data-new]').onclick=()=>{
   if(!valid()||busy)return;
   edit=true;seq++;
   fbPostenForm(main,d,valid,async saved=>{
    edit=false;
    if(saved){main.textContent=saved==='reload'?'Stand wird geladen …':'Posten gespeichert';await load()}else{draw();main.querySelector('[data-new]')?.focus()}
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
   main.innerHTML=`<form class="fbReceipt fbBalance"><h2>Kontostand</h2><p>Volksbank Kurpfalz · Abteilung Fußball<br>${date(d.heute)}</p>
    <label for="fbSaldo">Kontostand in Euro</label><div class="fbSigned"><input id="fbSaldo" name="saldo" inputmode="decimal" placeholder="0,00" required aria-describedby="fbSaldoInfo"><button type="button" aria-label="Vorzeichen wechseln" data-sign>±</button></div><output id="fbSaldoInfo"></output>
    <label>Liquiditätspuffer in Euro<input name="reserve" inputmode="decimal" value="${esc(reserve===null?'':(reserve/100).toFixed(2).replace('.',','))}" required aria-describedby="fbReserveInfo"></label><output id="fbReserveInfo"></output>
    <p role="status"></p><button>Speichern</button> <button type="button">Abbrechen</button></form>`;
   const form=main.querySelector('form'),back=form.querySelector('[type=button]:not([data-sign])'),msg=form.querySelector('p[role]');
   let reload=false;
   const amount=input=>{
    const v=input.value.trim().replace(/\s*€$/,'').replace(/^−/,'-');
    // Ein einzelner Punkt vor drei Stellen ist als Dezimalzeichen mehrdeutig.
    const raw=/^-?\d{1,3}(?:\.\d{3}){1,2},\d{1,2}$/.test(v)?v.replaceAll('.',''):v;
    const value=/^-?\d{1,9}([,.]\d{1,2})?$/.test(raw)?Number(raw.replace(',','.')):NaN;
    const invalid=!Number.isFinite(value)||input.name==='reserve'&&value<0;
    input.setAttribute('aria-invalid',String(!!v&&invalid));
    form.querySelector('#'+input.getAttribute('aria-describedby')).textContent=!v?'':!Number.isFinite(value)?'Beispiel: 1.250,00':invalid?'Der Puffer darf nicht negativ sein.':money(Math.round(value*100));
    return invalid?NaN:value;
   };
   for(const input of form.querySelectorAll('input')){input.oninput=()=>amount(input);amount(input)}
   form.querySelector('[data-sign]').onclick=()=>{
    if(!valid()||busy||reload||!main.contains(form))return;
    const field=form.elements.saldo,v=field.value.trim();
    field.value=/^[-−]/.test(v)?v.slice(1):'-'+v;
    amount(field);field.focus();
   };
   form.elements.saldo.focus();
   back.onclick=()=>{
    if(!valid()||busy||!main.contains(form))return;
    edit=false;
    if(reload){main.textContent='Kontostand wird geladen …';load();return}
    draw();main.querySelector('[data-edit]')?.focus();
   };
   form.onsubmit=async ev=>{
    ev.preventDefault();if(!valid()||busy||reload||!main.contains(form)||!form.reportValidity())return;
    const saldo=amount(form.elements.saldo),reserve=amount(form.elements.reserve);
    if(!Number.isFinite(saldo)||!Number.isFinite(reserve)){
     (Number.isFinite(saldo)?form.elements.reserve:form.elements.saldo).focus();return;
    }
    busy=true;form.querySelectorAll('button,input').forEach(b=>b.disabled=true);
    msg.textContent='Wird gespeichert …';
    let timer,stale=false;
    try{
     const r=await Promise.race([SVB.sb.rpc('finanzblick_stand',{p_stand:d.konto.stand,p_tag:d.heute,p_saldo:saldo,p_reserve:reserve}),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),15000)})]);
     stale=!r.error&&r.data===false;
     if(r.error||r.data!==true)throw Error();
     if(valid()){edit=false;main.textContent='Gespeichert. Aktualisiere …';await load()}
    }catch{
     if(!valid()||!main.contains(form))return;
     reload=true;msg.textContent=stale?'Nicht gespeichert. Prüfe den aktuellen Kontostand und das Datum.':'Speicherstatus unklar. Prüfe zuerst den aktuellen Stand.';
     form.querySelector('button:not([type=button])').hidden=true;back.textContent='Stand neu laden';back.disabled=false;back.focus();
    }finally{clearTimeout(timer);busy=false}
   };
  };
 }
 wake({type:"open"});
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
function hzSicht(){
  if(hzKontoGesperrt())return 'gast';
  const r = typeof SVR!=='undefined'&&SVR.loaded&&SVR.konto&&SVR.role||svRole(); if(r === 'admin' || r === 'vorstand') return 'leitung'; if(HZ_SICHT[r]) return r;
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
