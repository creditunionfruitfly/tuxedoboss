// Twenty shop sets share a cutaway floor, two real exits and the same playing
// area as shopFloor(). Scenery never owns a receipt or advances an action.
import * as T from 'three'
import {box,drum,paint} from '../actors.js'
import {performer} from '../cast/library.js'
import {blackie} from '../velvet/blackie.js'
import {group,fixtures,plaque,topHat,hatbox,cargo} from '../hat/scenery.js'
import {site} from './district.js'
import {storySchedule} from './dialogue.js'

const circle=Math.PI*2
const round=new T.SphereGeometry(1,14,9),ring=new T.TorusGeometry(1,.115,6,28)
const flared=new T.CylinderGeometry(1,.27,1,18),cone=new T.CylinderGeometry(.2,1,1,16)
function piece(parent,shape,tone,x,y,z,w,h=w,d=w){
  const part=new T.Mesh(shape,paint(tone))
  part.position.set(x,y,z);part.scale.set(w,h,d);parent.add(part)
  return part
}
function endPane(g,p){
  // A glazed transom and an actual view past the west window. In the lower
  // shops the daylight comes between loading-bay uprights beneath the deck.
  const x=-4.67
  box(g,183,x,1.43,-6.12,2.98,2.86,.11)
  for(let i=-3;i<=3;i++){
    const h=p.y?3.07:.94+((i+4)*7+p.i)%9*.25
    const a=x+i*.429
    box(g,61+i*5,a,h/2,-5.73,p.y?.19:.42,h,.14)
    if(!p.y)for(let j=0;j<4;j++)
      box(g,211,a,h-.22-.27*j,-5.645,.22,.11,.028)
  }
  for(const dx of [-1.52,-.49,.49,1.52])box(g,27,x+dx,2.29,-4.19,.09,4.55,.15)
  for(const y of [1,1.98,3.64,4.51])box(g,36,x,y,-4.18,3.08,.1,.17)
  box(g,40,x,.47,-4.22,3.14,.96,.26)
  box(g,134,x,1,-4.09,3.25,.12,.47)
}
const glazed=paint(187).clone()
glazed.transparent=true;glazed.opacity=.16;glazed.depthWrite=false
const showroom=new Set(['theatre','tea','beds','pike','wax','hats'])
const workshop=new Set(['wharf','pressman','rope','coal','steam','bell','brass'])
const tiles=new Set(['coffee','tea','bake','fish','steam','payroll'])

// Woven devices identify the businesses even with the signs out of shot.
function inlay(g,p,tone){
  const medallion=group(g,0,.041,.124)
  function spot(c,x,z,r,n){
    drum(medallion,c,x,n*.004,z,r,.004)
  }
  if(p.id==='theatre'){
    spot(161,-.08,0,1.053,0)
    spot(tone,.213,-.201,.958,1)
    for(const [x,z] of [[.48,.047],[1.22,.52],[1.44,-.736],[-1.31,.761]]){
      const star=group(medallion,x,.013,z)
      for(let i=0;i<2;i++)box(star,136,0,i*.005,0,.21,.004,.21).rotation.y=i*.785
    }
  }else if(p.id==='pike'){
    for(const d of [-1,1]){
      const stub=group(medallion,d*.418,d*.014+.021,0)
      stub.rotation.y=-d*.443
      box(stub,138,0,0,0,1.18,.004,1.896)
      box(stub,52,0,.006,0,1.029,.005,1.74)
      for(let j=-2;j<=2;j++)drum(stub,138,j*.184,.014,.42,.049,.005)
      box(stub,138,0,.014,-.223,.439,.005,.439).rotation.y=.785
    }
  }else if(p.id==='beds'){
    spot(111,0,.37,.583,0)
    for(const x of [-.243,.243])spot(111,x,.544,.416,x>0?1:2)
    for(const x of [-.812,-.289,.289,.812])spot(111,x,Math.abs(x)-1.01,.226,3)
  }else if(p.id==='wax'){
    for(let i=0;i<6;i++)spot(i%2?52:94,0,0,1.071-i*.106,i)
    spot(152,0,0,.352,6);spot(37,0,0,.142,7)
  }else if(showroom.has(p.id)){
    for(let i=0;i<4;i++)
      box(medallion,i%2?57:123,0,.007*i,0,1.68-i*.33,.006,1.68-i*.33).rotation.y=.785
  }
}

