(async () => {
  'use strict';

  document.documentElement.lang = chrome.i18n.getUILanguage();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
  });

  const settings = await loadSettings();
  document.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.checked = settings[input.name];
    input.addEventListener('change', async () => {
      try {
        await chrome.storage.local.set({ [input.name]: input.checked });
      } catch (error) {
        console.error('[Following Only] Could not save setting.', error);
        input.checked = !input.checked;
      }
    });
  });
})();
