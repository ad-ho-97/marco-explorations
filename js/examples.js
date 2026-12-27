// Example questions under the row. When they first come into view they glide in for five seconds and settle on the most useful one,
// which shows there are more to swipe to. Then they are an ordinary strip. A tap asks the question.
import {PLACE} from './settings.js';
// the most useful first: many people only see the first two. Every one has an answer read off this page
export const EXAMPLES=['Which ticket should I book?','Do I skip the line?','Can I cancel for free?','Is St. Peter’s Basilica included?','When is it quietest?','How long does it take?','How far ahead should I book?'];
const FAR=170,MS=5000;
export const examples=()=>`<div class="exs" role="group" aria-label="Example questions about ${PLACE}"><div class="ext">${EXAMPLES.map(q=>`<button type="button" class="eq" data-ask="send">${q}</button>`).join('')}</div></div>`;
export function drift(box,root,log){
 const t=box.firstElementChild;let done=false,x0=0,y0=0;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const run=still?null:t.animate([{transform:`translateX(${-FAR}px)`},{transform:'none'}],{duration:MS,easing:'cubic-bezier(.3,.4,.4,1)',fill:'both'});run?.pause();
 // stopping early leaves the strip exactly where it is, as a scroll position
 const stop=()=>{if(done)return;done=true;const x=-new DOMMatrix(getComputedStyle(t).transform).e;run?.cancel();if(x>.5)box.scrollLeft+=x;io.disconnect();log?.('examples settled')};
 const io=new IntersectionObserver(([e])=>{if(done||!run)return;e.intersectionRatio>.9?run.play():run.pause()},{root,threshold:[0,.95]});io.observe(box);
 if(run)run.onfinish=stop;else done=true;
 // only a sideways swipe, a tap or the keyboard takes over. A thumb scrolling the page past it doesn't
 box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 box.addEventListener('touchmove',e=>{const x=Math.abs(e.touches[0].clientX-x0),y=Math.abs(e.touches[0].clientY-y0);if(x>3&&x>y)stop()},{passive:true});
 box.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))stop()},{passive:true});
 box.addEventListener('click',stop,true);
 box.addEventListener('focusin',e=>{stop();if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'})});
 return{stop,get done(){return done}}}
