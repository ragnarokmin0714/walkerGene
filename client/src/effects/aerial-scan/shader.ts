/** 一塊街區最多再切幾刀 */
const CUTS = 6
/** 同時追蹤的船 */
const BOATS = 3

/**
 * 夜視空拍的城市，全部即時算出來：大格線是運河，格子裡反覆對半切成一棟一棟的房子，
 * 屋頂兩面受光不同，房子在巷子和水面上投下影子。長度單位是 CSS 像素。
 */
export const FRAGMENT = `precision highp float;
uniform vec2 size;
uniform float ratio;
uniform float time;
uniform float seed;
uniform float zoom;
uniform float boats;

const float CELL = 250.;
const float ANGLE = .52;

float hash(vec2 p) {
  p = fract(p * vec2(127.13, 311.71) + seed * .137);
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec2 turn(vec2 p, float a) {
  return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
}

/* 運河不是直的 */
float bend(float y) {
  return 26. * sin(y * .0061 + seed) + 8. * sin(y * .019 + seed * 2.3);
}

/* 第 k 條運河的位置與半寬；每三條有一條特別寬 */
float canal(float k, float axis) {
  return (k + .46 * (hash(vec2(k, axis)) - .5)) * CELL;
}

float halfWidth(float k, float axis) {
  return hash(vec2(k, axis + 5.)) < .34 ? 15. : 5.;
}

float cellOf(float x, float axis) {
  float k = floor(x / CELL);
  if (x < canal(k, axis)) k -= 1.;
  if (x > canal(k + 1., axis)) k += 1.;
  return k;
}

struct Lot { vec2 low; vec2 high; float id; };

/* 這一點落在哪一棟：先找到街區，再一刀一刀切小，刀口留下巷子 */
Lot lotAt(vec2 q) {
  float kx = cellOf(q.x, 1.), ky = cellOf(q.y, 2.);
  vec2 low = vec2(canal(kx, 1.) + halfWidth(kx, 1.), canal(ky, 2.) + halfWidth(ky, 2.));
  vec2 high = vec2(canal(kx + 1., 1.) - halfWidth(kx + 1., 1.), canal(ky + 1., 2.) - halfWidth(ky + 1., 2.));
  float id = hash(vec2(kx, ky) + 17.);

  for (int i = 0; i < ${CUTS}; i++) {
    float n = float(i);
    vec2 span = high - low;
    float longer = max(span.x, span.y);
    if (longer < 24. || (longer < 78. && hash(vec2(id, n + .5)) < .26)) break;

    float cut = mix(.33, .67, hash(vec2(id, n + 9.)));
    float lane = i < 2 ? 2.4 : hash(vec2(id, n + 4.)) < .4 ? 1.1 : 0.;
    if (span.x > span.y) {
      float at = low.x + span.x * cut;
      if (q.x < at) { high.x = at - lane; id = hash(vec2(id, 1.3)); }
      else { low.x = at + lane; id = hash(vec2(id, 2.7)); }
    } else {
      float at = low.y + span.y * cut;
      if (q.y < at) { high.y = at - lane; id = hash(vec2(id, 3.1)); }
      else { low.y = at + lane; id = hash(vec2(id, 4.9)); }
    }
  }

  return Lot(low, high, id);
}

float inside(vec2 q, Lot lot) {
  vec2 d = min(q - lot.low, lot.high - q);
  return min(d.x, d.y);
}

float roof(vec2 q, Lot lot, float edge) {
  vec2 span = lot.high - lot.low, r = (q - lot.low) / span - .5;
  float kind = hash(vec2(lot.id, 21.));
  float tone = .3 + .5 * hash(vec2(lot.id, 22.));

  // 庭院：一團一團的樹
  if (kind < .1) return .14 + .75 * smoothstep(.42, .8, noise(q * .21)) * noise(q * .9);

  // 平屋頂：一圈女兒牆，上面有水塔
  if (kind < .34) {
    vec2 box = abs(fract(q / 17. + lot.id) - .5);
    float tank = step(max(box.x, box.y), .13) * step(.62, hash(floor(q / 17. + lot.id) + 3.));
    return tone * .85 + .4 * smoothstep(2.2, 1., edge) + .5 * tank;
  }

  // 斜屋頂：屋脊沿著長邊，兩面一亮一暗
  float side = span.x > span.y ? r.y : -r.x;
  float along = span.x > span.y ? q.x : q.y;
  float narrow = min(span.x, span.y);
  tone *= side > 0. ? 1.25 : .62;
  tone += .06 * sin(along * 1.9);
  tone += .4 * smoothstep(1.1, .2, abs(side) * narrow);

  // 天井
  if (narrow > 44. && edge > narrow * .3) return .05 + .12 * noise(q * .3);

  return tone;
}

float ground(vec2 q, float edge) {
  float kx = cellOf(q.x, 1.), ky = cellOf(q.y, 2.);
  float bank = min(
    min(q.x - canal(kx, 1.) - halfWidth(kx, 1.), canal(kx + 1., 1.) - halfWidth(kx + 1., 1.) - q.x),
    min(q.y - canal(ky, 2.) - halfWidth(ky, 2.), canal(ky + 1., 2.) - halfWidth(ky + 1., 2.) - q.y));

  // 水面幾乎全黑，岸邊停著小船
  if (bank < 0.) {
    vec2 slot = floor(q / vec2(9., 9.));
    return .02 + .05 * noise(q * vec2(.16, .4)) + .4 * step(-3.4, bank) * step(.8, hash(slot));
  }

  return .15 + .1 * noise(q * .4);
}

float city(vec2 q) {
  Lot lot = lotAt(q);
  float edge = inside(q, lot);
  float tone;

  if (edge > 0.) {
    tone = roof(q, lot, edge) + .26 * smoothstep(1.3, .3, edge);
  } else {
    tone = ground(q, edge);
    // 影子落在右下方；越高的房子影子越長
    for (int i = 1; i < 4; i++) {
      vec2 back = q - vec2(-3.2, 3.2) * float(i);
      Lot other = lotAt(back);
      if (inside(back, other) > 0. && hash(vec2(other.id, 31.)) * 3.4 > float(i)) tone *= .45;
    }
  }

  return tone * (.62 + .7 * noise(q * .013 + 40.));
}

vec3 night(float v) {
  vec3 c = mix(vec3(.004, .02, .011), vec3(.02, .4, .15), smoothstep(0., .72, v));
  return c + vec3(.2, .58, .27) * smoothstep(.62, 1.35, v);
}

/* 方框的四個角，加上往左右延伸到畫面邊緣的細線 */
float marker(vec2 d, float reach) {
  vec2 a = abs(d);
  float frame = step(max(a.x, a.y), reach) * step(reach - 1.6, max(a.x, a.y)) * step(reach * .45, min(a.x, a.y));
  float cross = step(a.y, .5) * step(reach + 5., a.x) + step(a.x, .5) * step(reach + 5., a.y);
  return frame + .3 * cross;
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * size) / ratio;
  vec2 view = size / ratio;
  vec2 camera = vec2(700., 300.) + vec2(3.1, 5.3) * time;
  vec2 q = turn(p / zoom, ANGLE) + camera;
  q.x -= bend(q.y);

  float v = city(q);

  // 夜視鏡的雜訊，以及一道由上往下的掃描
  float frame = floor(time * 14.);
  v *= .7 + .6 * hash(floor(gl_FragCoord.xy) + mod(frame, 61.) * 7.);
  float sweep = p.y / view.y + .62 - fract(1. - time * .07) * 1.24;
  v *= 1. + .55 * exp(-pow(sweep * 26., 2.)) + .16 * smoothstep(.22, 0., sweep) * step(0., sweep);

  vec3 color = night(v);
  float base = floor(camera.x / CELL);

  for (int i = 0; i < ${BOATS}; i++) {
    float n = float(i);
    if (n >= boats) break;

    // 船沿著運河走，離開畫面就從另一頭回來
    float k = base + n - 1.;
    float length = view.y / zoom + 70.;
    float speed = (n - 1. < 0. ? -1. : 1.) * (15. + 6. * n);
    float y = camera.y + mod(n * 170. + 90. + time * speed, length) - .5 * length;
    vec2 at = turn(vec2(canal(k, 1.) + bend(y), y) - camera, -ANGLE) * zoom;
    vec2 d = p - at, along = turn(d, ANGLE);
    float wake = exp(-dot(along * vec2(.34, .12), along * vec2(.34, .12)));

    color += vec3(.5, 1., .6) * wake;
    color = mix(color, vec3(.89, .88, .49), min(1., marker(floor(d + .5), 17.)));
  }

  gl_FragColor = vec4(color, 1);
}`
