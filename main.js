import * as T from 'three'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.05,110)
const renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
document.body.append(canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.4))
scene.background=new T.Color(0xf9e4bf)
scene.add(new T.HemisphereLight(0xfff7e6,0xc6af97,1.05))
const sun=new T.DirectionalLight(0xffedce,1.78)
sun.position.set(-6,9,4);scene.add(sun)
const gold=0xe4b25e,ivory=0xf4e3c8,green=0x125451,ink=0x092d32,black=0x191b24
function mesh(parent,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.62,metalness:color===gold?.35:0}))
 parent.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const cyl=(p,c,x,y,z,r,h,n=48)=>mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
const ball=(p,c,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,24,16),c,x,y,z)
function ring(p,c,x,y,z,r,t=.023,n=64){
 return mesh(p,new T.TorusGeometry(r,t,5,Math.min(n,40)),c,x,y,z)
}
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const pi=Math.PI,wood=0x914925,teal=0x137b70,bronze=0xb27b38
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function batch(g){
 const bins=new Map()
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
  if(!o.isMesh||o.material.map)return
  const key=o.material.color.getHex()+'-'+o.material.type
  if(!bins.has(key))bins.set(key,{mat:o.material,items:[]})
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  bins.get(key).items.push(geo);o.visible=false
 })
 for(const {mat,items} of bins.values()){
  g.add(new T.Mesh(mergeGeometries(items),mat))
  items.forEach(i=>i.dispose())
 }
 const hidden=[];g.traverse(m=>{if(!m.visible)hidden.push(m)})
 hidden.forEach(m=>{m.geometry.dispose();m.removeFromParent()})
}
function texture(draw,n=512){
 const c=document.createElement('canvas');c.width=c.height=n
 const ctx=c.getContext('2d');draw(ctx,n)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function star(c,x,y,r,n=8){
 c.beginPath()
 for(let i=0;i<=2*n;i++){const a=i*pi/n,d=i%2?r*.58:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}
 c.stroke()
}
function pattern(bg,line){
 return texture(c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,512);c.strokeStyle=line;c.lineWidth=2
 for(let x=0;x<=512;x+=128)for(let y=0;y<=512;y+=128){
 star(c,x,y,90);star(c,x,y,76);star(c,x,y,35);star(c,x+64,y+64,27,4)
 }
 })
}
const tiles=texture(c=>{
 c.fillStyle='#837d77';c.fillRect(0,0,512,512)
 for(let i=0;i<150;i++){
 c.strokeStyle='rgba(255,244,211,.045)';c.lineWidth=Math.random()*6;c.beginPath()
 for(let y=0;y<=512;y+=4)c.lineTo(i*5-100+Math.sin(y*.021+i*.1)*24+y*.25+Math.random()*6,y)
 c.stroke()
 }
 c.strokeStyle='#867865';c.lineWidth=3;c.strokeRect(0,0,512,512)
})
tiles.repeat.set(18,30)
const shadow=texture(c=>{let grad=c.createRadialGradient(256,256,0,256,256,256);grad.addColorStop(0,'#000c');grad.addColorStop(.55,'#0009');grad.addColorStop(1,'#0000');c.fillStyle=grad;c.fillRect(0,0,512,512)})
function plane(p,map,x,y,z,w,h,flat=false,glow=false){
 const mat=glow?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map})
 if(map===shadow){mat.transparent=true;mat.depthWrite=false}
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);p.add(o);o.position.set(x,y,z)
 if(flat)o.rotation.x=-pi/2
 return o
}
const hall=group(scene),arch=group(hall)
scene.fog=new T.FogExp2(0x132e39,.034)
scene.background=new T.Color(0x0a2228)
const glass=pattern('#d6964a','#fff5c2'),jade=pattern('#073237','#286364'),rug=pattern('#114449','#347369')
jade.repeat.set(2,3);glass.repeat.set(1,2);rug.repeat.set(1,14)
plane(hall,tiles,0,0,0,36,60,true)
plane(hall,rug,0,.008,0,4,60,true)
for(const x of [-2,-1.84,1.84,2])box(arch,gold,x,.013,0,.04,.01,60)
box(arch,ink,0,13,0,36,.3,60)
function lamp(p,x,y,z){
 cyl(p,gold,x,(13+y)/2,z,.022,13-y,8)
 const bulb=cyl(p,0xffefb6,x,y,z,.26,.91,8)
 bulb.material=new T.MeshBasicMaterial({color:0xffefb6})
 for(const s of [-1,1]){
 cyl(p,gold,x,y+s*.48,z,.34,.09,8)
 mesh(p,new T.ConeGeometry(.34,.4,8),bronze,x,y+s*.71,z).rotation.z=s===1?0:pi
 }
 for(let k=0;k<8;k++)cyl(p,bronze,x+.26*Math.sin(k*pi/4),y,z+.26*Math.cos(k*pi/4),.018,.95,5)
}
function pillar(p,x,z){
 cyl(p,ivory,x,6.5,z,.44,13,16)
 for(const [y,r,h,c] of [[.35,.76,.7,ink],[.73,.72,.1,gold],[.93,.56,.3,bronze],[1.13,.51,.08,gold],[6,.51,.08,gold],[6.25,.6,.28,green],[6.5,.75,.24,gold],[12,.77,1,green]])cyl(p,c,x,y,z,r,h,12)
}
for(let j=0;j<4;j++){
 const side=group(arch);side.rotation.y=j*pi/2
 const w=j%2?60:36,z=j%2?-18:-30
 box(side,ink,0,6.5,z,w,13,.25)
 for(let x=-w/2+3;x<w/2;x+=6){
  plane(side,jade,x,6,z+.15,5.9,12)
  pillar(side,x-3,z+.6)
  plane(side,glass,x,3.8,z+.24,3.9,6,false,true)
  const top=cyl(side,0xffda92,x,6.8,z+.24,1.95,.04)
  top.rotation.x=pi/2;top.material=new T.MeshBasicMaterial({color:0xffdb92})
  for(let i=-2;i<=2;i++)box(side,bronze,x+i*.78,3.8,z+.3,.062,6,.1)
  for(const r of [2,2.24])mesh(side,new T.TorusGeometry(r,.08,6,40,pi),gold,x,6.8,z+.31)
  for(const d of [-2,2])box(side,gold,x+d,3.8,z+.31,.12,6,.1)
  box(side,bronze,x,6.8,z+.31,4,.1,.1)
  for(let k=0;k<8;k++)mesh(side,new T.TorusGeometry(.94,.035,5,32,pi),bronze,x,6.8,z+.35).rotation.z=k*pi/8
  lamp(side,x,9.7,z+1.8)
 }
}
for(const s of [-1,1]){
 const row=group(arch,s*12);row.rotation.y=pi/2
 for(let x=-30;x<30;x+=10){
  pillar(row,x,0)
  for(const [r,t,c] of [[5,.4,green],[4.6,.065,gold],[5.42,.08,gold]])mesh(row,new T.TorusGeometry(r,t,8,40,pi),c,x+5,6.5,0)
  lamp(row,x+5,7,0)
 }
}
for(const z of [-20,0,20]){
 for(const r of [2.7,3,4.6,5,7,7.3])ring(arch,gold,0,12.6,z,r,.06).rotation.x=pi/2
 for(let k=0;k<12;k++)lamp(arch,3.5*Math.sin(k*pi/6),9,z+3.5*Math.cos(k*pi/6))
 ring(arch,gold,0,9.5,z,3.5,.11).rotation.x=pi/2
 const light=new T.PointLight(0xffdda1,175,22);light.position.set(0,7,z);hall.add(light)
}
batch(arch)
const exhibits=[]
function exhibit(name,category,x,z,parts,build,angle=0){
 const stand=group(hall,x,0,z)
 plane(stand,shadow,0,.025,0,8,8,true,true)
 const base=group(stand)
 for(const [y,r,h,c] of [[.08,2.42,.16,ink],[.19,2.33,.06,gold],[.28,2.22,.14,green],[.57,1.96,.48,ink],[.83,2.01,.06,gold],[.92,2.12,.12,ivory],[1,2.1,.04,bronze]])cyl(base,c,0,y,0,r,h,64)
 for(let i=0;i<48;i++)cyl(base,bronze,1.96*Math.sin(i*pi/24),.56,1.96*Math.cos(i*pi/24),.03,.47,6)
 for(const r of [2.64,2.75])ring(base,bronze,0,.028,0,r,.018).rotation.x=pi/2
 batch(base)
 const model=group(stand,0,1.03)
 build(model);batch(model);model.rotation.y=angle
 const bounds=new T.Box3().setFromObject(model)
 const center=bounds.getCenter(new T.Vector3()).sub(stand.position).sub(model.position)
 const i=exhibits.length
 const tag=document.createElement('button');tag.className='tag';tag.textContent=name
 tag.onclick=()=>openModel(i);$('#tags').append(tag)
 exhibits.push({name,category,stand,model,parts,angle,tag,center,top:bounds.max.y+.9})
}
const silk=pattern('#10121a','#212330')
const doorTex=texture(c=>{
 c.fillStyle='#b87b2d';c.fillRect(0,0,512,512)
 for(let x of [0,256])for(let y of [0,256]){
 c.strokeStyle='#ffe2a0';c.lineWidth=7;c.strokeRect(x+9,y+8,238,240)
 c.strokeRect(x+23,y+20,210,216);star(c,x+128,y+128,96);star(c,x+128,y+128,54)
 }
})
exhibit('Ka’bah','Makkah · Bangunan suci',0,10,[
 ['Kiswah','Kain hitam ini menyelimuti dinding Ka’bah. Amati perbedaan tekstur kain dengan sulaman emas di bagian atas.',-.62,1.27,1.34],
 ['Hizam','Sabuk sulaman yang mengelilingi bagian atas kiswah disebut hizam. Pada model ini, motif geometris mewakili sulaman aslinya.',.05,2.36,1.35],
 ['Pintu Ka’bah','Pintu berada pada dinding timur. Ambangnya lebih tinggi daripada permukaan tempat tawaf.',.68,1.07,1.4],
 ['Hajar Aswad','Batu ini terletak di sudut Ka’bah dekat pintu. Garis yang sejajar dengan sudut ini menjadi acuan awal dan akhir putaran tawaf.',1.34,.4,1.34]
],m=>{
 const cube=box(m,0xffffff,0,1.48,0,2.66,2.96,2.66);cube.material.map=silk
 for(const y of [.06,2.21,2.35,2.49])box(m,y===.06?ivory:gold,0,y,0,2.69,y===2.35?.16:.045,2.69)
 for(let j=0;j<4;j++){
  const f=group(m);f.rotation.y=j*pi/2
  for(let i=-5;i<=5;i++){
   ring(f,gold,i*.23,2.02,1.347,.071,.012,8)
   ring(f,bronze,i*.23,2.35,1.35,.064,.014,4)
  }
 }
 plane(m,doorTex,.69,1.13,1.37,.72,1.32)
 for(const x of [.27,1.11])box(m,gold,x,1.13,1.36,.05,1.52,.06)
 box(m,gold,.69,1.88,1.36,.91,.072,.06)
 const stone=group(m,1.33,.4,1.33);stone.rotation.y=pi/4
 ball(stone,0xcdd3d1,0,0,0,.15).scale.set(1,1.4,.6)
 ball(stone,black,0,0,.056,.096).scale.y=1.46
},-.38)
exhibit('Masjid','Arsitektur · Ruang ibadah',-7,8,[
 ['Kubah','Atap lengkung ini menaungi ruang utama. Bentuk kubah berbeda antarwilayah, dan banyak masjid memakai atap bertingkat.',0,2.06,.76],
 ['Menara','Bangunan tinggi ini menjadi penanda masjid. Secara tradisional, muazin mengumandangkan azan dari menara.',1.34,2.4,0],
 ['Serambi','Ruang beratap di depan pintu utama menjadi tempat peralihan dari halaman menuju ruang salat.',-.6,.6,1.12]
],m=>{
 box(m,ivory,0,.74,0,2.5,1.48,1.92)
 for(const y of [1.42,1.55])box(m,gold,0,y,0,2.66,.065,2.13)
 ball(m,teal,0,1.56,0,.92)
 cyl(m,gold,0,2.59,0,.035,.42)
 ball(m,gold,0,2.78,0,.074)
 for(const x of [-1.34,1.34]){
 cyl(m,ivory,x,1.3,0,.21,2.6,12)
 for(const y of [.21,1.97,2.12,2.58])cyl(m,gold,x,y,0,.28,.085)
 mesh(m,new T.ConeGeometry(.26,.75,16),teal,x,3,0)
 }
 for(let i=-2;i<=2;i++){
  const x=i*.48
  box(m,ink,x,.41,.975,.38,.82,.04)
  cyl(m,ink,x,.82,.975,.19,.04).rotation.x=pi/2
  cyl(m,ivory,x-.24,.59,1.13,.048,1.18)
 }
 box(m,green,0,1.2,1.12,2.62,.12,.5)
},-.25)
exhibit('Wudu','Bersuci · QS Al-Ma’idah 6',7,8,[
 ['Wajah','Basuh wajah dari batas tumbuh rambut yang lazim sampai bawah dagu, serta dari telinga ke telinga.',0,2.5,.32],
 ['Tangan dan lengan','Basuh kedua tangan dan lengan hingga mencakup siku. Perhatikan sela jari dan lipatan siku.',-.69,1.52,.13],
 ['Kepala','Usap kepala dengan tangan yang basah. Pelajari batas bagian yang diusap bersama pengajar sesuai mazhab yang dipelajari.',.12,2.99,.12],
 ['Kaki','Basuh kedua kaki sampai mencakup mata kaki. Perhatikan tumit dan sela jari kaki.',.22,.16,.21]
],m=>{
 const oval=(c,x,y,z,a,b,d,t=0)=>{const o=ball(m,c,x,y,z,1);o.scale.set(a,b,d);o.rotation.z=t}
 oval(ivory,0,2.6,0,.3,.38,.31);oval(teal,0,2.82,-.025,.31,.19,.32)
 cyl(m,bronze,0,2.23,0,.15,.28)
 mesh(m,new T.CylinderGeometry(.44,.55,1.15,24),green,0,1.63,0)
 for(const s of [-1,1]){
 oval(green,s*.48,1.91,0,.16,.37,.18,s*.37)
 oval(ivory,s*.69,1.37,.05,.12,.39,.14,s*.27)
 oval(ivory,s*.79,.99,.08,.105,.17,.12)
 cyl(m,ink,s*.23,.61,0,.18,1)
 oval(ivory,s*.23,.13,.1,.17,.135,.34)
 for(const y of [.27,1.62])cyl(m,gold,s*(y<1?.23:.62),y,0,y<1?.185:.143,.052)
 }
})
function stairs(m){
 for(let i=0;i<6;i++)box(m,wood,0,.15*(i+1),1.2-.45*i,1.38,.3*(i+1),.46)
 for(const x of [-.68,.68]){
  for(let i=0;i<6;i++)cyl(m,bronze,x,.67+i*.3,1.2-.45*i,.05,.83)
  box(m,gold,x,1.83,.075,.09,.09,2.85).rotation.x=.59
  cyl(m,wood,x,1.62,-1.24,.09,3.24)
 }
 box(m,wood,0,2.41,-1.23,1.4,1.3,.12)
 ring(m,gold,0,2.52,-1.15,.45,.035,8)
 box(m,gold,0,3.13,-1.13,1.62,.11,.68)
}
exhibit('Mimbar','Arsitektur · Khutbah',-7,-3,[
 ['Anak tangga','Tangga menghubungkan lantai masjid dengan tempat khatib menyampaikan khutbah.',0,.6,.85],
 ['Pegangan','Pegangan di sisi tangga membantu khatib naik dan turun dengan aman.',.68,1.34,.81],
 ['Pelataran atas','Tempat berdiri yang ditinggikan membantu jemaah melihat khatib saat khutbah.',-.36,1.85,-.87]
],stairs,-.6)
function book(m){
 const g=group(m,0,1.35,0);g.rotation.x=.91
 for(const s of [-1,1]){
  const page=group(g);page.rotation.y=-s*.19
  box(page,green,s*.79,0,-.14,1.58,2.24,.12)
  box(page,ivory,s*.77,0,0,1.49,2.12,.18)
  for(const x of [.14,1.4])box(page,bronze,s*x,0,.1,.022,1.94,.01)
  for(const y of [-.96,.96])box(page,bronze,s*.77,y,.1,1.28,.022,.01)
  for(let i=0;i<13;i++)box(page,wood,s*.77,.78-i*.13,.103,1.03,.019,.013)
  ring(page,gold,s*1.32,.52,.12,.056,.012,8)
 }
 cyl(g,bronze,0,0,0,.055,2.24)
}
exhibit('Mushaf','Al-Qur’an · Tata letak',7,-3,[
 ['Bingkai halaman','Garis tepi membatasi bidang bacaan dari ruang catatan di margin. Garis mendatar pada model hanya ilustrasi tata letak.',-1.37,1.68,.04],
 ['Penanda ayat','Ornamen kecil menandai batas ayat. Pada mushaf cetak, angka di dalamnya memudahkan pencarian ayat.',1.3,1.46,.57],
 ['Punggung jilid','Bagian tengah ini menyatukan lembaran dan sampul. Buka mushaf secara lembut agar jilid tetap terjaga.',0,1.05,.38]
],book)
exhibit('Rehal','Al-Qur’an · Penyangga',-7,-15,[
 ['Sayap atas','Dua bidang miring menopang kedua sisi mushaf yang terbuka.',.94,1.81,0],
 ['Sambungan silang','Kedua papan bertemu di tengah sehingga rehal dapat dibuka atau dilipat.',0,1.08,.73],
 ['Kaki','Ujung bawah papan bertumpu pada lantai dan menjaga mushaf tetap terangkat.',-1.13,.22,.48]
],m=>{
 for(const s of [-1,1]){
 const board=group(m,0,1.12,0);board.rotation.z=s*.68
 box(board,wood,0,0,0,3.36,.14,1.55)
 for(const z of [-.7,.7])box(board,gold,0,.078,z,3.22,.014,.04)
 ring(board,gold,s, .082,0,.49,.027,8).rotation.x=pi/2
 }
 cyl(m,gold,0,1.12,0,.11,1.7).rotation.x=pi/2
},-.28)
exhibit('Sajadah','Salat · Tekstil',7,-15,[
 ['Motif ceruk','Motif berbentuk lengkung menyerupai mihrab. Ujung ini biasa diarahkan ke kiblat saat sajadah dibentangkan.',0,2.19,.22],
 ['Bidang tengah','Bagian ini menjadi alas saat berdiri, duduk, dan sujud. Jaga kebersihannya sebelum salat.',0,1.26,.48],
 ['Rumbai','Benang yang terurai di ujung kain merupakan bagian dari penyelesaian tenun.',.53,.14,.82]
],m=>{
 const g=group(m,0,1.53,.46);g.rotation.x=-.26
 box(g,green,0,0,0,1.99,2.9,.045)
 plane(g,jade,0,0,.026,1.92,2.84)
 for(const s of [-1,1]){
 box(g,gold,.85*s,0,.04,.045,2.64,.02)
 box(g,gold,0,s*1.31,.04,1.75,.042,.02)
 box(g,ivory,.66*s,-.33,.045,.034,1.5,.02)
 for(let i=-15;i<=15;i++)cyl(g,ivory,i*.061,s*1.51,0,.013,.15,5)
 }
 mesh(g,new T.TorusGeometry(.66,.028,6,40,pi),ivory,0,.42,.05)
 ring(g,gold,0,-.3,.05,.38,.02,8)
})
exhibit('Tasbih','Zikir · Kerajinan',-7,-25,[
 ['Butiran','Setiap butir dapat digeser dengan jari untuk membantu menghitung bacaan zikir.',-1,1.96,0],
 ['Benang','Benang menyatukan rangkaian butir menjadi satu lingkaran.',.98,1.58,0],
 ['Rumbai','Untaian benang di ujung tasbih menjadi hiasan sekaligus penanda pertemuan kedua ujung rangkaian.',0,.28,0]
],m=>{
 ring(m,gold,0,1.79,0,1,.028)
 for(let i=0;i<33;i++)ball(m,i%11?teal:gold,Math.sin(i*2*pi/33),1.79-Math.cos(i*2*pi/33),0,.088)
 cyl(m,gold,0,.64,0,.074,.29)
 for(let i=-6;i<=6;i++)cyl(m,bronze,i*.018,.27,0,.014,.49).rotation.z=i*.06
})
exhibit('Astrolab','Ilmu falak · Instrumen',7,-25,[
 ['Mater','Badan utama berbentuk piringan menampung lapisan astrolab. Skala terukir mengelilingi tepinya.',-1.13,1.54,0],
 ['Rete','Kerangka yang berputar ini mewakili peta langit. Ujung penunjuk pada instrumen asli menandai bintang tertentu.',.55,2.03,.15],
 ['Poros','Pasak tengah menahan lapisan-lapisan pada satu pusat rotasi. Model ini memperlihatkan susunannya secara sederhana.',0,1.38,.24]
],m=>{
 cyl(m,bronze,0,1.38,0,1.3,.14,96).rotation.x=pi/2
 for(const r of [1.28,1.07,.95,.53,.24])ring(m,gold,0,1.38,.1,r,.025)
 for(let i=0;i<72;i++){
 const g=group(m,0,1.38,.1);g.rotation.z=i*pi/36
 box(g,ink,0,1.17,0,.018,i%3?.083:.17,.02)
 if(i%9===0){box(g,gold,0,.54,.05,.045,1,.04);ring(g,gold,0,.68,.05,.24,.02)}
 }
 ball(m,ink,0,1.38,.2,.107);ring(m,gold,0,2.87,0,.2,.048)
})
import {rooms} from './lessons.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
const marble=new Reflector(new T.PlaneGeometry(36,60),{textureWidth:512,textureHeight:512,color:0x999999,clipBias:.002})
marble.rotation.x=-pi/2;marble.position.y=.003;marble.material.transparent=true
marble.material.fragmentShader=marble.material.fragmentShader.replace('color ), 1.0','color ), 0.32')
hall.add(marble)
const glowMap=texture(c=>{
 const gradient=c.createRadialGradient(256,256,0,256,256,256)
 for(const [stop,color] of [[0,'#fff7bf'],[.13,'#ffbf6780'],[.48,'#f7983e25'],[1,'#ff883300']])gradient.addColorStop(stop,color)
 c.fillStyle=gradient;c.fillRect(0,0,512,512)
},512)
const glowMat=new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false})
function halo(parent,x,y,z,size){
 const glow=new T.Sprite(glowMat);glow.scale.setScalar(size);glow.position.set(x,y,z);parent.add(glow)
}
for(const z of [-20,0,20]){
 for(let k=0;k<12;k++)halo(hall,3.5*Math.sin(k*pi/6),9,z+3.5*Math.cos(k*pi/6),4.4)
}
function inscription(parent,text,sub,bg,y,z,w,h){
 const map=texture((c,n)=>{
 c.scale(n/512,n/512);n=512
 c.fillStyle=bg;c.fillRect(0,0,n,n)
 c.strokeStyle='#dcb676';c.lineWidth=4;c.strokeRect(6,7,n-12,n-14)
 c.save();c.scale(1,w/h);c.fillStyle='#ffe7ac';c.textAlign='center';c.textBaseline='middle'
 c.font='52px Georgia, serif';c.fillText(text,n/2,n*h/w*(sub?.34:.5),460)
 if(sub){c.font='44px "Noto Naskh Arabic",serif';c.fillText(sub,n/2,n*h/w*.72,445)}
 c.restore()
 },sub?512:384)
 plane(parent,map,0,y,z,w,h,false,true)
}
const hub=group(hall),sphere=group(hub,0,0,10)
plane(sphere,shadow,0,.03,0,10,10,true,true)
for(const [y,r,h,c] of [[.12,3.2,.24,ink],[.26,3.1,.06,gold],[.48,2.88,.42,green],[.74,2.93,.09,gold],[.84,2.8,.11,ink],[1,1.55,.25,bronze],[1.24,1.25,.26,gold]])
 cyl(sphere,c,0,y,0,r,h,80)
