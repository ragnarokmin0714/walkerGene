/** 模型的每一塊都可以整塊抬高（lift），或只露出某個高度以下的部分（reveal），看起來像從地面長出來 */
const RISE = 'uniform mat4 view; uniform float lift, reveal;'

/** 材質從西南往東北掃過去：0 還是白模，1 是完成的樣子 */
const REAL = 'smoothstep(0., 2.5, sweep - (place.x + .55 * place.z + .12 * place.y))'

export const FACE_VERTEX = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 facing;
layout(location = 2) in vec4 paint;
${RISE}
out vec3 place, outward, tint;
flat out int material;

void main() {
  vec3 p = position;
  p.z = min(p.z, reveal) + lift;
  place = p;
  outward = facing;
  tint = paint.rgb;
  material = int(paint.a + .5);
  gl_Position = view * vec4(p, 1.);
}`

/** 陰影：四個取樣點平均，邊緣才不會一格一格的 */
const SHADOW = `
float lit(vec3 at, float spread, float slack) {
  vec3 s = (sunView * vec4(at, 1.)).xyz * .5 + .5;
  if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1. || s.z > 1.) return 1.;

  float total = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 nudge = (vec2(i & 1, i >> 1) - .5) * spread;
    total += texture(shadow, vec3(s.xy + nudge, s.z - slack));
  }
  return total * .25;
}`

/** 外牆板、屋瓦、石材、木板都是算出來的，不用貼圖；編號和 MATERIAL 一致 */
const MATERIALS = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

/* 在每個整數位置畫一條線，w 是半寬；細到畫不出來時淡成平均的深淺，遠看才不會閃 */
float line(float x, float w) {
  float f = fwidth(x), d = abs(fract(x + .5) - .5);
  return mix(1. - smoothstep(w, w + f, d), 2. * w, smoothstep(.25, .7, f));
}

vec3 batten(vec2 q) {
  float l = line(q.x / 1.35, .045);
  return vec3(.90, .90, .885) * (1. - .26 * l) * (1. - .10 * line(q.x / 1.35 + .075, .03));
}

vec3 lap(vec2 q) {
  float v = q.y / .62, f = fract(v), fine = 1. - smoothstep(.2, .6, fwidth(v));
  return vec3(.89, .89, .875) * (1. - fine * (.20 * (1. - smoothstep(0., .16, f)) - .03 * f));
}

vec3 shingle(vec2 q) {
  vec2 r = vec2(q.x, place.z * 1.72);
  float row = floor(r.y / .5), x = r.x / .95 + hash(vec2(row, 7.)) * 3.;
  float id = hash(vec2(floor(x), row)), patchy = noise(r * .35);
  vec3 c = mix(vec3(.13, .14, .18), vec3(.31, .31, .355), id * .75 + .25 * patchy);
  c = mix(c, vec3(.29, .245, .225), .35 * step(.72, hash(vec2(row * 3.1, floor(x) * 1.7))));
  return c * (1. - .35 * line(r.y / .5, .07)) * (1. - .18 * line(x, .035));
}

vec3 stone(vec2 q) {
  float row = floor(q.y / .52), w = 1.1 + .9 * hash(vec2(row, 3.)), x = q.x / w + hash(vec2(row, 9.)) * 4.;
  float id = hash(vec2(floor(x), row)), pale = hash(vec2(row, floor(x) * 2.3));
  vec3 c = mix(vec3(.58, .49, .37), vec3(.33, .27, .21), id);
  c = mix(c, vec3(.60, .58, .54), .7 * step(.62, pale));
  c *= .85 + .3 * noise(q * 7.);
  return mix(c, vec3(.20, .18, .16), max(line(q.y / .52, .06), line(x, .045)) * .85);
}

vec3 wood(vec2 r) {
  float plank = floor(r.y / .66), grain = noise(vec2(r.x * .7 + plank * 9., r.y * 16.));
  vec3 c = vec3(.52, .215, .085) * (.72 + .35 * hash(vec2(plank, 2.)) + .32 * grain) * (tint.x + .08);
  return c * (1. - .3 * line(r.y / .66, .03));
}

vec3 shake(vec2 q) {
  float row = floor(q.y / .62), x = q.x / .55 + hash(vec2(row, 1.)) * 2.;
  vec3 c = vec3(.52, .24, .11) * (.62 + .6 * hash(vec2(floor(x), row)));
  return c * (1. - .35 * line(q.y / .62, .07)) * (1. - .25 * line(x, .05));
}

vec3 finish(vec2 q) {
  if (material == 1) return batten(q);
  if (material == 2) return lap(q);
  if (material == 3) return shingle(q);
  if (material == 4) return stone(q);
  if (material == 5) return wood(q);
  if (material == 10) return wood(q.yx);
  if (material == 6) return shake(q);
  if (material == 7) return vec3(.93, .93, .92);
  if (material == 8) return vec3(.045, .048, .055);
  if (material == 9) return vec3(.60, .60, .59) * (.94 + .1 * noise(q * 3.) + .05 * noise(place.xy * 2.));
  return tint;
}`

