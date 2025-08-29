// Estado global simple
const state = {
  mode: 'lessons', // 'lessons' | 'paragraphs'
  layout: 'es', // 'es' | 'en'
  keyboardScale: 1,
  keyboardFormFactor: '100', // '100' | 'tkl' | '75' | '65' | '60'
  paragraphSize: 'medium', // 'short' | 'medium' | 'long'
  paragraphSource: 'builtin', // 'builtin' | 'custom'
  lessonIndex: 0,
  startedAt: null,
  isRunning: false,
  timerId: null,
  targetText: '',
  inputText: '',
  errorCount: 0,
  lastWpmSampleAt: null,
  customParagraphs: [],
  // settings & stats
  sounds: 'off', // eliminado de la UI, se forzará 'off'
  countdown: 'off', // cuenta atrás eliminada
  goalWpm: 0,
  goalAcc: 0,
  bestWpm: 0,
  bestAcc: 0,
  history: [], // eliminado de la UI
};

// Lecciones básicas (desde 0): filas y combinaciones comunes
const LESSONS = [
  // Fila base manos índice: f y j
  'ffff jjjj ff jj fj jf f j',
  // Fila base completa (ES)
  'asdf jklñ asdf jklñ as df jk lñ',
  // Repeticiones por dedo
  'aa ss dd ff jj kk ll ññ aa ss dd ff jj kk ll ññ',
  // Extensiones hacia fila superior
  'r t g h v b r t g h v b',
  // Fila superior completa
  'qwert yuiop qwe rty uio p',
  // Fila inferior
  'zxcv bnm zxc vbn m',
  // Mezcla simple
  'hola saldo faldan sol falta halda salon',
  // Símbolos y puntuación (ES)
  '.,;: ¿? ¡! - — " " ( )',
  // Números
  '12345 67890 112233 445566 778899 00',
];

// Corpus de párrafos
const PARAGRAPHS_ES = {
  short: [
    'Escribe con calma y precisión. La velocidad llega con la práctica.',
    'La postura y el ritmo constante mejoran tu mecanografía cada día.',
    'Las manos descansan en ASDF JKLÑ. Evita mirar las teclas.',
    'Mantén la espalda recta y los hombros relajados al escribir.',
  ],
  medium: [
    'La mecanografía eficiente combina técnica y concentración. Mantén las manos en fila base y mira la pantalla, no el teclado. Los errores son parte del proceso. Corrige con suavidad y continúa. Con constancia, notarás progreso real en pocas sesiones.',
    'Practicar cinco minutos al día es mejor que sesiones largas y ocasionales. Empieza lento, busca precisión y sube el ritmo cuando no cometas errores frecuentes.',
    'Para escribir bien, coordina respiración y ritmo. Haz pausas cortas, sacude las manos y vuelve con atención renovada. El progreso será estable.',
  ],
  long: [
    'La habilidad de escribir sin mirar el teclado es una ventaja en cualquier entorno profesional. Permite comunicar ideas con fluidez, sin interrupciones por búsquedas de teclas. Para desarrollarla, practica a diario con textos variados. Enfócate primero en la precisión, luego en la velocidad. Ajusta la posición de las muñecas y mantén una respiración tranquila. Así, cada sesión aporta confianza y mejora.',
    'Escribir rápido no es solo mover los dedos con prisa. También es economizar el esfuerzo, reducir tensiones y mantener la mente enfocada en el mensaje. La técnica correcta evita lesiones y hace que el hábito sea sostenible con el tiempo.',
  ],
};

const PARAGRAPHS_EN = {
  short: [
    'Type calmly and accurately. Speed comes with practice.',
    'Posture and steady rhythm improve your typing every day.',
    'Hands rest on ASDF JKL;. Avoid looking at the keys.',
    'Keep your back straight and shoulders relaxed while typing.',
  ],
  medium: [
    'Efficient typing blends technique and focus. Keep your fingers on home row and look at the screen, not the keyboard. Errors are part of the process. Gently correct them and continue. With consistency, progress appears in just a few sessions.',
    'Practicing five minutes a day beats rare long sessions. Start slow, aim for accuracy, then increase speed when mistakes are rare.',
    'Coordinate breathing and rhythm. Take short breaks, shake your hands, and return with fresh attention. Progress will be steady.',
  ],
  long: [
    'The ability to type without looking at the keyboard is an advantage in any professional setting. It lets you express ideas fluently, without interruptions. To develop it, practice daily with varied texts. Focus on accuracy first, then speed. Adjust wrist position and breathe calmly. Each session builds confidence and improvement.',
    'Speed is not about rushing. It is about economy of motion, low tension, and keeping your mind on the message. Proper technique prevents strain and makes the habit sustainable over time.',
  ],
};

