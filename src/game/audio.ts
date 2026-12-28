/**
 * Procedural Web Audio synthesizer for tactile parlor sound feedback.
 * Unlocks gracefully on the first user gesture and respects mute state.
 */

class ParlorAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore browser autoplay rejection before interaction
      });
    }
    return this.ctx;
  }

  private noiseBurst(duration: number, frequency: number, q: number, gainPeak: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.42));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  private tone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.tone(340, 0, 0.075, 'triangle', 0.09, 440);
    this.noiseBurst(0.035, 1900, 2.2, 0.035);
  }

  playCardDeal() {
    this.noiseBurst(0.11, 1300, 1.4, 0.065);
    this.tone(190, 0.01, 0.08, 'sine', 0.035, 120);
  }

  playCardFlip() {
    this.noiseBurst(0.075, 2400, 1.8, 0.07);
    this.tone(520, 0.015, 0.09, 'triangle', 0.045, 310);
  }

  playLock() {
    this.tone(290, 0, 0.09, 'triangle', 0.07, 220);
    this.tone(580, 0.04, 0.14, 'sine', 0.055, 580);
  }

  playTokenClink(active: boolean) {
    if (active) {
      this.tone(1480, 0, 0.18, 'sine', 0.065);
      this.tone(2220, 0.035, 0.24, 'sine', 0.045);
    } else {
      this.tone(860, 0, 0.1, 'triangle', 0.045, 640);
    }
  }

  playMatchChime(streak: number) {
    const base = streak >= 3 ? 523.25 : 440; // C5 or A4
    const ratios = streak >= 2 ? [1, 1.25, 1.5, 2] : [1, 1.25, 1.5];
    ratios.forEach((ratio, idx) => {
      this.tone(base * ratio, idx * 0.075, 0.48, 'sine', 0.065);
    });
  }

  playMissSoft() {
    this.tone(330, 0, 0.22, 'triangle', 0.055, 290);
    this.tone(262, 0.11, 0.28, 'sine', 0.05, 246);
  }

  playHeartSave() {
    this.tone(659.25, 0, 0.22, 'sine', 0.055);
    this.tone(880, 0.08, 0.3, 'sine', 0.05);
  }

  playTick() {
    this.tone(920, 0, 0.04, 'triangle', 0.03, 740);
  }

  playTimerDone() {
    this.tone(783.99, 0, 0.38, 'sine', 0.065);
    this.tone(1046.5, 0.12, 0.48, 'sine', 0.06);
  }

  playVictory() {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((freq, i) => {
      this.tone(freq, i * 0.095, 0.65, 'sine', 0.06);
    });
  }
}

export const parlorAudio = new ParlorAudio();
