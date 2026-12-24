
/* Audio engine: preloaded files, click-to-unlock AudioContext,
   channel volumes, mute persistence, ramps and debug logging. */

(() => {
  const files = {
    bgm: ['christmas-bgm.mp3', 'bed', true],
    magic: ['magic-chime.mp3', 'sfx'],
    pop: ['pop.mp3', 'sfx'],
    whoosh: ['whoosh.mp3', 'sfx'],
    sparkle: ['star-sparkle.mp3', 'sfx'],
    jingle: ['santa_jingle.mp3', 'hero', true],
    hoho: ['santa_ho-ho-ho-ho.mp3', 'hero'],
    hohoShort: ['santa_ho-ho.mp3', 'hero'],
    good: ['santa_good.mp3', 'hero'],
    excellent: ['santa_excellent.mp3', 'hero'],
    great: ['santa_great_job.mp3', 'hero'],
    walk: ['walk.mp3', 'ambient', true],
    lift: ['lift_open.mp3', 'sfx'],
    bell: ['door_bell.mp3', 'sfx'],
    joke: ['joke.mp3', 'hero'],
    yummy: ['yummy.mp3', 'hero'],
    suar: ['suar.mp3', 'hero'],
    reward: ['default_reward.mp3', 'hero'],
    factory: ['factory_ambience.mp3', 'ambient', true],
    disco: ['disco.mp3', 'ambient', true],
    gym: ['gym_ambience.mp3', 'ambient', true],
    racing: ['car_racing.mp3', 'ambient', true],
    bob: ['bob.mp3', 'hero'],
    deepak: ['deepak_kalap.mp3', 'hero']
  };

  const levels = {
    bed: 0.5,
    ambient: 0.8,
    sfx: 0.85,
    hero: 1
  };

  const elements = {};
  let ctx = null;
  let unlocked = false;
  let muted = localStorage.getItem('xmas_muted') === 'true';

  const panel = () => document.getElementById('debug-log');

  function log(msg) {
    console.log('[Christmas audio]', msg);
    const p = panel();

    if (p) {
      const line = document.createElement('div');
      line.textContent = msg;
      p.prepend(line);

      while (p.children.length > 35) {
        p.lastChild.remove();
      }
    }
  }

  Object.entries(files).forEach(([key, meta]) => {
    const el = new Audio(`assets/audio/${meta[0]}`);

    el.preload = 'auto';
    el.loop = !!meta[2];
    el.volume = levels[meta[1]];

    el.addEventListener('loadeddata', () => {
      log(`${meta[0]} readyState=${el.readyState}`);
    });

    el.addEventListener('error', () => {
      log(`missing/unreadable: ${meta[0]}`);
    });

    elements[key] = el;
  });

  function applyVolumes() {
    Object.entries(files).forEach(([key, meta]) => {
      elements[key].volume = muted ? 0 : levels[meta[1]];
    });
  }

  async function unlock() {
    if (unlocked) return;

    try {
      const AC = window.AudioContext || window.webkitAudioContext;

      if (AC) {
        ctx = new AC();

        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();

        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
      }

      unlocked = true;
      applyVolumes();
      log('Audio unlocked by user gesture.');
    } catch (e) {
      log(`Audio unlock failed: ${e.message}`);
    }
  }

  function play(key, { restart = true, volume } = {}) {
    const el = elements[key];
    if (!el) return;

    try {
      if (restart) el.currentTime = 0;

      if (volume !== undefined) {
        el.volume = muted ? 0 : Math.max(0, Math.min(1, volume));
      } else {
        applyVolumes();
      }

      const promise = el.play();

      if (promise && promise.catch) {
        promise.catch(e => {
          console.warn('audio blocked:', e);
          log(`play blocked (${key}): ${e.message}`);
        });
      }
    } catch (e) {
      console.warn('audio blocked:', e);
      log(`play error (${key}): ${e.message}`);
    }
  }

  function stop(key) {
    const el = elements[key];

    if (el) {
      el.pause();

      try {
        el.currentTime = 0;
      } catch (_) {}
    }
  }

  function ramp(key, target, duration = 700) {
    const el = elements[key];
    if (!el) return;

    const start = el.volume;
    const end = muted ? 0 : target;
    const t0 = performance.now();

    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      el.volume = start + (end - start) * p;

      if (p < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  function toggleMute() {
    muted = !muted;
    localStorage.setItem('xmas_muted', String(muted));
    applyVolumes();
    log(muted ? 'Muted' : 'Unmuted');
    return muted;
  }

  function isMuted() {
    return muted;
  }

  window.XmasAudio = {
    unlock,
    play,
    stop,
    ramp,
    toggleMute,
    isMuted,
    log,
    levels
  };
})();