// Layouts de teclado mínimos para visualización (no captura física de tecla)
const KEYBOARD_LAYOUTS = {
  es: [
    ['Esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12'],
    ['º','1','2','3','4','5','6','7','8','9','0','\'','¡','←'],
    ['Tab','q','w','e','r','t','y','u','i','o','p','`','+'],
    ['BloqMayús','a','s','d','f','g','h','j','k','l','ñ','´','Enter'],
    ['Shift','<','z','x','c','v','b','n','m',',','.','-','Shift'],
    ['Ctrl','Win','Alt','Espacio','AltGr','Menu','Ctrl']
  ],
  en: [
    ['Esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12'],
    ['`','1','2','3','4','5','6','7','8','9','0','-','=','←'],
    ['Tab','q','w','e','r','t','y','u','i','o','p','[',']','\\'],
    ['Caps','a','s','d','f','g','h','j','k','l',';','\'','Enter'],
    ['Shift','z','x','c','v','b','n','m',',','.','/','Shift'],
    ['Ctrl','Win','Alt','Space','AltGr','Menu','Ctrl']
  ]
};

function savePrefs() {
  const prefs = {
    mode: state.mode,
    layout: state.layout,
    keyboardScale: state.keyboardScale,
    keyboardFormFactor: state.keyboardFormFactor,
    paragraphSize: state.paragraphSize,
    paragraphSource: state.paragraphSource,
    lessonIndex: state.lessonIndex,
    customParagraphs: state.customParagraphs,
    sounds: 'off',
    countdown: state.countdown,
    goalWpm: state.goalWpm,
    goalAcc: state.goalAcc,
    // mejores/historial ya no se muestran
  };
  localStorage.setItem('typing.prefs', JSON.stringify(prefs));
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem('typing.prefs');
    if (!raw) return;
    const prefs = JSON.parse(raw);
    Object.assign(state, prefs);
  } catch {}
}

function chooseText() {
  if (state.mode === 'lessons') {
    const idx = Math.max(0, Math.min(LESSONS.length - 1, state.lessonIndex));
    return LESSONS[idx];
  }
  if (state.paragraphSource === 'custom' && state.customParagraphs.length) {
    return state.customParagraphs[Math.floor(Math.random() * state.customParagraphs.length)];
  }
  const corpus = state.layout === 'es' ? PARAGRAPHS_ES : PARAGRAPHS_EN;
  const list = corpus[state.paragraphSize] || corpus.medium;
  return list[Math.floor(Math.random() * list.length)];
}

function renderTargetText() {
  const container = document.getElementById('text-container');
  container.innerHTML = '';
  const text = state.targetText;
  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.className = 'char';
    span.dataset.index = String(i);
    span.textContent = text[i];
    container.appendChild(span);
  }
  updateCursor(0);
}

function updateCursor(index) {
  const chars = document.querySelectorAll('.text-container .char');
  chars.forEach(c => c.classList.remove('current'));
  if (index < chars.length) {
    chars[index].classList.add('current');
    scrollCharIntoView(chars[index]);
  }
}

function scrollCharIntoView(node) {
  const container = document.getElementById('text-container');
  const rect = node.getBoundingClientRect();
  const cRect = container.getBoundingClientRect();
  if (rect.bottom > cRect.bottom) container.scrollTop += rect.bottom - cRect.bottom + 24;
  if (rect.top < cRect.top) container.scrollTop -= cRect.top - rect.top + 24;
}

function resetSession(newText = true) {
  state.startedAt = null;
  state.isRunning = false;
  state.inputText = '';
  state.errorCount = 0;
  if (state.timerId) cancelAnimationFrame(state.timerId);
  state.timerId = null;
  document.getElementById('metric-wpm').textContent = '0';
  document.getElementById('metric-accuracy').textContent = '100%';
  document.getElementById('metric-errors').textContent = '0';
  document.getElementById('metric-time').textContent = '0.0s';
  if (newText) {
    state.targetText = chooseText();
  }
  renderTargetText();
  highlightProgress();
  updateNextKeyHighlight();
}

