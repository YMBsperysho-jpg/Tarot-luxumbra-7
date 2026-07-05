#!/bin/bash
echo "🚀 Iniciando preparación de Capacitor para: Luxumbra tarot triple777..."

echo "📦 Instalando dependencias de NPM..."
npm install

echo "⚙️ Inicializando configuraciones locales..."
npx cap init "Luxumbra tarot triple777" "com.luxumbra.tarot.triple7" --web-dir=www

echo "🤖 Agregando plataforma Android..."
npx cap add android
echo "🍏 Agregando plataforma iOS..."
npx cap add ios

echo "🔄 Sincronizando recursos..."
npx cap sync

echo "=========================================================="
echo "🎉 ¡Todo listo! Instrucciones de ejecución:"
echo "👉 Para Android: Ejecuta 'npx cap open android' para compilar en Android Studio"
echo "👉 Para iOS: Ejecuta 'npx cap open ios' para abrir en Xcode (requiere Mac)"
echo "=========================================================="