function backWall(g,id){
  for(const d of [-1,1]){
    const x=1.62*d
    if(id==='theatre'){
      for(let j=0;j<7;j++){
        const fold=group(g,d*(1.48+j*.105),2.035,-3.869)
        fold.rotation.z=d*(.24-j*.035)
        drum(fold,j%2?111:70,0,0,0,.096,3.92)
        drum(fold,192,0,-.214,0,.105,.151)
      }
      for(let j=1;j<11;j++){
        const a=.146*j
        drum(g,235,d*1.134*Math.sin(a),2.181+1.156*Math.cos(a),-3.913,.053,.121).rotation.x=1.571
      }
    }else if(id==='beds'||id==='pike'){
      box(g,35,x,2.24,-3.814,1.166,1.677,.103)
      for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
        const a=x+j*.357,b=1.755+i*.494
        box(g,105,a,b,-3.724,.317,.437,.071)
        if((i+j*d)%3)continue
        if(id==='beds'){
          const k=group(g,a,b,-3.621)
          k.scale.setScalar(.373);k.rotation.z=-1.57;key(k)
        }else box(g,201,a,b,-3.666,.162,.291,.029)
      }
    }else if(id==='wharf'){
      piece(g,ring,171,x,2.364,-3.79,.569)
      for(let j=0;j<4;j++){
        const q=group(g,x,2.364,-3.734)
        q.rotation.z=j*Math.PI/2
        box(q,63,0,.554,0,.164,.181,.073)
      }
    }else if(id==='payroll'){
      for(let j=-2;j<=2;j++)drum(g,147,x+j*.224,2.153,-3.69,.044,2.48)
      for(const y of [1.465,2.718,3.136])box(g,158,x,y,-3.68,1.276,.073,.117)
    }else if(id==='pressman'){
      box(g,193,x,2.249,-3.891,1.24,1.671,.049)
      box(g,34,x,2.859,-3.846,1.085,.179,.051)
      for(const dx of [-.269,.269])for(let i=0;i<7;i++)
        box(g,69,x+dx,1.734+i*.136,-3.85,.418,.054,.04)
    }
  }
}

