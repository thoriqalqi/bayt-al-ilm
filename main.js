import * as T from 'three'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.05,80)
const renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
document.body.append(canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
scene.background=new T.Color(0xf9e4bf)
scene.add(new T.HemisphereLight(0xfff7e6,0xffcfac,1.65))
const sun=new T.DirectionalLight(0xffedce,2.1)
sun.position.set(-6,9,4);scene.add(sun)
const gold=0xe4b25e,ivory=0xf4e3c8,green=0x125451,ink=0x092d32,black=0x191b24
function mesh(parent,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.62,metalness:color===gold?.35:0}))
 parent.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const cyl=(p,c,x,y,z,r,h,n=48)=>mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
const ball=(p,c,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,40,24),c,x,y,z)
function ring(p,c,x,y,z,r,t=.023,n=64){
 return mesh(p,new T.TorusGeometry(r,t,6,n),c,x,y,z)
}
// Galeri dengan lengkung berlapis dan kisi bintang
box(scene,0xd5bea0,0,-.11,0,26,.2,26)
box(scene,ink,0,10,0,26,.2,26)
for(let i=-12;i<=12;i+=2){
 box(scene,0xbca585,i,0,0,.015,.005,26)
 box(scene,0xbca585,0,0,i,26,.005,.015)
}
for(let j=0;j<4;j++){
 const wall=new T.Group();scene.add(wall);wall.rotation.y=j*Math.PI/2
 box(wall,green,0,5,-12.6,26,10,.3)
 for(let x=-10;x<=10;x+=5){
  box(wall,ink,x,2.4,-12.3,4.4,4.8,.12)
  cyl(wall,ink,x,4.8,-12.3,2.2,.12).rotation.x=Math.PI/2
  for(const dx of [-2.2,2.2])box(wall,gold,x+dx,2.4,-12.15,.05,4.8,.1)
  mesh(wall,new T.TorusGeometry(2.2,.055,8,48,Math.PI),gold,x,4.8,-12.15)
  for(let k=0;k<2;k++)ring(wall,gold,x,4,-12,1.6,.035,4).rotation.z=k*Math.PI/4
  ring(wall,gold,x,4,-12,1,.05,8)
  for(const dx of [-2.5,2.5]){
   cyl(wall,ivory,x+dx,5,-11.8,.28,10,12)
   for(const y of [.3,4.8,7.5,9.5])cyl(wall,gold,x+dx,y,-11.8,.38,.22)
  }
  const lamp=ball(wall,0xffdd88,x,6.2,-10,.25)
  lamp.material.emissive.setHex(0xffbb53)
  cyl(wall,gold,x,8.15,-10,.025,3.6)
 }
 for(const y of [1,7.6,8,9.6])box(wall,gold,0,y,-12,26,.08,.1)
}
for(const r of [3,3.2,8.5,8.6])ring(scene,gold,0,.015,0,r,.025).rotation.x=Math.PI/2
box(scene,green,0,.012,7.6,3.6,.015,10)
for(const x of [-1.72,-1.6,1.6,1.72])box(scene,gold,x,.026,7.6,.035,.01,10)
for(let z=3;z<13;z+=1.3)for(const a of [0,.785])ring(scene,gold,0,.03,z,.58,.014,4).rotation.set(Math.PI/2,0,a)
for(const r of [2,3,4])ring(scene,gold,0,6+r*.55,0,r,.08).rotation.x=Math.PI/2
const data=[
 ['Ka’bah',0,0,['Kiswah','Kain yang menyelimuti Ka’bah disebut kiswah. Amati letak sabuk hias di bagian atas kain.'],['Pintu','Pintu Ka’bah berada di sisi timur. Perhatikan jarak antara ambang pintu dan dasar bangunan.'],'Apa nama kain penutup Ka’bah?', ['Kiswah','Mihrab'],0],
 ['Masjid',-6,-1,['Kubah','Kubah adalah atap melengkung. Bandingkan bentuknya dengan ruang utama di bawahnya.'],['Menara','Menara adalah bangunan tinggi yang secara tradisional digunakan untuk mengumandangkan azan.'],'Bagian mana yang menjulang di sisi masjid?', ['Kubah','Menara'],1],
 ['Wudu',6,-1,['Wajah','Membasuh wajah disebut dalam QS Al-Ma’idah ayat 6. Coba sebutkan anggota tubuh lain yang disebut dalam ayat itu.'],['Lengan','Basuh kedua tangan hingga siku. Saat berlatih bersama pengajar, periksa apakah air sudah merata.'],'Sampai mana tangan dibasuh saat wudu?', ['Siku','Pergelangan'],0]
]
const groups=data.map(([name,x,z],i)=>{
 const g=new T.Group();scene.add(g);g.position.set(x,0,z)
 for(const [y,r,h,c] of [[.1,2.26,.2,ink],[.21,2.2,.04,gold],[.45,2,.46,green],[.7,2.04,.05,gold],[.78,1.96,.12,ivory]])cyl(g,c,0,y,0,r,h)
 const model=new T.Group();g.add(model);g.userData.model=model
 if(!i){
  model.rotation.y=-.48
  box(model,black,0,2.29,0,2.65,2.9,2.65)
  for(const y of [1,3.13,3.21,3.35,3.43])box(model,gold,0,y,0,2.67,y===3.21?.14:.027,2.67)
  for(let j=0;j<4;j++){
   const face=new T.Group();face.rotation.y=j*Math.PI/2;model.add(face)
   for(let k=-5;k<=5;k++)ring(face,gold,k*.23,2.94,1.34,.07,.012,4)
  }
  box(model,gold,.61,2.03,1.35,.72,1.42,.05)
  for(const x of [.45,.77])for(const y of [1.73,2.35]){
   box(model,0x875124,x,y,1.39,.27,.56,.025)
   ring(model,gold,x,y,1.41,.11,.02,8)
  }
 }else if(i===1){
  box(model,ivory,0,1.52,0,2.5,1.36,1.9)
  ball(model,green,0,2.2,0,.9)
  cyl(model,gold,0,3.18,0,.045,.38)
  for(const x of [-1.28,1.28]){
   cyl(model,ivory,x,2,0,.22,2.32)
   cyl(model,gold,x,2.85,0,.32,.14)
   mesh(model,new T.ConeGeometry(.26,.78,16),green,x,3.55,0)
  }
  for(const x of [-.7,0,.7]){
   box(model,ink,x,1.24,.96,.48,.8,.04)
   cyl(model,ink,x,1.64,.96,.24,.04).rotation.x=Math.PI/2
  }
 }else{
  cyl(model,green,0,1.68,0,.6,1.65,12)
  ball(model,ivory,0,2.96,0,.49).scale.y=1.17
  for(const x of [-.77,.77]){
   cyl(model,green,x,2.08,0,.19,.83)
   cyl(model,ivory,x,1.34,0,.16,.8)
   ring(model,gold,x,1.72,0,.18).rotation.x=Math.PI/2
  }
 }
 const b=document.createElement('button');b.textContent='0'+(i+1)+'  '+name;b.onclick=()=>inspect(i);$('#menu').append(b)
 return g
})
let current=-1,yaw=0,pitch=0,drag=null,keys={}
const pos=new T.Vector3(0,2.35,10.8),solved=new Set(JSON.parse(localStorage.getItem('ilm1')||'[]'))
function score(){$('#score').textContent=solved.size+' / 3 kuis selesai'}
score()
function inspect(i){
 current=i;keys={};document.body.classList.add('reading')
 const d=data[i];$('aside').hidden=false;$('h1').textContent=d[0]
 $('#label').textContent='0'+(i+1)+' · Geser untuk memutar'
 $('#tabs').replaceChildren()
 function select(k){
  Array.from($('#tabs').children).forEach((b,j)=>b.classList.toggle('active',j===k))
  $('#info').textContent=k===2?d[5]:d[k+3][1];$('#answers').replaceChildren();$('#result').textContent=''
  if(k===2)d[6].forEach((s,j)=>{
   const b=document.createElement('button');b.textContent=s
   b.onclick=()=>{
    const ok=j===d[7];$('#result').textContent=ok?'Tepat! Kuis selesai.':'Belum tepat. Coba lagi.'
    if(ok){solved.add(i);localStorage.setItem('ilm1',JSON.stringify([...solved]));score()}
   };$('#answers').append(b)
  })
 }
 ;[d[3][0],d[4][0],'Kuis'].forEach((s,k)=>{
  const b=document.createElement('button');b.textContent=s;b.onclick=()=>select(k);$('#tabs').append(b)
 });select(0);resize()
}
$('#close').onclick=()=>{current=-1;$('aside').hidden=true;document.body.classList.remove('reading');resize()}
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setSize(w,h);cam.aspect=w/h;cam.fov=w<800?68:54
 cam.clearViewOffset()
 if(current>=0)cam.setViewOffset(w,h,w>800?195:0,w<=800?h*.19:0,w,h)
 cam.updateProjectionMatrix()
}
onresize=resize;resize()
onkeydown=e=>{keys[e.key.toLowerCase()]=1;if(e.key==='Escape')$('#close').click()}
onkeyup=e=>keys[e.key.toLowerCase()]=0
onblur=()=>{keys={};drag=null}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=1}
 b.onlostpointercapture=()=>keys[b.dataset.key]=0
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0]}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)]
 if(current>=0)groups[current].userData.model.rotation.y+=dx*.012
 else{yaw+=dx*.005;pitch=T.MathUtils.clamp(pitch+dy*.004,-1,1)}
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&drag[2]<7&&current<0){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  let hit=ray.intersectObjects(groups,true)[0]?.object
  if(hit){while(hit.parent!==scene)hit=hit.parent;inspect(groups.indexOf(hit))}
 }
 drag=null
}
const clock=new T.Clock()
renderer.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.08)
 if(current<0){
  const v=new T.Vector3((keys.d||0)-(keys.a||0),0,(keys.s||0)-(keys.w||0)).normalize().multiplyScalar(dt*4).applyAxisAngle(new T.Vector3(0,1,0),yaw)
  for(const axis of ['x','z']){
   const old=pos[axis];pos[axis]=T.MathUtils.clamp(old+v[axis],-10.8,10.8)
   if(groups.some(g=>Math.hypot(pos.x-g.position.x,pos.z-g.position.z)<2.7))pos[axis]=old
  }
  cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ')
 }else{
  cam.position.copy(groups[current].position).add(new T.Vector3(0,2.5,Math.max(5.6,3.85/cam.aspect)))
  cam.rotation.set(-.05,0,0)
 }
 renderer.render(scene,cam)
})
