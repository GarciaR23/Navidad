(() => {
  'use strict';

  const STORAGE_KEY = 'mision_navidad_v4';
  const CFG = window.NAVIDAD_CONFIG || {};

  const DEFAULT_STATE = {
    scene: 'cover',
    storyBeat: 0,
    currentGame: 1,
    gameSolved: { 1: false, 2: false, 3: false },
    keyUnlocked: false,
    letterSent: false,
    draft: {
      senderName: '',
      age: '',
      city: '',
      behavior: 'Excelente',
      wishes: [],
      freeText: '',
      extraMessage: '',
    },
  };

  let state = loadState();
  let audioCtx = null;

  // Referencias DOM
  const scenes = {
    cover: document.getElementById('scene-cover'),
    story: document.getElementById('scene-story'),
    games: document.getElementById('scene-games'),
    key: document.getElementById('scene-key'),
    letter: document.getElementById('scene-letter'),
  };

  const coverVnStage = document.getElementById('cover-vn-stage');
  const coverVnText = document.getElementById('cover-vn-text');
  const coverVnAdvance = document.getElementById('cover-vn-advance');
  const coverVnActions = document.getElementById('cover-vn-actions');

  // Portada e historia
  const btnStart = document.getElementById('btn-start');
  const chapterTransitionCurtain = document.getElementById('chapter-transition-curtain');
  const chapterIntroOverlay = document.getElementById('chapter-intro-overlay');
  const chapterIntroEyebrow = document.getElementById('chapter-intro-eyebrow');
  const chapterIntroTitle = document.getElementById('chapter-intro-title');
  const chapterIntroImg = document.getElementById('chapter-intro-img');
  const btnStoryNext = document.getElementById('btn-story-next');
  const gameCountdownOverlay = document.getElementById('game-countdown-overlay');
  const gameCountdownNum = document.getElementById('game-countdown-num');
  const storyVnStage = document.getElementById('story-vn-stage');
  const storyVnImg = document.getElementById('story-vn-img');
  const storyVnNameplate = document.getElementById('story-vn-nameplate');
  const storyVnText = document.getElementById('story-vn-text');
  const storyVnAdvance = document.getElementById('story-vn-advance');
  const storyVnActions = document.getElementById('story-vn-actions');

  // Mini juegos
  const gamePanels = {
    1: document.getElementById('game-1'),
    2: document.getElementById('game-2'),
    3: document.getElementById('game-3'),
  };
  const gameProgressText = document.getElementById('game-progress-text');
  const gameStepDots = Array.from(document.querySelectorAll('.game-step'));
  const gameFeedback = document.getElementById('game-feedback');
  const gameNextArea = document.getElementById('game-next-area');
  const btnNextGame = document.getElementById('btn-next-game');
  const gameGuideOverlay = document.getElementById('game-guide-overlay');
  const gameGuideImg = document.getElementById('game-guide-img');
  const gameGuideNameplate = document.getElementById('game-guide-nameplate');
  const gameGuideText = document.getElementById('game-guide-text');
  const vnAdvanceIndicator = document.getElementById('vn-advance-indicator');
  const gameWinModal = document.getElementById('game-win-modal');
  const winModalImg = document.getElementById('win-modal-img');
  const winModalKey = document.getElementById('win-modal-key');
  const winModalKeyBadge = document.getElementById('win-modal-key-badge');
  const winModalTitle = document.getElementById('win-modal-title');
  const winModalMsg = document.getElementById('win-modal-msg');
  const btnWinContinue = document.getElementById('btn-win-continue');

  // Llave
  const keyStageFind = document.getElementById('key-stage-find');
  const keyStageUnlocked = document.getElementById('key-stage-unlocked');
  const goldenKeyBtn = document.getElementById('golden-key-btn');
  const chestStage = document.getElementById('chest-stage');
  const chestInstruction = document.getElementById('chest-instruction');
  const chestTapCta = document.getElementById('chest-tap-cta');
  const chestVideoOverlay = document.getElementById('chest-video-overlay');
  const chestVideoPlayer = document.getElementById('chest-video-player');
  const chestVideoProgressFill = document.getElementById('chest-video-progress-fill');
  const chestWhiteCurtain = document.getElementById('chest-white-curtain');
  const chestKeys = [
    document.getElementById('chest-key-1'),
    document.getElementById('chest-key-2'),
    document.getElementById('chest-key-3'),
  ];
  const chestLocks = [
    document.getElementById('chest-lock-1'),
    document.getElementById('chest-lock-2'),
    document.getElementById('chest-lock-3'),
  ];
  const btnOpenLetter = document.getElementById('btn-open-letter');

  // Carta
  const letterGuideOverlay = document.getElementById('letter-guide-overlay');
  const letterVnStage = document.getElementById('letter-vn-stage');
  const letterVnText = document.getElementById('letter-vn-text');
  const letterVnAdvance = document.getElementById('letter-vn-advance');
  const letterVnActions = document.getElementById('letter-vn-actions');
  const btnLetterGuideStart = document.getElementById('btn-letter-guide-start');
  const letterForm = document.getElementById('letter-form');
  const letterSuccess = document.getElementById('letter-success');
  const inputName = document.getElementById('input-name');
  const inputAge = document.getElementById('input-age');
  const inputCity = document.getElementById('input-city');
  const behaviorRadios = Array.from(document.querySelectorAll('input[name="behavior"]'));
  const inputWish = document.getElementById('input-wish');
  const inputWishLink = document.getElementById('input-wish-link');
  const inputWishImage = document.getElementById('input-wish-image');
  const wishImgPreviewWrap = document.getElementById('wish-img-preview-wrap');
  const wishImgPreview = document.getElementById('wish-img-preview');
  const btnClearWishImg = document.getElementById('btn-clear-wish-img');
  const btnAddWish = document.getElementById('btn-add-wish');
  const wishesList = document.getElementById('wishes-list');
  const inputExtra = document.getElementById('input-extra');
  const inputConsent = document.getElementById('input-consent');
  const inputHoney = document.getElementById('input-honey');
  const letterError = document.getElementById('letter-error');
  const btnSendLetter = document.getElementById('btn-send-letter');
  const btnThanksFinale = document.getElementById('btn-thanks-finale');
  const btnEditAnother = document.getElementById('btn-edit-another');
  const finaleDanceOverlay = document.getElementById('finale-dance-overlay');
  const finaleDancePlayer = document.getElementById('finale-dance-player');
  const letterDesignRef = document.getElementById('letter-design-ref');

  // -----------------------------
  // Persistencia local
  // -----------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        scene: 'cover',
        storyBeat: 0,
        currentGame: 1,
        keyUnlocked: false,
        gameSolved: structuredClone(DEFAULT_STATE.gameSolved),
        draft: { ...DEFAULT_STATE.draft, ...(parsed.draft || {}) },
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  // -----------------------------
  // Personalización y config pública
  // -----------------------------
  function applyPersonalization() {
    document.querySelectorAll('[data-cfg]').forEach((el) => {
      const key = el.getAttribute('data-cfg');
      if (key && CFG[key]) {
        el.textContent = CFG[key];
      }
    });

    if (
      CFG.disenoCartaReferencia &&
      CFG.disenoCartaReferencia !== '[DESCRIPCIÓN O ARCHIVO DEL DISEÑO]'
    ) {
      letterDesignRef.textContent = `Diseño personalizado: ${CFG.disenoCartaReferencia}`;
      letterDesignRef.hidden = false;
    }
  }

  // -----------------------------
  // Audio (se inicia automáticamente tras el primer toque/clic)
  // -----------------------------
  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(freq, duration = 0.2, delay = 0, volume = 0.08, type = 'sine') {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const campanaAudio = new Audio('sonidos/Campana.mp3');
  campanaAudio.volume = 0.55;

  function playCampana() {
    try {
      campanaAudio.currentTime = 0;
      campanaAudio.play().catch(() => {});
    } catch {
      // Fallback silencioso
    }
  }

  function playSfx(kind) {
    if (kind === 'advance') {
      playNote(523.25, 0.16, 0, 0.06);
      playNote(659.25, 0.22, 0.08, 0.06);
    } else if (kind === 'catch') {
      playNote(659.25, 0.12, 0, 0.06);
      playNote(880, 0.16, 0.06, 0.06);
    } else if (kind === 'success') {
      playCampana();
      playNote(523.25, 0.18, 0, 0.07);
      playNote(659.25, 0.18, 0.1, 0.07);
      playNote(783.99, 0.32, 0.2, 0.08);
    } else if (kind === 'error') {
      playNote(280, 0.18, 0, 0.05, 'triangle');
      playNote(230, 0.22, 0.12, 0.05, 'triangle');
    } else if (kind === 'unlock') {
      playCampana();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playNote(f, 0.3, idx * 0.09, 0.07);
      });
    }
  }

  const bgMusic = CFG.musicaUrl ? new Audio(encodeURI(CFG.musicaUrl)) : null;
  if (bgMusic) {
    bgMusic.loop = true;
    bgMusic.volume = 0.28;
  }
  let bgMusicPausedForVideo = false;

  function startMusicOnce() {
    if (!bgMusic || bgMusicPausedForVideo) return;
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    }
  }

  function pauseBgMusicForVideo() {
    bgMusicPausedForVideo = true;
    if (bgMusic && !bgMusic.paused) {
      bgMusic.pause();
    }
  }

  function resumeBgMusicAfterVideo() {
    bgMusicPausedForVideo = false;
    if (bgMusic && bgMusic.paused) {
      bgMusic.play().catch(() => {});
    }
  }

  document.addEventListener('pointerdown', startMusicOnce, { passive: true });
  document.addEventListener('keydown', startMusicOnce, { passive: true });

  // -----------------------------
  // Portada: Diálogo de bienvenida estilo novela visual con Lumi
  // -----------------------------
  const COVER_VN_SPEED_MS = 15;
  let coverVnLineIndex = 0;
  let coverVnIsTyping = false;
  let coverVnTimer = null;
  let coverVnLines = [];

  function getCoverVnLines() {
    const ella = CFG.nombreElla || 'Dianita';
    return [
      `¡Hola, ${ella}! Soy Lumi. Qué alegría tenerte por aquí.`,
      'Alguien preparó este pequeño rincón navideño con mucho cariño para sorprenderte hoy.',
      'Te esperan unos retos divertidos y una sorpresa muy especial al final… ¿Lista para empezar?',
    ];
  }

  function finishCoverVnLine() {
    if (coverVnTimer) {
      clearInterval(coverVnTimer);
      coverVnTimer = null;
    }
    coverVnIsTyping = false;
    if (coverVnText) {
      coverVnText.classList.remove('tutorial-text--typing');
      coverVnText.textContent = coverVnLines[coverVnLineIndex] || '';
    }
    const isLast = coverVnLineIndex >= coverVnLines.length - 1;
    if (coverVnAdvance) coverVnAdvance.hidden = isLast;
    if (coverVnActions) coverVnActions.hidden = !isLast;
  }

  function startCoverVnTypewriter(text) {
    if (coverVnTimer) clearInterval(coverVnTimer);
    coverVnIsTyping = true;
    if (coverVnAdvance) coverVnAdvance.hidden = true;
    if (coverVnActions) coverVnActions.hidden = true;
    if (coverVnText) {
      coverVnText.textContent = '';
      coverVnText.classList.add('tutorial-text--typing');
    }

    let charIdx = 0;
    coverVnTimer = setInterval(() => {
      charIdx += 1;
      if (coverVnText) {
        coverVnText.textContent = text.slice(0, charIdx);
      }
      if (charIdx >= text.length) {
        finishCoverVnLine();
      }
    }, COVER_VN_SPEED_MS);
  }

  function renderCoverVn() {
    coverVnLines = getCoverVnLines();
    coverVnLineIndex = 0;
    startCoverVnTypewriter(coverVnLines[0]);
  }

  function handleCoverVnInteraction(e) {
    if (e && e.target && e.target.closest('button')) return;
    if (coverVnIsTyping) {
      finishCoverVnLine();
      return;
    }
    if (coverVnLineIndex < coverVnLines.length - 1) {
      coverVnLineIndex += 1;
      playSfx('advance');
      startCoverVnTypewriter(coverVnLines[coverVnLineIndex]);
    }
  }

  if (coverVnStage) {
    coverVnStage.addEventListener('click', handleCoverVnInteraction);
    coverVnStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCoverVnInteraction();
      }
    });
  }

  function spawnSparkles(x, y) {
    const symbols = ['✨', '❄️', '🌸', '💫'];
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('span');
      el.className = 'sparkle-burst';
      el.textContent = symbols[i % symbols.length];
      const angle = (Math.PI * 2 * i) / 6;
      const dist = 34 + Math.random() * 28;
      el.style.left = `${x - 10}px`;
      el.style.top = `${y - 10}px`;
      el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--dy', `${Math.sin(angle) * dist - 18}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }
  }

  [scenes.cover, scenes.story].forEach((sc) => {
    if (!sc) return;
    sc.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, video, a, input')) return;
      startMusicOnce();
      spawnSparkles(e.clientX, e.clientY);
    });
  });

  // -----------------------------
  // Navegación entre escenas
  // -----------------------------
  let initialPreviewApplied = false;

  function renderScene() {
    if (!initialPreviewApplied) {
      initialPreviewApplied = true;
      const previewParam = new URLSearchParams(window.location.search).get('preview');
      if (previewParam) {
        if (previewParam === 'cap1' || previewParam === 'cap2' || previewParam === 'cap3') {
          const chNum = Number(previewParam.replace('cap', ''));
          state.currentGame = chNum;
          state.storyBeat = 0;
          state.gameSolved[chNum] = false;
          state.scene = 'story';
          setTimeout(() => playChapterIntro(chNum, () => goToScene('story')), 0);
        } else if (previewParam === 'game1' || previewParam === 'game2' || previewParam === 'game3') {
          const gNum = Number(previewParam.replace('game', ''));
          state.scene = 'games';
          state.currentGame = gNum;
          state.gameSolved[gNum] = false;
        } else if (scenes[previewParam]) {
          state.scene = previewParam;
        }
      }
    }
    const activeScene = scenes[state.scene] ? state.scene : 'cover';

    Object.entries(scenes).forEach(([key, el]) => {
      if (el) el.hidden = key !== activeScene && !(activeScene === 'story' && key === 'games');
    });

    if (activeScene === 'cover') renderCoverVn();
    if (activeScene === 'story') {
      prepareGameBackdrop(state.currentGame || 1);
      renderStory();
    } else {
      document.documentElement.removeAttribute('data-story-theme');
    }
    if (activeScene === 'games') renderGames();
    if (activeScene === 'key') renderKeyScene();
    if (activeScene === 'letter') renderLetterScene();
  }

  function goToScene(name) {
    state.scene = name;
    saveState();
    renderScene();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // -----------------------------
  // Escena 2: Historia por Capítulos (1: Rosita, 2: Chopper, 3: Grinch)
  // -----------------------------
  let storyVnIsTyping = false;
  let storyVnTimer = null;

  function getChapterData(chapterNum) {
    const ella = CFG.nombreElla || 'Dianita';
    const chapters = {
      1: {
        eyebrow: 'Capítulo 1',
        title: '¡La llave mágica desapareció!',
        guideName: 'Rosita Fresita',
        img: 'imagenes/Personajes/Rosita.png',
        beats: [
          `¡Holiii, ${ella}! Soy Rosita Fresita. Entre galletas y aroma a fresas, Santa dejó su buzón dorado esperando por ti…`,
          '¡Uy! Algo congeló el camino… Desliza la barra, guía la bolita y descubre qué se esconde detrás de los 12 bloques.',
        ],
      },
      2: {
        eyebrow: 'Capítulo 2',
        title: 'El gusanito hambriento',
        guideName: 'Chopper',
        img: 'imagenes/Personajes/Chooper.png',
        beats: [
          `¡Hola, ${ella}! Soy Chopper y te voy a ayudar a seguir buscando la llave dorada.`,
          '¡Alguien dejó manzanas por el camino! Guía al gusanito con tu dedo o con las flechas y ayúdalo a comer 10. ¡Pero cuidado con lo que se cruza!',
        ],
      },
      3: {
        eyebrow: 'Capítulo 3',
        title: 'Las 7 travesuras',
        guideName: 'El Grinch',
        img: 'imagenes/Personajes/Grinch.png',
        beats: [
          'Jajaja… soy El Grinch. ¿Todavía buscan la llave dorada? La escondí detrás de mi último reto.',
          'Hice 7 travesuras en esta escena navideña. Compara las dos imágenes y toca las 7 diferencias en la imagen B… ¡si es que puedes!',
        ],
      },
    };
    return chapters[chapterNum] || chapters[1];
  }

  function finishStoryVnLine() {
    if (storyVnTimer) {
      clearInterval(storyVnTimer);
      storyVnTimer = null;
    }
    storyVnIsTyping = false;
    const chapter = getChapterData(state.currentGame || 1);
    const text = chapter.beats[state.storyBeat] || chapter.beats[0];
    if (storyVnText) {
      storyVnText.classList.remove('tutorial-text--typing');
      storyVnText.textContent = text;
    }
    const isLast = state.storyBeat >= chapter.beats.length - 1;
    if (storyVnAdvance) storyVnAdvance.hidden = isLast;
    if (storyVnActions) storyVnActions.hidden = !isLast;
  }

  function renderStory() {
    const chapter = getChapterData(state.currentGame || 1);
    if (state.storyBeat < 0 || state.storyBeat >= chapter.beats.length) {
      state.storyBeat = 0;
    }
    const text = chapter.beats[state.storyBeat];

    if (storyVnImg) {
      storyVnImg.src = chapter.img;
      storyVnImg.alt = chapter.guideName;
    }
    if (storyVnNameplate) {
      storyVnNameplate.textContent = chapter.guideName;
    }

    if (storyVnTimer) clearInterval(storyVnTimer);
    storyVnIsTyping = true;
    if (storyVnAdvance) storyVnAdvance.hidden = true;
    if (storyVnActions) storyVnActions.hidden = true;
    if (storyVnText) {
      storyVnText.textContent = '';
      storyVnText.classList.add('tutorial-text--typing');
    }

    let charIdx = 0;
    storyVnTimer = setInterval(() => {
      charIdx += 1;
      if (storyVnText) {
        storyVnText.textContent = text.slice(0, charIdx);
      }
      if (charIdx >= text.length) {
        finishStoryVnLine();
      }
    }, COVER_VN_SPEED_MS);
  }

  function handleStoryVnInteraction(e) {
    if (e && e.target && e.target.closest('button')) return;
    if (storyVnIsTyping) {
      finishStoryVnLine();
      return;
    }
    const chapter = getChapterData(state.currentGame || 1);
    if (state.storyBeat < chapter.beats.length - 1) {
      state.storyBeat += 1;
      saveState();
      playSfx('advance');
      renderStory();
    }
  }

  if (storyVnStage) {
    storyVnStage.addEventListener('click', handleStoryVnInteraction);
    storyVnStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStoryVnInteraction();
      }
    });
  }

  let chapterIntroRunning = false;

  function playChapterIntro(chapterNum, onDone) {
    if (!chapterIntroOverlay) {
      onDone();
      return;
    }
    if (chapterIntroRunning) return;
    chapterIntroRunning = true;

    const chapter = getChapterData(chapterNum);
    if (chapterIntroEyebrow) chapterIntroEyebrow.textContent = chapter.eyebrow;
    if (chapterIntroTitle) chapterIntroTitle.textContent = chapter.title;
    if (chapterIntroImg) {
      chapterIntroImg.src = chapter.img;
      chapterIntroImg.alt = chapter.guideName;
    }

    chapterIntroOverlay.classList.remove('chapter-intro-overlay--out');
    chapterIntroOverlay.hidden = false;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onDone();
      chapterIntroOverlay.classList.add('chapter-intro-overlay--out');
      setTimeout(() => {
        chapterIntroOverlay.hidden = true;
        chapterIntroOverlay.classList.remove('chapter-intro-overlay--out');
        chapterIntroRunning = false;
      }, 350);
    };

    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        document.removeEventListener('keydown', onKey);
        finish();
      }
    };

    document.addEventListener('keydown', onKey);
    chapterIntroOverlay.addEventListener(
      'click',
      () => {
        document.removeEventListener('keydown', onKey);
        finish();
      },
      { once: true }
    );
  }

  btnStart.addEventListener('click', () => {
    startMusicOnce();
    playSfx('unlock');
    state.currentGame = 1;
    state.storyBeat = 0;
    playChapterIntro(1, () => {
      goToScene('story');
    });
  });

  let waitingStartCountdown = false;

  function playGameStartCountdown(onDone) {
    if (!gameCountdownOverlay || !gameCountdownNum) {
      onDone();
      return;
    }
    const steps = ['3', '2', '1', '¡Ya!'];
    let idx = 0;
    gameCountdownOverlay.hidden = false;

    const showStep = () => {
      const val = steps[idx];
      gameCountdownNum.textContent = val;
      gameCountdownNum.classList.remove('game-countdown-num--pop');
      void gameCountdownNum.offsetWidth;
      gameCountdownNum.classList.add('game-countdown-num--pop');

      if (val === '¡Ya!') {
        playNote(880, 0.22, 0, 0.08);
      } else {
        playNote(523.25, 0.14, 0, 0.06);
      }

      idx += 1;
      if (idx < steps.length) {
        setTimeout(showStep, 680);
      } else {
        setTimeout(() => {
          gameCountdownOverlay.hidden = true;
          onDone();
        }, 580);
      }
    };

    showStep();
  }

  btnStoryNext.addEventListener('click', () => {
    startMusicOnce();
    playSfx('advance');
    const g = state.currentGame || 1;
    gameGuideDismissed[g] = true;
    waitingStartCountdown = true;
    goToScene('games');
    playGameStartCountdown(() => {
      waitingStartCountdown = false;
      if (state.scene === 'games' && state.currentGame === 1) {
        startCatchGame();
      } else if (state.scene === 'games' && state.currentGame === 2) {
        startSnakeGame();
      }
    });
  });

  // -----------------------------
  // Escena 3: Tres mini juegos interactivos
  // -----------------------------
  function showGameFeedback(message, type) {
    gameFeedback.textContent = message;
    gameFeedback.className = `game-feedback game-feedback--${type}`;
    gameFeedback.hidden = false;
  }

  let modalMode = 'win';
  let alertFocusEl = null;

  function completeGame(gameNum, successMsg) {
    state.gameSolved[gameNum] = true;
    saveState();
    playSfx('success');
    modalMode = 'win';

    const guide = GAME_GUIDES[gameNum] || GAME_GUIDES[1];
    if (gameWinModal) {
      if (winModalImg) {
        winModalImg.hidden = true;
      }
      if (winModalKey) {
        winModalKey.hidden = false;
        winModalKey.classList.remove('win-modal-key--anim');
        void winModalKey.offsetWidth;
        winModalKey.classList.add('win-modal-key--anim');
      }
      if (winModalKeyBadge) {
        winModalKeyBadge.textContent = `Llave ${gameNum} de 3`;
        winModalKeyBadge.hidden = false;
      }
      if (winModalTitle) {
        winModalTitle.textContent = '¡Conseguiste una llave!';
      }
      if (winModalMsg) {
        winModalMsg.textContent = successMsg;
      }
      if (btnWinContinue) {
        const span = btnWinContinue.querySelector('span');
        if (span) span.textContent = 'Continuar';
      }
      gameWinModal.hidden = false;
      const rect = gameWinModal.getBoundingClientRect();
      spawnSparkles(rect.width / 2, rect.height / 2);
    } else {
      showGameFeedback(successMsg, 'success');
      gameNextArea.hidden = false;
    }
  }

  function showRetryModal(
    gameNum,
    title = '¡Sigue intentando!',
    msg = 'No pasa nada, inténtalo una vez más.'
  ) {
    modalMode = 'retry';
    const guide = GAME_GUIDES[gameNum] || GAME_GUIDES[1];
    if (gameWinModal) {
      if (winModalKey) {
        winModalKey.hidden = true;
      }
      if (winModalKeyBadge) {
        winModalKeyBadge.hidden = true;
      }
      if (winModalImg) {
        winModalImg.hidden = false;
        winModalImg.src = guide.img;
        winModalImg.alt = guide.name;
      }
      if (winModalTitle) {
        winModalTitle.textContent = title;
      }
      if (winModalMsg) {
        winModalMsg.textContent = msg;
      }
      if (btnWinContinue) {
        const span = btnWinContinue.querySelector('span');
        if (span) span.textContent = 'Reintentar';
      }
      gameWinModal.hidden = false;
    }
  }

  const TYPEWRITER_SPEED_MS = 28;

  const GAME_GUIDES = {
    1: {
      name: 'Rosita Fresita',
      img: 'imagenes/Personajes/Rosita.png',
      lines: [
        '¡Holiii, Dianita! Unos bloques de hielo navideño bloquearon el camino del taller.',
        'Desliza tu dedo para mover la barra mágica, hacer rebotar la bolita y derribar los 12 bloques.',
      ],
    },
    2: {
      name: 'Chopper',
      img: 'imagenes/Personajes/Chooper.png',
      lines: [
        '¡Nuestro gusanito navideño tiene muchísima hambre!',
        'Guíalo deslizando tu dedo o con las flechas para comer 10 manzanas sin chocar.',
      ],
    },
    3: {
      name: 'El Grinch',
      img: 'imagenes/Personajes/Grinch.png',
      lines: [
        'Jajaja… hice 7 travesuras escondidas en esta escena navideña.',
        'Compara las dos imágenes y toca las 7 diferencias en la imagen B… ¡si es que puedes!',
      ],
    },
  };

  let gameGuideDismissed = { 1: false, 2: false, 3: false };
  let vnLineIndex = 0;
  let vnIsTyping = false;
  let vnTimer = null;
  let vnCurrentLines = [];

  function finishCurrentVnLine() {
    if (vnTimer) {
      clearInterval(vnTimer);
      vnTimer = null;
    }
    vnIsTyping = false;
    if (gameGuideText) {
      gameGuideText.textContent = vnCurrentLines[vnLineIndex] || '';
    }
    if (vnAdvanceIndicator) vnAdvanceIndicator.hidden = false;
  }

  function startVnTypewriter(text) {
    if (vnTimer) clearInterval(vnTimer);
    vnIsTyping = true;
    if (vnAdvanceIndicator) vnAdvanceIndicator.hidden = true;
    if (gameGuideText) gameGuideText.textContent = '';

    let charIdx = 0;
    vnTimer = setInterval(() => {
      charIdx += 1;
      if (gameGuideText) {
        gameGuideText.textContent = text.slice(0, charIdx);
      }
      if (charIdx >= text.length) {
        finishCurrentVnLine();
      }
    }, TYPEWRITER_SPEED_MS);
  }

  function showGameGuideOverlay(gameNum) {
    if (!gameGuideOverlay || state.gameSolved[gameNum] || gameGuideDismissed[gameNum]) {
      if (gameGuideOverlay) gameGuideOverlay.hidden = true;
      return false;
    }
    const info = GAME_GUIDES[gameNum];
    if (!info) return false;

    if (gameGuideImg) {
      gameGuideImg.src = info.img;
      gameGuideImg.alt = info.name;
    }
    if (gameGuideNameplate) {
      gameGuideNameplate.textContent = info.name;
    }

    vnCurrentLines = info.lines.map((line) => line.replace('Dianita', CFG.nombreElla || 'Dianita'));
    vnLineIndex = 0;
    gameGuideOverlay.hidden = false;
    startVnTypewriter(vnCurrentLines[0]);
    return true;
  }

  function handleVnInteraction() {
    if (!gameGuideOverlay || gameGuideOverlay.hidden) return;

    if (vnIsTyping) {
      finishCurrentVnLine();
      return;
    }

    if (vnLineIndex < vnCurrentLines.length - 1) {
      vnLineIndex += 1;
      playSfx('advance');
      startVnTypewriter(vnCurrentLines[vnLineIndex]);
      return;
    }

    gameGuideOverlay.hidden = true;
    const g = state.currentGame;
    gameGuideDismissed[g] = true;
    playSfx('advance');
    if (g === 1) startCatchGame();
  }

  if (gameGuideOverlay) {
    gameGuideOverlay.addEventListener('click', handleVnInteraction);
    gameGuideOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleVnInteraction();
      }
    });
  }

  function playGameToChapterTransition(nextChapterNum) {
    if (!chapterTransitionCurtain) {
      playChapterIntro(nextChapterNum, () => goToScene('story'));
      return;
    }
    chapterTransitionCurtain.classList.remove('chapter-transition-curtain--out');
    chapterTransitionCurtain.hidden = false;

    setTimeout(() => {
      playChapterIntro(nextChapterNum, () => {
        goToScene('story');
      });
      chapterTransitionCurtain.classList.add('chapter-transition-curtain--out');
      setTimeout(() => {
        chapterTransitionCurtain.hidden = true;
        chapterTransitionCurtain.classList.remove('chapter-transition-curtain--out');
      }, 450);
    }, 420);
  }

  function advanceFromGames() {
    if (gameWinModal) gameWinModal.hidden = true;
    if (state.currentGame < 3) {
      playSfx('unlock');
      state.currentGame += 1;
      state.storyBeat = 0;
      saveState();
      playGameToChapterTransition(state.currentGame);
    } else {
      playSfx('advance');
      stopCatchGame();
      stopSnakeLoop();
      goToScene('key');
    }
  }

  function showLetterAlertModal(msg, focusEl = null, title = '¡Revisa tu carta!') {
    modalMode = 'alert';
    alertFocusEl = focusEl;
    if (gameWinModal) {
      if (winModalKey) winModalKey.hidden = true;
      if (winModalKeyBadge) winModalKeyBadge.hidden = true;
      if (winModalImg) {
        winModalImg.hidden = false;
        winModalImg.src = 'imagenes/Personajes/Terrifer.png';
        winModalImg.alt = 'Terrifier';
      }
      if (winModalTitle) {
        winModalTitle.textContent = title;
      }
      if (winModalMsg) {
        winModalMsg.textContent = msg;
      }
      if (btnWinContinue) {
        const span = btnWinContinue.querySelector('span');
        if (span) span.textContent = 'Entendido';
      }
      gameWinModal.hidden = false;
    }
  }

  if (btnWinContinue) {
    btnWinContinue.addEventListener('click', () => {
      if (modalMode === 'alert') {
        if (gameWinModal) gameWinModal.hidden = true;
        if (alertFocusEl && typeof alertFocusEl.focus === 'function') {
          alertFocusEl.focus();
        }
        alertFocusEl = null;
        return;
      }
      if (modalMode === 'retry') {
        if (gameWinModal) gameWinModal.hidden = true;
        gameFeedback.hidden = true;
        if (state.currentGame === 2) {
          startSnakeGame();
        } else {
          startCatchGame();
        }
        return;
      }
      advanceFromGames();
    });
  }

  function prepareGameBackdrop(g) {
    Object.entries(gamePanels).forEach(([num, panel]) => {
      panel.hidden = Number(num) !== g;
    });
    if (gameWinModal) gameWinModal.hidden = true;
    if (gameFeedback) gameFeedback.hidden = true;
    if (gameNextArea) gameNextArea.hidden = true;
    if (g === 1) {
      stopCatchGame();
      resetCatchState();
      drawCatchFrame();
    } else if (g === 2) {
      drawSnakeBoard();
    }
  }

  function renderGames() {
    const g = state.currentGame;
    if (gameWinModal) gameWinModal.hidden = true;
    if (gameProgressText) gameProgressText.textContent = `Reto ${g} de 3`;

    Object.entries(gamePanels).forEach(([num, panel]) => {
      panel.hidden = Number(num) !== g;
    });

    gameStepDots.forEach((dot) => {
      const stepNum = Number(dot.dataset.step);
      dot.classList.toggle('game-step--active', stepNum === g);
      dot.classList.toggle('game-step--done', Boolean(state.gameSolved[stepNum]));
    });

    gameFeedback.hidden = true;
    gameNextArea.hidden = !state.gameSolved[g];
    btnNextGame.textContent = g === 3 ? 'Seguir el brillo dorado' : 'Siguiente reto';

    if (state.gameSolved[g]) {
      showGameFeedback('¡Reto superado! Puedes avanzar al siguiente paso.', 'success');
    }

    const overlayShown = showGameGuideOverlay(g);

    if (g === 1) {
      if (overlayShown || waitingStartCountdown) {
        stopCatchGame();
        resetCatchState();
        drawCatchFrame();
      } else {
        startCatchGame();
      }
    } else {
      stopCatchGame();
    }

    if (g === 2) {
      if (overlayShown || waitingStartCountdown) {
        stopSnakeLoop();
        drawSnakeBoard();
      } else {
        startSnakeGame();
      }
    } else {
      stopSnakeLoop();
    }
  }

  btnNextGame.addEventListener('click', advanceFromGames);

  // =========================================================
  // JUEGO 1: ROMPEBLOQUES NAVIDEÑO (12 Bloques)
  // =========================================================
  const catchCanvas = document.getElementById('catch-canvas');
  const catchCtx = catchCanvas.getContext('2d');
  const catchScoreEl = document.getElementById('catch-score');
  const catchLivesEl = document.getElementById('catch-lives');

  let catchRaf = null;
  let catchGameOver = false;
  let bricksBroken = 0;
  let catchLives = 3;
  let paddleX = 125;
  const paddleW = 108;
  const paddleH = 16;
  let ball = { x: 180, y: 380, dx: 2.0, dy: -2.4, r: 9, launched: false };
  let bricks = [];
  let brickParticles = [];
  let catchKeys = { left: false, right: false };

  const BRICK_COLORS = ['#FF7EB3', '#FFD166', '#4CD995'];

  function renderCatchLives() {
    if (!catchLivesEl) return;
    catchLivesEl.textContent = '❤️'.repeat(Math.max(0, catchLives)) + '🖤'.repeat(Math.max(0, 3 - catchLives));
  }

  function buildBricks() {
    bricks = [];
    const cols = 4;
    const rows = 3;
    const pad = 10;
    const bw = (catchCanvas.width - pad * (cols + 1)) / cols;
    const bh = 28;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: pad + c * (bw + pad),
          y: 26 + r * (bh + 10),
          w: bw,
          h: bh,
          color: BRICK_COLORS[r % BRICK_COLORS.length],
          alive: true,
        });
      }
    }
  }

  function resetCatchState() {
    bricksBroken = 0;
    catchLives = 3;
    catchGameOver = false;
    catchScoreEl.textContent = '0';
    renderCatchLives();
    paddleX = (catchCanvas.width - paddleW) / 2;
    ball = {
      x: paddleX + paddleW / 2,
      y: catchCanvas.height - 48,
      dx: (Math.random() < 0.5 ? -1 : 1) * 2.0,
      dy: -2.4,
      r: 9,
      launched: true,
    };
    brickParticles = [];
    buildBricks();
  }

  function startCatchGame() {
    stopCatchGame();
    if (state.gameSolved[1]) {
      catchScoreEl.textContent = '12';
      drawCatchFrame();
      return;
    }
    resetCatchState();
    const loop = () => {
      if (catchGameOver) return;
      updateCatchGame();
      drawCatchFrame();
      if (!catchGameOver && !state.gameSolved[1] && state.scene === 'games' && state.currentGame === 1) {
        catchRaf = requestAnimationFrame(loop);
      }
    };
    catchRaf = requestAnimationFrame(loop);
  }

  function stopCatchGame() {
    if (catchRaf) {
      cancelAnimationFrame(catchRaf);
      catchRaf = null;
    }
  }

  function spawnBrickBurst(cx, cy, color) {
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8;
      brickParticles.push({
        x: cx,
        y: cy,
        dx: Math.cos(ang) * (1.5 + Math.random() * 2),
        dy: Math.sin(ang) * (1.5 + Math.random() * 2),
        alpha: 1,
        color,
      });
    }
  }

  function updateCatchGame() {
    if (catchKeys.left) paddleX -= 6.5;
    if (catchKeys.right) paddleX += 6.5;
    paddleX = Math.max(8, Math.min(catchCanvas.width - paddleW - 8, paddleX));

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Rebote en paredes
    if (ball.x - ball.r <= 0) {
      ball.x = ball.r;
      ball.dx = Math.abs(ball.dx);
    } else if (ball.x + ball.r >= catchCanvas.width) {
      ball.x = catchCanvas.width - ball.r;
      ball.dx = -Math.abs(ball.dx);
    }
    if (ball.y - ball.r <= 0) {
      ball.y = ball.r;
      ball.dy = Math.abs(ball.dy);
    }

    // Rebote en la barra
    const paddleY = catchCanvas.height - 34;
    if (
      ball.dy > 0 &&
      ball.y + ball.r >= paddleY &&
      ball.y - ball.r <= paddleY + paddleH &&
      ball.x >= paddleX - 6 &&
      ball.x <= paddleX + paddleW + 6
    ) {
      const hitOffset = (ball.x - (paddleX + paddleW / 2)) / (paddleW / 2);
      ball.dx = hitOffset * 2.8;
      ball.dy = -Math.abs(ball.dy);
      ball.y = paddleY - ball.r;
      playNote(520, 0.08, 0, 0.04);
    }

    // Si cae abajo, pierde una vida; al perder las 3 vidas muestra modal de reintento
    if (ball.y - ball.r > catchCanvas.height) {
      catchLives -= 1;
      renderCatchLives();
      playSfx('error');
      if (catchLives <= 0) {
        catchGameOver = true;
        stopCatchGame();
        showRetryModal(1);
        return;
      }
      ball.x = paddleX + paddleW / 2;
      ball.y = paddleY - ball.r - 4;
      ball.dx = (Math.random() < 0.5 ? -1 : 1) * 2.0;
      ball.dy = -2.4;
    }

    // Colisión con los 12 bloques
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (!b.alive) continue;
      if (
        ball.x + ball.r >= b.x &&
        ball.x - ball.r <= b.x + b.w &&
        ball.y + ball.r >= b.y &&
        ball.y - ball.r <= b.y + b.h
      ) {
        b.alive = false;
        ball.dy = -ball.dy;
        bricksBroken += 1;
        catchScoreEl.textContent = String(bricksBroken);
        spawnBrickBurst(b.x + b.w / 2, b.y + b.h / 2, b.color);
        playSfx('catch');

        if (bricksBroken >= 12) {
          drawCatchFrame();
          completeGame(1, '¡Derribaste los 12 bloques navideños con mucha puntería!');
          return;
        }
        break;
      }
    }

    for (let j = brickParticles.length - 1; j >= 0; j--) {
      const p = brickParticles[j];
      p.x += p.dx;
      p.y += p.dy;
      p.alpha -= 0.04;
      if (p.alpha <= 0) brickParticles.splice(j, 1);
    }
  }

  function drawCatchFrame() {
    catchCtx.clearRect(0, 0, catchCanvas.width, catchCanvas.height);

    // Bloques festivos
    bricks.forEach((b) => {
      if (!b.alive) return;
      catchCtx.fillStyle = b.color;
      catchCtx.beginPath();
      if (typeof catchCtx.roundRect === 'function') {
        catchCtx.roundRect(b.x, b.y, b.w, b.h, 8);
      } else {
        catchCtx.rect(b.x, b.y, b.w, b.h);
      }
      catchCtx.fill();
      catchCtx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      catchCtx.fillRect(b.x + 6, b.y + 3, b.w - 12, 4);
    });

    // Partículas al romper bloques
    brickParticles.forEach((p) => {
      catchCtx.globalAlpha = Math.max(0, p.alpha);
      catchCtx.fillStyle = p.color;
      catchCtx.beginPath();
      catchCtx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      catchCtx.fill();
    });
    catchCtx.globalAlpha = 1;

    // Barra deslizante
    const py = catchCanvas.height - 34;
    catchCtx.fillStyle = '#D83182';
    catchCtx.strokeStyle = '#FFE0A3';
    catchCtx.lineWidth = 2.5;
    catchCtx.beginPath();
    if (typeof catchCtx.roundRect === 'function') {
      catchCtx.roundRect(paddleX, py, paddleW, paddleH, 8);
    } else {
      catchCtx.rect(paddleX, py, paddleW, paddleH);
    }
    catchCtx.fill();
    catchCtx.stroke();

    // Bolita luminosa
    catchCtx.fillStyle = '#FFF7FB';
    catchCtx.shadowColor = '#FF9CC8';
    catchCtx.shadowBlur = 12;
    catchCtx.beginPath();
    catchCtx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    catchCtx.fill();
    catchCtx.shadowBlur = 0;
  }

  function moveBasketToClientX(clientX) {
    const rect = catchCanvas.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * catchCanvas.width;
    paddleX = Math.max(8, Math.min(catchCanvas.width - paddleW - 8, relX - paddleW / 2));
  }

  catchCanvas.addEventListener('pointerdown', (e) => moveBasketToClientX(e.clientX));
  catchCanvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    moveBasketToClientX(e.clientX);
  });
  catchCanvas.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        e.preventDefault();
        moveBasketToClientX(e.touches[0].clientX);
      }
    },
    { passive: false }
  );

  // =========================================================
  // JUEGO 2: EL GUSANITO NAVIDEÑO (Meta: 10 Manzanas)
  // =========================================================
  const snakeCanvas = document.getElementById('snake-canvas');
  const snakeCtx = snakeCanvas.getContext('2d');
  const snakeScoreEl = document.getElementById('snake-score');

  const CELL = 30;
  const GRID_X = Math.floor(snakeCanvas.width / CELL);
  const GRID_Y = Math.floor(snakeCanvas.height / CELL);
  let snake = [
    { x: 4, y: 8 },
    { x: 3, y: 8 },
    { x: 2, y: 8 },
  ];
  let snakeDir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let apple = { x: 8, y: 8 };
  let snakeApples = 0;
  let snakeTimer = null;

  function spawnApple() {
    let pos;
    do {
      pos = {
        x: 1 + Math.floor(Math.random() * Math.max(1, GRID_X - 2)),
        y: 1 + Math.floor(Math.random() * Math.max(1, GRID_Y - 2)),
      };
    } while (snake.some((seg) => seg.x === pos.x && seg.y === pos.y));
    apple = pos;
  }

  function stopSnakeLoop() {
    if (snakeTimer) {
      clearInterval(snakeTimer);
      snakeTimer = null;
    }
  }

  function startSnakeGame() {
    stopSnakeLoop();
    state.gameSolved[2] = false;
    gameFeedback.hidden = true;
    gameNextArea.hidden = true;
    snake = [
      { x: 4, y: 8 },
      { x: 3, y: 8 },
      { x: 2, y: 8 },
    ];
    snakeDir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    snakeApples = 0;
    snakeScoreEl.textContent = '0';
    spawnApple();
    drawSnakeBoard();

    snakeTimer = setInterval(stepSnake, 240);
  }

  function stepSnake() {
    snakeDir = nextDir;
    const head = {
      x: snake[0].x + snakeDir.x,
      y: snake[0].y + snakeDir.y,
    };

    const hitWall = head.x < 0 || head.x >= GRID_X || head.y < 0 || head.y >= GRID_Y;
    const hitSelf = snake.some((seg) => seg.x === head.x && seg.y === head.y);

    if (hitWall || hitSelf) {
      stopSnakeLoop();
      playSfx('error');
      showRetryModal(2, '¡Ups, chocó el gusanito!', 'No pasa nada, inténtalo una vez más.');
      return;
    }

    snake.unshift(head);

    if (head.x === apple.x && head.y === apple.y) {
      snakeApples += 1;
      snakeScoreEl.textContent = String(snakeApples);
      playSfx('catch');
      if (snakeApples >= 10) {
        stopSnakeLoop();
        drawSnakeBoard();
        completeGame(2, '¡Increíble! El gusanito navideño se comió las 10 manzanas.');
        return;
      }
      spawnApple();
    } else {
      snake.pop();
    }

    drawSnakeBoard();
  }

  function drawSnakeBoard() {
    snakeCtx.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    snakeCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i <= GRID_X; i++) {
      snakeCtx.beginPath();
      snakeCtx.moveTo(i * CELL, 0);
      snakeCtx.lineTo(i * CELL, snakeCanvas.height);
      snakeCtx.stroke();
    }
    for (let j = 0; j <= GRID_Y; j++) {
      snakeCtx.beginPath();
      snakeCtx.moveTo(0, j * CELL);
      snakeCtx.lineTo(snakeCanvas.width, j * CELL);
      snakeCtx.stroke();
    }

    const ax = apple.x * CELL + CELL / 2;
    const ay = apple.y * CELL + CELL / 2;
    snakeCtx.fillStyle = '#E53935';
    snakeCtx.beginPath();
    snakeCtx.arc(ax, ay + 1, CELL * 0.36, 0, Math.PI * 2);
    snakeCtx.fill();
    snakeCtx.fillStyle = '#4CD995';
    snakeCtx.beginPath();
    snakeCtx.ellipse(ax + 4, ay - 9, 5.5, 3, -0.5, 0, Math.PI * 2);
    snakeCtx.fill();

    snake.forEach((seg, idx) => {
      const cx = seg.x * CELL + 2;
      const cy = seg.y * CELL + 2;
      const size = CELL - 4;
      snakeCtx.fillStyle = idx === 0 ? '#E7AD73' : idx % 2 === 0 ? '#DDA066' : '#D62839';
      snakeCtx.beginPath();
      snakeCtx.roundRect(cx, cy, size, size, 8);
      snakeCtx.fill();

      if (idx === 0) {
        // Astas de reno de Chopper
        snakeCtx.strokeStyle = '#7C4B27';
        snakeCtx.lineWidth = 2.8;
        snakeCtx.lineCap = 'round';
        snakeCtx.beginPath();
        snakeCtx.moveTo(cx + 4, cy + 2);
        snakeCtx.lineTo(cx - 2, cy - 7);
        snakeCtx.moveTo(cx + size - 4, cy + 2);
        snakeCtx.lineTo(cx + size + 2, cy - 7);
        snakeCtx.stroke();

        // Gorro rojo navideño con borde blanco
        snakeCtx.fillStyle = '#D62839';
        snakeCtx.beginPath();
        snakeCtx.roundRect(cx + 1, cy - 6, size - 2, 9, 4);
        snakeCtx.fill();
        snakeCtx.fillStyle = '#FFF8FC';
        snakeCtx.fillRect(cx + 1, cy, size - 2, 4);

        // Ojos y nariz azul característica de Chopper
        snakeCtx.fillStyle = '#1E1018';
        snakeCtx.beginPath();
        snakeCtx.arc(cx + size * 0.3, cy + size * 0.54, 2.2, 0, Math.PI * 2);
        snakeCtx.arc(cx + size * 0.7, cy + size * 0.54, 2.2, 0, Math.PI * 2);
        snakeCtx.fill();

        snakeCtx.fillStyle = '#2B7FFF';
        snakeCtx.beginPath();
        snakeCtx.arc(cx + size * 0.5, cy + size * 0.74, 3, 0, Math.PI * 2);
        snakeCtx.fill();
      }
    });
  }

  function setSnakeDirection(dirName) {
    if (dirName === 'UP' && snakeDir.y !== 1) nextDir = { x: 0, y: -1 };
    if (dirName === 'DOWN' && snakeDir.y !== -1) nextDir = { x: 0, y: 1 };
    if (dirName === 'LEFT' && snakeDir.x !== 1) nextDir = { x: -1, y: 0 };
    if (dirName === 'RIGHT' && snakeDir.x !== -1) nextDir = { x: 1, y: 0 };
  }

  let touchStart = null;
  const snakeSwipeArea = gamePanels[2] || snakeCanvas;

  function handleSnakeSwipeMove(clientX, clientY) {
    if (!touchStart || waitingStartCountdown || state.currentGame !== 2) return;
    const dx = clientX - touchStart.x;
    const dy = clientY - touchStart.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;

    if (!snakeTimer && !state.gameSolved[2]) startSnakeGame();
    if (Math.abs(dx) > Math.abs(dy)) {
      setSnakeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      setSnakeDirection(dy > 0 ? 'DOWN' : 'UP');
    }
    touchStart = { x: clientX, y: clientY };
  }

  snakeSwipeArea.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches && e.touches[0]) {
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    },
    { passive: true }
  );

  snakeSwipeArea.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        e.preventDefault();
        handleSnakeSwipeMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: false }
  );

  snakeSwipeArea.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    touchStart = { x: e.clientX, y: e.clientY };
  });

  snakeSwipeArea.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !touchStart) return;
    handleSnakeSwipeMove(e.clientX, e.clientY);
  });

  snakeSwipeArea.addEventListener('pointerup', () => {
    touchStart = null;
  });

  document.addEventListener('keydown', (e) => {
    if (state.scene !== 'games' || waitingStartCountdown) return;

    if (state.currentGame === 1) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') catchKeys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') catchKeys.right = true;
    }

    if (state.currentGame === 2) {
      const map = {
        ArrowUp: 'UP',
        w: 'UP',
        W: 'UP',
        ArrowDown: 'DOWN',
        s: 'DOWN',
        S: 'DOWN',
        ArrowLeft: 'LEFT',
        a: 'LEFT',
        A: 'LEFT',
        ArrowRight: 'RIGHT',
        d: 'RIGHT',
        D: 'RIGHT',
      };
      if (map[e.key]) {
        e.preventDefault();
        if (!snakeTimer && !state.gameSolved[2]) startSnakeGame();
        setSnakeDirection(map[e.key]);
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') catchKeys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') catchKeys.right = false;
  });

  // =========================================================
  // JUEGO 3: ENCUENTRA LAS 7 DIFERENCIAS
  // =========================================================
  const diffSvgB = document.getElementById('diff-svg-b');
  const diffScoreEl = document.getElementById('diff-score');
  const foundDiffs = new Set();

  function markDifferenceFound(targetEl) {
    const id = targetEl.getAttribute('data-diff');
    if (!id || foundDiffs.has(id) || state.gameSolved[3]) return;

    foundDiffs.add(id);
    diffScoreEl.textContent = String(foundDiffs.size);
    playSfx('catch');

    const box = targetEl.getBBox();
    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.setAttribute('cx', String(box.x + box.width / 2));
    ring.setAttribute('cy', String(box.y + box.height / 2));
    ring.setAttribute('r', String(Math.max(box.width, box.height) / 2 + 4));
    ring.setAttribute('class', 'diff-found-ring');
    diffSvgB.appendChild(ring);

    if (foundDiffs.size >= 7) {
      completeGame(3, '¡Ojo de águila! Encontraste las 7 diferencias navideñas.');
    }
  }

  document.querySelectorAll('#diff-svg-b .diff-target').forEach((el) => {
    el.addEventListener('click', () => markDifferenceFound(el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        markDifferenceFound(el);
      }
    });
  });

  // -----------------------------
  // Escena 4: Cofre con 3 candados y 3 llaves
  // -----------------------------
  let chestSequenceRunning = false;
  let chestOpened = false;

  function playChestUnlockSequence() {
    if (!chestStage || state.keyUnlocked || chestSequenceRunning) return;
    chestSequenceRunning = true;
    chestOpened = false;

    chestStage.classList.remove('chest-stage--ready', 'chest-stage--opening');
    if (goldenKeyBtn) goldenKeyBtn.disabled = true;
    if (chestTapCta) chestTapCta.hidden = true;
    if (chestInstruction) {
      chestInstruction.textContent = 'Tus 3 llaves están abriendo los candados del baúl…';
    }

    chestKeys.forEach((k) => k && k.classList.remove('chest-flying-key--go', 'chest-flying-key--done'));
    chestLocks.forEach((l) => l && l.classList.remove('chest-lock--unlocked'));

    [0, 1, 2].forEach((idx) => {
      setTimeout(() => {
        const keyEl = chestKeys[idx];
        const lockEl = chestLocks[idx];
        if (keyEl) keyEl.classList.add('chest-flying-key--go');

        setTimeout(() => {
          if (lockEl) lockEl.classList.add('chest-lock--unlocked');
          if (keyEl) keyEl.classList.add('chest-flying-key--done');
          if (chestStage) {
            chestStage.classList.remove('chest-stage--hit');
            void chestStage.offsetWidth;
            chestStage.classList.add('chest-stage--hit');
          }
          playSfx('catch');
          if (lockEl) {
            const rect = lockEl.getBoundingClientRect();
            spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }

          if (idx === 2) {
            setTimeout(() => {
              chestStage.classList.add('chest-stage--ready');
              if (goldenKeyBtn) goldenKeyBtn.disabled = false;
              if (chestTapCta) chestTapCta.hidden = false;
              if (chestInstruction) {
                chestInstruction.textContent = '¡Los 3 candados se abrieron! Toca el baúl para abrirlo.';
              }
              chestSequenceRunning = false;
            }, 350);
          }
        }, 420);
      }, 450 + idx * 650);
    });
  }

  function renderKeyScene() {
    keyStageFind.hidden = state.keyUnlocked;
    keyStageUnlocked.hidden = !state.keyUnlocked;
    if (!state.keyUnlocked) {
      playChestUnlockSequence();
    }
  }

  let chestVideoFinished = false;
  let chestVideoWatchdog = null;

  function stopChestVideoWatchdog() {
    if (chestVideoWatchdog) {
      clearInterval(chestVideoWatchdog);
      chestVideoWatchdog = null;
    }
  }

  function finishChestVideo() {
    if (chestVideoFinished || !chestVideoOverlay || chestVideoOverlay.hidden) return;
    chestVideoFinished = true;
    stopChestVideoWatchdog();
    if (chestVideoPlayer) chestVideoPlayer.pause();

    if (chestWhiteCurtain) {
      chestWhiteCurtain.classList.remove('chest-white-curtain--out');
      chestWhiteCurtain.hidden = false;
    }

    setTimeout(() => {
      chestVideoOverlay.hidden = true;
      chestVideoOverlay.classList.remove('chest-video-overlay--out');
      state.keyUnlocked = true;
      saveState();
      renderKeyScene();
      resumeBgMusicAfterVideo();
      playSfx('unlock');

      if (keyStageUnlocked) {
        keyStageUnlocked.classList.remove('key-stage--reveal');
        void keyStageUnlocked.offsetWidth;
        keyStageUnlocked.classList.add('key-stage--reveal');
        const rect = keyStageUnlocked.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }

      if (chestWhiteCurtain) {
        chestWhiteCurtain.classList.add('chest-white-curtain--out');
        setTimeout(() => {
          chestWhiteCurtain.hidden = true;
          chestWhiteCurtain.classList.remove('chest-white-curtain--out');
        }, 750);
      }
    }, 450);
  }

  function startChestVideo() {
    if (!chestVideoOverlay || !chestVideoPlayer) {
      state.keyUnlocked = true;
      saveState();
      renderKeyScene();
      return;
    }
    chestVideoFinished = false;
    stopChestVideoWatchdog();
    pauseBgMusicForVideo();
    chestVideoOverlay.classList.remove('chest-video-overlay--out');
    chestVideoOverlay.hidden = false;
    if (chestVideoPlayer.currentTime > 0) {
      chestVideoPlayer.currentTime = 0;
    }
    chestVideoPlayer.muted = false;
    chestVideoPlayer.playbackRate = 1;
    if (chestVideoProgressFill) chestVideoProgressFill.style.width = '0%';

    const tryPlay = () => {
      chestVideoPlayer.play().catch(() => {
        chestVideoPlayer.muted = true;
        chestVideoPlayer.play().catch(() => {});
      });
    };

    tryPlay();
    chestVideoWatchdog = setInterval(() => {
      if (chestVideoFinished || chestVideoOverlay.hidden) {
        stopChestVideoWatchdog();
        return;
      }
      if (chestVideoPlayer.ended) {
        finishChestVideo();
        return;
      }
      if (chestVideoPlayer.paused) {
        tryPlay();
      }
    }, 400);
  }

  if (chestVideoPlayer) {
    chestVideoPlayer.addEventListener('timeupdate', () => {
      if (chestVideoProgressFill && chestVideoPlayer.duration > 0) {
        const pct = (chestVideoPlayer.currentTime / chestVideoPlayer.duration) * 100;
        chestVideoProgressFill.style.width = `${pct}%`;
      }
    });
    chestVideoPlayer.addEventListener('stalled', () => {
      if (!chestVideoFinished && !chestVideoOverlay.hidden && !chestVideoPlayer.ended) {
        chestVideoPlayer.play().catch(() => {});
      }
    });
    chestVideoPlayer.addEventListener('ended', finishChestVideo);
    chestVideoPlayer.addEventListener('error', () => {
      if (chestVideoPlayer.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        finishChestVideo();
      }
    });
  }

  goldenKeyBtn.addEventListener('click', () => {
    if (goldenKeyBtn.disabled || chestOpened) return;
    chestOpened = true;
    goldenKeyBtn.disabled = true;
    if (chestTapCta) chestTapCta.hidden = true;
    if (chestVideoPlayer) chestVideoPlayer.load();
    if (chestStage) {
      chestStage.classList.remove('chest-stage--ready');
      chestStage.classList.add('chest-stage--opening');
    }
    playSfx('unlock');
    const rect = goldenKeyBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

    setTimeout(() => {
      startChestVideo();
    }, 900);
  });

  btnOpenLetter.addEventListener('click', () => {
    playSfx('advance');
    goToScene('letter');
  });

  // -----------------------------
  // Escena 5: Carta de deseos
  // -----------------------------
  function normalizeWishItem(wish) {
    if (typeof wish === 'string') {
      return { text: wish, link: '', imageData: '' };
    }
    return {
      text: (wish && wish.text) || '',
      link: (wish && wish.link) || '',
      imageData: (wish && wish.imageData) || '',
    };
  }

  function renderWishes() {
    wishesList.innerHTML = '';
    state.draft.wishes.forEach((rawWish, idx) => {
      const wish = normalizeWishItem(rawWish);
      const li = document.createElement('li');
      li.className = 'wish-item';

      const body = document.createElement('div');
      body.style.flex = '1 1 auto';

      const span = document.createElement('span');
      span.className = 'wish-item__text';
      span.textContent = `${idx + 1}. ${wish.text}`;
      body.appendChild(span);

      if (wish.link || wish.imageData) {
        const meta = document.createElement('div');
        meta.className = 'wish-item-meta';
        if (wish.imageData) {
          const thumb = document.createElement('img');
          thumb.src = wish.imageData;
          thumb.alt = wish.text;
          thumb.className = 'wish-item-thumb';
          meta.appendChild(thumb);
        }
        if (wish.link) {
          const a = document.createElement('a');
          a.href = wish.link;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.className = 'wish-item-link';
          a.textContent = '🔗 Ver referencia';
          meta.appendChild(a);
        }
        body.appendChild(meta);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'wish-remove-btn';
      removeBtn.textContent = 'Quitar';
      removeBtn.setAttribute('aria-label', `Quitar deseo ${idx + 1}`);
      removeBtn.addEventListener('click', () => {
        state.draft.wishes.splice(idx, 1);
        saveState();
        renderWishes();
      });

      li.append(body, removeBtn);
      wishesList.appendChild(li);
    });
  }

  let letterGuideDismissed = false;
  let letterVnLineIndex = 0;
  let letterVnIsTyping = false;
  let letterVnTimer = null;

  function getLetterGuideLines() {
    const ella = CFG.nombreElla || 'Dianita';
    return [
      `Jejeje… qué sorpresa encontrarte aquí, ${ella}. Creíste que ya habías terminado… pero antes de tu carta, escucha bien.`,
      'Llena tus datos, agrega tus deseos con su link o foto si quieres, y marca la casilla antes de enviarla… ¡si te atreves! Jajaja.',
    ];
  }

  function finishLetterVnLine() {
    if (letterVnTimer) {
      clearInterval(letterVnTimer);
      letterVnTimer = null;
    }
    letterVnIsTyping = false;
    const lines = getLetterGuideLines();
    if (letterVnText) {
      letterVnText.classList.remove('tutorial-text--typing');
      letterVnText.textContent = lines[letterVnLineIndex] || '';
    }
    const isLast = letterVnLineIndex >= lines.length - 1;
    if (letterVnAdvance) letterVnAdvance.hidden = isLast;
    if (letterVnActions) letterVnActions.hidden = !isLast;
  }

  function startLetterVnTypewriter(text) {
    if (letterVnTimer) clearInterval(letterVnTimer);
    letterVnIsTyping = true;
    if (letterVnAdvance) letterVnAdvance.hidden = true;
    if (letterVnActions) letterVnActions.hidden = true;
    if (letterVnText) {
      letterVnText.textContent = '';
      letterVnText.classList.add('tutorial-text--typing');
    }

    let charIdx = 0;
    letterVnTimer = setInterval(() => {
      charIdx += 1;
      if (letterVnText) {
        letterVnText.textContent = text.slice(0, charIdx);
      }
      if (charIdx >= text.length) {
        finishLetterVnLine();
      }
    }, COVER_VN_SPEED_MS);
  }

  function showLetterGuideOverlay() {
    if (!letterGuideOverlay) return;
    const lines = getLetterGuideLines();
    letterVnLineIndex = 0;
    document.body.style.overflow = 'hidden';
    letterGuideOverlay.hidden = false;
    startLetterVnTypewriter(lines[0]);
  }

  function handleLetterVnInteraction(e) {
    if (e && e.target && e.target.closest('button')) return;
    if (letterVnIsTyping) {
      finishLetterVnLine();
      return;
    }
    const lines = getLetterGuideLines();
    if (letterVnLineIndex < lines.length - 1) {
      letterVnLineIndex += 1;
      playSfx('advance');
      startLetterVnTypewriter(lines[letterVnLineIndex]);
    }
  }

  if (letterVnStage) {
    letterVnStage.addEventListener('click', handleLetterVnInteraction);
    letterVnStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleLetterVnInteraction();
      }
    });
  }

  if (btnLetterGuideStart) {
    btnLetterGuideStart.addEventListener('click', () => {
      letterGuideDismissed = true;
      document.body.style.overflow = '';
      if (letterGuideOverlay) letterGuideOverlay.hidden = true;
      playSfx('advance');
    });
  }

  function renderLetterScene() {
    inputName.value = state.draft.senderName || '';
    if (inputAge) inputAge.value = state.draft.age || '';
    if (inputCity) inputCity.value = state.draft.city || '';
    const savedBehavior = state.draft.behavior || 'Excelente';
    behaviorRadios.forEach((r) => {
      r.checked = r.value === savedBehavior;
    });
    inputExtra.value = state.draft.extraMessage || '';
    renderWishes();

    letterForm.hidden = state.letterSent;
    letterSuccess.hidden = !state.letterSent;

    if (letterGuideOverlay) {
      if (!state.letterSent && !letterGuideDismissed) {
        showLetterGuideOverlay();
      } else {
        letterGuideOverlay.hidden = true;
      }
    }
  }

  let pendingWishImageData = '';

  function clearPendingWishImage() {
    pendingWishImageData = '';
    if (inputWishImage) inputWishImage.value = '';
    if (wishImgPreview) wishImgPreview.src = '';
    if (wishImgPreviewWrap) wishImgPreviewWrap.hidden = true;
  }

  function resizeImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 700;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  if (inputWishImage) {
    inputWishImage.addEventListener('change', async () => {
      const file = inputWishImage.files && inputWishImage.files[0];
      if (!file) {
        clearPendingWishImage();
        return;
      }
      try {
        pendingWishImageData = await resizeImageToDataUrl(file);
        if (wishImgPreview) wishImgPreview.src = pendingWishImageData;
        if (wishImgPreviewWrap) wishImgPreviewWrap.hidden = false;
      } catch {
        clearPendingWishImage();
      }
    });
  }

  if (btnClearWishImg) {
    btnClearWishImg.addEventListener('click', clearPendingWishImage);
  }

  function addWishFromInput() {
    const val = inputWish.value.trim();
    if (!val) {
      playSfx('error');
      showLetterAlertModal('Escribe tu deseo antes de agregarlo a la lista.', inputWish);
      return false;
    }
    const linkVal = inputWishLink ? inputWishLink.value.trim().slice(0, 500) : '';
    if (linkVal && !/^https?:\/\/.+/i.test(linkVal)) {
      playSfx('error');
      showLetterAlertModal('El link de referencia debe empezar con http:// o https://.', inputWishLink);
      return false;
    }
    letterError.hidden = true;
    state.draft.wishes.push({
      text: val.slice(0, 300),
      link: linkVal,
      imageData: pendingWishImageData,
    });
    inputWish.value = '';
    if (inputWishLink) inputWishLink.value = '';
    clearPendingWishImage();
    saveState();
    playSfx('advance');
    renderWishes();
    inputWish.focus();
    return true;
  }

  btnAddWish.addEventListener('click', addWishFromInput);
  inputWish.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addWishFromInput();
    }
  });

  [
    [inputName, 'senderName'],
    [inputAge, 'age'],
    [inputCity, 'city'],
    [inputExtra, 'extraMessage'],
  ].forEach(([el, key]) => {
    if (!el) return;
    el.addEventListener('input', () => {
      state.draft[key] = el.value;
      saveState();
    });
  });

  behaviorRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        state.draft.behavior = radio.value;
        saveState();
      }
    });
  });

  letterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    letterError.hidden = true;

    if (inputWish && inputWish.value.trim()) {
      const added = addWishFromInput();
      if (!added) return;
    }

    if (!inputName.value.trim()) {
      playSfx('error');
      showLetterAlertModal('Escribe tu nombre en la carta antes de enviarla.', inputName);
      return;
    }

    if (inputAge && !inputAge.value.trim()) {
      playSfx('error');
      showLetterAlertModal('Indica tu edad en la carta antes de enviarla.', inputAge);
      return;
    }

    if (inputCity && !inputCity.value.trim()) {
      playSfx('error');
      showLetterAlertModal('Escribe en qué ciudad vives antes de enviar tu carta.', inputCity);
      return;
    }

    if (state.draft.wishes.length === 0) {
      playSfx('error');
      showLetterAlertModal('Agrega al menos un deseo a tu lista antes de enviar tu carta.', inputWish);
      return;
    }

    if (!inputConsent.checked) {
      playSfx('error');
      showLetterAlertModal('Marca la casilla para confirmar el envío de tu carta al Polo Norte.', inputConsent);
      return;
    }

    btnSendLetter.disabled = true;
    btnSendLetter.textContent = 'Enviando al Polo Norte...';

    try {
      const response = await fetch('/api/send-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: inputName.value.trim(),
          age: inputAge ? inputAge.value.trim() : '',
          city: inputCity ? inputCity.value.trim() : '',
          behavior:
            (behaviorRadios.find((r) => r.checked) || {}).value || state.draft.behavior || 'Excelente',
          wishes: state.draft.wishes,
          extraMessage: inputExtra.value.trim(),
          consent: inputConsent.checked,
          honey: inputHoney.value,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo enviar la carta. Inténtalo nuevamente.');
      }

      state.letterSent = true;
      saveState();
      playSfx('unlock');
      renderLetterScene();
    } catch (err) {
      playSfx('error');
      showLetterAlertModal(
        `${err.message} Tu carta sigue guardada aquí para que puedas reintentarlo.`,
        null,
        '¡Ups! Hubo un problema'
      );
    } finally {
      btnSendLetter.disabled = false;
      btnSendLetter.textContent = 'Enviar mi carta a Santa';
    }
  });

  if (btnThanksFinale) {
    btnThanksFinale.addEventListener('click', () => {
      startMusicOnce();
      playSfx('unlock');
      if (finaleDanceOverlay) {
        finaleDanceOverlay.hidden = false;
      }
      if (finaleDancePlayer) {
        finaleDancePlayer.currentTime = 0;
        finaleDancePlayer.loop = true;
        finaleDancePlayer.play().catch(() => {});
      }
      spawnSparkles(window.innerWidth / 2, window.innerHeight / 2);
    });
  }

  btnEditAnother.addEventListener('click', () => {
    state.letterSent = false;
    saveState();
    renderLetterScene();
  });

  // -----------------------------
  // Nieve visible y copos cristalinos en Canvas
  // -----------------------------
  function initSnow() {
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let flakes = [];
    const count = 85;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createFlakes() {
      flakes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 2.2 + Math.random() * 3.4,
        speedY: 0.65 + Math.random() * 1.15,
        drift: (Math.random() - 0.5) * 0.55,
        alpha: 0.55 + Math.random() * 0.42,
        isCrystal: i % 4 === 0,
        crystalSize: 12 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
      }));
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach((f) => {
        f.y += f.speedY;
        f.x += f.drift;
        f.angle += f.spin;
        if (f.y > canvas.height + 16) {
          f.y = -14;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 16) f.x = -12;
        if (f.x < -16) f.x = canvas.width + 12;

        if (f.isCrystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.globalAlpha = f.alpha;
          ctx.font = `${f.crystalSize}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFEBF4';
          ctx.fillText('❄', 0, 0);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 245, 250, ${f.alpha})`;
          ctx.fill();
        }
      });
      requestAnimationFrame(loop);
    }

    resize();
    createFlakes();
    window.addEventListener('resize', () => {
      resize();
      createFlakes();
    });
    requestAnimationFrame(loop);
  }

  // Inicialización
  applyPersonalization();
  renderScene();
  initSnow();
})();
