# Bu Ne? - lists what starts with Windows and opens a report in your browser.
# Read-only: it changes no setting, sends nothing, and writes one file, the report.
# Keep this file ASCII: Windows PowerShell 5.1 misreads other characters.
param(
  [string]$OutFile = (Join-Path $env:TEMP 'bune-report.html'),
  [switch]$NoOpen
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$say = @{
  start = 'Bu Ne? is reading the startup list. Nothing will be changed.'
  check = 'Checking signatures'
  done = '{0} items found. Report: {1}'
}
if ((Get-UICulture).TwoLetterISOLanguageName -eq 'tr') {
  $say = @{
    start = [regex]::Unescape('Bu Ne? ba\u015flang\u0131\u00e7 listesini okuyor. Hi\u00e7bir \u015fey de\u011fi\u015fmeyecek.')
    check = [regex]::Unescape('\u0130mzalara bak\u0131l\u0131yor')
    done = [regex]::Unescape('{0} \u00f6ge bulundu. Rapor: {1}')
  }
}

function Get-ExePath([string]$command) {
  if (-not $command) { return '' }
  $c = [Environment]::ExpandEnvironmentVariables($command.Trim()) -replace '^\\\?\?\\', ''
  if ($c -match '^"([^"]+)"') { return $matches[1] }
  if ($c -match '^(.+?\.(exe|com|bat|cmd|scr))(\s|$)') { return $matches[1] }
  return ($c -split '\s+')[0]
}

# Windows remembers switched-off startup items here: an odd first byte means off.
function Test-Enabled([string]$hive, [string]$list, [string]$name) {
  $key = Get-Item "${hive}:\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\$list" -ErrorAction SilentlyContinue
  $value = $null
  if ($key) { $value = $key.GetValue($name) } # not "$value = if": that would turn byte[] into object[]
  return -not ($value -is [byte[]] -and ($value[0] -band 1))
}

$found = New-Object Collections.Generic.List[object]
function Add-Found([string]$kind, [string]$name, [string]$display, [string]$path, [bool]$enabled) {
  $found.Add([pscustomobject]@{ kind = $kind; name = $name; display = $display; path = $path; enabled = $enabled })
}

Write-Host $say.start

foreach ($r in @(
    @('HKCU', 'Software\Microsoft\Windows\CurrentVersion\Run', 'Run'),
    @('HKLM', 'Software\Microsoft\Windows\CurrentVersion\Run', 'Run'),
    @('HKLM', 'Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Run', 'Run32'))) {
  $key = Get-Item "$($r[0]):\$($r[1])" -ErrorAction SilentlyContinue
  if (-not $key) { continue }
  foreach ($n in $key.GetValueNames()) {
    if ($n) { Add-Found 'run' $n $n (Get-ExePath $key.GetValue($n)) (Test-Enabled $r[0] $r[2] $n) }
  }
}

$shell = New-Object -ComObject WScript.Shell
foreach ($f in @(@('HKCU', 'Startup'), @('HKLM', 'CommonStartup'))) {
  $dir = [Environment]::GetFolderPath($f[1])
  if (-not $dir -or -not (Test-Path -LiteralPath $dir)) { continue }
  foreach ($file in Get-ChildItem -LiteralPath $dir -File | Where-Object Name -ne 'desktop.ini') {
    $target = $file.FullName
    if ($file.Extension -eq '.lnk') { $target = $shell.CreateShortcut($file.FullName).TargetPath }
    Add-Found 'folder' $file.BaseName $file.BaseName $target (Test-Enabled $f[0] 'StartupFolder' $file.Name)
  }
}

# shortcut: services inside svchost.exe are skipped, read ServiceDll if people ask for them.
foreach ($s in Get-CimInstance Win32_Service -Filter "StartMode='Auto'") {
  $path = Get-ExePath $s.PathName
  if ($path -and $path -notmatch '\\svchost\.exe$') { Add-Found 'service' $s.Name $s.DisplayName $path $true }
}

foreach ($t in Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*') {
  $starts = $t.Triggers | Where-Object { $_.CimClass.CimClassName -in 'MSFT_TaskLogonTrigger', 'MSFT_TaskBootTrigger' }
  $action = $t.Actions | Where-Object Execute | Select-Object -First 1
  if ($starts -and $action) { Add-Found 'task' $t.TaskName $t.TaskName (Get-ExePath $action.Execute) ($t.State -ne 'Disabled') }
}

# Checking signatures is the slow part, so several files are checked at once.
$pool = [runspacefactory]::CreateRunspacePool(1, 8)
$pool.Open()
$read = {
  param($path)
  $o = @{ exists = $false; publisher = ''; signer = ''; signature = '' }
  $file = Get-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
  if ($file) {
    $o.exists = $true
    $o.publisher = "$($file.VersionInfo.CompanyName)".Trim()
    $sig = Get-AuthenticodeSignature -LiteralPath $path -ErrorAction SilentlyContinue
    $o.signature = "$($sig.Status)"
    if ($sig.SignerCertificate -and $sig.SignerCertificate.Subject -match '(?:^|, )O=(?:"((?:[^"]|"")+)"|([^,]+))') {
      $o.signer = "$($matches[1])$($matches[2])".Replace('""', '"')
    }
  }
  $o
}
$jobs = @{}
foreach ($p in $found.path | Where-Object { $_ } | Sort-Object -Unique) {
  $ps = [powershell]::Create().AddScript($read).AddArgument($p)
  $ps.RunspacePool = $pool
  $jobs[$p] = @{ ps = $ps; handle = $ps.BeginInvoke() }
}
$files = @{}
foreach ($p in @($jobs.Keys)) {
  $files[$p] = $jobs[$p].ps.EndInvoke($jobs[$p].handle) | Select-Object -First 1
  $jobs[$p].ps.Dispose()
  Write-Progress -Activity $say.check -Status "$($files.Count) / $($jobs.Count)" -PercentComplete (100 * $files.Count / $jobs.Count)
}
Write-Progress -Activity $say.check -Completed
$pool.Close()

# The report may be shared, so account names, PC names and folders stay out of it.
function Hide-Personal([string]$text) {
  $text = $text -replace 'S-1-5-21(-\d+)+', '*'
  foreach ($word in $env:USERNAME, $env:COMPUTERNAME) {
    if ("$word".Length -ge 3) { $text = $text -replace [regex]::Escape($word), '*' }
  }
  return $text
}

$items = @(foreach ($i in $found) {
    $f = $files[$i.path]
    if (-not $f) { $f = @{ exists = $false; publisher = ''; signer = ''; signature = '' } }
    [ordered]@{
      kind = $i.kind; name = Hide-Personal $i.name; display = Hide-Personal $i.display
      exe = Hide-Personal (($i.path -split '[\\/]')[-1]); enabled = $i.enabled
      exists = $f.exists; publisher = Hide-Personal $f.publisher; signer = Hide-Personal $f.signer; signature = $f.signature
    }
  })

$utf8 = New-Object Text.UTF8Encoding $false
$entries = '[' + (@(Get-ChildItem (Join-Path $root 'entries') -Filter *.json |
      ForEach-Object { [IO.File]::ReadAllText($_.FullName, $utf8) }) -join ',') + ']'
$data = 'window.ENTRIES=' + $entries.Replace('<', '\u003c') + ';window.SCAN=' +
  (ConvertTo-Json -InputObject $items -Depth 4 -Compress).Replace('<', '\u003c') + ';'
$page = [IO.File]::ReadAllText((Join-Path $root 'site\index.html'), $utf8).Replace('/*BUNE_DATA*/', $data)
[IO.File]::WriteAllText($OutFile, $page, $utf8)

Write-Host ($say.done -f $items.Count, $OutFile)
if (-not $NoOpen) { Start-Process $OutFile }
