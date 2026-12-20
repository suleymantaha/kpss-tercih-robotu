(() => {
  if (document.getElementById('kpss-robot-floating-panel')) return;
  const isTercihPage =
    /kpsstercih/i.test(location.pathname) ||
    document.body?.innerText?.includes('TERCİH BİLGİLERİ');
  if (!isTercihPage) return;

  const panel = document.createElement('div');
  panel.id = 'kpss-robot-floating-panel';
  panel.style.cssText = [
    'position:fixed',
    'right:18px',
    'bottom:18px',
    'z-index:999999',
    'width:310px',
    'background:#0f172a',
    'color:#f8fafc',
    'border:1px solid #4f46e5',
    'border-radius:14px',
    'padding:14px',
    'box-shadow:0 20px 40px rgba(0,0,0,0.55)',
    'font-family:system-ui,-apple-system,Segoe UI,sans-serif',
    'font-size:12px'
  ].join(';');

  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <strong style="font-size:13px;color:#a5b4fc;">🎯 KPSS Tercih Doldurucu</strong>
      <button id="kpss-robot-min" style="background:#1e293b;color:#cbd5e1;border:none;border-radius:6px;padding:2px 8px;cursor:pointer;">Küçült</button>
    </div>
    <div id="kpss-robot-body">
      <div style="color:#94a3b8;margin-bottom:6px;">Her satıra 9 haneli ÖSYM kadro kodu yapıştırın (en fazla 30 adet):</div>
      <textarea id="kpss-robot-codes" rows="6" placeholder="Örn:\n202010101\n202010108" style="width:100%;box-sizing:border-box;background:#020617;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:8px;font-family:monospace;font-size:12px;margin-bottom:8px;"></textarea>
      <div style="display:flex;gap:6px;margin-bottom:6px;">
        <button id="kpss-robot-fill" style="flex:1;background:#4f46e5;color:#fff;border:none;border-radius:8px;padding:8px;font-weight:700;cursor:pointer;">Satırları Doldur</button>
        <button id="kpss-robot-filter" style="background:#059669;color:#fff;border:none;border-radius:8px;padding:8px;font-weight:600;cursor:pointer;" title="Açık Tercih Seçme Ekranını bu kodlara filtrele">Tabloyu Filtrele</button>
      </div>
      <div id="kpss-robot-status" style="color:#34d399;font-size:11px;min-height:16px;">Hazır.</div>
    </div>
  `;

  document.body.appendChild(panel);

  const bodyEl = document.getElementById('kpss-robot-body');
  const minBtn = document.getElementById('kpss-robot-min');
  const statusEl = document.getElementById('kpss-robot-status');
  const textareaEl = document.getElementById('kpss-robot-codes');

  minBtn.addEventListener('click', () => {
    const hidden = bodyEl.style.display === 'none';
    bodyEl.style.display = hidden ? 'block' : 'none';
    minBtn.textContent = hidden ? 'Küçült' : 'Aç';
  });

  function parseCodes() {
    return (textareaEl.value || '')
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter((s) => /^[123]02\d{6}$/.test(s))
      .slice(0, 30);
  }

  document.getElementById('kpss-robot-fill').addEventListener('click', async () => {
    const kodlar = parseCodes();
    if (!kodlar.length) {
      statusEl.textContent = 'Geçerli 9 haneli ÖSYM kodu girilmedi!';
      return;
    }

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

    if (!inputs.length) {
      statusEl.textContent = 'Tercih kutuları bu sayfada bulunamadı.';
      return;
    }

    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    for (let i = 0; i < inputs.length; i++) {
      const val = i < kodlar.length ? kodlar[i] : '';
      if (!val && !inputs[i].value) continue;
      statusEl.textContent = `Dolduruluyor: ${Math.min(i + 1, kodlar.length)} / ${kodlar.length}...`;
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
    statusEl.textContent = `✅ ${kodlar.length} tercih başarıyla dolduruldu!`;
  });

  document.getElementById('kpss-robot-filter').addEventListener('click', () => {
    const kodlar = parseCodes();
    if (!window.jQuery || !kodlar.length) return;
    let ok = false;
    window.jQuery('[data-role="grid"], .k-grid').each((_, el) => {
      const grid = window.jQuery(el).data('kendoGrid');
      if (grid && grid.dataSource) {
        grid.dataSource.filter({
          logic: 'or',
          filters: kodlar.map((k) => ({ field: 'Kod', operator: 'eq', value: k }))
        });
        ok = true;
      }
    });
    statusEl.textContent = ok
      ? `Tablo ${kodlar.length} koda filtrelendi!`
      : 'Önce [...] butonuyla Tercih Seçme Ekranını açın.';
  });
})();
