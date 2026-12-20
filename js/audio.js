let ctx,
  master,
  noise,
  vol = 0.46;
export function volume(n) {
  vol = n;
  if (master) master.gain.value = vol * 0.39;
}
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.connect(ctx.destination);
      volume(vol);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const a = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < a.length; i++) {
        last = 0.93 * last + Math.random() * 0.14 - 0.07;
        a[i] = last;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch {}
}
export function sound(key) {
  if (!ctx || !vol || document.hidden) return;
  const tunes = {
    scan: [1270],
    cash: [520, 786, 1048],
    level: [392, 494, 587, 784, 988],
    jump: [247, 410],
    door: [131, 89],
    bell: [798, 682],
    alarm: [878, 878, 878],
    bird: [1700, 2120, 1820],
    cat: [523, 710, 610, 494],
    dog: [179, 123],
    phone: [660, 880],
    shop: [367, 488],
    music: [294, 370, 440, 587],
    step: [0],
    rustle: [0, 0],
    wind: [0],
    car: [0],
  };
  const notes = tunes[key] || [585];
  notes.forEach((v, i) => {
    const start = ctx.currentTime + i * 0.088,
      len =
        key === 'wind'
          ? 1.96
          : key === 'car'
            ? 1.36
            : key === 'music'
              ? 0.51
              : key === 'step'
                ? 0.079
                : 0.132;
    const g = ctx.createGain(),
      o = v ? ctx.createOscillator() : ctx.createBufferSource();
    if (v) {
      o.type = key === 'dog' ? 'triangle' : 'sine';
      o.frequency.value = v;
    } else o.buffer = noise;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(
      key === 'wind' ? 0.069 : key === 'car' ? 0.26 : key === 'bird' ? 0.048 : v ? 0.135 : 0.48,
      start + len * 0.18,
    );
    g.gain.exponentialRampToValueAtTime(0.0001, start + len);
    o.connect(g);
    g.connect(master);
    o.start(start);
    o.stop(start + len);
  });
}
