import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults} from '../state.js';

let raw = null;
let readBlocked = false;
let writeBlocked = false;
globalThis.localStorage = {
  getItem(key) { assert.equal(key, 'brandbook-draft'); if (readBlocked) throw Error('Blocked'); return raw; },
  setItem(key, value) { assert.equal(key, 'brandbook-draft'); if (writeBlocked) throw Error('Quota'); raw = value; }
};
const storage = await import('../storage.js');
assert.deepEqual(storage.loadDraft(), defaults);
storage.saveDraft({paletteId:'acid-tape', fontId:'golos', fontWeight:700, layoutId:'social', teamSettings:{spacing:12}});
storage.saveDraft({name:'Ночная смена'});
const saved = storage.saveDraft({slogan:'Останься ради звука'});
assert.equal(saved.name, 'Ночная смена');
assert.equal(saved.slogan, 'Останься ради звука');
assert.equal(saved.paletteId, 'acid-tape');
assert.equal(saved.fontId, 'golos');
assert.equal(saved.fontWeight, 700);
assert.equal(saved.layoutId, 'social');
assert.deepEqual(saved.teamSettings, {spacing:12});
raw = JSON.stringify({...saved, goal:'Объединить ночную серию концертов одним узнаваемым визуальным стилем.'});
assert.equal(storage.loadDraft().goal, defaults.goal);
assert.equal(storage.loadDraft().name, 'Ночная смена');

raw = JSON.stringify({...saved, name:null, slogan:'  ', fontSize:-1});
const repaired = storage.loadDraft();
assert.equal(repaired.name, defaults.name);
assert.equal(repaired.slogan, defaults.slogan);
assert.equal(repaired.fontSize, defaults.fontSize);
assert.equal(repaired.paletteId, 'acid-tape');
assert.ok(storage.storageMessage);
for (const damaged of ['{broken', 'null', '[]', '42']) {
  raw = damaged;
  assert.deepEqual(storage.loadDraft(), defaults);
  assert.match(storage.storageMessage, /повреждён/);
}
storage.saveDraft({name:'Последний корректный'});
const lastValid = raw;
storage.saveDraft({name:''});
assert.equal(JSON.parse(raw).name, defaults.name); // Invalid API values are safely repaired.
raw = lastValid;
storage.loadDraft();
writeBlocked = true;
storage.saveDraft({name:'В памяти'});
storage.saveDraft({slogan:'И второе поле'});
assert.equal(storage.loadDraft().name, 'В памяти');
assert.equal(storage.loadDraft().slogan, 'И второе поле');
assert.match(storage.storageMessage, /недоступно/);
writeBlocked = false;
storage.saveDraft({});
assert.equal(JSON.parse(raw).name, 'В памяти');
readBlocked = true;
assert.equal(storage.loadDraft().name, 'В памяти');
assert.match(storage.storageMessage, /недоступно/);
readBlocked = false;
storage.saveDraft({...defaults}, {replace:true});
assert.deepEqual(JSON.parse(raw), defaults);
console.log('PASS: shared draft, team settings, corrupted data, storage failures and reset');

// The previous demo font upgrades, while custom choices and text are preserved.
const oldDraft = {...defaults, name:'Ночная смена', slogan:'Останься ради звука', fontId:'unbounded', fontWeight:850, paletteId:'acid-tape'};
delete oldDraft.appearanceVersion;
raw = JSON.stringify(oldDraft);
const migrated = storage.loadDraft();
assert.equal(migrated.fontId, 'nunito');
assert.equal(migrated.fontWeight, 1000);
assert.equal(migrated.name, oldDraft.name);
assert.equal(migrated.slogan, oldDraft.slogan);
assert.equal(migrated.paletteId, 'acid-tape');
raw = JSON.stringify({...oldDraft, fontId:'golos', fontWeight:700});
assert.equal(storage.loadDraft().fontId, 'golos');
assert.equal(storage.loadDraft().fontWeight, 700);
console.log('PASS: new rounded demo font, custom text and team choices preserved');

for (const page of ['index.html', 'brief.html']) {
  const html = readFileSync(new URL('../' + page, import.meta.url), 'utf8');
  assert.doesNotMatch(html, /<canvas|(?:src|href)=["'](?:light\.js|scene\.css)/i);
  assert.match(html, /record-halftone\.png/);
}
for (const file of ['common.css', 'home.css', 'brief.css']) {
  const css = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  assert.doesNotMatch(css, /@keyframes|(?:^|[\s;{])(?:animation|transition)\s*:/i);
}
console.log('PASS: both pages use the static record artwork; no canvas, animation or transitions');
function hasGlyph(buffer, code) {
  let cmap;
  for (let i = 0; i < buffer.readUInt16BE(4); i++) {
    const record = 12 + i * 16;
    if (buffer.toString('ascii', record, record + 4) === 'cmap') cmap = buffer.readUInt32BE(record + 8);
  }
  if (cmap === undefined) return false;
  for (let i = 0; i < buffer.readUInt16BE(cmap + 2); i++) {
    const sub = cmap + buffer.readUInt32BE(cmap + 4 + i * 8 + 4);
    const format = buffer.readUInt16BE(sub);
    if (format === 4) {
      const count = buffer.readUInt16BE(sub + 6) / 2;
      for (let j = 0; j < count; j++) {
        const end = buffer.readUInt16BE(sub + 14 + j * 2);
        const start = buffer.readUInt16BE(sub + 16 + count * 2 + j * 2);
        if (code < start || code > end) continue;
        const delta = buffer.readInt16BE(sub + 16 + count * 4 + j * 2);
        const rangeAt = sub + 16 + count * 6 + j * 2;
        const range = buffer.readUInt16BE(rangeAt);
        const glyph = range ? buffer.readUInt16BE(rangeAt + range + (code - start) * 2) : code;
        if (glyph && ((glyph + delta) & 65535)) return true;
      }
    }
    if (format === 12) {
      for (let j = 0; j < buffer.readUInt32BE(sub + 12); j++) {
        const at = sub + 16 + j * 12;
        if (code >= buffer.readUInt32BE(at) && code <= buffer.readUInt32BE(at + 4) && buffer.readUInt32BE(at + 8) + code - buffer.readUInt32BE(at)) return true;
      }
    }
  }
  return false;
}
for (const font of ['nunito.ttf', 'unbounded.ttf', 'golostext.ttf']) {
  const buffer = readFileSync(new URL('../fonts/' + font, import.meta.url));
  for (const letter of 'НочнаясменаОстаньсярадизвука') assert.ok(hasGlyph(buffer, letter.codePointAt(0)), font + ': ' + letter);
}
console.log('PASS: Cyrillic glyphs exist in all three local fonts');

