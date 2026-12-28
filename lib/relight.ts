/**
 * Relights one photograph in the browser.
 *
 * Each picture was exposed four times: sun, sky, and the candle with its flame leaning
 * left, then right. Because light adds up, the shader can fade the sun down, bring the
 * candle up and rock between the two candle exposures, and every shadow moves correctly.
 */
export interface RelightSource {
  sun: string
  sky: string
  candleA: string
  candleB: string
  /** Leaf shadow lookup (hero) or water mask (boat). */
  aux: string
  gobo?: string
  /** Encoded peak of each exposure, in the order above. */
  scale: [number, number, number, number]
  mode: 'leaves' | 'water'
  /** [u0, v0, uSpan, vSpan] of the leaf shadow projection. */
  gobo4?: [number, number, number, number]
  aspect: number
}

const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`
const FRAG = `precision highp float;varying vec2 uv;
uniform sampler2D tSun,tSky,tA,tB,tAux,tGobo;uniform vec4 uScale,uG;uniform float uDay,uLit,uT,uMode,uAsp,uSway,uFlick,uEx;uniform vec2 uPt;uniform vec3 uRip[6];
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 dec(vec3 c,float s){return c*c*s;}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// The shadow map is a coarse ramp plus a folded fine ramp, so 8-bit images carry smooth positions.
float unfold(float t,float b){float m=2.*floor(t*.5)+1.,r=m+b;
 vec3 c=vec3(m-b,m-2.+b,m+2.-b);if(abs(c.x-t)<abs(r-t))r=c.x;if(abs(c.y-t)<abs(r-t))r=c.y;if(abs(c.z-t)<abs(r-t))r=c.z;return r;}
// Two folds, half a step apart: each covers the other's turning points.
float fine(vec2 p){float t=texture2D(tAux,p).r*20.,b=texture2D(tAux,p+vec2(0.,.33333)).r,c=texture2D(tAux,p+vec2(0.,.66667)).r;
 return mix(unfold(t,b),unfold(t+.5,c)-.5,smoothstep(.2,.4,abs(b-.5)))/20.;}
