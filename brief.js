import {defaults, stages} from './state.js';
import {loadDraft, saveDraft, storageMessage, key} from './storage.js';
import {renderBrand, showStorageNotice} from './brand.js';

let state = loadDraft();
const fields = ['name', 'slogan'];
const get = id => document.getElementById(id);
let statusTimer;

function render() {
  renderBrand(state);
  for (const item of document.querySelectorAll('[data-field]')) item.textContent = state[item.dataset.field];
  showStorageNotice(storageMessage);
}

function fill() {
  for (const field of fields) {
    get(field).value = state[field];
    get(field).setAttribute('aria-invalid', 'false');
    get(field + '-error').textContent = '';
  }
  render();
}

for (const field of fields) {
  get(field).addEventListener('input', event => {
    const value = event.target.value.trim();
    const empty = !value;
    get(field).setAttribute('aria-invalid', String(empty));
    get(field + '-error').textContent = empty
      ? (field === 'name' ? 'Введите название. Последний вариант сохранён.' : 'Введите слоган. Последний вариант сохранён.') : '';
    if (!empty) state = saveDraft({[field]:value});
    render();
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      get('save-status').textContent = storageMessage ? 'Изменения не сохранены' : empty ? 'Показан последний сохранённый вариант' : 'Черновик сохранён';
    }, 350);
  });
}

get('reset').addEventListener('click', () => {
  clearTimeout(statusTimer);
  state = saveDraft({...defaults}, {replace:true});
  fill();
  get('save-status').textContent = storageMessage ? 'Исходная версия восстановлена без сохранения' : 'Исходный черновик восстановлен';
});
get('brand-form').addEventListener('submit', event => event.preventDefault());

const next = stages.find(stage => stage.id === 'typography');
if (next.ready) {
  get('next-stage').href = next.file;
  get('next-stage').removeAttribute('aria-disabled');
  get('next-stage').removeAttribute('tabindex');
  get('next-stage-note').textContent = 'Дальше — шрифт и характер вашей типографики.';
}

fill();
get('save-status').textContent = storageMessage ? 'Проверьте сообщение о хранении' : 'Черновик загружен';
document.fonts.ready.then(render);
window.addEventListener('pageshow', event => { if (event.persisted) { state = loadDraft(); fill(); } });
window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;
  state = loadDraft();
  for (const field of fields) {
    if (document.activeElement !== get(field)) get(field).value = state[field];
  }
  render();
});
