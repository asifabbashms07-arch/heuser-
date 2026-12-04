// ═══════════════════════════════════════════════════════════
//  Pattern Memory — Enhanced Stage 4 (State & Storage)
// ═══════════════════════════════════════════════════════════

// ── Storage Keys ─────────────────────────────────────────────
const STORAGE_KEYS = Object.freeze({
  HIGHSCORE:  'neural_echo_highscore',
  DIFFICULTY: 'neural_echo_difficulty',
  MUTED:      'neural_echo_muted',
});

// ── State Constants ─────────────────────────────────────────
const State = Object.freeze({
  START_MENU:        'START_MENU',
  PLAYING_SEQUENCE:  'PLAYING_SEQUENCE',
  WAITING_FOR_PLAYER:'WAITING_FOR_PLAYER',
  ROUND_COMPLETE:    'ROUND_COMPLETE',
  PAUSED:            'PAUSED',
  GAME_OVER:         'GAME_OVER',
});

// ── Difficulty Profiles ─────────────────────────────────────
const DIFFICULTY = Object.freeze({
  easy: {
    label:          'Easy',
    flashDuration:  700,
    pauseBetween:   400,
    inputLimit:     null,
    inputLimitType: null,
    nextRoundDelay: 1000,
    description:    'Relaxed pace \u00b7 No time limit',
  },
  medium: {
    label:          'Medium',
    flashDuration:  500,
    pauseBetween:   300,
    inputLimit:     10000,
    inputLimitType: 'round',
    nextRoundDelay: 1000,
    description:    'Moderate speed \u00b7 10 s per round',
  },
  hard: {
    label:          'Hard',
    flashDuration:  350,
    pauseBetween:   200,
    inputLimit:     5000,
    inputLimitType: 'per-click',
    nextRoundDelay: 800,
    description:    'Fast flashes \u00b7 5 s per input',
  },
  expert: {
    label:          'Expert',
    flashDuration:  200,
    pauseBetween:   150,
    inputLimit:     3000,
    inputLimitType: 'per-click',
    nextRoundDelay: 600,
    description:    'Blink and miss it \u00b7 3 s per input \u00b7 +2 tiles every 3 rounds',
  },
});

// ── DOM References ──────────────────────────────────────────
const startMenuScreen   = document.getElementById('start-menu');
const gameScreen        = document.getElementById('game-screen');
const gameOverScreen    = document.getElementById('game-over');
const pauseOverlayModal = document.getElementById('pause-overlay');

const diffButtons       = document.querySelectorAll('.diff-btn');
const diffDesc          = document.getElementById('diff-desc');
const startBtn          = document.getElementById('start-btn');
const resetDataBtn      = document.getElementById('reset-data-btn');
const toastNotify       = document.getElementById('toast-notify');

const tiles             = document.querySelectorAll('.tile');
const statusMsg         = document.getElementById('status-message');
const scoreDisplay      = document.getElementById('score-display');
const bestScoreDisplay  = document.getElementById('best-score-display');
const bestCard          = document.getElementById('best-card');
const newRecordPill     = document.getElementById('new-record-pill');
const roundDisplay      = document.getElementById('round-display');
const difficultyLabel   = document.getElementById('difficulty-label');

const pauseBtn          = document.getElementById('pause-btn');
const resumeBtn         = document.getElementById('resume-btn');
const abortBtn          = document.getElementById('abort-btn');

const timerBarContainer = document.getElementById('timer-bar-container');
const timerBar          = document.getElementById('timer-bar');

const finalScore        = document.getElementById('final-score');
const finalBest         = document.getElementById('final-best');
const finalRecordPill   = document.getElementById('final-record-pill');
const finalRound        = document.getElementById('final-round');
const finalDifficulty   = document.getElementById('final-difficulty');
const gameOverReason    = document.getElementById('game-over-reason');
const playAgainBtn      = document.getElementById('play-again-btn');
const muteBtn           = document.getElementById('mute-btn');
const audioIconOn       = document.querySelector('.audio-icon.audio-on');
const audioIconOff      = document.querySelector('.audio-icon.audio-off');
const audioLabel        = document.querySelector('.audio-label');

// ── Safe LocalStorage Manager ────────────────────────────────
const VALID_DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];

