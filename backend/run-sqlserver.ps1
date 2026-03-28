$env:SPRING_PROFILES_ACTIVE = "sqlserver"

if (-not $env:DB_URL) {
  $env:DB_URL = "jdbc:sqlserver://localhost;instanceName=SQLEXPRESS;databaseName=SmartCareDB;encrypt=true;trustServerCertificate=true"
}

if (-not $env:DB_USERNAME) {
  $env:DB_USERNAME = "smartcare_app"
}

if (-not $env:DB_PASSWORD) {
  $securePassword = Read-Host "Enter SQL Server password for user '$env:DB_USERNAME' (default SmartCare#2026)" -AsSecureString
  $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword))
  if ([string]::IsNullOrWhiteSpace($plainPassword)) {
    $plainPassword = "SmartCare#2026"
  }
  $env:DB_PASSWORD = $plainPassword
}

if (-not $env:MAIL_PASSWORD) {
  $secureMailPassword = Read-Host "Enter Gmail app password for umavaishfyproject@gmail.com" -AsSecureString
  $plainMailPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureMailPassword))
  if ([string]::IsNullOrWhiteSpace($plainMailPassword)) {
    Write-Host "A Gmail app password is required to send OTP emails. Please re-run this script and enter the value provided by the project owner." -ForegroundColor Yellow
    exit 1
  }
  $env:MAIL_PASSWORD = $plainMailPassword
}

mvn spring-boot:run
