// The command bar. One real text field, always the same element, with three places to be:
//   resting   in its own 64px above the menu, with Marco's portrait and a prompt that shows once what he can help with
//   typing    on top of the keyboard. The page stays visible, still scrolls, and its buttons still work. Nothing else opens
//             while it's empty, three questions to start with sit above it. They go as soon as you type, and a tap asks one
//   answer    once there is a question, the field itself grows upwards into a card with the answer in it. No dimming: the page gives up exactly that
//             much room (on.reserve), so nothing is covered, and it still scrolls and books. It holds the latest answer only
//   full      only if you ask for it: the same card grows into a tall sheet with the whole conversation. This one is a dialog
// Each step goes back the way it came: full, answer, field. The conversation and any draft are kept.
import {clamp,mix,esc,ico,CARD,makeLight} from './parts.js';import {portrait} from './portrait.js';import {reply,context,html,START,full as spoken,THE} from './ask.js';import {PLACE} from './settings.js';
const IN=-32,CH=860,UNDER=60,PAD=8; // PAD: air above and below the field in its row
export const ROW=64,ABOUT='Ask Marco about ',TOPICS=['which ticket to pick','what’s included','the quietest times'];
const PLANE='<svg class="a" viewBox="8 8 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23.543 9.64469C24.3301 9.40427 25.1048 9.3331 25.7563 9.81741C26.411 10.3041 26.558 11.066 26.5424 11.8838C26.5271 12.6903 26.3476 13.7545 26.1246 15.0772L25.3116 19.898C25.1673 20.7533 25.0479 21.4616 24.8752 22.001C24.6937 22.5679 24.4211 23.0574 23.8982 23.3632C23.377 23.6682 22.8151 23.6687 22.2283 23.5538C21.6749 23.4456 21 23.2131 20.1844 22.931L20.1787 22.9393L19.4821 23.9426C19.4772 23.9496 19.4722 23.9566 19.467 23.9634L19.437 24.0032C18.8392 24.7924 18.3521 25.4356 17.9379 25.8563C17.5502 26.2502 17.0111 26.6782 16.3462 26.5009C15.6407 26.3129 15.4463 25.632 15.3707 25.1063C15.2903 24.5474 15.2903 23.7696 15.2904 22.8273V21.2382L22.1654 13.8329L13.4154 20.5858C12.4568 20.2453 11.6675 19.9424 11.069 19.6368C10.2268 19.2066 9.51043 18.6465 9.4597 17.7312C9.40894 16.8152 10.0599 16.1804 10.8497 15.6618C11.6537 15.1339 12.8475 14.5697 14.3546 13.8574L20.5553 10.9266C21.7806 10.3475 22.7645 9.88244 23.543 9.64469Z"/></svg>';
export function command(root,S,on={}){
 S.barR=16;
 root.className='mc ms cb';root.setAttribute('role','group');root.setAttribute('aria-label','Ask Marco');
 root.innerHTML=`<p class="sr" role="status"></p><div class="deck"></div><div class="scrim"></div><section class="panel" tabindex="-1" role="region" aria-label="Marco’s answer"><canvas></canvas>
 <div class="scroll"><div class="thread"><div class="old"></div><div class="now"></div></div></div>
 <header><i class="grab"></i><b>Marco</b><button type="button" class="big" aria-label="Open the whole conversation">${ico('','<path d="M11.500 4.500h4v4M15.500 4.500l-4.500 4.500M8.500 15.500h-4v-4M4.500 15.500 9 11"/>')}</button><button type="button" class="x on" aria-label="Put the answer away">${ico('','<path d="m5.500 8 4.500 4.500 4.500-4.500"/>')}</button></header></section>${CARD.replace(/<svg class="a"[^]*?<\/svg>/,PLANE).replace('<div class="ph" aria-hidden="true"></div>',`<span class="me">${portrait(.75)}</span><div class="ph" aria-hidden="true"><span></span><span></span></div>`).replace('</form>',`<button type="button" class="chat" aria-label="Open your chat with Marco">${ico('','<path d="m5.500 12 4.500-4.500 4.500 4.500"/>')}</button></form>`)}<div class="starts" role="group" aria-label="Questions to start with">${START.map(q=>`<button type="button" class="st">${q}</button>`).join('')}</div><p class="q" aria-hidden="true"></p>`;
 const $=s=>root.querySelector(s),panel=$('.panel'),scrim=$('.scrim'),deck=$('.deck'),scr=$('.scroll'),thread=$('.thread'),old=$('.old'),cur=$('.now'),head=$('header'),big=$('.big'),xb=$('.x'),card=$('.card'),ta=$('textarea'),ph=$('.ph'),[pa,pb]=ph.children,go=$('.go'),chat=$('.chat'),q=$('.q'),live=$('.sr'),starts=$('.starts'),cv=$('canvas');cv.style.height=CH+'px';
 const RM=matchMedia('(prefers-reduced-motion: reduce)'),HT=()=>root.offsetHeight||844,foot=()=>S.foot?.()??12,home=()=>S.home?.()??68,tall=()=>Math.round(HT()*S.tall/100);
 let hold=false,full=false,res=0,open=false,shown=false,busyElse=false,turn=null,busy=false,fresh=false,ctx,fly=null,g=null,stick=true,since=0,sent=0,down=0;
 const early=(from=since)=>down>from&&down-from<320; // the second tap of a double tap lands on whatever has just arrived. It isn't meant for that

 // where the field's bottom edge is: its place in the page, the foot of the sheet, or just above the keyboard
 const seat=()=>Math.max(mix(foot(),home(),V.c),12+V.k+PAD*clamp(V.k/60)),above=k=>Math.max(home(),12+k+PAD*clamp(k/60)), // the same, while it belongs to the page
 // the answer's height. While a follow-up is being checked it keeps the height it had, so the page isn't pushed about
 inside=()=>{const n=cur.offsetHeight||old.offsetHeight;return open&&busy&&old.firstChild?Math.max(T.s,n):n},
 // and the most it may take: always enough page left for a ticket's two buttons
 room=(k,h)=>Math.max(60,Math.min(.42*HT(),HT()-56-above(k)-h-16-mix(200,110,clamp(k/60)))),area=()=>Math.min(V.s+10,room(V.k,V.h)),
 cc=()=>clamp(V.c),low=()=>mix(-UNDER,seat(),cc()); // low: the panel's bottom edge. The field's own at first, below the screen when full

 // ---------- clock and springs. n: room for the starting questions. c: 1 in the page, 0 at the foot of the sheet. o: sheet. k: keyboard. h: field. q, x: the question leaving the field. y: earlier messages making room. l, a: light
 let raf=0,last=0,now=0,jobs=[],sweep=null,reveal=null,quick=false;
 const V={n:0,s:0,c:1,o:0,k:0,h:S.barH,q:0,x:0,y:0,l:0,a:0},T={...V},D=Object.fromEntries(Object.keys(V).map(k=>[k,0]));
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},at=(ms,f)=>{jobs.push({t:now+ms,f});wake()},drop=()=>{jobs=[];sweep=null};
 const to=(o,snap)=>{Object.assign(T,o);if(snap||quick||RM.matches)for(const k in o){V[k]=o[k];D[k]=0}wake()};
 function tick(n){raf=0;const dt=clamp((n-last)/1000,0,.05)*S.speed;last=n;now+=dt*1000;
  for(const j of jobs.filter(j=>j.t<=now)){jobs.splice(jobs.indexOf(j),1);j.f()}
  let more=!!jobs.length||V.a>0;
  for(const k in V){if(sweep&&(k==='l'||k==='a'))continue;const soft=k==='l'||k==='a',w=2*Math.PI/(k==='h'||k==='n'?.2:soft?.7:k==='o'?S.response*1.1:S.response),z=soft||k==='h'||k==='n'||k==='k'||k==='c'?1:1-S.bounce,e=k==='o'||k==='a'||k==='c'?.0005:.05;
   if(Math.abs(V[k]-T[k])<e&&Math.abs(D[k])<e*20){V[k]=T[k];D[k]=0;continue}more=true;
   for(let i=0;i<4;i++){const d=dt/4;D[k]+=(-w*w*(V[k]-T[k])-2*z*w*D[k])*d;V[k]+=D[k]*d}}
  if(sweep&&S.scrub!=null)sweep.t=now-S.scrub*S.travel; // the tuning page can hold the light part-way
  if(sweep){const t=clamp((now-sweep.t)/S.travel),e=1-(1-t)**2.4;V.l=mix(sweep.from,sweep.to,e);V.a=mix(sweep.a,1,clamp(t*5))*(1-clamp((t-.5)/.5)**1.5);more=true;if(t===1){V.a=T.a=V.l=T.l=0;sweep=null;unveil()}}
  pose();if(more)raf=requestAnimationFrame(tick)}
 const unveil=()=>{if(reveal)reveal.style.webkitMaskImage=reveal.style.maskImage='none';reveal=null},base=()=>seat()-low(),light=makeLight(cv,S,base,CH);
 const lines=()=>clamp(Math.round(ta.scrollHeight/24),1,5),inCard=()=>(V.h-lines()*24)/2;
 // the latest answer starts at the top of the panel. While he checks, the newest line is what matters
 const mark=()=>turn&&!busy?cur.offsetTop-64*(1-cc()):1e6,settleScroll=()=>{if(stick)scr.scrollTop=mark()};
 // earlier turns are there when it's full, or while the next answer is on its way
 function hist(){const w=full||busy||!turn||V.c<.97?'1':'0';if(root.dataset.old===w)return;const a=cur.offsetTop;root.dataset.old=w;scr.scrollTop+=cur.offsetTop-a}
 function pose(){hist();const b=seat(),c=cc(),A=area(),pt=mix(tall(),b+V.h+V.o*A,c),pb=low(),L=S.side*c,r=Math.min(S.barR,V.h/2),R1=mix(28,r,c);
  panel.style.left=panel.style.right=L+'px';panel.style.height=Math.max(0,pt-pb)+'px';panel.style.transform=`translate3d(0,${-pb}px,0)`;panel.style.borderRadius=`${R1}px ${R1}px ${r*c}px ${r*c}px`;panel.style.visibility=open||V.o>.002?'visible':'hidden';scrim.style.opacity=(1-c)*S.dim;
  cv.style.left=-L+'px';cv.style.width=root.offsetWidth+'px';
  card.style.transform=`translate3d(0,${-b}px,0)`;card.style.height=V.h+'px';const h0=above(V.k),un=40*clamp(V.k/60),grown=V.h+clamp(V.o,0,1.1)*A;deck.style.transform=`translate3d(0,${-(h0-PAD-un)}px,0)`;deck.style.height=grown+PAD*2+V.n+un+'px';starts.style.transform=`translate3d(0,${-(b+V.h+PAD-4)}px,0)`; /* un: a little more white behind the keyboard, so the page never shows between them */
  // it slides out from behind the field, and the same words sit at the same place in both sizes
  scr.style.height=mix(tall(),b+V.h+A,c)-b-V.h+r+'px';scr.style.paddingTop=64*(1-c)+'px';scr.style.paddingBottom=r+6+'px';thread.style.padding=`0 ${S.side*(1-c)}px 4px`;settleScroll();on.lift?.(V.k);
  // the page's share. Given up once the panel has got there, handed back before it leaves
  const nav=home()-PAD,want=Math.round(open?above(T.k)+T.h+Math.min(T.s+10,room(T.k,T.h))+PAD-nav:S.barH+PAD*2);if(want!==res&&(want<res||h0+grown+PAD-nav>=want-2)){res=want;on.reserve?.(res)}
  // the question leaves the field only as fast as the panel arrives behind it, so it is never loose on the page. The field's own prompt waits until it has gone
  const qy=Math.max(b+Math.min(V.q,inCard0),Math.min(b+V.q,pt-mix(88,36,c)));q.style.transform=`translate3d(${V.x*clamp((qy-b-V.h+6)/40)}px,${-qy}px,0)`;const fl=fly&&qy<b+V.h-6?'1':'0';if(root.dataset.fly!==fl)root.dataset.fly=fl;
  const y=V.y?`translate3d(0,${V.y}px,0)`:'';old.style.transform=y;const tq=cur.querySelector('.tq');if(tq)tq.style.transform=y;
  if(reveal&&sweep){const f=S.edge,m=mix(-f,V.l-V.h,clamp((now-sweep.t)/S.travel*7))+Math.max(0,scr.scrollHeight-scr.clientHeight-scr.scrollTop);reveal.style.webkitMaskImage=reveal.style.maskImage=`linear-gradient(to top,#000 ${m-f}px,#0000 ${m+f*.4}px)`}
  light?.pose(V.l+base(),V.a)}
 let inCard0=12;

 // ---------- the prompt
 const text=()=>ta.value.trim(),focused=()=>document.activeElement===ta,picking=()=>!open&&(starts.contains(document.activeElement)||document.activeElement===go),talked=()=>!!(turn||old.firstChild),say=t=>{live.textContent='';setTimeout(()=>live.textContent=t,30)};
 let label='',lesson=0,was0=false;
 // draft: shown on one line while the field rests, however long it is
 function prompt(rest){const d=rest&&ta.value.trim().replace(/\s+/g,' '),t=d||(busy?rest?'Marco is checking…':'Ask a follow-up':fresh&&rest?'Your answer is ready':talked()?'Ask a follow-up':ABOUT+PLACE);root.dataset.draft=d?1:0;root.dataset.edit=rest&&!d&&!busy&&!fresh?1:0;if(t===label)return;const first=!label;label=t;clearTimeout(lesson);pb.getAnimations().forEach(a=>a.cancel());
  const put=()=>{const own=label===ABOUT+PLACE;pa.textContent=own?ABOUT:label;pb.textContent=own?PLACE:''};put();if(!first&&!d&&!RM.matches&&!ta.value&&root.dataset.fly!=='1')ph.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease'})}
 // once in a visit: the end of the sentence passes through three things he can help with, then stays on the place. Touching the field ends it
 function teach(){if(RM.matches||talked()||ta.value)return;const words=[...TOPICS,PLACE];let i=0;const o={duration:110,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'};
  const next=()=>{if(label!==ABOUT+PLACE||focused()||open||i===words.length)return;const w=words[i++],set=()=>{if(label!==ABOUT+PLACE)return;pb.textContent=w;pb.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{...o,duration:220});lesson=setTimeout(next,1700)};
   pb.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-7px)'}],o).onfinish=set};lesson=setTimeout(next,1100);on.taught?.()}
 const settled=()=>{clearTimeout(lesson);if(label===ABOUT+PLACE&&pb.textContent!==PLACE){pb.getAnimations().forEach(a=>a.cancel());pb.textContent=PLACE}};

 // ---------- state
 function size(){ta.style.height='24px';const f=open||focused(),n=f?lines():1;ta.style.height=n*24+'px';ta.style.overflowY=f&&ta.scrollHeight>120?'auto':'hidden';if(!f)ta.scrollTop=0;const h=S.barH+(n-1)*24;if(h!==T.h)to({h})}
 function sync(){const f=focused(),pk=picking(),rest=!open&&!f&&!pk,kb=S.kb?.(f)??0,help=!open&&(f||pk)&&!ta.value&&!talked()&&HT()-kb>=330,can=busy||!!text();for(const[k,v]of[['open',open],['full',full],['focus',f],['text',ta.value],['rest',rest],['has',talked()],['fresh',fresh],['on',shown],['starts',help]])root.dataset[k]=v?1:0;
  go.dataset.on=can?1:0;go.dataset.i=busy?'stop':'send';go.setAttribute('aria-label',busy?'Stop':'Send');can?go.removeAttribute('aria-disabled'):go.setAttribute('aria-disabled','true');go.inert=rest;chat.inert=!(rest&&talked());
  chat.setAttribute('aria-label',fresh?'See Marco’s answer':'Open your chat with Marco');starts.inert=!help;panel.inert=!open;big.inert=full;root.inert=!shown||busyElse;if(full!==was0){was0=full;xb.setAttribute('aria-label',full?'Back to the page':'Put the answer away');root.setAttribute('role',full?'dialog':'group');root.setAttribute('aria-label',full?'Chat with Marco':'Ask Marco');full?root.setAttribute('aria-modal','true'):root.removeAttribute('aria-modal')}if(f)settled();prompt(rest);size();to({c:full?0:1,o:open?1:0,n:help?44:0,k:kb});on.state?.(open?'sheet':f?'typing':'rest')}
 // an answer counts as seen only once it's on screen
 function saw(){if(open&&turn&&!busy&&!turn.seen){turn.seen=true;on.shown?.(turn.a)}}
 function show(){if(open)return;open=true;since=down;saw();fresh=false;stick=true;panel.inert=false;panel.style.visibility='visible';to({s:inside()},1);sync();on.opened?.()}
 function reopen(){show();panel.focus({preventScroll:true})}
 // the whole conversation, and back to the latest answer beside the page
 function expand(){if(!open||full)return;full=stick=true;since=down;sync();on.sized?.(true);if(!focused())panel.focus({preventScroll:true})}
 function shrink(){if(!full)return;full=false;stick=true;ta.blur();sync();on.sized?.(false);panel.focus({preventScroll:true})}
 const down1=()=>full?shrink():hide();
 function hide(back=true){if(!open)return;open=full=false;ta.blur();sync();on.closed?.(back);if(back&&root.dataset.pointer!=='1')ta.focus({preventScroll:true})}
 function shift(change){const e=cur.querySelector('.tq')||old,k=root.getBoundingClientRect().width/root.offsetWidth||1,a=e.getBoundingClientRect().top;change();hist();stick=true;settleScroll();const f=cur.querySelector('.tq'),n=(e.isConnected?e:f||old).getBoundingClientRect().top,d=(a-n)/k;if(!RM.matches&&Math.abs(d)>1&&open)to({y:V.y+d},1);to({y:0})}
 function carry(words,from,then,x=0){q.textContent=words;q.className='q on';inCard0=from;to({q:from,x},1);fly=then;root.dataset.fly=1}
 function land(){if(!fly)return;const f=fly;fly=null;f()}
 function step(s){const box=cur.querySelector('.steps');if(!box)return;const o=box.querySelector('.step:not(.out)'),e=document.createElement('p');e.className='step in';e.textContent=s;box.append(e);e.offsetWidth;e.classList.remove('in');if(o){o.classList.add('out');at(260,()=>o.remove())}}
 function settle(){unveil();const t=cur.querySelector('.turn');if(t){t.querySelectorAll('.row').forEach(e=>e.remove());t.querySelector('.tq').style.transform='';old.append(t)}cur.innerHTML=''}
 // a follow-up under an answer. Whatever you had typed stays in the field
 function askRow(b){if(busy)return;const R=root.getBoundingClientRect(),k=R.width/root.offsetWidth||1,from=(R.bottom-b.getBoundingClientRect().bottom)/k+10-seat();land();b.classList.add('gone');send(b.textContent,from)}
 function send(words=text(),from=null){if(!words||busy)return;settled();const own=from==null,was=open;land();drop();if(own){from=inCard();ta.value=''}on.asked?.(words);
  turn={q:words,a:reply(words,ctx)};busy=true;sent=since=down;root.dataset.fly=1;show();ta.blur();panel.focus({preventScroll:true}); // the keyboard goes down, so the answer has the room
  shift(()=>{settle();cur.innerHTML=`<div class="turn"><p class="tq wait">${esc(words)}</p><div class="steps"></div></div>`;cur.firstChild.turn=turn});to({s:inside()},!was);
  const tq=cur.querySelector('.tq'),n=Math.round(tq.offsetHeight/24);carry(words,from,()=>{tq.classList.remove('wait');q.className='q'},own?0:IN);to({q:S.barH+6+46,x:IN});q.classList.add('up');at(S.response*1250,land);
  const steps=[turn.a.cards.length?'Finding tickets that match':'Reading this page',...turn.a.cards.map(i=>`Reading ${THE[i]}`)],each=S.check/steps.length;
  steps.forEach((s,i)=>at(i?each*i:S.response*620,()=>{step(s);if(!RM.matches)to({l:T.h+S.held*(.55+.45*(i+1)/steps.length),a:.34+.2*(i+1)/steps.length})}));
  to({l:T.h*.4},1);to({l:T.h+S.held*.7});sync();say('Checking');if(!hold)at(S.check,answer)}
 function answer(){land();const A=turn.a,t=cur.querySelector('.turn'),d=document.createElement('div');d.className='ans';d.innerHTML=html(A);busy=false;
  shift(()=>{const s=t.querySelector('.steps');s.className='steps leave';t.append(d);at(200,()=>s.remove())});
  to({s:inside()});ctx=context(A,ctx);const seen=open;fresh=!seen;on.answered?.(A);sync();saw();say(seen?`${A.lead} ${A.body}`:'Your answer is ready');
  if(!seen||A.got==='not understood'||RM.matches){to({l:0,a:0});if(seen&&!RM.matches)d.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240/S.speed,easing:'cubic-bezier(.23,1,.32,1)'});return}
  reveal=d;sweep={t:now,from:V.l,to:reach(),a:V.a};wake()}
 // the question goes back in the field. If it was the first, so does everything else
 function stop(){if(!busy)return;land();drop();const words=turn.q;turn=null;busy=false;if(!ta.value)ta.value=words;to({l:0,a:0});if(old.firstChild){shift(()=>{cur.innerHTML='';const t=old.lastElementChild;turn=t.turn||null;if(turn)cur.append(t)});to({s:inside()})}else open=full=false;ta.focus({preventScroll:true});sync();if(!open){on.closed?.(false);setTimeout(()=>{if(!open&&!turn)cur.innerHTML=''},300)}say('Stopped. Your question is back in the box.')}

 // ---------- swipe
 const drag={start(y,t){g={y,t,ly:y,lt:t,v:0,on:0,s:root.getBoundingClientRect().width/root.offsetWidth||1,full,A:area(),R:Math.max(80,tall()-above(V.k)-V.h-area())}},
  move(y,t){if(!g)return 0;const d=(y-g.y)/g.s;if(!g.on){if(Math.abs(d)<6)return 0;g.on=1;g.y=y;if(focused())ta.blur();return 1}g.v=(y-g.ly)/g.s/Math.max(1,t-g.lt)*.7+g.v*.3;g.ly=y;g.lt=t;const e=(y-g.y)/g.s;to(g.full?{c:clamp(e/g.R)}:e>0?{o:clamp(1-e/g.A),c:1}:{o:1,c:clamp(1+e/g.R)},1);return 1},
  end(t){if(!g)return;const w=g.on,v=t-g.lt>90?0:g.v,{A,R}=g;g=null;if(!w)return;if(V.o<1)D.o=-v*1000/A;else D.c=v*1000/R;
   if(full)v>.45||V.c>.3&&v>-.2?shrink():to({c:0});else if(v>.45||V.o<.6&&v>-.2)hide();else if(v<-.45||V.c<.75&&v<.2)expand();else to({o:1,c:1})}};
 head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;head.setPointerCapture(e.pointerId);drag.start(e.clientY,e.timeStamp)});
 head.addEventListener('pointermove',e=>drag.move(e.clientY,e.timeStamp));for(const n of['pointerup','pointercancel'])head.addEventListener(n,e=>drag.end(e.timeStamp));
 const free=()=>scr.scrollTop<=0;
 scr.addEventListener('touchstart',e=>{if(e.touches.length===1&&free())drag.start(e.touches[0].clientY,e.timeStamp)},{passive:true});
 scr.addEventListener('touchmove',e=>{if(!g)return;const y=e.touches[0].clientY;if(!g.on&&y<g.y-4&&scr.scrollHeight>scr.clientHeight){g=null;return}if(drag.move(y,e.timeStamp)&&e.cancelable)e.preventDefault()},{passive:false});
 for(const n of['touchend','touchcancel'])scr.addEventListener(n,e=>drag.end(e.timeStamp));
 scr.addEventListener('pointerdown',e=>{if(e.target.closest('.row,.tix,.cta')&&focused())e.preventDefault()});
 scr.addEventListener('scroll',()=>{stick=scr.scrollHeight-scr.clientHeight-scr.scrollTop<12||Math.abs(scr.scrollTop-mark())<2;head.dataset.over=scr.scrollTop>4?1:0});

 // ---------- input
 const pointer=e=>{if(e.type==='pointerdown')down=e.timeStamp;root.dataset.pointer=e.type==='pointerdown'?1:0};addEventListener('pointerdown',pointer,true);addEventListener('keydown',pointer,true);
 // the browser would scroll the page to a field it focuses, so the tap focuses it without that. If an answer is waiting, the tap shows it
 card.addEventListener('mousedown',e=>{if(e.target.closest('button'))return e.target.closest('.go')&&e.preventDefault();if(!open&&!focused()&&(busy||fresh)){e.preventDefault();return reopen()}if(focused()&&e.target===ta)return;e.preventDefault();ta.focus({preventScroll:true})});
 chat.addEventListener('click',reopen);card.addEventListener('submit',e=>{e.preventDefault();busy?early()||stop():send()});
 ta.addEventListener('focus',()=>{stick=true;const n=ta.value.length;ta.setSelectionRange(n,n);on.focused?.();sync()});ta.addEventListener('blur',()=>setTimeout(sync,0));
 // the starting questions. A tap puts the words in the field and asks them: same field, no extra step
 starts.addEventListener('mousedown',e=>e.preventDefault());deck.addEventListener('mousedown',e=>{if(focused())e.preventDefault()});
 starts.addEventListener('click',e=>{const b=e.target.closest('.st');if(!b||busy)return;ta.value=spoken(b.textContent);on.starter?.(b.textContent);send()});
 for(const n of['focusin','focusout'])starts.addEventListener(n,()=>setTimeout(sync,0));
 ta.addEventListener('input',()=>{size();sync()});
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(!busy)send()}});
 addEventListener('keydown',e=>{if(e.key!=='Escape'||busyElse||!open&&!focused()&&!picking())return;e.preventDefault();open?busy?stop():down1():picking()?ta.focus({preventScroll:true}):ta.blur()});
 // the page stays live beside an answer, so the second tap of a double tap on send must not press whatever is now under it
 document.addEventListener('click',e=>{if(open&&early(sent)&&!e.target.closest?.('#sheet')){e.preventDefault();e.stopImmediatePropagation()}},true);
 // a tap anywhere on the page puts the field away. If the tap was on a button, the button still does its job
 document.addEventListener('click',e=>{if(!full&&focused()&&!e.target.closest?.('#sheet'))ta.blur()},true);
 scrim.addEventListener('mousedown',e=>e.preventDefault());scrim.addEventListener('click',()=>early()||shrink());xb.addEventListener('click',()=>busy&&early(sent)||down1());big.addEventListener('click',()=>early()||expand());
 scr.addEventListener('click',e=>{if(early())return;const b=e.target.closest('.row');if(b)return askRow(b);const d=e.target.closest('[data-dates]');if(d)return on.dates?.(+d.dataset.dates);const t=e.target.closest('.tix');if(t)on.ticket?.(+t.dataset.i)});

 // for the tuning page (tune-command-bar.html): back to an untouched visit (gone: before the bar has arrived), and a chat that has already happened
 function reset(gone){hide(false);turn=null;land();drop();unveil();settled();g=null;hold=busy=fresh=false;turn=null;ctx=undefined;q.className='q';root.dataset.fly=0;old.innerHTML=cur.innerHTML='';ta.value='';ta.blur();if(gone)shown=false;sync();to({s:0,n:0,c:1,o:0,k:0,h:S.barH,q:0,x:0,y:0,l:0,a:0},1)}
 function past(list){for(const w of list){const a=reply(w,ctx),d=document.createElement('div');ctx=context(a,ctx);d.className='turn';d.turn={q:w,a,seen:true};d.innerHTML=`<p class="tq">${esc(w)}</p><div class="ans">${html(a)}</div>`;d.querySelectorAll('.row').forEach(e=>e.remove());old.append(d)}cur.innerHTML='';sync()}
 const reach=()=>Math.min(T.h+Math.min(reveal.offsetHeight,full?600:room(T.k,T.h))+30,430)+S.softness*2.2;
 function apply(){if(sweep&&reveal&&S.scrub!=null)sweep.to=reach();for(const[k,v]of Object.entries({'--side':S.side+'px','--gap':'0px','--fs':S.text+'px','--h':S.barH+'px','--r':S.barR+'px','--sh':S.shadow,'--btn':S.button,'--caret':S.colours[0],'--k':1/S.speed}))root.style.setProperty(k,v);light?.apply();size();to({h:T.h},1);if(hold&&busy&&!RM.matches)to({l:T.h+S.held,a:.54});sync()}
 ta.setAttribute('aria-label',ABOUT+PLACE);apply();
 const grow=new ResizeObserver(()=>{if(open)to({s:inside()})});grow.observe(old);grow.observe(cur);addEventListener('resize',()=>wake());
 return{apply,close:hide,reopen,expand,shrink,get isFull(){return full},ta,reset,past,set hold(v){hold=v},get rising(){return!!sweep},arrive(){if(shown)return;shown=true;sync();teach()},behind(v){busyElse=v;if(v&&focused())ta.blur();sync()},get isOpen(){return open},get typing(){return!open&&(focused()||picking())},get draft(){return ta.value},get talked(){return talked()},get state(){return open?busy?'busy':turn?'done':'ask':'rest'}}}