const StorageManager = {
  isAvailable() {
    try {
      const test = '__neural_echo_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  },

  getHighScore() {
    if (!this.isAvailable()) return 0;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HIGHSCORE);
      if (raw === null || raw === undefined || raw === '') return 0;
      const num = Number(raw);
      if (Number.isInteger(num) && num >= 0 && num <= 1000000) {
        return num;
      }
      return 0;
    } catch (e) {
      return 0;
    }
  },

  setHighScore(val) {
    if (!this.isAvailable()) return;
    try {
      const num = Number(val);
      const safeVal = (Number.isInteger(num) && num >= 0) ? num : 0;
      localStorage.setItem(STORAGE_KEYS.HIGHSCORE, String(safeVal));
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
  },

  getDifficulty() {
    if (!this.isAvailable()) return 'easy';
    try {
      const val = localStorage.getItem(STORAGE_KEYS.DIFFICULTY);
      return (val && VALID_DIFFICULTIES.includes(val) && DIFFICULTY[val]) ? val : 'easy';
    } catch (e) {
      return 'easy';
    }
  },

  setDifficulty(mode) {
    if (!this.isAvailable()) return;
    try {
      const safeMode = VALID_DIFFICULTIES.includes(mode) ? mode : 'easy';
      localStorage.setItem(STORAGE_KEYS.DIFFICULTY, safeMode);
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
  },

  getMuted() {
    if (!this.isAvailable()) return false;
    try {
      const val = localStorage.getItem(STORAGE_KEYS.MUTED);
      return val === 'true';
    } catch (e) {
      return false;
    }
  },

  setMuted(muted) {
    if (!this.isAvailable()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.MUTED, muted === true ? 'true' : 'false');
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
  },

  resetAll() {
    if (!this.isAvailable()) return;
    try {
      localStorage.removeItem(STORAGE_KEYS.HIGHSCORE);
      localStorage.removeItem(STORAGE_KEYS.DIFFICULTY);
      localStorage.removeItem(STORAGE_KEYS.MUTED);
    } catch (e) {
      console.warn('LocalStorage reset failed:', e);
    }
  }
};

// ── Audio Controller (Web Audio API Singleton) ──────────────
const TILE_FREQUENCIES = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5

let audioCtx   = null;
let masterGain = null;
let isMuted    = false;

function initAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : 1.0, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }

    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch((err) => {
        console.warn('AudioContext resume deferred:', err);
      });
    }
  } catch (e) {
    console.warn('AudioContext initialization failed:', e);
  }
}

function ensureAudioReady() {
  if (!audioCtx) {
    initAudio();
  } else if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function updateMuteUI() {
  if (muteBtn) {
    muteBtn.classList.toggle('muted', isMuted);
    muteBtn.setAttribute('aria-label', isMuted ? 'Unmute Audio' : 'Mute Audio');
    if (audioIconOn) audioIconOn.classList.toggle('hidden', isMuted);
    if (audioIconOff) audioIconOff.classList.toggle('hidden', !isMuted);
    if (audioLabel) audioLabel.textContent = isMuted ? 'AUDIO OFF' : 'AUDIO ON';
  }
}

function setMuteState(muted, playSound = false) {
  isMuted = muted;
  StorageManager.setMuted(isMuted);

  if (masterGain && audioCtx) {
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(isMuted ? 0.0 : 1.0, audioCtx.currentTime);
  }

  updateMuteUI();

  if (!isMuted && playSound) {
    playUiClickSound();
  }
}

function toggleMute() {
  initAudio();
  setMuteState(!isMuted, true);
}

function playUiClickSound() {
  if (isMuted) return;
  ensureAudioReady();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.035);
  } catch (err) {
    console.warn('UI sound error:', err);
  }
}

function playTileTone(index) {
  if (isMuted) return;
  ensureAudioReady();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const baseFreq = TILE_FREQUENCIES[index] || 261.63;
    const duration = 0.3; // 300ms release envelope

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.015); // Fast attack
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Primary Sine Oscillator
    const oscSine = audioCtx.createOscillator();
    oscSine.type = 'sine';
    oscSine.frequency.setValueAtTime(baseFreq, now);

    // Subtle Triangle Overtone for Warmth
    const oscTri = audioCtx.createOscillator();
    oscTri.type = 'triangle';
    oscTri.frequency.setValueAtTime(baseFreq, now);

    const triGain = audioCtx.createGain();
    triGain.gain.setValueAtTime(0.12, now);

    oscSine.connect(gain);
    oscTri.connect(triGain);
    triGain.connect(gain);
    gain.connect(masterGain);

    oscSine.start(now);
    oscTri.start(now);
    oscSine.stop(now + duration + 0.05);
    oscTri.stop(now + duration + 0.05);
  } catch (err) {
    console.warn('Tile tone error:', err);
  }
}

