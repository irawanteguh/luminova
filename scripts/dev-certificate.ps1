param([Parameter(Mandatory = $true)][System.Net.IPAddress]$Address)
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot '../.local/tls'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$keyPath = Join-Path $folder 'dev-key.pem'
$certPath = Join-Path $folder 'dev-cert.pem'
if ((Test-Path $keyPath) -or (Test-Path $certPath)) {
    throw 'Sertifikat lokal sudah ada; jangan menimpa tanpa tinjauan.'
}
$rsa = [System.Security.Cryptography.RSA]::Create(2048)
try {
    $request = [System.Security.Cryptography.X509Certificates.CertificateRequest]::new(
        "CN=$Address", $rsa, [System.Security.Cryptography.HashAlgorithmName]::SHA256,
        [System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
    $san = [System.Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
    $san.AddIpAddress($Address)
    $san.AddIpAddress([System.Net.IPAddress]::Loopback)
    $san.AddDnsName('localhost')
    $request.CertificateExtensions.Add($san.Build())
    $request.CertificateExtensions.Add(
        [System.Security.Cryptography.X509Certificates.X509BasicConstraintsExtension]::new($false, $false, 0, $true))
    $certificate = $request.CreateSelfSigned([DateTimeOffset]::Now.AddMinutes(-5), [DateTimeOffset]::Now.AddDays(30))
    try {
        [IO.File]::WriteAllText($keyPath, $rsa.ExportPkcs8PrivateKeyPem())
        [IO.File]::WriteAllText($certPath, $certificate.ExportCertificatePem())
    } finally { $certificate.Dispose() }
} finally { $rsa.Dispose() }
Write-Output 'Sertifikat DEV dibuat di .local/tls, berlaku 30 hari. Trust store sistem tidak diubah.'
