// The two directions. Always there (row-rail): a card in the list, then a rail above the menu. Command bar: one real text field above the menu,
// after the first booking button has been seen (bar-cta) or on arrival (bar-now).
// data-ask="read" opens his starting points, with no keyboard.
import {PLACE} from './settings.js';import {railRow} from './rail.js';import {examples} from './examples.js';import {commandRow} from './command.js';
// the row in colour, with the statue and example questions. Anywhere on it but a question opens Marco
const card=`<div class="mcard" data-e><span class="mwash" aria-hidden="true"><i></i><i></i></span><button type="button" class="mrow" data-ask="read"><span class="mt"><b>Questions about ${PLACE}?</b><i>Ask Marco anything</i></span></button><span class="mst" aria-hidden="true"><img src="img/marco/marco-banner.png" alt="" width="138" height="207" draggable="false"></span>${examples()}</div>`;
export const ENTRIES={
'row-rail':{after:i=>i===1?card:'',bar:railRow,rail:'.mcard'},
'bar-cta':{bar:commandRow,command:'cta'},
'bar-now':{bar:commandRow,command:'now'}};