function shell(g,p){
  const fancy=showroom.has(p.id),shop=workshop.has(p.id),solid=shop?48:fancy?68:106
  box(g,22,0,-.24,0,13,.43,8.92)
  if(tiles.has(p.id)){
    for(let i=-9;i<9;i++)for(let j=-6;j<6;j++)
      box(g,(i+j)%2?99:152,(i+.5)*.71,-.026,(j+.5)*.73,.702,.052,.723)
  }else for(let i=-14;i<14;i++){
    const x=(i+.5)*.456
    box(g,solid+12+(i+15)*37%29,x,-.03,0,.451,.06,8.79)
    for(let j=-1;j<2;j++)box(g,44,x,.002,j*3+i*13%9*.148,.453,.005,.012)
  }
  if(shop){
    for(const d of [-1,1]){
      box(g,172,d*3.79,.008,0,.08,.012,8.62)
      for(let i=-6;i<=6;i++)box(g,43,d*3.68,.009,i*.66,.24,.015,.09).rotation.y=.71
    }
  }else{
    const width=fancy?5.92:4.55
    for(const [j,c] of [29,177,35,129,52+p.i%7*7].entries())
      box(g,c,0,.006+j*.006,.31,width-j*.15,.006,5.56-j*.147)
    for(const side of [-1,1])for(let j=-3;j<=3;j++)
      box(g,j%2?152:31,side*(width*.5-.62),.037,j*.63+.25,.21,.005,.21).rotation.y=.785
    inlay(g,p,52+p.i%7*7)
  }
  box(g,solid,0,2.39,-4.35,6.26,4.84,.26)
  endPane(g,p)
  for(const sign of [-1,1]){
    const a=sign*6.37
    box(g,solid,a,1.52,-.7,.22,3.15,7.88)
    for(const y of [.19,1.16,3.1])box(g,35,a-sign*.13,y,-.7,.14,.117,7.87)
    for(let i=-4;i<=3;i++){
      box(g,44,a-sign*.13,.68,i,.11,1.14,.105)
      box(g,137,a-sign*.12,2.11,i,.089,1.64,.048)
    }
    for(const x of [3.06,6.29]){
      box(g,37,x*sign,2.37,-4.08,.27,4.75,.55)
      for(const y of [.14,3.55,4.58])box(g,156,x*sign,y,-4.02,.4,.12,.61)
    }
    box(g,44,sign*4.06,.24,4.29,4.62,.48,.25)
    box(g,118,sign*4.06,.49,4.29,4.64,.054,.29)
    // Both merchandise bays lie inside the same solid islands as collision.
    box(g,30,sign*5.14,.121,-.08,2.08,.238,2.23)
    box(g,146,sign*5.14,.256,-.08,2.11,.058,2.26)
  }
  if(shop){
    for(let j=-2;j<=2;j++)box(g,43,j*1.13,2.27,-4.17,.1,4.51,.12)
    for(let j=-1;j<=1;j++)box(g,135,0,j*1.2+2.34,-4.12,6,.059,.13)
  }else for(let j=-11;j<=11;j++)
    box(g,j%2?45:72,j*.244,1.01,-4.14,.191,1.96,.15)
  // The side door opens onto Illinois, Kinzie or a loading lane per district.
  box(g,18,4.65,2.31,-4.39,3.03,4.63,.26)
  for(const d of [-1,1]){
    const x=4.65+d*.57
    box(g,87,x,1.44,-4.22,1.09,2.81,.18)
    box(g,178,x,1.97,-4.11,.88,1.44,.07)
    box(g,31,x,.68,-4.11,.86,.91,.07)
    for(let j=-1;j<=1;j++)box(g,38,x+j*.24,1.98,-4.05,.036,1.46,.051)
    drum(g,228,4.65+d*.19,1.14,-4.034,.041,.42)
    box(g,136,4.65+d*1.209,1.44,-4.12,.095,2.88,.19)
  }
  box(g,151,4.65,2.91,-4.12,2.58,.13,.24)
  for(const [j,c] of [32,149,65,206].entries())
    box(g,c,0,4.53+j*.085,-4.04,12.96-j*.18,.085,.72-j*.074)
  for(const d of [-1,1]){
    const x=d*2.62
    for(let i=-1;i<=1;i++)drum(g,i?154:238,x+.12*i,2.49,-3.93,.051,i?.72:1.04)
    box(g,23,x,2.03,-3.98,.49,.21,.22)
    if(fancy)for(let i=0;i<4;i++)drum(g,i%2?30:63,d*(1.67+i*.25),2.29,-4,.153,4.35)
  }
  // Counter edge at z = −2.48 gives the player room to turn below the till.
  box(g,31,0,.471,-2.84,5.82,.939,.54)
  for(let j=-3;j<=3;j++){
    box(g,j%2?67:83,j*.804,.496,-2.55,.714,.66,.042)
    box(g,132,j*.804,.496,-2.522,.29,.29,.018).rotation.z=Math.PI/4
  }
  box(g,163,0,.927,-2.832,5.92,.072,.671)
  box(g,46,0,.994,-2.832,5.98,.069,.703)
  box(g,122,0,.114,-2.55,5.96,.074,.13)
  if(p.id==='theatre')for(let i=-13;i<=13;i++)
    drum(g,238,i*.19,3.49,-3.91,.046,.11).rotation.x=1.57
  backWall(g,p.id)
}
function counterLeft(g,id){
  const till=group(g,-1.84,1.033,-2.833)
  if(id==='wharf'||id==='pike'){
    hatbox(till).position.set(0,.184,0)
    const q=group(till,.403,.015,.164);q.scale.setScalar(.51);paper(q)
  }else if(id==='payroll'||id==='pressman'){
    for(let i=0;i<3;i++){
      const a=group(till,.046*i,i*.154,0)
      a.rotation.y=i*.118
      if(id==='payroll')boxfile(a,0,0,0,.633,.137,.457,152)
      else paper(a)
    }
  }else if(id==='beds'){
    drum(till,32,0,.083,0,.292,.155)
    piece(till,round,177,0,.161,0,.202,.196,.202)
    drum(till,36,0,.372,0,.059,.091)
  }else{
    box(till,42,0,.195,0,.716,.387,.521)
    box(till,111,0,.451,-.138,.717,.225,.23)
    box(till,183,0,.468,-.009,.611,.135,.048)
    for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)drum(till,139+(j%2)*58,i*.118,.402,.069+j*.121,.043,.056)
    drum(till,149,.407,.182,0,.126,.09).rotation.z=1.571
  }
}
function notice(s,p){
  const r=s.riverStory
  if(!r)return s.jobs?.[p.id]?'PAID':''
  switch(p.id){
    case 'pike':return r.punch?'PUNCHED':'NO. 16'
    case 'wharf':return r.duplicate==='lining'?'RECEIPT':r.duplicate?'EXCHANGED':''
    case 'payroll':return !r.wages?'PAY HERE':r.origin==='boss'||r.wages==='pass'||r.paidBack?'PASS':'FARE   $1'
    case 'pressman':return ({front:'EXTRA',inside:'PAGE 2',late:'LATE'})[r.edition]||'THE STAR'
    case 'theatre':return ({coop:'CO-OP',boss:'LEASED',fold:'DARK'})[r.key]||'CLOSED'
    case 'beds':return r.beds?'HOUSE FULL':'VACANCY'
    default:return s.jobs?.[p.id]?'PAID':''
  }
}
function buildSet(parent,p){
  const stage=group(parent)
  stage.name=p.id+' shop'
  fixtures(stage,g=>{
    shell(g,p)
    displays(g,p)
    counterLeft(g,p.id)
  })
  box(stage,glazed,-4.67,2.73,-4.29,3.015,3.34,.026)
  plaque(stage,p.name.toUpperCase(),0,3.998,-3.788,5.73,.855,showroom.has(p.id))
  plaque(stage,'SIDE EXIT',4.65,3.447,-4.036,2.38,.66,true)
  plaque(stage,'E X I T',0,.052,3.664,2.72,.81,false,true)
  const jump=group(stage)
  jump.name='Flying '+p.kind
  fixtures(jump,g=>prop(g,p.id))
  const posted=new Map()
  return {stage,jump,update(s){
    const line=notice(s,p)
    if(line&&!posted.has(line))posted.set(line,plaque(stage,line,-4.64,.527,-3.97,2.372,.58))
    for(const [text,board] of posted)board.visible=text===line
  }}
}

