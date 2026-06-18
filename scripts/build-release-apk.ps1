$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$androidDir = Join-Path $root "android"
$jbr = "C:\Program Files\Android\Android Studio\jbr"
$sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$apkSource = Join-Path $androidDir "app\build\outputs\apk\release\app-release-unsigned.apk"
$apkTarget = Join-Path $root "PoultrySell-release-unsigned.apk"
$localProperties = Join-Path $androidDir "local.properties"

if (Test-Path $jbr) {
  $env:JAVA_HOME = $jbr
  $env:Path = "$jbr\bin;$env:Path"
}

if (Test-Path $sdk) {
  $sdkProperty = ($sdk -replace "\\", "/") -replace "^([A-Za-z]):", '$1\:'
  "sdk.dir=$sdkProperty" | Set-Content -Path $localProperties -Encoding ASCII
}

Push-Location $root
try {
  npm.cmd run build
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  npx.cmd cap sync android
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  Push-Location $androidDir
  try {
    .\gradlew.bat assembleRelease
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } finally {
    Pop-Location
  }

  Copy-Item -LiteralPath $apkSource -Destination $apkTarget -Force
  Write-Host "Unsigned release APK created: $apkTarget"
  Write-Host "Sign this APK with your private release keystore before production install/store upload."
} finally {
  Pop-Location
}
