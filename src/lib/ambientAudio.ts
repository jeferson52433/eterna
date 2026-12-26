import { MusicPresetId } from '../types/eterna';

/**
 * Zero-dependency Web Audio synthesizer for ETERNA's authorized royalty-free
 * romantic library (5 original compositions) plus optional playback of
 * sender-uploaded audio files. Never attempts autoplay — strictly starts on
 * explicit user interaction.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private currentPreset: MusicPresetId = 'none';
  private volume = 0.65;
  private isPlaying = false;

  setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
  }

  getVolume(): number {
    return this.volume;
  }

  startCustom(objectUrl: string) {
    this.stop();
    const audio = new Audio(objectUrl);
    audio.loop = true;
    audio.volume = this.volume;
    audio.play().catch(() => {});
    this.customAudio = audio;
    this.isPlaying = true;
  }

  start(preset: MusicPresetId) {
    this.stop();
    if (preset === 'none') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * 0.28), ctx.currentTime + 1.5);
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.currentPreset = preset;
    this.isPlaying = true;

    const sequences: Record<
      Exclude<MusicPresetId, 'none'>,
      { freqs: number[]; tempoMs: number; wave: OscillatorType; decay: number; lpFreq: number }
    > = {
      'nocturne-piano': {
        freqs: [174.61, 220.0, 261.63, 329.63, 293.66, 349.23, 440.0, 261.63, 233.08, 293.66, 349.23, 440.0, 261.63, 329.63, 392.0, 293.66],
        tempoMs: 1120,
        wave: 'triangle',
        decay: 3.1,
        lpFreq: 1180,
      },
      'rose-harp': {
        freqs: [220.0, 261.63, 329.63, 440.0, 174.61, 261.63, 349.23, 523.25, 261.63, 329.63, 392.0, 523.25, 196.0, 246.94, 392.0, 493.88],
        tempoMs: 820,
        wave: 'sine',
        decay: 2.5,
        lpFreq: 1450,
      },
      'velvet-strings': {
        freqs: [146.83, 220.0, 261.63, 196.0, 246.94, 329.63, 174.61, 261.63, 329.63, 164.81, 246.94, 293.66],
        tempoMs: 2250,
        wave: 'sine',
        decay: 4.9,
        lpFreq: 680,
      },
      'moonlight-waltz': {
        // Tender 3/4 waltz music-box cadence
        freqs: [261.63, 329.63, 392.0, 293.66, 349.23, 440.0, 246.94, 293.66, 392.0, 220.0, 329.63, 440.0],
        tempoMs: 740,
        wave: 'sine',
        decay: 2.8,
        lpFreq: 1700,
      },
      'amber-cello': {
        // Deep intimate cello warmth
        freqs: [110.0, 164.81, 196.0, 130.81, 146.83, 220.0, 123.47, 164.81, 98.0, 146.83, 164.81, 130.81],
        tempoMs: 1850,
        wave: 'sawtooth',
        decay: 3.9,
        lpFreq: 420,
      },
    };

    const config = sequences[preset];
    let step = 0;

    const triggerNote = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      const freq = config.freqs[step % config.freqs.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = config.wave;
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(config.lpFreq, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(preset === 'amber-cello' ? 0.28 : 0.32, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + config.decay);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(preset === 'moonlight-waltz' ? 0.14 : 0.07, now);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + config.decay + 0.1);
      overtone.stop(now + config.decay + 0.1);
    };

    triggerNote();
    this.timerId = window.setInterval(triggerNote, config.tempoMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      try {
        this.customAudio.pause();
        this.customAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.customAudio = null;
    }
    if (this.ctx) {
      const ctx = this.ctx;
      const master = this.masterGain;
      this.ctx = null;
      this.masterGain = null;
      try {
        if (master) {
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
          master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
        }
        window.setTimeout(() => {
          ctx.close().catch(() => {});
        }, 400);
      } catch {
        ctx.close().catch(() => {});
      }
    }
  }

  getActivePreset(): MusicPresetId {
    return this.isPlaying ? this.currentPreset : 'none';
  }
}

export const ambientAudio = new AmbientAudioEngine();
