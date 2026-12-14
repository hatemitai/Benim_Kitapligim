# Buket Çalışkan — Kitaplığım v4.0 | GitHub Yönetici Giriş Hatası Düzeltildi

14 Aralık 2026 · Windows, Android, iPhone için GitHub Pages PWA · Supabase gerektirmez.

## v4.0: giriş ekranı ve oturum onarımı

- **401:** GitHub anahtarının yanlış, iptal edilmiş veya süresinin dolmuş olduğu açıkça bildirilir. **Geçersiz bir anahtar yazılımla geçerli hale getirilemez; yeni PAT oluşturmanız gerekir.**
- **403:** Depoya erişim/izin sorunu ayrı bildirilir; hız sınırı `X-RateLimit-Remaining: 0` ise geçici hata olarak işlenir.
- **404:** `config.json` owner/repo/branch veya depo/dosya erişimiyle ilgili ayrı uyarı.
- Geçici ağ veya GitHub 5xx hatalarında saklanan token **silinmez**; yönetici yetkileri doğrulanana kadar *ziyaretçi modunda* kalınır ve **Kayıtlı oturumu yeniden dene** ile doğrulama yeniden yapılır.
- **Eski hatalı `repo.permissions.push` zorunlu kontrolü kaldırıldı.** Bu alan fine-grained PAT'e göre her zaman kesin yetki göstergesi olmayabilir. GitHub kullanıcı hesabı ve repo okuma erişimi denetlenir; **gerçek dosya yazma izni her kayıt sırasında GitHub sunucusunca uygulanır.**
- Kullanıcının yanlışlıkla `Bearer ` ön ekiyle yapıştırdığı anahtar temizlenir; GitHub hesap parolasının PAT olmadığı açıklanır.
- `sessionStorage` anahtarı v3 ile uyumludur. Aynı sekmedeki normal yenilemelerde yeniden doğrulanır. Sekme kapanınca yeniden giriş gerekebilir; “beni sonsuza kadar hatırla” yapılmadı.
- Giriş penceresine GitHub token oluşturma adımlarını içeren açılır yardım eklendi.
- **PWA önbellek sürümü v4'e yükseltildi.** CSS/JavaScript varlıklarına sürüm parametresi eklenerek eski yazılımın önbellekten sunulması önlendi.
- **70 kitap, 70 kapak ve v3'teki özgün konu açıklamaları korunmuştur.** `data/books.json` eski paketle dosya düzeyinde aynıdır.

## En güvenli güncelleme (MEVCUT GitHub kitaplığınıza)

1. Depoda bulunan mevcut `data/books.json` dosyasını ve kapak klasörünü **yedekleyin**.
2. **`Buket_Caliskan_Kitapligim_v4.0_Sadece_Giris_Duzeltmesi.zip`** içindeki dosyaları deponuzun kök dizinine yükleyin. Bu paket `data/books.json`, `assets/covers`, `assets/logo.webp` veya `config.json` içermez; mevcut kitap/notlar değişmez.
3. Commit sonrasında sitenizi açın. Eski görünüm görürseniz Chrome / Edge'de `Ctrl+Shift+R`, iPhone Safari'de siteyi yeniden açma veya PWA'yı kaldırıp yeniden ekleme gerekebilir.
4. Yönetici girişinde yeni veya geçerli bir **GitHub Fine-grained Personal Access Token** kullanın.

**Yeni kurulum:** Tam v4.0 ZIP'ini köke çıkarın; içindeki 70 kitabın verisi depo kökünde başlayacaktır. Önceden kitaplarınız varsa tam paketteki `data/books.json` ile üzerlerine yazmayın.

## Yeni GitHub erişim anahtarı (401 sorununu çözer)

1. https://github.com/settings/personal-access-tokens/new adresini açın (GitHub hesabınıza giriş yapın).
2. **Resource owner:** `hatemitai` (veya kendi repo sahibiniz).
3. **Repository access:** `Only select repositories` → `Buket_Kitapligim`.
4. **Repository permissions → Contents:** `Read and write`.
5. Geçerlilik süresini seçip **Generate token** tıklayın. `github_pat_...` biçimindeki anahtarı yalnızca cihazınızdaki yönetici giriş ekranına yapıştırın.
6. `config.json` dosyasında `owner`, `repo`, `branch`, `adminLogin` alanlarının kullandığınız hesap ve depoya ait olduğunu doğrulayın.

