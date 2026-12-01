# Web namaz vakitleri haritası

Yalnız web derlemesinde `prayer-map/` dizinine kopyalanır. Android kaynağına eklenmez. Bağımsız tasarım demosu `outputs/namaz-haritasi` altında korunur; bu üretim sayfasında örnek vakit kullanılmaz.

- Ana sayfa düğmesi Hikâyeler sonrasına eklenir. Harita aynı kaynaklı bir iframe içinde geniş dialog olarak açılır.
- `live.js`, ana sayfadaki `NurSitePrayerMap` adaptörünü kullanır. Mouse ile önizleme konumu değiştirmez. İl/ilçe tıklaması başarılı veri kontrolünden sonra mevcut konum, hava durumu, günlük ve diğer gün vakitlerini aynı uygulama işleviyle günceller.
- Hesaplama mevcut uygulamayla aynıdır: AlAdhan, method=13, school=0. Bu hesaplanan veri doğrudan resmî imsakiye yayını olarak sunulmamalıdır.
- Aylık istekler konum ve Türkiye günü bazında bellek önbelleğine alınır, eşzamanlı istek sayısı dörttür. Hatalar önbellekten çıkarılır. Güncel seçimin eski yanıtlarla üzerine yazılması engellenir.
- Harita sınırları: https://github.com/theaiagent/turkiye_iller_geojson
- İlçe adları: https://turkiyeapi.dev/api/v1/provinces (3 Kasım 2026 indirmesi).
- D3 7.9.0, ISC lisansı; dağıtım dosyasının lisans başlığı korunmuştur.

Doğrulama: `tests/handoff/test-site-map.cjs` kontrollü servis yanıtlarıyla yerleşim, hover, il/ilçe seçimi, ana sayfa vakitleri, hata durumu, kalıcılık ve dar ekranı sınar. Gerçek servis için Bucak/Burdur Kasım 2026 takvimi HTTP 200 ve 30 günle ayrıca doğrulanmıştır.
