// Marco's swipe sheet: the composer, the chat and the sample answers. Adapted from composer/js/sheet.js.
// What changed: it has no place of its own on the page. open() is told which entry was touched, and that entry's portrait,
// words or whole field travel to the bottom of the sheet, then back when it closes. Your own draft is never overwritten.
// S.read (Always there): answers come from ask.js, the same ones the command bar gives. The earlier options keep their own matching.
// twin: the entry is a copy of this very field, so it lines up with it on every side. S.ask: one label that never changes, at rest or in the chat.
import {clamp,mix,esc,ico,CARD,lost,answerHTML,makeLight} from './parts.js';import {portrait} from './portrait.js';import {match,firstFor,rowFor,ticketName,cardsOf,callName,bookRows} from './tickets.js';import {reply,context,html,THE} from './ask.js';import {makeGlow,LOOK} from './glow.js';
const WAIT=140,{ANSWERS}=TALK,ASK='Ask anything about the Vatican',IN=-46,CH=860,UNDER=60,LOW=264; // CH: light canvas. UNDER: sheet that hangs below the screen, so a bounce never shows a gap

const PLANE='<svg class="a" viewBox="8 8 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23.543 9.64469C24.3301 9.40427 25.1048 9.3331 25.7563 9.81741C26.411 10.3041 26.558 11.066 26.5424 11.8838C26.5271 12.6903 26.3476 13.7545 26.1246 15.0772L25.3116 19.898C25.1673 20.7533 25.0479 21.4616 24.8752 22.001C24.6937 22.5679 24.4211 23.0574 23.8982 23.3632C23.377 23.6682 22.8151 23.6687 22.2283 23.5538C21.6749 23.4456 21 23.2131 20.1844 22.931L20.1787 22.9393L19.4821 23.9426C19.4772 23.9496 19.4722 23.9566 19.467 23.9634L19.437 24.0032C18.8392 24.7924 18.3521 25.4356 17.9379 25.8563C17.5502 26.2502 17.0111 26.6782 16.3462 26.5009C15.6407 26.3129 15.4463 25.632 15.3707 25.1063C15.2903 24.5474 15.2903 23.7696 15.2904 22.8273V21.2382L22.1654 13.8329L13.4154 20.5858C12.4568 20.2453 11.6675 19.9424 11.069 19.6368C10.2268 19.2066 9.51043 18.6465 9.4597 17.7312C9.40894 16.8152 10.0599 16.1804 10.8497 15.6618C11.6537 15.1339 12.8475 14.5697 14.3546 13.8574L20.5553 10.9266C21.7806 10.3475 22.7645 9.88244 23.543 9.64469Z"/></svg>';
export function swipesheet(root,S,on={}){
 // replies are instant here, so check stands in for the network. ?wait=0 or ?wait=4000 tries others, ?fail=1 a reply that never comes
 if(S.read){const u=new URLSearchParams(location.search),w=u.get('wait');Object.assign(S,LOOK);if(w)S.check=+w;S.fail=u.get('fail')==='1'}
 root.className='mc ms';root.setAttribute('role','group');root.setAttribute('aria-label','Ask Marco');
 root.innerHTML=`<p class="sr" role="status"></p><div class="scrim"></div><section class="panel" tabindex="-1" role="dialog" aria-modal="true" aria-label="Chat with Marco"><canvas></canvas>
 <div class="scroll"><div class="thread"><div class="old"></div><div class="now"></div></div></div>
 <header><i class="grab"></i><b>Marco</b><small></small><button type="button" class="x on" aria-label="Close the chat">${ico('','<path d="m6 6 8 8m0-8-8 8"/>')}</button></header></section><div class="mate">${portrait(1)}</div>${CARD.replace(/<svg class="a"[^]*?<\/svg>/,PLANE)}<p class="q" aria-hidden="true"></p>`;
 const $=s=>root.querySelector(s),panel=$('.panel'),scrim=$('.scrim'),scr=$('.scroll'),old=$('.old'),cur=$('.now'),head=$('header'),card=$('.card'),mate=$('.mate'),ta=$('textarea'),ph=$('.ph'),go=$('.go'),q=$('.q'),small=$('header small'),live=$('.sr'),cv=$('canvas');cv.style.height=CH+'px';
 const RM=matchMedia('(prefers-reduced-motion: reduce)'),W=root,HT=()=>W.offsetHeight||844,foot=()=>{const f=S.foot?.()??28;return S.read?Math.max(12,f-V.k):f},/* the keyboard covers the home indicator, so its room isn't added twice */tall=()=>Math.round(HT()*S.tall/100),
 // the sheet is as tall as what's in it, between a comfortable minimum and S.tall. It grows with an answer and with the keyboard
 inside=()=>old.offsetHeight+cur.offsetHeight,height=()=>S.read?tall():Math.round(clamp(V.s+70+foot()+V.k+V.h,LOW,tall())), // Always there opens at its full height and stays there
 mark=()=>{const t=S.read&&cur.querySelector('.turn');return t?t.offsetTop-64:1e6}, // the question goes to the top when it's asked and stays there, so nothing moves when the answer lands
  under=()=>tall()-foot()-V.k-V.h-70; // the chat's height below the header

 // ---------- clock and springs. o: sheet open. c: composer back at its place in the page. k: keyboard. h: composer. q, x: travelling question. y: earlier messages making room. l, a: light
 let raf=0,last=0,now=0,jobs=[],sweep=null,reveal=null;
 let lent=false,O={},R={},quick=false,settled=true;
 const V={s:0,c:1,o:0,k:0,h:S.barH,q:0,x:0,y:0,l:0,a:0},T={...V},D={s:0,c:0,o:0,k:0,h:0,q:0,x:0,y:0,l:0,a:0};
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},at=(ms,f)=>{jobs.push({t:now+ms,f});wake()},drop=()=>{jobs=[];sweep=null};
 const to=(o,snap)=>{if(glow){delete o.l;delete o.a}Object.assign(T,o);if(snap||quick||RM.matches)for(const k in o){V[k]=o[k];D[k]=0}wake()};
 function tick(n){raf=0;const dt=clamp((n-last)/1000,0,.05)*S.speed;last=n;now+=dt*1000;
  for(const j of jobs.filter(j=>j.t<=now)){jobs.splice(jobs.indexOf(j),1);j.f()}
  let busy=!!jobs.length||V.a>0;
  for(const k in V){if(sweep&&(k==='l'||k==='a'))continue;const soft=k==='l'||k==='a',w=2*Math.PI/(k==='h'?.2:soft?.7:k==='o'?S.response*1.15:S.response),z=soft||k==='h'||k==='k'?1:1-S.bounce,e=k==='o'||k==='a'||k==='c'?.0005:.05;
   if(Math.abs(V[k]-T[k])<e&&Math.abs(D[k])<e*20){V[k]=T[k];D[k]=0;continue}busy=true;
   for(let i=0;i<4;i++){const d=dt/4;D[k]+=(-w*w*(V[k]-T[k])-2*z*w*D[k])*d;V[k]+=D[k]*d}}
  if(sweep&&S.scrub!=null)sweep.t=now-S.scrub*S.travel; // the tuning page can hold the light part-way
  if(sweep){const t=clamp((now-sweep.t)/S.travel),e=1-(1-t)**2.4;V.l=mix(sweep.from,sweep.to,e);V.a=mix(sweep.a,1,clamp(t*5))*(1-clamp((t-.5)/.5)**1.5);busy=true;if(t===1){V.a=T.a=V.l=T.l=0;sweep=null;unveil()}}
  pose();if(glow&&glow.tick(now))busy=true;if(busy)raf=requestAnimationFrame(tick)}
 const unveil=()=>{if(reveal)reveal.style.webkitMaskImage=reveal.style.maskImage='none';reveal=null};
 const base=()=>foot()+V.k+UNDER,glow=S.read?makeGlow(cv,S):null,light=glow?null:makeLight(cv,S,base,CH);
 let stick=true;
 function pose(){const H=height(),b=foot()+V.k,f=R.field,m=R.mate,down=b-V.c*(b+V.h+40);
  panel.style.height=H+UNDER+'px';panel.style.transform=`translate3d(0,${(1-V.o)*(H+30)+UNDER}px,0)`;
  scrim.style.opacity=clamp(V.o)*S.dim;
  // the field you touched is the field you write in. Any other entry brings only its portrait, and the field rises with the sheet
  const cb=f?Math.max(mix(b,HT()-f.bottom,V.c),V.k*1.064+12):down;card.style.bottom=cb+'px';card.style.height=(f?mix(V.h,f.height,clamp(V.c)):V.h)+'px';
  mate.style.bottom=(m&&!f?b:cb)+'px';mate.style.transform=m&&f?`translate3d(${(m.left-S.side)*V.c}px,${(m.top+48-f.bottom)*V.c}px,0) scale(${mix(1,m.width/45,clamp(V.c))})`:m?`translate3d(${(m.left-S.side)*V.c}px,${(m.top-(HT()-b-48))*V.c}px,0) scale(${mix(1,m.width/45,clamp(V.c))})`:'';
  const home=!open&&V.c>(O.twin?.9995:.985)&&V.o<.004;if(home!==settled){settled=home;root.style.visibility=home?'hidden':'visible';if(home){give();on.settled?.()}}
  if(open&&lent&&V.c<.01&&!O.twin)give(); // it has arrived; the page behind gets its own copy back. A twin is the same field, so its place stays empty until it returns
  const r=Math.min(S.barR,V.h/2);scr.style.bottom=UNDER+b+V.h-r+'px';scr.style.paddingBottom=r+6+'px';if(glow){const t=cur.querySelector('.turn');if(t)t.style.minHeight=under()+'px';cv.style.transform=`translate3d(0,${-(UNDER+b+V.h-40)}px,0)`}if(stick)scr.scrollTop=mark();
  const off=Math.max(0,(1-V.o)*(H+30));scr.style.clipPath=off>.5?`inset(0 0 ${off}px)`:'';on.lift?.(V.k);scr.style.opacity=clamp(1-V.c*6);go.style.opacity=f?clamp(1-V.c*2):'';ta.style.transform=f&&O.twin&&V.c>0?`translateY(${(f.height-S.barH)/2*V.c}px)`:'';if(f&&O.twin){const c=V.c;card.style.left=mix(S.side+53,f.left,c)+'px';card.style.right=mix(S.side,W.offsetWidth-f.right,c)+'px'}else if(card.style.left)card.style.left=card.style.right=''; // the composer stays put while the sheet moves, so the chat is cut off behind it
  q.style.transform=`translate3d(${V.x}px,${-(b+V.q)}px,0)`;
  const y=V.y?`translate3d(0,${V.y}px,0)`:'';old.style.transform=y;const tq=cur.querySelector('.tq');if(tq)tq.style.transform=y;
  if(reveal&&sweep){const f=S.edge,m=mix(-f,V.l-V.h,clamp((now-sweep.t)/S.travel*7))+(S.read?Math.max(0,scr.scrollHeight-scr.clientHeight-scr.scrollTop):0);reveal.style.webkitMaskImage=reveal.style.maskImage=`linear-gradient(to top,#000 ${m-f}px,#0000 ${m+f*.4}px)`}
  light?.pose(V.l+base(),V.a)}
 // l is measured from the composer's bottom edge

 // ---------- state
 let tk=null,draft='',mine=true,st='ask',open=false,turn=null,ctx,fly=null,top0=0,hold=false,g=null,fresh=false,since=0,sent=0,down=0,told='';
 // the second tap of a double tap lands on whatever has just arrived. It isn't meant for that
 const early=(from=since)=>S.read&&down>from&&down-from<320;
 // an answer counts as seen only once it's on screen
 const saw=()=>{if(S.read&&open&&turn&&st!=='busy'&&!turn.seen){turn.seen=true;on.shown?.(turn.a)}};
 const text=()=>ta.value.trim(),say=t=>{live.textContent='';setTimeout(()=>live.textContent=t,30)},focused=()=>document.activeElement===ta;
 const hint=t=>{if(ph.dataset.t===t)return;ph.dataset.t=t;if(!ph.textContent){ph.textContent=t;return}ph.classList.add('off');setTimeout(()=>{ph.textContent=t;ph.classList.remove('off')},140/S.speed)};
 const lines=()=>clamp(Math.round(ta.scrollHeight/24),1,5);
 function size(){ta.style.height='24px';const n=lines();ta.style.height=n*24+'px';ta.style.overflowY=ta.scrollHeight>120?'auto':'hidden';const h=S.barH+(n-1)*24;if(h!==T.h)to({h})}
 function sync(){const busy=st==='busy',can=busy||!!text(),f=focused();root.dataset.open=open?1:0;root.dataset.focus=f?1:0;root.dataset.text=ta.value?1:0;
  go.dataset.on=can?1:0;go.dataset.i=busy?'stop':'send';go.setAttribute('aria-label',busy?'Stop':'Send');can?go.removeAttribute('aria-disabled'):go.setAttribute('aria-disabled','true');
  hint(S.ask||(turn||old.firstChild?'Ask a follow-up':tk!=null?'Ask about this ticket':ASK));root.inert=!open;small.textContent=tk!=null?ticketName(tk):'';head.dataset.tk=tk!=null?1:0;to({c:open?0:1,o:open?1:0,k:S.kb?.(f&&open)??0});on.state?.(open?st:'rest',f&&open);if(S.read){const w=open?'':st==='busy'?'busy':fresh?'ready':turn||old.firstChild?'talked':'';if(w!==told)on.waiting?.(told=w)}}
 // earlier messages slide to their new place instead of jumping
 function shift(change){const e=cur.querySelector('.tq')||old,k=W.getBoundingClientRect().width/W.offsetWidth||1,a=e.getBoundingClientRect().top;change();stick=true;scr.scrollTop=mark();const f=cur.querySelector('.tq');const n=(e.isConnected?e:f||old).getBoundingClientRect().top,d=(a-n)/k;if(!RM.matches&&Math.abs(d)>1&&open)to({y:V.y+d},1);to({y:0})}
 function intro(){if(turn||old.firstChild||cur.querySelector('.hello'))return;cur.innerHTML=`<div class="hello">${tk!=null?rowFor(tk)+'<p>What would you like to know?</p>':S.read?'<div class="greet"><h2>What would you like to know about the Vatican?</h2><p>I can compare tickets, explain what’s included and help you pick a time. Ask as much as you like.</p></div>':''}${firstFor(tk).map(t=>`<button type="button" class="row">${esc(t)}</button>`).join('')}</div>`}
 // the entry lends its portrait, words or field while the sheet has them
 const seen=e=>{if(!e?.isConnected)return null;const r=e.getBoundingClientRect(),w=on.window?.(e)||{top:0,bottom:HT()};return r.width&&r.bottom>w.top+4&&r.top<w.bottom-4?r:null};
 const aim=()=>{R={mate:seen(O.mate),field:seen(O.field)}},lend=(w=1)=>{lent=true;for(const e of[O.mate,O.field,w&&O.words])if(e)e.style.visibility='hidden'},give=()=>{lent=false;for(const e of[O.mate,O.field,O.words])if(e)e.style.visibility=''};
 function show(){if(open)return;open=true;glow?.warm();since=down;fresh=false;saw();root.inert=false;root.style.visibility='visible';settled=false;intro();stick=true;to({s:inside()},1);sync()}
 // Only an entry with a fixed home is flown back to: that shows where Marco lives. Entries in the page are simply there again
 function hide(back=true){if(!open)return;const by=O.from;open=false;glow?.finish(now);ta.blur();if(!mine){ta.value=draft;draft='';mine=true;size()}if(back&&O.stays){aim();if(R.mate)lend(0)}else{give();R={}}sync();quick=false;on.closed?.(by,back)}
 // o: from (gets focus back), mate, field, words (elements), text, focus, send, ticket, keyboard
 function enter(o){if(open)return;if(st!=='busy'){land();drop();if(glow)glow.off()}const again=!settled&&(O.from===o.from||!!o.field&&O.field===o.field);give();O=o;aim();quick=!!o.keyboard;const about=o.ticket??null;if(about!==tk){tk=about;ctx=undefined;if(cur.querySelector('.hello'))cur.innerHTML=''}
  if(!again&&(R.mate||R.field))to({c:1},1);const w=seen(o.words),words=o.text;lend(!o.twin);if(S.read&&words&&st==='busy'&&!ta.value){ta.value=words;size()} // one question at a time: the next one waits in the field
  if(words&&st!=='busy'){if(mine)draft=ta.value||draft;ta.value=words;mine=false;size()}
  const from=w?HT()-w.bottom-foot()-V.k:null,x=w?w.left-(S.side+65):0;
  if(words&&o.send&&st!=='busy'){send(o.twin?{still:true}:from==null?undefined:{from,x});panel.focus({preventScroll:true});quick=false;return}
  show();if(words&&from!=null&&!quick&&!RM.matches&&st!=='busy'){root.dataset.fly=root.dataset.wait=1;for(const e of cur.querySelectorAll('.hello .row'))if(e.textContent===words)e.remove();carry(words,from,()=>{q.className='q';root.dataset.fly=root.dataset.wait=0},x);to({q:inCard(),x:0});at(S.response*1000,land)}
  if(o.focus)ta.focus({preventScroll:true});else panel.focus({preventScroll:true});sync();quick=false}
 function carry(words,from,then,x=0){q.textContent=words;q.className='q on';to({q:from,x},1);fly=then}
 function land(){if(!fly)return;const f=fly;fly=null;f()}
 const inCard=()=>(T.h-lines()*24)/2;
 // his starting points and follow-ups are finished questions, so a tap asks them. Anything you had typed is kept
 function askRow(b){if(st==='busy')return;const R=root.getBoundingClientRect(),k=R.width/root.offsetWidth||1,from=(R.bottom-b.getBoundingClientRect().bottom)/k+10-(foot()+V.k);land();if(mine)draft=ta.value||draft;const again='again'in b.dataset;ta.value=again?turn.q:b.textContent;if(again)cur.innerHTML='';mine=false;size();b.classList.add('gone');panel.focus({preventScroll:true});send({from,x:IN})}
 function step(s){const box=cur.querySelector('.steps');if(!box)return;const o=box.querySelector('.step:not(.out)'),e=document.createElement('p');e.className='step in';e.textContent=s;box.append(e);e.offsetWidth;e.classList.remove('in');if(o){o.classList.add('out');at(260,()=>o.remove())}}
 // the finished turn joins the ones above it; its follow-up suggestion has done its job
 function settle(){unveil();if(glow?.rising)glow.off();const t=cur.querySelector('.turn');if(t){t.querySelectorAll('.row').forEach(e=>e.remove());t.querySelector('.tq').style.transform=t.style.minHeight='';old.append(t)}cur.innerHTML=''}
 function send(at0){const words=text();if(!words||st==='busy')return;show();land();drop();const from=at0?.from??(V.h-lines()*24)/2;on.asked?.(words,tk);
  const mineTurn=turn={q:words,a:S.read?reply(words,ctx):match(words,ctx,tk)};st='busy';sent=since=down;
  shift(()=>{settle();cur.innerHTML=`<div class="turn"><p class="tq wait">${esc(words)}</p><div class="steps"></div></div>`});
  ta.value=draft;draft='';mine=true;size();const tq=cur.querySelector('.tq');tq.style.transform='';
  const dest=glow?tall()-S.foot()-64-tq.offsetTop-tq.offsetHeight:T.h+6+46; // Always there: its own place at the top. Otherwise above one line of progress
  if(at0?.still)tq.classList.remove('wait');else carry(words,from,()=>{tq.classList.remove('wait');q.className='q'},at0?.x||0);top0=dest;to({q:dest,x:IN});q.classList.add('up');at(S.response*(glow?1600:1150),land);
  const steps=S.read?[turn.a.cards.length?'Finding tickets that match':'Reading this page',...turn.a.cards.map(i=>`Reading ${THE[i]}`)]:[tk!=null?'Reading this ticket':'Finding tickets that match',...cardsOf(turn.a).map(i=>`Reading ${callName(i)}`)],each=glow?700:S.check/steps.length; // Always there never knows how long a reply will take, so its lines keep their own pace
  steps.forEach((s,i)=>at(i?each*i:glow?WAIT:S.response*520,()=>{if(turn!==mineTurn||st!=='busy')return;step(s);if(!RM.matches)to({l:T.h+S.held*(.55+.45*(i+1)/steps.length),a:.62+.3*(i+1)/steps.length})}));
  to({l:T.h*.4},1);to({l:T.h+S.held*.7});ta.blur();if(S.read)panel.focus({preventScroll:true});sync();say('Checking');if(glow){glow.room(region());if(!RM.matches)glow.think(now)}if(!hold)at(S.check,()=>S.fail?failed():answer())}
 // the light's space: from the question down to the composer, with the keyboard where it's going
 const region=()=>{const t=cur.querySelector('.turn'),q=t.querySelector('.tq');return tall()-S.foot()-T.k-T.h-64-(q.offsetTop+q.offsetHeight)-10};
 // no reply. The question stays where it is, and says so at once, with no light
 function failed(){const t=cur.querySelector('.turn'),d=document.createElement('div');d.className='ans';d.innerHTML='<p class="say"><b>That didn’t go through.</b> Check your connection and try again.</p><button type="button" class="row" data-again>Try again</button>';t.querySelector('.steps').remove();t.append(d);turn.seen=true;st='ask';fresh=false;glow.out(now);sync();say(d.querySelector('.say').textContent)}
 function answer(){if(!glow)land();const A=S.read?turn.a:ANSWERS[turn.a],t=cur.querySelector('.turn'),d=document.createElement('div');d.className='ans';if(S.read)st='ask';d.innerHTML=S.read?html(A,true):answerHTML(turn.a,bookRows(turn.a,tk));
  shift(()=>{const s=t.querySelector('.steps');s.className='steps leave';t.append(d);at(200,()=>s.remove())});
  st='ask';ctx=S.read?context(A,ctx):turn.a;const seen=open;fresh=!seen;on.answered?.(turn.a);sync();saw();say(`${A.lead} ${A.body}`);
  if(!seen||(S.read?!/^(answered|small talk)$/.test(A.got):lost(turn.a))||RM.matches||glow&&!glow.ok){glow?.out(now);to({l:0,a:0});if(seen&&!RM.matches)d.animate(glow?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:(glow?160:240)/S.speed,easing:'cubic-bezier(.23,1,.32,1)'});return}
  if(glow){glow.room(region());pose();return glow.rise(now,d,()=>(cv.getBoundingClientRect().bottom-d.getBoundingClientRect().top)/(root.getBoundingClientRect().width/root.offsetWidth||1)),wake()}
  reveal=d;sweep={t:now,from:V.l,to:reach(),a:V.a};wake()}
 function stop(){if(st!=='busy')return;land();drop();glow?.out(now);const words=turn.q;turn=null;st='ask';if(ta.value)draft=ta.value;ta.value=words;mine=true;size();const t=cur.querySelector('.tq');t.classList.add('wait');root.dataset.fly=1;carry(words,glow?top0:T.h+52,()=>{q.className='q';root.dataset.fly=0},IN);
  shift(()=>{cur.innerHTML='';intro()});to({q:inCard(),x:0,l:0,a:0});at(S.response*900,land);if(open)ta.focus({preventScroll:true});sync();say('Stopped. Your question is back in the box.')}

 // ---------- swipe. The sheet follows the finger; a flick or a third of the way closes it
 const drag={start(y,t){g={y,t,ly:y,lt:t,v:0,on:0,s:root.getBoundingClientRect().width/root.offsetWidth||1}},
  move(y,t){if(!g)return 0;const d=(y-g.y)/g.s;if(!g.on){if(Math.abs(d)<6)return 0;g.on=1;g.y=y;if(focused())ta.blur();return 1}g.v=(y-g.ly)/g.s/Math.max(1,t-g.lt)*.7+g.v*.3;g.ly=y;g.lt=t;const e=(y-g.y)/g.s;to({o:e<0?1+Math.sqrt(-e)*1.3/height():1-e/(height()+30)},1);return 1},
  end(t){if(!g)return;const w=g.on,v=t-g.lt>90?0:g.v,o=V.o;g=null;if(!w)return;D.o=-v*1000/height();if(v>.45||o<.66&&v>-.2)hide();else to({o:1})}};
 head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;head.setPointerCapture(e.pointerId);drag.start(e.clientY,e.timeStamp)});
 head.addEventListener('pointermove',e=>drag.move(e.clientY,e.timeStamp));for(const n of['pointerup','pointercancel'])head.addEventListener(n,e=>drag.end(e.timeStamp));
 // inside the chat the same swipe works once it is scrolled to the top
 const free=()=>scr.scrollTop<=0;
 scr.addEventListener('touchstart',e=>{if(e.touches.length===1&&free())drag.start(e.touches[0].clientY,e.timeStamp)},{passive:true});
 scr.addEventListener('touchmove',e=>{if(!g)return;const y=e.touches[0].clientY;if(!g.on&&y<g.y-4&&scr.scrollHeight>scr.clientHeight){g=null;return}if(drag.move(y,e.timeStamp)&&e.cancelable)e.preventDefault()},{passive:false});
 for(const n of['touchend','touchcancel'])scr.addEventListener(n,e=>drag.end(e.timeStamp));
 // with a mouse, drag the chat the same way
 scr.addEventListener('pointerdown',e=>{if(e.target.closest('.row,.tix,.cta')&&document.activeElement===ta)e.preventDefault()}); // keep the keyboard up, or the row moves away mid-press
 scr.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&free())drag.start(e.clientY,e.timeStamp)});
 addEventListener('pointermove',e=>{if(g&&e.pointerType==='mouse'&&!head.hasPointerCapture(e.pointerId))drag.move(e.clientY,e.timeStamp)});
 addEventListener('pointerup',e=>{if(g&&e.pointerType==='mouse'){if(g.on)scr.addEventListener('click',c=>{c.stopPropagation();c.preventDefault()},{capture:true,once:true}),setTimeout(()=>scr.click(),0);drag.end(e.timeStamp)}});
 scr.addEventListener('scroll',()=>{stick=S.read&&cur.querySelector('.turn')?Math.abs(scr.scrollTop-mark())<2:scr.scrollHeight-scr.clientHeight-scr.scrollTop<12;head.dataset.over=scr.scrollTop>4?1:0});

 // ---------- input
 // touching, scrolling or typing ends the reveal at once: the answer matters more than the light
 if(glow)for(const n of['pointerdown','wheel','keydown'])root.addEventListener(n,()=>{glow.finish(now);wake()},{passive:true,capture:true});
 const pointer=e=>{if(e.type==='pointerdown')down=e.timeStamp;root.dataset.pointer=e.type==='pointerdown'?1:0};addEventListener('pointerdown',pointer,true);addEventListener('keydown',pointer,true);
 card.addEventListener('pointerdown',e=>{if(!e.target.closest('textarea,.go')){e.preventDefault();ta.focus()}});go.addEventListener('pointerdown',e=>e.preventDefault());
 mate.addEventListener('pointerdown',e=>e.preventDefault());mate.addEventListener('click',()=>ta.focus({preventScroll:true}));
 card.addEventListener('submit',e=>{e.preventDefault();st==='busy'?early()||stop():send()});
 ta.addEventListener('focus',()=>{show();stick=true;sync()});ta.addEventListener('blur',()=>setTimeout(sync,0));
 ta.addEventListener('input',()=>{if(fly&&st!=='busy'){jobs=[];land()}mine=true;size();sync()});
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(st!=='busy')send()}});
 addEventListener('keydown',e=>{if(e.key!=='Escape'||!open)return;e.preventDefault();st==='busy'?stop():hide()});
 if(S.read)scrim.addEventListener('mousedown',e=>e.preventDefault());scrim.addEventListener('click',()=>early()||hide());head.querySelector('button').addEventListener('click',()=>S.read&&st==='busy'&&early(sent)||hide());
 scr.addEventListener('click',e=>{if(early())return;const b=e.target.closest('.row');if(b)return askRow(b);const d=e.target.closest('[data-dates]');if(d)return on.dates?.(+d.dataset.dates);const t=e.target.closest('.tix');if(t)on.ticket?.(+t.dataset.i)});

 // for the tuning page (tune.html): back to an untouched visit, and a chat that has already happened
 function reset(){hide(false);land();drop();unveil();glow?.off();hold=false;turn=tk=null;ctx=undefined;fresh=false;st='ask';q.className='q';root.dataset.fly=root.dataset.wait=0;old.innerHTML=cur.innerHTML='';draft='';mine=true;ta.value='';size();sync();to({c:1,o:0,k:0,h:S.barH,q:0,x:0,y:0,l:0,a:0},1)}
 function past(list){for(const w of list){const a=reply(w,ctx),d=document.createElement('div');ctx=context(a,ctx);d.className='turn';d.innerHTML=`<p class="tq">${esc(w)}</p><div class="ans">${html(a,true)}</div>`;d.querySelectorAll('.row').forEach(e=>e.remove());old.append(d)}cur.innerHTML='';sync()}
 const reach=()=>(S.read?Math.min(T.h+reveal.offsetHeight+30,tall()-90):Math.min(T.h+reveal.offsetHeight+30,430))+S.softness*2.2;
 function apply(){if(sweep&&reveal&&S.scrub!=null)sweep.to=reach();for(const[k,v]of Object.entries({'--side':S.side+'px','--gap':'0px','--fs':S.text+'px','--h':S.barH+'px','--r':S.barR+'px','--sh':S.shadow,'--btn':S.button,'--caret':S.colours[0],'--k':1/S.speed}))root.style.setProperty(k,v);
  light?.apply();glow?.apply();size();to({h:T.h},1);if(st==='busy')to({l:T.h+S.held,a:.92});sync()}
 if(S.read){root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Chat with Marco');panel.setAttribute('role','group');panel.removeAttribute('aria-modal')} // the field is outside the panel, so the dialog is what holds them both
 apply();
 root.style.visibility='hidden';
 const grow=new ResizeObserver(()=>{if(open)to({s:inside()})});grow.observe(old);grow.observe(cur);
 return{apply,enter,close:hide,ta,reset,past,set hold(v){hold=v},get rising(){return glow?glow.rising:!!sweep},get isOpen(){return open},get draft(){return mine?ta.value:draft},get talked(){return!!(turn||old.firstChild)},get state(){return open?st==='busy'?'busy':turn?'done':'ask':'rest'}}}
