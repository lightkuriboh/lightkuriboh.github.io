/**
 * Opt-in Ambient Audio Engine.
 * Supports either a user-configured audio file URL (`siteConfig.audio.src`)
 * OR a built-in warm generative Web Audio felt-piano / starlight chime pad
 * (zero audio asset dependencies, completely muted until clicked).
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createAudioEngine(audioConfig) {
    let isPlaying = false;
    let htmlAudio = null;
    let audioCtx = null;
    let masterGain = null;
    let chordTimer = null;

    // Warm D-major / B-minor nostalgic pentatonic palette (Hz)
    const CHORDS = [
      [293.66, 369.99, 440.0, 587.33], // Dmaj7
      [246.94, 329.63, 369.99, 493.88], // Bm9
      [196.0, 293.66, 369.99, 493.88], // Gmaj7
      [220.0, 277.18, 329.63, 440.0], // A6
    ];
    let chordIndex = 0;

    function playGenerativeVoice(freq, startOffset, duration, peakGain) {
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime + startOffset;

      const osc = audioCtx.createOscillator();
      const oscHarm = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      oscHarm.type = "triangle";
      oscHarm.frequency.setValueAtTime(freq * 2, now);

      const harmGain = audioCtx.createGain();
      harmGain.gain.setValueAtTime(0.08, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + duration);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      oscHarm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      osc.start(now);
      oscHarm.start(now);
      osc.stop(now + duration + 0.08);
      oscHarm.stop(now + duration + 0.08);
    }

    function scheduleNextChord() {
      if (!isPlaying || !audioCtx) return;
      const chord = CHORDS[chordIndex % CHORDS.length];
      chordIndex += 1;

      chord.forEach((freq, i) => {
        playGenerativeVoice(freq, i * 0.42, 4.6, 0.075);
      });

      // Occasional delicate upper shimmer bell note
      const shimmer = chord[Math.floor(Math.random() * chord.length)] * 2;
      playGenerativeVoice(shimmer, 1.9, 3.4, 0.032);

      chordTimer = window.setTimeout(scheduleNextChord, 4300);
    }

    async function start() {
      const vol = Math.min(1, Math.max(0.05, Number(audioConfig?.volume ?? 0.35)));
      if (audioConfig?.src) {
        if (!htmlAudio) {
          htmlAudio = new Audio(audioConfig.src);
          htmlAudio.loop = true;
          htmlAudio.volume = vol;
        }
        await htmlAudio.play();
        isPlaying = true;
        return true;
      }

      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return false;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.8);

      isPlaying = true;
      scheduleNextChord();
      return true;
    }

    function stop() {
      isPlaying = false;
      if (chordTimer) {
        clearTimeout(chordTimer);
        chordTimer = null;
      }
      if (htmlAudio) {
        htmlAudio.pause();
      }
      if (audioCtx && masterGain) {
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
      }
    }

    return {
      async toggle() {
        if (isPlaying) {
          stop();
          return false;
        }
        try {
          return await start();
        } catch (err) {
          console.warn("[MemoryApp] Audio start blocked:", err);
          return false;
        }
      },
      isPlaying() {
        return isPlaying;
      },
      stop,
    };
  }

  window.MemoryApp.createAudioEngine = createAudioEngine;
})();
