  return unten(G.x0); }
// Foto in der Spalte: nie angeschnitten, nie größer, als es scharf druckt
function hnFotoSpalte(B, G, k, y, maxH, bu){ const v = hnV(k); let w = G.w, h = w / v;
  const s = hnScharf(k); if(w > s){ w = Math.max(30, s); h = w / v; }
  if(h > maxH){ h = maxH; w = h * v; }
  const x = G.x0 + (G.w - w) / 2; hnPlatz(B, k, x, y, w, h);
  if(bu){ const L = hsUmbruch(bu, 't', 9, G.w).slice(0, 2); L.forEach((l, j) => B.t(l.t, G.x0, y + h + 4 + j * 3.9, 't', 9, HS_C.grau)); return y + h + 4 + L.length * 3.9 + 1.5; }
  return y + h + 3.5; }
// E2: Porträt rechts neben dem Vorspann (Breite 44 mm wie im Layout)
function hnFotoRechts(B, G, k, y, bu){ const v = hnV(k); let w = 44, h = w / v; if(h > 64){ h = 64; w = h * v; }
  const s = hnScharf(k); if(w > s){ w = Math.max(24, s); h = w / v; }
  const x = G.x1 - w; hnPlatz(B, k, x, y, w, h); let ye = y + h + 3;
  if(bu){ const L = hsUmbruch(bu, 't', 9, w).slice(0, 3); L.forEach((l, j) => B.t(l.t, x, y + h + 4 + j * 3.9, 't', 9, HS_C.grau)); ye = y + h + 4 + L.length * 3.9 + 1; }
  return { x, y:ye }; }
// S1: Ergebnis im Band (Ergebnis groß, Mannschaften, Halbzeit und Tore)
function hnErgebnisBand(B, G, y, g, I, ohneTore){ const x = G.x0, w = G.w, tw = w - 40;
  const Lt = hsUmbruch(g.heim + ' - ' + g.gast, 'f', 11, tw).slice(0, 2), zu = [I.hz ? 'Halbzeit ' + I.hz : '', !ohneTore && I.tore.length ? 'Tore: ' + hsToreZeile(I) : ''].filter(Boolean).join(' · '),
    Lo = zu ? hsUmbruch(zu, 'f', 9.5, tw).slice(0, 4) : [], h = Math.max(20, 5.5 + Lt.length * 4.9 + Lo.length * 4.2 + 2.5);
  B.r(x, y, w, h, HS_C.nacht); B.p([[x + w - 22, y], [x + w, y], [x + w, y + 22 * HN.S]], HS_C.or);
  B.t(I.erg, x + 17, y + h / 2 + 4.3, 'h', 34, HS_C.weiss, { a:'c' });
  let yy = y + 6.4; Lt.forEach(l => { B.t(l.t, x + 36, yy, 'f', 11, HS_C.weiss); yy += 4.9; }); Lo.forEach(l => { B.t(l.t, x + 36, yy + .3, 'f', 9.5, HS_C.hell); yy += 4.2; });
  return y + h + 5; }
// Ein Beitrag von oben: Muster S2 (Foto quer oben), E2 (Porträt neben dem Vorspann) oder S1. Gibt die Zeilen zurück, die nicht gepasst haben.
function hnArtikel(B, G, d, opt){ opt = opt || {}; const lv = opt.lv || 0, st = HN.STUFE[lv], k = d.foto ? 'f:' + d.foto : null, unten = opt.unten || HN.UNTEN, sp = opt.spiel;
  let y = HN.OBEN, lay = 'S1', gesetzt = false;
  if(k && hnV(k) >= 1.3 && hnScharf(k) >= 154 && lv <= 1){ const yu = hnFotoOben(B, G, k, d.bu); y = yu + 6; lay = 'S2'; gesetzt = true;
    if(sp){ B.r(G.x0, yu - 19, 40, 17, HS_C.or); B.t(sp.I.erg, G.x0 + 20, yu - 19 + 12.8, 'h', 34, HS_C.weiss, { a:'c' }); } }
  y = hnKopf(B, G, y, d);
  if(sp && lay === 'S1') y = hnErgebnisBand(B, G, y, sp.g, sp.I);
  let text = d.text || '';
  if(k && !gesetzt && d.vorspann && hnV(k) < 1.3){ const F = hnFotoRechts(B, G, k, y + 1, d.bu), wn = F.x - 5 - G.x0; let yv = hnVorspann(B, G.x0, y, wn, d.vorspann);
    if(text && F.y - yv > 12){ const r = hnNeben(B, text, G.x0, yv, wn, F.y, st[1]); text = r.text; yv = r.y; }
    y = Math.max(yv, F.y) + 1; gesetzt = true; lay = 'E2'; }
  else if(d.vorspann) y = hnVorspann(B, G.x0, y, G.w, d.vorspann);
  if(sp && lay === 'S2'){ const zu = [sp.g.heim + ' - ' + sp.g.gast, sp.I.hz ? 'Halbzeit ' + sp.I.hz : '', sp.I.tore.length ? 'Tore: ' + hsToreZeile(sp.I) : ''].filter(Boolean).join(' · ');
    y = B.abs(zu, G.x0, y + 3.4, G.w, 'f', 9.5, HS_C.grau, { lh:4.2, max:4 }) + 1.5; }
  if(k && !gesetzt) y = hnFotoSpalte(B, G, k, y + 1, Math.max(lv ? 26 : 34, (unten - y) * st[0]), d.bu) + 1;
  B.lay = lay;
  const Z = hnTextZeilen(text, G.w, st[1]);
  if(!Z.length){ B.ende = y; return null; }
  if(unten - y < 12){ B.warn.push('Für den Text ist kein Platz mehr auf der Seite.'); B.ende = y; return Z; }
  const r = hnGiessen(B, Z, G.x0, y, unten); B.ende = r.y; return r.rest.length ? r.rest : null; }
