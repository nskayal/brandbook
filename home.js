import {loadDraft, storageMessage, key} from './storage.js';
import {renderBrand, showStorageNotice} from './brand.js';

// Compatibility for links to the old single-document brief.
if (location.hash === '#brief') location.replace(new URL('brief.html', location.href));

function refresh() {
  renderBrand(loadDraft());
  showStorageNotice(storageMessage);
}
refresh();
document.fonts.ready.then(refresh);
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', event => { if (event.key === key || event.key === null) refresh(); });
