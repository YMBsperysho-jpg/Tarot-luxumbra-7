# Script de inicialización para Windows (PowerShell)
Write-Host "🚀 Iniciando preparación de Capacitor para: Luxumbra tarot triple777..." -ForegroundColor Cyan

Write-Host "📦 Instalando dependencias de NPM..." -ForegroundColor Yellow
npm install

Write-Host "⚙️ Inicializando configuraciones de Capacitor..." -ForegroundColor Yellow
npx cap init "Luxumbra tarot triple777" "com.luxumbra.tarot.triple7" --web-dir=www

Write-Host "🤖 Agregando plataforma Android..." -ForegroundColor Yellow; npx cap add android
Write-Host "🍏 Agregando plataforma iOS..." -ForegroundColor Yellow; npx cap add ios

Write-Host "🔄 Sincronizando recursos..." -ForegroundColor Yellow
npx cap sync

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "🎉 ¡Todo listo! Ejecute 'npx cap open android' para compilar con Android Studio." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
