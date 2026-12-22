
const GA_MEASUREMENT_ID = 'GTM-M49XNKRF';
const CONSENT_KEY = 'analytics-consent';

const banner = document.getElementById('consent-banner');
const acceptButton = document.getElementById('accept-analytics');
const rejectButton = document.getElementById('reject-analytics');
const preferencesButton = document.getElementById('cookie-preferences');

let analyticsLoaded = false;

function loadAnalytics() {
  if (analyticsLoaded || GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') {
    return;
  }

  analyticsLoaded = true;

  window.dataLayer = window.dataLayer || [];

  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = gtag;

  gtag('js', new Date());

  const isPrivacyPage =
    window.location.pathname === '/privacy.html';

  const safePath = isPrivacyPage ? '/privacy.html' : '/';
  const safeTitle = isPrivacyPage ? 'Privacy Policy' : 'URL Shortener';

  // Avoid sending short codes, query strings, or destination URLs.
  const safeLocation = window.location.origin + safePath;

  gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    page_location: safeLocation,
    page_path: safePath,
    page_title: safeTitle,
    page_referrer: window.location.origin + '/',
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  gtag('event', 'page_view', {
    page_location: safeLocation,
    page_path: safePath,
    page_title: safeTitle,
    page_referrer: window.location.origin + '/'
  });

  const script = document.createElement('script');

  script.async = true;
  script.src =
    `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

  document.head.appendChild(script);
}

function saveConsent(accepted) {
  localStorage.setItem(CONSENT_KEY, accepted ? 'accepted' : 'rejected');

  banner.hidden = true;

  if (accepted) {
    loadAnalytics();
  }
}

function showConsentBanner() {
  banner.hidden = false;
}

acceptButton.addEventListener('click', () => {
  saveConsent(true);
});

rejectButton.addEventListener('click', () => {
  saveConsent(false);
});

preferencesButton.addEventListener('click', () => {
  showConsentBanner();
});

// Restore the visitor's previous choice.
const savedConsent = localStorage.getItem(CONSENT_KEY);

if (savedConsent === 'accepted') {
  loadAnalytics();
} else if (!savedConsent) {
  showConsentBanner();
}

// Call this after a URL has been successfully shortened.
window.trackShortLinkCreated = function () {
  if (
    localStorage.getItem(CONSENT_KEY) === 'accepted' &&
    typeof window.gtag === 'function'
  ) {
    window.gtag('event', 'short_link_created');
  }
};
