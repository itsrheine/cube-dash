type Note = [number, number]; // [Hz, beats]  0 Hz = rest
type Wave = OscillatorType;

const R = 0;
const C3=130.81,D3=146.83,E3=164.81,F3=174.61,G3=196.00,A3=220.00,Bb3=233.08,B3=246.94;
const C4=261.63,Db4=277.18,D4=293.66,Eb4=311.13,E4=329.63,F4=349.23,G4=392.00,Ab4=415.30,A4=440.00,Bb4=466.16,B4=493.88;
const C5=523.25,D5=587.33,Eb5=622.25,E5=659.25,F5=698.46,G5=783.99,A5=880.00,B5=987.77;
const C6=1046.50;

interface Track {
  bpm: number;
  melody: Note[];
  bass: Note[];
  melodyWave: Wave;
  bassWave: Wave;
  melodyVol: number;
  bassVol: number;
}

const TRACKS: Track[] = [
  // ── Level 1: Deep Space ── slow, mysterious A-minor underground feel
  {
    bpm: 72,
    melodyWave: "square",
    bassWave: "triangle",
    melodyVol: 0.13,
    bassVol: 0.07,
    melody: [
      [A4,1],[G4,0.5],[E4,0.5],[F4,1],[D4,0.5],[E4,0.5],
      [A3,1],[R,1],
      [C5,0.5],[B4,0.5],[A4,1],[G4,0.5],[F4,0.5],
      [E4,2],[R,2],
      [E4,0.5],[F4,0.5],[G4,0.5],[A4,0.5],[B4,0.5],[C5,0.5],[A4,1],[R,1],
      [G4,0.5],[F4,0.5],[E4,1],[D4,0.5],[E4,0.5],[A3,2],[R,2],
    ],
    bass: [
      [A3,4],[F3,4],[C3,2],[E3,2],[A3,4],[D3,2],[E3,2],
    ],
  },

  // ── Level 2: Neon City ── upbeat C-major platformer energy
  {
    bpm: 130,
    melodyWave: "square",
    bassWave: "square",
    melodyVol: 0.12,
    bassVol: 0.065,
    melody: [
      [C5,0.5],[E5,0.5],[G5,0.5],[C6,0.5],[G5,0.5],[E5,0.5],[F5,0.5],[D5,0.5],
      [E5,0.5],[C5,0.5],[D5,0.5],[B4,0.5],[C5,1],[G4,1],
      [A4,0.5],[C5,0.5],[E5,0.5],[G5,0.5],[E5,0.5],[C5,0.5],[D5,0.5],[B4,0.5],
      [C5,1.5],[G5,0.5],[A5,0.5],[G5,0.5],[F5,1],[E5,1],
      [D5,0.5],[E5,0.5],[F5,0.5],[G5,0.5],[A5,0.5],[G5,0.5],[F5,0.5],[E5,0.5],
      [D5,2],[R,0.5],[G5,0.5],[F5,0.5],[E5,0.5],[D5,2],
    ],
    bass: [
      [C4,1],[G3,1],[A3,1],[F3,1],
      [C4,1],[G3,1],[A3,1],[F3,1],
      [C4,1],[G3,1],[F3,1],[G3,1],
      [C4,2],[F3,1],[G3,1],
    ],
  },

  // ── Level 3: Volcanic ── driving A-minor Phrygian, aggressive
  {
    bpm: 148,
    melodyWave: "sawtooth",
    bassWave: "square",
    melodyVol: 0.10,
    bassVol: 0.09,
    melody: [
      [A4,0.5],[A4,0.5],[C5,0.5],[A4,0.5],[G4,1],[F4,0.5],[E4,0.5],
      [A4,0.5],[A4,0.5],[C5,0.5],[A4,0.5],[E4,1],[Eb4,0.5],[D4,0.5],
      [F4,0.5],[F4,0.5],[A4,0.5],[F4,0.5],[E4,1],[D4,0.5],[C4,0.5],
      [E4,0.5],[G4,0.5],[A4,0.5],[C5,0.5],[A4,0.5],[G4,0.5],[E4,0.5],[A4,0.5],
      [Bb4,0.5],[A4,0.5],[G4,0.5],[F4,0.5],[E4,1],[D4,0.5],[C4,0.5],
      [D4,0.5],[E4,0.5],[F4,0.5],[G4,0.5],[A4,2],[R,2],
    ],
    bass: [
      [A3,0.5],[R,0.5],[A3,0.5],[R,0.5],[F3,0.5],[R,0.5],[G3,0.5],[R,0.5],
      [A3,0.5],[R,0.5],[A3,0.5],[R,0.5],[D3,1],[R,1],
      [A3,0.5],[R,0.5],[E3,0.5],[R,0.5],[F3,0.5],[R,0.5],[G3,0.5],[R,0.5],
      [A3,2],[R,2],
    ],
  },

  // ── Level 4: Crystal Caves ── ethereal C-major arpeggios
  {
    bpm: 105,
    melodyWave: "square",
    bassWave: "triangle",
    melodyVol: 0.11,
    bassVol: 0.065,
    melody: [
      [C5,0.5],[E5,0.5],[G5,0.5],[B5,0.5],[G5,0.5],[E5,0.5],[D5,0.5],[B4,0.5],
      [C5,0.5],[E5,0.5],[G5,0.5],[C6,0.5],[B5,0.5],[G5,0.5],[E5,0.5],[C5,0.5],
      [A4,0.5],[C5,0.5],[E5,0.5],[A5,0.5],[G5,0.5],[E5,0.5],[C5,0.5],[A4,0.5],
      [G4,0.5],[B4,0.5],[D5,0.5],[G5,0.5],[F5,0.5],[D5,0.5],[B4,0.5],[G4,0.5],
      [E4,0.5],[G4,0.5],[C5,0.5],[E5,0.5],[G5,0.5],[E5,0.5],[C5,0.5],[G4,0.5],
      [F4,0.5],[A4,0.5],[C5,0.5],[F5,0.5],[E5,0.5],[C5,0.5],[A4,0.5],[F4,0.5],
      [D4,0.5],[F4,0.5],[A4,0.5],[D5,0.5],[C5,0.5],[A4,0.5],[F4,0.5],[D4,0.5],
      [C4,0.5],[E4,0.5],[G4,0.5],[C5,0.5],[G4,0.5],[E4,0.5],[C4,1],[R,1],
    ],
    bass: [
      [C3,4],[G3,2],[A3,2],
      [F3,4],[G3,2],[C3,2],
      [C3,4],[F3,2],[G3,2],
    ],
  },

  // ── Level 5: Storm Realm ── intense E-minor, fast and epic
  {
    bpm: 168,
    melodyWave: "square",
    bassWave: "sawtooth",
    melodyVol: 0.12,
    bassVol: 0.085,
    melody: [
      [E5,0.5],[R,0.25],[E5,0.25],[D5,0.5],[E5,0.5],[B4,0.5],[C5,0.5],
      [D5,0.5],[R,0.25],[D5,0.25],[C5,0.5],[D5,0.5],[A4,0.5],[B4,0.5],
      [C5,0.5],[R,0.25],[C5,0.25],[B4,0.5],[C5,0.5],[G4,0.5],[A4,0.5],
      [B4,1],[A4,0.5],[G4,0.5],[A4,1],[E4,1],
      [E5,0.25],[F5,0.25],[E5,0.25],[D5,0.25],[C5,0.25],[B4,0.25],[A4,0.25],[G4,0.25],
      [A4,0.5],[B4,0.5],[C5,0.5],[D5,0.5],[E5,1.5],[R,0.5],
      [G5,0.5],[F5,0.5],[E5,0.5],[D5,0.5],[C5,0.5],[B4,0.5],[A4,0.5],[G4,0.5],
      [A4,0.5],[G4,0.5],[E4,1],[B3,0.5],[E4,0.5],[E4,2],
    ],
    bass: [
      [E3,0.5],[B3,0.5],[E3,0.5],[B3,0.5],[D3,0.5],[A3,0.5],[D3,0.5],[A3,0.5],
      [C3,0.5],[G3,0.5],[C3,0.5],[G3,0.5],[A3,0.5],[E3,0.5],[A3,0.5],[E3,0.5],
      [E3,0.5],[B3,0.5],[E3,0.5],[G3,0.5],[A3,0.5],[E3,0.5],[B3,0.5],[E3,0.5],
      [A3,1],[G3,1],[F3,0.5],[G3,0.5],[E3,2],
    ],
  },
];