function playStartSound() {
  if (isMuted) return;
  ensureAudioReady();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const notes = [196.00, 261.63]; // G3 to C4 rising chime

    notes.forEach((freq, i) => {
      const startTime = now + (i * 0.12);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.25);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(startTime);
      osc.stop(startTime + 0.28);
    });
  } catch (err) {
    console.warn('Start sound error:', err);
  }
}

function playRoundCompleteSound() {
  if (isMuted) return;
  ensureAudioReady();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const notes = [523.25, 783.99]; // C5 to G5 uplifting chime

    notes.forEach((freq, i) => {
      const startTime = now + (i * 0.13);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.22, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(startTime);
      osc.stop(startTime + 0.38);
    });
  } catch (err) {
    console.warn('Round complete sound error:', err);
  }
}

function playGameOverSound() {
  if (isMuted) return;
  ensureAudioReady();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const duration = 0.45;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + duration);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  } catch (err) {
    console.warn('Game over sound error:', err);
  }
}

// ── Game State ──────────────────────────────────────────────
let gameState       = State.START_MENU;
let previousState   = null;
let selectedMode    = 'easy';
let difficulty      = DIFFICULTY.easy;
let highScore       = 0;

let sequence        = [];
let playerIndex     = 0;
let score           = 0;
let round           = 0;

// Timer & Sequence Tracking
let allTimers       = [];
let inputTimerId    = null;
let timerAnimFrameId= null;
let inputDeadline   = 0;
let remainingInputTime = 0;

// Sequence playback step tracker for clean pause/resume
let playbackStepIndex = 0;
let playbackTimeoutId = null;
let playbackTileOffId = null;
let playbackStepTargetTime = 0;
let playbackRemainingTime  = 0;
let playbackPhase = 'idle'; // 'flash' | 'pause' | 'idle'

// ── Initialisation ──────────────────────────────────────────
function initApp() {
  // 1. Load preferences and high score from storage
  highScore = StorageManager.getHighScore();
  updateHighScoreDisplay();

  const savedDifficulty = StorageManager.getDifficulty();
  setDifficulty(savedDifficulty, false);

  const savedMuted = StorageManager.getMuted();
  setMuteState(savedMuted, false);

  // 2. Mute button event
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      toggleMute();
    });
  }

  // 3. Difficulty selection buttons
  diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      initAudio();
      playUiClickSound();
      setDifficulty(btn.dataset.mode, true);
    });
  });

  // 4. Start game
  startBtn.addEventListener('click', () => {
    initAudio();
    startGame();
  });

  // 5. Reset saved data
  if (resetDataBtn) {
    resetDataBtn.addEventListener('click', handleResetData);
  }

  // 6. Pause / Resume buttons
  if (pauseBtn) {
    pauseBtn.addEventListener('click', togglePause);
  }
  if (resumeBtn) {
    resumeBtn.addEventListener('click', resumeGame);
  }
  if (abortBtn) {
    abortBtn.addEventListener('click', () => {
      resumeOverlayClose();
      returnToMenu();
    });
  }

  // 7. Keyboard Shortcuts (Space or P for Pause)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key.toLowerCase() === 'p') {
      if (gameState === State.WAITING_FOR_PLAYER || gameState === State.PLAYING_SEQUENCE) {
        e.preventDefault();
        togglePause();
      } else if (gameState === State.PAUSED) {
        e.preventDefault();
        resumeGame();
      }
    }
  });

  // 8. Tile clicks
  tiles.forEach(tile => {
    tile.addEventListener('click', handlePlayerInput);
  });

  // 9. Play again
  playAgainBtn.addEventListener('click', () => {
    initAudio();
    playUiClickSound();
    returnToMenu();
  });

  showScreen('start-menu');
}

// ── Screen Management ───────────────────────────────────────
function showScreen(id) {
  startMenuScreen.classList.toggle('hidden', id !== 'start-menu');
  gameScreen.classList.toggle('hidden', id !== 'game-screen');
  gameOverScreen.classList.toggle('hidden', id !== 'game-over');
  pauseOverlayModal.classList.add('hidden');
}

// ── Difficulty Selection ────────────────────────────────────
function setDifficulty(mode, persist = true) {
  selectedMode = mode;
  difficulty = DIFFICULTY[mode];

  if (persist) {
    StorageManager.setDifficulty(mode);
  }

  diffButtons.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.mode === mode);
  });

  diffDesc.textContent = difficulty.description;
}

