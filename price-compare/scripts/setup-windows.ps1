[CmdletBinding()]
param([ValidateSet('Check','Install','Ask')][string]$Mode='Ask')
$ErrorActionPreference='Stop'
function Assert-EgoPublisher([string]$Path) {
    $sig = Get-AuthenticodeSignature -LiteralPath $Path
    if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch '(?:^|,\s*)O="?CITRO LABS PTE\. LIMITED"?(?:,|$)') {
        throw 'Publisher verification failed. Installation stopped.'
    }
}
foreach ($base in @($env:LOCALAPPDATA,$env:ProgramFiles,${env:ProgramFiles(x86)})) {
    if (!$base) { continue }
    $app=Join-Path $base 'Citro Labs\ego lite\Application\ego.exe'
    if (Test-Path -LiteralPath $app -PathType Leaf) {
        Assert-EgoPublisher $app
        Write-Host 'Signed ego lite found.'
        if ($Mode -ne 'Check') { Start-Process -FilePath $app }
        exit 0
    }
}
if ($Mode -eq 'Check') { Write-Host 'Not found in standard locations.'; exit 3 }
if ($env:PROCESSOR_ARCHITECTURE -ne 'AMD64' -and $env:PROCESSOR_ARCHITEW6432 -ne 'AMD64') {
    throw 'Use the official download page for your CPU: https://www.egolite.ai/zh-cn/download'
}
if ($Mode -eq 'Ask' -and (Read-Host 'Download from cdn.ego.app, verify and start ego lite setup? [y/N]') -ne 'y') { exit 0 }
$dir = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $dir | Out-Null
try {
    $file = Join-Path $dir 'egoliteSetup.exe'
    Invoke-WebRequest -UseBasicParsing -Uri 'https://cdn.ego.app/setup/windows/x64/egoliteSetup.exe' -OutFile $file -TimeoutSec 900 -MaximumRedirection 0
    Assert-EgoPublisher $file
    Write-Host 'Review the system prompt yourself. Complete onboarding and sign in to your shopping sites in ego lite.'
    $proc = Start-Process -FilePath $file -PassThru -Wait
    if ($proc.ExitCode -ne 0) { throw "Installer stopped with code $($proc.ExitCode). Do not retry automatically." }
    Write-Host 'Installer finished. Check ego-browser skill in a new terminal after onboarding.'
} finally {
    Remove-Item -LiteralPath $dir -Recurse -Force
}
