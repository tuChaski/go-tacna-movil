param(
    [Parameter(Mandatory = $true)][string]$Device,
    [Parameter(Mandatory = $true)][string]$OutputPath,
    [int]$DurationSeconds = 3600,
    [int]$IntervalSeconds = 60
)
$ErrorActionPreference = 'Stop'
if ($DurationSeconds -le 0 -or $IntervalSeconds -le 0) { throw 'Duración e intervalo deben ser positivos.' }
$adbPath = Join-Path $env:LOCALAPPDATA 'Android/Sdk/platform-tools/adb.exe'
$outputFile = [IO.Path]::GetFullPath($OutputPath)
if (Test-Path -LiteralPath $outputFile) { throw 'El registro ya existe. Elige otro archivo.' }
$outputDirectory = Split-Path -Parent $outputFile
[IO.Directory]::CreateDirectory($outputDirectory) | Out-Null
$started = [DateTimeOffset]::UtcNow
$watch = [Diagnostics.Stopwatch]::StartNew()
$previousTimeout = (& $adbPath -s $Device shell settings get system screen_off_timeout).Trim()
if ($LASTEXITCODE -ne 0 -or $previousTimeout -notmatch '^\d+$') { throw 'No se pudo leer el tiempo de pantalla.' }
$stopFile = $outputFile + '.stop'
# Conserva el ajuste fuera de la memoria del proceso para recuperar una
# interrupción forzada. Crear el archivo .stop solicita un cierre normal.
@{ screen_off_timeout = $previousTimeout } | ConvertTo-Json |
    Set-Content -LiteralPath ($outputFile + '.settings.json') -Encoding UTF8
try {
    # Mantiene visible la app durante el ensayo. Se restaura el ajuste original.
    & $adbPath -s $Device shell settings put system screen_off_timeout 7200000
    do {
        $battery = (& $adbPath -s $Device shell dumpsys battery) -join "`n"
        $available = $LASTEXITCODE -eq 0
        $level = [regex]::Match($battery, '(?m)^\s{2}level:\s*(\d+)\s*$')
        $usb = [regex]::Match($battery, '(?m)^\s{2}USB powered:\s*(true|false)\s*$')
        $ac = [regex]::Match($battery, '(?m)^\s{2}AC powered:\s*(true|false)\s*$')
        $wireless = [regex]::Match($battery, '(?m)^\s{2}Wireless powered:\s*(true|false)\s*$')
        $activity = [string](& $adbPath -s $Device shell dumpsys activity activities | Select-String 'topResumedActivity' | Select-Object -First 1)
        $row = [pscustomobject]@{
            utc = [DateTimeOffset]::UtcNow.ToString('o')
            elapsed_seconds = [Math]::Round($watch.Elapsed.TotalSeconds, 1)
            available = $available
            battery_percent = $level.Groups[1].Value
            usb_powered = $usb.Groups[1].Value
            ac_powered = $ac.Groups[1].Value
            wireless_powered = $wireless.Groups[1].Value
            app_foreground = $activity.Contains('host.exp.exponent')
        }
        $row | Export-Csv -LiteralPath $outputFile -NoTypeInformation -Append -Encoding UTF8
        Write-Output ($row | ConvertTo-Json -Compress)
        $remaining = $DurationSeconds - $watch.Elapsed.TotalSeconds
        $nextSample = $watch.Elapsed.TotalSeconds + [Math]::Min($IntervalSeconds, [Math]::Max(0, $remaining))
        while ($watch.Elapsed.TotalSeconds -lt $nextSample -and -not (Test-Path -LiteralPath $stopFile)) {
            Start-Sleep -Milliseconds 500
        }
    } while ($remaining -gt 0 -and -not (Test-Path -LiteralPath $stopFile))
} finally {
    & $adbPath -s $Device shell settings put system screen_off_timeout $previousTimeout
    Write-Output ('Registro terminado. Inicio UTC ' + $started.ToString('o'))
}
