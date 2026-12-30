}
{ const _arD=svAdminRender; svAdminRender=async function(){ const r=await _arD.apply(this,arguments); try{ await ogDriveKarte(document.getElementById('panel-admin')); }catch(e){ console.warn('Drive-Karte',e); } return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm33css'; s.textContent="/* 0.31 · Aufgaben & Checklisten: groß, klar, zum Abhaken wie eine Einkaufsliste */\n#panel-orga{max-width:760px;}\n.og-kopf{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 14px;}\n.og-kopf h2{margin:0;font-family:var(--disp);font-size:30px;letter-spacing:.01em;}\n.og-kopf p{margin:4px 0 0;color:var(--ink2);font-size:15.5px;max-width:48ch;}\n.og-neu{min-height:48px;font-size:16px;}\n.og-meine{display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;margin:0 0 14px;border-radius:var(--r-lg);border:1px solid rgba(34,197,94,.35);background:rgba(34,197,94,.1);color:var(--ink);font-size:17px;text-align:left;cursor:pointer;}\n.og-meine span{font-size:24px;} .og-meine b{flex:1;} .og-meine i svg{width:18px;height:18px;}\n.og-karten{display:flex;flex-direction:column;gap:10px;}\n.og-karte{display:flex;align-items:center;gap:14px;width:100%;padding:16px;border-radius:var(--r-lg);border:1px solid var(--line);background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;transition:transform .15s var(--ease),border-color .15s;}\n.og-karte:hover{border-color:rgba(91,155,255,.4);} .og-karte:active{transform:scale(.985);}\n.og-karte.fertig{opacity:.75;}\n.og-em{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:26px;background:var(--surface2);}\n.og-em.gross{width:60px;height:60px;font-size:34px;border-radius:18px;}\n.og-kt{overflow-wrap:anywhere;hyphens:auto;flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;}\n.og-kt b{font-size:17.5px;line-height:1.25;}\n.og-kt small{font-size:14.5px;color:var(--ink2);}\n.og-kt .og-v{color:var(--ink3);font-size:13.5px;}\n.og-mein{display:inline-block;align-self:flex-start;margin-top:4px;padding:3px 10px;border-radius:999px;background:rgba(34,197,94,.16);color:#4ade80;font-style:normal;font-weight:700;font-size:13px;}\n.og-ring{flex:none;} .og-ring .bg{fill:none;stroke:var(--surface3);stroke-width:6;} .og-ring .fg{fill:none;stroke:var(--brand2);stroke-width:6;stroke-linecap:round;transition:stroke-dashoffset .7s var(--ease),stroke .3s;}\n.og-ring .fg.voll{stroke:var(--green);} .og-ring text{fill:var(--ink);font-size:12.5px;font-weight:800;font-family:var(--font);}\n.og-ring.gross .og-ring,.og-ring.gross .bg,.og-ring.gross .fg{stroke-width:8;} .og-ring.gross text{font-size:17px;}\n.og-leer{text-align:center;padding:28px 18px;} .og-leer b{font-size:18px;} .og-leer p{color:var(--ink2);font-size:15px;max-width:44ch;margin:8px auto 0;}\n.og-leer-em{font-size:40px;margin-bottom:6px;}\n.og-vorbei{margin-top:18px;} .og-vorbei summary{cursor:pointer;color:var(--ink2);font-size:15px;padding:10px 0;}\n.og-fuss{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;}\n\n/* Eine Checkliste */\n.og-zurueck{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--brand2);font-size:16px;font-weight:700;padding:8px 0;cursor:pointer;margin-bottom:6px;}\n.og-zurueck svg{transform:rotate(180deg);width:18px;height:18px;}\n.og-hero{padding:18px;}\n.og-ht{display:flex;align-items:center;gap:14px;} .og-ht>div{flex:1;min-width:0;overflow-wrap:anywhere;hyphens:auto;}\n.og-ht small{color:var(--ink3);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;}\n.og-ht h2{margin:2px 0 4px;font-size:22px;line-height:1.2;}\n.og-ht p{margin:0;color:var(--ink2);font-size:15px;}\n.og-hstat{margin-top:12px;font-size:16px;color:var(--ink2);}\n.og-verant{display:flex;align-items:center;gap:8px;width:100%;margin-top:12px;padding:12px 14px;border-radius:var(--r-md);border:1px solid var(--line);background:var(--surface2);color:var(--ink2);font-size:15.5px;text-align:left;cursor:pointer;}\n.og-verant b{color:var(--ink);} .og-verant svg{width:18px;height:18px;}\n.og-add{display:flex;gap:8px;margin:16px 0 6px;}\n.og-add input{flex:1;min-width:0;min-height:54px;padding:0 16px;font-size:17px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-add input:focus{border-color:var(--brand2);outline:none;box-shadow:0 0 0 4px var(--brandSoft);}\n.og-add .btn{min-width:54px;min-height:54px;justify-content:center;border-radius:14px;} .og-add .btn svg{width:22px;height:22px;}\n.og-merk{display:flex;align-items:center;gap:10px;font-size:14.5px;color:var(--ink2);margin:6px 2px 14px;cursor:pointer;}\n.og-merk input{width:22px;height:22px;accent-color:var(--brand);}\n.og-filter{display:flex;gap:6px;margin:0 0 10px;padding:4px;border-radius:14px;background:var(--surface);border:1px solid var(--line2);}\n.og-filter button{flex:1;min-height:44px;border:0;border-radius:11px;background:none;color:var(--ink2);font-size:15.5px;font-weight:700;cursor:pointer;}\n.og-filter button.on{background:var(--brand);color:#fff;}\n.og-grp{margin:14px 0 4px;}\n.og-grp h3,.og-grp>summary{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink3);margin:0 0 8px 4px;font-weight:800;}\n.og-grp h3 small,.og-grp>summary small{margin-left:6px;color:var(--ink3);font-weight:700;}\n.og-erl>summary{cursor:pointer;list-style:none;padding:8px 4px;} .og-erl>summary::-webkit-details-marker{display:none;} .og-erl>summary::before{content:'▸ ';}\n.og-erl[open]>summary::before{content:'▾ ';}\n.og-p{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 10px;margin-bottom:8px;border-radius:16px;background:var(--surface);border:1px solid var(--line2);transition:opacity .35s,transform .45s var(--ease),background .3s;}\n.og-p.meins{border-color:rgba(34,197,94,.35);background:linear-gradient(90deg,rgba(34,197,94,.08),var(--surface) 60%);}\n.og-p.neu{animation:ogNeu .6s var(--ease);}\n.og-haken{flex:none;width:44px;height:44px;border-radius:50%;border:2.5px solid rgba(162,172,191,.55);background:transparent;display:grid;place-items:center;cursor:pointer;padding:0;transition:border-color .2s,background .25s,transform .15s;}\n.og-haken:active{transform:scale(.9);}\n.og-haken svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .35s var(--ease) .05s;}\n.og-p.done .og-haken,.og-p.hakt .og-haken{background:var(--green);border-color:var(--green);}\n.og-p.done .og-haken svg,.og-p.hakt .og-haken svg{stroke-dashoffset:0;}\n.og-p.hakt{animation:ogHakt .5s var(--ease) forwards;}\n.og-p.hakt .og-haken{animation:ogPop .35s var(--ease);}\n.og-p.loest{opacity:.5;}\n.og-p.done{opacity:.62;background:var(--bg2);}\n.og-p.done .og-pt b{text-decoration:line-through;text-decoration-color:rgba(162,172,191,.6);color:var(--ink2);}\n.og-pt{flex:1;min-width:0;text-align:left;background:none;border:0;color:var(--ink);padding:4px 0;cursor:pointer;display:flex;flex-direction:column;gap:5px;}\n.og-p .og-pt>*{min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal;hyphens:auto;}\n.og-pt b{font-size:17px;line-height:1.3;font-weight:650;}\n.og-pm{display:flex;flex-wrap:wrap;gap:6px 12px;}\n.og-pm i{font-style:normal;font-size:14px;color:var(--ink2);display:inline-flex;align-items:center;gap:4px;}\n.og-pm i svg{width:14px;height:14px;}\n.og-uhr.ueber{color:#fbbf24;font-weight:700;}\n.og-wer.ich{color:#4ade80;font-weight:700;} .og-wer.leer{color:var(--brand2);}\n.og-ev{color:#4ade80!important;} .og-notiz{color:var(--ink3)!important;}\n.og-alle{text-align:center;padding:22px;} .og-alle b{font-size:19px;} .og-alle p{color:var(--ink2);margin:6px 0 0;}\n.og-helfer h3,.og-chat h3,.og-dateien h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:17px;}\n.og-helfer h3 svg,.og-chat h3 svg,.og-dateien h3 svg{width:18px;height:18px;}\n.og-helfer p{margin:0 0 10px;color:var(--ink2);font-size:14.5px;}\n.og-hl{display:flex;flex-wrap:wrap;gap:8px;}\n.og-hchip{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font-size:15px;cursor:pointer;}\n.og-hchip svg{width:15px;height:15px;}\n.og-chat h3 small{color:var(--ink3);font-weight:600;font-size:13px;}\n.og-msgs{max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px 8px;}\n.og-m{align-self:flex-start;max-width:85%;padding:10px 13px;border-radius:16px 16px 16px 4px;background:var(--surface2);}\n.og-m.ich{align-self:flex-end;border-radius:16px 16px 4px 16px;background:rgba(47,107,255,.22);}\n.og-m b{font-size:13px;color:var(--brand2);} .og-m.ich b{color:#9cc3ff;}\n.og-m p{margin:2px 0 0;font-size:16px;line-height:1.4;white-space:pre-wrap;word-break:break-word;}\n.og-m small{display:block;margin-top:4px;font-size:12px;color:var(--ink3);}\n.og-datei{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:var(--brand2);font-size:15px;}\n.og-datei svg{width:16px;height:16px;}\n.og-send{display:flex;gap:8px;align-items:center;margin-top:8px;}\n.og-send input{flex:1;min-width:0;min-height:50px;padding:0 14px;font-size:16.5px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-send .btn{min-width:50px;min-height:50px;justify-content:center;border-radius:14px;}\n.og-att{flex:none;width:50px;height:50px;border-radius:14px;display:grid;place-items:center;border:1px solid var(--line);background:var(--surface2);cursor:pointer;color:var(--ink2);}\n.og-att svg{width:22px;height:22px;}\n.og-dhin{margin:8px 0 0;font-size:13.5px;}\n.og-dz{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line2);color:var(--ink);text-decoration:none;font-size:15px;}\n.og-dz b{flex:1;font-weight:600;} .og-dz small{color:var(--ink3);}\n\n/* Formulare und Auswahl */\n.og-form h2{margin:0 0 10px;font-size:21px;line-height:1.25;}\n.og-fl{display:flex;flex-direction:column;gap:6px;margin:12px 0;font-size:14.5px;color:var(--ink2);font-weight:700;}\n.og-fl input,.og-werbtn{min-height:50px;padding:0 14px;font-size:16.5px;border-radius:13px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font-weight:500;}\n.og-werbtn{text-align:left;display:flex;align-items:center;gap:8px;cursor:pointer;} .og-werbtn svg{width:16px;height:16px;}\n.og-zwei{display:grid;grid-template-columns:1fr 1fr;gap:10px;}\n.og-seg{display:flex;gap:6px;} .og-seg button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink2);font-size:15px;font-weight:700;cursor:pointer;}\n.og-seg button.on{background:var(--brand);border-color:var(--brand);color:#fff;}\n.og-weg{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid var(--line2);font-size:14px;color:var(--ink2);}\n.og-weg label{display:flex;align-items:center;gap:6px;} .og-weg .warn{color:var(--red);border-color:rgba(240,82,82,.4);}\n.og-wahl{position:fixed;inset:0;z-index:2000;background:rgba(2,4,8,.6);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s;}\n.og-wahl.auf{opacity:1;}\n.og-wahl-in{width:min(520px,100%);max-height:80vh;overflow:auto;background:var(--surface2);border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(30px);transition:transform .25s var(--ease);}\n.og-wahl.auf .og-wahl-in{transform:none;}\n@media (min-width:700px){ .og-wahl{align-items:center;} .og-wahl-in{border-radius:22px;} }\n.og-wahl h3{margin:0 0 10px;font-size:19px;}\n.og-wahl input{width:100%;min-height:52px;padding:0 14px;font-size:17px;border-radius:13px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);box-sizing:border-box;}\n.og-wl{display:flex;flex-direction:column;gap:6px;margin:10px 0;}\n.og-wl button{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 14px;border-radius:13px;border:1px solid var(--line2);background:var(--surface);color:var(--ink);font-size:16.5px;text-align:left;cursor:pointer;}\n.og-wl button.on{border-color:var(--brand2);background:var(--brandSoft);} .og-wl button.frei{color:var(--brand2);font-weight:700;} .og-wl button small{color:var(--ink3);font-weight:500;}\n.og-wl svg{width:17px;height:17px;}\n.og-wtext,.og-code{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:15px;line-height:1.45;resize:vertical;}\n.og-code{font-family:ui-monospace,Menlo,monospace;font-size:12px;}\n.og-wa{background:#25d366!important;border-color:#25d366!important;color:#06240f!important;text-decoration:none;}\n.og-arten{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:12px 0;}\n.og-arten button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink2);font-size:14px;font-weight:700;cursor:pointer;}\n.og-arten button span{font-size:26px;} .og-arten button.on{border-color:var(--brand2);background:var(--brandSoft);color:var(--ink);}\n.og-vl{display:flex;flex-direction:column;gap:8px;}\n.og-vl button{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:16px;text-align:left;cursor:pointer;}\n.og-vl button span{font-size:24px;} .og-vl button b{flex:1;} .og-vl button small{color:var(--ink3);}\n.og-vh{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink3);margin:16px 0 6px;}\n.og-vp{display:flex;align-items:center;gap:6px;margin-bottom:6px;}\n.og-vp input{flex:1;min-width:0;min-height:44px;padding:0 10px;font-size:15px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-vp small{flex:none;width:92px;color:var(--ink3);font-size:12px;}\n.og-vp button{flex:none;width:36px;height:36px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink2);cursor:pointer;}\n.og-steps{padding-left:20px;font-size:15px;line-height:1.55;color:var(--ink2);} .og-steps li{margin-bottom:8px;} .og-steps b{color:var(--ink);}\n.og-form>input#ogDu{width:100%;box-sizing:border-box;min-height:50px;padding:0 12px;font-size:15px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n\n/* Start und Termine */\n.og-home .og-hz{display:flex;align-items:center;gap:12px;width:100%;padding:10px 0;border:0;border-top:1px solid var(--line2);background:none;color:var(--ink);text-align:left;cursor:pointer;}\n.og-home .og-hz>span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;} .og-home .og-hz b{font-size:15.5px;} .og-home .og-hz small{color:var(--ink2);font-size:13.5px;}\n.og-home .og-em{width:40px;height:40px;font-size:22px;border-radius:12px;}\n.og-kalbtn{background:var(--green)!important;border-color:var(--green)!important;color:#052e14!important;}\n\n/* Bewegung */\n@keyframes ogHakt{0%{transform:none;}40%{transform:scale(1.02);}100%{transform:translateX(12px);opacity:.3;}}\n@keyframes ogPop{0%{transform:scale(.8);}60%{transform:scale(1.18);}100%{transform:scale(1);}}\n@keyframes ogNeu{0%{transform:translateY(-10px);opacity:0;background:var(--brandSoft);}100%{transform:none;opacity:1;}}\n.og-konfetti{position:fixed;z-index:3000;pointer-events:none;width:0;height:0;}\n.og-konfetti i{position:absolute;width:9px;height:14px;border-radius:2px;animation:ogKonf 1.2s cubic-bezier(.15,.7,.3,1) forwards;}\n@keyframes ogKonf{0%{transform:translate(0,0) rotate(0);opacity:1;}100%{transform:translate(var(--x),calc(var(--y) + 160px)) rotate(540deg);opacity:0;}}\n@media (prefers-reduced-motion:reduce){ .og-p,.og-haken,.og-haken svg,.og-ring .fg{transition:none!important;} .og-p.hakt,.og-p.neu,.og-p.hakt .og-haken{animation:none!important;} }\n@media (max-width:520px){ .og-kopf h2{font-size:26px;} .og-karte{padding:14px 12px;gap:12px;} .og-em{width:44px;height:44px;font-size:24px;} .og-ring:not(.gross){width:46px;height:46px;} }\n/* Formulare, Schichtplan, Kasse, Nummern */\n.og-p{flex-wrap:wrap;}\n.og-fo{margin-left:56px;padding:6px 12px;border-radius:999px;border:1px solid rgba(91,155,255,.35);background:var(--brandSoft);color:var(--ink);font-size:14px;font-weight:700;cursor:pointer;}\n.og-p.done .og-fo{display:none;}\n.og-sotd{border-color:rgba(251,191,36,.35);}\n.og-schicht h3,.og-kasse h3,.og-num h3,.og-forms h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:17px;}\n.og-schicht h3 small{color:var(--ink3);font-weight:600;font-size:13px;margin-left:auto;}\n.og-schicht.blink{animation:ogBlink 1.2s var(--ease);}\n@keyframes ogBlink{0%,100%{box-shadow:none;}30%{box-shadow:0 0 0 4px var(--brandSoft);}}\n.og-regel{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.25);color:var(--ink2);font-size:14px;line-height:1.45;}\n.og-sr{padding:12px 0;border-top:1px solid var(--line2);}\n.og-sk{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;} .og-sk b{font-size:16.5px;} .og-sk small{color:var(--ink2);font-size:14px;}\n.og-sx{margin-left:auto;width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink2);cursor:pointer;}\n.og-sh{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center;}\n.og-shn{display:inline-flex;align-items:center;gap:6px;padding:7px 6px 7px 12px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);font-size:15px;}\n.og-shn.ich{border-color:rgba(34,197,94,.5);color:#4ade80;font-weight:700;}\n.og-shn button{border:0;background:none;color:var(--ink3);font-size:16px;cursor:pointer;padding:0 6px;} .og-shn button.warn{color:var(--red);font-size:13px;font-weight:700;}\n.og-shfrei{min-height:40px;padding:0 16px;border-radius:999px;border:1.5px dashed rgba(91,155,255,.55);background:none;color:var(--brand2);font-size:15px;font-weight:700;cursor:pointer;}\n.og-shr{color:var(--ink3);font-size:13px;}\n.og-sr.voll .og-sk b::after{content:' ✓';color:var(--green);}\n.og-papier{display:inline-block;margin-top:12px;color:var(--ink2);font-size:14px;}\n.og-schicht>.btn{margin-top:10px;}\n.og-ksum{margin:0 0 10px;font-size:15px;color:var(--ink2);} .og-ksum b{color:var(--ink);font-size:18px;}\n.og-kf h3{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:var(--brand2);margin:16px 0 6px;}\n.og-kr,.og-kh{display:grid;grid-template-columns:1fr 84px 96px 88px;gap:6px;align-items:center;margin-bottom:6px;}\n.og-kh small{color:var(--ink3);font-size:11.5px;text-align:center;}\n.og-kr span{font-size:14.5px;} .og-kr input{min-width:0;min-height:44px;padding:0 8px;font-size:16px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);text-align:right;}\n.og-kr b{text-align:right;font-size:14.5px;font-variant-numeric:tabular-nums;}\n.og-kr input[data-f=\"beleg\"]{text-align:left;}\n.og-kend{margin:14px 0 4px;padding:12px 14px;border-radius:14px;background:var(--surface2);border:1px solid var(--line);}\n.og-kend div{display:flex;justify-content:space-between;padding:4px 0;font-size:15px;font-variant-numeric:tabular-nums;} .og-kend .sum{border-top:2px solid #E8741F;margin-top:6px;padding-top:8px;font-size:17px;}\n@media (max-width:520px){ .og-kr,.og-kh{grid-template-columns:1fr 70px 80px;} .og-kr b,.og-kr i,.og-kh small:last-child{display:none;} }\n.og-nl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;}\n.og-nl a,.og-nl div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:var(--surface2);border:1px solid var(--line2);color:var(--ink);text-decoration:none;}\n.og-nl span{font-size:13px;color:var(--ink2);} .og-nl b{font-size:18px;font-variant-numeric:tabular-nums;} .og-nl i{font-size:13px;color:var(--ink3);font-style:normal;}\n.og-fz{display:grid;grid-template-columns:52px 1fr;gap:0 10px;padding:10px 0;border-top:1px solid var(--line2);color:var(--ink);text-decoration:none;}\n.og-fz b{grid-row:span 2;align-self:center;font-family:var(--disp);font-size:18px;color:#E8741F;} .og-fz span{font-weight:700;font-size:15px;} .og-fz small{color:var(--ink3);font-size:13px;}\n.og-rolle{display:grid;grid-template-columns:1fr;gap:6px;padding:10px 0;border-top:1px solid var(--line2);}\n.og-rolle b{font-size:14.5px;} .og-rolle input{min-height:44px;padding:0 10px;font-size:15.5px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);}\n@media (min-width:640px){ .og-rolle{grid-template-columns:200px 1fr 170px;align-items:center;} }\n@media (max-width:520px){\n  #panel-orga .og-karte{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;}\n  #panel-orga .og-karte .og-em{display:none;}\n  #panel-orga .og-karte .og-kt{display:contents;}\n  #panel-orga .og-karte .og-kt b{grid-column:1/-1;}\n  #panel-orga .og-karte .og-kt :is(small,em){grid-column:1;justify-self:start;}\n  #panel-orga .og-karte .og-ring{grid-column:2;grid-row:2/4;}\n  /* Der Vereinsanlass nutzt die volle Breite, der Ring steht neben Datum und Ort. */\n  #panel-orga .og-ht{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;}\n  #panel-orga .og-ht>div{display:contents;}\n  #panel-orga .og-ht :is(small,h2){grid-column:1/-1;}\n  .og-ht .og-em.gross{display:none;} .og-ht h2{font-size:clamp(18px,5.5vw,20px);} .og-ring.gross{width:64px;height:64px;}\n  .og-kr{grid-template-columns:1fr 1fr;} .og-kr span{grid-column:1/-1;font-weight:600;margin-top:4px;} .og-kh{display:none;}\n  .og-kr input[data-f=\"beginn\"]::placeholder,.og-kr input[data-f=\"ende\"]::placeholder{color:var(--ink3);}\n}\n.og-p .og-pt{flex:1 1 calc(100% - 60px);} .og-p .og-fo{flex:0 0 auto;}\n/* 0.32 Vereins-Drive gut sichtbar */\n.og-dban{display:flex;align-items:center;gap:14px;padding:16px 18px;margin:0 0 14px;border-radius:var(--r-lg);border:2px solid rgba(59,123,255,.45);background:linear-gradient(135deg,rgba(59,123,255,.14),rgba(59,123,255,.04));}\n.og-dban-em{font-size:32px;line-height:1;flex:none;}\n.og-dban>div{flex:1;min-width:0;}\n.og-dban b{display:block;font-size:17px;}\n.og-dban p{margin:4px 0 0;font-size:14px;color:var(--ink2);}\n.og-dban .btn{flex:none;}\n@media (max-width:620px){ .og-dban{flex-wrap:wrap;} .og-dban .btn{width:100%;justify-content:center;} }\n.og-dhin .btn{margin-left:6px;vertical-align:middle;}\n.og-fdrive{margin-top:14px;padding-top:12px;border-top:1px solid var(--line);}\n.og-fdrive .note{margin:0 0 8px;}\n/* 0.32 Partnersheet im Partner-Bereich */\n.ps-karte{display:flex;gap:18px;align-items:flex-start;}\n.ps-bild{flex:none;width:150px;border-radius:10px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.25);transform:rotate(-1.5deg);transition:transform .2s var(--ease);}\n.ps-bild:hover{transform:rotate(0) scale(1.02);}\n.ps-bild img{display:block;width:100%;height:auto;}\n.ps-txt{flex:1;min-width:0;}\n.ps-txt h3{margin:0 0 6px;}\n.ps-txt p{margin:0 0 10px;font-size:14.5px;color:var(--ink2);}\n.ps-stufen{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:0 0 12px;}\n.ps-stufen span{padding:8px 10px;border-radius:10px;background:var(--surface2);border:1px solid var(--line);font-size:13.5px;color:var(--ink2);}\n.ps-stufen b{display:block;font-size:14px;color:var(--ink);}\n.ps-btns{display:flex;flex-wrap:wrap;gap:8px;}\n.ps-teilen{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;}\n.ps-link{width:100%;font-size:13px;}\n@media (max-width:620px){ .ps-karte{flex-direction:column;align-items:stretch;} .ps-bild{width:120px;margin:0 auto;} .ps-btns .btn{flex:1 1 45%;justify-content:center;} }\n/* 0.33 Nach unten ziehen zum Aktualisieren */\n.ptr{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) - 48px);transform:translate(-50%,0);z-index:120;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:var(--surface,#1b2130);color:var(--ink,#fff);border:1px solid var(--line,rgba(255,255,255,.15));box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:14.5px;font-weight:600;opacity:0;transition:opacity .15s;pointer-events:none;white-space:nowrap;}\n.ptr.an{opacity:1;}\n.ptr .ptr-i{font-style:normal;display:inline-block;transition:transform .2s;}\n.ptr.los .ptr-i{transform:rotate(180deg);}\n.ptr.dreht .ptr-i{animation:ptrDreh .8s linear infinite;}\n.ptr.dreht .ptr-i::before{content:'';}\n@keyframes ptrDreh{to{transform:rotate(360deg);}}\n.appupd{max-width:calc(100vw - 32px);white-space:normal;text-align:center;line-height:1.35;}\n#appUpd[role=\"status\"]{background:#15263c!important;box-shadow:0 2px 9px #0a183226!important;cursor:default;pointer-events:none;}\nbutton#appUpd{min-height:44px;}\n/* 0.34 Banden am Sportplatz */\n.bd-k1{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;}\n.bd-std{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:14px 0 10px;}\n.bd-std>div{padding:10px 12px;border-radius:12px;background:var(--surface2);border:1px solid var(--line);}\n.bd-std b{display:block;font-size:13px;color:var(--ink3);text-transform:uppercase;letter-spacing:.06em;}\n.bd-std span{font-size:14.5px;color:var(--ink);}\n.bd-wer{margin:4px 0 10px;font-size:15px;color:var(--ink2);}\n.bd-zahlen{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0;}\n.bd-zahlen span,.bd-zahlen button{flex:1 1 90px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font-size:13.5px;color:var(--ink2);background:transparent;text-align:left;font:inherit;font-size:13.5px;cursor:pointer;min-height:44px;transition:border-color .15s,background .15s;}\n.bd-zahlen button:hover{border-color:var(--ink2);} .bd-zahlen button.on{border-color:var(--ink);background:var(--card2,rgba(127,127,127,.08));box-shadow:inset 0 0 0 1px var(--ink);}\n.bd-zahlen button:focus-visible{outline:2px solid #60a5fa;outline-offset:2px;}\n.bd-zuord{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px dashed var(--line);font-size:13.5px;color:var(--ink2);}\n.bd-zuord span{flex:1 1 220px;}\n.bd-vor{display:block;margin-top:6px;color:var(--ink2);font-size:12.5px;line-height:1.5;}\n.bd-kand{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:8px 14px;margin:4px 6px 0 0;font:inherit;font-size:13.5px;cursor:pointer;min-height:44px;}\n.bd-zuord .btn{min-height:44px;}\nhtml[data-theme=\"hell\"] .bd-zahlen .z-erneuern b{color:#b45309;} html[data-theme=\"hell\"] .bd-zahlen .z-gut b{color:#15803d;} html[data-theme=\"hell\"] .bd-zahlen .z-unklar b{color:#1d4ed8;}\n.bd-zl{display:grid;gap:8px;margin:12px 0;}\n.bd-zr{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer;}\n.bd-zr input{width:20px;height:20px;margin-top:2px;flex:none;}\n.bd-zr span{display:grid;gap:2px;} .bd-zr small{color:var(--ink2);}\n.bd-zahlen b{display:block;font-size:24px;color:var(--ink);}\n.bd-zahlen .z-erneuern b{color:#f59e0b;} .bd-zahlen .z-gut b{color:#22c55e;} .bd-zahlen .z-unklar b{color:#60a5fa;}\n.bd-f{margin:12px 0;}\n.bd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;}\n.bd-b{display:flex;flex-direction:column;text-align:left;padding:0;border-radius:var(--r-lg);border:1px solid var(--line);background:var(--surface);color:var(--ink);overflow:hidden;cursor:pointer;font:inherit;}\n.bd-b.z-erneuern{border-color:rgba(245,158,11,.55);}\n.bd-bild{display:block;aspect-ratio:5/1.1;background:#10131a;overflow:hidden;}\n.bd-bild img{display:block;width:100%;height:100%;object-fit:cover;}\n.bd-bild i{display:flex;height:100%;align-items:center;justify-content:center;color:var(--ink3);font-style:normal;font-size:13px;}\n.bd-t{display:flex;flex-direction:column;gap:4px;padding:10px 12px 12px;}\n.bd-t b{font-size:15.5px;} .bd-t small{color:var(--ink3);font-size:12.5px;} .bd-t em{color:var(--ink2);font-size:13px;font-style:normal;}\n.bd-chips{display:flex;flex-wrap:wrap;gap:6px;}\n.bd-z,.bd-p{font-style:normal;font-size:12.5px;font-weight:700;padding:3px 9px;border-radius:999px;border:1px solid var(--line);}\n.bd-z.z-gut{color:#22c55e;border-color:rgba(34,197,94,.45);} .bd-z.z-erneuern{color:#f59e0b;border-color:rgba(245,158,11,.5);} .bd-z.z-pruefen{color:var(--ink2);}\n.bd-p.p-ja{color:#22c55e;} .bd-p.p-unklar{color:#60a5fa;} .bd-p.p-nein{color:#f87171;}\n.bd-gross{display:block;width:100%;max-height:220px;object-fit:contain;border-radius:12px;margin:10px 0;background:#10131a;}\n.bd-seg button.on{background:linear-gradient(180deg,#3b78ff,#2459e6);color:#fff;}\n@media (max-width:620px){ .bd-k1{flex-direction:column;} .bd-grid{grid-template-columns:1fr;} }\n@media (max-width:620px){ .bd-std{grid-template-columns:1fr 1fr;gap:6px;} .bd-std>div{padding:8px 10px;} .bd-std b{font-size:11.5px;} .bd-std span{font-size:13px;line-height:1.35;} }\n/* 0.35 Helferpool */\n.hp h2 small{font-size:14px;color:var(--ink3);font-weight:600;margin-left:6px;}\n.hp-such input{width:100%;min-height:50px;padding:0 14px;font-size:16px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.hp-pruef{margin:10px 0;padding:12px 14px;border-radius:12px;font-size:15px;}\n.hp-pruef.ok{background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.45);} .hp-pruef.nein{background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.45);}\n.hp-f{margin:10px 0;}\n.hp-l{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;}\n.hp-r{padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);}\n.hp-kopf{display:flex;align-items:center;gap:8px;flex-wrap:wrap;} .hp-kopf b{font-size:16px;} .hp-kopf span{color:var(--ink3);font-size:13px;}\n.hp-drin{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;color:var(--ink2);} .hp-drin input{width:20px;height:20px;}\n.hp-kontakt{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;font-size:14px;} .hp-kontakt a{color:var(--brand2,#60a5fa);text-decoration:none;}\n.hp-int{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;} .hp-int i{font-style:normal;font-size:12.5px;padding:3px 8px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);}\n.hp-txt{margin-top:8px;font-size:13.5px;line-height:1.45;white-space:pre-wrap;background:var(--surface2);border-radius:10px;padding:8px 10px;} .hp-txt b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:2px;} .hp-int i.hp-nicht{color:var(--ink3);} .hp-bf{margin-top:6px;} .hp-link{font-size:12px;font-weight:700;color:#25d366;white-space:nowrap;}\n.hp-fuss{display:flex;align-items:center;gap:8px;margin-top:8px;} .hp-fuss small{color:var(--ink3);flex:none;font-size:12px;}\n.hp-notiz{flex:1;min-width:0;min-height:36px;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font-size:14px;}\n.hp-weg{margin-top:8px;padding:10px;border-radius:10px;background:rgba(239,68,68,.1);font-size:14px;}\n.hp-adm{margin-top:12px;} .hp-q{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;} .hp-q small{color:var(--ink3);flex:1;min-width:0;word-break:break-all;}\n.hp-fuss{flex-wrap:wrap;} .hp-notiz{flex:1 1 100%;order:3;}\n.hp-ans{margin:6px 0 4px;} .hp-ber{border:1px solid var(--line);border-radius:12px;margin-top:10px;background:var(--surface2);} .hp-ber>summary{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:12px 14px;cursor:pointer;list-style:none;} .hp-ber>summary span{font-size:12.5px;color:var(--ink3);}\n.hp-ber[open]>summary{border-bottom:1px solid var(--line);} .hp-gl{padding:10px 14px 0;} .hp-gl label{display:block;font-size:12px;font-weight:700;color:var(--ink2);} .hp-glr{display:flex;gap:8px;margin-top:4px;} .hp-glr input{flex:1;min-width:0;} .hp-gl small{display:block;color:var(--ink3);font-size:11.5px;margin-top:4px;}\n.hp-bl{padding:4px 14px;} .hp-br{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);} .hp-br>div:first-child{display:flex;flex-direction:column;min-width:0;} .hp-br small{color:var(--ink3);font-size:12px;} .hp-br small.hp-ok{color:#22c55e;font-weight:600;}\n.hp-bk{display:flex;gap:6px;flex:none;} .hp-ber .btnrow{padding:8px 14px 12px;}\n.hp-glr input{min-height:40px;padding:0 12px;font-size:15px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n\n/* Detailansicht: ruhiger Lesebereich links, thematisches Motiv rechts. */\n#panel-orga .og-hero{\n --og-motiv:url('partner/ressort-events.webp');\n background:linear-gradient(90deg,#101818 0%,#101818e8 47%,#10181880),linear-gradient(0deg,#101818 8%,transparent 84%),var(--og-motiv) center right/cover;\n border-radius:20px;color:#f6faf8;\n}\n#panel-orga .og-hero:is([data-art=\"heim1\"],[data-art=\"heim2\"],[data-art=\"turnier\"]){--og-motiv:url('partner/stadion-abend.webp')}\n#panel-orga .og-hero[data-art=\"jhv\"]{--og-motiv:url('partner/ressort-plan.webp')}\n#panel-orga .og-hero[data-art=\"arbeit\"]{--og-motiv:url('partner/ressort-aufgaben.webp')}\n#panel-orga .og-ht small{color:#c6e7c9;font-size:12px;letter-spacing:.07em}\n#panel-orga .og-ht h2{color:#fff;font-size:clamp(20px,4vw,28px);line-height:1.13;text-wrap:pretty}\n#panel-orga .og-ht p,#panel-orga .og-hstat{color:#dce7e4;overflow-wrap:anywhere}\n#panel-orga .og-verant{background:#263331;color:#e3ebe9;overflow-wrap:anywhere}\n#panel-orga .og-verant b{min-width:0;color:#fff}\n#panel-orga #ogAdd .btn{background:#c3e8c5!important;color:#10231b!important;border:0;box-shadow:none!important}\n#panel-orga .og-add input::placeholder{color:#acbdb9;opacity:1}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Sportzentrale Beta 0.32 · Partnersheet 2027/28 in der App
   - Das Partnersheet (Nachbau 1:1, echter Text, Preise wie besprochen) liegt als PDF unter formulare/
   - Im Partner-Bereich in der Ablage (seit 0.72 nur noch dort): ansehen, per WhatsApp oder Mail weitergeben, Link kopieren, in den Vereins-Drive legen
   - Dazu die Rechnungsvorlage F-09 für Partnerrechnungen und eine kurze Preisübersicht (aus SPO_STUFE, damit alles gleich bleibt)
   Immer „Partner“, nie „Sponsor“.
   ===================================================================== */
const PS_DATEI='Partnersheet-2027-28.pdf', PS_SAISON='2027/28';
const psUrl=()=>{ try{ return new URL('formulare/'+PS_DATEI,location.href).href; }catch(e){ return 'formulare/'+PS_DATEI; } };
function psKarte(){
  const admin=typeof isAdmin==='function'&&isAdmin(), drive=typeof OG!=='undefined'&&OG.ue&&OG.ue.drive;
  const stufen=Object.entries(SPO_STUFE).map(([k,s])=>`<span><b>${svEsc(s.t)}</b>${spoEur(s.p)}${s.max?` · max. ${s.max}`:''}</span>`).join('');
  return `<div class="card ps-karte" id="psKarte">
    <a class="ps-bild" href="formulare/${PS_DATEI}" target="_blank" rel="noopener" aria-label="Partnerblatt ansehen"><img src="formulare/Partnersheet-2027-28-vorschau.jpg" alt="Partnerblatt ${PS_SAISON}, Seite 1" loading="lazy"></a>
    <div class="ps-txt"><h3>Partnerblatt ${PS_SAISON}</h3>
      <p>Die vier Pakete mit Saisonbeiträgen, Bandenformaten und dem Auftritt im Stadionheft „Doppelpass“. Auf Seite drei stehen die Möglichkeiten für Heimspiele und Ärmel.</p>
      <div class="ps-stufen">${stufen}</div>
      <div class="ps-btns"><a class="btn" href="formulare/${PS_DATEI}" target="_blank" rel="noopener">${SVI('file')} Ansehen</a>
        <button type="button" class="btn ghost" id="psTeilen">${SVI('share')} Weitergeben</button>
        <a class="btn ghost" href="formulare/F-09-Rechnungsvorlage.pdf" target="_blank" rel="noopener">${SVI('file')} Rechnungsvorlage</a>
        ${admin&&drive?`<button type="button" class="btn ghost" id="psDrive">${SVI('upload')} In den Vereins-Drive</button>`:''}</div>
      <p class="note small" id="psMsg"></p></div></div>`;
}
function psVerdrahten(root){
  const t=root.querySelector('#psTeilen'); if(t)t.onclick=()=>psTeilen();
  const d=root.querySelector('#psDrive'); if(d)d.onclick=async()=>{ const m=root.querySelector('#psMsg'); d.disabled=true; m.textContent='Lege das Partnerblatt in den Vereins-Drive …';
    try{ const r=await ogVorlageInDrive('formulare/'+PS_DATEI,PS_DATEI); m.innerHTML='✓ Liegt im Vereins-Drive unter „04 Partner / Anschreiben & Präsentation“.'+(r.ordner_link?` <a href="${svEsc(r.ordner_link)}" target="_blank" rel="noopener">Ordner öffnen</a>`:''); }
    catch(e){ m.textContent='⚠️ '+e.message; d.disabled=false; } };
}
function psTeilen(){
  const url=psUrl(), text=`Hallo, hier ist unser Partnerblatt ${PS_SAISON} vom SV/BSC Mörlenbach mit allen Partnerstufen und Preisen: ${url}`;
  const M=svModal(`<div class="og-form"><h2>${SVI('share')} Partnerblatt weitergeben</h2>
    <p class="note">Der Link öffnet das PDF direkt, ohne Anmeldung. Du kannst ihn per WhatsApp, Mail oder als Nachricht schicken.</p>
    <div class="ps-teilen">${navigator.share?`<button type="button" class="btn" id="psNativ">${SVI('share')} Teilen …</button>`:''}
      <a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${SVI('chat')} WhatsApp</a>
      <a class="btn ghost" href="mailto:?subject=${encodeURIComponent('Partnerblatt '+PS_SAISON+' SV/BSC Mörlenbach')}&body=${encodeURIComponent(text)}">${SVI('mail')} Mail</a>
      <button type="button" class="btn ghost" id="psKopie">${SVI('copy')} Link kopieren</button></div>
    <input class="ps-link" readonly value="${svEsc(url)}"></div>`);
  const n=M.querySelector('#psNativ'); if(n)n.onclick=async()=>{ try{ await navigator.share({title:'Partnerblatt '+PS_SAISON,text:'Partnerblatt '+PS_SAISON+' vom SV/BSC Mörlenbach',url}); }catch(e){} };
  M.querySelector('#psKopie').onclick=async()=>{ try{ await navigator.clipboard.writeText(url); kToast('✓ Link kopiert'); }catch(e){ const i=M.querySelector('.ps-link'); i.select(); } };
}
{ const _a=spoAblage; spoAblage=function(B){ const r=_a.apply(this,arguments); try{ if(B&&!B.querySelector('#psKarte')){ B.insertAdjacentHTML('afterbegin',psKarte()); psVerdrahten(B); } }catch(e){ console.warn('Partnersheet',e); } return r; }; }

/* Update und manuelles Neuladen teilen sich dieselbe Prüfung für offene Arbeit. */
const UPD={dirty:false,laeuft:false,pushLaedt:0};
const updFelder=new Set();
function updEingabe(e){
  const el=e.target;
  if(!el?.matches?.('input,textarea,select,[contenteditable="true"]'))return;
  if(el.closest('#modal'))UPD.dirty=true;
  else if(!el.closest('#gate'))updFelder.add(el);
}
document.addEventListener('input',updEingabe,true);
document.addEventListener('change',updEingabe,true);
{ const alt=svModal; svModal=function(){ UPD.dirty=false; return alt.apply(this,arguments); }; }
{ const alt=closeOverlay; closeOverlay=function(){ const r=alt.apply(this,arguments); UPD.dirty=false;
  setTimeout(()=>SVB.webUpdate?.versuchen(),400); return r; }; }

appSafeToReload=function(){
  if(UPD.pushLaedt||SVB.startMitteilung||(typeof SVZ!=='undefined'&&SVZ.laeuft)||document.querySelector('#overlay.open,#fwHub,.sn-form[aria-busy="true"],#jkHome .jk-bewegung[open] .jk-lauf[open]:not([hidden]),dialog[open],#overlay.open .svz,#overlay.open [data-fi-laden],#overlay.open .fi-blatt,#overlay.open .s117,#overlay.open [data-fi-neu],#overlay.open .spo-sig canvas'))return false;
  if(typeof P696Tracker!=='undefined'){const gps=P696Tracker.state();if(gps.run||gps.active||gps.startet)return false;}
  if(crmIsTyping()||document.activeElement?.isContentEditable)return false;
  if(SYNC_ST==='pending'||SYNC_ST==='err'||(typeof mvpDirty!=='undefined'&&mvpDirty))return false;
  if(UPD.dirty&&document.getElementById('overlay')?.classList.contains('open'))return false;
  for(const el of updFelder){
    if(!el.isConnected||!el.getClientRects().length){ updFelder.delete(el); continue; }
    return false;
  }
  return true;
};
SVB.vorWebUpdate=()=>{ try{ lsSet(OUTBOX_KEY,syncSer()); }catch(e){} };
appRegisterSW=()=>SVB.webUpdate?.registrieren();
appCheckUpdate=()=>SVB.webUpdate?.pruefen()??Promise.resolve(null);
// Diagnoseaktion „App-Speicher zurücksetzen“. Automatische Updates nutzen
// die zuletzt vollständig installierte Fassung weiterhin als Offline-Reserve.
async function updHart(){
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('svbc-scout-')).map(k=>caches.delete(k)));
  const reg=await navigator.serviceWorker?.getRegistration(); await reg?.unregister();
}
appReload=async function(hart){
  if(!SVB.updateSicher()){ kToast('Beende zuerst die Eingabe oder den offenen Vorgang.'); return; }
  if(hart===true){ try{ await updHart(); }catch(e){} }
  else if(SVB.webUpdate?.ziel){ SVB.webUpdate.nochmal(); return; }
  if(SVB.updateSicher()){ SVB.vorWebUpdate(); location.reload(); }
};
SVB.updateWartet=(ziel,zuOft)=>{
  _appNew=ziel;
  const tag=zuOft?'BUTTON':'DIV';
  let el=document.getElementById('appUpd');
  if(el?.tagName===tag)return;
  el?.remove();
  el=document.createElement(tag); el.id='appUpd'; el.className='appupd';
  if(zuOft){ el.type='button'; el.textContent='Update erneut versuchen'; el.onclick=()=>appReload(); }
  else{ el.setAttribute('role','status'); el.textContent='Update bereit. Nach deinem offenen Vorgang geht es weiter.'; }
  document.body.append(el);
};
/* ---------- Nach unten ziehen zum Aktualisieren (installierte App) ---------- */
(function(){
  if(!('ontouchstart' in window))return;
  let y0=null,x0=0,dy=0,box=null;
  const SCHWELLE=110;
  const oben=()=>(window.scrollY||document.documentElement.scrollTop||0)<=0;
  const darf=t=>{ try{ if(!(typeof appStandalone==='function'&&appStandalone()))return false; if(document.getElementById('overlay').classList.contains('open'))return false;
    if(!document.getElementById('gate')||!document.getElementById('gate').classList.contains('done'))return false;
    if(t&&t.closest&&t.closest('input,textarea,select,canvas,.spo-sig,[data-noptr]'))return false;
    let el=t; while(el&&el!==document.body){ if(el.scrollTop>0)return false; el=el.parentElement; } return oben(); }catch(e){ return false; } };
  const zeig=()=>{ if(!box){ box=document.createElement('div'); box.className='ptr'; box.innerHTML='<i class="ptr-i">↓</i><span></span>'; document.body.appendChild(box); } return box; };
  const weg=()=>{ if(box){ box.classList.remove('an','los','dreht'); box.style.transform=''; box.querySelector('.ptr-i').textContent='↓'; } y0=null; dy=0; };
  document.addEventListener('touchstart',e=>{ if(e.touches.length!==1||UPD.laeuft||!darf(e.target)){ y0=null; return; } y0=e.touches[0].clientY; x0=e.touches[0].clientX; dy=0; },{passive:true});
  document.addEventListener('touchmove',e=>{ if(y0==null)return; const t=e.touches[0]; dy=t.clientY-y0; const dx=Math.abs(t.clientX-x0);
    if(dy<=0||dx>dy||!oben()){ weg(); return; }
    const b=zeig(), h=Math.min(dy*.45,80); b.classList.add('an'); b.classList.toggle('los',dy>SCHWELLE); b.style.transform=`translate(-50%,${h}px)`;
    b.querySelector('span').textContent=dy>SCHWELLE?'Loslassen zum Aktualisieren':'Zum Aktualisieren ziehen'; },{passive:true});
  document.addEventListener('touchend',()=>{ if(y0==null)return; const los=dy>SCHWELLE; if(!los){ weg(); return; }
    const b=zeig(); b.classList.add('dreht'); b.querySelector('.ptr-i').textContent='↻'; b.querySelector('span').textContent='Wird aktualisiert …'; y0=null; updJetzt(b); },{passive:true});
  document.addEventListener('touchcancel',weg,{passive:true});
  async function updJetzt(b){
    UPD.laeuft=true;
    try{
      const neu=await (SVB.webUpdate?SVB.webUpdate.pruefen(true):appCheckUpdate(true));
      if(neu===true){ b.querySelector('span').textContent='Update beim nächsten Start'; return; }
      try{ if(typeof svDatenNeuLaden==='function')await svDatenNeuLaden(); }catch(e){}
      b.querySelector('span').textContent=neu===false?'✓ Alles aktuell · '+APP_BUILD.replace(/^beta-/,'Beta '):(SVB.nativUpdatePruefen&&navigator.onLine!==false?'Updates werden im Hintergrund geprüft':'Versionsstand konnte nicht geprüft werden');
      b.classList.remove('dreht');
    }finally{ setTimeout(()=>{ UPD.laeuft=false; if(box){ box.classList.remove('an','los','dreht'); box.style.transform=''; box.querySelector('.ptr-i').textContent='↓'; } },1300); }
  }
})();

