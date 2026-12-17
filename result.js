
import { defaults, palettes, fonts } from './state.js';
import { loadDraft, saveDraft, storageMessage, key } from './storage.js';
import { renderBrand, showStorageNotice } from './brand.js';

const $ = id => document.getElementById(id);

const paletteNames = {
  'blue-static': 'Blue Static',
  'acid-tape': 'Acid Tape',
  'ultraviolet-noise': 'Ultraviolet Noise'
};

const colorLabels = {
  background: 'Фон',
  text: 'Текст',
  accent: 'Акцент',
  secondary: 'Дополнительный',
  muted: 'Приглушённый'
};

let draft = loadDraft();

function getPaletteId() {
  return Object.hasOwn(palettes, draft.paletteId)
    ? draft.paletteId
    : defaults.paletteId;
}

function getLayoutId() {
  return draft.layoutId === 'alternate' ? 'alternate' : 'poster';
}

// Применяем выбранную палитру ко всей странице.
function applyPalette() {
    const palette = palettes[getPaletteId()];
  const onAccent = {
  'blue-static': '#ffffff',
  'acid-tape': '#111111',
  'ultraviolet-noise': '#100a23'
};

document.documentElement.style.setProperty(
  '--on-accent',
  onAccent[getPaletteId()]
);
    const root = document.documentElement;

  root.style.setProperty('--background', palette.background);
  root.style.setProperty('--text', palette.text);
  root.style.setProperty('--accent', palette.accent);
  root.style.setProperty('--secondary', palette.secondary);
  root.style.setProperty('--muted', palette.muted);
  root.style.setProperty('--line', `${palette.text}59`);
}

// Показываем настройки бренда.
function renderSummary() {
  $('summary-name').textContent = draft.name || defaults.name;

  const fontId = Object.hasOwn(fonts, draft.fontId)
    ? draft.fontId
    : defaults.fontId;

  $('summary-font').textContent = fonts[fontId];
  $('summary-weight').textContent = String(
    draft.fontWeight || defaults.fontWeight
  );

  $('summary-palette').textContent = paletteNames[getPaletteId()];

  const container = $('summary-colors');
  const palette = palettes[getPaletteId()];

  container.replaceChildren();

  Object.entries(colorLabels).forEach(([key, label]) => {
    const item = document.createElement('div');
    item.className = 'summary-color';

    const sample = document.createElement('span');
    sample.className = 'summary-color-sample';
    sample.style.setProperty('--swatch', palette[key]);
    sample.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = `${label} — ${palette[key].toUpperCase()}`;

    item.append(sample, text);
    container.append(item);
  });
}

// Переключаем композиции обоих носителей.
function renderLayout() {
  const layoutId = getLayoutId();
  const artworks = $('result-artworks');

  artworks.dataset.layout = layoutId;

  document.querySelectorAll('[data-layout]').forEach(button => {
    const active = button.dataset.layout === layoutId;
    button.setAttribute('aria-pressed', String(active));
  });
}

// Обновляем всю страницу.
function render() {
  applyPalette();
  renderSummary();
  for (const field of ['name', 'slogan', 'audience', 'goal', 'character']) {
    $(`print-brief-${field}`).textContent = draft[field] || defaults[field];
  }
  renderLayout();
  renderBrand(draft);
  showStorageNotice(storageMessage);
}

// Сохраняем выбранную композицию в общий черновик.
function selectLayout(id) {
  if (id !== 'poster' && id !== 'alternate') return;

  draft = saveDraft({ layoutId: id });

  render();
}

// Обработчики переключателей.
document.querySelectorAll('[data-layout]').forEach(button => {
  button.addEventListener('click', () => {
    selectLayout(button.dataset.layout);
  });
});

// Печать и сохранение в PDF.
$('print-button').addEventListener('click', () => {
  window.print();
});

// Восстановление данных после возврата на страницу.
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    draft = loadDraft();
    render();
  }
});

// Обновление при изменении черновика в другой вкладке.
window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;

  draft = loadDraft();
  render();
});

render();

document.fonts.ready.then(() => renderBrand(draft));
