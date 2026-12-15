// Independent employers use existing cash and dispatch books. One signed
// favor per business, even across a departure, unload or campaign restart.
import {access,gap,site,connections,yards,lower,businesses,barrier,bridges,ramps,onRamp} from './district.js'
import {post,newOffice} from '../print/dispatch.js'
import {beginRiver,storyTarget,storyCard,storyChoice,storyCrossing,parade,liftFare,payLift,storyHint,storySummary} from './story.js'

const trades={
  fish:['Skinny Mick','“The ice lasts till morning. The fish had other plans.”','Salt the ice','A perch in a derby bids you good evening.'],
  wax:['Miss Violet','“Sing into this end. The complaints come out the other.”','Wind the gramophone','The needle keeps skipping your favorite insult.'],
  coffee:['Joe at the urn','“We have two seats. One of them still owes me money.”','Take the night tray','Your saucer just overtook the coffee.'],
  steam:['Sadie','“Two collars to a shirt. That way the suit lasts twice as long.”','Fold the shirts','The smallest collar is a perfect fit for the iron.'],
  clock:['Old Tom','“What time is it? Depends which clock you owe money to.”','Set the cuckoos','Every bird punches out on the hour.'],
  hats:['Dotty Brim','“I block hats. The fellow outside blocks everything else.”','Reshape a bowler','The hat remembers your ears.'],
  tea:['Mrs. Lee','“The tea leaves say a stranger will do the dishes.”','Roll up your sleeves','“Heavens. They were right.”'],
  studio:['Flash','“Hold still. Put one paw on the other fellow’s wallet.”','Pull the flash cord','The picture shows the wallet leaving first.'],
  bell:['Big Ben','“The clapper fell out. Now the whole town’s oversleeping.”','Fit the clapper','Three hundred alarm clocks apply for pensions.'],
  tailor:['Lefty','“I took in the trousers. Now I can’t get the customer out.”','Let out the seam','Your customer thanks you from the next block.'],
  bake:['Ma Baker','“The dough rises at four. The baker has to beat it.”','Knead the dough','The dough wins by a nose.'],
  brass:['Fats','“It’s a sliding trombone. Only the slide stays put.”','Oil the slide','Fats slides into the bass drum.'],
  rope:['Salty','“Tie me a knot I can pull out of a hat.”','Tie a bowline','A rabbit unties the knot from inside.'],
  coal:['Ash','“I can tell a gentleman by the white of his gloves.”','Weigh the coal','“There goes that theory.”']
}
export const counter={x:0,z:-1.68},front={x:0,z:3.6},back={x:4.6,z:-2.65}
export const interior=s=>s.room==='river'
export const transit=s=>s.room==='link'
export const inDistrict=s=>interior(s)||transit(s)
export function riverStart(s,standalone=false){
  if(standalone)Object.assign(s,{x:16,z:-106,yaw:Math.PI})
  s.free=true;s.stock=0;s.mode='play'
  s.loop.pin=''
  s.print??=newOffice(s)
  beginRiver(s)
}
export function shopFloor(x,z){
  return Math.abs(x)<5.64&&z<3.95&&z> -3.3&&
    (Math.abs(x)>3.44||z> -2.02)&&(Math.abs(x)<3.7||z< -1.62||z>1.45)
}
export function threshold(s){
  if(s.room||s.climb||s.driving||s.roof!==null||s.z> -74||s.print?.trip)return
  return access.filter(p=>(p.y??s.y)===s.y&&gap(s,p)<2.32).sort((a,b)=>gap(a,s)-gap(b,s))[0]
}
export function riverAction(s){
  if(transit(s))return s.link.id==='lift'?'Riding freight':'↑ Up · ↓ Down'
  if(interior(s)){
    if(gap(s,front)<1.46)return 'Leave by front door'
    if(gap(s,back)<1.48)return 'Take the side exit'
    if(gap(s,counter)<1.78)return 'At the counter'
    return ''
  }
  const p=threshold(s)
  if(!p)return ''
  if(p.id==='stairs'||p.id==='lift'){
    const fare=p.id==='lift'?liftFare(s):0
    return p.name+(s.y===0?' ↓':' ↑')+(fare?' · $'+fare:'')
  }
  return (p.rear?'Side door · ':p.inside?'Enter ':'')+p.name
}
function arrive(s,room,x,z,y=0,yaw=0){
  Object.assign(s,{room,x,z,y,yaw,cut:s.frame,travel:0,speed:0,steering:0,dodge:0,stun:0,ttl:0,performance:null})
  s.sound.push('click')
}
function sidewalk(s,p,safe){
  for(const dz of [0,1,2,3])for(const dx of [0,1,-1,2,-2,3,-3,4,-4,5,-5]){
    const x=p.x+dx,z=p.z+(p.face||-1)*dz
    if(!safe(x,z,p.y))continue
    arrive(s,null,x,z,p.y,p.face===1?Math.PI:0)
    return true
  }
  s.toast='Curb occupied · Try the other door';s.ttl=60
  return false
}
export function useRiver(s,safe){
  if(transit(s))return true
  if(interior(s)){
    const rear=gap(s,back)<1.48
    if(rear||gap(s,front)<1.46){
      const p=rear?yards.find(v=>v.id===s.shopId):site(s.shopId)
      if(sidewalk(s,p,safe)){delete s.shopId;delete s.servedHere}
    }else if(gap(s,counter)<1.78)showRiver(s,s.shopId)
    return true
  }
  const p=threshold(s)
  if(!p)return false
  if(s.loop.pin===p.id)s.loop.pin=''
  if(p.id==='lift'||p.id==='stairs'){
    if(p.id==='lift'&&!payLift(s)){
      s.toast='Fare due · The stairs are free';s.ttl=60;return true
    }
    s.link={id:p.id,at:p.x,from:s.y,t:s.y===0?96:0,wait:p.id==='lift'?33:0}
    arrive(s,'link',0,0,s.y)
  }else if(p.inside){
    s.shopId=p.id
    arrive(s,'river',p.rear?4.53:0,p.rear?-2.61:2.39)
  }else showRiver(s,p.id)
  return true
}
export function tickLink(s,input,safe){
  const c=s.link,lift=c.id==='lift',previous=c.t
  if(c.wait){c.wait--;return}
  const move=lift?(c.from===0?-1:1):Math.sign(input.forward||0)*(input.run?2:1)
  if(move)c.dir=Math.sign(move)
  c.t=Math.max(0,Math.min(96,c.t+move))
  s.travel=Math.abs(c.t-previous)*.14;s.walk+=s.travel*2.45
  s.y=lower*(1-c.t/96)
  if(!move||c.t>0&&c.t<96)return
  const y=c.t===0?lower:0
  if(!sidewalk(s,{x:c.at,z:-103.45,y},safe))return
  if(y!==c.from&&s.riverStory)storyCrossing(s,c.id)
  delete s.link
}
export function riverGag(s){
  if(!interior(s)||gap(s,counter)>2.9||s.cool)return
  s.performance={name:'RiverGag',start:s.frame,x:s.x,z:s.z}
  s.cool=48;s.dodge=16;s.sound.push('swish');s.pts++
  s.toast='Mind the merchandise!';s.ttl=31
}
function showRiver(s,id){
  s.riverPage=id;s.mode='river';s.travel=0;s.loop.serial++
}
export function riverPanel(s){
  const id=s.riverPage,p=site(id),buttons=[]
  const card=(title,line,aside)=>({title,line,aside,buttons:[...buttons,['back','Back to play']]})
  if(id==='index'){
    if(s.free&&!s.riverStory)buttons.push(['continue','Begin The Wrong Hat'])
    for(const [key,label] of [['reels','River addresses'],['trades','Shops & day jobs'],['follow','Follow the story']])buttons.push([key,label])
    return card('The River Book',s.riverStory?storySummary(s):'“The hat checked in at midnight. Its owner was still wearing it at one.”',
      'Four crossings · Franklin, Wells, State and Michigan. Ramps at LaSalle and Wabash. Take the stairs or lift at Wacker’s south curb.')
  }
  if(id==='reels'||id==='trades'){
    businesses.filter(b=>!!trades[b.id]===(id==='trades')).forEach(b=>buttons.push(['mark-'+b.id,
      (s.jobs?.[b.id]?'✓ ':'')+b.name+(b.y?' · Lower':'')]))
    return card(id==='reels'?'Reels II – IV':'Open for business','Choose a compass mark.','Use the marked doors. Inside, walk to the counter. Both exits work.')
  }
  if(trades[id]){
    const [name,line,job,after]=trades[id],paid=s.jobs?.[id]
    if(!paid)buttons.push(['job',job+' · $1'])
    return card(name,paid?after:line,paid?'Paid in full · '+p.name:'One shift available · '+p.name)
  }
  if(s.riverStory){
    const scene=storyCard(s,id)
    if(scene)return scene
  }
  if(s.free&&!s.riverStory)buttons.push(['continue','Begin The Wrong Hat'])
  return card(p.name,'“Pike says to keep your hat on. She’ll be wanting it later.”',
    s.free?'The ticket office is on Upper Wacker.':'Finish the last tin at the Canary to begin Reel II.')
}
export function riverChoice(s,id,serial){
  if(s.mode!=='river'||serial!==s.loop.serial||!riverPanel(s).buttons.some(([k])=>k===id))return
  s.loop.serial++
  const page=s.riverPage
  if(page==='index'&&['reels','trades'].includes(id))return showRiver(s,id)
  if(id==='continue'&&!s.riverStory&&s.free){
    s.print??=newOffice(s);beginRiver(s);s.loop.pin=''
  }else if(id==='job'&&trades[page]&&!s.jobs?.[page]){
    s.print??=newOffice(s);s.jobs??={}
    s.jobs[page]=s.frame;post(s,1,'errand',site(page).i)
    riverGag(s)
    s.toast=trades[page][3];s.ttl=96
  }else if(id.startsWith('mark-'))s.loop.pin=id.slice(5)
  else if(id==='follow')s.loop.pin=''
  else if(id!=='back')storyChoice(s,page,id)
  if(id!=='back'&&page===s.shopId)s.servedHere=true
  delete s.riverPage
  s.mode='play';s.cut=s.frame
}
export const openRiver=s=>showRiver(s,'index')
export function riverHint(s){
  if(transit(s))return s.link.id==='lift'?'Freight lift · Stand clear':'Hold ↑ or ↓ · Release to stop'
  if(s.servedHere)return 'Front door below · Side exit at right'
  if(interior(s))return 'Counter ahead · Gag near the desk · Two exits'
  if(!s.room&&parade(s)&&s.y===0&&Math.abs(s.x-barrier)<5&&Math.abs(s.z+108)<5.82)
    return 'Parade · Gag for an encore · Go below'
  if(!s.room&&s.riverStory&&!s.loop.pin)return storyHint(s)
  return ''
}
export function localTarget(s){
  if(transit(s))return {x:0,z:0,name:s.link.from===0?'Lower Wacker':'Upper Wacker',action:s.link.id==='lift'?'Lift':'Stairs'}
  if(interior(s)){
    const goal=storyTarget(s),here=site(s.shopId)
    if(s.servedHere||s.jobs?.[s.shopId]){
      const dest=goal&&site(goal.id),rear=yards.find(v=>v.id===s.shopId)
      const side=dest&&gap(dest,rear)+2<gap(dest,here)
      return {...(side?back:front),name:side?'Side exit':'Front door',action:'Leave'}
    }
    return {...counter,name:here.name,action:'Counter'}
  }
  if(s.room||s.climb||s.roof!==null||s.loop.ride)return
  const mark=site(s.loop.pin)
  if(!mark&&s.loop.pin)return
  const v=mark||s.riverStory&&storyTarget(s)
  if(!v)return
  const dest=site(v.id)
  if(!dest)return
  const p={...dest,name:v.name||dest.name,action:v.action||'Visit'}
  // Pick a stair on the player's side of the closure. The lower road
  // remains open. Ascend on the destination side with the proofs.
  const closed=parade(s),other=closed&&(s.x-barrier)*(dest.x-barrier)<0
  if(s.driving&&s.z>=-114&&s.y!==p.y){
    const x=ramps.reduce((a,b)=>Math.abs(a-s.x)<Math.abs(b-s.x)?a:b)
    const between=onRamp(s.x,s.z),down=!!p.y
    const z=between||Math.abs(s.x-x)<5&&(!down||s.z>=-78)?(down?-108:-72):(down?-72:-108)
    return {x,z,y:z===-108?lower:0,name:x<0?'LaSalle ramp':'Wabash ramp',action:down?'Via Lake':'Return to Lake'}
  }
  if(!s.driving&&(s.y===lower&&!p.y&&!other||s.y===0&&s.z> -156&&(p.y||other))){
    const stairs=connections.filter(q=>q.id==='stairs'&&(!closed||(q.x-barrier)*((s.y?dest:s).x-barrier)>0))
    const a=stairs.sort((a,b)=>gap(s,a)-gap(s,b))[0]
    return {...a,y:s.y,name:s.y?'Up to Wacker':'Down to freight',action:'Stairs or lift'}
  }
  if(s.y===lower&&other&&!p.y){
    const stairs=connections.filter(q=>q.id==='stairs'&&(q.x-barrier)*(dest.x-barrier)>0).sort((a,b)=>gap(a,dest)-gap(b,dest))[0]
    return {...stairs,y:lower,name:'Up to Wacker',action:'Pass under parade'}
  }
  if((s.z>=-114&&dest.z<=-156||s.z<=-156&&dest.z>=-114)){
    const b=[...bridges].sort((a,b)=>Math.abs(s.x-a)+Math.abs(dest.x-a)-Math.abs(s.x-b)-Math.abs(dest.x-b))[0]
    if(Math.abs(s.x-b)>5||Math.abs(s.z+135)>32)return {x:b,z:s.z>=-114?-111:-159,name:'River crossing',action:'Cross the bridge'}
  }
  return p
}
