# Script de generación de Keystore para Windows
Write-Host "🔑 Generando firma digital (Keystore) para: Luxumbra tarot triple777..." -ForegroundColor Cyan
if (!(Test-Path android/app)) { New-Item -ItemType Directory -Path android/app -Force }
keytool -genkey -v `
  -keystore android/app/Firma `
  -alias SperyoshiM `
  -keyalg RSA `
  -keysize 2048 `
  -validity 9125 `
  -storepass "ChIcHIf!!s" `
  -keypass "ChIcHIf!!s" `
  -dname "CN=Yoshio Mena B, OU=Desarrollo Movil, O=Mi Empresa, L=México , S=Madrid, C=ES"

Write-Host "✔ Archivo de firma creado con éxito en: android/app/Firma" -ForegroundColor Green
Write-Host "⚠️  Guarda este archivo de forma segura. Si lo pierdes, no podrás subir actualizaciones de tu app a Google Play." -ForegroundColor Yellow
