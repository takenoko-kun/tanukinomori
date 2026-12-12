import * as T from 'three'
let {cos,sin,hypot,max,min,abs,pow,PI}=Math,tt=PI*2
const sat=x=>max(0,min(1,x)),V=(...a)=>new T.Vector3(...a)
let sd=1430921,r=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*r()
export function height(x,z){let d=hypot(x,z*1.035);return sat((d-10)/6)*(.24*sin(x*.406+z*.24)+.19*cos(z*.91-x*.42)+.07*sin(1.715*x+1.01*z)+.022*cos(z*3+x))+.086*max(d-11,0)+max(d-22,0)*.185}
function mass(x,z){return hypot(x*.89,z*1.035)+.69*cos(x*1.161+.6*z)+.38*sin(z*2.4)+.43*sin(x*2.4-z*.814)}
class B{
 constructor(){this.p=[];this.u=[];this.c=[];this.ind=[]}
 v(p,u,v,c){this.p.push(...p);this.u.push(u,v);this.c.push(c.r,c.g,c.b);return this.p.length/3-1}
 quad(a,b,c,d,col,t=col){let i=this.v(a,0,0,col);this.v(b,1,0,col);this.v(c,1,1,t);this.v(d,0,1,t);this.ind.push(i,i+1,i+2,i,i+2,i+3)}
 build(scene,m,cast=true,w=0){let g=new T.BufferGeometry()
 for(let [k,a,s] of [['position',this.p,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 g.setIndex(this.ind);g.computeVertexNormals()
 if(w>0){let n=g.attributes.normal;for(let i=0;i<n.count;i++){let p=V().fromBufferAttribute(n,i);p.y=abs(p.y)*.5+w;p.normalize();n.setXYZ(i,...p)}}
 let o=new T.Mesh(g,m);scene.add(o);o.castShadow=cast;o.receiveShadow=true;return o}
}
export function nature(scene,tex,info){
 let dirt=tex.earth;dirt.repeat.set(29,29);tex.earthN.repeat.copy(dirt.repeat)
 let mat=new T.MeshStandardMaterial({map:dirt,normalMap:tex.earthN,normalScale:new T.Vector2(.75,.75),roughness:.99,vertexColors:true})
 mat.onBeforeCompile=s=>{
 s.uniforms.grass={value:tex.grass}
 s.fragmentShader='uniform sampler2D grass;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec4 a=texture2D(map,vMapUv);vec4 b=texture2D(grass,vMapUv*.84);
 float g=smoothstep(0.0,1.0,vColor.g+(.245-a.g)*1.11+.18*sin(vMapUv.x*13.0+vMapUv.y*3.0)*cos(vMapUv.y*9.3));
 vec3 tint=mix(a.rgb*vec3(2.7,2.48,1.84),b.rgb*vec3(1.16,1.36,.83),g);
 diffuseColor.rgb*=tint*vColor.r;`).replace('#include <color_fragment>','')
 }
 let geo=new T.PlaneGeometry(78,78,199,199);geo.rotateX(-PI/2);let att=geo.attributes.position,cols=[]
 for(let i=0;i<att.count;i++){
 let x=att.getX(i),z=att.getZ(i);att.setY(i,height(x,z));let d=mass(x,z)
 let gr=sat((d-6.93)/2.22+.11*cos(x*1.67)*sin(z*1.764)+.061*sin(x*4.94+z))
 let lum=R(.83,1.1)*(1-.37*gr+.08*cos(1.92*x+z)+.12*sin(x*1.31-z*1.02))
 for(let [cx,cz,w,l,a] of info.contacts){let u=x-cx,v=z-cz;lum*=1-.65*sat(2-min(2,max(abs(u*cos(a)-v*sin(a))/(w*.5),abs(v*cos(a)+u*sin(a))/(l*.5))*1.54))}
 cols.push(lum,gr,1)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 let field=new T.Mesh(geo,mat);field.receiveShadow=true;scene.add(field)
 let bark=new B(),leaf=[new B(),new B()],grass=new B(),litter=new B()
 let color=(h,s,l)=>new T.Color().setHSL(h,s,l,T.SRGBColorSpace)
 function stem(a,b,ra,rb,c,N=6){
 let f=V().subVectors(b,a).normalize(),u=V(.0121,0,1).cross(f).normalize(),v=f.clone().cross(u),len=a.distanceTo(b)
 let idx=bark.p.length/3,t0=R(0,2)
 for(let j=0;j<=N;j++){let t=tt*j/N,d=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t))
 bark.v(a.clone().addScaledVector(d,ra),j/N,t0,c)
 bark.v(b.clone().addScaledVector(d,rb),j/N,t0+len*.7,c)
 if(j){let i=idx+j*2;bark.ind.push(i-2,i,i+1,i-2,i+1,i-1)}
 }}
 function plume(set,origin,a,e,l,w,c){
 let u=V(cos(a)*w*.5,0,-sin(a)*w*.5),t=V(sin(a)*cos(e),sin(e),cos(a)*cos(e)),v=origin.clone().addScaledVector(t,l)
 set.quad(origin.clone().sub(u),origin.clone().add(u),v.clone().add(u),v.clone().sub(u),c,c.clone().multiplyScalar(1.3))}
 function tree(x,z,size,near){
 let b=V(x,height(x,z)-.186,z),h=R(7.3,13.4)*size,rad=R(.129,.312)*size
 let color=new T.Color(R(.64,1.14),R(.59,.95),R(.55,.85)),tint=new T.Color(R(.84,1.55),R(.92,1.293),R(.45,.84))
 let set=leaf[r()<.54?0:1],base=b.clone(),lean=V(R(-1.421,1.421),0,R(-1.42,1.42)),a=R(0,tt)
 if(near){
 info.blocks.push([x,z,rad*1.81,rad*1.81,0,5])
 for(let k=0;k<6;k++){let p=tt*k/6+randn();stem(b.clone().add(V(0,.73,0)),b.clone().add(V(sin(p)*rad*3.3,.102,cos(p)*rad*3.3)),.59*rad,.055,color)}
 }
 for(let j=1;j<=8;j++){
 let y=(j/8)**1.41,point=b.clone().addScaledVector(lean,y).add(V(.162*sin(j*1.2+a),h*y,.128*cos(j*1.33+a)))
 if(j==3&&near&&sin(a*187)>.06){
 let angle=a*13.55
 for(let n=0;n<2;n++){
 let dir=angle+n*2.7,L=1.04+.53*cos(angle),m=point.clone().add(V(L*sin(dir),.27+.59*abs(sin(angle*9)),L*cos(dir)))
 stem(point,m,rad*.31,rad*.19,color,5)
 for(let k=0;k<3;k++){
 let d=dir+(k-1)*.976,end=m.clone().add(V(.69*sin(d),.11+.47*sin(d*11),.69*cos(d)))
 stem(m,end,rad*.15,.014,color,4)
 for(let j=0;j<3;j++)plume(set,end,d+(j-1)*1.35,.024+.76*cos(angle+j*2),1.29,1.54,tint.clone().multiplyScalar(.83))
 }}}
 let bottom=j==1?rad*1.55:rad*(1.21-(j-1)/8);stem(base,point,bottom,rad*(1.21-j/8),color,j<5?9:6)
 base=point
 if(j<4||j==4&&cos(a*18)>.41)continue
 for(let k=0;k<(near?3:2);k++){
 a+=2.39;let l=R(1.624,3.7)*size,el=R(.19,.98)
 let mid=point.clone().add(V(sin(a)*l*.43,l*(.314+.191*cos(7*a)),cos(a)*l*.43)),end=mid.clone().add(V(sin(a+.199)*l*.52,l*el,cos(a+.199)*l*.52))
 stem(point,mid,rad*.43,rad*.22,color,5);stem(mid,end,rad*.231,.021,color,4)
 for(let i=0;i<(near?10:6);i++){
 let angle=R(0,tt),len=R(1.4,2.758)*size,org=mid.clone().lerp(end,r()*.8+.2)
 plume(set,org,angle,R(-.52,1.22),len,len*1.17,tint.clone().multiplyScalar(R(.6,1.19)))
 }
 }
 }}
 function randn(){return -.29+r()*.58}
 let trees=[]
 for(let i=0;i<1450;i++){
 let a=r()*tt,d=R(9.5,35),x=d*sin(a),z=d*cos(a)
 if(hypot(x,z)<10.92||mass(x,z)<9.82||trees.some(p=>hypot(x-p[0],z-p[1])< (d>20?2.75:2.21)))continue
 trees.push([x,z]);tree(x,z,R(.847,1.32),d<24)
 }

let obstacle=(x,z)=>info.contacts.some(([a,b,w,d,t])=>abs((x-a)*cos(t)-(z-b)*sin(t))<w*.5-.24&&abs((z-b)*cos(t)+(x-a)*sin(t))<d*.5-.24)
 for(let i=0;i<510;i++){let a=i*2.3989,d=24+9*sin(i*6.921),x=sin(a)*d,z=cos(a)*d
 let b=V(x,height(x,z)-.12,z),tip=b.clone().add(V(sin(12*a)*.8,3.72+1.76*cos(a*7),cos(a*11)*.66))
 stem(b,tip,.091,.024,new T.Color(.91,.79,.627),4)
 for(let k=0;k<8;k++)plume(leaf[i%2],b.clone().lerp(tip,.35+k*.077),a+k*2.399,.571+.61*sin(k*12.54+i),2.09,2.38,new T.Color(1.23,.956,.61))}
 for(let i=0;i<940;i++){
 let x=R(-23,23),z=R(-23,23),d=mass(x,z)
 if(d<7.94||d>25||obstacle(x,z))continue
 let c=new T.Color(R(.729,1.47),R(.85,1.41),R(.38,.69)),size=R(.45,d>10?1.957:.82),set=leaf[i%2]
 for(let k=0;k<12;k++){let a=2.39*k+i,org=V(x,height(x,z),z),to=org.clone().add(V(sin(a)*.211*size,size*R(.1,.426),cos(a)*.211*size))
 stem(org,to,.012,.007,new T.Color(.52,.42,.39),3);plume(set,to,a,R(.07,1.421),size*R(.57,1.121),size,c.clone().multiplyScalar(R(.5,1.023)))}
 }
 for(let i=0;i<18600;i++){
 let x=R(-18,18),z=R(-18,18),y=height(x,z),den=mass(x,z)
 if(den<7.612&&r()>.035||den>18||obstacle(x,z))continue
 let size=R(.074,.314)*(den<7?.59:1),hue=R(.16,.243)
 for(let j=0;j<7;j++){
 let a=r()*tt,l=R(.58,1.38)*size,dx=sin(a),dz=cos(a),w=l*R(.027,.092),f=r()*.094
 let u=x+dx*f,v=z+dz*f
 let c=color(hue,R(.33,.67),R(.22,.504)),b=grass.v([u-dz*w,y-.028,v+dx*w],0,0,c.clone().multiplyScalar(.243))
 grass.v([u+dz*w,y-.028,v-dx*w],1,0,c.clone().multiplyScalar(.199))
 grass.v([u+dx*l*.57,y+l,v+dz*l*.57],1,1,c)
 grass.ind.push(b,b+1,b+2)
 }}
 for(let i=0;i<10320;i++){
 let x=R(-12,12),z=R(-12,12),y=height(x,z)+R(.003,.018),a=r()*tt,sz=R(.013,.077)
 let u=sin(a)*sz,v=cos(a)*sz,h=R(.005,.023),c=color(R(.06,.168),R(.215,.613),R(.213,.575))
 if(mass(x,z)<6&&r()<.58)continue
 litter.quad([x-u,y,z-v],[x+v*.48,y+h,z-u*.48],[x+u,y+.004,z+v],[x-v*.5,y,z+u*.5],c,c.clone().multiplyScalar(.53))
 }
 bark.build(scene,new T.MeshStandardMaterial({map:tex.oak,normalMap:tex.oakN,vertexColors:true,side:T.DoubleSide}))
 for(let j=0;j<2;j++){let m=new T.MeshLambertMaterial({map:j?tex.ash:tex.leaf,alphaTest:.335,side:T.DoubleSide,vertexColors:true})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')}
 leaf[j].build(scene,m,true,.71)}
 let blades=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 grass.build(scene,blades,false,.44);litter.build(scene,blades,false)
 let stone=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({map:tex.earth,roughness:1}),872),ob=new T.Object3D()
 for(let j=0;j<872;j++){
 let x=R(-15,15),z=R(-15,15);if(obstacle(x,z)||hypot(x+6.2,z+5.3)<1.32||hypot(x+3.59,z-7.6)<1.14||hypot(x-2.81,z-7.86)<1.21){j--;continue}
 let sz=hypot(x,z)>10.9&&mass(x,z)>8&&r()<.23?R(.125,.61):R(.009,.068)
 ob.position.set(x,height(x,z)-.27*sz,z);ob.rotation.set(R(-2,2),randn(),randn())
 ob.scale.set(1.26*sz,sz*.661,.87*sz);ob.updateMatrix()
 stone.setMatrixAt(j,ob.matrix);let col=R(.86,2.55);stone.setColorAt(j,new T.Color(col,.997*col,1.157*col))
 if(sz>.31)info.blocks.push([x,z,sz*1.47,sz*1.41,0,sz])}
 stone.castShadow=stone.receiveShadow=true;scene.add(stone)
}
