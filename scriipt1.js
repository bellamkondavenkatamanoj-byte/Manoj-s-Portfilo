/* ══════════════════════════════════════
   THEME TOGGLE
══════════════════════════════════════ */
function toggleTheme(){
  const html=document.documentElement;
  const isDark=html.getAttribute('data-theme')==='dark';
  html.setAttribute('data-theme', isDark?'light':'dark');
  document.getElementById('themeIcon').textContent=isDark?'☀️':'🌙';
  document.getElementById('themeLabel').textContent=isDark?'Light':'Dark';
}

/* ══════════════════════════════════════
   COMET ORB CURSOR TRAIL
══════════════════════════════════════ */
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
const trailCanvas = document.getElementById('cursor-trail-canvas');
const tc = trailCanvas.getContext('2d');
let tw = trailCanvas.width  = window.innerWidth;
let th = trailCanvas.height = window.innerHeight;
window.addEventListener('resize',()=>{ tw=trailCanvas.width=window.innerWidth; th=trailCanvas.height=window.innerHeight; });

let mx=0, my=0, rx=0, ry=0;
// orb trail — each orb chases the previous one like a snake
const ORB_COUNT = 14;
const orbs = Array.from({length:ORB_COUNT},()=>({x:0,y:0}));

window.addEventListener('mousemove',e=>{
  mx=e.clientX; my=e.clientY;
  dot.style.left=mx+'px'; dot.style.top=my+'px';
});

// click burst
const bursts=[];
window.addEventListener('click',e=>{
  bursts.push({x:e.clientX,y:e.clientY,r:0,life:1});
});

function drawCursor(){
  tc.clearRect(0,0,tw,th);
  const dk=document.documentElement.getAttribute('data-theme')==='dark';

  // lag ring
  rx+=(mx-rx)*0.13; ry+=(my-ry)*0.13;
  ring.style.left=rx+'px'; ring.style.top=ry+'px';

  // update orb chain: each chases the one before it
  orbs[0].x+=(mx-orbs[0].x)*0.28;
  orbs[0].y+=(my-orbs[0].y)*0.28;
  for(let i=1;i<ORB_COUNT;i++){
    orbs[i].x+=(orbs[i-1].x-orbs[i].x)*0.32;
    orbs[i].y+=(orbs[i-1].y-orbs[i].y)*0.32;
  }

  // draw orbs back to front (smallest last = on top)
  for(let i=ORB_COUNT-1;i>=0;i--){
    const t=(ORB_COUNT-i)/ORB_COUNT; // 1=front, 0=back
    const r=2+t*7;
    const alpha=0.08+t*0.55;
    // color shift front=cyan, back=fuchsia
    const hue=dk?(185+i*5):(200+i*4);
    const sat=dk?100:90;
    const lum=dk?(55+t*30):(50+t*20);
    const grad=tc.createRadialGradient(orbs[i].x,orbs[i].y,0,orbs[i].x,orbs[i].y,r*2.5);
    grad.addColorStop(0,`hsla(${hue},${sat}%,${lum+25}%,${alpha})`);
    grad.addColorStop(0.4,`hsla(${hue},${sat}%,${lum}%,${alpha*0.5})`);
    grad.addColorStop(1,`hsla(${hue},${sat}%,${lum}%,0)`);
    tc.beginPath(); tc.arc(orbs[i].x,orbs[i].y,r*2.5,0,Math.PI*2);
    tc.fillStyle=grad; tc.fill();
    // solid core
    tc.beginPath(); tc.arc(orbs[i].x,orbs[i].y,r*0.5,0,Math.PI*2);
    tc.fillStyle=`hsla(${hue},100%,90%,${alpha*1.2})`; tc.fill();
  }

  // click burst rings
  for(let i=bursts.length-1;i>=0;i--){
    const b=bursts[i];
    b.r+=4; b.life-=0.045;
    if(b.life<=0){bursts.splice(i,1);continue;}
    tc.beginPath(); tc.arc(b.x,b.y,b.r,0,Math.PI*2);
    tc.strokeStyle=dk?`rgba(0,220,255,${b.life*0.8})`:`rgba(80,130,255,${b.life*0.7})`;
    tc.lineWidth=2.5*b.life; tc.stroke();
    if(b.r>20){
      tc.beginPath(); tc.arc(b.x,b.y,b.r*0.5,0,Math.PI*2);
      tc.strokeStyle=dk?`rgba(232,121,249,${b.life*0.5})`:`rgba(147,51,234,${b.life*0.4})`;
      tc.lineWidth=1.5*b.life; tc.stroke();
    }
  }

  // glow at cursor
  const halo=tc.createRadialGradient(mx,my,0,mx,my,24);
  halo.addColorStop(0,dk?'rgba(0,220,255,0.30)':'rgba(80,130,255,0.25)');
  halo.addColorStop(1,'rgba(0,0,0,0)');
  tc.beginPath(); tc.arc(mx,my,24,0,Math.PI*2);
  tc.fillStyle=halo; tc.fill();

  requestAnimationFrame(drawCursor);
}
drawCursor();

