(() => {
  'use strict';

  const STORAGE_KEY = 'mision_navidad_v3';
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
      wishes: [],
      freeText: '',
      extraMessage: '',
    },
  };

  let state = loadState();
  let audioCtx = null;
  let countdownTimer = null;

  // Referencias DOM
  const scenes = {
    countdown: document.getElementById('scene-countdown'),
    cover: document.getElementById('scene-cover'),
    story: document.getElementById('scene-story'),
    games: document.getElementById('scene-games'),
    key: document.getElementById('scene-key'),
    letter: document.getElementById('scene-letter'),
  };

  const introVideoScreen = document.getElementById('intro-video-screen');
  const introVideoPlayer = document.getElementById('intro-video-player');
  const introProgressFill = document.getElementById('intro-progress-fill');
  const introTapOverlay = document.getElementById('intro-tap-overlay');
  const transitionCurtain = document.getElementById('transition-curtain');
  const bgDanceVideo = document.getElementById('bg-dance-video');
  const guideCharacterBtn = document.getElementById('guide-character');
  const guideBubble = document.getElementById('guide-bubble');
  const cdHoursEl = document.getElementById('cd-hours');
  const cdMinsEl = document.getElementById('cd-mins');
  const cdSecsEl = document.getElementById('cd-secs');
  const cdSummaryEl = document.getElementById('countdown-summary');
  const countdownGridEl = document.querySelector('.countdown-grid--3x1');
  const almostThereBanner = document.getElementById('almost-there-banner');
  const waitProgressPct = document.getElementById('wait-progress-pct');
  const waitProgressFill = document.getElementById('wait-progress-fill');

  // Portada e historia
  const btnStart = document.getElementById('btn-start');
  const btnStoryNext = document.getElementById('btn-story-next');
  const storyBeats = Array.from(document.querySelectorAll('.story-beat'));
  const beatDots = Array.from(document.querySelectorAll('.beat-dot'));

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

  // Llave
  const keyStageFind = document.getElementById('key-stage-find');
  const keyStageUnlocked = document.getElementById('key-stage-unlocked');
  const goldenKeyBtn = document.getElementById('golden-key-btn');
  const btnOpenLetter = document.getElementById('btn-open-letter');

  // Carta
  const letterForm = document.getElementById('letter-form');
  const letterSuccess = document.getElementById('letter-success');
  const inputName = document.getElementById('input-name');
  const inputWish = document.getElementById('input-wish');
  const btnAddWish = document.getElementById('btn-add-wish');
  const wishesList = document.getElementById('wishes-list');
  const inputFreeText = document.getElementById('input-free-text');
  const inputExtra = document.getElementById('input-extra');
  const inputConsent = document.getElementById('input-consent');
  const inputHoney = document.getElementById('input-honey');
  const letterError = document.getElementById('letter-error');
  const btnSendLetter = document.getElementById('btn-send-letter');
  const btnEditAnother = document.getElementById('btn-edit-another');
  const recipientDisplay = document.getElementById('recipient-email-display');
  const recipientConsent = document.getElementById('recipient-email-consent');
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
        gameSolved: { ...DEFAULT_STATE.gameSolved, ...(parsed.gameSolved || {}) },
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

  async function loadPublicConfig() {
    try {
      const res = await fetch('/api/public-config');
      if (!res.ok) return;
      const data = await res.json();
      const email = data.recipientEmailDisplay || '[CORREO DESTINO]';
      recipientDisplay.textContent = email;
      recipientConsent.textContent = email;
    } catch {
      // Mantener placeholder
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

  function startMusicOnce() {
    // Música de fondo eliminada a petición del usuario
  }

  // -----------------------------
  // Videos de baile de fondo (transparentes y periódicos)
  // -----------------------------
  let waitingVideos = [];
  let currentVideoIdx = 0;

  function cycleDanceVideo() {
    if (!bgDanceVideo || waitingVideos.length === 0) return;
    bgDanceVideo.hidden = false;
    bgDanceVideo.src = waitingVideos[currentVideoIdx];
    currentVideoIdx = (currentVideoIdx + 1) % waitingVideos.length;
    bgDanceVideo.play().catch(() => {});

    requestAnimationFrame(() => {
      bgDanceVideo.classList.add('bg-dance-video--visible');
    });

    // Se muestra 8 segundos con transparencia y se desvanece hasta el siguiente intervalo
    setTimeout(() => {
      bgDanceVideo.classList.remove('bg-dance-video--visible');
      setTimeout(() => {
        if (!bgDanceVideo.classList.contains('bg-dance-video--visible')) {
          bgDanceVideo.pause();
        }
      }, 1450);
    }, 8000);
  }

  async function loadWaitingVideos() {
    if (!bgDanceVideo) return;
    if (Array.isArray(CFG.videos) && CFG.videos.length > 0) {
      waitingVideos = CFG.videos;
    } else {
      try {
        const res = await fetch('/api/videos');
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.videos) ? data.videos : [];
          waitingVideos = list.filter((v) => v !== CFG.introVideo);
        }
      } catch {
        waitingVideos = [];
      }
    }

    if (waitingVideos.length > 0) {
      setTimeout(cycleDanceVideo, 3500);
      setInterval(cycleDanceVideo, 16000);
    }
  }

  // -----------------------------
  // Guía Lumi + Contador directo en tiempo real
  // -----------------------------

  const GUIDE_TAP_LINES = [
    '¡Jeje! ¡Eso hace cosquillas, Dianita! ✨',
    'Shh... ¡todavía es un secreto! 🤫',
    'Guarda este link, ¡no te lo vayas a perder! 🎀',
    'Alguien pensó en cada detalle para ti 💫',
    '¡Chispitas rosas para tu día! 🌸✨',
    'Aquí estaré cuidando el reloj contigo ❄️',
  ];

  let guideTapIndex = 0;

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

  function triggerGuideJump(customMessage) {
    if (!guideCharacterBtn) return;
    guideCharacterBtn.classList.remove('guide-character--jump');
    void guideCharacterBtn.offsetWidth;
    guideCharacterBtn.classList.add('guide-character--jump');
    if (customMessage && guideBubble) {
      guideBubble.textContent = customMessage;
      guideBubble.classList.remove('guide-bubble--pop');
      void guideBubble.offsetWidth;
      guideBubble.classList.add('guide-bubble--pop');
    }
    const rect = guideCharacterBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  if (guideCharacterBtn) {
    guideCharacterBtn.addEventListener('click', () => {
      startMusicOnce();
      playSfx('catch');
      const msg = GUIDE_TAP_LINES[guideTapIndex % GUIDE_TAP_LINES.length];
      guideTapIndex += 1;
      triggerGuideJump(msg);
    });
  }

  [scenes.countdown, scenes.cover, scenes.story].forEach((sc) => {
    if (!sc) return;
    sc.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, video, a, input')) return;
      startMusicOnce();
      spawnSparkles(e.clientX, e.clientY);
    });
  });

  function isAdventureUnlocked() {
    if (CFG.modoVistaPreviaSegundaParte === true) return true;
    const params = new URLSearchParams(window.location.search);
    const preview = params.get('preview');
    if (preview && preview !== '0' && preview !== 'false') return true;
    if (!CFG.fechaDesbloqueo) return true;
    const targetMs = new Date(CFG.fechaDesbloqueo).getTime();
    if (Number.isNaN(targetMs)) return true;
    return Date.now() >= targetMs;
  }

  const ALMOST_SEEN_KEY = 'mision_navidad_casi_dec06_v1';
  let almostTransitionRunning = false;
  let almostPlayedThisLoad = false;

  function triggerAlmostThereTransition() {
    if (almostTransitionRunning) return;
    almostTransitionRunning = true;
    try {
      localStorage.setItem(ALMOST_SEEN_KEY, '1');
    } catch {
      // Ignorar
    }

    if (countdownGridEl) countdownGridEl.hidden = true;
    if (almostThereBanner) almostThereBanner.hidden = false;
    playSfx('unlock');
    triggerGuideJump('¡Casi! Pero todavía hay que esperar un poquito más 🤭✨');

    setTimeout(() => {
      if (almostThereBanner) almostThereBanner.hidden = true;
      if (countdownGridEl) {
        countdownGridEl.hidden = false;
        countdownGridEl.classList.remove('timer-rebound-anim');
        void countdownGridEl.offsetWidth;
        countdownGridEl.classList.add('timer-rebound-anim');
      }
      almostTransitionRunning = false;
      updateCountdownTick();
    }, 3800);
  }

  function updateCountdownTick() {
    if (almostTransitionRunning) return;

    const params = new URLSearchParams(window.location.search);
    const forceTestZero = params.get('test-zero') === '1';
    const firstStageMs = CFG.fechaPrimeraEtapa ? new Date(CFG.fechaPrimeraEtapa).getTime() : 0;
    const finalTargetMs = new Date(CFG.fechaDesbloqueo).getTime();
    const nowMs = Date.now();

    if (forceTestZero && !almostPlayedThisLoad) {
      almostPlayedThisLoad = true;
      triggerAlmostThereTransition();
      return;
    }

    const inFirstStage = firstStageMs > 0 && nowMs < firstStageMs;
    if (!inFirstStage && firstStageMs > 0 && nowMs < finalTargetMs) {
      let alreadySawAlmost = false;
      try {
        alreadySawAlmost = localStorage.getItem(ALMOST_SEEN_KEY) === '1';
      } catch {
        alreadySawAlmost = false;
      }
      if (!alreadySawAlmost) {
        triggerAlmostThereTransition();
        return;
      }
    }

    const activeTargetMs = inFirstStage ? firstStageMs : finalTargetMs;
    const diff = activeTargetMs - nowMs;

    if (!inFirstStage && diff <= 0) {
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      playSfx('unlock');
      renderScene();
      return;
    }

    const totalSecs = Math.max(0, Math.floor(diff / 1000));
    const totalHours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    if (cdHoursEl) cdHoursEl.textContent = String(totalHours).padStart(2, '0');
    if (cdMinsEl) cdMinsEl.textContent = String(mins).padStart(2, '0');
    if (cdSecsEl) {
      cdSecsEl.textContent = String(secs).padStart(2, '0');
      cdSecsEl.classList.remove('countdown-num--tick');
      void cdSecsEl.offsetWidth;
      cdSecsEl.classList.add('countdown-num--tick');
    }

    const startMs = inFirstStage
      ? new Date('2026-12-04T00:00:00').getTime()
      : firstStageMs;
    const span = Math.max(1, activeTargetMs - startMs);
    const pct = Math.max(2, Math.min(99, Math.round(((nowMs - startMs) / span) * 100)));
    if (waitProgressPct) waitProgressPct.textContent = `${pct}%`;
    if (waitProgressFill) waitProgressFill.style.width = `${pct}%`;

    cdSummaryEl.textContent = `Faltan ${totalHours} horas, ${mins} minutos y ${secs} segundos`;
  }

  function startCountdown() {
    if (countdownTimer) clearInterval(countdownTimer);
    updateCountdownTick();
    countdownTimer = setInterval(updateCountdownTick, 1000);
  }

  // -----------------------------
  // Navegación entre escenas
  // -----------------------------
  function renderScene() {
    const unlocked = isAdventureUnlocked();
    const previewParam = new URLSearchParams(window.location.search).get('preview');
    if (unlocked && previewParam && scenes[previewParam]) {
      state.scene = previewParam;
    }
    const activeScene = unlocked ? state.scene : 'countdown';

    Object.entries(scenes).forEach(([key, el]) => {
      if (el) el.hidden = key !== activeScene;
    });

    if (!unlocked) {
      startCountdown();
      return;
    }

    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    if (state.scene === 'story') renderStory();
    if (state.scene === 'games') renderGames();
    if (state.scene === 'key') renderKeyScene();
    if (state.scene === 'letter') renderLetterScene();
  }

  function goToScene(name) {
    state.scene = name;
    saveState();
    renderScene();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // -----------------------------
  // Escena 2: Historia
  // -----------------------------
  function renderStory() {
    storyBeats.forEach((beat, idx) => {
      beat.hidden = idx > state.storyBeat;
    });
    beatDots.forEach((dot, idx) => {
      dot.classList.toggle('beat-dot--active', idx <= state.storyBeat);
    });
    btnStoryNext.textContent = state.storyBeat >= storyBeats.length - 1 ? '¡A jugar!' : 'Continuar';
  }

  btnStart.addEventListener('click', () => {
    startMusicOnce();
    playSfx('advance');
    goToScene('story');
  });

  btnStoryNext.addEventListener('click', () => {
    startMusicOnce();
    playSfx('advance');
    if (state.storyBeat < storyBeats.length - 1) {
      state.storyBeat += 1;
      saveState();
      renderStory();
    } else {
      goToScene('games');
    }
  });

  // -----------------------------
  // Escena 3: Tres mini juegos interactivos
  // -----------------------------
  function showGameFeedback(message, type) {
    gameFeedback.textContent = message;
    gameFeedback.className = `game-feedback game-feedback--${type}`;
    gameFeedback.hidden = false;
  }

  function completeGame(gameNum, successMsg) {
    state.gameSolved[gameNum] = true;
    saveState();
    playSfx('success');
    showGameFeedback(successMsg, 'success');
    gameNextArea.hidden = false;
    btnNextGame.textContent = gameNum === 3 ? 'Seguir el brillo dorado' : 'Siguiente reto';
    gameStepDots.forEach((dot) => {
      const stepNum = Number(dot.dataset.step);
      dot.classList.toggle('game-step--done', Boolean(state.gameSolved[stepNum]));
    });
  }

  function renderGames() {
    const g = state.currentGame;
    gameProgressText.textContent = `Reto ${g} de 3`;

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

    if (g === 1) startCatchGame();
    else stopCatchGame();

    if (g === 2) drawSnakeBoard();
    else stopSnakeLoop();
  }

  btnNextGame.addEventListener('click', () => {
    playSfx('advance');
    if (state.currentGame < 3) {
      state.currentGame += 1;
      saveState();
      renderGames();
    } else {
      stopCatchGame();
      stopSnakeLoop();
      goToScene('key');
    }
  });

  // =========================================================
  // JUEGO 1: CANASTA ATRAPA COPOS DE NIEVE (Meta: 12)
  // =========================================================
  const catchCanvas = document.getElementById('catch-canvas');
  const catchCtx = catchCanvas.getContext('2d');
  const catchScoreEl = document.getElementById('catch-score');
  const btnCatchRestart = document.getElementById('btn-catch-restart');
  const btnBasketLeft = document.getElementById('btn-basket-left');
  const btnBasketRight = document.getElementById('btn-basket-right');

  let catchRaf = null;
  let catchScore = 0;
  let basketX = 170;
  const basketW = 84;
  const basketH = 24;
  let fallingItems = [];
  let catchKeys = { left: false, right: false };
  let catchSpawnTick = 0;

  function resetCatchState() {
    catchScore = 0;
    catchScoreEl.textContent = '0';
    basketX = (catchCanvas.width - basketW) / 2;
    fallingItems = [];
    catchSpawnTick = 0;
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
      updateCatchGame();
      drawCatchFrame();
      if (!state.gameSolved[1] && state.scene === 'games' && state.currentGame === 1) {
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

  function updateCatchGame() {
    if (catchKeys.left) basketX -= 6;
    if (catchKeys.right) basketX += 6;
    basketX = Math.max(8, Math.min(catchCanvas.width - basketW - 8, basketX));

    catchSpawnTick += 1;
    if (catchSpawnTick % 32 === 0) {
      fallingItems.push({
        x: 24 + Math.random() * (catchCanvas.width - 48),
        y: -16,
        speed: 2.1 + Math.random() * 1.4,
        kind: Math.random() < 0.72 ? '❄️' : '🎁',
      });
    }

    const basketY = catchCanvas.height - 38;
    for (let i = fallingItems.length - 1; i >= 0; i--) {
      const item = fallingItems[i];
      item.y += item.speed;

      if (
        item.y >= basketY - 8 &&
        item.y <= basketY + basketH &&
        item.x >= basketX - 10 &&
        item.x <= basketX + basketW + 10
      ) {
        fallingItems.splice(i, 1);
        catchScore += 1;
        catchScoreEl.textContent = String(catchScore);
        playSfx('catch');
        if (catchScore >= 12) {
          completeGame(1, '¡Genial, Dianita! Atrapaste los 12 copos y regalos navideños.');
          return;
        }
      } else if (item.y > catchCanvas.height + 20) {
        fallingItems.splice(i, 1);
      }
    }
  }

  function drawCatchFrame() {
    catchCtx.clearRect(0, 0, catchCanvas.width, catchCanvas.height);

    catchCtx.fillStyle = 'rgba(235, 244, 255, 0.16)';
    catchCtx.fillRect(0, catchCanvas.height - 16, catchCanvas.width, 16);

    catchCtx.font = '24px sans-serif';
    catchCtx.textAlign = 'center';
    catchCtx.textBaseline = 'middle';
    fallingItems.forEach((item) => {
      catchCtx.fillText(item.kind, item.x, item.y);
    });

    const by = catchCanvas.height - 38;
    catchCtx.fillStyle = '#B52B37';
    catchCtx.beginPath();
    catchCtx.roundRect(basketX, by, basketW, basketH, 8);
    catchCtx.fill();
    catchCtx.strokeStyle = '#F6C95B';
    catchCtx.lineWidth = 3;
    catchCtx.stroke();
  }

  catchCanvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const rect = catchCanvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * catchCanvas.width;
    basketX = Math.max(8, Math.min(catchCanvas.width - basketW - 8, relX - basketW / 2));
  });

  catchCanvas.addEventListener('pointerdown', (e) => {
    const rect = catchCanvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * catchCanvas.width;
    basketX = Math.max(8, Math.min(catchCanvas.width - basketW - 8, relX - basketW / 2));
  });

  const bindHoldButton = (btn, keyName) => {
    btn.addEventListener('pointerdown', () => {
      catchKeys[keyName] = true;
    });
    btn.addEventListener('pointerup', () => {
      catchKeys[keyName] = false;
    });
    btn.addEventListener('pointerleave', () => {
      catchKeys[keyName] = false;
    });
  };
  bindHoldButton(btnBasketLeft, 'left');
  bindHoldButton(btnBasketRight, 'right');

  btnCatchRestart.addEventListener('click', () => {
    state.gameSolved[1] = false;
    saveState();
    gameFeedback.hidden = true;
    gameNextArea.hidden = true;
    startCatchGame();
  });

  // =========================================================
  // JUEGO 2: EL GUSANITO NAVIDEÑO (Meta: 10 Manzanas)
  // =========================================================
  const snakeCanvas = document.getElementById('snake-canvas');
  const snakeCtx = snakeCanvas.getContext('2d');
  const snakeScoreEl = document.getElementById('snake-score');
  const btnSnakeStart = document.getElementById('btn-snake-start');

  const GRID = 16;
  const CELL = snakeCanvas.width / GRID;
  let snake = [
    { x: 6, y: 8 },
    { x: 5, y: 8 },
    { x: 4, y: 8 },
  ];
  let snakeDir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let apple = { x: 11, y: 8 };
  let snakeApples = 0;
  let snakeTimer = null;

  function spawnApple() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID),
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
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 },
    ];
    snakeDir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    snakeApples = 0;
    snakeScoreEl.textContent = '0';
    spawnApple();
    drawSnakeBoard();

    snakeTimer = setInterval(stepSnake, 165);
  }

  function stepSnake() {
    snakeDir = nextDir;
    const head = {
      x: snake[0].x + snakeDir.x,
      y: snake[0].y + snakeDir.y,
    };

    const hitWall = head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID;
    const hitSelf = snake.some((seg) => seg.x === head.x && seg.y === head.y);

    if (hitWall || hitSelf) {
      stopSnakeLoop();
      playSfx('error');
      showGameFeedback('¡Ups, chocó el gusanito! Pulsa "Comenzar / Reiniciar" para intentarlo de nuevo.', 'error');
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

    snakeCtx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i <= GRID; i++) {
      snakeCtx.beginPath();
      snakeCtx.moveTo(i * CELL, 0);
      snakeCtx.lineTo(i * CELL, snakeCanvas.height);
      snakeCtx.stroke();
      snakeCtx.beginPath();
      snakeCtx.moveTo(0, i * CELL);
      snakeCtx.lineTo(snakeCanvas.width, i * CELL);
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
    snakeCtx.ellipse(ax + 3, ay - 6, 4, 2.2, -0.5, 0, Math.PI * 2);
    snakeCtx.fill();

    snake.forEach((seg, idx) => {
      const cx = seg.x * CELL + 2;
      const cy = seg.y * CELL + 2;
      const size = CELL - 4;
      snakeCtx.fillStyle = idx === 0 ? '#68B833' : idx % 2 === 0 ? '#4CD995' : '#D32F2F';
      snakeCtx.beginPath();
      snakeCtx.roundRect(cx, cy, size, size, 6);
      snakeCtx.fill();

      if (idx === 0) {
        snakeCtx.fillStyle = '#FFF';
        snakeCtx.fillRect(cx + 2, cy - 2, size - 4, 4);
        snakeCtx.fillStyle = '#C62828';
        snakeCtx.beginPath();
        snakeCtx.moveTo(cx + 3, cy - 2);
        snakeCtx.lineTo(cx + size / 2, cy - 9);
        snakeCtx.lineTo(cx + size - 3, cy - 2);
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

  btnSnakeStart.addEventListener('click', startSnakeGame);

  document.querySelectorAll('.dpad__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!snakeTimer && !state.gameSolved[2]) startSnakeGame();
      setSnakeDirection(btn.dataset.dir);
    });
  });

  let touchStart = null;
  snakeCanvas.addEventListener('pointerdown', (e) => {
    touchStart = { x: e.clientX, y: e.clientY };
  });
  snakeCanvas.addEventListener('pointerup', (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    if (Math.abs(dx) > 18 || Math.abs(dy) > 18) {
      if (!snakeTimer && !state.gameSolved[2]) startSnakeGame();
      if (Math.abs(dx) > Math.abs(dy)) {
        setSnakeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        setSnakeDirection(dy > 0 ? 'DOWN' : 'UP');
      }
    }
    touchStart = null;
  });

  document.addEventListener('keydown', (e) => {
    if (!isAdventureUnlocked() || state.scene !== 'games') return;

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
  // Escena 4: Hallazgo de la llave
  // -----------------------------
  function renderKeyScene() {
    keyStageFind.hidden = state.keyUnlocked;
    keyStageUnlocked.hidden = !state.keyUnlocked;
  }

  goldenKeyBtn.addEventListener('click', () => {
    state.keyUnlocked = true;
    saveState();
    playSfx('unlock');
    renderKeyScene();
  });

  btnOpenLetter.addEventListener('click', () => {
    playSfx('advance');
    goToScene('letter');
  });

  // -----------------------------
  // Escena 5: Carta de deseos
  // -----------------------------
  function renderWishes() {
    wishesList.innerHTML = '';
    state.draft.wishes.forEach((wish, idx) => {
      const li = document.createElement('li');
      li.className = 'wish-item';

      const span = document.createElement('span');
      span.className = 'wish-item__text';
      span.textContent = `${idx + 1}. ${wish}`;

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

      li.append(span, removeBtn);
      wishesList.appendChild(li);
    });
  }

  function renderLetterScene() {
    inputName.value = state.draft.senderName || '';
    inputFreeText.value = state.draft.freeText || '';
    inputExtra.value = state.draft.extraMessage || '';
    renderWishes();

    letterForm.hidden = state.letterSent;
    letterSuccess.hidden = !state.letterSent;
  }

  function addWishFromInput() {
    const val = inputWish.value.trim();
    if (!val) return;
    if (state.draft.wishes.length >= 30) {
      letterError.textContent = 'Puedes agregar hasta 30 deseos en la lista.';
      letterError.hidden = false;
      return;
    }
    letterError.hidden = true;
    state.draft.wishes.push(val.slice(0, 300));
    inputWish.value = '';
    saveState();
    playSfx('advance');
    renderWishes();
    inputWish.focus();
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
    [inputFreeText, 'freeText'],
    [inputExtra, 'extraMessage'],
  ].forEach(([el, key]) => {
    el.addEventListener('input', () => {
      state.draft[key] = el.value;
      saveState();
    });
  });

  letterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    letterError.hidden = true;

    const hasWishes = state.draft.wishes.length > 0;
    const hasFreeText = inputFreeText.value.trim().length > 0;

    if (!hasWishes && !hasFreeText) {
      letterError.textContent = 'Agrega al menos un deseo a la lista o escribe un mensaje en tu carta antes de enviarla.';
      letterError.hidden = false;
      return;
    }

    if (!inputConsent.checked) {
      letterError.textContent = 'Marca la casilla de consentimiento para confirmar el envío por correo.';
      letterError.hidden = false;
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
          wishes: state.draft.wishes,
          freeText: inputFreeText.value.trim(),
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
      letterError.textContent = `${err.message} Tu carta sigue guardada aquí para que puedas reintentarlo.`;
      letterError.hidden = false;
    } finally {
      btnSendLetter.disabled = false;
      btnSendLetter.textContent = 'Enviar mi carta a Santa';
    }
  });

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

  // -----------------------------
  // Video de entrada (sorpresa.mp4) con transición mágica al contador
  // -----------------------------
  function finishIntroVideo() {
    if (!introVideoScreen || introVideoScreen.hidden) return;
    if (transitionCurtain) {
      transitionCurtain.hidden = false;
      setTimeout(() => {
        transitionCurtain.hidden = true;
      }, 1250);
    }

    introVideoScreen.classList.add('intro-video-screen--fadeout');
    if (introVideoPlayer) introVideoPlayer.pause();

    if (scenes.countdown) {
      scenes.countdown.classList.remove('scene--enter-from-video');
      void scenes.countdown.offsetWidth;
      scenes.countdown.classList.add('scene--enter-from-video');
      const rect = scenes.countdown.getBoundingClientRect();
      spawnSparkles(rect.width / 2, rect.height / 3);
    }

    startMusicOnce();
    setTimeout(() => {
      introVideoScreen.hidden = true;
      introVideoScreen.classList.remove('intro-video-screen--fadeout');
    }, 850);
  }

  async function initIntroVideo() {
    if (isAdventureUnlocked() || !CFG.introVideo || !introVideoScreen || !introVideoPlayer) return;
    introVideoScreen.hidden = false;
    introVideoPlayer.src = CFG.introVideo;
    introVideoPlayer.muted = false;
    introVideoPlayer.volume = 1;

    try {
      await introVideoPlayer.play();
    } catch {
      // El navegador bloqueó reproducción automática con sonido: pedir un clic/toque para reproducir con audio
      if (introTapOverlay) {
        introTapOverlay.hidden = false;
        introTapOverlay.addEventListener(
          'click',
          async () => {
            introTapOverlay.hidden = true;
            introVideoPlayer.muted = false;
            introVideoPlayer.volume = 1;
            try {
              await introVideoPlayer.play();
            } catch {
              introVideoPlayer.muted = true;
              introVideoPlayer.play().catch(() => {});
            }
          },
          { once: true }
        );
      }
    }

    introVideoPlayer.addEventListener('timeupdate', () => {
      if (introProgressFill && introVideoPlayer.duration > 0) {
        const pct = (introVideoPlayer.currentTime / introVideoPlayer.duration) * 100;
        introProgressFill.style.width = `${pct}%`;
      }
    });

    introVideoPlayer.addEventListener('ended', finishIntroVideo, { once: true });
    introVideoPlayer.addEventListener('error', finishIntroVideo, { once: true });
  }

  // Inicialización
  applyPersonalization();
  loadPublicConfig();
  loadWaitingVideos();
  renderScene();
  initIntroVideo();
  initSnow();
})();
