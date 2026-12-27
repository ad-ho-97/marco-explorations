// Tuning for the two directions: Always there at tune.html, Command bar at tune-command-bar.html. The phone beside the panel is the real phone.html; this only sets its numbers and presses its buttons.
// Each keeps its own settings. "Copy settings" gives the values to keep: Always there's go into LOOK in glow.js, Command bar's into DEFAULTS in settings.js.
import {DEFAULTS,PALETTES} from './settings.js';import {LOOK} from './glow.js';
const $=s=>document.querySelector(s),CB=document.body.dataset.direction==='command-bar',KEY=CB?'marco-command-bar-1':'marco-always-there-1',DIRS={'tune.html':'Always there','tune-command-bar.html':'Command bar'},HERE=CB?'tune-command-bar.html':'tune.html',RM=matchMedia('(prefers-reduced-motion: reduce)');
// what isn't a setting of the sheet: the row in the list, and what's around it
const BASE={...structuredClone(DEFAULTS),...!CB&&structuredClone(LOOK),bounce:.04,tint:.9,rowR:16,page:true,size:'390x844'};for(const k of['mode','speed','gap','corner','shadow'])delete BASE[k]; // belong to the older embedded composer
BASE.tall=CB?88:94;if(CB){BASE.barR=16;delete BASE.tint;delete BASE.rowR} // its own corner (command.js), and no row in the list
const PAL={...PALETTES,'Row blue and mint':['#3f9dff','#41dcff','#35e6a0']};
// [key, label, min, max, step, unit]. live: which moment shows it. rise plays the light, check holds it while he's thinking, open just needs the sheet
const GROUPS=[
['Light',[['softness','Softness',16,110,1,'px','rise'],['strength','Strength',0,1.2,.05,'','rise'],['bright','Brightness',0,1.5,.05,'','rise'],['held','While checking',0,60,1,'px','check'],['arch','Arch',0,.4,.01,'','rise'],['width','Width',.4,1,.01,'','rise'],['fade','Edge fade',0,60,1,'px','rise']]],
['Colour',[['spread','Spread',.4,2.5,.05,'×','rise'],['shift','Shift',-.5,.5,.01,'','rise']]],
['Surface',[['gloss','Gloss',0,1,.05,'','rise'],['wave','Waves',0,2,.05,'','rise'],['ripple','Ripple',0,2,.05,'','rise'],['drift','Drift speed',0,3,.05,'×','rise']]],
['Motion',[['travel','Light travel',400,2000,20,'ms','rise'],['edge','Word fade',4,120,1,'px','rise'],['check','Checking time',800,5000,100,'ms','full'],['response','Sheet speed',.2,.8,.01,'s','open'],['bounce','Bounce',0,.4,.01,'','open']]],
['Sheet and field',[['tall','Tallest',55,94,1,'%'],['dim','Page dim',0,.6,.02,''],['barH','Field height',44,64,1,'px'],['barR','Field corner',8,32,1,'px'],['side','Side margin',8,24,1,'px'],['text','Text size',16,18,.5,'px']]],
['Row in the list',[['tint','Colour',0,1,.05,'','row'],['rowR','Corner',8,28,1,'px','row']]]];
if(CB){GROUPS.pop();for(const r of GROUPS[3][1])if(r[6]==='open')r[6]='rise';for(const r of GROUPS[4][1]){if(r[0]==='tall')r[1]='Expanded';if(r[0]==='dim')r[1]='Expanded dim'}} // its sheet only opens with a question
const META=Object.fromEntries(GROUPS.flatMap(g=>g[1]).map(r=>[r[0],r]));
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const V={...structuredClone(BASE)};for(const k in BASE)if(typeof saved[k]===typeof BASE[k])V[k]=saved[k];
if(!Array.isArray(V.colours)||V.colours.length<2)V.colours=[...BASE.colours];
const changed=()=>Object.keys(BASE).filter(k=>JSON.stringify(V[k])!==JSON.stringify(BASE[k]));
const save=()=>{const o={};for(const k of changed())o[k]=V[k];try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}$('.reset').disabled=!changed().some(k=>!['keys','page','size'].includes(k))};

// ---------- the phone
const f=$('iframe'),wait=ms=>new Promise(r=>setTimeout(r,ms));let W,E,kb,speed=1,picked=CB?'rest':'row',run=0,frozen=false;
const d=q=>W.document.querySelector(q),until=async(t,ms=2500)=>{for(let i=0;i<ms;i+=30){if(t())return true;await wait(30)}return false};
function push(v=V){if(!E)return;for(const k in BASE)if(k in DEFAULTS&&k!=='keys')E.S[k]=v[k];E.S.speed=speed;E.S.kb=v.keys?kb:()=>0;
 if(!CB){d('.mwash').style.opacity=v.tint;for(const q of['.mcard','.mwash'])d(q).style.borderRadius=v.rowR+'px';d('.mst').style.borderRadius=`0 0 ${v.rowR}px`}d('.app').style.opacity=v.page?'':0;E.M.apply()}