export const FACE_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 place, outward, tint;
flat in int material;
uniform vec3 sun, eye;
uniform float sweep, day, glow;
uniform vec4 lamps[16];
uniform sampler2DShadow shadow;
uniform mat4 sunView;
out vec4 color;
${SHADOW}
${MATERIALS}

/* 室內燈只照房間，戶外燈只照外牆；強度小於 0 的是戶外燈 */
vec3 lamplight(vec3 n) {
  vec3 total = vec3(0.);
  for (int i = 0; i < 16; i++) {
    float power = lamps[i].w;
    if (power == 0.) continue;

    bool isOutdoor = power < 0.;
    if (isOutdoor == (material == 0)) continue;

    vec3 to = lamps[i].xyz - place;
    float r = dot(to, to), facing = max(dot(normalize(to), n), 0.);
    float fall = isOutdoor ? 1.6 / (1. + r * .30) : 26. / (26. + r * 1.6) * (1. - smoothstep(60., 520., r));
    total += abs(power) * fall * (isOutdoor ? .35 + .65 * facing : .55 + .45 * facing) * vec3(1., .80, .52);
  }
  return total;
}

vec4 glass(vec3 n, float real) {
  vec3 v = normalize(place - eye), r = reflect(v, n);
  float edge = pow(1. - abs(dot(v, n)), 3.);
  vec3 sky = mix(vec3(.20, .24, .30), vec3(.66, .74, .84), smoothstep(-.1, .7, r.z));
  float alpha = mix(.62, .34 + .4 * edge, real) * mix(1., .38, glow * real);
  return vec4(mix(vec3(.60, .64, .68), sky, real) * mix(1., day, real), alpha);
}

void main() {
  vec3 n = normalize(outward);
  float real = ${REAL};
  if (material == 11) {
    color = glass(n, real);
    return;
  }

  vec2 q = vec2(abs(n.x) > abs(n.y) ? place.y : place.x, place.z);
  vec3 base = material != 0 && real > 0. ? mix(tint, finish(q), real) : tint;
  float direct = max(dot(n, sun), 0.) * lit(place + n * .12, .0011, .0012);
  float ambient = .60 + .10 * n.z + .05 * (-n.y) - .03 * n.x;
  vec3 light = vec3(ambient) * vec3(.97, .99, 1.03) + vec3(1., .985, .95) * .36 * direct;
  vec3 result = base * light, warm = lamplight(n);

  if (material == 0) {
    vec3 room = base * (light * .40 + warm * 2.6);
    room /= 1. + max(max(room.r, room.g), room.b) * .18;
    room /= max(1., max(max(room.r, room.g), room.b) * 1.04);
    result = mix(result, room, glow * real);
  } else {
    result = result * mix(1., 1.16, real) * mix(1., day, real * glow) + base * warm * .9 * real;
  }
  color = vec4(result, 1.);
}`

export const EDGE_VERTEX = `#version 300 es
layout(location = 0) in vec3 position;
${RISE}
out vec3 place;

void main() {
  vec3 p = position;
  p.z = min(p.z, reveal) + lift;
  place = p;
  gl_Position = view * vec4(p, 1.);
  gl_Position.z -= .00025 * gl_Position.w;
}`

export const EDGE_FRAGMENT = `#version 300 es
precision highp float;
in vec3 place;
uniform float sweep;
out vec4 color;

void main() { color = vec4(.16, .17, .2, .62 * mix(1., .38, ${REAL})); }`

/** 從太陽看過去的深度，之後用來判斷哪裡有陰影 */
export const DEPTH_VERTEX = `#version 300 es
layout(location = 0) in vec3 position;
${RISE}

void main() {
  vec3 p = position;
  p.z = min(p.z, reveal) + lift;
  gl_Position = view * vec4(p, 1.);
}`

export const DEPTH_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`

/** 圖紙：平放在地上，或立起來靠到牆上 */
export const SHEET_VERTEX = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec2 corner;
uniform mat4 view;
out vec3 place;
out vec2 spot;

void main() {
  place = position;
  spot = corner;
  gl_Position = view * vec4(position, 1.);
}`

/** gloom 是地上的影子有多深；0 表示半透明、不受影子影響 */
export const SHEET_FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 place;
in vec2 spot;
uniform sampler2D sheet;
uniform sampler2DShadow shadow;
uniform mat4 sunView;
uniform float alpha, gloom;
uniform vec3 paper;
out vec4 color;
${SHADOW}

void main() {
  vec4 ink = texture(sheet, spot);
  if (gloom > 0.) {
    float shade = mix(1. - .62 * gloom, 1., lit(place, .002, .001));
    color = vec4(mix(paper, ink.rgb, alpha) * shade, 1.);
  } else {
    color = ink * alpha;
  }
}`
