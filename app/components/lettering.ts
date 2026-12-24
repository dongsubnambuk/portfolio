import {
  ExtrudeGeometry, Group, Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { gsap } from "gsap";
import { letters } from "../data/letters";

// Sculpt the same outlines used for the two-dimensional links. The camera's
// orthographic projection lets us align each hit area with its moving type face.
const vertexShader = `
  varying vec3 face;
  varying vec3 point;
  varying vec3 local;
  void main() {
    face = normalize(normalMatrix * normal);
    vec4 p = modelViewMatrix * vec4(position, 1.);
    point = p.xyz;
    local = position;
    gl_Position = projectionMatrix * p;
  }`;

const fragmentShader = `
  uniform float focus;
  uniform float progress;
  uniform float light;
  varying vec3 face;
  varying vec3 point;
  varying vec3 local;
  float strip(float x, float width) {
    return exp(-abs(x) / width);
  }
  void main() {
    vec3 n = normalize(face);
    vec3 r = reflect(normalize(vec3(point.xy * .0016, -1.)), n);
    float u = r.x * .72 + r.y * .48 + point.x * .003 + point.y * .0035 - light;
    float shine = strip(u - .14,.115) + strip(u + .86,.065) + .55 * strip(u - 1.24,.03);
    float edge = pow(1.-max(0.,n.z),2.);
    float front = smoothstep(.78,.94,n.z);
    float warmth = min(1.,focus + progress * .67);
    vec3 metal = mix(vec3(.22,.40,.72),vec3(1.,.35,.10),warmth);
    vec3 pearl = mix(vec3(.80,.90,1.),vec3(1.,.60,.26),warmth);
    float satin = .5 + .5 * sin(point.x * .025 + point.y * .026 + u * 3.);
    vec3 color = mix(metal * .62,pearl,.22 + .61 * satin);
    color = mix(metal * (.12 + .30 * abs(n.y) + .14 * r.x), color,front);
    color += metal * .20 * edge;
    color += (pearl + .2) * shine * (.54 + .36 * front);
    float bevel = smoothstep(.08,.36,n.z) * (1.-smoothstep(.80,.94,n.z));
    color += bevel * (.26 + .55 * max(0.,dot(n,normalize(vec3(-.4,.92,.7))))) * pearl;
    float layer = abs(local.z - 3.5);
    color += (1.-front) * (strip(layer,.30) * .7 + strip(local.z + 7.,.18) * .55) * pearl;
    float grain = fract(sin(dot(floor(gl_FragCoord.xy),vec2(13.13,91.7))) * 31871.);
    color += .026 * (grain-.5);
    color += focus * vec3(.34,.10,.025);
    gl_FragColor = vec4(color,1.);
  }`;

export function mountLetters(host: HTMLElement, paths: SVGPathElement[], initial: number) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha:true, antialias:true, powerPreference:"low-power" });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha:true, antialias:true });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const camera = new OrthographicCamera(-206,206,120,-120,1,900);
  camera.position.z = 500;
  const scene = new Scene();
  const type = new Group();
  scene.add(type);
  const loader = new SVGLoader();
  const blocks = letters.map(d => {
    const [path] = loader.parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="' + d + '"/></svg>').paths;
    const geo = new ExtrudeGeometry(path.toShapes(), {
      depth:18, bevelThickness:1.35, bevelSize:1.1, bevelSegments:5, curveSegments:22,
    });
    geo.translate(0,0,-9);
    const mat = new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: { focus:{value:0}, progress:{value:0}, light:{value:0} },
    });
    const mesh = new Mesh(geo,mat);
    mesh.scale.y = -1;
    mesh.position.set(-175,60,0);
    type.add(mesh);
    return {mesh, focus:0, progress:0, hover:0, drop:0};
  });
  const tilt = {x:0,y:0,opening:0};
  let frame = 0;
  function paint() {
    frame = 0;
    if (document.hidden) return;
    type.rotation.set(-.32 + tilt.y*.13, .27 + tilt.x*.17 + tilt.opening*.24, .115, "YXZ");
    for (const block of blocks) {
      const {mesh, focus, progress, hover, drop} = block;
      mesh.position.z = focus * 21 + hover * 7 + drop;
      mesh.material.uniforms.focus.value = Math.max(focus,hover*.74);
      mesh.material.uniforms.progress.value = progress;
      mesh.material.uniforms.light.value = tilt.x*.22 + tilt.opening;
    }
    renderer.render(scene,camera);
    blocks.forEach(({mesh},i) => {
      const m = mesh.matrixWorld.elements;
      const x = m[12] + m[8]*10 + 175;
      const y = 60 - m[13] - m[9]*10;
      paths[i].setAttribute("transform", `matrix(${m[0]} ${-m[1]} ${m[4]} ${-m[5]} ${x} ${y})`);
    });
  }
  function draw() { if (!frame) frame = requestAnimationFrame(paint); }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,2000/host.clientWidth));
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    draw();
  }
  function select(index:number, instant = false) {
    blocks.forEach((block,i) => {
      const next = {focus: i === index ? 1 : 0, progress:i < index ? 1 : 0};
      if (instant || reduced.matches) Object.assign(block,next);
      else gsap.to(block,{...next,duration:.62,ease:"power3.out",overwrite:"auto",onUpdate:draw});
    });
    draw();
  }
  function highlight(index:number) {
    if (reduced.matches) return;
    blocks.forEach((block,i) => {
      gsap.to(block,{hover:Number(index===i),duration:.28,overwrite:"auto",onUpdate:draw});
    });
  }
  function move(e:PointerEvent) {
    if (e.pointerType !== "mouse" || reduced.matches || document.hidden) return;
    gsap.to(tilt, {x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1,
      ease:"power2.out",duration:.7,overwrite:"auto",onUpdate:draw});
  }
  canvas.setAttribute("aria-hidden","true");
  host.prepend(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  select(initial,true);
  if (!reduced.matches && initial < 0) {
    gsap.from(tilt,{opening:1,duration:1.1,ease:"power3.out",onUpdate:draw});
    gsap.from(blocks,{drop:-48,duration:.74,stagger:.043,ease:"power3.out",onUpdate:draw});
  }
  window.addEventListener("pointermove",move);
  document.addEventListener("visibilitychange",draw);
  return { select, highlight, dispose() {
    observer.disconnect();
    window.removeEventListener("pointermove",move);
    document.removeEventListener("visibilitychange",draw);
    gsap.killTweensOf([...blocks,tilt]);
    cancelAnimationFrame(frame);
    for (const {mesh} of blocks) { mesh.geometry.dispose(); mesh.material.dispose(); }
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }};
}