const BOOK='Which ticket should I book?';
const ask=w=>{const{ta}=E.M;ta.value=w;ta.dispatchEvent(new W.Event('input'));d('#sheet form').requestSubmit()};
const press=quick=>d('.rb').dispatchEvent(new W.MouseEvent('click',{bubbles:true,cancelable:true,detail:quick?0:1})); // 0 is a key press, which opens it without the travel
// quick: how long he checks for, when it's only the light you want to see
const write=()=>{const{ta}=E.M;ta.value=BOOK;ta.dispatchEvent(new W.Event('input'));ta.focus({preventScroll:true});ta.setSelectionRange(99,99)};
const send=(k,quick)=>{const M=E.M,c=E.S.check;M.hold=k==='check';if(quick)E.S.check=quick;ask(k==='unsure'?'Can I bring my telescope?':BOOK);E.S.check=c};
async function show(k,quick){const me=++run,M=E.M;picked=k;mark();E.N.close(false);M.reset(k==='arrive');
 if(CB){E.go([4,230]);if(k==='arrive'){E.H.again();M.reset(true);await wait(700);if(me===run)E.H.jumped();return}
  if(k==='rest')return;if(k==='type')return M.ta.focus({preventScroll:true});if(k==='write')return write();if(k==='chat'||k==='full')M.past(['Do I skip the line?','Can I cancel for free?']);send(k,quick);if(k==='full'&&await until(()=>M.state==='done')&&me===run){await wait(500);if(me===run)M.expand()}return}
 E.go(k==='row'?[4,-300]:[4,230]);if(k==='row')return;
 await until(()=>d('.app').dataset.rail==='1');if(me!==run||k==='rail')return;
 if(k==='chat')M.past(['Do I skip the line?','Can I cancel for free?']);
 press(k!=='open');if(k==='open')return;
 if(k==='write')return write();send(k,quick)}
// holding the light part-way, so every slider answers live
const bar=$('.rise input');
function thaw(){frozen=false;if(E)E.S.scrub=null;bar.value=0;bar.style.setProperty('--f',0);$('.rise output').textContent='Drag to hold'}
function freeze(v){if(!E||RM.matches)return;E.S.scrub=v;bar.value=v;bar.style.setProperty('--f',v/.99);$('.rise output').textContent=`Held at ${Math.round(v/.99*100)}%`;if(!frozen){frozen=true;show('answer',1)}}
bar.addEventListener('input',()=>freeze(+bar.value));
$('.play').addEventListener('click',()=>{thaw();show('answer',500)});
// after a slider: show the moment it belongs to. While the light is held it's already on screen
function demo(on){if(frozen&&on!=='row'&&on!=='check')return;if(on==='check'||on==='row'){if(picked!==on){thaw();show(on)}return}thaw();if(on==='rise')show('answer',500);else if(on==='full')show('answer');else if(on==='open')show('open')}

// ---------- under the phone
const names={...CB?{arrive:'Arriving',rest:'Resting',type:'Typing'}:{row:'Row',rail:'Rail',open:'Open'},write:'Writing',check:'Checking',answer:'Answer',unsure:'Not sure',chat:'Long chat',...CB&&{full:'Expanded'}};
$('.states').innerHTML=`<div class="seg" role="group" aria-label="State">${Object.entries(names).map(([k,v])=>`<button type="button" data-s="${k}">${v}</button>`).join('')}</div><div class="seg" role="group" aria-label="Speed">${[[1,'1×'],[.5,'½×'],[.2,'⅕×']].map(([v,t])=>`<button type="button" data-v="${v}" aria-label="Play at ${t} speed">${t}</button>`).join('')}</div><div class="seg" role="group" aria-label="Phone size">${['375x667','390x844','440x956'].map(s=>`<button type="button" data-z="${s}">${s.split('x')[0]}</button>`).join('')}</div>`;
function mark(){const p=(a,on)=>{for(const b of document.querySelectorAll(`[data-${a}]`))b.setAttribute('aria-pressed',b.dataset[a]===on)};p('s',picked);p('v',String(speed));p('z',V.size)}
$('.states').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;if(x.v){speed=+x.v;push()}else if(x.z){V.size=x.z;save();fit();push()}else{thaw();show(x.s)}mark()});
function fit(){const[w,h]=V.size.split('x').map(Number),k=Math.min(1,Math.max(.4,(($('main').clientHeight||innerHeight)-32-16-$('.under').offsetHeight)/h));f.style.cssText=`width:${w}px;height:${h}px;transform:scale(${k})`;$('.fit').style.cssText=`width:${w*k}px;height:${h*k}px`}

