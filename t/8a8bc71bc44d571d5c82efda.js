}
{ const _arD=svAdminRender; svAdminRender=async function(){ const r=await _arD.apply(this,arguments); try{ await ogDriveKarte(document.getElementById('panel-admin')); }catch(e){ console.warn('Drive-Karte',e); } return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm33css'; s.textContent="/* 0.31 · Aufgaben & Checklisten: groß, klar, zum Abhaken wie eine Einkaufsliste */\n#panel-orga{max-width:760px;}\n.og-kopf{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 14px;}\n.og-kopf h2{margin:0;font-family:var(--disp);font-size:30px;letter-spacing:.01em;}\n.og-kopf p{margin:4px 0 0;color:var(--ink2);font-size:15.5px;max-width:48ch;}\n.og-neu{min-height:48px;font-size:16px;}\n.og-meine{display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;margin:0 0 14px;border-radius:var(--r-lg);border:1px solid rgba(34,197,94,.35);background:rgba(34,197,94,.1);color:var(--ink);font-size:17px;text-align:left;cursor:pointer;}\n.og-meine span{font-size:24px;} .og-meine b{flex:1;} .og-meine i svg{width:18px;height:18px;}\n.og-karten{display:flex;flex-direction:column;gap:10px;}\n.og-karte{display:flex;align-items:center;gap:14px;width:100%;padding:16px;border-radius:var(--r-lg);border:1px solid var(--line);background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;transition:transform .15s var(--ease),border-color .15s;}\n.og-karte:hover{border-color:rgba(91,155,255,.4);} .og-karte:active{transform:scale(.985);}\n.og-karte.fertig{opacity:.75;}\n.og-em{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:26px;background:var(--surface2);}\n.og-em.gross{width:60px;height:60px;font-size:34px;border-radius:18px;}\n.og-kt{overflow-wrap:anywhere;hyphens:auto;flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;}\n.og-kt b{font-size:17.5px;line-height:1.25;}\n.og-kt small{font-size:14.5px;color:var(--ink2);}\n.og-kt .og-v{color:var(--ink3);font-size:13.5px;}\n.og-mein{display:inline-block;align-self:flex-start;margin-top:4px;padding:3px 10px;border-radius:999px;background:rgba(34,197,94,.16);color:#4ade80;font-style:normal;font-weight:700;font-size:13px;}\n.og-ring{flex:none;} .og-ring .bg{fill:none;stroke:var(--surface3);stroke-width:6;} .og-ring .fg{fill:none;stroke:var(--brand2);stroke-width:6;stroke-linecap:round;transition:stroke-dashoffset .7s var(--ease),stroke .3s;}\n.og-ring .fg.voll{stroke:var(--green);} .og-ring text{fill:var(--ink);font-size:12.5px;font-weight:800;font-family:var(--font);}\n.og-ring.gross .og-ring,.og-ring.gross .bg,.og-ring.gross .fg{stroke-width:8;} .og-ring.gross text{font-size:17px;}\n.og-leer{text-align:center;padding:28px 18px;} .og-leer b{font-size:18px;} .og-leer p{color:var(--ink2);font-size:15px;max-width:44ch;margin:8px auto 0;}\n.og-leer-em{font-size:40px;margin-bottom:6px;}\n.og-vorbei{margin-top:18px;} .og-vorbei summary{cursor:pointer;color:var(--ink2);font-size:15px;padding:10px 0;}\n.og-fuss{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;}\n\n/* Eine Checkliste */\n.og-zurueck{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--brand2);font-size:16px;font-weight:700;padding:8px 0;cursor:pointer;margin-bottom:6px;}\n.og-zurueck svg{transform:rotate(180deg);width:18px;height:18px;}\n.og-hero{padding:18px;}\n.og-ht{display:flex;align-items:center;gap:14px;} .og-ht>div{flex:1;min-width:0;overflow-wrap:anywhere;hyphens:auto;}\n.og-ht small{color:var(--ink3);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;}\n.og-ht h2{margin:2px 0 4px;font-size:22px;line-height:1.2;}\n.og-ht p{margin:0;color:var(--ink2);font-size:15px;}\n.og-hstat{margin-top:12px;font-size:16px;color:var(--ink2);}\n.og-verant{display:flex;align-items:center;gap:8px;width:100%;margin-top:12px;padding:12px 14px;border-radius:var(--r-md);border:1px solid var(--line);background:var(--surface2);color:var(--ink2);font-size:15.5px;text-align:left;cursor:pointer;}\n.og-verant b{color:var(--ink);} .og-verant svg{width:18px;height:18px;}\n.og-add{display:flex;gap:8px;margin:16px 0 6px;}\n.og-add input{flex:1;min-width:0;min-height:54px;padding:0 16px;font-size:17px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-add input:focus{border-color:var(--brand2);outline:none;box-shadow:0 0 0 4px var(--brandSoft);}\n.og-add .btn{min-width:54px;min-height:54px;justify-content:center;border-radius:14px;} .og-add .btn svg{width:22px;height:22px;}\n.og-merk{display:flex;align-items:center;gap:10px;font-size:14.5px;color:var(--ink2);margin:6px 2px 14px;cursor:pointer;}\n.og-merk input{width:22px;height:22px;accent-color:var(--brand);}\n.og-filter{display:flex;gap:6px;margin:0 0 10px;padding:4px;border-radius:14px;background:var(--surface);border:1px solid var(--line2);}\n.og-filter button{flex:1;min-height:44px;border:0;border-radius:11px;background:none;color:var(--ink2);font-size:15.5px;font-weight:700;cursor:pointer;}\n.og-filter button.on{background:var(--brand);color:#fff;}\n.og-grp{margin:14px 0 4px;}\n.og-grp h3,.og-grp>summary{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink3);margin:0 0 8px 4px;font-weight:800;}\n.og-grp h3 small,.og-grp>summary small{margin-left:6px;color:var(--ink3);font-weight:700;}\n.og-erl>summary{cursor:pointer;list-style:none;padding:8px 4px;} .og-erl>summary::-webkit-details-marker{display:none;} .og-erl>summary::before{content:'▸ ';}\n.og-erl[open]>summary::before{content:'▾ ';}\n.og-p{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 10px;margin-bottom:8px;border-radius:16px;background:var(--surface);border:1px solid var(--line2);transition:opacity .35s,transform .45s var(--ease),background .3s;}\n.og-p.meins{border-color:rgba(34,197,94,.35);background:linear-gradient(90deg,rgba(34,197,94,.08),var(--surface) 60%);}\n.og-p.neu{animation:ogNeu .6s var(--ease);}\n.og-haken{flex:none;width:44px;height:44px;border-radius:50%;border:2.5px solid rgba(162,172,191,.55);background:transparent;display:grid;place-items:center;cursor:pointer;padding:0;transition:border-color .2s,background .25s,transform .15s;}\n.og-haken:active{transform:scale(.9);}\n.og-haken svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .35s var(--ease) .05s;}\n.og-p.done .og-haken,.og-p.hakt .og-haken{background:var(--green);border-color:var(--green);}\n.og-p.done .og-haken svg,.og-p.hakt .og-haken svg{stroke-dashoffset:0;}\n.og-p.hakt{animation:ogHakt .5s var(--ease) forwards;}\n.og-p.hakt .og-haken{animation:ogPop .35s var(--ease);}\n.og-p.loest{opacity:.5;}\n.og-p.done{opacity:.62;background:var(--bg2);}\n.og-p.done .og-pt b{text-decoration:line-through;text-decoration-color:rgba(162,172,191,.6);color:var(--ink2);}\n.og-pt{flex:1;min-width:0;text-align:left;background:none;border:0;color:var(--ink);padding:4px 0;cursor:pointer;display:flex;flex-direction:column;gap:5px;}\n.og-p .og-pt>*{min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal;hyphens:auto;}\n.og-pt b{font-size:17px;line-height:1.3;font-weight:650;}\n.og-pm{display:flex;flex-wrap:wrap;gap:6px 12px;}\n.og-pm i{font-style:normal;font-size:14px;color:var(--ink2);display:inline-flex;align-items:center;gap:4px;}\n.og-pm i svg{width:14px;height:14px;}\n.og-uhr.ueber{color:#fbbf24;font-weight:700;}\n.og-wer.ich{color:#4ade80;font-weight:700;} .og-wer.leer{color:var(--brand2);}\n.og-ev{color:#4ade80!important;} .og-notiz{color:var(--ink3)!important;}\n.og-alle{text-align:center;padding:22px;} .og-alle b{font-size:19px;} .og-alle p{color:var(--ink2);margin:6px 0 0;}\n.og-helfer h3,.og-chat h3,.og-dateien h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:17px;}\n.og-helfer h3 svg,.og-chat h3 svg,.og-dateien h3 svg{width:18px;height:18px;}\n.og-helfer p{margin:0 0 10px;color:var(--ink2);font-size:14.5px;}\n.og-hl{display:flex;flex-wrap:wrap;gap:8px;}\n.og-hchip{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font-size:15px;cursor:pointer;}\n.og-hchip svg{width:15px;height:15px;}\n.og-chat h3 small{color:var(--ink3);font-weight:600;font-size:13px;}\n.og-msgs{max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px 8px;}\n.og-m{align-self:flex-start;max-width:85%;padding:10px 13px;border-radius:16px 16px 16px 4px;background:var(--surface2);}\n.og-m.ich{align-self:flex-end;border-radius:16px 16px 4px 16px;background:rgba(47,107,255,.22);}\n.og-m b{font-size:13px;color:var(--brand2);} .og-m.ich b{color:#9cc3ff;}\n.og-m p{margin:2px 0 0;font-size:16px;line-height:1.4;white-space:pre-wrap;word-break:break-word;}\n.og-m small{display:block;margin-top:4px;font-size:12px;color:var(--ink3);}\n.og-datei{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:var(--brand2);font-size:15px;}\n.og-datei svg{width:16px;height:16px;}\n.og-send{display:flex;gap:8px;align-items:center;margin-top:8px;}\n.og-send input{flex:1;min-width:0;min-height:50px;padding:0 14px;font-size:16.5px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-send .btn{min-width:50px;min-height:50px;justify-content:center;border-radius:14px;}\n.og-att{flex:none;width:50px;height:50px;border-radius:14px;display:grid;place-items:center;border:1px solid var(--line);background:var(--surface2);cursor:pointer;color:var(--ink2);}\n.og-att svg{width:22px;height:22px;}\n.og-dhin{margin:8px 0 0;font-size:13.5px;}\n.og-dz{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line2);color:var(--ink);text-decoration:none;font-size:15px;}\n.og-dz b{flex:1;font-weight:600;} .og-dz small{color:var(--ink3);}\n\n/* Formulare und Auswahl */\n.og-form h2{margin:0 0 10px;font-size:21px;line-height:1.25;}\n.og-fl{display:flex;flex-direction:column;gap:6px;margin:12px 0;font-size:14.5px;color:var(--ink2);font-weight:700;}\n.og-fl input,.og-werbtn{min-height:50px;padding:0 14px;font-size:16.5px;border-radius:13px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font-weight:500;}\n.og-werbtn{text-align:left;display:flex;align-items:center;gap:8px;cursor:pointer;} .og-werbtn svg{width:16px;height:16px;}\n.og-zwei{display:grid;grid-template-columns:1fr 1fr;gap:10px;}\n.og-seg{display:flex;gap:6px;} .og-seg button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink2);font-size:15px;font-weight:700;cursor:pointer;}\n.og-seg button.on{background:var(--brand);border-color:var(--brand);color:#fff;}\n.og-weg{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid var(--line2);font-size:14px;color:var(--ink2);}\n.og-weg label{display:flex;align-items:center;gap:6px;} .og-weg .warn{color:var(--red);border-color:rgba(240,82,82,.4);}\n.og-wahl{position:fixed;inset:0;z-index:2000;background:rgba(2,4,8,.6);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s;}\n.og-wahl.auf{opacity:1;}\n.og-wahl-in{width:min(520px,100%);max-height:80vh;overflow:auto;background:var(--surface2);border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(30px);transition:transform .25s var(--ease);}\n.og-wahl.auf .og-wahl-in{transform:none;}\n@media (min-width:700px){ .og-wahl{align-items:center;} .og-wahl-in{border-radius:22px;} }\n.og-wahl h3{margin:0 0 10px;font-size:19px;}\n.og-wahl input{width:100%;min-height:52px;padding:0 14px;font-size:17px;border-radius:13px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);box-sizing:border-box;}\n.og-wl{display:flex;flex-direction:column;gap:6px;margin:10px 0;}\n.og-wl button{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 14px;border-radius:13px;border:1px solid var(--line2);background:var(--surface);color:var(--ink);font-size:16.5px;text-align:left;cursor:pointer;}\n.og-wl button.on{border-color:var(--brand2);background:var(--brandSoft);} .og-wl button.frei{color:var(--brand2);font-weight:700;} .og-wl button small{color:var(--ink3);font-weight:500;}\n.og-wl svg{width:17px;height:17px;}\n.og-wtext,.og-code{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:15px;line-height:1.45;resize:vertical;}\n.og-code{font-family:ui-monospace,Menlo,monospace;font-size:12px;}\n.og-wa{background:#25d366!important;border-color:#25d366!important;color:#06240f!important;text-decoration:none;}\n.og-arten{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:12px 0;}\n.og-arten button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink2);font-size:14px;font-weight:700;cursor:pointer;}\n.og-arten button span{font-size:26px;} .og-arten button.on{border-color:var(--brand2);background:var(--brandSoft);color:var(--ink);}\n.og-vl{display:flex;flex-direction:column;gap:8px;}\n.og-vl button{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:16px;text-align:left;cursor:pointer;}\n.og-vl button span{font-size:24px;} .og-vl button b{flex:1;} .og-vl button small{color:var(--ink3);}\n.og-vh{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink3);margin:16px 0 6px;}\n.og-vp{display:flex;align-items:center;gap:6px;margin-bottom:6px;}\n.og-vp input{flex:1;min-width:0;min-height:44px;padding:0 10px;font-size:15px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);}\n.og-vp small{flex:none;width:92px;color:var(--ink3);font-size:12px;}\n.og-vp button{flex:none;width:36px;height:36px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink2);cursor:pointer;}\n.og-steps{padding-left:20px;font-size:15px;line-height:1.55;color:var(--ink2);} .og-steps li{margin-bottom:8px;} .og-steps b{color:var(--ink);}\n.og-form>input#ogDu{width:100%;box-sizing:border-box;min-height:50px;padding:0 12px;font-size:15px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n\n/* Start und Termine */\n.og-home .og-hz{display:flex;align-items:center;gap:12px;width:100%;padding:10px 0;border:0;border-top:1px solid var(--line2);background:none;color:var(--ink);text-align:left;cursor:pointer;}\n.og-home .og-hz>span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;} .og-home .og-hz b{font-size:15.5px;} .og-home .og-hz small{color:var(--ink2);font-size:13.5px;}\n.og-home .og-em{width:40px;height:40px;font-size:22px;border-radius:12px;}\n.og-kalbtn{background:var(--green)!important;border-color:var(--green)!important;color:#052e14!important;}\n\n/* Bewegung */\n@keyframes ogHakt{0%{transform:none;}40%{transform:scale(1.02);}100%{transform:translateX(12px);opacity:.3;}}\n@keyframes ogPop{0%{transform:scale(.8);}60%{transform:scale(1.18);}100%{transform:scale(1);}}\n@keyframes ogNeu{0%{transform:translateY(-10px);opacity:0;background:var(--brandSoft);}100%{transform:none;opacity:1;}}\n.og-konfetti{position:fixed;z-index:3000;pointer-events:none;width:0;height:0;}\n.og-konfetti i{position:absolute;width:9px;height:14px;border-radius:2px;animation:ogKonf 1.2s cubic-bezier(.15,.7,.3,1) forwards;}\n@keyframes ogKonf{0%{transform:translate(0,0) rotate(0);opacity:1;}100%{transform:translate(var(--x),calc(var(--y) + 160px)) rotate(540deg);opacity:0;}}\n@media (prefers-reduced-motion:reduce){ .og-p,.og-haken,.og-haken svg,.og-ring .fg{transition:none!important;} .og-p.hakt,.og-p.neu,.og-p.hakt .og-haken{animation:none!important;} }\n@media (max-width:520px){ .og-kopf h2{font-size:26px;} .og-karte{padding:14px 12px;gap:12px;} .og-em{width:44px;height:44px;font-size:24px;} .og-ring:not(.gross){width:46px;height:46px;} }\n/* Formulare, Schichtplan, Kasse, Nummern */\n.og-p{flex-wrap:wrap;}\n.og-fo{margin-left:56px;padding:6px 12px;border-radius:999px;border:1px solid rgba(91,155,255,.35);background:var(--brandSoft);color:var(--ink);font-size:14px;font-weight:700;cursor:pointer;}\n.og-p.done .og-fo{display:none;}\n.og-sotd{border-color:rgba(251,191,36,.35);}\n.og-schicht h3,.og-kasse h3,.og-num h3,.og-forms h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:17px;}\n.og-schicht h3 small{color:var(--ink3);font-weight:600;font-size:13px;margin-left:auto;}\n.og-schicht.blink{animation:ogBlink 1.2s var(--ease);}\n@keyframes ogBlink{0%,100%{box-shadow:none;}30%{box-shadow:0 0 0 4px var(--brandSoft);}}\n.og-regel{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.25);color:var(--ink2);font-size:14px;line-height:1.45;}\n.og-sr{padding:12px 0;border-top:1px solid var(--line2);}\n.og-sk{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;} .og-sk b{font-size:16.5px;} .og-sk small{color:var(--ink2);font-size:14px;}\n.og-sx{margin-left:auto;width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink2);cursor:pointer;}\n.og-sh{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center;}\n.og-shn{display:inline-flex;align-items:center;gap:6px;padding:7px 6px 7px 12px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);font-size:15px;}\n.og-shn.ich{border-color:rgba(34,197,94,.5);color:#4ade80;font-weight:700;}\n.og-shn button{border:0;background:none;color:var(--ink3);font-size:16px;cursor:pointer;padding:0 6px;} .og-shn button.warn{color:var(--red);font-size:13px;font-weight:700;}\n.og-shfrei{min-height:40px;padding:0 16px;border-radius:999px;border:1.5px dashed rgba(91,155,255,.55);background:none;color:var(--brand2);font-size:15px;font-weight:700;cursor:pointer;}\n.og-shr{color:var(--ink3);font-size:13px;}\n.og-sr.voll .og-sk b::after{content:' ✓';color:var(--green);}\n.og-papier{display:inline-block;margin-top:12px;color:var(--ink2);font-size:14px;}\n.og-schicht>.btn{margin-top:10px;}\n.og-ksum{margin:0 0 10px;font-size:15px;color:var(--ink2);} .og-ksum b{color:var(--ink);font-size:18px;}\n.og-kf h3{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:var(--brand2);margin:16px 0 6px;}\n.og-kr,.og-kh{display:grid;grid-template-columns:1fr 84px 96px 88px;gap:6px;align-items:center;margin-bottom:6px;}\n.og-kh small{color:var(--ink3);font-size:11.5px;text-align:center;}\n.og-kr span{font-size:14.5px;} .og-kr input{min-width:0;min-height:44px;padding:0 8px;font-size:16px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);text-align:right;}\n.og-kr b{text-align:right;font-size:14.5px;font-variant-numeric:tabular-nums;}\n.og-kr input[data-f=\"beleg\"]{text-align:left;}\n.og-kend{margin:14px 0 4px;padding:12px 14px;border-radius:14px;background:var(--surface2);border:1px solid var(--line);}\n.og-kend div{display:flex;justify-content:space-between;padding:4px 0;font-size:15px;font-variant-numeric:tabular-nums;} .og-kend .sum{border-top:2px solid #E8741F;margin-top:6px;padding-top:8px;font-size:17px;}\n@media (max-width:520px){ .og-kr,.og-kh{grid-template-columns:1fr 70px 80px;} .og-kr b,.og-kr i,.og-kh small:last-child{display:none;} }\n.og-nl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;}\n.og-nl a,.og-nl div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:var(--surface2);border:1px solid var(--line2);color:var(--ink);text-decoration:none;}\n.og-nl span{font-size:13px;color:var(--ink2);} .og-nl b{font-size:18px;font-variant-numeric:tabular-nums;} .og-nl i{font-size:13px;color:var(--ink3);font-style:normal;}\n.og-fz{display:grid;grid-template-columns:52px 1fr;gap:0 10px;padding:10px 0;border-top:1px solid var(--line2);color:var(--ink);text-decoration:none;}\n.og-fz b{grid-row:span 2;align-self:center;font-family:var(--disp);font-size:18px;color:#E8741F;} .og-fz span{font-weight:700;font-size:15px;} .og-fz small{color:var(--ink3);font-size:13px;}\n.og-rolle{display:grid;grid-template-columns:1fr;gap:6px;padding:10px 0;border-top:1px solid var(--line2);}\n.og-rolle b{font-size:14.5px;} .og-rolle input{min-height:44px;padding:0 10px;font-size:15.5px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);}\n@media (min-width:640px){ .og-rolle{grid-template-columns:200px 1fr 170px;align-items:center;} }\n@media (max-width:520px){\n  #panel-orga .og-karte{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;}\n  #panel-orga .og-karte .og-em{display:none;}\n  #panel-orga .og-karte .og-kt{display:contents;}\n  #panel-orga .og-karte .og-kt b{grid-column:1/-1;}\n  #panel-orga .og-karte .og-kt :is(small,em){grid-column:1;justify-self:start;}\n  #panel-orga .og-karte .og-ring{grid-column:2;grid-row:2/4;}\n  /* Der Vereinsanlass nutzt die volle Breite, der Ring steht neben Datum und Ort. */\n  #panel-orga .og-ht{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;}\n  #panel-orga .og-ht>div{display:contents;}\n  #panel-orga .og-ht :is(small,h2){grid-column:1/-1;}\n  .og-ht .og-em.gross{display:none;} .og-ht h2{font-size:clamp(18px,5.5vw,20px);} .og-ring.gross{width:64px;height:64px;}\n  .og-kr{grid-template-columns:1fr 1fr;} .og-kr span{grid-column:1/-1;font-weight:600;margin-top:4px;} .og-kh{display:none;}\n  .og-kr input[data-f=\"beginn\"]::placeholder,.og-kr input[data-f=\"ende\"]::placeholder{color:var(--ink3);}\n}\n.og-p .og-pt{flex:1 1 calc(100% - 60px);} .og-p .og-fo{flex:0 0 auto;}\n/* 0.32 Vereins-Drive gut sichtbar */\n.og-dban{display:flex;align-items:center;gap:14px;padding:16px 18px;margin:0 0 14px;border-radius:var(--r-lg);border:2px solid rgba(59,123,255,.45);background:linear-gradient(135deg,rgba(59,123,255,.14),rgba(59,123,255,.04));}\n.og-dban-em{font-size:32px;line-height:1;flex:none;}\n.og-dban>div{flex:1;min-width:0;}\n.og-dban b{display:block;font-size:17px;}\n.og-dban p{margin:4px 0 0;font-size:14px;color:var(--ink2);}\n.og-dban .btn{flex:none;}\n@media (max-width:620px){ .og-dban{flex-wrap:wrap;} .og-dban .btn{width:100%;justify-content:center;} }\n.og-dhin .btn{margin-left:6px;vertical-align:middle;}\n.og-fdrive{margin-top:14px;padding-top:12px;border-top:1px solid var(--line);}\n.og-fdrive .note{margin:0 0 8px;}\n/* 0.32 Partnersheet im Partner-Bereich */\n.ps-karte{display:flex;gap:18px;align-items:flex-start;}\n.ps-bild{flex:none;width:150px;border-radius:10px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.25);transform:rotate(-1.5deg);transition:transform .2s var(--ease);}\n.ps-bild:hover{transform:rotate(0) scale(1.02);}\n.ps-bild img{display:block;width:100%;height:auto;}\n.ps-txt{flex:1;min-width:0;}\n.ps-txt h3{margin:0 0 6px;}\n.ps-txt p{margin:0 0 10px;font-size:14.5px;color:var(--ink2);}\n.ps-stufen{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:0 0 12px;}\n.ps-stufen span{padding:8px 10px;border-radius:10px;background:var(--surface2);border:1px solid var(--line);font-size:13.5px;color:var(--ink2);}\n.ps-stufen b{display:block;font-size:14px;color:var(--ink);}\n.ps-btns{display:flex;flex-wrap:wrap;gap:8px;}\n.ps-teilen{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;}\n.ps-link{width:100%;font-size:13px;}\n@media (max-width:620px){ .ps-karte{flex-direction:column;align-items:stretch;} .ps-bild{width:120px;margin:0 auto;} .ps-btns .btn{flex:1 1 45%;justify-content:center;} }\n/* 0.33 Nach unten ziehen zum Aktualisieren */\n.ptr{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) - 48px);transform:translate(-50%,0);z-index:120;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:var(--surface,#1b2130);color:var(--ink,#fff);border:1px solid var(--line,rgba(255,255,255,.15));box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:14.5px;font-weight:600;opacity:0;transition:opacity .15s;pointer-events:none;white-space:nowrap;}\n.ptr.an{opacity:1;}\n.ptr .ptr-i{font-style:normal;display:inline-block;transition:transform .2s;}\n.ptr.los .ptr-i{transform:rotate(180deg);}\n.ptr.dreht .ptr-i{animation:ptrDreh .8s linear infinite;}\n.ptr.dreht .ptr-i::before{content:'';}\n@keyframes ptrDreh{to{transform:rotate(360deg);}}\n.appupd{max-width:calc(100vw - 32px);white-space:normal;text-align:center;line-height:1.35;}\n#appUpd[role=\"status\"]{background:#15263c!important;box-shadow:0 2px 9px #0a183226!important;cursor:default;pointer-events:none;}\nbutton#appUpd{min-height:44px;}\n/* 0.34 Banden am Sportplatz */\n.bd-k1{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;}\n.bd-std{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:14px 0 10px;}\n.bd-std>div{padding:10px 12px;border-radius:12px;background:var(--surface2);border:1px solid var(--line);}\n.bd-std b{display:block;font-size:13px;color:var(--ink3);text-transform:uppercase;letter-spacing:.06em;}\n.bd-std span{font-size:14.5px;color:var(--ink);}\n.bd-wer{margin:4px 0 10px;font-size:15px;color:var(--ink2);}\n.bd-zahlen{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0;}\n.bd-zahlen span,.bd-zahlen button{flex:1 1 90px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);font-size:13.5px;color:var(--ink2);background:transparent;text-align:left;font:inherit;font-size:13.5px;cursor:pointer;min-height:44px;transition:border-color .15s,background .15s;}\n.bd-zahlen button:hover{border-color:var(--ink2);} .bd-zahlen button.on{border-color:var(--ink);background:var(--card2,rgba(127,127,127,.08));box-shadow:inset 0 0 0 1px var(--ink);}\n.bd-zahlen button:focus-visible{outline:2px solid #60a5fa;outline-offset:2px;}\n.bd-zuord{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px dashed var(--line);font-size:13.5px;color:var(--ink2);}\n.bd-zuord span{flex:1 1 220px;}\n.bd-vor{display:block;margin-top:6px;color:var(--ink2);font-size:12.5px;line-height:1.5;}\n.bd-kand{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:8px 14px;margin:4px 6px 0 0;font:inherit;font-size:13.5px;cursor:pointer;min-height:44px;}\n.bd-zuord .btn{min-height:44px;}\nhtml[data-theme=\"hell\"] .bd-zahlen .z-erneuern b{color:#b45309;} html[data-theme=\"hell\"] .bd-zahlen .z-gut b{color:#15803d;} html[data-theme=\"hell\"] .bd-zahlen .z-unklar b{color:#1d4ed8;}\n.bd-zl{display:grid;gap:8px;margin:12px 0;}\n.bd-zr{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer;}\n.bd-zr input{width:20px;height:20px;margin-top:2px;flex:none;}\n.bd-zr span{display:grid;gap:2px;} .bd-zr small{color:var(--ink2);}\n.bd-zahlen b{display:block;font-size:24px;color:var(--ink);}\n.bd-zahlen .z-erneuern b{color:#f59e0b;} .bd-zahlen .z-gut b{color:#22c55e;} .bd-zahlen .z-unklar b{color:#60a5fa;}\n.bd-f{margin:12px 0;}\n.bd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;}\n.bd-b{display:flex;flex-direction:column;text-align:left;padding:0;border-radius:var(--r-lg);border:1px solid var(--line);background:var(--surface);color:var(--ink);overflow:hidden;cursor:pointer;font:inherit;}\n.bd-b.z-erneuern{border-color:rgba(245,158,11,.55);}\n.bd-bild{display:block;aspect-ratio:5/1.1;background:#10131a;overflow:hidden;}\n.bd-bild img{display:block;width:100%;height:100%;object-fit:cover;}\n.bd-bild i{display:flex;height:100%;align-items:center;justify-content:center;color:var(--ink3);font-style:normal;font-size:13px;}\n.bd-t{display:flex;flex-direction:column;gap:4px;padding:10px 12px 12px;}\n.bd-t b{font-size:15.5px;} .bd-t small{color:var(--ink3);font-size:12.5px;} .bd-t em{color:var(--ink2);font-size:13px;font-style:normal;}\n.bd-chips{display:flex;flex-wrap:wrap;gap:6px;}\n.bd-z,.bd-p{font-style:normal;font-size:12.5px;font-weight:700;padding:3px 9px;border-radius:999px;border:1px solid var(--line);}\n.bd-z.z-gut{color:#22c55e;border-color:rgba(34,197,94,.45);} .bd-z.z-erneuern{color:#f59e0b;border-color:rgba(245,158,11,.5);} .bd-z.z-pruefen{color:var(--ink2);}\n.bd-p.p-ja{color:#22c55e;} .bd-p.p-unklar{color:#60a5fa;} .bd-p.p-nein{color:#f87171;}\n.bd-gross{display:block;width:100%;max-height:220px;object-fit:contain;border-radius:12px;margin:10px 0;background:#10131a;}\n.bd-seg button.on{background:linear-gradient(180deg,#3b78ff,#2459e6);color:#fff;}\n@media (max-width:620px){ .bd-k1{flex-direction:column;} .bd-grid{grid-template-columns:1fr;} }\n@media (max-width:620px){ .bd-std{grid-template-columns:1fr 1fr;gap:6px;} .bd-std>div{padding:8px 10px;} .bd-std b{font-size:11.5px;} .bd-std span{font-size:13px;line-height:1.35;} }\n/* 0.35 Helferpool */\n.hp h2 small{font-size:14px;color:var(--ink3);font-weight:600;margin-left:6px;}\n.hp-such input{width:100%;min-height:50px;padding:0 14px;font-size:16px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n.hp-pruef{margin:10px 0;padding:12px 14px;border-radius:12px;font-size:15px;}\n.hp-pruef.ok{background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.45);} .hp-pruef.nein{background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.45);}\n.hp-f{margin:10px 0;}\n.hp-l{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;}\n.hp-r{padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);}\n.hp-kopf{display:flex;align-items:center;gap:8px;flex-wrap:wrap;} .hp-kopf b{font-size:16px;} .hp-kopf span{color:var(--ink3);font-size:13px;}\n.hp-drin{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;color:var(--ink2);} .hp-drin input{width:20px;height:20px;}\n.hp-kontakt{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;font-size:14px;} .hp-kontakt a{color:var(--brand2,#60a5fa);text-decoration:none;}\n.hp-int{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;} .hp-int i{font-style:normal;font-size:12.5px;padding:3px 8px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);}\n.hp-txt{margin-top:8px;font-size:13.5px;line-height:1.45;white-space:pre-wrap;background:var(--surface2);border-radius:10px;padding:8px 10px;} .hp-txt b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:2px;} .hp-int i.hp-nicht{color:var(--ink3);} .hp-bf{margin-top:6px;} .hp-link{font-size:12px;font-weight:700;color:#25d366;white-space:nowrap;}\n.hp-fuss{display:flex;align-items:center;gap:8px;margin-top:8px;} .hp-fuss small{color:var(--ink3);flex:none;font-size:12px;}\n.hp-notiz{flex:1;min-width:0;min-height:36px;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font-size:14px;}\n.hp-weg{margin-top:8px;padding:10px;border-radius:10px;background:rgba(239,68,68,.1);font-size:14px;}\n.hp-adm{margin-top:12px;} .hp-q{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;} .hp-q small{color:var(--ink3);flex:1;min-width:0;word-break:break-all;}\n.hp-fuss{flex-wrap:wrap;} .hp-notiz{flex:1 1 100%;order:3;}\n.hp-ans{margin:6px 0 4px;} .hp-ber{border:1px solid var(--line);border-radius:12px;margin-top:10px;background:var(--surface2);} .hp-ber>summary{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:12px 14px;cursor:pointer;list-style:none;} .hp-ber>summary span{font-size:12.5px;color:var(--ink3);}\n.hp-ber[open]>summary{border-bottom:1px solid var(--line);} .hp-gl{padding:10px 14px 0;} .hp-gl label{display:block;font-size:12px;font-weight:700;color:var(--ink2);} .hp-glr{display:flex;gap:8px;margin-top:4px;} .hp-glr input{flex:1;min-width:0;} .hp-gl small{display:block;color:var(--ink3);font-size:11.5px;margin-top:4px;}\n.hp-bl{padding:4px 14px;} .hp-br{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);} .hp-br>div:first-child{display:flex;flex-direction:column;min-width:0;} .hp-br small{color:var(--ink3);font-size:12px;} .hp-br small.hp-ok{color:#22c55e;font-weight:600;}\n.hp-bk{display:flex;gap:6px;flex:none;} .hp-ber .btnrow{padding:8px 14px 12px;}\n.hp-glr input{min-height:40px;padding:0 12px;font-size:15px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);}\n\n/* Detailansicht: ruhiger Lesebereich links, thematisches Motiv rechts. */\n#panel-orga .og-hero{\n --og-motiv:url('partner/ressort-events.webp');\n background:linear-gradient(90deg,#101818 0%,#101818e8 47%,#10181880),linear-gradient(0deg,#101818 8%,transparent 84%),var(--og-motiv) center right/cover;\n border-radius:20px;color:#f6faf8;\n}\n#panel-orga .og-hero:is([data-art=\"heim1\"],[data-art=\"heim2\"],[data-art=\"turnier\"]){--og-motiv:url('partner/stadion-abend.webp')}\n#panel-orga .og-hero[data-art=\"jhv\"]{--og-motiv:url('partner/ressort-plan.webp')}\n#panel-orga .og-hero[data-art=\"arbeit\"]{--og-motiv:url('partner/ressort-aufgaben.webp')}\n#panel-orga .og-ht small{color:#c6e7c9;font-size:12px;letter-spacing:.07em}\n#panel-orga .og-ht h2{color:#fff;font-size:clamp(20px,4vw,28px);line-height:1.13;text-wrap:pretty}\n#panel-orga .og-ht p,#panel-orga .og-hstat{color:#dce7e4;overflow-wrap:anywhere}\n#panel-orga .og-verant{background:#263331;color:#e3ebe9;overflow-wrap:anywhere}\n#panel-orga .og-verant b{min-width:0;color:#fff}\n#panel-orga #ogAdd .btn{background:#c3e8c5!important;color:#10231b!important;border:0;box-shadow:none!important}\n#panel-orga .og-add input::placeholder{color:#acbdb9;opacity:1}\n\n/* Derselbe Wiederholungsweg in Aufgaben und Partner. */\n#panel-orga{--retry-photo:url(\"./partner/ressort-aufgaben.webp\")}\n#panel-sponsoring{--retry-photo:url(\"./partner/partner-spielfeld.webp\")}\n:is(#panel-orga,#panel-sponsoring) .card[role=status]:has(>[data-menu-retry]){\n padding:21px;border:0!important;border-radius:16px;color:#f1f5ef!important;\n background:linear-gradient(90deg,#101918fa,#101918ce 50%,#10191833),var(--retry-photo) 72% center/cover no-repeat #141919!important\n}\n:is(#panel-orga,#panel-sponsoring) .card[role=status]:has(>[data-menu-retry]) p{\n color:inherit!important;font-size:17px;font-weight:700;line-height:1.25;text-wrap:balance;margin:0 0 13px\n}\n:is(#panel-orga,#panel-sponsoring) button.sv-retry[data-menu-retry]{\n cursor:pointer;font:700 15px/1.3 InterV,system-ui;\n background:#c9e6bf!important;color:#16221d!important;min-height:44px;border:0!important;border-radius:12px;padding:8px 16px;box-shadow:none!important\n}\n"; document.head.appendChild(s); }catch(e){} })();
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
  {id:'0.99.1315',v:'0.99.1315',datum:'2027-01-02',titel:'Offene Aufgaben',kurz:'Leitung',punkte:[{t:'Erledigte Freigaben und Laufprüfungen verschwinden beim nächsten Abruf aus der Vorschau und dem Zähler.'}]},
  {id:'0.99.1314',v:'0.99.1314',datum:'2027-01-02',titel:'Jugendanfragen öffnen',kurz:'Freigaben',punkte:[{t:'Wenn die Teamrechte nicht rechtzeitig laden, bleibt die Anfrage ungelesen und du kannst sie erneut öffnen.'}]},
  {id:'0.99.1313',v:'0.99.1313',datum:'2027-01-02',titel:'Dein Kursplatz',kurz:'Fit-Inn',punkte:[{t:'Bei einer offenen Bestätigung prüft die App deinen Platz nach der Rückkehr automatisch, sobald du wieder online bist.'}]},
  {id:'0.99.1312',v:'0.99.1312',datum:'2027-01-02',titel:'Deine erste Nacht',kurz:'Health',punkte:[{t:'Schon die erste gemessene Nacht erscheint im Wochenverlauf. Fehlende Messungen bleiben als Lücken sichtbar.'}]},
  {id:'0.99.1311',v:'0.99.1311',datum:'2027-01-02',titel:'Brasilien ’02',kurz:'Mörlini',punkte:[{t:'Die Nummer 11 trägt jetzt auch auf dem Rücken die richtige Nummer.'}]},
  {id:'0.99.1310',v:'0.99.1310',datum:'2027-01-02',titel:'Laufband und Uhr',kurz:'Run Club',punkte:[{t:'Wenn die Uhr deinen Lauf während der Fotoverarbeitung meldet, weist dich die App vor dem Speichern auf die Überschneidung hin.'}]},
  {id:'0.99.1309',v:'0.99.1309',datum:'2027-01-02',titel:'Läufe von der Uhr abgleichen',kurz:'Run Club',punkte:[{t:'Die Uhr meldet einen Lauf später? Auch Laufband-, GPX- und TCX-Einträge werden vor dem Import auf Überschneidungen geprüft.'}]},
  {id:'0.99.1308',v:'0.99.1308',datum:'2027-01-02',titel:'Papierkorb erneut laden',kurz:'Bildarchiv',punkte:[{t:'Bei einer Netzpause kannst du den Papierkorb erneut laden. Während du ein Bild zurückholst, bleibt Löschen gesperrt.'}]},
  {id:'0.99.1307',v:'0.99.1307',datum:'2027-01-02',titel:'Bilder zurückholen',kurz:'Studio',punkte:[{t:'Entfernte Bilder findest du im Papierkorb des Bildarchivs. Die Datei bleibt für gespeicherte Folien erhalten.'}]},
  {id:'0.99.1306',v:'0.99.1306',datum:'2027-01-02',titel:'Bilder im Studio',kurz:'Kommunikation',punkte:[{t:'Vor dem Löschen prüft das Studio erneut, ob das Bild inzwischen auf einer Folie zu sehen ist.'}]},
  {id:'0.99.1305',v:'0.99.1305',datum:'2027-01-02',titel:'Beobachtungsliste',kurz:'Scouting',punkte:[{t:'Spielberichte findest du unter „Neu für dich“. Bei beobachteten Spielern siehst du Verein oder Saisonwerte.'}]},
  {id:'0.99.1304',v:'0.99.1304',datum:'2027-01-02',titel:'Aktuelle Hinweise',kurz:'Leitung',punkte:[{t:'Beim Zurückkehren verschwinden Scouting-Hinweise nach sieben Tagen auch ohne Netz aus der Übersicht.'}]},
  {id:'0.99.1303',v:'0.99.1303',datum:'2027-01-02',titel:'Spielerfreigabe beim Start',kurz:'Anfragen',punkte:[{t:'Beim Öffnen einer Anfrage wartet die App auf deine Vereinsrechte. Fehlen sie, bleibt die Meldung ungelesen.'}]},
  {id:'0.99.1302',v:'0.99.1302',datum:'2027-01-02',titel:'Kursplatz nach Netzpause',kurz:'Fit-Inn',punkte:[{t:'Bei Netzrückkehr prüft Fit-Inn deine offene Antwort im sichtbaren Terminfenster automatisch.'}]},
  {id:'0.99.1301',v:'0.99.1301',datum:'2027-01-02',titel:'Private Messwerte',kurz:'Fit-Inn',punkte:[{t:'Beim Zurückkehren auf eine zwischengespeicherte Seite bleiben deine Schlafwerte ausgeblendet, bis du sie wieder aufrufst.'}]},
  {id:'0.99.1300',v:'0.99.1300',datum:'2027-01-02',titel:'Karte nach Neustart prüfen',kurz:'Run Club',punkte:[{t:'Bei unveränderter GPS-Strecke kannst du eine offene Sonderkarte bis 24 Stunden nach Start im Free Run erneut prüfen.'}]},
  {id:'0.99.1299',v:'0.99.1299',datum:'2027-01-02',titel:'Karte erneut prüfen',kurz:'Free Run',punkte:[{t:'Kurz offline gewesen? Öffne Free Run in derselben Sitzung erneut und tippe auf „Karte erneut prüfen“. Dein Lauf ist schon gespeichert.'}]},
  {id:'0.99.1298',v:'0.99.1298',datum:'2027-01-02',titel:'Zwölf Icons pro Serie',kurz:'Mörlini',punkte:[{t:'Die beiden Icon-Serien sind komplett. An Aktionstagen gibt es für einen gültigen Lauf eine Sonderkarte ohne Losglück.'}]},
  {id:'0.99.1297',v:'0.99.1297',datum:'2027-01-02',titel:'Mörlini',kurz:'Zwölf Plätze pro Serie',punkte:[{t:'Vom Cover direkt zu neuen Karten. Im Run Club sammelst du nach Jahreszeit, im Pump Club findest du Kraft und Ausdauer. Icons entdeckst du in beiden Heften.'}]},
  {id:'0.99.1296',v:'0.99.1296',datum:'2027-01-02',titel:'Spielerfreigaben',kurz:'Hinweise',punkte:[{t:'Beim Öffnen und bei Netzrückkehr räumt die App erledigte Einzelhinweise zu Spieleranfragen auf.'}]},
  {id:'0.99.1295',v:'0.99.1295',datum:'2027-01-02',titel:'Neue Laufprüfung',kurz:'Run Club',punkte:[{t:'Ist alles erledigt, meldet sich der Run Club auch am selben Tag wieder, sobald ein neuer Lauf zur Prüfung ansteht.'}]},
  {id:'0.99.1294',v:'0.99.1294',datum:'2027-01-02',titel:'Prüfliste erledigt',kurz:'Run Club',punkte:[{t:'Ist die Prüfliste leer, verschwindet der Hinweis bei der gesamten Spielleitung beim nächsten Abgleich.'}]},
  {id:'0.99.1293',v:'0.99.1293',datum:'2027-01-02',titel:'GPS nach einer Unterbrechung',kurz:'Run Club',punkte:[{t:'Die App prüft den automatischen Stopp mit aktuellen GPS-Punkten. So kann das Handy ältere Messungen nachliefern, während du schon weiterläufst.'}]},
  {id:'0.99.1292',v:'0.99.1292',datum:'2027-01-02',titel:'Lauf schon erfasst?',kurz:'Run Club',punkte:[{t:'Bei ähnlicher Strecke und Zeit fragt die App vor dem Nachtrag, ob du ein zweites Mal gelaufen bist.'}]},
  {id:'0.99.1291',v:'0.99.1291',datum:'2027-01-02',titel:'Vereinszeit auf Reisen',kurz:'Kalender',punkte:[{t:'Geburtstage und Termine wechseln auch im Ausland zur Ortszeit von Mörlenbach.'}]},
  {id:'0.99.1290',v:'0.99.1290',datum:'2027-01-02',titel:'Sitzungen am neuen Tag',kurz:'Orga',punkte:[{t:'Die Sitzungskarte aktualisiert sich um Mitternacht oder beim nächsten Öffnen der App.'}]},
  {id:'0.99.1289',v:'0.99.1289',datum:'2027-01-02',titel:'Neuigkeiten ohne Netz',kurz:'Leitung',punkte:[{t:'Bei einer unterbrochenen Verbindung zählt die Vorschau nur die verfügbaren Hinweise der letzten sieben Tage.'}]},
  {id:'0.99.1288',v:'0.99.1288',datum:'2027-01-02',titel:'Kursabsagen erkennen',kurz:'Fit-Inn',punkte:[{t:'Bei einer Kursabsage verschwinden die Anmeldung und der Kalenderlink. Für geschlossene Termine ist keine Antwort mehr nötig.'}]},
  {id:'0.99.1287',v:'0.99.1287',datum:'2027-01-02',titel:'Frischer Puls nach der Rückkehr',kurz:'Training',punkte:[{t:'Nach dem Entsperren warten Run Club und Fit-Inn auf eine neue Messung deiner Uhr.'}]},
  {id:'0.99.1286',v:'0.99.1286',datum:'2027-01-02',titel:'Puls beim Krafttraining',kurz:'Fit-Inn',punkte:[{t:'Antwortet die Uhr 15 Sekunden lang nicht, siehst du den Signalverlust. Dein Training läuft weiter und die App fragt die Uhr erneut ab.'}]},
  {id:'0.99.1285',v:'0.99.1285',datum:'2027-01-02',titel:'696 auf deiner Uhr',kurz:'Health',punkte:[{t:'Die Installationshilfe bleibt auch bei einer erreichbaren Wear-OS-Uhr verfügbar. Beim Zurückkehren prüft die App die Verbindung erneut.'}]},
  {id:'0.99.1284',v:'0.99.1284',datum:'2027-01-02',titel:'Rechnungen teilen',kurz:'Partner',punkte:[{t:'Brutto und Netto sind leichter zu erkennen. Die App prüft vor dem Teilen, ob dein Konto und der Dialog noch aktiv sind.'}]},
  {id:'0.99.1283',v:'0.99.1283',datum:'2027-01-02',titel:'Zusagen im Blick',kurz:'Partner',punkte:[{t:'Die Filter lassen sich aufklappen. Lange Firmennamen haben mehr Platz und verspätete Antworten überschreiben die aktuelle Auswahl nicht mehr.'}]},
  {id:'0.99.1282',v:'0.99.1282',datum:'2027-01-02',titel:'Schichtpläne exportieren',kurz:'Orga',punkte:[{t:'Wenn ein Schichtplan fehlt, meldet sich die App und stoppt den Export. Auch ein Kontowechsel bricht den Export ab.'}]},
  {id:'0.99.1281',v:'0.99.1281',datum:'2027-01-02',titel:'Freigaben nach der Rückkehr',kurz:'Heute',punkte:[{t:'Die Startseite blendet Freigaben aus, wenn die Sitzung beim Öffnen nicht mehr zum Konto passt.'}]},
  {id:'0.99.1280',v:'0.99.1280',datum:'2027-01-02',titel:'Fit-Inn-Termine',kurz:'Athletik',punkte:[{t:'Wenn du das Konto wechselst, schließt sich die bisherige Terminwahl automatisch.'}]},
  {id:'0.99.1279',v:'0.99.1279',datum:'2027-01-02',titel:'Letzte Messung',kurz:'Health',punkte:[{t:'Dein Wochenvergleich zeigt beim Öffnen den jüngsten Tag mit Messwerten. Alle 14 Tage sind für Screenreader beschriftet.'}]},
  {id:'0.99.1278',v:'0.99.1278',datum:'2027-01-02',titel:'Deine Woche in Health',kurz:'Health',punkte:[{t:'Tippe auf einen Balken oder wische über die Tage. Schlaf, Ruhepuls und Aktivenergie zeigen gemeinsam den gewählten Tag.'}]},
  {id:'0.99.1277',v:'0.99.1277',datum:'2027-01-02',titel:'Wischen im Feed',kurz:'Run & Pump Club',punkte:[{t:'Du kannst auch über dem Daumen scrollen. Halte ihn gedrückt und ziehe zum gewünschten Emoji.'}]},
  {id:'0.99.1276',v:'0.99.1276',datum:'2027-01-02',titel:'Fotos im Run Club',kurz:'Feed',punkte:[{t:'Wenn ein Bild beschädigt ist, findest du den Beitrag und seine Kommentare weiter unter „Alle“.'}]},
  {id:'0.99.1275',v:'0.99.1275',datum:'2027-01-02',titel:'Shop-Rückvergütung',kurz:'Kommunikation',punkte:[{t:'Die Shop-Finanzen zeigen centgenau, wie viel zur nächsten Stufe fehlt.'}]},
  {id:'0.99.1274',v:'0.99.1274',datum:'2027-01-02',titel:'Shop-Finanzen',kurz:'Kommunikation',punkte:[{t:'Beim Wechsel des Zeitraums bleiben die neuesten Zahlen im Blick. Unvollständige Abfragen kannst du erneut laden.'}]},
  {id:'0.99.1273',v:'0.99.1273',datum:'2027-01-02',titel:'Merchandise',kurz:'Kommunikation',punkte:[{t:'Du erkennst, ob noch kein Drop angelegt ist oder der Abruf fehlgeschlagen ist. Bei einem Fehler kannst du direkt neu laden.'}]},
  {id:'0.99.1272',v:'0.99.1272',datum:'2027-01-02',titel:'Geburtstage und Sitzungen',kurz:'Heute',punkte:[{t:'Mehrere Geburtstage am selben Tag siehst du als Anzahl. Öffne die Liste für alle Namen.'}]},
  {id:'0.99.1271',v:'0.99.1271',datum:'2027-01-02',titel:'Aufgaben und Termine',kurz:'Heute',punkte:[{t:'Jede offene Frage zählt einzeln. Wenn Fragen oder Termine nicht geladen werden, siehst du das schon vor dem Öffnen.'}]},
  {id:'0.99.1270',v:'0.99.1270',datum:'2027-01-02',titel:'Heute',kurz:'Leitung',punkte:[{t:'Neuigkeiten, Aufgaben und Termine stehen auch ohne Sportprofil oben auf deiner Startseite.'}]},
  {id:'0.99.1269',v:'0.99.1269',datum:'2027-01-02',titel:'Neuigkeiten',kurz:'Startseite',punkte:[{t:'Wenn deine Sitzung abläuft, verschwinden die Vorschau und die Anzahl ungelesener Nachrichten.'}]},
  {id:'0.99.1268',v:'0.99.1268',datum:'2027-01-02',titel:'Spielerfreigabe',kurz:'Leitung',punkte:[{t:'Wenn deine Sitzung abläuft, schließt die Freigabeseite auch offene Anträge und Einladungslinks.'}]},
  {id:'0.99.1267',v:'0.99.1267',datum:'2027-01-02',titel:'Spieleranfragen',kurz:'Leitung',punkte:[{t:'Wenn der Server den Zugriff verweigert, verschwinden offene Anfragen und ihr Zähler aus der Übersicht.'}]},
  {id:'0.99.1266',v:'0.99.1266',datum:'2027-01-02',titel:'GPS im Jugendbereich',kurz:'Run Club',punkte:[{t:'Wenn du während der Startprüfung die App wechselst, bleibt GPS bei der Rückkehr aus. Die Stoppuhr läuft weiter.'}]},
  {id:'0.99.1265',v:'0.99.1265',datum:'2027-01-02',titel:'Lauf bei gesperrtem Standort',kurz:'Run Club',punkte:[{t:'Wenn du GPS ausschaltest oder den Standortzugriff entziehst, pausiert dein Lauf. Deine bisherige Strecke bleibt erhalten.'}]},
  {id:'0.99.1264',v:'0.99.1264',datum:'2027-01-02',titel:'GPS im Jugendbereich',kurz:'Run Club',punkte:[{t:'Bei kurzem Signalverlust bleibt die Strecke im geöffneten Laufdialog erhalten. Die Messung läuft weiter, sobald GPS zurück ist.'}]},
  {id:'0.99.1263',v:'0.99.1263',datum:'2027-01-02',titel:'Gerätestatus',kurz:'Run Club',punkte:[{t:'Die Geräteanzeige bleibt nach dem Abgleich aktuell. Beim Zurücksetzen verschwindet der letzte Puls sofort.'}]},
  {id:'0.99.1262',v:'0.99.1262',datum:'2027-01-02',titel:'Kaderplanung',kurz:'Kader',punkte:[{t:'Während des Speicherns bleibt die Zeile gesperrt. Bei Sammeländerungen siehst du, wie viele bestätigt wurden.'}]},
  {id:'0.99.1261',v:'0.99.1261',datum:'2027-01-02',titel:'Kaderübersicht',kurz:'Kader',punkte:[{t:'Auf dem Handy stehen Werte, Rolle und Status direkt unter dem Spielernamen.'}]},
  {id:'0.99.1260',v:'0.99.1260',datum:'2027-01-02',titel:'Kader und Kandidaten',kurz:'Scouting',punkte:[{t:'Bei einer leeren Auswahl kannst du die Filter zurücksetzen oder aus der Kandidatenliste direkt Spieler entdecken.'}]},
  {id:'0.99.1259',v:'0.99.1259',datum:'2027-01-02',titel:'Kaderprofil',kurz:'Kader',punkte:[{t:'Die Suche bleibt auch ohne Kaderdaten verfügbar. Unbekannte Fußangaben lösen keine Linksfuß-Warnung mehr aus.'}]},
  {id:'0.99.1258',v:'0.99.1258',datum:'2027-01-02',titel:'Eigene Jugend',kurz:'Kader',punkte:[{t:'Die Übernahme verwendet die gewählte Mannschaft. Bei Ladefehlern kannst du es erneut versuchen.'}]},
  {id:'0.99.1257',v:'0.99.1257',datum:'2027-01-02',titel:'Laufnachweise',kurz:'Run Club',punkte:[{t:'Nach dem Zurückgehen oder Kontowechsel öffnet sich kein verspätet geladenes Bild.'}]},
  {id:'0.99.1256',v:'0.99.1256',datum:'2027-01-02',titel:'Einweisung',kurz:'Fit-Inn',punkte:[{t:'Bei einer unterbrochenen Terminänderung kannst du deine Antwort prüfen. Erledigte Einweisungen bleiben ausgeblendet.'}]},
  {id:'0.99.1255',v:'0.99.1255',datum:'2027-01-02',titel:'Athletikkurs',kurz:'Fit-Inn',punkte:[{t:'Bei einer unterbrochenen Anmeldung kannst du deine Antwort prüfen. Der Kalenderlink erscheint erst bei bestätigtem Platz.'}]},
  {id:'0.99.1254',v:'0.99.1254',datum:'2027-01-02',titel:'Termine und Geburtstage',kurz:'Orga',punkte:[{t:'Beim Kontowechsel stoppt die App den alten Kalenderabruf und entfernt die bisherige Geburtstagsanzeige.'}]},
  {id:'0.99.1253',v:'0.99.1253',datum:'2027-01-02',titel:'Neuer Auftrag',kurz:'Scouting',punkte:[{t:'Eine neue Spielersuche hebt die alte Auswahl auf. Ein Doppeltipp im Formular sendet nur einen Auftrag.'}]},
  {id:'0.99.1252',v:'0.99.1252',datum:'2027-01-02',titel:'Scouting',kurz:'Übersicht',punkte:[{t:'Öffne Hinweise, beobachtete Spieler und Aufträge direkt über die ganze Zeile. Auch per Tastatur.'}]},
  {id:'0.99.1251',v:'0.99.1251',datum:'2027-01-02',titel:'Aktuelle Hinweise',kurz:'Leitung',punkte:[{t:'Nach sieben Tagen verschwinden alte Hinweise auch im offenen Scouting. Der Zähler passt sich offline an.'}]},
  {id:'0.99.1250',v:'0.99.1250',datum:'2027-01-02',titel:'Spieleranfragen',kurz:'Leitung',punkte:[{t:'Nach dem Kontowechsel prüft die App deine Vereinsrechte vor dem Öffnen einer Anfrage.'}]},
  {id:'0.99.1249',v:'0.99.1249',datum:'2027-01-02',titel:'Gewichtstipps',kurz:'Fit-Inn',punkte:[{t:'Deine Pause bleibt auch bei langsamer Verbindung erhalten. Solange ihr Status unklar ist, bleiben Gewichtstipps aus.'}]},
  {id:'0.99.1248',v:'0.99.1248',datum:'2027-01-02',titel:'Im Ziel',kurz:'Run Club',punkte:[{t:'Die Bestätigung bleibt sichtbar, bis dein Laufergebnis geladen ist.'}]},
  {id:'0.99.1247',v:'0.99.1247',datum:'2027-01-02',titel:'Lauf gesichert',kurz:'Run Club',punkte:[{t:'Bei einer unterbrochenen Antwort prüft die App den Lauf erneut. Du siehst, ob die Bestätigung noch fehlt.'}]},
  {id:'0.99.1246',v:'0.99.1246',datum:'2027-01-02',titel:'Kommunikation',kurz:'Studio',punkte:[{t:'Die Projektsuche erscheint ab dem ersten Projekt. Spielpaarungen sind auf schmalen Bildschirmen leichter lesbar.'}]},
  {id:'0.99.1245',v:'0.99.1245',datum:'2027-01-02',titel:'Partnerverwaltung',kurz:'Partner',punkte:[{t:'Die Verwaltung zeigt Verträge und Rechnungen direkt unter den Reitern. Präsentationen startest du weiterhin in der Übersicht.'}]},
  {id:'0.99.1244',v:'0.99.1244',datum:'2027-01-02',titel:'Vereinsfinanzen',kurz:'Orga',punkte:[{t:'Posten planen und Excel-Export stehen auch auf kleinen Geräten nebeneinander.'}]},
  {id:'0.99.1243',v:'0.99.1243',datum:'2027-01-02',titel:'Mein Spieltag',kurz:'Orga',punkte:[{t:'Beim Kontowechsel bleiben Spieltagsaufgaben des vorherigen Kontos ausgeblendet.'}]},
  {id:'0.99.1242',v:'0.99.1242',datum:'2027-01-02',titel:'Spieleranfragen',kurz:'Leitung',punkte:[{t:'Nach einer Verbindungsstörung kann die Startseite offene Anfragen wieder abrufen.'}]},
  {id:'0.99.1241',v:'0.99.1241',datum:'2027-01-02',titel:'Deine Termine',kurz:'Fit-Inn',punkte:[{t:'Ändert sich deine Teilnahme während der Antwortprüfung, blendet Fit-Inn die alten Termine aus.'}]},
  {id:'0.99.1240',v:'0.99.1240',datum:'2027-01-02',titel:'Uhr wiederfinden',kurz:'Run Club',punkte:[{t:'Die Pulssuche pausiert bei gesperrtem Bildschirm und läuft nach dem Entsperren weiter.'}]},
  {id:'0.99.1239',v:'0.99.1239',datum:'2027-01-02',titel:'Live-Puls',kurz:'Pump Club',punkte:[{t:'Beim Zurückkehren ins Training fragt die App deine Uhr sofort nach dem aktuellen Puls.'}]},
  {id:'0.99.1238',v:'0.99.1238',datum:'2027-01-02',titel:'Uhr einrichten',kurz:'Health',punkte:[{t:'Ist die Watch-App installiert, geht es direkt zur Trainingsauswahl. Auch wenn die Uhr gerade schläft.'}]},
  {id:'0.99.1237',v:'0.99.1237',datum:'2027-01-01',titel:'Fotos im Feed',kurz:'Run Club',punkte:[{t:'Beim Reagieren bleibt dein Foto stehen. Neue Bilder erscheinen mit einem kurzen Übergang.'}]},
  {id:'0.99.1236',v:'0.99.1236',datum:'2027-01-01',titel:'Deine Reaktion',kurz:'Run Club',punkte:[{t:'Tippe erneut, um deine Reaktion zurückzunehmen. Halte gedrückt, um ein Emoji zu wählen. Unter Fotos siehst du nur Bildbeiträge.'}]},
  {id:'0.99.1235',v:'0.99.1235',datum:'2027-01-01',titel:'Nach dem Funkloch',kurz:'Run Club',punkte:[{t:'Die Laufkarte versucht es bei Netzrückkehr erneut. Nach der Health-Auswahl prüft die App nochmals, ob deine Uhr erreichbar ist.'}]},
  {id:'0.99.1234',v:'0.99.1234',datum:'2027-01-01',titel:'Deine nächste Sitzung',kurz:'Leitung',punkte:[{t:'Auf kleinen Bildschirmen stehen Zeit, Ort und Themenzahl getrennt. Die Tasten passen sich der verfügbaren Breite an.'}]},
  {id:'0.99.1233',v:'0.99.1233',datum:'2027-01-01',titel:'Spieleranfragen',kurz:'Kontowechsel',punkte:[{t:'Beim Wechsel der Anmeldung verschwinden offene Anfragen und persönliche Zugangslinks aus der bisherigen Ansicht.'}]},
  {id:'0.99.1232',v:'0.99.1232',datum:'2027-01-01',titel:'Dein Bild',kurz:'Mein Konto',punkte:[{t:'Dein privates Foto aus der Spieleranfrage kannst du nach der Freigabe im eigenen Konto sehen und wechseln.'}]},
  {id:'0.99.1230',v:'0.99.1230',datum:'2027-01-01',titel:'Dein Profilbild',kurz:'Spieleranfrage',punkte:[{t:'Bei einer neuen Spieleranfrage wählst du dein Bild direkt aus. Du entscheidest, ob dein Team es sehen darf.'}]},
  {id:'0.99.1229',v:'0.99.1229',datum:'2027-01-01',titel:'Deine Uhr',kurz:'Live-Puls',punkte:[{t:'Ist deine Uhr erreichbar, entfällt der Installationsschritt. Im Clubshop bleiben beide Kollektionen beim Zurückkehren sichtbar.'}]},
  {id:'0.99.1228',v:'0.99.1228',datum:'2027-01-01',titel:'Spieleranfragen',kurz:'Startseite',punkte:[{t:'Lange Namen bleiben vollständig lesbar. Beim Kontowechsel werden alte Anfragen gesperrt.'}]},
  {id:'0.99.1227',v:'0.99.1227',datum:'2027-01-01',titel:'Vereinsleitung',kurz:'Neuigkeiten',punkte:[{t:'Die Uhrzeit steht neben dem Titel. So bleibt mehr Platz für Anfragen und Termine.'}]},
  {id:'0.99.1226',v:'0.99.1226',datum:'2027-01-01',titel:'Spielerfreigaben',kurz:'Kontowechsel',punkte:[{t:'Beim Wechsel der Anmeldung schließen sich offene Freigaben. Verspätete Antworten bleiben im alten Konto.'}]},
  {id:'0.99.1225',v:'0.99.1225',datum:'2027-01-01',titel:'Run Club',kurz:'GPS-Verlauf',punkte:[{t:'Die Karte lässt Punkte mit ungültiger GPS-Genauigkeit auch nach dem Wiederöffnen aus.'}]},
  {id:'0.99.1224',v:'0.99.1224',datum:'2027-01-01',titel:'Health',kurz:'Schlafverlauf',punkte:[{t:'Du siehst, wie viele Nächte in deinen Vergleich einfließen. Widersprüchliche Tageswerte bleiben offen.'}]},
  {id:'0.99.1223',v:'0.99.1223',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Terminwahl',punkte:[{t:'Bei einer unterbrochenen Verbindung kannst du deine Antwort prüfen, ohne sie erneut abzusenden.'}]},
  {id:'0.99.1222',v:'0.99.1222',datum:'2027-01-01',titel:'Kommunikation',kurz:'Projektsuche',punkte:[{t:'Beim Tippen bleiben das Suchfeld aktiv und die Werkzeuge geöffnet.'}]},
  {id:'0.99.1221',v:'0.99.1221',datum:'2027-01-01',titel:'Organisation',kurz:'Neuigkeiten',punkte:[{t:'Die Leitungsansicht prüft beim Zurückkehren sofort, welche Hinweise älter als sieben Tage sind.'}]},
  {id:'0.99.1220',v:'0.99.1220',datum:'2027-01-01',titel:'Mitteilungen',kurz:'Erneut laden',punkte:[{t:'Bei einer unterbrochenen Verbindung kannst du die Nachricht direkt erneut laden.'}]},
  {id:'0.99.1219',v:'0.99.1219',datum:'2027-01-01',titel:'Feed',kurz:'Lesestand',punkte:[{t:'Beim Wechsel in eine andere App bleiben neue Beiträge im Run und Pump Club ungelesen.'}]},
  {id:'0.99.1218',v:'0.99.1218',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Social Pump',punkte:[{t:'Beim Zurückkehren aktualisiert sich der Treff. Offene Eingaben bleiben beim selben Konto erhalten.'}]},
  {id:'0.99.1217',v:'0.99.1217',datum:'2027-01-01',titel:'Health',kurz:'Kontowechsel',punkte:[{t:'Beim Kontowechsel schließt sich der offene Gesundheitsverlauf.'}]},
  {id:'0.99.1216',v:'0.99.1216',datum:'2027-01-01',titel:'Vereinsfinanzen',kurz:'App-Wechsel',punkte:[{t:'Die Finanzansicht blendet Beträge beim Wechsel in den Hintergrund aus.'}]},
  {id:'0.99.1215',v:'0.99.1215',datum:'2027-01-01',titel:'Verein',kurz:'Studio und Aufgaben',punkte:[{t:'Das Kamerabild führt zu den Veranstaltungsfotos. Aufgaben und Partner zeigen bei Ladefehlern dieselbe Aktion.'}]},
  {id:'0.99.1214',v:'0.99.1214',datum:'2027-01-01',titel:'Health',kurz:'Gerätehilfe',punkte:[{t:'Die Anleitung deiner Uhr zeigt ein durchgehendes Bild auf Handy und Desktop.'}]},
  {id:'0.99.1213',v:'0.99.1213',datum:'2027-01-01',titel:'Mitteilungen',kurz:'Offene Anfrage',punkte:[{t:'Ein unvollständiger Link verdrängt beim Neustart keine gespeicherte Anfrage mehr.'}]},
  {id:'0.99.1212',v:'0.99.1212',datum:'2027-01-01',titel:'Health',kurz:'Uhrenhilfe',punkte:[{t:'Mit Health-Freigabe findest du jetzt auch in der Jugend die Anleitung für deine Uhr.'}]},
  {id:'0.99.1211',v:'0.99.1211',datum:'2027-01-01',titel:'Run Club',kurz:'Aktive Laufkarte',punkte:[{t:'Beim Screenshot-Lauf siehst du vor dem Speichern, wenn die Startzeit für deine Karte fehlt.'}]},
  {id:'0.99.1210',v:'0.99.1210',datum:'2027-01-01',titel:'Run Club',kurz:'Startzeit ergänzen',punkte:[{t:'Auch an Ruhetagen kannst du unter Gemeinsamer Lauf die Startzeit älterer Screenshot-Läufe ergänzen.'}]},
  {id:'0.99.1207',v:'0.99.1207',datum:'2027-01-01',titel:'Health',kurz:'Uhr einrichten',punkte:[{t:'Wähle deine Uhr und folge den Schritten für deine Hersteller-App.'}]},
  {id:'0.99.1206',v:'0.99.1206',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Kontowechsel',punkte:[{t:'Beim Kontowechsel verwirft Fit-Inn verspätete Antworten deiner Uhr.'}]},
  {id:'0.99.1204',v:'0.99.1204',datum:'2027-01-01',titel:'Run Club',kurz:'GPS-Aufzeichnung',punkte:[{t:'Free Run und Laufchallenge sichern deine aufgezeichneten Laufpunkte auf unterstützten Geräten zuverlässiger.'}]},
  {id:'0.99.1202',v:'0.99.1202',datum:'2027-01-01',titel:'Android-Test',kurz:'Teilnahme prüfen',punkte:[{t:'Auf der Startseite für die Installation kannst du jetzt auch mit installierter App deinen Teststatus bei Google prüfen.'}]},
  {id:'0.99.1201',v:'0.99.1201',datum:'2027-01-01',titel:'Schlaf und Ruhepuls',kurz:'Letzte Messung',punkte:[{t:'Auch nach dem Wechsel zwischen Tagen siehst du beim letzten Messwert, ob für heute noch Daten fehlen.'}]},
  {id:'0.99.1200',v:'0.99.1200',datum:'2027-01-01',titel:'Schlafverlauf',kurz:'Sieben Tage',punkte:[{t:'Auch wenn deine Uhr eine Nacht auslässt, bleiben die folgenden Werte beim richtigen Datum.'}]},
  {id:'0.99.1199',v:'0.99.1199',datum:'2027-01-01',titel:'Vereinskontakte',kurz:'Eigene Karte',punkte:[{t:'Die App lädt die Mobilnummer erst beim Öffnen der eigenen Visitenkarte.'}]},
  {id:'0.99.1198',v:'0.99.1198',datum:'2027-01-01',titel:'Vereinskontakte',kurz:'Kontakt speichern',punkte:[{t:'Die digitalen Visitenkarten der Abteilungsleitung enthalten jetzt auch die Mobilnummer.'}]},
  {id:'0.99.1197',v:'0.99.1197',datum:'2027-01-01',titel:'Vorbereitung',kurz:'Zurück auf den Platz',punkte:[{t:'Die Erste startet im Januar mit einer neuen Trainingsbilanz. Zur nächsten Partie findest du Anpfiff, Treffpunkt und das letzte verfügbare Ergebnis.'}]},
  {id:'0.99.1196',v:'0.99.1196',datum:'2027-01-01',titel:'Run Club',kurz:'Jugendrunde',punkte:[{t:'Unter Mehr kannst du Erinnerungen für Sonderkarten ein- und ausschalten.'}]},
  {id:'0.99.1195',v:'0.99.1195',datum:'2027-01-01',titel:'Run Club',kurz:'Auf der Strecke',punkte:[{t:'Nach dem Stopp erreichst du Weiterlaufen und Beenden direkt am unteren Rand. Beim Sortieren siehst du die Plätze wechseln.'}]},
  {id:'0.99.1194',v:'0.99.1194',datum:'2027-01-01',titel:'Run Club',kurz:'Tabelle',punkte:[{t:'Mit den Pfeiltasten wechselst du zwischen den Wertungen. Die Duellregeln findest du direkt unter den Paarungen.'}]},
  {id:'0.99.1193',v:'0.99.1193',datum:'2027-01-01',titel:'Heute',kurz:'Neuigkeiten',punkte:[{t:'Bei einem Rollenwechsel verschwinden alte Hinweise auch dann, wenn die Verbindung abbricht.'}]},
  {id:'0.99.1192',v:'0.99.1192',datum:'2027-01-01',titel:'Run Club',kurz:'Laufabgleich',punkte:[{t:'Bei einer vorübergehenden Speichersperre versucht die App erneut, deine gespeicherten Challenge-Läufe zu übertragen.'}]},
  {id:'0.99.1191',v:'0.99.1191',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Athletikkurs',punkte:[{t:'Auf der Warteliste siehst du deinen Platz direkt beim Termin und kannst dich dort austragen.'}]},
  {id:'0.99.1190',v:'0.99.1190',datum:'2027-01-01',titel:'Health',kurz:'Messwerte',punkte:[{t:'Die Freischaltung steht unter den Ringen. Du kannst jeden Messwert direkt antippen.'}]},
  {id:'0.99.1189',v:'0.99.1189',datum:'2027-01-01',titel:'Sitzungen',kurz:'Agenda',punkte:[{t:'Beim Kontowechsel schließt die Agenda. Späte Antworten überschreiben keine neu geöffnete Sitzung.',r:'leitung'}]},
  {id:'0.99.1188',v:'0.99.1188',datum:'2027-01-01',titel:'Meldungen',kurz:'Freigaben',punkte:[{t:'Beim Wischen bleiben offene Meldungen und Freigaben erhalten.',r:'leitung'}]},
  {id:'0.99.1187',v:'0.99.1187',datum:'2027-01-01',titel:'Scouting',kurz:'Hinweise',punkte:[{t:'Die Sammelaktion gilt nur für sichtbare Hinweise. Offene Freigaben bleiben erhalten.',r:'leitung'}]},
  {id:'0.99.1186',v:'0.99.1186',datum:'2027-01-01',titel:'Run Club',kurz:'Drei Könige',punkte:[{t:'Am 6. Januar wartet eine Überraschung im Mörlini.',r:'team'}]},
  {id:'0.99.1185',v:'0.99.1185',datum:'2027-01-01',titel:'Run Club',kurz:'Mitteilungen',punkte:[{t:'Ein angetippter Hinweis öffnet sich, sobald du das aktuelle Untermenü schließt.',r:'team'}]},
  {id:'0.99.1184',v:'0.99.1184',datum:'2027-01-01',titel:'Run Club',kurz:'Sonderkarten',punkte:[{t:'An Neujahr und am 6. Januar erinnert dich der Run Club an die Sonderkarte, wenn sie dir noch fehlt.',r:'team'}]},
  {id:'0.99.1183',v:'0.99.1183',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Deine Messwerte',punkte:[{t:'Tippe bei Schlaf oder Ruhepuls auf einen Balken. Den Vergleich findest du direkt unter deinem Wert.',r:'team'}]},
  {id:'0.99.1182',v:'0.99.1182',datum:'2027-01-01',titel:'Health',kurz:'Deine Woche',punkte:[{t:'Tippe bei Schlaf oder Ruhepuls auf einen früheren Tag. Ab vier vorherigen Messwerten siehst du den Vergleich.',r:'team'}]},
  {id:'0.99.1181',v:'0.99.1181',datum:'2027-01-01',titel:'Run Club',kurz:'Sonderkarten',punkte:[{t:'Jugend · Bei Verbindungsproblemen kannst du die Karte direkt nach dem Lauf erneut prüfen.',r:'team'}]},
  {id:'0.99.1180',v:'0.99.1180',datum:'2027-01-01',titel:'Run Club',kurz:'Drei Könige',punkte:[{t:'Drei Könige am 6. Januar · ab 1.869 m bis 8:30 min/km, ab 5 km bis 11:00 min/km.',r:'team'},{t:'Starte deinen Lauf ohne Wertung direkt unter dem Mannschaftsziel.',r:'team'}]},
  {id:'0.99.1179',v:'0.99.1179',datum:'2027-01-01',titel:'Mörlini',kurz:'Dein Sammelheft',punkte:[{t:'Alle Sammelseiten bleiben im Heft. Booster findest du auf dem Tisch oder der Bank.',r:'team'},{t:'Starte deinen Lauf direkt im Club und wähle Solo oder Gruppe.',r:'team'}]},
  {id:'0.99.1178',v:'0.99.1178',datum:'2027-01-01',titel:'Einrichtung',kurz:'Kontowechsel',punkte:[{t:'Wenn du das Konto wechselst, schließen sich die Hinweise für das vorige Profil.',r:'team'}]},
  {id:'0.99.1177',v:'0.99.1177',datum:'2027-01-01',titel:'Health',kurz:'Schlafverlauf',punkte:[{t:'Auf schmalen Bildschirmen findest du jede Schlafphase direkt unter der Uhrzeit.',r:'team'}]},
  {id:'0.99.1176',v:'0.99.1176',datum:'2027-01-01',titel:'Feed',kurz:'Reaktionen',punkte:[{t:'Wenn du beim Halten scrollst, bleibt die Emoji-Auswahl geschlossen.',r:'team'}]},
  {id:'0.99.1175',v:'0.99.1175',datum:'2027-01-01',titel:'Mitteilungen',kurz:'Kontowechsel',punkte:[{t:'Die App prüft beim Öffnen einer Anfrage erneut dein Konto.',r:'team'}]},
  {id:'0.99.1174',v:'0.99.1174',datum:'2027-01-01',titel:'Run Club',kurz:'Geräte',punkte:[{t:'Die Uhrensuche prüft nach einem Kontowechsel erneut dein Profil.',r:'team'}]},
  {id:'0.99.1173',v:'0.99.1173',datum:'2027-01-01',titel:'Jugendtraining',kurz:'Kontowechsel',punkte:[{t:'Die Trainingsbank prüft auch nach dem Öffnen, ob Konto und Mannschaft noch passen.',r:'team'}]},
  {id:'0.99.1172',v:'0.99.1172',datum:'2027-01-01',titel:'Run Club',kurz:'Abgleich',punkte:[{t:'Nach einem Speicherfehler erkennt die App in derselben Sitzung bereits bestätigte Läufe.',r:'team'}]},
  {id:'0.99.1171',v:'0.99.1171',datum:'2027-01-01',titel:'Pump Club',kurz:'Verlauf',punkte:[{t:'Im Trainingsbuch stehen dein letztes Ergebnis und die Veränderung direkt über der Kurve.',r:'team'}]},
  {id:'0.99.1170',v:'0.99.1170',datum:'2027-01-01',titel:'Pump Club',kurz:'Bank',punkte:[{t:'Wenn das Album kurz offline ist, bleiben bestätigte Packs auf deiner Bank.',r:'team'}]},
  {id:'0.99.1169',v:'0.99.1169',datum:'2027-01-01',titel:'Heute',kurz:'Neuigkeiten',punkte:[{t:'Die Leitung sieht beim Öffnen die Hinweise der letzten sieben Tage mit aktualisiertem Zähler.',r:'team'}]},
  {id:'0.99.1168',v:'0.99.1168',datum:'2027-01-01',titel:'Run Club',kurz:'Heute',punkte:[{t:'Du kannst den Run Club auch während des Nachladens öffnen.',r:'team'}]},
  {id:'0.99.1167',v:'0.99.1167',datum:'2027-01-01',titel:'Spieltag',kurz:'Ansagen',punkte:[{t:'Die Aufnahme stoppt, wenn du die App in den Hintergrund schickst.',r:'team'}]},
  {id:'0.99.1166',v:'0.99.1166',datum:'2027-01-01',titel:'Run Club',kurz:'Lauf direkt aufzeichnen',punkte:[{t:'In der Jugendchallenge kannst du die Aufzeichnung direkt unter dem Mannschaftsziel öffnen und danach die Übernahme prüfen.',r:'team'}]},
  {id:'0.99.1165',v:'0.99.1165',datum:'2027-01-01',titel:'B-Jugend',kurz:'Anfragen prüfen',punkte:[{t:'Die Rückfrage zur Freigabe lässt mehr Platz für lange Namen.',r:'team'}]},
  {id:'0.99.1164',v:'0.99.1164',datum:'2027-01-01',titel:'Mitteilungen',kurz:'Direkt zur Anfrage',punkte:[{t:'Die App spart beim Start aus einer Mitteilung eine zweite Zielabfrage.',r:'team'}]},
  {id:'0.99.1163',v:'0.99.1163',datum:'2027-01-01',titel:'Kabine',kurz:'Kabinenlink erneuern',punkte:[{t:'Ein Doppeltipp erzeugt nur einen neuen Link.',r:'team'}]},
  {id:'0.99.1162',v:'0.99.1162',datum:'2027-01-01',titel:'Kabine',kurz:'Persönliche Teamlinks',punkte:[{t:'Mehr Platz für Handynummern und Schutz vor veralteten Antworten beim Dialogwechsel.',r:'team'}]},
  {id:'0.99.1161',v:'0.99.1161',datum:'2027-01-01',titel:'Kasse',kurz:'Teamübersicht teilen',punkte:[{t:'Die Freigabe erscheint nur mit den passenden Rechten.',r:'team'}]},
  {id:'0.99.1160',v:'0.99.1160',datum:'2027-01-01',titel:'Run Club',kurz:'Live-Nähe',punkte:[{t:'Bei einer GPS-Pause verschwinden veraltete Kontakte nach 15 Sekunden.',r:'team'}]},
  {id:'0.99.1159',v:'0.99.1159',datum:'2027-01-01',titel:'Run Club',kurz:'Mitläufer am Treffpunkt finden',punkte:[{t:'Eine frühere Suche kann deine neue Suche nicht mehr unterbrechen.',r:'team'}]},
  {id:'0.99.1158',v:'0.99.1158',datum:'2027-01-01',titel:'Schlafverlauf',kurz:'Verlässlicher vergleichen',punkte:[{t:'Bei unklarer Datenquelle siehst du deine Schlafdauer ohne Vergleich mit früheren Nächten.',r:'team'}]},
  {id:'0.99.1156',v:'0.99.1156',datum:'2027-01-01',titel:'Teamplanung',kurz:'Erneut laden',punkte:[{t:'Bei Verbindungsfehlern kannst du Materialdienst und Abwesenheiten direkt neu laden.',r:'team'}]},
  {id:'0.99.1155',v:'0.99.1155',datum:'2027-01-01',titel:'Kontowechsel',kurz:'Aktuelle Mannschaftsdaten',punkte:[{t:'Abwesenheiten und Materialdienst laden nach einem Kontowechsel neu.',r:'team'}]},
  {id:'0.99.1154',v:'0.99.1154',datum:'2027-01-01',titel:'Spielplan',kurz:'Verfügbarkeit im Team',punkte:[{t:'Die Übersicht zeigt Ausfälle nur mit den passenden Rechten für Abwesenheiten und Verletzungen.',r:'team'}]},
  {id:'0.99.1153',v:'0.99.1153',datum:'2027-01-01',titel:'Spielplan',kurz:'Alle Spiele des Tages im Blick.',punkte:[{t:'Lange Gegnernamen und Anstoßzeiten sind auf kleinen Bildschirmen besser lesbar.',r:'team'}]},
  {id:'0.99.1152',v:'0.99.1152',datum:'2027-01-01',titel:'Training und Spiele',kurz:'Mehr Platz auf kleinen Displays.',punkte:[{t:'Ältere Links öffnen wieder die nächsten Spiele und Abwesenheiten. Die Spielauswahl passt auch auf schmale Bildschirme.',r:'team'}]},
  {id:'0.99.1151',v:'0.99.1151',datum:'2027-01-01',titel:'Kontakte und Termine',kurz:'Mehr Schutz beim Kontowechsel.',punkte:[{t:'Offene Kontaktlisten und Terminantworten prüfen, ob du noch mit demselben Konto angemeldet bist.',r:'team'}]},
  {id:'0.99.1150',v:'0.99.1150',datum:'2027-01-01',titel:'Training und Planung',kurz:'Offene Werte beim Kontowechsel ausblenden.',punkte:[{t:'Die Trainingsansicht entfernt Messwerte beim Kontowechsel. Auch die Planung prüft die aktuelle Anmeldung.',r:'team'}]},
  {id:'0.99.1149',v:'0.99.1149',datum:'2027-01-01',titel:'Vereinsarbeit',kurz:'Klarere Werkzeuge und sicherer Kontowechsel.',punkte:[{t:'Im Studio findest du Eventplakat und Fotoserie direkt. Orga und Finanzblick prüfen beim Wechsel die aktuelle Anmeldung.',r:'team'}]},
  {id:'0.99.1148',v:'0.99.1148',datum:'2027-01-01',titel:'Health und Sport',kurz:'Sicherer Kontowechsel und kürzere Wege im Album.',punkte:[{t:'Beim Kontowechsel verwirft die App verspätete Pulswerte und Reaktionen. Von der Einzelkarte kommst du direkt ins Album zurück.',r:'team'}]},
  {id:'0.99.1147',v:'0.99.1147',datum:'2027-01-01',titel:'Spielerfreigabe',kurz:'Kader und Mannschaft',punkte:[{t:'Die Freigabe zeigt die Mannschaft aus dem Kader. Bei einem möglichen Doppelkonto sind die Kontaktdaten direkt sichtbar.',r:'admin'}]},
  {id:'0.99.1146',v:'0.99.1146',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Dein Kursplatz',punkte:[{t:'Orange zeigt deinen Platz auf der Warteliste. Sobald dein Platz im Athletikkurs feststeht, kannst du den Termin im Kalender speichern.',r:'team'}]},
  {id:'0.99.1145',v:'0.99.1145',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Genauere Wochenwerte',punkte:[{t:'Kurze Strecken siehst du in Metern, Schlaf in Stunden und Minuten. Ein Strich steht für einen fehlenden Messwert.',r:'team'}]},
  {id:'0.99.1144',v:'0.99.1144',datum:'2027-01-01',titel:'Fit-Inn',kurz:'Deine Wochenwerte',punkte:[{t:'Im Trainingsplan findest du Aktivität, Erholung und Körperwerte in drei Gruppen. Tippe auf einen Wert für den Wochenverlauf.',r:'team'}]},
  {id:'0.99.1143',v:'0.99.1143',datum:'2027-01-01',titel:'Orga',kurz:'Aktuelle Hinweise',punkte:[{t:'Wenn ältere Meldungen ablaufen, bleibt der letzte geladene Hinweis auch ohne Netz sichtbar.',r:'team'}]},
  {id:'0.99.1142',v:'0.99.1142',datum:'2027-01-01',titel:'Mitteilungen',kurz:'Direkt zur Anfrage',punkte:[{t:'Ein Tipp auf eine Mitteilung öffnet die Anfrage auch dann, wenn der Zwischenspeicher hängt.',r:'team'}]},
  {id:'0.99.1141',v:'0.99.1141',datum:'2027-01-01',titel:'Run Club und Pump Club',kurz:'Laufstart und Feed',punkte:[{t:'Neue 3D-Reaktionen im Run Club und Pump Club. Halte den Daumen gedrückt und wähle dein Emoji.',r:'team'},{t:'Die GPS-Messung startet auch nach schnellem App-Wechsel. Bei älteren Beiträgen bleiben die Reaktionen sichtbar.',r:'team'}]},
  {id:'0.99.1140',v:'0.99.1140',datum:'2026-12-31',titel:'Pump Club',kurz:'Reaktionen',punkte:[{t:'Halte den Daumen gedrückt, um dein Emoji zu ändern. Die Zahl zeigt dir, wer reagiert hat.',r:'team'}]},
  {id:'0.99.1139',v:'0.99.1139',datum:'2026-12-31',titel:'Lauffeed',kurz:'Deine Reaktion',punkte:[{t:'Halte den Daumen gedrückt und ziehe auf dein Emoji. Tippe auf die Zahl, um die Reaktionen zu sehen.',r:'team'},{t:'Aus Uhr und Album kommst du mit Zurück direkt zur Trainingsbank.',r:'team'}]},
  {id:'0.99.1138',v:'0.99.1138',datum:'2026-12-31',titel:'Pump Club',kurz:'Deine Bank',punkte:[{t:'Tippe unten auf Bank für Trainingsplan, Uhr, Packs und Mörlini.',r:'team'}]},
  {id:'0.99.1137',v:'0.99.1137',datum:'2026-12-31',titel:'Run Club und Fit-Inn',kurz:'Dein Training',punkte:[{t:'Starte deinen Lauf direkt unter dem Mannschaftsziel. Im Fit-Inn steht dein nächster Trainingsschritt im Mittelpunkt.',r:'team'}]},
  {id:'0.99.1135',v:'0.99.1135',datum:'2026-12-31',titel:'Mörlini',kurz:'Sonderkarten',punkte:[{t:'Fresh New Start findest du unter Sonderkarten. Bewege den Finger über die Karte, um die Folie schimmern zu lassen.',r:'team'}]},
  {id:'0.99.1134',v:'0.99.1134',datum:'2026-12-31',titel:'Mörlini',kurz:'Fresh New Start',punkte:[{t:'Lauf am 1. Januar für deine Challenge. Jede gewertete Strecke bringt dir die Neujahrskarte ins Album.',r:'team'}]},
  {id:'0.99.1133',v:'0.99.1133',datum:'2026-12-31',titel:'Free Run',kurz:'Distanz für die Jugend',punkte:[{t:'Mit Eltern- und Gerätefreigabe kannst du im Jugend-Free-Run deine Strecke per GPS messen, solange der Bildschirm aktiv und die App geöffnet bleibt.',r:'team'}]},
  {id:'0.99.1132',v:'0.99.1132',datum:'2026-12-31',titel:'Run Club',kurz:'Gerätewechsel',punkte:[{t:'Beim Wechsel zwischen Uhr und Handy wartet die Geräteanzeige auf deine neue Auswahl.',r:'team'}]},
  {id:'0.99.1131',v:'0.99.1131',datum:'2026-12-31',titel:'Run Club',kurz:'GPS-Aufzeichnung',punkte:[{t:'Wenn die Bestätigung gesicherter GPS-Punkte fehlschlägt, versucht die App es einmal erneut.',r:'team'}]},
  {id:'0.99.1130',v:'0.99.1130',datum:'2026-12-31',titel:'Run Club',kurz:'GPS nach dem Entsperren',punkte:[{t:'Bei laufender Aufzeichnung erkennt die App auf dem iPhone die Rückkehr aus der Bildschirmsperre über weitere Signale.',r:'team'}]},
  {id:'0.99.1129',v:'0.99.1129',datum:'2026-12-31',titel:'Dein Training',kurz:'Free Run, Pump Club und Health',punkte:[{t:'Zurück im Free-Run-Feed führt zum Start. Im Pump Club beginnt beim Gruppenwechsel ein neuer Entwurf. Dein Schlafvergleich kann schon nach der ersten Nacht der Woche erscheinen.',r:'team'}]},
  {id:'0.99.1127',v:'0.99.1127',datum:'2026-12-31',titel:'Neuigkeiten',kurz:'Aktueller Zähler',punkte:[{t:'Die Übersicht der Leitung zählt abgelaufene Hinweise auch bei längeren Listen heraus.',r:'team'}]},
  {id:'0.99.1126',v:'0.99.1126',datum:'2026-12-31',titel:'Mitteilungen',kurz:'Mehrere Anfragen öffnen',punkte:[{t:'Auch längere Sammelmeldungen lassen sich nach einem Neustart öffnen.',r:'team'}]},
  {id:'0.99.1125',v:'0.99.1125',datum:'2026-12-31',titel:'Dein Tagescheck',kurz:'Kontowechsel',punkte:[{t:'Beim Abmelden schließt sich dein Tagescheck sofort.',r:'team'}]},
  {id:'0.99.1124',v:'0.99.1124',datum:'2026-12-31',titel:'Schritt für Schritt zurück',kurz:'Zurück im Run Club',punkte:[{t:'Zurück führt dich im Run Club wieder zum vorherigen Reiter. Offene Dialoge haben Vorrang.',r:'team'}]},
  {id:'0.99.1123',v:'0.99.1123',datum:'2026-12-31',titel:'Gemeinsam laufen',kurz:'Direktstart und Gruppenfoto',punkte:[{t:'Wähle deine Sportuhr einmal für dein Konto. Das Handy bleibt jederzeit nutzbar.',r:'team'},{t:'Starte direkt im Club und lade Mitläufer ein. Jeder zeichnet den eigenen Lauf auf.',r:'team'},{t:'Beim Nachtragen kannst du Gruppenfoto und Mitläufer gleich hinzufügen.',r:'team'}]},
