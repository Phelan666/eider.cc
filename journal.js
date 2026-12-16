import {loadPublished,sortSessions,duration,formatDate} from './journal-data.js';
const $=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function link(text,href){const a=el('a',text);a.href=href;return a;}
function stat(value,label){const d=el('div',null,'metric');d.append(el('strong',value),el('span',label));return d;}
function renderList(sessions){
  const summary=$('summary');summary.replaceChildren(stat(sessions.length,'Published watches'),stat((sessions.reduce((n,s)=>n+duration(s.start,s.end),0)/60).toLocaleString('en-GB',{maximumFractionDigits:2}),'Hours observed'));
  summary.hidden=false;
  const filter=$('station');for(const station of [...new Set(sessions.map(s=>s.station))].sort()){const option=el('option',station);option.value=station;filter.append(option);}
  const render=()=>{
    const list=$('results');list.replaceChildren();
    const matches=sortSessions(sessions).filter(s=>!filter.value||s.station===filter.value);
    if(!matches.length){const empty=el('div',null,'empty-state');empty.append(el('h3',sessions.length?'No watches at this station yet':'The journal begins with the first watch.'),el('p',sessions.length?'Choose another station to browse more records.':'Genuine seawatch reports will appear here as observations are recorded and published.'));list.append(empty);return;}
    for(const s of matches){
      const article=el('article',null,'journal-entry');
      const h=el('h3');h.append(link(s.station,'journal.html?id='+encodeURIComponent(s.id)));
      const species=new Set(s.observations.filter(o=>o.category==='Bird').map(o=>o.species));
      article.append(el('p',formatDate(s.date),'eyebrow'),h,el('p',s.start+'–'+s.end+' · '+duration(s.start,s.end)+' min · '+species.size+' bird taxa/groups','entry-meta'));
      if(s.notes)article.append(el('p',s.notes.length>220?s.notes.slice(0,220)+'…':s.notes,'note'));
      article.append(link('Read field report →','journal.html?id='+encodeURIComponent(s.id)));list.append(article);
    }
  };
  filter.addEventListener('change',render);render();
}
function renderDetail(s){
  $('journal-list').hidden=true;const d=$('detail');d.hidden=false;d.replaceChildren(link('← All field notes','journal.html'));
  if(!s){d.append(el('h2','Report not found'),el('p','This session is not in the published journal.'));return;}
  document.title=s.station+' · '+formatDate(s.date)+' — Eider';
  d.append(el('p',formatDate(s.date),'eyebrow detail-date'),el('h2',s.station),el('p',s.start+'–'+s.end+' · '+duration(s.start,s.end)+' minutes · local time','entry-meta'));
  const details=el('dl',null,'conditions');
  for(const [label,key] of [['Wind direction','windDirection'],['Wind strength','windStrength'],['Sea state','seaState'],['Visibility','visibility'],['Tide','tide'],['Weather','weather'],['Equipment','equipment'],['Scanning sectors','sectors'],['Recording scope','recordingScope']]){
    const item=el('div');item.append(el('dt',label),el('dd',s[key]||'Not recorded'));details.append(item);
  }
  d.append(details,el('h3','Sightings'));
  if(!s.observations.length)d.append(el('p','No sightings entered for this watch.'));
  for(const category of ['Bird','Marine mammal','Other wildlife']){
    const rows=s.observations.filter(o=>o.category===category);if(!rows.length)continue;
    d.append(el('h4',category==='Bird'?'Birds':category==='Marine mammal'?'Marine mammals':category));
    const wrapper=el('div',null,'table-scroll'),table=el('table'),thead=el('thead'),tr=el('tr');
    for(const label of ['Time','Species / group','Count','Direction / behaviour','Confidence','Notes']){const th=el('th',label);th.scope='col';tr.append(th);}
    thead.append(tr);table.append(thead);const body=el('tbody');
    for(const o of rows){
      const row=el('tr');for(const value of [o.time||'—',o.species,o.countType==='Unknown'?'Unknown':(o.countType==='Estimated'?'~':'')+o.count,o.direction,o.confidence,o.notes||'—'])row.append(el('td',value));body.append(row);
    }
    table.append(body);wrapper.append(table);d.append(wrapper);
  }
  if(s.notes)d.append(el('h3','Field notes'),el('p',s.notes,'note'));
}
try{
  const data=await loadPublished(),requested=new URLSearchParams(location.search).get('id');
  if(requested)renderDetail(data.sessions.find(s=>s.id===requested));else renderList(data.sessions);
}catch(error){$('results').replaceChildren(el('p','The journal could not be loaded. Please try again later.','error'));}
