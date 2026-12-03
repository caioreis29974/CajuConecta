#!/usr/bin/env bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 22 >/dev/null
set -e
cd "$(dirname "$0")"
if [ ! -d app ]; then
  npx --yes create-expo-app@latest app --template blank --no-install
fi
cd app
npm install
npx expo install expo-linear-gradient expo-blur expo-haptics expo-speech expo-secure-store expo-location expo-font expo-constants expo-status-bar react-native-screens react-native-safe-area-context @expo/vector-icons
npm install @react-navigation/native@^7 @react-navigation/native-stack@^7 @react-navigation/bottom-tabs@^7 @expo-google-fonts/manrope @expo-google-fonts/dm-sans
rm -rf src
cp -r ../src ./src
cp ../App.js ./App.js
node -e "const f='app.json';const j=require('./'+f);j.expo.name='CajuConecta';j.expo.userInterfaceStyle='automatic';require('fs').writeFileSync(f,JSON.stringify(j,null,2));"
echo "Pronto. Rode ./start.sh"
