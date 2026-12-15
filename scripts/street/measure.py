"""Convert the Chicago portal's centerline extract to a compact control ledger.
Usage: python3 scripts/street/measure.py .talkie/03/loop.json
Units are WGS84 local east and north metres at State / Madison.
"""
from collections import defaultdict
from math import cos, sin, radians, sqrt, hypot
from statistics import median
from pathlib import Path
import csv, json, sys

ew = 'FRANKLIN|WELLS|LA SALLE|CLARK|DEARBORN|STATE|WABASH|MICHIGAN'.split('|')
ns = 'LAKE|RANDOLPH|WASHINGTON|MADISON|MONROE|ADAMS|JACKSON|VAN BUREN'.split('|')
points = defaultdict(dict)
for feature in json.loads(Path(sys.argv[1]).read_text()):
    a = feature.get('street_nam')
    if a not in ew+ns:
        continue
    for end, i in [('f', 0), ('t', -1)]:
        b = feature[end+'_cross'].split('|')[2]
        x,z = (a,b) if a in ew else (b,a)
        if x in ew and z in ns:
            points[ew.index(x),ns.index(z)][int(feature[end+'node_id'])] = feature['the_geom']['coordinates'][i][i]
assert len(points)==64
# Jackson crosses two offset La Salle approaches. Preserve the midpoint of both.
def mean(i,j):
    return [sum(axis)/len(axis) for axis in zip(*points[i,j].values())]
lon0,lat0 = map(radians,mean(5,3))
def xyz(lon,lat):
    e2=.0066943799901413165
    v=6378137/sqrt(1-e2*sin(lat)**2)
    return v*cos(lat)*cos(lon),v*cos(lat)*sin(lon),v*(1-e2)*sin(lat)
def local(i,j):
    x,y,z = (a-b for a,b in zip(xyz(*map(radians,mean(i,j))),xyz(lon0,lat0)))
    return (-x*sin(lon0)+y*cos(lon0), z*cos(lat0)-sin(lat0)*(x*cos(lon0)+y*sin(lon0)))

def separation(a,b):
    return hypot(*(u-v for u,v in zip(local(*a),local(*b))))
held = {(1,2),(5,5)}
def intervals(horizontal):
    widths=[]
    for k in range(7):
        lengths=[]
        for other in range(8):
            a,b=((k,other),(k+1,other)) if horizontal else ((other,k),(other,k+1))
            if not held.intersection({a,b}):
                lengths.append(separation(a,b))
        widths.append(round(median(lengths),2))
    return widths
widths,depths=intervals(True),intervals(False)
xs=[0,0,0,-72,-36,0,36,72]
zs=[-72,-36,0,36,72]
for i in [2,1,0]:
    xs[i]=round(xs[i+1]-widths[i]*.36,2)
for i in [4,5,6]:
    zs.append(round(zs[-1]+depths[i]*.32,2))
directory=Path('docs/sprints/03/survey')
with (directory/'controls.csv').open('w', newline='') as stream:
    writer=csv.writer(stream,lineterminator='\n')
    writer.writerow(['avenue','street','node','longitude','latitude','east_m','north_m','game_x','game_z','use'])
    for j,z in enumerate(ns):
        for i,x in enumerate(ew):
            ids=sorted(points[i,j])
            if (i,j) in held:
                # Compare the midpoint predicted by the neighbouring crossings to the held point.
                left,right=local(i-1,j),local(i+1,j)
                t=widths[i-1]/(widths[i-1]+widths[i])
                delta=hypot(*(a+t*(b-a)-c for a,b,c in zip(left,right,local(i,j))))
                print('check',x,z,round(delta,2),'m', 'FLAG' if delta>3 else 'ok')
            writer.writerow([x,z,'/'.join(map(str,ids)),*[round(v,7) for v in mean(i,j)],
                *[round(v,2) for v in local(i,j)],xs[i],zs[j],
                'holdout' if (i,j) in held else 'split' if len(ids)>1 else 'control'])
out=Path('src/loop/measurements.js')
with out.open('w') as f:
    f.write('// City of Chicago centerlines. Rebuild with scripts/street/measure.py.\n')
    for key,data in [('widths',widths),('depths',depths),('east',xs),('south',zs)]:
        f.write('export const '+key+'='+json.dumps(data,separators=(',',':'))+'\n')
        print(key,data)
