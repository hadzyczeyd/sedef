# Potpisuje AAB s GitHuba kljucem koji postoji samo na ovom racunaru (nikad u repozitoriju).
# Primjer: .\tools\potpisi-aab.ps1 -Ulaz app-release.aab -Izlaz SEDEF-1.0.3-4.aab
param(
  [Parameter(Mandatory)] [string]$Ulaz,
  [Parameter(Mandatory)] [string]$Izlaz,
  [string]$Kljuc = 'C:\Projekti\Kljucevi - NE DIJELITI\sedef',
  [string]$Java = "$env:USERPROFILE\jdk-17"
)
$ErrorActionPreference = 'Stop'
$ks = Join-Path $Kljuc 'sedef-upload.jks'; $lozinka = Join-Path $Kljuc 'lozinka.txt'
foreach ($f in $Ulaz, $ks, $lozinka, "$Java\bin\jarsigner.exe") { if (-not (Test-Path -LiteralPath $f)) { throw "Ne postoji: $f" } }

# Gradle na GitHubu potpise bundle debug kljucem; taj potpis se skida, jer Google Play trazi tacno jedan potpis
$Ulaz = (Resolve-Path -LiteralPath $Ulaz).Path
$cist = [IO.Path]::GetTempFileName()
Copy-Item -LiteralPath $Ulaz -Destination $cist -Force
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::Open($cist, 'Update')
try { @($zip.Entries | Where-Object { $_.FullName -match '^META-INF/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$' }) | ForEach-Object { $_.Delete() } } finally { $zip.Dispose() }

$ErrorActionPreference = 'Continue'
& "$Java\bin\jarsigner.exe" -keystore $ks '-storepass:file' $lozinka -sigalg SHA256withRSA -digestalg SHA-256 -signedjar $Izlaz $cist sedef-upload | Out-Null
$kod = $LASTEXITCODE
Remove-Item -LiteralPath $cist -Confirm:$false
if ($kod -ne 0) { throw 'Potpisivanje nije uspjelo.' }
$v = & "$Java\bin\jarsigner.exe" -verify $Izlaz
if ("$v" -notmatch 'jar verified') { throw 'Potpis nije ispravan.' }
$vlasnici = @(& "$Java\bin\keytool.exe" -printcert -jarfile $Izlaz | Select-String '^Owner:' | ForEach-Object { $_.Line })
if ($vlasnici.Count -ne 1 -or $vlasnici[0] -notmatch 'CN=SEDEF') { throw "Ocekivan je samo potpis SEDEF, a nadjeno je: $($vlasnici -join '; ')" }
"Potpisano i provjereno (jedan potpis, SEDEF): $Izlaz"