for(let j=0;j<6;j++){
 const orbit=ring(sphere,j%2?bronze:gold,0,3.93,0,2.25+j*.12,j===5?.085:.043,96)
 orbit.rotation.set(j*.38,.3+j*.51,j*.21)
}
for(let k=0;k<36;k++){
 const a=k*pi/18
 ball(sphere,gold,2.86*Math.cos(a),3.93+2.86*Math.sin(a),0,k%3?.052:.12)
}
const core=mesh(sphere,new T.IcosahedronGeometry(1.39,1),teal,0,3.93,0)
core.material.flatShading=true
const net=new T.LineSegments(new T.EdgesGeometry(core.geometry),new T.LineBasicMaterial({color:gold}))
net.position.copy(core.position);sphere.add(net)
for(let k=0;k<8;k++){
 const a=k*pi/4
 halo(sphere,2.84*Math.cos(a),3.93+2.84*Math.sin(a),.18,1.45)
}
batch(sphere)
const portals=rooms.map(([name,ar,tint],i)=>{
 const side=i%2?1:-1,gate=group(hub,side*8.65,0,16-Math.floor(i/2)*7.7)
 gate.rotation.y=-side*1.1
 const frame=group(gate)
 box(frame,ink,0,3.15,0,5,6.3,.8)
 const enamel=pattern(tint,'#997043')
 plane(gate,enamel,0,2.85,.44,3.95,5.5)
 for(const s of [-1,1]){
  pillar(frame,s*2.38,0)
  box(frame,gold,s*2,2.88,.47,.09,5.76,.1)
  box(frame,bronze,s*.08,2.72,.5,.06,5.4,.08)
  ring(frame,gold,s*.35,2.2,.54,.18,.044)
  lamp(frame,s*2.4,4.55,1)
  halo(gate,s*2.4,4.55,1.28,3.6)
 }
 for(const r of [2,2.35,2.55])mesh(frame,new T.TorusGeometry(r,r===2.35?.26:.065,8,40,pi),r===2.35?ink:gold,0,5.8,.44)
 const crown=cyl(frame,ink,0,5.8,.04,2.2,.76,48);crown.rotation.x=pi/2
 for(const a of [0,pi/4])ring(frame,gold,0,6.65,.55,.78,.045,4).rotation.z=a
 ring(frame,gold,0,6.65,.55,.55,.027,8)
 inscription(gate,name,ar,tint,4.25,.58,3.88,1.65)
 for(const z of [.6,1])box(frame,bronze,0,.07,z,5.5,.14,.55)
 plane(gate,shadow,0,.025,0,9,7,true,true)
 batch(frame)
 const tag=document.createElement('button');tag.className='tag';tag.textContent=name+'　›';tag.onclick=()=>enter(i);$('#tags').append(tag)
 return {stand:gate,tag,top:8.4,room:i}
})
const old=exhibits.slice()
const shelves=group(hall),library=group(shelves)
for(const side of [-1,1]){
 for(let j=0;j<5;j++){
 const shelf=group(library,side*9.7,0,18-j*7.9);shelf.rotation.y=-side*pi/2
 box(shelf,wood,0,3.2,0,7.8,6.4,.48)
 for(let y=0;y<6;y++){
 box(shelf,bronze,0,y+.42,.42,7.8,.12,.48)
 for(let k=0;k<29;k++){
 const height=.53+Math.random()*.33
 box(shelf,[green,ink,wood,0x6c2921,0x644735,bronze][(j+y+k*k+Math.floor(k/2))%6],-3.64+k*.26,.48+y+height/2,.4,.235,height,.36)
 }
 }
 for(let x of [-3.8,0,3.8])box(shelf,gold,x,3.2,.65,.08,6.4,.1)
 lamp(shelf,0,7.4,1)
 }
}
batch(library)
// Dekorasi dan warna disesuaikan dengan bidang belajar.
const pennants=group(shelves)
const furnishings=Array.from({length:3},()=>group(shelves))
for(const s of [-1,1]){
 const wing=group(furnishings[0],s*8,0,10)
 for(let j=0;j<4;j++){
  const globe=group(wing,0,0,-j*8)
  cyl(globe,bronze,0,1.4,0,.09,2.8)
  cyl(globe,gold,0,.12,0,.71,.2)
  for(let a=0;a<4;a++)ring(globe,gold,0,3.3,0,.96,.035).rotation.y=a*pi/4
  ball(globe,teal,0,3.3,0,.6)
 }
 for(let j=0;j<5;j++){
 const table=group(furnishings[1],s*8,0,13-j*7.6)
 cyl(table,wood,0,.7,0,.27,1.4,8)
 cyl(table,bronze,0,1.41,0,1.05,.15,8)
 for(let k=0;k<4;k++){
 const volume=group(table,0,1.58+.23*k,0);volume.rotation.y=s*(.36+k*.24)
 box(volume,ivory,0,0,0,1.2,.16,.86)
 for(const y of [-.095,.095])box(volume,[green,wood,ink,bronze][k],0,y,0,1.27,.03,.91)
 box(volume,gold,0,0,.44,1.26,.21,.032)
 }
 const vase=group(furnishings[2],s*8,0,12-j*7.5)
 cyl(vase,green,0,.72,0,.52,1.4,12);cyl(vase,gold,0,1.38,0,.55,.1)
 for(let k=0;k<13;k++){
 const a=k*2.4,r=.76-Math.random()*.52
 const leaf=ball(vase,k%2?0x377952:0x215440,Math.sin(a)*r,3-r,Math.cos(a)*r,1)
 leaf.scale.set(.18,1.6-r,.21);leaf.rotation.set(.64*Math.cos(a),0,-.64*Math.sin(a))
 }
 }
}
furnishings.forEach(batch)
function styleRoom(i){
 furnishings.forEach((g,k)=>g.visible=k===[0,2,1,1,2,1,0,2,0,1,2,1][i])
 pennants.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}})
 pennants.clear()
 if(i<0)return
 const [name,arabic,color]=rooms[i]
 for(const s of [-1,1]){
 const flag=group(pennants,s*5.4,0,1)
 inscription(flag,name,arabic,color,6.35,0,5,2.75)
 }
}

