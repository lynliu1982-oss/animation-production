"""Export the scene's actual parameter snapshot to an editable table."""
from pathlib import Path
import json,csv
root=Path(__file__).resolve().parents[1]
p=json.loads((root/'src/parameters.json').read_text())
units={'camera.fov':'degrees','overview.fov':'degrees','overview.roll':'radians',
'road.grainFrequency':'cycles / scene unit','bike.paintRoughness':'0–1',
'bike.paintMetalness':'0–1','bike.clearcoat':'0–1','bike.clearcoatRoughness':'0–1',
'bike.wheelRadius':'scene units','light.exposure':'renderer exposure',
'overview.transition':'source seconds','road.wetWindow':'source seconds'}
def flatten(v,k):
 if isinstance(v,dict):
  for a,b in v.items():yield from flatten(b,f'{k}.{a}' if k else a)
 elif isinstance(v,list):
  for i,b in enumerate(v):yield from flatten(b,f'{k}[{i}]')
 else:yield k,v
with (root/'review/parameters.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['参数路径','本轮值','单位/说明','状态'])
 for k,v in flatten(p,''):
  if k.startswith(('notes[','version','status')):continue
  unit=units.get(k,'见参数组与源码；时间轴以原片秒计')
  w.writerow([k,v,unit,'重建草稿，未验收'])
