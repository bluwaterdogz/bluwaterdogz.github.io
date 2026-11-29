import { canvasColors } from "../../../styles/canvas-colors";
import {
  clamp,
  cross,
  dot,
  projectPoint,
  createConvexGeometry,
  type Geometry,
  type RGBColor,
  type Point3D,
  axisAngle,
  multiplyQ,
  rotateQ,
  unit,
  type Quaternion,
} from "../../common/polyhedron/geometry";
import { contrastDepth, DepthBlurRenderer, VertexGlowRenderer } from "../../common/polyhedron/rendering";
import {
    type CSSProperties,
    useEffect,
    useRef,
  } from "react";

  const DEFAULT_GLOW_COLORS: readonly RGBColor[] = [
    canvasColors.cyan, // teal
    canvasColors.cyan, // cyan
    canvasColors.violet, // blue
    canvasColors.violet, // violet
    canvasColors.violet, // soft purple
];


/** Independent, transparent, drag-to-rotate canvas. No scene physics or dependencies. */
export type InteractivePolyhedronProps = {
  className?: string;
  style?: CSSProperties;
  baseColor?: RGBColor;
  hoverColor?: RGBColor;
  rimLightColor?: RGBColor;
  glowColors?: readonly RGBColor[];
  glowIntensity?: number;
  colorShiftSpeed?: number;
  depthContrast?: number;
  objectOpacity?: number;
  /** Fraction of the available diameter occupied by the shape (0.2–0.95). */
  fillRatio?: number;
  /** Drag response multiplier (0.2–3). */
  rotationSensitivity?: number;
  /** Preserve drag momentum, easing back to the resting spin speed after release. */
  inertia?: boolean;
  /** Optional automatic spin in radians per second; disabled by default. */
  autoRotateSpeed?: number;
  /** Resting spin in radians per second (0–5), initially around a random 3D axis. Drag momentum eases back to this speed. */
  initialSpinSpeed?: number;
};

const initialOrientation = () => multiplyQ(axisAngle({x:0,y:1,z:0},0.45),axisAngle({x:1,y:0,z:0},-0.25));
const safe = (value: number, fallback: number, lo: number, hi: number) => clamp(Number.isFinite(value)?value:fallback,lo,hi);

