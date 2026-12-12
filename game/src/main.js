import {actorShadow} from "./shadow.js"
let castActor
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {nature,height} from './nature.js'
import {clamp,start,ground,point,body,collision,inside,findCam,doorBounds} from './move.js'
import {compass} from './map.js'
const {cos,sin,hypot,PI,min,max,abs,atan2,sqrt}=Math,V=(...x)=>new T.Vector3(...x),$=s=>document.getElementById(s)
let world=$('world'),hud=$('hud'),atlas=$('atlas'),zone=$('zone'),prompt=$('prompt'),toast=$('toast'),tin
const notify=(s)=>{toast.textContent=s;toast.hidden=false;clearTimeout(tin);tin=setTimeout(()=>toast.hidden=true,2300)}
let loader=new GLTFLoader(),tx=new T.TextureLoader()
const glb=name=>loader.parseAsync(Uint8Array.from(atob(FILES[name]),x=>x.charCodeAt(0)).buffer,'')
let I=FILES.info
let state={...start,y:0,face:PI+start.yaw},p=state
let man,mix,dance,act,anim,walking=0,running=0,phase=0,speed=0,steps=0,fade=0,gesture=false
let keys={},fps=false,zoom=3.02,follow=zoom,map=false,mute=false,drag=null,moved=false,img,fxs=[],flags=[],time=0,day=0,quality=1
let ambient=new Audio('data:audio/mpeg;base64,'+FILES.birds);ambient.volume=.255;ambient.loop=true
let ac,noise
function audio(){if(mute)return
 if(!ac){ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let a=noise.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1}
 if(ac.state=='suspended')ac.resume().catch(()=>{});if(ambient.paused)ambient.play().catch(()=>{})}
