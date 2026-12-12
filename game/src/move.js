import * as T from 'three'
import {height} from './nature.js'
const {sin,cos,max,min,PI,abs,hypot,atan2}=Math
export const clamp=(x,l,h)=>min(h,max(l,x))
export const start={x:-.427,z:-.021,yaw:1.238,pitch:-.153}
export function point(x,z,[cx,cz,w,d,a]){return [(x-cx)*cos(a)-(z-cz)*sin(a),(x-cx)*sin(a)+(z-cz)*cos(a)]}
export function inside(x,z,b,e=0){let [u,v]=point(x,z,b);return abs(u)<b[2]/2+e&&abs(v)<b[3]/2+e}
export function ground(x,z,I){for(let f of I.floors)if(inside(x,z,f,.045))return f[5];return height(x,z)}
export function collision(p,B,r=.212){
 for(let i=0;i<3;i++)for(let b of B){
 let [x,z,w,d,a]=b;if(abs(p.x-x)>w+d+r||abs(p.z-z)>w+d+r)continue
 let [u,v]=point(p.x,p.z,b),dx=u-clamp(u,-w/2,w/2),dz=v-clamp(v,-d/2,d/2),len=hypot(dx,dz)
 if(len>=r)continue
 if(len>.000001){dx*=r/len-1;dz*=r/len-1}
 else if(w/2-abs(u)<d/2-abs(v)){dx=(w/2+r)*(u>=0?1:-1)-u}
 else dz=(d/2+r)*(v>=0?1:-1)-v
 p.x+=cos(a)*dx+sin(a)*dz;p.z+=-sin(a)*dx+cos(a)*dz}
 let d=hypot(p.x,p.z)
 if(d>22.7){p.x*=22.7/d;p.z*=22.7/d}
}
export function doorBounds(D){let a=D.a-D.open*1.62;return [D.x+cos(a)*D.w/2,D.z-sin(a)*D.w/2,D.w,.058,a,2.16]}
export function findCam(p,I,len) {
 let ux=sin(p.yaw)*cos(p.pitch),uz=cos(p.yaw)*cos(p.pitch),uy=-sin(p.pitch),y=p.y+1.387
 let dist=len
 for(let b of I.blocks){
 let [x,z,w,d,a,h]=b
 if(abs(x-p.x)>dist+w+d||abs(z-p.z)>dist+w+d)continue
 let [u,v]=point(p.x,p.z,b),du=ux*cos(a)-uz*sin(a)||1e-8,dv=ux*sin(a)+uz*cos(a)||1e-8
 let lo=(-w*.5-.146-u)/du,hi=(w*.5+.146-u)/du,s=(-d*.5-.146-v)/dv,t=(d*.5+.146-v)/dv
 let enter=max(min(lo,hi),min(s,t)),end=min(max(lo,hi),max(s,t))
 if(enter<end&&enter>=0&&enter<dist&&y+uy*enter<height(x,z)+h+.19)dist=enter
 }
 for(let t=.21;t<dist;t+=.093){
 let x=p.x+ux*t,z=p.z+uz*t,h=y+uy*t
 if(h<ground(x,z,I)+.18||((h>1.824||t>.2&&h>1.75)&&I.floors.some(f=>inside(x,z,f,.13)))||(I.tent?hypot(x-I.tent.x,z-I.tent.z):99)<2.17&&h>2.53-.88*(I.tent?hypot(x-I.tent.x,z-I.tent.z):99)){dist=t;break}
 }
 return dist
}
export function body(man){
 let cache={},eyes=[],tmp=new T.Quaternion(),e=new T.Euler()
 man.updateMatrixWorld(true)
 man.traverse(b=>{
 if(b.isBone)cache[b.name]={b,par:b.parent.getWorldQuaternion(new T.Quaternion()).invert(),rest:b.getWorldQuaternion(new T.Quaternion()),loc:b.position.clone()}
 if(b.morphTargetInfluences)eyes.push(b)
 if(b.isMesh){b.castShadow=false;b.receiveShadow=true;b.frustumCulled=false}
 })
 let bend=(n,x,y=0,z=0)=>{let {b,par,rest}=cache[n];b.quaternion.copy(par).multiply(tmp.setFromEuler(e.set(x,y,z))).multiply(rest)}
 return function(t,phi,m,run,pitch,duck,motion=0,stroke=0){
 let sway=sin(t*2.67),s=sin(phi)*m,pace=1+run*.32
 cache.Hips.b.position.copy(cache.Hips.loc);cache.Hips.b.position.y+=-.009-.033*m*abs(cos(phi))+.002*sway-.079*duck
 bend('Hips',0,-.072*s,.023*s)
 bend('Spine',m*(.04+.11*run)+duck*.21+motion*.47+stroke*.34,.12*s,-.024*s)
 bend('Spine1',-.018+.009*sway,.08*s)
 bend('Neck',clamp(-pitch*.34,-.26,.233)-.09*run*m,-.085*s)
 bend('Head',-.019+sway*.017,-.073*s+cos(.921*t)*.042)
 for(let [side,k] of [['Right',-1],['Left',1]]){
 let swing=k*s,back=max(0,cos(phi)*k),knee=(.815+.47*run)*back*back*m+.385*duck
 let hip=-swing*.417*pace-knee*.64
 bend(side+'UpLeg',hip);bend(side+'Leg',knee);bend(side+'Foot',-(hip+knee)+.32*back*m)
 bend(side+'Arm',-motion*1.36+stroke*1.21+swing*.414*pace+.08+.09*m,0,-k*(.698-.034*m-.015*sway))
 bend(side+'ForeArm',-.245-motion*.65+stroke*.53-m*(.13+.47*run),k*.056,-k*.032)
 bend(side+'Hand',.06,k*.15)
 for(let finger of ['Index','Middle','Ring','Pinky'])for(let j=1;j<=3;j++){let o=cache[side+'Hand'+finger+j];if(o)o.b.quaternion.copy(o.par).multiply(o.rest).multiply(tmp.setFromAxisAngle(new T.Vector3(1,0,0),j==2?.43:.19))}
 }
 for(let eye of eyes){let f=clamp(1-abs(t%4.07-2)*13,0,1);eye.morphTargetInfluences[0]=eye.morphTargetInfluences[1]=f}
 }
}
