// The rail: a slim strip above the menu. It has its own space, so the page ends where it begins and it can never cover anything.
// It arrives once, when the row has scrolled away and you pause, and then it stays.
import {portrait} from './portrait.js';import {PLACE} from './settings.js';
const REST=160;
export const railRow=()=>`<div class="rail2"><button type="button" class="rb" data-ask="read">${portrait(.625)}<span>Ask Marco about ${PLACE}</span><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5.500 4.500 4.500L8 14.500"/></svg></button></div><p class="rs" role="status"></p>`;
export function rail({app,pg,target,log}){
 let on=false,rest=0;const end=()=>{let t=target.offsetHeight;for(let e=target;e&&e!==pg;e=e.offsetParent)t+=e.offsetTop;return t},gone=()=>pg.clientHeight&&pg.scrollTop>end();
 const show=()=>{if(on||!gone())return;on=true;app.dataset.rail=1;pg.removeEventListener('scroll',sync);log('rail shown')};
 function sync(){clearTimeout(rest);if(!on&&gone())rest=setTimeout(show,REST)}
 // what's waiting in the closed chat, in the words that are already there. s: busy, ready, talked, or nothing
 const words=app.querySelector('.rb>span:nth-child(2)'),line=target.querySelector('.mrow i'),live=app.querySelector('.rs'),own=[words.textContent,line?.textContent];
 const waiting=s=>{const w={busy:'Marco is checking…',ready:'Your answer is ready'}[s];words.textContent=w||(s==='talked'?'Ask a follow-up':own[0]);if(line)line.textContent=w||own[1];live.textContent=s==='ready'?w:''};
 app.dataset.rail=0;pg.addEventListener('scroll',sync,{passive:true});
 return{waiting,sync,under:()=>false,bottom:end,jumped:sync,get on(){return on}}}