function sound(type){if(!ac||mute)return
 let t=ac.currentTime,src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 src.buffer=noise;src.playbackRate.value=.7+Math.random()*.46;src.connect(f);f.connect(g);g.connect(ac.destination)
 let door=type===2,d=door?.255:.152;f.type='lowpass';f.frequency.value=door?529:type?291:1263;g.gain.setValueAtTime(door?.32:type?.18:.062,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.start();src.stop(t+d)}
let renderer,scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.032,91),sun=new T.DirectionalLight(0xffebbd,2.9),hemi=new T.HemisphereLight(0xd7ecff,0xe2c8a4,1.22)
const modes=[['14:30',0xb6d4e4,0xffe4b3,3.19,1.61,[9,15,5]],['17:15',0xeab582,0xffab64,3.654,.905,[-12,7,6]],['19:20',0x253957,0x92baf3,.485,.543,[-5,11,-11]],['08:00',0xd4e4e9,0xffdfb0,3.205,1.434,[12,10,-6]]]
let sky,lamps=[],shadow,stamp,tex={},tint,ct
function size(){renderer.setPixelRatio(min(devicePixelRatio,[.76,1.16,1.55][quality]));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function sunTime(){
 let [t,c,s,i,h,dir]=modes[day];$('time').textContent=t
 sun.position.set(...dir).multiplyScalar(1.72);sun.intensity=i;sun.color.set(s)
 hemi.intensity=h;hemi.color.set([0xddebff,0xd2dfff,0x95b9ed,0xd0e2ff][day]);hemi.groundColor.set(day==2?0x677694:0xc8b89f)
 scene.fog=new T.FogExp2(c,[.034,.039,.045,.04][day])
 scene.background=new T.Color(c)
 sky.material.uniforms.col.value.set(c)
 sky.material.uniforms.sun.value.copy(sun.position).normalize()
 renderer.shadowMap.needsUpdate=true
 ambient.volume=day===2?.047:.225
}
function glowTexture(){
 let data=new Uint8Array(128*128*4).fill(255);for(let i=0;i<16384;i++){let r=hypot((i%128)-63.5,(i>>7)-63.5)/64;data[i*4+3]=Math.round(255*max(0,1-r*r)**3.45)}
 let t=new T.DataTexture(data,128,128,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
function shadowAt(w,d,op){let m=new T.MeshBasicMaterial({color:0x231615,transparent:true,opacity:op,map:stamp,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 let o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-PI/2;scene.add(o);return o}
function stage(){
 renderer=new T.WebGLRenderer({canvas:world,antialias:true,powerPreference:'high-performance',alpha:false})
 size();window.addEventListener('resize',size)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.115
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:1,far:63})
 sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.017;sun.shadow.bias=-.00014
 scene.add(sun,hemi)
 for(let i=0;i<4;i++){let l=new T.PointLight(0xffdec5,1,3,1.7);lamps.push(l);scene.add(l)}
 sky=new T.Mesh(new T.SphereGeometry(71,32,16),new T.ShaderMaterial({uniforms:{col:{value:new T.Color()},sun:{value:V()}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 col;uniform vec3 sun;
 void main(){ vec3 v=normalize(d);float t=clamp(v.y*1.5,0.,1.); float q=max(0.,dot(sun,v));
 vec3 a=col*mix(vec3(1.82,1.68,1.49),vec3(.296,.532,.86),t);
 a+=col.r*vec3(1.5,1.07,.62)*(pow(q,10.)*.55+pow(q,180.)*1.2+pow(q,1800.)*18.);
 gl_FragColor=vec4(a,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 scene.add(sky);sunTime();stamp=glowTexture();shadow=shadowAt(1.36,.962,.69)
}
function particles(t){
 for(let {o,x,z,y,i,t:typ} of fxs){let e=typ==='fire',a=(t*(e?2.7:.37)+i/13)%1,d=e?.093*(1.16-a):.247+.471*a
 o.position.set(x+sin(i*173+a*1.9)*(e?.059:.174)+a*a*(e?0:.19),y+a*(e?.17:.8),z+cos(i*64+a)*(e?.034:.155))
 o.scale.set(d,d*(e?2.24:1.23),1);o.material.opacity=(e?.811:.228)*sin(PI*a)}}
async function load(){
 if(!world.getContext('webgl2',{antialias:true,powerPreference:'high-performance'}))throw Error('WebGL 2 を有効にして、Chrome または Edge で開いてください。')
 stage()
 let imgs=['earth','earthN','grass','leaf','ash','oak','oakN'].map(async k=>{
 let map=await tx.loadAsync('data:image/'+(['leaf','ash'].includes(k)?'png':'jpeg')+';base64,'+FILES[k])
 if(!k.endsWith('N'))map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;tex[k]=map})
 let [huts,actor]=await Promise.all([glb('huts'),glb('man'),...imgs])
 man=actor.scene;scene.add(man)
 huts.scene.traverse(o=>{if(!o.isMesh)return
 let m=o.material;if(m.map)m.map.anisotropy=6
 o.castShadow=!m.transparent||m.name=='F';o.receiveShadow=true
 if(m.transparent){m.depthWrite=false;m.forceSinglePass=true}
 if(m.name==='S'||m.name==='M')m.metalness*=.45
 if(m.name==='L'||m.name==='E'||m.name==='I')m.emissiveIntensity=1.64
 if(m.name==='water'){img=m.map}
 })
 setup(huts.scene)
 act=body(man);castActor=actorShadow(scene,renderer,man);mix=new T.AnimationMixer(man);dance=mix.clipAction(actor.animations[0]);dance.setLoop(T.LoopRepeat,Infinity)
 events();boot();frame(performance.now())
 $('load').hidden=true
}

function nearDoor(){return I.doors.find(d=>hypot(p.x-d.x-cos(d.a)*d.w/2,p.z-d.z+sin(d.a)*d.w/2)<2.01)}
function openDoor(){
 let d=nearDoor()
 if(!d)return notify('ドアの近くで右クリックしてください')
 let [x,z]=point(p.x,p.z,[d.x,d.z,d.w,0,d.a])
 if(d.target&&abs(z)<.335&&x>-.22&&x<d.w+.18)return notify('ドアから少し離れてください')
 d.target=1-d.target;d.b.open=d.target;sound(2)}
function action(code){
 if(input(code))return
 switch(code){
 case 'KeyV':if(fps){fps=false;front=false}else if(!front)front=true;else{front=false;fps=true};$('mode').textContent=fps?'FPS':'TPS';follow=zoom;break
 case 'KeyN':mute=!mute;mute?ambient.pause():audio();$('waves').setAttribute('d',mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14');break
 case 'KeyH':hud.hidden=!hud.hidden;break
 case 'KeyF':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
 case 'KeyG':quality=(quality+1)%3;size();man.traverse(o=>{if(o.isMesh)o.castShadow=quality===2});renderer.shadowMap.needsUpdate=true;notify(['画質　軽量','画質　標準','画質　高精細'][quality]);break
 case 'KeyB':if(gesture){dance.stop();gesture=false;break}
 if(I.floors.some(f=>inside(p.x,p.z,f,.44)))return notify('広い所で踊れます')
 if(fps)action('KeyV');gesture=true;dance.reset().play();p.face=p.yaw;break
 }}
function look(x,y){p.yaw-=x*.00276;p.pitch=clamp(p.pitch-y*.00265,-1.19,1.14);p.yaw=atan2(sin(p.yaw),cos(p.yaw))}
let front=false,jump=0,vy=0,crouch=0,lastW=-1000,sprint=false,hover=null,portion=Infinity,debug=false,grab=false
const dropped=new Map()
function clearDrops(){for(let o of dropped.values())scene.remove(o);dropped.clear()}
function dropStack(i,all){
 if(i>=36&&panel!='store')return
 grid(S.bag)
 let [a,j]=access(i),t=a.cells[j];if(!t)return
 let n=all?t.v:1,m=a===S?S.bag:a.items
 let d={n:t.n,v:n,x:p.x-sin(p.yaw)*1.15,z:p.z-cos(p.yaw)*1.15}
 if(I.blocks.some(b=>inside(d.x,d.z,b,.1))){d.x=p.x;d.z=p.z}
 S.drops.push(d);t.v-=n;m[t.n]-=n;if(!t.v)a.cells[j]=null
 hand=null;save();if(panel)menu(panel)
}
function groundItems(dt){
 for(let d of [...S.drops]){
 let o=dropped.get(d)
 if(!o){o=new T.Group();dropped.set(d,o);scene.add(o)
 part(o,'',0xa67b4a,0,0,0,.22,.19,.22);part(o,'',0xffdb88,0,0,0,.05,.2,.23);part(o,'',0xffdb88,0,0,0,.23,.2,.05);o.age=0}
 o.age+=dt;o.rotation.y+=dt*2;o.position.set(d.x,ground(d.x,d.z,I)+.25+.05*sin(time*3)+.6*max(0,1-o.age*2),d.z)
 if(o.age>1.6&&distTo(d)<.92&&give(d.n,d.v)){
 scene.remove(o);dropped.delete(d);S.drops.splice(S.drops.indexOf(d),1);notify(d.n+' ＋'+d.v);sound(1)}
 }
}
function swapOff(i){
 let a=grid(S.bag),t=a[i],old=S.off
 if(!t&&!old)return
 if(old)S.bag[old.n]=(S.bag[old.n]||0)+old.v
 if(t)S.bag[t.n]-=t.v
 a[i]=old||null;S.off=t;hand=null;save();lastHot='';if(panel)menu(panel);else notify('左手　'+(t?.n||'空き'))
}
function hotSwap(i,j){
 if(i===j)return
 let [a,u]=access(i),[b,v]=access(j)
 if(a===b)[a.cells[u],a.cells[v]]=[b.cells[v],a.cells[u]]
 else if(a.cells[u]?.n===b.cells[v]?.n&&a.cells[u]){
 let x=a.cells[u],y=b.cells[v];a.items[x.n]+=y.v-x.v;S.bag[x.n]+=x.v-y.v;[a.cells[u],b.cells[v]]=[y,x]
 }else if(a.cells[u])moveCell(i,j);else moveCell(j,i)
 hand=null;save();menu(panel)
}
function keydown(e){
 let c=e.code
 if(e.metaKey||e.altKey||!S)return
 if(/^(F1|F2|F3|F5|F11|Space|Tab|Arrow.*|Control.*)$/.test(c)||e.ctrlKey)e.preventDefault?.()
 if(e.repeat)return
 audio()
 if(c=='F11')return action('KeyF')
 if(panel){
 if(c=='Escape'||c=='KeyE'&&['Tab','Q','C','store','edit'].includes(panel))return input('Escape')
 if(['Tab','store'].includes(panel)&&hover!=null){
 if(/^Digit[1-9]$/.test(c))return hotSwap(hover,+c.at(-1)-1)
 if(c=='KeyQ')return dropStack(hover,e.ctrlKey)
 if(c=='KeyF'&&hover<36)return swapOff(hover)}
 if(['KeyC','KeyK','KeyM','KeyP'].includes(c))action(c=='KeyK'?'KeyQ':c)
 return}
 keys[c]=true
 if(c=='KeyW'){let t=performance.now();sprint=t-lastW<300;lastW=t}
 if(c=='F2'){renderer.render(scene,cam);let a=document.createElement('a');a.href=world.toDataURL();a.download='Forest-'+Date.now()+'.png';a.click();return}
 if(c=='F3'){debug=!debug;return}
 if(c=='F5')return action('KeyV')
 if(c=='F1')return action('KeyH')
 if(plan){if(c=='KeyK')cancel();else if(c=='KeyE'){cancel();menu('Tab')}else if(c!='KeyQ')input(c);return}
 if(c=='KeyQ')return dropStack(S.active||0,e.ctrlKey)
 if(c=='KeyF')return swapOff(S.active||0)
 if(c=='KeyE')return menu('Tab')
 if(c=='KeyK')return menu('Q')
 if(!['Tab','KeyH','KeyV','KeyX'].includes(c))action(c)
}
function useMouse(button){
 if(plan){if(button==2)place();else if(!button)cancel();return}
 let t=grid(S.bag)[S.active||0]
 if(button==1){
 let n=target(true)?.item
 if(!n)return
 let i=S.cells.findIndex(x=>x?.n===n)
 if(i<0)return notify('手持ちに '+n+' がありません')
 if(i<9)selectHot(i);else{let j=S.active||0;[S.cells[i],S.cells[j]]=[S.cells[j],S.cells[i]]}return}
 if(button==0){keys.attack=true;let r=target(true);if(r&&!job)r.fn();return}
 let u=target(false)
 if(u&&!keys.ShiftLeft&&!keys.ShiftRight)return u.fn()
 if(t?.n=='携帯ランタン'||S.off?.n=='携帯ランタン')return input('KeyL')
 if(t?.n=='板材'&&!reason(10))return startPlan(10)
 if(u)u.fn()
}
function lockMouse(){
 if(panel||document.pointerLockElement||!world.requestPointerLock)return
 try{world.requestPointerLock()?.catch(()=>{})}catch{}
}

function events(){
 for(let [id,code] of [['camera','KeyV'],['map','KeyM'],['sound','KeyN'],['wide','KeyF']])$(id).onclick=e=>{action(code);audio();e.target.closest('button').blur()}
 addEventListener('keydown',keydown)
 addEventListener('keyup',e=>{delete keys[e.code];if(e.code=='KeyW')sprint=false})
 addEventListener('blur',()=>{drag=null;keys={};sprint=false;ambient.pause()})
 world.addEventListener('mousedown',e=>{audio();if(panel)return;e.preventDefault()
 if(!document.pointerLockElement){drag=[e.clientX,e.clientY];moved=false;if(!e.button)lockMouse()}
 useMouse(e.button)})
 addEventListener('mousemove',e=>{
 if(map||panel)return
 if(document.pointerLockElement===world)look(e.movementX,e.movementY)
 else if(drag){let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(abs(dx)+abs(dy)>0)moved=true;look(dx,dy);drag=[e.clientX,e.clientY]}})
 addEventListener('mouseup',e=>{if(!e.button)keys.attack=false;drag=null})
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){grab=true;drag=null}
 else if(grab){grab=false;if(!panel){if(plan)cancel();else menu('Esc')}}})
 world.oncontextmenu=e=>e.preventDefault()
 world.onwheel=e=>{e.preventDefault?.();if(panel)return;if(plan)return rotatePlan(Math.sign(e.deltaY));selectHot(((S.active||0)+Math.sign(e.deltaY)+9)%9)}
}
function simulate(dt){
 let k=n=>keys[n]?1:0
 look((k('ArrowRight')-k('ArrowLeft'))*dt*565,(k('ArrowDown')-k('ArrowUp'))*dt*437)
 let up=k('KeyW')-k('KeyS')-padY,r=k('KeyD')-k('KeyA')+padX,f=hypot(up,r),sneak=k('ShiftLeft')||k('ShiftRight'),run=!sneak&&(padRun||up>0&&(k('ControlLeft')||k('ControlRight')||sprint))
 let vx=(r*cos(p.yaw)-up*sin(p.yaw))/(f||1),vz=(-r*sin(p.yaw)-up*cos(p.yaw))/(f||1)
 let x=p.x,z=p.z
 for(let d of I.doors)if(d.open!==d.target){
 d.open=clamp(d.open+Math.sign(d.target-d.open)*dt*2.23,0,1);d.obj.rotation.y=d.base-1.62*d.open;I.blocks[d.id]=doorBounds(d)
 renderer.shadowMap.needsUpdate=true}
 if(f>0&&gesture){gesture=false;dance.stop()}
 if(!gesture&&!job)p.face+=atan2(sin(p.yaw+PI-p.face),cos(p.yaw+PI-p.face))*(1-Math.exp(-dt*22))
 let v=sneak?1.28:run?5.61:4.31
 if(f>0){
 p.x+=vx*v*dt;p.z+=vz*v*dt}
 collision(p,I.blocks)
 let terrain=ground(p.x,p.z,I)
 crouch+=(Number(!!sneak)-crouch)*min(1,dt*15)
 if(!jump&&k('Space'))vy=8.65
 vy-=30*dt;jump=max(0,jump+vy*dt)
 if(!jump)vy=0
 if(I.floors.some(f=>inside(p.x,p.z,f,.015))&&jump>.25){jump=.25;vy=min(0,vy)}
 p.y+= (terrain-p.y)*(1-Math.exp(-24*dt))
 let d=hypot(p.x-x,p.z-z),l=d/(dt||1)
 walking+=(min(1,l/.92)-walking)*(1-Math.exp(-14*dt))
 running+=((run&&f?1:0)-running)*(1-Math.exp(-10*dt))
 phase+=d*PI/(.709+.305*running)
 if(Math.floor(phase/PI)!==steps){steps=Math.floor(phase/PI);sound(terrain>height(p.x,p.z)+.033?1:0)}
}
function frame(now){
 controls(now)
 if(!map&&(!panel||panel=="title"&&!ct)&&!document.hidden){
 let dt=clamp((now-(ct??now-17))*.001,0,.1);time+=dt;tick(dt)
 let n=max(1,Math.ceil(dt*80));for(let i=0;i<n;i++)simulate(dt/n)
 let room=I.floors.find(f=>inside(p.x,p.z,f,.018))?.[6]??-1
 let duck=max(crouch,room==4?clamp((distTo(tent())-.8)*.82,0,1):0)
 let dist=findCam(front?{...p,yaw:p.yaw+PI,pitch:-p.pitch}:p,I,zoom)
 follow=min(dist,follow+dt*4.3)
 let first=fps||follow<1.08||room>=0&&(room<2||room==4)
 axeFP.visible=first&&held.visible;axeFP.position.set(.282-.129*stroke,-.284-.043*stroke,-.487);axeFP.rotation.set(-.48-stroke*1.27,.2,.17)
 torch.visible=first&&lightHand.intensity>0;lantern.visible=!first&&lightHand.intensity>0;torch.position.set(-.32,-.215+.013*sin(phase*2),-.568);torch.rotation.z=.072*sin(time*3)
 lantern.rotation.x=PI;lantern.rotation.z=.19*sin(phase)
 man.visible=!first;man.position.set(p.x,p.y+jump,p.z);man.rotation.y=p.face
 if(gesture)mix.update(dt);else act(time,phase,walking,running,p.pitch,duck,motion,stroke)
 shadow.position.set(p.x,p.y+.018,p.z);shadow.visible=man.visible
 cam.rotation.order='YXZ';cam.rotation.set(p.pitch,p.yaw,0,'YXZ')
 let h=first?1.58+.019*sin(phase*2)*walking-.41*duck:1.387
 cam.position.set(p.x,p.y+h+jump,p.z);if(!first){if(front)cam.rotation.set(-p.pitch,p.yaw+PI,0,'YXZ');cam.translateZ(follow);if(!front&&follow>2.1){let offset=.575*clamp((follow-2.1)*1.39,0,1);cam.translateX(offset);if(I.blocks.some(b=>inside(cam.position.x,cam.position.z,b,.19)))cam.translateX(-offset)}}
 sky.position.copy(cam.position)
 if(img)img.offset.set(.026*sin(time*.871),time*.015)
 particles(time)
 let name=hypot(p.x,p.z)>10.56?'雑木林':'森の広場'
 let closest=1.6
 for(let [label,x,z,w,d,a] of I.sites){
 let [u,v]=point(p.x,p.z,[x,z,w,d,a]),q=hypot(max(0,abs(u)-w*.5),max(0,abs(v)-d*.5))
 if(q<closest){closest=q;name=label}}
 if(zone.textContent!==name)zone.textContent=name
 if(!hud.hidden)compass(p.yaw)
 $('mode').textContent=fps?'FPS':first?'TPS · 近接':front?'TPS · 正面':'TPS'
 let order=[...I.lights,...lights(),...Array(4).fill([500,500,1,0,0,1])].map(l=>[l,hypot(p.x-l[0],p.z-l[1])-l[5]*.48]).sort((a,b)=>a[1]-b[1])
 for(let i=0;i<lamps.length;i++){
 let [[x,z,y,c,inten,d],dd]=order[i],q=lamps[i];q.position.set(x,y,z);q.color.set(c);q.distance=d;q.intensity=inten*(y<1?1+.138*sin(time*17):1)*(day==2?1.37:1)}
 castActor(p,sun.position,quality===1&&man.visible&&room<0&&hypot(p.x,p.z)<8.4&&day!==2);if(quality===2)renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam)
 }
 ct=now;requestAnimationFrame(frame)
}
const orig=I,sites=orig.sites,labels=[...sites.map(x=>x[0]),'作業台','固定ランタン','収納箱','敷き道','ロープ','石斧','携帯ランタン','板材','金属板']
const dims=sites.map(x=>x.slice(3,5)).concat([[1.23,.69],[.36,.36],[.86,.54],[1,1]])
const cost=[{板材:28,金属板:8,石:10,ロープ:4},{板材:20,金属板:2,ロープ:3},{竹:6,金属くず:6,布:3,ロープ:2},{金属板:4,石:8,木材:4},{},{竹:12,布:4,ロープ:4},{板材:12,石:4,布:2},{木材:4,石:2,ロープ:1},{木材:1,金属くず:2,布:1},{木材:4,ロープ:1},{板材:1},{繊維:3},{枝:2,石:2,ロープ:1},{金属くず:2,布:1,ロープ:1},{木材:1},{金属くず:3}]
let tips=['復帰地点と記録用PC','板材の加工が効率化','毎朝、布を2枚回収','その夜の恐怖を半減','眠れる避難所','資材棚 36枠','翌朝から猫が危険を知らせる','周囲5mの収納と連携','半径3mの安全地帯','12枠の保管庫','草の生えない木道','草から撚る','細木・竹・切り株を採集','L で点灯・5秒間撃退','木材を加工','廃材を再利用']
let S,root,terrain,library,staticBlocks,things=[],panel='',plan=null,motion=0,stroke=0,job=null,focus,ghost,note,clock=0,route=[],nav=0,held,lightHand,flash=0,work=[],lastSave=0,markers=[],slot='nekoCamp3',warn=false,storage,guide=false
let distTo=(b,a=p)=>b?hypot(b.x-a.x,b.z-a.z):999,has=k=>S.b.find(b=>b.k==k),tent=()=>has(4),night=()=>S.t>=720,near=k=>S.b.filter(b=>b.k==k).sort((a,b)=>distTo(a)-distTo(b))[0],chase=()=>S.g?.mode=='追跡'
const local=(b,u,v)=>[b.x+cos(b.a)*u+sin(b.a)*v,b.z-sin(b.a)*u+cos(b.a)*v]
let group=()=>new T.Group(),cacheGeo={},cacheMat={}
function part(g,kind,c,x,y,z,w,h,d,rx=0,rz=0){
 let geo=cacheGeo[kind]??=(kind=='ball'?new T.SphereGeometry(1,12,9):kind=='pole'?new T.CylinderGeometry(.84,1,1,9):kind=='cone'?new T.ConeGeometry(1,1,8):new T.BoxGeometry(1,1,1))
 let mat=cacheMat[c]??=(typeof c=='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.82}))
 let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function make(k){
 let g=group(),wood=0x946037
 if(k<7){
 let names=[['Galvalume','Door_Cabin','LeanTo'],['ThreeTatami','Door_Shed'],['Kitchen'],['OutdoorBath'],['BellTent'],['Bamboo','Toranosuke'],['Nekotora']][k]
 let pivot=group();pivot.rotation.y=-sites[k][5];g.add(pivot)
 for(let n of names){let o=library.getObjectByName(n).clone();o.position.x-=sites[k][1];o.position.z-=sites[k][2];pivot.add(o)}
 }else if(k==8){
 part(g,'pole',wood,0,.73,0,.042,1.46,.042);part(g,'pole','#ffdf85',0,1.51,0,.097,.232,.097);part(g,'cone',0x343832,0,1.694,0,.164,.15,.164)
 }else if(k==10){for(let j=0;j<6;j++)part(g,'',wood,0,.027,j/6-.417,.995,.054,.155)}
 else{let [w,d]=dims[k]
 for(let a of [-1,1])for(let b of [-1,1])part(g,'',0x5c4029,a*w*.419,.36,b*d*.39,.079,.72,.079)
 for(let j=0;j<5;j++)part(g,'',0xb37b47,0,.75,d*(j-2)/5,w,.085,d*.19)
 if(k==9){part(g,'',wood,0,.384,0,w*.95,.63,d*.92);part(g,'',0x232827,0,.658,d/2,.13,.169,.04)}
 else{part(g,'',0x554234,.32,.857,0,.31,.121,.26);part(g,'pole',0xcaae80,-.29,.849,.083,.045,.46,.045,0,1.57)}
 }return g}
function setup(lib){
 library=lib;I={blocks:[],contacts:[],doors:[],sites:[],floors:[],lights:[]}
 terrain=group();scene.add(terrain);nature(terrain,tex,I);staticBlocks=I.blocks.slice()
 root=group();scene.add(root);resources()
 lightHand=new T.PointLight(0xffc46a,0,7);scene.add(lightHand)
 held=group();part(held,'pole',0x976545,0,.23,0,.024,.64,.024);part(held,'',0x61666a,0,.49,.04,.077,.14,.19)
 man.getObjectByName('RightHand').add(held);held.rotation.x=1.23
 axeFP=held.clone();cam.add(axeFP);scene.add(cam)
 lantern=group()
 part(lantern,'pole',0x40362e,0,-.14,0,.067,.036,.067)
 part(lantern,'pole','#ffe5a1',0,-.052,0,.05,.153,.05)
 part(lantern,'cone',0x3f3833,0,.049,0,.074,.062,.074)
 for(let k of [-1,1])part(lantern,'pole',0x4b3729,.053*k,-.014,0,.005,.246,.005)
 torch=lantern.clone();cam.add(torch);man.getObjectByName("LeftHand").add(lantern)
 veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none';document.body?.append?.(veil)
 specter()
}
function sync(){
 root.clear();I.blocks=staticBlocks.slice();I.doors=[];I.sites=[];I.floors=[];I.lights=[];I.tent=tent()
 for(let f of fxs)scene.remove(f.o);fxs=[]
 for(let b of S.b){
 let k=b.k,g=make(k),[w,d]=dims[k],y=height(b.x,b.z),[,x,z,,,a]=sites[k]||['',0,0,0,0,0]
 g.position.set(b.x,y,b.z);g.rotation.y=b.a;root.add(g);bodies.set(b,g)
 let xy=(X,Z)=>local(b,...point(X,Z,[x,z,w,d,a]))
 I.sites.push([labels[k],b.x,b.z,w,d,b.a])
 let shadow=shadowAt(w*1.63,d*1.65,.61);shadow.position.set(b.x,y+.008,b.z);shadow.rotation.order='YXZ';shadow.rotation.y=b.a;root.add(shadow)
 if(k<7){
 let [lo,hi]=[[0,13],[13,18],[18,26],[26,28],[28,42],[42,47],[47,52]][k]
 for(let [X,Z,W,D,A,H] of orig.blocks.slice(lo,hi))I.blocks.push([...xy(X,Z),W,D,A+b.a-a,H])
 let f=orig.floors[[0,1,2,-1,3,4,-1][k]]
 if(f)I.floors.push([b.x,b.z,f[2],f[3],b.a,f[5]+y,k])
 if(k<2){
 let t=orig.doors[k],obj=g.getObjectByName(t.n),[u,v]=xy(t.x,t.z)
 let D={...t,x:u,z:v,a:b.a,obj,base:t.a,open:b.open||0,target:b.open||0,id:I.blocks.length,b}
 obj.rotation.y=D.base-1.62*D.open;I.doors.push(D);I.blocks.push(doorBounds(D))}
 orig.lights.forEach(([X,Z,Y,...l],i)=>{if([0,0,0,0,0,1,3,4,5,6][i]==k)I.lights.push([...xy(X,Z),Y+y,...l])})
 orig.effects.forEach(([X,Z,Y,t],j)=>{if((j?3:0)!=k)return;let [x,z]=xy(X,Z);for(let i=0;i<10;i++){let o=new T.Sprite(new T.SpriteMaterial({map:stamp,transparent:true,depthWrite:false,color:t=='fire'?0xff9222:0xffffff}));scene.add(o);fxs.push({o,x,z,y:Y+y,i,t})}})
 }else if(k==10)I.floors.push([b.x,b.z,w,d,b.a,.054+y,k])
 else I.blocks.push([b.x,b.z,w,d,b.a,k==8?1.8:.8])
 }
 for(let r of things){
 let id=r.id,wait=S.gone[id]>S.day
 r.stump=r.k==5&&wait&&!S.cut[id]
 r.o.visible=(!wait||r.stump)&&!S.cut[id]&&!S.b.some(b=>covers(b,r,.04))
 r.o.scale.y=r.stump?.068:1
 if(r.o.visible&&r.k>=5)I.blocks.push([r.x,r.z,.25,.25,0,r.stump?.21:3])
 }
 batchResources();collision(p,I.blocks);renderer.shadowMap.needsUpdate=true;route=[];nav=0
}
let axeFP,torch,lantern,veil;let batches=[]
function batchResources(){
 for(let m of batches){scene.remove(m);m.dispose()}batches=[]
 let sets={}
 for(let r of things)if(r.o.visible){
 r.o.updateMatrixWorld(true)
 for(let o of r.o.children)if(o.visible){let id=o.geometry.uuid+o.material.uuid
 ;(sets[id]??=[]).push(o)}}
 for(let arr of Object.values(sets)){
 let o=arr[0],m=new T.InstancedMesh(o.geometry,o.material,arr.length)
 arr.forEach((v,i)=>m.setMatrixAt(i,v.matrixWorld));m.castShadow=m.receiveShadow=true
 scene.add(m);batches.push(m)}
}
const bodies=new WeakMap()
function lights(){return night()?S.b.filter(b=>b.k==8).map(b=>[b.x,b.z,1.54,0xffbc58,9,6]):[]}
const names=['枝','石','繊維','布','金属くず','木材','竹']
function resources(){
 let seed=1234567,rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 for(let i=0;i<210;i++){
 let k=i%7,a=i*2.4,d=i<28?2.8+i*.17:7+rand()*13,x=sin(a)*d,z=cos(a)*d
 if(i==0){x=1.77;z=.12}
 if(i<28&&k>=5){x=-3-i*.123;z=sin(i)*4}
 if(hypot(x-4.6,z+1.34)<3.21||things.some(r=>hypot(x-r.x,z-r.z)<.63)||staticBlocks.some(b=>inside(x,z,b,.44))){if(i<28){x=-.9-i*.21;z=5.76-i%3*.87}else continue}
 if(i<28){
 let xy=[ [1.72,.16],[1.9,1.44],[.96,2.39],[3.72,2.5],[.12,-1.67],[-1.64,-2.86],[-1.85,4.41],
 [3.42,3.68],[.62,-3.31],[-1.4,1.87],[7,-4.86],[3.26,-5.21],[2.46,-5.49],[-4.08,4.94],
 [5.36,2.69],[7.92,-1.12],[6.8,1.74],[-2.63,-2.77],[1.12,4.9],[-2.18,-5.69],[-5.7,-1.67],
 [4.34,-4.86],[2.04,5.31],[2.75,-4.5],[7.32,2.48],[5.75,4.01],[-5.61,3.22],[.35,-5.57] ][i];[x,z]=xy
 }else if(i<128&&i%3==0){
 let angle=[2,0,0,1.57,0,-1.57,3.14][k]+sin(i)*.63
 x=d*sin(angle);z=d*cos(angle)
 if(staticBlocks.some(b=>inside(x,z,b,.4))||things.some(t=>hypot(t.x-x,t.z-z)<.76))continue
 }
 let o=group();o.position.set(x,height(x,z),z);o.rotation.y=a;o.updateMatrixWorld()
 if(k==0){for(let j=0;j<3;j++)part(o,'pole',0xb47f4b,j*.04,.047+j*.013,j*.08,.026,.674,.025,1.54,j*.21)}
 if(k==1)for(let j=0;j<3;j++)part(o,'ball',0x878578,j*.13,.066,j*.045,.113,.11,.141)
 if(k==2)for(let j=0;j<24;j++)part(o,'cone',j%3?0xb9be64:0x769440,sin(j)*.13,.206,cos(j)*.13,.032,.39+.15*sin(j*7),.019,cos(j)*.65,-sin(j)*.65)
 if(k==3)for(let j=0;j<3;j++)part(o,'',0xc6b494,0,.037+j*.048,0,.353,.055,.233,0,.07).rotation.y=.23*j
 if(k==4)for(let j=0;j<3;j++)part(o,'',j?0xb0633a:0x9ba09c,j*.06,.067+j*.041,0,.372,.047,.248,.16,.14).rotation.y=j*.52
 if(k>=5){
 let bamboo=k==6
 for(let j=0;j<(bamboo?3:1);j++){let xx=(j-1)*.11*(bamboo?1:0)
 let trunk=part(o,'pole',bamboo?0x728134:0x986b43,xx,1.71,0,bamboo?.047:.142,3.54,bamboo?.047:.142)
 if(!bamboo){cacheMat[0x986b43].map=tex.oak;cacheMat[0x986b43].color.setRGB(1.45,1.21,1)}
 else for(let m=1;m<8;m++)part(o,'pole',0xb5ae64,xx,m*.43,0,.052,.04,.052)}
 let tuft=part(o,'',0x9daa55,0,3,0,1,1,1);tuft.visible=false
 let mat=cacheMat.leaves??=new T.MeshLambertMaterial({map:tex.ash,alphaTest:.34,side:T.DoubleSide})
 for(let j=0;j<13;j++){
 let ang=j*2.4,l=bamboo?.55:1.04,h=1.51+j*.152
 let leaf=new T.Mesh(cacheGeo.pl??=new T.PlaneGeometry(1,1),mat);leaf.position.set(sin(ang)*l*.48,h+.38,cos(ang)*l*.48);leaf.scale.set(l*1.62,l*1.67,1);leaf.rotation.order='YXZ';leaf.rotation.set(.78,ang,0);leaf.castShadow=true;o.add(leaf)
 part(o,'pole',bamboo?0x77803b:0x81593a,sin(ang)*l*.22,h+.13,cos(ang)*l*.22,.019,l*.63,.019,.89).rotation.order='YXZ';o.children.at(-1).rotation.y=ang
 }}
 let star=part(scene,'ball','#ffe5a1',0,k>=5?1:.42,0,.025,.046,.025)
 star.position.x=x;star.position.z=z;things.push({id:i,k,x,z,o,star})
 }}

function fresh(){return {fps:true,v:1,day:1,t:0,bag:{},b:[{k:4,x:4.603,z:-1.34,a:-1.12}],cut:{},gone:{},fear:0,mode:0,notes:0,cool:0,spawn:740,pos:{x:.57,z:.61,yaw:-1.12,pitch:-.148}}}
function restore(s){
 cancel();if(gesture){dance.stop();gesture=false}
 for(let f of work)if(f.fall)scene.remove(f.g);work=[]
 if(!s.b.some(b=>b.k==4))s.home=true
 if(s.mute)ambient.pause()
 clearDrops();jump=vy=crouch=0;sprint=false;front=!!s.front;s.drops??=[];S=s;Object.assign(p,S.pos,{y:0});p.face=p.yaw+PI;fps=!!S.fps;quality=S.q??1;mute=!!S.mute;size();sync();p.y=ground(p.x,p.z,I);job=plan=null;day=-1;flash=0
}
function valid(s){return s?.v===1&&s.b.some(b=>[4,0].includes(b.k))&&s.b.every(b=>dims[b.k]&&[b.x,b.z,b.a].every(Number.isFinite))&&s.bag&&s.gone&&s.cut&&s.pos&&Number.isFinite(s.t)&&Number.isFinite(s.day)&&s.t>=0&&s.t<960&&[0,1,2].includes(s.mode)}
function read(k){try{let s=JSON.parse(localStorage.getItem(k));if(valid(s))return s}catch{}}
function save(){
 Object.assign(S,{pos:{...p},fps,front,q:quality,mute})
 try{let old=read(slot);if(old)localStorage.setItem(slot+'bak',JSON.stringify(old));localStorage.setItem(slot,JSON.stringify(S))}catch{if(!warn)notify('自動保存不可　Esc から保存ファイルを出力してください');warn=true}
 lastSave=time;return JSON.stringify(S)
}
function boot(){try{localStorage.getItem(slot)}catch{warn=true}restore(read(slot)||read(slot+'bak')||fresh());menu('title')}
function slots(m){return Object.entries(m).reduce((a,[k,n])=>a+Math.ceil(n/limit(k)),0)}
function fits(m,k,n,cap=36){return slots({...m,[k]:(m[k]||0)+n})<=cap}
function give(k,n,m=S.bag,cap=36){if(!fits(m,k,n,cap))return false;m[k]=(m[k]||0)+n;return true}
let bench=()=>[7,1].map(near).find(b=>b&&distTo(b)<(b.k==7?2:2.45))
function pools(){let a=bench();return [S.bag,...S.b.filter(b=>b.items&&a&&distTo(b,a)<=5).map(b=>b.items)]}
let count=k=>pools().reduce((n,m)=>n+(m[k]||0),0)
function reason(k){
 if(k<7&&has(k))return '建築済み'
 if([12,13].includes(k)&&(S.bag[labels[k]]||S.off?.n===labels[k]))return '所持済み'
 if(k==4)return S.packed?'':'設置済み'
 return Object.entries(cost[k]).some(([i,v])=>count(i)<v)?'素材不足':''
}
function pay(k,source=pools()){for(let [i,v] of Object.entries(cost[k]))for(let m of source){let n=min(m[i]||0,v);if(n)m[i]-=n;v-=n}}
import {icons} from './icons.js'
let chosen=11,blueprint=7,hand=null,dragIndex=null,lastHot='',only=false
const idOf=n=>labels.includes(n)?labels.indexOf(n):16+names.indexOf(n)
const ico=n=>icons[typeof n=='number'?n:idOf(n)]||'◇'
const unique=n=>n=='石斧'||n=='携帯ランタン'
const limit=n=>unique(n)?1:30
function grid(m){
 let side=m===S.bag?S:storage,N=side===S?36:side.k==5?36:12
 let arr=side.cells??=[],rem={...m},next=Array(N).fill(null)
 for(let j=0;j<N;j++){let t=arr[j];if(t&&rem[t.n]>0){let v=min(rem[t.n],limit(t.n),t.v);if(v>0){next[j]={n:t.n,v};rem[t.n]-=v}}}
 for(let [n,v] of Object.entries(rem)){
 for(let t of next)if(v>0&&t?.n===n){let a=min(limit(n)-t.v,v);v-=a;t.v+=a}
 while(v>0){let i=next.indexOf(null);if(i<0){if(arr.length&&slots(m)<=N){side.cells=[];return grid(m)}break}next[i]={n,v:min(limit(n),v)};v-=next[i].v}
 }
 return side.cells=next
}
function access(i){let side=i<36?S:storage;return [side,i%36]}
function moveCell(i,j,amt=Infinity){
 if(i===j)return
 let [a,u]=access(i),[b,v]=access(j),x=a.cells[u],y=b.cells[v]
 if(!x||y&&x.n!=y.n&&amt!=Infinity)return
 if(!y||x.n==y.n){
 let n=min(x.v,amt,limit(x.n)-(y?.v||0));if(!n)return
 b.cells[v]={n:x.n,v:(y?.v||0)+n};x.v-=n;if(!x.v)a.cells[u]=null
 }else [a.cells[u],b.cells[v]]=[y,x]
 for(let t of new Set([a,b])){let m=t==S?S.bag:t.items;for(let k in m)m[k]=0;for(let e of t.cells)if(e)m[e.n]=(m[e.n]||0)+e.v}
}
let clickTime=-1000,clickIndex=-1
function clickSlot(i,e={}){
 let [a,u]=access(i),x=a.cells[u]
 let now=performance.now(),double=hand===i&&clickIndex===i&&now-clickTime<320&&!e.shiftKey&&!e.one&&x
 clickTime=now;clickIndex=e.one?-1:i
 if(double){
 for(let j=0;j<(panel=='store'?36+storage.cells.length:36);j++){
 let [side,v]=access(j);if(side.cells[v]?.n===x.n)moveCell(j,i)}
 hand=null
 }else if(e.shiftKey&&panel=='Tab'&&x){
 let lo=i<9?9:0,hi=i<9?36:9
 for(let empty of [false,true])for(let j=lo;j<hi;j++){let c=S.cells[j];if(empty?!c:c?.n===x.n)moveCell(i,j)}
 hand=null
 }else if(e.shiftKey&&panel=='store'&&x){
 let dest=i<36?storage:S,off=i<36?36:0
 for(let empty of [false,true])dest.cells.forEach((c,j)=>{if(empty?!c:c?.n===x.n)moveCell(i,j+off)})
 hand=null
 }else if(hand!=null){let from=access(hand)[0].cells[hand%36],before=from?.v||0;moveCell(hand,i,e.one?1:portion);portion-=before-(from?.v||0);if(!e.one||portion<=0||!access(hand)[0].cells[hand%36])hand=null}
 else if(x){hand=i;portion=e.one?Math.ceil(x.v/2):Infinity}
 save();menu(panel)
}
function cell(t,i,bar=false){
 let name=t?.n||'',s='<span class="qty">'+(t&&!unique(name)?t.v:'')+'</span>'+(i<9?'<i>'+(i+1)+'</i>':'')+(t?ico(name):'')
 let cls='cell '+(!bar&&hand===i?'picked':i===(S.active||0)?'equipped':'')
 return '<button data-cell="'+i+'" title="'+clean(name).replace(/"/g,'')+'" class="'+cls+'" '+(bar?'':'draggable="'+!!t+'" data-i="'+(callbacks.push(e=>clickSlot(i,e))-1)+'"')+'>'+s+'</button>'
}
function hotbar(){
 let key=JSON.stringify([S.active,S.off,S.bag,S.cells]);if(lastHot===key)return
 let arr=grid(S.bag);$('belt').innerHTML=(S.off?'<div class="leftHand">'+cell(S.off,72,true)+'</div>':'')+arr.slice(0,9).map((t,i)=>cell(t,i,true)).join('');lastHot=JSON.stringify([S.active,S.off,S.bag,arr])
}
function selectHot(i){
 S.active=i;let t=grid(S.bag)[i];if(t)notify(t.n+'　× '+t.v+(t.n=='携帯ランタン'?'　L 点灯':''))
}
function inventory(store){
 let a=grid(S.bag)
 let h='<div class="pack">'+btn('左手　F　'+(S.off?clean(S.off.n)+' × '+S.off.v:'空き'),()=>swapOff(S.active||0))+'<br>'+(store?'<small>収納　Shift＋クリックで移動</small><div class="cells '+(storage.k==9?'six':'')+'">'+grid(storage.items).map((t,i)=>cell(t,i+36)).join('')+'</div>':'')
 h+='<small>リュック　'+a.filter(Boolean).length+' / 36</small><div class="cells">'+a.slice(9).map((t,i)=>cell(t,i+9)).join('')+'</div><small>手元の道具　1 〜 9</small><div class="cells belt">'+a.slice(0,9).map((t,i)=>cell(t,i)).join('')+'</div>'
 let item=hand!=null?access(hand)[0].cells[hand%36]:null
 h+='<div class="desc">'+(item?ico(item.n)+'<b>'+clean(item.n)+' × '+min(portion,item.v)+'</b>　'+(tips[idOf(item.n)]||'素材'):'マスをクリックして移動元を選択。ドラッグで入れ替え。')+'</div>'
 h+='<small>右クリック 半分取る・1個置く　 Shift＋クリック 速く移動　 数字 入れ替え</small><hr>'+btn('まとめて整理',()=>{S.cells=[];if(store)storage.cells=[];hand=null;menu(panel);save()})+btn('クラフト　C',()=>menu('C'),'go')+btn('建築　K',()=>menu('Q'))
 return h+'</div>'
}
function bindSlots(box){
 const idx=e=>e.target.closest('[data-cell]')?.dataset.cell
 box.onmouseover=e=>hover=idx(e)==null?null:+idx(e)
 box.onmouseleave=()=>hover=null
 box.ondragstart=e=>{if(idx(e)==null)return;dragIndex=+idx(e);e.dataTransfer.setData('text/plain',String(dragIndex))}
 box.ondragover=e=>{if(idx(e)!=null)e.preventDefault()}
 box.ondrop=e=>{e.preventDefault();if(idx(e)!=null&&dragIndex!=null){hand=dragIndex;portion=Infinity;clickSlot(+idx(e))}dragIndex=null}
 box.ondragend=()=>dragIndex=null
 box.oncontextmenu=e=>{if(idx(e)!=null){e.preventDefault();clickSlot(+idx(e),{one:true})}}
}
function yields(k){return k==14?(has(1)?3:2):1}
function possible(k){
 if(reason(k))return 0
 if(k<11||unique(labels[k]))return 1
 return min(...Object.entries(cost[k]).map(([n,v])=>Math.floor(count(n)/v)))
}
function trial(k,n){
 let bags=pools().map(x=>({...x}))
 for(let [i,v] of Object.entries(cost[k])){let remaining=n*v;for(let m of bags){let a=min(m[i]||0,remaining);if(a)m[i]-=a;remaining-=a}if(remaining)return null}
 return give(labels[k],yields(k)*n,bags[0])?bags:null
}
function batch(k){let n=possible(k);while(n&&!trial(k,n))n--;return n}
function craft(k,n=1){
 let r=reason(k);if(r)return notify(r)
 if(k<11)return startPlan(k)
 if(n<1||n>possible(k))return
 let result=trial(k,n);if(!result)return notify('荷物の空きを確保してください')
 let list=pools();result.forEach((m,i)=>Object.assign(list[i],m))
 chosen=k;sound(1);notify(labels[k]+' ＋'+n*yields(k));save();menu('C')
}
function recipes(build){
 let q=build?'Q':'C',all=build?[7,8,9,10,5,2,1,0,6,3,4]:[11,12,13,14,15]
 let list=only?all.filter(k=>build?!reason(k):batch(k)>0):all
 let k=build?blueprint:chosen;if(!list.includes(k))k=list[0]
 let h='<div class="tabs">'+btn('リュック',()=>menu('Tab'))+btn('クラフト',()=>menu('C'),build?'':'lit')+btn('建築',()=>menu('Q'),build?'lit':'')+btn('移設・解体',()=>menu('edit'))+btn(only?'✓ 製作可能のみ':'すべて表示中',()=>{only=!only;menu(q)},'filter')+'</div>'
 if(k==null)return h+'<p>今作れるものはありません。フィルターを解除すると必要素材を確認できます。</p>'
 h+='<div class="bench"><div class="catalog">'+list.map(i=>btn(ico(i)+'<span>'+labels[i]+'</span><small>'+(reason(i)?'—':'✓')+'</small>',()=>{if(build)blueprint=i;else chosen=i;menu(q)},i==k?'lit':'')).join('')+'</div>'
 let r=reason(k),n=build?1:batch(k)
 h+='<section class="detail"><div class="result">'+ico(k)+'<div><small>'+(build?'建築プレビュー':'完成品')+'</small><h2>'+labels[k]+(yields(k)>1?' × '+yields(k):'')+'</h2>'+tips[k]+'</div></div><hr><small>必要素材　／　所持数</small>'
 for(let [m,v] of Object.entries(cost[k])){
 let a=count(m)
 h+='<div class="need">'+ico(m)+'<b>'+m+' × '+v+'</b><span class="'+(a<v?'lack':'')+'">'+a+' 個　'+(a<v?'あと '+(v-a):'✓')+'</span></div>'}
 h+='<hr>'+btn(r||(!n?'空きが不足':build?'配置する':'1回作る'),()=>craft(k),'go',!!r||!n)
 if(!build&&!unique(labels[k]))h+=btn('最大 '+n*yields(k)+' 個',()=>craft(k,n),'',!n)
 return h+'<p>'+(bench()?'手持ち ＋ 作業台周辺の収納':'手持ちの材料から自動で消費')+'</p></section></div>'
}
function covers(b,r,e=0){let [w,d]=dims[b.k];return inside(r.x,r.z,[b.x,b.z,w,d,b.a],e)||b.k==0&&inside(r.x,r.z,[...local(b,-1.895,-1.03),2.06,2.29,b.a],e)}
function limits(b){let [w,d]=dims[b.k],out=[[b.x,b.z,w,d,b.a]]
 if(b.k==0)out.push([...local(b,-1.895,-1.03),2.06,2.29,b.a])
 if(b.k==4)out[0][2]=out[0][3]=5.17
 if([0,1,4,5].includes(b.k))out.push([...local(b,b.k==1?-.8:b.k==0?-.28:0,d/2+.6),1,1.2,b.a])
 return out}
function overlap(a,b){return [a[4],a[4]+PI/2,b[4],b[4]+PI/2].every(t=>abs((a[0]-b[0])*cos(t)-(a[1]-b[1])*sin(t))< [a,b].reduce((n,q)=>n+(abs(cos(q[4]-t))*q[2]+abs(sin(q[4]-t))*q[3])/2,0)-.006)}
function illegal(b,old){
 let h=height(b.x,b.z)
 for(let t of limits(b)){
 let [x,z,w,d,a]=t
 if(inside(p.x,p.z,t,.22)&&b.k!=10)return '少し離れてください'
 if(S.b.some(j=>j!=old&&limits(j).some(q=>overlap(q,t))))return '建物または入口と重なります'
 if(staticBlocks.some(q=>overlap(q,t))||things.some(r=>r.o.visible&&r.k>=5&&inside(r.x,r.z,t,.19)))return '木・竹・岩を避けてください'
 let levels=[h]
 for(let u of [-1,1])for(let v of [-1,1]){let [X,Z]=local({x,z,a},w*u/2,d*v/2);if(hypot(X,Z)>16)return '外周は採集専用です';levels.push(height(X,Z))}
 if(max(...levels)-min(...levels)>.25)return '傾斜が急です'
 }return ''}
let ghostMat=new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
function startPlan(k,old){
 if(chase()||old&&night())return notify('安全な昼間に移設できます')
 closeMenu();let o=make(k);o.traverse(m=>{if(m.isMesh){m.material=ghostMat;m.castShadow=false}})
 let arrow=new T.ArrowHelper(V(0,0,1),V(0,.21,dims[k][1]/2),.85,0xffce60,.32,.29);o.add(arrow);scene.add(o)
 plan={k,o,old,source:pools(),a:old?.a??p.yaw,snap:false};preview()
}
function rotatePlan(n){plan.snap=false;plan.a+=PI*n/12;preview()}
function preview(){
 let {o,k,a,snap,old}=plan,r=1.07+dims[k][1]*.65+(k<7?1:0)
 let b={k,a,x:p.x-r*sin(p.yaw),z:p.z-r*cos(p.yaw)}
 if(snap&&k<7){let [,x,z,,,a]=sites[k];Object.assign(b,{x,z,a})}
 plan.b=b;plan.err=illegal(b,old);o.position.set(b.x,height(b.x,b.z),b.z);o.rotation.y=b.a;ghostMat.color.set(plan.err?0xff5435:0x7dffc1)
}
function cancel(){if(plan)scene.remove(plan.o);plan=null}
function place(){
 preview();if(plan.err||chase())return notify(plan.err||'追跡中です')
 let {old,b,k}=plan
 if(old&&night())return notify("移設は昼間のみです");if(old)Object.assign(old,b)
 else{if(!plan.source||Object.entries(cost[k]).some(([i,n])=>plan.source.reduce((a,m)=>a+(m[i]||0),0)<n))return notify("素材不足");pay(k,plan.source);if(k==4)S.packed=false;if(k==6)S.cat=S.day+1
 if(k==5||k==9)b.items={};S.b.push(b)}
 cancel();sync();save();sound(2);flash=0;work.push({g:bodies.get(old||b),t:0});notify(labels[k]+' を設置しました')
}
function remove(b){
 if(night()||chase())return notify('昼間に解体できます')
 if(b.items&&slots(b.items)||b.k==4&&!S.home||b.k==0&&(S.home||S.packed)||b.k==1&&has(0)||b.k==2&&has(3)||b.k==5&&has(6))return notify('収納・復帰先・関連施設を確認してください')
 let m={...S.bag};for(let [i,n] of Object.entries(cost[b.k]))if(!give(i,n,m))return notify('返却素材の空きが足りません')
 if(b.k==4)S.packed=true
 S.bag=m;S.b.splice(S.b.indexOf(b),1);sync();save();closeMenu()
}
function closeMenu(){hover=null;hand=null;panel='';$('shade').hidden=true;keys={};drag=null;hud.hidden=false;ct=performance.now();lockMouse()}
let callbacks=[]
function btn(t,f,c='',disabled=false){return '<button class="'+c+'" data-i="'+(callbacks.push(f)-1)+'" '+(disabled?'disabled':'')+'>'+t+'</button>'}
function clean(x){return String(x).replace(/[<>&]/g,'')}
function menu(q){
 if(panel!==q){hand=null;hover=null;dragIndex=null;only=false} panel=q;sprint=false;selected=q=="title"?0:1;keys={};job=null;drag=null;if(document.pointerLockElement){grab=false;document.exitPointerLock()}
 let box=$('book'),sh=$('shade');sh.hidden=false;hud.hidden=true;sh.className=q=='title'?'title':['Tab','C','Q','store'].includes(q)?'packUI':''
 callbacks=[];let out=q=='title'?'':btn('戻る　Esc',closeMenu,'close')
 out+='<small>ねこすけ物語　 /　 DAY '+S.day+'</small><h1>'+({title:'森の開拓日記',C:'クラフト',Q:'建築台帳',Tab:'所持品',Esc:'ひと休み',M:'森の地図',store:'資材の出し入れ',home:'母屋の設備',lore:'森に残された手紙',edit:'拠点の管理',new:'新しい暮らし',return:'翌朝まで休む'})[q]+'</h1>'
 if(q=='title'||q=='Esc'){
 if(q=='title')out+='<p>昼は木を集め、夜は灯りを頼りに。<br>テントひとつから始まる、千葉の森での暮らし。</p>'
 let exists=read(slot)||read(slot+'bak')
 out+=btn(q=='title'?exists?'つづきから　›':'森へ入る　›':'散策を続ける',()=>{closeMenu();save()},'go')+btn('怪異　'+['標準','控えめ','出現なし'][S.mode],()=>{S.mode=(S.mode+1)%3;if(S.mode==2)S.g=null;menu(q)})+'<br>'
 if(q=='Esc')out+='<p>WASD 移動　Space ジャンプ　Ctrl / W二度押し ダッシュ　Shift しゃがむ<br>左長押し 採集　右 使用・設置　中央 素材選択　ホイール / 1〜9 選択<br>E 所持品　F 左手交換　Q 捨てる　Ctrl＋Q 一括　F5 視点<br>F1 表示　F2 撮影　F3 座標　F11 全画面<br>C 製作　K 建築　M 地図　L 灯り　B ダンス　G 画質　N 消音</p>'+btn('翌朝、拠点へ戻る',()=>menu('return'))+btn('自動保存を出力',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([save()],{type:'application/json'}));a.download='Forest-Day'+S.day+'.json';a.click()})+btn('前の保存を復元',()=>{let s=read(slot+'bak');if(s){restore(s);closeMenu()}else notify('前の保存がありません')})
 out+=btn('保存ファイルを読む',()=>$('file').click())+(exists?btn('はじめから',()=>menu('new')):'')
 if(warn)out+='<p>自動保存不可。終了前に保存ファイルを出力してください。</p>'
 }else if(q=='return'||q=='new')out+=(q=='new'?'現在の進行を置き換えます。':'この日の探索を終えて帰還します。')+btn('決定',()=>{if(q=='new')restore(fresh());else dawn(true);closeMenu();save()})
 else if(q=='C'||q=='Q'){out+=recipes(q=='Q')
 }else if(q=='edit'){out+='昼のみ移設可能。解体はボタンを約1秒長押し。'
 S.b.forEach(b=>{out+='<hr>'+labels[b.k]+'　'+distTo(b).toFixed(1)+' m　'+btn('移設',()=>startPlan(b.k,b))+btn(b.k==4?'収納':'解体',()=>{},'hold'+S.b.indexOf(b))})
 }else if(q=='Tab'||q=='store'){out+=inventory(q=='store')
 }else if(q=='M')out+='<canvas id="atlas2" width="900" height="900"></canvas>クリックで目印を設定。右クリックで消去。'
 else if(q=='home')out+=btn(night()?'朝まで眠る':'夕方・夜まで休む',()=>{closeMenu();sleep()})+btn(S.home?'復帰先をテントに変更':'復帰先を母屋に変更',()=>{S.home=!S.home;save();menu('home')},'',!!S.packed)+btn('PC　記録 '+S.notes+'/3',()=>menu('lore'),'',S.notes<3)
 else if(q=='lore')out+='<p>一通目　森で迷ったら、二匹の鈴を探して。あの子たちは必ず家に帰る。</p><p>二通目　去年の台風で道が消えた。あの人はまだ、白い雨合羽で猫たちを探している。</p><p>三通目　今夜、灯りの先で二匹が鳴いた。ようやくあの人に、おかえりと言えた。</p>'
 box.onmouseover=box.onmouseleave=box.ondragstart=box.ondragover=box.ondrop=box.ondragend=box.oncontextmenu=null
 if(q=='Tab'||q=='store')bindSlots(box)
 let scroll=box.scrollTop;box.innerHTML=out;box.scrollTop=q=='store'?scroll:0
 box.onclick=e=>{let b=e.target.closest('button');if(b){audio();callbacks[b.dataset.i]?.(e)}}
 if(q=='edit')S.b.forEach((b,i)=>{let t=$('book').querySelector('.hold'+i),tm;t.onpointerdown=()=>tm=setTimeout(()=>{if(panel=='edit'&&t.isConnected)remove(b)},950);t.onpointerleave=t.onpointerup=t.onpointercancel=()=>clearTimeout(tm)})
 if(q=='M')drawMap()
}

function drawMap(){
 let c=$('atlas2'),g=c.getContext('2d');g.translate(450,450)
 function dot(x,z,r,t){g.beginPath();g.arc(x*18,z*18,r,0,PI*2);g.fillStyle=t;g.fill()}
 dot(0,0,412,'#384e3d');dot(0,0,177,'#6e774f')
 for(let [x,z] of staticBlocks)dot(x,z,5,'#25392e')
 g.font='bold 19px sans-serif';g.textAlign='center';g.fillStyle='white';g.fillText('北',0,-423)
 for(let b of S.b){dot(b.x,b.z,b.k<8?13:6,'#ffd996');if(b.k<8){g.strokeStyle='#15231b';g.lineWidth=5;g.strokeText(labels[b.k],b.x*18,b.z*18-18);g.fillStyle='white';g.fillText(labels[b.k],b.x*18,b.z*18-18)}}
 if(S.pin)dot(S.pin.x,S.pin.z,11,'#ff694b')
 dot(p.x,p.z,11,'#6aeaff');dot(p.x-sin(p.yaw),p.z-cos(p.yaw),5,'white')
 c.onclick=e=>{let b=c.getBoundingClientRect(),x=(e.clientX-b.x)/b.width*50-25,z=(e.clientY-b.y)/b.height*50-25;if(hypot(x,z)<22.7){S.pin={x,z};menu('M')}}
 c.oncontextmenu=e=>{e.preventDefault();S.pin=null;menu('M')}
}
let prevPad=[],padX=0,padY=0,padRun=0,padE=false,selected=0
function controls(now){
 let pad
 try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping=='standard')}catch{}
 padX=padY=padRun=0;padE=false
 if(!pad){prevPad=[];return}
 let btns=pad.buttons.map(b=>b.pressed),just=i=>btns[i]&&!prevPad[i],axis=i=>abs(pad.axes[i]||0)>.22?pad.axes[i]:0
 if(panel){
 let list=Array.from($('book').querySelectorAll('button:enabled'))
 if(just(12)||just(14))selected--;if(just(13)||just(15))selected++
 if(list.length){selected=(selected+list.length)%list.length;let b=list[selected]
 if(btns.some(Boolean))b.focus()
 if(just(0))b.click()}
 if(just(1)||just(9))input('Escape')
 }else{
 padX=axis(0);padY=axis(1);padRun=btns[7]?1:0;padE=btns[0]
 let scale=clamp((now-(ct||now))*.001,0,.08)*785;look(axis(2)*scale,axis(3)*scale)
 if(plan){if(just(0))place();else if(just(1))cancel();else if(just(4)||just(5))rotatePlan(just(4)?-1:1)}
 else for(let [i,k] of Object.entries({0:'KeyE',2:'KeyC',3:'KeyQ',4:'KeyV',5:'KeyL',8:'KeyM',9:'KeyP',12:'Tab'}))if(just(+i))action(k)
 }
 prevPad=btns
}
function input(code){
 let k=code.replace('Key','')
 if(panel&&['C','Q','Tab','store'].includes(panel)&&['C','Q','Tab'].includes(k)&&panel!=k){menu(k);return true}
 if(panel){if(panel!='title'&&(k=='Escape'||panel==k||k=='P'))closeMenu();return true}
 if(plan){if(k=='Escape'||k=='Q')cancel();else if(k=='BracketLeft'||k=='BracketRight')rotatePlan(k=='BracketLeft'?-1:1);else if(k=='R')plan.snap=!plan.snap;else if(k=='Enter')place();return true}
 if(['C','Q','Tab','M','Escape','P'].includes(k)){menu(k=='Escape'||k=='P'?'Esc':k);return true}
 if(/^Digit[1-9]$/.test(code)){selectHot(+code.slice(-1)-1);return true}
 if(k=='E'){if(gesture){gesture=false;dance.stop()}focus?.fn();return true}
 if(k=='B'&&chase())return true
 if(k=='L'){
 if(!S.bag.携帯ランタン&&S.off?.n!=='携帯ランタン')return notify('C で携帯ランタンを製作してください')
 S.on=!S.on;if(S.on&&S.cool<=0){S.cool=20;flash=5;notify('光の守り　5秒間')}sound(1);return true}
}
$('file').onchange=async e=>{try{let s=JSON.parse(await e.target.files[0].text());if(!valid(s))throw Error();restore(s);closeMenu();save()}catch{notify('読み込めない保存データです')}e.target.value=''}
addEventListener('pagehide',()=>{if(S&&panel!='title')save()})
function target(gather=null){
 let a=[],add=(o,label,fn,range=2,priority=0,item=null)=>{if(gather!=null&&!!item!==gather)return;let d=distTo(o),dot=-(sin(p.yaw)*(o.x-p.x)+cos(p.yaw)*(o.z-p.z))/(d||1)
 if(d<range&&(dot>.36||d<.82||priority))a.push({label,fn,item,score:d-.68*dot-priority})}
 let D=nearDoor();if(D)add({x:D.x+cos(D.a)*D.w/2,z:D.z-sin(D.a)*D.w/2},D.target?'扉を閉じる':'扉を開ける',openDoor,2,.46)
 for(let r of things)if(r.o.visible){
 let k=r.k,label=['枝を拾う','石を拾う','草を刈る','布を拾う','廃材を拾う',r.stump?'切り株を抜く':'細木を伐る','竹を伐る'][k],duration=[.21,.21,1,.21,.21,r.stump?2:3,2][k]
 add(r,label+(duration>1e-1&&duration>.3?'　長押し':''),()=>{
 if(k>=5&&!S.bag.石斧&&S.off?.n!=='石斧')return notify('C で石斧を製作してください')
 job={r,duration,t:0,label};p.face=atan2(r.x-p.x,r.z-p.z)
 },2,0,names[k])}
 for(let b of S.b){
 let k=b.k,insideRoom=covers(b,p,-.08)
 if(k==4&&insideRoom)add(p,night()?'朝まで眠る':S.t<600?'夕方まで休む':'夜まで休む',sleep,2,.36)
 if(k==0&&insideRoom)add(p,'母屋の設備を使う',()=>menu('home'),2,.32)
 if(k==7||k==1&&insideRoom)add(b,'作業台を使う',()=>menu('C'))
 if(b.items)add(b,'収納を開く',()=>{storage=b;menu('store')},2.4)
 if(k==2)add(b,'布を受け取る',()=>{if(S.wash==S.day||!give('布',2))return notify('本日回収済み、または満杯です');S.wash=S.day;save();notify('布 ＋2')})
 if(k==3)add(b,'風呂で休む',()=>{if(night())return notify('明るい時間に利用できます');S.bath=S.day;notify('今夜の恐怖上昇を半減');save()})
 }
 if(note.visible)add(note.position,'青い記録を拾う',()=>{S.notes++;S.found=S.day;save();notify('森の記録　'+S.notes+' / 3')},2,1)
 return a.sort((a,b)=>a.score-b.score)[0]
}
function sleep(){if(night())dawn(true);else{S.t=S.t<600?600:720;save();notify(S.t==600?'夕方まで休みました':'夜になりました')}}
function dawn(home=false){
 S.day++;S.t=0;S.fear=0;S.g=null;S.spawn=740;S.on=false;flash=0;S.cool=0
 if(home){let b=S.home?has(0):tent(),[x,z]=local(b,0,.59);Object.assign(p,{x,z,yaw:b.a+PI,pitch:-.13});p.y=ground(x,z,I)}
 sync();save();notify('第 '+S.day+' 日　朝になりました')
}
let chips=[]
function splinters(r){
 for(let i=0;i<11;i++){let o=part(scene,'',0xb4854c,r.x,r.o.position.y+.776,r.z,.019,.038,.063)
 chips.push({o,t:.55,v:V(sin(i*4)*1.28,.52+Math.random()*1.36,cos(i*4)*1.21)})}
}
function harvest(r){
 let k=r.k,m={...S.bag},n=r.stump?1:[2,2,3,1,2,4,3][k]
 if(!give(names[k],n,m)||k==5&&!r.stump&&!give('枝',2,m))return notify('荷物がいっぱいです')
 S.bag=m;if(r.stump)S.cut[r.id]=true
 S.gone[r.id]=S.day+(k==5?3:k==6?2:1)
 if(k>=5&&!r.stump){let g=r.o.clone();scene.add(g);work.push({g,t:0,fall:true})}
 notify(names[k]+' ＋'+n+(k==5&&n==4?'　枝 ＋2':''));sound(2);sync();save()
}
function specter(){
 ghost=group();scene.add(ghost)
 let cloth=new T.CylinderGeometry(.145,.44,1.46,32,16,true),mat=new T.MeshStandardMaterial({color:0xd1d6ce,emissive:0x333839,side:T.DoubleSide,transparent:true,opacity:.88})
 let col=[]
 for(let i=0;i<cloth.attributes.position.count;i++){let t=i%33/32*PI*2,v=.55+.18*sin(11*t)+.17*sin(t*7)+.19*cloth.attributes.position.getY(i);col.push(v,v,v)}
 cloth.setAttribute('color',new T.Float32BufferAttribute(col,3));mat.vertexColors=true
 let dress=new T.Mesh(cloth,mat);dress.position.y=.84;ghost.add(dress);ghost.userData.v=cloth.attributes.position.array.slice()
 part(ghost,'ball',0x252a2c,0,1.717,0,.205,.289,.198)
 for(let i of [-1,1]){part(ghost,'ball','#e1fffa',i*.074,1.729,.18,.019,.009,.014);part(ghost,'pole',0xc1c3c0,i*.306,1.117,0,.076,.96,.083,0,i*.316)}
 for(let j=2;j<20;j++)part(ghost,'pole',0x191a1a,sin(j*.299)*.19,1.481,cos(j*.299)*.164,.038,.74+.21*sin(j),.031,.128)
 note=group();scene.add(note);part(note,'','#8ffaff',0,0,0,.22,.264,.024);note.add(new T.PointLight(0x4cdfff,2,3))
}
function safe(o){
 return S.b.some(b=>b.k==8&&distTo(b,o)<3||b.k==4&&distTo(b,o)<1.97||b.k<2&&covers(b,o,-.06)&&!b.open)
}
function path(g){
 let queue=[[Math.round(g.x*2),Math.round(g.z*2),null]],seen=new Set(),best=queue[0],score=999
 let obstacles=I.blocks.filter(b=>b[5]>.4)
 for(let i=0;i<queue.length&&i<4700;i++){
 let q=queue[i],[a,b]=q,d=hypot(a/2-p.x,b/2-p.z)
 if(d<score){best=q;score=d}if(d<.51)break
 for(let [x,z] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
 let key=x*128+z;if(seen.has(key)||hypot(x,z)>46)continue;seen.add(key)
 if(!safe({x:x/2,z:z/2})&&!obstacles.some(o=>abs(x/2-o[0])<4&&abs(z/2-o[1])<4&&inside(x/2,z/2,o,.25)))queue.push([x,z,q])
 }}
 let out=[];while(best[2]){out.unshift({x:best[0]/2,z:best[1]/2});best=best[2]}return out
}
function haunt(dt){
 let dark=night(),protectedZone=safe(p),g=S.g
 ghost.visible=note.visible=false
 if(dark&&S.notes<3&&S.found!=S.day){note.visible=true;let a=S.day*2.4,x,z
 for(let i=0;i<80;i++){x=cos(a)*12;z=sin(a)*12;if(!I.blocks.some(b=>inside(x,z,b,.68))&&!S.b.some(b=>covers(b,{x,z},.46)))break;a+=.37}note.position.set(x,height(x,z)+1+.161*sin(time*2),z);note.rotation.y=time}
 S.cool=max(0,S.cool-dt);flash=max(0,flash-dt)
 if(!dark||S.mode==2){S.g=null;S.fear=max(0,S.fear-10*dt);return}
 if(protectedZone)S.fear=max(0,S.fear-20*dt)
 if(!g&&S.t>=S.spawn&&!protectedZone){
 for(let j=0;j<40;j++){
 let a=p.yaw+1.24+j*2.4,x=p.x+sin(a)*13,z=p.z+cos(a)*13
 if(hypot(x,z)>22||cos(a-p.yaw)<-.81||safe({x,z})||I.blocks.some(b=>inside(x,z,b,.5)))continue
 g=S.g={x,z,mode:'観察',age:0,hit:0,lost:0};nav=0;break}}
 if(!g)return
 if(safe(g)){S.g=null;S.spawn=S.t+12;return}
 let d=distTo(g),slow=S.mode==1?.5:1
 g.age+=dt;g.hit-=dt
 let visible=true
 for(let i=1;i<d*4;i++){let t=i/(4*d);if(I.blocks.some(b=>b[5]>1.2&&inside(g.x+(p.x-g.x)*t,g.z+(p.z-g.z)*t,b))){visible=false;break}}
 g.lost=visible?0:g.lost+dt
 if(protectedZone||g.lost>5&&chase()||g.age>48&&!chase()){S.g=null;S.spawn=S.t+18;return}
 if(d<10&&has(6)&&S.cat<=S.day&&!g.alert){notify('ニャー！　監視塔の猫が鳴いた');tone(720,.63);g.alert=true}
 if(visible&&d<8&&g.mode=='観察'&&(S.day>1||S.t>=770)){g.mode='警戒';g.until=S.t+2;tone(115,.92)}
 if(g.mode=='警戒'&&S.t>g.until)g.mode='追跡'
 if((nav-=dt)<=0){route=path(g);nav=.83}
 let b=route[0],v=(chase()?2.2*slow:.664)*dt
 if(b&&flash<=0){let l=distTo(g,b);if(l<.09)route.shift();else{g.x+=(b.x-g.x)*min(1,v/l);g.z+=(b.z-g.z)*min(1,v/l)}}
 if(chase()&&d<6&&flash<=0){
 S.fear+=(8*dt+(d<.83&&g.hit<0?35:0))*slow*(S.bath==S.day?.5:1)
 if(d<.83&&g.hit<0){g.hit=3;tone(62,.76)}
 if(S.fear>=100){world.animate?.([{filter:'brightness(0)'},{filter:'none'}],2000);dawn(true);return}}
 if(Math.floor(g.age*1.8)!=Math.floor((g.age-dt)*1.8)&&d<10)tone(95,.19,sin(atan2(p.x-g.x,p.z-g.z)-p.yaw))
 ghost.visible=true;ghost.position.set(g.x,height(g.x,g.z)+.115+.096*sin(time*3),g.z);ghost.rotation.y=atan2(p.x-g.x,p.z-g.z)
 let cloth=ghost.children[0].geometry.attributes.position,base=ghost.userData.v
 for(let i=0;i<cloth.count;i++){let j=i*3,t=i%33/32*PI*2,h=.8-base[j+1],f=1+.105*sin(t*9+time*2);cloth.setXYZ(i,base[j]*f+.053*h*sin(time*3+h),base[j+1]+.043*h*sin(t*5+time),base[j+2]*f-.14*h*h)}
 cloth.needsUpdate=true;ghost.children[1].rotation.z=.33*sin(time*1.13);ghost.children[3].rotation.x=-.45+.39*sin(time*3);ghost.children[5].rotation.x=-.45-.39*sin(time*3)
}
function tone(h,d,pan=0){if(!ac||mute||!ac.createOscillator)return;let o=ac.createOscillator(),g=ac.createGain(),s=ac.createStereoPanner(),t=ac.currentTime;s.pan.value=pan;o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(h*.52,t+d);g.gain.value=.094;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(s);s.connect(ac.destination);o.start();o.stop(t+d)}

$('belt').onclick=e=>{let b=e.target.closest('[data-cell]');if(b){if(+b.dataset.cell==72)swapOff(S.active||0);else selectHot(+b.dataset.cell)}}
function tick(dt){
 hotbar()
 let prev=S.t;S.t+=dt;if(S.t>=960)dawn()
 let phase=S.t<240?3:S.t<600?0:S.t<720?1:2
 if(phase!=day){day=phase;sunTime()}
 let edges=[0,240,600,720,960],idx=[3,0,1,2].indexOf(day),next=[0,1,2,3][idx]
 let w=clamp((S.t-edges[idx+1]+(day==1?68:39))/(day==1?68:39),0,1);w=w*w*(3-2*w)
 let A=modes[day],B=modes[next]
 sun.intensity=A[3]+(B[3]-A[3])*w;hemi.intensity=A[4]+(B[4]-A[4])*w
 scene.fog.color.set(A[1]).lerp(new T.Color(B[1]),w);sky.material.uniforms.col.value.copy(scene.fog.color)
 sun.color.set(A[2]).lerp(new T.Color(B[2]),w)
 for(let n of [630,690])if(prev<n&&S.t>=n)notify('日没まで '+(720-n)+' 秒　テントを確認しよう')
 let mins=Math.floor(S.t<720?360+S.t:S.t*3-1080)%1440
 $('time').textContent='第'+S.day+'日　'+String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')
 for(let d of I.doors)d.b.open=d.target
 for(let r of things){r.star.visible=r.o.visible&&distTo(r)<5;r.star.position.y=r.o.position.y+(r.stump?.36:r.k>=5?1:.43)+.055*sin(time*3+r.id)}
 for(let b of S.b){let g=bodies.get(b),cat=g.getObjectByName('Toranosuke');if(cat)cat.visible=S.cat<=S.day&&!!has(6)
 if(b.k==8)g.children[1].visible=night()}
 let on=S.on&&(S.bag.携帯ランタン||S.off?.n=='携帯ランタン')
 lightHand.position.set(p.x-.42*sin(p.yaw),p.y+1.2,p.z-.42*cos(p.yaw));lightHand.intensity=on?5+flash:0
 haunt(dt)
 let danger=S.g?clamp((9-distTo(S.g))/8,0,1):0
 if(veil)veil.style.background=danger>0?'radial-gradient(ellipse at '+(50+sin(atan2(p.x-S.g.x,p.z-S.g.z)-p.yaw)*32)+'% 50%, transparent 38%,rgba(99,13,19,'+(danger*(.4+.129*sin(time*6)))+'))':'none'
 if(chase()&&plan)cancel()
 groundItems(dt)
 focus=target()
 if(keys.attack&&!plan&&!job){let a=target(true);if(a&&(!['木材','竹'].includes(a.item)||S.bag.石斧||S.off?.n=='石斧'))a.fn()}
 if(job){
 if((!keys.attack&&!padE&&job.duration>.3)||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||distTo(job.r)>2.2)job=null
 else{let n=job.t;job.t+=dt
 if(job.r.k>=5&&Math.floor((n+.29)*1.75)!=Math.floor((job.t+.29)*1.75)){sound(2);tone(218,.16);splinters(job.r)}
 if(job.t>=job.duration){harvest(job.r);job=null;focus=null}}}
 for(let i=chips.length-1;i>=0;i--){let f=chips[i];f.v.y-=dt*7;f.o.position.addScaledVector(f.v,dt);f.o.rotation.x+=dt*10;if((f.t-=dt)<0){scene.remove(f.o);chips.splice(i,1)}}
 let pow=job?1:0
 motion+=(pow-motion)*min(1,dt*12);stroke=motion*(.5-.5*cos((job?.t||0)*PI*3.5));held.visible=!!job&&job.r.k>=5||!job&&S.cells?.[S.active||0]?.n=='石斧'
 for(let f of work){f.t+=dt;let t=min(1,f.t/.78);if(f.fall){f.g.rotation.z=1.53*t*t;f.g.scale.setScalar(min(1,(1-t)*5));if(t==1)scene.remove(f.g)}else{f.g.scale.y=1-(1-t)**3;motion=sin(t*PI);stroke=motion*.68}}
 work=work.filter(f=>f.t<.78)
 let txt=job?job.label+'　'+Math.round(job.t/job.duration*100)+'%':focus?'<b>'+(focus.item?'左クリック':'右クリック')+'</b>　'+focus.label:''
 if(plan){preview();txt=(plan.err||'右クリックで設置')+'　ホイール 回転　R 推奨位置　Esc 取消'}
 prompt.hidden=!txt;if(prompt.innerHTML!==txt)prompt.innerHTML=txt
 let goal=!S.bag.石斧&&S.off?.n!=='石斧'?'枝2・石2・繊維3を集め、C でロープと石斧を製作':!has(7)?'細木を伐り、K で作業台を建てる':!S.bag.携帯ランタン&&S.off?.n!=='携帯ランタン'?'C で携帯ランタンを製作':!has(5)?'竹を集めてラップ小屋を建てる':'施設を整え、夜の青い記録を探す'
 let marker=S.pin||tent()||has(0),angle=atan2(p.x-marker.x,p.z-marker.z)-p.yaw
 $('task').innerHTML='<strong>'+(night()?'夜の森　':'開拓ノート　')+S.b.filter(b=>b.k<7).length+' / 7</strong><br>'+goal+'<br>'+['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(angle*4/PI)+8)%8]+' '+(S.pin?'目印':labels[marker.k])+' '+distTo(marker).toFixed(1)+' m　記録 '+S.notes+'/3'
 if(debug)$('task').innerHTML+=' <br>XYZ　'+[p.x,p.y+jump,p.z].map(x=>x.toFixed(2)).join(' / ')+'　'+Math.round(1/(dt||1))+' FPS'
 $('fear').textContent=night()?(safe(p)?'避難中':S.g&&distTo(S.g)<10?'気配　'+S.g.mode:'夜の森')+'　恐怖 '+Math.floor(S.fear)+'%　'+(on?'灯火 ON':'')+(S.cool>0?'　再使用 '+Math.ceil(S.cool)+'秒':''):''
 if(time-lastSave>30)save()
}


load().catch(e=>{$('status').textContent='起動エラー　'+(e.stack||e.message).slice(0,460);console.error(e)})
