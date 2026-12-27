// Always there's light. glimm's own shader (vendor/glimm.js, MIT), scoped to the space between the question and the composer.
// It has two jobs. think: one low glow rests on the composer while Marco works. rise: that same light climbs once and the answer is there behind it.
// It is never drawn over the header, the composer, the keyboard or a booking button, and it never holds an answer back.
import {createShader,resolvePalette,cubicBezier} from '../vendor/glimm.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,soft=t=>t*t*(3-2*t);
// where Always there differs from the shared defaults in settings.js. softness is the band's sigma in px, arch how far its ends trail
export const LOOK={colours:['#8f5bff','#cf7dff','#ff8fc6','#ffb98f'],softness:78,strength:.8,bright:1.1,held:6,arch:.12,width:1,fade:0,gloss:.15,wave:.6,ripple:.6,drift:1,spread:1,shift:0,travel:1100,edge:22,check:1200,tall:94};
const REST={sigma:38,alpha:.62,bow:76},WAIT=140,IN=420,EASE=cubicBezier(.22,.32,.2,1),LOWER=40; // WAIT: a reply faster than this never shows a glow at all. LOWER: how far the canvas tucks in behind the composer

export function makeGlow(cv,S){
 let g=null,dead=false,born=0,pal,H=0,mode='off',t0=0,y=0,a=0,sg=REST.sigma,bow=REST.bow,from=null,el=null,late=[],end=0,hurry=0,D=0,where;
 cv.addEventListener('webglcontextlost',()=>{dead=true;g=null;off()});
 // the first context costs a few ms, so it is made when the sheet opens, not when you press send
 function warm(){if(g||dead)return;const r=Math.random;Math.random=()=>0; /* glimm starts each load at a random hue */ try{g=createShader({canvas:cv,direction:'btt',feather:0})}catch{}Math.random=r;born=performance.now();if(!g){dead=true;return}g.setAlpha(0);apply()}
 // colours belong to a height: the first at the composer, the last where the answer begins. glimm turns the hue with the clock, which is undone here
 function paint(now){const k=.86/S.spread,o=(.1+S.shift+.04*Math.min(1,S.drift)*Math.sin(now*.0011*S.drift))/k-.08-.04*(performance.now()-born)/1000;g.setPalette({a:pal.a,b:pal.b,c:pal.c.map(c=>c*k),d:pal.d.map((d,i)=>d+pal.c[i]*k*o)})}
 function apply(){if(!g)return;pal=resolvePalette(S.colours);g.setSwellAmount(S.gloss);g.setBrightness(S.bright);g.setWaveAmount(S.wave);g.setWaveSpeed(S.drift);g.setRippleAmount(S.ripple);g.setFeather?.(S.fade)}
 function mask(m){if(!el)return;el.style.webkitMaskImage=el.style.maskImage=m}
 function clear(){mask('');for(const c of late)c.classList.remove('late');late=[];el=null}
 function off(){mode='off';a=0;g?.setAlpha(0);clear()}
 // the answer's edge has the same bow as the light. A circle through the crest and its two ends, and everything below it
 function reveal(){const w=el.offsetWidth,lag=bow,half=w/2+el.offsetLeft,R=lag>1?(half*half+lag*lag)/(2*lag):1e5,f=S.edge,top=D-y;
  mask(`radial-gradient(circle at 50% ${(top+R).toFixed(1)}px,#000 ${(R-f).toFixed(1)}px,#0000 ${(R+f).toFixed(1)}px),linear-gradient(#0000 ${(top+lag+f).toFixed(1)}px,#000 ${(top+lag+f+1).toFixed(1)}px)`);
  // a booking button arrives whole, after the light has gone by
  late=late.filter(c=>{const d=y-(D-c.offsetTop-c.offsetHeight/2),wait=d<0||a*Math.exp(-d*d/(2*sg*sg))>.16;if(S.scrub!=null){c.classList.toggle('late',wait);return true} /* held on the tuning page it can go back down again */if(wait)return true;c.classList.remove('late');return false})}
 return{warm,apply,off,get ok(){return!!g},get rising(){return mode==='rise'},get mode(){return mode},
  // the canvas is sized once per question, for where everything will come to rest
  room(h){h=Math.max(120,Math.round(h))+LOWER;if(h!==H){H=h;cv.style.height=h+'px'}},
  think(now){if(!g)return;clear();mode='think';t0=now;if(a<.02){y=LOWER-12;sg=REST.sigma;bow=REST.bow}from={y,a,sg,bow}},
  // d(): how far the answer's top is above the canvas's bottom edge, right now. The keyboard may still be on its way down
  rise(now,e,d){if(!g){off();return}el=e;where=d;D=d();mode='rise';t0=now;hurry=0;if(a<.02)y=LOWER-30;from={y,a,sg,bow};late=[...e.querySelectorAll('.cta')];for(const c of late)c.classList.add('late');reveal()},
  out(now){if(mode==='off')return;clear();mode='out';t0=now;from={a}},
  // any touch, scroll or key: the rest of the answer is simply there
  finish(now){if(mode!=='rise'||hurry)return;hurry=now;from={...from,hy:y,ha:a}},
  tick(now){if(mode==='off'||!g)return false;const t=now-t0;
   if(mode==='think'){const k=soft(clamp((t-WAIT)/IN)),n=t/1000;y=mix(from.y,LOWER+S.held+5*Math.sin(n*1.7),k);a=mix(from.a,REST.alpha+.07*Math.sin(n*2.3+1),k);sg=mix(from.sg,REST.sigma+5*Math.sin(n*1.3),k);bow=mix(from.bow,REST.bow+8*Math.sin(n*1.1),k)}
   else if(mode==='out'){a=from.a*(1-clamp(t/160));if(a<=0){off();return false}}
   else{D=where();end=Math.min(D,H)+S.arch*H+S.edge+8;const s=S.scrub!=null?S.scrub:clamp(t/S.travel),p=EASE(s);y=mix(from.y,end,p);sg=mix(from.sg,S.softness,clamp(p*2.2));bow=mix(from.bow,S.arch*H,clamp(p*2.2));
    a=mix(from.a,1,soft(clamp(p*3)))*(1-soft(clamp((p-.5)/.46)));
    if(hurry){const q=clamp((now-hurry)/140);y=mix(from.hy,end,1-(1-q)**2);a=from.ha*(1-q);if(q===1){off();return false}}
    if(s===1){off();return false}reveal()}
   paint(now);g.setBandTight(H*H/(2*sg*sg));g.setCurve?.(bow/H);g.setSpan?.(mode==='rise'?S.width:1);
   const r=g.getTravel();g.setProgress(clamp((y/H-r.start)/(r.end-r.start)));g.setAlpha(a*S.strength);return true}}}
