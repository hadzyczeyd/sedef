param([string]$Src, [string]$Xlsx, [string]$Work, [string]$OutTsv, [string]$RootPanelDir, [string]$FinalTsv, [string]$BsCol = 'I')
$ErrorActionPreference = 'Stop'
$U8 = New-Object Text.UTF8Encoding $false

# --- Buckwalter (QAC prošireni) -> arapsko pismo
$bwFrom = "'><&}AbptvjHxd*rzs`$SDTZEg_fqklmnhwYyFNKauio~``{^#:@`"[;,.!-+%]"
$bwTo   = 'ءأإؤئابةتثجحخدذرزسشصضطظعغـفقكلمنهوىيًٌٍَُِّْٰٱ۪ۭۣۭٓٔۜ۟۠ۢ۫ۨۤ۬'
$bw = New-Object 'System.Collections.Generic.Dictionary[char,char]'
# redoslijed: ' > < & } ... (pažnja: '<' = إ, '&' = ؤ)
$pairs = @(
  @("'",'ء'),@('>','أ'),@('&','ؤ'),@('<','إ'),@('}','ئ'),@('A','ا'),@('b','ب'),@('p','ة'),@('t','ت'),@('v','ث'),@('j','ج'),@('H','ح'),@('x','خ'),
  @('d','د'),@('*','ذ'),@('r','ر'),@('z','ز'),@('s','س'),@('$','ش'),@('S','ص'),@('D','ض'),@('T','ط'),@('Z','ظ'),@('E','ع'),@('g','غ'),@('_','ـ'),
  @('f','ف'),@('q','ق'),@('k','ك'),@('l','ل'),@('m','م'),@('n','ن'),@('h','ه'),@('w','و'),@('Y','ى'),@('y','ي'),@('F','ً'),@('N','ٌ'),@('K','ٍ'),
  @('a','َ'),@('u','ُ'),@('i','ِ'),@('~','ّ'),@('o','ْ'),@('`','ٰ'),@('{','ٱ'),@('^','ٓ'),@('#','ٔ'),@(':','ۜ'),@('@','۟'),@('"','۠'),@('[','ۢ'),
  @(';','۪'),@(',','ۭ'),@('.','۫'),@('!','ۨ'),@('-','ۣ'),@('+','ۤ'),@('%','۬'),@(']','ۭ')
)
foreach ($p in $pairs) { $bw[[char]$p[0]] = [char]$p[1] }
function BwToAr([string]$s) { $sb = New-Object Text.StringBuilder; foreach ($ch in $s.ToCharArray()) { if ($bw.ContainsKey($ch)) { [void]$sb.Append($bw[$ch]) } else { [void]$sb.Append($ch) } }; $sb.ToString() }
function Strict([string]$s) {
  # bez dijakritike, hamza na alifu ostaje (أ ≠ إ), dagger alif = alif, آ = ءا
  if (-not $s) { return '' }
  $s = $s.Replace('ىٰ', 'ى').Replace('آ', 'ءا').Replace([string][char]0x0670, 'ا').Replace('ٱ', 'ا')
  $s = $s -replace '[ً-ٟۖ-ۭـ‌‍‏\s]', ''
  return $s
}
function Skel([string]$s) {
  # labavi kostur: bez ikakve hamze (ء أ إ ؤ ئ), bez dupliranog alifa
  $s = Strict $s
  $s = $s -replace '[أإ]', 'ا' -replace 'ؤ', 'و' -replace 'ئ', 'ي' -replace 'ء', '' -replace 'ا+', 'ا'
  return ($s -replace 'ى', 'ي')
}
function LemAr([string]$k) { BwToAr (($k.Split('|')[0]) -replace '\d+$', '') }

