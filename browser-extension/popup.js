const codesInput = document.getElementById('codesInput');
const countBadge = document.getElementById('countBadge');
const statusEl = document.getElementById('status');
const clearRestEl = document.getElementById('clearRest');

function parseCodes(raw) {
  return (raw || '')
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter((s) => /^[123]02\d{6}$/.test(s))
    .slice(0, 30);
}

function updateCount() {
  const list = parseCodes(codesInput.value);
  countBadge.textContent = list.length + ' Kod';
  chrome.storage.local.set({ kpssCodesText: codesInput.value });
}

chrome.storage.local.get(['kpssCodesText'], (res) => {
  codesInput.value = res.kpssCodesText || '';
  updateCount();
});

codesInput.addEventListener('input', updateCount);

document.getElementById('clearBtn').addEventListener('click', () => {
  codesInput.value = '';
  updateCount();
  statusEl.textContent = 'Liste temizlendi.';
});

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

document.getElementById('fillBtn').addEventListener('click', async () => {
  const kodlar = parseCodes(codesInput.value);
  if (!kodlar.length) {
    statusEl.textContent = '⚠️ Geçerli 9 haneli ÖSYM kodu girilmedi!';
    return;
  }

  const tab = await getActiveTab();
  if (!tab || !tab.id || !(tab.url || '').includes('osym.gov.tr')) {
    statusEl.textContent = '⚠️ Önce tarayıcıda ÖSYM AİS tercih sekmesine geçip tekrar tıklayın.';
    return;
  }

  statusEl.textContent = '⏳ ÖSYM satırları dolduruluyor, lütfen bekleyin...';
  const clearRest = clearRestEl.checked;

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      args: [kodlar, clearRest],
      func: async (codes, clearRemaining) => {
        if (window.jQuery) {
          window.jQuery('.k-window-content').each((_, el) => {
            const w = window.jQuery(el).data('kendoWindow');
            if (w) w.close();
          });
        }
        document.querySelectorAll('.k-window-titlebar .k-window-action, .k-i-close').forEach((b) => b.click());

        const dots = Array.from(document.querySelectorAll('input[type="button"], button')).filter(
          (b) => (b.value || b.textContent || '').trim() === '...'
        );
        let inputs = dots
          .map((btn) => {
            let p = btn.parentElement;
            for (let d = 0; d < 4 && p; d++, p = p.parentElement) {
              const inp = Array.from(p.querySelectorAll('input[type="text"], input:not([type])')).find(
                (i) => !i.readOnly && !i.disabled && i !== btn
              );
              if (inp) return inp;
            }
            return null;
          })
          .filter(Boolean);
        inputs = Array.from(new Set(inputs));
        if (!inputs.length) return { ok: false, msg: 'Bu sayfada 30 tercih kutusu bulunamadı (Başvuru Kayıt ekranını açın).' };

        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        const limit = clearRemaining ? inputs.length : Math.min(codes.length, inputs.length);
        for (let i = 0; i < limit; i++) {
          const val = i < codes.length ? codes[i] : '';
          if (!val && !inputs[i].value) continue;
          const inp = inputs[i];
          inp.focus();
          nativeSetter.call(inp, val);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Tab', keyCode: 9 }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          if (window.jQuery) {
            window.jQuery(inp).val(val).trigger('input').trigger('keyup').trigger('change').trigger('blur');
          }
          inp.blur();
          await new Promise((r) => setTimeout(r, 320));
        }
        return { ok: true, msg: '✅ ' + codes.length + ' tercih ÖSYM formuna işlendi!' };
      }
    });

    const res = results && results[0] && results[0].result;
    statusEl.textContent = res ? res.msg : 'İşlem tamamlandı.';
  } catch (err) {
    statusEl.textContent = 'Hata: ' + err.message;
  }
});

document.getElementById('filterBtn').addEventListener('click', async () => {
  const kodlar = parseCodes(codesInput.value);
  const tab = await getActiveTab();
  if (!tab || !tab.id || !(tab.url || '').includes('osym.gov.tr')) {
    statusEl.textContent = '⚠️ Önce ÖSYM AİS sekmesine geçin.';
    return;
  }

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    world: 'MAIN',
    args: [kodlar],
    func: (codes) => {
      if (!window.jQuery) return 'jQuery bulunamadı.';
      let ok = false;
      window.jQuery('[data-role="grid"], .k-grid').each((_, el) => {
        const grid = window.jQuery(el).data('kendoGrid');
        if (grid && grid.dataSource) {
          grid.dataSource.filter({
            logic: 'or',
            filters: codes.map((k) => ({ field: 'Kod', operator: 'eq', value: k }))
          });
          ok = true;
        }
      });
      return ok
        ? '✅ Tercih Seçme Ekranı ' + codes.length + ' kadroya filtrelendi!'
        : '⚠️ Önce herhangi bir satırdaki [...] butonuyla Tercih Seçme Ekranını açın.';
    }
  });
  statusEl.textContent = (results && results[0] && results[0].result) || 'Tamam.';
});
