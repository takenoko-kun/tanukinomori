import * as T from 'three'
// The world keeps a static sun map. Reproject only the skinned character between updates.
export function actorShadow(scene,renderer,actor){
 const rt=new T.WebGLRenderTarget(256,256),cam=new T.OrthographicCamera(-2.3,2.3,2.3,-2.3,.02,10)
 const ink=new T.MeshBasicMaterial({color:0x140c07,side:T.DoubleSide})
 let shift={value:new T.Vector3()}
 ink.onBeforeCompile=shader=>{
  shader.uniforms.shift=shift
  shader.vertexShader='uniform vec3 shift;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 wp=modelMatrix*vec4(transformed,1.);
   wp.xz-=shift.xz*(wp.y-shift.y);
   vec4 mvPosition=viewMatrix*wp;
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const quad=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.MeshBasicMaterial({transparent:true,map:rt.texture,depthWrite:false,opacity:.435,alphaTest:.002}))
 quad.rotation.x=-Math.PI/2;scene.add(quad)
 actor.traverse(o=>{if(o.isMesh)o.layers.enable(2)})
 cam.layers.set(2);cam.up.set(0,0,-1)
 return function(p,dir,show){
  quad.visible=show
  if(!show)return
  let dx=dir.x/dir.y,dz=dir.z/dir.y
  shift.value.set(dx,p.y,dz)
  quad.position.set(p.x-.83*dx,p.y+.009,p.z-.83*dz)
  cam.position.copy(quad.position);cam.position.y+=5;cam.lookAt(quad.position)
  let bg=scene.background,needs=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false;scene.overrideMaterial=ink;scene.background=null;renderer.setClearAlpha(0)
  renderer.setRenderTarget(rt);renderer.render(scene,cam)
  renderer.setRenderTarget(null);renderer.setClearAlpha(1);scene.background=bg;scene.overrideMaterial=null;renderer.shadowMap.needsUpdate=needs
 }
}
