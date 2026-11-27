const arenaCanvas = document.querySelector('#modelo');
const arenaControls = document.querySelector('.arena-controles');

function montarArena() {
  const T = THREE;
  const renderer = new T.WebGLRenderer({canvas: arenaCanvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera();
  const model = new T.Group();
  scene.add(model);
  const daylight = new T.DirectionalLight(0xfff3d9, 2);
  daylight.position.set(-60, 100, 45);
  scene.add(daylight, new T.HemisphereLight(0xffffff, 0x85817c, 2));
  const material = color => new T.MeshStandardMaterial({color, roughness:0.85, side:T.DoubleSide});
  function box(x,y,z,w,h,d,color) {
    const part = new T.Mesh(new T.BoxGeometry(w,h,d),material(color));
    part.position.set(x,y,z);
    model.add(part);
  }
  // Rounded rectangular tiers share vertices around four quarter-circle corners.
  function perimeter(w,d,r,y) {
    const points = [];
    for (let corner=0; corner<4; corner++) {
      const cx = (corner===0 || corner===3 ? 1 : -1)*(w-r);
      const cz = (corner<2 ? 1 : -1)*(d-r);
      for (let i=0;i<=10;i++) {
        const angle=(corner+i/10)*Math.PI/2;
        points.push([cx+r*Math.cos(angle),y,cz+r*Math.sin(angle)]);
      }
    }
    return points;
  }
  function shell(lower,upper,color,striped=false) {
    const vertices=[], colors=[];
    for(let i=0;i<lower.length;i++) {
      const j=(i+1)%lower.length;
      const length=Math.hypot(lower[j][0]-lower[i][0],lower[j][2]-lower[i][2]);
      const panels=striped ? Math.max(1,Math.round(length/2.4)) : 1;
      for(let p=0;p<panels;p++) {
        const tint=new T.Color(striped && (p+i)%4<2 ? '#373b3e' : color);
        const interp=(ring,t)=>ring[i].map((v,k)=>v+(ring[j][k]-v)*t);
        const a=interp(lower,p/panels), b=interp(lower,(p+1)/panels);
        const c=interp(upper,(p+1)/panels), e=interp(upper,p/panels);
        for(const v of [a,c,b,a,e,c]) {vertices.push(...v);colors.push(tint.r,tint.g,tint.b);}
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom.computeVertexNormals();
    model.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  const outer=perimeter(88,62,20,23);
  shell(perimeter(83,58,17,-1),outer,'#e4e3dc',true);
  shell(outer,perimeter(88,62,20,24),'#acb1b1');
  shell(perimeter(88,62,20,24),perimeter(70,48,14,25),'#deded6');
  shell(perimeter(70,48,14,25),perimeter(70,48,14,24),'#a0a5a5');
  // Radial seams divide the roof into structural bays on the straights and curves.
  const roofEdge = perimeter(88,62,20,24.12);
  const roofLip = perimeter(70,48,14,25.12);
  const seamMaterial = new T.LineBasicMaterial({color:0x92958f});
  for(let i=0;i<roofEdge.length;i++){
    const next=(i+1)%roofEdge.length;
    const edge=roofEdge[i], end=roofEdge[next];
    const bays=Math.max(1,Math.round(Math.hypot(edge[0]-end[0],edge[2]-end[2])/5));
    for(let bay=0;bay<bays;bay++){
      const point=ring=>new T.Vector3(...ring[i].map((v,k)=>v+(ring[next][k]-v)*bay/bays));
      const seam=new T.BufferGeometry().setFromPoints([point(roofEdge),point(roofLip)]);
      model.add(new T.Line(seam,seamMaterial));
    }
  }
  shell(perimeter(87,62,19,-2.2),perimeter(87,62,19,-1.5),'#696e68');
  shell(perimeter(87,62,19,-1.5),perimeter(81,56,16,-1.4),'#a7aaa3');
  for(let row=0;row<20;row++) {
    const ring=(offset,h)=>perimeter(58+(row+offset)*1.25,39+(row+offset)*1.02,7+(row+offset)*0.47,h);
    const height=row*1.03;
    shell(ring(0,height),ring(0,height+0.8),'#575c5f');
    shell(ring(0,height+0.8),ring(1,height+0.8),row===10?'#cfac61':row%5<2?'#c9cbca':'#696e73');
  }
  box(0,-0.55,0,118,1,80,'#436747');
  for(let i=0;i<10;i++)box(-47.25+i*10.5,0.01,0,10.5,.02,68,i%2?'#507e52':'#59855a');
  const chalk=new T.LineBasicMaterial({color:0xf9f8e9});
  function line(points) {
    const geometry=new T.BufferGeometry().setFromPoints(points.map(([x,z])=>new T.Vector3(x,0.12,z)));
    model.add(new T.Line(geometry,chalk));
  }
  line([[-52.5,-34],[52.5,-34],[52.5,34],[-52.5,34],[-52.5,-34]]);
  line([[0,-34],[0,34]]);
  line(Array.from({length:65},(_,i)=>[9.15*Math.cos(i*Math.PI/32),9.15*Math.sin(i*Math.PI/32)]));
  for(const s of [-1,1]){
    for(const [depth,width] of [[16.5,20.16],[5.5,9.16]])line([[s*52.5,-width],[s*(52.5-depth),-width],[s*(52.5-depth),width],[s*52.5,width]]);
    for(const z of [-3.66,3.66])box(s*52.5,1.2,z,.24,2.44,.24,'#ffffff');
    box(s*52.5,2.44,0,.24,.24,7.55,'#ffffff');
  }
  let angle=0.63;
  function draw(){
    const {width,height}=arenaCanvas.getBoundingClientRect();
    if(!width || !height)return;
    renderer.setSize(width,height,false);
    const aspect=width/height;
    const half=Math.max(65,114/aspect);
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half,near:.1,far:1000});
    camera.position.set(240*Math.sin(angle),160,240*Math.cos(angle));
    camera.lookAt(0,11,0);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function rotate(delta){angle+=delta;draw();}
  arenaControls.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button)rotate(Number(button.dataset.turn)*Math.PI/8);
  });
  let lastX=null;
  arenaCanvas.addEventListener('pointerdown',e=>{
    lastX=e.clientX;
    arenaCanvas.setPointerCapture(e.pointerId);
  });
  arenaCanvas.addEventListener('pointermove',e=>{
    if(lastX===null)return;
    rotate((lastX-e.clientX)*.013);
    lastX=e.clientX;
  });
  arenaCanvas.addEventListener('lostpointercapture',()=>{lastX=null;});
  new ResizeObserver(draw).observe(arenaCanvas);
  draw();
  arenaControls.hidden=false;
}
try { montarArena(); } catch (error) {
  arenaCanvas.hidden=true;
  document.querySelector('.arena-fallback').hidden=false;
  document.querySelector('.arena-dica').hidden=true;
  console.warn('Visualização estática da Arena MRV.', error);
}
