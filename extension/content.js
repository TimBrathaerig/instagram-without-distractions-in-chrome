(async () => {
  'use strict';

  const FOLLOWING_FEED = '/?variant=following';
  const REDIRECT_LOG_KEY = 'ifo-redirects';
  const MAX_REDIRECTS = 4;
  const REDIRECT_WINDOW_MS = 10_000;

  let settings = await loadSettings();
  let handledUrl = null;
  let scheduled = false;

  /** Returns the redirect target, or null if the page is allowed. */
  function redirectTarget({ pathname, search }) {
    const home = settings.followingFeed ? FOLLOWING_FEED : '/';

    if (pathname === '/') {
      const isFollowing = new URLSearchParams(search).get('variant') === 'following';
      return settings.followingFeed && !isFollowing ? home : null;
    }
    if (!settings.blockReels) return null;
    if (/^\/reels\/?$/.test(pathname)) return home;

    // A single Reel inside the endless Reels player: open it as a regular post instead.
    const reel = pathname.match(/^\/reels\/([\w-]+)\/?$/);
    return reel ? `/p/${reel[1]}/` : null;
  }

  /** Prevents an endless loop in case Instagram redirects back. */
  function mayRedirect() {
    const now = Date.now();
    const recent = JSON.parse(sessionStorage.getItem(REDIRECT_LOG_KEY) || '[]')
      .filter((time) => now - time < REDIRECT_WINDOW_MS);
    if (recent.length >= MAX_REDIRECTS) return false;
    sessionStorage.setItem(REDIRECT_LOG_KEY, JSON.stringify([...recent, now]));
    return true;
  }

  function handleUrl() {
    if (location.href === handledUrl) return;
    handledUrl = location.href;

    const target = redirectTarget(location);
    if (target) {
      if (mayRedirect()) location.replace(target);
      else console.warn('[Following Only] Redirect stopped: Instagram keeps redirecting back.');
    }

    // A post opened from the feed or Explore is a dialog on top of that page,
    // so the page state stays unchanged on /p/ and /reel/.
    const isPost = /^\/(p|reel)\//.test(location.pathname);
    if (!isPost) {
      const root = document.documentElement;
      root.toggleAttribute('data-ifo-feed', location.pathname === '/');
      root.toggleAttribute('data-ifo-explore', /^\/explore(\/search)?\/?$/.test(location.pathname));
    }
  }

  /** Walks up from the "See all" link to the block containing the suggested profiles. */
  function findSuggestionBlock(link) {
    for (let el = link.parentElement; el && el !== document.body; el = el.parentElement) {
      if (el.matches('main') || el.querySelector('article, nav')) return null;
      const profiles = new Set(
        [...el.querySelectorAll('a[href]')]
          .map((a) => a.getAttribute('href'))
          .filter((href) => /^\/[\w.]+\/$/.test(href)),
      );
      if (profiles.size >= 2) return el;
    }
    return null;
  }

  /** Only marks the blocks; style.css decides whether they are hidden. */
  function markSuggestions() {
    if (location.pathname !== '/') return;
    document.querySelectorAll('a[href^="/explore/people"]').forEach((link) => {
      if (link.closest('[data-ifo-suggestions]')) return;
      findSuggestionBlock(link)?.setAttribute('data-ifo-suggestions', '');
    });
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      handleUrl();
      markSuggestions();
    });
  }

  /** Tells style.css which settings are off and re-checks the current page. */
  function applySettings() {
    const disabled = Object.keys(settings).filter((key) => !settings[key]);
    document.documentElement.setAttribute('data-ifo-off', disabled.join(' '));
    handledUrl = null;
    handleUrl();
  }

  applySettings();
  chrome.storage.local.onChanged.addListener(async () => {
    settings = await loadSettings();
    applySettings();
  });

  // Instagram changes pages without reloading; every change modifies the DOM.
  new MutationObserver(scheduleUpdate).observe(document, { childList: true, subtree: true });
  window.navigation?.addEventListener('currententrychange', handleUrl);
  scheduleUpdate();
})();
