import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
mkdirSync('frontend/public/adventure',{recursive:true})
for(let i=0;i<6;i++){
  const name='world-'+i
  execFileSync('/opt/homebrew/bin/cwebp',['-quiet','-q','89','asset-pipeline/previews/landing/'+name+'.png','-o','frontend/public/adventure/'+name+'.webp'])
}