// ── High Score Management ───────────────────────────────────
function updateHighScoreDisplay() {
  if (bestScoreDisplay) {
    bestScoreDisplay.textContent = String(highScore);
  }
  if (finalBest) {
    finalBest.textContent = String(highScore);
  }
}

function checkAndUpdateHighScore() {
  if (score > highScore) {
    highScore = score;
    StorageManager.setHighScore(highScore);
    updateHighScoreDisplay();

    // Trigger visual new record badge & glow
    if (newRecordPill) newRecordPill.classList.remove('hidden');
    if (bestCard) bestCard.classList.add('new-record-flash');
    if (finalRecordPill) finalRecordPill.classList.remove('hidden');
    return true;
  }
  return false;
}

// ── Reset Data Handler ──────────────────────────────────────
function handleResetData() {
  initAudio();
  playUiClickSound();

  const confirmed = window.confirm(
    'Are you sure you want to reset all saved scores and preferences?\nThis action cannot be undone.'
  );

  if (!confirmed) return;

  StorageManager.resetAll();

  // Revert runtime values to default
  highScore = 0;
  updateHighScoreDisplay();
  if (newRecordPill) newRecordPill.classList.add('hidden');
  if (bestCard) bestCard.classList.remove('new-record-flash');

  setDifficulty('easy', false);
  setMuteState(false, false);

  // Show subtle toast feedback
  if (toastNotify) {
    toastNotify.classList.remove('hidden');
    setTimeout(() => {
      toastNotify.classList.add('hidden');
    }, 2800);
  }
}

// ── Start Game ──────────────────────────────────────────────
function startGame() {
  clearAllTimers();

  playStartSound();

  sequence        = [];
  playerIndex     = 0;
  score           = 0;
  round           = 0;
  playbackStepIndex = 0;
  playbackPhase   = 'idle';

  difficulty = DIFFICULTY[selectedMode];

  scoreDisplay.textContent = '0';
  roundDisplay.textContent = '1';
  difficultyLabel.textContent = difficulty.label;

  if (newRecordPill) newRecordPill.classList.add('hidden');
  if (bestCard) bestCard.classList.remove('new-record-flash');
  if (finalRecordPill) finalRecordPill.classList.add('hidden');

  updateHighScoreDisplay();
  showScreen('game-screen');
  hideTimerBar();

  const startDelayId = setTimeout(() => {
    nextRound();
  }, 400);
  allTimers.push(startDelayId);
}

// ── Round Progression ───────────────────────────────────────
function nextRound() {
  round++;
  roundDisplay.textContent = String(round);

  addToSequence();
  playbackStepIndex = 0;
  playbackPhase = 'idle';
  playSequence();
}

function addToSequence() {
  const count = (selectedMode === 'expert' && round > 1 && round % 3 === 0) ? 2 : 1;
  for (let i = 0; i < count; i++) {
    sequence.push(Math.floor(Math.random() * 4));
  }
}

// ── Sequence Playback with Suspendable Steps ────────────────
function playSequence() {
  gameState = State.PLAYING_SEQUENCE;
  statusMsg.textContent = 'Watch the pattern\u2026';
  hideTimerBar();

  playNextSequenceStep();
}

function playNextSequenceStep(delayOverride = null) {
  if (gameState !== State.PLAYING_SEQUENCE) return;

  if (playbackStepIndex >= sequence.length) {
    // Sequence fully presented
    playbackPhase = 'idle';
    gameState = State.WAITING_FOR_PLAYER;
    playerIndex = 0;
    statusMsg.textContent = 'Your turn!';
    startInputTimer();
    return;
  }

  const tileIndex = sequence[playbackStepIndex];
  const flashDur = difficulty.flashDuration;
  const pauseDur = difficulty.pauseBetween;

  playbackPhase = 'flash';
  flashTile(tileIndex, flashDur);

  const durationToWait = delayOverride !== null ? delayOverride : (flashDur + pauseDur);
  playbackStepTargetTime = Date.now() + durationToWait;

  playbackTimeoutId = setTimeout(() => {
    if (gameState !== State.PLAYING_SEQUENCE) return;
    playbackStepIndex++;
    playNextSequenceStep();
  }, durationToWait);
  allTimers.push(playbackTimeoutId);
}

