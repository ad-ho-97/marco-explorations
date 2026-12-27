// Sample conversations, shared by all ten concepts. Written by hand for this demo.
// Every price and duration is read from the listings captured on this page (js/data.js), never from a live source.
(()=>{
const L=ROME.list,n=i=>+L[i].p.replace(/\D/g,''),rs=v=>'₹'+v.toLocaleString('en-IN'),p=i=>L[i].p;
const VAT=0,COL=1,TRAIN=3,PET=4,PAN=5,BUS=7,VTOUR=8,CAST=9,COMBO=11,BORG=12,CTOUR=15;
// [short prompt, full editable question, very short prompt for the floating entry]
const HINTS={
day:['Only one day in Rome?','I only have one day in Rome. What should I see?','One day in Rome?'],
peter:['Is St. Peter’s included?','Does the Vatican Museums ticket include St. Peter’s Basilica?'],
wear:['What to wear to the Vatican?','What should I wear to the Vatican?'],
kids:['Visiting with kids?','We’re visiting Rome with kids. What works well?'],
price:['How much is the Vatican?','How much are Vatican Museums tickets?'],incl:['Does that include St. Peter’s?','And does that include St. Peter’s?'],apart:['What if I book separately?','What if I book separately?'],
guide:['Colosseum: tour or entry?','Should I book the Colosseum guided tour or just entry?'],pace:['I prefer my own pace','I prefer going at my own pace.'],
budget:['Two big sights under ₹6,000?','Can I see the Colosseum and Vatican Museums for under ₹6,000 per person?'],pan:['What about the Pantheon too?','What about adding the Pantheon?'],
two:['Only two hours?','I only have two hours in Rome. What can I do?'],one:['Actually only one hour','Actually only one hour'],
family:['What to check with kids?','We’re visiting Rome with kids. What should I check before booking?'],five:['My child is 5','My child is 5 and we need step-free access.'],
avail:['Colosseum tour tomorrow?','Is the Colosseum guided tour available tomorrow morning?'],sold:['What if it’s sold out?','What if it’s sold out?'],
fly:['From Fiumicino to the centre?','I’m flying into Fiumicino. How do I get to central Rome?'],cheap:['I’m on a budget','I’m on a budget']};
// At most three short sentences, decision first, two listings at most.
const ANSWERS={
day:{lead:'Pair the Colosseum with the Vatican Museums.',body:'Start at the Colosseum, then cross the river in the afternoon. The Vatican Museums close most Sundays.',picks:[COL,VAT],next:['peter','wear']},
peter:{lead:'Not with the standard museum ticket.',body:'It covers the Vatican Museums and the Sistine Chapel. The guided tour below includes the basilica.',picks:[VTOUR,PET],next:['wear']},
wear:{lead:'Cover your shoulders and knees.',body:'The rule applies to everyone at the Vatican Museums and St. Peter’s Basilica, in summer too. A light scarf over a sleeveless top usually does it.',picks:[],next:['peter']},
kids:{lead:'Castel Sant’Angelo is an easy first stop.',body:'It has ramps, ramparts and river views, and you set the pace. Age bands differ by ticket, so check each one.',picks:[CAST],next:['five']},
price:{lead:`From ${p(VAT)} for standard entry.`,body:`The guided tour with St. Peter’s Basilica is from ${p(VTOUR)}. That’s a different visit, led by a guide.`,picks:[VAT,VTOUR],next:['incl'],pr:1},
incl:{lead:'The guided tour does. The standard ticket doesn’t.',body:`The tour is from ${p(VTOUR)}, the ticket from ${p(VAT)}.`,picks:[VTOUR,VAT],next:['apart'],pr:1},
apart:{lead:`Separate tickets start at ${rs(n(VAT)+n(PET))} together.`,body:`That’s museum entry at ${p(VAT)} and basilica entry with an audio guide at ${p(PET)}. It isn’t the same as the guided tour.`,picks:[VAT,PET],next:['wear'],pr:1},
guide:{lead:'Entry if you want freedom, the tour if you want the story.',body:`Entry is from ${p(COL)} with flexible timing. The tour is from ${p(CTOUR)}, ${rs(n(CTOUR)-n(COL))} more, and lasts 2 to 2½ hours.`,picks:[COL,CTOUR],next:['pace'],pr:1},
pace:{lead:'Then book the entry pass.',body:`You decide how long to stay, and it’s from ${p(COL)}, ${rs(n(CTOUR)-n(COL))} less than the tour.`,picks:[COL],next:['budget'],pr:1},
budget:{lead:'At the listed starting prices, yes.',body:`The Colosseum pass at ${p(COL)} and Vatican Museums entry at ${p(VAT)}, booked separately, come to ${rs(n(COL)+n(VAT))} per person.`,picks:[COL,VAT],next:['pan'],pr:1},
pan:{lead:'The three-site combo costs less.',body:`It’s from ${p(COMBO)}. Three separate tickets start at ${rs(n(COL)+n(VAT)+n(PAN))}, so that’s ${rs(n(COL)+n(VAT)+n(PAN)-n(COMBO))} less.`,picks:[COMBO],next:[],pr:1},
two:{lead:'The Borghese Gallery is the closest fit.',body:`Visits are listed at 1 to 2 hours, from ${p(BORG)}. Allow time to get there, and check the entry slot first.`,picks:[BORG],next:['one'],pr:1},
one:{lead:'I wouldn’t count on it in one hour.',body:'The gallery is listed at 1 to 2 hours, before travel and entry. It only makes sense if you can stretch to two.',picks:[],next:[]},
family:{lead:'Check ages, length and meeting point.',body:'All three vary by ticket. How old are the children, and does anyone need step-free access?',picks:[],next:['five']},
five:{lead:'I can’t confirm either from these listings.',body:'They don’t show age limits or step-free routes here. Check both in a ticket’s details before you book.',picks:[],next:[]},
avail:{lead:'I can’t see live dates in this demo.',body:'The tour’s own listing is the place to check tomorrow morning.',picks:[CTOUR],next:['sold']},
sold:{lead:'The entry pass is the closest alternative.',body:`It names the same three sites, without a guide, from ${p(COL)}. Check its dates too.`,picks:[COL],next:[],pr:1},
fly:{lead:'The train is faster, the bus is cheaper.',body:`The Leonardo Express reaches Termini in 32 minutes, from ${p(TRAIN)}. The bus is listed at 1 hour, from ${p(BUS)}.`,picks:[TRAIN,BUS],next:['cheap'],pr:1},
cheap:{lead:'Then take the bus.',body:`It’s from ${p(BUS)}, ${rs(n(TRAIN)-n(BUS))} less than the train. It’s listed at 1 hour, so leave extra time for traffic.`,picks:[BUS],next:[],pr:1},
which:{lead:'Which ticket or plan do you mean?',body:'I can’t tell from that alone, and I’d rather not guess. Try naming it.',picks:[],next:['peter','guide']},
none:{lead:'I don’t have an answer for that in this demo.',body:'Check the ticket’s own page for what it includes. These are some questions with a sample answer.',picks:[],next:['day','guide','price','budget']}};
// Questions are matched word for word against these lists (case, accents and punctuation aside). No keyword guessing:
// a reversed, partial, combined or unlisted question gets an honest reply and no tickets.
const V='vatican museums ticket',SP=['st peters basilica','saint peters basilica','st peters','saint peters'];
const ASK={
day:['one day in rome','1 day in rome','i have one day in rome','i only have one day in rome','what should i see in one day in rome','what should i see in rome in one day','what can i see in one day in rome','what to see in rome in one day','i have one day in rome what should i see'],
peter:SP.flatMap(b=>[`is ${b} included in the ${V}`,`does the ${V} include ${b}`,`does the vatican ticket include ${b}`,`does my ${V} include ${b}`,`is ${b} included with the ${V}`]),
wear:['what should i wear to the vatican','what do i wear to the vatican','what should i wear to the vatican museums','what should i wear to st peters basilica','vatican dress code','what is the vatican dress code','is there a dress code at the vatican','can i wear shorts to the vatican','can i wear shorts to st peters basilica'],
kids:['rome with kids','were visiting rome with kids','visiting rome with kids','what works well with kids in rome','what should we see in rome with kids'],
price:['how much is the vatican museums ticket','how much are vatican tickets','how much do vatican museums tickets cost','what do vatican museums tickets cost','vatican museums ticket price','what is the price of vatican museums tickets','how much does it cost to visit the vatican museums'],
guide:['colosseum guided tour or entry','colosseum tour or entry','guided tour or just entry for the colosseum','is the colosseum guided tour worth it or should i just book entry','should i get the colosseum guided tour or just entry','which colosseum ticket should i book guided or entry','should i book a guided tour of the colosseum or just entry'],
budget:['can i do the colosseum and vatican museums for under 6000 per person','can i see the colosseum and the vatican museums for under 6000','can i see the colosseum and vatican museums for under 6000','colosseum and vatican museums under 6000','can we see the colosseum and vatican museums for under 6000 each'],
two:['i have two hours in rome what can i do','i only have 2 hours in rome what can i do','i have 2 hours in rome what can i do','what can i do in rome in two hours','what can i do in two hours in rome','only two hours in rome'],
family:['what should i check before booking with kids','what should i check before booking for kids','were travelling with kids what should i check before booking','what should we check before booking with kids'],
avail:['is the colosseum guided tour available tomorrow','is the colosseum tour available tomorrow morning','can i book the colosseum guided tour for tomorrow morning','is there a colosseum guided tour tomorrow morning'],
fly:['how do i get from fiumicino to rome','how do i get from fiumicino to central rome','how do i get from fiumicino airport to central rome','fiumicino to central rome','fiumicino to termini','im landing at fiumicino how do i get to central rome','train or bus from fiumicino']};
// Second turns. Each is understood only straight after one of the answers named first.
const THEN={
incl:[['price','peter','apart'],[...SP.flatMap(b=>[`does that include ${b}`,`does it include ${b}`,`and ${b}`,`is ${b} included`,`and is ${b} included`]),'does either include st peters']],
apart:[['price','incl','peter'],['what if i book them separately','what if we book separately','can i book them separately','and if i book them separately','is it cheaper to book separately']],
pace:[['guide'],['i prefer my own pace','i like going at my own pace','id rather go at my own pace','we prefer going at our own pace','id rather explore on my own','i dont want a guide']],
pan:[['budget'],['what about the pantheon','what about the pantheon too','can i add the pantheon','and the pantheon','what if i add the pantheon','what if we add the pantheon']],
one:[['two'],['only one hour','i only have one hour','actually i only have one hour','actually just one hour','what if i only have one hour','actually only 1 hour']],
five:[['family','kids'],['my child is 5','my child is five','my son is 5','my daughter is 5','hes 5','shes 5','theyre 5 and we need step free access','my child is five and we need step free access','we need step free access']],
sold:[['avail'],['what if its sold out tomorrow','and if its sold out','what if tomorrow is sold out','what if its full','whats the alternative']],
cheap:[['fly'],['im on a tight budget','were on a budget','which is cheaper','whats cheaper','the cheaper one','i want the cheapest option','i dont want to spend much']]};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2019']/g,'').replace(/(\d),(?=\d{3})/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
const first=new Map(),then=new Map();
for(const k in ASK)[...HINTS[k].slice(0,2),...ASK[k]].forEach(h=>first.set(norm(h),k));
for(const k in THEN)[...HINTS[k].slice(0,2),...THEN[k][1]].forEach(h=>then.set(norm(h),k));
// `prev` is the answer directly above. Words like "that" or "it" mean nothing without it, so we ask instead of assuming.
const match=(t,prev)=>{if(prev==='none'||prev==='which')prev=undefined;const w=norm(t),f=then.get(w);
 // typing the words on an offered suggestion means the same as tapping it
 const offer=prev&&ANSWERS[prev].next.find(k=>norm(HINTS[k][0])===w);if(offer)return offer;if(f&&prev&&THEN[f][0].includes(prev))return f;const k=first.get(w);if(k&&!(f&&prev))return k;return f?'which':k||'none'};
window.TALK={HINTS,ANSWERS,match,scripts:[['price','incl','apart'],['guide','pace'],['budget','pan'],['two','one'],['family','five'],['avail','sold'],['fly','cheap']]};
})();
