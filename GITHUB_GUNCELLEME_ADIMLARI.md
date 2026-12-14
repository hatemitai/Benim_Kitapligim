# Mevcut Buket Kitaplığım sitesinde giriş hatasını düzeltme — v4.0

## Sadece giriş sorununu gidermek için

1. GitHub deponuzdaki `data/books.json` dosyasını indirin ve yedekleyin.
2. `Buket_Caliskan_Kitapligim_v4.0_Sadece_Giris_Duzeltmesi.zip` dosyasını açın.
3. İçindeki **index.html**, **js/app.js**, **css/styles.css** ve **sw.js** dosyalarını aynı klasör yapısıyla GitHub deponuza yükleyin.
4. GitHub Pages yayını yenilendiğinde uygulamayı tarayıcıdan yeniden açın.
5. `Yönetici` → geçerli GitHub Fine-grained PAT ile giriş yapın.
6. 401 alırsanız PAT yenileyin: https://github.com/settings/personal-access-tokens/new

**Bu küçük güncellemede `data/books.json` ve kapaklar yoktur.** Kayıtlarınızı sıfırlamaz. `config.json` dosyanızın üzerine yazmaz.

## Giriş hatalarını ayırt edin

- **401:** Anahtar geçersiz / iptal edilmiş / süresi dolmuş. Yeni PAT gerekli.
- **403:** GitHub depo erişimi veya token izni eksik. `Contents: Read and write` seçin.
- **404:** Repo veya data/books.json yanlış konumda ya da yetki yetersiz. `config.json` kontrol edin.
- **Ağ kesildi:** Oturum hatası doğrudan token silmez. Ağ dönünce `Kayıtlı oturumu yeniden dene` kullanın.

**Sınır:** Doğru olmayan / süresi dolmuş bir GitHub token'ı hiçbir uygulama güncellemesi geçerli kılamaz. Token'ı kodda veya sohbette paylaşmayın.