/* =====================================================================
   Sportzentrale Beta 0.34 · Banden am Sportplatz (Partner-Bereich, Reiter „Banden“)
   - Standard aus der Begehung mit Benjamin Steinmaus (29.09.2026): 500 × 80 cm aus zwei Platten 250 × 80 cm, 3 mm Aluminiumverbund
   - Jede Bande mit Foto, Firma, Lage, Maßen, Zustand (gut / erneuern / prüfen) und ob der Partner dabei bleibt
   - Zuständig: Rolle „banden“ aus den Zuständigkeiten (Name kommt aus der Datenbank, nicht aus dem Code)
   Immer „Partner“, nie „Sponsor“.
   ===================================================================== */
const BD={L:[],flt:'alle',rolle:null,err:null};
// Zustand mit Linien-Icons (wie im übrigen Partnerbereich), Wort immer dabei
const BD_Z={gut:['gut',SVI('check')+' Gut'],erneuern:['erneuern',SVI('refresh')+' Erneuern'],pruefen:['pruefen',SVI('info')+' Prüfen']};
const BD_P={ja:'Partner bleibt',unklar:'Partner fragen',nein:'Partner hört auf'};
const BD_STANDARD='500 × 80 cm (2 Platten à 250 × 80 cm)';
async function bdLaden(){
  try{ const {data,error}=await SVB.sb.from('banden').select('*').order('nr').order('firma'); if(error)throw error; BD.L=data||[]; BD.err=null; }catch(e){ BD.err=String(e.message||e); }
  if(BD.rolle===null){ try{ const R=await ogRpc('orga_rollen'); BD.rolle=(R||[]).find(r=>r.key==='banden')||false; }catch(e){ BD.rolle=false; } }
}
async function spoBanden(B){
  // Filter antippen lädt nicht neu (die Liste ist schon da), sonst frisch vom Server
  if(BD.ohneLaden&&BD.L.length){ BD.ohneLaden=false; }else{ B.innerHTML='<div class="card"><div class="empty">Lade Banden …</div></div>'; await bdLaden(); } if(SPO.view!=='banden')return;
  if(BD.err){ B.innerHTML=`<div class="card"><div class="empty">Banden konnten nicht geladen werden: ${svEsc(BD.err)}</div></div>`; return; }
  const L=BD.L, n=k=>L.filter(b=>b.zustand===k).length, unklar=L.filter(b=>b.partner_aktiv==='unklar'&&b.bild!=='banden/nichtraucher.jpg').length;
  const F=[['alle','Alle '+L.length],['erneuern','Erneuern '+n('erneuern')],['pruefen','Prüfen '+n('pruefen')],['gut','Gut '+n('gut')],['unklar','Partner fragen '+unklar]];
  const liste=L.filter(b=>BD.flt==='alle'||(BD.flt==='unklar'?b.partner_aktiv==='unklar'&&b.bild!=='banden/nichtraucher.jpg':b.zustand===BD.flt));
  const R=BD.rolle;
  B.innerHTML=`<div class="card bd-kopf"><div class="bd-k1"><div><h3 class="trh" style="margin:0">${SVI('grid')} Banden am Sportplatz</h3>
        <p class="note" style="margin:6px 0 0">Bei der Begehung am 29.09.2026${R&&R.namen?' mit '+svEsc(R.namen):''} hieß es: 14 Banden sollten erneuert werden, sofern die Partner dabei bleiben. Ein Angebot kommt. Die Zahlen unten sind unsere Einschätzung nach den Fotos.</p></div>
        <div class="btnrow">${svDarf('sponsoring:trikots')!==false?'<button class="btn sm ghost" type="button" id="bdPlan">Stadionplan</button><button class="btn sm ghost" type="button" id="bdGestalten">Bande gestalten</button>':''}<button class="btn sm" type="button" id="bdNeu">${SVI('plus')} Bande</button></div></div>
      <div class="bd-std"><div><b>Standardmaß</b><span>500 × 80 cm, zwei Platten à 250 × 80 cm</span></div><div><b>Material</b><span>3 mm Aluminiumverbund</span></div>
        <div><b>Haltbarkeit</b><span>Druck bleibt 7 bis 10 Jahre farbstabil, danach neu mit Folie bekleben, die Platten bleiben</span></div>
        <div><b>Rückseiten</b><span>Meist noch alte Schutzfolie drauf, deshalb hinten nicht mehr beschriftbar</span></div></div>
      ${R&&R.namen?`<div class="bd-wer">Zuständig: <b>${svEsc(R.namen)}</b>${R.tel?` · <a href="tel:${svEsc(String(R.tel).replace(/[^0-9+]/g,''))}">${svEsc(R.tel)}</a>`:''}</div>`:''}
      <div class="bd-zahlen">${[['erneuern',n('erneuern'),'erneuern'],['pruefen',n('pruefen'),'prüfen'],['gut',n('gut'),'gut'],['unklar',unklar,'Partner fragen']].map(([k,z,l])=>`<button type="button" class="z-${k}${BD.flt===k?' on':''}" data-bdf="${k}" data-bdzahl="1" aria-pressed="${BD.flt===k}"><b>${z}</b>${l}</button>`).join('')}</div>
      <p class="note small">Zustand nach den Fotos geschätzt. Bitte mit der Liste vom Platzwart abgleichen. Zahl antippen zeigt genau diese Banden, Bande antippen zum Ändern.</p>
      ${bdOhnePartner().length?`<div class="bd-zuord"><span>${SVI('link')} ${bdOhnePartner().length===1?'1 Bande passt zu einer Firma im Partner-Bereich, ist aber':bdOhnePartner().length+' Banden passen zu einer Firma im Partner-Bereich, sind aber'} noch nicht verknüpft.</span><button class="btn sm ghost" type="button" id="bdZuord">Firmen zuordnen</button></div>`:''}</div>
    <div class="chips4 bd-f">${F.map(([k,l])=>`<button type="button" class="${BD.flt===k?'on':''}" data-bdf="${k}">${l}</button>`).join('')}</div>
    <div class="bd-grid">${liste.map(b=>`<button type="button" class="bd-b z-${svEsc(b.zustand)}" data-bd="${svEsc(b.id)}">
        <span class="bd-bild">${b.bild?`<img src="${svEsc(b.bild)}" alt="" loading="lazy">`:'<i>Kein Foto</i>'}</span>
        <span class="bd-t"><b>${b.nr?b.nr+'. ':''}${svEsc(b.firma)}</b><small>${[b.lage,b.masse!==BD_STANDARD?b.masse:''].filter(Boolean).map(svEsc).join(' · ')}</small>
          <span class="bd-chips"><i class="bd-z z-${svEsc(b.zustand)}">${BD_Z[b.zustand][1]}</i>${b.bild==='banden/nichtraucher.jpg'?'':`<i class="bd-p p-${svEsc(b.partner_aktiv)}">${BD_P[b.partner_aktiv]}</i>`}</span>
          ${b.notiz?`<em>${svEsc(b.notiz)}</em>`:''}</span></button>`).join('')||'<div class="empty">Keine Banden in dieser Auswahl.</div>'}</div>`;
  B.querySelectorAll('[data-bdf]').forEach(x=>x.onclick=async()=>{ const zahl=!!x.dataset.bdzahl, k=x.dataset.bdf; BD.flt=(zahl&&BD.flt===k)?'alle':k; BD.springen=zahl; BD.ohneLaden=true; await spoBanden(B); });
  if(BD.springen){ BD.springen=false; const g=B.querySelector('.bd-f'); if(g)try{ g.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
  const zb=B.querySelector('#bdZuord'); if(zb)zb.onclick=()=>bdZuordnen(B);
  B.querySelectorAll('[data-bd]').forEach(x=>x.onclick=()=>bdForm(BD.L.find(b=>b.id===x.dataset.bd),B));
  for(const [id,ansicht] of [['bdPlan','plan'],['bdGestalten','gestalten']]){ const link=B.querySelector('#'+id); if(link)link.onclick=()=>{ BC.ansicht=ansicht; spoWechsel('bandencreator'); }; }
  B.querySelector('#bdNeu').onclick=()=>bdForm(null,B);
}
function bdForm(b,B){
  const x=b||{zustand:'pruefen',partner_aktiv:'unklar',masse:BD_STANDARD,material:'3 mm Aluminiumverbund',nr:(BD.L.reduce((a,y)=>Math.max(a,y.nr||0),0)+1)};
  const vor=bdTreffer(x.firma,x.partner_nein);
  const seg=(name,werte,akt)=>`<div class="svt-seg3 bd-seg" data-bdseg="${name}">${werte.map(([k,l])=>`<button type="button" class="${akt===k?'on':''}" data-v="${k}">${l}</button>`).join('')}</div>`;
  const M=svModal(`<div class="mhead" data-orga-foto="bande"><div><h2 style="margin:0">${b?svEsc(b.firma):'Neue Bande'}</h2><div class="msub">${b&&b.lage?svEsc(b.lage):'Banden am Sportplatz'}</div></div></div>
    ${b&&b.bild?`<img class="bd-gross" src="${svEsc(b.bild)}" alt="">`:''}
    <form id="bdF" class="editgrid svt-form" autocomplete="off">
      <div class="field" style="grid-column:1/-1"><label>Firma / Motiv *</label><input name="firma" required maxlength="120" value="${svEsc(x.firma||'')}"></div>
      <div class="field"><label>Nr. am Platz</label><input name="nr" type="number" min="0" max="999" value="${svEsc(x.nr||0)}"></div>
      <div class="field"><label>Lage</label><input name="lage" maxlength="60" placeholder="z.B. Längsseite" value="${svEsc(x.lage||'')}"></div>
      <div class="field"><label>Maße</label><input name="masse" maxlength="80" value="${svEsc(x.masse||'')}"></div>
      <div class="field"><label>Material</label><input name="material" maxlength="80" value="${svEsc(x.material||'')}"></div>
      <div class="field" style="grid-column:1/-1"><label>Zustand</label>${seg('zustand',[['gut',BD_Z.gut[1]],['erneuern',BD_Z.erneuern[1]],['pruefen',BD_Z.pruefen[1]]],x.zustand)}</div>
      <div class="field" style="grid-column:1/-1"><label>Bleibt der Partner dabei?</label>${seg('partner_aktiv',[['ja','Ja'],['unklar','Fragen'],['nein','Nein']],x.partner_aktiv)}</div>
      <div class="field" style="grid-column:1/-1"><label>Firma im Partner-Bereich</label><select name="sponsor"><option value="">keine</option>${[...SPO.S].sort((a,c)=>String(a.firma||'').localeCompare(String(c.firma||''),'de')).map(s=>`<option value="${svEsc(s.id)}"${(x.sponsor||vor.id)===s.id?' selected':''}>${svEsc(s.firma)}</option>`).join('')}</select>
        ${!x.sponsor&&vor.id?`<small class="bd-vor">${SVI('link')} Passend zur Bande vorgeschlagen. Mit Speichern wird sie verknüpft.</small>`:''}
        ${!x.sponsor&&!vor.id&&vor.kand.length?`<small class="bd-vor">Passt vielleicht: ${vor.kand.map(s=>`<button type="button" class="bd-kand" data-bdkand="${svEsc(s.id)}">${svEsc(s.firma)}</button>`).join(' ')}</small>`:''}</div>
      <div class="field" style="grid-column:1/-1"><label>Notiz</label><textarea name="notiz" maxlength="600" rows="2">${svEsc(x.notiz||'')}</textarea></div>
      <div class="field" style="grid-column:1/-1"><label>Foto-Link (Drive)</label><input name="foto_link" type="url" maxlength="300" placeholder="https://…" value="${svEsc(x.foto_link||'')}"></div>
      <div class="btnrow sbact" style="grid-column:1/-1"><button class="btn" type="submit">Speichern</button>${b?'<button class="btn ghost danger" type="button" id="bdDel">Entfernen</button>':''}<button class="btn ghost" type="button" onclick="closeOverlay()">Abbrechen</button></div>
    </form>`);
  const wert={zustand:x.zustand,partner_aktiv:x.partner_aktiv};
  M.querySelectorAll('[data-bdkand]').forEach(k=>k.onclick=()=>{ M.querySelector('select[name="sponsor"]').value=k.dataset.bdkand; k.closest('.bd-vor').textContent='Ausgewählt. Mit Speichern wird sie verknüpft.'; });
  M.querySelectorAll('[data-bdseg]').forEach(g=>g.querySelectorAll('button').forEach(k=>k.onclick=()=>{ wert[g.dataset.bdseg]=k.dataset.v; g.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===k)); }));
  M.querySelector('#bdF').onsubmit=async e=>{ e.preventDefault(); const fd=new FormData(e.target), t=k=>String(fd.get(k)||'').trim()||null;
    const r={firma:t('firma'),nr:+fd.get('nr')||0,lage:t('lage'),masse:t('masse')||'',material:t('material'),zustand:wert.zustand,partner_aktiv:wert.partner_aktiv,
      sponsor:t('sponsor'),partner_nein:(!x.sponsor&&vor.id&&t('sponsor')!==vor.id)?vor.id:(x.partner_nein||null),notiz:t('notiz'),foto_link:t('foto_link'),geaendert_am:new Date().toISOString(),geaendert_von:SVU.name||null};
    if(!r.firma)return kToast('⚠️ Bitte die Firma eintragen');
    if(r.foto_link&&!/^https:\/\//.test(r.foto_link))return kToast('⚠️ Der Foto-Link muss mit https:// beginnen');
    const q=b?SVB.sb.from('banden').update(r).eq('id',b.id):SVB.sb.from('banden').insert(r);
    const {error}=await q; if(error)return kToast('⚠️ '+error.message);
    closeOverlay(); kToast('✓ Gespeichert'); spoBanden(B); };
  const d=M.querySelector('#bdDel'); if(d)d.onclick=async()=>{ const alt=b; const {error}=await SVB.sb.from('banden').delete().eq('id',b.id); if(error)return kToast('⚠️ '+error.message);
    closeOverlay(); spoBanden(B); kToast('Bande entfernt','Rückgängig',async()=>{ const {id,...rest}=alt; await SVB.sb.from('banden').insert(rest); spoBanden(B); }); };
}

/* 0.89 · Firma im Partner-Bereich automatisch finden.
   Namen werden vereinfacht (Umlaute, Rechtsformen und Füllwörter raus), dann zählen gemeinsame Wörter.
   Ein Wort, das in vielen Firmen vorkommt, zählt weniger; Branchen- und Ortswörter fast nichts.
   Vorgeschlagen wird nur, wenn eine Firma klar vorne liegt. */
const BD_STOP=new Set(['gmbh','mbh','ggmbh','co','kg','ag','eg','ug','gbr','ek','e','k','inh','inhaber','inhaberin','und','der','die','das','von','fuer','ihr','ihre','am','im','filiale','niederlassung','intern','vertriebs','group','of','companies','gesellschaft','name','pruefen','bande','banner','schwarz','dunkelgruen','verein','gemeinde','fa','firma']);
const BD_ALLG=new Set(['bad','heizung','sanitaer','installation','installationen','elektro','elektrotechnik','getraenke','markt','spedition','autohaus','auto','reisen','immobilien','bau','baustoffe','transporte','versicherung','versicherungen','service','moerlenbach','odenwald','odenwaelder','weschnitztal','kurpfalz','senioren','pflegeheim','partner','steuerberatung','modehaus','aktiv','abholmarkt','kuehlung','lebensmittel']);
const BD_ORTE=new Set(['weschnitztal','kurpfalz','starkenburg','bergstrasse','odenwald','moerlenbach','weinheim','rimbach','fuerth','birkenau','heppenheim','bensheim','lorsch','mannheim','heidelberg','darmstadt']);
function bdWorte(t){
  return String(t||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!BD_STOP.has(w));
}
function bdTreffer(firma,nein){
  const S=(typeof SPO!=='undefined'&&SPO.S)||[], w=[...new Set(bdWorte(firma))]; if(!w.length||!S.length)return {id:null,kand:[]};
  const voll=w.join(' '), W=S.filter(s=>s.id!==nein).map(s=>({s,w:new Set(bdWorte(s.firma))}));
  const gleich=W.filter(x=>[...x.w].join(' ')===voll); if(gleich.length===1)return {id:gleich[0].s.id,kand:[gleich[0].s]};
  const df={}; W.forEach(x=>x.w.forEach(t=>{ df[t]=(df[t]||0)+1; }));
  // Steht bei beiden ein Ort und der Ort ist ein anderer (Volksbank Weschnitztal, Volksbank Kurpfalz), passt es nicht
  const ort=w.filter(t=>BD_ORTE.has(t)), passtOrt=x=>{ const o=[...x.w].filter(t=>BD_ORTE.has(t)); return !ort.length||!o.length||o.some(t=>ort.includes(t)); };
  const P=W.filter(passtOrt).map(x=>({s:x.s,p:w.reduce((a,t)=>a+(x.w.has(t)?(BD_ALLG.has(t)?0.25:1)/df[t]:0),0)})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
  const kand=P.filter(x=>x.p>=0.45).slice(0,3).map(x=>x.s);
  if(P.length&&P[0].p>=0.9&&(!P[1]||P[0].p-P[1].p>=0.5))return {id:P[0].s.id,kand};
  return {id:null,kand};
}
function bdOhnePartner(){ return BD.L.filter(b=>!b.sponsor).map(b=>({b,id:bdTreffer(b.firma,b.partner_nein).id})).filter(x=>x.id); }
function bdZuordnen(B){
  const L=bdOhnePartner(); if(!L.length)return kToast('Alles schon verknüpft');
  const fn=id=>(SPO.S.find(s=>s.id===id)||{}).firma||'';
  const M=svModal(`<div class="mhead" data-orga-foto="verbund"><div><h2 style="margin:0">Firmen zuordnen</h2><div class="msub">Prüfe die vorgeschlagene Firma zu jeder Bande. Wähle nur die Zuordnungen, die du bestätigen kannst.</div></div></div>
    <div class="bd-zl">${L.map((x,i)=>`<label class="bd-zr"><input type="checkbox" data-bdzi="${i}"><span><b>${svEsc(x.b.firma)}</b><small>Vorschlag: ${svEsc(fn(x.id))}</small></span></label>`).join('')}</div>
    <p class="note small">Ohne Haken bleibt die Bande unverändert. Die Firma wird weiter vorgeschlagen.</p>
    <div class="btnrow sbact"><button class="btn" type="button" id="bdZok">Verknüpfen</button><button class="btn ghost" type="button" onclick="closeOverlay()">Abbrechen</button></div>`);
  M.querySelector('#bdZok').onclick=async e=>{ const btn=e.currentTarget; if(btn.disabled)return;
    const C=[...M.querySelectorAll('[data-bdzi]')], wahl=C.filter(c=>c.checked).map(c=>L[+c.dataset.bdzi]); if(!wahl.length)return kToast('Bitte wähle mindestens eine Zuordnung.');
    btn.disabled=true; btn.textContent='Speichere …'; let ok=0, fehler='';
    for(const x of wahl){ const {data,error}=await SVB.sb.from('banden').update({sponsor:x.id,geaendert_am:new Date().toISOString(),geaendert_von:SVU.name||null}).eq('id',x.b.id).is('sponsor',null).select('id'); if(error)fehler=svFehlerText(error); else ok+=(data||[]).length; }
    closeOverlay(); const z=(ok===1?'1 Bande':ok+' Banden')+' verknüpft'; kToast(fehler?'⚠️ '+z+', Rest nicht gespeichert: '+fehler:'✓ '+z); spoBanden(B); };
}

/* =====================================================================
   Sportzentrale Beta 0.35 · Helferpool
   - Wer bei der Jahreshauptversammlung den QR-Code scannt, trägt sich mit Namen, Geburtsdatum, Handy und E-Mail ein
     und kommt danach in die WhatsApp-Gruppe „Unterstützer und Helferpool“ (Seite: svbsc.albertklee.de/#mitmachen=jhv26)
   - Hier in der App (Aufgaben → Helferpool): Liste, Suche, „Nummer prüfen“ für Beitrittsanfragen in WhatsApp,
     Anrufen/WhatsApp, „In der Gruppe“ abhaken, Notiz, löschen auf Wunsch, alle als Kontakte (vCard) oder Liste (CSV) speichern
   - Admin: Anmeldung öffnen/schließen, Aushang zum Ausdrucken
   ===================================================================== */
const HP={d:null,q:'',nur:'alle',b:''};
const HP_I={kasse:'💶 Kasse',ausschank:'🍺 Ausschank',grill:'🌭 Grill',kuchen:'🍰 Kaffee & Kuchen',aufbau:'🛠️ Auf- und Abbau',fahrdienst:'🚗 Fahrdienst',handwerk:'🔧 Handwerk',medien:'📸 Medien',jugend:'⚽ Jugend & Turniere',ueberall:'🙌 Überall'};
// Bereiche wie auf dem Mitmach-Zettel (ab 0.46)
const HP_B={vereinsentwicklung:'Vereinsentwicklung & Projekte',heimspieltag:'Heimspieltag & Spielbetrieb',veranstaltungen:'Veranstaltungen',kommunikation:'Kommunikation & Marketing',partner:'Partnerschaften',jugend:'Jugend',senioren:'Senioren & Sportentwicklung',soma:'SOMA',unsicher:'Noch unsicher',nicht:'Möchte nicht mithelfen'};
const HP_LINK='https://svbsc.albertklee.de/#mitmachen=';
function hpNorm(t){ let x=String(t||'').replace(/\(0\)/g,'').replace(/[^0-9+]/g,''); if(x.startsWith('00'))x='+'+x.slice(2); if(x.startsWith('0'))x='+49'+x.slice(1); if(/^1[5-7]\d{8,9}$/.test(x))x='+49'+x; if(!x.startsWith('+'))x='+'+x; if(x.startsWith('+490'))x='+49'+x.slice(4); return x; }
function hpZeigeNr(h){ const m=String(h||'').match(/^\+49(1\d{2})(\d+)$/); return m?'0'+m[1]+' '+m[2]:String(h||'').replace(/^\+49/,'0'); }
async function hpLaden(){ HP.d=await ogRpc('helferpool_liste'); return HP.d; }
// Knopf unten bei den Aufgaben
{ const _r=ogRender; ogRender=async function(){ const r=await _r.apply(this,arguments);
  try{ const P=document.getElementById('panel-orga'), f=P&&P.querySelector('.og-fuss'); if(f&&!f.querySelector('#ogHelfer')&&OG.ue&&OG.ue.darf){ const b=document.createElement('button'); b.type='button'; b.className='btn ghost sm'; b.id='ogHelfer'; b.innerHTML='🙌 Helferpool'; f.prepend(b); b.onclick=()=>hpOeffnen(); } }catch(e){} return r; }; }
async function hpOeffnen(){
  const M=svModal('<div class="og-form"><h2>🙌 Helferpool</h2><div class="empty">Lade …</div></div>');
  try{ await hpLaden(); }catch(e){ M.querySelector('.empty').textContent='⚠️ '+e.message; return; }
  hpZeigen();
}
function hpZeigen(){
  const M=document.getElementById('modal'); if(!M||!HP.d)return;
  const H=HP.d.helfer||[], q=HP.q.trim().toLowerCase(), ziffern=HP.q.replace(/[^0-9]/g,''), qn=ziffern.length>=5?hpNorm(HP.q):'';
  const nrPasst=h=>!!qn&&!!h.handy&&(h.handy===qn||h.handy.includes(ziffern)||h.handy.replace(/^\+49/,'0').includes(ziffern));
  const L=H.filter(h=>(HP.nur==='alle'||(HP.nur==='link'?!!h.geklickt:HP.nur==='neu'?!h.in_gruppe:h.in_gruppe))&&(!HP.b||(h.bereiche||[]).includes(HP.b))&&(!q||(h.vorname+' '+h.nachname+' '+(h.email||'')+' '+(h.idee||'')+' '+(h.mitgeben||'')).toLowerCase().includes(q)||nrPasst(h)));
  const bz={}; H.forEach(h=>(h.bereiche||[]).forEach(b=>bz[b]=(bz[b]||0)+1));
  const nichtDrin=H.filter(h=>!h.in_gruppe).length, geklickt=H.filter(h=>h.geklickt).length, admin=svRole()==='admin';
  M.innerHTML=`<button class="close" id="svClose" aria-label="Schließen">✕</button><div class="og-form hp"><h2>🙌 Helferpool <small>${H.length} eingetragen</small></h2>
    <p class="note">Alles vom Mitmach-Zettel und von der Online-Seite: Kontakt, Bereiche, Ideen und was die Leute uns mit auf den Weg geben. Wer eine Nummer angibt, steht hier, bevor er in der WhatsApp-Gruppe ist.</p>
    <div class="hp-such"><input type="search" id="hpQ" placeholder="Name oder Handynummer, z.B. aus einer Beitrittsanfrage" value="${svEsc(HP.q)}"></div>
    ${ziffern.length>=7&&/^[+0-9 ()\/-]+$/.test(HP.q.trim())?`<div class="hp-pruef ${L.length?'ok':'nein'}">${L.length?`✓ Die Nummer gehört zu <b>${svEsc(L[0].vorname+' '+L[0].nachname)}</b>`:'✗ Diese Nummer hat sich <b>nicht</b> eingetragen. Im Zweifel erst nachfragen.'}</div>`:''}
    <div class="chips4 hp-f">${[['alle','Alle '+H.length],['neu','Noch nicht in der Gruppe '+nichtDrin],['drin','In der Gruppe '+(H.length-nichtDrin)],['link','Gruppenlink getippt '+geklickt]].map(([k,l])=>`<button type="button" class="${HP.nur===k?'on':''}" data-hpf="${k}">${l}</button>`).join('')}</div>
    ${Object.keys(bz).length?`<div class="chips4 hp-f hp-bf"><button type="button" class="${!HP.b?'on':''}" data-hpb="">Alle Bereiche</button>${Object.keys(HP_B).filter(k=>bz[k]).map(k=>`<button type="button" class="${HP.b===k?'on':''}" data-hpb="${k}">${svEsc(HP_B[k])} ${bz[k]}</button>`).join('')}</div>`:''}
    <div class="hp-l">${L.map(h=>`<div class="hp-r" data-hp="${svEsc(h.id)}"><div class="hp-kopf"><b>${svEsc(h.vorname+' '+h.nachname)}</b><span>${h.alter!=null?h.alter+' J.':''}</span>${h.geklickt?`<span class="hp-link" title="${svEsc(h.klicks+'× auf den Gruppenlink getippt')}">💬 Link getippt ${svEsc(new Date(h.geklickt).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}))} ${svEsc(new Date(h.geklickt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}))}</span>`:''}
        <label class="hp-drin"><input type="checkbox" data-hpg="${svEsc(h.id)}"${h.in_gruppe?' checked':''}> in der Gruppe</label></div>
        <div class="hp-kontakt">${h.handy?`<a href="tel:${svEsc(h.handy)}">📞 ${svEsc(hpZeigeNr(h.handy))}</a><a href="https://wa.me/${svEsc(h.handy.replace('+',''))}" target="_blank" rel="noopener">💬 WhatsApp</a>`:''}${h.email?`<a href="mailto:${svEsc(h.email)}">✉️ ${svEsc(h.email)}</a>`:''}</div>
        ${(h.bereiche||[]).length?`<div class="hp-int">${h.bereiche.map(i=>`<i class="${i==='nicht'?'hp-nicht':''}">${svEsc(HP_B[i]||i)}</i>`).join('')}</div>`:''}
        ${(h.interessen||[]).length?`<div class="hp-int">${h.interessen.map(i=>`<i>${svEsc(HP_I[i]||i)}</i>`).join('')}</div>`:''}
        ${h.idee?`<div class="hp-txt"><b>Meine Idee</b>${svEsc(h.idee)}</div>`:''}${h.mitgeben?`<div class="hp-txt"><b>Mit auf den Weg</b>${svEsc(h.mitgeben)}</div>`:''}
        <div class="hp-fuss"><small>${svEsc(h.quelle||'')} · ${svEsc(new Date(h.am).toLocaleDateString('de-DE'))}</small><input class="hp-notiz" data-hpn="${svEsc(h.id)}" maxlength="300" placeholder="Notiz" value="${svEsc(h.bemerkung||'')}"><button type="button" class="svt-x" data-hpx="${svEsc(h.id)}" aria-label="Löschen">✕</button></div></div>`).join('')||'<div class="empty">Niemand gefunden.</div>'}</div>
    <div class="btnrow sbact"><button class="btn" type="button" id="hpVcf">📇 Alle als Kontakte speichern</button><button class="btn ghost" type="button" id="hpCsv">📄 Liste (CSV)</button>
      <button class="btn ghost" type="button" id="hpLink">🔗 Anmeldelink</button>${admin?`<a class="btn ghost" href="formulare/Aushang-Helferpool.pdf" target="_blank" rel="noopener">🖨️ Aushang mit QR-Code</a>`:''}</div>
    <p class="note small">Tipp: In WhatsApp unter Gruppeneinstellungen „Neue Mitglieder genehmigen“ einschalten. Dann siehst du bei jeder Beitrittsanfrage die Nummer und prüfst sie oben. Nach dem Speichern als Kontakte zeigt WhatsApp in der Gruppe die Namen statt Nummern.</p>
    ${admin&&HP.d.quellen?`<details class="hp-adm"><summary>Anmeldung verwalten (Admin)</summary>${HP.d.quellen.map(x=>`<div class="hp-q"><b>${svEsc(x.titel)}</b><small>${svEsc(HP_LINK+x.code)}${x.wa?'':' · kein Gruppenlink'}</small><button type="button" class="btn ghost sm" data-hpq="${svEsc(x.code)}" data-an="${x.aktiv?0:1}" data-t="${svEsc(x.titel)}">${x.aktiv?'Schließen':'Wieder öffnen'}</button></div>`).join('')}</details>`:''}</div>`;
  document.getElementById('svClose').onclick=()=>closeOverlay();
  const qi=M.querySelector('#hpQ'); qi.oninput=()=>{ HP.q=qi.value; const pos=qi.selectionStart; hpZeigen(); const n=document.getElementById('hpQ'); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} };
  M.querySelectorAll('[data-hpf]').forEach(b=>b.onclick=()=>{ HP.nur=b.dataset.hpf; hpZeigen(); });
  M.querySelectorAll('[data-hpb]').forEach(b=>b.onclick=()=>{ HP.b=b.dataset.hpb; hpZeigen(); });
  M.querySelectorAll('[data-hpg]').forEach(c=>c.onchange=async()=>{ try{ await ogRpc('helferpool_aendern',{p_id:c.dataset.hpg,p:{in_gruppe:c.checked}}); const h=HP.d.helfer.find(x=>x.id===c.dataset.hpg); if(h)h.in_gruppe=c.checked; kToast(c.checked?'✓ In der Gruppe':'Nicht in der Gruppe'); }catch(e){ kToast('⚠️ '+e.message); c.checked=!c.checked; } });
  M.querySelectorAll('[data-hpn]').forEach(i=>i.onchange=async()=>{ try{ await ogRpc('helferpool_aendern',{p_id:i.dataset.hpn,p:{bemerkung:i.value}}); const h=HP.d.helfer.find(x=>x.id===i.dataset.hpn); if(h)h.bemerkung=i.value; kToast('✓ Notiz gespeichert'); }catch(e){ kToast('⚠️ '+e.message); } });
  M.querySelectorAll('[data-hpx]').forEach(b=>b.onclick=()=>{ const h=HP.d.helfer.find(x=>x.id===b.dataset.hpx); if(!h)return; const r=b.closest('.hp-r');
    if(!r.querySelector('.hp-weg')){ r.insertAdjacentHTML('beforeend',`<div class="hp-weg">${svEsc(h.vorname)} wirklich löschen? Das geht nicht rückgängig. <button type="button" class="btn sm danger" data-hpja="1">Ja, löschen</button> <button type="button" class="btn ghost sm" data-hpnein="1">Nein</button></div>`);
      r.querySelector('[data-hpnein]').onclick=()=>r.querySelector('.hp-weg').remove();
      r.querySelector('[data-hpja]').onclick=async()=>{ try{ await ogRpc('helferpool_loeschen',{p_id:h.id}); HP.d.helfer=HP.d.helfer.filter(x=>x.id!==h.id); kToast('Gelöscht'); hpZeigen(); }catch(e){ kToast('⚠️ '+e.message); } }; } });
  M.querySelector('#hpVcf').onclick=()=>hpDatei('vcf'); M.querySelector('#hpCsv').onclick=()=>hpDatei('csv');
  M.querySelector('#hpLink').onclick=async()=>{ const u=HP_LINK+'jhv26'; try{ await navigator.clipboard.writeText(u); kToast('✓ Link kopiert'); }catch(e){ kToast(u); } };
  M.querySelectorAll('[data-hpq]').forEach(b=>b.onclick=async()=>{ try{ await ogRpc('helfer_quelle_speichern',{p_code:b.dataset.hpq,p_titel:b.dataset.t,p_wa:null,p_aktiv:b.dataset.an==='1'}); await hpLaden(); hpZeigen(); kToast(b.dataset.an==='1'?'✓ Anmeldung wieder offen':'Anmeldung geschlossen'); }catch(e){ kToast('⚠️ '+e.message); } });
}
function hpDatei(art){
  const H=(HP.d&&HP.d.helfer)||[]; if(!H.length)return kToast('Noch niemand eingetragen');
  let txt, name, typ;
  if(art==='vcf'){ const e=s=>String(s||'').replace(/([,;\\])/g,'\\$1');
    txt=H.filter(h=>h.handy||h.email).map(h=>['BEGIN:VCARD','VERSION:3.0',`N:${e(h.nachname)};${e(h.vorname)};;;`,`FN:${e(h.vorname+' '+h.nachname)} (Helfer SV)`,h.handy?`TEL;TYPE=CELL:${h.handy}`:'',h.email?`EMAIL:${e(h.email)}`:'','ORG:SV/BSC Mörlenbach Helferpool',
      h.geburtsdatum?`BDAY:${h.geburtsdatum}`:'','END:VCARD'].filter(Boolean).join('\r\n')).join('\r\n')+'\r\n'; name='Helferpool-SV-BSC.vcf'; typ='text/vcard'; }
  else { const c=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
    txt='﻿'+[['Vorname','Nachname','Geburtsdatum','Handy','E-Mail','Bereiche','Meine Idee','Mit auf den Weg','Hilft bei (alt)','Gruppenlink getippt','In der Gruppe','Notiz','Eingetragen'].map(c).join(';')]
      .concat(H.map(h=>[h.vorname,h.nachname,h.geburtsdatum,h.handy?hpZeigeNr(h.handy):'',h.email,(h.bereiche||[]).map(i=>HP_B[i]||i).join(', '),h.idee,h.mitgeben,(h.interessen||[]).map(i=>(HP_I[i]||i).replace(/^\S+\s/,'')).join(', '),h.geklickt?new Date(h.geklickt).toLocaleString('de-DE'):'',h.in_gruppe?'ja':'nein',h.bemerkung,new Date(h.am).toLocaleDateString('de-DE')].map(c).join(';'))).join('\r\n');
    name='Helferpool-SV-BSC.csv'; typ='text/csv'; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:typ+';charset=utf-8'})); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500);
  kToast(art==='vcf'?'✓ Kontakte gespeichert: Datei öffnen und „Alle hinzufügen“':'✓ Liste gespeichert');
}

