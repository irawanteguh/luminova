"""Independent standard-library GLB reader for the locally generated hero-v1 subset."""
import hashlib
import json
import math
import struct


def require(ok,message):
    if not ok:
        raise ValueError(message)


def inspect(path,catalog,entry=None):
    raw=path.read_bytes()
    magic,version,size,length,kind=struct.unpack_from('<4sIII4s',raw)
    require((magic,version,size,kind)==(b'glTF',2,len(raw),b'JSON'),'Header GLB')
    doc=json.loads(raw[20:20+length])
    n,kind=struct.unpack_from('<I4s',raw,20+length)
    binary=raw[28+length:]
    require(kind==b'BIN\0' and n==len(binary),'Chunk BIN')
    require(len(doc['buffers'])==1 and 'uri' not in doc['buffers'][0],'Buffer eksternal')
    require(not doc.get('images') and not doc.get('textures') and not doc.get('extensionsRequired'),'Tekstur atau ekstensi asing')
    def read(index):
        a=doc['accessors'][index]
        width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        code=struct.Struct('<'+{5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]*width)
        def unpack(spec,fmt,count):
            view=doc['bufferViews'][spec['bufferView']]
            stride=view.get('byteStride',fmt.size)
            offset=spec.get('byteOffset',0)
            require(view['buffer']==0 and 0<=offset and count>0 and offset+(count-1)*stride+fmt.size<=view['byteLength'],'Accessor')
            begin=view.get('byteOffset',0)+offset
            return [fmt.unpack_from(binary,begin+i*stride) for i in range(count)]
        data=unpack(a,code,a['count']) if 'bufferView' in a else [(0,)*width]*a['count']
        if 'sparse' in a:
            sparse=a['sparse']
            spec=sparse['indices']
            fmt=struct.Struct('<'+{5121:'B',5123:'H',5125:'I'}[spec['componentType']])
            ids=unpack(spec,fmt,sparse['count'])
            require(all(i<j for i,j in zip(ids,ids[1:])),'Urutan sparse')
            for (i,),value in zip(ids,unpack(sparse['values'],code,sparse['count'])):
                data[i]=value
        return data
    nodes=doc['nodes']
    named={node['name']:i for i,node in enumerate(nodes)}
    require(len(nodes)==len(named),'Nama node duplikat')
    for node in nodes:
        for channel in ('rotation','scale','translation','matrix'):
            require(all(math.isfinite(v) for v in node.get(channel,[])),'Transform')
        require(all(abs(s-1)<.0001 for s in node.get('scale',[])),'Skala')
    clips={}
    for action in doc.get('animations',[]):
        name=action['name']
        require(name not in clips and name in catalog['clips'],'Nama klip')
        varied=False
        length=0
        for channel in action['channels']:
            target=nodes[channel['target']['node']]['name']
            require(target in catalog['bones'],'Tulang klip '+target)
            sampler=action['samplers'][channel['sampler']]
            time=read(sampler['input'])
            keys=read(sampler['output'])
            require(len(keys)==len(time) and all(a<b for a,b in zip(time,time[1:])),'Waktu klip')
            require(all(math.isfinite(v) for p in keys for v in p),'Keyframe')
            varied=varied or len(set(keys))>1
            length=max(length,time[-1][0])
        require(varied and abs(length-catalog['clips'][name]/24)<.002,'Durasi '+name)
        clips[name]=round(length,4)
    fingerprint=None
    if not entry or not entry['socket']:
        for joint,parent in catalog['bones'].items():
            require(joint in named and (not parent or named[joint] in nodes[named[parent]]['children']),'Hierarki '+joint)
        if entry:
            require(len(doc.get('skins',[]))==1,'Skin')
            skin=doc['skins'][0]
            names=[nodes[i]['name'] for i in skin['joints']]
            matrices=read(skin['inverseBindMatrices'])
            require(set(names)==set(catalog['bones']) and len(matrices)==len(names),'Skeleton')
            fingerprint=hashlib.sha256(json.dumps(list(zip(names,matrices))).encode()).hexdigest()
        else:
            require(set(clips)==set(catalog['clips']),'Klip hilang')
    triangles=verts=0
    lo=[math.inf]*3
    hi=[-math.inf]*3
    morphs=set()
    for node in nodes:
        if 'mesh' not in node: continue
        extra=node.get('extras',{})
        require(extra.get('skeletonVersion')==catalog['skeleton'] and extra.get('assetId')==entry['id'],'Metadata mesh')
        if entry['socket']: require(extra.get('socket')==entry['socket'],'Socket')
        else: require(node.get('skin')==0,'Hubungan skin')
        mesh=doc['meshes'][node['mesh']]
        targets=mesh.get('extras',{}).get('targetNames',[])
        morphs.update(targets)
        require(not any(mesh.get('weights',[])),'Morph aktif saat netral')
        for primitive in mesh['primitives']:
            require(0<=primitive['material']<len(doc['materials']),'Material')
            a=primitive['attributes']
            points=read(a['POSITION'])
            verts+=len(points)
            require(len(points)==len(read(a['TEXCOORD_0'])),'UV')
            normals=read(a['NORMAL'])
            require(len(points)==len(normals) and all(.97<math.hypot(*v)<1.03 for v in normals),'Normal')
            for j in range(3):
                vals=[p[j] for p in points]
                require(all(map(math.isfinite,vals)),'Posisi')
                lo[j]=min(lo[j],min(vals))
                hi[j]=max(hi[j],max(vals))
            if fingerprint:
                weights,joints=read(a['WEIGHTS_0']),read(a['JOINTS_0'])
                require(len(weights)==len(joints)==len(points) and all(abs(sum(w)-1)<.001 and min(w)>=0 for w in weights),'Bobot')
                require(all(0<=k<len(names) for v in joints for k in v),'Indeks tulang')
            indices=[v[0] for v in read(primitive['indices'])]
            require(len(indices)%3==0 and max(indices)<len(points),'Indeks')
            triangles+=len(indices)//3
            for i in range(0,len(indices),3):
                p,q,r=[points[k] for k in indices[i:i+3]]
                u=[a-b for a,b in zip(q,p)]
                v=[a-b for a,b in zip(r,p)]
                require(sum((u[j]*v[j-1]-u[j-1]*v[j])**2 for j in range(3))>1e-26,'Segitiga degenerat')
            require(len(primitive.get('targets',[]))==len(targets),'Jumlah morph')
            for target in primitive.get('targets',[]):
                values=read(target['POSITION'])
                require(len(values)==len(points) and all(abs(k)<.5 for v in values for k in v),'Delta morph')
    if entry:
        require(triangles>0 and all(-2<a<b<3 for a,b in zip(lo,hi)),'Bounding box')
        if entry['kind']=='base':
            require({'Blink_L','Blink_R','Smile','Open','Round','BrowUp','CheekPuff','ID_Chin','LookUp'}<=morphs,'Morph dasar hilang')
    return dict(file=path.name,bytes=size,sha256=hashlib.sha256(raw).hexdigest(),vertices=verts,triangles=triangles,
        materials=[m['name'] for m in doc.get('materials',[])],morphs=sorted(morphs),clips=clips,
        bounds=[lo,hi] if entry else None,bind=fingerprint,textureBytes=0)


