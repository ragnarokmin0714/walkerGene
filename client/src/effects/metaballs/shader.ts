export const MAX_BALLS = 8

/**
 * 光線步進的融球。表面由大小不一的顆粒組成，靠近時互相吸附，沒有打到的地方留一圈光暈。
 *
 * b：球心與半徑；w：0 用主色、1 用暖色；t：秒數；a：畫面比例；hot：主色
 */
export const fragmentShader = (count: number): string => `precision highp float;
varying vec2 v;
uniform vec4 b[${MAX_BALLS}];
uniform float w[${MAX_BALLS}];
uniform float t;
uniform vec2 a;
uniform vec3 hot;

float h1(vec3 p) {
  p = fract(p * .3183 + vec3(.71, .113, .419));
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

vec3 h3(vec3 p) { return vec3(h1(p), h1(p + 7.7), h1(p + 19.3)); }

/* 平滑聯集的距離場；m.xyz 是最近那顆球的局部座標，m.w 是混色比例 */
float field(vec3 p, out vec4 m) {
  float d = 1e3, nk = 1e3;
  vec3 nq = vec3(0.);
  m = vec4(0.);
  for (int i = 0; i < ${count}; i++) {
    vec3 q = p - b[i].xyz;
    float k = length(q) - b[i].w;
    if (k < nk) { nk = k; nq = q + float(i) * 2.7; }
    float h = clamp(.5 + .5 * (k - d) / .26, 0., 1.);
    d = mix(k, d, h) - .26 * h * (1. - h);
    m = mix(vec4(q, w[i]), m, h);
  }
  m.xyz = nq;
  return d;
}

void main() {
  vec2 u = v * a;
  vec3 ro = vec3(0., 0., 3.4), rd = normalize(vec3(u * .42, -1.));
  float s = 2., d = 0., near = 9., al = 0.;
  vec4 m;
  for (int i = 0; i < 52; i++) {
    d = field(ro + rd * s, m);
    near = min(near, d);
    if (d < .0016 || s > 5.2) break;
    s += d * .92;
  }
  vec3 col = vec3(0.);
  if (d < .01) {
    vec3 p = ro + rd * s;
    vec4 q;
    vec2 e = vec2(.004, 0.);
    vec3 n = normalize(vec3(field(p + e.xyy, q) - d, field(p + e.yxy, q) - d, field(p + e.yyx, q) - d));
    float f = pow(1. - max(0., -dot(n, rd)), 2.4);
    float lf = sin(p.x * 7. + t * .5) * sin(p.y * 8. - t * .4) * sin(p.z * 6. + t * .3 + p.x * 3.);
    float y = smoothstep(.35, .9, m.w + .35 * sin(p.x * 5. + t * .4) * sin(p.y * 6. - t * .3) + .08 * n.y);
    vec3 warm = mix(vec3(.93, .60, .36), vec3(.45, .74, .08), smoothstep(.12, .34, lf + .12 * n.x));
    vec3 tint = mix(hot, warm, y);
    /* 顆粒：在格點裡找最近的隨機點 */
    vec3 c = m.xyz * 38.;
    vec3 g = floor(c), r = fract(c);
    float o = 9., id = 0.;
    for (int x = -1; x <= 1; x++) for (int j = -1; j <= 1; j++) for (int z = -1; z <= 1; z++) {
      vec3 k = vec3(float(x), float(j), float(z)), l = k + .1 + .8 * h3(g + k) - r;
      if (abs(dot(l, n)) > .62) continue;
      l -= rd * dot(l, rd);
      float q2 = dot(l, l);
      if (q2 < o) { o = q2; id = h1(g + k + 3.1); }
    }
    float dotm = 1. - smoothstep(.055 + .05 * id, .10 + .08 * id, o);
    float side = max(0., dot(n, normalize(vec3(-.62, .70, .30))));
    float li = .30 + .70 * side, ed = 1. - max(0., -dot(n, rd));
    float rim = smoothstep(.38, .82, ed) * smoothstep(.45, .88, side);
    col = mix(vec3(.10, .018, .085), vec3(.11, .075, .025), y) * (.55 + li);
    vec3 dc = mix(tint, vec3(1., .84, .95), .04 + .5 * id * id * id + .5 * f);
    dc *= (.84 + .66 * li + .5 * f) * (.56 + .66 * fract(id * 7.3));
    dc *= (.86 + .14 * sin(t * 3. + id * 40.)) * (1. + .9 * lf);
    col = mix(col, dc, dotm * .94);
    col = mix(col, tint * 1.12, rim * (1. - .25 * dotm));
    col *= mix(1., .40, smoothstep(3.3, 4.1, s));
    al = 1.;
  } else {
    al = exp(-near * 9.) * .26;
    col = hot * al;
  }
  gl_FragColor = vec4(col, al);
}`
