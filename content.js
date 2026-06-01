// Auto-skip and hide YouTube ads

const SELECTORS = {
  skipButton: '.ytp-skip-ad-button, .ytp-ad-skip-button, [class*="skip-button"]',
  adOverlay: '.ad-showing',
  adBanner: '#masthead-ad, .ytd-banner-promo-renderer, ytd-banner-promo-renderer',
  adSlot: 'ytd-ad-slot-renderer, #player-ads, .ytd-promoted-sparkles-web-renderer',
  overlayAd: '.ytp-ad-overlay-container',
  infocardAd: '.ytp-suggested-action',
  adContainer: 'ytd-display-ad-renderer, ytd-promoted-video-renderer, ytd-search-pyv-renderer, ytd-companion-slot-renderer',
  surveyAd: '.ytd-statement-banner-renderer',
};

const STATIC_AD_SELECTOR = [
  SELECTORS.adBanner,
  SELECTORS.adSlot,
  SELECTORS.adContainer,
  SELECTORS.surveyAd,
  SELECTORS.overlayAd,
  SELECTORS.infocardAd,
].join(', ');

let enabled = true;

chrome.storage.sync.get('enabled', ({ enabled: val }) => {
  enabled = val !== false;
  if (!enabled) restoreAds();
});

chrome.storage.onChanged.addListener((changes) => {
  if (!('enabled' in changes)) return;
  enabled = changes.enabled.newValue;
  if (!enabled) {
    restoreAds();
  }
});

function skipAd() {
  const skipBtn = document.querySelector(SELECTORS.skipButton);
  if (skipBtn) { skipBtn.click(); return true; }
  return false;
}

function hideStaticAds() {
  document.querySelectorAll(STATIC_AD_SELECTOR).forEach(el => {
    el.dataset.adblockHidden = '1';
    el.style.display = 'none';
  });
}

function restoreAds() {
  document.querySelectorAll('[data-adblock-hidden]').forEach(el => {
    el.style.display = '';
    delete el.dataset.adblockHidden;
  });
  // Unmute video if it was muted by us
  const video = document.querySelector('video');
  if (video) video.muted = false;
}

function handleVideoAd() {
  const video = document.querySelector('video');
  if (!video) return;
  const adShowing = document.querySelector(SELECTORS.adOverlay);
  if (!adShowing) return;
  if (skipAd()) return;
  if (video.duration && isFinite(video.duration)) {
    video.currentTime = video.duration;
  }
  video.muted = true;
}

function restoreAfterAd() {
  const video = document.querySelector('video');
  const adShowing = document.querySelector(SELECTORS.adOverlay);
  if (video && !adShowing) video.muted = false;
}

function run() {
  if (!enabled) return;
  hideStaticAds();
  handleVideoAd();
  restoreAfterAd();
}

const observer = new MutationObserver(run);
observer.observe(document.documentElement, { childList: true, subtree: true });
setInterval(run, 300);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', run);
} else {
  run();
}
