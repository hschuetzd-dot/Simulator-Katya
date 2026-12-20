import * as T from 'three';
export const PI = Math.PI,
  clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  V = (...v) => new T.Vector3(...v);
const shapes = {
  box: new T.BoxGeometry(),
  ball: new T.SphereGeometry(0.5, 14, 10),
  rock: new T.IcosahedronGeometry(0.5, 1),
  cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.CylinderGeometry(0.08, 0.5, 1, 9),
  ring: new T.TorusGeometry(0.4, 0.1, 7, 20),
  pill: new T.CapsuleGeometry(0.5, 1, 4, 10),
  plane: new T.PlaneGeometry(),
};
const mats = new Map(),
  maps = new Map();
export function mat(color) {
  if (color.isMaterial) return color;
  if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color }));
  return mats.get(color);
}
export function texture(key, w, h, draw, options = {}) {
  if (maps.has(key)) return maps.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const m = new T.MeshLambertMaterial({ map, ...options });
  maps.set(key, m);
  return m;
}
export function node(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p?.add(g);
  g.position.set(x, y, z);
  return g;
}
export function mesh(p, type, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(shapes[type] || type, mat(c));
  p.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, ry, rz);
  m.castShadow = type !== 'plane' && !m.material.transparent;
  m.receiveShadow = true;
  return m;
}
export const box = (p, ...v) => mesh(p, 'box', ...v),
  ball = (p, ...v) => mesh(p, 'ball', ...v),
  cyl = (p, ...v) => mesh(p, 'cyl', ...v),
  rock = (p, ...v) => mesh(p, 'rock', ...v);
