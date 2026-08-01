# Privacy Policy for KPlay

**Last Updated:** August 1, 2026

KPlay ("we", "our", or "us") respects your privacy. This Privacy Policy explains how KPlay collects, uses, and safeguards information when you use our Android mobile application ("KPlay" or "Application").

---

## 1. Information Collection and Use

### Local Audio Files and Storage Access
KPlay accesses audio files stored locally on your device (`.mp3`, `.flac`, `.wav`, `.aac`, `.m4a`, `.ogg`) solely to enable local music playback, playlist creation, and metadata indexing (album art, artist, title). 
- **Storage Scope:** Your audio files remain stored on your physical device. We do not upload, transfer, or store your personal audio files or audio contents on external servers.

### Media Permissions Requested
- **`READ_MEDIA_AUDIO` / `READ_EXTERNAL_STORAGE`:** Used strictly to discover and play local music files on your device.
- **`POST_NOTIFICATIONS`:** Used strictly to display playback notification controls (play, pause, next, previous track) while music plays in the background.
- **`FOREGROUND_SERVICE` / `FOREGROUND_SERVICE_MEDIA_PLAYBACK`:** Enables continuous background audio playback while using other applications or when the screen is locked.

---

## 2. Artificial Intelligence Features (Gemini AI API)

KPlay provides optional AI Mood Playlist Generation powered by Google Gemini API.
- When you interact with the AI Mood prompt generator, text queries entered into the prompt field (e.g., "upbeat K-Pop workout vibe") are sent securely via HTTPS to the Gemini API service to receive contextual music recommendations.
- No personal identifiers, contacts, or location data are sent with these prompt queries.

---

## 3. Data Safety & Third-Party Sharing

- **No Third-Party Analytics / Tracking:** KPlay does not sell, trade, rent, or share user personal data with third-party advertisers or data brokers.
- **Data Retention:** Local application preferences (favorite songs, custom equalizer settings, playback history) are persisted locally on your device via Room Database and Android DataStore/Preferences. You can clear this data at any time in Android App Settings.

---

## 4. Children's Privacy

KPlay does not knowingly collect or solicit personal information from children under 13. The application functions as an offline/online music player and does not feature social networking or public profiles.

---

## 5. Security

We prioritize safeguarding your information. Local metadata and app preferences are contained within Android's sandboxed application storage space.

---

## 6. Changes to This Privacy Policy

We may update our Privacy Policy periodically. Any changes will be reflected by updating the "Last Updated" date at the top of this document.

---

## 7. Contact Us

If you have any questions or feedback regarding this Privacy Policy, please contact us at:
- **Email:** support@kplaymusic.com
- **GitHub Repository:** https://github.com/aistudio/kplay
