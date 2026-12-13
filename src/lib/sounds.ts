"use client";
/**
 * Sleep sounds and chimes made live with Web Audio, plus five short recorded clips
 * (public/sound/*.mp3, about 100 KB each) that the service worker keeps for offline use.
 */

export type SoundKey = "rain" | "sea" | "bell" | "night" | "veena" | "village";
export const SOUNDS: SoundKey[] = ["veena", "rain", "village", "sea", "bell", "night"];

/** Recorded clips: Kili's voice, the egg, the courtyard morning, wings, and the veena theme. */
export type Clip = "kural" | "muttai" | "mutram" | "siragu" | "veenai";
export const CLIPS: Clip[] = ["kural", "muttai", "mutram", "siragu", "veenai"];
export const clipUrl = (c: Clip) => `/sound/${c}.mp3`;
const CLIP_SOUND: Partial<Record<SoundKey, Clip>> = { veena: "veenai", village: "mutram" };

let ctx: AudioContext | null = null;
export function audio(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext, kind: "pink" | "brown"): AudioBuffer {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === "pink") {
      b0 = 0.997 * b0 + w * 0.029591;
      b1 = 0.985 * b1 + w * 0.032534;
      b2 = 0.95 * b2 + w * 0.048056;
      d[i] = (b0 + b1 + b2 + w * 0.1) * 0.9;
    } else {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
  }
  return buf;
}

function loopNoise(c: AudioContext, kind: "pink" | "brown", out: AudioNode): AudioBufferSourceNode {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, kind);
  src.loop = true;
  src.connect(out);
  src.start();
  return src;
}

/** A soft temple-bell strike: a few inharmonic partials that ring out. */
function strike(c: AudioContext, out: AudioNode, at: number, base = 392, level = 0.22) {
  const partials: [number, number, number][] = [
    [1, 1, 6],
    [2.76, 0.45, 3.5],
    [5.4, 0.22, 2],
    [8.93, 0.1, 1.2],
  ];
  for (const [ratio, amp, decay] of partials) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = base * ratio;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level * amp, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + decay + 0.1);
  }
}

export type Player = { stop: (fadeSec?: number) => void; setVolume: (v: number) => void };

const clipCache = new Map<Clip, Promise<AudioBuffer | null>>();

/** Fetch and decode a clip once; later calls share the same buffer. */
export function loadClip(name: Clip): Promise<AudioBuffer | null> {
  let p = clipCache.get(name);
  if (!p) {
    p = fetch(clipUrl(name))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => audio().decodeAudioData(b))
      .catch(() => {
        clipCache.delete(name);
        return null;
      });
    clipCache.set(name, p);
  }
  return p;
}

type ClipOpts = { volume?: number; loop?: boolean; maxSec?: number; fadeIn?: number; fadeOut?: number };

/**
 * Play a recorded clip. A looped clip plays until stop(); a one-shot can be cut at maxSec
 * with a short fade so it never ends with a click.
 */
export function playClip(name: Clip, opts: ClipOpts = {}): Player {
  const { volume = 0.6, loop = false, maxSec, fadeIn = 0.05, fadeOut = 0.6 } = opts;
  let stopped = false;
  let src: AudioBufferSourceNode | null = null;
  let master: GainNode | null = null;
  let target = volume;
  const end = (fadeSec: number) => {
    if (!master || !src) return;
    const c = audio();
    const now = c.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + fadeSec);
    const s = src;
    const m = master;
    window.setTimeout(() => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
      m.disconnect();
    }, fadeSec * 1000 + 100);
  };
  try {
    const c = audio();
    void loadClip(name).then((buf) => {
      if (!buf || stopped) return;
      master = c.createGain();
      const now = c.currentTime;
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(target, now + fadeIn);
      master.connect(c.destination);
      src = c.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      src.connect(master);
      src.start();
      src.onended = () => master?.disconnect();
      if (maxSec && !loop && maxSec < buf.duration) {
        master.gain.setValueAtTime(target, now + Math.max(fadeIn, maxSec - fadeOut));
        master.gain.linearRampToValueAtTime(0, now + maxSec);
        src.stop(now + maxSec + 0.05);
      }
    });
  } catch {
    /* no audio available */
  }
  return {
    setVolume(v) {
      target = v;
      if (master) master.gain.setTargetAtTime(v, audio().currentTime, 0.2);
    },
    stop(fadeSec = 1.5) {
      stopped = true;
      end(fadeSec);
    },
  };
}

