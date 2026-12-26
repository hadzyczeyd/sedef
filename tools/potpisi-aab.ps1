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
$ErrorActionPreference = 'Continue'
& "$Java\bin\jarsigner.exe" -keystore $ks '-storepass:file' $lozinka -sigalg SHA256withRSA -digestalg SHA-256 -signedjar $Izlaz $Ulaz sedef-upload | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw 'Potpisivanje nije uspjelo.' }
$v = & "$Java\bin\jarsigner.exe" -verify $Izlaz
if ("$v" -notmatch 'jar verified') { throw "Potpis nije ispravan: $v" }
"Potpisano i provjereno: $Izlaz"
