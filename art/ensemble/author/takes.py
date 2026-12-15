"""The Last Tin. Pantomime poses and contact keys baked into Blender Actions at 24 Hz."""
import bpy
from math import sin, cos, tau, pi, radians, sqrt
from mathutils import Quaternion as Q, Vector as V, Euler
from skeleton import smooth, SIDES, side

# Number of intervals. Frame 1 is tick zero and the last key is the seam/hold.
IDLE = {'Idle':96}
HERO = dict(Walk=24, Run=16, Back=24, StepLeft=22, StepRight=22, TurnLeft=14, TurnRight=14,
            Dodge=16, Slip=18, LadderUp=16, LadderDown=16, Mount=8, Dismount=8,
            Board=12, Drive=48, SteerLeft=12, SteerRight=12, Brake=12, Alight=12,
            Accept=48, Enter=12, Exit=12, Ledger=72, Dispatch=20, Duck=36, Pass=18,
            TradeLeft=30, TradeRight=30, Decline=24, Listen=72, Quiet=24, Copy=24,
            RoofDrop=27, Knock=26, Offer=60, Promote=72, PayBand=72, BuyPress=72,
            Collect=27, NightDrop=27)
LIBRARY = {
    'blackie':HERO,
    'the-boss':dict(Loan=72, Sit=72, Order=72, Demand=60, Sign=72, Jar=72, Apply=72,
                    Sneer=48, Walk=32),
    'pip':dict(Run=16, Read=72, Accept=24, Carry=24, LadderUp=16, Deliver=24, Wait=60,
               Quiet=24, Copy=24, Print=72, Listen=72),
    'alma':dict(Welcome=72, Refuse=36, ReceiveLeft=30, ReceiveRight=30, Conduct=48, Thank=72),
    'roof-host':dict(Receive=27, Tip=18),
    'bass':dict(Pluck=48),
    'brass':dict(Play=48),
    'keys':dict(Stride=48),
}
for post in ('state','clark','washington','wabash'):
    LIBRARY[post]=dict(Patrol=28,Pursue=18,Trip=18,Dive=18,Down=48,Rise=16)
for post in ('porter-west','porter-east'):
    LIBRARY[post]=dict(Exchange=36,Tip=18)


def rotation(x=0, y=0, z=0):
    return Euler(tuple(map(radians,(x,y,z))),'XYZ').to_quaternion()


