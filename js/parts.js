// What the card and the swipe sheet share: the composer itself, the answer, and the light.
// The light is glimm (vendor/glimm.js, MIT). It waits behind the composer while Marco checks, and rises once when there is an answer.
import {createShader,resolvePalette} from '../vendor/glimm.js';
export const LH=600,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=s=>s.replace(/₹[\d,]+/g,'<span class="n">$&</span>');
export const ico=(c,d)=>`<svg class="${c}" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ASK='Ask Marco about the Vatican',FIRST=['peter','price','wear'];
export const CARD=`<form class="card" novalidate><div class="ph" aria-hidden="true"></div><textarea rows="1" aria-label="${ASK}" enterkeyhint="send" autocomplete="off" maxlength="240" data-1p-ignore></textarea>
 <button type="submit" class="go" data-i="send">${ico('a','<path d="M10 15.500v-11M5.250 9.250 10 4.500l4.750 4.750"/>')}<svg class="s" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><rect x="5.500" y="5.500" width="9" height="9" rx="2" fill="currentColor"/></svg></button></form>`;
export const lost=a=>a==='none'||a==='which';
export function answerHTML(a,rows){const{HINTS,ANSWERS}=TALK,A=ANSWERS[a];
 return`<p class="say"><b>${A.lead}</b> ${money(A.body)}</p>${rows}${A.pr||rows?'<p class="src">Sample answer. Starting prices, not live.</p>':''}${A.next.slice(0,lost(a)?2:1).map(k=>`<button type="button" class="row">${esc(HINTS[k][0])}</button>`).join('')}`}
// base() is where the composer's bottom edge sits on the canvas. Colours are pinned to the height above it:
// the first colour at the composer, the last at the top of a full answer.
export function makeLight(canvas,S,base,H=LH){
 // glimm picks a random hue on every load and then turns it slowly with the clock. Both are cancelled here, or tuned colours would not hold
 const rnd=Math.random;Math.random=()=>0;const g=createShader({canvas,direction:'btt',palette:resolvePalette(S.colours),feather:0,waveAmount:.6}),born=performance.now();Math.random=rnd;if(!g)return null;g.setAlpha(0);
 let pal=resolvePalette(S.colours);
 const paint=()=>{const k=H/LH/.76/S.spread,o=(base()*.0015+.1)/.76/k+.04*(performance.now()-born)/1000+S.shift/k;g.setPalette({a:pal.a,b:pal.b.map(v=>v*1.05),c:pal.c.map(c=>c*k),d:pal.d.map((d,i)=>d-pal.c[i]*k*o)})};
 return{apply(){pal=resolvePalette(S.colours);paint();g.setFeather?.(S.fade);g.setBandTight(H*H/(2*S.softness**2));g.setCurve?.(S.arch*LH/H);g.setSpan?.(S.width);g.setSwellAmount(S.gloss);g.setBrightness(S.bright);g.setWaveAmount(S.wave);g.setWaveSpeed(S.drift);g.setRippleAmount(S.ripple)},
  pose(y,a){if(a>0)paint();const t=g.getTravel?.()||{start:-.2,end:1.2};g.setProgress(clamp((y/H-t.start)/(t.end-t.start)));g.setAlpha(a*S.strength)}}}
