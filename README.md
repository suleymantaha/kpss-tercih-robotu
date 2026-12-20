# 🎯 KPSS Akıllı Tercih Robotu & ÖSYM AİS Otomatik Doldurucu

🌐 **Canlı Uygulama (Kurulumsuz Web Sürümü):** [https://suleymantaha.github.io/kpss-tercih-robotu/](https://suleymantaha.github.io/kpss-tercih-robotu/)
🧩 **Tarayıcı Eklentisi İndir (Edge & Chrome .zip):** [kpss-edge-eklentisi.zip](https://suleymantaha.github.io/kpss-tercih-robotu/kpss-edge-eklentisi.zip)

ÖSYM Aday İşlemleri Sistemi (`ais.osym.gov.tr`) üzerindeki **Tercih Seçme Ekranı**, Lise + Ön Lisans + Lisans düzeyindeki **1.822 kadronun tamamını** hiçbir mezuniyet veya özel şart filtresi olmadan tek bir tabloda karışık listeler. Adayların yüzlerce sayfa PDF kılavuz ve 120+ sayfalık tablo arasında kendi bölümlerine, cinsiyetlerine ve belgelerine uyan kadroları tek tek araması büyük zaman kaybına ve hatalı tercihlere yol açmaktadır.

Bu proje, tüm KPSS adaylarına **ücretsiz, reklamsız, %100 gizlilik odaklı ve açık kaynak kamu hizmeti** olarak geliştirilmiştir.

---

## ✨ Temel Özellikler

- **Resmi Kılavuzun Tamamı (KPSS-2026/2):**
  - **1.822 Kadro & Pozisyon:** Tablo-1 Ortaöğretim (`184`), Tablo-2 Ön Lisans (`656`), Tablo-3 Lisans (`982`).
  - **2.246 Mezuniyet Alan/Program Kodu:** YÖKSİS ve e-Okul mezuniyet kodlarından (`mezun-olunan-*`) öğrenim nitelik kodlarına (`2xxx`, `3xxx`, `4xxx` ve `2001`/`3001`/`4001`) otomatik eşleştirme. Çift/çoklu diploma desteği!
  - **263 Özel Koşul & Genel Bilgiler Sözlüğü:** Cinsiyet (`1101`/`1103`), Özel Güvenlik (`6551`/`7303`/`7304` silahlı-silahsız ayrımı), Sürücü Belgeleri (`B`, `D`, `CE` vb.), `6225` Bilgisayar Sertifikası, YDS dil seviyeleri ve kurumsal özel şart maddeleri.
  - **Geçmiş Atama (KPSS-2026/1) Taban Puan Referansı:** Kurum ve unvan bazında bir önceki merkezi atamanın en küçük puan verileri.
- **30'lu Tercih Sepeti & Akıllı Sıralama:**
  - Alan kadrolarını ve 657 kadrolu memurlukları otomatik üste alan akıllı sıralama, kontenjan analizi ve Excel (`CSV`) dışa aktarma.
- **ÖSYM AİS Otomatik Doldurma (Edge & Chrome Eklentisi + Tek Tık Konsol Kodu):**
  - `...` pencereleriyle tek tek uğraşmadan 30 tercih satırının **Kod** ve **Program Adı** alanlarını saniyeler içinde otomatik doldurur veya 1.822 satırlık Kendo tablosunu yalnızca size uygun kadrolara filtreler.
- **🔒 %100 Gizlilik ve Güvenlik:**
  - Uygulama tamamen istemci tarafında (tarayıcınızda) çalışır. T.C. Kimlik Numarası, ÖSYM şifresi veya kişisel tercih verileriniz **hiçbir sunucuya gönderilmez**; yalnızca kendi tarayıcınızın `localStorage` alanında tutulur.

---

## 🚀 Kurulum ve Çalıştırma

### 1. Yerel Olarak Çalıştırma
```bash
git clone https://github.com/suleymantaha/kpss-tercih-robotu.git
cd kpss-tercih-robotu
npm install
npm run dev
```
Windows'ta hızlı masaüstü penceresi modunda açmak için üretim derlemesi (`npm run build`) sonrası `KPSS_Tercih_Robotu_Baslat.bat` dosyasına çift tıklayabilirsiniz.

### 2. Microsoft Edge / Google Chrome Eklentisi Kurulumu
1. Uygulama içinden **Edge Eklentisi Kur / İndir** butonuyla ZIP dosyasını indirip çıkartın veya doğrudan bu depodaki `browser-extension/` klasörünü kullanın.
2. Tarayıcınızda `edge://extensions` (veya `chrome://extensions`) sayfasını açın.
3. **Geliştirici modu (Developer mode)** anahtarını açın.
4. **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayıp `browser-extension` klasörünü seçin.
5. ÖSYM AİS tercih sayfasında sağ üstteki uzantı ikonundan veya sayfanın sağ alt köşesindeki panelden tercih kodlarınızı tek tıkla doldurun.

### 3. Yeni KPSS Kılavuzları İçin Veri Güncelleme (`scripts/extract_osym_data.py`)
Yeni bir merkezi yerleştirme döneminde (örn. `KPSS-2027/1`) ÖSYM'nin yayımladığı resmi PDF tablolarını `raw_pdfs/` klasörüne koyup aşağıdaki komutu çalıştırmanız yeterlidir:
```bash
pip install pymupdf
npm run extract:osym
```

---

## ⚠️ Yasal Uyarı
Bu yazılım ÖSYM ile resmi bir bağı olmayan bağımsız, açık kaynaklı bir yardımcı araçtır. Tercihlerinizi ÖSYM AİS üzerinden onaylamadan önce resmi ÖSYM tercih kılavuzundan ve **Başvuru Kontrol ve Önizleme** ekranından mutlaka son kez kontrol ediniz.

## 📄 Lisans
[MIT License](./LICENSE) kapsamında özgürce kullanılabilir, geliştirilebilir ve paylaşılabilir.