class Pose:
    def __init__(self, sk):
        self.sk=sk
        self.q={}
        self.d={}
        self.scale={}

    def turn(self,key,x=0,y=0,z=0):
        self.q[key]=rotation(x,y,z)

    def move(self,key,x=0,y=0,z=0):
        self.d[key]=V((x,y,z))*self.sk.size

    def joint(self,key):
        parent=self.sk.parent[key]
        if parent:
            origin,q=self.joint(parent)
            rest=self.sk.point[key]-self.sk.point[parent]
        else:
            origin,q=V(),Q()
            rest=self.sk.point[key]
        return origin+q@(rest+self.d.get(key,V())), q@self.q.get(key,Q())

    def solve(self,upper,lower,end,target,pole):
        # Two-link solve in stage space. Keep each joint's twist close to rest.
        sk=self.sk
        start,_=self.joint(upper)
        _,base=self.joint(sk.parent[upper])
        a=sk.point[lower]-sk.point[upper]
        b=sk.point[end]-sk.point[lower]
        axis=target-start
        reach=max(.001,min(axis.length,a.length+b.length-.0001))
        axis.normalize()
        h=(reach*reach+a.length_squared-b.length_squared)/(2*reach)
        bend=(pole-axis*axis.dot(pole)).normalized()
        pivot=axis*h+bend*sqrt(max(0,a.length_squared-h*h))
        first=a.rotation_difference(pivot)
        second=b.rotation_difference(axis*reach-pivot)
        self.q[upper]=base.inverted()@first
        self.q[lower]=first.inverted()@second
        return second

    def foot(self,s,offset=(0,0,0),pitch=0,roll=0,heading=0):
        f=side(s)
        sk=self.sk
        tip=sk.point['Foot'+f]+V(offset)*sk.size
        # Solve to the ankle over the lower leg and hock, sharing the turn.
        a,b,c='Thigh'+f,'Shin'+f,'Hock'+f
        knee=sk.point[b]
        direction=sk.point['Foot'+f]-sk.point[c]
        desired=rotation(pitch*.36,0,heading*.28)
        axis=self.solve(a,b,c,tip-desired@direction,V((.16*s,-1,.1)))
        self.q[c]=axis.inverted()@desired
        self.q['Foot'+f]=desired.inverted()@rotation(pitch,roll,heading)
        # Hold the paw at its mark through extension, including short digitigrade hocks.
        actual,_=self.joint('Foot'+f)
        self.d['Foot'+f]=desired.inverted()@(tip-actual)
        self.turn('Toes'+f,-pitch*.42)

    def reach(self,s,xyz,amount=1,palm=0):
        if amount<=0: return
        f=side(s)
        hand='Hand'+f
        current,_=self.joint(hand)
        target=current.lerp(V(xyz)*self.sk.size,amount)
        self.solve('Arm'+f,'Forearm'+f,hand,target,V((s*.8,.55,-.71)))
        self.turn(hand,palm*amount,-8*s*amount,0)

    def ground_tail(self):
        # Redirect low segments along the floor without shortening the chain.
        clearance = .116 if self.sk.boss else .047
        for j in range(9):
            bone='Tail'+str(j)
            start,rot=self.joint(bone)
            if j<8:
                local=self.sk.point['Tail'+str(j+1)]-self.sk.point[bone]
            else:
                local=V((-.05,-.03,.03) if self.sk.boss else (.04,0,.017))*self.sk.size
            delta=rot@local
            floor=clearance*self.sk.size.z-start.z
            if delta.z>=floor: continue
            length=delta.length
            height=min(length*.97, floor+.003)
            xy=V((delta.x,delta.y,0)).normalized()*sqrt(max(0,length**2-height**2))
            dest=V((xy.x,xy.y,height))
            _,base=self.joint(self.sk.parent[bone])
            self.q[bone]=base.inverted()@delta.rotation_difference(dest)@rot

    def tail(self,time,flick=1,lift=0):
        for j in range(9):
            wave=sin(time-j*.47)
            self.turn('Tail'+str(j),lift*(8 if j==0 else 1.8) if j<4 else 0,
                      flick*wave*1.2 if not self.sk.boss else 0,
                      flick*(5.5 if not j else 2.35)*wave)


def gait(p,key,t):
    backwards=key=='Back'
    sideways=key in ('StepLeft','StepRight')
    fast=key in ('Run','Pursue')
    turn=key in ('TurnLeft','TurnRight')
    length={'Run':2.36,'Pursue':1.47,'Patrol':1.15,'Back':1.34,
            'StepLeft':1.04,'StepRight':1.04}.get(key,1.71)
    if turn:length=0
    if p.sk.boss:length=.68
    stance=.28 if sideways else .32 if fast else .44
    wave=sin(tau*t)
    dip=sin(2*tau*t)
    p.move('Pelvis',.024*wave,0,(-.069+.041*dip) if fast else (-.049+.026*dip))
    if sideways:p.move('Pelvis',.053*wave,0,-.109+.022*dip)
    p.turn('Waist',18 if fast else -6 if backwards else 6,4*wave,7*wave)
    p.turn('Neck',-12 if fast else -4,0,-5*wave)
    p.turn('Coat',-4-7*dip)
    if not p.sk.boss:
        p.turn('Carry',8*wave-11,4*dip-7,8*wave)
        p.move('Carry',-.035-.023*wave,.047+.027*dip,.025*dip)
    p.tail(t*tau,1.23 if fast else .78,.9 if fast else .36)
    for s in SIDES:
        u=(t+(.5 if s<0 else 0))%1
        swing=max(0,(u-stance)/(1-stance))
        advance=(stance*.5-min(u,stance))*length
        if swing:
            advance+=length*stance*smooth(swing)
        rise=sin(pi*swing)**1.42
        x=y=0
        if sideways:
            # Open, gather, then open on the other side. Keep the planted paw clear.
            x=advance*(1 if key=='StepRight' else -1)+s*.138
        elif turn:
            y=s*.085*sin(tau*t)*(1 if key=='TurnLeft' else -1)
        else:
            y=advance*(1 if backwards else -1)
            if fast:y+=.172*rise*(1-swing)
        p.foot(s,(x,y,rise*(.277 if fast else .115 if not turn else .062)),
               rise*(33 if fast else 18)*cos(pi*swing),0,-x*16)
        f=side(s)
        pendulum=cos(tau*(u-stance*.5))
        if backwards:pendulum*=-1
        p.turn('Scapula'+f,pendulum*7)
        p.turn('Arm'+f,(49 if fast else 29)*pendulum+8,-s*(18 if s<0 else 9),-s*6)
        p.turn('Forearm'+f,-31 if fast else -9,0,s*6)
        if p.sk.name=='pip' and s==1:
            p.turn('Arm.L',-11,6)
            p.turn('Forearm.L',-18)


