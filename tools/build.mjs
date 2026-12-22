// Checks every file in entries/ and writes dist/index.html (the public dictionary).
//   node tools/build.mjs           check and build
//   node tools/build.mjs --check   check only
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url)
const VERDICTS = ['safe', 'depends', 'keep', 'unknown']
const FIELDS = ['id', 'name', 'publisher', 'match', 'signer', 'verdict', 'what', 'off', 'sources']
// Names so common that matching on them would label the wrong program.
const GENERIC = ['update.exe', 'updater.exe', 'launcher.exe', 'service.exe', 'setup.exe', 'svchost.exe',
  'rundll32.exe', 'cmd.exe', 'powershell.exe', 'java.exe', 'javaw.exe', 'node.exe', 'python.exe', 'electron.exe']

const isText = v => typeof v === 'string' && v.trim() !== ''
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

export function validate(files) {
  const errors = []
  const owners = new Map()
  for (const { file, text } of files) {
    const fail = msg => errors.push(`${file}: ${msg}`)
    let e
    try { e = JSON.parse(text) } catch (err) { fail(`not valid JSON (${err.message})`); continue }
    if (!isObject(e)) { fail('must be one JSON object'); continue }

    for (const k of Object.keys(e)) if (!FIELDS.includes(k)) fail(`unknown field "${k}"`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id ?? '')) fail('"id" must be lowercase letters, digits and dashes')
    if (file !== `${e.id}.json`) fail(`file name must be "${e.id}.json"`)
    for (const k of ['name', 'publisher']) if (!isText(e[k])) fail(`"${k}" is missing`)
    if (!VERDICTS.includes(e.verdict)) fail(`"verdict" must be one of ${VERDICTS.join(', ')}`)
    if (!Array.isArray(e.signer) || !e.signer.every(isText)) fail('"signer" must be a list of names (it may be empty)')

    for (const k of ['what', 'off']) {
      if (!isObject(e[k]) || !isText(e[k].en)) { fail(`"${k}.en" is missing (English is required, other languages are welcome)`); continue }
      for (const [lang, t] of Object.entries(e[k])) {
        if (!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(lang)) fail(`"${k}.${lang}" is not a language code`)
        if (!isText(t) || t.length > 400) fail(`"${k}.${lang}" must be 1 to 400 characters`)
      }
    }

    const isHttps = s => { try { return new URL(s).protocol === 'https:' } catch { return false } }
    if (!Array.isArray(e.sources) || !e.sources.length || !e.sources.every(isHttps)) fail('"sources" needs at least one https link')
    if (/[a-z]:\\+users\\/i.test(text)) fail('contains a path from a personal computer, please remove it')

    let count = 0
    for (const [kind, patterns] of Object.entries(isObject(e.match) ? e.match : {})) {
      if (!['exe', 'name'].includes(kind)) { fail(`"match.${kind}" is not supported, use "exe" or "name"`); continue }
      if (!Array.isArray(patterns)) { fail(`"match.${kind}" must be a list`); continue }
      for (const p of patterns) {
        count++
        if (!isText(p) || p.replaceAll('*', '').length < (p.includes('*') ? 3 : 2)) { fail(`pattern "${p}" is too short`); continue }
        const key = `${kind}:${p.toLowerCase()}`
        if (GENERIC.includes(p.toLowerCase())) fail(`"${p}" is used by many programs, match by "name" instead`)
        if (owners.has(key)) fail(`pattern "${p}" is already used by ${owners.get(key)}`)
        owners.set(key, file)
      }
    }
    if (!count) fail('"match" needs at least one "exe" or "name" pattern')
  }
  return errors
}

export function readEntries() {
  const dir = new URL('entries/', root)
  return readdirSync(dir).filter(f => f.endsWith('.json')).sort()
    .map(file => ({ file, text: readFileSync(new URL(file, dir), 'utf8') }))
}

// scan/bune.ps1 fills the same placeholder the same way.
export const render = (page, entries) =>
  page.replace('/*BUNE_DATA*/', () => `window.ENTRIES=${JSON.stringify(entries).replaceAll('<', '\\u003c')};`)

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const files = readEntries()
  const errors = validate(files)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  console.log(`${files.length} entries are valid`)
  if (!process.argv.includes('--check')) {
    const page = readFileSync(new URL('site/index.html', root), 'utf8')
    mkdirSync(new URL('dist/', root), { recursive: true })
    writeFileSync(new URL('dist/index.html', root), render(page, files.map(f => JSON.parse(f.text))))
    console.log('dist/index.html written')
  }
}
