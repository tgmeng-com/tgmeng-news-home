const topics = [
  '流星雨最佳观测时间', '人形机器人跑半马', '中国空间站太空课堂', '开源大模型新进展',
  '高铁窗外的中国', '城市夜跑路线', '深海探测新发现', '国产动画电影票房',
  '年轻人爱上逛博物馆', '银河系中心的黑洞', '无人机灯光秀', '量子计算研究进展',
  '大熊猫的日常', '世界人工智能大会', '火星探测器传回影像', '国乒精彩瞬间',
  '新能源汽车续航实测', '故宫初雪', '天文摄影大赏', '一起来看极光', '从太空看地球',
  '珠峰上的日出', '月球背面的秘密', '航天员出舱活动', '科技改变生活',
  '冬日旅行目的地', '非遗里的中国', '年度热门游戏', '中国天眼发现新脉冲星', '跨年音乐会'
]

const rows = 48
function headlineAtlas(names: string[]) {
  const sprite = document.createElement('canvas')
  sprite.width = 2048
  sprite.height = rows * 42
  const ctx = sprite.getContext('2d')!
  ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textBaseline = 'middle'
  for (let row = 0; row < rows; row++) {
    let x = 0
    const y = row * 42 + 21
    for (let i = 0; x < sprite.width; i++) {
      const name = names[(row * 7 + i * 13 + Math.floor(row / 3)) % names.length]!
      const text = Array.from(name).slice(0, 26).join('')
      const width = ctx.measureText(text).width
      if (x + width > sprite.width && x > sprite.width * .83) break
      ctx.fillStyle = '#aaa'
      ctx.fillText('#', x, y)
      ctx.fillStyle = '#fff'
      ctx.fillText(text, x + 25, y)
      x += width + 68
    }
  }
  return sprite
}

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  uv = vec2(p.x, 1.-p.y);
  gl_Position = vec4(2.*p-1.,0.,1.);
}`
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D noiseMap, titles;
uniform vec2 size;
uniform float time, tilt, radius, angle, density;
out vec4 color;
float noiseAt(vec2 p) { return textureLod(noiseMap,p/256.,0.).r; }

// A single rotating coordinate field wraps from the rear arc onto the near disk.
float plasma(float phase, float d, float px) {
  vec2 uvw = vec2(phase*40.743665,d);
  float swirl = noiseAt(uvw*vec2(.0625,.081))-.5;
  float wake = noiseAt(uvw*vec2(.25,.218)+swirl*1.9)-.5;
  uvw.y += (swirl*5.+wake*2.2)*(1.+.018*abs(d));
  float body = noiseAt(uvw*vec2(.125,.43));
  float fibre = noiseAt(uvw*vec2(.5,1.25));
  float dust = noiseAt(uvw*vec2(2.,2.13));
  float value = body*.36+fibre*.45+mix(dust,.5,smoothstep(.5,1.4,px))*.19;
  return pow(max(.0,value+.19*swirl+.1*wake),3.8)*4.2;
}
float disk(vec2 p, float px) {
  float r = length(p), side = abs(p.x);
  if (side>390. || p.y>64. || p.y< -205.) return 0.;
  float orbitalTime = time*.74;
  float theta = atan(-p.y,-p.x+.0001);
  float a = r-100., b = -p.y;
  float join = max(0.,1.-abs(a-b)/64.);
  float d = min(a,b)-16.*join*join;
  float back = 0.;
  if (d> -8. && d<88.) {
    // Rear arc runs clockwise so the top, wings and front band close one circulation loop.
    float arc = theta-orbitalTime+.007*d+.006*sign(p.x)*max(side-120.,0.);
    float gas = plasma(arc,d,px);
    float envelope = exp(-abs(d-10.)*.064)*smoothstep(-3.,4.,d);
    float knot = noiseAt(vec2(arc*5.09296,3.));
    back = (.11+gas*1.65)*envelope*(.42+knot);
    back += (.13+.64*gas)*exp(-abs(d-1.5)*.65);
    back += (.18+.74*knot)*exp(-abs(d)/max(.42,px*.58));
    back += gas*.14*exp(-abs(d-25.)*.04);
    back *= 1.-smoothstep(126.,365.,side);
  }
  float nearY = p.y-9.+.00054*p.x*p.x;
  float spread = 1.+.006*side;
  float line = nearY/spread;
  float front = 0.;
  if (abs(line)<36.) {
    float orbit = atan(max(1.,10.-line*.2),-p.x*.088)+orbitalTime;
    float gas = plasma(orbit+.004*p.x,line,px);
    front = (.19+gas*.84)*exp(-abs(line)*.16);
    front += (.46+.52*gas)*exp(-abs(nearY)/max(.54,px*.75));
    front *= 1.-smoothstep(105.,310.,side);
  }
  return (back+front)*(1.-.24*p.x/180.);
}
// One continuous news sheet sweeping in from the right and converging at the horizon.
// A single lookup keeps the funnel and the ring one surface, with no second text layer.
float headlines(vec2 p,float px) {
  vec2 q = mat2(.707107,-.707107,.707107,.707107)*p + vec2(105.,-100.);
  float x = q.x;
  if (x<0.5) return 0.;
  float halfSpan = x*(.335+.0018*x+.0000045*x*x);
  float linear = x*(.32+.00058*x);
  float bend = halfSpan-linear;
  float dy = q.y+.15*x-tilt*x*.06;
  float z = clamp(dy/halfSpan,-1.42,1.);
  for (int i=0; i<5; ++i) {
    z -= (z*(linear+bend*z*z)-dy)/(linear+3.*bend*z*z);
    z = clamp(z,-1.42,1.);
  }
  if (z<=-1.42 || z>=1.) return 0.;
  float v = (z+1.42)*density/2.42;
  float row = floor(v);
  float seed = fract(sin(row*126.17+1.)*1871.25);
  float u = .58*log(x+12.)+time*(.037+.029*seed)+seed;
  float height = 2.42*(linear+3.*bend*z*z)/density;
  float lod = clamp(log2(31.*px/height),0.,4.5);
  float glyph = textureLod(titles,vec2(u,v/${rows}. ),lod).r;
  float pulse = pow(.5+.5*cos(30.*u+row*17.),14.);
  float edge = smoothstep(-1.42,-.42,z)*(1.-smoothstep(.35,1.,z));
  return glyph*edge*smoothstep(0.,22.,x)*(.55+.42*seed+.23*pulse)*(1.+.29*lod);
}
void main() {
  vec2 p = (uv-.5)*size/radius;
  float c = cos(angle), s = sin(angle);
  p = mat2(c,-s,s,c)*p;
  float px = max(.12,length(dFdx(p)));
  float shadow = (1.-smoothstep(98.,103.,length(p)))*(1.-smoothstep(2.,12.,p.y));
  float light = disk(p,px) + headlines(p,px)*(1.-shadow);
  light = 1.-exp(-light*1.55);
  color = vec4(vec3(light),max(shadow,light));
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || 'Shader')
  return shader
}

export function gravity(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = compile(gl, type, code)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'WebGL')
  gl.useProgram(program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const noise = new Uint8Array(256*256)
  let state = 247
  for (let i=0; i<noise.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    noise[i] = state >>> 24
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noise)
  gl.activeTexture(gl.TEXTURE1)
  const atlas = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, atlas)
  gl.uniform1i(uniform('titles'), 1)
  function setTitles(names: string[]) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, headlineAtlas(names))
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  setTitles(topics)
  const t = uniform('time'), tilt = uniform('tilt')
  const angle = uniform('angle'), radius = uniform('radius')
  let scale = 0
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!
    const portrait = w < h
    const ratio = Math.min(devicePixelRatio, 2.5, Math.sqrt(4200000/(w*h)))
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniform('size'), w, h)
    gl.uniform1f(uniform('density'), portrait ? 36 : rows)
    scale = portrait ? w/820 : Math.min(w/960,h/520)
  }
  resize()
  return {
    resize, setTitles,
    draw(time: number, y: number, rotation: number, zoom: number) {
      gl.uniform1f(t, time)
      gl.uniform1f(tilt, y)
      gl.uniform1f(radius, scale*zoom)
      gl.uniform1f(angle, rotation*Math.PI/180)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteTexture(texture)
      gl.deleteTexture(atlas)
      gl.deleteProgram(program)
    }
  }
}
