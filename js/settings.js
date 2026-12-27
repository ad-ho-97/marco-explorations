export const PLACE='the Vatican'; // the only words that change from page to page
// Every number you can tune. [key, label, min, max, step, unit]
export const DEFAULTS={height:52,corner:26,side:16,gap:6,text:16,shadow:1,button:'#1b1722',
 colours:['#7a3cff','#c25bff','#ff6fae','#ffb37a'],softness:46,strength:.9,held:14,arch:.1,width:1,fade:0,gloss:.25,
 // the rest of what the shader can do, at the values it was already using
 bright:1,wave:.6,drift:1,ripple:1,spread:1,shift:0,
 response:.38,bounce:.08,travel:900,edge:36,check:2100,speed:1,barH:48,barR:12,tall:88,dim:.3,mode:'banner',keys:true,page:true};
export const GROUPS=[
 ['Shape',[['height','Height',44,64,1,'px','card'],['corner','Corner',10,32,1,'px','card'],['barH','Height',44,64,1,'px','sheet'],['barR','Corner',8,32,1,'px','sheet'],['gap','Sheet edge',0,12,1,'px','card'],['tall','Sheet height',55,94,1,'%','sheet'],['dim','Page dim',0,.6,.02,'','sheet'],['side','Side margin',8,24,1,'px'],['text','Text size',16,18,.5,'px'],['shadow','Shadow',0,2,.05,'']]],
 ['Light',[['softness','Softness',16,110,1,'px'],['strength','Strength',0,1.2,.05,''],['held','While checking',0,60,1,'px'],['arch','Arch',0,.4,.01,''],['width','Width',.4,1,.01,''],['fade','Side fade',0,60,1,'px'],['gloss','Gloss',0,1,.05,'']]],
 ['Motion',[['response','Sheet speed',.2,.8,.01,'s'],['bounce','Bounce',0,.4,.01,''],['travel','Light travel',400,2000,20,'ms'],['edge','Word fade',4,120,1,'px'],['check','Checking time',800,5000,100,'ms']]]];
export const PALETTES={Dawn:['#7a3cff','#c25bff','#ff6fae','#ffb37a'],Brand:['#8000ff','#c800d8','#ff2f86'],Lagoon:['#3d6bff','#24b6ff','#5fe0c4'],Dusk:['#4b4bff','#9a7bff','#ffb0c4']};
