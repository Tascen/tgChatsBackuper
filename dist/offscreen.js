// offscreen.js
const recordings = {}; // по tabId

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.cmd === 'offscreenStartCapture') {
    const tabId = msg.tabId;
    chrome.tabCapture.capture({ audio: true, video: true }, (stream) => {
      if (!stream) {
        sendResponse({ ok: false, error: chrome.runtime.lastError && chrome.runtime.lastError.message });
        return;
      }

      const recordedBlobs = [];
      let mediaRecorder;
      try {
        mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp8,opus' });
      } catch (e) {
        console.error('MediaRecorder creation failed', e);
        stream.getTracks().forEach(t => t.stop());
        sendResponse({ ok: false, error: e.message });
        return;
      }

      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recordedBlobs.push(e.data); };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedBlobs, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const filename = `screencast_${Date.now()}.webm`;
        chrome.downloads.download({ url, filename }, (downloadId) => {
          if (chrome.runtime.lastError) {
            console.error('download error', chrome.runtime.lastError.message);
          }
          // освобождаем URL через некоторое время
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          // можно закрыть offscreen-документ если больше не нужен
          // chrome.offscreen.closeDocument();
        });
        // остановка треков
        try { stream.getTracks().forEach(t => t.stop()); } catch(e){}
        delete recordings[tabId];
      };

      mediaRecorder.start(1000);
      recordings[tabId] = { mediaRecorder, stream };
      sendResponse({ ok: true });
    });

    return true;
  }

  if (msg.cmd === 'offscreenStopCapture') {
    const tabId = msg.tabId;
    if (recordings[tabId]) {
      try { recordings[tabId].mediaRecorder.stop(); } catch(e){ console.warn(e); }
    }
    sendResponse({ ok: true });
    return true;
  }
});
