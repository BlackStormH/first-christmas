/* Cozy Winter Music Box & Felt Piano — 100% Web Audio (Zero External MP3s, GitHub Pages Safe) */
(function () {
  "use strict";

  const MIDI = {
    C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, Bb3: 58, B3: 59,
    C4: 60, D4: 62, E4: 64, F4: 65, Fs4: 66, G4: 67, A4: 69, Bb4: 70, B4: 71,
    C5: 72, D5: 74, E5: 76, F5: 77, Fs5: 78, G5: 79, A5: 81, Bb5: 82, B5: 83,
    C6: 84, D6: 86, E6: 88, F6: 89
  };

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /* ---- Public-domain holiday arrangements: [noteName, startBeat, durBeats, vel] ---- */
  function buildSilentNight() {
    // Key of C major, 3/4 time (gentle lullaby waltz)
    const mel = [
      // Silent night, holy night
      ["G4", 0, 1.5, 0.85], ["A4", 1.5, 0.5, 0.72], ["G4", 2, 1, 0.76], ["E4", 3, 2.8, 0.8],
      ["G4", 6, 1.5, 0.85], ["A4", 7.5, 0.5, 0.72], ["G4", 8, 1, 0.76], ["E4", 9, 2.8, 0.8],
      // All is calm, all is bright
      ["D5", 12, 2, 0.9], ["D5", 14, 1, 0.78], ["B4", 15, 2.8, 0.82],
      ["C5", 18, 2, 0.9], ["C5", 20, 1, 0.78], ["G4", 21, 2.8, 0.82],
      // Round yon virgin, mother and child
      ["A4", 24, 2, 0.86], ["A4", 26, 1, 0.76], ["C5", 27, 1.5, 0.86], ["B4", 28.5, 0.5, 0.72], ["A4", 29, 1, 0.78],
      ["G4", 30, 1.5, 0.84], ["A4", 31.5, 0.5, 0.72], ["G4", 32, 1, 0.76], ["E4", 33, 2.8, 0.82],
      // Holy infant so tender and mild
      ["A4", 36, 2, 0.86], ["A4", 38, 1, 0.76], ["C5", 39, 1.5, 0.86], ["B4", 40.5, 0.5, 0.72], ["A4", 41, 1, 0.78],
      ["G4", 42, 1.5, 0.84], ["A4", 43.5, 0.5, 0.72], ["G4", 44, 1, 0.76], ["E4", 45, 2.8, 0.82],
      // Sleep in heavenly peace
      ["D5", 48, 2, 0.9], ["D5", 50, 1, 0.78], ["F5", 51, 1.5, 0.92], ["D5", 52.5, 0.5, 0.74], ["B4", 53, 1, 0.78],
      ["C5", 54, 2.9, 0.92], ["E5", 57, 2.8, 0.82],
      // Sleep in heavenly peace
      ["C5", 60, 1.5, 0.86], ["G4", 61.5, 0.5, 0.7], ["E4", 62, 1, 0.76],
      ["G4", 63, 1.5, 0.84], ["F4", 64.5, 0.5, 0.7], ["D4", 65, 1, 0.74],
      ["C4", 66, 5.2, 0.9]
    ];

    const chords = [
      [0, ["C3", "G3", "C4", "E4"]], [6, ["C3", "G3", "C4", "E4"]],
      [12, ["G3", "B3", "D4", "G4"]], [18, ["C3", "G3", "C4", "E4"]],
      [24, ["F3", "A3", "C4", "F4"]], [30, ["C3", "G3", "C4", "E4"]],
      [36, ["F3", "A3", "C4", "F4"]], [42, ["C3", "G3", "C4", "E4"]],
      [48, ["G3", "B3", "D4", "F4"]], [54, ["C3", "G3", "C4", "E4"]],
      [60, ["C3", "G3", "C4"]], [63, ["G3", "B3", "D4"]], [66, ["C3", "G3", "C4", "E4"]]
    ];

    const acc = [];
    chords.forEach(([barStart, notes]) => {
      const span = barStart >= 60 && barStart < 66 ? 1 : 2;
      for (let b = 0; b < span; b++) {
        const s = barStart + b * 3;
        acc.push([notes[0], s, 2.8, 0.34]);
        acc.push([notes[1], s + 1, 1.8, 0.22]);
        acc.push([notes[2], s + 2, 1.6, 0.22]);
        if (notes[3]) acc.push([notes[3], s + 1.5, 1.4, 0.16]);
      }
    });

    return { title: "Silent Night", bpm: 92, beats: 72, melody: mel, accomp: acc };
  }

  function buildOChristmasTree() {
    // Key of F major, 3/4 time (warm felt piano)
    const mel = [
      ["C4", 0, 1, 0.72],
      ["F4", 1, 0.75, 0.85], ["F4", 1.75, 0.25, 0.65], ["F4", 2, 1, 0.82], ["G4", 3, 1, 0.82],
      ["A4", 4, 0.75, 0.88], ["A4", 4.75, 0.25, 0.68], ["A4", 5, 1.3, 0.84], ["A4", 6.5, 0.5, 0.72],
      ["G4", 7, 0.5, 0.76], ["A4", 7.5, 0.5, 0.78], ["Bb4", 8, 1, 0.86], ["E4", 9, 1, 0.82], ["G4", 10, 1, 0.82], ["F4", 11, 1.6, 0.86],

      ["C4", 13, 1, 0.72],
      ["F4", 14, 0.75, 0.85], ["F4", 14.75, 0.25, 0.65], ["F4", 15, 1, 0.82], ["G4", 16, 1, 0.82],
      ["A4", 17, 0.75, 0.88], ["A4", 17.75, 0.25, 0.68], ["A4", 18, 1.3, 0.84], ["A4", 19.5, 0.5, 0.72],
      ["G4", 20, 0.5, 0.76], ["A4", 20.5, 0.5, 0.78], ["Bb4", 21, 1, 0.86], ["E4", 22, 1, 0.82], ["G4", 23, 1, 0.82], ["F4", 24, 1.6, 0.86],

      ["C5", 26, 0.5, 0.88], ["C5", 26.5, 0.5, 0.78], ["A4", 27, 1, 0.86], ["D5", 28, 1.5, 0.9], ["C5", 29.5, 0.5, 0.76],
      ["C5", 30, 0.5, 0.82], ["Bb4", 30.5, 0.5, 0.76], ["Bb4", 31, 1.5, 0.84],
      ["Bb4", 32.5, 0.5, 0.78], ["Bb4", 33, 0.5, 0.76], ["G4", 33.5, 0.5, 0.78], ["C5", 34, 1.5, 0.9], ["Bb4", 35.5, 0.5, 0.74],
      ["Bb4", 36, 0.5, 0.82], ["A4", 36.5, 0.5, 0.76], ["A4", 37, 1.6, 0.86],

      ["C4", 39, 1, 0.72],
      ["F4", 40, 0.75, 0.85], ["F4", 40.75, 0.25, 0.65], ["F4", 41, 1, 0.82], ["G4", 42, 1, 0.82],
      ["A4", 43, 0.75, 0.88], ["A4", 43.75, 0.25, 0.68], ["A4", 44, 1.3, 0.84], ["A4", 45.5, 0.5, 0.72],
      ["G4", 46, 0.5, 0.76], ["A4", 46.5, 0.5, 0.78], ["Bb4", 47, 1, 0.86], ["E4", 48, 1, 0.82], ["G4", 49, 1, 0.82], ["F4", 50, 3.2, 0.9]
    ];

    const chords = [
      [1, ["F3", "C4", "A3"]], [4, ["F3", "C4", "A3"]], [7, ["Bb3", "D4", "G3"]], [10, ["C3", "G3", "C4"]],
      [14, ["F3", "C4", "A3"]], [17, ["F3", "C4", "A3"]], [20, ["Bb3", "D4", "G3"]], [23, ["C3", "G3", "C4"]],
      [27, ["F3", "C4", "A3"]], [30, ["Bb3", "D4", "F3"]], [33, ["C3", "G3", "Bb3"]], [36, ["F3", "C4", "A3"]],
      [40, ["F3", "C4", "A3"]], [43, ["F3", "C4", "A3"]], [46, ["Bb3", "D4", "G3"]], [49, ["C3", "G3", "C4"]]
    ];

    const acc = [];
    chords.forEach(([s, notes]) => {
      acc.push([notes[0], s, 2.7, 0.34]);
      acc.push([notes[1], s + 1, 1.6, 0.2]);
      acc.push([notes[2], s + 2, 1.5, 0.2]);
    });
    acc.push(["F3", 50, 3.8, 0.36], ["A3", 50.15, 3.6, 0.22], ["C4", 50.3, 3.4, 0.22]);

    return { title: "O Christmas Tree", bpm: 104, beats: 55, melody: mel, accomp: acc };
  }

  function buildWeWishYou() {
    // Key of G major, 3/4 time (delicate music-box close)
    const mel = [
      ["D4", 0, 1, 0.78],
      ["G4", 1, 1, 0.88], ["G4", 2, 0.5, 0.74], ["A4", 2.5, 0.5, 0.74], ["G4", 3, 0.5, 0.76], ["Fs4", 3.5, 0.5, 0.72],
      ["E4", 4, 1, 0.84], ["E4", 5, 1, 0.8], ["E4", 6, 1, 0.8],
      ["A4", 7, 1, 0.88], ["A4", 8, 0.5, 0.74], ["B4", 8.5, 0.5, 0.74], ["A4", 9, 0.5, 0.76], ["G4", 9.5, 0.5, 0.72],
      ["Fs4", 10, 1, 0.84], ["D4", 11, 1, 0.78], ["D4", 12, 1, 0.78],
      ["B4", 13, 1, 0.9], ["B4", 14, 0.5, 0.76], ["C5", 14.5, 0.5, 0.76], ["B4", 15, 0.5, 0.78], ["A4", 15.5, 0.5, 0.74],
      ["G4", 16, 1, 0.86], ["E4", 17, 1, 0.8], ["D4", 18, 0.5, 0.72], ["D4", 18.5, 0.5, 0.72],
      ["E4", 19, 1, 0.82], ["A4", 20, 1, 0.86], ["Fs4", 21, 1, 0.84], ["G4", 22, 3.2, 0.9]
    ];

    const chords = [
      [1, ["G3", "B3", "D4"]], [4, ["C3", "E3", "G3"]], [7, ["A3", "C4", "E4"]],
      [10, ["D3", "Fs4", "A3"]], [13, ["G3", "B3", "D4"]], [16, ["C3", "E3", "G3"]],
      [19, ["D3", "A3", "C4"]], [22, ["G3", "B3", "D4"]]
    ];

    const acc = [];
    chords.forEach(([s, notes]) => {
      acc.push([notes[0], s, 2.7, 0.32]);
      acc.push([notes[1], s + 1, 1.6, 0.19]);
      acc.push([notes[2], s + 2, 1.5, 0.19]);
    });

    return { title: "We Wish You a Merry Christmas", bpm: 112, beats: 27, melody: mel, accomp: acc };
  }

  const MEDLEY = [buildSilentNight(), buildOChristmasTree(), buildWeWishYou()];

  let ctx = null;
  let masterGain = null;
  let filterNode = null;
  let delayL = null;
  let delayR = null;
  let userEnabled = false;
  let videoDucked = false;
  let playing = false;
  let timerId = null;
  let songIndex = 0;

  function ensureGraph() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      filterNode = ctx.createBiquadFilter();
      filterNode.type = "lowpass";
      filterNode.frequency.setValueAtTime(1850, ctx.currentTime);
      filterNode.Q.setValueAtTime(0.7, ctx.currentTime);

      // Gentle dual delay for warm winter room ambiance
      delayL = ctx.createDelay(1.0);
      delayR = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.28;
      delayR.delayTime.value = 0.42;

      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.24;
      fbR.gain.value = 0.22;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.22;

      filterNode.connect(masterGain);
      filterNode.connect(delayL);
      filterNode.connect(delayR);
      delayL.connect(fbL); fbL.connect(delayR);
      delayR.connect(fbR); fbR.connect(delayL);
      delayL.connect(wetGain);
      delayR.connect(wetGain);
      wetGain.connect(masterGain);

      masterGain.connect(ctx.destination);
      return true;
    } catch (_) {
      return false;
    }
  }

  function scheduleVoice(noteName, when, durSec, vel, isMelody) {
    const midi = MIDI[noteName];
    if (!midi || !ctx || !filterNode) return;
    const freq = midiToFreq(midi);

    // Warm fundamental sine
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, when);

    // Gentle felt triangle body
    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq, when);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const amp = isMelody ? vel * 0.22 : vel * 0.16;

    const attack = isMelody ? 0.018 : 0.035;
    const release = Math.max(0.28, durSec * 1.15);

    g1.gain.setValueAtTime(0.0001, when);
    g1.gain.linearRampToValueAtTime(amp * 0.74, when + attack);
    g1.gain.exponentialRampToValueAtTime(0.0001, when + release);

    g2.gain.setValueAtTime(0.0001, when);
    g2.gain.linearRampToValueAtTime(amp * 0.24, when + attack);
    g2.gain.exponentialRampToValueAtTime(0.0001, when + release * 0.85);

    osc1.connect(g1); g1.connect(filterNode);
    osc2.connect(g2); g2.connect(filterNode);

    osc1.start(when); osc1.stop(when + release + 0.05);
    osc2.start(when); osc2.stop(when + release + 0.05);

    // Subtle music-box bell shimmer one octave up for melody notes
    if (isMelody) {
      const bell = ctx.createOscillator();
      const bg = ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(freq * 2, when);
      bg.gain.setValueAtTime(0.0001, when);
      bg.gain.linearRampToValueAtTime(amp * 0.11, when + 0.008);
      bg.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(0.95, durSec * 0.8));
      bell.connect(bg); bg.connect(filterNode);
      bell.start(when); bell.stop(when + 1.0);
    }
  }

  function playCurrentSong() {
    if (!playing || !ctx || videoDucked) return;
    const song = MEDLEY[songIndex % MEDLEY.length];
    const beatSec = 60 / song.bpm;
    const startAt = ctx.currentTime + 0.12;

    song.melody.forEach(([note, start, dur, vel]) => {
      scheduleVoice(note, startAt + start * beatSec, dur * beatSec, vel, true);
    });
    song.accomp.forEach(([note, start, dur, vel]) => {
      scheduleVoice(note, startAt + start * beatSec, dur * beatSec, vel, false);
    });

    const totalMs = (song.beats * beatSec + 1.8) * 1000;
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      songIndex = (songIndex + 1) % MEDLEY.length;
      playCurrentSong();
    }, totalMs);
  }

  function start() {
    userEnabled = true;
    if (!ensureGraph()) return false;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (playing && !videoDucked) return true;
    playing = true;
    videoDucked = false;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.1);
    playCurrentSong();
    return true;
  }

  function stop() {
    userEnabled = false;
    playing = false;
    clearTimeout(timerId);
    if (ctx && masterGain) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    }
  }

  function toggle() {
    if (playing && userEnabled) {
      stop();
      return false;
    }
    return start();
  }

  function duckForVideo(isVideoPlaying) {
    if (!ctx || !masterGain) return;
    if (isVideoPlaying) {
      if (!playing) return;
      videoDucked = true;
      clearTimeout(timerId);
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    } else {
      videoDucked = false;
      if (userEnabled && playing) {
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.7);
        playCurrentSong();
      }
    }
  }

  window.ChristmasMusic = {
    start,
    stop,
    toggle,
    duckForVideo,
    isPlaying: () => playing && userEnabled,
    currentSong: () => MEDLEY[songIndex % MEDLEY.length].title
  };
})();
