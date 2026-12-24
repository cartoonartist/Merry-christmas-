// ============ STATE ============
const State = {
  name: '',
  wish: '',
  treeItems: [],
  snowmanItems: [],
  treeType: 'classic',
  snowmanType: 'classic',
  snowTexture: 'soft',
  currentScene: 1
};

function saveState() {
  try {
    localStorage.setItem('xmas_state', JSON.stringify(State));
  } catch (e) {}
}
function loadState() {
  try {
    const s = localStorage.getItem('xmas_state');
    if (s) Object.assign(State, JSON.parse(s));
  } catch (e) {}
}

// ============ SCENE MANAGEMENT ============
const SCENES = ['scene1','scene2','scene3','scene4','scene5a','scene5b','scene6','sceneR'];
let currentSceneEl = null;

function goToScene(id) {
  if (currentSceneEl === id) return;
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('active');
    currentSceneEl = id;
  }
  const idx = SCENES.indexOf(id) + 1;
  const fill = document.getElementById('progressFill');
  if (fill) fill.style.width = (idx / SCENES.length * 100) + '%';
}

// ============ SPECIAL GIFTS ============
function getSpecialGift(name) {
  const n = name.toLowerCase().trim();
  const map = {
    'aarshu': { emoji: '🖕', audio: 'joke.mp3' },
    'arshu': { emoji: '🖕', audio: 'joke.mp3' },
    'yashika': { emoji: '🍨', audio: 'yummy.mp3' },
    'somya': { emoji: '🐷', text: 'tiki tiki tum tum', audio: 'suar.mp3' },
    'soumya': { emoji: '🐷', text: 'tiki tiki tum tum', audio: 'suar.mp3' },
    'arushi': { image: 'neet.png', audio: 'default_reward.mp3' },
    'deepak': { emoji: '🖕', audio: 'joke.mp3' },
    'deepanker': { emoji: '🖕', audio: 'joke.mp3' },
    'adarsh': { image: 'Jhonny.png', audio: 'joke.mp3' },
    'alisha': { image: 'deepak_kalaal.png', audio: 'deepak_kalap.mp3' },
    'sharita': { image: 'bob.png', audio: 'bob.mp3' }
  };
  if (map[n]) return map[n];
  return { text: State.wish || 'May your wish come true!', audio: 'default_reward.mp3' };
}

function renderReveal(container, gift) {
  container.innerHTML = '';
  if (gift.image) {
    const img = document.createElement('img');
    img.src = `assets/images/${gift.image}`;
    img.alt = 'gift';
    img.onerror = () => {
      // fallback if image missing
      img.outerHTML = `<span class="reveal-emoji">🎁</span>`;
    };
    container.appendChild(img);
  } else if (gift.emoji) {
    const el = document.createElement('span');
    el.className = 'reveal-emoji';
    el.textContent = gift.emoji;
    container.appendChild(el);
  }
  if (gift.text) {
    const t = document.createElement('div');
    t.className = 'reveal-text';
    t.textContent = gift.text;
    container.appendChild(t);
  }
}

// ============ LOG (for Ritika) ============
function addToLog(entry) {
  try {
    const log = JSON.parse(localStorage.getItem('christmasLog') || '[]');
    log.push(entry);
    localStorage.setItem('christmasLog', JSON.stringify(log));
  } catch (e) {}
}

function showRitikaLog() {
  const log = JSON.parse(localStorage.getItem('christmasLog') || '[]');
  const list = document.getElementById('logList');
  list.innerHTML = '';
  if (log.length === 0) {
    list.innerHTML = '<p style="color:rgba(255,255,255,0.5);text-align:center;padding:20px">No entries yet. Come back after someone visits.</p>';
  } else {
    log.slice().reverse().forEach(entry => {
      const item = document.createElement('div');
      item.className = 'log-item';
      item.innerHTML = `
        <div class="log-name">${entry.name || 'Anonymous'}</div>
        <div class="log-wish">"${entry.wish || 'A very merry Christmas'}"</div>
        <div class="log-meta">${entry.timestamp || ''}</div>
      `;
      list.appendChild(item);
    });
  }
  goToScene('sceneR');
}

