// Chronicle 2 — collection helpers. Existing records need no database migration.
'use strict';
const normalText = s => String(s ?? '').trim();
const albumKey = s => normalText(s).toLocaleLowerCase();
function normalizeTags(value) {
  return [...new Map(String(value ?? '').split(',').map(s=>normalText(s).slice(0,36)).filter(Boolean).map(s=>[albumKey(s),s])).values()].slice(0,8);
}
function getTags(e){return Array.isArray(e.tags)?e.tags.filter(t=>typeof t==='string'):[]}
function collectionGroups(records) {
  const groups = new Map();
  for (const record of records) {
    const name = normalText(record.album);
    if (!name) continue;
    const key = albumKey(name);
    if (!groups.has(key)) groups.set(key,{key,name,records:[]});
    groups.get(key).records.push(record);
  }
  return [...groups.values()].sort((a,b)=>b.records[0].date.localeCompare(a.records[0].date)||a.name.localeCompare(b.name));
}
function groupMonths(records) {
  const groups = new Map();
  for (const record of records) {
    const month = record.date.slice(0,7);
    if (!groups.has(month)) groups.set(month,[]);
    groups.get(month).push(record);
  }
  return [...groups].sort((a,b)=>b[0].localeCompare(a[0]));
}
function anniversaryRecords(records,today) {
  return records.filter(e=>e.date.slice(5)===today.slice(5)&&e.date<today);
}
function filterRecords(records, {kind='All',year='All',place='',album='',tag=''}={}) {
  return records.filter(e=>(kind==='All'||(kind==='Favorites'&&e.favorite)||e.kind===kind)
    &&(year==='All'||e.date.startsWith(year))
    &&(!place||albumKey(e.place)===place)
    &&(!album||albumKey(e.album)===album)
    &&(!tag||getTags(e).some(t=>albumKey(t)===tag)));
}
function photoFrames(records,year='All',favoriteOnly=false) {
  return records.filter(e=>(year==='All'||e.date.startsWith(year))&&(!favoriteOnly||e.favorite)).slice().reverse().flatMap(e=>
    (e.media||[]).filter(m=>m.blob.type.startsWith('image/')).map((media,index)=>({entry:e,media,index})));
}
function monthLabel(month){return new Date(month+'-01T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})}
function approximatePlace(value,cityTable){
  const name=albumKey(value);
  return Object.hasOwn(cityTable,name)?cityTable[name]:null;
}