/* ══════════════════════════════════════
   NEURAL PARTICLE BG
══════════════════════════════════════ */
const ngc=document.getElementById('neural-bg');
const ngx=ngc.getContext('2d');
let nW,nH,nNodes=[];

function nResize(){nW=ngc.width=window.innerWidth;nH=ngc.height=window.innerHeight;}
function nCreate(){
  nNodes=[];
  const count=Math.floor(nW*nH/12000);
  for(let i=0;i<count;i++) nNodes.push({x:Math.random()*nW,y:Math.random()*nH,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*2+1});
}
function nDraw(){
  ngx.clearRect(0,0,nW,nH);
  const isDark=document.documentElement.getAttribute('data-theme')==='dark';
  nNodes.forEach(n=>{
    n.x+=n.vx;n.y+=n.vy;
    if(n.x<0||n.x>nW)n.vx*=-1;
    if(n.y<0||n.y>nH)n.vy*=-1;
    ngx.beginPath();ngx.arc(n.x,n.y,n.r,0,Math.PI*2);
    ngx.fillStyle=isDark?'rgba(232,121,249,0.6)':'rgba(147,51,234,0.4)';
    ngx.fill();
  });
  for(let i=0;i<nNodes.length;i++) for(let j=i+1;j<nNodes.length;j++){
    const dx=nNodes[i].x-nNodes[j].x,dy=nNodes[i].y-nNodes[j].y,d=Math.sqrt(dx*dx+dy*dy);
    if(d<120){
      ngx.beginPath();ngx.moveTo(nNodes[i].x,nNodes[i].y);ngx.lineTo(nNodes[j].x,nNodes[j].y);
      ngx.strokeStyle=isDark?`rgba(6,182,212,${1-d/120})`:`rgba(8,145,178,${(1-d/120)*0.5})`;
      ngx.lineWidth=0.7;ngx.stroke();
    }
  }
  requestAnimationFrame(nDraw);
}
nResize();nCreate();nDraw();
window.addEventListener('resize',()=>{nResize();nCreate();});


