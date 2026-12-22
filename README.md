<p align="center"><b>English</b> · <a href="#türkçe"><b>Türkçe</b></a></p>

<p align="center"><img src="docs/banner-en.svg" width="100%" alt="Bu Ne? turns cryptic startup names into plain answers. IJPLMSVC: a usage survey for Canon printers, you can turn it off."></p>

<p align="center">
  <a href="https://gakkoshbey.github.io/bu-ne/"><b>Open the dictionary</b></a> ·
  <a href="https://github.com/GakkoshBEY/bu-ne/releases/latest/download/bu-ne.cmd"><b>Download the scanner</b></a> ·
  <a href="CONTRIBUTING.md"><b>Add a program</b></a>
</p>

<p align="center">
  <a href="https://github.com/GakkoshBEY/bu-ne/actions/workflows/check.yml"><img src="https://github.com/GakkoshBEY/bu-ne/actions/workflows/check.yml/badge.svg" alt="Check status"></a>
  <a href="https://github.com/GakkoshBEY/bu-ne/releases/latest"><img src="https://img.shields.io/github/v/release/GakkoshBEY/bu-ne?color=125a63" alt="Latest release"></a>
  <a href="https://www.virustotal.com/gui/file/5888bb9fdf94777a49c5108baa1bf6d7efdc383e7673e3460f4f102c337f7a88"><img src="https://img.shields.io/badge/VirusTotal%20v1.0.0-0%20of%2062-1b6b3a" alt="VirusTotal, v1.0.0: flagged by 0 of 62 antivirus engines"></a>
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

You need Windows 10 or 11. There is nothing to install or unzip.

