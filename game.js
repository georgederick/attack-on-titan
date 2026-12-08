(()=>{
"use strict";
const $=i=>document.getElementById(i),T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rd=Math.random,clamp=T.MathUtils.clamp,TAU=Math.PI*2;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=f=>{const s=Math.sin(f*127.1+311.7)*43758.5453;return s-Math.floor(s)};
let _s=20261208;const rnd=()=>{_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const DBG=location.hash.indexOf('dbg')>=0;

/* ---------- textos de cada coração ---------- */
const TX=["Você deixa qualquer dia meu muito mais feliz.","O seu sorriso é a coisa mais linda desse mundo.","Eu torço por cada sonho seu.","Com você, até o silêncio é bomkkk.","Que sorte a minha ter você conhecido alguém tão incrivel.","É a mulher mais maravilhosa de todasss.","Você é a primeira pessoa em quem eu penso.","Tem uma coisa que eu guardei pra te dizer..."];
const COLS=[0xff4fa3,0x35e0ff,0xffe14d,0xb46bff,0xff5a5a,0x5cff9d,0xff9a3d,0x6aa8ff];
const HP='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

/* ---------- renderer (resolução adaptativa pra rodar liso no celular) ---------- */
const canvas=$('c');
const R=new T.WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});
const sc=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.5,1300);
const FOG_A=new T.Color(0xd9a3a0),FOG_B=new T.Color(0xffe3b8);
sc.fog=new T.Fog(FOG_A.getHex(),90,760);
let qual=1,baseFov=66;const DPR=Math.min(window.devicePixelRatio||1,3);
const qm=location.hash.match(/q=([\d.]+)/);if(qm)qual=+qm[1];
function fit(){const w=innerWidth||360,h=innerHeight||640,s=Math.min(DPR,Math.sqrt(.95e6/(w*h)))*qual;
R.setPixelRatio(1);R.setSize(Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)),false);
const a=w/h;cam.aspect=a;baseFov=a<.75?80:a<1.2?72:64;cam.updateProjectionMatrix()}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));fit();

const hemi=new T.HemisphereLight(0xffd7c8,0x4c6e3c,1.0),dl=new T.DirectionalLight(0xffd9a8,.85);dl.position.set(50,110,90);sc.add(hemi,dl);

/* ---------- texturas procedurais ---------- */
const cvT=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=2;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const GL=cvT(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const HT_=cvT(64,64,x=>{x.scale(64/24,64/24);x.fillStyle='#fff';x.fill(new Path2D(HP))});
const PETAL=cvT(32,32,x=>{const g=x.createRadialGradient(16,16,1,16,16,14);g.addColorStop(0,'#fff');g.addColorStop(.7,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(16,16,8,13,.6,0,TAU);x.fill()});
const DAISY=cvT(32,32,x=>{x.fillStyle='#fff';for(let i=0;i<6;i++){x.save();x.translate(16,16);x.rotate(i*TAU/6);x.beginPath();x.ellipse(0,-8,4.2,8,0,0,TAU);x.fill();x.restore()}x.fillStyle='#ffd24a';x.beginPath();x.arc(16,16,4.2,0,TAU);x.fill()});
const PUFF=cvT(128,64,x=>{for(let i=0;i<14;i++){const cx=22+rnd()*84,cy=34+rnd()*8-Math.abs(cx-64)*.22,r=12+rnd()*14,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,64)}});
const WALLTEX=cvT(128,128,(x,w,h)=>{x.fillStyle='#b9ab95';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=150+rnd()*70|0;x.fillStyle=`rgba(${v},${v-8},${v-24},.35)`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}
x.strokeStyle='rgba(60,48,40,.55)';x.lineWidth=3;x.strokeRect(1.5,1.5,w-3,h-3);x.lineWidth=1.5;x.strokeStyle='rgba(60,48,40,.3)';for(let i=0;i<3;i++){x.beginPath();let px=rnd()*w,py=rnd()*h;x.moveTo(px,py);for(let k=0;k<5;k++){px+=rnd()*16-8;py+=rnd()*14;x.lineTo(px,py)}x.stroke()}
for(let i=0;i<24;i++){x.fillStyle=`rgba(${70+rnd()*40|0},${120+rnd()*50|0},60,.4)`;x.fillRect(rnd()*w,h-8-rnd()*16,2+rnd()*5,2+rnd()*5)}},true);
const GRASS=cvT(128,128,(x,w,h)=>{x.fillStyle='#7d9a6a';x.fillRect(0,0,w,h);for(let i=0;i<1100;i++){const l=rnd();x.strokeStyle=l<.5?`rgba(40,90,40,${.15+rnd()*.25})`:`rgba(190,230,120,${.1+rnd()*.25})`;x.lineWidth=1+rnd();const px=rnd()*w,py=rnd()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd()*4-2,py-3-rnd()*5);x.stroke()}},true);
GRASS.repeat.set(48,80);
const EMB=new T.Texture();EMB.anisotropy=4;{const im=new Image();im.onload=()=>{EMB.image=im;EMB.needsUpdate=true};im.src=(window.ASSETS&&ASSETS.emblem)||'assets/emblem.png'}
if(window.ASSETS){const a=$('emb1'),b=$('emb2'),c=$('cut').firstElementChild;a.src=b.src=ASSETS.emblem;c.src=ASSETS.silhouette;if(c.decode)c.decode().catch(()=>{})}

/* ---------- ruído / terreno ---------- */
const hn=(x,z)=>Math.sin(x*.021+1.3)*Math.cos(z*.017)+.5*Math.sin(x*.047+z*.031)+.25*Math.sin(x*.11-z*.09);
const terr=(x,z)=>{const ax=Math.abs(x),k=sstep(40,170,ax);return hn(x,z)*(.55+k*13)+k*10};

/* ---------- céu ---------- */
const sample=(stops,t,c)=>{for(let i=1;i<stops.length;i++){if(t<=stops[i][0]){const a=stops[i-1],b=stops[i],k=(t-a[0])/(b[0]-a[0]);return c.setHex(a[1]).lerp(new T.Color(b[1]),k)}}return c.setHex(stops[stops.length-1][1])};
function dome(r,stops,opacity){const g=new T.SphereGeometry(r,28,18),p=g.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
for(let i=0;i<p.count;i++){sample(stops,clamp(p.getY(i)/r,0,1),c);col.set([c.r,c.g,c.b],i*3)}
g.setAttribute('color',new T.BufferAttribute(col,3));
const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,transparent:opacity<1,opacity}));m.renderOrder=-10;m.frustumCulled=false;return m}
const skyG=new T.Group();sc.add(skyG);
const duskD=dome(900,[[0,0xd9a3a0],[.1,0xf2a98f],[.3,0xc27a9f],[.6,0x6c5a9c],[1,0x232c5c]],1);
const dawnD=dome(895,[[0,0xffe3b8],[.1,0xffd2a0],[.3,0xf7c6b6],[.6,0x9ec9ee],[1,0x5a97dc]],0);dawnD.renderOrder=-9;dawnD.material.depthWrite=false;
skyG.add(duskD,dawnD);
const stars=(()=>{const n=220,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*TAU,e=.25+rnd()*.75,r=860;p[i*3]=Math.cos(a)*Math.sqrt(1-e*e)*r;p[i*3+1]=e*r;p[i*3+2]=Math.sin(a)*Math.sqrt(1-e*e)*r}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({size:2.4,sizeAttenuation:false,color:0xfff4e0,transparent:true,opacity:.85,fog:false,depthWrite:false}));m.renderOrder=-8;m.frustumCulled=false;return m})();skyG.add(stars);
function ring(rad,hh,seed,tint){const g=new T.CylinderGeometry(rad,rad,200,120,1,true),p=g.attributes.position;
for(let i=0;i<p.count;i++){if(p.getY(i)>0){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,hh*(.55+.28*Math.sin(a*3+seed)+.18*Math.sin(a*7+seed*2)+.09*Math.sin(a*17+seed*3)+.05*Math.sin(a*41)))}else p.setY(i,-70)}
g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3),3));
const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false}));m.frustumCulled=false;m.userData={tint:new T.Color(tint)};m.renderOrder=-7;return m}
const mtn1=ring(860,95,1.3,0x7b6fa6),mtn2=ring(790,52,4.1,0x6c82a2);skyG.add(mtn1,mtn2);
const _c1=new T.Color(),_c2=new T.Color();
function ringCol(m,fog,k){const a=m.geometry.attributes.color,p=m.geometry.attributes.position;_c1.copy(fog);_c2.copy(m.userData.tint).lerp(fog,k);
for(let i=0;i<p.count;i++){const c=p.getY(i)>0?_c2:_c1;a.setXYZ(i,c.r,c.g,c.b)}a.needsUpdate=true}
const clouds=new T.Group();skyG.add(clouds);const cloudMats=[];
for(let i=0;i<16;i++){const m=new T.SpriteMaterial({map:PUFF,color:0xffc7c0,transparent:true,opacity:.8,fog:false,depthWrite:false});cloudMats.push(m);const s=new T.Sprite(m),a=(rnd()-.5)*3.6-Math.PI/2,r=640+rnd()*120;s.position.set(Math.cos(a)*r,130+rnd()*190,Math.sin(a)*r);s.scale.set(280+rnd()*220,110+rnd()*60,1);clouds.add(s)}
const sunHalo=new T.Sprite(new T.SpriteMaterial({map:GL,color:0xff9f7a,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:.85}));sunHalo.scale.setScalar(1100);
const sunCore=new T.Sprite(new T.SpriteMaterial({map:GL,color:0xffe9b8,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:1}));sunCore.scale.setScalar(260);
skyG.add(sunHalo,sunCore);