// E2: Fließtext läuft neben dem Porträt weiter (ganze Wörter, keine Trennung in der schmalen Spalte). Gibt den Rest des Textes zurück.
function hnNeben(B, text, x, y, w, bis, pt){ const lh = pt * HS_MM * 1.35, P = String(text).replace(/\r/g, '').split('\n').map(a => a.trim()).filter(Boolean); let i = 0, erster = true;
  while(i < P.length){ const a = P[i]; if(/^##\s*/.test(a)) break; const vor = erster ? 0 : lh * .45, L = hsUmbruch(a, 't', pt, w, true), passt = Math.floor((bis - y - vor + .01) / lh); if(passt <= 0) break;
    const n = Math.min(passt, L.length); y += vor; L.slice(0, n).forEach(l => { y += lh; B.t(l.t, x, y - lh * .27, 't', pt, HS_C.ink); }); erster = false;
    if(n < L.length){ const genutzt = L.slice(0, n).reduce((s, l) => s + l.t.split(/\s+/).filter(Boolean).length, 0); P[i] = a.split(/\s+/).filter(Boolean).slice(genutzt).join(' '); break; }
    i++; }
  return { text:P.slice(i).join('\n'), y:y + 1.5 }; }
function hnLv(C, s){ const v = C.eng && C.eng.get(s); return typeof v === 'number' ? v : 0; }
function hnAnzeige(B, a, x, y, w, h, C){ return hsAnzeige(B, a, x, y, w, h, C); }
// Kachel mit Datum (Z2): Tag groß, Monat klein, daneben Titel und Zeile darunter
function hnKachel(B, G, y, tag, titel, unter, heim){ const x = hsDat(tag), X = G.x0;
  B.r(X, y, 22, 20, heim ? HS_C.blau : HS_C.flaeche);
  if(x){ B.t(String(x.getDate()).padStart(2, '0'), X + 11, y + 10.8, 'h', 24, heim ? HS_C.weiss : HS_C.blau, { a:'c' }); B.t(HS_MON[x.getMonth()].slice(0, 3).toUpperCase(), X + 11, y + 16.6, 'k', 9, heim ? HS_C.weiss : HS_C.grau, { ls:.1, a:'c' }); }
  const Lt = hsUmbruch(titel, 'f', 12.5, G.w - 27).slice(0, 2); Lt.forEach((l, j) => B.t(l.t, X + 27, y + 5.6 + j * 5.2, 'f', 12.5, HS_C.ink));
  const yu = y + 5.6 + Lt.length * 5.2 + .2; if(unter) hnTp(B, unter, X + 27, yu, 't', 10.5, HS_C.grau, G.w - 27);
  return y + Math.max(24, yu - y + 4); }
const hnHeim = C => (C.auto.naechste || []).filter(g => g.wh);
const hnHeimText = g => { const x = hsDat(g.d); return (x ? HS_TAG[x.getDay()] : '') + (g.z ? ', ' + g.z + ' Uhr' : '') + (HS_LIGA[g.sub] ? ' · ' + HS_LIGA[g.sub] : ''); };

/* ---------- Die Seiten ---------- */
// Titel: T2 (Foto im schrägen Band oder Wappen) oder T1 (Hochformat über die ganze Seite, Schrift nur auf den Bändern)
function hnTitel(B, s, i, C){ const d = s.daten || {}, h = C.heft, N = (C.auto.naechste || []), W = HN.W, S = HN.S;
  const heim = N.find(g => g.sub === 'A' && g.wh) || N.find(g => g.wh), vor = heim ? N.find(g => g !== heim && g.wh && g.d === heim.d) : null;
  const fk = d.foto ? 'f:' + d.foto : null, bb = hnBild(fk), da = !!(bb && bb.url), hoch = da && bb.w / bb.h < .9;
  B.r(-3, -3, W + 6, HN.H + 6, HS_C.nacht);
  if(hoch){ B.lay = 'T1'; B.b(fk, -3, -3, W + 6, HN.H + 6, { fit:'cover' });
    B.p([[-3, -3], [W + 3, -3], [W + 3, 62], [-3, 62 + (W + 6) * S]], HS_C.nacht);
    B.p([[-3, 170], [W + 3, 170 - (W + 6) * S], [W + 3, HN.H + 3], [-3, HN.H + 3]], HS_C.nacht);
    B.p([[-3, 165], [W + 3, 165 - (W + 6) * S], [W + 3, 168.5 - (W + 6) * S], [-3, 168.5]], HS_C.or); }
  else { B.lay = 'T2'; const yo = x => 86 - (x + 3) * S, yu = x => 172 - (x + 3) * S, feld = [[-3, yo(-3)], [W + 3, yo(W + 3)], [W + 3, yu(W + 3)], [-3, yu(-3)]];
    if(da) B.b(fk, -3, yo(W + 3), W + 6, yu(-3) - yo(W + 3), { fit:'cover', clip:feld });
    else { B.p(feld, HS_C.blau);
      B.p([[70, yu(70)], [118, yo(118)], [140, yo(140)], [92, yu(92)]], HS_C.hell);
      B.p([[-3, yu(-3) - 22], [30, yo(30)], [40, yo(40)], [-3, yu(-3) - 6]], HS_C.weiss, { op:.1 });
      B.b('wappen', 33, 96, 82, 46.6, { fit:'contain' });
      if(fk) B.hin(14, 90, 120, 66, HS.B[fk] === 'x' ? 'Das Titelbild ließ sich nicht laden' : 'Titelbild wird geladen'); } }
  if(da) B.b('wappen', 11, 9, 28, 15.9, { fit:'contain' });
  const mon = hsHeftMonat(h).toUpperCase(), mw = hsBreite(mon, 'h', 11, .06) + 9;
  B.p([[137 - mw + 2.2, 10], [137, 10], [137 - 2.2, 18.6], [137 - mw, 18.6]], HS_C.or); B.t(mon, 137 - mw / 2, 16, 'h', 11, HS_C.weiss, { ls:.06, a:'c' });
  let pt = 88; const wa = t => hsBreite(t, 'h', pt, -.01); while(pt > 44 && wa('DOPPEL') + wa('PASS') > 126) pt -= 1;
  const yb = 31 + pt * HS_MM * .74; B.t('DOPPEL', 11, yb, 'h', pt, HS_C.weiss, { ls:-.01 }); B.t('PASS', 11 + wa('DOPPEL'), yb, 'h', pt, HS_C.or, { ls:-.01 });
  hnTp(B, 'DAS STADIONHEFT DES SV/BSC MÖRLENBACH', 11.4, yb + 7.4, 'k', 10.5, HS_C.hell, 126, { ls:.16 });
  let y = 178;
  if(d.kopf){ hnTp(B, String(d.dach || 'In diesem Heft').toUpperCase(), 11, y, 'k', 10.5, HS_C.hell, 126, { ls:.14 }); y += 8.8;
    const L = hsUmbruch(String(d.kopf).toUpperCase(), 'h', 22, 126, true).slice(0, 2); L.forEach((l, j) => B.t(l.t, 11, y + j * 7.9, 'h', 22, HS_C.weiss)); y += L.length * 7.9 - 1.6; }
  else if(heim){ hnTp(B, ('Heimspiel · ' + hsTagLang(heim.d) + (heim.z ? ' · ' + heim.z + ' Uhr' : '')).toUpperCase(), 11, y, 'k', 10.5, HS_C.hell, 126, { ls:.12 }); y += 8.8;
    hnTp(B, (heim.heim + ' - ' + heim.gast).toUpperCase(), 11, y, 'h', 22, HS_C.weiss, 126, { min:14 }); y += 6.4; }
  if(d.vorspann) B.abs(d.vorspann, 11, y, 126, 'f', 11, HS_C.weiss, { max:2, lh:4.8 });
  else if(!d.kopf && vor) hnTp(B, 'Vorspiel' + (vor.z ? ' um ' + vor.z + ' Uhr' : '') + ': ' + vor.heim + ' - ' + vor.gast, 11, y, 'f', 11, HS_C.weiss, 126);
  B.l(11, 199.2, 137, 199.2, HS_C.weiss, .2); B.t('WESCHNITZTALSTADION', 11, 204, 'k', 9, HS_C.weiss, { ls:.14 }); B.t('SV 1896 · BSC 1959', 137, 204, 'k', 9, HS_C.weiss, { ls:.14, a:'r' }); }

// E1: Inhalt. Viele Einträge rücken enger zusammen, noch mehr stehen in zwei Spalten. Nichts kleiner als 9 Punkt.
function hnInhalt(B, s, i, C){ const d = s.daten || {}, G = hnRahmen(B, i, C, HS_RUBRIK.inhalt); B.lay = 'E1';
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || hsHeftMonat(C.heft), kopf:d.kopf || 'In diesem Heft' }, { pt:34, zeilen:2 });
  if(d.vorspann) y = hnVorspann(B, G.x0, y, G.w, d.vorspann); y += 1;
  const E = []; C.S.forEach((p, j) => { if(j === i || ['titel', 'anzeige', 'anzeigen', 'inhalt'].includes(p.typ) || C.fort[j] != null || (p.selbst && !p.fueller)) return;
    const t = p.fueller ? HN_FUELL_KOPF[p.art] : hsSeitenTitel(p, C.V[j]); if(t) E.push({ nr:j + 1, t, r:p.fueller ? '' : (HS_RUBRIK[p.typ] || '') }); });
  const Zt = d.text ? hnTextZeilen(d.text, G.w - 10, 10.5) : [], th = Zt.length ? Math.min(60, Zt.reduce((a, z) => a + z.h + z.vor, 0) + 9) : 0, unten = HN.UNTEN - (th ? th + 5 : 0), frei = unten - y;
  const X = G.x0; let n = 0;
  if(!E.length) B.hin(X, y, G.w, 34, 'Das Verzeichnis füllt sich, sobald Seiten Überschriften haben');
  else if(E.length * 10 <= frei){ E.forEach(e => { B.t(String(e.nr).padStart(2, '0'), X, y + 6.4, 'h', 16, HS_C.or); if(e.r) hnTp(B, e.r.toUpperCase(), X + 12, y + 3, 'k', 9, HS_C.grau, G.w - 12, { ls:.1 });
      hnTp(B, e.t, X + 12, y + 7.6, 'f', 11, HS_C.ink, G.w - 12); B.l(X, y + 9.6, G.x1, y + 9.6, HS_C.lin, .2); y += 10; n++; }); }
  else if(E.length * 7 <= frei){ E.forEach(e => { B.t(String(e.nr).padStart(2, '0'), X, y + 4.9, 'h', 12.5, HS_C.or); hnTp(B, e.t, X + 10, y + 4.8, 'f', 10, HS_C.ink, G.w - 10); B.l(X, y + 6.7, G.x1, y + 6.7, HS_C.lin, .2); y += 7; n++; }); }
  else { const sw = (G.w - 6) / 2, je = Math.ceil(E.length / 2), zh = Math.min(10, frei / je), y0 = y;
    E.forEach((e, k) => { const sp = k >= je ? 1 : 0, yy = y0 + (sp ? k - je : k) * zh, x = X + sp * (sw + 6); if(yy + zh > unten + .05) return;
      B.t(String(e.nr).padStart(2, '0'), x, yy + 4.3, 'h', 11, HS_C.or); const L = hsUmbruch(e.t, 'f', 9.5, sw - 8.5);
      if(L.length > 1 && zh >= 8.4){ B.t(L[0].t, x + 8.5, yy + 4.2, 'f', 9.5, HS_C.ink); hnTp(B, L.slice(1).map(l => l.t).join(' '), x + 8.5, yy + 8.1, 'f', 9.5, HS_C.ink, sw - 8.5); }
      else hnTp(B, e.t, x + 8.5, yy + 4.2, 'f', 9.5, HS_C.ink, sw - 8.5);
      B.l(x, yy + zh - .8, x + sw, yy + zh - .8, HS_C.lin, .2); n++; }); }
  if(n < E.length) B.warn.push((E.length - n) + ' Einträge passen nicht mehr ins Verzeichnis.');
  if(th){ const yk = HN.UNTEN - th; B.r(X, yk, G.w, th, HS_C.flaeche); const r = hnGiessen(B, Zt, X + 5, yk + 4.5, yk + th - 3.5);
    if(r.rest.length) B.warn.push('Der Text ist zu lang: ' + r.rest.length + ' Zeilen passen nicht mehr.'); } }

// Spielbericht: S2 mit Ergebnis im orangen Feld, wenn ein scharfes Querfoto da ist, sonst S1 mit Ergebnisband. Aufstellung im Kasten am Ende.
function hnBericht(B, s, i, C, v){ const d = s.daten || {}, g = v.g, G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]);
  if(!g){ B.hin(G.x0, HN.OBEN, G.w, 46, 'Das gewählte Spiel gibt es in den Daten nicht mehr'); B.warn.push('Das gewählte Spiel fehlt in den Daten.'); B.lay = 'S1'; return null; }
  const I = hsSpielInfo(g), dach = d.dach || ((s.typ === 'zweite' ? 'Zweite' : 'Erste') + ' · ' + (g.nr ? g.nr + '. Spieltag' : HS_LIGA[v.sub]));
  const zeig = d.zeigen !== 'ohne' && I.elf.length, L = zeig ? I.elf.flatMap(t => hsUmbruch(t, 't', 9, G.w - 8)) : [], hh = zeig ? 11 + L.length * 3.9 : 0;
  const kasten = yk => { B.r(G.x0, yk, G.w, hh, HS_C.flaeche); B.t((/m(ö|oe)rlenbach/i.test(g.heim) ? g.heim : g.gast).toUpperCase(), G.x0 + 4, yk + 6, 'k', 9, HS_C.blau, { ls:.1 });
    L.forEach((l, j) => B.t(l.t, G.x0 + 4, yk + 10.6 + j * 3.9, 't', 9, HS_C.ink)); };
  if(!(d.text || d.kopf || d.vorspann || d.foto)){ B.lay = 'S1';
    let y = hnKopf(B, G, HN.OBEN, { dach, kopf:g.heim + ' - ' + g.gast }, { zeilen:2 }); y = hnErgebnisBand(B, G, y, g, I, true);
    B.t('SPIELVERLAUF', G.x0, y + 3.2, 'k', 9.5, HS_C.or, { ls:.1 }); y += 7;
    if(!I.tore.length && !I.rot.length) y = B.abs(g.th + g.tg === 0 ? 'Keine Tore.' : 'Zu diesem Spiel liegt kein Verlauf vor.', G.x0, y + 4, G.w, 't', 11, HS_C.grau) + 2;
    const zwei = I.tore.length > 8, je = zwei ? Math.ceil(I.tore.length / 2) : I.tore.length, ww = zwei ? (G.w - 5) / 2 : G.w, y0 = y;
    I.tore.forEach((t, k) => { const xx = zwei && k >= je ? G.x0 + ww + 5 : G.x0, yy = y0 + (zwei && k >= je ? k - je : k) * 8;
      B.r(xx, yy, 11, 6.4, t.wir ? HS_C.blau : HS_C.flaeche); B.t(t.min.replace('.', '') + "'", xx + 5.5, yy + 4.6, 'k', 9.5, t.wir ? HS_C.weiss : HS_C.grau, { a:'c' });
      B.t(t.stand, xx + 14, yy + 5, 'h', 12, HS_C.ink); hnTp(B, t.n + (t.zus ? ' (' + t.zus + ')' : ''), xx + 26, yy + 4.8, t.wir ? 'f' : 't', 10.5, HS_C.ink, ww - 27);
      B.l(xx, yy + 7.3, xx + ww, yy + 7.3, HS_C.lin, .2); });
    y = y0 + je * 8 + 2;
    if(I.rot.length){ B.t('ROT', G.x0, y + 3.5, 'k', 9.5, HS_C.or, { ls:.1 }); y = B.abs(I.rot.join('  ·  '), G.x0 + 12, y + 3.5, G.w - 12, 't', 10, HS_C.ink, { lh:4.4, max:2 }) + 2; }
    if(zeig){ kasten(y + 2); y += hh + 4; }
    B.hin(G.x0, y + 3, G.w, Math.max(12, Math.min(26, HN.UNTEN - y - 3)), 'Zum Spiel fehlt noch der Text. Antippen und schreiben.'); B.warn.push('Zum Spiel fehlt noch der Text.'); B.ende = null; return null; }
  const rest = hnArtikel(B, G, Object.assign({}, d, { dach }), { lv:hnLv(C, s), unten:HN.UNTEN - (zeig ? hh + 5 : 0), spiel:{ g, I } });
  if(zeig){ const yk = rest || B.ende == null ? HN.UNTEN - hh : Math.min(HN.UNTEN - hh, B.ende + 5); kasten(yk); B.ende = yk + hh; }
  return rest; }