const reactions={'roof-host':'Tip','porter-west':'Exchange','porter-east':'Exchange',
  'the-boss':'Sneer',pip:'Read',alma:'Thank'}
const relief=['porter-east','porter-west','keys','bass','roof-host','brass']
export function companyStage(){
  const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.08,80)
  stage.background=new T.Color(0x0d0d0d)
  const sun=new T.DirectionalLight(0xffffff,1.24)
  sun.position.set(-5,8,6)
  stage.add(sun,new T.HemisphereLight(0xffffff,0x858585,1.48))
  for(const x of [-4.95,0,4.95]){
    const light=new T.PointLight(0xffffff,x?14:14.5,7,1.84)
    light.position.set(x,3.83,x?1.25:-1.98);stage.add(light)
  }
  const actor=blackie(stage,8),parcel=cargo(actor)
  const rim=new T.PointLight(0xffffff,10,5.27,1.57)
  stage.add(rim)
  const sets=new Map(),players=new Map()
  let set,player
  return (s,aspect)=>{
    const p=site(s.shopId),r=s.riverStory
    if(!sets.has(p.id))sets.set(p.id,buildSet(stage,p))
    if(set)set.stage.visible=false
    set=sets.get(p.id)
    set.stage.visible=true
    set.update(s)
    const schedule=storySchedule(s,p.id)
    const role=schedule?.actor||relief[p.i%relief.length]
    if(!players.has(role))players.set(role,performer(stage,role,1))
    if(player)player.root.visible=false
    player=players.get(role)
    player.root.visible=true
    player.root.scale.setScalar(role==='the-boss'?1:1.134)
    const elapsed=s.performance?.name==='RiverGag'?s.frame-s.performance.start:s.dodge?16-s.dodge:100
    const active=elapsed>=0&&elapsed<36
    const reaction=active&&reactions[role]
    player.pose({x:0,y:.12,z:-3.61,face:Math.atan2(s.x,s.z+3.61)*.49,
      take:reaction||'Idle',tick:reaction?elapsed:s.frame,loop:!reaction},s.frame)
    actor.pose({...s,y:.06},s.frame)
    parcel(s.high.box==='carry'||!!s.print?.parcel||r?.hat&&!r.wages)
    rim.position.set(s.x+.87,2.74,s.z+1.51)
    // Fly over the counter, rebound once on its rim and settle on the till.
    const t=active?elapsed:0,first=t<=20,u=first?t/20:(t-20)/16
    const arc=4*u*(1-u)
    set.jump.position.set(1.79-(first?u:1-u)*2.53,1.037+arc*(first?1.95:.95),-2.84+arc*(first?1.11:.23))
    set.jump.rotation.z=circle*(first?u:1-u)
    const height=Math.max(12.6,14.18/aspect)
    lens.top=height*.5;lens.bottom=-lens.top;lens.right=lens.top*aspect;lens.left=-lens.right
    lens.position.set(0,21.65,19.2);lens.lookAt(0,1.84,0)
    lens.updateProjectionMatrix();lens.updateMatrixWorld()
    return {stage,lens}
  }
}
function displays(g,p){
  for(const d of [-1,1]){
    // The upper edge must clear the sightline to the rear cross aisle.
    const stand=group(g,d*5.14,.29,.181)
    stand.scale.setScalar(.796)
    goods(stand,p.id,d)
  }
}
function table(g,h=1){
  for(const x of [-.78,.78])for(const z of [-.74,.74])
    box(g,41,x,h/2,z,.133,h,.133)
  box(g,136,0,h-.065,0,1.9,.13,1.85)
  box(g,47,0,h-.18,0,1.74,.124,1.68)
  return group(g,0,h,0)
}
function boxfile(g,x,y,z,w,h,d,tone){
  const q=group(g,x,y,z)
  box(q,tone,0,h/2,0,w,h,d)
  for(const a of [-w*.32,w*.32]){
    box(q,39,a,h/2,0,.058,h+.025,d+.023)
    box(q,195,a,h*.42,d*.52,.091,.081,.045)
  }
  box(q,217,0,h*.61,d*.5+.022,w*.33,h*.3,.022)
  return q
}
function hatstand(g){
  drum(g,39,0,.076,0,.31,.151)
  drum(g,170,0,.56,0,.05,1.03)
  piece(g,round,122,0,1.12,0,.225,.31,.215)
  topHat(g,0,1.26,0,34)
}
function horn(g){
  const q=group(g,0,.44,0)
  q.rotation.x=.86
  piece(q,flared,143,0,0,0,.37,.64,.37)
  drum(q,42,0,.325,0,.352,.019)
  piece(q,ring,226,0,.354,0,.35,.35,.35).rotation.x=Math.PI*.5
  drum(q,201,0,-.478,0,.076,.33)
}
function face(g){
  drum(g,38,0,.35,0,.34,.16).rotation.x=Math.PI*.5
  drum(g,218,0,.35,.092,.298,.034).rotation.x=Math.PI*.5
  for(let k=0;k<12;k++){
    const a=circle*k/12
    box(g,27,.245*Math.sin(a),.35+.245*Math.cos(a),.12,.023,.06,.014).rotation.z=-a
  }
  box(g,31,-.055,.381,.128,.153,.026,.021).rotation.z=-.58
  box(g,31,.076,.418,.137,.214,.021,.018).rotation.z=.726
}
function cup(g){
  drum(g,199,0,.037,0,.35,.071)
  piece(g,round,213,0,.21,0,.239,.218,.239)
  drum(g,237,0,.289,0,.235,.116)
  drum(g,52,0,.352,0,.201,.017)
  piece(g,ring,193,.259,.221,0,.115)
}
function paper(g){
  box(g,229,0,.074,0,.667,.131,.564)
  box(g,32,0,.149,-.155,.552,.014,.097)
  for(const x of [-.138,.138])for(let i=0;i<5;i++)
    box(g,80,x,.151,-.052+i*.058,.24,.014,.021)
}
function key(g){
  piece(g,ring,211,-.238,.192,0,.171)
  box(g,183,.119,.192,0,.5,.065,.083)
  for(const x of [.234,.354])box(g,183,x,.117,0,.049,.166,.077)
}
function fish(g){
  piece(g,round,149,0,.184,0,.353,.168,.149)
  for(const d of [-1,1]){
    piece(g,round,34,-.224,.219,d*.103,.041)
    box(g,91,.322,.184+d*.066,0,.23,.118,.068).rotation.z=d*.494
  }
  box(g,41,-.33,.156,0,.067,.015,.131)
}
function camera(g){
  box(g,44,-.06,.271,-.078,.62,.49,.361)
  for(let j=0;j<5;j++)box(g,j%2?47:96,-.068,.262,.096+j*.043,.35-j*.02,.318-j*.017,.045)
  drum(g,186,-.07,.277,.331,.14,.094).rotation.x=1.57
  drum(g,24,-.07,.277,.387,.118,.02).rotation.x=1.57
  drum(g,139,.274,.493,0,.029,.456)
  piece(g,round,214,.274,.698,0,.115)
}
function instrument(g,scale=1){
  const body=group(g,0,.14,0)
  body.scale.setScalar(scale)
  piece(body,ring,165,0,.13,0,.248,.136,.193)
  for(let j=-1;j<=1;j++){
    drum(body,189,j*.107,.258,0,.038,.265)
    drum(body,223,j*.107,.4,0,.051,.024)
  }
  piece(body,flared,177,.264,.289,0,.169,.34,.169).rotation.z=-.42
}
function spool(g,tone=134){
  for(const y of [.036,.437])drum(g,43,0,y,0,.31,.072)
  for(let i=0;i<6;i++)drum(g,tone+i%2*27,0,.109+i*.056,0,.259,.055)
  drum(g,174,0,.287,0,.047,.571)
}
function buns(g){
  piece(g,round,157,0,.175,0,.396,.167,.251)
  for(let i=-1;i<=1;i++)box(g,222,i*.147,.317-Math.abs(i)*.019,0,.041,.043,.229).rotation.y=.396
}
function bell(g){
  piece(g,cone,166,0,.266,0,.32,.44,.32)
  piece(g,round,156,0,.367,0,.19,.182,.19)
  drum(g,216,0,.055,0,.339,.068)
  piece(g,ring,125,0,.559,0,.069)
}
// Each counter trick uses an article from that employer's stock. The same
// shape appears in the larger displays on the two sides of the aisle.
function prop(g,id){
  switch(id){
    case 'pike':case 'hats':topHat(g,0,.035,0,id==='pike'?36:114);break
    case 'wharf':boxfile(g,0,0,0,.629,.422,.447,126);break
    case 'payroll':case 'pressman':paper(g);break
    case 'theatre':key(g);break
    case 'beds':
      piece(g,round,219,0,.161,0,.443,.159,.32)
      for(const x of [-.347,.347])for(const z of [-.23,.23])piece(g,round,201,x,.18,z,.083)
      break
    case 'fish':fish(g);break
    case 'wax':
      drum(g,24,0,.05,0,.408,.052)
      drum(g,203,0,.078,0,.114,.022)
      break
    case 'coffee':cup(g);break
    case 'steam':
      piece(g,round,63,0,.101,0,.391,.105,.24)
      piece(g,ring,33,0,.258,0,.216,.139,.216)
      break
    case 'clock':face(g);break
    case 'tea':
      piece(g,round,196,0,.242,0,.255,.238,.265)
      piece(g,ring,139,.252,.262,0,.147)
      piece(g,cone,208,-.27,.251,0,.102,.3,.102).rotation.z=.92
      drum(g,39,0,.46,0,.148,.051)
      piece(g,round,138,0,.531,0,.041)
      break
    case 'studio':camera(g);break
    case 'bell':bell(g);break
    case 'tailor':case 'rope':spool(g,id==='rope'?93:189);break
    case 'bake':buns(g);break
    case 'brass':instrument(g);break
    case 'coal':
      for(let i=0;i<4;i++)
        box(g,i%2?42:23,.132*(i%2?1:-1),.11+.139*Math.floor(i/2),i*.06,.276,.211,.214).rotation.z=i*.31
      break
  }
}

