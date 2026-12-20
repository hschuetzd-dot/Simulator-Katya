import { node, mesh, ball, box, cyl, rock, pipe, shade, weld, PI, clamp } from './renderer.js';
export function human(scene, color = 0x202431, hairColor = 0x542a24, hero = true, style = 0) {
  const root = node(scene),
    hip = node(root, 0, 0.92, 0),
    chest = node(hip, 0, 0.03, 0),
    head = node(chest, 0, 0.66, 0),
    hair = node(head);
  const eyes = node(head, 0, 0.018, 0),
    skin = 0xffc19b,
    white = 0xfffaf0,
    dark = 0x292131,
    brown = 0x522725;
  shade(root, 0, 0, 1.05, 0.72, 0.036);
  ball(hip, color, 0, 0, 0, 0.423, 0.244, 0.301);
  mesh(chest, 'cone', color, 0, 0.255, 0, 0.414, 0.48, 0.316, PI);
  ball(chest, color, 0, 0.24, 0, 0.402, 0.562, 0.322);
  ball(chest, color, 0, 0.394, 0, 0.49, 0.235, 0.322);
  cyl(chest, skin, 0, 0.512, 0, 0.142, 0.19, 0.143);
  cyl(chest, color, 0, 0.477, 0, 0.214, 0.1, 0.22);
  ball(head, skin, 0, 0.033, 0, 0.455, 0.493, 0.422);
  ball(head, skin, 0, -0.044, 0.03, 0.398, 0.343, 0.363);
  ball(head, skin, 0, -0.041, 0.214, 0.053, 0.058, 0.053);
  ball(head, 0xa0433d, 0, -0.102, 0.198, 0.085, 0.018, 0.018);
  ball(head, 0xe68c7f, 0, -0.11, 0.196, 0.059, 0.014, 0.017);
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.212, 0, 0, 0.061, 0.099, 0.056);
    ball(eyes, white, s * 0.091, -0.003, 0.193, 0.094, 0.069, 0.042);
    ball(eyes, brown, s * 0.087, -0.002, 0.211, 0.059, 0.064, 0.023);
    ball(eyes, 0x211522, s * 0.086, -0.002, 0.221, 0.033, 0.044, 0.014);
    ball(eyes, white, s * 0.086 - 0.009, 0.012, 0.229, 0.013, 0.013, 0.008);
    ball(head, brown, s * 0.095, 0.068, 0.2, 0.11, 0.019, 0.016, 0, s * 0.35, s * 0.116);
    ball(head, 0xe89982, s * 0.137, -0.047, 0.167, 0.063, 0.029, 0.015, 0, s * 0.57);
    ball(eyes, dark, s * 0.1, 0.024, 0.203, 0.096, 0.011, 0.018, 0, s * 0.41, s * 0.1);
    if (hero) mesh(head, 'ring', 0xfad181, s * 0.218, -0.062, 0.025, 0.048, 0.077, 0.045);
  }
  ball(hair, hairColor, 0, 0.142, -0.037, 0.51, 0.388, 0.485);
  ball(hair, hairColor, 0, 0.035, -0.105, 0.517, 0.49, 0.352);
  if (hero || style === 1) {
    for (let i = 0; i < 11; i++) {
      const a = -0.42 + i * 0.393,
        x = Math.cos(a) * 0.224,
        z = -Math.sin(a) * 0.177;
      for (let j = 0; j < 4; j++)
        rock(
          hair,
          i % 3 ? hairColor : hero ? 0x70392d : hairColor,
          x + 0.018 * Math.sin(i + j * 4),
          0.15 - j * 0.121 + Math.sin(i * 9) * 0.026,
          z - 0.024 * Math.sin(j * 3 + i),
          0.152,
          0.235,
          0.156,
          0,
          0,
          0.22 * Math.sin(i + j),
        );
    }
    ball(hair, hairColor, -0.11, 0.194, 0.154, 0.315, 0.142, 0.132, 0, 0, 0.59);
    ball(hair, hairColor, 0.14, 0.181, 0.137, 0.26, 0.139, 0.161, 0, 0, -0.78);
  } else if (style === 2) {
    cyl(hair, color, 0, 0.221, 0, 0.52, 0.112, 0.5);
    ball(hair, color, 0, 0.19, 0.19, 0.47, 0.05, 0.33);
  }
  const limbs = [];
  let mobile, sandwich;
  for (const s of [-1, 1]) {
    const arm = node(chest, s * 0.237, 0.417, 0),
      elbow = node(arm, 0, -0.281, 0),
      leg = node(hip, s * 0.11, 0, 0),
      knee = node(leg, 0, -0.424, 0);
    for (const [joint, w, h, tone] of [
      [arm, 0.153, 0.283, color],
      [elbow, 0.123, 0.26, color],
      [leg, 0.205, 0.425, hero ? color : dark],
      [knee, 0.167, 0.395, hero ? color : dark],
    ]) {
      mesh(joint, 'pill', tone, 0, -h * 0.5, 0, w, (h + w * 0.64) / 2, w);
      if (hero)
        for (let k = -1; k <= 1; k++) {
          const a = (k * 0.024) / (w * 0.5) - 0.44;
          box(
            joint,
            white,
            s * w * 0.509 * Math.cos(a),
            -h / 2,
            w * 0.509 * Math.sin(a),
            0.008,
            h,
            0.012,
            0,
            -s * a,
          );
        }
    }
    if (hero && s === 1) {
      mobile = node(elbow, 0, -0.35, 0.04);
      box(mobile, 0x182327, 0, 0, 0, 0.104, 0.209, 0.029);
      box(mobile, 0x73c7bc, 0, 0, -0.016, 0.087, 0.184, 0.01);
      sandwich = node(elbow, 0, -0.35, 0.044);
      ball(sandwich, 0xffb145, 0, 0, 0, 0.164, 0.099, 0.156);
      box(sandwich, 0x568b42, 0, 0, 0, 0.166, 0.019, 0.152);
    }
    cyl(elbow, color, 0, -0.248, 0, 0.128, 0.06, 0.127);
    ball(elbow, skin, 0, -0.325, 0.007, 0.101, 0.149, 0.106);
    ball(elbow, skin, -s * 0.039, -0.319, 0.043, 0.049, 0.079, 0.047);
    ball(knee, white, 0, -0.394, 0.039, 0.181, 0.141, 0.32);
    box(knee, 0xe2dfd5, 0, -0.438, 0.039, 0.172, 0.037, 0.295);
    for (let j = 0; j < 3; j++)
      box(knee, 0xb7bdca, 0, -0.336 + j * 0.005, 0.111 - j * 0.025, 0.126, 0.012, 0.012);
    for (const j of [elbow, arm, leg, knee]) weld(j);
    limbs.push({ arm, elbow, leg, knee, s });
  }
  if (hero) {
    box(chest, 0x898c95, 0, 0.253, 0.161, 0.011, 0.422, 0.014);
    for (let j = 0; j < 3; j++)
      box(chest, white, 0.079 + 0.028 * j, 0.366, 0.15, 0.02, 0.025 + 0.016 * j, 0.014, 0, 0, 0.47);
    for (const z of [-1, 1]) box(chest, 0x78483b, 0.006, 0.274, z * 0.174, 0.057, 0.69, 0.031, 0, 0, -0.716);
    box(chest, 0x361f21, -0.19, 0.065, 0.132, 0.248, 0.199, 0.122, 0, -0.45, 0.09);
    box(chest, 0x804837, -0.2, 0.093, 0.162, 0.238, 0.126, 0.125, 0, -0.45, 0.09);
    box(chest, 0xffcb71, -0.23, 0.055, 0.225, 0.045, 0.04, 0.021);
  }
  for (const j of [eyes, hair, head, chest, hip]) weld(j);
  let phase = 0,
    walk = 0;
  function animate(t, dt, speed = 0, pose = '', jump = 0) {
    const k = 1 - Math.exp(-14 * dt),
      ease = (o, key, v) => (o[key] += (v - o[key]) * k);
    walk += (Math.min(1.45, speed / 2.2) - walk) * k;
    phase += dt * (speed > 3 ? 12 : 8.5);
    const wave = Math.sin(phase) * walk,
      breathe = Math.sin(t * 2.7),
      sit = pose === 'sit',
      down = pose === 'crouch' || pose === 'pet',
      sleep = pose === 'sleep',
      stretch = pose === 'stretch',
      busy = pose === 'work';
    if (mobile) {
      mobile.visible = pose === 'phone';
      sandwich.visible = pose === 'eat';
    }
    eyes.scale.y = sleep || t % 4.17 < 0.12 ? 0.065 : 1;
    ease(
      hip.position,
      'y',
      sleep ? 0.24 : sit ? 0.565 : down ? 0.63 : 0.92 + 0.038 * Math.abs(wave) + 0.005 * breathe,
    );
    ease(hip.rotation, 'x', sleep ? -PI / 2 : 0);
    ease(
      chest.rotation,
      'x',
      down
        ? 0.56
        : busy
          ? 0.19 + 0.08 * Math.sin(t * 9)
          : pose === 'tired'
            ? 0.24
            : 0.065 * walk + 0.019 * breathe,
    );
    chest.rotation.y = -wave * 0.118;
    head.rotation.y = 0.082 * Math.sin(t * 1.6) + wave * 0.04;
    head.rotation.x = pose === 'phone' || down || busy ? 0.25 : 0.032 * breathe;
    hair.rotation.x = 0.06 * wave + 0.016 * breathe;
    hair.rotation.z = 0.034 * Math.sin(phase) * walk;
    for (const { arm, leg, knee, elbow, s } of limbs) {
      ease(leg.rotation, 'x', sit ? -1.57 : down ? -1 : jump ? -0.6 + s * 0.32 : -wave * s * 0.61);
      ease(
        knee.rotation,
        'x',
        sit ? 1.54 : down ? 1.68 : jump ? 0.89 : 0.06 + Math.max(0, Math.cos(phase) * s) * walk * 0.83,
      );
      ease(arm.rotation, 'z', stretch ? s * 2.62 : s * (0.14 + 0.025 * breathe + (jump ? 0.78 : 0)));
      ease(
        arm.rotation,
        'x',
        busy
          ? -0.93 + s * 0.54 * Math.sin(t * 10)
          : down
            ? -1.08 + 0.24 * Math.sin(t * 8)
            : sit
              ? -0.48
              : s === 1 && ['phone', 'eat', 'door'].includes(pose)
                ? -1.09
                : wave * s * 0.59,
      );
      ease(
        elbow.rotation,
        'x',
        pose === 'eat' ? -1.86 : pose === 'phone' ? -1.36 : -0.18 - 0.46 * walk - (sit ? 0.36 : 0),
      );
    }
  }
  return { root, animate, hip };
}
