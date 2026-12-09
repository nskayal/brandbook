import {defaults, fonts} from './state.js';

const measure = document.createElement('canvas').getContext('2d');

function nameLines(name, widthOf) {
  // Prefer whole words; divide exceptionally long words only when needed.
  const words = name.toLocaleUpperCase('ru').split(/\s+/).flatMap(word => {
    const letters = Array.from(word);
    const pieces = [];
    for (let i = 0; i < letters.length; i += 14) pieces.push(letters.slice(i, i + 14).join(''));
    return pieces;
  });
  if (words.length === 1) return words;
  const count = Math.min(words.length, name.length > 30 ? 3 : 2);
  let best = words;
  let bestScore = Infinity;
  function split(start, lines) {
    if (lines.length === count - 1) {
      const candidate = [...lines, words.slice(start).join(' ')];
      const widths = candidate.map(widthOf);
      const score = Math.max(...widths) + (Math.max(...widths) - Math.min(...widths)) * .15;
      if (score < bestScore) { best = candidate; bestScore = score; }
      return;
    }
    for (let end = start + 1; end <= words.length - (count - lines.length - 1); end++) {
      split(end, [...lines, words.slice(start, end).join(' ')]);
    }
  }
  split(0, []);
  return best;
}

export function renderBrand(state, root = document) {
  const name = state.name?.trim() || defaults.name;
  const slogan = state.slogan?.trim() || defaults.slogan;
  const family = fonts[state.fontId] || fonts[defaults.fontId];
  const maxWeight = family === 'Nunito' ? 1000 : 900;
  const weight = Math.max(200, Math.min(maxWeight, state.fontWeight || defaults.fontWeight));
  if (measure) measure.font = `${weight} 100px "${family}"`;
  const widthOf = text => measure ? Math.max(1, measure.measureText(text).width - (Array.from(text).length - 1) * 2.5) : text.length * 65;
  const lines = nameLines(name, widthOf);
  const nameSize = Math.min(30, 8100 / Math.max(...lines.map(widthOf)));
  for (const brand of root.querySelectorAll('[data-brand]')) {
    brand.style.setProperty('--display-font', family);
    brand.style.setProperty('--name-weight', weight);
    brand.style.setProperty('--name-size', nameSize.toFixed(3));
    const title = brand.querySelector('[data-name]');
    if (title) {
      title.replaceChildren(...lines.map(text => {
        const line = document.createElement('span');
        line.className = 'wordmark-line';
        line.setAttribute('aria-hidden', 'true');
        line.textContent = text;
        line.dataset.copy = text;
        return line;
      }));
      title.setAttribute('aria-label', name);
      if (title.tagName !== 'H1') title.setAttribute('role', 'img');
    }
    const signature = brand.querySelector('[data-slogan]');
    if (signature) signature.textContent = slogan;
  }
}

export function showStorageNotice(message) {
  const notice = document.getElementById('notice');
  if (notice) notice.textContent = message;
}
