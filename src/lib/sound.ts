/** Rain and a low city hum, synthesised in the browser. No recordings are used. Off until the visitor turns it on. */
let context: AudioContext | null = null;
let master: GainNode | null = null;

function build(ctx: AudioContext) {
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);

  const seconds = 4;
  const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buffer.getChannelData(c);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
      data[i] = last * 5 + (Math.random() * 2 - 1) * 0.05;
    }
  }
  const rain = ctx.createBufferSource();
  rain.buffer = buffer;
  rain.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "lowpass";
  band.frequency.value = 2600;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0.32;
  rain.connect(band).connect(rainGain).connect(out);
  rain.start();

  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 210;
  low.Q.value = 3;
  const drone = ctx.createGain();
  drone.gain.value = 0.13;
  low.connect(drone).connect(out);
  for (const [f, detune] of [[55, -6], [55, 7], [82.5, 3], [110, -4]] as const) {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = f;
    osc.detune.value = detune;
    osc.connect(low);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const depth = ctx.createGain();
  depth.gain.value = 110;
  lfo.connect(depth).connect(low.frequency);
  lfo.start();
  return out;
}

export async function setSound(on: boolean) {
  if (on && !context) {
    context = new AudioContext();
    master = build(context);
  }
  if (!context || !master) return;
  if (on) await context.resume();
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(on ? 0.5 : 0, now + (on ? 1.6 : 0.5));
  if (!on) setTimeout(() => { if (master && master.gain.value < 0.01) void context?.suspend(); }, 700);
}
