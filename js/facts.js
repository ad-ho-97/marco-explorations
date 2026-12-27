// Adds to talk.js (copied from V2): ticket-level questions, side-by-side facts, and which question fits which listing.
// Everything numeric is computed from js/data.js. Nothing here is live.
(()=>{
const L=ROME.list,n=i=>+L[i].p.replace(/\D/g,''),rs=v=>'₹'+v.toLocaleString('en-IN'),p=i=>L[i].p;
const {HINTS,ANSWERS}=TALK,base=TALK.match;
const NAME={0:'Vatican ticket',1:'Colosseum entry',3:'Leonardo Express',4:'St. Peter’s entry',5:'Pantheon ticket',7:'Airport bus',8:'Vatican tour',9:'Castel Sant’Angelo',11:'Three-site combo',12:'Borghese Gallery',15:'Colosseum tour'};
// ---- extra questions that only make sense on one ticket
Object.assign(HINTS,{
vlong:['How long is this tour?','How long does the Vatican guided tour take?'],
combo:['Cheaper than separate tickets?','Is the three-site combo cheaper than separate tickets?'],
bfit:['Does it fit in two hours?','Can I visit the Borghese Gallery in two hours?'],
clong:['How long is this tour?','How long does the Colosseum guided tour take?'],
tpeter:['Does this tour include St. Peter’s?','Does the Vatican guided tour include St. Peter’s Basilica?']});
Object.assign(ANSWERS,{
vlong:{lead:'Allow 2 to 4½ hours for the Vatican tour.',body:'That’s the range on this listing. The option you choose sets the exact length, so check it before you book.',picks:[8],next:['tpeter']},
combo:{lead:`Yes, the combo is ${rs(n(0)+n(1)+n(5)-n(11))} less.`,body:`Booked one by one, the Colosseum, Vatican Museums and Pantheon start at ${rs(n(0)+n(1)+n(5))}. The combo is from ${p(11)}.`,picks:[11],next:[],pr:1},
bfit:{lead:'The Borghese visit itself can.',body:'It’s listed at 1 to 2 hours. Travel and entry are extra, so check the slot and your route first.',picks:[12],next:['one']},
clong:{lead:'Allow 2 to 2½ hours for the Colosseum tour.',body:'That’s the range on this listing. The option you choose sets the exact length, so check it before you book.',picks:[15],next:['avail']},
tpeter:{lead:'Yes, on the Vatican guided tour.',body:'The listing names the Vatican Museums, the Sistine Chapel and St. Peter’s Basilica. The standard ticket covers the first two.',picks:[8],next:['wear']}});
// no claim a listing can't back up
// each first line names the place it is about, so it can't be read as being about another ticket
Object.assign(ANSWERS.peter,{lead:'Not with the standard Vatican ticket.'});ANSWERS.incl.lead='The Vatican guided tour does. The standard ticket doesn’t.';ANSWERS.one.lead='I wouldn’t count on the Borghese in one hour.';ANSWERS.pace.lead='Then book the Colosseum entry pass.';ANSWERS.cheap.lead='Then take the airport bus.';
ANSWERS.peter.body='It covers the Vatican Museums and the Sistine Chapel. The Vatican guided tour includes the basilica.';
ANSWERS.kids={lead:'Start with a ticket that isn’t timed tightly.',body:'Colosseum entry is listed as flexible. Age limits and routes aren’t shown here, so check the details before you book.',picks:[1],next:['five']};
ANSWERS.sold={lead:'Colosseum entry is one to check.',body:`It names the same three sites, without a guide, from ${p(1)}. I can’t see whether it’s free that day either.`,picks:[1],next:[],pr:1};
ANSWERS.peter.next=['apart','wear'];
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2019']/g,'').replace(/(\d),(?=\d{3})/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
const more=new Map();
const add=(k,...a)=>[HINTS[k][1],...a].forEach(h=>more.set(norm(h),k));
// words like "this" or "it" need a ticket or an answer to point at. Without one, Marco asks which.
const ABOUT={vlong:[8],tpeter:[8],incl:[8],clong:[15],avail:[15],guide:[1,15],bfit:[12],two:[12],one:[12],combo:[11],pan:[11],pace:[1],sold:[1],cheap:[7]};
const POINT={'how long is this tour':{here:{8:'vlong',15:'clong'},prev:{incl:'vlong',tpeter:'vlong'}},'does it fit in two hours':{here:{12:'bfit'},prev:{two:'bfit',one:'bfit'}},'cheaper than separate tickets':{here:{11:'combo'},prev:{pan:'combo'}},'cheaper than separate':{here:{11:'combo'},prev:{pan:'combo'}},'is st peters included':{here:{0:'peter',8:'tpeter',null:'peter'},prev:{}}};
add('clong','how long is the colosseum guided tour');add('tpeter','is st peters basilica included in the vatican guided tour');add('vlong','how long is the vatican guided tour');add('combo','is the combo cheaper than separate tickets','is the combo cheaper');add('bfit','can i do the borghese gallery in two hours','is two hours enough for the borghese gallery');
// The ticket you ask from is context too. Only these short forms lean on it, and only on that ticket.
const HERE={0:[['peter','is st peters included','is st peters basilica included','does this include st peters']],1:[['guide','entry or guided tour','should i get the tour instead']],3:[['fly','train or bus']],7:[['fly','train or bus']],8:[['vlong','how long is it','how long does it take'],['tpeter','is st peters basilica included','does this include st peters']],11:[['combo','cheaper than separate','cheaper than separate tickets','is it cheaper than separate tickets']],12:[['bfit','does it fit in two hours','how long does it take']],15:[['avail','is it available tomorrow','available tomorrow'],['clong','how long is it','how long does it take']]};
TALK.match=(t,prev,here)=>{const w=norm(t);if(!prev&&here!=null)for(const [k,...f] of HERE[here]||[])if(f.includes(w))return k;const pt=POINT[w];if(pt){if(here!=null&&pt.here[here]){if(w==='is st peters included'||!ABOUT[prev]||ABOUT[prev].includes(here))return pt.here[here];return'which'}const o=prev&&ANSWERS[prev].next.find(k=>norm(HINTS[k][0])===w),k=o||pt.prev[prev]||(here!=null?pt.here[here]:null);if(k)return k;if(!(w==='is st peters included'&&(prev||here==null)))return'which'}const m=more.get(w);if(m)return m;return base(t,prev==='bfit'?'two':prev==='combo'?'budget':prev)};
// ---- where the exact fact sits on a ticket: [question, words to mark, 'h' title or 'd' length]
TALK.TICKET={0:['peter','Vatican Museums & Sistine Chapel','h'],1:['guide','Entry Pass','h'],3:['fly','32 mins','d'],7:['fly','1 hr','d'],8:['vlong','2 hrs - 4 hrs 30 mins','d'],11:['combo','Vatican Museums + Pantheon','h'],12:['bfit','1 hr - 2 hrs','d'],15:['clong','2 hrs - 2 hrs 30 mins','d']};
TALK.SHORT={peter:'Is St. Peter’s included?',guide:'Entry or guided tour?',fly:'Train or bus?',vlong:'How long is this tour?',clong:'How long is this tour?',combo:'Cheaper than separate?',bfit:'Does it fit in two hours?',avail:'Available tomorrow?',day:'Only one day in Rome?',budget:'Two big sights under ₹6,000?'};
// the smallest honest version of an answer, for places with room for a few words
TALK.FACT={day:'Colosseum, then Vatican',peter:'Not included',price:`From ${p(0)}`,incl:'Only on the guided tour',apart:`${rs(n(0)+n(4))} for both`,guide:`${rs(n(15)-n(1))} apart`,pace:'Entry pass',budget:`${rs(n(1)+n(0))} for both`,pan:`${p(11)} for all three`,two:'1 to 2 hours',one:'Too tight',avail:'No live dates here',sold:'Entry pass',fly:'32 minutes or 1 hour',cheap:`Bus, from ${p(7)}`,vlong:'2 to 4½ hours',combo:`${rs(n(0)+n(1)+n(5)-n(11))} less`,bfit:'1 to 2 hours',wear:'Shoulders and knees covered',family:'Depends on the ticket',five:'Not confirmed',clong:'2 to 2½ hours'};
// ---- side by side. Only what the listings show. "Not shown" is never dressed up as "no".
const len={0:'Flexible',1:'Flexible',3:'32 minutes',7:'1 hour',8:'2 to 4½ hours',12:'1 to 2 hours',15:'2 to 2½ hours'};
const col=(i,...v)=>({i,n:NAME[i],p:p(i),v}),sum=(nm,ids,...v)=>({n:nm,p:rs(ids.reduce((a,i)=>a+n(i),0)),v});
const vat={rows:['St. Peter’s Basilica','Guide','Length'],cols:[col(0,'Not included','No',len[0]),col(8,'Included','Yes',len[8])]};
const col2={rows:['Guide','Length','Sites'],cols:[col(1,'No',len[1],'Same three'),col(15,'Yes',len[15],'Same three')]};
const air={rows:['Time','Arrives at'],cols:[col(3,len[3],'Rome Termini'),col(7,len[7],'Rome Termini')]};
TALK.CMP={peter:vat,price:vat,incl:vat,vlong:vat,guide:col2,pace:col2,avail:col2,sold:col2,fly:air,cheap:air,clong:col2,tpeter:vat,
apart:{rows:['Guide','Basilica'],cols:[sum('Two tickets',[0,4],'No','Audio guide'),col(8,'Yes','With your guide')]},
budget:{rows:['Sites','Pantheon'],cols:[sum('Two tickets',[0,1],'Two','Not included'),col(11,'Three','Included')]},
pan:{rows:['Tickets','Pantheon'],cols:[sum('Three tickets',[0,1,5],'Three','Included'),col(11,'One combo','Included')]},
combo:{rows:['Tickets','Sites'],cols:[sum('Three tickets',[0,1,5],'Three','Three'),col(11,'One combo','Three')]},
day:{rows:['Length','Covers'],cols:[col(1,len[1],'Colosseum, Forum, Palatine Hill'),col(0,len[0],'Museums, Sistine Chapel')]}};
// three or four words for the small entry
TALK.TINY={day:'Rome in a day?',peter:'Is St. Peter’s in?',guide:'Entry or tour?',fly:'Train or bus?',vlong:'How long is it?',clong:'How long is it?',combo:'Is it cheaper?',bfit:'Fits two hours?'};
TALK.NAME=NAME;TALK.norm=norm;
// question a floating entry should offer for the listing in view
TALK.NEAR=i=>TALK.TICKET[i]?TALK.TICKET[i][0]:'day';
})();
// The banner's first question, from Figma 9:9046
{const m=TALK.match,p=i=>ROME.list[i].p;TALK.ANSWERS.find={lead:'Right here on this page.',body:`Standard entry is from ${p(0)}. The guided tour with St. Peter’s Basilica is from ${p(8)}.`,picks:[0,8],next:['incl'],pr:1};
TALK.match=(w,c)=>/where.*(find|buy|get).*ticket/i.test(w)?'find':m(w,c)}
