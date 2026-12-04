# Centro de accesos (T-032, E5) v2: crea el acceso directo en el Escritorio y en el menu Inicio.
# Abre en Google Chrome; si Chrome no esta instalado, usa Microsoft Edge.
# PowerShell 5.1, sin permisos de administrador. Se puede correr las veces que haga falta:
# si el acceso ya existe, lo actualiza sin duplicarlo.
$ErrorActionPreference = 'Stop'
$url    = 'https://pblsanchez.github.io/andreani-migracion-tools/accesos/'
$nombre = 'Centro de accesos'

try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }

# 1. Icono en %LOCALAPPDATA%\CentroDeAccesos\
$dir = Join-Path $env:LOCALAPPDATA 'CentroDeAccesos'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$ico = Join-Path $dir 'icono.ico'
(New-Object Net.WebClient).DownloadFile($url + 'icono.ico', $ico)
Write-Host ('Icono guardado en ' + $ico)

# Ubicacion del navegador (exe = chrome.exe o msedge.exe; carpeta = subcarpeta dentro de Program Files / LocalAppData)
function Find-Browser([string]$exe, [string]$carpeta) {
  $claves = @(
    ('HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\' + $exe),
    ('HKLM:\Software\Microsoft\Windows\CurrentVersion\App Paths\' + $exe),
    ('HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\' + $exe)
  )
  foreach ($k in $claves) {
    if (Test-Path $k) {
      $v = (Get-ItemProperty -Path $k).'(default)'
      if ($v -and (Test-Path $v)) { return $v }
    }
  }
  $bases = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)
  foreach ($b in $bases) {
    if ($b) {
      $r = Join-Path $b (Join-Path $carpeta $exe)
      if (Test-Path $r) { return $r }
    }
  }
  return $null
}
$nav = Find-Browser 'chrome.exe' 'Google\Chrome\Application'
$navNombre = 'Google Chrome'
if (-not $nav) {
  $nav = Find-Browser 'msedge.exe' 'Microsoft\Edge\Application'
  $navNombre = 'Microsoft Edge'
  if ($nav) { Write-Host 'No se encontro Google Chrome: el acceso va a abrir Microsoft Edge.' }
}
if (-not $nav) { throw 'No se encontro Google Chrome ni Microsoft Edge.' }
Write-Host ('Navegador: ' + $navNombre + ' (' + $nav + ')')

# 2 y 3. Acceso en el Escritorio (aunque este en OneDrive) y en el menu Inicio
$shell = New-Object -ComObject WScript.Shell
$destinos = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($d in $destinos) {
  if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
  $lnk = Join-Path $d ($nombre + '.lnk')
  # 4. Si ya existe, se sobrescribe el mismo archivo: no se duplica
  if (Test-Path $lnk) { $estado = 'actualizado' } else { $estado = 'creado' }
  $s = $shell.CreateShortcut($lnk)
  $s.TargetPath = $nav
  $s.Arguments = $url
  $s.WorkingDirectory = Split-Path -Parent $nav
  $s.IconLocation = $ico + ',0'
  $s.Description = 'Centro de accesos - Mis herramientas y sistemas de trabajo'
  $s.Save()
  Write-Host ('Acceso ' + $estado + ': ' + $lnk)
}
Write-Host 'Listo. Para anclarlo: menu Inicio > clic derecho en "Centro de accesos" > Anclar a la barra de tareas.'
Write-Host 'Si ya lo tenias anclado con Edge: desanclalo y volve a anclarlo para que tome Chrome.'