// Textseiten (Verein, Jugend, SOMA, Rückblick, frei) und Fortsetzungen. Mit Anzeige: unten eine halbe Anzeige (P5).
function hnTextSeite(B, s, i, C, v){ const d = s.daten || {}, a = s.a ? C.A[s.a] : null, F = C.fort[i], G = hnRahmen(B, i, C, HS_RUBRIK[s.typ] || 'Verein');
  let unten = HN.UNTEN; if(a || s.a){ unten = 102; B.l(G.x0 + 20, 105.5, G.x1 - 20, 105.5, HS_C.lin, .25); hnAnzeige(B, a, G.x0, 109, G.w, 86, C); }
  if(F){ B.lay = a || s.a ? 'P5' : 'S1'; hnTp(B, 'FORTSETZUNG VON SEITE ' + (F.von + 1), G.x0, HN.OBEN + 3.2, 'k', 9.5, HS_C.or, G.w, { ls:.1 });
    const r = hnGiessen(B, F.zeilen, G.x0, HN.OBEN + 7, unten); B.ende = a || s.a ? null : r.y; return r.rest.length ? r.rest : null; }
  if(!hsHatText(s) && !d.dach){ B.lay = 'frei'; B.hin(G.x0, HN.OBEN, G.w, Math.min(90, unten - HN.OBEN), 'Diese Seite ist noch leer. Antippen und Überschrift, Text und Foto setzen.'); B.warn.push('Die Seite ist noch leer.'); return null; }
  const rest = hnArtikel(B, G, d, { unten, lv:hnLv(C, s) }); if(a || s.a){ if(B.lay === 'S1') B.lay = 'P5'; B.ende = null; } return rest; }

// S3: Ergebnisse als Band, je Spiel ein Feld mit Datum, Gegner, Torschützen, Ergebnis und S, U oder N (Bedeutung nie nur über Farbe)
function hnErgZeile(B, G, y, g, k){ const I = hsSpielInfo(g), wir = n => /m(ö|oe)rlenbach/i.test(n), heim = g.wh != null ? !!g.wh : wir(g.heim), gegner = heim ? g.gast : g.heim, a = heim ? g.th : g.tg, b = heim ? g.tg : g.th;
  const art = a > b ? 'S' : a < b ? 'N' : 'U', farbe = art === 'S' ? HS_C.blau : art === 'N' ? HS_C.or : HS_C.grau;
  B.r(G.x0, y, G.w, 21, k % 2 ? HS_C.weiss : HS_C.flaeche); if(k % 2){ B.l(G.x0, y, G.x1, y, HS_C.lin, .2); B.l(G.x0, y + 21, G.x1, y + 21, HS_C.lin, .2); }
  B.t((hsTagKurz(g.d) || '').toUpperCase(), G.x0 + 3, y + 5.6, 'k', 9.5, HS_C.grau, { ls:.08 });
  hnTp(B, (heim ? 'gegen ' : 'bei ') + gegner, G.x0 + 3, y + 11.8, 'f', 12, HS_C.ink, G.w - 46);
  if(I.tore.length) hnTp(B, 'Tore: ' + hsToreZeile(I), G.x0 + 3, y + 17.2, 't', 9, HS_C.grau, G.w - 46);
  B.t(I.erg, G.x1 - 12, y + 14.2, 'h', 30, farbe, { a:'r' }); B.t(art, G.x1 - 3, y + 13.4, 'h', 14, farbe, { a:'r' });
  return y + 24; }
function hnErgebnisse(B, s, i, C, v, F){ const d = s.daten || {}, L = F ? F.liste : (v.liste || (C.auto.spiele || {})[v.sub] || []), ab = F ? F.ab : 0, G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]); B.lay = 'S3';
  let y = hnKopf(B, G, HN.OBEN, { dach:F ? 'Fortsetzung von Seite ' + (F.von + 1) : d.dach || HS_LIGA[v.sub] + ' · seit dem letzten Heft', kopf:d.kopf || 'Die letzten Spiele' });
  if(!F && d.vorspann) y = hnVorspann(B, G.x0, y, G.w, d.vorspann);
  if(!L.length){ B.hin(G.x0, y, G.w, 40, 'Seit dem letzten Heft gibt es noch keine Ergebnisse'); return null; }
  let k = ab; while(k < L.length && y + 21 <= HN.UNTEN){ y = hnErgZeile(B, G, y, L[k], k - ab); k++; }
  if(k < L.length) return { ab:k, liste:L, fn:'erg', v };
  B.ende = y;
  if(d.text && !F){ const r = hnGiessen(B, hnTextZeilen(d.text, G.w, HN.PT), G.x0, y + 2, HN.UNTEN); B.ende = r.y; if(r.rest.length) B.warn.push('Der Text unter den Ergebnissen ist zu lang: ' + r.rest.length + ' Zeilen passen nicht mehr.'); }
  return null; }
function hnVorschau(B, s, i, C, v, F){ const d = s.daten || {}, N = F ? F.liste : (C.auto.naechste || []).filter(g => g.sub === v.sub), ab = F ? F.ab : 0, G = hnRahmen(B, i, C, HS_RUBRIK[s.typ]); B.lay = 'Z2';
  let y = hnKopf(B, G, HN.OBEN, { dach:F ? 'Fortsetzung von Seite ' + (F.von + 1) : d.dach || HS_LIGA[v.sub], kopf:d.kopf || 'Die nächsten Spiele' });
  if(!F && d.vorspann) y = hnVorspann(B, G.x0, y, G.w, d.vorspann);
  if(!N.length){ B.hin(G.x0, y, G.w, 32, 'Es sind noch keine weiteren Spiele angesetzt'); return null; }
  let k = ab; while(k < N.length && y + 20 <= HN.UNTEN){ const g = N[k], x = hsDat(g.d); y = hnKachel(B, G, y, g.d, g.heim + ' - ' + g.gast, (x ? HS_TAG[x.getDay()] : '') + (g.z ? ', ' + g.z + ' Uhr' : '') + ' · ' + (g.wh ? 'Heimspiel im Weschnitztalstadion' : 'auswärts'), g.wh); k++; }
  if(k < N.length) return { ab:k, liste:N, fn:'vor', v };
  B.ende = y;
  if(d.text && !F){ const r = hnGiessen(B, hnTextZeilen(d.text, G.w, HN.PT), G.x0, y + 2, HN.UNTEN); B.ende = r.y; if(r.rest.length) B.warn.push('Der Text unter der Vorschau ist zu lang: ' + r.rest.length + ' Zeilen passen nicht mehr.'); }
  return null; }

// S5: eine Tabelle je Seite, höchstens fünf Spalten. Die eigene Zeile ist blau und fett.
function hnTabelle(B, s, i, C){ const d = s.daten || {}, T = C.auto.tabelle || {}, G = hnRahmen(B, i, C, HS_RUBRIK.tabelle), X = G.x0; B.lay = 'S5';
  const wahl = d.welche && d.welche !== 'beide' ? d.welche : ((T.A || []).length ? 'A' : 'D2'), R = T[wahl] || [];
  let y = hnKopf(B, G, HN.OBEN, { dach:(HS_LIGA[wahl] || '') + (C.auto.tabelle_stand ? ' · Stand ' + hsDatum(C.auto.tabelle_stand) : ''), kopf:d.kopf || 'Tabelle' }, { pt:34, zeilen:1 });
  if(!R.length){ B.hin(X, y, G.w, 46, 'Es liegt noch keine Tabelle vor'); B.warn.push('Es liegt noch keine Tabelle vor.'); return; }
  const unten = HN.UNTEN - (d.text ? 16 : 0), zh = Math.max(5.4, Math.min(8.2, (unten - y - 6) / R.length)), pt = zh < 6.4 ? 10 : 10.5, gr = HS_C.grau;
  B.t('PL.', X + 4.5, y + 3, 'k', 9, gr, { a:'c', ls:.08 }); B.t('VEREIN', X + 11, y + 3, 'k', 9, gr, { ls:.08 }); [['SP.', 84], ['TORE', 106], ['PKT.', 123]].forEach(c => B.t(c[0], X + c[1], y + 3, 'k', 9, gr, { a:'r', ls:.08 })); y += 5;
  R.forEach((z, j) => { const wir = z.wir, c = wir ? HS_C.weiss : HS_C.ink; if(wir) B.r(X, y, G.w, zh, HS_C.blau); else if(j % 2 === 0) B.r(X, y, G.w, zh, HS_C.flaeche);
    const yb = y + zh * .68; B.t(String(z.pl), X + 4.5, yb, 'h', pt + 1, wir ? HS_C.weiss : HS_C.blau, { a:'c' }); hnTp(B, z.club, X + 11, yb, wir ? 'f' : 't', pt, c, 64);
    B.t(String(z.sp), X + 84, yb, wir ? 'f' : 't', pt, c, { a:'r' }); B.t(z.t + ':' + z.gt, X + 106, yb, wir ? 'f' : 't', pt, c, { a:'r' }); B.t(String(z.pkt), X + 123, yb, 'h', pt + 1, c, { a:'r' }); y += zh; });
  if(y > unten + .5) B.warn.push('Die Tabelle ist zu lang für die Seite.');
  if(d.text) B.abs(d.text, X, y + 5, G.w, 'i', 10, gr, { lh:4.3, max:3 }); }

