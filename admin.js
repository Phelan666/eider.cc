import {VERSION,stations,tideOptions,weatherOptions,equipmentOptions,sectorOptions,parseSelections,formatSelections,species,directions,confidence,countTypes,categories,duration,newSession,newObservation,validateSession,formatDate} from './journal-data.js?v=20261216-3';
const $=id=>document.getElementById(id), form=$('editor');
const KEY='eider.journal.drafts.v1';
const sessionFields=['date','station','start','end','windDirection','windStrength','seaState','visibility','tide','weather','equipment','sectors','recordingScope','notes'];
const stationSelect=form.elements.namedItem('station'), otherStation=form.elements.namedItem('otherStation');
const OTHER_STATION='__other__';
const observationFields=['time','category','species','count','countType','direction','confidence','notes'];
let drafts=[], current=newSession(), storageBlocked=false;
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function message(text,error=false){const target=$('validation');target.replaceChildren(el('p',text,error?'error':'success'));target.focus();}
function status(text){$('save-status').textContent=text;}
function snapshot(){return {schemaVersion:VERSION,drafts:drafts};}
function validDraft(s){
  return s&&typeof s==='object'&&typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(s.id)&&sessionFields.every(k=>typeof s[k]==='string'&&s[k].length<=5000)&&Array.isArray(s.observations)&&s.observations.length<=1000&&s.observations.every(o=>o&&observationFields.every(k=>k==='count'?o[k]===null||typeof o[k]==='number':typeof o[k]==='string'&&o[k].length<=5000)&&categories.includes(o.category)&&countTypes.includes(o.countType)&&(!o.direction||directions.includes(o.direction))&&(!o.confidence||confidence.includes(o.confidence)));
}
function readBackup(data){
  if(!data||data.schemaVersion!==VERSION||!Array.isArray(data.drafts)||data.drafts.length>10000||!data.drafts.every(validDraft)||new Set(data.drafts.map(s=>s.id)).size!==data.drafts.length)throw new Error('Invalid or unsupported Eider draft backup.');
  return data.drafts;
}
try{const raw=localStorage.getItem(KEY);if(raw)drafts=readBackup(JSON.parse(raw));}
catch(error){storageBlocked=true;message('Existing drafts could not be read. Storage will not be overwritten. Export any new drafts and restore a valid backup.',true);}
function persist(){
  if(storageBlocked){status('Not saved to browser — export backup');return false;}
  try{localStorage.setItem(KEY,JSON.stringify(snapshot()));return true;}
  catch(error){status('Browser save failed — export backup');return false;}
}
function upsert(){
  const copy=structuredClone(current), index=drafts.findIndex(s=>s.id===copy.id);
  if(index<0)drafts.unshift(copy);else drafts[index]=copy;
  const saved=persist();if(saved)status('Saved in this browser');renderDrafts();return saved;
}
function renderDrafts(){
  const list=$('draft-list');list.replaceChildren();
  if(!drafts.length){list.append(el('p','No saved drafts yet.','small'));return;}
  for(const s of [...drafts].sort((a,b)=>b.date.localeCompare(a.date)||b.start.localeCompare(a.start))){
    const btn=el('button',null,'draft-item');btn.type='button';if(s.id===current.id)btn.classList.add('selected');
    btn.append(el('strong',s.station||'Untitled seawatch'),el('span',s.date||'No date'),el('span',validateSession(s).length?'Incomplete · '+s.observations.length+' sightings':'Checked fields · '+s.observations.length+' sightings'));
    btn.addEventListener('click',()=>open(structuredClone(s)));list.append(btn);
  }
}
function updateDuration(){
  const value=duration(current.start,current.end);
  $('duration').textContent='Duration: '+(value?value+' min':'—')+' · Use local time (GMT/BST).';
}
function showOtherStation(show){
  $('other-station-field').hidden=!show;
  otherStation.disabled=!show;
  otherStation.required=show;
}
function renderStation(){
  const custom=current.station!==''&&!stations.includes(current.station);
  stationSelect.value=custom?OTHER_STATION:current.station;
  otherStation.value=custom?current.station:'';
  showOtherStation(custom);
}
// These controls retain the existing string fields instead of changing the record schema.
const specialFields=new Set(['station','tide','weather','equipment','sectors']);
function renderSessionFields(){
  for(const key of sessionFields)if(!specialFields.has(key))form.elements.namedItem(key).value=current[key];
  renderStation();
  for(const control of conditionControls)control.render();
}
function open(session){
  current=session;
  renderSessionFields();
  $('form-title').textContent=drafts.some(s=>s.id===current.id)?'Edit seawatch':'New seawatch';
  status(drafts.some(s=>s.id===current.id)?(storageBlocked?'In memory only':'Saved draft'):'Not saved yet');
  $('validation').replaceChildren();renderObservations();updateDuration();renderDrafts();
}
function field(label,input){const wrapper=el('label',label);wrapper.append(input);return wrapper;}
function input(type,value,placeholder,max){const field=document.createElement('input');field.type=type;field.value=value??'';if(placeholder)field.placeholder=placeholder;if(max)field.maxLength=max;return field;}
function select(values,value,placeholder){const s=el('select');if(placeholder){const o=el('option',placeholder);o.value='';s.append(o);}for(const v of values){const o=el('option',v);o.value=v;s.append(o);}s.value=value;return s;}
function revealOther(key,show){
  $(key+'-other-field').hidden=!show;
  $(key+'-other').disabled=!show;
}
function saveCondition(key,value,render){
  if(value.length>5000){render();message('The '+key+' field is too long. Shorten the other details before adding more selections.',true);return;}
  current[key]=value;upsert();$('validation').replaceChildren();
}
function setupConditionSelect(key,options){
  const control=form.elements.namedItem(key), other=$(key+'-other');
  for(const value of options){const option=el('option',value);option.value=value;control.append(option);}
  const customOption=el('option','Other…');customOption.value='__other__';control.append(customOption);
  function render(){
    const custom=current[key]!==''&&!options.includes(current[key]);
    control.value=custom?'__other__':current[key];other.value=custom&&current[key]!=='Other'?current[key]:'';
    revealOther(key,custom);
  }
  function save(){saveCondition(key,control.value==='__other__'?(other.value||'Other'):control.value,render);}
  control.addEventListener('change',()=>{const custom=control.value==='__other__';revealOther(key,custom);save();if(custom)other.focus();});
  other.addEventListener('input',save);
  return {render};
}
function setupChecklist(key,options){
  const list=$(key+'-options'), other=$(key+'-other'), boxes=[];
  function box(value,label){
    const control=el('input');control.type='checkbox';control.value=value;
    const wrapper=el('label',null,'choice-option');wrapper.append(control,el('span',label));list.append(wrapper);
    return control;
  }
  for(const value of options)boxes.push(box(value,value));
  const custom=box('__other__','Other');
  function render(){
    const selection=parseSelections(current[key],options);
    for(const control of boxes)control.checked=selection.selected.includes(control.value);
    custom.checked=selection.other;other.value=selection.details;revealOther(key,custom.checked);
  }
  function save(){saveCondition(key,formatSelections(boxes.filter(b=>b.checked).map(b=>b.value),custom.checked,other.value),render);}
  for(const control of boxes)control.addEventListener('change',save);
  custom.addEventListener('change',()=>{revealOther(key,custom.checked);save();if(custom.checked)other.focus();});
  other.addEventListener('input',save);
  return {render};
}
function renderObservations(){
  const container=$('observations');container.replaceChildren();
  for(const [index,o] of current.observations.entries()){
    const item=el('div',null,'sighting');
    const heading=el('div',null,'sighting-heading'), remove=el('button','Remove','btn text-button');remove.type='button';remove.setAttribute('aria-label','Remove sighting '+(index+1));
    remove.addEventListener('click',()=>{if(!confirm('Remove this sighting from the draft?'))return;current.observations.splice(index,1);renderObservations();upsert();});heading.append(el('strong','Sighting '+(index+1)),remove);item.append(heading);
    const grid=el('div',null,'fields');
    function bind(key,label,control,wide=false){
      const wrapper=field(label,control);if(wide)wrapper.className='wide';grid.append(wrapper);
      control.addEventListener('input',()=>{o[key]=key==='count'?(control.value===''?null:Number(control.value)):control.value; if(key==='countType'){const c=grid.querySelector('input[type=number]');c.disabled=o.countType==='Unknown';if(c.disabled){c.value='';o.count=null;}}upsert();$('validation').replaceChildren();});
      return control;
    }
    bind('time','Time (optional)',input('time',o.time));
    bind('category','Category',select(categories,o.category));
    const sp=bind('species','Species / group',input('text',o.species,'Select or type species',200),true);sp.setAttribute('list','species-options');
    const count=bind('count','Count',input('number',o.count));count.min='1';count.step='1';count.disabled=o.countType==='Unknown';
    bind('countType','Count type',select(countTypes,o.countType));
    bind('direction','Direction / behaviour',select(directions,o.direction,'Choose…'));
    bind('confidence','ID confidence',select(confidence,o.confidence,'Choose…'));
    bind('notes','Identification features / notes',input('text',o.notes,'Optional',5000),true);
    item.append(grid);container.append(item);
  }
}
for(const name of species){const option=el('option');option.value=name;$('species-options').append(option);}
for(const name of stations){const option=el('option',name);option.value=name;stationSelect.append(option);}
const otherOption=el('option','Other location…');otherOption.value=OTHER_STATION;stationSelect.append(otherOption);
stationSelect.addEventListener('change',()=>{
  const custom=stationSelect.value===OTHER_STATION;
  showOtherStation(custom);
  current.station=custom?otherStation.value:stationSelect.value;
  upsert();$('validation').replaceChildren();
  if(custom)otherStation.focus();
});
otherStation.addEventListener('input',()=>{current.station=otherStation.value;upsert();$('validation').replaceChildren();});
const conditionControls=[
  setupConditionSelect('tide',tideOptions),setupConditionSelect('weather',weatherOptions),
  setupChecklist('equipment',equipmentOptions),setupChecklist('sectors',sectorOptions)
];
for(const key of sessionFields)if(!specialFields.has(key))form.elements.namedItem(key).addEventListener('input',e=>{current[key]=e.target.value;updateDuration();upsert();$('validation').replaceChildren();});
$('new-session').addEventListener('click',()=>{open(newSession());form.elements.namedItem('date').focus();});
$('add-observation').addEventListener('click',()=>{if(current.observations.length>=1000){message('Maximum 1,000 sightings per session.',true);return;}current.observations.push(newObservation());renderObservations();upsert();$('observations').lastElementChild.querySelector('input').focus();});
form.addEventListener('submit',e=>{e.preventDefault();const saved=upsert();message(saved?'Draft saved. It has not been published.':'Draft retained in memory; download a backup now.',!saved);});
function check(){
  const errors=validateSession(current);const target=$('validation');target.replaceChildren();
  if(errors.length){target.append(el('p','Please resolve these items before exporting a checked record:','error'));const list=el('ul');for(const error of errors)list.append(el('li',error));target.append(list);target.focus();return false;}
  message('Record passes validation. It is ready to export, not published.');return true;
}
$('check').addEventListener('click',()=>{upsert();check();});
function download(data,name){
  const URLobject=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
  const a=el('a');a.href=URLobject;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(URLobject),1000);
}
$('backup').addEventListener('click',()=>{download(snapshot(),'eider-drafts-backup-'+new Date().toISOString().slice(0,10)+'.json');message('Draft backup download requested. Keep the file somewhere safe.');});
$('export-record').addEventListener('click',()=>{upsert();if(check())download({schemaVersion:VERSION,sessions:[current]},'eider-watch-'+current.date+'-'+current.id+'.json');});
$('delete-draft').addEventListener('click',()=>{if(!drafts.some(s=>s.id===current.id)){open(newSession());return;}if(!confirm('Delete this local draft? This cannot be undone without a backup.'))return;drafts=drafts.filter(s=>s.id!==current.id);const saved=persist();open(newSession());message(saved?'Draft deleted from this browser.':'Draft removed from memory only; browser storage could not be changed.',!saved);});
$('restore').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>10*1024*1024)throw new Error('Backup is too large.');
    const incoming=readBackup(JSON.parse(await file.text()));const existing=new Set(drafts.map(s=>s.id));const added=incoming.filter(s=>!existing.has(s.id));drafts.push(...added);const saved=persist();renderDrafts();message(added.length+' drafts restored; '+(incoming.length-added.length)+' existing drafts kept.'+(saved?'':' Browser save failed; export a backup.'),!saved);
  }catch(error){message('Restore failed: '+error.message,true);}
});
const initial=drafts[0];if(initial)open(structuredClone(initial));else {renderObservations();updateDuration();renderDrafts();renderSessionFields();}