export function pipe(p, c, a, b, r = 0.04) {
  const v = V(...a),
    d = V(...b).sub(v),
    m = cyl(p, c, ...v.addScaledVector(d, 0.5).toArray(), r, d.length(), r);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
export function plane(p, c, x, y, z, w, h, angle = 0, rx = 0) {
  return mesh(p, 'plane', c, x, y, z, w, h, 1, rx, angle);
}
export function sign(p, text, x, y, z, w, h, bg = '#15436a', fg = '#ffffff', a = 0, font = 'bold') {
  const m = texture(
    [text, bg, fg, font, w / h].join('|'),
    512,
    Math.max(52, Math.round((512 * h) / w)),
    (g, W, H) => {
      if (bg) {
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
      }
      g.fillStyle = fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = font + ' ' + Math.round(H * 0.72) + 'px Arial';
      g.fillText(text, W / 2, H * 0.54, W * 0.93);
    },
    { alphaTest: 0.3 },
  );
  return plane(p, m, x, y, z, w, h, a);
}
export function shade(p, x, z, w, d, y = 0.014) {
  const m = texture(
    'shadow',
    64,
    64,
    (g) => {
      const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0, '#1d132b94');
      gr.addColorStop(0.68, '#1e163038');
      gr.addColorStop(1, '#29182500');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    },
    { transparent: true, depthWrite: false },
  );
  return plane(p, m, x, y, z, w, d, 0, -PI / 2);
}
export function batch(root, cell = 28) {
  const groups = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const e = o.matrixWorld.elements,
      k = [
        o.geometry.id,
        o.material.map || o.material.userData.keep ? o.material.id : 0,
        Math.floor(e[12] / cell),
        Math.floor(e[14] / cell),
      ].join('/');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(o);
  });
  for (const arr of groups.values()) {
    if (arr.length < 2) continue;
    const first = arr[0],
      colored = !first.material.map && !first.material.userData.keep,
      m = new T.InstancedMesh(first.geometry, colored ? mat(0xffffff) : first.material, arr.length);
    m.castShadow = first.castShadow;
    m.receiveShadow = true;
    arr.forEach((v, i) => {
      m.setMatrixAt(i, v.matrixWorld);
      if (colored) m.setColorAt(i, v.material.color);
      v.removeFromParent();
    });
    root.add(m);
  }
}
const solid = new T.MeshLambertMaterial({ vertexColors: true });
export function weld(p) {
  const parts = p.children.filter((m) => m.isMesh && !m.material.map && !m.material.vertexColors);
  if (parts.length < 2) return;
  const pos = [],
    norm = [],
    colors = [],
    indices = [];
  for (const m of parts) {
    m.updateMatrix();
    const g = m.geometry.clone().applyMatrix4(m.matrix),
      n = pos.length / 3;
    pos.push(...g.attributes.position.array);
    norm.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) colors.push(...m.material.color.toArray());
    if (g.index) for (const i of g.index.array) indices.push(i + n);
    else for (let i = 0; i < g.attributes.position.count; i++) indices.push(n + i);
    m.removeFromParent();
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  for (const [key, data] of Object.entries({ position: pos, normal: norm, color: colors }))
    g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
  g.userData.custom = true;
  mesh(p, g, solid, 0, 0, 0, 1, 1, 1);
}
export function dispose(scene) {
  scene.traverse((m) => {
    if (m.isInstancedMesh || m.isLight) m.dispose?.();
    if (m.material?.isShaderMaterial) m.material.dispose();
    if (m.material?.userData.owned) {
      m.material.map?.dispose();
      m.material.dispose();
    }
    if (m.geometry?.userData.custom) m.geometry.dispose();
  });
}
export function room(name, w, d) {
  const scene = new T.Scene(),
    base = node(scene),
    walls = [],
    spots = [],
    actors = [],
    ticks = [];
  const block = (x, z, a, b, h = 3) => walls.push({ x, z, a: a / 2, b: b / 2, h });
  const spot = (id, label, x, z, r = 1.65, data = null, y = 1.6) =>
    spots.push({ id, label, x, z, r, data, y });
  const sky = new T.HemisphereLight(0xfff6ea, 0xdebbb1, 1.9),
    sun = new T.DirectionalLight(0xffe6be, 2);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -16;
  sun.shadow.camera.right = sun.shadow.camera.top = 16;
  sun.shadow.camera.far = 85;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.0003;
  scene.add(sky, sun, sun.target);
  scene.fog = new T.FogExp2(0xffe9cf, 0.014);
  const dome = ball(
    scene,
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { top: { value: new T.Color() }, bottom: { value: new T.Color() } },
      vertexShader:
        'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 top,bottom;
 void main(){gl_FragColor=vec4(mix(bottom,top,smoothstep(-.05,.44,v.y)),1.);
 #include <colorspace_fragment>
 }`,
    }),
    0,
    0,
    0,
    260,
    260,
    260,
  );
  dome.castShadow = false;
  dome.frustumCulled = false;
  return { name, w, d, scene, base, walls, spots, actors, ticks, block, spot, sky, sun, dome };
}
const times = [
  [0, 0x263356, 0x525378, 0x9ca7eb, 0.35],
  [7, 0x87bfdd, 0xffdfba, 0xffdbac, 1.7],
  [12, 0x549dd7, 0xd2f2ff, 0xfff6de, 2],
  [18, 0x72b5db, 0xffddaa, 0xffdfaf, 2],
  [21, 0x8c79b4, 0xff985b, 0xffaf69, 1.45],
  [23, 0x162448, 0x414573, 0x9baefb, 0.4],
  [24, 0x263356, 0x525378, 0x9ca7eb, 0.35],
];
const tmp = new T.Color();
export function light(r, time, q, pos, cloudy = false) {
  const h = (time / 60) % 24,
    i = times.findIndex((t) => t[0] > h),
    a = times[i - 1],
    b = times[i],
    f = (h - a[0]) / (b[0] - a[0]),
    mix = (c, k) => c.set(a[k]).lerp(tmp.set(b[k]), f);
  const { sun, sky, dome, scene } = r,
    u = dome.material.uniforms;
  mix(u.top.value, 1);
  mix(u.bottom.value, 2);
  mix(sun.color, 3);
  if (cloudy) u.top.value.lerp(tmp.set(0xa6a7ac), 0.7);
  scene.fog.color.copy(u.bottom.value);
  scene.fog.density = [0.024, 0.016, 0.011][q];
  const out = r.name === 'yard';
  sun.intensity = (a[4] * (1 - f) + b[4] * f) * (out ? 1 : 0.56) * (cloudy ? 0.65 : 1);
  sky.intensity = out ? 1 + sun.intensity * 0.55 : 2.05;
  sky.color.copy(u.bottom.value).lerp(tmp.set(0xffffff), out ? 0.52 : 0.87);
  sun.position.set(-16 + pos.x, 17 + 12 * Math.sin((h / 24) * PI), pos.z - 13);
  sun.target.position.set(pos.x, 0, pos.z);
  sun.castShadow = out && q === 2;
  dome.position.copy(pos);
  dome.scale.setScalar([110, 200, 260][q]);
  if (r.windows) r.windows.emissiveIntensity = h >= 19 || h < 6 ? 1 : 0;
  if (r.lamps) r.lamps.emissiveIntensity = h >= 19 || h < 6 ? 1.5 : 0;
}
export function renderer(canvas) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  gl.shadowMap.type = T.PCFSoftShadowMap;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    window.fail(Error('Утерян контекст WebGL. Повторите запуск.'));
  });
  const cam = new T.PerspectiveCamera(54, 1, 0.045, 180);
  function resize(q) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight || 1;
    gl.setPixelRatio(Math.min(devicePixelRatio, [0.85, 1.25, 1.85][q]));
    gl.setSize(w, h, false);
    gl.shadowMap.enabled = q === 2;
    cam.aspect = w / h;
    cam.far = [60, 105, 180][q];
    cam.fov = w < h ? 65 : 53;
    cam.updateProjectionMatrix();
  }
  return { gl, cam, resize };
}