/* =====================================================================
   Beta 0.47 · Helferpool nach Bereichen
   - Wer interessiert sich wofür: je Bereich die Leute, „noch unsicher“ als eigene Gruppe
   - Je Bereich einen eigenen WhatsApp-Gruppenlink hinterlegen
   - „Einladen“ öffnet WhatsApp oder Mail auf dem eigenen Handy mit fertigem Text; die App merkt sich, wer wen wann eingeladen hat
   - Je Bereich: Nummern kopieren, Kontakte (vCard), Liste (CSV)
   ===================================================================== */
const HP_REIHE=['heimspieltag','veranstaltungen','vereinsentwicklung','kommunikation','partner','jugend','senioren','soma','unsicher'];
{ const _hz=hpZeigen; hpZeigen=function(){ if(HP.ansicht==='bereiche')return hpBereiche(); const r=_hz.apply(this,arguments);
    try{ const M=document.getElementById('modal'), h2=M&&M.querySelector('.hp h2'); if(h2&&!M.querySelector('#hpAnsicht')){ const b=document.createElement('div'); b.className='chips4 hp-ans'; b.id='hpAnsicht';
        b.innerHTML='<button type="button" class="on">Alle Personen</button><button type="button" data-hpa="bereiche">Nach Bereichen</button>'; h2.insertAdjacentElement('afterend',b);
        b.querySelector('[data-hpa]').onclick=()=>{ HP.ansicht='bereiche'; hpZeigen(); }; } }catch(e){}
    return r; }; }
