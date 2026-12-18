"""Build independent wearable packs, thumbnails, and the source inventory."""
import json
import bpy
from geometry import Bank
from form import body
from rig import VERSION, JOINTS, SOCKETS, skeleton, validate, pose
from motion import DURATIONS, sample
from wardrobe import NAMES, MOUNTS, hairstyle, costume, footwear, accessory
from preview import render

LEVELS=['low','medium','high']
RECIPE={'base':lambda bank,index:body(bank),'hair':hairstyle,'outfit':costume,'shoes':footwear,'trim':accessory}
COLORS={'base':'skin','hair':'hairColor','outfit':'fabric','shoes':'shoeColor','trim':'trimColor'}


def thumbnail(clean,kind,index,name):
    clean()
    bank=Bank('Thumb',1)
    for category,create in RECIPE.items():
        if category=='trim' and kind!='trim': continue
        create(bank,index if category==kind else 0)
    objects=bank.build()
    head=kind=='hair' or (kind=='trim' and index in (0,2))
    rear=kind=='trim' and index==1
    target=(0,0,1.72 if head else .22 if kind=='shoes' else .9 if rear else 1.07)
    angle=2 if kind!='trim' else -1.5
    span=1.53 if head else .78 if kind=='shoes' else 1.36 if rear else 2.46
    if kind=='trim' and index in (3,4,5):
        target=[(-.386,0,.68),(.55,0,.8),(-.103,0,.986)][index-3]
        span=.68 if index==4 else .46
    if kind=='hair':
        for obj in objects:
            if obj.name.endswith('_Hair'):
                obj.data.materials[0].roughness=.57
    render(name,192,208,span,target=target,eye=(angle,8 if rear else -8,target[2]+.68),samples=3)


def variant_thumbnail(clean,kind,name,values):
    clean()
    bank=Bank('Variant',1)
    for category in ('base','hair','outfit','shoes'):
        RECIPE[category](bank,0)
    arm=skeleton() if kind in ('body','clip') else None
    objects=bank.build(arm)
    span,height,angle=2.55,1.16,1.45
    if kind=='clip':
        # Keep the apex or contact pose, with a side view for locomotion.
        at={'Walk':.08,'Run':.41,'Jump':.63,'Land':.26,'Clap':.52,'Outfit':.32}
        pose(arm,*sample(values,at.get(values,.44)))
        if values in ('Walk','Run','Crouch','Sit','Land','Clap'): angle=5.9
        if values=='Jump': height=1.42
    elif kind=='body':
        arm.scale=(values['width'],values['width'],values['height'])
        arm.pose.bones['Head'].scale=(values['head'],)*3
    else:
        span,height,angle=(1.25,1.65,.48) if kind=='face' else (.89,1.759,0)
        for obj in objects:
            if obj.data.shape_keys:
                for key in obj.data.shape_keys.key_blocks:
                    key.value=values.get(key.name,0)
    render(name,192,208,span,target=(0,0,height),eye=(angle,-8,height+.37),samples=3)


def deliver(args,clean,export,out,animations):
    mode=args[0]
    selected=args[1:] or ['all']
    inventory=[]
    if mode=='all':
        animations()
    for kind,names in NAMES.items():
        for i,label in enumerate(names):
            name=kind+'-'+str(i)
            socket=MOUNTS[i] if kind=='trim' else 'Head' if kind=='hair' else None
            inventory.append(dict(id=name,kind=kind,index=i,name=label,version=1,skeleton=VERSION,
                socket=socket,colors=COLORS[kind],license='Luminova original',preview=name+'.png',
                excludes=['outfit-3'] if name=='trim-1' else ['trim-1'] if name=='outfit-3' else []))
            if 'all' not in selected and name not in selected and kind not in selected: continue
            if mode in ('all','export'):
                for lod,level in enumerate(LEVELS):
                    clean()
                    arm=skeleton() if not socket else None
                    bank=Bank(kind.title()+str(i),lod)
                    RECIPE[kind](bank,i)
                    objects=bank.build(arm)
                    for obj in objects:
                        obj['assetId']=name
                        obj['skeletonVersion']=VERSION
                        if socket: obj['socket']=socket
                    if arm and lod==2: validate(arm,objects)
                    export(name+'-'+level,([arm] if arm else [])+objects)
            if mode in ('all','thumbs'):
                thumbnail(clean,kind,i,name)
    presets=json.loads((out.parents[2]/'frontend/src/engine/character/presets.json').read_text())
    presets['clip']=list(DURATIONS)
    variants={}
    for kind,values in presets.items():
        for i,value in enumerate(values):
            key=kind+'-'+(value.lower() if kind=='clip' else str(i))
            variants[key]=key+'.png'
            if mode in ('all','thumbs') and set(selected).intersection(('all','variants',key,kind)):
                variant_thumbnail(clean,kind,key,value)
    catalog=dict(skeleton=VERSION,assets=inventory,sockets=SOCKETS,levels=LEVELS,variants=variants,
                 bones={name:data[0] for name,data in JOINTS.items()},clips=DURATIONS)
    (out/'catalog.json').write_text(json.dumps(catalog,indent=2)+'\n')