function flashTile(index, duration) {
  const tile = tiles[index];
  if (tile) {
    tile.classList.add('active');
  }
  playTileTone(index);

  playbackTileOffId = setTimeout(() => {
    if (tile) {
      tile.classList.remove('active');
    }
  }, duration);
  allTimers.push(playbackTileOffId);
}

// ── Pause and Resume System ─────────────────────────────────
function togglePause() {
  if (gameState === State.PAUSED) {
    resumeGame();
  } else if (gameState === State.PLAYING_SEQUENCE || gameState === State.WAITING_FOR_PLAYER || gameState === State.ROUND_COMPLETE) {
    pauseGame();
  }
}

function pauseGame() {
  if (gameState === State.PAUSED || gameState === State.GAME_OVER) return;

  initAudio();
  playUiClickSound();

  previousState = gameState;
  gameState = State.PAUSED;

  // 1. If currently in WAITING_FOR_PLAYER, freeze input timer
  if (previousState === State.WAITING_FOR_PLAYER) {
    remainingInputTime = Math.max(0, inputDeadline - Date.now());
    clearInputTimer();
  }

  // 2. If currently in PLAYING_SEQUENCE, freeze playback step
  if (previousState === State.PLAYING_SEQUENCE) {
    playbackRemainingTime = Math.max(0, playbackStepTargetTime - Date.now());
    if (playbackTimeoutId !== null) {
      clearTimeout(playbackTimeoutId);
      playbackTimeoutId = null;
    }
    if (playbackTileOffId !== null) {
      clearTimeout(playbackTileOffId);
      playbackTileOffId = null;
    }
    // Remove lingering visual active state so tiles aren't stuck glowing
    tiles.forEach(t => t.classList.remove('active'));
  }

  // 3. Clear general timers safely
  allTimers.forEach(id => clearTimeout(id));
  allTimers = [];

  // 4. Update HUD and show Pause Overlay
  statusMsg.textContent = 'PROTOCOL SUSPENDED';
  if (pauseOverlayModal) {
    pauseOverlayModal.classList.remove('hidden');
  }
  if (pauseBtn) {
    pauseBtn.classList.add('paused');
  }
}

function resumeGame() {
  if (gameState !== State.PAUSED) return;

  initAudio();
  playUiClickSound();

  resumeOverlayClose();

  const resumeState = previousState;
  previousState = null;

  if (resumeState === State.WAITING_FOR_PLAYER) {
    gameState = State.WAITING_FOR_PLAYER;
    statusMsg.textContent = 'Your turn!';

    if (difficulty.inputLimit && remainingInputTime > 0) {
      inputDeadline = Date.now() + remainingInputTime;
      animateTimerBar();

      inputTimerId = setTimeout(() => {
        if (gameState === State.WAITING_FOR_PLAYER) {
          endGame('Time ran out!');
        }
      }, remainingInputTime);
      allTimers.push(inputTimerId);
    }
  } else if (resumeState === State.PLAYING_SEQUENCE) {
    gameState = State.PLAYING_SEQUENCE;
    statusMsg.textContent = 'Watch the pattern\u2026';

    const resumeDelay = Math.max(200, playbackRemainingTime || 400);
    const resumeStepId = setTimeout(() => {
      playNextSequenceStep();
    }, resumeDelay);
    allTimers.push(resumeStepId);
  } else if (resumeState === State.ROUND_COMPLETE) {
    gameState = State.ROUND_COMPLETE;
    statusMsg.textContent = 'Correct! \u2714';
    const nextRoundId = setTimeout(() => {
      if (gameState === State.ROUND_COMPLETE) {
        nextRound();
      }
    }, 400);
    allTimers.push(nextRoundId);
  } else {
    gameState = State.PLAYING_SEQUENCE;
    nextRound();
  }
}

function resumeOverlayClose() {
  if (pauseOverlayModal) {
    pauseOverlayModal.classList.add('hidden');
  }
  if (pauseBtn) {
    pauseBtn.classList.remove('paused');
  }
}

// ── Input Timer ─────────────────────────────────────────────
function startInputTimer() {
  clearInputTimer();

  if (!difficulty.inputLimit) {
    hideTimerBar();
    return;
  }

  showTimerBar();
  inputDeadline = Date.now() + difficulty.inputLimit;

  animateTimerBar();

  inputTimerId = setTimeout(() => {
    if (gameState === State.WAITING_FOR_PLAYER) {
      endGame('Time ran out!');
    }
  }, difficulty.inputLimit);
  allTimers.push(inputTimerId);
}

function resetInputTimerPerClick() {
  if (difficulty.inputLimitType !== 'per-click') return;
  startInputTimer();
}