**Güvenlik:** `config.json` veya kaynak koda token/parola yazmayın. GitHub anahtarını üçüncü kişilerle paylaşmayın. Bu uygulama kendi OAuth sunucusu olmadan GitHub Pages üzerinde çalışır; GitHub kullanıcı adı/şifresiyle oturum açma yerine kişisel erişim anahtarı kullanır. Sizin yetkilendirmediğiniz kişiler için admin yazma yetkisi oluşturmaz. Gerçek token'ı yalnızca GitHub API doğrulayabilir.

## Test kapsamı

Masaüstü 1440×900 ve mobil 390×844 Chromium simülasyonlarında sahte GitHub API yanıtlarıyla kontrol edildi: 70 kitap, 401/403/404, yanlış GitHub kullanıcısı, eksik `repo.permissions.push` alanı, giriş, yeniden yükleme benzetimi, favori kaydı, ağ kesintisi ve anahtar silmeden yeniden doğrulama, çıkış. JavaScript statik sözdizimi testleri başarılı. **Gerçek GitHub PAT ile canlı doğrulama yapılmadı** (kullanıcının gizli anahtarı bu ortamda yok). Gerçek Android/iOS cihaz testi de yapılmadı.

---

# Önceki sürümden devralınan özellikler (v3.0)

GitHub Pages üzerinde çalışan, Windows / Android / iPhone uyumlu **Progressive Web App (PWA)**. Ücretsiz statik barındırma; Supabase, haricî veritabanı ve özel sunucu gerekmez. Yönetici yazma işlemleri için yalnızca GitHub erişim anahtarı gerekir. **Yönetici yazma yetkisi doğrudan GitHub tarafından doğrulanır.**


## v3.0 — Araştırılmış kitap konuları (14 Aralık 2026)

- **70 kitabın tamamında “Konu” alanı özgün, spoiler içermeyen Türkçe açıklamalarla dolduruldu.** Konular, kapak eşleşmeleri ve kitap/yayınevi tanıtımları üzerinden derlendi; yayıncı metinleri aynen kopyalanmadı.
- **69 kitapta** ayrıntı panelinden açılabilen bir **“Konu kaynağını görüntüle”** bağlantısı bulunur. Bunların bir bölümü yayınevi sayfaları, diğerleri kitap mağazası ve katalog kayıtlarıdır; edisyon/kapak varyasyonları olabileceğinden özgün baskı bilgileri yönetici tarafından teyit edilebilir.
- **“Son Koloni”** başlıklı görselin yazar/edisyon bilgisi güvenilir biçimde eşleştirilemediği için olay örgüsü uydurulmadı: bu kayıt ayrıntıda **“Doğrulanamadı”** uyarısı gösterir.
- 32 kayıt üzerinde başlık/yazar düzeltmesi yapıldı; varsa önceki başlık `oldTitle` alanında korundu ve arama/mükerrer kontrolü bu eski başlığı da tarar.
- **Veri kaybına karşı:** Daha önce GitHub üzerinden yeni kitap/not eklediyseniz bu ZIP'teki `data/books.json` dosyasıyla doğrudan üzerine yazmayın. Önce mevcut veriyi yedekleyin, yeni açıklamaları *kitap ID'sine göre* birleştirin.
- Ayrıntılı yazar, kaynak ve konu kontrol çizelgesi: `KONU_KAYNAK_RAPORU.csv`.
- Kaynaklar uygulama ziyaretçilerine açık olduğu için kişisel değerlendirmeler değil, genel kitap katalog bilgileri kullanılmıştır.

## Pakette neler var?

