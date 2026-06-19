$ErrorActionPreference = "Continue"

# PATH
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# MSVC
$vcvarsOut = cmd /c "`"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat`" >nul 2>&1 && set" 2>&1
foreach ($line in $vcvarsOut) {
    if ($line -match "^([^=]+)=(.*)$") {
        [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
    }
}

# Signing key
$env:TAURI_SIGNING_PRIVATE_KEY = [System.IO.File]::ReadAllText("$env:USERPROFILE\.tauri\cerbere.key").Trim()

Write-Host "cargo: $(cargo --version)"
Write-Host "node: $(node --version)"
Write-Host "Key length: $($env:TAURI_SIGNING_PRIVATE_KEY.Length)"

Set-Location "F:\dev\Cerbère"
npx tauri build
