import * as T from 'three';
import { node, rock, box, PI, mesh, batch } from './renderer.js';
const drops = new T.LineBasicMaterial({
  color: 0xb5dcfc,
  transparent: true,
  opacity: 0.48,
  depthWrite: false,
});
export function weather(r) {
  const cover = node(r.scene);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.39;
    rock(
      cover,
      0xfff6e5,
      56 * Math.sin(a),
      20 + (i % 6) * 2,
      56 * Math.cos(a),
      8 + (i % 7) * 3,
      4 + (i % 4),
      11,
    );
  }
  batch(cover, 200);
  const data = new Float32Array(400 * 6);
  for (let i = 0; i < data.length; i += 6) {
    const x = Math.random() * 26 - 13,
      y = Math.random() * 12,
      z = Math.random() * 26 - 13;
    data.set([x, y, z, x + 0.054, y - 0.36, z], i);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(data, 3));
  geo.userData.custom = true;
  const rain = new T.LineSegments(geo, drops);
  rain.frustumCulled = false;
  r.scene.add(rain);
  const leaves = node(r.scene);
  for (let i = 0; i < 47; i++)
    rock(
      leaves,
      i % 2 ? 0xaaba55 : 0xd9b849,
      Math.sin(i) * 10,
      Math.random() * 9,
      Math.cos(i * 13.72) * 20,
      0.118,
      0.043,
      0.115,
    );
  batch(leaves, 100);
  r.weather = (t, pos, day, q) => {
    cover.rotation.y = t * 0.008;
    rain.visible = day % 5 === 0 && q > 0;
    if (rain.visible) {
      rain.position.set(pos.x, 0, pos.z);
      for (let i = 1; i < data.length; i += 6) {
        const y = (i * 17.212 - ((t * 8) % 12) + 12) % 12;
        data[i] = y;
        data[i + 3] = y - 0.36;
      }
      geo.attributes.position.needsUpdate = true;
    }
    leaves.visible = q === 2 && !rain.visible;
    leaves.rotation.y = t * 0.085;
    leaves.position.y = Math.sin(t * 0.58) * 1.44;
  };
}
