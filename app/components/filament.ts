import {
  DoubleSide, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer
} from "three";

// 타원 단면이 닫힌 곡선을 따라 회전한다. 정점 셰이더에서 접선과 법선을 함께 계산한다.
const vertex = `
  uniform float time;
  varying vec3 vPoint;
  varying vec2 vUV;
  const float TAU = 6.28318530718;

  vec3 spine(float t) {
    return vec3(sin(t) + 2.0*sin(2.0*t), cos(t) - 2.0*cos(2.0*t),
      -1.26*sin(3.0*t) + .24*cos(2.0*t + time*.37));
  }

  vec3 knot(vec2 st) {
    float t = st.x * TAU;
    vec3 c = spine(t);
    vec3 z = normalize(spine(t + .002) - spine(t - .002));
    vec3 x = normalize(cross(z, vec3(0.,0.,1.)));
    vec3 y = cross(z,x);
    float twist = 2.*t + .53*sin(3.*t + time*.35) + .32*time;
    float a = TAU * st.y;
    float radius = .91 + .12*cos(3.*t+.56*time);
    vec2 f = vec2(1.14*cos(a), .57*sin(a)) * radius;
    f = mat2(cos(twist),sin(twist),-sin(twist),cos(twist)) * f;
    return c + x*f.x + y*f.y;
  }

  varying vec3 vNormal;
  varying vec3 vBitangent;
  void main(){
    vec3 p = knot(uv);
    vec3 tangent = knot(uv + vec2(.0005,0.)) - knot(uv - vec2(.0005,0.));
    vec3 side = knot(uv + vec2(0.,.0005)) - knot(uv - vec2(0.,.0005));
    vNormal = normalMatrix * normalize(cross(tangent,side));
    vBitangent = normalMatrix * normalize(side);
    vUV = uv;
    vPoint = (modelViewMatrix * vec4(p,1.)).xyz;
    gl_Position = projectionMatrix * vec4(vPoint,1.);
  }
`;

const fragment = `
  uniform float time;
  varying vec2 vUV;
  varying vec3 vPoint;
  varying vec3 vNormal;
  varying vec3 vBitangent;

  float beam(float x, float k) { return exp(-x*x*k); }
  float wrap(float f) { return abs(fract(f+.5)-.5); }

  void main(){
    vec3 n = normalize(vNormal);
    if(n.z<0.) n = -n;
    float t = vUV.x * 6.2831853;
    float u = vUV.y + .03*sin(3.*t + .43*time) + .018*sin(4.*t-time*.35);
    float ribs = 112.*u;
    float aa = 1.-smoothstep(.28,1.1,fwidth(ribs));
    float strand = fract(ribs)-.5;
    float grain = fract(sin(mod(floor(ribs),112.) * 34.67)*258.3);
    vec3 wire = normalize(n + normalize(vBitangent)*strand*.53*aa);
    vec3 r = reflect(vec3(0.,0.,-1.),wire);
    float edge = pow(1.-abs(n.z),2.);
    float light = .07 + .42*beam(r.x*.72+r.y*.65-.41,8.) +
      .84*beam(r.x*.84+r.y*.41-.12,95.) + .44*beam(r.x-.57*r.y+.88,42.);
    light += .37*beam(r.y-.19,52.) + .55*beam(r.z+.63,55.) + edge*.47;
    float depth = smoothstep(-2.3,1.6,vPoint.z+10.);
    light *= mix(.29,1.04,depth) * (.81 + .19*cos(2.*t+.5));
    float textureLight = mix(.83, (.72+grain*.47) * (1.-.83*smoothstep(.24,.5,abs(strand))),aa);
    vec3 silver = mix(vec3(.28,.39,.52),vec3(.89,.94,1.),smoothstep(.15,1.15,light));
    vec3 col = silver * light * textureLight + vec3(.022,.028,.042);
    col += vec3(.14,.32,.55) * beam(r.x+r.y*.33+.36,19.) * textureLight * depth;
    float highlight = beam(wrap(vUV.x-time*.05),106.);
    float distanceToTrace = min(wrap(u-.17),wrap(u-.67));
    float copper = beam(distanceToTrace,57000.) + .35*beam(distanceToTrace-.012,88000.);
    col += vec3(1.,.49,.19) * (copper*(.64+highlight*1.6) + highlight*beam(distanceToTrace,940.)*.64);
    col += vec3(.93,.96,1.) * highlight * copper * .72;
    gl_FragColor = vec4(col, 1.);
  }
`;

export function createFilament(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha:true, antialias:true, powerPreference:"low-power" });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context:gl, alpha:true, antialias:true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-4.22,4.22,4.22,-4.22,.1,30);
  camera.position.z = 10;
  const geometry = new PlaneGeometry(1,1,480,128);
  const material = new ShaderMaterial({
    vertexShader:vertex, fragmentShader:fragment,
    uniforms:{ time:{ value:0 } }, side:DoubleSide,
  });
  const mesh = new Mesh(geometry,material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  let playing = false, inView = true, frame = 0, last = 0, phase = 0;
  let px = 0, py = 0, x = 0, y = 0, progress = 0;
  function draw(now: number) {
    const dt = last ? Math.min((now-last)*.001,.05) : 0;
    last = now;
    phase += dt;
    x += (px - x) * (1-Math.exp(-5*dt));
    y += (py - y) * (1-Math.exp(-5*dt));
    const pulse = phase*.3;
    mesh.rotation.set(-.18+.17*Math.sin(pulse) + y*.38, .18+.25*Math.sin(pulse*.66) + x*.49 + progress*1.15,
      .48+.13*Math.sin(pulse*.75) + progress*.75);
    mesh.position.set(.04,.13,0);
    material.uniforms.time.value = phase;
    renderer.render(scene,camera);
  }
  function loop(now: number) {
    if (now-last >= 1000/45) draw(now);
    frame = requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last = 0;
    if (playing && inView && !document.hidden) frame = requestAnimationFrame(loop);
  }
  function resize() {
    const dim = Math.min(1640, Math.round(canvas.clientWidth * Math.min(2,Math.max(1.4,devicePixelRatio))));
    renderer.setSize(dim,dim,false);
    draw(performance.now());
  }
  function point(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    px = e.clientX/innerWidth*2-1;
    py = e.clientY/innerHeight*2-1;
  }
  function scroll(){
    progress = Math.min(1,Math.max(0,scrollY / innerHeight));
  }
  const size = new ResizeObserver(resize);
  const visible = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
  size.observe(canvas);
  visible.observe(canvas);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("pointermove",point);
  window.addEventListener("scroll",scroll,{ passive:true });
  scroll();
  resize();
  return {
    play(value:boolean) { playing = value; sync(); },
    dispose() {
      cancelAnimationFrame(frame);
      size.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("pointermove",point);
      window.removeEventListener("scroll",scroll);
      material.dispose();
      geometry.dispose();
      renderer.dispose();
    },
  };
}