interface Voice {
  notes: Note[];
  wave: Wave;
  vol: number;
  index: number;
  nextTime: number;
}

class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private voices: Voice[] = [];
  private playing = false;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private level = 0;
  private _muted = false;

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._muted ? 0 : 0.55;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  play(level: number): void {
    if (this.playing && this.level === level) return;
    this.stop();
    this.level = level;
    const ctx = this.getCtx();
    const track = TRACKS[level - 1];
    const now = ctx.currentTime;

    const startAt = now + 0.05; // small buffer so t=0 notes aren't dropped
    this.voices = [
      { notes: track.melody, wave: track.melodyWave, vol: track.melodyVol, index: 0, nextTime: startAt },
      { notes: track.bass,   wave: track.bassWave,   vol: track.bassVol,   index: 0, nextTime: startAt },
    ];
    this.playing = true;
    this.pump();
    this.timerId = setInterval(() => this.pump(), 25);
  }

  stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  setLevel(level: number): void {
    if (level !== this.level) this.play(level);
  }

  get muted(): boolean { return this._muted; }

  toggleMute(): boolean {
    this._muted = !this._muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this._muted ? 0 : 0.55, this.ctx!.currentTime, 0.05);
    }
    return this._muted;
  }

  private pump(): void {
    if (!this.ctx || !this.playing) return;
    const track = TRACKS[this.level - 1];
    const beatSec = 60 / track.bpm;
    const lookAhead = 0.12;
    const now = this.ctx.currentTime;

    for (const voice of this.voices) {
      while (voice.nextTime < now + lookAhead) {
        const [freq, beats] = voice.notes[voice.index % voice.notes.length];
        const dur = beats * beatSec;
        if (freq > 0) {
          this.scheduleNote(freq, voice.nextTime, dur * 0.88, voice.wave, voice.vol);
        }
        voice.nextTime += dur;
        voice.index++;
      }
    }
  }

  private scheduleNote(freq: number, start: number, dur: number, wave: Wave, vol: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.value = freq;

    const attackEnd = start + Math.min(0.012, dur * 0.1);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, attackEnd);
    gain.gain.setValueAtTime(vol, attackEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.01);
  }
}

export const musicEngine = new MusicEngine();