function hpMeinName(){ return (typeof SVU!=='undefined'&&SVU.name)||''; }
function hpEingeladen(h,b){ return (h.einladungen||[]).filter(e=>e.bereich===b).slice(-1)[0]||null; }
function hpText(h,b){ const link=(HP.d.gruppen||{})[b], n=hpMeinName(), was=HP_B[b]||b;
  if(b==='unsicher')return `Hallo ${h.vorname}, schön, dass du beim SV/BSC Mörlenbach mitmachen willst! Du hattest angekreuzt, dass du noch unsicher bist. Hast du in den nächsten Tagen kurz Zeit für ein Telefonat? Dann schauen wir zusammen, was zu dir passt.${n?'\n\nViele Grüße\n'+n:''}`;
  return `Hallo ${h.vorname}, schön, dass du beim SV/BSC Mörlenbach mitmachen willst! Du hast „${was}“ angekreuzt. `+(link?`Hier kommst du in unsere Gruppe dafür:\n${link}`:`Ich melde mich die Tage bei dir, dann schauen wir zusammen, wie du einsteigen kannst.`)+(n?`\n\nViele Grüße\n${n}`:'');
}
function hpBereiche(){
  const M=document.getElementById('modal'); if(!M||!HP.d)return;
  const H=HP.d.helfer||[], G=HP.d.gruppen||{};
  const block=b=>{ const L=H.filter(h=>(h.bereiche||[]).includes(b)); if(!L.length)return '';
    const offen=L.filter(h=>!hpEingeladen(h,b)).length, link=G[b];
    return `<details class="hp-ber"${HP.offen===b?' open':''} data-hpbo="${b}"><summary><b>${svEsc(HP_B[b]||b)}</b><span>${L.length} ${L.length===1?'Person':'Personen'}${offen?` · ${offen} noch nicht eingeladen`:' · alle eingeladen'}</span></summary>
      ${b==='unsicher'?'<p class="note small">Hier lohnt sich ein kurzer Anruf: herausfinden, was passt.</p>':`<div class="hp-gl"><label>WhatsApp-Gruppe für „${svEsc(HP_B[b])}“</label><div class="hp-glr"><input data-hpgl="${b}" placeholder="https://chat.whatsapp.com/…" value="${svEsc(link||'')}"><button type="button" class="btn ghost sm" data-hpgs="${b}">Speichern</button></div>
        <small>${link?'Mit „Einladen“ geht der Link direkt mit.':'Ohne Link schreibt „Einladen“, dass ihr euch meldet.'}</small></div>`}
      <div class="hp-bl">${L.map(h=>{ const e=hpEingeladen(h,b);
        return `<div class="hp-br"><div><b>${svEsc(h.vorname+' '+h.nachname)}</b><small>${h.handy?svEsc(hpZeigeNr(h.handy)):svEsc(h.email||'')}${(h.bereiche||[]).length>1?' · auch: '+svEsc(h.bereiche.filter(x=>x!==b).map(x=>HP_B[x]||x).join(', ')):''}</small>
            ${e?`<small class="hp-ok">✓ eingeladen ${svEsc(new Date(e.am).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}))}${e.von?' von '+svEsc(e.von):''} (${svEsc({whatsapp:'WhatsApp',mail:'Mail',anruf:'Anruf',gruppe:'Gruppe'}[e.art]||e.art)})</small>`:''}</div>
          <div class="hp-bk">${h.handy?`<a class="btn sm${e?' ghost':''}" data-hpe="${svEsc(h.id)}" data-b="${b}" data-art="whatsapp" href="https://wa.me/${svEsc(h.handy.replace('+',''))}?text=${encodeURIComponent(hpText(h,b))}" target="_blank" rel="noopener">💬 ${e?'Nochmal':'Einladen'}</a>`:''}
            ${!h.handy&&h.email?`<a class="btn sm${e?' ghost':''}" data-hpe="${svEsc(h.id)}" data-b="${b}" data-art="mail" href="mailto:${svEsc(h.email)}?subject=${encodeURIComponent('Mitmachen beim SV/BSC: '+(HP_B[b]||b))}&body=${encodeURIComponent(hpText(h,b))}">✉️ ${e?'Nochmal':'Einladen'}</a>`:''}
            ${h.handy?`<a class="btn ghost sm" data-hpe="${svEsc(h.id)}" data-b="${b}" data-art="anruf" href="tel:${svEsc(h.handy)}" title="Anrufen">📞</a>`:''}</div></div>`; }).join('')}</div>
      <div class="btnrow"><button type="button" class="btn ghost sm" data-hpnr="${b}">Nummern kopieren</button><button type="button" class="btn ghost sm" data-hpvb="${b}">📇 Kontakte</button><button type="button" class="btn ghost sm" data-hpcb="${b}">📄 Liste</button></div></details>`; };
  const ohne=H.filter(h=>!(h.bereiche||[]).length&&!(h.interessen||[]).length).length;
  const nicht=H.filter(h=>(h.bereiche||[]).includes('nicht')).length;
  M.innerHTML=`<button class="close" id="svClose" aria-label="Schließen">✕</button><div class="og-form hp"><h2>🙌 Helferpool <small>${H.length} eingetragen</small></h2>
    <div class="chips4 hp-ans" id="hpAnsicht"><button type="button" data-hpa="liste">Alle Personen</button><button type="button" class="on">Nach Bereichen</button></div>
    <p class="note">Wer sich für welchen Bereich interessiert. „Einladen“ öffnet WhatsApp oder Mail auf deinem Handy mit fertigem Text, du schickst selbst ab. Die App merkt sich, wer schon eingeladen ist.</p>
    ${HP_REIHE.map(block).join('')||'<div class="empty">Noch hat niemand einen Bereich angekreuzt.</div>'}
    ${nicht||ohne?`<p class="note small">${nicht?nicht+' möchten nicht mithelfen (haben aber vielleicht Ideen hinterlassen). ':''}${ohne?ohne+' ohne Bereich (ältere Anmeldungen).':''}</p>`:''}</div>`;
  document.getElementById('svClose').onclick=()=>closeOverlay();
  M.querySelector('[data-hpa]').onclick=()=>{ HP.ansicht='liste'; hpZeigen(); };
  M.querySelectorAll('[data-hpbo]').forEach(d=>d.addEventListener('toggle',()=>{ if(d.open)HP.offen=d.dataset.hpbo; }));
  M.querySelectorAll('[data-hpgs]').forEach(b=>b.onclick=async()=>{ const k=b.dataset.hpgs, v=M.querySelector(`[data-hpgl="${k}"]`).value.trim();
    try{ await ogRpc('helfer_bereich_gruppe',{p_bereich:k,p_wa:v}); HP.d.gruppen=HP.d.gruppen||{}; if(v)HP.d.gruppen[k]=v; else delete HP.d.gruppen[k]; HP.offen=k; kToast(v?'✓ Gruppenlink gespeichert':'Gruppenlink entfernt'); hpBereiche(); }catch(e){ kToast('⚠️ '+e.message); } });
  M.querySelectorAll('[data-hpe]').forEach(a=>a.addEventListener('click',()=>{ const id=a.dataset.hpe, b=a.dataset.b, art=a.dataset.art; HP.offen=b;
    ogRpc('helfer_einladung_merken',{p_helfer:id,p_bereich:b,p_art:art}).then(()=>{ const h=HP.d.helfer.find(x=>x.id===id); if(h){ h.einladungen=(h.einladungen||[]).concat([{bereich:b,art,am:new Date().toISOString(),von:hpMeinName()}]); }
      setTimeout(()=>{ if(HP.ansicht==='bereiche')hpBereiche(); },400); }).catch(e=>kToast('⚠️ '+e.message)); }));
  const leute=b=>H.filter(h=>(h.bereiche||[]).includes(b));
  M.querySelectorAll('[data-hpnr]').forEach(x=>x.onclick=async()=>{ const t=leute(x.dataset.hpnr).filter(h=>h.handy).map(h=>h.vorname+' '+h.nachname+': '+hpZeigeNr(h.handy)).join('\n'); if(!t)return kToast('Keine Nummern');
    try{ await navigator.clipboard.writeText(t); kToast('✓ Nummern kopiert'); }catch(e){ kToast(t); } });
  M.querySelectorAll('[data-hpvb]').forEach(x=>x.onclick=()=>{ const alt=HP.d.helfer; HP.d.helfer=leute(x.dataset.hpvb); try{ hpDatei('vcf'); }finally{ HP.d.helfer=alt; } });
  M.querySelectorAll('[data-hpcb]').forEach(x=>x.onclick=()=>{ const alt=HP.d.helfer; HP.d.helfer=leute(x.dataset.hpcb); try{ hpDatei('csv'); }finally{ HP.d.helfer=alt; } });
}

