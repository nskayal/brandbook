import {defaults} from './state.js';

export const key = 'brandbook-draft';
export let storageMessage = '';
let memoryDraft = {...defaults};
let writeFailed = false;
const legacyBrief = {
  audience:'Слушатели электронной музыки и гости ночных клубных событий.',
  goal:'Объединить ночную серию концертов одним узнаваемым визуальным стилем.',
  character:'Энергичный, экспериментальный, с холодным электрическим светом.'
};

function validate(draft) {
  if (!draft || Array.isArray(draft) || typeof draft !== 'object') throw new Error('Invalid draft');
  const result = {...defaults, ...draft};
  // Only migrate the previous demo's type settings; keep custom team choices.
  if (!draft.appearanceVersion && draft.fontId === 'unbounded' && draft.fontWeight === 850) {
    result.fontId = defaults.fontId;
    result.fontWeight = defaults.fontWeight;
  }
  result.appearanceVersion = defaults.appearanceVersion;
  // Upgrade only the old demonstration brief; retain any team-authored values.
  for (const [field, previous] of Object.entries(legacyBrief)) {
    if (result[field] === previous) result[field] = defaults[field];
  }
  let repaired = false;
  for (const [field, initial] of Object.entries(defaults)) {
    const value = result[field];
    const valid = typeof initial === 'string'
      ? typeof value === 'string' && value.trim().length > 0
      : typeof value === 'number' && Number.isFinite(value) && value > 0;
    const tooLong = typeof value === 'string' && ((field === 'name' && value.length > 64) || (field === 'slogan' && value.length > 120));
    if (!valid || tooLong) { result[field] = initial; repaired = true; }
  }
  return {draft:result, repaired};
}

export function loadDraft() {
  if (writeFailed) return {...memoryDraft};
  try {
    const raw = localStorage.getItem(key);
    const checked = validate(raw === null ? defaults : JSON.parse(raw));
    memoryDraft = checked.draft;
    storageMessage = checked.repaired ? 'Часть данных черновика повреждена. Для этих полей восстановлены исходные значения.' : '';
  } catch (error) {
    const damaged = error instanceof SyntaxError || error.message === 'Invalid draft';
    if (damaged) memoryDraft = {...defaults};
    storageMessage = damaged
      ? 'Черновик повреждён. Открыта исходная версия; новые изменения можно сохранить.'
      : 'Хранилище недоступно. Можно продолжить редактирование, но изменения останутся только на этой странице.';
  }
  return {...memoryDraft};
}

// Pass only changed fields. Merge with the latest saved data to retain team settings.
export function saveDraft(patch, {replace = false} = {}) {
  const current = replace ? {...defaults} : loadDraft();
  memoryDraft = validate({...current, ...patch}).draft;
  try {
    localStorage.setItem(key, JSON.stringify(memoryDraft));
    writeFailed = false;
    storageMessage = '';
  } catch {
    writeFailed = true;
    storageMessage = 'Сохранение недоступно. Можно продолжить редактирование, но изменения останутся только на этой странице.';
  }
  return {...memoryDraft};
}