function hnTermine(B, s, i, C, F){ const d = s.daten || {}, weg = new Set(d.weg || []), G = hnRahmen(B, i, C, HS_RUBRIK.termine); B.lay = 'Z2';
  let y = hnKopf(B, G, HN.OBEN, { dach:F ? 'Fortsetzung von Seite ' + (F.von + 1) : d.dach || 'Was ansteht', kopf:d.kopf || 'Termine' }, { pt:34, zeilen:2 });
  if(!F && d.vorspann) y = hnVorspann(B, G.x0, y, G.w, d.vorspann);
  const L = F ? F.liste : (C.auto.naechste || []).filter(g => g.wh).slice(0, 6).map(g => ({ d:g.d, t:g.heim + ' - ' + g.gast, u:hnHeimText(g) + ' · Weschnitztalstadion', heim:true }))
    .concat((C.auto.termine || []).filter(e => !weg.has(e.id)).map(e => ({ d:e.d, t:e.titel, u:[(hsDat(e.d) ? HS_TAG[hsDat(e.d).getDay()] : '') + (e.z ? ', ' + e.z + (e.zb ? ' bis ' + e.zb : '') + ' Uhr' : ''), e.ende && e.ende !== e.d ? 'bis ' + hsTagKurz(e.ende) : '', e.ort].filter(Boolean).join(' · ') })))
    .concat((d.extra || []).filter(e => e && hsDat(e.d) && e.t).map(e => ({ d:e.d, t:e.t, u:e.u || HS_TAG[hsDat(e.d).getDay()] })))
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  if(!L.length){ B.hin(G.x0, y, G.w, 40, 'Für die nächsten Wochen steht noch nichts im Kalender'); return null; }
  let k = F ? F.ab : 0; while(k < L.length && y + 20 <= HN.UNTEN){ const e = L[k]; y = hnKachel(B, G, y, e.d, e.t, e.u, e.heim); k++; }
  if(k < L.length) return { ab:k, liste:L, fn:'ter' };
  B.ende = y; return null; }

// R1: Trainingszeiten als Tabelle (10 Punkt), lange Listen laufen auf eine Fortsetzung
function hnTraining(B, s, i, C, F){ const d = F ? F.d : Object.keys(s.daten || {}).length ? s.daten : ((C.auto.vorlage || {}).training || {}), Z = F ? F.liste : (d.zeilen || []).filter(z => z && z.m), G = hnRahmen(B, i, C, HS_RUBRIK.training), X0 = G.x0; B.lay = 'R1';
  let y = hnKopf(B, G, HN.OBEN, { dach:F ? 'Fortsetzung von Seite ' + (F.von + 1) : d.dach || 'Mitmachen', kopf:d.kopf || 'Trainingszeiten' }, { pt:34, zeilen:2 });
  if(!F && d.vorspann) y = hnVorspann(B, X0, y, G.w, d.vorspann);
  if(!Z.length){ B.hin(X0, y, G.w, 46, 'Die Trainingszeiten sind noch nicht eingetragen'); B.warn.push('Die Trainingszeiten fehlen.'); return null; }
  const X = [0, 31, 74, 100], W = [29, 41, 24, 23], pt = 10, lh = pt * HS_MM * 1.3;
  ['MANNSCHAFT', 'ZEITEN', 'ORT', 'TRAINER'].forEach((t, k) => B.t(t, X0 + X[k] + (k ? 0 : 2), y + 3, 'k', 9, HS_C.grau, { ls:.08 })); y += 5.5;
  let k = F ? F.ab : 0;
  while(k < Z.length){ const z = Z[k], L = [z.m, z.z, z.o, z.t].map((t, q) => hsUmbruch(String(t || '').replace(/\s*\n\s*/g, ' · '), q ? 't' : 'f', pt, W[q] - (q ? 0 : 2))), hh = Math.max(1, ...L.map(l => l.length)) * lh + 3;
    if(y + hh > HN.UNTEN) break;
    if(k % 2 === 0) B.r(X0, y, G.w, hh, HS_C.flaeche);
    L.forEach((l, q) => l.forEach((r, j) => B.t(r.t, X0 + X[q] + (q ? 0 : 2), y + 1.5 + lh * .8 + j * lh, q ? 't' : 'f', pt, q ? HS_C.ink : HS_C.blau))); y += hh; k++; }
  if(k < Z.length) return { ab:k, fn:'tra', liste:Z, d };
  B.ende = y;
  if(d.text && y < 178){ y = B.abs(d.text, X0, y + 6, G.w, 't', 10, HS_C.grau, { lh:4.3, max:4 }); B.ende = y; }
  return null; }

function hnImpressum(B, s, i, C){ const d = Object.keys(s.daten || {}).length ? s.daten : ((C.auto.vorlage || {}).impressum || {}), G = hnRahmen(B, i, C, HS_RUBRIK.impressum), X = G.x0; B.lay = 'R1';
  let y = hnKopf(B, G, HN.OBEN, { dach:d.dach || 'Doppelpass', kopf:d.kopf || 'Impressum' }, { pt:34, zeilen:1 });
  const P = Object.values(C.A).map(a => shpKurz(a.firma)).filter(Boolean).sort((a, b) => a.localeCompare(b, 'de')), ptP = P.length > 24 ? 9 : 10, lhP = ptP * HS_MM * 1.35, je = Math.ceil(P.length / 2), hP = P.length ? 13 + je * lhP + 3 : 0;
  const dankY = HN.UNTEN - 21, unten = dankY - (hP ? hP + 6 : 4);
  if(d.text){ const r = hnGiessen(B, hnTextZeilen(d.text, G.w, 10.5), X, y, unten); if(r.rest.length) B.warn.push('Der Text ist zu lang: ' + r.rest.length + ' Zeilen passen nicht mehr.'); }
  else { B.hin(X, y, G.w, 44, 'Der Text fürs Impressum fehlt noch'); B.warn.push('Der Text fürs Impressum fehlt.'); }
  if(P.length){ const yk = dankY - 6 - hP; if(yk < y + 10) B.warn.push('Die Liste der Partner ist für die Seite zu lang.');
    B.r(X, yk, G.w, hP, HS_C.flaeche); B.t('UNSERE PARTNER IN DIESEM HEFT', X + 5, yk + 7, 'k', 9.5, HS_C.blau, { ls:.1 });
    P.forEach((n, j) => hnTp(B, n, X + 5 + (j >= je ? (G.w - 10) / 2 + 3 : 0), yk + 13 + (j >= je ? j - je : j) * lhP, 't', ptP, HS_C.ink, (G.w - 10) / 2 - 3)); }
  B.b('wappen', X, dankY, 34, 19, { fit:'contain' }); B.abs('Der SV/BSC dankt allen Partnern. Wer sie bei der nächsten Entscheidung berücksichtigt, hilft dem Verein.', X + 40, dankY + 6, G.w - 40, 'i', 10, HS_C.grau, { lh:4.3, max:3 }); }

// P1 ganze Seite, P2 zwei halbe Anzeigen im Satzspiegel
function hnAnzeigenSeite(B, s, i, C){ const a = s.a ? C.A[s.a] : null, b = s.b ? C.A[s.b] : null;
  if(s.typ === 'anzeige'){ B.lay = 'P1'; if(!a){ B.hin(8, 8, 132, 194, 'Für diese Seite ist noch keine Anzeige gewählt'); B.warn.push('Für die Seite ist noch keine Anzeige gewählt.'); } else hnAnzeige(B, a, 7, 7, 134, 196, C); return; }
  B.lay = 'P2'; const G = hnRahmen(B, i, C, 'Unsere Partner');
  hnAnzeige(B, a, G.x0, 13, G.w, 86, C); B.l(G.x0 + 20, 104, G.x1 - 20, 104, HS_C.lin, .25); hnAnzeige(B, b, G.x0, 109, G.w, 86, C);
  if(!a && !b) B.warn.push('Auf der Seite steht noch keine Anzeige.'); }

/* ---------- Füllen: Kästen auf halb leeren Seiten, Seiten bis zur vollen Lage ---------- */
function hnFuellBox(B, s, i, C){ if(B.ende == null) return; const frei = HN.UNTEN - B.ende; if(frei < HN.FUELL) return;
  const G = hnG(i), H = hnHeim(C), tr = C.S.findIndex(p => p.typ === 'training');
  if(frei >= 104 && H.length){ const n = Math.min(3, H.length, Math.floor((frei - 30) / 24)); let y = HN.UNTEN - (19 + n * 24);
    y = hnKopf(B, G, y, { dach:'Kommt vorbei', kopf:'Die nächsten Heimspiele' }, { pt:24, zeilen:1 });
    H.slice(0, n).forEach(g => { y = hnKachel(B, G, y, g.d, g.heim + ' - ' + g.gast, hnHeimText(g), true); }); B.fuell = 'heimspiele'; return; }
  const arten = [H.length ? 'heim' : null, 'werde', tr >= 0 && tr !== i ? 'training' : null].filter(Boolean), art = arten[(C.fz++) % arten.length];
  if(art === 'heim'){ const g = H[0], h = 38, y = HN.UNTEN - h; B.r(G.x0, y, G.w, h, HS_C.nacht); B.p([[G.x1 - 34, y], [G.x1, y], [G.x1, y + 34 * HN.S]], HS_C.or);
    B.t('NÄCHSTES HEIMSPIEL', G.x0 + 5, y + 8.2, 'k', 9.5, HS_C.hell, { ls:.1 });
    hnTp(B, (g.heim + ' - ' + g.gast).toUpperCase(), G.x0 + 5, y + 18.6, 'h', 20, HS_C.weiss, G.w - 10, { min:13 });
    hnTp(B, hsTagLang(g.d) + (g.z ? ' · ' + g.z + ' Uhr' : ''), G.x0 + 5, y + 26.6, 'f', 11, HS_C.weiss, G.w - 10);
    hnTp(B, (HS_LIGA[g.sub] ? HS_LIGA[g.sub] + ' · ' : '') + 'Weschnitztalstadion', G.x0 + 5, y + 32.6, 'f', 9.5, HS_C.hell, G.w - 10); }
  else if(art === 'werde'){ const h = 36, y = HN.UNTEN - h; B.r(G.x0, y, G.w, h, HS_C.flaeche); B.b('wappen', G.x0 + 5, y + 7, 34, 22, { fit:'contain' });
    B.t('PARTNER WERDEN', G.x0 + 45, y + 8.6, 'k', 9.5, HS_C.or, { ls:.1 }); hnTp(B, 'Euer Betrieb im Doppelpass?', G.x0 + 45, y + 15.6, 'f', 12.5, HS_C.ink, G.w - 50);
    hnTp(B, 'Bande, Trikot, Heft und unsere Kanäle.', G.x0 + 45, y + 21.8, 't', 10.5, HS_C.ink, G.w - 50); hnTp(B, 'Sprecht uns an: Büro 06209 5290', G.x0 + 45, y + 28.4, 'f', 10.5, HS_C.blau, G.w - 50); }
  else { const h = 30, y = HN.UNTEN - h; B.r(G.x0, y, G.w, h, HS_C.flaeche);
    B.t('MITMACHEN', G.x0 + 5, y + 8.6, 'k', 9.5, HS_C.or, { ls:.1 }); hnTp(B, 'Training für alle Altersklassen', G.x0 + 5, y + 15.6, 'f', 12.5, HS_C.ink, G.w - 10);
    hnTp(B, 'Alle Zeiten stehen auf Seite ' + (tr + 1) + '.', G.x0 + 5, y + 22.4, 't', 10.5, HS_C.ink, G.w - 10); }
  B.fuell = art; }
