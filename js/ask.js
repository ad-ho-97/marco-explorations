// What Marco understands and what he says back. Used by both directions, Always there and Command bar.
// A question is read for what it asks (place, length, budget, who's coming), not matched to a list of sentences.
// Every fact comes from the nine tickets and the tips on this page. When the page is silent, he says so. Nothing is live.
import {esc} from './parts.js';
const V=VATICAN.list,num=s=>+s.replace(/\D/g,''),rs=v=>'₹'+v.toLocaleString('en-IN');
// ---------- the tickets, read off their own cards
const hrs=d=>{const a=d.filter(x=>/\d+ (hr|min)/.test(x))[0];if(!a)return null;const r=a.split(' - ').map(x=>(+(/(\d+) hr/.exec(x)?.[1]||0))+(+(/(\d+) min/.exec(x)?.[1]||0))/60);return[r[0],r.at(-1)]};
const T=V.map((c,i)=>{const t=c.t.replace(/’/g,"'"),h=s=>c.d.includes(s);return{i,p:c.p,v:num(c.p),len:hrs(c.d),flex:h('Flexible'),free:h('Free cancellation'),later:h('Book now, pay later'),meals:h('Meals'),audio:h('Audio guide'),guided:/Tour/.test(t),small:/Small Group/.test(t),early:/Early Morning/.test(t),combo:/^Combo/.test(t),skip:/Skip-the-Line/.test(t),
 has:{museums:/Vatican Museums/.test(t),sistine:/Sistine Chapel/.test(t),peters:/St\. Peter's Basilica/.test(t),pantheon:/Pantheon/.test(t),colosseum:/Colosseum/.test(t),tombs:/Papal Tombs/.test(t)}}});
export const NAME=['Standard entry','Tour with St. Peter’s','Museums tour','Early morning tour','Three-site combo','After-hours tour','Pantheon combo','Small group tour','Basilica tour'];
export const THE=['standard entry','the guided tour with St. Peter’s','the museums guided tour','the early morning tour','the three-site combo','the early or after-hours tour','the Pantheon combo','the small group tour','the basilica tour'];
const COVERS=['covers the museums and the Sistine Chapel','covers the museums, the Sistine Chapel and the basilica','covers the museums and the Sistine Chapel','covers the museums, the Sistine Chapel and the basilica','covers the Vatican Museums, the Colosseum sites and the Pantheon','covers the museums and the Sistine Chapel','covers the museums, the Sistine Chapel and the Pantheon','covers the museums and the Sistine Chapel','covers the basilica and the papal tombs, not the museums'];
const PLACE={museums:'the Vatican Museums',sistine:'the Sistine Chapel',peters:'St. Peter’s Basilica',pantheon:'the Pantheon',colosseum:'the Colosseum',tombs:'the papal tombs'};
const cap=s=>s[0].toUpperCase()+s.slice(1),and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),N=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
const h1=x=>`${x>=1||!x?Math.floor(x):''}${x%1===.5?'½':''}`||'½',span=t=>t.len?(t.len[0]===t.len[1]?`${h1(t.len[0])} hours`:`${h1(t.len[0])} to ${h1(t.len[1])} hours`):'flexible timing';
const by=(a,b)=>a.v-b.v;

// ---------- reading the question
// Apostrophes, full stops, accents, case, spelling and number words all come out the same
export const clean=s=>{let t=' '+s.toLowerCase().replace(/½/g,'.5').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019\u02bc`´']/g,'').replace(/(\d),(?=\d{3})/g,'$1').replace(/₹/g,' inr ').replace(/€/g,' eur ').replace(/\$/g,' usd ').replace(/£/g,' gbp ').replace(/(\d)\.(\d)/g,'$1_$2').replace(/[^a-z0-9_]+/g,' ').replace(/_/g,'.')+' ';
 const r=(a,b)=>t=t.replace(a,b);
 r(/ (saint|san|st|s) (peter|pietro)( ?s)? /g,' st peters ');r(/ (st|saint)peters? /g,' st peters ');r(/ peters? (basilica|church|cathedral) /g,' st peters ');r(/ (peters|st peters) (basilica|church|cathedral) /g,' st peters ');r(/ (basillica|basilca|bascilica|basilic|basicila) /g,' basilica ');r(/ st peters basilica /g,' st peters ');
 r(/ (sistene|sistin|cistine|sixtine|sisteen) /g,' sistine ');r(/ (coliseum|colosseo|colloseum|collosseum|coloseum) /g,' colosseum ');r(/ (vatcan|vatican city|vaticano|vatikan) /g,' vatican ');r(/ (incl|includs|inlcude|inlcudes|includ) /g,' include ');r(/ (tix|tickts|tikets|tickets) /g,' tickets ');
 r(/ (\d+)k /g,(_,a)=>` ${a}000 `);r(/ half an hour /g,' 0.5 hours ');r(/ (a )?couple( of)? hours /g,' 2 hours ');r(/ (half a day|half day) /g,' 4 hours ');r(/ (an|a single) hour /g,' 1 hours ');
 ['one','two','three','four','five','six','seven','eight','nine','ten'].forEach((w,i)=>r(new RegExp(` ${w} (and a half )?(?=(hours?|hrs?|people|persons|adults?|of us|tickets|guests|friends|kids|children|child|year) )`,'g'),(_,h)=>` ${i+1}${h?'.5':''} `));r(/ (family|party|group) of (two|three|four|five|six) /g,(_,a,b)=>` ${{two:2,three:3,four:4,five:5,six:6}[b]} people family `);r(/ (family|party|group) of (\d+) /g,' $2 people $1 ');r(/ for (two|three|four|five|six) $/,(_,b)=>` for ${{two:2,three:3,four:4,five:5,six:6}[b]} people `);r(/ for (\d) $/,' for $1 people ');
 r(/(\d) ?(hrs?|h|hours?) /g,'$1 hours ');r(/(\d) ?(mins?|minutes?) /g,'$1 minutes ');return t.replace(/ +/g,' ')};
const W={
 dress:/ (wear|wearing|dress|shorts|shoulders?|knees?|sleeveless|skirts?|clothes|clothing|outfit|jeans|sandals) /,bags:/ (bags?|backpacks?|luggage|suitcases?|lockers?|cloakroom|umbrella|water bottle) /,photo:/ (photos?|photography|cameras?|pictures|selfies?|video) /,id:/ (passports?|identification|id card|id proof|documents?|documentation|paperwork|(need|needs|bring|carry|show|valid|photo) (an |my |any |some |our )?ids?) /,mine:/ (confirmation|where (is|are) my|(i|we|ive|weve) (have )?(already )?(booked|paid|bought)|already booked|(want|need|claim|wheres|request) (a |my )?refund|my (order|refund)|(change|amend|edit|manage|find|lost) my (booking|order)) /,fees:/ ((hidden|extra|additional|booking|service|other) (costs?|fees?|charges?)|tax|taxes|surcharge|(final|full) (price|cost)) /,group:/ (group size|size of the group|how (big|large) [a-z ]*groups?|(people|guests) (are )?(per|in|on) (a |the |each )?(group|tour)) /,rules:/ (rules?|allowed|restrictions?|permitted|prohibited|banned) /,
 live:/ (available|availability|tomorrow|today|tonight|weekend|next week|sold out|slots?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|january|february|april|june|july|august|september|october|november|december|\d+ ?(am|pm)) /,hours:/ (open|opens|opening|close|closes|closed|closing|last entry) /,xmas:/ (christmas|xmas|25 december|december 25|26 december|december 26|25th december|boxing day) /,
 quiet:/ (quiet|quieter|quietest|crowds?|crowded|busy|busier|busiest|best time|good time|better time|right time|when should (i|we) (go|visit|come)|when to (go|visit|come)|when is (it )?best|time of day|time to (go|visit)|peaceful) /,ahead:/ (in advance|advance|how far ahead|ahead|sell out|sells out|selling out|when should (i|we) (book|buy)|when to book|how soon|last minute|need to book|have to book|prebook|pre book) /,arrive:/ (arrive|how early) /,
 long:/ (how long|duration|how much time|how many hours|length|time do (i|we) need|time should (i|we)|does it last|how lengthy|longer|shorter|shortest|longest) /,price:/ (how much(?! time)|price|prices|priced|pricing|cost|costs|costing|fees?|expensive|total) /,cheap:/ (cheap|cheaper|cheapest|lowest|budget|affordable|least expensive|save money|good value|best value|economical) /,
 cancel:/ (cancel|cancels|cancellation|cancelling|canceling|canceled|cancelled|refund|refunds|refundable|money back) /,change:/ (reschedule|change (my|the|our) (date|dates|booking|ticket|time)) /,skip:/ (skip the (line|lines|queue|queues)|skip line|queue|queues|queuing|line|lines|wait|waiting|fast track|priority|security) /,
 audio:/ (audio ?guides?|audio) /,meals:/ (meals?|breakfast|lunch|dinner|food|snacks?) /,small:/ (small group|smaller group|small groups|intimate) /,priv:/ (private) /,early:/ (early morning|early|after hours|evening|night|before (it )?opens|sunrise|first thing) /,combo:/ (combos?|bundles?|packages?|combination|combined) /,
 worth:/ (worth) /,more:/ (what else|anything else|other (things|sights|places|attractions)|also see|nearby|add on|combine|pair|rest of rome|more of rome|more than the vatican) /,
 kids:/ (is \d{1,2}(?! (hours|minutes|people|euro|inr|rs|rupees))|kids?|child|children|childrens|toddlers?|baby|babies|infants?|family|families|son|daughter|year old|years old|yr old|teens?|teenagers?|strollers?|prams?|buggy|under 18) /,age:/ (discounts?|concessions?|students?|seniors?|pensioners?) /,access:/ (wheelchairs?|accessible|accessibility|step free|stairs|mobility|disabled|disability|elderly|grandmother|grandma|grandfather|grandparents|parents|walking|walk|pregnant|lift|elevator) /,
 lang:/ (english|spanish|hindi|french|german|italian|portuguese|languages?|speak|speaking) /,print:/ (print|printed|printing|mobile ticket|e ticket|eticket|on my phone|vouchers?|qr) /,pay:/ (pay later|pay now|deposit|instalments?) /,door:/ (entrance|entrances|meeting point|address|where do (i|we) (go|enter|meet|start)|where is|where are|get there|get in|get to|directions|metro|bus|parking|taxi|located|location) /,
 include:/ (include|includes|included|including|inclusions|cover|covers|covered|covering|comes? with|part of|whats in|what do (i|we) get|get to see|visit|visits|see|seeing|access to|go inside|go in|enter|entry to|get into|with|has|have|both|and|contains?|gives?|let me|lets me) /,
 whats:/ (whats included|what is included|what does (it|the ticket|this|a ticket|my ticket|standard entry) (include|cover)|what do (i|we) get|whats covered|whats in|what can (i|we) see|what will (i|we) see|what all) /,
 which:/ (which|what tickets?|what tours?|any tickets?|any tours?|is there|are there|do any|does any|show me|find|looking for|want|need|recommend|suggest|give me|options?) /,choose:/ (choose|choosing|pick|recommend|recommendation|best|suggest|should i (book|buy|get)|should we (book|buy|get)|right (ticket|one)|decide|difference|compare|which (ticket|tour|one|option)|book|buy|better) /,
 std:/ (standard|basic|regular|normal|(vatican|museums?|vatican museums?|skip the line) ticket|entry ticket) /,own:/ (on my own|on our own|by myself|by ourselves|own pace|self guided|alone|independent|independently|without (a |any )?(guide|tour)|no (guide|tour)|dont (want|need) (a |any )?(guide|tour)|not (a )?guided|unguided) /,guided:/ (guide|guides|guided) /,tour:/ (tour|tours) /,it:/ (it|that|this|them|those|these|one|ones|either|both) /,free:/ (free entry|free entrance|for free|free) /,hi:/^ (hi|hello|hey|hiya|thanks|thank you|ok|okay|good morning|help) ?(marco|there|you)? $/};
const SIGHT={sistine:/ (sistine( chapel)?|chapel) /,museums:/ (vatican )?(museums?) /,peters:/ (st peters|basilica) /,pantheon:/ pantheon /,colosseum:/ (colosseum|roman forum|forum|palatine( hill)?) /,tombs:/ (papal tombs?|popes tombs?|tombs) /};
// known places on this page that no ticket here names
const NOT={'the dome':/ (st peters dome|dome|cupola|climb) /,'the Vatican Gardens':/ (vatican gardens|gardens?) /,'the Necropolis or the Scavi':/ (necropolis|scavi|st peters tomb|tomb of st peters|excavations?) /,'the Grottoes':/ (grottoes|grotto|grottos) /};
const INSIDE=/ (raphael rooms?|raphael|gallery of maps|maps|spiral staircase|pio clementino|michelangelo|last judgment) /;
const STOP=new Set('help choose choosing pick recommend recommendation suggest right decide difference different differences compare between versus standard basic regular normal whole full kind type sort idea sell sold early late come came start starts starting end ends finish meet use using bring thing somebody someone everyone everything a an the i im id ill ive we us our my me you your is are was be been am do does did doing dont doesnt can cant could would will wont should shall may might must of to in on at by for from with without and or but not no yes if so as than then there here what whats when where which who why how hows it its that thats this these those one ones all any some each every also too both either just only really very more most much many few less least like want wants need needs get gets getting got go goes going gone come comes see seeing visit visiting visits book booking buy buying take takes taking make have has having had give gives tell show find looking look let lets know think say says please thanks hi hello hey marco ticket tickets tour tours vatican rome roman city trip travel travelling traveling day days time hours hour minutes minute people person persons adult adults per each head best good better nice great cool fun first time include includes included including cover covers covered option options entry enter entrance access price prices cost costs inr rs rupees under below above within max maximum over around about up least longer shorter worth part same well still already actually maybe sure ok okay place places thing things sights attraction attractions experience experiences long short way old year years us two three four five six couple friends friend wife husband partner solo family add else other another next inside into out does provide offer offers offered contain contains during while before after between because interested love prefer rather possible able allowed right single plan planning spend enough fit fits fast quick quickly lot lots combined combine separately together available everything anything something main famous must thinking wondering wanted hoping official real group today now'.split(' '));
export function read(s){const t=clean(s),is={},f={t,is,place:[],not:[],out:null};let u=t;
 for(const k in NOT)if(NOT[k].test(u)){f.out=k;u=u.replace(NOT[k],' ')}
 for(const k in W)is[k]=W[k].test(u);
 for(const k in SIGHT)if(SIGHT[k].test(u)){const w=u.match(SIGHT[k])[0].trim();(new RegExp(` (without|not|no|except|excluding|dont (want|need|care about)( to see)?|(which|what)[a-z ]* (doesnt|dont|does not|do not) (include|cover|have)) (the |a |st )?${w} `).test(u)?f.not:f.place).push(k)}
 if(is.std&&f.place.includes('museums')&&/ museums? ticket /.test(u))f.place=f.place.filter(k=>k!=='museums');
 f.inside=(INSIDE.exec(u)||[])[1];
 const h=[...t.matchAll(/ (\d+(?:\.\d+)?) hours /g)].map(m=>+m[1]),m=[...t.matchAll(/ (\d+) minutes /g)].map(x=>+x[1]/60);if(h.length||m.length){const x=Math.max(...h,...(h.length?[]:m))+(h.length===1&&m.length===1&&m[0]<1?m[0]:0);f[/ (at least|more than|longer than|over) \d/.test(t)&&!/ (inr|rs) /.test(t)?'min':'max']=x}
 const eur=/ (eur|euros?|usd|dollars?|gbp|pounds?) /.test(t),cash=[...t.replace(/ \d+(\.\d+)? (hours|minutes) /g,' ').matchAll(/ (\d{3,6}) /g)].map(x=>+x[1]).filter(x=>!/^20[23]\d$/.test(x)||/ (inr|rs|rupees) /.test(t));if(cash.length&&!eur)f.cash=Math.max(...cash);f.eur=eur;
 const p=/ (\d+) (people|persons?|adults?|of us|tickets|guests|friends|pax) /.exec(t);if(p)f.n=+p[1];f.each=/ (each|per person|per head|pp|a head) /.test(t);
 if(is.audio)is.guided=/ guided /.test(u);if(is.own)is.guided=/ (or|vs|versus) /.test(u);if(is.priv)is.small=true;if(is.arrive&&/ how early /.test(u))is.early=false;
 f.kidless=/ (without (kids|children)|no (kids|children)) /.test(t);if(f.kidless||/ adults? /.test(t)&&!/ (kids?|child|children|baby|toddler|son|daughter|infant|teens?) /.test(t))is.kids=false;
 let left=u;for(const k of Object.keys(W))if(!['include','which','choose','it','tour','whats'].includes(k))left=left.replace(new RegExp(W[k].source,'g'),' ');for(const k in SIGHT)left=left.replace(new RegExp(SIGHT[k].source,'g'),' ').replace(new RegExp(SIGHT[k].source,'g'),' ');left=left.replace(INSIDE,' ');
 if(/ (under|less than) 1 hours /.test(t))f.max=.9;
 f.left=left.trim().split(/ +/).filter(w=>w.length>2&&!STOP.has(w)&&!/^[\d.]+$/.test(w)&&!/^(eur|euros?|usd|dollars?|gbp|pounds?)$/.test(w));
 f.said=s.split(/\s+/).filter(w=>f.left.includes(clean(w).trim())).map(w=>w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'')).slice(0,3).join(' ');
 return f}

// ---------- answering
// what decides it. The price is on the ticket's own row, right underneath
const line=(n,o={})=>`${cap(THE[n])} ${COVERS[n]}${o.len?T[n].len?`, in ${span(T[n])}`:', with flexible timing':''}.`;
const A=(id,got,lead,body,cards=[],next=[])=>({id,got,lead,body,cards,next});
const SECURITY='Allow extra time for security.';
// at most two: the cheapest that also covers the museums, and the cheapest of all, so the choice is a real one
const two=l=>{const s=[...l].sort(by),a=s.find(t=>t.has.museums)||s[0],b=s[0]===a?s[1]:s[0];return[a,b].filter(Boolean).map(t=>t.i)};
const Q={own:'Guided tour or on my own?',peters:'Is St. Peter’s Basilica included?',cancel:'Can I cancel for free?',long:'How long does it take?',quiet:'When is it quietest?',ahead:'How far ahead should I book?',combo:'Can I see the Colosseum too?',choose:'Which ticket should I book?',dress:'What should I wear?',cheap:'Which ticket is cheapest?',whats:'What’s included?'};
export const START=['Which ticket?','What’s included?','When to go?'];
const SAY={'Which ticket?':Q.choose,'When to go?':'When should I go?'};export const full=q=>SAY[q]||q;

function answer(f,ctx){const{is}=f,one=ctx?.cards||[];
 // follow-ups lean on the answer above only when they say so: "how long is it", "and under 3000"
 const lean=!!ctx&&(is.it||/^ (and|what about|how about|also|but|only|under|for) /.test(f.t)),named=is.std||is.combo||is.small||is.early||is.guided||is.own||is.audio||is.meals;
 if(lean&&!f.place.length&&!f.not.length&&!named&&(f.cash||f.max||f.n||is.cancel)&&ctx.f)f.place=ctx.f.place;
 if(lean&&ctx.id==='limits'&&(f.place.length||named))for(const k of['cash','max','n','each'])f[k]??=ctx.f[k];
 // which tickets is this about
 const kind=t=>(!is.combo||t.combo)&&(!is.small||t.small)&&(!is.early||t.early)&&(!is.audio||t.audio)&&(!is.meals||t.meals)&&(!is.guided||t.guided)&&(!is.own||is.guided||!t.guided)&&(!is.std||t.i===0);
 const where=t=>f.place.every(k=>t.has[k])&&!f.not.some(k=>t.has[k]);
 const about=named?T.filter(kind):T,hit=about.filter(where),some=f.place.length||f.not.length||named,ref=lean&&!some&&one.length?one:null;
 const back=!!one.length&&!named&&/ (it|that|this|they|them|those|these|either|both) /.test(f.t)&&!is.which?one:null;
 const names=and(f.place.map(k=>PLACE[k])),unknown=(id,lead,body,cards,next)=>A(id,'not on this page',lead,body,cards,next),pickd=some&&hit.length?two(hit):null;
 const near=pickd?' The tickets below match the rest.':'';

 if(is.hi)return A('hi','small talk','Hello. What would you like to know?','Ask me what a ticket covers, how long it takes or what it costs.',[],[Q.choose]);
 // a booking already made isn't something he can look up. Say where to go instead of guessing
 if(is.mine)return unknown('mine','I can’t see or change bookings here.','For one you’ve already made, try Account at the bottom of this page, or your confirmation email.',[],[Q.choose]);
 // rules
 if(is.dress)return A('dress','answered','Cover your shoulders and knees.','That’s the usual rule for everyone at the Vatican Museums and St. Peter’s Basilica, in summer too. It isn’t written on these tickets, so check the details before you go.',[],[Q.ahead]);
 if(is.bags||is.photo||is.id||(is.rules&&!is.kids&&!is.cancel))return unknown('rules',is.bags?'This page doesn’t list bag rules.':is.photo?'This page doesn’t list photo rules.':is.id?'This page doesn’t say if you need ID.':'This page doesn’t list visitor rules.','Check the ticket’s details before you book. The usual dress rule is covered shoulders and knees.',[],[Q.dress]);
 if(is.fees)return A('fees','partly','I can’t see extra fees or a final price here.','These are starting prices. Your date and options set what you pay.',pickd||ref||[0,1],[Q.cancel]);
 if(is.group)return A('group','partly','Small groups are up to 15 guests.','That’s from the tips on this page. No ticket here gives its own number.',[7],[Q.cancel]);
 // dates and hours. He never pretends to see a calendar
 if(is.xmas)return A('xmas','answered','The museums are closed on 25 and 26 December.','That’s from the Christmas guide on this page. It lists the Pope’s Mass on 24 December and the blessing on 25 December.',[],[Q.ahead]);
 if(is.ahead)return A('ahead','answered','Three to four weeks ahead in peak season.','Off-season, at least a week. That’s from the tips on this page. I can’t see live dates.',[],[Q.cancel]);
 if(is.hours&&!is.early)return unknown('hours','I can’t see opening hours on this page.','Check the times offered for your date before you book.',pickd||[0],[Q.quiet]);
 if(is.live&&!(is.quiet))return unknown('live','I can’t see live dates or times.',`Tap Check availability and pick your date.${near}`,pickd||ref||[0,1],[Q.ahead]);
 // people
 if(is.access)return unknown('access','I can’t confirm step-free access or walking distances.',`It isn’t shown on any ticket here. Check the details before you book.${near}`,pickd||[],[Q.long]);
 if(is.lang)return unknown('lang','The tickets here don’t show tour languages.',`Check the options for your date before you book.${near}`,pickd||[1,2],[Q.long]);
 if(is.age&&!is.kids)return unknown('age','I can’t see student or senior prices here.','These are starting prices. Check the options for your date.',pickd||[0],[Q.cheap]);
 if(is.kids&&!f.cash&&!f.max&&!(is.price&&f.n>1)){const c=pickd||ref||[0,7],own=pickd||ref;return A('kids','partly',is.rules||is.price||is.age||/ (free|under 18|year old|years old|yr old|is \d{1,2}) /.test(f.t)?'I can’t see age limits or child prices here.':'No ticket here is marked for kids.',`${own?c.map(n=>`${cap(THE[n])} ${T[n].len?`takes ${span(T[n])}`:'has flexible timing'}.`).join(' '):`Standard entry has flexible timing, so you set the pace. The small group tour takes ${span(T[7])}.`} Check ages${/ (stroller|strollers|pram|prams|buggy) /.test(f.t)?' and stroller access':''} in the details before you book.`,c,[Q.dress])}
 // places no ticket here names
 if(f.out)return A('out','answered',`No ticket here names ${f.out}.`,`${f.out==='the Necropolis or the Scavi'?'The tips on this page say many Vatican tickets leave them out.':f.out==='the Vatican Gardens'?'The tips on this page mention them, but no ticket does.':'Check a ticket’s details before you book if that matters to you.'}${f.place.includes('peters')||f.out!=='the Vatican Gardens'?` These two include the basilica.`:''}`,f.place.includes('peters')||f.out!=='the Vatican Gardens'?[1,8]:[],[Q.whats]);
 if(f.inside&&!f.max&&!f.cash&&!f.left.length)return A('inside','partly','That’s in the Vatican Museums.',`The page lists it among the highlights there, but no ticket spells out its route.`,[0,2],[Q.peters]);
 if(is.print)return unknown('print','This page doesn’t say.','Look in the ticket’s details before you pay.',[],[Q.cancel]);
 if(is.change)return unknown('change','This page doesn’t say if you can change a date.',`${N[T.filter(t=>t.free).length]} tickets here show free cancellation instead.`,two(T.filter(t=>t.free)),[Q.ahead]);
 if(is.arrive)return unknown('arrive','This page doesn’t say how early to arrive.','It does say everyone goes through security, even with online tickets.',[],[Q.long]);
 if(/ (meeting point|where do (i|we) (meet|start)) /.test(f.t))return unknown('meet','This page doesn’t show meeting points.','Check the ticket’s details before you book. The museum entrance is on Viale Vaticano.',pickd?(is.guided?[1,2]:pickd):[],[Q.ahead]);
 if(is.door&&!is.which)return A('door','partly','The museum entrance is on Viale Vaticano.','That’s on the north side. St. Peter’s Basilica is reached from Via della Conciliazione. Guided tours may meet elsewhere.',[],[Q.ahead]);
 // money and time limits, together with any places or kinds of ticket
 if(f.eur)return unknown('eur','I only see prices in rupees here.',`Standard entry is from ${T[0].p}. Give me a budget in rupees and I’ll find what fits.`,[0],[Q.cheap]);
 if(f.cash||f.max||f.min)return limits(f,hit,about,some);
 // worth it, combos and the rest of Rome. Offered when it's asked about
 if(is.combo&&(is.worth||is.cheap||is.price||is.choose||!f.place.length)&&!is.cancel&&!is.long&&!f.place.includes('peters')||is.more&&!f.left.length&&!is.meals){const c=T[4],o=V[4].o;return A('combo','answered','Yes, if you want more than the Vatican.',`${line(4)} It’s listed at ${V[4].off}, down from ${o}. The Pantheon combo adds just the Pantheon.`,[4,6],[Q.peters])}
 if(is.more&&(f.left.length||is.meals))return lost(f);
 if(is.worth&&!is.guided&&!is.own&&!f.place.length&&!is.tour)return choose();
 // guided or not
 if((is.guided||is.own)&&(/ (or|vs|versus|worth|should|better|difference|compare) /.test(f.t)||(is.guided&&/ (do i|do we) need /.test(f.t)))&&!f.place.length&&!is.cancel)return A('own','answered','On your own for freedom, guided for St. Peter’s Basilica.',`Standard entry has flexible timing. ${cap(THE[1])} covers the basilica too, and takes ${span(T[1])}.`,[0,1],[Q.cancel]);
 // facts about tickets already named, or the ones just above
 const ask=['long','price','cancel'].filter(k=>is[k]),set=ref||(some&&hit.length?(is.guided&&!f.place.length&&!is.small&&!is.early&&!is.combo&&!is.audio?[1,2]:is.cancel&&is.which&&hit.some(t=>t.free)?two(hit.filter(t=>t.free)):two(hit)):null);
 if(is.price&&f.n>1){const c=set||[0,1];return A('total',is.kids?'partly':'answered',`${cap(THE[c[0]])} starts at ${rs(T[c[0]].v*f.n)} for ${f.n}.`,`That’s ${T[c[0]].p} each.${c[1]!=null?` ${cap(THE[c[1]])} starts at ${rs(T[c[1]].v*f.n)}, or ${T[c[1]].p} each.`:''} ${is.kids?'I can’t see child prices here.':'Your date and options can change the price.'}`,c,[Q.cancel])}
 if(ask.length&&set&&(hit.length||ref)){const say=n=>{const t=T[n],b=[];if(is.long)b.push(t.len?`takes ${span(t)}`:'has flexible timing');if(is.price)b.push(`is from ${t.p}`);if(is.cancel)b.push(t.free?'shows free cancellation':'doesn’t show free cancellation');return`${cap(THE[n])} ${and(b)}.`};
  const lead=say(set[0]);return A(ask.join('-'),'answered',lead,`${set[1]!=null?say(set[1])+' ':''}${is.cancel?'Check the cut-off for your date before you pay.':is.long?'The option you pick sets the exact time.':'Your date and options can change the price.'}`,set,[is.cancel?Q.ahead:Q.cancel])}
 if(some&&!hit.length)return none(f,about,names);
 if(is.cancel){const c=T.filter(t=>t.free);return A('cancel','answered',`Yes, on ${N[c.length].toLowerCase()} tickets here.`,`${cap(THE[1])}, ${THE[7]} and ${THE[5]} show it. Standard entry doesn’t. Check the cut-off for your date before you pay.`,two(c),[Q.ahead])}
 if(is.long)return A('long','answered','It depends on the ticket.',`Standard entry has flexible timing. The museums guided tour takes ${span(T[2])}, and with St. Peter’s it’s ${span(T[1])}.`,[0,1],[Q.own]);
 if(is.quiet||(is.early&&!f.place.length&&!is.cheap)){const c=[5,3];return A('quiet',/ (mon|tues|wednes|thurs|fri|satur|sun)days? /.test(f.t)?'partly':'answered','Early morning or after hours.',`The tips on this page call those visits quieter and cooler. ${/ (mon|tues|wednes|thurs|fri|satur|sun)days? /.test(f.t)?'It doesn’t compare days of the week.':`${cap(THE[3])} adds the basilica.`}`,c,[Q.ahead])}
 if(is.skip&&!f.place.length&&!named||is.skip&&is.std)return A('skip','answered','Yes, standard entry is sold as skip-the-line.','The tips on this page say booking online saves 1 to 3 hours in the ticket line. You still go through security.',[0],[Q.ahead]);
 if(is.audio&&!f.place.length)return A('audio','answered','One ticket here lists an audio guide.',line(6),[6],[Q.own]);
 if(is.meals&&!f.place.length)return A('meals','answered','One ticket here lists meals.',line(3,{len:1}),[3],[Q.quiet]);
 if(is.small&&!f.place.length)return A('small',is.priv?'partly':'answered',is.priv?'No ticket here is marked private.':'Yes, there’s a small group tour.',`${is.priv?'The small group tour is the closest. ':''}It takes ${span(T[7])}. The tips on this page say small groups are up to 15 guests.`,[7],[Q.cancel]);
 if(is.pay)return A('pay','answered','Yes, on most tickets here.',`${N[T.filter(t=>t.later).length]} of the nine say “Book now, pay later”, including standard entry. The combos don’t.`,[0,1],[Q.cancel]);
 if(is.free&&(f.place.length||/ free (entry|entrance)/.test(f.t))&&!is.cancel)return A('free','partly','This page only shows paid tickets.','I can’t confirm free entry from here. The basilica tour is the cheapest one that includes it.',[8],[Q.cheap]);
 if(is.cheap)return cheap(some?hit:T,f);
 if(is.price)return A('price','answered',`From ${T[0].p} for standard entry.`,`It covers the museums and the Sistine Chapel. The guided tour that adds St. Peter’s is from ${T[1].p}.`,[0,1],[Q.peters]);
 // what's in a ticket
 if(f.place.length||f.not.length)return includes(f,about,hit,names,named,back);
 if(is.whats||(is.include&&/ (whats?|what is) (included|covered) /.test(f.t))){const c=back||ref||(some&&!is.std?(is.guided&&!is.small&&!is.early?[1,2]:two(hit)):null);if(c)return A('whats','answered',line(c[0]),`${c[1]!=null?line(c[1])+' ':''}Check the details for the full list.`,c,[Q.cancel]);return A('whats','answered','The museums and the Sistine Chapel, with standard entry.','The guided tour with St. Peter’s adds the basilica. No ticket here names the Necropolis or the Scavi.',[0,1],[Q.own])}
 if(f.left.length)return(is.include||/ (tickets?|tours?) /.test(f.t))&&f.left.length<4?A('else','not on this page',`I can’t see “${f.said}” on any ticket here.`,'These tickets cover the Vatican, and two combos add other sights in Rome.',[],[Q.combo]):lost(f);
 if(named&&hit.length){const g=is.guided&&!is.small&&!is.early&&!is.combo,c=g?[1,2]:two(hit);return A('kind','answered',g?'There are two for the museums.':is.own?`${N[hit.length]} tickets here aren’t guided tours.`:c.length>1?`${N[hit.length]} tickets here fit.`:`Yes, ${THE[c[0]]}.`,c.map(n=>line(n,{len:1})).join(' '),c,[Q.cancel])}
 if(is.choose)return choose();
 return lost(f);

 function choose(){return A('choose','answered','It depends on St. Peter’s Basilica.','If you want to see it, take the guided tour that includes it. For the museums and the Sistine Chapel, standard entry is enough.',[1,0],[Q.combo])}}

function includes(f,about,hit,names,named,ref){const{is}=f,c=two(hit),p=f.place.join('+');
 if(ref){const y=ref.filter(n=>f.place.every(k=>T[n].has[k])),both=ref.length>1;
  if(y.length)return A('inc-'+p,'answered',both&&y.length===2?'Yes, both do.':both?`${cap(THE[y[0]])} does.`:`Yes, ${THE[y[0]]} includes ${names}.`,y.map(n=>line(n,{len:1})).join(' '),y,[Q.cancel]);
  if(!f.not.length)return hit.length?A('inc-'+p,'answered',both?`No, neither of those names ${names}.`:`No, ${THE[ref[0]]} doesn’t name ${names}.`,`${hit.length===1?'One ticket here does.':`${N[hit.length]} tickets here do.`} ${line(c[0])}`,c,[Q.cancel]):none(f,about,names)}
 if(f.not.length)return A('without','answered',`${N[hit.length]} tickets here leave out ${and(f.not.map(k=>PLACE[k]))}.`,c.map(n=>line(n)).join(' '),c,[Q.own]);
 const all=about.length===hit.length,yes=!/ (which|what|any|recommend|suggest|find|show|looking|want|need) /.test(f.t)&&/ (included?|includes|covers?|covered|part of|is|does|can|do) /.test(f.t);
 if(p==='peters'&&is.guided&&!is.small&&!is.early&&!is.combo&&yes)return A('inc-peters','answered','Yes, if you pick the one with St. Peter’s.',`It covers the museums and the Sistine Chapel too, in ${span(T[1])}. The museums guided tour doesn’t name the basilica.`,[1],[Q.cancel]);
 if(named)return A('inc-'+p,'answered',all||hit.length===1?`Yes, ${hit.length===1?THE[hit[0].i]+' includes':'they include'} ${names}.`:`${N[hit.length]} of those ${hit.length===1?'includes':'include'} ${names}.`,c.map(n=>line(n,{len:1})).join(' '),c,[Q.cancel]);
 if(p==='peters')return A('inc-peters','answered',yes?'Not with standard entry.':'Three tickets here include St. Peter’s Basilica.',yes?'It covers the museums and the Sistine Chapel. The guided tour with St. Peter’s covers all three. The basilica tour skips the museums.':'The guided tour covers the museums and the Sistine Chapel too. The basilica tour doesn’t. The third is the early morning tour.',[1,8],[Q.own]);
 if(p==='colosseum')return A('inc-colosseum','answered',yes?'Yes, with the three-site combo.':'One ticket here includes the Colosseum.',`${line(4)} It’s listed at ${V[4].off}, down from ${V[4].o}.`,[4],[Q.peters]);
 return A('inc-'+p,'answered',hit.some(t=>t.i===0)&&yes?`Yes, standard entry includes ${names}.`:`${N[hit.length]} ticket${hit.length===1?'':'s'} here ${hit.length===1?'includes':'include'} ${names}.`,yes&&c[0]===0?'It covers the museums and the Sistine Chapel.':c.map(n=>line(n,{len:hit.length<4})).join(' '),yes&&c[0]===0?[0]:c,[f.place.includes('peters')?Q.own:Q.peters])}

function cheap(l,f){const s=[...l].sort(by);if(l===T)return A('cheap','answered',`${cap(THE[8])}, from ${T[8].p}.`,`It covers the basilica, not the museums. For the museums and the Sistine Chapel, standard entry is cheapest.`,[8,0],[Q.peters]);
 const a=s[0],b=s[1];return A('cheap','answered',`${cap(THE[a.i])}, from ${a.p}.`,`It ${COVERS[a.i]}.${b?` Next is ${THE[b.i]}.`:''}`,[a,b].filter(Boolean).map(t=>t.i),[Q.cancel])}

// a budget, a time limit, or both. A total for several people is split first, and he shows the sum
function limits(f,hit,about,some){const{is}=f;const per=f.cash&&f.n>1&&!f.each?Math.floor(f.cash/f.n):f.cash,l=some?hit:T,cost=t=>!per||t.v<=per;
 const fit=t=>f.min?t.len&&t.len[1]>=f.min:!f.max?2:!t.len?(t.combo&&f.max<4?0:1.5):t.len[1]<=f.max?2:t.len[0]<=f.max?1:0;
 const tag=[f.cash&&`${rs(f.cash)}${f.n>1&&!f.each?` for ${f.n}`:f.each?' each':''}`,f.max&&`${h1(f.max)||f.max} hour${f.max===1?'':'s'}`].filter(Boolean).join(' and ');
 if(f.max&&f.max<1)return A('limits','answered','I wouldn’t count on it.','The shortest tour here is listed from 1 hour, and you still go through security.',[],[Q.long]);
 const ok=l.filter(t=>cost(t)&&fit(t)).sort((a,b)=>f.max?fit(b)-fit(a)||by(a,b):by(a,b));
 if(!ok.length){ // the nearest thing that keeps the places asked for, and what gives
  if(!l.length)return none(f,about,and(f.place.map(k=>PLACE[k])));
  const s=[...l].sort((a,b)=>(cost(b)?1:0)-(cost(a)?1:0)||by(a,b)),a=s[0];const why=[!cost(a)&&`starts at ${a.p}${f.n>1&&!f.each?` each, ${rs(a.v*f.n)} for ${f.n}`:''}`,!fit(a)&&`takes ${span(a)}`].filter(Boolean);
  return A('limits','answered',`Nothing here fits ${tag||'that'}.`,`The closest is ${THE[a.i]}. It ${COVERS[a.i]}, and ${and(why.length?why:[`takes ${span(a)}`])}.`,[a.i],[Q.cheap])}
 let c=[ok[0]];if(!some&&!ok[0].has.museums){const m=ok.find(t=>t.has.museums);if(m)c=[m,ok[0]]}
 if(c.length<2){const o=ok.filter(t=>t!==c[0]),b=f.max&&!f.place.length?o.find(t=>t.has.museums)||o[0]:o[0];if(b)c.push(b)}
 const best=fit(ok[0]);
 const sum=f.n>1&&f.cash?` ${c.length>1?cap(THE[c[0].i]):'That'} comes to ${rs(c[0].v*f.n)} for ${f.n}.`:'';
 return A('limits',is.kids?'partly':'answered',f.max&&best===1?'Possibly, if you pick a shorter option.':f.max&&f.max<2?`${cap(tag)} is tight.`:f.cash&&!f.max&&!f.min?`${N[ok.length]} ticket${ok.length===1?' here starts':'s here start'} within ${tag}.`:ok.length===1?`One ticket here can fit ${tag||'that'}.`:`Some tickets here fit ${tag||'that'}.`,`${c.map(t=>line(t.i,{len:!!(f.max||f.min)})).join(' ')}${sum}${f.max?' '+SECURITY:''}${is.kids?' I can’t see child prices here.':''}`,c.map(t=>t.i),[f.place.includes('peters')?Q.cancel:Q.peters])}

// nothing on the page has all of it. Say so, then show the nearest
function none(f,about,names){const alt=T.filter(t=>f.place.every(k=>t.has[k])),c=alt.length?two(alt):f.place.length>1?f.place.map(k=>[...T].filter(t=>t.has[k]).sort(by)[0]?.i).filter((n,i,a)=>n!=null&&a.indexOf(n)===i).slice(0,2):two(about.length?about:T);
 return A('nofit','answered',alt.length?`No, ${about.length===1?THE[about[0].i]+' doesn’t':f.is.combo?'the combos don’t':'those don’t'} name ${names}.`:`No single ticket here covers ${names||'all of that'}.`,`${alt.length?'':'You’d need more than one. '}${alt.length?line(c[0]):c.map(n=>line(n)).join(' ')}`,c,[Q.cancel])}
const lost=f=>A('none','not understood','I can’t answer that from this page.','I can help with what a ticket covers, how long it takes and what it costs.',[],[Q.choose,Q.peters]);

const ASKED=['long','price','cancel','peters'];
export function reply(words,ctx){const f=read(words),r=answer(f,ctx);
 // something in the question he didn't recognise: he says so rather than ignoring it
 if(f.left.length&&r.got==='answered'&&/^(inc-|limits|kind|combo|cheap|nofit|without|whats|choose)/.test(r.id)){r.got='partly';r.body+=` I can’t confirm “${f.said}” from this page.`}
 const seen=[...(ctx?.seen||[]),r.id];const fresh=r.next.filter(q=>clean(q)!==f.t&&!seen.includes(answer(read(q)).id));r.next=fresh.length?fresh:[Q.cancel,Q.long,Q.ahead,Q.dress].filter(q=>clean(q)!==f.t&&!seen.includes(answer(read(q)).id)).slice(0,1);
 const all=[Q.choose,Q.long,Q.cancel,Q.quiet,Q.ahead,Q.peters,Q.combo,Q.dress].filter(q=>clean(q)!==f.t&&!r.next.includes(q)&&!seen.includes(answer(read(q)).id));
 return{...r,more:all.slice(0,3-r.next.length),f,seen}}
// two tickets side by side: only what differs, only what their cards say
const FACTS=[['St. Peter’s Basilica',t=>t.has.peters?'Included':'Not listed'],['Museums and Sistine Chapel',t=>t.has.museums?'Included':'Not included'],['Colosseum',t=>t.has.colosseum?'Included':'Not listed'],['Pantheon',t=>t.has.pantheon?'Included':'Not listed'],['Time',t=>cap(span(t))],['Visit',t=>t.guided?'Guided':'No guide listed'],['Free cancellation',t=>t.free?'Yes':'Not listed']];
const compare=c=>{const rows=FACTS.map(([k,f])=>[k,f(T[c[0]]),f(T[c[1]])]).filter(r=>r[1]!==r[2]).slice(0,3);
 return`<div class="cmp">${c.map(tix).join('')}${c.map(cta).join('')}${rows.map(([k,...v])=>`<p class="k">${k}</p>${v.map((x,n)=>`<p class="v" data-no="${+/^No/.test(x)}"><span class="sr">${NAME[c[n]]}: </span>${x}</p>`).join('')}`).join('')}</div>`};
// what the next question can lean on. An answer he couldn't give changes nothing
export const context=(r,was)=>r.got==='not understood'||r.got==='small talk'?was&&{...was,seen:r.seen}:{...r,cards:r.cards.length?r.cards:was?.cards||[]};
const money=s=>esc(s).replace(/₹[\d,]+/g,'<span class="n">$&</span>');
const tix=i=>`<button type="button" class="tix" data-i="${i}" aria-label="See ${NAME[i]}, from ${V[i].p}"><img src="img/vatican/t${i}.jpg" alt=""><span><b>${NAME[i]}</b><i>from <span class="n">${V[i].p}</span></i></span></button>`,cta=i=>`<button type="button" class="cta" data-dates="${i}" aria-label="Check availability, ${NAME[i]}">Check availability</button>`;
// roomy: Always there. The same answer with its tickets compared and more to ask next. Command bar gets the short form
export const html=(r,roomy)=>`<p class="say"><b>${money(r.lead)}</b> ${money(r.body)}</p>${roomy&&r.cards.length===2?compare(r.cards):r.cards.map(i=>`<div class="bk" data-one="${+(r.cards.length===1)}">${tix(i)}${cta(i)}</div>`).join('')}<p class="src">${r.cards.length?'Sample answer. Starting prices, not live.':'Sample answer, not live.'}</p>${[...r.next,...roomy?r.more:[]].map(q=>`<button type="button" class="row">${esc(q)}</button>`).join('')}`;