1. Download [`bu-ne.cmd`](https://github.com/GakkoshBEY/bu-ne/releases/latest/download/bu-ne.cmd).
2. Double-click it. The report opens in your browser after about ten seconds.

Your browser or Windows may warn you, because the file is new and not signed with a paid certificate. It is plain text: right-click it and open it in Notepad to read everything it does before you run it.

## Is it safe?

You should not have to take our word for it. The scanner is about 200 lines of plain text with no hidden or packed parts: [`scan/bune.ps1`](scan/bune.ps1). This is all of it, from top to bottom:

| Part | What it does |
|---|---|
| Startup apps | Reads the `Run` and `RunOnce` lists that Windows keeps in the registry, and whether each item is switched on. |
| Store apps | Reads which Microsoft Store apps are set to start. |
| Startup folder | Reads the shortcuts in your Startup folders. |
| Services | Reads the services set to start automatically, including those that share `svchost.exe`. |
| Scheduled tasks | Reads the tasks that run when the PC starts or you sign in. |
| Signatures | Asks Windows who signed each file, up to eight files at a time. |
| Cleaning | Removes your account name, PC name and folder paths from the list. |
| Report | Writes one file, `bune-report.html`, to your Temp folder and opens it. |

It never turns off, deletes or changes anything, and it sends nothing. (While checking signatures, Windows may refresh its own certificate list, as it always does.)

**How this is enforced.** On every change, an [automatic check](test/bune.test.mjs) takes the script apart and compares each command in it with a short list of allowed ones. A command that deletes, changes a setting or uses the internet makes the check fail.

**What antivirus programs say.** [VirusTotal scanned v1.0.0](https://www.virustotal.com/gui/file/5888bb9fdf94777a49c5108baa1bf6d7efdc383e7673e3460f4f102c337f7a88) on 22 December 2026: none of 62 engines flagged it, Microsoft, Kaspersky, ESET and Bitdefender among them. The result is for that exact file; a clean scan is a good sign, not a proof.

**How to check it yourself**

- Open `bu-ne.cmd` in Notepad. The first lines start PowerShell, then comes the script, then the report page with the dictionary.
- Compare its fingerprint with the one on the [release page](https://github.com/GakkoshBEY/bu-ne/releases/latest): run `certutil -hashfile bu-ne.cmd SHA256`. GitHub builds the file from this source code, not a person.
- Upload the file to [VirusTotal](https://www.virustotal.com) yourself and compare.
- Or skip the download and search the [online dictionary](https://gakkoshbey.github.io/bu-ne/) by name.

The report also compares each file's signature with the maker named in the dictionary and warns you when they differ. That is a hint, not a virus scan: Bu Ne? cannot tell you that a PC is clean.

## Add a program

This is the most useful thing you can do, and it takes one file. The report writes the first half of it for you. See [CONTRIBUTING.md](CONTRIBUTING.md).

**Wanted first:** SteelSeries GG, Razer Synapse, Logitech G HUB, Corsair iCUE, MSI Afterburner, Dropbox, Zoom, Microsoft Teams, Brave Update, Intel Graphics Software.

Translating counts too: add your language next to `en` in any entry.

## What it does not cover yet

- Drivers and browser extensions.
- Items made and signed by Microsoft are counted but not explained, unless the dictionary has them.
- Startup items of other accounts on the same PC.

## Development

Node 20 or later, no packages to install.

```
node tools/build.mjs     # check the entries and write the site and bu-ne.cmd to dist/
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
  <a href="https://github.com/GakkoshBEY/bu-ne/releases/latest/download/bu-ne.cmd"><b>Tarayıcıyı indir</b></a> ·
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

Windows 10 ya da 11 yeterli. Kurulacak ya da ZIP'ten çıkarılacak bir şey yok.

1. [`bu-ne.cmd`](https://github.com/GakkoshBEY/bu-ne/releases/latest/download/bu-ne.cmd) dosyasını indir.
2. Çift tıkla. Yaklaşık on saniye sonra rapor tarayıcında açılır.

Dosya yeni olduğu ve ücretli bir sertifikayla imzalanmadığı için tarayıcın ya da Windows uyarabilir. İçi düz metindir: çalıştırmadan önce sağ tıklayıp Not Defteri'yle açabilir, ne yaptığını okuyabilirsin.

### Güvenli mi?

Bize inanmak zorunda kalmamalısın. Tarayıcı yaklaşık 200 satırlık düz metin; gizli ya da sıkıştırılmış bir parçası yok: [`scan/bune.ps1`](scan/bune.ps1). Baştan sona yaptığı her şey bu:

| Bölüm | Ne yapar |
|---|---|
| Başlangıç uygulamaları | Windows'un kayıt defterinde tuttuğu `Run` ve `RunOnce` listelerini ve her birinin açık olup olmadığını okur. |
| Store uygulamaları | Microsoft Store uygulamalarından hangilerinin açılışta başladığını okur. |
| Başlangıç klasörü | Başlangıç klasörlerindeki kısayolları okur. |
| Hizmetler | Kendiliğinden başlayan hizmetleri okur; `svchost.exe` dosyasını paylaşanlar da dâhil. |
| Zamanlanmış görevler | Bilgisayar açılınca ya da oturum açınca çalışan görevleri okur. |
| İmzalar | Her dosyayı kimin imzaladığını Windows'a sorar, aynı anda en fazla sekiz dosyaya bakar. |
| Temizleme | Hesap adını, bilgisayarının adını ve klasör yollarını listeden çıkarır. |
| Rapor | Temp klasörüne tek bir dosya yazar (`bune-report.html`) ve onu açar. |

Hiçbir şeyi kapatmaz, silmez, değiştirmez; hiçbir yere bir şey göndermez. (İmzalara bakılırken Windows her zamanki gibi kendi sertifika listesini yenileyebilir.)

**Bunu ne sağlıyor?** Her değişiklikte [otomatik bir denetim](test/bune.test.mjs) betiği parçalarına ayırır ve içindeki her komutu kısa bir izinli listesiyle karşılaştırır. Silen, ayar değiştiren ya da internete çıkan bir komut eklenirse denetim kırmızı yanar.

**Virüs programları ne diyor?** [VirusTotal v1.0.0 dosyasını taradı](https://www.virustotal.com/gui/file/5888bb9fdf94777a49c5108baa1bf6d7efdc383e7673e3460f4f102c337f7a88) (22 Aralık 2026): 62 programın hiçbiri zararlı bulmadı; aralarında Microsoft, Kaspersky, ESET ve Bitdefender da var. Sonuç yalnız o dosya içindir. Temiz çıkması iyi bir işarettir, kesin kanıt değildir.

**Kendin nasıl bakarsın?**

- `bu-ne.cmd` dosyasını Not Defteri'yle aç. İlk satırlar PowerShell'i başlatır; ardından betik, sonra da sözlüğü taşıyan rapor sayfası gelir.
- Parmak izini [sürüm sayfasındakiyle](https://github.com/GakkoshBEY/bu-ne/releases/latest) karşılaştır: `certutil -hashfile bu-ne.cmd SHA256`. Dosyayı bir kişi değil, GitHub bu kaynak koddan üretir.
- Dosyayı [VirusTotal](https://www.virustotal.com) sitesine kendin yükleyip karşılaştır.
- Ya da hiç indirme, [çevrim içi sözlükte](https://gakkoshbey.github.io/bu-ne/) adıyla ara.

Rapor, dosyanın imzasını sözlükteki yapımcıyla da karşılaştırır, tutmuyorsa uyarır. Bu bir ipucudur, virüs taraması değildir: Bu Ne? sana bilgisayarının temiz olduğunu söyleyemez.

### Program ekle

Yapabileceğin en yararlı şey bu ve tek bir dosya yeter. Dosyanın yarısını rapor senin için hazırlar. Ayrıntılar [katkı rehberinde](CONTRIBUTING.tr.md).

**Önce bunları arıyoruz:** SteelSeries GG, Razer Synapse, Logitech G HUB, Corsair iCUE, MSI Afterburner, Dropbox, Zoom, Microsoft Teams, Brave Update, Intel Graphics Software.

### Henüz bakmadıkları

- Sürücüler ve tarayıcı eklentileri.
- Microsoft'un yaptığı ve imzaladığı ögeler sayılır ama sözlükte yoksa anlatılmaz.
- Aynı bilgisayardaki başka hesapların başlangıç ögeleri.

### Lisans

Kod da sözlük de [MIT](LICENSE) lisanslıdır. Öneriler gönüllülerin yazdığı tavsiyelerdir, garanti verilmez. Program adları sahiplerine aittir; bu projenin onlarla bir bağı yoktur.
