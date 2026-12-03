// Ink backdrop: domain-warped noise that reads as smoke in "Works"
// (tinted by the front project's colour) and as red marble in "Contact".
precision highp float;

uniform float uTime;
uniform vec2  uRes;
uniform vec2  uMouse;   // pixels, origin bottom-left
uniform float uSplit;   // below this y (drawing-buffer px) it's marble, above it smoke
uniform vec3  uTint;
uniform float uVel;     // scroll velocity, 0..1
uniform float uFade;    // 0..1 overall visibility

varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 m  = (uMouse - 0.5 * uRes) / uRes.y;
  float t = uTime * (0.022 + uVel * 0.04);

  // pull the field toward the pointer so the ink swirls around it
  float md = length(uv - m);
  vec2 sw = (uv - m) * exp(-md * 3.2) * 0.22;
  vec2 p = uv * 1.35 - sw;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.0 * q + vec2(1.7, 9.2) + t * 1.4),
                fbm(p + 2.0 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(p + 2.2 * r);

  // smoke: deep ink with tinted plumes and a hot core where the plumes fold
  vec3 ink = vec3(0.059, 0.055, 0.051);
  // kept subtle: a faint tinted haze, not a light show
  vec3 smoke = mix(ink, mix(ink, uTint, 0.22), smoothstep(0.35, 0.9, f));
  smoke = mix(smoke, mix(ink, uTint, 0.4), pow(smoothstep(0.6, 1.0, f), 2.0) * 0.35);
  smoke = mix(smoke, ink, smoothstep(0.35, 1.25, length(uv * vec2(0.8, 1.0))));

  // marble: layered reds with thin bright veins
  vec3 redD = vec3(0.56, 0.06, 0.04), red = vec3(0.89, 0.15, 0.11), hot = vec3(1.0, 0.5, 0.38);
  // kept subtle: the flat brand red with a slow, shallow ripple of light and shade
  vec3 marble = mix(red * 0.9, red * 1.05, smoothstep(0.25, 0.8, f));
  float vein = pow(abs(sin((f + r.x * 0.4) * 10.0)), 30.0);
  marble = mix(marble, hot, vein * 0.05);
  marble = mix(marble, redD, smoothstep(0.9, 1.8, length(uv)) * 0.3);

  vec3 col = gl_FragCoord.y < uSplit ? marble : smoke;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.02; // film grain
  gl_FragColor = vec4(col * uFade, 1.0);
}
