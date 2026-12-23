import rig from './rig.json'

/**
 * Animates the original artwork. Every pixel of skin, lash and brow comes from
 * the picture itself: lids and brows are warped, irises are moved under the lids.
 */
const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uImg, uEye;
uniform float uL, uTw, uLod, uBlink, uAnnoy, uBreath;
uniform vec2 uGaze;
uniform vec3 uLid[96];
uniform float uTop[96];
uniform vec4 uSpan;
uniform vec3 uIris[2];
const vec4 CROP = vec4(${rig.crop.map((n) => n.toFixed(1)).join(',')});
const float K = ${rig.k.toFixed(1)};
const vec2 ATLAS = vec2(${rig.crop[2] * rig.k + 160}., ${rig.crop[3] * rig.k * 3}.);

vec4 pic(vec2 p){ return textureLod(uImg, vec2((p.x+uL)/uTw, p.y/864.), uLod); }
vec3 eye(vec2 px){ return textureLod(uEye, px/ATLAS, clamp(uLod+1.6, 0., 2.)).rgb; }
float bump(vec2 p, vec2 c, vec2 s){ vec2 d=(p-c)/s; return exp(-.5*dot(d,d)); }

vec2 mood(vec2 p){
  float b0 = (5.5*bump(p,vec2(669.,238.),vec2(17.,13.)) + 2.*bump(p,vec2(640.,228.),vec2(16.,11.))) * (1.-smoothstep(245.,257.,p.y));
  float b1 = 5.5*bump(p,vec2(727.,253.),vec2(14.,12.)) * (1.-smoothstep(262.,275.,p.y));
  float m = 4.6*bump(p,vec2(628.,337.),vec2(12.,11.)) + 3.2*bump(p,vec2(704.,356.),vec2(10.,9.));
  return p - vec2(0., (b0+b1+m)*uAnnoy);
}

