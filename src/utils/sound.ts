class QuizSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    startTimeOffset = 0,
    gainPeak = 0.14
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0, 0.16); // C5
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.16); // E5
    this.playTone(783.99, 0.18, 'triangle', 0.18, 0.18); // G5
    this.playTone(1046.5, 0.34, 'sine', 0.27, 0.16); // C6
  }

  public playWrong() {
    this.playTone(311.13, 0.22, 'sawtooth', 0, 0.08); // Eb4
    this.playTone(233.08, 0.38, 'sawtooth', 0.18, 0.08); // Bb3
  }

  public playTick() {
    this.playTone(880, 0.06, 'sine', 0, 0.06);
  }

  public playLifeline() {
    this.playTone(587.33, 0.1, 'sine', 0, 0.12); // D5
    this.playTone(880, 0.18, 'sine', 0.08, 0.12); // A5
  }

  public playTimerEndAlert() {
    this.playTone(987.77, 0.14, 'triangle', 0, 0.18); // B5
    this.playTone(783.99, 0.14, 'triangle', 0.15, 0.18); // G5
    this.playTone(987.77, 0.24, 'triangle', 0.3, 0.18); // B5
  }

  public playClick() {
    this.playTone(640, 0.05, 'sine', 0, 0.06);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const offsets = [0, 0.11, 0.22, 0.34, 0.48, 0.6];
    const durations = [0.14, 0.14, 0.14, 0.22, 0.14, 0.5];
    notes.forEach((n, idx) => {
      this.playTone(n, durations[idx], 'triangle', offsets[idx], 0.15);
    });
  }
}

export const soundEngine = new QuizSoundEngine();
