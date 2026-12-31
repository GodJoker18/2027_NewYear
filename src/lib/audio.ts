/**
 * Romantic Audio & Sound Effects Engine
 * - Uses Web Audio API to synthesize delicate, realistic SFX without external asset dependencies.
 * - Supports user-uploaded MP3 background music with smooth fade-in/fade-out.
 * - Never forces audio before user interaction.
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private bgmFadeTimer: number | null = null;
  private muted = false;
  private sfxEnabled = true;
  private musicUrl: string | null = null;
  private ambientNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setPreferences(opts: { muted?: boolean; sfxEnabled?: boolean; musicUrl?: string | null }) {
    if (typeof opts.muted === 'boolean') {
      this.muted = opts.muted;
      if (this.bgm) {
        if (this.muted) {
          this.fadeAudio(this.bgm, 0, 350, true);
        } else {
          this.playBgm();
        }
      }
      if (this.ambientNodes && this.ctx) {
        this.ambientNodes.gain.gain.setTargetAtTime(this.muted ? 0 : 0.032, this.ctx.currentTime, 0.35);
      }
    }
    if (typeof opts.sfxEnabled === 'boolean') {
      this.sfxEnabled = opts.sfxEnabled;
    }
    if (opts.musicUrl !== undefined && opts.musicUrl !== this.musicUrl) {
      this.musicUrl = opts.musicUrl;
      if (this.bgm) {
        this.bgm.pause();
        this.bgm = null;
      }
      if (this.musicUrl) {
        this.stopAmbientPad();
        this.bgm = new Audio(this.musicUrl);
        this.bgm.loop = true;
        this.bgm.preload = 'auto';
        this.bgm.volume = 0;
      }
    }
  }

  private fadeAudio(el: HTMLAudioElement, target: number, durationMs: number, pauseAtZero = false) {
    if (this.bgmFadeTimer !== null) {
      window.clearInterval(this.bgmFadeTimer);
      this.bgmFadeTimer = null;
    }
    const start = el.volume;
    const steps = 20;
    const stepMs = durationMs / steps;
    let i = 0;
    this.bgmFadeTimer = window.setInterval(() => {
      i += 1;
      const t = i / steps;
      const next = Math.max(0, Math.min(1, start + (target - start) * t));
      el.volume = next;
      if (i >= steps) {
        if (this.bgmFadeTimer !== null) {
          window.clearInterval(this.bgmFadeTimer);
          this.bgmFadeTimer = null;
        }
        if (pauseAtZero && target === 0) {
          el.pause();
        }
      }
    }, stepMs);
  }

  public playBgm() {
    if (this.muted) return;
    if (this.bgm) {
      this.stopAmbientPad();
      this.bgm
        .play()
        .then(() => {
          if (this.bgm) this.fadeAudio(this.bgm, 0.55, 1600);
        })
        .catch(() => {
          // Browser blocked autoplay until next gesture
        });
    } else {
      // Gentle celestial pad fallback so enabling music still feels magical
      this.startAmbientPad();
    }
  }

  public stopBgm() {
    if (this.bgm) {
      this.fadeAudio(this.bgm, 0, 500, true);
    }
    this.stopAmbientPad();
  }

  private startAmbientPad() {
    if (this.muted || this.ambientNodes) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 2.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);

    gain.connect(filter);
    filter.connect(ctx.destination);

    // Warm Cmaj9 celestial chord (very subtle)
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    const oscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 2) * 3.5, ctx.currentTime);
      osc.connect(gain);
      osc.start();
      return osc;
    });

    this.ambientNodes = { oscs, gain };
  }

  private stopAmbientPad() {
    if (!this.ambientNodes || !this.ctx) return;
    const { oscs, gain } = this.ambientNodes;
    this.ambientNodes = null;
    try {
      gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // ignore
          }
        });
        gain.disconnect();
      }, 900);
    } catch {
      // ignore
    }
  }

  /** Soft glowing chime when opening a lantern or revealing a photo/note */
  public playLanternChime() {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08 / (i * 0.35 + 1), now + i * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 1.45);
    });
  }

  /** Rising rocket whoosh */
  public playRocketLaunch() {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.65;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.55);
    filter.Q.setValueAtTime(2.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  /** Soft firework boom + shimmer */
  public playFireworkBurst() {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low warm thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.45);
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.52);

    // Sparkle crackle
    const bufferSize = ctx.sampleRate * 0.7;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.1, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Crisp celebratory party popper sound */
  public playPopper() {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.14);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    // Confetti flutter burst
    const bufferSize = ctx.sampleRate * 0.32;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);

    window.setTimeout(() => this.playLanternChime(), 120);
  }

  /** Realistic crystalline champagne glass clink */
  public playGlassClink() {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const partials = [
      { freq: 1980, amp: 0.12, decay: 1.55 },
      { freq: 3120, amp: 0.085, decay: 1.1 },
      { freq: 4720, amp: 0.055, decay: 0.72 },
      { freq: 5890, amp: 0.03, decay: 0.45 },
    ];
    partials.forEach(({ freq, amp, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(amp, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }
}

export const audioEngine = new AudioEngine();