function hnFuellSeite(B, s, i, C){ const G = hnG(i), H = hnHeim(C);
  if(s.art === 'werde'){ B.lay = 'Z1'; B.r(-3, -3, HN.W + 6, HN.H + 6, HS_C.blau); B.p([[-3, 142.8], [HN.W + 3, 122], [HN.W + 3, 125.2], [-3, 146]], HS_C.or);
    B.t('PARTNER WERDEN', G.x0, HN.OBEN + 3.2, 'k', 9.5, HS_C.weiss, { ls:.1 });
    let pt = 100; while(pt > 40 && hsBreite('PARTNER', 'h', pt) > G.w) pt -= 1; const lh = pt * HS_MM * .9;
    B.t('WERDE', G.x0, 22 + lh * .78, 'h', pt, HS_C.weiss); B.t('PARTNER', G.x0, 22 + lh * 1.78, 'h', pt, HS_C.weiss);
    B.abs('Bande, Trikot, Doppelpass und unsere Kanäle: Gemeinsam finden wir das Paket, das zu eurem Betrieb passt.', G.x0, 160, G.w, 'f', 13.5, HS_C.weiss, { lh:6.2, max:4 });
    B.t('Sprecht uns an: Büro 06209 5290', G.x0, 189, 'h', 16, HS_C.weiss); hnRahmen(B, i, C, 'Partner', true); return; }
  if(s.art === 'heimspiele'){ hnRahmen(B, i, C, 'Termine'); B.lay = 'Z2'; let y = hnKopf(B, G, HN.OBEN, { dach:'Kommt vorbei', kopf:'Unsere nächsten Heimspiele' }, { pt:34, zeilen:2 });
    H.slice(0, 6).forEach(g => { if(y + 20 <= HN.UNTEN) y = hnKachel(B, G, y, g.d, g.heim + ' - ' + g.gast, hnHeimText(g) + ' · Weschnitztalstadion', true); }); return; }
  hnRahmen(B, i, C, 'Verein'); B.lay = 'frei'; const y = hnKopf(B, G, HN.OBEN, { dach:'Platz für', kopf:'Autogramme' }, { pt:34, zeilen:1 }) + 2;
  B.r(G.x0, y, G.w, HN.UNTEN - y, HS_C.flaeche); for(let yy = y + 34; yy < HN.UNTEN - 26; yy += 34) B.l(G.x0 + 8, yy, G.x1 - 8, yy, HS_C.lin, .3);
  B.b('wappen', G.x1 - 32, HN.UNTEN - 22, 28, 16, { fit:'contain' }); }

/* ---------- Das ganze Heft im neuen Design ---------- */
// Ein Durchlauf über alle Seiten. voll: Seiten, deren Text oder Liste nicht passt und hinter denen keine passende Seite steht.
function hnLauf(C){ let belegt = new Set(), out = [], voll = [];
  for(let runde = 0; runde < 4; runde++){ C.V = hsVerteilen(C.S, C.auto, belegt); C.fort = {}; C.fz = 0; out = []; voll = []; const neu = new Set();
    C.S.forEach((s, i) => { const B = hsBlatt(), v = C.V[i], F = C.fort[i]; let rest = null; B.lay = ''; B.ende = null;
      try{
        if(s.fueller) hnFuellSeite(B, s, i, C);
        else if(F && F.art === 'liste') rest = F.fn === 'erg' ? hnErgebnisse(B, s, i, C, F.v, F) : F.fn === 'vor' ? hnVorschau(B, s, i, C, F.v, F) : F.fn === 'ter' ? hnTermine(B, s, i, C, F) : hnTraining(B, s, i, C, F);
        else if(s.typ === 'titel') hnTitel(B, s, i, C); else if(s.typ === 'inhalt') hnInhalt(B, s, i, C); else if(s.typ === 'tabelle') hnTabelle(B, s, i, C);
        else if(s.typ === 'termine') rest = hnTermine(B, s, i, C, null); else if(s.typ === 'training') rest = hnTraining(B, s, i, C, null);
        else if(s.typ === 'impressum') hnImpressum(B, s, i, C); else if(s.typ === 'anzeige' || s.typ === 'anzeigen') hnAnzeigenSeite(B, s, i, C);
        else if(F) rest = hnTextSeite(B, s, i, C, v);
        else if(v && v.art === 'bericht') rest = hnBericht(B, s, i, C, v); else if(v && v.art === 'ergebnisse') rest = hnErgebnisse(B, s, i, C, v, null); else if(v && v.art === 'vorschau') rest = hnVorschau(B, s, i, C, v, null);
        else rest = hnTextSeite(B, s, i, C, v);
        if(!rest) hnFuellBox(B, s, i, C);
      }catch(e){ B.o.length = 0; B.hin(11, 20, 123, 46, 'Diese Seite ließ sich nicht setzen'); B.warn.push('Die Seite ließ sich nicht setzen: ' + (e && e.message || e)); rest = null; }
      const liste = !!(rest && !Array.isArray(rest)), zeilen = Array.isArray(rest) && rest.length > 0;
      if(liste || zeilen){ const n = C.S[i + 1], von = F ? F.von : i;
        if(liste && n && n.selbst && n.liste && n.typ === s.typ){ C.fort[i + 1] = Object.assign({ art:'liste', von }, rest); neu.add(i + 1); }
        else if(zeilen && n && n.typ === s.typ && !n.liste && !n.fueller && (n.selbst || (!hsHatText(n) && !(n.daten || {}).art))){ C.fort[i + 1] = { art:'text', von, zeilen:rest }; neu.add(i + 1); }
        else { voll.push({ i, n:zeilen ? rest.length : 0, fort:!!F, liste }); B.warn.push(liste ? 'Die Liste ist zu lang für die Seite.' : 'Der Text ist zu lang: ' + rest.length + ' Zeilen passen nicht mehr.'); } }
      out.push({ o:B.o, warn:B.warn, lay:B.lay, fuell:B.fuell || null }); });
    if(neu.size === belegt.size && [...neu].every(x => belegt.has(x))) break; belegt = neu; }
  return { out, voll }; }
// A5 fasst je Seite etwa halb so viel Text wie A4. Fehlen nur wenige Zeilen (HN.KNAPP), wird der Beitrag eingepasst (HN.STUFE),
// sonst kommt eine Seite „Fortsetzung“ dazu. Am Ende wird bis zur vollen Lage aufgefüllt. C.S bekommt die Seiten der Druckdatei, der Plan bleibt.
function hnHeft(C){ C.auto = C.auto || {}; C.eng = new Map(); HN.zc.clear(); const T = C.auto.tabelle || {}, S = [];
  C.S.forEach(s => { const d = s.daten || {};
    if(s.typ === 'tabelle' && (!d.welche || d.welche === 'beide') && (T.A || []).length && (T.D2 || []).length){
      S.push(Object.assign({}, s, { daten:Object.assign({}, d, { welche:'A' }) })); S.push({ typ:'tabelle', daten:Object.assign({}, d, { welche:'D2', text:'' }), selbst:true, _i:s._i }); }
    else S.push(s); });
  let plus = S.length - C.S.length, R = null;
  for(let lauf = 0; lauf < 120; lauf++){ C.S = S; R = hnLauf(C); if(!R.voll.length || plus >= 60) break;
    R.voll.slice().reverse().forEach(v => { const s = S[v.i], lv = C.eng.get(s);
      if(!v.liste && !v.fort && lv !== 'x' && (lv || 0) < HN.STUFE.length - 1 && v.n <= HN.KNAPP) C.eng.set(s, (lv || 0) + 1);
      else { if(!v.liste && !v.fort) C.eng.set(s, 'x'); S.splice(v.i + 1, 0, { typ:s.typ, daten:{ art:'fort' }, selbst:true, liste:!!v.liste, _i:s._i }); plus++; } }); }
  const fehlt = (4 - R.out.length % 4) % 4; let fuell = [];
  if(fehlt){ fuell = [hnHeim(C).length ? 'heimspiele' : null, 'werde', 'autogramme', 'autogramme'].filter(Boolean).slice(0, fehlt);
    let pos = S.findIndex(s => s.typ === 'impressum'); if(pos < 0) pos = S.length && S[S.length - 1].typ === 'anzeige' ? S.length - 1 : S.length;
    fuell.forEach((a, k) => S.splice(pos + k, 0, { typ:'fueller', art:a, daten:{ kopf:HN_FUELL_KOPF[a] }, selbst:true, fueller:true, _i:null }));
    C.S = S; R = hnLauf(C); }
  C.plus = plus; C.fueller = fuell; C.eingepasst = [...C.eng.values()].filter(v => typeof v === 'number' && v > 0).length; return R.out; }

/* ---------- Design wählen, Hinweise, Bildauflösung ---------- */
// Setzt das Heft im gewünschten Design und ruft fn(Seiten) auf. Danach steht alles wieder im bisherigen Design (Vorschau zum Bearbeiten).
async function hnMitDesign(design, fn){ const alt = { W:HS.W, H:HS.H };
  try{ let P; if(design === 'neu'){ HS.W = HN.W; HS.H = HN.H; P = hnSetzen(); } else P = hvSetzen();
    return await fn(P); }
  finally{ HS.W = alt.W; HS.H = alt.H; } }