function clearInputTimer() {
  if (inputTimerId !== null) {
    clearTimeout(inputTimerId);
    inputTimerId = null;
  }
  if (timerAnimFrameId !== null) {
    cancelAnimationFrame(timerAnimFrameId);
    timerAnimFrameId = null;
  }
}

function animateTimerBar() {
  const totalDuration = difficulty.inputLimit;

  function tick() {
    const remaining = inputDeadline - Date.now();
    const fraction = Math.max(0, remaining / totalDuration);

    timerBar.style.width = (fraction * 100) + '%';
    timerBar.style.transition = 'none';

    timerBar.classList.toggle('warning', fraction < 0.3);

    if (fraction > 0 && gameState === State.WAITING_FOR_PLAYER) {
      timerAnimFrameId = requestAnimationFrame(tick);
    }
  }

  timerAnimFrameId = requestAnimationFrame(tick);
}

function showTimerBar() {
  timerBarContainer.classList.remove('hidden');
  timerBar.style.width = '100%';
  timerBar.classList.remove('warning');
}

function hideTimerBar() {
  timerBarContainer.classList.add('hidden');
  clearInputTimer();
}

// ── Player Input ────────────────────────────────────────────
function handlePlayerInput(event) {
  // Input Lock when not waiting for player (e.g. paused, showing sequence)
  if (gameState !== State.WAITING_FOR_PLAYER) return;

  const clickedIndex = Number(event.currentTarget.dataset.index);

  // Visual and audio feedback
  flashTile(clickedIndex, 200);

  if (clickedIndex === sequence[playerIndex]) {
    playerIndex++;

    if (playerIndex === sequence.length) {
      // Full sequence matched
      triggerRoundComplete();
    } else {
      // More tiles to go in this round
      resetInputTimerPerClick();
    }
  } else {
    // Wrong tile - trigger visual error feedback on the offending tile
    const failedTile = tiles[clickedIndex];
    if (failedTile) {
      failedTile.classList.add('error-flash');
      setTimeout(() => failedTile.classList.remove('error-flash'), 400);
    }
    endGame('Wrong tile!');
  }
}

// ── Round Complete ──────────────────────────────────────────
function triggerRoundComplete() {
  gameState = State.ROUND_COMPLETE;
  clearInputTimer();
  hideTimerBar();

  score++;
  scoreDisplay.textContent = String(score);
  statusMsg.textContent = 'Correct! \u2714';

  // Check personal best dynamically during gameplay
  checkAndUpdateHighScore();

  playRoundCompleteSound();

  const id = setTimeout(() => {
    if (gameState !== State.ROUND_COMPLETE) return;
    nextRound();
  }, difficulty.nextRoundDelay);
  allTimers.push(id);
}

// ── Game Over ───────────────────────────────────────────────
function endGame(reason) {
  if (gameState === State.GAME_OVER) return;

  gameState = State.GAME_OVER;
  clearAllTimers();

  playGameOverSound();

  // Final high score check
  const isNewRecord = checkAndUpdateHighScore();

  // Remove lingering highlights
  tiles.forEach(t => t.classList.remove('active'));
  hideTimerBar();

  // Populate stats
  finalScore.textContent      = String(score);
  finalBest.textContent       = String(highScore);
  finalRound.textContent      = String(round);
  finalDifficulty.textContent = difficulty.label;
  gameOverReason.textContent  = reason || '';

  if (finalRecordPill) {
    finalRecordPill.classList.toggle('hidden', !isNewRecord);
  }

  showScreen('game-over');
}

// ── Return to Menu ──────────────────────────────────────────
function returnToMenu() {
  clearAllTimers();
  resumeOverlayClose();
  gameState = State.START_MENU;
  showScreen('start-menu');
}

// ── Timer Cleanup ───────────────────────────────────────────
function clearAllTimers() {
  allTimers.forEach(id => clearTimeout(id));
  allTimers = [];
  if (playbackTimeoutId !== null) {
    clearTimeout(playbackTimeoutId);
    playbackTimeoutId = null;
  }
  if (playbackTileOffId !== null) {
    clearTimeout(playbackTileOffId);
    playbackTileOffId = null;
  }
  clearInputTimer();
  // Ensure visual tiles never remain stuck in active state
  tiles.forEach(tile => {
    tile.classList.remove('active');
    tile.classList.remove('error-flash');
  });
}

// ── Boot ────────────────────────────────────────────────────
initApp();
