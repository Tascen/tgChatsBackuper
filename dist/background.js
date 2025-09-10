// background.js
const OFFSCREEN_URL = 'offscreen.html';

async function ensureOffscreen() {
  // chrome.offscreen API: проверяем, есть ли документ, если нет — создаём
  const has = await chrome.offscreen.hasDocument();
  if (!has) {
    await chrome.offscreen.createDocument({
      url: OFFSCREEN_URL,
      reasons: ['VIDEO_CAPTURE', 'AUDIO_CAPTURE'],
      justification: 'Record tab for screencast feature'
    });
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.cmd === 'startCapture') {
    // создаём offscreen и просим его стартовать захват
    ensureOffscreen()
      .then(() => {
        chrome.runtime.sendMessage({ cmd: 'offscreenStartCapture', tabId: sender.tab && sender.tab.id });
        sendResponse({ ok: true });
      })
      .catch(err => sendResponse({ ok: false, error: err && err.message }));
    return true; // async response
  }

  if (msg.cmd === 'stopCapture') {
    // просим offscreen остановить запись
    chrome.runtime.sendMessage({ cmd: 'offscreenStopCapture', tabId: sender.tab && sender.tab.id });
    sendResponse({ ok: true });
    return true;
  }
});
