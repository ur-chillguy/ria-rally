"""Package selected sets from the owner's extracted viewer data."""
from pathlib import Path
import json,sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('../../outputs/data')
rows=json.loads((root/'catalog.js').read_text().split('const catalog=')[1].split(';const rigs=')[0])
index={n.lower():i for i,n,k,ok,*_ in rows if ok}
def read(name):
 raw=(root/'gear'/f'{index[name]}.js').read_text()
 return json.loads(raw[raw.index('['):raw.rindex(']')+1])
folder=Path('docs/kits')
folder.mkdir(exist_ok=True)
sets=[['Knight','Armor'],['Ranger','Armor'],['Golden Armor','Armor'],['Wanderer','Armor']]
groups={
 'Sport':'baseball baseball_j1 wc2018_body snowboard sky_uniform_cloth superrace summer summer2008_02 gamemaster_training_body wc2014_kor body_wintercouple schooluniform2 marine',
 'Fantasi':'angel angelgold angelzero redangel black_dragon_set body_valkyrie dragon_gold devil demon devil_s dragonred_s energycos body_lucifer pirate pirate_r emperor doctor shiltzking valkyrie wolfhunter prince cleric_b_1 magic_a_2 clown_a_2 smith_b_1 musa_a_1',
 'Festival':'penguin_costume shark_costume bogey_costume animaluniform_costume_2 halloween santa wolf_red bunny catboy_blue blackcatdress_halloween elephant snowman t_rex squirrel_body gimbap_costume cowcos_pink china_opera cook 10th_purple 8th_costum_tn seal_style',
 'Armor':'knight12 cleric11 clown11 magician12 magic9 knight10 clown8 gourmet_03 chef_01 samurai11 warrior11 matsuri4 elf beggar hanbok1 thief10 hunter12 priest11'
}
def title(k):
 return k.replace('body_','').replace('_body','').replace('_costume','').replace('_cloth','').replace('_',' ').title()
source=3
for group,keys in groups.items():
 for k in keys.split():
  for gender in (0,1):
   pre=['m_','w_'][gender]
   parts=[pre+k] if group!='Armor' else [pre+slot+'_'+k for slot in ('body','leg','foot')]
   if not all(q in index for q in parts):continue
   source+=1
   if source in {16,17,18,19,20,21,36,37,40,41,42,71,72,89,90,115}:continue
   ix=source
   names=[pre+'face_big_base',pre+'hair_'+['aa','ac','ae','ag','ab','ad'][ix%6]]+parts
   if names[1] not in index:names[1]=pre+'hair_aa'
   if ix in [4,5,6,7,10,11,13,28,29,47,48,53,54,55,56,57,58,62,63,64,65,67,68,77,78,79,80,84,85,86,87,88,91,94,95,98,99,100,101,102,103,104,105,110,111]:names.pop(1)
   ix=len(sets)
   sets.append([title(k)+' '+['M','W'][gender],group])
   (folder/f'{ix}.json').write_text(json.dumps([gender,[read(n) for n in names]],separators=(',',':')))
Path('kits.json').write_text(json.dumps(sets,ensure_ascii=False))
print(len(sets),sum(i.stat().st_size for i in folder.glob('*.json')))