export function playSound(key: SoundKey, volume = 0.7): Player {
  const clip = CLIP_SOUND[key];
  if (clip) return playClip(clip, { volume, loop: true, fadeIn: 2 });
  const c = audio();
  const master = c.createGain();
  master.gain.setValueAtTime(0, c.currentTime);
  master.gain.linearRampToValueAtTime(volume, c.currentTime + 2);
  master.connect(c.destination);
  const stops: (() => void)[] = [];

  if (key === "rain") {
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 400;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 6000;
    hp.connect(lp).connect(master);
    const src = loopNoise(c, "pink", hp);
    stops.push(() => src.stop());
  }

  if (key === "sea") {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const swell = c.createGain();
    swell.gain.value = 0.55;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.09; // one wave about every 11 seconds
    const depth = c.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(swell.gain);
    lp.connect(swell).connect(master);
    const src = loopNoise(c, "brown", lp);
    lfo.start();
    stops.push(() => {
      src.stop();
      lfo.stop();
    });
  }

  if (key === "bell") {
    // a low, far-off temple hum, plus a bell every ~9 seconds
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 300;
    const hum = c.createGain();
    hum.gain.value = 0.25;
    lp.connect(hum).connect(master);
    const src = loopNoise(c, "brown", lp);
    let next = c.currentTime + 0.5;
    const tick = () => {
      while (next < c.currentTime + 1) {
        strike(c, master, next, 392);
        next += 9;
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    stops.push(() => {
      src.stop();
      window.clearInterval(id);
    });
  }

  if (key === "night") {
    // field at night: a soft breeze and crickets
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const breeze = c.createGain();
    breeze.gain.value = 0.35;
    lp.connect(breeze).connect(master);
    const src = loopNoise(c, "brown", lp);
    const chirpOut = c.createGain();
    chirpOut.gain.value = 0.05;
    chirpOut.connect(master);
    let next = c.currentTime + 0.3;
    const tick = () => {
      while (next < c.currentTime + 1) {
        const f = 4200 + Math.random() * 500;
        for (let k = 0; k < 3; k++) {
          const at = next + k * 0.07;
          const o = c.createOscillator();
          const g = c.createGain();
          o.frequency.value = f;
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(1, at + 0.01);
          g.gain.linearRampToValueAtTime(0, at + 0.045);
          o.connect(g).connect(chirpOut);
          o.start(at);
          o.stop(at + 0.06);
        }
        next += 0.6 + Math.random() * 0.9;
      }
    };
    tick();
    const id = window.setInterval(tick, 400);
    stops.push(() => {
      src.stop();
      window.clearInterval(id);
    });
  }

  return {
    setVolume(v) {
      master.gain.setTargetAtTime(v, c.currentTime, 0.2);
    },
    stop(fadeSec = 1.5) {
      const now = c.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + fadeSec);
      window.setTimeout(() => {
        stops.forEach((s) => {
          try {
            s();
          } catch {
            /* already stopped */
          }
        });
        master.disconnect();
      }, fadeSec * 1000 + 100);
    },
  };
}

/** One soft bell, used when a timer or breathing session ends. */
export function chime(level = 0.3) {
  try {
    const c = audio();
    strike(c, c.destination, c.currentTime + 0.05, 523, level);
  } catch {
    /* no audio available */
  }
}

/* ---------- Kili's Tamil voice (the phone's own text-to-speech) ---------- */

export function tamilVoice(lang: "ta" | "en"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const want = lang === "ta" ? "ta" : "en";
  return (
    voices.find((v) => v.lang.toLowerCase() === (lang === "ta" ? "ta-in" : "en-in")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(want)) ??
    null
  );
}

export function speak(text: string, lang: "ta" | "en") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const v = tamilVoice(lang);
  if (!v) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 0.85;
  u.pitch = 1.1;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