// ============ DRAG & DROP ============
function setupDragSource(el, data) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const ghost = el.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.left = e.clientX + 'px';
    ghost.style.top = e.clientY + 'px';
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.style.display = 'flex';
    ghost.style.alignItems = 'center';
    ghost.style.justifyContent = 'center';
    document.body.appendChild(ghost);

    let raf;
    const move = (ev) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
      });
    };

    const up = (ev) => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      ghost.remove();
      const target = document.elementFromPoint(ev.clientX, ev.clientY);
      const dropArea = target?.closest('.drop-area');
      if (dropArea && dropArea.dataset.type !== 'view') {
        const r = dropArea.getBoundingClientRect();
        const x = ((ev.clientX - r.left) / r.width) * 100;
        const y = ((ev.clientY - r.top) / r.height) * 100;
        if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
          placeItem(dropArea, x, y, data);
        }
      }
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });
}

function placeItem(area, x, y, data) {
  const item = { ...data, x, y, id: Date.now() + Math.random() };
  if (area.dataset.type === 'tree') {
    State.treeItems.push(item);
  } else if (area.dataset.type === 'snowman') {
    State.snowmanItems.push(item);
  }
  saveState();
  renderPlacedItem(area, item);
  Audio.playSfx(item.type === 'topper' ? 'star-sparkle' : 'pop');
}

function renderPlacedItem(area, item) {
  const el = document.createElement('div');
  el.className = 'placed-item';
  el.style.left = item.x + '%';
  el.style.top = item.y + '%';
  el.dataset.id = item.id;

  if (item.type === 'bauble') {
    const d = document.createElement('div');
    d.className = 'bauble';
    d.style.width = (item.size || 22) + 'px';
    d.style.height = (item.size || 22) + 'px';
    d.style.background = item.color;
    el.appendChild(d);
  } else if (item.type === 'light') {
    const d = document.createElement('div');
    d.className = 'light-dot';
    d.style.width = '12px';
    d.style.height = '12px';
    d.style.background = item.color;
    d.style.color = item.color;
    el.appendChild(d);
  } else if (item.type === 'topper') {
    const s = document.createElement('div');
    s.className = 'star-item';
    s.textContent = item.emoji || '⭐';
    s.style.fontSize = '36px';
    s.style.filter = `drop-shadow(0 0 12px ${item.color || 'gold'}) hue-rotate(${item.hue || 0}deg)`;
    el.appendChild(s);
  } else if (item.type === 'garland') {
    const g = document.createElement('div');
    g.className = 'garland-strip';
    g.style.width = '80px';
    g.style.height = '14px';
    g.style.background = item.color;
    g.style.borderRadius = '7px';
    g.style.boxShadow = `0 0 12px ${item.color}`;
    el.appendChild(g);
  } else if (item.type === 'emoji') {
    const s = document.createElement('span');
    s.textContent = item.emoji;
    s.style.fontSize = '32px';
    s.style.filter = item.color ? `hue-rotate(${item.hue || 0}deg)` : '';
    el.appendChild(s);
  }
  area.appendChild(el);
}

function rerenderAll(area, items) {
  area.querySelectorAll('.placed-item').forEach(el => el.remove());
  items.forEach(item => renderPlacedItem(area, item));
}

// ============ PALETTE BUILDERS ============
const COLORS = ['#e74c3c','#f39c12','#f1c40f','#2ecc71','#3498db','#e84393'];

