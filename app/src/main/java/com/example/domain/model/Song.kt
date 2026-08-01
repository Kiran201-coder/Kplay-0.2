package com.example.domain.model

import androidx.compose.ui.graphics.Color

enum class AudioFormat {
    MP3, FLAC, WAV, AAC, OGG, M4A, ONLINE_STREAM
}

data class Song(
    val id: String,
    val title: String,
    val artist: String,
    val album: String,
    val durationMs: Long,
    val mediaUri: String,
    val artworkUrl: String? = null,
    val lyrics: List<LyricLine> = emptyList(),
    val isOffline: Boolean = true,
    val isFavorite: Boolean = false,
    val format: AudioFormat = AudioFormat.MP3,
    val genre: String = "Unknown",
    val year: Int = 2026,
    val bitrateKbps: Int = 320,
    val albumAccentColorHex: String = "#7C3AED"
)

data class LyricLine(
    val timeMs: Long,
    val text: String
)