def ladder(p,key,t):
    if key=='LadderDown':t=1-t
    p.move('Pelvis',.026*sin(tau*t),.023,-.122)
    p.turn('Waist',11)
    p.turn('Head',-24 if key=='LadderUp' else 22)
    p.turn('Carry',-20,-12)
    p.tail(t*tau,.65,.81)
    for s in SIDES:
        u=(t+(.5 if s<0 else 0))%1
        # The two contacts slide down exactly one 425 mm rung per half cycle.
        up=max(0,2*u-1)
        phase=(-u*.85+.85*smooth(up))/p.sk.size.z
        release=sin(pi*up)**2
        p.foot(s,(s*.046,-.215/p.sk.size.y+.16*release,.345/p.sk.size.z-.056+phase),11*release)
        # Pip has a shorter reach. Use the next rung down instead of stretching his arm.
        hand=1.10 if p.sk.name=='pip' else 1.525
        p.reach(-s,(-s*.209,-.28/p.sk.size.y+.129*release,hand/p.sk.size.z+phase),1,9)


def perform(sk,key,t,n):
    p=Pose(sk)
    u=t/n
    a=u*tau
    def ramp(x,y): return smooth((t-x)/(y-x))
    def beat(i,j,k,l):return ramp(i,j)*(1-ramp(k,l))
    def bump(x,y):return beat(x,(x+y)/2,(x+y)/2,y)
    big=sk.boss
    p.tail(a,.31 if big else .53)
    breathe=sin(a)
    p.turn('Chest',1.4*breathe)
    p.turn('Neck',-.89*breathe)
    p.turn('Head',1.7*sin(2*a),-1.8*breathe,(5 if big else 10)*sin(a))
    blink=beat(n*.68,n*.71,n*.715,n*.754) if n>=36 else 0
    for s in SIDES:
        f=side(s)
        p.turn('Ear'+f,3*sin(a+s),s*bump(n*.11,n*.22)*11,6*sin(a))
        p.turn('Vibrissae'+f,0,s*2*sin(2*a),s*1.75*breathe)
        p.scale['Lid'+f]=V((1,1,1-.974*blink))
        p.move('Brow'+f,0,-.002*blink,-.013*blink)
        p.move('Gaze'+f,.0028*sin(2*a),0,0)
    if key in ('Walk','Run','Back','StepLeft','StepRight','TurnLeft','TurnRight','Pursue','Patrol'):
        gait(p,key,u)
    elif key in ('LadderUp','LadderDown'):
        ladder(p,key,u)
    elif key in ('Mount','Dismount'):
        q=ramp(0,8) if key=='Mount' else 1-ramp(0,8)
        p.turn('Waist',q*19)
        p.move('Pelvis',0,0,-.11*q)
        for s in SIDES:
            p.reach(s,(s*.24,-.31,1.52 if s<0 else 1.26),q)
            p.foot(s,(0,-.15*q,.26*q if s>0 else 0))
    elif key in ('Drive','Board','Alight','Brake','SteerRight','SteerLeft','Sit','Loan','Sign','Jar'):
        amount=(ramp(0,n) if key=='Board' else 1-ramp(0,n) if key=='Alight' else 1)
        steer=(1 if key=='SteerRight' else -1 if key=='SteerLeft' else 0)*ramp(0,n)
        brake=bump(0,10) if key=='Brake' else 0
        p.move('Pelvis',0,0,-amount*(.129 if big else .317))
        p.turn('Waist',amount*(-6 if big else 2)+brake*18,steer*7)
        p.turn('Head',brake*12+1.5*breathe,0,steer*29+5*breathe)
        p.tail(a,.3,1.3)
        p.turn('Tail0',23,0,-31 if big else -72)
        for s in SIDES:
            p.foot(s,(s*.031*amount,(-.252 if big else -.438)*amount,0))
            if big:
                p.reach(s,(s*.526,-.352,.823),.92,-14)
            else:
                p.reach(s,(s*.162,-.373,.973+.113*steer*s),amount,10)
        if big:
            p.move('Carry',0,-.028,.01)
            if key=='Loan':
                p.reach(-1,(-.29,-.63,1.05),beat(8,22,48,64),-16)
                p.turn('Head',9*bump(20,38),-4,13*sin(a))
            if key=='Sign':
                p.reach(-1,(-.15+.112*sin(3*a),-.575,.997+.012*sin(5*a)),beat(0,9,50,68),12)
                p.turn('Head',19*beat(2,11,52,67),0,8*sin(3*a))
            if key=='Jar':
                for s in SIDES:p.reach(s,(s*.214,-.557,1.014+.068*sin(a)),1)
        else:
            p.turn('Carry',-18,-11,9)
            if key in ('Board','Alight'):
                p.turn('Waist',amount*2+31*sin(pi*amount),7*sin(pi*amount))
                p.turn('Head',19*sin(pi*amount))
    elif key=='Dodge':
        q=beat(0,3,12,16)
        p.turn('Root',0,0,360*ramp(0,16))
        p.move('Pelvis',0,0,-.137*q)
        p.turn('Waist',12*q,-24*sin(a),-19*sin(a))
        p.turn('Head',0,0,34*sin(a))
        for s in SIDES:
            p.turn('Arm'+side(s),-44*q,-s*72*q)
            p.foot(s,(s*.09*q,0,.06*q))
        p.tail(a,1.82,1.2)
    elif key in ('Slip','Dive','Trip','Down','Rise'):
        down=(1-ramp(2,n) if key=='Rise' else 1 if key=='Down' else
              beat(0,5,10,18) if key=='Slip' else ramp(0,13))
        dive=key=='Dive'
        p.move('Pelvis',0,0,-down*(.49 if key=='Slip' else .574))
        p.turn('Pelvis',-down*63 if key=='Slip' else down*78,
               38*bump(0,18) if dive else 0)
        p.turn('Head',down*(-44 if key!='Slip' else 41),0,14*sin(a))
        for s in SIDES:
            p.turn('Arm'+side(s),-down*117,-s*down*42)
            p.turn('Forearm'+side(s),-down*31)
            p.turn('Thigh'+side(s),-down*(21 if key=='Slip' else -4),-s*19*down)
            p.turn('Shin'+side(s),down*28)
        p.turn('Hat',-19*down,12*down)
        p.move('Hat',0,-.025*down,.125*bump(2,12) if key in ('Trip','Dive') else 0)
    elif key=='Duck':
        duck=beat(2,8,14,21)
        brim=beat(22,27,30,35)
        p.move('Pelvis',0,.063*duck,-.226*duck)
        p.turn('Waist',32*duck)
        p.turn('Head',19*duck-12*brim,0,39*beat(16,21,24,28)-27*beat(25,29,31,35))
        for s in SIDES:
            p.foot(s)
            p.turn('Arm'+side(s),-44*duck,-s*38*duck)
        p.reach(1,(.115,-.181,1.664),brim,-16)
        p.reach(-1,(-.165,-.521,1.157),beat(0,4,6,12))
        p.turn('Hat',-11*brim,3*brim)
        p.turn('Carry',-21*duck,-14*duck)
    elif key=='Exchange':
        s=-1 if sk.name=='porter-west' else 1
        flinch=beat(6,9,13,16)
        stare=beat(16,21,30,36)
        p.turn('Head',17*flinch,-s*8*stare,s*38*stare)
        p.turn('Arm'+side(s),0,-s*54*flinch)
        p.turn('Arm'+side(-s),-61*stare,s*54*flinch)
    elif key=='Tip':
        s=-1 if sk.name=='porter-west' else 1
        q=beat(0,4,7,13)
        p.turn('Head',14*q)
        p.turn('Hat',-15*q)
        p.reach(s,(s*.144,-.149,1.691),q)
    elif key.startswith(('Trade','Receive')):
        s=1 if key.endswith('Right') else -1
        give=key.startswith('Trade')
        q=(beat(0,4,6,10)+beat(17,22,24,29)) if give else beat(5,10,17,25)
        p.turn('Head',11*beat(1,6,22,29))
        p.turn('Waist',14*q,-6*s*q,-s*15*q)
        p.reach(s,(s*.34,-.596,1.228),q,-20)
        p.turn('Carry',-9*q,-8*q)
    elif key=='Carry':
        gait(p,'Walk',u)
        p.reach(-1,(-.14,-.264,1.053),1,-12)
    else:
        business(p,key,u)
    p.ground_tail()
    return p