function buildTreePalette() {
  // Ornaments
  const og = document.getElementById('ornamentGrid');
  COLORS.forEach(c => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.innerHTML = `<div class="bauble" style="background:${c};width:22px;height:22px"></div>`;
    setupDragSource(el, { type: 'bauble', color: c, size: 22 });
    og.appendChild(el);
  });
  ['🔔','🍬','🍪','❄'].forEach(e => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.textContent = e;
    setupDragSource(el, { type: 'emoji', emoji: e });
    og.appendChild(el);
  });

  // Lights
  const lg = document.getElementById('lightGrid');
  COLORS.forEach(c => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.innerHTML = `<div class="light-dot" style="background:${c};color:${c};width:12px;height:12px"></div>`;
    setupDragSource(el, { type: 'light', color: c });
    lg.appendChild(el);
  });

  // Toppers
  const tg = document.getElementById('topperGrid');
  const toppers = [
    { emoji: '⭐', color: 'gold', hue: 0 },
    { emoji: '🌟', color: '#ffb347', hue: 30 },
    { emoji: '✨', color: '#ffe9a8', hue: 45 },
    { emoji: '❄', color: '#a8d8ff', hue: 200 }
  ];
  toppers.forEach(t => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.textContent = t.emoji;
    setupDragSource(el, { type: 'topper', emoji: t.emoji, color: t.color, hue: t.hue });
    tg.appendChild(el);
  });

  // Garlands
  const gg = document.getElementById('garlandGrid');
  ['#f1c40f','#e74c3c','#2ecc71','#ffffff'].forEach(c => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.innerHTML = `<div class="garland-strip" style="background:${c};width:30px;height:10px"></div>`;
    setupDragSource(el, { type: 'garland', color: c });
    gg.appendChild(el);
  });
}

function buildSnowmanPalette() {
  // Hats
  const hg = document.getElementById('hatGrid');
  [
    { e: '🎩', label: 'Top' },
    { e: '🧢', label: 'Beanie' },
    { e: '🎅', label: 'Santa' },
    { e: '👒', label: 'Bucket' }
  ].forEach(h => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.textContent = h.e;
    setupDragSource(el, { type: 'emoji', emoji: h.e });
    hg.appendChild(el);
  });

  // Scarves - colored blocks
  const sg = document.getElementById('scarfGrid');
  COLORS.forEach(c => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.innerHTML = `<div class="garland-strip" style="background:${c};width:30px;height:10px;border-radius:5px"></div>`;
    setupDragSource(el, { type: 'garland', color: c });
    sg.appendChild(el);
  });

  // Gloves
  const gg = document.getElementById('gloveGrid');
  COLORS.forEach(c => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.innerHTML = `<span style="filter:hue-rotate(${Math.random()*360}deg)">🧤</span>`;
    setupDragSource(el, { type: 'emoji', emoji: '🧤', color: c, hue: Math.floor(Math.random()*360) });
    gg.appendChild(el);
  });

  // Face
  const fg = document.getElementById('faceGrid');
  ['🥕','⚫','😊','👀','🌶'].forEach(e => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.textContent = e;
    setupDragSource(el, { type: 'emoji', emoji: e });
    fg.appendChild(el);
  });

  // Accessories
  const ag = document.getElementById('accGrid');
  ['🧹','☕','🪧','🎁','🏮','🌿'].forEach(e => {
    const el = document.createElement('div');
    el.className = 'pal-item';
    el.textContent = e;
    setupDragSource(el, { type: 'emoji', emoji: e });
    ag.appendChild(el);
  });
}

// ============ TREE / SNOWMAN TYPE SWITCHERS ============
function setupTypeButtons() {
  document.querySelectorAll('#treeTypes .tt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#treeTypes .tt-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.treeType = btn.dataset.treetype;
      saveState();
      const svg = document.getElementById('treeSvg');
      svg.classList.remove('tree-classic','tree-frosted','tree-slim','tree-flocked');
      svg.classList.add('tree-' + State.treeType);
      Audio.playSfx('pop', 0.5);
    });
  });

  document.querySelectorAll('#snowTypes .tt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#snowTypes .tt-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.snowmanType = btn.dataset.snowtype;
      saveState();
      const svg = document.getElementById('snowmanSvg');
      svg.classList.remove('snow-classic','snow-slim','snow-tall');
      svg.classList.add('snow-' + State.snowmanType);
      Audio.playSfx('pop', 0.5);
    });
  });

  document.querySelectorAll('#snowTextures .tt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#snowTextures .tt-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.snowTexture = btn.dataset.texture;
      saveState();
      const svg = document.getElementById('snowmanSvg');
      svg.classList.remove('texture-soft','texture-icy','texture-chunky');
      svg.classList.add('texture-' + State.snowTexture);
      Audio.playSfx('pop', 0.5);
    });
  });
}

