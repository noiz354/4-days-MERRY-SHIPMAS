/** GLSL sources for the shaderAmbience Power Feature (adopt/scrolltide-shaders-skill). */

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

function vec3(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `vec3(${[(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => (v / 255).toFixed(3))
    .join(", ")})`;
}

const NOISE = `
uint st_mix(uint x) {
  x ^= x >> 16; x *= 0x7feb352du;
  x ^= x >> 15; x *= 0x846ca68bu;
  x ^= x >> 16;
  return x;
}
uint st_hash(ivec3 c) {
  uvec3 u = uvec3(c);
  return st_mix(u.x * 0x8da6b343u ^ st_mix(u.y * 0xd8163841u ^ st_mix(u.z * 0xcb1ab31fu ^ uint(u_seed))));
}
float st_rand(ivec3 c) {
  return float(st_hash(c) >> 8) * (1.0 / 16777216.0);
}
vec3 st_grad(ivec3 c) {
  uint h = st_hash(c);
  return vec3(float(h & 1023u), float((h >> 10) & 1023u), float((h >> 20) & 1023u)) / 511.5 - 1.0;
}
float st_noise(vec3 p, int period) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int z0 = i.z % period;
  int z1 = (z0 + 1) % period;
  float a = dot(st_grad(ivec3(i.x,     i.y,     z0)), f - vec3(0.0, 0.0, 0.0));
  float b = dot(st_grad(ivec3(i.x + 1, i.y,     z0)), f - vec3(1.0, 0.0, 0.0));
  float c = dot(st_grad(ivec3(i.x,     i.y + 1, z0)), f - vec3(0.0, 1.0, 0.0));
  float d = dot(st_grad(ivec3(i.x + 1, i.y + 1, z0)), f - vec3(1.0, 1.0, 0.0));
  float e = dot(st_grad(ivec3(i.x,     i.y,     z1)), f - vec3(0.0, 0.0, 1.0));
  float g = dot(st_grad(ivec3(i.x + 1, i.y,     z1)), f - vec3(1.0, 0.0, 1.0));
  float h = dot(st_grad(ivec3(i.x,     i.y + 1, z1)), f - vec3(0.0, 1.0, 1.0));
  float k = dot(st_grad(ivec3(i.x + 1, i.y + 1, z1)), f - vec3(1.0, 1.0, 1.0));
  return 1.6 * mix(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), mix(mix(e, g, u.x), mix(h, k, u.x), u.y), u.z);
}
`;

const COLOR = `
vec3 st_toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 st_toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
vec3 st_finish(vec3 linear, vec2 frag, float progress) {
  vec2 uv = frag / u_resolution;
  float edge = 1.0 - smoothstep(0.2, 1.2, length((uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0)) * 1.1);
  linear *= mix(1.0 - VIGNETTE, 1.0, edge);
  int frame = int(progress * u_period * 24.0);
  ivec3 cell = ivec3(ivec2(frag), frame);
  vec3 c = st_toSrgb(linear);
  c += (st_rand(cell) - 0.5) * GRAIN;
  c += (st_rand(cell + ivec3(0, 0, 7919)) + st_rand(cell + ivec3(0, 0, 104729)) - 1.0) / 255.0;
  return clamp(c, 0.0, 1.0);
}
`;

// PAL_0 is the page colour; the rest are warm paper/sunset tones.
export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_progress;
uniform float u_period;
uniform int u_seed;
out vec4 fragColor;
#define TAU 6.28318530718
#define PAL_0 ${vec3("#f7f6f2")}
#define PAL_1 ${vec3("#f6d8be")}
#define PAL_2 ${vec3("#eba97c")}
#define PAL_3 ${vec3("#d97757")}
#define PAL_4 ${vec3("#fff6ec")}
#define RADIUS 0.42
#define INTENSITY 0.5
#define GRAIN 0.03
#define VIGNETTE 0.12
${NOISE}
${COLOR}
vec3 orb(vec2 p, vec2 centre, vec3 colour) {
  vec2 d = p - centre;
  return st_toLinear(colour) * INTENSITY * exp(-dot(d, d) / (RADIUS * RADIUS));
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y;
  float a = TAU * u_progress;
  vec3 c = st_toLinear(PAL_0);
  c += orb(p, vec2(0.34 * cos(a), 0.2 * sin(2.0 * a)), PAL_1);
  c += orb(p, vec2(0.3 * cos(-a + 2.1), 0.24 * sin(-a + 2.1)), PAL_2);
  c += orb(p, vec2(0.36 * sin(2.0 * a + 4.2), 0.18 * cos(a + 4.2)), PAL_3);
  c = c / (1.0 + 0.55 * c);
  c = mix(c, st_toLinear(PAL_4), smoothstep(0.75, 1.4, max(c.r, max(c.g, c.b))) * 0.35);
  fragColor = vec4(st_finish(c, frag, u_progress), 1.0);
}`;

export const VERTEX_SOURCE = VERTEX;
export const PERIOD = 12;
