import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s)
async function start(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,canvas:$('canvas')})
 renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.35),2))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.05
 const world=new T.Scene(), cam=new T.PerspectiveCamera(27,1,.0002,6)
 const env=new T.Scene()
 env.background=new T.Color(.085,.09,.102)
 function soft(x,y,z,w,h,c){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}))
 o.position.set(x,y,z);o.lookAt(0,0,0);env.add(o)
 }
 soft(-3,3,3,4,2,[6,6,6]);soft(0,3,-2,6,1,[10,11,12]);soft(3,1,-1,1,4,[5,5.6,6.4])
 soft(-3,0,1,.35,3,[3,3,3.3]);soft(.6,1.55,3,1.7,.22,[5,5.2,5.8]);soft(-2,-2,-2,3,.65,[1,1,1.2])
 soft(-1.45,1.55,3,1.2,1.35,[3.5,3.7,4]);const pm=new T.PMREMGenerator(renderer)
 world.environment=pm.fromScene(env,0,.1,20).texture
 pm.dispose()
 const dl=new T.DirectionalLight(0xf4f8ff,1.28);dl.position.set(-2,4,3);world.add(dl)
 const ctrl=new OrbitControls(cam,renderer.domElement);ctrl.enablePan=false;ctrl.minDistance=.022;ctrl.maxDistance=2.4
 const data=Uint8Array.from(atob($('#data').textContent.trim()),c=>c.charCodeAt(0))
 const gltf=await new GLTFLoader().parseAsync(data.buffer,'')
 const model=gltf.scene;world.add(model)
 const mixer=new T.AnimationMixer(model),clip=gltf.animations.find(c=>c.name==='Explode')
 const action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const slider=$('input'),buttons=[...document.querySelectorAll('button')]
 let p=0,mode=0,anim=0,dirty=true
 const v=(...a)=>new T.Vector3(...a)
 function fit(){return Math.max(.82,1.04/cam.aspect,innerHeight<540?1.24:.82)}
 function pose(i,s){
 const a=v(.014,.003,0).lerp(v(0,.003,.01),s)
 const b=v(.145,.086,.35).lerp(v(.59,.223,.32),s).multiplyScalar(fit()).add(a)
 if(i===2)return [v(.023,0,.0291),v(.023,.002,.0291+.115*Math.max(1,1/cam.aspect))]
 if(i===3)return [v(.011,.006,0),v(-.126,.075,-.36).multiplyScalar(fit())]
 return [a,b]
 }
 function render(){
 action.paused=false;mixer.setTime(p*clip.duration)
 slider.value=p*100;$('#pct').textContent=Math.round(100*p)+'%'
 ctrl.update();renderer.render(world,cam);dirty=false
 }
 function change(i,instant=false){
 cancelAnimationFrame(anim);mode=i
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 const t0=performance.now(),p0=p,end=i===1?1:0,from=ctrl.target.clone(),at=cam.position.clone(),[to,dest]=pose(i,end)
 const fast=instant||matchMedia('(prefers-reduced-motion: reduce)').matches
 function step(t){
 const r=fast?1:Math.min(1,(t-t0)/1400),s=r*r*(3-2*r)
 p=p0+(end-p0)*s;ctrl.target.lerpVectors(from,to,s)
 const u=new T.Spherical().setFromVector3(at.clone().sub(from)),w=new T.Spherical().setFromVector3(dest.clone().sub(to))
 let da=w.theta-u.theta;da=Math.atan2(Math.sin(da),Math.cos(da))
 cam.position.setFromSphericalCoords(T.MathUtils.lerp(u.radius,w.radius,s),T.MathUtils.lerp(u.phi,w.phi,s),u.theta+s*da).add(ctrl.target)
 render();if(r<1)anim=requestAnimationFrame(step)
 }
 step(t0)
 }
 buttons.forEach((b,i)=>b.onclick=()=>change(i))
 ctrl.addEventListener('start',()=>cancelAnimationFrame(anim))
 ctrl.addEventListener('change',()=>{dirty=true})
 slider.oninput=()=>{
 cancelAnimationFrame(anim);p=slider.value/100;mode=p>.5?1:0
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',p===i&&i<2))
 const [a,b]=pose(0,p);ctrl.target.copy(a);cam.position.copy(b);render()
 }
 function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);change(mode,true)
 }
 window.onresize=resize;resize()
 function tick(){if(dirty)render();requestAnimationFrame(tick)}tick()
 $('#msg').textContent='Drag to orbit   /   Pinch or scroll to zoom'
 document.body.dataset.ready='1'
}
start().catch(e=>{$('#msg').textContent='Open in a WebGL 2 browser with hardware acceleration enabled.';console.error(e)})
