#!/usr/bin/env bash
# Sign only in a trusted tag/manual job. Unsigned packages remain available on CI.
set -euo pipefail
: "${ANDROID_KEYSTORE_BASE64:?}" "${ANDROID_KEY_ALIAS:?}" "${ANDROID_STORE_PASSWORD:?}" "${ANDROID_KEY_PASSWORD:?}"
key="$RUNNER_TEMP/talkie.jks"
trap 'rm -f "$key"' EXIT
printf '%s' "$ANDROID_KEYSTORE_BASE64" | base64 --decode > "$key"
tools=$(find "$ANDROID_HOME/build-tools" -maxdepth 1 -mindepth 1 -type d | sort -V | tail -1)
for f in packages/*.apk; do
  "$tools/zipalign" -f -p 4 "$f" "$RUNNER_TEMP/aligned.apk"
  "$tools/apksigner" sign --ks "$key" --ks-key-alias "$ANDROID_KEY_ALIAS" \
    --ks-pass env:ANDROID_STORE_PASSWORD --key-pass env:ANDROID_KEY_PASSWORD \
    --out packages/TuxedoBoss-signed.apk "$RUNNER_TEMP/aligned.apk"
  "$tools/apksigner" verify packages/TuxedoBoss-signed.apk
  rm "$f"
done
for f in packages/*.aab; do
  jarsigner -keystore "$key" -storepass:env ANDROID_STORE_PASSWORD -keypass:env ANDROID_KEY_PASSWORD \
    -signedjar packages/TuxedoBoss-signed.aab "$f" "$ANDROID_KEY_ALIAS"
  jarsigner -verify packages/TuxedoBoss-signed.aab
  rm "$f"
done