/* =====================================================================
   Sportzentrale Beta 0.36 · Wer hat welche Version? Update-Nachricht per WhatsApp
   Wunsch Albert (30.09.2026): In der Nutzerverwaltung sehen, wer noch auf einer alten Version hängt,
   und direkt von dort eine Update-Nachricht schicken, zur Not mit Anmelde-Link, der in die neueste Version führt.
   - Jedes Gerät meldet beim Start Version, Adresse (alt/neu), ob als App installiert und die Plattform
   - Nutzerverwaltung: pro Person die Version, oben die Zusammenfassung, Knopf „Update-Nachricht“
   - Der Anmelde-Link geht an die Adresse, auf der die Person ihre App hat (alte Adresse = App vor dem 28.09. installiert)
   ===================================================================== */
const AV_ADR={alt:'https://odenwalddev.github.io/svbc-scout/',neu:'https://svbsc.kaderwerk.pro/'};
const AV_ADR_T={alt:'alte Adresse',neu:'svbsc.kaderwerk.pro',andere:'andere Adresse'};
const AV_NEU_AB='2026-09-28';

function avGeraet(){
  let g=''; try{ g=localStorage.getItem('sv_geraet')||''; }catch(e){}
  if(!/^[a-z0-9-]{8,40}$/.test(g)){
    try{ g=crypto.randomUUID(); }catch(e){ g=Math.random().toString(36).slice(2,12)+'-'+Date.now().toString(36); }
    g=String(g).toLowerCase(); try{ localStorage.setItem('sv_geraet',g); }catch(e){}
  }
  return g;
}
function avPlattform(){ const u=navigator.userAgent||'';
  if(/iPhone|iPod/.test(u))return 'iPhone'; if(/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'iPad';
  if(/Android/.test(u))return /Mobile/.test(u)?'Android-Handy':'Android-Tablet';
  if(/Windows/.test(u))return 'Windows'; if(/Macintosh/.test(u))return 'Mac'; if(/Linux/.test(u))return 'Linux'; return 'anderes'; }
function avBrowser(){ const u=navigator.userAgent||'';
  if(/SamsungBrowser/.test(u))return 'Samsung Internet'; if(/Edg[A]?\//.test(u))return 'Edge'; if(/Firefox|FxiOS/.test(u))return 'Firefox';
  if(/CriOS|Chrome/.test(u))return 'Chrome'; if(/Safari/.test(u))return 'Safari'; return 'anderer'; }
function avApp(){ try{ return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true; }catch(e){ return false; } }
// Beim nativen Client ist die Laufzeit die App selbst. APP_BUILD bleibt der Webstand.
async function avLaufzeit(){
  const cap=window.Capacitor;
  try{
    const os=cap?.getPlatform?.();
    if(cap?.isNativePlatform?.()&&['android','ios'].includes(os)){
      let timer,build='';
      try{
        const info=await Promise.race([cap.Plugins.App.getInfo(),new Promise(resolve=>{timer=setTimeout(resolve,1500)})]);
        if(/^[1-9][0-9]{0,9}$/.test(String(info?.build)))build=' '+info.build;
      }catch{}finally{clearTimeout(timer)}
      return {app:true,browser:(os==='android'?'Android':'iOS')+build};
    }
  }catch{}
  return {app:avApp(),browser:avBrowser()};
}
let _avGemeldet=0;
async function appMelden(versuch=0){
  if(!SVU?.id){if(versuch<5&&!window.__svbcOut)setTimeout(()=>appMelden(versuch+1),5000);return}
  try{ const host=(location.host+location.pathname).replace(/index\.html$/,'');
    const uid=SVU?.id, laufzeit=await avLaufzeit();
    if(!uid||uid!==SVU?.id||window.__svbcOut)return;
    const {error}=await SVB.sb.rpc('app_melden',{p:{geraet:avGeraet(),build:APP_BUILD,host,plattform:avPlattform(),...laufzeit}}); if(!error&&uid===SVU?.id)_avGemeldet=Date.now(); }catch(e){}
}
setTimeout(appMelden,2500);
window.addEventListener?.('online',()=>{
  if(!window.__svbcOut&&SVU?.id&&Date.now()-_avGemeldet>6*36e5)void appMelden();
});
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&Date.now()-_avGemeldet>6*36e5)appMelden(); });

