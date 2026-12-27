// One phone, one entry point: phone.html?v=row-rail. Glue between the page, the entry, Headout's own sheets and Marco's sheet.
import {page} from './page.js';import {native} from './native.js';import {swipesheet} from './sheet.js';import {ENTRIES} from './entries.js';import {ticketName} from './tickets.js';import {rail} from './rail.js';import {command,trigger,ROW} from './command.js';import {drift} from './examples.js';import {DEFAULTS} from './settings.js';
const $=s=>document.querySelector(s),url=new URLSearchParams(location.search),
// Marco belongs to selected city and collection pages. marco=0 is a page without him: no card, no rail, no field, nothing to clean up
here=url.get('marco')!=='0',v=!here?'off':ENTRIES[url.get('v')]?url.get('v'):'row-rail',E=ENTRIES[v]||{},S={...structuredClone(DEFAULTS),bounce:.04},screen=$('.screen'),app=$('.app');
document.body.dataset.v=v;
// mock analytics: nothing leaves the page
let asks=0,firsts=0,put=false;const EVENTS=[],log=(name,x)=>{EVENTS.push({name,x});if(parent!==window)parent.postMessage({marco:v,name,x:x??''},location.origin)};
const P=page(app,E),pg=P.pg,RM=matchMedia('(prefers-reduced-motion: reduce)');
// a stand-in keyboard for a desktop preview; a real phone reports its own
const vv=window.visualViewport,fake=url.get('keys')==='1',safe=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe'))||0;
if(fake)$('.keys').innerHTML=['qwertyuiop','asdfghjkl','⇧zxcvbnm⌫'].map(r=>`<div>${[...r].map(c=>`<i${/[⇧⌫]/.test(c)?' class="w"':''}>${c}</i>`).join('')}</div>`).join('')+'<div><i class="w2">123</i><i class="sp">space</i><i class="w2 b">send</i></div>';
S.foot=()=>12+safe();const KEYS=E.rail?266:254; // what the stand-in reports. 266 is its height, so Always there sits 12px above it, as on a phone
S.kb=f=>fake?f?KEYS:0:Math.max(0,Math.round(innerHeight-(vv?vv.height+vv.offsetTop:innerHeight))-(E.command?12:0)); /* the bar adds 12 of its own, so it sits the same 8px above a real keyboard */ for(const n of['resize','scroll'])vv?.addEventListener(n,()=>M.apply()); // iOS slides the view up for a field as well as shrinking it

const covers=()=>{const m=E.command?M.isFull:M.isOpen, /* an answer in the command bar never takes the page away. Only the whole conversation does */n=!!N.open;app.inert=m||n;$('.ns').inert=m||!n;if(E.command)M.behind(n)};
// the command bar's place: its row above the menu
S.home=()=>app.querySelector('.nav').offsetHeight+8;
S.read=!!E.rail;if(S.read)S.tall=94; // Always there is a place you go to: nearly the whole screen, at once
const M=(E.command?command:swipesheet)($('#sheet'),S,{focused(){log('field focused')},opened(){covers()},sized(f){covers();log(f?'whole conversation opened':'back beside the page')},reserve:px=>app.style.setProperty('--crow',px+'px'),window:e=>e.closest('.page')?pg.getBoundingClientRect():null,
 lift(k){if(fake)$('.keys').style.transform=`translateY(${270*(1-k/KEYS)}px)`},
 asked(w){log('question sent',w);if(!asks++)log('first ask of this visit');put=true},starter(q){log('starter tapped',q)},
 // the number that matters: was the first question answered, and seen? Being on screen isn't adoption
 shown(a){log('answer shown',`${a.id}, ${a.got}`);if(a.got!=='small talk'&&!firsts++)log(a.got==='answered'?'first question answered':a.got==='partly'?'first question partly answered':'first question not answered')},
 waiting:s=>H?.waiting?.(s),
 answered:k=>log('answer ready',k.id),
 closed(by,back){covers();if(E.command)return log(put?'closed':'closed without asking');log(put?'closed':'closed without asking');if(back)by?.focus({preventScroll:true})},
 ticket(i){log('ticket opened from answer',ticketName(i));if(E.command){M.shrink();return P.seek(i,true)}M.close(false);N.close(false);P.seek(i)},
 // straight from the answer to dates. Closing dates puts you back where you asked
 dates(i){log('tap: Check availability in an answer',ticketName(i));if(E.command){M.shrink();return N.show('dates',i,$(`#sheet .now [data-dates="${i}"]`)||$('#sheet .panel'))}M.close(false);N.show('dates',i,N.open?null:app.querySelector(app.dataset.rail==='1'?'.rb':'.mcard .mrow'))}});
