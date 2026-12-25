/** 幾束煙，每一束又分成幾層薄紗 */
const STRANDS = 4
const SHEETS = 4

/**
 * 每層薄紗是一條「等值帶」：座標先被亂流扭過，帶子攤開的地方又寬又淡，
 * 摺起來的地方又窄又濃，邊緣再加一道細線，看起來就像水裡的墨。
 */
export const FRAGMENT = `precision highp float;
uniform vec2 size;
uniform float time;
uniform float seed;
uniform float density;
uniform vec3 color;

float hash(vec2 p) {
  p = fract(p * vec2(127.13, 311.71) + seed * .137);
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y) * 2. - 1.;
}

vec2 swirl(vec2 p, float t) {
  return vec2(noise(p + vec2(0, t)), noise(p + vec2(7.7, -t)));
}

/* 煙走的路：從左上往下掉，在中間繞一下，再往右邊飄 */
float route(float x) {
  return .52 - .8 * smoothstep(-.85, .1, x) + .13 * exp(-pow((x + .12) / .16, 2.)) - .12 * smoothstep(.35, 1., x);
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
  p /= max(min(1., size.x / size.y / 1.6), .45);

  float t = time * .06;
  float total = 0.;

  for (int s = 0; s < ${STRANDS}; s++) {
    float a = float(s);
    vec2 q = p + vec2(0, (a - 1.5) * .05);

    q += .3 * swirl(p * 1.5 + a * 3.7, t);
    q += .16 * swirl(q * 3.3 + a * 5.1, t * 1.4);
    q += .07 * swirl(q * 7.5 + a, t * 1.9);
    q += .022 * swirl(q * 19., t * 2.3);

    float across = q.y - route(q.x);
    float spread = .13 + .1 * smoothstep(.1, -.7, p.x);

    for (int i = 0; i < ${SHEETS}; i++) {
      float k = float(i) + a * 4.;
      float shift = spread * noise(vec2(q.x * 2.2 + k * 5.3, t + k * 2.7));
      float wide = .006 + .07 * pow(.5 + .5 * noise(vec2(q.x * 3.1 - k * 3.1, k * 1.7 - t)), 2.4);
      float d = abs(across - shift);
      float veil = smoothstep(wide, 0., d);
      float edge = exp(-pow((d - wide * .82) / (.0022 + wide * .06), 2.));
      float life = smoothstep(-.3, .5, noise(vec2(q.x * 1.6 + k * 9.1, k)) + .5 * smoothstep(.2, -.8, p.x));

      total += (.3 * veil + .34 * edge) * life;
    }
  }

  float alpha = 1. - exp(-total * density * 2.6);
  vec3 ink = mix(color, color * vec3(.02, .34, .62), smoothstep(.55, .98, alpha));

  gl_FragColor = vec4(ink * alpha, alpha);
}`
