# KPlay Release Build & Signing Guide

This guide details the step-by-step process for generating signing keys, configuring environment variables, and building production Android App Bundles (`.aab`) or APKs for Google Play Store release.

---

## 1. Generating a Release Upload Keystore

To sign KPlay for Google Play Store submission, generate a Java KeyStore (`.jks`) using `keytool` included with JDK:

```bash
keytool -genkey -v \
  -keystore my-upload-key.jks \
  -alias upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Store `my-upload-key.jks` in a secure location. **Do NOT commit `.jks` files or passwords to public Git repositories.**

---

## 2. Environment Variables Configuration

KPlay's `app/build.gradle.kts` automatically reads signing configuration from environment variables or falls back to standard file locations.

Set the following environment variables on your build machine or CI/CD runner:

| Variable | Description | Example |
|---|---|---|
| `KEYSTORE_PATH` | Path to your `.jks` keystore file | `/secrets/my-upload-key.jks` |
| `STORE_PASSWORD` | Keystore password | `YourStorePassword123` |
| `KEY_ALIAS` | Key alias in keystore | `upload` |
| `KEY_PASSWORD` | Private key password | `YourKeyPassword123` |

---

## 3. Building Release Bundles for Google Play

### Generate Android App Bundle (`.aab`) — Preferred for Play Store
```bash
./gradlew bundleRelease
```
The output AAB will be located at:
`app/build/outputs/bundle/release/app-release.aab`

### Generate Release APK (`.apk`)
```bash
./gradlew assembleRelease
```
The output APK will be located at:
`app/build/outputs/apk/release/app-release.apk`

---

## 4. GitHub Actions CI/CD Pipeline Setup

To automate release builds with GitHub Actions, add secrets to your repository (`Settings -> Secrets and variables -> Actions`):

- `RELEASE_KEYSTORE_BASE64`: Output of `base64 -w 0 my-upload-key.jks`
- `STORE_PASSWORD`
- `KEY_PASSWORD`

Example Workflow snippet (`.github/workflows/release.yml`):
```yaml
name: Build Release AAB

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Decode Keystore
        run: echo "${{ secrets.RELEASE_KEYSTORE_BASE64 }}" | base64 --decode > my-upload-key.jks

      - name: Build Release AAB
        env:
          KEYSTORE_PATH: my-upload-key.jks
          STORE_PASSWORD: ${{ secrets.STORE_PASSWORD }}
          KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}
        run: ./gradlew bundleRelease

      - name: Upload Artifact
        uses: actions/upload-artifact@v4
        with:
          name: app-release-aab
          path: app/build/outputs/bundle/release/app-release.aab
```
