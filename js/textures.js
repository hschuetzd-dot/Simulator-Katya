import { texture, box, sign, cyl, PI, ball } from './renderer.js';
export function surface(type, color) {
  return texture(type + color, 512, 512, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    if (type === 'flowers' || type === 'paper') {
      for (let y = 0; y < 512; y += 32)
        for (let x = 0; x < 512; x += 32) {
          g.save();
          g.translate(x + 8 + ((y / 32) % 2) * 16, y + 14);
          g.fillStyle = '#59421d24';
          g.fillRect(0, -16, 1, 32);
          for (let i = 0; i < 5; i++) {
            g.rotate((Math.PI * 2) / 5);
            g.fillStyle = type === 'flowers' ? '#ad594f77' : '#fefddd75';
            g.beginPath();
            g.ellipse(0, -4, 2, 4, 0, 0, 7);
            g.fill();
          }
          g.restore();
        }
    }
    if (['wood', 'tile', 'brick', 'linoleum'].includes(type)) {
      const l = type === 'wood' ? 24 : type === 'brick' ? 16 : 64;
      for (let y = 0; y < 512; y += l)
        for (
          let x = -l * ((y / l) % 2) * (l < 64 ? 1 : 0);
          x < 512;
          x += l === 24 ? 156 : l === 16 ? 32 : 64
        ) {
          g.fillStyle = ['#49291520', '#fff3ce18', '#291c1111'][Math.floor(Math.random() * 3)];
          g.fillRect(x, y, l === 24 ? 156 : l === 16 ? 32 : 64, l);
          g.strokeStyle = l === 16 ? '#ffebc77a' : '#36250e38';
          g.strokeRect(x, y, l === 24 ? 156 : l === 16 ? 32 : 64, l);
          if (type === 'linoleum') {
            g.save();
            g.translate(x + 32, y + 32);
            g.rotate(0.785);
            g.strokeRect(-22, -22, 44, 44);
            g.strokeRect(-14, -14, 28, 28);
            g.restore();
          }
        }
    }
    if (type === 'rug') {
      for (let i = 4; i < 55; i += 6) {
        g.strokeStyle = i % 4 ? '#e7a564' : '#451d32';
        g.lineWidth = 4;
        g.strokeRect(i, i, w - 2 * i, h - 2 * i);
      }
      for (let i = 0; i < 64; i++) {
        g.save();
        g.translate(256, 256);
        g.rotate((i * PI) / 32);
        for (let j = 1; j < 9; j++) {
          g.fillStyle = ['#642034', '#ffc789', '#301f37', '#d98053'][j % 4];
          g.fillRect(j * 21, -(i % 4 ? 4 : 9), 15, 10);
        }
        g.restore();
      }
      for (let i = 5; i > 0; i--) {
        g.save();
        g.translate(256, 256);
        g.rotate(PI / 4);
        g.fillStyle = ['#c6723e', '#552338', '#eeb46d'][i % 3];
        g.fillRect(-i * 19, -i * 19, i * 38, i * 38);
        g.restore();
      }
    }
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = Math.random() > 0.5 ? '#ffffff19' : '#341e211c';
      g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 1.5);
    }
  });
}
export const wood = 0x9e5e3c,
  metal = 0x505568,
  ivory = 0xffecd0;
export function door(p, x, z, a, num, c = 0x553834) {
  const s = Math.cos(a);
  box(p, 0x382a2a, x, 1.19, z, 1.46, 2.38, 0.14);
  box(p, c, x, 1.14, z + s * 0.08, 1.28, 2.27, 0.1);
  for (const y of [0.57, 1.65]) box(p, c, x, y, z + s * 0.148, 1.06, 0.87, 0.059);
  ball(p, 0xe7b058, x + 0.49, 1.03, z + s * 0.23, 0.111, 0.111, 0.112);
  sign(p, num, x, 1.68, z + s * 0.185, 0.49, 0.204, '#302825', '#ffe2a6', a);
  box(p, metal, x - 0.84, 1.25, z + s * 0.1, 0.19, 0.39, 0.11);
  for (let i = 0; i < 4; i++)
    box(p, i ? ivory : 0x74f081, x - 0.84, 1.38 - i * 0.078, z + s * 0.16, 0.125, 0.043, 0.014);
}