- Yüklediğiniz **Buket Çalışkan logosu**, siyah-ceviz-altın tonlarda 3D perspektifli, ışıklı raflı duyarlı tasarım.
- İlk görsel kolajı ve son kitap klasörü ekran görüntüsü birleştirilerek oluşturulmuş **70 başlangıç kitap kaydı ve 70 yerel kapak görseli**. Görselde tekrarlanan kapaklar ikinci fiziksel kopya olarak varsayılmamıştır. Özellikle küçük yazılı kapaklardaki **başlık ve yazar bilgileri ön içe aktarımdır, yönetici tarafından doğrulanmalıdır**.
- Kitap adı, yazar, ISBN ile arama; bulunursa **“Bu kitap kitaplığında olabilir!”** uyarısı; aynı kitabı yeniden kaydetmeyi engelleme ve **Adet** alanı.
- **Favori Kitaplarım**, durum filtreleri (Okunacak / Okunuyor / Okundu / Yarım bırakıldı / Ödünç Verildi), kitap konusu, kişisel notlar ve ayrıntı penceresi.
- Yönetici: ekle / düzenle / sil / favoriye al, diğer ziyaretçiler yalnızca görüntüler.
- Kapak görseli yükleme, masaüstünde **Ctrl+V** ile yapıştırma, telefonda **kamera ile çekme**; otomatik Türkçe/İngilizce OCR ve Open Library üzerinden başlık, yazar, ISBN, basım yılı, yayınevi, varsa açıklama çekme. OCR sonucu her zaman gözle kontrol edilmelidir.
- Yüklenen kapak **tarayıcıda küçültülür** ve GitHub deposuna WebP olarak kaydedilir. OCR işlemi cihazda yapılır; tanınan metin Open Library'de arama yapmak için gönderilebilir.
- Kitapyurdu / D&R / BKM Kitap / Google Kitaplar'a kitap adıyla açılan **alışveriş araması** (ödeme veya stok garantisi yoktur).
- Masaüstü ve telefon ana ekranına kurulabilen PWA, önbelleğe alınmış kitaplığı çevrimdışı görüntüleme, aşağı kaydırınca sağ altta **↑** düğmesi.
- Yönetici anahtarı **sessionStorage** içinde sekme yaşamı boyunca korunur; normal sayfa yenilemede giriş korunur. Sekme veya PWA oturumu kapatıldığında yeniden giriş gerekebilir.

## GitHub'a kurulum (5 adım)

1. GitHub'da `hatemitai/Buket_Kitapligim` deponuzu açın. **İçeriği yedekleyin.** Özellikle mevcut kitapları barındıran `data/books.json` dosyanız varsa paketteki dosyayla üzerine yazmak eski kayıtları silebilir. Mevcut veriyi önce koruyun / birleştirin.
2. Bu ZIP dosyasının **içindeki tüm dosya ve klasörleri** deponun `main` dalındaki kök dizine yükleyin (`index.html` depo kökünde olmalı). ZIP'i tek dosya olarak yüklemek çalışmaz. GitHub'da **Add file → Upload files → Commit changes** kullanılabilir.
3. `config.json` varsayılan olarak aşağıdaki hesaba göre hazırlanmıştır:

   ```json
   {"owner":"hatemitai","repo":"Buket_Kitapligim","branch":"main","adminLogin":"hatemitai"}
   ```

   Farklı bir hesap/depo kullanıyorsanız **GitHub üzerinde** bu alanları değiştirin. `adminLogin` kitabı değiştirmesine izin verilecek **tek GitHub kullanıcı adı** olmalıdır. Özel GitHub token'ı veya kullanıcı parolası hiçbir dosyaya yazılmamalıdır.
4. Depoda **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save** yolunu izleyin. Yayımlandığında varsayılan adres: `https://hatemitai.github.io/Buket_Kitapligim/`.
5. GitHub'da **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token** bölümünden kısa süreli, yalnızca ilgili depoyu seçen bir token oluşturun. **Repository permissions → Contents → Read and write** yeterlidir. Siteye girip **Yönetici Girişi** bölümüne bu anahtarı *manuel olarak* yapıştırın. GitHub hesabı `adminLogin` ile eşleşmeli ve depoya yazabilmelidir.

> **Önemli:** GitHub Pages yalnızca statik web sitesi sunar. Dolayısıyla gerçek, güvenli ve siteye gömülü bir “admin kullanıcı adı / parola doğrulama sunucusu” burada yoktur. Parolayı JavaScript içine yazmak güvenli değildir. Bu uygulama GitHub kişisel erişim anahtarını GitHub API ile doğrular; asıl yazma güvenliğini **GitHub'ın depo izinleri** uygular. Daha kullanıcı dostu GitHub OAuth girişine geçmek için güvenli bir sunucu/worker arka ucu gerekir.

