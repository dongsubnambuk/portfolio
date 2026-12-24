import {
  ExtrudeGeometry, Group, Mesh, OrthographicCamera, Scene, ShaderMaterial, Shape, WebGLRenderer
} from "three";
import { gsap } from "gsap";
import { extent, glyphs, plates, pose } from "./code-shape";

const vertex = `
  varying vec3 p, n, localNormal;
  void main() {
    p = position;
    n = normalMatrix * normal;
    localNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

// Broad studio reflections on the two faces, narrow strip lights on the bevels.
const fragment = `
  uniform float time, layer, strip;
  uniform bool accent, showGrid;
  varying vec3 p, n, localNormal;
  float band(float x, float width) { return exp(-x*x*width); }
  float grid(vec2 q) {
    vec2 d = abs(fract(q-.5)-.5) / max(fwidth(q),vec2(.001));
    return 1.-smoothstep(.15,1.05,min(d.x,d.y));
  }
  void main() {
    vec3 normal = normalize(n);
    vec3 r = reflect(vec3(0.,0.,-1.),normal);
    float h = p.y*.27 - p.x*.13 + .32*sin(time*.45) + r.y*.6;
    float edge = 1.-abs(localNormal.z);
    float grain = fract(sin(dot(floor(p.xy*vec2(23.,470.)),vec2(23.77,87.41)))*4173.12);
    float face = .49 + .43*band(h-.83,4.) + .32*band(h+.35,7.) - .21*band(h-.18,11.);
    face += .05*(grain-.5) + .07*band(h-1.15,70.);
    float light = .1 + .23*abs(normal.y) + .17*cos(p.x*1.6+p.y+time*.38)
      + .69*band(r.y+.46*r.x+.12,22.) + .75*band(r.z+.34,42.)
      + .56*band(r.x-.37*r.y+.36,54.) + .36*band(h-.76,24.);
    float value = mix(face,light,smoothstep(.002,.04,edge));
    float rim = 1.-smoothstep(.04,.9,edge);
    if (layer > 0.) {
      value *= .42;
      value += .56*band(edge-.22,32.) + .19*band(h-.83,8.);
    }
    vec3 color = mix(vec3(.38,.57,.8),vec3(1.,1.,1.),smoothstep(0.,1.,value))*max(.06,value);
    float copper = band(abs(p.x)-1.82,2.7);
    color += vec3(.64,.19,.035)*copper*(.17+edge*.62);
    if (accent) {
      color = vec3(1.,.22,.028)*(.5+value*.78)
        + vec3(.78,.48,.23)*pow(max(0.,value),3.) + vec3(.26,.088,.01)*rim;
      if (layer > 0.) color *= .56 + .45*band(edge-.2,16.);
    }
    if (layer == 0. && edge < .002) {
      // Fine grooves parallel to the cut, with a short set of registration marks.
      float offset = accent ? p.x-.3622*p.y : abs(p.x)+.917*abs(p.y)-3.96;
      float groove = accent ? offset+.29 : (offset-.41)*.74;
      float width = max(.006,fwidth(groove));
      color *= 1.-.32*band(groove/width,1.6);
      color += .12*band((groove-.016)/width,1.8);
      if (!accent) {
        float along = (abs(p.y)-.917*abs(p.x))*.737;
        float ticks = abs(fract(along*12.)-.5);
        if (along > -.917 && along < -.333 && p.x*p.y < 0. && abs(offset) < .29)
          color *= 1.-.62*(1.-smoothstep(.06,.2,ticks));
      }
    }
    // The strip light returns across the bevels as the five plates close.
    if (strip > -6. && !showGrid) {
      float d = p.x - .36*p.y - strip + .16*r.x;
      float reflection = .22*band(d,1.9) + .52*band(d,32.);
      color += reflection*(.36+edge)*(accent ? vec3(1.,.62,.29) : vec3(.75,.9,1.));
    }
    if (showGrid) {
      vec2 uv = abs(localNormal.z) > .5 ? p.xy : vec2(p.x+p.y*.72,p.z);
      float line = grid(uv*4.);
      color = mix(vec3(.04,.065,.09), accent ? vec3(1.,.49,.24) : vec3(.62,.81,1.),
        max(.15*value + .8*line,band(edge-.24,70.)*.72));
    }
    gl_FragColor = vec4(color,1.);
  }
