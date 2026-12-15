import assert from 'node:assert/strict'
import {create,use,step,pratfall,wrap,advance,action} from '../src/sim.js'
import {capture} from '../src/hat/mark.js'
import {riverStart,riverChoice,riverPanel} from '../src/river/rooms.js'
import {site,lower} from '../src/river/district.js'
import {parade,validStory} from '../src/river/story.js'
import {saveCampaign,readCampaign} from '../src/print/archive.js'
import {reconciled} from '../src/print/audit.js'
import {openDesk,printChoice} from '../src/print/desk.js'

// A complete playable input tape. Only movement, horizontal drag, Use, button
// presses and campaign loads are allowed after selecting River Business.
export function playTape(reel,host=24,save=true,page='front'){
  let s=create(),index=0,refresh=0
  const state=new Map(),store={setItem:(k,v)=>state.set(k,v),getItem:k=>state.get(k)??null}
  riverStart(s,true)
  const clock={last:0}
  function send([command,value]){
    switch(command){
      case 'tick':step(s,value);break
      case 'gag':pratfall(s);break
      case 'use':use(s);break
      case 'story':riverChoice(s,value,s.loop.serial);break
      case 'desk':openDesk(s);break
      case 'print':assert.ok(printChoice(s,value,s.print.serial));break
      case 'save':
        if(save){
          assert.match(saveCampaign(s,store),/saved/)
          s=readCampaign(store).state
        }
        break
    }
  }
  if(reel){
    while(index<reel.length)advance(clock,++refresh*1000/host,()=>{
      while(index<reel.length){
        const input=reel[index++]
        send(input)
        if(input[0]==='tick')break
      }
    })
    return capture(s)
  }
  reel=[]
  const key=(type,value)=>{reel.push([type,value]);send([type,value])}
  function hold(n,input){
    for(let i=0;i<n;i++)key('tick',input)
  }
  function move(axis,dest){
    const delta=dest-s[axis],n=Math.round(Math.abs(delta)/.35)
    if(!n)return
    const yaw=axis==='x'?Math.sign(delta)*Math.PI/2:delta<0?0:Math.PI
    // One pixel of look drag turns .008 radians.
    const look=Math.round(wrap(yaw-s.yaw)/.008)*.008
    key('tick',{forward:1,run:true,look})
    hold(n-1,{forward:1,run:true})
    assert.ok(Math.abs(dest-s[axis])<.21,JSON.stringify({axis,dest,x:s.x,z:s.z,room:s.room,t:s.frame}))
  }
  function chooseAt(place,choice){
    key('use')
    assert.equal(s.riverPage,place,JSON.stringify({x:s.x,z:s.z,y:s.y,room:s.room,action:action(s)}))
    assert.ok(riverPanel(s).buttons.some(([id])=>id===choice),JSON.stringify(riverPanel(s)))
    key('story',choice)
    assert.equal(s.mode,'play')
  }
  function visit(id,choice,{sideIn=false,sideOut=false,again=''}={}){
    if(!sideIn){
      const p=site(id)
      move('x',p.x)
      move('z',p.z)
    }
    if(!site(id).inside)return chooseAt(id,choice)
    key('use')
    assert.equal(s.shopId,id)
    if(sideIn){
      hold(4,{forward:-1})
      hold(24,{turn:-1})
    }else hold(22,{forward:1})
    chooseAt(id,choice)
    key('save')
    if(again){hold(1);chooseAt(id,again)}
    if(sideOut){
      hold(24,{turn:1})
      hold(4,{forward:1})
    }else hold(27,{forward:-1})
    key('use')
    assert.equal(s.room,null)
  }
  function changeLevel(lift){
    const from=s.y
    move('x',lift?8:-5)
    move('z',-103.45)
    key('use')
    assert.equal(s.link?.id,lift?'lift':'stairs')
    const input=lift?{}:{forward:from===0?-1:1}
    hold(39,input)
    key('save')
    hold((lift?129:96)-39,input)
    assert.equal(s.room,null)
    assert.equal(s.y,from===0?lower:0)
  }
  function bridge(z){
    move('x',0)
    move('z',z)
    key('save')
  }

  const late=page==='late',extra=page==='front'
  visit('pike','accept')
  bridge(-162)
  visit('wharf',extra?'lining':'swap')
  bridge(-108)
  changeLevel(false)
  if(late)hold(s.riverStory.payDue-s.frame)
  visit('payroll',extra?'float':'return')
  assert.equal(s.riverStory.wages,extra?'float':late?'late':'pass')
  key('desk')
  for(const option of ['board','runner-0','quote-0-0','send-0-0-0','back'])key('print',option)
  changeLevel(true)
  if(!extra)visit('pike','punch')
  visit('pip',extra?'plates':'light')
  assert.equal(parade(s),true)
  move('z',-108)
  key('tick',{look:Math.round(wrap(-Math.PI/2-s.yaw)/.008)*.008})
  hold(50,{forward:1,run:true})
  key('gag')
  assert.equal(s.bandGag,s.frame)
  hold(16,{forward:1,run:true})
  assert.ok(s.x> -26&&s.x< -24,'Parade blocks the upper lane')
  changeLevel(false)
  visit('pressman','proof')
  changeLevel(extra)
  if(late)hold(s.riverStory.paperDue-s.frame)
  visit('pip',page)
  assert.equal(parade(s),false)
  if(!extra){
    changeLevel(false)
    visit('pressman',late?'type':'coupon')
    changeLevel(false)
  }
  bridge(-162)
  visit('lot','sign')
  visit('theatre',extra?'coop':late?'fold':'lease',{sideOut:true})
  visit('beds',extra?'wash':late?'rooms':'voucher')
  move('x',-61)
  visit('theatre','curtain',{sideIn:true,again:extra?'share':late?'salvage':'wage'})
  assert.equal(s.riverStory.curtain,true)
  assert.equal(s.riverStory.encore,true)
  assert.equal(s.riverStory.down,'stairs')
  assert.equal(s.riverStory.up,extra?'lift':'stairs')
  assert.equal(s.print.orders[0].phase,'paid')
  assert.equal(s.print.book.filter(b=>b.kind==='receipt').length,1)
  assert.equal(s.stock,0)
  assert.ok(reconciled(s))
  assert.ok(validStory(s))
  return {reel,reference:capture(s)}
}