## Cihazlara yükleme

- **Windows:** Microsoft Edge / Google Chrome üzerinden yayın URL'sini açıp adres çubuğundaki **Uygulamayı yükle** seçeneğini kullanın.
- **Android:** Chrome'da yayın URL'sini açın → menü → **Ana ekrana ekle / Uygulamayı yükle**.
- **iPhone:** Safari'de yayın URL'sini açın → **Paylaş → Ana Ekrana Ekle**. Bu web tabanlı kurulumdur; App Store'da yerel IPA uygulaması değildir.

**GitHub Pages HTTPS**, service worker ve kamera erişimi için gereklidir. `file://` üzerinden çift tıklayarak tüm özellikler çalışmaz. Yerel geliştirme için `python -m http.server 8000` kullanabilirsiniz.

## Kitap ekleme iş akışı

1. **Yönetici → Yeni Kitap Ekle**.
2. `Görsel Seç` veya `Kamera ile Çek` → fotoğraf seçildiğinde **OCR otomatik başlar**; elle yeniden başlatmak için `⌕ Görüntüden Bilgileri Tanı` düğmesi vardır.
3. OCR sonucu **“Tanınan metin”** alanında görünür; **Kitap Adı** alanı ilk makul başlık adayıyla doldurulur.
4. `⌕ Bu metinle kitap kataloğunda ara` ile Open Library adaylarını bulun; uygun kitabı seçince başlık, yazar, ISBN vb. alanlar dolar (katalog sonucu bulunmayabilir).
5. Kırmızı/sarı uyarıdaki benzer kitapları kontrol edin. Varsa yeni kayıt açmak yerine eski kaydı açıp **Adet** alanını artırın.
6. **Kitaplığa Kaydet** deyince kapak varsa önce küçültülmüş WebP dosyası, sonra `data/books.json` GitHub API aracılığıyla güncellenir. Aynı anda başka bir yönetici güncelleme yaptıysa üzerine yazmayı önlemek için işlem uyarı verir.

## Dosya düzeni

```
index.html
config.json
manifest.webmanifest
sw.js
.nojekyll
css/styles.css
js/app.js
data/books.json
assets/logo.webp
assets/icons/icon-192.png
assets/icons/icon-180.png
assets/icons/icon-512.png
assets/covers/kitap-001.webp ... kitap-057.webp
assets/covers/yeni-001.webp ... yeni-013.webp
css/kitaplik-3d.css
```

`supabase/01_schema_rls.sql` **yoktur ve gerekli değildir**.

## Önemli güvenlik / gizlilik / teknik sınırlar

- **Herkes görebilir:** GitHub Pages herkese açık bir depo üzerinden yayımlanırsa **kitap adları, kapaklar, kişisel notlar, favoriler ve durumlar** herkese açıktır. Kişisel veya gizli not eklemeyin. Gerçekten özel katalog gerekirse erişim kontrollü bir arka uç gerekir.
- **Token:** Asla kaynak koduna, ekran görüntüsüne, destek mesajına veya GitHub depo dosyasına eklemeyin. Token'ı yalnızca yetkili bilgisayar/telefonda girin, süresini kısıtlayın ve gerekiyorsa GitHub'dan iptal edin. Token tarayıcı sekmesinin `sessionStorage` alanında tutulur; tarayıcının güvenliğine bağlıdır. OCR için kullanılan Tesseract.js kütüphanesi **cdnjs** üzerinden ihtiyaç anında indirilir; güvenilmeyen cihaz/eklenti veya ağ kullanmayın.
- **OCR çevrimiçi ilk yükleme:** Tesseract.js ve `tur`/`eng` dil verileri ağdan yüklenir; internet, cihaz belleği ve net/aydınlık kapak görüntüsü gerekir. OCR/katalog araması başarısızsa tüm alanlar elle doldurulabilir.
- **Katalog API:** Open Library herkese açık harici bir hizmettir; veri tam olmayabilir, Türkçe baskı bilgileri farklı olabilir. Kapak resmi burada değilse Open Library kapak bağlantısı kullanılabilir.
- **GitHub değişiklik gecikmesi:** Admin kaydettikten sonra admin ekranı hemen güncellenir, herkese açık Pages sürümünün yenilenmesi biraz gecikebilir. Servis çalışanı çevrimdışı önbellekten eski veri gösterebilir; bağlantı geri geldiğinde yeniden yükleyin.
- **Satın alma:** Alışveriş, harici mağazalardaki arama sayfalarına yönlendirir. Ödeme, fiyat, stok, sipariş takibi, üyelik uygulama içinde bulunmaz.
- **Yedek:** Güncel `data/books.json` ve `assets/covers/` klasörlerini düzenli olarak depodan yedekleyin.