# --- 1. QAC morfologija
$occ = New-Object System.Collections.Hashtable ([StringComparer]::Ordinal)   # key -> List of [s,a,w]; Buckwalter razlikuje velika/mala slova!
$wordsQ = @{}   # "s:a" -> broj riječi
foreach ($line in [IO.File]::ReadLines((Join-Path $Src 'quranic-corpus-morphology-0.4.txt'))) {
  if ($line.Length -eq 0 -or $line[0] -ne '(') { continue }
  $p = $line.Split("`t")
  $loc = $p[0].Trim('(', ')').Split(':')
  $s = [int]$loc[0]; $a = [int]$loc[1]; $w = [int]$loc[2]
  $ak = "$s`:$a"; if (-not $wordsQ.ContainsKey($ak) -or $wordsQ[$ak] -lt $w) { $wordsQ[$ak] = $w }
  $f = $p[3]
  $m = [regex]::Match($f, 'LEM:([^|]+)'); if (-not $m.Success) { continue }
  $pos = [regex]::Match($f, 'POS:([^|]+)').Groups[1].Value
  $key = $m.Groups[1].Value + '|' + $pos
  if (-not $occ.ContainsKey($key)) { $occ[$key] = New-Object System.Collections.Generic.List[int[]] }
  $lst = $occ[$key]
  if ($lst.Count -gt 0) { $last = $lst[$lst.Count - 1]; if ($last[0] -eq $s -and $last[1] -eq $a -and $last[2] -eq $w) { continue } }
  $lst.Add([int[]]@($s, $a, $w))
}
$bySkel = @{}
foreach ($k in $occ.Keys) {
  $sk = Skel (LemAr $k)
  if (-not $bySkel.ContainsKey($sk)) { $bySkel[$sk] = @() }
  $bySkel[$sk] += $k
}

# --- 2. Tanzil uthmani (bez bismille u ajetu 1, osim sura 1 i 9; bez samostalnih waqf znakova)
$bism = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ '
$tz = @{}
foreach ($line in [IO.File]::ReadAllLines((Join-Path $Src 'quran-uthmani.txt'), [Text.Encoding]::UTF8)) {
  $p = $line.Split('|'); if ($p.Count -lt 3 -or $p[0] -notmatch '^\d+$') { continue }
  $s = [int]$p[0]; $a = [int]$p[1]; $t = $p[2]
  if ($a -eq 1 -and $s -ne 1 -and $s -ne 9 -and $t.StartsWith($bism)) { $t = $t.Substring($bism.Length) }
  $tz["$s`:$a"] = @($t.Split(' ') | ? { $_ -and ($_ -replace '[ۖ-ۭ]', '') })
}
$wcMismatch = @($wordsQ.Keys | ? { $tz[$_].Count -ne $wordsQ[$_] })

# --- 3. Mehanović (QuranEnc CSV)
$csv = [IO.File]::ReadAllLines((Join-Path $Src 'bosnian_mihanovich.csv'), [Text.Encoding]::UTF8)
$start = [Array]::IndexOf($csv, ($csv | ? { $_ -like 'id,sura,aya,translation*' } | Select -First 1))
$meh = @{}
foreach ($r in ($csv[$start..($csv.Count - 1)] | ConvertFrom-Csv)) { $meh["$($r.sura):$($r.aya)"] = $r.translation }

# --- 4. Spojena tabela
$x = Join-Path $Work 'xl_in'
if (Test-Path $x) { [IO.Directory]::Delete($x, $true) }
Add-Type -A System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory($Xlsx, $x)
$sx = [xml](Get-Content -Raw -Encoding UTF8 "$x\xl\sharedStrings.xml"); $ss = @($sx.sst.si | % { $_.InnerText })
$sh = [xml](Get-Content -Raw -Encoding UTF8 "$x\xl\worksheets\sheet1.xml")
$rows = @()
foreach ($r in ($sh.worksheet.sheetData.row | Select -Skip 1)) {
  $h = @{}; foreach ($c in $r.c) { $col = $c.r -replace '\d', ''; $h[$col] = if ($c.t -eq 's') { $ss[[int]$c.v] } elseif ($c.t -eq 'inlineStr') { $c.is.InnerText } else { [string]$c.v } }
  # kolona s bosanskim kontekstom se razlikuje među tabelama (spojena: I; kontrola 1–300: H)
  $h['I'] = $h[$BsCol]
  if ($h.D) { $h.D = $h.D.Trim().ToLower() }
  $rows += $h
}