`;

export function createCodeModel(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha:true, antialias:true, powerPreference:"low-power" });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context:gl, alpha:true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-extent,extent,extent,-extent,.1,30);
  camera.position.z = 10;
  const model = new Group();
  const uniforms = { time:{value:0}, showGrid:{value:false}, strip:{value:-6} };
  const layers = plates.map(() => [] as Mesh[]);
  glyphs.forEach((points,index) => {
    const shape = new Shape();
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
    shape.closePath();
    plates.forEach(({z,depth,bevel},layer) => {
      const geometry = new ExtrudeGeometry(shape, {
        depth, bevelThickness:bevel, bevelSize:bevel, bevelSegments:4,
      });
      geometry.translate(0,0,z-depth/2);
      const material = new ShaderMaterial({
        vertexShader:vertex, fragmentShader:fragment,
        uniforms:{...uniforms, layer:{value:layer}, accent:{value:index===1}},
      });
      const mesh = new Mesh(geometry,material);
      layers[layer].push(mesh);
      model.add(mesh);
    });
  });
  scene.add(model);
  const tilt = { x:0, y:0 };
  let landing: gsap.core.Timeline | undefined;
  // Drive GSAP from the renderer's clock so pausing, scrolling and background
  // tabs also pause the one-off reveal. The first pose matches the SVG exactly.
  function land() {
    landing = gsap.timeline({paused:true})
      .to(tilt, {x:-.12, y:-.21, duration:.32, ease:"sine.inOut"}, 0)
      .to(tilt, {x:0, y:0, duration:.78, ease:"power2.inOut"}, .32)
      .fromTo(uniforms.strip, {value:6}, {value:-6, duration:.84, ease:"sine.inOut"}, .14);
    for (const [index,meshes] of layers.entries()) {
      if (!index) continue;
      const positions = meshes.map(mesh => mesh.position);
      landing.to(positions, {z:-index*.14, duration:.3, ease:"sine.inOut"}, index*.018)
        .to(positions, {z:0, duration:.52, ease:"power2.inOut"}, .31+index*.026);
    }
  }
  let playing = false, inView = true, frame = 0, last = 0, phase = 0, elapsed = 0;
  let px = 0, py = 0, x = 0, y = 0;
  let resume = 0;
  function draw(now: number) {
    const dt = last ? Math.min((now-last)*.001,.05) : 0;
    last = now;
    elapsed += dt;
    if (landing) {
      landing.time(landing.time()+dt);
      if (landing.progress() === 1) {
        landing.kill();
        landing = undefined;
      }
    }
    const ramp = Math.min(1,elapsed / .95);
    const speed = ramp*ramp*(3-2*ramp);
    phase += dt*(.65 + .35*speed);
    const follow = 1-Math.exp(-3.6*dt*speed);
    x += (px - x) * follow;
    y += (py - y) * follow;
    const t = phase*.5;
    model.rotation.set(pose.x + tilt.x + .1*Math.sin(t) + y*.14,
      pose.y + tilt.y + .09*Math.sin(.77*t) + x*.12, pose.z - .065*Math.sin(.8*t));
    model.position.y = .09*Math.sin(1.18*t);
    uniforms.time.value = phase;
    renderer.render(scene,camera);
  }
  function loop(now: number) {
    if (now-last >= 1000/(landing ? 60 : 30) - 1) draw(now);
    frame = requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last = 0;
    if (playing && inView && !document.hidden && !resume) frame = requestAnimationFrame(loop);
  }
  function resize() {
    const dim = Math.min(1152, Math.round(canvas.clientWidth * Math.min(1.65,Math.max(1.2,devicePixelRatio))));
    if (canvas.width === dim && canvas.height === dim) return;
    renderer.setSize(dim,dim,false);
    draw(performance.now());
  }
  function point(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    px = e.clientX/innerWidth*2-1;
    py = e.clientY/innerHeight*2-1;
  }
  function scroll(){
    // Keep the last frame on the compositor while the scroll timeline moves it.
    if (!playing || !inView) return;
    if (!resume) cancelAnimationFrame(frame);
    clearTimeout(resume);
    resume = window.setTimeout(() => { resume = 0; sync(); }, 160);
  }
  const size = new ResizeObserver(resize);
  const visible = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
  size.observe(canvas);
  visible.observe(canvas);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("pointermove",point);
  window.addEventListener("scroll",scroll,{ passive:true });
  resize();
  return {
    land,
    play(value:boolean) {
      if (playing === value) return;
      playing = value;
      sync();
    },
    grid(value:boolean) {
      if (uniforms.showGrid.value === value) return;
      uniforms.showGrid.value = value;
      renderer.render(scene,camera);
    },
    dispose() {
      landing?.kill();
      clearTimeout(resume);
      cancelAnimationFrame(frame);
      size.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("pointermove",point);
      window.removeEventListener("scroll",scroll);
      for (const layer of model.children as Mesh<ExtrudeGeometry, ShaderMaterial>[]) {
        layer.geometry.dispose();
        layer.material.dispose();
      }
      renderer.dispose();
    },
  };
}
