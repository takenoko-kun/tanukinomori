import {createCanvas,installGlobals} from '@drawcall/webgl'
import {createCanvas as flat} from '@napi-rs/canvas'
import * as T from 'three'
import sharp from 'sharp'
import fs from 'node:fs'
import {build} from 'esbuild'
installGlobals()
globalThis.window=globalThis
let src=fs.readFileSync('../release/Forest-Days-v03.html','utf8'),start=src.indexOf('const FILES=')+12
globalThis.FILES=JSON.parse(src.slice(start,src.indexOf(';\n',start)))
let w=+(process.env.W||960),h=w*9/16,canvas=createCanvas(w,h),elements={world:canvas,north:flat(580,88),plan:flat(1660,1250)},on={}
Object.assign(globalThis,{document:{getElementById:(id)=>elements[id]??=( {hidden:id=='atlas',setAttribute(){}}),createElement:k=>k=='div'?{style:{}}:flat(128,128)},Audio:class {play(){return Promise.resolve()}pause(){}},innerWidth:w,innerHeight:h,devicePixelRatio:1,addEventListener:(ev,fn)=>on[ev]=fn,requestAnimationFrame:()=>{},AudioContext:class{createBuffer(){return {getChannelData:()=>[]}}}})
document.addEventListener=addEventListener
T.TextureLoader.prototype.loadAsync=async function(url){let buf=Buffer.from(url.split(',')[1],'base64');let bitmap=await createImageBitmap(new Blob([buf]),{imageOrientation:'flipY'});let obj=new T.Texture(bitmap);obj.needsUpdate=true;return obj}
let data=fs.readFileSync('src/main.js','utf8').split('load().catch(')[0]+'function setStore(b){storage=b} export {keydown,useMouse,groundItems,jump,crouch,simulate,grid,moveCell,batch,inventory,recipes,clickSlot,setStore,load,renderer,scene,man,p,cam,frame,S,closeMenu,menu,craft,startPlan,place,plan,sync,restore,fresh,things,tick,harvest,reason,illegal,sites,save,read,dawn,safe,has,bodies,ghost,haunt,I,day,action,keys,fps,ct,gesture}'
await build({stdin:{contents:data,resolveDir:'src'},outfile:'rt.mjs',format:'esm',platform:'node',bundle:true,packages:'external'})
let M=await import('./rt.mjs')
await M.load()
M.closeMenu()
console.log('render',M.renderer.info.render, M.p, M.cam.position)
let tt=M.ct
async function snap(n){let pixels=canvas.readPixels();await sharp(Buffer.from(pixels),{raw:{width:w,height:h,channels:4}}).png().toFile(n+'.png');console.log(n,M.p.x,M.p.z,elements.zone.textContent,elements.mode.textContent)}
await snap('start')
let ls={};globalThis.localStorage={getItem:k=>ls[k],setItem:(k,v)=>ls[k]=v}
let assert=(q,s)=>{if(!q)throw Error(s)}
let {S,p,things,craft,closeMenu,harvest,frame,action,save,sync}=M
assert(S.b.length==1&&M.I.doors.length==0,'initial')
for(let k=0;k<=6;k++)console.log(k,things.filter(r=>r.k==k&&r.o.visible&&Math.hypot(r.x-4.603,r.z+1.34)<8).length)
for(let k of [0,1,2,3,4])for(let r of things.filter(r=>r.o.visible&&r.k==k).slice(0,4))harvest(r)
for(let i of [11,11,11,12]){craft(i);closeMenu()}
assert(S.bag.石斧,'axe');harvest(things.find(r=>r.k==5&&r.o.visible))
p.yaw=0;craft(7);console.log(M.plan.err);M.place();assert(M.has(7),'bench')
craft(13);closeMenu();assert(S.bag.携帯ランタン,'light')
console.log('FIRST DAY',S.bag)
for(let r of things){S.gone[r.id]=6;S.cut[r.id]=true}
sync()
for(let i of [5,1,0,2,3,6]){
 Object.assign(S.bag,{木材:90,金属板:12,金属くず:9,布:5,ロープ:5,竹:18,石:11,板材:28})
 craft(i);assert(M.plan,'plan'+i+M.reason(i));M.plan.snap=true;M.place()
 if(M.plan){console.log('blocked',i,M.plan.err);break}
}
console.log('BUILDINGS',S.b.length,M.I.doors.length)
for(let j=0;j<55;j++)M.tick(.02);assert(S.b.length==8,"layout");Object.assign(p,{x:.31,z:.36,yaw:1.23,pitch:-.137,face:4.37});S.t=387;M.frame(tt+=80);await snap('village')
save();M.restore(M.read('nekoCamp3'));assert(M.S.b.length==S.b.length,'restore')
M.restore(M.fresh());M.S.t=780;M.tick(.016);assert(M.S.g,'ghost')
Object.assign(M.S.g,{x:p.x+2.6,z:p.z+1.41,age:35})
for(let i=0;i<160;i++)M.tick(.025)
console.log('ghost',M.S.g,M.S.fear)
assert(M.S.fear>0,'fear')
M.S.g.x=M.p.x+2.97;M.S.g.z=M.p.z+2.03;M.S.g.mode="観察";M.p.yaw=-2.17;M.action('KeyV');M.frame(tt+=60);await snap('night')
M.dawn(true);assert(!M.S.g&&M.S.day===2,'morning')
console.log('PASS')
for(let i=0;i<10;i++){let old=M.S.day;M.S.t=959.99;M.tick(.025);assert(M.S.day===old+1,'day cycle');save();M.restore(M.read('nekoCamp3'));assert(M.S.day===old+1,'reload')}
M.S.t=800;M.S.mode=2;M.tick(.025);assert(!M.S.g,'disabled')
M.p.x=0;M.p.z=0;M.S.mode=0;M.S.g={x:M.p.x,z:M.p.z,age:40,mode:'追跡',lost:0,hit:0};M.S.fear=98;let old=M.S.day;M.tick(.022);assert(M.S.day===old+1,'fear reset')
console.log('PASS 10 rollovers, saves, horror settings and fear')
M.restore(M.fresh())
Object.assign(M.S.bag,{繊維:96,金属くず:9,布:1})
assert(M.batch(11)==32,'batch')
M.craft(11,32);assert(M.S.bag.ロープ===32&&M.S.bag.繊維===0,'materials')
M.craft(13);assert(M.S.bag.携帯ランタン===1&&M.S.bag.ロープ===31,'anywhere')
M.menu('Tab');let a=M.S.cells;assert(a.length===36,'slots')
M.moveCell(a.findIndex(t=>t?.n==='ロープ'),35,1)
save();M.restore(M.read('nekoCamp3'));M.menu('Tab');assert(M.S.cells[35].v===1,'persist')
let box={k:9,items:{石:7}};M.setStore(box);M.menu('store');M.clickSlot(35,{shiftKey:true});assert(box.items.ロープ===1&&M.S.bag.ロープ===30,'shift')
M.moveCell(36,35);assert(M.S.bag.石===7&&!box.items.石,'retrieve')
console.log('PASS inventory / batch / transfer')
M.closeMenu();M.restore({...M.fresh(),mute:true});M.S.bag.枝=11;M.grid(M.S.bag)
let press=(code,ctrlKey=false)=>M.keydown({code,ctrlKey})
press('KeyF');assert(M.S.off.v===11&&!M.S.bag.枝,'offhand');press('KeyF')
press('KeyE');M.clickSlot(0,{one:true});M.clickSlot(10);assert(M.S.cells[10].v===6,'half')
M.clickSlot(10,{shiftKey:true});assert(M.S.cells[0].v===11,'shift hotbar')
press('KeyE');press('KeyQ');assert(M.S.bag.枝===10,'drop one');press('KeyQ',true);assert(!M.S.bag.枝,'drop all')
M.save();M.restore(M.read('nekoCamp3'));assert(M.S.drops.length===2,'persist drops')
Object.assign(M.p,{x:M.S.drops[0].x,z:M.S.drops[0].z});M.groundItems(2);assert(M.S.bag.枝===11,'auto pickup')
press('Space');M.simulate(.01);assert(M.jump>0,'jump')
press('ShiftLeft');M.simulate(.01);assert(M.crouch>0,'sneak')
console.log('PASS controls')
M.restore({...M.fresh(),mute:true})
let res=M.things.find(r=>r.k===0&&r.o.visible)
Object.assign(M.p,{x:res.x,z:res.z+.3,yaw:0});M.useMouse(0)
for(let i=0;i<13;i++)M.tick(.02)
assert(M.S.bag.枝>=2,'mouse harvest')
M.keys.attack=false
M.S.bag.板材=3;M.grid(M.S.bag)
M.S.active=M.S.cells.findIndex(t=>t?.n=='板材')
Object.assign(M.p,{x:0,z:0,yaw:0});M.useMouse(2);assert(M.plan,'right plan')
M.useMouse(2);assert(M.has(10),'right place')
console.log('PASS mouse')
