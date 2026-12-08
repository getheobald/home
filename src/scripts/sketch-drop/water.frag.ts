// The water shader (sketch). GLSL code, kept as a string so the page script
// can hand it to WebGL.
//
// Coordinates are CSS pixels with y pointing DOWN (like the page), so the
// numbers match what you'd measure in the browser.
//
// How it works, per pixel:
//   1. scene(p) = signed distance to the edge of the water (negative inside).
//      The header, the hanging drop, and the modal are all one shape.
//   2. From that distance, estimate how thick the water is (a dome near the
//      edges, flat deep water in the middle).
//   3. The slope of that thickness gives a surface normal (which way the
//      surface faces). From the normal: refraction (bend the page behind),
//      fresnel and specular (reflections), and rim darkening.
//   4. Thicker water absorbs more red than blue, so it looks bluer.

export const WATER_FRAG = /* glsl */ `#version 300 es
precision highp float;

uniform vec2  uRes;       // canvas size, device px
uniform float uDpr;
uniform float uTime;      // seconds
uniform float uScroll;    // page scroll, css px
uniform sampler2D uPage;  // snapshot of the page behind the water
uniform vec2  uPageSize;  // snapshot size, css px
uniform float uHasPage;
uniform float uHeaderY;   // bottom edge of the header water, css px
uniform float uAttached;  // 1 while the bead hangs from the header
uniform vec4  uBulb;      // bead: x, y, radius, neck radius
uniform vec4  uDrop;      // falling drop: x, y, radius, active
uniform vec2  uSquash;    // drop wobble: x scale, y scale
uniform vec4  uSat;       // satellite droplet: x, y, radius, active
uniform vec2  uRecoil;    // bump on the header edge after pinch: x, size
uniform vec4  uBox;       // modal: center x, y, half width, half height
uniform vec2  uBoxR;      // modal: corner radius, morph amount 0..1
uniform float uDepth;     // 0 = pale header blue, 1 = deep water blue
uniform vec3  uFocus;     // the drop's center and radius (gets a round profile)

out vec4 outColor;

const vec3 PAPER = vec3(0.961, 0.949, 0.925);

// ── shapes (Inigo Quilez's 2D distance functions) ──
float smin(float a, float b, float k) {          // smooth union: melts shapes together
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float sdCircle(vec2 p, vec2 c, float r) { return length(p - c) - r; }
float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float sdRoundBox(vec2 p, vec2 c, vec2 b, float r) {
  vec2 q = abs(p - c) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// The header's bottom edge: gently moving, plus the recoil bump after pinch.
float headerEdge(float x) {
  float w = sin(x * 0.013 + uTime * 0.9) * 1.1 + sin(x * 0.031 - uTime * 1.3) * 0.6;
  float bump = uRecoil.y * exp(-pow((x - uRecoil.x) / 12.0, 2.0));
  return uHeaderY + w + bump;
}

float scene(vec2 p) {
  float d = p.y - headerEdge(p.x);   // header: everything above the edge
  if (uAttached > 0.5) {
    float bulb = sdCircle(p, uBulb.xy, uBulb.z);
    float neck = sdSegment(p, vec2(uBulb.x, uHeaderY - 6.0), uBulb.xy) - uBulb.w;
    d = smin(d, smin(bulb, neck, 8.0), 12.0);
  }
  if (uDrop.w > 0.5) {
    // Squashing: scale space, then correct the distance so it stays honest.
    vec2 q = (p - uDrop.xy) / uSquash;
    float drop = (length(q) - uDrop.z) * min(uSquash.x, uSquash.y);
    float box = sdRoundBox(p, uBox.xy, uBox.zw, uBoxR.x);
    d = min(d, mix(drop, box, uBoxR.y));   // morph drop → modal
  }
  if (uSat.w > 0.5) d = smin(d, sdCircle(p, uSat.xy, uSat.z), 6.0);
  return d;
}

// Thickness: how deep the water is. Near the drop, a full dome as wide as the
// drop (round, like a bead). Everywhere else, only a thin ~9px meniscus at
// the edge, then flat: a puddle's edge, not a bevel.
float domeWidth(vec2 p) {
  float nearDrop = exp(-pow(length(p - uFocus.xy) / (uFocus.z * 2.0 + 1.0), 2.0));
  return mix(9.0, max(uFocus.z, 9.0), nearDrop);
}
float thickness(vec2 p) { return sqrt(clamp(-scene(p) / domeWidth(p), 0.0, 1.0)); }

// Slow surface ripples: the slope of a few overlapping moving waves.
vec2 rippleSlope(vec2 p, float t) {
  vec2 g = vec2(0.0);
  vec2 k1 = vec2(0.045, 0.017); g += k1 * cos(dot(p, k1) + t * 1.7);
  vec2 k2 = vec2(-0.021, 0.05); g += k2 * cos(dot(p, k2) + t * 1.1);
  vec2 k3 = vec2(0.07, -0.06);  g += k3 * cos(dot(p, k3) - t * 2.3) * 0.5;
  return g;
}

// Caustics: the shimmering bright web on the bottom of a pool.
// (Based on Dave Hoskins' well-known "tileable water caustic".)
float caustic(vec2 uv, float time) {
  const float TAU = 6.28318530718;
  vec2 p = mod(uv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

vec3 page(vec2 p) {
  if (uHasPage < 0.5) return PAPER;
  vec2 uv = (p + vec2(0.0, uScroll)) / uPageSize;
  return texture(uPage, clamp(uv, 0.0, 1.0)).rgb;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float d = scene(p);

  // Soft shadow the water casts on the paper (light is up-left, so it falls
  // down-right). Outside the water this is all we draw.
  float shadow = (1.0 - smoothstep(-8.0, 10.0, scene(p - vec2(3.0, 5.0)))) * 0.13;
  if (d > 1.5) {
    outColor = vec4(0.0, 0.0, 0.0, shadow);   // premultiplied: black at alpha
    return;
  }

  // Surface normal from the thickness slope.
  float h = thickness(p);
  float hx = thickness(p + vec2(1.0, 0.0));
  float hy = thickness(p + vec2(0.0, 1.0));
  vec2 slope = vec2(hx - h, hy - h);
  float deep = smoothstep(0.85, 1.0, h);            // flat interior
  slope += rippleSlope(p, uTime) * deep * 0.05;   // a calm surface
  vec3 n = normalize(vec3(-slope * 24.0, 1.0));

  // Refraction: a convex lens shows what's nearer its center (magnifies).
  // Flat deep water bends light much less than a curved drop does.
  vec2 offset = -n.xy * (16.0 * h * (1.0 - 0.7 * deep) + 2.0);
  vec3 seen = page(p + offset);
  // Deep water scatters light, so what's beneath fades into a hazy blue-white
  // (keeps the modal's own text readable).
  seen = mix(seen, PAPER, deep * uDepth * 0.9);

  // Absorption: red fades fastest, so depth reads as blue.
  vec3 absorb = vec3(0.6, 0.22, 0.07);
  float depth = mix(0.35, 1.3, uDepth) * mix(h, 1.0, deep) + deep * uDepth * 0.8;
  vec3 col = seen * exp(-absorb * depth);

  // Steep edges look dark (light reflects inside instead of passing through).
  // ...and that darkness is blue-green, not gray, so it reads as water.
  float edge = 1.0 - n.z;
  col *= mix(vec3(1.0), vec3(0.5, 0.66, 0.76), pow(edge, 1.2) * (1.0 - deep));

  // Fresnel: edges reflect a pale sky.
  col = mix(col, vec3(0.93, 0.97, 1.0), pow(edge, 3.5) * 0.45);

  // Specular highlight from a light up and to the left.
  vec3 L = normalize(vec3(-0.5, -0.7, 0.9));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float nh = max(dot(n, H), 0.0);
  col += pow(nh, 140.0) * 1.3 + pow(nh, 20.0) * 0.08;

  // Light focused through the drop lands bright on the far side (caustic
  // spot), and pool-style caustics shimmer in deep water.
  float far = max(dot(normalize(n.xy + 1e-5), -L.xy), 0.0);
  col += far * far * h * (1.0 - deep) * 0.18;
  col += caustic(p / 260.0, uTime * 0.45) * deep * 0.1;

  float alpha = 1.0 - smoothstep(-1.0, 1.5, d);    // smooth antialiased edge
  alpha = max(alpha, shadow);
  outColor = vec4(col * (1.0 - smoothstep(-1.0, 1.5, d)), alpha);
}
`;