// ============ GIFT UNWRAP ============
function setupMainGift() {
  const lid = document.getElementById('giftLid');
  const gift = document.getElementById('mainGift');
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    Audio.playSfx('unwrap');
    gift.classList.add('opened');
    const giftInfo = getSpecialGift(State.name);
    renderReveal(document.getElementById('giftReveal'), giftInfo);
    setTimeout(() => Audio.playHero(giftInfo.audio), 1400);
    setTimeout(() => {
      document.getElementById('devGiftSection').style.display = 'block';
    }, 3000);
  };
  lid.addEventListener('click', open);
  lid.addEventListener('pointerdown', () => {
    Audio.playSfx('ribbon-slide', 0.6);
  });
}

function setupDevCube() {
  const ribbon = document.getElementById('cubeRibbon');
  const cube = document.getElementById('giftCube');
  const wrap = document.getElementById('cubeWrap');
  let dragging = false, startX = 0, startY = 0, revealed = false;

  ribbon.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    ribbon.setPointerCapture(e.pointerId);
    Audio.playSfx('ribbon-slide', 0.7);
  });
  ribbon.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 60) {
      dragging = false;
      reveal();
    }
  });
  ribbon.addEventListener('pointerup', () => { dragging = false; });

  function reveal() {
    if (revealed) return;
    revealed = true;
    ribbon.style.opacity = '0';
    ribbon.style.transition = 'opacity 0.4s';
    Audio.playSfx('cube_unwrap');
    cube.classList.add('unwrapped');
    setTimeout(() => {
      wrap.classList.add('revealed');
      const giftInfo = getSpecialGift(State.name);
      renderReveal(document.getElementById('cubeReveal'), giftInfo);
      Audio.playHero(giftInfo.audio);
    }, 1000);
  }
}

// ============ SCENE 5 TRIGGERS ============
function playScene5a() {
  const greeting = document.getElementById('santaGreeting');
  greeting.textContent = `Ho Ho Ho! Merry Christmas, ${State.name || 'friend'}!`;
  // Restart animation
  const caption = document.getElementById('santaCaption');
  caption.style.animation = 'none';
  void caption.offsetWidth;
  caption.style.animation = '';
  const flight = document.getElementById('santaFlight');
  flight.style.animation = 'none';
  void flight.offsetWidth;
  flight.style.animation = '';

  Audio.startSantaScene(State.name);

  setTimeout(() => {
    goToScene('scene5b');
    Audio.endSantaScene();
    setupScene5b();
  }, 9500);
}

function setupScene5b() {
  // Render user's tree in comp
  const compTree = document.getElementById('compTree');
  compTree.classList.add('tree-' + State.treeType);
  const compTreeSvg = compTree.querySelector('svg');
  compTreeSvg.classList.add('tree-' + State.treeType);
  State.treeItems.forEach(item => renderPlacedItem(compTree, item));

  // Render user's snowman in comp
  const compSnow = document.getElementById('compSnowman');
  State.snowmanItems.forEach(item => renderPlacedItem(compSnow, item));
  const compSnowSvg = compSnow.querySelector('svg');
  compSnowSvg.classList.add('snow-' + State.snowmanType);
  compSnowSvg.classList.add('texture-' + State.snowTexture);

  // Log this visitor (for Ritika)
  addToLog({
    name: State.name,
    wish: State.wish,
    timestamp: new Date().toLocaleString(),
    treeDesign: State.treeType,
    snowmanDesign: State.snowmanType
  });

  // Proceed to scene 6 or Ritika log
  setTimeout(() => {
    if (State.name.toLowerCase().trim() === 'ritika') {
      showRitikaLog();
    } else {
      goToScene('scene6');
      setupMainGift();
      setupDevCube();
    }
  }, 3500);
}