/* ---------- chão ---------- */
const GZ0=120,GL_=1500,GW=900;
const ground=(()=>{const g=new T.PlaneGeometry(GW,GL_,64,110);g.rotateX(-Math.PI/2);g.translate(0,0,GZ0-GL_/2);const p=g.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,terr(x,z));const n=Math.sin(x*.05)*Math.cos(z*.04)+Math.sin(x*.13+z*.09)*.5,ax=Math.abs(x);
c.setHex(0x4f9a3f).lerp(new T.Color(0x86bf4c),sstep(-.6,1,n)).lerp(new T.Color(0x2f6e45),sstep(70,200,ax)*.7);
const flw=Math.sin(x*.07+2)*Math.sin(z*.05+1);if(flw>.55)c.lerp(new T.Color(0xe879a8),(flw-.55)*.9);else if(flw<-.6)c.lerp(new T.Color(0xf1d86a),(-.6-flw)*.8);
col.set([c.r,c.g,c.b],i*3)}
g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:GRASS}));return m})();sc.add(ground);

/* ---------- árvores gigantes (estáticas, instanciadas) ---------- */
const D=new T.Object3D(),col=new T.Color();
(()=>{const N=130,trunk=new T.InstancedMesh(new T.CylinderGeometry(.8,1.1,1,7),new T.MeshLambertMaterial({color:0xffffff}),N);
const cone=(()=>{const g=new T.ConeGeometry(1,1,8,1,true),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=.45+.55*(p.getY(i)+.5);c.set([k,k,k],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g})();
const mf=[0,1,2].map(()=>new T.InstancedMesh(cone,new T.MeshLambertMaterial({vertexColors:true}),N));
const blob=new T.IcosahedronGeometry(1,1);const bc=new Float32Array(blob.attributes.position.count*3);for(let i=0;i<blob.attributes.position.count;i++){const k=.78+.22*(blob.attributes.position.getY(i)*.5+.5);bc.set([k,k,k],i*3)}blob.setAttribute('color',new T.BufferAttribute(bc,3));
const NB=70*5,bl=new T.InstancedMesh(blob,new T.MeshLambertMaterial({vertexColors:true}),NB);let nb=0,nt=0,nc=0;
const pinks=[0xffb3cc,0xff9fc2,0xffc9d9,0xf58fb6,0xffd6e2];
for(let i=0;i<N;i++){const side=rnd()<.5?-1:1,x=side*(88+Math.pow(rnd(),1.3)*200),z=100-rnd()*1330,y=terr(x,z)-1,pink=rnd()<.5&&nb<NB-5;
const h=pink?55+rnd()*40:95+rnd()*95,r=pink?3.4+rnd()*1.6:3.4+rnd()*2.6;
D.rotation.set(0,rnd()*6,0);D.position.set(x,y+h/2,z);D.scale.set(r,h,r);D.updateMatrix();trunk.setMatrixAt(i,D.matrix);trunk.setColorAt(i,col.setHex(pink?0x6b4a3c:0x5a4030));
if(pink){for(let b=0;b<5;b++){const a=b/5*TAU+rnd(),rr=b?h*.26:0,s=h*(.3+rnd()*.12);D.rotation.set(0,0,0);D.position.set(x+Math.cos(a)*rr,y+h*(.86+(b?rnd()*.12:.14)),z+Math.sin(a)*rr);D.scale.set(s*1.1,s*.8,s*1.1);D.updateMatrix();bl.setMatrixAt(nb,D.matrix);bl.setColorAt(nb,col.setHex(pinks[(rnd()*5)|0]));nb++}
for(let j=0;j<3;j++){D.position.set(0,-5000,0);D.scale.setScalar(.001);D.updateMatrix();mf[j].setMatrixAt(i,D.matrix);mf[j].setColorAt(i,col.setHex(0))}}
else{col.setHSL(.4+rnd()*.07,.45,.2+rnd()*.1);for(let j=0;j<3;j++){const fh=h*.4,fr=r*(5.6-j*1.4);D.rotation.set(0,rnd()*6,0);D.position.set(x,y+h*(.4+j*.2)+fh/2,z);D.scale.set(fr,fh,fr);D.updateMatrix();mf[j].setMatrixAt(i,D.matrix);mf[j].setColorAt(i,col)}}}
for(;nb<NB;nb++){D.position.set(0,-5000,0);D.scale.setScalar(.001);D.updateMatrix();bl.setMatrixAt(nb,D.matrix);bl.setColorAt(nb,col.setHex(0))}
[trunk,bl,...mf].forEach(m=>{m.frustumCulled=false;sc.add(m)})})();

/* ---------- tulipas 3D ---------- */
const TH=(()=>{const pts=[[0,0],[.3,.04],[.58,.26],[.74,.6],[.7,.98],[.46,1.34],[.18,1.62],[0,1.74]].map(a=>new T.Vector2(a[0],a[1]));const g=new T.LatheGeometry(pts,8),p=g.attributes.position,c=new Float32Array(p.count*3);
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x),k=1+.16*Math.cos(a*4)*sstep(.5,1.5,y);p.setX(i,x*k);p.setZ(i,z*k);const sh=.62+.38*sstep(0,1.6,y)+.1*Math.cos(a*4)*sstep(.4,1.4,y);c.set([sh,sh,sh],i*3)}
g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g})();
const TS=(()=>{const g=new T.CylinderGeometry(.045,.06,1,5);g.translate(0,.5,0);return g})();
const TL=(()=>{const a=[];for(let b=0;b<2;b++){const g=new T.PlaneGeometry(.2,1,1,5);g.translate(0,.5,0);const p=g.attributes.position,c=new Float32Array(p.count*3);
for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setX(i,x*(1-y*.9)*1.3);p.setZ(i,y*y*.45);const sh=.55+.45*y;c.set([.3*sh+.1,.72*sh,.28*sh+.06],i*3)}
g.setAttribute('color',new T.BufferAttribute(c,3));g.rotateY(b*2.5);a.push(g)}
const m=new Merger();a.forEach(g=>m.add(g.toNonIndexed(),new T.Matrix4(),(c,n,v,f,gg,cc)=>c.setRGB(cc[0],cc[1],cc[2])));return m.build()})();
function Merger(){const P=[],N=[],C=[],m3=new T.Matrix3(),v=V(),n=V(),col=new T.Color();return{
add(g,mat,fn){const gg=g.index?g.toNonIndexed():g,pos=gg.attributes.position,nor=gg.attributes.normal,cc=gg.attributes.color;m3.getNormalMatrix(mat);const tmp=[1,1,1];
for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mat);n.fromBufferAttribute(nor,i).applyMatrix3(m3).normalize();if(cc){tmp[0]=cc.getX(i);tmp[1]=cc.getY(i);tmp[2]=cc.getZ(i)}
fn(col,n,v,(i/3)|0,1,tmp);P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(col.r,col.g,col.b)}},
build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}}}
// o Merger é declarado como function, então TL acima já o enxerga (hoisting)
const TC=[0xff5fa2,0xe8203c,0xffd23c,0xff8a3d,0xa24bff,0xfff1f4,0xff6f61,0xc69cff,0xff3d8b];
(()=>{const NC=56,PER=14,NS=220,N=NC*PER+NS;
const hd=new T.InstancedMesh(TH,new T.MeshLambertMaterial({vertexColors:true}),N),st=new T.InstancedMesh(TS,new T.MeshLambertMaterial({color:0x4aa54f}),N),lf=new T.InstancedMesh(TL,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),N);
let k=0;const tip=V();
const plant=(x,z,c)=>{const y=terr(x,z)-.3,H=5+rnd()*5.5,ax=(rnd()-.5)*.22,az=(rnd()-.5)*.22,sc_=1.7+rnd()*.9,ry=rnd()*6.28;
D.position.set(x,y,z);D.rotation.set(ax,ry,az);D.scale.set(1,1,1);D.updateMatrix();tip.set(0,H,0).applyMatrix4(D.matrix);
D.scale.set(4,H,4);D.updateMatrix();st.setMatrixAt(k,D.matrix);
D.position.copy(tip);D.rotation.set(ax*.6,ry,az*.6);D.scale.setScalar(sc_);D.updateMatrix();hd.setMatrixAt(k,D.matrix);hd.setColorAt(k,col.setHex(c).offsetHSL((rnd()-.5)*.03,0,(rnd()-.5)*.08));
D.position.set(x,y,z);D.rotation.set(0,rnd()*6.28,0);D.scale.setScalar(H*.62);D.updateMatrix();lf.setMatrixAt(k,D.matrix);lf.setColorAt(k,col.setHex(0xffffff));k++};
for(let i=0;i<NC;i++){const cx=(rnd()-.5)*230,cz=40-rnd()*1130,c1=TC[(rnd()*TC.length)|0],c2=TC[(rnd()*TC.length)|0],R_=14+rnd()*14;
for(let j=0;j<PER;j++){const a=rnd()*TAU,r=Math.sqrt(rnd())*R_;plant(cx+Math.cos(a)*r,cz+Math.sin(a)*r,rnd()<.78?c1:c2)}}
for(let i=0;i<NS;i++)plant((rnd()-.5)*260,40-rnd()*1150,TC[(rnd()*TC.length)|0]);
[hd,st,lf].forEach(m=>{m.frustumCulled=false;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;sc.add(m)})})();
// florzinhas miúdas espalhadas
(()=>{const n=4200,p=new Float32Array(n*3),c=new Float32Array(n*3),cc=new T.Color(),pal=[0xffffff,0xffc2dd,0xffe27a,0xd7b8ff,0xff9ec4,0xffffff];
for(let i=0;i<n;i++){const x=(rnd()-.5)*280,z=60-rnd()*1200;p[i*3]=x;p[i*3+1]=terr(x,z)+.5;p[i*3+2]=z;cc.setHex(pal[(rnd()*pal.length)|0]);c.set([cc.r,cc.g,cc.b],i*3)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
const m=new T.Points(g,new T.PointsMaterial({size:3.4,map:DAISY,vertexColors:true,alphaTest:.5,transparent:false}));m.frustumCulled=false;sc.add(m)})();

/* ---------- pétalas e vaga-lumes no ar ---------- */
const NPT=150,petP=new Float32Array(NPT*3),petC=new Float32Array(NPT*3),petS=[];
for(let i=0;i<NPT;i++){petP.set([(rnd()-.5)*190,rnd()*130,-rnd()*190],i*3);col.setHex([0xffb3cc,0xffffff,0xff8fb8,0xffd6e2][i&3]);petC.set([col.r,col.g,col.b],i*3);petS.push(rnd()*6.28)}
const petG=new T.BufferGeometry();petG.setAttribute('position',new T.BufferAttribute(petP,3).setUsage(T.DynamicDrawUsage));petG.setAttribute('color',new T.BufferAttribute(petC,3));
const petals=new T.Points(petG,new T.PointsMaterial({size:2.1,map:PETAL,vertexColors:true,transparent:true,alphaTest:.05,depthWrite:false,fog:false}));petals.frustumCulled=false;sc.add(petals);
const NFF=60,ffP=new Float32Array(NFF*3),ffS=[];for(let i=0;i<NFF;i++){ffP.set([(rnd()-.5)*150,5+rnd()*70,-rnd()*170],i*3);ffS.push(rnd()*6.28)}
const ffG=new T.BufferGeometry();ffG.setAttribute('position',new T.BufferAttribute(ffP,3).setUsage(T.DynamicDrawUsage));
const flies=new T.Points(ffG,new T.PointsMaterial({size:5,map:GL,color:0xffe08a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));flies.frustumCulled=false;sc.add(flies);
const BFT=cvT(64,48,x=>{const w=sg=>{x.save();x.translate(32,26);x.scale(sg,1);x.fillStyle='#fff';x.beginPath();x.ellipse(13,-8,14,12,.5,0,TAU);x.fill();x.beginPath();x.ellipse(10,9,10,8,-.4,0,TAU);x.fill();x.fillStyle='rgba(70,30,70,.5)';x.beginPath();x.arc(16,-11,3.2,0,TAU);x.fill();x.beginPath();x.arc(12,9,2,0,TAU);x.fill();x.restore()};w(1);w(-1);x.fillStyle='#3a2338';x.fillRect(31,12,2,28)});
const NBF=26,bfM=new T.InstancedMesh(new T.PlaneGeometry(3.4,2.5),new T.MeshBasicMaterial({map:BFT,transparent:true,alphaTest:.3,side:T.DoubleSide}),NBF),bfS=[];
for(let i=0;i<NBF;i++){bfS.push({x:(rnd()-.5)*140,z:-rnd()*170,ph:rnd()*6.28,sp:.6+rnd()*.8,y:3+rnd()*9});bfM.setColorAt(i,col.setHex([0xffd23c,0xff8fc2,0xffffff,0xff9a3d,0xc69cff,0xffe9a8][i%6]))}
bfM.frustumCulled=false;sc.add(bfM);
function ambient(t,dt){const bx=cam.position.x,bz=cam.position.z;
for(let i=0;i<NBF;i++){const b=bfS[i];b.x+=Math.sin(t*b.sp+b.ph)*7*dt;b.z+=Math.cos(t*b.sp*.8+b.ph)*5*dt-1.5*dt;const wx=b.x+bx,wz_=b.z+bz;if(b.x>75)b.x-=150;else if(b.x<-75)b.x+=150;if(b.z>25)b.z-=190;else if(b.z<-165)b.z+=190;
D.position.set(bx+b.x,terr(bx+b.x,bz+b.z)+b.y+Math.sin(t*2+b.ph)*1.5,bz+b.z);D.rotation.set(0,0,Math.sin(t*b.sp+b.ph)*.4);const f=.3+.7*Math.abs(Math.sin(t*11+b.ph));D.scale.set(f,1,1);D.updateMatrix();bfM.setMatrixAt(i,D.matrix)}
bfM.instanceMatrix.needsUpdate=true;
const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
for(let i=0;i<NPT;i++){const j=i*3;petP[j]+=(Math.sin(t*.8+petS[i])*5+3)*dt;petP[j+1]-=(4+petS[i]%3)*dt;petP[j+2]+=Math.cos(t*.6+petS[i])*3*dt;
if(petP[j]>cx+95)petP[j]-=190;else if(petP[j]<cx-95)petP[j]+=190;if(petP[j+1]<Math.max(1,cy-60))petP[j+1]+=140;else if(petP[j+1]>cy+80)petP[j+1]-=140;if(petP[j+2]>cz+30)petP[j+2]-=200;else if(petP[j+2]<cz-170)petP[j+2]+=200}
petG.attributes.position.needsUpdate=true;
for(let i=0;i<NFF;i++){const j=i*3;ffP[j]+=Math.sin(t*.7+ffS[i])*3*dt;ffP[j+1]+=Math.cos(t*.9+ffS[i]*2)*2*dt;if(ffP[j]>cx+80)ffP[j]-=160;else if(ffP[j]<cx-80)ffP[j]+=160;if(ffP[j+2]>cz+20)ffP[j+2]-=190;else if(ffP[j+2]<cz-170)ffP[j+2]+=190;if(ffP[j+1]<3)ffP[j+1]=3}
ffG.attributes.position.needsUpdate=true;flies.material.opacity=.55+.4*Math.sin(t*3)*(1-dawn*.7)}

/* ---------- partículas de efeito ---------- */
function PS(n,tex,size){const g=new T.BufferGeometry(),p=new Float32Array(n*3).fill(1e5),c=new Float32Array(n*3),b=new Float32Array(n*3),v=new Float32Array(n*3),l=new Float32Array(n),L=new Float32Array(n);
g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(c,3).setUsage(T.DynamicDrawUsage));
const m=new T.Points(g,new T.PointsMaterial({size,map:tex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.frustumCulled=false;sc.add(m);let k=0,alive=0;
return{emit(x,y,z,vx,vy,vz,cl,life){const i=k=(k+1)%n,j=i*3;if(l[i]<=0)alive++;p[j]=x;p[j+1]=y;p[j+2]=z;v[j]=vx;v[j+1]=vy;v[j+2]=vz;b[j]=cl.r;b[j+1]=cl.g;b[j+2]=cl.b;l[i]=L[i]=life},
up(dt,gy){if(!alive)return;for(let i=0;i<n;i++){if(l[i]<=0)continue;const j=i*3;l[i]-=dt;if(l[i]<=0){p[j+1]=1e5;c[j]=c[j+1]=c[j+2]=0;alive--;continue}v[j+1]+=gy*dt;p[j]+=v[j]*dt;p[j+1]+=v[j+1]*dt;p[j+2]+=v[j+2]*dt;const f=l[i]/L[i];c[j]=b[j]*f;c[j+1]=b[j+1]*f;c[j+2]=b[j+2]*f}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
const fx=PS(300,GL,6),hrt=PS(80,HT_,7);

/* ---------- corações-meta ---------- */
const HG=(()=>{const pts=[];for(let i=0;i<40;i++){const t=i/40*TAU;pts.push(new T.Vector2(16*Math.pow(Math.sin(t),3)*.2,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.2))}
const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:1.3,bevelEnabled:true,bevelThickness:.55,bevelSize:.42,bevelSegments:3,curveSegments:1});g.center();return g})();
const RG=new T.TorusGeometry(3.9,.1,5,32);
const HTS=TX.map((_,i)=>{const c=COLS[i%8],cc=new T.Color(c),m=new T.Mesh(HG,new T.MeshPhongMaterial({color:c,emissive:cc.clone().multiplyScalar(.55),specular:0xffffff,shininess:90})),
g=new T.Sprite(new T.SpriteMaterial({map:GL,color:c,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:.55})),r=new T.Mesh(RG,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.6,fog:false}));
const p=V((rnd()-.5)*40,34+rnd()*40,-72-i*76);m.position.copy(p);g.position.copy(p);r.position.copy(p);m.scale.setScalar(1.5);g.scale.setScalar(26);sc.add(m,g,r);return{m,g,r,p,c,got:false}});

/* ---------- construtor de malhas fundidas (pedra, musgo, flores) ---------- */
const hsl={};
function rockGeo(sx,sy,sz,detail,seed,amp){const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,v=V();
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*2.3+seed)*Math.cos(v.y*2.1+seed*1.7)+Math.sin(v.z*3.1+seed*.6)*.7,k=1+amp*n*.5;p.setXYZ(i,v.x*k*sx,v.y*k*sy,v.z*k*sz)}
g.computeVertexNormals();return g}
const mat4=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const m=new T.Matrix4();D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.scale.setScalar(s);D.updateMatrix();return m.copy(D.matrix)};
const STONE=[0x8a929f,0x77808c,0x9aa1ab,0x6f7884],MOSSC=[0x5f9a3c,0x79b44c,0x4f8c3a];
const stoneFn=(base,moss=1)=>(c,n,v,f)=>{c.setHex(base).offsetHSL(0,0,hash(f)*.16-.08);const k=sstep(.22,.62,n.y)*moss;if(k>0){const t=new T.Color(MOSSC[(hash(f*7)*3)|0]);t.offsetHSL(0,0,hash(f+9)*.1-.05);c.lerp(t,k)}else if(hash(f*3)>.94)c.lerp(new T.Color(0xd9a0b8),.5)};
const flat=hex=>(c)=>c.setHex(hex);
function buildGiantGeo(){
const mk=()=>new Merger();let k=0;const sd=()=>k+=1.7;
// tronco
const tor=mk();
tor.add(rockGeo(3.1,3.5,2.0,2,sd(),.3),mat4(0,8.6,0),stoneFn(STONE[0]));
tor.add(rockGeo(2.3,1.7,1.6,1,sd(),.3),mat4(0,6.2,0),stoneFn(STONE[1]));
tor.add(rockGeo(2.7,1.25,1.8,1,sd(),.3),mat4(0,5.1,0),stoneFn(STONE[3]));
tor.add(rockGeo(1.9,1.5,1.5,1,sd(),.3),mat4(-3.35,10.9,.1),stoneFn(STONE[2]));
tor.add(rockGeo(1.9,1.5,1.5,1,sd(),.3),mat4(3.35,10.9,.1),stoneFn(STONE[2]));
tor.add(rockGeo(1.3,1.6,1.3,1,sd(),.25),mat4(0,11.6,0),stoneFn(STONE[1]));
tor.add(rockGeo(1.3,1.1,.8,1,sd(),.3),mat4(-1.2,9.6,1.55),stoneFn(STONE[2]));
tor.add(rockGeo(1.3,1.1,.8,1,sd(),.3),mat4(1.2,9.6,1.55),stoneFn(STONE[2]));
// cabeça
tor.add(rockGeo(1.4,1.55,1.35,2,sd(),.22),mat4(0,12.9,.1),stoneFn(0x9aa1ab));
tor.add(rockGeo(1.15,.75,1.1,1,sd(),.2),mat4(0,11.95,.45),stoneFn(0x7c848f));
tor.add(rockGeo(1.45,.32,.7,1,sd(),.2),mat4(0,13.35,1.0),stoneFn(0x6f7884,0));
tor.add(rockGeo(.32,.6,.4,1,sd(),.2),mat4(0,12.55,1.35,.3),stoneFn(0x8a929f,0));
tor.add(rockGeo(1.7,.55,1.65,1,sd(),.15),mat4(0,14.15,-.05),(c,n,v,f)=>{c.setHex(MOSSC[(hash(f)*3)|0]).offsetHSL(0,0,hash(f+3)*.1-.05)});
tor.add(rockGeo(.9,.7,.8,1,sd(),.2),mat4(-1.1,14.4,-.2),(c,n,v,f)=>c.setHex(0x74b04a).offsetHSL(0,0,hash(f)*.1-.04));
tor.add(rockGeo(.8,.6,.8,1,sd(),.2),mat4(1.25,14.3,.1),(c,n,v,f)=>c.setHex(0x5f9a3c).offsetHSL(0,0,hash(f)*.1-.04));
// orelhas
tor.add(rockGeo(.3,.6,.4,1,sd(),.2),mat4(-1.45,12.9,0),stoneFn(0x7c848f,0));tor.add(rockGeo(.3,.6,.4,1,sd(),.2),mat4(1.45,12.9,0),stoneFn(0x7c848f,0));
// boca (fenda escura)
const mouth=new T.BoxGeometry(.85,.14,.12);tor.add(mouth,mat4(0,11.8,1.52),flat(0x24202a));
// membros
const limb=(arr)=>{const m=mk();arr.forEach(a=>m.add(rockGeo(a[3],a[4],a[5],1,sd(),.28),mat4(a[0],a[1],a[2]),stoneFn(a[6]||STONE[(k|0)%4])));return m.build()};
const armL=limb([[-.25,-2.3,0,1.05,2.5,1.05],[-.1,-5.3,.25,.95,2.1,.95],[-.05,-7.4,.45,1.25,1.15,1.2,0x7c848f]]);
const armR=limb([[.25,-2.3,0,1.05,2.5,1.05],[.1,-5.3,.25,.95,2.1,.95],[.05,-7.4,.45,1.25,1.15,1.2,0x7c848f]]);
const legL=limb([[0,-1.8,0,1.25,2.3,1.3],[0,-3.9,.1,1.0,2.0,1.05],[0,-4.85,.7,1.05,.55,1.75,0x6f7884]]);
const legR=limb([[0,-1.8,0,1.25,2.3,1.3],[0,-3.9,.1,1.0,2.0,1.05],[0,-4.85,.7,1.05,.55,1.75,0x6f7884]]);
// flores nascendo no gigante
const fl=mk(),tulip=(x,y,z,s,c,rx=0,rz=0)=>{const H=s*1.3;fl.add(TS,mat4(x,y,z,rx,0,rz,1).scale(V(s*3,H,s*3)),(cc)=>cc.setHex(0x4aa54f));
const tp=V(0,H,0).applyMatrix4(mat4(x,y,z,rx,0,rz));fl.add(TH,mat4(tp.x,tp.y,tp.z,rx*.5,Math.random()*6,rz*.5,s*.75),(cc,n,v,f,g,t)=>cc.setHex(c).multiplyScalar(t[0]))};
const fp=[[-1.2,14.6,0,.7],[0,14.9,-.5,.9],[1.1,14.7,.2,.75],[-3.4,11.9,0,.8],[-3.9,11.7,.8,.6],[3.4,11.9,.1,.85],[3.8,11.6,-.5,.6],[-1.4,10.9,-1.7,.8],[1.2,10.8,-1.8,.9],[0,9,-1.9,.85],[-2.2,8.1,-1.5,.7],[2.4,8.2,-1.5,.75],[-3.1,12.7,-.6,.55],[2.7,12.6,-.7,.5]];
fp.forEach((a,i)=>tulip(a[0],a[1],a[2],a[3],TC[i%TC.length],(i%3-1)*.15,(i%2?-1:1)*.2));
// brilho: olhos
const gl=mk();gl.add(new T.IcosahedronGeometry(.24,1),mat4(-.55,13.1,1.28),flat(0xffc24a));gl.add(new T.IcosahedronGeometry(.24,1),mat4(.55,13.1,1.28),flat(0xffc24a));
// cristal em forma de coração no peito
const cr=mk();cr.add(HG,mat4(0,9.2,2.1,0,0,0,.5),(c,n)=>c.setHex(0xff6aa8).lerp(new T.Color(0xffd6e6),sstep(.2,.9,n.z)));
return{tor:tor.build(),armL,armR,legL,legR,flora:fl.build(),glow:gl.build(),crystal:cr.build()}}
const GG=buildGiantGeo();
function makeGiant(scale,own){const root=new T.Group(),lm=new T.MeshLambertMaterial({vertexColors:true}),bm=new T.MeshBasicMaterial({vertexColors:true});
const body=new T.Mesh(GG.tor,lm),flora=new T.Mesh(GG.flora,lm),eyes=new T.Mesh(GG.glow,bm),crystal=new T.Mesh(GG.crystal,new T.MeshBasicMaterial({vertexColors:true}));
const mk=(g,x,y)=>{const p=new T.Group();p.position.set(x,y,0);p.add(new T.Mesh(g,lm));root.add(p);return p};
const aL=mk(GG.armL,-3.5,10.7),aR=mk(GG.armR,3.5,10.7),lL=mk(GG.legL,-1.35,5.2),lR=mk(GG.legR,1.35,5.2);
const glowS=new T.Sprite(new T.SpriteMaterial({map:GL,color:0xff7fb0,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));glowS.position.set(0,9.2,2.6);glowS.scale.setScalar(5.5);
const eyeG=new T.Sprite(new T.SpriteMaterial({map:GL,color:0xffb347,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));eyeG.position.set(0,13.1,1.6);eyeG.scale.set(4.2,1.6,1);
root.add(body,flora,eyes,crystal,glowS,eyeG);root.scale.setScalar(scale);root.visible=false;sc.add(root);
return{root,aL,aR,lL,lR,crystal,glowS,eyeG,lm,bm,eyes,body,scale,walk:0,mode:'idle'}}
const colossus=makeGiant(22),walkA=makeGiant(5.6),walkB=makeGiant(5.0);
function animGiant(g,t,dt){if(!g.root.visible)return;g.walk+=dt*(g.mode==='run'?7.5:3.6);const s=Math.sin(g.walk),k=g.mode==='idle'?0:1;
g.lL.rotation.x=s*.55*k;g.lR.rotation.x=-s*.55*k;g.aL.rotation.x=-s*.4*k+Math.sin(t*.8)*.04;g.aR.rotation.x=s*.4*k+Math.sin(t*.8+1)*.04;
if(g.mode==='idle'){const b=1+Math.sin(t*1.3)*.006;g.body.scale.set(b,b,b)}else g.body.position.y=Math.abs(s)*.25;
g.glowS.material.opacity=.7+.3*Math.sin(t*3)}

/* ---------- muralha de pedra ---------- */
const NW=9*20+10,wallMat=new T.MeshLambertMaterial({map:WALLTEX}),wall=new T.InstancedMesh(new T.BoxGeometry(21,13.2,15),wallMat,NW);wall.instanceMatrix.setUsage(T.DynamicDrawUsage);wall.frustumCulled=false;wall.visible=false;sc.add(wall);
const WB=[];let wz=0;
function wm(){for(let i=0;i<WB.length;i++){const b=WB[i];D.position.set(b.x,b.y,b.z);D.rotation.set(b.rx,b.ry,0);D.scale.setScalar(b.s);D.updateMatrix();wall.setMatrixAt(i,D.matrix)}wall.instanceMatrix.needsUpdate=true}

/* ---------- o personagem ---------- */
const pl=new T.Group(),body=new T.Group();body.position.y=-4;body.rotation.order='YXZ';pl.add(body);sc.add(pl);
{const m=new Merger(),pf=(hx)=>(c)=>c.setHex(hx);
const box=(w,h,d,c,x,y,z,rx=0)=>m.add(new T.BoxGeometry(w,h,d),mat4(x,y,z,rx),pf(c));
const cyl=(r,h,c,x,y,z,rx=0,rz=0,seg=8)=>m.add(new T.CylinderGeometry(r,r,h,seg),mat4(x,y,z,rx,0,rz),pf(c));
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const g=new T.SphereGeometry(r,10,8);g.scale(sx,sy,sz);m.add(g,mat4(x,y,z),pf(c))};
cyl(1.25,3.2,0x866744,0,4.3,0,0,0,10);cyl(1.3,.6,0x2c1d12,0,2.6,0,0,0,10);
cyl(.62,3.3,0xe9e5d6,-.72,1.0,0);cyl(.62,3.3,0xe9e5d6,.72,1.0,0);sph(.7,0x3b2616,-.72,-.7,-.25,1,.8,1.4);sph(.7,0x3b2616,.72,-.7,-.25,1,.8,1.4);
sph(.95,0xf1c9a5,0,6.95,-.05);sph(1.02,0x3a281c,0,7.25,.25,1,.9,1);sph(.5,0x3a281c,0,7.6,-.85,1.4,.8,.8);
cyl(.4,2.7,0x866744,-1.7,4.9,-.9,-1.05);cyl(.4,2.7,0x866744,1.7,4.9,-.9,-1.05);sph(.42,0xf1c9a5,-1.7,6.1,-2.1);sph(.42,0xf1c9a5,1.7,6.1,-2.1);
box(.14,.14,5.4,0xdfe7f0,-1.7,6.1,-4.6);box(.14,.14,5.4,0xdfe7f0,1.7,6.1,-4.6);
cyl(.62,2.4,0x6b727b,-2.2,2.5,.3);cyl(.62,2.4,0x6b727b,2.2,2.5,.3);sph(.45,0x3d4047,-2.2,1.2,.3);sph(.45,0x3d4047,2.2,1.2,.3);
box(2.5,.45,.3,0xe85b82,0,5.9,-.7);
const mesh=new T.Mesh(m.build(),new T.MeshLambertMaterial({vertexColors:true}));body.add(mesh)}
const cape=new T.Group();cape.position.set(0,6.2,.95);body.add(cape);
const CG=new T.PlaneGeometry(3.8,5.6,4,7);CG.translate(0,-2.8,0);const CP=CG.attributes.position,CP0=Float32Array.from(CP.array);
const cm=new T.Mesh(CG,new T.MeshLambertMaterial({color:0x2f8a64,side:T.DoubleSide}));cape.add(cm);
const em=new T.Mesh(new T.PlaneGeometry(2.0,2.64),new T.MeshBasicMaterial({map:EMB,transparent:true,depthWrite:false}));em.position.set(0,-2.6,.07);cape.add(em);
function capeWave(t,sp){for(let i=0;i<CP.count;i++){const y=-CP0[i*3+1]/5.6;CP.setZ(i,Math.sin(t*14-y*5+CP0[i*3]*.8)*(.08+sp*.004)*y*y*5)}CP.needsUpdate=true}
const wg=new T.BufferGeometry(),wp=new Float32Array(12);wg.setAttribute('position',new T.BufferAttribute(wp,3).setUsage(T.DynamicDrawUsage));
const wire=new T.LineSegments(wg,new T.LineBasicMaterial({color:0xfff3e0}));wire.frustumCulled=false;wire.visible=false;sc.add(wire);

/* ---------- estado ---------- */
let ph=0,hold=false,hooked=false,hi=0,shake=0,ts=1,tsT=1,t=0,tw=0,diss=0,dawn=0,ex=false,pk=0;
const P={p:V(0,46,0),v:V(0,0,-16)},RT=V(0,55,0),tv=V(),ta=V(),tb=V();
cam.position.set(0,54,24);
const timers=[];const later=(ms,fn)=>timers.push([ms/1000,fn]);
const say=s=>{const e=$('sub');e.textContent=s;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')};
const hd=$('hearts'),hEls=TX.map((_,i)=>{const e=document.createElement('i');e.style.setProperty('--c','#'+COLS[i%8].toString(16).padStart(6,'0'));e.innerHTML=`<svg viewBox="0 0 24 24"><path d="${HP}" fill="currentColor"/></svg>`;hd.appendChild(e);return e});
const cc_=new T.Color();
function burst(x,y,z,c,n,sp,life){cc_.setHex(c);for(let i=0;i<n;i++){const a=rd()*TAU,b=rd()*Math.PI,s=sp*(.3+rd()*.7);fx.emit(x,y,z,Math.cos(a)*Math.sin(b)*s,Math.cos(b)*s,Math.sin(a)*Math.sin(b)*s,cc_,life)}}
function spawnWalker(g,side,run,sc_){const z=P.p.z-250,x=side*(105+rd()*20);g.root.position.set(x,terr(x,z)-2,z);g.root.rotation.y=Math.PI;g.mode=run?'run':'walk';g.t0=t;g.vz=run?-34:-14;g.side=side;g.root.visible=true;g.root.scale.setScalar(.01);g.target=sc_}
function collect(){const h=HTS[hi];h.got=true;h.m.visible=h.g.visible=h.r.visible=false;
burst(h.p.x,h.p.y,h.p.z,h.c,34,34,1.1);burst(h.p.x,h.p.y,h.p.z,0xffffff,14,22,.8);
hEls[hi].classList.add('on');say(TX[hi]);shake=.5;$('hint').style.display='none';try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}
const n=hi++;if(n===2)spawnWalker(walkA,-1,false,5.6);if(n===5)spawnWalker(walkB,1,true,5.0);
if(hi>=TX.length){hooked=false;ph=2;RT.set(P.p.x,60,P.p.z-70);later(900,startWall)}}
function startWall(){tw=0;wz=P.p.z-250;WB.length=0;col.setHSL(.1,.06,.3);
for(let r=0;r<10;r++)for(let c=0;c<20;c++){if(r===9&&c%2)continue;WB.push({x:-209.5+c*22+(r%2?11:0),y:7+r*14,z:wz,vx:0,vy:0,vz:0,rx:0,ry:0,sx:0,sy:0,s:1});wall.setColorAt(WB.length-1,col.setHSL(.09,.08,.55+rnd()*.35))}
for(let i=WB.length;i<NW;i++){D.scale.setScalar(.001);D.position.set(0,-900,0);D.updateMatrix();wall.setMatrixAt(i,D.matrix)}
wall.count=WB.length;wall.instanceColor.needsUpdate=true;wm();wall.visible=true;
const g=colossus;g.root.visible=true;g.root.scale.setScalar(22);g.root.position.set(0,-320,wz-82);g.mode='idle';g.rise=0;
RT.set(0,58,wz+78);shake=.3}
function explode(){ph=3;tw=0;ex=true;shake=2.2;const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');RT.set(0,175,wz+118);
WB.forEach(b=>{b.vx=b.x*.5+(rd()-.5)*50;b.vy=30+rd()*70;b.vz=30+rd()*90;b.sx=(rd()-.5)*8;b.sy=(rd()-.5)*8})}
function slashFx(rot){const e=$('slash');e.style.setProperty('--r',rot+'deg');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function flashFx(){const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
const NCH=150,chunks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xffffff}),NCH);chunks.frustumCulled=false;chunks.visible=false;sc.add(chunks);
const CH=[];let crumbT=-1;
function startCrumble(){const g=colossus.root.position,S=22;
for(let i=0;i<NCH;i++){const q=rd();let x,y,z;
if(q<.3){x=(rd()<.5?-1:1)*1.4*(.6+rd()*.5);y=.3+rd()*4.6;z=(rd()-.3)*1.2}else if(q<.65){x=(rd()-.5)*5.6;y=5+rd()*7;z=(rd()-.5)*3}else if(q<.85){x=(rd()<.5?-1:1)*(3.2+rd());y=3+rd()*8;z=(rd()-.3)*1.5}else{x=(rd()-.5)*2.6;y=12+rd()*2.8;z=(rd()-.3)*2}
CH[i]={x:g.x+x*S,y:g.y+y*S,z:g.z+z*S,vx:x*S*.4+(rd()-.5)*14,vy:rd()*25+(y>10?12:0),vz:(rd()-.3)*28+z*8,rx:rd()*6,ry:rd()*6,rz:rd()*6,wx:(rd()-.5)*7,wy:(rd()-.5)*7,wz:(rd()-.5)*7,s:4+rd()*9};
const k=rd();col.setHex(k<.4?0x6aa844:k<.88?[0x8a929f,0x77808c,0x9aa1ab][(rd()*3)|0]:0xff9ec4).offsetHSL(0,0,(rd()-.5)*.12);chunks.setColorAt(i,col)}
chunks.instanceColor.needsUpdate=true;chunks.visible=true;crumbT=0;colossus.root.visible=false}
function updCrumble(dt){if(crumbT<0)return;crumbT+=dt;const fade=crumbT>5?Math.max(0,1-(crumbT-5)/1.5):1;
for(let i=0;i<NCH;i++){const c=CH[i];c.vy-=110*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;const gy=terr(c.x,c.z)+c.s*.5;
if(c.y<gy){c.y=gy;c.vy=-c.vy*.28;c.vx*=.7;c.vz*=.7;c.wx*=.6;c.wy*=.6;c.wz*=.6}
c.rx+=c.wx*dt;c.ry+=c.wy*dt;c.rz+=c.wz*dt;D.position.set(c.x,c.y,c.z);D.rotation.set(c.rx,c.ry,c.rz);D.scale.setScalar(c.s*fade);D.updateMatrix();chunks.setMatrixAt(i,D.matrix)}
chunks.instanceMatrix.needsUpdate=true;
if(crumbT<3.5)for(let i=0;i<3;i++){const c=CH[(rd()*NCH)|0];fx.emit(c.x,c.y,c.z,(rd()-.5)*20,8+rd()*14,(rd()-.5)*20,DUSTc,1.5)}
if(crumbT>6.6){chunks.visible=false;crumbT=-1}}
function cutFx(dir,rot,y,z){const c=$('cut'),im=c.firstElementChild,f=dir>0?-1:1,
tr=(x,e)=>({transform:`translate(calc(-50% + ${x}vw),calc(-50% + ${y}vh)) rotate(${rot}deg) scale(${f*z},${z})`,...(e?{easing:e}:{})});
c.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.74},{opacity:0}],{duration:820});
im.animate([{...tr(-dir*120,'cubic-bezier(.1,.75,.25,1)')},{...tr(-dir*9,'linear'),offset:.44},{...tr(dir*9,'cubic-bezier(.75,0,.95,.35)'),offset:.64},{...tr(dir*120)}],{duration:820})}
function attack(){if(ph!==4)return;ph=5;$('atk').classList.remove('on');ts=tsT=.22;slashFx(-24);cutFx(-1,-6,-4,1);const cz=wz-82+22*2.1;RT.set(0,200,cz+8);
const hit=(x,y,k)=>{burst(x,y,cz-10,0xfff0d0,26,70,.9);burst(x,y,cz-10,0xff9ec4,18,50,1.1);shake=1.1;colossus.root.rotation.z=k*.012};
later(430,()=>hit(-25,170,1));
later(950,()=>{tsT=.6;cutFx(1,8,3,1.1);slashFx(28)});later(1380,()=>hit(30,215,-1));
later(1900,()=>{tsT=1;cutFx(-1,-14,0,1.25);slashFx(-8)});later(2330,()=>hit(0,195,2));
later(2450,()=>{flashFx();colossus.crystal.visible=false;colossus.glowS.visible=false;burst(0,200,cz,0xff6aa8,60,90,1.6);burst(0,200,cz,0xffe4a0,40,60,1.4);shake=2.2;startCrumble()});
later(2750,()=>{ph=6;RT.set(0,105,P.p.z)});
later(3050,()=>{document.body.classList.add('fin');$('end').classList.remove('off');$('end').scrollTop=0})}
function gas(){fx.emit(P.p.x+(rd()-.5)*4,P.p.y-1,P.p.z+2,(rd()-.5)*8,(rd()-.5)*8,12+rd()*8,WHITEc,.6)}
const WHITEc=new T.Color(.9,.92,1),DUSTc=new T.Color(.7,.55,.4),FAINT=new T.Color(.55,.5,.6);
function swing(dt){const A=HTS[hi],v=P.v;tv.copy(A.p).sub(P.p);const L=tv.length()||1;hooked=hold;
if(hold){v.addScaledVector(tv,(28+L*.6)/L*dt);v.y-=14*dt;v.multiplyScalar(1-.45*dt);if(rd()<.5)gas()}
else{v.y-=24*dt;v.z+=(-14-v.z)*dt*.7;v.x*=1-.6*dt;v.addScaledVector(tv,6/L*dt)}
if(v.length()>95)v.setLength(95);P.p.addScaledVector(v,dt);
const gy=terr(P.p.x,P.p.z)+10;if(P.p.y<gy){P.p.y=gy;v.y=Math.max(v.y,26);for(let i=0;i<6;i++)fx.emit(P.p.x,gy-6,P.p.z,(rd()-.5)*14,6+rd()*8,(rd()-.5)*14,DUSTc,.8)}
if(P.p.y>150){P.p.y=150;v.y=Math.min(v.y,0)}P.p.x=clamp(P.p.x,-56,56);if(L<13)collect()}
const RISE=2.8;
const easeO=x=>1-Math.pow(1-clamp(x,0,1),3);
function step(dt){
t+=dt;
if(ph===0){P.p.z-=16*dt;P.p.y=48+Math.sin(t*1.3)*5;P.p.x=Math.sin(t*.6)*14;P.v.set(Math.cos(t*.6)*8,0,-16)}
else if(ph===1)swing(dt);
else{hooked=false;if(ph===6)RT.set(0,105,Math.min(RT.z,P.p.z)-6*dt);tv.copy(RT).sub(P.p);P.v.addScaledVector(tv,(ph===5?9:ph===2?3.8:2.4)*dt).multiplyScalar(1-Math.min(1,1.7*dt));P.p.addScaledVector(P.v,dt)}
const G=colossus;
if(ph===2&&wall.visible){tw+=dt;const k=easeO(tw/RISE);G.root.position.y=-320*(1-k);G.root.position.x=tw<RISE?Math.sin(tw*30)*.8:0;
shake=Math.max(shake,.15+.12*Math.sin(tw*9));if(tw<RISE&&rd()<.7)fx.emit((rd()-.5)*340,rd()*30,wz-60+rd()*40,(rd()-.5)*20,20+rd()*30,rd()*20,DUSTc,1.4);if(tw>RISE+.5)explode()}
if(ph===3){tw+=dt;if(tw>1.3){ph=4;$('atk').classList.add('on')}}
if(ex){for(let i=0;i<WB.length;i++){const b=WB[i];if(!b.s)continue;b.vy-=70*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.rx+=b.sx*dt;b.ry+=b.sy*dt;if(b.y<-30)b.s=0}wm()}
if(diss>0){diss+=dt;const op=Math.max(0,1-diss/2.8);[G.lm,G.bm,G.crystal.material].forEach(m=>{m.transparent=true;m.opacity=op});G.eyeG.material.opacity=op;G.root.position.y-=14*dt;
for(let i=0;i<5;i++){cc_.setHex([0xff9ec4,0xffffff,0x7fd17a,0xffd23c][(rd()*4)|0]);fx.emit((rd()-.5)*110,40+rd()*260,G.root.position.z+(rd()-.2)*60,(rd()-.5)*30,10+rd()*40,rd()*20,cc_,1.8)}
if(op<=0){G.root.visible=false;diss=0}}
if(ph===5&&G.root.visible)G.root.position.x=Math.sin(t*70)*1.1;updCrumble(dt);
if(ph===6&&dawn<1)dawn=Math.min(1,dawn+dt/6);
if(dawn>0){applyDawn();if(dawn>.15&&rd()<.6)hrt.emit(cam.position.x+(rd()-.5)*120,cam.position.y+50,cam.position.z-80-rd()*60,(rd()-.5)*6,-10-rd()*10,0,cc_.setHex(COLS[(rd()*8)|0]),4)}
// gigantes caminhantes
[walkA,walkB].forEach(g=>{if(!g.root.visible||g.t0===undefined)return;const a=t-g.t0;g.root.scale.setScalar(g.target*easeO(a/1.2));g.root.position.z+=g.vz*dt;g.root.position.x+=-g.side*3*dt;g.root.position.y=terr(g.root.position.x,g.root.position.z)-2;shake=Math.max(shake,.1*Math.sin(Math.PI*clamp(a/9,0,1)));if(a>12){g.root.visible=false;g.t0=undefined}});
const sp=P.v.length();if(sp>34&&rd()<.7)fx.emit(cam.position.x+(rd()-.5)*70,cam.position.y+(rd()-.5)*40,cam.position.z-60-rd()*30,0,0,sp*1.4+70,FAINT,.45);
HTS.forEach((h,i)=>{if(h.got)return;const cur=i===hi;h.m.rotation.y=t*1.6+i;h.m.scale.setScalar((cur?1.8:1.4)+Math.sin(t*4+i)*.1);h.g.scale.setScalar(cur?30:20);h.r.rotation.set(t*.9+i,t*1.3,0);h.r.scale.setScalar(cur?1.25:.9);h.r.visible=h.p.distanceToSquared(cam.position)>900});
animGiant(colossus,t,dt);animGiant(walkA,t,dt);animGiant(walkB,t,dt)}
function applyDawn(){const k=dawn;sc.fog.color.copy(FOG_A).lerp(FOG_B,k);dawnD.material.opacity=k;dawnD.visible=k>0;stars.material.opacity=.85*(1-k);hemi.intensity=1+k*.5;hemi.color.setHex(0xffd7c8).lerp(cc_.setHex(0xfff2da),k);dl.color.setHex(0xffd9a8).lerp(cc_.setHex(0xffeccc),k);
cloudMats.forEach(m=>m.color.setHex(0xffc7c0).lerp(cc_.setHex(0xfff4e6),k));
sunHalo.material.color.setHex(0xff9f7a).lerp(cc_.setHex(0xffd89a),k);sunHalo.scale.setScalar(1100+k*600);
if(k<1||!applyDawn.done){ringCol(mtn1,sc.fog.color,.5+.3*k);ringCol(mtn2,sc.fog.color,.35+.25*k);if(k>=1)applyDawn.done=1}}
const SNAP=V();
function view(dt){
const sp=P.v.length();pl.position.copy(P.p);const hs=Math.hypot(P.v.x,P.v.z)||1;
body.rotation.y=Math.atan2(-P.v.x,-P.v.z);body.rotation.x=Math.atan2(P.v.y,hs)*.7;body.rotation.z=-P.v.x*.012;cape.rotation.x=-(.2+sp*.007)+Math.sin(t*16)*.04;capeWave(t,sp);
if(hooked){pl.updateMatrixWorld(true);ta.set(-2.1,2.6,.3);tb.set(2.1,2.6,.3);const A=HTS[hi].p;body.localToWorld(ta);body.localToWorld(tb);wp[0]=ta.x;wp[1]=ta.y;wp[2]=ta.z;wp[3]=A.x;wp[4]=A.y;wp[5]=A.z;wp[6]=tb.x;wp[7]=tb.y;wp[8]=tb.z;wp[9]=A.x;wp[10]=A.y;wp[11]=A.z;wg.attributes.position.needsUpdate=true}
wire.visible=hooked;
const k=1-Math.exp(-dt*5);cam.position.x+=(P.p.x*.8-P.v.x*.12-cam.position.x)*k;cam.position.y+=(P.p.y+8-cam.position.y)*k;cam.position.z+=(P.p.z+23+sp*.07-cam.position.z)*k;
cam.lookAt(P.p.x*.5+P.v.x*.3,P.p.y+2+P.v.y*.08,P.p.z-45);cam.rotateZ(-P.v.x*.004);cam.fov=baseFov+Math.min(sp,100)*.28;cam.updateProjectionMatrix();
if(shake>.01){cam.position.x+=(rd()-.5)*shake*5;cam.position.y+=(rd()-.5)*shake*5;shake*=1-Math.min(1,dt*3)}
// o céu acompanha a câmera
skyG.position.copy(cam.position);clouds.rotation.y+=dt*.002;
const sy=80+dawn*190;sunHalo.position.set(0,sy,-880);sunCore.position.set(0,sy,-880);sunCore.scale.setScalar(260+dawn*160);
ambient(t,dt)}
/* ---------- entrada ---------- */
addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(ph===4)attack();hold=true});
addEventListener('pointerup',()=>hold=false);addEventListener('pointercancel',()=>hold=false);addEventListener('blur',()=>hold=false);
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(ph===4)attack();hold=true}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp')hold=false});
let wl=null;
$('go').onclick=()=>{ph=1;$('start').classList.add('off');document.body.classList.add('play');try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>wl=l).catch(()=>{})}catch(e){}};
$('again').onclick=()=>location.reload();
$('end').classList.add('off');
ringCol(mtn1,sc.fog.color,.5);ringCol(mtn2,sc.fog.color,.35);dawnD.visible=false;
/* ---------- loop ---------- */
let last=0,acc=0,nf=0,coolUp=0;
const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const r=Math.min(.05,raw)||0;
for(let i=timers.length-1;i>=0;i--){timers[i][0]-=r;if(timers[i][0]<=0){const f=timers[i][1];timers.splice(i,1);f()}}
ts+=(tsT-ts)*Math.min(1,r*3);const dt=r*ts;step(dt);view(dt);fx.up(dt,4);hrt.up(dt,0);R.render(sc,cam);
if(!qm&&raw>0&&raw<.25){acc+=raw;nf++;coolUp-=raw;if(nf>=45){const avg=acc/nf;nf=0;acc=0;if(avg>.024&&qual>.5){qual=Math.max(.5,qual*.84);fit();coolUp=4}else if(avg<.0185&&qual<1&&coolUp<=0){qual=Math.min(1,qual*1.1);fit();coolUp=4}}}};
requestAnimationFrame(loop);
if(DBG)window.__g={adv(sec,fps=30){const d=1/fps;for(let i=0;i<sec*fps;i++){for(let j=timers.length-1;j>=0;j--){timers[j][0]-=d;if(timers[j][0]<=0){const f=timers[j][1];timers.splice(j,1);f()}}ts+=(tsT-ts)*Math.min(1,d*3);const dd=d*ts;step(dd);view(dd);fx.up(dd,4);hrt.up(dd,0)}R.render(sc,cam)},
go(){$('go').click()},hold(v){hold=v},get ph(){return ph},get hi(){return hi},get qual(){return qual},get P(){return P},get HT(){return HTS},get wz(){return wz},
tele(n){while(hi<n){const h=HTS[hi];P.p.copy(h.p).add(V(0,0,12.5));collect()}},attack,skipTo(n){ph=n},sc,cam,R,get dawn(){return dawn},setDawn(v){dawn=v;applyDawn()}};
})();
