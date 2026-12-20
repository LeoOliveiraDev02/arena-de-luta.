#!/usr/bin/env bash
# Requer build-tools 35 (o d8 do 34.0.0 falha com NullPointerException neste código).
# Gera o APK da Arena de Luta sem Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Uso: ANDROID_SDK=/caminho/do/sdk KEYSTORE=arena.keystore KS_PASS=senha ./build-apk.sh
set -euo pipefail
cd "$(dirname "$0")"
SDK=${ANDROID_SDK:-/opt/android}; BT=$SDK/build-tools/35.0.0; JAR=$SDK/platforms/android-34/android.jar
VERSAO=$(sed -n 's/.*versionName="\([^"]*\)".*/\1/p' AndroidManifest.xml)
rm -rf build && mkdir -p build/res build/classes build/assets/www
# jogo dentro do APK (sem service worker, que não é usado no app)
cp -r ../index.html ../manifest.webmanifest ../icons ../fonts ../assets ../js build/assets/www/
rm -f build/assets/www/assets/licencas/*.pdf
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml \
  --min-sdk-version 24 --target-sdk-version 34 -A build/assets build/res.zip --java build/gen
javac --release 8 -nowarn -cp "$JAR" -d build/classes $(find src build/gen -name '*.java')
$BT/d8 --release --min-api 24 --lib "$JAR" --output build $(find build/classes -name '*.class')
(cd build && cp base.apk unaligned.apk && zip -q unaligned.apk classes.dex)
$BT/zipalign -f -p 4 build/unaligned.apk build/aligned.apk
$BT/apksigner sign --ks "${KEYSTORE:-arena.keystore}" --ks-pass "pass:${KS_PASS}" --out "build/ArenaDeLuta-$VERSAO.apk" build/aligned.apk
$BT/apksigner verify build/ArenaDeLuta-$VERSAO.apk && echo "APK: android/build/ArenaDeLuta-$VERSAO.apk"
