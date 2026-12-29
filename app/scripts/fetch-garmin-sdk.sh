#!/bin/sh
# Downloads Garmin's Connect IQ Mobile SDK for iOS (ConnectIQ.xcframework) from Garmin's official
# GitHub repo into modules/kinetic-garmin/ios/Frameworks, where the KineticGarmin pod picks it up.
# Run from the app folder:  sh scripts/fetch-garmin-sdk.sh
set -e
REPO=https://github.com/garmin/connectiq-companion-app-sdk-ios.git
DEST="$(cd "$(dirname "$0")/.." && pwd)/modules/kinetic-garmin/ios/Frameworks"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "Downloading ConnectIQ.xcframework from $REPO …"
git clone --depth 1 --quiet "$REPO" "$TMP/sdk"
rm -rf "$DEST/ConnectIQ.xcframework"
mkdir -p "$DEST"
cp -R "$TMP/sdk/ConnectIQ.xcframework" "$DEST/"
cp "$TMP/sdk/README.md" "$DEST/ConnectIQ-README.md" 2>/dev/null || true
echo "Done: $DEST/ConnectIQ.xcframework"
echo "Next: npx expo prebuild -p ios --clean && npx expo run:ios --device"