// _i: Nummer der Seite im Plan, damit die Ansicht vom Druck zurück zur Seite im Plan führt
function hnSetzen(){ const A = {}; (HV.d.anzeigen || []).forEach(a => { A[a.id] = a; }); HN.C = { heft:HV.d.heft, S:hvSeiten().map((s, i) => Object.assign({}, s, { _i:i })), A, auto:HV.auto }; HN.P = hnHeft(HN.C); return HN.P; }
function hnSvg(o, titel){ const alt = { W:HS.W, H:HS.H }; HS.W = HN.W; HS.H = HN.H; try{ return hsSvg(o, titel); } finally{ HS.W = alt.W; HS.H = alt.H; } }
// Was vor dem Druck noch offen ist, je Design. info: was das neue Design von selbst geändert hat (kein Fehler).
function hnHinweisListe(design){ if(design !== 'neu') return { n:HV.d.seiten.length, plus:0, info:[], L:hvHinweisListe() };
  const alt = { W:HS.W, H:HS.H }; let P; try{ HS.W = HN.W; HS.H = HN.H; P = hnSetzen(); } finally{ HS.W = alt.W; HS.H = alt.H; }
  const C = HN.C, n = P.length, basis = HV.d.seiten.length, plus = C.plus || 0, F = C.fueller || [], info = [], L = [];
  if(n !== basis) info.push(`Im neuen Design hat das Heft ${n} Seiten statt ${basis}.`
    + (plus ? ` Auf A5 passt je Seite weniger Text, ${plus === 1 ? 'eine Seite kommt' : plus + ' Seiten kommen'} für Fortsetzungen und Tabellen dazu.` : '')
    + (F.length ? ` ${F.length === 1 ? 'Eine Seite' : F.length + ' Seiten'} (${[...new Set(F.map(a => HN_FUELL_KOPF[a]))].join(', ')}) ${F.length === 1 ? 'ergänzt' : 'ergänzen'} das Heft, damit die Seitenzahl durch vier teilbar ist.` : ''));
  if(C.eingepasst) info.push(`${C.eingepasst === 1 ? 'Ein Beitrag ist' : C.eingepasst + ' Beiträge sind'} eingepasst: Foto etwas kleiner oder Schrift bis 11 Punkt, statt eine fast leere Seite anzuhängen.`);
  P.forEach((p, i) => p.warn.forEach(w => L.push({ i, t:w })));
  if(n % 4) L.push({ i:null, t:`Das Heft hat ${n} Seiten. Zur vollen Lage ${(4 - n % 4) === 1 ? 'fehlt 1 Seite' : 'fehlen ' + (4 - n % 4) + ' Seiten'}.` });
  const off = typeof hvOffeneAnzeigen === 'function' ? hvOffeneAnzeigen() : []; if(off.length) L.push({ i:null, t:(off.length === 1 ? '1 Anzeige steht' : off.length + ' Anzeigen stehen') + ' noch nicht im Plan: ' + off.slice(0, 6).map(a => shpKurz(a.firma)).join(', ') + (off.length > 6 ? ' und weitere' : '') + '.' });
  return { n, plus, info, L }; }
function hnHinweisHtml(H){ const L = H.L, I = (H.info || []).map(t => `<p class="note hn-info">${hvE(t)}</p>`).join('');
  return I + (L.length ? `<p class="note"><b>${L.length === 1 ? 'Ein Punkt ist' : L.length + ' Punkte sind'} noch offen:</b></p><ul class="hv-ul">${L.slice(0, 8).map(x => `<li>${x.i == null ? '' : 'Seite ' + (x.i + 1) + ': '}${hvE(x.t)}</li>`).join('')}${L.length > 8 ? `<li>und ${L.length - 8} weitere</li>` : ''}</ul>` : '<p class="note">Alles da. Das Heft kann in den Druck.</p>'); }
// Kleinste Auflösung der Fotos und Druckvorlagen in ihrer gedruckten Größe (Wappen und Platzhalter zählen nicht)
function hnAufloesung(seiten){ let min = Infinity; const schwach = [];
  (seiten || []).forEach((p, i) => { for(const q of p.o || []){ if(q.o !== 'b' || !/^(f:|az:)/.test(String(q.k))) continue; const b = HS.B[q.k]; if(!b || !b.w) continue;
      const L = hsLage(q, b), dpi = Math.round(b.w / (L.w / 25.4)); if(dpi < min) min = dpi; if(dpi < 150) schwach.push({ seite:i + 1, dpi }); } });
  return { min:isFinite(min) ? min : null, schwach }; }
function hnQualiText(Q){ if(Q.min == null) return 'Im Heft stehen keine Fotos.';
  return Q.schwach.length ? `Achtung: ${Q.schwach.length === 1 ? 'Ein Bild hat' : Q.schwach.length + ' Bilder haben'} weniger als 150 dpi (Seite ${[...new Set(Q.schwach.map(x => x.seite))].join(', ')}). Im Druck ${Q.schwach.length === 1 ? 'wird es' : 'werden sie'} unscharf.`
    : `Kleinste Bildauflösung im Heft: ${Q.min} dpi${Q.min >= 250 ? ', das ist Druckqualität.' : ', das reicht für den Druck.'}`; }
// Angaben für die Druckerei (Papier laut Regeln der Heft-Layouts, 276)
function hnDruckerei(design, n, rand){ return design === 'neu'
  ? `Für die Druckerei: DIN A5 (148 × 210 mm)${rand ? ', mit Beschnitt 154 × 216 mm' : ''}, ${n} Seiten, Klammerheftung. Papier laut Heft-Regeln: Umschlag 250 g Bilderdruck glänzend, innen 115 bis 135 g matt. Die Farben stehen in RGB, die Druckerei rechnet sie für den Druck um.`
  : `Für die Druckerei: DIN A4 (210 × 297 mm)${rand ? ', mit Beschnitt 216 × 303 mm' : ''}, ${n} Seiten. Die Farben stehen in RGB, die Druckerei rechnet sie für den Druck um.`; }
// Fotos fürs Heft: bis 4000 Pixel an der langen Seite (vorher 2600)
// Der Speicher nimmt höchstens 8 MB je Bild: Wird die Datei zu groß, geht es eine Stufe kleiner.
{ const klein = hsBildKlein; hsBildKlein = async function(file, max){ let v = null; for(const m of [Math.max(max || 0, 4000), 3200, 2600]){ v = await klein(file, m); if(v.blob.size <= 7.5e6) break; } return v; }; }
// Wappen und andere Bilder ohne JPEG: bis 3000 Pixel in die Datei (vorher 1600)
hsBildLaden = async function(key, quelle){ try{ const blob = quelle instanceof Blob ? quelle : await fetch(quelle).then(r => { if(!r.ok) throw new Error('fehlt'); return r.blob(); });
    const url = URL.createObjectURL(blob), img = await new Promise((ok, nein) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => nein(new Error('kein Bild')); im.src = url; });
    const w = img.naturalWidth || 300, h = img.naturalHeight || 150, jpg = /jpe?g/i.test(blob.type); let daten;
    if(jpg) daten = new Uint8Array(await blob.arrayBuffer());
    else { const m = Math.min(1, 3000 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * m)); c.height = Math.max(1, Math.round(h * m)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); daten = c.toDataURL('image/png'); }
    HS.B[key] = { url, w, h, daten, art:jpg ? 'JPEG' : 'PNG', nr:++hsBildNr }; return HS.B[key]; }
  catch(e){ HS.B[key] = 'x'; return null; } };
