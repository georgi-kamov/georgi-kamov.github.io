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
  float t = uTime * (0.045 + uVel * 0.12);

  // pull the field toward the pointer so the ink swirls around it
  float md = length(uv - m);
  vec2 sw = (uv - m) * exp(-md * 3.2) * 0.55;
  vec2 p = uv * 1.35 - sw;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 1.4),
                fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(p + 3.6 * r);

  // smoke: deep ink with tinted plumes and a hot core where the plumes fold
  vec3 ink = vec3(0.059, 0.055, 0.051);
  vec3 smoke = mix(ink, uTint * 0.42, smoothstep(0.32, 0.92, f));
  smoke = mix(smoke, uTint * 0.95 + 0.06, pow(smoothstep(0.62, 1.0, f * (0.9 + 0.25 * length(q))), 2.6) * 0.75);
  smoke += vec3(1.0, 0.85, 0.75) * pow(smoothstep(0.78, 1.0, f), 6.0) * 0.25;
  smoke = mix(smoke, ink, smoothstep(0.35, 1.25, length(uv * vec2(0.8, 1.0))));

  // marble: layered reds with thin bright veins
  vec3 redD = vec3(0.56, 0.06, 0.04), red = vec3(0.89, 0.15, 0.11), hot = vec3(1.0, 0.5, 0.38);
  vec3 marble = mix(redD, red, smoothstep(0.15, 0.85, f));
  float vein = pow(abs(sin((f + r.x * 0.6) * 18.0)), 22.0);
  marble += hot * vein * 0.22 + vec3(0.25, 0.02, 0.0) * smoothstep(0.55, 1.0, length(q));
  marble = mix(marble, redD * 0.8, smoothstep(0.6, 1.6, length(uv)));

  vec3 col = gl_FragCoord.y < uSplit ? marble : smoke;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.035; // film grain
  gl_FragColor = vec4(col * uFade, 1.0);
}
