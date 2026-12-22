# Contributing

[Türkçe](CONTRIBUTING.tr.md)

One program is one file in `entries/`. You can add it in the browser, without installing anything.

1. Look for the program in `entries/`. If it is there, improve that file instead.
2. Create `entries/<id>.json`. In your scan report, open the program under **Not known** and copy the text prepared for you.
3. Fill it in, using the example below.
4. Open a pull request. A check runs by itself and tells you in plain words if something is missing.

```json
{
  "id": "steam",
  "name": "Steam",
  "publisher": "Valve",
  "match": { "exe": ["steam.exe"], "name": ["Steam"] },
  "signer": ["Valve Corp."],
  "verdict": "safe",
  "what": { "en": "Game store and game launcher." },
  "off": { "en": "Steam opens only when you open it or start one of its games." },
  "sources": ["https://help.steampowered.com/en/faqs/view/6089-6768-F7FB-C46F"]
}
```

| Field | Meaning |
|---|---|
| `id` | Lowercase letters, digits and dashes. Same as the file name. |
| `match` | How to recognise it: `exe` is the file name, `name` is the startup item, service or task name. `*` stands for anything. For names many programs share, such as `updater.exe`, use `name` only. |
| `signer` | The organisation in the file's digital signature (right-click the file > Properties > Digital Signatures). Leave the list empty if you did not check it: a guess causes false warnings. |
| `verdict` | `safe`: the PC and the program keep working without it. `depends`: fine to turn off if you do not use what it does. `keep`: it protects, updates or runs the hardware. `unknown`: no source says. |
| `what`, `off` | What it does, and what happens if it is off. One or two short sentences, no jargon, at most 400 characters. |
| `sources` | At least one `https` link that supports what you wrote. The maker's own page is best. |

Rules that keep the dictionary trustworthy:

- **Write only what the source says.** If you are not sure, use `unknown`. A wrong "you can turn it off" does more harm than no answer.
- **Write it in your own words.** Do not copy text from other sites, and do not send text you have not checked yourself.
- **No personal details.** No folder paths, account names or serial numbers.
- **No advertising** and no "best cleaner" links as sources.

## Translating

Add your language code next to `en` in `what` and `off`, for example `"de": "..."`. To translate the page itself, copy the `en` block in `site/index.html` (look for `const T`) and translate the texts.
