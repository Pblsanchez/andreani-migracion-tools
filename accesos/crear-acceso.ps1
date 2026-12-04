# Centro de accesos (T-032, E5): crea el acceso directo en el Escritorio y en el menu Inicio.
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

# Ubicacion de Microsoft Edge
function Get-EdgePath {
  $claves = @(
    'HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe',
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe',
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe'
  )
  foreach ($k in $claves) {
    if (Test-Path $k) {
      $v = (Get-ItemProperty -Path $k).'(default)'
      if ($v -and (Test-Path $v)) { return $v }
    }
  }
  $rutas = @(
    (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe')
  )
  foreach ($r in $rutas) { if (Test-Path $r) { return $r } }
  throw 'No se encontro Microsoft Edge (msedge.exe).'
}
$edge = Get-EdgePath

# 2 y 3. Acceso en el Escritorio (aunque este en OneDrive) y en el menu Inicio
$shell = New-Object -ComObject WScript.Shell
$destinos = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($d in $destinos) {
  if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
  $lnk = Join-Path $d ($nombre + '.lnk')
  # 4. Si ya existe, se sobrescribe el mismo archivo: no se duplica
  if (Test-Path $lnk) { $estado = 'actualizado' } else { $estado = 'creado' }
  $s = $shell.CreateShortcut($lnk)
  $s.TargetPath = $edge
  $s.Arguments = $url
  $s.WorkingDirectory = Split-Path -Parent $edge
  $s.IconLocation = $ico + ',0'
  $s.Description = 'Centro de accesos - Mis herramientas y sistemas de trabajo'
  $s.Save()
  Write-Host ('Acceso ' + $estado + ': ' + $lnk)
}
Write-Host 'Listo. Para anclarlo: menu Inicio > clic derecho en "Centro de accesos" > Anclar a la barra de tareas.'
