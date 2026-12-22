import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { hostname, tmpdir, userInfo } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { readEntries, render, singleFile, validate } from '../tools/build.mjs'

const ps1 = fileURLToPath(new URL('../scan/bune.ps1', import.meta.url))
const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8')
const logic = page.match(/<script id="logic">([\s\S]*?)<\/script>/)[1]
const { findEntry, checkFile, buildRows, template } = vm.runInNewContext(`${logic};({ findEntry, checkFile, buildRows, template })`)
const files = readEntries()
const entries = files.map(f => JSON.parse(f.text))
const item = o => ({ kind: 'run', name: 'x', display: 'x', exe: 'x.exe', enabled: true, exists: true, publisher: '', signer: 'Someone', signature: 'Valid', ...o })
const plain = v => JSON.parse(JSON.stringify(v))

test('every entry is valid', () => assert.deepEqual(validate(files), []))

test('bad entries are refused', () => {
  const good = entries.find(e => e.id === 'discord')
  const errors = change => validate([{ file: 'discord.json', text: JSON.stringify({ ...good, ...change }) }]).join('\n')
  assert.equal(errors({}), '')
  assert.match(errors({ sources: [] }), /sources/)
  assert.match(errors({ sources: ['http://a.example'] }), /https/)
  assert.match(errors({ verdict: 'delete it' }), /verdict/)
  assert.match(errors({ what: { tr: 'Yalnız Türkçe' } }), /what\.en/)
  assert.match(errors({ match: { exe: ['updater.exe'] } }), /many programs/)
  assert.match(errors({ match: { name: ['*'] } }), /too short/)
  assert.match(errors({ match: {} }), /at least one/)
  assert.match(errors({ id: 'other' }), /file name/)
  assert.match(errors({ name: 'C:\\Users\\someone\\x' }), /personal computer/)
  assert.match(validate([files[0], { ...files[0], file: 'copy.json' }]).join('\n'), /already used/)
  assert.match(validate([{ file: 'a.json', text: '{' }])[0], /not valid JSON/)
  assert.match(validate([{ file: 'a.json', text: 'null' }])[0], /one JSON object/)
})

test('matching ignores case, understands *, and does not match by accident', () => {
  const id = o => findEntry(entries, item(o))?.id
  assert.equal(id({ exe: 'DISCORD.EXE' }), 'discord')
  assert.equal(id({ name: 'GoogleUpdaterTaskUser150.0', exe: 'updater.exe' }), 'google-updater')
  assert.equal(id({ name: 'something', exe: 'updater.exe' }), undefined)
  assert.equal(id({ name: 'NotDiscord', exe: 'discordXexe' }), undefined)
})

test('a borrowed name raises a warning, a driver signed by Microsoft does not', () => {
  const discord = entries.find(e => e.id === 'discord')
  assert.equal(checkFile(item({ signer: 'Discord Inc.' }), discord), '')
  assert.equal(checkFile(item({ signer: 'Someone Else' }), discord), 'mismatch')
  assert.equal(checkFile(item({ signer: '', signature: 'NotSigned' }), discord), 'mismatch')
  assert.equal(checkFile(item({ signer: 'Microsoft Corporation' }), discord), '')
  assert.equal(checkFile(item({ signer: '', signature: 'NotSigned' })), 'unsigned')
  assert.equal(checkFile(item({ exists: false }), discord), 'missing')
})

test('report rows are grouped by program and state', () => {
  const { rows, hidden } = buildRows(entries, [
    item({ exe: 'DSAService.exe', name: 'DSAService', signer: 'Intel Corporation' }), item({ exe: 'DSAUpdateService.exe', name: 'DSAUpdateService', signer: 'Intel Corporation' }),
    item({ exe: 'Discord.exe', signer: 'Discord Inc.', enabled: false }), item({ name: 'old', exists: false }), item({ name: 'mystery' }),
    item({ name: 'spooler', publisher: 'Microsoft Corporation', signer: 'Microsoft Windows' }),
  ])
  assert.deepEqual(plain(rows.map(r => [r.group, r.items.length])), [['depends', 2], ['off', 1], ['gone', 1], ['unknown', 1]])
  assert.equal(hidden, 1)
})

test('the template hides ids that belong to one PC', () => {
  const t = template(item({ name: 'Foo_82814EF7E79442CAFABD10780AB0E81C', display: 'Foo Helper', exe: 'foo.exe' }))
  assert.equal(t.file, 'entries/foo-helper.json')
  assert.deepEqual(JSON.parse(t.text).match, { name: ['Foo_*'], exe: ['foo.exe'] })
})

test('entry text cannot break out of the page script', () => {
  assert.ok(!render('/*BUNE_DATA*/', [{ name: '</script><b>$&' }]).includes('</script>'))
})