export function InteractivePolyhedron({
  className, style,
  baseColor = canvasColors.cyan,
  hoverColor = canvasColors.paper,
  rimLightColor,
  glowColors = DEFAULT_GLOW_COLORS,
  glowIntensity = 1.85,
  colorShiftSpeed = 0.075,
  depthContrast = 2.9,
  objectOpacity = 0.64,
  fillRatio = 0.78,
  rotationSensitivity = 1,
  inertia = true,
  autoRotateSpeed = 0,
  initialSpinSpeed = 0,
}: InteractivePolyhedronProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const geometryRef = useRef<Geometry | null>(null);
  const orientationRef = useRef<Quaternion>(initialOrientation());
  const phaseRef = useRef(1.45);
  const restingSpeedRef = useRef<number | null>(null);
  const spinRef = useRef({ axis: {x:0,y:1,z:0}, speed: 0 });
  const settings = useRef({ colorShiftSpeed, depthContrast, objectOpacity, fillRatio, rotationSensitivity, inertia, autoRotateSpeed });
  const invalidate = useRef<() => void>(() => {});
  useEffect(() => {
    settings.current = {colorShiftSpeed,depthContrast,objectOpacity,fillRatio,rotationSensitivity,inertia,autoRotateSpeed};
    invalidate.current();
  },[colorShiftSpeed,depthContrast,objectOpacity,fillRatio,rotationSensitivity,inertia,autoRotateSpeed]);
  // Choose a random axis once. Later prop changes update the resting speed,
  // without changing orientation or abruptly switching the rotation axis.
  useEffect(() => {
    const speed = safe(initialSpinSpeed,0,0,5);
    if (restingSpeedRef.current === speed) return;
    if (restingSpeedRef.current === null) {
      const z = Math.random()*2-1, theta=Math.random()*Math.PI*2;
      const r=Math.sqrt(1-z*z);
      spinRef.current.axis = {x:r*Math.cos(theta),y:r*Math.sin(theta),z};
      spinRef.current.speed = speed;
    }
    restingSpeedRef.current = speed;
    invalidate.current();
  },[initialSpinSpeed]);
  const paletteKey = JSON.stringify(glowColors.filter(c=>[c.r,c.g,c.b].every(Number.isFinite)).slice(0,8)
    .map(c=>({r:clamp(c.r,0,255),g:clamp(c.g,0,255),b:clamp(c.b,0,255)})));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d',{alpha:true});
    if (!canvas || !ctx) return;
    // Generate once, including across palette changes and resize.
    if (!geometryRef.current) {
      // Select a reasonably balanced initial silhouette from the same generator.
      let g = createConvexGeometry();
      for (let attempt=0; attempt<5; attempt++) {
        const rotated=g.vertices.map(v=>rotateQ(v,initialOrientation()));
        const xs=rotated.map(v=>v.x),ys=rotated.map(v=>v.y);
        const w=Math.max(...xs)-Math.min(...xs), h=Math.max(...ys)-Math.min(...ys);
        if(Math.min(w,h)/Math.max(w,h)>0.7)break;
        g=createConvexGeometry();
      }
      const radius = Math.max(0.001,...g.vertices.map(v=>Math.hypot(v.x,v.y,v.z)));
      geometryRef.current = {...g,vertices:g.vertices.map(v=>({x:v.x/radius,y:v.y/radius,z:v.z/radius}))};
    }
    const geometry = geometryRef.current;
    const used = [...new Set(geometry.edges.flat())];
    const glow = new VertexGlowRenderer(JSON.parse(paletteKey),safe(glowIntensity,1.85,0,2),true);
    const blur = new DepthBlurRenderer();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,visible=typeof IntersectionObserver==='undefined',drawable=false,dirty=true;
    let frame=0,lastFrame=0;
    let dragId: number | null = null;
    let previous: Point3D | null = null;
    const flickWindowMs = 50;
    const maxDragSpin = 12; // radians/s, guard against implausible event spikes
    let previousTime = 0;
    let lastMotion = -Infinity;
    let motion: { from: number; to: number; axis: Point3D; angle: number }[] = [];
    const spin = spinRef.current;

    function shapeRadius() {
      const extent=Math.min(width,height);
      // Reserve room for the halos; use a conservative perspective fit.
      return Math.max(1, Math.min(extent*safe(settings.current.fillRatio,0.78,0.2,0.95)/2,extent/2-22)*0.87);
    }
    function trackball(e: PointerEvent): Point3D {
      const rect=canvas!.getBoundingClientRect(), r=Math.max(1,shapeRadius());
      const x=(e.clientX-rect.left-width/2)/r, y=(e.clientY-rect.top-height/2)/r;
      const d=x*x+y*y;
      // Virtual sphere transitions to a hyperbolic sheet outside its center.
      return unit({x,y,z:-(d<=0.5?Math.sqrt(1-d):0.5/Math.sqrt(d))});
    }
    function turn(axis: Point3D, angle: number) {
      orientationRef.current=multiplyQ(axisAngle(axis,angle),orientationRef.current);
      dirty=true;
    }
    function render() {
      if (!drawable) return;
      ctx!.clearRect(0,0,width,height);
      const radius=shapeRadius(), perspective=radius*6.2;
      const contrast=safe(settings.current.depthContrast,2.9,0,4);
      const opacity=safe(settings.current.objectOpacity,0.64,0,1);
      const vertices=geometry.vertices.map(v=>{
        const p=rotateQ(v,orientationRef.current);
        return projectPoint({x:p.x*radius,y:p.y*radius,z:p.z*radius},width/2,height/2,perspective);
      });
      const depthLimit=radius*1.3;
      const phases=geometry.vertices.map(v=>phaseRef.current+v.x*1.65+v.y*0.65+v.z*0.30);
      const samples=phases.map(p=>glow.sample(p));
      ctx!.save();
      for (const i of used) {
        const s=samples[i]; if (s && glow.intensity>0) glow.draw(ctx!,vertices[i],contrastDepth(vertices[i].z,0,depthLimit,contrast),s,1,opacity);
      }
      ctx!.restore();
      const edges=geometry.edges.slice().sort(([a,b],[c,d])=>vertices[c].z+vertices[d].z-vertices[a].z-vertices[b].z);
      for(const [a,b] of edges) blur.draw(ctx!,vertices[a],vertices[b],depthLimit,0,contrast,opacity,baseColor,hoverColor,0,rimLightColor,samples[a]?.color,samples[b]?.color,glow.sample((phases[a]+phases[b])/2));
      ctx!.save();
      for (const i of used) {
        const s=samples[i]; if(s && glow.intensity>0) glow.drawCore(ctx!,vertices[i],contrastDepth(vertices[i].z,0,depthLimit,contrast),s.color,opacity);
      }
      ctx!.restore();
      dirty=false;
    }
    function active() {
      return !reduced.matches && (safe(settings.current.colorShiftSpeed,0.075,0,2)>0 && glow.colors.length>1 || Math.abs(safe(settings.current.autoRotateSpeed,0,-2,2))>0 || (dragId===null && ((restingSpeedRef.current ?? 0)>0 || (settings.current.inertia && spin.speed>0.001))));
    }
    function request() {
      if (!frame && drawable && visible && !document.hidden) frame=requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame=0;
      if(!drawable || !visible || document.hidden){lastFrame=0;return;}
      const elapsed=lastFrame?now-lastFrame:1000/30;
      if(lastFrame && elapsed<1000/30-1){if(dirty||active())request();return;}
      const dt=Math.min(0.05,elapsed/1000); lastFrame=now;
      if(!reduced.matches){
        const shift=safe(settings.current.colorShiftSpeed,0.075,0,2);
        if(shift>0 && glow.colors.length>1){phaseRef.current=(phaseRef.current+shift*dt)%glow.colors.length;dirty=true;}
        if(dragId===null){
          const resting = restingSpeedRef.current ?? 0;
          // Exponential relaxation toward the resting speed, not toward zero.
          // Time constant of one second; ~98% of the difference is gone after 4s.
          // Integrate the speed over this frame for frame-rate-independent motion.
          const difference = settings.current.inertia ? spin.speed - resting : 0;
          const decay = Math.exp(-dt);
          const angle = resting * dt + difference * (-Math.expm1(-dt));
          spin.speed = resting + difference * decay;
          if (Math.abs(spin.speed - resting) < 0.001) spin.speed = resting;
          if (angle > 0) turn(spin.axis,angle);
          const auto=safe(settings.current.autoRotateSpeed,0,-2,2);
          if(auto)turn({x:0.25,y:1,z:0.08},auto*dt);
        }
      }
      if(dirty)render();
      if(dirty||active())request();else lastFrame=0;
    }
    function redraw(){dirty=true;request();}
    invalidate.current=redraw;
    function resize(){
      const rect=canvas!.getBoundingClientRect();width=rect.width;height=rect.height;
      drawable=width>=2&&height>=2;
      if(!drawable){canvas!.width=canvas!.height=1;lastFrame=0;return;}
      const dpr=Math.min(Math.max(1.5,(window.devicePixelRatio||1)*1.125),2.5,Math.sqrt(6_000_000/(width*height)));
      const w=Math.max(1,Math.floor(width*dpr)),h=Math.max(1,Math.floor(height*dpr));
      if(canvas!.width!==w)canvas!.width=w;if(canvas!.height!==h)canvas!.height=h;
      ctx!.setTransform(w/width,0,0,h/height,0,0);ctx!.imageSmoothingEnabled=true;
      previous=null;motion=[];lastMotion=-Infinity;lastFrame=0;redraw();
    }
    function down(e: PointerEvent){
      if(dragId!==null||e.button!==0||!drawable)return;
      dragId=e.pointerId;previous=trackball(e);previousTime=e.timeStamp;
      motion=[];lastMotion=-Infinity;spin.speed=0;
      try { canvas!.setPointerCapture(e.pointerId); } catch { /* window listeners still track drag */ }
      canvas!.style.cursor='grabbing';e.preventDefault();
    }
    function sampleMotion(e: PointerEvent){
      const next=trackball(e),now=Math.max(previousTime,e.timeStamp);
      if(previous){
        const axis=cross(previous,next),length=Math.hypot(axis.x,axis.y,axis.z);
        if(length>1e-7){
          const angle=Math.atan2(length,clamp(dot(previous,next),-1,1))*safe(settings.current.rotationSensitivity,1,0.2,3);
          const direction=unit(axis);
          turn(direction,angle);
          motion.push({from:Math.min(previousTime,now-1),to:now,axis:direction,angle});
          lastMotion=now;
        }
      }
      previous=next;previousTime=now;
      motion=motion.filter(m=>m.to>=lastMotion-flickWindowMs);
    }
    function releaseMomentum(now: number){
      const resting=restingSpeedRef.current ?? 0;
      if(!settings.current.inertia||reduced.matches||now-lastMotion>flickWindowMs){spin.speed=resting;return;}
      // Use the latest 50ms of actual angular movement, not the time of
      // pointerup or stationary duplicate events. Average angular vectors
      // to retain both the drag speed and its three-dimensional direction.
      const cutoff=lastMotion-flickWindowMs;
      let x=0,y=0,z=0,total=0;
      for(const m of motion){
        const duration=Math.max(1,m.to-m.from);
        const overlap=Math.max(0,m.to-Math.max(m.from,cutoff));
        if(!overlap)continue;
        const weight=overlap/duration;
        x+=m.axis.x*m.angle*weight;y+=m.axis.y*m.angle*weight;z+=m.axis.z*m.angle*weight;
        total+=overlap;
      }
      const magnitude=Math.hypot(x,y,z);
      if(magnitude>1e-7&&total>0){
        spin.axis=unit({x,y,z});
        spin.speed=clamp(magnitude/(total/1000),resting,maxDragSpin);
      }else spin.speed=resting;
    }
    function finish(e: PointerEvent, preserve: boolean){
      if(e.pointerId!==dragId)return;
      if(preserve)releaseMomentum(e.timeStamp);
      else spin.speed=restingSpeedRef.current ?? 0;
      dragId=null;previous=null;motion=[];lastMotion=-Infinity;
      if(canvas!.hasPointerCapture(e.pointerId))canvas!.releasePointerCapture(e.pointerId);
      canvas!.style.cursor='grab';lastFrame=0;redraw();
    }
    function outside(e: PointerEvent){
      const r=canvas!.getBoundingClientRect();
      return e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom;
    }
    function move(e: PointerEvent){
      if(e.pointerId!==dragId)return;
      const samples=e.getCoalescedEvents?.() ?? [];
      for(const sample of samples)sampleMotion(sample);
      sampleMotion(e);
      // Pointer capture delivers this move even beyond the canvas. Treat
      // leaving with a mouse/pen as a flick, even if still held down.
      if(e.pointerType!=='touch'&&outside(e)){finish(e,true);return;}
      if(e.pointerType==='mouse'&&e.buttons===0){finish(e,true);return;}
      redraw();
    }
    function end(e: PointerEvent){
      if(e.pointerId!==dragId)return;
      if(e.type==='pointerup')sampleMotion(e);
      finish(e,e.type==='pointerup'||e.type==='lostpointercapture');
    }
    function leave(e: PointerEvent){
      if(e.pointerId===dragId&&e.pointerType!=='touch'&&outside(e)){
        sampleMotion(e);finish(e,true);
      }
    }
    function cancel(){if(dragId!==null){const id=dragId;dragId=null;previous=null;motion=[];lastMotion=-Infinity;if(canvas!.hasPointerCapture(id))canvas!.releasePointerCapture(id);canvas!.style.cursor='grab';spin.speed=restingSpeedRef.current ?? 0;}lastFrame=0;redraw();}
    function keyboard(e: KeyboardEvent){
      const turns: Record<string,[Point3D,number]>={ArrowLeft:[{x:0,y:1,z:0},-0.16],ArrowRight:[{x:0,y:1,z:0},0.16],ArrowUp:[{x:1,y:0,z:0},-0.16],ArrowDown:[{x:1,y:0,z:0},0.16],q:[{x:0,y:0,z:1},-0.16],e:[{x:0,y:0,z:1},0.16]};
      if(e.key==='Home'){orientationRef.current=initialOrientation();}else if(turns[e.key])turn(...turns[e.key]);else return;
      spin.speed=restingSpeedRef.current ?? 0;e.preventDefault();redraw();
    }
    function visibility(){lastFrame=0;if(!document.hidden)redraw();else cancel();}
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;lastFrame=0;if(visible)redraw();}):null;io?.observe(canvas);
    canvas.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);canvas.addEventListener('pointerleave',leave);
    canvas.addEventListener('keydown',keyboard);window.addEventListener('blur',cancel);
    document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',redraw);
    resize();
    return ()=>{
      invalidate.current=()=>{};cancelAnimationFrame(frame);ro.disconnect();io?.disconnect();
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',end);canvas.removeEventListener('pointercancel',end);canvas.removeEventListener('lostpointercapture',end);
      canvas.removeEventListener('keydown',keyboard);window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',redraw);
      if(dragId!==null && canvas.hasPointerCapture(dragId))canvas.releasePointerCapture(dragId);
    };
  },[baseColor.r,baseColor.g,baseColor.b,hoverColor.r,hoverColor.g,hoverColor.b,rimLightColor?.r,rimLightColor?.g,rimLightColor?.b,paletteKey,glowIntensity]);

  return <canvas ref={canvasRef} className={className} tabIndex={0}
    aria-label="Interactive polyhedron. Drag or use arrow keys to rotate; Q and E to twist; Home to reset."
    style={{display:'block',width:'100%',height:'100%',background:'transparent',...style,touchAction:'none',cursor:'grab'}} />;
}
