# OCR moi anh trang giao trinh bang cong cu co san cua Windows (khong can cai them, khong gui anh ra ngoai).
# Dung: powershell -ExecutionPolicy Bypass -File tools/ocr.ps1 "<thu muc anh>" "<thu muc luu .txt>"
# Ban OCR nay KHONG DAU, chi de doi chieu xem ban chep co sot doan nao (tools/doi-chieu-ocr.py), khong dung lam noi dung.
param([Parameter(Mandatory)][string]$Anh, [Parameter(Mandatory)][string]$Ra)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
[void][Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime]
[void][Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
$m = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, $t) { $k = $m.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(); $k.Result }
$lang = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Sort-Object { $_.LanguageTag -notlike 'vi*' } | Select-Object -First 1
if (-not $lang) { throw 'Windows chua co goi OCR nao (Settings > Time & language > Language).' }
$e = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
$o = (New-Item -ItemType Directory -Force $Ra).FullName
$ds = Get-ChildItem -LiteralPath $Anh -File | Where-Object { $_.BaseName -match '^\d+$' -and $_.Extension -match '^\.(png|jpe?g)$' }
foreach ($i in $ds) {
  $f = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($i.FullName)) ([Windows.Storage.StorageFile])
  $s = Wait-Op ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $d = Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $b = Wait-Op ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $r = Wait-Op ($e.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
  ($r.Lines | ForEach-Object { $_.Text }) -join "`n" | Out-File -Encoding utf8 (Join-Path $o ($i.BaseName + '.txt'))
}
"OCR $($ds.Count) trang, ngon ngu $($lang.LanguageTag)"