// The promise in the README: the scanner only reads. PowerShell's own parser lists every command, type and
// method the script uses, and anything outside these lists fails. Add a name only if it cannot change the PC or go online.
const ALLOWED = {
  commands: ['Add-Found', 'ConvertTo-Json', 'ForEach-Object', 'Get-AppxPackage', 'Get-AppxPackageManifest', 'Get-AuthenticodeSignature', 'Get-ChildItem', 'Get-CimInstance',
    'Get-ExePath', 'Get-Item', 'Get-ScheduledTask', 'Get-ServiceDll', 'Get-UICulture', 'Hide-Personal', 'Join-Path', 'New-Object', 'Select-Object', 'Sort-Object', 'Split-Path',
    'Start-Process $OutFile', 'Test-Enabled', 'Test-Path', 'Where-Object', 'Write-Host', 'Write-Progress'],
  objects: ['-ComObject WScript.Shell', 'Collections.Generic.List[object]', 'Text.UTF8Encoding $false'],
  members: ['Add', 'AddArgument', 'AddScript', 'BeginInvoke', 'Close', 'CreateShortcut', 'Dispose', 'EndInvoke', 'GetValue', 'GetValueNames', 'Open', 'Replace', 'Trim',
    'Environment::ExpandEnvironmentVariables', 'Environment::GetFolderPath', 'IO.File::ReadAllText', 'IO.File::WriteAllText', 'powershell::Create', 'regex::Escape', 'regex::Unescape',
    'runspacefactory::CreateRunspacePool'],
}
const PARSE = `
$ast = [Management.Automation.Language.Parser]::ParseFile($env:BUNE_SCRIPT, [ref]$null, [ref]$null)
$all = $ast.FindAll({ $true }, $true)
$cmd = $all | Where-Object { $_ -is [Management.Automation.Language.CommandAst] }
ConvertTo-Json @{
  commands = @($cmd | ForEach-Object { $n = $_.GetCommandName(); if (-not $n) { $_.Extent.Text } elseif ($n -eq 'Start-Process') { $_.Extent.Text } else { $n } } | Sort-Object -Unique)
  objects = @($cmd | Where-Object { $_.GetCommandName() -eq 'New-Object' } | ForEach-Object { $_.Extent.Text.Substring(11) } | Sort-Object -Unique)
  members = @($all | Where-Object { $_ -is [Management.Automation.Language.InvokeMemberExpressionAst] } | ForEach-Object { if ($_.Static) { $_.Expression.TypeName.FullName + '::' + $_.Member.Extent.Text } else { $_.Member.Extent.Text } } | Sort-Object -Unique)
  writes = @($all | Where-Object { $_ -is [Management.Automation.Language.InvokeMemberExpressionAst] -and $_.Member.Extent.Text -eq 'WriteAllText' } | ForEach-Object { $_.Arguments[0].Extent.Text })
  redirects = @($all | Where-Object { $_ -is [Management.Automation.Language.FileRedirectionAst] }).Count
}`
const outside = file => {
  const used = JSON.parse(execFileSync('powershell', ['-NoProfile', '-Command', PARSE], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, BUNE_SCRIPT: file } }))
  const extra = Object.entries(ALLOWED).flatMap(([kind, names]) => used[kind].filter(n => !names.some(a => a.toLowerCase() === n.toLowerCase())))
  if (used.writes.some(w => w !== '$OutFile') || used.writes.length > 1) extra.push('writes another file')
  if (used.redirects) extra.push('writes with >')
  return extra
}
test('the scanner uses only commands that read', { skip: process.platform !== 'win32' }, () => {
  assert.deepEqual(outside(ps1), [])
  const dir = mkdtempSync(join(tmpdir(), 'bune-'))
  try {
    for (const bad of ['Remove-Item x', 'Invoke-WebRequest https://a.example', 'reg add HKCU\\x', '[IO.File]::Delete("x")', '(New-Object Net.WebClient).DownloadString("x")', '[IO.File]::WriteAllText("x", "y")', '$key.SetValue("a", 1)', '& $command', '"x" > y.txt', 'Start-Process calc']) {
      writeFileSync(join(dir, 'bad.ps1'), `${readFileSync(ps1, 'utf8')}\n${bad}\n`)
      assert.notDeepEqual(outside(join(dir, 'bad.ps1')), [], bad)
    }
  } finally { rmSync(dir, { recursive: true }) }
})

// The script from a copy of the repository, and the one-file download people double-click.
const ways = {
  'scan/bune.ps1': (dir, out) => execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1, '-OutFile', out, '-NoOpen'], { stdio: 'pipe' }),
  'bu-ne.cmd': (dir, out) => {
    writeFileSync(join(dir, "it's (1).cmd"), singleFile(readFileSync(ps1, 'utf8'), render(page, entries)))
    execFileSync(`"${join(dir, "it's (1).cmd")}" -OutFile ${out} -NoOpen`, { stdio: 'pipe', shell: true })
  },
}
for (const [name, run] of Object.entries(ways)) test(`${name} writes a readable report without personal details`, { skip: process.platform !== 'win32' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'bune-'))
  try {
    const out = join(dir, 'report.html')
    run(dir, out)
    const data = readFileSync(out, 'utf8').match(/<script id="data">([\s\S]*?)<\/script>/)[1]
    const window = vm.runInNewContext(`const window={};${data};window`)
    assert.equal(window.ENTRIES.length, entries.length)
    assert.ok(window.SCAN.length > 0)
    assert.ok(window.SCAN.some(i => /\.dll$/i.test(i.exe)), 'services inside svchost.exe are missing')
    // Compare on/off with what Windows itself stores (odd first byte = off).
    const approved = new Map()
    let hkcu = ''
    try {
      hkcu = execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'], { encoding: 'utf8', stdio: 'pipe' })
      const reg = execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run'], { encoding: 'utf8', stdio: 'pipe' })
      for (const [, name, byte] of reg.matchAll(/^ {4}(.+?) {4}REG_BINARY {4}([0-9A-F]{2})/gm)) approved.set(name, parseInt(byte, 16) % 2 === 0)
    } catch { /* a fresh Windows has no such keys */ }
    for (const i of window.SCAN) if (i.kind === 'run' && approved.has(i.name) && hkcu.includes(`    ${i.name}    `)) assert.equal(i.enabled, approved.get(i.name), i.name)
    const found = JSON.stringify(window.SCAN).toLowerCase()
    for (const secret of [userInfo().username, hostname()].filter(s => s.length >= 3)) assert.ok(!found.includes(secret.toLowerCase()), 'account or PC name found')
    assert.ok(!/s-1-5-21-|:\\\\/.test(found), 'account id or folder found')
  } finally { rmSync(dir, { recursive: true }) }
})
