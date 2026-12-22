<p align="center"><img src="docs/banner-tr.svg" width="100%" alt="Bu Ne? anlaşılmaz başlangıç adlarını sade cevaplara çevirir. IJPLMSVC: Canon yazıcıların kullanım anketi, kapatabilirsin."></p>

<p align="center">
  <a href="https://gakkoshbey.github.io/bu-ne/"><b>Sözlüğü aç</b></a> ·
  <a href="https://github.com/GakkoshBEY/bu-ne/archive/refs/heads/main.zip"><b>Tarayıcıyı indir</b></a> ·
  <a href="CONTRIBUTING.tr.md"><b>Program ekle</b></a> ·
  <a href="README.md"><b>English</b></a>
</p>

# Bu Ne?

Bilgisayarın her açılışta senin istemediğin onlarca program çalıştırıyor; adları da `jhi_service` ya da `IJPLMSVC` gibi. **Bu Ne?** bunları sade bir dille anlatır: ne işe yarar, kapatırsan ne olur.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/report-tr-dark.webp">
  <img src="docs/report-tr-light.webp" alt="Örnek rapor: bilgisayarla birlikte 13 program açılıyor, 5 tanesi kapatılabilir. Açık olan kayıtta ne işe yaradığı, kapatırsan ne olacağı, nasıl kapatılacağı ve kaynağı yazıyor.">
</picture>

<p align="center"><sub>Örnek rapordur, gerçek bir bilgisayara ait değildir.</sub></p>

## Nasıl çalışır

<img src="docs/how-tr.svg" width="100%" alt="Tarayıcı başlangıç uygulamalarını, başlangıç klasörünü, hizmetleri ve zamanlanmış görevleri okur, her birini sözlükte arar ve bir rapor açar.">

İki parçadan oluşur:

- **Sözlük.** [`entries/`](entries) klasöründe her program için küçük bir dosya var. Her kaydın kaynağı yazar. Bilinmiyorsa "bilinmiyor" der.
- **Tarayıcı.** Windows'la birlikte açılanları listeler, her birinin yanına sözlükteki açıklamayı koyar.

## Bilgisayarına bak

Windows 10 ya da 11 yeterli. Kurulacak bir şey yok.

1. [ZIP'i indir](https://github.com/GakkoshBEY/bu-ne/archive/refs/heads/main.zip) ve bir klasöre çıkar.
2. `bune.cmd` dosyasına çift tıkla. Dosya internetten geldiği için Windows onay isteyebilir.
3. Yaklaşık on saniye sonra rapor tarayıcında açılır.

Tarayıcı:

- **Yalnız okur.** Hiçbir şeyi kapatmaz, silmez, değiştirmez. Kararı sen verirsin; rapor düğmenin nerede olduğunu söyler.
- **Hiçbir yere bir şey göndermez.** Rapor, Temp klasöründe tek bir dosyadır. (İmzalara bakılırken Windows her zamanki gibi kendi sertifika listesini yenileyebilir.)
- **Seni yazmaz.** Klasör yolları, hesap adın ve bilgisayarının adı rapora girmez.

Tarayıcının tamamı okuyabileceğin tek bir betik: [`scan/bune.ps1`](scan/bune.ps1).

Ayrıca her dosyanın dijital imzasını sözlükteki yapımcıyla karşılaştırır, tutmuyorsa uyarır. Bu bir ipucudur, virüs taraması değildir.

## Program ekle

Yapabileceğin en yararlı şey bu ve tek bir dosya yeter. Dosyanın yarısını rapor senin için hazırlar. Ayrıntılar [katkı rehberinde](CONTRIBUTING.tr.md).

**Önce bunları arıyoruz:** SteelSeries GG, Razer Synapse, Logitech G HUB, Corsair iCUE, MSI Afterburner, Dropbox, Zoom, Microsoft Teams, Brave Update, Intel Graphics Software.

## Henüz bakmadıkları

- Microsoft Store'dan kurulan başlangıç uygulamaları.
- `svchost.exe` içinde çalışan hizmetler.
- Yalnız bir kez çalışan `RunOnce` kayıtları.

## Lisans

Kod da sözlük de [MIT](LICENSE) lisanslıdır. Öneriler gönüllülerin yazdığı tavsiyelerdir, garanti verilmez. Program adları sahiplerine aittir; bu projenin onlarla bir bağı yoktur.