void main(){vec2 q=uv;float g=1.;
 if(uMode>.5){float m=texture2D(tAux,uv).r;float d=smoothstep(.45,1.,uv.y);
  float w=sin(uv.y*210.*(1.3-d)+uT*1.1+sin(uv.x*9.+uT*.4)*1.6)*.55+sin(uv.y*95.-uT*.7+uv.x*14.)*.45;
  vec2 o=vec2(w*(.0008+.0028*d),w*.001*d);
  for(int i=0;i<6;i++){vec3 r=uRip[i];float a=uT-r.z;if(r.z<0.||a>5.)continue;vec2 e=(uv-r.xy)*vec2(uAsp,2.6);float l=length(e);float f=sin((l-a*.16)*85.)*exp(-pow((l-a*.16)*9.,2.))*exp(-a*.75);o+=normalize(e+1e-4)*f*.010;}
  q=uv+o*m;if(texture2D(tAux,q).r<.4&&m>.5)q=uv+o*.25*m;
 }else{vec2 c0=clamp(uv,.002,.998)*vec2(.5,.33333);vec2 a=vec2(fine(c0),fine(c0+vec2(.5,0.)));
  vec2 c=uG.xy+a*uG.zw;float t=uT*.35;c+=vec2(sin(t+c.y*3.)*.010+sin(t*2.3+c.x*7.)*.004,cos(t*.8+c.x*4.)*.007)+uPt*.018;
  g=.10+.90*texture2D(tGobo,vec2(c.x,1.-c.y)).r;}
 vec3 sun=dec(texture2D(tSun,q).rgb,uScale.x),sky=dec(texture2D(tSky,q).rgb,uScale.y);
 vec3 a=dec(texture2D(tA,q).rgb,uScale.z),b=dec(texture2D(tB,q).rgb,uScale.w);
 float k=.5+.5*uSway;vec3 can=mix(a,b,k)*uFlick;
 vec3 col=(sun*g+sky)*uDay*uEx+(can*.42+sky*vec3(.030,.036,.056))*uLit;
 col=film(col*.62);float l=dot(col,vec3(.2126,.7152,.0722));float s=mix(.97,.90,uLit);col=clamp(l+(col-l)*s,0.,1.);
 col=pow(col,vec3(1./2.2));col+=(h(uv*vec2(1931.,1097.)+fract(uT))-.5)*.022;gl_FragColor=vec4(col,1.);}`

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image()
    i.decoding = 'async'
    i.onload = () => ok(i)
    i.onerror = no
    i.src = src
  })

export class Relight {
  private gl: WebGLRenderingContext
  private u: Record<string, WebGLUniformLocation | null> = {}
  private rip = new Float32Array(18).fill(-1)
  private ri = 0
  private dead = false
  ready = false
  lit = 0
  day = 1
  private flick = 1
  private sway = 0
  private gust = 0
  private pt = [0, 0]
  private ptTo = [0, 0]
  private time = 0

  static async create(canvas: HTMLCanvasElement, src: RelightSource, exposure: number) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl) return null
    const imgs = await Promise.all([src.sun, src.sky, src.candleA, src.candleB, src.aux, src.gobo ?? src.aux].map(loadImage))
    const r = new Relight(gl, src, imgs, exposure)
    return r.ready ? r : null
  }

  private constructor(gl: WebGLRenderingContext, src: RelightSource, imgs: HTMLImageElement[], exposure: number) {
    this.gl = gl
    const sh = (t: number, s: string) => {
      const o = gl.createShader(t)!
      gl.shaderSource(o, s)
      gl.compileShader(o)
      return o
    }
    const pr = gl.createProgram()!
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    ;['uScale', 'uG', 'uDay', 'uLit', 'uT', 'uMode', 'uAsp', 'uSway', 'uFlick', 'uEx', 'uPt', 'uRip'].forEach((n) => (this.u[n] = gl.getUniformLocation(pr, n)))
    ;['tSun', 'tSky', 'tA', 'tB', 'tAux', 'tGobo'].forEach((n, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      const wrap = n === 'tGobo' && src.gobo ? gl.REPEAT : gl.CLAMP_TO_EDGE
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, imgs[i])
      gl.uniform1i(gl.getUniformLocation(pr, n), i)
    })
    gl.uniform4fv(this.u.uScale, src.scale)
    gl.uniform4fv(this.u.uG, src.gobo4 ?? [0, 0, 1, 1])
    gl.uniform1f(this.u.uMode, src.mode === 'water' ? 1 : 0)
    gl.uniform1f(this.u.uAsp, src.aspect)
    gl.uniform1f(this.u.uEx, exposure)
    this.ready = true
  }

  resize(w: number, h: number) {
    const c = this.gl.canvas as HTMLCanvasElement
    if (c.width === w && c.height === h) return
    c.width = w
    c.height = h
    this.gl.viewport(0, 0, w, h)
  }

  /** Pointer position in -1..1. Quick movement disturbs the flame like a draught. */
  pointer(x: number, y: number) {
    this.gust = Math.max(-1, Math.min(1, this.gust + (x - this.ptTo[0]) * 1.6))
    this.ptTo = [x, y]
  }

  ripple(x: number, y: number) {
    this.rip.set([x, y, this.time], this.ri * 3)
    this.ri = (this.ri + 1) % 6
  }

  draw(t: number, dt: number, lit: boolean, still: boolean) {
    if (this.dead) return
    const gl = this.gl
    const s = dt / 1000
    this.time += still ? 0 : s
    const T = this.time
    // The wick catches first; daylight leaves more slowly.
    const e = (v: number, to: number, sec: number) => (still ? to : v + (to - v) * (1 - Math.exp(-s / sec)))
    this.lit = e(this.lit, lit ? 1 : 0, lit ? 0.75 : 0.28)
    this.day = e(this.day, lit ? 0 : 1, lit ? 1.0 : 0.85)
    this.gust *= Math.exp(-s * 1.8)
    this.pt[0] += (this.ptTo[0] - this.pt[0]) * (1 - Math.exp(-s * 1.4))
    this.pt[1] += (this.ptTo[1] - this.pt[1]) * (1 - Math.exp(-s * 1.4))
    this.sway = Math.sin(T * 1.7) * 0.35 + Math.sin(T * 4.3 + 1) * 0.2 + Math.sin(T * 9.1) * 0.08 * (1 + 3 * Math.abs(this.gust)) + this.gust * 0.9
    this.flick = 1 + 0.035 * Math.sin(T * 7.3) + 0.028 * Math.sin(T * 12.7 + 2) + 0.03 * Math.sin(T * 2.1) - 0.18 * Math.abs(this.gust) * (0.6 + 0.4 * Math.sin(T * 23))
    gl.uniform1f(this.u.uDay, this.day)
    gl.uniform1f(this.u.uLit, this.lit)
    gl.uniform1f(this.u.uT, T)
    gl.uniform1f(this.u.uSway, Math.max(-1, Math.min(1, still ? 0 : this.sway)))
    gl.uniform1f(this.u.uFlick, still ? 1 : this.flick)
    gl.uniform2f(this.u.uPt, this.pt[0], this.pt[1])
    gl.uniform3fv(this.u.uRip, this.rip)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  get lean() {
    return this.gust
  }

  dispose() {
    this.dead = true
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
