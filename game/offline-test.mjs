import {installGlobals,createCanvas} from '@drawcall/webgl'
import {createCanvas as flat} from '@napi-rs/canvas'
import fs from 'node:fs'
import sharp from 'sharp'
installGlobals()
const html=fs.readFileSync('../release/Forest-Days-v03.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m=>m[1])
if(scripts.length!==2)throw Error('missing script')
let w=480,h=w*9/16,canvas=createCanvas(w,h),el={world:canvas,north:flat(580,88),atlas2:flat(1660,1250)},on={},stage
class Pic extends ImageBitmap{
 constructor(){super(1,1,new Uint8Array(4))}
 addEventListener(k,fn){this[k]=fn}
 removeEventListener(){}
 set src(url){let data=Buffer.from(url.split(',')[1],'base64')
 createImageBitmap(new Blob([data]),{imageOrientation:'flipY'}).then(img=>{this.pixels=()=>img.pixels();this.width=img.width;this.height=img.height;this.load()})}
}
const doc={getElementById:(id)=>!html.includes('id="'+id+'"')&&id!='atlas2'?null:el[id]??={hidden:id=='atlas',setAttribute(){},blur(){}},createElementNS:()=>new Pic(),createElement:k=>k=='div'?{style:{}}:flat(128,128),addEventListener:(k,fn)=>on[k]=fn}
Object.assign(globalThis,{window:globalThis,document:doc,Audio:class {play(){return Promise.resolve()}pause(){}},innerWidth:w,innerHeight:h,devicePixelRatio:1,addEventListener:doc.addEventListener,requestAnimationFrame:cb=>stage=cb,AudioContext:class{createBuffer(){return {getChannelData:()=>[]}}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}createBiquadFilter(){return {frequency:{},connect(){}}}createBufferSource(){return {playbackRate:{},connect(){},start(){},stop(){}}}}})
for(let code of scripts)new Function(code)()
for(let i=0;!stage&&i<400;i++){await new Promise(r=>setTimeout(r,90));if(el.status?.textContent?.includes('起動エラー'))throw Error(el.status.textContent)}
if(!stage)throw Error('not loaded')
let t=performance.now()
const input=key=>{on.keydown({code:/^F[0-9]/.test(key)?key:'Key'+key});stage(t+=72);on.keyup({code:/^F[0-9]/.test(key)?key:'Key'+key});console.log(key,el.mode.textContent,el.zone.textContent,el.time.textContent,el.shade.hidden)}
const expect=(test)=>{if(!test)throw Error('assertion failed')}
expect(el.mode.textContent==='FPS'&&el.load.hidden)
el.book.onclick({target:{closest:()=>({dataset:{i:0}})}})
input('F5');expect(el.mode.textContent==='TPS');input('F5');expect(el.mode.textContent.includes('正面'))
input('M');expect(!el.shade.hidden);input('M')
input('F5');input('E');expect(el.book.innerHTML.includes('リュック'));input('E');input('W');input('C');expect(el.book.innerHTML.includes('ロープ'));input('C')
input('K');expect(el.book.innerHTML.includes('作業台'));input('K')
input('F1');expect(el.hud.hidden)
console.log('PASS')
