"use client";
/**
 * Kili's little sounds, all synthesised live with Web Audio (no files, no licences, works offline).
 * Every call checks the "sounds on" setting first.
 */
import { audio, playClip, type Clip, type Player } from "./sounds";

export type Sfx = "chirp" | "chirp2" | "tap" | "crack" | "shatter" | "flap" | "grain" | "sparkle" | "yawn";

let enabled = true;
export function setSfxEnabled(on: boolean) {
  enabled = on;
}
export const sfxEnabled = () => enabled;

const SILENT: Player = { stop() {}, setVolume() {} };

/** A recorded clip that obeys the same "sounds on" setting as the synth sounds. */
export function clip(name: Clip, opts?: Parameters<typeof playClip>[1]): Player {
  if (!enabled || typeof window === "undefined") return SILENT;
  return playClip(name, opts);
}

function env(c: AudioContext, g: GainNode, at: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
}

/** One parrot "tweet": a fast frequency sweep with a little warble. */
function tweet(c: AudioContext, at: number, from: number, to: number, dur: number, level = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  lfo.frequency.value = 38;
  lfoGain.gain.value = from * 0.04;
  lfo.connect(lfoGain).connect(o.frequency);
  env(c, g, at, level, 0.01, dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  lfo.start(at);
  o.stop(at + dur + 0.05);
  lfo.stop(at + dur + 0.05);
}

function noiseBurst(c: AudioContext, at: number, dur: number, freq: number, q: number, level: number, type: BiquadFilterType = "bandpass") {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  env(c, g, at, level, 0.003, dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(at);
}

function tone(c: AudioContext, at: number, freq: number, dur: number, level: number, type: OscillatorType = "sine") {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  env(c, g, at, level, 0.008, dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.05);
}

export function play(kind: Sfx) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const c = audio();
    const t = c.currentTime + 0.02;
    const r = () => 0.9 + Math.random() * 0.2; // a little variety every time
    switch (kind) {
      case "chirp":
        tweet(c, t, 2400 * r(), 3600 * r(), 0.09);
        tweet(c, t + 0.12, 2800 * r(), 4200 * r(), 0.08);
        break;
      case "chirp2":
        tweet(c, t, 3800 * r(), 2600 * r(), 0.12, 0.1);
        tweet(c, t + 0.15, 2600 * r(), 3900 * r(), 0.07, 0.1);
        tweet(c, t + 0.25, 3000 * r(), 4400 * r(), 0.06, 0.09);
        break;
      case "tap":
        tone(c, t, 880, 0.06, 0.05, "triangle");
        break;
      case "crack":
        noiseBurst(c, t, 0.07, 3200 * r(), 1.2, 0.35);
        noiseBurst(c, t + 0.03, 0.05, 1800 * r(), 2, 0.2);
        break;
      case "shatter":
        for (let i = 0; i < 6; i++) noiseBurst(c, t + i * 0.035, 0.09, 2000 + Math.random() * 3000, 1.5, 0.28);
        tone(c, t + 0.05, 660, 0.4, 0.06);
        tone(c, t + 0.12, 990, 0.5, 0.05);
        break;
      case "flap":
        for (let i = 0; i < 4; i++) noiseBurst(c, t + i * 0.11, 0.08, 500, 0.7, 0.18, "lowpass");
        break;
      case "grain":
        tone(c, t, 1320 * r(), 0.05, 0.06, "triangle");
        tone(c, t + 0.05, 1760 * r(), 0.07, 0.05, "triangle");
        break;
      case "sparkle":
        [1047, 1319, 1568, 2093].forEach((f, i) => tone(c, t + i * 0.07, f, 0.35, 0.05));
        break;
      case "yawn": {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(900, t);
        o.frequency.exponentialRampToValueAtTime(420, t + 0.6);
        env(c, g, t, 0.05, 0.1, 0.6);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.8);
        break;
      }
    }
  } catch {
    /* no audio available */
  }
}
