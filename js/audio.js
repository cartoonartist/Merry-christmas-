// Audio manager with ducking, throttling, one-hero-at-a-time
const Audio = (() => {
  const CHANNELS = { bed: 0.50, ambient: 0.80, sfx: 0.85, hero: 1.00 };
  let unlocked = false;
  let heroPlaying = false;
  let heroLastEnd = 0;
  let lastPop = 0;
  let lastWhoosh = 0;
  let santaTimers = [];

  const els = {};
  function q(id) { return document.getElementById(id); }
  function isMuted() { return localStorage.getItem('xmas_muted') === 'true'; }

  function init() {
    els.bgm = q('bgm');
    els.jingle = q('santaJingle');
    els.line = q('santaLine');
    els.sfx = q('sfx');
    els.hero = q('heroSting');
    els.bgm.volume = CHANNELS.bed;
    els.jingle.volume = 0;
    els.line.volume = 0;
    els.sfx.volume = 0;
    els.hero.volume = 0;

    const muteBtn = q('muteBtn');
    if (isMuted()) { muteBtn.textContent = '🔇'; }
    muteBtn.addEventListener('click', toggleMute);
  }

  function unlock() {
    if (unlocked) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
    } catch (e) {}
    if (!isMuted()) {
      els.bgm.volume = CHANNELS.bed;
      els.bgm.play().catch(() => {});
    }
  }

  function toggleMute() {
    const now = !isMuted();
    localStorage.setItem('xmas_muted', now ? 'true' : 'false');
    q('muteBtn').textContent = now ? '🔇' : '🔊';
    if (now) {
      els.bgm.pause();
      els.jingle.pause();
      els.line.pause();
      els.sfx.pause();
      els.hero.pause();
      els.bgm.volume = 0;
    } else {
      els.bgm.volume = CHANNELS.bed;
      els.bgm.play().catch(() => {});
    }
  }

  function duckBed(target, restoreMs) {
    if (isMuted() || !els.bgm) return;
    const prevVol = els.bgm.volume;
    els.bgm.volume = target;
    setTimeout(() => {
      if (!isMuted() && els.bgm) els.bgm.volume = CHANNELS.bed;
    }, restoreMs);
  }

  function playSfx(name, vol = CHANNELS.sfx) {
    if (isMuted()) return;
    const now = performance.now();
    if (name === 'pop' && now - lastPop < 80) return;
    if (name === 'whoosh' && now - lastWhoosh < 600) return;
    if (name === 'pop') lastPop = now;
    if (name === 'whoosh') lastWhoosh = now;
    els.sfx.src = `assets/audio/${name}.mp3`;
    els.sfx.volume = vol;
    els.sfx.currentTime = 0;
    els.sfx.play().catch(() => {});
  }

  function playHero(name) {
    if (isMuted() || heroPlaying) return;
    const now = performance.now();
    if (now - heroLastEnd < 3000) return;
    heroPlaying = true;
    duckBed(0.15, 500);
    els.hero.src = `assets/audio/${name}`;
    els.hero.volume = CHANNELS.hero;
    els.hero.currentTime = 0;
    els.hero.onended = () => {
      heroPlaying = false;
      heroLastEnd = performance.now();
    };
    els.hero.play().catch(() => { heroPlaying = false; });
  }

  function startSantaScene(name) {
    clearTimers();
    if (isMuted()) return;
    els.bgm.volume = 0.25;
    els.jingle.volume = CHANNELS.ambient;
    els.jingle.currentTime = 0;
    els.jingle.play().catch(() => {});

    santaTimers.push(setTimeout(() => {
      els.jingle.volume = 0.30;
      els.line.volume = CHANNELS.hero;
      els.line.currentTime = 0;
      els.line.play().catch(() => {});
    }, 3000));

    santaTimers.push(setTimeout(() => {
      els.jingle.volume = CHANNELS.ambient;
    }, 7000));

    santaTimers.push(setTimeout(() => {
      els.jingle.pause();
      if (!isMuted()) els.bgm.volume = CHANNELS.bed;
    }, 9500));
  }

  function clearTimers() {
    santaTimers.forEach(t => clearTimeout(t));
    santaTimers = [];
  }

  function endSantaScene() {
    clearTimers();
    els.jingle.pause();
    if (!isMuted()) els.bgm.volume = CHANNELS.bed;
  }

  return { init, unlock, playSfx, playHero, duckBed, startSantaScene, endSantaScene, isMuted };
})();

window.addEventListener('DOMContentLoaded', Audio.init);