def business(p,key,u):
    a=tau*u
    def beat(i,j,k,l):return smooth((u-i)/(j-i))*(1-smooth((u-k)/(l-k)))
    def nod(offset):return sin(pi*smooth((u-offset)*4))
    b=beat(.03,.24,.71,.97)
    big=p.sk.boss
    lead=-1 if p.sk.name in ('pip','blackie') else 1
    if key=='Idle':return
    if key in ('Sneer','Order','Demand','Apply'):
        p.turn('Head',9*nod(.2)-8*b,4*b,15*sin(a))
        p.move('Lip.L',0,-.006*b,.014*b)
        p.move('Brow.R',0,-.002*b,-.013*b)
        p.turn('Jaw',-8*nod(.23))
        p.turn('Vibrissae.L',0,12*b,8*b)
        if key=='Sneer': return
        if key=='Apply':
            p.turn('Waist',12*b)
            p.reach(1,(.24,-.274,1.49),b,32)
        else:
            p.reach(-1,(-.314,-.592,1.157+.075*nod(.41)),b,-33)
            p.turn('Forearm.L',-7*b)
        return
    if key in ('Pass','Listen','Decline','Quiet','Refuse'):
        shake=key in ('Decline','Quiet','Refuse')
        p.turn('Head',-6*b,-8*b,21*sin(2*a)*b if shake else 35*b)
        p.turn('Ear.R',0,15*b,-21*b)
        p.turn('Waist',2*b,4*b,16*b)
        if shake:p.reach(lead,(lead*.204,-.275,1.288),b,29)
    elif key in ('Read','Ledger','Copy','Print','Wait'):
        p.turn('Head',16*b-8*nod(.44),-4*sin(a),14*sin(a))
        for s in SIDES:
            p.reach(s,(s*.127,-.294,1.141+.064*b),.92,18)
        if key=='Print':
            p.turn('Waist',8+6*sin(2*a))
            p.reach(-1,(-.246,-.441,1.032+.183*sin(3*a)),1,19)
        elif key=='Wait':
            p.reach(-1,(-.14,-.194,1.49),b)
        elif key=='Copy':
            p.reach(-1,(-.282,-.32,1.311),b,21)
    elif key in ('Enter','Exit','Knock'):
        q=nod(.09)+nod(.47) if key=='Knock' else b
        p.reach(1,(.231,-.395,1.354),min(1,.37*b+.71*q),17)
        p.turn('Waist',8*b,0,-11*b)
        p.turn('Head',-8*b,6*b)
    elif key in ('Dispatch','Deliver','Accept','RoofDrop','Collect','NightDrop','Offer',
                 'Promote','PayBand','BuyPress','Thank','Welcome','Carry'):
        get=key in ('Collect','Accept','Thank','Carry')
        q=1 if key in ('Carry','Offer') else b
        p.turn('Waist',(14 if key in ('Collect','Promote') else 6)*b,-4*b,9*lead*b)
        p.turn('Head',14*nod(.2)-7*b,2,9*sin(a))
        p.reach(lead,(lead*.233,-.474,1.11+(.189 if get else -.223 if key=='Promote' else .044)*b),q,-28)
        if get:p.reach(-lead,(-lead*.17,-.326,1.137),q,20)
        if key=='Promote':
            p.reach(1,(.146,-.171,1.637),beat(.58,.76,.88,.97))
            p.turn('Hat',-9*nod(.61))
        if key=='PayBand':p.turn('Head',3,0,-34*b)
        if key=='BuyPress':p.turn('Arm.L',-63*b,-41*b)
        if key=='Collect':
            for s in SIDES:p.foot(s)
        p.turn('Carry',-9*b,2*b)
    elif key in ('Conduct','Stride','Pluck','Play'):
        p.turn('Waist',6+3*cos(2*a),4*sin(a))
        p.turn('Head',6*cos(2*a),0,9*sin(a))
        for s in SIDES:
            if key=='Conduct':
                p.reach(s,(s*(.295+.118*sin(2*a)),-.35,1.295+s*.197*sin(2*a)),1)
                p.turn('Hand'+side(s),23*cos(2*a))
            if key=='Stride':
                p.reach(s,(s*.168+.058*sin(a),-.355,1.055+.037*sin(4*a+s)),1,29)
            if key=='Pluck':
                p.reach(s,(.145,-.313,1.476+.051*sin(a)) if s==1 else (.087,-.36,1.045+.044*cos(4*a)),1)
            if key=='Play':
                p.reach(s,(s*.069,-.282+.022*cos(3*a+s),1.432+.021*sin(a)),1,-21)
    else:
        raise KeyError(key)


