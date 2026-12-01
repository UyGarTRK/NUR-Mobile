# Kur’an tasarım kaynakları

1 Aralık 2026: Kullanıcının onayladığı 3+4 tasarım birleşimi, ardından ana sayfa/sûre detayı ayrımı ve açılır meal paneli esas alınmıştır. Genel uygulama teması ve diğer sayfalar korunmuştur. Kur’an görünümünde yüzer vakit kartı onaylanan yerleşimi örtmemesi için gizlenir.

meal.png ve mushaf.png, imagegen built-in aracıyla onaylanan ekranın kitap çizimlerini temel alarak şeffaf zeminde üretilmiştir. Prompt özeti: yalnız ilgili krem sayfalı / yeşil-altın desenli Kur’anı ahşap rahlesiyle aynı perspektif, renk ve illüstrasyon stilinde çıkar; kart, yazı veya çerçeve ekleme. Referans exec-e615774c-4f4b-4a98-abb5-c65bbca0dd83.png. Motifler ölçeklenebilir corner.svg içindedir. Taslak piksellerinin birebir kopyası değil, canlı ve uyarlanabilir arayüz uygulamasıdır.

Gövde src/index.html, görünüm design.css, indirme ve radyo seçimleri src/quran-offline.js içindedir. Testler: test-quran-design.cjs (merkezlenme, ölçüler, kartlar, arama/sıralama), test-quran-offline.cjs (onay, indirme, bozuk veri reddi, çevrimdışı yeniden açılış), test-mushaf.cjs (gerçek PDF ve okuyucu). Telefon testi ve yeni APK yayını bekler.


## Konu Fihristi — 2026-12-01
Onaylanan birleşik tasarım: madalyon ikonlu liste, kategori seçimi ve Türkçe alfabetik harf grupları. Katalog 359 konuya genişletildi; 15 kategori ve 2.561 konu–ayet ilişkisi içerir. Mükerrer Cumartesi Yasağı/Ashâb-ı Sebt birleştirildi. Kategori ve arama sonrası harfler yalnız sonuçlardan üretilir; okuyucudan dönüş filtreleri korur.
İkon atlası yerleşik görsel üretimiyle 4×4 olarak üretildi; altın çerçeve dışı zemin transparanlaştırıldı. Referans: exec-344f1da3-5c25-446c-a96d-921160e60d62.png. Harf şeridi motifi yerel SVG’dir.
Kontrol: tests/handoff/test-quran-topics-design.cjs — kategori filtreleri, sıralama, arama, boş sonuç, harf/fokus, 320/390/600 ekranlar, ayet okuyucu, konu değiştirme ve bağlantı hatası dönüşü. Ağ yanıtları bu testte kontrollü örnek veridir; telefon doğrulaması değildir. APK henüz yayımlanmadı.

Araştırma ve içerik sınırları: docs/research/KONU-FIHRISTI-ARASTIRMA-2026-12-01.md. Katalog kaynağı src/quran-topics-expanded.json; HTML gömülü kopyası testte eşitlenir.
