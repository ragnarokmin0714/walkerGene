/** progress 從 0 到 1：墨先到的地方先變黑，再從黑裡透出下一張照片 */
export const FRAGMENT = `precision highp float;
varying vec2 v;
uniform sampler2D before, after;
uniform vec2 size, beforeFit, afterFit, origin;
uniform float progress, empty, blank, seed;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0., share = .5;
  for (int i = 0; i < 5; i++) {
    sum += noise(p) * share;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    share *= .5;
  }
  return sum;
}

vec3 grey(vec3 color) { return vec3(pow(dot(color, vec3(.3, .59, .11)), 1.15)); }

void main() {
  // 照片還沒載好：什麼都不畫，看得到墊在下面的那一張
  if (empty > .5) { gl_FragColor = vec4(0.); return; }
  vec2 uv = v * .5 + .5;
  vec2 shape = vec2(size.x / size.y, 1.);
  vec2 p = uv * shape;
  // 紙的纖維橫著走，所以細的那一層拉長
  float fiber = fbm(p * 3.2 + seed) * .62 + fbm(p * 12. - seed) * .2 + fbm(p * vec2(16., 58.) + seed) * .16;
  float arrive = distance(p, origin * shape) / length(shape) * .8 + fiber * .55;
  float wet = progress * 1.75 - arrive + .1;
  float ink = smoothstep(0., .016, wet);
  float clear = smoothstep(.05, .34, wet);
  float dye = smoothstep(.24, .62, wet);
  vec3 old = mix(texture2D(before, (uv - .5) * beforeFit + .5).rgb, vec3(.985), blank);
  vec3 photo = texture2D(after, (uv - .5) * afterFit + .5).rgb;
  vec3 next = mix(vec3(.05, .055, .07), mix(grey(photo), photo, dye), clear);
  // 墨還沒到，水先到
  old *= 1. - .16 * smoothstep(-.06, 0., wet);
  gl_FragColor = vec4(mix(old, next, ink), 1.);
}`
