import type { Position } from '../types/kpss';

export function generateEdgeAutofillScript(codes: string[], clearRemaining = true): string {
  return `(async () => {
  const kodlar = ${JSON.stringify(codes)};
  const clearRest = ${JSON.stringify(clearRemaining)};

  // 1) Açık Tercih Seçme Ekranı (Kendo Window) varsa kapat
  if (window.jQuery) {
    window.jQuery('.k-window-content').each((_, el) => {
      const win = window.jQuery(el).data('kendoWindow');
      if (win) win.close();
    });
  }
  document.querySelectorAll('.k-window-titlebar .k-window-action, .k-i-close').forEach((b) => {
    if (b instanceof HTMLElement) b.click();
  });

  // 2) 30 tercih satırındaki Kod kutularını bul (... butonlarının yanındaki aktif inputlar)
  const dotButtons = Array.from(document.querySelectorAll('input[type="button"], button')).filter(
    (b) => ((b as HTMLInputElement).value || b.textContent || '').trim() === '...'
  );

  let inputs = dotButtons
    .map((btn) => {
      let parent = btn.parentElement;
      for (let depth = 0; depth < 4 && parent; depth++, parent = parent.parentElement) {
        const found = Array.from(parent.querySelectorAll('input[type="text"], input:not([type])')).find(
          (el) => el instanceof HTMLInputElement && !el.readOnly && !el.disabled && el !== btn
        );
        if (found instanceof HTMLInputElement) return found;
      }
      return null;
    })
    .filter(Boolean);

  inputs = Array.from(new Set(inputs));
  if (!inputs.length) {
    alert('Tercih kutuları bulunamadı! Lütfen ÖSYM AİS Başvuru Kayıt (TERCİH BİLGİLERİ) ekranında olduğundan emin ol.');
    return;
  }

  const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  const setVal = (inp, val) => {
    inp.focus();
    if (nativeSetter) nativeSetter.call(inp, val);
    else inp.value = val;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Tab', keyCode: 9 }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    if (window.jQuery) {
      window.jQuery(inp).val(val).trigger('input').trigger('keyup').trigger('change').trigger('blur');
    }
    inp.blur();
  };

  const limit = clearRest ? inputs.length : Math.min(kodlar.length, inputs.length);
  for (let i = 0; i < limit; i++) {
    const val = i < kodlar.length ? kodlar[i] : '';
    if (!val && !inputs[i].value) continue;
    setVal(inputs[i], val);
    await new Promise((r) => setTimeout(r, 320));
  }

  alert('✅ ' + kodlar.length + ' tercih kodu ÖSYM formuna sırasıyla işlendi! Program Adı alanlarını kontrol edip alttan Başvuru Kontrol ve Önizleme adımına geçebilirsin.');
})();`;
}

export function generateBookmarkletUrl(codes: string[], clearRemaining = true): string {
  // Compact self-contained IIFE with inline visual progress toast on ais.osym.gov.tr (no external scripts -> CSP safe)
  const minified = `(async()=>{const K=${JSON.stringify(codes)},C=${clearRemaining ? 1 : 0};if(window.jQuery){window.jQuery('.k-window-content').each((_,e)=>{const w=window.jQuery(e).data('kendoWindow');if(w)w.close()})}document.querySelectorAll('.k-window-titlebar .k-window-action,.k-i-close').forEach(b=>b.click&&b.click());const D=Array.from(document.querySelectorAll('input[type="button"],button')).filter(b=>(b.value||b.textContent||'').trim()==='...');let I=Array.from(new Set(D.map(b=>{let p=b.parentElement;for(let d=0;d<4&&p;d++,p=p.parentElement){const f=Array.from(p.querySelectorAll('input[type="text"],input:not([type])')).find(x=>!x.readOnly&&!x.disabled&&x!==b);if(f)return f}return null}).filter(Boolean)));if(!I.length){alert('ÖSYM AİS Başvuru Kayıt (TERCİH BİLGİLERİ) ekranında olduğunuzdan emin olun.');return}let T=document.getElementById('kpss-bm-toast');if(!T){T=document.createElement('div');T.id='kpss-bm-toast';T.style.cssText='position:fixed;right:20px;bottom:20px;z-index:999999;background:#0f172a;color:#fff;border:2px solid #4f46e5;padding:12px 16px;border-radius:12px;font:600 13px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.5)';document.body.appendChild(T)}const S=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set,L=C?I.length:Math.min(K.length,I.length);for(let i=0;i<L;i++){const v=i<K.length?K[i]:'';if(!v&&!I[i].value)continue;T.textContent='🎯 Tercihler dolduruluyor: '+Math.min(i+1,K.length)+' / '+K.length;const el=I[i];el.focus();S.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'Tab',keyCode:9}));el.dispatchEvent(new Event('change',{bubbles:true}));if(window.jQuery)window.jQuery(el).val(v).trigger('input').trigger('keyup').trigger('change').trigger('blur');el.blur();await new Promise(r=>setTimeout(r,320))}T.style.borderColor='#10b981';T.textContent='✅ '+K.length+' tercih ÖSYM formuna işlendi!';setTimeout(()=>T&&T.remove(),6000)})();`;
  return `javascript:${encodeURIComponent(minified)}`;
}

export function generateKendoPopupFilterScript(codes: string[]): string {
  return `(() => {
  const uygunKodlar = new Set(${JSON.stringify(codes)});
  if (!window.jQuery) return alert('jQuery bulunamadı.');
  let filtered = false;
  window.jQuery('[data-role="grid"], .k-grid').each((_, el) => {
    const grid = window.jQuery(el).data('kendoGrid');
    if (grid && grid.dataSource) {
      grid.dataSource.filter({
        logic: 'or',
        filters: Array.from(uygunKodlar).map((k) => ({ field: 'Kod', operator: 'eq', value: k }))
      });
      filtered = true;
    }
  });
  alert(filtered ? 'Tercih Seçme Ekranı sadece sana uygun ' + uygunKodlar.size + ' kadroya filtrelendi!' : 'Önce herhangi bir satırdaki [...] butonuna tıklayıp Tercih Seçme Ekranını aç, sonra çalıştır.');
})();`;
}

export function exportBasketToCsv(basket: Position[]): void {
  const headers = ['Sıra', 'ÖSYM Kodu', 'Kurum Adı', 'Unvan', 'İstihdam Şekli', 'İl', 'İlçe', 'Kontenjan', 'Nitelik Kodları'];
  const rows = basket.map((p, idx) => [
    String(idx + 1),
    p.kod,
    `"${p.kurum.replace(/"/g, '""')}"`,
    `"${p.unvan.replace(/"/g, '""')}"`,
    `"${p.istihdam.replace(/"/g, '""')}"`,
    p.il,
    p.ilce,
    String(p.adet),
    `"${p.nitelikler.join(', ')}"`,
  ]);
  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KPSS_2026_2_Tercih_Listem_${basket.length}_Adet.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
