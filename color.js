
import { defaults, palettes, stages } from './state.js';
import { loadDraft, saveDraft, storageMessage, key } from './storage.js';
import { renderBrand, showStorageNotice } from './brand.js';

const $ = id => document.getElementById(id);

const paletteInfo = {
  'blue-static': {
    name: 'Blue Static',
    description: 'Чистая графика, контраст и визуальная точность.'
  },
  'acid-tape': {
    name: 'Acid Tape',
    description: 'Приглушённая основа и кислотный акцент.'
  },
  'ultraviolet-noise': {
    name: 'Ultraviolet Noise',
    description: 'Тёмная основа и выразительный фиолетовый цвет.'
  }
};

const colorRoles = [
  {
    key: 'background',
    label: 'Фон',
    description: 'Основной цвет поверхности и пространства.'
  },
  {
    key: 'text',
    label: 'Текст',
    description: 'Главный цвет заголовков и текстовых элементов.'
  },
  {
    key: 'accent',
    label: 'Акцент',
    description: 'Выделение важных элементов и кнопок.'
  },
  {
    key: 'secondary',
    label: 'Дополнительный',
    description: 'Второстепенные графические элементы.'
  },
  {
    key: 'muted',
    label: 'Приглушённый',
    description: 'Вспомогательные подписи и детали.'
  }
];

let draft = loadDraft();

function getPaletteId() {
  return Object.hasOwn(palettes, draft.paletteId)
    ? draft.paletteId
    : defaults.paletteId;
}

function applyPalette(id) {
  const palette = palettes[id];

  const root = document.documentElement;

  root.style.setProperty('--background', palette.background);
  root.style.setProperty('--text', palette.text);
  root.style.setProperty('--accent', palette.accent);
  root.style.setProperty('--secondary', palette.secondary);
  root.style.setProperty('--muted', palette.muted);
  root.style.setProperty('--line', `${palette.text}59`);

  const previewButton = document.querySelector('.preview-button');

  const buttonTextColors = {
  'blue-static': '#FFFFFF',
  'acid-tape': '#111111',
  'ultraviolet-noise': '#100a23'
};

if (previewButton) {
  previewButton.style.color = buttonTextColors[id];
}
}

function renderPaletteButtons() {
  const selected = getPaletteId();

  document.querySelectorAll('[data-palette]').forEach(button => {
    const active = button.dataset.palette === selected;

    button.setAttribute('aria-pressed', String(active));

    const status = button.querySelector('.palette-status');

    if (status) {
      status.textContent = active ? 'SELECTED' : 'SELECT';
    }
  });
}

function renderSwatches() {
  const container = $('color-swatches');
  const palette = palettes[getPaletteId()];

  container.replaceChildren();

  colorRoles.forEach(role => {
    const color = palette[role.key];

    const card = document.createElement('div');
    card.className = 'color-swatch';

    const sample = document.createElement('span');
    sample.className = 'swatch-color';
    sample.style.setProperty('--swatch', color);
    sample.setAttribute('aria-hidden', 'true');

    const title = document.createElement('span');
    title.className = 'swatch-role';
    title.textContent = role.label;

    const hex = document.createElement('span');
    hex.className = 'swatch-hex';
    hex.textContent = color.toUpperCase();

    const description = document.createElement('span');
    description.className = 'swatch-description';
    description.textContent = role.description;

    card.append(sample, title, hex, description);
    container.append(card);
  });
}

function render() {
  const id = getPaletteId();

  applyPalette(id);
  renderPaletteButtons();
  renderSwatches();
  renderBrand(draft);
  showStorageNotice(storageMessage);
}

function selectPalette(id) {
  if (!Object.hasOwn(palettes, id)) return;

  draft = saveDraft({ paletteId: id });

  render();
}

document.querySelectorAll('[data-palette]').forEach(button => {
  button.addEventListener('click', () => {
    selectPalette(button.dataset.palette);
  });
});

// Open the next stage only when it is marked ready in state.js.
const nextStage = stages.find(stage => stage.id === 'result');

if (nextStage?.ready) {
  const next = $('next-stage');

  next.href = nextStage.file;
  next.removeAttribute('aria-disabled');
  next.removeAttribute('tabindex');

  $('next-stage-note').textContent =
    'Палитра выбрана. Можно перейти к итоговым макетам.';
}

// Restore changes made on another page or browser tab.
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    draft = loadDraft();
    render();
  }
});

window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;

  draft = loadDraft();
  render();
});

render();

document.fonts.ready.then(() => renderBrand(draft));
