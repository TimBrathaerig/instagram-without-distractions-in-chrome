'use strict';

/** All settings and their defaults, shared by the content script and the popup. */
const DEFAULT_SETTINGS = Object.freeze({
  followingFeed: true,
  blockReels: true,
  hideExplorePosts: true,
  hideFeedReels: true,
  hideSuggestions: true,
});

/** Returns the stored settings; falls back to the defaults if storage is unavailable. */
async function loadSettings() {
  try {
    return await chrome.storage.local.get(DEFAULT_SETTINGS);
  } catch (error) {
    console.error('[Following Only] Could not load settings, using defaults.', error);
    return { ...DEFAULT_SETTINGS };
  }
}