const N=native($('.ns'),{ask:()=>'',log,changed:covers});

function ask(b,e){put=false;log('entry tapped',b.matches('.rb')?'Rail':b.matches('.eq')?'Example, '+b.textContent:'Row');M.enter({from:b,mate:(b.closest('.mcard')||b).querySelector('.mk'),...b.matches('.eq')&&{words:b,text:b.textContent,send:true},stays:b.matches('.rb'),keyboard:e.detail===0});covers()}
document.addEventListener('click',e=>{if(e.target.closest('#sheet'))return;const a=e.target.closest('[data-ask]');if(a)return ask(a,e);
 const c=e.target.closest('[data-act]');if(c){const n=c.closest('[data-n]')?.dataset.n;log(c.dataset.act==='dates'?'tap: Check availability':'tap: More details',n==null?'':+n+1);return N.show(c.dataset.act,n==null?null:+n,c)}
 const v2=e.target.closest('[data-nav]');if(v2)log('tap: '+v2.dataset.nav)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(E.command||!M.isOpen)&&N.open&&!e.defaultPrevented)N.close()});

// ---------- what each entry does as the page moves
const seen=new Set(),entries=()=>[...pg.querySelectorAll('[data-e]')].filter(e=>e.offsetParent);
const io=new IntersectionObserver(a=>{for(const x of a)if(x.isIntersecting&&!seen.has(x.target)){seen.add(x.target);log('entry seen')}},{root:pg,threshold:1});entries().forEach(e=>io.observe(e));

// the card scrolls away and the rail takes over, or the command bar arrives
const H=E.rail?rail({app,pg,target:pg.querySelector(E.rail),log}):E.command?trigger({app,pg,when:E.command,log,arrive:()=>M.arrive()}):null;

const X=pg.querySelector('.exs')&&drift(pg.querySelector('.exs'),pg,log);

// ---------- for the playground and the checks
const marks=()=>[...pg.children].flatMap(e=>e.className==='list'?[...e.querySelectorAll('article')]:[e]);
const y=e=>{let t=0;for(;e&&e!==pg;e=e.offsetParent)t+=e.offsetTop;return t};
window.ENTRY={X,v,M,N,P,S,H,EVENTS,
 // a place on the page that means the same in every version, whatever has been added above it
 where(){const s=pg.scrollTop,m=marks();let i=0;m.forEach((e,k)=>{if(y(e)<=s+1)i=k});return[i,s-y(m[i])]},
 go([i,d]){pg.scrollTop=y(marks()[i])+d;H?.jumped()},
 // plain geometry for this screen size. Not a forecast
 measure(){const row=$('.rail2,.crow'),keeps=E.command?ROW:E.rail?48:0,end=ENTRY.H?ENTRY.H.bottom():0,H=pg.clientHeight+(app.dataset.rail==='1'?48:+app.dataset.bar?ROW:0),list=P.list,a=list.offsetTop,b=a+list.offsetHeight,es=entries().map(e=>[y(e),e.offsetHeight]),fixed=s=>!!row&&s>end&&s<=b-300&&!window.ENTRY.H.under(s);
  const at=s=>fixed(s)||es.some(([t,h])=>t>=s&&t+h<=s+H);let first=null,n=0,k=0;for(let s=0;s<=pg.scrollHeight-H;s+=4){const o=at(s);if(o&&first==null)first=s;if(s<=b-H){k++;n+=o}}
  const cta=list.querySelector('.btn');return{first,share:Math.round(n/k*100),added:es.reduce((t,[,h])=>t+h+24,0),floats:false,keeps,cta:Math.max(0,Math.ceil(y(cta)+cta.offsetHeight-H+(E.command==='now'?ROW:0))),room:H}}};
M.ta.dataset.lpignore='true';covers();M.apply();document.documentElement.dataset.ready=1;if(parent!==window)parent.postMessage({marco:v,ready:1},location.origin);
