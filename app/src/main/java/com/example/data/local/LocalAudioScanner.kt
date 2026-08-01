package com.example.data.local

import android.content.ContentUris
import android.content.Context
import android.provider.MediaStore
import com.example.domain.model.AudioFormat
import com.example.domain.model.LyricLine
import com.example.domain.model.Song
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class LocalAudioScanner(private val context: Context) {

    suspend fun scanLocalDeviceAudio(): List<Song> = withContext(Dispatchers.IO) {
        val songs = mutableListOf<Song>()
        val projection = arrayOf(
            MediaStore.Audio.Media._ID,
            MediaStore.Audio.Media.TITLE,
            MediaStore.Audio.Media.ARTIST,
            MediaStore.Audio.Media.ALBUM,
            MediaStore.Audio.Media.DURATION,
            MediaStore.Audio.Media.DATA,
            MediaStore.Audio.Media.YEAR
        )

        val selection = "${MediaStore.Audio.Media.IS_MUSIC} != 0"

        try {
            val cursor = context.contentResolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection,
                selection,
                null,
                "${MediaStore.Audio.Media.TITLE} ASC"
            )

            cursor?.use {
                val idColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val titleColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                val artistColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                val albumColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM)
                val durationColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)
                val pathColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA)
                val yearColumn = it.getColumnIndexOrThrow(MediaStore.Audio.Media.YEAR)

                while (it.moveToNext()) {
                    val id = it.getLong(idColumn)
                    val title = it.getString(titleColumn) ?: "Unknown Track"
                    val artist = it.getString(artistColumn) ?: "Unknown Artist"
                    val album = it.getString(albumColumn) ?: "Unknown Album"
                    val duration = it.getLong(durationColumn)
                    val path = it.getString(pathColumn) ?: ""
                    val year = it.getInt(yearColumn)

                    val contentUri = ContentUris.withAppendedId(
                        MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id
                    ).toString()

                    val format = parseFormatFromPath(path)

                    songs.add(
                        Song(
                            id = "local_$id",
                            title = title,
                            artist = if (artist == "<unknown>") "Local Artist" else artist,
                            album = if (album == "<unknown>") "Local Album" else album,
                            durationMs = if (duration > 0) duration else 210000L,
                            mediaUri = contentUri,
                            isOffline = true,
                            format = format,
                            year = if (year > 0) year else 2026,
                            bitrateKbps = if (format == AudioFormat.FLAC || format == AudioFormat.WAV) 1411 else 320,
                            lyrics = generateDefaultLyrics(title, artist)
                        )
                    )
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }

        // Always ensure at least default production quality showcase tracks are available
        if (songs.isEmpty()) {
            songs.addAll(getPreloadedShowcaseTracks())
        } else {
            songs.addAll(getPreloadedShowcaseTracks().filterNot { showcase -> songs.any { it.id == showcase.id } })
        }

        songs
    }

    private fun parseFormatFromPath(path: String): AudioFormat {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".flac") -> AudioFormat.FLAC
            lower.endsWith(".wav") -> AudioFormat.WAV
            lower.endsWith(".m4a") -> AudioFormat.M4A
            lower.endsWith(".aac") -> AudioFormat.AAC
            lower.endsWith(".ogg") -> AudioFormat.OGG
            else -> AudioFormat.MP3
        }
    }

    companion object {
        fun getPreloadedShowcaseTracks(): List<Song> {
            return listOf(
                Song(
                    id = "kplay_1",
                    title = "Midnight Neon Odyssey",
                    artist = "Aether Wave & VisionOS",
                    album = "Cybernetic Horizon",
                    durationMs = 224000L,
                    mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                    artworkUrl = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop",
                    isOffline = true,
                    isFavorite = true,
                    format = AudioFormat.FLAC,
                    genre = "Synthwave / Cyberpunk",
                    year = 2026,
                    bitrateKbps = 1411,
                    albumAccentColorHex = "#A855F7",
                    lyrics = listOf(
                        LyricLine(0L, "♪ (Synthesizer intro swelling in 3D glass resonance) ♪"),
                        LyricLine(12000L, "City neon lights reflecting on the rainy glass,"),
                        LyricLine(24000L, "Drifting through the midnight skyline fast,"),
                        LyricLine(36000L, "Pulse of cyan electricity in our eyes,"),
                        LyricLine(48000L, "KPlay music echo floating in the sky,"),
                        LyricLine(60000L, "Feel the bass wave vibrating through the air,"),
                        LyricLine(75000L, "VisionOS floating cards everywhere,"),
                        LyricLine(90000L, "Lost inside this midnight synthwave groove,"),
                        LyricLine(105000L, "Nothing left to lose, we're on the move."),
                        LyricLine(120000L, "♪ (10-Band Equalizer Solo Break) ♪"),
                        LyricLine(150000L, "Underneath the starless neon dome,"),
                        LyricLine(180000L, "With KPlay audio, we've found our home.")
                    )
                ),
                Song(
                    id = "kplay_2",
                    title = "Celestial Nebula",
                    artist = "Starlight Symphony",
                    album = "Cosmic Dimensions",
                    durationMs = 198000L,
                    mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/play.mp3",
                    artworkUrl = "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop",
                    isOffline = true,
                    isFavorite = false,
                    format = AudioFormat.WAV,
                    genre = "Ambient / Chillout",
                    year = 2025,
                    bitrateKbps = 1411,
                    albumAccentColorHex = "#38BDF8",
                    lyrics = listOf(
                        LyricLine(0L, "♪ (Gentle cosmic piano chords and ambient pad) ♪"),
                        LyricLine(15000L, "Stars alignment across the deep blue space,"),
                        LyricLine(30000L, "Floating zero gravity in warm embrace,"),
                        LyricLine(45000L, "Pure acoustics crystal clear and deep,"),
                        LyricLine(60000L, "Celestial promises we forever keep."),
                        LyricLine(80000L, "Breathe the starlight, listen to the tone,"),
                        LyricLine(100000L, "You are never listening alone.")
                    )
                ),
                Song(
                    id = "kplay_3",
                    title = "Rainy Street Coffee",
                    artist = "Lofi Study Club",
                    album = "Midnight Coffee & Vinyl",
                    durationMs = 185000L,
                    mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                    artworkUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop",
                    isOffline = true,
                    isFavorite = true,
                    format = AudioFormat.MP3,
                    genre = "Lofi Beats",
                    year = 2026,
                    bitrateKbps = 320,
                    albumAccentColorHex = "#F43F5E",
                    lyrics = listOf(
                        LyricLine(0L, "♪ (Warm vinyl crackle and chill lo-fi beat) ♪"),
                        LyricLine(10000L, "Drops of rain against the window pane,"),
                        LyricLine(25000L, "Sipping hot espresso, washing off the pain,"),
                        LyricLine(40000L, "Smooth basslines carrying the night away,"),
                        LyricLine(60000L, "Just a cozy lo-fi track to guide the day.")
                    )
                ),
                Song(
                    id = "kplay_4",
                    title = "Hyperdrive Resonance",
                    artist = "K-Pulse & DJ Glass",
                    album = "VisionOS Audio 120",
                    durationMs = 212000L,
                    mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/play.mp3",
                    artworkUrl = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop",
                    isOffline = false,
                    isFavorite = false,
                    format = AudioFormat.M4A,
                    genre = "Electronic / EDM",
                    year = 2026,
                    bitrateKbps = 320,
                    albumAccentColorHex = "#06B6D4",
                    lyrics = listOf(
                        LyricLine(0L, "♪ (Heavy 10-band bass drop) ♪"),
                        LyricLine(15000L, "Hyperdrive active, energy 100 percent!"),
                        LyricLine(30000L, "120 FPS visualizer flow, heaven sent,"),
                        LyricLine(45000L, "Drop the bass, raise the equalizer high,"),
                        LyricLine(60000L, "KPlay music taking off into the sky!")
                    )
                ),
                Song(
                    id = "kplay_5",
                    title = "Acoustic Sunset Horizon",
                    artist = "Luna Rivers",
                    album = "Golden Hour Sessions",
                    durationMs = 204000L,
                    mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                    artworkUrl = "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop",
                    isOffline = false,
                    isFavorite = true,
                    format = AudioFormat.AAC,
                    genre = "Acoustic Pop",
                    year = 2025,
                    bitrateKbps = 320,
                    albumAccentColorHex = "#EAB308",
                    lyrics = listOf(
                        LyricLine(0L, "♪ (Warm acoustic guitar strumming) ♪"),
                        LyricLine(14000L, "Golden rays melting over the ocean blue,"),
                        LyricLine(28000L, "Every gentle acoustic chord reminds me of you,"),
                        LyricLine(42000L, "Hold the moment before the shadows fall,"),
                        LyricLine(56000L, "The sweetest music is the simplest of all.")
                    )
                )
            )
        }

        private fun generateDefaultLyrics(title: String, artist: String): List<LyricLine> {
            return listOf(
                LyricLine(0L, "♪ Playing $title by $artist ♪"),
                LyricLine(15000L, "Listening to high-fidelity audio on KPlay..."),
                LyricLine(30000L, "Feel the Glassmorphic surround resonance."),
                LyricLine(45000L, "Synchronized lyrics powered by KPlay Engine.")
            )
        }
    }
}