/* ---------- Auswertung ---------- */
function avNr(b){
  const m=String(b||'').match(/^(?:beta-)?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/);
  return m?(+m[1]*10000 + +m[2])*10000 + Number(m[3]||0):null;
}
function avV(b){ const s=String(b||''); return /^beta-/.test(s)?'Beta '+s.slice(5):(/^\d+\.\d+$/.test(s)?'Beta '+s:s); }
function avStatus(info){
  const g=(info&&info.geraete)||[], cur=avNr(APP_BUILD);
  if(g.length){ const n=g[0], nr=avNr(n.build);
    if(nr==null||cur==null)return {k:'unb',build:null,g:n,t:'Webversion unbekannt'};
    const ok=nr>=cur;
    return {k:ok?'ok':'alt',build:n.build,g:n,t:avV(n.build)}; }
  if(info&&info.patch&&avNr(info.patch)!=null&&avNr(info.patch)<avNr('0.36'))return {k:'alt',build:null,g:null,t:'vor Beta 0.36',patch:info.patch};
  return {k:'unb',build:null,g:null,t:'noch keine Meldung'};
}
function avGeraetText(g){ if(!g)return ''; const m=g.app&&/^(Android|iOS)(?: ([1-9][0-9]{0,9}))?$/.exec(g.browser);
  if(m)return m[1]+' '+(m[2]?'Build '+m[2]:'· Build unbekannt');
  return [g.app?(g.adresse==='andere'?'App · Build unbekannt':'Web-App'):'Browser',g.plattform,AV_ADR_T[g.adresse]||''].filter(Boolean).join(' · '); }
function avZiel(u,info){
  const g=(info&&info.geraete)||[];
  if(g.length&&(g[0].adresse==='alt'||g[0].adresse==='neu'))return g[0].adresse;
  return (u.created_at&&String(u.created_at).slice(0,10)<AV_NEU_AB)?'alt':'neu';
}

let AV_DATA=null;
async function avLaden(){ const {data,error}=await SVB.sb.rpc('app_versionen'); if(error)throw error; AV_DATA=data||{}; return AV_DATA; }

async function avAdminVersionen(){
  const P=document.getElementById('panel-admin'); if(!P||!isAdmin())return;
  try{ await avLaden(); }catch(e){ console.warn('Versionen',e); return; }
  const rows=[...P.querySelectorAll('.urow[data-u]')]; if(!rows.length)return;
  let ok=0, alt=[], unb=[];
  rows.forEach(r=>{
    const id=r.dataset.u, u=SV_USERS.find(x=>x.id===id); if(!u)return;
    const S=avStatus(AV_DATA[id]); const st=r.querySelector('.st');
    if(u.active&&(u.pw_set||u.last_sign_in_at)){ if(S.k==='ok')ok++; else if(S.k==='alt')alt.push(u); else unb.push(u); }
    if(st&&!st.querySelector('.av-v')){
      const d=document.createElement('span'); d.className='av-v '+S.k;
      d.innerHTML=(S.k==='ok'?'✓ ':S.k==='alt'?'⚠️ ':'')+svEsc(S.t)+(S.g?' · '+svEsc(avGeraetText(S.g)):'');
      d.title=S.g?'zuletzt gemeldet '+svAgo(S.g.zuletzt):(S.patch?'Neuigkeiten zuletzt gelesen: '+avV(S.patch):'Dieses Gerät hat sich noch nicht gemeldet');
      st.appendChild(document.createElement('br')); st.appendChild(d);
    }
    const acts=r.querySelector('.acts');
    if(acts&&u.id!==SVU.id&&u.active&&(u.pw_set||u.last_sign_in_at)&&!acts.querySelector('[data-avupd]')){
      const b=document.createElement('button'); b.className='iconbtn'+(S.k==='ok'?'':' av-hin'); b.dataset.avupd=u.id; b.title='Update-Nachricht schicken'; b.innerHTML=SVI('send');
      b.onclick=()=>avUpdateFenster(u.id); acts.insertBefore(b,acts.firstChild);
    }
  });
  const head=P.querySelector('.adm-filter')||P.querySelector('.ulist'); if(!head)return;
  P.querySelectorAll('.av-sum').forEach(x=>x.remove());
  const d=document.createElement('div'); d.className='av-sum';
  const namen=l=>l.map(u=>svEsc(svFirst(u.name)||u.email)).join(', ');
  d.innerHTML=`<b>App-Versionen</b><span>Webstand <b>${svEsc(avV(APP_BUILD))}</b>. ${ok} ${ok===1?'Person ist':'Personen sind'} auf dem neuesten Stand.`
    +(alt.length?` Noch alt: ${namen(alt)}.`:'')+(unb.length?` Ohne vergleichbare Version: ${namen(unb)}.`:'')
    +`</span><small>Mit ${SVI('send').replace('<svg','<svg style="width:13px;height:13px;vertical-align:-2px"')} schickst du eine Update-Nachricht per WhatsApp, auf Wunsch mit Anmelde-Link.</small>`;
  head.before(d);
}
{ const _arV=svAdminRender; svAdminRender=async function(){ const r=await _arV.apply(this,arguments); try{ await avAdminVersionen(); }catch(e){ console.warn('Versionen',e); } return r; }; }

/* ---------- Update-Nachricht ---------- */
function avText(u,link,pwNeu){
  const fn=svFirst(u.name)||'du';
  return `Hallo ${fn}! In der SV/BSC Sportzentrale gibt es ein Update (${avV(APP_BUILD)}).\n\nMach die App einfach einmal ganz zu und öffne sie wieder, dann holt sie sich die neue Version von selbst. Wenn sie offen ist, reicht auch einmal nach unten ziehen.`
    +(link&&pwNeu?`\n\nFalls du dein Passwort nicht mehr weißt: Über diesen Link legst du ein neues fest und bist direkt drin. Tipp dir das Passwort selbst ein und schreib es dir auf:\n${link}\n\nDer Link ist nur für dich und gilt 3 Tage.`:link?`\n\nFalls du danach abgemeldet bist, tipp auf diesen Link, der meldet dich direkt an:\n${link}\n\nDer Link ist nur für dich und nur begrenzt gültig.`:'');
}
async function avUpdateFenster(id){
  const u=SV_USERS.find(x=>x.id===id); if(!u)return;
  const info=(AV_DATA||{})[id]||{}, S=avStatus(info), g=info.geraete||[];
  const st={ziel:avZiel(u,info),mitLink:true,links:{},neu:{},laedt:false};
  const M=svModal(`<div class="og-form av-f"><h2>📲 Update für ${svEsc(u.name||u.email)}</h2>
    <div class="av-stand ${S.k}"><b>${S.k==='ok'?'Webversion · Ist auf dem neuesten Stand':S.k==='alt'?'Webversion · Hat noch eine ältere Version':S.g?'Webversion unbekannt':'Noch keine Meldung von einem Gerät'}</b>
      <span>${g.length?g.slice(0,4).map(x=>`${svEsc(avV(x.build))} · ${svEsc(avGeraetText(x))} · ${svEsc(svAgo(x.zuletzt))}`).join('<br>')
        :(info.patch?'Neuigkeiten zuletzt gelesen in '+svEsc(avV(info.patch))+'. Geräte melden sich erst ab Beta 0.36.':'Geräte melden sich erst ab Beta 0.36.')}</span>
      ${info.push===undefined?'':`<span class="av-push">${info.push?'Web-Push registriert'+(S.k==='ok'?'':'. Bei älterem Webstand frühestens nach drei Tagen und höchstens alle 7 Tage eine Erinnerung')+(info.erinnert?' · letzte Erinnerung '+svEsc(svAgo(info.erinnert)):'')+'.':'Kein Web-Push registriert. Die native App wird separat geprüft.'}</span>`}</div>
    <label class="av-l">Wo hat ${svEsc(svFirst(u.name)||'die Person')} die App?</label>
    <div class="av-ziel">
      <label><input type="radio" name="avZ" value="alt"${st.ziel==='alt'?' checked':''}> <span><b>Alte Adresse</b><small>App vor dem 28.09. installiert</small></span></label>
      <label><input type="radio" name="avZ" value="neu"${st.ziel==='neu'?' checked':''}> <span><b>svbsc.kaderwerk.pro</b><small>ab dem 28.09. installiert</small></span></label>
    </div>
    <label class="av-chk"><input type="checkbox" id="avMitLink" checked> Anmelde-Link mitschicken, falls die App nach dem Update nach dem Passwort fragt</label>
    <textarea id="avTxt" rows="9" class="search" style="width:100%;height:auto;padding:12px;line-height:1.45"></textarea>
    <div class="btnrow" style="margin-top:12px">
      <a class="btn" id="avWa" href="#" target="_blank" rel="noopener">${SVI('chat')} Per WhatsApp</a>
      <button class="btn ghost" id="avCopy">${SVI('copy')} Text kopieren</button>
    </div>
    <p class="note small" style="margin-top:10px">WhatsApp öffnet sich mit dem fertigen Text, du wählst nur noch ${svEsc(svFirst(u.name)||'die Person')} aus. Auf dem iPhone öffnet der Link Safari: Ist die App dort nicht abgemeldet, reicht das Neustarten der App.</p>
  </div>`);
  M.querySelectorAll('.btn svg').forEach(s=>{ s.style.cssText='width:16px;height:16px;vertical-align:-3px;margin-right:4px'; });
  const T=M.querySelector('#avTxt'), WA=M.querySelector('#avWa'), CB=M.querySelector('#avMitLink');
  let eigen=false; T.addEventListener('input',()=>{ eigen=true; setWa(); });
  function setWa(){ WA.href='https://wa.me/?text='+encodeURIComponent(T.value); }
  function fuellen(){ if(eigen)return; const l=st.mitLink?st.links[st.ziel]:null; T.value=avText(u,l||(st.mitLink?'(Link wird erstellt …)':''),!!(l&&st.neu[st.ziel])); setWa(); }
  async function linkHolen(){
    if(!st.mitLink||st.links[st.ziel])return fuellen();
    const z=st.ziel; st.laedt=true; fuellen(); WA.classList.add('dis');
    try{ const r=await SVB.admin('link',{user_id:u.id,kind:'magiclink',app_url:AV_ADR[z]}); st.links[z]=r.link; st.neu[z]=r.art==='passwort_neu'; }
    catch(e){ kToast('⚠️ '+e.message); st.mitLink=false; CB.checked=false; }
    st.laedt=false; WA.classList.remove('dis'); if(st.ziel===z)fuellen();
  }
  M.querySelectorAll('input[name=avZ]').forEach(r=>r.onchange=()=>{ st.ziel=r.value; eigen=false; linkHolen(); });
  CB.onchange=()=>{ st.mitLink=CB.checked; eigen=false; linkHolen(); };
  WA.onclick=e=>{ if(st.laedt){ e.preventDefault(); kToast('Einen Moment, der Link wird noch erstellt'); } };
  M.querySelector('#avCopy').onclick=()=>{ if(st.laedt){ kToast('Einen Moment, der Link wird noch erstellt'); return; } kCopy(T.value); };
  linkHolen();
}

