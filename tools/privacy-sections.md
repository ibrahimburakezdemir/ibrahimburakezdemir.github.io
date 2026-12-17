# Gizlilik politikası şablonları

Yeni bir oyun ya da uygulamanın gizlilik politikası bu bölümlerden kurulur. Metinler
Kanıt Zinciri (reklam + altın paketleri) ve ŞarjWatch (abonelik) politikalarından alındı.
`[köşeli parantez]` içleri ürüne göre doldurulur; ürüne uymayan cümle silinir, uydurulmaz.

## Yeni ürün eklerken

1. Politika sayfası: `src/pages/<urun>-privacy-en.html` ve `-tr.html` (Kanıt Zinciri'ninkini kopyala).
   Yapı: başlık, "Son güncelleme", özet kutusu (`.summary`), sonra aşağıdaki bölümler.
2. `tools/build.ps1` → `$Pages`: `only = @('en', 'tr')`, `fallback` = ürün sayfası, `titleText` / `descText`.
   Diğer diller İngilizcesine "EN" etiketiyle bağlanır; bunun için `kz_privacy` gibi bir
   değişken ekle (`$KzPrivacyLangs` satırlarını kopyala).
3. Gizlilik merkezi `src/pages/privacy-center.html`: ürüne bir `<li>` ekle. Etiketler:
   `pv_tag_ads` / `pv_tag_noads`, `pv_tag_iap`, `pv_tag_sub`, `pv_tag_location`, `pv_tag_noaccount`.
   Bağlantı metni için 19 dile `footer_privacy_<kisa>` anahtarı ekle.
   Yeni bir etiket gerekirse (ör. "Hesap gerekir", "Bulut eşitleme") 19 dile `pv_tag_*` olarak ekle.
4. Altbilgiye bir şey eklenmez; tek "Gizlilik" bağlantısı merkeze gider.
5. Merkezdeki `pv_updated` tarihini güncelle.

## Bölüm: Reklam (Google AdMob)

**EN.** The App offers optional rewarded video ads that you can watch to [get a hint / earn coins].
[There are no forced, banner or interstitial ads.] Ads are provided by **Google AdMob**, a
third-party advertising service operated by Google. To serve and measure ads, Google may collect:
device identifiers ([app- or developer-scoped identifiers; the advertising identifier (IDFA) is
not requested] / [the IDFA only if you allow tracking]), approximate location derived from the IP
address, ad interactions, and diagnostic data. Users in the EEA, the UK and Switzerland are asked
for consent before personalised ads are shown. See [Google's privacy policy](https://policies.google.com/privacy).

**TR.** Uygulama, [ipucu kazanmak / altın almak] için izleyebileceğiniz isteğe bağlı ödüllü video
reklamlar sunar. [Zorunlu reklam, banner ve geçiş reklamı yoktur.] Reklamlar, Google'ın işlettiği
üçüncü taraf reklam hizmeti **Google AdMob** tarafından sağlanır. Reklamı sunmak ve ölçmek için
Google şu tür verileri toplayabilir: cihaz tanımlayıcıları ([uygulama ya da geliştirici kapsamlı
tanımlayıcılar; reklam tanımlayıcısı (IDFA) istenmez] / [IDFA yalnız izlemeye izin verirseniz]),
IP adresinden türetilen yaklaşık konum, reklam etkileşimleri ve tanı verileri. Avrupa Ekonomik
Alanı, Birleşik Krallık ve İsviçre'deki kullanıcılardan kişiselleştirilmiş reklamdan önce izin istenir.

## Bölüm: Uygulama içi satın alma (tek seferlik)

**EN.**
- The App is free to download and optionally offers [coin packs (consumable) / ad removal (non-consumable)].
- Purchases are made entirely through **Apple** (App Store) [and **Google Play**]; payment is charged
  to your store account. We never see, receive or store your card or other payment details.
- [The transaction ID is kept only on your device so the same purchase is not processed twice; it is not sent to a server.]
- Refunds and payment problems are handled by Apple ([reportaproblem.apple.com](https://reportaproblem.apple.com)) [or Google Play]; we cannot issue refunds.
- [Consumable: Purchased coins are not tied to an account and are lost if you delete the App; there is no "Restore purchases" for consumables.]
- [Non-consumable: Use "Restore purchases" in [screen] after reinstalling or on a new device.]
- [Random rewards (spins, chests) are never sold for real money.]

**TR.**
- Uygulama ücretsiz indirilir ve isteğe bağlı olarak [altın paketleri (tüketilebilir) / reklam kaldırma (kalıcı)] sunar.
- Satın alma tamamen **Apple** (App Store) [ve **Google Play**] üzerinden yapılır; ödeme mağaza hesabınızdan
  tahsil edilir. Kart ya da diğer ödeme bilgilerinizi biz görmeyiz, almayız ve saklamayız.
- [İşlem kimliği, aynı satın alma iki kez işlenmesin diye yalnızca cihazınızda tutulur; sunucuya gönderilmez.]
- İade ve ödeme sorunları Apple üzerinden yürür ([reportaproblem.apple.com](https://reportaproblem.apple.com)) [ya da Google Play]; iadeyi biz yapamayız.
- [Tüketilebilir: Satın alınan altın hesaba bağlı değildir, uygulamayı silerseniz kaybolur; tüketilebilir ürünlerde "satın alımları geri yükle" yoktur.]
- [Kalıcı: Yeniden yüklemeden sonra ya da yeni cihazda [ekran]'daki "Satın alımları geri yükle" ile geri alınır.]
- [Rastgele ödüller (çark, sandık) gerçek parayla satılmaz.]

## Bölüm: Abonelik

Apple'ın abonelik kuralları (App Review 3.1.2) için şu bilgiler hem politika/ürün sayfasında hem
satın alma ekranında açıkça yazmalı: aboneliğin adı, süresi, fiyatı, otomatik yenileme, iptal yolu.
Uygulamanın içinde ve App Store açıklamasında **Gizlilik Politikası** ve **Kullanım Koşulları (EULA)**
bağlantısı olmalı. Kendi koşullarımız yoksa Apple'ın standart EULA'sı kullanılır:
`https://www.apple.com/legal/internet-services/itunes/dev/stdeula/` (App Store Connect'te varsayılan).

**EN.**
- [Name] is an optional [monthly / yearly] subscription [with a [N]-day free trial]. Price: shown in the App and the App Store before you buy, in your local currency.
- It renews automatically unless cancelled at least 24 hours before the end of the current period; the renewal is charged to your Apple ([and Google Play]) account.
- [If you cancel during the free trial, you are not charged.]
- Manage or cancel: iPhone: Settings → [your name] → Subscriptions → [Name]. [Android: Google Play → Payments & subscriptions → Subscriptions → [Name].] We cannot cancel subscriptions for you or see your payment details.
- Restore: after reinstalling or on a new device, tap "Restore purchases" on the [Name] screen.
- If the price changes, the store notifies you in advance and, where required, asks for your consent.
- The only thing the App reads from the store is whether your subscription is active.
- Terms of Use: [Apple's standard EULA link / our terms page].

**TR.**
- [Ad], isteğe bağlı [aylık / yıllık] bir aboneliktir [ve [N] günlük ücretsiz deneme içerir]. Fiyat, satın almadan önce uygulamada ve App Store'da yerel para biriminizle gösterilir.
- Mevcut dönem bitmeden en az 24 saat önce iptal edilmezse kendiliğinden yenilenir; yenileme ücreti Apple ([ve Google Play]) hesabınızdan alınır.
- [Ücretsiz deneme sırasında iptal ederseniz ücret alınmaz.]
- Yönetme ya da iptal: iPhone: Ayarlar → [adınız] → Abonelikler → [Ad]. [Android: Google Play → Ödemeler ve abonelikler → Abonelikler → [Ad].] Aboneliği sizin yerinize iptal edemeyiz, ödeme bilgilerinizi göremeyiz.
- Geri yükleme: yeniden yüklemeden sonra ya da yeni cihazda [Ad] ekranındaki "Satın alımları geri yükle"ye dokunun.
- Fiyat değişirse mağaza sizi önceden bilgilendirir ve gerektiğinde onayınızı ister.
- Uygulamanın mağazadan okuduğu tek şey aboneliğinizin etkin olup olmadığıdır.
- Kullanım Koşulları: [Apple'ın standart EULA bağlantısı / kendi koşullar sayfamız].

## Bölüm: Hiç veri toplanmıyorsa (özet kutusu)

**EN.** [App] does not collect any data, does not send it to a server and does not share it with
third parties. It contains no analytics, no advertising ID, no crash reporting service and no tracking.

**TR.** [Uygulama] hiçbir veri toplamaz, sunucuya göndermez ve üçüncü taraflarla paylaşmaz.
Analiz, reklam kimliği, çökme raporlama hizmeti ya da takip içermez.