// Its row in the page: the page ends above it, so it can't cover a booking button.
export const commandRow=()=>'<div class="crow"></div>';
// When it arrives. 'now': there from the start. 'cta': once a Check availability has been fully on screen and you've begun to scroll, on a pause, and never where a button is about to be tapped.
// Then it stays for the rest of the visit
export function trigger({app,pg,when,log,arrive}){
 let on=false,seen=false,moved=false,rest=0;const btns=[...pg.querySelectorAll('.btn')],main=btns.filter(e=>!e.matches('.two')),from=e=>{let t=0;for(;e&&e!==pg;e=e.offsetParent)t+=e.offsetTop;return t};
 const full=(s,H)=>main.some(e=>{const t=from(e);return t>=s&&t+e.offsetHeight<=s+H}),clear=(s,H)=>!btns.some(e=>{const t=from(e);return t<s+H&&t+e.offsetHeight>s+H-ROW-8});
 const show=()=>{if(on)return;on=true;app.dataset.bar=1;arrive();log('bar shown')};
 function check(){if(!on&&!app.inert&&seen&&moved&&clear(pg.scrollTop,pg.clientHeight))show()}
 function sync(){if(on||!pg.clientHeight)return;clearTimeout(rest);if(full(pg.scrollTop,pg.clientHeight))seen=true;if(pg.scrollTop>0)moved=true;rest=setTimeout(check,160)}
 app.dataset.bar=0;if(when==='now')show();else{pg.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync()}
 return{sync,under:()=>false,again(){clearTimeout(rest);on=seen=moved=false;app.dataset.bar=0} /* tuning page: before it arrives */,jumped(){if(pg.scrollTop>from(main[0]))return show();sync()} /* a jump, not a scroll: nobody is about to tap */,get on(){return on},
  // the first scroll offset at which it would be there, on this screen
  bottom(){if(when==='now')return-1;const H=pg.clientHeight+(on?ROW:0);let was=false;for(let s=1;s<4000;s++){was||=full(s,H)||full(0,H);if(was&&clear(s,H))return s-1}return 4000}}}
