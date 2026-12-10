import {defaults, fonts, stages} from './state.js';
import {loadDraft, saveDraft, storageMessage, key} from './storage.js';
import {renderBrand, showStorageNotice} from './brand.js';

const $ = id => document.getElementById(id);
const ranges = {
  nunito: {min:200, max:1000},
  golos: {min:400, max:900},
  unbounded: {min:200, max:900}
};
const selectButtons = Array.from(document.querySelectorAll('[data-select-font]'));
let draft = loadDraft();
let lastStatus = 'Черновик загружен';

function selectedFont() {
  return Object.hasOwn(fonts, draft.fontId) ? draft.fontId : defaults.fontId;
}
function clampWeight(value, id) {
  const {min, max} = ranges[id] || ranges[defaults.fontId];
  const number = Number(value);
  return Math.max(min, Math.min(max, Number.isFinite(number) ? Math.round(number / 100) * 100 : max));
}
function clampSize(value) {
  const number = Number(value);
  return Math.max(24, Math.min(128, Number.isFinite(number) ? Math.round(number / 2) * 2 : defaults.fontSize));
}
function render({syncText = true} = {}) {
  const id = selectedFont();
  const family = fonts[id];
  const weight = clampWeight(draft.fontWeight, id);
  const size = clampSize(draft.fontSize);
  const {min, max} = ranges[id];

  $('font').value = id;
  $('font-size').value = String(size);
  $('font-weight').min = String(min);
  $('font-weight').max = String(max);
  $('font-weight').value = String(weight);
  $('size-value').textContent = `${size} PX`;
  $('weight-value').textContent = String(weight);
  $('weight-min').textContent = `${min} / LIGHT`;
  $('weight-max').textContent = `${max} / ${id === 'nunito' ? 'BLACK' : 'BOLD'}`;
  if (syncText) $('preview-text').value = draft.previewText || defaults.previewText;

  const sample = $('live-sample');
  sample.textContent = draft.previewText || defaults.previewText;
  sample.style.fontFamily = `"${family}", Arial, sans-serif`;
  sample.style.fontWeight = String(weight);
  // The actual saved size is exact on desktop, with a viewport cap on narrow screens.
  sample.style.fontSize = `min(${size}px, max(24px, 17vw))`;
  $('sample-family').textContent = `${family.toUpperCase()} / ${size} PX`;
  selectButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.selectFont === id)));

  // All brand lockups use the team's common renderer and saved brand copy.
  renderBrand(draft);
  showStorageNotice(storageMessage);
  $('save-status').textContent = storageMessage ? 'Проверьте уведомление о сохранении' : lastStatus;
  $('save-status').classList.toggle('is-error', Boolean(storageMessage));
}
function persist(patch, options) {
  draft = saveDraft(patch);
  lastStatus = storageMessage ? 'Изменения доступны только на этой странице' : 'Черновик сохранён';
  render(options);
}
function setFont(id) {
  if (!Object.hasOwn(fonts, id)) return;
  const weight = clampWeight(draft.fontWeight, id);
  $('preview-error').textContent = '';
  persist({fontId:id, fontWeight:weight});
}

$('font').addEventListener('change', event => setFont(event.target.value));
for (const button of selectButtons) button.addEventListener('click', () => setFont(button.dataset.selectFont));
$('preview-text').addEventListener('input', event => {
  const value = event.target.value;
  if (!value.trim()) {
    $('preview-error').textContent = 'Введите текст. В образце остаётся последний сохранённый вариант.';
    lastStatus = 'Показан последний корректный текст';
    render({syncText:false});
    return;
  }
  $('preview-error').textContent = '';
  persist({previewText:value}, {syncText:false});
});
$('font-size').addEventListener('input', event => persist({fontSize:clampSize(event.target.value)}));
$('font-weight').addEventListener('input', event => persist({fontWeight:clampWeight(event.target.value, selectedFont())}));
$('reset-type').addEventListener('click', () => {
  $('preview-error').textContent = '';
  persist({fontId:defaults.fontId, fontSize:defaults.fontSize, fontWeight:defaults.fontWeight, previewText:defaults.previewText});
});
$('type-controls').addEventListener('submit', event => event.preventDefault());

// A team stage is clickable only after the lead marks it ready in state.js.
for (const placeholder of document.querySelectorAll('[data-stage]')) {
  const stage = stages.find(item => item.id === placeholder.dataset.stage);
  if (!stage?.ready) continue;
  const link = document.createElement('a');
  link.className = placeholder.className;
  link.href = stage.file;
  link.textContent = placeholder.textContent;
  placeholder.replaceWith(link);
}
const next = stages.find(stage => stage.id === 'color');
if (next?.ready) {
  $('next-stage').href = next.file;
  $('next-stage').removeAttribute('aria-disabled');
  $('next-stage').removeAttribute('tabindex');
  $('next-stage-note').textContent = 'Дальше — палитры и настроение бренда.';
}

render();
document.fonts.ready.then(() => renderBrand(draft));
window.addEventListener('pageshow', event => {
  if (event.persisted) { draft = loadDraft(); lastStatus = 'Черновик восстановлен'; render(); }
});
window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;
  draft = loadDraft();
  lastStatus = 'Черновик обновлён';
  $('preview-error').textContent = '';
  render();
});