(function(){ try{ const s=document.createElement('style'); s.id='svm38css'; s.textContent=`
.av-v{display:inline-block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--ink3)}
.av-v.ok{color:#86efac}.av-v.alt{color:#fbbf24}
.iconbtn.av-hin{border-color:rgba(251,191,36,.55);color:#fbbf24}
.av-sum{display:flex;flex-direction:column;gap:4px;margin:4px 0 12px;padding:12px 14px;border-radius:14px;background:rgba(143,201,236,.08);border:1px solid rgba(143,201,236,.25);font-size:13.5px;line-height:1.45}
.av-sum small{color:var(--ink3);font-size:12px}
.av-f h2{margin:0 0 12px}
.av-stand{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:14px;background:var(--surface3,rgba(255,255,255,.05));font-size:13px;line-height:1.5;margin-bottom:14px}
.av-stand.ok b{color:#86efac}.av-stand.alt b{color:#fbbf24}
.av-stand span{color:var(--ink2)}
.av-stand .av-push{color:var(--ink3);font-size:12px}
.av-l{display:block;font-weight:700;font-size:13px;margin:0 0 8px}
.av-ziel{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.av-ziel label{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:12px;border:1px solid var(--line);cursor:pointer}
.av-ziel label span{display:flex;flex-direction:column;gap:2px;font-size:13px}.av-ziel small{color:var(--ink3);font-size:11.5px}
.av-chk{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin-bottom:10px;line-height:1.4}
.btn.dis{opacity:.55}
@media (max-width:520px){.av-ziel{grid-template-columns:1fr}}
`; document.head.appendChild(s); }catch(e){} })();

/* =====================================================================
   SV/BSC Scout · Runde 20: „Was ist neu“: Update-Fenster & Patch-Historie
   - Nach jedem Update ein Pop-up: das Wichtigste in Kürze → „OK“ oder „Mehr erfahren“ (ganze Historie)
   - Jederzeit erreichbar: Seitenleiste / „Mehr“ / Mein Konto → „Was ist neu“
   - Gesehen wird je Nutzer gespeichert (geräteübergreifend), neue Nutzer bekommen nach der Einführung kein Update-Fenster
   - NEUE VERSION: oben in SV_PATCHES eintragen (id eindeutig, neueste zuerst). Mehr ist nicht nötig
   Sichtbarkeit je Punkt: r:'team' (ohne Gäste) · r:'scout' · r:'admin' · ohne r = alle
   ===================================================================== */
