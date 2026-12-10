// ═══════════════════════════════════════════════════════════
//  STREET RACING - PROCEDURAL WEB AUDIO ENGINE
//  Engine RPM synth, drift tire screech, nitro jet, collisions & synthwave BGM
// ═══════════════════════════════════════════════════════════

export class RacingAudio {
  constructor() {
    this.ctx = null;
    this.fxMuted = false;
    this.musicMuted = false;

    // Continuous synthesized loops
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.engineGain = null;

    this.driftSource = null;
    this.driftFilter = null;
    this.driftGain = null;

    this.nitroSource = null;
    this.nitroFilter = null;
    this.nitroGain = null;

    this.musicTimer = null;
    this.musicStep = 0;
    this.timeouts = [];
    this.initialized = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this._setupContinuousNodes();
      this.initialized = true;
    } catch {}
  }

  _setupContinuousNodes() {
    if (!this.ctx) return;

    // Shared white/pink noise buffer (2 seconds)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, b0 + b1 + b2 + white * 0.18));
    }

    // 1. Sports Engine Synth (Dual detuned sawtooth + lowpass + subtle volume)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc2.type = 'triangle';
    this.engineOsc1.frequency.value = 55;
    this.engineOsc2.frequency.value = 110;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 260;
    this.engineFilter.Q.value = 2.4;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);
    this.engineOsc1.start();
    this.engineOsc2.start();

    // 2. Tire Drift Screech Synth (Bandpass filtered noise)
    this.driftSource = this.ctx.createBufferSource();
    this.driftSource.buffer = noiseBuf;
    this.driftSource.loop = true;

    this.driftFilter = this.ctx.createBiquadFilter();
    this.driftFilter.type = 'bandpass';
    this.driftFilter.frequency.value = 1450;
    this.driftFilter.Q.value = 4.2;

    this.driftGain = this.ctx.createGain();
    this.driftGain.gain.value = 0;

    this.driftSource.connect(this.driftFilter);
    this.driftFilter.connect(this.driftGain);
    this.driftGain.connect(this.ctx.destination);
    this.driftSource.start();

    // 3. Nitro Afterburner Roar
    this.nitroSource = this.ctx.createBufferSource();
    this.nitroSource.buffer = noiseBuf;
    this.nitroSource.loop = true;

    this.nitroFilter = this.ctx.createBiquadFilter();
    this.nitroFilter.type = 'lowpass';
    this.nitroFilter.frequency.value = 650;
    this.nitroFilter.Q.value = 3.0;

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0;

    this.nitroSource.connect(this.nitroFilter);
    this.nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.ctx.destination);
    this.nitroSource.start();
  }

  updateContinuous({ active, rpmRatio, throttle, driftIntensity, nitroActive }) {
    if (!this.ctx || !this.initialized) return;
    const t = this.ctx.currentTime;

    if (!active || this.fxMuted || this.ctx.state !== 'running') {
      this.engineGain?.gain.setTargetAtTime(0, t, 0.06);
      this.driftGain?.gain.setTargetAtTime(0, t, 0.05);
      this.nitroGain?.gain.setTargetAtTime(0, t, 0.05);
      return;
    }

    // Engine frequency & timbre tracking RPM
    const baseFreq = 46 + rpmRatio * 142 + (nitroActive ? 28 : 0);
    this.engineOsc1?.frequency.setTargetAtTime(baseFreq, t, 0.04);
    this.engineOsc2?.frequency.setTargetAtTime(baseFreq * 1.99, t, 0.04);
    this.engineFilter?.frequency.setTargetAtTime(220 + rpmRatio * 950 + (throttle ? 280 : 0), t, 0.06);
    const engVol = 0.045 + rpmRatio * 0.04 + (throttle ? 0.025 : 0);
    this.engineGain?.gain.setTargetAtTime(engVol, t, 0.05);

    // Drift tire screech
    const dVol = Math.min(0.11, driftIntensity * 0.11);
    this.driftGain?.gain.setTargetAtTime(dVol, t, 0.04);
    this.driftFilter?.frequency.setTargetAtTime(1250 + driftIntensity * 650, t, 0.05);

    // Nitro roar
    this.nitroGain?.gain.setTargetAtTime(nitroActive ? 0.14 : 0, t, 0.06);
    this.nitroFilter?.frequency.setTargetAtTime(nitroActive ? 1400 : 400, t, 0.08);
  }

  _tone(freq, type, dur, vol = 0.14, freqEnd = null) {
    if (!this.ctx || this.fxMuted) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), this.ctx.currentTime + dur);
      }
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur + 0.04);
    } catch {}
  }

  playCoin() {
    this._tone(880, 'sine', 0.09, 0.13, 1320);
    const tid = setTimeout(() => this._tone(1320, 'triangle', 0.12, 0.1, 1760), 45);
    this.timeouts.push(tid);
  }

  playNitroPickup() {
    this._tone(340, 'triangle', 0.16, 0.16, 980);
    const tid = setTimeout(() => this._tone(680, 'sine', 0.2, 0.12, 1360), 60);
    this.timeouts.push(tid);
  }

  playNitroBurst() {
    this._tone(160, 'sawtooth', 0.28, 0.18, 520);
  }

  playNitroSmash() {
    this._tone(140, 'sawtooth', 0.22, 0.24, 480);
    const t1 = setTimeout(() => this._tone(360, 'triangle', 0.18, 0.16, 720), 40);
    this.timeouts.push(t1);
  }

  playCrash() {
    this._tone(115, 'sawtooth', 0.28, 0.28, 32);
    this._tone(78, 'square', 0.22, 0.22, 24);
  }

  playScrape() {
    this._tone(210, 'sawtooth', 0.08, 0.1, 130);
  }

  playRampLaunch() {
    this._tone(260, 'sine', 0.26, 0.16, 720);
  }

  playNearMiss() {
    this._tone(540, 'triangle', 0.12, 0.11, 880);
  }

  playCountdown(go = false) {
    this._tone(go ? 880 : 440, 'triangle', go ? 0.32 : 0.15, 0.16, go ? 1120 : 440);
  }

  playPitEnter() {
    this._tone(520, 'triangle', 0.12, 0.15, 780);
    const t1 = setTimeout(() => this._tone(390, 'sine', 0.18, 0.12, 220), 75);
    this.timeouts.push(t1);
  }

  playKeyHit(pitchStep = 0) {
    const freq = Math.min(1240, 560 + pitchStep * 28);
    this._tone(freq, 'triangle', 0.045, 0.09, freq * 1.12);
  }

  playKeyError() {
    this._tone(165, 'sawtooth', 0.11, 0.14, 110);
  }

  playPitStepDone() {
    // Pneumatic pit impact wrench double-zip + chime
    this._tone(320, 'sawtooth', 0.07, 0.13, 640);
    const t1 = setTimeout(() => this._tone(420, 'sawtooth', 0.07, 0.13, 840), 85);
    const t2 = setTimeout(() => this._tone(1046.5, 'sine', 0.16, 0.14, 1318.5), 170);
    this.timeouts.push(t1, t2);
  }

  playPitSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const tid = setTimeout(() => this._tone(f, 'triangle', 0.18, 0.15, f * 1.04), idx * 75);
      this.timeouts.push(tid);
    });
  }

  playPitFail() {
    this._tone(240, 'sawtooth', 0.22, 0.16, 115);
    const tid = setTimeout(() => this._tone(150, 'square', 0.24, 0.13, 75), 140);
    this.timeouts.push(tid);
  }

  startMusic() {
    if (this.musicTimer || this.musicMuted) return;
    // Outrun / synthwave driving bassline + shimmer arp
    const bassSeq = [65.41, 65.41, 77.78, 77.78, 87.31, 87.31, 73.42, 98.0]; // C2 -> Eb2 -> F2 -> D2/G2
    const leadSeq = [261.6, 392.0, 523.3, 392.0, 311.1, 466.2, 349.2, 587.3];

    this.musicTimer = setInterval(() => {
      if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.musicStep;

      // Driving punchy synthwave bass on every 16th-style beat
      const bassNote = bassSeq[Math.floor(step / 2) % bassSeq.length];
      this._musicTone(bassNote, 'sawtooth', 0.14, 0.036, 360);

      // Lead shimmer on alternating beats
      if (step % 2 === 0) {
        const leadNote = leadSeq[(step / 2) % leadSeq.length];
        this._musicTone(leadNote, 'triangle', 0.18, 0.02, 1600);
      }

      this.musicStep++;
    }, 175);
  }

  _musicTone(freq, type, dur, vol, cutoff = 1200) {
    if (!this.ctx || this.musicMuted) return;
    try {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, this.ctx.currentTime);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, this.ctx.currentTime + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur + 0.03);
    } catch {}
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  silenceLoops() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    try {
      this.engineGain?.gain.setTargetAtTime(0, t, 0.02);
      this.driftGain?.gain.setTargetAtTime(0, t, 0.02);
      this.nitroGain?.gain.setTargetAtTime(0, t, 0.02);
    } catch {}
  }

  stopAll() {
    this.stopMusic();
    this.silenceLoops();
    if (this.timeouts.length > 0) {
      this.timeouts.forEach((id) => clearTimeout(id));
      this.timeouts = [];
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        this.ctx.suspend().catch(() => {});
      } catch {}
    }
  }

  destroy() {
    this.stopAll();
    try {
      this.engineOsc1?.stop?.();
      this.engineOsc2?.stop?.();
      this.driftSource?.stop?.();
      this.nitroSource?.stop?.();
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.close().catch(() => {});
      }
    } catch {}
    this.ctx = null;
    this.initialized = false;
  }
}
