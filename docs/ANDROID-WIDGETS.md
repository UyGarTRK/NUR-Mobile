# Android ana ekran widget’ları

30 Kasım 2026: kaynak koduna eklendi. Bu değişiklikler henüz yayımlanmış APK içinde değildir; fiziksel telefon testi bekliyor.

## Kullanım

Yeni APK kurulduktan sonra NUR açılıp konum/vakit verisi yüklenir. Ayarlar → Kişiselleştirme bölümündeki beş Ekle düğmesi Android widget ekleme penceresini açar. Desteklemeyen başlatıcılarda ana ekrana uzun basıp Widget’lar → NUR seçilir.

- Sıradaki Vakit: uygulamanın konumuna ait sonraki vakit ve sistem geri sayacı.
- Günün Vakitleri: referanstaki gibi tek sıra halinde altı vakit; sıradaki vakit lacivert/altın vurgulanır.
- Günün Ayeti: uygulamadaki mevcut kaynaklı Kur’an dua meali alıntılarından günlük seçim; dokununca uygulama içindeki âyet açılır. Küçük kutuda uzun metin kesilebilir; tamamı okuyucudadır.
- Zikirmatik: seçilen zikir, sayı ve hedef; +1 uygulama kapalıyken de yerel kayda eklenir, açılışta uygulamaya aktarılır.
- Kaldığın Yerden: Mushaf ve mealli okuma kayıtlarına ayrı geçiş.

NUR’un mevcut lacivert, krem, altın renkleri ve mevcut kitap, tesbih, cami görselleri kullanıldı. Ana ekran ve menü düzeni değiştirilmedi. Android RemoteViews yazıları sistemin serif/sans yazı ailesini kullanır; uygulamanın web fontlarının birebir renderı değildir.

## Veri ve güncelleme

Native kayıt NurWidgets Capacitor eklentisi üzerinden SharedPreferences içinde tutulur. Zikir artışları hesap ve oturum kimliğiyle günlüklenir; tekrar aktarım sayıyı yeniden artırmaz. Eski hesaba ait düğme yeni hesapta sayımı değiştiremez. Çevrimdışı kayıtlar telefonda korunur; mevcut hesap eşitlemesi uygulama açıldığında devreye girer.

Vakitler uygulamanın mevcut NUR_PRAYER_CARD_DATA verisidir. Eski tarihli kayıt güncelmiş gibi gösterilmez. Veriler bittiğinde NUR’u açma uyarısı görünür. Widgetler kendi başlarına konum veya internet verisi çekmez. Vakit sınırı/gece yarısı için ortak alarm ve Android’in periyodik widget güncellemesi kullanılır. Kesin alarm izni yoksa işletim sistemi yenilemeyi geciktirebilir. Yeni konum, bildirim veya arka plan servis izni eklenmedi.

## Doğrulama

- Android Java ve kaynak derlemesi başarılı.
- NurWidgetsTest: 7 Robolectric testi; beş RemoteViews, sayaç/tekrar aktarım ve eşzamanlı tıklama, hesap ayrımı, eski vakit verisi, bağlantı yönlendirmeleri, vakit sınırları ve native görünüm üretimi.
- test-widget-state.mjs: kayıt birleşimi ve tekrar aktarım doğrulaması.
- test-widgets-bridge.cjs: beş ekleme düğmesi, kalıcı kayıt aktarımı ve okuyucu yönlendirmeleri (Edge).
- docs/widget-preview içindeki görüntüler Robolectric çıktısıdır; telefon ekran görüntüsü değildir.

Telefon testinde farklı başlatıcılar, yeniden boyutlandırma, büyük yazı ayarı, yeniden başlatma, uygulama kapalı sayım, gün/vakit değişimi ve hesap değişimi kontrol edilmeli. Zorla durdurma/üretici pil sınırlamaları gerçek cihazda ayrıca değerlendirilmelidir.

Windows Türkçe kullanıcı yolu nedeniyle Gradle test çalışanı yerine scripts/widget-tools/test-classpath.gradle ile oluşturulan classpath üzerinden JUnit çalıştırıldı. Bu ortam sınırlaması test başarısı olarak gizlenmedi.

## 30 Kasım referans tasarımı revizyonu

125 numaralı yayımlanmış APK’dan sonraki kaynak değişikliğidir; henüz yeni APK yayımlanmadı. Kullanıcının 4228.png tasarımını temel alan dekoratif atlas imagegen built-in aracıyla hazırlandı. Cami, hilal, tesbih, kitap ikonları, altın köşeler ve buton süslemeleri atlas içindedir. Canlı konum, vakitler, zikir ve okuma konumları NurWidgetArtwork.java tarafından Android Canvas ile çizilir; sayaç kaydı ve yönlendirmeler korunmuştur. Geri sayım native Chronometer’dır. Kartın oranı farklı başlatıcı boyutlarında korunur; kalan alan saydamdır. Uygulamanın genel teması değiştirilmedi.

Atlas: android/app/src/main/res/drawable-nodpi/nur_widget_artwork.png. Referanstan imagegen ile yeniden hazırlanmıştır; piksel piksel orijinal kopya olduğu iddia edilmez. Görsel üretim talimatı: kartların yerlerini, renklerini, süslemelerini, cami/tesbih/kitapları ve sabit başlıkları koru; konum, saat, sayaç ve okuma konumu gibi canlı metinleri kaldırıp arka planı tamamla; bu alanlar kodda gerçek veriyle çizilecek. Kaynak görsel 4228.png. Beş ayrı Android görünüm çıktısı docs/widget-preview/widget-1.png … widget-5.png içindedir. Görünüm çıktılarındaki değerler test verisidir, telefon ekran görüntüsü değildir. Widget seçici önizlemeleri de örnek verilerdir.