## Test

Playwright ile masaüstü (1440×900) ve mobil (390×844) görünümde şu işlevler sahte GitHub yanıtları ve OCR motoru simülasyonuyla doğrulandı: 70 başlangıç kitabının listelenmesi, arama, mükerrer uyarısı, detay penceresi, admin yetkilendirmesi, yeni kitap kaydetme ve hata vermeyen temel etkileşimler. Gerçek GitHub kimlik bilgileriyle canlı kaydetme, canlı Open Library ve Tesseract OCR ağ yüklemeleri bu çalışma ortamında uçtan uca sınanamamıştır.

© Buket Çalışkan. Kullanıcı tarafından sağlanan logo/kapak derlemesi proje içine eklenmiştir.

## v2.0 — Görsellerden alınan yeni kitaplar

İlk 57 kitap kaydı korunmuştur. Son yüklenen kitap klasörü ekran görüntüsünden **13 yeni kapak** eklendi. Son toplam **70 farklı kayıt**. İki farklı **Baytar Hanım** kapağı alt başlıklarına göre bağımsız kayıt olarak tutuldu; kolajdaki tekrar eden aynı eser fotoğrafları yeniden satın alınmış gibi sayılmadı. Başlıklar ve yazarlar ekran görüntüsünden elle okunabildiği kadarıyla aktarılmıştır. Düşük çözünürlüklü görsellerin bilgileri yöneticinin denetimini gerektirir.

Yeni başlıklar: Baytar Hanım — Saye, Herkes Gider mi?, Giryan, Tehlikeli Düşler, Son Koloni, İnsancıklar, Güz Gözleri, Baytar Hanım — Güriz, Zorba, Bülbül, Güneşin Dokunuşu, Zaten Kırılmış Bir Kızsın, Büyüler Kurşunlar. Bazı yazar alanları kesin okunamadığından **boş bırakıldı**. Kapak görselleri ayrı orijinal fotoğraf olmadığı için ekran görüntüsünden kırpılmış, keskinlikleri özgün kapaklardan düşük olabilir.

## Önceki sürümü güncelliyorsanız — veri kaybını önleyin

Önceki sürüm zaten GitHub deponuzda çalışıyorsa ve uygulama üzerinden kitap/not/favori eklediyseniz, ZIP içindeki `data/books.json` dosyasını eski dosyayla körlemesine değiştirmeyin. GitHub'da mevcut `data/books.json` dosyasını önce indirip yedekleyin; eski dosyanızdaki yeni kitap/not/favori/durumları v2.0 JSON dosyasıyla **birleştirin**. Yalnızca `index.html`, `css`, `js`, `assets` ve PWA dosyalarını değiştirmek verileri korur ancak yeni 13 kitabı otomatik katalogda göstermez; bu kitapların JSON kayıtları da eklenmelidir. Ayrıca yeni `assets/covers/yeni-*.webp` görselleri yüklenmelidir. Bu pakette GitHub'daki mevcut verileriniz otomatik olarak okunup birleştirilmemiştir.

## Test kapsamının sınırı

Testler Chromium ortamında masaüstü ve mobil ekran ölçülerinde, **sahte GitHub yanıtları** kullanılarak çalıştırıldı: 70 kayıt, arama, kitap ayrıntısı, mükerrer engeli, görünüm, yeni kayıt gönderimi, OCR/kamera alanı simülasyonu ve `sessionStorage` içinde oturum anahtarının saklanması. Tarayıcı yenileme sırasında gerçek GitHub kimlik doğrulaması, gerçek iOS Safari/Android cihazları ve OCR kütüphanesinin internetten çalışma dosyaları yüklenerek uçtan uca **canlı** test edilmedi. Bu nedenle bunlar sunucuda yayımlandıktan sonra gerçek cihazlarda ayrıca doğrulanmalıdır.
