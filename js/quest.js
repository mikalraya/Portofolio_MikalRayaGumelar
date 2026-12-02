/* =========================================================================
   THE PORTFOLIO QUEST
   - Pixel sprites drawn from text grids (no image files needed)
   - The player climbs the ladder in sync with page scroll:
     scroll down → climbs down, scroll up → climbs up. The climbing frame
     is derived from the player's position, so hands/feet step rung by rung.
   - HUD: level label, score, coins, progress bar + level map
   - Projects / certificates open in a pixel dialog
   ========================================================================= */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Sprites                                                             */
  /* ------------------------------------------------------------------ */
  const PALETTE = {
    // player: black curtain hair, white collared shirt, black trousers
    H: '#141418', h: '#3a3a44', S: '#efc6a6', s: '#c9997a', E: '#1a1412', G: '#111116', w: '#d6ecff', l: '#c98478',
    O: '#f6f7fa', o: '#c5cbd8', c: '#8e97ab', J: '#1c1c22', j: '#3a3a46', B: '#2a221e', b: '#5a4a40',
    // props
    K: '#14111a', Y: '#ffd447', y: '#c48a10', R: '#e5484d', r: '#8f2226', W: '#ffffff',
    g: '#2f7a37', N: '#5bc46a', P: '#b5652d', p: '#7d4119', D: '#5a3a1a',
    M: '#9aa0a8', m: '#3b3f46', C: '#7fd6ff',
    A: '#6b4423', a: '#9a6a35', F: '#d2a066', I: '#262b36', Q: '#3a6ea5', q: '#244a73',
    T: '#e4dfd0', t: '#aaa496', U: '#e07b39', u: '#a5521f', V: '#9b6ae0', v: '#d9b8ff',
    X: '#9099a6', x: '#555c68', k: '#111114', e: '#f4a7b9', n: '#6d6878', i: '#45404f', z: '#c0c6d0',
  };

  const SPRITES = {
    front: [
      '.....HHHHHH.....',
      '...HHHHHHHHHH...',
      '..HHHHhHHHHHHH..',
      '..HHHHHSSHHHHH..',
      '..HHHHSSSSHHHH..',
      '..HHHSSSSSSHHH..',
      '.sHHSSSSSSSSHHs.',
      '.sSSSESSSSESSSs.',
      '..SSSESSSSESSS..',
      '...SSSSssSSSS...',
      '....SSSllSSS....',
      '.....sSSSSs.....',
      '...OOcOSSOcOO...',
      '..OOOOcSScOOOO..',
      '.oOOOOOcOOOOOOo.',
      '.oOOOOOcOOOOOOo.',
      '.oOOOOOcOOOooOo.',
      '.oOOOOOcOOOOOOo.',
      '.S.JJJJJJJJJJ.S.',
      '...JJJJJJJJJJ...',
      '...JJJJjjJJJJ...',
      '...JJJJ..JJJJ...',
      '...JJJJ..JJJJ...',
      '..BBBBB..BBBBB..',
    ],
    win: [
      '.....HHHHHH...SS',
      '...HHHHHHHHHH.SS',
      '..HHHHhHHHHHHHoo',
      '..HHHHHSSHHHHHoo',
      '..HHHHSSSSHHHHoo',
      '..HHHSSSSSSHHHo.',
      '.sHHSSSSSSSSHHo.',
      '.sSSSESSSSESSSo.',
      '..SSSESSSSESSSo.',
      '...SSSSssSSSSoo.',
      '....SSllllSSo...',
      '.....sSSSSsoo...',
      '...OOcOSSOcOO...',
      '..OOOOcSScOOOO..',
      '.oOOOOOcOOOOOO..',
      '.oOOOOOcOOOOOO..',
      '.oOOOOOcOOOooO..',
      '.oOOOOOcOOOOOO..',
      '.S.JJJJJJJJJJ...',
      '...JJJJJJJJJJ...',
      '...JJJJjjJJJJ...',
      '...JJJJ..JJJJ...',
      '...JJJJ..JJJJ...',
      '..BBBBB..BBBBB..',
    ],
    climb: [
      'SS...HHHHHH.....',
      'SS.HHHHHHHHHH...',
      'oo.HHHHHHHHHHH..',
      'oo.HHHHHHHHHHH..',
      'oo.HHHHHhHHHHH..',
      'oo.HHHHHHHHHHH..',
      'oosHHHHHHHHHHHs.',
      'oo.HHHHHHHHHHH..',
      'oo..HHHHHHHHH...',
      'oo...sSSSSs.....',
      'ooOOOOcccOOOO...',
      '.oOOOOOOOOOOOO..',
      '..OOOOOOOOOOOOoS',
      '..OOOOOOOOOOOOoS',
      '..OOOOOOcOOOOO..',
      '..OOOOOOcOOOOO..',
      '..OOOOOOOOOOOO..',
      '..JJJJJJJJJJJJ..',
      '..JJJJJJJJJJJJ..',
      '..JJJJJjjJJJJJ..',
      '..JJJJJ..JJJJJ..',
      '..JJJJJ..BBBBB..',
      '..JJJJJ..bbbbb..',
      '..BBBBB.........',
    ],
    tv: [
      'IIIIIIIIIIIIIIII',
      'ICCCCCCCCCCCCCCI',
      'ICCWCCCCCCCCCCCI',
      'ICCCCCCCCQCCCCCI',
      'ICCCCCCCQQQCCCCI',
      'ICCCCCCQQQQQCCCI',
      'IIIIIIIIIIIIIIII',
      '......IIII......',
      'AAAAAAAAAAAAAAAA',
      'AaaaaaaAAaaaaaaA',
      'AaaFaaaAAaaaFaaA',
      'AaaaaaaAAaaaaaaA',
      'AAAAAAAAAAAAAAAA',
      '.A............A.',
    ],
    vase: [
      '.e..R...',
      'eee.RRe.',
      '.e.N.eee',
      '..N.N.e.',
      '..NN.N..',
      '...NNN..',
      '..QQQQ..',
      '.QQWQQQ.',
      '.QQWQQQ.',
      '.QQQQQQ.',
      '..qQQq..',
      'AAAAAAAA',
      'aaaaaaaa',
      '.a....a.',
      '.a....a.',
      '.a....a.',
      '.a....a.',
    ],
    cat: [
      '.U...U........',
      '.UU.UU........',
      '.UUUUU..UUUUU.',
      'UkUUkUUUUUUUUU',
      'UUUeUUUuUUuUUU',
      '.UUUUUUUUUUUUU',
      '..uuuuuuuuuuuu',
    ],
    guitar: [
      '...x...',
      '..xXx..',
      '...A...',
      '...A...',
      '...A...',
      '...A...',
      '...A...',
      '..UUU..',
      '.UUUUU.',
      '.UUkUU.',
      '..UUU..',
      '.UUUUU.',
      'UUUUUUU',
      'UUAAAUU',
      'UUUUUUU',
      '.UUUUU.',
      '..uuu..',
    ],
    shoes: [
      'kk.....kk.....',
      'kkkk...kkkk...',
      'kkkkkk.kkkkkk.',
      'zzzzzz.zzzzzz.',
    ],
    desk: [
      '......IIIIIIII......',
      '......ICCCCCCI......',
      '......ICWCCCCI......',
      '......ICCCCCCI......',
      '......IIIIIIII......',
      '........IIII........',
      '.QQ..xxxxxxxxx...YY.',
      'AAAAAAAAAAAAAAAAAAAA',
      'aaaaaaaaaaaaaaaaaaaa',
      '.A..............AaA.',
      '.A..............AaA.',
      '.A..............AFA.',
      '.A..............AaA.',
      '.A..............AaA.',
      '.A..............AFA.',
      '.A..............AAA.',
    ],
    chair: [
      '..qqqqqq..',
      '..qQQQQq..',
      '..qQQQQq..',
      '..qQQQQq..',
      '..qQQQQq..',
      '..qqqqqq..',
      '....xx....',
      '.qqqqqqqq.',
      '.qQQQQQQq.',
      '.qqqqqqqq.',
      '....xx....',
      '....xx....',
      '..xxxxxx..',
      '.x..xx..x.',
      '.k......k.',
    ],
    globe: [
      '...QQQQ...',
      '..QNNQQQ..',
      '.QQNNNQNQ.',
      '.QQQNQQNN.',
      '.NQQQQQNQ.',
      '.QQNNQQQQ.',
      '..QQNNQQ..',
      '...QQQQ...',
      '....AA....',
      '....AA....',
      '..AAAAAA..',
    ],
    books: [
      '..RRRRRRR.',
      '..rrrrrrr.',
      '.QQQQQQQ..',
      '.qqqqqqq..',
      '..NNNNNNNN',
      '..gggggggg',
      '.YYYYYYYY.',
      '.yyyyyyyy.',
    ],
    cartons: [
      '....aaaaaaa....',
      '....aFFTFFa....',
      '....aFFTFFa....',
      '....aFFFFFa....',
      '....aaaaaaa....',
      'aaaaaaa.aaaaaaa',
      'aFFTFFa.aFFTFFa',
      'aFFTFFa.aFFTFFa',
      'aFFFFFa.aFFFFFa',
      'aFFFFFa.aFFFFFa',
      'aaaaaaa.aaaaaaa',
    ],
    extinguisher: [
      '..xx..',
      '.xxkk.',
      '..RR.k',
      '.RRRR.',
      '.RWRR.',
      '.RWRR.',
      '.RRRR.',
      '.RTTR.',
      '.RTTR.',
      '.RRRR.',
      '.RRRR.',
      '.rrrr.',
    ],
    papers: [
      '.TTTTTTTTT..',
      '..tttttttttt',
      '.TTTTTTTTTT.',
      'tttttttttt..',
      '.TTTTTTTTTT.',
      'tttttttttttt',
    ],
    bin: [
      '.xxxxxx.',
      'xXXXXXXx',
      '.XxXxXx.',
      '.XxXxXx.',
      '.XxXxXx.',
      '.XxXxXx.',
      '.XxXxXx.',
      '.xxxxxx.',
    ],
    bench: [
      'AAAAAAAAAAAAAAAAAAAA',
      'aaaaaaaaaaaaaaaaaaaa',
      'FFFFFFFFFFFFFFFFFFFF',
      '.k................k.',
      '.k................k.',
      '.k................k.',
      'kkk..............kkk',
    ],
    bust: [
      '...zzzz...',
      '..zzzzzz..',
      '..zXzzXz..',
      '..zzzzzz..',
      '...zXXz...',
      '..zzzzzz..',
      '.zzzzzzzz.',
      'zzzzzzzzzz',
      'TTTTTTTTTT',
      '.TTTTTTTt.',
      '.TTTTTTTt.',
      '.TTTTTTTt.',
      '.TTTTTTTt.',
      '.TTTTTTTt.',
      '.TTTTTTTt.',
      'TTTTTTTTTT',
      'tttttttttt',
    ],
    rope: [
      '.YY............YY.',
      '.YY............YY.',
      '..Y............Y..',
      '..YRR........RRY..',
      '..Y..RR....RR..Y..',
      '..Y....RRRR....Y..',
      '..Y............Y..',
      '..Y............Y..',
      '..Y............Y..',
      '..Y............Y..',
      '.YYY..........YYY.',
      'YYYYY........YYYYY',
    ],
    robot: [
      '....R.....',
      '....x.....',
      '..XXXXXX..',
      '..XCXXCX..',
      '..XXXXXX..',
      '..XxkkxX..',
      '...XXXX...',
      '.xXXXXXXx.',
      'x.XYXXYX.x',
      '..XXXXXX..',
      '..XX..XX..',
      '..xx..xx..',
    ],
    toolbox: [
      '.....xxxx.....',
      '....x....x....',
      'RRRRRRRRRRRRRR',
      'RrrrrrrrrrrrrR',
      'RRRRRRYYRRRRRR',
      'RRRRRRYYRRRRRR',
      'RRRRRRRRRRRRRR',
      'rrrrrrrrrrrrrr',
    ],
    fan: [
      '..xxxxxx..',
      '.x.X..X.x.',
      'x..XXXX..x',
      'x.XXkkXX.x',
      'x..XXXX..x',
      '.x.X..X.x.',
      '..xxxxxx..',
      '....xx....',
      '....xx....',
      '....xx....',
      '..xxxxxx..',
    ],
    laptop: [
      '..IIIIIIIIII..',
      '..ICCCCCCCCI..',
      '..ICNNCCCCCI..',
      '..ICCCCNNCCI..',
      '..ICCCCCCCCI..',
      '..IIIIIIIIII..',
      'xXXXXXXXXXXXXx',
      'xxxxxxxxxxxxxx',
    ],
    podium: [
      '........YYYYYY........',
      '........YyYYYY........',
      '........YYYYYY........',
      'XXXXXXXXYYYYYY........',
      'XzXXXXXXYYYYYY........',
      'XXXXXXXXYYYYYYuuuuuuuu',
      'XXXXXXXXYYYYYYuUuuuuuu',
      'XXXXXXXXYYYYYYuuuuuuuu',
      'xxxxxxxxyyyyyyuuuuuuuu',
    ],
    medal: [
      'Q......R',
      '.Q....R.',
      '..Q..R..',
      '...QR...',
      '...QR...',
      '..YYYY..',
      '.YYWYYy.',
      '.YYYYYy.',
      '.YYYYYy.',
      '..yyyy..',
    ],
    ball: [
      '..kkkk..',
      '.kWWWWk.',
      'kWWkkWWk',
      'kWkkkkWk',
      'kWWkkWWk',
      'kWWWWWWk',
      '.kWWWWk.',
      '..kkkk..',
    ],
    goldbars: [
      '.....YYYYYY.....',
      '....YWYYYYyy....',
      '...yyyyyyyyyy...',
      '..YYYYYY.YYYYYY.',
      '.YWYYYYyYWYYYYy.',
      'yyyyyyyyyyyyyyyy',
    ],
    moneybag: [
      '...kkkk...',
      '....NN....',
      '...NNNN...',
      '..NNNNNN..',
      '.NNNYNNNN.',
      '.NNYYYNNN.',
      'NNNNYNNNNN',
      'NNNYYYNNNN',
      'NNNNYNNNNN',
      '.NNNNNNNN.',
      '..gggggg..',
    ],
    gem: [
      '.vvvvvv.',
      'vVvvVVvV',
      'VVVVVVVV',
      '.VVVVVV.',
      '..VVVV..',
      '...VV...',
    ],
    treasure: [
      '..aaaaaaaaaa..',
      '.aFFFYFFFFYFa.',
      'aFFFFYFFFFYFFa',
      'AAAAAAAAAAAAAA',
      'aFFFFYYYYFFFFa',
      'aFFFFYkkYFFFFa',
      'aFFFFYYYYFFFFa',
      'aFFFFFYFFFFFFa',
      'aaaaaaaaaaaaaa',
    ],
    safe: [
      'xxxxxxxxxxxx',
      'xXXXXXXXXXXx',
      'xXxxxxxxxxXx',
      'xXxXXXXXXxXx',
      'xXxXzkkzXxXx',
      'xXxXkzzkXxXx',
      'xXxXzkkzXxXx',
      'xXxXXXXXXxXx',
      'xXxxxxxxxxXx',
      'xXXXXXXXXXXx',
      'xxxxxxxxxxxx',
      '.k........k.',
    ],
    mushroom: [
      '..RRRR..',
      '.RWRRWR.',
      'RRRRRRRR',
      'RWRRRRWR',
      '..TTTT..',
      '...TT...',
      '...TT...',
      '..tTTt..',
    ],
    minecart: [
      '...vV..CY.vV....',
      '..vVVCCCYYVVV...',
      'xxxxxxxxxxxxxxxx',
      'xXXXXXXXXXXXXXXx',
      'xXxXXXXXXXXXXxXx',
      'xXXXXXXXXXXXXXXx',
      '.xXXXXXXXXXXXXx.',
      '..xxxxxxxxxxxx..',
      '..kk........kk..',
      '.kzzk......kzzk.',
      '..kk........kk..',
      'AkkAAkkAAkkAAkkA',
    ],
    pickaxe: [
      '..xxxxxxxx..',
      '.xzzzzzzzzx.',
      'xzx..AA..xzx',
      'x....AA....x',
      '.....AA.....',
      '.....AA.....',
      '.....AA.....',
      '.....AA.....',
      '.....AA.....',
      '.....aa.....',
    ],
    rock: [
      '....nnnn....',
      '..nnzznnnn..',
      '.nnznnnnnin.',
      'nnnnnnniinnn',
      'nninnnnnnnni',
      'iiiiiiiiiiii',
    ],
    crystals: [
      '....v.......',
      '...vV....v..',
      '...vV...vV..',
      '.v.vV...vV..',
      'vV.vV.v.vV..',
      'vV.vVvV.vV.v',
      'vVvvVvVvvVvV',
      'iiiiiiiiiiii',
    ],
    coin: [
      '..yyyy..',
      '.yYYYYy.',
      'yYWYYYYy',
      'yYWYyYYy',
      'yYYYyYYy',
      'yYYYYYYy',
      '.yYYYYy.',
      '..yyyy..',
    ],
    heart: [
      '.rr.rr.',
      'rRRrRRr',
      'rWRRRRr',
      'rRRRRRr',
      '.rRRRr.',
      '..rRr..',
      '...r...',
    ],
    star: [
      '....y....',
      '...yYy...',
      'yyyYYYyyy',
      'yYYYWYYYy',
      '.yYYYYYy.',
      '..yYYYy..',
      '.yYYyYYy.',
      '.yYy.yYy.',
      'yy.....yy',
    ],
    plant: [
      '....g.N.....',
      '...gNNN.g...',
      '.g.NNgNNNN..',
      'gNNNgNNgNN..',
      '.NNgNNNNgNN.',
      '..NNNgNNNg..',
      'NNgNNNgNNNNg',
      '.gNNgNNNgNN.',
      '...gNNNNg...',
      '....gNNg....',
      '..PPPPPPPP..',
      '..pPPPPPPp..',
      '...PPPPPP...',
      '...pPPPPp...',
      '...PPPPPP...',
      '....pppp....',
    ],
    trophy: [
      '..YYYYYYYY..',
      'YYYWYYYYyYYY',
      'Y.YWYYYYyY.Y',
      'Y.YWYYYYyY.Y',
      '.YYYYYYYyYY.',
      '..YYYYYYyY..',
      '...YYYYyY...',
      '.....YY.....',
      '.....Yy.....',
      '....YYYy....',
      '...DDDDDD...',
      '..DDDDDDDD..',
      '..DDYYYYDD..',
      '..DDDDDDDD..',
    ],
    boombox: [
      '....KKKKKKKKKK....',
      '...K..........K...',
      'KKKKKKKKKKKKKKKKKK',
      'KMMMMMMMMMMMMMMMMK',
      'KMKKKMMCCCCMMKKKMK',
      'KKmmmKMCCCCMKmmmKK',
      'KKmWmKMMMMMMKmWmKK',
      'KKmmmKMRMYMMKmmmKK',
      'KMKKKMMMMMMMMKKKMK',
      'KMMMMMMMMMMMMMMMMK',
      'KKKKKKKKKKKKKKKKKK',
    ],
  };

  function svgFrom(rows, mirror) {
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    let rects = '';
    rows.forEach((raw, y) => {
      let row = raw.padEnd(w, '.');
      if (mirror) row = row.split('').reverse().join('');
      let x = 0;
      while (x < w) {
        const c = row[x];
        if (c === '.' || !PALETTE[c]) { x++; continue; }
        let run = 1;
        while (x + run < w && row[x + run] === c) run++;
        rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${PALETTE[c]}"/>`;
        x += run;
      }
    });
    return { w, h, svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>` };
  }

  const cache = {};
  function sprite(name, mirror = false) {
    const key = name + (mirror ? '-m' : '');
    if (!cache[key]) cache[key] = svgFrom(SPRITES[name], mirror);
    return cache[key];
  }

  $$('i[data-sprite]').forEach((el) => {
    const s = sprite(el.dataset.sprite);
    if (!s) return;
    el.style.setProperty('--sw', s.w);
    el.style.setProperty('--sh', s.h);
    el.innerHTML = s.svg;
  });

  /* ------------------------------------------------------------------ */
  /* Elements & state                                                    */
  /* ------------------------------------------------------------------ */
  const floors = $$('.floor');
  const ladder = $('#ladder');
  const player = $('#player');
  const playerSprite = $('#playerSprite');
  const bubble = $('#bubble');
  const levelLabel = $('#levelLabel');
  const scoreEl = $('#score');
  const coinsEl = $('#coins');
  const progressFill = $('#progressFill');
  const progressStar = $('#progressStar');
  const progressTrack = $('.progress-track');

  const state = {
    score: 0,
    coins: 0,
    visited: new Set(),
    active: null,
    pose: '',
    lastY: window.scrollY,
    idleTimer: 0,
    bubbleTimer: 0,
    lastBubbleFloor: null,
    geo: null,
  };

  /* ------------------------------------------------------------------ */
  /* Geometry                                                            */
  /* ------------------------------------------------------------------ */
  function measure() {
    const lr = ladder.getBoundingClientRect();
    const sy = window.scrollY;
    const charW = player.offsetWidth;
    const charH = player.offsetHeight;
    const docH = document.documentElement.scrollHeight;
    const vh = window.innerHeight;
    state.geo = {
      x: lr.left + (lr.width - charW) / 2,
      top: lr.top + sy,                   // ladder top in document coords
      bottom: lr.bottom + sy - charH,     // lowest point the player's top edge reaches
      charH,
      maxScroll: Math.max(1, docH - vh),
      floors: floors.map((f) => ({ el: f, top: f.offsetTop, bottom: f.offsetTop + f.offsetHeight })),
    };
    buildTicks();
    update(true);
  }

  /* ------------------------------------------------------------------ */
  /* Player pose                                                         */
  /* ------------------------------------------------------------------ */
  function setPose(name) {
    if (state.pose === name) return;
    state.pose = name;
    const s = name === 'climbB' ? sprite('climb', true) : name === 'climbA' ? sprite('climb') : sprite(name);
    playerSprite.innerHTML = s.svg;
  }

  function goIdle() {
    player.classList.add('is-idle');
    const atBottom = window.scrollY >= state.geo.maxScroll - 4;
    setPose(atBottom ? 'win' : 'front');
    if (state.active && state.active !== state.lastBubbleFloor) {
      state.lastBubbleFloor = state.active;
      say(state.active.dataset.bubble, 3200, state.active.dataset.place);
    }
  }

  function say(text, ms = 3200, place) {
    if (!text) return;
    bubble.textContent = text;
    if (place) {
      const tag = document.createElement('b');
      tag.className = 'bubble-place';
      tag.textContent = place;
      bubble.prepend(tag);
    }
    bubble.classList.add('show');
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms);
  }

  /* ------------------------------------------------------------------ */
  /* Main update (scroll / resize)                                       */
  /* ------------------------------------------------------------------ */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(false); });
  }

  function update(silent) {
    const g = state.geo;
    if (!g) return;
    const sy = window.scrollY;
    const p = Math.min(1, Math.max(0, sy / g.maxScroll));

    // Player position: travels the full ladder while the page scrolls.
    const docY = g.top + p * (g.bottom - g.top);
    const viewY = docY - sy;
    player.style.transform = `translate3d(${Math.round(g.x)}px, ${Math.round(viewY)}px, 0)`;

    // Climb animation tied to distance travelled, so steps match the rungs.
    if (!silent && Math.abs(sy - state.lastY) > 0.5) {
      player.classList.remove('is-idle');
      const step = Math.floor(docY / 26) % 2;
      setPose(step ? 'climbB' : 'climbA');
      if (bubble.classList.contains('show') && state.active !== state.lastBubbleFloor) bubble.classList.remove('show');
      clearTimeout(state.idleTimer);
      state.idleTimer = setTimeout(goIdle, 220);
    }
    state.lastY = sy;

    // Active floor = the one the player's feet are in.
    const feet = docY + g.charH * 0.9;
    let current = g.floors[0];
    for (const f of g.floors) if (feet >= f.top) current = f;
    setActive(current.el);

    // Progress bar
    const pct = (p * 100).toFixed(2) + '%';
    progressFill.style.width = pct;
    progressStar.style.left = `calc(4px + (100% - 26px) * ${p.toFixed(4)})`;
  }

  function setActive(floor) {
    if (state.active === floor) return;
    const from = state.active ? floors.indexOf(state.active) : floors.indexOf(floor);
    const to = floors.indexOf(floor);
    if (state.active) state.active.classList.remove('is-active');
    state.active = floor;
    floor.classList.add('is-active');
    levelLabel.textContent = floor.dataset.level;
    // Fast scrolls can skip frames: count every floor climbed past as visited.
    const step = to >= from ? 1 : -1;
    for (let i = from; ; i += step) {
      visit(floors[i]);
      if (i === to) break;
    }
    if (floor.id === 'contact') startConfetti();
  }

  function visit(floor) {
    if (state.visited.has(floor.id)) return;
    state.visited.add(floor.id);
    if (state.visited.size > 1) addScore(500);
    if (floor.id !== 'contact') markGoal(floor.id);
    $$('.progress-tick').forEach((t) => t.classList.toggle('on', state.visited.has(t.dataset.target)));
  }

  /* ------------------------------------------------------------------ */
  /* Score, coins, goals                                                 */
  /* ------------------------------------------------------------------ */
  function addScore(n) {
    const from = state.score;
    state.score += n;
    const to = state.score;
    if (reduceMotion) { scoreEl.textContent = String(to).padStart(6, '0'); return; }
    const t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / 500);
      scoreEl.textContent = String(Math.round(from + (to - from) * k)).padStart(6, '0');
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  $$('.coin').forEach((coin) => {
    coin.addEventListener('click', () => {
      if (coin.classList.contains('got')) return;
      coin.classList.add('got');
      state.coins++;
      coinsEl.textContent = state.coins;
      addScore(100);
      const plus = document.createElement('span');
      plus.className = 'plus';
      plus.textContent = '+100';
      plus.style.left = coin.style.getPropertyValue('--x');
      plus.style.top = coin.style.getPropertyValue('--y');
      coin.parentElement.appendChild(plus);
      setTimeout(() => plus.remove(), 800);
      setTimeout(() => coin.setAttribute('hidden', ''), 520);
      const total = $$('.coin').length;
      if (state.coins === total) { say(`Semua ${total} koin terkumpul! +1000`, 3600); addScore(1000); }
    });
  });

  let goalsDone = false;
  function markGoal(id) {
    const li = $(`#goals li[data-goal="${id}"]`);
    if (!li) return;
    const check = $('.check', li);
    if (check.classList.contains('on')) return;
    check.classList.add('on');
    check.setAttribute('aria-label', 'selesai');
    if (!goalsDone && $$('#goals .check').every((c) => c.classList.contains('on'))) {
      goalsDone = true;
      addScore(1000);
      setTimeout(() => say('PERFECT! Semua tujuan selesai ★', 3600), 400);
    }
  }
  // "Sapa aku!" is reached by actually reaching out.
  $$('[data-goal-hit]').forEach((a) => a.addEventListener('click', () => markGoal('contact')));

  /* ------------------------------------------------------------------ */
  /* Progress ticks & level map                                          */
  /* ------------------------------------------------------------------ */
  function jumpTo(floor) {
    const g = state.geo;
    // Scroll so the player lands on this floor: solve docY(p) ≈ floor top + a bit.
    const want = floor.offsetTop + 40;
    const p = (want - g.top) / (g.bottom - g.top);
    const target = Math.max(0, Math.min(g.maxScroll, p * g.maxScroll));
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function buildTicks() {
    $$('.progress-tick').forEach((t) => t.remove());
    const g = state.geo;
    g.floors.forEach(({ el }) => {
      const want = el.offsetTop + 40;
      const p = Math.max(0, Math.min(1, (want - g.top) / (g.bottom - g.top)));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'progress-tick' + (state.visited.has(el.id) ? ' on' : '');
      b.dataset.target = el.id;
      b.style.left = `${(p * 100).toFixed(2)}%`;
      b.setAttribute('aria-label', `Ke level ${el.dataset.level} ${el.dataset.name}`);
      b.title = `${el.dataset.level} · ${el.dataset.name}`;
      b.addEventListener('click', () => jumpTo(el));
      progressTrack.appendChild(b);
    });
  }

  const mapDialog = $('#mapDialog');
  const mapList = $('#mapList');
  $('#mapBtn').addEventListener('click', () => {
    mapList.innerHTML = '';
    floors.forEach((f) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      if (f === state.active) b.setAttribute('aria-current', 'true');
      b.innerHTML = `<span class="lv">${f.dataset.level}</span><span class="nm">${f.dataset.name}<small>${f.dataset.place || ''}</small></span><span class="st">${state.visited.has(f.id) ? '✔ CLEAR' : ''}</span>`;
      b.addEventListener('click', () => { mapDialog.close(); jumpTo(f); });
      li.appendChild(b);
      mapList.appendChild(li);
    });
    mapDialog.showModal();
  });

  // Internal anchor links: land the player on the target floor.
  $$('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute('href').slice(1);
    const target = floors.find((f) => f.id === id);
    if (!target) return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      jumpTo(target);
      history.replaceState(null, '', '#' + id);
    });
  });

  /* ------------------------------------------------------------------ */
  /* Dialogs: projects & certificates                                    */
  /* ------------------------------------------------------------------ */
  const PROJECTS = {
    'jastru': {
      title: 'Jastru.ID', sub: 'PT Indobuzz · 2025', image: 'assets/projects/jastru.png',
      description: 'Berperan sebagai UI/UX Designer, Frontend Developer, dan Quality Assurance dalam pengembangan aplikasi Jastru.ID bersama PT Indobuzz. Bertanggung jawab dalam merancang antarmuka dan pengalaman pengguna, mengimplementasikan desain ke dalam frontend, serta melakukan pengujian fitur untuk memastikan sistem berjalan sesuai dengan kebutuhan dan rancangan yang telah ditentukan.',
      role: ['UI/UX Designer', 'Frontend Developer', 'Quality Assurance'],
      tech: [], featuresLabel: 'FOCUS AREAS',
      features: ['UI/UX Design', 'Frontend Development', 'Functional Testing', 'Quality Assurance', 'Problem Solving'],
    },
    'bengkel-one': {
      title: 'Bengkel.One', sub: 'PT Teknologi Mudah Terhubung', image: 'assets/projects/bengkel.one.png',
      description: 'Web-based workshop information system used to support vehicle registration, service management, sparepart inventory, service monitoring, payment recording, and receipt management.',
      role: ['Full Stack Developer'], tech: [], featuresLabel: 'FOCUS AREAS',
      features: ['Frontend', 'Backend', 'Database Integration'],
    },
    'infaq': {
      title: 'Infaq Niaga', sub: 'PT Teknologi Mudah Terhubung', image: 'assets/projects/infaq.png',
      description: 'Berperan sebagai Frontend Developer dalam pengembangan sistem Infaq Niaga. Bertanggung jawab dalam pembuatan tampilan (UI) sistem, mengimplementasikan desain ke dalam antarmuka yang sesuai dengan kebutuhan dan alur yang telah ditentukan.',
      role: ['Frontend Developer'], tech: [], featuresLabel: 'FOCUS AREAS',
      features: ['Frontend Development', 'UI Implementation'],
    },
    'kas-bengkel': {
      title: 'Kas Bengkel', sub: 'PT Teknologi Mudah Terhubung', image: 'assets/projects/kas bb.png',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem Kas Bengkel. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'], tech: [], featuresLabel: 'FOCUS AREAS',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
    },
    'phri': {
      title: 'PHRI Subang', sub: 'PT Teknologi Mudah Terhubung', image: 'assets/projects/phri.png',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem PHRI Subang. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'], tech: [], featuresLabel: 'FOCUS AREAS',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
    },
    'khimiya': {
      title: 'Khimiya', sub: 'Personal Project', image: 'assets/projects/khimiya.png',
      description: 'Merupakan projek pribadi yang dirancang untuk mengelola produk dan keuangan warung milik orang tua. Sistem ini dibuat untuk membantu pencatatan produk serta pengelolaan keuangan usaha agar lebih terstruktur.',
      role: ['Full Stack Developer'], tech: [], featuresLabel: 'FEATURES',
      features: ['Product Management', 'Financial Management'],
    },
  };
  const CERTS = {
    'mos-excel': { title: 'Microsoft Office Specialist (MOS) Excel', sub: 'Achievement unlocked · 2023', image: 'assets/img/excel.jpeg' },
    'data-analyst': { title: 'Associate Data Analyst Certification', sub: 'Achievement unlocked · 2026', image: 'assets/img/data-analyst.jpg' },
    'toeic': { title: 'Test of English for International Communication (TOEIC)', sub: 'Achievement unlocked · 2026', image: 'assets/img/toeic.png' },
  };

  const detailDialog = $('#detailDialog');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tagList = (arr) => `<ul class="tags">${arr.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const imgBlock = (src, alt) => `<div class="dlg-img"><img src="${esc(encodeURI(src))}" alt="${esc(alt)}" onerror="this.parentElement.outerHTML='<p class=&quot;dlg-sub&quot;>[ gambar belum tersedia ]</p>'"></div>`;

  function openDetail(title, html) {
    $('#detailTitle').textContent = title;
    $('#detailBody').innerHTML = html;
    detailDialog.showModal();
  }

  $$('.frame[data-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = PROJECTS[btn.dataset.project];
      if (!d) return;
      openDetail(d.title,
        imgBlock(d.image, 'Tampilan project ' + d.title) +
        `<p class="dlg-sub">${esc(d.sub)}</p>` +
        `<p>${esc(d.description)}</p>` +
        `<div><h3>ROLE</h3>${tagList(d.role)}</div>` +
        (d.tech.length ? `<div><h3>TECHNOLOGY</h3>${tagList(d.tech)}</div>` : '') +
        `<div><h3>${esc(d.featuresLabel)}</h3>${tagList(d.features)}</div>`);
    });
  });

  $$('[data-cert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = CERTS[btn.dataset.cert];
      if (!d) return;
      openDetail(d.title, `<p class="dlg-sub">${esc(d.sub)}</p>` + imgBlock(d.image, 'Sertifikat ' + d.title));
    });
  });

  $$('.dlg').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
  });

  /* ------------------------------------------------------------------ */
  /* Project filter                                                      */
  /* ------------------------------------------------------------------ */
  const tabs = $$('.tabs [data-filter]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      const f = tab.dataset.filter;
      $$('#gallery .frame').forEach((fr) => {
        fr.hidden = f !== 'all' && !fr.dataset.categories.split(' ').includes(f);
      });
      measure();
    });
  });

  /* ------------------------------------------------------------------ */
  /* Composer → WhatsApp / Email                                         */
  /* ------------------------------------------------------------------ */
  const composer = $('#composer');
  composer.addEventListener('submit', (e) => {
    e.preventDefault();
    const via = e.submitter ? e.submitter.value : 'wa';
    const name = composer.elements.name.value.trim();
    const msg = composer.elements.message.value.trim();
    if (!msg) { composer.elements.message.focus(); return; }
    const text = (name ? `Halo Mikal, saya ${name}.\n\n` : '') + msg;
    const url = via === 'mail'
      ? `mailto:mikalraya01@gmail.com?subject=${encodeURIComponent('Halo dari portfolio' + (name ? ' — ' + name : ''))}&body=${encodeURIComponent(text)}`
      : `https://wa.me/6289512413003?text=${encodeURIComponent(text)}`;
    markGoal('contact');
    window.open(url, via === 'mail' ? '_self' : '_blank', 'noopener');
  });

  /* ------------------------------------------------------------------ */
  /* Boombox                                                             */
  /* ------------------------------------------------------------------ */
  const bgm = $('#bgm');
  const boombox = $('#boombox');
  boombox.addEventListener('click', () => {
    if (bgm.paused) {
      bgm.volume = 0.5;
      bgm.play().then(() => {
        boombox.setAttribute('aria-pressed', 'true');
        boombox.setAttribute('aria-label', 'Hentikan musik');
      }).catch(() => say('Kasetnya belum ada… 📼', 2600));
    } else {
      bgm.pause();
      boombox.setAttribute('aria-pressed', 'false');
      boombox.setAttribute('aria-label', 'Putar musik');
    }
  });

  /* ------------------------------------------------------------------ */
  /* Confetti on the final floor                                         */
  /* ------------------------------------------------------------------ */
  let confettiOn = false;
  function startConfetti() {
    if (confettiOn || reduceMotion) return;
    confettiOn = true;
    const box = $('#confetti');
    const colors = ['#e5484d', '#5bd16b', '#7fd6ff', '#ffd447', '#c27cff', '#ff9f43'];
    for (let i = 0; i < 42; i++) {
      const s = document.createElement('span');
      s.style.left = Math.random() * 100 + '%';
      s.style.background = colors[i % colors.length];
      s.style.animationDuration = 4 + Math.random() * 5 + 's';
      s.style.animationDelay = -Math.random() * 8 + 's';
      box.appendChild(s);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  // Party bunting in the trophy room
  $$('.bunting').forEach((b) => {
    const colors = ['#e5484d', '#ffd447', '#5bd16b', '#7fd6ff', '#c27cff'];
    for (let i = 0; i < 28; i++) {
      const flag = document.createElement('i');
      flag.style.background = colors[i % colors.length];
      b.appendChild(flag);
    }
  });

  /* ------------------------------------------------------------------ */
  /* Living room: wall clock + window sky follow the visitor's real time */
  /* ------------------------------------------------------------------ */
  const wallClock = $('#wallClock');
  const skyWindow = $('#skyWindow');
  function skyFor(d) {
    const t = d.getHours() + d.getMinutes() / 60;
    if (t >= 5 && t < 10) return 'morning';     // pagi
    if (t >= 10 && t < 15) return 'day';        // siang
    if (t >= 15 && t < 18.5) return 'dusk';     // sore / senja
    return 'night';                             // malam
  }
  function tickTime() {
    const d = new Date();
    const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    if (wallClock) {
      wallClock.style.setProperty('--s', s * 6 + 'deg');
      wallClock.style.setProperty('--m', m * 6 + 'deg');
      wallClock.style.setProperty('--h', h * 30 + 'deg');
    }
    if (skyWindow) {
      const sky = skyFor(d);
      if (skyWindow.dataset.sky !== sky) skyWindow.dataset.sky = sky;
    }
  }
  tickTime();
  setInterval(tickTime, 1000);

  setPose('front');
  player.classList.add('is-idle');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe($('#tower'));
  measure();

  // Deep link (#projects etc.) → land the player there.
  const hashFloor = floors.find((f) => '#' + f.id === location.hash);
  if (hashFloor && hashFloor.id !== 'start') setTimeout(() => jumpTo(hashFloor), 60);
  state.lastBubbleFloor = null;
  setTimeout(() => { if (state.active) { state.lastBubbleFloor = state.active; say(state.active.dataset.bubble, 4000, state.active.dataset.place); } }, 700);
})();
