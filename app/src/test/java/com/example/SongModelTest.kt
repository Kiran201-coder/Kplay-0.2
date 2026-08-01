package com.example

import com.example.domain.model.AudioFormat
import com.example.domain.model.EqualizerState
import com.example.domain.model.LyricLine
import com.example.domain.model.PlaybackState
import com.example.domain.model.RepeatMode
import com.example.domain.model.Song
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SongModelTest {

    @Test
    fun testSongCreationAndDefaultValues() {
        val song = Song(
            id = "test_song_1",
            title = "Ditto",
            artist = "NewJeans",
            album = "OMG",
            durationMs = 186000L,
            mediaUri = "https://example.com/ditto.mp3",
            artworkUrl = "https://example.com/ditto.jpg",
            format = AudioFormat.ONLINE_STREAM,
            genre = "K-Pop",
            isFavorite = true
        )

        assertEquals("test_song_1", song.id)
        assertEquals("Ditto", song.title)
        assertEquals("NewJeans", song.artist)
        assertEquals("OMG", song.album)
        assertEquals(186000L, song.durationMs)
        assertTrue(song.isFavorite)
        assertEquals(AudioFormat.ONLINE_STREAM, song.format)
    }

    @Test
    fun testLyricLineCreation() {
        val lyric = LyricLine(timeMs = 15000L, text = "Stay in my middle")
        assertEquals(15000L, lyric.timeMs)
        assertEquals("Stay in my middle", lyric.text)
    }

    @Test
    fun testPlaybackStateDefaults() {
        val state = PlaybackState()
        assertFalse(state.isPlaying)
        assertFalse(state.isBuffering)
        assertEquals(0L, state.positionMs)
        assertEquals(0L, state.durationMs)
        assertEquals(RepeatMode.OFF, state.repeatMode)
        assertFalse(state.isShuffleEnabled)
        assertTrue(state.queue.isEmpty())
    }

    @Test
    fun testEqualizerStatePresetApplication() {
        val eq = EqualizerState(
            isEnabled = true,
            selectedPreset = "VisionOS 3D",
            bassBoost = 80f,
            virtualizer = 60f,
            bandGains = listOf(4f, 2f, 0f, 3f, 5f, 4f, 3f, 2f, 1f, 0f)
        )

        assertTrue(eq.isEnabled)
        assertEquals("VisionOS 3D", eq.selectedPreset)
        assertEquals(80f, eq.bassBoost)
        assertEquals(60f, eq.virtualizer)
        assertEquals(10, eq.bandGains.size)
    }
}

