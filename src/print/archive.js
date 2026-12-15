import {capture,restore} from '../hat/mark.js'

// Two independently readable whole takes. Never overwrite the last good one.
// This checksum detects accidental damage, not hostile edits.
const keys=['talkie/print/0','talkie/print/1']
function checksum(t){
  let h=2166136261
  for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)
  return h>>>0
}
function scan(store){
  let latest=null,damage=false
  for(const key of keys){
    const raw=store.getItem(key)
    if(raw===null)continue
    try{
      const {seq,take,check}=JSON.parse(raw)
      const state=Number.isSafeInteger(seq)&&seq>0&&check===checksum(seq+'|'+take)&&restore(take)
      if(!state)damage=true
      else if(!latest||seq>latest.seq)latest={seq,key,state}
    }catch{damage=true}
  }
  return {...latest,damage}
}
export function readCampaign(storage){
  try{return scan(storage??localStorage)}
  catch{return {unavailable:true}}
}
export function saveCampaign(s,storage){
  try{
    const store=storage??localStorage,previous=scan(store)
    const seq=(previous.seq||0)+1,take=capture(s)
    if(!restore(take))return 'Campaign failed verification. Previous save kept.'
    const key=previous.key===keys[0]?keys[1]:keys[0]
    const envelope=JSON.stringify({seq,take,check:checksum(seq+'|'+take)})
    store.setItem(key,envelope)
    if(store.getItem(key)!==envelope)throw Error('Write failed')
    return 'Campaign saved on this device · No. '+seq
  }catch{return 'Device storage unavailable. Use Save checkpoint in this tab.'}
}
