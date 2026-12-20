// Tercih Robotu web sayfasından seçilen tercih sepetini eklentiye otomatik senkronize eder (kopyala-yapıştır gerekmez)
window.addEventListener('message', (event) => {
  if (event.source !== window || !event.data || event.data.type !== 'KPSS_ROBOT_SYNC_BASKET') return;
  if (Array.isArray(event.data.codes)) {
    chrome.storage.local.set({ kpssCodesText: event.data.codes.join('\n') });
  }
});