// ============ INIT ============
function init() {
  loadState();

  // Pre-fill name if saved
  if (State.name) {
    document.getElementById('nameInput').value = State.name;
  }
  if (State.wish) {
    document.getElementById('wishInput').value = State.wish;
  }

  buildTreePalette();
  buildSnowmanPalette();
  setupTypeButtons();

  // Scene 1: name submit
  document.getElementById('nameSubmit').addEventListener('click', () => {
    const name = document.getElementById('nameInput').value.trim();
    if (!name) { document.getElementById('nameInput').focus(); return; }
    State.name = name;
    saveState();
    Audio.unlock();
    Audio.playSfx('magic-chime');

    // Show tag with name
    document.getElementById('tagName').textContent = name;

    // Fade out card, zoom out gift
    const card = document.querySelector('#scene1 .card');
    card.style.transition = 'opacity 0.6s, transform 0.8s';
    card.style.opacity = '0';
    card.style.transform = 'scale(0.6) translateY(-30px)';

    setTimeout(() => {
      document.getElementById('giftZoom').classList.add('show');
    }, 500);

    setTimeout(() => {
      Audio.playSfx('whoosh');
      goToScene('scene2');
    }, 3200);
  });

  // Scene 2: wish submit
  document.getElementById('wishSubmit').addEventListener('click', () => {
    const wish = document.getElementById('wishInput').value.trim();
    State.wish = wish || 'A very merry Christmas';
    saveState();
    Audio.playSfx('whoosh');
    setTimeout(() => goToScene('scene3'), 400);
  });

  // Scene 3 controls
  document.getElementById('treeUndo').addEventListener('click', () => {
    if (State.treeItems.length === 0) return;
    State.treeItems.pop();
    saveState();
    rerenderAll(document.getElementById('treeCanvas'), State.treeItems);
    Audio.playSfx('pop', 0.4);
  });
  document.getElementById('treeClear').addEventListener('click', () => {
    State.treeItems = [];
    saveState();
    rerenderAll(document.getElementById('treeCanvas'), State.treeItems);
    Audio.playSfx('pop', 0.4);
  });
  document.getElementById('treeDone').addEventListener('click', () => {
    Audio.playSfx('whoosh');
    setTimeout(() => goToScene('scene4'), 400);
  });

  // Scene 4 controls
  document.getElementById('snowUndo').addEventListener('click', () => {
    if (State.snowmanItems.length === 0) return;
    State.snowmanItems.pop();
    saveState();
    rerenderAll(document.getElementById('snowmanCanvas'), State.snowmanItems);
    Audio.playSfx('pop', 0.4);
  });
  document.getElementById('snowClear').addEventListener('click', () => {
    State.snowmanItems = [];
    saveState();
    rerenderAll(document.getElementById('snowmanCanvas'), State.snowmanItems);
    Audio.playSfx('pop', 0.4);
  });
  document.getElementById('snowDone').addEventListener('click', () => {
    Audio.playSfx('whoosh');
    setTimeout(() => {
      goToScene('scene5a');
      playScene5a();
    }, 400);
  });

  // Restore previous tree/snowman items if present
  if (State.treeItems.length) {
    rerenderAll(document.getElementById('treeCanvas'), State.treeItems);
  }
  if (State.snowmanItems.length) {
    rerenderAll(document.getElementById('snowmanCanvas'), State.snowmanItems);
  }

  // Restore tree/snowman types
  const treeSvg = document.getElementById('treeSvg');
  if (State.treeType) treeSvg.classList.add('tree-' + State.treeType);
  const snowSvg = document.getElementById('snowmanSvg');
  if (State.snowmanType) snowSvg.classList.add('snow-' + State.snowmanType);
  if (State.snowTexture) snowSvg.classList.add('texture-' + State.snowTexture);

  // Ritika continue
  document.getElementById('ritikaContinue').addEventListener('click', () => {
    Audio.playSfx('whoosh');
    setTimeout(() => {
      goToScene('scene6');
      setupMainGift();
      setupDevCube();
    }, 400);
  });
}

document.addEventListener('DOMContentLoaded', init);