# --- 4b. rootPanel kartice (izvodi 1:1 Uthmani + Mehanović iz quran-wbw repozitorija)
$cards = @{}
if ($RootPanelDir) {
  Add-Type -AssemblyName System.Web.Extensions
  $js = New-Object System.Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue
  foreach ($f in Get-ChildItem $RootPanelDir -Filter 'S*.json') {
    $j = $js.DeserializeObject([IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8))
    foreach ($rv in $j['roots'].Values) {
      foreach ($cd in @($rv['nouns']) + @($rv['verbs'])) { if ($cd -and $cd['ref']) { $cards["$($cd['ref'])|$($cd['w'])"] = @{ ar = $cd['ar']; bs = $cd['bs'] } } }
    }
  }
}
$final = New-Object System.Collections.Generic.List[string]
$final.Add((@('rbr','lema','qac_kljuc','frek_lista','frek_qac','vrsta','sura','ajet','rijec_br','ar','rijec','bs','izvor_konteksta','u_fatihi','status','napomena') -join "`t"))

# --- 5. Provjera
$posMap = @{
  'imenica'=@('N'); 'imenica / dozivanje'=@('N'); 'pridjev'=@('ADJ'); 'vlastita imenica'=@('PN'); 'prijedlog'=@('P')
  'odnosna zamjenica'=@('REL'); 'pokazna zamjenica'=@('DEM'); 'negacijska čestica'=@('NEG'); 'uvjetna čestica'=@('COND')
  'upitna čestica'=@('INTG'); 'čestica zabrane'=@('PRO'); 'akuzativna čestica'=@('ACC'); 'čestica akuzativa'=@('ACC')
  'subordinirajući veznik'=@('SUB'); 'podređujući veznik'=@('SUB'); 'čestica izuzimanja'=@('EXP','RES')
  'vremenski prilog'=@('T'); 'prilog vremena'=@('T'); 'prilog mjesta'=@('LOC'); 'čestica potvrđivanja'=@('CERT')
  'sastavni veznik'=@('CONJ'); 'čestica ispravke'=@('AMD')
}
$out = New-Object System.Collections.Generic.List[string]
$out.Add((@('rbr','lema','frek_tabela','qac_kljuc','frek_qac','u_fatihi','tabela_sa','prvi_114_2','prvi_rijec','status','ajet_sadrzi_lemu','ar_doslovno','bs_doslovno','meh_ajet','tanzil_ajet','broj_rijeci_ajeta','kandidati') -join "`t"))
foreach ($h in $rows) {
  $rbr = [int]$h.A; $lema = $h.B; $fr = [int]$h.C; $sa = "$($h.E):$($h.F)"
  $cands = $bySkel[(Skel $lema)]
  $best = $null; $bd = [int]::MaxValue; $diag = @()
  $stL = Strict $lema
  foreach ($k in @($cands)) {
    if (-not $k) { continue }
    $kc = $occ[$k]; $has = @($kc | ? { "$($_[0]):$($_[1])" -eq $sa }).Count -gt 0
    # 1) tačna učestalost, 2) vrsta riječi iz tabele, 3) najbliža učestalost; strogi kostur (hamza) kao uslov
    $d = [Math]::Abs($kc.Count - $fr)
    $kpos = $k.Split('|')[1]
    if ($d -ne 0) { $d = 1000 + $d; if ($posMap[$h.D.Trim()] -contains $kpos) { $d -= 900 } }
    if ((Strict (LemAr $k)) -ne $stL) { $d += 100000 }
    $diag += "$k=$($kc.Count)$(if ($has) { '*' })"
    if ($d -lt $bd) { $bd = $d; $best = $k }
  }
  $diagS = $diag -join ' ; '
  if (-not $best) { $out.Add("$rbr`t$lema`t$fr`tNEMA_KLJUCA"); continue }
  $L = $occ[$best]
  $fat = @($L | ? { $_[0] -eq 1 }).Count -gt 0
  $first = $null
  foreach ($o in $L) { if ($o[0] -lt 2) { continue }; if (-not $first -or $o[0] -gt $first[0] -or ($o[0] -eq $first[0] -and ($o[1] -lt $first[1] -or ($o[1] -eq $first[1] -and $o[2] -lt $first[2])))) { $first = $o } }
  $fsa = "$($first[0]):$($first[1])"
  $contains = @($L | ? { "$($_[0]):$($_[1])" -eq $sa }).Count -gt 0
  $st = if ($sa -eq $fsa) { 'OK' } elseif (-not $h.E) { 'PRAZNO' } elseif ([int]$h.E -lt $first[0] -or ([int]$h.E -eq $first[0] -and [int]$h.F -gt $first[1])) { 'POSTOJI_RANIJI' } else { 'TABELA_RANIJA_OD_QAC' }
  $arOk = if ($h.G -and $tz[$sa]) { (Skel ($tz[$sa] -join ' ')).Contains((Skel $h.G)) } else { $false }
  $bsOk = if ($h.I -and $meh[$sa]) { $meh[$sa].Contains($h.I.Trim()) } else { $false }
  $out.Add((@($rbr, $lema, $fr, $best, $L.Count, $fat, $sa, $fsa, $first[2], $st, $contains, $arOk, $bsOk, $meh[$fsa], ($tz[$fsa] -join ' '), $tz[$fsa].Count, $diagS) -join "`t"))

  # --- 6. konačni red
  $nap = @()
  $tw = $tz[$fsa]; $wcOk = ($tw.Count -eq $wordsQ[$fsa])
  $rijec = if ($wcOk) { $tw[$first[2] - 1] } else { '' }
  if ($st -eq 'OK' -and $arOk -and $bsOk) { $ar = $h.G; $bs = $h.I.Trim(); $izv = 'Postojeći izvod (provjeren 1:1)' }
  elseif ($cards.ContainsKey("$fsa|$($first[2])")) { $cd = $cards["$fsa|$($first[2])"]; $ar = $cd.ar; $bs = $cd.bs; $izv = 'Izvod iz quran-wbw rootPanel (1:1)' }
  else {
    $ar = $tw -join ' '; $bs = $meh[$fsa]; $izv = 'Cijeli ajet'
    if ($tw.Count -gt 12) { $nap += "Dug ajet ($($tw.Count) riječi) – napraviti kratki izvod 1:1" }
  }
  $status = switch ($st) { 'OK' { 'Prvi primjer 114→2 potvrđen (QAC)' } 'PRAZNO' { 'Popunjeno – prvi primjer 114→2 (QAC)' } default { "Zamijenjeno – prvi primjer 114→2 (QAC); u tabeli je bilo $sa" } }
  if ($L.Count -ne $fr) { $nap += "Učestalost u QAC 0.4 fajlu: $($L.Count) (lista na sajtu: $fr)" }
  if (-not $wcOk) { $nap += 'Broj riječi QAC/Tanzil se razlikuje u ovom ajetu – riječ provjeriti ručno' }
  $samePos = @($cands | ? { $_ -and $_ -ne $best -and $_.Split('|')[0] -eq $best.Split('|')[0] })
  if ($samePos.Count) { $nap += "Isti zapis ima i drugu QAC lemu/vrstu: $(($samePos | % { "$_=$($occ[$_].Count)" }) -join ', ')" }
  $final.Add((@($rbr, $lema, $best, $fr, $L.Count, $h.D, $first[0], $first[1], $first[2], $ar, $rijec, $bs, $izv, $(if ($fat) { 'da' } else { 'ne' }), $status, ($nap -join ' | ')) -join "`t"))
}
[IO.File]::WriteAllLines($OutTsv, $out, $U8)
if ($FinalTsv) { [IO.File]::WriteAllLines($FinalTsv, $final, $U8) }
"QAC kljuceva: $($occ.Count); ajeta Tanzil: $($tz.Count); Mehanovic: $($meh.Count); razlika broja rijeci QAC/Tanzil: $($wcMismatch.Count) $(($wcMismatch | Select -First 5) -join ',')"
