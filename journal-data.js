// Shared record schema for the editor, public journal and future publishing service.
export const VERSION = 1;
export const stations = ['Llangelynin', 'Tonfanau', 'Outer Hebrides (location to be confirmed)'];
export const tideOptions = ['Low tide','Rising tide (flood)','High tide','Falling tide (ebb)','Changing during watch'];
export const weatherOptions = ['Clear / sunny','Partly cloudy','Overcast','Drizzle','Light rain','Heavy rain','Showers','Mist / fog','Snow / sleet','Mixed / variable'];
export const equipmentOptions = ['KOWA TSN-884','KOWA TSN-55','Opticron Aurora BGA VHD 10x42 Binoculars','GPO ED 8x42 Binoculars'];
export const sectorOptions = ['Nearshore (where visible)','Mid-distance','Far offshore','Horizon'];
// Keep the version 1 string fields compatible with older reports and backups.
// Recognise a leading sequence of known selections; retain all remaining text as a custom value.
export function parseSelections(value, options) {
  const selected=[];
  let remainder=value;
  while(remainder){
    const match=options.find(o=>remainder===o||remainder.startsWith(o+'; '));
    if(!match||selected.includes(match))break;
    selected.push(match);
    remainder=remainder===match?'':remainder.slice(match.length+2);
  }
  return {selected,other:remainder!=='',details:remainder==='Other'?'':remainder.startsWith('Other: ')?remainder.slice(7):remainder};
}
export function formatSelections(selected,other,details) {
  return [...selected,...(other?[details?'Other: '+details:'Other']:[])].join('; ');
}
export const species = ['Red-throated Diver','Great Northern Diver','Black-throated Diver','Diver sp.','Great Crested Grebe','Common Scoter','Velvet Scoter','Red-breasted Merganser','Eider','Cormorant','Shag','Cormorant / Shag','Guillemot','Razorbill','Puffin','Little Auk','Auk sp.','Manx Shearwater','Balearic Shearwater','Shearwater sp.','Fulmar','European Storm Petrel','Storm Petrel sp.','Gannet','Great Skua','Arctic Skua','Skua sp.','Kittiwake','Herring Gull','Lesser Black-backed Gull','Great Black-backed Gull','Black-headed Gull','Gull sp.','Sandwich Tern','Common Tern','Arctic Tern','Common / Arctic Tern','Tern sp.','Curlew','Unidentified seabird','Harbour Porpoise','Bottlenose Dolphin','Grey Seal','Unidentified marine mammal'];
export const directions = ['North','South','East','West','North-east','North-west','South-east','South-west','Offshore','Inshore','On water / resting','Feeding / milling','Other / unknown'];
export const confidence = ['Confirmed','Probable','Uncertain'];
export const countTypes = ['Exact','Estimated','Unknown'];
export const categories = ['Bird','Marine mammal','Other wildlife'];
export function duration(start,end) {
  const minutes = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? Number(value.slice(0,2))*60+Number(value.slice(3)) : NaN;
  const diff=minutes(end)-minutes(start);
  return diff>0 ? diff : null;
}
export function id() {
  return globalThis.crypto.randomUUID();
}
export function today() {
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function newSession() {
  return {id:id(),date:today(),station:'',start:'',end:'',windDirection:'',windStrength:'',seaState:'',visibility:'',tide:'',weather:'',equipment:'',sectors:'',notes:'',recordingScope:'',observations:[]};
}
export function newObservation() {
  return {time:'',category:'Bird',species:'',count:null,countType:'Exact',direction:'',confidence:'',notes:''};
}
const string=(v,max=5000)=>typeof v==='string' && v.length<=max;
const nonempty=(v,max=5000)=>string(v,max)&&v.trim().length>0;
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const time=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const optional=['windDirection','windStrength','seaState','visibility','tide','weather','equipment','sectors','notes','recordingScope'];
export function validateSession(s) {
  const errors=[];
  if(!s||typeof s!=='object'||Array.isArray(s)) return ['Invalid session record.'];
  if(!nonempty(s.id,100)||!/^[A-Za-z0-9_-]+$/.test(s.id)) errors.push('Invalid session ID.');
  if(!validDate(s.date)) errors.push('Enter a valid date.');
  if(!nonempty(s.station,200)) errors.push('Enter an observation station.');
  if(!duration(s.start,s.end)) errors.push('Finish time must be after start time (same day).');
  for(const k of optional) if(!string(s[k])) errors.push('Invalid '+k+' field.');
  if(!Array.isArray(s.observations)||s.observations.length>1000) return [...errors,'Invalid observations list (maximum 1,000 per watch).'];
  for(const [i,o] of s.observations.entries()){
    const p='Sighting '+(i+1)+': ';
    if(!o||typeof o!=='object'||Array.isArray(o)){errors.push(p+'Invalid sighting.');continue;}
    if(!categories.includes(o.category)) errors.push(p+'Choose a wildlife category.');
    if(!nonempty(o.species,200)) errors.push(p+'Enter a species or unidentified group.');
    if(!countTypes.includes(o.countType)) errors.push(p+'Choose a count type.');
    if(o.countType==='Unknown'?o.count!==null:!Number.isSafeInteger(o.count)||o.count<1) errors.push(p+'Enter a positive whole-number count or choose Unknown.');
    if(!directions.includes(o.direction)) errors.push(p+'Choose direction or behaviour.');
    if(!confidence.includes(o.confidence)) errors.push(p+'Choose identification confidence.');
    if(!string(o.notes)) errors.push(p+'Notes are too long or invalid.');
    if(o.time!==''&&(!time(o.time)||o.time<s.start||o.time>s.end)) errors.push(p+'Time must fall within this watch.');
  }
  return errors;
}
export function validateDataset(data){
  if(!data||data.schemaVersion!==VERSION||!Array.isArray(data.sessions)) return ['Unsupported observation dataset.'];
  const errors=[]; const ids=new Set();
  for(const s of data.sessions){
    errors.push(...validateSession(s).map(e=>'Session '+(s?.id||'?')+': '+e));
    if(ids.has(s?.id)) errors.push('Duplicate session ID: '+s.id);
    ids.add(s?.id);
  }
  return errors;
}
export async function loadPublished(){
  const response=await fetch(new URL('data/observations.json',import.meta.url),{cache:'no-cache'});
  if(!response.ok) throw new Error('Could not load the journal.');
  const data=await response.json();
  if(validateDataset(data).length) throw new Error('Journal data did not pass validation.');
  return data;
}
export const sortSessions = sessions => [...sessions].sort((a,b)=>b.date.localeCompare(a.date)||b.start.localeCompare(a.start));
export function formatDate(value) {
  return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
}
