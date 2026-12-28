/** Recolours the photographed gift box: real light and shadow, your paper and ribbon. */
const V = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`
const F = `precision highp float;varying vec2 uv;uniform sampler2D tL,tM;uniform float uS;uniform vec3 uBox,uRib,uPot;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 l=texture2D(tL,uv).rgb;l=l*l*uS;vec3 m=texture2D(tM,uv).rgb;float r=clamp(1.-m.r-m.g-m.b,0.,1.);
vec3 a=vec3(r)+m.r*uBox+m.g*uRib+m.b*uPot;vec3 c=film(l*a*.66*.62);float g=dot(c,vec3(.2126,.7152,.0722));c=clamp(g+(c-g)*.97,0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`
export type Rgb = [number, number, number]
export const toLinear = (hex: string): Rgb => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)) as Rgb

export async function createGiftbox(canvas: HTMLCanvasElement, light: string, mask: string, scale: number, w: number, h: number) {
  // Drawn off screen, then copied to a plain canvas: no idle GPU layer while the visitor types.
  const work = document.createElement('canvas')
  const gl = work.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  const out = canvas.getContext('2d')
  if (!gl || !out) return null
  const imgs = await Promise.all(
    [light, mask].map(
      (s) =>
        new Promise<HTMLImageElement>((ok, no) => {
          const i = new Image()
          i.onload = () => ok(i)
          i.onerror = no
          i.src = s
        }),
    ),
  )
  const pr = gl.createProgram()!
  ;([[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]] as const).forEach(([t, s]) => {
    const o = gl.createShader(t)!
    gl.shaderSource(o, s)
    gl.compileShader(o)
    gl.attachShader(pr, o)
  })
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  ;['tL', 'tM'].forEach((n, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, imgs[i])
    gl.uniform1i(gl.getUniformLocation(pr, n), i)
  })
  gl.uniform1f(gl.getUniformLocation(pr, 'uS'), scale)
  canvas.width = work.width = w
  canvas.height = work.height = h
  gl.viewport(0, 0, w, h)
  const u = ['uBox', 'uRib', 'uPot'].map((n) => gl.getUniformLocation(pr, n))
  return (box: Rgb, rib: Rgb, pot: Rgb) => {
    ;[box, rib, pot].forEach((c, i) => gl.uniform3fv(u[i], c))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    out.drawImage(work, 0, 0)
  }
}
