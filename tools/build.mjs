// Checks every file in entries/, then writes the public dictionary (dist/index.html)
// and the scanner as one double-click file (dist/bu-ne.cmd).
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
    if (text.includes('BUNE_DATA')) fail('contains the reserved word BUNE_DATA')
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

// The placeholder stays after the entries, because the scanner adds its list there.
export const render = (page, entries) =>
  page.replace('/*BUNE_DATA*/', () => `window.ENTRIES=${JSON.stringify(entries).replaceAll('<', '\\u003c')};/*BUNE_DATA*/`)

// One plain-text file: cmd runs the first lines and stops at "exit"; PowerShell reads the rest.
export const singleFile = (script, page) => `@echo off
rem Bu Ne? - shows what starts with your Windows. It only reads, and it sends nothing.
rem Everything it does is in this file, as plain text. Source: https://github.com/GakkoshBEY/bu-ne
set "BUNE_FILE=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = [IO.File]::ReadAllText($env:BUNE_FILE, [Text.Encoding]::UTF8) -split '\\r?\\n:: bune (?:script|page)\\r?\\n'; & ([scriptblock]::Create($p[1])) -Page $p[2] %*"
if errorlevel 1 pause
exit /b
:: bune script
${script}
:: bune page
${page}`.replace(/\r?\n/g, '\r\n')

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
    const full = render(page, files.map(f => JSON.parse(f.text)))
    writeFileSync(new URL('dist/index.html', root), full)
    writeFileSync(new URL('dist/bu-ne.cmd', root), singleFile(readFileSync(new URL('scan/bune.ps1', root), 'utf8'), full))
    console.log('dist/index.html and dist/bu-ne.cmd written')
  }
}
