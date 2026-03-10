import type { AssetManager } from './AssetManager';

/**
 * AudioManager — wraps Web Audio API.
 * Uses AudioContext created on first user interaction to comply with browser policies.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private currentMusic: AudioBufferSourceNode | null = null;

  constructor(private assets: AssetManager) {}

  /** Must be called after a user gesture */
  init(): void {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.sfxGain    = this.ctx.createGain();
    this.musicGain  = this.ctx.createGain();

    this.sfxGain.connect(this.masterGain);
    this.musicGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.masterGain.gain.value = 0.8;
    this.sfxGain.gain.value    = 1.0;
    this.musicGain.gain.value  = 0.6;

    this.assets.setAudioContext(this.ctx);
  }

  playSFX(key: string, options: { volume?: number; pitch?: number } = {}): void {
    if (!this.ctx || !this.sfxGain) return;
    const buffer = this.assets.getAudioBuffer(key);
    if (!buffer) return;

    const source = this.ctx.createBufferSource();
    const gain   = this.ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = options.pitch ?? 1;
    gain.gain.value = options.volume ?? 1;

    source.connect(gain);
    gain.connect(this.sfxGain);
    source.start();
  }

  playMusic(key: string, loop = true): void {
    if (!this.ctx || !this.musicGain) return;
    this.stopMusic();
    const buffer = this.assets.getAudioBuffer(key);
    if (!buffer) return;

    this.currentMusic = this.ctx.createBufferSource();
    this.currentMusic.buffer = buffer;
    this.currentMusic.loop = loop;
    this.currentMusic.connect(this.musicGain);
    this.currentMusic.start();
  }

  stopMusic(): void {
    try { this.currentMusic?.stop(); } catch (_) { /* already stopped */ }
    this.currentMusic = null;
  }

  setMasterVolume(v: number): void {
    if (this.masterGain) this.masterGain.gain.value = Math.max(0, Math.min(1, v));
  }

  /**
   * Synthesized procedural sound — no asset required.
   * Great for placeholder audio during development.
   */
  synth(
    type: OscillatorType,
    freq: number,
    duration: number,
    volume = 0.3,
    freqEnd?: number,
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  synthJump():    void { this.synth('square', 300, 0.12, 0.2, 600); }
  synthCollect(): void {
    [523,659,784,1047].forEach((f,i) =>
      setTimeout(() => this.synth('sine', f, 0.08, 0.2), i * 55));
  }
  synthHit():     void { this.synth('sawtooth', 160, 0.2, 0.35, 80); }
  synthAttack():  void { this.synth('square', 220, 0.08, 0.25, 110); }
  synthShoot():   void { this.synth('square', 900, 0.04, 0.2, 400); }
  synthDeath():   void {
    [300,240,180,120].forEach((f,i) =>
      setTimeout(() => this.synth('sawtooth', f, 0.18, 0.3), i * 70));
  }
}