hvDateiName = function(design){ const m = /^(\d{4})-(\d{2})/.exec(HV.d.heft.monat || HV.d.heft.erscheint || ''); return 'Doppelpass_' + (m ? m[1] + '-' + m[2] : 'Heft') + (design === 'neu' ? '_neues-Design_A5' : design === 'alt' ? '_A4' : '') + '.pdf'; };
hvDruckDialog = function(){ const h = HV.d.heft, H0 = hnHinweisListe('alt');
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">Druckdatei</h2><div class="msub" id="hnSub">${hvE(h.titel)} · ${H0.n} Seiten</div></div></div>
    ${h.status !== 'freigegeben' && h.status !== 'gedruckt' ? '<p class="note">Das Heft ist noch nicht freigegeben. Zum Ansehen und Prüfen kannst du die Datei trotzdem schreiben.</p>' : ''}
    <div class="hn-wahl" role="radiogroup" aria-label="Design der Druckdatei">
      <label><input type="radio" name="hnDes" value="alt" checked><span><b>Bisheriges Design</b><small>DIN A4, Text in zwei Spalten. So wie die Vorschau.</small></span></label>
      <label><input type="radio" name="hnDes" value="neu"><span><b>Neues Design</b><small>DIN A5 nach den Heft-Layouts, Text in einer Spalte, Doppelseiten gespiegelt.</small></span></label></div>
    <button type="button" class="btn ghost hn-sehen" id="hnSehen" hidden>Neues Design ansehen</button>
    <div id="hnHin" aria-live="polite">${hnHinweisHtml(H0)}</div>
    <label class="sh-schalter"><input type="checkbox" id="hvBeschnitt"><span><b>Mit 3 mm Beschnitt rundum</b><small>für randlosen Druck. Beim neuen Design gehen Fotos und Flächen bis an den Rand, dort ist der Beschnitt vorgewählt.</small></span></label>
    <p class="note" id="hnDruckerei">${hvE(hnDruckerei('alt', H0.n, false))}</p>
    <p class="note" id="hvDStand" aria-live="polite">Alle Schriften sind eingebettet, Text und Flächen sind Vektoren, Fotos gehen in voller Auflösung in die Datei.</p>
    <div class="pz-tc-dlgk"><button type="button" class="btn" id="hvDOk">Druckdatei schreiben</button><button type="button" class="btn ghost" id="hvDAb">Abbrechen</button></div>`);
  const wahl = () => (M.querySelector('input[name=hnDes]:checked') || {}).value === 'neu' ? 'neu' : 'alt', cb = M.querySelector('#hvBeschnitt'); let H = H0, selbst = false;
  const zeig = () => { M.querySelector('#hnDruckerei').textContent = hnDruckerei(wahl(), H.n, cb.checked); };
  cb.onchange = () => { selbst = true; zeig(); };
  M.querySelectorAll('input[name=hnDes]').forEach(r => { r.onchange = () => { H = hnHinweisListe(wahl()); if(!selbst) cb.checked = wahl() === 'neu';
    M.querySelector('#hnHin').innerHTML = hnHinweisHtml(H); M.querySelector('#hnSub').textContent = h.titel + ' · ' + H.n + ' Seiten'; M.querySelector('#hnSehen').hidden = wahl() !== 'neu'; zeig(); }; });
  M.querySelector('#hnSehen').onclick = () => hnAnsicht();
  M.querySelector('#hvDAb').onclick = () => closeOverlay();
  M.querySelector('#hvDOk').onclick = async () => { const b = M.querySelector('#hvDOk'), st = M.querySelector('#hvDStand'), rand = cb.checked, des = wahl(); b.disabled = true;
    try{ st.textContent = 'Lade die Bilder …'; await hvBilder(); let Q = null, n = 0;
      const blob = await hnMitDesign(des, async P => { Q = hnAufloesung(P); n = P.length; return hsPdf(P, { beschnitt:rand, titel:h.titel + (des === 'neu' ? ' (neues Design)' : ''), schritt:(a, z) => { st.textContent = `Schreibe Seite ${a} von ${z} …`; } }); });
      window.HN_LETZT = { design:des, seiten:n, quali:Q, format:des === 'neu' ? 'A5' : 'A4', beschnitt:rand, bytes:blob.size };
      closeOverlay(); await svdSichern(blob, hvDateiName(des)); if(typeof kToast === 'function') kToast('Druckdatei geschrieben (' + (des === 'neu' ? 'neues Design, A5' : 'bisheriges Design, A4') + ', ' + n + ' Seiten' + (rand ? ', mit Beschnitt' : '') + '). ' + hnQualiText(Q)); }
    catch(e){ st.textContent = 'Das hat nicht geklappt: ' + (e.message || e); b.disabled = false; } }; };

/* ---------- Neues Design ansehen: Doppelseiten wie im gedruckten Heft ---------- */
const HNA = { P:null, S:null, i:0, zurueck:null, taste:null };
function hnBreit(){ return !window.matchMedia || matchMedia('(min-width: 720px)').matches; }
// Seite 1 steht rechts allein, danach immer zwei Seiten, die letzte (gerade Zahl) links allein
function hnPaar(i){ const n = HNA.P.length; if(!hnBreit()) return [i]; if(i === 0) return [null, 0]; const li = i % 2 === 1 ? i : i - 1; return [li, li + 1 < n ? li + 1 : null]; }
function hnSeiteHtml(i, seite){ if(i == null) return `<div class="hn-a-seite leer ${seite}" aria-hidden="true"></div>`;
  const p = HNA.P[i], s = HNA.S[i] || {}, lay = HN_LAY[p.lay] ? (p.lay === 'frei' ? HN_LAY.frei : p.lay + ' · ' + HN_LAY[p.lay]) : '', zu = s._i != null && HV.d && HV.d.seiten[s._i];
  const was = s.fueller ? 'Ergänzt' : s.selbst ? 'Fortsetzung' : '';
  return `<figure class="hn-a-seite ${seite}"><button type="button" class="hn-a-blatt" data-i="${i}"${zu ? '' : ' disabled'} aria-label="Seite ${i + 1}${lay ? ', Muster ' + hvE(lay) : ''}${zu ? '. Im Plan öffnen' : ''}">${hnSvg(p.o, 'Seite ' + (i + 1))}</button>
    <figcaption><b>${i + 1}</b> ${hvE(lay)}${was ? ` <span class="hn-a-was">${was}</span>` : ''}${p.warn.length ? ` <span class="hn-a-hin">${p.warn.length === 1 ? '1 Hinweis' : p.warn.length + ' Hinweise'}</span>` : ''}</figcaption></figure>`; }
function hnAZeichnen(){ const O = document.getElementById('hnAns'); if(!O) return; const P = hnPaar(HNA.i), n = HNA.P.length, breit = P.length === 2, buch = O.querySelector('#hnABuch');
  buch.className = 'hn-a-buch' + (breit ? '' : ' einzel'); buch.innerHTML = breit ? hnSeiteHtml(P[0], 'li') + hnSeiteHtml(P[1], 're') : hnSeiteHtml(P[0], 're');
  const da = P.filter(x => x != null); O.querySelector('#hnAWo').textContent = da.length > 1 ? `Seiten ${da[0] + 1} und ${da[1] + 1} von ${n}` : `Seite ${da[0] + 1} von ${n}`;
  O.querySelector('#hnAVor').disabled = Math.min(...da) <= 0; O.querySelector('#hnAWeiter').disabled = Math.max(...da) >= n - 1;
  O.querySelectorAll('[data-hna]').forEach(b => { const on = da.includes(+b.dataset.hna); b.classList.toggle('on', on); if(on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  buch.querySelectorAll('.hn-a-blatt[data-i]').forEach(b => b.onclick = () => { const s = HNA.S[+b.dataset.i]; if(!s || s._i == null) return; hnAZu(); if(typeof hvGeh === 'function') hvGeh(s._i); }); }
function hnABlaettern(r){ const P = hnPaar(HNA.i).filter(x => x != null), n = HNA.P.length, z = r > 0 ? Math.max(...P) + 1 : Math.min(...P) - 1; if(z < 0 || z > n - 1) return; HNA.i = z; hnAZeichnen(); }
function hnAZu(){ const O = document.getElementById('hnAns'); if(O) O.remove(); if(HNA.taste) document.removeEventListener('keydown', HNA.taste, true); HNA.taste = null; document.documentElement.classList.remove('hn-a-offen');
  const z = HNA.zurueck; HNA.zurueck = null; if(z && z.isConnected) try{ z.focus(); }catch(e){} }
async function hnAnsicht(){ if(!HV.d) return; const von = document.activeElement; try{ await hvBilder(); }catch(e){}
  const alt = { W:HS.W, H:HS.H }; try{ HS.W = HN.W; HS.H = HN.H; HNA.P = hnSetzen(); } finally{ HS.W = alt.W; HS.H = alt.H; }
  HNA.S = HN.C.S; HNA.i = 0; const H = hnHinweisListe('neu'), n = HNA.P.length, L = H.L;
  hnAZu(); HNA.zurueck = von;
  const O = document.createElement('div'); O.id = 'hnAns'; O.className = 'hn-ans'; O.setAttribute('role', 'dialog'); O.setAttribute('aria-modal', 'true'); O.setAttribute('aria-labelledby', 'hnAT');
  O.innerHTML = `<div class="hn-a-kopf"><div><h2 id="hnAT">Neues Design</h2><p>DIN A5 · ${n} Seiten · so liegt das Heft aufgeschlagen. Ein Tipp auf eine Seite öffnet sie im Plan.</p></div>
      <div class="hn-a-akt"><button type="button" class="btn" id="hnADruck">Druckdatei</button><button type="button" class="hn-a-x" id="hnAZu" aria-label="Schließen">✕</button></div></div>
    <div class="hn-a-buehne"><button type="button" class="hn-a-nav" id="hnAVor" aria-label="Zurückblättern">‹</button><div class="hn-a-buch" id="hnABuch"></div><button type="button" class="hn-a-nav" id="hnAWeiter" aria-label="Weiterblättern">›</button></div>
    <div class="hn-a-wo" id="hnAWo" aria-live="polite"></div>
    <div class="hn-a-leiste" role="group" aria-label="Seiten">${HNA.P.map((p, i) => `<button type="button" class="hn-a-ch${p.warn.length ? ' hin' : ''}${HNA.S[i] && HNA.S[i].selbst ? ' neu' : ''}" data-hna="${i}" aria-label="Zu Seite ${i + 1}">${i + 1}</button>`).join('')}</div>
    ${(H.info || []).length || L.length ? `<details class="hn-a-hinw"${L.length ? ' open' : ''}><summary>${L.length ? (L.length === 1 ? 'Ein Punkt ist offen' : L.length + ' Punkte sind offen') : 'Was das neue Design geändert hat'}</summary>${hnHinweisHtml(H)}</details>` : ''}`;
  document.body.appendChild(O); document.documentElement.classList.add('hn-a-offen');
  O.querySelector('#hnAZu').onclick = hnAZu; O.querySelector('#hnAVor').onclick = () => hnABlaettern(-1); O.querySelector('#hnAWeiter').onclick = () => hnABlaettern(1);
  O.querySelector('#hnADruck').onclick = () => { hnAZu(); if(!document.querySelector('#modal input[name=hnDes]')) hvDruckDialog(); const r = document.querySelector('#modal input[name=hnDes][value=neu]'); if(r){ r.checked = true; r.dispatchEvent(new Event('change')); } };
  O.querySelectorAll('[data-hna]').forEach(b => b.onclick = () => { HNA.i = +b.dataset.hna; hnAZeichnen(); });
  let px = null; const buch = O.querySelector('#hnABuch'); buch.addEventListener('pointerdown', e => { px = e.clientX; }); buch.addEventListener('pointerup', e => { if(px != null && Math.abs(e.clientX - px) > 50) hnABlaettern(e.clientX < px ? 1 : -1); px = null; });
  HNA.taste = e => { if(!document.getElementById('hnAns')) return; if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); hnAZu(); } else if(e.key === 'ArrowRight'){ e.preventDefault(); hnABlaettern(1); } else if(e.key === 'ArrowLeft'){ e.preventDefault(); hnABlaettern(-1); }
    else if(e.key === 'Tab'){ const f = [...O.querySelectorAll('button:not([disabled]), summary')].filter(x => x.offsetParent !== null); if(!f.length) return; const a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } } };
  document.addEventListener('keydown', HNA.taste, true);
  hnAZeichnen(); O.querySelector('#hnAZu').focus(); }
// Knopf „Neues Design ansehen“ im Kopf des Hefts, auch in der Leseansicht
if(typeof hvMalen === 'function'){ const _m = hvMalen; hvMalen = function(B){ const r = _m.apply(this, arguments);
  try{ if(HV.d && HV.d.seiten.length && !B.querySelector('#hnSichtB')){ const d = B.querySelector('#hvDruck'), akt = B.querySelector('.hv-kopf .sh-akt'), h = '<button type="button" class="btn ghost" id="hnSichtB">Neues Design ansehen</button>';
      if(d) d.insertAdjacentHTML('afterend', h); else if(akt) akt.insertAdjacentHTML('beforeend', h);
      const k = B.querySelector('#hnSichtB'); if(k) k.onclick = () => (typeof hvVerlassen === 'function' ? hvVerlassen() : Promise.resolve(true)).then(ok => { if(ok) hnAnsicht(); }); } }catch(e){}
  return r; }; }

(function(){var s=document.createElement('style');s.textContent=".hn-wahl{display:grid;gap:8px;margin:12px 0 6px;}\n.hn-wahl label{display:flex;gap:12px;align-items:flex-start;min-height:48px;padding:11px 12px;border:1.5px solid var(--line,#d9dee8);border-radius:12px;cursor:pointer;background:var(--card,#fff);}\n.hn-wahl label:has(input:checked){border-color:var(--brand,#263d8f);background:color-mix(in srgb,var(--brand,#263d8f) 7%,var(--card,#fff));}\n.hn-wahl label:has(input:focus-visible){outline:2px solid var(--brand,#263d8f);outline-offset:2px;}\n.hn-wahl input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:var(--brand,#263d8f);}\n.hn-wahl b{display:block;font-size:14.5px;color:var(--ink);}\n.hn-wahl small{display:block;font-size:12.5px;color:var(--ink2);line-height:1.4;}\n.hn-wahl span{display:block;min-width:0;}\n.hn-sehen{margin:2px 0 6px;}\n.hn-info{color:var(--ink2);}\n/* Neues Design ansehen (0.99.196): eigenes Blatt über der App, über den Dialogen (.overlay hat 60) */\nhtml.hn-a-offen{overflow:hidden;}\n.hn-ans,.hn-ans *{box-sizing:border-box;}\n.hn-ans{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;gap:10px;overflow:auto;overscroll-behavior:contain;\n  padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));\n  background:var(--hn-a-grund,#0b1020);color:var(--hn-a-text,#eef1f7);}\n.hn-a-kopf{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;max-width:1180px;width:100%;margin:0 auto;}\n.hn-a-kopf h2{margin:0;font-size:22px;letter-spacing:-.02em;}\n.hn-a-kopf p{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:var(--hn-a-leise,#b9c2d6);max-width:60ch;}\n.hn-a-akt{display:flex;gap:8px;align-items:center;flex:none;}\n.hn-a-x{width:44px;height:44px;border:0;border-radius:12px;background:rgba(148,163,196,.16);color:inherit;font-size:18px;cursor:pointer;}\n.hn-a-x:focus-visible,.hn-a-nav:focus-visible,.hn-a-ch:focus-visible,.hn-a-blatt:focus-visible{outline:3px solid #5b9bff;outline-offset:2px;}\n.hn-a-buehne{display:flex;align-items:center;gap:8px;max-width:1180px;width:100%;margin:0 auto;}\n.hn-a-nav{flex:none;width:44px;height:64px;border:0;border-radius:12px;background:rgba(148,163,196,.14);color:inherit;font-size:28px;cursor:pointer;}\n.hn-a-nav:disabled{opacity:.3;cursor:default;}\n.hn-a-buch{flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr;max-width:min(1040px,calc((100dvh - 250px) * 1.41));margin:0 auto;touch-action:pan-y;}\n.hn-a-buch.einzel{grid-template-columns:1fr;max-width:min(520px,calc((100dvh - 230px) * .705));}\n.hn-a-seite{margin:0;min-width:0;display:flex;flex-direction:column;gap:6px;}\n.hn-a-seite.leer{visibility:hidden;}\n.hn-a-blatt{position:relative;display:block;width:100%;padding:0;border:0;background:#fff;aspect-ratio:148/210;cursor:pointer;overflow:hidden;}\n.hn-a-blatt:disabled{cursor:default;}\n.hn-a-blatt svg{display:block;width:100%;height:100%;}\n.hn-a-seite.li .hn-a-blatt::after,.hn-a-seite.re .hn-a-blatt::after{content:\"\";position:absolute;top:0;bottom:0;width:5%;pointer-events:none;}\n.hn-a-seite.li .hn-a-blatt::after{right:0;background:linear-gradient(to right,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hn-a-buch:not(.einzel) .hn-a-seite.re .hn-a-blatt::after{left:0;background:linear-gradient(to left,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hn-a-seite figcaption{font-size:12.5px;line-height:1.35;color:var(--hn-a-leise,#b9c2d6);}\n.hn-a-seite figcaption b{color:inherit;font-variant-numeric:tabular-nums;margin-right:4px;}\n.hn-a-was,.hn-a-hin{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11.5px;background:rgba(148,163,196,.18);}\n.hn-a-hin{background:rgba(229,112,41,.22);color:#ffc9a6;}\n.hn-a-wo{text-align:center;font-size:13px;color:var(--hn-a-leise,#b9c2d6);font-variant-numeric:tabular-nums;}\n.hn-a-leiste{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:1180px;margin:0 auto;}\n.hn-a-ch{min-width:36px;height:36px;padding:0 6px;border:1px solid rgba(148,163,196,.28);border-radius:9px;background:transparent;color:inherit;font-size:12.5px;font-variant-numeric:tabular-nums;cursor:pointer;}\n.hn-a-ch.neu{border-style:dashed;}\n.hn-a-ch.hin{border-color:#e57029;}\n.hn-a-ch.on{background:#263d8f;border-color:#263d8f;color:#fff;}\n.hn-a-hinw{max-width:760px;width:100%;margin:0 auto;padding:10px 14px;border-radius:12px;background:rgba(148,163,196,.1);font-size:13.5px;}\n.hn-a-hinw summary{cursor:pointer;font-weight:600;min-height:28px;}\n.hn-a-hinw .note,.hn-a-hinw li{color:var(--hn-a-text,#eef1f7);}\n@media (hover:hover) and (pointer:fine){.hn-a-ch:hover{border-color:#5b9bff;}.hn-a-nav:not(:disabled):hover{background:rgba(148,163,196,.24);}}\n@media (max-width:560px){.hn-a-kopf{flex-wrap:wrap;}.hn-a-nav{width:36px;height:52px;font-size:22px;}.hn-a-kopf h2{font-size:19px;}}\n";document.head.appendChild(s);})();
(function(){var s=document.createElement('style');s.textContent=".bd-buehne{position:relative}.bd-bearbeiten{position:absolute;right:14px;bottom:14px;min-height:44px;padding:10px 16px;border:1px solid #d8deeb;border-radius:12px;background:#fff;color:#1d2760;font:600 15px Barlow,system-ui,sans-serif;box-shadow:0 3px 14px #101e3630;cursor:pointer}.bd-bearbeiten:focus-visible,.bd-partner-dialog button:focus-visible{outline:3px solid #e8741f;outline-offset:3px}.bd-kundenfreigabe{display:flex;gap:10px;align-items:center;min-height:44px;margin-top:16px;font-size:15px;line-height:1.4}.bd-kundenfreigabe input{width:22px;height:22px;accent-color:#1d2760}.bd-projekt-hinweis{font-size:13px;line-height:1.45;color:#596173;margin:12px 0}.bd-partner-dialog{position:fixed;inset:0;z-index:2147483300;background:#101b35b3;display:grid;place-items:center;padding:16px}.bd-partner-dialog>section{display:flex;flex-direction:column;width:min(1500px,100%);height:calc(100vh - 32px);height:calc(100dvh - 32px);max-height:1100px;overflow:hidden;background:#f5f6f9;border:1px solid #dbe1ee;border-radius:20px;box-shadow:0 24px 90px #050c2660}.bd-partner-dialog header{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 20px;background:#fff;border-bottom:1px solid #e0e4ed}.bd-partner-dialog small{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#62708c}.bd-partner-dialog h2{font:700 22px Barlow,system-ui,sans-serif;margin:3px 0;color:#1d2760}.bd-partner-dialog header button{width:44px;height:44px;border:0;border-radius:12px;background:#edf0f7;color:#1d2760;font-size:28px;cursor:pointer}.bd-partner-dialog [data-bd-status]{margin:0;padding:10px 20px;font:500 14px/1.4 Barlow,system-ui,sans-serif;color:#6b3b20;background:#fff4e6}.bd-partner-dialog [data-bd-status]:empty{display:none}.bd-partner-dialog iframe{flex:1;min-height:0;width:100%;border:0;background:#f5f6f9}.bd-partner-dialog [hidden],.bd-kundenfreigabe[hidden],.bd-bearbeiten[hidden]{display:none!important}@media(max-width:600px){.bd-partner-dialog{padding:0}.bd-partner-dialog>section{height:100vh;height:100dvh;max-height:none;border:0;border-radius:0}.bd-partner-dialog header{padding:10px 14px}.bd-bearbeiten{bottom:10px;right:10px}}\n.bd-creator-vorschau{position:relative;aspect-ratio:16/10;min-height:220px;overflow:hidden;border:1px solid #dbe1ee;border-radius:14px;background:#e9eef4}.bd-creator-vorschau canvas{display:block;position:absolute;inset:0;width:100%;height:100%}.bd-creator-projekt [hidden]{display:none!important}\n\n.bd-creator-hat-projekt .pz-tc-links>:not(.bd-creator-projekt),.bd-creator-hat-projekt .pz-tc-rechts>section:not(:first-child),.bd-creator-hat-projekt .pz-bc-felder,.bd-creator-hat-projekt .pz-bc-schalter{display:none}.bd-creator-hat-projekt .bd-creator-projekt{margin-top:0}\n.bd-motive{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.bd-motive[hidden]{display:none}.bd-motive button{min-height:44px;padding:10px 14px;border:1px solid #9caac0;border-radius:8px;background:#fff;color:#1d2760;font:600 15px/1.2 Barlow,system-ui,sans-serif;cursor:pointer}.bd-motive button[aria-pressed=\"true\"]{border-color:#1d2760;box-shadow:inset 0 -3px #e8741f}.bd-motive button:focus-visible{outline:3px solid #e8741f;outline-offset:3px}.bd-motive button:disabled{opacity:.65;cursor:wait}\n\n.bd-bb-farben button::before{content:\"\";display:inline-block;width:.75em;height:.75em;margin-inline-end:.5em;border-radius:50%;background:#e8741f;box-shadow:inset 0 0 0 1px #0002}\n.bd-bb-farben [data-bb-farbe=\"rosa\"]::before{background:#ca0f86}\n.bd-bb-farben [aria-disabled=\"true\"]{cursor:wait}\n";document.head.appendChild(s);})();
/* Personal presentation links, functional snapshots and voluntary later-use statistics.
   No third-party analytics, coordinates, device IDs, automatic mail or guessed probability. */
(function(root){
  'use strict';
  const FIELDS=['firma','anrede','ansprech','email','adresse','strasse','plz','ort','ustid','web','telefon'];
  const SCENES=['start','worum','verb','antrieb','buehne','groesse','platz','extras','bon','ja'];
  const ACTIONS=['sicht','weiter','zurueck','auswahl','preis','3d','angebot','vertrag','info','scroll'];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const str=(v,n=200)=>String(v==null?'':v).replace(/[\u0000-\u001f]/g,' ').slice(0,n);
  const tokenOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{20,128}$/.test(s);
