# Katkı rehberi

[English](CONTRIBUTING.md)

Her program `entries/` klasöründe tek bir dosyadır. Bir şey kurmadan, tarayıcıdan ekleyebilirsin.

1. Program `entries/` içinde var mı diye bak. Varsa o dosyayı geliştir.
2. `entries/<id>.json` dosyasını oluştur. Raporda **Bilinmiyor** bölümünden programı aç, senin için hazırlanan metni kopyala.
3. Aşağıdaki örneğe bakarak doldur.
4. Pull request (değişiklik isteği) aç. Denetim kendiliğinden çalışır, eksik varsa söyler.

```json
{
  "id": "steam",
  "name": "Steam",
  "publisher": "Valve",
  "match": { "exe": ["steam.exe"], "name": ["Steam"] },
  "signer": ["Valve Corp."],
  "verdict": "safe",
  "what": {
    "en": "Game store and game launcher.",
    "tr": "Oyun mağazası ve oyun başlatıcısı."
  },
  "off": {
    "en": "Steam opens only when you open it or start one of its games.",
    "tr": "Steam yalnız sen açınca ya da bir Steam oyunu başlatınca açılır."
  },
  "sources": ["https://help.steampowered.com/en/faqs/view/6089-6768-F7FB-C46F"]
}
```

| Alan | Anlamı |
|---|---|
| `id` | Küçük harf, rakam ve kısa çizgi. Dosya adıyla aynı olmalı. Türkçe harf kullanma. |
| `match` | Program nasıl tanınacak: `exe` dosya adı, `name` ise başlangıç ögesinin, hizmetin ya da görevin adı. `*` her şeyin yerine geçer. `updater.exe` gibi birçok programın kullandığı adlarda yalnız `name` yaz. |
| `signer` | Dosyanın dijital imzasındaki kuruluş (dosyaya sağ tıkla > Özellikler > Dijital İmzalar). Bakmadıysan listeyi boş bırak; tahmin, boş yere uyarı çıkarır. |
| `verdict` | `safe`: onsuz da bilgisayar ve program çalışır. `depends`: yaptığı işi kullanmıyorsan kapatılabilir. `keep`: korur, günceller ya da donanımı çalıştırır. `unknown`: bunu söyleyen bir kaynak yok. |
| `what`, `off` | Ne işe yarar ve kapatırsan ne olur. Bir iki kısa, sade cümle; en fazla 400 karakter. |
| `sources` | Yazdığını destekleyen en az bir `https` bağlantısı. En iyisi yapımcının kendi sayfası. |

İngilizce (`en`) zorunlu, çünkü sözlüğü her ülkeden insan kullanıyor. İngilizcen yetmiyorsa kısa ve basit yaz, birlikte düzeltiriz.

Sözlüğü güvenilir tutan kurallar:

- **Yalnız kaynağın söylediğini yaz.** Emin değilsen `unknown` de. Yanlış bir "kapatabilirsin", hiç cevap vermemekten daha zararlıdır.
- **Kendi cümlelerinle yaz.** Başka siteden metin kopyalama, kendin denetlemediğin metni gönderme.
- **Kişisel bilgi yazma.** Klasör yolu, hesap adı ya da seri numarası olmasın.
- **Reklam yapma,** "en iyi temizleyici" bağlantılarını kaynak gösterme.

## Çeviri

Var olan kayıtlarda `what` ve `off` içine `en` yanına kendi dil kodunu ekle; Türkçe için `"tr": "..."`.