void main(){
  vec2 p = vec2(uv.x*uTw-uL, uv.y*864.);
  float body = (1.-smoothstep(430.,640.,p.y)) * smoothstep(330.,430.,p.x) * (1.-smoothstep(880.,980.,p.x));
  p.y += uBreath*body;
  vec4 col = pic(mood(p));
  if (p.x>CROP.x && p.x<CROP.x+CROP.z && p.y>CROP.y+4. && p.y<CROP.y+CROP.w-4.) for (int i=0;i<2;i++){
    vec2 sp = i==0 ? uSpan.xy : uSpan.zw;
    if (p.x<=sp.x || p.x>=sp.y) continue;
    float u = (p.x-sp.x)/(sp.y-sp.x)*47.; int j = int(u), n = min(j+1,47);
    vec3 v = mix(uLid[i*48+j], uLid[i*48+n], fract(u));
    float c = max(uBlink, uAnnoy*.36)*smoothstep(0.,1.,u)*(1.-smoothstep(46.,47.,u));
    float ye = mix(v.y, v.z+.9, c), on = smoothstep(0.,.05,c);
    // the eye itself
    vec2 at = (p-CROP.xy)*K;
    float m = eye(at+vec2(0.,ATLAS.y/3.)).r;
    vec3 ec = eye(at);
    vec2 d = p-uIris[i].xy-uGaze;
    if (max(abs(d.x),abs(d.y))<19.){
      vec2 ia = vec2(CROP.z*K, i==0?0.:170.)+(d+20.)*K;
      ec = mix(ec, eye(ia), eye(ia+vec2(0.,ATLAS.y/3.)).r);
    }
    ec *= mix(1., mix(.6,1.,smoothstep(0.,7.,p.y-ye)), on);
    col.rgb = mix(col.rgb, ec, m);
    // the lid: clean skin, then the original lashes carried down with it
    float top = mix(uTop[i*48+j], uTop[i*48+n], fract(u));
    vec3 skin = eye(at+vec2(0.,ATLAS.y*2./3.));
    float ly = v.y-(ye-p.y)/(1.-.3*c);
    float from = max(v.x, v.y-mix(12.,5.,c));
    float lash = smoothstep(from-2.2, from+.6, ly) * (i==0 ? 1.-smoothstep(41.,44.5,u) : 1.);
    vec3 lid = mix(skin*(1.-.05*smoothstep(top,ye,p.y)*c), pic(vec2(p.x, min(ly, v.y-.3))).rgb, lash);
    float cover = smoothstep(top-2.2, top, p.y)*(1.-smoothstep(ye-.3,ye+.9,p.y))*on;
    col.rgb = mix(col.rgb, lid, cover);
  }
  o = col;
}`

type Opts = { canvas: HTMLCanvasElement; img: HTMLImageElement; wide: boolean; onReady: () => void; onLost: () => void }

export function startFace({ canvas, img, wide, onReady, onLost }: Opts): () => void {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return () => {}
  let raf = 0, dead = false
  const off: (() => void)[] = []
  const on = (t: EventTarget, e: string, f: EventListener, o?: AddEventListenerOptions) => {
    t.addEventListener(e, f, o)
    off.push(() => t.removeEventListener(e, f, o))
  }
  const stop = () => {
    dead = true
    cancelAnimationFrame(raf)
    off.forEach((f) => f())
  }

  const eyes = new Image()
  eyes.src = './eyes.webp'
  Promise.all([eyes.decode(), img.decode()]).then(() => { if (!dead) init() }).catch(() => {})

  function init() {
    const g = gl!
    const sh = (type: number, src: string) => {
      const s = g.createShader(type)!
      g.shaderSource(s, src)
      g.compileShader(s)
      return s
    }
    const pr = g.createProgram()!
    g.attachShader(pr, sh(g.VERTEX_SHADER, VERT))
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG))
    g.linkProgram(pr)
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) {
      console.error(g.getProgramInfoLog(pr))
      return
    }
    g.useProgram(pr)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    const loc = g.getAttribLocation(pr, 'a')
    g.enableVertexAttribArray(loc)
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0)
    const tex = (unit: number, im: HTMLImageElement, premul: boolean) => {
      g.activeTexture(g.TEXTURE0 + unit)
      g.bindTexture(g.TEXTURE_2D, g.createTexture())
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul)
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im)
      g.generateMipmap(g.TEXTURE_2D)
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    }
    tex(0, img, true)
    tex(1, eyes, false)
    const U = (n: string) => g.getUniformLocation(pr, n)
    const [L, W, R] = rig.ext
    const tw = wide ? L + W + R : W
    const left = wide ? L : 0
    g.uniform1i(U('uImg'), 0)
    g.uniform1i(U('uEye'), 1)
    g.uniform1f(U('uL'), left)
    g.uniform1f(U('uTw'), tw)
    g.uniform3fv(U('uLid'), new Float32Array(rig.eyes.flatMap((e) => e.v.flat())))
    g.uniform1fv(U('uTop'), new Float32Array(rig.eyes.flatMap((e) => e.top)))
    g.uniform4f(U('uSpan'), rig.eyes[0].x0, rig.eyes[0].x1, rig.eyes[1].x0, rig.eyes[1].x1)
    g.uniform3fv(U('uIris'), new Float32Array(rig.eyes.flatMap((e) => [e.c[0], e.c[1], e.r])))
    const uLod = U('uLod'), uBlink = U('uBlink'), uAnnoy = U('uAnnoy'), uBreath = U('uBreath'), uGaze = U('uGaze')

    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      const k = Math.min(devicePixelRatio || 1, 2, 3200 / w)
      canvas.width = Math.round(w * k)
      canvas.height = Math.round(h * k)
      g.viewport(0, 0, canvas.width, canvas.height)
      g.uniform1f(uLod, Math.max(0, Math.log2(tw / canvas.width)))
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(canvas)
    off.push(() => ro.disconnect())

    // where she looks
    let tx = 0, ty = 0, x = 0, y = 0, lastMove = -1e9
    on(window, 'pointermove', ((e: PointerEvent) => {
      const b = canvas.getBoundingClientRect()
      const s = b.width / tw
      const dx = (e.clientX - (b.left + (left + 678) * s)) / s
      const dy = (e.clientY - (b.top + 282 * s)) / s
      const d = Math.hypot(dx, dy) || 1
      const r = 1 - Math.exp(-d / 230)
      tx = (dx / d) * r * 6
      ty = (dy / d) * r * 4
      lastMove = performance.now()
    }) as EventListener, { passive: true })

    // scrolling bothers her, then she lets it go
    let bother = 0, annoyed = 0, lastScroll = -1e9
    let sy = scrollY
    on(window, 'scroll', () => {
      if (Math.abs(scrollY - sy) > 2) lastScroll = performance.now()
      sy = scrollY
    }, { passive: true })

    let blinkAt = performance.now() + 1800, again = false
    const blinkCurve = (t: number) => (t < 0 || t > 260 ? 0 : t < 95 ? Math.sin((t / 95) * 1.5708) : 0.5 + 0.5 * Math.cos(((t - 95) / 165) * Math.PI))

    let seen = true, prev = performance.now(), first = true
    const frame = (now: number) => {
      raf = 0
      if (dead) return
      const dt = Math.min(now - prev, 50) / 1000
      prev = now
      if (now - lastMove > 5000) { tx = 0; ty = 0 }
      const e = 1 - Math.exp(-dt * 9)
      x += (tx - x) * e
      y += (ty - y) * e
      bother = now - lastScroll < 900 ? 1 : 0
      annoyed += (bother - annoyed) * (1 - Math.exp(-dt * (bother ? 9 : 2.2)))
      const b = blinkCurve(now - blinkAt)
      if (now - blinkAt > 260) {
        again = !again && Math.random() < 0.15
        blinkAt = now + (again ? 90 : 2400 + Math.random() * 3400)
      }
      const pose = import.meta.env.DEV ? (window as { __pose?: number[] }).__pose : undefined
      g.uniform1f(uBlink, pose?.[0] ?? b)
      g.uniform1f(uAnnoy, pose?.[1] ?? annoyed)
      g.uniform1f(uBreath, pose?.[4] ?? Math.sin(now / 1500) * 0.9)
      g.uniform2f(uGaze, pose?.[2] ?? x, pose?.[3] ?? y)
      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      g.drawArrays(g.TRIANGLES, 0, 3)
      if (first) { first = false; onReady() }
      if (import.meta.env.DEV) canvas.dataset.state = JSON.stringify({ b, annoyed, x, y })
      if (seen && !document.hidden) raf = requestAnimationFrame(frame)
    }
    const wake = () => { if (!raf && !dead && seen && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame) } }
    const io = new IntersectionObserver(([i]) => { seen = i.isIntersecting; wake() })
    io.observe(canvas)
    off.push(() => io.disconnect())
    on(document, 'visibilitychange', wake)
    on(canvas, 'webglcontextlost', (ev) => { ev.preventDefault(); stop(); onLost() })
    wake()
  }
  return stop
}
