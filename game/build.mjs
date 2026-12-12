import fs from 'node:fs'
import {build} from 'esbuild'
import zlib from 'node:zlib'
const {readFileSync:read,writeFileSync:write}=fs
let assets={info:JSON.parse(read('assets/info.json'))}
for(let f of ['man.glb','huts.glb','earth.jpg','earthN.jpg','grass.jpg','ash.png','leaf.png','oak.jpg','oakN.jpg','birds.mp3']){
 assets[f.split('.')[0]]=read('assets/'+f).toString('base64')}
let out=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'none'})
let licenses=['three','@dgreenheck/ez-tree'].map(m=>m+'\n'+read('node_modules/'+m+'/LICENSE','utf8')).join('\n')
licenses+='\nOak bark: Poly Haven, bark_brown_02 (CC0). Foliage, terrain textures and ambience from ez-tree (see MIT notice above).'
write('Credits.txt',licenses)
let src=read('index.html','utf8').replace('<!--GAME-->',()=>'<script>/*\n'+licenses+'\n*/const FILES='+JSON.stringify(assets)+';\n'+out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
write('../release/Forest-Days-v03.html',src)
console.log('Size',src.length)