const extras=[[7],[5],[],[3],[],[],[],[4],[0,1,2,6,8],[],[],[]]
let room=-1,active=portals
const cache=new Map()
function lessons(i){
 if(cache.has(i))return cache.get(i)
 const [name,ar,color,units]=rooms[i]
 const list=units.map(([topic,source,...lines],j)=>{
 const entries=lines.map(str=>str.split('|'))
 const parts=entries.map(([arabic,title,body],k)=>[title,body,-1.38,2.52-k*.91,.16,arabic])
 exhibit(topic,name+' · '+source,[0,-5.7,5.7][j],[10,5,5][j],parts,m=>{
 box(m,bronze,0,1.6,0,3.22,3.17,.21)
 box(m,ink,0,1.6,.11,3.14,3.09,.045)
 for(const s of [-1,1]){
 cyl(m,gold,s*1.62,1.59,0,.055,3.27)
 ball(m,gold,s*1.62,3.27,0,.094)
 }
 entries.forEach(([arabic],k)=>inscription(m,arabic,'',color,2.52-k*.91,.15,2.56,.84))
 })
 return exhibits.at(-1)
 })
 extras[i].forEach((id,k)=>{
 const obj=old[id];obj.stand.position.set(k%2?5:-5,0,-4-8*Math.floor(k/2));list.push(obj)
 })
 cache.set(i,list);return list
}
function item(parent,label,number,fn){
 const b=document.createElement('button')
 b.innerHTML='<small>'+number+'</small>'+label+'<span>↗</span>'
 b.onclick=fn;parent.append(b)
}
function directory(){
 const nav=$('nav');nav.replaceChildren()
 if(room!==-1){
 item(nav,'Kembali ke aula','◇',()=>enter(-1))
 active.forEach((o,i)=>item(nav,o.name,'0'+(i+1),()=>openModel(exhibits.indexOf(o))))
 const divider=document.createElement('small');divider.textContent='Pindah ruang';nav.append(divider)
 }
 rooms.forEach(([name],i)=>item(nav,name,String(i+1).padStart(2,'0'),()=>enter(i)))
 $('dialog').scrollTop=0
}
function enter(i){
 modal.close();reset();room=i
 styleRoom(i);hub.visible=i===-1;shelves.visible=i!==-1
 active=i===-1?portals:lessons(i)
 for(const o of [...exhibits,...portals]){o.stand.visible=active.includes(o);o.tag.hidden=true}
 $('#location').textContent=i===-1?'Aula utama':rooms[i][0]
 $('#list').textContent=i===-1?'☷　12 Ruang':'☷　Materi'
 $('#home').hidden=i===-1
 $('#heading').textContent=i===-1?'Ruang belajar':rooms[i][0]
 $('#count').textContent=i===-1?'Bayt Al-‘Ilm':active.length+' koleksi'
 $('footer').textContent=i===-1?'Pilih pintu atau buka 12 Ruang':'Ketuk koleksi untuk membaca'
 viewer.set(0,2.68,i===-1?26:18.7);yaw=0;pitch=.06;dirty=true
 scene.fog.color.set(i===-1?0x132e39:rooms[i][2])
 $('#flash').animate([{opacity:.85},{opacity:0}],{duration:520})
 directory()
}

