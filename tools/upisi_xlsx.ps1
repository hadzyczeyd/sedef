param([string]$FinalTsv, [string]$OutFile)
$ErrorActionPreference = 'Stop'
$rows = @(Import-Csv -Delimiter "`t" -Encoding UTF8 $FinalTsv)
$cols = @(
  @('rbr','R.br.'), @('lema','QAC lema'), @('qac_kljuc','QAC ključ (Buckwalter|POS)'), @('frek_lista','Učestalost (lista QAC)'),
  @('frek_qac','Učestalost (QAC 0.4 fajl)'), @('vrsta','Vrsta riječi'), @('sura','Sura'), @('ajet','Ajet'), @('rijec_br','Riječ br.'),
  @('ar','Arapski primjer'), @('rijec','Riječ u primjeru'), @('bs','Bosanski kontekst (Mehanović, doslovno)'),
  @('izvor_konteksta','Izvor konteksta'), @('link','Link'), @('u_fatihi','Ima u Fatihi'), @('status','Status primjera'), @('napomena','Napomena')
)
$num = @('rbr','frek_lista','frek_qac','sura','ajet','rijec_br')
$data = New-Object 'object[,]' ($rows.Count + 1), $cols.Count
for ($c = 0; $c -lt $cols.Count; $c++) { $data[0, $c] = $cols[$c][1] }
for ($i = 0; $i -lt $rows.Count; $i++) {
  for ($c = 0; $c -lt $cols.Count; $c++) {
    $k = $cols[$c][0]
    $v = if ($k -eq 'link') { "https://kuran-rijecporijec.com/sura/$($rows[$i].sura)" } else { $rows[$i].$k }
    if ($k -in $num -and "$v" -match '^\d+$') { $v = [int]$v }
    $data[($i + 1), $c] = $v
  }
}
$meta = @(
  @('Izvor lema', 'Quranic Arabic Corpus v0.4 (corpus.quran.com, GNU GPL), morfološka datoteka quranic-corpus-morphology-0.4.txt. Lema = LEM + POS (QAC razlikuje istu riječ po vrsti, npr. رَحِيم pridjev ≠ imenica). Glagoli nisu u ovoj tabeli (verbs.jsp).'),
  @('Redoslijed', 'Aplikacija: El-Fatiha prva, zatim sure od 114 unazad prema 2. Primjer za lemu = prva pojava idući od sure 114 prema 2 (unutar sure po redu ajeta i riječi), izračunato skriptom nad QAC morfologijom za svih 150 lema.'),
  @('Arapski tekst', 'Tanzil Uthmani (tanzil.net, CC BY-ND 3.0), bismilla uklonjena iz 1. ajeta svih sura osim 1 i 9.'),
  @('Bosanski kontekst', 'Prijevod Muhameda Mehanovića, QuranEnc bosnian_mihanovich v1.1.0-csv.1 (quranenc.com). Prijevod se NE mijenja: kontekst je cijeli ajet ili kontinuirani izvod 1:1, i greške iz izvora ostaju kakve jesu.'),
  @('Izvor konteksta', 'Postojeći izvod = iz ranijih tabela, provjeren 1:1 prema Tanzilu i Mehanoviću; rootPanel = izvod iz quran-wbw (web/src/data/rootPanel); Cijeli ajet = automatski, a dugi ajeti su označeni za urednički kratki izvod.'),
  @('Učestalost', 'Lista na corpus.quran.com i fajl 0.4 se kod nekoliko čestica malo razlikuju (npr. لا 1364 / 1406); obje vrijednosti su navedene.'),
  @('Boje', 'Zeleno = zamijenjeno ranijim primjerom; žuto = dug ajet, treba kratki izvod; svijetlo plavo = ima napomenu.'),
  @('Napravljeno', '2026-11-08, skripta provjera.ps1 (Claude Code). Spojeno iz QAC_lemme_1_50_kontekst_ujednacen, QAC_lemme_51_100_kontekst i QAC_lemme_101_150_kontekst.')
)
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
try {
  $wb = $xl.Workbooks.Add()
  while ($wb.Worksheets.Count -lt 3) { [void]$wb.Worksheets.Add([Type]::Missing, $wb.Worksheets.Item($wb.Worksheets.Count)) }
  $ws = $wb.Worksheets.Item(1); $ws.Name = 'Leme 1-300'
  $rng = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows.Count + 1, $cols.Count)); $rng.Value2 = $data
  $hdr = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item(1, $cols.Count)); $hdr.Font.Bold = $true; $hdr.Interior.Color = 0x3D5C1F; $hdr.Font.Color = 0xFFFFFF; $hdr.WrapText = $true
  foreach ($col in 2, 10, 11) { $cr = $ws.Columns.Item($col); $cr.Font.Name = 'Arial'; $cr.Font.Size = 14; $cr.HorizontalAlignment = -4152; $cr.ReadingOrder = -5004 }
  foreach ($col in 2, 10, 11) { $ws.Cells.Item(1, $col).Font.Size = 11 }
  $widths = @{ 1=6; 2=12; 3=18; 4=11; 5=11; 6=18; 7=6; 8=6; 9=7; 10=60; 11=16; 12=60; 13=22; 14=14; 15=8; 16=30; 17=50 }
  foreach ($k in $widths.Keys) { $ws.Columns.Item($k).ColumnWidth = $widths[$k] }
  foreach ($col in 10, 12, 13, 16, 17) { $ws.Columns.Item($col).WrapText = $true }
  $ws.Rows.Item(1).RowHeight = 45
  for ($i = 0; $i -lt $rows.Count; $i++) {
    $color = $null
    if ($rows[$i].status -like 'Zamijenjeno*') { $color = 0xCCFFCC } elseif ($rows[$i].napomena -like '*Dug ajet*') { $color = 0x99E6FF } elseif ($rows[$i].napomena) { $color = 0xFFF0DD }
    if ($color) { $ws.Range($ws.Cells.Item($i + 2, 1), $ws.Cells.Item($i + 2, $cols.Count)).Interior.Color = $color }
  }
  $ws.Range($ws.Cells.Item(2, 1), $ws.Cells.Item($rows.Count + 1, $cols.Count)).VerticalAlignment = -4160
  $ws.Activate(); $xl.ActiveWindow.SplitRow = 1; $xl.ActiveWindow.FreezePanes = $true
  [void]$rng.AutoFilter()

  $chg = @($rows | ? { $_.status -like 'Zamijenjeno*' })
  $w2 = $wb.Worksheets.Item(2); $w2.Name = 'Izmjene'
  $cd = New-Object 'object[,]' ($chg.Count + 1), 4
  $cd[0,0] = 'R.br.'; $cd[0,1] = 'Lema'; $cd[0,2] = 'Novi primjer (sura:ajet)'; $cd[0,3] = 'Status'
  for ($i = 0; $i -lt $chg.Count; $i++) { $cd[($i+1),0] = [int]$chg[$i].rbr; $cd[($i+1),1] = $chg[$i].lema; $cd[($i+1),2] = "$($chg[$i].sura):$($chg[$i].ajet)"; $cd[($i+1),3] = $chg[$i].status }
  $w2.Range($w2.Cells.Item(1, 1), $w2.Cells.Item($chg.Count + 1, 4)).Value2 = $cd
  $w2.Rows.Item(1).Font.Bold = $true; $w2.Columns.Item(2).Font.Size = 14; [void]$w2.Columns.AutoFit()

  $w3 = $wb.Worksheets.Item(3); $w3.Name = 'Metodologija'
  $md = New-Object 'object[,]' ($meta.Count + 1), 2
  $md[0,0] = 'Pravilo'; $md[0,1] = 'Opis'
  for ($i = 0; $i -lt $meta.Count; $i++) { $md[($i+1),0] = $meta[$i][0]; $md[($i+1),1] = $meta[$i][1] }
  $w3.Range($w3.Cells.Item(1, 1), $w3.Cells.Item($meta.Count + 1, 2)).Value2 = $md
  $w3.Rows.Item(1).Font.Bold = $true; $w3.Columns.Item(1).ColumnWidth = 20; $w3.Columns.Item(2).ColumnWidth = 120; $w3.Columns.Item(2).WrapText = $true

  $ws.Activate()
  $wb.SaveAs($OutFile, 51); $wb.Close($false)
} finally { $xl.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($xl) }
"Upisano: $($rows.Count) redova, izmjena: $($chg.Count)"
