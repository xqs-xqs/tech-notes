<script setup>
// Vue port of the "Reflective Card" (React) — metal-plate WebGL sheen, spring
// tilt, pointer glare and intro animation. The video/webcam reflection pipeline
// is dropped. By default the card is a solid metal plate; set `glass` to make
// it a frosted plate: the page background shows through (blurred) and the
// WebGL layer only draws the moving reflections on top, so tilt, pointer glare
// and the intro animation behave exactly as on the metal plate.
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

// Material presets. Explicit props override the preset values.
const PRESETS = {
  // Heavy brushed-metal grain with diffuse highlights (values from the official "Brushed" usage).
  brushed: { metalness: 1, roughness: 0.85, blurStrength: 8, shine: 1.2, glare: 0.5, warp: 0.6, warpScale: 1, bevel: 3 },
  // Soft, wide highlights with a fine brushed grain — satin-finished metal.
  satin: { metalness: 1, roughness: 0.55, blurStrength: 10, shine: 1.1, glare: 0.65, warp: 0.35, warpScale: 1.2, bevel: 4 },
  // The original component defaults: sharper, mirror-like reflections.
  polished: { metalness: 1, roughness: 0.3, blurStrength: 6, shine: 1, glare: 0.5, warp: 0.6, warpScale: 1, bevel: 3 },
  // For `glass`: smooth surface (no brushed grain), soft streak + pointer glare.
  glass: { metalness: 1, roughness: 0.15, blurStrength: 14, shine: 1, glare: 0.8, warp: 0.25, warpScale: 1.4, bevel: 6 },
}

const props = defineProps({
  href: { type: String, default: '' },
  theme: { type: String, default: 'dark' },
  preset: { type: String, default: 'brushed' },
  glass: { type: Boolean, default: false },
  tint: { type: String, default: '#ffffff' },
  metalness: { type: Number, default: undefined },
  roughness: { type: Number, default: undefined },
  blurStrength: { type: Number, default: undefined },
  shine: { type: Number, default: undefined },
  glare: { type: Number, default: undefined },
  warp: { type: Number, default: undefined },
  warpScale: { type: Number, default: undefined },
  bevel: { type: Number, default: undefined },
  tiltStrength: { type: Number, default: 12 },
  enableTilt: { type: Boolean, default: true },
  radius: { type: Number, default: 24 },
  intro: { type: Boolean, default: true },
  introDelay: { type: Number, default: 0 },
})

const THEMES = {
  dark: {
    '--rc-base': '#1d1c22',
    '--rc-glass': 'rgba(20, 20, 25, 0.35)',
    '--rc-sheen': '0.55',
    '--rc-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
    '--rc-ink': '#f4f4f5',
    '--rc-muted': 'rgba(244, 244, 245, 0.62)',
    '--rc-tile': 'linear-gradient(180deg, rgba(58, 54, 68, 0.85) 0%, rgba(39, 36, 47, 0.85) 100%)',
    '--rc-tile-edge': 'rgba(255, 255, 255, 0.08)',
    '--rc-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--rc-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--rc-rim': 'rgba(255, 255, 255, 0.1)',
    '--rc-rim-highlight': 'rgba(255, 255, 255, 0.14)',
  },
  light: {
    '--rc-base': '#e7e7ea',
    '--rc-glass': 'rgba(255, 255, 255, 0.18)',
    '--rc-sheen': '0.4',
    '--rc-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.35), 0 6px 16px -10px rgba(24, 24, 27, 0.18)',
    '--rc-ink': '#1a1a1a',
    '--rc-muted': 'rgba(26, 26, 26, 0.68)',
    '--rc-tile': 'linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, rgba(246, 246, 248, 0.6) 100%)',
    '--rc-tile-edge': 'rgba(24, 24, 27, 0.08)',
    '--rc-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--rc-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
    '--rc-rim': 'rgba(255, 255, 255, 0.4)',
    '--rc-rim-highlight': 'rgba(255, 255, 255, 0.8)',
  },
}