// Mode inspeksi memakai salinan model agar posisi pengunjung tetap tersimpan.
const studio=group(scene),pivot=group(studio)
studio.visible=false
const backdrop=texture(c=>{
 const fill=c.createRadialGradient(256,245,10,256,245,320)
 fill.addColorStop(0,'#205957');fill.addColorStop(.62,'#0b292e');fill.addColorStop(1,'#041219')
 c.fillStyle=fill;c.fillRect(0,0,512,512)
 c.strokeStyle='#b9f3ee19';c.lineWidth=.75
 for(let r of [152,157,211,250]){c.beginPath();c.arc(256,256,r,0,pi*2);c.stroke()}
 for(let i=0;i<120;i++){c.save();c.translate(256,256);c.rotate(i*pi/60);c.fillRect(0,204,1,5);c.restore()}
})
const fog=scene.fog,bg=scene.background,viewer=new T.Vector3(0,2.65,20)
let dirty=true,sel,part=0,angle=0,tilt=0,drag,keys={},stick=new T.Vector2(),joyId,zoom=1
const modal=$('dialog')
$('#list').onclick=()=>{reset();modal.showModal();modal.scrollTop=0};$('#home').onclick=()=>enter(-1)
$('#close').onclick=()=>modal.close()
function reset(){dirty=true;keys={};stick.set(0,0);joyId=null;$('#stick').style.transform='';drag=null}
function openModel(i){
 modal.close();reset();sel=exhibits[i];hall.visible=false;studio.visible=true
 document.body.classList.add('focus');scene.background=backdrop;scene.fog=null
 pivot.clear()
 const copy=sel.model.clone();copy.rotation.set(0,0,0);copy.position.copy(sel.center).negate();pivot.add(copy)
 $('#category').textContent=sel.category;$('h1').textContent=sel.name
 $('#pins').replaceChildren();$('#dots').replaceChildren()
 sel.parts.forEach((p,k)=>{
 const b=document.createElement('button');b.className='point';b.textContent=k+1;b.title=p[0]
 b.onclick=()=>choose(k);$('#pins').append(b);$('#dots').append(document.createElement('i'))
 })
 zoom=1.19;choose(0);resize()
}
function choose(k){
 dirty=true;part=(k+sel.parts.length)%sel.parts.length
 angle=sel.angle;tilt=0
 if(sel.name==="Wudu"&&part===2)tilt=.42
 if(sel.name==="Ka’bah"&&part===3)angle=-.8
 if(sel.name==="Mimbar"&&part===2)tilt=.45
 const [title,body]=sel.parts[part]
 $('#arabic').textContent=sel.parts[part][5]||''; $('h2').textContent=title;$('p').textContent=body
 for(const id of ['#pins','#dots'])Array.from($(id).children).forEach((b,i)=>b.classList.toggle('on',i===part))
 $('aside').scrollTop=0
}
$('#next').onclick=()=>choose(part+1);$('#prev').onclick=()=>choose(part-1)
$('#back').onclick=()=>{
 sel=null;reset();studio.visible=false;hall.visible=true;scene.background=bg;scene.fog=fog
 document.body.classList.remove('focus');resize()
}
const mobile=()=>innerWidth<=850&&innerHeight>540
function resize(){
 dirty=true
 const w=innerWidth,h=innerHeight
 renderer.setSize(w,h);cam.aspect=w/h;cam.fov=sel?42:w<h?72:61
 cam.clearViewOffset()
 if(sel)cam.setViewOffset(w,h,mobile()?0:w*.18,mobile()?h*.17:0,w,h)
 cam.updateProjectionMatrix()
}
onresize=resize;resize()
onkeydown=e=>{
 if(modal.open)return
 if(sel){if(e.key==='Escape')$('#back').click();else if(e.key==='ArrowRight')choose(part+1);else if(e.key==='ArrowLeft')choose(part-1)}
 else keys[e.key.toLowerCase()]=1
}
onkeyup=e=>{dirty=true;keys[e.key.toLowerCase()]=0}
onblur=reset
const joy=$('#joy')
joy.onpointerdown=e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(e.pointerId!==joyId)return
 const b=joy.getBoundingClientRect(),r=b.width/2
 stick.set(e.clientX-b.x-r,e.clientY-b.y-r).divideScalar(r-24).clampLength(0,1)
 $('#stick').style.transform='translate('+stick.x*(r-24)+'px,'+stick.y*(r-24)+'px)'
}
joy.onlostpointercapture=e=>{if(e.pointerId===joyId){dirty=true;joyId=null;stick.set(0,0);$('#stick').style.transform=''}}
let yaw=0,pitch=0
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0]}
canvas.onpointermove=e=>{
 if(!drag)return;dirty=true
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)]
 if(sel){angle+=dx*.011;tilt=T.MathUtils.clamp(tilt+dy*.009,-1.25,1.25)}
 else{yaw+=dx*.005;pitch=T.MathUtils.clamp(pitch+dy*.004,-1,1)}
}
canvas.onpointercancel=()=>{dirty=true;drag=null}
canvas.onpointerup=e=>{
 dirty=true
 if(drag&&drag[2]<7&&!sel){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 let hit=ray.intersectObjects(active.map(o=>o.stand),true).find(h=>h.object.material.map!==shadow)?.object
 if(hit){while(hit&&!active.some(o=>o.stand===hit))hit=hit.parent;const o=active.find(a=>a.stand===hit);if(o){if(room===-1)enter(o.room);else openModel(exhibits.indexOf(o))}}
 }
 drag=null
}
const clock=new T.Clock(),v=new T.Vector3(),proj=new T.Vector3()
function project(el,pt){
 pt.project(cam)
 const x=(pt.x+1)*innerWidth/2,y=(1-pt.y)*innerHeight/2
 el.style.left=x+'px';el.style.top=y+'px'
 return [x,y]
}
function inspect(dt){
 const smooth=1-Math.exp(-12*dt)
 pivot.rotation.y+=(angle-pivot.rotation.y)*smooth
 pivot.rotation.x+=(tilt-pivot.rotation.x)*smooth
 zoom+=(1-zoom)*smooth
 cam.position.set(0,0,zoom*Math.max(mobile()?9.1:6.85,5.95/cam.aspect))
 cam.rotation.set(0,0,0);cam.updateMatrixWorld();pivot.updateMatrixWorld()
 sel.parts.forEach((p,k)=>{
 const pt=proj.set(p[2],p[3],p[4]).sub(sel.center).applyMatrix4(pivot.matrixWorld)
 const [x,y]=project($("#pins").children[k],pt)
 $("#pins").children[k].style.zIndex=k===part?1:0
 if(k===part){
 const rect=$('aside').getBoundingClientRect()
 const endX=mobile()?rect.left+44:rect.left,endY=mobile()?rect.top:rect.top+84
 $('#wire path').setAttribute('d','M'+x+' '+y+' L'+endX+' '+(mobile()?y+22:endY)+' L'+endX+' '+endY)
 }
 })
}
function walk(dt){
 v.set(stick.x+(keys.d||0)-(keys.a||0),0,stick.y+(keys.s||0)-(keys.w||0)).clampLength(0,1).multiplyScalar(dt*5.8).applyAxisAngle(new T.Vector3(0,1,0),yaw)
 for(const axis of ['x','z']){
 const prev=viewer[axis],limit=axis==='x'?(room===-1?14.8:6.78):28.5
 viewer[axis]=T.MathUtils.clamp(prev+v[axis],-limit,limit)
 if((room===-1&&Math.hypot(viewer.x,viewer.z-10)<3.55)||active.some(({stand:s})=>Math.hypot(viewer.x-s.position.x,viewer.z-s.position.z)<2.87)||
 Math.hypot(Math.abs(viewer.x)-12,viewer.z-Math.round(viewer.z/10)*10)<1.1)viewer[axis]=prev
 }
 if(room===-1){
 for(const o of portals){
 const local=o.stand.worldToLocal(viewer.clone())
 if(Math.abs(local.x)<2&&local.z>0&&local.z<3.28){enter(o.room);break}
 }
 }
 cam.position.copy(viewer);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 const placed=[]
 for(const o of [...active].sort((a,b)=>a.stand.position.distanceTo(viewer)-b.stand.position.distanceTo(viewer))){
 const pt=proj.copy(o.stand.position);pt.y=o.top;if(room===-1&&pt.distanceTo(viewer)<10)pt.y=3.3
 const dist=pt.distanceTo(viewer),[x,y]=project(o.tag,pt)
 o.tag.hidden=dist>23||pt.z>1||pt.z<0||x<56||x>innerWidth-56||y<90||y>innerHeight-64||placed.some(([a,b])=>Math.abs(a-x)<128&&Math.abs(b-y)<64)
 if(!o.tag.hidden)placed.push([x,y])
 }
}
enter(-1)
renderer.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.08)
 if(!dirty&&!stick.lengthSq()&&!Object.values(keys).some(Boolean)&&(!sel||Math.abs(angle-pivot.rotation.y)+Math.abs(tilt-pivot.rotation.x)+Math.abs(1-zoom)<.001))return
 dirty=false
 if(sel)inspect(dt);else walk(dt)
 marble.visible=!(innerWidth<850&&(stick.lengthSq()>0||drag||Object.values(keys).some(Boolean)))
 renderer.render(scene,cam)
})
