const toggle = document.getElementById('toggle');
const badge = document.getElementById('badge');
const footer = document.getElementById('footer');
const dots = document.querySelectorAll('.dot');

// Wrap chrome.storage with a localStorage fallback for safety
const store = {
  get(key, cb) {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.get(key, cb);
    } else {
      const val = localStorage.getItem(key);
      cb({ [key]: val === null ? undefined : JSON.parse(val) });
    }
  },
  set(obj) {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.set(obj);
    } else {
      for (const [k, v] of Object.entries(obj)) {
        localStorage.setItem(k, JSON.stringify(v));
      }
    }
  },
};

function applyState(enabled) {
  toggle.checked = enabled;
  if (enabled) {
    badge.textContent = 'ACTIVE';
    badge.className = 'badge active';
    footer.textContent = 'Active on youtube.com';
    dots.forEach(d => d.classList.remove('off'));
  } else {
    badge.textContent = 'PAUSED';
    badge.className = 'badge paused';
    footer.textContent = 'Paused — ads will show';
    dots.forEach(d => d.classList.add('off'));
  }
}

store.get('enabled', ({ enabled }) => {
  applyState(enabled !== false);
});

toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  store.set({ enabled });
  applyState(enabled);
});