// Applied on top of THEMES when `glass` is set. The glass needs enough white
// (light) or smoke (dark) to stay readable and separate from a busy backdrop;
// the bright rim and a hue-tinted shadow are what keep it from melting into
// the background.
const GLASS_THEMES = {
  dark: {
    '--rc-glass': 'rgba(24, 24, 30, 0.52)',
    '--rc-sheen': '0.55',
    '--rc-shadow': '0 24px 48px -22px rgba(0, 0, 0, 0.85), 0 8px 20px -12px rgba(0, 0, 0, 0.6)',
    '--rc-rim': 'rgba(255, 255, 255, 0.12)',
    '--rc-rim-highlight': 'rgba(255, 255, 255, 0.22)',
  },
  light: {
    '--rc-glass': 'rgba(255, 255, 255, 0.4)',
    '--rc-sheen': '0.85',
    '--rc-shadow': '0 24px 48px -24px rgba(46, 16, 101, 0.5), 0 8px 20px -12px rgba(46, 16, 101, 0.28)',
    '--rc-ink': '#1c1230',
    '--rc-muted': 'rgba(28, 18, 48, 0.66)',
    '--rc-tile': 'linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.5) 100%)',
    '--rc-tile-edge': 'rgba(46, 16, 101, 0.08)',
    '--rc-tile-shadow': '0 4px 10px -5px rgba(46, 16, 101, 0.3)',
    '--rc-rim': 'rgba(255, 255, 255, 0.6)',
    '--rc-rim-highlight': 'rgba(255, 255, 255, 0.95)',
  },
}

const VIEW_DISTANCE = 900
const INTRO_MS = 1400

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const PLATE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uSize;
uniform float uRadius;
uniform float uScale;
uniform mat3 uRotate;
uniform float uBlur;
uniform float uRough;
uniform float uMetal;
uniform vec3 uTint;
uniform float uWarp;
uniform float uWarpScale;
uniform float uShine;
uniform float uBevel;
uniform float uGlare;
uniform vec2 uPointer;
uniform float uTheme;
uniform float uGlass;

const float VIEW = ${VIEW_DISTANCE.toFixed(1)};

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}

vec3 gradientNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = hash2(i);
  vec2 gb = hash2(i + vec2(1.0, 0.0));
  vec2 gc = hash2(i + vec2(0.0, 1.0));
  vec2 gd = hash2(i + vec2(1.0, 1.0));
  float va = dot(ga, f);
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  float k = va - vb - vc + vd;
  float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  vec2 slope = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k + vec2(vb, vc) - va);
  return vec3(value, slope);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float erf(float x) {
  float x2 = x * x;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
}

float band(float x, float halfWidth, float sigma) {
  float s = 1.4142136 * max(sigma, 0.0001);
  return 0.5 * (erf((x + halfWidth) / s) - erf((x - halfWidth) / s));
}

float strip(vec2 q, vec2 center, vec2 dir, float halfWidth, vec2 sigma) {
  vec2 normal = vec2(-dir.y, dir.x);
  return band(dot(q - center, normal), halfWidth, length(sigma * normal));
}

const vec2 SWEEP = vec2(0.5, 0.86);

float softbox(vec2 q, vec2 sigma) {
  float key = strip(q, vec2(-0.1, -0.16), normalize(SWEEP), 0.022, sigma + 0.018);
  float top = band(q.y + 0.6, 0.12, sigma.y + 0.05);
  float side = band(q.x - 0.46, 0.05, sigma.x + 0.05);
  return key + top * 0.8 + side * 0.35;
}

float room(vec2 q, vec2 sigma) {
  float fall = smoothstep(-0.55, 0.5, q.y);
  float flag = strip(q, vec2(0.24, -0.02), normalize(SWEEP), 0.09, sigma + 0.08);
  return mix(0.85, 0.12, fall) * (1.0 - 0.6 * flag);
}