def samples(sk, key, n):
    # Include rest channels in Blender so changing action slots never keeps an old pose.
    records={}
    for t in range(n+1):
        p=perform(sk,key,t,n)
        for name in sk.point:
            q=p.q.get(name,Q())
            track=records.setdefault((name,'rotation_quaternion'),[])
            if track and q.dot(track[-1])<0:q.negate()
            track.append(q)
            records.setdefault((name,'location'),[]).append(p.d.get(name,V()))
            if name.startswith('Lid'):
                records.setdefault((name,'scale'),[]).append(p.scale.get(name,V((1,1,1))))
    return records


def animate(sk):
    ad=sk.controls.animation_data_create()
    for key,n in (IDLE | LIBRARY[sk.name]).items():
        clip=bpy.data.actions.new(key)
        clip.use_fake_user=True
        clip['ticks']=n
        clip['performer']=sk.name
        slot=clip.slots.new('OBJECT','Controls')
        strip=clip.layers.new('Performance').strips.new(type='KEYFRAME')
        bag=strip.channelbag(slot,ensure=True)
        for (bone,path),values in samples(sk,key,n).items():
            for i in range(len(values[0])):
                f=bag.fcurves.new(f'pose.bones["{bone}"].{path}',index=i)
                constant=all(abs(v[i]-values[0][i])<1e-6 for v in values)
                points=[0,n] if constant else range(n+1)
                f.keyframe_points.add(len(points))
                f.keyframe_points.foreach_set('co',[v for j in points for v in (j+1,values[j][i])])
                for k in f.keyframe_points:k.interpolation='LINEAR'
                f.update()
        if key=='Idle':
            ad.action=clip
            ad.action_slot=slot
    bpy.context.scene.frame_end=96
    bpy.context.scene.frame_set(1)
