import { spawnSync } from 'node:child_process'

let seed = 247
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const table = Float32Array.from({ length: 65536 }, random)
const { exp, abs, sqrt, floor, min, max, pow, sin, cos, atan2 } = Math
const clamp = x => max(0, min(x, 1))
const mix = (a, b, t) => a + (b - a) * t
const smooth = x => x * x * (3 - 2 * x)
const fade = (a, b, x) => smooth(clamp((x - a) / (b - a)))
const sq = x => x * x
function noise(x, y) {
  const i = floor(x), j = floor(y), k = (i + j * 257) & 65535
  const tx = smooth(x - i), ty = smooth(y - j)
  return mix(mix(table[k], table[(k+1)&65535], tx), mix(table[(k+257)&65535], table[(k+258)&65535], tx), ty)
}
function cloud(x, y) {
  let v = 0, a = 0.49
  for (let i = 0; i < 6; i++) {
    v += a * noise(x, y)
    const u = x * 1.7 - y * 1.24
    y = x * 1.24 + y * 1.7
    x = u
    a *= 0.54
  }
  return v
}
function filaments(u, v) {
  const s = v + 0.018 * noise(u * 4, v * 14) + .004 * noise(u * 20, v * 52)
  const g = noise(u * 2, s * 29) * .45 + noise(u * 7, s * 88) * .32 + noise(u * 15, s * 188) * .23
  return 0.17 + 6.2 * g ** 3 + 2.4 * noise(u * 17, s * 328) ** 8
}

const w = 3072, h = w / 2, radius = w / 11.2
const field = new Float32Array(w * h)
for (let i = 0; i < field.length; i++) {
  const x = (i % w - w / 2) / radius, y = (floor(i / w) - h / 2) / radius
  const r = sqrt(x*x + y*y) + 1e-6, d = r - 1, a = atan2(y, x), ax = abs(x)
  const dust = cloud(x * 3, y * 5)
  const fog = cloud(x * 1.3, y * 2.2 + 3 * dust)
  const edge = fade(-.012, .003, d)
  const top = fade(.15, -.6, y)
  const asym = 1 - .28 * x / r
  const lens = y * (1 - 1 / (r*r))
  const b = sqrt(sq(lens) + sq(x * .155))
  const u = x / (r + .41) + y * .12
  let light = .095 * exp(-abs(y)*1.25 - .21*ax) * pow(fog * 1.92, 3.7)
  light += .26 * exp(-max(0,d)*3.3) * (.48 + dust) * asym
  if (d > -.012 && b < 2.2) {
    const f = filaments(u * 1.7, b)
    const spread = .19 + .19 * top
    const v = b - .16
    const stream = (.44 + top * .76) * exp(-max(v, 0)/spread) * fade(-.155, .01, v)
    light += stream * f * asym * exp(-.32 * d) * (.52 + .95 * dust) * fade(2.2,1.4,b)
    light += 1.22 * exp(-abs(v+.055)*18) * asym * (.55 + .7 * top)
    light += .46 * exp(-abs(v-.14)*60) * f * top
  }
  light *= edge
  light += asym * (2.8 * exp(-abs(d)*195) + .58 * exp(-abs(d)*22) + .15 * exp(-abs(d)*4.1))
  light += .29 * exp(-abs(d+.032)*220)
  // The near side crosses the shadow; the far side bends above and below it.
  const z = y - .047 - .026 * x*x
  const breadth = .038 + ax * .016
  const band = z / breadth
  const density = 1.6 * exp(-ax*.57) * (.88 + .32 * sin(x*1.5-1.4)) + .72 * exp(-sq((ax-1)*1.35))
  if (abs(band) < 14) {
    const lines = filaments(x*.51, band*.087 + 1.32)
    const lit = (.32 + lines * .62) * (.46 + dust)
    light += density * lit * (1.51 * exp(-abs(band)*.81) + .15 * exp(-abs(band)*.32)) * fade(14, 8, abs(band))
    light += density * (2.4 * exp(-abs(band+.44)*7) + .7 * exp(-abs(band-.52)*8))
  }
  light += .48 * exp(-abs(z)*5.6 - .72*ax) * (.24 + dust)
  light += .051 * exp(-abs(z)*1.35) * pow(1.9*dust, 3) * edge
  field[i] = light * (.89 + random()*.22)
}
function star(arr, width, height, x, y, size, power) {
  const extent = Math.ceil(size * 5)
  for (let j = max(0, floor(y)-extent); j <= min(height-1,floor(y)+extent); j++) {
    for (let i = max(0,floor(x)-extent); i <= min(width-1,floor(x)+extent); i++) {
      const t = (sq(x-i)+sq(y-j))/(size*size)
      arr[j*width+i] += power * (exp(-t*1.5)+.082*exp(-t*.13))
    }
  }
}
for (let i=0; i<53000; i++) {
  const x = random()*10-5, f = random()**3
  const y = .047 + .026*x*x + (random()-.5) * (1.7*f+.18)
  if (x*x+y*y < 1 && abs(y)>.115) continue
  star(field,w,h,w/2+x*radius,h/2+y*radius,.33+random()**5*.98,random()**4*2.7)
}
function save(name, width, height, rgb, quality) {
  const res = spawnSync('ffmpeg', ['-v','error','-y','-f','rawvideo','-s',`${width}x${height}`,'-pix_fmt','rgb24','-i','pipe:0','-frames:v','1','-c:v','libwebp','-quality',String(quality),`public/${name}.webp`], {input:rgb})
  if (res.error || res.status) throw res.error || Error(res.stderr.toString())
}
const rgb = Buffer.alloc(field.length*3)
for (let i=0; i<field.length; i++) {
  const x = abs(i%w-w/2)/radius, y = abs(floor(i/w)-h/2)/radius
  const l = field[i] * fade(5.55,3.8,x) * fade(2.78,2,y)
  const grain = (random()-.5) * min(10,l*72)
  rgb[i*3] = max(0,min(255,255*(1-exp(-l*1.18))+grain))
  rgb[i*3+1] = max(0,min(255,255*(1-exp(-l*.75))+grain))
  rgb[i*3+2] = max(0,min(255,255*(1-exp(-l*.43))+grain))
}
save('horizon',w,h,rgb,91)
const n = 1536, stars = new Float32Array(n*n)
for(let i=0;i<4100;i++) {
  const s = random()**8
  star(stars,n,n,n*random(),n*random(),.46+s*1.09, .12+random()*.52+s*.9)
}
const sky = Buffer.alloc(n*n*3)
for(let i=0;i<stars.length;i++) {
  const v = min(255,stars[i]*240)
  sky[i*3]=v; sky[i*3+1]=v*.957; sky[i*3+2]=v*.9
}
save('sky',n,n,sky,83)