function goods(g,id,d){
  const left=d<0
  // Inner face opens to the aisle. A small turn lets the player read the
  // merchandise on both sides without losing sight of either threshold.
  const show=group(g)
  show.rotation.y=-d*.13
  if(id==='pike'||id==='hats'){
    if(left){
      box(g,33,0,.944,-.263,1.87,1.866,1.172)
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
        const slot=group(g,k*.597,.114+j*.602,.306)
        box(slot,82,0,.213,0,.535,.43,.148)
        if(id==='pike')box(slot,227,0,.222,.091,.272,.154,.025)
        else hatbox(slot).position.set(0,.199,.118)
      }
      for(let i=-1;i<=1;i++){
        const q=group(g,i*.543,1.904,0)
        q.scale.setScalar(.71)
        topHat(q,0,0,0,i===1?173:55)
      }
    }else{
      const bench=table(g,.474)
      for(const j of [-1,1]){
        const stand=group(bench,j*.422,0,-.253)
        stand.scale.setScalar(j===1?.875:.73)
        hatstand(stand)
        if(id==='pike')spool(group(bench,j*.441,0,.51))
        else hatbox(group(bench,j*.397,.225,.51))
      }
    }
    return
  }
  if(id==='wharf'||id==='beds'&&left){
    for(let j=0;j<3;j++)boxfile(g,.105*(j%2),.042+j*.552,-.317,1.53-j*.193,.538,.937,84+j*32).rotation.y=.094*(j-1)
    boxfile(g,-.26,.025,.52,1.25,.562,.642,97)
    if(id==='beds')prop(group(g,-.27,.642,.54),id)
    else spool(group(g,.536,.064,.657))
    if(id==='wharf'&&!left){
      for(let i=0;i<3;i++)drum(g,i%2?65:158,-.13,1.727+.123*i,-.331,.411,.114)
    }
    return
  }
  if(id==='payroll'){
    if(left){
      box(g,39,0,.932,-.064,1.92,1.838,1.64)
      box(g,87,0,.987,.763,1.67,1.593,.091)
      drum(g,28,0,.98,.832,.671,.132).rotation.x=1.57
      piece(g,ring,176,0,.98,.931,.441)
      for(let i=0;i<3;i++)box(g,175,0,.98,.934,.922,.071,.051).rotation.z=i*Math.PI/3
      drum(g,198,0,.98,1.016,.14,.144).rotation.x=1.57
    }else{
      const bench=table(g,.867)
      for(const x of [-.76,.76])box(bench,37,x,.535,-.38,.094,1.07,.157)
      for(let i=0;i<4;i++){
        const a=group(bench,0,.218+i*.218,-.38)
        box(a,38,0,0,0,1.53,.042,.066)
        for(let j=0;j<7;j++)piece(a,round,j%2?168:83,-.65+j*.141+(j>i?.437:0),0,0,.068,.094,.094)
      }
      for(let i=0;i<4;i++)paper(group(bench,0,.151*i,.43))
    }
    return
  }
  if(id==='pressman'){
    if(left){
      for(const x of [-.813,.813])box(g,41,x,.849,0,.147,1.69,1.75)
      for(const [y,z,c] of [[1.55,-.45,219],[1.21,.34,32],[.48,.34,158]])
        drum(g,c,0,y,z,.357,1.56).rotation.z=1.57
      box(g,204,0,1.64,.198,1.26,.046,1.312).rotation.x=.382
      piece(g,ring,174,.605,1.06,.951,.411)
      for(let i=0;i<3;i++)box(g,169,.605,1.06,.967,.828,.053,.064).rotation.z=i*1.047
    }else{
      const bench=table(g,.74)
      for(let j=0;j<4;j++)for(let i=0;i<=j+2;i++)
        paper(group(bench,j%2?.404:-.404,i*.15,j>1?-.412:.398))
    }
    return
  }
  if(id==='theatre'){
    if(left){
      box(g,29,0,.984,-.416,1.82,1.928,.796)
      box(g,82,0,1.478,-.012,1.637,.722,.052)
      box(g,31,0,.944,.291,1.91,.172,.681)
      for(let j=0;j<18;j++){
        box(g,223,(j-8.5)*.097,1.062,.29,.091,.096,.55)
        if(![2,6].includes(j%7))box(g,19,(j-8.08)*.097,1.144,.202,.066,.071,.328)
      }
      drum(g,53,0,.74,.849,.305,.11)
      drum(g,159,0,.369,.849,.06,.726)
    }else{
      for(const x of [-.425,.425])for(const z of [-.45,.459]){
        box(g,32,x,.291,z,.602,.54,.577)
        box(g,126,x,.601,z,.717,.124,.643)
        box(g,109,x,.913,z-.298,.704,.656,.137).rotation.x=-.14
        for(const a of [-1,1])box(g,34,x+.365*a,.772,z,.05,.128,.686)
      }
    }
    return
  }
  if(id==='beds'){
    for(const a of [-1,1])for(const b of [-1,1]){
      drum(g,76,a*.756,b<0?.81:.513,b*.825,.057,b<0?1.62:1.026)
      piece(g,round,172,a*.756,b<0?1.641:1.051,b*.825,.09)
    }
    box(g,45,0,.531,0,1.58,.212,1.79)
    box(g,216,0,.789,0,1.52,.316,1.718)
    box(g,81,0,.969,.275,1.537,.126,1.219)
    for(let j=-2;j<=2;j++)box(g,149,j*.312,1.038,.301,.066,.017,1.141)
    prop(group(g,0,.957,-.555),'beds')
    return
  }
  trades(g,show,id,left)
}
function trades(g,show,id,left){
  if(id==='fish'||id==='bake'){
    if(!left&&id==='bake'){
      box(g,71,0,1,-.067,1.87,1.971,1.781)
      for(const y of [.625,1.419]){
        box(g,26,0,y,.831,1.671,.639,.119)
        box(g,126,0,y,.89,1.41,.462,.049)
        box(g,218,0,y+.121,.959,1,.042,.09)
      }
      return
    }
    if(!left){
      const top=table(g,.754)
      drum(top,39,0,.127,0,.56,.25)
      drum(top,143,0,.723,0,.067,1.23)
      box(top,157,0,1.361,0,1.602,.093,.104)
      for(const x of [-.601,.601]){
        drum(top,46,x,.919,0,.028,.831)
        drum(top,171,x,.501,0,.359,.093)
      }
      fish(group(top,-.601,.56,0))
      return
    }
    const top=table(g,.842)
    for(const a of [-1,1])for(const b of [-1,1]){
      box(top,72,a*.884,.121,0,.072,.24,1.828)
      box(top,72,0,.121,b*.866,1.806,.24,.074)
      prop(group(top,a*.402,.014,b*.453),id)
    }
    if(id==='fish')for(let j=0;j<6;j++)box(top,213,(j-2.5)*.281,.095,0,.219,.19,.181).rotation.y=j*.584
    else for(const x of [-.41,.41])buns(group(top,x,.346,0))
    return
  }
  if(id==='wax'){
    const bench=table(g,.697)
    if(left){
      box(bench,58,0,.147,.249,1.262,.29,1.093)
      drum(bench,31,0,.333,.24,.51,.082)
      drum(bench,173,0,.378,.24,.119,.017)
      drum(bench,119,0,.452,-.487,.082,.837)
      const gram=group(bench,0,.453,-.418)
      gram.scale.setScalar(1.413);horn(gram)
    }else{
      for(let j=0;j<12;j++){
        const cover=group(bench,(j-5.5)*.123,.606,0)
        cover.rotation.x=-.24
        box(cover,j%2?109:166,0,0,0,.119,1.201,1.19)
        box(cover,32,0,.284,.611,.074,.496,.041)
      }
      for(const d of [-1,1])box(bench,53,d*.777,.411,0,.09,.82,1.337)
    }
    return
  }
  if(id==='coffee'||id==='tea'){
    const top=table(g,.878)
    if(left&&id==='coffee'){
      for(const x of [-.421,.421]){
        drum(top,132,x,.637,-.191,.344,1.134)
        for(const y of [.092,1.166])drum(top,45,x,y,-.191,.395,.121)
        piece(top,round,174,x,1.254,-.191,.348,.112,.348)
        box(top,35,x,.421,.247,.109,.109,.303)
        drum(top,168,x,.388,.368,.054,.235)
      }
    }else{
      for(const x of [-.421,.421])for(const z of [-.421,.421])prop(group(top,x,0,z),id==='tea'&&z<0?'tea':'coffee')
      if(id==='tea'){
        for(const x of [-.8,.8])box(top,53,x,.633,-.781,.073,1.266,.073)
        box(top,35,0,1.267,-.781,1.778,.063,.084)
        for(const x of [-.42,.42]){
          piece(top,round,194,x,.849,-.761,.263,.333,.237)
          for(const y of [.526,1.158])drum(top,34,x,y,-.761,.124,.126)
        }
      }
    }
    return
  }
  if(id==='steam'||id==='tailor'){
    if(left&&id==='tailor'){
      drum(g,35,0,.07,0,.439,.14)
      drum(g,163,0,.721,0,.061,1.298)
      piece(g,round,101,0,1.455,0,.428,.654,.304)
      piece(g,round,126,0,1.773,0,.601,.265,.291)
      drum(g,49,0,2.048,0,.171,.271)
      box(g,232,0,1.801,.283,.226,.428,.044)
      box(g,33,0,1.865,.306,.39,.119,.034)
    }else if(left){
      for(const x of [-.736,.736])box(g,44,x,.85,0,.124,1.708,.694)
      for(const y of [.94,1.476])drum(g,170,0,y,0,.26,1.411).rotation.z=1.571
      box(g,222,0,1.016,.539,1.268,.044,1.073).rotation.x=.369
      box(g,222,0,.523,.968,1.259,.69,.046)
      piece(g,ring,133,.836,1.47,0,.364).rotation.y=1.571
    }else{
      const bench=table(g,.809)
      for(let j=0;j<5;j++)box(bench,j%2?130:224,.251,j*.174+.089,-.206,1.136,.166,1.25).rotation.y=.041*(j-2)
      prop(group(bench,.226,.884,-.22),id)
      prop(group(bench,-.506,.01,.57),id)
    }
    return
  }
  if(id==='clock'||id==='bell'){
    if(left&&id==='clock'){
      box(g,54,0,1.043,-.114,1.219,2.086,.953)
      box(g,27,0,.637,.386,.896,1.051,.078)
      drum(g,188,0,.801,.47,.032,.796)
      drum(g,156,0,.404,.508,.233,.12).rotation.x=1.571
      const dial=group(g,0,1.169,.48)
      dial.scale.setScalar(1.423);face(dial)
    }else{
      for(const d of [-1,1])box(g,62,d*.771,.965,0,.145,1.931,.368)
      box(g,43,0,1.842,0,1.793,.116,.354)
      if(left){
        const arch=group(g,0,.44,0);arch.scale.setScalar(2.14);bell(arch)
        piece(g,round,81,0,.397,0,.143)
      }else for(const y of [.116,1.034]){
        box(g,79,0,y,0,1.624,.127,1.28)
        for(const x of [-.367,.367])prop(group(g,x,y+.068,0),id)
      }
    }
    return
  }
  if(id==='studio'){
    if(left){
      for(let j=0;j<3;j++){
        const leg=group(g);leg.rotation.y=j*circle/3
        box(leg,68,0,.639,.339,.103,1.427,.114).rotation.x=-.521
      }
      const plate=group(g,0,1.129,0);plate.scale.setScalar(1.51);camera(plate)
    }else{
      const rack=table(g,.702)
      box(rack,33,0,.661,-.348,1.73,1.321,.199)
      for(const x of [-.393,.393]){
        box(rack,211,x,.689,-.238,.703,.934,.036)
        piece(rack,round,43,x,.79,-.207,.184,.209,.03)
        piece(rack,round,72,x,.469,-.206,.264,.144,.03)
      }
      paper(group(rack,0,0,.413))
    }
    return
  }
  if(id==='brass'){
    const bench=table(g,.573)
    if(left){
      const tube=group(bench,0,.199,-.183);tube.scale.setScalar(1.942);horn(tube)
      piece(bench,ring,152,0,.316,.252,.412,.246,.326)
    }else{
      for(const x of [-.478,.478])instrument(group(bench,x,.01,.273),1.094)
      for(const x of [-.374,.374]){
        drum(bench,171,x,.702,-.469,.059,1.405)
        piece(bench,flared,195,x,1.247,-.469,.242,.401,.242)
      }
    }
    return
  }
  if(id==='rope'){
    if(left){
      for(const x of [-.713,.713])box(g,61,x,.632,0,.159,1.265,.286)
      const winch=group(g,.627,.933,0)
      winch.rotation.z=Math.PI/2;winch.scale.setScalar(2.324);spool(winch)
    }else{
      const bench=table(g,.566)
      for(const x of [-.433,.433])for(let i=0;i<3;i++)spool(group(bench,x,i*.48,-.299))
      for(let i=0;i<4;i++)piece(bench,ring,162,0,.08+i*.128,.451,.508,.368,.368).rotation.x=Math.PI/2
    }
    return
  }
  if(id==='coal'){
    for(const a of [-1,1]){
      box(g,45,a*.818,.756,0,.134,1.232,1.721).rotation.z=-a*.12
      box(g,74,0,.738,a*.876,1.753,1.209,.132)
      for(const b of [-1,1])drum(g,28,a*.701,.211,b*.79,.214,.126).rotation.x=1.57
    }
    box(g,17,0,1.352,0,1.68,.085,1.632)
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const q=group(g,j*.477,1.331,k*.392)
      q.rotation.y=j+.7*k;prop(q,'coal')
    }
  }
}