void main() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uSize;
  vec2 halfSize = uSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));
  vec2 corner = abs(p) - halfSize + r;
  vec2 side = vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
  float d;
  vec2 outward;
  if (corner.x > 0.0 && corner.y > 0.0) {
    d = length(corner) - r;
    outward = normalize(corner) * side;
  } else if (corner.x > corner.y) {
    d = corner.x - r;
    outward = vec2(side.x, 0.0);
  } else {
    d = corner.y - r;
    outward = vec2(0.0, side.y);
  }
  float coverage = clamp(0.5 - d * uScale, 0.0, 1.0);

  float chamferWidth = min(uBevel, max(r, 1.0));
  float chamfer = chamferWidth > 0.01 ? 1.0 - smoothstep(0.0, chamferWidth, -d) : 0.0;
  vec2 slope = outward * chamfer;

  vec2 wp = p / (220.0 * uWarpScale);
  vec3 w1 = gradientNoise(wp);
  vec3 w2 = gradientNoise(wp * 2.07 + 13.7);
  vec2 ripple = (w1.yz + w2.yz * 0.5) * uWarp;
  slope += ripple * 0.008;

  float grain = valueNoise(vec2(p.x * 0.008, p.y * 0.55)) * 0.45 + valueNoise(vec2(p.x * 0.019 + 3.7, p.y * 0.23)) * 0.35 + valueNoise(vec2(p.x * 0.004 + 9.2, p.y * 0.09)) * 0.2;
  float brush = uRough * uRough;
  slope.y += (grain - 0.5) * brush * 0.004;

  vec3 normal = uRotate * normalize(vec3(slope, 1.0));
  vec3 position = uRotate * vec3(p, 0.0);
  vec3 view = normalize(position - vec3(0.0, 0.0, VIEW));
  vec3 bounce = reflect(view, normal);
  vec2 q = bounce.xy / max(bounce.z, 0.2);

  vec2 footprint = fwidth(q);
  vec2 sigma = sqrt(vec2(uBlur / VIEW) * vec2(uBlur / VIEW) + footprint * footprint * 0.5);
  sigma += vec2(0.004, 0.05) * uRough;

  vec3 scene = vec3(room(q, sigma));
  scene *= 1.0 + (grain - 0.5) * brush * 0.3;

  vec2 toPointer = (uPointer - p) / (120.0 + uBlur * 4.0);
  vec2 spread = toPointer * vec2(1.0, 1.0 / (1.0 + 2.5 * uRough));
  float reach = dot(spread, spread);
  float glint = max(1.0 + 3.0 * dot(slope, toPointer), 0.0);
  float glare = (exp(-reach * 1.6) + exp(-reach * 0.35) * 0.15) * glint * uGlare * (1.0 + 0.8 * (grain - 0.5) * brush);
  float highlight = (softbox(q, sigma) * uShine + glare) * mix(0.4, 1.0, uMetal);

  if (uGlass > 0.5) {
    // Glass: reflections only, as premultiplied light over the frosted CSS body.
    float a = clamp(highlight * 0.6, 0.0, 1.0);
    fragColor = vec4(uTint * a, a) * coverage;
    return;
  }

  vec3 dark = vec3(0.005, 0.005, 0.006) + uTint * (scene * 0.05 * uMetal + highlight * 0.36);
  vec3 light = uTint * (vec3(0.83, 0.83, 0.85) * (1.0 - 0.45 * uMetal * (1.0 - clamp(scene, 0.0, 1.0))) + highlight * 0.35);
  vec3 color = mix(dark, light, uTheme);
  color = min(color, 0.7) + 0.3 * (1.0 - exp(-max(color - 0.7, 0.0) / 0.3));
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = clamp(color, 0.0, 1.0);
  fragColor = vec4(color * coverage, coverage);
}`

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const parseColor = value => {
  const text = String(value || '').trim()
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)
  if (hex) {
    const full = hex[1].length === 3 ? hex[1].replace(/./g, digit => digit + digit) : hex[1]
    return [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16) / 255)
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text)
  if (rgb) return [rgb[1], rgb[2], rgb[3]].map(channel => clamp(parseFloat(channel) / 255, 0, 1))
  return [1, 1, 1]
}

const compile = (gl, type, source) => {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

const link = (gl, fragmentSource) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = vertex && fragment ? gl.createProgram() : null
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex)
    if (fragment) gl.deleteShader(fragment)
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.bindAttribLocation(program, 0, 'aPosition')
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  const uniforms = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let index = 0; index < count; index++) {
    const info = gl.getActiveUniform(program, index)
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name)
  }
  return { program, uniforms }
}

const createRenderer = canvas => {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'default',
  })
  if (!gl) return null
  const plate = link(gl, PLATE)
  if (!plate) return null

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.disable(gl.BLEND)
  gl.disable(gl.DEPTH_TEST)

  const rotation = new Float32Array(9)

  const render = ({ width, height, rotateX, rotateY, glare, pointerX, pointerY, settings }) => {
    const cx = Math.cos(rotateX)
    const sx = Math.sin(rotateX)
    const cy = Math.cos(rotateY)
    const sy = Math.sin(rotateY)
    rotation.set([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy])

    const u = plate.uniforms
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(plate.program)
    gl.uniform2f(u.uSize, width, height)
    gl.uniform1f(u.uRadius, settings.radius)
    gl.uniform1f(u.uScale, canvas.width / Math.max(1, width))
    gl.uniformMatrix3fv(u.uRotate, false, rotation)
    gl.uniform1f(u.uBlur, settings.blurStrength)
    gl.uniform1f(u.uRough, settings.roughness)
    gl.uniform1f(u.uMetal, settings.metalness)
    gl.uniform3fv(u.uTint, settings.tint)
    gl.uniform1f(u.uWarp, settings.warp)
    gl.uniform1f(u.uWarpScale, settings.warpScale)
    gl.uniform1f(u.uShine, settings.shine)
    gl.uniform1f(u.uBevel, settings.bevel)
    gl.uniform1f(u.uGlare, glare)
    gl.uniform2f(u.uPointer, pointerX, pointerY)
    gl.uniform1f(u.uTheme, settings.theme)
    gl.uniform1f(u.uGlass, settings.glass)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const dispose = () => {
    if (gl.isContextLost()) return
    gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
    gl.deleteProgram(plate.program)
    // Free the context slot right away: browsers cap live WebGL contexts (~16).
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  return { render, dispose }
}

// The page theme (and so `theme`) is only known on the client; SSR always
// renders the light palette. Using the real theme during hydration is a
// mismatch Vue leaves unpatched in production (the inline CSS vars would stay
// light on a dark page), so render light until mounted, then switch.
const hydrated = ref(false)
const palette = computed(() => (hydrated.value && props.theme !== 'light' ? 'dark' : 'light'))

const pick = key => props[key] ?? (PRESETS[props.preset] || PRESETS.brushed)[key]

const settings = computed(() => ({
  tint: parseColor(props.tint).map(channel => Math.pow(channel, 2.2)),
  metalness: clamp(pick('metalness'), 0, 1),
  roughness: clamp(pick('roughness'), 0, 1),
  blurStrength: clamp(pick('blurStrength'), 0, 40),
  warp: clamp(pick('warp'), 0, 2),
  warpScale: clamp(pick('warpScale'), 0.2, 4),
  shine: clamp(pick('shine'), 0, 3),
  bevel: clamp(pick('bevel'), 0, 16),
  glare: clamp(pick('glare'), 0, 1),
  enableTilt: props.enableTilt,
  tiltStrength: clamp(props.tiltStrength, 0, 30),
  radius: Math.max(0, props.radius),
  theme: palette.value === 'light' ? 1 : 0,
  glass: props.glass ? 1 : 0,
}))

const cardStyle = computed(() => {
  const corner = Math.max(0, props.radius)
  return {
    ...THEMES[palette.value],
    ...(props.glass ? GLASS_THEMES[palette.value] : {}),
    '--rc-radius': `${corner}px`,
    '--rc-pad': `${Math.round(clamp(corner * 0.8, 16, 22))}px`,
    '--rc-tile-radius': `${Math.round(clamp(corner * 0.5, 8, 14))}px`,
  }
})

const rootRef = ref(null)
const bodyRef = ref(null)
const canvasRef = ref(null)

let wake = () => {}
let cleanup = () => {}

watch(settings, () => wake())

onMounted(() => {
  hydrated.value = true
  const root = rootRef.value
  const body = bodyRef.value
  const canvas = canvasRef.value
  if (!root || !body || !canvas) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let renderer = createRenderer(canvas)
  const x = { p: 0, v: 0, target: 0 }
  const y = { p: 0, v: 0, target: 0 }
  const light = { p: 0, target: 0 }
  const pointer = { x: 0, y: 0 }
  const size = { width: body.offsetWidth, height: body.offsetHeight, scale: 1 }
  const introOn = props.intro && !reduced
  let presence = introOn ? 0 : 1
  // Intro clock starts on the first visible frame, so cards below the fold
  // play their entrance when scrolled into view.
  let presenceStart = null
  let slowUntil = 0
  let touchId = null
  let raf = 0
  let last = 0
  let visible = false
  let pageVisible = document.visibilityState !== 'hidden'
  let lost = false
  let resizePending = true

  const write = () => {
    const s = settings.value
    const angle = s.enableTilt && !reduced ? s.tiltStrength : 0
    const style = root.style
    style.setProperty('--rc-rotate-x', `${(y.p * angle).toFixed(3)}deg`)
    style.setProperty('--rc-rotate-y', `${(-x.p * angle).toFixed(3)}deg`)
    const eased = 1 - Math.pow(1 - presence, 3)
    style.setProperty('--rc-presence', eased.toFixed(4))
    style.setProperty('--rc-lift', `${((1 - eased) * 14).toFixed(2)}px`)
  }

  const applyResize = () => {
    size.width = body.offsetWidth
    size.height = body.offsetHeight
    size.scale = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.round(size.width * size.scale))
    const h = Math.max(1, Math.round(size.height * size.scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
  }

  const frame = now => {
    raf = 0
    if (resizePending) {
      resizePending = false
      applyResize()
    }
    if (lost) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now

    if (introOn && presenceStart === null) {
      presenceStart = now + props.introDelay
      slowUntil = presenceStart + INTRO_MS
    }
    const waiting = presenceStart !== null && now < presenceStart

    if (!waiting) {
      const slow = now < slowUntil
      const stiffness = slow ? 24 : 120
      const damping = slow ? 9 : 16
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h
          axis.p += axis.v * h
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau))
      if (presence < 1) presence = clamp((now - presenceStart) / 650, 0, 1)
    }

    const moving =
      waiting ||
      Math.abs(x.target - x.p) > 0.0005 ||
      Math.abs(y.target - y.p) > 0.0005 ||
      Math.abs(x.v) > 0.0005 ||
      Math.abs(y.v) > 0.0005 ||
      Math.abs(light.target - light.p) > 0.002 ||
      presence < 1
    if (!moving) {
      x.p = x.target
      y.p = y.target
      x.v = 0
      y.v = 0
      light.p = light.target
    }
    write()

    if (renderer) {
      const s = settings.value
      const angle = (s.enableTilt && !reduced ? s.tiltStrength : 0) * (Math.PI / 180)
      renderer.render({
        width: size.width,
        height: size.height,
        rotateX: y.p * angle,
        rotateY: -x.p * angle,
        glare: s.glare * light.p,
        pointerX: pointer.x,
        pointerY: pointer.y,
        settings: s,
      })
    }

    if (moving && visible && pageVisible) raf = requestAnimationFrame(frame)
  }

  wake = () => {
    if (raf || lost || !visible || !pageVisible) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const aim = (nx, ny, on = true) => {
    x.target = clamp(nx, -1, 1)
    y.target = clamp(ny, -1, 1)
    light.target = on ? 1 : 0
    slowUntil = 0
    wake()
  }

  const aimAt = event => {
    const rect = root.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointer.x = nx * size.width * 0.5
    pointer.y = ny * size.height * 0.5
    aim(nx, ny)
  }

  const release = () => aim(0, 0, false)

  const onEnter = event => {
    if (event.pointerType === 'mouse') aimAt(event)
  }
  const onMove = event => {
    if (event.pointerType === 'mouse' || event.pointerId === touchId) aimAt(event)
  }
  const onLeave = event => {
    if (event.pointerType === 'mouse') release()
  }
  const onDown = event => {
    if (event.pointerType === 'mouse') return
    touchId = event.pointerId
    aimAt(event)
  }
  const onUp = event => {
    if (event.pointerId !== touchId) return
    touchId = null
    release()
  }

  root.addEventListener('pointerenter', onEnter)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointerdown', onDown)
  root.addEventListener('pointerup', onUp)
  root.addEventListener('pointercancel', onUp)

  const onLost = event => {
    event.preventDefault()
    lost = true
    cancelAnimationFrame(raf)
    raf = 0
  }
  const onRestored = () => {
    lost = false
    renderer = createRenderer(canvas)
    resizePending = true
    wake()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  const resizeObserver = new ResizeObserver(() => {
    resizePending = true
    wake()
  })
  resizeObserver.observe(body)

  const intersection = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting)
    wake()
  })
  intersection.observe(root)

  const onVisibility = () => {
    pageVisible = document.visibilityState !== 'hidden'
    wake()
  }
  document.addEventListener('visibilitychange', onVisibility)

  if (introOn) {
    x.p = 0.62
    y.p = -0.55
    light.p = 1
    pointer.x = 0.62 * size.width * 0.5
    pointer.y = -0.55 * size.height * 0.5
  }
  write()

  cleanup = () => {
    cancelAnimationFrame(raf)
    wake = () => {}
    resizeObserver.disconnect()
    intersection.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    root.removeEventListener('pointerenter', onEnter)
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
    root.removeEventListener('pointerdown', onDown)
    root.removeEventListener('pointerup', onUp)
    root.removeEventListener('pointercancel', onUp)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    renderer?.dispose()
  }
})

onBeforeUnmount(() => cleanup())
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    ref="rootRef"
    class="reflective-card"
    :class="{ 'is-link': !!href, 'is-glass': glass }"
    :href="href || undefined"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'noopener noreferrer' : undefined"
    :style="cardStyle"
  >
    <div ref="bodyRef" class="reflective-card__body">
      <canvas ref="canvasRef" class="reflective-card__canvas" aria-hidden="true" />
      <div class="reflective-card__content">
        <slot />
      </div>
      <span class="reflective-card__rim" />
    </div>
  </component>
</template>

<style scoped>
.reflective-card {
  position: relative;
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 100%;
  perspective: 900px;
  color: var(--rc-ink);
  text-decoration: none !important;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  border-radius: var(--rc-radius);
  outline: none;
}

.reflective-card.is-link {
  cursor: pointer;
}

.reflective-card:focus-visible .reflective-card__body {
  box-shadow: var(--rc-shadow), 0 0 0 2px var(--vp-c-brand-1);
}

.reflective-card__body {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--rc-radius);
  background: var(--rc-base);
  box-shadow: var(--rc-shadow);
  transform: translate3d(0, var(--rc-lift, 0px), 0) rotateX(var(--rc-rotate-x, 0deg)) rotateY(var(--rc-rotate-y, 0deg));
  opacity: var(--rc-presence, 1);
  isolation: isolate;
  will-change: transform;
}

.reflective-card__canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* Optional translucent variant */
.reflective-card.is-glass .reflective-card__body {
  background: var(--rc-glass);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
}

.reflective-card.is-glass .reflective-card__canvas {
  opacity: var(--rc-sheen);
}

.reflective-card__content {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: flex;
  height: 100%;
  flex-direction: column;
  padding: var(--rc-pad);
}

.reflective-card__rim {
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
  box-shadow:
    inset 0 0 0 1px var(--rc-rim),
    inset 0 1px 0 var(--rc-rim-highlight);
  pointer-events: none;
}
</style>