const SV_PATCHES=[
  {id:'0.99.989',v:'0.99.989',datum:'2026-12-30',titel:'B-Jugend',kurz:'Spieleranfragen aus Mitteilungen',punkte:[{t:'Eine geschlossene Jugendfreigabe öffnet sich beim Neuladen nicht erneut. Ein neuerer Hinweis bleibt erhalten.'}]},
  {id:'0.99.988',v:'0.99.988',datum:'2026-12-30',titel:'Live-Puls',kurz:'Sensor erneut verbinden',punkte:[{t:'Eine offene Bluetooth-Auswahl aus dem vorherigen Konto blockiert die nächste Verbindung nicht mehr.'}]},
  {id:'0.99.986',v:'0.99.986',datum:'2026-12-30',titel:'Verträge',kurz:'Kontowechsel abgesichert',punkte:[{t:'Nach einem Konto- oder Rechtewechsel bleiben alte Vertrags- und Rechnungsdaten ausgeblendet.'}]},
  {id:'0.99.985',v:'0.99.985',datum:'2026-12-30',titel:'Nutzer & Rollen',kurz:'Schneller zum Team',punkte:[{t:'Die Kontensuche steht vor dem Einladungsformular. Offene Einladungen, Rollen und Datenprüfung findest du im Menü oben rechts.'}]},
  {id:'0.99.984',v:'0.99.984',datum:'2026-12-30',titel:'Mitteilungen',kurz:'Direkt zur gewählten Anfrage',punkte:[{t:'Wenn du eine Mitteilung öffnest, bleibt die gewählte Anfrage im Vordergrund. Ältere Hinweise laden sich nicht mehr darüber.'}]},
  {id:'0.99.983',v:'0.99.983',datum:'2026-12-30',titel:'Live-Puls',kurz:'Sensor nach dem Entsperren',punkte:[{t:'Bleibt die Pulsanzeige geöffnet, versucht die App nach dem Entsperren, deinen Bluetooth-Sensor wieder zu verbinden. Während der Sperre entsteht eine Messlücke.'}]},
  {id:'0.99.981',v:'0.99.981',datum:'2026-12-30',titel:'Live-Puls',kurz:'Sensor beim Kontowechsel trennen',punkte:[{t:'Wenn du das Konto wechselst, stoppt die bisherige Bluetooth-Pulsanzeige. Wähle den Sensor im neuen Konto erneut aus.'}]},
  {id:'0.99.980',v:'0.99.980',datum:'2026-12-30',titel:'Run Club',kurz:'GPS nach dem Entsperren',punkte:[{t:'Free Run und Laufchallenge speichern nachgelieferte GPS-Punkte gebündelt. Das entlastet dein Handy beim Entsperren.'}]},
  {id:'0.99.979',v:'0.99.979',datum:'2026-12-29',titel:'Start und Training',kurz:'Schneller zur richtigen Ansicht',punkte:[{t:'Die App prüft Updates beim Start. Spätere Updates unterbrechen das offene Menü nicht.'},{t:'Bei einer Trainingsanfrage siehst du Termin und Antwortmöglichkeiten direkt.'},{t:'Als Erwachsener kannst du deine letzten 100 freien Läufe privat im Konto sichern. Du entscheidest, ob du das möchtest.'}]},
  {id:'0.99.978',v:'0.99.978',datum:'2026-12-29',titel:'Helfersuche',kurz:'Lädt schneller',punkte:[{t:'Die Helfersuche öffnet jetzt auch für Trainer und Planer sofort.'}]},
  {id:'0.99.977',v:'0.99.977',datum:'2026-12-29',titel:'Kalender',kurz:'Lädt schneller',punkte:[{t:'Kalender, Helfersuche und Mannschaftsseite öffnen deutlich schneller.'},{t:'Hast du für deine Tagesübersicht eine eigene Uhrzeit gewählt, gilt sie jetzt wieder.'}]},
  {id:'0.99.975',v:'0.99.975',datum:'2026-12-29',titel:'Mörlini',kurz:'Dein Unikat',punkte:[{t:'Ziehst du in der Jugendrunde ein Unikat, siehst du es direkt beim Öffnen des Tagespacks. Im Mörlini kannst du es jederzeit wieder ansehen.'}]},
  {id:'0.99.974',v:'0.99.974',datum:'2026-12-29',titel:'696 Run Club',kurz:'Woche, Duelle & Mörlini',punkte:[{t:'Tippe auf eine Disziplin für die Rangliste. Grün zeigt einen sichtbaren Lauf. Mit ≈ markierte Kilometer sind vorläufig. Deine Sichtbarkeit gilt auf allen Geräten.'}]},
  {id:'0.99.973',v:'0.99.973',datum:'2026-12-29',titel:'696 Run Club',kurz:'Laufprofile',punkte:[{t:'Tippe auf ein Bild im Podest oder in der Tabelle, um Kilometer, Platz und Gold zu sehen. Das geht auch bei freiwillig sichtbaren Läufern im Mannschaftsziel.'}]},
  {id:'0.99.972',v:'0.99.972',datum:'2026-12-29',titel:'696 Run Club · Alles in einem Feed',kurz:'Der Feed zeigt jetzt alles zusammen, das Neueste zuerst.',punkte:[{r:'team',t:'„Alle“ zeigt Läufe, anderen Sport, Fotos, Beiträge, Schätze, Duelle und Karten in einer Liste.'},{r:'team',t:'Nur Bilder und geteilte Beiträge findest du unter „Fotos“.'}]},
  {id:'0.99.971',v:'0.99.971',datum:'2026-12-29',titel:'696 Run Club',kurz:'Euer Mannschaftsziel',punkte:[{t:'Eure gemeinsamen Kilometer und die Reststrecke stehen direkt über dem Podest. Die Spielleitung kann im Challenge-Feed mit Emojis anfeuern, ohne selbst mitzuspielen.'}]},
  {id:'0.99.970',v:'0.99.970',datum:'2026-12-29',titel:'696 Run Club',kurz:'Sonderkarten',punkte:[{t:'Sonderkarten von vor dem Start gelten jetzt bis Sonntag, 3. Januar, 23:59 Uhr. Karten aus der Runde behalten fünf Tage.'},{t:'Beim Aktivieren und beim Eintragen per Screenshot steht jetzt, für welchen Lauf deine Karte gilt.'}]},
  {id:'0.99.969',v:'0.99.969',datum:'2026-12-29',titel:'696 Run Club',kurz:'Jugend-Stoppuhr',punkte:[{t:'Die Jugend-Stoppuhr merkt sich nach dem Stoppen auch die eingetragene Strecke, wenn du in derselben Sitzung neu lädst.'}]},
  {id:'0.99.968',v:'0.99.968',datum:'2026-12-29',titel:'696 Run Club',kurz:'Free Run',punkte:[{t:'Im Free Run siehst du bis zum ersten Standort das Laufmotiv. Sobald dein Standort feststeht, erscheint die Karte.'}]},
  {id:'0.99.967',v:'0.99.967',datum:'2026-12-29',titel:'696 Run Club',kurz:'Laufkarte',punkte:[{t:'Die Laufkarte zeigt schwachen Empfang direkt am Statuspunkt. Konkrete Standortfehler bleiben sichtbar und das aktuelle Tempo erscheint erst wieder mit gutem Empfang.'}]},
  {id:'0.99.966',v:'0.99.966',datum:'2026-12-29',titel:'696 Run Club',kurz:'GPS-Empfang',punkte:[{t:'Bei GPS-Lücken zeigt dir die Laufkarte den letzten Empfang. Eine Lücke allein beendet deinen Lauf nicht mehr.'}]},
  {id:'0.99.965',v:'0.99.965',datum:'2026-12-29',titel:'Direkt zur Anfrage',kurz:'Mitteilungen',punkte:[{t:'Mitteilungen öffnen die Trainingsfrage, die Spielerfreigabe oder die Laufprüfung direkt. Während du entscheidest, wartet das Update.'}]},
  {id:'0.99.964',v:'0.99.964',datum:'2026-12-29',titel:'696 Run Club',kurz:'Laufaufzeichnung',punkte:[{t:'Mit der neuen iPhone-Version sichert der Run Club Messpunkte direkt auf dem Gerät, bis dein Lauf sie übernommen hat.'}]},
  {id:'0.99.963',v:'0.99.963',datum:'2026-12-29',titel:'696 Run Club',kurz:'GPS beim Laufen',punkte:[{t:'Nach dem Entsperren prüft der Run Club auf dem iPhone den GPS-Empfang und sucht bei Ausfällen erneut nach deinem Standort.'}]},
  {id:'0.99.962',v:'0.99.962',datum:'2026-12-29',titel:'696 Run Club',kurz:'Unikate',punkte:[{t:'Im Mörlini haben alle zehn Unikate von Anfang an ihren Platz. Unentdeckte Motive bleiben geheim.'}]},
  {id:'0.99.961',v:'0.99.961',datum:'2026-12-29',titel:'696 Run Club',kurz:'Deine Sammlung',punkte:[{t:'Die Squad-Vorschau zeigt freie Plätze statt Ranglistenspielern. Mörlini füllt freie Plätze mit archivierten Karten. Von der Laufuhr kommst du direkt zurück zum Tisch.'}]},
  {id:'0.99.960',v:'0.99.960',datum:'2026-12-29',titel:'696 Run Club',kurz:'Einstieg beim App-Start',punkte:[{t:'Der Run Club lädt den Einstieg automatisch nach, wenn die App deine Rolle erst während des Starts erkennt.'}]},
  {id:'0.99.959',v:'0.99.959',datum:'2026-12-29',titel:'696 Run Club',kurz:'Direkter Einstieg',punkte:[{t:'Der 696 Run Club öffnet sich über Heute auch dann, wenn der Kilometerstand fehlt oder später eintrifft.'}]},
  {id:'0.99.958',v:'0.99.958',datum:'2026-12-29',titel:'696 Run Club',kurz:'Laufchallenge',punkte:[{t:'Im Run Club steht auch bei älteren Trophäen, Rückblicken und geteilten Ergebnissen der Name Laufchallenge.'}]},
  {id:'0.99.957',v:'0.99.957',datum:'2026-12-29',titel:'Health',kurz:'Schritte erneut abrufen',punkte:[{t:'Wenn der Tracker nicht antwortet, kannst du den Schritt-Abruf erneut starten. Beim Wechsel in den Hintergrund verschwinden die bisherigen Schrittwerte.'}]},
  {id:'0.99.956',v:'0.99.956',datum:'2026-12-29',titel:'Health',kurz:'Schrittübersicht beim Kontowechsel',punkte:[{t:'Bei einem Kontowechsel in einem anderen Tab verschwindet auch die Schrittübersicht. Verspätete Messwerte bleiben ausgeblendet.'}]},
  {id:'0.99.955',v:'0.99.955',datum:'2026-12-29',titel:'Verwaltung',kurz:'Partner und Hinweise',punkte:[{t:'Die Partnerverwaltung zeigt nur verfügbare Aufgaben und relevante Filter. Die Leitung sieht beim Nachladen die aktuelle Anzahl der Hinweise.'}]},
  {id:'0.99.954',v:'0.99.954',datum:'2026-12-29',titel:'Spielerfreigaben',kurz:'Anfragen',punkte:[{t:'Bei Jugendanfragen bleibt deine Auswahl bis zur Entscheidung erhalten. Nach einem Kontowechsel verwirft die Kaderverwaltung verspätete Namensantworten.'}]},
  {id:'0.99.953',v:'0.99.953',datum:'2026-12-29',titel:'Run Club',kurz:'Uhrenimport',punkte:[{t:'Beim Uhrenimport siehst du vorab, welche Aufnahmen sich überschneiden. Direkt aufeinanderfolgende Läufe kannst du gemeinsam auswählen.'}]},
  {id:'0.99.952',v:'0.99.952',datum:'2026-12-29',titel:'Health und Fit-Inn',kurz:'Pulssensor und Schlaf',punkte:[{t:'Im Training siehst du, ob dein Sensor noch koppelt oder schon verbunden ist. Die Schlafphasen stehen übersichtlich nebeneinander.'}]},
  {id:'0.99.951',v:'0.99.951',datum:'2026-12-29',titel:'Run Club',kurz:'Squad',punkte:[{t:'Nach einem Kontowechsel lassen sich alte Squad-Karten nicht mehr für das neue Profil einsetzen.'}]},
  {id:'0.99.950',v:'0.99.950',datum:'2026-12-29',titel:'Run Club',kurz:'Squad',punkte:[{t:'Beim Spielerwechsel wartet die Karte auf die Bestätigung. Bei Verbindungsfehlern kannst du es erneut versuchen.'}]},
  {id:'0.99.949',v:'0.99.949',datum:'2026-12-29',titel:'Health',kurz:'Kontowechsel',punkte:[{t:'Bei Abmeldung oder Kontowechsel in einem anderen Browserfenster schließt sich die bisherige Health-Ansicht. Auch verspätete Messungen bleiben ausgeblendet.'}]},
  {id:'0.99.948',v:'0.99.948',datum:'2026-12-29',titel:'Fit-Inn',kurz:'Kalender',punkte:[{t:'Bestätigte Athletikkurse enthalten beim Kalenderexport die vollständige Adresse. Mit der neuen iPhone-Version ab iOS 17 kannst du den Termin direkt im Apple-Kalender prüfen und speichern.'}]},
  {id:'0.99.947',v:'0.99.947',datum:'2026-12-29',titel:'Run Club',kurz:'Squad',punkte:[{t:'Bei Ladeproblemen kannst du dein Squad direkt erneut abrufen. Die Spielleitung sieht in der Vorschau Karten aus der freigegebenen Rangliste.'}]},
  {id:'0.99.945',v:'0.99.945',datum:'2026-12-29',titel:'Teamtreff',kurz:'Kommentare',punkte:[{t:'Im Teamtreff öffnest du die Antworten über die Kommentarzahl. Beim Reagieren bleibt dein angefangener Kommentar erhalten.'}]},
  {id:'0.99.944',v:'0.99.944',datum:'2026-12-29',titel:'Spielerzugang',kurz:'Freigabe',punkte:[{t:'Wenn du zur offenen Anfrage zurückkehrst, prüft die App automatisch, ob dein Jugendtrainer dich bestätigt hat. Danach kannst du die Elternunterschrift öffnen.'}]},
  {id:'0.99.943',v:'0.99.943',datum:'2026-12-29',titel:'Spielerzugang',kurz:'Zugang wechseln',punkte:[{t:'Beim Wechsel von der B-Jugend zu einem anderen Zugang werden die vorherige Mannschaft und Formulardaten zurückgesetzt.'}]},
  {id:'0.99.942',v:'0.99.942',datum:'2026-12-29',titel:'Spielerzugang',kurz:'Mannschaft wählen',punkte:[{t:'Bei der Spieleranmeldung wählst du direkt zwischen Senioren und B-Jugend. Die Jugendanfrage geht an den Trainer.'}]},
  {id:'0.99.941',v:'0.99.941',datum:'2026-12-29',titel:'Vereins-App',kurz:'Installation',punkte:[{t:'Der Vereinslink führt zur App für iPhone oder Android. Die Anmeldung findet in der App statt.'}]},
  {id:'0.99.940',v:'0.99.940',datum:'2026-12-29',titel:'Kabine',kurz:'Mannschaftskasse',punkte:[{t:'Mörlini bleibt auch ohne Karten auf dem Tisch. Run und Pump Club markieren freie Kartenplätze. Die Kabine prüft Kassenrechte beim Laden und Exportieren.'}]},
  {id:'0.99.939',v:'0.99.939',datum:'2026-12-29',titel:'Orga',kurz:'Termine und Geburtstage',punkte:[{t:'Die Geburtstagsvorschau zählt nur Personen mit Geburtstag am selben Tag. Die Leitung sieht heutige Geburtstage auch neben dem nächsten Termin.'}]},
  {id:'0.99.938',v:'0.99.938',datum:'2026-12-29',titel:'Mitteilungen',kurz:'Spielerfreigaben',punkte:[{t:'Wenn du mehrere Anfragen in einer Mitteilung hast, öffnet sich die ausgewählte Anfrage. Schließt du die Übersicht beim Laden, bleibt sie geschlossen.'}]},
  {id:'0.99.937',v:'0.99.937',datum:'2026-12-29',titel:'Pump Club',kurz:'Satzvergleich',punkte:[{t:'Im Pump Club siehst du beim Bearbeiten eines Satzes die letzten passenden Wiederholungen und das Gewicht. Auch nach dem Übernehmen eines Entwurfs bleibt der Vergleich sichtbar.'}]},
  {id:'0.99.936',v:'0.99.936',datum:'2026-12-29',titel:'Health und Partner',kurz:'Messwerte und Rechnungen',punkte:[{t:'Health unterscheidet bei Puls und SpO₂ zwischen fehlenden, abgelaufenen und nicht abrufbaren Messwerten. Bei Rechnungen siehst du den aktuellen Versand- und Zahlungsstatus.'}]},
  {id:'0.99.935',v:'0.99.935',datum:'2026-12-29',titel:'Run Club',kurz:'Rangliste',punkte:[{t:'In der Laufchallenge steht die Rangliste direkt unter dem Laufstart. Wertung und Zeitraum wählst du neben der Überschrift.'}]},
  {id:'0.99.934',v:'0.99.934',datum:'2026-12-29',titel:'Partner',kurz:'Verträge',punkte:[{t:'In der Vertragsablage siehst du offene Unterschriften, Beträge und Zahlungen zuerst. Die Details zu Unterschriften und Laufzeit kannst du aufklappen.'}]},
  {id:'0.99.933',v:'0.99.933',datum:'2026-12-29',titel:'B-Jugend',kurz:'Status der Anfrage',punkte:[{t:'Bleibt nach einer Entscheidung zur B-Jugend die Rückmeldung aus, kannst du den Status prüfen, ohne die Entscheidung erneut zu senden.'}]},
  {id:'0.99.932',v:'0.99.932',datum:'2026-12-29',titel:'Health',kurz:'Zurück zum Ring',punkte:[{t:'Nach dem Schließen der Health-Details im Browser geht es direkt am gewählten Ring weiter. Auf der Detailseite reicht ein Zurück-Button.'}]},
  {id:'0.99.931',v:'0.99.931',datum:'2026-12-29',titel:'Pump Club',kurz:'Trainingsverlauf',punkte:[{t:'Fehlen Gewichte für den Vergleich, zeigt dein Trainingsbuch die Wiederholungen im Verlauf. Doppelte Satznummern werden nicht mehr mitgezählt und du kannst die Daten neu laden.'}]},
  {id:'0.99.930',v:'0.99.930',datum:'2026-12-29',titel:'Run Club',kurz:'Meine Packs',punkte:[{t:'Bei mehreren Packs siehst du beim Wischen, welches Pack gerade vor dir liegt. Am Computer kannst du auch mit den Pfeiltasten blättern.'}]},
  {id:'0.99.929',v:'0.99.929',datum:'2026-12-29',titel:'Mitteilungen',kurz:'Direkt zur passenden Aktion',punkte:[{t:'Mitteilungen zeigen den Betreff und die passende Aktion deutlicher. Nach einem Kontowechsel bleiben alte Ziele geschlossen.'}]},
  {id:'0.99.928',v:'0.99.928',datum:'2026-12-29',titel:'Orga',kurz:'Neuigkeiten im Blick',punkte:[{t:'Gelesene Neuigkeiten bleiben auch bei verzögerten Antworten aus der Orga-Vorschau und ihrem Zähler verschwunden.'}]},
  {id:'0.99.927',v:'0.99.927',datum:'2026-12-29',titel:'Health und Partner',kurz:'Live-Puls und Kontowechsel',punkte:[{t:'Health meldet einen ausgefallenen Pulssensor nach der Rückkehr in die App. Die Partnerzentrale trennt geladene Daten beim Kontowechsel.'}]},
  {id:'0.99.926',v:'0.99.926',datum:'2026-12-29',titel:'Pump Club',kurz:'Mehr Trainingstage auf einen Blick',punkte:[{t:'Im Pump Club siehst du einzelne Sätze direkt im Trainingsverlauf. Weitere Satzdetails kannst du aufklappen.'}]},
  {id:'0.99.925',v:'0.99.925',datum:'2026-12-29',titel:'B-Jugend',kurz:'Anfragen sicher bestätigen',punkte:[{t:'Bei einer unklaren Rückmeldung prüfst du den aktuellen Status, ohne deine Entscheidung erneut zu senden.'}]},
  {id:'0.99.924',v:'0.99.924',datum:'2026-12-29',titel:'Health',kurz:'Deine Schlafdauer auf einen Blick',punkte:[{t:'Auch ohne verlässliche Schlafphasen siehst du die gemessene Dauer der ausgewählten Nacht.'}]},
  {id:'0.99.923',v:'0.99.923',datum:'2026-12-29',titel:'696 Run Club',kurz:'Wer ist gerade unterwegs?',punkte:[{t:'Wer seinen Lauf teilt, erscheint mit Kurzname in der Live-Leiste. Bei Verbindungsproblemen verschwinden veraltete Angaben.'}]},
  {id:'0.99.922',v:'0.99.922',datum:'2026-12-29',titel:'696 Pump Club',kurz:'Deine letzten acht Trainingstage',punkte:[{t:'Wähle im Verlauf eine Übung. Die Kurve zeigt dein höchstes Gewicht pro Tag oder die Wiederholungen bei Übungen ohne Gewicht.'}]},
  {id:'0.99.921',v:'0.99.921',datum:'2026-12-29',titel:'Vereinsfinanzen',kurz:'Zahlungen vor dem Speichern prüfen',punkte:[{t:'Der Zahlungsplan zeigt Termine und Gesamtbetrag. Bleibt die Bestätigung aus, kannst du zuerst den aktuellen Stand neu laden.'}]},
  {id:'0.99.920',v:'0.99.920',datum:'2026-12-29',titel:'Run Club und Health',kurz:'Uhr und Handy vergleichen',punkte:[{t:'Bei überlappenden Läufen siehst du Quelle, Zeit und Wertung im Vergleich. In Health erkennst du, wenn die Wochenwerte nach einer Zeitüberschreitung noch vom letzten Abruf stammen.'}]},
  {id:'0.99.919',v:'0.99.919',datum:'2026-12-29',titel:'Training und Mörlini',kurz:'Direkt neu laden',punkte:[{t:'Wenn die Verbindung abbricht, kannst du dein Album und den Übungsverlauf direkt neu laden. Beim Übungswechsel bleiben die Werte der ausgewählten Übung im Blick.'}]},
  {id:'0.99.918',v:'0.99.918',datum:'2026-12-28',titel:'Dein Schreibtisch',kurz:'Mörlini, Packs und Laufuhr',punkte:[{t:'Tippe auf die Uhr für deine Laufwerte. Deine Packs und spielbaren Karten liegen neben dem Album.'},{t:'Der Feed zeigt geteilte Fotos. Deine Prüfungen findest du unter Meine.'}]},
  {id:'0.99.917',v:'0.99.917',datum:'2026-12-28',titel:'Mörlini im Profil',kurz:'Deine Bomber-Sammlung',punkte:[{t:'Öffne dein Album im Spielerprofil. Auch deine regulären Bomber-Motive aus gültigen Run-Club-Packs findest du dort.'}]},
  {id:'0.99.916',v:'0.99.916',datum:'2026-12-28',titel:'Mörlini',kurz:'Dein Album bleibt beim Teamwechsel',punkte:[{t:'Die Jugend sammelt Bomber-Motive ohne Spielernamen und Fotos.'},{t:'Öffne dein Fit-Inn-Pack mit drei Karten. Booster erhöhen dein persönliches Level. Für die Laufprämie zählt nur Run-Club-Gold.'}]},
  {id:'0.99.915',v:'0.99.915',datum:'2026-12-28',titel:'696 Run Club',kurz:'Mörlini · Dein Stickeralbum',punkte:[{t:'In deinem Pack kann eine von zehn Einzelkarten stecken. Im Album kannst du sie neigen und die Folie im Licht betrachten.'},{t:'Die Unikate zählen nur für deine Sammlung. Sie verändern weder Gold noch Rang.'}]},
  {id:'0.99.914',v:'0.99.914',datum:'2026-12-28',titel:'Orga',kurz:'Deine Aufgaben zuerst',punkte:[{t:'Deine dringenden Aufgaben und Fristen der nächsten sieben Tage stehen vor weiteren Teamfristen.'},{t:'Bei einer automatischen Aktualisierung bleibt der ausgewählte Geburtstag oder Termin im Kalender im Fokus.'}]},
  {id:'0.99.913',v:'0.99.913',datum:'2026-12-28',titel:'Jugend und Orga',kurz:'Anfragen nacheinander bearbeiten',punkte:[{t:'Nach einer Freigabe kannst du direkt zur nächsten Anfrage wechseln. Bei einer Verbindungsstörung prüfst du zuerst, ob die Entscheidung gespeichert wurde.'},{t:'Wird die letzte Meldung auf einem anderen Gerät gelesen, bleibt die Übersicht mit der Tastatur bedienbar.'}]},
  {id:'0.99.912',v:'0.99.912',datum:'2026-12-28',titel:'Run Club und Health',kurz:'GPS-Lücken und Live-Puls',punkte:[{t:'Im Free Run siehst du nach einem GPS-Ausfall auch dann einen Hinweis, wenn die geschätzte Strecke kürzer als 50 Meter ist.'},{t:'Bei einer Signalpause blendet die App veraltete Pulswerte und Zonen aus.'}]},
  {id:'0.99.911',v:'0.99.911',datum:'2026-12-28',titel:'Fit-Inn',kurz:'Dein Kurs auf einen Blick',punkte:[{t:'Nach der Einweisung siehst du direkt, ob du einen Platz im Athletikkurs hast oder auf der Warteliste stehst.'},{t:'Beim Kontowechsel schließen sich offene Fit-Inn-Fenster.'}]},
  {id:'0.99.910',v:'0.99.910',datum:'2026-12-28',titel:'Health und Run Club',kurz:'Messwerte einzeln freigeben',punkte:[{t:'Du kannst den Puls in Health Connect freigeben, während andere Werte noch laden.'},{t:'Bei einem Kontowechsel bleibt das Sammelalbum des vorherigen Kontos geschlossen.'},{r:'admin',t:'Abgelaufene Hinweise verschwinden auch beim ersten Tipp nach einer längeren Pause.'}]},
  {id:'0.99.909',v:'0.99.909',datum:'2026-12-28',titel:'696 Run Club',kurz:'Silvester-Pack',punkte:[{t:'Hol dir das exklusive Silvester-Pack. Laufe am 31.12. mindestens 6,9 km in einem einzigen bestätigten Challenge-Lauf.'},{t:'Dein Startpack findest du jetzt direkt im Squad. Health prüft Schlaf- und Wachzeiten auch bei Zeitumstellungen.'}]},
  {id:'0.99.908',v:'0.99.908',datum:'2026-12-28',titel:'Run Club, Health und Orga',kurz:'Schneller zur Clubübersicht',punkte:[{t:'Die Rangliste erscheint schon, während der Teamfeed lädt. Beendete Läufe findest du unter „Laufen“.'},{t:'Health zeigt an, wenn nur die Schlafdauer vorliegt. Einen Pulsgurt kannst du nach einem Verbindungsfehler erneut koppeln.'},{t:'Die Leitung öffnet Anfragen direkt aus der Mitteilung. Die Kontaktliste berücksichtigt die aktuelle Mannschaft und trennt Jugend und Senioren.'}]},
  {id:'0.99.907',v:'0.99.907',datum:'2026-12-28',titel:'Fit-Inn',kurz:'Social Pump',punkte:[{t:'Tippe auf die Initialen in deiner Runde. Name und Trainingsziel haben jetzt auch auf kleinen Handys Platz.'}]},
  {id:'0.99.906',v:'0.99.906',datum:'2026-12-28',titel:'696 Run Club',kurz:'Laufprofile in der Rangliste',punkte:[{t:'Tippe auf ein Profilbild in der Rangliste. Das Laufprofil öffnet sich über der Menüleiste.'}]},
  {id:'0.99.905',v:'0.99.905',datum:'2026-12-28',titel:'Mitteilungen',kurz:'Zurück in der App',punkte:[{t:'Die Anleitung erkennt beim Zurückwechseln, ob Mitteilungen jetzt aktiv sind.'}]},
  {id:'0.99.904',v:'0.99.904',datum:'2026-12-28',titel:'Mitteilungen',kurz:'Ein Hinweis reicht',punkte:[{t:'Auch nach einer früheren Einrichtung erscheint die Erinnerung höchstens einmal pro Woche.'}]},
  {id:'0.99.903',v:'0.99.903',datum:'2026-12-28',titel:'Mitteilungen',kurz:'Bleib am Ball',punkte:[{t:'Sind Mitteilungen auf diesem Gerät aus, zeigt dir die App höchstens einmal pro Woche, wie du sie einschaltest.'}]},
  {id:'0.99.902',v:'0.99.902',datum:'2026-12-28',titel:'696 Run Club',kurz:'GPS beim Laufende',punkte:[{t:'Beim Stoppen sortiert die App nachgereichte GPS-Punkte. Es zählt, wann dein Handy sie gemessen hat.'}]},
  {id:'0.99.901',v:'0.99.901',datum:'2026-12-28',titel:'696 Run Club',kurz:'Dein Puls nach dem Lauf',punkte:[{t:'Öffne nach dem Speichern „Lauf ansehen“. Dort siehst du die gemessene Pulszeit und mit deiner HFmax die Zeit pro Zone.'},{t:'Die Auswertung bleibt bis zum Schließen oder zum nächsten Lauf verfügbar. Messlücken zählen nicht mit.'}]},
  {id:'0.99.900',v:'0.99.900',datum:'2026-12-28',titel:'696 Run Club',kurz:'Wochenziel und Selfies',punkte:[{t:'Auf den letzten 100 Metern zeigt Free Run, wie weit es noch bis zum Wochenziel ist.'},{t:'Erwachsene können gespeicherte GPS-Läufe aufklappen und später ein 696 Selfie mit ihren Laufwerten erstellen. Die Streckenlinie gibt es direkt nach dem Lauf.'}]},
  {id:'0.99.899',v:'0.99.899',datum:'2026-12-28',titel:'696 Run Club',kurz:'Dein Tempo pro Kilometer',punkte:[{t:'Vergleiche deine Kilometerzeiten direkt im Free-Run-Verlauf. Bei fehlenden Kilometermarken bleibt die Abschnittszeit in der Challenge offen.'},{t:'Kurz vor der 5- und 10-km-Marke zeigen Laufansicht und Selfie die Strecke metergenau an.'}]},
  {id:'0.99.898',v:'0.99.898',datum:'2026-12-28',titel:'696 Run Club',kurz:'Bestzeiten und Saisonrückblick',punkte:[{t:'Die Pace zählt ab fünf Kilometern. Fehlerhafte Zwischenzeiten werden bei der Zeitwertung aussortiert.'},{t:'Deinen Rückblick kannst du auch bei schwacher Verbindung als Bild speichern.'}]},
  {id:'0.99.897',v:'0.99.897',datum:'2026-12-28',titel:'Ruhigere Live-Karte',kurz:'Ein einzelner GPS-Ausreißer verschiebt deine Karte nicht mehr.',punkte:[{t:'Im Querformat bleiben die Laufwerte und die rote Stopptaste neben den Challenge-Optionen erreichbar.'},{t:'Im Free Run steht dein Live-Puls direkt bei den Laufwerten.'}]},
  {id:'0.99.896',v:'0.99.896',datum:'2026-12-28',titel:'Deine Strecke im Bild',kurz:'Einzelne GPS-Ausreißer verkleinern die Linie auf deinem Selfie nicht mehr.',punkte:[{t:'Die private Laufprüfung markiert Unterbrechungen der GPS-Spur.'}]},
  {id:'0.99.895',v:'0.99.895',datum:'2026-12-28',titel:'Laufkarten direkt einsetzen',kurz:'Die Kartenhand reagiert auch kurz nach dem Start.',punkte:[{t:'Auf kleinen Bildschirmen bleibt der Knopf zum Öffnen des Vorfreude-Packs sichtbar.'}]},
  {id:'0.99.894',v:'0.99.894',datum:'2026-12-28',titel:'696 Run Club',kurz:'Strecke im Blick',punkte:[{t:'Lädt die Ortskarte zu lange, siehst du die GPS-Spur. Beim Wechsel bleibt die Streckenübersicht erhalten.'}]},
  {id:'0.99.893',v:'0.99.893',datum:'2026-12-28',titel:'Free Run',kurz:'GPS-Lücken im Blick',punkte:[{t:'Im Ziel und im Verlauf siehst du, wie GPS-Lücken zählen und wann die Messung für eine Bestzeit nicht ausreicht.'}]},
  {id:'0.99.892',v:'0.99.892',datum:'2026-12-28',titel:'696 Selfie',kurz:'Mehr Kontrolle beim Posten',punkte:[{t:'Wenn du während der Bildaufbereitung die Vorschau schließt oder die Verbindung verlierst, startet kein Upload. Nach einem Netzausfall kannst du erneut auf Posten tippen.'}]},
  {id:'0.99.891',v:'0.99.891',datum:'2026-12-28',titel:'696 Run Club',kurz:'Knappe Platzierungen',punkte:[{t:'Bei gleichem Gold zeigt die Tabelle die entscheidenden Laufmeter. Geteilte Plätze haben dieselbe Medaillenfarbe.'}]},