function startIfNeeded() {
  if (!state.isRunning) {
    const begin = () => {
      state.startedAt = performance.now();
      state.isRunning = true;
      state.lastWpmSampleAt = state.startedAt;
      tick();
    };
    begin();
  }
}

function tick() {
  if (!state.isRunning) return;
  const now = performance.now();
  const elapsedMin = (now - state.startedAt) / 60000;
  const chars = Math.max(0, state.inputText.length - state.errorCount);
  const wpm = elapsedMin > 0 ? Math.round((chars / 5) / elapsedMin) : 0;
  const accuracy = state.inputText.length === 0 ? 100 : Math.max(0, Math.round((1 - state.errorCount / state.inputText.length) * 100));
  document.getElementById('metric-wpm').textContent = String(wpm);
  document.getElementById('metric-accuracy').textContent = `${accuracy}%`;
  document.getElementById('metric-errors').textContent = String(state.errorCount);
  document.getElementById('metric-time').textContent = `${((now - state.startedAt)/1000).toFixed(1)}s`;
  if (state.inputText.length >= state.targetText.length) {
    state.isRunning = false;
    // sesión finalizada - generar nuevo texto automáticamente
    setTimeout(() => {
      if (state.mode === 'lessons') {
        state.lessonIndex = (state.lessonIndex + 1) % LESSONS.length;
      }
      resetSession();
      savePrefs();
    }, 1000); // pausa de 1 segundo antes del siguiente
    return;
  }
  state.timerId = requestAnimationFrame(tick);
}

function handleInput(char) {
  startIfNeeded();
  const idx = state.inputText.length;
  const expected = state.targetText[idx] || '';
  state.inputText += char;
  if (char !== expected) state.errorCount += 1;
  highlightProgress();
  updateCursor(idx + 1);
  updateNextKeyHighlight();
}

function handleBackspace() {
  if (!state.inputText.length) return;
  const lastIdx = state.inputText.length - 1;
  const expected = state.targetText[lastIdx] || '';
  const wasIncorrect = state.inputText[lastIdx] !== expected;
  if (wasIncorrect) state.errorCount = Math.max(0, state.errorCount - 1);
  state.inputText = state.inputText.slice(0, -1);
  highlightProgress();
  updateCursor(state.inputText.length);
  updateNextKeyHighlight();
}

function highlightProgress() {
  const chars = document.querySelectorAll('.text-container .char');
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const typed = state.inputText[i];
    c.classList.remove('correct','incorrect','word-error');
    if (typed === undefined) continue;
    if (typed === state.targetText[i]) {
      c.classList.add('correct');
    } else {
      c.classList.add('incorrect');
      // marcar palabra con error
      if (state.targetText[i] !== ' ') {
        // expandir a límites de palabra
        let l = i; while (l > 0 && state.targetText[l] !== ' ') l--;
        let r = i; while (r < state.targetText.length && state.targetText[r] !== ' ') r++;
        for (let k = l; k < r; k++) {
          if (chars[k]) chars[k].classList.add('word-error');
        }
      }
    }
  }
}

function renderKeyboard() {
  const wrapper = document.getElementById('keyboard');
  wrapper.innerHTML = '';
  // Clonar layout base
  let rows = KEYBOARD_LAYOUTS[state.layout].map(r => [...r]);
  // Aplicar factor de forma
  const ff = state.keyboardFormFactor;
  if (ff === 'tkl') {
    // eliminar numpad (en esta vista base no hay numpad, pero podríamos ajustar fila superior)
  } else if (ff === '75') {
    // compactar: eliminar algunas teclas de función y acortar espacio
    rows[0] = rows[0].slice(0, 12);
  } else if (ff === '65') {
    rows[0] = rows[0].slice(0, 10);
    // acortar fila inferior: reducir espacio
  } else if (ff === '60') {
    rows[0] = rows[0].slice(0, 1); // solo Esc
    // eliminar teclas de navegación (no representadas) y dejar espacio compacto
  }
  rows.forEach((row, rowIndex) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'key-row';
    row.forEach((label) => {
      const keyEl = document.createElement('div');
      keyEl.className = 'key';
      keyEl.textContent = label;
      if (['Tab','Caps','BloqMayús','Shift','Enter','Ctrl','Alt','AltGr','Win','Menu','Espacio','Space','←'].includes(label)) {
        keyEl.classList.add('function');
      }
      if (label === 'Espacio' || label === 'Space') keyEl.classList.add('space');
      rowEl.appendChild(keyEl);
    });
    wrapper.appendChild(rowEl);
  });
  wrapper.style.transform = `scale(${state.keyboardScale})`;
}

