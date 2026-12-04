# Salât marka geçişi — 2 Aralık 2026

Görünen ad **Salât**, açıklama **Namaz, Kur’an ve İbadet Rehberi**, yayıncı **UyGar Medya**.

Uygulamanın menüleri, tema renkleri, tipografisi ve kayıt şeması değiştirilmedi. Android uygulama kimliği `tr.com.nur.namaz`, imza, Firebase projesi, dahili Nur API adları, depolama anahtarları ve mevcut GitHub güncelleme adresleri korunur. `NUR-test.apk` dosya adı güncelleme sözleşmesinin parçasıdır; görünen marka değildir. Tarihî sürüm notları ve dinî metinlerde geçen Nur/Nûr sözcükleri yeniden adlandırılmaz.

## Görseller

- `app-logo-source.png`: mevcut yeşil/altın logo referans alınarak imagegen ile yalnız marka yazısı Salât olarak düzenlendi. Saydam dış alan korundu.
- Android launcher ve splash görselleri aynı yoğunluk ve tuval ölçülerinde bu kaynaktan üretildi. Web favicon aynı launcher kaynağını kullanır.
- `nur_widget_artwork.png`: mevcut 1024×1536 atlas üzerinde dört NUR yazısı Salât oldu. Beş kırpma dikdörtgeni ve canlı veri alanları değişmedi.
- `nur_intro.mp4`: mevcut klibin logo alanı temizlenip yeni logo yumuşak giriş ve hafif büyüme ile birleştirildi. 1080×1920, 60 fps, yaklaşık 2,09 saniye; mevcut ses ve yayıncı animasyonu korundu. Android pencere/inset/video-ölçek kodu değiştirilmedi. Logo alanında görüntü onarımı uygulanmıştır; özgün düzenlenebilir video projesinden yeniden dışa aktarım değildir.

Bu değişiklikler yerel kaynak güncellemesidir; tek başına yeni APK yayımlamaz. Açılış ve launcher görünümü sonraki APK'da fiziksel telefonda ayrıca kontrol edilmelidir.

## Yerel doğrulama

Android Java/kaynak derlemesi ve `NurWidgetsTest` sınıfının yedi testi geçti; beş önizleme gerçek widget çizim kodundan yeniden üretildi. Marka/kimlik testi, Kur’an kaynak ve JavaScript sözdizimi testi, Dualar 320/390/600/1024 piksel işlev testi geçti. Bunlar fiziksel telefon testi değildir.
