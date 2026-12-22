<p align="center"><b>English</b> · <a href="#türkçe"><b>Türkçe</b></a></p>

<p align="center"><img src="docs/banner-en.svg" width="100%" alt="Bu Ne? turns cryptic startup names into plain answers. IJPLMSVC: a usage survey for Canon printers, you can turn it off."></p>

<p align="center">
  <a href="https://gakkoshbey.github.io/bu-ne/"><b>Open the dictionary</b></a> ·
  <a href="https://github.com/GakkoshBEY/bu-ne/archive/refs/heads/main.zip"><b>Download the scanner</b></a> ·
  <a href="CONTRIBUTING.md"><b>Add a program</b></a>
</p>

<p align="center">
  <a href="https://github.com/GakkoshBEY/bu-ne/actions/workflows/check.yml"><img src="https://github.com/GakkoshBEY/bu-ne/actions/workflows/check.yml/badge.svg" alt="Check status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-125a63" alt="MIT license"></a>
</p>

# Bu Ne?

Your PC starts dozens of programs you never asked for, with names like `jhi_service` or `IJPLMSVC`. **Bu Ne?** (Turkish for "What is this?") explains them in plain words: what each one does, and what happens if you turn it off.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/report-en-dark.webp">
  <img src="docs/report-en-light.webp" alt="Sample report: 13 programs start with the PC, 5 can be turned off. One is open and shows what it does, what happens without it, how to turn it off, and the source.">
</picture>

<p align="center"><sub>A sample report, not a real PC.</sub></p>

## How it works

<img src="docs/how-en.svg" width="100%" alt="The scanner reads startup apps, the startup folder, services and scheduled tasks, looks each one up in the dictionary, and opens a report.">

It has two parts:

- **A dictionary.** One small file per program in [`entries/`](entries), in as many languages as people add. Every entry gives its source. When nobody knows, it says so.
- **A scanner.** It lists what starts with your Windows and shows the dictionary's answer next to each item.

## Check your PC

You need Windows 10 or 11. There is nothing to install.

1. [Download the ZIP](https://github.com/GakkoshBEY/bu-ne/archive/refs/heads/main.zip) and extract it.
2. Double-click `bune.cmd`. Windows may ask you to confirm, because the file came from the internet.
3. The report opens in your browser after about ten seconds.

The scanner:

- **only reads.** It never turns off, deletes or changes anything. You decide, and the report tells you where the switch is.
- **sends nothing.** The report is one file in your Temp folder. (While checking signatures, Windows may refresh its own certificate list, as it always does.)
- **leaves you out of it.** Folder paths, your account name and your PC name do not go into the report.

The whole scanner is one script you can read: [`scan/bune.ps1`](scan/bune.ps1).

It also compares each file's digital signature with the maker named in the dictionary and warns you when they differ. That is a hint, not a virus scan.

## Add a program

This is the most useful thing you can do, and it takes one file. The report writes the first half of it for you. See [CONTRIBUTING.md](CONTRIBUTING.md).

**Wanted first:** SteelSeries GG, Razer Synapse, Logitech G HUB, Corsair iCUE, MSI Afterburner, Dropbox, Zoom, Microsoft Teams, Brave Update, Intel Graphics Software.

Translating counts too: add your language next to `en` in any entry.

## What it does not cover yet

- Startup apps installed from the Microsoft Store.
- Services that run inside `svchost.exe`.
- Programs in the `RunOnce` keys, which start only one time.

## Development

Node 20 or later, no packages to install.

```
node tools/build.mjs     # check the entries and write dist/index.html
node --test              # run the tests (on Windows this runs the scanner too)
```

## License

[MIT](LICENSE), for the code and for the dictionary. The advice is written by volunteers and comes without a guarantee. Program names belong to their owners; this project is not connected with them.

---

# Türkçe

<p align="center"><a href="#bu-ne"><b>English</b></a> · <b>Türkçe</b></p>

<p align="center"><img src="docs/banner-tr.svg" width="100%" alt="Bu Ne? anlaşılmaz başlangıç adlarını sade cevaplara çevirir. IJPLMSVC: Canon yazıcıların kullanım anketi, kapatabilirsin."></p>

<p align="center">
  <a href="https://gakkoshbey.github.io/bu-ne/"><b>Sözlüğü aç</b></a> ·
  <a href="https://github.com/GakkoshBEY/bu-ne/archive/refs/heads/main.zip"><b>Tarayıcıyı indir</b></a> ·
  <a href="CONTRIBUTING.tr.md"><b>Program ekle</b></a>
</p>

Bilgisayarın her açılışta senin istemediğin onlarca program çalıştırıyor; adları da `jhi_service` ya da `IJPLMSVC` gibi. **Bu Ne?** bunları sade bir dille anlatır: ne işe yarar, kapatırsan ne olur.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/report-tr-dark.webp">
  <img src="docs/report-tr-light.webp" alt="Örnek rapor: bilgisayarla birlikte 13 program açılıyor, 5 tanesi kapatılabilir. Açık olan kayıtta ne işe yaradığı, kapatırsan ne olacağı, nasıl kapatılacağı ve kaynağı yazıyor.">
</picture>

<p align="center"><sub>Örnek rapordur, gerçek bir bilgisayara ait değildir.</sub></p>

### Nasıl çalışır

<img src="docs/how-tr.svg" width="100%" alt="Tarayıcı başlangıç uygulamalarını, başlangıç klasörünü, hizmetleri ve zamanlanmış görevleri okur, her birini sözlükte arar ve bir rapor açar.">

İki parçadan oluşur:

- **Sözlük.** [`entries/`](entries) klasöründe her program için küçük bir dosya var. Her kaydın kaynağı yazar. Bilinmiyorsa "bilinmiyor" der.
- **Tarayıcı.** Windows'la birlikte açılanları listeler, her birinin yanına sözlükteki açıklamayı koyar.

### Bilgisayarına bak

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

### Program ekle

Yapabileceğin en yararlı şey bu ve tek bir dosya yeter. Dosyanın yarısını rapor senin için hazırlar. Ayrıntılar [katkı rehberinde](CONTRIBUTING.tr.md).

**Önce bunları arıyoruz:** SteelSeries GG, Razer Synapse, Logitech G HUB, Corsair iCUE, MSI Afterburner, Dropbox, Zoom, Microsoft Teams, Brave Update, Intel Graphics Software.

### Henüz bakmadıkları

- Microsoft Store'dan kurulan başlangıç uygulamaları.
- `svchost.exe` içinde çalışan hizmetler.
- Yalnız bir kez çalışan `RunOnce` kayıtları.

### Lisans

Kod da sözlük de [MIT](LICENSE) lisanslıdır. Öneriler gönüllülerin yazdığı tavsiyelerdir, garanti verilmez. Program adları sahiplerine aittir; bu projenin onlarla bir bağı yoktur.
