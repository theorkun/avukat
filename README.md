# Avukat Aslan Şahingöz

Türkçe/İngilizce, açık/koyu tema destekli avukatlık sitesi.

## Geliştirme

`npm ci` ardından `npm start`. Yerel adres: http://127.0.0.1:8098/

İçerik üretimi: `node scripts/build-content-pages.cjs`. Düzenlenebilir kaynaklar `src/`, site `dist/` içindedir.

## GitHub Pages

Yayın çıktısı `docs/` içindedir. Pages kaynağı: `main` dalı, `/docs`.

GitHub Pages yalnızca statik dosyalar sunar. Randevu sayfasında otomatik e-posta gönderimi etkin değildir; bildirim için ayrıca bir sunucu gerekir. `docs/publication-config.js` içindeki endpoint yalnızca çalışan bir API bağlandıktan sonra değiştirilmelidir. Node sunucusu için `.env.example` anahtarlarını sunucu ortamında yapılandırın. Kimlik bilgilerini depoya eklemeyin.

KVKK metnindeki hizmet sağlayıcı, veri konumu, saklama süresi ve büro posta adresi gerçek işleyişe göre tamamlanmalıdır.

Doğrulama: `node --test --test-isolation=none scripts/appointment-api.test.cjs`.
