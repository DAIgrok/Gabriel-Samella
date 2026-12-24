/**
 * Web Audio API Synthesizer & Sound Engine for "Nosso Mundo" (Gabriel & Samella)
 * Creates authentic polyphonic romantic acoustic music, guitar & piano melodies,
 * ambient sounds (rain, fireplace, night stars), and interactive sound effects.
 */

export interface SongTrackData {
  id: string;
  tempo: number; // BPM
  bassType: OscillatorType;
  leadType: OscillatorType;
  chords: number[][]; // chord note frequencies in Hz
  melody: { note: number; dur: number }[]; // melody notes with durations
}

// Frequency constants
const C3 = 130.81, D3 = 146.83, E3 = 164.81, F3 = 174.61, G3 = 196.00, A3 = 220.00, B3 = 246.94;
const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00, A4 = 440.00, B4 = 493.88;
const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880.00, B5 = 987.77;
const C6 = 1046.50, E6 = 1318.51;

// Curated romantic song themes in acoustic piano & guitar
const SONG_THEMES: Record<string, SongTrackData> = {
  // 1. "Te Vivo" - Luan Santana (D - A - Bm - G progression)
  s1: {
    id: 's1',
    tempo: 78,
    bassType: 'triangle',
    leadType: 'sine',
    chords: [
      [D3, A3, D4, F4 * 1.06], // D major
      [A3, C4 * 1.06, E4, A4], // A major
      [B3, D4, F4 * 1.06, B4], // B minor
      [G3, B3, D4, G4],        // G major
    ],
    melody: [
      { note: F4 * 1.06, dur: 1 }, { note: E4, dur: 1 }, { note: D4, dur: 2 },
      { note: E4, dur: 1 }, { note: F4 * 1.06, dur: 1 }, { note: A4, dur: 2 },
      { note: F4 * 1.06, dur: 1 }, { note: E4, dur: 1 }, { note: D4, dur: 1 }, { note: B3, dur: 1 },
      { note: D4, dur: 2 }, { note: E4, dur: 2 },
      { note: F4 * 1.06, dur: 2 }, { note: A4, dur: 2 },
      { note: B4, dur: 2 }, { note: A4, dur: 2 },
      { note: G4, dur: 2 }, { note: F4 * 1.06, dur: 2 },
      { note: E4, dur: 4 },
    ],
  },
  // 2. "É Só Você Fazer Assim (Eu Volto)" - Luan Santana & Dilsinho (C - G - Am - F)
  s2: {
    id: 's2',
    tempo: 84,
    bassType: 'triangle',
    leadType: 'sine',
    chords: [
      [C3, E3, G3, C4], // C
      [G3, B3, D4, G4], // G
      [A3, C4, E4, A4], // Am
      [F3, A3, C4, F4], // F
    ],
    melody: [
      { note: G4, dur: 1 }, { note: A4, dur: 1 }, { note: C5, dur: 2 },
      { note: B4, dur: 1 }, { note: A4, dur: 1 }, { note: G4, dur: 2 },
      { note: E4, dur: 1 }, { note: G4, dur: 1 }, { note: A4, dur: 2 },
      { note: G4, dur: 1 }, { note: F4, dur: 1 }, { note: E4, dur: 1 }, { note: D4, dur: 1 },
      { note: C4, dur: 2 }, { note: E4, dur: 1 }, { note: G4, dur: 1 },
      { note: A4, dur: 2 }, { note: C5, dur: 2 },
      { note: D5, dur: 2 }, { note: C5, dur: 2 },
      { note: C5, dur: 4 },
    ],
  },
  // 3. "Cuida Bem Dela" - Henrique & Juliano (G - D - Em - C)
  s3: {
    id: 's3',
    tempo: 74,
    bassType: 'sine',
    leadType: 'triangle',
    chords: [
      [G3, B3, D4, G4], // G
      [D3, F4 * 1.06, A4, D5], // D
      [E3, G3, B3, E4], // Em
      [C3, E3, G3, C4], // C
    ],
    melody: [
      { note: B4, dur: 1 }, { note: A4, dur: 1 }, { note: G4, dur: 2 },
      { note: A4, dur: 1 }, { note: B4, dur: 1 }, { note: D5, dur: 2 },
      { note: G4, dur: 1 }, { note: A4, dur: 1 }, { note: B4, dur: 2 },
      { note: A4, dur: 1 }, { note: G4, dur: 1 }, { note: E4, dur: 2 },
      { note: G4, dur: 2 }, { note: A4, dur: 1 }, { note: B4, dur: 1 },
      { note: C5, dur: 2 }, { note: B4, dur: 1 }, { note: A4, dur: 1 },
      { note: G4, dur: 4 },
    ],
  },
  // 4. "Photograph" - Ed Sheeran (E - C#m - B - A)
  s4: {
    id: 's4',
    tempo: 80,
    bassType: 'sine',
    leadType: 'sine',
    chords: [
      [E3, G3 * 1.06, B3, E4],
      [C3 * 1.06, E3, G3 * 1.06, C4 * 1.06],
      [B3, D4 * 1.06, F4 * 1.06, B4],
      [A3, C4 * 1.06, E4, A4],
    ],
    melody: [
      { note: E4, dur: 1 }, { note: G4 * 1.06, dur: 1 }, { note: B4, dur: 2 },
      { note: A4, dur: 1 }, { note: G4 * 1.06, dur: 1 }, { note: E4, dur: 2 },
      { note: F4 * 1.06, dur: 2 }, { note: E4, dur: 2 },
      { note: B3, dur: 4 },
    ],
  },
  // 5. "De Janeiro a Janeiro"
  s5: {
    id: 's5',
    tempo: 76,
    bassType: 'triangle',
    leadType: 'sine',
    chords: [
      [C3, E3, G3, C4],
      [F3, A3, C4, F4],
      [A3, C4, E4, A4],
      [G3, B3, D4, G4],
    ],
    melody: [
      { note: E4, dur: 1 }, { note: F4, dur: 1 }, { note: G4, dur: 2 },
      { note: A4, dur: 1 }, { note: G4, dur: 1 }, { note: F4, dur: 2 },
      { note: E4, dur: 1 }, { note: D4, dur: 1 }, { note: C4, dur: 2 },
      { note: D4, dur: 2 }, { note: C4, dur: 2 },
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMusicPlaying = false;
  private musicInterval: number | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private activeSongId: string = 's1';
  private masterGain: GainNode | null = null;
  private volume: number = 0.8;
  private isMuted: boolean = false;

  // Ambient sound generators
  private ambientGain: GainNode | null = null;
  private activeAmbient: 'rain' | 'fireplace' | 'night' | 'none' = 'none';
  private ambientTimer: number | null = null;

  public visualizerData: number[] = new Array(16).fill(10);
  private visualizerInterval: number | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(newVol: number) {
    this.volume = Math.max(0, Math.min(1, newVol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.currentAudioElement) {
      this.currentAudioElement.volume = this.isMuted ? 0 : this.volume;
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    if (this.currentAudioElement) {
      this.currentAudioElement.volume = this.isMuted ? 0 : this.volume;
    }
    return this.isMuted;
  }

  // --- Sound Effects (Silenciados por preferência do usuário: áudio exclusivo do player de música) ---

  playSparkle() {}

  playCoin() {}

  playHeartPop() {}

  playWaterDrop() {}

  playFruitHarvest() {}

  playEnvelopeOpen() {}

  playPurr() {}

  playMeowHappy() {}

  playEat() {}

  playDrink() {}

  playBathSplash() {}

  playSleepSnore() {}

  playToyBoing() {}

  playBark() {}

  playChirp() {}

  playFoxSound() {}

  playSqueak() {}

  // --- Real Acoustic Polyphonic Music Player ---

  startSongMelody(songId: string) {
    this.stopMelodyLoop();
    this.initCtx();
    this.isMusicPlaying = true;
    this.activeSongId = songId;

    const track = SONG_THEMES[songId] || SONG_THEMES['s1'];
    const stepDurationMs = (60 / track.tempo) * 500; // eighth note speed

    let chordIdx = 0;
    let melodyIdx = 0;
    let step = 0;

    const playStep = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.masterGain) return;

      try {
        const now = this.ctx.currentTime;
        const currentChord = track.chords[chordIdx % track.chords.length];

        // 1. Play Soft Guitar/Piano Arpeggio Note
        const chordNote = currentChord[step % currentChord.length];
        const oscChord = this.ctx.createOscillator();
        const gainChord = this.ctx.createGain();

        oscChord.type = track.bassType;
        oscChord.frequency.setValueAtTime(chordNote, now);

        gainChord.gain.setValueAtTime(0.001, now);
        gainChord.gain.exponentialRampToValueAtTime(0.1, now + 0.03);
        gainChord.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

        oscChord.connect(gainChord);
        gainChord.connect(this.masterGain);

        oscChord.start(now);
        oscChord.stop(now + 0.75);

        // 2. Play Melodic Voice Line
        const melItem = track.melody[melodyIdx % track.melody.length];
        if (step % melItem.dur === 0) {
          const oscLead = this.ctx.createOscillator();
          const gainLead = this.ctx.createGain();

          oscLead.type = track.leadType;
          oscLead.frequency.setValueAtTime(melItem.note, now);

          gainLead.gain.setValueAtTime(0.001, now);
          gainLead.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
          gainLead.gain.exponentialRampToValueAtTime(0.0001, now + (melItem.dur * stepDurationMs) / 1000 + 0.2);

          oscLead.connect(gainLead);
          gainLead.connect(this.masterGain);

          oscLead.start(now);
          oscLead.stop(now + (melItem.dur * stepDurationMs) / 1000 + 0.3);

          melodyIdx++;
        }

        // Animate visualizer bars
        this.updateVisualizer();

        step++;
        if (step >= 8) {
          step = 0;
          chordIdx++;
        }
      } catch {
        // ignore
      }
    };

    playStep();
    this.musicInterval = window.setInterval(playStep, stepDurationMs);
  }

  private updateVisualizer() {
    this.visualizerData = this.visualizerData.map(() => Math.floor(Math.random() * 85) + 15);
  }

  startMelodyLoop() {
    this.startSongMelody(this.activeSongId);
  }

  stopMelodyLoop() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.visualizerData = new Array(16).fill(8);
  }

  playCustomAudio(url: string, onFallback?: () => void) {
    try {
      this.initCtx();
      if (this.currentAudioElement) {
        this.currentAudioElement.pause();
        this.currentAudioElement = null;
      }
      this.currentAudioElement = new Audio(url);
      this.currentAudioElement.volume = this.isMuted ? 0 : this.volume;
      this.currentAudioElement.play().catch(() => {
        if (onFallback) onFallback();
        this.startMelodyLoop();
      });
    } catch {
      this.startMelodyLoop();
    }
  }

  pauseCustomAudio() {
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
    }
    this.stopMelodyLoop();
  }

  playUiClick() {
    // Kept silent intentionally to preserve the app's quiet UX (audio only in music player)
  }
}

export const soundEngine = new SoundEngine();

export function playUiClickFromEvent(_target: EventTarget | null): void {
  // Kept silent intentionally to preserve the app's quiet UX
}

