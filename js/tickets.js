// Questions about one ticket. Every answer is read off that ticket's own card on this page, and says so when the card is silent.
// General questions still go to the shared sample conversations in talk.js and facts.js.
const V=VATICAN.list,{HINTS,ANSWERS}=TALK,norm=TALK.norm,p=i=>ROME.list[i].p;
const SHORT=['Skip-the-line ticket','Guided tour with St. Peter’s','Museums guided tour','Early morning tour','Colosseum, Vatican and Pantheon combo','Early or after-hours tour','Vatican and Pantheon combo','Small group tour','St. Peter’s guided tour'];
export const HERE={0:0,8:1,11:4},ROMAN={0:0,1:8,4:11}; // sample listing to card, and back
const Q={peter:'Is St. Peter’s Basilica included?',long:'How long does it take?',cancel:'Can I cancel for free?',worth:'Is the combo worth it?',cheapest:'Which ticket is cheapest?',choose:'Which ticket should I book?',own:'Guided tour or on my own?',tour:'How long is the guided tour?'};
HINTS.choose=[Q.choose,Q.choose];HINTS.worth=[Q.worth,Q.worth];
ANSWERS.choose={lead:'It depends on St. Peter’s Basilica.',body:`If you want to see it, take the guided tour, from ${p(8)}. For the museums and the Sistine Chapel, standard entry is from ${p(0)}.`,picks:[8,0],next:['wear'],pr:1};
ANSWERS.worth={lead:'If you want all three places, yes.',body:`It covers the Colosseum sites, the Vatican Museums and the Pantheon from ${V[4].p}, listed at ${V[4].off}. For the Vatican alone, standard entry is from ${p(0)}.`,picks:[11,0],next:['peter'],pr:1};
// from the two cards above the question
ANSWERS.own={lead:'On your own for freedom, guided for St. Peter’s Basilica.',body:`Standard entry is from ${p(0)} with flexible timing. The guided tour adds the basilica, from ${p(8)}.`,picks:[0,8],next:['peter'],pr:1};
ANSWERS.cancel={lead:'The guided tour shows free cancellation.',body:'The standard ticket’s card doesn’t mention it. Check the cut-off for your date before you pay.',picks:[8],next:['peter']};
// what the page's own cards and tips can answer. When they can't, he says so. cards: tickets on this page, by position
const c=n=>V[n].p;Object.assign(ANSWERS,{
 cheapest:{lead:`The St. Peter’s guided tour, from ${c(8)}.`,body:`It covers the basilica, not the museums. For the museums and the Sistine Chapel, standard entry is cheapest, from ${c(0)}.`,cards:[8,0],next:['peter'],pr:1},
 long:{lead:'It depends on the ticket.',body:'Standard entry is marked Flexible. The guided tour with St. Peter’s takes 2 to 4½ hours.',cards:[0,1],next:['own']},
 skip:{lead:'Yes, standard entry is sold as skip-the-line.',body:'The tips on this page say booking online saves 1 to 3 hours in the ticket line. You still go through security.',cards:[0],next:['ahead']},
 ahead:{lead:'Three to four weeks ahead in peak season.',body:'In the off-season, at least a week. That’s from the tips on this page. I can’t see live dates.',cards:[],next:['cancel']},
 whats:{lead:'The museums and the Sistine Chapel, with standard entry.',body:'The guided tour adds St. Peter’s Basilica. The tips on this page say many tickets leave out the Necropolis, St. Peter’s Tomb and the Scavi.',cards:[0,1],next:['own']},
 quiet:{lead:'Early morning or after hours.',body:'The tips on this page call those visits quieter and cooler. Slots are limited, so book at least two weeks ahead.',cards:[5,3],next:['ahead']},
 sistine:{lead:'Yes, with standard entry.',body:'The Sistine Chapel is in the name of the standard ticket and the guided tour.',cards:[0,1],next:['peter']},
 audio:{lead:'One ticket here lists it.',body:`The Vatican and Pantheon combo lists an audio guide, from ${c(6)}.`,cards:[6],next:['own'],pr:1},
 door:{lead:'Viale Vaticano, on the north side.',body:'That’s the entrance to the museums. St. Peter’s Basilica is reached from Via della Conciliazione.',cards:[],next:['ahead']},
 family:{lead:'None of these tickets is marked for families.',body:'The small group tour is the more personal one. Check age limits in its details before you book.',cards:[7],next:['long']},
 access:{lead:'These tickets don’t show wheelchair access.',body:'This page only says the Vatican Gardens are accessible. Check a ticket’s details before you book.',cards:[],next:['ahead']},
 hours:{lead:'I can’t see opening hours on this page.',body:'Check the times offered for your date before you book.',cards:[],next:['quiet']},
 print:{lead:'This page doesn’t say.',body:'Look in the ticket’s details before you pay.',cards:[],next:['skip']}});