/* ══════════════════════════════════════
   LOW-POLY BRAIN — Image 1 style
   Triangulated mesh with glowing nodes
══════════════════════════════════════ */
(function(){
  const bc = document.getElementById('brain-canvas');
  const ctx = bc.getContext('2d');
  const S = 860;
  bc.width = bc.height = S;
  const CX = S/2 + 35, CY = S/2 - 5;
  let rotY = 0;
  const RX = 0.08; // tilt angle

  function rot(x, y, z) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const x1 = x*cy + z*sy, z1 = -x*sy + z*cy;
    const cx = Math.cos(RX), sx = Math.sin(RX);
    return [x1, y*cx - z1*sx, y*sx + z1*cx];
  }
  function pr(x, y, z) { const f = 1500, s = f/(f+z); return { x: CX+x*s, y: CY+y*s, s }; }

  /* ── GEODESIC SPHERE ── */
  const PHI = (1+Math.sqrt(5))/2, SR = 285;
  let gV = [[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],
            [0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]]
    .map(v=>{ const l=Math.hypot(...v); return v.map(c=>c/l*SR); });
  const iF = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],
              [11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],
              [3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const mc = {};
  function mid(a,b){ const k=Math.min(a,b)+':'+Math.max(a,b); if(mc[k]!=null)return mc[k];
    const m=gV[a].map((v,i)=>(v+gV[b][i])/2),l=Math.hypot(...m);
    mc[k]=gV.length; gV.push(m.map(v=>v/l*SR)); return mc[k]; }
  let sf = iF;
  for(let p=0;p<2;p++){const nf=[];sf.forEach(([a,b,c])=>{const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]);});sf=nf;}
  const gEs=new Set(), gE=[];
  sf.forEach(([a,b,c])=>[[a,b],[b,c],[c,a]].forEach(([p,q])=>{
    const k=Math.min(p,q)+','+Math.max(p,q); if(!gEs.has(k)){gEs.add(k);gE.push([p,q]);}
  }));

  /* ── BRAIN VERTICES (lateral view, hand-placed) ── */
  /* Brain in lateral (side) view — right hemisphere facing viewer
     Y is UP (negative = higher), Z is depth (positive = toward viewer)
     Origin = center of brain mass                                        */
  const V = [
    // ── CEREBRUM TOP ──
    /* 0*/  [  0, -152,  -5],   // apex
    /* 1*/  [-38, -145,  18],   // top-L-front
    /* 2*/  [ 38, -145,  18],   // top-R-front
    /* 3*/  [-52, -138, -18],   // top-L-back
    /* 4*/  [ 52, -138, -18],   // top-R-back
    /* 5*/  [  0, -148, -38],   // top-center-back

    // ── FRONTAL LOBE ──
    /* 6*/  [-72, -115,  58],
    /* 7*/  [ 72, -115,  58],
    /* 8*/  [-58, -122,  78],
    /* 9*/  [ 58, -122,  78],
    /*10*/  [  0, -125,  82],
    /*11*/  [-102, -72,  68],
    /*12*/  [ 102, -72,  68],
    /*13*/  [ -92, -78,  92],
    /*14*/  [  92, -78,  92],
    /*15*/  [ -58, -68, 112],
    /*16*/  [  58, -68, 112],
    /*17*/  [   0, -62, 120],
    /*18*/  [ -48, -28, 132],
    /*19*/  [  48, -28, 132],
    /*20*/  [   0, -18, 140],

    // ── TEMPORAL POLE (frontal-bottom) ──
    /*21*/  [ -44,  18, 130],
    /*22*/  [  44,  18, 130],

    // ── PARIETAL LOBE ──
    /*23*/  [ -85, -92,   8],
    /*24*/  [  85, -92,   8],
    /*25*/  [ -78,-102, -28],
    /*26*/  [  78,-102, -28],
    /*27*/  [   0,-110, -32],

    // ── OCCIPITAL LOBE ──
    /*28*/  [ -62,-102,-112],
    /*29*/  [  62,-102,-112],
    /*30*/  [ -38, -88,-142],
    /*31*/  [  38, -88,-142],
    /*32*/  [   0, -82,-150],
    /*33*/  [ -28, -58,-150],
    /*34*/  [  28, -58,-150],

    // ── SIDE WALLS ──
    /*35*/  [-125, -52,  32],
    /*36*/  [ 125, -52,  32],
    /*37*/  [-128, -28,  12],
    /*38*/  [ 128, -28,  12],
    /*39*/  [-118, -28, -42],
    /*40*/  [ 118, -28, -42],
    /*41*/  [-102, -42, -92],
    /*42*/  [ 102, -42, -92],
    /*43*/  [ -85, -18,  -8],
    /*44*/  [  85, -18,  -8],

    // ── TEMPORAL LOBE (lower) ──
    /*45*/  [-115,  22,  52],
    /*46*/  [ 115,  22,  52],
    /*47*/  [ -98,  52,  62],
    /*48*/  [  98,  52,  62],
    /*49*/  [ -72,  72,  32],
    /*50*/  [  72,  72,  32],
    /*51*/  [-102,  32, -28],
    /*52*/  [ 102,  32, -28],
    /*53*/  [ -78,  58, -48],
    /*54*/  [  78,  58, -48],
    /*55*/  [ -52,  78, -52],
    /*56*/  [  52,  78, -52],
    /*57*/  [ -38,  82,  82],
    /*58*/  [  38,  82,  82],
    /*59*/  [   0,  92,  58],
    /*60*/  [ -32,  90,   2],
    /*61*/  [  32,  90,   2],
    /*62*/  [   0,  98, -18],

    // ── CEREBELLUM ──
    /*63*/  [ -72,  88,-102],
    /*64*/  [  72,  88,-102],
    /*65*/  [ -58, 112,-108],
    /*66*/  [  58, 112,-108],
    /*67*/  [   0, 120,-102],
    /*68*/  [ -38,  92,-132],
    /*69*/  [  38,  92,-132],
    /*70*/  [   0,  98,-140],
    /*71*/  [ -48, 118,-122],
    /*72*/  [  48, 118,-122],
    /*73*/  [   0, 125,-120],
    /*74*/  [ -22, 102,-148],
    /*75*/  [  22, 102,-148],

    // ── BRAIN STEM ──
    /*76*/  [   0,  94, -8],
    /*77*/  [ -16,  90,-10],
    /*78*/  [  16,  90,-10],
    /*79*/  [ -12, 112, -6],
    /*80*/  [  12, 112, -6],
    /*81*/  [  -7, 130, -4],
    /*82*/  [   7, 130, -4],
    /*83*/  [  -4, 150, -2],
    /*84*/  [   4, 150, -2],
    /*85*/  [   0, 164,  0],
  ];

  /* ── TRIANGLES ── */
  const T = [
    // crown
    [0,1,2],[0,1,3],[0,2,4],[3,4,5],[0,3,5],[0,4,5],[1,2,10],
    // frontal top
    [1,6,8],[2,7,9],[1,8,6],[6,8,13],[7,9,14],[8,13,15],[9,14,16],
    [8,9,10],[10,15,17],[10,16,17],[6,11,13],[7,12,14],[11,13,15],[12,14,16],
    // frontal pole
    [15,17,18],[16,17,19],[17,18,20],[17,19,20],[18,20,21],[19,20,22],
    [11,15,18],[12,16,19],[11,18,21],[12,19,22],
    [21,22,57],[21,57,47],[22,58,48],[21,22,59],
    // parietal
    [1,3,23],[2,4,24],[3,25,23],[4,26,24],[5,25,27],[5,26,27],[3,5,25],[4,5,26],
    [23,24,44],[23,24,43],
    // occipital
    [25,27,28],[26,27,29],[27,28,30],[27,29,31],[28,30,32],[29,31,32],
    [30,32,33],[31,32,34],[33,34,32],[28,30,41],[29,31,42],
    // side walls
    [6,11,35],[7,12,36],[11,35,37],[12,36,38],[35,37,45],[36,38,46],
    [37,39,51],[38,40,52],[39,41,51],[40,42,52],
    [23,25,39],[24,26,40],[23,35,43],[24,36,44],
    // temporal
    [45,47,57],[46,48,58],[47,49,57],[48,50,58],[49,57,59],[50,58,59],
    [51,53,55],[52,54,56],[53,55,62],[54,56,62],
    [49,55,60],[50,56,61],[55,56,62],[60,61,62],
    [47,49,51],[48,50,52],[49,51,53],[50,52,54],
    [43,44,60],[43,44,61],
    // base
    [57,59,47],[58,59,48],[60,61,76],[61,62,76],[60,76,77],[61,76,78],
    // cerebellum
    [63,64,65],[63,64,66],[65,66,67],[63,65,68],[64,66,69],[68,69,70],
    [65,67,71],[66,67,72],[71,72,73],[68,70,74],[69,70,75],[74,75,70],
    [41,63,68],[42,64,69],[33,68,74],[34,69,75],[63,64,67],
    // stem
    [77,78,79],[79,80,81],[81,82,83],[83,84,85],[76,77,79],[76,78,80],
    [79,81,83],[80,82,84],
  ];

  // build edge list
  const eSet = new Set(), edges = [];
  T.forEach(([a,b,c]) => [[a,b],[b,c],[c,a]].forEach(([p,q]) => {
    if(p>=V.length||q>=V.length) return;
    const k = Math.min(p,q)+','+Math.max(p,q);
    if(!eSet.has(k)){ eSet.add(k); edges.push([p,q]); }
  }));

  // bright landmark nodes
  const BRIGHT = new Set([0,5,10,17,20,27,32,59,62,67,70,73,76,85,
                           8,9,15,16,25,26,30,31,35,36,45,46,47,48,57,58,65,66]);

  /* ── RENDER ── */
  function draw() {
    ctx.clearRect(0,0,S,S);
    const dk = document.documentElement.getAttribute('data-theme') === 'dark';

    // ambient glow
    const bg = ctx.createRadialGradient(CX,CY,10,CX,CY,300);
    bg.addColorStop(0, dk?'rgba(0,140,255,0.13)':'rgba(40,90,255,0.10)');
    bg.addColorStop(0.5, dk?'rgba(0,50,160,0.07)':'rgba(70,40,180,0.05)');
    bg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=bg; ctx.fillRect(0,0,S,S);

    /* geodesic sphere */
    gE.forEach(([a,b]) => {
      const pa=rot(...gV[a]), pb=rot(...gV[b]);
      const p2a=pr(...pa), p2b=pr(...pb);
      const az=(pa[2]+pb[2])/2;
      const al=Math.max(0.03, Math.min(0.45,(az+290)/580*0.45));
      ctx.lineWidth=0.7;
      ctx.strokeStyle=dk?`rgba(0,195,255,${al})`:`rgba(10,115,205,${al*0.68})`;
      ctx.beginPath(); ctx.moveTo(p2a.x,p2a.y); ctx.lineTo(p2b.x,p2b.y); ctx.stroke();
    });
    gV.forEach((v,i) => {
      if(i%4!==0) return;
      const p=rot(...v), p2=pr(...p);
      const al=Math.max(0.04,(p[2]+290)/580*0.75);
      ctx.beginPath(); ctx.arc(p2.x,p2.y,1.7*p2.s,0,Math.PI*2);
      ctx.fillStyle=dk?`rgba(100,215,255,${al})`:`rgba(10,125,215,${al*0.72})`; ctx.fill();
    });

    /* project brain vertices */
    const PV = V.map(v => { const r=rot(...v); return { p: pr(...r), z: r[2] }; });

    /* triangle fills — very subtle to let edges shine */
    T.filter(t=>t.every(i=>i<V.length))
     .map(t => ({ t, z: t.reduce((s,i)=>s+PV[i].z,0)/3 }))
     .sort((a,b)=>a.z-b.z)
     .forEach(({t,z}) => {
       const [a,b,c]=t;
       const d=Math.max(0,Math.min(1,(z+175)/350));
       const al=d*0.06;
       if(al<0.01) return;
       ctx.beginPath();
       ctx.moveTo(PV[a].p.x,PV[a].p.y);
       ctx.lineTo(PV[b].p.x,PV[b].p.y);
       ctx.lineTo(PV[c].p.x,PV[c].p.y);
       ctx.closePath();
       ctx.fillStyle=dk?`rgba(20,130,255,${al})`:`rgba(25,90,210,${al*0.7})`;
       ctx.fill();
     });

    /* edges — the low-poly wireframe */
    edges.forEach(([a,b]) => {
      const pa=PV[a], pb=PV[b];
      const z=(pa.z+pb.z)/2;
      const d=Math.max(0,Math.min(1,(z+175)/350));
      const al=Math.max(0.07, d*0.93);
      const r2=dk?(18+d*205):(8+d*52);
      const g2=dk?(72+d*162):(62+d*110);
      const b2=dk?(175+d*78):(170+d*82);
      ctx.strokeStyle=`rgba(${r2|0},${g2|0},${b2|0},${al})`;
      ctx.lineWidth=0.95;
      ctx.beginPath(); ctx.moveTo(pa.p.x,pa.p.y); ctx.lineTo(pb.p.x,pb.p.y); ctx.stroke();
    });

    /* glowing nodes — the signature look from Image 1 */
    V.forEach((v,i) => {
      const pv=PV[i];
      const d=Math.max(0,Math.min(1,(pv.z+175)/350));
      const bright=BRIGHT.has(i);
      const baseR=(bright?4.8:2.6)*pv.p.s;
      const al=Math.max(0.18, d*(bright?1.0:0.70));
      if(dk){
        // soft glow halo
        const gr=ctx.createRadialGradient(pv.p.x,pv.p.y,0,pv.p.x,pv.p.y,baseR*(bright?6:4));
        gr.addColorStop(0,`rgba(190,235,255,${al*0.95})`);
        gr.addColorStop(0.3,`rgba(50,165,255,${al*0.55})`);
        gr.addColorStop(1,'rgba(0,80,255,0)');
        ctx.beginPath(); ctx.arc(pv.p.x,pv.p.y,baseR*(bright?6:4),0,Math.PI*2);
        ctx.fillStyle=gr; ctx.fill();
        // bright core
        ctx.beginPath(); ctx.arc(pv.p.x,pv.p.y,baseR*0.9,0,Math.PI*2);
        ctx.fillStyle=`rgba(225,248,255,${al})`; ctx.fill();
      } else {
        const gr=ctx.createRadialGradient(pv.p.x,pv.p.y,0,pv.p.x,pv.p.y,baseR*(bright?5:3.5));
        gr.addColorStop(0,`rgba(40,90,255,${al*0.8})`);
        gr.addColorStop(0.4,`rgba(70,130,255,${al*0.3})`);
        gr.addColorStop(1,'rgba(0,0,255,0)');
        ctx.beginPath(); ctx.arc(pv.p.x,pv.p.y,baseR*(bright?5:3.5),0,Math.PI*2);
        ctx.fillStyle=gr; ctx.fill();
        ctx.beginPath(); ctx.arc(pv.p.x,pv.p.y,baseR*0.9,0,Math.PI*2);
        ctx.fillStyle=`rgba(25,75,215,${al})`; ctx.fill();
      }
    });

    // inner glow
    const ig=ctx.createRadialGradient(CX,CY-12,4,CX,CY-12,158);
    ig.addColorStop(0,dk?'rgba(90,195,255,0.11)':'rgba(55,115,255,0.07)');
    ig.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=ig; ctx.beginPath(); ctx.arc(CX,CY-12,158,0,Math.PI*2); ctx.fill();

    rotY += 0.003;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ══════════════════════════════════════
   INTERSECTION OBSERVER
══════════════════════════════════════ */
const obs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      e.target.querySelectorAll('.skill-bar-fill').forEach(b=>b.style.width=b.dataset.width+'%');
    }
  });
},{threshold:0.12});
document.querySelectorAll('.reveal,.timeline-item').forEach(el=>obs.observe(el));
setTimeout(()=>{document.querySelectorAll('.skill-bar-fill').forEach(b=>{if(b.getBoundingClientRect().top<window.innerHeight)b.style.width=b.dataset.width+'%';});},500);