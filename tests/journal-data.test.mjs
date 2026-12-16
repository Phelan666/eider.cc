import test from 'node:test';
import assert from 'node:assert/strict';
import {duration,validateDataset,validateSession,newSession,newObservation,stations,tideOptions,weatherOptions,equipmentOptions,sectorOptions,parseSelections,formatSelections} from '../journal-data.js';
const watch=()=>({...newSession(),date:'2026-12-16',station:'Test station',start:'10:00',end:'11:30'});
const sighting=()=>({...newObservation(),time:'10:15',species:'Auk sp.',count:2,direction:'North',confidence:'Uncertain'});
test('new sessions default to today locally and require a location',()=>{const d=new Date();const expected=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const s=newSession();assert.equal(s.date,expected);assert.equal(s.station,'');assert.ok(validateSession(s).includes('Enter an observation station.'));});
test('predefined and custom locations retain the existing record format',()=>{assert.deepEqual(stations,['Llangelynin','Tonfanau','Outer Hebrides (location to be confirmed)']);for(const station of [...stations,'Custom station'])assert.deepEqual(validateSession({...watch(),station}),[]);});
test('multiple optical devices and sectors serialize and reopen without losing selections',()=>{
  assert.deepEqual(equipmentOptions,['KOWA TSN-884','KOWA TSN-55','Opticron Aurora BGA VHD 10x42 Binoculars','GPO ED 8x42 Binoculars']);
  const equipment=formatSelections([equipmentOptions[0],equipmentOptions[3]],true,'Tripod; phone adapter');
  assert.deepEqual(parseSelections(equipment,equipmentOptions),{selected:[equipmentOptions[0],equipmentOptions[3]],other:true,details:'Tripod; phone adapter'});
  const sectors=formatSelections(sectorOptions.slice(1),false,'');
  assert.deepEqual(parseSelections(sectors,sectorOptions),{selected:sectorOptions.slice(1),other:false,details:''});
  assert.deepEqual(validateSession({...watch(),tide:tideOptions[1],weather:weatherOptions[2],equipment,sectors}),[]);
});
test('blank and legacy free-text conditions stay compatible',()=>{
  for(const options of [equipmentOptions,sectorOptions]){
    assert.deepEqual(parseSelections('',options),{selected:[],other:false,details:''});
    assert.deepEqual(parseSelections('Other',options),{selected:[],other:true,details:''});
    assert.deepEqual(parseSelections('Original free text; additional details',options),{selected:[],other:true,details:'Original free text; additional details'});
  }
  assert.equal(formatSelections([],false,'retained hidden text'),'');
  assert.deepEqual(validateSession({...watch(),tide:'Falling / low tide',weather:'Overcast, occasional rain',equipment:'Original equipment',sectors:'Nearshore to horizon'}),[]);
});
test('duration uses same-day local times',()=>{assert.equal(duration('10:00','11:30'),90);assert.equal(duration('23:00','01:00'),null);assert.equal(duration('10:00','10:00'),null);assert.equal(duration('bad','11:30'),null);});
test('valid quiet watch and uncertain sighting',()=>{const s=watch();assert.deepEqual(validateSession(s),[]);s.observations=[sighting()];assert.deepEqual(validateSession(s),[]);});
test('unknown count must be null; estimated count positive integer',()=>{const s=watch(),o=sighting();s.observations=[o];o.countType='Unknown';assert.notEqual(validateSession(s).length,0);o.count=null;assert.deepEqual(validateSession(s),[]);o.countType='Estimated';o.count=1.5;assert.notEqual(validateSession(s).length,0);});
test('invalid time, date, direction, confidence rejected',()=>{const s=watch();s.date='2026-02-30';s.observations=[{...sighting(),time:'09:59',direction:'?',confidence:'?'}];assert.ok(validateSession(s).length>=4);});
test('duplicate ids and invalid version rejected',()=>{const s=watch();assert.ok(validateDataset({schemaVersion:1,sessions:[s,s]}).length);assert.ok(validateDataset({schemaVersion:2,sessions:[]}).length);assert.deepEqual(validateDataset({schemaVersion:1,sessions:[]}),[]);});
