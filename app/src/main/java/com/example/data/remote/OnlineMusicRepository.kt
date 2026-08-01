package com.example.data.remote

import com.example.domain.model.AudioFormat
import com.example.domain.model.LyricLine
import com.example.domain.model.Playlist
import com.example.domain.model.Song
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

class OnlineMusicRepository {

    suspend fun searchOnlineSongs(query: String): List<Song> = withContext(Dispatchers.IO) {
        if (query.isBlank()) return@withContext getTrendingSongs()

        val q = query.lowercase().trim()
        getTrendingSongs().filter { song ->
            song.title.lowercase().contains(q) ||
            song.artist.lowercase().contains(q) ||
            song.album.lowercase().contains(q) ||
            song.genre.lowercase().contains(q)
        }
    }

    suspend fun getTrendingSongs(): List<Song> = withContext(Dispatchers.IO) {
        listOf(
            Song(
                id = "online_trending_1",
                title = "VisionOS Glitch Symphony",
                artist = "Aether & Chroma",
                album = "Glass Dimension 2026",
                durationMs = 210000L,
                mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                artworkUrl = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop",
                isOffline = false,
                isFavorite = true,
                format = AudioFormat.ONLINE_STREAM,
                genre = "Future Bass",
                year = 2026,
                bitrateKbps = 320,
                albumAccentColorHex = "#A855F7",
                lyrics = listOf(
                    LyricLine(0L, "♪ (Glowing 3D spatial synth drop) ♪"),
                    LyricLine(12000L, "Glassmorphism light breaking in the dark,"),
                    LyricLine(24000L, "120 FPS frame rate ignites the spark,"),
                    LyricLine(36000L, "Listen to KPlay, feel the beats restart.")
                )
            ),
            Song(
                id = "online_trending_2",
                title = "Velvet Midnight Jazz",
                artist = "Blue Note Ensemble",
                album = "Parisian Rain",
                durationMs = 245000L,
                mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/play.mp3",
                artworkUrl = "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&auto=format&fit=crop",
                isOffline = false,
                isFavorite = false,
                format = AudioFormat.ONLINE_STREAM,
                genre = "Smooth Jazz",
                year = 2025,
                bitrateKbps = 320,
                albumAccentColorHex = "#F43F5E",
                lyrics = listOf(
                    LyricLine(0L, "♪ (Gentle saxophone solo and double bass) ♪"),
                    LyricLine(18000L, "Moonlight pouring down the avenue,"),
                    LyricLine(36000L, "Soft velvet melodies written just for you.")
                )
            ),
            Song(
                id = "online_trending_3",
                title = "Hyperion Cyber Drift",
                artist = "Neon Overdrive",
                album = "Tokyo 2099",
                durationMs = 195000L,
                mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                artworkUrl = "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop",
                isOffline = false,
                isFavorite = true,
                format = AudioFormat.ONLINE_STREAM,
                genre = "Cyberpunk / Synth",
                year = 2026,
                bitrateKbps = 320,
                albumAccentColorHex = "#06B6D4",
                lyrics = listOf(
                    LyricLine(0L, "♪ High speed electronic pulse ♪"),
                    LyricLine(15000L, "Speeding through the neon highway line,"),
                    LyricLine(30000L, "KPlay equalizer tuned divine.")
                )
            )
        )
    }

    suspend fun getCuratedPlaylists(): List<Playlist> = withContext(Dispatchers.IO) {
        val trending = getTrendingSongs()
        listOf(
            Playlist(
                id = "curated_1",
                name = "VisionOS Top 50 Glass Hits",
                description = "Top trending futuristic electronic, lo-fi & synthwave hits",
                coverUrl = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop",
                songCount = trending.size,
                isAiGenerated = false,
                songs = trending
            ),
            Playlist(
                id = "curated_2",
                name = "Deep Focus Lofi & Coffee",
                description = "Relaxing 100% chill background tracks for coding & studying",
                coverUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop",
                songCount = trending.size,
                isAiGenerated = false,
                songs = trending
            )
        )
    }

    suspend fun downloadSongForOffline(song: Song, onProgress: (Float) -> Unit): Song = withContext(Dispatchers.IO) {
        for (i in 1..10) {
            delay(150L)
            onProgress(i * 0.1f)
        }
        song.copy(
            isOffline = true,
            format = AudioFormat.FLAC,
            bitrateKbps = 1411
        )
    }
}
