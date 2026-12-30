/**
 * An original score, made in the browser with the Web Audio API. There are no recordings and no quotations.
 * A slow pad holds one chord per scene, a deep swell marks every cut, and wind follows the speed of scrolling.
 * It starts only when the visitor turns it on.
 */

/* Notes as MIDI numbers, low to high. The page starts in D minor and ends in D major. */
const chords: Record<string, readonly number[]> = {
  hero: [38, 45, 50, 53, 57, 64],
  gate: [34, 41, 46, 50, 57, 62],
  about: [31, 38, 46, 50, 53, 57],
  city: [29, 41, 45, 48, 55, 60],
  weather: [33, 40, 45, 48, 55, 59],
  finance: [38, 45, 48, 53, 55, 60],
  trust: [39, 46, 50, 55, 57, 62],
  resort: [36, 43, 48, 52, 55, 62],
  resume: [34, 41, 46, 50, 53, 60],
  gallery: [29, 36, 45, 48, 52, 55],
  tech: [38, 45, 50, 52, 57, 60],
  cockpit: [36, 43, 48, 55, 58, 62],
  corridor: [36, 43, 48, 51, 55, 62],
  ride: [38, 45, 50, 53, 57, 60],
  records: [31, 38, 46, 50, 55, 57],
  contact: [33, 40, 45, 52, 55, 60],
  footer: [38, 45, 50, 54, 57, 64],
};
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

type Voice = { gain: GainNode; stop: (at: number) => void };
export type Score = { play: (name: string, cut?: boolean) => void; wind: (speed: number) => void; level: (value: number, seconds: number) => void };

/** Builds the instruments on any audio context, so that a check can render them without a loudspeaker. */
export function compose(ctx: BaseAudioContext): Score {
  const master = ctx.createGain();
  master.gain.value = 0;
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -20; glue.ratio.value = 4; glue.attack.value = 0.02; glue.release.value = 0.4;
  master.connect(glue).connect(ctx.destination);

  /* A large dark hall: five seconds of fading noise that loses its brightness on the way. */
  const hall = ctx.createConvolver();
  const length = Math.floor(ctx.sampleRate * 5);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const soft = 0.25 + t * 0.7;
      last = last * soft + (Math.random() * 2 - 1) * (1 - soft);
      data[i] = last * (1 - t) ** 3.2;
    }
  }
  hall.buffer = impulse;
  const wet = ctx.createGain(); wet.gain.value = 0.9;
  hall.connect(wet).connect(master);

  const pad = ctx.createBiquadFilter();
  pad.type = "lowpass"; pad.frequency.value = 620; pad.Q.value = 0.8;
  const dry = ctx.createGain(); dry.gain.value = 0.55;
  pad.connect(dry).connect(master); pad.connect(hall);
  const breath = ctx.createOscillator(), breathing = ctx.createGain();
  breath.frequency.value = 0.07; breathing.gain.value = 240;
  breath.connect(breathing).connect(pad.frequency); breath.start();

  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
  const air = ctx.createBufferSource(), airTone = ctx.createBiquadFilter(), airLevel = ctx.createGain();
  air.buffer = noise; air.loop = true; airTone.type = "bandpass"; airTone.frequency.value = 340; airTone.Q.value = 0.7; airLevel.gain.value = 0.012;
  air.connect(airTone).connect(airLevel).connect(master); air.start();

  let playing: Voice[] = [];
  const chord = (notes: readonly number[], at: number) => {
    playing.forEach((v) => v.stop(at));
    playing = notes.map((note, i) => {
      const gain = ctx.createGain();
      const peak = (i === 0 ? 0.2 : 0.085) * (i === notes.length - 1 ? 0.6 : 1);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(peak, at + 1.4 + i * 0.35);
      gain.connect(pad);
      const parts = [-7, 6].map((cents) => {
        const o = ctx.createOscillator();
        o.type = "sawtooth"; o.frequency.value = hz(note); o.detune.value = cents + i;
        o.connect(gain); o.start(at); return o;
      });
      return { gain, stop: (t) => { gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, 1.1); parts.forEach((o) => o.stop(t + 6)); } };
    });
  };
  const swell = (at: number) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(74, at); o.frequency.exponentialRampToValueAtTime(33, at + 1.3);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.75, at + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.8);
    o.connect(g).connect(master); g.connect(hall); o.start(at); o.stop(at + 3);
    const hit = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), level = ctx.createGain();
    hit.buffer = noise; tone.type = "lowpass"; tone.frequency.setValueAtTime(900, at); tone.frequency.exponentialRampToValueAtTime(90, at + 0.8);
    level.gain.setValueAtTime(0.28, at); level.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
    hit.connect(tone).connect(level).connect(hall); hit.start(at); hit.stop(at + 1.2);
  };
  /* A single glass note, two octaves above the chord. */
  const glass = (note: number, at: number) => {
    const o = ctx.createOscillator(), m = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain();
    o.frequency.value = hz(note); m.frequency.value = hz(note) * 2.01; depth.gain.value = hz(note) * 0.5;
    m.connect(depth).connect(o.frequency);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.05, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.6);
    o.connect(g).connect(hall); o.start(at); m.start(at); o.stop(at + 2.7); m.stop(at + 2.7);
  };

  let current = "";
  return {
    play(name, cut = true) {
      const notes = chords[name];
      if (!notes || name === current) return;
      const at = ctx.currentTime + 0.02;
      current = name;
      chord(notes, at);
      if (cut) swell(at);
      glass(notes[3]! + 24, at + 2.2); glass(notes[5]! + 12, at + 3.4); glass(notes[4]! + 24, at + 5.8);
    },
    wind(speed) {
      const s = Math.min(1, speed);
      airLevel.gain.setTargetAtTime(0.012 + s * 0.06, ctx.currentTime, 0.35);
      airTone.frequency.setTargetAtTime(340 + s * 900, ctx.currentTime, 0.4);
    },
    level(value, seconds) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(value, now + seconds);
    },
  };
}

const LEVEL = 0.42;
let context: AudioContext | null = null;
let score: Score | null = null;
let timer = 0, silence = 0, last = 0;

/* The scene on screen is the last one that has opened at least half way. */
function follow() {
  if (!score) return;
  let name = "hero";
  document.querySelectorAll<HTMLElement>("[data-score]").forEach((el) => {
    const opens = el.matches("[data-cut]") || el.firstElementChild?.matches("[data-cut]");
    if (el.getBoundingClientRect().top <= (opens ? -0.4 : 0.5) * innerHeight) name = el.dataset.score!;
  });
  score.play(name);
  score.wind(Math.abs(scrollY - last) / innerHeight / 0.5);
  last = scrollY;
}

export async function setSound(on: boolean) {
  if (on && !context) { context = new AudioContext(); score = compose(context); }
  if (!context || !score) return;
  clearInterval(timer);
  clearTimeout(silence);
  if (on) {
    await context.resume();
    last = scrollY;
    follow();
    score.level(LEVEL, 1.5);
    timer = window.setInterval(follow, 200);
  } else {
    score.level(0, 0.6);
    silence = window.setTimeout(() => void context?.suspend(), 900);
  }
}
