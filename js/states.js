// states.html: every state of Always there at once, with nothing to press. Each phone is the real phone.html, driven into place and left there.
// It wears whatever is tuned on tune.html (same browser), and follows along when that changes.
import {LOOK} from './glow.js';
const Q='Which ticket should I book?',KEY='marco-always-there-1',wait=ms=>new Promise(r=>setTimeout(r,ms));
// [id, name, when it happens, how to get there, options]
const RAIL=[4,230],G=[
['On the page',[
['row','Card in the list','After the second ticket.',async p=>{p.E.go([4,-300]);await wait(200);p.E.X.stop();p.d('.exs').scrollLeft=0}],
['row-ready','Card, answer waiting','You closed the chat, then scrolled back up.',async p=>{await p.away();p.E.go([4,-300]);p.E.X.stop();p.d('.exs').scrollLeft=0}],
['rail','Rail','The card has scrolled away.',async p=>{await p.rail()}],
['busy','Rail, Marco checking','You closed the chat before he answered.',async p=>{p.E.M.hold=true;await p.open();p.ask(Q);await wait(500);p.shut()}],
['ready','Rail, answer ready','He finished while you were browsing.',async p=>{await p.away()}],
['again','Rail, after a chat','You read the answer and closed the sheet.',async p=>{await p.open();p.ask(Q);await p.done();p.shut()}]]],
['In the sheet',[
['open','Opened','You tapped the card or the rail.',async p=>{await p.open()}],
['focus','Ready to type','You tapped the field.',async p=>{await p.open();p.focus()}],
['small','Ready to type, small phone','The same moment at 375 x 667.',async p=>{await p.open();p.focus()},{size:[375,667]}],
['write','Writing','A question, not sent yet.',async p=>{await p.open();p.type(Q)}],
['long','Writing something long','The field grows, up to five lines.',async p=>{await p.open();p.type('We are two adults and two kids, in Rome for one morning only, and my mother can’t walk far. Which ticket makes sense, and is it worth paying for a guide?')}],
['check','Checking','He’s working on it.',async p=>{p.E.M.hold=true;await p.open();p.ask(Q);await wait(2200)}],
['rise','Answer arriving','The light, held part-way.',async p=>{p.E.S.scrub=.42;await p.open();p.ask(Q);await wait(2300)}],
['answer','Answer with two tickets','“Which ticket should I book?”',async p=>{await p.open();p.ask(Q);await p.done()}],
['one','Answer with one ticket','“Do I skip the line?”',async p=>{await p.open();p.ask('Do I skip the line?');await p.done()}],
['unsure','Not sure','“Can I bring my telescope?”',async p=>{await p.open();p.ask('Can I bring my telescope?');await p.done()}],
['fail','No connection','The reply never came.',async p=>{await p.open();p.ask(Q);await p.done()},{q:'&fail=1'}],
['chat','Longer chat','The third question, scrolled up a little.',async p=>{await p.open();for(const q of['Can I bring my telescope?','Do I skip the line?','Can I cancel for free?']){p.ask(q);await p.done();await wait(250)}const s=p.d('#sheet .scroll');s.scrollTop-=330}]]]];

const main=document.querySelector('main'),nav=document.querySelector('ol');
const all=G.flatMap(([g,l])=>l.map(s=>({g,id:s[0],name:s[1],when:s[2],go:s[3],...s[4]})));
nav.innerHTML=G.map(([g,l])=>`<li class="g">${g}</li>`+l.map(s=>`<li><a href="#${s[0]}">${s[1]}</a></li>`).join('')).join('');
main.innerHTML=all.map(({id,name,when,size:[w,h]=[390,844]})=>`<section id="${id}"><header><h2>${name}</h2><p>${when}</p></header><div class="ph" data-s="wait" style="width:${w}px;height:${h}px"><iframe tabindex="-1" title="${name}" width="${w}" height="${h}"></iframe><p>Setting up</p></div></section>`).join('');

const mark=()=>{let on=all[0].id;for(const s of all)if(document.getElementById(s.id).getBoundingClientRect().top<innerHeight*.4)on=s.id;for(const a of nav.querySelectorAll('a'))a.hash==='#'+on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')};
addEventListener('scroll',mark,{passive:true});mark();

const tuned=()=>{let s={};try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return s};
let was=[];
function wear(p){const v=tuned(),S=p.E.S;for(const k of was)if(!(k in v)&&k in LOOK)S[k]=LOOK[k];for(const k in v)if(k in S&&!['keys','page','check','travel'].includes(k)&&typeof v[k]===typeof S[k])S[k]=v[k];
 p.d('.mwash').style.opacity=v.tint??'';for(const q of['.mcard','.mwash'])p.d(q).style.borderRadius=v.rowR?v.rowR+'px':'';p.d('.mst').style.borderRadius=v.rowR?`0 0 ${v.rowR}px`:''}
const phones=[];
async function build(s){const box=document.querySelector(`#${s.id} .ph`),f=box.firstChild;let ok=false;
 try{await new Promise((r,j)=>{f.onload=r;setTimeout(()=>j(Error('slow load')),20000);f.src='phone.html?v=row-rail&keys=1&wait=300'+(s.q||'')});
 const W=f.contentWindow,d=q=>W.document.querySelector(q),until=async(t,ms=6000)=>{for(let i=0;i<ms;i+=30){if(t())return;await wait(30)}throw Error('timed out')};
 await until(()=>W.document.documentElement.dataset.ready==='1',15000);
 // browsers allow about 16 of these canvases. Only the two states that show light need one
 if(!['check','rise'].includes(s.id))W.HTMLCanvasElement.prototype.getContext=()=>null;
 const E=W.ENTRY,p={W,E,d,async rail(){E.go(RAIL);await until(()=>d('.app').dataset.rail==='1')},async open(){await p.rail();await wait(300);d('.rb').dispatchEvent(new W.MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));await wait(650)},
  type(w){const{ta}=E.M;ta.value=w;ta.dispatchEvent(new W.Event('input'));p.focus()},
  // only one phone on this page can really have focus, so each of these is told its field has it. That also keeps the page's own focus where it was
  focus(){const{ta}=E.M;Object.defineProperty(W.document,'activeElement',{get:()=>ta,configurable:true});ta.dispatchEvent(new W.Event('focus'))},
  ask(w){const{ta}=E.M;ta.value=w;ta.dispatchEvent(new W.Event('input'));d('#sheet form').requestSubmit()},
  async done(){await until(()=>d('#sheet .now .ans'));await wait(700)},shut(){E.M.close();W.document.activeElement?.blur()},
  async away(){E.S.check=1400;await p.open();p.ask(Q);await wait(400);p.shut();await until(()=>/ready/.test(d('.rb').textContent))}};
 wear(p);E.M.apply();await s.go(p);await wait(700);phones.push(p);ok=true}catch(e){console.error(s.id,e)}
 box.dataset.s=ok?'ready':'fail';if(!ok)box.lastChild.textContent='This one didn’t load. Reload the page.'}
// six at a time: enough to be quick, few enough that nothing is timed badly
const queue=[...all];await Promise.all([1,2,3,4,5,6].map(async()=>{while(queue.length)await build(queue.shift())}));
document.activeElement?.blur();was=Object.keys(tuned());document.documentElement.dataset.ready=1;
addEventListener('storage',e=>{if(e.key!==KEY)return;for(const p of phones){wear(p);p.E.M.apply()}was=Object.keys(tuned())});
