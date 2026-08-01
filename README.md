# KPlay — VisionOS AMOLED Music Player & AI Mood Engine

**KPlay** is a production-grade, high-performance Android music streaming and local audio player application built with Kotlin and Jetpack Compose. Inspired by VisionOS frosted glass aesthetic and designed for high-refresh-rate AMOLED displays (120 FPS), KPlay features online streaming, AI-powered mood playlist generation using Google Gemini, synchronized karaoke lyrics, 10-band precision equalizer, background media playback, and Room database persistence.

---

## Key Features

- **VisionOS Glassmorphism UI**: 120 FPS fluid animations, dynamic album art light aura, 3D tilt cards, and AMOLED true-black visuals.
- **Online & Local Music Playback**: Seamlessly scan local audio (`.mp3`, `.flac`, `.wav`, `.aac`, `.ogg`) or stream high-fidelity online tracks.
- **Gemini AI Mood Engine**: Smart vibe detection that generates matching playlists based on natural language prompts (e.g., *"Upbeat K-Pop workout track"* or *"Rainy night study jazz"*).
- **Synchronized Karaoke Lyrics**: Real-time LRC lyric auto-scroll with active line highlighting and precise millisecond timing.
- **10-Band Equalizer & 3D Spatializer**: Band gains, bass boost, virtualizer surround sound, and preset sound profiles (K-Pop Dynamic, VisionOS 3D, Bass Boost).
- **Background Media Service**: Foreground notification with album artwork, lock screen controls, MediaSession integration, and Bluetooth headset events.
- **Weather-Adaptive Visual Themes**: Dynamic background visual themes auto-matching sunny, rainy, starry night, or neon weather conditions.
- **Offline & Offline Cache**: Room Database for songs, favorites, playlists, and cached audio streams.

---

## Tech Stack & Architecture

- **Language**: Kotlin 1.9+
- **UI Framework**: Jetpack Compose, Material 3, VisionOS Glassmorphic design system
- **Architecture**: MVVM + Clean Architecture (Domain, Data, Presentation)
- **Asynchronous & Flow**: Kotlin Coroutines & StateFlow
- **Database & Persistence**: Room Database + KSP
- **Image Loading**: Coil Compose
- **Networking & API**: Retrofit 2 + Moshi + OkHttp3
- **Audio & Media**: Android MediaSession / MediaPlayer Foreground Service
- **Testing**: Robolectric, JUnit 4, Roborazzi Screenshot Testing

---

## Project Structure

```
.
├── app/
│   ├── build.gradle.kts                # App level Gradle dependencies & release config
│   ├── proguard-rules.pro              # ProGuard / R8 code shrinking rules
│   └── src/
│       ├── main/
│       │   ├── AndroidManifest.xml     # Permissions, activities, service declarations
│       │   ├── java/com/example/       # Source code (Presentation, Domain, Data, Service)
│       │   └── res/                    # Adaptive icons, drawables, strings, layouts
│       └── test/                       # Unit, Robolectric & Roborazzi screenshot tests
├── RELEASE_SIGNING_GUIDE.md            # Keystore generation & CI/CD signing guide
├── PLAY_STORE_ASSETS_CHECKLIST.md      # Play Store screenshots & listing asset guide
├── PRIVACY_POLICY.md                   # App privacy policy declaration
├── build.gradle.kts                    # Root Gradle build script
├── settings.gradle.kts                 # Project settings & module definition
├── gradle/                             # Gradle wrapper & version catalogs
├── README.md                           # Documentation
└── LICENSE                             # MIT License
```

---

## How to Build & Run in Android Studio

1. **Clone or Extract Repository**:
   Open Android Studio (`Ladybug` / `Koala` or newer recommended).

2. **Open Project**:
   Select **File -> Open...** and navigate to the project root directory.

3. **Gradle Sync**:
   Android Studio will automatically detect the Gradle files (`build.gradle.kts` and `settings.gradle.kts`) and download required dependencies.

4. **Run App**:
   Connect an Android device or launch an Android Virtual Device (AVD running Android 8.0 / API 26+) and press **Run 'app'** (`Shift + F10`).

5. **Run Tests**:
   Execute unit and Robolectric tests via Gradle:
   ```bash
   ./gradlew :app:testDebugUnitTest
   ```

---

## Building a Release APK / AAB

To build a Play Store ready release package, follow instructions in `RELEASE_SIGNING_GUIDE.md`:

```bash
# Build Android App Bundle (.aab)
./gradlew bundleRelease

# Build Release APK (.apk)
./gradlew assembleRelease
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