def check_preview(path):
    with path.open('rb') as png:
        header=png.read(24)
    require(header[:8]==b'\x89PNG\r\n\x1a\n' and header[12:16]==b'IHDR' and
            struct.unpack('>II',header[16:24])==(192,208),'Thumbnail '+path.name)


def manifest(out,previews):
    catalog=json.loads((out/'catalog.json').read_text())
    errors,warnings=[],[]
    ids=[a['id'] for a in catalog['assets']]
    if len(set(ids))!=len(ids): errors.append('ID ganda')
    counts={'base':1,'hair':6,'outfit':4,'shoes':3,'trim':6}
    expected={kind+'-'+str(i) for kind,n in counts.items() for i in range(n)}
    if set(ids)!=expected: errors.append('Paket hilang atau asing '+str(sorted(set(ids)^expected)))
    if set(catalog['levels'])!={'low','medium','high'}: errors.append('LOD hilang')
    if len(catalog['bones'])!=22 or not set(catalog['sockets'].values())<=set(catalog['bones']): errors.append('Kontrak tulang')
    variants={kind+'-'+str(i) for kind,n in {'body':4,'face':6,'eye':4,'brow':4}.items() for i in range(n)}
    variants.update('clip-'+name.lower() for name in catalog['clips'])
    if set(catalog.get('variants',{}))!=variants: errors.append('Daftar pratinjau varian tidak lengkap')
    for key in variants:
        try:
            require(catalog.get('variants',{}).get(key)==key+'.png','Referensi '+key)
            check_preview(previews/(key+'.png'))
        except (ValueError,OSError,struct.error) as error: errors.append(str(error))
    fingerprints=set()
    for item in catalog['assets']:
        item['lod']={}
        try:
            require(item['id']==item['kind']+'-'+str(item['index']) and item['preview']==item['id']+'.png','Referensi')
            require(item['socket'] in [None,*catalog['sockets']],'Socket asing')
            require(bool(item['socket'])==(item['kind'] in ('hair','trim')),'Socket hilang')
            for other in item['excludes']:
                require(any(a['id']==other and item['id'] in a['excludes'] for a in catalog['assets']),'Kecocokan dua arah')
            require(item['skeleton']==catalog['skeleton'] and item['license'] and item['name'],'Metadata')
            require(set(item['excludes'])<=set(ids),'Referensi tidak kompatibel')
            check_preview(previews/item['preview'])
            for level in catalog['levels']:
                file=item['id']+'-'+level+'.glb'
                metrics=inspect(out/file,catalog,item)
                item['lod'][level]=metrics
                if metrics['bind']: fingerprints.add(metrics['bind'])
        except (ValueError,KeyError,OSError,IndexError,struct.error) as error:
            errors.append(item['id']+': '+str(error))
    if len(fingerprints)!=1: errors.append('Inverse bind tidak cocok')
    try: catalog['motion']=inspect(out/'motion.glb',catalog)
    except (ValueError,KeyError,OSError,IndexError,struct.error) as error: errors.append('motion: '+str(error))
    if not errors:
        for level,limit in zip(catalog['levels'],[10000,20000,40000]):
            total=sum(a['lod'][level]['triangles'] for a in catalog['assets'] if a['index']==0 and a['kind']!='trim')
            print(level,total,'triangles')
            if total>limit: warnings.append(level+' melebihi hipotesis awal '+str(limit))
    catalog['validation']={'errors':errors,'warnings':warnings}
    (out/'validation.json').write_text(json.dumps(catalog['validation'],indent=2)+'\n')
    print('Lumi',len(ids),'aset',catalog['validation'])
    require(not errors,'Validasi gagal')
    (out/'manifest.json').write_text(json.dumps(catalog,separators=(',',':'))+'\n')
