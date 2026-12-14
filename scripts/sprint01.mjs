// Local-only handoff ledger. It never launches agents, commits, pushes or signs.
import {execFileSync} from 'node:child_process'
import {existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
export const baseline='a57e2952736950bba2e5d4e624dc137622ae57b2'
export const graph=[
  ['survey','Maestro','Master',[]],
  ['contract','Master','Engine',['survey']],
  ['script','Storyteller','Master',['contract']],
  ['corner','Environment','Animator',['contract']],
  ['look','Artist','Maestro',['contract']],
  ['state','Engine','Storyteller',['contract']],
  ['pit','Composer','Storyteller',['script']],
  ['motion','Animator','Artist',['corner','look','state']],
  ['join','Master','Engine',['script','corner','look','state','pit','motion']],
  ['screen','Maestro','Master',['join']],
  ['review','Master','Maestro',['screen']]
]
export const initial=()=>Object.fromEntries(graph.map(([id])=>[id,{state:'planned',attempts:0}]))
export function ready(items){
  return graph.filter(([id,,,deps])=>items[id].state==='planned'&&deps.every(d=>items[d].state==='verified')).map(([id])=>id)
}
export function change(items,op,id,note){
  const item=items[id]
  if(!graph.some(([key])=>key===id))throw Error('Unknown task')
  if(!note?.trim())throw Error('Supply an evidence link, worktree path or reason')
  const status=item.state
  if(op==='start'&&ready(items).includes(id)){
    item.state='active';item.attempts++
  }else if(op==='submit'&&status==='active')item.state='review'
  else if(op==='verify'&&status==='review')item.state='verified'
  else if(op==='block'&&['planned','active','review'].includes(status))item.state='blocked'
  else if(op==='resume'&&status==='blocked')item.state='planned'
  else if(op==='rework'&&['verified','review'].includes(status)){
    const changed=new Set([id])
    for(const [key,,,deps] of graph){
      if(deps.some(d=>changed.has(d)))changed.add(key)
    }
    for(const key of changed){
      items[key].state='planned'
      items[key].note='Recheck after '+id+' · '+note
    }
  }else throw Error('Illegal transition or unmet dependency for '+id+' ('+status+')')
  item.note=note
}
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim()
function main(){
  const [op='status',id,...words]=process.argv.slice(2)
  const dir='.talkie/01',file=dir+'/checkpoint.json',lock=dir+'/write.lock'
  if(!existsSync('docs/sprints/01/KICKOFF.md'))throw Error('Run at the tuxedoboss project root')
  if(op==='status'&&!existsSync(file)){
    console.log('Sprint 01 has not started. Read docs/sprints/01/KICKOFF.md.')
    return
  }
  if(op==='init'){
    if(existsSync(file))throw Error('A checkpoint exists. Use status and resume from it.')
    const origin=git('remote','get-url','origin')
    if(!/^(?:https:\/\/github\.com\/|git@github\.com:)creditunionfruitfly\/tuxedoboss(?:\.git)?\/?$/i.test(origin))throw Error('Check the origin against the kickoff packet')
    git('merge-base','--is-ancestor',baseline,'HEAD')
    if(git('branch','--show-current')!=='sprint/01-velvet-paw')throw Error('Use the Sprint 01 integration branch')
    if(git('status','--porcelain'))throw Error('Record a clean integration starting point')
    mkdirSync(dir,{recursive:true})
    writeFileSync(file,JSON.stringify({baseline,start:git('rev-parse','HEAD'),items:initial(),events:[]},null,2)+'\n',{flag:'wx'})
  }else if(!existsSync(file))throw Error('Start with init')
  const mutating=!['status','init','next'].includes(op)
  if(mutating){
    if(git('branch','--show-current')!=='sprint/01-velvet-paw')throw Error('Only the integrator updates this ledger')
    mkdirSync(lock)
  }
  try{
    const data=JSON.parse(readFileSync(file,'utf8'))
    if(data.baseline!==baseline)throw Error('Different baseline. Reconcile before continuing.')
    if(mutating){
      const note=words.join(' ')
      change(data.items,op,id,note)
      data.events.push({at:new Date().toISOString(),sha:git('rev-parse','HEAD'),op,id,note})
      writeFileSync(file+'.tmp',JSON.stringify(data,null,2)+'\n')
      renameSync(file+'.tmp',file)
    }
    if(op!=='next'){
      console.log('Baseline',data.baseline,'Integration start',data.start)
      for(const [key,owner,reviewer] of graph){
        const t=data.items[key]
        console.log([key,t.state,'runs='+t.attempts,owner+' → '+reviewer,t.note||''].join('  '))
      }
    }
    const complete=graph.every(([key])=>data.items[key].state==='verified')
    console.log(complete?'All reviews recorded. Await owner decision.':'Ready to start: '+(ready(data.items).join(', ')||'none, check active and blocked tasks'))
  }finally{if(mutating)rmSync(lock,{recursive:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{main()}catch(e){console.error(e.message);process.exitCode=1}
}