Object.assign(HINTS,{own:[Q.own,Q.own],cancel:[Q.cancel,Q.cancel],cheapest:[Q.cheapest,Q.cheapest],long:[Q.long,Q.long],skip:['Do I skip the line?','Do I skip the line?'],ahead:['How far ahead should I book?','How far ahead should I book?'],quiet:['When is it quietest?','When is it quietest?'],whats:['What’s included?','What’s included?'],vlong:[Q.tour,HINTS.vlong[1]]});
ANSWERS.peter.next=['own'];ANSWERS.incl.next=['own'];ANSWERS.own.next=['cancel'];ANSWERS.cancel.next=['vlong']; // no follow-up may lead to a ticket that isn't on this page
ANSWERS.none={...ANSWERS.none,next:['peter','cheapest']};ANSWERS.which={...ANSWERS.which,next:['peter','price']};
// everyday ways of asking the same thing. Whole phrases only: a question he doesn't know gets an honest reply, not a guess
const SAY={peter:['is st peters included','is st peters basilica included','does it include st peters','is the basilica included'],cancel:['can i cancel','can i cancel for free','is there free cancellation','is it refundable','can i get a refund','free cancellation'],
 long:['how long does it take','how long is it','how long is the visit','how much time do i need','how long do i need'],own:['is there a guide','do i need a guide','guided tour or on my own','should i get a guided tour','is a guided tour worth it','guided or self guided'],vlong:['how long is the guided tour','how long is the tour'],
 cheapest:['which is cheapest','which ticket is cheapest','whats the cheapest ticket','cheapest ticket','what is the cheapest option'],skip:['skip the line','do i skip the line','is it skip the line','is there a queue','how long is the queue','will i have to queue'],ahead:['how far ahead should i book','do i need to book in advance','when should i book','do tickets sell out','does it sell out'],
 whats:['whats included','what is included','what do i get','what does the ticket include','what does it cover'],
 quiet:['when should i go','when should i visit','best time to go','when is it quietest','when is it least crowded','best time to visit','is it crowded','what is the best time to go'],sistine:['is the sistine chapel included','does it include the sistine chapel','can i see the sistine chapel'],audio:['is there an audio guide','audio guide','does it include an audio guide'],door:['where is the entrance','where do i go in','what is the address','where do we meet','how do i get in'],
 family:['best ticket for families','which ticket is best for kids','is it good for kids','can i bring kids','is it suitable for children'],access:['wheelchair access','is it wheelchair accessible','is it accessible'],hours:['what time does it open','opening hours','when does it open','what are the opening hours'],print:['do i need to print tickets','do i need to print my ticket','can i use my phone as a ticket'],choose:['help me choose','help me choose a ticket','which ticket should i book','which one should i book','which is best','which ticket is best']};