// ---------- the panel
const aside=$('aside'),fmt=(v,st,u)=>(st<1?(+v).toFixed(2).replace(/\.?0+$/,''):v)+(u?`<small>${u}</small>`:'');
aside.innerHTML=`<header><h1><select aria-label="Direction">${Object.entries(DIRS).map(([u,n])=>`<option value="${u}">${n}</option>`).join('')}</select></h1><button class="reset" type="button">Reset</button></header>${RM.matches?'<p class="lede">Reduce Motion is on for this computer, so the light won’t play.</p>':''}
${GROUPS.map(([g,rows])=>`<section><h2>${g}</h2>${g==='Colour'?`<div class="pal">${Object.entries(PAL).map(([n,c])=>`<button type="button" data-p="${n}" aria-label="${n}" title="${n}" style="background:linear-gradient(90deg in oklab,${c})"></button>`).join('')}</div><div class="cols"></div>`:''}${rows.map(([k,l,a,b,s])=>`<label title="Double-click to reset"><span>${l}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}"><output></output></label>`).join('')}${g==='Sheet and field'?'<label class="tg"><span>Send button</span><input type="color" data-c="button"></label>':''}</section>`).join('')}
<section><h2>Around it</h2><label class="tg"><span>Keyboard</span><input type="checkbox" role="switch" data-t="keys"></label><label class="tg"><span>Vatican page</span><input type="checkbox" role="switch" data-t="page"></label></section>
<footer><button class="hold" type="button" title="Shows the locked look while you hold it">Hold to compare</button><button class="copy" type="button">Copy settings</button></footer>`;
const pick=aside.querySelector('select');pick.addEventListener('change',()=>location.assign(pick.value));addEventListener('pageshow',()=>pick.value=HERE);pick.value=HERE;
function paint(){for(const i of aside.querySelectorAll('[data-k]')){const[k,,a,b,s,u]=META[i.dataset.k];i.value=V[k];i.style.setProperty('--f',(V[k]-a)/(b-a));i.nextElementSibling.innerHTML=fmt(V[k],s,u)}
 for(const i of aside.querySelectorAll('[data-t]'))i.checked=V[i.dataset.t];aside.querySelector('[data-c]').value=V.button;
 const c=aside.querySelector('.cols');if(c.querySelectorAll('input').length!==V.colours.length)c.innerHTML=V.colours.map((_,n)=>`<input type="color" data-n="${n}" aria-label="Colour ${n+1}, from the bottom">`).join('')+'<button type="button" data-less aria-label="Remove the last colour">−</button><button type="button" data-more aria-label="Add a colour">+</button>';
 c.querySelectorAll('input').forEach((e,n)=>e.value=V.colours[n]);c.querySelector('[data-less]').disabled=V.colours.length<3;c.querySelector('[data-more]').disabled=V.colours.length>5;
 for(const b of aside.querySelectorAll('[data-p]'))b.setAttribute('aria-pressed',PAL[b.dataset.p].join()===V.colours.join());mark()}
const change=()=>{paint();push();save()};
aside.addEventListener('input',e=>{const x=e.target.dataset;if(x.k)V[x.k]=+e.target.value;else if(x.n!=null)V.colours=V.colours.map((c,n)=>n==x.n?e.target.value:c);else if(x.c)V[x.c]=e.target.value;else if(x.t)V[x.t]=e.target.checked;else return;change();const on=META[x.k]?.[6];if(on==='row'||on==='check')demo(on)});
aside.addEventListener('change',e=>{const x=e.target.dataset;if(x.n!=null)return demo('rise');const on=META[x.k]?.[6];if(on&&on!=='row'&&on!=='check')demo(on)});
aside.addEventListener('dblclick',e=>{const i=e.target.closest('label')?.querySelector('[data-k]');if(i){V[i.dataset.k]=BASE[i.dataset.k];change()}});
aside.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.p||'less'in x||'more'in x){V.colours=x.p?[...PAL[x.p]]:'less'in x?V.colours.slice(0,-1):[...V.colours,V.colours.at(-1)];change();demo('rise')}
 if(b.className==='reset'){const{keys,page,size}=V;Object.assign(V,structuredClone(BASE),{keys,page,size});change()}
 if(b.className==='copy'){const{keys,page,size,...o}=V;try{await navigator.clipboard.writeText(JSON.stringify({direction:DIRS[HERE],...o},null,1));b.textContent='Copied'}catch{b.textContent='Couldn’t copy'}setTimeout(()=>b.textContent='Copy settings',1400)}});
// the locked look for as long as you hold it. Whatever is on screen stays on screen
const h=$('.hold'),peek=on=>{if((h.dataset.on==='1')===on)return;h.dataset.on=on?1:0;push(on?{...BASE,keys:V.keys,page:V.page}:V)};
h.addEventListener('pointerdown',e=>{h.setPointerCapture(e.pointerId);peek(true)});for(const n of['pointerup','pointercancel','blur'])h.addEventListener(n,()=>peek(false));
h.addEventListener('keydown',e=>{if(/^( |Enter)$/.test(e.key)){e.preventDefault();peek(true)}});h.addEventListener('keyup',()=>peek(false));

// using the phone by hand takes over from the buttons
async function start(){if(E||!await until(()=>f.contentDocument?.documentElement.dataset.ready==='1',15000)||E)return;W=f.contentWindow;E=W.ENTRY;kb=E.S.kb;W.addEventListener('pointerdown',()=>{run++;picked='';if(frozen)thaw();mark()},true);push();E.go(CB?[4,230]:[4,-300]);document.documentElement.dataset.ready=1}
addEventListener('resize',fit);paint();save();thaw();fit();document.fonts.ready.then(fit);start();window.TUNE={V,BASE,show,freeze,get E(){return E}};
