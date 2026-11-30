import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const canvas = document.querySelector("#coffee3d");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.FogExp2(0x050505, 0.045);

const camera = new THREE.PerspectiveCamera(42, innerWidth/innerHeight, .1, 100);
camera.position.set(0.2, 1.1, 7.2);

const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

scene.add(new THREE.HemisphereLight(0xbfa77e, 0x090706, 1.4));
const key = new THREE.DirectionalLight(0xffffff, 5);
key.position.set(-3,5,5);
key.castShadow = true;
scene.add(key);
const rim = new THREE.PointLight(0xb98b55, 20, 10);
rim.position.set(3,2,2);
scene.add(rim);

const group = new THREE.Group();
group.position.y = -0.25;
scene.add(group);

// Ground
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(5, 64),
  new THREE.MeshStandardMaterial({color:0x070707, roughness:.25, metalness:.7})
);
ground.rotation.x = -Math.PI/2;
ground.position.y = -2.25;
ground.scale.set(1,1,.7);
ground.receiveShadow = true;
scene.add(ground);

// Glass cylinder
const glassMat = new THREE.MeshPhysicalMaterial({
  color:0xdfe8e8, transparent:true, opacity:.18, roughness:.05,
  metalness:.08, transmission:.55, thickness:.12
});
const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.18,1.02,3.8,64,1,true), glassMat);
glass.castShadow=true; glass.receiveShadow=true;
group.add(glass);

// Coffee
const coffeeMat = new THREE.MeshPhysicalMaterial({
  color:0x301306, roughness:.18, metalness:.05, clearcoat:.5
});
const coffee = new THREE.Mesh(new THREE.CylinderGeometry(1.03,.92,2.72,64), coffeeMat);
coffee.position.y=-.45;
coffee.castShadow=true;
group.add(coffee);

// Coffee surface
const surface = new THREE.Mesh(new THREE.CylinderGeometry(1.035,1.035,.055,64), new THREE.MeshStandardMaterial({color:0x6b3618,roughness:.12}));
surface.position.y=.91;
group.add(surface);

// Ice cubes
const iceMat = new THREE.MeshPhysicalMaterial({
  color:0xdceeff, transmission:.85, transparent:true, opacity:.62,
  roughness:.05, metalness:0, thickness:.2
});
for(let i=0;i<7;i++){
  const s=.48+Math.random()*.18;
  const cube=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),iceMat);
  cube.position.set((Math.random()-.5)*1.35, .7+Math.random()*1.45, (Math.random()-.5)*.9);
  cube.rotation.set(Math.random()*1,Math.random()*1,Math.random()*1);
  cube.castShadow=true;
  cube.userData={baseY:cube.position.y, phase:Math.random()*Math.PI*2, speed:.6+Math.random()*.6};
  group.add(cube);
}

// Condensation droplets
const dropMat=new THREE.MeshPhysicalMaterial({color:0xd7f2ff,transparent:true,opacity:.55,roughness:.05,transmission:.4});
for(let i=0;i<28;i++){
  const d=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.035,12,12),dropMat);
  const a=Math.random()*Math.PI*2, y=-1.6+Math.random()*3;
  d.position.set(Math.cos(a)*1.05,y,Math.sin(a)*1.05);
  group.add(d);
}

// Splash rings/particles
const splashGroup=new THREE.Group();
group.add(splashGroup);
const splashMat=new THREE.MeshStandardMaterial({color:0x9a5a2d,roughness:.15,transparent:true,opacity:.75});
for(let i=0;i<42;i++){
  const p=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.05,10,10),splashMat);
  const a=Math.random()*Math.PI*2, r=.7+Math.random()*.9;
  p.position.set(Math.cos(a)*r,.95+Math.random()*.35,Math.sin(a)*r);
  p.userData={a,r,phase:Math.random()*6.28};
  splashGroup.add(p);
}

// subtle brand ring
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.008,12,96),new THREE.MeshBasicMaterial({color:0xb99b69,transparent:true,opacity:.5}));
ring.position.y=-2.05;
ring.rotation.x=Math.PI/2;
group.add(ring);

let targetX=0, targetY=0;
addEventListener("pointermove", e=>{
  targetX=(e.clientX/innerWidth-.5)*.7;
  targetY=(e.clientY/innerHeight-.5)*.35;
});
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  group.rotation.y += (targetX-group.rotation.y)*.025;
  group.rotation.x += (targetY-group.rotation.x)*.025;
  group.position.y=-.25+Math.sin(t*.65)*.06;
  group.scale.setScalar(1+Math.sin(t*.5)*.008);

  group.children.forEach(o=>{
    if(o.userData && o.userData.baseY){
      o.position.y=o.userData.baseY+Math.sin(t*o.userData.speed+o.userData.phase)*.08;
      o.rotation.x+=.002; o.rotation.y+=.003;
    }
  });
  splashGroup.children.forEach((p,i)=>{
    const u=p.userData;
    p.position.y=.95+Math.sin(t*1.2+u.phase)*.18;
    p.position.x=Math.cos(u.a+t*.12)*u.r;
    p.position.z=Math.sin(u.a+t*.12)*u.r;
  });
  ring.rotation.z=t*.08;
  renderer.render(scene,camera);
}
animate();

// Loader
window.addEventListener("load",()=>setTimeout(()=>document.querySelector(".loader").classList.add("done"),850));

// Scroll reveal
const revealEls=document.querySelectorAll(".reveal");
const io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.animate(
        [{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:800,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"}
      );
      io.unobserve(e.target);
    }
  });
},{threshold:.15});
revealEls.forEach(e=>{e.style.opacity=0;io.observe(e)});

// Tiny parallax on final background
addEventListener("scroll",()=>{
  const bg=document.querySelector(".final-bg");
  if(bg) bg.style.transform=`translateY(${scrollY*.03}px)`;
},{passive:true});
