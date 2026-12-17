<#
.SYNOPSIS
    Genera un instalable de Android (.apk o .aab) a partir del frontend Expo.

.PARAMETER Mode
    "eas"   -> Compila en la nube de Expo (EAS Build). No requiere Android Studio.
    "local" -> Compila localmente con Expo Prebuild + Gradle. Requiere JDK 17+ y Android SDK.

.PARAMETER Format
    "apk" -> Instalable directo para dispositivos Android (por defecto).
    "aab" -> Android App Bundle para Google Play Store.

.PARAMETER Clean
    (Solo modo local) Regenera desde cero la carpeta android/ con `expo prebuild --clean`.

.EXAMPLE
    .\scripts\build-android.ps1 -Mode eas -Format apk
    .\scripts\build-android.ps1 -Mode local -Format apk
    .\scripts\build-android.ps1 -Mode local -Format aab -Clean
#>
[CmdletBinding()]
param(
    [ValidateSet("eas", "local")]
    [string]$Mode = "eas",

    [ValidateSet("apk", "aab")]
    [string]$Format = "apk",

    [switch]$Clean
)

$ErrorActionPreference = "Stop"

$FrontendDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$OutputDir = Join-Path $FrontendDir "dist-android"

function Write-Step([string]$Message) {
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Assert-Command([string]$Name, [string]$Hint) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "No se encontró '$Name'. $Hint"
    }
}

Push-Location $FrontendDir
try {
    Assert-Command "node" "Instala Node.js desde https://nodejs.org/"
    Assert-Command "npm" "Instala Node.js/npm desde https://nodejs.org/"

    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        Write-Step "Instalando dependencias de npm..."
        npm install
    }

    if ($Mode -eq "eas") {
        $profile = if ($Format -eq "apk") { "preview" } else { "production" }
        Write-Step "Compilando en la nube con EAS Build (perfil: $profile, formato: $Format)..."
        Write-Host "Nota: Si es la primera vez, EAS te pedirá iniciar sesión en tu cuenta de Expo." -ForegroundColor Yellow

        npx --yes eas-cli build --platform android --profile $profile
        if ($LASTEXITCODE -ne 0) {
            throw "EAS Build falló con código $LASTEXITCODE."
        }

        Write-Host "`nCompilación EAS finalizada. Descarga el .$Format desde el enlace que mostró EAS." -ForegroundColor Green
        return
    }

    # --- Modo local (Expo Prebuild + Gradle) ---
    Write-Step "Validando entorno local de Android..."

    if (-not $env:ANDROID_HOME) {
        $defaultSdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
        if (Test-Path $defaultSdk) {
            $env:ANDROID_HOME = $defaultSdk
            Write-Host "ANDROID_HOME detectado automáticamente en: $defaultSdk" -ForegroundColor Yellow
        } else {
            throw "ANDROID_HOME no está configurado y no se encontró el SDK en '$defaultSdk'. Instala Android Studio o usa '-Mode eas'."
        }
    }

    Assert-Command "java" "Instala JDK 17+ (por ejemplo Adoptium Temurin) y configura JAVA_HOME."

    $androidDir = Join-Path $FrontendDir "android"
    if ($Clean -or -not (Test-Path $androidDir)) {
        Write-Step "Ejecutando Expo Prebuild para Android..."
        $prebuildArgs = @("expo", "prebuild", "--platform", "android", "--non-interactive")
        if ($Clean) { $prebuildArgs += "--clean" }
        npx @prebuildArgs
        if ($LASTEXITCODE -ne 0) {
            throw "expo prebuild falló con código $LASTEXITCODE."
        }
    }

    $gradleTask = if ($Format -eq "apk") { "assembleRelease" } else { "bundleRelease" }
    Write-Step "Compilando con Gradle (:$gradleTask)..."

    Push-Location $androidDir
    try {
        .\gradlew.bat $gradleTask
        if ($LASTEXITCODE -ne 0) {
            throw "Gradle falló con código $LASTEXITCODE."
        }
    } finally {
        Pop-Location
    }

    $artifactSource = if ($Format -eq "apk") {
        Join-Path $androidDir "app\build\outputs\apk\release\app-release.apk"
    } else {
        Join-Path $androidDir "app\build\outputs\bundle\release\app-release.aab"
    }

    if (-not (Test-Path $artifactSource)) {
        throw "No se encontró el archivo generado en: $artifactSource"
    }

    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $destFile = Join-Path $OutputDir "appos-$timestamp.$Format"
    Copy-Item -Path $artifactSource -Destination $destFile -Force

    Write-Host "`nInstalable generado correctamente:" -ForegroundColor Green
    Write-Host "  $destFile" -ForegroundColor White
} finally {
    Pop-Location
}