function updateNextKeyHighlight() {
  const wrapper = document.getElementById('keyboard');
  wrapper.querySelectorAll('.key').forEach(k => k.classList.remove('next'));
  const next = state.targetText[state.inputText.length] || '';
  if (!next) return;
  // Búsqueda simple por etiqueta igual al carácter en minúscula
  const key = Array.from(wrapper.querySelectorAll('.key')).find(k => (k.textContent || '').toLowerCase() === next.toLowerCase());
  if (key) key.classList.add('next');
}

function flashPressedKey(label) {
  const wrapper = document.getElementById('keyboard');
  const key = Array.from(wrapper.querySelectorAll('.key')).find(k => (k.textContent || '').toLowerCase() === (label || '').toLowerCase());
  if (!key) return;
  key.classList.add('pressed');
  setTimeout(() => key.classList.remove('pressed'), 120);
}

function bindEvents() {
  const input = document.getElementById('hidden-input');
  const textContainer = document.getElementById('text-container');
  textContainer.addEventListener('keydown', (e) => {
    input.focus();
  });
  document.addEventListener('keydown', (e) => {
    // atajos
    if (e.ctrlKey && !e.shiftKey && !e.altKey) {
      if (e.key.toLowerCase() === 'n') { document.getElementById('btn-new').click(); e.preventDefault(); return; }
      if (e.key.toLowerCase() === 'r') { document.getElementById('btn-reset').click(); e.preventDefault(); return; }
      if (e.key.toLowerCase() === 'p') { document.getElementById('btn-pause').click(); e.preventDefault(); return; }
    }
    if (e.key === 'Escape') {
      state.isRunning = false;
      e.preventDefault();
      return;
    }
    if (e.key === 'Backspace') {
      handleBackspace();
      flashPressedKey('←');
      e.preventDefault();
      return;
    }
    if (e.key.length === 1) {
      handleInput(e.key);
      flashPressedKey(e.key);
      e.preventDefault();
      return;
    }
  });

  // Controles UI
  const modeSelect = document.getElementById('mode-select');
  const layoutSelect = document.getElementById('layout-select');
  const kSize = document.getElementById('keyboard-size');
  const kForm = document.getElementById('keyboard-formfactor');
  const pSize = document.getElementById('paragraph-size');
  const pSource = document.getElementById('paragraph-source');
  const pSizeWrap = document.getElementById('paragraph-size-wrapper');
  const pSourceWrap = document.getElementById('paragraph-source-wrapper');
  const btnNew = document.getElementById('btn-new');
  const btnReset = document.getElementById('btn-reset');
  const btnPause = document.getElementById('btn-pause');
  const customCard = document.getElementById('custom-card');
  const customInput = document.getElementById('custom-input');
  const btnAddCustom = document.getElementById('btn-add-custom');
  const btnClearCustom = document.getElementById('btn-clear-custom');
  const customPreview = document.getElementById('custom-preview');

  modeSelect.addEventListener('change', () => {
    state.mode = modeSelect.value;
    const isParagraphs = state.mode !== 'lessons';
    pSizeWrap.classList.toggle('hidden', !isParagraphs);
    pSourceWrap.classList.toggle('hidden', !isParagraphs);
    customCard.classList.toggle('hidden', !(isParagraphs && state.paragraphSource === 'custom'));
    resetSession();
    savePrefs();
  });
  layoutSelect.addEventListener('change', () => {
    state.layout = layoutSelect.value;
    renderKeyboard();
    resetSession();
    savePrefs();
  });
  kSize.addEventListener('change', () => {
    state.keyboardScale = Number(kSize.value);
    document.getElementById('keyboard').style.transform = `scale(${state.keyboardScale})`;
    savePrefs();
  });
  kForm.addEventListener('change', () => {
    state.keyboardFormFactor = kForm.value;
    renderKeyboard();
    savePrefs();
  });
  pSize.addEventListener('change', () => {
    state.paragraphSize = pSize.value;
    if (state.mode === 'paragraphs') resetSession();
    savePrefs();
  });
  pSource.addEventListener('change', () => {
    state.paragraphSource = pSource.value;
    customCard.classList.toggle('hidden', !(state.mode === 'paragraphs' && state.paragraphSource === 'custom'));
    resetSession();
    savePrefs();
  });
  btnNew.addEventListener('click', () => {
    if (state.mode === 'lessons') state.lessonIndex = (state.lessonIndex + 1) % LESSONS.length;
    resetSession();
    savePrefs();
  });
  btnReset.addEventListener('click', () => {
    resetSession(false);
  });
  btnPause.addEventListener('click', () => {
    state.isRunning = !state.isRunning;
    if (state.isRunning) {
      // reanudar ajustando startedAt para no sumar pausa
      state.startedAt = performance.now() - (parseFloat(document.getElementById('metric-time').textContent) * 1000);
      tick();
      btnPause.textContent = 'Pausar';
    } else {
      btnPause.textContent = 'Reanudar';
    }
  });

  const capsToggle = document.getElementById('caps-visual');
  capsToggle.addEventListener('change', () => {
    document.getElementById('keyboard').classList.toggle('caps', capsToggle.checked);
  });

  // ajustes
  // cuenta atrás eliminada

  function refreshCustomPreview() {
    customPreview.innerHTML = '';
    document.getElementById('custom-count').textContent = String(state.customParagraphs.length);
    state.customParagraphs.forEach((text, i) => {
      const item = document.createElement('div');
      item.className = 'custom-item';
      const content = document.createElement('div');
      content.textContent = text.length > 140 ? text.slice(0, 140) + '…' : text;
      const actions = document.createElement('div');
      actions.className = 'actions';
      const useBtn = document.createElement('button');
      useBtn.className = 'btn primary';
      useBtn.textContent = 'Usar';
      useBtn.addEventListener('click', () => {
        state.mode = 'paragraphs';
        state.paragraphSource = 'custom';
        state.targetText = text;
        document.getElementById('mode-select').value = 'paragraphs';
        document.getElementById('paragraph-source').value = 'custom';
        resetSession(false);
        savePrefs();
      });
      const delBtn = document.createElement('button');
      delBtn.className = 'btn';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => {
        state.customParagraphs.splice(i, 1);
        savePrefs();
        refreshCustomPreview();
      });
      actions.appendChild(useBtn);
      actions.appendChild(delBtn);
      item.appendChild(content);
      item.appendChild(actions);
      customPreview.appendChild(item);
    });
  }
  btnAddCustom.addEventListener('click', () => {
    const text = (customInput.value || '').trim();
    if (!text) return;
    state.customParagraphs.push(text);
    customInput.value = '';
    savePrefs();
    refreshCustomPreview();
  });
  btnClearCustom.addEventListener('click', () => {
    state.customParagraphs = [];
    savePrefs();
    refreshCustomPreview();
  });

  refreshCustomPreview();
}

