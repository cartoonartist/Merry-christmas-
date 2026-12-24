
(() => {
  const $ = s => document.querySelector(s);

  const scenes = [
    'name', 'gift', 'wish', 'tree', 'snowman',
    'antarctic', 'composition', 'unwrap', 'pack',
    'map', 'rooftop', 'final', 'goodbye', 'log'
  ];

  const labels = [
    'A NEW FRIEND',
    'A GIFT FOR YOU',
    'YOUR CHRISTMAS WISH',
    'DECORATE THE TREE',
    'BUILD A SNOWMAN',
    'ANTARCTIC FINALE',
    'A MOMENT TO REMEMBER',
    'OPEN YOUR GIFT',
    'PACK THE PRESENTS',
    'DELIVERY MAP',
    'ROOFTOP DELIVERY',
    'ONE LAST SURPRISE',
    'GOODBYE',
    'WISH ARCHIVE'
  ];

  const state = {
    name: '',
    wish: '',
    scene: 'name',
    tree: [],
    snow: [],
    done: {},
    giftOpened: false
  };

  let current = 'name';
  let name = '';
  let wish = '';
  let timer = null;
  let logReturn = 'final';

  function persist() {
    try {
      const old = JSON.parse(
        localStorage.getItem('xmas_state') || '{}'
      );

      Object.assign(old, state, {
        name,
        wish,
        scene: current,
        tree: window.XmasGames?.state.tree || [],
        snow: window.XmasGames?.state.snow || []
      });

      localStorage.setItem(
        'xmas_state',
        JSON.stringify(old)
      );
    } catch (e) {}
  }

  function updateNames() {
    document.querySelectorAll('.user-name').forEach(el => {
      el.textContent = name || 'friend';
    });

    $('#gift-name-caption').textContent = name || 'you';
    $('#tag-name').textContent = name || 'You';
    $('#final-tag').textContent = name || 'Friend';

    $('#ho-caption').innerHTML =
      `Ho Ho Ho! Merry Christmas, <em>${escapeHtml(name || 'friend')}</em>!`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function setNav(enabled, hint) {
    const b = $('#next-btn');

    b.disabled = !enabled;
    b.classList.toggle('ready', enabled);

    $('#nav-hint').textContent =
      hint ||
      (enabled
        ? 'Ready when you are!'
        : 'Complete this moment to continue');

    $('#prev-btn').style.visibility =
      current === 'name' ? 'hidden' : 'visible';

    $('#prev-btn').disabled = current === 'goodbye';
  }

  function setScene(id, { nav = true } = {}) {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }

    current = id;

    scenes.forEach(s => {
      $(`#scene-${s}`)?.classList.toggle('active', s === id);
    });

    $('#scene-nav').classList.toggle(
      'hidden',
      id === 'goodbye'
    );

    $('#scene-label').textContent =
      labels[scenes.indexOf(id)] || 'CHRISTMAS';

    $('#progress i').style.width =
      (scenes.indexOf(id) / (scenes.length - 1) * 100) + '%';

    $('#app').scrollTop = 0;
    persist();

    if (nav) {
      const enabled = ['gift', 'antarctic'].includes(id);
      const auto = ['composition', 'goodbye', 'log'];

      setNav(
        enabled,
        auto.includes(id)
          ? 'Enjoy the magic…'
          : enabled
          ? 'Ready when you are!'
          : 'Complete this moment to continue'
      );
    }

    if (id === 'tree') XmasGames.initTree();
    if (id === 'snowman') XmasGames.initSnow();

    if (id === 'pack') {
      XmasGames.initPack();
      XmasAudio.play('factory');
    } else {
      XmasAudio.stop('factory');
    }

    if (id === 'map') XmasGames.initMap();
    if (id === 'rooftop') XmasGames.initRoof();

    if (id === 'antarctic') {
      XmasAudio.ramp('bgm', .25, 700);
      XmasAudio.play('jingle');
      XmasAudio.stop('hoho');

      const fly = $('#santa-fly');

      fly.style.animation = 'none';
      void fly.offsetWidth;
      fly.style.animation = 'santaFlight 7s linear forwards';

      setTimeout(() => XmasAudio.play('hoho'), 3000);

      setTimeout(
        () => XmasAudio.ramp('jingle', 0, 900),
        8200
      );

      setTimeout(() => {
        XmasAudio.stop('jingle');
        XmasAudio.ramp('bgm', .5, 900);
        setScene('composition');
      }, 9500);
    }

    if (id === 'composition') {
      timer = setTimeout(
        () => setScene('unwrap'),
        3500
      );
    }

    if (id === 'goodbye') {
      XmasAudio.stop('bgm');
    }
  }

  function transition(kind, cb) {
    XmasAudio.play('whoosh');

    const el = $('#transition-overlay');
    el.className = 'transition-overlay ' + kind;

    setTimeout(() => {
      el.className = 'transition-overlay';
      cb();
    }, kind === 'iris' ? 950 : kind === 'rain' ? 950 : 1200);
  }

  function completeCurrent() {
    setNav(true, 'Lovely work! Next is ready.');
    persist();
  }

  function goNext() {
    if ($('#next-btn').disabled) return;

    const next = {
      name: 'gift',
      gift: 'wish',
      wish: 'tree',
      antarctic: 'composition',
      tree: 'snowman',
      snowman: 'antarctic',
      unwrap: 'pack',
      pack: 'map',
      map: 'rooftop',
      rooftop: 'final'
    }[current];

    if (!next) return;

    if (current === 'gift') {
      transition('rain', () => setScene('wish'));
    } else if (current === 'wish') {
      transition('iris', () => setScene('tree'));
    } else if (current === 'tree') {
      transition('iris', () => setScene('snowman'));
    } else if (current === 'snowman') {
      transition('iris', () => setScene('antarctic'));
    } else if (current === 'map') {
      setScene('rooftop');
    } else if (current === 'rooftop') {
      setScene('final');
    } else {
      setScene(next);
    }
  }

  function goPrev() {
    const i = scenes.indexOf(current);

    if (i <= 1) return;

    const prev = scenes[i - 1];

    if (['antarctic', 'composition', 'goodbye'].includes(prev)) {
      return;
    }

    setScene(prev);
  }

  function saveVisitor() {
    try {
      const arr = JSON.parse(
        localStorage.getItem('christmasLog') || '[]'
      );

      arr.push({
        name,
        wish,
        design: {
          tree: window.XmasGames.state.tree,
          snow: window.XmasGames.state.snow
        },
        timestamp: new Date().toISOString()
      });

      localStorage.setItem(
        'christmasLog',
        JSON.stringify(arr)
      );
    } catch (e) {}
  }

  function openLog() {
    logReturn = current;

    const list = $('#wish-log-list');
    list.innerHTML = '';

    const arr = JSON.parse(
      localStorage.getItem('christmasLog') || '[]'
    ).slice().reverse();

    if (!arr.length) {
      list.innerHTML =
        '<p class="muted">No wishes have been saved on this device yet.</p>';
    }

    arr.forEach(entry => {
      const d = document.createElement('div');

      d.className = 'log-entry';

      d.innerHTML = `
        <strong>${escapeHtml(entry.name || 'A visitor')}</strong>
        <p>${escapeHtml(entry.wish || 'A quiet Christmas wish')}</p>
        <small>${new Date(entry.timestamp).toLocaleString()}</small>
      `;

      list.append(d);
    });

    setScene('log');
    $('#scene-nav').classList.add('hidden');
  }

  function revealReward() {
    const key = name.trim().toLowerCase();

    let icon = '🎁';
    let title = 'A little Christmas magic';
    let text =
      wish || 'May your Christmas be filled with wonder and kindness.';
    let audio = 'reward';

    const special = {
      aarshu: ['🖕', 'A cheeky little surprise!', 'joke'],
      arshu: ['🖕', 'A cheeky little surprise!', 'joke'],
      yashika: ['🍨', 'A scoop of Christmas happiness!', 'yummy'],
      somya: ['🐷', 'Tiki tiki tum tum!', 'suar'],
      soumya: ['🐷', 'Tiki tiki tum tum!', 'suar'],
      arushi: ['🩺', 'A special surprise is waiting for you.', 'reward'],
      deepak: ['🖕', 'A cheeky little surprise!', 'joke'],
      deepanker: ['🖕', 'A cheeky little surprise!', 'joke'],
      adarsh: ['🎬', 'A special movie-star surprise!', 'joke'],
      alisha: ['✨', 'A little sparkle, just for you.', 'deepak'],
      sharita: ['🐾', 'A playful surprise!', 'bob']
    };

    if (special[key]) {
      [icon, text, audio] = special[key];
      title = 'Your special Christmas gift';
    }

    if (key === 'ritika') {
      icon = '📜';
      title = 'Ritika Log';
      text =
        'Your saved visitor wishes are waiting in the North Pole archives.';

      $('#reward-text').textContent = text;
      $('#reward-icon').textContent = icon;
      $('#reward-title').textContent = title;
      $('#reward').classList.remove('hidden');

      const b = document.createElement('button');
      b.className = 'soft-btn';
      b.textContent = 'Open Ritika Log';
      b.onclick = openLog;

      $('#reward').append(b);
      XmasAudio.play('bob');
      return;
    }

    $('#reward-icon').textContent = icon;
    $('#reward-title').textContent = title;
    $('#reward-text').textContent = text;
    $('#reward').classList.remove('hidden');

    XmasAudio.play(audio);
  }

  function finalReveal() {
    const letter = $('#final-letter');

    letter.textContent =
      `Dear ${name || 'friend'}, thank you for being a part of our Christmas. “${wish || 'Your Christmas wish'}” is on its way — Santa is working on it. Until then, know that you made us smile today. Merry Christmas! — The Developers`;

    letter.classList.remove('hidden');
    $('#leave-btn').classList.remove('hidden');

    XmasAudio.play('hohoShort');

    saveVisitor();
    persist();
  }

  function setupFinalRibbon() {
    const box = $('.final-gift');

    const range = document.createElement('input');

    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.value = '0';

    range.setAttribute(
      'aria-label',
      'Slide ribbon to open gift'
    );

    range.style.cssText =
      'position:absolute;z-index:8;left:50%;bottom:-30px;' +
      'transform:translateX(-50%);width:145px;accent-color:#e8c779';

    range.addEventListener('input', () => {
      box.querySelector('.final-ribbon').style.transform =
        `translateX(${range.value * 1.3}px)`;

      if (+range.value >= 95) {
        range.remove();
        finalReveal();
      }
    });

    box.append(range);
  }

  $('#start-btn').addEventListener('click', async () => {
    await XmasAudio.unlock();
    XmasAudio.play('bgm', { restart: false });

    $('#splash').classList.add('out');

    setTimeout(() => {
      $('#splash').remove();
      $('#app').classList.remove('hidden');

      setScene('name');
      makeSnow();
    }, 750);
  });

  function makeSnow() {
    const root = $('#snow-layer');

    for (let i = 0; i < 36; i++) {
      const f = document.createElement('i');

      f.className = 'snowflake';
      f.textContent = i % 5 === 0 ? '✦' : '•';
      f.style.left = Math.random() * 100 + '%';
      f.style.animationDuration = (7 + Math.random() * 10) + 's';
      f.style.animationDelay = (-Math.random() * 15) + 's';
      f.style.fontSize = (7 + Math.random() * 13) + 'px';

      root.append(f);
    }
  }

  $('#name-submit').onclick = () => {
    const v = $('#name-input').value.trim();

    if (!v) {
      $('#name-input').focus();
      $('#name-input').placeholder = 'Please enter your name…';
      return;
    }

    name = v;
    updateNames();

    XmasAudio.play('magic');

    $('#scene-name').classList.add('fade-away');

    setTimeout(() => {
      setScene('gift');
      $('#scene-name').classList.remove('fade-away');
    }, 350);

    persist();
  };

  $('#name-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      $('#name-submit').click();
    }
  });

  function giftPop() {
    XmasAudio.play('pop');

    $('#gift-bubble').classList.add('show');

    setTimeout(() => {
      $('#gift-bubble').classList.remove('show');
    }, 1500);
  }

  $('#name-gift').addEventListener('click', giftPop);

  $('#name-gift').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      giftPop();
    }
  });

  $('#wish-input').addEventListener('input', () => {
    $('#wish-preview').textContent =
      $('#wish-input').value || 'Your wish will appear here…';
  });

  $('#wish-send').onclick = () => {
    wish = $('#wish-input').value.trim();

    if (!wish) {
      $('#wish-status').textContent = 'Write a little wish first.';
      return;
    }

    $('#wish-status').textContent =
      '✨ Your wish has been sent to Santa!';

    XmasAudio.play('sparkle');
    completeCurrent();
    persist();
  };

  $('#next-btn').onclick = goNext;
  $('#prev-btn').onclick = goPrev;

  $('#mute-btn').onclick = () => {
    $('#mute-btn').textContent =
      XmasAudio.toggleMute() ? '🔇' : '🔊';
  };

  $('#debug-toggle').onclick = () =>
    $('#debug-panel').classList.toggle('hidden');

  $('#debug-close').onclick = () =>
    $('#debug-panel').classList.add('hidden');

  window.addEventListener('keydown', e => {
    if (e.shiftKey && e.key.toLowerCase() === 'd') {
      $('#debug-panel').classList.toggle('hidden');
    }
  });

  $('#unwrap-gift').onclick = () => {
    if (state.giftOpened) return;

    state.giftOpened = true;
    $('#unwrap-gift').classList.add('open');

    setTimeout(() => {
      revealReward();
      completeCurrent();
    }, 700);
  };

  $('#leave-btn').onclick = () => {
    setScene('goodbye');
    XmasAudio.play('whoosh');
  };

  $('#restart-btn').onclick = () => {
    localStorage.removeItem('xmas_state');
    location.reload();
  };

  $('#log-btn').onclick = openLog;

  $('#log-close').onclick = () => {
    setScene(logReturn === 'log' ? 'final' : logReturn);
  };

  $('#scene-nav').classList.add('hidden');

  window.XmasApp = {
    completeCurrent,
    openLog,
    setScene,
    goNext
  };

  const observer = new MutationObserver(() => {
    if (
      current === 'final' &&
      !$('#scene-final').dataset.ribbon
    ) {
      $('#scene-final').dataset.ribbon = '1';

      setupFinalRibbon();
      setNav(false, 'Slide the ribbon to reveal your letter.');
    }
  });

  observer.observe($('#scene-final'), {
    attributes: true,
    attributeFilter: ['class']
  });

  // Restore visitor details after refresh.
  try {
    const saved = JSON.parse(
      localStorage.getItem('xmas_state') || '{}'
    );

    if (saved.name) {
      name = saved.name;
      wish = saved.wish || '';

      $('#name-input').value = name;
      $('#wish-input').value = wish;
      $('#wish-preview').textContent =
        wish || 'Your wish will appear here…';

      updateNames();
    }
  } catch (e) {}
})();