const WORD=new Map(Object.entries(SAY).flatMap(([k,a])=>a.map(w=>[w,k])));
const has=(n,re)=>V[n].d.find(d=>re.test(d)),ABOUT={};
V.forEach((c,n)=>{const len=has(n,/hr|min/),named=/St\. Peter/.test(c.t.replace('’',"'")),A={};
 A.peter=n===0?ANSWERS.peter:n===8?{lead:'Yes, this tour is of the basilica.',body:'It covers St. Peter’s Basilica and the papal tombs. The Vatican Museums aren’t named on this ticket.',picks:[],next:[]}
  :named?{lead:'Yes, it’s part of this ticket.',body:'St. Peter’s Basilica is in the ticket’s own name.',picks:[],next:[]}
  :{lead:'It isn’t named on this ticket.',body:`The guided tour with St. Peter’s Basilica covers both, from ${p(8)}.`,picks:[8],next:[],pr:1};
 A.long=len?{lead:`Allow ${len.replace(' - ',' to ')}.`,body:'That’s the length on the card. The option you pick sets the exact time.',picks:[],next:[]}:{lead:'The card doesn’t give a length.',body:has(n,/Flexible/)?'It’s marked Flexible. Check the option you choose for its timings.':'Check the option you choose for its timings.',picks:[],next:[]};
 A.cancel=has(n,/Free cancellation/)?{lead:'Yes, the card shows free cancellation.',body:'Check the cut-off for your date before you pay.',picks:[],next:[]}:{lead:'The card doesn’t show free cancellation.',body:'Check the terms for your date before you pay.',picks:[],next:[]};
 ABOUT[n]=new Map();for(const k in A){const id=`t${n}-${k}`;ANSWERS[id]=A[k];ABOUT[n].set(norm(Q[k]),id)}
 if(n===4)ABOUT[n].set(norm(Q.worth),'worth')});
// the one question worth printing on a card, where the card itself leaves room for doubt
export const DOUBT={0:Q.peter,1:Q.long,4:Q.worth};
export const ASK1=Q.peter; // the one question in the list: the biggest difference between the two tickets above it
export const ticketName=n=>SHORT[n];
// where anyone can start, on any page: the choice, the contents, the timing
export const START=['Help me choose','What’s included?','When should I go?'];
export const firstFor=n=>n==null?START:[...new Set([DOUBT[n],Q.peter,Q.long,Q.cancel].filter(Boolean))].slice(0,3);
export const rowFor=n=>`<div class="tkrow"><img src="img/vatican/t${n}.jpg" alt=""><span><b>${V[n].t.replace(/&/g,'&amp;')}</b><i>from <span class="n">${V[n].p}</span></i></span></div>`;
const base=(w,prev,n,k)=>k===norm(Q.peter)&&!prev?'peter':k===norm(Q.choose)?'choose':k===norm(Q.worth)?'worth':k===norm(Q.own)?'own':k===norm(Q.cancel)?'cancel':k===norm(Q.tour)?'vlong':TALK.match(w,/^t\d/.test(prev||'')?undefined:prev,n==null?undefined:ROMAN[n]);
export const match=(w,prev,n)=>{const k=norm(w),say=WORD.get(k);if(n!=null){if(ABOUT[n].has(k))return ABOUT[n].get(k);if(ANSWERS[`t${n}-${say}`])return`t${n}-${say}`}const a=base(w,prev,n,k);return(a==='none'||a==='which')&&say?say:a};
// the tickets an answer points to, always ones on this page. Asked about one ticket, that ticket is there to book
const CALL={0:'Vatican ticket',1:'Vatican tour',2:'Museums tour',3:'Early tour',4:'Three-site combo',5:'After-hours tour',6:'Pantheon combo',7:'Small group tour',8:'St. Peter’s tour'};
export const cardsOf=a=>{const A=ANSWERS[a];return A.cards||A.picks.map(i=>HERE[i]).filter(n=>n!=null)};
export const callName=n=>CALL[n];
export function bookRows(a,n){const lost=a==='none'||a==='which',own=!lost&&n!=null&&!cardsOf(a).length,list=own?[n]:cardsOf(a);
 return list.map(i=>`<div class="bk" data-one="${+(list.length===1)}"><button type="button" class="tix" data-i="${i}" aria-label="See ${own?'this ticket':CALL[i]}, from ${V[i].p}"><img src="img/vatican/t${i}.jpg" alt=""><span><b>${own?'This ticket':CALL[i]}</b><i>from <span class="n">${V[i].p}</span></i></span></button><button type="button" class="cta" data-dates="${i}" aria-label="Check availability, ${own?'this ticket':CALL[i]}">Check availability</button></div>`).join('')}
