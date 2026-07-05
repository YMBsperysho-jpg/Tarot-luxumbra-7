#!/bin/bash
# Script autogenerado por Capacitor Studio para crear tu firma digital (Keystore)
echo "🔑 Generando firma digital (Keystore) para: Luxumbra tarot triple777..."
mkdir -p android/app
keytool -genkey -v   -keystore android/app/Firma   -alias SperyoshiM   -keyalg RSA   -keysize 2048   -validity 9125   -storepass "ChIcHIf!!s"   -keypass "ChIcHIf!!s"   -dname "CN=Yoshio Mena B, OU=Desarrollo Movil, O=Mi Empresa, L=México , S=Madrid, C=ES"

echo "✔ Archivo de firma creado con éxito en: android/app/Firma"
echo "⚠️  Guarda este archivo de forma segura. Si lo pierdes, no podrás subir actualizaciones de tu app a Google Play."
