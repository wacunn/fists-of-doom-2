// ============================================================================
// FISTS OF DOOM: TORONTO — DEFENDER OF THE 6IX
// ============================================================================

// --- HUD ANNOUNCEMENT SYSTEM (Available immediately across all modules) ---
var announcementTimer = null;
function showAnnouncement(text, duration = 2400) {
  const ann = document.getElementById('announcement');
  if (!ann) return;
  ann.innerText = text;
  ann.classList.add('show');
  if (announcementTimer) clearTimeout(announcementTimer);
  announcementTimer = setTimeout(() => {
    const el = document.getElementById('announcement');
    if (el) el.classList.remove('show');
  }, duration);
}
if (typeof window !== 'undefined') window.showAnnouncement = showAnnouncement;

// --- ENHANCED AUDIO SYNTHESIZER (Industrial Metal Riffs & Visceral FX) ---
class EnhancedRetroAudio {
  constructor() {
    this.ctx = null;
    const params = (typeof window !== 'undefined' && window.location) ? new URLSearchParams(window.location.search) : null;
    this.isMuted = params ? (params.get('muted') === '1' || params.get('mute') === '1') : false;
    this.musicTimer = null;
    this.isOCanada = false;
    this.oCanadaTimer = null;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
      this.stopOCanada();
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => { });
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => { });
      }
      this.startMusic();
    }
    const muteBtn = document.getElementById('audio-mute-btn');
    if (muteBtn) {
      muteBtn.innerHTML = this.isMuted ? '🔇 MUTED <span class="ai-key-hint">[M]</span>' : '🔊 SOUND <span class="ai-key-hint">[M]</span>';
      muteBtn.classList.toggle('active', this.isMuted);
    }
    return this.isMuted;
  }

  init() {
    if (this.isMuted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.startMusic();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPunch(power = 1, isBerserk = false) {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Punch whoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isBerserk ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(320 * power, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.14);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playImpact(type = 'punch') {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Meaty sub-bass boom
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';

    // Crunchy bone noise
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.04));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = this.ctx.createGain();

    if (type === 'kick') {
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(25, t + 0.25);
      oscGain.gain.setValueAtTime(0.9, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
      noiseGain.gain.setValueAtTime(0.7, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    } else if (type === 'heavy') {
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.3);
      oscGain.gain.setValueAtTime(1.0, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      noiseGain.gain.setValueAtTime(0.8, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    } else if (type === 'slam') {
      // Massive earthquake ground boom
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(18, t + 0.7);
      oscGain.gain.setValueAtTime(1.2, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.7);
      noiseGain.gain.setValueAtTime(1.1, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    } else if (type === 'glory') {
      // Brutal squelch / execution snap
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.4);
      oscGain.gain.setValueAtTime(1.1, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
      noiseGain.gain.setValueAtTime(1.0, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
    } else {
      // Standard punch
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.16);
      oscGain.gain.setValueAtTime(0.65, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.16);
      noiseGain.gain.setValueAtTime(0.5, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    }

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    noise.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.75);
    noise.start(t);
  }

  playHockeySlapshot() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // 1. Sharp composite wood crack
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(950, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
    gain.gain.setValueAtTime(0.65, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);

    // 2. High-impact noise slap (puck / slapshot impact)
    const bufSize = Math.floor(this.ctx.sampleRate * 0.15);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.02));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55, t);
    nGain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    noise.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(t);

    // 3. Deep bass reverberation
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(120, t);
    subOsc.frequency.exponentialRampToValueAtTime(32, t + 0.28);
    subGain.gain.setValueAtTime(0.85, t);
    subGain.gain.exponentialRampToValueAtTime(0.01, t + 0.28);
    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(t);
    subOsc.stop(t + 0.3);
  }

  playCrateSmash() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.07));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(250, t + 0.28);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
  }

  playExplosion() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.8);
    gain.gain.setValueAtTime(1.0, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.8);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.85);
  }

  playPenaltySound() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.setValueAtTime(105, t + 0.12);
    gain.gain.setValueAtTime(0.75, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  playCivilianGasp() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, t);
    osc.frequency.exponentialRampToValueAtTime(540, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.24);
    gain.gain.setValueAtTime(0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.24);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playRobotClank() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1250, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.18);
    gain.gain.setValueAtTime(0.65, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  playAlienScreech() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    const modulator = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const outGain = this.ctx.createGain();

    carrier.type = 'sawtooth';
    modulator.type = 'sine';
    carrier.frequency.setValueAtTime(680, t);
    carrier.frequency.exponentialRampToValueAtTime(240, t + 0.45);

    modulator.frequency.setValueAtTime(45, t);
    modGain.gain.setValueAtTime(340, t);
    modGain.gain.exponentialRampToValueAtTime(20, t + 0.45);

    outGain.gain.setValueAtTime(0.75, t);
    outGain.gain.exponentialRampToValueAtTime(0.01, t + 0.45);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(this.ctx.destination);

    modulator.start(t);
    carrier.start(t);
    modulator.stop(t + 0.48);
    carrier.stop(t + 0.48);
  }

  playPickup() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const chords = [330, 440, 554.37, 659.25, 880];
    chords.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + idx * 0.05);
      gain.gain.setValueAtTime(0.2, t + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.05 + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + idx * 0.05);
      osc.stop(t + idx * 0.05 + 0.19);
    });
  }

  playMissionFanfare() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const chords = [523.25, 659.25, 783.99, 1046.50];
    chords.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.08);
      gain.gain.setValueAtTime(0.35, t + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.38);
    });
  }

  playBerserkRage() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.linearRampToValueAtTime(320, t + 0.4);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  startMusic() {
    if (this.musicTimer || !this.ctx || this.isOCanada) return;
    // Heavy Industrial Bass & Kick/Snare pattern (DOOM style)
    const tempo = 132;
    const beat = 60 / tempo;
    const bassline = [36, 36, 39, 36, 42, 36, 39, 38];
    let step = 0;

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.isOCanada || this.isMuted) return;
      const t = this.ctx.currentTime;

      // Heavy Kick on beat 0, 2
      if (step % 4 === 0) {
        const kOsc = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kOsc.frequency.setValueAtTime(130, t);
        kOsc.frequency.exponentialRampToValueAtTime(35, t + 0.09);
        kGain.gain.setValueAtTime(0.25, t);
        kGain.gain.exponentialRampToValueAtTime(0.01, t + 0.09);
        kOsc.connect(kGain);
        kGain.connect(this.ctx.destination);
        kOsc.start(t);
        kOsc.stop(t + 0.1);
      }

      // Snare on beat 2, 6
      if (step % 8 === 4) {
        const sBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.1), this.ctx.sampleRate);
        const sData = sBuf.getChannelData(0);
        for (let i = 0; i < sData.length; i++) sData[i] = (Math.random() * 2 - 1) * Math.exp(-i / 800);
        const sNoise = this.ctx.createBufferSource();
        sNoise.buffer = sBuf;
        const sGain = this.ctx.createGain();
        sGain.gain.setValueAtTime(0.18, t);
        sGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        sNoise.connect(sGain);
        sGain.connect(this.ctx.destination);
        sNoise.start(t);
      }

      // Distorted Guitar Bass
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      const note = bassline[step % bassline.length];
      const freq = 440 * Math.pow(2, (note - 69) / 12);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, t);
      filter.frequency.exponentialRampToValueAtTime(300, t + beat * 0.45);

      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + beat * 0.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + beat * 0.48);

      step++;
    };

    this.musicTimer = setInterval(tick, (beat / 2) * 1000);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startOCanada() {
    if (!this.ctx || this.isMuted) return;
    this.stopMusic();
    this.stopOCanada();
    this.isOCanada = true;

    // "O Canada" National Anthem in E♭ Major (+3 semitones from C Major)
    // 4/4 Time, 88 BPM Marching Cadence
    // Measure-by-Measure Timing Grid matching official vocal/band score:
    const O_CANADA_MELODY = [
      // Bar 1: "O Canada! Our home and native land!"
      { note: 67, len: 2, bass: 39, chord: 51 },  // G4
      { note: 70, len: 1.5, bass: 39, chord: 51 },  // Bb4
      { note: 70, len: 0.5, bass: 39, chord: 51 },  // Bb4
      { note: 63, len: 3, bass: 39, chord: 51 },  // Eb4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 68, len: 1, bass: 41, chord: 53 },  // Ab4
      { note: 70, len: 1, bass: 39, chord: 51 },  // Bb4
      { note: 72, len: 1, bass: 44, chord: 56 },  // C5
      { note: 65, len: 4, bass: 46, chord: 58 },  // F4
      // Bar 5: "True patriot love in all of us command."
      { note: 67, len: 2, bass: 39, chord: 51 },  // G4
      { note: 69, len: 1.5, bass: 41, chord: 53 },  // A4
      { note: 69, len: 0.5, bass: 41, chord: 53 },  // A4
      { note: 70, len: 3, bass: 46, chord: 58 },  // Bb4
      { note: 72, len: 1, bass: 41, chord: 53 },  // C5
      { note: 74, len: 1, bass: 46, chord: 58 },  // D5
      { note: 74, len: 1, bass: 46, chord: 58 },  // D5
      { note: 72, len: 1, bass: 41, chord: 53 },  // C5
      { note: 72, len: 1, bass: 41, chord: 53 },  // C5
      // Bar 8: last 2 notes = pickup into "With glowing hearts ... The True North strong and free!"
      { note: 70, len: 3, bass: 46, chord: 58 },  // Bb4
      { note: 65, len: 0.75, bass: 46, chord: 58 }, // F4
      { note: 67, len: 0.25, bass: 46, chord: 58 }, // G4
      { note: 68, len: 1.5, bass: 46, chord: 58 },  // Ab4
      { note: 67, len: 0.5, bass: 46, chord: 58 },  // G4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 67, len: 0.75, bass: 46, chord: 58 }, // G4
      { note: 68, len: 0.25, bass: 46, chord: 58 }, // Ab4
      { note: 70, len: 1.5, bass: 39, chord: 51 },  // Bb4
      { note: 68, len: 0.5, bass: 39, chord: 51 },  // Ab4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 68, len: 0.75, bass: 39, chord: 51 }, // Ab4
      { note: 70, len: 0.25, bass: 39, chord: 51 }, // Bb4
      { note: 72, len: 1, bass: 44, chord: 56 },  // C5
      { note: 70, len: 1, bass: 39, chord: 51 },  // Bb4
      { note: 68, len: 1, bass: 46, chord: 58 },  // Ab4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      // Bar 12: last 2 notes = pickup into "From far and wide ... We stand on guard for thee."
      { note: 65, len: 3, bass: 46, chord: 58 },  // F4
      { note: 65, len: 0.75, bass: 46, chord: 58 }, // F4
      { note: 67, len: 0.25, bass: 46, chord: 58 }, // G4
      { note: 68, len: 1.5, bass: 46, chord: 58 },  // Ab4
      { note: 67, len: 0.5, bass: 46, chord: 58 },  // G4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 67, len: 0.75, bass: 46, chord: 58 }, // G4
      { note: 68, len: 0.25, bass: 46, chord: 58 }, // Ab4
      { note: 70, len: 1.5, bass: 39, chord: 51 },  // Bb4
      { note: 68, len: 0.5, bass: 39, chord: 51 },  // Ab4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 70, len: 1, bass: 46, chord: 58 },  // Bb4
      { note: 70, len: 0.5, bass: 41, chord: 53 },  // Bb4
      { note: 69, len: 0.5, bass: 41, chord: 53 },  // A4
      { note: 67, len: 0.5, bass: 41, chord: 53 },  // G4
      { note: 69, len: 0.5, bass: 41, chord: 53 },  // A4
      { note: 70, len: 4, bass: 46, chord: 58 },  // Bb4
      // Bar 17: "God keep our land glorious and free!"
      { note: 67, len: 2, bass: 39, chord: 51 },  // G4
      { note: 70, len: 1.5, bass: 39, chord: 51 },  // Bb4
      { note: 70, len: 0.5, bass: 39, chord: 51 },  // Bb4
      { note: 63, len: 4, bass: 48, chord: 60 },  // Eb4
      { note: 68, len: 2, bass: 44, chord: 56 },  // Ab4
      { note: 72, len: 1.5, bass: 44, chord: 56 },  // C5
      { note: 72, len: 0.5, bass: 44, chord: 56 },  // C5
      { note: 65, len: 4, bass: 46, chord: 58 },  // F4
      // Bar 21: "O Canada, we stand on guard for thee."
      { note: 70, len: 2, bass: 39, chord: 51 },  // Bb4
      { note: 71, len: 1.5, bass: 43, chord: 55 },  // B4
      { note: 71, len: 0.5, bass: 43, chord: 55 },  // B4
      { note: 72, len: 1, bass: 48, chord: 60 },  // C5
      { note: 68, len: 1, bass: 41, chord: 53 },  // Ab4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 63, len: 2, bass: 39, chord: 51 },  // Eb4
      { note: 65, len: 2, bass: 46, chord: 58 },  // F4
      { note: 67, len: 4, bass: 39, chord: 51 },  // G4
      // Bar 25: "O Canada, we stand on guard for thee." (final)
      { note: 70, len: 2, bass: 39, chord: 51 },  // Bb4
      { note: 75, len: 1.5, bass: 43, chord: 55 },  // Eb5
      { note: 75, len: 0.5, bass: 43, chord: 55 },  // Eb5
      { note: 72, len: 1, bass: 44, chord: 56 },  // C5
      { note: 68, len: 1, bass: 41, chord: 53 },  // Ab4
      { note: 67, len: 1, bass: 39, chord: 51 },  // G4
      { note: 65, len: 1, bass: 46, chord: 58 },  // F4
      { note: 70, len: 2, bass: 39, chord: 51 },  // Bb4
      { note: 62, len: 2, bass: 46, chord: 58 },  // D4
      { note: 63, len: 4, bass: 39, chord: 51 }   // Eb4
    ];

    const beatDur = 60 / 88;
    let idx = 0;

    const playStep = () => {
      if (!this.isOCanada || !this.ctx || this.ctx.state !== 'running') return;
      const cur = O_CANADA_MELODY[idx % O_CANADA_MELODY.length];
      const dur = cur.len * beatDur;
      const t = this.ctx.currentTime;

      // Heroic dual-oscillator lead with fat chorus
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      const f = 440 * Math.pow(2, (cur.note - 69) / 12);
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(f, t);

      o2.type = 'square';
      o2.frequency.setValueAtTime(f * 1.004, t);

      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1800, t);
      filt.frequency.exponentialRampToValueAtTime(800, t + dur * 0.9);

      g.gain.setValueAtTime(0.22, t);
      g.gain.setValueAtTime(0.20, t + dur * 0.85);
      g.gain.exponentialRampToValueAtTime(0.005, t + dur * 0.98);

      o1.connect(filt);
      o2.connect(filt);
      filt.connect(g);
      g.connect(this.ctx.destination);

      o1.start(t);
      o2.start(t);
      o1.stop(t + dur);
      o2.stop(t + dur);

      // Harmony chord
      if (cur.chord) {
        const co = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        co.type = 'sawtooth';
        co.frequency.setValueAtTime(440 * Math.pow(2, (cur.chord - 69) / 12), t);
        cg.gain.setValueAtTime(0.08, t);
        cg.gain.exponentialRampToValueAtTime(0.005, t + dur * 0.9);
        co.connect(cg);
        cg.connect(this.ctx.destination);
        co.start(t);
        co.stop(t + dur);
      }

      // Heavy bass note
      if (cur.bass) {
        const bo = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bo.type = 'triangle';
        bo.frequency.setValueAtTime(440 * Math.pow(2, (cur.bass - 69) / 12), t);
        bg.gain.setValueAtTime(0.22, t);
        bg.gain.exponentialRampToValueAtTime(0.01, t + dur * 0.85);
        bo.connect(bg);
        bg.connect(this.ctx.destination);
        bo.start(t);
        bo.stop(t + dur);
      }

      // Stadium rock kick drum
      const ko = this.ctx.createOscillator();
      const kg = this.ctx.createGain();
      ko.frequency.setValueAtTime(140, t);
      ko.frequency.exponentialRampToValueAtTime(36, t + 0.12);
      kg.gain.setValueAtTime(0.28, t);
      kg.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
      ko.connect(kg);
      kg.connect(this.ctx.destination);
      ko.start(t);
      ko.stop(t + 0.13);

      idx++;
      this.oCanadaTimer = setTimeout(playStep, dur * 1000);
    };

    playStep();
  }

  stopOCanada() {
    this.isOCanada = false;
    if (this.oCanadaTimer) {
      clearTimeout(this.oCanadaTimer);
      this.oCanadaTimer = null;
    }
  }

  playPeaceChime() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.08);
        gain.gain.setValueAtTime(0.2, t + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.45);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.08);
        osc.stop(t + i * 0.08 + 0.48);
      });
    } catch (err) { }
  }

  playWalkSignal(dist = 0, isEastWest = true) {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      const vol = Math.min(0.22, 0.45 / (1 + dist * 0.12));
      if (vol < 0.01) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      if (isEastWest) {
        // High rapid chirp
        osc.frequency.setValueAtTime(1150, t);
        osc.frequency.exponentialRampToValueAtTime(750, t + 0.08);
        osc.frequency.setValueAtTime(1150, t + 0.13);
        osc.frequency.exponentialRampToValueAtTime(750, t + 0.21);
      } else {
        // Cuckoo tone (two-tone)
        osc.frequency.setValueAtTime(950, t);
        osc.frequency.setValueAtTime(720, t + 0.11);
      }
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    } catch (err) { }
  }

  playElevatorDing() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      [659.25, 880.00].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.12);
        gain.gain.setValueAtTime(0.25, t + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.12);
        osc.stop(t + i * 0.12 + 0.75);
      });
    } catch (err) { }
  }

  playElevatorArrival() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 1046.50].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.14);
        gain.gain.setValueAtTime(0.28, t + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.14 + 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.14);
        osc.stop(t + i * 0.14 + 0.9);
      });
    } catch (err) { }
  }

  playElevatorHum(pitch = 1.0) {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(140 * pitch, t + 0.6);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    } catch (err) { }
  }

  playFerryHorn() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // Resonant deep brassy marine twin-tone horn (146.8 Hz and 220.0 Hz)
      [146.83, 220.00].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + 1.8);
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.35, t + 0.12);
        gain.gain.setValueAtTime(0.32, t + 1.4);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 2.1);
      });
    } catch (err) { }
  }

  playFerryArrival() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // Classic ship's brass bell double strike
      [0, 0.22].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1174.66, t + offset);
        gain.gain.setValueAtTime(0.3, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.7);
      });
    } catch (err) { }
  }

  playShowdownAlert() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t + i * 0.1);
        gain.gain.setValueAtTime(0.22, t + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.1 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.1);
        osc.stop(t + i * 0.1 + 0.28);
      });
    } catch (err) { }
  }

  playShowdownVictory() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.13);
        gain.gain.setValueAtTime(0.3, t + i * 0.13);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.13 + 0.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.13);
        osc.stop(t + i * 0.13 + 0.85);
      });
    } catch (err) { }
  }

  playFireworks() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // Boom
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.25);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);

      // Crackle sizzle
      const node = this.ctx.createBufferSource();
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.4, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < buf.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
      node.buffer = buf;
      const cGain = this.ctx.createGain();
      cGain.gain.setValueAtTime(0.2, t + 0.15);
      cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      node.connect(cGain);
      cGain.connect(this.ctx.destination);
      node.start(t + 0.15);
    } catch (err) { }
  }

  playTelescopeClick() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (err) { }
  }

  playHomeRunHorn() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // Dual-blast authentic stadium foghorn chord: 220Hz, 277.18Hz, 329.63Hz, 440Hz
      const freqs = [220, 277.18, 329.63, 440];
      [0, 1.1].forEach(blastStart => {
        const dur = 0.85;
        freqs.forEach(freq => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t + blastStart);
          gain.gain.setValueAtTime(0.001, t + blastStart);
          gain.gain.linearRampToValueAtTime(0.09, t + blastStart + 0.05);
          gain.gain.setValueAtTime(0.09, t + blastStart + dur - 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + blastStart + dur);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t + blastStart);
          osc.stop(t + blastStart + dur);
        });
      });
    } catch (err) { }
  }

  playCoinSplash() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // High coin chime
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, t);
      osc.frequency.exponentialRampToValueAtTime(2637, t + 0.15);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    } catch (err) { }
  }

  playPrestoChime() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(1760, t);
      osc2.frequency.setValueAtTime(2349, t + 0.08);
      gain.gain.setValueAtTime(0.20, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.08);
      osc2.start(t + 0.08);
      osc2.stop(t + 0.28);
    } catch (err) { }
  }

  playSizzle() {
    if (!this.ctx || this.isMuted) return;
    try {
      const t = this.ctx.currentTime;
      // Sizzling bacon frequency burst
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1800 + i * 450, t + i * 0.1);
        gain.gain.setValueAtTime(0.08, t + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.1);
        osc.stop(t + i * 0.1 + 0.38);
      }
    } catch (err) { }
  }

  playHeroTakeoff(dist = 10) {
    if (!this.ctx || this.isMuted || dist > 65) return;
    try {
      const vol = Math.max(0.02, Math.min(0.28, (1 - dist / 65) * 0.28));
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.28);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(420, t);
      filt.frequency.exponentialRampToValueAtTime(1900, t + 0.28);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    } catch (err) { }
  }

  playHeroDiveSlam(dist = 10) {
    if (!this.ctx || this.isMuted || dist > 70) return;
    try {
      const vol = Math.max(0.04, Math.min(0.42, (1 - dist / 70) * 0.42));
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(32, t + 0.36);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.40);
    } catch (err) { }
  }

  playEnergyBolt(dist = 12, isHero = false) {
    if (!this.ctx || this.isMuted || dist > 60) return;
    try {
      const vol = Math.max(0.02, Math.min(0.22, (1 - dist / 60) * 0.22));
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isHero ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(isHero ? 980 : 620, t);
      osc.frequency.exponentialRampToValueAtTime(isHero ? 340 : 170, t + 0.16);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.20);
    } catch (err) { }
  }

  playTelegraphCue(dist = 10) {
    if (!this.ctx || this.isMuted || dist > 30) return;
    try {
      const vol = Math.max(0.02, Math.min(0.16, (1 - dist / 30) * 0.16));
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.linearRampToValueAtTime(520, t + 0.12);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch (err) { }
  }
}

const audio = new EnhancedRetroAudio();

// ============================================================================
// ATTACK CONFIGURATION & GAME STATE
// ============================================================================
const ATTACKS = {
  JAB: {
    id: 1,
    name: 'DOOM GAUNTLETS',
    sub: 'RAPID JABS [L-CLICK / F]',
    damage: 30,
    range: 3.5,
    cooldown: 0.22,
    knockback: 6,
    type: 'punch',
    color: '#ffcc00'
  },
  HOOK: {
    id: 2,
    name: 'BRASS KNUCKLES',
    sub: 'THUNDER HOOK [L-CLICK / F]',
    damage: 75,
    range: 3.8,
    cooldown: 0.42,
    knockback: 16,
    type: 'heavy',
    color: '#ff5500'
  },
  KICK: {
    id: 3,
    name: 'MIGHTY BOOT',
    sub: 'FRONT KICK [L-CLICK / E]',
    damage: 100,
    range: 4.2,
    cooldown: 0.55,
    knockback: 32,
    type: 'kick',
    color: '#00f0ff'
  },
  SLAM: {
    id: 4,
    name: 'METEOR SLAM GAUNTLET',
    sub: 'JUMP + PUNCH [L-CLICK IN AIR]',
    damage: 260,
    range: 8.5, // Large AoE
    cooldown: 0.95,
    knockback: 45,
    type: 'slam',
    color: '#ea80fc'
  }
};

// ============================================================================
// DIFFICULTY CONFIGURATIONS
// ============================================================================
const DIFFICULTY_CONFIGS = {
  easy: {
    key: 'easy',
    name: 'EASY',
    sub: 'LIGHT PATROL (CALM CITY)',
    tagClass: 'tag-green',
    targetEnemies: 38,
    civilianRatio: 0.96,
    robotRatio: 0.03,
    snatcherRatio: 0.01,
    hpMult: 0.85,
    speedMult: 0.9,
    damageMult: 0.7,
    attackCooldownMult: 1.3,
    aggroDist: 28,
    spawnInterval: 6.0,
    maxAlive: 44
  },
  medium: {
    key: 'medium',
    name: 'MEDIUM',
    sub: 'CITY DEFENDER (BALANCED)',
    tagClass: 'tag-cyan',
    targetEnemies: 42,
    civilianRatio: 0.94,
    robotRatio: 0.04,
    snatcherRatio: 0.02,
    hpMult: 1.0,
    speedMult: 1.0,
    damageMult: 1.0,
    attackCooldownMult: 1.0,
    aggroDist: 34,
    spawnInterval: 5.0,
    maxAlive: 50
  },
  hard: {
    key: 'hard',
    name: 'HARD',
    sub: 'ALIEN INVASION (TOUGH)',
    tagClass: 'tag-yellow',
    targetEnemies: 46,
    civilianRatio: 0.90,
    robotRatio: 0.06,
    snatcherRatio: 0.04,
    hpMult: 1.35,
    speedMult: 1.15,
    damageMult: 1.35,
    attackCooldownMult: 0.85,
    aggroDist: 44,
    spawnInterval: 4.0,
    maxAlive: 54
  },
  impossible: {
    key: 'impossible',
    name: 'IMPOSSIBLE',
    sub: 'SIEGE OF THE 6IX (BRUTAL)',
    tagClass: 'tag-red',
    targetEnemies: 52,
    civilianRatio: 0.85,
    robotRatio: 0.09,
    snatcherRatio: 0.06,
    hpMult: 1.75,
    speedMult: 1.30,
    damageMult: 1.75,
    attackCooldownMult: 0.65,
    aggroDist: 56,
    spawnInterval: 3.0,
    maxAlive: 62
  }
};
const DIFFICULTY_ORDER = ['easy', 'medium', 'hard', 'impossible'];

const state = {
  health: 100,
  maxHealth: 100,
  armor: 50,
  maxArmor: 100,
  score: 0,
  kills: 0,
  citizensSaved: 0,
  emergenciesCleared: 0,
  bossesDefeated: 0,
  boxesSmashed: 0,
  totalBoxes: 0,
  difficulty: 'medium',
  spawnTimer: 0,
  activeAttack: ATTACKS.JAB,
  unlocked: {
    [ATTACKS.JAB.id]: true,
    [ATTACKS.HOOK.id]: true,
    [ATTACKS.KICK.id]: true,
    [ATTACKS.SLAM.id]: true
  },
  superpower: 'strength', // 'strength' | 'flight' | 'speed'
  powerEnergy: 100,
  powerExhausted: false,
  isPlayerFlying: false,
  isFlashSpeeding: false,
  lastSpaceTapMs: 0,
  _speedSparkAcc: 0,
  rage: 0,
  isBerserk: false,
  berserkTimer: 0,
  comboCount: 0,
  comboTimer: 0,
  isAttacking: false,
  attackProgress: 0,
  attackTimer: 0,
  currentAnimType: 'jab',
  attackDuration: 0.22, // length of the CURRENT animation (was wrongly read from activeAttack)
  hitStop: 0,           // brief freeze-frame on impact
  camPunch: 0,          // camera recoil on impact
  screenShake: 0,
  faceExpression: 'neutral',
  faceTimer: 0,
  inGame: false,
  isPaused: false,
  freeMouseMode: false,
  isPointerLocked: false,
  isDead: false,
  gloryTarget: null,
  peamealBoostTimer: 0.0,
  // CN Tower Elevator & Observation Deck State
  inElevator: false,
  onObservationDeck: false,
  deckFloor: 1, // 1 (342m), 2 (348m), or 3 (354m)
  telescopeActive: false,
  telescopeTarget: null,
  telescopeZoomIndex: 0,
  telescopeZooms: [
    { fov: 16, label: '5X WIDE' },
    { fov: 8, label: '10X MEDIUM' },
    { fov: 4, label: '20X EXTREME' }
  ],
  telescopeBaseYaw: 0,
  telescopeBasePitch: 0,
  telescopeOffsetYaw: 0,
  telescopeOffsetPitch: 0,
  // Toronto Island Ferry & Centre Island State
  onFerry: false,
  onUfo: false,
  onIsland: false,
  onSubway: false,
  onTaxi: false,
  onCneRace: false,
  isUnderground: false,
  pendingMeleeAttack: null,
  pendingMeleeTimer: 0,
  pendingSlamImpact: null,
  skyShowdownActive: false,
  skyShowdownWave: 0,
  skyShowdownTotalWaves: 3,
  skyShowdownBoss: null,
  skyShowdownCleared: false
};

const _meleeFwd = new THREE.Vector3();
const _meleeDir = new THREE.Vector3();
const _knockDir = new THREE.Vector3();

// ============================================================================
// THREE.JS SETUP & 3D TORONTO OPEN-WORLD ARENA
// ============================================================================
const container = document.getElementById('game-container');
const scene = new THREE.Scene();

const IS_LITE_HW = !!(typeof window !== 'undefined' && window.FOD_HW && window.FOD_HW.lite);
const IS_BALANCED_HW = !!(typeof window !== 'undefined' && window.FOD_HW && window.FOD_HW.balanced);
const IS_PERF_HW = !!(IS_LITE_HW || IS_BALANCED_HW || (typeof window !== 'undefined' && window.FOD_HW && window.FOD_HW.perfMode));
const IS_WINDOWS = !!(typeof window !== 'undefined' && window.FOD_HW && window.FOD_HW.isWindows);

// Keep far clip at 4500m on all tiers so the 3600m sky dome never clips!
const camera = new THREE.PerspectiveCamera(78, window.innerWidth / window.innerHeight, 0.09, 4500);
camera.position.set(0, 1.7, 0);

const renderer = new THREE.WebGLRenderer({ antialias: !IS_PERF_HW, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
// Cap pixel ratio AND total 3D pixel budget cleanly so 2.8K/4K Windows Yoga screens never shade 4M+ pixels on iGPUs!
function capTierPixelRatio(wantPr) {
  const maxPx = IS_LITE_HW ? 960000 : (IS_BALANCED_HW ? 1500000 : 3800000); // ~1306x735 Lite, ~1633x918 Laptop, ~2600x1460 Ultra
  const cssPx = Math.max(1, (window.innerWidth || 1280) * (window.innerHeight || 720));
  const budgetPr = Math.sqrt(maxPx / cssPx);
  return Math.max(0.55, Math.min(wantPr, Math.round(budgetPr * 100) / 100));
}
let _baseTierPr = IS_LITE_HW ? 0.85 : (IS_BALANCED_HW ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.35));
try {
  const _savedTier = localStorage.getItem('fod_quality');
  const _savedDpr = parseFloat(localStorage.getItem('fod_dpr') || '');
  const _curTier = (window.FOD_HW && window.FOD_HW.tier) || 'ultra';
  if (_savedTier === _curTier && Number.isFinite(_savedDpr) && _savedDpr >= 0.70 && _savedDpr <= 1.45) {
    _baseTierPr = _savedDpr;
  }
} catch (_) { }
let _adaptivePr = capTierPixelRatio(_baseTierPr);
renderer.setPixelRatio(_adaptivePr);
if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = !IS_PERF_HW;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
if (!IS_PERF_HW) {
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}
container.insertBefore(renderer.domElement, container.firstChild);

// --- Filmic tone mapping: rolls off highlights instead of clipping them ---
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// Image-based lighting for MeshStandardMaterial (hands, boots, fighters, crates).
// --- City Environment Map (Daytime sky reflection + Nighttime neon reflection + Toronto skyline) ---
let nightEnvMap = null, dayEnvMap = null;
function buildCityEnvMap(renderer, isDay) {
  const envScene = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 64; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (isDay) {
    grad.addColorStop(0.0, '#144478');
    grad.addColorStop(0.40, '#417ab0');
    grad.addColorStop(0.49, '#78a5cc');
    grad.addColorStop(0.54, '#485a6b');
    grad.addColorStop(1.0, '#222c36');
  } else {
    grad.addColorStop(0.0, '#05070f');
    grad.addColorStop(0.40, '#151f33');
    grad.addColorStop(0.49, '#1e2d42');
    grad.addColorStop(0.55, '#181e28');
    grad.addColorStop(1.0, '#0a0d14');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 512);
  // Subtle horizon glow + Toronto skyline silhouette (including CN Tower spire)
  const horizonY = 256;
  g.fillStyle = isDay ? 'rgba(195,222,248,0.42)' : 'rgba(62,118,185,0.34)';
  g.fillRect(0, horizonY - 12, 64, 24);
  const towers = [14, 24, 18, 36, 22, 48, 28, 16, 40, 30, 20, 44, 26, 18, 34, 22];
  for (let i = 0; i < towers.length; i++) {
    const bx = i * 4;
    const bh = towers[i];
    g.fillStyle = isDay ? '#2e4154' : '#090e18';
    g.fillRect(bx, horizonY - bh, 4, bh + 18);
    if (!isDay) {
      g.fillStyle = (i % 3 === 0) ? '#7cf2ff' : '#ffd28a';
      for (let wy = horizonY - bh + 4; wy < horizonY - 2; wy += 6) {
        if ((wy + i) % 4 === 0) g.fillRect(bx + 1, wy, 2, 2);
      }
    }
  }
  // CN Tower silhouette on horizon
  g.fillStyle = isDay ? '#35495c' : '#0a101b';
  g.fillRect(29, horizonY - 82, 2, 84);
  g.fillRect(27, horizonY - 58, 6, 4);
  if (!isDay) {
    g.fillStyle = '#3ef0ff';
    g.fillRect(27, horizonY - 57, 6, 2);
    g.fillStyle = '#ff4f7a';
    g.fillRect(29, horizonY - 83, 2, 3);
  }
  const skyTex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding !== undefined && renderer.outputEncoding === THREE.sRGBEncoding) {
    skyTex.encoding = THREE.sRGBEncoding;
  }
  const tempGeos = [], tempMats = [];
  const skyGeo = new THREE.SphereGeometry(50, 32, 16);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  tempGeos.push(skyGeo); tempMats.push(skyMat);
  envScene.add(new THREE.Mesh(skyGeo, skyMat));
  const panelGeo = isDay ? new THREE.PlaneGeometry(14, 14) : new THREE.PlaneGeometry(5, 9);
  tempGeos.push(panelGeo);
  const cols = isDay ? [0x88b4dc, 0x77a6d1, 0x9ac1e4, 0x6b9ac7, 0xa8cbe8, 0x7caad4] : [0xffd59a, 0xffb36b, 0x9fd2ff, 0xffffff, 0x70a0d0, 0x63f0ff];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const pm = new THREE.MeshBasicMaterial({ color: cols[i % cols.length] });
    tempMats.push(pm);
    const m = new THREE.Mesh(panelGeo, pm);
    m.position.set(Math.cos(a) * 30, 2 + (i % 3) * 5, Math.sin(a) * 30);
    m.lookAt(0, 4, 0);
    envScene.add(m);
  }
  const topGeo = new THREE.CircleGeometry(10, 24);
  const topMat = new THREE.MeshBasicMaterial({ color: isDay ? 0x6c9dc9 : 0x8090c0 });
  tempGeos.push(topGeo); tempMats.push(topMat);
  const top = new THREE.Mesh(topGeo, topMat);
  top.position.y = 45; top.rotation.x = Math.PI / 2;
  envScene.add(top);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  skyTex.dispose();
  for (let i = 0; i < tempGeos.length; i++) tempGeos[i].dispose();
  for (let i = 0; i < tempMats.length; i++) tempMats[i].dispose();
  return rt.texture;
}

function getMainlandFogDensity() {
  return (city && city.getTimeOfDay && city.getTimeOfDay() === 'day') ? 0.00048 : 0.0018;
}

function getCityTimeOfDay() {
  return (city && city.getTimeOfDay) ? city.getTimeOfDay() : 'night';
}

function syncSceneFog() {
  if (!scene.fog) return;
  const isDay = (getCityTimeOfDay() === 'day');
  if (state.isUnderground) {
    if (scene.fog.color && typeof scene.fog.color.setHex === 'function') scene.fog.color.setHex(0x0c1018);
    scene.fog.density = 0.0085;
    return;
  }
  if (scene.fog.color && typeof scene.fog.color.setHex === 'function') {
    scene.fog.color.setHex(isDay ? 0x8cb7db : 0x0c1322);
  }
  if (state.onPlane || state.onUfo) scene.fog.density = 0.00022;
  else if (isDay) scene.fog.density = 0.00048;
  else if (state.onIsland || state.onFerry) scene.fog.density = 0.0014;
  else scene.fog.density = 0.0018;
}

function setCityTimeOfDay(mode, fromNet, byName) {
  const tod = (mode === 'day') ? 'day' : 'night';
  const isDay = (tod === 'day');
  if (city && city.setTimeOfDay) city.setTimeOfDay(tod);
  if (islands && islands.setTimeOfDay) islands.setTimeOfDay(isDay);
  if (traffic && traffic.setTimeOfDay) traffic.setTimeOfDay(isDay);
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    if (isDay) document.body.classList.add('day-mode');
    else document.body.classList.remove('day-mode');
  }
  if (!IS_LITE_HW) {
    try {
      if (window.FOD2_PBR && window.FOD2_PBR.applyPhotographicEnvMap) {
        window.FOD2_PBR.applyPhotographicEnvMap(renderer, scene, isDay);
      } else if (isDay) {
        if (!dayEnvMap) dayEnvMap = buildCityEnvMap(renderer, true);
        scene.environment = dayEnvMap;
      } else {
        if (!nightEnvMap) nightEnvMap = buildCityEnvMap(renderer, false);
        scene.environment = nightEnvMap;
      }
    } catch (e) { }
  }
  if (renderer && typeof renderer.toneMappingExposure === 'number') {
    renderer.toneMappingExposure = isDay ? 1.02 : 1.06;
  }
  if (bloomPass) {
    bloomPass.enabled = true;
    bloomPass.strength = isDay ? 0.24 : 0.82;
    bloomPass.radius = isDay ? 0.36 : 0.50;
    bloomPass.threshold = isDay ? 1.02 : 0.80;
  }
  if (outputEncodingPass && outputEncodingPass.uniforms && outputEncodingPass.uniforms.uIsDay) {
    outputEncodingPass.uniforms.uIsDay.value = isDay ? 1.0 : 0.0;
  }
  syncSceneFog();
  const todBadge = document.getElementById('tod-badge');
  if (todBadge) {
    todBadge.innerText = isDay ? '☀️ DAYTIME' : '🌙 NIGHTTIME';
    todBadge.className = isDay ? 'tag tod-day' : 'tag tod-night';
  }
  if (!fromNet && window.multiplayer && window.multiplayer.sendTimeOfDay) {
    window.multiplayer.sendTimeOfDay(tod);
  }
  if (fromNet && byName && typeof showAnnouncement === 'function') {
    showAnnouncement(`${isDay ? '☀️ DAYTIME' : '🌙 NIGHTTIME'} IN TORONTO (${String(byName).toUpperCase()})`, 2200);
  }
  return tod;
}

// --- Bloom post-processing (lit windows, neon, lamps, CN Tower LEDs glow) ---
let composer = null, bloomPass = null, outputEncodingPass = null;
function setupPostFX() {
  if (IS_PERF_HW) return; // Single-pass fast render on Windows integrated GPUs, Chromebooks & Lite hardware
  if (!THREE.EffectComposer || !THREE.RenderPass || !THREE.UnrealBloomPass) return; // scripts not loaded: plain render
  const pr = (renderer && typeof renderer.getPixelRatio === 'function') ? renderer.getPixelRatio() : 1;
  const size = (renderer && typeof renderer.getDrawingBufferSize === 'function')
    ? renderer.getDrawingBufferSize(new THREE.Vector2())
    : new THREE.Vector2(window.innerWidth, window.innerHeight);
  const caps = (renderer && renderer.capabilities) ? renderer.capabilities : {};
  const gl = (renderer && typeof renderer.getContext === 'function') ? renderer.getContext() : null;
  const supportsHalfFloatRT = !!(
    THREE.HalfFloatType && caps.isWebGL2 && gl && typeof gl.getExtension === 'function' &&
    (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  );
  let rt;
  if (pr < 1.75 && caps.isWebGL2 && THREE.WebGLMultisampleRenderTarget) {
    // Only allocate a multisample RT when MSAA samples > 0; RGBA8 avoids ANGLE/Metal MSAA HalfFloat FBO issues
    rt = new THREE.WebGLMultisampleRenderTarget(size.x, size.y, { format: THREE.RGBAFormat });
    rt.samples = 2;
  } else if (THREE.WebGLRenderTarget) {
    const rtOpts = { format: THREE.RGBAFormat };
    if (supportsHalfFloatRT) rtOpts.type = THREE.HalfFloatType;
    rt = new THREE.WebGLRenderTarget(size.x, size.y, rtOpts);
  }
  composer = new THREE.EffectComposer(renderer, rt);
  composer.setPixelRatio(pr);
  composer.setSize(window.innerWidth, window.innerHeight);
  composer.addPass(new THREE.RenderPass(scene, camera));
  const isDayInit = (getCityTimeOfDay() === 'day');
  const halfW = Math.max(1, Math.floor(window.innerWidth * 0.5));
  const halfH = Math.max(1, Math.floor(window.innerHeight * 0.5));
  bloomPass = new THREE.UnrealBloomPass(
    new THREE.Vector2(halfW, halfH),
    isDayInit ? 0.24 : 0.82,
    isDayInit ? 0.36 : 0.50,
    isDayInit ? 1.02 : 0.80
  );
  bloomPass.setSize(halfW, halfH);
  composer.addPass(bloomPass);
  if (THREE.ShaderPass && THREE.sRGBEncoding !== undefined && renderer.outputEncoding === THREE.sRGBEncoding) {
    outputEncodingPass = new THREE.ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uTexel: { value: new THREE.Vector2(1.0 / Math.max(1, window.innerWidth), 1.0 / Math.max(1, window.innerHeight)) },
        uIsDay: { value: isDayInit ? 1.0 : 0.0 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D tDiffuse;',
        'uniform vec2 uTexel;',
        'uniform float uIsDay;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec4 c0 = texture2D(tDiffuse, vUv);',
        '  // Crisp 5-tap micro-clarity unsharp mask (eliminates soft WebGL blur on brick, glass & asphalt!)',
        '  vec3 blur = (',
        '    texture2D(tDiffuse, vUv + vec2( uTexel.x, 0.0)).rgb +',
        '    texture2D(tDiffuse, vUv + vec2(-uTexel.x, 0.0)).rgb +',
        '    texture2D(tDiffuse, vUv + vec2(0.0,  uTexel.y)).rgb +',
        '    texture2D(tDiffuse, vUv + vec2(0.0, -uTexel.y)).rgb',
        '  ) * 0.25;',
        '  vec3 col = clamp(c0.rgb + (c0.rgb - blur) * 0.22, 0.0, 4.0);',
        '  // Filmic warm-highlight / cool-shadow split-tone grade (Golden-Hour Toronto cinematic look)',
        '  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));',
        '  vec3 shadowTint = mix(vec3(0.95, 0.97, 1.05), vec3(0.93, 0.97, 1.06), uIsDay);',
        '  vec3 hiTint = mix(vec3(1.03, 1.01, 0.97), vec3(1.06, 1.01, 0.94), uIsDay);',
        '  col *= mix(shadowTint, hiTint, smoothstep(0.10, 0.78, luma));',
        '  // Gentle cinematic S-curve contrast & natural saturation pop',
        '  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.08);',
        '  col = col * (0.98 + 0.08 * smoothstep(0.0, 1.0, luma));',
        '  // Subtle cinematic edge vignette (keeps center crisp while grounding the frame)',
        '  vec2 q = vUv - 0.5;',
        '  float vig = 1.0 - dot(q, q) * 0.34;',
        '  gl_FragColor = vec4(max(col * vig, 0.0), c0.a);',
        '  #include <encodings_fragment>',
        '}'
      ].join('\n')
    });
    if (outputEncodingPass.material) outputEncodingPass.material.toneMapped = false;
    composer.addPass(outputEncodingPass);
  }
}

// Build Toronto City from real OpenStreetMap data with CN Tower Peace Sanctuary
const city = (typeof window.buildTorontoCity === 'function') ? window.buildTorontoCity(scene) : null;
// Build Dedicated Toronto Islands Archipelago asynchronously after initial UI paint (or on demand)
let islands = null;
if (typeof window !== 'undefined') window.islands = null;
let traffic = null;
let _initialEnemiesSpawned = false;

function shouldShowDetailedIslands() {
  // city.js already renders the lightweight merged 3D Toronto Islands skyline silhouette, beaches,
  // Ferris wheel, lighthouse & airport across the harbour during Downtown play & Sky Flight!
  // Only show the 2,800-mesh close-up walkable islands.js detail world when near/over the harbour (z > 520) or riding across!
  const zThresh = IS_LITE_HW ? 600 : (IS_PERF_HW ? 520 : 340);
  return !!(player.pos.z > zThresh || state.onFerry || state.onIsland || state.onPlane);
}

function ensureIslandsLoaded() {
  if (islands || typeof window.buildTorontoIslands !== 'function') return islands;
  islands = window.buildTorontoIslands(scene);
  if (typeof window !== 'undefined') window.islands = islands;
  if (islands && islands.setTimeOfDay) {
    islands.setTimeOfDay(getCityTimeOfDay() === 'day');
  }
  if (window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.optimizeIslands) {
    window.FOD_SCENE_OPT.optimizeIslands(islands);
  }
  if (islands && islands.group) {
    islands.group.visible = shouldShowDetailedIslands();
  }
  if (typeof renderer !== 'undefined' && renderer.compile) {
    try { renderer.compile(scene, camera); } catch (_) {}
  }
  return islands;
}

function ensureTrafficLoaded() {
  if (traffic || !city || typeof window.createTraffic !== 'function') return traffic;
  traffic = window.createTraffic(scene, city, audio, { count: IS_LITE_HW ? 16 : (IS_BALANCED_HW ? 22 : 30) });
  if (traffic && traffic.setTimeOfDay) {
    traffic.setTimeOfDay(getCityTimeOfDay() === 'day');
  }
  if (window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.optimizeTraffic) {
    window.FOD_SCENE_OPT.optimizeTraffic(scene, traffic);
  }
  // Pre-compile active WebGL shader programs behind the Start Screen so first camera pans never stutter!
  if (!window._fodShadersWarmed && typeof renderer !== 'undefined' && renderer.compile) {
    window._fodShadersWarmed = true;
    setTimeout(() => { try { renderer.compile(scene, camera); } catch (e) { } }, 120);
  }
  return traffic;
}

const player = {
  pos: camera.position,
  velocity: new THREE.Vector3(),
  yaw: 0,
  pitch: 0,
  isGrounded: true,
  bobTimer: 0,
  speed: 11.8,        // Always-on Hero Run speed across big Toronto!
  sprintSpeed: 11.8,
  walkSpeed: 5.4,     // Optional slow scenic walk when holding Shift
  jumpStrength: 9.2
};

// Curated Toronto landmark tour index & initial player spawn
let currentTourIndex = 0;
if (city && city.start) {
  player.pos.set(city.start.x, 1.7, city.start.z);
  player.yaw = city.startYaw;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = city.startYaw;
  if (city.spawnLocations && city.start.index !== undefined) {
    currentTourIndex = city.start.index;
  }
}

// Colliders array (for fallback or supplemental obstacles)
const colliders = [];

// Texture Generators
function createProceduralTexture(type) {
  const canvas = document.createElement('canvas');
  const size = (type === 'crate') ? 512 : 256;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (type === 'wall') {
    ctx.fillStyle = '#1c202a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#2d3345';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 248);
  } else if (type === 'floor') {
    ctx.fillStyle = '#111318';
    ctx.fillRect(0, 0, 256, 256);
  } else if (type === 'crate') {
    ctx.fillStyle = '#8d5b2b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#623c1a';
    ctx.fillRect(24, 24, 464, 464);
    // Horizontal wood planks and grain detail
    for (let y = 32; y < 480; y += 64) {
      ctx.fillStyle = ((y / 64) % 2 === 0) ? 'rgba(138,88,42,0.28)' : 'rgba(62,36,16,0.28)';
      ctx.fillRect(24, y, 464, 58);
      ctx.fillStyle = 'rgba(28,15,6,0.55)';
      ctx.fillRect(24, y + 58, 464, 4);
    }
    for (let g = 0; g < 60; g++) {
      ctx.fillStyle = (g % 2 === 0) ? 'rgba(42,24,10,0.22)' : 'rgba(176,120,66,0.16)';
      ctx.fillRect(28, 30 + ((g * 37) % 452), 456, 2);
    }
    // Outer frame + diagonal brace + steel corner brackets
    ctx.strokeStyle = '#3d2510';
    ctx.lineWidth = 26;
    ctx.strokeRect(16, 16, 480, 480);
    ctx.beginPath();
    ctx.moveTo(18, 18); ctx.lineTo(494, 494);
    ctx.moveTo(494, 18); ctx.lineTo(18, 494);
    ctx.stroke();
    ctx.fillStyle = '#48505c';
    ctx.fillRect(8, 8, 48, 48); ctx.fillRect(456, 8, 48, 48);
    ctx.fillRect(8, 456, 48, 48); ctx.fillRect(456, 456, 48, 48);
    ctx.fillStyle = '#ffea00';
    ctx.font = 'bold 68px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SUPPLY', 256, 276);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  if (THREE.sRGBEncoding !== undefined && renderer && renderer.outputEncoding === THREE.sRGBEncoding) {
    texture.encoding = THREE.sRGBEncoding;
  }
  return texture;
}

function upgradeSceneTextureQuality() {
  if (!scene || typeof scene.traverse !== 'function') return;
  const caps = (renderer && renderer.capabilities) ? renderer.capabilities : {};
  const maxAniso = (!IS_PERF_HW && typeof caps.getMaxAnisotropy === 'function')
    ? Math.max(1, Math.min(16, caps.getMaxAnisotropy() || 1))
    : 1;
  const srgbOn = (THREE.sRGBEncoding !== undefined && renderer && renderer.outputEncoding === THREE.sRGBEncoding);
  const seen = new Set();
  const slots = ['map', 'emissiveMap', 'roughnessMap', 'bumpMap', 'normalMap', 'alphaMap'];
  const upgradeMat = (mat) => {
    if (!mat) return;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const tex = mat[slot];
      if (!tex || seen.has(tex)) continue;
      seen.add(tex);
      if (typeof tex.anisotropy === 'number' && maxAniso > 1) {
        tex.anisotropy = Math.max(tex.anisotropy, maxAniso);
      }
      if (srgbOn && (slot === 'map' || slot === 'emissiveMap') && tex.encoding !== THREE.sRGBEncoding) {
        tex.encoding = THREE.sRGBEncoding;
      }
    }
  };
  scene.traverse((obj) => {
    const mat = obj && obj.material;
    if (!mat) return;
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) upgradeMat(mat[i]);
    } else {
      upgradeMat(mat);
    }
  });
}

const crateTex = createProceduralTexture('crate');

if (city) {
  // Lighting, fog and sky are owned by city.js (buildTorontoCity).
  setCityTimeOfDay(city.getTimeOfDay ? city.getTimeOfDay() : 'night', true);
  upgradeSceneTextureQuality();
  if (window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.optimizeCity) {
    window.FOD_SCENE_OPT.optimizeCity(scene, city, [camera]);
  }
  const todBadgeEl = document.getElementById('tod-badge');
  if (todBadgeEl) {
    todBadgeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextTod = getCityTimeOfDay() === 'day' ? 'night' : 'day';
      setCityTimeOfDay(nextTod, false);
      showAnnouncement(nextTod === 'day' ? '☀️ SWITCHED TO TORONTO DAYTIME' : '🌙 SWITCHED TO TORONTO NIGHTTIME', 2000);
    });
  }
} else {
  // Fallback Indoor Enclosed Arena if map data failed to load
  scene.fog = new THREE.FogExp2(0x0a0c12, 0.038);
  const ambLight = new THREE.AmbientLight(0x2a2f3d, 1.4);
  scene.add(ambLight);

  const mainLight = new THREE.PointLight(0xff4422, 2.8, 45);
  mainLight.position.set(0, 6, 0);
  scene.add(mainLight);

  const floorTex = createProceduralTexture('floor');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const wallTex = createProceduralTexture('wall');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.65 });
  function addWall(x, z, width, depth, height = 6.2) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
    wall.position.set(x, height / 2, z);
    scene.add(wall);
    colliders.push({ box: new THREE.Box3().setFromObject(wall), mesh: wall });
  }
  addWall(0, -40, 80, 2.5); addWall(0, 40, 80, 2.5);
  addWall(-40, 0, 2.5, 80); addWall(40, 0, 2.5, 80);
}

// ============================================================================
// 3D FIRST-PERSON VIEWMODEL — stylised armoured gauntlets + kicking leg
// ============================================================================
const armsRig = new THREE.Group();
camera.add(armsRig);
scene.add(camera);

// A small key light that rides with the camera so the hands always read,
// even in dark alleys between street lamps (standard FPS viewmodel trick).
const viewmodelLight = new THREE.PointLight(0xffe2c4, 0.3, 1.6, 2);
viewmodelLight.position.set(0.45, 0.5, 0.2);
camera.add(viewmodelLight);

// Rounded box: a box whose vertices are pushed onto a rounded shell, with
// smooth analytic normals. Gives soft, organic shapes without extra libraries.
function roundedBoxGeo(w, h, d, r, seg = 3) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.attributes.position, n = g.attributes.normal;
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
  const v = new THREE.Vector3(), c = new THREE.Vector3(), off = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -ix, ix), THREE.MathUtils.clamp(v.y, -iy, iy), THREE.MathUtils.clamp(v.z, -iz, iz));
    off.subVectors(v, c);
    if (off.lengthSq() < 1e-12) off.fromBufferAttribute(n, i);
    off.normalize();
    p.setXYZ(i, c.x + off.x * r, c.y + off.y * r, c.z + off.z * r);
    n.setXYZ(i, off.x, off.y, off.z);
  }
  return g;
}

const VM_MATS = {
  brass: new THREE.MeshStandardMaterial({ color: 0xd9a845, roughness: 0.22, metalness: 1.0 }),
  denim: new THREE.MeshStandardMaterial({ color: 0x232c3d, roughness: 0.9, metalness: 0.0 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x2b1e16, roughness: 0.38, metalness: 0.05 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.95, metalness: 0.0 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.3, metalness: 1.0 }),
  lace: new THREE.MeshStandardMaterial({ color: 0x6b5232, roughness: 0.9, metalness: 0.0 })
};

function buildArmMesh(isLeft = false) {
  // Stylised armoured gauntlet: the original chunky block look, but beveled,
  // layered and properly lit instead of raw boxes.
  const arm = new THREE.Group();
  arm.rotation.order = 'YXZ';
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x2a303b, roughness: 0.35, metalness: 0.8 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.7, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb8432c, roughness: 0.4, metalness: 0.6 });

  const bracer = new THREE.Mesh(roundedBoxGeo(0.12, 0.11, 0.68, 0.035), padMat);
  bracer.position.z = 0.04; arm.add(bracer);
  const plate = new THREE.Mesh(roundedBoxGeo(0.13, 0.05, 0.3, 0.02), plateMat);
  plate.position.set(0, 0.045, -0.13); arm.add(plate);
  const stripe = new THREE.Mesh(roundedBoxGeo(0.022, 0.052, 0.28, 0.008), trimMat);
  stripe.position.set(0, 0.05, -0.13); arm.add(stripe);
  const cuff = new THREE.Mesh(roundedBoxGeo(0.14, 0.13, 0.05, 0.02), plateMat);
  cuff.position.z = -0.3; arm.add(cuff);

  const fist = new THREE.Group(); fist.position.z = -0.41; arm.add(fist);
  fist.add(new THREE.Mesh(roundedBoxGeo(0.15, 0.13, 0.15, 0.04), padMat));
  const knuckles = new THREE.Mesh(roundedBoxGeo(0.155, 0.075, 0.05, 0.02), plateMat);
  knuckles.position.set(0, 0.025, -0.065); fist.add(knuckles);
  const fingerSeam = new THREE.Mesh(roundedBoxGeo(0.15, 0.006, 0.02, 0.003), padMat);
  [-0.035, 0, 0.035].forEach(x => { const m = fingerSeam.clone(); m.scale.set(0.04, 8, 1); m.position.set(x, -0.025, -0.075); fist.add(m); });
  const thumb = new THREE.Mesh(roundedBoxGeo(0.04, 0.045, 0.09, 0.016), padMat);
  thumb.position.set((isLeft ? 1 : -1) * 0.07, -0.025, -0.03); fist.add(thumb);

  const brass = new THREE.Group();
  const spikeGeo = new THREE.ConeGeometry(0.014, 0.04, 8);
  [-0.054, -0.018, 0.018, 0.054].forEach(x => {
    const sp = new THREE.Mesh(spikeGeo, VM_MATS.brass);
    sp.rotation.x = -Math.PI / 2; sp.position.set(x, 0.03, -0.105); brass.add(sp);
  });
  brass.visible = false; fist.add(brass);
  arm.userData.brass = brass;
  return arm;
}

const rightArm = (window.FOD2_PBR && window.FOD2_PBR.buildRealisticArmMesh) ? window.FOD2_PBR.buildRealisticArmMesh(false, VM_MATS) : buildArmMesh(false);
armsRig.add(rightArm);
const leftArm = (window.FOD2_PBR && window.FOD2_PBR.buildRealisticArmMesh) ? window.FOD2_PBR.buildRealisticArmMesh(true, VM_MATS) : buildArmMesh(true);
armsRig.add(leftArm);
armsRig.traverse((o) => { o.frustumCulled = false; });

// ---------------------------------------------------------------------------
// Kicking leg: hip pivot -> thigh -> knee pivot -> shin -> boot (sole faces
// the target at full extension, like a real push kick seen from first person)
// ---------------------------------------------------------------------------
function buildKickLeg() {
  const hip = new THREE.Group();
  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.44, 16), VM_MATS.denim);
  thigh.position.y = -0.22;
  hip.add(thigh);

  const knee = new THREE.Group();
  knee.position.y = -0.44;
  hip.add(knee);
  const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10), VM_MATS.denim);
  knee.add(kneeCap);
  const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.064, 0.42, 16), VM_MATS.denim);
  shin.position.y = -0.21;
  knee.add(shin);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.082, 0.05, 16), VM_MATS.denim);
  hem.position.y = -0.36;
  knee.add(hem);

  // Combat boot (toe toward -Z when the leg hangs straight down)
  const boot = new THREE.Group();
  boot.position.y = -0.44;
  knee.add(boot);
  const shaft = new THREE.Mesh(roundedBoxGeo(0.118, 0.17, 0.13, 0.04), VM_MATS.leather);
  shaft.position.set(0, 0.02, 0.01);
  boot.add(shaft);
  const vamp = new THREE.Mesh(roundedBoxGeo(0.112, 0.085, 0.25, 0.038), VM_MATS.leather);
  vamp.position.set(0, -0.06, -0.07);
  boot.add(vamp);
  const toeCap = new THREE.Mesh(roundedBoxGeo(0.114, 0.072, 0.075, 0.034), VM_MATS.leather);
  toeCap.position.set(0, -0.068, -0.172);
  boot.add(toeCap);
  // Midsole + lugged outsole
  const sole = new THREE.Mesh(roundedBoxGeo(0.128, 0.03, 0.32, 0.012), VM_MATS.rubber);
  sole.position.set(0, -0.112, -0.062);
  boot.add(sole);
  const heel = new THREE.Mesh(roundedBoxGeo(0.124, 0.032, 0.085, 0.01), VM_MATS.rubber);
  heel.position.set(0, -0.14, 0.05);
  boot.add(heel);
  const lugGeo = roundedBoxGeo(0.11, 0.014, 0.022, 0.005);
  for (let i = 0; i < 6; i++) {
    const lug = new THREE.Mesh(lugGeo, VM_MATS.rubber);
    lug.position.set(0, -0.131, -0.2 + i * 0.03);
    boot.add(lug);
  }
  // Laces + steel eyelets
  const laceGeo = roundedBoxGeo(0.07, 0.008, 0.01, 0.003);
  const eyeletGeo = new THREE.SphereGeometry(0.006, 6, 4);
  for (let i = 0; i < 6; i++) {
    const y = -0.01 + i * 0.022, z = -0.11 + i * 0.022;
    const lace = new THREE.Mesh(laceGeo, VM_MATS.lace);
    lace.position.set(0, y, z - 0.02);
    lace.rotation.x = -0.9;
    boot.add(lace);
    [-1, 1].forEach(sx => {
      const e = new THREE.Mesh(eyeletGeo, VM_MATS.steel);
      e.position.set(sx * 0.04, y, z - 0.02);
      boot.add(e);
    });
  }

  boot.scale.setScalar(1.5);
  hip.userData = { knee, boot };
  return hip;
}

const kickLeg = buildKickLeg();
kickLeg.position.set(0.17, -0.3, 0.1);
kickLeg.scale.setScalar(1.3);
kickLeg.rotation.order = 'YXZ';
kickLeg.visible = false;
armsRig.add(kickLeg);

// Kept for backward compatibility with any code that toggles bootGroup
const bootGroup = kickLeg;

// Canadian Hockey Stick for Berserk Rage Mode
function buildHockeyStickMesh() {
  const stickGroup = new THREE.Group();

  const mapleMat = new THREE.MeshStandardMaterial({
    color: 0xdfad7b,
    roughness: 0.4,
    metalness: 0.1
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x242426,
    roughness: 0.35,
    metalness: 0.3
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xd90429, // Team Canada Crimson Red
    roughness: 0.35,
    metalness: 0.2
  });
  const whiteTapeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f5, // Hockey friction tape
    roughness: 0.85,
    metalness: 0.05
  });
  const blackBladeMat = new THREE.MeshStandardMaterial({
    color: 0x18181b, // Black cloth tape on blade
    roughness: 0.9,
    metalness: 0.05
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c, // Red Canadian Hockey Glove
    roughness: 0.55,
    metalness: 0.2
  });
  const gloveCuffMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    metalness: 0.1
  });

  // 1. RECTANGULAR COMPOSITE SHAFT
  // Length from y = -0.55 up to y = +0.40 (total 0.95m)
  const shaftGeo = new THREE.BoxGeometry(0.032, 0.95, 0.022);
  const shaft = new THREE.Mesh(shaftGeo, carbonMat);
  shaft.position.set(0, -0.05, 0);
  stickGroup.add(shaft);

  // Maple wood face inlay along front of shaft
  const inlayGeo = new THREE.BoxGeometry(0.028, 0.92, 0.003);
  const inlay = new THREE.Mesh(inlayGeo, mapleMat);
  inlay.position.set(0, -0.05, 0.011);
  stickGroup.add(inlay);

  // Butt-end grip tape at bottom handle
  const buttKnob = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.06, 0.028), whiteTapeMat);
  buttKnob.position.set(0, -0.52, 0);
  stickGroup.add(buttKnob);

  const buttGrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.025), whiteTapeMat);
  buttGrip.position.set(0, -0.42, 0);
  stickGroup.add(buttGrip);

  // Canadian Decals & Racing Stripes on upper shaft
  const stripeGeo1 = new THREE.BoxGeometry(0.035, 0.08, 0.025);
  const stripe1 = new THREE.Mesh(stripeGeo1, redMat);
  stripe1.position.set(0, 0.10, 0);
  stickGroup.add(stripe1);

  const stripeGeo2 = new THREE.BoxGeometry(0.035, 0.03, 0.025);
  const stripe2 = new THREE.Mesh(stripeGeo2, whiteTapeMat);
  stripe2.position.set(0, 0.16, 0);
  stickGroup.add(stripe2);

  const stripeGeo3 = new THREE.BoxGeometry(0.035, 0.08, 0.025);
  const stripe3 = new THREE.Mesh(stripeGeo3, redMat);
  stripe3.position.set(0, 0.22, 0);
  stickGroup.add(stripe3);

  // 2. THE TOP: HOSEL + ONE-PIECE CURVED, TAPED BLADE
  // The blade is a single extruded silhouette (heel -> rounded toe) that is then
  // bent along a curve, so it reads as one smooth hooked blade instead of boxes.
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(0, 0.40, 0);

  const BLADE_LEN = 0.30;   // heel to toe (m)
  const BLADE_H = 0.074;    // blade height at the heel
  const BLADE_T = 0.012;    // blade thickness
  const PHI0 = 0.35, PHI1 = 1.5;               // blade direction at heel -> toe (the hook)
  const BEND_K = (PHI1 - PHI0) / BLADE_LEN;    // curvature (rad per metre)
  const RISE = 0.1;                            // toe sits slightly higher than the heel
  const HEEL = new THREE.Vector3(-0.03, 0.035, -0.01);

  // Map flat blade coordinates (u along length, v up the height, w through the
  // thickness) onto the curved blade. Centreline is the integral of a direction
  // vector whose angle grows linearly: d(phi) = (-cos phi, 0, -sin phi).
  function bendBladePoint(u, v, w, out) {
    const phi = PHI0 + BEND_K * u;
    const cx = -(Math.sin(phi) - Math.sin(PHI0)) / BEND_K;
    const cz = (Math.cos(phi) - Math.cos(PHI0)) / BEND_K;
    // n = horizontal normal to the blade face
    out.set(HEEL.x + cx + Math.sin(phi) * w, HEEL.y + v + RISE * u, HEEL.z + cz - Math.cos(phi) * w);
    return out;
  }
  function bendGeometry(geo) {
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      bendBladePoint(p.getX(i), p.getY(i), p.getZ(i), v);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Blade silhouette: straight heel, gently rising top edge, rounded toe.
  // Edges are subdivided so the bend stays smooth.
  const outline = new THREE.Shape();
  const SEG = 28, TOE_R = 0.034, toeStart = BLADE_LEN - TOE_R;
  outline.moveTo(0, 0);
  for (let i = 1; i <= SEG; i++) outline.lineTo(toeStart * i / SEG, 0.004 * Math.sin(Math.PI * i / SEG)); // slight rocker
  const topAt = u => BLADE_H + 0.006 * (u / BLADE_LEN);
  const toeCy = topAt(toeStart) / 2, toeRy = topAt(toeStart) / 2;
  for (let i = 1; i <= 12; i++) {            // elliptical toe
    const a = -Math.PI / 2 + Math.PI * i / 12;
    outline.lineTo(toeStart + Math.cos(a) * TOE_R, toeCy + Math.sin(a) * toeRy);
  }
  for (let i = SEG - 1; i >= 0; i--) outline.lineTo(toeStart * i / SEG, topAt(toeStart * i / SEG));
  outline.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(outline, {
    depth: BLADE_T, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 4
  });
  bladeGeo.translate(0, 0, -BLADE_T / 2);
  bendGeometry(bladeGeo);

  // Cloth tape texture: black wrap with overlapping diagonal passes + puck scuffs
  const tapeCanvas = document.createElement('canvas');
  tapeCanvas.width = 512; tapeCanvas.height = 128;
  const tctx = tapeCanvas.getContext('2d');
  tctx.fillStyle = '#16171a'; tctx.fillRect(0, 0, 512, 128);
  for (let x = -128; x < 640; x += 22) {          // tape overlap seams
    tctx.strokeStyle = 'rgba(255,255,255,0.09)'; tctx.lineWidth = 2;
    tctx.beginPath(); tctx.moveTo(x, 0); tctx.lineTo(x + 40, 128); tctx.stroke();
    tctx.strokeStyle = 'rgba(0,0,0,0.5)'; tctx.lineWidth = 1;
    tctx.beginPath(); tctx.moveTo(x + 2, 0); tctx.lineTo(x + 42, 128); tctx.stroke();
  }
  for (let i = 0; i < 2500; i++) {                // cloth weave
    tctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`;
    tctx.fillRect(Math.random() * 512, Math.random() * 128, 1, 1);
  }
  for (let i = 0; i < 9; i++) {                   // grey puck marks near the middle of the blade
    tctx.fillStyle = `rgba(140,140,150,${0.15 + Math.random() * 0.2})`;
    tctx.beginPath();
    tctx.ellipse(150 + Math.random() * 220, 30 + Math.random() * 70, 6 + Math.random() * 16, 2 + Math.random() * 4, Math.random(), 0, Math.PI * 2);
    tctx.fill();
  }
  const tapeTex = new THREE.CanvasTexture(tapeCanvas);
  tapeTex.wrapS = tapeTex.wrapT = THREE.RepeatWrapping;
  tapeTex.repeat.set(1 / BLADE_LEN, 1 / 0.08);    // ExtrudeGeometry UVs are in metres
  const bladeTapeMat = new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.92, metalness: 0.0 });

  const blade = new THREE.Mesh(bladeGeo, bladeTapeMat);
  bladeGroup.add(blade);

  // White tape band at the heel (a common way players finish the wrap)
  const heelBand = new THREE.ExtrudeGeometry((() => {
    const sh = new THREE.Shape();
    sh.moveTo(0.012, -0.002); sh.lineTo(0.034, -0.002); sh.lineTo(0.034, topAt(0.034) + 0.002); sh.lineTo(0.012, topAt(0.012) + 0.002); sh.closePath();
    return sh;
  })(), { depth: BLADE_T + 0.003, bevelEnabled: false });
  heelBand.translate(0, 0, -(BLADE_T + 0.003) / 2);
  bendGeometry(heelBand);
  bladeGroup.add(new THREE.Mesh(heelBand, whiteTapeMat));

  // Hosel: tapered neck from the top of the shaft into the heel of the blade
  const heelTop = bendBladePoint(0.004, BLADE_H * 0.55, 0, new THREE.Vector3());
  const neckLen = heelTop.length();
  const hosel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, neckLen, 10), carbonMat);
  hosel.position.copy(heelTop).multiplyScalar(0.5);
  hosel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), heelTop.clone().normalize());
  bladeGroup.add(hosel);

  // Red maple leaf decal, bent onto both faces of the blade near the heel
  const leaf = new THREE.Shape();
  const leafPts = [
    [0, 1], [0.18, 0.62], [0.42, 0.74], [0.36, 0.38], [0.72, 0.52], [0.62, 0.32], [0.92, 0.2],
    [0.5, -0.18], [0.56, -0.36], [0.06, -0.3], [0.06, -0.62], [-0.06, -0.62], [-0.06, -0.3],
    [-0.56, -0.36], [-0.5, -0.18], [-0.92, 0.2], [-0.62, 0.32], [-0.72, 0.52], [-0.36, 0.38], [-0.42, 0.74], [-0.18, 0.62]
  ];
  leafPts.forEach(([x, y], i) => (i ? leaf.lineTo(x, y) : leaf.moveTo(x, y)));
  leaf.closePath();
  const leafRed = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.4, metalness: 0.1, side: THREE.DoubleSide });
  [1, -1].forEach(side => {
    const g = new THREE.ShapeGeometry(leaf);
    g.scale(0.017, 0.017, 1);
    g.translate(0.075, BLADE_H * 0.5, side * (BLADE_T / 2 + 0.0022));
    bladeGroup.add(new THREE.Mesh(bendGeometry(g), leafRed));
  });

  stickGroup.add(bladeGroup);

  // 3. TWO CANADIAN HOCKEY GLOVES AT HANDLE (BOTTOM)
  // Lower hand (near butt end, y = -0.36)
  const buttGlove = new THREE.Group();
  const bgFist = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.15), gloveMat);
  const bgCuff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.13), gloveCuffMat);
  bgCuff.position.set(0.02, -0.08, 0);
  buttGlove.add(bgFist);
  buttGlove.add(bgCuff);
  buttGlove.position.set(0, -0.36, 0);
  stickGroup.add(buttGlove);

  // Upper hand (guide/power hand, y = -0.12)
  const powerGlove = new THREE.Group();
  const pgFist = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.15), gloveMat);
  const pgCuff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.13), gloveCuffMat);
  pgCuff.position.set(0.02, -0.08, 0);
  powerGlove.add(pgFist);
  powerGlove.add(pgCuff);
  powerGlove.position.set(0, -0.12, 0);
  stickGroup.add(powerGlove);

  // First-person idle stance
  stickGroup.position.set(0.22, -0.26, -0.44);
  stickGroup.rotation.set(-0.22, -0.42, 0.38);
  stickGroup.visible = false;

  return stickGroup;
}

const hockeyStick = buildHockeyStickMesh();
armsRig.add(hockeyStick);

// Legacy static loot crates removed in v3.0.0 — full martial arts arsenal is unlocked immediately
// and gameplay centers on saving Toronto citizens from robots, alien dropships & boss monsters!
const crates = [];
state.totalBoxes = 0;

function spawnCrates() {
  crates.forEach(c => {
    if (c.mesh) scene.remove(c.mesh);
  });
  crates.length = 0;
  const hudSavedEl = document.getElementById('hud-saved');
  if (hudSavedEl) hudSavedEl.innerText = String(state.citizensSaved || 0);
}
spawnCrates();

// Loot Pickups (shared geometries, color materials, additive ground halo instead of PointLight)
const pickups = [];
let _pickupGeo = null;
let _pickupHaloGeo = null;
const _pickupMatCache = {};
const _pickupHaloMatCache = {};

function getEffectGroundY(x, y, z) {
  if (islands && islands.isInsideIslands && islands.isInsideIslands(x, z) && islands.floorAt) {
    return islands.floorAt(x, z, y);
  }
  if (city && city.floorAt) return city.floorAt(x, z, y);
  return 0;
}

function spawnPickup(x, y, z, loot, desc) {
  const group = new THREE.Group();
  group.position.set(x, y + 0.6, z);

  let color = 0xffcc00;
  if (loot === 'KICK') color = 0x00f0ff;
  if (loot === 'SLAM') color = 0xea80fc;
  if (loot === 'HEALTH') color = 0x22c55e;
  if (loot === 'ARMOR') color = 0x38bdf8;

  if (!_pickupGeo) _pickupGeo = new THREE.OctahedronGeometry(0.55, 0);
  if (!_pickupHaloGeo) {
    _pickupHaloGeo = new THREE.RingGeometry(0.45, 0.78, 24);
    if (_pickupHaloGeo.rotateX) _pickupHaloGeo.rotateX(-Math.PI / 2);
  }
  if (!_pickupMatCache[color]) {
    _pickupMatCache[color] = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.65 });
  }
  if (!_pickupHaloMatCache[color]) {
    _pickupHaloMatCache[color] = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  const itemMesh = new THREE.Mesh(_pickupGeo, _pickupMatCache[color]);
  group.add(itemMesh);

  const halo = new THREE.Mesh(_pickupHaloGeo, _pickupHaloMatCache[color]);
  halo.position.y = -0.48;
  group.add(halo);
  scene.add(group);

  pickups.push({
    group: group,
    loot: loot,
    desc: desc,
    initialY: y + 0.6,
    collected: false
  });
}

// 3D Particles (Pooled Blood, Splinters, Debris)
const particles = [];
const _debrisPool = [];
const _debrisMatCache = {};
let _debrisBoxGeo = null;
const MAX_ACTIVE_PARTICLES = 180;

function spawnDebris(x, y, z, colorHex, count = 20, speed = 7) {
  if (!_debrisBoxGeo) _debrisBoxGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  if (!_debrisMatCache[colorHex]) {
    _debrisMatCache[colorHex] = new THREE.MeshBasicMaterial({ color: colorHex });
  }
  const mat = _debrisMatCache[colorHex];
  const floorY = getEffectGroundY(x, Math.max(y, player ? player.pos.y : y), z) + 0.08;
  const maxAdd = Math.max(0, MAX_ACTIVE_PARTICLES - particles.length);
  const spawnCount = Math.min(count, maxAdd);

  for (let i = 0; i < spawnCount; i++) {
    let p = _debrisPool.pop();
    if (!p) {
      const pMesh = new THREE.Mesh(_debrisBoxGeo, mat);
      p = {
        mesh: pMesh,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0,
        floorY: 0.1,
        life: 0, maxLife: 1
      };
    } else {
      p.mesh.material = mat;
    }
    p.mesh.visible = true;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.set(1, 1, 1);
    if (p.mesh.rotation) p.mesh.rotation.set(Math.random() * 3.14, Math.random() * 3.14, 0);
    if (!p.mesh.parent) scene.add(p.mesh);

    const angle = Math.random() * Math.PI * 2;
    const upward = Math.random() * speed + 1.5;
    const spread = Math.random() * speed;
    p.vx = Math.cos(angle) * spread;
    p.vy = upward;
    p.vz = Math.sin(angle) * spread;
    p.rx = (Math.random() - 0.5) * 10;
    p.ry = (Math.random() - 0.5) * 10;
    p.floorY = floorY;
    p.life = 0.6 + Math.random() * 0.4;
    p.maxLife = p.life;
    particles.push(p);
  }
}

// Radial Shockwave Effect for Meteor Slam (pooled, simDt-driven, dynamic surface groundY)
const activeShockwaves = [];
const _shockwavePool = [];
let _shockwaveGeo = null;

function createMeteorShockwave(x, z, groundY) {
  if (!_shockwaveGeo) _shockwaveGeo = new THREE.RingGeometry(0.3, 1.0, 36);
  let sw = _shockwavePool.pop();
  if (!sw) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    const ring = new THREE.Mesh(_shockwaveGeo, mat);
    ring.rotation.x = -Math.PI / 2;
    sw = { ring, radius: 1.0, opacity: 0.95 };
  }
  const baseY = (groundY !== undefined) ? groundY : getEffectGroundY(x, player ? player.pos.y : 0, z);
  sw.radius = 1.0;
  sw.opacity = 0.95;
  sw.ring.visible = true;
  sw.ring.position.set(x, baseY + 0.08, z);
  sw.ring.scale.set(1, 1, 1);
  sw.ring.material.opacity = 0.95;
  if (!sw.ring.parent) scene.add(sw.ring);
  activeShockwaves.push(sw);
}

function updateShockwaves(dt) {
  for (let i = activeShockwaves.length - 1; i >= 0; i--) {
    const sw = activeShockwaves[i];
    sw.radius += dt * 34;
    sw.opacity -= dt * 3.7;
    sw.ring.scale.set(sw.radius, sw.radius, 1);
    sw.ring.material.opacity = Math.max(0, sw.opacity);
    if (sw.opacity <= 0) {
      sw.ring.visible = false;
      activeShockwaves.splice(i, 1);
      if (_shockwavePool.length < 8) _shockwavePool.push(sw);
      else scene.remove(sw.ring);
    }
  }
}

// ============================================================================
// 3D HUMANOID RIVAL FIGHTERS, CIVILIANS & BODY SNATCHERS
// ============================================================================
const enemies = [];

// ---------------------------------------------------------------------------
// MULTIPLAYER ROLE HELPERS
// One browser per room (the host) owns the ambient robots/snatchers/civilians.
// Guests render "mirrors" of them and forward their hits to the host.
// ---------------------------------------------------------------------------
const NET_PREFIX = Math.random().toString(36).slice(2, 6);
let netEnemySeq = 0;
function isNetGuest() {
  return !!(window.multiplayer && window.multiplayer.isGuest && window.multiplayer.isGuest());
}
function isNetHostWithPeers() {
  return !!(window.multiplayer && window.multiplayer.isHostWithPeers && window.multiplayer.isHostWithPeers());
}
// Positions (x,z) of every player whose game we're simulating enemies for (zero per-frame allocs)
const _playerPosPool = [{ x: 0, z: 0 }];
const _playerPosOut = [];
function allPlayerPositions() {
  _playerPosPool[0].x = player.pos.x;
  _playerPosPool[0].z = player.pos.z;
  let count = 1;
  if (isNetHostWithPeers()) {
    window.multiplayer.remotePlayers.forEach(rp => {
      if (!_playerPosPool[count]) _playerPosPool[count] = { x: 0, z: 0 };
      _playerPosPool[count].x = rp.currentPos.x;
      _playerPosPool[count].z = rp.currentPos.z;
      count++;
    });
  }
  _playerPosOut.length = count;
  for (let i = 0; i < count; i++) _playerPosOut[i] = _playerPosPool[i];
  return _playerPosOut;
}
function nearestPlayerDist(x, z) {
  const list = allPlayerPositions();
  let best = Infinity;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < best) best = d;
  }
  return best;
}

// 1. INNOCENT TORONTONIAN CIVILIANS (Friendly - Do NOT hit!)
const CIVILIAN_ARCHETYPES = [
  { name: 'AMARA (KENSINGTON CREATOR)',  kind: 'civilian', title: 'TORONTO CITIZEN', hp: 60, speed: 2.7, damage: 0, scale: 0.96, skinColor: 0x4a2a19, hairColor: 0x141418, vestColor: 0xf59e0b, pantsColor: 0x1e293b, wrapColor: 0x4a2a19, bootColor: 0x111827, hairStyle: 'afro',     faceShape: 'soft',    tagClass: 'civ' },
  { name: 'WEI (SPADINA ARCHITECT)',     kind: 'civilian', title: 'TORONTO CITIZEN', hp: 60, speed: 2.7, damage: 0, scale: 0.98, skinColor: 0xeac09a, hairColor: 0x111827, vestColor: 0x0284c7, pantsColor: 0x1e293b, wrapColor: 0xeac09a, bootColor: 0x0f172a, hairStyle: 'short',    faceShape: 'angular', tagClass: 'civ' },
  { name: 'PRIYA (BAY ST ANALYST)',      kind: 'civilian', title: 'TORONTO CITIZEN', hp: 58, speed: 2.8, damage: 0, scale: 0.94, skinColor: 0x9c623c, hairColor: 0x181312, vestColor: 0x0d9488, pantsColor: 0x1f2937, wrapColor: 0x9c623c, bootColor: 0x111827, hairStyle: 'long',     faceShape: 'oval',    tagClass: 'civ' },
  { name: 'MARCUS (EGLINTON MUSICIAN)',  kind: 'civilian', title: 'TORONTO CITIZEN', hp: 68, speed: 2.9, damage: 0, scale: 1.03, skinColor: 0x3b2114, hairColor: 0x0f0f12, vestColor: 0xdc2626, pantsColor: 0x18181b, wrapColor: 0x3b2114, bootColor: 0xf8fafc, hairStyle: 'locs',     faceShape: 'broad',   tagClass: 'civ' },
  { name: 'FATIMA (DANFORTH BAKER)',     kind: 'civilian', title: 'TORONTO CITIZEN', hp: 58, speed: 2.6, damage: 0, scale: 0.95, skinColor: 0xc88d60, hairColor: 0x1e293b, vestColor: 0x7c3aed, pantsColor: 0x1e293b, wrapColor: 0xc88d60, bootColor: 0x1f2937, hairStyle: 'headwrap', bandanaColor: 0x6d28d9, faceShape: 'soft', tagClass: 'civ' },
  { name: 'LIAM (OSSINGTON BARISTA)',    kind: 'civilian', title: 'TORONTO CITIZEN', hp: 60, speed: 2.8, damage: 0, scale: 0.99, skinColor: 0xf5d5b8, hairColor: 0x9a3412, vestColor: 0x16a34a, pantsColor: 0x334155, wrapColor: 0xf5d5b8, bootColor: 0x292524, hairStyle: 'spiky',    faceShape: 'oval',    tagClass: 'civ' },
  { name: 'SOFIA (HARBOURFRONT RUNNER)', kind: 'civilian', title: 'TORONTO CITIZEN', hp: 65, speed: 3.2, damage: 0, scale: 0.95, skinColor: 0xd49a6c, hairColor: 0x3b2314, vestColor: 0xec4899, pantsColor: 0x18181b, wrapColor: 0xd49a6c, bootColor: 0xf8fafc, hairStyle: 'ponytail', faceShape: 'compact', tagClass: 'civ' },
  { name: 'TARIQ (ST. LAWRENCE CHEF)',   kind: 'civilian', title: 'TORONTO CITIZEN', hp: 66, speed: 2.7, damage: 0, scale: 1.02, skinColor: 0xb0754b, hairColor: 0x1c1917, vestColor: 0x2563eb, pantsColor: 0x0f172a, wrapColor: 0xb0754b, bootColor: 0x1e293b, hairStyle: 'bald',     faceShape: 'broad',   tagClass: 'civ' },
  { name: 'MIN-JI (BLOOR DESIGNER)',     kind: 'civilian', title: 'TORONTO CITIZEN', hp: 56, speed: 2.8, damage: 0, scale: 0.94, skinColor: 0xf3cfb3, hairColor: 0x18181b, vestColor: 0x6366f1, pantsColor: 0x1e293b, wrapColor: 0xf3cfb3, bootColor: 0x0f172a, hairStyle: 'bob',      faceShape: 'soft',    tagClass: 'civ' },
  { name: 'KOFI (CITYPLACE ENGINEER)',   kind: 'civilian', title: 'TORONTO CITIZEN', hp: 68, speed: 3.0, damage: 0, scale: 1.02, skinColor: 0x5c341f, hairColor: 0x111115, vestColor: 0x0891b2, pantsColor: 0x1e293b, wrapColor: 0x5c341f, bootColor: 0x111827, hairStyle: 'short',    faceShape: 'angular', tagClass: 'civ' },
  { name: 'ELENA (RONCESVALLES WRITER)', kind: 'civilian', title: 'TORONTO CITIZEN', hp: 56, speed: 2.6, damage: 0, scale: 0.96, skinColor: 0xf8dec8, hairColor: 0xd97706, vestColor: 0xe11d48, pantsColor: 0x1e3a8a, wrapColor: 0xf8dec8, bootColor: 0x1f2937, hairStyle: 'long',     faceShape: 'oval',    tagClass: 'civ' },
  { name: 'ARJUN (UNION COMMUTER)',      kind: 'civilian', title: 'TORONTO CITIZEN', hp: 62, speed: 2.9, damage: 0, scale: 1.00, skinColor: 0x84502e, hairColor: 0x141418, vestColor: 0x475569, pantsColor: 0x0f172a, wrapColor: 0x84502e, bootColor: 0x1c1917, hairStyle: 'bandana',  bandanaColor: 0x0284c7, faceShape: 'oval', tagClass: 'civ' },
  { name: 'NIA (QUEEN WEST STYLIST)',    kind: 'civilian', title: 'TORONTO CITIZEN', hp: 58, speed: 2.8, damage: 0, scale: 0.96, skinColor: 0x6b3e24, hairColor: 0x2a1810, vestColor: 0x10b981, pantsColor: 0x18181b, wrapColor: 0x6b3e24, bootColor: 0xfef08a, hairStyle: 'ponytail', faceShape: 'angular', tagClass: 'civ' },
  { name: 'MATEO (DISTILLERY FILMMAKER)',kind: 'civilian', title: 'TORONTO CITIZEN', hp: 64, speed: 2.8, damage: 0, scale: 1.00, skinColor: 0xc58a5c, hairColor: 0x231710, vestColor: 0xd97706, pantsColor: 0x1e293b, wrapColor: 0xc58a5c, bootColor: 0x292524, hairStyle: 'bob',      faceShape: 'broad',   tagClass: 'civ' },
  { name: 'TALIA (ANNEX STUDENT)',       kind: 'civilian', title: 'TORONTO CITIZEN', hp: 56, speed: 2.9, damage: 0, scale: 0.93, skinColor: 0xdfb088, hairColor: 0x451a03, vestColor: 0x8b5cf6, pantsColor: 0x1e293b, wrapColor: 0xdfb088, bootColor: 0xf8fafc, hairStyle: 'locs',     faceShape: 'compact', tagClass: 'civ' },
  { name: 'DEVON (YORKVILLE CYCLIST)',   kind: 'civilian', title: 'TORONTO CITIZEN', hp: 70, speed: 3.2, damage: 0, scale: 1.01, skinColor: 0x774628, hairColor: 0x18181b, vestColor: 0xeab308, pantsColor: 0x18181b, wrapColor: 0x774628, bootColor: 0xf8fafc, hairStyle: 'afro',     faceShape: 'oval',    tagClass: 'civ' }
];

// 2. ROGUE HUMANOID COMBAT ROBOTS (Hostile - Horizontal single-eye visor)
const ROBOT_ARCHETYPES = [
  {
    name: 'UNIT-01 (CYBER REX)',
    kind: 'robot',
    title: 'ROGUE COMBAT ANDROID',
    hp: 145,
    speed: 3.6,
    damage: 18,
    scale: 1.04,
    skinColor: 0x64748b, // metallic chassis skin
    hairColor: 0x0f172a,
    vestColor: 0x09090b, // carbon armor
    pantsColor: 0x1e293b,
    wrapColor: 0x00f0ff,  // electric blue power fists
    bootColor: 0x0f172a,
    hairStyle: 'visor',
    visorColor: 0x00f0ff, // horizontal rectangular optic visor
    antenna: true,
    tagClass: 'bot'
  },
  {
    name: 'TITAN-V8 (ENFORCER)',
    kind: 'robot',
    title: 'HEAVY ASSAULT UNIT',
    hp: 180,
    speed: 3.1,
    damage: 24,
    scale: 1.10,
    skinColor: 0x475569, // dark gunmetal
    hairColor: 0x18181b,
    vestColor: 0xd97706, // hazard heavy plate
    pantsColor: 0x111827,
    wrapColor: 0xf59e0b,  // heavy industrial clamps
    bootColor: 0x030712,
    hairStyle: 'visor',
    visorColor: 0xff3b30, // crimson optic visor
    antenna: true,
    tagClass: 'bot'
  },
  {
    name: 'NEXUS-9 (INFILTRATOR)',
    kind: 'robot',
    title: 'SPEED COMBAT ANDROID',
    hp: 115,
    speed: 4.4,
    damage: 15,
    scale: 0.98,
    skinColor: 0x94a3b8, // silver alloy
    hairColor: 0x020617,
    vestColor: 0x0284c7, // electric blue frame
    pantsColor: 0x0f172a,
    wrapColor: 0x38bdf8,
    bootColor: 0x020617,
    hairStyle: 'visor',
    visorColor: 0x22c55e, // green scanner optic visor
    antenna: true,
    tagClass: 'bot'
  },
  {
    name: 'VIPER-X (STRIKE ANDROID)',
    kind: 'robot',
    title: 'HIGH-VOLTAGE CYBORG',
    hp: 135,
    speed: 3.9,
    damage: 20,
    scale: 1.02,
    skinColor: 0x334155, // slate cybernetic
    hairColor: 0x09090b,
    vestColor: 0x7c3aed, // purple cyberplating
    pantsColor: 0x18181b,
    wrapColor: 0xa855f7,
    bootColor: 0x0f172a,
    hairStyle: 'visor',
    visorColor: 0xfacc15, // amber scanning visor
    antenna: true,
    tagClass: 'bot'
  }
];

// 3. BODY SNATCHERS (Disguised Alien Parasites - Glowing violet/magenta eyes & neck tendril)
const SNATCHER_ARCHETYPES = [
  {
    name: 'SNATCHER VICTOR',
    kind: 'snatcher',
    title: 'DISGUISED ALIEN PARASITE',
    hp: 160,
    speed: 4.0,
    damage: 22,
    scale: 1.03,
    skinColor: 0xd4a373, // looks human initially
    hairColor: 0x1c1917,
    vestColor: 0x1e293b, // urban jacket
    pantsColor: 0x334155,
    wrapColor: 0xa855f7, // purple alien claws
    bootColor: 0x0f172a,
    hairStyle: 'shaved',
    snatcherGlow: 0xd946ef, // bioluminescent violet/magenta eyes!
    tagClass: 'snatcher'
  },
  {
    name: 'SNATCHER MORGAN',
    kind: 'snatcher',
    title: 'DISGUISED ALIEN PARASITE',
    hp: 140,
    speed: 4.3,
    damage: 19,
    scale: 0.99,
    skinColor: 0xe0a96d,
    hairColor: 0x451a03,
    vestColor: 0x475569,
    pantsColor: 0x1f2937,
    wrapColor: 0xc026d3,
    bootColor: 0x111827,
    hairStyle: 'bandana',
    bandanaColor: 0x701a75,
    snatcherGlow: 0xf43f5e, // pulsing magenta/rose eyes
    tagClass: 'snatcher'
  },
  {
    name: 'SNATCHER VANCE',
    kind: 'snatcher',
    title: 'DISGUISED ALIEN PARASITE',
    hp: 175,
    speed: 3.8,
    damage: 25,
    scale: 1.06,
    skinColor: 0x8a5a36,
    hairColor: 0x09090b,
    vestColor: 0x0f172a,
    pantsColor: 0x3b0764,
    wrapColor: 0xec4899,
    bootColor: 0x020617,
    hairStyle: 'topknot',
    bandanaColor: 0xa855f7,
    snatcherGlow: 0xa855f7, // glowing alien violet eyes
    tagClass: 'snatcher'
  },
  {
    name: 'SNATCHER NYX',
    kind: 'snatcher',
    title: 'DISGUISED ALIEN PARASITE',
    hp: 130,
    speed: 4.5,
    damage: 18,
    scale: 0.97,
    skinColor: 0xf5cac3,
    hairColor: 0x172554,
    vestColor: 0x581c87,
    pantsColor: 0x1e1b4b,
    wrapColor: 0xe879f9,
    bootColor: 0x030712,
    hairStyle: 'shaved',
    snatcherGlow: 0xd946ef,
    tagClass: 'snatcher'
  }
];

// 10 Iconic Flying Superheroes ("Toronto Defenders") — Distinct Capes, Masks, Glowing Emblems & Flight Powers!
const HERO_ARCHETYPES = [
  { name: 'CAPTAIN 6IX',       kind: 'hero', title: 'TORONTO SUPERHERO', hp: 360, speed: 7.2, damage: 18, scale: 1.11, skinColor: 0xc68a5e, hairColor: 0x1e293b, vestColor: 0x0284c7, pantsColor: 0x0f172a, wrapColor: 0xfacc15, bootColor: 0xdc2626, capeColor: 0xdc2626, maskColor: 0x0f172a, emblemColor: 0xfacc15, jetColor: 0x38bdf8, hairStyle: 'spiky',    faceShape: 'oval' },
  { name: 'SPADINA STRIKER',   kind: 'hero', title: 'TORONTO SUPERHERO', hp: 340, speed: 7.5, damage: 17, scale: 1.06, skinColor: 0xebc19d, hairColor: 0x111827, vestColor: 0xb91c1c, pantsColor: 0x111827, wrapColor: 0xfacc15, bootColor: 0xfacc15, capeColor: 0xf59e0b, maskColor: 0x7f1d1d, emblemColor: 0xfef08a, jetColor: 0xfbbf24, hairStyle: 'ponytail', faceShape: 'angular' },
  { name: 'BLOOR BLITZ',       kind: 'hero', title: 'TORONTO SUPERHERO', hp: 340, speed: 7.8, damage: 17, scale: 1.09, skinColor: 0x462717, hairColor: 0x0f0f14, vestColor: 0x1d4ed8, pantsColor: 0x0f172a, wrapColor: 0x38bdf8, bootColor: 0x38bdf8, capeColor: 0x06b6d4, maskColor: 0x0c4a6e, emblemColor: 0x7dd3fc, jetColor: 0x22d3ee, hairStyle: 'locs',     faceShape: 'broad' },
  { name: 'QUEEN W VANGUARD',  kind: 'hero', title: 'TORONTO SUPERHERO', hp: 350, speed: 7.3, damage: 18, scale: 1.06, skinColor: 0xf5d0b5, hairColor: 0x9a3412, vestColor: 0x7c3aed, pantsColor: 0x1e1b4b, wrapColor: 0xfacc15, bootColor: 0xf59e0b, capeColor: 0xfacc15, maskColor: 0x3b0764, emblemColor: 0x38bdf8, jetColor: 0xc084fc, hairStyle: 'long',     faceShape: 'soft' },
  { name: 'HARBOUR GUARD',     kind: 'hero', title: 'TORONTO SUPERHERO', hp: 380, speed: 7.1, damage: 19, scale: 1.13, skinColor: 0x8f5733, hairColor: 0x18181b, vestColor: 0x047857, pantsColor: 0x064e3b, wrapColor: 0xfbbf24, bootColor: 0xf59e0b, capeColor: 0x10b981, maskColor: 0x022c22, emblemColor: 0xfde047, jetColor: 0x34d399, hairStyle: 'bald',     faceShape: 'broad' },
  { name: 'YONGE FURY',        kind: 'hero', title: 'TORONTO SUPERHERO', hp: 350, speed: 7.5, damage: 18, scale: 1.07, skinColor: 0x5c341f, hairColor: 0x111115, vestColor: 0x0e7490, pantsColor: 0x0f172a, wrapColor: 0xef4444, bootColor: 0xef4444, capeColor: 0xef4444, maskColor: 0x111827, emblemColor: 0x38bdf8, jetColor: 0x38bdf8, hairStyle: 'afro',     faceShape: 'soft' },
  { name: 'DANFORTH TITAN',    kind: 'hero', title: 'TORONTO SUPERHERO', hp: 400, speed: 7.0, damage: 20, scale: 1.14, skinColor: 0xd9a279, hairColor: 0x2c1b12, vestColor: 0x1e3a8a, pantsColor: 0x0f172a, wrapColor: 0xfacc15, bootColor: 0xd97706, capeColor: 0xeab308, maskColor: 0x172554, emblemColor: 0xfef08a, jetColor: 0xfacc15, hairStyle: 'short',    faceShape: 'broad' },
  { name: 'ANNEX PHANTOM',     kind: 'hero', title: 'TORONTO SUPERHERO', hp: 340, speed: 7.7, damage: 17, scale: 1.06, skinColor: 0x3b2013, hairColor: 0x141418, vestColor: 0x0f172a, pantsColor: 0x020617, wrapColor: 0x2dd4bf, bootColor: 0x0d9488, capeColor: 0x14b8a6, maskColor: 0x020617, emblemColor: 0x5eead4, jetColor: 0x2dd4bf, hairStyle: 'ponytail', faceShape: 'angular' },
  { name: 'KENSINGTON SPARK',  kind: 'hero', title: 'TORONTO SUPERHERO', hp: 340, speed: 7.6, damage: 17, scale: 1.05, skinColor: 0xa66b43, hairColor: 0x1c1410, vestColor: 0xea580c, pantsColor: 0x1e293b, wrapColor: 0x38bdf8, bootColor: 0x0284c7, capeColor: 0x0ea5e9, maskColor: 0x7c2d12, emblemColor: 0xfef08a, jetColor: 0x38bdf8, hairStyle: 'bob',      faceShape: 'compact' },
  { name: 'HIGH PARK WARDEN',  kind: 'hero', title: 'TORONTO SUPERHERO', hp: 370, speed: 7.2, damage: 19, scale: 1.10, skinColor: 0xf2cab0, hairColor: 0xd97706, vestColor: 0x0369a1, pantsColor: 0x0f172a, wrapColor: 0x22d3ee, bootColor: 0xfacc15, capeColor: 0xf43f5e, maskColor: 0x0c4a6e, emblemColor: 0x38bdf8, jetColor: 0x22d3ee, hairStyle: 'long',     faceShape: 'oval' }
];

// Alias for legacy references
const FIGHTER_ARCHETYPES = ROBOT_ARCHETYPES;

// Shared Sculpted PBR NPC Geometry, Material, and Tactical Nameplate Pools (FOD 2.0)
let _npcGeos = null;
function getNpcGeos() {
  if (_npcGeos) return _npcGeos;
  if (window.FOD2_PBR && window.FOD2_PBR.getCharacterGeos) {
    _npcGeos = window.FOD2_PBR.getCharacterGeos();
    return _npcGeos;
  }
  _npcGeos = {
    hips: new THREE.BoxGeometry(0.48, 0.22, 0.3),
    belt: new THREE.BoxGeometry(0.5, 0.07, 0.32),
    buckle: new THREE.BoxGeometry(0.12, 0.08, 0.34),
    thigh: new THREE.BoxGeometry(0.18, 0.42, 0.2),
    calf: new THREE.BoxGeometry(0.16, 0.4, 0.18),
    boot: new THREE.BoxGeometry(0.18, 0.16, 0.26),
    abdomen: new THREE.BoxGeometry(0.44, 0.24, 0.26),
    chest: new THREE.BoxGeometry(0.56, 0.36, 0.32),
    neck: new THREE.CylinderGeometry(0.08, 0.1, 0.14, 8),
    head: new THREE.BoxGeometry(0.28, 0.32, 0.28),
    eye: new THREE.BoxGeometry(0.06, 0.04, 0.02),
    pupil: new THREE.BoxGeometry(0.03, 0.04, 0.022),
    brow: new THREE.BoxGeometry(0.24, 0.03, 0.03),
    visor: new THREE.BoxGeometry(0.26, 0.065, 0.05),
    earNode: new THREE.CylinderGeometry(0.02, 0.025, 0.08, 6),
    earLight: new THREE.SphereGeometry(0.02, 6, 6),
    sporeSpine: new THREE.CylinderGeometry(0.025, 0.045, 0.28, 6),
    sporeTip: new THREE.SphereGeometry(0.05, 8, 8),
    band: new THREE.BoxGeometry(0.3, 0.08, 0.3),
    tail: new THREE.BoxGeometry(0.08, 0.22, 0.06),
    hairTop: new THREE.BoxGeometry(0.29, 0.1, 0.29),
    knot: new THREE.CylinderGeometry(0.05, 0.06, 0.12, 6),
    buzz: new THREE.BoxGeometry(0.29, 0.08, 0.29),
    bicep: new THREE.BoxGeometry(0.15, 0.3, 0.16),
    forearm: new THREE.BoxGeometry(0.14, 0.28, 0.15),
    fist: new THREE.BoxGeometry(0.18, 0.18, 0.2),
    wristBand: new THREE.CylinderGeometry(0.08, 0.08, 0.06, 8),
    shadow: new THREE.CircleGeometry(0.48, 16)
  };
  return _npcGeos;
}

let _npcStaticMats = null;
function getNpcStaticMats() {
  if (_npcStaticMats) return _npcStaticMats;
  const pbr = (window.FOD2_PBR && window.FOD2_PBR.getCharacterPbrTextures) ? window.FOD2_PBR.getCharacterPbrTextures() : null;
  const geos = getNpcGeos();
  _npcStaticMats = {
    beltMat: new THREE.MeshStandardMaterial({
      color: 0x16181e,
      map: pbr ? pbr.leatherDiff : null,
      normalMap: pbr ? pbr.leatherNorm : null,
      roughness: 0.48,
      metalness: 0.25
    }),
    buckleMat: new THREE.MeshStandardMaterial({ color: 0xb8964e, roughness: 0.26, metalness: 0.88 }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.15, metalness: 0.0 }),
    civPupilMat: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.10, metalness: 0.0 }),
    unmaskedPupilMat: new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false }),
    civBrowMat: new THREE.MeshStandardMaterial({ color: 0x272320, roughness: 0.9 }),
    botBrowMat: new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.4, metalness: 0.8 }),
    earNodeMat: new THREE.MeshStandardMaterial({ color: 0x181c24, metalness: 0.85, roughness: 0.28 }),
    tendrilMat: new THREE.MeshStandardMaterial({
      color: 0x3b2458,
      map: pbr ? pbr.alienDiff : null,
      normalMap: pbr ? pbr.alienNorm : null,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: pbr ? pbr.alienRough : null,
      roughness: 0.26,
      metalness: 0.46,
      emissive: 0x3b0764,
      emissiveIntensity: 0.24,
      envMapIntensity: 1.15
    }),
    bioTipMat: new THREE.MeshStandardMaterial({
      color: 0x581c87,
      emissive: 0xc026d3,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.35
    }),
    wristAlienMat: new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0xa855f7, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.4 }),
    shadowMat: geos.shadowTex
      ? new THREE.MeshBasicMaterial({ map: geos.shadowTex, transparent: true, depthWrite: false, opacity: 0.9 })
      : new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })
  };
  return _npcStaticMats;
}

const _npcArchMatCache = {};
function getNpcArchMats(kind, archIndex, arch) {
  const key = `${kind}:${archIndex}`;
  if (_npcArchMatCache[key]) return _npcArchMatCache[key];
  const isCiv = (kind === 'civilian');
  const isBot = (kind === 'robot');
  const isSnatcher = (kind === 'snatcher');
  const isHero = (kind === 'hero');
  const pbr = (window.FOD2_PBR && window.FOD2_PBR.getCharacterPbrTextures) ? window.FOD2_PBR.getCharacterPbrTextures() : null;

  // High-contrast realistic PBR materials: brushed titanium-silver robots, realistic skinned citizens, dark obsidian aliens
  const skinMat = isBot
    ? new THREE.MeshStandardMaterial({
      color: 0xd0dae6,
      map: pbr ? pbr.metalDiff : null,
      normalMap: pbr ? pbr.metalNorm : null,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.36,
      metalness: 0.56,
      envMapIntensity: 1.35
    })
    : new THREE.MeshStandardMaterial({
      color: new THREE.Color(arch.skinColor).convertSRGBToLinear(),
      map: pbr ? pbr.skinDiff : null,
      normalMap: pbr ? pbr.skinNorm : null,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.64,
      metalness: 0.02,
      envMapIntensity: 0.30
    });

  const vestCol = new THREE.Color(arch.vestColor);
  if (isBot) vestCol.lerp(new THREE.Color(0xc2cedc), 0.62);
  else if (isSnatcher) vestCol.lerp(new THREE.Color(0x1f2433), 0.48);
  const vestMat = new THREE.MeshStandardMaterial({
    color: vestCol,
    map: isBot ? (pbr ? pbr.metalDiff : null) : (pbr ? pbr.fabricDiff : null),
    normalMap: isBot ? (pbr ? pbr.metalNorm : null) : (pbr ? pbr.fabricNorm : null),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: isBot ? null : (pbr ? pbr.fabricRough : null),
    roughness: isBot ? 0.38 : 0.88,
    metalness: isBot ? 0.52 : 0.04,
    envMapIntensity: isBot ? 1.25 : 0.30
  });

  const pantsCol = new THREE.Color(arch.pantsColor);
  if (isBot) pantsCol.lerp(new THREE.Color(0x273244), 0.55);
  const pantsMat = new THREE.MeshStandardMaterial({
    color: pantsCol,
    map: isBot ? (pbr ? pbr.metalDiff : null) : (pbr ? pbr.fabricDiff : null),
    normalMap: isBot ? (pbr ? pbr.metalNorm : null) : (pbr ? pbr.fabricNorm : null),
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: isBot ? null : (pbr ? pbr.fabricRough : null),
    roughness: isBot ? 0.42 : 0.90,
    metalness: isBot ? 0.48 : 0.02,
    envMapIntensity: isBot ? 1.1 : 0.25
  });

  const wrapMat = isCiv ? skinMat : new THREE.MeshStandardMaterial({
    color: isHero ? (arch.wrapColor || 0x38bdf8) : (isBot ? (arch.visorColor || 0xff3b30) : 0x261738),
    emissive: isHero ? (arch.wrapColor || 0x38bdf8) : (isBot ? (arch.visorColor || 0xff3b30) : 0x9333ea),
    emissiveIntensity: isHero ? 0.25 : (isBot ? 0.65 : 0.22),
    map: isBot ? (pbr ? pbr.metalDiff : null) : (isHero ? (pbr ? pbr.leatherDiff : null) : (pbr ? pbr.alienDiff : null)),
    normalMap: isBot ? (pbr ? pbr.metalNorm : null) : (isHero ? (pbr ? pbr.leatherNorm : null) : (pbr ? pbr.alienNorm : null)),
    roughness: isBot ? 0.24 : (isHero ? 0.34 : 0.26),
    metalness: isBot ? 0.82 : (isHero ? 0.55 : 0.45),
    envMapIntensity: 1.25
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: arch.bootColor,
    map: pbr ? pbr.leatherDiff : null,
    normalMap: pbr ? pbr.leatherNorm : null,
    roughness: 0.62,
    metalness: isBot ? 0.6 : 0.08,
    envMapIntensity: 0.45
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(arch.hairColor).convertSRGBToLinear(),
    normalMap: pbr ? pbr.fabricNorm : null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.86,
    metalness: 0.02
  });

  const visorMat = isBot ? new THREE.MeshBasicMaterial({ color: arch.visorColor || 0x38bdf8, toneMapped: false }) : null;
  const bandanaMat = ((arch.hairStyle === 'bandana' || arch.hairStyle === 'headwrap') && arch.bandanaColor)
    ? new THREE.MeshStandardMaterial({
      color: arch.bandanaColor,
      map: pbr ? pbr.fabricDiff : null,
      normalMap: pbr ? pbr.fabricNorm : null,
      roughness: 0.88
    })
    : null;
  const snatcherPupilMat = isSnatcher
    ? new THREE.MeshBasicMaterial({ color: arch.snatcherGlow || 0xd946ef, toneMapped: false })
    : null;
  // Iconic Superhero Materials (Rich Deep Velvet-Satin Cape, Domino Mask, Brushed-Gold Armor Trim, Plasma Jets!)
  const richCapeColor = new THREE.Color(arch.capeColor || 0xb91c1c).multiplyScalar(0.54);
  const capeMat = isHero
    ? new THREE.MeshStandardMaterial({
      color: richCapeColor,
      emissive: richCapeColor,
      emissiveIntensity: 0.02,
      map: pbr ? pbr.fabricDiff : null,
      normalMap: pbr ? pbr.fabricNorm : null,
      roughness: 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide
    })
    : null;
  const goldTrimMat = isHero
    ? new THREE.MeshStandardMaterial({
      color: arch.emblemColor || 0xeab308,
      emissive: arch.emblemColor || 0xeab308,
      emissiveIntensity: 0.12,
      roughness: 0.28,
      metalness: 0.82
    })
    : null;
  const jetCoreMat = isHero
    ? new THREE.MeshBasicMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
    : null;
  const maskMat = isHero
    ? new THREE.MeshStandardMaterial({
      color: arch.maskColor || 0x0f172a,
      roughness: 0.32,
      metalness: 0.35
    })
    : null;
  const emblemMat = isHero
    ? new THREE.MeshBasicMaterial({
      color: arch.emblemColor || 0xfacc15,
      toneMapped: false
    })
    : null;
  const heroEyeMat = isHero
    ? new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      toneMapped: false
    })
    : null;
  const jetMat = isHero
    ? new THREE.MeshBasicMaterial({
      color: arch.jetColor || 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
    : null;
  const bundle = {
    skinMat, vestMat, pantsMat, wrapMat, bootMat, hairMat, visorMat, bandanaMat, snatcherPupilMat,
    capeMat, goldTrimMat, maskMat, emblemMat, heroEyeMat, jetMat, jetCoreMat
  };
  _npcArchMatCache[key] = bundle;
  return bundle;
}

// Shared Superhero Accessory Geometries (Zero per-hero geometry allocations!)
let _heroGeos = null;
function getHeroGeos() {
  if (_heroGeos) return _heroGeos;
  // Sculpted pleated 3D superhero cape segments (curved shoulder drape + sinusoidal cloth folds, never flat cardboard!)
  function makeTrapezoidGeo(topW, botW, h, thick, pleatAmp) {
    const g = new THREE.BoxGeometry(1, h, thick, 10, 2, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const xRaw = pos.getX(i); // -0.5 .. +0.5
      const y = pos.getY(i);    // -h/2 .. +h/2
      const tY = (h * 0.5 - y) / h; // 0 at top, 1 at bottom
      const w = topW + (botW - topW) * tY;
      const u = xRaw * 2.0; // -1 .. +1
      // Gentle U-curve wrapping hero back + 3 rich sculpted vertical cloth pleats!
      const wrapZ = (u * u) * 0.068;
      const pleatZ = Math.cos(u * Math.PI * 3.0) * pleatAmp * (0.45 + 0.55 * tY);
      pos.setX(i, xRaw * w);
      pos.setZ(i, pos.getZ(i) + wrapZ + pleatZ);
    }
    g.computeVertexNormals();
    return g;
  }
  // Slightly taller segments with 0.05m pivot overlap so ZERO horizontal seam gap ever appears during wind ripple!
  const capeUpper = makeTrapezoidGeo(0.54, 0.68, 0.46, 0.018, 0.018);
  const capeMid = makeTrapezoidGeo(0.67, 0.84, 0.48, 0.015, 0.026);
  const capeTail = makeTrapezoidGeo(0.83, 1.02, 0.48, 0.012, 0.032);
  const capeHemTrim = makeTrapezoidGeo(0.99, 1.03, 0.055, 0.018, 0.032);
  const clasp = new THREE.CylinderGeometry(0.028, 0.032, 0.020, 10);
  // Contoured Superhero Domino Mask cleanly clearing the sculpted head cylinder (zero nose/brow Z-clipping!)
  const maskBand = new THREE.BoxGeometry(0.164, 0.048, 0.026, 8, 2, 1);
  {
    const mp = maskBand.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const mx = mp.getX(i); // -0.082 .. +0.082
      const my = mp.getY(i);
      const u = mx / 0.082;
      const curveZ = -(u * u) * 0.020;
      const browArch = (1 - Math.abs(u)) * 0.005 * (my < 0 ? -1 : 0.35);
      mp.setZ(i, mp.getZ(i) + curveZ);
      mp.setY(i, my + browArch);
    }
    maskBand.computeVertexNormals();
  }
  const maskWing = new THREE.BoxGeometry(0.038, 0.024, 0.014);
  const heroEye = new THREE.BoxGeometry(0.030, 0.012, 0.009);
  // Diamond Chest Emblem + Metallic Trim + Sleek Sculpted Armored Shoulder Pauldrons
  const emblemBack = new THREE.OctahedronGeometry(0.118, 0);
  emblemBack.scale(1.0, 1.25, 0.22);
  const emblemCore = new THREE.OctahedronGeometry(0.084, 0);
  emblemCore.scale(1.0, 1.25, 0.26);
  const pauldron = new THREE.SphereGeometry(0.092, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
  pauldron.scale(1.08, 0.65, 0.94);
  // Flight Thruster Cones (dual-layer plasma boots + swept-back gauntlets)
  const bootJet = new THREE.ConeGeometry(0.095, 0.56, 10, 1, true);
  bootJet.rotateX(Math.PI); // apex points downward/backward!
  const bootJetCore = new THREE.ConeGeometry(0.044, 0.36, 8, 1, true);
  bootJetCore.rotateX(Math.PI);
  const palmJet = new THREE.ConeGeometry(0.055, 0.30, 8, 1, true);
  palmJet.rotateX(Math.PI);

  _heroGeos = {
    capeUpper, capeMid, capeTail, capeHemTrim, clasp,
    maskBand, maskWing, heroEye,
    emblemBack, emblemCore, pauldron,
    bootJet, bootJetCore, palmJet
  };
  return _heroGeos;
}

const NP_WIDTH = 384;
const NP_HEIGHT = 108;
const _sharedFullNpTex = {};
const _dynamicNpPool = [];
const MAX_DYNAMIC_NP_POOL = 32;

function drawNameplateToCtx(npCtx, kind, hp, maxHp, isStaggered, isUnmasked) {
  if (window.FOD2_PBR && window.FOD2_PBR.drawTacticalNameplate) {
    window.FOD2_PBR.drawTacticalNameplate(npCtx, NP_WIDTH, NP_HEIGHT, kind, hp, maxHp, isStaggered, isUnmasked);
    return;
  }
  npCtx.clearRect(0, 0, NP_WIDTH, NP_HEIGHT);
  npCtx.fillStyle = 'rgba(8, 12, 18, 0.92)';
  if (npCtx.roundRect) {
    npCtx.beginPath();
    npCtx.roundRect(9, 9, NP_WIDTH - 18, NP_HEIGHT - 18, 15);
    npCtx.fill();
  } else {
    npCtx.fillRect(9, 9, NP_WIDTH - 18, NP_HEIGHT - 18);
  }

  let borderCol = '#ef4444';
  let titleText = '🔴 ROBOT';
  let barColor = '#ef4444';

  if (isStaggered) {
    borderCol = '#ffea00';
    titleText = '⚡ DIZZY!';
    barColor = '#ffea00';
  } else if (kind === 'civilian') {
    borderCol = '#22c55e';
    titleText = '🟢 CITIZEN';
    barColor = '#22c55e';
  } else if (kind === 'snatcher') {
    borderCol = isUnmasked ? '#f43f5e' : '#c026d3';
    titleText = isUnmasked ? '🟣 SNATCHER (UNMASKED)' : '🟣 ALIEN SNATCHER';
    barColor = '#c026d3';
  }

  npCtx.lineWidth = 6;
  npCtx.strokeStyle = borderCol;
  npCtx.stroke();

  npCtx.font = 'bold 32px "Chakra Petch", "Rajdhani", sans-serif';
  npCtx.fillStyle = borderCol;
  npCtx.textAlign = 'center';
  npCtx.fillText(titleText, NP_WIDTH * 0.5, 48);
  npCtx.textAlign = 'left';

  const barX = 30;
  const barY = 60;
  const barW = NP_WIDTH - 60;
  const barH = 24;
  npCtx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  if (npCtx.roundRect) {
    npCtx.beginPath();
    npCtx.roundRect(barX, barY, barW, barH, 6);
    npCtx.fill();
  } else {
    npCtx.fillRect(barX, barY, barW, barH);
  }

  const pct = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
  if (pct > 0) {
    npCtx.fillStyle = barColor;
    if (npCtx.roundRect) {
      npCtx.beginPath();
      npCtx.roundRect(barX, barY, barW * pct, barH, 6);
      npCtx.fill();
    } else {
      npCtx.fillRect(barX, barY, barW * pct, barH);
    }
  }
}

function getSharedFullNameplateTex(kind) {
  if (_sharedFullNpTex[kind]) return _sharedFullNpTex[kind];
  const c = document.createElement('canvas');
  c.width = NP_WIDTH;
  c.height = NP_HEIGHT;
  const ctx = c.getContext('2d');
  drawNameplateToCtx(ctx, kind, 100, 100, false, false);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  if (THREE.sRGBEncoding !== undefined && renderer && renderer.outputEncoding === THREE.sRGBEncoding) {
    tex.encoding = THREE.sRGBEncoding;
  }
  tex.needsUpdate = true;
  _sharedFullNpTex[kind] = tex;
  return tex;
}

function acquireDynamicNameplate() {
  if (_dynamicNpPool.length > 0) return _dynamicNpPool.pop();
  const canvas = document.createElement('canvas');
  canvas.width = NP_WIDTH;
  canvas.height = NP_HEIGHT;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  if (THREE.sRGBEncoding !== undefined && renderer && renderer.outputEncoding === THREE.sRGBEncoding) {
    tex.encoding = THREE.sRGBEncoding;
  }
  return { canvas, ctx, tex };
}

function releaseDynamicNameplate(entry) {
  if (!entry) return;
  if (_dynamicNpPool.length < MAX_DYNAMIC_NP_POOL) {
    _dynamicNpPool.push(entry);
  } else if (entry.tex && typeof entry.tex.dispose === 'function') {
    entry.tex.dispose();
  }
}

function disposeFighterRig(rig) {
  if (!rig) return;
  if (rig.root) {
    if (rig.root.parent && typeof rig.root.parent.remove === 'function') rig.root.parent.remove(rig.root);
    else if (scene) scene.remove(rig.root);
  }
  if (typeof rig.releaseResources === 'function') rig.releaseResources();
}

function create3DHumanFighter(x, z, kind = 'robot', archetypeIndex = 0, opts = null) {
  // Support legacy signature create3DHumanFighter(x, z, archetypeIndex)
  if (typeof kind === 'number') {
    opts = (typeof archetypeIndex === 'object') ? archetypeIndex : opts;
    archetypeIndex = kind;
    kind = 'robot';
  }

  let archList = ROBOT_ARCHETYPES;
  if (kind === 'civilian') archList = CIVILIAN_ARCHETYPES;
  else if (kind === 'snatcher') archList = SNATCHER_ARCHETYPES;
  else if (kind === 'hero') archList = HERO_ARCHETYPES;

  const archIdx = archetypeIndex % archList.length;
  const arch = archList[archIdx];
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.scale.set(arch.scale, arch.scale, arch.scale);

  const isCiv = (kind === 'civilian');
  const isBot = (kind === 'robot');
  const isSnatcher = (kind === 'snatcher');
  const isHero = (kind === 'hero');
  const skipNameplate = !!(opts && opts.skipNameplate);

  const geos = getNpcGeos();
  const staticMats = getNpcStaticMats();
  const archMats = getNpcArchMats(kind, archIdx, arch);

  const skinMat = archMats.skinMat;
  const vestMat = archMats.vestMat;
  const pantsMat = archMats.pantsMat;
  const wrapMat = archMats.wrapMat;
  const bootMat = archMats.bootMat;
  const hairMat = archMats.hairMat;
  const eyePupilMat = isSnatcher ? archMats.snatcherPupilMat : staticMats.civPupilMat;

  // Bindings for lazy per-instance material cloning when hit-flashing or staggering
  const skinMeshes = [], vestMeshes = [], pantsMeshes = [], bootMeshes = [];
  const wrapMeshes = isCiv ? skinMeshes : [];
  const tendrilMeshes = [];
  const bandanaMeshes = [];

  const matGroups = [
    { mat: skinMat, origHex: skinMat.color.getHex(), meshes: skinMeshes },
    { mat: vestMat, origHex: vestMat.color.getHex(), meshes: vestMeshes },
    { mat: pantsMat, origHex: pantsMat.color.getHex(), meshes: pantsMeshes },
    { mat: bootMat, origHex: bootMat.color.getHex(), meshes: bootMeshes }
  ];
  let tendrilMatGroup = null;
  if (!isCiv) matGroups.push({ mat: wrapMat, origHex: wrapMat.color.getHex(), meshes: wrapMeshes });
  if (isSnatcher) {
    tendrilMatGroup = { mat: staticMats.tendrilMat, origHex: staticMats.tendrilMat.color.getHex(), meshes: tendrilMeshes };
    matGroups.push(tendrilMatGroup);
  }
  if (archMats.bandanaMat) matGroups.push({ mat: archMats.bandanaMat, origHex: archMats.bandanaMat.color.getHex(), meshes: bandanaMeshes });

  const flashableMaterials = matGroups.map(g => g.mat);
  const originalColors = matGroups.map(g => g.origHex);
  let hasUniqueMaterials = false;

  function ensureUniqueMaterials() {
    if (hasUniqueMaterials) return;
    hasUniqueMaterials = true;
    for (let i = 0; i < matGroups.length; i++) {
      const grp = matGroups[i];
      const cloned = (typeof grp.mat.clone === 'function') ? grp.mat.clone() : grp.mat;
      grp.mat = cloned;
      flashableMaterials[i] = cloned;
      for (let j = 0; j < grp.meshes.length; j++) {
        grp.meshes[j].material = cloned;
      }
    }
  }

  // --- Sculpted Anatomical Pelvis, Legs, Torso, Head & Arms (FOD 2.0 PBR) ---
  const isSculpted = !!geos.humanHead;

  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 0.90, 0);
  root.add(pelvisGroup);

  const hips = new THREE.Mesh(geos.hips, pantsMat);
  pantsMeshes.push(hips);
  pelvisGroup.add(hips);

  const belt = new THREE.Mesh(geos.belt, staticMats.beltMat);
  belt.position.set(0, 0.08, 0);
  pelvisGroup.add(belt);

  const buckle = new THREE.Mesh(geos.buckle, staticMats.buckleMat);
  buckle.position.set(0, 0.08, 0);
  pelvisGroup.add(buckle);

  // --- Legs (Anatomically tapered quads, knees, calves & contoured boots) ---
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(isSculpted ? -0.115 : -0.16, 0.84, 0);
  root.add(leftLegPivot);

  const leftThigh = new THREE.Mesh(geos.thigh, pantsMat);
  if (!isSculpted) leftThigh.position.set(0, -0.2, 0);
  pantsMeshes.push(leftThigh);
  leftLegPivot.add(leftThigh);

  const leftCalfPivot = new THREE.Group();
  leftCalfPivot.position.set(0, -0.40, 0);
  leftLegPivot.add(leftCalfPivot);

  const leftCalf = new THREE.Mesh(geos.calf, pantsMat);
  if (!isSculpted) leftCalf.position.set(0, -0.2, 0);
  pantsMeshes.push(leftCalf);
  leftCalfPivot.add(leftCalf);

  const leftBoot = new THREE.Mesh(geos.boot, bootMat);
  leftBoot.position.set(0, -0.39, isSculpted ? 0.01 : 0.04);
  bootMeshes.push(leftBoot);
  leftCalfPivot.add(leftBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(isSculpted ? 0.115 : 0.16, 0.84, 0);
  root.add(rightLegPivot);

  const rightThigh = new THREE.Mesh(geos.thigh, pantsMat);
  if (!isSculpted) rightThigh.position.set(0, -0.2, 0);
  pantsMeshes.push(rightThigh);
  rightLegPivot.add(rightThigh);

  const rightCalfPivot = new THREE.Group();
  rightCalfPivot.position.set(0, -0.40, 0);
  rightLegPivot.add(rightCalfPivot);

  const rightCalf = new THREE.Mesh(geos.calf, pantsMat);
  if (!isSculpted) rightCalf.position.set(0, -0.2, 0);
  pantsMeshes.push(rightCalf);
  rightCalfPivot.add(rightCalf);

  const rightBoot = new THREE.Mesh(geos.boot, bootMat);
  rightBoot.position.set(0, -0.39, isSculpted ? 0.01 : 0.04);
  bootMeshes.push(rightBoot);
  rightCalfPivot.add(rightBoot);

  // --- Upper Body / Sculpted Jacket or Armored Robot Chassis ---
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.96, 0);
  root.add(torsoPivot);

  let chest;
  if (isSculpted) {
    chest = new THREE.Mesh(isBot ? geos.robotTorso : geos.humanTorso, vestMat);
    chest.castShadow = true;
    vestMeshes.push(chest);
    torsoPivot.add(chest);
    if (isBot && geos.robotCore && archMats.visorMat) {
      const core = new THREE.Mesh(geos.robotCore, archMats.visorMat);
      torsoPivot.add(core);
    }
  } else {
    const abdomen = new THREE.Mesh(geos.abdomen, vestMat);
    abdomen.position.set(0, 0.1, 0);
    vestMeshes.push(abdomen);
    torsoPivot.add(abdomen);
    chest = new THREE.Mesh(geos.chest, vestMat);
    chest.position.set(0, 0.36, 0);
    chest.castShadow = true;
    vestMeshes.push(chest);
    torsoPivot.add(chest);
  }

  const neck = new THREE.Mesh(geos.neck, skinMat);
  neck.position.set(0, isSculpted ? 0.61 : 0.58, 0);
  skinMeshes.push(neck);
  torsoPivot.add(neck);

  // --- Sculpted Head (Human Cranium / Tactical Robot Helm / Unmasked Xeno Crest) ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, isSculpted ? 0.64 : 0.68, 0);
  torsoPivot.add(headPivot);

  const head = new THREE.Mesh(isSculpted ? (isBot ? geos.robotHead : geos.humanHead) : geos.head, skinMat);
  if (!isSculpted) head.position.set(0, 0.16, 0);
  skinMeshes.push(head);
  headPivot.add(head);

  let eyeLeft = null, pupilLeft = null, eyeRight = null, pupilRight = null;
  let browLeftRef = null, browRightRef = null;
  const baseEyeY = isSculpted ? 0.172 : 0.18;
  const baseEyeX = isSculpted ? 0.036 : 0.07;
  const baseEyeZ = isSculpted ? 0.095 : 0.142;
  if (!isBot || !isSculpted) {
    eyeLeft = new THREE.Mesh(geos.eye, staticMats.eyeWhiteMat);
    eyeLeft.position.set(-baseEyeX, baseEyeY, baseEyeZ);
    headPivot.add(eyeLeft);
    pupilLeft = new THREE.Mesh(geos.pupil, eyePupilMat);
    pupilLeft.position.set(-baseEyeX, baseEyeY, baseEyeZ + 0.008);
    headPivot.add(pupilLeft);

    eyeRight = new THREE.Mesh(geos.eye, staticMats.eyeWhiteMat);
    eyeRight.position.set(baseEyeX, baseEyeY, baseEyeZ);
    headPivot.add(eyeRight);
    pupilRight = new THREE.Mesh(geos.pupil, eyePupilMat);
    pupilRight.position.set(baseEyeX, baseEyeY, baseEyeZ + 0.008);
    headPivot.add(pupilRight);

    if (isSculpted) {
      const browL = new THREE.Mesh(geos.brow, staticMats.civBrowMat);
      browL.position.set(-baseEyeX, baseEyeY + 0.024, baseEyeZ + 0.004);
      browL.rotation.z = isSnatcher ? -0.14 : 0.04;
      headPivot.add(browL);
      browLeftRef = browL;
      const browR = new THREE.Mesh(geos.brow, staticMats.civBrowMat);
      browR.position.set(baseEyeX, baseEyeY + 0.024, baseEyeZ + 0.004);
      browR.rotation.z = isSnatcher ? 0.14 : -0.04;
      headPivot.add(browR);
      browRightRef = browR;
    } else {
      const brow = new THREE.Mesh(geos.brow, isCiv ? staticMats.civBrowMat : staticMats.botBrowMat);
      brow.position.set(0, 0.21, 0.144);
      headPivot.add(brow);
    }
  }

  let snatcherParasiteGroup = null;
  let alienCrestMesh = null;
  if (isBot) {
    const visor = new THREE.Mesh(isSculpted ? geos.robotVisor : geos.visor, archMats.visorMat);
    if (!isSculpted) visor.position.set(0, 0.18, 0.146);
    headPivot.add(visor);

    const earNode = new THREE.Mesh(geos.earNode, staticMats.earNodeMat);
    earNode.position.set(isSculpted ? -0.112 : -0.16, 0.23, -0.01);
    earNode.rotation.z = Math.PI / 5;
    headPivot.add(earNode);

    const earLight = new THREE.Mesh(geos.earLight, archMats.visorMat);
    earLight.position.set(isSculpted ? -0.135 : -0.19, 0.27, -0.01);
    headPivot.add(earLight);
  } else if (isSnatcher) {
    snatcherParasiteGroup = new THREE.Group();
    snatcherParasiteGroup.position.set(0, 0.44, -0.05);
    if (isSculpted && geos.alienSpines) {
      const spines = new THREE.Mesh(geos.alienSpines, staticMats.tendrilMat);
      tendrilMeshes.push(spines);
      snatcherParasiteGroup.add(spines);
      // Biomechanical cranial crest hidden until unmasked (tracked in tendrilMeshes for hit-flashing!)
      alienCrestMesh = new THREE.Mesh(geos.alienCrest, staticMats.tendrilMat);
      alienCrestMesh.visible = false;
      tendrilMeshes.push(alienCrestMesh);
      headPivot.add(alienCrestMesh);
      // Disguised Snatchers keep spines hidden until revealed
      snatcherParasiteGroup.scale.set(0.01, 0.01, 0.01);
    } else {
      [-1, 1].forEach(side => {
        const sporeSpine = new THREE.Mesh(geos.sporeSpine, staticMats.tendrilMat);
        sporeSpine.position.set(side * 0.16, 0.18, -0.08);
        sporeSpine.rotation.set(0.3, 0, side * 0.35);
        tendrilMeshes.push(sporeSpine);
        snatcherParasiteGroup.add(sporeSpine);
        const sporeTip = new THREE.Mesh(geos.sporeTip, staticMats.tendrilMat);
        sporeTip.position.set(side * 0.22, 0.32, -0.04);
        tendrilMeshes.push(sporeTip);
        snatcherParasiteGroup.add(sporeTip);
      });
    }
    torsoPivot.add(snatcherParasiteGroup);
  }

  // Sculpted hairstyles / Toronto knit beanies for humans & disguised snatchers (robots wear armored helms!)
  let hairMeshRef = null;
  if (!isBot) {
    if (isSculpted) {
      const hs = arch.hairStyle || 'short';
      if (hs === 'bald') {
        hairMeshRef = null;
      } else if (hs === 'bandana' && archMats.bandanaMat) {
        hairMeshRef = new THREE.Mesh(geos.hairBeanie, archMats.bandanaMat);
        bandanaMeshes.push(hairMeshRef);
        headPivot.add(hairMeshRef);
      } else if (hs === 'headwrap' && geos.hairHeadwrap) {
        const hwMat = archMats.bandanaMat || hairMat;
        hairMeshRef = new THREE.Mesh(geos.hairHeadwrap, hwMat);
        if (archMats.bandanaMat) bandanaMeshes.push(hairMeshRef);
        headPivot.add(hairMeshRef);
      } else if (hs === 'afro' && geos.hairAfro) {
        hairMeshRef = new THREE.Mesh(geos.hairAfro, hairMat);
        headPivot.add(hairMeshRef);
      } else if (hs === 'locs' && geos.hairLocs) {
        hairMeshRef = new THREE.Mesh(geos.hairLocs, hairMat);
        headPivot.add(hairMeshRef);
      } else if (hs === 'long' && geos.hairFlowing) {
        hairMeshRef = new THREE.Mesh(geos.hairFlowing, hairMat);
        headPivot.add(hairMeshRef);
      } else if (hs === 'ponytail' && geos.hairPonytail) {
        hairMeshRef = new THREE.Mesh(geos.hairPonytail, hairMat);
        headPivot.add(hairMeshRef);
      } else if (hs === 'spiky' && geos.hairSpiky) {
        hairMeshRef = new THREE.Mesh(geos.hairSpiky, hairMat);
        headPivot.add(hairMeshRef);
      } else if (hs === 'bob' || hs === 'topknot') {
        hairMeshRef = new THREE.Mesh(geos.hairLong, hairMat);
        headPivot.add(hairMeshRef);
      } else {
        hairMeshRef = new THREE.Mesh(geos.hairShort, hairMat);
        headPivot.add(hairMeshRef);
      }
    } else if (arch.hairStyle === 'bandana' && archMats.bandanaMat) {
      const band = new THREE.Mesh(geos.band, archMats.bandanaMat);
      band.position.set(0, 0.24, 0);
      bandanaMeshes.push(band);
      headPivot.add(band);
      const tail = new THREE.Mesh(geos.tail, archMats.bandanaMat);
      tail.position.set(0, 0.18, -0.16);
      tail.rotation.x = 0.2;
      bandanaMeshes.push(tail);
      headPivot.add(tail);
    } else if (arch.hairStyle === 'topknot') {
      const hairTop = new THREE.Mesh(geos.hairTop, hairMat);
      hairTop.position.set(0, 0.33, 0);
      headPivot.add(hairTop);
      const knot = new THREE.Mesh(geos.knot, hairMat);
      knot.position.set(0, 0.42, -0.05);
      headPivot.add(knot);
    } else {
      const buzz = new THREE.Mesh(geos.buzz, hairMat);
      buzz.position.set(0, 0.32, 0);
      headPivot.add(buzz);
    }
  }

  // --- Sculpted Arms (Jacket Sleeves on Citizens/Snatchers, Armored Limbs on Robots) ---
  const sleeveMat = isSculpted ? vestMat : skinMat;
  const sleeveBucket = isSculpted ? vestMeshes : skinMeshes;
  const armX = isSculpted ? 0.275 : 0.35;
  const armY = isSculpted ? 0.49 : 0.48;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-armX, armY, 0);
  torsoPivot.add(leftArmPivot);

  const leftBicep = new THREE.Mesh(geos.bicep, sleeveMat);
  if (!isSculpted) leftBicep.position.set(0, -0.15, 0);
  sleeveBucket.push(leftBicep);
  leftArmPivot.add(leftBicep);

  const leftForearmPivot = new THREE.Group();
  leftForearmPivot.position.set(0, -0.28, 0);
  leftArmPivot.add(leftForearmPivot);

  const heroGauntletMat = isHero ? pantsMat : (isCiv ? sleeveMat : skinMat);
  const leftForearm = new THREE.Mesh(geos.forearm, isBot ? vestMat : heroGauntletMat);
  if (!isSculpted) leftForearm.position.set(0, -0.14, 0);
  (isBot || isCiv ? sleeveBucket : (isHero ? pantsMeshes : skinMeshes)).push(leftForearm);
  leftForearmPivot.add(leftForearm);

  const leftFist = new THREE.Mesh(geos.fist, wrapMat);
  leftFist.position.set(0, -0.29, 0.01);
  wrapMeshes.push(leftFist);
  leftForearmPivot.add(leftFist);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(armX, armY, 0);
  torsoPivot.add(rightArmPivot);

  const rightBicep = new THREE.Mesh(geos.bicep, sleeveMat);
  if (!isSculpted) rightBicep.position.set(0, -0.15, 0);
  sleeveBucket.push(rightBicep);
  rightArmPivot.add(rightBicep);

  const rightForearmPivot = new THREE.Group();
  rightForearmPivot.position.set(0, -0.28, 0);
  rightArmPivot.add(rightForearmPivot);

  const rightForearm = new THREE.Mesh(geos.forearm, isBot ? vestMat : heroGauntletMat);
  if (!isSculpted) rightForearm.position.set(0, -0.14, 0);
  (isBot || isCiv ? sleeveBucket : (isHero ? pantsMeshes : skinMeshes)).push(rightForearm);
  rightForearmPivot.add(rightForearm);

  const rightFist = new THREE.Mesh(geos.fist, wrapMat);
  rightFist.position.set(0, -0.29, 0.01);
  wrapMeshes.push(rightFist);
  rightForearmPivot.add(rightFist);

  if (isSnatcher) {
    [-1, 1].forEach((side) => {
      const wb = new THREE.Mesh(geos.wristBand, staticMats.wristAlienMat);
      wb.position.set(0, -0.23, 0);
      if (side === -1) leftForearmPivot.add(wb);
      else rightForearmPivot.add(wb);
    });
  }

  // --- ICONIC SUPERHERO GEAR: Flowing 3-Segment Cape, Domino Mask, Glowing Eyes, Chest Emblem, Pauldrons & Boot Flight Jets! ---
  let heroCape = null;
  let heroFlightJets = null;
  let heroMaskGroupRef = null;
  if (isHero) {
    const hg = getHeroGeos();
    const capeMat = archMats.capeMat;
    const maskMat = archMats.maskMat;
    const emblemMat = archMats.emblemMat;
    const heroEyeMat = archMats.heroEyeMat;
    const jetMat = archMats.jetMat;

    // 1. Domino Hero Mask + Bright Glowing Superhero Eyes (100% unmistakable face!)
    if (eyeLeft) eyeLeft.visible = false;
    if (eyeRight) eyeRight.visible = false;
    if (pupilLeft) pupilLeft.visible = false;
    if (pupilRight) pupilRight.visible = false;

    const maskY = isSculpted ? 0.176 : 0.185;
    const maskZ = isSculpted ? 0.114 : 0.140;
    const maskGroup = new THREE.Group();
    heroMaskGroupRef = maskGroup;
    maskGroup.position.set(0, maskY, maskZ);
    const band = new THREE.Mesh(hg.maskBand, maskMat);
    maskGroup.add(band);
    // Sleek angled wingtips hugging the hero's temples + flush glowing superhero eyes!
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(hg.maskWing, maskMat);
      wing.position.set(side * 0.076, 0.014, -0.022);
      wing.rotation.set(0, -side * 0.72, side * 0.28);
      maskGroup.add(wing);

      const glowEye = new THREE.Mesh(hg.heroEye, heroEyeMat);
      glowEye.position.set(side * 0.036, 0.002, 0.011);
      glowEye.rotation.set(0, side * 0.12, side * 0.18);
      maskGroup.add(glowEye);
    });
    headPivot.add(maskGroup);

    // 2. Sculpted Diamond Superhero Chest Emblem + Brushed Metallic Gold Collar Clasps
    const goldMat = archMats.goldTrimMat || emblemMat;
    const emblemZ = isSculpted ? 0.136 : 0.165;
    const emblemY = isSculpted ? 0.43 : 0.40;
    const embBack = new THREE.Mesh(hg.emblemBack, maskMat);
    embBack.position.set(0, emblemY, emblemZ);
    torsoPivot.add(embBack);
    const embCore = new THREE.Mesh(hg.emblemCore, goldMat);
    embCore.position.set(0, emblemY, emblemZ + 0.013);
    torsoPivot.add(embCore);

    // Recessed brushed-gold clasps pinning the cape cleanly into the collar/shoulder seam
    [-1, 1].forEach((side) => {
      const cl = new THREE.Mesh(hg.clasp, goldMat);
      cl.rotation.x = Math.PI * 0.5;
      cl.position.set(side * 0.195, isSculpted ? 0.545 : 0.52, 0.045);
      torsoPivot.add(cl);

      // Sleek Brushed Metallic Armored Shoulder Pauldrons
      const pMesh = new THREE.Mesh(hg.pauldron, goldMat);
      pMesh.position.set(side * 0.012, 0.032, 0);
      if (side === -1) leftArmPivot.add(pMesh);
      else rightArmPivot.add(pMesh);
    });

    // 3. Articulated 3-Segment Flowing Superhero Cape (animates in wind, combat & supersonic flight!)
    const capeUpperPivot = new THREE.Group();
    capeUpperPivot.position.set(0, isSculpted ? 0.57 : 0.54, isSculpted ? -0.125 : -0.145);
    torsoPivot.add(capeUpperPivot);

    const upperMesh = new THREE.Mesh(hg.capeUpper, capeMat);
    upperMesh.position.set(0, -0.22, -0.02);
    capeUpperPivot.add(upperMesh);

    const capeMidPivot = new THREE.Group();
    capeMidPivot.position.set(0, -0.39, -0.02);
    capeUpperPivot.add(capeMidPivot);

    const midMesh = new THREE.Mesh(hg.capeMid, capeMat);
    midMesh.position.set(0, -0.22, 0);
    capeMidPivot.add(midMesh);

    const capeTailPivot = new THREE.Group();
    capeTailPivot.position.set(0, -0.40, 0);
    capeMidPivot.add(capeTailPivot);

    const tailMesh = new THREE.Mesh(hg.capeTail, capeMat);
    tailMesh.position.set(0, -0.22, 0);
    capeTailPivot.add(tailMesh);
    // Metallic gold superhero hem border along the cape tail!
    const hemTrim = new THREE.Mesh(hg.capeHemTrim, goldMat);
    hemTrim.position.set(0, -0.445, 0);
    capeTailPivot.add(hemTrim);

    heroCape = { upper: capeUpperPivot, mid: capeMidPivot, tail: capeTailPivot };

    // 4. Dual-Layer Plasma Boot Thrusters (outer cyan sheath + white-hot core) + Swept-Back Gauntlet Jets!
    const makeBootThruster = () => {
      const grp = new THREE.Group();
      const outer = new THREE.Mesh(hg.bootJet, jetMat);
      const core = new THREE.Mesh(hg.bootJetCore, archMats.jetCoreMat || jetMat);
      core.position.y = 0.08;
      grp.add(outer);
      grp.add(core);
      grp.position.set(0, -0.68, 0);
      grp.visible = false;
      return grp;
    };
    const leftBootJet = makeBootThruster();
    leftCalfPivot.add(leftBootJet);

    const rightBootJet = makeBootThruster();
    rightCalfPivot.add(rightBootJet);

    const leftPalmJet = new THREE.Mesh(hg.palmJet, jetMat);
    leftPalmJet.position.set(0, -0.43, 0);
    leftPalmJet.visible = false;
    leftForearmPivot.add(leftPalmJet);

    const rightPalmJet = new THREE.Mesh(hg.palmJet, jetMat);
    rightPalmJet.position.set(0, -0.43, 0);
    rightPalmJet.visible = false;
    rightForearmPivot.add(rightPalmJet);

    heroFlightJets = [leftBootJet, rightBootJet, leftPalmJet, rightPalmJet];
  }

  const shadowMesh = new THREE.Mesh(geos.shadow, staticMats.shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.025, 0);
  root.add(shadowMesh);

  // --- Compact Sleek Overhead Tactical Health Bar (No More Giant Cartoon Billboards!) ---
  let nameplateMaterial = null;
  let nameplateSprite = null;
  let dynNpEntry = null;
  let fighterEnemyObj = null;
  let lastNpHp = NaN, lastNpMaxHp = NaN, lastNpStagger = null, lastNpUnmasked = null;

  if (!skipNameplate) {
    const sharedTex = getSharedFullNameplateTex(kind);
    nameplateMaterial = new THREE.SpriteMaterial({
      map: sharedTex,
      depthTest: true,
      alphaTest: 0.05,
      transparent: true,
      opacity: isCiv ? 0.72 : 0.92
    });
    nameplateSprite = new THREE.Sprite(nameplateMaterial);
    nameplateSprite.scale.set(isCiv ? 0.82 : 1.04, isCiv ? 0.22 : 0.28, 1);
    nameplateSprite.position.set(0, isHero ? 2.34 : 2.08, 0);
    root.add(nameplateSprite);
  }

  let lastNpKind = '';
  function updateNameplate(hp, maxHp, isStaggered) {
    if (!nameplateMaterial) return;
    const isUnmasked = !!(fighterEnemyObj && fighterEnemyObj.unmasked);
    const effKind = (fighterEnemyObj && fighterEnemyObj.isCityBoss) ? 'boss'
      : (fighterEnemyObj && fighterEnemyObj.emergencyDistress) ? 'distressed'
      : (fighterEnemyObj && fighterEnemyObj.savedCelebrateTimer > 0) ? 'saved'
      : kind;
    if (hp === lastNpHp && maxHp === lastNpMaxHp && !!isStaggered === lastNpStagger && isUnmasked === lastNpUnmasked && effKind === lastNpKind) {
      return;
    }
    lastNpHp = hp;
    lastNpMaxHp = maxHp;
    lastNpStagger = !!isStaggered;
    lastNpUnmasked = isUnmasked;
    lastNpKind = effKind;

    const isDefaultFull = (!isStaggered && !isUnmasked && hp >= maxHp);
    if (isDefaultFull) {
      if (dynNpEntry) {
        nameplateMaterial.map = getSharedFullNameplateTex(effKind);
        releaseDynamicNameplate(dynNpEntry);
        dynNpEntry = null;
      } else {
        nameplateMaterial.map = getSharedFullNameplateTex(effKind);
      }
      return;
    }

    if (!dynNpEntry) dynNpEntry = acquireDynamicNameplate();
    drawNameplateToCtx(dynNpEntry.ctx, effKind, hp, maxHp, !!isStaggered, isUnmasked);
    dynNpEntry.tex.needsUpdate = true;
    if (nameplateMaterial.map !== dynNpEntry.tex) {
      nameplateMaterial.map = dynNpEntry.tex;
    }
  }

  function unmaskSnatcher() {
    if (snatcherParasiteGroup) {
      snatcherParasiteGroup.scale.set(1.15, 1.15, 1.15);
    }
    if (alienCrestMesh) alienCrestMesh.visible = true;
    if (hairMeshRef) hairMeshRef.visible = false;
    // Move head & neck from skinMeshes -> tendrilMeshes so ensureUniqueMaterials/hit-flashing NEVER reverts them to human skin!
    const activeAlienMat = tendrilMatGroup ? tendrilMatGroup.mat : staticMats.tendrilMat;
    if (isSculpted) {
      [head, neck].forEach((m) => {
        if (!m) return;
        const si = skinMeshes.indexOf(m);
        if (si >= 0) skinMeshes.splice(si, 1);
        if (tendrilMeshes.indexOf(m) < 0) tendrilMeshes.push(m);
        m.material = activeAlienMat;
      });
    }
    if (eyeLeft && isSculpted) eyeLeft.visible = false;
    if (eyeRight && isSculpted) eyeRight.visible = false;
    if (pupilLeft) {
      pupilLeft.material = staticMats.unmaskedPupilMat;
      pupilLeft.scale.set(1.5, 0.75, 1.2);
    }
    if (pupilRight) {
      pupilRight.material = staticMats.unmaskedPupilMat;
      pupilRight.scale.set(1.5, 0.75, 1.2);
    }
    if (fighterEnemyObj) {
      fighterEnemyObj.unmasked = true;
      updateNameplate(fighterEnemyObj.hp, fighterEnemyObj.maxHp, fighterEnemyObj.isStaggered);
    }
  }

  function releaseResources() {
    if (dynNpEntry) {
      if (nameplateMaterial) nameplateMaterial.map = null;
      releaseDynamicNameplate(dynNpEntry);
      dynNpEntry = null;
    }
    if (nameplateMaterial && typeof nameplateMaterial.dispose === 'function') {
      nameplateMaterial.dispose();
    }
    if (hasUniqueMaterials) {
      for (let i = 0; i < flashableMaterials.length; i++) {
        if (flashableMaterials[i] && typeof flashableMaterials[i].dispose === 'function') {
          flashableMaterials[i].dispose();
        }
      }
      hasUniqueMaterials = false;
    }
  }

  function setEnemyObj(obj) {
    fighterEnemyObj = obj;
  }

  const FACE_SHAPE_SCALES = {
    oval:    { hx: 1.00, hy: 1.00, hz: 1.00, tx: 1.00 },
    soft:    { hx: 0.96, hy: 0.95, hz: 0.97, tx: 0.94 },
    angular: { hx: 0.93, hy: 1.05, hz: 1.02, tx: 0.97 },
    broad:   { hx: 1.08, hy: 0.98, hz: 1.04, tx: 1.06 },
    compact: { hx: 1.02, hy: 0.93, hz: 0.98, tx: 0.95 }
  };
  function applyFaceShape(shapeName) {
    if (isBot) return;
    const fs = FACE_SHAPE_SCALES[shapeName] || FACE_SHAPE_SCALES.oval;
    if (head) head.scale.set(fs.hx, fs.hy, fs.hz);
    if (heroMaskGroupRef) {
      heroMaskGroupRef.scale.set(fs.hx, fs.hy, fs.hz);
      heroMaskGroupRef.position.z = (isSculpted ? 0.114 : 0.140) * fs.hz;
      heroMaskGroupRef.position.y = (isSculpted ? 0.176 : 0.185) * fs.hy;
    }
    const ex = baseEyeX * fs.hx, ey = baseEyeY * fs.hy, ez = baseEyeZ * fs.hz;
    if (eyeLeft) eyeLeft.position.set(-ex, ey, ez);
    if (eyeRight) eyeRight.position.set(ex, ey, ez);
    if (pupilLeft) pupilLeft.position.set(-ex, ey, ez + 0.008);
    if (pupilRight) pupilRight.position.set(ex, ey, ez + 0.008);
    if (browLeftRef) browLeftRef.position.set(-ex, ey + 0.024 * fs.hy, ez + 0.005);
    if (browRightRef) browRightRef.position.set(ex, ey + 0.024 * fs.hy, ez + 0.005);
    if (hairMeshRef) hairMeshRef.scale.set(fs.hx, fs.hy, fs.hz);
    if (chest) chest.scale.set(fs.tx, 1.0, 1.0);
  }

  function setHeroMaskVisible(showMask) {
    const show = (showMask !== false);
    if (heroMaskGroupRef) heroMaskGroupRef.visible = show;
    if (eyeLeft) eyeLeft.visible = !show;
    if (eyeRight) eyeRight.visible = !show;
    if (pupilLeft) pupilLeft.visible = !show;
    if (pupilRight) pupilRight.visible = !show;
  }
  if (!isBot && arch.faceShape) {
    applyFaceShape(arch.faceShape);
  }

  const dstScene = (opts && opts.targetScene !== undefined) ? opts.targetScene : scene;
  if (dstScene) dstScene.add(root);

  const rig = {
    root,
    headMesh: head,
    neckMesh: neck,
    hairMesh: hairMeshRef,
    heroMaskGroup: heroMaskGroupRef,
    browMeshes: [browLeftRef, browRightRef].filter(Boolean),
    charGeos: geos,
    applyFaceShape,
    setHeroMaskVisible,
    pelvisGroup,
    leftLegPivot,
    leftCalfPivot,
    rightLegPivot,
    rightCalfPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    leftForearmPivot,
    rightArmPivot,
    rightForearmPivot,
    shadowCaster: chest,
    shadowMesh,
    heroCape,
    heroFlightJets,
    nameplateSprite,
    updateNameplate,
    unmaskSnatcher,
    ensureUniqueMaterials,
    releaseResources,
    setEnemyObj,
    materials: flashableMaterials,
    originalColors,
    arch,
    kind
  };

  return rig;
}

function pickEnemyTypeForCurrentDifficulty() {
  // If player is on Toronto Centre Island or on the ferry, ONLY peaceful citizens spawn!
  if (state.onFerry || state.onIsland || (player && player.pos && player.pos.z > 950) || (city && city.isInsideCentreIsland && city.isInsideCentreIsland(player.pos.x, player.pos.z))) {
    const archIdx = Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length);
    return { kind: 'civilian', archIdx };
  }

  const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;
  const civRatio = (cfg.civilianRatio !== undefined) ? cfg.civilianRatio : 0.50;
  const botRatio = (cfg.robotRatio !== undefined) ? cfg.robotRatio : 0.35;
  const r = Math.random();
  if (r < civRatio) {
    const archIdx = Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length);
    return { kind: 'civilian', archIdx };
  } else if (r < civRatio + botRatio) {
    const archIdx = Math.floor(Math.random() * ROBOT_ARCHETYPES.length);
    return { kind: 'robot', archIdx };
  } else {
    const archIdx = Math.floor(Math.random() * SNATCHER_ARCHETYPES.length);
    return { kind: 'snatcher', archIdx };
  }
}

function spawnEnemy(x, z, kind = 'robot', archIdx = 0, isGuard = false, guardTitle = null) {
  // Support legacy call: spawnEnemy(x, z, archIdx, isGuard, guardTitle)
  if (typeof kind === 'number') {
    guardTitle = isGuard;
    isGuard = archIdx;
    archIdx = kind;
    kind = 'robot';
  }

  // Centre Island & Toronto Islands are strictly peaceful citizen sanctuary ("with only citizens")
  if (z > 950 || (city && city.isInsideCentreIsland && city.isInsideCentreIsland(x, z))) {
    kind = 'civilian';
    archIdx = Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length);
    isGuard = false;
    guardTitle = null;
  }

  // Citizens / civilians must NEVER spawn on active airport runways or taxiways
  const isRunway = (typeof islands !== 'undefined' && islands && islands.isAirportRunway && islands.isAirportRunway(x, z)) ||
    (typeof city !== 'undefined' && city && city.isAirportRunway && city.isAirportRunway(x, z));
  if (isRunway && (kind === 'civilian' || z > 840)) {
    return null;
  }

  // Snap downtown citizens cleanly onto a real concrete sidewalk (never spawn in an active traffic lane!)
  if (kind === 'civilian' && z <= 840 && city && city.snapOffRoad) {
    const snapped = city.snapOffRoad(x, z, 1.5, 0.65);
    if (snapped) { x = snapped[0]; z = snapped[1]; }
  }

  const fighterRig = create3DHumanFighter(x, z, kind, archIdx);
  const groundFloorY = (city && city.floorAt) ? city.floorAt(x, z, 0) : 0;
  fighterRig.root.position.y = groundFloorY;
  const arch = fighterRig.arch;
  const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;

  const maxHp = Math.round(arch.hp * (kind === 'civilian' ? 1.0 : cfg.hpMult) * (isGuard ? 1.25 : 1.0));
  const enemyName = guardTitle || arch.name;
  if (isGuard) {
    fighterRig.arch = Object.assign({}, arch, { name: enemyName });
  }
  fighterRig.updateNameplate(maxHp, maxHp, false);

  const enemyObj = {
    rig: fighterRig,
    sprite: fighterRig.root, // alias for position compatibility
    name: enemyName,
    kind: kind, // 'civilian' | 'robot' | 'snatcher' | 'hero'
    hp: maxHp,
    maxHp: maxHp,
    speed: arch.speed * (kind === 'civilian' ? 1.0 : cfg.speedMult) * (isGuard ? 1.1 : 1.0),
    damage: Math.round(arch.damage * (kind === 'civilian' ? 0 : cfg.damageMult) * (isGuard ? 1.2 : 1.0)),
    attackCooldown: 1.1 / cfg.attackCooldownMult,
    attackTimer: 0.5 + Math.random() * 0.5,
    attackProg: 0,
    aggroDist: isGuard ? 42 : (kind === 'civilian' ? 0 : cfg.aggroDist),
    isPunching: false,
    punchArm: 'right',
    punchHasDealtDamage: false,
    walkPhase: Math.random() * Math.PI * 2,
    flinchTimer: 0,
    isStaggered: false,
    staggerTimer: 0,
    isDead: false,
    isKnockedOut: false,
    koProgress: 0,
    vx: 0,
    vz: 0,
    isMissionGuard: isGuard,
    guardAnchor: isGuard ? { x, z } : null,
    isIslandCitizen: (z > 950 || (city && city.isInsideCentreIsland && city.isInsideCentreIsland(x, z)) || (typeof islands !== 'undefined' && islands && islands.isInsideIslands && islands.isInsideIslands(x, z))),
    // Civilian sidewalk & panic awareness fields
    isFleeing: false,
    fleeTimer: 0,
    ambientPanicTimer: 0,
    ambientThreatX: 0,
    ambientThreatZ: 0,
    sidewalkDir: Math.random() > 0.5 ? 1 : -1,
    crossingTimer: 0,
    crosswalkCd: 4 + Math.random() * 6,
    // Flying Superhero fields
    isFlying: false,
    flightAlt: 0,
    targetAlt: 0,
    flightTilt: 0,
    flightTimer: 0,
    flightCooldown: 1.5 + Math.random() * 4.0,
    heroState: 'patrol',
    heroStateTimer: 0,
    heroStrafeDir: Math.random() > 0.5 ? 1 : -1,
    heroBoltCd: 1.2 + Math.random() * 2.0,
    heroTargetRef: null,
    // Tactical 3-Faction Enemy AI fields
    aiState: 'approach',
    aiStateTimer: 0,
    strafeDir: Math.random() > 0.5 ? 1 : -1,
    windupTimer: 0,
    boltCd: 2.2 + Math.random() * 2.8,
    lastAttacker: null,
    lastAttackerTime: 0,
    activeTargetKind: 'player',
    activeTargetRef: null,
    unmasked: false,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2.0 + Math.random() * 3.0
  };

  // Network identity (host-authoritative multiplayer sync)
  enemyObj.archIdx = archIdx;
  enemyObj.netId = NET_PREFIX + '-' + (netEnemySeq++);

  // Provide enemyObj reference to rig closure for live nameplate & unmasked updates
  fighterRig.enemyObj = enemyObj;
  fighterRig.setEnemyObj(enemyObj);
  enemies.push(enemyObj);
  return enemyObj;
}

// Street patrol targets distributed across Downtown Toronto sectors
const ALL_TORONTO_STREET_TARGETS = [
  // Sector 1: Bremner Blvd & CN Tower Perimeter (South)
  { x: -360, z: 290, idx: 0 }, { x: -310, z: 285, idx: 1 }, { x: -410, z: 290, idx: 2 },
  { x: -260, z: 290, idx: 3 }, { x: -210, z: 285, idx: 0 }, { x: -460, z: 290, idx: 1 },
  // Sector 2: Front St Corridor (North of CN Tower)
  { x: -360, z: 120, idx: 2 }, { x: -310, z: 110, idx: 3 }, { x: -420, z: 120, idx: 0 },
  { x: -470, z: 115, idx: 1 }, { x: -260, z: 110, idx: 2 }, { x: -210, z: 115, idx: 3 },
  // Sector 3: Simcoe, Wellington & Metro Hall
  { x: -210, z: -60, idx: 0 }, { x: -160, z: -60, idx: 1 }, { x: -240, z: -100, idx: 2 },
  { x: -180, z: -120, idx: 3 }, { x: -280, z: -70, idx: 0 }, { x: -330, z: -60, idx: 1 },
  // Sector 4: Entertainment District & King St West
  { x: -140, z: -40, idx: 2 }, { x: -150, z: 120, idx: 3 }, { x: -220, z: -160, idx: 0 },
  { x: -280, z: -160, idx: 1 }, { x: -340, z: -170, idx: 2 }, { x: -400, z: -170, idx: 3 },
  { x: -450, z: -180, idx: 0 }, { x: -500, z: -180, idx: 1 },
  // Sector 5: Rogers Centre Plaza & Blue Jays Way
  { x: -440, z: 230, idx: 2 }, { x: -460, z: 180, idx: 3 }, { x: -500, z: 240, idx: 0 },
  { x: -520, z: 300, idx: 1 }, { x: -480, z: 340, idx: 2 }, { x: -540, z: 360, idx: 3 },
  // Sector 6: Roundhouse Park & Steam Whistle
  { x: -220, z: 320, idx: 0 }, { x: -260, z: 340, idx: 1 }, { x: -180, z: 330, idx: 2 },
  { x: -200, z: 360, idx: 3 }, { x: -240, z: 380, idx: 0 }, { x: -160, z: 370, idx: 1 },
  // Sector 7: Financial District (Bay & King, Wellington, TD Centre)
  { x: -80, z: 80, idx: 2 }, { x: 30, z: 140, idx: 3 }, { x: 100, z: -60, idx: 0 },
  { x: -10, z: -120, idx: 1 }, { x: 50, z: -70, idx: 2 }, { x: 120, z: -110, idx: 3 },
  { x: 180, z: -90, idx: 0 }, { x: 230, z: -130, idx: 1 }, { x: 160, z: -170, idx: 2 },
  { x: 220, z: -210, idx: 3 }, { x: 280, z: -180, idx: 0 }, { x: 320, z: -140, idx: 1 },
  // Sector 8: Union Station & Scotiabank Arena
  { x: -100, z: -20, idx: 2 }, { x: -50, z: -20, idx: 3 }, { x: 20, z: -30, idx: 0 },
  { x: 80, z: -20, idx: 1 }, { x: 140, z: -30, idx: 2 }, { x: 200, z: -40, idx: 3 },
  { x: 260, z: 40, idx: 0 }, { x: 240, z: 90, idx: 1 }, { x: 200, z: 120, idx: 2 },
  // Sector 9: Harbourfront / Queens Quay Promenade
  { x: -320, z: 420, idx: 3 }, { x: -240, z: 430, idx: 0 }, { x: -160, z: 440, idx: 1 },
  { x: -80, z: 450, idx: 2 }, { x: 0, z: 460, idx: 3 }, { x: 100, z: 460, idx: 0 },
  { x: 200, z: 450, idx: 1 }, { x: 280, z: 440, idx: 2 }, { x: 340, z: 430, idx: 3 },
  // Sector 10: University Ave & Roy Thomson Hall
  { x: -120, z: -180, idx: 0 }, { x: -70, z: -190, idx: 1 }, { x: -30, z: -220, idx: 2 },
  { x: 20, z: -240, idx: 3 }, { x: 60, z: -280, idx: 0 }, { x: -40, z: -270, idx: 1 },
  // Sector 11: Spadina & CityPlace Corridor
  { x: -580, z: 200, idx: 2 }, { x: -620, z: 260, idx: 3 }, { x: -660, z: 320, idx: 0 },
  { x: -640, z: 380, idx: 1 }, { x: -600, z: 440, idx: 2 }, { x: -680, z: 450, idx: 3 },
  // Sector 12: York St & Lakeshore Boulevard
  { x: -120, z: 220, idx: 0 }, { x: -60, z: 230, idx: 1 }, { x: 0, z: 230, idx: 2 },
  { x: 60, z: 240, idx: 3 }, { x: 120, z: 250, idx: 0 }, { x: 180, z: 260, idx: 1 }
];

var subwayTrainPassengers = [];

function populateEnemies() {
  // Clear any existing ambient enemies (preserve alive mission guards, network mirrors and subway platform citizens)
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e.isMissionGuard && !e.isRemoteMirror && !e.isSubwayCitizen) {
      disposeFighterRig(e.rig);
      enemies.splice(i, 1);
    }
  }
  if (isNetGuest()) return;   // the host populates the shared city

  const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;

  if (city) {
    const pX = player.pos.x;
    const pZ = player.pos.z;

    // Sort targets by proximity to the player's CURRENT location!
    // Exclude targets that are too close (< 25m) so they don't pop up immediately on the player
    const sortedTargets = ALL_TORONTO_STREET_TARGETS.slice().map(t => {
      return { ...t, dist: Math.hypot(t.x - pX, t.z - pZ) };
    }).filter(t => t.dist >= 25).sort((a, b) => a.dist - b.dist);

    let spawnedCount = 0;
    for (let i = 0; i < sortedTargets.length && spawnedCount < cfg.targetEnemies; i++) {
      const target = sortedTargets[i];
      let spot = city.findOpenSpot(target.x, target.z, 0, 25, 2.0);
      let fromPlayer = Math.hypot(spot.x - pX, spot.z - pZ);
      const fromPeace = Math.hypot(spot.x - city.peaceZone.x, spot.z - city.peaceZone.z);

      if (!city.isInsidePeaceZone(spot.x, spot.z) &&
        fromPeace >= city.peaceZone.radius + 15 &&
        fromPlayer >= 22) {
        const { kind, archIdx } = pickEnemyTypeForCurrentDifficulty();
        spawnEnemy(spot.x, spot.z, kind, archIdx);
        spawnedCount++;
      }
    }

    // If still need more to satisfy target count (e.g. Impossible 88)
    while (spawnedCount < cfg.targetEnemies) {
      const spawned = spawnSingleReinforcement();
      if (spawned) spawnedCount++;
      else break;
    }
    // Lazy-stream island citizens when any player is approaching/on Toronto Islands
    const players = allPlayerPositions();
    if (state.onFerry || state.onIsland || players.some(p => p.z > 550)) {
      ensureIslandCitizensPopulated();
    }
    // Pre-populate peaceful commuters across TTC Subway stations & train cars
    populateSubwayCitizens();
    // Spawn Toronto's 10 NPC Hero Allies (automatically replaced 1-for-1 by friends in Multiplayer!)
    syncNpcHeroSquad();
  } else {
    const spawns = [
      [-8, -18, 0], [8, -18, 1], [-20, 16, 2], [20, 16, 3],
      [-26, -10, 0], [26, -10, 1], [0, 28, 2], [-18, -28, 3]
    ];
    spawns.slice(0, cfg.targetEnemies).forEach(([x, z, idx]) => {
      const { kind, archIdx } = pickEnemyTypeForCurrentDifficulty();
      spawnEnemy(x, z, kind, archIdx);
    });
  }
}

// ============================================================================
// 10 NPC HERO ALLIES ("TORONTO DEFENDERS") — REPLACED 1-FOR-1 BY FRIENDS IN CO-OP!
// ============================================================================
const NPC_HERO_PATROL_ANCHORS = [
  [392, -1012], [120, -760], [240, -165], [-230, -335], [765, -490],
  [-560, -1040], [485, 360], [-210, 325], [-545, -830], [945, -455]
];

function syncNpcHeroSquad() {
  if (!city || isNetGuest()) return;
  const remoteCount = (window.multiplayer && window.multiplayer.remotePlayers) ? window.multiplayer.remotePlayers.size : 0;
  const targetHeroes = Math.max(0, 10 - remoteCount);

  const currentHeroes = [];
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e && !e.isDead && e.kind === 'hero') currentHeroes.push(e);
  }

  // If human friends joined multiplayer, gracefully retire excess NPC Heroes 1-for-1!
  while (currentHeroes.length > targetHeroes) {
    const removed = currentHeroes.pop();
    const idx = enemies.indexOf(removed);
    if (idx !== -1) enemies.splice(idx, 1);
    if (removed && removed.rig) disposeFighterRig(removed.rig);
  }

  // Spawn missing NPC Heroes across downtown Toronto (and close to active emergencies/player)
  const usedSlots = new Set(currentHeroes.map(h => h.heroSlotIdx));
  for (let slot = 0; slot < 10 && currentHeroes.length < targetHeroes; slot++) {
    if (usedSlots.has(slot)) continue;
    let baseX, baseZ;
    if (slot < 3 && missionState && missionState.active && missionState.pos) {
      const a = slot * 2.1 + 0.4;
      baseX = missionState.pos.x + Math.cos(a) * 26;
      baseZ = missionState.pos.z + Math.sin(a) * 26;
    } else if (slot === 3 && player && player.pos && player.pos.z < 650) {
      baseX = player.pos.x + 16;
      baseZ = player.pos.z - 18;
    } else if (slot === 4 && player && player.pos && player.pos.z < 650) {
      baseX = player.pos.x - 22;
      baseZ = player.pos.z - 28;
    } else {
      const anc = NPC_HERO_PATROL_ANCHORS[slot % NPC_HERO_PATROL_ANCHORS.length];
      baseX = anc[0];
      baseZ = anc[1];
    }
    let sp = city.findOpenSpot(baseX, baseZ, 1, 18, 1.5);
    if (!sp) sp = { x: baseX, z: baseZ };
    const hero = spawnEnemy(sp.x, sp.z, 'hero', slot);
    if (hero) {
      hero.heroSlotIdx = slot;
      hero.heroPatrolAnchor = { x: NPC_HERO_PATROL_ANCHORS[slot][0], z: NPC_HERO_PATROL_ANCHORS[slot][1] };
      hero.heroRallyGroup = (slot < 5); // 5 heroes actively respond to every emergency, 5 patrol Toronto & help nearby!
      hero.attackCooldown = 0.85;
      // Launch slot 4 (and alternating patrol heroes) directly into sky patrol so flying caped heroes are visible overhead!
      if (slot === 4 || slot === 7) {
        hero.isFlying = true;
        hero.flightAlt = 11.5;
        hero.targetAlt = 12.5;
        hero.flightTilt = 1.0;
        if (hero.rig && hero.rig.root) hero.rig.root.position.y = hero.flightAlt;
      } else {
        hero.groundPatrolHold = 6.0 + (slot % 3) * 3.0;
      }
      currentHeroes.push(hero);
    }
  }
}

function spawnSingleReinforcement(originX, originZ) {
  if (!city || isNetGuest()) return null;
  let pX = originX, pZ = originZ;
  if (pX === undefined) {
    // Spread reinforcements around ALL players so a guest exploring elsewhere still has foes
    const players = allPlayerPositions();
    const o = players[Math.floor(Math.random() * players.length)];
    pX = o.x; pZ = o.z;
  }

  // If spawning on dedicated Toronto Islands archipelago
  const onArchipelago = (typeof islands !== 'undefined' && islands && islands.isInsideIslands && islands.isInsideIslands(pX, pZ)) || pZ > 840;
  if (onArchipelago) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 22 + Math.random() * 45;
      const tx = pX + Math.cos(angle) * dist;
      const tz = pZ + Math.sin(angle) * dist;
      // Prohibit spawning reinforcements on Billy Bishop active runway or taxiways
      const onRwy = (typeof islands !== 'undefined' && islands && islands.isAirportRunway && islands.isAirportRunway(tx, tz)) ||
        (typeof city !== 'undefined' && city && city.isAirportRunway && city.isAirportRunway(tx, tz));
      if (onRwy) continue;
      if (islands && islands.canMoveTo(tx, tz, 0.5, 0.55)) {
        const fromAnyPlayer = nearestPlayerDist(tx, tz);
        if (fromAnyPlayer >= 16) {
          const { kind, archIdx } = pickEnemyTypeForCurrentDifficulty();
          return spawnEnemy(tx, tz, kind, archIdx);
        }
      }
    }
    return null;
  }

  // Try several angles to ensure finding an open walkable street
  for (let attempt = 0; attempt < 8; attempt++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 32 + Math.random() * 45; // 32m to 77m away
    const tx = pX + Math.cos(angle) * dist;
    const tz = pZ + Math.sin(angle) * dist;

    // Check world bounds
    if (city.bounds) {
      if (tx < city.bounds.minX + 15 || tx > city.bounds.maxX - 15 ||
        tz < city.bounds.minZ + 15 || tz > city.bounds.maxZ - 15) {
        continue;
      }
    }

    const spot = city.findOpenSpot(tx, tz, 2, 18, 2.0);
    const fromPeace = Math.hypot(spot.x - city.peaceZone.x, spot.z - city.peaceZone.z);
    const fromOrigin = Math.hypot(spot.x - pX, spot.z - pZ);
    const fromAnyPlayer = nearestPlayerDist(spot.x, spot.z);

    if (!city.isInsidePeaceZone(spot.x, spot.z) &&
      fromPeace >= city.peaceZone.radius + 15 &&
      fromAnyPlayer >= 24 && fromOrigin <= 90) {
      const { kind, archIdx } = pickEnemyTypeForCurrentDifficulty();
      return spawnEnemy(spot.x, spot.z, kind, archIdx);
    }
  }
  return null;
}

function spawnAdditionalEnemies(count) {
  if (!city) return;
  for (let i = 0; i < count; i++) {
    spawnSingleReinforcement();
  }
}

let islandLeaveUnloadTimer = 0;
function ensureIslandCitizensPopulated() {
  if (!city) return;
  ensureIslandsLoaded();
  if (!enemies.some(e => e.isIslandCitizen)) {
    populateCentreIslandCitizens();
  }
  islandLeaveUnloadTimer = 0;
}

function unloadDistantIslandCitizens() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.isIslandCitizen && !e.isRemoteMirror && !e.isMissionGuard) {
      disposeFighterRig(e.rig);
      enemies.splice(i, 1);
    }
  }
}

function populateCentreIslandCitizens() {
  if (!city) return;
  const IZ = o => ((typeof islands !== 'undefined' && islands && islands.Z_BASE) ? islands.Z_BASE : 1200) + o;

  // Pre-populate Centre Island attractions with generous Torontonian citizens & tourists (175+ people)
  const islandSpots = [
    // North Island Ferry Terminal & Arrival Plaza
    [0, IZ(5)], [0, IZ(15)], [-6, IZ(10)], [6, IZ(10)], [12, IZ(18)], [-12, IZ(18)], [18, IZ(25)], [-8, IZ(28)],
    [5, IZ(32)], [-5, IZ(32)], [14, IZ(35)], [22, IZ(38)], [10, IZ(40)], [-10, IZ(40)], [2, IZ(22)],

    // Pizza Pizza & Subway outdoor dining patio
    [12, IZ(44)], [12, IZ(52)], [14, IZ(64)], [6, IZ(55)], [6, IZ(65)], [16, IZ(48)], [16, IZ(58)],
    [20, IZ(44)], [20, IZ(52)], [20, IZ(62)], [20, IZ(70)], [24, IZ(48)], [24, IZ(66)], [8, IZ(48)],

    // Toronto Island BBQ & Beer Co. dining deck, smoker patio & bar
    [62, IZ(60)], [68, IZ(60)], [74, IZ(62)], [60, IZ(70)], [66, IZ(70)], [72, IZ(70)], [58, IZ(80)],
    [64, IZ(80)], [70, IZ(80)], [76, IZ(75)], [56, IZ(88)], [62, IZ(88)], [68, IZ(88)], [74, IZ(85)],
    [80, IZ(70)], [80, IZ(80)],

    // Park Washroom & Public Lockers Building
    [12, IZ(82)], [14, IZ(88)], [16, IZ(92)], [18, IZ(85)], [20, IZ(85)], [10, IZ(92)], [22, IZ(90)], [14, IZ(95)],

    // First Bridge (North Arrival Bridge over North Lagoon)
    [28, IZ(122)], [28, IZ(128)], [28, IZ(135)], [28, IZ(142)], [28, IZ(150)], [26, IZ(125)], [30, IZ(132)], [26, IZ(145)], [30, IZ(152)],

    // Shaded Wooded Path to Centreville
    [40, IZ(165)], [48, IZ(170)], [55, IZ(172)], [62, IZ(176)], [70, IZ(180)], [78, IZ(184)], [85, IZ(188)], [92, IZ(190)],
    [100, IZ(192)], [108, IZ(195)], [115, IZ(196)], [122, IZ(198)], [130, IZ(200)], [138, IZ(200)],

    // Centreville Turn-of-the-Century Victorian Village Square & Town Hall
    [155, IZ(195)], [160, IZ(190)], [165, IZ(195)], [170, IZ(190)], [175, IZ(190)], [180, IZ(185)], [185, IZ(190)],
    [190, IZ(195)], [195, IZ(195)], [200, IZ(200)], [205, IZ(200)], [210, IZ(195)], [215, IZ(200)], [220, IZ(195)],
    [225, IZ(195)], [230, IZ(200)], [180, IZ(178)], [180, IZ(205)], [170, IZ(210)], [190, IZ(210)], [165, IZ(215)],
    [175, IZ(215)], [185, IZ(220)], [195, IZ(220)], [205, IZ(215)], [215, IZ(215)], [150, IZ(215)], [160, IZ(225)],

    // Centreville Railway Station Platform (Beasley Bear Express)
    [155, IZ(165)], [160, IZ(165)], [165, IZ(165)], [170, IZ(165)], [155, IZ(168)], [160, IZ(168)], [165, IZ(168)],

    // Far Enough Farm (Historic 1959 Petting Farm, Big Red Barn & Paddocks)
    [265, IZ(185)], [275, IZ(180)], [285, IZ(175)], [295, IZ(175)], [305, IZ(175)], [315, IZ(175)], [325, IZ(175)],
    [270, IZ(165)], [285, IZ(165)], [295, IZ(165)], [310, IZ(165)], [320, IZ(165)], [280, IZ(195)], [295, IZ(195)],
    [310, IZ(195)], [325, IZ(195)], [285, IZ(205)], [300, IZ(205)], [315, IZ(205)],

    // Manitou Bridge over Long Pond
    [0, IZ(235)], [0, IZ(245)], [0, IZ(255)], [0, IZ(265)], [0, IZ(275)], [-2, IZ(240)], [2, IZ(250)], [-2, IZ(260)], [2, IZ(270)],

    // Grand Fountain Plaza
    [0, IZ(292)], [-8, IZ(298)], [8, IZ(298)], [-12, IZ(310)], [12, IZ(310)], [-8, IZ(322)], [8, IZ(322)], [0, IZ(326)],
    [-6, IZ(304)], [6, IZ(304)], [-6, IZ(316)], [6, IZ(316)], [0, IZ(300)], [0, IZ(318)],

    // Grand Formal Gardens & twin sunken Reflecting Pools (East & West)
    [0, IZ(340)], [0, IZ(360)], [0, IZ(380)], [0, IZ(400)], [0, IZ(420)], [-10, IZ(350)], [10, IZ(350)],
    [-18, IZ(360)], [-18, IZ(380)], [-18, IZ(400)], [18, IZ(360)], [18, IZ(380)], [18, IZ(400)],
    [-26, IZ(350)], [-26, IZ(410)], [26, IZ(350)], [26, IZ(410)], [-34, IZ(380)], [34, IZ(380)],

    // William Meany Hedge Maze (South Centre Island, West of Avenue - at the 1888 antique school bell & paths!)
    [-35, IZ(385)], [-45, IZ(385)], [-55, IZ(385)], [-65, IZ(385)], [-75, IZ(385)], [-85, IZ(385)],
    [-55, IZ(370)], [-75, IZ(370)], [-55, IZ(400)], [-75, IZ(400)], [-65, IZ(410)], [-65, IZ(360)],
    [-45, IZ(370)], [-45, IZ(400)], [-85, IZ(370)], [-85, IZ(400)],

    // South Beach Cafe & Grill beachfront patio
    [34, IZ(455)], [28, IZ(458)], [40, IZ(458)], [34, IZ(462)], [26, IZ(452)], [42, IZ(452)], [30, IZ(465)], [38, IZ(465)],

    // Toronto Island Bicycle Rental & Surrey quadricycles
    [-34, IZ(455)], [-28, IZ(458)], [-40, IZ(458)], [-34, IZ(462)], [-26, IZ(452)], [-42, IZ(452)], [-30, IZ(465)], [-38, IZ(465)],

    // Beach Lockers & changing rooms
    [-10, IZ(452)], [-5, IZ(452)], [10, IZ(452)], [0, IZ(455)],

    // Centre Island South Beach Boardwalk & 120m Pier (Lake Ontario)
    [0, IZ(470)], [0, IZ(490)], [0, IZ(510)], [0, IZ(530)], [0, IZ(550)], [0, IZ(570)], [0, IZ(585)],
    [-3, IZ(480)], [3, IZ(500)], [-3, IZ(520)], [3, IZ(540)], [-3, IZ(560)], [3, IZ(575)],
    [-35, IZ(450)], [35, IZ(450)], [-70, IZ(450)], [70, IZ(450)],

    // Olympic Island Great Lawn (skyline panorama)
    [-160, IZ(330)], [-140, IZ(320)], [-180, IZ(340)], [-150, IZ(350)], [-170, IZ(310)],

    // Gibraltar Point 1808 Lighthouse Sanctuary
    [-480, IZ(305)], [-460, IZ(330)], [-470, IZ(290)], [-490, IZ(320)],

    // Ward's Island Summer Village & Ward's Cafe patio
    [1050, IZ(85)], [1040, IZ(70)], [1020, IZ(40)], [1140, IZ(0)], [1060, IZ(95)], [1030, IZ(60)],

    // Algonquin Island cottage lanes & footbridge
    [540, IZ(80)], [520, IZ(60)], [750, IZ(60)], [560, IZ(90)], [530, IZ(70)],

    // Hanlan's Point dock & ball diamonds
    [-720, IZ(-80)], [-780, IZ(0)], [-740, IZ(-40)], [-760, IZ(-20)]
  ];

  islandSpots.forEach(([ix, iz], idx) => {
    // Only spawn if spot is open and not crowded
    const nearby = enemies.some(e => !e.isDead && Math.hypot(e.rig.root.position.x - ix, e.rig.root.position.z - iz) < 3.2);
    if (!nearby) {
      const archIdx = idx % CIVILIAN_ARCHETYPES.length;
      const cit = spawnEnemy(ix, iz, 'civilian', archIdx);
      if (cit) cit.isIslandCitizen = true;
    }
  });
}

function setDifficulty(diffKey, announce = true) {
  if (!DIFFICULTY_CONFIGS[diffKey]) return;
  state.difficulty = diffKey;
  const cfg = DIFFICULTY_CONFIGS[diffKey];

  // Update in-game HUD badge
  const diffBadge = document.getElementById('diff-badge');
  if (diffBadge) {
    diffBadge.innerText = `DIFF: ${cfg.name}`;
    diffBadge.className = `tag ${cfg.tagClass}`;
  }

  // Update menu start modal buttons
  document.querySelectorAll('.diff-btn').forEach(btn => {
    if (btn.getAttribute('data-diff') === diffKey) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Adjust existing live enemies to new multipliers
  enemies.forEach(enemy => {
    if (enemy.isDead || enemy.isKnockedOut) return;
    if (enemy.kind !== 'civilian') {
      enemy.speed = enemy.rig.arch.speed * cfg.speedMult;
      enemy.damage = Math.round(enemy.rig.arch.damage * cfg.damageMult);
      enemy.attackCooldown = (1.1 / cfg.attackCooldownMult);
      enemy.aggroDist = cfg.aggroDist;
    }
  });

  // Scale active enemy population (host only; guests see the host's city)
  // Island civilians and peaceful citizens are strictly preserved and never culled!
  const aliveEnemies = enemies.filter(e => !e.isDead && !e.isRemoteMirror && e.kind !== 'civilian' && !e.isIslandCitizen);
  if (isNetGuest()) {
    // nothing: difficulty of the shared city is the host's setting
  } else if (aliveEnemies.length < cfg.targetEnemies) {
    spawnAdditionalEnemies(cfg.targetEnemies - aliveEnemies.length);
  } else if (aliveEnemies.length > cfg.targetEnemies) {
    const excess = aliveEnemies.length - cfg.targetEnemies;
    const sorted = aliveEnemies.slice().sort((a, b) => {
      const da = a.rig.root.position.distanceTo(player.pos);
      const db = b.rig.root.position.distanceTo(player.pos);
      return db - da; // remove furthest first
    });
    for (let i = 0; i < excess; i++) {
      const e = sorted[i];
      disposeFighterRig(e.rig);
      const idx = enemies.indexOf(e);
      if (idx !== -1) enemies.splice(idx, 1);
    }
  }

  if (announce) {
    showAnnouncement(`⚡ DIFFICULTY: ${cfg.name} — ${cfg.sub} ⚡`);
    audio.playImpact('heavy');
  }
}

function cycleDifficulty(dir) {
  const curIdx = DIFFICULTY_ORDER.indexOf(state.difficulty || 'medium');
  let nextIdx = curIdx + dir;
  if (nextIdx < 0) nextIdx = 0;
  if (nextIdx >= DIFFICULTY_ORDER.length) nextIdx = DIFFICULTY_ORDER.length - 1;
  if (nextIdx !== curIdx) {
    setDifficulty(DIFFICULTY_ORDER[nextIdx], true);
  }
}

function ensureInitialEnemiesLoaded() {
  if (_initialEnemiesSpawned) return;
  _initialEnemiesSpawned = true;
  populateEnemies();
}

// ============================================================================
// TORONTO CITY EMERGENCY DISPATCH, ALIEN DROPSHIPS & BOSS RESCUE SYSTEM (v3.0)
// Pure heroic wins — zero failure stakes! Robots & aliens chase fleeing citizens;
// alien saucers fly in over the skyline and beam down squads; tougher Boss
// Monsters drop in every 3rd emergency with telegraphed shockwave slams!
// ============================================================================
const MISSION_LANDMARKS = [
  { id: 'yongeDundas',   name: 'Yonge-Dundas Square',   sub: 'Eaton Centre & Dundas St E',       coords: [392.0, -1012.0] },
  { id: 'nathanPhillips',name: 'Nathan Phillips Square',sub: 'Toronto Sign & City Hall Plaza',   coords: [120.0, -760.0] },
  { id: 'royalYork',     name: 'Fairmont Royal York',   sub: 'Front St W Château Forecourt',     coords: [176.0, -172.0] },
  { id: 'unionStation',  name: 'Union Station',         sub: 'Sir John A. Macdonald Plaza',      coords: [262.0, -158.0] },
  { id: 'royThomson',    name: 'Roy Thomson Hall',      sub: 'King Street West Plaza',           coords: [-229.0, -338.0] },
  { id: 'stLawrence',    name: 'St. Lawrence Market',   sub: 'Front St E Clock Pavilion',        coords: [956.0, -455.0] },
  { id: 'roundhouse',    name: 'Roundhouse Park',       sub: 'Historic Locomotive Lawn',         coords: [-204.0, 335.0] },
  { id: 'gooderham',     name: 'Gooderham Flatiron',    sub: 'Berczy Park & Dog Fountain',       coords: [765.0, -491.0] },
  { id: 'pecautSquare',  name: 'David Pecaut Square',   sub: 'Metro Hall Civic Green',           coords: [-245.0, -240.0] },
  { id: 'rogersCentre',  name: 'Rogers Centre',         sub: 'Bremner Boulevard Gate',           coords: [-460.0, 390.0] },
  { id: 'chinatown',     name: 'Chinatown',             sub: 'Spadina Ave & Dundas St W',        coords: [-585.0, -1048.0] },
  { id: 'harbourSquare', name: 'Harbour Square Park',   sub: 'Queens Quay Waterfront Boardwalk', coords: [485.0, 368.0] },
  { id: 'sugarBeach',    name: "Canada's Sugar Beach",  sub: 'Jarvis Slip & Pink Umbrellas',     coords: [885.0, 58.0] },
  { id: 'grangePark',    name: 'Grange Park',           sub: 'AGO & Historic Grange Lawn',       coords: [-550.0, -830.0] },
  { id: 'trinityBell',   name: 'Trinity Bellwoods Park',sub: 'Queen St W Great Lawn',            coords: [-1675.0, -550.0] },
  { id: 'distillery',    name: 'Distillery District',   sub: 'Mill St Historic Cobblestones',    coords: [1435.0, -365.0] }
];

const EMERGENCY_THEMES = {
  robots: { id: 'robots', label: 'ROBOT AMBUSH',    hex: '#ef4444', threeHex: 0xef4444, glow: 'rgba(239, 68, 68, 0.45)',  pts: 1500 },
  ufo:    { id: 'ufo',    label: 'ALIEN DROPSHIP',  hex: '#c026d3', threeHex: 0xc026d3, glow: 'rgba(192, 38, 211, 0.48)', pts: 2000 },
  boss:   { id: 'boss',   label: 'BOSS SIEGE',      hex: '#f59e0b', threeHex: 0xf59e0b, glow: 'rgba(245, 158, 11, 0.55)', pts: 3500 }
};

function getHeroRankTitle(saved) {
  if (saved >= 35) return 'LEGEND OF TORONTO';
  if (saved >= 20) return 'SHIELD OF THE 6IX';
  if (saved >= 10) return 'DOWNTOWN GUARDIAN';
  if (saved >= 4)  return 'STREET DEFENDER';
  return 'CITY PROTECTOR';
}

const missionState = {
  active: false,
  type: 'robots', // 'robots' | 'ufo' | 'boss'
  landmark: null,
  color: EMERGENCY_THEMES.robots,
  pos: { x: 0, y: 0, z: 0 },
  guards: [],      // active hostile attackers (robots / aliens / boss)
  citizens: [],    // fleeing citizens to rescue
  boss: null,      // reference to boss monster when type === 'boss'
  completedCount: 0,
  cooldownTimer: 0,
  state: 'ready',  // 'ready' | 'active' | 'completed' | 'cooldown'
  ufoPhase: 'hidden', // 'hidden' | 'approaching' | 'beaming' | 'hovering' | 'departing'
  ufoTimer: 0,
  ufoStartPos: { x: 0, y: 150, z: 0 },
  ufoHoverPos: { x: 0, y: 48, z: 0 },
  beamedCount: 0,
  _token: 0
};

// Persistent Reusable Sky Beacon + 3D Alien Saucer + Boss Shockwave Ring
// (Zero runtime PointLights added/removed -> zero Three.js shader recompiles!)
let _emergencyVisuals = null;
function ensureEmergencyVisuals() {
  if (_emergencyVisuals) return _emergencyVisuals;

  // 1. Ground Distress Ring + Sky Signal Flare (for robot chases & rally sightlines)
  const beaconGroup = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xef4444, transparent: true, opacity: 0.50, side: THREE.DoubleSide, depthWrite: false
  });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(4.5, 6.2, 36), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.18;
  beaconGroup.add(ringMesh);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xef4444, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 3.2, 165, 16, 1, true), beamMat);
  beamMesh.position.y = 82.5;
  beaconGroup.add(beamMesh);
  beaconGroup.visible = false;
  scene.add(beaconGroup);

  // 2. Sculpted 3D Alien Spaceship / Dropship visible gliding over the Toronto skyline!
  const ufoGroup = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x475569, roughness: 0.25, metalness: 0.85, emissive: 0x0f172a, emissiveIntensity: 0.35
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8, roughness: 0.20, metalness: 0.90
  });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x06b6d4, emissiveIntensity: 1.25,
    roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.86
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false });

  // Lower & upper saucer hull cones/discs
  const lowerHull = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 4.2, 2.8, 24), hullMat);
  lowerHull.position.y = -1.2;
  ufoGroup.add(lowerHull);
  const upperHull = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 12.2, 2.4, 24), rimMat);
  upperHull.position.y = 1.2;
  ufoGroup.add(upperHull);
  const ringRim = new THREE.Mesh(new THREE.TorusGeometry(12.0, 0.55, 8, 32), rimMat);
  ringRim.rotation.x = Math.PI / 2;
  ufoGroup.add(ringRim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), domeMat);
  dome.position.y = 2.1;
  ufoGroup.add(dome);
  const underCore = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.6, 0.8, 18), glowMat);
  underCore.position.y = -2.6;
  ufoGroup.add(underCore);

  // Rotating ring of 12 glowing plasma rim nodes
  const lightsRing = new THREE.Group();
  const nodeGeo = new THREE.SphereGeometry(0.62, 8, 8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, glowMat);
    node.position.set(Math.cos(a) * 11.4, -0.1, Math.sin(a) * 11.4);
    lightsRing.add(node);
  }
  ufoGroup.add(lightsRing);

  // Tall shimmering Tractor Beam cone extending from UFO underside to the street
  const tractorMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee, transparent: true, opacity: 0.28,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  const tractorBeam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 10.5, 58, 20, 1, true), tractorMat);
  tractorBeam.position.y = -31.5;
  ufoGroup.add(tractorBeam);

  ufoGroup.visible = false;
  scene.add(ufoGroup);

  // 3. Boss Telegraphed Shockwave Warning Ring (jump to dodge!)
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xf97316, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false
  });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.0, 36), shockMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.y = 0.22;
  shockRing.visible = false;
  scene.add(shockRing);

  _emergencyVisuals = {
    beaconGroup, ringMesh, ringMat, beamMesh, beamMat,
    ufoGroup, lightsRing, domeMat, glowMat, tractorBeam, tractorMat,
    shockRing, shockMat
  };
  return _emergencyVisuals;
}

function isPlayerSightseeingAway() {
  if (!player || !player.pos) return false;
  if (player.pos.y > 40 || player.pos.z > 780) return true;
  if (state.onFerry || state.onIsland || state.onPlane || state.inElevator) return true;
  return false;
}

function pickNextEmergencyLandmark() {
  const px = player && player.pos ? player.pos.x : 0;
  const pz = player && player.pos ? player.pos.z : 0;
  const candidates = MISSION_LANDMARKS.filter(lm => !missionState.landmark || lm.id !== missionState.landmark.id);
  // Prefer landmarks 180m–780m away so running, streetcars & passing cabs all shine!
  const midRange = candidates.filter(lm => {
    const d = Math.hypot(lm.coords[0] - px, lm.coords[1] - pz);
    return d >= 180 && d <= 780;
  });
  if (midRange.length > 0 && Math.random() < 0.78) {
    return midRange[Math.floor(Math.random() * midRange.length)];
  }
  const notTooClose = candidates.filter(lm => Math.hypot(lm.coords[0] - px, lm.coords[1] - pz) >= 140);
  const pool = notTooClose.length > 0 ? notTooClose : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

function spawnEmergencySquad(centerPos, type, token) {
  const citizens = [];
  const attackers = [];
  const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;
  const citCount = type === 'boss' ? 4 : 3;

  // 1. Spawn fleeing Toronto citizens right at the emergency scene
  for (let i = 0; i < citCount; i++) {
    const a = (i / citCount) * Math.PI * 2 + Math.random() * 0.5;
    const r = 4.0 + Math.random() * 6.0;
    let cx = centerPos.x + Math.cos(a) * r;
    let cz = centerPos.z + Math.sin(a) * r;
    if (city) {
      const op = city.findOpenSpot(cx, cz, 0, 10, 1.5);
      cx = op.x; cz = op.z;
    }
    const archIdx = Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length);
    const cit = spawnEnemy(cx, cz, 'civilian', archIdx);
    if (cit) {
      cit.isEmergencyCitizen = true;
      cit.emergencyAnchor = { x: centerPos.x, z: centerPos.z };
      // Give each citizen a distinct outward escape direction so they scatter down different streets!
      cit.fleeHeading = a + (Math.random() - 0.5) * 0.45;
      cit.fleeSteerCooldown = 0;
      cit.isFleeing = true;
      cit.fleeTimer = 999;
      cit.emergencyDistress = true;
      if (cit.rig && cit.rig.updateNameplate) cit.rig.updateNameplate(cit.hp, cit.maxHp, false);
      citizens.push(cit);
    }
  }

  // 2. Helper to spawn a single emergency attacker (either on street or beamed down from UFO!)
  const spawnAttacker = (idx, isBossUnit, fromBeam) => {
    if (missionState._token !== token) return null;
    const a = (idx * 2.1) + Math.random() * 0.4;
    const r = fromBeam ? (1.5 + Math.random() * 4.5) : (7.5 + Math.random() * 5.0);
    let ex = centerPos.x + Math.cos(a) * r;
    let ez = centerPos.z + Math.sin(a) * r;
    if (city) {
      const op = city.findOpenSpot(ex, ez, 0, 12, 1.8);
      ex = op.x; ez = op.z;
    }

    const enemyKind = (type === 'ufo' || (type === 'boss' && isBossUnit && Math.random() < 0.5)) ? 'snatcher' : 'robot';
    const archIdx = enemyKind === 'snatcher'
      ? Math.floor(Math.random() * SNATCHER_ARCHETYPES.length)
      : (1 + (idx % 3));
    const title = isBossUnit
      ? (enemyKind === 'snatcher' ? 'XENO OVERLORD' : 'GOLIATH SIEGE-BOT')
      : (enemyKind === 'snatcher' ? 'ALIEN ABDUCTOR' : 'ROGUE PATROL BOT');

    const fo = spawnEnemy(ex, ez, enemyKind, archIdx, true, title);
    if (!fo) return null;

    fo.isEmergencyEnemy = true;
    fo.isMissionGuard = true;
    fo.guardAnchor = { x: centerPos.x, z: centerPos.z };
    fo.chaseCitizen = citizens.length > 0 ? citizens[idx % citizens.length] : null;
    fo.aggroDist = 32;

    if (enemyKind === 'snatcher') {
      fo.unmasked = true;
      if (fo.rig && fo.rig.unmaskSnatcher) fo.rig.unmaskSnatcher();
    }

    if (fromBeam && fo.rig && fo.rig.root) {
      fo.beamDropProgress = 0;
      fo.beamStartY = centerPos.y + 38;
      fo.rig.root.position.y = fo.beamStartY;
      spawnDebris(ex, 1.4, ez, type === 'boss' ? 0xf59e0b : 0x22d3ee, 14, 7);
    }

    if (isBossUnit) {
      fo.isCityBoss = true;
      const bossHp = Math.round(540 * (cfg.hpMult || 1.0));
      fo.hp = bossHp;
      fo.maxHp = bossHp;
      fo.damage = Math.round(18 * (cfg.damageMult || 1.0));
      fo.speed = Math.max(3.6, fo.speed * 0.92);
      fo.bossSlamCooldown = 4.2;
      fo.bossSlamWindup = 0;
      fo.bossSlamPos = { x: ex, z: ez };
      if (fo.rig && fo.rig.root) {
        fo.rig.root.scale.set(2.55, 2.55, 2.55);
      }
      if (fo.rig && fo.rig.updateNameplate) fo.rig.updateNameplate(fo.hp, fo.maxHp, false);
      missionState.boss = fo;
    }

    attackers.push(fo);
    return fo;
  };

  if (type === 'robots') {
    const count = state.difficulty === 'easy' ? 3 : (state.difficulty === 'impossible' ? 5 : 4);
    for (let i = 0; i < count; i++) {
      setTimeout(() => spawnAttacker(i, false, false), i * 85);
    }
  } else if (type === 'ufo') {
    // Aliens beam down from the hovering spaceship once it arrives overhead!
    missionState._pendingBeamSpawns = state.difficulty === 'easy' ? 3 : (state.difficulty === 'impossible' ? 5 : 4);
    missionState._spawnAttackerFn = spawnAttacker;
  } else if (type === 'boss') {
    // Mothership drops 1 huge City Boss + 2 escorts!
    missionState._pendingBeamSpawns = 3; // index 0 = Boss, 1..2 = escorts
    missionState._spawnAttackerFn = spawnAttacker;
  }

  return { citizens, attackers };
}

function startNextMission() {
  if (!city || isNetGuest()) return;
  if (isPlayerSightseeingAway()) {
    missionState.state = 'cooldown';
    missionState.cooldownTimer = 4.0;
    return;
  }

  // Clean up any stale references
  const nextLm = pickNextEmergencyLandmark();
  const countSoFar = missionState.completedCount;
  // Every 3rd emergency is a Boss Monster Siege; otherwise mix UFO Dropships & Robot Ambushes!
  let type = 'robots';
  if (countSoFar > 0 && (countSoFar + 1) % 3 === 0) {
    type = 'boss';
  } else if (countSoFar % 2 === 1 || Math.random() < 0.5) {
    type = 'ufo';
  }
  const theme = EMERGENCY_THEMES[type];

  const lmCoords = nextLm.coords;
  let spot = city.findOpenSpot(lmCoords[0], lmCoords[1], 1, 8, 1.8);
  if (!spot || !city.canMoveTo(spot.x, spot.z, 0.8)) {
    spot = { x: lmCoords[0], z: lmCoords[1] };
  }
  if (city.isInsidePeaceZone(spot.x, spot.z)) {
    spot = city.findOpenSpot(lmCoords[0], lmCoords[1], 62, 88, 2.0);
  }
  const gY = city.floorAt ? city.floorAt(spot.x, spot.z, 0) : 0;
  const centerPos = { x: spot.x, y: gY, z: spot.z };

  const vis = ensureEmergencyVisuals();
  vis.ringMat.color.setHex(theme.threeHex);
  vis.beamMat.color.setHex(theme.threeHex);
  vis.beaconGroup.position.set(centerPos.x, centerPos.y, centerPos.z);
  vis.beaconGroup.visible = true;
  // Use the thin sky flare for Robot Ambushes; UFO/Boss emergencies have the full alien saucer & tractor beam!
  vis.beamMesh.visible = (type === 'robots');
  vis.shockRing.visible = false;

  missionState._token = (missionState._token || 0) + 1;
  missionState.active = true;
  missionState.type = type;
  missionState.landmark = nextLm;
  missionState.color = theme;
  missionState.pos = centerPos;
  missionState.visitedDropZone = false;
  missionState.boss = null;
  missionState.beamedCount = 0;
  missionState._pendingBeamSpawns = 0;
  missionState.state = 'active';

  // Configure UFO skyline approach if alien dropship or boss mothership!
  if (type === 'ufo' || type === 'boss') {
    const approachAngle = Math.random() * Math.PI * 2;
    const hoverY = type === 'boss' ? 54 : 44;
    missionState.ufoStartPos = {
      x: centerPos.x + Math.cos(approachAngle) * 260,
      y: 135,
      z: centerPos.z + Math.sin(approachAngle) * 260
    };
    missionState.ufoHoverPos = { x: centerPos.x, y: hoverY, z: centerPos.z };
    missionState.ufoPhase = 'approaching';
    missionState.ufoTimer = 0;
    const sc = type === 'boss' ? 1.55 : 1.05;
    vis.ufoGroup.scale.set(sc, sc, sc);
    vis.ufoGroup.position.set(missionState.ufoStartPos.x, missionState.ufoStartPos.y, missionState.ufoStartPos.z);
    vis.ufoGroup.rotation.set(0, 0, 0);
    vis.ufoGroup.visible = true;
    vis.tractorBeam.visible = false;
    vis.tractorMat.color.setHex(type === 'boss' ? 0xf59e0b : 0x22d3ee);
    vis.domeMat.emissive.setHex(type === 'boss' ? 0xf59e0b : 0x06b6d4);
    vis.glowMat.color.setHex(type === 'boss' ? 0xfacc15 : 0x34d399);
  } else {
    missionState.ufoPhase = 'hidden';
    vis.ufoGroup.visible = false;
  }

  const squad = spawnEmergencySquad(centerPos, type, missionState._token);
  missionState.citizens = squad.citizens;
  missionState.guards = squad.attackers;

  updateMissionHUD();

  if (type === 'boss') {
    showAnnouncement(`👹 BOSS ALERT! MOTHERSHIP DESCENDING OVER ${nextLm.name.toUpperCase()} — SAVE THE CITIZENS!`, 4500);
  } else if (type === 'ufo') {
    showAnnouncement(`🛸 ALIEN SPACESHIP SPOTTED OVER ${nextLm.name.toUpperCase()}! LOOK UP & INTERCEPT!`, 4200);
  } else {
    showAnnouncement(`🚨 DISTRESS CALL: ROGUE ROBOTS CHASING CITIZENS AT ${nextLm.name.toUpperCase()}!`, 3800);
  }
  if (audio && audio.playPickup) audio.playPickup();
}

function completeMission() {
  if (!missionState.active || missionState.state !== 'active') return;

  missionState.state = 'completed';
  missionState.active = false;
  missionState.completedCount++;
  state.emergenciesCleared = (state.emergenciesCleared || 0) + 1;

  const lmName = missionState.landmark ? missionState.landmark.name : 'TORONTO';
  const theme = missionState.color || EMERGENCY_THEMES.robots;
  const wasBoss = missionState.type === 'boss';
  if (wasBoss) state.bossesDefeated = (state.bossesDefeated || 0) + 1;

  // Rescue every threatened citizen (zero fail stakes — pure win!)
  let savedHere = 0;
  if (missionState.citizens) {
    missionState.citizens.forEach(c => {
      if (c && !c.isDead) {
        savedHere++;
        c.isEmergencyCitizen = false;
        c.emergencyDistress = false;
        c.isFleeing = false;
        c.fleeTimer = 0;
        c.savedCelebrateTimer = 6.5;
        if (c.rig && c.rig.updateNameplate) c.rig.updateNameplate(c.hp, c.maxHp, false);
      }
    });
    missionState.citizens = [];
  }
  if (savedHere < 1) savedHere = 3;
  state.citizensSaved = (state.citizensSaved || 0) + savedHere;

  const prevRank = getHeroRankTitle(state.citizensSaved - savedHere);
  const newRank = getHeroRankTitle(state.citizensSaved);

  const mPos = { x: missionState.pos.x, y: missionState.pos.y, z: missionState.pos.z };
  const pts = theme.pts || 1500;

  try {
    spawnDebris(mPos.x, 1.5, mPos.z, theme.threeHex, 26, 12);
    spawnDebris(mPos.x, 2.2, mPos.z, 0xffffff, 16, 9);
    if (wasBoss && typeof createFireworkBurst === 'function') {
      createFireworkBurst(mPos.x, 28, mPos.z);
    }
    triggerScreenShake(wasBoss ? 26 : 16);
    if (audio && audio.playMissionFanfare) audio.playMissionFanfare();

    state.score += pts;
    state.health = Math.min(state.maxHealth || 100, state.health + (wasBoss ? 65 : 40));
    state.armor = Math.min(state.maxArmor || 100, state.armor + (wasBoss ? 65 : 40));
    if ((state.superpower || 'strength') === 'strength') {
      state.rage = Math.min(100, state.rage + (wasBoss ? 55 : 35));
    }
    updateHUDHealth();
    updateRageBar();
    const hudScore = document.getElementById('hud-score');
    if (hudScore) hudScore.innerText = state.score;
    const hudSaved = document.getElementById('hud-saved');
    if (hudSaved) hudSaved.innerText = String(state.citizensSaved);

    const rankMsg = newRank !== prevRank ? ` • RANK UP: ${newRank}!` : '';
    showAnnouncement(
      wasBoss
        ? `🏆 BOSS DEFEATED & ${savedHere} CITIZENS SAVED AT ${lmName.toUpperCase()}! (+${pts} PTS${rankMsg})`
        : `✅ ${savedHere} CITIZENS RESCUED AT ${lmName.toUpperCase()}! (+${pts} PTS${rankMsg})`,
      4200
    );
  } catch (err) {
    console.error('Error during rescue celebration:', err);
  }

  // Hide beacon & boss bar; if UFO was hovering, launch dramatic retreat!
  const vis = _emergencyVisuals;
  if (vis) {
    vis.beaconGroup.visible = false;
    vis.shockRing.visible = false;
    if (missionState.ufoPhase === 'approaching' || missionState.ufoPhase === 'beaming' || missionState.ufoPhase === 'hovering') {
      missionState.ufoPhase = 'departing';
      missionState.ufoTimer = 0;
      vis.tractorBeam.visible = false;
      spawnDebris(vis.ufoGroup.position.x, vis.ufoGroup.position.y - 3, vis.ufoGroup.position.z, 0x22d3ee, 20, 14);
    }
  }
  const bossWrap = document.getElementById('city-boss-bar-wrap') || document.getElementById('sky-boss-bar-wrap');
  if (bossWrap && !state.skyShowdownActive) bossWrap.classList.add('hidden');

  missionState.guards = [];
  missionState.boss = null;
  missionState.cooldownTimer = 11.0;

  // Update HUD to show victory & calm breathing window
  const trackerEl = document.getElementById('mission-tracker');
  if (trackerEl) trackerEl.classList.add('completed');
  const titleEl = document.getElementById('mission-title');
  if (titleEl) titleEl.innerText = `✅ ${savedHere} CITIZENS SAVED!`;
  const locEl = document.getElementById('mission-location');
  if (locEl) locEl.innerText = `+${pts} PTS • ${newRank}`;
  const statusPill = document.getElementById('mission-status-pill');
  if (statusPill) statusPill.innerText = '🛡️ TORONTO SAFE';
}

function updateMission(dt) {
  const vis = _emergencyVisuals;
  const time = Date.now() * 0.003;

  // Animate UFO departing warp even after rescue victory!
  if (vis && missionState.ufoPhase === 'departing') {
    missionState.ufoTimer += dt;
    vis.ufoGroup.position.y += dt * (28 + missionState.ufoTimer * 42);
    vis.ufoGroup.position.x += dt * 18;
    vis.ufoGroup.rotation.z = Math.sin(missionState.ufoTimer * 12) * 0.22;
    vis.lightsRing.rotation.y += dt * 8.0;
    if (missionState.ufoTimer > 3.2) {
      missionState.ufoPhase = 'hidden';
      vis.ufoGroup.visible = false;
    }
  }

  // Handle cooldown between emergencies (pauses politely while sightseeing away from downtown)
  if (!missionState.active) {
    if (missionState.state === 'completed' || missionState.state === 'cooldown') {
      if (!isPlayerSightseeingAway()) {
        missionState.cooldownTimer -= dt;
        if (missionState.cooldownTimer <= 0) {
          const trackerEl = document.getElementById('mission-tracker');
          if (trackerEl) trackerEl.classList.remove('completed');
          startNextMission();
        }
      }
    }
    return;
  }

  // Pulse ground distress beacon
  if (vis && vis.beaconGroup.visible) {
    const ringScale = 1.0 + Math.sin(time * 2.4) * 0.16;
    vis.ringMesh.scale.set(ringScale, ringScale, ringScale);
  }

  // Animate Alien Spaceship / Mothership skyline glide & beaming down squads!
  if (vis && vis.ufoGroup.visible) {
    vis.lightsRing.rotation.y += dt * 2.8;
    if (missionState.ufoPhase === 'approaching') {
      missionState.ufoTimer += dt;
      const t = Math.min(1.0, missionState.ufoTimer / 5.5);
      const ease = 1 - Math.pow(1 - t, 3);
      vis.ufoGroup.position.set(
        missionState.ufoStartPos.x + (missionState.ufoHoverPos.x - missionState.ufoStartPos.x) * ease,
        missionState.ufoStartPos.y + (missionState.ufoHoverPos.y - missionState.ufoStartPos.y) * ease,
        missionState.ufoStartPos.z + (missionState.ufoHoverPos.z - missionState.ufoStartPos.z) * ease
      );
      if (t >= 1.0) {
        missionState.ufoPhase = 'beaming';
        missionState.ufoTimer = 0;
        vis.tractorBeam.visible = true;
      }
    } else if (missionState.ufoPhase === 'beaming') {
      missionState.ufoTimer += dt;
      vis.ufoGroup.position.y = missionState.ufoHoverPos.y + Math.sin(time * 1.4) * 1.1;
      vis.tractorMat.opacity = 0.22 + Math.sin(time * 5.0) * 0.08;
      // Drop 1 alien/boss every 0.75s down the glowing beam!
      const wanted = Math.min(missionState._pendingBeamSpawns || 0, Math.floor(missionState.ufoTimer / 0.75) + 1);
      while (missionState.beamedCount < wanted && missionState._spawnAttackerFn) {
        const idx = missionState.beamedCount;
        const isBossUnit = (missionState.type === 'boss' && idx === 0);
        missionState._spawnAttackerFn(idx, isBossUnit, true);
        missionState.beamedCount++;
      }
      if (missionState.beamedCount >= (missionState._pendingBeamSpawns || 0)) {
        missionState.ufoPhase = 'hovering';
      }
    } else if (missionState.ufoPhase === 'hovering') {
      vis.ufoGroup.position.y = missionState.ufoHoverPos.y + Math.sin(time * 1.4) * 1.1;
      vis.tractorMat.opacity = 0.16 + Math.sin(time * 4.0) * 0.06;
    }
  }

  // Smooth vertical beam-drop descent for beamed-down aliens & bosses
  for (let i = 0; i < missionState.guards.length; i++) {
    const g = missionState.guards[i];
    if (g && !g.isDead && g.beamDropProgress !== undefined && g.beamDropProgress < 1.0 && g.rig && g.rig.root) {
      g.beamDropProgress = Math.min(1.0, g.beamDropProgress + dt * 1.25);
      const groundY = (city && city.floorAt) ? city.floorAt(g.rig.root.position.x, g.rig.root.position.z, 0) : 0;
      const ease = 1 - Math.pow(1 - g.beamDropProgress, 2);
      g.rig.root.position.y = g.beamStartY + (groundY - g.beamStartY) * ease;
      g.rig.root.rotation.y += dt * 6.0;
    }
  }

  // Boss Monster special telegraphed Shockwave Slam + Boss Health Bar HUD
  const boss = missionState.boss;
  const bossWrap = document.getElementById('city-boss-bar-wrap') || document.getElementById('sky-boss-bar-wrap');
  const dist = Math.hypot(player.pos.x - missionState.pos.x, player.pos.z - missionState.pos.z);

  if (boss && !boss.isDead && !boss.isKnockedOut && boss.rig && boss.rig.root) {
    const bp = boss.rig.root.position;
    const dBoss = Math.hypot(player.pos.x - bp.x, player.pos.z - bp.z);
    if (bossWrap && !state.skyShowdownActive) {
      if (dBoss < 95) {
        bossWrap.classList.remove('hidden');
        const lbl = bossWrap.querySelector('.boss-label');
        if (lbl) lbl.innerText = `👹 ${boss.name} (${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp} HP)`;
        const fill = document.getElementById('city-boss-bar-fill') || document.getElementById('sky-boss-bar-fill');
        if (fill) fill.style.width = `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100))}%`;
      } else {
        bossWrap.classList.add('hidden');
      }
    }

    // Telegraphed shockwave ground slam when player is in melee range (< 18m)
    if (vis && !boss.isStaggered && (boss.beamDropProgress === undefined || boss.beamDropProgress >= 1.0)) {
      if (boss.bossSlamWindup > 0) {
        boss.bossSlamWindup -= dt;
        const pct = 1.0 - Math.max(0, boss.bossSlamWindup / 1.25);
        const rad = 1.5 + pct * 9.5;
        vis.shockRing.visible = true;
        vis.shockRing.position.set(bp.x, bp.y + 0.22, bp.z);
        vis.shockRing.scale.set(rad, rad, 1);
        vis.shockMat.opacity = 0.45 + Math.sin(pct * Math.PI) * 0.45;
        boss.rig.leftArmPivot.rotation.x = -2.4;
        boss.rig.rightArmPivot.rotation.x = -2.4;
        if (boss.bossSlamWindup <= 0) {
          vis.shockRing.visible = false;
          spawnDebris(bp.x, bp.y + 0.5, bp.z, 0xf97316, 26, 12);
          triggerScreenShake(dBoss < 20 ? 18 : 6);
          if (audio && audio.playImpact) audio.playImpact('slam');
          // Jump to dodge! Only hits grounded players within 10m who aren't inside peace sanctuary!
          const inPeace = city && city.isInsidePeaceZone && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y);
          if (dBoss < 10.2 && player.pos.y < bp.y + 2.4 && !inPeace && !state.onTaxi && !state.onStreetcar) {
            damagePlayer(18);
            const kdx = (player.pos.x - bp.x) / (dBoss || 1);
            const kdz = (player.pos.z - bp.z) / (dBoss || 1);
            player.velocity.x += kdx * 16;
            player.velocity.z += kdz * 16;
            player.velocity.y = 5.5;
          }
          boss.bossSlamCooldown = 5.6;
        }
      } else {
        vis.shockRing.visible = false;
        boss.bossSlamCooldown = (boss.bossSlamCooldown || 4.0) - dt;
        if (boss.bossSlamCooldown <= 0 && dBoss < 16.5 && !state.onTaxi && !state.onStreetcar) {
          boss.bossSlamWindup = 1.25;
          showAnnouncement(`⚠️ ${boss.name} CHARGING SHOCKWAVE — JUMP [SPACE]!`, 1400);
        }
      }
    }
  } else {
    if (vis) vis.shockRing.visible = false;
    if (bossWrap && !state.skyShowdownActive) bossWrap.classList.add('hidden');
  }

  // Check Victory: all emergency attackers spawned & KO'd!
  const allBeamed = (missionState.type === 'robots') ||
    (missionState.ufoPhase === 'hovering' && missionState.beamedCount >= (missionState._pendingBeamSpawns || 0));
  if (allBeamed && missionState.guards.length > 0) {
    let aliveThreats = 0;
    for (let i = 0; i < missionState.guards.length; i++) {
      const g = missionState.guards[i];
      if (g && !g.isDead && !g.isKnockedOut) aliveThreats++;
    }
    if (aliveThreats === 0) {
      completeMission();
      return;
    }
  }

  updateMissionHUD(dist);
}

const _missionHudCache = {
  inited: false,
  trackerEl: null, pulseEl: null, labelEl: null, scoreTagEl: null,
  titleEl: null, locEl: null, distEl: null, dirEl: null, statusPill: null,
  display: '', hex: '', glow: '', label: '', scoreTag: '', title: '', loc: '', distText: '', arrow: '', statusText: '', statusColor: ''
};
function getActiveEmergencyTrackPoint() {
  if (!missionState || !missionState.active || !missionState.pos) return null;
  const px = player && player.pos ? player.pos.x : 0;
  const pz = player && player.pos ? player.pos.z : 0;
  const dDrop = Math.hypot(missionState.pos.x - px, missionState.pos.z - pz);
  if (dDrop < 55) missionState.visitedDropZone = true;

  // Before reaching the drop zone (or while UFO is still landing), guide player to the Drop Zone!
  const stillLanding = (missionState.type === 'ufo' || missionState.type === 'boss') &&
    (missionState.ufoPhase === 'approaching' || missionState.ufoPhase === 'beaming');
  if (!missionState.visitedDropZone || stillLanding) {
    return { x: missionState.pos.x, z: missionState.pos.z, isScatteredChase: false };
  }

  // Once at the drop zone, track the nearest remaining active attacker across surrounding blocks!
  let best = null, bestD = Infinity;
  for (let i = 0; i < missionState.guards.length; i++) {
    const g = missionState.guards[i];
    if (!g || g.isDead || g.isKnockedOut || !g.rig || !g.rig.root) continue;
    const gp = g.rig.root.position;
    const d = Math.hypot(gp.x - px, gp.z - pz);
    if (d < bestD) { bestD = d; best = gp; }
  }
  if (best) {
    const fromDrop = Math.hypot(best.x - missionState.pos.x, best.z - missionState.pos.z);
    return { x: best.x, z: best.z, isScatteredChase: fromDrop > 32 };
  }
  return { x: missionState.pos.x, z: missionState.pos.z, isScatteredChase: false };
}

function updateMissionHUD(dist) {
  if (!_missionHudCache.inited) {
    _missionHudCache.inited = true;
    _missionHudCache.trackerEl = document.getElementById('mission-tracker');
    _missionHudCache.pulseEl = document.getElementById('mission-pulse');
    _missionHudCache.labelEl = document.getElementById('mission-label');
    _missionHudCache.scoreTagEl = document.getElementById('mission-score-tag');
    _missionHudCache.titleEl = document.getElementById('mission-title');
    _missionHudCache.locEl = document.getElementById('mission-location');
    _missionHudCache.distEl = document.getElementById('mission-distance');
    _missionHudCache.dirEl = document.getElementById('mission-dir');
    _missionHudCache.statusPill = document.getElementById('mission-status-pill');
  }
  const c = _missionHudCache;
  const trackerEl = c.trackerEl;
  if (!trackerEl) return;

  if (!missionState.active || !missionState.landmark || !missionState.color) {
    if (missionState.state !== 'completed' && c.display !== 'none') {
      c.display = 'none';
      trackerEl.style.display = 'none';
    }
    return;
  }
  if (c.display !== 'flex') {
    c.display = 'flex';
    trackerEl.style.display = 'flex';
  }

  const trackPt = getActiveEmergencyTrackPoint() || { x: missionState.pos.x, z: missionState.pos.z, isScatteredChase: false };
  const d = Math.hypot(player.pos.x - trackPt.x, player.pos.z - trackPt.z);
  const roundedDist = Math.round(d);
  const theme = missionState.color;
  const hex = theme.hex;
  const glow = theme.glow || 'rgba(0, 240, 255, 0.25)';

  if (c.hex !== hex || c.glow !== glow) {
    c.hex = hex; c.glow = glow;
    trackerEl.style.borderLeftColor = hex;
    trackerEl.style.boxShadow = `0 8px 28px rgba(0, 0, 0, 0.75), 0 0 16px ${glow}`;
    if (c.pulseEl) {
      c.pulseEl.style.background = hex;
      c.pulseEl.style.boxShadow = `0 0 8px ${hex}`;
    }
  }

  if (c.labelEl) {
    const nextLbl = trackPt.isScatteredChase
      ? '🔎 PURSUIT IN PROGRESS'
      : (missionState.type === 'boss' ? '👹 BOSS EMERGENCY' : (missionState.type === 'ufo' ? '🛸 ALIEN INCURSION' : '🚨 CITY DISTRESS'));
    if (c.label !== nextLbl) { c.label = nextLbl; c.labelEl.innerText = nextLbl; }
  }
  if (c.scoreTagEl) {
    const nextPts = `+${theme.pts || 1500} PTS`;
    if (c.scoreTag !== nextPts) { c.scoreTag = nextPts; c.scoreTagEl.innerText = nextPts; }
  }

  if (c.titleEl) {
    const nextTitle = trackPt.isScatteredChase
      ? `TRACK FLEEING THREATS`
      : (missionState.type === 'boss'
        ? `DEFEAT BOSS & SAVE CITIZENS`
        : (missionState.type === 'ufo' ? `STOP ALIEN DROPSHIP` : `SAVE CITIZENS FROM ROBOTS`));
    if (c.title !== nextTitle) {
      c.title = nextTitle;
      c.titleEl.innerText = nextTitle;
      c.titleEl.style.color = '#ffffff';
    }
  }

  if (c.locEl) {
    const nextLoc = trackPt.isScatteredChase
      ? `🔎 Chasing citizens near ${missionState.landmark.name}`
      : `📍 ${missionState.landmark.name} (${missionState.landmark.sub})`;
    if (c.loc !== nextLoc) {
      c.loc = nextLoc;
      c.locEl.innerText = nextLoc;
    }
  }

  if (c.distEl) {
    const nextDistText = `📐 ${roundedDist}m`;
    if (c.distText !== nextDistText) {
      c.distText = nextDistText;
      c.distEl.innerText = nextDistText;
    }
  }

  if (c.dirEl) {
    const dx = trackPt.x - player.pos.x;
    const dz = trackPt.z - player.pos.z;
    const rawRel = Math.atan2(-dx, -dz) - player.yaw;
    const norm = Math.atan2(Math.sin(rawRel), Math.cos(rawRel));
    let arrow = '↑ AHEAD';
    if (norm > Math.PI * 0.75 || norm < -Math.PI * 0.75) arrow = '↓ BEHIND';
    else if (norm > Math.PI * 0.25) arrow = '← LEFT';
    else if (norm < -Math.PI * 0.25) arrow = '→ RIGHT';
    else if (norm > 0.14) arrow = '↖ AHEAD-L';
    else if (norm < -0.14) arrow = '↗ AHEAD-R';
    if (c.arrow !== arrow) {
      c.arrow = arrow;
      c.dirEl.innerText = arrow;
    }
  }

  if (c.statusPill) {
    let aliveThreats = 0;
    for (let i = 0; i < missionState.guards.length; i++) {
      const g = missionState.guards[i];
      if (g && !g.isDead && !g.isKnockedOut) aliveThreats++;
    }
    let nextStatus, nextCol;
    if ((missionState.type === 'ufo' || missionState.type === 'boss') && missionState.ufoPhase === 'approaching') {
      nextStatus = '🛸 SPACESHIP INBOUND!';
      nextCol = '#22d3ee';
    } else if (missionState.boss && !missionState.boss.isDead && !missionState.boss.isKnockedOut) {
      nextStatus = `👹 BOSS + ${Math.max(0, aliveThreats - 1)} FOES`;
      nextCol = '#f59e0b';
    } else if (aliveThreats > 0) {
      nextStatus = roundedDist > 120 ? `⚔️ ${aliveThreats} ACTIVE THREAT${aliveThreats > 1 ? 'S' : ''}` : `⚔️ ${aliveThreats} THREAT${aliveThreats > 1 ? 'S' : ''} CHASING`;
      nextCol = '#ef4444';
    } else {
      nextStatus = '🛸 BEAMING DOWN...';
      nextCol = '#c026d3';
    }
    if (c.statusText !== nextStatus) {
      c.statusText = nextStatus;
      c.statusPill.innerText = nextStatus;
    }
    if (c.statusColor !== nextCol) {
      c.statusColor = nextCol;
      c.statusPill.style.color = nextCol;
    }
  }
}

// Start first Toronto City Emergency cleanly
if (city) {
  startNextMission();
}

// ============================================================================
// TORONTO ISLAND FERRIES (3 ISLAND DOCKS + MAINLAND + AIRPORT FERRY) CONTROLLER
// ============================================================================

const FERRY_DOCKS = [
  {
    id: 'mainland',
    label: 'MAINLAND TORONTO',
    name: 'Jack Layton Ferry Terminal',
    sub: 'Queens Quay & Bay St · Downtown Toronto',
    boardX: 712,
    boardZ: 318,
    slipX: 726,
    slipZ: 330,
    yaw: 0,
    onIsland: false
  },
  {
    id: 'centre',
    label: 'CENTRAL ISLAND DOCK',
    name: 'Centre Island Dock',
    sub: 'Avenue of the Islands · Centreville & Maze',
    boardX: 0,
    boardZ: 1192,
    slipX: 0,
    slipZ: 1146,
    yaw: Math.PI,
    onIsland: true
  },
  {
    id: 'hanlans',
    label: 'WEST ISLAND DOCK',
    name: "Hanlan's Point Dock",
    sub: 'Billy Bishop Airport & Hanlan\'s Beach',
    boardX: -720,
    boardZ: 1090,
    slipX: -720,
    slipZ: 1036,
    yaw: Math.PI,
    onIsland: true
  },
  {
    id: 'wards',
    label: 'EAST ISLAND DOCK',
    name: "Ward's Island Dock",
    sub: 'Forest Cottages · Ward\'s Cafe & East Beach',
    boardX: 1140,
    boardZ: 1180,
    slipX: 1140,
    slipZ: 1126,
    yaw: Math.PI,
    onIsland: true
  }
];

const ferryPanel = { open: false, highlight: 1 };

function currentFerryDockIndex() {
  let best = 0, bestD = Infinity;
  FERRY_DOCKS.forEach((d, i) => {
    const dist = Math.hypot(player.pos.x - d.boardX, player.pos.z - d.boardZ);
    if (dist < bestD) { bestD = dist; best = i; }
  });
  return best;
}

function buildFerryPanel() {
  const list = document.getElementById('ferry-dock-list');
  if (!list) return;
  const here = currentFerryDockIndex();
  list.innerHTML = '';
  FERRY_DOCKS.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'elev-floor-btn' + (i === here ? ' is-here' : '') + (i === ferryPanel.highlight ? ' is-highlight' : '');
    btn.dataset.dock = d.id;
    btn.innerHTML =
      `<span class="elev-floor-key">${i + 1}</span>` +
      `<span class="elev-floor-text"><span class="elev-floor-label">${d.label}</span>` +
      `<span class="elev-floor-name">${d.name}</span>` +
      `<span class="elev-floor-sub">${i === here ? 'You are here' : d.sub}</span></span>`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      selectFerryDock(i);
    });
    list.appendChild(btn);
  });
}

function openFerryPanel() {
  if (state.onFerry || state.inElevator || !city || !city.islandFerry) return;
  const here = currentFerryDockIndex();
  // Pre-highlight Centre Island when on mainland, or Mainland when on any island dock
  ferryPanel.highlight = here === 0 ? 1 : 0;
  ferryPanel.open = true;
  buildFerryPanel();
  const el = document.getElementById('ferry-panel');
  if (el) el.classList.remove('hidden');
  audio.playElevatorDing();

  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
}

function closeFerryPanel() {
  if (!ferryPanel.open) return;
  ferryPanel.open = false;
  const el = document.getElementById('ferry-panel');
  if (el) el.classList.add('hidden');

  if (state.inGame && !state.freeMouseMode && !state.isPaused && !state.isDead && !state.onFerry && !state.inElevator) {
    requestSafePointerLock(container);
  }
}

function moveFerryHighlight(delta) {
  const n = FERRY_DOCKS.length;
  ferryPanel.highlight = (ferryPanel.highlight + delta + n) % n;
  buildFerryPanel();
}

function selectFerryDock(idx) {
  if (idx < 0 || idx >= FERRY_DOCKS.length) return;
  const here = currentFerryDockIndex();
  closeFerryPanel();
  if (idx === here) {
    return;
  }
  const destId = FERRY_DOCKS[idx].id;
  startFerryRide('to_' + destId, FERRY_DOCKS[here].id);
}

window.openFerryPanel = openFerryPanel;
window.closeFerryPanel = closeFerryPanel;
window.selectFerryDock = selectFerryDock;

// ============================================================================
// TORONTO BECK TAXI SYSTEM (5 Pickup Stands -> 5 Fixed Destination Hubs)
// Asymmetric one-way dispatch: players can ONLY hail taxis at the 5 non-destination
// pickup stands (Union Station, Eaton Centre, Chinatown, St. Lawrence Market,
// Liberty Village) and ONLY ride to the 5 drop-off hubs (Near CN Tower, City Hall,
// Ontario Place, Jack Layton Ferry Terminal, Billy Bishop Airport Ferry), so
// taxis help cross the expanded city without enabling arbitrary box-to-box chaining.
// ============================================================================
const FALLBACK_TAXI_PICKUPS = [
  { id: 'union', name: 'Union Station', sub: 'Front St W Colonnade Stand', x: 262.0, z: -182.0, cabX: 256.0, cabZ: -187.0, cabYaw: Math.PI * 0.42 },
  { id: 'eaton', name: 'Eaton Centre', sub: 'Yonge St & Dundas Gate Stand', x: 372.0, z: -1032.0, cabX: 378.0, cabZ: -1026.0, cabYaw: Math.PI },
  { id: 'chinatown', name: 'Chinatown', sub: 'Spadina Ave & Dundas Gate Stand', x: -540.0, z: -1035.0, cabX: -545.0, cabZ: -1039.0, cabYaw: -Math.PI / 2 },
  { id: 'stLawrence', name: 'St. Lawrence Market', sub: 'Front St E & Market Curb Stand', x: 908.0, z: -548.0, cabX: 912.0, cabZ: -553.0, cabYaw: -2.1 },
  { id: 'libertyVillage', name: 'Liberty Village', sub: 'East Liberty St Carpet Lofts Stand', x: -1760.0, z: 152.0, cabX: -1754.0, cabZ: 158.0, cabYaw: -Math.PI / 2 }
];

function getTaxiPickups() {
  return (city && city.taxiStands && Array.isArray(city.taxiStands.stands) && city.taxiStands.stands.length > 0)
    ? city.taxiStands.stands
    : FALLBACK_TAXI_PICKUPS;
}

const TAXI_DESTINATIONS = [
  {
    id: 'cnTower',
    label: '01',
    name: 'Near CN Tower',
    sub: 'Bremner Blvd & John St Curb (SkyDome / Plaza)',
    dropX: -238.0, dropZ: 228.0,
    cabX: -232.0, cabZ: 236.0,
    arrivalYaw: 0.52
  },
  {
    id: 'cityHall',
    label: '02',
    name: 'City Hall / Nathan Phillips Sq.',
    sub: 'Queen St West Curb (Toronto Sign & Towers)',
    dropX: 75.0, dropZ: -770.0,
    cabX: 75.0, cabZ: -763.0,
    arrivalYaw: 0.0
  },
  {
    id: 'ontarioPlace',
    label: '03',
    name: 'Ontario Place',
    sub: 'Lake Shore Blvd W & Remembrance Dr Entrance',
    dropX: -1812.0, dropZ: 412.0,
    cabX: -1812.0, cabZ: 392.0,
    arrivalYaw: Math.PI
  },
  {
    id: 'ferryTerminal',
    label: '04',
    name: 'Jack Layton Ferry Terminal',
    sub: 'Queens Quay & Bay Terminal Forecourt',
    dropX: 708.0, dropZ: 255.0,
    cabX: 704.0, cabZ: 240.0,
    arrivalYaw: Math.PI
  },
  {
    id: 'airportFerry',
    label: '05',
    name: 'Billy Bishop Airport Ferry',
    sub: 'Bathurst Quay / Eireann Quay Slip',
    dropX: -1048.0, dropZ: 650.0,
    cabX: -1056.0, cabZ: 652.0,
    arrivalYaw: 2.85
  },
  {
    id: 'cneGrandPrix',
    label: '06',
    name: "🏁 CNE Grand Prix (Princes' Gates)",
    sub: 'F1 Street Circuit Start/Finish & Race Director',
    dropX: -1594.5, dropZ: 326.5,
    cabX: -1591.0, cabZ: 320.0,
    arrivalYaw: 1.38
  }
];

const taxiPanel = { open: false, highlight: 0, stand: null };
let taxiRoadGraphCache = null;

function buildTaxiRoadGraph() {
  if (taxiRoadGraphCache) return taxiRoadGraphCache;
  const roads = (city && Array.isArray(city.trafficRoads)) ? city.trafficRoads : [];
  const nodes = [];
  const segs = [];
  const mergeGrid = new Map();

  function addNode(x, z) {
    const gx = Math.round(x / 4), gz = Math.round(z / 4);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const arr = mergeGrid.get((gx + dx) + ',' + (gz + dz));
        if (!arr) continue;
        for (let k = 0; k < arr.length; k++) {
          const idx = arr[k];
          if (Math.hypot(nodes[idx].x - x, nodes[idx].z - z) < 5.0) return idx;
        }
      }
    }
    const id = nodes.length;
    nodes.push({ x, z, adj: [] });
    const key = gx + ',' + gz;
    if (!mergeGrid.has(key)) mergeGrid.set(key, []);
    mergeGrid.get(key).push(id);
    return id;
  }

  for (let ri = 0; ri < roads.length; ri++) {
    const r = roads[ri];
    if (!r || r.y > 1 || !r.pts || r.pts.length < 2) continue;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = addNode(r.pts[i][0], r.pts[i][1]);
      const b = addNode(r.pts[i + 1][0], r.pts[i + 1][1]);
      if (a !== b) {
        const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z);
        if (d > 0.1) {
          nodes[a].adj.push([b, d]);
          nodes[b].adj.push([a, d]);
          segs.push([a, b]);
        }
      }
    }
  }

  // Bucket segments on a coarse 24m grid so T-junction linking completes in < 15ms
  const segBuckets = new Map();
  for (let si = 0; si < segs.length; si++) {
    const [a, b] = segs[si];
    const minBx = Math.floor(Math.min(nodes[a].x, nodes[b].x) / 24);
    const maxBx = Math.floor(Math.max(nodes[a].x, nodes[b].x) / 24);
    const minBz = Math.floor(Math.min(nodes[a].z, nodes[b].z) / 24);
    const maxBz = Math.floor(Math.max(nodes[a].z, nodes[b].z) / 24);
    for (let bx = minBx; bx <= maxBx; bx++) {
      for (let bz = minBz; bz <= maxBz; bz++) {
        const bk = bx + ',' + bz;
        if (!segBuckets.has(bk)) segBuckets.set(bk, []);
        segBuckets.get(bk).push(si);
      }
    }
  }

  const baseCount = nodes.length;
  for (let i = 0; i < baseCount; i++) {
    const p = nodes[i];
    const pbx = Math.floor(p.x / 24), pbz = Math.floor(p.z / 24);
    const checked = new Set();
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const bucket = segBuckets.get((pbx + dx) + ',' + (pbz + dz));
        if (!bucket) continue;
        for (let bi = 0; bi < bucket.length; bi++) {
          const si = bucket[bi];
          if (checked.has(si)) continue;
          checked.add(si);
          const [a, b] = segs[si];
          if (a === i || b === i) continue;
          const ax = nodes[a].x, az = nodes[a].z;
          const vx = nodes[b].x - ax, vz = nodes[b].z - az;
          const l2 = vx * vx + vz * vz;
          if (l2 < 1) continue;
          const t = ((p.x - ax) * vx + (p.z - az) * vz) / l2;
          if (t > 0.01 && t < 0.99) {
            const px = ax + vx * t, pz = az + vz * t;
            const d = Math.hypot(p.x - px, p.z - pz);
            if (d < 8.0) {
              const da = Math.hypot(p.x - ax, p.z - az);
              const db = Math.hypot(p.x - nodes[b].x, p.z - nodes[b].z);
              p.adj.push([a, da]); nodes[a].adj.push([i, da]);
              p.adj.push([b, db]); nodes[b].adj.push([i, db]);
            }
          }
        }
      }
    }
  }

  taxiRoadGraphCache = { nodes };
  return taxiRoadGraphCache;
}

function findTaxiRoadPath(fromStand, dest) {
  const graph = buildTaxiRoadGraph();
  const nodes = graph.nodes;
  const startPt = { x: fromStand.cabX !== undefined ? fromStand.cabX : fromStand.x, z: fromStand.cabZ !== undefined ? fromStand.cabZ : fromStand.z };
  const endPt = { x: dest.cabX !== undefined ? dest.cabX : dest.dropX, z: dest.cabZ !== undefined ? dest.cabZ : dest.dropZ };

  if (nodes.length < 2) return [startPt, endPt];

  function nearestNodeIdx(px, pz) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(nodes[i].x - px, nodes[i].z - pz);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  const s = nearestNodeIdx(startPt.x, startPt.z);
  const g = nearestNodeIdx(endPt.x, endPt.z);
  const gScore = new Float64Array(nodes.length).fill(Infinity);
  const prev = new Int32Array(nodes.length).fill(-1);
  const visited = new Uint8Array(nodes.length);
  gScore[s] = 0;
  const open = [s];
  const gx = nodes[g].x, gz = nodes[g].z;

  while (open.length > 0) {
    let bestIdx = 0;
    let bestF = gScore[open[0]] + Math.hypot(nodes[open[0]].x - gx, nodes[open[0]].z - gz);
    for (let i = 1; i < open.length; i++) {
      const f = gScore[open[i]] + Math.hypot(nodes[open[i]].x - gx, nodes[open[i]].z - gz);
      if (f < bestF) { bestF = f; bestIdx = i; }
    }
    const u = open.splice(bestIdx, 1)[0];
    if (u === g) break;
    if (visited[u]) continue;
    visited[u] = 1;
    const adj = nodes[u].adj;
    for (let i = 0; i < adj.length; i++) {
      const v = adj[i][0], w = adj[i][1];
      const nd = gScore[u] + w;
      if (nd < gScore[v]) {
        gScore[v] = nd;
        prev[v] = u;
        open.push(v);
      }
    }
  }

  const pts = [startPt];
  if (s === g || prev[g] >= 0) {
    const rev = [];
    for (let cur = g; cur >= 0; cur = prev[cur]) {
      rev.push({ x: nodes[cur].x, z: nodes[cur].z });
    }
    for (let i = rev.length - 1; i >= 0; i--) {
      const p = rev[i];
      const last = pts[pts.length - 1];
      if (Math.hypot(p.x - last.x, p.z - last.z) > 2.0) pts.push(p);
    }
  }
  const tail = pts[pts.length - 1];
  if (Math.hypot(endPt.x - tail.x, endPt.z - tail.z) > 1.5) pts.push(endPt);

  // Corner-fillet smoothing so intersection turns sweep gently instead of snapping camera headings
  const smoothed = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
    const dIn = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const dOut = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    const cutIn = Math.min(10.0, dIn * 0.35);
    const cutOut = Math.min(10.0, dOut * 0.35);
    if (dIn > 4 && dOut > 4) {
      const ax = p1.x - ((p1.x - p0.x) / dIn) * cutIn;
      const az = p1.z - ((p1.z - p0.z) / dIn) * cutIn;
      const bx = p1.x + ((p2.x - p1.x) / dOut) * cutOut;
      const bz = p1.z + ((p2.z - p1.z) / dOut) * cutOut;
      const mx = 0.25 * ax + 0.5 * p1.x + 0.25 * bx;
      const mz = 0.25 * az + 0.5 * p1.z + 0.25 * bz;
      smoothed.push({ x: ax, z: az }, { x: mx, z: mz }, { x: bx, z: bz });
    } else {
      smoothed.push(p1);
    }
  }
  smoothed.push(pts[pts.length - 1]);
  return smoothed;
}

const taxiController = {
  isMoving: false,
  fromStand: null,
  toDest: null,
  routePts: [],
  cumDist: [0],
  totalDist: 0,
  progress: 0,
  duration: 7.0,
  heading: 0,
  lastHeading: 0,
  cabMesh: null,
  hiddenStandCab: null
};

function evalTaxiRoute(u) {
  const pts = taxiController.routePts;
  const cum = taxiController.cumDist;
  const total = taxiController.totalDist;
  if (!pts || pts.length < 2 || total <= 0.01) {
    const p = (pts && pts[0]) || { x: player.pos.x, z: player.pos.z };
    return { x: p.x, z: p.z, heading: taxiController.heading };
  }
  const targetD = Math.max(0, Math.min(total, u * total));
  let lo = 0, hi = pts.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= targetD) lo = mid;
    else hi = mid - 1;
  }
  const a = pts[lo], b = pts[lo + 1];
  const segLen = Math.max(0.001, cum[lo + 1] - cum[lo]);
  const f = (targetD - cum[lo]) / segLen;
  const x = a.x + (b.x - a.x) * f;
  const z = a.z + (b.z - a.z) * f;
  const heading = Math.atan2(b.x - a.x, b.z - a.z);
  return { x, z, heading };
}

function computeEmergencyTaxiDestination() {
  if (!missionState || !missionState.active || !missionState.landmark || !missionState.pos) return null;
  const ex = missionState.pos.x, ez = missionState.pos.z;
  const px = player && player.pos ? player.pos.x : 0;
  const pz = player && player.pos ? player.pos.z : 0;
  const distToEm = Math.hypot(ex - px, ez - pz);
  if (distToEm < 110) return null; // Already within a block — just sprint in!

  // Cabbie drops you safely ~85-105m short of the crisis (never drives into a laser beam!)
  const vx = (px - ex) / (distToEm || 1);
  const vz = (pz - ez) / (distToEm || 1);
  const safeDist = 88;
  let tx = ex + vx * safeDist;
  let tz = ez + vz * safeDist;
  if (city && city.findOpenSpot) {
    const sp = city.findOpenSpot(tx, tz, 2, 22, 1.8);
    if (sp) { tx = sp.x; tz = sp.z; }
  }
  const actualDist = Math.round(Math.hypot(ex - tx, ez - tz));
  const faceYaw = Math.atan2(-(ex - tx), -(ez - tz));
  return {
    id: 'active_emergency',
    isEmergencyDrop: true,
    label: '🚨 EMERGENCY',
    name: `Near ${missionState.landmark.name}`,
    sub: `Safe drop-off ~${actualDist}m out — "Not driving into a laser beam, kid!"`,
    dropX: tx,
    dropZ: tz,
    cabX: tx,
    cabZ: tz,
    arrivalYaw: faceYaw
  };
}

function getCurrentTaxiDestinations() {
  const list = [];
  const emDest = computeEmergencyTaxiDestination();
  if (emDest) list.push(emDest);
  for (let i = 0; i < TAXI_DESTINATIONS.length; i++) list.push(TAXI_DESTINATIONS[i]);
  return list;
}

// Organic street-hailing: hail ONLY when you actually spot a roaming Beck Taxi passing nearby!
function findNearbyTaxiStand(maxDist = 20.0) {
  if (!player || !player.pos || state.onIsland || state.onFerry || state.onPlane || state.onStreetcar || state.onSubway || state.onTaxi || state.inElevator) {
    return null;
  }
  const feet = player.pos.y - EYE_HEIGHT;
  if (feet < -2.0 || feet > 15.0) return null;

  // If a cab is already hailed and stopped for our open menu, keep returning it until we walk > 26m away
  if (taxiPanel.open && taxiPanel.stand && taxiPanel.stand.trafficCar) {
    const hc = taxiPanel.stand.trafficCar;
    const d = Math.hypot(player.pos.x - hc.vx, player.pos.z - hc.vz);
    if (d <= Math.max(maxDist, 26.0)) {
      taxiPanel.stand.x = hc.vx;
      taxiPanel.stand.z = hc.vz;
      taxiPanel.stand.cabX = hc.vx;
      taxiPanel.stand.cabZ = hc.vz;
      return taxiPanel.stand;
    }
  }

  if (!traffic || !Array.isArray(traffic.cars)) return null;
  const fwdX = -Math.sin(player.yaw);
  const fwdZ = -Math.cos(player.yaw);
  let bestCar = null, bestD = maxDist;
  for (let i = 0; i < traffic.cars.length; i++) {
    const c = traffic.cars[i];
    if (!c || c.kind !== 'taxi' || c.hiddenForRide) continue;
    const dx = c.vx - player.pos.x;
    const dz = c.vz - player.pos.z;
    const d = Math.hypot(dx, dz);
    if (d >= bestD) continue;
    // Must be in front of you (visible on street!) OR right beside you (< 10m)
    const dot = d > 0.1 ? (dx * fwdX + dz * fwdZ) / d : 1.0;
    if (d > 10.5 && dot < 0.25) continue;
    bestD = d;
    bestCar = c;
  }
  if (!bestCar) return null;
  return {
    id: 'roaming_cab_' + bestCar.id,
    name: 'Passing Beck Cab',
    x: bestCar.vx,
    z: bestCar.vz,
    cabX: bestCar.vx,
    cabZ: bestCar.vz,
    cabYaw: bestCar.vh,
    trafficCar: bestCar
  };
}

function buildTaxiPanel() {
  const listEl = document.getElementById('taxi-dest-list');
  if (!listEl) return;
  const titleEl = document.getElementById('taxi-panel-title');
  if (titleEl) {
    titleEl.innerText = `🚕 BECK TAXI • "WHERE TO, HERO?"`;
  }
  const dests = getCurrentTaxiDestinations();
  taxiPanel._dests = dests;
  taxiPanel.highlight = Math.max(0, Math.min(dests.length - 1, taxiPanel.highlight));
  listEl.innerHTML = '';
  dests.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'elev-floor-btn' + (i === taxiPanel.highlight ? ' is-highlight' : '');
    if (d.isEmergencyDrop) {
      btn.style.borderColor = 'rgba(239, 68, 68, 0.75)';
      btn.style.background = 'rgba(127, 29, 29, 0.35)';
    }
    btn.innerHTML =
      `<span class="elev-floor-key">${i + 1}</span>` +
      `<span class="elev-floor-text">` +
      `<span class="elev-floor-label">${d.isEmergencyDrop ? d.label + ' • SAFE DROP-OFF' : d.label + ' • TORONTO HUB'}</span>` +
      `<span class="elev-floor-name">${d.name}</span>` +
      `<span class="elev-floor-sub">${d.sub}</span>` +
      `</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectTaxiDest(i);
    });
    listEl.appendChild(btn);
  });
}

function openTaxiPanel(stand) {
  const near = stand || findNearbyTaxiStand();
  if (!near || state.onTaxi || state.onFerry || state.inElevator || state.onPlane || state.onStreetcar || state.onSubway) return false;
  taxiPanel.stand = near;
  if (near.trafficCar) {
    near.trafficCar.hailed = true;
  }
  taxiPanel.highlight = 0; // Always highlight "Close to Emergency" first if active!
  taxiPanel.open = true;
  buildTaxiPanel();
  const el = document.getElementById('taxi-panel');
  if (el) el.classList.remove('hidden');
  if (audio && audio.playElevatorDing) audio.playElevatorDing();
  if (document.pointerLockElement && document.exitPointerLock) {
    document.exitPointerLock();
  }
  return true;
}

function closeTaxiPanel(keepHailedCar) {
  if (!taxiPanel.open) return;
  taxiPanel.open = false;
  if (!keepHailedCar && taxiPanel.stand && taxiPanel.stand.trafficCar) {
    taxiPanel.stand.trafficCar.hailed = false;
  }
  const el = document.getElementById('taxi-panel');
  if (el) el.classList.add('hidden');
  if (state.inGame && !state.freeMouseMode && !state.isPaused && !state.isDead && !state.onTaxi && !state.onFerry && !state.inElevator && container && container.requestPointerLock && !document.pointerLockElement) {
    requestSafePointerLock(container);
  }
}

function moveTaxiHighlight(delta) {
  const dests = taxiPanel._dests || getCurrentTaxiDestinations();
  const n = dests.length;
  if (n <= 0) return;
  taxiPanel.highlight = (taxiPanel.highlight + delta + n) % n;
  buildTaxiPanel();
}

function selectTaxiDest(idx) {
  const dests = taxiPanel._dests || getCurrentTaxiDestinations();
  if (idx < 0 || idx >= dests.length) return false;
  const origin = taxiPanel.stand || findNearbyTaxiStand();
  const chosen = dests[idx];
  closeTaxiPanel(true);
  if (!origin) return false;
  return startTaxiRide(origin, chosen);
}

function startTaxiRide(fromStandOrId, destOrId) {
  if (state.onTaxi || state.onFerry || state.inElevator || state.onPlane || state.onStreetcar || state.onSubway) return false;
  const pickups = getTaxiPickups();
  const fromStand = typeof fromStandOrId === 'string'
    ? pickups.find(s => s.id === fromStandOrId)
    : (fromStandOrId || findNearbyTaxiStand());
  const dest = typeof destOrId === 'string'
    ? getCurrentTaxiDestinations().find(d => d.id === destOrId)
    : destOrId;
  if (!fromStand || !dest) return false;

  const routePts = findTaxiRoadPath(fromStand, dest);
  const cum = [0];
  let total = 0;
  for (let i = 1; i < routePts.length; i++) {
    total += Math.hypot(routePts[i].x - routePts[i - 1].x, routePts[i].z - routePts[i - 1].z);
    cum.push(total);
  }

  taxiController.fromStand = fromStand;
  taxiController.toDest = dest;
  taxiController.routePts = routePts;
  taxiController.cumDist = cum;
  taxiController.totalDist = total;
  taxiController.progress = 0;
  taxiController.duration = Math.max(4.5, Math.min(11.0, 3.2 + total * 0.0022));
  taxiController.isMoving = true;
  state.onTaxi = true;
  state.onIsland = false;
  state.isUnderground = false;

  if (fromStand.trafficCar) {
    fromStand.trafficCar.hailed = false;
    fromStand.trafficCar.hiddenForRide = true;
    taxiController.hiddenTrafficCar = fromStand.trafficCar;
  } else {
    taxiController.hiddenTrafficCar = null;
  }
  if (fromStand.cabMesh) {
    fromStand.cabMesh.visible = false;
    taxiController.hiddenStandCab = fromStand.cabMesh;
  } else {
    taxiController.hiddenStandCab = null;
  }

  if (!taxiController.cabMesh && city && city.taxiStands && city.taxiStands.createCabMesh) {
    taxiController.cabMesh = city.taxiStands.createCabMesh(true);
    scene.add(taxiController.cabMesh);
  }

  const startSample = evalTaxiRoute(0);
  const nextSample = evalTaxiRoute(Math.min(1, 0.02));
  const initHeading = Math.hypot(nextSample.x - startSample.x, nextSample.z - startSample.z) > 0.01
    ? Math.atan2(nextSample.x - startSample.x, nextSample.z - startSample.z)
    : startSample.heading;

  taxiController.heading = initHeading;
  taxiController.lastHeading = initHeading;
  const gY = (city && city.floorAt) ? city.floorAt(startSample.x, startSample.z, 0) : 0;

  if (taxiController.cabMesh) {
    taxiController.cabMesh.visible = true;
    taxiController.cabMesh.position.set(startSample.x, gY, startSample.z);
    taxiController.cabMesh.rotation.y = initHeading;
  }

  player.pos.set(
    startSample.x + Math.sin(initHeading) * 0.12,
    gY + 1.44,
    startSample.z + Math.cos(initHeading) * 0.12
  );
  player.yaw = initHeading + Math.PI;
  player.pitch = -0.04;
  player.velocity.set(0, 0, 0);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  if (traffic && traffic.ringGong) traffic.ringGong();
  else if (audio && audio.playPickup) audio.playPickup();
  if (typeof showAnnouncement === 'function') {
    showAnnouncement(
      dest.isEmergencyDrop
        ? `🚕 BECK CAB: "I'll get you a block away from ${missionState.landmark ? missionState.landmark.name : 'the action'} — hang on!"`
        : `🚕 BECK TAXI: En route to ${dest.name}...`,
      3000
    );
  }
  return true;
}

function arriveTaxi() {
  const dest = taxiController.toDest;
  taxiController.isMoving = false;
  state.onTaxi = false;
  if (taxiController.hiddenTrafficCar) {
    taxiController.hiddenTrafficCar.hiddenForRide = false;
    taxiController.hiddenTrafficCar.hailed = false;
    taxiController.hiddenTrafficCar = null;
  }
  if (taxiController.hiddenStandCab) {
    taxiController.hiddenStandCab.visible = true;
    taxiController.hiddenStandCab = null;
  }
  if (taxiController.cabMesh) {
    taxiController.cabMesh.visible = false;
  }
  if (dest) {
    const fl = (city && city.floorAt) ? city.floorAt(dest.dropX, dest.dropZ, 0) : 0;
    player.pos.set(dest.dropX, fl + EYE_HEIGHT, dest.dropZ);
    player.yaw = dest.arrivalYaw !== undefined ? dest.arrivalYaw : 0;
    player.pitch = -0.02;
    player.velocity.set(0, 0, 0);
    player.isGrounded = true;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
    if (audio && audio.playElevatorDing) audio.playElevatorDing();
    if (typeof showAnnouncement === 'function') {
      showAnnouncement(
        dest.isEmergencyDrop
          ? `🚕 "DROPPING YOU A BLOCK CLEAR — GO SAVE 'EM, HERO!"`
          : `🚕 ARRIVED AT ${dest.name.toUpperCase()}`,
        3000
      );
    }
  }
  taxiController.toDest = null;
  taxiController.fromStand = null;
}

function updateTaxi(dt) {
  if (!taxiController.isMoving || !state.onTaxi) return;
  taxiController.progress += dt / Math.max(0.5, taxiController.duration);
  const prog = Math.max(0, Math.min(1, taxiController.progress));
  const ease = prog * prog * (3 - 2 * prog);
  const sample = evalTaxiRoute(ease);

  // Smooth tangent heading from finite lookahead along route
  const ahead = evalTaxiRoute(Math.min(1, ease + 0.015));
  const behind = evalTaxiRoute(Math.max(0, ease - 0.015));
  const dx = ahead.x - behind.x, dz = ahead.z - behind.z;
  const heading = (Math.hypot(dx, dz) > 0.01) ? Math.atan2(dx, dz) : sample.heading;

  let dHeading = heading - taxiController.lastHeading;
  while (dHeading > Math.PI) dHeading -= Math.PI * 2;
  while (dHeading < -Math.PI) dHeading += Math.PI * 2;
  player.yaw += dHeading;
  taxiController.lastHeading = heading;
  taxiController.heading = heading;

  const gY = (city && city.floorAt) ? city.floorAt(sample.x, sample.z, 0) : 0;
  if (taxiController.cabMesh) {
    taxiController.cabMesh.position.set(sample.x, gY, sample.z);
    taxiController.cabMesh.rotation.y = heading;
  }

  player.pos.set(
    sample.x + Math.sin(heading) * 0.12,
    gY + 1.44,
    sample.z + Math.cos(heading) * 0.12
  );
  player.velocity.set(0, 0, 0);

  if (taxiController.progress >= 1.0) {
    arriveTaxi();
  }
}

window.TAXI_PICKUPS = getTaxiPickups;
window.TAXI_DESTINATIONS = TAXI_DESTINATIONS;
window.findNearbyTaxiStand = findNearbyTaxiStand;
window.openTaxiPanel = openTaxiPanel;
window.closeTaxiPanel = closeTaxiPanel;
window.selectTaxiDest = selectTaxiDest;
window.startTaxiRide = startTaxiRide;
window.updateTaxi = updateTaxi;
window.arriveTaxi = arriveTaxi;
window.taxiController = taxiController;
window.taxiPanel = taxiPanel;

const ferryController = {
  isMoving: false,
  dir: 'to_island',
  fromDock: 'mainland',
  toDock: 'centre',
  isAirportFerry: false,
  waypoints: [],
  progress: 0,
  duration: 8.5
};

const FERRY_WATER_Y = -0.65;

// Default Mainland <-> Centre Island route
const FERRY_WAYPOINTS = [
  { x: 726, z: 330 },
  { x: 550, z: 530 },
  { x: 360, z: 740 },
  { x: 170, z: 950 },
  { x: 0, z: 1146 }
];

function getFerryRouteWaypoints(fromId, toId) {
  if (fromId === 'airport_mainland' && toId === 'airport_island') {
    return [
      { x: -1060, z: 720 },
      { x: -1060, z: 760 },
      { x: -1060, z: 802 },
      { x: -1060, z: 842 }
    ];
  }
  if (fromId === 'airport_island' && toId === 'airport_mainland') {
    return [
      { x: -1060, z: 842 },
      { x: -1060, z: 802 },
      { x: -1060, z: 760 },
      { x: -1060, z: 720 }
    ];
  }
  const routesFromMainland = {
    centre: [
      { x: 726, z: 330 },
      { x: 726, z: 450 },  // Back straight south out of Jack Layton slip
      { x: 690, z: 590 },  // Reach open harbour fairway south of all quays
      { x: 460, z: 740 },
      { x: 230, z: 940 },
      { x: 0, z: 1080 },
      { x: 0, z: 1146 }
    ],
    hanlans: [
      { x: 726, z: 330 },
      { x: 726, z: 450 },  // Back straight south out of Jack Layton slip into open water
      { x: 600, z: 585 },  // Open harbour fairway well clear of Harbour Square & mainland piers (z >= 580)
      { x: 160, z: 690 },  // Deep mid-harbour transit sailing west across Inner Harbour
      { x: -240, z: 810 },
      { x: -560, z: 940 },
      { x: -720, z: 1036 }
    ],
    wards: [
      { x: 726, z: 330 },
      { x: 726, z: 450 },  // Back straight south out of Jack Layton slip
      { x: 760, z: 580 },  // Open harbour fairway
      { x: 920, z: 730 },
      { x: 1050, z: 910 },
      { x: 1140, z: 1060 },
      { x: 1140, z: 1126 }
    ]
  };
  if (fromId === 'mainland' && routesFromMainland[toId]) {
    return routesFromMainland[toId];
  }
  if (toId === 'mainland' && routesFromMainland[fromId]) {
    return routesFromMainland[fromId].slice().reverse();
  }
  // Inter-island harbour ferry hop along the open Inner Harbour north of the island piers
  const fromDock = FERRY_DOCKS.find(d => d.id === fromId) || FERRY_DOCKS[0];
  const toDock = FERRY_DOCKS.find(d => d.id === toId) || FERRY_DOCKS[1];
  const midX = (fromDock.slipX + toDock.slipX) / 2;
  return [
    { x: fromDock.slipX, z: fromDock.slipZ },
    { x: fromDock.slipX * 0.72 + midX * 0.28, z: 990 },
    { x: midX, z: 955 },
    { x: toDock.slipX * 0.72 + midX * 0.28, z: 990 },
    { x: toDock.slipX, z: toDock.slipZ }
  ];
}
const getFerryRoute = getFerryRouteWaypoints;
if (typeof window !== 'undefined') window.getFerryRoute = getFerryRouteWaypoints;

function evalFerrySpline(prog, dir) {
  const p = Math.max(0, Math.min(1, prog));
  let waypoints = ferryController.waypoints && ferryController.waypoints.length >= 2
    ? ferryController.waypoints
    : (dir === 'to_mainland' ? FERRY_WAYPOINTS.slice().reverse() : FERRY_WAYPOINTS);

  const first = waypoints[0];
  const second = waypoints[1];
  const last = waypoints[waypoints.length - 1];
  const prevLast = waypoints[waypoints.length - 2];
  const p_minus_1 = { x: first.x - (second.x - first.x), z: first.z - (second.z - first.z) };
  const p_plus_1 = { x: last.x + (last.x - prevLast.x), z: last.z + (last.z - prevLast.z) };
  const pts = [p_minus_1, ...waypoints, p_plus_1];

  const numSegs = waypoints.length - 1;
  const seg_t = p * numSegs;
  const seg = Math.min(numSegs - 1, Math.floor(seg_t));
  const t = seg_t - seg;

  const p0 = pts[seg];
  const p1 = pts[seg + 1];
  const p2 = pts[seg + 2];
  const p3 = pts[seg + 3];

  const t2 = t * t;
  const t3 = t2 * t;

  const x = 0.5 * ((2 * p1.x) +
    (-p0.x + p2.x) * t +
    (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
    (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  const z = 0.5 * ((2 * p1.z) +
    (-p0.z + p2.z) * t +
    (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
    (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);

  return { x, z };
}

function startFerryRide(dir, explicitFromId) {
  if (ferryController.isMoving || !city || !city.islandFerry) return;
  closeFerryPanel();

  let fromId = explicitFromId || FERRY_DOCKS[currentFerryDockIndex()].id;
  let toId = 'centre';
  let isAirport = false;

  if (dir === 'airport_to_island') {
    fromId = 'airport_mainland';
    toId = 'airport_island';
    isAirport = true;
  } else if (dir === 'airport_to_mainland') {
    fromId = 'airport_island';
    toId = 'airport_mainland';
    isAirport = true;
  } else if (dir === 'to_mainland') {
    if (fromId === 'mainland') fromId = 'centre';
    toId = 'mainland';
  } else if (dir === 'to_hanlans') {
    toId = 'hanlans';
  } else if (dir === 'to_wards') {
    toId = 'wards';
  } else {
    // 'to_island' or 'to_centre'
    if (!explicitFromId) fromId = 'mainland';
    toId = 'centre';
  }

  ferryController.dir = dir;
  ferryController.fromDock = fromId;
  ferryController.toDock = toId;
  ferryController.isAirportFerry = isAirport;
  ferryController.waypoints = getFerryRouteWaypoints(fromId, toId);
  ferryController.isMoving = true;
  ferryController.progress = 0;
  ferryController.duration = isAirport ? 4.5 : 8.5;
  state.onFerry = true;
  syncSceneFog();
  ensureIslandCitizensPopulated();
  audio.playFerryHorn();

  // Face forward over the bow at initial boarding, while allowing full 360° free look during the voyage!
  const curPos = evalFerrySpline(0, dir);
  const nxtPos = evalFerrySpline(0.02, dir);
  const initialHeading = Math.atan2(nxtPos.x - curPos.x, nxtPos.z - curPos.z);
  ferryController.lastHeading = initialHeading;
  ferryController.heading = initialHeading;
  // Camera forward vector at yaw is (-sin(yaw), 0, -cos(yaw)), so yaw = heading + Math.PI faces forward along (dx, dz)!
  const forwardYaw = initialHeading + Math.PI;
  player.yaw = forwardYaw;
  player.pitch = -0.04;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = forwardYaw;
  camera.rotation.x = player.pitch;

  const ferry = isAirport ? city.islandFerry.airportFerryMesh : city.islandFerry.ferryMesh;
  if (ferry) {
    ferry.isPlayerFerry = true;
  }
  player.velocity.set(0, 0, 0);
}

function updateFerry(dt) {
  if (!ferryController.isMoving || !city || !city.islandFerry) return;
  const ferry = ferryController.isAirportFerry
    ? (city.islandFerry.airportFerryMesh || city.islandFerry.ferryMesh)
    : city.islandFerry.ferryMesh;
  if (!ferry) return;

  ferryController.progress += dt / ferryController.duration;
  const prog = Math.max(0, Math.min(1, ferryController.progress));
  // Smooth cubic Hermite curve easing
  const easeProg = prog * prog * (3 - 2 * prog);

  const curPos = evalFerrySpline(easeProg, ferryController.dir);
  const nextPos = evalFerrySpline(Math.min(1, easeProg + 0.015), ferryController.dir);
  const prevPos = evalFerrySpline(Math.max(0, easeProg - 0.015), ferryController.dir);
  const heading = Math.atan2(nextPos.x - prevPos.x, nextPos.z - prevPos.z);

  if (ferryController.lastHeading !== undefined) {
    let dHeading = heading - ferryController.lastHeading;
    while (dHeading > Math.PI) dHeading -= Math.PI * 2;
    while (dHeading < -Math.PI) dHeading += Math.PI * 2;
    player.yaw += dHeading;
  }
  ferryController.lastHeading = heading;
  ferryController.heading = heading;

  const fx = curPos.x;
  const fz = curPos.z;

  const waterY = (city && city.waterY !== undefined) ? city.waterY : FERRY_WATER_Y;
  const bob = Math.sin(prog * Math.PI * 6) * 0.12;
  ferry.position.set(fx, waterY + bob, fz);
  ferry.rotation.y = heading;

  // Keep player on the forward upper sun deck overlooking the bow as the vessel glides into the destination slip!
  const fwdDist = ferryController.isAirportFerry ? 4.5 : 11.0;
  const deckH = ferryController.isAirportFerry ? 2.1 : 6.75;
  const fwdX = fx + Math.sin(heading) * fwdDist;
  const fwdZ = fz + Math.cos(heading) * fwdDist;
  player.pos.set(fwdX, waterY + deckH + EYE_HEIGHT + bob, fwdZ);
  player.velocity.set(0, 0, 0);
  syncSceneFog();

  if (ferryController.progress >= 1.0) {
    arriveFerry(ferryController.dir);
  }
}

function arriveFerry(dir) {
  ferryController.isMoving = false;
  state.onFerry = false;
  audio.playFerryArrival();

  const waterY = (city && city.waterY !== undefined) ? city.waterY : FERRY_WATER_Y;

  if (ferryController.isAirportFerry) {
    const aFerry = city.islandFerry.airportFerryMesh;
    if (ferryController.toDock === 'airport_island') {
      state.onIsland = true;
      syncSceneFog();
      const islFloor = (city && city.floorAt) ? city.floorAt(-1060, 870) : 0.55;
      player.pos.set(-1060, islFloor + EYE_HEIGHT, 870);
      player.yaw = Math.PI; // facing south (+Z) toward Billy Bishop Terminal & Porter Q400s
      player.velocity.set(0, 0, 0);
      player.isGrounded = true;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = Math.PI;
      if (aFerry) {
        aFerry.position.set(-1060, waterY, 842);
        aFerry.rotation.y = 0;
      }
      ensureIslandCitizensPopulated();
    } else {
      state.onIsland = false;
      syncSceneFog();
      const mainFloor = (city && city.floorAt) ? city.floorAt(-1060, 702) : 0.55;
      player.pos.set(-1060, mainFloor + EYE_HEIGHT, 702);
      player.yaw = 0; // facing north (-Z) toward Bathurst Quay & downtown
      player.velocity.set(0, 0, 0);
      player.isGrounded = true;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = 0;
      if (aFerry) {
        aFerry.position.set(-1060, waterY, 720);
        aFerry.rotation.y = Math.PI;
      }
    }
    return;
  }

  const ferry = city.islandFerry.ferryMesh;
  const destDock = FERRY_DOCKS.find(d => d.id === ferryController.toDock) || (dir === 'to_mainland' ? FERRY_DOCKS[0] : FERRY_DOCKS[1]);

  if (destDock.onIsland) {
    state.onIsland = true;
    syncSceneFog();
    const islandFloor = (city && city.floorAt) ? city.floorAt(destDock.boardX, destDock.boardZ) : 0.55;
    player.pos.set(destDock.boardX, islandFloor + EYE_HEIGHT, destDock.boardZ);
    player.yaw = destDock.yaw;
    player.velocity.set(0, 0, 0);
    player.isGrounded = true;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = destDock.yaw;

    if (ferry) {
      ferry.position.set(destDock.slipX, waterY, destDock.slipZ);
      ferry.rotation.y = 0;
    }

    ensureIslandCitizensPopulated();
  } else {
    state.onIsland = false;
    syncSceneFog();
    const mainFloor = (city && city.floorAt) ? city.floorAt(712, 318) : 0.5;
    player.pos.set(712, mainFloor + EYE_HEIGHT, 318);
    player.yaw = 0; // facing north (-Z) towards Queens Quay & downtown
    player.velocity.set(0, 0, 0);
    player.isGrounded = true;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = 0;

    if (ferry) {
      ferry.position.set(726, waterY, 330);
      ferry.rotation.y = 0.05;
    }
  }
}

// ============================================================================
// PORTER AIRLINES DASH 8-400 (Q400) SCENIC CITY FLIGHT & FREE-PILOT SYSTEM
// ============================================================================

const porterFlightController = {
  isFlying: false,
  freePilot: false,
  viewMode: 'window', // 'window' | 'cockpit' | 'chase'
  progress: 0,
  duration: 42.0,
  x: -1360,
  y: 2.45,
  z: 1030,
  heading: Math.PI / 2,
  lastHeading: Math.PI / 2,
  pitch: 0,
  roll: 0,
  speed: 68.0
};

const PORTER_FLIGHT_WAYPOINTS = [
  { x: -1360, y: 2.45, z: 1030 },  // 0: Runway 08 threshold at Billy Bishop Airport (CYTZ)
  { x: -940, y: 8.0, z: 1030 },  // 1: Takeoff roll & rotation at Eastern end of Runway 08
  { x: 180, y: 135, z: 880 },  // 2: Climb-out over Inner Harbour & Centre Island
  { x: 1480, y: 265, z: 420 },  // 3: Banking north over Port Lands Cherry St Bridges
  { x: 1420, y: 325, z: -520 },  // 4: Overflying Distillery Historic District & East Downtown
  { x: 420, y: 355, z: -2150 }, // 5: Midtown Bloor-Yonge Supertalls & Eaton Centre
  { x: -520, y: 355, z: -2250 }, // 6: ROM Crystal, Queen's Park Legislature & Casa Loma view
  { x: -1650, y: 310, z: -1150 }, // 7: West End turn toward High Park & Humber Bay
  { x: -2350, y: 225, z: 180 },  // 8: Overflying Humber Bay Arch Bridge & Exhibition Place
  { x: -2050, y: 125, z: 780 },  // 9: Descending past Ontario Place Cinesphere & BMO Field
  { x: -1680, y: 42, z: 1030 },  // 10: Short final over Western Gap channel
  { x: -1360, y: 2.45, z: 1030 }   // 11: Touchdown & rollout on Runway 08
];

function evalPorterFlightSpline(prog) {
  const pts = PORTER_FLIGHT_WAYPOINTS;
  const n = pts.length - 1;
  const p = Math.max(0, Math.min(1, prog));
  const segF = p * n;
  const seg = Math.min(n - 1, Math.floor(segF));
  const t = segF - seg;
  const p0 = pts[Math.max(0, seg - 1)];
  const p1 = pts[seg];
  const p2 = pts[seg + 1];
  const p3 = pts[Math.min(n, seg + 2)];
  const t2 = t * t, t3 = t2 * t;
  const catmull = (a, b, c, d) => 0.5 * (
    (2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3
  );
  return {
    x: catmull(p0.x, p1.x, p2.x, p3.x),
    y: Math.max(2.45, catmull(p0.y, p1.y, p2.y, p3.y)),
    z: catmull(p0.z, p1.z, p2.z, p3.z)
  };
}

function startPorterFlight(viewMode) {
  if (porterFlightController.isFlying || state.onFerry || state.inElevator || state.onTaxi) return;
  if (state.onUfo && typeof exitUfoPilotImmediate === 'function') exitUfoPilotImmediate();
  if (state.onStreetcar) disembarkStreetcar();

  porterFlightController.isFlying = true;
  porterFlightController.freePilot = false;
  porterFlightController.viewMode = viewMode || 'window';
  porterFlightController.progress = 0;
  porterFlightController.x = -1360;
  porterFlightController.y = 2.45;
  porterFlightController.z = 1030;
  porterFlightController.heading = Math.PI / 2;
  porterFlightController.lastHeading = Math.PI / 2;
  porterFlightController.pitch = 0;
  porterFlightController.roll = 0;
  state.onPlane = true;
  syncSceneFog(); // crisp 6km aerial visibility across Greater Toronto!
  ensureIslandCitizensPopulated();

  // Point camera out the left window (-X relative to plane, which is North toward the CN Tower & Downtown Skyline on takeoff!)
  player.yaw = porterFlightController.viewMode === 'window' ? (porterFlightController.heading - Math.PI / 2) : (porterFlightController.heading + Math.PI);
  player.pitch = -0.10;
  player.velocity.set(0, 0, 0);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  if (audio && audio.playFerryHorn) audio.playFerryHorn();
}

function cyclePorterFlightView() {
  if (!state.onPlane) return false;
  const modes = ['window', 'cockpit', 'chase'];
  const nextIdx = (modes.indexOf(porterFlightController.viewMode) + 1) % modes.length;
  porterFlightController.viewMode = modes[nextIdx];
  if (porterFlightController.viewMode === 'window') {
    player.yaw = porterFlightController.heading - Math.PI / 2;
    player.pitch = -0.06;
  } else {
    player.yaw = porterFlightController.heading + Math.PI;
    player.pitch = -0.08;
  }
  return true;
}

function togglePorterFreePilot() {
  if (!state.onPlane) return false;
  porterFlightController.freePilot = !porterFlightController.freePilot;
  if (porterFlightController.freePilot && porterFlightController.y < 80) {
    porterFlightController.y = 220;
  }
  return true;
}

const _flightEyeLocal = new THREE.Vector3();
function updatePorterFlight(dt) {
  if (!porterFlightController.isFlying || !state.onPlane) return;

  const planeMesh = (typeof islands !== 'undefined' && islands && islands.flightPlane) ? islands.flightPlane : null;

  if (porterFlightController.freePilot) {
    let turnInput = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) turnInput += 1;
    if (keys['KeyD'] || keys['ArrowRight']) turnInput -= 1;
    let climbInput = 0;
    if (keys['KeyW'] || keys['ArrowUp']) climbInput += 1;
    if (keys['KeyS'] || keys['ArrowDown']) climbInput -= 1;

    const dHeading = turnInput * 0.65 * dt;
    porterFlightController.heading += dHeading;
    player.yaw += dHeading;
    porterFlightController.roll += (turnInput * 0.38 - porterFlightController.roll) * Math.min(1, dt * 5);
    porterFlightController.pitch += (climbInput * 0.22 - porterFlightController.pitch) * Math.min(1, dt * 5);

    const spd = 95.0;
    porterFlightController.x += Math.sin(porterFlightController.heading) * spd * dt;
    porterFlightController.z += Math.cos(porterFlightController.heading) * spd * dt;
    porterFlightController.y = Math.max(45, Math.min(520, porterFlightController.y + climbInput * 48 * dt));
  } else {
    porterFlightController.progress += dt / porterFlightController.duration;
    if (porterFlightController.progress >= 1.0) {
      landPorterFlight();
      return;
    }
    const p = porterFlightController.progress;
    const cur = evalPorterFlightSpline(p);
    const nxt = evalPorterFlightSpline(Math.min(1, p + 0.008));
    const prv = evalPorterFlightSpline(Math.max(0, p - 0.008));

    const dx = nxt.x - prv.x, dy = nxt.y - prv.y, dz = nxt.z - prv.z;
    const horizDist = Math.hypot(dx, dz) || 1;
    const heading = Math.atan2(dx, dz);

    let dHeading = heading - porterFlightController.lastHeading;
    while (dHeading > Math.PI) dHeading -= Math.PI * 2;
    while (dHeading < -Math.PI) dHeading += Math.PI * 2;
    player.yaw += dHeading;

    const turnRate = dHeading / Math.max(0.008, dt);
    const targetRoll = Math.max(-0.42, Math.min(0.42, turnRate * 0.45));
    porterFlightController.roll += (targetRoll - porterFlightController.roll) * Math.min(1, dt * 6);
    porterFlightController.pitch = Math.max(-0.25, Math.min(0.28, Math.atan2(dy, horizDist)));
    porterFlightController.heading = heading;
    porterFlightController.lastHeading = heading;
    porterFlightController.x = cur.x;
    porterFlightController.y = cur.y;
    porterFlightController.z = cur.z;
  }

  const fx = porterFlightController.x;
  const fy = porterFlightController.y;
  const fz = porterFlightController.z;
  const h = porterFlightController.heading;
  const sinH = Math.sin(h), cosH = Math.cos(h);
  // Right vector perpendicular to travel heading (sinH, cosH) is (-cosH, sinH); Left is (cosH, -sinH)
  const leftX = cosH, leftZ = -sinH;

  if (planeMesh) {
    planeMesh.position.set(fx, fy, fz);
    planeMesh.rotation.order = 'YXZ';
    // In buildPorterDash8Q400, local -Z is nose forward, so rotation.y = heading + Math.PI points nose along (sinH, cosH)
    planeMesh.rotation.y = h + Math.PI;
    planeMesh.rotation.x = porterFlightController.pitch;
    planeMesh.rotation.z = porterFlightController.roll;
  }

  // Exact 3D local eye position relative to the aircraft coordinate frame (zero alloc)
  const eyeLocal = _flightEyeLocal;
  if (porterFlightController.viewMode === 'cockpit') {
    // Flight deck captain's seat looking over the glareshield (y=0.22) and EFIS controls out the front/side windshields!
    eyeLocal.set(-0.48, 0.56, -13.10);
  } else if (porterFlightController.viewMode === 'chase') {
    // Smooth third-person aerial chase perspective
    eyeLocal.set(0, 5.8, 28.0);
  } else {
    // Cabin Seat 6A window seat (inside fuselage at x = -1.08, window eye level at y = 0.40, z = -2.80)
    eyeLocal.set(-1.08, 0.40, -2.80);
  }

  if (planeMesh && planeMesh.rotation) {
    if (typeof eyeLocal.applyEuler === 'function') {
      eyeLocal.applyEuler(planeMesh.rotation);
    } else {
      const ry = planeMesh.rotation.y || 0;
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const rx = eyeLocal.x * cosY + eyeLocal.z * sinY;
      const rz = -eyeLocal.x * sinY + eyeLocal.z * cosY;
      eyeLocal.x = rx;
      eyeLocal.z = rz;
    }
  }
  player.pos.set(fx + eyeLocal.x, fy + eyeLocal.y, fz + eyeLocal.z);
  player.velocity.set(0, 0, 0);
  syncSceneFog();
}

function landPorterFlight() {
  porterFlightController.isFlying = false;
  porterFlightController.freePilot = false;
  state.onPlane = false;
  state.onIsland = true;
  syncSceneFog();
  ensureIslandCitizensPopulated();

  const planeMesh = (typeof islands !== 'undefined' && islands && islands.flightPlane) ? islands.flightPlane : null;
  if (planeMesh) {
    planeMesh.position.set(-1360, 2.45, 1030);
    planeMesh.rotation.set(0, -Math.PI / 2, 0);
  }

  // Disembark on Billy Bishop Terminal Apron facing the terminal & Q400 gate
  const floorY = (islands && islands.floorAt) ? islands.floorAt(-1060, 965) : 0.55;
  player.pos.set(-1060, floorY + EYE_HEIGHT, 965);
  player.yaw = 0;
  player.pitch = 0;
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = 0;
  camera.rotation.x = 0;
  camera.rotation.z = 0;
}

window.startPorterFlight = startPorterFlight;
window.updatePorterFlight = updatePorterFlight;
window.landPorterFlight = landPorterFlight;
window.cyclePorterFlightView = cyclePorterFlightView;
window.togglePorterFreePilot = togglePorterFreePilot;

// ============================================================================
// BOARDABLE & HIJACKABLE ALIEN MOTHERSHIP (DECK BATTLE -> 75s UFO PILOT -> TRACTOR BEAM & SKY WARP!)
// ============================================================================
const UFO_PATROL_WAYPOINTS = [
  { x: -120, z: 75 },   // Bremner & Lower Simcoe Plaza (right near CN Tower & Rogers Centre!)
  { x: 115,  z: -165 }, // Financial District / Union Plaza
  { x: 85,   z: -420 }, // Bay & King / Nathan Phillips Approach
  { x: -210, z: -210 }, // Roy Thomson Hall & Entertainment District
  { x: -95,  z: 420 }   // Harbourfront Queens Quay Overview
];

const alienMothership = {
  inited: false,
  phase: 'patrol', // 'patrol' | 'deck_battle' | 'boarding' | 'piloting' | 'beaming_down' | 'warping_away' | 'respawn_cooldown'
  x: -120,
  y: 58.0,
  z: 75,
  deckOffsetY: 2.45,
  deckY: 60.45,
  deckRadius: 17.4,
  domeRadius: 4.55,
  heading: 0,
  pitch: 0,
  roll: 0,
  patrolIdx: 0,
  boardingTimer: 0,
  pilotTimer: 0,
  pilotMaxSeconds: 75.0, // 1 min 15 sec joyride ("a minute or two, not too long"!)
  warned10s: false,
  viewMode: 'chase', // 'chase' | 'dome'
  cannonCooldown: 0,
  beamTimer: 0,
  beamDuration: 2.5,
  beamLandX: 0,
  beamLandY: 0,
  beamLandZ: 0,
  beamStartPlayerY: 35,
  warpTimer: 0,
  respawnTimer: 0,
  guards: [],
  bolts: [],
  group: null,
  lightsRing: null,
  domeMat: null,
  coreMat: null,
  rimBarrierMat: null,
  tractorBeam: null,
  tractorMat: null
};

function ensureAlienMothership() {
  if (alienMothership.inited) return alienMothership;
  alienMothership.inited = true;

  const grp = new THREE.Group();
  grp.name = 'hijackableAlienMothership';

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x334155, roughness: 0.24, metalness: 0.88, emissive: 0x1e1b4b, emissiveIntensity: 0.42
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b, roughness: 0.42, metalness: 0.78, emissive: 0x0f172a, emissiveIntensity: 0.25
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8, roughness: 0.18, metalness: 0.92
  });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.15,
    roughness: 0.10, metalness: 0.22, transparent: true, opacity: 0.84
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xe879f9, toneMapped: false });

  // Lower & Upper Saucer Hulls + Flat Walkable Hexagonal Battle Deck at local y = +2.45m!
  const lowerHull = new THREE.Mesh(new THREE.CylinderGeometry(16.8, 5.8, 3.2, 32), hullMat);
  lowerHull.position.y = -1.2;
  grp.add(lowerHull);

  const upperSlant = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 18.2, 2.2, 36), hullMat);
  upperSlant.position.y = 1.15;
  grp.add(upperSlant);

  const battleDeck = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 17.4, 0.42, 36), deckMat);
  battleDeck.position.y = 2.24; // Top walkable surface = +2.45m!
  battleDeck.receiveShadow = true;
  grp.add(battleDeck);

  // Glowing concentric deck combat rings so player clearly sees the walkable arena from the sky!
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.55, 36), coreMat);
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.y = 2.47;
  grp.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.RingGeometry(11.4, 11.7, 40), new THREE.MeshBasicMaterial({ color: 0x22d3ee, toneMapped: false }));
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 2.47;
  grp.add(ring2);

  // Low glowing energy guardrail around saucer perimeter
  const rimBarrierMat = new THREE.MeshBasicMaterial({
    color: 0xc026d3, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false
  });
  const rimBarrier = new THREE.Mesh(new THREE.CylinderGeometry(17.1, 17.1, 0.95, 36, 1, true), rimBarrierMat);
  rimBarrier.position.y = 2.92;
  grp.add(rimBarrier);

  const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(18.0, 0.62, 10, 40), rimMat);
  outerTorus.rotation.x = Math.PI / 2;
  outerTorus.position.y = 0.6;
  grp.add(outerTorus);

  // Central Alien Command Bridge Dome (r = 4.55m)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.55, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), domeMat);
  dome.position.y = 2.35;
  grp.add(dome);

  const holoConsole = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 1.1, 12), coreMat);
  holoConsole.position.y = 2.9;
  grp.add(holoConsole);

  const underCore = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.2, 1.0, 20), coreMat);
  underCore.position.y = -3.0;
  grp.add(underCore);

  // 16 Rotating Neon Plasma Rim Lights
  const lightsRing = new THREE.Group();
  const nodeGeo = new THREE.SphereGeometry(0.75, 10, 10);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const n = new THREE.Mesh(nodeGeo, coreMat);
    n.position.set(Math.cos(a) * 18.0, 0.6, Math.sin(a) * 18.0);
    lightsRing.add(n);
  }
  grp.add(lightsRing);

  // Shimmering Tractor Beam Cone underneath (extends to street during beam-down!)
  const tractorMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee, transparent: true, opacity: 0.34,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  const tractorBeam = new THREE.Group();
  const beamCone = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 9.2, 1.0, 24, 1, true), tractorMat);
  tractorBeam.add(beamCone);
  const beamRingMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.78, side: THREE.DoubleSide, toneMapped: false });
  const beamRings = [];
  for (let ri = 0; ri < 3; ri++) {
    const br = new THREE.Mesh(new THREE.TorusGeometry(4.6 + ri * 1.2, 0.22, 8, 28), beamRingMat);
    br.rotation.x = Math.PI / 2;
    br.position.y = -0.25 * (ri + 1);
    beamRings.push(br);
    tractorBeam.add(br);
  }
  tractorBeam.userData.beamCone = beamCone;
  tractorBeam.userData.beamRings = beamRings;
  tractorBeam.visible = false;
  grp.add(tractorBeam);

  grp.position.set(alienMothership.x, alienMothership.y, alienMothership.z);
  scene.add(grp);

  alienMothership.group = grp;
  alienMothership.lightsRing = lightsRing;
  alienMothership.domeMat = domeMat;
  alienMothership.coreMat = coreMat;
  alienMothership.rimBarrierMat = rimBarrierMat;
  alienMothership.tractorBeam = tractorBeam;
  alienMothership.tractorMat = tractorMat;

  spawnUfoDeckCrew();
  return alienMothership;
}

function clearUfoDeckCrew() {
  for (let i = 0; i < alienMothership.guards.length; i++) {
    const g = alienMothership.guards[i];
    if (g && !g.isDead) {
      g.isDead = true;
      if (g.rig) disposeFighterRig(g.rig);
    }
  }
  alienMothership.guards.length = 0;
}

function spawnUfoDeckCrew() {
  clearUfoDeckCrew();
  alienMothership.deckY = alienMothership.y + alienMothership.deckOffsetY;
  const crewSpecs = [
    { angle: 0.4,  r: 9.8, title: 'ALIEN SHIP CAPTAIN', hp: 190, dmg: 13, scale: 1.18 },
    { angle: 2.5,  r: 9.8, title: 'ALIEN DECK GUARD',   hp: 130, dmg: 10, scale: 1.02 },
    { angle: 4.6,  r: 9.8, title: 'ALIEN DECK GUARD',   hp: 130, dmg: 10, scale: 1.02 }
  ];
  for (let i = 0; i < crewSpecs.length; i++) {
    const sp = crewSpecs[i];
    const gx = alienMothership.x + Math.cos(sp.angle) * sp.r;
    const gz = alienMothership.z + Math.sin(sp.angle) * sp.r;
    const archIdx = i % SNATCHER_ARCHETYPES.length;
    const fo = spawnEnemy(gx, gz, 'snatcher', archIdx, true, sp.title);
    if (!fo) continue;
    fo.isUfoDeckGuard = true;
    fo.deckFloorY = alienMothership.deckY;
    fo.guardOrbitAng = sp.angle;
    fo.unmasked = true;
    fo.hp = sp.hp;
    fo.maxHp = sp.hp;
    fo.damage = sp.dmg;
    fo.aggroDist = 26;
    if (fo.rig && fo.rig.unmaskSnatcher) fo.rig.unmaskSnatcher();
    if (fo.rig && fo.rig.root) {
      fo.rig.root.position.y = alienMothership.deckY;
      fo.rig.root.scale.set(sp.scale, sp.scale, sp.scale);
    }
    if (fo.rig && fo.rig.updateNameplate) fo.rig.updateNameplate(fo.hp, fo.maxHp, false);
    alienMothership.guards.push(fo);
  }
}

function countAliveUfoGuards() {
  let alive = 0;
  for (let i = 0; i < alienMothership.guards.length; i++) {
    const g = alienMothership.guards[i];
    if (g && !g.isDead && !g.isKnockedOut) alive++;
  }
  return alive;
}

function isPointOnUfoBattleDeck(x, y, z) {
  if (!alienMothership.inited || !alienMothership.group || !alienMothership.group.visible) return false;
  const ph = alienMothership.phase;
  if (ph !== 'patrol' && ph !== 'deck_battle' && ph !== 'boarding') return false;
  const d = Math.hypot(x - alienMothership.x, z - alienMothership.z);
  if (d > alienMothership.deckRadius + 0.4) return false;
  const feetY = y - EYE_HEIGHT;
  return feetY >= alienMothership.deckY - 3.2 && feetY <= alienMothership.deckY + 6.5;
}

function syncUfoHud() {
  const hud = document.getElementById('ufo-pilot-hud');
  if (!hud) return;
  const titleEl = document.getElementById('ufo-hud-title');
  const timerEl = document.getElementById('ufo-hud-timer');
  const fillEl = document.getElementById('ufo-hud-bar-fill');
  const hintEl = document.getElementById('ufo-hud-hint');

  const ph = alienMothership.phase;
  const onDeckNow = isPointOnUfoBattleDeck(player.pos.x, player.pos.y, player.pos.z);

  if (ph === 'piloting' && state.onUfo) {
    hud.classList.remove('hidden');
    const rem = Math.max(0, alienMothership.pilotTimer);
    const isWarn = rem <= 12.0;
    hud.classList.toggle('piloting', !isWarn);
    hud.classList.toggle('warning', isWarn);
    const mins = Math.floor(rem / 60);
    const secs = Math.ceil(rem % 60);
    const dispSecs = secs === 60 ? 0 : secs;
    const dispMins = secs === 60 ? mins + 1 : mins;
    if (titleEl) titleEl.textContent = isWarn ? '⚠️ ALIEN AUTOPILOT OVERRIDE IMMINENT!' : '🛸 PILOTING CAPTURED ALIEN SPACESHIP';
    if (timerEl) timerEl.textContent = `${dispMins}:${String(dispSecs).padStart(2, '0')}`;
    if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, (rem / alienMothership.pilotMaxSeconds) * 100))}%`;
    if (hintEl) hintEl.textContent = '[WASD + MOUSE] FLY • [SHIFT] BOOST • [SPACE / C] UP/DOWN • [CLICK / F] PLASMA • [V] VIEW • [X] BEAM DOWN';
  } else if ((ph === 'deck_battle' || ph === 'patrol') && onDeckNow) {
    const alive = countAliveUfoGuards();
    hud.classList.remove('hidden', 'piloting', 'warning');
    if (titleEl) titleEl.textContent = '🛸 ALIEN MOTHERSHIP DECK BATTLE';
    if (timerEl) timerEl.textContent = `${alive} ALIEN${alive === 1 ? '' : 'S'} LEFT`;
    if (fillEl) fillEl.style.width = `${Math.round((alive / 3) * 100)}%`;
    if (hintEl) hintEl.textContent = 'DEFEAT ALL ALIEN CREW ON THE SPACESHIP DECK TO HIJACK & FLY THE UFO!';
  } else if (ph === 'boarding') {
    hud.classList.remove('hidden', 'warning');
    hud.classList.add('piloting');
    if (titleEl) titleEl.textContent = '🛸 SPACESHIP CAPTURED!';
    if (timerEl) timerEl.textContent = 'BOARDING…';
    if (fillEl) fillEl.style.width = '100%';
    if (hintEl) hintEl.textContent = 'TAKING OVER ALIEN FLIGHT CONTROLS!';
  } else if (ph === 'beaming_down') {
    hud.classList.remove('hidden', 'piloting');
    hud.classList.add('warning');
    if (titleEl) titleEl.textContent = '🛸 TRACTOR BEAM RETURN';
    if (timerEl) timerEl.textContent = 'BEAMING…';
    if (fillEl) fillEl.style.width = `${Math.round((1 - alienMothership.beamTimer / alienMothership.beamDuration) * 100)}%`;
    if (hintEl) hintEl.textContent = 'BEAMING YOU SAFELY DOWN TO TORONTO BEFORE WARPING TO SPACE!';
  } else {
    hud.classList.add('hidden');
  }
}

function onUfoGuardDefeated() {
  if (alienMothership.phase !== 'patrol' && alienMothership.phase !== 'deck_battle') return;
  const rem = countAliveUfoGuards();
  if (rem <= 0) {
    triggerUfoDeckCaptured();
  } else {
    showAnnouncement(`🛸 ${rem} ALIEN CREW REMAINING ON THE SPACESHIP DECK!`, 1800);
  }
}

function triggerUfoDeckCaptured() {
  if (alienMothership.phase === 'boarding' || alienMothership.phase === 'piloting') return;
  alienMothership.phase = 'boarding';
  alienMothership.boardingTimer = 0.95;
  if (alienMothership.domeMat) {
    alienMothership.domeMat.color.setHex(0x34d399);
    alienMothership.domeMat.emissive.setHex(0x06b6d4);
  }
  if (alienMothership.coreMat) alienMothership.coreMat.color.setHex(0x34d399);
  if (alienMothership.rimBarrierMat) alienMothership.rimBarrierMat.color.setHex(0x22d3ee);

  state.score += 2500;
  state.health = Math.min(state.maxHealth || 100, state.health + 50);
  state.armor = Math.min(state.maxArmor || 100, state.armor + 50);
  state.powerEnergy = 100;
  state.powerExhausted = false;
  updateHUDHealth();
  updateRageBar();
  const hudScore = document.getElementById('hud-score');
  if (hudScore) hudScore.innerText = state.score;

  spawnDebris(alienMothership.x, alienMothership.deckY + 1.5, alienMothership.z, 0x34d399, 32, 12);
  spawnDebris(alienMothership.x, alienMothership.deckY + 2.2, alienMothership.z, 0x38bdf8, 24, 10);
  if (audio && audio.playMissionFanfare) audio.playMissionFanfare();
  showAnnouncement('🛸 ALIEN SPACESHIP CAPTURED! (+2500 PTS) — TAKING THE CONTROLS!', 3200);
  syncUfoHud();
}

function startUfoPilot() {
  ensureAlienMothership();
  alienMothership.phase = 'piloting';
  alienMothership.pilotTimer = alienMothership.pilotMaxSeconds;
  alienMothership.warned10s = false;
  alienMothership.viewMode = 'chase';
  alienMothership.heading = player.yaw;
  alienMothership.pitch = 0;
  alienMothership.roll = 0;
  state.onUfo = true;
  state.isPlayerFlying = false;
  state.isFlashSpeeding = false;
  state.powerEnergy = 100;
  state.powerExhausted = false;
  player.pitch = -0.14;
  player.velocity.set(0, 0, 0);
  syncPowerFxOverlay();
  syncSceneFog();
  syncUfoHud();
  showAnnouncement('🛸 FLY THE ALIEN SPACESHIP! [WASD + MOUSE] STEER • [CLICK / F] PLASMA CANNONS • 1:15 BEFORE BEAM-DOWN!', 4000);
}

function fireUfoPlasmaCannon() {
  if (!state.onUfo || alienMothership.cannonCooldown > 0) return;
  alienMothership.cannonCooldown = 0.24;
  if (audio && audio.playPunch) audio.playPunch(1.8, true);

  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  const cp = Math.cos(player.pitch), sp = Math.sin(player.pitch);
  const dirX = -sy * cp;
  const dirY = Math.min(-0.06, sp - 0.10);
  const dirZ = -cy * cp;
  const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
  const vx = (dirX / dLen) * 145;
  const vy = (dirY / dLen) * 145;
  const vz = (dirZ / dLen) * 145;
  const rx = cy, rz = -sy;

  [-5.5, 5.5].forEach(side => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false })
    );
    mesh.position.set(
      alienMothership.x + rx * side + (dirX / dLen) * 12,
      alienMothership.y - 1.4,
      alienMothership.z + rz * side + (dirZ / dLen) * 12
    );
    scene.add(mesh);
    alienMothership.bolts.push({ mesh, vx, vy, vz, life: 2.2 });
  });
}

function updateUfoPlasmaBolts(dt) {
  for (let i = alienMothership.bolts.length - 1; i >= 0; i--) {
    const b = alienMothership.bolts[i];
    b.life -= dt;
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.y += b.vy * dt;
    b.mesh.position.z += b.vz * dt;

    let hit = false;
    const bp = b.mesh.position;
    // Check hit against hostile Robots & Aliens (NEVER hurts Citizens or Hero Allies!)
    for (let k = 0; k < enemies.length; k++) {
      const e = enemies[k];
      if (!e || e.isDead || e.isKnockedOut || e.kind === 'civilian' || e.kind === 'hero') continue;
      const ep = e.rig && e.rig.root ? e.rig.root.position : null;
      if (!ep) continue;
      if (Math.hypot(ep.x - bp.x, (ep.y + 1.1) - bp.y, ep.z - bp.z) <= 5.2) {
        hitEnemy(e, 95, 24, 'heavy');
        hit = true;
      }
    }
    const groundFloor = (islands && islands.isInsideIslands(bp.x, bp.z))
      ? islands.floorAt(bp.x, bp.z, 0)
      : ((city && city.floorAt) ? city.floorAt(bp.x, bp.z, 0) : 0);

    if (hit || bp.y <= groundFloor + 0.3 || b.life <= 0) {
      if (hit || bp.y <= groundFloor + 0.3) {
        spawnDebris(bp.x, Math.max(0.3, bp.y), bp.z, 0x34d399, 10, 7);
      }
      scene.remove(b.mesh);
      alienMothership.bolts.splice(i, 1);
    }
  }
}

function computeOpenSkyYaw(x, z) {
  if (!city || !city.canMoveTo) return 0;
  let bestYaw = 0, bestScore = -1;
  for (let i = 0; i < 16; i++) {
    const yaw = (i / 16) * Math.PI * 2;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let score = 0;
    for (let d = 8; d <= 56; d += 8) {
      if (city.canMoveTo(x + fx * d, z + fz * d, 1.6, 0, false)) score += d;
      else break;
    }
    if (score > bestScore) { bestScore = score; bestYaw = yaw; }
  }
  return bestYaw;
}

function findSafeUfoLandingSpot(x, z) {
  // 1. If over Toronto Islands region, pick nearest dry island ground
  if (islands && islands.isInsideIslands(x, z)) {
    if (!islands.isWaterAt(x, z) && islands.canMoveTo(x, z, 2.2, 0, false)) {
      return { x, y: islands.floorAt(x, z, 0), z, openYaw: 0 };
    }
    for (let r = 12; r <= 240; r += 16) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const tx = x + Math.cos(ang) * r;
        const tz = z + Math.sin(ang) * r;
        if (islands.isInsideIslands(tx, tz) && !islands.isWaterAt(tx, tz) && islands.canMoveTo(tx, tz, 1.5, 0, false)) {
          return { x: tx, y: islands.floorAt(tx, tz, 0), z: tz, openYaw: 0 };
        }
      }
    }
    return { x: 0, y: islands.floorAt(0, 1210, 0), z: 1210, openYaw: 0 };
  }

  // 2. Mainland Toronto: prefer wide street-centerline / intersection / plaza clearance (5.5m -> 3.2m -> 1.6m) so the UFO & sky are wide open overhead!
  const clampedX = Math.max(-1800, Math.min(1200, x));
  const clampedZ = Math.max(-1050, Math.min(480, z));
  if (city && city.canMoveTo) {
    const radii = [5.5, 3.4, 1.8];
    for (let ri = 0; ri < radii.length; ri++) {
      const clearR = radii[ri];
      if (city.canMoveTo(clampedX, clampedZ, clearR, 0, false)) {
        return { x: clampedX, y: city.floorAt ? city.floorAt(clampedX, clampedZ, 0) : 0, z: clampedZ, openYaw: computeOpenSkyYaw(clampedX, clampedZ) };
      }
      for (let dist = 10; dist <= 90; dist += 10) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const tx = clampedX + Math.cos(ang) * dist;
          const tz = clampedZ + Math.sin(ang) * dist;
          if (city.canMoveTo(tx, tz, clearR, 0, false)) {
            return { x: tx, y: city.floorAt ? city.floorAt(tx, tz, 0) : 0, z: tz, openYaw: computeOpenSkyYaw(tx, tz) };
          }
        }
      }
    }
  }
  return { x: -120, y: 0, z: 75, openYaw: 0 };
}

function beginUfoTractorBeamDown(manualEarly) {
  if (!state.onUfo && alienMothership.phase !== 'piloting') return;
  const spot = findSafeUfoLandingSpot(alienMothership.x, alienMothership.z);
  state.onUfo = false;
  state.isPlayerFlying = false;
  state.powerEnergy = 100;
  state.powerExhausted = false;

  const openYaw = (spot.openYaw !== undefined) ? spot.openYaw : player.yaw;
  const fwdX = -Math.sin(openYaw), fwdZ = -Math.cos(openYaw);

  alienMothership.phase = 'beaming_down';
  alienMothership.beamTimer = 0;
  alienMothership.beamLandX = spot.x;
  alienMothership.beamLandY = spot.y;
  alienMothership.beamLandZ = spot.z;
  // Hover 13m ahead down the open avenue & 34m up so looking forward-up frames the entire glowing UFO & Tractor Beam!
  alienMothership.x = spot.x + fwdX * 13.0;
  alienMothership.z = spot.z + fwdZ * 13.0;
  alienMothership.y = spot.y + 34.0;
  alienMothership.deckY = alienMothership.y + alienMothership.deckOffsetY;
  alienMothership.heading = openYaw;
  alienMothership.pitch = 0;
  alienMothership.roll = 0;
  alienMothership.beamStartPlayerY = spot.y + 27.0;

  if (alienMothership.group) {
    alienMothership.group.position.set(alienMothership.x, alienMothership.y, alienMothership.z);
    alienMothership.group.rotation.set(0, alienMothership.heading, 0);
  }
  if (alienMothership.tractorBeam) {
    const beamCone = alienMothership.tractorBeam.userData.beamCone;
    const beamRings = alienMothership.tractorBeam.userData.beamRings || [];
    const beamH = 34.0;
    if (beamCone) {
      beamCone.scale.set(1, beamH, 1);
      beamCone.position.y = -3.0 - beamH * 0.5;
    }
    for (let ri = 0; ri < beamRings.length; ri++) {
      beamRings[ri].position.y = -5.0 - ri * 8.5;
    }
    // Tilt tractor beam slightly back toward player landing spot (-13m behind ship along fwd)
    alienMothership.tractorBeam.rotation.set(0.35, 0, 0);
    alienMothership.tractorBeam.visible = true;
  }

  player.yaw = openYaw;
  player.pitch = 0.56; // Natural upward view framing the hovering Spaceship & shimmering Tractor Beam!
  player.pos.set(spot.x + fwdX * 9.5, alienMothership.beamStartPlayerY, spot.z + fwdZ * 9.5);
  player.velocity.set(0, 0, 0);
  player.isGrounded = false;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
  camera.rotation.z = 0;
  syncSceneFog();
  syncUfoHud();
  updateRageBar();

  if (audio && audio.playPickup) audio.playPickup();
  showAnnouncement(
    manualEarly
      ? '🛸 BEAMING BACK DOWN TO TORONTO — SPACESHIP PREPARING FOR SKY WARP!'
      : '🛸 ALIEN AUTOPILOT OVERRIDE! BEAMING YOU DOWN BEFORE BLASTING OFF INTO SPACE!',
    3400
  );
}

function exitUfoPilotImmediate() {
  state.onUfo = false;
  if (!alienMothership.inited) return;
  const spot = findSafeUfoLandingSpot(alienMothership.x, alienMothership.z);
  player.pos.set(spot.x, spot.y + EYE_HEIGHT, spot.z);
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  camera.rotation.z = 0;
  if (alienMothership.tractorBeam) alienMothership.tractorBeam.visible = false;
  alienMothership.phase = 'patrol';
  syncSceneFog();
  syncUfoHud();
}

function updateAlienMothership(dt) {
  ensureAlienMothership();
  updateUfoPlasmaBolts(dt);
  if (alienMothership.cannonCooldown > 0) alienMothership.cannonCooldown = Math.max(0, alienMothership.cannonCooldown - dt);

  const ship = alienMothership;
  const grp = ship.group;
  if (!grp) return;

  const spinRate = (ship.phase === 'warping_away') ? 14.0 : (ship.phase === 'piloting' ? 5.2 : 2.2);
  if (ship.lightsRing) ship.lightsRing.rotation.y += dt * spinRate;

  // 1. PATROL & DECK BATTLE PHASE
  if (ship.phase === 'patrol' || ship.phase === 'deck_battle') {
    const onDeck = isPointOnUfoBattleDeck(player.pos.x, player.pos.y, player.pos.z);
    const dist3D = Math.hypot(player.pos.x - ship.x, player.pos.y - ship.deckY, player.pos.z - ship.z);

    if (onDeck && ship.phase === 'patrol') {
      ship.phase = 'deck_battle';
      showAnnouncement('🛸 BOARDED ALIEN SPACESHIP! FIGHT THE ALIEN CREW TO HIJACK THE UFO!', 3600);
    }

    // Gentle skyline patrol when player is > 45m away; hold steady hover when player approaches to land!
    let dxMove = 0, dyMove = 0, dzMove = 0;
    if (dist3D > 45.0 && ship.phase === 'patrol') {
      const wp = (missionState.active && (missionState.type === 'ufo' || missionState.type === 'boss') && missionState.pos)
        ? { x: missionState.pos.x, z: missionState.pos.z }
        : UFO_PATROL_WAYPOINTS[ship.patrolIdx % UFO_PATROL_WAYPOINTS.length];
      const wx = wp.x - ship.x, wz = wp.z - ship.z;
      const wd = Math.hypot(wx, wz);
      if (wd < 8.0) {
        ship.patrolIdx = (ship.patrolIdx + 1) % UFO_PATROL_WAYPOINTS.length;
      } else {
        const step = Math.min(wd, 7.5 * dt);
        dxMove = (wx / wd) * step;
        dzMove = (wz / wd) * step;
      }
      const targetHoverY = 58.0 + Math.sin(performance.now() * 0.0014) * 1.1;
      dyMove = targetHoverY - ship.y;
    }

    if (dxMove !== 0 || dyMove !== 0 || dzMove !== 0) {
      ship.x += dxMove;
      ship.y += dyMove;
      ship.z += dzMove;
      ship.deckY = ship.y + ship.deckOffsetY;
      grp.position.set(ship.x, ship.y, ship.z);
      for (let i = 0; i < ship.guards.length; i++) {
        const g = ship.guards[i];
        if (g && !g.isDead && g.rig && g.rig.root) {
          g.rig.root.position.x += dxMove;
          g.rig.root.position.z += dzMove;
          g.rig.root.position.y = ship.deckY;
          g.deckFloorY = ship.deckY;
        }
      }
    } else {
      ship.deckY = ship.y + ship.deckOffsetY;
      grp.position.set(ship.x, ship.y, ship.z);
    }

    if (countAliveUfoGuards() <= 0 && ship.guards.length > 0) {
      triggerUfoDeckCaptured();
    }
    syncUfoHud();
    return;
  }

  // 2. BRIEF BOARDING BEAT AFTER KO'ING ALL CREW -> ENGAGE PILOT!
  if (ship.phase === 'boarding') {
    ship.boardingTimer -= dt;
    syncUfoHud();
    if (ship.boardingTimer <= 0) {
      startUfoPilot();
    }
    return;
  }

  // 3. PILOTING THE HIJACKED ALIEN SPACESHIP AROUND TORONTO (75 SECONDS!)
  if (ship.phase === 'piloting' && state.onUfo) {
    ship.pilotTimer -= dt;
    if (!ship.warned10s && ship.pilotTimer <= 10.0 && ship.pilotTimer > 0) {
      ship.warned10s = true;
      if (audio && audio.playAlienScreech) audio.playAlienScreech();
      showAnnouncement('⚠️ 10 SECONDS LEFT! ALIEN AUTOPILOT PREPARING TO BEAM YOU DOWN!', 2800);
    }
    if (ship.pilotTimer <= 0) {
      beginUfoTractorBeamDown(false);
      return;
    }

    const fwd = ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0) - ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0);
    const str = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    const climb = (keys['Space'] ? 1 : 0) - ((keys['KeyC'] || keys['ControlLeft']) ? 1 : 0);
    const boost = (keys['ShiftLeft'] || keys['ShiftRight']) ? 1.48 : 1.0;
    const saucerSpd = 62.0 * boost;

    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    let mx = (-sy * fwd) + (cy * str);
    let mz = (-cy * fwd) + (-sy * str);
    const mLen = Math.hypot(mx, mz);
    if (mLen > 1.0) { mx /= mLen; mz /= mLen; }

    ship.x = Math.max(-2450, Math.min(1720, ship.x + mx * saucerSpd * dt));
    ship.z = Math.max(-1240, Math.min(2150, ship.z + mz * saucerSpd * dt));

    // Smooth altitude control (stay at least 22m above ground/rooftops, up to 415m above CN Tower SkyPod!)
    let minSafeAlt = 22.0;
    if (city && city.floorAt && (!islands || !islands.isInsideIslands(ship.x, ship.z))) {
      minSafeAlt = Math.max(22.0, city.floorAt(ship.x, ship.z, ship.y) + 14.0);
    }
    const pitchLift = fwd * Math.sin(player.pitch) * saucerSpd * 0.45;
    ship.y = Math.max(minSafeAlt, Math.min(415.0, ship.y + (climb * 34.0 + pitchLift) * dt));
    ship.deckY = ship.y + ship.deckOffsetY;

    // Auto-stream Toronto Islands if flying the UFO out across Toronto Harbour!
    if (ship.z > 460 && !islands) ensureIslandsLoaded();
    if (islands) {
      const onIsl = !!islands.isInsideIslands(ship.x, ship.z);
      if (onIsl !== !!state.onIsland) {
        state.onIsland = onIsl;
        syncSceneFog();
        if (onIsl) ensureIslandCitizensPopulated();
      }
    }

    // Saucer banking tilt visuals
    ship.heading = player.yaw;
    ship.pitch += (-fwd * 0.14 - ship.pitch) * Math.min(1, dt * 6.5);
    ship.roll += (-str * 0.22 - ship.roll) * Math.min(1, dt * 6.5);
    grp.position.set(ship.x, ship.y, ship.z);
    grp.rotation.order = 'YXZ';
    grp.rotation.y = ship.heading;
    grp.rotation.x = ship.pitch;
    grp.rotation.z = ship.roll;

    // Position camera: 3rd-Person Saucer Chase View (default) or Alien Glass Dome Cockpit View ([V])
    if (ship.viewMode === 'dome') {
      player.pos.set(ship.x, ship.y + 4.35, ship.z);
    } else {
      const chaseBack = 31.0;
      const chaseUp = 10.5 - Math.sin(player.pitch) * 8.0;
      player.pos.set(
        ship.x + sy * chaseBack,
        Math.max(4.0, ship.y + chaseUp),
        ship.z + cy * chaseBack
      );
    }
    player.velocity.set(0, 0, 0);
    syncUfoHud();
    return;
  }

  // 4. TRACTOR-BEAMING PLAYER SAFELY DOWN TO THE GROUND!
  if (ship.phase === 'beaming_down') {
    ship.beamTimer += dt;
    const t = Math.min(1.0, ship.beamTimer / ship.beamDuration);
    const ease = 1 - Math.pow(1 - t, 2);
    const targetPlayerY = ship.beamLandY + EYE_HEIGHT;
    const fwdX = -Math.sin(ship.heading), fwdZ = -Math.cos(ship.heading);
    const curFwd = 9.5 * (1 - ease);
    player.pos.set(
      ship.beamLandX + fwdX * curFwd,
      ship.beamStartPlayerY + (targetPlayerY - ship.beamStartPlayerY) * ease,
      ship.beamLandZ + fwdZ * curFwd
    );
    const lookDy = (ship.y - 1.5) - player.pos.y;
    const lookDh = Math.max(4.0, Math.hypot(ship.x - player.pos.x, ship.z - player.pos.z));
    player.pitch = Math.min(0.88, Math.max(0.35, Math.atan2(lookDy, lookDh)));
    player.velocity.set(0, 0, 0);
    const bRings = ship.tractorBeam && ship.tractorBeam.userData ? ship.tractorBeam.userData.beamRings : null;
    if (bRings) {
      for (let ri = 0; ri < bRings.length; ri++) {
        const cyc = ((ship.beamTimer * 1.4 + ri / 3) % 1);
        bRings[ri].position.y = -3.5 - cyc * 28.0;
        const rs = 0.65 + cyc * 0.75;
        bRings[ri].scale.set(rs, rs, 1);
      }
    }
    if (ship.tractorMat) {
      ship.tractorMat.opacity = 0.28 + Math.sin(ship.beamTimer * 16.0) * 0.12;
    }
    if (Math.random() < 0.45) {
      spawnDebris(ship.beamLandX + (Math.random() - 0.5) * 3.0, player.pos.y - 0.5, ship.beamLandZ + (Math.random() - 0.5) * 3.0, 0x22d3ee, 2, 4);
    }
    syncUfoHud();

    if (t >= 1.0) {
      // Touchdown! Retract tractor beam & launch the Alien Spaceship into the sky!
      player.pos.set(ship.beamLandX, targetPlayerY, ship.beamLandZ);
      player.isGrounded = true;
      state.powerEnergy = 100;
      state.powerExhausted = false;
      updateRageBar();
      if (ship.tractorBeam) ship.tractorBeam.visible = false;
      spawnDebris(ship.x, ship.y - 2.0, ship.z, 0xe879f9, 34, 16);
      ship.phase = 'warping_away';
      ship.warpTimer = 0;
      syncUfoHud();
      if (audio && audio.playHeroTakeoff) audio.playHeroTakeoff(0);
      showAnnouncement('🚀 THE ALIEN SPACESHIP BLASTS OFF INTO THE SKY!', 3200);
    }
    return;
  }

  // 5. FLYING OFF INTO OUTER SPACE!
  if (ship.phase === 'warping_away') {
    ship.warpTimer += dt;
    const accel = 42.0 + ship.warpTimer * ship.warpTimer * 135.0;
    ship.y += accel * dt;
    ship.x += Math.sin(ship.heading) * -28.0 * dt;
    ship.z += Math.cos(ship.heading) * -28.0 * dt;
    grp.position.set(ship.x, ship.y, ship.z);
    grp.rotation.x = 0.28;
    grp.rotation.z = Math.sin(ship.warpTimer * 10.0) * 0.16;
    const shrink = Math.max(0.05, 1.0 - Math.max(0, ship.warpTimer - 1.8) * 0.55);
    grp.scale.set(shrink, shrink, shrink);

    if (ship.warpTimer >= 3.4) {
      grp.visible = false;
      grp.scale.set(1, 1, 1);
      ship.phase = 'respawn_cooldown';
      ship.respawnTimer = 35.0;
    }
    return;
  }

  // 6. RESPAWN COOLDOWN -> FRESH MOTHERSHIP ARRIVES LATER FOR REPLAYABILITY!
  if (ship.phase === 'respawn_cooldown') {
    ship.respawnTimer -= dt;
    if (ship.respawnTimer <= 0) {
      ship.patrolIdx = (ship.patrolIdx + 1) % UFO_PATROL_WAYPOINTS.length;
      const wp = UFO_PATROL_WAYPOINTS[ship.patrolIdx];
      ship.x = wp.x;
      ship.y = 58.0;
      ship.z = wp.z;
      ship.deckY = ship.y + ship.deckOffsetY;
      ship.pitch = 0;
      ship.roll = 0;
      ship.phase = 'patrol';
      if (ship.domeMat) {
        ship.domeMat.color.setHex(0xa855f7);
        ship.domeMat.emissive.setHex(0x9333ea);
      }
      if (ship.coreMat) ship.coreMat.color.setHex(0xe879f9);
      if (ship.rimBarrierMat) ship.rimBarrierMat.color.setHex(0xc026d3);
      grp.scale.set(1, 1, 1);
      grp.rotation.set(0, 0, 0);
      grp.position.set(ship.x, ship.y, ship.z);
      grp.visible = true;
      spawnUfoDeckCrew();
      showAnnouncement('🛸 A NEW ALIEN MOTHERSHIP HAS ENTERED THE TORONTO SKY!', 3200);
    }
  }
}

window.alienMothership = alienMothership;
window.startUfoPilot = startUfoPilot;
window.beginUfoTractorBeamDown = beginUfoTractorBeamDown;
window.fireUfoPlasmaCannon = fireUfoPlasmaCannon;

// ============================================================================
// RIDEABLE TTC FLEXITY OUTLOOK STREETCARS (504 KING, 510 SPADINA, 509 HARBOURFRONT)
// ============================================================================

const streetcarController = {
  activeCar: null,
  lastHeading: 0,
  announceTimer: 0,
  localX: 0.0,
  localZ: 3.2,
  targetStop: null
};

const streetcarPanel = {
  open: false,
  highlight: 0,
  routeId: '509',
  originStop: null,
  atUnionLoop: false
};

function getStreetcarRoutes() {
  if (traffic && Array.isArray(traffic.scRoutes) && traffic.scRoutes.length) return traffic.scRoutes;
  if (city && Array.isArray(city.streetcarRoutes)) return city.streetcarRoutes;
  return [];
}

function isAtUnionStreetcarLoop() {
  const ub = (city && city.subway && city.subway.unionStreetcarLoop) || (city && city.streetcarNetwork && city.streetcarNetwork.unionLoop);
  if (!ub || player.pos.y >= -6.0) return false;
  return Math.hypot(player.pos.x - ub.x, player.pos.z - ub.z) < 12.5;
}

function findNearbyStreetcarStop(maxDist) {
  const routes = getStreetcarRoutes();
  const lim = maxDist || 16.0;
  if (isAtUnionStreetcarLoop()) {
    const r509 = routes.find(r => r.id === '509') || routes[0];
    const uStop = r509 && r509.namedStops ? r509.namedStops.find(s => s.isUnionLoop) : null;
    if (uStop) return { route: r509, stop: uStop, atUnionLoop: true, dist: 0 };
  }
  if (player.pos.y < -6.0) return null;
  let best = null, bestD = lim;
  for (let ri = 0; ri < routes.length; ri++) {
    const rt = routes[ri];
    const list = rt.namedStops || [];
    for (let si = 0; si < list.length; si++) {
      const st = list[si];
      const d = Math.hypot(player.pos.x - st.x, player.pos.z - st.z);
      if (d < bestD) {
        bestD = d;
        best = { route: rt, stop: st, atUnionLoop: false, dist: d };
      }
    }
  }
  return best;
}

function getActiveStreetcarRouteObj() {
  const routes = getStreetcarRoutes();
  if (!routes.length) return null;
  return routes.find(r => r.id === streetcarPanel.routeId) || routes[0];
}

function getCurrentStopOnRoute(rt) {
  if (!rt || !rt.namedStops || !rt.namedStops.length) return -1;
  if (isAtUnionStreetcarLoop()) {
    return rt.namedStops.findIndex(s => s.isUnionLoop);
  }
  const refX = (state.onStreetcar && streetcarController.activeCar) ? streetcarController.activeCar.vx : player.pos.x;
  const refZ = (state.onStreetcar && streetcarController.activeCar) ? streetcarController.activeCar.vz : player.pos.z;
  let bestIdx = -1, bestD = 38.0;
  rt.namedStops.forEach((s, i) => {
    const d = Math.hypot(refX - s.x, refZ - s.z);
    if (d < bestD) { bestD = d; bestIdx = i; }
  });
  return bestIdx;
}

function buildStreetcarPanel() {
  const listEl = document.getElementById('streetcar-stop-list');
  const tabsEl = document.getElementById('streetcar-route-tabs');
  const titleEl = document.getElementById('streetcar-panel-title');
  const routes = getStreetcarRoutes();
  if (!routes.length) return;
  let rt = getActiveStreetcarRouteObj();
  if (!rt) rt = routes[0];
  streetcarPanel.routeId = rt.id;

  if (titleEl) {
    titleEl.innerText = streetcarPanel.atUnionLoop
      ? '🚊 UNION UNDERGROUND STREETCAR LOOP'
      : `🚊 ${(rt.name || rt.id).toUpperCase()} • PICK STOP`;
  }

  if (tabsEl) {
    tabsEl.innerHTML = '';
    const available = (streetcarPanel.atUnionLoop && !state.onStreetcar)
      ? routes.filter(r => r.id === '509' || r.id === '510')
      : routes;
    if (!available.some(r => r.id === rt.id) && available.length) {
      rt = available[0];
      streetcarPanel.routeId = rt.id;
    }
    available.forEach(r => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'sc-route-tab' + (r.id === rt.id ? ' is-active' : '');
      tab.innerText = r.name || r.id;
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        streetcarPanel.routeId = r.id;
        streetcarPanel.highlight = 0;
        buildStreetcarPanel();
      });
      tabsEl.appendChild(tab);
    });
  }

  if (!listEl) return;
  listEl.innerHTML = '';
  const stops = rt.namedStops || [];
  const hereIdx = getCurrentStopOnRoute(rt);
  const refD = (state.onStreetcar && streetcarController.activeCar && streetcarController.activeCar.route === rt)
    ? streetcarController.activeCar.d
    : (hereIdx >= 0 ? stops[hereIdx].d : (rt.len ? rt.len * 0.5 : 0));

  stops.forEach((st, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isHere = i === hereIdx && !state.onStreetcar;
    btn.className = 'elev-floor-btn' + (isHere ? ' is-here' : '') + (i === streetcarPanel.highlight ? ' is-highlight' : '');
    let dirTag = '';
    if (isHere) dirTag = 'HERE';
    else if (st.isUnionLoop) dirTag = '🚇 SUBWAY TRANSFER';
    else if (st.isCNE) dirTag = '🎡 CNE';
    else dirTag = st.d >= refD ? '▲ EAST / SOUTH' : '▼ WEST / NORTH';

    btn.innerHTML =
      `<span class="elev-floor-key">${i + 1}</span>` +
      `<span class="elev-floor-text">` +
      `<span class="elev-floor-label">${rt.id} LINE • ${dirTag}</span>` +
      `<span class="elev-floor-name">${st.name}</span>` +
      `<span class="elev-floor-sub">${st.sub || ''}</span>` +
      `</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectStreetcarStop(i);
    });
    listEl.appendChild(btn);
  });
}

function openStreetcarPanel(opts) {
  if (state.onTaxi || state.onFerry || state.inElevator || state.onPlane || state.onSubway) return false;
  const routes = getStreetcarRoutes();
  if (!routes.length) return false;

  const atUnion = (opts && opts.atUnionLoop) || isAtUnionStreetcarLoop();
  const nearStopInfo = (!state.onStreetcar) ? findNearbyStreetcarStop(20.0) : null;
  const activeRoute = (state.onStreetcar && streetcarController.activeCar && streetcarController.activeCar.route)
    ? streetcarController.activeCar.route
    : (opts && opts.routeId && routes.find(r => r.id === opts.routeId))
    || (nearStopInfo && nearStopInfo.route)
    || (atUnion ? (routes.find(r => r.id === '509') || routes[0]) : routes[0]);

  streetcarPanel.routeId = activeRoute.id;
  streetcarPanel.atUnionLoop = !!atUnion;
  streetcarPanel.originStop = nearStopInfo ? nearStopInfo.stop : null;
  const hereIdx = getCurrentStopOnRoute(activeRoute);
  const stops = activeRoute.namedStops || [];
  let defaultHighlight = 0;
  if (atUnion) {
    const cneIdx = stops.findIndex(s => s.isCNE);
    defaultHighlight = cneIdx >= 0 ? cneIdx : 0;
  } else if (hereIdx === 0 && stops.length > 1) {
    defaultHighlight = stops.length - 1;
  } else if (hereIdx > 0) {
    defaultHighlight = 0;
  }
  streetcarPanel.highlight = Math.max(0, Math.min(Math.max(0, stops.length - 1), defaultHighlight));
  streetcarPanel.open = true;
  buildStreetcarPanel();

  const el = document.getElementById('streetcar-panel');
  if (el) el.classList.remove('hidden');
  if (audio && audio.playElevatorDing) audio.playElevatorDing();
  if (typeof document !== 'undefined' && document.pointerLockElement && document.exitPointerLock) {
    document.exitPointerLock();
  }
  return true;
}

function closeStreetcarPanel() {
  if (!streetcarPanel.open) return;
  streetcarPanel.open = false;
  const el = document.getElementById('streetcar-panel');
  if (el) el.classList.add('hidden');
  if (state.inGame && !state.freeMouseMode && !state.isPaused && !state.isDead && !state.onTaxi && !state.onFerry && !state.inElevator && container && container.requestPointerLock && typeof document !== 'undefined' && !document.pointerLockElement) {
    requestSafePointerLock(container);
  }
}

function cycleStreetcarRouteTab(delta) {
  const routes = getStreetcarRoutes();
  const available = (streetcarPanel.atUnionLoop && !state.onStreetcar)
    ? routes.filter(r => r.id === '509' || r.id === '510')
    : routes;
  if (!available.length) return;
  const idx = available.findIndex(r => r.id === streetcarPanel.routeId);
  const next = available[(idx + delta + available.length) % available.length];
  streetcarPanel.routeId = next.id;
  streetcarPanel.highlight = 0;
  buildStreetcarPanel();
}

function moveStreetcarHighlight(delta) {
  const rt = getActiveStreetcarRouteObj();
  const n = rt && rt.namedStops ? rt.namedStops.length : 0;
  if (!n) return;
  streetcarPanel.highlight = (streetcarPanel.highlight + delta + n) % n;
  buildStreetcarPanel();
}

function selectStreetcarStop(idxOrStopId, routeIdOverride) {
  const routes = getStreetcarRoutes();
  const rt = routeIdOverride
    ? (routes.find(r => r.id === routeIdOverride) || getActiveStreetcarRouteObj())
    : getActiveStreetcarRouteObj();
  if (!rt || !rt.namedStops || !rt.namedStops.length) return false;

  let stopIdx = -1;
  if (typeof idxOrStopId === 'number') {
    stopIdx = idxOrStopId;
  } else if (typeof idxOrStopId === 'string') {
    stopIdx = rt.namedStops.findIndex(s => s.id === idxOrStopId);
  }
  if (stopIdx < 0 || stopIdx >= rt.namedStops.length) return false;

  const targetStop = rt.namedStops[stopIdx];
  const wasAtUnionLoop = streetcarPanel.atUnionLoop || isAtUnionStreetcarLoop();
  const originStop = streetcarPanel.originStop;
  closeStreetcarPanel();

  let sc = (state.onStreetcar && streetcarController.activeCar) ? streetcarController.activeCar : null;
  let dispatchedNew = false;
  if (!sc || sc.route !== rt) {
    // Dispatch the nearest streetcar on the chosen route (moving a non-player car onto the boarding stop cleanly)
    const candidates = (traffic && Array.isArray(traffic.streetcars))
      ? traffic.streetcars.filter(c => c && c.route === rt)
      : [];
    if (!candidates.length) return false;

    let originD = null;
    if (originStop && originStop.routeId === rt.id) originD = originStop.d;
    else if (wasAtUnionLoop) {
      const uStop = rt.namedStops.find(s => s.isUnionLoop);
      if (uStop) originD = uStop.d;
    } else {
      const nearHere = findNearbyStreetcarStop(40.0);
      if (nearHere && nearHere.route === rt) originD = nearHere.stop.d;
      else {
        // Fallback: closest named stop to current player coords
        let bestS = rt.namedStops[0], bestDist = Infinity;
        rt.namedStops.forEach(s => {
          const d = Math.hypot(player.pos.x - s.x, player.pos.z - s.z);
          if (d < bestDist) { bestDist = d; bestS = s; }
        });
        originD = bestS.d;
      }
    }

    // If player clicked the exact stop they are already standing on
    if (originD !== null && Math.abs(targetStop.d - originD) < 8.0) {
      if (typeof showAnnouncement === 'function') {
        showAnnouncement(`📍 ALREADY AT ${targetStop.name.toUpperCase()}`, 2200);
      }
      return true;
    }

    candidates.sort((a, b) => Math.abs(a.d - originD) - Math.abs(b.d - originD));
    sc = candidates[0];
    if (state.onStreetcar && streetcarController.activeCar && streetcarController.activeCar !== sc) {
      // Detach cleanly from previous streetcar before transferring lines
      const prev = streetcarController.activeCar;
      prev.hasPlayer = false;
      prev.expressTargetD = null;
      if (prev.group) prev.group.visible = true;
      state.onStreetcar = false;
      streetcarController.activeCar = null;
    }
    sc.d = Math.max(rt.endLo, Math.min(rt.endHi, originD));
    dispatchedNew = true;
  }

  const prevDir = sc.dir;
  const wantDir = targetStop.d >= sc.d ? 1 : -1;
  if (traffic && traffic.setStreetcarDirection) traffic.setStreetcarDirection(sc, wantDir);
  else sc.dir = wantDir;
  if (dispatchedNew || prevDir !== sc.dir) {
    if (traffic && traffic.clearStreetcarZone) traffic.clearStreetcarZone(sc);
    else if (traffic && traffic.placeStreetcar) traffic.placeStreetcar(sc);
    sc.speed = 0;
  }
  sc.expressTargetD = Math.max(rt.endLo, Math.min(rt.endHi, targetStop.d));
  sc.servedD = -1e9;
  sc.mode = 'run';
  streetcarController.targetStop = targetStop;

  // Clear underground state cleanly upon boarding Queens Quay / Union Streetcar tunnel car
  state.isUnderground = false;
  syncSceneFog();

  if (!state.onStreetcar || streetcarController.activeCar !== sc) {
    boardStreetcar(sc);
  } else {
    if (traffic && traffic.placeStreetcar) traffic.placeStreetcar(sc);
    player.yaw = sc.vh + Math.PI;
    camera.rotation.y = player.yaw;
    streetcarController.lastHeading = sc.vh;
    if (city && city.streetcarInterior && city.streetcarInterior.updateRouteSign) {
      city.streetcarInterior.updateRouteSign(`${sc.sign} • NEXT: ${targetStop.name.toUpperCase()}`);
    }
  }
  if (typeof showAnnouncement === 'function') {
    showAnnouncement(`🚊 BOUND FOR ${targetStop.name.toUpperCase()} (${rt.name.toUpperCase()})`, 3200);
  }
  return true;
}

function reverseActiveStreetcar() {
  if (!state.onStreetcar || !streetcarController.activeCar) return false;
  const sc = streetcarController.activeCar;
  sc.expressTargetD = null;
  streetcarController.targetStop = null;
  const newDir = -sc.dir;
  if (traffic && traffic.setStreetcarDirection) traffic.setStreetcarDirection(sc, newDir);
  else sc.dir = newDir;
  if (traffic && traffic.placeStreetcar) traffic.placeStreetcar(sc);
  sc.servedD = -1e9;
  sc.mode = 'run';
  if (city && city.streetcarInterior && city.streetcarInterior.updateRouteSign) {
    city.streetcarInterior.updateRouteSign(sc.sign || '504 KING');
  }
  player.yaw = sc.vh + Math.PI;
  camera.rotation.y = player.yaw;
  streetcarController.lastHeading = sc.vh;
  if (traffic && traffic.ringGong) traffic.ringGong();
  if (typeof showAnnouncement === 'function') {
    showAnnouncement(`🔄 REVERSED DIRECTION: ${sc.sign}`, 2600);
  }
  return true;
}

function findNearbyStreetcar(maxDist) {
  if (!traffic || !Array.isArray(traffic.streetcars)) return null;
  const lim = maxDist || 10.5;
  let best = null, bestD = lim;
  for (let i = 0; i < traffic.streetcars.length; i++) {
    const sc = traffic.streetcars[i];
    if (!sc || sc.mode === 'hidden') continue;
    const d = Math.hypot(player.pos.x - sc.vx, player.pos.z - sc.vz);
    if (d < bestD) {
      bestD = d;
      best = sc;
    }
  }
  return best;
}

function boardStreetcar(sc) {
  const car = sc || findNearbyStreetcar(14.0);
  if (!car || state.onFerry || state.inElevator || state.onPlane || state.onTaxi) return false;

  if (streetcarController.activeCar && streetcarController.activeCar.group) {
    streetcarController.activeCar.hasPlayer = false;
    streetcarController.activeCar.expressTargetD = null;
    streetcarController.activeCar.group.visible = true;
  }
  streetcarController.activeCar = car;
  streetcarController.lastHeading = car.vh;
  streetcarController.announceTimer = 4.5;
  // Start on the streetcar's local interior grid (center aisle at localX=0, localZ=3.2m facing forward)
  streetcarController.localX = 0.0;
  streetcarController.localZ = 3.2;
  car.hasPlayer = true;
  car.boardGrace = 2.0;
  car.mode = 'run';
  if (car.group) car.group.visible = false;
  if (city && city.streetcarInterior && city.streetcarInterior.group) {
    const headerSign = streetcarController.targetStop
      ? `${car.sign || '504 KING'} • TO: ${streetcarController.targetStop.name.toUpperCase()}`
      : (car.sign || '504 KING');
    city.streetcarInterior.updateRouteSign(headerSign);
    city.streetcarInterior.group.position.set(car.vx, 0.05, car.vz);
    city.streetcarInterior.group.rotation.y = car.vh;
    city.streetcarInterior.group.visible = true;
  }
  state.onStreetcar = true;
  state.isUnderground = false;
  syncSceneFog();

  if (traffic && traffic.ringGong) traffic.ringGong();
  // Face forward along the streetcar aisle (camera forward at yaw is (-sin(yaw), -cos(yaw)))
  player.yaw = car.vh + Math.PI;
  player.pitch = -0.02;
  player.velocity.set(0, 0, 0);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
  updateStreetcarRide(0.0);
  return true;
}

function updateStreetcarRide(dt) {
  if (!state.onStreetcar || !streetcarController.activeCar) return;
  const sc = streetcarController.activeCar;
  if (sc.mode === 'hidden') {
    sc.mode = 'run';
  }
  // Auto-disembark cleanly when an express stop ride reaches its selected destination stop
  if (streetcarController.targetStop && sc.expressTargetD === null) {
    const arrivedStop = streetcarController.targetStop;
    streetcarController.targetStop = null;
    disembarkStreetcar(arrivedStop);
    return;
  }
  // Hide exterior solid box of the active car and show the full panoramic walkable interior cabin
  if (sc.group) sc.group.visible = false;
  if (city && city.streetcarInterior && city.streetcarInterior.group) {
    city.streetcarInterior.group.visible = true;
    city.streetcarInterior.group.position.set(sc.vx, 0.05, sc.vz);
    city.streetcarInterior.group.rotation.y = sc.vh;
  }

  let dHeading = sc.vh - streetcarController.lastHeading;
  while (dHeading > Math.PI) dHeading -= Math.PI * 2;
  while (dHeading < -Math.PI) dHeading += Math.PI * 2;
  player.yaw += dHeading;
  camera.rotation.y = player.yaw;
  streetcarController.lastHeading = sc.vh;

  // Walkable local interior coordinate grid (W/A/S/D moves player along the streetcar aisle & windows!)
  const scFwdX = Math.sin(sc.vh), scFwdZ = Math.cos(sc.vh);
  const scLeftX = Math.cos(sc.vh), scLeftZ = -Math.sin(sc.vh);
  const lookFwdX = -Math.sin(player.yaw), lookFwdZ = -Math.cos(player.yaw);
  const lookRightX = Math.cos(player.yaw), lookRightZ = -Math.sin(player.yaw);
  let moveX = 0, moveZ = 0;
  if (keys['KeyW'] || keys['ArrowUp']) { moveX += lookFwdX; moveZ += lookFwdZ; }
  if (keys['KeyS'] || keys['ArrowDown']) { moveX -= lookFwdX; moveZ -= lookFwdZ; }
  if (keys['KeyD']) { moveX += lookRightX; moveZ += lookRightZ; }
  if (keys['KeyA']) { moveX -= lookRightX; moveZ -= lookRightZ; }
  const moveLen = Math.hypot(moveX, moveZ);
  if (moveLen > 0.001 && dt > 0) {
    moveX /= moveLen;
    moveZ /= moveLen;
    const localVelZ = moveX * scFwdX + moveZ * scFwdZ;
    const localVelX = moveX * scLeftX + moveZ * scLeftZ;
    const walkSpd = 3.8;
    streetcarController.localX = Math.max(-0.52, Math.min(0.52, streetcarController.localX + localVelX * walkSpd * dt));
    streetcarController.localZ = Math.max(-12.0, Math.min(11.2, streetcarController.localZ + localVelZ * walkSpd * dt));
  }

  // Transform player's local interior coordinates (localX, localZ) onto the external world grid
  const wx = sc.vx + scLeftX * streetcarController.localX + scFwdX * streetcarController.localZ;
  const wz = sc.vz + scLeftZ * streetcarController.localX + scFwdZ * streetcarController.localZ;
  player.pos.set(wx, 0.05 + 0.38 + EYE_HEIGHT, wz);
  player.velocity.set(0, 0, 0);
}

function disembarkStreetcar(arrivedStop) {
  if (!state.onStreetcar) return false;
  const sc = streetcarController.activeCar;
  const targetStop = arrivedStop || streetcarController.targetStop;
  state.onStreetcar = false;
  streetcarController.activeCar = null;
  streetcarController.targetStop = null;
  if (city && city.streetcarInterior && city.streetcarInterior.group) {
    city.streetcarInterior.group.visible = false;
  }

  if (traffic && traffic.ringGong) traffic.ringGong();
  if (sc) {
    if (sc.group) sc.group.visible = true;
    sc.hasPlayer = false;
    sc.expressTargetD = null;
    sc.boardGrace = 3.0;
    sc.mode = 'dwell';
    sc.timer = 3.5;
    sc.speed = 0;

    // Arriving at Union Station Underground Loop transfers player seamlessly onto Union Underground Platform
    const ub = (city && city.subway && city.subway.unionStreetcarLoop) || (city && city.streetcarNetwork && city.streetcarNetwork.unionLoop);
    if (arrivedStop && arrivedStop.isUnionLoop && ub) {
      state.isUnderground = true;
      syncSceneFog();
      player.pos.set(ub.exitX, ub.y + EYE_HEIGHT, ub.exitZ);
      player.yaw = ub.exitYaw !== undefined ? ub.exitYaw : Math.PI;
      player.pitch = 0;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = player.yaw;
      camera.rotation.x = 0;
      if (traffic && traffic.setStreetcarDirection && sc.route) {
        sc.d = Math.max(sc.route.endLo + 20, sc.route.endHi - 12);
        traffic.setStreetcarDirection(sc, -1);
        if (traffic.placeStreetcar) traffic.placeStreetcar(sc);
      }
      player.velocity.set(0, 0, 0);
      player.isGrounded = true;
      if (typeof showAnnouncement === 'function') {
        showAnnouncement('🚊 UNION UNDERGROUND STREETCAR LOOP — WALK SOUTH TO LINE 1 SUBWAY!', 3600);
      }
      return true;
    }

    // Step out onto the right-hand sidewalk / boarding platform relative to streetcar travel direction
    const rx = -sc.fz, rz = sc.fx;
    let outX = sc.vx + rx * 4.2;
    let outZ = sc.vz + rz * 4.2;
    if (city && !city.canMoveTo(outX, outZ, 0.5, 0)) {
      outX = sc.vx - rx * 4.2;
      outZ = sc.vz - rz * 4.2;
      if (!city.canMoveTo(outX, outZ, 0.5, 0)) {
        outX = sc.vx;
        outZ = sc.vz;
      }
    }
    state.isUnderground = false;
    syncSceneFog();
    const floorY = (city && city.floorAt) ? city.floorAt(outX, outZ) : 0;
    player.pos.set(outX, floorY + EYE_HEIGHT, outZ);
    if (arrivedStop && typeof showAnnouncement === 'function') {
      showAnnouncement(`🚊 ARRIVED AT ${arrivedStop.name.toUpperCase()}`, 3000);
    }
  }
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  return true;
}

window.streetcarPanel = streetcarPanel;
window.findNearbyStreetcarStop = findNearbyStreetcarStop;
window.openStreetcarPanel = openStreetcarPanel;
window.closeStreetcarPanel = closeStreetcarPanel;
window.selectStreetcarStop = selectStreetcarStop;
window.reverseActiveStreetcar = reverseActiveStreetcar;
window.boardStreetcar = boardStreetcar;
window.updateStreetcarRide = updateStreetcarRide;
window.disembarkStreetcar = disembarkStreetcar;

// ============================================================================
// WALKABLE TTC LINE 1 TORONTO ROCKET SUBWAY INTERIOR & LOCAL GRID CONTROLLER
// ============================================================================

const subwayController = {
  localX: 0.0,
  localZ: 0.0,
  lastHeading: Math.PI
};

function boardSubwayTrainAtWorldPos(wx, wz, snapLook) {
  if (!city || !city.subway || !city.subway.state) return false;
  state.onSubway = true;
  state.isUnderground = true;
  syncSceneFog();
  const tState = city.subway.state;
  tState.hasPlayer = true;
  if (tState.isStopped && tState.stopTimer > 2.5) {
    tState.stopTimer = 2.5;
  }
  const h = tState.heading !== undefined ? tState.heading : Math.PI;
  subwayController.lastHeading = h;
  const rotY = h + Math.PI;
  const axisZX = Math.sin(rotY), axisZZ = Math.cos(rotY);
  const axisXX = Math.cos(rotY), axisXZ = -Math.sin(rotY);
  const dx = wx - tState.x;
  const dz = wz - tState.z;
  const rawLocalX = dx * axisXX + dz * axisXZ;
  const rawLocalZ = dx * axisZX + dz * axisZZ;
  subwayController.localX = snapLook ? 0.0 : Math.max(-1.05, Math.min(1.05, rawLocalX));
  subwayController.localZ = Math.max(-34.2, Math.min(34.2, rawLocalZ));
  if (snapLook) {
    player.yaw = subwayController.lastHeading + Math.PI;
    player.pitch = -0.02;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  }
  player.velocity.set(0, 0, 0);
  updateSubwayRide(0.0);
  return true;
}

function boardSubwayTrain() {
  return boardSubwayTrainAtWorldPos(player.pos.x, player.pos.z, true);
}

function checkAutoBoardSubway() {
  if (state.onSubway || player.pos.y >= -6.0 || !city || !city.subway || !city.subway.state) return false;
  const tState = city.subway.state;
  if (tState.isStopped && tState.doorsOpen &&
    Math.abs(player.pos.x - tState.x) <= 1.65 &&
    Math.abs(player.pos.z - tState.z) <= 35.0) {
    return boardSubwayTrainAtWorldPos(player.pos.x, player.pos.z, false);
  }
  return false;
}

function updateSubwayRide(dt) {
  if (!state.onSubway || !city || !city.subway) return;
  const tState = city.subway.state;
  tState.hasPlayer = true;
  const h = tState.heading !== undefined ? tState.heading : Math.PI;

  let dHeading = h - subwayController.lastHeading;
  while (dHeading > Math.PI) dHeading -= Math.PI * 2;
  while (dHeading < -Math.PI) dHeading += Math.PI * 2;
  player.yaw += dHeading;
  camera.rotation.y = player.yaw;
  subwayController.lastHeading = h;

  // Local axes of rocketTrain (which has rotation.y = h + Math.PI)
  const rotY = h + Math.PI;
  const axisZX = Math.sin(rotY), axisZZ = Math.cos(rotY);
  const axisXX = Math.cos(rotY), axisXZ = -Math.sin(rotY);

  // Walkable local interior coordinate grid across all 4 Open-Gangway Cars (localZ = -34.2..+34.2m)
  const lookFwdX = -Math.sin(player.yaw), lookFwdZ = -Math.cos(player.yaw);
  const lookRightX = Math.cos(player.yaw), lookRightZ = -Math.sin(player.yaw);
  let moveX = 0, moveZ = 0;
  if (keys['KeyW'] || keys['ArrowUp']) { moveX += lookFwdX; moveZ += lookFwdZ; }
  if (keys['KeyS'] || keys['ArrowDown']) { moveX -= lookFwdX; moveZ -= lookFwdZ; }
  if (keys['KeyD']) { moveX += lookRightX; moveZ += lookRightZ; }
  if (keys['KeyA']) { moveX -= lookRightX; moveZ -= lookRightZ; }
  const moveLen = Math.hypot(moveX, moveZ);
  const canStepOutToPlatform = !!(tState.isStopped && tState.doorsOpen);
  if (moveLen > 0.001 && dt > 0) {
    moveX /= moveLen;
    moveZ /= moveLen;
    const localVelZ = moveX * axisZX + moveZ * axisZZ;
    const localVelX = moveX * axisXX + moveZ * axisXZ;
    const walkSpd = 3.8;
    const maxLocalX = canStepOutToPlatform ? 1.75 : 1.12;
    subwayController.localX = Math.max(-1.12, Math.min(maxLocalX, subwayController.localX + localVelX * walkSpd * dt));
    subwayController.localZ = Math.max(-34.2, Math.min(34.2, subwayController.localZ + localVelZ * walkSpd * dt));
  } else if (!canStepOutToPlatform) {
    subwayController.localX = Math.max(-1.12, Math.min(1.12, subwayController.localX));
  }

  const wx = tState.x + axisXX * subwayController.localX + axisZX * subwayController.localZ;
  const wz = tState.z + axisXZ * subwayController.localX + axisZZ * subwayController.localZ;

  // Seamless walk-out onto the station platform when stopped with doors open
  if (canStepOutToPlatform && subwayController.localX > 1.48) {
    state.onSubway = false;
    tState.hasPlayer = false;
    tState.stopTimer = Math.max(tState.stopTimer, 6.0);
    player.pos.set(tState.x + 2.15, city.subway.platformY + EYE_HEIGHT, wz);
    player.velocity.set(0, 0, 0);
    player.isGrounded = true;
    return;
  }

  player.pos.set(wx, tState.y + 1.10 + EYE_HEIGHT, wz);
  player.velocity.set(0, 0, 0);
}

function disembarkSubwayTrain() {
  if (!state.onSubway) return false;
  state.onSubway = false;
  if (city && city.subway && city.subway.state) {
    city.subway.state.hasPlayer = false;
    city.subway.state.stopTimer = Math.max(city.subway.state.stopTimer, 6.0);
  }
  const curStop = (city && city.subway && city.subway.stations)
    ? (city.subway.stations[city.subway.state.currentStopIdx] || city.subway.stations[0])
    : { name: 'Station', x: 265, z: -140 };
  const exitZ = Math.max(curStop.z - 34.0, Math.min(curStop.z + 34.0, player.pos.z));
  player.pos.set(curStop.x, (city && city.subway) ? city.subway.platformY + EYE_HEIGHT : -14.0 + EYE_HEIGHT, exitZ);
  player.velocity.set(0, 0, 0);
  return true;
}

function teleportToRandomSubwayEntrance() {
  if (state.telescopeActive) exitTelescope();
  if (elevatorPanel && elevatorPanel.open) closeElevatorPanel();
  if (ferryPanel && ferryPanel.open) closeFerryPanel();
  if (taxiPanel && taxiPanel.open) closeTaxiPanel();
  if (streetcarPanel && streetcarPanel.open) closeStreetcarPanel();
  if (state.onTaxi) arriveTaxi();
  if (state.onFerry) state.onFerry = false;
  if (state.onPlane) landPorterFlight();
  if (state.onStreetcar) disembarkStreetcar();
  if (state.onSubway) disembarkSubwayTrain();

  const stations = (city && city.subway && Array.isArray(city.subway.stations)) ? city.subway.stations : [];
  if (stations.length === 0) return null;

  // Pick a random station (preferring a different one if already standing near one so repeated Shift+T cycles stations)
  let candidates = stations.filter(s => Math.hypot(player.pos.x - s.streetX, player.pos.z - s.streetZ) > 12);
  if (candidates.length === 0) candidates = stations;
  const st = candidates[Math.floor(Math.random() * candidates.length)];
  const stIdx = stations.indexOf(st);

  // Place player right at the street-level entrance doorway (s = -2.0m along the staircase axis),
  // facing directly down the open physical stairs into the subway station!
  const ux = (st.stair && st.stair.ux !== undefined) ? st.stair.ux : 0;
  const uz = (st.stair && st.stair.uz !== undefined) ? st.stair.uz : -1;
  const entX = st.streetX - ux * 2.0;
  const entZ = st.streetZ - uz * 2.0;
  const downStairsYaw = Math.atan2(ux, uz) + Math.PI;
  const stFloor = (city && city.floorAt) ? city.floorAt(entX, entZ, 0) : 0;
  player.pos.set(entX, stFloor + EYE_HEIGHT, entZ);
  player.yaw = downStairsYaw;
  player.pitch = -0.18;
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = downStairsYaw;
  camera.rotation.x = -0.18;
  state.onIsland = false;
  state.isUnderground = false;
  syncSceneFog();

  // Position the 6-car TTC Rocket train at this station platform with doors open so it's ready when you head downstairs
  if (city.subway.state && stIdx >= 0) {
    const tState = city.subway.state;
    tState.currentStopIdx = stIdx;
    tState.nextStopIdx = (stIdx + 1) % stations.length;
    tState.isStopped = true;
    tState.doorsOpen = true;
    tState.stopTimer = 9.0;
    tState.progress = 0;
    tState.x = st.x - 7.4;
    tState.z = st.z;
    tState.heading = Math.PI;
    if (city.subway.train) {
      city.subway.train.position.set(tState.x, tState.y, tState.z);
      city.subway.train.rotation.y = 0;
    }
  }
  if (typeof updateObservationDeck === 'function') updateObservationDeck(0);
  return st;
}

function populateSubwayCitizens() {
  if (!city || !city.subway) return;

  // 1. Platform Commuters across all 5 TTC Line 1 Subway Stations (3 per platform = 15 total)
  if (Array.isArray(city.subway.stations)) {
    city.subway.stations.forEach((st, sIdx) => {
      const spots = [
        { dx: -2.0, dz: -18.0, arch: (sIdx * 3 + 0) % CIVILIAN_ARCHETYPES.length },
        { dx: 1.6, dz: 4.0, arch: (sIdx * 3 + 1) % CIVILIAN_ARCHETYPES.length },
        { dx: -1.2, dz: 21.0, arch: (sIdx * 3 + 2) % CIVILIAN_ARCHETYPES.length }
      ];
      spots.forEach(sp => {
        const px = st.x + sp.dx;
        const pz = st.z + sp.dz;
        const already = enemies.some(e => !e.isDead && e.isSubwayCitizen && Math.hypot(e.rig.root.position.x - px, e.rig.root.position.z - pz) < 3.0);
        if (!already) {
          const cit = spawnEnemy(px, pz, 'civilian', sp.arch);
          if (cit) {
            cit.isSubwayCitizen = true;
            cit.subwayStationId = st.id;
            cit.platformY = city.subway.platformY;
            cit.rig.root.position.y = city.subway.platformY;
          }
        }
      });
    });
  }

  // 2. Train Passengers inside the Toronto Rocket Subway Cars (3 per car = 12 total passengers)
  if (Array.isArray(city.subway.cars) && subwayTrainPassengers.length === 0) {
    city.subway.cars.forEach((car, cIdx) => {
      // Commuter 1: Seated on crimson velvet bench (facing right)
      const seatLeft = create3DHumanFighter(0, 0, 'civilian', (cIdx * 2) % CIVILIAN_ARCHETYPES.length, { skipNameplate: true });
      seatLeft.root.position.set(-1.08, 0.95, -2.5);
      seatLeft.root.rotation.y = Math.PI / 2;
      seatLeft.leftLegPivot.rotation.x = -Math.PI / 2;
      seatLeft.leftCalfPivot.rotation.x = Math.PI / 2;
      seatLeft.rightLegPivot.rotation.x = -Math.PI / 2;
      seatLeft.rightCalfPivot.rotation.x = Math.PI / 2;
      seatLeft.pelvisGroup.position.set(0, 0.52, 0);
      seatLeft.torsoPivot.position.set(0, 0.52, 0);
      seatLeft.leftArmPivot.rotation.set(-0.2, 0, 0.15);
      seatLeft.rightArmPivot.rotation.set(-0.2, 0, -0.15);
      car.add(seatLeft.root);
      subwayTrainPassengers.push(seatLeft);

      // Commuter 2: Seated on priority blue bench (facing left)
      const seatRight = create3DHumanFighter(0, 0, 'civilian', (cIdx * 2 + 1) % CIVILIAN_ARCHETYPES.length, { skipNameplate: true });
      seatRight.root.position.set(1.08, 0.95, 2.5);
      seatRight.root.rotation.y = -Math.PI / 2;
      seatRight.leftLegPivot.rotation.x = -Math.PI / 2;
      seatRight.leftCalfPivot.rotation.x = Math.PI / 2;
      seatRight.rightLegPivot.rotation.x = -Math.PI / 2;
      seatRight.rightCalfPivot.rotation.x = Math.PI / 2;
      seatRight.pelvisGroup.position.set(0, 0.52, 0);
      seatRight.torsoPivot.position.set(0, 0.52, 0);
      seatRight.leftArmPivot.rotation.set(-0.2, 0, 0.15);
      seatRight.rightArmPivot.rotation.set(-0.2, 0, -0.15);
      car.add(seatRight.root);
      subwayTrainPassengers.push(seatRight);

      // Commuter 3: Standing holding central stanchion pole
      const standing = create3DHumanFighter(0, 0, 'civilian', (cIdx * 2 + 2) % CIVILIAN_ARCHETYPES.length, { skipNameplate: true });
      standing.root.position.set(0.24, 1.04, 0.0);
      standing.root.rotation.y = -Math.PI / 4;
      standing.rightArmPivot.rotation.set(-1.6, 0, 0.25);
      standing.rightForearmPivot.rotation.set(-0.5, 0, 0);
      car.add(standing.root);
      subwayTrainPassengers.push(standing);
    });
  }
}

window.populateSubwayCitizens = populateSubwayCitizens;
window.boardSubwayTrain = boardSubwayTrain;
window.updateSubwayRide = updateSubwayRide;
window.disembarkSubwayTrain = disembarkSubwayTrain;
window.teleportToRandomSubwayEntrance = teleportToRandomSubwayEntrance;

// ============================================================================
// CN TOWER GLASS ELEVATOR, 2-FLOOR OBSERVATION DECK & SKY SHOWDOWN SYSTEMS
// ============================================================================

const EYE_HEIGHT = 1.7;

const elevatorController = {
  cabY: 0.15,
  startY: 0.15,
  targetY: 0.15,
  fromStop: 0,
  targetStop: 0,
  isMoving: false,
  direction: 0,
  progress: 0,
  duration: 5.5,
  doorProgress: 1.0, // 0 = closed, 1 = open
  state: 'ground',
  humTimer: 0
};

// Floor-select panel state
const elevatorPanel = { open: false, highlight: 0 };

function elevatorStops() {
  return (city && city.cnElevator && city.cnElevator.stops) || [];
}

// Which stop the player is standing at, by feet height
function currentStopIndex() {
  const feet = player.pos.y - EYE_HEIGHT;
  const stops = elevatorStops();
  let best = 0, bestD = Infinity;
  stops.forEach((s, i) => {
    const d = Math.abs(feet - s.feet);
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}

function buildElevatorPanel() {
  const list = document.getElementById('elevator-floor-list');
  if (!list) return;
  const stops = elevatorStops();
  const here = currentStopIndex();
  list.innerHTML = '';
  // Top floor first, like a real elevator panel
  for (let i = stops.length - 1; i >= 0; i--) {
    const s = stops[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'elev-floor-btn' + (i === here ? ' is-here' : '') + (i === elevatorPanel.highlight ? ' is-highlight' : '');
    btn.dataset.stop = String(i);
    btn.innerHTML =
      `<span class="elev-floor-key">${i + 1}</span>` +
      `<span class="elev-floor-text"><span class="elev-floor-label">${s.label}</span>` +
      `<span class="elev-floor-name">${s.name}</span>` +
      `<span class="elev-floor-sub">${i === here ? 'You are here' : s.sub}</span></span>`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      selectElevatorFloor(i);
    });
    list.appendChild(btn);
  }
}

function openElevatorPanel() {
  if (state.inElevator || !city || !city.cnElevator) return;
  const here = currentStopIndex();
  const n = elevatorStops().length;
  // Pre-select the most likely trip: ground -> Level 1, anywhere up top -> ground
  elevatorPanel.highlight = here === 0 ? 1 : 0;
  if (elevatorPanel.highlight >= n) elevatorPanel.highlight = 0;
  elevatorPanel.open = true;
  buildElevatorPanel();
  const el = document.getElementById('elevator-panel');
  if (el) el.classList.remove('hidden');
  audio.playElevatorDing();

  // Free mouse cursor from pointer lock so player can easily move mouse and click floor buttons!
  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
}

function closeElevatorPanel() {
  if (!elevatorPanel.open) return;
  elevatorPanel.open = false;
  const el = document.getElementById('elevator-panel');
  if (el) el.classList.add('hidden');

  // Re-acquire pointer lock if playing in mouse-look mode and not paused
  if (state.inGame && !state.freeMouseMode && !state.isPaused && !state.isDead && !state.inElevator) {
    requestSafePointerLock(container);
  }
}

function moveElevatorHighlight(delta) {
  const n = elevatorStops().length;
  if (!n) return;
  elevatorPanel.highlight = (elevatorPanel.highlight + delta + n) % n;
  buildElevatorPanel();
}

function selectElevatorFloor(idx) {
  const stops = elevatorStops();
  if (idx < 0 || idx >= stops.length) return;
  closeElevatorPanel();
  if (idx === currentStopIndex()) {
    return;
  }
  startElevatorRide(idx);
}

window.openElevatorPanel = openElevatorPanel;
window.closeElevatorPanel = closeElevatorPanel;
window.selectElevatorFloor = selectElevatorFloor;

function startElevatorRide(targetIdx) {
  if (elevatorController.isMoving || !city || !city.cnElevator) return;
  const stops = elevatorStops();
  const from = currentStopIndex();
  const target = stops[targetIdx];
  if (!target) return;

  // The cab comes to the player's floor first (doors are shut, so this is instant)
  elevatorController.cabY = stops[from].y;
  elevatorController.fromStop = from;
  elevatorController.targetStop = targetIdx;
  elevatorController.startY = elevatorController.cabY;
  elevatorController.targetY = target.y;
  elevatorController.direction = target.y > elevatorController.cabY ? 1 : -1;
  elevatorController.isMoving = true;
  elevatorController.progress = 0;
  elevatorController.doorProgress = 0;
  const dist = Math.abs(target.y - elevatorController.startY);
  elevatorController.duration = Math.max(2.5, Math.min(8.5, dist / 42.0));
  state.inElevator = true;
  if (state.telescopeActive) exitTelescope();

  audio.playElevatorDing();

  city.cnElevator.cab.position.y = elevatorController.cabY;
  player.pos.set(city.cnElevator.pos.x, elevatorController.cabY + EYE_HEIGHT, city.cnElevator.pos.z);
  player.velocity.set(0, 0, 0);

  const verb = elevatorController.direction > 0 ? 'ASCENDING' : 'DESCENDING';
  const elevHud = document.getElementById('elevator-hud');
  if (elevHud) {
    elevHud.classList.remove('hidden');
    const levelName = document.getElementById('elev-level-name');
    if (levelName) levelName.innerText = `${verb} TO ${target.label} • ${target.name}`;
  }
}

function updateElevator(dt) {
  if (!city || !city.cnElevator) return;
  const elevCab = city.cnElevator.cab;
  const doors = city.cnElevator.doors;

  if (elevatorController.isMoving) {
    elevatorController.progress += dt / elevatorController.duration;
    const t = Math.max(0, Math.min(1, elevatorController.progress));
    const smoothT = t * t * (3 - 2 * t);
    const startY = elevatorController.startY;
    elevatorController.cabY = startY + (elevatorController.targetY - startY) * smoothT;

    elevatorController.humTimer += dt;
    if (elevatorController.humTimer > 0.45) {
      elevatorController.humTimer = 0;
      audio.playElevatorHum(0.8 + smoothT * 0.5);
    }

    elevCab.position.y = elevatorController.cabY;
    player.pos.set(city.cnElevator.pos.x, elevatorController.cabY + EYE_HEIGHT, city.cnElevator.pos.z);
    player.velocity.set(0, 0, 0);

    if (doors && doors.length === 2) {
      doors[0].position.z = -0.7;
      doors[1].position.z = 0.7;
    }

    const fogProg = Math.max(0, Math.min(1, (elevatorController.cabY - 2.0) / 340.0));
    const baseFog = getMainlandFogDensity();
    if (scene.fog) scene.fog.density = baseFog + (0.00055 - baseFog) * fogProg;

    const altVal = document.getElementById('elev-alt-val');
    if (altVal) altVal.innerText = `${Math.round(elevatorController.cabY)} m`;
    const gaugeFill = document.getElementById('elev-gauge-fill');
    if (gaugeFill) gaugeFill.style.width = `${Math.round((elevatorController.cabY / 354.0) * 100)}%`;

    if (elevatorController.progress >= 1.0) arriveElevator();
  } else if (doors && doors.length === 2) {
    doors[0].position.z = -1.5;
    doors[1].position.z = 1.5;
  }
}

function arriveElevator() {
  const elevCab = city.cnElevator.cab;
  const doors = city.cnElevator.doors;
  const idx = elevatorController.targetStop;
  const stop = elevatorStops()[idx];

  elevatorController.isMoving = false;
  elevatorController.cabY = elevatorController.targetY;
  elevCab.position.y = elevatorController.cabY;
  state.inElevator = false;
  audio.playElevatorArrival();
  if (doors && doors.length === 2) {
    doors[0].position.z = -1.5;
    doors[1].position.z = 1.5;
  }
  const elevHud = document.getElementById('elevator-hud');
  if (elevHud) elevHud.classList.add('hidden');

  // Step out through the doors onto solid floor, facing away from the cab
  const exit = city.cnElevator.exitFor(idx);
  player.pos.set(exit.x, exit.feet + EYE_HEIGHT, exit.z);
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  player.yaw = exit.yaw;
  player.pitch = 0;

  elevatorController.state = stop.id;
  state.onObservationDeck = idx > 0;
  state.deckFloor = Math.max(1, idx);
  if (idx === 0) syncSceneFog();
}

// Kept for older callers: floor under (x, z) given EYE height
function getDeckFloorY(x, z, eyeY) {
  if (city && city.floorAt) return city.floorAt(x, z, eyeY - EYE_HEIGHT);
  return 342.0;
}

let activeDeckAction = null;
const _deckDomCache = {
  inited: false, promptEl: null, actionText: null, actionKey: null, glassFloorEl: null,
  lastKey: '', lastText: '', hidden: true, glassHidden: true
};

function initDeckDomCache() {
  if (_deckDomCache.inited) return;
  _deckDomCache.inited = true;
  _deckDomCache.promptEl = document.getElementById('deck-action-prompt');
  _deckDomCache.actionText = document.getElementById('deck-action-text');
  _deckDomCache.actionKey = document.getElementById('deck-action-key');
  _deckDomCache.glassFloorEl = document.getElementById('glass-floor-indicator');
}

function setDeckPrompt(key, text) {
  initDeckDomCache();
  const c = _deckDomCache;
  if (c.promptEl && c.actionText && c.actionKey) {
    if (c.lastKey !== key) { c.lastKey = key; c.actionKey.innerText = key; }
    if (c.lastText !== text) { c.lastText = text; c.actionText.innerText = text; }
    if (c.hidden || c.promptEl.classList.contains('hidden')) {
      c.hidden = false;
      c.promptEl.classList.remove('hidden');
    }
  }
}

function hideDeckPrompt() {
  initDeckDomCache();
  const c = _deckDomCache;
  if (c.promptEl && (!c.hidden || !c.promptEl.classList.contains('hidden'))) {
    c.hidden = true;
    c.promptEl.classList.add('hidden');
  }
}

function hideGlassFloorIndicator() {
  initDeckDomCache();
  const c = _deckDomCache;
  if (c.glassFloorEl && (!c.glassHidden || !c.glassFloorEl.classList.contains('hidden'))) {
    c.glassHidden = true;
    c.glassFloorEl.classList.add('hidden');
  }
}

function updateObservationDeck(dt) {
  if (!city) return;
  activeDeckAction = null;

  if (state.inElevator || state.onFerry || state.onTaxi || state.onCneRace) {
    hideDeckPrompt();
    closeElevatorPanel();
    closeFerryPanel();
    closeTaxiPanel();
    closeStreetcarPanel();
    return;
  }

  if (state.onPlane) {
    activeDeckAction = 'land_porter_flight';
    const modeLabel = porterFlightController.viewMode === 'cockpit' ? 'COCKPIT' : (porterFlightController.viewMode === 'chase' ? 'CHASE' : 'WINDOW');
    setDeckPrompt('[E] LAND • [V] VIEW • [C] PILOT', `PORTER Q400 (${modeLabel})`);
    return;
  }

  if (state.onStreetcar) {
    activeDeckAction = 'disembark_streetcar';
    const destHint = streetcarController.targetStop ? ` → ${streetcarController.targetStop.name.toUpperCase()}` : '';
    setDeckPrompt('[E] DISEMBARK • [G] PICK STOP • [R] REVERSE', `STREETCAR${destHint}`);
    return;
  }

  const feet = player.pos.y - EYE_HEIGHT;

  // CNE F1 Street Grand Prix Race Director & Start/Finish Gantry at Princes' Gates
  if (window.cneRace && window.cneRace.checkPrompt && window.cneRace.checkPrompt(player.pos, feet)) {
    activeDeckAction = 'start_cne_race';
    setDeckPrompt('[E]', '🏁 START CNE F1 STREET GRAND PRIX!');
    return;
  }

  // Billy Bishop Airport Porter Dash 8-400 (Q400) Boarding (Terminal Gate / Apron / Runway 08)
  if (feet < 15 && player.pos.y > -6.0) {
    const dPorterGate = Math.hypot(player.pos.x - (-1060), player.pos.z - 948);
    const dPorterApron = Math.hypot(player.pos.x - (-1094), player.pos.z - 998);
    const dPorterRwy = Math.hypot(player.pos.x - (-1360), player.pos.z - 1030);
    if (dPorterGate < 26 || dPorterApron < 24 || dPorterRwy < 26) {
      activeDeckAction = 'board_porter_flight';
      setDeckPrompt('[E]', 'BOARD PORTER Q400 FLIGHT');
      return;
    }

    // Rideable TTC Flexity Outlook Streetcars (504 King, 509 Harbourfront-CNE, 510 Spadina)
    const nearSc = findNearbyStreetcar(8.5);
    if (nearSc) {
      activeDeckAction = { type: 'board_streetcar', sc: nearSc };
      setDeckPrompt('[E] BOARD STREETCAR • [G] PICK STOP', nearSc.sign || '504 KING');
      return;
    }

    // Queens Quay & Bay Off-Street Union Streetcar Tunnel Portal (walk straight in or press [E]!)
    const qqPortal = city && city.streetcarNetwork && city.streetcarNetwork.portal;
    const uBayLoop = (city && city.subway && city.subway.unionStreetcarLoop) || (city && city.streetcarNetwork && city.streetcarNetwork.unionLoop);
    if (qqPortal && uBayLoop && qqPortal.deepX !== undefined) {
      const dDeep = Math.hypot(player.pos.x - qqPortal.deepX, player.pos.z - qqPortal.deepZ);
      const dMouth = Math.hypot(player.pos.x - qqPortal.entranceX, player.pos.z - qqPortal.entranceZ);
      if (dDeep < 4.2 && dt > 0) {
        enterUnionPortalTunnel();
        return;
      }
      if (dDeep < 10.5 || dMouth < 5.5) {
        activeDeckAction = 'enter_union_portal';
        setDeckPrompt('[E]', 'ENTER UNION STATION STREETCAR TUNNEL (WALK IN)');
        return;
      }
    }

    // Named TTC Streetcar Stop Pylons & Terminal Loops (clickable stop selector)
    const nearScStop = findNearbyStreetcarStop(11.5);
    if (nearScStop && nearScStop.stop) {
      activeDeckAction = { type: 'open_streetcar_panel', routeId: nearScStop.route.id, stop: nearScStop.stop };
      setDeckPrompt('[E]', `PICK STREETCAR STOP (${nearScStop.route.id} LINE • ${nearScStop.stop.name.toUpperCase()})`);
      return;
    }
    if (streetcarPanel.open && !isAtUnionStreetcarLoop() && !findNearbyStreetcar(18.0) && !findNearbyStreetcarStop(15.0)) {
      closeStreetcarPanel();
    }

    // Organic Street-Hailing for Roaming Beck Taxis (only when you actually spot a cab passing nearby!)
    const nearTaxiStand = findNearbyTaxiStand(20.0);
    if (nearTaxiStand) {
      activeDeckAction = { type: 'hail_beck_taxi', stand: nearTaxiStand };
      setDeckPrompt('[E]', `🚕 HAIL PASSING BECK TAXI!`);
      return;
    }
    if (taxiPanel.open && !findNearbyTaxiStand(26.0)) {
      closeTaxiPanel();
    }

    // Easter Egg 1: Speakers Corner Booth at 299 Queen St W (MuchMusic HQ)
    const dSpeakers = Math.hypot(player.pos.x - (-558), player.pos.z - (-602));
    if (dSpeakers < 8.5) {
      activeDeckAction = 'speakers_corner';
      setDeckPrompt('[E]', 'SPEAKERS CORNER BOOTH ($1)');
      return;
    }

    // Easter Egg 2: John Street Roundhouse Steam Whistle & Locomotive Turntable
    if (city.landmarks && city.landmarks.roundhouse) {
      const dRoundhouse = Math.hypot(player.pos.x - city.landmarks.roundhouse[0], player.pos.z - city.landmarks.roundhouse[1]);
      if (dRoundhouse < 18.0) {
        activeDeckAction = 'roundhouse_whistle';
        setDeckPrompt('[E]', 'STEAM WHISTLE & TURNTABLE');
        return;
      }
    }

    // Easter Egg 3: Rogers Centre Retractable Dome & Blue Jays Home Run Horn
    const dRogers = Math.hypot(player.pos.x - (-485), player.pos.z - 235);
    if (dRogers < 18.0) {
      activeDeckAction = 'rogers_dome_toggle';
      setDeckPrompt('[E]', 'ROGERS CENTRE RETRACTABLE ROOF');
      return;
    }

    // Easter Egg 4: Berczy Park Claude Cormier Dog Fountain & Sculpted Cat
    const dBerczy = Math.hypot(player.pos.x - 642, player.pos.z - (-428));
    if (dBerczy < 8.5) {
      activeDeckAction = 'berczy_dog_fountain';
      setDeckPrompt('[E]', 'TOSS COIN IN DOG FOUNTAIN');
      return;
    }

    // Easter Egg 5: St. Lawrence Market Carousel Bakery Peameal Bacon
    const dStLawrence = Math.hypot(player.pos.x - 840, player.pos.z - (-455));
    if (dStLawrence < 9.5) {
      activeDeckAction = 'st_lawrence_peameal';
      setDeckPrompt('[E]', 'CAROUSEL BAKERY PEAMEAL BACON');
      return;
    }

    // Easter Egg 6: 1808 Gibraltar Point Lighthouse & Keeper Radelmüller's Ghost (Ground Door)
    const dLhDoor = Math.hypot(player.pos.x - (-480), player.pos.z - 1515.7);
    if (dLhDoor < 4.2) {
      activeDeckAction = 'climb_lighthouse';
      setDeckPrompt('[E]', 'CLIMB 1808 LIGHTHOUSE');
      return;
    }

    // TTC Line 1 Subway Street Entrances (Union Front St & Concourse, King, Queen, Osgoode, St. Andrew)
    if (city && city.subway && city.subway.stations) {
      for (const st of city.subway.stations) {
        const ents = (st.entrances && st.entrances.length) ? st.entrances : [{ id: 'main', label: st.name, streetX: st.streetX, streetZ: st.streetZ, portalX: st.portalX, portalZ: st.portalZ }];
        for (let ei = 0; ei < ents.length; ei++) {
          const ent = ents[ei];
          const dSub = Math.hypot(player.pos.x - ent.streetX, player.pos.z - ent.streetZ);
          if (dSub < 6.5) {
            activeDeckAction = ei === 0 ? ('enter_subway_' + st.id) : ('enter_subway_' + st.id + ':' + ei);
            const suffix = ent.id === 'front' ? ' (FRONT ST)' : '';
            setDeckPrompt('[E]', 'ENTER ' + st.name.toUpperCase() + ' SUBWAY' + suffix);
            return;
          }
        }
      }
    }
  }

  // Underground Subway Platform, Streetcar Loop Transfer & Train Interactions (y < -6.0m)
  if (player.pos.y < -6.0 && city && city.subway && city.subway.stations) {
    if (state.onSubway) {
      activeDeckAction = 'disembark_subway_train';
      const curStop = city.subway.stations[city.subway.state.currentStopIdx] || city.subway.stations[0];
      setDeckPrompt('[E]', 'EXIT TRAIN (' + curStop.name.toUpperCase() + ')');
      return;
    }
    const tState = city.subway.state;
    // Check Union Front St stair doorway explicitly before streetcar loop bay overlap
    for (const st of city.subway.stations) {
      const ents = (st.entrances && st.entrances.length) ? st.entrances : [{ id: 'main', label: st.name, streetX: st.streetX, streetZ: st.streetZ, portalX: st.portalX, portalZ: st.portalZ }];
      for (let ei = 0; ei < ents.length; ei++) {
        const ent = ents[ei];
        if (ent.id !== 'front') continue;
        const dFrontExit = Math.hypot(player.pos.x - 270.5, player.pos.z - ent.portalZ);
        if (dFrontExit < 3.6) {
          activeDeckAction = ei === 0 ? ('exit_subway_' + st.id) : ('exit_subway_' + st.id + ':' + ei);
          setDeckPrompt('[E]', 'EXIT TO FRONT ST (' + st.name.toUpperCase() + ')');
          return;
        }
      }
    }
    const ubSouth = (city && city.subway && city.subway.unionStreetcarLoop) || (city && city.streetcarNetwork && city.streetcarNetwork.unionLoop);
    if (ubSouth && Math.hypot(player.pos.x - ubSouth.x, player.pos.z - ubSouth.minZ) < 4.2) {
      activeDeckAction = 'exit_union_portal';
      setDeckPrompt('[E]', 'EXIT TUNNEL TO QUEENS QUAY & BAY');
      return;
    }
    if (isAtUnionStreetcarLoop()) {
      activeDeckAction = { type: 'open_streetcar_panel', atUnionLoop: true, routeId: '509' };
      setDeckPrompt('[E]', 'UNION STREETCAR LOOP • PICK STREETCAR STOP (509 CNE / 510 SPADINA)');
      return;
    }
    if (streetcarPanel.open && !findNearbyStreetcarStop(20.0)) {
      closeStreetcarPanel();
    }
    for (const st of city.subway.stations) {
      const ents = (st.entrances && st.entrances.length) ? st.entrances : [{ id: 'main', label: st.name, streetX: st.streetX, streetZ: st.streetZ, portalX: st.portalX, portalZ: st.portalZ }];
      for (let ei = 0; ei < ents.length; ei++) {
        const ent = ents[ei];
        const exitX = ent.portalX !== undefined ? ent.portalX : st.x;
        const exitZ = ent.portalZ !== undefined ? ent.portalZ : (st.z + 32);
        const dExit = ei === 0
          ? Math.min(Math.hypot(player.pos.x - exitX, player.pos.z - exitZ), Math.hypot(player.pos.x - st.x, player.pos.z - (st.z + 32)))
          : Math.hypot(player.pos.x - exitX, player.pos.z - exitZ);
        if (dExit < 7.5 && Math.abs(player.pos.x - tState.x) > 3.5) {
          activeDeckAction = ei === 0 ? ('exit_subway_' + st.id) : ('exit_subway_' + st.id + ':' + ei);
          const exitLabel = ent.id === 'front' ? 'EXIT TO FRONT ST (' : 'EXIT TO STREET (';
          setDeckPrompt('[E]', exitLabel + st.name.toUpperCase() + ')');
          return;
        }
      }
    }
    if (tState.isStopped && tState.doorsOpen &&
      Math.abs(player.pos.x - tState.x) < 12.5 &&
      Math.abs(player.pos.z - tState.z) < 35.0) {
      activeDeckAction = 'board_subway_train';
      setDeckPrompt('[E]', 'BOARD LINE 1 SUBWAY');
      return;
    }
    for (const st of city.subway.stations) {
      const exitX = st.portalX !== undefined ? st.portalX : st.x;
      const exitZ = st.portalZ !== undefined ? st.portalZ : (st.z + 32);
      const dExit = Math.min(
        Math.hypot(player.pos.x - exitX, player.pos.z - exitZ),
        Math.hypot(player.pos.x - st.x, player.pos.z - (st.z + 32))
      );
      if (dExit < 8.5) {
        activeDeckAction = 'exit_subway_' + st.id;
        setDeckPrompt('[E]', 'EXIT TO STREET (' + st.name.toUpperCase() + ')');
        return;
      }
    }
  }

  // Toronto Island Ferry Docks (Jack Layton Terminal, Centre, Hanlan's, Ward's & Billy Bishop Airport Ferry)
  if (feet < 15) {
    const dMainDock = Math.hypot(player.pos.x - 712, player.pos.z - 318);
    const inMainDock = dMainDock < 22 || (player.pos.x >= 695 && player.pos.x <= 738 && player.pos.z >= 295 && player.pos.z <= 348);
    if (inMainDock) {
      activeDeckAction = 'ferry_to_island';
      setDeckPrompt('[E]', 'ISLAND FERRY TERMINAL');
      return;
    }
    const dArchDock = Math.hypot(player.pos.x - 0, player.pos.z - 1200);
    const inArchDock = dArchDock < 28 || (Math.abs(player.pos.x) <= 20 && player.pos.z >= 1160 && player.pos.z <= 1230);
    const dIslandDock = Math.hypot(player.pos.x - 180, player.pos.z - 1085);
    const inIslandDock = inArchDock || dIslandDock < 22 || (player.pos.x >= 165 && player.pos.x <= 195 && player.pos.z >= 1060 && player.pos.z <= 1095);
    if (inIslandDock) {
      activeDeckAction = 'ferry_to_mainland';
      setDeckPrompt('[E]', 'CENTRE ISLAND FERRY DOCK');
      return;
    }
    const dHanlansDock = Math.hypot(player.pos.x - (-720), player.pos.z - 1090);
    const inHanlansDock = dHanlansDock < 28 || (player.pos.x >= -745 && player.pos.x <= -695 && player.pos.z >= 1055 && player.pos.z <= 1125);
    if (inHanlansDock) {
      activeDeckAction = 'ferry_from_hanlans';
      setDeckPrompt('[E]', 'HANLAN\'S POINT FERRY DOCK');
      return;
    }
    const dWardsDock = Math.hypot(player.pos.x - 1140, player.pos.z - 1180);
    const inWardsDock = dWardsDock < 28 || (player.pos.x >= 1115 && player.pos.x <= 1165 && player.pos.z >= 1145 && player.pos.z <= 1215);
    if (inWardsDock) {
      activeDeckAction = 'ferry_from_wards';
      setDeckPrompt('[E]', 'WARD\'S ISLAND FERRY DOCK');
      return;
    }
    // Billy Bishop Airport Ferry (Western Gap Channel: Bathurst Quay <-> Island Airport)
    const dAirportMain = Math.hypot(player.pos.x - (-1060), player.pos.z - 702);
    const inAirportMain = dAirportMain < 24 || (player.pos.x >= -1076 && player.pos.x <= -1044 && player.pos.z >= 668 && player.pos.z <= 718);
    if (inAirportMain) {
      activeDeckAction = 'airport_ferry_to_island';
      setDeckPrompt('[E]', 'AIRPORT FERRY TO ISLAND');
      return;
    }
    const dAirportIsland = Math.hypot(player.pos.x - (-1060), player.pos.z - 870);
    const inAirportIsland = dAirportIsland < 24 || (player.pos.x >= -1076 && player.pos.x <= -1044 && player.pos.z >= 848 && player.pos.z <= 900);
    if (inAirportIsland) {
      activeDeckAction = 'airport_ferry_to_mainland';
      setDeckPrompt('[E]', 'AIRPORT FERRY TO MAINLAND');
      return;
    }
    if (ferryPanel.open && dMainDock > 32 && dArchDock > 34 && dHanlansDock > 34 && dWardsDock > 34) {
      closeFerryPanel();
    }
  }

  // Gibraltar Point Lighthouse Catwalk Gallery (Catwalk at y = 25.2m)
  if (feet > 20.0 && feet < 32.0) {
    const dLhCatwalk = Math.hypot(player.pos.x - (-480), player.pos.z - 1520);
    if (dLhCatwalk < 4.8) {
      activeDeckAction = 'descend_lighthouse';
      setDeckPrompt('[E]', 'DESCEND LIGHTHOUSE');
      return;
    }
  }

  if (!city.cnElevator) return;
  const elevPos = city.cnElevator.pos;
  const dElev = Math.hypot(player.pos.x - elevPos.x, player.pos.z - elevPos.z);
  const elevCallR = (elevPos.shaftR || 2.35) + 1.9;

  // Ground: the cab doors or the pavilion entrance
  if (feet < 20) {
    const dPav = Math.hypot(player.pos.x - city.cnElevator.entrancePavilion.doorX, player.pos.z - city.cnElevator.entrancePavilion.doorZ);
    if (dElev < elevCallR || dPav < 4.5) {
      activeDeckAction = 'elevator';
      setDeckPrompt('[E]', 'CN TOWER ELEVATOR');
      return;
    }
    // Only auto-close if player has walked well away from the elevator entrance (> 8m)
    if (dElev > 8.0 && dPav > 8.0) {
      closeElevatorPanel();
    }
  }

  if (feet > 200) {
    state.onObservationDeck = true;
    state.deckFloor = feet > 356.0 ? 4 : (feet > 351.0 ? 3 : (feet > 345.0 ? 2 : 1));

    hideGlassFloorIndicator();

    if (state.deckFloor === 4) {
      const ewDoor = city.cnElevator.exitFor ? city.cnElevator.exitFor(4) : null;
      const dEwDoor = ewDoor ? Math.hypot(player.pos.x - ewDoor.x, player.pos.z - ewDoor.z) : dElev;
      if (dEwDoor < 4.5) {
        activeDeckAction = 'elevator';
        setDeckPrompt('[E]', 'CN TOWER ELEVATOR (ENTER)');
        return;
      }
      if (dEwDoor > 8.0) closeElevatorPanel();
      hideDeckPrompt();
      return;
    }

    if (dElev < elevCallR && [342, 348, 354].some(y => Math.abs(feet - y) < 0.8)) {
      activeDeckAction = 'elevator';
      setDeckPrompt('[E]', 'CN TOWER ELEVATOR');
      return;
    }
    // Only auto-close if player has walked away (> 8m)
    if (dElev > 8.0) {
      closeElevatorPanel();
    }

    if (state.deckFloor === 2 && city.cnElevator.viewfinders && !state.telescopeActive) {
      for (let i = 0; i < city.cnElevator.viewfinders.length; i++) {
        const vf = city.cnElevator.viewfinders[i];
        const dVf = Math.hypot(player.pos.x - vf.worldX, player.pos.z - vf.worldZ);
        if (dVf < 2.5) {
          activeDeckAction = { type: 'telescope', vf };
          setDeckPrompt('[E]', `TELESCOPE: ${vf.name}`);
          return;
        }
      }
    }

    if (state.deckFloor === 2 && !state.skyShowdownActive && city.cnElevator.terminal) {
      const term = city.cnElevator.terminal;
      const dTerm = Math.hypot(player.pos.x - term.x, player.pos.z - term.z);
      if (dTerm < 2.6) {
        activeDeckAction = 'start_showdown';
        setDeckPrompt('[G]', 'SKY SHOWDOWN');
        return;
      }
    }
  } else {
    state.onObservationDeck = false;
    hideGlassFloorIndicator();
  }

  hideDeckPrompt();
}

function enterUnionPortalTunnel() {
  const ub = (city && city.subway && city.subway.unionStreetcarLoop) || (city && city.streetcarNetwork && city.streetcarNetwork.unionLoop);
  if (!ub) return false;
  if (streetcarPanel.open) closeStreetcarPanel();
  player.pos.set(ub.x + 1.5, ub.y + EYE_HEIGHT, ub.exitZ + 2.0);
  player.velocity.set(0, 0, 0);
  player.yaw = 0; // facing north toward the Line 1 Union Subway corridor!
  player.pitch = 0;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = 0;
  state.isUnderground = true;
  syncSceneFog();
  if (audio && audio.playPrestoChime) audio.playPrestoChime();
  else if (audio && audio.playPickup) audio.playPickup();
  if (typeof showAnnouncement === 'function') {
    showAnnouncement('🚊 UNION UNDERGROUND STREETCAR LOOP · WALK NORTH FOR LINE 1 SUBWAY', 2600);
  }
  return true;
}

function handleDeckAction() {
  if (!activeDeckAction) return false;
  if (activeDeckAction === 'start_cne_race' && window.cneRace) {
    window.cneRace.startRace();
    return true;
  }
  if (
    activeDeckAction === 'ferry_to_island' ||
    activeDeckAction === 'ferry_to_mainland' ||
    activeDeckAction === 'ferry_from_hanlans' ||
    activeDeckAction === 'ferry_from_wards'
  ) {
    if (ferryPanel.open) closeFerryPanel();
    else openFerryPanel();
    return true;
  }
  if (activeDeckAction === 'airport_ferry_to_island') {
    startFerryRide('airport_to_island');
    return true;
  }
  if (activeDeckAction === 'airport_ferry_to_mainland') {
    startFerryRide('airport_to_mainland');
    return true;
  }
  if (activeDeckAction === 'board_porter_flight') {
    startPorterFlight('window');
    return true;
  }
  if (activeDeckAction === 'land_porter_flight') {
    landPorterFlight();
    return true;
  }
  if (activeDeckAction && activeDeckAction.type === 'board_streetcar') {
    boardStreetcar(activeDeckAction.sc);
    return true;
  }
  if (activeDeckAction === 'enter_union_portal') {
    return enterUnionPortalTunnel();
  }
  if (activeDeckAction === 'exit_union_portal') {
    const qqPortal = city && city.streetcarNetwork && city.streetcarNetwork.portal;
    if (qqPortal && qqPortal.entranceX !== undefined) {
      const fx = qqPortal.fx || 0, fz = qqPortal.fz || -1;
      player.pos.set(qqPortal.entranceX - fx * 3.0, 1.7, qqPortal.entranceZ - fz * 3.0);
      player.velocity.set(0, 0, 0);
      player.yaw = Math.atan2(-fx, -fz) + Math.PI;
      state.isUnderground = false;
      syncSceneFog();
      camera.rotation.order = 'YXZ';
      camera.rotation.y = player.yaw;
      camera.rotation.x = 0;
      return true;
    }
  }
  if (activeDeckAction && activeDeckAction.type === 'open_streetcar_panel') {
    if (streetcarPanel.open) closeStreetcarPanel();
    else openStreetcarPanel({ atUnionLoop: !!activeDeckAction.atUnionLoop, routeId: activeDeckAction.routeId });
    return true;
  }
  if (activeDeckAction && activeDeckAction.type === 'hail_beck_taxi') {
    if (taxiPanel.open) closeTaxiPanel();
    else openTaxiPanel(activeDeckAction.stand);
    return true;
  }
  if (activeDeckAction === 'disembark_streetcar') {
    disembarkStreetcar();
    return true;
  }
  if (activeDeckAction === 'speakers_corner') {
    state.health = Math.min(state.maxHealth, state.health + 35);
    state.armor = Math.min(state.maxArmor, state.armor + 35);
    updateHUDHealth();
    audio.playPickup();
    const quotes = [
      '📹 SPEAKERS CORNER: "299 Queen West forever!" (+35 HP)',
      '📹 SPEAKERS CORNER: "Why does the 504 King always bunch up in threes?!" (+35 HP)',
      '📹 SPEAKERS CORNER: "Shoutout to the raccoons of Kensington Market!" (+35 HP)'
    ];
    showAnnouncement(quotes[Math.floor(Math.random() * quotes.length)], 3200);
    return true;
  }
  if (activeDeckAction === 'roundhouse_whistle') {
    if (audio && audio.playFerryHorn) audio.playFerryHorn();
    createFireworkBurst(player.pos.x, player.pos.y + 12, player.pos.z);
    return true;
  }
  if (activeDeckAction === 'rogers_dome_toggle') {
    if (city && city.rogersCentreDome) {
      city.rogersCentreDome.toggleRoof();
      if (audio && audio.playHomeRunHorn) audio.playHomeRunHorn();
      createFireworkBurst(-485, 45, 235);
    }
    return true;
  }
  if (activeDeckAction === 'berczy_dog_fountain') {
    if (audio && audio.playCoinSplash) audio.playCoinSplash();
    state.health = Math.min(state.maxHealth, state.health + 25);
    updateHUDHealth();
    return true;
  }
  if (activeDeckAction === 'st_lawrence_peameal') {
    if (audio && audio.playSizzle) audio.playSizzle();
    state.health = state.maxHealth;
    state.armor = state.maxArmor;
    state.peamealBoostTimer = 30.0;
    updateHUDHealth();
    return true;
  }
  if (activeDeckAction === 'climb_lighthouse') {
    player.pos.set(-480, 25.2 + EYE_HEIGHT, 1517.5);
    player.velocity.set(0, 0, 0);
    player.yaw = Math.PI;
    if (audio && audio.playElevatorDing) audio.playElevatorDing();
    return true;
  }
  if (activeDeckAction === 'descend_lighthouse') {
    player.pos.set(-480, 0.55 + EYE_HEIGHT, 1514.0);
    player.velocity.set(0, 0, 0);
    player.yaw = 0;
    return true;
  }
  // TTC Line 1 Subway System Interactions
  if (typeof activeDeckAction === 'string' && activeDeckAction.startsWith('enter_subway_')) {
    const raw = activeDeckAction.replace('enter_subway_', '');
    const parts = raw.split(':');
    const stId = parts[0];
    const entIdx = parts.length > 1 ? parseInt(parts[1], 10) : 0;
    const stations = (city && city.subway && city.subway.stations) ? city.subway.stations : [];
    const stIdx = stations.findIndex(s => s.id === stId);
    const st = stIdx >= 0 ? stations[stIdx] : null;
    if (st) {
      if (audio && audio.playPrestoChime) audio.playPrestoChime();
      else if (audio && audio.playPickup) audio.playPickup();
      const ents = (st.entrances && st.entrances.length) ? st.entrances : [];
      const ent = ents[entIdx] || null;
      if (ent && ent.id === 'front') {
        player.pos.set(ent.portalX, city.subway.platformY + EYE_HEIGHT, ent.portalZ);
        player.yaw = Math.PI * 0.72;
      } else {
        player.pos.set(st.x, city.subway.platformY + EYE_HEIGHT, st.z);
        player.yaw = Math.PI / 2;
      }
      player.velocity.set(0, 0, 0);
      player.pitch = 0;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = player.yaw;
      camera.rotation.x = 0;
      state.isUnderground = true;
      syncSceneFog();

      // Ensure the Line 1 subway train is at this station with doors open ready to board!
      if (city.subway.state) {
        const tState = city.subway.state;
        tState.currentStopIdx = stIdx;
        tState.nextStopIdx = (stIdx + 1) % stations.length;
        tState.isStopped = true;
        tState.doorsOpen = true;
        tState.stopTimer = 8.5;
        tState.progress = 0;
        tState.x = st.x - 7.4;
        tState.z = st.z;
        tState.heading = Math.PI;
        if (city.subway.train) {
          city.subway.train.position.set(tState.x, tState.y, tState.z);
          city.subway.train.rotation.y = 0;
        }
      }
      return true;
    }
  }
  if (typeof activeDeckAction === 'string' && activeDeckAction.startsWith('exit_subway_')) {
    const raw = activeDeckAction.replace('exit_subway_', '');
    const parts = raw.split(':');
    const stId = parts[0];
    const entIdx = parts.length > 1 ? parseInt(parts[1], 10) : 0;
    const st = (city && city.subway && city.subway.stations) ? city.subway.stations.find(s => s.id === stId) : null;
    if (st) {
      const ents = (st.entrances && st.entrances.length) ? st.entrances : [];
      const ent = ents[entIdx] || st;
      player.pos.set(ent.streetX, 1.7, ent.streetZ);
      player.velocity.set(0, 0, 0);
      state.isUnderground = false;
      syncSceneFog();
      return true;
    }
  }
  if (activeDeckAction === 'board_subway_train') {
    return boardSubwayTrain();
  }
  if (activeDeckAction === 'disembark_subway_train') {
    return disembarkSubwayTrain();
  }
  if (activeDeckAction === 'elevator') {
    if (elevatorPanel.open) closeElevatorPanel();
    else openElevatorPanel();
    return true;
  }
  if (activeDeckAction.type === 'telescope') {
    enterTelescope(activeDeckAction.vf);
    return true;
  }
  return false;
}

function handleTelescopeAction() {
  if (state.telescopeActive) {
    exitTelescope();
    return true;
  }
  if (activeDeckAction && activeDeckAction.type === 'telescope') {
    enterTelescope(activeDeckAction.vf);
    return true;
  }
  return false;
}

function enterTelescope(vf) {
  state.telescopeActive = true;
  state.telescopeTarget = vf;
  state.telescopeZoomIndex = 0;
  state.telescopeBaseYaw = vf.yaw;
  state.telescopeBasePitch = vf.pitch;
  state.telescopeOffsetYaw = 0;
  state.telescopeOffsetPitch = 0;

  player.yaw = vf.yaw;
  player.pitch = vf.pitch;

  audio.playTelescopeClick();
  document.body.classList.add('telescope-mode');

  const overlay = document.getElementById('telescope-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    const nameEl = document.getElementById('telescope-name');
    const descEl = document.getElementById('telescope-desc');
    const dirEl = document.getElementById('telescope-dir');
    if (nameEl) nameEl.innerText = vf.name;
    if (descEl) descEl.innerText = vf.desc;
    if (dirEl) dirEl.innerText = `🔭 LOOKOUT VISTA • ${vf.id.toUpperCase()}`;
  }

  updateTelescopeButtons();
  updateTelescopeTelemetry();
}

function exitTelescope() {
  if (!state.telescopeActive) return;
  state.telescopeActive = false;
  state.telescopeTarget = null;
  audio.playTelescopeClick();
  document.body.classList.remove('telescope-mode');

  const overlay = document.getElementById('telescope-overlay');
  if (overlay) overlay.classList.add('hidden');
}

function setTelescopeZoom(index) {
  if (!state.telescopeActive) return;
  state.telescopeZoomIndex = Math.max(0, Math.min(state.telescopeZooms.length - 1, index));
  audio.playTelescopeClick();
  updateTelescopeButtons();
  updateTelescopeTelemetry();
}

function cycleTelescopeZoom(dir = 1) {
  if (!state.telescopeActive) return;
  const count = state.telescopeZooms.length;
  state.telescopeZoomIndex = (state.telescopeZoomIndex + dir + count) % count;
  audio.playTelescopeClick();
  updateTelescopeButtons();
  updateTelescopeTelemetry();
}

function updateTelescopeButtons() {
  for (let i = 0; i < 3; i++) {
    const btn = document.getElementById(`tele-zoom-btn-${i}`);
    if (btn) {
      if (i === state.telescopeZoomIndex) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    }
  }
  const zoomLabel = document.getElementById('tele-zoom-label');
  if (zoomLabel) {
    zoomLabel.innerText = `MAGNIFICATION: ${state.telescopeZooms[state.telescopeZoomIndex].label}`;
  }
}

function updateTelescopeTelemetry() {
  const compassEl = document.getElementById('tele-compass');
  if (compassEl) {
    let deg = Math.round(((-player.yaw * 180 / Math.PI) % 360 + 360) % 360);
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const dirIdx = Math.round(deg / 22.5) % 16;
    compassEl.innerText = `🧭 BEARING: ${deg}° ${dirs[dirIdx]}`;
  }
}

function updateTelescope(dt) {
  const targetFov = state.telescopeActive
    ? state.telescopeZooms[state.telescopeZoomIndex].fov
    : 78;
  if (Math.abs(camera.fov - targetFov) > 0.1) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, 14 * dt);
    camera.updateProjectionMatrix();
  }
}

function updateRotatingRestaurant(dt) {
  if (!city || !city.cnElevator || !city.cnElevator.rotatingRestaurantRing || !city.landmarks || !city.landmarks.cnTower) return;
  const rotSpeed = 0.035; // gentle, elegant restaurant rotation (~1.5 deg/sec)
  const dRot = rotSpeed * dt;
  city.cnElevator.rotatingRestaurantRing.rotation.y += dRot;

  const cx = city.landmarks.cnTower[0];
  const cz = city.landmarks.cnTower[1];
  const cosA = Math.cos(dRot);
  const sinA = Math.sin(dRot);

  // Helper to rotate a position on the revolving outer dining ring (r in [11.0, 23.2])
  function rotateOnPlatform(pos) {
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const r = Math.hypot(dx, dz);
    if (r >= 11.0 && r <= 23.2) {
      pos.x = cx + (dx * cosA + dz * sinA);
      pos.z = cz + (-dx * sinA + dz * cosA);
      return true;
    }
    return false;
  }

  // 1. If player is on Level 3 (354m) on the revolving outer dining ring, carry them along!
  if (player.pos.y > 351.0 && !state.inElevator) {
    if (rotateOnPlatform(player.pos)) {
      player.yaw += dRot;
    }
  }

  // 2. Rotate enemies and bosses standing on the revolving outer ring
  if (Array.isArray(enemies)) {
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.isDead || !e.rig || !e.rig.root) continue;
      const ePos = e.rig.root.position;
      if (ePos.y > 351.0) {
        if (rotateOnPlatform(ePos)) {
          if (e.rig.root.rotation) e.rig.root.rotation.y += dRot;
        }
      }
    }
  }

  // 3. Rotate loot pickups on the revolving outer ring
  if (Array.isArray(pickups)) {
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      const pNode = p && (p.group || p.mesh);
      if (!pNode || p.collected) continue;
      const pPos = pNode.position;
      if (pPos.y > 351.0) {
        if (rotateOnPlatform(pPos)) {
          pNode.rotation.y += dRot;
        }
      }
    }
  }
}

window.setTelescopeZoom = setTelescopeZoom;
window.exitTelescope = exitTelescope;

// ----------------------------------------------------------------------------
// CN TOWER SKY SHOWDOWN MINI-GAME
// ----------------------------------------------------------------------------
let deckEnemies = [];
let showdownBossRef = null;

function handleShowdownAction() {
  if (activeDeckAction === 'start_showdown') {
    startSkyShowdown();
    return true;
  }
  return false;
}

function startSkyShowdown() {
  state.skyShowdownActive = true;
  state.skyShowdownWave = 1;
  state.skyShowdownCleared = false;
  audio.playShowdownAlert();

  const hud = document.getElementById('sky-showdown-hud');
  if (hud) hud.classList.remove('hidden');

  showAnnouncement('🚨 SECURITY ALERT: SKY SHOWDOWN COMMENCED! DEFEND THE CN TOWER! 🚨', 4000);
  spawnShowdownWave(1);
}

function spawnShowdownWave(waveNum) {
  state.skyShowdownWave = waveNum;
  deckEnemies = [];

  const waveTag = document.getElementById('showdown-wave-tag');
  const subEl = document.getElementById('showdown-sub');
  const countEl = document.getElementById('showdown-count');
  const bossWrap = document.getElementById('sky-boss-bar-wrap');
  if (bossWrap) bossWrap.classList.add('hidden');

  if (waveTag) waveTag.innerText = `WAVE ${waveNum} / 3`;

  if (waveNum === 1) {
    if (subEl) subEl.innerText = 'LEVEL 2: LOOKOUT DECK DEFENSE';
    if (countEl) countEl.innerText = '3 INTRUDERS REMAINING';
    // Spawn 3 brawlers on Floor 2 around the lookout deck where showdown starts
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.8;
      const r = 16.5;
      spawnDeckFighter(348.0, a, r, (i % 3), 'LOOKOUT BRAWLER');
    }
  } else if (waveNum === 2) {
    if (subEl) subEl.innerText = 'LEVEL 1: GLASS FLOOR ASSAULT';
    if (countEl) countEl.innerText = '4 INTRUDERS ON GLASS FLOOR';
    // Spawn 4 brawlers on Floor 1 on the Glass Floor (player descends stairs to fight)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI * 2) / 4 + 0.3;
      spawnDeckFighter(342.0, a, 13.5, (i % 4), 'GLASS FLOOR INFILTRATOR');
    }
  } else if (waveNum === 3) {
    if (subEl) subEl.innerText = 'APEX MINI-BOSS DUEL';
    if (countEl) countEl.innerText = 'THE SKY APEX BRUTE & 2 ENFORCERS';
    if (bossWrap) bossWrap.classList.remove('hidden');

    // Spawn 2 Elite Enforcers on Floor 2
    spawnDeckFighter(348.0, 0.8, 16.0, 1, 'ELITE SKY ENFORCER');
    spawnDeckFighter(348.0, 2.4, 16.0, 2, 'ELITE SKY ENFORCER');

    // Spawn The Sky Apex Brute (Mini-Boss)
    spawnDeckFighter(348.0, 3.8, 15.5, 3, 'THE SKY APEX BRUTE', true);
  }
}

function spawnDeckFighter(floorY, angle, radius, archIdx, name, isBoss = false) {
  if (!city || !city.landmarks || !city.landmarks.cnTower) return;
  const cx = city.landmarks.cnTower[0] + Math.cos(angle) * radius;
  const cz = city.landmarks.cnTower[1] + Math.sin(angle) * radius;

  const enemyObj = spawnEnemy(cx, cz, archIdx, isBoss, name);
  enemyObj.isDeckEnemy = true;
  enemyObj.deckFloorY = floorY;
  enemyObj.isSkyBoss = isBoss;

  if (enemyObj.rig && enemyObj.rig.root) {
    enemyObj.rig.root.position.y = floorY;
    if (isBoss) {
      enemyObj.rig.root.scale.multiplyScalar(1.25);
      enemyObj.maxHp = 420;
      enemyObj.hp = 420;
      enemyObj.damage = 25;
      enemyObj.rig.updateNameplate(420, 420, true);
      showdownBossRef = enemyObj;
      const bossBar = document.getElementById('sky-boss-bar-fill');
      if (bossBar) bossBar.style.width = '100%';
    }
  }

  deckEnemies.push(enemyObj);
}

function onDeckEnemyDefeated(enemy) {
  const idx = deckEnemies.indexOf(enemy);
  if (idx >= 0) deckEnemies.splice(idx, 1);

  const aliveDeck = deckEnemies.filter(e => !e.isDead && !e.isKnockedOut);
  const countEl = document.getElementById('showdown-count');
  if (countEl) {
    countEl.innerText = `${aliveDeck.length} INTRUDERS REMAINING`;
  }

  if (enemy.isSkyBoss) {
    const bossWrap = document.getElementById('sky-boss-bar-wrap');
    if (bossWrap) bossWrap.classList.add('hidden');
    showdownBossRef = null;
  }

  if (aliveDeck.length === 0 && state.skyShowdownActive) {
    if (state.skyShowdownWave === 1) {
      showAnnouncement('⚡ WAVE 1 CLEARED! DESCEND TO LEVEL 1 TO DEFEND THE GLASS FLOOR! ⚡', 3500);
      setTimeout(() => spawnShowdownWave(2), 2500);
    } else if (state.skyShowdownWave === 2) {
      showAnnouncement('⚠️ WAVE 2 CLEARED! ASCEND TO LEVEL 2 FOR THE APEX MINI-BOSS DUEL! ⚠️', 3500);
      setTimeout(() => spawnShowdownWave(3), 2800);
    } else if (state.skyShowdownWave === 3) {
      // VICTORY!
      state.skyShowdownActive = false;
      state.skyShowdownCleared = true;
      audio.playShowdownVictory();

      state.score += 5000;
      updateHUDScore();

      showAnnouncement('🏆 CN TOWER SKY SHOWDOWN CHAMPION! TOWER SECURED! 🏆', 6000);

      const hud = document.getElementById('sky-showdown-hud');
      if (hud) hud.classList.add('hidden');

      // Launch spectacular celebration fireworks outside CN Tower windows!
      triggerDeckFireworks();

      // Spawn Golden Victory Trophy Crate on Floor 2
      spawnGoldenSkyCrate();
    }
  }
}

function spawnGoldenSkyCrate() {
  if (!city || !city.landmarks || !city.landmarks.cnTower) return;
  const cx = city.landmarks.cnTower[0] - 8.5;
  const cz = city.landmarks.cnTower[1];
  const goldCrateMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.6, 1.6),
    new THREE.MeshStandardMaterial({
      color: 0xffb703,
      emissive: 0xffaa00,
      emissiveIntensity: 0.8,
      metalness: 0.95,
      roughness: 0.15
    })
  );
  goldCrateMesh.position.set(cx, 348.0 + 0.8, cz);
  scene.add(goldCrateMesh);

  crates.push({
    mesh: goldCrateMesh,
    loot: 'SLAM',
    desc: '🏆 GOLDEN SKY APEX TROPHY • CANADIAN BERSERK!',
    hp: 50,
    destroyed: false,
    isSkyGoldenCrate: true
  });
}

// ----------------------------------------------------------------------------
// CELEBRATION FIREWORKS OVER DOWNTOWN TORONTO
// ----------------------------------------------------------------------------
const deckFireworks = [];

function triggerDeckFireworks() {
  if (!city || !city.landmarks || !city.landmarks.cnTower) return;
  const cx = city.landmarks.cnTower[0];
  const cz = city.landmarks.cnTower[1];

  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      const a = Math.random() * Math.PI * 2;
      const r = 35.0 + Math.random() * 25.0;
      const y = 338.0 + Math.random() * 30.0;
      const fx = cx + Math.cos(a) * r;
      const fz = cz + Math.sin(a) * r;
      createFireworkBurst(fx, y, fz);
    }, i * 350);
  }
}

let _fireworkGeo = null;
const _fireworkMatCache = {};
const _fireworkPool = [];
const MAX_FIREWORKS = 360;

function createFireworkBurst(x, y, z) {
  audio.playFireworks();
  const colors = [0x38bdf8, 0xef4444, 0xfacc15, 0x4ade80, 0xa855f7, 0xf43f5e];
  const color = colors[Math.floor(Math.random() * colors.length)];
  if (!_fireworkGeo) _fireworkGeo = new THREE.SphereGeometry(0.3, 6, 6);
  if (!_fireworkMatCache[color]) {
    _fireworkMatCache[color] = new THREE.MeshBasicMaterial({ color, fog: false });
  }
  const mat = _fireworkMatCache[color];
  const count = 45;
  const maxAdd = Math.max(0, MAX_FIREWORKS - deckFireworks.length);
  const spawnCount = Math.min(count, maxAdd);

  for (let i = 0; i < spawnCount; i++) {
    let p = _fireworkPool.pop();
    if (!p) {
      p = {
        mesh: new THREE.Mesh(_fireworkGeo, mat),
        vel: new THREE.Vector3(),
        life: 1.2,
        maxLife: 1.2
      };
    } else {
      p.mesh.material = mat;
    }
    p.mesh.visible = true;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.set(1, 1, 1);
    if (!p.mesh.parent) scene.add(p.mesh);

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const speed = 12.0 + Math.random() * 16.0;
    p.vel.set(
      speed * Math.sin(phi) * Math.cos(theta),
      speed * Math.cos(phi),
      speed * Math.sin(phi) * Math.sin(theta)
    );
    p.life = 1.2;
    p.maxLife = 1.2;
    deckFireworks.push(p);
  }
}

function updateFireworks(dt) {
  const damp = Math.pow(0.97, Math.max(0.25, dt * 60));
  for (let i = deckFireworks.length - 1; i >= 0; i--) {
    const p = deckFireworks[i];
    p.life -= dt;
    if (p.life <= 0) {
      p.mesh.visible = false;
      deckFireworks.splice(i, 1);
      if (_fireworkPool.length < MAX_FIREWORKS) _fireworkPool.push(p);
      else scene.remove(p.mesh);
      continue;
    }
    p.mesh.position.addScaledVector(p.vel, dt);
    p.vel.y -= 9.8 * dt; // gravity
    p.vel.multiplyScalar(damp); // frame-rate independent air resistance
    const scale = p.life / p.maxLife;
    p.mesh.scale.set(scale, scale, scale);
  }
}

// ============================================================================
// CONTROLS & POINTER LOCK MANAGEMENT (WINDOWS PRECISION TRACKPAD + TOUCHSCREEN + MOUSE!)
// ============================================================================
const keys = {};
let mouseSensitivity = IS_WINDOWS ? 0.0020 : 0.0024;
try {
  const savedSens = parseFloat(localStorage.getItem('fod_sens') || '');
  if (Number.isFinite(savedSens) && savedSens >= 0.0006 && savedSens <= 0.008) mouseSensitivity = savedSens;
} catch (_) { }

// Request Pointer Lock cleanly: preserve native OS Precision Touchpad ballistics on laptops (IS_PERF_HW)
// so gentle glides AND brisk trackpad flicks respond naturally without raw-HID sluggishness!
function requestSafePointerLock(el) {
  if (!el || !el.requestPointerLock) return;
  if (IS_PERF_HW) {
    try {
      const r = el.requestPointerLock();
      if (r && typeof r.catch === 'function') r.catch(() => {});
      return;
    } catch (_) { }
  }
  try {
    const res = el.requestPointerLock({ unadjustedMovement: true });
    if (res && typeof res.catch === 'function') {
      res.catch(() => {
        try {
          const r2 = el.requestPointerLock();
          if (r2 && typeof r2.catch === 'function') r2.catch(() => {});
        } catch (_) { }
      });
    }
  } catch (_) {
    try {
      const r2 = el.requestPointerLock();
      if (r2 && typeof r2.catch === 'function') r2.catch(() => {});
    } catch (_) { }
  }
}

// Track 1-finger drag-look vs quick tap-punch in Free Mouse Mode & on Lenovo Yoga touchscreens
let _dragLooking = false;
let _dragMoved = 0;
let _lastDragMoved = 0;
let _dragLastX = 0;
let _dragLastY = 0;
let _touchLookId = null;
let _touchMoved = 0;
let _touchLastX = 0;
let _touchLastY = 0;

function applyLookDelta(dx, dy, scale = 1.0) {
  if (!dx && !dy) return;
  // Reject only genuine single-packet Windows window-center warp glitches (>480px), never brisk trackpad flicks!
  if (Math.abs(dx) > 480 || Math.abs(dy) > 480) return;
  if (state.onCneRace && window.cneRace && window.cneRace.onLookDelta) {
    window.cneRace.onLookDelta(dx, dy, scale);
    return;
  }
  const cx = Math.max(-240, Math.min(240, dx));
  const cy = Math.max(-240, Math.min(240, dy));
  const s = mouseSensitivity * scale;
  if (state.telescopeActive) {
    const zoomRatio = (camera.fov / 78);
    const ts = s * zoomRatio * 0.9;
    state.telescopeOffsetYaw = Math.max(-0.65, Math.min(0.65, state.telescopeOffsetYaw - cx * ts));
    state.telescopeOffsetPitch = Math.max(-0.45, Math.min(0.35, state.telescopeOffsetPitch - cy * ts));
    player.yaw = state.telescopeBaseYaw + state.telescopeOffsetYaw;
    player.pitch = state.telescopeBasePitch + state.telescopeOffsetPitch;
    updateTelescopeTelemetry();
    return;
  }
  player.yaw -= cx * s;
  player.pitch -= cy * s;
  player.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, player.pitch));
}

container.addEventListener('contextmenu', (e) => { e.preventDefault(); });

// Pointer Lock Change Listener
document.addEventListener('pointerlockchange', () => {
  state.isPointerLocked = (document.pointerLockElement === container);
  const tag = document.getElementById('mouse-status-tag');

  if (state.isPointerLocked) {
    tag.innerText = 'MOUSE: LOCKED (FPS)';
    tag.className = 'tag tag-green';
  } else {
    tag.innerText = 'MOUSE: UNLOCKED';
    tag.className = 'tag tag-dim';
  }

  // When pointer lock is lost in mouse-look mode (e.g. user pressed Esc), pause the game
  // (unless the elevator, ferry, taxi, or streetcar panel is intentionally open for destination selection)
  if (!state.isPointerLocked && state.inGame && !state.freeMouseMode && !state.isPaused && !state.isDead && !elevatorPanel.open && !ferryPanel.open && !taxiPanel.open && !streetcarPanel.open) {
    pauseGame();
  }
});

// Canvas Mousedown / Drag-Look / Punch: in Free Mouse Mode, left-or-right drag looks around cleanly on laptop trackpads; quick tap punches!
container.addEventListener('mousedown', (e) => {
  if (!state.inGame || state.isPaused || state.isDead || elevatorPanel.open || ferryPanel.open || taxiPanel.open || streetcarPanel.open) return;
  if (e.target && e.target.closest && e.target.closest('button, input, select, a, #top-bar, #bottom-hud, .overlay, #deck-action-prompt')) return;
  if (state.freeMouseMode && (e.button === 0 || e.button === 2)) {
    _dragLooking = true;
    _dragMoved = 0;
    _dragLastX = e.clientX;
    _dragLastY = e.clientY;
    return;
  }
  if (e.button === 0) {
    // If near the active mission box, instantly crack it open!
    if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
      const dBox = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
      if (dBox <= 6.5) {
        completeMission();
        return;
      }
    }
    triggerAttack();
  }
});

window.addEventListener('mouseup', (e) => {
  if (!_dragLooking) return;
  _lastDragMoved = _dragMoved;
  const wasQuickTap = (_dragMoved < 6 && e.button === 0);
  _dragLooking = false;
  if (wasQuickTap && state.inGame && !state.isPaused && !state.isDead && !state.telescopeActive) {
    if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
      const dBox = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
      if (dBox <= 6.5) { completeMission(); return; }
    }
    triggerAttack();
  }
});

container.addEventListener('click', (e) => {
  if (!state.inGame || state.isPaused || state.isDead || elevatorPanel.open || ferryPanel.open || taxiPanel.open || streetcarPanel.open) return;
  if (state.telescopeActive) {
    if (!e.target.closest('.telescope-card') && !e.target.closest('.telescope-telemetry-top')) {
      cycleTelescopeZoom(1);
    }
    return;
  }
  // In Free Mouse Mode, quick tap punches on mouseup; suppress double-trigger after drag-look!
  if (state.freeMouseMode) return;
  if (e.button === 0 && state.attackTimer <= 0) {
    triggerAttack();
  }
});

// Native Lenovo Yoga Touchscreen 1-finger drag-look & tap-to-punch
container.addEventListener('touchstart', (e) => {
  if (!state.inGame || state.isPaused || state.isDead || elevatorPanel.open || ferryPanel.open || taxiPanel.open || streetcarPanel.open) return;
  if (e.target && e.target.closest && e.target.closest('button, input, select, #top-bar, .overlay')) return;
  if (_touchLookId === null && e.changedTouches && e.changedTouches.length) {
    const t = e.changedTouches[0];
    _touchLookId = t.identifier;
    _touchMoved = 0;
    _touchLastX = t.clientX;
    _touchLastY = t.clientY;
  }
}, { passive: true });

container.addEventListener('touchmove', (e) => {
  if (_touchLookId === null || !state.inGame || state.isPaused || state.isDead) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.identifier === _touchLookId) {
      const dx = t.clientX - _touchLastX;
      const dy = t.clientY - _touchLastY;
      _touchLastX = t.clientX;
      _touchLastY = t.clientY;
      _touchMoved += Math.hypot(dx, dy);
      applyLookDelta(dx, dy, 1.45);
      e.preventDefault();
      break;
    }
  }
}, { passive: false });

container.addEventListener('touchend', (e) => {
  if (_touchLookId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === _touchLookId) {
      const wasTap = _touchMoved < 8;
      _touchLookId = null;
      if (wasTap && state.inGame && !state.isPaused && !state.isDead && !state.telescopeActive) {
        triggerAttack();
      }
      break;
    }
  }
}, { passive: true });

// Mouse wheel: zoom in telescope, or smooth 2-finger trackpad look (yaw + pitch, immune to Windows WASD palm-rejection!)
window.addEventListener('wheel', (e) => {
  if (state.telescopeActive) {
    e.preventDefault();
    cycleTelescopeZoom(e.deltaY < 0 ? 1 : -1);
    return;
  }
  if (state.inGame && !state.isPaused && !state.isDead && !elevatorPanel.open && !ferryPanel.open && !taxiPanel.open && !streetcarPanel.open) {
    const isTrackpadPan = (e.deltaMode === 0) && (Math.abs(e.deltaX) > 0.8 || (Math.abs(e.deltaY) > 0.8 && Math.abs(e.deltaY) < 90));
    if (isTrackpadPan && (Math.abs(e.deltaX) > 1.2 || state.freeMouseMode)) {
      e.preventDefault();
      applyLookDelta(e.deltaX * 0.52, state.freeMouseMode ? (e.deltaY * 0.36) : 0, 1.0);
    }
  }
}, { passive: false });

// Pointer/Mouse Movement: Unpacks coalesced high-rate Precision Touchpad packets so fast flicks never drop or clamp!
let _handledPointerLookTs = -1;
function handleLockedOrDragMove(e) {
  if (state.isDead || state.isPaused || elevatorPanel.open || ferryPanel.open || taxiPanel.open || streetcarPanel.open) return;
  if (state.telescopeActive || state.isPointerLocked) {
    const coalesced = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : null;
    if (coalesced && coalesced.length > 1) {
      for (let i = 0; i < coalesced.length; i++) {
        applyLookDelta(coalesced[i].movementX || 0, coalesced[i].movementY || 0, 1.0);
      }
    } else {
      applyLookDelta(e.movementX || 0, e.movementY || 0, 1.0);
    }
    return;
  }
  if (state.freeMouseMode && (_dragLooking || e.buttons === 2 || e.buttons === 1)) {
    const dx = _dragLooking ? (e.clientX - _dragLastX) : (e.movementX || 0);
    const dy = _dragLooking ? (e.clientY - _dragLastY) : (e.movementY || 0);
    _dragLastX = e.clientX;
    _dragLastY = e.clientY;
    _dragMoved += Math.hypot(dx, dy);
    if (_dragMoved >= 2.5 || e.buttons === 2) {
      applyLookDelta(dx, dy, 1.45);
    }
  }
}

document.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return; // touchmove handles direct touchscreen look
  _handledPointerLookTs = e.timeStamp;
  handleLockedOrDragMove(e);
}, { passive: true });

document.addEventListener('mousemove', (e) => {
  if (Math.abs((e.timeStamp || 0) - _handledPointerLookTs) < 2.0) return;
  handleLockedOrDragMove(e);
}, { passive: true });

// Click listener on observation deck prompt pill
const deckPromptEl = document.getElementById('deck-action-prompt');
if (deckPromptEl) {
  deckPromptEl.style.cursor = 'pointer';
  deckPromptEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeDeckAction) {
      if (activeDeckAction.type === 'telescope') {
        enterTelescope(activeDeckAction.vf);
      } else if (activeDeckAction === 'start_showdown') {
        startSkyShowdown();
      } else {
        handleDeckAction();
        if (!state.freeMouseMode && !elevatorPanel.open && !ferryPanel.open && !taxiPanel.open && !streetcarPanel.open && container && container.requestPointerLock && !state.isPointerLocked) {
          requestSafePointerLock(container);
        }
      }
    }
  });
}

// Keyboard - use e.code exclusively to prevent Shift/caps desync
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;

  // Toronto Island Ferry Dock Selector Keyboard Controls
  if (ferryPanel.open) {
    if (e.code.startsWith('Digit') || e.code.startsWith('Numpad')) {
      const numStr = e.code.replace(/\D/g, '') || e.key;
      const keyNum = parseInt(numStr, 10);
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= FERRY_DOCKS.length) {
        e.preventDefault();
        e.stopPropagation();
        selectFerryDock(keyNum - 1);
        return;
      }
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      e.stopPropagation();
      moveFerryHighlight(-1);
      return;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      moveFerryHighlight(1);
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      selectFerryDock(ferryPanel.highlight);
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyE') {
      e.preventDefault();
      e.stopPropagation();
      closeFerryPanel();
      return;
    }
    return;
  }

  // Beck Taxi Destination Selector Keyboard Controls
  if (taxiPanel.open) {
    if (e.code.startsWith('Digit') || e.code.startsWith('Numpad')) {
      const numStr = e.code.replace(/\D/g, '') || e.key;
      const keyNum = parseInt(numStr, 10);
      const curTaxiDests = taxiPanel._dests || getCurrentTaxiDestinations();
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= curTaxiDests.length) {
        e.preventDefault();
        e.stopPropagation();
        selectTaxiDest(keyNum - 1);
        return;
      }
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      e.stopPropagation();
      moveTaxiHighlight(-1);
      return;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      moveTaxiHighlight(1);
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      selectTaxiDest(taxiPanel.highlight);
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyE') {
      e.preventDefault();
      e.stopPropagation();
      closeTaxiPanel();
      return;
    }
    return;
  }

  // TTC Streetcar Stop & Route Selector Keyboard Controls
  if (streetcarPanel.open) {
    const rt = getActiveStreetcarRouteObj();
    const stopCount = (rt && rt.namedStops) ? rt.namedStops.length : 0;
    if (e.code.startsWith('Digit') || e.code.startsWith('Numpad')) {
      const numStr = e.code.replace(/\D/g, '') || e.key;
      const keyNum = parseInt(numStr, 10);
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= stopCount) {
        e.preventDefault();
        e.stopPropagation();
        selectStreetcarStop(keyNum - 1);
        return;
      }
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      e.stopPropagation();
      cycleStreetcarRouteTab(-1);
      return;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      e.stopPropagation();
      cycleStreetcarRouteTab(1);
      return;
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      e.stopPropagation();
      moveStreetcarHighlight(-1);
      return;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      moveStreetcarHighlight(1);
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      selectStreetcarStop(streetcarPanel.highlight);
      return;
    }
    if (e.code === 'KeyR' && state.onStreetcar) {
      e.preventDefault();
      e.stopPropagation();
      closeStreetcarPanel();
      reverseActiveStreetcar();
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'KeyG') {
      e.preventDefault();
      e.stopPropagation();
      closeStreetcarPanel();
      return;
    }
    return;
  }

  // CN Tower Elevator Floor Selector Keyboard Controls
  if (elevatorPanel.open) {
    // Number keys 1-4 directly choose floor
    if (e.code.startsWith('Digit') || e.code.startsWith('Numpad')) {
      const numStr = e.code.replace(/\D/g, '') || e.key;
      const keyNum = parseInt(numStr, 10);
      const stops = elevatorStops();
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= stops.length) {
        e.preventDefault();
        e.stopPropagation();
        selectElevatorFloor(keyNum - 1);
        return;
      }
    }
    // Arrow keys or W/S to navigate floors
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      e.stopPropagation();
      moveElevatorHighlight(-1);
      return;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      moveElevatorHighlight(1);
      return;
    }
    // Enter or Space confirms highlighted floor
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      selectElevatorFloor(elevatorPanel.highlight);
      return;
    }
    // Escape or E closes panel
    if (e.code === 'Escape' || e.code === 'KeyE') {
      e.preventDefault();
      e.stopPropagation();
      closeElevatorPanel();
      return;
    }
    return;
  }

  // Active Telescope hotkeys: Z, +, - for zoom; Esc, E, V to exit
  if (state.telescopeActive) {
    if (e.code === 'KeyZ' || e.code === 'Equal' || e.code === 'NumpadAdd') {
      e.preventDefault();
      cycleTelescopeZoom(1);
      return;
    }
    if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
      e.preventDefault();
      cycleTelescopeZoom(-1);
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'KeyV') {
      e.preventDefault();
      exitTelescope();
      return;
    }
  }

  // SKY FLIGHT TAKEOFF / LANDING CONTROLS: Press [SHIFT] or Double-Tap [SPACE] to fly!
  if (state.inGame && !state.isPaused && !state.isDead && (state.superpower === 'flight') &&
      !state.inElevator && !state.onFerry && !state.onPlane && !state.onUfo && !state.onStreetcar && !state.onSubway && !state.onTaxi && !state.telescopeActive) {
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
      togglePlayerFlight(!state.isPlayerFlying);
    } else if (e.code === 'Space' && !e.repeat) {
      const nowTap = performance.now();
      if (nowTap - (state.lastSpaceTapMs || 0) < 380) {
        state.lastSpaceTapMs = 0;
        togglePlayerFlight(!state.isPlayerFlying);
      } else {
        state.lastSpaceTapMs = nowTap;
      }
    }
  }

  // Cheat code: [Shift] + 1 (or '!') triggers Canadian Berserker Mode (Titan Strength only!)
  if ((e.key === '!' || (e.shiftKey && (e.code === 'Digit1' || e.key === '1'))) && (state.superpower || 'strength') === 'strength') {
    e.preventDefault();
    state.rage = 100;
    updateRageBar();
    activateBerserkMode();
    showAnnouncement("🍁 CHEAT ACTIVATED: CANADIAN BERSERK MODE! 🍁");
    return;
  }

  // Quick-Teleport Cycle: [Shift] + I -> 1) Islands Ferry Dock -> 2) CNE Race Director -> 3) Centre Island
  if (e.shiftKey && (e.code === 'KeyI' || e.key === 'I' || e.key === 'i')) {
    e.preventDefault();
    keys['KeyI'] = false;
    if (e.repeat) return;
    if (state.isPlayerFlying || state.isFlashSpeeding) {
      state.isPlayerFlying = false;
      state.isFlashSpeeding = false;
      syncPowerFxOverlay();
      updateRageBar();
    }
    if (state.telescopeActive) exitTelescope();
    if (elevatorPanel && elevatorPanel.open) closeElevatorPanel();
    if (ferryPanel && ferryPanel.open) closeFerryPanel();
    if (taxiPanel && taxiPanel.open) closeTaxiPanel();
    if (streetcarPanel && streetcarPanel.open) closeStreetcarPanel();
    if (state.onFerry) state.onFerry = false;
    if (state.onTaxi) arriveTaxi();
    if (state.onStreetcar) disembarkStreetcar();
    if (state.onSubway) disembarkSubwayTrain();
    if (state.onCneRace && window.cneRace && window.cneRace.stopRace) {
      window.cneRace.stopRace(false);
    }

    const dMainDock = Math.hypot(player.pos.x - 712, player.pos.z - 318);
    const dCneDirector = Math.hypot(player.pos.x - (-1598), player.pos.z - 325);

    if (dMainDock < 28 && window.cneRace && window.cneRace.teleportToRaceDirector) {
      // 2nd press at Islands Ferry Dock -> Jump straight to the CNE F1 Race Director!
      window.cneRace.teleportToRaceDirector();
      syncSceneFog();
    } else if (dCneDirector < 38) {
      // 3rd press at CNE Race Director -> Jump across to Dedicated Toronto Islands Archipelago!
      ensureIslandsLoaded();
      const islFloor = islands ? islands.floorAt(0, 1200) : 0.55;
      player.pos.set(0, islFloor + EYE_HEIGHT, 1200);
      player.yaw = 0; // facing south down Avenue of the Island
      player.pitch = 0;
      player.velocity.set(0, 0, 0);
      player.isGrounded = true;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = 0;
      camera.rotation.x = 0;
      state.onIsland = true;
      syncSceneFog();
      audio.playFerryArrival();
      showAnnouncement("🌳 TELEPORTED TO TORONTO ISLANDS ARCHIPELAGO! 🌸\n(Press [SHIFT + I] again for Islands Ferry Dock -> CNE Race)", 4000);
      ensureIslandCitizensPopulated();
    } else {
      // 1st press (from anywhere else, including Islands) -> Mainland Islands Ferry Dock!
      const mainFloor = (city && city.floorAt) ? city.floorAt(712, 318) : 0.5;
      player.pos.set(712, mainFloor + EYE_HEIGHT, 318);
      player.yaw = -0.35; // facing the ferry slip & boarding gantry
      player.pitch = 0;
      player.velocity.set(0, 0, 0);
      player.isGrounded = true;
      camera.rotation.order = 'YXZ';
      camera.rotation.y = -0.35;
      camera.rotation.x = 0;
      state.onIsland = false;
      syncSceneFog();
      audio.playFerryHorn();
      showAnnouncement("🚢 TELEPORTED TO ISLANDS FERRY DOCK! (PRESS [SHIFT + I] AGAIN FOR 🏁 CNE RACE DIRECTOR)", 3500);
    }
    return;
  }

  // Quick-Teleport: [Shift] + R jumps directly to the CNE F1 Grand Prix Race Director at Princes' Gates!
  if (e.shiftKey && (e.code === 'KeyR' || e.key === 'R' || e.key === 'r')) {
    e.preventDefault();
    if (state.telescopeActive) exitTelescope();
    if (elevatorPanel && elevatorPanel.open) closeElevatorPanel();
    if (ferryPanel && ferryPanel.open) closeFerryPanel();
    if (taxiPanel && taxiPanel.open) closeTaxiPanel();
    if (streetcarPanel && streetcarPanel.open) closeStreetcarPanel();
    if (state.onTaxi) arriveTaxi();
    if (state.onStreetcar) disembarkStreetcar();
    if (state.onSubway) disembarkSubwayTrain();
    if (window.cneRace && window.cneRace.teleportToRaceDirector) {
      window.cneRace.teleportToRaceDirector();
    }
    return;
  }

  // Active CNE F1 Grand Prix driving hotkeys ([R] track reset, [X] exit race early)
  if (state.onCneRace && window.cneRace && window.cneRace.onKeyDown) {
    if (window.cneRace.onKeyDown(e)) return;
  }

  // Secret Cheat Code: [Shift] + T teleports directly to the street entrance of a randomly selected TTC Subway Station!
  if (e.shiftKey && (e.code === 'KeyT' || e.key === 'T' || e.key === 't')) {
    e.preventDefault();
    if (state.isPlayerFlying || state.isFlashSpeeding) {
      state.isPlayerFlying = false;
      state.isFlashSpeeding = false;
      syncPowerFxOverlay();
      updateRageBar();
    }
    teleportToRandomSubwayEntrance();
    return;
  }

  // Difficulty Hotkeys: [ (BracketLeft) decrease, ] (BracketRight) increase
  if (e.code === 'BracketLeft') {
    e.preventDefault();
    cycleDifficulty(-1);
    return;
  }
  if (e.code === 'BracketRight') {
    e.preventDefault();
    cycleDifficulty(1);
    return;
  }

  // Quick box smash if standing right near the mission container
  if ((e.code === 'KeyF' || e.code === 'KeyE') && missionState.active && missionState.state === 'active' && missionState.boxObj) {
    const dBox = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
    if (dBox <= 6.5) {
      completeMission();
      return;
    }
  }

  if (e.code === 'KeyF') triggerAttack();
  if (e.code === 'KeyE') {
    if (handleDeckAction()) {
      e.preventDefault();
      return;
    }
    if (state.unlocked[ATTACKS.KICK.id]) triggerQuickKick();
  }
  if (e.code === 'KeyX' && state.onUfo) {
    e.preventDefault();
    beginUfoTractorBeamDown(true);
    return;
  }
  if (e.code === 'KeyE' && typeof alienMothership !== 'undefined' && alienMothership.phase === 'boarding' && !state.onUfo) {
    e.preventDefault();
    startUfoPilot();
    return;
  }
  if (e.code === 'KeyV') {
    if (state.onUfo) {
      e.preventDefault();
      alienMothership.viewMode = (alienMothership.viewMode === 'chase') ? 'dome' : 'chase';
      showAnnouncement(alienMothership.viewMode === 'dome' ? '👽 ALIEN GLASS DOME COCKPIT VIEW' : '🛸 3RD-PERSON SAUCER CHASE VIEW', 1400);
      return;
    }
    if (state.onPlane && cyclePorterFlightView()) {
      e.preventDefault();
      return;
    }
    if (handleTelescopeAction()) {
      e.preventDefault();
      return;
    }
    if (window.aiCopilot) {
      e.preventDefault();
      window.aiCopilot.toggle();
      return;
    }
  }
  if (e.code === 'KeyC' && state.onPlane) {
    e.preventDefault();
    togglePorterFreePilot();
    return;
  }
  if (e.code === 'KeyN') {
    if (window.aiCopilot && window.aiCopilot.cyclePersona) {
      e.preventDefault();
      window.aiCopilot.cyclePersona();
      return;
    }
  }
  if (e.code === 'KeyB') {
    if (window.aiCopilot && window.aiCopilot.cycleMode) {
      e.preventDefault();
      window.aiCopilot.cycleMode();
      return;
    }
  }
  if (e.code === 'KeyM') {
    e.preventDefault();
    if (audio) audio.toggleMute();
    return;
  }
  if (e.code === 'KeyR') {
    if (state.onStreetcar) {
      e.preventDefault();
      reverseActiveStreetcar();
      return;
    }
  }
  if (e.code === 'KeyG') {
    if (state.onStreetcar || isAtUnionStreetcarLoop() || findNearbyStreetcar(16.0) || findNearbyStreetcarStop(20.0)) {
      e.preventDefault();
      if (streetcarPanel.open) closeStreetcarPanel();
      else openStreetcarPanel();
      return;
    }
    if (handleShowdownAction()) {
      e.preventDefault();
      return;
    }
  }

  if (e.code === 'KeyY') {
    e.preventDefault();
    rallyToSquadMate();
    return;
  }
  if (e.code === 'KeyT' && !e.shiftKey) {
    e.preventDefault();
    launchSquadFlare();
    return;
  }

  if (e.code.startsWith('Digit') && (!e.shiftKey || (state.superpower || 'strength') !== 'strength' || e.code !== 'Digit1')) {
    const n = parseInt(e.code.slice(5), 10);
    if (n >= 1 && n <= 4) selectAttackSlot(n);
  }

  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault();
    togglePause();
  }
  if (e.code === 'Space') e.preventDefault(); // stop page scroll
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

window.addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
});

window.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (state.inGame && !state.isPaused && !(state.freeMouseMode && _lastDragMoved >= 6) && state.unlocked[ATTACKS.KICK.id]) {
    triggerQuickKick();
  }
});

function selectAttackSlot(num) {
  const list = [ATTACKS.JAB, ATTACKS.HOOK, ATTACKS.KICK, ATTACKS.SLAM];
  const target = list[num - 1];
  if (target && state.unlocked[target.id]) {
    state.activeAttack = target;
    updateHUDWeapon();
  }
}

// Pause Management
function pauseGame() {
  state.isPaused = true;
  if (window.cneRace && window.cneRace.pauseAudio) window.cneRace.pauseAudio();
  if (document.pointerLockElement) document.exitPointerLock();

  const overlay = document.getElementById('menu-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('is-paused');
  document.getElementById('menu-title').innerText = 'GAME PAUSED';
  document.getElementById('menu-subtitle').innerText = 'DEFENDER STANDING BY • ADJUST OPTIONS OR CLICK RESUME';
  document.getElementById('start-mouse-btn').innerText = 'RESUME GAME (MOUSE LOOK)';
  document.getElementById('start-free-btn').innerText = 'RESUME GAME (FREE MOUSE MODE)';
  const playLbl = document.getElementById('steam-play-label');
  if (playLbl) playLbl.innerText = 'RESUME';
}

function resumeGame(usePointerLock = true) {
  ensureTrafficLoaded();
  ensureInitialEnemiesLoaded();
  state.isPaused = false;
  state.inGame = true;
  state.freeMouseMode = !usePointerLock;
  const overlay = document.getElementById('menu-overlay');
  if (overlay) overlay.classList.add('hidden');
  state.hasShownSpawnIntro = true;

  try {
    if (usePointerLock && container && container.requestPointerLock) {
      requestSafePointerLock(container);
    } else if (!usePointerLock && document.pointerLockElement && document.exitPointerLock) {
      document.exitPointerLock();
    }
  } catch (err) {
    console.warn('Pointer lock request error:', err);
  }
}

function togglePause() {
  if (state.isPaused) {
    resumeGame(!state.freeMouseMode);
  } else {
    pauseGame();
  }
}

document.getElementById('esc-unlock-btn').addEventListener('click', () => {
  pauseGame();
});

// ============================================================================
// ATTACK & GLORY KILL EXECUTION MECHANICS
// ============================================================================
// Fraction of each attack animation at which the blow actually connects
const IMPACT_FRACTION = { punch: 0.3, heavy: 0.42, kick: 0.4, slam: 0.5 };

function triggerAttack() {
  if (state.isDead || state.isPaused || state.onCneRace) return;
  if (state.onUfo && typeof fireUfoPlasmaCannon === 'function') {
    fireUfoPlasmaCannon();
    return;
  }
  if (state.attackTimer > 0) return;

  // Peace Sanctuary: No fighting allowed against humans at ground level (allowed on observation deck!)
  if (city && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y)) {
    audio.playPeaceChime?.();
    return;
  }

  // Check Glory Kill Execution on nearby staggered fighter
  if (state.gloryTarget) {
    executeGloryKill(state.gloryTarget);
    return;
  }

  // Airborne (or Sky-Flying!) + Meteor Slam Unlocked -> SUPERSONIC METEOR DIVE-SLAM!
  if ((!player.isGrounded || state.isPlayerFlying) && state.unlocked[ATTACKS.SLAM.id]) {
    if (state.isPlayerFlying) {
      state.isPlayerFlying = false;
      syncPowerFxOverlay();
    }
    executeMeteorSlam();
    return;
  }

  const atk = state.activeAttack;
  const cdMult = state.isFlashSpeeding ? 0.54 : 1.0; // 1.85x rapid-fire punches in Flash Speed!
  state.attackTimer = atk.cooldown * cdMult;
  state.attackDuration = atk.cooldown * cdMult;
  state.isAttacking = true;
  state.attackProgress = 0;
  state.currentAnimType = atk.type;
  if (atk.type === 'punch') vm.jabHand = vm.jabHand === 'right' ? 'left' : 'right';

  audio.playPunch(atk.type === 'heavy' ? 1.6 : 1.0, state.isBerserk);
  if (window.multiplayer && window.multiplayer.broadcastAttack) {
    window.multiplayer.broadcastAttack(atk.type);
  }

  // Land the hit on the frame the fist reaches full extension (pause & hitStop aware)
  state.pendingMeleeAttack = atk;
  state.pendingMeleeTimer = state.attackDuration * (IMPACT_FRACTION[atk.type] || 0.35);
}

function triggerQuickKick() {
  if (state.attackTimer > 0 || state.isDead || state.isPaused) return;

  // Immediate Mission Crate Hit Check
  if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
    const dBox = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
    if (dBox <= 6.5) {
      completeMission();
      state.attackTimer = 0.32;
      state.attackDuration = 0.32;
      state.isAttacking = true;
      state.currentAnimType = 'kick';
      audio.playPunch(1.4, state.isBerserk);
      return;
    }
  }

  // Peace Sanctuary: No fighting allowed against humans at ground level (allowed on observation deck!)
  if (city && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y)) {
    audio.playPeaceChime?.();
    return;
  }

  const atk = ATTACKS.KICK;
  const kMult = state.isFlashSpeeding ? 0.58 : 1.0;
  state.attackTimer = atk.cooldown * kMult;
  state.attackDuration = atk.cooldown * kMult;
  state.isAttacking = true;
  state.attackProgress = 0;
  state.currentAnimType = 'kick';

  audio.playPunch(1.4, state.isBerserk);
  if (window.multiplayer && window.multiplayer.broadcastAttack) {
    window.multiplayer.broadcastAttack('kick');
  }

  state.pendingMeleeAttack = atk;
  state.pendingMeleeTimer = state.attackDuration * IMPACT_FRACTION.kick;
}

function executeMeteorSlam() {
  // If near mission box, allow meteor slam even in peace sanctuary to smash the crate
  let allowSlamInPeace = false;
  if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
    const dBox = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
    if (dBox <= 8.0) allowSlamInPeace = true;
  }

  if (!allowSlamInPeace && city && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y)) {
    audio.playPeaceChime?.();
    return;
  }

  const atk = ATTACKS.SLAM;
  state.attackTimer = atk.cooldown;
  state.attackDuration = atk.cooldown;
  state.isAttacking = true;
  state.attackProgress = 0;
  state.currentAnimType = 'slam';

  // Rocket downward with immense slam velocity (faster supersonic dive from high Sky Flight!)
  player.isGrounded = false;
  player.velocity.y = Math.min(player.velocity.y, player.pos.y > 18 ? -36.0 : -22.0);
  audio.playPunch(2.4, true);
  if (window.multiplayer && window.multiplayer.broadcastAttack) {
    window.multiplayer.broadcastAttack('slam');
  }

  state.pendingSlamImpact = atk;
}

function executeGloryKill(enemy) {
  state.gloryTarget = null;
  state.attackTimer = 0.5;
  state.attackDuration = 0.5;
  state.attackProgress = 0;
  state.isAttacking = true;
  state.currentAnimType = 'heavy';

  audio.playImpact('glory');
  triggerScreenShake(20);

  const pos = enemy.rig ? enemy.rig.root.position : enemy.sprite.position;
  if (enemy.kind === 'snatcher') {
    spawnDebris(pos.x, 1.2, pos.z, 0xc026d3, 50, 11);
  } else {
    spawnDebris(pos.x, 1.2, pos.z, 0x00f0ff, 35, 10);
    spawnDebris(pos.x, 1.2, pos.z, 0xffd700, 25, 9);
  }

  // Guaranteed Health & Shield drops
  state.health = Math.min(state.maxHealth, state.health + 35);
  state.armor = Math.min(state.maxArmor, state.armor + 30);
  updateHUDHealth();

  killEnemy(enemy, true);
}

// Expose combat triggers globally for AI Copilot / Watch AI Mode
window.triggerAttack = triggerAttack;
window.triggerQuickKick = triggerQuickKick;
window.executeMeteorSlam = executeMeteorSlam;
window.executeGloryKill = executeGloryKill;

function checkMeleeHits(atk) {
  let hitSomething = false;
  camera.getWorldDirection(_meleeFwd);

  // Check Active Mission Crate
  if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
    const distToMission = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
    if (distToMission <= 6.5) {
      completeMission();
      hitSomething = true;
    }
  }

  // Check Crates
  for (let i = 0; i < crates.length; i++) {
    const crate = crates[i];
    if (crate.destroyed) continue;
    const cPos = crate.mesh.position;
    const dist = cPos.distanceTo(camera.position);
    if (dist <= atk.range) {
      if (city && !isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z) && player.pos.y < 35 && !city.hasLineOfSight(camera.position.x, camera.position.z, cPos.x, cPos.z)) {
        continue; // Building wall blocks melee strike
      }
      _meleeDir.subVectors(cPos, camera.position);
      if (_meleeDir.lengthSq() > 1e-6) _meleeDir.normalize();
      const dot3D = _meleeDir.dot(_meleeFwd);
      const dx = cPos.x - camera.position.x, dz = cPos.z - camera.position.z;
      const dH = Math.hypot(dx, dz);
      const dotH = dH > 0.01 ? (dx * _meleeFwd.x + dz * _meleeFwd.z) / dH : 1.0;
      const isFacing = dot3D > 0.45 || (dotH > 0.58 && Math.abs(cPos.y - camera.position.y) < 2.5);
      if (isFacing) {
        const pwrMult = state.isBerserk ? 3.0 : ((state.superpower || 'strength') === 'strength' ? 1.30 : 0.85);
        damageCrate(crate, Math.round(atk.damage * pwrMult));
        hitSomething = true;
      }
    }
  }

  // Check Enemies (never hit friendly NPC Hero Allies!)
  const isTitanPower = ((state.superpower || 'strength') === 'strength');
  const meleeDmgMult = state.isBerserk ? 3.0 : (isTitanPower ? 1.30 : 0.85);
  const meleeKbMult = state.isBerserk ? 2.2 : (isTitanPower ? 1.35 : 0.90);
  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (enemy.isDead || enemy.isKnockedOut || enemy.kind === 'hero') continue;
    const pos = enemy.rig ? enemy.rig.root.position : enemy.sprite.position;
    const dist = pos.distanceTo(camera.position);
    if (dist <= atk.range) {
      if (city && !isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z) && player.pos.y < 35 && !city.hasLineOfSight(camera.position.x, camera.position.z, pos.x, pos.z)) {
        continue; // Building wall blocks melee strike
      }
      _meleeDir.subVectors(pos, camera.position);
      if (_meleeDir.lengthSq() > 1e-6) _meleeDir.normalize();
      const dot3D = _meleeDir.dot(_meleeFwd);
      const dx = pos.x - camera.position.x, dz = pos.z - camera.position.z;
      const dH = Math.hypot(dx, dz);
      const dotH = dH > 0.01 ? (dx * _meleeFwd.x + dz * _meleeFwd.z) / dH : 1.0;
      const isFacing = dot3D > 0.45 || (dotH > 0.55 && Math.abs(pos.y - camera.position.y) < 2.5);
      if (isFacing) {
        const dmg = Math.round(atk.damage * meleeDmgMult);
        const kb = atk.knockback * meleeKbMult;
        hitEnemy(enemy, dmg, kb, atk.type);
        hitSomething = true;
      }
    }
  }

  // Check Remote Players (Multiplayer Co-op / PvP)
  if (window.multiplayer && window.multiplayer.checkMeleeHits) {
    if (window.multiplayer.checkMeleeHits(atk)) {
      hitSomething = true;
    }
  }

  if (hitSomething) {
    // Freeze-frame + camera recoil sell the weight of the blow
    state.hitStop = atk.type === 'punch' ? 0.045 : atk.type === 'heavy' ? 0.075 : 0.09;
    state.camPunch = atk.type === 'punch' ? 0.5 : 1.0;
    showHitMarker();
    triggerScreenShake(state.isBerserk ? atk.knockback * 1.5 : atk.knockback * 0.7);
    if (state.isBerserk) {
      audio.playHockeySlapshot();
    } else {
      audio.playImpact(atk.type);
    }
    registerCombo();
  }
}

function damageCrate(crate, dmg) {
  crate.hp -= dmg;
  spawnDebris(crate.mesh.position.x, 0.9, crate.mesh.position.z, 0x8b5a2b, 15, 6);

  if (crate.hp <= 0 && !crate.destroyed) {
    crate.destroyed = true;
    scene.remove(crate.mesh);
    audio.playCrateSmash();
    spawnDebris(crate.mesh.position.x, 0.9, crate.mesh.position.z, 0x5c3818, 40, 9);
    spawnPickup(crate.mesh.position.x, 0.9, crate.mesh.position.z, crate.loot, crate.desc);

    state.boxesSmashed++;
    state.score += 200;
    document.getElementById('hud-boxes').innerText = `${state.boxesSmashed}/${state.totalBoxes}`;
    document.getElementById('hud-score').innerText = state.score;
  }
}

function setEnemyTint(enemy, hex) {
  if (enemy.rig && enemy.rig.materials) {
    if (enemy.rig.ensureUniqueMaterials) enemy.rig.ensureUniqueMaterials();
    for (let i = 0; i < enemy.rig.materials.length; i++) {
      enemy.rig.materials[i].color.setHex(hex);
    }
  }
}

function restoreEnemyTint(enemy) {
  if (enemy.rig && enemy.rig.materials && enemy.rig.originalColors) {
    for (let i = 0; i < enemy.rig.materials.length; i++) {
      enemy.rig.materials[i].color.setHex(enemy.rig.originalColors[i]);
    }
  }
}

function exposeBodySnatcher(enemy) {
  if (enemy.unmasked) return;
  enemy.unmasked = true;
  audio.playAlienScreech();
  triggerScreenShake(14);
  if (enemy.rig && enemy.rig.unmaskSnatcher) {
    enemy.rig.unmaskSnatcher();
  }
  if (enemy.rig && enemy.rig.updateNameplate) {
    enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, enemy.isStaggered);
  }
}

// attacker: undefined for the local player, or { id, pos } when the host applies a guest's hit
function hitEnemy(enemy, dmg, knockback, type, attacker) {
  if (enemy.isDead || enemy.isKnockedOut || enemy.kind === 'hero') return;

  // 0. NETWORK MIRROR (we're a guest): show the hit now, let the host decide what it did
  if (enemy.isRemoteMirror) {
    if (type === 'car') return;   // the host's own traffic handles its NPCs
    mirrorHitCosmetics(enemy, type);
    if (window.multiplayer) window.multiplayer.sendEnemyHit(enemy.netId, dmg, knockback, type, false);
    return;
  }
  const srcPos = (attacker && attacker.pos) || player.pos;
  const remoteId = attacker ? attacker.id : null;
  enemy.lastHitType = type;

  // 1a. BERSERK NEVER HURTS CIVILIANS: the hockey-stick rampage just shoves them out of the way
  //     (no damage, no penalty). Requested by the game's #1 player.
  const attackerBerserk = attacker ? !!attacker.berserk : state.isBerserk;
  if (enemy.kind === 'civilian' && attackerBerserk && type !== 'car') {
    shoveCivilianAside(enemy, srcPos);
    return;
  }

  // 1. INNOCENT CIVILIAN HIT HANDLING
  if (enemy.kind === 'civilian') {
    enemy.hp -= dmg;
    enemy.flinchTimer = 0.25;
    enemy.isFleeing = true;
    enemy.fleeTimer = 6.0;

    // Score penalty goes to whoever threw the punch (a car isn't anybody's punch)
    if (type !== 'car') creditScore({ ev: 'civ_hit' }, remoteId);
    setEnemyTint(enemy, 0x22c55e); // gentle green warning flash
    enemy.hitFlashTimer = 0.12;

    // Update 3D overhead health bar
    if (enemy.rig && enemy.rig.updateNameplate) {
      enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, false);
    }

    // Knockback physics
    const pos = enemy.rig ? enemy.rig.root.position : enemy.sprite.position;
    _knockDir.subVectors(pos, srcPos); _knockDir.y = 0;
    if (_knockDir.lengthSq() > 1e-6) _knockDir.normalize();
    enemy.vx = _knockDir.x * knockback * 0.9;
    enemy.vz = _knockDir.z * knockback * 0.9;
    spawnDebris(pos.x, 1.0, pos.z, 0x38bdf8, 12, 6);

    // CRITICAL USER CONSTRAINT: don't reset combos for attacking civilians, just lose points!

    if (enemy.hp <= 0 && !enemy.isDead) {
      killEnemy(enemy, false, attacker);
    }
    return;
  }

  // 2. BODY SNATCHER UNMASKING ON IMPACT
  if (enemy.kind === 'snatcher' && !enemy.unmasked) {
    exposeBodySnatcher(enemy);
  }

  // 3. HOSTILE ROBOT OR EXPOSED SNATCHER HIT (with Robot SHIELD_BRACE tactical block & heavy guard-shatter!)
  let finalDmg = dmg;
  if (enemy.kind === 'robot' && enemy.isBracing) {
    if (type === 'heavy' || type === 'kick' || type === 'slam' || attackerBerserk) {
      // Heavy Hook / Kick / Slam SHATTERS the robot's forearm shield!
      enemy.isBracing = false;
      enemy.braceTimer = 0;
      finalDmg = Math.round(dmg * 1.25);
      enemy.flinchTimer = 0.36;
      const bp = enemy.rig && enemy.rig.root ? enemy.rig.root.position : player.pos;
      spawnImpactRing(bp.x, bp.y + 1.35, bp.z, 0xfacc15);
    } else {
      // Light jab partially blocked by crossed titanium forearms -> metallic sparks!
      finalDmg = Math.max(4, Math.round(dmg * 0.45));
      knockback *= 0.35;
      const bp = enemy.rig && enemy.rig.root ? enemy.rig.root.position : player.pos;
      spawnImpactRing(bp.x, bp.y + 1.30, bp.z, 0x38bdf8);
    }
  } else {
    enemy.flinchTimer = 0.22;
    // Surviving robot may raise SHIELD_BRACE after absorbing a jab!
    if (enemy.kind === 'robot' && !enemy.isCityBoss && !enemy.isStaggered && (enemy.braceCd || 0) <= 0 && Math.random() < 0.38) {
      enemy.isBracing = true;
      enemy.braceTimer = 0.85;
      enemy.braceCd = 3.2;
      enemy.windupTimer = 0;
      enemy.isPunching = false;
    }
  }
  enemy.hp -= finalDmg;
  enemy.lastAttacker = 'player';
  enemy.lastAttackerTime = Date.now();

  if (enemy.kind === 'robot') {
    audio.playRobotClank();
  }

  // Update 3D overhead health bar
  if (enemy.rig && enemy.rig.updateNameplate) {
    enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, enemy.isStaggered);
  }

  // Check for Staggered Glory Kill Threshold (low HP)
  if (enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.32) {
    enemy.isStaggered = true;
    enemy.staggerTimer = 4.5;
    setEnemyTint(enemy, 0xffea00); // Flashing gold
    if (enemy.rig && enemy.rig.updateNameplate) {
      enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, true);
    }
  } else {
    // Normal flash on hit
    setEnemyTint(enemy, enemy.kind === 'snatcher' ? 0xc026d3 : 0xff2222);
    enemy.hitFlashTimer = 0.11;
  }

  // Update Boss Bar if Mini-Boss
  if (enemy.isSkyBoss) {
    const bossBar = document.getElementById('sky-boss-bar-fill');
    if (bossBar) {
      const pct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
      bossBar.style.width = `${pct}%`;
    }
  }

  // Knockback physics (away from whoever hit it)
  const pos = enemy.rig ? enemy.rig.root.position : enemy.sprite.position;
  _knockDir.subVectors(pos, srcPos); _knockDir.y = 0;
  if (_knockDir.lengthSq() > 1e-6) _knockDir.normalize();
  enemy.vx = _knockDir.x * knockback;
  enemy.vz = _knockDir.z * knockback;

  // Particle debris: Sparks for robot, alien purple slime for snatcher
  if (enemy.kind === 'robot') {
    spawnDebris(pos.x, 1.0, pos.z, 0x00f0ff, 22, 9);
    spawnDebris(pos.x, 1.0, pos.z, 0xf59e0b, 12, 7);
  } else if (enemy.kind === 'snatcher') {
    spawnDebris(pos.x, 1.0, pos.z, 0xc026d3, 24, 8);
  } else {
    spawnDebris(pos.x, 1.0, pos.z, 0xb91c1c, 18, 8);
  }

  if (enemy.hp <= 0 && !enemy.isDead) {
    killEnemy(enemy, false, attacker);
  }
}

function killEnemy(enemy, isGlory = false, attacker) {
  if (enemy.isDead) return;
  if (enemy.isRemoteMirror) {
    // Guest glory kill: the host performs the KO and credits us
    if (isGlory && window.multiplayer) window.multiplayer.sendEnemyHit(enemy.netId, 0, 0, 'glory', true);
    enemy.isStaggered = false;
    return;
  }
  const remoteId = attacker ? attacker.id : null;
  enemy.isDead = true;
  enemy.isKnockedOut = true;
  enemy.koProgress = 0;

  const pos = enemy.rig ? enemy.rig.root.position : enemy.sprite.position;

  // 1. CIVILIAN KO PENALTY
  if (enemy.kind === 'civilian') {
    if (enemy.lastHitType !== 'car') creditScore({ ev: 'civ_ko' }, remoteId);
    spawnDebris(pos.x, 1.0, pos.z, 0x38bdf8, 20, 7);
    // Combos are NOT reset
  } else if (enemy.kind === 'snatcher') {
    // 2. BODY SNATCHER DEFEAT (+400 PTS / +600 Glory)
    creditScore({ ev: 'ko', kind: 'snatcher', glory: !!isGlory }, remoteId);
    spawnDebris(pos.x, 1.0, pos.z, 0xc026d3, 44, 11);
  } else {
    // 3. ROBOT DEFEAT (+250 PTS / +500 Glory)
    creditScore({ ev: 'ko', kind: 'robot', glory: !!isGlory }, remoteId);
    spawnDebris(pos.x, 1.0, pos.z, 0x00f0ff, 32, 10);
    spawnDebris(pos.x, 1.0, pos.z, 0xf59e0b, 20, 8);
  }

  if (enemy.isDeckEnemy) {
    onDeckEnemyDefeated(enemy);
  }
  if (enemy.isUfoDeckGuard && typeof onUfoGuardDefeated === 'function') {
    onUfoGuardDefeated(enemy);
  }

  // Hide overhead nameplate upon KO
  if (enemy.rig && enemy.rig.nameplateSprite) {
    enemy.rig.nameplateSprite.visible = false;
  }

  // Clean up mesh and pooled nameplate/materials after dramatic knockout fall
  setTimeout(() => {
    disposeFighterRig(enemy.rig);

    // Clean up mesh and pooled nameplate/materials after dramatic knockout fall
    // (Emergencies now drive city action — keep ambient streets calm with only 2-4 stray foes!)
    if (!enemy.isMissionGuard && !enemy.isEmergencyEnemy && !enemy.isDeckEnemy && !enemy.isUfoDeckGuard && enemy.kind !== 'hero' && enemy.kind !== 'civilian') {
      const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;
      const maxStray = Math.max(2, Math.min(5, Math.round(cfg.targetEnemies * (1 - cfg.civilianRatio))));
      let aliveStray = 0;
      for (let k = 0; k < enemies.length; k++) {
        const e = enemies[k];
        if (!e.isDead && !e.isMissionGuard && !e.isEmergencyEnemy && !e.isDeckEnemy && !e.isUfoDeckGuard && e.kind !== 'civilian' && e.kind !== 'hero') aliveStray++;
      }
      if (aliveStray < maxStray) {
        setTimeout(() => spawnSingleReinforcement(), 4500);
      }
    }

    const eIdx = enemies.indexOf(enemy);
    if (eIdx !== -1) enemies.splice(eIdx, 1);
  }, 2400);
}

// ---------------------------------------------------------------------------
// SCORE CREDIT — points go to whoever landed the blow (local, or a guest via the host)
// ---------------------------------------------------------------------------
function creditScore(ev, remoteId) {
  if (remoteId) {
    if (window.multiplayer) window.multiplayer.sendScoreEvent(remoteId, ev);
  } else {
    applyScoreEvent(ev);
  }
}

function applyScoreEvent(ev) {
  const scoreEl = document.getElementById('hud-score');
  if (ev.ev === 'civ_hit' || ev.ev === 'civ_ko') {
    state.score = Math.max(0, state.score - (ev.ev === 'civ_hit' ? 100 : 250));
    if (scoreEl) scoreEl.innerText = state.score;
    audio.playPenaltySound();
    audio.playCivilianGasp();
  } else if (ev.ev === 'ko') {
    const snatcher = ev.kind === 'snatcher';
    state.kills++;
    state.score += snatcher ? (ev.glory ? 600 : 400) : (ev.glory ? 500 : 250);
    document.getElementById('hud-kills').innerText = state.kills;
    if (scoreEl) scoreEl.innerText = state.score;
    if ((state.superpower || 'strength') === 'strength') {
      state.rage = Math.min(100, state.rage + (snatcher ? 30 : 25));
      updateRageBar();
      if (state.rage >= 100 && !state.isBerserk) activateBerserkMode();
    }
    setFaceExpression('grin', snatcher ? 1.5 : 1.4);
    audio.playImpact('heavy');
  }
}

// ---------------------------------------------------------------------------
// HOST-AUTHORITATIVE NPC SYNC
// Snapshot row: [netId, kind, archIdx, x, y, z, rotY, hp, maxHp, flags, guardName]
// flags: 1 punching, 2 staggered, 4 unmasked, 8 dead, 16 fleeing, 32 guard, 64 flinch
// ---------------------------------------------------------------------------
const r2 = v => Math.round(v * 100) / 100;

function buildEnemySnapshot() {
  const rows = [];
  for (const e of enemies) {
    if (!e.rig || e.isDeckEnemy || e.isRemoteMirror) continue;
    if (e.isDead && e.koProgress >= 1) continue;   // KO animation finished on our side
    const p = e.rig.root.position;
    let f = 0;
    if (e.isPunching) f |= 1;
    if (e.isStaggered) f |= 2;
    if (e.unmasked) f |= 4;
    if (e.isDead) f |= 8;
    if (e.isFleeing) f |= 16;
    if (e.isMissionGuard) f |= 32;
    if (e.flinchTimer > 0) f |= 64;
    rows.push([e.netId, e.kind[0], e.archIdx || 0, r2(p.x), r2(p.y), r2(p.z), r2(e.rig.root.rotation.y),
    Math.round(e.hp), e.maxHp, f, e.isMissionGuard ? e.name : 0]);
  }
  return rows;
}

const mirrorsById = new Map();

function removeMirror(e, delayMs) {
  mirrorsById.delete(e.netId);
  const kill = () => {
    disposeFighterRig(e.rig);
    const i = enemies.indexOf(e);
    if (i !== -1) enemies.splice(i, 1);
  };
  if (delayMs) setTimeout(kill, delayMs); else kill();
}

function nearLocal(e, r) {
  const p = e.rig.root.position;
  return Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < r;
}

function applyEnemySnapshot(rows) {
  const seen = new Set();
  let created = 0;
  for (const row of rows) {
    const [id, k, arch, x, y, z, ry, hp, maxHp, f, guardName] = row;
    seen.add(id);
    let e = mirrorsById.get(id);
    if (!e) {
      if (f & 8) continue;   // never create an already-dead mirror
      // Building a fighter rig is expensive; spread a big initial batch over several
      // snapshots (8 per 100 ms) instead of hitching one frame on join.
      if (created >= 8) continue;
      created++;
      const kind = k === 'c' ? 'civilian' : (k === 's' ? 'snatcher' : 'robot');
      e = spawnEnemy(x, z, kind, arch, !!(f & 32), guardName || null);
      e.isMissionGuard = false; e.guardAnchor = null;   // guarding is the host's business
      e.netId = id;
      e.isRemoteMirror = true;
      e.netTarget = new THREE.Vector3(x, y, z);
      e.netMoving = false;
      e.rig.root.position.set(x, y, z);
      e.rig.root.rotation.y = ry;
      mirrorsById.set(id, e);
    }
    if (e.isDead) continue;
    e.netMoving = Math.hypot(x - e.netTarget.x, z - e.netTarget.z) > 0.03;
    e.netTarget.set(x, y, z);
    e.netRotY = ry;
    e.netPunching = !!(f & 1);
    e.isFleeing = !!(f & 16);
    if (f & 64) e.flinchTimer = Math.max(e.flinchTimer, 0.12);
    if (e.hp !== hp || e.maxHp !== maxHp) {
      e.hp = hp; e.maxHp = maxHp;
      if (e.rig.updateNameplate) e.rig.updateNameplate(hp, maxHp, !!(f & 2));
    }
    if ((f & 2) && !e.isStaggered) { e.isStaggered = true; }
    else if (!(f & 2) && e.isStaggered) { e.isStaggered = false; restoreEnemyTint(e); }
    if ((f & 4) && !e.unmasked) {
      e.unmasked = true;
      if (e.rig.unmaskSnatcher) e.rig.unmaskSnatcher();
      if (nearLocal(e, 20)) { audio.playAlienScreech(); triggerScreenShake(10); }
    }
    if (f & 8) mirrorKO(e);
  }
  // Anything the host no longer reports was despawned (or finished its KO)
  mirrorsById.forEach((e, id) => {
    if (!seen.has(id)) removeMirror(e, e.isDead ? 2400 : 0);
  });
}

function mirrorKO(e) {
  if (e.isDead) return;
  e.isDead = true;
  e.isKnockedOut = true;
  e.koProgress = 0;
  e.isStaggered = false;
  restoreEnemyTint(e);
  if (e.rig && e.rig.nameplateSprite) e.rig.nameplateSprite.visible = false;
  const pos = e.rig.root.position;
  const col = e.kind === 'snatcher' ? 0xc026d3 : (e.kind === 'civilian' ? 0x38bdf8 : 0x00f0ff);
  spawnDebris(pos.x, 1.0, pos.z, col, 30, 10);
  if (nearLocal(e, 40)) audio.playImpact('heavy');
  removeMirror(e, 2400);
}

function shoveCivilianAside(enemy, srcPos) {
  const pos = enemy.rig.root.position;
  let ax = pos.x - srcPos.x, az = pos.z - srcPos.z;
  const L = Math.hypot(ax, az) || 1; ax /= L; az /= L;
  // Mostly sideways, a bit away: they step out of your path rather than flying down the street
  const side = (Math.random() < 0.5 ? 1 : -1);
  const sx = -az * side, sz = ax * side;
  enemy.vx = (sx * 0.8 + ax * 0.45) * 7.5;
  enemy.vz = (sz * 0.8 + az * 0.45) * 7.5;
  enemy.isFleeing = true;
  enemy.fleeTimer = Math.max(enemy.fleeTimer || 0, 2.5);
  enemy.flinchTimer = 0.12;
  spawnDebris(pos.x, 1.1, pos.z, 0xffffff, 8, 4);   // little white "whoosh", not a hit spark
}

function mirrorHitCosmetics(e, type) {
  const pos = e.rig.root.position;
  e.flinchTimer = 0.22;
  if (e.kind === 'civilian' && state.isBerserk) {
    spawnDebris(pos.x, 1.1, pos.z, 0xffffff, 8, 4);   // host will shove them aside
    return;
  }
  if (e.kind === 'civilian') {
    setEnemyTint(e, 0x22c55e);
    audio.playCivilianGasp();
    spawnDebris(pos.x, 1.0, pos.z, 0x38bdf8, 12, 6);
  } else {
    if (e.kind === 'robot') audio.playRobotClank();
    if (!e.isStaggered) setEnemyTint(e, e.kind === 'snatcher' ? 0xc026d3 : 0xff2222);
    spawnDebris(pos.x, 1.0, pos.z, e.kind === 'snatcher' ? 0xc026d3 : 0x00f0ff, 18, 8);
  }
  e.hitFlashTimer = 0.11;
}

function updateMirrorEnemy(e, dt) {
  const rig = e.rig, p = rig.root.position;
  if (e.hitFlashTimer > 0) {
    e.hitFlashTimer -= dt;
    if (e.hitFlashTimer <= 0 && !e.isDead && !e.isStaggered) restoreEnemyTint(e);
  }
  const gap = p.distanceTo(e.netTarget);
  if (gap > 12) p.copy(e.netTarget); else p.lerp(e.netTarget, Math.min(1, dt * 10));
  let dy = (e.netRotY || 0) - rig.root.rotation.y;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  rig.root.rotation.y += dy * Math.min(1, dt * 12);

  if (e.flinchTimer > 0) {
    e.flinchTimer -= dt;
    rig.torsoPivot.rotation.x = 0.35; rig.headPivot.rotation.x = -0.3;
  } else {
    rig.torsoPivot.rotation.x = 0; rig.headPivot.rotation.x = 0;
  }
  if (e.isStaggered) {
    const nowMs = Date.now();
    const flash = Math.sin(nowMs * 0.02) > 0 ? 1 : 0;
    if (e._lastStaggerFlash !== flash) {
      e._lastStaggerFlash = flash;
      setEnemyTint(e, flash ? 0xffea00 : 0xef4444);
    }
    rig.torsoPivot.rotation.x = 0.3;
    rig.headPivot.rotation.z = Math.sin(nowMs * 0.007) * 0.25;
    rig.leftArmPivot.rotation.x = -0.3; rig.rightArmPivot.rotation.x = -0.3;
    return;
  }
  e._lastStaggerFlash = -1;

  const calm = e.kind === 'civilian' || (e.kind === 'snatcher' && !e.unmasked);
  if (e.netMoving || gap > 0.08) {
    const rate = e.isFleeing ? 5.5 : (calm ? 2.8 : 3.8);
    const amp = e.isFleeing ? 0.7 : (calm ? 0.45 : 0.6);
    e.walkPhase += dt * (e.speed || 2.6) * rate;
    const s = Math.sin(e.walkPhase) * amp;
    rig.leftLegPivot.rotation.x = s; rig.leftCalfPivot.rotation.x = Math.max(0, -s * 0.6);
    rig.rightLegPivot.rotation.x = -s; rig.rightCalfPivot.rotation.x = Math.max(0, s * 0.6);
    if (calm || e.isFleeing) {
      rig.leftArmPivot.rotation.set(-s * 0.6, 0, 0.08);
      rig.rightArmPivot.rotation.set(s * 0.6, 0, -0.08);
    }
  } else {
    rig.leftLegPivot.rotation.x = 0.1; rig.leftCalfPivot.rotation.x = 0;
    rig.rightLegPivot.rotation.x = -0.15; rig.rightCalfPivot.rotation.x = 0.1;
  }
  if (calm) return;

  if (e.netPunching && !e.isPunching) {
    e.isPunching = true; e.attackProg = 0;
    e.punchArm = Math.random() > 0.4 ? 'right' : 'left';
    if (nearLocal(e, 15)) audio.playPunch(0.9, false);
  }
  if (e.isPunching) {
    e.attackProg += dt * 3.2;
    const reach = Math.sin(Math.min(1, e.attackProg) * Math.PI);
    const [A, AF, B, BF, sgn] = e.punchArm === 'right'
      ? [rig.rightArmPivot, rig.rightForearmPivot, rig.leftArmPivot, rig.leftForearmPivot, -1]
      : [rig.leftArmPivot, rig.leftForearmPivot, rig.rightArmPivot, rig.rightForearmPivot, 1];
    A.rotation.x = -1.3 - reach * 0.65; AF.rotation.x = -0.2 - reach * 0.75;
    B.rotation.x = -1.2; BF.rotation.x = -0.8;
    rig.torsoPivot.rotation.y = sgn * reach * 0.35;
    if (e.attackProg >= 1) { e.isPunching = false; e.attackProg = 0; }
  } else {
    const sway = Math.sin(Date.now() * 0.004) * 0.08;
    rig.leftArmPivot.rotation.set(-1.15 + sway, 0.3, 0.15);
    rig.leftForearmPivot.rotation.set(-0.85, 0, 0);
    rig.rightArmPivot.rotation.set(-1.25 - sway, -0.3, -0.15);
    rig.rightForearmPivot.rotation.set(-0.85, 0, 0);
  }
}

// Host side: a guest landed a blow on one of our NPCs
function applyNetEnemyHit(msg) {
  const e = enemies.find(x => x.netId === msg.nid && !x.isRemoteMirror);
  if (!e || e.isDead || e.isKnockedOut) return;
  const rp = window.multiplayer && window.multiplayer.remotePlayers.get(msg.from);
  const pos = rp ? rp.eyePos.clone() : player.pos.clone();
  const attacker = { id: msg.from, pos, berserk: !!(rp && rp.isBerserk) };
  if (msg.glory) {
    if (e.isStaggered) killEnemy(e, true, attacker);
    return;
  }
  const dmg = Math.max(0, Math.min(500, Number(msg.dmg) || 0));
  const kb = Math.max(0, Math.min(40, Number(msg.kb) || 0));
  hitEnemy(e, dmg, kb, msg.atype || 'punch', attacker);
}

// Guest side: one of the host's robots punched us
function applyNetEnemyDamage(dmg) {
  if (state.isDead) return;
  if (city && player.pos.y <= 50 && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y)) return;
  damagePlayer(Math.max(0, Math.min(200, Number(dmg) || 0)));
  audio.playImpact('punch');
}

// Role transitions
function netBecomeGuest() {
  // Drop our own ambient NPCs; the host's city replaces them. Keep our mission guards & deck fights.
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.isRemoteMirror || e.isMissionGuard || e.isDeckEnemy) continue;
    if (e.rig && e.rig.root) scene.remove(e.rig.root);
    enemies.splice(i, 1);
  }
  state.gloryTarget = null;
}

function netBecomeHost() {
  // Host left or we went offline: adopt the mirrors as our own NPCs and keep playing
  mirrorsById.forEach(e => {
    e.isRemoteMirror = false;
    e.netTarget = null;
    if (!e.isDead) {
      restoreEnemyTint(e);
      if (e.rig.updateNameplate) e.rig.updateNameplate(e.hp, e.maxHp, e.isStaggered);
    }
  });
  mirrorsById.clear();
}

window.buildEnemySnapshot = buildEnemySnapshot;
window.applyEnemySnapshot = applyEnemySnapshot;
window.applyNetEnemyHit = applyNetEnemyHit;
window.applyNetEnemyDamage = applyNetEnemyDamage;
window.applyScoreEvent = applyScoreEvent;
window.netBecomeGuest = netBecomeGuest;
window.netBecomeHost = netBecomeHost;

function isOnCnObservationDeck(x, y, z) {
  return !!state.onObservationDeck;
}

function syncPowerFxOverlay() {
  const fx = document.getElementById('power-fx-overlay');
  if (!fx) return;
  fx.classList.toggle('flight-active', !!state.isPlayerFlying);
  fx.classList.toggle('speed-active', !!state.isFlashSpeeding);
}

function togglePlayerFlight(enable) {
  if ((state.superpower || 'strength') !== 'flight') {
    state.isPlayerFlying = false;
    syncPowerFxOverlay();
    return;
  }
  if (enable) {
    if (state.powerExhausted || state.powerEnergy < 16) {
      showAnnouncement('⚡ FLIGHT ENERGY RECHARGING — WAIT A SECOND!', 1200);
      return;
    }
    if (!state.isPlayerFlying) {
      state.isPlayerFlying = true;
      player.isGrounded = false;
      player.velocity.y = Math.max(player.velocity.y, 10.5);
      player.pos.y += 0.25;
      if (audio && audio.playHeroTakeoff) audio.playHeroTakeoff(0);
      showAnnouncement('🦅 SKY FLIGHT ENGAGED! [W/A/S/D] FLY • [SPACE] UP • [C] DOWN • [SHIFT] LAND', 2200);
    }
  } else if (state.isPlayerFlying) {
    state.isPlayerFlying = false;
    player.velocity.y = Math.min(player.velocity.y, 0);
  }
  syncPowerFxOverlay();
  updateRageBar();
}

function setPlayerSuperpower(pwr) {
  const next = (pwr === 'flight' || pwr === 'speed') ? pwr : 'strength';
  if (state.inGame && state.superpower === next) {
    syncPowerFxOverlay();
    updateRageBar();
    return;
  }
  if (state.onUfo && typeof exitUfoPilotImmediate === 'function') exitUfoPilotImmediate();
  state.superpower = next;
  state.isPlayerFlying = false;
  state.isFlashSpeeding = false;
  state.powerEnergy = 100;
  state.powerExhausted = false;
  if (next !== 'strength') {
    state.rage = 0;
    if (state.isBerserk) {
      state.isBerserk = false;
      state.berserkTimer = 0;
      if (audio && audio.stopOCanada) audio.stopOCanada();
      if (audio && audio.startMusic && state.inGame) audio.startMusic();
      const bOverlay = document.getElementById('berserk-overlay');
      if (bOverlay) bOverlay.style.opacity = '0';
    }
  }
  syncPowerFxOverlay();
  updateRageBar();
}
window.setPlayerSuperpower = setPlayerSuperpower;

function activateBerserkMode() {
  if ((state.superpower || 'strength') !== 'strength') return;
  state.isBerserk = true;
  state.berserkTimer = 16.0;
  showAnnouncement("🍁 CANADIAN BERSERK RAGE! HOCKEY STICK READY! 🍁");
  audio.playBerserkRage();
  audio.stopMusic();
  audio.startOCanada();
  const bOverlay = document.getElementById('berserk-overlay');
  if (bOverlay) bOverlay.style.opacity = '1';
}

function updateRageBar() {
  const cont = document.getElementById('rage-meter-container');
  const lbl = document.getElementById('rage-bar-label');
  const fill = document.getElementById('rage-bar-fill');
  const pwr = state.superpower || 'strength';
  if (cont) {
    if (cont.dataset.power !== pwr) cont.dataset.power = pwr;
    cont.classList.toggle('exhausted', pwr !== 'strength' && !!state.powerExhausted);
  }
  if (pwr === 'flight') {
    if (lbl) {
      lbl.innerText = state.powerExhausted
        ? '🦅 RECHARGING…'
        : (state.isPlayerFlying ? '🦅 FLYING [SHIFT: LAND]' : '🦅 FLIGHT [SHIFT / 2×SPACE]');
    }
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, state.powerEnergy))}%`;
  } else if (pwr === 'speed') {
    if (lbl) {
      lbl.innerText = state.powerExhausted
        ? '⚡ RECHARGING…'
        : (state.isFlashSpeeding ? '⚡ FLASH SPEED!' : '⚡ SPEED [HOLD SHIFT]');
    }
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, state.powerEnergy))}%`;
  } else {
    if (lbl) lbl.innerText = state.isBerserk ? '🍁 HOCKEY BERSERK!' : '🍁 BERSERK RAGE';
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, state.rage))}%`;
  }
}

// ============================================================================
// HUD FACE & 3D ARMS ANIMATIONS
// ============================================================================
const faceCanvas = document.getElementById('hud-face-canvas');
const faceCtx = faceCanvas.getContext('2d');
faceCtx.imageSmoothingEnabled = false;
let lastFaceStateKey = '';

function drawFace() {
  const lookOffset = Math.sin(Date.now() * 0.003) > 0.4 ? 2 : 0;
  const faceKey = `${state.faceExpression}|${state.isBerserk ? 1 : 0}|${state.health < 50 ? 1 : 0}|${lookOffset}`;
  if (faceKey === lastFaceStateKey) return;
  lastFaceStateKey = faceKey;
  if (window.FOD2_PBR && window.FOD2_PBR.drawTacticalPortrait) {
    window.FOD2_PBR.drawTacticalPortrait(faceCtx, state.faceExpression, state.isBerserk, state.health, lookOffset);
    return;
  }

  faceCtx.fillStyle = '#101217';
  faceCtx.fillRect(0, 0, 72, 72);

  // Fighter head
  faceCtx.fillStyle = '#d99e6b';
  faceCtx.fillRect(18, 18, 36, 42);

  // Hair
  faceCtx.fillStyle = '#78350f';
  faceCtx.fillRect(16, 12, 40, 12);
  faceCtx.fillRect(16, 12, 6, 26);
  faceCtx.fillRect(50, 12, 6, 26);

  // Eyes
  faceCtx.fillStyle = '#fff';
  faceCtx.fillRect(22, 28, 9, 6);
  faceCtx.fillRect(41, 28, 9, 6);
  faceCtx.fillStyle = state.isBerserk ? '#ff0000' : '#0284c7';
  faceCtx.fillRect(24 + lookOffset, 29, 5, 5);
  faceCtx.fillRect(43 + lookOffset, 29, 5, 5);

  // Mouth
  if (state.faceExpression === 'grin' || state.isBerserk) {
    faceCtx.fillStyle = '#fff';
    faceCtx.fillRect(26, 46, 20, 6);
    faceCtx.fillStyle = '#220000';
    faceCtx.fillRect(26, 46, 20, 1);
  } else if (state.faceExpression === 'hurt') {
    faceCtx.fillStyle = '#450a0a';
    faceCtx.fillRect(28, 45, 16, 8);
  } else {
    faceCtx.fillStyle = '#92400e';
    faceCtx.fillRect(28, 47, 16, 3);
  }

  // Blood cuts on face
  if (state.health < 50) {
    faceCtx.fillStyle = '#dc2626';
    faceCtx.fillRect(20, 22, 4, 10);
    faceCtx.fillRect(44, 40, 6, 4);
  }
}

function setFaceExpression(expr, duration = 0.8) {
  state.faceExpression = expr;
  state.faceTimer = duration;
}

// 3D Arms Bobbing & Procedural Swing Animation
// ---------------------------------------------------------------------------
// Viewmodel animation: anticipation -> snap -> hold -> recover, look-sway,
// walk/sprint bob, landing dip, alternating 1-2 jabs, torso twist on hooks.
// ---------------------------------------------------------------------------
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
const clamp01 = t => Math.min(1, Math.max(0, t));

// Returns -windupDepth..1: small pull-back, explosive extension, brief hold, smooth recovery
function strikeCurve(p, windup, strike, hold, depth = 0.22) {
  if (p < windup) return -depth * easeInOutSine(p / windup);
  if (p < strike) return -depth + (1 + depth) * easeOutCubic((p - windup) / (strike - windup));
  if (p < hold) return 1;
  return 1 - easeInOutSine((p - hold) / (1 - hold));
}

// Guard pose (right hand; left hand is mirrored). Values in camera space.
const GUARD = { x: 0.265, y: -0.375, z: 0.02, rx: 0.44, ry: 0.14, rz: -0.62 };

const vm = {
  lastYaw: 0, lastPitch: 0, swayX: 0, swayY: 0,
  landDip: 0, wasGrounded: true, time: 0,
  jabHand: 'right', lastAttackId: 0
};

function lerpPose(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t,
    rx: a.rx + (b.rx - a.rx) * t, ry: a.ry + (b.ry - a.ry) * t, rz: a.rz + (b.rz - a.rz) * t
  };
}
function mirror(p) { return { x: -p.x, y: p.y, z: p.z, rx: p.rx, ry: -p.ry, rz: -p.rz }; }
function applyPose(obj, p, ox, oy) {
  obj.position.set(p.x + ox, p.y + oy, p.z);
  obj.rotation.set(p.rx, p.ry, p.rz);
}

// ---------------------------------------------------------------------------
// KICK: a whole-body move, not just a leg. Phases (fraction of the animation):
//   0.00-0.28 chamber : hips turn, knee lifts out to the side, torso starts leaning back/away
//   0.28-0.42 snap    : leg whips around and extends, body counter-leans hardest
//   0.42-0.56 hold    : contact
//   0.56-1.00 recover : leg retracts, body rights itself
// ---------------------------------------------------------------------------
function kickEnvelope(prog) {
  // 0..1 "how committed the body is" to the kick
  if (prog < 0.42) return easeInOutSine(prog / 0.42);
  if (prog < 0.56) return 1;
  return 1 - easeInOutSine((prog - 0.56) / 0.44);
}

// Body motion, applied to the CAMERA (in first person your eyes ride the torso).
// Right-leg kick: lean back + away to the left, standing leg bends, hips rotate.
function kickBodyPose(prog) {
  const b = kickEnvelope(prog);
  const snap = prog > 0.28 && prog < 0.5 ? Math.sin(((prog - 0.28) / 0.22) * Math.PI) : 0; // extra whip at extension
  return {
    fwd: -0.16 * b,               // torso leans back
    side: -0.14 * b,              // ...and away from the kicking leg
    drop: -0.1 * b - 0.03 * snap, // standing knee bends
    pitch: 0.075 * b,             // leaning back tips the view up
    yaw: 0.06 * b + 0.03 * snap,  // hips/shoulders rotate into the kick
    roll: 0.13 * b + 0.04 * snap  // head tilts away from the leg
  };
}

function updateKickLeg(prog) {
  const knee = kickLeg.userData.knee;
  let hipA, kneeA, arc;
  if (prog < 0.28) {
    const t = easeOutCubic(prog / 0.28);
    hipA = 1.15 * t; kneeA = -1.9 * t; arc = t;          // knee comes up and OUT to the side
  } else if (prog < 0.42) {
    const t = easeOutBack((prog - 0.28) / 0.14);
    hipA = 1.15 + 0.47 * t; kneeA = -1.9 * (1 - t); arc = 1 - t; // whips around to the front
  } else if (prog < 0.56) {
    hipA = 1.62; kneeA = 0; arc = 0;
  } else {
    const t = easeInOutSine((prog - 0.56) / 0.44);
    hipA = 1.62 * (1 - t); kneeA = -1.4 * Math.sin(t * Math.PI); arc = 0.5 * Math.sin(t * Math.PI);
  }
  kickLeg.visible = true;
  // yaw: leg swings in from the outside; roll: hip turned over like a roundhouse chamber
  kickLeg.rotation.set(hipA, 0.12 + 0.6 * arc, -0.15 - 0.5 * arc);
  knee.rotation.x = kneeA;
  kickLeg.userData.boot.rotation.x = -1.1 * clamp01((hipA - 1.0) / 0.62);
  return kickEnvelope(prog);
}

// Pre-allocated scratch poses for zero-allocation updateArmsRig()
const _armR = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const _armL = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const _armTmpA = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const _armTmpB = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const _poseSwingBack = { x: 0.34, y: -0.52, z: 0.12, rx: -0.35, ry: -0.35, rz: -1.1 };
const _poseHighGuard = { x: -0.21, y: -0.27, z: 0.04, rx: 0.68, ry: -0.08, rz: 0.75 };
const _poseRaised = { x: 0.25, y: -0.05, z: -0.05, rx: 1.0, ry: 0.1, rz: -0.6 };
const _poseSmashed = { x: 0.15, y: -0.1, z: -0.3, rx: -0.35, ry: 0.15, rz: -0.25 };
const _poseWound = { x: 0.3, y: -0.3, z: 0.04, rx: 0.5, ry: -0.15, rz: -0.9 };
const _poseLanded = { x: 0.22, y: -0.2, z: -0.42, rx: 0.12, ry: 1.2, rz: -1.55 };
const _poseJabExt = { x: 0.11, y: -0.19, z: -0.3, rx: 0.3, ry: 0.12, rz: -0.12 };

function copyPose(dst, src) {
  dst.x = src.x; dst.y = src.y; dst.z = src.z;
  dst.rx = src.rx; dst.ry = src.ry; dst.rz = src.rz;
  return dst;
}
function lerpPoseInto(dst, a, b, t) {
  dst.x = a.x + (b.x - a.x) * t; dst.y = a.y + (b.y - a.y) * t; dst.z = a.z + (b.z - a.z) * t;
  dst.rx = a.rx + (b.rx - a.rx) * t; dst.ry = a.ry + (b.ry - a.ry) * t; dst.rz = a.rz + (b.rz - a.rz) * t;
  return dst;
}
function mirrorInto(dst, p) {
  dst.x = -p.x; dst.y = p.y; dst.z = p.z;
  dst.rx = p.rx; dst.ry = -p.ry; dst.rz = -p.rz;
  return dst;
}

function updateArmsRig(dt) {
  armsRig.visible = !(state.onPlane || state.onUfo || state.telescopeActive || state.onStreetcar || state.onSubway || state.onTaxi || state.onCneRace);
  if (!armsRig.visible) return;
  vm.time += dt;

  // --- Look sway: hands lag behind camera rotation ---
  let dYaw = player.yaw - vm.lastYaw;
  let dPitch = player.pitch - vm.lastPitch;
  vm.lastYaw = player.yaw; vm.lastPitch = player.pitch;
  if (Math.abs(dYaw) > 1) dYaw = 0; // ignore teleports / respawn snaps
  const k = 1 - Math.exp(-dt * 10);
  vm.swayX += (THREE.MathUtils.clamp(dYaw * 1.8, -0.06, 0.06) - vm.swayX) * k;
  vm.swayY += (THREE.MathUtils.clamp(-dPitch * 1.8, -0.05, 0.05) - vm.swayY) * k;

  // --- Landing dip ---
  if (player.isGrounded && !vm.wasGrounded) vm.landDip = 0.07;
  vm.wasGrounded = player.isGrounded;
  vm.landDip *= Math.exp(-dt * 9);

  // --- Run bob (figure-eight) + breathing ---
  const sprinting = true;
  const bobAmt = Math.min(1, Math.abs(Math.sin(player.bobTimer)) + Math.abs(Math.cos(player.bobTimer))) * (player.bobTimer > 0.05 ? 1 : 0);
  const bobX = Math.sin(player.bobTimer * 0.5) * 0.012 * bobAmt;
  const bobY = -Math.abs(Math.sin(player.bobTimer * 0.5)) * 0.016 * bobAmt;
  const breathe = Math.sin(vm.time * 1.9) * 0.004;
  const ox = vm.swayX + bobX;
  const oy = vm.swayY + bobY + breathe - vm.landDip;

  armsRig.rotation.set(0, 0, 0);
  armsRig.position.set(0, 0, 0);

  // Brass knuckles visibility follows the equipped attack
  const brassOn = state.activeAttack === ATTACKS.HOOK;
  rightArm.userData.brass.visible = brassOn;
  leftArm.userData.brass.visible = brassOn;
  const skinVisor = (window.FOD_CUSTOM_SKIN && window.FOD_CUSTOM_SKIN.visor) || '#38bdf8';
  const ventCol = state.isBerserk ? '#ff3b30' : (state.isFlashSpeeding ? '#facc15' : (state.isPlayerFlying ? '#38bdf8' : skinVisor));
  if (rightArm.userData.energyVentMat) rightArm.userData.energyVentMat.color.set(ventCol);
  if (leftArm.userData.energyVentMat) leftArm.userData.energyVentMat.color.set(ventCol);

  const prog = state.isAttacking ? clamp01(state.attackProgress) : 0;
  const anim = state.currentAnimType;

  // ---------------- Berserk: hockey stick ----------------
  if (state.isBerserk) {
    rightArm.visible = false;
    leftArm.visible = false;
    if (state.isAttacking && anim === 'kick') {
      if (typeof hockeyStick !== 'undefined') hockeyStick.visible = false;
      updateKickLeg(prog);
      return;
    }
    kickLeg.visible = false;
    if (typeof hockeyStick !== 'undefined') {
      hockeyStick.visible = true;
      if (state.isAttacking) {
        if (prog < 0.28) {
          const w = easeInOutSine(prog / 0.28);
          hockeyStick.position.set(0.22 + w * 0.16, -0.26 + w * 0.20, -0.44 + w * 0.10);
          hockeyStick.rotation.set(-0.22 - w * 0.45, -0.42 - w * 0.30, 0.38 + w * 0.55);
        } else {
          const s = (prog - 0.28) / 0.72;
          const curve = easeOutCubic(Math.min(1, s * 1.6));
          hockeyStick.position.set(0.38 - curve * 0.82, -0.06 - curve * 0.30, -0.34 - Math.sin(s * Math.PI) * 0.36);
          hockeyStick.rotation.set(-0.67 + curve * 1.25, -0.72 + curve * 1.35, 0.93 - curve * 2.0);
        }
      } else {
        hockeyStick.position.set(0.22 + ox, -0.26 + oy, -0.44);
        hockeyStick.rotation.set(-0.22 + vm.swayY, -0.42 + vm.swayX, 0.38);
      }
    }
    return;
  }
  if (typeof hockeyStick !== 'undefined') hockeyStick.visible = false;

  rightArm.visible = true;
  leftArm.visible = true;
  kickLeg.visible = false;

  // Idle guard or full-forearm Superman Sky Flight posture (anchored cleanly to bottom-corner shoulders so arms never clip into floating hands!)
  const soar = state.isPlayerFlying ? (Math.sin(vm.time * 3.2) * 0.010) : 0;
  const activeGuard = state.isPlayerFlying
    ? { x: 0.235, y: -0.335 + soar, z: -0.145, rx: 0.16, ry: 0.14, rz: -0.38 }
    : GUARD;
  const R = copyPose(_armR, activeGuard);
  const L = mirrorInto(_armL, activeGuard);
  if (!state.isPlayerFlying && sprinting && player.bobTimer > 0.05) {
    const amp = state.isFlashSpeeding ? 0.125 : 0.07;
    const pump = Math.sin(player.bobTimer * 0.5) * amp;
    R.y -= 0.05; R.z += pump; R.rx -= (state.isFlashSpeeding ? 0.30 : 0.20);
    L.y -= 0.05; L.z -= pump; L.rx -= (state.isFlashSpeeding ? 0.30 : 0.20);
  }

  if (state.isAttacking) {
    if (anim === 'kick') {
      const b = updateKickLeg(prog);
      lerpPoseInto(R, R, _poseSwingBack, b);
      lerpPoseInto(L, L, _poseHighGuard, b);
    } else if (anim === 'slam') {
      let up, down;
      if (prog < 0.35) { up = easeOutCubic(prog / 0.35); down = 0; }
      else if (prog < 0.55) { up = 1; down = easeOutCubic((prog - 0.35) / 0.2); }
      else { up = 1 - easeInOutSine((prog - 0.55) / 0.45); down = up; }
      lerpPoseInto(_armTmpA, activeGuard, _poseRaised, up);
      lerpPoseInto(R, _armTmpA, _poseSmashed, down);
      mirrorInto(L, R);
    } else if (anim === 'heavy') {
      const a = strikeCurve(prog, 0.2, 0.45, 0.55, 0.3);
      const arc = Math.max(0, a);
      if (a < 0) lerpPoseInto(R, activeGuard, _poseWound, -a / 0.3);
      else lerpPoseInto(R, _poseWound, _poseLanded, arc);
      L.z += 0.04 * arc;
      L.x += 0.02 * arc;
      armsRig.rotation.y = 0.1 * a;
      armsRig.rotation.z = -0.04 * arc;
    } else {
      const e = strikeCurve(prog, 0.12, 0.34, 0.44, 0.18);
      const ext = Math.max(0, e);
      copyPose(_armTmpA, activeGuard);
      _armTmpA.z += 0.03;
      lerpPoseInto(_armTmpB, activeGuard, _armTmpA, Math.max(0, -e) / 0.18);
      const punch = lerpPoseInto(_armTmpA, _armTmpB, _poseJabExt, ext);
      const guardTight = copyPose(_armTmpB, activeGuard);
      guardTight.x -= 0.015;
      guardTight.z += 0.035 * ext;
      if (vm.jabHand === 'right') { copyPose(R, punch); mirrorInto(L, guardTight); }
      else { mirrorInto(L, punch); copyPose(R, guardTight); }
      armsRig.rotation.y = (vm.jabHand === 'right' ? 0.05 : -0.05) * ext;
    }
  }

  applyPose(rightArm, R, ox, oy);
  applyPose(leftArm, L, ox, oy);
}

// ============================================================================
// HUD UPDATES & SCREEN FX
// ============================================================================
function updateHUDWeapon() {
  const atk = state.activeAttack;
  document.getElementById('hud-attack-name').innerText = atk.name;
  document.getElementById('hud-attack-name').style.color = atk.color;
  document.getElementById('hud-attack-desc').innerText = atk.sub;

  for (let i = 1; i <= 4; i++) {
    const slot = document.querySelector(`.slot[data-slot="${i}"]`);
    if (slot) {
      if (state.unlocked[i]) {
        slot.className = 'slot unlocked';
        if (state.activeAttack.id === i) slot.classList.add('active');
      } else {
        slot.className = 'slot locked';
      }
    }
  }
}

function updateHUDHealth() {
  const hpEl = document.getElementById('hud-health');
  if (hpEl) hpEl.innerText = Math.max(0, Math.round(state.health));
  const hpBar = document.getElementById('hud-health-bar');
  if (hpBar) hpBar.style.width = `${Math.max(0, state.health)}%`;
  const arEl = document.getElementById('hud-armor');
  if (arEl) arEl.innerText = Math.max(0, Math.round(state.armor));
  const arBar = document.getElementById('hud-armor-bar');
  if (arBar) arBar.style.width = `${Math.max(0, state.armor)}%`;
}

function updateHUDScore() {
  const scoreEl = document.getElementById('hud-score');
  if (scoreEl) scoreEl.innerText = state.score;
  const killsEl = document.getElementById('hud-kills');
  if (killsEl) killsEl.innerText = state.kills;
  const boxesEl = document.getElementById('hud-boxes');
  if (boxesEl) boxesEl.innerText = `${state.boxesSmashed}/${state.totalBoxes}`;
}

function showHitMarker() {
  const hm = document.getElementById('hit-marker');
  hm.classList.add('active');
  setTimeout(() => hm.classList.remove('active'), 90);
}

function triggerScreenShake(amount = 14) {
  state.screenShake = amount;
}

function triggerDamageFlash() {
  const f = document.getElementById('damage-flash');
  f.style.opacity = '1';
  setTimeout(() => f.style.opacity = '0', 140);
}

function triggerSlamFlash() {
  const f = document.getElementById('slam-flash');
  f.style.opacity = '1';
  setTimeout(() => f.style.opacity = '0', 180);
}

// Peace Sanctuary Banner Controller (handled quietly via top-right pill indicator)
var peaceBannerTimer = null;
function triggerPeaceZoneBanner(insidePeace) {
  const banner = document.getElementById('peace-zone-banner');
  if (banner) banner.classList.add('hidden');
}

function registerCombo() {
  state.comboCount++;
  state.comboTimer = 2.2;
  const countEl = document.getElementById('combo-count');
  const titleEl = document.getElementById('combo-title');
  titleEl.innerText = state.comboCount > 4 ? '⚡ DEFENDER COMBO' : 'COMBO';
  countEl.innerText = `x${state.comboCount}`;
  titleEl.classList.add('combo-active');
  countEl.classList.add('combo-active');
  countEl.style.transform = 'scale(1.25)';
  setTimeout(() => countEl.style.transform = 'scale(1.0)', 100);
}

// ============================================================================
// MAIN LOOP & GAME PHYSICS
// ============================================================================
let lastTime = performance.now();
const shakeOffset = new THREE.Vector3();
const bodyRot = new THREE.Vector3(); // temporary camera rotation from body motion (kick)
const BASE_FOV = 78;
setupPostFX();
let fpsCount = 0;
let fpsTimer = 0;

const _hudAnimCache = {
  inited: false,
  fpsEl: null,
  minimapCanvas: null,
  minimapCtx: null,
  locEl: null,
  compassEl: null,
  towerDistEl: null,
  goalLabelEl: null,
  goalDistEl: null,
  goalRowEl: null,
  lastLoc: '',
  lastCompass: '',
  lastTowerText: '',
  lastTowerCol: '',
  lastGoalLabel: '',
  lastGoalDist: '',
  lastGoalCol: '',
  lastGoalBorder: '',
  lastGoalDisplay: ''
};

function initHudAnimCache() {
  if (_hudAnimCache.inited) return;
  _hudAnimCache.inited = true;
  _hudAnimCache.fpsEl = document.getElementById('fps-counter');
  _hudAnimCache.minimapCanvas = document.getElementById('minimap-canvas');
  if (_hudAnimCache.minimapCanvas && _hudAnimCache.minimapCanvas.getContext) {
    _hudAnimCache.minimapCtx = _hudAnimCache.minimapCanvas.getContext('2d');
  }
  _hudAnimCache.locEl = document.getElementById('minimap-location');
  _hudAnimCache.compassEl = document.getElementById('street-compass-hud');
  _hudAnimCache.towerDistEl = document.getElementById('tower-distance');
  _hudAnimCache.goalLabelEl = document.getElementById('minimap-goal-label');
  _hudAnimCache.goalDistEl = document.getElementById('minimap-goal-distance');
  _hudAnimCache.goalRowEl = document.getElementById('minimap-goal-row');
}

function updateNeighborhood() {
  if (!city || !city.landmarks) return;
  initHudAnimCache();
  const c = _hudAnimCache;
  const p = player.pos;
  const lms = city.landmarks;
  let name = "DOWNTOWN TORONTO";

  if (islands && islands.isInsideIslands(p.x, p.z)) {
    name = islands.getNeighborhood(p.x, p.z);
  } else if (state.onFerry) {
    name = "TORONTO HARBOUR FERRY";
  } else if (state.onCneRace) {
    name = "🏁 CNE F1 GRAND PRIX";
  } else if (state.onTaxi && taxiController.toDest) {
    name = "BECK TAXI → " + taxiController.toDest.name.toUpperCase();
  } else if (isOnCnObservationDeck(p.x, p.y, p.z)) {
    name = p.y > 345.5 ? "CN TOWER • 348m 360° LOOKOUT" : "CN TOWER • 342m GLASS FLOOR";
  } else if (state.isPlayerFlying) {
    name = `TORONTO SKYLINE • FLIGHT (${Math.max(1, Math.round(p.y - EYE_HEIGHT))}m)`;
  } else if (p.z > 950 || (city.isInsideCentreIsland && city.isInsideCentreIsland(p.x, p.z))) {
    if (p.z > 1370) name = "CENTRE ISLAND BEACH & LAKE ONTARIO";
    else if (p.x > 215 && p.z > 1130 && p.z < 1330) {
      if (Math.hypot(p.x - 240, p.z - 1220) < 22) name = "PIZZA PIZZA • CENTREVILLE";
      else name = "CENTREVILLE AMUSEMENT PARK";
    }
    else if (p.x < 135 && p.z > 1140 && p.z < 1230) name = "WILLIAM MEANY HEDGE MAZE";
    else if (p.x < 40) name = "OLYMPIC ISLAND PARK";
    else if (p.z <= 1110) name = "CENTRE ISLAND FERRY TERMINAL";
    else name = "CENTRE ISLAND PARK & GARDENS";
  } else if (city.isInsidePeaceZone(p.x, p.z)) {
    name = "CN TOWER PLAZA";
  } else if (Math.hypot(p.x - 708, p.z - 295) < 55) {
    name = "JACK LAYTON FERRY TERMINAL";
  } else if (lms.roundhouse && Math.hypot(p.x - lms.roundhouse[0], p.z - lms.roundhouse[1]) < 65) {
    name = "ROUNDHOUSE PARK";
  } else if (lms.unionStation && Math.hypot(p.x - lms.unionStation[0], p.z - lms.unionStation[1]) < 85) {
    name = "UNION STATION / CORE";
  } else if (lms.royThomson && Math.hypot(p.x - lms.royThomson[0], p.z - lms.royThomson[1]) < 70) {
    name = "ENTERTAINMENT DISTRICT";
  } else if (lms.stLawrence && Math.hypot(p.x - lms.stLawrence[0], p.z - lms.stLawrence[1]) < 80) {
    name = "ST. LAWRENCE MARKET";
  } else if (lms.gooderham && Math.hypot(p.x - lms.gooderham[0], p.z - lms.gooderham[1]) < 65) {
    name = "BERCZY PARK / FLATIRON";
  } else if (p.z > 360) {
    name = "HARBOURFRONT / QUAY";
  } else if (p.x > 50 && p.x < 420 && p.z > -350 && p.z < 50) {
    name = "FINANCIAL DISTRICT";
  } else if (p.x < -200 && p.z < -100) {
    name = "ENTERTAINMENT DISTRICT";
  }

  if (c.locEl && c.lastLoc !== name) {
    c.lastLoc = name;
    c.locEl.innerText = name;
  }

  if (c.compassEl) {
    const stmt = getLocationCompassStatement();
    if (c.lastCompass !== stmt) {
      c.lastCompass = stmt;
      c.compassEl.innerText = stmt;
    }
  }
}

function toTitleCaseLabel(str) {
  return String(str || '').toLowerCase().replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase());
}

function getLocationCompassStatement() {
  const p = player.pos;
  const heading = (city && city.getCompassHeading) ? city.getCompassHeading(player.yaw) : 'North';
  if (state.onPlane) return `Harbour Skyway Flight - ${heading}`;
  if (state.onFerry) return `Toronto Harbour Ferry - ${heading}`;
  if (state.onStreetcar && streetcarController.activeCar && streetcarController.activeCar.route) {
    return `${streetcarController.activeCar.route.name || 'TTC Streetcar'} - ${heading}`;
  }
  if (state.onCneRace && window.cneRace && window.cneRace.getStreetStatus) {
    return `${window.cneRace.getStreetStatus()} - ${heading}`;
  }
  if (state.onTaxi && taxiController.toDest) {
    return `Beck Taxi - ${heading}`;
  }
  if (islands && islands.isInsideIslands(p.x, p.z)) {
    const rawIsl = islands.getNeighborhood(p.x, p.z) || 'Toronto Islands';
    return `${toTitleCaseLabel(rawIsl)} - ${heading}`;
  }
  if (city && city.getLocationStatement) {
    return city.getLocationStatement(p.x, p.z, p.y, player.yaw).text;
  }
  return `Downtown Toronto - ${heading}`;
}

const MINIMAP_LOGICAL_SIZE = 140;
let _mmLastDpr = 0;
function ensureMinimapCanvasSize(minimapCanvas) {
  if (!minimapCanvas) return 1;
  const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1, 2.0);
  const targetPx = Math.round(MINIMAP_LOGICAL_SIZE * dpr);
  if (minimapCanvas.width !== targetPx || minimapCanvas.height !== targetPx || _mmLastDpr !== dpr) {
    minimapCanvas.width = targetPx;
    minimapCanvas.height = targetPx;
    _mmLastDpr = dpr;
  }
  return dpr;
}

const _minimapDotPool = [];
const _minimapDots = [];
function pushMinimapDot(x, z, c, r, isPlayer, initial, yaw, isMission) {
  const idx = _minimapDots.length;
  let d = _minimapDotPool[idx];
  if (!d) {
    d = { x: 0, z: 0, c: '#ef4444', r: 3, isPlayer: false, initial: '', yaw: 0, isMission: false };
    _minimapDotPool[idx] = d;
  }
  d.x = x; d.z = z; d.c = c; d.r = r;
  d.isPlayer = !!isPlayer; d.initial = initial || ''; d.yaw = yaw || 0; d.isMission = !!isMission;
  _minimapDots.push(d);
}

let _minimapTimer = 1.0;
let _hudNbrTimer = 1.0;
let _hudSquadTimer = 1.0;
let _menuRenderAccum = 1.0;
const _kickOff = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);
  if (window._fodBenchActive) {
    lastTime = now;
    return;
  }
  initHudAnimCache();
  const hc = _hudAnimCache;

  const _rawDtMs = Math.max(0.1, now - lastTime);
  const dt = Math.min(_rawDtMs / 1000, 0.1);
  lastTime = now;

  // While the opaque Start/Pause Menu is open (and not benchmarking), throttle background city render so Hero Pedestal / UI gets 100% GPU!
  if ((!state.inGame || state.isPaused) && !window._fodBenchActive) {
    _menuRenderAccum += dt;
    if (_menuRenderAccum < (IS_PERF_HW ? 0.16 : 0.08)) return;
    _menuRenderAccum = 0;
  }
  const _diagT0 = (window.FOD_DIAG && state.inGame && !state.isPaused) ? performance.now() : 0;

  // FPS Counter (uses true unclamped wall-clock frame time so <10 FPS is never masked by 0.1s physics clamp)
  fpsCount++;
  fpsTimer += (_rawDtMs > 0 && _rawDtMs < 5000) ? (_rawDtMs * 0.001) : dt;
  if (fpsTimer >= 1.0) {
    if (hc.fpsEl) hc.fpsEl.innerText = `${Math.round(fpsCount / fpsTimer)} FPS`;
    fpsCount = 0;
    fpsTimer = 0;
  }

  // Undo last frame's shake / body-motion offsets so they never leak into the real state
  camera.position.sub(shakeOffset);
  shakeOffset.set(0, 0, 0);
  camera.rotation.x -= bodyRot.x; camera.rotation.y -= bodyRot.y; camera.rotation.z -= bodyRot.z;
  bodyRot.set(0, 0, 0);

  // Hit-stop: slow the simulation to a crawl for a few frames on impact
  let simDt = dt;
  if (state.hitStop > 0) {
    state.hitStop -= dt;
    simDt = dt * 0.06;
  }

  if (state.inGame && !state.isDead && !state.isPaused) {
    updatePlayer(simDt);
    applyCarKnockback(simDt);
    updateEnemies(simDt);
    if (window.cneRace && window.cneRace.update) window.cneRace.update(simDt);
    if (traffic && !(window.cneRace && window.cneRace.suppressTraffic)) traffic.update(simDt, trafficHooks);
    keepPeopleOutOfRailCut();
    updatePickups(simDt);
    updateParticles(simDt);
    updateCombatTimers(simDt);
    updateMission(simDt);
    updateElevator(simDt);
    updateFerry(simDt);
    updateTaxi(simDt);
    updatePorterFlight(simDt);
    updateAlienMothership(simDt);
    updateStreetcarRide(simDt);
    updateObservationDeck(simDt);
    updateTelescope(simDt);
    updateRotatingRestaurant(simDt);
    updateFireworks(simDt);
    if (window.multiplayer && window.multiplayer.update) {
      window.multiplayer.update(simDt);
    }
  } else if (window.multiplayer && window.multiplayer.connected && window.multiplayer.remotePlayers.size > 0) {
    updateEnemies(dt);
    keepPeopleOutOfRailCut();
    updateParticles(dt);
    window.multiplayer.update(dt);
  }

  if (traffic && (!state.inGame || state.isPaused || state.isDead)) traffic.silence();

  // City animation & dynamic lighting
  if (city) {
    try { city.update(dt, player.pos); } catch (e) { console.warn('city.update error:', e); }
  }
  if (state.inGame && !state.isDead && !state.isPaused && state.onSubway) {
    updateSubwayRide(simDt);
  }
  if (!islands && (player.pos.z > 480 || state.onFerry || state.onIsland || state.onPlane)) {
    ensureIslandsLoaded();
  }
  if (islands) {
    if (islands.group) {
      islands.group.visible = shouldShowDetailedIslands();
    }
    if (!islands.group || islands.group.visible) {
      try { islands.update(dt, player.pos); } catch (e) { console.warn('islands.update error:', e); }
    }
  }
  if (window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.updateDistanceCulling) {
    window.FOD_SCENE_OPT.updateDistanceCulling(dt, player.pos, !!(state.isPlayerFlying || state.onUfo || state.onPlane || player.pos.y > 22));
  }

  // Draw Toronto GPS Minimap & Sanctuary Radar (Retina DPR scaled, throttled to ~15 Hz)
  _minimapTimer += dt;
  if (city && hc.minimapCanvas && hc.minimapCtx && _minimapTimer >= 0.066) {
    _minimapTimer = 0;
    const mmDpr = ensureMinimapCanvasSize(hc.minimapCanvas);
    if (typeof hc.minimapCtx.setTransform === 'function') {
      hc.minimapCtx.setTransform(mmDpr, 0, 0, mmDpr, 0, 0);
    }
    _minimapDots.length = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead || e.isKnockedOut || !e.rig || !e.rig.root) continue;
      let dotColor = '#ef4444';
      let dotRadius = 3.0;
      if (e.isStaggered) {
        dotColor = '#ffea00';
        dotRadius = 4.5;
      } else if (e.kind === 'hero') {
        dotColor = '#38bdf8';
        dotRadius = 3.8;
      } else if (e.kind === 'civilian') {
        dotColor = e.isEmergencyCitizen ? '#fb923c' : '#22c55e';
        dotRadius = e.isEmergencyCitizen ? 3.5 : 2.6;
      } else if (e.kind === 'snatcher') {
        dotColor = '#c026d3';
        dotRadius = e.isCityBoss ? 5.2 : 3.5;
      } else if (e.isCityBoss) {
        dotColor = '#f59e0b';
        dotRadius = 5.4;
      }
      pushMinimapDot(e.rig.root.position.x, e.rig.root.position.z, dotColor, dotRadius);
    }
    for (let i = 0; i < crates.length; i++) {
      const c = crates[i];
      if (!c.destroyed) {
        pushMinimapDot(c.mesh.position.x, c.mesh.position.z, '#f59e0b', 2.5);
      }
    }
    if (window.multiplayer && window.multiplayer.remotePlayers) {
      window.multiplayer.remotePlayers.forEach(rp => {
        pushMinimapDot(
          rp.currentPos.x,
          rp.currentPos.z,
          rp.colorHexStr || '#38bdf8',
          5.5,
          true,
          rp.initial || (rp.name ? rp.name.charAt(0).toUpperCase() : 'P'),
          rp.currentYaw || 0,
          false
        );
      });
    }
    if (typeof alienMothership !== 'undefined' && alienMothership.group && alienMothership.group.visible && alienMothership.phase !== 'hidden') {
      pushMinimapDot(alienMothership.x, alienMothership.z, '#e879f9', 6.2, true, 'U', alienMothership.heading || 0, true);
    }
    if (missionState.active && missionState.color && missionState.state === 'active') {
      const mTrack = getActiveEmergencyTrackPoint() || missionState.pos;
      pushMinimapDot(mTrack.x, mTrack.z, missionState.color.hex, 6, false, '', 0, true);
    }
    if (traffic && traffic.cars) {
      for (let i = 0; i < traffic.cars.length; i++) {
        const car = traffic.cars[i];
        pushMinimapDot(car.vx, car.vz, '#e5e7eb', 2);
      }
    }
    try {
      if (islands && islands.isInsideIslands(player.pos.x, player.pos.z)) {
        islands.drawMinimap(hc.minimapCtx, MINIMAP_LOGICAL_SIZE, player.pos, player.yaw, _minimapDots);
      } else {
        city.drawMinimap(hc.minimapCtx, MINIMAP_LOGICAL_SIZE, player.pos, player.yaw, _minimapDots);
        if (window.cneRace && window.cneRace.drawMinimapOverlay) {
          window.cneRace.drawMinimapOverlay(hc.minimapCtx, MINIMAP_LOGICAL_SIZE, player.pos, player.yaw);
        }
      }
    } catch (e) {
      console.warn('drawMinimap error:', e);
    }

    // 1. Distance & status to CN Tower (Peace Sanctuary)
    if (hc.towerDistEl) {
      const towerDist = Math.round(Math.hypot(player.pos.x - city.landmarks.cnTower[0], player.pos.z - city.landmarks.cnTower[1]));
      let nextTowerText, nextTowerCol;
      if (isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z)) {
        nextTowerText = player.pos.y > 345.5 ? '348m LOOKOUT' : '342m GLASS FLR';
        nextTowerCol = '#38bdf8';
      } else if (state.isPlayerFlying) {
        nextTowerText = `ALT ${Math.max(1, Math.round(player.pos.y - EYE_HEIGHT))}m`;
        nextTowerCol = '#38bdf8';
      } else if (city.isInsidePeaceZone(player.pos.x, player.pos.z)) {
        nextTowerText = 'INSIDE';
        nextTowerCol = '#34d399';
      } else {
        nextTowerText = `${towerDist}m`;
        nextTowerCol = '#34d399';
      }
      if (hc.lastTowerText !== nextTowerText) { hc.lastTowerText = nextTowerText; hc.towerDistEl.innerText = nextTowerText; }
      if (hc.lastTowerCol !== nextTowerCol) { hc.lastTowerCol = nextTowerCol; hc.towerDistEl.style.color = nextTowerCol; }
    }

    // 2. Pointer & distance to Mission Goal
    if (hc.goalLabelEl && hc.goalDistEl && hc.goalRowEl) {
      if (missionState.active && missionState.landmark && missionState.color && missionState.state === 'active') {
        const mTrack = getActiveEmergencyTrackPoint() || missionState.pos;
        const mDist = Math.round(Math.hypot(player.pos.x - mTrack.x, player.pos.z - mTrack.z));
        const dx = mTrack.x - player.pos.x;
        const dz = mTrack.z - player.pos.z;
        const rawRel = Math.atan2(-dx, -dz) - player.yaw;
        const norm = Math.atan2(Math.sin(rawRel), Math.cos(rawRel));
        let arrow = '↑';
        if (norm > Math.PI * 0.75 || norm < -Math.PI * 0.75) arrow = '↓';
        else if (norm > Math.PI * 0.25) arrow = '←';
        else if (norm < -Math.PI * 0.25) arrow = '→';
        else if (norm > 0.14) arrow = '↖';
        else if (norm < -0.14) arrow = '↗';

        const shortName = missionState.landmark.name.length > 10 ? missionState.landmark.name.slice(0, 9) + '.' : missionState.landmark.name;
        const nextLabel = `${shortName.toUpperCase()}:`;
        const nextDist = `${mDist}m ${arrow}`;
        const colHex = missionState.color.hex;
        if (hc.lastGoalLabel !== nextLabel) { hc.lastGoalLabel = nextLabel; hc.goalLabelEl.innerText = nextLabel; }
        if (hc.lastGoalDist !== nextDist) { hc.lastGoalDist = nextDist; hc.goalDistEl.innerText = nextDist; }
        if (hc.lastGoalCol !== colHex) { hc.lastGoalCol = colHex; hc.goalDistEl.style.color = colHex; }
        if (hc.lastGoalBorder !== colHex) { hc.lastGoalBorder = colHex; hc.goalRowEl.style.borderColor = colHex; }
        if (hc.lastGoalDisplay !== 'flex') { hc.lastGoalDisplay = 'flex'; hc.goalRowEl.style.display = 'flex'; }
      } else {
        if (hc.lastGoalLabel !== 'GOAL:') { hc.lastGoalLabel = 'GOAL:'; hc.goalLabelEl.innerText = 'GOAL:'; }
        if (hc.lastGoalDist !== 'NEXT SOON...') { hc.lastGoalDist = 'NEXT SOON...'; hc.goalDistEl.innerText = 'NEXT SOON...'; }
        if (hc.lastGoalCol !== '#f59e0b') { hc.lastGoalCol = '#f59e0b'; hc.goalDistEl.style.color = '#f59e0b'; }
        const borderDim = 'rgba(245, 158, 11, 0.3)';
        if (hc.lastGoalBorder !== borderDim) { hc.lastGoalBorder = borderDim; hc.goalRowEl.style.borderColor = borderDim; }
      }
    }
  }

  _hudNbrTimer += dt;
  if (_hudNbrTimer >= 0.125) {
    _hudNbrTimer = 0;
    updateNeighborhood();
  }

  _hudSquadTimer += dt;
  if (_hudSquadTimer >= 0.033) {
    _hudSquadTimer = 0;
    updateSquadTrackingHUD();
  }

  // Camera Shake (applied as a temporary offset, removed at the top of next frame)
  if (state.screenShake > 0) {
    shakeOffset.set(
      (Math.random() - 0.5) * state.screenShake * 0.012,
      (Math.random() - 0.5) * state.screenShake * 0.012,
      0
    );
    if (!canMoveTo(camera.position.x + shakeOffset.x, camera.position.z + shakeOffset.z)) {
      shakeOffset.x = 0;
      shakeOffset.z = 0;
    }
    camera.position.add(shakeOffset);
    state.screenShake *= Math.pow(0.82, dt * 60);
    if (state.screenShake < 0.05) state.screenShake = 0;
  }

  // Full-body kick motion seen through the eyes (zero alloc)
  if (state.isAttacking && state.currentAnimType === 'kick' && state.inGame && !state.isPaused) {
    const k = kickBodyPose(clamp01(state.attackProgress));
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    _kickOff.set(-sy * k.fwd + cy * k.side, k.drop, -cy * k.fwd - sy * k.side);
    if (!canMoveTo(camera.position.x + _kickOff.x, camera.position.z + _kickOff.z)) {
      _kickOff.x = 0;
      _kickOff.z = 0;
    }
    shakeOffset.add(_kickOff);
    camera.position.add(_kickOff);
    bodyRot.set(k.pitch, k.yaw, k.roll);
    camera.rotation.x += k.pitch; camera.rotation.y += k.yaw; camera.rotation.z += k.roll;
  }

  // Camera punch + dynamic near plane & Berserk/Peameal speed FOV boost (respecting telescope zoom!)
  if (state.camPunch > 0.001 && state.inGame && !state.isPaused) {
    camera.rotation.x += state.camPunch * 0.018;
    state.camPunch *= Math.exp(-dt * 14);
  }
  let projChanged = false;
  const targetNear = state.onCneRace ? 0.055 : ((state.onPlane || state.telescopeActive) ? 0.5 : 0.09);
  if (Math.abs(camera.near - targetNear) > 0.005) {
    camera.near = targetNear;
    projChanged = true;
  }
  if (!state.telescopeActive) {
    const boostFov = (state.isBerserk ? 6 : 0)
      + (state.peamealBoostTimer > 0 ? 4 : 0)
      + (state.isPlayerFlying ? 8 : 0)
      + (state.isFlashSpeeding ? 12 : 0);
    const targetFov = (state.onCneRace && window.cneRace && window.cneRace.getTargetFov)
      ? window.cneRace.getTargetFov()
      : (Math.min(94, BASE_FOV + boostFov) - state.camPunch * 2.5);
    if (Math.abs(camera.fov - targetFov) > 0.01) {
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-dt * 10));
      projChanged = true;
    }
  }
  if (projChanged) camera.updateProjectionMatrix();

  updateArmsRig(simDt);
  // Throttle 2D HUD portrait & shadow-map re-rasterization to eliminate mid-game frame spikes on laptop iGPUs
  if (!window._fodPerfTick) window._fodPerfTick = { f: 0, sx: 1e9, sz: 1e9 };
  const _pt = window._fodPerfTick;
  _pt.f++;
  if ((_pt.f & 3) === 0) drawFace();
  if (renderer.shadowMap && renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate) {
    if (player.pos.y <= 45 && !state.onPlane) {
      const moved = Math.hypot(player.pos.x - _pt.sx, player.pos.z - _pt.sz) > 0.85;
      if (moved || (_pt.f % 6 === 0)) {
        renderer.shadowMap.needsUpdate = true;
        _pt.sx = player.pos.x;
        _pt.sz = player.pos.z;
      }
    }
  }

  // Live Adaptive FPS Resolution Governor: wait 4.5s after play starts (never trigger on 1-time boot warmup!)
  // and keep pixel ratio >= 0.90 on Laptop (crisp 1280x800 / 1152x720 instead of blurry 921x576!)
  if (state.inGame && !state.isPaused && _rawDtMs > 1 && _rawDtMs < 2500) {
    if (!window._fodAdapt) window._fodAdapt = { playSec: 0, t: 0, n: 0, lowStreak: 0 };
    const ad = window._fodAdapt;
    ad.playSec += dt;
    if (ad.playSec >= 4.5) {
      ad.t += _rawDtMs * 0.001;
      ad.n++;
      if (ad.t >= 2.5) {
        const avgFps = ad.n / ad.t;
        ad.t = 0; ad.n = 0;
        const minPr = IS_LITE_HW ? 0.72 : (IS_BALANCED_HW ? 0.72 : 0.85);
        if (avgFps < 34) {
          ad.lowStreak++;
          if (ad.lowStreak >= 2) {
            if (_adaptivePr > minPr) {
              _adaptivePr = Math.max(minPr, Math.round((_adaptivePr - 0.10) * 100) / 100);
              renderer.setPixelRatio(_adaptivePr);
              if (composer) composer.setPixelRatio(_adaptivePr);
            } else if (IS_PERF_HW && window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.setDetail) {
              window.FOD_SCENE_OPT.setDetail(window.FOD_SCENE_OPT.getDetail() + 1);
            }
          }
        } else {
          ad.lowStreak = 0;
          if (avgFps > 53 && IS_PERF_HW && window.FOD_SCENE_OPT && window.FOD_SCENE_OPT.getDetail && window.FOD_SCENE_OPT.getDetail() > 0) {
            window.FOD_SCENE_OPT.setDetail(window.FOD_SCENE_OPT.getDetail() - 1);
          }
        }
      }
    }
  }

  const _diagTSim = _diagT0 > 0 ? performance.now() : 0;
  if (composer && getCityTimeOfDay() !== 'day') composer.render(dt);
  else renderer.render(scene, camera);
  if (_diagT0 > 0) {
    const _diagTRen = performance.now();
    const _mode = state.onCneRace ? 'cne_race' : (state.onUfo ? 'ufo' : (state.isPlayerFlying ? 'flight' : (state.onIsland ? 'island' : 'city')));
    window.FOD_DIAG.recordFrame(_rawDtMs, _diagTSim - _diagT0, _diagTRen - _diagTSim, _mode);
  }
}

const _pForward = new THREE.Vector3();
const _pRight = new THREE.Vector3();
const _pMoveDir = new THREE.Vector3();

function updatePlayer(dt) {
  // Turning & Pitch: ArrowLeft/Right, Q, or J/L (100% immune to Windows WASD touchpad palm-rejection!)
  if (keys['ArrowLeft'] || keys['KeyQ'] || keys['KeyJ']) player.yaw += 2.5 * dt;
  if (keys['ArrowRight'] || keys['KeyL']) player.yaw -= 2.5 * dt;
  if (keys['PageUp'] || keys['KeyI']) player.pitch = Math.min(Math.PI / 2.3, player.pitch + 1.8 * dt);
  if (keys['PageDown'] || keys['KeyK']) player.pitch = Math.max(-Math.PI / 2.3, player.pitch - 1.8 * dt);

  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // Inertial camera roll when strafing (deeper aerodynamic jet-banking while flying!)
  const bankAmt = state.isPlayerFlying ? 0.068 : (state.isFlashSpeeding ? 0.042 : 0.025);
  let rollTarget = 0;
  if (keys['KeyA']) rollTarget = bankAmt;
  if (keys['KeyD']) rollTarget = -bankAmt;
  camera.rotation.z += (rollTarget - camera.rotation.z) * 0.12;

  // Movement input: Support W/S/A/D and Arrow keys by e.code (zero alloc)
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  _pForward.set(-sy, 0, -cy);
  _pRight.set(cy, 0, -sy);
  _pMoveDir.set(0, 0, 0);

  if (keys['KeyW'] || keys['ArrowUp']) _pMoveDir.add(_pForward);
  if (keys['KeyS'] || keys['ArrowDown']) _pMoveDir.sub(_pForward);
  if (keys['KeyD']) _pMoveDir.add(_pRight);
  if (keys['KeyA']) _pMoveDir.sub(_pRight);
  const moveDir = _pMoveDir;

  // Autonomous AI Copilot / Watch AI Mode integration
  if (window.aiCopilot && window.aiCopilot.isActive) {
    window.aiCopilot.update(dt, player, state, city, enemies, traffic, missionState);
    if (moveDir.lengthSq() === 0 && window.aiCopilot.moveDir.lengthSq() > 0.01) {
      moveDir.copy(window.aiCopilot.moveDir);
    }
  }

  const isMoving = moveDir.lengthSq() > 0;
  if (isMoving) {
    moveDir.normalize();
    if (state.telescopeActive) {
      exitTelescope();
    }
  }

  if (!state.onSubway && !state.isPlayerFlying) {
    checkAutoBoardSubway();
  }

  if (state.inElevator || state.onFerry || state.onPlane || state.onUfo || (typeof alienMothership !== 'undefined' && alienMothership.phase === 'beaming_down') || state.onStreetcar || state.onSubway || state.onTaxi || state.onCneRace) {
    if (state.isPlayerFlying || state.isFlashSpeeding) {
      state.isPlayerFlying = false;
      state.isFlashSpeeding = false;
      syncPowerFxOverlay();
      updateRageBar();
    }
    if (state.onPlane) {
      camera.rotation.z += (porterFlightController.roll * 0.45 - camera.rotation.z) * 0.15;
    }
    if (state.onSubway) {
      updateSubwayRide(dt);
    }
    return;
  }

  if (state.peamealBoostTimer > 0) {
    state.peamealBoostTimer = Math.max(0, state.peamealBoostTimer - dt);
  }

  // ---------------- SUPERPOWER ENERGY, SKY FLIGHT & FLASH SPEED ----------------
  const curPower = state.superpower || 'strength';
  const shiftHeld = !!(keys['ShiftLeft'] || keys['ShiftRight']);

  // FLASH SPEED: Hold SHIFT to sprint at 2.85x blistering speed until Energy runs out!
  if (curPower === 'speed') {
    const wantFlash = shiftHeld && !state.powerExhausted && state.powerEnergy > 0;
    if (wantFlash !== state.isFlashSpeeding) {
      state.isFlashSpeeding = wantFlash;
      syncPowerFxOverlay();
    }
    if (state.isFlashSpeeding) {
      state.powerEnergy = Math.max(0, state.powerEnergy - (isMoving ? 22.0 : 9.0) * dt);
      if (isMoving) {
        state._speedSparkAcc = (state._speedSparkAcc || 0) + dt;
        if (state._speedSparkAcc >= 0.085) {
          state._speedSparkAcc = 0;
          spawnDebris(player.pos.x, player.pos.y - EYE_HEIGHT + 0.18, player.pos.z, 0xfacc15, 2, 4);
        }
      }
      if (state.powerEnergy <= 0) {
        state.powerEnergy = 0;
        state.powerExhausted = true;
        state.isFlashSpeeding = false;
        syncPowerFxOverlay();
        showAnnouncement('⚡ SPEED ENERGY DEPLETED — RECHARGING!', 1300);
      }
      updateRageBar();
    } else if (state.powerEnergy < 100) {
      state.powerEnergy = Math.min(100, state.powerEnergy + 27.0 * dt);
      if (state.powerExhausted && state.powerEnergy >= 22) state.powerExhausted = false;
      updateRageBar();
    }
  } else if (state.isFlashSpeeding) {
    state.isFlashSpeeding = false;
    syncPowerFxOverlay();
  }

  // Auto-stream Toronto Islands archipelago as soon as player flies/moves toward Toronto Harbour!
  if (player.pos.z > 480 && !islands) {
    ensureIslandsLoaded();
  }
  if (islands) {
    const nowOnIsl = !!islands.isInsideIslands(player.pos.x, player.pos.z);
    if (nowOnIsl !== !!state.onIsland) {
      state.onIsland = nowOnIsl;
      syncSceneFog();
      if (nowOnIsl) ensureIslandCitizensPopulated();
    }
  }

  const inOpenWater = !state.isPlayerFlying && !isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z) &&
    player.pos.y < 1.35 && player.pos.y > -2.5 && isWaterSurfaceAt(player.pos.x, player.pos.z);

  // SKY FLIGHT: Full 3D Superhero Flight across Toronto, Harbour, Islands & Skyscrapers (drains Energy while airborne!)
  if (curPower === 'flight') {
    if (state.isPlayerFlying) {
      const climbInput = (keys['Space'] ? 1 : 0) - ((keys['KeyC'] || keys['ControlLeft']) ? 1 : 0);
      const activeThrust = isMoving || climbInput !== 0;
      state.powerEnergy = Math.max(0, state.powerEnergy - (activeThrust ? 10.0 : 4.2) * dt);
      if (state.powerEnergy <= 0) {
        state.powerEnergy = 0;
        state.powerExhausted = true;
        state.isPlayerFlying = false;
        syncPowerFxOverlay();
        showAnnouncement('🦅 FLIGHT ENERGY DEPLETED — GLIDING DOWN TO RECHARGE!', 1600);
      }
      updateRageBar();
    } else if (state.powerEnergy < 100) {
      const regenRate = (player.isGrounded || inOpenWater) ? 25.0 : 7.5;
      state.powerEnergy = Math.min(100, state.powerEnergy + regenRate * dt);
      if (state.powerExhausted && state.powerEnergy >= 22) state.powerExhausted = false;
      updateRageBar();
    }
  }

  // Always-run across Toronto (boosted to 2.85x in Flash Speed, 2.65x 3D airspeed in Sky Flight, 0.75x swim in water!)
  const peamealMult = (state.peamealBoostTimer > 0) ? 1.40 : (state.isBerserk ? 1.15 : 1.0);
  const speedPowerMult = state.isFlashSpeeding ? 2.85 : (state.isPlayerFlying ? 2.65 : (inOpenWater ? 0.75 : 1.0));
  const curSpeed = player.speed * peamealMult * speedPowerMult;

  if (state.isPlayerFlying) {
    // 3D Superhero Flight: pitch steers climb/dive when pressing W/S, plus Space to ascend & C to descend!
    const fwdInput = ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0) - ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0);
    const climbKey = ((keys['Space']) ? 1 : 0) - ((keys['KeyC'] || keys['ControlLeft']) ? 1 : 0);
    const pitchLift = fwdInput * Math.sin(player.pitch) * curSpeed;
    const targetVy = pitchLift + climbKey * 18.5;
    player.velocity.y += (targetVy - player.velocity.y) * Math.min(1, dt * 8.5);
    player.isGrounded = false;
  } else {
    // Jump (1.28x athletic leap while Flash Speed is active!)
    if (keys['Space'] && player.isGrounded) {
      player.velocity.y = player.jumpStrength * (state.isFlashSpeeding ? 1.28 : 1.0);
      player.isGrounded = false;
    }
    // Gravity (aerodynamic terminal velocity cushion when gliding down from Sky Flight!)
    player.velocity.y -= 24.0 * dt;
    if (curPower === 'flight' && !state.pendingSlamImpact && player.velocity.y < -13.5) {
      player.velocity.y = -13.5;
    }
  }

  player.velocity.x = moveDir.x * curSpeed;
  player.velocity.z = moveDir.z * curSpeed;

  const nextX = player.pos.x + player.velocity.x * dt;
  const nextZ = player.pos.z + player.velocity.z * dt;

  if (canMoveTo(nextX, nextZ)) {
    player.pos.x = nextX;
    player.pos.z = nextZ;
  } else {
    if (canMoveTo(nextX, player.pos.z)) player.pos.x = nextX;
    if (canMoveTo(player.pos.x, nextZ)) player.pos.z = nextZ;
  }

  // Seamless walk-in boarding when stepping across the platform edge into the open TTC subway train!
  if (!state.isPlayerFlying && checkAutoBoardSubway()) {
    return;
  }

  // Vertical position clamping for Ground, Sky Flight Ceiling (165m), or CN Tower Observation Deck
  let floorY = 0;
  if (isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z)) {
    floorY = getDeckFloorY(player.pos.x, player.pos.z, player.pos.y);
  } else if (islands && islands.isInsideIslands(player.pos.x, player.pos.z)) {
    floorY = islands.floorAt(player.pos.x, player.pos.z, player.pos.y);
  } else if (city && city.floorAt) {
    floorY = city.floorAt(player.pos.x, player.pos.z, player.pos.y);
  }
  if (typeof isPointOnUfoBattleDeck === 'function' && isPointOnUfoBattleDeck(player.pos.x, player.pos.y, player.pos.z)) {
    floorY = Math.max(floorY, alienMothership.deckY);
  }
  const minPlayerY = floorY + 1.7;

  const prevVy = player.velocity.y;
  player.pos.y += player.velocity.y * dt;
  if (state.isPlayerFlying && !isOnCnObservationDeck(player.pos.x, player.pos.y, player.pos.z) && player.pos.y > 385.0) {
    player.pos.y = 385.0;
    if (player.velocity.y > 0) player.velocity.y = 0;
  }
  const onSubwayStair = !state.isPlayerFlying && !!((city && city.subway && city.subway.getStairInfo && city.subway.getStairInfo(player.pos.x, player.pos.z)) || (city && city.isOnGardinerRamp && city.isOnGardinerRamp(player.pos.x, player.pos.z, player.pos.y)));
  if (player.pos.y <= minPlayerY) {
    if (prevVy < -3.5 && floorY < -0.5 && isWaterSurfaceAt(player.pos.x, player.pos.z)) {
      spawnDebris(player.pos.x, -0.55, player.pos.z, 0x38bdf8, 16, 6);
      spawnDebris(player.pos.x, -0.50, player.pos.z, 0xe0f2fe, 10, 5);
    }
    player.pos.y = minPlayerY;
    player.velocity.y = 0;
    player.isGrounded = true;
    if (state.isPlayerFlying && !keys['Space'] && player.pitch < -0.12) {
      // Touching down onto the street while pitching downward lands cleanly!
      state.isPlayerFlying = false;
      syncPowerFxOverlay();
      updateRageBar();
    }
  } else if (!state.isPlayerFlying && player.isGrounded && (player.pos.y - minPlayerY < 0.65 || onSubwayStair) && !keys['Space']) {
    player.pos.y = minPlayerY;
    player.velocity.y = 0;
  }

  // Automatically sync underground state when walking down or up the physical subway stairs!
  const nowUnderground = (player.pos.y < -4.0);
  if (nowUnderground && !state.isUnderground) {
    state.isUnderground = true;
    syncSceneFog();
    // Have the 6-car TTC Line 1 train waiting at the nearest station platform when walking down the stairs!
    if (city && city.subway && city.subway.stations && city.subway.state) {
      const stations = city.subway.stations;
      let bestIdx = 0, bestD = Infinity;
      for (let i = 0; i < stations.length; i++) {
        const d = Math.hypot(player.pos.x - stations[i].x, player.pos.z - stations[i].z);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      const st = stations[bestIdx];
      const tState = city.subway.state;
      tState.currentStopIdx = bestIdx;
      tState.nextStopIdx = (bestIdx + 1) % stations.length;
      tState.isStopped = true;
      tState.doorsOpen = true;
      tState.stopTimer = 9.0;
      tState.progress = 0;
      tState.x = st.x - 7.4;
      tState.z = st.z;
      tState.heading = Math.PI;
      if (city.subway.train) {
        city.subway.train.position.set(tState.x, tState.y, tState.z);
        city.subway.train.rotation.y = 0;
      }
    }
  } else if (!nowUnderground && state.isUnderground && !state.onSubway) {
    state.isUnderground = false;
    syncSceneFog();
  }

  if (isMoving && player.isGrounded) {
    player.bobTimer += dt * (state.isFlashSpeeding ? 28 : 14);
  } else {
    player.bobTimer *= 0.8;
  }

  // --- Peace Sanctuary Aura & Transition Check ---
  const insidePeace = (city && player.pos.y <= 50) ? city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y) : false;

  if (insidePeace !== state.wasInsidePeace) {
    state.wasInsidePeace = insidePeace;
    triggerPeaceZoneBanner(insidePeace);
  }

  if (insidePeace) {
    // Regenerate Vitality & Shield continuously
    if (state.health < 100) {
      state.health = Math.min(100, state.health + 8.0 * dt);
      updateHUDHealth();
    }
    if (state.armor < 50) {
      state.armor = Math.min(50, state.armor + 5.0 * dt);
      updateHUDHealth();
    }
    const statusPill = document.getElementById('peace-zone-status');
    if (statusPill && statusPill.innerText !== '🕊️ PEACE SANCTUARY') {
      statusPill.className = 'peace-status-pill safe';
      statusPill.innerText = '🕊️ PEACE SANCTUARY';
    }
  } else {
    const statusPill = document.getElementById('peace-zone-status');
    if (statusPill && statusPill.innerText !== '⚔️ COMBAT ZONE') {
      statusPill.className = 'peace-status-pill danger';
      statusPill.innerText = '⚔️ COMBAT ZONE';
    }
  }
}

function isWaterSurfaceAt(x, z) {
  if (islands && islands.isInsideIslands(x, z)) {
    return !!(islands.isWaterAt && islands.isWaterAt(x, z));
  }
  return !!(city && city.isHarbourWater && city.isHarbourWater(x, z, 0));
}

function canMoveTo(x, z) {
  const pY = player.pos.y;
  if (typeof isPointOnUfoBattleDeck === 'function' && isPointOnUfoBattleDeck(player.pos.x, pY, player.pos.z)) {
    const dShip = Math.hypot(x - alienMothership.x, z - alienMothership.z);
    if (dShip < 4.75) return false; // Solid glowing Alien Command Bridge Dome in center!
    if (!state.isPlayerFlying && !keys['Space'] && dShip > 16.95) return false; // Energy guardrail prevents accidental slip-off during melee combos!
    return true;
  }
  if (isOnCnObservationDeck(x, pY, z)) {
    if (!city || !city.landmarks || !city.landmarks.cnTower) return true;
    const cx = city.landmarks.cnTower[0];
    const cz = city.landmarks.cnTower[1];
    const r = Math.hypot(x - cx, z - cz);
    // Real CN Tower: solid concrete core housing elevators & emergency stairs (r < 6.8m)
    // and outer glass curtain boundary (r > 23.2m)
    if (r < 6.8 || r > 23.2) return false;

    // Body blocking on deck against living deck enemies ON THE SAME FLOOR
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead || e.isKnockedOut || !e.isDeckEnemy) continue;
      const ePos = e.rig ? e.rig.root.position : null;
      if (!ePos) continue;

      // Ignore enemies on a different deck floor (Floor 1 vs Floor 2 have 6m vertical separation)
      if (Math.abs(pY - ePos.y) > 2.2) continue;

      const dNew = Math.hypot(x - ePos.x, z - ePos.z);
      const minBodyDist = 0.75; // physical contact distance
      if (dNew < minBodyDist) {
        if (state.isBerserk) return true;
        const dCurr = Math.hypot(player.pos.x - ePos.x, player.pos.z - ePos.z);
        if (dNew < dCurr) return false;
      }
    }
    return true;
  }

  const feetAlt = (pY < 1.68) ? pY : (pY - EYE_HEIGHT);
  const currentlyInWater = !isOnCnObservationDeck(player.pos.x, pY, player.pos.z) &&
    pY < 1.45 && pY > -2.5 && isWaterSurfaceAt(player.pos.x, player.pos.z);
  const allowWater = !!(state.isPlayerFlying || (pY - EYE_HEIGHT) > 1.15 || currentlyInWater);

  if (islands && islands.isInsideIslands(x, z)) {
    return islands.canMoveTo(x, z, 0.78, Math.max(0, pY - EYE_HEIGHT), allowWater);
  }

  if (city) {
    if (!city.canMoveTo(x, z, 0.78, feetAlt, allowWater)) return false;
  } else {
    if (Math.abs(x) > 38 || Math.abs(z) > 38) return false;

    const pRadius = 0.6;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i].box;
      if (x + pRadius > box.min.x && x - pRadius < box.max.x &&
        z + pRadius > box.min.z && z - pRadius < box.max.z) {
        return false;
      }
    }
  }

  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    if (!c.destroyed) {
      const cp = c.mesh.position;
      if (Math.abs((pY - EYE_HEIGHT) - cp.y) > 2.2) continue;
      if (Math.abs(x - cp.x) < 1.3 && Math.abs(z - cp.z) < 1.3 && Math.hypot(x - cp.x, z - cp.z) < 1.3) {
        return false;
      }
    }
  }

  // --- Solid Fighter & Guard Physical Body Blocking (feet-to-feet Y check + solid 1.35m combat capsule!) ---
  const playerFeetY = pY - EYE_HEIGHT;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.isDead || e.isKnockedOut || e.isDeckEnemy) continue;
    const ePos = e.rig ? e.rig.root.position : (e.sprite ? e.sprite.position : null);
    if (!ePos) continue;

    if (isOnCnObservationDeck(x, pY, z)) continue;
    if (Math.abs(playerFeetY - ePos.y) > 2.2) continue;
    const minFighterDist = (e.kind === 'civilian') ? 0.98 : 1.35;
    const dx = x - ePos.x;
    if (dx >= minFighterDist || dx <= -minFighterDist) continue;
    const dz = z - ePos.z;
    if (dz >= minFighterDist || dz <= -minFighterDist) continue;

    const dNew = Math.hypot(dx, dz);
    if (dNew < minFighterDist) {
      if (state.isBerserk) {
        const pushX = ePos.x - player.pos.x;
        const pushZ = ePos.z - player.pos.z;
        const pLen = Math.hypot(pushX, pushZ) || 1;
        e.vx += (pushX / pLen) * 16;
        e.vz += (pushZ / pLen) * 16;
        e.flinchTimer = 0.25;
        triggerScreenShake(4);
        return true;
      }

      const dCurr = Math.hypot(player.pos.x - ePos.x, player.pos.z - ePos.z);
      if (dNew < dCurr) {
        return false;
      }
    }
  }

  return true;
}

// Knockback, crowd separation and car hits move people without collision checks. Anyone who
// ends up standing over the open rail cut is put back on the nearest curb instead of floating.
function keepPeopleOutOfRailCut() {
  if (!city || !city.pushOutOfTrench) return;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.isDead || e.isKnockedOut || !e.rig || !e.rig.root.visible || e.isDeckEnemy || e.isSubwayCitizen) continue;
    const p = e.rig.root.position;
    if (p.z > 250 || p.z < -250 || p.y > 20 || p.x < -905 || p.x > 865) continue;
    const fix = city.pushOutOfTrench(p.x, p.z, 1.2);
    if (fix) { p.x = fix[0]; p.z = fix[1]; }
  }
  if (player.pos.y < 20 && player.pos.z <= 250 && player.pos.z >= -250 && player.pos.x >= -905 && player.pos.x <= 865 && !state.inElevator) {
    const fix = city.pushOutOfTrench(player.pos.x, player.pos.z, 1.2);
    if (fix && player.pos.y > -1) { player.pos.x = fix[0]; player.pos.z = fix[1]; }
  }
}

const _netTargetPool = [{ pos: null, remoteId: null, inPeace: false, dead: false }];
const _netTargets = [];
const _sepNearEnemies = [];
let _gloryPromptEl = null;
let _lastGloryActive = null;

function pickNearestNetTarget(epos, anyAlive) {
  let best = _netTargets[0], bd = Infinity;
  for (let i = 0; i < _netTargets.length; i++) {
    const t = _netTargets[i];
    if (anyAlive && t.dead) continue;
    const d = Math.hypot(t.pos.x - epos.x, t.pos.z - epos.z);
    if (d < bd) { bd = d; best = t; }
  }
  return anyAlive ? best : null;
}

// ============================================================================
// TACTICAL STEERING, ENERGY BOLTS, FLOWING CAPE PHYSICS & 3-FACTION COMBAT
// ============================================================================
const _STEER_ANGLES = [0, 0.36, -0.36, 0.78, -0.78, 1.28, -1.28, 1.85, -1.85];
function steerMoveGround(ePos, desiredAng, spd, dt, opts) {
  const rad = (opts && opts.radius) || 0.52;
  const look = (opts && opts.lookahead) || 1.45;
  const avoidRoad = !!(opts && opts.avoidRoad);
  const checkTraffic = !!(opts && opts.checkTraffic);
  const forbidPeace = !!(opts && opts.forbidPeace);
  const selfNpc = opts && opts.self;
  const isCalmPed = !!(opts && opts.socialPass);
  const minPlayerClear = (selfNpc && selfNpc.kind === 'civilian') ? 1.10 : 1.40;
  const stepDist = spd * dt;
  const yCheck = ePos.y || 0;

  // Helbing Social Force + Keep-Right Pedestrian Passing (prevents single-file conga lines!)
  let baseAng = desiredAng;
  if (selfNpc && _sepNearEnemies.length > 1) {
    const fwdX = Math.sin(desiredAng), fwdZ = Math.cos(desiredAng);
    const rightX = fwdZ, rightZ = -fwdX; // +90 deg clockwise keep-right vector
    let forceX = fwdX, forceZ = fwdZ;
    const bubble = isCalmPed ? 3.4 : 2.3;
    for (let ni = 0; ni < _sepNearEnemies.length; ni++) {
      const nb = _sepNearEnemies[ni];
      if (!nb || nb === selfNpc || nb.isDead || !nb.rig || !nb.rig.root) continue;
      const np = nb.rig.root.position;
      if (Math.abs(np.y - yCheck) > 2.0) continue;
      const dx = np.x - ePos.x, dz = np.z - ePos.z;
      if (Math.abs(dx) > bubble || Math.abs(dz) > bubble) continue;
      const d = Math.hypot(dx, dz);
      if (d < 0.05 || d > bubble) continue;
      const ahead = (dx * fwdX + dz * fwdZ) / d;
      const w = (1.0 - d / bubble);
      // Personal-space repulsion
      forceX -= (dx / d) * w * (isCalmPed ? 1.15 : 0.75);
      forceZ -= (dz / d) * w * (isCalmPed ? 1.15 : 0.75);
      // Keep-right passing deflection when someone is ahead in our lane!
      if (ahead > 0.35) {
        const passDir = (selfNpc.bdiPassSign || 1);
        forceX += rightX * passDir * w * 1.10;
        forceZ += rightZ * passDir * w * 1.10;
      }
    }
    if (Math.hypot(forceX, forceZ) > 0.05) {
      baseAng = Math.atan2(forceX, forceZ);
    }
  }

  const playerBlockingOn = !state.onTaxi && !state.onSubway && !state.onCneRace && !state.isDead;

  for (let i = 0; i < _STEER_ANGLES.length; i++) {
    const ang = baseAng + _STEER_ANGLES[i];
    const sx = Math.sin(ang), sz = Math.cos(ang);
    const nx = ePos.x + sx * stepDist;
    const nz = ePos.z + sz * stepDist;
    const lx = ePos.x + sx * Math.max(stepDist, look);
    const lz = ePos.z + sz * Math.max(stepDist, look);

    // HARD PHYSICAL PLAYER CAPSULE CHECK: NPCs can NEVER step into/through any living player!
    if (playerBlockingOn) {
      let hitsPlayer = false;
      for (let pi = 0; pi < _netTargets.length; pi++) {
        const pt = _netTargets[pi];
        if (!pt || pt.dead || !pt.pos) continue;
        if (Math.abs((pt.pos.y - EYE_HEIGHT) - yCheck) > 2.2) continue;
        const dNew = Math.hypot(nx - pt.pos.x, nz - pt.pos.z);
        if (dNew < minPlayerClear) {
          const dCur = Math.hypot(ePos.x - pt.pos.x, ePos.z - pt.pos.z);
          if (dNew < dCur - 1e-4) { hitsPlayer = true; break; }
        }
      }
      if (hitsPlayer) continue;
    }

    if (nx < -850 && nz > 840) {
      const rw = (typeof islands !== 'undefined' && islands && islands.isAirportRunway && islands.isAirportRunway(nx, nz)) ||
        (typeof city !== 'undefined' && city && city.isAirportRunway && city.isAirportRunway(nx, nz));
      if (rw) continue;
    }
    if (forbidPeace && city && city.isInsidePeaceZone && city.isInsidePeaceZone(nx, nz)) continue;
    if (city && city.canMoveTo) {
      if (!city.canMoveTo(nx, nz, rad, yCheck)) continue;
      if (i < 5 && !city.canMoveTo(lx, lz, rad + 0.08, yCheck)) continue;
    }
    if (avoidRoad && city && city.isOnRoad && city.isOnRoad(nx, nz, 0.45)) continue;
    if (checkTraffic && typeof traffic !== 'undefined' && traffic && traffic.isVehicleApproaching) {
      const vd = traffic.isVehicleApproaching(lx, lz, 2.1, 2.0);
      if (vd.danger) continue;
    }
    ePos.x = nx;
    ePos.z = nz;
    return ang;
  }
  return null;
}

// Release any bench/POI reservation & restore standing rig heights cleanly!
function releaseNpcPoi(npc) {
  if (npc && window.NPCLocomotion) window.NPCLocomotion.breakWalkingPair(npc);
  const prevPoi = npc ? npc.bdiTargetPoi : null;
  if (prevPoi && prevPoi.occupiedBy === npc) {
    prevPoi.occupiedBy = null;
  }
  if (npc && npc.bdiSitting) {
    npc.bdiSitting = false;
    if (npc.rig) {
      if (prevPoi && prevPoi.standX !== undefined && npc.rig.root) {
        npc.rig.root.position.x = prevPoi.standX;
        npc.rig.root.position.z = prevPoi.standZ;
      }
      if (npc.rig.pelvisGroup) npc.rig.pelvisGroup.position.y = 0.90;
      if (npc.rig.leftLegPivot) npc.rig.leftLegPivot.position.y = 0.84;
      if (npc.rig.rightLegPivot) npc.rig.rightLegPivot.position.y = 0.84;
      if (npc.rig.torsoPivot) {
        npc.rig.torsoPivot.position.y = 0.96;
        npc.rig.torsoPivot.rotation.x = 0;
      }
      if (npc.rig.leftCalfPivot) npc.rig.leftCalfPivot.rotation.x = 0;
      if (npc.rig.rightCalfPivot) npc.rig.rightCalfPivot.rotation.x = 0;
      if (npc.rig.leftForearmPivot) npc.rig.leftForearmPivot.rotation.set(0, 0, 0);
      if (npc.rig.rightForearmPivot) npc.rig.rightForearmPivot.rotation.set(0, 0, 0);
    }
  }
}

// Assign a personal lane offset (-1.15m .. +1.15m) & natural walking pace so NO two NPCs walk on a 1D rail!
function ensureNpcPersona(npc, idx) {
  if (npc.bdiPersonaReady) return;
  npc.bdiPersonaReady = true;
  const h1 = Math.sin((idx + 1) * 12.9898) * 43758.5453;
  const r1 = h1 - Math.floor(h1);
  const h2 = Math.sin((idx + 1) * 78.233) * 43758.5453;
  const r2 = h2 - Math.floor(h2);
  npc.bdiLaneOffset = (r1 - 0.5) * 2.3;          // -1.15m .. +1.15m personal sidewalk lane
  npc.bdiPace = 0.80 + r2 * 0.44;                // 0.80x .. 1.24x natural individual walking speed
  npc.bdiPassSign = r1 >= 0.15 ? 1 : -1;         // 85% keep-right passing convention, 15% natural variation
  npc.bdiArcSign = (idx % 2 === 0) ? 1 : -1;
}

function assignSidewalkRouteTo(npc, fromX, fromZ, toX, toZ) {
  if (city && city.npcWorld && city.npcWorld.routeSidewalk) {
    npc.bdiRoute = city.npcWorld.routeSidewalk(fromX, fromZ, toX, toZ);
  } else {
    npc.bdiRoute = [{ x: toX, z: toZ, cross: false }];
  }
  npc.bdiRouteIdx = 0;
  npc.bdiPrevWpX = fromX;
  npc.bdiPrevWpZ = fromZ;
  if (window.NPCLocomotion) window.NPCLocomotion.markRouteDirty(npc);
}

// Multi-corner sidewalk route follower powered by Yuka.js wide-corridor splines, Reynolds Wander, predictive TTC & human micro-life!
function stepAlongSidewalkRoute(npc, ePos, spd, dt, idx, nowMs, allowRoad, extraOpts) {
  if (window.NPCLocomotion) {
    const res = window.NPCLocomotion.stepCorridorRoute(npc, ePos, spd, dt, idx, nowMs, {
      allowRoad: !!allowRoad,
      isPanic: !!(extraOpts && extraOpts.isPanic),
      humanLife: !!(extraOpts && extraOpts.humanLife)
    });
    if (res.arrived) npc.bdiRouteIdx = npc.bdiRoute ? npc.bdiRoute.length : 0;
    return res;
  }
  if (!npc.bdiRoute || npc.bdiRouteIdx >= npc.bdiRoute.length) {
    return { arrived: true, waitingCrosswalk: false, movedAng: null };
  }
  let wp = null, isFinal = false, tx = 0, tz = 0, dx = 0, dz = 0, dist = 0;
  let guard = 0;
  while (npc.bdiRouteIdx < npc.bdiRoute.length && guard++ < 8) {
    wp = npc.bdiRoute[npc.bdiRouteIdx];
    isFinal = (npc.bdiRouteIdx === npc.bdiRoute.length - 1);
    tx = wp.x; tz = wp.z;
    if (!isFinal) {
      const segDx = wp.x - (npc.bdiPrevWpX !== undefined ? npc.bdiPrevWpX : ePos.x);
      const segDz = wp.z - (npc.bdiPrevWpZ !== undefined ? npc.bdiPrevWpZ : ePos.z);
      const segL = Math.hypot(segDx, segDz);
      if (segL > 2.0) {
        const perpX = segDz / segL, perpZ = -segDx / segL;
        const off = npc.bdiLaneOffset || 0;
        const candX = wp.x + perpX * off, candZ = wp.z + perpZ * off;
        if (!city || ((!city.isOnRoad || !city.isOnRoad(candX, candZ, 0.5)) && city.canMoveTo(candX, candZ, 0.5, ePos.y))) {
          tx = candX; tz = candZ;
        }
      }
    }
    dx = tx - ePos.x; dz = tz - ePos.z;
    dist = Math.hypot(dx, dz);
    const arriveR = isFinal ? 1.65 : 2.75;
    if (dist <= arriveR) {
      npc.bdiPrevWpX = wp.x;
      npc.bdiPrevWpZ = wp.z;
      npc.bdiRouteIdx++;
      if (npc.bdiRouteIdx >= npc.bdiRoute.length) {
        return { arrived: true, waitingCrosswalk: false, movedAng: null };
      }
      continue;
    }
    break;
  }

  const desiredAng = Math.atan2(dx, dz);

  // Polite crosswalk traffic check before stepping across a street segment!
  if (wp.cross && !allowRoad && typeof traffic !== 'undefined' && traffic && traffic.isVehicleApproaching) {
    const probeX = ePos.x + Math.sin(desiredAng) * 4.2;
    const probeZ = ePos.z + Math.cos(desiredAng) * 4.2;
    const onCurbNow = !(city && city.isOnRoad && city.isOnRoad(ePos.x, ePos.z, 0.3));
    if (onCurbNow && traffic.isVehicleApproaching(probeX, probeZ, 2.5, 2.5).danger) {
      return { arrived: false, waitingCrosswalk: true, movedAng: desiredAng };
    }
  }

  const onRoadNow = !!(city && city.isOnRoad && city.isOnRoad(ePos.x, ePos.z, 0.35));
  const stepAllowRoad = allowRoad || !!wp.cross || onRoadNow;
  let movedAng = steerMoveGround(ePos, desiredAng, spd * (wp.cross ? 1.25 : 1.0), dt, {
    radius: 0.45,
    lookahead: 1.5,
    avoidRoad: !stepAllowRoad,
    checkTraffic: true,
    self: npc,
    socialPass: true
  });
  if (movedAng === null && !stepAllowRoad) {
    // Fallback without strict road lock if sidewalk is pinched by street furniture
    movedAng = steerMoveGround(ePos, desiredAng, spd, dt, {
      radius: 0.45, lookahead: 1.2, avoidRoad: false, checkTraffic: true, self: npc, socialPass: true
    });
  }
  return { arrived: false, waitingCrosswalk: false, movedAng };
}

function animateHeroCape(rig, speedNorm, flightBlend, nowMs, seed) {
  if (!rig || !rig.heroCape) return;
  const c = rig.heroCape;
  const freq = 0.0052 + flightBlend * 0.0058;
  const t = nowMs * freq + seed * 1.9;
  // Lake Ontario wind flutter when walking + sleek horizontal trailing S-wave cloth ripple during flight!
  const breeze = Math.sin(t) * 0.085 + Math.cos(t * 1.75) * 0.045;
  const flutter = 0.12 + speedNorm * 0.18 + flightBlend * 0.24;
  // Note: during flight torsoPivot pitches +0.98 rad forward, so upper.rotation.x ~0.32 puts the cape cleanly horizontal behind the hero!
  const baseLift = (0.13 + speedNorm * 0.28) * (1 - flightBlend) + (0.32) * flightBlend;
  c.upper.rotation.x = baseLift + breeze;
  c.mid.rotation.x = 0.04 + Math.sin(t * 1.75 - 0.95) * flutter;
  c.tail.rotation.x = -0.05 + Math.sin(t * 2.25 - 2.1) * (flutter * 1.48);
  c.upper.rotation.z = Math.sin(t * 0.72) * (0.045 + flightBlend * 0.035);
  c.mid.rotation.z = Math.cos(t * 1.05 - 0.6) * (0.05 + speedNorm * 0.04);
  c.tail.rotation.z = Math.cos(t * 1.35 - 1.2) * (0.085 + speedNorm * 0.055);

  if (rig.heroFlightJets) {
    const showJets = flightBlend > 0.08;
    const flick = 0.80 + Math.sin(nowMs * 0.048 + seed * 5.1) * 0.26;
    const sc = Math.min(1.22, flightBlend * flick);
    // [0]=leftBoot, [1]=rightBoot (always ignite in flight)
    for (let ji = 0; ji < 2 && ji < rig.heroFlightJets.length; ji++) {
      const jm = rig.heroFlightJets[ji];
      jm.visible = showJets;
      if (showJets) jm.scale.set(0.85 + flightBlend * 0.18, sc, 0.85 + flightBlend * 0.18);
    }
    // [2]=leftPalm, [3]=rightPalm: ONLY ignite when arm is swept back (never on outstretched Superman punch fist!)
    const leftArmBack = !rig.leftArmPivot || rig.leftArmPivot.rotation.x > -0.8;
    const rightArmBack = !rig.rightArmPivot || rig.rightArmPivot.rotation.x > -0.8;
    if (rig.heroFlightJets[2]) {
      rig.heroFlightJets[2].visible = showJets && leftArmBack;
      if (showJets && leftArmBack) rig.heroFlightJets[2].scale.set(0.82, sc * 0.85, 0.82);
    }
    if (rig.heroFlightJets[3]) {
      rig.heroFlightJets[3].visible = showJets && rightArmBack;
      if (showJets && rightArmBack) rig.heroFlightJets[3].scale.set(0.82, sc * 0.85, 0.82);
    }
  }
}

// 3D Skyscraper-Aware Flight Steering (NEVER clips into buildings or roof overhangs!)
const _AIR_STEER = [0, 0.45, -0.45, 0.92, -0.92, 1.45, -1.45];
function steerMoveAir(ePos, desiredAng, spd, dt) {
  const stepDist = spd * dt;
  const look = Math.max(stepDist * 2.5, 4.2);
  const yCheck = ePos.y;
  for (let i = 0; i < _AIR_STEER.length; i++) {
    const ang = desiredAng + _AIR_STEER[i];
    const sx = Math.sin(ang), sz = Math.cos(ang);
    const nx = ePos.x + sx * stepDist;
    const nz = ePos.z + sz * stepDist;
    const lx = ePos.x + sx * look;
    const lz = ePos.z + sz * look;
    if (city && city.canMoveTo) {
      if (!city.canMoveTo(nx, nz, 0.95, yCheck)) continue;
      if (!city.canMoveTo(lx, lz, 1.05, yCheck)) continue;
      if (!city.canMoveTo(nx, nz, 0.95, yCheck + 1.4)) continue;
    }
    ePos.x = nx;
    ePos.z = nz;
    return ang;
  }
  return null;
}

// Continuous Gapless Additive Flight Ribbons + Expanding 3D Combat Impact Shockwave Rings!
const heroFlightStreaks = [];
const _flightStreakGeo = new THREE.CylinderGeometry(0.022, 0.068, 2.05, 6, 1, true);
_flightStreakGeo.rotateX(Math.PI * 0.5);
const _impactRingGeo = new THREE.RingGeometry(0.22, 0.38, 16);

function spawnFlightStreak(x, y, z, yaw, colorHex) {
  if (heroFlightStreaks.length >= 44) return;
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex || 0x7dd3fc,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const m = new THREE.Mesh(_flightStreakGeo, mat);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  scene.add(m);
  heroFlightStreaks.push({ mesh: m, mat, life: 0.34, maxLife: 0.34, isRing: false });
}

function spawnImpactRing(x, y, z, colorHex) {
  if (heroFlightStreaks.length >= 48) return;
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex || 0x38bdf8,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const m = new THREE.Mesh(_impactRingGeo, mat);
  m.position.set(x, y, z);
  m.lookAt(player.pos);
  scene.add(m);
  heroFlightStreaks.push({ mesh: m, mat, life: 0.24, maxLife: 0.24, isRing: true });
}

function updateFlightStreaks(dt) {
  for (let i = heroFlightStreaks.length - 1; i >= 0; i--) {
    const s = heroFlightStreaks[i];
    s.life -= dt;
    if (s.life <= 0) {
      scene.remove(s.mesh);
      s.mat.dispose();
      heroFlightStreaks.splice(i, 1);
    } else {
      const k = s.life / s.maxLife;
      if (s.isRing) {
        const sc = 0.7 + (1 - k) * 3.4;
        s.mesh.scale.set(sc, sc, 1);
        s.mat.opacity = k * 0.9;
      } else {
        s.mat.opacity = k * 0.56;
        s.mesh.scale.set(0.55 + k * 0.45, 0.55 + k * 0.45, 0.85 + (1 - k) * 0.55);
      }
    }
  }
}

// Live Combat Energy Bolts (Hero aerial blasts + Alien/Anti-Air plasma bolts!)
const npcBolts = [];
const _npcBoltGeo = new THREE.SphereGeometry(0.18, 7, 6);
const _heroBoltMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
const _alienBoltMat = new THREE.MeshBasicMaterial({ color: 0xe879f9, toneMapped: false });
const _robotBoltMat = new THREE.MeshBasicMaterial({ color: 0xef4444, toneMapped: false });

function spawnNpcBolt(shooter, sx, sy, sz, tx, ty, tz, isHero, dmg) {
  if (npcBolts.length >= 16) return;
  const dx = tx - sx, dy = ty - sy, dz = tz - sz;
  const len = Math.hypot(dx, dy, dz) || 1;
  const spd = isHero ? 36.0 : 25.0;
  const mat = isHero ? _heroBoltMat : (shooter.kind === 'robot' ? _robotBoltMat : _alienBoltMat);
  const mesh = new THREE.Mesh(_npcBoltGeo, mat);
  mesh.position.set(sx, sy, sz);
  mesh.scale.set(1.0, 1.0, 2.2);
  mesh.lookAt(tx, ty, tz);
  scene.add(mesh);
  npcBolts.push({
    mesh,
    shooter,
    isHero: !!isHero,
    dmg: dmg || (isHero ? 14 : 11),
    vx: (dx / len) * spd,
    vy: (dy / len) * spd,
    vz: (dz / len) * spd,
    life: 2.2
  });
  const dPl = Math.hypot(sx - player.pos.x, sz - player.pos.z);
  audio.playEnergyBolt(dPl, isHero);
}

function damageHeroFromEnemy(hero, attacker, dmg) {
  if (!hero || hero.isDead || hero.kind !== 'hero') return;
  const hpPos = hero.rig && hero.rig.root ? hero.rig.root.position : null;
  if (!hpPos) return;
  hero.hp = Math.max(Math.ceil(hero.maxHp * 0.14), hero.hp - dmg);
  hero.flinchTimer = 0.18;
  setEnemyTint(hero, 0xf43f5e);
  hero.hitFlashTimer = 0.12;
  if (hero.rig && hero.rig.updateNameplate) hero.rig.updateNameplate(hero.hp, hero.maxHp, false);
  if (attacker && attacker.rig && attacker.rig.root) {
    const ap = attacker.rig.root.position;
    const dx = hpPos.x - ap.x, dz = hpPos.z - ap.z;
    const d = Math.hypot(dx, dz) || 1;
    hero.vx += (dx / d) * 4.5;
    hero.vz += (dz / d) * 4.5;
    hero.heroTargetRef = attacker;
  }
  const dPl = Math.hypot(hpPos.x - player.pos.x, hpPos.z - player.pos.z);
  if (dPl < 55) {
    spawnDebris(hpPos.x, hpPos.y + 1.25, hpPos.z, 0xf97316, 8, 7);
    spawnImpactRing(hpPos.x, hpPos.y + 1.3, hpPos.z, 0xf43f5e);
  }
  // Tactical survival: if low HP, hero jet-boosts into the sky to recover briefly!
  if (hero.hp < hero.maxHp * 0.30 && !hero.isFlying) {
    hero.isFlying = true;
    hero.targetAlt = 11.0 + Math.random() * 4.0;
    hero.heroState = 'dodge_back';
    hero.heroStateTimer = 2.0;
    audio.playHeroTakeoff(dPl);
  }
}

function attackCitizenFromEnemy(civ, attacker) {
  if (!civ || civ.isDead || civ.kind !== 'civilian') return;
  const cp = civ.rig && civ.rig.root ? civ.rig.root.position : null;
  if (!cp) return;
  civ.isFleeing = true;
  civ.fleeTimer = 8.0;
  civ.ambientPanicTimer = 8.0;
  civ.flinchTimer = 0.25;
  setEnemyTint(civ, 0xfb923c);
  civ.hitFlashTimer = 0.18;
  // Citizens take non-lethal shock/panic knockback so players & heroes can rescue them heroically!
  civ.hp = Math.max(12, civ.hp - 8);
  if (civ.rig && civ.rig.updateNameplate) civ.rig.updateNameplate(civ.hp, civ.maxHp, false);
  if (attacker && attacker.rig && attacker.rig.root) {
    const ap = attacker.rig.root.position;
    civ.ambientThreatX = ap.x;
    civ.ambientThreatZ = ap.z;
    const dx = cp.x - ap.x, dz = cp.z - ap.z;
    const d = Math.hypot(dx, dz) || 1;
    civ.vx += (dx / d) * 4.2;
    civ.vz += (dz / d) * 4.2;
  }
  const dPl = Math.hypot(cp.x - player.pos.x, cp.z - player.pos.z);
  if (dPl < 45) {
    spawnDebris(cp.x, cp.y + 1.1, cp.z, 0xfb923c, 4, 4);
    if (dPl < 28 && Math.random() < 0.45) audio.playCivilianGasp();
  }
}

function updateNpcBolts(dt) {
  for (let i = npcBolts.length - 1; i >= 0; i--) {
    const b = npcBolts[i];
    b.life -= dt;
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.y += b.vy * dt;
    b.mesh.position.z += b.vz * dt;
    const bx = b.mesh.position.x, by = b.mesh.position.y, bz = b.mesh.position.z;
    let hit = (b.life <= 0) || (by < 0.15);

    if (!hit && by < 24 && city && city.canMoveTo && !city.canMoveTo(bx, bz, 0.25, by)) {
      hit = true;
      if (Math.hypot(bx - player.pos.x, bz - player.pos.z) < 55) spawnDebris(bx, by, bz, b.isHero ? 0x38bdf8 : 0xe879f9, 4, 5);
    }

    // Check hit vs Player (only enemy bolts)
    if (!hit && !b.isHero && !state.isDead && !state.onSubway && !state.onTaxi) {
      const inPeace = city && city.isInsidePeaceZone && city.isInsidePeaceZone(player.pos.x, player.pos.z, player.pos.y);
      if (!inPeace && Math.hypot(bx - player.pos.x, by - (player.pos.y - 0.5), bz - player.pos.z) < 1.15) {
        hit = true;
        damagePlayer(b.dmg);
        audio.playImpact('punch');
      }
    }

    // Check hit vs NPCs (Heroes shoot Enemies; Enemies shoot Heroes & Citizens!)
    if (!hit) {
      for (let ei = 0; ei < enemies.length; ei++) {
        const e = enemies[ei];
        if (!e || e.isDead || e.isKnockedOut || e === b.shooter || !e.rig || !e.rig.root) continue;
        if (b.isHero && (e.kind === 'hero' || e.kind === 'civilian')) continue;
        if (!b.isHero && e.kind !== 'hero' && e.kind !== 'civilian') continue;
        if (b.isHero && e.kind === 'snatcher' && !e.unmasked) continue;
        const ep = e.rig.root.position;
        if (Math.abs(ep.x - bx) > 1.3 || Math.abs(ep.z - bz) > 1.3) continue;
        if (Math.abs((ep.y + 1.1) - by) > 1.35) continue;
        hit = true;
        if (b.isHero) {
          const playerNear = Math.hypot(player.pos.x - ep.x, player.pos.z - ep.z) < 55;
          const minFloor = e.isCityBoss ? Math.ceil(e.maxHp * (playerNear ? 0.15 : 0.45)) : (e.isEmergencyEnemy && !playerNear ? Math.ceil(e.maxHp * 0.40) : 0);
          const applied = Math.max(0, Math.min(b.dmg, e.hp - minFloor));
          if (applied > 0) {
            e.hp -= applied;
            e.flinchTimer = 0.16;
            e.lastAttacker = b.shooter;
            e.lastAttackerTime = Date.now();
            setEnemyTint(e, 0x38bdf8);
            e.hitFlashTimer = 0.12;
            if (e.rig.updateNameplate) e.rig.updateNameplate(e.hp, e.maxHp, e.isStaggered);
            if (Math.hypot(ep.x - player.pos.x, ep.z - player.pos.z) < 55) spawnDebris(bx, by, bz, 0x38bdf8, 5, 6);
            if (e.hp <= 0 && !e.isDead) killEnemy(e, false, null);
          }
        } else if (e.kind === 'hero') {
          damageHeroFromEnemy(e, b.shooter, b.dmg);
        } else if (e.kind === 'civilian') {
          attackCitizenFromEnemy(e, b.shooter);
        }
        break;
      }
    }

    if (hit) {
      scene.remove(b.mesh);
      npcBolts.splice(i, 1);
    }
  }
}

function updateEnemies(dt) {
  updateNpcBolts(dt);
  updateFlightStreaks(dt);
  let nearestStaggered = null;
  let minDist = 4.0;
  const nowMs = Date.now();
  const playerY = player.pos.y;
  const playerInPeace = (city && playerY <= 50) ? city.isInsidePeaceZone(player.pos.x, player.pos.z, playerY) : false;

  // Ambient subway train passenger animations (only animate when player is underground)
  if (subwayTrainPassengers.length > 0 && playerY < -2.0) {
    const pTime = nowMs * 0.0018;
    for (let i = 0; i < subwayTrainPassengers.length; i++) {
      const sp = subwayTrainPassengers[i];
      if (sp && sp.headPivot) {
        sp.headPivot.rotation.y = Math.sin(pTime + i * 1.5) * 0.18;
      }
    }
  }

  // Pooled target list: local player + any active peers when hosting (zero alloc)
  const localAway = state.isDead || state.isPaused || !state.inGame;
  _netTargetPool[0].pos = player.pos;
  _netTargetPool[0].remoteId = null;
  _netTargetPool[0].inPeace = playerInPeace;
  _netTargetPool[0].dead = localAway;
  _netTargets.length = 1;
  _netTargets[0] = _netTargetPool[0];
  let maxPlayerZ = player.pos.z;
  let minPlayerY = playerY;
  let anyAlive = !localAway;

  if (isNetHostWithPeers()) {
    let tIdx = 1;
    window.multiplayer.remotePlayers.forEach((rp, id) => {
      const ep = rp.eyePos;
      if (!_netTargetPool[tIdx]) {
        _netTargetPool[tIdx] = { pos: null, remoteId: null, inPeace: false, dead: false };
      }
      const slot = _netTargetPool[tIdx++];
      slot.pos = ep;
      slot.remoteId = id;
      slot.inPeace = (city && ep.y <= 50) ? city.isInsidePeaceZone(ep.x, ep.z, ep.y) : false;
      slot.dead = !(rp.health > 0);
      if (!slot.dead) anyAlive = true;
      if (ep.z > maxPlayerZ) maxPlayerZ = ep.z;
      if (ep.y < minPlayerY) minPlayerY = ep.y;
      _netTargets.push(slot);
    });
  }

  // Lazy-stream island citizens when approaching harbour/islands; unload cleanly after 12s back downtown
  if (maxPlayerZ > 550 || state.onFerry || state.onIsland) {
    ensureIslandCitizensPopulated();
  } else if (maxPlayerZ < 200 && !state.onFerry && !state.onIsland && !state.onPlane && minPlayerY < 20) {
    islandLeaveUnloadTimer += dt;
    if (islandLeaveUnloadTimer > 12.0) {
      islandLeaveUnloadTimer = 0;
      unloadDistantIslandCitizens();
    }
  } else {
    islandLeaveUnloadTimer = 0;
  }

  // Dynamic Roaming Distance Culling & Local Neighborhood Respawn
  state.enemyRoamingTimer = (state.enemyRoamingTimer || 0) + dt;
  if (state.enemyRoamingTimer >= 1.2 && !isNetGuest()) {
    state.enemyRoamingTimer = 0;
    const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;

    let spawnedThisTick = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.isDead || e.isKnockedOut || e.isMissionGuard || e.isEmergencyEnemy || e.isEmergencyCitizen || e.kind === 'hero' || e.isDeckEnemy || e.isRemoteMirror || e.isSubwayCitizen) continue;
      if (e.isIslandCitizen && !e.isDynamicIslandSpawn) continue;
      if (e.kind === 'civilian' && !e.isDynamicIslandSpawn) {
        // Recycle distant (>175m) calm downtown pedestrians onto sidewalks near the player so Toronto never feels empty!
        const dc = nearestPlayerDist(e.rig.root.position.x, e.rig.root.position.z);
        if (dc > 175 && player.pos.z < 650 && spawnedThisTick < 2) {
          const ang = Math.random() * Math.PI * 2;
          const rr = 22 + Math.random() * 58;
          let rx = player.pos.x + Math.cos(ang) * rr;
          let rz = player.pos.z + Math.sin(ang) * rr;
          if (city && city.snapOffRoad) {
            const sn = city.snapOffRoad(rx, rz, 1.5, 0.65);
            if (sn) { rx = sn.x; rz = sn.z; }
          }
          if (rz < 640 && (!city || !city.canMoveTo || city.canMoveTo(rx, rz, 0.48, 0))) {
            releaseNpcPoi(e);
            e.bdiGoal = null;
            e.rig.root.position.set(rx, (city && city.floorAt) ? city.floorAt(rx, rz, 0) : 0, rz);
            if (window.NPCLocomotion) window.NPCLocomotion.resetNpcMotion(e, e.rig.root.position);
            e._lastFloorX = undefined;
            spawnedThisTick++;
          }
        }
        continue;
      }

      const d = nearestPlayerDist(e.rig.root.position.x, e.rig.root.position.z);
      if (d > (e.isDynamicIslandSpawn ? 140 : 115)) {
        disposeFighterRig(e.rig);
        enemies.splice(i, 1);
      }
    }

    // Keep 10 NPC Hero Allies synced 1-for-1 against active multiplayer friends!
    syncNpcHeroSquad();

    let aliveAmbientThreats = 0;
    let aliveDowntownCitizens = 0;
    let nearbyCitizens = 0;
    const onIslandsNow = (player.pos.z > 840 || (typeof islands !== 'undefined' && islands && islands.isInsideIslands && islands.isInsideIslands(player.pos.x, player.pos.z)));
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;
      if (!e.isMissionGuard && !e.isEmergencyEnemy && !e.isDeckEnemy && !e.isUfoDeckGuard && !e.isIslandCitizen && !e.isSubwayCitizen && e.kind !== 'hero') {
        if (e.kind === 'civilian') aliveDowntownCitizens++;
        else aliveAmbientThreats++;
      }
      if (onIslandsNow && (e.kind === 'civilian' || e.isIslandCitizen) && e.rig && e.rig.root) {
        if (nearestPlayerDist(e.rig.root.position.x, e.rig.root.position.z) < 65) nearbyCitizens++;
      }
    }
    // Keep Toronto calm & realistic: plenty of peaceful citizens, only 2-4 stray ambient bad guys outside Emergencies!
    const maxStrayThreats = Math.max(2, Math.min(5, Math.round(cfg.targetEnemies * (1 - cfg.civilianRatio))));
    if (!onIslandsNow && aliveAmbientThreats < maxStrayThreats && spawnedThisTick < 1) {
      spawnedThisTick++;
      spawnSingleReinforcement();
    } else if (!onIslandsNow && aliveDowntownCitizens < 28 && spawnedThisTick < 1) {
      spawnedThisTick++;
      const ang = Math.random() * Math.PI * 2;
      const rr = 28 + Math.random() * 60;
      const sx = player.pos.x + Math.cos(ang) * rr, sz = player.pos.z + Math.sin(ang) * rr;
      if (city && city.canMoveTo && city.canMoveTo(sx, sz, 0.5, 0) && sz < 650) {
        spawnEnemy(sx, sz, 'civilian', Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length));
      }
    }

    if (onIslandsNow && nearbyCitizens < 24 && enemies.length < 235 && spawnedThisTick < 1) {
      const toSpawn = 1; // 1 citizen per tick prevents random island walk-in lag spikes!
      for (let s = 0; s < toSpawn; s++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 14 + Math.random() * 42;
        const sx = player.pos.x + Math.cos(angle) * dist;
        const sz = player.pos.z + Math.sin(angle) * dist;
        const onRwy = (sx < -850 && sz > 840) && (
          (typeof islands !== 'undefined' && islands && islands.isAirportRunway && islands.isAirportRunway(sx, sz)) ||
          (typeof city !== 'undefined' && city && city.isAirportRunway && city.isAirportRunway(sx, sz))
        );
        if (onRwy) continue;
        if (city && city.canMoveTo && city.canMoveTo(sx, sz, 0.5, 0.55)) {
          const archIdx = Math.floor(Math.random() * CIVILIAN_ARCHETYPES.length);
          const cit = spawnEnemy(sx, sz, 'civilian', archIdx);
          if (cit) {
            cit.isIslandCitizen = true;
            cit.isDynamicIslandSpawn = true;
          }
        }
      }
    }
  }

  _sepNearEnemies.length = 0;
  for (let pi = 0; pi < enemies.length; pi++) {
    const pe = enemies[pi];
    if (!pe || pe.isDead || pe.isKnockedOut || pe.isRemoteMirror || !pe.rig || !pe.rig.root) continue;
    const pep = pe.rig.root.position;
    if (Math.abs(pep.x - player.pos.x) <= 95 && Math.abs(pep.z - player.pos.z) <= 95) {
      _sepNearEnemies.push(pe);
      if (window.NPCLocomotion) window.NPCLocomotion.ensureVehicle(pe, pep, pi);
    }
  }
  if (window.NPCLocomotion) {
    window.NPCLocomotion.beginFrame({
      city,
      traffic: (typeof traffic !== 'undefined' ? traffic : null),
      islands: (typeof islands !== 'undefined' ? islands : null),
      player,
      state,
      netTargets: _netTargets,
      nearEnemies: _sepNearEnemies,
      eyeHeight: EYE_HEIGHT,
      nowMs,
      dt
    });
  }
  const fallbackTarget = _netTargets[0];

  for (let idx = 0; idx < enemies.length; idx++) {
    const enemy = enemies[idx];

    if (enemy.hitFlashTimer > 0) {
      enemy.hitFlashTimer -= dt;
      if (enemy.hitFlashTimer <= 0 && !enemy.isDead && !enemy.isStaggered) {
        restoreEnemyTint(enemy);
      }
    }

    // 1. Knockout knockdown animation
    if (enemy.isKnockedOut) {
      if (enemy.koProgress < 1.0) {
        enemy.koProgress = Math.min(1.0, enemy.koProgress + dt * 3.2);
        enemy.rig.root.rotation.x = -Math.PI / 2 * enemy.koProgress;
        enemy.rig.root.position.y = (enemy.isUfoDeckGuard && typeof alienMothership !== 'undefined' ? alienMothership.deckY : (enemy.deckFloorY || 0)) + 0.22 * (1 - enemy.koProgress) + 0.12 * enemy.koProgress;
        enemy.rig.leftLegPivot.rotation.x = 0.35 * enemy.koProgress;
        enemy.rig.rightLegPivot.rotation.x = 0.45 * enemy.koProgress;
        enemy.rig.leftArmPivot.rotation.x = 0.5 * enemy.koProgress;
        enemy.rig.rightArmPivot.rotation.x = 0.5 * enemy.koProgress;
      }
      continue;
    }

    if (enemy.isDead) continue;

    const ePos = enemy.rig.root.position;
    const distToPlayer = Math.hypot(ePos.x - player.pos.x, ePos.y - playerY, ePos.z - player.pos.z);

    // Hide underground subway platform commuters when player is on surface street/sky
    const subwayHidden = !!(enemy.isSubwayCitizen && playerY > -2.0);
    const npcVisCap = (IS_LITE_HW ? 105 : (IS_PERF_HW ? 125 : 210)) + (IS_PERF_HW && (state.isPlayerFlying || state.onUfo || state.onPlane || playerY > 22) ? 45 : 0);
    const rootVisible = !subwayHidden && (distToPlayer < npcVisCap);
    enemy.rig.root.visible = rootVisible;
    if (rootVisible && IS_PERF_HW && (!window.FOD_SCENE_OPT || window.FOD_SCENE_OPT.enabled)) {
      if (!enemy.rig._microParts) {
        const mp = [];
        const maskGrp = enemy.rig.heroMaskGroup || null;
        enemy.rig.root.traverse((ch) => {
          if (!ch.isMesh || ch === enemy.rig.headMesh || ch === enemy.rig.shadowCaster || ch === enemy.rig.hairMesh) return;
          if (maskGrp && (ch === maskGrp || ch.parent === maskGrp)) return;
          if (ch.visible === false) return;
          const g = ch.geometry;
          if (g) {
            if (!g.boundingSphere) g.computeBoundingSphere();
            const r = g.boundingSphere ? g.boundingSphere.radius : 1;
            const scMax = Math.max(ch.scale.x || 1, ch.scale.y || 1, ch.scale.z || 1);
            if (r * scMax < 0.095) mp.push(ch);
          }
        });
        enemy.rig._microParts = mp;
        enemy.rig._microVis = true;
      }
      const wantMicro = distToPlayer < 26;
      if (enemy.rig._microVis !== wantMicro) {
        enemy.rig._microVis = wantMicro;
        const mp = enemy.rig._microParts;
        for (let mi = 0; mi < mp.length; mi++) mp[mi].visible = wantMicro;
      }
    }
    if (enemy.rig.shadowCaster) {
      enemy.rig.shadowCaster.castShadow = rootVisible && (distToPlayer < 55);
    }
    if (enemy.rig.nameplateSprite) {
      const isCalmCiv = (enemy.kind === 'civilian' && !enemy.isFleeing && !(enemy.ambientPanicTimer > 0) && !enemy.isEmergencyCitizen && enemy.hp >= enemy.maxHp);
      const maxNpDist = isCalmCiv ? 13 : (enemy.kind === 'hero' ? 42 : 48);
      const showNp = rootVisible && (distToPlayer < maxNpDist) && (Math.abs(ePos.y - playerY) < 15);
      enemy.rig.nameplateSprite.visible = showNp;
      if (showNp) {
        // Clamp close-up screen size so nameplates NEVER balloon into a massive banner at 2-5m!
        const baseW = enemy.kind === 'civilian' ? 0.78 : 0.96;
        const baseH = enemy.kind === 'civilian' ? 0.21 : 0.26;
        const distScale = Math.max(0.46, Math.min(1.12, distToPlayer / 9.5));
        enemy.rig.nameplateSprite.scale.set(baseW * distScale, baseH * distScale, 1);
      }
    }

    // Safety escort: keep citizens strictly off active airport runways and taxiways
    if (enemy.kind === 'civilian' && ePos.x < -850 && ePos.z > 840) {
      const onRunway = (typeof islands !== 'undefined' && islands && islands.isAirportRunway && islands.isAirportRunway(ePos.x, ePos.z)) ||
        (typeof city !== 'undefined' && city && city.isAirportRunway && city.isAirportRunway(ePos.x, ePos.z));
      if (onRunway) {
        ePos.set(-1060 + (Math.random() - 0.5) * 16, 0.55, 938 + (Math.random() - 0.5) * 6);
        enemy._lastFloorX = undefined;
        enemy.wanderAngle = Math.PI;
        enemy.wanderTimer = 3.0;
      }
    }

    // Network mirror of a host-owned NPC: render only, no AI
    if (enemy.isRemoteMirror) {
      updateMirrorEnemy(enemy, dt);
      if (enemy.isStaggered && distToPlayer < minDist) {
        nearestStaggered = enemy; minDist = distToPlayer;
      }
      continue;
    }

    // Pick nearest living player (zero alloc)
    const picked = pickNearestNetTarget(ePos, anyAlive);
    const tpos = picked ? picked.pos : fallbackTarget.pos;
    const tgtRemoteId = picked ? picked.remoteId : fallbackTarget.remoteId;
    const targetInPeace = picked ? picked.inPeace : true;
    const distToTarget = Math.hypot(ePos.x - tpos.x, ePos.y - tpos.y, ePos.z - tpos.z);

    // Distance LOD: skip physics, collision & limb animations for distant ambient NPCs (>135m)
    // (Always keep active NPC Heroes & active emergency squads updating smoothly!)
    if (enemy.kind !== 'hero' && !enemy.isUfoDeckGuard && !enemy.isEmergencyEnemy && !enemy.isEmergencyCitizen &&
        distToPlayer > 135 && distToTarget > 135 && Math.abs(enemy.vx) < 0.05 && Math.abs(enemy.vz) < 0.05 && !enemy.isStaggered) {
      continue;
    }

    // (_sepNearEnemies pre-populated before loop for symmetric Yuka TTC & dyad awareness)

    // Apply knockback velocity
    if (Math.abs(enemy.vx) > 0.001 || Math.abs(enemy.vz) > 0.001) {
      const nextKx = ePos.x + enemy.vx * dt;
      const nextKz = ePos.z + enemy.vz * dt;
      if (!city || city.canMoveTo(nextKx, nextKz, 0.45, ePos.y)) {
        ePos.x = nextKx;
        ePos.z = nextKz;
      } else {
        enemy.vx = 0;
        enemy.vz = 0;
      }
      enemy.vx *= 0.86;
      enemy.vz *= 0.86;
    }

    // Keep within world bounds (including elevated Alien Spaceship Battle Deck!)
    if (enemy.isUfoDeckGuard && typeof alienMothership !== 'undefined') {
      enemy.deckFloorY = alienMothership.deckY;
      ePos.y = alienMothership.deckY;
      const udx = ePos.x - alienMothership.x;
      const udz = ePos.z - alienMothership.z;
      const ur = Math.hypot(udx, udz);
      if (ur < 4.95) {
        const ang = ur > 0.01 ? Math.atan2(udx, udz) : (idx * 2.1);
        ePos.x = alienMothership.x + Math.sin(ang) * 4.95;
        ePos.z = alienMothership.z + Math.cos(ang) * 4.95;
      } else if (ur > 15.9) {
        ePos.x = alienMothership.x + (udx / ur) * 15.9;
        ePos.z = alienMothership.z + (udz / ur) * 15.9;
      }
      // Before player flies up near the ship, patrol calmly around the Command Dome instead of shooting down at streets!
      const pDistToDeck = Math.hypot(player.pos.x - alienMothership.x, (player.pos.y - EYE_HEIGHT) - alienMothership.deckY, player.pos.z - alienMothership.z);
      if (pDistToDeck > 28.0 && alienMothership.phase === 'patrol') {
        enemy.guardOrbitAng = (enemy.guardOrbitAng || (idx * 2.09)) + dt * 0.42;
        const tx = alienMothership.x + Math.cos(enemy.guardOrbitAng) * 10.2;
        const tz = alienMothership.z + Math.sin(enemy.guardOrbitAng) * 10.2;
        ePos.x += (tx - ePos.x) * Math.min(1, dt * 3.5);
        ePos.z += (tz - ePos.z) * Math.min(1, dt * 3.5);
        enemy.rig.root.rotation.y = -enemy.guardOrbitAng;
        enemy.walkPhase = (enemy.walkPhase || 0) + dt * 3.6;
        const ls = Math.sin(enemy.walkPhase) * 0.35;
        enemy.rig.leftLegPivot.rotation.x = ls;
        enemy.rig.rightLegPivot.rotation.x = -ls;
        continue;
      }
    } else if (enemy.isDeckEnemy && city && city.landmarks && city.landmarks.cnTower) {
      ePos.y = enemy.deckFloorY || 342.0;
      const cx = city.landmarks.cnTower[0];
      const cz = city.landmarks.cnTower[1];
      const edx = ePos.x - cx;
      const edz = ePos.z - cz;
      const er = Math.hypot(edx, edz);
      if (er < 5.2 && er > 0.01) {
        ePos.x = cx + (edx / er) * 5.2;
        ePos.z = cz + (edz / er) * 5.2;
      } else if (er > 21.2) {
        ePos.x = cx + (edx / er) * 21.2;
        ePos.z = cz + (edz / er) * 21.2;
      }
    } else if (enemy.isSubwayCitizen) {
      const pY = (city && city.subway) ? city.subway.platformY : -14.0;
      ePos.y = pY;
      if (city && city.subway && Array.isArray(city.subway.stations)) {
        const st = city.subway.stations.find(s => s.id === enemy.subwayStationId);
        if (st) {
          ePos.x = Math.max(st.x - 4.5, Math.min(st.x + 4.5, ePos.x));
          ePos.z = Math.max(st.z - 30.0, Math.min(st.z + 30.0, ePos.z));
        }
      }
    } else if (enemy.isIslandCitizen || ePos.z > 840 || (typeof islands !== 'undefined' && islands && islands.isInsideIslands && islands.isInsideIslands(ePos.x, ePos.z))) {
      const izBase = (typeof islands !== 'undefined' && islands && islands.Z_BASE) ? islands.Z_BASE : 1200;
      ePos.x = Math.max(-1450, Math.min(1350, ePos.x));
      ePos.z = Math.max(izBase - 360, Math.min(izBase + 620, ePos.z));
    } else if (city && city.bounds) {
      ePos.x = Math.max(city.bounds.minX + 5, Math.min(city.bounds.maxX - 5, ePos.x));
      ePos.z = Math.max(city.bounds.minZ + 5, Math.min(city.bounds.maxZ - 5, ePos.z));
    } else {
      ePos.x = Math.max(-36, Math.min(36, ePos.x));
      ePos.z = Math.max(-36, Math.min(36, ePos.z));
    }

    // Update ground NPCs vertical elevation only when moved significantly (skip while beaming down or while a Hero is flying!)
    const heroAirborne = (enemy.kind === 'hero' && (enemy.isFlying || (enemy.flightAlt || 0) > 0.05));
    if (!enemy.isDeckEnemy && !enemy.isUfoDeckGuard && !enemy.isSubwayCitizen && !heroAirborne && !(enemy.beamDropProgress !== undefined && enemy.beamDropProgress < 1.0) && city && city.floorAt) {
      if (enemy._lastFloorX === undefined || Math.abs(ePos.x - enemy._lastFloorX) > 0.12 || Math.abs(ePos.z - enemy._lastFloorZ) > 0.12) {
        enemy._lastFloorX = ePos.x;
        enemy._lastFloorZ = ePos.z;
        ePos.y = city.floorAt(ePos.x, ePos.z, ePos.y);
      }
    }

    // Peace Sanctuary Repulsion: push hostile street enemies away from ground sanctuary (citizens & heroes may enter!)
    if (city && city.peaceZone && !enemy.isDeckEnemy && enemy.kind !== 'civilian' && enemy.kind !== 'hero') {
      const edx = ePos.x - city.peaceZone.x;
      const edz = ePos.z - city.peaceZone.z;
      const minSafeDist = city.peaceZone.radius + 3.0;
      if (Math.abs(edx) < minSafeDist && Math.abs(edz) < minSafeDist) {
        const edist = Math.hypot(edx, edz);
        if (edist < minSafeDist && edist > 0.05) {
          const push = (minSafeDist - edist);
          const px = ePos.x + (edx / edist) * push;
          const pz = ePos.z + (edz / edist) * push;
          if (!city || city.canMoveTo(px, pz, 0.45, ePos.y)) {
            ePos.x = px;
            ePos.z = pz;
          }
          enemy.vx += (edx / edist) * 6.0;
          enemy.vz += (edz / edist) * 6.0;
        }
      }
    }

    // Hostile enemies face target by default; Heroes & Citizens manage their own natural heading
    if (enemy.kind !== 'civilian' && enemy.kind !== 'hero') {
      enemy.rig.root.rotation.y = Math.atan2(tpos.x - ePos.x, tpos.z - ePos.z);
    }

    // Handle Flinch on Hit
    if (enemy.flinchTimer > 0) {
      enemy.flinchTimer -= dt;
      enemy.rig.torsoPivot.rotation.x = 0.35;
      enemy.rig.headPivot.rotation.x = -0.3;
    } else {
      enemy.rig.torsoPivot.rotation.x = 0;
      enemy.rig.headPivot.rotation.x = 0;
    }

    // Check Stagger state (debounced material color flip)
    if (enemy.isStaggered) {
      enemy.staggerTimer -= dt;
      if (enemy.staggerTimer <= 0) {
        enemy.isStaggered = false;
        enemy._lastStaggerFlash = -1;
        restoreEnemyTint(enemy);
        enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, false);
      } else {
        const flashState = Math.sin(nowMs * 0.02) > 0 ? 1 : 0;
        if (enemy._lastStaggerFlash !== flashState) {
          enemy._lastStaggerFlash = flashState;
          setEnemyTint(enemy, flashState ? 0xffea00 : 0xef4444);
        }
        enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, true);
      }
      enemy.rig.torsoPivot.rotation.x = 0.3;
      enemy.rig.headPivot.rotation.z = Math.sin(nowMs * 0.007) * 0.25;
      enemy.rig.leftArmPivot.rotation.x = -0.3;
      enemy.rig.rightArmPivot.rotation.x = -0.3;
    }

    // Track Glory Target
    if (enemy.isStaggered && distToPlayer < minDist) {
      nearestStaggered = enemy;
      minDist = distToPlayer;
    }

    const tgtOnDeck = isOnCnObservationDeck(tpos.x, tpos.y, tpos.z);
    const isDifferentFloor = (enemy.isDeckEnemy && (!tgtOnDeck || Math.abs(tpos.y - ePos.y) > 2.5)) ||
      (!enemy.isDeckEnemy && (tgtOnDeck || (tpos.y - ePos.y) > 32));

    ensureNpcPersona(enemy, idx);

    // =========================================================================
    // 1. AUTONOMOUS SUPERHERO BDI ENGINE (GOALS, CURVED ARCS, TEAM ROLES & REAL ACTIONS)
    // =========================================================================
    if (enemy.kind === 'hero') {
      if (enemy.hp < enemy.maxHp) enemy.hp = Math.min(enemy.maxHp, enemy.hp + dt * 11);
      if (enemy.heroBoltCd > 0) enemy.heroBoltCd -= dt;
      if (enemy.heroStateTimer > 0) enemy.heroStateTimer -= dt;
      if (enemy.heroLandingTimer > 0) enemy.heroLandingTimer -= dt;
      if (enemy.heroGreetTimer > 0) enemy.heroGreetTimer -= dt;

      const heroMoveSpeed = (enemy.speed || 5.5) * (0.94 + (enemy.bdiPace || 1.0) * 0.12);
      let moveNorm = 0;
      if (enemy._groundY === undefined || enemy._lastFloorX === undefined ||
          Math.abs(ePos.x - enemy._lastFloorX) > 0.35 || Math.abs(ePos.z - enemy._lastFloorZ) > 0.35) {
        enemy._lastFloorX = ePos.x;
        enemy._lastFloorZ = ePos.z;
        enemy._groundY = (city && city.floorAt) ? city.floorAt(ePos.x, ePos.z, 0) : 0;
      }
      const floorAt = enemy._groundY || 0;

      // Helper: apply flying altitude, dynamic banking roll, horizontal flight posture, cape & ground shadow
      const updateHeroFlightPose = (desiredFly, desiredAlt, isDiving, bankRoll) => {
        if (desiredFly && !enemy.isFlying) {
          enemy.isFlying = true;
          audio.playHeroTakeoff(distToPlayer);
          if (distToPlayer < 65) spawnDebris(ePos.x, ePos.y + 0.3, ePos.z, 0x38bdf8, 6, 5);
        }
        if (!desiredFly && enemy.isFlying && enemy.flightAlt <= 0.35) {
          enemy.isFlying = false;
          enemy.flightAlt = 0;
          ePos.y = floorAt;
        }
        const tgtAlt = desiredFly ? desiredAlt : 0;
        const climbRate = isDiving ? 23.0 : (tgtAlt > enemy.flightAlt ? 9.5 : 8.5);
        enemy.flightAlt += Math.max(-climbRate * dt, Math.min(climbRate * dt, tgtAlt - enemy.flightAlt));
        if (enemy.flightAlt < 0.04 && !desiredFly) {
          enemy.flightAlt = 0;
          enemy.isFlying = false;
        }
        ePos.y = floorAt + enemy.flightAlt;

        const isUprightHover = (enemy.bdiAction === 'HOVER_OVERWATCH' || enemy.bdiAction === 'AERIAL_OVERWATCH');
        const flightBlend = Math.min(1, enemy.flightAlt / 2.6);
        const tgtTilt = flightBlend > 0.05 ? (isDiving ? 1.28 : (isUprightHover ? 0.22 * flightBlend : 0.96 * flightBlend)) : 0;
        enemy.flightTilt = (enemy.flightTilt || 0) + (tgtTilt - (enemy.flightTilt || 0)) * Math.min(1, dt * 8.0);

        if (flightBlend > 0.05) {
          const hoverBob = Math.sin(nowMs * 0.0048 + idx * 1.7) * (isUprightHover ? 0.22 : 0.14) * flightBlend;
          ePos.y += hoverBob;
          enemy.rig.torsoPivot.rotation.x = enemy.flightTilt;
          enemy.rig.torsoPivot.rotation.y = 0;
          const targetBank = (bankRoll !== undefined ? bankRoll : Math.sin(nowMs * 0.0028 + idx * 1.4) * 0.16) * flightBlend;
          enemy.rig.torsoPivot.rotation.z += (targetBank - (enemy.rig.torsoPivot.rotation.z || 0)) * Math.min(1, dt * 6.0);
          enemy.rig.torsoPivot.position.y = 0.96;
          enemy.rig.headPivot.rotation.x = isUprightHover ? 0.24 : -enemy.flightTilt * 0.62;
          enemy.rig.leftLegPivot.rotation.x = enemy.flightTilt * 0.85 + Math.sin(nowMs * 0.006 + idx) * 0.06;
          enemy.rig.rightLegPivot.rotation.x = enemy.flightTilt * 0.80 - Math.sin(nowMs * 0.006 + idx) * 0.06;
          enemy.rig.leftCalfPivot.rotation.x = (isUprightHover ? 0.28 : 0.18) * flightBlend;
          enemy.rig.rightCalfPivot.rotation.x = (isUprightHover ? 0.12 : 0.25) * flightBlend;

          if (isDiving) {
            enemy.rig.rightArmPivot.rotation.set(-2.55, 0, -0.1);
            enemy.rig.leftArmPivot.rotation.set(-0.35, 0, 0.28);
          } else if (isUprightHover) {
            // Heroic upright sky-sentinel pose (scanning streets below or aiming plasma blast!)
            enemy.rig.headPivot.rotation.y = (enemy.bdiAction === 'HOVER_OVERWATCH') ? Math.sin(nowMs * 0.0022 + idx) * 0.55 : 0;
            enemy.rig.leftArmPivot.rotation.set(-0.45, 0.25, 0.28);
            enemy.rig.rightArmPivot.rotation.set(enemy.bdiAction === 'AERIAL_OVERWATCH' ? -1.45 : -0.45, -0.25, -0.28);
          } else {
            const supermanStyle = ((enemy.heroSlotIdx || 0) % 2 === 0);
            if (supermanStyle) {
              enemy.rig.rightArmPivot.rotation.set(-2.45 * flightBlend, 0, -0.12);
              enemy.rig.leftArmPivot.rotation.set(-0.25 * flightBlend, 0, 0.22);
            } else {
              enemy.rig.rightArmPivot.rotation.set(-0.18 * flightBlend, 0, -0.26);
              enemy.rig.leftArmPivot.rotation.set(-0.18 * flightBlend, 0, 0.26);
            }
          }
          enemy.rig.leftForearmPivot.rotation.set(-0.15, 0, 0);
          enemy.rig.rightForearmPivot.rotation.set(-0.15, 0, 0);

          enemy._trailAccum = (enemy._trailAccum || 0) + dt;
          if (!isUprightHover && distToPlayer < 105 && enemy._trailAccum >= 0.042) {
            enemy._trailAccum = 0;
            const fy = enemy.rig.root.rotation.y || 0;
            spawnFlightStreak(ePos.x - Math.sin(fy) * 1.15, ePos.y + 0.25, ePos.z - Math.cos(fy) * 1.15, fy, 0x7dd3fc);
          }
        } else {
          enemy.rig.torsoPivot.rotation.z = 0;
        }

        if (enemy.rig.shadowMesh) {
          enemy.rig.shadowMesh.position.y = -(ePos.y - floorAt) + 0.04;
          const shScale = Math.max(0.32, 1.0 - enemy.flightAlt * 0.032);
          enemy.rig.shadowMesh.scale.set(shScale, shScale, 1);
        }
        animateHeroCape(enemy.rig, moveNorm, flightBlend, nowMs, idx);
        return flightBlend;
      };

      // Curved Banking Sky Flight Helper: weaves in smooth arcs (NEVER straight drone lines!)
      const flyCurvedArcToward = (tx, tz, flySpd, baseAlt) => {
        const dx = tx - ePos.x, dz = tz - ePos.z;
        const d = Math.hypot(dx, dz) || 1;
        const directAng = Math.atan2(dx, dz);
        // Curve outward smoothly at medium/long range and converge cleanly onto the destination!
        const arcOffset = (enemy.bdiArcSign || 1) * 0.44 * Math.min(1.0, Math.max(0, (d - 9.0) / 48.0)) +
          Math.sin(nowMs * 0.0014 + idx * 2.1) * 0.14;
        const desiredAng = directAng + arcOffset;
        const movedAir = steerMoveAir(ePos, desiredAng, flySpd, dt);
        let bank = -arcOffset * 0.65;
        if (movedAir !== null) {
          let diff = movedAir - (enemy.rig.root.rotation.y || movedAir);
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          enemy.rig.root.rotation.y = (enemy.rig.root.rotation.y || movedAir) + diff * Math.min(1, dt * 7.0);
          enemy.targetAlt = baseAlt + Math.sin(nowMs * 0.0018 + idx) * 1.8;
        } else {
          if (enemy.flightAlt >= 36.0) {
            const esc = steerMoveAir(ePos, directAng + Math.PI * 0.75, flySpd, dt);
            if (esc !== null) enemy.rig.root.rotation.y = esc;
            enemy.bdiArcSign = -(enemy.bdiArcSign || 1);
          } else {
            enemy.targetAlt = Math.min(44.0, enemy.flightAlt + 9.0);
            enemy.rig.root.rotation.y = directAng + 0.65;
          }
          bank = 0.25;
        }
        moveNorm = 1.0;
        updateHeroFlightPose(true, Math.max(baseAlt, enemy.targetAlt || baseAlt), false, bank);
      };

      // ---- PERCEPTION & GOAL EVALUATION: 1) Rescue Citizen in Peril -> 2) Coordinated Team Fight -> 3) Reassure Citizen -> 4) Street Beat / Sky Overwatch ----
      let foe = null, bestFoeScore = -9999, foeDist = 9999, endangeredCiv = null;
      for (let fi = 0; fi < enemies.length; fi++) {
        const f = enemies[fi];
        if (!f || f.isDead || f.isKnockedOut || f.kind === 'civilian' || f.kind === 'hero' || f.isDeckEnemy || f.isSubwayCitizen) continue;
        if (f.kind === 'snatcher' && !f.unmasked) continue;
        if (f.beamDropProgress !== undefined && f.beamDropProgress < 1.0) continue;
        const fp = f.rig && f.rig.root ? f.rig.root.position : null;
        if (!fp) continue;
        const fd = Math.hypot(fp.x - ePos.x, fp.z - ePos.z);
        if (fd > 92) continue;

        let score = 96 - fd;
        if (f === enemy.heroTargetRef) score += 16;
        let victim = null;
        if (f.combatTargetType === 'civilian' && f.combatTarget && !f.combatTarget.isDead) victim = f.combatTarget;
        else if (f.chaseCitizen && !f.chaseCitizen.isDead) victim = f.chaseCitizen;
        if (victim) score += 34; // HIGHEST PRIORITY: rescue endangered Toronto citizens!
        if (f.isCityBoss) score += 14;
        if (f.isEmergencyEnemy) score += 12;

        let otherClaimed = 0;
        for (let hi = 0; hi < enemies.length; hi++) {
          const oh = enemies[hi];
          if (oh && oh !== enemy && oh.kind === 'hero' && !oh.isDead && oh.heroTargetRef === f) otherClaimed++;
        }
        score -= otherClaimed * 22;
        if (score > bestFoeScore) {
          bestFoeScore = score;
          foe = f;
          foeDist = fd;
          endangeredCiv = victim;
        }
      }
      enemy.heroTargetRef = foe;

      // Iconic 3-Point Superhero Knee-Down Landing Pose right after an Aerial Dive-Slam!
      if (enemy.heroLandingTimer > 0) {
        enemy.bdiAction = 'THREE_POINT_LANDING';
        updateHeroFlightPose(false, 0, false, 0);
        enemy.rig.torsoPivot.position.y = 0.66;
        enemy.rig.torsoPivot.rotation.x = 0.55;
        enemy.rig.headPivot.rotation.x = -0.38;
        enemy.rig.leftLegPivot.rotation.x = -1.25;
        enemy.rig.leftCalfPivot.rotation.x = 1.35;
        enemy.rig.rightLegPivot.rotation.x = 0.85;
        enemy.rig.rightCalfPivot.rotation.x = 0.55;
        enemy.rig.rightArmPivot.rotation.set(-1.05, 0, -0.15);
        enemy.rig.leftArmPivot.rotation.set(0.35, 0, 0.35);
        continue;
      }

      if (foe && foe.rig && foe.rig.root) {
        enemy.wasInCombat = true;
        const fp = foe.rig.root.position;
        const hdx = fp.x - ePos.x, hdz = fp.z - ePos.z;
        const hLen = Math.hypot(hdx, hdz) || 1;
        const toFoeAng = Math.atan2(hdx, hdz);

        // Count melee squadmates already crowding this foe -> 3rd+ hero automatically takes AERIAL_OVERWATCH!
        let meleeRank = 0;
        for (let hi = 0; hi < enemies.length; hi++) {
          const oh = enemies[hi];
          if (!oh || oh === enemy || oh.kind !== 'hero' || oh.isDead || oh.heroTargetRef !== foe) continue;
          if ((oh.heroSlotIdx || 0) < (enemy.heroSlotIdx || 0)) meleeRank++;
        }

        // GOAL 1: RESCUE_CITIZEN_IN_PERIL -> Swoop directly BETWEEN the Citizen and the Villain!
        if (endangeredCiv && endangeredCiv.rig && endangeredCiv.rig.root && foeDist > 3.2 && meleeRank === 0) {
          enemy.bdiGoal = 'RESCUE_CITIZEN';
          const cp = endangeredCiv.rig.root.position;
          const vdx = cp.x - fp.x, vdz = cp.z - fp.z;
          const vL = Math.hypot(vdx, vdz) || 1;
          // Bodyguard point 1.8m in front of the citizen, blocking the villain!
          const guardX = fp.x + (vdx / vL) * Math.min(vL * 0.6, 2.2);
          const guardZ = fp.z + (vdz / vL) * Math.min(vL * 0.6, 2.2);
          const gd = Math.hypot(guardX - ePos.x, guardZ - ePos.z);
          if (gd > 14.0 || enemy.flightAlt > 3.5) {
            if (gd < 17.0 && enemy.flightAlt > 3.5) {
              enemy.heroState = 'dive_strike';
              enemy.heroStateTimer = 1.6;
            } else {
              enemy.bdiAction = 'FLY_RESCUE_INTERCEPT';
              flyCurvedArcToward(guardX, guardZ, 17.5, 11.5);
              continue;
            }
          } else if (gd > 2.2 && window.NPCLocomotion) {
            // Craig Reynolds' Bodyguard InterposeBehavior on foot!
            enemy.bdiAction = 'BODYGUARD_INTERPOSE';
            const ir = window.NPCLocomotion.steerTacticalTarget(enemy, ePos, guardX, guardZ, heroMoveSpeed * 1.12, dt, idx, {
              mode: 'interpose', entityA: foe, entityB: endangeredCiv
            });
            enemy.rig.root.rotation.y = ir.moved ? ir.yaw : toFoeAng;
            moveNorm = 0.9;
            updateHeroFlightPose(false, 0, false, 0);
            enemy.walkPhase += dt * Math.max(2.0, ir.speed) * 3.6;
            const ls = Math.sin(enemy.walkPhase) * 0.6;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            continue;
          }
        } else {
          enemy.bdiGoal = (meleeRank >= 2 || enemy.hp < enemy.maxHp * 0.30) ? 'AERIAL_OVERWATCH' : 'COORDINATED_COMBAT';
        }

        // ROLE: AERIAL_OVERWATCH (3rd+ hero or injured hero orbits cleanly overhead firing plasma support instead of dogpiling!)
        if (enemy.bdiGoal === 'AERIAL_OVERWATCH' && enemy.heroState !== 'dive_strike') {
          enemy.bdiAction = 'AERIAL_OVERWATCH';
          const orbitAng = nowMs * 0.0009 * (enemy.bdiArcSign || 1) + (enemy.heroSlotIdx || 0) * 2.1;
          const orbX = fp.x + Math.cos(orbitAng) * 14.5;
          const orbZ = fp.z + Math.sin(orbitAng) * 14.5;
          flyCurvedArcToward(orbX, orbZ, 11.5, 9.5 + (idx % 3) * 1.8);
          enemy.rig.root.rotation.y = toFoeAng;
          if (enemy.heroBoltCd <= 0 && foeDist < 28) {
            enemy.heroBoltCd = 1.9 + Math.random() * 0.9;
            spawnNpcBolt(enemy, ePos.x, ePos.y + 1.15, ePos.z, fp.x, fp.y + 1.1, fp.z, true, 13);
          }
          continue;
        }

        enemy.rig.root.rotation.y = toFoeAng;

        // REAL MARTIAL-ARTS REACTION: Read enemy telegraphed wind-up -> 90-degree lateral sidestep & counter-uppercut!
        const foeAttackingMe = (foe.windupTimer > 0) && foeDist < 3.5 && (foe.combatTarget === enemy || foeDist < 2.6);
        if (foeAttackingMe && enemy.heroState !== 'sidestep_counter' && enemy.heroState !== 'dive_strike' && enemy.flightAlt < 1.0) {
          enemy.heroState = 'sidestep_counter';
          enemy.heroStateTimer = 0.52;
          enemy.heroStrafeDir = -enemy.heroStrafeDir;
          enemy.isPunching = false;
        }

        if (enemy.heroStateTimer <= 0 && !enemy.isPunching) {
          if (enemy.flightAlt > 4.0 && foeDist < 19.0) {
            enemy.heroState = 'dive_strike';
            enemy.heroStateTimer = 1.8;
          } else if (foeDist > 24.0) {
            enemy.heroState = 'fly_approach';
            enemy.heroStateTimer = 1.3;
          } else if (enemy.heroState === 'patrol' || !enemy.heroState) {
            enemy.heroState = 'assess';
            enemy.heroStateTimer = 0.40 + Math.random() * 0.30;
          } else if (enemy.heroState === 'assess') {
            enemy.heroState = 'flank';
            enemy.heroStateTimer = 0.85 + Math.random() * 0.55;
          } else if (enemy.heroState === 'melee_combo') {
            enemy.heroState = 'reposition';
            enemy.heroStateTimer = 0.65 + Math.random() * 0.4;
          } else {
            enemy.heroState = foeDist < 4.5 ? 'melee_combo' : 'flank';
            enemy.heroStateTimer = 1.0 + Math.random() * 0.6;
          }
        }

        if (enemy.heroState === 'dive_strike') {
          enemy.bdiAction = 'AERIAL_DIVE_SLAM';
          const diveSpd = 18.0;
          ePos.x += (hdx / hLen) * Math.min(foeDist, diveSpd * dt);
          ePos.z += (hdz / hLen) * Math.min(foeDist, diveSpd * dt);
          moveNorm = 1.0;
          updateHeroFlightPose(false, 0, true, 0);

          if (enemy.flightAlt <= 0.65 || foeDist < 1.85) {
            enemy.isFlying = false;
            enemy.flightAlt = 0;
            ePos.y = floorAt;
            enemy.heroLandingTimer = 0.34; // 3-point superhero landing pose!
            enemy.heroState = 'reposition';
            enemy.heroStateTimer = 0.70;
            audio.playHeroDiveSlam(distToPlayer);
            if (distToPlayer < 75) {
              spawnDebris(fp.x, 0.7, fp.z, 0x38bdf8, 14, 9);
              spawnImpactRing(fp.x, 0.45, fp.z, 0x38bdf8);
            }
            const playerNearFight = Math.hypot(player.pos.x - fp.x, player.pos.z - fp.z) < 55;
            const minHpFloor = foe.isCityBoss
              ? Math.ceil(foe.maxHp * (playerNearFight ? 0.15 : 0.45))
              : (foe.isEmergencyEnemy && !playerNearFight ? Math.ceil(foe.maxHp * 0.40) : 0);
            const appliedDmg = Math.max(0, Math.min(26, foe.hp - minHpFloor));
            if (appliedDmg > 0) {
              foe.hp -= appliedDmg;
              foe.flinchTimer = 0.38;
              foe.isBracing = false;
              foe.lastAttacker = enemy;
              foe.lastAttackerTime = nowMs;
              foe.vx += (hdx / hLen) * 6.5;
              foe.vz += (hdz / hLen) * 6.5;
              setEnemyTint(foe, 0x38bdf8);
              foe.hitFlashTimer = 0.16;
              if (foe.rig.updateNameplate) foe.rig.updateNameplate(foe.hp, foe.maxHp, foe.isStaggered);
              if (foe.hp <= 0 && !foe.isDead) killEnemy(foe, false, null);
            }
          }
        } else if (enemy.heroState === 'fly_approach' || (foeDist > 24.0 && enemy.flightAlt > 1.0)) {
          enemy.bdiAction = 'CURVED_SKY_INTERCEPT';
          const desiredAlt = 11.0 + ((enemy.heroSlotIdx || 0) % 3) * 2.5;
          // Approach an offset flanking point around the foe so multiple heroes never fly the same line!
          const slotAng = ((enemy.heroSlotIdx || 0) * 2.39996);
          const tx = fp.x + Math.cos(slotAng) * 5.0;
          const tz = fp.z + Math.sin(slotAng) * 5.0;
          flyCurvedArcToward(tx, tz, 16.0, desiredAlt);
          if (foeDist < 28 && foeDist > 10 && enemy.heroBoltCd <= 0) {
            enemy.heroBoltCd = 2.4 + Math.random() * 1.0;
            spawnNpcBolt(enemy, ePos.x, ePos.y + 1.1, ePos.z, fp.x, fp.y + 1.1, fp.z, true, 13);
          }
        } else if (enemy.heroState === 'sidestep_counter') {
          // Dash 90 degrees laterally off the enemy punch line, then snap an immediate counter-hook!
          enemy.bdiAction = 'SIDESTEP_COUNTER';
          const sideAng = toFoeAng + (enemy.heroStrafeDir || 1) * (Math.PI * 0.52);
          steerMoveGround(ePos, sideAng, heroMoveSpeed * 1.25, dt, { radius: 0.48, lookahead: 1.3, self: enemy });
          moveNorm = 0.95;
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            enemy.rig.torsoPivot.rotation.z = -(enemy.heroStrafeDir || 1) * 0.18;
            enemy.rig.leftArmPivot.rotation.set(-1.45, 0.35, 0.2);
            enemy.rig.rightArmPivot.rotation.set(-1.45, -0.35, -0.2);
          }
          if (enemy.heroStateTimer <= 0.14 && foeDist <= 2.7) {
            enemy.heroState = 'melee_combo';
            enemy.heroStateTimer = 0.7;
            enemy.isPunching = true;
            enemy.attackProg = 0.12;
            enemy.punchArm = (enemy.heroStrafeDir > 0) ? 'left' : 'right';
            enemy.punchHasDealtDamage = false;
          }
        } else if (enemy.heroState === 'assess') {
          enemy.bdiAction = 'GUARD_ASSESS';
          const guardAng = toFoeAng + (enemy.heroStrafeDir || 1) * 1.35;
          steerMoveGround(ePos, guardAng, heroMoveSpeed * 0.48, dt, { radius: 0.48, lookahead: 1.3, self: enemy });
          moveNorm = 0.35;
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            enemy.walkPhase += dt * heroMoveSpeed * 2.2;
            const ls = Math.sin(enemy.walkPhase) * 0.32;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            enemy.rig.leftArmPivot.rotation.set(-1.38, 0.35, 0.18);
            enemy.rig.rightArmPivot.rotation.set(-1.28, -0.35, -0.18);
            enemy.rig.leftForearmPivot.rotation.set(-0.95, 0, 0);
            enemy.rig.rightForearmPivot.rotation.set(-0.95, 0, 0);
            enemy.rig.torsoPivot.position.y = 0.96 + Math.sin(nowMs * 0.008 + idx) * 0.02;
          }
        } else if (enemy.heroState === 'reposition') {
          enemy.bdiAction = 'TACTICAL_REPOSITION';
          const awayAng = toFoeAng + Math.PI * 0.75 * (enemy.heroStrafeDir || 1);
          steerMoveGround(ePos, awayAng, heroMoveSpeed * 0.95, dt, { radius: 0.48, lookahead: 1.4, self: enemy });
          moveNorm = 0.75;
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            enemy.walkPhase += dt * heroMoveSpeed * 3.2;
            const ls = Math.sin(enemy.walkPhase) * 0.5;
            enemy.rig.leftLegPivot.rotation.x = -ls;
            enemy.rig.rightLegPivot.rotation.x = ls;
            enemy.rig.leftArmPivot.rotation.set(-1.25, 0.3, 0.18);
            enemy.rig.rightArmPivot.rotation.set(-1.25, -0.3, -0.18);
          }
        } else if (enemy.heroState === 'flank' && foeDist > 2.35) {
          // Approach opposing 135-deg flank slot around foe so 2 heroes pincer from opposite sides!
          enemy.bdiAction = 'FLANK_MANEUVER';
          const slotSide = (meleeRank % 2 === 0) ? 1 : -1;
          const angleBias = (foeDist > 7.0 ? 0.52 : 0.98) * slotSide;
          const flankAng = toFoeAng + angleBias;
          const moved = steerMoveGround(ePos, flankAng, heroMoveSpeed * 0.96, dt, { radius: 0.48, lookahead: 1.55, self: enemy });
          if (moved === null) {
            enemy.heroState = 'fly_approach';
            enemy.heroStateTimer = 1.3;
            enemy.targetAlt = 10.5;
          }
          moveNorm = 0.85;
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            enemy.walkPhase += dt * heroMoveSpeed * 3.6;
            const ls = Math.sin(enemy.walkPhase) * 0.62;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            enemy.rig.leftArmPivot.rotation.set(-1.15 - ls * 0.35, 0.25, 0.16);
            enemy.rig.rightArmPivot.rotation.set(-1.15 + ls * 0.35, -0.25, -0.16);
            enemy.rig.torsoPivot.position.y = 0.96 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.04;
          }
          if (foeDist > 8.5 && foeDist < 22.0 && enemy.heroBoltCd <= 0) {
            enemy.heroBoltCd = 2.8 + Math.random() * 1.2;
            spawnNpcBolt(enemy, ePos.x, ePos.y + 1.35, ePos.z, fp.x, fp.y + 1.1, fp.z, true, 12);
          }
        } else {
          // Close-quarters heroic martial-arts combo!
          enemy.bdiAction = 'MELEE_COMBO';
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (foeDist > 2.2) {
            const slotOff = (meleeRank % 2 === 0 ? 0.28 : -0.28);
            const moved = steerMoveGround(ePos, toFoeAng + slotOff, heroMoveSpeed * 1.02, dt, { radius: 0.48, lookahead: 1.4, self: enemy });
            if (moved === null) {
              enemy.heroState = 'fly_approach';
              enemy.heroStateTimer = 1.2;
              enemy.targetAlt = 10.0;
            }
            moveNorm = 0.9;
            if (fb < 0.15) {
              enemy.walkPhase += dt * heroMoveSpeed * 3.8;
              const ls = Math.sin(enemy.walkPhase) * 0.64;
              enemy.rig.leftLegPivot.rotation.x = ls;
              enemy.rig.rightLegPivot.rotation.x = -ls;
              enemy.rig.leftArmPivot.rotation.set(-1.15 - ls * 0.35, 0.25, 0.15);
              enemy.rig.rightArmPivot.rotation.set(-1.15 + ls * 0.35, -0.25, -0.15);
              enemy.rig.torsoPivot.position.y = 0.96 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.04;
            }
          } else if (fb < 0.25) {
            if (enemy.isPunching) {
              enemy.attackProg += dt * 4.5;
              const reach = Math.sin(enemy.attackProg * Math.PI);
              enemy.rig.torsoPivot.rotation.x = reach * 0.24; // athletic forward punch lean!
              if (enemy.punchArm === 'right') {
                enemy.rig.rightArmPivot.rotation.x = -1.3 - reach * 0.78;
                enemy.rig.torsoPivot.rotation.y = -reach * 0.40;
              } else {
                enemy.rig.leftArmPivot.rotation.x = -1.3 - reach * 0.78;
                enemy.rig.torsoPivot.rotation.y = reach * 0.40;
              }
              if (enemy.attackProg >= 0.45 && !enemy.punchHasDealtDamage) {
                enemy.punchHasDealtDamage = true;
                const playerNearFight = Math.hypot(player.pos.x - fp.x, player.pos.z - fp.z) < 55;
                const minHpFloor = foe.isCityBoss
                  ? Math.ceil(foe.maxHp * (playerNearFight ? 0.15 : 0.45))
                  : (foe.isEmergencyEnemy && !playerNearFight ? Math.ceil(foe.maxHp * 0.40) : 0);
                const rawDmg = (enemy.damage || 16) * (enemy.heroComboCount === 1 ? 1.25 : 1.0);
                const appliedDmg = Math.max(0, Math.min(rawDmg, foe.hp - minHpFloor));
                if (appliedDmg > 0) {
                  foe.hp -= appliedDmg;
                  foe.flinchTimer = 0.18;
                  foe.isBracing = false;
                  foe.lastAttacker = enemy;
                  foe.lastAttackerTime = nowMs;
                  if (enemy.heroComboCount === 1) {
                    foe.vx += (hdx / hLen) * 4.5;
                    foe.vz += (hdz / hLen) * 4.5;
                  }
                  setEnemyTint(foe, 0x38bdf8);
                  foe.hitFlashTimer = 0.11;
                  if (foe.rig && foe.rig.updateNameplate) foe.rig.updateNameplate(foe.hp, foe.maxHp, foe.isStaggered);
                  if (distToPlayer < 55) {
                    spawnDebris(fp.x, 1.25, fp.z, 0x38bdf8, 9, 8);
                    spawnImpactRing((ePos.x + fp.x) * 0.5, 1.32, (ePos.z + fp.z) * 0.5, 0x38bdf8);
                  }
                  if (foe.hp <= 0 && !foe.isDead) killEnemy(foe, false, null);
                }
              }
              if (enemy.attackProg >= 1.0) {
                enemy.isPunching = false;
                enemy.attackProg = 0;
                enemy.heroComboCount = (enemy.heroComboCount || 0) + 1;
                if (enemy.heroComboCount >= 2) {
                  enemy.heroComboCount = 0;
                  enemy.heroState = 'reposition';
                  enemy.heroStateTimer = 0.65;
                  enemy.heroStrafeDir = -enemy.heroStrafeDir;
                }
              }
            } else {
              enemy.rig.leftArmPivot.rotation.set(-1.25, 0.3, 0.15);
              enemy.rig.rightArmPivot.rotation.set(-1.25, -0.3, -0.15);
              enemy.attackTimer -= dt;
              if (enemy.attackTimer <= 0) {
                enemy.attackTimer = 0.62 + Math.random() * 0.28;
                enemy.isPunching = true;
                enemy.attackProg = 0;
                enemy.punchArm = Math.random() > 0.5 ? 'right' : 'left';
                enemy.punchHasDealtDamage = false;
              }
            }
          }
        }
        continue;
      }

      // ---- NO IMMEDIATE FOE: GOAL 3 (REASSURE RESCUED CITIZENS) OR GOAL 4 (STREET BEAT / SKYLINE OVERWATCH) ----
      if (enemy.wasInCombat) {
        enemy.wasInCombat = false;
        // Check if a shaken/cheering citizen is within 16m -> land and salute/reassure them!
        for (let ci = 0; ci < enemies.length; ci++) {
          const cv = enemies[ci];
          if (cv && !cv.isDead && cv.kind === 'civilian' && cv.rig && cv.rig.root) {
            const cp = cv.rig.root.position;
            if (Math.hypot(cp.x - ePos.x, cp.z - ePos.z) < 16.0) {
              enemy.bdiGoal = 'REASSURE_CITIZEN';
              enemy.bdiAction = 'HEROIC_SALUTE';
              enemy.heroGreetTarget = cv;
              enemy.heroGreetTimer = 2.6;
              cv.ambientPanicTimer = 0;
              cv.isFleeing = false;
              cv.savedCelebrateTimer = 3.0;
              break;
            }
          }
        }
      }

      if (enemy.heroGreetTimer > 0 && enemy.heroGreetTarget && !enemy.heroGreetTarget.isDead && enemy.heroGreetTarget.rig) {
        enemy.bdiAction = 'HEROIC_SALUTE';
        const cp = enemy.heroGreetTarget.rig.root.position;
        enemy.rig.root.rotation.y = Math.atan2(cp.x - ePos.x, cp.z - ePos.z);
        const fb = updateHeroFlightPose(false, 0, false, 0);
        if (fb < 0.2) {
          const wave = Math.sin(nowMs * 0.012 + idx) * 0.28;
          enemy.rig.rightArmPivot.rotation.set(-2.25 + wave, 0, -0.25);
          enemy.rig.leftArmPivot.rotation.set(0.15, 0, 0.22);
          enemy.rig.leftLegPivot.rotation.x = 0;
          enemy.rig.rightLegPivot.rotation.x = 0;
        }
        continue;
      }

      // Active City-Wide Emergency Dispatch -> Golden-angle sector spread + curved sky arcs (NEVER parallel lines!)
      const emergencyActive = !!(enemy.heroRallyGroup && missionState && missionState.active && missionState.pos);
      if (emergencyActive) {
        enemy.bdiGoal = 'EMERGENCY_RESPONSE';
        const liveGuards = (missionState.guards || []).filter(g => g && !g.isDead && !g.isKnockedOut && g.rig && g.rig.root);
        const slot = (enemy.heroSlotIdx || 0);
        const goldenAng = slot * 2.39996;
        let goalX, goalZ;
        if (liveGuards.length > 0) {
          const assigned = liveGuards[slot % liveGuards.length];
          goalX = assigned.rig.root.position.x + Math.cos(goldenAng) * 4.5;
          goalZ = assigned.rig.root.position.z + Math.sin(goldenAng) * 4.5;
        } else {
          goalX = missionState.pos.x + Math.cos(goldenAng) * 16.0;
          goalZ = missionState.pos.z + Math.sin(goldenAng) * 16.0;
        }
        const gDist = Math.hypot(goalX - ePos.x, goalZ - ePos.z);
        if (gDist > 310 && distToPlayer > 95) {
          ePos.x = missionState.pos.x + Math.cos(goldenAng) * 58;
          ePos.z = missionState.pos.z + Math.sin(goldenAng) * 58;
          enemy.isFlying = true;
          enemy.flightAlt = 14.0;
          enemy._lastFloorX = undefined;
        } else if (gDist > 14.0) {
          enemy.bdiAction = 'CURVED_EMERGENCY_FLIGHT';
          flyCurvedArcToward(goalX, goalZ, 17.5, 12.5 + (slot % 4) * 2.6);
        } else {
          // Sweep the drop zone perimeter on foot looking for stragglers
          enemy.bdiAction = 'PERIMETER_SWEEP';
          if (!enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
            assignSidewalkRouteTo(enemy, ePos.x, ePos.z, goalX + Math.cos(nowMs * 0.001 + idx) * 18, goalZ + Math.sin(nowMs * 0.001 + idx) * 18);
          }
          const st = stepAlongSidewalkRoute(enemy, ePos, heroMoveSpeed * 0.78, dt, idx, nowMs, true);
          if (st.movedAng !== null) { enemy.rig.root.rotation.y = st.movedAng; moveNorm = 0.7; }
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            enemy.walkPhase += dt * heroMoveSpeed * 2.8;
            const ls = Math.sin(enemy.walkPhase) * 0.5;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            enemy.rig.leftArmPivot.rotation.set(-ls * 0.5, 0, 0.12);
            enemy.rig.rightArmPivot.rotation.set(ls * 0.5, 0, -0.12);
          }
        }
        continue;
      }

      // CALM TORONTO PATROL: Half walk authentic neighborhood sidewalk beats; half perform Skyline Hover Overwatch & curved flights!
      const isSkyHero = ((enemy.heroSlotIdx || 0) % 2 === 1);
      if (isSkyHero) {
        enemy.bdiGoal = 'SKYLINE_OVERWATCH';
        if (enemy.heroOverwatchTimer > 0) {
          enemy.heroOverwatchTimer -= dt;
          enemy.bdiAction = 'HOVER_OVERWATCH';
          moveNorm = 0.08;
          updateHeroFlightPose(true, 11.5 + (idx % 3) * 2.2, false, 0);
          continue;
        }
        if (!enemy.bdiSkyGoal) {
          const poi = (city && city.npcWorld) ? city.npcWorld.pickPoi(ePos.x, ePos.z, 'plaza', 45, 260) : null;
          if (poi) {
            enemy.bdiSkyGoal = { x: poi.x, z: poi.z };
          } else {
            const nextIdx = ((enemy.heroPatrolIdx || 0) + 1 + (idx % 3)) % NPC_HERO_PATROL_ANCHORS.length;
            enemy.heroPatrolIdx = nextIdx;
            const anc = NPC_HERO_PATROL_ANCHORS[nextIdx];
            enemy.bdiSkyGoal = { x: anc[0] + (Math.random() - 0.5) * 28, z: anc[1] + (Math.random() - 0.5) * 28 };
          }
        }
        const sgDist = Math.hypot(enemy.bdiSkyGoal.x - ePos.x, enemy.bdiSkyGoal.z - ePos.z);
        if (sgDist > 12.0) {
          enemy.bdiAction = 'CURVED_SKY_PATROL';
          flyCurvedArcToward(enemy.bdiSkyGoal.x, enemy.bdiSkyGoal.z, 12.5, 13.0 + (idx % 3) * 2.4);
        } else {
          // Reached landmark -> pause in upright floating HOVER_OVERWATCH scanning the intersection below!
          enemy.bdiSkyGoal = null;
          enemy.heroOverwatchTimer = 4.5 + Math.random() * 3.5;
          enemy.bdiAction = 'HOVER_OVERWATCH';
          updateHeroFlightPose(true, 11.5 + (idx % 3) * 2.2, false, 0);
        }
      } else {
        // NEIGHBORHOOD STREET BEAT: Walk multi-corner sidewalk routes between Toronto plazas & transit hubs!
        enemy.bdiGoal = 'NEIGHBORHOOD_BEAT';
        if (enemy.heroScanTimer > 0) {
          enemy.heroScanTimer -= dt;
          enemy.bdiAction = 'HEROIC_STREET_SCAN';
          const fb = updateHeroFlightPose(false, 0, false, 0);
          if (fb < 0.15) {
            // Classic hands-on-hips superhero watchfulness pose, scanning left & right!
            enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.0026 + idx) * 0.58;
            enemy.rig.leftArmPivot.rotation.set(0.12, 0.2, 0.52);
            enemy.rig.leftForearmPivot.rotation.set(-0.85, 0, -0.45);
            enemy.rig.rightArmPivot.rotation.set(0.12, -0.2, -0.52);
            enemy.rig.rightForearmPivot.rotation.set(-0.85, 0, 0.45);
            enemy.rig.leftLegPivot.rotation.x = 0.06;
            enemy.rig.rightLegPivot.rotation.x = -0.06;
          }
          continue;
        }
        enemy.rig.headPivot.rotation.y = 0;

        if (!enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
          const poi = (city && city.npcWorld) ? city.npcWorld.pickPoi(ePos.x, ePos.z, null, 32, 165) : null;
          const gx = poi ? poi.x : (ePos.x + (Math.random() - 0.5) * 90);
          const gz = poi ? poi.z : (ePos.z + (Math.random() - 0.5) * 90);
          assignSidewalkRouteTo(enemy, ePos.x, ePos.z, gx, gz);
        }
        const spd = heroMoveSpeed * 0.70;
        const st = stepAlongSidewalkRoute(enemy, ePos, spd, dt, idx, nowMs, false);
        const fb = updateHeroFlightPose(false, 0, false, 0);
        if (st.arrived) {
          enemy.heroScanTimer = 2.8 + Math.random() * 2.4;
        } else if (st.waitingCrosswalk) {
          enemy.bdiAction = 'WAIT_CROSSWALK';
          if (fb < 0.15) {
            enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.004 + idx) * 0.48;
            enemy.rig.leftLegPivot.rotation.x *= 0.85;
            enemy.rig.rightLegPivot.rotation.x *= 0.85;
          }
        } else if (st.movedAng !== null) {
          enemy.bdiAction = 'WALK_STREET_BEAT';
          enemy.rig.root.rotation.y = st.movedAng;
          moveNorm = 0.65;
          if (fb < 0.15) {
            if (window.NPCLocomotion) window.NPCLocomotion.updateNaturalGaze(enemy, ePos, st.movedAng, dt, idx, nowMs);
            enemy.rig.torsoPivot.rotation.z = Math.max(-0.09, Math.min(0.09, -(st.yawRate || 0) * 0.045));
            enemy.walkPhase += dt * Math.max(0.6, st.speed || spd) * 3.5;
            const ls = Math.sin(enemy.walkPhase) * 0.52;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            enemy.rig.leftArmPivot.rotation.set(-ls * 0.55, 0, 0.14);
            enemy.rig.rightArmPivot.rotation.set(ls * 0.55, 0, -0.14);
            enemy.rig.torsoPivot.position.y = 0.96 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.03;
          }
        } else {
          // Blocked -> pick fresh route
          enemy.bdiRoute = null;
        }
      }
      continue;
    }

    // =========================================================================
    // 2. AUTONOMOUS TORONTO CITIZEN BDI ENGINE (REAL GOALS, SIDEWALK A*, SOCIAL LIFE & ACTIONS)
    // =========================================================================
    if (enemy.kind === 'civilian') {
      if (enemy.socialCd > 0) enemy.socialCd -= dt;
      if (enemy.greetCd > 0) enemy.greetCd -= dt;

      // ACTION A: Celebratory cheering / thanking rescuer!
      if (enemy.savedCelebrateTimer > 0) {
        releaseNpcPoi(enemy);
        enemy.bdiGoal = 'THANK_RESCUER';
        enemy.bdiAction = 'CHEER_RESCUER';
        enemy.savedCelebrateTimer -= dt;
        enemy.rig.root.rotation.y = Math.atan2(player.pos.x - ePos.x, player.pos.z - ePos.z);
        const cheer = Math.sin(nowMs * 0.014 + idx) * 0.35;
        enemy.rig.leftArmPivot.rotation.set(-2.55 + cheer, 0, 0.25);
        enemy.rig.rightArmPivot.rotation.set(-2.55 - cheer, 0, -0.25);
        enemy.rig.torsoPivot.position.y = 0.98 + Math.abs(Math.sin(nowMs * 0.012 + idx)) * 0.18;
        enemy.rig.leftLegPivot.rotation.x = 0;
        enemy.rig.rightLegPivot.rotation.x = 0;
        if (enemy.savedCelebrateTimer <= 0 && enemy.rig && enemy.rig.updateNameplate) {
          enemy.rig.updateNameplate(enemy.hp, enemy.maxHp, false);
        }
        continue;
      }

      // PERCEPTION: Scan for Villains, descending UFOs, crowd panic contagion, AND nearby protectors!
      enemy.threatScanCd = (enemy.threatScanCd || 0) - dt;
      if (enemy.threatScanCd <= 0) {
        enemy.threatScanCd = 0.30 + (idx % 5) * 0.05;
        let closestHostileD = 28.0;
        let hx = 0, hz = 0, foundThreat = false;
        let panickedNeighbors = 0;
        let bestHero = null, bestHeroD = 25.0;

        for (let hi = 0; hi < enemies.length; hi++) {
          const h = enemies[hi];
          if (!h || h === enemy || h.isDead || h.isKnockedOut || h.isDeckEnemy || !h.rig || !h.rig.root) continue;
          const hp = h.rig.root.position;
          const hd = Math.hypot(hp.x - ePos.x, hp.z - ePos.z);
          if (h.kind === 'civilian') {
            if (hd < 11.0 && (h.ambientPanicTimer > 0 || h.isFleeing || h.isEmergencyCitizen)) panickedNeighbors++;
            continue;
          }
          if (h.kind === 'hero') {
            if (hd < bestHeroD && hp.y < 3.5) { bestHeroD = hd; bestHero = h; }
            continue;
          }
          if (h.kind === 'snatcher' && !h.unmasked) continue;
          if (hd < closestHostileD) { closestHostileD = hd; hx = hp.x; hz = hp.z; foundThreat = true; }
        }
        if (!foundThreat && missionState && missionState.active && missionState.ufo && missionState.ufo.visible) {
          const up = missionState.ufo.position;
          if (Math.hypot(up.x - ePos.x, up.z - ePos.z) < 44.0) {
            hx = up.x; hz = up.z; foundThreat = true;
          }
        }
        if (!foundThreat && panickedNeighbors >= 2) {
          // Crowd panic contagion!
          hx = ePos.x + (Math.random() - 0.5) * 10;
          hz = ePos.z + (Math.random() - 0.5) * 10;
          foundThreat = true;
        }
        if (foundThreat) {
          const wasCalm = !(enemy.ambientPanicTimer > 0);
          enemy.ambientPanicTimer = 6.5;
          enemy.ambientThreatX = hx;
          enemy.ambientThreatZ = hz;
          enemy.nearestProtector = bestHero;
          if (wasCalm) {
            releaseNpcPoi(enemy);
            enemy.bdiChatPartner = null;
            enemy.bdiFleeRouteReady = false;
          }
        }
      }
      if (enemy.ambientPanicTimer > 0) enemy.ambientPanicTimer -= dt;

      // INTERRUPT 1: Emergency Vehicle Dodge -> leap onto sidewalk & shake fist at reckless car!
      const vehCheck = (typeof traffic !== 'undefined' && traffic && traffic.isVehicleApproaching)
        ? traffic.isVehicleApproaching(ePos.x, ePos.z, 2.35, 2.2)
        : { danger: false };
      if (vehCheck.danger && city && city.isOnRoad && city.isOnRoad(ePos.x, ePos.z, 1.2)) {
        releaseNpcPoi(enemy);
        enemy.bdiAction = 'DODGE_TRAFFIC';
        const dodgeAng = Math.atan2(vehCheck.dodgeX, vehCheck.dodgeZ);
        const dodgeSpd = Math.max(4.4, enemy.speed * 1.65);
        const movedAng = steerMoveGround(ePos, dodgeAng, dodgeSpd, dt, { radius: 0.42, lookahead: 1.1, self: enemy });
        enemy.rig.root.rotation.y = movedAng !== null ? movedAng : dodgeAng;
        enemy.walkPhase += dt * dodgeSpd * 5.2;
        const ls = Math.sin(enemy.walkPhase) * 0.72;
        enemy.rig.leftLegPivot.rotation.x = ls;
        enemy.rig.rightLegPivot.rotation.x = -ls;
        enemy.rig.leftArmPivot.rotation.set(-1.9, 0, 0.35);
        enemy.rig.rightArmPivot.rotation.set(-1.9, 0, -0.35);
        enemy.rig.torsoPivot.position.y = 0.98 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.05;
        continue;
      }

      // INTERRUPT 2: DANGER RESPONSE (GOAL: HIDE_BEHIND_PROTECTOR or GOAL: FLEE_TO_SAFE_SHELTER!)
      const isPanicking = !!(enemy.isEmergencyCitizen || enemy.isFleeing || enemy.fleeTimer > 0 || enemy.ambientPanicTimer > 0);
      if (isPanicking) {
        releaseNpcPoi(enemy);
        if (!enemy.isEmergencyCitizen && enemy.fleeTimer > 0) {
          enemy.fleeTimer -= dt;
          if (enemy.fleeTimer <= 0) enemy.isFleeing = false;
        }

        let threatX = tpos.x, threatZ = tpos.z;
        if (enemy.ambientPanicTimer > 0 && !enemy.isFleeing) {
          threatX = enemy.ambientThreatX;
          threatZ = enemy.ambientThreatZ;
        } else if (enemy.isEmergencyCitizen && missionState.active && missionState.guards.length > 0) {
          let bestThreatD = 9999;
          for (let gi = 0; gi < missionState.guards.length; gi++) {
            const g = missionState.guards[gi];
            if (!g || g.isDead || g.isKnockedOut || !g.rig || !g.rig.root) continue;
            const gd = Math.hypot(g.rig.root.position.x - ePos.x, g.rig.root.position.z - ePos.z);
            if (gd < bestThreatD) { bestThreatD = gd; threatX = g.rig.root.position.x; threatZ = g.rig.root.position.z; }
          }
        }
        const threatDist = Math.hypot(ePos.x - threatX, ePos.z - threatZ);

        // Smart Option A: Run BEHIND a nearby grounded Superhero for protection & cower safely while they fight!
        const prot = enemy.nearestProtector;
        if (!enemy.isEmergencyCitizen && !enemy.isFleeing && (idx % 3 === 0) &&
            prot && !prot.isDead && prot.rig && prot.rig.root && prot.rig.root.position.y < 3.0 && threatDist > 5.8) {
          const pp = prot.rig.root.position;
          const awayX = pp.x - threatX, awayZ = pp.z - threatZ;
          const awayL = Math.hypot(awayX, awayZ) || 1;
          const safeX = pp.x + (awayX / awayL) * 3.4;
          const safeZ = pp.z + (awayZ / awayL) * 3.4;
          const dSafe = Math.hypot(safeX - ePos.x, safeZ - ePos.z);
          enemy.bdiGoal = 'HIDE_BEHIND_HERO';
          if (dSafe <= 1.8) {
            // ACTION: COWER_WATCH_FIGHT behind the Superhero!
            enemy.bdiAction = 'COWER_BEHIND_HERO';
            enemy.rig.root.rotation.y = Math.atan2(threatX - ePos.x, threatZ - ePos.z);
            enemy.rig.torsoPivot.position.y = 0.78;
            enemy.rig.torsoPivot.rotation.x = 0.35;
            enemy.rig.leftLegPivot.rotation.x = -0.55;
            enemy.rig.leftCalfPivot.rotation.x = 0.65;
            enemy.rig.rightLegPivot.rotation.x = -0.50;
            enemy.rig.rightCalfPivot.rotation.x = 0.60;
            enemy.rig.leftArmPivot.rotation.set(-2.0, 0.35, 0.2);
            enemy.rig.rightArmPivot.rotation.set(-2.0, -0.35, -0.2);
            continue;
          } else {
            enemy.bdiAction = 'RUN_TO_HERO';
            const runAng = Math.atan2(safeX - ePos.x, safeZ - ePos.z);
            const fleeSpd = enemy.speed * 1.45;
            const mAng = steerMoveGround(ePos, runAng, fleeSpd, dt, { radius: 0.44, lookahead: 1.4, checkTraffic: true, self: enemy });
            if (mAng !== null) enemy.rig.root.rotation.y = mAng;
            enemy.walkPhase += dt * enemy.speed * 5.6;
            const ls = Math.sin(enemy.walkPhase) * 0.7;
            enemy.rig.leftLegPivot.rotation.x = ls;
            enemy.rig.rightLegPivot.rotation.x = -ls;
            enemy.rig.leftArmPivot.rotation.set(-1.85 + ls * 0.3, 0, 0.22);
            enemy.rig.rightArmPivot.rotation.set(-1.85 - ls * 0.3, 0, -0.22);
            continue;
          }
        }

        // Smart Option B: Flee along a multi-corner sidewalk route toward a real safe shelter POI away from the threat!
        enemy.bdiGoal = 'FLEE_TO_SHELTER';
        enemy.bdiAction = 'FLEE_ALONG_SIDEWALK';
        enemy.rig.torsoPivot.position.y = 0.98;
        enemy.rig.torsoPivot.rotation.x = 0;

        if (!enemy.bdiFleeRouteReady || !enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
          enemy.bdiFleeRouteReady = true;
          let adx = ePos.x - threatX, adz = ePos.z - threatZ;
          const aL = Math.hypot(adx, adz) || 1;
          adx /= aL; adz /= aL;
          // Spread fleeing citizens across varied street angles so they scatter naturally instead of forming a line!
          const spread = ((idx % 5) - 2) * 0.38;
          const cs = Math.cos(spread), sn = Math.sin(spread);
          const rx = adx * cs - adz * sn, rz = adx * sn + adz * cs;
          let shelterX = ePos.x + rx * 85, shelterZ = Math.min(420, ePos.z + rz * 85);
          if (city && city.npcWorld) {
            const safePoi = city.npcWorld.pickPoi(shelterX, shelterZ, 'transit', 12, 95) ||
                            city.npcWorld.pickPoi(shelterX, shelterZ, 'plaza', 12, 110);
            if (safePoi && !enemy.isEmergencyCitizen) { shelterX = safePoi.x; shelterZ = safePoi.z; }
          }
          assignSidewalkRouteTo(enemy, ePos.x, ePos.z, shelterX, shelterZ);
        }

        const fleeSpd = (enemy.isEmergencyCitizen ? Math.max(3.9, enemy.speed * 1.48) : (enemy.speed * 1.45)) * (0.92 + (enemy.bdiPace || 1.0) * 0.14);
        const st = stepAlongSidewalkRoute(enemy, ePos, fleeSpd, dt, idx, nowMs, threatDist < 12.0, { isPanic: true });
        if (st.movedAng !== null) {
          enemy.rig.root.rotation.y = st.movedAng;
        } else {
          // Cornered fallback: steer directly away
          const awayAng = Math.atan2(ePos.x - threatX, ePos.z - threatZ);
          const mAng = steerMoveGround(ePos, awayAng, fleeSpd, dt, {
            radius: 0.44, lookahead: 1.3, checkTraffic: true, forbidPeace: !!enemy.isEmergencyCitizen, self: enemy
          });
          if (mAng !== null) enemy.rig.root.rotation.y = mAng;
          enemy.bdiFleeRouteReady = false;
        }

        // Glance back over shoulder occasionally while sprinting away!
        enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.005 + idx * 2.3) > 0.55 ? 0.85 : 0;
        enemy.walkPhase += dt * enemy.speed * 5.6;
        const legSwing = Math.sin(enemy.walkPhase) * 0.72;
        enemy.rig.leftLegPivot.rotation.x = legSwing;
        enemy.rig.leftCalfPivot.rotation.x = Math.max(0, -legSwing * 0.7);
        enemy.rig.rightLegPivot.rotation.x = -legSwing;
        enemy.rig.rightCalfPivot.rotation.x = Math.max(0, legSwing * 0.7);
        enemy.rig.leftArmPivot.rotation.set(-2.05 + Math.sin(enemy.walkPhase * 1.3) * 0.35, 0, 0.25);
        enemy.rig.rightArmPivot.rotation.set(-2.05 - Math.sin(enemy.walkPhase * 1.3) * 0.35, 0, -0.25);
        enemy.rig.torsoPivot.position.y = 0.98 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.05;
        continue;
      }

      // ---- CALM DAILY TORONTO LIFE: REAL GOALS & REAL WORLD ACTIONS! ----
      enemy.bdiFleeRouteReady = false;

      // ACTIVE GOAL EXECUTION 1: SITTING ON A REAL TORONTO BENCH!
      if (enemy.bdiAction === 'SIT_ON_BENCH' && enemy.bdiTargetPoi) {
        enemy.bdiActionTimer -= dt;
        if (enemy.bdiActionTimer <= 0) {
          releaseNpcPoi(enemy);
          enemy.bdiGoal = null;
          enemy.bdiAction = null;
        } else {
          const bp = enemy.bdiTargetPoi;
          enemy.bdiSitting = true;
          ePos.x = bp.x + Math.sin(bp.yaw) * 0.12;
          ePos.z = bp.z + Math.cos(bp.yaw) * 0.12;
          enemy.rig.root.rotation.y = bp.yaw;
          // Physically lower hips & bend knees 90 degrees onto the cedar bench seat!
          if (enemy.rig.pelvisGroup) enemy.rig.pelvisGroup.position.y = 0.52;
          enemy.rig.leftLegPivot.position.y = 0.50;
          enemy.rig.rightLegPivot.position.y = 0.50;
          enemy.rig.torsoPivot.position.y = 0.58;
          enemy.rig.torsoPivot.rotation.x = -0.08; // relaxed lean against bench backrest
          enemy.rig.leftLegPivot.rotation.x = -1.48;
          enemy.rig.leftCalfPivot.rotation.x = 1.48;
          enemy.rig.rightLegPivot.rotation.x = -1.45;
          enemy.rig.rightCalfPivot.rotation.x = 1.45;
          enemy.rig.leftArmPivot.rotation.set(-0.55, 0.18, 0.12);
          enemy.rig.leftForearmPivot.rotation.set(-0.65, 0, 0);
          enemy.rig.rightArmPivot.rotation.set(-0.55, -0.18, -0.12);
          enemy.rig.rightForearmPivot.rotation.set(-0.65, 0, 0);
          enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.0018 + idx * 1.9) * 0.52;
          continue;
        }
      }

      // ACTIVE GOAL EXECUTION 2: SPONTANEOUS CONVERSATION WITH ANOTHER TORONTONIAN!
      if (enemy.bdiAction === 'CONVERSE' && enemy.bdiChatPartner && !enemy.bdiChatPartner.isDead && enemy.bdiChatPartner.rig) {
        enemy.bdiActionTimer -= dt;
        const pPos = enemy.bdiChatPartner.rig.root.position;
        if (enemy.bdiActionTimer <= 0 || enemy.bdiChatPartner.ambientPanicTimer > 0 || Math.hypot(pPos.x - ePos.x, pPos.z - ePos.z) > 3.6) {
          enemy.bdiAction = null;
          enemy.bdiChatPartner = null;
          enemy.socialCd = 18.0;
        } else {
          enemy.rig.root.rotation.y = Math.atan2(pPos.x - ePos.x, pPos.z - ePos.z);
          const talkTurn = Math.sin(nowMs * 0.0022 + (idx % 2) * Math.PI) > 0;
          const gest = Math.sin(nowMs * 0.009 + idx) * 0.28;
          enemy.rig.leftLegPivot.rotation.x = 0.04;
          enemy.rig.rightLegPivot.rotation.x = -0.04;
          enemy.rig.headPivot.rotation.x = talkTurn ? Math.sin(nowMs * 0.008) * 0.10 : Math.sin(nowMs * 0.006) * 0.14;
          if (talkTurn) {
            enemy.rig.rightArmPivot.rotation.set(-0.95 + gest, -0.2, -0.15);
            enemy.rig.rightForearmPivot.rotation.set(-0.65 + gest * 0.5, 0, 0);
            enemy.rig.leftArmPivot.rotation.set(-0.25, 0.1, 0.1);
          } else {
            enemy.rig.rightArmPivot.rotation.set(-0.2, 0, -0.1);
            enemy.rig.leftArmPivot.rotation.set(-0.2, 0, 0.1);
          }
          continue;
        }
      }

      // ACTIVE GOAL EXECUTION 3: STATIONARY POI ACTIONS (WAIT_FOR_TRANSIT, WINDOW_SHOP, TAKE_PHOTO, WAVE_AT_HERO)
      if (enemy.bdiActionTimer > 0 && enemy.bdiAction) {
        enemy.bdiActionTimer -= dt;
        enemy.rig.leftLegPivot.rotation.x = 0.03;
        enemy.rig.rightLegPivot.rotation.x = -0.03;
        enemy.rig.leftCalfPivot.rotation.x = 0;
        enemy.rig.rightCalfPivot.rotation.x = 0;

        if (enemy.bdiAction === 'WAIT_FOR_TRANSIT') {
          if (enemy.bdiTargetPoi) enemy.rig.root.rotation.y = enemy.bdiTargetPoi.yaw;
          // Shift weight, check wristwatch/phone, and look down the avenue for the TTC streetcar!
          const checkWatch = Math.sin(nowMs * 0.0015 + idx) > 0.35;
          enemy.rig.headPivot.rotation.y = checkWatch ? -0.22 : Math.sin(nowMs * 0.0024 + idx) * 0.62;
          enemy.rig.headPivot.rotation.x = checkWatch ? 0.28 : 0;
          enemy.rig.leftArmPivot.rotation.set(checkWatch ? -0.95 : -0.12, checkWatch ? 0.45 : 0, 0.12);
          enemy.rig.leftForearmPivot.rotation.set(checkWatch ? -1.15 : -0.2, 0, 0);
          enemy.rig.rightArmPivot.rotation.set(-0.12, 0, -0.10);
        } else if (enemy.bdiAction === 'WINDOW_SHOP') {
          if (enemy.bdiTargetPoi) enemy.rig.root.rotation.y = enemy.bdiTargetPoi.yaw;
          enemy.rig.torsoPivot.rotation.x = 0.08;
          enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.002 + idx) * 0.32;
          const point = Math.sin(nowMs * 0.003 + idx) > 0.5;
          enemy.rig.rightArmPivot.rotation.set(point ? -1.15 : -0.25, 0, -0.12);
          enemy.rig.rightForearmPivot.rotation.set(point ? -0.35 : -0.4, 0, 0);
          enemy.rig.leftArmPivot.rotation.set(-0.2, 0, 0.1);
        } else if (enemy.bdiAction === 'TAKE_PHOTO') {
          if (enemy.bdiTargetPoi) enemy.rig.root.rotation.y = enemy.bdiTargetPoi.yaw;
          // Hold smartphone up with both hands framing the CN Tower / landmark!
          enemy.rig.headPivot.rotation.x = -0.28;
          enemy.rig.leftArmPivot.rotation.set(-1.42, 0.32, 0.12);
          enemy.rig.leftForearmPivot.rotation.set(-0.65, 0, 0);
          enemy.rig.rightArmPivot.rotation.set(-1.42, -0.32, -0.12);
          enemy.rig.rightForearmPivot.rotation.set(-0.65, 0, 0);
        } else if (enemy.bdiAction === 'WAVE_AT_HERO') {
          if (enemy.bdiHeroRef && enemy.bdiHeroRef.rig) {
            const hp = enemy.bdiHeroRef.rig.root.position;
            enemy.rig.root.rotation.y = Math.atan2(hp.x - ePos.x, hp.z - ePos.z);
          }
          const wv = Math.sin(nowMs * 0.014 + idx) * 0.35;
          enemy.rig.rightArmPivot.rotation.set(-2.35 + wv, 0, -0.25);
          enemy.rig.leftArmPivot.rotation.set(-0.15, 0, 0.1);
        }
        if (enemy.bdiActionTimer <= 0) {
          enemy.bdiAction = null;
          enemy.bdiGoal = null;
          enemy.rig.headPivot.rotation.set(0, 0, 0);
          enemy.rig.torsoPivot.rotation.x = 0;
        }
        continue;
      }

      // SPONTANEOUS SOCIAL INTERRUPTS WHILE WALKING (Greet passing Superhero OR stop to chat with a neighbor!)
      if ((idx + Math.floor(nowMs * 0.002)) % 14 === 0) {
        if ((enemy.greetCd || 0) <= 0) {
          for (let hi = 0; hi < _sepNearEnemies.length; hi++) {
            const h = _sepNearEnemies[hi];
            if (h && h.kind === 'hero' && !h.isDead && !h.isFlying && h.rig && h.rig.root.position.y < 1.5) {
              const dH = Math.hypot(h.rig.root.position.x - ePos.x, h.rig.root.position.z - ePos.z);
              if (dH < 6.2) {
                enemy.bdiAction = 'WAVE_AT_HERO';
                enemy.bdiActionTimer = 2.3;
                enemy.bdiHeroRef = h;
                enemy.greetCd = 24.0;
                if (!h.heroGreetTimer || h.heroGreetTimer <= 0) {
                  h.heroGreetTarget = enemy;
                  h.heroGreetTimer = 1.8;
                }
                break;
              }
            }
          }
        }
        if (!enemy.bdiAction && (enemy.socialCd || 0) <= 0) {
          for (let ci = 0; ci < _sepNearEnemies.length; ci++) {
            const nb = _sepNearEnemies[ci];
            if (!nb || nb === enemy || nb.kind !== 'civilian' || nb.isDead || nb.bdiAction || nb.bdiSitting) continue;
            if ((nb.socialCd || 0) > 0 || nb.ambientPanicTimer > 0) continue;
            const np = nb.rig.root.position;
            const dN = Math.hypot(np.x - ePos.x, np.z - ePos.z);
            if (dN > 1.25 && dN < 2.45 && !(city && city.isOnRoad && city.isOnRoad(ePos.x, ePos.z, 0.8))) {
              enemy.bdiAction = 'CONVERSE';
              enemy.bdiActionTimer = 6.5 + Math.random() * 4.0;
              enemy.bdiChatPartner = nb;
              nb.bdiAction = 'CONVERSE';
              nb.bdiActionTimer = enemy.bdiActionTimer;
              nb.bdiChatPartner = enemy;
              break;
            }
          }
        }
      }

      // LIVING-WORLD SEEDING: On first spawn, ~33% of calm downtown citizens begin already engaged in a nearby POI activity!
      if (!enemy.bdiSeeded) {
        enemy.bdiSeeded = true;
        if (!enemy.isSubwayCitizen && !enemy.isIslandCitizen && (idx % 3 === 0) && city && city.npcWorld) {
          const seedKind = (idx % 9 === 0) ? 'bench' : ((idx % 9 === 3) ? 'transit' : ((idx % 9 === 6) ? 'plaza' : 'shop'));
          const spoi = city.npcWorld.pickPoi(ePos.x, ePos.z, seedKind, 1, 75, -1);
          if (spoi) {
            enemy.bdiTargetPoi = spoi;
            enemy.bdiGoal = spoi.kind === 'transit' ? 'COMMUTE_TRANSIT'
              : (spoi.kind === 'shop' ? 'VISIT_SHOP' : (spoi.kind === 'bench' ? 'REST_ON_BENCH' : 'SIGHTSEE_PLAZA'));
            if (spoi.kind === 'bench') {
              spoi.occupiedBy = enemy;
              enemy.bdiAction = 'SIT_ON_BENCH';
              enemy.bdiActionTimer = 9.0 + (idx % 7) * 1.5;
              ePos.x = spoi.x + Math.sin(spoi.yaw) * 0.12;
              ePos.z = spoi.z + Math.cos(spoi.yaw) * 0.12;
            } else {
              ePos.x = spoi.x;
              ePos.z = spoi.z;
              enemy.bdiAction = spoi.kind === 'transit' ? 'WAIT_FOR_TRANSIT' : (spoi.kind === 'shop' ? 'WINDOW_SHOP' : 'TAKE_PHOTO');
              enemy.bdiActionTimer = 5.5 + (idx % 6) * 1.4;
            }
            enemy.rig.root.rotation.y = spoi.yaw || 0;
            enemy._lastFloorX = undefined;
            continue;
          }
        }
      }

      // SELECT NEXT DAILY GOAL & COMPUTE MULTI-CORNER SIDEWALK ROUTE!
      if (!enemy.bdiGoal || !enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
        releaseNpcPoi(enemy);
        const roll = Math.random();
        const wanted = roll < 0.28 ? 'transit' : (roll < 0.58 ? 'shop' : (roll < 0.76 ? 'bench' : 'plaza'));
        const prevId = enemy.bdiTargetPoi ? enemy.bdiTargetPoi.id : -1;
        const poi = (city && city.npcWorld) ? city.npcWorld.pickPoi(ePos.x, ePos.z, wanted, 18, 165, prevId) : null;
        if (poi) {
          enemy.bdiTargetPoi = poi;
          enemy.bdiGoal = poi.kind === 'transit' ? 'COMMUTE_TRANSIT'
            : (poi.kind === 'shop' ? 'VISIT_SHOP' : (poi.kind === 'bench' ? 'REST_ON_BENCH' : 'SIGHTSEE_PLAZA'));
          if (poi.kind === 'bench') poi.occupiedBy = enemy;
          const destX = (poi.kind === 'bench' && poi.standX !== undefined) ? poi.standX : poi.x;
          const destZ = (poi.kind === 'bench' && poi.standZ !== undefined) ? poi.standZ : poi.z;
          assignSidewalkRouteTo(enemy, ePos.x, ePos.z, destX, destZ);
        } else {
          // Island / open park fallback stroll with smooth obstacle steering
          enemy.bdiGoal = 'PARK_STROLL';
          const ang = (enemy.wanderAngle || 0) + (Math.random() - 0.5) * 1.6;
          enemy.wanderAngle = ang;
          assignSidewalkRouteTo(enemy, ePos.x, ePos.z, ePos.x + Math.sin(ang) * 38, ePos.z + Math.cos(ang) * 38);
        }
        enemy.bdiRouteStuck = 0;
      }

      // STEP ALONG YUKA WIDE CORRIDOR WITH REYNOLDS WANDER, PREDICTIVE TTC, WALKING PAIRS & HUMAN MICRO-LIFE!
      const walkSpd = enemy.speed * 0.62 * (enemy.bdiPace || 1.0);
      const st = stepAlongSidewalkRoute(enemy, ePos, walkSpd, dt, idx, nowMs, false, { humanLife: true });
      if (st.arrived) {
        enemy.bdiRouteStuck = 0;
        enemy.rig.torsoPivot.rotation.z = 0;
        const pk = enemy.bdiTargetPoi ? enemy.bdiTargetPoi.kind : null;
        if (enemy.bdiTargetPoi && enemy.bdiTargetPoi.yaw !== undefined) {
          enemy.rig.root.rotation.y = enemy.bdiTargetPoi.yaw;
        }
        if (pk === 'bench' && enemy.bdiTargetPoi && enemy.bdiTargetPoi.occupiedBy === enemy) {
          enemy.bdiAction = 'SIT_ON_BENCH';
          enemy.bdiActionTimer = 11.0 + Math.random() * 8.0;
        } else if (pk === 'transit') {
          enemy.bdiAction = 'WAIT_FOR_TRANSIT';
          enemy.bdiActionTimer = 7.0 + Math.random() * 7.0;
        } else if (pk === 'shop') {
          enemy.bdiAction = 'WINDOW_SHOP';
          enemy.bdiActionTimer = 5.5 + Math.random() * 5.5;
        } else if (pk === 'plaza') {
          enemy.bdiAction = 'TAKE_PHOTO';
          enemy.bdiActionTimer = 4.8 + Math.random() * 4.5;
        } else {
          enemy.bdiGoal = null;
          enemy.bdiAction = null;
        }
      } else if (st.microAction === 'SPECTATE_FIGHT') {
        enemy.bdiAction = 'SPECTATE_FIGHT';
        enemy.rig.torsoPivot.rotation.z = 0;
        if (st.movedAng !== null) enemy.rig.root.rotation.y = st.movedAng;
        enemy.rig.leftLegPivot.rotation.x = 0.05;
        enemy.rig.rightLegPivot.rotation.x = -0.05;
        enemy.rig.headPivot.rotation.x = -0.14;
        // Half film the superhero fight on their phones, half point excitedly!
        if (idx % 2 === 0) {
          enemy.rig.leftArmPivot.rotation.set(-1.38, 0.28, 0.10);
          enemy.rig.leftForearmPivot.rotation.set(-0.55, 0, 0);
          enemy.rig.rightArmPivot.rotation.set(-1.38, -0.28, -0.10);
          enemy.rig.rightForearmPivot.rotation.set(-0.55, 0, 0);
        } else {
          enemy.rig.rightArmPivot.rotation.set(-1.45 + Math.sin(nowMs * 0.008 + idx) * 0.15, 0, -0.15);
          enemy.rig.rightForearmPivot.rotation.set(-0.2, 0, 0);
          enemy.rig.leftArmPivot.rotation.set(-0.25, 0, 0.12);
        }
      } else if (st.microAction === 'PAUSE_CHECK_PHONE') {
        enemy.bdiAction = 'PAUSE_CHECK_PHONE';
        enemy.rig.torsoPivot.rotation.z = 0;
        if (st.movedAng !== null) enemy.rig.root.rotation.y = st.movedAng;
        const coastSpd = st.speed || 0;
        enemy.walkPhase += dt * coastSpd * 4.2;
        const coastSwing = Math.sin(enemy.walkPhase) * Math.min(0.28, coastSpd * 0.22);
        enemy.rig.leftLegPivot.rotation.x = coastSwing;
        enemy.rig.rightLegPivot.rotation.x = -coastSwing;
        enemy.rig.headPivot.rotation.set(0.32, -0.12, 0);
        enemy.rig.rightArmPivot.rotation.set(-1.02, -0.24, -0.10);
        enemy.rig.rightForearmPivot.rotation.set(-0.98, 0, 0);
        enemy.rig.leftArmPivot.rotation.set(-0.14, 0, 0.08);
      } else if (st.waitingCrosswalk) {
        enemy.bdiAction = 'WAIT_CROSSWALK';
        enemy.rig.torsoPivot.rotation.z = 0;
        enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.0042 + idx) * 0.58;
        enemy.rig.leftLegPivot.rotation.x *= 0.82;
        enemy.rig.rightLegPivot.rotation.x *= 0.82;
        enemy.rig.leftArmPivot.rotation.set(0, 0, 0.08);
        enemy.rig.rightArmPivot.rotation.set(0, 0, -0.08);
      } else if (st.movedAng !== null) {
        enemy.bdiAction = (st.microAction === 'WALK_PAIR' || st.microAction === 'WALK_PAIR_LEADER')
          ? 'WALK_PAIR'
          : (st.microAction === 'SLOW_BROWSE' ? 'SLOW_BROWSE' : 'WALK_ROUTE');
        enemy.bdiRouteStuck = 0;
        enemy.rig.root.rotation.y = st.movedAng;
        const realSpd = Math.max(0.25, st.speed || walkSpd);
        enemy.walkPhase += dt * realSpd * 4.3;
        const strideAmp = Math.min(0.50, Math.max(0.10, realSpd * 0.23));
        const legSwing = Math.sin(enemy.walkPhase) * strideAmp;
        enemy.rig.leftLegPivot.rotation.x = legSwing;
        enemy.rig.leftCalfPivot.rotation.x = Math.max(0, -legSwing * 0.45);
        enemy.rig.rightLegPivot.rotation.x = -legSwing;
        enemy.rig.rightCalfPivot.rotation.x = Math.max(0, legSwing * 0.45);
        enemy.rig.leftArmPivot.rotation.set(-legSwing * 0.44, 0, 0.08);
        // Side-by-side walking companions gesture conversationally with one hand while strolling!
        if (enemy.bdiAction === 'WALK_PAIR' && Math.sin(nowMs * 0.002 + idx) > 0.15) {
          const gest = Math.sin(nowMs * 0.008 + idx) * 0.22;
          enemy.rig.rightArmPivot.rotation.set(-0.78 + gest, -0.15, -0.12);
          enemy.rig.rightForearmPivot.rotation.set(-0.55 + gest * 0.4, 0, 0);
        } else {
          enemy.rig.rightArmPivot.rotation.set(legSwing * 0.44, 0, -0.08);
          enemy.rig.rightForearmPivot.rotation.set(-0.2, 0, 0);
        }
        enemy.rig.leftForearmPivot.rotation.set(-0.2, 0, 0);
        enemy.rig.torsoPivot.position.y = 0.98 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.022;
        // Subtle natural human lean into curved turns!
        enemy.rig.torsoPivot.rotation.z = Math.max(-0.10, Math.min(0.10, -(st.yawRate || 0) * 0.055));
      } else {
        enemy.bdiAction = 'WALK_ROUTE';
        enemy.rig.torsoPivot.rotation.z = 0;
        enemy.bdiRouteStuck = (enemy.bdiRouteStuck || 0) + dt;
        if (enemy.bdiRouteStuck > 1.1) {
          enemy.bdiRouteStuck = 0;
          enemy.bdiGoal = null;
        }
      }
      continue;
    }

    // =========================================================================
    // 3. DISGUISED ALIEN SNATCHER BDI: STALK ISOLATED PREY & BLEND IN AT SHOPS!
    // =========================================================================
    if (enemy.kind === 'snatcher' && !enemy.unmasked && !isDifferentFloor) {
      let shouldUnmask = (!targetInPeace && distToTarget <= 9.5);
      if (!shouldUnmask) {
        for (let hi = 0; hi < enemies.length; hi++) {
          const h = enemies[hi];
          if (h && h.kind === 'hero' && !h.isDead && h.rig && h.rig.root) {
            const hp = h.rig.root.position;
            if (Math.hypot(hp.x - ePos.x, hp.z - ePos.z) <= 9.5 && hp.y < 6.0) {
              shouldUnmask = true;
              break;
            }
          }
        }
      }
      if (shouldUnmask) exposeBodySnatcher(enemy);
    }

    if (enemy.kind === 'snatcher' && !enemy.unmasked) {
      enemy.bdiGoal = 'STALK_AND_BLEND';
      if (enemy.bdiActionTimer > 0) {
        enemy.bdiActionTimer -= dt;
        enemy.bdiAction = 'FAKE_WINDOW_SHOP';
        enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.003 + idx) * 0.55; // furtively scanning for prey!
        enemy.rig.leftLegPivot.rotation.x = 0;
        enemy.rig.rightLegPivot.rotation.x = 0;
        continue;
      }
      if (!enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
        // Trail stealthily toward a shop near the player or nearest citizen!
        const poi = (city && city.npcWorld) ? city.npcWorld.pickPoi(tpos.x, tpos.z, 'shop', 12, 85) : null;
        const gx = poi ? poi.x : (ePos.x + (Math.random() - 0.5) * 60);
        const gz = poi ? poi.z : (ePos.z + (Math.random() - 0.5) * 60);
        assignSidewalkRouteTo(enemy, ePos.x, ePos.z, gx, gz);
      }
      const walkSpd = enemy.speed * 0.62 * (enemy.bdiPace || 1.0);
      const st = stepAlongSidewalkRoute(enemy, ePos, walkSpd, dt, idx, nowMs, false);
      if (st.arrived) {
        enemy.bdiActionTimer = 3.0 + Math.random() * 3.0;
        enemy.bdiRoute = null;
      } else if (st.movedAng !== null) {
        enemy.bdiAction = 'STALK_SIDEWALK';
        enemy.rig.root.rotation.y = st.movedAng;
        enemy.walkPhase += dt * walkSpd * 4.2;
        const ls = Math.sin(enemy.walkPhase) * 0.45;
        enemy.rig.leftLegPivot.rotation.x = ls;
        enemy.rig.rightLegPivot.rotation.x = -ls;
        enemy.rig.leftArmPivot.rotation.set(-ls * 0.4, 0, 0.08);
        enemy.rig.rightArmPivot.rotation.set(ls * 0.4, 0, -0.08);
      } else {
        enemy.bdiRoute = null;
      }
      continue;
    }

    // =========================================================================
    // 4. AUTONOMOUS VILLAIN BDI ENGINE (DISTINCT ROBOT PINCER/SHIELD vs ALIEN SKIRMISH/ABDUCT!)
    // =========================================================================
    if (!enemy.isStaggered) {
      if (enemy.beamDropProgress !== undefined && enemy.beamDropProgress < 1.0) continue;

      if (enemy.enemyBoltCd > 0) enemy.enemyBoltCd -= dt;
      if (enemy.enemyStateTimer > 0) enemy.enemyStateTimer -= dt;
      if (enemy.braceCd > 0) enemy.braceCd -= dt;
      if (enemy.braceTimer > 0) {
        enemy.braceTimer -= dt;
        if (enemy.braceTimer <= 0) enemy.isBracing = false;
      }

      const isAlien = (enemy.kind === 'snatcher');
      const isRobot = (enemy.kind === 'robot');
      const aggroLimit = enemy.aggroDist || 50;

      // 1. Dynamic 3-Faction Goal & Target Evaluation (Player vs Superheroes vs Citizens!)
      let cType = 'none';
      let cRef = null;
      let cPos = null;
      let cDist = 9999;
      let bestScore = -9999;

      if (!targetInPeace && !isDifferentFloor && distToTarget < aggroLimit) {
        let pScore = 76 - distToTarget;
        if (enemy.lastAttacker === 'player' && (nowMs - (enemy.lastAttackerTime || 0)) < 5500) pScore += 30;
        if (enemy.isEmergencyEnemy && distToTarget > 24) pScore -= 18;
        bestScore = pScore;
        cType = 'player';
        cPos = tpos;
        cDist = distToTarget;
      }

      const recentAttacker = (enemy.lastAttacker && enemy.lastAttacker !== 'player' && (nowMs - (enemy.lastAttackerTime || 0)) < 6000)
        ? enemy.lastAttacker : null;

      for (let ti = 0; ti < enemies.length; ti++) {
        const cand = enemies[ti];
        if (!cand || cand === enemy || cand.isDead || cand.isKnockedOut || !cand.rig || !cand.rig.root) continue;
        if (cand.kind !== 'hero' && cand.kind !== 'civilian') continue;
        if (cand.isSubwayCitizen || cand.isDeckEnemy) continue;
        const cp = cand.rig.root.position;
        const flatD = Math.hypot(cp.x - ePos.x, cp.z - ePos.z);

        if (cand.kind === 'hero') {
          if (flatD > 38) continue;
          let hScore = 75 - flatD;
          if (cand === recentAttacker) hScore += 34;
          if (cand.isFlying && cand.flightAlt > 4.0) hScore -= 8;
          if (hScore > bestScore) {
            bestScore = hScore; cType = 'hero'; cRef = cand; cPos = cp; cDist = flatD;
          }
        } else if (cand.kind === 'civilian') {
          const isMyEmergencyCiv = (enemy.isEmergencyEnemy && enemy.chaseCitizen === cand);
          // Aliens love abducting/terrorizing isolated citizens slightly more than robots do!
          const maxCivRange = isMyEmergencyCiv ? 95 : (isAlien ? 28 : 22);
          if (flatD > maxCivRange) continue;
          if (city && city.isInsidePeaceZone && city.isInsidePeaceZone(cp.x, cp.z)) continue;
          if (enemy.isCityBoss && enemy.guardAnchor && Math.hypot(cp.x - enemy.guardAnchor.x, cp.z - enemy.guardAnchor.z) > 65) continue;
          let civScore = isMyEmergencyCiv ? (66 - flatD * 0.45) : ((isAlien ? 58 : 52) - flatD * 1.05);
          if (civScore > bestScore) {
            bestScore = civScore; cType = 'civilian'; cRef = cand; cPos = cp; cDist = flatD;
          }
        }
      }
      enemy.combatTarget = cRef;
      enemy.combatTargetType = cType;

      // NO COMBAT TARGET NEARBY -> GOAL: SECTOR_PATROL_SWEEP (walk real sidewalk routes & optic-scan intersections!)
      if (cType === 'none' || !cPos) {
        enemy.bdiGoal = 'SECTOR_PATROL';
        if (enemy.isMissionGuard && enemy.guardAnchor) {
          const dAnchor = Math.hypot(enemy.guardAnchor.x - ePos.x, enemy.guardAnchor.z - ePos.z);
          if (dAnchor > 6.5) {
            enemy.bdiAction = 'RETURN_GUARD_POST';
            const gAng = Math.atan2(enemy.guardAnchor.x - ePos.x, enemy.guardAnchor.z - ePos.z);
            const mAng = steerMoveGround(ePos, gAng, enemy.speed * 0.62, dt, { radius: 0.46, lookahead: 1.4, self: enemy });
            if (mAng !== null) enemy.rig.root.rotation.y = mAng;
          } else {
            enemy.bdiAction = 'OPTIC_SCAN';
            enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.0025 + idx) * 0.65;
          }
          continue;
        }
        if (enemy.bdiScanTimer > 0) {
          enemy.bdiScanTimer -= dt;
          enemy.bdiAction = 'OPTIC_SCAN';
          enemy.rig.headPivot.rotation.y = Math.sin(nowMs * 0.003 + idx) * 0.68;
          enemy.rig.leftLegPivot.rotation.x = 0.08;
          enemy.rig.rightLegPivot.rotation.x = -0.08;
          continue;
        }
        if (!enemy.bdiRoute || enemy.bdiRouteIdx >= enemy.bdiRoute.length) {
          const poi = (city && city.npcWorld) ? city.npcWorld.pickPoi(ePos.x, ePos.z, 'plaza', 25, 130) : null;
          const gx = poi ? poi.x : (ePos.x + (Math.random() - 0.5) * 70);
          const gz = poi ? poi.z : (ePos.z + (Math.random() - 0.5) * 70);
          assignSidewalkRouteTo(enemy, ePos.x, ePos.z, gx, gz);
        }
        const pSpd = enemy.speed * 0.58;
        const st = stepAlongSidewalkRoute(enemy, ePos, pSpd, dt, idx, nowMs, true);
        if (st.arrived) {
          enemy.bdiScanTimer = 2.4 + Math.random() * 2.0;
        } else if (st.movedAng !== null) {
          enemy.bdiAction = 'PATROL_MARCH';
          enemy.rig.root.rotation.y = st.movedAng;
          enemy.walkPhase += dt * pSpd * 3.8;
          const ls = Math.sin(enemy.walkPhase) * 0.52;
          enemy.rig.leftLegPivot.rotation.x = ls;
          enemy.rig.rightLegPivot.rotation.x = -ls;
          enemy.rig.leftArmPivot.rotation.set(-0.9 - ls * 0.3, 0, 0.14);
          enemy.rig.rightArmPivot.rotation.set(-0.9 + ls * 0.3, 0, -0.14);
        } else {
          enemy.bdiRoute = null;
        }
        continue;
      }

      enemy.rig.headPivot.rotation.y = 0;
      const tdx = cPos.x - ePos.x;
      const tdz = cPos.z - ePos.z;
      const toTgtAng = Math.atan2(tdx, tdz);
      enemy.rig.root.rotation.y = toTgtAng;
      const targetAirborne = (cType === 'hero' && cRef && cRef.isFlying && cRef.flightAlt > 3.2);

      // ACTION: ROBOT SHIELD_BRACE (Crossed titanium forearms blocking frontal jabs!)
      if (isRobot && enemy.isBracing) {
        enemy.bdiGoal = 'DEFENSIVE_GUARD';
        enemy.bdiAction = 'SHIELD_BRACE';
        enemy.rig.torsoPivot.rotation.x = 0.16;
        enemy.rig.leftArmPivot.rotation.set(-1.45, 0.68, 0.35);
        enemy.rig.leftForearmPivot.rotation.set(-1.25, 0, 0);
        enemy.rig.rightArmPivot.rotation.set(-1.52, -0.68, -0.35);
        enemy.rig.rightForearmPivot.rotation.set(-1.25, 0, 0);
        // Slowly circle while braced
        steerMoveGround(ePos, toTgtAng + (enemy.enemyStrafeDir || 1) * 1.35, enemy.speed * 0.38, dt, {
          radius: 0.48, lookahead: 1.3, forbidPeace: true, self: enemy
        });
        enemy.rig.root.rotation.y = toTgtAng;
        continue;
      }

      // Compute Coordinated Pack Pincer Slot around target so multiple Villains SURROUND in 360° instead of lining up!
      let packSlot = 0;
      for (let oi = 0; oi < enemies.length; oi++) {
        if (oi >= idx) break;
        const o = enemies[oi];
        if (!o || o.isDead || o.isKnockedOut || o.kind === 'civilian' || o.kind === 'hero' || o.isDeckEnemy) continue;
        if (o.combatTargetType === cType && (cType === 'player' || o.combatTarget === cRef)) {
          const od = Math.hypot(o.rig.root.position.x - cPos.x, o.rig.root.position.z - cPos.z);
          if (od < 26.0) packSlot++;
        }
      }
      const pincerAngles = [0, 1.05, -1.05, 2.08, -2.08, 3.14];
      const pincerBias = pincerAngles[packSlot % pincerAngles.length];
      const baseAnchorAng = (cType === 'player') ? ((player.yaw || 0) + Math.PI) : Math.atan2(ePos.x - cPos.x, ePos.z - cPos.z);
      const slotWorldAng = (packSlot === 0) ? Math.atan2(ePos.x - cPos.x, ePos.z - cPos.z) : (baseAnchorAng + pincerBias);
      const slotRingR = targetAirborne ? 7.2 : (cType === 'civilian' ? 1.80 : 1.72);
      const slotX = cPos.x + Math.sin(slotWorldAng) * slotRingR;
      const slotZ = cPos.z + Math.cos(slotWorldAng) * slotRingR;
      const slotValid = enemy.isUfoDeckGuard ? (Math.hypot(slotX - alienMothership.x, slotZ - alienMothership.z) >= 5.0 && Math.hypot(slotX - alienMothership.x, slotZ - alienMothership.z) <= 15.8) : (!city || !city.canMoveTo || city.canMoveTo(slotX, slotZ, 0.46, ePos.y));

      // Faction-Distinct Tactical Decision Making!
      if (enemy.enemyStateTimer <= 0 && !enemy.isPunching && enemy.windupTimer <= 0) {
        if (isAlien && cType !== 'civilian') {
          // Aliens are cunning hit-and-run skirmishers: strafe at mid-range firing plasma, then dart in from the flank!
          enemy.bdiGoal = 'ALIEN_SKIRMISH';
          if (cDist > 10.5) {
            enemy.enemyState = 'flank_close';
            enemy.enemyStateTimer = 1.0 + Math.random() * 0.6;
          } else if (cDist > 4.2 && Math.random() < 0.58) {
            enemy.enemyState = 'skirmish_strafe';
            enemy.enemyStateTimer = 1.1 + Math.random() * 0.7;
            if (Math.random() < 0.5) enemy.enemyStrafeDir = -enemy.enemyStrafeDir;
          } else {
            enemy.enemyState = 'flank_dart';
            enemy.enemyStateTimer = 0.9 + Math.random() * 0.5;
          }
        } else {
          // Robots march in coordinated pincer formation & occasionally advance behind SHIELD_BRACE!
          enemy.bdiGoal = (cType === 'civilian') ? 'HUNT_CITIZEN' : 'COORDINATED_PINCER';
          if (isRobot && !enemy.isCityBoss && cType !== 'civilian' && cDist > 3.2 && cDist < 8.5 && (enemy.braceCd || 0) <= 0 && Math.random() < 0.22) {
            enemy.isBracing = true;
            enemy.braceTimer = 0.80;
            enemy.braceCd = 4.0;
          } else {
            enemy.enemyState = (Math.abs(pincerBias) > 0.3 || Math.random() < 0.42) ? 'pincer_flank' : 'chase';
            enemy.enemyStateTimer = 0.95 + Math.random() * 0.75;
          }
        }
      }

      // Ranged Plasma & Anti-Air Shots
      const canShoot = (isAlien || enemy.isCityBoss || targetAirborne || (isRobot && cDist > 10.0 && cDist < 24.0));
      if (canShoot && enemy.enemyBoltCd <= 0 && !enemy.isPunching && enemy.windupTimer <= 0 && cDist > 5.8 && cDist < 28.0) {
        enemy.bdiAction = targetAirborne ? 'ANTI_AIR_SHOT' : 'PLASMA_VOLLEY';
        enemy.enemyBoltCd = (isAlien ? 2.2 : 3.4) + Math.random() * 1.2;
        const aimY = cType === 'player' ? (cPos.y - 0.5) : (cPos.y + 1.1);
        const boltDmg = cType === 'civilian' ? 6 : (enemy.isCityBoss ? 14 : 10);
        spawnNpcBolt(enemy, ePos.x, ePos.y + 1.45, ePos.z, cPos.x, aimY, cPos.z, false, boltDmg);
      }

      // Tactical Movement with True 360° Pincer Slot & Skirmish Spacing!
      const stopDist = targetAirborne ? 7.0 : (cType === 'civilian' ? 1.75 : 1.62);
      const slotDist = Math.hypot(slotX - ePos.x, slotZ - ePos.z);
      const needSlotMove = (packSlot > 0 && slotValid && cDist < 8.5 && slotDist > 0.65);
      const wantKeepRange = (isAlien && enemy.enemyState === 'skirmish_strafe' && cType !== 'civilian');
      const isMoving = (wantKeepRange || needSlotMove || cDist > stopDist) && !enemy.isPunching && enemy.windupTimer <= 0;

      if (isMoving) {
        let moveAng = (packSlot > 0 && slotValid && cDist < 10.0) ? Math.atan2(slotX - ePos.x, slotZ - ePos.z) : toTgtAng;
        let spd = enemy.speed;
        if (wantKeepRange) {
          enemy.bdiAction = 'SKIRMISH_STRAFE';
          // Maintain ~7.5m plasma-skirmish circle around Player/Hero!
          const radialBias = cDist < 6.0 ? Math.PI * 0.78 : (cDist > 9.5 ? 0.45 : Math.PI * 0.5);
          moveAng = toTgtAng + (enemy.enemyStrafeDir || 1) * radialBias;
          spd *= 0.96;
        } else if (enemy.enemyState === 'reposition') {
          enemy.bdiAction = 'EVADE_LEAP_BACK';
          moveAng = toTgtAng + Math.PI + (enemy.enemyStrafeDir || 1) * 0.52;
          spd *= (isAlien ? 1.15 : 0.76);
        } else if (needSlotMove || enemy.enemyState === 'pincer_flank' || enemy.enemyState === 'flank_close') {
          enemy.bdiAction = 'PINCER_ADVANCE';
          if (!(packSlot > 0 && slotValid && cDist < 10.0)) {
            const side = pincerBias !== 0 ? Math.sign(pincerBias) : (enemy.enemyStrafeDir || 1);
            moveAng = toTgtAng + side * (cDist < 5.0 ? 0.85 : 0.48);
          }
          spd *= 0.94;
        } else if (cType === 'civilian') {
          enemy.bdiAction = 'PURSUE_CITIZEN';
          spd = Math.min(enemy.speed * 0.96, 3.85);
        } else {
          enemy.bdiAction = 'ENGAGE_CLOSE';
        }

        let movedAng = null;
        let actualMoveSpd = spd;
        if (window.NPCLocomotion && !enemy.isUfoDeckGuard) {
          const usePursuit = (cType === 'player' && enemy.bdiAction === 'ENGAGE_CLOSE' && packSlot === 0 && cDist > 3.2);
          const aimDist = (packSlot > 0 && slotValid && cDist < 10.0 && !wantKeepRange && enemy.enemyState !== 'reposition')
            ? Math.max(0.5, slotDist)
            : Math.min(6.0, Math.max(1.8, cDist));
          const aimX = (packSlot > 0 && slotValid && cDist < 10.0 && !wantKeepRange && enemy.enemyState !== 'reposition')
            ? slotX : (ePos.x + Math.sin(moveAng) * aimDist);
          const aimZ = (packSlot > 0 && slotValid && cDist < 10.0 && !wantKeepRange && enemy.enemyState !== 'reposition')
            ? slotZ : (ePos.z + Math.cos(moveAng) * aimDist);
          const tr = window.NPCLocomotion.steerTacticalTarget(enemy, ePos, aimX, aimZ, spd, dt, idx, {
            mode: usePursuit ? 'pursuit_player' : 'arrive',
            forbidPeace: true,
            weave: isAlien,
            fast: true,
            radius: 0.46
          });
          movedAng = tr.moved ? tr.yaw : null;
          actualMoveSpd = Math.max(0.5, tr.speed || spd);
          enemy.rig.torsoPivot.rotation.z = Math.max(-0.12, Math.min(0.12, -(tr.yawRate || 0) * 0.045));
        } else if (enemy.isUfoDeckGuard && typeof alienMothership !== 'undefined') {
          let nx = ePos.x + Math.sin(moveAng) * spd * dt;
          let nz = ePos.z + Math.cos(moveAng) * spd * dt;
          const dDome = Math.hypot(nx - alienMothership.x, nz - alienMothership.z);
          if (dDome < 5.05) {
            // Slide tangentially around the central Command Dome!
            const sideAng = moveAng + (enemy.enemyStrafeDir || 1) * 1.15;
            nx = ePos.x + Math.sin(sideAng) * spd * dt;
            nz = ePos.z + Math.cos(sideAng) * spd * dt;
          }
          const dRim = Math.hypot(nx - alienMothership.x, nz - alienMothership.z);
          if (dRim >= 4.95 && dRim <= 15.9) {
            ePos.x = nx; ePos.z = nz;
            movedAng = moveAng;
          }
        } else {
          movedAng = steerMoveGround(ePos, moveAng, spd, dt, {
            radius: 0.46, lookahead: 1.5, forbidPeace: true, self: enemy
          });
        }
        if (movedAng !== null) {
          enemy.rig.root.rotation.y = (cDist < 12.0) ? toTgtAng : movedAng;
        }

        enemy.walkPhase += dt * actualMoveSpd * 3.8;
        const legSwing = Math.sin(enemy.walkPhase) * 0.6;
        enemy.rig.leftLegPivot.rotation.x = legSwing;
        enemy.rig.leftCalfPivot.rotation.x = Math.max(0, -legSwing * 0.6);
        enemy.rig.rightLegPivot.rotation.x = -legSwing;
        enemy.rig.rightCalfPivot.rotation.x = Math.max(0, legSwing * 0.6);
        enemy.rig.torsoPivot.position.y = 0.98 + Math.abs(Math.sin(enemy.walkPhase * 2)) * 0.04;
        enemy.rig.torsoPivot.rotation.y = Math.sin(enemy.walkPhase) * 0.12;
      } else {
        enemy.rig.leftLegPivot.rotation.x = 0.1;
        enemy.rig.leftCalfPivot.rotation.x = 0;
        enemy.rig.rightLegPivot.rotation.x = -0.15;
        enemy.rig.rightCalfPivot.rotation.x = 0.1;
        enemy.rig.torsoPivot.position.y = 0.98 + Math.sin(nowMs * 0.005) * 0.02;
      }

      // Soft body separation from NPC combat target (Player capsule is enforced globally right below!)
      const minTargetSep = (cType === 'player') ? 1.42 : 1.15;
      if (!targetAirborne && cDist < minTargetSep && cDist > 0.05) {
        const overlap = minTargetSep - cDist;
        const sepX = ePos.x - (tdx / cDist) * overlap;
        const sepZ = ePos.z - (tdz / cDist) * overlap;
        if (!city || city.canMoveTo(sepX, sepZ, 0.45, ePos.y)) {
          ePos.x = sepX; ePos.z = sepZ;
        }
      }

      // Telegraphed Wind-Up -> Melee Attack -> Hit-and-Run / Pincer Footwork!
      if (enemy.windupTimer > 0) {
        enemy.bdiAction = 'TELEGRAPH_STRIKE';
        enemy.windupTimer -= dt;
        if (enemy.punchArm === 'right') {
          enemy.rig.rightArmPivot.rotation.x = -0.32;
          enemy.rig.torsoPivot.rotation.y = 0.45;
          enemy.rig.leftArmPivot.rotation.x = -1.25;
        } else {
          enemy.rig.leftArmPivot.rotation.x = -0.32;
          enemy.rig.torsoPivot.rotation.y = -0.45;
          enemy.rig.rightArmPivot.rotation.x = -1.25;
        }
        if (enemy.windupTimer <= 0) {
          enemy.isPunching = true;
          enemy.attackProg = 0;
          enemy.punchHasDealtDamage = false;
          if (distToPlayer < 40) audio.playPunch(0.9, false);
        }
      } else if (enemy.isPunching) {
        enemy.bdiAction = 'MELEE_STRIKE';
        enemy.attackProg += dt * (isAlien ? 3.9 : 3.3);
        const punchReach = Math.sin(enemy.attackProg * Math.PI);
        enemy.rig.torsoPivot.rotation.x = punchReach * 0.22;

        if (enemy.punchArm === 'right') {
          enemy.rig.rightArmPivot.rotation.x = -1.3 - punchReach * 0.68;
          enemy.rig.rightForearmPivot.rotation.x = -0.2 - punchReach * 0.75;
          enemy.rig.torsoPivot.rotation.y = -punchReach * 0.38;
          enemy.rig.leftArmPivot.rotation.x = -1.2;
          enemy.rig.leftForearmPivot.rotation.x = -0.8;
        } else {
          enemy.rig.leftArmPivot.rotation.x = -1.3 - punchReach * 0.68;
          enemy.rig.leftForearmPivot.rotation.x = -0.2 - punchReach * 0.75;
          enemy.rig.torsoPivot.rotation.y = punchReach * 0.38;
          enemy.rig.rightArmPivot.rotation.x = -1.2;
          enemy.rig.rightForearmPivot.rotation.x = -0.8;
        }

        if (enemy.attackProg >= 0.5 && !enemy.punchHasDealtDamage) {
          enemy.punchHasDealtDamage = true;
          if (cDist <= 2.50 && !targetAirborne) {
            if (cType === 'player' && !targetInPeace && !isDifferentFloor) {
              if (tgtRemoteId) {
                if (window.multiplayer) window.multiplayer.sendEnemyDamage(tgtRemoteId, enemy.damage);
              } else {
                damagePlayer(enemy.damage);
                audio.playImpact('punch');
              }
            } else if (cType === 'hero' && cRef) {
              damageHeroFromEnemy(cRef, enemy, enemy.damage || 12);
            } else if (cType === 'civilian' && cRef) {
              attackCitizenFromEnemy(cRef, enemy);
            }
          }
        }

        if (enemy.attackProg >= 1.0) {
          enemy.isPunching = false;
          enemy.attackProg = 0;
          // Aliens immediately leap back to mid-range after a slash; Robots step into flank!
          if (isAlien && cType !== 'civilian') {
            enemy.enemyState = 'reposition';
            enemy.enemyStateTimer = 0.75;
            enemy.enemyStrafeDir = -enemy.enemyStrafeDir;
          } else if (Math.random() < 0.55 && cType !== 'civilian') {
            enemy.enemyState = 'pincer_flank';
            enemy.enemyStateTimer = 0.70;
            enemy.enemyStrafeDir = -enemy.enemyStrafeDir;
          }
        }
      } else {
        const sway = Math.sin(nowMs * 0.004) * 0.08;
        enemy.rig.leftArmPivot.rotation.set(-1.15 + sway, 0.3, 0.15);
        enemy.rig.leftForearmPivot.rotation.set(-0.85, 0, 0);
        enemy.rig.rightArmPivot.rotation.set(-1.25 - sway, -0.3, -0.15);
        enemy.rig.rightForearmPivot.rotation.set(-0.85, 0, 0);

        if (cDist <= 2.35 && !targetAirborne) {
          enemy.attackTimer -= dt;
          if (enemy.attackTimer <= 0) {
            enemy.attackTimer = enemy.attackCooldown + Math.random() * 0.4;
            enemy.windupTimer = isAlien ? 0.24 : 0.30;
            enemy.punchArm = Math.random() > 0.4 ? 'right' : 'left';
            setEnemyTint(enemy, 0xfef08a);
            enemy.hitFlashTimer = 0.14;
            audio.playTelegraphCue(distToPlayer);
          }
        }
      }
    }
  }

  // HARD GLOBAL PLAYER <-> NPC PHYSICAL CAPSULE ENFORCEMENT (Guarantees NO enemy/hero can EVER walk through you!)
  if (!state.isDead && !state.onTaxi && !state.onSubway && !state.onCneRace) {
    for (let pi = 0; pi < _netTargets.length; pi++) {
      const pt = _netTargets[pi];
      if (!pt || pt.dead || !pt.pos) continue;
      const px = pt.pos.x, pz = pt.pos.z, pFeetY = pt.pos.y - EYE_HEIGHT;
      for (let i = 0; i < _sepNearEnemies.length; i++) {
        const npc = _sepNearEnemies[i];
        if (!npc || npc.isDead || npc.isKnockedOut || npc.bdiSitting || !npc.rig || !npc.rig.root) continue;
        const ep = npc.rig.root.position;
        if (Math.abs(ep.y - pFeetY) > 2.2) continue;
        const minPlSep = (npc.kind === 'civilian') ? 1.08 : 1.40;
        let dx = ep.x - px, dz = ep.z - pz;
        if (dx >= minPlSep || dx <= -minPlSep || dz >= minPlSep || dz <= -minPlSep) continue;
        let dist = Math.hypot(dx, dz);
        if (dist < minPlSep) {
          if (dist < 0.001) { dx = 1; dz = 0; dist = 1; }
          const nx = px + (dx / dist) * minPlSep;
          const nz = pz + (dz / dist) * minPlSep;
          if (!city || city.canMoveTo(nx, nz, 0.45, ep.y)) {
            ep.x = nx;
            ep.z = nz;
          }
        }
      }
    }
  }

  // Mutual enemy-enemy physical body blocking across pre-filtered near-player list only
  const minSep = 1.25;
  for (let i = 0; i < _sepNearEnemies.length; i++) {
    const p1 = _sepNearEnemies[i].rig.root.position;
    for (let j = i + 1; j < _sepNearEnemies.length; j++) {
      const p2 = _sepNearEnemies[j].rig.root.position;
      const sepDx = p2.x - p1.x;
      if (sepDx >= minSep || sepDx <= -minSep) continue;
      const sepDz = p2.z - p1.z;
      if (sepDz >= minSep || sepDz <= -minSep) continue;
      if (Math.abs(p2.y - p1.y) > 2.2) continue;
      const sepDist = Math.hypot(sepDx, sepDz);

      if (sepDist < minSep && sepDist > 0.01) {
        const push = (minSep - sepDist) * 0.5;
        const nx = sepDx / sepDist;
        const nz = sepDz / sepDist;
        if (!city || city.canMoveTo(p2.x + nx * push, p2.z + nz * push, 0.45, p2.y)) {
          p2.x += nx * push;
          p2.z += nz * push;
        }
        if (!city || city.canMoveTo(p1.x - nx * push, p1.z - nz * push, 0.45, p1.y)) {
          p1.x -= nx * push;
          p1.z -= nz * push;
        }
      }
    }
  }

  // Glory Kill Prompt Visibility (cached + dirty-checked)
  state.gloryTarget = nearestStaggered;
  if (!_gloryPromptEl) _gloryPromptEl = document.getElementById('glory-kill-prompt');
  const gloryActive = !!state.gloryTarget;
  if (_gloryPromptEl && _lastGloryActive !== gloryActive) {
    _lastGloryActive = gloryActive;
    if (gloryActive) _gloryPromptEl.classList.add('active');
    else _gloryPromptEl.classList.remove('active');
  }
}


// ---------------------------------------------------------------------------
// TRAFFIC HOOKS: what happens when a car hits you / a fighter
// ---------------------------------------------------------------------------
const carKnock = new THREE.Vector3();
let carInvuln = 0;
const trafficHooks = {
  player,
  state,
  get enemies() { return enemies; },
  onHitPlayer(dmg, kx, kz) {
    if (carInvuln > 0 || state.isDead) return;
    // Street-level vehicles can NEVER hit a player who is riding the subway, Beck Taxi, or underground!
    if (state.onSubway || state.onTaxi || state.isUnderground || player.pos.y < -2.0) return;
    carInvuln = 1.2;
    carKnock.set(kx, 0, kz);
    player.velocity.y = 6.5;          // launched off your feet
    player.isGrounded = false;
    damagePlayer(dmg);
    triggerScreenShake(26);
    state.camPunch = 1.5;
  },
  onHitEnemy(enemy, dmg, kx, kz) {
    // Street-level vehicles can NEVER hit underground subway platform commuters
    if (enemy.isSubwayCitizen || (enemy.rig && enemy.rig.root.position.y < -2.0)) return;
    hitEnemy(enemy, dmg, 0, 'car');
    enemy.vx = kx; enemy.vz = kz;      // thrown along the car's path, not away from you
  },
  pushOut(p, dx, dz) {
    if (p.isPlayer) {
      if (state.onSubway || state.onTaxi || state.isUnderground || player.pos.y < -2.0) return;
      if (canMoveTo(player.pos.x + dx, player.pos.z)) player.pos.x += dx;
      if (canMoveTo(player.pos.x, player.pos.z + dz)) player.pos.z += dz;
    } else if (p.enemy && p.enemy.rig) {
      if (p.enemy.isSubwayCitizen || p.enemy.rig.root.position.y < -2.0) return;
      const ep = p.enemy.rig.root.position;
      if (!city || city.canMoveTo(ep.x + dx, ep.z + dz, 0.45, ep.y)) {
        ep.x += dx;
        ep.z += dz;
      }
    }
  }
};

function applyCarKnockback(dt) {
  carInvuln -= dt;
  if (carKnock.lengthSq() < 0.01) return;
  const nx = player.pos.x + carKnock.x * dt, nz = player.pos.z + carKnock.z * dt;
  if (canMoveTo(nx, player.pos.z)) player.pos.x = nx; else carKnock.x *= -0.3;
  if (canMoveTo(player.pos.x, nz)) player.pos.z = nz; else carKnock.z *= -0.3;
  carKnock.multiplyScalar(Math.exp(-dt * (player.isGrounded ? 6 : 1.5))); // slide less once you land
}

function damagePlayer(dmg) {
  if (state.isDead || state.onUfo || state.onCneRace || (typeof alienMothership !== 'undefined' && alienMothership.phase === 'beaming_down')) return;

  let remaining = dmg;
  if (state.armor > 0) {
    const absorb = Math.min(state.armor, dmg * 0.65);
    state.armor -= absorb;
    remaining -= absorb;
  }
  state.health -= remaining;

  triggerDamageFlash();
  triggerScreenShake(14);
  setFaceExpression('hurt', 0.6);
  updateHUDHealth();

  if (state.health <= 0) {
    state.health = 0;
    playerDeath();
  }
}

function playerDeath() {
  state.isDead = true;
  state.pendingMeleeAttack = null;
  state.pendingMeleeTimer = 0;
  state.pendingSlamImpact = null;
  showAnnouncement("💀 FALLEN IN DEFENSE OF TORONTO! 💀");
  if (document.pointerLockElement) document.exitPointerLock();
  const overlay = document.getElementById('menu-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('is-paused');
  document.getElementById('menu-title').innerText = 'FALLEN HERO';
  document.getElementById('menu-subtitle').innerText = 'TORONTO CITIZENS NEED YOU • CLICK RESPAWN TO RE-ENTER THE 6IX!';
  document.getElementById('start-mouse-btn').innerText = 'RESPAWN & DEFEND TORONTO';
  const playLbl = document.getElementById('steam-play-label');
  if (playLbl) playLbl.innerText = 'RESPAWN';
}

function updatePickups(dt) {
  pickups.forEach(p => {
    if (p.collected) return;
    p.group.rotation.y += 2.5 * dt;
    p.group.position.y = p.initialY + Math.sin(Date.now() * 0.005) * 0.14;

    const dist = p.group.position.distanceTo(player.pos);
    if (dist < 1.8) {
      p.collected = true;
      scene.remove(p.group);
      audio.playPickup();
      showAnnouncement(`✨ LOOTED: ${p.desc}`);

      if (p.loot === 'HOOK') {
        state.unlocked[ATTACKS.HOOK.id] = true;
        state.activeAttack = ATTACKS.HOOK;
      } else if (p.loot === 'KICK') {
        state.unlocked[ATTACKS.KICK.id] = true;
        state.activeAttack = ATTACKS.KICK;
      } else if (p.loot === 'SLAM') {
        state.unlocked[ATTACKS.SLAM.id] = true;
        state.activeAttack = ATTACKS.SLAM;
      } else if (p.loot === 'HEALTH') {
        state.health = Math.min(state.maxHealth, state.health + 50);
      } else if (p.loot === 'ARMOR') {
        state.armor = Math.min(state.maxArmor, state.armor + 50);
      }

      updateHUDWeapon();
      updateHUDHealth();
    }
  });
}

function updateParticles(dt) {
  updateShockwaves(dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vy -= 18 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    if (p.mesh.rotation) {
      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.y += p.ry * dt;
    }

    const fy = (p.floorY !== undefined) ? p.floorY : 0.1;
    if (p.mesh.position.y < fy) {
      p.mesh.position.y = fy;
      p.vx *= 0.5;
      p.vz *= 0.5;
    }

    if (p.life <= 0) {
      p.mesh.visible = false;
      particles.splice(i, 1);
      if (_debrisPool.length < MAX_ACTIVE_PARTICLES) _debrisPool.push(p);
      else scene.remove(p.mesh);
    } else if (p.life < 0.22) {
      const s = Math.max(0.05, p.life / 0.22);
      p.mesh.scale.set(s, s, s);
    }
  }
}

function updateCombatTimers(dt) {
  if (state.pendingMeleeAttack && state.pendingMeleeTimer > 0) {
    state.pendingMeleeTimer -= dt;
    if (state.pendingMeleeTimer <= 0) {
      const pendingAtk = state.pendingMeleeAttack;
      state.pendingMeleeAttack = null;
      state.pendingMeleeTimer = 0;
      checkMeleeHits(pendingAtk);
    }
  }

  if (state.pendingSlamImpact && player.isGrounded) {
    const atk = state.pendingSlamImpact;
    state.pendingSlamImpact = null;
    audio.playImpact('slam');
    triggerScreenShake(28);
    triggerSlamFlash();
    createMeteorShockwave(player.pos.x, player.pos.z, player.pos.y - EYE_HEIGHT);
    spawnDebris(player.pos.x, player.pos.y - EYE_HEIGHT + 0.5, player.pos.z, 0xffaa00, 40, 11);

    const slamPwrMult = state.isBerserk ? 2.5 : ((state.superpower || 'strength') === 'strength' ? 1.30 : 0.90);
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.isDead || enemy.isKnockedOut || enemy.kind === 'hero') continue;
      const ePos = enemy.rig ? enemy.rig.root.position : (enemy.sprite ? enemy.sprite.position : null);
      if (!ePos) continue;
      const distH = Math.hypot(ePos.x - player.pos.x, ePos.z - player.pos.z);
      const distV = Math.abs(ePos.y - (player.pos.y - EYE_HEIGHT));
      if (distH <= atk.range && distV <= 3.8) {
        if (enemy.kind === 'civilian') {
          shoveCivilianAside(enemy, player.pos);
          continue;
        }
        const dmg = Math.round(atk.damage * slamPwrMult);
        hitEnemy(enemy, dmg, atk.knockback * 1.6 * ((state.superpower || 'strength') === 'strength' ? 1.25 : 0.95), 'slam');
      }
    }

    for (let i = 0; i < crates.length; i++) {
      const crate = crates[i];
      if (crate.destroyed) continue;
      const dist = crate.mesh.position.distanceTo(player.pos);
      if (dist <= atk.range) damageCrate(crate, 300);
    }

    if (missionState.active && missionState.state === 'active' && missionState.boxObj) {
      const dist = Math.hypot(missionState.pos.x - player.pos.x, missionState.pos.z - player.pos.z);
      if (dist <= atk.range + 3.0) completeMission();
    }
  }

  if (state.attackTimer > 0) {
    state.attackTimer -= dt;
    state.attackProgress = 1 - (state.attackTimer / state.attackDuration);
    if (state.attackTimer <= 0) {
      state.isAttacking = false;
      state.attackProgress = 0;
    }
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.comboCount = 0;
      const comboTitle = document.getElementById('combo-title');
      if (comboTitle) { comboTitle.innerText = 'COMBO'; comboTitle.classList.remove('combo-active'); }
      const comboCount = document.getElementById('combo-count');
      if (comboCount) { comboCount.innerText = 'x0'; comboCount.classList.remove('combo-active'); }
    }
  }

  if (state.isBerserk) {
    state.berserkTimer -= dt;
    if (state.berserkTimer <= 0) {
      state.isBerserk = false;
      state.berserkTimer = 0;
      state.rage = 0;
      updateRageBar();
      const bOverlay = document.getElementById('berserk-overlay');
      if (bOverlay) bOverlay.style.opacity = '0';
      showAnnouncement("BERSERK RAGE ENDED");
      audio.stopOCanada();
      audio.startMusic();
    }
  }

  // Light ambient stray threat trickle (kept strictly low: 2-4 foes max outside active Emergencies!)
  if (state.inGame && !state.isPaused && !state.isDead && city && !isNetGuest()) {
    state.spawnTimer = (state.spawnTimer || 0) + dt;
    const cfg = DIFFICULTY_CONFIGS[state.difficulty || 'medium'] || DIFFICULTY_CONFIGS.medium;
    if (state.spawnTimer >= cfg.spawnInterval) {
      state.spawnTimer = 0;
      const maxStray = Math.max(2, Math.min(5, Math.round(cfg.targetEnemies * (1 - cfg.civilianRatio))));
      let aliveStray = 0;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e.isDead && !e.isMissionGuard && !e.isEmergencyEnemy && !e.isDeckEnemy && !e.isUfoDeckGuard && e.kind !== 'civilian' && e.kind !== 'hero' && !e.isIslandCitizen) aliveStray++;
      }
      if (aliveStray < maxStray) {
        spawnSingleReinforcement();
      }
    }
  }

  if (state.faceTimer > 0) {
    state.faceTimer -= dt;
    if (state.faceTimer <= 0) state.faceExpression = 'neutral';
  }
}

// ============================================================================
// START & MODE SELECTORS
// ============================================================================
const startMouseBtn = document.getElementById('start-mouse-btn');
if (startMouseBtn) {
  startMouseBtn.addEventListener('click', () => {
    try { if (audio && audio.init) audio.init(); } catch (e) { console.warn('Audio init error:', e); }
    if (state.isDead) resetGame();
    resumeGame(true);
  });
}

const startFreeBtn = document.getElementById('start-free-btn');
if (startFreeBtn) {
  startFreeBtn.addEventListener('click', () => {
    try { if (audio && audio.init) audio.init(); } catch (e) { console.warn('Audio init error:', e); }
    if (state.isDead) resetGame();
    resumeGame(false);
  });
}

// Fullscreen Toggle & Clean Exit Game Buttons (Start / Pause Screen)
function updateFullscreenBtnLabel() {
  const fsBtn = document.getElementById('toggle-fullscreen-btn');
  if (!fsBtn) return;
  const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement ||
    (window.innerHeight >= screen.height - 8 && window.innerWidth >= screen.width - 8));
  fsBtn.innerText = isFs ? '❐ WINDOWED' : '⛶ FULLSCREEN';
}
const toggleFsBtn = document.getElementById('toggle-fullscreen-btn');
if (toggleFsBtn) {
  toggleFsBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (_) {}
    updateFullscreenBtnLabel();
  });
  document.addEventListener('fullscreenchange', updateFullscreenBtnLabel);
  window.addEventListener('resize', updateFullscreenBtnLabel);
  setTimeout(updateFullscreenBtnLabel, 250);
}

async function exitFistsOfDoomGame() {
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
  try {
    if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
  } catch (_) {}
  // Notify local app server (/api/quit) if running locally so the supervisor exits cleanly
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (isLocal) {
    try {
      if (navigator.sendBeacon) navigator.sendBeacon('/api/quit');
      else fetch('/api/quit', { method: 'POST', keepalive: true }).catch(() => {});
    } catch (_) {}
  }
  // Close Chromium --app fullscreen window cleanly
  try { window.open('', '_self'); } catch (_) {}
  try { window.close(); } catch (_) {}
  // Friendly fallback card if browser security kept a regular tab open
  setTimeout(() => {
    const studio = document.getElementById('dressing-room-studio');
    if (studio) studio.classList.add('hidden');
    const modal = document.querySelector('.menu-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.innerHTML = `
        <div style="margin:auto;max-width:520px;padding:38px 32px;background:rgba(16,8,12,0.92);border:1px solid rgba(248,113,113,0.45);border-radius:16px;text-align:center;backdrop-filter:blur(16px);">
          <span class="brand-badge">FISTS OF DOOM 2 • TORONTO</span>
          <h1 class="hero-title" style="margin-top:12px;">GAME CLOSED</h1>
          <p class="hero-desc" style="margin-top:10px;color:#e2e8f0;">
            Fullscreen exited cleanly! You can now close this tab (<b>Cmd+W</b> / <b>Alt+F4</b>), or jump back in anytime.
          </p>
          <div style="margin-top:24px;display:flex;gap:12px;justify-content:center;">
            <button type="button" class="steam-play-cta" style="font-size:28px;padding:12px 28px;min-width:190px;" onclick="location.reload()">↻ RE-OPEN GAME</button>
          </div>
        </div>
      `;
    }
  }, 320);
}

['quit-game-top-btn', 'quit-game-btn'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', exitFistsOfDoomGame);
});

// ============================================================================
// LOCAL INSTALL UPDATE CHECKER & SINGLE-BUTTON UPDATER + ARCADE LOCK CHECK
// ============================================================================
(function initLocalInstallFeatures() {
  const updBar = document.getElementById('local-update-bar');
  const verBadge = document.getElementById('local-ver-badge');
  const updMsg = document.getElementById('local-update-msg');
  const checkBtn = document.getElementById('local-check-upd-btn');
  const applyBtn = document.getElementById('local-apply-upd-btn');
  const notesEl = document.getElementById('local-update-notes');
  const lockCard = document.getElementById('arcade-lock-card');
  const openTutorLink = document.getElementById('arcade-open-tutor-link');
  const menuActions = document.querySelector('.menu-actions');
  const isEmbeddedInTutor = new URLSearchParams(window.location.search).get('embedded') === 'tutor';

  if (!updBar || window.location.protocol === 'file:') return;

  async function checkForUpdates(manual) {
    if (manual && updMsg) updMsg.textContent = 'Checking GitHub for updates…';
    if (checkBtn) checkBtn.disabled = true;
    try {
      const r = await fetch('/api/update/check', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (d.current && verBadge) verBadge.textContent = 'v' + d.current;
      if (d.available && d.latest) {
        updBar.classList.add('has-update');
        if (updMsg) updMsg.textContent = `✨ New update v${d.latest} is ready!`;
        if (applyBtn) {
          applyBtn.textContent = `⬆ UPDATE TO v${d.latest} NOW`;
          applyBtn.classList.remove('hidden');
          applyBtn.disabled = false;
        }
        if (notesEl && d.notes) {
          notesEl.textContent = d.notes.trim();
          notesEl.classList.remove('hidden');
        }
      } else if (d.error) {
        updBar.classList.remove('has-update');
        if (applyBtn) applyBtn.classList.add('hidden');
        if (updMsg) updMsg.textContent = manual ? d.error : 'Local install ready (offline)';
      } else {
        updBar.classList.remove('has-update');
        if (applyBtn) applyBtn.classList.add('hidden');
        if (notesEl) notesEl.classList.add('hidden');
        if (updMsg) updMsg.textContent = '✓ Game is up to date';
      }
    } catch (_) {
      if (manual && updMsg) updMsg.textContent = 'Could not reach GitHub right now.';
    } finally {
      if (checkBtn) checkBtn.disabled = false;
    }
  }

  async function applySingleButtonUpdate() {
    if (!applyBtn) return;
    applyBtn.disabled = true;
    if (checkBtn) checkBtn.disabled = true;
    applyBtn.textContent = '⏳ UPDATING…';
    if (updMsg) updMsg.textContent = 'Downloading update & restarting… Page reloads automatically!';
    try {
      const r = await fetch('/api/update/apply', { method: 'POST' });
      if (!r.ok) {
        const errText = await r.text();
        if (updMsg) updMsg.textContent = 'Update failed: ' + errText.slice(0, 120);
        applyBtn.disabled = false;
        applyBtn.textContent = '⬆ RETRY UPDATE';
        if (checkBtn) checkBtn.disabled = false;
        return;
      }
      for (let i = 0; i < 90; i++) {
        await new Promise((res) => setTimeout(res, 1200));
        try {
          const vr = await fetch('/api/version?t=' + Date.now(), { cache: 'no-store' });
          if (vr.ok) {
            window.location.reload();
            return;
          }
        } catch (_) { /* server restarting */ }
      }
      if (updMsg) updMsg.textContent = 'Updated! Click the Fists of Doom icon if this window does not reload.';
    } catch (err) {
      if (updMsg) updMsg.textContent = 'Update connection interrupted — reloading…';
      setTimeout(() => window.location.reload(), 2000);
    }
  }

  if (checkBtn) checkBtn.addEventListener('click', (e) => { e.stopPropagation(); checkForUpdates(true); });
  if (applyBtn) applyBtn.addEventListener('click', (e) => { e.stopPropagation(); applySingleButtonUpdate(); });

  (async () => {
    try {
      const vr = await fetch('/api/version', { cache: 'no-store' });
      if (!vr.ok) return;
      const vd = await vr.json();
      if (!vd || vd.app !== 'fists-of-doom') return;
      if (verBadge && vd.version) verBadge.textContent = 'v' + vd.version;
      updBar.classList.remove('hidden');
      checkForUpdates(false);

      if (!isEmbeddedInTutor && lockCard && menuActions) {
        const ar = await fetch('/api/arcade-status', { cache: 'no-store' });
        if (ar.ok) {
          const ad = await ar.json();
          if (ad && ad.locked) {
            lockCard.classList.remove('hidden');
            menuActions.classList.add('hidden');
            if (openTutorLink && ad.tutor_url) openTutorLink.href = ad.tutor_url;
          }
        }
      }
    } catch (_) {
      // Static hosting (e.g. GitHub Pages) — keep local update bar hidden.
    }
  })();
})();

function resetGame() {
  if (state.onCneRace && window.cneRace && window.cneRace.stopRace) window.cneRace.stopRace(true);
  if (taxiPanel && taxiPanel.open) closeTaxiPanel();
  if (streetcarPanel && streetcarPanel.open) closeStreetcarPanel();
  if (state.onStreetcar) disembarkStreetcar();
  if (state.onTaxi) {
    taxiController.isMoving = false;
    state.onTaxi = false;
    if (taxiController.hiddenStandCab) {
      taxiController.hiddenStandCab.visible = true;
      taxiController.hiddenStandCab = null;
    }
    if (taxiController.cabMesh) taxiController.cabMesh.visible = false;
  }
  state.health = 100;
  state.armor = 50;
  state.isDead = false;
  state.isUnderground = false;
  state.isPlayerFlying = false;
  state.isFlashSpeeding = false;
  state.powerEnergy = 100;
  state.powerExhausted = false;
  syncPowerFxOverlay();
  updateRageBar();
  state.pendingMeleeAttack = null;
  state.pendingMeleeTimer = 0;
  state.pendingSlamImpact = null;
  if (state.isBerserk) {
    state.isBerserk = false;
    state.berserkTimer = 0;
    audio.stopOCanada();
    const bOverlay = document.getElementById('berserk-overlay');
    if (bOverlay) bOverlay.style.opacity = '0';
  }
  if (city && city.getRandomSpawn) {
    const nextSpawn = city.getRandomSpawn();
    player.pos.set(nextSpawn.x, 1.7, nextSpawn.z);
    player.yaw = nextSpawn.yaw;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = nextSpawn.yaw;
    currentTourIndex = nextSpawn.index !== undefined ? nextSpawn.index : currentTourIndex;
  } else if (city && city.start) {
    player.pos.set(city.start.x, 1.7, city.start.z);
    player.yaw = city.startYaw;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = city.startYaw;
  } else {
    player.pos.set(0, 1.7, 0);
  }
  state.onIsland = false;
  syncSceneFog();
  if (window.multiplayer && window.multiplayer.role === 'guest' && !window.multiplayer.friendlyFire) {
    const host = window.multiplayer.remotePlayers.get(window.multiplayer.hostId) || window.multiplayer.remotePlayers.values().next().value;
    if (host) syncSpawnNearHost(host);
  }
  _initialEnemiesSpawned = true;
  populateEnemies();
  spawnCrates();
  startNextMission();
  updateHUDHealth();
  const ovEl = document.getElementById('menu-overlay');
  if (ovEl) ovEl.classList.remove('is-paused');
  document.getElementById('menu-title').innerText = 'FISTS OF DOOM 2';
  document.getElementById('menu-subtitle').innerText = 'DEFEND THE 6IX • FLYING HERO SQUAD • STOP THE ROBOT & ALIEN INVASION';
  document.getElementById('start-mouse-btn').innerText = 'ENTER TORONTO ARENA — MOUSE LOOK MODE';
  document.getElementById('start-free-btn').innerText = 'PLAY IN FREE MOUSE MODE (NEVER LOCKS CURSOR, USE ARROWS TO AIM)';
  const playLbl = document.getElementById('steam-play-label');
  if (playLbl) playLbl.innerText = 'PLAY';
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  _adaptivePr = capTierPixelRatio(_adaptivePr);
  renderer.setPixelRatio(_adaptivePr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (composer) {
    composer.setPixelRatio(_adaptivePr);
    composer.setSize(window.innerWidth, window.innerHeight);
  }
  if (bloomPass) {
    bloomPass.setSize(
      Math.max(1, Math.floor(window.innerWidth * 0.5)),
      Math.max(1, Math.floor(window.innerHeight * 0.5))
    );
  }
  if (outputEncodingPass && outputEncodingPass.uniforms && outputEncodingPass.uniforms.uTexel) {
    outputEncodingPass.uniforms.uTexel.value.set(1.0 / Math.max(1, window.innerWidth), 1.0 / Math.max(1, window.innerHeight));
  }
});

// Graphics Tier Badge, Start-Screen Auto-Tune GPU Benchmark & Trackpad Sensitivity Hotkeys (- / +)
(function initGfxAndSensControls() {
  const badge = document.getElementById('gfx-tier-badge');
  const statusEl = document.getElementById('gfx-bench-status');
  const autoBtn = document.getElementById('gfx-autotune-btn');
  const resetBtn = document.getElementById('gfx-reset-btn');
  const progWrap = document.getElementById('gfx-bench-progress');
  const progBar = document.getElementById('gfx-bench-bar');
  const tierBtns = Array.from(document.querySelectorAll('.perf-tier-btn[data-gfx-tier]'));

  const tier = (window.FOD_HW && window.FOD_HW.tier) || 'ultra';
  const tierNames = { ultra: 'ULTRA', balanced: 'LAPTOP', lite: 'LITE' };
  const tierLabels = { ultra: '⚡ GFX: ULTRA', balanced: '⚡ GFX: LAPTOP', lite: '⚡ GFX: LITE' };

  function cleanGpuName(raw) {
    if (!raw) return '';
    let s = String(raw).replace(/^ANGLE\s*\(/i, '').replace(/\)\s*$/, '');
    const m = s.match(/(Apple\s+M\d[^,)]*|NVIDIA[^,)]*|GeForce[^,)]*|RTX\s*\d+[^,)]*|GTX\s*\d+[^,)]*|Intel[^,)]*|AMD[^,)]*|Radeon[^,)]*|Qualcomm[^,)]*|Adreno[^,)]*|SwiftShader[^,)]*)/i);
    if (m) s = m[1];
    return s.replace(/Direct3D\d+[^,]*/i, '').replace(/vs_\d+_\d+.*/i, '').trim().slice(0, 28);
  }

  function refreshGfxUI(overrideText, modeClass) {
    if (badge) {
      badge.innerText = tierLabels[tier] || '⚡ GFX: AUTO';
      badge.className = 'tag ' + (tier === 'ultra' ? 'tag-cyan' : (tier === 'balanced' ? 'tag-green' : 'tag-dim'));
    }
    tierBtns.forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-gfx-tier') === tier);
    });
    if (!statusEl) return;
    if (overrideText) {
      statusEl.innerText = overrideText;
      statusEl.className = 'perf-status' + (modeClass ? (' ' + modeClass) : '');
      return;
    }
    let meta = null;
    try { meta = JSON.parse(localStorage.getItem('fod_bench_meta') || 'null'); } catch (_) { }
    const gpuShort = cleanGpuName(window.FOD_HW && window.FOD_HW.gpu);
    const isSwGpu = !!(window.FOD_HW && window.FOD_HW.isSoftwareGpu);
    if (isSwGpu) {
      statusEl.innerText = `⚠️ SOFTWARE GPU (${gpuShort || 'SwiftShader'}) • ${tierNames[tier]}`;
      statusEl.className = 'perf-status';
    } else if (meta && meta.tier === tier && meta.mode === 'bench') {
      statusEl.innerText = `✓ OPTIMAL: ${tierNames[tier]} (${meta.fps} FPS • ${Math.round((meta.dpr || _adaptivePr) * 100)}% RES${gpuShort ? ' • ' + gpuShort : ''})`;
      statusEl.className = 'perf-status ok';
    } else if (meta && meta.tier === tier && meta.mode === 'manual') {
      statusEl.innerText = `MANUAL: ${tierNames[tier]}${gpuShort ? ' • ' + gpuShort : ''}`;
      statusEl.className = 'perf-status';
    } else {
      statusEl.innerText = `AUTO: ${tierNames[tier]}${gpuShort ? ' • ' + gpuShort : ''}`;
      statusEl.className = 'perf-status ok';
    }
  }

  function applyManualTier(next) {
    try {
      localStorage.setItem('fod_quality', next);
      localStorage.removeItem('fod_dpr');
      localStorage.setItem('fod_bench_meta', JSON.stringify({ mode: 'manual', tier: next, at: Date.now() }));
    } catch (_) { }
    if (next === tier) {
      _adaptivePr = capTierPixelRatio(IS_LITE_HW ? 0.85 : (IS_BALANCED_HW ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.35)));
      renderer.setPixelRatio(_adaptivePr);
      if (composer) composer.setPixelRatio(_adaptivePr);
      refreshGfxUI();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('quality', next);
    window.location.href = url.toString();
  }

  function resetGfxSettings() {
    try {
      localStorage.removeItem('fod_quality');
      localStorage.removeItem('fod_dpr');
      localStorage.removeItem('fod_bench_meta');
    } catch (_) { }
    const url = new URL(window.location.href);
    url.searchParams.delete('quality');
    window.location.href = url.toString();
  }

  let _benchRunning = false;
  async function runGraphicsAutoTune(opts) {
    if (_benchRunning) return null;
    if (state.inGame && !state.isPaused) return null;
    _benchRunning = true;
    const noReload = !!(opts && opts.noReload);

    if (autoBtn) { autoBtn.disabled = true; autoBtn.innerText = '⏳ TESTING GPU...'; }
    if (progWrap) progWrap.classList.remove('hidden');
    if (progBar) progBar.style.width = '12%';
    refreshGfxUI('BENCHMARKING LIVE TORONTO 3D SCENE...', 'busy');

    const savedPos = camera.position.clone();
    const savedRot = camera.rotation.clone();
    const savedPr = renderer.getPixelRatio();
    const nextRaf = () => new Promise((r) => requestAnimationFrame(r));

    window._fodBenchActive = true;
    try {
      await nextRaf();
      const renderOnce = () => {
        if (composer && getCityTimeOfDay() !== 'day') composer.render(0.016);
        else renderer.render(scene, camera);
      };

      // Standard downtown skyline test viewpoint
      camera.position.set(0, 14, 95);
      camera.rotation.order = 'YXZ';
      camera.rotation.set(-0.04, 0, 0);

      // Warmup 3 frames so shader/pipeline is hot
      for (let w = 0; w < 3; w++) {
        renderOnce();
        await nextRaf();
      }
      if (progBar) progBar.style.width = '25%';

      // Phase 1: 24 live rAF frames (1x normal workload) -> true real-world FPS & p90 frame time
      const dts1 = [];
      let prevT = performance.now();
      for (let i = 0; i < 24; i++) {
        await nextRaf();
        const nowT = performance.now();
        camera.rotation.y = (i - 12) * 0.032;
        renderOnce();
        dts1.push(nowT - prevT);
        prevT = nowT;
        if (progBar && (i % 6 === 5)) progBar.style.width = `${25 + Math.round(((i + 1) / 24) * 38)}%`;
      }
      dts1.sort((a, b) => a - b);
      const med1 = dts1[Math.floor(dts1.length * 0.5)] || 16.7;
      const p90Ms = dts1[Math.floor(dts1.length * 0.9)] || med1;
      const singleFps = Math.min(120, 1000 / Math.max(1, med1));

      // Phase 2: 14 live rAF frames rendering 2x per frame -> measures GPU headroom above VSync!
      const dts2 = [];
      prevT = performance.now();
      for (let i = 0; i < 14; i++) {
        await nextRaf();
        const nowT = performance.now();
        camera.rotation.y = (i - 7) * 0.04;
        renderOnce();
        camera.rotation.y += 0.01;
        renderOnce();
        dts2.push(nowT - prevT);
        prevT = nowT;
        if (progBar && (i % 4 === 3)) progBar.style.width = `${63 + Math.round(((i + 1) / 14) * 32)}%`;
      }
      dts2.sort((a, b) => a - b);
      const med2 = dts2[Math.floor(dts2.length * 0.5)] || 33.4;
      const doubleFps = Math.min(120, 1000 / Math.max(1, med2));

      // Decide optimal tier & resolution scale cleanly from real 1x pacing + 2x headroom.
      // Note on 60Hz VSync displays: a 9-10ms 1x frame easily holds 60 FPS, while 2x (18-20ms)
      // quantizes to 2 VSync intervals = 30 FPS (doubleFps ~30). So doubleFps >= 28 proves
      // solid 60 FPS headroom for Laptop (balanced), and doubleFps >= 48 proves ~2x headroom
      // even on modern Windows iGPUs (Intel Arc / Iris Xe / AMD Radeon 780M/880M / Adreno X1).
      const isSw = !!(window.FOD_HW && window.FOD_HW.isSoftwareGpu);
      const isWinInt = !!(window.FOD_HW && window.FOD_HW.isWindows && !/RTX|GTX|Radeon RX|Radeon Pro|Quadro|GeForce/i.test(window.FOD_HW.gpu || ''));
      let bestTier = tier;
      let bestDpr = savedPr;

      if (isSw) {
        bestTier = 'lite';
        bestDpr = 0.72;
      } else if (tier === 'ultra') {
        if (singleFps >= 50 && p90Ms <= 28) {
          bestTier = 'ultra';
          bestDpr = Math.min(window.devicePixelRatio || 1, 1.35);
        } else if (singleFps >= 36) {
          bestTier = 'balanced';
          bestDpr = 1.0;
        } else {
          bestTier = 'lite';
          bestDpr = singleFps < 26 ? 0.72 : 0.85;
        }
      } else if (tier === 'balanced') {
        if (singleFps < 40 || p90Ms > 32) {
          bestTier = 'lite';
          bestDpr = singleFps < 28 ? 0.72 : 0.85;
        } else if (singleFps >= 55 && p90Ms <= 22 && doubleFps >= (isWinInt ? 48 : 38)) {
          bestTier = 'ultra';
          bestDpr = Math.min(window.devicePixelRatio || 1, 1.35);
        } else {
          bestTier = 'balanced';
          bestDpr = (singleFps >= 50 && p90Ms <= 26) ? 1.0 : 0.88;
        }
      } else {
        // Currently 'lite'
        if (singleFps < 42 || p90Ms > 28) {
          bestTier = 'lite';
          bestDpr = singleFps < 30 ? 0.72 : 0.85;
        } else if (singleFps >= 55 && p90Ms <= 22 && doubleFps >= (isWinInt ? 50 : 45)) {
          bestTier = 'ultra';
          bestDpr = Math.min(window.devicePixelRatio || 1, 1.35);
        } else if (singleFps >= 50 && p90Ms <= 25 && doubleFps >= 28) {
          bestTier = 'balanced';
          bestDpr = 1.0;
        } else {
          bestTier = 'lite';
          bestDpr = 0.85;
        }
      }
      bestDpr = Math.round(bestDpr * 100) / 100;

      const meta = {
        mode: 'bench',
        benchVer: 2,
        tier: bestTier,
        dpr: bestDpr,
        rawMs: +med1.toFixed(1),
        p90Ms: +p90Ms.toFixed(1),
        fps: Math.round(singleFps),
        doubleFps: Math.round(doubleFps),
        at: Date.now(),
      };
      try {
        localStorage.setItem('fod_quality', bestTier);
        localStorage.setItem('fod_dpr', String(bestDpr));
        localStorage.setItem('fod_bench_meta', JSON.stringify(meta));
      } catch (_) { }

      if (progBar) progBar.style.width = '100%';
      const gpuShortDone = cleanGpuName(window.FOD_HW && window.FOD_HW.gpu);

      if (bestTier === tier) {
        _adaptivePr = bestDpr;
        renderer.setPixelRatio(_adaptivePr);
        if (composer) composer.setPixelRatio(_adaptivePr);
        refreshGfxUI(`✓ OPTIMAL: ${tierNames[bestTier]} (${meta.fps} FPS • ${Math.round(bestDpr * 100)}% RES${gpuShortDone ? ' • ' + gpuShortDone : ''})`, 'ok');
        setTimeout(() => { if (progWrap) progWrap.classList.add('hidden'); }, 900);
      } else {
        refreshGfxUI(`✓ OPTIMAL: ${tierNames[bestTier]} (${meta.fps} FPS${gpuShortDone ? ' • ' + gpuShortDone : ''}) — APPLYING...`, 'ok');
        if (!noReload) {
          setTimeout(() => {
            const url = new URL(window.location.href);
            url.searchParams.set('quality', bestTier);
            window.location.href = url.toString();
          }, 650);
        }
      }
      return meta;
    } finally {
      camera.position.copy(savedPos);
      camera.rotation.copy(savedRot);
      renderer.setPixelRatio(_adaptivePr);
      if (composer) composer.setPixelRatio(_adaptivePr);
      window._fodBenchActive = false;
      _benchRunning = false;
      if (autoBtn) { autoBtn.disabled = false; autoBtn.innerText = '⚡ AUTO-TUNE OPTIMAL'; }
    }
  }
  window.runGraphicsAutoTune = runGraphicsAutoTune;

  refreshGfxUI();

  if (badge) {
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      const order = ['balanced', 'lite', 'ultra'];
      applyManualTier(order[(order.indexOf(tier) + 1) % order.length]);
    });
  }
  if (autoBtn) {
    autoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      runGraphicsAutoTune();
    });
  }
  tierBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      applyManualTier(btn.getAttribute('data-gfx-tier'));
    });
  });
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      resetGfxSettings();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!state.inGame || state.isPaused || state.telescopeActive || (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'))) return;
    if (e.code === 'Minus' || e.code === 'Equal') {
      const mult = e.code === 'Equal' ? 1.18 : 0.85;
      mouseSensitivity = Math.max(0.0007, Math.min(0.0065, mouseSensitivity * mult));
      try { localStorage.setItem('fod_sens', String(mouseSensitivity)); } catch (_) { }
      const pct = Math.round((mouseSensitivity / 0.0022) * 100);
      if (typeof showAnnouncement === 'function') showAnnouncement(`TRACKPAD / MOUSE SENSITIVITY: ${pct}%`, 1200);
    }
  });
})();

// Difficulty Selection Event Listeners
const prevDiffBtn = document.getElementById('diff-prev-btn');
if (prevDiffBtn) {
  prevDiffBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    cycleDifficulty(-1);
  });
}
const nextDiffBtn = document.getElementById('diff-next-btn');
if (nextDiffBtn) {
  nextDiffBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    cycleDifficulty(1);
  });
}
const diffBadgeEl = document.getElementById('diff-badge');
if (diffBadgeEl) {
  diffBadgeEl.addEventListener('click', (e) => {
    e.stopPropagation();
    cycleDifficulty(1);
  });
}
document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const diff = btn.getAttribute('data-diff');
    if (diff) setDifficulty(diff, false);
  });
});

// ==================== MULTIPLAYER SQUAD COORDINATION & TRACKING ====================
function findSafeSpotNear(tx, tz, baseY) {
  const onIsl = !!(islands && islands.isInsideIslands && islands.isInsideIslands(tx, tz));
  const checkFn = onIsl ? (x, z) => islands.canMoveTo(x, z, 0.5) : canMoveTo;
  const radii = [4.0, 6.0, 2.5, 8.5, 11.0];
  for (let ri = 0; ri < radii.length; ri++) {
    const r = radii[ri];
    for (let ai = 0; ai < 8; ai++) {
      const a = ai * (Math.PI / 4) + ri * 0.35;
      const cx = tx + Math.cos(a) * r;
      const cz = tz + Math.sin(a) * r;
      if (checkFn(cx, cz)) {
        const floor = onIsl
          ? (islands.floorAt ? islands.floorAt(cx, cz) : 0.55)
          : ((city && city.floorAt) ? city.floorAt(cx, cz, baseY || 0) : 0);
        return { x: cx, y: Math.max(floor, baseY || 0) + EYE_HEIGHT, z: cz, onIsland: onIsl };
      }
    }
  }
  return { x: tx + 3.0, y: (baseY || 0) + EYE_HEIGHT, z: tz + 3.0, onIsland: onIsl };
}

function syncSpawnNearHost(hostPlayer) {
  if (!hostPlayer || !hostPlayer.currentPos) return false;
  if (state.onFerry || state.onPlane || state.inElevator || state.onStreetcar) return false;
  const spot = findSafeSpotNear(hostPlayer.currentPos.x, hostPlayer.currentPos.z, hostPlayer.currentPos.y || 0);
  player.pos.set(spot.x, spot.y, spot.z);
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  state.onIsland = spot.onIsland;
  state.isUnderground = spot.y < -4;
  syncSceneFog();
  const faceYaw = Math.atan2(player.pos.x - hostPlayer.currentPos.x, player.pos.z - hostPlayer.currentPos.z);
  player.yaw = faceYaw;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = faceYaw;
  if (spot.onIsland) ensureIslandCitizensPopulated();
  if (typeof showAnnouncement === 'function') {
    showAnnouncement(`🤝 SPAWNED BESIDE ${String(hostPlayer.name || 'SQUADMATE').toUpperCase()}!`, 2400);
  }
  return true;
}

function rallyToSquadMate() {
  const mp = window.multiplayer;
  if (!mp || !mp.remotePlayers || mp.remotePlayers.size === 0) {
    showAnnouncement('🌐 NO ONLINE SQUADMATES IN ROOM TO RALLY TO', 1800);
    return false;
  }
  if (mp.friendlyFire) {
    showAnnouncement('⚔️ RALLY DISABLED DURING ARENA BRAWL (PVP) DUELS!', 2000);
    return false;
  }
  if (state.onFerry || state.onPlane || state.inElevator || state.onStreetcar) {
    showAnnouncement('🚫 EXIT VEHICLE / ELEVATOR BEFORE USING SQUAD RALLY!', 1800);
    return false;
  }
  let target = null, bestDist = Infinity;
  mp.remotePlayers.forEach(rp => {
    if (rp.health <= 0) return;
    const d = Math.hypot(rp.currentPos.x - player.pos.x, rp.currentPos.z - player.pos.z);
    if (d < bestDist) { bestDist = d; target = rp; }
  });
  if (!target) {
    showAnnouncement('⌛ SQUADMATE CURRENTLY KO’D — WAIT FOR RESPAWN', 1800);
    return false;
  }
  const spot = findSafeSpotNear(target.currentPos.x, target.currentPos.z, target.currentPos.y || 0);
  player.pos.set(spot.x, spot.y, spot.z);
  player.velocity.set(0, 0, 0);
  player.isGrounded = true;
  state.onIsland = spot.onIsland;
  state.isUnderground = spot.y < -4;
  syncSceneFog();
  if (spot.onIsland) ensureIslandCitizensPopulated();
  const faceYaw = Math.atan2(player.pos.x - target.currentPos.x, player.pos.z - target.currentPos.z);
  player.yaw = faceYaw;
  camera.rotation.order = 'YXZ';
  camera.rotation.y = faceYaw;
  if (audio && audio.playPickup) audio.playPickup();
  spawnDebris(player.pos.x, player.pos.y - 0.5, player.pos.z, 0x38bdf8, 16, 6);
  showAnnouncement(`⚡ RALLIED TO ${String(target.name || 'SQUADMATE').toUpperCase()}!`, 2200);
  return true;
}

function launchSquadFlare() {
  const mp = window.multiplayer;
  if (mp && mp.sendFlare) {
    mp.sendFlare();
    if (audio && audio.playPickup) audio.playPickup();
    showAnnouncement('🔥 SQUAD SIGNAL FLARE LAUNCHED SKYWARD!', 1800);
    return true;
  }
  return false;
}

const _squadHudCache = {
  inited: false,
  hud: null,
  rosterEl: null,
  pinsLayer: null,
  lastRosterHtml: '',
  pinPool: new Map()
};

function updateSquadTrackingHUD() {
  if (typeof document === 'undefined' || !document.getElementById) return;
  if (!_squadHudCache.inited) {
    _squadHudCache.inited = true;
    _squadHudCache.hud = document.getElementById('squad-hud');
    _squadHudCache.rosterEl = document.getElementById('squad-roster-list');
    _squadHudCache.pinsLayer = document.getElementById('squad-pins-layer');
  }
  const c = _squadHudCache;
  const mp = window.multiplayer;
  const squad = (mp && mp.squadSummary) ? mp.squadSummary() : [];

  if (!squad.length || !state.inGame) {
    if (c.hud && !c.hud.classList.contains('hidden')) c.hud.classList.add('hidden');
    c.pinPool.forEach(entry => {
      if (entry.visible) {
        entry.visible = false;
        entry.el.style.display = 'none';
      }
    });
    return;
  }
  if (c.hud && c.hud.classList.contains('hidden')) c.hud.classList.remove('hidden');

  const W = window.innerWidth || 1280;
  const H = window.innerHeight || 720;
  const cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
  const cp = Math.cos(player.pitch), sp = Math.sin(player.pitch);
  const rx = cy, ry = 0, rz = -sy;
  const fx = -sy * cp, fy = sp, fz = -cy * cp;
  const ux = sy * sp, uy = cp, uz = cy * sp;
  const tanHalfY = Math.tan(((camera.fov || 70) * Math.PI / 180) * 0.5);
  const tanHalfX = tanHalfY * (camera.aspect || (W / Math.max(1, H)));

  let rosterHTML = '';
  const activePinKeys = new Set();

  for (let i = 0; i < squad.length; i++) {
    const m = squad[i];
    const dist = Math.round(Math.hypot(m.x - player.pos.x, m.z - player.pos.z));
    const safeName = String(m.name || 'DEFENDER').replace(/[<>&"]/g, '');
    const col = m.colorHex || '#38bdf8';
    rosterHTML += `<div class="squad-member-row"><span class="squad-member-dot" style="background:${col}"></span><span class="squad-member-name">${safeName}${m.isHost ? ' 👑' : ''}</span><span class="squad-member-dist">${dist}m</span></div>`;

    if (m.health <= 0 || !c.pinsLayer) continue;
    const dx = m.x - camera.position.x;
    const dy = (m.y + 2.75) - camera.position.y;
    const dz = m.z - camera.position.z;
    const camX = dx * rx + dy * ry + dz * rz;
    const camY = dx * ux + dy * uy + dz * uz;
    const camZ = dx * fx + dy * fy + dz * fz;

    let sx, sy2, offScreen = false;
    if (camZ > 0.35) {
      const ndcX = (camX / camZ) / tanHalfX;
      const ndcY = (camY / camZ) / tanHalfY;
      sx = (0.5 + 0.5 * ndcX) * W;
      sy2 = (0.5 - 0.5 * ndcY) * H;
      if (sx < 56 || sx > W - 56 || sy2 < 68 || sy2 > H - 72) offScreen = true;
    } else {
      offScreen = true;
      sx = W * 0.5 + camX * 1000;
      sy2 = H * 0.5 - camY * 1000;
    }

    let px, py, deg = 0;
    if (offScreen) {
      const vx = (camZ > 0.35 ? (sx - W * 0.5) : camX);
      const vy = (camZ > 0.35 ? (sy2 - H * 0.5) : -camY);
      const vLen = Math.hypot(vx, vy) || 1;
      const nx = vx / vLen, ny = vy / vLen;
      const halfW = W * 0.5 - 64, halfH = H * 0.5 - 78;
      const tScale = Math.min(halfW / Math.max(0.01, Math.abs(nx)), halfH / Math.max(0.01, Math.abs(ny)));
      px = Math.round(W * 0.5 + nx * tScale);
      py = Math.round(H * 0.5 + ny * tScale);
      deg = Math.round(Math.atan2(ny, nx) * 180 / Math.PI) + 90;
    } else if (dist >= 12) {
      px = Math.round(sx);
      py = Math.round(sy2);
    } else {
      continue;
    }

    const pinKey = m.id || safeName || String(i);
    activePinKeys.add(pinKey);
    let entry = c.pinPool.get(pinKey);
    if (!entry && typeof document.createElement === 'function') {
      const el = document.createElement('div');
      el.className = 'squad-hud-pin';
      const iconEl = document.createElement('span');
      const nameEl = document.createElement('span');
      const distEl = document.createElement('span');
      el.appendChild(iconEl);
      el.appendChild(nameEl);
      el.appendChild(distEl);
      c.pinsLayer.appendChild(el);
      entry = { el, iconEl, nameEl, distEl, visible: true, offScreen: null, deg: null, col: '', name: '', distText: '', distCol: '', tx: NaN, ty: NaN };
      c.pinPool.set(pinKey, entry);
    }
    if (!entry) continue;

    if (!entry.visible) {
      entry.visible = true;
      entry.el.style.display = 'flex';
    }
    if (entry.offScreen !== offScreen) {
      entry.offScreen = offScreen;
      if (offScreen) {
        entry.el.classList.add('offscreen');
        entry.iconEl.className = 'squad-pin-arrow';
        entry.iconEl.innerText = '▲';
      } else {
        entry.el.classList.remove('offscreen');
        entry.iconEl.className = '';
        entry.iconEl.style.transform = '';
        entry.iconEl.innerText = '◆';
      }
    }
    if (entry.col !== col) {
      entry.col = col;
      entry.el.style.borderColor = col;
      entry.iconEl.style.color = col;
    }
    if (offScreen && entry.deg !== deg) {
      entry.deg = deg;
      entry.iconEl.style.transform = `rotate(${deg}deg)`;
    }
    if (entry.name !== safeName) {
      entry.name = safeName;
      entry.nameEl.innerText = safeName;
    }
    const nextDistText = `${dist}m`;
    const nextDistCol = offScreen ? col : '#93c5fd';
    if (entry.distText !== nextDistText) {
      entry.distText = nextDistText;
      entry.distEl.innerText = nextDistText;
    }
    if (entry.distCol !== nextDistCol) {
      entry.distCol = nextDistCol;
      entry.distEl.style.color = nextDistCol;
    }
    if (entry.tx !== px || entry.ty !== py) {
      entry.tx = px; entry.ty = py;
      entry.el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
    }
  }

  c.pinPool.forEach((entry, key) => {
    if (!activePinKeys.has(key) && entry.visible) {
      entry.visible = false;
      entry.el.style.display = 'none';
    }
  });

  if (c.rosterEl && c.lastRosterHtml !== rosterHTML) {
    c.lastRosterHtml = rosterHTML;
    c.rosterEl.innerHTML = rosterHTML;
  }
}

// Global exports for multiplayer & UI
window.showAnnouncement = showAnnouncement;
window.triggerDamageFlash = triggerDamageFlash;
window.triggerScreenShake = triggerScreenShake;
window.setFaceExpression = setFaceExpression;
window.updateHUDHealth = updateHUDHealth;
window.playerDeath = playerDeath;
window.spawnDebris = spawnDebris;
window.pauseGame = pauseGame;
window.resumeGame = resumeGame;
window.resetGame = resetGame;
window.setCityTimeOfDay = setCityTimeOfDay;
window.getCityTimeOfDay = getCityTimeOfDay;
window.syncSpawnNearHost = syncSpawnNearHost;
window.rallyToSquadMate = rallyToSquadMate;
window.launchSquadFlare = launchSquadFlare;
window.getLocationCompassStatement = getLocationCompassStatement;
window.gameState = state;
window.gamePlayer = player;
window.audio = audio;
window.completeMission = completeMission;
window.gameCity = city;                         // used by tools/export_ai_grid.js
window.gameEnemies = enemies;                   // runtime telemetry & inspector
window.gameTraffic = () => traffic;
window.MISSION_LANDMARKS_EXPORT = MISSION_LANDMARKS;
window.FOD_RACE_BRIDGE = {
  scene,
  camera,
  renderer,
  container,
  player,
  state,
  keys,
  armsRig,
  HERO_ARCHETYPES,
  create3DHumanFighter,
  createFireworkBurst,
  getCity: () => city,
  getTraffic: () => traffic,
  getEnemies: () => enemies,
  getAudio: () => audio,
  showAnnouncement,
  setDeckPrompt
};
window.createHeroStudioRig = function () {
  return create3DHumanFighter(0, 0, 'hero', 0, { skipNameplate: true, targetScene: null });
};
window.applyCustomHeroSkinToPlayer = function (skin, gauntletCanvasTex) {
  if (!skin) return;
  window.FOD_CUSTOM_SKIN = skin;
  [rightArm, leftArm].forEach((arm) => {
    const m = arm && arm.userData && arm.userData.skinMats;
    if (!m) return;
    if (skin.suit && m.sleeveMat) m.sleeveMat.color.set(skin.suit);
    if (m.leatherMat) {
      if (gauntletCanvasTex) {
        m.leatherMat.color.set(0xffffff);
        m.leatherMat.map = gauntletCanvasTex;
        m.leatherMat.needsUpdate = true;
      } else if (skin.gauntlets) {
        m.leatherMat.color.set(skin.gauntlets);
      }
    }
    if (skin.emblem && m.carbonTrimMat) m.carbonTrimMat.color.set(skin.emblem);
    if (skin.visor && m.energyVentMat && !state.isBerserk) m.energyVentMat.color.set(skin.visor);
  });
  if (skin.pants && VM_MATS && VM_MATS.denim) VM_MATS.denim.color.set(skin.pants);
  if (typeof setFaceExpression === 'function') {
    try { setFaceExpression('normal', true); } catch (_) {}
  }
};

if (window.multiplayer && window.multiplayer.init) {
  window.multiplayer.init(scene, player, state);
}

// Init HUD & Progressive Non-Blocking World Boot
updateHUDWeapon();
updateHUDHealth();

setTimeout(() => {
  lastTime = performance.now();
  requestAnimationFrame(animate);
  setTimeout(() => {
    ensureTrafficLoaded();
    setTimeout(() => {
      ensureInitialEnemiesLoaded();
      // Pre-warm ALL D3D11/Metal shaders across 4 cardinal views behind the Start Screen so mid-turn pans have 0 shader-compile hitches!
      setTimeout(() => {
        try {
          if (renderer && renderer.compile) {
            const _hiddenForCompile = [];
            const _islGrp = islands && islands.group ? islands.group : null;
            scene.traverse((o) => {
              if (!o.visible && o !== _islGrp) {
                _hiddenForCompile.push(o);
                o.visible = true;
              }
            });
            try {
              renderer.compile(scene, camera);
            } finally {
              for (let hi = 0; hi < _hiddenForCompile.length; hi++) {
                _hiddenForCompile[hi].visible = false;
              }
            }
          }
          const savedYaw = camera.rotation.y;
          const savedOrder = camera.rotation.order;
          camera.rotation.order = 'YXZ';
          for (let q = 0; q < 4; q++) {
            camera.rotation.y = savedYaw + q * (Math.PI * 0.5);
            renderer.render(scene, camera);
          }
          camera.rotation.y = savedYaw;
          camera.rotation.order = savedOrder;
        } catch (_) {}
      }, 90);
      if (!IS_PERF_HW) {
        setTimeout(() => {
          ensureIslandsLoaded();
        }, 240);
      }
    }, IS_LITE_HW ? 180 : 60);
  }, IS_LITE_HW ? 120 : 40);
}, IS_LITE_HW ? 80 : 16);

window.FOD_DIAG_BRIDGE = { getRenderer: () => renderer, getScene: () => scene, getCamera: () => camera, getState: () => state, getPlayer: () => player, getAdaptivePr: () => _adaptivePr };
