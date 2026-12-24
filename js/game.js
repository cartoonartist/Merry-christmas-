
/* Decoration and delivery mini-games. */

(() => {
  const $ = s => document.querySelector(s);

  const colors = [
    '#d7353c',
    '#e9c46a',
    '#287a58',
    '#477fb7',
    '#8a5ab5'
  ];

  const state = {
    tree: [],
    snow: [],
    treeUndo: [],
    snowUndo: [],
    selectedColor: colors[0],
    snowColor: colors[0],
    packStep: 0,
    kids: [],
    kidIndex: 0,
    delivered: 0
  };

  const treeItems = [
    ['🔴', 'Bauble'],
    ['💡', 'Light'],
    ['〰️', 'Garland'],
    ['⭐', 'Topper']
  ];

  const snowItems = [
    ['🎩', 'hat'],
    ['🧣', 'scarf'],
    ['🧤', 'gloveL'],
    ['🥕', 'nose'],
    ['⚫', 'eyes'],
    ['⚫', 'buttons'],
    ['⚫', 'smile']
  ];

  function save() {
    try {
      const old = JSON.parse(
        localStorage.getItem('xmas_state') || '{}'
      );

      Object.assign(old, {
        tree: state.tree,
        snow: state.snow,
        packStep: state.packStep,
        kidIndex: state.kidIndex
      });

      localStorage.setItem('xmas_state', JSON.stringify(old));
    } catch (e) {}
  }

  function renderTree() {
    const zones = $('#tree-zones');
    zones.innerHTML = '';

    for (let i = 0; i < 20; i++) {
      const z = document.createElement('button');

      z.className = 'drop-zone';
      z.dataset.index = i;
      z.setAttribute('aria-label', `Tree ornament spot ${i + 1}`);

      z.addEventListener('click', () => placeTree(i));

      zones.append(z);
    }

    const decor = $('#tree-decor');
    decor.innerHTML = '';

    state.tree.forEach(it => {
      const d = document.createElement('div');

      d.className =
        it.type === 'Light'
          ? 'placed-light'
          : it.type === 'Garland'
          ? 'placed-garland'
          : 'placed-bauble';

      d.style.gridColumn = String((it.index % 4) + 1);
      d.style.gridRow = String(Math.floor(it.index / 4) + 1);
      d.style.color = it.color;

      d.style.background =
        it.type === 'Light'
          ? it.color
          : it.type === 'Topper'
          ? '#f2d36e'
          : it.color;

      if (it.type === 'Topper') {
        d.textContent = '★';
        d.style.background = 'transparent';
        d.style.color = '#f6d66e';
        d.style.fontSize = '23px';
        d.style.boxShadow = '0 0 12px #ffe18a';
      }

      if (it.type === 'Garland') {
        d.style.borderColor = it.color;
      }

      decor.append(d);
    });

    $('#tree-count').textContent = `${state.tree.length} placed`;
  }

  function buildTreePalette() {
    const p = $('#tree-palette');
    p.innerHTML = '';

    treeItems.forEach(([emoji, label]) => {
      const b = document.createElement('button');

      b.className = 'palette-item';
      b.innerHTML = `${emoji}<small>${label}</small>`;

      b.addEventListener('click', () => {
        p.querySelectorAll('.palette-item').forEach(x =>
          x.classList.remove('selected')
        );

        b.classList.add('selected');
        state.treeType = label;
      });

      p.append(b);
    });

    colors.forEach(c => {
      const b = document.createElement('button');

      b.className = 'palette-item';
      b.title = c;
      b.innerHTML = `<span class="color-dot" style="background:${c}"></span>`;

      b.addEventListener('click', () => {
        state.selectedColor = c;

        p.querySelectorAll('.color-dot').forEach(x =>
          x.classList.remove('active')
        );

        b.querySelector('.color-dot').classList.add('active');
      });

      p.append(b);
    });
  }

  function placeTree(index) {
    if (!state.treeType) {
      $('#nav-hint').textContent = 'Choose an ornament first';
      return;
    }

    if (state.tree.some(x => x.index === index)) return;

    state.treeUndo.push([...state.tree]);

    state.tree.push({
      index,
      type: state.treeType,
      color: state.selectedColor
    });

    renderTree();

    XmasAudio.play(
      state.treeType === 'Topper' ? 'sparkle' : 'pop'
    );

    save();
  }

  function initTree() {
    buildTreePalette();
    renderTree();

    $('#tree-undo').onclick = () => {
      state.tree = state.treeUndo.pop() || [];
      renderTree();
      save();
    };

    $('#tree-clear').onclick = () => {
      state.treeUndo.push([...state.tree]);
      state.tree = [];
      renderTree();
      save();
    };

    $('#tree-done').onclick = () => {
      if (state.tree.length < 3) {
        $('#nav-hint').textContent =
          'Add at least three decorations first';
        return;
      }

      window.XmasApp.completeCurrent();
    };
  }

  function initSnow() {
    const palette = $('#snow-palette');
    const colorRow = $('#snow-colors');

    palette.innerHTML = '';
    colorRow.innerHTML = '';

    colors.concat(['#f4f0e8']).forEach((c, i) => {
      const b = document.createElement('button');

      b.className = 'color-dot' + (i === 0 ? ' active' : '');
      b.style.background = c;

      b.addEventListener('click', () => {
        state.snowColor = c;

        colorRow.querySelectorAll('.color-dot').forEach(x =>
          x.classList.remove('active')
        );

        b.classList.add('active');
      });

      colorRow.append(b);
    });

    snowItems.forEach(([emoji, type]) => {
      const b = document.createElement('button');

      b.className = 'palette-item';
      b.draggable = true;
      b.innerHTML = `${emoji}<small>${type}</small>`;

      b.addEventListener('click', () => {
        palette.querySelectorAll('.palette-item').forEach(x =>
          x.classList.remove('selected')
        );

        b.classList.add('selected');
        state.snowType = type;
      });

      b.addEventListener('dragstart', e => {
        state.snowType = type;
        e.dataTransfer.setData('text/plain', type);
      });

      palette.append(b);
    });

    const zoneRoot = $('#snow-zones');
    zoneRoot.innerHTML = '';

    [
      ['hat', 155, 5],
      ['scarf', 143, 184],
      ['gloveL', 16, 111],
      ['gloveR', 285, 111],
      ['nose', 153, 247],
      ['eyes', 140, 224],
      ['buttons', 151, 154],
      ['smile', 146, 268]
    ].forEach(([name, left, top]) => {
      const z = document.createElement('button');

      z.className = 'snow-zone';
      z.dataset.zone = name;
      z.style.left = left + 'px';
      z.style.top = top + 'px';

      z.addEventListener('click', () => placeSnow(name));

      z.addEventListener('dragover', e => {
        e.preventDefault();
        z.classList.add('glow');
      });

      z.addEventListener('dragleave', () =>
        z.classList.remove('glow')
      );

      z.addEventListener('drop', e => {
        e.preventDefault();
        z.classList.remove('glow');

        state.snowType = e.dataTransfer.getData('text/plain');
        placeSnow(name);
      });

      zoneRoot.append(z);
    });

    $('#snow-undo').onclick = () => {
      state.snow = state.snowUndo.pop() || [];
      renderSnow();
    };

    $('#snow-clear').onclick = () => {
      state.snowUndo.push([...state.snow]);
      state.snow = [];
      renderSnow();
    };

    $('#snow-done').onclick = () => {
      if (state.snow.length < 3) {
        $('#nav-hint').textContent =
          'Add at least three accessories first';
        return;
      }

      window.XmasApp.completeCurrent();
    };

    renderSnow();
  }

  function placeSnow(zone) {
    const type = state.snowType;
    if (!type) return;

    if (
      (type === 'hat' && zone !== 'hat') ||
      (type === 'scarf' && zone !== 'scarf') ||
      (
        type === 'gloveL' &&
        zone !== 'gloveL' &&
        zone !== 'gloveR'
      ) ||
      (type === 'nose' && zone !== 'nose') ||
      (
        ['eyes', 'buttons', 'smile'].includes(type) &&
        zone !== type
      )
    ) return;

    if (state.snow.some(x => x.zone === zone)) return;

    state.snowUndo.push([...state.snow]);

    state.snow.push({
      type,
      zone,
      color: state.snowColor
    });

    renderSnow();
    XmasAudio.play('pop');
    save();
  }

  function renderSnow() {
    const root = $('#snow-accessories');
    root.innerHTML = '';

    state.snow.forEach(a => {
      if (a.type === 'hat') {
        const d = document.createElement('div');

        d.className = 'acc-hat';
        d.style.background =
          `linear-gradient(120deg,${a.color},#ffffff44,${a.color})`;

        root.append(d);

      } else if (a.type === 'scarf') {
        const d = document.createElement('div');

        d.className = 'acc-scarf';
        d.style.background =
          `linear-gradient(${a.color},#0005,${a.color})`;

        root.append(d);

      } else if (a.type.startsWith('glove')) {
        const d = document.createElement('div');

        d.className =
          'acc-glove ' +
          (a.zone === 'gloveL' ? 'left' : 'right');

        d.style.background = a.color;
        root.append(d);

      } else if (a.type === 'nose') {
        const d = document.createElement('div');

        d.style.cssText =
          'position:absolute;left:159px;top:239px;width:0;height:0;' +
          'border-top:7px solid transparent;' +
          'border-bottom:7px solid transparent;' +
          'border-left:32px solid #e8792d;' +
          'filter:drop-shadow(2px 3px 3px #0007)';

        root.append(d);

      } else {
        const positions =
          a.type === 'eyes'
            ? [[142, 226], [169, 226]]
            : a.type === 'buttons'
            ? [[157, 154], [157, 177], [157, 199]]
            : [[148, 272], [156, 276], [164, 277], [172, 274], [178, 270]];

        positions.forEach(([x, y]) => {
          const d = document.createElement('i');

          d.className = 'acc-coal';
          d.style.left = x + 'px';
          d.style.top = y + 'px';

          root.append(d);
        });
      }
    });

    $('#snow-count').textContent = `${state.snow.length} placed`;
  }

  const kids = [
    ['Emma', 'laptop', '123 Snowflake Lane, North Pole Village', '😊'],
    ['Liam', 'soccer ball', '8 Candy Cane Court, Frostville', '😎'],
    ['Noah', 'robot toy', '44 Reindeer Road, Snowy Pines', '🤖']
  ];

  const packTasks = [
    [
      'Pick the right present',
      'Choose the item that matches the child’s wish.',
      ['Laptop', 'Teddy bear', 'Drone', 'Book'],
      'Laptop'
    ],
    [
      'Choose a box',
      'Pick a box that can fit the present.',
      ['Small box', 'Medium box', 'Huge box'],
      'Medium box'
    ],
    [
      'Fold the box',
      'Tap each cardboard flap to fold it into shape.',
      ['Fold left flap', 'Fold right flap', 'Fold front flap', 'Fold back flap'],
      'Fold left flap'
    ],
    [
      'Place the item',
      'Put the present safely inside the box.',
      ['Place item in box', 'Leave it outside'],
      'Place item in box'
    ],
    [
      'Wrap the gift',
      'Choose a festive wrapping paper.',
      ['Red paper', 'Blue paper', 'Gold paper', 'Green paper'],
      'Gold paper'
    ],
    [
      'Add a ribbon',
      'Choose a ribbon for the present.',
      ['Red ribbon', 'Gold ribbon', 'Silver ribbon', 'Green ribbon'],
      'Gold ribbon'
    ],
    [
      'Add the address',
      'Attach the delivery note to the box.',
      ['Attach address note', 'Skip the note'],
      'Attach address note'
    ],
    [
      'Deliver to Santa',
      'Hand the finished gift to Santa.',
      ['Give gift to Santa'],
      'Give gift to Santa'
    ]
  ];

  function initPack() {
    const k = kids[0];

    $('#kid-name').textContent = k[0];
    $('#kid-details').textContent =
      `Wish: ${k[1]} · ${k[2]}`;

    $('#kid-avatar').textContent = k[3];

    renderPackTask();
  }

  function renderPackTask() {
    const t = packTasks[state.packStep];

    $('#task-step').textContent =
      `STEP ${state.packStep + 1} OF 8`;

    $('#task-title').textContent = t[0];
    $('#task-desc').textContent = t[1];
    $('#task-feedback').textContent = '';

    const box = $('#task-options');
    box.innerHTML = '';

    t[2].forEach(opt => {
      const b = document.createElement('button');

      b.className = 'task-option';
      b.textContent = opt;

      b.onclick = () => {
        if (opt === t[3]) {
          XmasAudio.play(
            state.packStep === 2
              ? 'good'
              : state.packStep === 4
              ? 'excellent'
              : state.packStep === 6
              ? 'great'
              : state.packStep === 7
              ? 'hohoShort'
              : 'pop'
          );

          $('#santa-speech').textContent = [
            'Nice choice!',
            'That will fit perfectly!',
            'Good!',
            'Item safely packed!',
            'Excellent!',
            'Great ribbon!',
            'Great job!',
            'Ho ho ho!'
          ][state.packStep];

          $('#task-feedback').textContent = [
            'Perfect pick!',
            'That box will do nicely.',
            'Good! Box assembled.',
            'Safely inside.',
            'Excellent wrapping!',
            'A lovely ribbon.',
            'Great job! Address attached.',
            'Santa has the gift!'
          ][state.packStep];

          b.disabled = true;

          setTimeout(() => {
            if (state.packStep < 7) {
              state.packStep++;
              renderPackTask();
              save();
            } else {
              window.XmasApp.completeCurrent();
            }
          }, 650);

        } else {
          $('#task-feedback').textContent =
            'Hmm, not that one. Try again!';

          b.animate(
            [
              { transform: 'translateX(-5px)' },
              { transform: 'translateX(5px)' },
              { transform: 'translateX(0)' }
            ],
            { duration: 240 }
          );
        }
      };

      box.append(b);
    });
  }

  function initMap() {
    const markers = $('#map-markers');
    markers.innerHTML = '';

    const coords = [
      [25, 38],
      [53, 52],
      [72, 36]
    ];

    kids.forEach((k, i) => {
      const b = document.createElement('button');

      b.className = 'map-marker';
      b.style.left = coords[i][0] + '%';
      b.style.top = coords[i][1] + '%';
      b.innerHTML = `<i></i>${k[0]}`;

      b.onclick = () => deliverKid(i);

      markers.append(b);
    });
  }

  function deliverKid(i) {
    if (i > state.delivered) return;

    const k = kids[i];
    const card = $('#delivery-card');

    card.classList.remove('hidden');

    card.innerHTML = `
      <div style="font-size:2rem">${k[3]}</div>
      <strong>${k[0]}'s rooftop delivery</strong>
      <p>Wish: ${k[1]}<br>${k[2]}</p>
      <p>Find the matching gift box for ${k[0]}.</p>
      <div class="task-options">
        <button class="task-option" data-correct="0">🎁 Red box</button>
        <button class="task-option" data-correct="1">📦 Blue box</button>
        <button class="task-option" data-correct="2">🎁 Gold box</button>
      </div>
      <p id="delivery-feedback" class="task-feedback"></p>
      <button id="xray-btn" class="soft-btn">👁 X-Ray Vision</button>
    `;

    let xray = false;

    $('#xray-btn').onclick = () => {
      xray = !xray;

      card.querySelectorAll('.task-option').forEach((b, j) => {
        b.style.opacity = xray ? '.6' : '1';

        b.textContent = xray
          ? [
              '💻 Red box · laptop',
              '⚽ Blue box · soccer ball',
              '🤖 Gold box · robot'
            ][j]
          : [
              '🎁 Red box',
              '📦 Blue box',
              '🎁 Gold box'
            ][j];
      });
    };

    card.querySelectorAll('[data-correct]').forEach((b, j) => {
      b.onclick = () => {
        const correct = [0, 1, 2][i];

        if (j === correct) {
          $('#delivery-feedback').textContent =
            'Yup! You found it! Santa has the present. 🎅';

          XmasAudio.play('hohoShort');

          state.delivered = Math.max(
            state.delivered,
            i + 1
          );

          if (state.delivered === 3) {
            $('#nav-hint').textContent =
              'All three deliveries complete!';

            window.XmasApp.completeCurrent();
          }

        } else {
          $('#delivery-feedback').textContent =
            'Hmm, maybe it’s not it. Try X-Ray!';
        }
      };
    });
  }

  function initRoof() {
    let round = 0;

    function show() {
      const names = [
        'Kid 1 · Rooftop',
        'Kid 2 · Purple stone house',
        'Kid 3 · Building 120'
      ];

      $('#roof-title').textContent =
        names[round] || 'Delivery complete';

      $('#roof-copy').textContent =
        'Santa checks the note. Which present belongs here?';

      const o = $('#roof-options');
      o.innerHTML = '';

      [
        '🎁 Red present',
        '📦 Blue present',
        '🎁 Gold present'
      ].forEach((v, i) => {
        const b = document.createElement('button');

        b.className = 'task-option';
        b.textContent = v;

        b.onclick = () => {
          if (i === round) {
            $('#roof-feedback').textContent =
              'Yup! Santa has the right gift. Ho ho ho!';

            XmasAudio.play('hohoShort');

            round++;

            if (round < 3) {
              setTimeout(show, 900);
            } else {
              setTimeout(
                () => window.XmasApp.completeCurrent(),
                900
              );
            }

          } else {
            $('#roof-feedback').textContent =
              'Hmm, maybe it’s not it. Try another box.';
          }
        };

        o.append(b);
      });

      $('#roof-feedback').textContent = '';
    }

    show();
  }

  window.XmasGames = {
    initTree,
    initSnow,
    initPack,
    initMap,
    initRoof,
    renderPackTask,
    deliverKid,
    state
  };
})();