function init() {
  loadPrefs();
  // set UI
  document.getElementById('mode-select').value = state.mode;
  document.getElementById('layout-select').value = state.layout;
  document.getElementById('keyboard-size').value = String(state.keyboardScale || 1);
  document.getElementById('keyboard-formfactor').value = state.keyboardFormFactor;
  document.getElementById('paragraph-size').value = state.paragraphSize;
  document.getElementById('paragraph-size-wrapper').classList.toggle('hidden', state.mode !== 'paragraphs');
  document.getElementById('paragraph-source').value = state.paragraphSource;
  document.getElementById('paragraph-source-wrapper').classList.toggle('hidden', state.mode !== 'paragraphs');
  document.getElementById('custom-card').classList.toggle('hidden', !(state.mode === 'paragraphs' && state.paragraphSource === 'custom'));
  // sin cuenta atrás
  const gw = document.getElementById('goal-wpm');
  if (gw) gw.value = String(state.goalWpm || 0);
  const ga = document.getElementById('goal-acc');
  if (ga) ga.value = String(state.goalAcc || 0);

  renderKeyboard();
  resetSession();
  bindEvents();
}

document.addEventListener('DOMContentLoaded', init);

// historial eliminado

// sonido click simple (web audio)
let clickCtx, clickBuf;
function initAudio() {
  try {
    clickCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {}
}
function playClick() {
  if (!clickCtx) { initAudio(); }
  if (!clickCtx) return;
  const o = clickCtx.createOscillator();
  const g = clickCtx.createGain();
  o.type = 'square';
  o.frequency.value = 240;
  g.gain.value = 0.02;
  o.connect(g); g.connect(clickCtx.destination);
  o.start();
  setTimeout(() => { o.stop(); o.disconnect(); g.disconnect(); }, 40);
}


